/* Test dei dati del Blocco 9 di Algebra 2 (determinanti e campi): ogni risposta è rifatta qui con un determinante per permutazioni
 * (somma di n! prodotti, diverso dal Gauss e da Laplace usati nelle spiegazioni). */
var P = require('./dati_comune_algebra2.js').prova('b9', ['d12'], 7), t = P.t, giusta = P.giusta, A = P.A, det = P.det, id = P.id, per = P.per;
t('Q1: area del triangolo', giusta('b9-Q1') === '9' && Math.abs(det([[4, 1], [2, 5]])) / 2 === 9);
(function () { var u = [6, 0, 0], v = [0, 1, 0], w = [0, 0, 1]; t('Q2', det([u, v, w]) === 6 && det([w, [6, 2, 0], u]) === -12 && giusta('b9-Q2') === '−12'); })();
t('Q3', det(per(-2, [[3, 0, 0, 0], [5, 1, 0, 0], [0, 2, 1, 0], [0, 0, 7, 1]])) === 48 && giusta('b9-Q3') === '48');
(function () { var T = [[1, 2, 4], [0, 2, 1], [0, 0, -3]], x = T.map(function (r) { return r.slice(); }); x[2] = x[2].map(function (k) { return 5 * k; }); x[1] = x[1].map(function (k, i) { return k + 4 * x[0][i]; }); x = [x[2], x[1], x[0]]; t('Q4: tornando indietro con le mosse', det(x) === 30 && giusta('b9-Q4') === '30'); })();
t('Q5', det([[1, 0, 2, 0], [3, 0, 1, 5], [2, 4, 7, 1], [0, 0, 3, 1]]) === 80 && giusta('b9-Q5') === '80');
t('Q6', giusta('b9-Q6') === '−4/3' && 2 * 2 / -3 === -4 / 3);
t('Q7: zeri solo in 1 e −2', giusta('b9-Q7') === 'k = 1 e k = −2' && [-4, -3, -2, -1, 0, 1, 2, 3, 0.5].every(function (k) { var d = det([[k, 1, 1], [1, k, 1], [1, 1, k]]); return Math.abs(d - (k - 1) * (k - 1) * (k + 2)) < 1e-9 && (d === 0) === (k === 1 || k === -2); }));
t('Q8', 3 * Math.abs(det([[2, 1], [5, -1]])) === 21 && det([[2, 1], [5, -1]]) < 0 && /area 21 e .*si inverte/.test(giusta('b9-Q8')));
t('Q9, Q10', /razionali/.test(giusta('b9-Q9')) && giusta('b9-Q10') === '6');
[['a', [[-1, 5, 3], [4, 0, 0], [2, 7, 8]], '−76'], ['b', [[2, 4, 3], [-2, 3, 0], [0, 2, 1]], '2'], ['c', [[1, 2, 3, 4], [2, 1, 2, 1], [0, 0, 1, 1], [3, 4, 1, 2]], '0'], ['e', [[1, 2, 1, 2, 1], [0, 0, 1, 1, 1], [1, 1, 0, 0, 0], [0, 0, 1, 1, 2], [1, 2, 2, 1, 1]], '2']].forEach(function (x) { t('scheda 12, es. 1' + x[0], String(det(x[1])).replace('-', '−') === x[2] && giusta('b9-S12.1' + x[0]) === x[2] && P.b.quesiti['b9-S12.1' + x[0]].t.indexOf(P.testo(x[1])) > 0); });
t('scheda 12, es. 1d', (function () { var a = 2, b = 3, c = 5, d = 7, e = 1, f = 4, g = 6, h = 11; return det([[a, b, 0, 0], [c, d, 0, 0], [0, 0, e, f], [0, 0, g, h]]) === (a * d - b * c) * (e * h - f * g); })() && giusta('b9-S12.1d') === '(ad − bc)(eh − fg)');
(function () { var D = [0], n; for (n = 1; n <= 8; n++) D[n] = det(id(n).map(function (r, i) { return r.map(function (_, j) { return Math.abs(i - j) < 2 ? 1 : 0; }); })); t('scheda 12, es. 2: 1, 0, −1, −1, 0, 1, 1, 0', D.slice(1).join() === '1,0,-1,-1,0,1,1,0'); t('… e la ricorrenza giusta è l’unica', [3, 4, 5, 6, 7, 8].every(function (k) { return D[k] === D[k - 1] - D[k - 2]; }) && D[3] !== D[2] + D[1] && D[4] !== -1 + 2 && A('b9-S12.2') === 3); })();
t('scheda 12, es. 3', [2, 3, 4, 5].every(function (n) { var I = id(n), r = id(n).map(function (x, i) { return x.map(function (y) { return i ? 0 : y; }); }); return det(per(3, I)) !== det(I) + det(per(2, I)) && det(r) === 0 && det(per(3, r)) === 0 && det(per(-1, r)) === 0; }) && /entrambe/.test(giusta('b9-S12.3a')) && /non sia invertibile/.test(giusta('b9-S12.3b')));
P.fine();
