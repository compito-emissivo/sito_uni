/* Test dei dati del Blocco 11 di Algebra 2 (prodotti scalari e proiezioni). Le proiezioni sono controllate con la definizione (stanno in W e lo scarto è ortogonale),
 * i polinomi con integrali esatti dei monomi. */
var P = require('./dati_comune_algebra2.js').prova('b11', ['d14b', 'd15'], 7), t = P.t, G = P.giusta, dot = P.dot, vic = P.vic, rk = P.rk;
function n(s) { s = s.trim().replace(/−/g, '-').replace(',', '.'); var k = s.split('/'); return k.length > 1 ? k[0] / k[1] : +s; }
function vet(s) { return s.replace(/[()]/g, '').split(', ').map(n); }
function proi(v, W, p) { return rk(W.concat([p])) === rk(W) && W.every(function (w) { return Math.abs(dot(v.map(function (x, i) { return x - p[i]; }), w)) < 1e-9; }); }
function pf(f, g) { var s = 0; f.forEach(function (a, i) { g.forEach(function (b, j) { s += a * b / (i + j + 1); }); }); return s; } // integrale da 0 a 1, coefficienti dal grado 0
function bil(g) { return function (x, y) { return x[0] * y[0] * g[0] + x[0] * y[1] * g[1] + x[1] * y[0] * g[2] + x[1] * y[1] * g[3]; }; }
t('Q1', G('b11-Q1') === 'x₁y₁ + 2x₁y₂ + 2x₂y₁ + 5x₂y₂' && [[1, 0], [1, 1], [2, -1], [-2, 1], [0, 1]].every(function (x) { return bil([1, 2, 2, 5])(x, x) > 0; }) && bil([1, 0, 0, -1])([1, 1], [1, 1]) === 0 && bil([1, 3, 3, 4])([1, -1], [1, -1]) === -1);
t('Q2', (function () { var re = 0 * 1 + 1 * 0 + 2 * 0, im = 1 * 1 - 2 * 1; return re === 0 && im === -1; })() && G('b11-Q2') === '−i');
t('Q3', proi([3, 1, -1], [[1, 1, 2]], vet(G('b11-Q3'))));
t('Q4', vic([2 * 1 - 1 * -2, 2 * 2 - 1], [4, 3]) && G('b11-Q4') === '2 e −1');
t('Q5', dot(vet(G('b11-Q5')), [1, 1, 1]) === 0 && proi([1, 2, 6], [[1, 1, 1]], [3, 3, 3]));
t('Q6', Math.round(Math.acos(dot([1, 1, 0], [-1, 0, 1]) / 2) * 180 / Math.PI) === 120 && G('b11-Q6') === '120°');
t('Q7', G('b11-Q7') === '−7'); t('Q8', 9 + 4 * 4 + 4 * -1 === 21 && G('b11-Q8') === '√21');
t('Q9', [[2, 1, 0, 0], [-1, 0, 1, 0], [3, 0, 0, 1]].every(function (w) { return dot(w, [1, -2, 1, -3]) === 0; }) && /\(1, −2, 1, −3\)/.test(G('b11-Q9')));
t('Q10', /dim W⊥ = 4 e/.test(G('b11-Q10')));
t('Q11', proi([5, 1, 1], [[2, -1, 0], [2, 0, -1]], vet(G('b11-Q11'))));
t('Q12', dot([2, 3, 4], [2, -1, 2]) / 3 === 3 && G('b11-Q12') === '3');
t('Q13', proi([3, 1, 2], [[1, 1, 1], [0, 1, 2]], [2.5, 2, 1.5]) && G('b11-Q13') === 'f(x) = 5/2 − x/2');
t('Q14', proi([2, 3, 7, 8], [[1, 1, 1, 1]], [5, 5, 5, 5]) && G('b11-Q14') === '5');
t('scheda 15, es. 1', /^43/.test(G('b11-S15.1')));
(function () { var u = [2, -1, 5, 1, 3], v = [1, 1, 0, 0, 0], w = [4, 0, 1, -1, 2]; t('scheda 15, es. 2', proi(u, [v], vet(G('b11-S15.2a'))) && proi(u, [w], w.map(function (x) { return x * n(G('b11-S15.2b')); })) && proi(u, [v, w], vet(G('b11-S15.2c'))));
 t('… le altre opzioni di 2c sono sbagliate', [1, 2, 3].every(function (i) { return !proi(u, [v, w], vet(P.b.quesiti['b11-S15.2c'].o[i].slice(3))); })); })();
(function () { var B = [[1, -1, 0, 0], [1, 1, 1, -1]], ort = function (M) { return M.every(function (a, i) { return M.every(function (b, j) { return i === j ? dot(a, b) > 0 : dot(a, b) === 0; }); }); }, op = P.b.quesiti['b11-S15.3a'].o.map(function (s) { return s.slice(3).split(' e ').map(vet); });
 t('scheda 15, es. 3', op.map(function (o) { return ort(B.concat(o)); }).join() === 'false,false,false,true' && P.A('b11-S15.3a') === 3);
 var x = [3, 1, -2, 5], c = [(x[0] - x[1]) / 2, (x[0] + x[1] + x[2] - x[3]) / 4, (-x[0] - x[1] + 3 * x[2] + x[3]) / 12, (x[0] + x[1] + 2 * x[3]) / 6], M = B.concat(op[3]); t('… coordinate', vic([0, 1, 2, 3].map(function (i) { return c.reduce(function (s, k, j) { return s + k * M[j][i]; }, 0); }), x) && /3x₃ \+ x₄\)\/12$/.test(G('b11-S15.3b'))); })();
t('scheda 15, es. 4a, b', vic(pf([5, -2, 1], [5, -2, 1]), 283 / 15) && vic(pf([0, 1], [0, 0, 1]) / Math.sqrt(pf([0, 1], [0, 1]) * pf([0, 0, 1], [0, 0, 1])), Math.sqrt(15) / 4) && G('b11-S15.4a') === '√(283/15)' && G('b11-S15.4b') === '√15/4');
(function () { var r = Math.sqrt(3), q = Math.sqrt(5), B = [[1], [-r, 2 * r], [q, -6 * q, 6 * q]]; t('scheda 15, es. 4c', B.every(function (f, i) { return B.every(function (g, j) { return Math.abs(pf(f, g) - (i === j ? 1 : 0)) < 1e-9; }); }) && G('b11-S15.4c') === '1, √3(2x − 1), √5(6x² − 6x + 1)'); })();
t('scheda 15, es. 4d', vic(pf([-7, 12], [1, 2]), 0) && vic(pf([-5, 0, 12], [1, 2]), 0) && G('b11-S15.4d') === '12x − 7, 12x² − 5' && Math.abs(pf([-2, 1], [1, 2])) > 0.1 && Math.abs(pf([-1, 2], [1, 2])) > 0.1);
(function () { var r = Math.SQRT1_2, z = function (l) { var m = Array(9).fill(0); l.forEach(function (x) { m[x[0]] = x[1]; }); return m; }, K = [z([[1, r], [3, -r]]), z([[2, r], [6, -r]]), z([[5, r], [7, -r]])], S = [z([[0, 1]]), z([[4, 1]]), z([[8, 1]]), z([[1, r], [3, r]]), z([[2, r], [6, r]]), z([[5, r], [7, r]])], T = K.concat(S), A = function (m) { return m.map(function (x, k) { return (x + m[3 * (k % 3) + (k / 3 | 0)]) / 2; }); };
 t('10/06/2026 es. 1', T.every(function (a, i) { return T.every(function (b, j) { return Math.abs(dot(a, b) - (i === j ? 1 : 0)) < 1e-9; }); }) && K.every(function (m) { return vic(A(m), z([])); }) && S.every(function (m) { return vic(A(m), m); }) && /antisimm.*1\/√2$/.test(G('ex-C-20260610-1a')) && /^6: tre con un solo 1 sulla diagonale/.test(G('ex-C-20260610-1b')) && /^sì, perché/.test(G('ex-C-20260610-1d'))); })();
P.fine();
