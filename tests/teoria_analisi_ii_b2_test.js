/* Teoria di Analisi II, blocco 2: gli esempi scritti si ricalcolano con derivate numeriche. */
'use strict';
var K = require('./conti_analisi_ii.js'), P = K.teoria(2), t = P.t, M = Math, S = M.sin, C = M.cos, E = M.exp, vic = K.vic;
function gr(f, p) { return p.map(function (_, i) { return K.der(f, i, p); }); }
function he(f, p) { return p.map(function (_, i) { return gr(function () { var q = [].slice.call(arguments); return K.der(f, i, q); }, p); }); }
function eq(a, b, e) { return [].concat.apply([], a).every(function (x, i) { return vic(x, [].concat.apply([], b)[i], e || 1e-4); }); }
/* sviluppo: il resto diviso per d^n va a zero in ogni direzione */
function resto(f, g, p, n) { return [0.02, 0.005].map(function (d) { var m = 0; for (var i = 0; i < 24; i++) { var h = d * C(i * M.PI / 12 + 0.1), k = d * S(i * M.PI / 12 + 0.1); m = M.max(m, M.abs(f(p[0] + h, p[1] + k) - g(h, k)) / M.pow(d, n)); } return m; }); }
function buono(f, g, p, n) { var r = resto(f, g, p, n); return r[1] < 0.4 * r[0] || r[1] < 1e-8; }
function polo(f, r) { var o = []; for (var i = 0; i < 40; i++) { var q = i * M.PI / 20 + 0.03; o.push(f(r * C(q), r * S(q))); } return o; }
t('v2a-1: semiassi', [4, 16].every(function (m) { return vic(M.pow(M.sqrt(m), 2), m) && vic(4 * M.pow(M.sqrt(m) / 2, 2), m); }));
(function () { var f = function (x, y) { return x * x * y / (x * x * x * x + y * y); }; t('v2a-2: rette 0, parabola 1/2', [1, -2, 0.5].every(function (k) { return M.abs(f(1e-5, k * 1e-5)) < 1e-4; }) && vic(f(1e-3, 1e-6), 0.5)); })();
t('v2a-2: x²y/(x² + y²) ≤ ρ', polo(function (x, y) { return x * x * y / (x * x + y * y); }, 1e-3).every(function (z) { return M.abs(z) <= 1e-3; }));
t('v2a-2: log(1 + x² + 2y²)/(x² + y²)', vic(M.log(1 + 1e-6) / 1e-6, 1, 1e-5) && vic(M.log(1 + 2e-6) / 1e-6, 2, 1e-5));
t('v2a-2: x² + y² − xy ≥ (x² + y²)/2', polo(function (x, y) { return x * x + y * y - x * y - (x * x + y * y) / 2; }, 50).every(function (z) { return z >= -1e-9; }));
t('v2b-1: gradiente', eq(gr(function (x, y) { return x * x * y * y * y - 2 * x * E(y); }, [3, 0]), [-2, -6]));
t('v2b-1: gas', eq(gr(function (T, V) { return 8.314 * T / V; }, [300, 2]), [8.314 / 2, -8.314 * 300 / 4]));
(function () { var f = function (x, y) { return x * E(y); }; t('v2b-2: piano x + y', eq(gr(f, [1, 0]), [1, 1]) && f(1, 0) === 1); P.scritto('v2b-2', '1,02·e^{−0,01} = 1,00985', 1.00985); t('v2b-2: stima', vic(f(1.02, -0.01), 1.00985, 1e-5) && M.abs(1.01 - f(1.02, -0.01) - 0.00015) < 1e-5); })();
t('v2b-2: cilindro', eq(gr(function (r, h) { return M.PI * r * r * h; }, [2, 5]), [20 * M.PI, 4 * M.PI]) && vic(20 * M.PI, 62.8, 1e-3) && M.abs(0.28 * M.PI - 0.88) < 0.001);
(function () { var f = function (x, y) { return x * x * y; }, g = gr(f, [1, 2]); t('v2b-3: gradiente e direzione', eq(g, [4, 1]) && vic(K.dot(g, [0.6, 0.8]), 3.2, 1e-5) && vic(K.nor(g), M.sqrt(17), 1e-5) && M.abs(K.dot(g, [1, -4])) < 1e-6 && M.abs(M.sqrt(17) - 4.12) < 0.005); })();
t('v2b-3: tangente e piano', eq(gr(function (x, y) { return x * x * x + y * y * y; }, [1, 2]), [3, 12]) && eq(gr(function (x, y, z) { return x * y * z; }, [1, 2, 3]), [6, 3, 2]) && 6 + 6 + 6 === 18);
(function () { var H = he(function (x, y) { return x * x * y * y * y; }, [1, -1]); t('v2c-1: Hessiana', eq(H, [[-2, 6], [6, -6]], 1e-3)); t('v2c-1: curvatura lungo la diagonale', vic((H[0][0] + 2 * H[0][1] + H[1][1]) / 2, 2, 1e-3)); })();
(function () { var f = function (x, y) { return x || y ? x * y * (x * x - y * y) / (x * x + y * y) : 0; }, h = 1e-5; t('v2c-1: controesempio di Schwarz', vic((f(h, 0.1) - f(-h, 0.1)) / 2 / h, -0.1, 1e-5) && vic((f(0.1, h) - f(0.1, -h)) / 2 / h, 0.1, 1e-5)); })();
t('v2c-2: e^x log(1 + y)', buono(function (x, y) { return E(x) * M.log(1 + y); }, function (h, k) { return k + h * k - k * k / 2; }, [0, 0], 2));
t('v2c-2: y/x', buono(function (x, y) { return y / x; }, function (h, k) { return 2 - 2 * h + k + 2 * h * h - h * k; }, [1, 2], 2) && M.abs(1.9 / 1.1 - 1.72727) < 1e-5 && M.abs(1.73 - 1.9 / 1.1 - 0.003) < 3e-4 && M.abs(1.9 / 1.1 - 1.7 - 0.027) < 5e-4);
t('v2c-2: limite', vic((E(1e-3) - 1 - 1e-3) / 1e-6, 0.5, 1e-3) && vic((C(1e-3) - 1) / 1e-6, -0.5, 1e-3)); t('v2c-2: cos(x + y)', buono(function (x, y) { return C(x + y); }, function (h, k) { return 1 - h * h / 2 - h * k - k * k / 2; }, [0, 0], 2));
t('v2c-2: con ½ davanti alla mista non torna', !buono(function (x, y) { return x * y; }, function (h, k) { return h * k / 2; }, [0, 0], 2)); P.fine();
