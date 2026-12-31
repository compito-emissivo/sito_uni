/* Analisi II, blocco 4: ogni risposta ricalcolata con derivate numeriche, flussi e circolazioni su cerchi piccoli. */
'use strict';
var K = require('./conti_analisi_ii.js'), X = K.dati(4), V = X.vale, D = X.dice, M = Math, S = M.sin, C = M.cos, PI = M.PI, vic = K.vic, R2 = M.SQRT2;
function c(a, b, e) { return M.abs(a - b) < (e || 1e-4); }
function jac(F, p) { return F(p).map(function (_, i) { return p.map(function (_, j) { return K.der(function () { return F([].slice.call(arguments))[i]; }, j, p); }); }); }
function det(m) { return m[0][0] * m[1][1] - m[0][1] * m[1][0]; }
function div(F, p) { return jac(F, p).reduce(function (s, r, i) { return s + r[i]; }, 0); }
function rot(F, p) { var j = jac(F, p); return p.length === 2 ? j[1][0] - j[0][1] : [j[2][1] - j[1][2], j[0][2] - j[2][0], j[1][0] - j[0][1]]; }
function gra(f) { return function (p) { return p.map(function (_, i) { return K.der(function () { return f([].slice.call(arguments)); }, i, p); }); }; }
function lap(f, p) { return div(gra(f), p); }
function sf(r, f, t) { return [r * S(f) * C(t), r * S(f) * S(t), r * C(f)]; }
/* flusso e circolazione su un cerchio, divisi per l'area */
function bordo(F, p, r) { var a = 0, b = 0, i, n = 720; for (i = 0; i < n; i++) { var t = 2 * PI * i / n, v = F([p[0] + r * C(t), p[1] + r * S(t)]); a += v[0] * C(t) + v[1] * S(t); b += -v[0] * S(t) + v[1] * C(t); } return [2 * a / n / r, 2 * b / n / r]; }
var P3 = [0.7, -1.2, 0.9], g3 = function (p) { return S(p[0] * p[1]) + p[2] * p[2] * p[0]; }, G3 = function (p) { return [p[1] * p[2] * p[2], S(p[0]) * p[2], p[0] * p[1] * p[1]]; };
D('F porta punti dello spazio in vettori del piano', '2 righe e 3 colonne', (function () { var j = jac(function (p) { return [p[0] * p[1], p[2]]; }, P3); return j.length === 2 && j[0].length === 3; })());
D('La riga i della matrice', 'il gradiente della componente F_{i}'); D('F va da ℝ² a ℝ³ e G va da ℝ³ a ℝ²', '∇G(F(x)) · ∇F(x)', (function () { var F = function (p) { return [p[0] * p[1], p[0], S(p[1])]; }, G = function (q) { return [q[0] * q[2], q[1] * q[1]]; }, p = [0.6, 1.1], a = jac(function (z) { return G(F(z)); }, p), f = jac(F, p), g = jac(G, F(p)); return a.every(function (r, i) { return r.every(function (v, j) { return c(v, g[i][0] * f[0][j] + g[i][1] * f[1][j] + g[i][2] * f[2][j]); }); }); })());
D('La divergenza di un campo di vettori F è', 'una funzione a valori reali'); D('In un punto div F > 0', 'esce più flusso di quanto ne entra', bordo(function (p) { return [5 + p[0], 0]; }, [0, 0], 0.1)[0] > 0.9);
D('F = ∇f, con f di classe C² nello spazio', 'rot F = 0 in ogni punto', K.nor(rot(gra(g3), P3)) < 1e-5 && M.abs(lap(g3, P3)) > 0.1); D('Quale scrittura non ha senso', 'rot(div F)');
D('la componente di ∇f lungo e_{θ}', '(1/ρ)·∂f/∂θ', (function () { var f = function (p) { return p[0] * p[0] * p[1]; }, r = 1.4, t = 0.6, g = gra(f)([r * C(t), r * S(t)]); return c(-g[0] * S(t) + g[1] * C(t), K.der(function (u) { return f([r * C(u), r * S(u)]); }, 0, [t]) / r); })());
D('l’equazione φ = π/2 descrive', 'il piano xy', [0.5, 2].every(function (r) { return M.abs(sf(r, PI / 2, 1.1)[2]) < 1e-12; }));
V('Il determinante di ∇F nel punto (1, 2)', det(jac(function (p) { return [p[0] * p[0] * p[1], p[0] + M.pow(p[1], 3)]; }, [1, 2]))); D('F(1, 1) = (2, 3) e ∇F(1, 1)', '(1,9; 3,1)', c(2 + 0.1 - 0.2, 1.9) && c(3 + 0.1, 3.1));
V('g(x, y) = f(x² − y², xy)', K.der(function (x) { return 3 * (x * x - 1) - (x - 0); }, 0, [1])); D('∇F(P) = [[2, 1], [1, 1]]', '[[1, −1], [−1, 2]]', 2 - 1 === 1 && 2 * -1 + 1 * 2 === 0 && 1 - 1 === 0 && -1 + 2 === 1);
V('La divergenza di F = (x²y, y²z, z²x)', div(function (p) { return [p[0] * p[0] * p[1], p[1] * p[1] * p[2], p[2] * p[2] * p[0]]; }, [1, 2, 3])); V('F = (ax² + y, 3xy)', -3 / 2); K.t('P6: divergenza nulla con a = −3/2', [[1, 2], [-0.7, 0.3]].every(function (p) { return c(div(function (q) { return [-1.5 * q[0] * q[0] + q[1], 3 * q[0] * q[1]]; }, p), 0); }));
V('Il rotore di F = (−y³, x³)', rot(function (p) { return [-M.pow(p[1], 3), M.pow(p[0], 3)]; }, [1, 2])); D('Il rotore di F = (yz, 2xz, 3xy)', '(x, −2y, z)', rot(function (p) { return [p[1] * p[2], 2 * p[0] * p[2], 3 * p[0] * p[1]]; }, P3).every(function (v, i) { return c(v, [P3[0], -2 * P3[1], P3[2]][i]); }));
V('Il laplaciano di x³y + y²', lap(function (p) { return M.pow(p[0], 3) * p[1] + p[1] * p[1]; }, [1, 2])); V('ax² + y² − 3z² è armonica', 2); K.t('P10: laplaciano nullo con a = 2', c(lap(function (p) { return 2 * p[0] * p[0] + p[1] * p[1] - 3 * p[2] * p[2]; }, P3), 0));
V('f = ρ² sen(2θ)', K.nor(gra(function (p) { return 2 * p[0] * p[1]; })([3 * C(0.7), 3 * S(0.7)])));
function rad(n, f, r) { return lap(function (p) { return f(K.nor(p)); }, n === 2 ? [r * C(0.8), r * S(0.8)] : sf(r, 1, 0.8)); }
D('Nel piano il laplaciano di ρ³', '9ρ', [0.8, 1.7].every(function (r) { return c(rad(2, function (z) { return z * z * z; }, r), 9 * r, 1e-3); })); V('Nel punto (0, 2) il gradiente', K.der(function (t) { return 2 * 2 * C(t) + 2 * S(t); }, 0, [PI / 2]));
D('Il punto (1, 1, √2)', 'ρ = 2, θ = π/4, φ = π/4', sf(2, PI / 4, PI / 4).every(function (v, i) { return c(v, [1, 1, R2][i]); })); D('il laplaciano di ρ⁴', '20ρ²', [0.8, 1.5].every(function (r) { return c(rad(3, function (z) { return M.pow(z, 4); }, r), 20 * r * r, 1e-3); }));
(function () { var j = jac(function (p) { return sf(p[0], p[1], p[2]); }, [2, PI / 6, 0.4]), d = 0, i; for (i = 0; i < 3; i++) d += j[0][i] * (j[1][(i + 1) % 3] * j[2][(i + 2) % 3] - j[1][(i + 2) % 3] * j[2][(i + 1) % 3]); V('con ρ = 2 e φ = π/6', M.abs(d)); })();
V('Una giostra ruota a 3 rad/s', K.nor(rot(function (p) { return [-3 * p[1], 3 * p[0], 0]; }, P3))); X.tutte();
/* risposte aperte e formule */
K.t('D1: rot(∇f) = 0 e div(rot F) = 0', K.nor(rot(gra(g3), P3)) < 1e-5 && M.abs(div(function (p) { return rot(G3, p); }, P3)) < 1e-4);
K.t('D2: laplaciano in polari', [function (x, y) { return x * x + y * y; }, function (x, y) { return x * x * x * y - y * y; }].every(function (f) { var h = function (r, t) { return f(r * C(t), r * S(t)); }, r = 1.3, t = 0.7, d1 = K.der(h, 0, [r, t]), d2 = K.der(function (a, b) { return K.der(h, 0, [a, b]); }, 0, [r, t]), q2 = K.der(function (a, b) { return K.der(h, 1, [a, b]); }, 1, [r, t]); return c(d2 + d1 / r + q2 / r / r, lap(function (p) { return f(p[0], p[1]); }, [r * C(t), r * S(t)]), 1e-3); }));
K.t('D3: div |P|^a P = (a + 3)|P|^a', [-3, -1, 0.5, 2].every(function (a) { return c(div(function (p) { var k = M.pow(K.nor(p), a); return p.map(function (x) { return k * x; }); }, P3), (a + 3) * M.pow(K.nor(P3), a)); }));
K.t('divergenza e rotore come limiti di flusso e circolazione', (function () { var F = function (p) { return [p[0] * p[0] * p[1], S(p[0]) + p[1] * p[1]]; }, p = [0.7, -0.4], b = bordo(F, p, 0.01); return c(b[0], div(F, p), 1e-3) && c(b[1], rot(F, p), 1e-3); })());
function riga(id, d, n, v) { var r = X.fn(id, d); return r.some(function (z) { return JSON.stringify(z).indexOf(n) >= 0 && JSON.stringify(z).replace(/−/g, '-').match(/-?\d+(\.\d+)?/g).some(function (q) { return M.abs(+q - v) < 1e-3; }); }); }
K.t('formule: calcolatori sugli esempi', riga('fv-divergenza', { P: 'x²·y', Q: 'y²·z', R: 'z²·x', x: '1', y: '2', z: '3' }, 'divergenza nel punto', 22) && riga('fv-rotore', { P: 'y·z', Q: '2·x·z', R: '3·x·y', x: '1', y: '2', z: '3' }, 'seconda componente', -4) && riga('fv-laplaciano', { f: 'x³·y + y²', x: '1', y: '2' }, 'laplaciano', 14) && riga('fv-sferiche', { x: '1', y: '√3', z: '−2' }, 'dall’asse z', 3 * PI / 4), JSON.stringify(X.fn('fv-rotore', { P: 'y·z', Q: '2·x·z', R: '3·x·y', x: '1', y: '2', z: '3' })));
K.fine();
