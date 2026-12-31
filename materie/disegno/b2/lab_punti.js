/* Disegno tecnico · Blocco 2 · laboratorio "La curva punto per punto" (LabPunti): la sezione di un solido tondo costruita con i piani orizzontali
 * ausiliari o con le generatrici. Esplora: il piano ausiliario scorre e la curva nasce, nello spazio e sul foglio insieme; "Costruiscila tu": dato P2
 * si cliccano P1 e P3, con o senza la costruzione in vista.
 * genCurva(k) e fissa(id) danno la curva { k, d, pl, I: tratto di traccia nel solido, pt: tre punti da trovare }; costruzione(d, pl, s) tutto quello che
 * serve per il punto a distanza s lungo la traccia; percorsa(...) la parte di curva già fatta; spiega(...) i passi con i numeri.
 * Prove: tests/lab_punti_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), T = g.DisTagli || req('./tagli.js'), LT = g.LabTaglia || req('./lab_taglia.js'), D = g.DisMonge || req('../b1/monge.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, GR = T.GR, f1 = T.f1, VERDE = D.GIUSTO, CHIARO = '#7be0a5', ROSSO = T.ROSSO, TOLL = T.toll(), TU = 'Costruiscila tu';
var TIPI = [['ell', 'Cono: ellisse'], ['par', 'Cono: parabola'], ['ipe', 'Cono: iperbole'], ['cil', 'Cilindro: ellisse'], ['sfera', 'Sfera: cerchio']], SIMILE = { 'b2-P1.3': 'par', 'b2-P1.4': 'ipe', 'b2-P1.6': 'sfera' }, FISSE = Object.keys(SIMILE), SULTAVOLO = { ell: 'cono', par: 'conopar', ipe: 'conoipe', cil: 'cil', sfera: 'sfera30' };

/* ================= calcoli ================= */
function curva(k, d, pl) { var I = T.corda(d, pl); return { k: k, d: d, pl: pl, I: I, pt: [0.25, 0.5, 0.75].map(function (f) { return T.punto2(d, pl, I[0] + f * (I[1] - I[0])); }) }; }
function genCurva(k) {
 var d, pl; if (k === 'cil') { d = { k: 'cil', c: [40, 40], r: 5 * U.rnd(5, 6), h: 70 }; pl = { Q: [-40, 35], al: U.pick([30, 40, 45]) * GR }; } else if (k === 'sfera') { d = { k: 'sfera', c: [40, 40], r: 30, z0: 35 }; pl = { Q: [-40, U.pick([25, 35, 42])], al: U.pick([30, 45, 60]) * GR }; }
 else { d = { k: 'cono', c: [40, 40], r: U.pick([25, 30]), h: 70 }; pl = { ell: { Q: [-40, U.rnd(30, 36)], al: U.pick([25, 30, 35]) * GR }, par: { Q: [-40 - d.r + U.pick([10, 12, 15]), 0], al: T.angGen(d) }, ipe: { Q: [-40 - U.pick([10, 12]), 0], al: U.pick([80, 90]) * GR } }[k]; }
 return curva(k, d, pl);
}
function fissa(id) { var t = LT.TAVOLE[id]; return curva(id, t.d, t.pl); }
/* distanza (mm) del clic dalla proiezione i del punto j (o del suo simmetrico) */
function scarto(e, j, i, p) { var q = e.pt[j], y = e.d.c[1]; return Math.min.apply(null, [y + q.w, y - q.w].map(function (v) { return D.dist(p, D.pr([q.x, v, q.z], i)); })); }
/* punti P e Q della curva alla stessa quota, circonferenza ausiliaria di raggio r, distanza e di P2 dall'asse, semicorda w; per il cono le generatrici V-G e V-G2 */
function costruzione(d, pl, s) {
 var q = T.punto2(d, pl, s), c = d.c, e = q.x - c[0], o = { s: s, x: q.x, z: q.z, w: q.w, e: Math.abs(e), r: T.raggio(d, q.z), P: [q.x, c[1] + q.w, q.z], Q: [q.x, c[1] - q.w, q.z] };
 if (d.k === 'cono') { var m = d.h / Math.max(1e-6, d.h - q.z); o.V = [c[0], c[1], d.h]; o.G = [c[0] + e * m, c[1] + q.w * m, 0]; o.G2 = [o.G[0], c[1] - q.w * m, 0]; o.g = Math.abs(e * m); } return o;
}
/* parte di curva dal punto più basso a s: una linea sola se il punto più basso è un vertice della curva, due se la curva parte dalla base */
function percorsa(d, pl, I, s) {
 var n = 44, su = [], giu = [], m = (I[0] + I[1]) / 2, H = (I[1] - I[0]) / 2, a = Math.acos(Math.max(-1, Math.min(1, (m - s) / H))), i; for (i = 0; i <= n; i++) { var q = T.punto2(d, pl, m - H * Math.cos(a * i / n)); su.push([q.x, d.c[1] + q.w, q.z]); giu.push([q.x, d.c[1] - q.w, q.z]); }
 return Math.abs(su[0][1] - giu[0][1]) < 0.05 ? [giu.slice(1).reverse().concat(su)] : [su, giu];
}
/* i passi della costruzione con i numeri del punto c */
function spiega(d, c, met) {
 var nome = { cono: 'il cono', cil: 'il cilindro', sfera: 'la sfera' }[d.k], w = 'P_3: quota di P_2 e, dall\'asse, gli stessi ' + f1(c.w) + ' mm letti in pianta.';
 if (met === 'gen' && d.k === 'cono') return ['La generatrice per V_2 e P_2 arriva alla base in G_2, a ' + f1(c.e) + ' · ' + f1(d.h) + '/(' + f1(d.h) + ' − ' + f1(c.z) + ') = ' + f1(c.g) + ' mm dall\'asse.', 'In pianta G_1 sta sulla circonferenza di base, sotto G_2: √(' + f1(d.r) + '² − ' + f1(c.g) + '²) = ' + f1(Math.abs(c.G[1] - d.c[1])) + ' mm dall\'asse orizzontale.', 'P_1 è dove la verticale di P_2 incontra V_{1}G_1: ' + f1(c.w) + ' mm dall\'asse, davanti e dietro.', w];
 var r = d.k === 'cil' ? 'uguale alla base, di raggio ' + f1(d.r) + ' mm' : 'di raggio ' + (d.k === 'cono' ? f1(d.r) + ' · (' + f1(d.h) + ' − ' + f1(c.z) + ')/' + f1(d.h) : '√(' + f1(d.r) + '² − ' + f1(Math.abs(c.z - d.z0)) + '²)') + ' = ' + f1(c.r) + ' mm';
 return ['Il piano orizzontale a quota ' + f1(c.z) + ' mm taglia ' + nome + ' in una circonferenza ' + r + '.', 'Lo stesso piano taglia il piano di sezione in una retta perpendicolare a π_2: in pianta è la verticale di P_2, a ' + f1(c.e) + ' mm dall\'asse.', 'P_1 e Q_1 sono dove quella retta incontra la circonferenza: √(' + f1(c.r) + '² − ' + f1(c.e) + '²) = ' + f1(c.w) + ' mm davanti e dietro l\'asse.', w];
}

/* ================= foglio ================= */
/* costruzione ausiliaria del punto c nel riquadro b */
function guida(d, c, met, b) {
 var s = '', o = [-d.c[0], -d.c[1]]; if (met === 'gen' && d.k === 'cono') s += D.seg(D.pr(c.V, 2), D.pr(c.G, 2), VERDE, 0.4) + [c.G, c.G2].map(function (A) { return D.seg(D.pr(c.V, 1), D.pr(A, 1), VERDE, 0.4) + D.punto(D.pr(A, 1), VERDE, 0.7); }).join('') + D.punto(D.pr(c.G, 2), VERDE, 0.7) + D.seg(D.pr(c.G, 2), D.pr(c.G2, 1), VERDE, 0.25, '1.5 1') + D.scritta([-c.G[0] + (c.G[0] > d.c[0] ? -1.5 : 1.5), 1.5], 'G_2', VERDE, 4, c.G[0] > d.c[0] ? 'end' : '') + D.scritta([-c.V[0] + 1.8, c.V[2] + 1], 'V_2', VERDE);
 else s += D.seg([o[0] - d.r - 8, c.z], [b[2] - 2, c.z], VERDE, 0.4, '3 1.2') + T.cerchioSvg(o, c.r, VERDE, 0.5, '3 1.2');
 return s + D.seg([-c.x, c.z], [-c.x, o[1] - d.r - 4], VERDE, 0.25);
}
function proietta(L, i) { return L.map(function (P) { return D.pr(P, i); }); }

/* ================= laboratorio ================= */
function mount(el, opts) {
 var K = g.DisBanco, L = g.Lab, st = { k: 'ell', met: 'par', modo: 'esplora', f: 0.5, aiuto: true, n: 0, ok: 0, tot: 0 }, cur = null, presa = false, attesa = 0, e = genCurva('ell');
 function idea(id) { return FISSE.indexOf(id) >= 0; }
 D.stile(); var B = K.banco(el, { modi: ['esplora', TU], onModo: modo }), mk = L.menu({ nome: 'Solido e curva', opzioni: [{ gruppo: 'Misure nuove ogni volta', opzioni: TIPI }, { gruppo: 'Dalle tavole a mano', opzioni: FISSE.map(function (i) { return [i, i.slice(3) + ' · ' + LT.TAVOLE[i].titolo]; }) }], val: st.k, onch: function (k) { st.k = k; nuova(); } });
 var met = L.scelta({ nome: 'Metodo', opzioni: [['par', 'Piani paralleli'], ['gen', 'Generatrici']], val: st.met, onch: function (v) { st.met = v; upd(); } });
 var cv = h('canvas', {}), corsa = K.corsa('Costruisci la curva', function (v) { st.f = v; presto(); }, { ms: 5200, indietro: 'Torna in basso' }), spazio = h('div', { class: 'dis-resta' }, [cv, corsa]);
 var mira = { passo: 1, grande: 10, trascina: true, dillo: function () { return st.modo === 'esplora' && presa ? 'piano ausiliario a quota ' + f1(ora().z) + ' mm' : null; }, punti: function () { if (st.modo === 'esplora') { var c = ora(); return [[-c.x, c.z, 'P₂']]; } var q = e.pt[st.j]; return st.fine ? [] : [[-q.x, q.z, 'P₂']]; } };
 var fo = D.foglio({ box: T.BT, nome: 'Foglio con la costruzione della curva', prende: function (p) { return st.modo === TU ? !st.fine : vicino(p, 9); }, giu: function (p) { if (st.modo === TU) return muovi(p); presa = vicino(p, 8); }, muovi: function (p, giu) { if (st.modo === TU) return muovi(p); if (presa && giu) return porta(p); fo.el.classList.toggle('dis-presa', !giu && vicino(p, 6)); }, su: function (p) { presa = false; if (st.modo === TU) clic(p); }, via: function () { cur = null; if (st.modo === TU) foglio(); }, mira: mira }), carta = h('div', {}, [fo.el]);
 var dom = h('div', { class: 'lb-q' }), num = h('div', {}), altre = L.pulsante('Altre misure', function () { nuova(); }), passi = h('div', {}), figNota = h('div', { class: 'nt', text: 'Trascina P sul foglio o nel 3D, oppure usa il cursore: a ogni quota il piano ausiliario dà due punti della curva.' });
 B.sx.appendChild(K.due(spazio, carta, true)); B.sx.appendChild(figNota); var gp = L.gruppo('Come si fa nel compito', [passi], { chiuso: true }); [dom, mk.el, met.el, altre, num, gp].forEach(function (x) { B.dx.appendChild(x); });
 L.passi(passi, ['Segna prima i punti che si leggono subito nella vista di fronte: dove la traccia incontra il contorno e la base.', 'Scegli tre o quattro quote in mezzo, più fitte dove la curva gira di più.', 'Per ogni quota apri il compasso sul raggio letto nella vista di fronte, dall\'asse al contorno, e traccia la circonferenza in pianta.', 'Trova i due punti con la verticale di P_2 e riportali nella vista da sinistra: stessa quota, stessa distanza dall\'asse.', 'Unisci i punti a mano libera, poi ripassa con il curvilineo.']);

 function s0() { return e.I[0] + (st.modo === 'esplora' ? st.f : 0) * (e.I[1] - e.I[0]); }
 function ora() { return costruzione(e.d, e.pl, st.modo === 'esplora' ? s0() : e.pt[Math.min(st.j, 2)].s); }
 function vicino(p, m) { var c = ora(); return D.dist(p, [-c.x, c.z]) < m; }
 function porta(p) { var s = (p[0] - e.pl.Q[0]) * Math.cos(e.pl.al) + (p[1] - e.pl.Q[1]) * Math.sin(e.pl.al); corsa.metti((s - e.I[0]) / (e.I[1] - e.I[0])); }
 function muovi(p) { if (st.fine) return; cur = p; foglio(); }
 function presto() { if (!attesa) attesa = g.requestAnimationFrame(function () { attesa = 0; if (el.isConnected) upd(true); }); }
 function nuova() {
  e = idea(st.k) ? fissa(st.k) : genCurva(st.k); var so = T.solido(e.d); st.viste = { 1: S.vista(so, 'B'), 2: S.vista(so, 'A'), 3: S.vista(so, 'C') }; st.box = LT.riquadro(e.d); st.j = 0; st.i = 1; st.err = 0; st.qui = 0; st.fine = false; st.msg = null; cur = null; mk.metti(st.k); corsa.metti(0.55);
 }
 function modo(m) {
  st.modo = m; var tu = m === TU; mira.trascina = !tu; corsa.style.display = num.style.display = figNota.style.display = tu ? 'none' : ''; dom.style.display = tu ? '' : 'none'; spazio.classList.toggle('dis-resta', !tu);
  [[carta, 0], [spazio, tu ? 1 : 0], [gp, tu ? 2 : 0], [dom, -1]].concat([mk.el, met.el, altre].map(function (x) { return [x, tu ? 2 : 0]; })).forEach(function (q) { q[0].setAttribute('data-tel', q[1]); }); if (tu && (st.fine || st.j || st.i > 1)) return nuova(); st.msg = null; upd();
 }

 /* ----- figura nello spazio ----- */
 var tre = T.spazio(cv, function () {
  var d = e.d, m = T.lato(d), c = ora(), tu = st.modo === TU, o = { m: m, pl: e.pl, viste: st.viste, linee: [], punti: [], figure: [], veli: [] };
  function segue(L, col) { L.forEach(function (p) { o.linee.push({ p: p, col: col, w: 2.4 }); [1, 3].forEach(function (i) { o.figure.push({ i: i, p: proietta(p, i), col: '#ff7b7b', w: 2 }); }); }); }
  if (tu && st.fine) { o.solido = T.tagliato(d, e.pl); o.via = d; segue(percorsa(d, e.pl, e.I, e.I[1]), '#ff6b6b'); return o; }
  if (st.met === 'gen' && d.k === 'cono') {
   o.solido = T.solido(d); [c.G, c.G2].forEach(function (G) { o.linee.push({ p: [c.V, G], col: CHIARO, w: 2 }); if (!tu) o.figure.push({ i: 1, p: proietta([c.V, G], 1), col: CHIARO, w: 1.4 }); }); o.figure.push({ i: 2, p: proietta([c.V, c.G], 2), col: CHIARO, w: 1.4 });
   if (!tu) o.punti.push({ P: c.G, n: 'G', col: CHIARO, r: 3 });
  } else {
   var z = Math.max((d.k === 'sfera' ? d.z0 - d.r : 0) + 0.6, c.z), pz = { Q: [0, z], al: 0 }, giro = [], i; o.solido = T.tagliato(d, pz, true); o.via = d; o.viaPl = pz; o.veli.push({ p: [[0, 0, z], [m, 0, z], [m, m, z], [0, m, z]], col: CHIARO, a: 0.15 });
   for (i = 0; i < 72; i++) giro.push([d.c[0] + c.r * Math.cos(i * 5 * GR), d.c[1] + c.r * Math.sin(i * 5 * GR), c.z]); o.linee.push({ p: giro, chiusa: true, col: CHIARO, w: 2.2 }); if (!tu) o.figure.push({ i: 1, p: proietta(giro, 1), chiusa: true, col: CHIARO, w: 1.4 });
  }
  o.linee.push({ p: [c.P, c.Q], col: '#ffd24a', w: 1.8 }); if (!tu) segue(percorsa(d, e.pl, e.I, c.s), '#ff6b6b');
  o.punti.push({ P: c.P, n: 'P', su: tu ? (st.i === 3 ? [1, 2] : [2]) : [1, 2, 3] }, { P: c.Q, n: 'Q', r: 3.4 }); return o;
 }, { nome: 'Il solido, il piano di sezione e la costruzione di un punto', maniglie: function () { if (st.modo === TU) return []; var c = ora(), al = e.pl.al; return [{ n: 'Punto P', X: D.mot(c.P), retta: [Math.cos(al), 0, Math.sin(al)], passo: 1, col: '#ffd24a', vai: function (Z) { porta([Z[0], Z[2]]); }, dillo: 'quota ' + f1(c.z) + ' mm' }]; } });

 /* ----- foglio ----- */
 function foglio() {
  var d = e.d, b = st.box, tu = st.modo === TU, yc = d.c[1], s = D.sfondo(b, { nomi: '#2f3850', ltDestra: true }) + T.tre(T.solido(d), { nascoste: false }) + T.tracce(e.pl, b), c = ora();
  function coppia(q, i, r) { return [q.w, -q.w].map(function (w) { return D.punto(D.pr([q.x, yc + w, q.z], i), ROSSO, r || 1.1); }).join(''); }
  if (!tu || (!st.fine && st.aiuto)) { s += guida(d, c, st.met, b); if (!tu || st.i === 3) s += D.richiami(c.P, VERDE, 0.25) + D.richiami(c.Q, VERDE, 0.25); }
  if (tu) e.I.forEach(function (t) { var a = T.punto2(d, e.pl, t); [a.w, -a.w].forEach(function (w) { [1, 2, 3].forEach(function (i) { s += D.punto(D.pr([a.x, yc + w, a.z], i), '#1b2233', 0.9); }); }); });
  if (!tu) { percorsa(d, e.pl, e.I, c.s).forEach(function (p) { [1, 2, 3].forEach(function (i) { s += D.spezzata(proietta(p, i), ROSSO, 0.8); }); }); s += coppia(c, 1) + coppia(c, 3) + D.scritta([-c.x - 1.6, -c.P[1] - 5], 'P_1', ROSSO, 4, 'end') + D.scritta([c.P[1] + 1.8, c.z - 4.5], 'P_3', ROSSO) + '<circle cx="' + -c.x + '" cy="' + -c.z + '" r="2.3" fill="#fff" stroke="' + ROSSO + '" stroke-width="0.7"/>' + D.scritta([-c.x + 3, c.z - 4.5], 'P_2', ROSSO); }
  else {
   e.pt.forEach(function (a, j) { s += D.punto([-a.x, a.z], ROSSO, 0.9); if (st.fine || j < st.j || (j === st.j && st.i === 3)) s += coppia(a, 1); if (st.fine || j < st.j) s += coppia(a, 3); });
   if (st.fine) { var z = T.sezione(d, e.pl), P = T.proiezioni(d, e.pl, z); [0, 2].forEach(function (i) { s += (D.area(P[i]) > 1 ? D.ombraDi(P[i], 3, 45, ROSSO) : '') + D.spezzata(P[i], ROSSO, 0.8, true); }); } else s += D.scritta([-c.x + 1.8, c.z - 4], 'P_2', ROSSO);
   if (cur && !st.fine) s += D.seg([cur[0], b[1]], [cur[0], b[3]], D.COL[1], 0.15) + D.seg([b[0], cur[1]], [b[2], cur[1]], D.COL[1], 0.15) + T.cerchioSvg(cur, 1.5, D.COL[1], 0.4);
  }
  fo.disegna(s, b);
 }

 /* ----- "Costruiscila tu" ----- */
 function clic(p) {
  if (st.fine) return; cur = null; var s = scarto(e, st.j, st.i, p), nome = 'P_' + st.i, gen = st.met === 'gen' && e.d.k === 'cono';
  if (s <= TOLL) { st.msg = ['si', '✅ ' + nome + ' giusto: c\'è anche il simmetrico Q_' + st.i + '.']; avanti(); }
  else { st.err++; if (++st.qui >= 2) { st.msg = ['no', '❌ Fuori di ' + f1(s) + ' mm. ' + nome + ' lo metto io: guarda la costruzione, poi continua.']; avanti(); } else st.msg = ['no', '❌ Fuori di ' + f1(s) + ' mm. ' + (st.i === 1 ? 'P_1 sta sotto P_2, sulla stessa verticale, e sulla ' + (gen ? 'prima proiezione della generatrice.' : 'circonferenza ausiliaria.') : 'P_3 ha la quota di P_2 e la distanza dall\'asse di P_1.')]; }
  upd();
 }
 function avanti() { st.qui = 0; if (st.i === 1) { st.i = 3; return; } st.i = 1; if (++st.j < e.pt.length) return; st.fine = true; st.tot++; if (!st.err) st.ok++; if (opts.onResult) opts.onResult('atlas-b2-costruisci-' + (++st.n), !st.err); }
 function domanda() {
  dom.innerHTML = ''; function riga(t, k) { dom.appendChild(h('div', { class: k || '', text: t })); }
  if (st.fine) { var c = T.curva(e.d, e.pl); riga('Curva completa: ' + c.nome + '. ' + (st.err ? 'Errori: ' + st.err + '.' : 'Nessun errore.'), 'lb-t'); if (st.msg) riga(st.msg[1], 'fbk ' + st.msg[0]); riga(T.motivo(e.d, e.pl, c), 'nt'); }
  else { riga('Punto ' + (st.j + 1) + ' di 3. ' + (st.i === 1 ? 'Clicca P_1 in pianta.' : 'Clicca P_3 nella vista da sinistra.'), 'lb-t'); if (st.msg) riga(st.msg[1], 'fbk ' + st.msg[0]); }
  var ai = h('input', { type: 'checkbox' }); ai.checked = st.aiuto; ai.onchange = function () { st.aiuto = ai.checked; upd(); }; if (!st.fine) dom.appendChild(h('label', { class: 'nt', style: 'display:flex;gap:8px;align-items:center' }, [ai, 'Mostra la costruzione: toglila quando ti senti sicuro']));
  if (st.aiuto && !st.fine) { var L4 = spiega(e.d, ora(), st.met), ol = h('ol', { class: 'lb-passi' }); L4.slice(0, st.i === 1 ? 3 : 4).forEach(function (t, i) { if (i < 2) ol.appendChild(h('li', { text: t })); }); ol.appendChild(h('li', { text: st.i === 1 ? (st.met === 'gen' && e.d.k === 'cono' ? 'P_1 è dove la verticale di P_2 incontra V_{1}G_1.' : 'P_1 è dove la verticale di P_2 incontra la circonferenza.') : 'P_3 ha la quota di P_2 e la stessa distanza dall\'asse che P_1 ha in pianta: si riporta con l\'arco.' })); dom.appendChild(ol); }
  riga('Punti neri: gli estremi della curva, già letti nella vista di fronte. Un clic vale entro ' + f1(TOLL) + ' mm.' + (st.tot ? ' Curve senza errori: ' + st.ok + ' su ' + st.tot + '.' : ''), 'nt');
  if (st.fine) dom.appendChild(h('div', { class: 'lb-riga' }, idea(st.k) ? [L.pulsante('Una con misure nuove', function () { st.k = SIMILE[st.k]; nuova(); }, { primario: true }), L.pulsante('Rifai questa', nuova)] : [L.pulsante('Altra curva', nuova, { primario: true })]));
  if (st.fine && g.App && g.App.openAtlas) dom.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Una così sul Tavolo da disegno', function () { g.App.openAtlas('disegno', 'b2', 'sezione', SULTAVOLO[st.k] || st.k); })]));
 }
 function upd(veloce) {
  var tu = st.modo === TU; foglio(); K.copri(spazio, tu && !st.aiuto && !st.fine ? 'La figura nello spazio torna quando rimetti la costruzione.' : null); if (!tu || st.aiuto || st.fine) tre.aggiorna(veloce); met.el.style.display = e.d.k === 'cono' ? '' : 'none'; altre.style.display = idea(st.k) || tu ? 'none' : '';
  if (tu) return domanda(); L.passi(num, spiega(e.d, ora(), st.met));
 }
 if (idea(opts.dati)) { st.k = opts.dati; } nuova(); modo('esplora');
}

g.LabPunti = { mount: mount, FISSE: FISSE, _core: { genCurva: genCurva, fissa: fissa, scarto: scarto, costruzione: costruzione, percorsa: percorsa, spiega: spiega, guida: guida, TOLL: TOLL } };
if (typeof module !== 'undefined') module.exports = g.LabPunti;
})(typeof window !== 'undefined' ? window : globalThis);
