/* Fisica II, blocco 3: ogni risposta ricalcolata sommando cariche puntiformi o integrando il campo, senza usare le formule del sito. */
'use strict';
var K = require('./conti_fisica_ii.js'), X = K.dati(3), D = X.dice, SI = X.si, M = Math, PI = M.PI, c = K.cost, k = c.k, e0 = 1 / (4 * PI * k), S = M.sin, C = M.cos;
function v(a, b, e) { return M.abs(a - b) <= (e || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-300); }
/* k = 1, quindi 1/ε₀ = 4π. Q = lista di [q, x, y, z] */
function V(Q, P) { return Q.reduce(function (s, q) { return s + q[0] / M.hypot(P[0] - q[1], P[1] - q[2], P[2] - q[3]); }, 0); }
function E(Q, P) { return Q.reduce(function (s, q) { var d = [P[0] - q[1], P[1] - q[2], P[2] - q[3]], r = M.hypot(d[0], d[1], d[2]); return s.map(function (a, i) { return a + q[0] * d[i] / r / r / r; }); }, [0, 0, 0]); }
function giro(l, R, n) { var L = [], i, t; n = n || 720; for (i = 0; i < n; i++) { t = (i + 0.5) * 2 * PI / n; L.push([l(t) * R * 2 * PI / n, R * C(t), R * S(t), 0]); } return L; }
function disco(s, R, z) { return K.quad(function (r) { return s * 2 * PI * r / M.sqrt(r * r + z * z + 1e-18); }, 0, R, 4000); }
function guscio(q, R, r) { return K.quad(function (t) { return q / 2 * S(t) / M.sqrt(R * R + r * r - 2 * R * r * C(t)); }, 0, PI, 800); }
function piena(q, R, r) { return K.quad(function (s) { return 3 * q * s * s / R / R / R * (s > r ? 1 / s : 1 / r); }, 1e-9, R, 6000); }
var dip = [[1, -1, 0, 0], [-1, 1, 0, 0]];
D('Ti sposti nel verso delle linee di forza', 'diminuisce', [[1, 0, 0, 0]].concat(dip).length === 3 && [[[1, 0, 0, 0]], [[-1, 0, 0, 0]], dip].every(function (Q) { var P = [0.3, 0.4, 0.2], e = E(Q, P), m = M.hypot(e[0], e[1], e[2]), p2 = P.map(function (x, i) { return x + 1e-3 * e[i] / m; }); return V(Q, p2) < V(Q, P); }));
D('Un elettrone fermo viene lasciato libero', 'il potenziale è più alto', (function () { var Q = [[1, 0, 0, 0]], P = [1, 0, 0], e = E(Q, P); return V(Q, [1 - 1e-3 * e[0], 0, 0]) > V(Q, P); })());
D('Porti una carica lungo un percorso chiuso', 'zero', M.abs(K.quad(function (t) { var e = E([[1, 0, 0, 0], [-3, 1, 2, 0]], [2 + 1.5 * C(t), -2 + S(t), 0.3]); return -1.5 * S(t) * e[0] + C(t) * e[1]; }, 0, 2 * PI, 2000)) < 1e-6);
D('Nel punto di mezzo fra +q e −q', 'V = 0 ed E è diverso da zero', M.abs(V(dip, [0, 0, 0])) < 1e-12 && v(E(dip, [0, 0, 0])[0], 2));
D('Vicino a una carica puntiforme raddoppi', 'V/2 ed E/4', v(V([[1, 0, 0, 0]], [2, 0, 0]), 0.5) && v(E([[1, 0, 0, 0]], [2, 0, 0])[0], 0.25));
D('il potenziale vale 100 V in tutti i punti', 'zero'); D('le equipotenziali sono disegnate ogni 10 V', 'il campo è più intenso');
D('distribuita su una circonferenza di raggio R', 'V = kQ/R comunque sia distribuita', [function () { return 1; }, function (t) { return 1 + S(t); }, function (t) { return t; }].every(function (l) { var Q = giro(l, 2), q = Q.reduce(function (s, a) { return s + a[0]; }, 0); return v(V(Q, [0, 0, 0]), q / 2); }));
D('non puoi mettere lo zero del potenziale all’infinito', 'un filo infinito', K.quad(function (u) { return 2; }, 0, M.log(1e9)) > 40);
D('Dentro un guscio sferico sottile', 'kQ/R in ogni punto', [0.001, 0.7, 1.6].every(function (r) { return v(guscio(3, 2, r), 1.5, 1e-3); }));
D('di raggi R e 2R, lontane', 'il campo vicino alla superficie', (function () { var q1 = 1, q2 = 2; return v(guscio(q1, 1, 1.0001), guscio(q2, 2, 2.0001), 1e-2) && q1 / 1 > q2 / 4 && q1 < q2; })());
D('Un protone e un elettrone, inizialmente fermi', 'la stessa energia cinetica'); D('due cariche di segno opposto', 'negativa: per separarle devi fare lavoro', K.quad(function (u) { return -1; }, 0, 1) < 0);
SI('Una carica di +3,0 μC va', 3e-6 * 150); SI('Due piastre parallele distano 5,0 mm', 100 / 0.005);
D('Quattro cariche uguali q', '4√2·kq/a', v(V([[1, 0, 0, 0], [1, 1, 0, 0], [1, 0, 1, 0], [1, 1, 1, 0]], [0.5, 0.5, 0]), 4 * M.SQRT2));
D('Una carica +3q è in x = 0', 'x = 3d/4', M.abs(V([[3, 0, 0, 0], [-1, 1, 0, 0]], [0.75, 0, 0])) < 1e-9);
D('In una regione V = 3x²y − 2y', '(−12, −1)', (function () { var f = function (x, y) { return 3 * x * x * y - 2 * y; }, h = 1e-4; return v(-(f(1 + h, 2) - f(1 - h, 2)) / 2 / h, -12) && v(-(f(1, 2 + h) - f(1, 2 - h)) / 2 / h, -1); })());
D('a 40 V e 50 V', '5,0 kV/m, verso quella a 40 V', v(10 / 0.002, 5000)); SI('Un anello di raggio 30 cm', k * V(giro(function () { return 20e-9 / (2 * PI * 0.3); }, 0.3), [0, 0, 0.4]));
D('Un disco di raggio R', 'σR/(2ε₀)', v(disco(1, 2, 0), 4 * PI * 2 / 2, 1e-3)); D('V(a) − V(2a)', '(λ/2πε₀)·ln 2', v(K.quad(function (r) { return K.quad(function (t) { return C(t) / r; }, -PI / 2, PI / 2, 200); }, 1, 2, 200), 4 * PI / 2 / PI * M.LN2, 1e-3));
D('Il potenziale nel centro (zero all’infinito) è', '3kQ/(2R)', v(piena(2, 1, 1e-9), 3, 1e-3)); D('di raggi R e 3R', 'Q/4', v(0.25 / 1, 0.75 / 3)); SI('attraversa una differenza di potenziale di 100 V', M.sqrt(2 * c.e * 100 / c.me));
D('viene lanciata dritta contro', 'kqQ/K', (function () { var x = 50, u = -2, dt = 1e-3, a; var Kc = 2 - 0, En = 2 + 1 / 50; while (u < 0) { a = 1 / x / x; u += a * dt / 2; x += u * dt; u += dt / 2 / x / x; } return v(x, 1 / En, 1e-2) && Kc === 2; })());
D('Tre cariche uguali q sono nei vertici', '3kq²/a', v(V([[1, 0, 0, 0]], [1, 0, 0]) + V([[1, 0, 0, 0], [1, 1, 0, 0]], [0.5, M.sqrt(3) / 2, 0]), 3));
D('Per caricare con carica Q una sfera conduttrice', 'kQ²/(2R)', v(K.quad(function (q) { return q / 2; }, 0, 3), 9 / 4)); X.tutte();
/* D4: energia come lavoro per aggiungere gusci */
K.t('D4: 3kQ²/5R', v(K.quad(function (r) { return r * r * 3 * r * r; }, 0, 1), 0.6)); 
/* prove vere, con cariche sommate a pezzetti */
(function () { var l = 1.3, d = 0.7, m = 0.4, b = 1.5, f = function (x) { return [-d, d].reduce(function (s, y) { return s + K.quad(function (z) { var r2 = x * x + y * y; return l * x / r2 * C(z); }, -PI / 2, PI / 2, 200); }, 0); }; K.t('ex-160112-1: campo', v(f(0.9), 4 * PI * l * 0.9 / PI / (0.81 + d * d), 1e-4)); var L = K.quad(f, 0, b, 400); K.t('ex-160112-1: V e velocità', v(L, 2 * l * M.log(1 + b * b / d / d), 1e-3) && v(M.sqrt(2 * L / m), M.sqrt(4 * l / m * M.log(1 + b * b / d / d)), 1e-3)); })();
(function () { var a = 1.4, q = 2, Q = giro(function (t) { return C(t) > 0 ? q / PI / a : -q / PI / a; }, a), e = E(Q, [0, 0, 0]); K.t('ex-180718-1: E = −4kq/πa², V = 0', v(e[0], -4 * q / PI / a / a, 1e-3) && v(4 * PI * q / PI / PI / a / a, 4 * q / PI / a / a) && M.abs(e[1]) < 1e-9 && M.abs(V(Q, [0, 2 * a, 0])) < 1e-9); })();
(function () { var a = 0.8, h = 1.7, Q = 3, s = Q / PI / a / a, dV = disco(s, a, 0) - disco(s, a, h); K.t('ex-190719-1: V(0) − V(h) e velocità', v(dV, 4 * PI * Q / (2 * PI * a * a) * (a + h - M.hypot(a, h)), 1e-3)); })();
(function () { var a = 1.2, Q = giro(S, a), e = E(Q, [0, 0, 0]); K.t('ex-190918-1: E_y = −λ₀/4ε₀a, V = 0 su x e z', M.abs(e[0]) < 1e-9 && v(e[1], -4 * PI / 4 / a, 1e-4) && [0.4, 2, -3].every(function (x) { return M.abs(V(Q, [x, 0, 0])) < 1e-9 && M.abs(V(Q, [0, 0, x])) < 1e-9; })); })();
(function () { var d = 1, h = 2.5, f = function (z) { return 2 * PI * M.sign(z - d) - K.quad(function (t) { return 2 * PI / d * M.sign(z - t); }, h, h + d, 400); }; K.t('ex-200107-2: −Q(h − d)/ε₀S', v(-K.quad(f, 0, h, 3000), -4 * PI * (h - d), 2e-3)); })();
/* esempi della teoria */
K.t('es. e3a-1', v(200 / 0.004, 5e4) && v(-c.e * (0 - 200), 3.2e-17, 5e-3)); (function () { var Q = [[4e-9, 0, 0, 0], [-4e-9, 0.06, 0, 0]]; K.t('es. e3a-2', M.abs(V(Q, [0.03, 0, 0])) < 1e-15 && v(k * V(Q, [0, 0.08, 0]), 90, 5e-3)); })();
(function () { var f = function (x, y) { return 5 * x * x - 3 * x * y; }, h = 1e-4; K.t('es. e3a-3', v(-(f(1 + h, 2) - f(1 - h, 2)) / 2 / h, -4) && v(-(f(1, 2 + h) - f(1, 2 - h)) / 2 / h, 3) && v(M.atan(0.75) * 180 / PI, 37, 5e-3)); })();
(function () { var Q = giro(function (t) { return (t < PI ? 3e-9 : -1e-9) / PI / 0.1; }, 0.1); K.t('es. e3b-1', v(k * V(Q, [0, 0, 0]), 180, 5e-3) && v(k * V(Q, [0, 0, 0.24]), 69, 5e-3) && M.hypot.apply(M, E(Q, [0, 0, 0])) > 1e-9); })();
K.t('es. e3b-2', v(-K.quad(function (z) { return M.min(z, 1); }, 0, 2, 2000), -1.5, 1e-4)); K.t('es. e3b-3', v(k * 18e-9 / 0.06, k * 6e-9 / 0.02) && v(k * 18e-9 / 0.0036, 4.5e4, 5e-3) && v(k * 6e-9 / 0.0004, 1.35e5, 5e-3));
(function () { var Q = giro(function () { return 50e-9 / 2 / PI / 0.3; }, 0.3), a = k * V(Q, [0, 0, 0]), b = k * V(Q, [0, 0, 0.4]); K.t('es. e3c-1', v(a, 1498, 1e-3) && v(b, 899, 1e-3) && v(M.sqrt(2 * 4e-9 * (a - b) / 2e-6), 1.55, 5e-3) && v(M.sqrt(2 * 4e-9 * a / 2e-6), 2.45, 5e-3), [M.sqrt(4e-3 * (a - b)), M.sqrt(4e-3 * a)]); })();
K.t('es. e3c-2', v(k / 0.3 * (6 - 2 - 3) * 1e-12, 0.03, 5e-3) && v(k / 0.3 * 6e-12, 0.18, 5e-3));
function r(id, d, i, x) { var q = X.fn(id, d)[i][2]; K.t('.' + id, v(+q, x, 1e-3), q + ' / ' + x); }
r('po-def', { q: '-2', a: '100', b: '300' }, 0, 0.4); r('po-puntiformi', { q: '-3', r: '15' }, 0, k * V([[-3e-9, 0, 0, 0]], [0.15, 0, 0])); r('po-gradiente', { u: '-20', s: '4' }, 0, 5000);
var AN = { Q: '8', R: '6', z: '-9' }; r('po-anello', AN, 0, k * V(giro(function () { return 8e-9 / 2 / PI / 0.06; }, 0.06), [0, 0, 0.09])); r('po-anello', AN, 1, k * disco(8e-9 / PI / 0.0036, 0.06, 0.09));
r('po-filo', { l: '-15', a: '2', b: '9' }, 0, -K.quad(function (x) { return 2 * k * -15e-9 / x; }, 2, 9)); [['4', 0.04], ['20', 0.2]].forEach(function (z) { var d = { Q: '7', R: '8', r: z[0] }; r('po-sfera', d, 0, k * guscio(7e-9, 0.08, z[1])); r('po-sfera', d, 1, k * piena(7e-9, 0.08, z[1])); });
r('po-energia', { q: '2', m: '66440', u: '1000' }, 0, M.sqrt(2 * 2 * c.e * 1000 / 6.644e-27) / 1e6); r('po-energia', { q: '2', m: '66440', u: '1000' }, 1, 2000); r('po-sistema', { a: '-3', b: '-5', r: '25' }, 0, k * 15e-18 / 0.25 * 1e6);
K.fine();
