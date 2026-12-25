/* Disegno tecnico · Blocco 11, laboratorio "Dal complessivo al particolare" (LabParticolare): dato il gruppo, in sezione e nell'esploso in 3D, si sceglie tra
 * quattro disegni quello del pezzo in risalto. Dopo la risposta ogni disegno sbagliato mostra in rosso in che cosa è diverso da quello giusto; poi si monta nel
 * gruppo uno qualsiasi dei quattro per vedere che cosa succede (in rosso dove due pezzi occupano lo stesso posto) o lo si guarda in 3D tagliato a metà.
 * I particolari sono in insiemi.js (PARTI e PARTI2). Prove: tests/lab_particolare_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null, D = g.DisInsiemi || req('./insiemi.js'), G = g.DisGruppo || req('./gruppo.js'), F = g.DisFoglio || req('../core/foglio.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, min = G.min, LISTA = D.PARTI.concat(D.PARTI2), ROSSO = '#c2255c', LET = 'ABCD', MARG = 6, ricordo = {}; // MARG = mm di foglio attorno al disegno: ci stanno gli assi, che escono dal pezzo
function chiave(P) { return P[0] + '-' + P[1]; }
/* le quattro varianti di un particolare: 0 = giusto, poi le tre sbagliate; ogni disegno si calcola una volta sola */
function variante(P, k) { return k ? P[2][k - 1][0] : undefined; }
/* il gruppo con quella variante al suo posto, come lo vuole sezione(); null = gruppo giusto */
function erroreDi(P, k) { if (!k) return null; var o = {}; o[P[1]] = variante(P, k); return { err: o }; }
function motivo(P, k) { return k ? P[2][k - 1][1] : P[3]; }
function disegnoDi(P, k) { var c = chiave(P) + '/' + k; return ricordo[c] || (ricordo[c] = D.particolare(D.trova(P[0]), P[1], variante(P, k))); }
function esercizio(P, rnd) {
 var o = G.mescola([0, 1, 2, 3], rnd), B = [1e9, 1e9, -1e9, -1e9]; o.forEach(function (k) { var b = disegnoDi(P, k).box; B = [Math.min(B[0], b[0]), Math.min(B[1], b[1]), Math.max(B[2], b[2]), Math.max(B[3], b[3])]; });
 return { P: P, I: D.trova(P[0]), p: D.pezzo(D.trova(P[0]), P[1]), o: o, ok: o.indexOf(0), box: B };
}
/* contorni e filetti di un disegno come spezzate { f: linea fine, p: punti }: senza tratteggi, assi e rotture */
function spezzate(R) {
 var o = []; R.linee.forEach(function (l) { if (l.tipo === 'v') o.push({ p: [l.a, l.b] }); }); R.curve.forEach(function (c) { if (c.tipo === 'v') o.push({ p: c.p }); });
 R.archi.forEach(function (c) { if (c.tipo !== 'v') return; var a0 = c.intero ? 0 : c.a0, a1 = c.intero ? 2 * Math.PI : c.a1, N = Math.max(4, Math.ceil((a1 - a0) * c.r / 0.3)), P = []; for (var i = 0; i <= N; i++) { var t = a0 + (a1 - a0) * i / N; P.push([c.c[0] + c.r * Math.cos(t), c.c[1] + c.r * Math.sin(t)]); } o.push({ p: P }); });
 R.fini.forEach(function (l) { if (!l.rottura) o.push({ f: true, p: l.k === 'l' ? [l.a, l.b] : l.p }); }); return o;
}
function dista(q, a, b) { var x = b[0] - a[0], y = b[1] - a[1], n = x * x + y * y, t = n ? Math.max(0, Math.min(1, ((q[0] - a[0]) * x + (q[1] - a[1]) * y) / n)) : 0; return Math.hypot(q[0] - a[0] - t * x, q[1] - a[1] - t * y); }
/* linee del disegno A che nel disegno C non ci sono (niente entro 0,12 mm): un punto ogni 0,2 mm, poi si riuniscono */
function soloIn(A, C) {
 var S = [[], []], out = []; spezzate(C).forEach(function (t) { for (var i = 0; i + 1 < t.p.length; i++) S[t.f ? 1 : 0].push([t.p[i], t.p[i + 1]]); });
 spezzate(A).forEach(function (t) {
  var L = S[t.f ? 1 : 0], ora = null; function chiudi() { if (ora && ora.length > 1) out.push(ora); ora = null; }
  for (var i = 0; i + 1 < t.p.length; i++) { var a = t.p[i], b = t.p[i + 1], N = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2)); for (var j = i ? 1 : 0; j <= N; j++) { var q = [a[0] + (b[0] - a[0]) * j / N, a[1] + (b[1] - a[1]) * j / N]; if (L.some(function (s) { return dista(q, s[0], s[1]) < 0.12; })) { chiudi(); continue; } if (ora && t.p.length === 2 && ora.length > 1) ora[ora.length - 1] = q; else (ora = ora || []).push(q); } }
  chiudi();
 }); return out;
}
function lungo(P) { var s = 0; P.forEach(function (p) { for (var i = 0; i + 1 < p.length; i++) s += Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); }); return s; }
/* differenze tra un disegno sbagliato e quello giusto: { piu: linee di troppo, meno: linee che mancano } */
function differenze(W, R) { return { piu: soloIn(W, R), meno: soloIn(R, W) }; }
function rosso(d) {
 function via(P) { return P.map(function (p) { return 'M' + p.map(function (q) { return Math.round(q[0] * 100) / 100 + ' ' + Math.round(-q[1] * 100) / 100; }).join('L'); }).join(''); }
 function tratto(P, dash) { return P.length ? '<path d="' + via(P) + '" fill="none" stroke="' + ROSSO + '" stroke-width="2.6" stroke-opacity="0.2" stroke-linecap="round"/><path d="' + via(P) + '" fill="none" stroke="' + ROSSO + '" stroke-width="0.7"' + (dash ? ' stroke-dasharray="1.8 1.2"' : ' stroke-linecap="round"') + '/>' : ''; }
 return tratto(d.meno, true) + tratto(d.piu);
}
/* quante colonne per i quattro fogli, larghi w e alti l mm, in un posto di W × H pixel: quelle che li fanno più grandi */
function colonne(w, l, W, H, C) { var best = 0, c = C[0]; C.forEach(function (n) { var r = Math.ceil(4 / n), s = Math.min((W / n - 14) / w, (H / r - 50) / l); if (s > best * 1.02) { best = s; c = n; } }); return c; }

var CSS = '.dis-quattro{display:grid;gap:10px;align-items:start;grid-template-columns:repeat(var(--c),minmax(0,1fr))}.dis-scheda{border:2px solid var(--bd);border-radius:12px;padding:6px;min-width:0}.dis-scheda.si{border-color:var(--ok)}.dis-scheda.no{border-color:var(--rv)}.dis .dis-scheda .carta svg{max-height:calc((100vh - 250px)/var(--r) - 58px);min-height:116px}.dis-scheda .lb-b{width:100%;margin:6px 0 0}.dis-scheda p{font-size:14px;line-height:1.4;margin:6px 4px 2px}' +
 '.dis .dis-nel .carta svg,.dis .dis-nel canvas{display:block;width:100%;max-height:max(220px,calc(100vh - 500px))}.dis .dis-nel canvas{aspect-ratio:4/3;background:#0b1020;border-radius:10px;touch-action:none}@media(max-width:859px){.dis-quattro{grid-template-columns:repeat(var(--t),minmax(0,1fr))}.dis .dis-scheda .carta svg{max-height:46vh}.dis .dis-nel .carta svg,.dis .dis-nel canvas{max-height:38vh}}';
function stile() { var d = g.document; if (d.getElementById('dis-part-css')) return; d.head.appendChild(h('style', { id: 'dis-part-css', text: CSS })); }

function mount(el, opts) {
 stile(); var K = g.DisBanco, L = g.Lab, S = g.DisSolidi, n = 0, st = { punti: { ok: 0, tot: 0 }, fatti: {}, vista: 'sez', mazzo: [] }, B = K.banco(el, {}), q = K.compito(), e = null;
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b11-particolare-' + (++n), ok); }
 /* i quattro fogli: stesso riquadro, si ingrandiscono insieme */
 var schede = [0, 1, 2, 3].map(function (i) { var s = { carta: h('div', { class: 'carta', 'data-lente': 'clic', 'aria-label': 'Disegno ' + LET[i] }), b: L.pulsante('Disegno ' + LET[i], function () { tocca(i); }), p: h('p', {}) }; s.el = h('div', { class: 'dis-scheda' }, [s.carta, s.b, s.p]); return s; });
 var quattro = h('div', { class: 'dis-quattro', 'data-insieme': '' }, schede.map(function (s) { return s.el; })); B.sx.appendChild(quattro);
 /* il gruppo: sezione o 3D */
 function nomeDi(id) { return D.pezzo(e.I, id).nome; }
 var fo = G.foglio({ nome: function () { return ''; }, acceso: function () { return e.p.id; } }), cv = h('canvas', {}), cv2 = h('canvas', {}), d1 = h('div', {}, [cv]), d2 = h('div', {}, [cv2]), tre = G.tre(cv, { titolo: 'Il gruppo smontato, in 3D', nome: nomeDi, acceso: function () { return e.p.id; } }), pz = null, nota = h('div', { class: 'nt' });
 fo.el.setAttribute('data-lente', 'clic'); var tab = L.scelta({ nome: '', opzioni: [['sez', 'Sezione'], ['3d', 'In 3D']], val: 'sez', onch: function (v) { st.vista = v; figura(); } }), nel = h('div', { class: 'dis-nel dis-prima' }, [tab.el, h('div', { style: 'height:8px' }), fo.el, d1, d2, nota]);
 var mg = L.menu({ nome: 'Pezzo', opzioni: voci(), val: '', onch: function (v) { apri(LISTA[+v]); } }); mg.el.style.order = -2; q.el.insertBefore(nel, q.fare); B.dx.appendChild(mg.el); B.dx.appendChild(q.el);
 function voci() { return D.elenco.map(function (I) { return { gruppo: I.nome, opzioni: LISTA.map(function (P, i) { return [P, i]; }).filter(function (x) { return x[0][0] === I.id; }).map(function (x) { return [x[1], D.pezzo(I, x[0][1]).nome + (st.fatti[chiave(x[0])] ? ' ✓' : '')]; }) }; }); }

 function apri(P) {
  e = esercizio(P, Math.random); st.scelta = null; st.nel = null; mg.opzioni(voci(), String(LISTA.indexOf(P))); st.mazzo = st.mazzo.filter(function (x) { return x !== P; });
  var w = e.box[2] - e.box[0] + 2 * MARG, l = e.box[3] - e.box[1] + 2 * MARG, c = colonne(w, l, Math.min(1500, g.innerWidth) * 0.7, g.innerHeight - 230, [2, 4]); quattro.style.setProperty('--c', c); quattro.style.setProperty('--r', 4 / c); quattro.style.setProperty('--t', colonne(w, l, 360, 900, [1, 2]));
  schede.forEach(function (s, i) { s.carta.innerHTML = F.svg(G.disegno(disegnoDi(P, e.o[i])), e.box, MARG); }); figura(); upd();
  /* intanto si calcolano i gruppi con i disegni sbagliati e il prossimo esercizio, così poi compaiono subito */
  var io = e, lavori = [1, 2, 3].map(function (k) { return function () { G.pronta(io.I, null, erroreDi(P, k)); }; }), poi; if (!st.mazzo.length) st.mazzo = G.mescola(LISTA).filter(function (x) { return x !== P; }); poi = st.mazzo[st.mazzo.length - 1];
  g.setTimeout(function () { G.aPoco(quattro, lavori.concat([0, 1, 2, 3].map(function (k) { return function () { disegnoDi(poi, k); }; }), [function () { G.pronta(D.trova(poi[0]), null); }]), function () { return e === io; }); }, 500);
 }
 function prossimo() { apri(st.mazzo[st.mazzo.length - 1]); K.inVista(q.testo, 8); }
 function tocca(i) {
  if (st.scelta === null) { st.scelta = i; esito(i === e.ok); if (i === e.ok) { st.fatti[chiave(e.P)] = true; mg.opzioni(voci(), String(LISTA.indexOf(e.P))); } var giusto = disegnoDi(e.P, 0); schede.forEach(function (s, j) { if (j !== e.ok) s.carta.innerHTML = F.svg(G.disegno(disegnoDi(e.P, e.o[j])) + rosso(differenze(disegnoDi(e.P, e.o[j]), giusto)), e.box, MARG); }); st.nel = i; figura(); upd(); }
  else { st.nel = i; figura(); upd(); K.inVista(nel, 8); }
 }
 /* figura a destra: prima il gruppo giusto con il pezzo in risalto, poi il gruppo con il disegno scelto al suo posto */
 function figura() {
  var k = st.nel === null ? 0 : e.o[st.nel], v = variante(e.P, k), err = erroreDi(e.P, k), tr = st.vista === '3d', T = '';
  fo.el.parentNode.style.display = tr ? 'none' : ''; fo.el.style.display = tr ? 'none' : ''; d1.style.display = tr && st.nel === null ? '' : 'none'; d2.style.display = tr && st.nel !== null ? '' : 'none';
  if (!tr) { T = v ? D.scontri(e.I, err.err) : ''; fo.metti(e.I, { err: err, sopra: T ? '<path d="' + T + '" fill="' + ROSSO + '" fill-opacity="0.75"/>' : '' }); fo.el.setAttribute('aria-label', st.nel === null ? 'Sezione del gruppo' : 'Gruppo con il disegno ' + LET[st.nel]); }
  else if (st.nel === null) { var dove = {}; e.I.pezzi.forEach(function (p) { dove[p.id] = p.id === e.I.base ? 0 : 1; }); tre.metti(e.I, dove); }
  else { var L3 = D.meta(e.I, e.p, v, true), c = G.colore(e.I, e.p.id), s = L3[L3.length - 1]; if (!s) s = L3[0]; if (!pz) pz = g.DisPezzo3D.gira(cv2, [{ solido: s, col: c }], { az: 0.45, el: 0.42, nascosti: false, nome: 'Il pezzo del disegno, tagliato a metà' }); else pz.solido([{ solido: s, col: c }]); }
  nota.textContent = st.nel === null ? (tr ? 'Il gruppo smontato: il pezzo da disegnare è contornato.' : 'Il pezzo da disegnare è quello colorato di più.') : tr ? 'Il pezzo del disegno ' + LET[st.nel] + (e.p.intero ? '.' : ', tagliato a metà.') + ' I filetti in 3D non si vedono.' : 'Il gruppo con il disegno ' + LET[st.nel] + ' al suo posto.' + (T ? ' In rosso: due pezzi occupano lo stesso spazio.' : '');
 }
 function upd() {
  var t = q.testo, c = q.fare, fin = st.scelta !== null; t.innerHTML = c.innerHTML = ''; t.appendChild(h('p', { class: 'dom', style: 'margin-bottom:4px', text: 'Disegno di particolare: ' + min(e.p.nome) }));
  if (fin) t.appendChild(h('div', { class: 'fbk ' + (st.scelta === e.ok ? 'si' : 'no'), style: 'margin:0 0 4px', text: (st.scelta === e.ok ? '✅ Giusto: è il disegno ' : '❌ No: è il disegno ') + LET[e.ok] }));
  t.appendChild(h('p', { style: 'margin:0 0 8px;font-size:15px;line-height:1.45', text: fin ? 'In rosso sui disegni sbagliati: linee di troppo (continue) e linee che mancano (tratteggiate).' : 'Quale dei quattro disegni è quello giusto per questo gruppo? Un clic su un disegno li ingrandisce tutti insieme.' }));
  schede.forEach(function (s, i) {
   var si = fin && i === e.ok, no = fin && i === st.scelta && !si; s.el.classList.toggle('si', si); s.el.classList.toggle('no', no); s.b.textContent = !fin ? 'Scegli il disegno ' + LET[i] : st.nel === i ? LET[i] + ' è nel gruppo' : 'Monta ' + LET[i] + ' nel gruppo'; s.b.classList.toggle('on', fin && st.nel === i); if (fin) s.b.setAttribute('aria-pressed', String(st.nel === i)); else s.b.removeAttribute('aria-pressed');
   s.p.textContent = fin ? (si ? '✅ Giusto. ' : no ? '❌ ' : '') + motivo(e.P, e.o[i]) : ''; s.p.style.display = fin ? '' : 'none';
  });
  if (fin) c.appendChild(h('div', { class: 'lb-riga', style: 'margin-top:8px' }, [L.pulsante('Prossimo particolare →', prossimo, { classe: 'pri' })])); if (st.punti.tot) c.appendChild(h('div', { style: 'font-size:14px;color:var(--mu)', text: 'Giusti: ' + st.punti.ok + ' su ' + st.punti.tot }));
 }
 var ini = LISTA.filter(function (P) { return chiave(P) === opts.dati; })[0]; e = null; if (ini) apri(ini); else { st.mazzo = G.mescola(LISTA); apri(st.mazzo[st.mazzo.length - 1]); }
}

g.LabParticolare = { mount: mount, _core: { LISTA: LISTA, chiave: chiave, variante: variante, motivo: motivo, erroreDi: erroreDi, disegnoDi: disegnoDi, esercizio: esercizio, spezzate: spezzate, soloIn: soloIn, lungo: lungo, differenze: differenze, rosso: rosso, colonne: colonne } };
if (typeof module !== 'undefined') module.exports = g.LabParticolare;
})(typeof window !== 'undefined' ? window : globalThis);
