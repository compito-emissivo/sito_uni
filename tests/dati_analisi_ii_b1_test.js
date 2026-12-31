/* Analisi II, blocco 1: ogni risposta ricalcolata con derivate e integrali numerici. */
'use strict';
var K = require('./conti_analisi_ii.js'), X = K.dati(1), V = X.vale, D = X.dice, M = Math, S = M.sin, C = M.cos, P = M.PI, uno = function () { return 1; };
function cc(t) { return [C(t), S(t)]; } function curva(p, t) { var a = K.vel(function (u) { return K.vel(p, u); }, t), v = K.vel(p, t), q = K.dot(v, v), x = q * K.dot(a, a) - M.pow(K.dot(v, a), 2); return M.sqrt(x) / M.pow(q, 1.5); }
D('P₁(t) = (cos t, sen t) con', 'percorrono la stessa curva, la seconda con velocità doppia', K.vic(K.nor(K.vel(function (t) { return cc(2 * t); }, 0.7)), 2));
D('P(t) = (t³, t²)', 'non è regolare, perché in t = 0 la velocità è nulla', K.nor(K.vel(function (t) { return [t * t * t, t * t]; }, 0)) < 1e-6);
D('|v(t)| costante', 'è in ogni istante ortogonale alla velocità, oppure nulla'); D('0 ≤ t ≤ 4π, distanza', '4π e 2π', K.vic(K.lin(cc, uno, 0, 4 * P), 4 * P));
V('raggio 4 vale', curva(function (t) { return [4 * C(t), 4 * S(t)]; }, 0.3)); D('al contrario. L’integrale', 'non cambia', K.vic(K.lin(cc, function (x) { return x * x; }, 0, 2), K.lin(function (t) { return cc(2 - t * t); }, function (x) { return x * x; }, 0, M.sqrt(2)), 1e-5));
D('1 dλ è', 'la lunghezza di C'); D('da A a B, vale 7', '−7'); V('F(x, y) = (x, y) lungo', K.lav(function (t) { return [3 * C(t), 3 * S(t)]; }, function (x, y) { return [x, y]; }, 0, 2 * P));
V('Quanto vale |v| per t = 1', K.nor(K.vel(function (t) { return [t * t, t * t * t]; }, 1)));
(function () { var q = function (t) { return [t * t, t * t * t - t]; }, p = q(2), v = K.vel(q, 2), f = function (z) { return 11 * z[0] - 4 * z[1] - 20; }; D('P(t) = (t², t³ − t)', '11x − 4y = 20', M.abs(f(p)) < 1e-9 && M.abs(f([p[0] + v[0], p[1] + v[1]])) < 1e-6); })();
V('x^{3/2}, con', K.lin(function (t) { return [t * t, 2 / 3 * t * t * t]; }, uno, 0, M.sqrt(3))); V('4t), con 0 ≤ t ≤ 2π. La', K.lin(function (t) { return [3 * C(t), 3 * S(t), 4 * t]; }, uno, 0, 2 * P)); V('cos³ t, sen³ t', K.lin(function (t) { return [M.pow(C(t), 3), M.pow(S(t), 3)]; }, uno, 0, P / 2));
V('nel vertice', curva(function (t) { return [t, t * t]; }, 0), 1e-4); V('dell’elica P(t)', curva(function (t) { return [3 * C(t), 3 * S(t), 4 * t]; }, 0.4), 1e-4);
V('x² + y² = 4. ∫', K.lin(function (t) { return [2 * C(t), 2 * S(t)]; }, function (x) { return x * x; }, 0, 2 * P)); V('da (0, 0) a (3, 4)', K.lin(function (t) { return [3 * t, 4 * t]; }, function (x, y) { return x + y; }, 0, 1)); V('y ≥ 0. L’altezza', K.lin(cc, function (x, y) { return y; }, 0, P) / P);
V('lungo y = x²', K.lav(function (t) { return [t, t * t]; }, function (x, y) { return [y, 2 * x]; }, 0, 1)); V('F(x, y) = (y, −x)', K.lav(cc, function (x, y) { return [y, -x]; }, 0, 2 * P)); V('(0, 0, −5)', K.lav(function (t) { return [3 * C(2 * P * t), 3 * S(2 * P * t), 8 * t]; }, function () { return [0, 0, -5]; }, 0, 1)); V('(6, 0) e da', (K.lin(function (t) { return [6 * t, 0]; }, function (x) { return x; }, 0, 1)) / 8); X.tutte();
K.t('P11: lungo il segmento 3/2', K.vic(K.lav(function (t) { return [t, t]; }, function (x, y) { return [y, 2 * x]; }, 0, 1), 1.5));
/* esame 2017/18 */
(function () { var p = function (t) { return [t * t * t - 7 * t, t * t - 3 * t + 2]; }, v = K.vel(p, 1), T = M.sqrt(7 / 3); K.t('esame: tangente x − 4y + 6 = 0', M.abs(p(1)[0] - 4 * p(1)[1] + 6) < 1e-12 && M.abs(v[0] - 4 * v[1]) < 1e-6 && K.vic(v[0], -4) && K.vic(v[1], -1)); K.t('esame: P(1) = P(2), estremi e punti notevoli', p(1).join() === '-6,0' && p(2).join() === '-6,0' && p(0).join() === '0,2' && p(3).join() === '6,2' && M.abs(K.vel(p, 1.5)[1]) < 1e-9 && K.vic(p(1.5)[1], -0.25) && M.abs(K.vel(p, T)[0]) < 1e-6 && M.abs(p(T)[0] + 7.13) < 0.005 && M.abs(T - 1.53) < 0.005); })();
/* calcolatrici su altri dati */
K.t('formule: tangente, lunghezza, curvatura', K.vic(X.fn('cu-tangente', { x: 't²', y: 't³ − t', t: '2' })[3][2], 11, 1e-5) && K.vic(X.fn('cu-lunghezza', { x: '3·cos t', y: '3·sen t', a: '0', b: '2π' })[0][2], 6 * P, 1e-5) && K.vic(X.fn('cu-grafico', { g: 'cosh x', a: '0', b: '1' })[0][2], M.sinh(1), 1e-5) && K.vic(X.fn('cu-curvatura', { x: '3·cos t', y: '2·sen t', t: '0' })[0][2], 0.75, 1e-4));
K.fine();
