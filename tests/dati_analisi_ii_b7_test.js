/* Analisi II, blocco 7: ogni risposta ricalcolata con derivate e integrali numerici; i teoremi si provano dai due lati. */
'use strict';
var K = require('./conti_analisi_ii.js'), X = K.dati(7), V = X.vale, D = X.dice, M = Math, S = M.sin, C = M.cos, PI = M.PI, R = M.sqrt;
function c(a, b, e) { return M.abs(a - b) < (e || 1e-6); }
function cr(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function tg(P, t, u) { return [K.vel(function (s) { return P(s, u); }, t), K.vel(function (s) { return P(t, s); }, u)]; }
function N(P, t, u) { var v = tg(P, t, u); return cr(v[0], v[1]); }
function sup(f, P, a, b, g, h, n) { return K.quad2(function (t, u) { return f.apply(null, P(t, u)) * K.nor(N(P, t, u)); }, a, b, g, h, n || 16); }
function flu(F, P, a, b, g, h, n) { return K.quad2(function (t, u) { return K.dot(F.apply(null, P(t, u)), N(P, t, u)); }, a, b, g, h, n || 16); }
function div(F, p) { return p.reduce(function (s, _, i) { return s + K.der(function () { return F.apply(null, arguments)[i]; }, i, p); }, 0); }
function rot(F) { return function (x, y, z) { var p = [x, y, z]; function d(i, j) { return K.der(function () { return F.apply(null, arguments)[i]; }, j, p); } return [d(2, 1) - d(1, 2), d(0, 2) - d(2, 0), d(1, 0) - d(0, 1)]; }; }
function L(P, F, a, b) { return K.lav(P, F, a, b === undefined ? 2 * PI : b, 200); }
function uno() { return 1; }
function sf(r, k) { k = k || [0, 0, 0]; return function (t, u) { return [k[0] + r * S(t) * C(u), k[1] + r * S(t) * S(u), k[2] + r * C(t)]; }; }
function po(g) { return function (r, t) { var x = r * C(t), y = r * S(t); return [x, y, g(x, y)]; }; }
function ci(r) { return function (u, z) { return [r * C(u), r * S(u), z]; }; }
function gf(g) { return function (x, y) { return [x, y, g(x, y)]; }; }
var G = 2 * PI, id = function (x, y, z) { return [x, y, z]; }, q = [0.4, -0.7, 0.9];
D('Φ(t, u) = (cos t, sen t, u)', 'la superficie laterale di un cilindro'); D('Nei punti in cui non si annulla', 'perpendicolare alla superficie', (function () { var P = sf(2), v = tg(P, 0.7, 1.1), n = cr(v[0], v[1]); return c(K.dot(n, v[0]), 0) && c(K.dot(n, v[1]), 0) && !c(K.nor(n), 1); })());
D('Per la superficie z = g(x, y), dσ', '√(1 + |∇g|²) dxdy', c(K.nor(N(gf(function (x, y) { return x * x * y; }), 0.5, 0.8)), R(1 + 0.64 + 0.0625))); D('S è il grafico di una funzione sopra', 'è almeno quella di D');
D('Sostituisci n con −n', 'il flusso cambia segno, l’area no'); D('In ogni punto di S il campo F è tangente', 'è zero'); D('Per scrivere il flusso uscente come', 'su tutto D, bordo compreso');
D('Una massa puntiforme sta fuori', 'zero', c(flu(function (x, y, z) { var r = K.nor([x, y, z]); return [x, y, z].map(function (s) { return -s / r / r / r; }); }, sf(1, [0, 0, 2]), 0, PI, 0, G, 24), 0, 1e-5));
D('S è un disco nel piano z = 0', 'in senso antiorario'); D('Due superfici hanno lo stesso bordo', 'sono uguali'); D('Il flusso di rot F attraverso una sfera intera', 'zero', c(flu(rot(function (x, y, z) { return [y * z * z, x * x, x * y]; }), sf(1), 0, PI, 0, G), 0, 1e-5));
D('Φ(ρ, θ) = (ρ cos θ', 'z = 3 − x² − y²'); D('Φ(t, u) = (t, u, tu)', '(−2, −1, 1)', N(function (t, u) { return [t, u, t * u]; }, 1, 2).every(function (z, i) { return c(z, [-2, -1, 1][i]); }));
D('Φ(t, u) = (t + u, t − u, tu)', '3x − y − 2z = 4', (function () { var P = function (t, u) { return [t + u, t - u, t * u]; }, n = N(P, 2, 1), p = P(2, 1); return c(n[0], 3) && c(n[1], -1) && c(n[2], -2) && c(K.dot(n, p), 4); })());
V('piano z = 2x + 2y', sup(uno, gf(function (x, y) { return 2 * x + 2 * y; }), 0, 3, 0, 2)); V('z = x² + y² con x² + y² ≤ 2', sup(uno, po(function (x, y) { return x * x + y * y; }), 0, R(2), 0, G)); V('laterale z = √(x² + y²), 0 ≤ z ≤ 3', sup(uno, function (r, t) { return [r * C(t), r * S(t), r]; }, 0, 3, 0, G));
V('La curva y = √x, 0 ≤ x ≤ 6', sup(uno, function (s, t) { return [s * s, s * C(t), s * S(t)]; }, 0, R(6), 0, G, 24)); V('L’integrale di z sulla semisfera', sup(function (x, y, z) { return z; }, sf(2), 0, PI / 2, 0, G)); V('L’integrale di x² + y² sulla superficie', sup(function (x, y) { return x * x + y * y; }, ci(2), 0, G, 0, 3)); V('L’integrale di x² sulla sfera', sup(function (x) { return x * x; }, sf(1), 0, PI, 0, G));
V('F = (x, y, 3) attraverso il disco', flu(function (x, y) { return [x, y, 3]; }, po(function () { return 1; }), 0, 2, 0, G)); V('attraverso z = x² + y², x² + y² ≤ 1', flu(id, po(function (x, y) { return x * x + y * y; }), 0, 1, 0, G)); V('laterale x² + y² = 4, 0 ≤ z ≤ 3, con normale', flu(id, ci(2), 0, G, 0, 3));
V('F = (2x, y², z) uscente', K.quad3(function (x, y, z) { return div(function (a, b, e) { return [2 * a, b * b, e]; }, [x, y, z]); }, 0, 1, 0, 1, 0, 1, 3)); V('F = (x³, y³, z³) uscente', flu(function (x, y, z) { return [x * x * x, y * y * y, z * z * z]; }, sf(1), 0, PI, 0, G)); V('F = (x + y², 3y) uscente', K.quad(function (t) { var x = 2 * C(t), y = 2 * S(t); return ((x + y * y) * C(t) + 3 * y * S(t)) * 2; }, 0, G)); V('F = (x, y, 1) attraverso la semisfera', flu(function (x, y) { return [x, y, 1]; }, sf(1), 0, PI / 2, 0, G));
function mas(k, p) { return function (x, y, z) { var d = [x - p[0], y - p[1], z - p[2]], r = K.nor(d); return d.map(function (s) { return k * s / r / r / r; }); }; }
V('uscente dal cubo |x| ≤ 1', 6 * K.quad2(function (x, y) { return mas(1, [0, 0, 0])(x, y, 1)[2]; }, -1, 1, -1, 1, 40));
D('Una massa 2m sta in', '−8πGm', c(flu(function (x, y, z) { var a = mas(-2, [1, 0, 0])(x, y, z), b = mas(-5, [0, 3, 0])(x, y, z); return a.map(function (s, i) { return s + b[i]; }); }, sf(2), 0, PI, 0, G, 60), -8 * PI, 1e-4));
V('Il lavoro di F = (−y, x, z²)', L(function (t) { return [2 * C(t), 2 * S(t), 0]; }, function (x, y, z) { return [-y, x, z * z]; }, 0)); var TR = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0]], cic = function (x, y, z) { return [z, x, y]; };
V('Il lavoro di F = (z, x, y) lungo il triangolo', [0, 1, 2].reduce(function (s, i) { return s + L(function (t) { return TR[i].map(function (a, k) { return a + (TR[i + 1][k] - a) * t; }); }, cic, 0, 1); }, 0));
V('S è il grafico di z = (9', flu(rot(function (x, y, z) { return [-y, x, x * y * z]; }), po(function (x, y) { return (9 - x * x - y * y) * M.exp(x * y); }), 0, 3, 0, G, 60), 1e-4); V('Il flusso di rot F, con F = (z, x, y)', flu(rot(cic), po(function (x, y) { return 1 - x * x - y * y; }), 0, 1, 0, G)); X.tutte();
K.t('RA e D: sfera, sferetta, gravità senza divergenza', c(sup(uno, sf(1.7), 0, PI, 0, G), 4 * PI * 2.89, 1e-5) && c(div(mas(-3, [0, 0, 0]), q), 0) && c(flu(mas(-3, [0, 0, 0]), sf(0.2), 0, PI, 0, G), -12 * PI, 1e-5));
/* esami: sulla superficie vera, non sul tappo. Il bordo si parametrizza e il lavoro si integra */
var F17 = function (x, y, z) { return [S(y), x * M.exp(z), x * z * z]; }, F23 = function (x, y, z) { return [y * y + 2 * x * z, y, -z * z + y]; };
/* raggi dall'origine (S17) e fette x = cost (S23): superficie esatta, normale controllata nel punto dato */
var S17 = function (t, u) { var d = [S(t) * C(u), S(t) * S(u), C(t)], a = 0, b = 3, i, m; for (i = 0; i < 60; i++) { m = (a + b) / 2; if (4 * m * m * d[0] * d[0] + m * m * d[1] * d[1] * M.exp(m * d[2]) + m * m * d[2] * d[2] < 1) a = m; else b = m; } return d.map(function (s) { return s * a; }); };
K.t('ex-17c3-2 sulla superficie', c(flu(rot(F17), S17, 0, PI, 0, PI, 40), -PI / 8, 1e-3) && N(S17, 0.01, 1)[2] > 0, flu(rot(F17), S17, 0, PI, 0, PI, 40));
K.t('ex-17c3-2 sul bordo', c(L(function (t) { return [C(t) / 2, 0, -S(t)]; }, F17, 0), -PI / 8));
var S23 = function (x, u) { return [x, R((7 - x * x) / (1 + x * x)) * C(u), R(7 - x * x) * S(u)]; }, s7 = R(7), S23b = function (w, u) { return S23(s7 * S(w), u); }, w1 = M.asin(2 / s7), f23 = -flu(rot(F23), S23b, -PI / 2, w1, 0, G, 40), n23 = (function () { var p = [1, 1, 2], v = N(S23, 1, M.atan2(2 / R(6), 1 / R(3))); return K.nor(S23(1, M.atan2(2 / R(6), 1 / R(3))).map(function (s, i) { return s - p[i]; })) < 1e-9 ? v[0] : NaN; })();
K.t('ex-23-4 sulla superficie', c(M.abs(f23), 3 * PI / R(5), 1e-3) && (n23 > 0 ? f23 : -f23) > 0, f23 + ' normale ' + n23);
K.t('ex-23-4 sul bordo', c(L(function (t) { return [2, R(3 / 5) * C(t), R(3) * S(t)]; }, F23, 0), 3 * PI / R(5)));
function riga(i, d, v) { var r = JSON.stringify(X.fn(i, d)).replace(/−/g, '-').match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g).map(Number); return r.some(function (w) { return M.abs(w - v) < 2e-3; }); }
K.t('formule: calcolatori', riga('su-area', { g: 'x²/2', a: '0', b: '1', c: '0', d: '2' }, R(2) + M.asinh(1)) && riga('su-rotazione', { f: '√(4 − x²)', a: '−1', b: '1' }, 8 * PI) && riga('fl-flusso', { p: 'x', q: 'y', r: 'z', g: 'x² + y²', a: '0', b: '1', c: '0', d: '1' }, -2 / 3) && riga('su-normale', { x: 'cos(t)·u', y: 'sen(t)·u', z: 't', t: '0', u: '1' }, -1));
K.fine();
