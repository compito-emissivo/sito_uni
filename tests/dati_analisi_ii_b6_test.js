/* Analisi II, blocco 6: ogni risposta ricalcolata integrando il campo lungo curve scelte qui, senza usare il potenziale della soluzione. */
'use strict';
var K = require('./conti_analisi_ii.js'), X = K.dati(6), V = X.vale, D = X.dice, M = Math, S = M.sin, C = M.cos, PI = M.PI;
function c(a, b, e) { return M.abs(a - b) < (e || 1e-6); }
function st(P, Q, k) { return function (t) { return P.map(function (p, i) { return p + (Q[i] - p) * t + (k || 0.6) * (i % 2 ? 1 : -1) * S(PI * t); }); }; }
function L(P, F, a, b) { return K.lav(P, F, a || 0, b === undefined ? 1 : b, 400); }
function gr(f) { return function () { var p = [].slice.call(arguments); return p.map(function (_, i) { return K.der(f, i, p); }); }; }
function rt(F, p) { return K.der(function (x, y) { return F(x, y)[1]; }, 0, p) - K.der(function (x, y) { return F(x, y)[0]; }, 1, p); }
function inc(F, p) { return p.every(function (_, i) { return p.every(function (_, j) { return c(K.der(function () { return F.apply(null, arguments)[i]; }, j, p), K.der(function () { return F.apply(null, arguments)[j]; }, i, p), 1e-5); }); }); }
function vor(x, y) { var q = x * x + y * y; return [-y / q, x / q]; }
function cer(r, h, n) { return function (t) { return [(h || 0) + r * C(2 * PI * (n || 1) * t), r * S(2 * PI * (n || 1) * t)]; }; }
var P0 = [[0.4, 0.7], [-1.1, 0.3], [0.9, -1.4]];
D('Il lavoro di F è zero su ogni curva chiusa', 'dipende solo da A e da B'); D('Due potenziali dello stesso campo', 'una costante');
D('Se F = ∇V, il lavoro di F lungo', 'V(B) − V(A)', (function () { var f = function (x, y) { return S(x) * y * y; }; return c(L(st([0, 1], [1, 2]), gr(f)), f(1, 2) - f(0, 1)); })());
D('rot F = 0 in tutto D. Questa', 'necessaria, ma non sempre sufficiente, per avere un potenziale'); D('non è conservativo?', '(−y, x)', c(rt(function (x, y) { return [-y, x]; }, P0[0]), 2) && c(rt(function (x, y) { return [2 * x * y, x * x]; }, P0[0]), 0));
D('Integri ∂V/∂x = F₁', 'una funzione della sola y'); D('Su quale di questi domini', 'il piano senza la semiretta y = 0, x ≤ 0'); D('su tutto lo spazio tranne un punto', 'ha un potenziale');
D('x² + y² = 1 e x² + y² = 9', 'sono uguali', c(L(cer(1), vor), L(cer(3), vor)));
V('F = (2x, 3) lungo', L(st([0, 1], [2, 5]), function (x) { return [2 * x, 3]; })); V('F = (y, 0) va da', L(function (t) { return [t, t]; }, function (x, y) { return [y, 0]; }) - L(function (t) { return [t, t * t]; }, function (x, y) { return [y, 0]; }));
V('V(x, y, z) = x²y + z³', L(st([1, 0, 1], [2, 3, -1]), function (x, y, z) { return [2 * x * y, x * x, 3 * z * z]; })); V('F = (−2x, −4y)', L(st([1, 1], [0, 0]), function (x, y) { return [-2 * x, -4 * y]; }));
V('F = (3x²y + ay²', 2); K.t('a = 2 e solo quello', [2, 4, 1, -2].every(function (a) { return P0.every(function (p) { return inc(function (x, y) { return [3 * x * x * y + a * y * y, x * x * x + 4 * x * y]; }, p); }) === (a === 2); }));
V('F = (2xy + z, x² + bz', 3); K.t('b = 3 e solo quello', [3, 1, 0, -3].every(function (b) { return inc(function (x, y, z) { return [2 * x * y + z, x * x + b * z, x + 3 * y]; }, [0.4, 0.7, -0.6]) === (b === 3); }));
function pot(p, giusta, F, n) { D(p, giusta, X.b && P0.every(function (q) { q = n === 3 ? q.concat(0.8) : q; var v = ['x', 'y', 'z'].slice(0, n || 2), a = gr(K.fz(giusta, v)).apply(null, q), b = F.apply(null, q); return a.every(function (z, i) { return c(z, b[i], 1e-5); }); })); }
pot('F = (2xy + 3, x² − 2y)', 'x²y + 3x − y²', function (x, y) { return [2 * x * y + 3, x * x - 2 * y]; }); pot('F = (yz, xz + 1', 'xyz + y + z²', function (x, y, z) { return [y * z, x * z + 1, x * y + 2 * z]; }, 3);
V('F = (y cos(xy) + 1', L(st([0, 0], [1, PI / 2]), function (x, y) { return [y * C(x * y) + 1, x * C(x * y)]; })); V('F = (2xy², 2x²y + eʸ)', L(function (t) { return [1 + t, t * t]; }, function (x, y) { return [2 * x * y * y, 2 * x * x * y + M.exp(y)]; }));
V('x² + y² = 25', L(cer(5, 0, 2), vor)); V('(x − 3)² + y² = 1', L(cer(1, 3), vor)); D('F = (x, y)/(x² + y²) sul piano', 'ha potenziale (1/2)·log(x² + y²)', c(L(cer(1.3, 0.4), function (x, y) { var q = x * x + y * y; return [x / q, y / q]; }), 0) && P0.every(function (p) { var q = p[0] * p[0] + p[1] * p[1]; return c(gr(function (x, y) { return M.log(x * x + y * y) / 2; })(p[0], p[1])[1], p[1] / q); }));
V('in senso orario, vale', L(function (t) { return [C(1.5 * PI * t), -S(1.5 * PI * t)]; }, vor)); V('F = (2x − y, x + 2y)', L(cer(1), function (x, y) { return [2 * x - y, x + 2 * y]; }));
V('x²/16 + y²/9 = 1', L(function (t) { return [4 * C(2 * PI * t), -3 * S(2 * PI * t)]; }, function (x, y) { return vor(x, y).map(function (z) { return 3 * z / 2 / PI; }); })); X.tutte();
K.t('D2: rotore zero, un giro 2π, arctan(y/x)', P0.every(function (p) { return c(rt(vor, p), 0); }) && c(L(cer(1), vor), 2 * PI) && c(gr(function (x, y) { return M.atan(y / x); })(0.8, 0.5)[0], vor(0.8, 0.5)[0]));
K.t('D3: forza centrale −k/r²', c(L(st([1, 0.5, 0.2], [2, 2, 1]), function (x, y, z) { var r = M.hypot(x, y, z); return [x, y, z].map(function (u) { return -3 * u / r / r / r; }); }), 3 / 3 - 3 / M.hypot(1, 0.5, 0.2)));
[[1, -4], [0, -22 / 5]].forEach(function (q) { var a = q[0], F = function (x, y) { var e = M.exp(a * x * y); return [e * (x * y + y * y + 1), e * (x * x + x * y + 1), 1]; }; K.t('ex-18a3-4 con α = ' + a, c(K.lav(function (t) { return [M.pow(C(t), 3), S(t), C(t)]; }, F, 0, PI, 400), q[1]), q[1]); });
K.t('ex-18a3-4: rotore', [1, 0, 2].every(function (a) { return P0.every(function (p) { return c(-rt(function (x, y) { var e = M.exp(a * x * y); return [e * (x * y + y * y + 1), e * (x * x + x * y + 1)]; }, p), (a - 1) * (p[0] - p[1]) * M.exp(a * p[0] * p[1]), 1e-5); }); }));
function riga(id, d, v) { var s; try { s = JSON.stringify(X.fn(id, d)); } catch (e) { return e.message.indexOf('rotore') > 0 && v === null; } var r = s.replace(/−/g, '-').match(/-?\d+(?:\.\d+)?/g).map(Number); return v !== null && r.some(function (w) { return M.abs(w - v) < 2e-3; }); }
K.t('formule: calcolatori', riga('cp-costruzione', { f: 'cos(x)', h: '2y', x: '1', y: '3' }, S(1) + 9) && riga('cp-costruzione', { f: '−y', h: 'x', x: '1', y: '1' }, null) && riga('cp-differenza', { f: 'x·y + y', x0: '1', y0: '1', x1: '3', y1: '−2' }, -10));
K.fine();
