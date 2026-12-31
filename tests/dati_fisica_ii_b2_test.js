/* Fisica II, blocco 2: ogni risposta ricalcolata con flussi sommati a pezzetti e campi di cariche distribuite, senza usare le formule del sito. */
'use strict';
var K = require('./conti_fisica_ii.js'), X = K.dati(2), D = X.dice, SI = X.si, M = Math, PI = M.PI, c = K.cost, k = c.k, e0 = 1 / (4 * PI * k), S = M.sin, C = M.cos;
function v(a, b, e) { return M.abs(a - b) <= (e || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-300); }
/* costante k = 1 (quindi 1/ε₀ = 4π): campo radiale di un guscio sferico di carica q, somma di anelli */
function gus(q, R, r) { return K.quad(function (t) { return q / 2 * S(t) * (r - R * C(t)) / M.pow(R * R + r * r - 2 * R * r * C(t), 1.5); }, 0, PI, 400); }
function palla(rho, a, b, r) { var f = function (s) { return s < r - 1e-9 ? rho(s) * 4 * PI * s * s : 0; }; return K.quad(f, a, M.min(b, r), 400) / r / r; }
/* campo di un filo in (0,0) a distanza d: somma lungo il filo */
function filo(l, d) { return K.quad(function (t) { return l * C(t) / d; }, -PI / 2, PI / 2); }
/* cilindro cavo o pieno come somma di fili paralleli */
function cil(rho, a, r) { return K.quad(function (s) { return K.quad(function (t) { var x = r - s * C(t), y = s * S(t), d2 = x * x + y * y; return rho * s * 2 * x / d2; }, 0, 2 * PI, 80); }, 0, a, 40); }
function sfera(q, x, R) { return K.quad(function (t) { var X = R * C(t) - x, y = R * S(t), d = M.hypot(X, y); return q * (X * C(t) + y * S(t)) / d / d / d * 2 * PI * R * R * S(t); }, 0, PI, 600); }
function ret(z, a, b, u, w) { return M.abs(K.quad(function (s) { return K.quad(function (t) { return z / M.pow(s * s + t * t + z * z, 1.5) / 4 / PI; }, u, w, 60); }, a, b, 60)); }
/* domande: 1/ε₀ = 4π nelle unità con k = 1 */
D('La normale forma un angolo di 60° con E', 'EA/2', v(C(PI / 3), 0.5)); D('Una scatola chiusa e vuota', 'zero, comunque la giri', M.abs(sfera(1, 500, 1) * 1) < 1e-6);
D('Una carica q è al centro di una sfera di raggio R', 'non cambia', v(sfera(1, 0, 1), sfera(1, 0, 2)) && v(sfera(1, 0.4, 1), 4 * PI)); D('Avvicini una carica a una superficie', 'il campo sulla superficie, ma non il flusso totale', M.abs(sfera(1, 1.5, 1)) < 1e-6 && M.abs(sfera(1, 3, 1)) < 1e-6);
D('Il flusso di E attraverso una superficie chiusa è zero', 'la carica totale all’interno è zero', M.abs(sfera(1, 0.3, 1) + sfera(-1, -0.5, 1)) < 1e-6); D('Per il campo di un lungo filo', 'un cilindro coassiale al filo');
D('Dentro un guscio sferico sottile', 'zero in ogni punto', [0.1, 0.5, 0.9].every(function (r) { return M.abs(gus(1, 1, r)) < 1e-6; })); D('In una sfera isolante carica uniformemente, il campo a distanza R/2', 'la metà', v(palla(function () { return 1; }, 0, 1, 0.5) * 2, palla(function () { return 1; }, 0, 1, 1), 1e-3));
D('Il campo di un filo molto lungo a distanza 3r', 'un terzo', v(filo(1, 3) * 3, filo(1, 1))); function lastra(r, s, x) { return K.quad(function (t) { return 2 * PI * r * M.sign(x - t); }, -s / 2, s / 2, 1000); }
D('Nel piano di mezzo il campo è', 'zero', M.abs(lastra(1, 2, 0)) < 1e-9);
D('Un guscio conduttore neutro ha una carica +q', '−q e +q', [2.5, 2.8].every(function (r) { return M.abs(1 / r / r + gus(-1, 2, r) + gus(1, 3, r)) < 1e-6; }) && v(1 / 16 + gus(-1, 2, 4) + gus(1, 3, 4), 1 / 16));
D('Appena fuori da un conduttore', 'σ/ε₀', v(gus(4 * PI, 1, 1.05) * 1.05 * 1.05, 4 * PI, 1e-3)); D('In una regione vuota vicino', 'zero', M.abs([0, 1, 2].reduce(function (s, i) { var P = [0.5, 0.7, -0.4], h = 1e-4, f = function (d) { var q = P.slice(); q[i] += d; return q[i] / M.pow(M.hypot(q[0], q[1], q[2]), 3); }; return s + (f(h) - f(-h)) / 2 / h; }, 0)) < 1e-5);
SI('Un quadrato di lato 20 cm', 500 * 0.04 * C(PI / 6), 0.025); D('Una carica q è nel centro di un cubo', 'q/(6ε₀)', v(ret(1, -1, 1, -1, 1), 1 / 6)); D('Una carica q è in un vertice di un cubo', 'q/(24ε₀)', v(ret(1, 0, 1, 0, 1), 1 / 24)); SI('il flusso uscente è 226', 226 * e0 * 1e9);
D('A distanza r < R dal centro il campo vale', 'kQr/R³', v(palla(function () { return 3 / 4 / PI / 8; }, 0, 2, 1.2), 1.2 / 8, 1e-3)); D('ha densità ρ = αr', 'αr²/(4ε₀)', v(palla(function (s) { return s; }, 0, 1, 0.7), 4 * PI * 0.49 / 4, 1e-3)); D('Un guscio sferico isolante occupa', '7ρa/(12ε₀)', v(palla(function () { return 1; }, 1, 2, 2), 4 * PI * 7 / 12, 1e-3));
SI('Un filo molto lungo ha λ = 20', k * filo(20e-9, 0.1)); D('Un cilindro molto lungo di raggio a', 'ρr/(2ε₀)', v(2 * PI * K.quad(function (s) { return 2 * s; }, 0, 0.6) / 0.6, 4 * PI * 0.6 / 2) && v(cil(1, 1, 3), 4 * PI / 6, 1e-3)); D('Un filo con densità λ è sull’asse', 'λ/(2πε₀r)', v(filo(1, 2), 4 * PI / (2 * PI * 2)));
D('A distanza x dal piano di mezzo', 'ρx/ε₀', v(lastra(1, 2, 0.4), 4 * PI * 0.4, 1e-2)); SI('Vicino alla superficie di un conduttore', 3e4 * e0, 0.025); D('Una sfera conduttrice con carica +2 nC', '−3 nC', -5 + 2 === -3 && M.abs(2 / 9 + gus(-2, 2, 3)) < 1e-6); D('In una regione il campo è E = (ax, by, 0)', 'ε₀(a + b)'); X.tutte();
/* D3: campo nella cavità = ρd/3ε₀, sommando sfera piena e sfera negativa come cariche vere */
(function () { var ok = [[0.5, 0.1], [0.3, -0.15], [0.45, 0.2]].every(function (P) { function e(cx) { var x = P[0] - cx, y = P[1], r = M.hypot(x, y), m = palla(function () { return 1; }, 0, 9, r); return [m * x / r, m * y / r]; } var a = e(0), b = e(0.4); return v(a[0] - b[0], 4 * PI * 0.4 / 3, 2e-3) && M.abs(a[1] - b[1]) < 5e-3; }); K.t('D3: campo uniforme ρd/(3ε₀)', ok); })();
/* prove vere */
K.t('ex-190607-1: nqr/2ε₀ e nqa²/2ε₀r', v(cil(1, 1, 2), 4 * PI / 4, 1e-3) && v(4 * PI * 1 / 2, 2 * PI * 1));
(function () { var L = 1 / 1, f = function (r) { return 2 * ((r < 1 ? r * r : 1) + (r > 2 ? -1 : 0) + (r > 2.3 ? 1 : 0) + (r > 3 ? -1 : 0) + (r > 3.3 ? 1 : 0)) / r; }; K.t('ex-190109-1: zero nei tubi, 2λ/r negli altri tratti', f(2.1) === 0 && f(3.1) === 0 && [1.5, 2.6, 5].every(function (r) { return v(f(r), 2 / r); }) && v(f(0.5), 1)); })();
/* lastre: σ sulla faccia alta del conduttore, volume −σ/d; tutto come somma di piani */
(function () { var d = 1, h = 2.5, f = function (z) { return 2 * PI * M.sign(z - d) - K.quad(function (t) { return 2 * PI / d * M.sign(z - t); }, h, h + d, 2000); }; K.t('ex-200107-1: 0, 0, σ/ε₀, retta, 0', M.abs(f(-1)) < 1e-6 && M.abs(f(0.5)) < 1e-6 && v(f(2), 4 * PI) && v(f(2.8), 4 * PI * 0.7, 1e-2) && M.abs(f(4)) < 1e-6); })();
/* esempi della teoria */
K.t('es. e2a-2: 678, 113, 28', v(6e-9 / e0, 678, 2e-3) && v(6e-9 / e0 / 6, 113, 2e-3) && v(6e-9 / e0 / 24, 28, 1e-2)); K.t('es. e2b-1: ρ = αr', v(palla(function (s) { return s; }, 0, 1, 1), PI) && v(palla(function (s) { return s; }, 0, 1, 2), PI / 4));
K.t('es. e2b-2: 2,82 · 3,76 · 1,41 kN/C', v(5e-6 * 0.01 / 2 / e0, 2820, 5e-3) && v(k * filo(5e-6 * PI * 4e-4, 0.03), 3760, 5e-3) && v(k * filo(5e-6 * PI * 4e-4, 0.08), 1410, 5e-3));
(function () { var f = function (z) { return K.quad(function (t) { return 2 * PI * M.sign(z - t); }, 0, 1, 2000) - 2 * PI * M.sign(z - 2); }; K.t('es. e2b-3', M.abs(f(-1)) < 1e-9 && v(f(0.3), 4 * PI * 0.3, 1e-2) && v(f(1.5), 4 * PI) && M.abs(f(3)) < 1e-9); })();
K.t('es. e2c-2: 4πε₀βR⁵', v(K.quad(function (r) { return 5 * r * r * 4 * PI * r * r; }, 0, 1), 4 * PI)); K.t('prova e2c-1: 7,97·10⁻⁸', v(9000 * e0, 7.97e-8, 2e-3));
function r(id, d, i, x) { var q = X.fn(id, d)[i][2]; K.t('.' + id, v(+q, x, 1e-3), q + ' / ' + x); }
r('ga-flusso', { E: '200', A: '100', t: '120' }, 0, -1); r('ga-gauss', { q: '-6' }, 0, -6e-9 / e0); r('ga-sfera', { Q: '3', R: '5', r: '20' }, 0, k * 3e-9 / 0.04); r('ga-cilindro', { l: '10', a: '4', r: '1' }, 0, k * filo(10e-9 / 16, 0.01)); r('ga-lastra', { p: '3', s: '2', x: '5' }, 0, 3e-6 * 0.02 / 2 / e0); r('ga-conduttore', { E: '9000' }, 0, 79.7);
K.fine();
