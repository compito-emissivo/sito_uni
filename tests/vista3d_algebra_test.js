/* Test delle funzioni di taglio del motore di disegno (materie/algebra/core/vista3d.js): rette e piani dentro la scatola. */
var G = require('../materie/algebra/core/vista3d.js')._geo, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function near(a, b) { return Math.abs(a - b) < 1e-9; }
var L = 5;
var s = G.tagliaRetta([0, 0, 0], [1, 0, 0], L);
t('asse x tagliato in (−5,0,0)–(5,0,0)', s && near(s[0][0], -5) && near(s[1][0], 5));
t('retta fuori dalla scatola → null', G.tagliaRetta([0, 9, 0], [1, 0, 0], L) === null);
s = G.tagliaRetta([0, 0, 0], [1, 1, 1], L);
t('diagonale (1,1,1): estremi (±5,±5,±5)', s && near(s[0][2], -5) && near(s[1][0], 5));
var P = G.tagliaPiano([0, 0, 1], 0, L);
t('piano z = 0: quadrato di 4 vertici', P.length === 4 && P.every(function (p) { return near(p[2], 0); }));
P = G.tagliaPiano([1, 1, 1], 0, L);
t('piano x + y + z = 0: esagono', P.length === 6 && P.every(function (p) { return near(p[0] + p[1] + p[2], 0); }));
t('piano fuori dalla scatola (z = 7): vuoto', G.tagliaPiano([0, 0, 1], 7, L).length === 0);
(function () { // poligono in ordine: vertici consecutivi sui bordi, area con segno costante
 var bad = 0;
 for (var i = 0; i < 300; i++) {
  var n = [Math.random() * 4 - 2, Math.random() * 4 - 2, Math.random() * 4 - 2], d = Math.random() * 6 - 3;
  if (Math.hypot(n[0], n[1], n[2]) < 0.1) continue;
  var Q = G.tagliaPiano(n, d, L); if (!Q.length) continue;
  if (Q.some(function (p) { return Math.abs(G.dot(n, p) - d) > 1e-7 || p.some(function (x) { return Math.abs(x) > L + 1e-7; }); })) bad++;
  var sg = 0; for (var k = 0; k < Q.length; k++) { var a = Q[k], b = Q[(k + 1) % Q.length], c = Q[(k + 2) % Q.length]; var cr = G.dot(G.cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - b[0], c[1] - b[1], c[2] - b[2]]), n); if (Math.abs(cr) > 1e-9) { if (sg && Math.sign(cr) !== sg) { bad++; break; } sg = Math.sign(cr); } }
 }
 t('300 piani casuali: vertici sul piano e nella scatola, poligono convesso ordinato', bad === 0, bad);
})();
console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
