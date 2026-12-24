/* Disegno tecnico · Blocco 11, laboratorio "Componi la sezione" (LabComponi): l'esercizio del complessivo in due passi.
 *  1. I pezzi, già sezionati uno per uno, si trascinano al loro posto attorno al pezzo di partenza, guardando il gruppo smontato in 3D.
 *  2. Si decide chi resta bianco e chi si tratteggia, e con quale tratteggio: va bene qualunque scelta che rispetta le regole, non solo la nostra.
 * La verifica dice per ogni pezzo che cosa non torna (compenetrazione, vuoto, vicino che manca), calcolandolo sui solidi di DisInsiemi.
 * Prove: tests/lab_componi_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null, D = g.DisInsiemi || req('./insiemi.js'), F = g.DisFoglio || req('../core/foglio.js'), G = g.DisGruppo || req('./gruppo.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, min = G.min, PASSO = 2.5, INF = [1e9, 1e9, -1e9, -1e9];
function rimescola(L, rnd) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function num(x) { return String(Math.round(x * 10) / 10).replace('.', ','); }
function unisci(a, b) { return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; }

/* ================= 1. i posti ================= */
/* solidi di un pezzo che la sezione mostra (non quelli tutti nella metà tolta) e rettangolo [x0, z0, x1, z1] che occupano */
function mostrati(I, id) { return D.solidi(I, D.pezzo(I, id)).filter(function (s) { return s.box[1][1] > 1e-6; }); }
function riquadro(I, id) { return mostrati(I, id).reduce(function (a, s) { return unisci(a, [s.box[0][0], s.box[0][2], s.box[1][0], s.box[1][2]]); }, INF); }
/* da dove partono i pezzi: spostamenti { id: [dx, dz] } multipli di 2,5 mm, attorno al posto del gruppo e senza coprirsi; forma = larghezza / altezza del foglio.
 * Tra tante disposizioni a caso resta quella che si vede più grande */
function partenze(I, rnd, forma) {
 rnd = rnd || Math.random; forma = forma || 1.8; var B = D.box(I), GIOCO = 7, altri = I.pezzi.filter(function (p) { return p.id !== I.base; }), R = {}, meglio = null;
 altri.forEach(function (p) { R[p.id] = riquadro(I, p.id); });
 function quanto(T) { return Math.max((T[2] - T[0] + 12) / forma, T[3] - T[1] + 12); }
 for (var t = 0; t < 40; t++) {
  var L = [B], T = B, o = {}; rimescola(altri, rnd).forEach(function (p) {
   var r = R[p.id], w = r[2] - r[0], a = r[3] - r[1], xs = [], zs = [], best = null;
   L.forEach(function (q) { xs.push(q[0] - GIOCO - w, q[2] + GIOCO, q[0], q[2] - w); zs.push(q[1] - GIOCO - a, q[3] + GIOCO, q[1], q[3] - a); });
   xs.forEach(function (x) { zs.forEach(function (z) {
    var dx = PASSO * Math.round((x - r[0]) / PASSO), dz = PASSO * Math.round((z - r[1]) / PASSO), n = [r[0] + dx, r[1] + dz, r[2] + dx, r[3] + dz]; if (L.some(function (q) { return n[0] < q[2] + 5 && n[2] > q[0] - 5 && n[1] < q[3] + 5 && n[3] > q[1] - 5; })) return;
    var v = quanto(unisci(T, n)) + 0.02 * (Math.abs(dx) + Math.abs(dz)) + 4 * rnd(); if (!best || v < best.v) best = { v: v, n: n, d: [dx, dz] };
   }); });
   L.push(best.n); T = unisci(T, best.n); o[p.id] = best.d;
  }); var q = quanto(T); if (!meglio || q < meglio.q) meglio = { q: q, o: o };
 }
 meglio.o[I.base] = [0, 0]; return meglio.o;
}
function fuori(I, pos) { return I.pezzi.filter(function (p) { return pos[p.id][0] || pos[p.id][1]; }).map(function (p) { return p.id; }); }
/* sul piano della sezione, con i pezzi spostati di pos: quanto materiale di a cade dentro b (mm²) */
function dentro(I, a, b, pos) {
 var n = 0, p = 0.8, dx = pos[a][0] - pos[b][0], dz = pos[a][1] - pos[b][1], B = mostrati(I, b); mostrati(I, a).forEach(function (s) {
  B.forEach(function (r) { for (var x = Math.max(s.box[0][0], r.box[0][0] - dx) + p / 2; x < Math.min(s.box[1][0], r.box[1][0] - dx); x += p) for (var z = Math.max(s.box[0][2], r.box[0][2] - dz) + p / 2; z < Math.min(s.box[1][2], r.box[1][2] - dz); z += p) if (s.dentro([x, 1e-4, z]) && r.dentro([x + dx, 1e-4, z + dz])) n++; }); }); return n * p * p;
}
/* che cosa non torna in un pezzo fuori posto: { chi: pezzo in cui entra o null, testo } */
function perche(I, id, pos) {
 var d = pos[id], quanto = ' (' + num(Math.hypot(d[0], d[1])) + ' mm fuori posto).', v = G.vicini(I, id).map(function (p) { return p.id; }), entra = null, quanta = 6; I.pezzi.forEach(function (p) { var a = p.id !== id ? dentro(I, id, p.id, pos) : 0; if (a > quanta) { quanta = a; entra = p; } }); // quello in cui entra di più
 if (entra) return { chi: entra.id, testo: 'entra dentro un altro pezzo, ' + min(entra.nome) + quanto };
 var bene = v.filter(function (k) { return pos[k][0] === d[0] && pos[k][1] === d[1]; }); return { chi: null, testo: (bene.length ? 'è giusto rispetto a ' + nomi(I, bene) + ', ma non rispetto agli altri' : 'deve toccare ' + nomi(I, v)) + quanto };
}
function nomi(I, L) { return G.fila(L.map(function (k) { return min(D.pezzo(I, k).nome); })); }

/* ================= 2. i tratteggi ================= */
var TR = [{ ang: 45, passo: 3 }, { ang: 135, passo: 3 }, { ang: 45, passo: 1.8 }, { ang: 135, passo: 1.8 }], NOMI = ['verso destra, largo', 'verso sinistra, largo', 'verso destra, fitto', 'verso sinistra, fitto'];
function pezzoDi(I, k) { return D.pezzo(I, k.replace('*', '')); }
function nomeParte(I, k) { return pezzoDi(I, k).nome + (k.indexOf('*') > 0 ? ', dove è aperto' : ''); }
/* la nostra soluzione: { parte: indice in TR } (chi manca resta bianco) */
function soluzione(I) { var T = D.tratteggi(I), o = {}; D.parti(I).forEach(function (k) { var p = pezzoDi(I, k), t = T[p.id]; if (p.intero && k === p.id) return; o[k] = TR.findIndex(function (x) { return x.ang === t.ang && x.passo === t.passo; }); }); return o; }
/* scelte { parte: indice } → errori [{ k: [parti], testo }]; tutti = false: solo il primo per ogni parte */
function problemi(I, s) {
 var o = []; D.parti(I).forEach(function (k) {
  var p = pezzoDi(I, k), si = s[k] !== undefined && s[k] !== null, ap = k !== p.id;
  if (p.intero && !ap && si) o.push({ k: [k], testo: p.nome + ': resta bianco, perché ' + p.intero.split(':')[0] + '.' });
  else if (ap && !si) o.push({ k: [k], testo: p.nome + ': dove la sezione parziale lo apre si vede il materiale tagliato, quindi lì va tratteggiato.' });
  else if (!p.intero && !si) o.push({ k: [k], testo: p.nome + ': il piano di taglio lo attraversa, quindi va tratteggiato.' });
 });
 D.tocchi(I).forEach(function (c) { if (s[c[0]] !== undefined && s[c[0]] !== null && s[c[0]] === s[c[1]]) o.push({ k: c.slice(), testo: nomeParte(I, c[0]) + ' e ' + min(nomeParte(I, c[1])) + ': si toccano e hanno lo stesso tratteggio. Cambia verso o passo a uno dei due.' }); });
 return o;
}
/* pezzi che si toccano ma non dove passa il taglio, con lo stesso tratteggio: non è un errore, si consiglia di distinguerli */
function consigli(I, s) {
 var T = D.tocchi(I).map(function (c) { return c.slice().sort().join('|'); }), C = D.contatti(I), P = Object.keys(s).filter(function (k) { return s[k] !== undefined && s[k] !== null; }), o = [];
 P.forEach(function (a) { P.forEach(function (b) { if (a < b && s[a] === s[b] && C[a.replace('*', '')][b.replace('*', '')] && T.indexOf([a, b].sort().join('|')) < 0) o.push(nomeParte(I, a) + ' e ' + min(nomeParte(I, b)) + ' hanno lo stesso tratteggio: qui le parti tagliate non si toccano, quindi può andare, ma con tratteggi diversi si distinguono meglio.'); }); }); return o;
}

/* ================= laboratorio ================= */
/* campione di tratteggio per i pulsanti */
function campione(i, w, a) { var t = TR[i], s = ''; w = w || 34; a = a || 20; if (t) for (var k = -a; k < w; k += t.passo * 3.4) s += t.ang === 45 ? 'M' + k + ' ' + a + 'l' + a + ' -' + a : 'M' + k + ' 0l' + a + ' ' + a; return '<svg viewBox="0 0 ' + w + ' ' + a + '" width="' + w + '" height="' + a + '" style="flex:none;max-width:100%;border-radius:4px;background:#f6f4ec" aria-hidden="true"><path d="' + s + '" stroke="#1b2233" stroke-width="1.2" fill="none"/></svg>'; }
function schiarito(c, k) { var P = [246, 244, 236]; return G.rgb(c.map(function (v, i) { return Math.round(P[i] + (v - P[i]) * k); })); }

var ricordo = {};
function mount(el, opts) {
 var K = g.DisBanco, L = g.Lab, n = 0, st = { I: D.trova(opts.dati) || D.elenco[0], fase: 'posti', punti: { ok: 0, tot: 0 }, fatti: {}, vivo: null, penna: 0 }, B = K.banco(el, {}), gr = {}, bott = {}, corre = 0, nuovo = true;
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b11-componi-' + (++n), ok); }
 var fo = h('div', { class: 'carta dis-comp', 'data-lente': 'mano frecce', 'aria-label': 'Foglio della sezione' }), cv = h('canvas', { style: 'display:block;width:100%;aspect-ratio:4/3;max-height:40vh;background:#0b1020;border-radius:10px;touch-action:none' }), q = K.compito(), elenco = h('div', { style: 'display:grid;gap:6px;grid-template-columns:repeat(auto-fill,minmax(140px,1fr))' });
 var mg = L.menu({ nome: 'Gruppo', opzioni: voci(), val: st.I.id, onch: apri }); mg.el.style.order = -2;
 B.sx.appendChild(fo); B.dx.appendChild(mg.el); B.dx.appendChild(q.el); var d3 = L.gruppo('Il gruppo smontato', [cv]); B.dx.appendChild(d3); B.dx.appendChild(L.gruppo('Pezzi', [elenco]));
 if (!g.document.getElementById('dis-comp')) { var css = h('style', { id: 'dis-comp' }); css.textContent = '.dis .dis-comp svg{display:block;width:100%;max-height:max(320px,calc(100vh - 190px))}.lb-pieno .dis-comp svg{max-height:calc(100vh - 80px)}@media(max-width:859px){.dis .dis-comp svg{max-height:62vh}}.dis-comp g[data-p]{cursor:grab;touch-action:none}.dis-comp g[data-p].fermo{cursor:default;pointer-events:none}'; g.document.head.appendChild(css); }
 var tre = G.tre(cv, { titolo: 'Il gruppo in 3D', nome: function (id) { return D.pezzo(st.I, id).nome; }, clic: function (id) { if (id) scegli(id); }, sopra: sopra, vivo: function () { return st.vivo; }, acceso: function () { return st.fase === 'posti' ? st.sel : null; }, nomi: function () { return st.fase !== 'fine'; }, meta: function () { return st.fase === 'fine'; }, tratti: function () { return st.fase === 'fine' ? scelti() : null; } });
 function voci() { return D.elenco.map(function (I) { return [I.id, I.nome + (st.fatti[I.id] ? ' ✓' : '')]; }); }
 function scelti() { var o = {}; Object.keys(st.tr).forEach(function (k) { if (st.tr[k] !== null) o[k.replace('*', '')] = TR[st.tr[k]]; }); return o; }

 function apri(id) {
  ferma(); st.I = D.trova(id); st.fase = 'posti'; st.sel = null; st.vivo = null; st.msg = null; st.male = []; st.primo = true; st.tr = {}; var w = fo.clientWidth || 900, a = Math.max(320, g.innerHeight - 190);
  st.pos = partenze(st.I, Math.random, w < 560 ? 0.95 : Math.max(1.2, Math.min(2.1, w / a))); st.dove = {}; st.I.pezzi.forEach(function (p) { st.dove[p.id] = p.id === st.I.base ? 0 : 1; }); mg.opzioni(voci(), id); titolo('Il gruppo smontato'); disegna(); costruisci(); upd(); var I = st.I; if (nuovo) { nuovo = false; tre.metti(I, st.dove); } else g.setTimeout(function () { if (st.I === I && cv.isConnected && !corre) tre.metti(I, st.dove); }, 30);
 }

 /* ----- foglio ----- */
 function disegna() {
  gr = {}; if (st.fase !== 'posti') return montato(); var I = st.I, T = I.pezzi.reduce(function (a, p) { var r = riquadro(I, p.id), d = st.pos[p.id]; return unisci(a, [r[0] + d[0], r[1] + d[1], r[2] + d[0], r[3] + d[1]]); }, D.box(I)); st.campo = [T[0] - 6, T[1] - 6, T[2] + 6, T[3] + 6];
  fo.innerHTML = F.svg('', T, 6, 'role="group" aria-label="Pezzi da mettere al loro posto"'); var svg = fo.firstChild;
  /* prima il pezzo di partenza, poi quelli tagliati, sopra quelli interi */
  I.pezzi.slice().sort(function (a, b) { return peso(a) - peso(b); }).forEach(function (p) {
   var e = g.document.createElementNS('http://www.w3.org/2000/svg', 'g'), s = '';
   mostrati(I, p.id).forEach(function (o) { s += '<rect class="presa" x="' + o.box[0][0] + '" y="' + (-o.box[1][2]) + '" width="' + (o.box[1][0] - o.box[0][0]) + '" height="' + (o.box[1][2] - o.box[0][2]) + '" fill="transparent"/>'; });
   e.innerHTML = s + figura(I, p.id); e.setAttribute('data-p', p.id); if (p.id === I.base) e.setAttribute('class', 'fermo'); svg.appendChild(e); gr[p.id] = e; posa(p.id);
  }); segna(); prese();
 }
 /* un pezzo da solo: la sua macchia di colore e le linee, senza tratteggi */
 function figura(I, id) { var k = I.id + '/' + id; return ricordo[k] || (ricordo[k] = '<path d="' + D.zone(D.mappa(I, [id]))[id] + '" fill="' + schiarito(G.colore(I, id), 0.38) + '"/>' + G.disegno(Object.assign({}, D.sezione(I, { solo: [id] }), { tratteggi: [] }))); }
 function peso(p) { return p.id === st.I.base ? 0 : p.intero ? 2 : 1; }
 function posa(id) { gr[id].setAttribute('transform', 'translate(' + st.pos[id][0] + ' ' + (-st.pos[id][1]) + ')'); }
 /* sul telefono i pezzi sottili si prendono anche appena fuori dal bordo: almeno 26 px */
 function prese() { var s = fo.querySelector('svg'), m = s && s.getScreenCTM(), k = m ? Math.hypot(m.a, m.b) : 0; if (!k) return; [].forEach.call(fo.querySelectorAll('.presa'), function (r) { if (!r._b) r._b = ['x', 'y', 'width', 'height'].map(function (a) { return +r.getAttribute(a); }); var b = r._b, x = Math.max(1, (26 / k - b[2]) / 2), y = Math.max(1, (26 / k - b[3]) / 2); r.setAttribute('x', b[0] - x); r.setAttribute('width', b[2] + 2 * x); r.setAttribute('y', b[1] - y); r.setAttribute('height', b[3] + 2 * y); }); }
 if (g.ResizeObserver) new g.ResizeObserver(prese).observe(fo);
 function segna() { Object.keys(gr).forEach(function (id) { gr[id].style.filter = id === st.sel ? 'drop-shadow(0 0 1.3px #1c62d1) drop-shadow(0 0 .6px #1c62d1)' : st.male.indexOf(id) >= 0 ? 'drop-shadow(0 0 1.3px #e8590c)' : ''; }); }
 function sposta(id, d) { // resta sul foglio
  var r = riquadro(st.I, id), c = st.campo; d = [PASSO * Math.round(d[0] / PASSO), PASSO * Math.round(d[1] / PASSO)]; [0, 1].forEach(function (i) { while (r[i] + d[i] < c[i] - 0.01) d[i] += PASSO; while (r[i + 2] + d[i] > c[i + 2] + 0.01) d[i] -= PASSO; }); st.pos[id] = d; posa(id);
 }
 function mosso() { if (st.msg || st.male.length) { st.msg = null; st.male = []; segna(); upd(); } }
 fo.addEventListener('pointerdown', function (e) {
  var t = e.target.closest && e.target.closest('g[data-p]'), id = t && t.getAttribute('data-p'); if (!id || st.fase !== 'posti' || e.button) return; e.preventDefault(); scegli(id);
  var s = fo.querySelector('svg'), m = s.getScreenCTM().inverse(), d0 = st.pos[id].slice(), x0 = e.clientX, y0 = e.clientY, mio = e.pointerId, ha = false; try { t.setPointerCapture(mio); } catch (x) { /* dito già alzato */ }
  function mu(v) { if (v.pointerId !== mio) return; var dx = v.clientX - x0, dy = v.clientY - y0; if (!ha && Math.hypot(dx, dy) < 3) return; ha = true; sposta(id, [d0[0] + m.a * dx + m.c * dy, d0[1] - m.b * dx - m.d * dy]); }
  function su(v) { if (v.pointerId !== mio) return; s.removeEventListener('pointermove', mu); s.removeEventListener('pointerup', su); s.removeEventListener('pointercancel', su); if (ha) mosso(); }
  s.addEventListener('pointermove', mu); s.addEventListener('pointerup', su); s.addEventListener('pointercancel', su);
 });
 fo.addEventListener('pointerover', function (e) { if (st.fase !== 'posti' || e.pointerType === 'touch') return; var t = e.target.closest && e.target.closest('g[data-p]'); sopra(t ? t.getAttribute('data-p') : null); }); fo.addEventListener('pointerleave', function () { sopra(null); });
 function freccia(dx, dy, grande) { if (st.fase !== 'posti' || !st.sel) return false; var k = grande ? 4 * PASSO : PASSO, d = st.pos[st.sel]; sposta(st.sel, [d[0] + dx * k, d[1] + dy * k]); mosso(); }
 function gira(e) { if (st.fase !== 'posti') return false; var L1 = st.I.pezzi.filter(function (p) { return p.id !== st.I.base; }).map(function (p) { return p.id; }), i = L1.indexOf(st.sel); scegli(L1[(i + (e && e.shiftKey ? -1 : 1) + L1.length) % L1.length]); }
 function dillo() { return st.sel ? min(D.pezzo(st.I, st.sel).nome) + (st.pos[st.sel][0] || st.pos[st.sel][1] ? ', spostato' : '') : ''; }
 if (g.DISEGNI) g.DISEGNI.tasti(fo, { nome: 'Foglio della sezione', frecce: freccia, altri: { p: gira }, dillo: dillo, tasti: function () { return st.fase === 'posti' ? 'P = pezzo successivo · frecce = lo spostano di 2,5 mm (Maiusc = 10)' : 'Tab = pezzi da tratteggiare · Invio = applica il tratteggio scelto'; } });
 function tasti(e) { var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d && st.sel && st.fase === 'posti') { e.preventDefault(); freccia(d[0], d[1], e.shiftKey); if (g.DISEGNI) g.DISEGNI.leggi(dillo); } }
 elenco.addEventListener('keydown', tasti);

 /* gruppo montato: linee del disegno senza tratteggi, sopra i tratteggi scelti; ogni parte si clicca */
 function montato() {
  var I = st.I, W = {}, z; if (!I._parti) { // zone delle parti: quella aperta di un pezzo intero è a sé
   var M = D.mappa(I), m = new M.m.constructor(M.m), id = M.id.slice(); D.parti(I).forEach(function (k) { if (k.indexOf('*') < 0) return; var p = k.slice(0, -1), c = id.push(k); D.solidi(I, D.pezzo(I, p)).forEach(function (s) { D.finestre(s, I.aperti[p]).forEach(function (w) { for (var j = 0; j < M.h; j++) for (var i = 0; i < M.w; i++) { var x = M.x0 + (i + 0.5) / M.k, y = M.z1 - (j + 0.5) / M.k; if (x > w[0] && x < w[2] && y > w[1] && y < w[3] && m[j * M.w + i] && id[m[j * M.w + i] - 1] === p) m[j * M.w + i] = c; } }); }); }); I._parti = D.zone(Object.assign({}, M, { m: m, id: id }));
   I._linee = G.disegno(Object.assign({}, D.sezione(I), { tratteggi: [] }));
  }
  z = I._parti; Object.keys(st.tr).forEach(function (k) { if (st.tr[k] !== null) W[k] = righe(I, k, st.tr[k]); });
  fo.innerHTML = F.svg(D.parti(I).map(function (k) { return z[k] ? '<path d="' + z[k] + '" data-z="' + k + '" fill="' + G.rgb(G.colore(I, k.replace('*', ''))) + '" fill-opacity="0"' + (st.fase === 'tratti' ? ' data-premi="' + U.esc(nomeParte(I, k)) + ', ' + (st.tr[k] === undefined || st.tr[k] === null ? 'bianco' : 'tratteggio ' + NOMI[st.tr[k]]) + '" style="cursor:pointer"' : '') + '/>' : ''; }).join('') + '<g pointer-events="none">' + Object.keys(W).map(function (k) { return W[k]; }).join('') + I._linee + '</g>', D.box(I), 8, 'role="group" aria-label="Sezione del gruppo montato"'); tinte();
 }
 function righe(I, k, i) { var id = k.replace('*', ''), q = I.id + '/' + k + '/' + i; return ricordo[q] || (ricordo[q] = D.righe(I, id, TR[i], !!D.pezzo(I, id).intero && k === id).map(function (r) { return F.linea(r.a, r.b, 'f', [0, 0]); }).join('')); }
 function tinte() { [].forEach.call(fo.querySelectorAll('[data-z]'), function (p) { var k = p.getAttribute('data-z'), male = st.male.indexOf(k) >= 0; p.setAttribute('fill', male ? '#e8590c' : G.rgb(G.colore(st.I, k.replace('*', '')))); p.setAttribute('fill-opacity', st.fase === 'fine' ? 0 : male ? 0.45 : k === st.vivo ? 0.6 : 0.22); }); }
 fo.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-z]'); if (t && st.fase === 'tratti') tratteggia(t.getAttribute('data-z')); });
 fo.addEventListener('pointermove', function (e) { if (st.fase !== 'tratti' || e.pointerType === 'touch') return; var t = e.target.closest && e.target.closest('[data-z]'); sopra(t ? t.getAttribute('data-z') : null); });
 fo.addEventListener('focusin', function (e) { var t = e.target.getAttribute && e.target.getAttribute('data-z'); if (t) sopra(t); });
 function tratteggia(k) { st.tr[k] = st.penna === st.tr[k] ? null : st.penna; st.msg = null; st.male = []; disegna(); segnaElenco(); upd(); }

 /* ----- elenco dei pezzi, 3D ----- */
 function sopra(k) { if (k === st.vivo) return; var id = k && k.replace('*', ''); st.vivo = st.fase === 'posti' ? id : k; if (st.fase === 'tratti') tinte(); Object.keys(bott).forEach(function (j) { bott[j].b.style.outline = j === st.vivo ? '1px solid var(--hd)' : ''; }); tre.disegna(); }
 function scegli(id) { if (st.fase === 'tratti') return tratteggia(id); if (st.fase !== 'posti' || id === st.I.base) return; st.sel = id; segna(); segnaElenco(); tre.disegna(); upd(); }
 function costruisci() {
  elenco.innerHTML = ''; bott = {}; (st.fase === 'posti' ? st.I.pezzi.map(function (p) { return p.id; }) : D.parti(st.I)).forEach(function (k) {
   var s = h('span', { style: 'flex:none;line-height:0' }), t = h('span', { style: 'flex:1;min-width:0' }), b = h('button', { type: 'button', class: 'lb-b', style: 'display:flex;gap:8px;align-items:center;text-align:left', onclick: function () { scegli(k); }, onpointerenter: function () { sopra(k); }, onpointerleave: function () { sopra(null); } }, [s, t]); bott[k] = { b: b, s: s, t: t }; elenco.appendChild(b);
  }); segnaElenco();
 }
 function segnaElenco() {
  Object.keys(bott).forEach(function (k) {
   var o = bott[k], p = pezzoDi(st.I, k), base = k === st.I.base, su = st.fase === 'posti' && k === st.sel; o.b.classList.toggle('on', su); o.b.disabled = (st.fase === 'posti' && base) || st.fase === 'fine';
   o.s.innerHTML = st.fase === 'posti' ? '<span style="display:block;width:14px;height:14px;border-radius:4px;background:' + G.rgb(G.colore(st.I, p.id)) + '"></span>' : campione(st.tr[k] === undefined || st.tr[k] === null ? -1 : st.tr[k]);
   o.t.textContent = st.fase === 'posti' ? G.conQ(p) + (base ? ' (fermo)' : '') : nomeParte(st.I, k); if (st.fase === 'posti') o.b.setAttribute('aria-pressed', String(su)); else o.b.setAttribute('aria-label', nomeParte(st.I, k) + ', ' + (st.tr[k] === undefined || st.tr[k] === null ? 'bianco' : 'tratteggio ' + NOMI[st.tr[k]]));
   o.b.style.borderColor = st.male.indexOf(k) >= 0 ? 'var(--rv)' : '';
  });
 }

 /* ----- il gruppo si monta nel 3D quando i pezzi sono a posto ----- */
 function ferma() { if (corre) g.cancelAnimationFrame(corre); corre = 0; }
 function monta() {
  ferma(); var I = st.I, o = D.ordine(I), N = o.length - 1, t0 = null; if (g.ASPETTO && g.ASPETTO.fermo && g.ASPETTO.fermo()) { o.forEach(function (id) { st.dove[id] = 0; }); tre.metti(I, st.dove); return; }
  corre = g.requestAnimationFrame(function passo(t) { corre = 0; if (!cv.isConnected || st.I !== I) return; if (t0 === null) t0 = t; var x = Math.min(N, (t - t0) / 420); o.forEach(function (id, i) { var u = i ? Math.max(0, Math.min(1, x - i + 1)) : 1; st.dove[id] = i ? 1 - u * u * (3 - 2 * u) : 0; }); tre.metti(I, st.dove, x < N); if (x < N) corre = g.requestAnimationFrame(passo); });
 }

 function titolo(t) { d3.querySelector('h3').textContent = t; }

 /* ----- verifiche ----- */
 function passa() { st.fase = 'tratti'; st.sel = null; st.male = []; st.primo = true; st.I.pezzi.forEach(function (p) { st.pos[p.id] = [0, 0]; }); titolo('Il gruppo montato'); disegna(); costruisci(); monta(); }
 function finito() { st.fase = 'fine'; st.male = []; st.fatti[st.I.id] = true; mg.opzioni(voci(), st.I.id); titolo('Il gruppo tagliato a metà'); ferma(); st.I.pezzi.forEach(function (p) { st.dove[p.id] = 0; }); disegna(); costruisci(); tre.metti(st.I, st.dove); }
 function verifica() {
  var I = st.I, e; if (st.fase === 'posti') { e = fuori(I, st.pos); if (st.primo) { st.primo = false; esito(!e.length); } if (!e.length) { st.msg = { ok: true, t: 'I pezzi sono tutti al loro posto.' }; passa(); } else { st.male = e; st.msg = { ok: false, t: e.length === 1 ? 'Un pezzo è fuori posto' : e.length + ' pezzi sono fuori posto', L: e.slice(0, 4).map(function (id) { return D.pezzo(I, id).nome + ': ' + perche(I, id, st.pos).testo; }) }; segna(); } }
  else { e = problemi(I, st.tr); if (st.primo) { st.primo = false; esito(!e.length); } if (!e.length) { var c = consigli(I, st.tr); finito(); st.msg = { ok: true, t: 'Sezione completa', L: c, s: 'Adesso rifalla su carta, in scala 1:1, partendo dal gruppo smontato: è l\'esercizio della prova in itinere.' }; } else { st.male = [].concat.apply([], e.map(function (x) { return x.k; })); st.msg = { ok: false, t: e.length === 1 ? 'C\'è una cosa da correggere' : 'Ci sono ' + e.length + ' cose da correggere', L: e.slice(0, 4).map(function (x) { return x.testo; }) }; tinte(); } }
  segnaElenco(); upd();
 }
 function mostrami() { if (st.primo) { st.primo = false; esito(false); } if (st.fase === 'posti') { st.msg = { ok: true, t: 'Ecco i pezzi al loro posto.' }; passa(); } else { st.tr = soluzione(st.I); finito(); st.msg = { ok: true, t: 'Ecco una soluzione', s: 'Non è l\'unica: basta che i pezzi tagliati che si toccano abbiano tratteggi diversi e che viti, alberi, dadi e perni restino bianchi.' }; } upd(); }
 function upd() {
  var f = st.fase, i = D.elenco.indexOf(st.I), t = q.testo, c = q.fare; t.innerHTML = c.innerHTML = ''; t.appendChild(h('p', { class: 'dom', style: 'margin-bottom:4px', text: f === 'posti' ? '1. Metti ogni pezzo al suo posto' : f === 'tratti' ? '2. Tratteggia i pezzi tagliati' : st.I.nome }));
  t.appendChild(h('p', { style: 'margin:0 0 8px;font-size:15px;line-height:1.45', text: f === 'posti' ? st.I.scopo + ' Trascina i pezzi attorno a quello di partenza (' + min(D.pezzo(st.I, st.I.base).nome) + '), che non si muove.' : f === 'tratti' ? 'Scegli un tratteggio e clicca i pezzi che il piano attraversa; un altro clic lo toglie. Chi resta intero si lascia bianco.' : st.I.scopo }));
  if (f === 'tratti') {
   c.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 4px', role: 'group', 'aria-label': 'Tratteggio da applicare' }, TR.map(function (_, k) { return h('button', { type: 'button', class: 'lb-b' + (st.penna === k ? ' on' : ''), style: 'padding:6px;line-height:0', 'aria-pressed': String(st.penna === k), 'aria-label': 'tratteggio ' + NOMI[k], title: cap(NOMI[k]), html: campione(k, 52, 26), onclick: function () { st.penna = k; upd(); } }); })));
   c.appendChild(h('div', { style: 'font-size:14px;color:var(--mu);margin:0 0 8px', text: 'Scelto: ' + NOMI[st.penna] + '.' }));
  }
  if (st.msg) { var m = h('div', { class: 'fbk ' + (st.msg.ok ? 'si' : 'no'), style: 'margin:0 0 8px' }, [h('b', { class: 'e', text: (st.msg.ok ? '✅ ' : '❌ ') + st.msg.t })]); if (st.msg.L && st.msg.L.length) m.appendChild(h('ul', { style: 'margin:4px 0;padding-left:20px' }, st.msg.L.map(function (t) { return h('li', { style: 'margin:3px 0', text: t }); }))); if (st.msg.s) m.appendChild(h('span', { text: st.msg.s })); c.appendChild(m); }
  c.appendChild(h('div', { class: 'lb-riga' }, f === 'fine' ? [L.pulsante('Prossimo gruppo →', function () { apri(D.elenco[(i + 1) % D.elenco.length].id); }, { classe: 'pri' }), L.pulsante('Rifallo', function () { apri(st.I.id); })] : [L.pulsante('Verifica', verifica, { classe: 'pri' }), L.pulsante('Mostrami', mostrami), L.pulsante('Ricomincia', function () { apri(st.I.id); })]));
  if (st.punti.tot) c.appendChild(h('div', { style: 'font-size:14px;color:var(--mu)', text: 'Giusti al primo colpo: ' + st.punti.ok + ' su ' + st.punti.tot }));
 }
 apri(st.I.id);
}

g.LabComponi = { mount: mount, _core: { PASSO: PASSO, TR: TR, NOMI: NOMI, riquadro: riquadro, partenze: partenze, fuori: fuori, dentro: dentro, perche: perche, soluzione: soluzione, problemi: problemi, consigli: consigli, nomeParte: nomeParte } };
if (typeof module !== 'undefined') module.exports = g.LabComponi;
})(typeof window !== 'undefined' ? window : globalThis);
