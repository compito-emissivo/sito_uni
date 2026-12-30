/* Teoria del Blocco 4 di algebra: sistemi, forme ridotte, prodotti e trasformazioni scritti nelle pagine, ricalcolati. */
'use strict';
var P = require('./teoria_comune.js').prova('algebra', 'b4'), t = P.t, s = P.scritto, J = JSON.stringify, k3 = [-2, 0, 1, 5];
function av(a, v) { return a.map(function (r) { return r.reduce(function (z, x, i) { return z + x * v[i]; }, 0); }); }
function ug(a, b) { return a.length === b.length && a.every(function (x, i) { return Math.abs(x - b[i]) < 1e-9; }); }
function pi(a, b, k) { return a.map(function (x, i) { return x + k * b[i]; }); }
/* forma ridotta, scritta qui da capo e non presa dal sito */
function rid(m) { var a = m.map(function (r) { return r.slice(); }), r = 0, j, i; for (j = 0; j < a[0].length && r < a.length; j++) { for (i = r; i < a.length && Math.abs(a[i][j]) < 1e-9; i++); if (i === a.length) continue; var x = a[i]; a[i] = a[r]; a[r] = x.map(function (y) { return y / x[j]; }); for (i = 0; i < a.length; i++) if (i !== r) a[i] = pi(a[i], a[r], -a[i][j]); r++; } return a; }
function stessa(a, b) { return a.length === b.length && a.every(function (r, i) { return ug(r, b[i]); }); }
t('d4s-1', ug(av([[1, 1], [1, -1]], [3, 1]), [4, 2]) && k3.every(function (x) { return 4 - x + x === 4 && ug(av([[1, -2], [-3, 6]], [3 + 2 * x, x]), [3, -9]); }));
t('d4s-2 soluzione', ug(av([[1, 2, 1], [2, 5, 1], [-1, 1, 2]], [1, -1, 3]), [2, 0, 4])); t('d4s-2 unica', stessa(rid([[1, 2, 1, 2], [2, 5, 1, 0], [-1, 1, 2, 4]]), [[1, 0, 0, 1], [0, 1, 0, -1], [0, 0, 1, 3]]));
t('d4s-3 retta', k3.every(function (x) { return ug(av([[1, 1, 2], [1, 2, 3], [2, 3, 5]], [-1 - x, 2 - x, x]), [1, 3, 4]); })); t('d4s-3 impossibile per k diverso da 4', ug(rid([[1, 1, 2, 1], [1, 2, 3, 3], [2, 3, 5, 6]])[2], [0, 0, 0, 1]));
t('d5-1', ug(av([[1, 0, 2], [1, -1, 0], [0, 1, 2]], [5, 2, 0]), [5, 3, 2]) && ug(av([[1, 0, 2], [1, -1, 0], [0, 1, 2]], [1, -2, 2]), [5, 3, 2]));
var A5 = [[1, 2, 1, 4], [2, 4, 3, 11], [-1, -2, 1, 2]], b5 = [5, 12, -1];
t('d5-2 ridotta', stessa(rid(A5.map(function (r, i) { return r.concat([b5[i]]); })), [[1, 2, 0, 1, 3], [0, 0, 1, 3, 2], [0, 0, 0, 0, 0]])); t('d5-2 soluzioni', k3.every(function (l) { return k3.every(function (m) { return ug(av(A5, [3 - 2 * l - m, l, 2 - 3 * m, m]), b5); }); }));
t('d5-3 stessa ridotta da tre punti', [[[0, 2, 4], [3, 3, 9]], [[3, 3, 9], [0, 2, 4]], [[3, 5, 13], [0, -2, -4]]].every(function (m) { return stessa(rid(m), [[1, 0, 1], [0, 1, 2]]); })); t('d5-3 prova', stessa(rid([[2, 6], [1, 3]]), [[1, 3], [0, 0]]) && stessa(rid([[1, 0, 4], [0, 1, -1], [2, 5, 3]]), [[1, 0, 4], [0, 1, -1], [0, 0, 0]]));
t('d5-4', ug(av([[2, -1, 0], [1, 3, 4]], [3, 1, -2]), [5, -2]) && ug(av([[2, -1], [0.5, 2]], [2, 1]), [3, 3]) && 1 * 5 - 2 * 2 !== 0);
var c = Math.cos(2 * Math.PI / 3), q = Math.sin(2 * Math.PI / 3), w = av([[c, -q], [q, c]], [2, 2]); t('d5-5 rotazione', ug(w, [-1 - Math.sqrt(3), Math.sqrt(3) - 1]) && Math.abs(Math.atan2(w[1], w[0]) * 180 / Math.PI - 165) < 1e-9 && Math.abs(w[0] * w[0] + w[1] * w[1] - 8) < 1e-9); s('d5-5', 'circa (−2,73', w[0]); s('d5-5', '(−2,73; 0,73', w[1]);
t('d6-1 rotazione', ug(av([[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [2, 5, 1]), [1, 5, -2])); t('d6-1 da R² a R³', ug(av([[1, 2], [0, 1], [1, -1]], [3, -2]), [-1, -2, 5]) && ug(av([[0, 0, 1], [1, 0, 0], [0, 1, 0]], [7, 8, 9]), [9, 7, 8]));
t('d6-2', k3.every(function (x) { return ug(av([[1, -2], [-2, 4]], [3 + 2 * x, x]), [3, -6]) && ug(av([[1, -2], [-2, 4]], [2 * x, x]), [0, 0]); }) && ug(rid([[1, -2, 3], [-2, 4, 0]])[1], [0, 0, 1]));
t('d6-3', (function () { var a = [[2, 1], [3, -2]]; return ug(av(a, [1, 1]), [3, 1]) && ug(av(a, [1, -1]), [1, 5]) && ug(av(a, [5, 1]), [11, 13]); })());
var A6 = [[1, -3, 1, 2], [2, -6, 1, 5]]; t('d6-4', stessa(rid(A6), [[1, -3, 0, 3], [0, 0, 1, -1]]) && ug(av(A6, [3, 1, 0, 0]), [0, 0]) && ug(av(A6, [-3, 0, 1, 1]), [0, 0])); t('d6-5', ug(av(A6, [3, 0, 1, 0]), [4, 7]) && ug(av(A6, [6, 1, 1, 0]), [4, 7]) && ug(pi([6, 1, 1, 0], [3, 0, 1, 0], -1), [3, 1, 0, 0]));
/* ogni matrice scritta nelle pagine ha righe della stessa lunghezza */
t('matrici rettangolari', (function () { var fs = require('fs'), n = 0, ok = true; ['teoria', 'teoria_d5', 'teoria_d6'].forEach(function (f) { (fs.readFileSync(__dirname + '/../materie/algebra/b4/' + f + '.js', 'utf8').match(/\[\[[−\dλµcs][^\]']*;[^\]']*\]\]/g) || []).forEach(function (m) { n++; var L = m.slice(2, -2).split(';').map(function (r) { return r.trim().split(/[\s|]+/).length; }); if (L.some(function (x) { return x !== L[0]; })) { ok = false; console.log(m); } }); }); return ok && n > 20; })());
t('ogni passo degli esempi è un testo', Object.keys(P.B.teoria).every(function (u) { return (P.B.teoria[u].pezzi || []).every(function (x) { return x[0] !== 'es' || x[3].every(function (y) { return typeof y === 'string'; }); }); }));
P.fine();
