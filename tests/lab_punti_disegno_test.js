/* Prova di "La curva punto per punto" (materie/disegno/b2/lab_punti.js): i punti della costruzione stanno davvero sul solido e sul piano, la parte di
 * curva già fatta è quella vera, i conti scritti nei passi tornano. Le superfici e i piani qui sono riscritti da capo. */
'use strict';
var L = require('../materie/disegno/b2/lab_punti.js'), C = L._core, A = require('../materie/disegno/b2/atlante.js');
var ok = 0, ko = 0; function T(c, n) { if (c) ok++; else { ko++; if (ko < 25) console.log('KO ' + n); } }
function circa(a, b, t) { return Math.abs(a - b) <= (t || 1e-9); }
/* raggio del solido alla quota z, dalle equazioni di cono, cilindro e sfera */
function raggio(d, z) { return d.k === 'cil' ? d.r : d.k === 'cono' ? d.r * (1 - z / d.h) : Math.sqrt(Math.max(0, d.r * d.r - (z - d.z0) * (z - d.z0))); }
function sul(d, P) { return Math.hypot(P[0] - d.c[0], P[1] - d.c[1]) - raggio(d, P[2]); }
/* il piano contiene la traccia (−x, z) per Q inclinata di al, ed è perpendicolare a π2 */
function piano(pl, P) { return (-P[0] - pl.Q[0]) * Math.sin(pl.al) - (P[2] - pl.Q[1]) * Math.cos(pl.al); }
/* conti scritti nel testo: "espressione = risultato". I numeri sono arrotondati a due decimali, quindi il risultato deve stare tra il minimo e il massimo
 * che si ottengono spostando ogni numero di mezzo centesimo */
function conti(t) {
 var o = [], m, re = /((?:√\(|\(|[\d,]+)[\d,\s·/+−²√()]*) = ([\d,]+) mm/g;
 while ((m = re.exec(t))) {
  var n = 0, v = [], k, i, js = m[1].replace(/([\d,]+)²/g, 'sq($1)').replace(/\d+(,\d+)?/g, function (x) { return '(' + x.replace(',', '.') + '+q[' + (n++) + '])'; }).replace(/−/g, '-').replace(/·/g, '*').replace(/√/g, 'rad'), f = Function('q', 'sq', 'rad', 'return ' + js);
  for (k = 0; k < 1 << n; k++) { var q = []; for (i = 0; i < n; i++) q.push(k >> i & 1 ? 0.005 : -0.005); v.push(f(q, function (x) { return x * x; }, function (x) { return Math.sqrt(Math.max(0, x)); })); }
  o.push([Math.min.apply(null, v) - 0.005, Math.max.apply(null, v) + 0.005, +m[2].replace(',', '.')]);
 }
 return o;
}
var tipi = ['ell', 'par', 'ipe', 'cil', 'sfera'], casi = L.FISSE.map(function (i) { return [i, C.fissa(i)]; }), i, k; for (i = 0; i < 40; i++) tipi.forEach(function (t) { casi.push([t, C.genCurva(t)]); });
casi.forEach(function (q) {
 var e = q[1], d = e.d, pl = e.pl, nome = q[0], base = d.k === 'sfera' ? d.z0 - d.r : 0;
 [0, 0.07, 0.31, 0.5, 0.77, 0.94, 1].forEach(function (f) {
  var s = e.I[0] + f * (e.I[1] - e.I[0]), c = C.costruzione(d, pl, s);
  [c.P, c.Q].forEach(function (P) { T(circa(sul(d, P), 0, 1e-6) && circa(piano(pl, P), 0, 1e-9), nome + ': punto fuori dal solido o dal piano a ' + f); });
  T(circa(c.P[0], c.Q[0]) && circa(c.P[2], c.Q[2]) && circa(c.P[1] + c.Q[1], 2 * d.c[1]) && c.P[1] >= c.Q[1], nome + ': P e Q non simmetrici'); T(circa(c.r, raggio(d, c.z), 1e-9) && circa(c.e, Math.abs(c.x - d.c[0])) && circa(c.w * c.w + c.e * c.e, c.r * c.r, 1e-6), nome + ': circonferenza ausiliaria');
  if (d.k === 'cono') { [[c.G, c.P], [c.G2, c.Q]].forEach(function (g) { var G = g[0], P = g[1], V = [d.c[0], d.c[1], d.h], t = (d.h - P[2]) / d.h; T(circa(G[2], 0) && circa(Math.hypot(G[0] - d.c[0], G[1] - d.c[1]), d.r, 1e-6) && [0, 1, 2].every(function (j) { return circa(V[j] + t * (G[j] - V[j]), P[j], 1e-6); }), nome + ': generatrice V–G fuori da P'); }); }
  /* passi: ogni "espressione = numero" torna, e i numeri sono quelli della figura */
  ['par', 'gen'].forEach(function (m) {
   if (m === 'gen' && d.k !== 'cono') return; var R = C.spiega(d, c, m), tot = 0; T(R.length === 4, nome + ': quattro passi');
   R.forEach(function (t) { conti(t).forEach(function (x) { tot++; T(x[2] >= x[0] && x[2] <= x[1], nome + ' ' + m + ': "' + t + '" dà tra ' + x[0] + ' e ' + x[1]); }); }); T(tot >= (m === 'gen' ? 2 : d.k === 'cil' ? 1 : 2), nome + ' ' + m + ': conti letti ' + tot);
   var w = R[3].match(/([\d,]+) mm letti/); T(w && circa(+w[1].replace(',', '.'), Math.sqrt(Math.max(0, raggio(d, c.z) * raggio(d, c.z) - Math.pow(c.x - d.c[0], 2))), 0.006), nome + ': distanza dall\'asse nel passo 4');
  });
  /* parte già fatta: punti veri, dal basso fino a qui, e nessun pezzo di curva dimenticato */
  var pz = C.percorsa(d, pl, e.I, s), tutti = [].concat.apply([], pz), zb = Math.min.apply(null, tutti.map(function (P) { return P[2]; })), za = Math.max.apply(null, tutti.map(function (P) { return P[2]; }));
  T(tutti.every(function (P) { return circa(sul(d, P), 0, 1e-5) && circa(piano(pl, P), 0, 1e-8); }), nome + ': curva percorsa fuori dal solido'); T(circa(za, c.z, 1e-6) && circa(zb, pl.Q[1] + e.I[0] * Math.sin(pl.al), 1e-6) && zb > base - 1e-6, nome + ': quote della curva percorsa'); T(pz.length === 1 || circa(zb, 0, 1e-6), nome + ': due rami solo se la curva parte dalla base');
  var lung = 0; for (k = 1; k < 25 && f; k++) { var c2 = C.costruzione(d, pl, e.I[0] + (s - e.I[0]) * k / 25), vic = Math.min.apply(null, tutti.map(function (P) { return Math.hypot(P[0] - c2.P[0], P[1] - c2.P[1], P[2] - c2.P[2]); })); lung = Math.max(lung, vic); } T(lung < 3.2, nome + ': manca un pezzo di curva (' + lung + ')');
  if (pz.length === 1 && f === 1 && (d.k === 'sfera' || nome === 'ell')) T(Math.hypot.apply(null, [0, 1, 2].map(function (j) { return pz[0][0][j] - pz[0][pz[0].length - 1][j]; })) < 1e-3, nome + ': curva chiusa alla fine');
 });
 /* clic: vale il punto giusto o il suo simmetrico, e lo scarto è la distanza in millimetri */
 e.pt.forEach(function (p, j) { [1, 3].forEach(function (v) { [1, -1].forEach(function (g) { var y = d.c[1] + g * p.w, u = v === 1 ? [-p.x, -y] : [y, p.z]; T(C.scarto(e, j, v, u) < 1e-9, nome + ': clic giusto su P' + v); T(circa(C.scarto(e, j, v, [u[0] + g * 0.6 * (v === 3 ? 1 : 0), u[1] - g * 0.6 * (v === 1 ? 1 : 0)]), 0.6, 1e-9), nome + ': scarto su P' + v); }); }); T(p.w > C.TOLL / 2, nome + ': P e Q troppo vicini per il clic (' + p.w + ')'); });
});
/* tavole: stesse misure dei testi, controllate in lab_taglia_disegno_test.js; qui solo che esistano e siano la curva detta */
T(L.FISSE.join() === 'b2-P1.3,b2-P1.4,b2-P1.6' && L.FISSE.every(function (i) { return A._core.TD[i] && C.fissa(i).d === A._core.TD[i].d; }), 'tavole');
var tool = A.tools.filter(function (t) { return t.id === 'costruisci'; })[0]; T(tool && tool.compiti === L.FISSE && tool.largo && tool.desc, 'strumento nel blocco');
console.log('lab_punti_disegno: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
