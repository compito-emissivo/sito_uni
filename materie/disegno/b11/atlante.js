/* Disegno tecnico · laboratori del Blocco 11: complessivi e particolari. Sei strumenti:
 *  montaggio   – dall'esploso al gruppo montato, un pezzo alla volta: chi non passa e chi blocca gli altri lo calcola la geometria
 *  componi     – la sezione del gruppo si compone trascinando i pezzi al loro posto
 *  errore      – caccia all'errore nella sezione di un complessivo
 *  distinta    – numeri di posizione, nomi e quantità
 *  particolare – quattro disegni dello stesso pezzo: quale permette davvero il montaggio?
 *  catene      – catene di quote: gioco risultante, con le tolleranze
 * Pezzi e sezioni in insiemi.js; prove in tests/insiemi_disegno_b11_test.js e tests/atlante_disegno_b11_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), F = g.DisFoglio || req('../core/foglio.js'), T = g.DisTavolo || req('../core/tavolo.js'), D = g.DisInsiemi || req('./insiemi.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, COL = [[126, 160, 235], [240, 176, 84], [122, 200, 140], [226, 122, 122], [180, 142, 230], [96, 200, 210], [214, 206, 110]];
function min(s) { return s.charAt(0).toLowerCase() + s.slice(1); } function num(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }

/* ================= figure ================= */
function disegno(R) { var s = ''; R.fini.forEach(function (l) { s += l.k === 'l' ? F.linea(l.a, l.b, 'f', [0, 0]) : F.curva({ p: l.p, tipo: 'f' }, [0, 0]); }); return s + F.vista(R, [0, 0]); }
function palline(N, senza) { return N.map(function (n) { var a = Math.atan2(n.p[1] - n.c[1], n.p[0] - n.c[0]), q = [n.c[0] + 4.6 * Math.cos(a), n.c[1] + 4.6 * Math.sin(a)]; return F.linea(n.p, q, 'f', [0, 0]) + '<circle cx="' + n.p[0] + '" cy="' + (-n.p[1]) + '" r="0.9" fill="#1b2233"/><circle cx="' + n.c[0] + '" cy="' + (-n.c[1]) + '" r="4.6" fill="#fff" stroke="#1b2233" stroke-width="0.3"/><text x="' + n.c[0] + '" y="' + (-n.c[1] + 1.8) + '" font-size="5" text-anchor="middle" font-family="system-ui,sans-serif" fill="#1b2233">' + n.n + '</text>'; }).join(''); }
/* carta con ingrandimento: un clic o Invio ingrandisce, un altro torna intero; da tastiera le frecce spostano la parte ingrandita */
function lente(el, html) {
 el.innerHTML = html; var s = el.querySelector('svg'), v0 = s.getAttribute('viewBox'), b = v0.split(/[ ,]+/).map(Number), z = null; s.style.width = '100%'; s.style.display = 'block'; s.style.maxHeight = '70vh'; vedi(null);
 function vedi(p) { z = p && [0, 1].map(function (i) { return Math.max(b[i], Math.min(b[i] + b[i + 2], p[i])); }); s.setAttribute('viewBox', z ? [z[0] - b[2] / 6, z[1] - b[3] / 6, b[2] / 3, b[3] / 3].join(' ') : v0); s.style.cursor = z ? 'zoom-out' : 'zoom-in'; }
 s.addEventListener('click', function (e) { var m = s.getScreenCTM(); if (z || !m) return vedi(null); var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); vedi([p.x, p.y]); });
 function cambia() { vedi(z ? null : [b[0] + b[2] / 2, b[1] + b[3] / 2]); }
 if (g.DISEGNI) g.DISEGNI.tasti(s, { nome: 'Disegno del gruppo', tasti: function () { return z ? 'frecce = spostano · Invio o 0 = disegno intero' : 'Invio = ingrandisce'; }, dillo: function () { return z ? 'ingrandito 3 volte' : 'disegno intero'; }, altri: { Enter: cambia, ' ': cambia },
  frecce: function (dx, dy, tanto) { if (!z) return false; var k = tanto ? 5 : 15; vedi([z[0] + dx * b[2] / k, z[1] - dy * b[3] / k]); }, zoom: function (f) { if (f > 1 === !!z) return false; cambia(); }, iniziale: function () { if (!z) return false; vedi(null); } });
}
function selInsieme(v, f) { return U.selettore(D.elenco.map(function (I) { return [I.id, I.nome]; }), v, f); }
function griglia(a, b2) { return h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, a), h('div', { class: 'pan' }, b2)])]); }
function punti(st) { return h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' }); }

function esitoDi(tool, st, opts) { var f = U.esitoFn('b11', st, opts); return function (ok) { st.ex = st.ex || {}; st.ex.tool = tool; f(ok); }; }

/* ================= montaggio ================= */
function scena(I, dove, col) { // dove[id] = frazione di esploso
 var o = []; I.pezzi.forEach(function (p, i) { D.solidi(I, p).forEach(function (s, k) { o.push({ solido: D.trasla(s, D.via(p, k, dove[p.id])), col: (col && col[p.id]) || COL[i % COL.length] }); }); }); return o;
}
function toolMontaggio(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = esitoDi('montaggio', st, opts), I, dove, mont, err, corre = null, cv = h('canvas', { class: 'tred', style: 'height:460px' }), tre = null, q = h('div', {}), msg = h('div', {}), fo = h('div', { class: 'carta', style: 'margin-top:10px' });
 el.appendChild(griglia([h('h3', { text: 'Dall\'esploso al gruppo montato' }), cv, h('div', { class: 'nt', text: 'Trascina per girare.' }), fo], [h('div', { class: 'riga' }, [h('label', { text: 'Gruppo', style: 'min-width:0' }), selInsieme('puleggia', function (v) { metti(v); })]), q]));
 function metti(id) { I = D.trova(id); dove = {}; I.pezzi.forEach(function (p) { dove[p.id] = p.id === I.base ? 0 : 1; }); mont = [I.base]; err = 0; msg = h('div', {}); fo.style.display = 'none'; if (corre) cancelAnimationFrame(corre); corre = null; if (!tre) tre = F.gira3D(cv, scena(I, dove), { az: -0.55, el: 0.35 }), tre.disegna(); else tre.solido(scena(I, dove)); upd(); }
 function muovi(id, da, a, fine) { var t0 = null; function passo(t) { if (!cv.isConnected) return; if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / 700), e = k * k * (3 - 2 * k); dove[id] = da + (a - da) * e; tre.solido(scena(I, dove), k < 1); if (k < 1) corre = requestAnimationFrame(passo); else { corre = null; fine(); } } corre = requestAnimationFrame(passo); }
 function prova(p) {
  if (corre) return; var r = D.mossa(I, mont, p.id); msg = h('div', { class: 'fbk ' + (r.ok ? 'si' : 'no'), text: r.ok ? '✅ ' + p.nome + (p.q > 1 ? ' (' + p.q + ' pezzi)' : '') + ': al suo posto' : '❌ ' + r.perche });
  if (!r.ok) { err++; muovi(p.id, 1, 0.75, function () { muovi(p.id, 0.75, 1, upd); }); upd(); return; }
  muovi(p.id, 1, 0, function () { mont.push(p.id); if (mont.length === I.pezzi.length) { esito(err === 0); lente(fo, F.svg(disegno(D.sezione(I)), D.box(I), 6)); fo.style.display = ''; } upd(); }); upd();
 }
 function upd() {
  q.innerHTML = ''; var fin = mont.length === I.pezzi.length; q.appendChild(h('div', { style: 'margin:8px 0', text: I.scopo + ' (' + I.come + ')' }));
  q.appendChild(h('h3', { text: fin ? 'Gruppo montato' : 'Quale pezzo monti adesso?' }));
  I.pezzi.forEach(function (p, i) { var su = mont.indexOf(p.id), c = COL[i % COL.length]; var b = h('button', { class: 'eb', style: 'display:flex;gap:8px;align-items:center;width:100%;margin:4px 0;text-align:left' + (su >= 0 ? ';opacity:.6' : ''), onclick: function () { if (su < 0) prova(p); } }, [h('span', { style: 'flex:none;width:14px;height:14px;border-radius:4px;background:rgb(' + c.join() + ')' }), h('span', { text: p.nome + (p.q > 1 ? ' × ' + p.q : '') + (su >= 0 ? (su ? '  ✓ montato per ' + (su + 1) + 'º' : '  · punto di partenza') : '') })]); if (su >= 0) b.disabled = true; q.appendChild(b); });
  q.appendChild(msg); if (fin) q.appendChild(h('div', { class: 'nt', style: 'margin-top:6px', text: (err ? 'Errori: ' + err + '. Riprova: conta quando lo monti senza sbagliare.' : 'Montato senza errori.') + ' Sotto il pezzo in 3D c\'è la sezione: provala prima su carta, poi confronta.' }));
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb', text: 'Ricomincia', onclick: function () { metti(I.id); } }), punti(st)]));
 }
 metti('puleggia'); setTimeout(function () { if (el.isConnected) { tre.disegna(); D.blocchi(I); } }, 60);
}

/* ================= componi la sezione ================= */
/* fondo bianco dei pezzi interi: strisce orizzontali della sagoma */
function sagoma(I, p) { var d = '', B, z, L = D.solidi(I, p).filter(function (s) { return s.box[1][1] > 1e-6; }); L.forEach(function (s) { B = s.box; for (z = B[0][2] + 0.25; z < B[1][2]; z += 0.5) { var ini = null, x; for (x = B[0][0] + 0.25; x < B[1][0] + 0.5; x += 0.5) { var c = false, y; for (y = B[0][1] + 0.3; x < B[1][0] && y < B[1][1] && !c; y += 1.1) c = s.dentro([x, y, z]); if (c && ini === null) ini = x - 0.25; if (!c && ini !== null) { d += 'M' + ini + ' ' + (-z - 0.26) + 'H' + (x - 0.25) + 'v0.52H' + ini + 'z'; ini = null; } } } }); return '<path d="' + d + '" fill="#f6f4ec"/>'; }
function partenze(I, rnd) { // spostamenti iniziali, multipli di 2,5 mm, lontani da zero
 var o = {}, B = D.box(I), n = I.pezzi.length - 1, k = 0; I.pezzi.forEach(function (p) { if (p.id === I.base) { o[p.id] = [0, 0]; return; } var b = D.solidi(I, p).reduce(function (a, s) { return [Math.min(a[0], s.box[0][0]), Math.min(a[1], s.box[0][2]), Math.max(a[2], s.box[1][0]), Math.max(a[3], s.box[1][2])]; }, [1e9, 1e9, -1e9, -1e9]); var t = (k++ + 0.5) / n, x = B[0] + (B[2] - B[0]) * t, su = k % 2; o[p.id] = [2.5 * Math.round((x - (b[0] + b[2]) / 2) / 2.5), 2.5 * Math.round((su ? B[3] + 12 - b[1] : B[1] - 12 - b[3]) / 2.5) + 2.5 * Math.round((rnd || Math.random)() * 2)]; }); return o;
}
function toolComponi(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = esitoDi('componi', st, opts), I, pos, sel, fatto, primo, fo = h('div', { class: 'carta', 'data-lente': 'mano', 'data-altrove': 'scegli il pezzo con i pulsanti accanto, poi le frecce lo spostano di 2,5 mm alla volta' }), q = h('div', {}), svg = null, gr = {}, B = null;
 el.appendChild(griglia([h('h3', { text: 'Componi la sezione del gruppo' }), fo, h('div', { class: 'nt', text: 'Trascina ogni pezzo al suo posto. Il pezzo scelto si sposta anche con le frecce della tastiera (2,5 mm alla volta).' })], [h('div', { class: 'riga' }, [h('label', { text: 'Gruppo', style: 'min-width:0' }), selInsieme('puleggia', metti)]), q]));
 function metti(id) {
  I = D.trova(id); pos = partenze(I); sel = null; fatto = null; primo = true; B = D.box(I); I.pezzi.forEach(function (p) { D.solidi(I, p).forEach(function (s) { var d = pos[p.id]; B = [Math.min(B[0], s.box[0][0] + d[0]), Math.min(B[1], s.box[0][2] + d[1]), Math.max(B[2], s.box[1][0] + d[0]), Math.max(B[3], s.box[1][2] + d[1])]; }); }); foglio(); upd();
 }
 function foglio() {
  fo.innerHTML = F.svg('', B, 6); svg = fo.firstChild; svg.style.width = '100%'; svg.style.maxHeight = '78vh'; svg.style.touchAction = 'none'; gr = {};
  if (fatto === true) { fo.innerHTML = F.svg(disegno(D.sezione(I)), D.box(I), 6); svg = fo.firstChild; svg.style.width = '100%'; svg.style.maxHeight = '78vh'; return; }
  I.pezzi.slice().sort(function (a, b) { return (a.intero ? 1 : 0) - (b.intero ? 1 : 0) || (a.id === I.base ? -1 : 0) - (b.id === I.base ? -1 : 0); }).forEach(function (p) {
   var e = document.createElementNS('http://www.w3.org/2000/svg', 'g'), R = D.sezione(I, { solo: [p.id] }); R.assi = p.id === I.base ? R.assi : []; e.innerHTML = (p.intero ? sagoma(I, p) : '') + '<g class="tr">' + disegno(R) + '</g>'; e.style.cursor = p.id === I.base ? 'default' : 'grab'; svg.appendChild(e); gr[p.id] = e; mostra(p.id);
   if (p.id === I.base) { e.style.pointerEvents = 'none'; return; }
   var w = [1e9, 1e9, -1e9, -1e9]; D.solidi(I, p).forEach(function (s) { if (s.box[1][1] <= 1e-6) return; e.insertAdjacentHTML('beforeend', '<rect x="' + (s.box[0][0] - 1) + '" y="' + (-s.box[1][2] - 1) + '" width="' + (s.box[1][0] - s.box[0][0] + 2) + '" height="' + (s.box[1][2] - s.box[0][2] + 2) + '" fill="transparent"/>'); });
   e.addEventListener('pointerdown', function (ev) { ev.preventDefault(); sceglie(p.id); var m = svg.getScreenCTM().inverse(), a = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m), d0 = pos[p.id].slice(); try { e.setPointerCapture(ev.pointerId); } catch (x) { /* dito già alzato */ }
    function mu(v) { var c = new DOMPoint(v.clientX, v.clientY).matrixTransform(m); pos[p.id] = [2.5 * Math.round((d0[0] + c.x - a.x) / 2.5), 2.5 * Math.round((d0[1] - c.y + a.y) / 2.5)]; mostra(p.id); }
    function su() { e.removeEventListener('pointermove', mu); e.removeEventListener('pointerup', su); e.removeEventListener('pointercancel', su); if (fatto) { fatto = null; upd(); } } e.addEventListener('pointermove', mu); e.addEventListener('pointerup', su); e.addEventListener('pointercancel', su); });
  });
 }
 function mostra(id) { gr[id].setAttribute('transform', 'translate(' + pos[id][0] + ' ' + (-pos[id][1]) + ')'); }
 function sceglie(id) { sel = id; Object.keys(gr).forEach(function (k) { gr[k].style.filter = k === id ? 'drop-shadow(0 0 1.2px #1c62d1)' : ''; }); upd(); }
 function tasti(e) { if (!svg || !el.isConnected || !fo.isConnected) { document.removeEventListener('keydown', tasti); return; } var k = { ArrowLeft: [-2.5, 0], ArrowRight: [2.5, 0], ArrowUp: [0, 2.5], ArrowDown: [0, -2.5] }[e.key]; if (!k || !sel || fatto === true || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName || '')) return; e.preventDefault(); pos[sel] = [pos[sel][0] + k[0], pos[sel][1] + k[1]]; mostra(sel); if (fatto) { fatto = null; upd(); } }
 document.addEventListener('keydown', tasti);
 function fuori() { return I.pezzi.filter(function (p) { return pos[p.id][0] || pos[p.id][1]; }); }
 function upd() {
  q.innerHTML = ''; q.appendChild(h('div', { style: 'margin:8px 0', text: I.scopo })); q.appendChild(h('div', { class: 'nt', text: (sel ? 'Scelto: ' + min(D.pezzo(I, sel).nome) + '. ' : '') + 'Il pezzo di partenza è ' + min(D.pezzo(I, I.base).nome) + ': resta fermo.' }));
  I.pezzi.forEach(function (p) { if (p.id !== I.base) q.appendChild(h('button', { class: 'eb' + (sel === p.id ? ' on' : ''), text: p.nome + (p.q > 1 ? ' × ' + p.q : ''), onclick: function () { if (fatto !== true) sceglie(p.id); } })); });
  q.appendChild(h('div', { style: 'margin-top:10px' }, [h('button', { class: 'eb prim', text: 'Verifica', onclick: function () { if (fatto === true) return; var f = fuori(); if (primo) { primo = false; esito(!f.length); } fatto = f.length ? f : true; if (fatto === true) foglio(); upd(); } }), h('button', { class: 'eb', text: 'Metti tutto a posto', onclick: function () { if (primo) { primo = false; esito(false); } fatto = true; I.pezzi.forEach(function (p) { pos[p.id] = [0, 0]; }); foglio(); upd(); } }), h('button', { class: 'eb', text: 'Ricomincia', onclick: function () { metti(I.id); } }), punti(st)]));
  if (fatto === true) q.appendChild(h('div', { class: 'fbk si', text: '✅ Ecco la sezione: tratteggi diversi tra i pezzi a contatto, viti e alberi interi' }));
  else if (fatto) { q.appendChild(h('div', { class: 'fbk no', text: '❌ ' + (fatto.length === 1 ? 'Un pezzo è fuori posto' : fatto.length + ' pezzi sono fuori posto') })); q.appendChild(h('ul', { class: 'com' }, fatto.map(function (p) { var d = pos[p.id], v = Object.keys(D.blocchi(I).T[p.id]).filter(function (k) { return D.blocchi(I).T[p.id][k] || D.blocchi(I).T[k][p.id]; }).map(function (k) { return min(D.pezzo(I, k).nome); }); return h('li', { text: p.nome + ': sei a ' + num(Math.hypot(d[0], d[1])) + ' mm dal posto giusto. Deve toccare: ' + v.join(', ') + '.' }); }))); }
 }
 metti('puleggia');
}

/* ================= caccia all'errore ================= */
function genErrore(rnd, id, k) { // k = indice del caso; oltre la fine = nessun errore
 rnd = rnd || Math.random; var I = id ? D.trova(id) : D.elenco[Math.floor(rnd() * D.elenco.length)], C = D.CASI[I.id]; if (k === undefined) k = Math.floor(rnd() * (C.length + 0.6)); var c = C[k] || null, giusta = c ? c[0] : 'nessuno';
 var altre = C.map(function (x) { return x[0]; }).concat(['nessuno', 'filetto', 'uguale', 'intero', 'manca']).filter(function (x, i, a) { return x !== giusta && a.indexOf(x) === i && (x !== 'filetto' || I.pezzi.some(function (p) { return p.fil; })) && (x !== 'manca' || C.some(function (y) { return y[0] === 'manca'; })); }).sort(function () { return rnd() - 0.5; }).slice(0, 3);
 var o = [giusta].concat(altre).sort(function () { return rnd() - 0.5; }); return { I: I, c: c, opz: o, ok: o.indexOf(giusta), perche: c ? c[2] : 'Il disegno è corretto: tratteggi diversi tra i pezzi a contatto, viti e alberi interi, giochi e filetti al loro posto.' };
}
function toolErrore(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = esitoDi('errore', st, opts), fo = h('div', { class: 'carta' }), q = h('div', {}), fo2 = h('div', { class: 'carta', style: 'margin-top:10px;display:none' }), ult = '';
 el.appendChild(griglia([h('h3', { text: 'Che cosa non va in questo complessivo?' }), fo, h('div', { class: 'nt', text: 'Clicca sul disegno per ingrandire un punto, clicca di nuovo per tornare. Il gioco sopra le linguette è disegnato più grande del vero.' }), fo2], [q]));
 function nuova() { var e; do { e = genErrore(); } while (e.I.id + (e.c ? e.c[2] : '') === ult); ult = e.I.id + (e.c ? e.c[2] : ''); st.ex = e; st.esito = null; st.scelta = undefined; lente(fo, F.svg(disegno(D.conErrore(e.I, e.c)), D.box(e.I), 6)); fo2.style.display = 'none'; upd(); }
 function upd() {
  var e = st.ex; q.innerHTML = ''; q.appendChild(h('div', { style: 'margin-bottom:8px', text: e.I.nome + '. ' + e.I.scopo }));
  e.opz.forEach(function (k, i) { var b = h('button', { class: 'eb', style: 'display:block;width:100%;text-align:left;margin:4px 0' + (st.esito ? (i === e.ok ? ';border-color:var(--ok)' : i === st.scelta ? ';border-color:var(--rv)' : '') : ''), text: D.FRASI[k], onclick: function () { if (st.esito) return; st.scelta = i; st.esito = { ok: i === e.ok }; esito(i === e.ok); if (e.c) { lente(fo2, F.svg(disegno(D.sezione(e.I)), D.box(e.I), 6)); fo2.insertAdjacentHTML('afterbegin', '<div style="color:#1b2233;font-size:14px;padding:8px 12px 0">Disegno corretto</div>'); fo2.style.display = ''; } upd(); } }); q.appendChild(b); });
  if (st.esito) { q.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: (st.esito.ok ? '✅ Giusto' : '❌ Era: ' + min(D.FRASI[e.opz[e.ok]])) })); q.appendChild(h('div', { style: 'margin:6px 0', text: e.perche })); }
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altro disegno', onclick: nuova }), punti(st)]));
 }
 nuova();
}

/* ================= distinta ================= */
function toolDistinta(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = esitoDi('distinta', st, opts), I, N, ris, ver, primo, nomi, fo = h('div', { class: 'carta' }), q = h('div', {});
 el.appendChild(griglia([h('h3', { text: 'Numeri di posizione' }), fo, h('div', { class: 'nt', text: 'Clicca per ingrandire. Quantità: conta anche i pezzi che la sezione non mostra, come quelli nella metà tolta.' })], [h('div', { class: 'riga' }, [h('label', { text: 'Gruppo', style: 'min-width:0' }), selInsieme('puleggia', metti)]), q]));
 function metti(id) { I = D.trova(id); var R = D.sezione(I); N = D.numeri(I, R); var cam = U.mescola(I.pezzi.map(function (_, i) { return i + 1; })); N.forEach(function (n, i) { n.n = cam[i]; }); N.sort(function (a, b) { return a.n - b.n; }); ris = {}; ver = false; primo = true; var altri = ['Copiglia', 'Ghiera', 'Molla', 'Cuscinetto']; nomi = U.mescola(I.pezzi.map(function (p) { return p.nome; }).concat(altri.slice(0, 2))); lente(fo, F.svg(disegno(R) + palline(N), [D.box(I)[0] - 6, D.box(I)[1] - 19, D.box(I)[2] + 6, D.box(I)[3] + 19], 3)); upd(); }
 function giusto(n) { var p = D.pezzo(I, n.id), r = ris[n.n] || {}; return { nome: r.nome === p.nome, q: +r.q === p.q, p: p }; }
 function upd() {
  q.innerHTML = ''; q.appendChild(h('div', { style: 'margin:8px 0', text: I.scopo })); var t = h('table', { style: 'border-collapse:collapse;width:100%' }); t.appendChild(h('tr', {}, ['Pos.', 'Denominazione', 'Q.tà'].map(function (x) { return h('th', { style: 'text-align:left;padding:4px' + (x === 'Denominazione' ? ';width:100%' : ''), text: x }); })));
  N.forEach(function (n) { var r = ris[n.n] = ris[n.n] || {}, g1 = giusto(n), bo = function (ok) { return ver ? 'border-color:' + (ok ? 'var(--ok)' : 'var(--rv)') : ''; }; var s1 = U.selettore([['', '—']].concat(nomi.map(function (x) { return [x, x]; })), r.nome || '', function (v) { r.nome = v; ver = false; upd(); }), s2 = U.selettore([['', '—'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']], r.q || '', function (v) { r.q = v; ver = false; upd(); }); s1.style.cssText = 'width:100%;min-width:0;' + bo(g1.nome); s2.style.cssText = bo(g1.q); s1.setAttribute('aria-label', 'nome della posizione ' + n.n); s2.setAttribute('aria-label', 'quantità della posizione ' + n.n);
   t.appendChild(h('tr', {}, [h('td', { style: 'padding:4px;font-weight:600', text: String(n.n) }), h('td', { style: 'padding:4px' }, [s1]), h('td', { style: 'padding:4px' }, [s2])])); if (ver === 'ok') t.appendChild(h('tr', {}, [h('td', {}), h('td', { class: 'nt', colspan: '2', style: 'padding:0 4px 6px', text: g1.p.sigla ? g1.p.sigla : 'Materiale: ' + g1.p.mat })])); });
  q.appendChild(t); q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Verifica', onclick: function () { if (N.some(function (n) { return !ris[n.n].nome || !ris[n.n].q; })) { ver = 'manca'; upd(); ver = false; return; } var ok = N.every(function (n) { var x = giusto(n); return x.nome && x.q; }); if (primo) { primo = false; esito(ok); } ver = ok ? 'ok' : 'no'; upd(); } }), h('button', { class: 'eb', text: 'Rimescola i numeri', onclick: function () { metti(I.id); } }), punti(st)]));
  if (ver === 'manca') q.appendChild(h('div', { class: 'fbk no', text: 'Completa tutte le righe.' })); if (ver === 'no') q.appendChild(h('div', { class: 'fbk no', text: '❌ Correggi le caselle in arancio' })); if (ver === 'ok') q.appendChild(h('div', { class: 'fbk si', text: '✅ Distinta giusta. Sotto ogni riga trovi la designazione unificata o il materiale, scelto qui come esempio.' }));
 }
 metti('puleggia');
}

/* ================= particolare ================= */
function toolParticolare(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = esitoDi('particolare', st, opts), fo = h('div', { class: 'carta' }), q = h('div', {}), ult = -1;
 el.appendChild(griglia([h('h3', { text: 'Il gruppo montato' }), fo, h('div', { class: 'nt', text: 'Clicca per ingrandire.' })], [q]));
 function nuova() { var k; do { k = Math.floor(Math.random() * D.PARTI.length); } while (k === ult); ult = k; var P = D.PARTI[k], I = D.trova(P[0]), o = U.mescola([0, 1, 2, 3]); st.ex = { P: P, I: I, o: o, ok: o.indexOf(0), R: o.map(function (i) { return D.particolare(I, P[1], i ? P[2][i - 1][0] : undefined); }) }; st.esito = null; st.scelta = undefined; lente(fo, F.svg(disegno(D.sezione(I)), D.box(I), 6)); upd(); }
 function upd() {
  var e = st.ex, p = D.pezzo(e.I, e.P[1]); q.innerHTML = ''; q.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: 'Devi fare il disegno di particolare: ' + min(p.nome) + '. Quale permette il montaggio del gruppo?' }));
  var gr = h('div', { style: 'display:grid;gap:8px' }), B = e.R.reduce(function (a, R) { return [Math.min(a[0], R.box[0]), Math.min(a[1], R.box[1]), Math.max(a[2], R.box[2]), Math.max(a[3], R.box[3])]; }, [1e9, 1e9, -1e9, -1e9]);
  e.R.forEach(function (R, i) { var col = st.esito ? (i === e.ok ? 'var(--ok)' : i === st.scelta ? 'var(--rv)' : 'transparent') : 'transparent', t = e.o[i] ? e.P[2][e.o[i] - 1][1] : 'Giusto. ' + e.P[3]; gr.style.gridTemplateColumns = B[2] - B[0] > 1.8 * (B[3] - B[1]) ? '1fr' : '1fr 1fr'; gr.appendChild(h('button', { class: 'carta', 'aria-label': 'disegno ' + (i + 1), style: 'padding:0;border:3px solid ' + col + ';cursor:pointer;border-radius:10px;font:inherit;text-align:left;vertical-align:top', html: F.svg(disegno(R), B, 5, 'style="display:block;width:100%;max-height:240px"') + (st.esito ? '<div style="color:#1b2233;font-size:13px;padding:0 8px 8px">' + U.esc(t) + '</div>' : ''), onclick: function () { if (st.esito) return; st.scelta = i; st.esito = { ok: i === e.ok }; esito(i === e.ok); upd(); } })); });
  q.appendChild(gr); if (st.esito) q.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è quello: leggi il motivo sotto ogni disegno' }));
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altro particolare', onclick: nuova }), punti(st)]));
 }
 nuova();
}

/* ================= catene di quote ================= */
/* superfici su una retta: pun[id] = ascissa; quote { n nome, da, a, tol, di pezzo }; ris = quota risultante; pezzi per lo schizzo [nome, da, a, riga] */
function rn(rnd, a, b, p) { p = p || 1; return a + p * Math.floor(rnd() * ((b - a) / p + 1)); }
var CATENE = [
 { id: 'forcella', nome: 'Ruota nella forcella', fa: function (r) { var C = rn(r, 2, 5), B = rn(r, 30, 50), J = rn(r, 2, 8) / 10, W = rn(r, 10, 15), P = { f0: -W, a: 0, b: C, c: C + B, d: 2 * C + B, e: 2 * C + B + J, f1: 2 * C + B + J + W, r0: C + B / 2 - 8, r1: C + B / 2 + 8 };
   return { d: 'La ruota (mozzo B) sta tra i due bracci della forcella con una rosetta per parte (C). Quanto gioco J resta?', pun: P, pezzi: [['braccio', 'f0', 'a', 0], ['rosetta', 'a', 'b', 0], ['mozzo', 'b', 'c', 0], ['rosetta', 'c', 'd', 0], ['braccio', 'e', 'f1', 0], ['corona', 'r0', 'r1', 1]], quote: [['A', 'a', 'e', 0.1], ['B', 'b', 'c', 0.1], ['C₁', 'a', 'b', 0.05], ['C₂', 'c', 'd', 0.05], ['S', 'e', 'f1', 0.2], ['L', 'r0', 'r1', 0.2]], ris: ['J', 'd', 'e'] }; } },
 { id: 'anello', nome: 'Anello elastico sul perno', fa: function (r) { var S1 = rn(r, 10, 16), M1 = rn(r, 30, 60), J = rn(r, 2, 8) / 10, k = 1.2, P = { a: 0, b: S1, c: S1 + M1, d: 2 * S1 + M1, e: 2 * S1 + M1 + J, f: 2 * S1 + M1 + J + k, g: 2 * S1 + M1 + J + k + 4, h: -6 };
   return { d: 'Il perno ha la testa a sinistra e la gola per l\'anello a destra. La gola inizia a distanza G dalla testa. Quanto gioco J c\'è tra anello e forcella?', pun: P, pezzi: [['testa', 'h', 'a', 0], ['braccio', 'a', 'b', 0], ['luce', 'b', 'c', 2], ['braccio', 'c', 'd', 0], ['anello', 'e', 'f', 0], ['perno', 'a', 'g', 1]], quote: [['G', 'a', 'e', 0.1], ['S₁', 'a', 'b', 0.1], ['I', 'b', 'c', 0.1], ['S₂', 'c', 'd', 0.1], ['P', 'a', 'g', 0.3], ['T', 'h', 'a', 0.2]], ris: ['J', 'd', 'e'] }; } },
 { id: 'vite', nome: 'Vite nel foro cieco', fa: function (r) { var R0 = rn(r, 1, 3), s = rn(r, 10, 20), A = rn(r, 12, 20), J = rn(r, 3, 8), P = { t: -R0 - 6, a: -R0, b: 0, c: s, d: s + A, e: s + A + J, f: s + A + J + 12 };
   return { d: 'Una vite di lunghezza L stringe un coperchio (spessore S) con una rosetta (R). Il foro cieco è profondo F. Quanto spazio J resta sotto la vite?', pun: P, pezzi: [['testa', 't', 'a', 0], ['rosetta', 'a', 'b', 0], ['coperchio', 'b', 'c', 0], ['foro', 'c', 'e', 2], ['gambo', 'a', 'd', 1], ['base', 'e', 'f', 0]], quote: [['L', 'a', 'd', 0.3], ['R', 'a', 'b', 0.1], ['S', 'b', 'c', 0.2], ['F', 'c', 'e', 0.5], ['K', 't', 'a', 0.1], ['H', 'c', 'f', 0.3]], ris: ['J', 'd', 'e'] }; } },
 { id: 'mozzo', nome: 'Mozzo stretto da rosetta e dado', fa: function (r) { var B = rn(r, 30, 60), J = rn(r, 10, 20) / 10, P = { s: -30, a: 0, b: B - J, c: B, d: B + 3, e: B + 3 + 14.8, f: B + 24 };
   return { d: 'Il mozzo (B) appoggia sullo spallamento; la sede dell\'albero è lunga S. Di quanto J il mozzo sporge oltre la sede, così che la rosetta prema su di lui?', pun: P, pezzi: [['albero', 's', 'a', 0], ['mozzo', 'a', 'c', 0], ['sede', 'a', 'b', 1], ['rosetta', 'c', 'd', 0], ['dado', 'd', 'e', 0]], quote: [['B', 'a', 'c', 0.1], ['S', 'a', 'b', 0.1], ['R', 'c', 'd', 0.1], ['D', 'd', 'e', 0.2], ['G', 's', 'a', 0.3]], ris: ['J', 'b', 'c'] }; } },
 { id: 'riscontri', nome: 'Interasse tra due riscontri', fa: function (r) { var R1 = rn(r, 5, 10), s1 = rn(r, 8, 14), d1 = rn(r, 80, 120, 5), b1 = rn(r, 4, 8), P = { a: 0, b: R1, c: R1 + s1, d: R1 + s1 + d1, e: R1 + s1 + d1 + b1, f: 2 * R1 + s1 + d1 + b1, g: R1 + s1 + 20, h: R1 + s1 + d1 - 20 };
   return { d: 'Due perni di raggio R stringono una traversa spessa S e una barra con una tacca profonda T, a distanza D. Qual è l\'interasse J tra i perni? (È il ragionamento dello stampo per provini, Esercitazione 7.)', pun: P, pezzi: [['perno', 'a', 'b', 0], ['traversa', 'b', 'c', 0], ['barra', 'c', 'e', 0], ['tacca', 'd', 'e', 1], ['perno', 'e', 'f', 0]], quote: [['R₁', 'a', 'b', 0.05], ['S', 'b', 'c', 0.1], ['D', 'c', 'd', 0.1], ['T', 'd', 'e', 0.05], ['R₂', 'e', 'f', 0.05], ['V', 'g', 'h', 0.2]], ris: ['J', 'a', 'f'] }; } }
];
/* tutti i cammini semplici da ris.da a ris.a lungo le quote: segno + se percorsa da sinistra a destra */
function cammini(c) { var out = []; (function va(p, us) { if (p === c.ris[2]) { out.push(us); return; } c.quote.forEach(function (q) { if (us[q[0]]) return; var v = q[1] === p ? q[2] : q[2] === p ? q[1] : null; if (!v) return; if (c.visti && c.visti[v]) return; var n = Object.assign({}, us); n[q[0]] = q[1] === p ? 1 : -1; if (Object.keys(n).length <= c.quote.length) va(v, n); }); })(c.ris[1], {}); return out; }
function misura(c, q) { return Math.round((c.pun[q[2]] - c.pun[q[1]]) * 1000) / 1000; }
function valore(c, seg) { var v = 0, t = 0; c.quote.forEach(function (q) { var s = seg[q[0]] || 0; v += s * misura(c, q); t += Math.abs(s) * q[3]; }); return { v: Math.round(v * 1000) / 1000, t: Math.round(t * 1000) / 1000 }; }
function schizzo(c, vis) {
 var x = Object.keys(c.pun).map(function (k) { return c.pun[k]; }), x0 = Math.min.apply(null, x), x1 = Math.max.apply(null, x), k = 640 / (x1 - x0), s = '', col = { braccio: '#c9d3e6', mozzo: '#e9cf9f', rosetta: '#b9dcb9', dado: '#d9c3ea', coperchio: '#e9cf9f', base: '#c9d3e6' }, H0 = 26; function X(v) { return 30 + (v - x0) * k; }
 function tx(xx, y, t, f, e) { return '<text x="' + xx + '" y="' + y + '" text-anchor="middle" font-size="' + (f || 13) + '" font-family="system-ui,sans-serif" fill="' + (e || '#1b2233') + '">' + t + '</text>'; }
 c.pezzi.forEach(function (p) { var a = X(c.pun[p[1]]), z = X(c.pun[p[2]]); if (p[3] === 2) { s += tx((a + z) / 2, H0 + 40, p[0], 12, '#5a6480'); return; } var y = p[3] ? H0 + 74 : H0, al = p[3] ? 34 : 70; s += '<rect x="' + a + '" y="' + y + '" width="' + (z - a) + '" height="' + al + '" fill="' + (col[p[0]] || '#dfe3ea') + '" stroke="#1b2233" stroke-width="1.8"/>'; var st = z - a < 46; s += st ? '<text transform="translate(' + ((a + z) / 2 + 4) + ' ' + (y + al / 2) + ') rotate(-90)" text-anchor="middle" font-size="' + (al < 40 ? 10 : 12) + '" font-family="system-ui,sans-serif" fill="#1b2233">' + (z - a > 9 ? p[0] : '') + '</text>' : tx((a + z) / 2, y + al / 2 + 4, p[0], 12); });
 var liv = []; c.quote.concat([[c.ris[0], c.ris[1], c.ris[2], 0, true]]).forEach(function (q) {
  var a = X(c.pun[q[1]]), z = X(c.pun[q[2]]), t = q[4] ? 'J = ?' : q[0], m = Math.min(a, z) - 22, M2 = Math.max(a, z) + 22, i = 0; while (liv[i] && liv[i].some(function (r) { return m < r[1] && M2 > r[0]; })) i++; (liv[i] = liv[i] || []).push([m, M2]); var y = H0 + 138 + i * 30, sg = vis && vis[q[0]], e = q[4] ? '#c4490a' : sg ? (sg > 0 ? '#12854a' : '#1c62d1') : '#1b2233', d = z - a < 26, w = sg || q[4] ? 2 : 1;
  s += '<path d="M' + a + ' ' + (H0 + 72) + 'V' + (y + 5) + 'M' + z + ' ' + (H0 + 72) + 'V' + (y + 5) + '" stroke="#8a93a6" stroke-width=".7"/><path d="' + (d ? 'M' + (a - 16) + ' ' + y + 'H' + a + 'M' + z + ' ' + y + 'H' + (z + 16) : 'M' + a + ' ' + y + 'H' + z) + '" stroke="' + e + '" stroke-width="' + w + '"/><path d="M' + a + ' ' + y + 'l' + (d ? -7 : 7) + ' -3v6zM' + z + ' ' + y + 'l' + (d ? 7 : -7) + ' -3v6z" fill="' + e + '"/>' + tx((a + z) / 2, y - 4, (sg ? (sg > 0 ? '+' : '−') : '') + t, 14, e); });
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 ' + (H0 + 138 + liv.length * 30) + '" style="display:block;width:100%" role="img" aria-label="Schizzo della catena di quote">' + s + '</svg>';
}
function toolCatene(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = esitoDi('catene', st, opts), c, seg, fase, ris, fo = h('div', { class: 'carta' }), q = h('div', {}), msg;
 var sel = U.selettore([['', 'a caso']].concat(CATENE.map(function (x) { return [x.id, x.nome]; })), '', function () { nuova(); });
 el.appendChild(griglia([h('h3', { text: 'Catena di quote' }), fo, h('div', { class: 'nt', text: 'Schizzo non in scala nelle altezze. Parti da un estremo di J e arriva all\'altro passando solo per superfici a contatto.' })], [h('div', { class: 'riga' }, [h('label', { text: 'Caso', style: 'min-width:0' }), sel]), q]));
 function nuova() { var k = CATENE.filter(function (x) { return x.id === sel.value; })[0] || U.pick(CATENE); c = k.fa(Math.random); seg = {}; fase = 0; ris = null; msg = null; upd(); }
 function leggi(i) { return parseFloat(String(i.value).replace(',', '.').replace('−', '-')); }
 function upd() {
  fo.innerHTML = schizzo(c, seg); q.innerHTML = ''; q.appendChild(h('div', { style: 'margin:8px 0', text: c.d })); var G = cammini(c)[0];
  q.appendChild(h('h3', { text: '1. Quali quote entrano, e con che segno?' })); q.appendChild(h('div', { class: 'nt', text: 'Clicca: fuori → + → −' }));
  c.quote.forEach(function (x) { var s = seg[x[0]] || 0; q.appendChild(h('button', { class: 'eb' + (s ? ' on' : ''), style: 'min-width:128px;text-align:left', text: (s > 0 ? '+ ' : s < 0 ? '− ' : '· ') + x[0] + ' = ' + num(misura(c, x)) + ' ± ' + num(x[3]), onclick: function () { if (fase) return; seg[x[0]] = s === 0 ? 1 : s === 1 ? -1 : 0; if (!seg[x[0]]) delete seg[x[0]]; msg = null; upd(); } })); });
  if (!fase) q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Verifica la catena', onclick: function () { var ok = c.quote.every(function (x) { return (seg[x[0]] || 0) === (G[x[0]] || 0); }); if (ok) { fase = 1; msg = null; if (ris === null) ris = true; } else { ris = false; var tr = c.quote.filter(function (x) { return seg[x[0]] && !G[x[0]]; }), ma = c.quote.filter(function (x) { return !seg[x[0]] && G[x[0]]; }); msg = tr.length ? tr[0][0] + ' non serve: non sta sul percorso tra i due estremi di J.' : ma.length ? 'Il percorso si interrompe: manca almeno una quota.' : 'Le quote sono quelle giuste, ma almeno un segno è sbagliato: + se la percorri verso destra, − se torni verso sinistra.'; } upd(); } })]));
  if (msg) q.appendChild(h('div', { class: 'fbk no', text: '❌ ' + msg }));
  if (fase) {
   var V = valore(c, G), f = 'J = ' + c.quote.filter(function (x) { return G[x[0]]; }).map(function (x) { return (G[x[0]] > 0 ? '+ ' : '− ') + x[0]; }).join(' ').replace(/^\+ /, ''); q.appendChild(h('div', { class: 'fbk si', text: '✅ ' + f })); q.appendChild(h('h3', { text: '2. Quanto vale J, e tra quali limiti?' }));
   var i = ['J nominale', 'J massimo', 'J minimo'].map(function (n) { var e = h('input', { type: 'text', inputmode: 'decimal', 'aria-label': n, style: 'width:90px' }); if (fase === 2) e.disabled = true; return [n, e]; }); i.forEach(function (x, k) { if (fase === 2) x[1].value = st.ultimi[k]; q.appendChild(h('div', { class: 'riga' }, [h('label', { text: x[0] + ' (mm)' }), x[1]])); });
   if (fase === 1) q.appendChild(h('button', { class: 'eb prim', text: 'Verifica i valori', onclick: function () { var v = i.map(function (x) { return leggi(x[1]); }); if (v.some(isNaN)) return; st.ultimi = i.map(function (x) { return x[1].value; }); st.okv = [V.v, V.v + V.t, V.v - V.t].map(function (x, k) { return Math.abs(x - v[k]) < 0.006; }); fase = 2; esito(ris && st.okv.every(Boolean)); upd(); } }));
   else { q.appendChild(h('div', { class: 'fbk ' + (st.okv.every(Boolean) ? 'si' : 'no'), text: st.okv.every(Boolean) ? '✅ Giusto' : '❌ Da rivedere: ' + ['nominale', 'massimo', 'minimo'].filter(function (_, k) { return !st.okv[k]; }).join(', ') })); q.appendChild(h('div', { style: 'margin:6px 0', text: 'J = ' + num(V.v) + ' ± ' + num(V.t) + ' mm: massimo ' + num(V.v + V.t) + ', minimo ' + num(V.v - V.t) + '. Le tolleranze delle quote in catena si sommano sempre, qualunque sia il segno.' + (V.v - V.t < 0 ? ' Il minimo è negativo: con queste tolleranze qualche gruppo non si monta.' : '') })); }
  }
  q.appendChild(h('div', { style: 'margin-top:10px' }, [h('button', { class: 'eb' + (fase === 2 ? ' prim' : ''), text: 'Altra catena', onclick: nuova }), punti(st)]));
 }
 nuova();
}

var TOOLS = [
 { id: 'montaggio', title: 'Monta il gruppo in 3D', units: ['d11-2', 'd11-5'] },
 { id: 'componi', title: 'Componi la sezione del gruppo', units: ['d11-3', 'd11-2'] },
 { id: 'errore', title: 'Caccia all\'errore nel complessivo', units: ['d11-4', 'd11-3'] },
 { id: 'distinta', title: 'Numeri di posizione e distinta', units: ['d11-1'] },
 { id: 'particolare', title: 'Dal complessivo al particolare', units: ['d11-6', 'd11-5'] },
 { id: 'catene', title: 'Catene di quote', units: ['d11-7'] }
];
var FN = { montaggio: toolMontaggio, componi: toolComponi, errore: toolErrore, distinta: toolDistinta, particolare: toolParticolare, catene: toolCatene };
g.AtlasDisB11 = { version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || toolMontaggio)(a, opts); g.DisBanco.sistema(a); },
 _core: { TOOLS: TOOLS, scena: scena, partenze: partenze, genErrore: genErrore, CATENE: CATENE, cammini: cammini, misura: misura, valore: valore, schizzo: schizzo, disegno: disegno, palline: palline } };
if (typeof module !== 'undefined') module.exports = g.AtlasDisB11;
})(typeof window !== 'undefined' ? window : globalThis);
