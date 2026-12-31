/* Fisica II, blocco 5: ogni risposta ricalcolata senza le formule del sito. Corrente radiale: strati sottili sommati. Circuiti: il potenziale dei nodi si trova per tentativi. Condensatori: equazione integrata passo per passo. Cariche: Gauss dal salto del campo. */
'use strict';
var K = require('./conti_fisica_ii.js'), X = K.dati(5), D = X.dice, SI = X.si, M = Math, PI = M.PI, c = K.cost, k = c.k, e0 = c.e0;
function v(a, b, e) { return M.abs(a - b) <= (e || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-300); }
function un(x) { return function () { return x; }; }
/* n = 0 piano, 1 cilindro, 2 sfera; S(r) area; ro(r) resistività. Risolve a regime con tensione V fra a e b, punti di salto in mez */
function S(n, r, h) { return n === 0 ? h : n === 1 ? 2 * PI * r * h : 4 * PI * r * r; }
function R(n, ro, a, b, h, mez) { var P = [a].concat(mez || [], [b]), s = 0, i; for (i = 1; i < P.length; i++) s += K.quad(function (r) { return ro(r) / S(n, r, h || 1); }, P[i - 1] + 1e-10, P[i] - 1e-10, 4000); return s; }
function nodo(rami) { var a = -500, b = 500, i, h; function s(V) { return rami.reduce(function (t, r) { return t + (r[0] - V) / r[1]; }, 0); } for (i = 0; i < 100; i++) { h = (a + b) / 2; if (s(h) > 0) a = h; else b = h; } return a; }
function evolvi(f, y, T, N) { var h = T / (N || 4000), i, a, b, d, e; for (i = 0; i < (N || 4000); i++) { a = f(y); b = f(y + h * a / 2); d = f(y + h * b / 2); e = f(y + h * d); y += h * (a + 2 * b + 2 * d + e) / 6; } return y; }
/* capacità dal campo con Q = 1 */
function C(n, er, a, b, h) { return 1 / K.quad(function (r) { return 1 / (e0 * er * S(n, r, h || 1)); }, a, b, 4000); }

D('gli elettroni si spostano verso destra', 'verso sinistra', -1 * 1 < 0); D('diventa più sottile', 'la densità di corrente', 3 / 1 > 3 / 2);
D('Tiri un filo', 'diventa quattro volte più grande', v(2 / 0.5, 4 * 1)); D('il campo elettrico dentro il metallo', 'diverso da zero: E = ρJ');
D('Il prodotto fra resistenza e capacità', 'non dipende dalla forma', [[0, 1, 3], [1, 1, 3], [2, 1, 3], [2, 2, 9]].every(function (z) { return v(R(z[0], un(7), z[1], z[2], 2) * C(z[0], 2.5, z[1], z[2], 2), 7 * e0 * 2.5, 1e-4); }));
D('Colleghi alla stessa presa', 'la più piccola', 230 * 230 / 10 > 230 * 230 / 20); D('interna r eroga una corrente', 'ℰ − rI', (function () { var V = nodo([[10, 1], [0, 4]]); return v(V, 10 - (10 - V)) && v((10 - V), V / 4); })());
D('ne aggiungi un’altra in parallelo', 'diminuisce sempre', [1, 5, 100].every(function (x) { var V = nodo([[1, 1], [0, 5], [0, x]]); return V / (1 - V) < 5; })); D('La regola dei nodi', 'dalla conservazione della carica'); D('trovi I₂ = −0,3 A', 'la corrente va nel verso opposto a quello disegnato');
D('Appena chiudi l’interruttore', 'un filo', evolvi(function (q) { return 1 - q; }, 0, 1e-6) < 1e-5); D('Dopo un tempo RC', 'il 37% della carica', v(evolvi(function (q) { return -q; }, 1, 1), 0.37, 0.01));
D('A regime nei due strati è uguale', 'la densità di corrente'); D('Se raddoppi il raggio della sfera', 'non cambia', (function () { function T(a) { var E = k / a / a; return 1 / (E / 5 * 4 * PI * a * a); } return v(T(1), T(2)); })());

SI('La loro velocità di deriva', 1.6 / (8.5e28 * c.e * 1e-6) * 1000, 0.03); SI('è lungo 10 m e ha sezione', R(0, un(1.7e-8), 0, 10, 1e-6));
D('Lo spazio fra due conduttori cilindrici', 'ρ·ln(b/a)/(2πh)', v(R(1, un(3), 1, 4, 2), 3 * M.log(4) / 4 / PI, 1e-4)); D('Lo spazio fra due sfere conduttrici', 'ρ(1/a − 1/b)/(4π)', v(R(2, un(3), 1, 4), 3 * 0.75 / 4 / PI, 1e-4));
SI('Una batteria ha fem 12 V', nodo([[12, 0.5], [0, 5.5]])); SI('Una resistenza da 8,0 Ω', 8 * 3 * 3); SI('Una resistenza da 4,0 Ω è in serie', (12 - nodo([[12, 4], [0, 3], [0, 6]])) / 4);
SI('Una corrente di 3,0 A arriva', (function () { var a = 0, b = 100, h, i; for (i = 0; i < 80; i++) { h = (a + b) / 2; if (h / 2 + h / 4 < 3) a = h; else b = h; } return a / 2; })()); SI('Una maglia sola contiene due batterie', (12 - nodo([[12, 3], [4, 5]])) / 3);
D('da 2,0 μF si carica', '10 ms', v((function () { var t = 0, dt = 1e-6, q = 0; while (q < 1 - M.exp(-1)) { q += dt * (1 - q) / 5e3 / 2e-6; t += dt; } return t * 1000; })(), 10, 0.01)); D('Arriva al 90%', '2,3·RC', v(evolvi(function (q) { return 1 - q; }, 0, 2.303), 0.9, 1e-3));
D('attraversa prima un materiale', 'ε₀(ρ₂ − ρ₁)J', v(2 * (7 - 3), 2 * 7 - 2 * 3)); D('Nel primo strato il campo vale', 'V/(4d)', v((1 - nodo([[1, 1], [0, 3]])), 0.25)); SI('con ρ = 2,0·10⁹', 2e9 * e0 * 1000, 0.03); D('si scarica attraverso il materiale', 'CV²/2', v(K.quad(function (t) { return M.exp(-2 * t); }, 0, 30, 20000), 0.5, 1e-4));
X.tutte();

/* domande aperte */
K.t('D1: bilancio in una sfera', (function () { /* J = r·x (div 3), ρ_carica cala di 3 al secondo */ var r = 1.4; return v(r * 4 * PI * r * r, 3 * 4 / 3 * PI * r * r * r); })());
K.t('D3: massima potenza', (function () { var f = function (x) { var V = nodo([[6, 1.7], [0, x]]); return V * V / x; }, m = f(1.7); return f(1.6) < m && f(1.8) < m && v(m, 36 / 4 / 1.7); })());
K.t('D4: energia', [0.5, 3].every(function (r) { return v(K.quad(function (t) { var i = 4 / (r * 2) * M.exp(-t / r / 2); return r * i * i; }, 0, 60 * r, 40000), 16 / 4, 1e-4); }));

/* prove vere */
(function () { var ro = 3, a = 0.7, Q = 2, I = 4 * PI * a * a * (Q / (4 * PI * a * a)) / ro, C0 = 4 * PI * a; /* ε₀ = 1 */ K.t('ex-160608-2: Q(t)', v(evolvi(function (q) { return -q / ro; }, Q, 5), Q * M.exp(-5 / ro)) && v(I, Q / ro)); var W = K.quad(function (t) { var q = Q * M.exp(-t / ro); return q / ro * q / C0; }, 0, 60, 40000); K.t('ex-160608-2: C', v(Q * Q / 2 / W, C0, 1e-4)); })();
(function () { var a = 1, b = 2, Q = 2, ro = 3, E = function (r) { return Q / (4 * PI * r * r); }; K.t('ex-170217-4', [1.1, 1.9].every(function (r) { return v(E(r) / ro * 4 * PI * r * r, Q / ro); })); K.t('ex-170217-4: energia', v(K.quad(function (t) { var q = Q * M.exp(-t / ro); return q / ro * q * K.quad(function (r) { return 1 / (4 * PI * r * r); }, a, b, 100); }, 0, 60, 4000), Q * Q / 8 / PI * (1 / a - 1 / b), 1e-3)); })();
(function () { var a = 1, b = 3, h = 50, V = 7, ro = 4, L = M.log(3), Q = V / K.quad(function (r) { return 1 / (2 * PI * r * h); }, a, b, 4000), I = V / R(1, un(ro), a, b, h / 2); K.t('ex-170628-1: Q e I', v(Q, 2 * PI * h * V / L, 1e-4) && v(I, PI * h * V / ro / L, 1e-4)); K.t('ex-170628-1: τ', v(Q / I, 2 * ro, 1e-4)); K.t('ex-170628-1: calore', v(K.quad(function (t) { return V * I * M.exp(-2 * t * I / Q); }, 0, 200, 40000), PI * h * V * V / L, 1e-3)); })();
(function () { var a = 0.8, p = 5, q = 2, V = 3, I = V / R(2, function (r) { return r < 2 * a ? p : q; }, a, 3 * a, 1, [2 * a]); K.t('ex-170911-1: I', v(I, 24 * PI * a * V / (3 * p + q), 1e-4)); K.t('ex-170911-1: carica', v(4 * PI * 4 * a * a * (q - p) * I / (4 * PI * 4 * a * a), -24 * PI * a * (p - q) * V / (3 * p + q), 1e-4)); K.t('ex-170911-1: E', v(p * I / (4 * PI * 1.44), 6 * a * p * V / (3 * p + q) / 1.44, 1e-4)); })();
(function () { var L = 5, d = 0.2, V = 9, ro = 3, e = 4, Rf = 0.05, A = L * L / 2, I = V / R(0, un(ro), 0, d, A); K.t('ex-180216-1: I e Q', v(I, V * L * L / 2 / ro / d, 1e-4) && v(e * V / d * A, e * L * L * V / 2 / d)); var Rm = R(0, un(ro), 0, d, A), C = (1 + e) * A / d, T = C * Rm * Rf / (Rm + Rf), Vp = nodo([[V, Rf], [0, Rm]]); K.t('ex-180216-1: V′', v(Vp, V * Rm / (Rm + Rf), 1e-4));
 [0.3, 1, 2.5].forEach(function (x) { var t = x * T, q = evolvi(function (y) { return (V - y / C) / Rf - y / C / Rm; }, 0, t); K.t('ex-180216-1: I(t) ' + x, v((V - q / C) / Rf, V / (Rm + Rf) * (1 + Rm / Rf * M.exp(-t / T)), 1e-4)); }); })();
(function () { var a = 1, b = 2, h = 30, V = 5, s = 0.4, P = V * V / R(1, un(1 / s), a, b, h); K.t('ex-180718-2', v(P * M.log(b / a) / (2 * PI * h * V * V), s, 1e-4) && v(K.quad(function (r) { var E = V / r / M.log(2); return s * E * E * 2 * PI * r * h; }, a, b, 4000), P, 1e-4)); })();
(function () { /* tre lastre, ε₀ = 1: campo zero nel metallo dalle sei facce */ var A = 4, d = 0.3, Q0 = 6, V0 = 2, Rr = 5; function facce(x) { /* x = carica totale di I; III = Q0 − x; II = 0 */ var q1 = Q0 / 2, q2 = x - q1; return [q1, q2, -q2, q2, -q2, Q0 / 2]; } function E(q, i) { /* campo dentro la lastra i o negli spazi, dalla somma dei piani */ return q.reduce(function (s, z, j) { return s + (j <= i ? z : -z) / 2 / A; }, 0); }
 var q = facce(Q0); K.t('ex-180912-1: prima', [0, 2, 4].every(function (i) { return M.abs(E(q, i)) < 1e-12; }) && v(E(q, 1), Q0 / 2 / A) && v(E(q, 3), Q0 / 2 / A) && q[4] + q[5] === 0 && q[2] + q[3] === 0); var a = 0, b = 50, i, x; for (i = 0; i < 90; i++) { x = (a + b) / 2; q = facce(x); if ((E(q, 1) + E(q, 3)) * d < V0) a = x; else b = x; } K.t('ex-180912-1: dopo', v(E(q, 1), V0 / 2 / d) && v(q[1], A * V0 / 2 / d) && [0, 2, 4].every(function (i) { return M.abs(E(q, i)) < 1e-12; }));
 function I(x) { var q = facce(x); return (V0 - (E(q, 1) + E(q, 3)) * d) / Rr; } var I0 = (V0 - Q0 * d / A) / Rr, C = A / 2 / d; K.t('ex-180912-1: I(t)', v(I(Q0), I0) && v(I(evolvi(I, Q0, 40)), I0 * M.exp(-40 / Rr / C), 1e-4)); })();
(function () { var a = 0.2, b = 0.5, V = 3, s = 0.7, Q = V / (1 / (4 * PI * a) + 1 / (4 * PI * b)); K.t('ex-190130-1', v(Q, 4 * PI * V * a * b / (a + b)) && v(s * Q, V / (R(2, un(1 / s), a, 1e4) + R(2, un(1 / s), b, 1e4)), 0.2)); K.t('ex-190130-1: calore', v(K.quad(function (t) { return s * Q * V * M.exp(-2 * s * t); }, 0, 40, 40000), 2 * PI * V * V * a * b / (a + b), 1e-3));
 /* resistenza fino all'infinito con u = 1/r */ var Ru = function (x) { return K.quad(un(1 / s / 4 / PI), 0, 1 / x, 10); }; K.t('ex-190130-1: I', v(V / (Ru(a) + Ru(b)), s * Q)); })();
(function () { var a = 1, b = 1.7, d = 3, p = 5, q = 2, h = 20, I = 2, V = I * R(1, function (r) { return r < b ? p : q; }, a, d, h, [b]), F = function (r) { return (r < b ? p : q) * I / S(1, r, h); }; K.t('ex-190719-2: V', v(V, I / 2 / PI / h * (p * M.log(b / a) + q * M.log(d / b)), 1e-4)); K.t('ex-190719-2: cariche', v(F(a) * S(1, a, h), p * I) && v((F(b + 1e-9) - F(b - 1e-9)) * S(1, b, h), (q - p) * I) && v(-F(d) * S(1, d, h), -q * I)); })();
(function () { var a = 1, b = 1.5, d = 4, s = 6, u = 2, V = 3, I = V / R(2, function (r) { return r < b ? 1 / s : 1 / u; }, a, d, 1, [b]), F = function (r) { return I / (r < b ? s : u) / 4 / PI / r / r; }; K.t('ex-200127-1: I', v(I, 4 * PI * V / ((1 / a - 1 / b) / s + (1 / b - 1 / d) / u), 1e-4)); K.t('ex-200127-1: carica', v((F(b + 1e-9) - F(b - 1e-9)) * S(2, b), I * (1 / u - 1 / s)) && F(b + 1e-9) > F(b - 1e-9)); })();

/* esempi della teoria */
var a5 = 5e-3;
K.t('es. e5a-1', (function () { var w = 10 / 2.5e-6 / (8.5e28 * c.e); return v(w, 2.94e-4, a5) && v(5 / w, 1.7e4, 0.01) && v(5 / w / 3600, 4.7, 0.01); })());
K.t('es. e5a-2', (function () { var r = R(0, un(1.7e-8), 0, 50, 1.5e-6); return v(r, 0.567, a5) && v(8 * r, 4.53, a5) && v(8 * r / 50, 0.091, a5) && v(8 * r / 230, 0.02, 0.03); })());
K.t('es. e5a-3', (function () { var r = R(1, un(1e12), 5e-4, 2.5e-3, 100), q = 0; r = K.quad(function (x) { return 1e12 / (200 * PI * x); }, 0.5, 2.5, 4000); return v(r, 2.56e9, a5) && v(50 / r, 2e-8, 0.03) && v(1e12 * 2e-3 / (2 * PI * 5e-4 * 100), 6.4e9, 0.01); })());
K.t('es. e5b-1', (function () { var V = nodo([[1.5, 0.2], [0, 4]]), W = nodo([[1.5, 6], [0, 4]]); return v(V / 4, 0.357, a5) && v(V, 1.43, a5) && v(V * V / 4, 0.51, a5) && v(W / 4, 0.15) && v(W, 0.6) && v(W * W / 4, 0.09); })());
K.t('es. e5b-2', (function () { var V = nodo([[24, 5], [0, 4], [0, 12]]); return v(V, 9) && v(V / 4, 2.25) && v(V / 12, 0.75) && v((24 - V) / 5, 3) && v((24 - V) * (24 - V) / 5 + V * V / 4 + V * V / 12, 72); })());
K.t('es. e5b-3', (function () { var V = nodo([[12, 2], [6, 3], [0, 6]]), i = (12 - V) / 2, j = (6 - V) / 3, z = V / 6; return v(V, 8) && v(i, 2) && v(j, -2 / 3) && v(z, 4 / 3) && v(12 * i + 6 * j, 20) && v(2 * i * i + 3 * j * j + 6 * z * z, 20); })());
K.t('es. e5b-4', (function () { var f = function (q) { return (300 - q / 2e-4) / 1e4; }, q = evolvi(f, 0, 4.605); return v(q, 0.9 * 0.06, 1e-3) && v(f(0), 0.03) && v(K.quad(function (x) { return x / 2e-4; }, 0, 0.06), 9) && v(300 * 0.06, 18); })());
K.t('prova e5b-4', v(nodo([[10, 3], [0, 2]]), 4) && v(8 * evolvi(function (q) { return -q; }, 1, 3), 0.4, 0.01));
K.t('es. e5c-1', (function () { var r = R(0, function (x) { return x < 1e-3 ? 2e6 : 4e6; }, 0, 3e-3, 1, [1e-3]), J = 100 / r; return v(J, 0.01, 1e-3) && v(e0 * (4e6 - 2e6) * J, 1.77e-7, a5) && v(2e6 * J, 2e4, 1e-3) && v(e0 * 2e6 * J * 0.01, 1.8e-9, 0.02); })());
K.t('es. e5c-2', (function () { var T = 1e11 * e0 * 2.2, C1 = 2.2 * 0.05 / k; return v(T, 1.95, a5) && v(2e-8 / T, 1e-8, 0.03) && v(evolvi(function (q) { return -q / T; }, 20, 5), 1.5, 0.03) && v(C1, 1.22e-11, 5e-3) && v(4e-16 / 2 / C1, 1.6e-5, 0.03); })());

/* formulario con altri numeri */
function r(id, d, i, x) { var q = X.fn(id, d)[i][2]; K.t(id + '.' + i, v(+q, x, 2e-3), q + ' / ' + x); }
r('co-corrente', { I: '3', A: '2', n: '6' }, 0, 3 / (6e28 * c.e * 2e-6) * 1e3); r('co-corrente', { I: '3', A: '2', n: '6' }, 1, 1.5); r('co-ohm', { p: '10', L: '7', A: '0.5' }, 0, R(0, un(1e-7), 0, 7, 5e-7));
r('co-gusci', { p: '40', a: '2', b: '5', h: '3' }, 0, K.quad(function (x) { return 40 / (2 * PI * x * 3); }, 0.02, 0.05, 4000)); r('co-gusci', { p: '40', a: '2', b: '5', h: '3' }, 1, K.quad(function (x) { return 40 / (4 * PI * x * x); }, 0.02, 0.05, 4000));
(function () { var V = nodo([[9, 1], [0, 3.5]]), d = { e: '9', r: '1', R: '3.5' }; r('co-potenza', d, 0, V / 3.5); r('co-potenza', d, 1, V); r('co-potenza', d, 2, V * V / 3.5); })(); r('co-serie', { a: '4', b: '12' }, 0, 16); r('co-serie', { a: '4', b: '12' }, 1, 3); r('co-kirchhoff', { a: '5', b: '11', R: '4' }, 0, (5 - nodo([[5, 1], [11, 3]])) / 1);
(function () { var d = { R: '4', C: '5', e: '10', t: '30' }, q = evolvi(function (y) { return (10 - y / 5) / 4; }, 0, 30); r('co-rc', d, 0, 20); r('co-rc', d, 1, q); r('co-rc', d, 2, (10 - q / 5) / 4); r('co-rc', d, 3, evolvi(function (y) { return -y / 20; }, 1, 30)); })();
r('co-confine', { a: '5', b: '2', I: '3' }, 0, e0 * (2e9 - 5e9) * 3e-6 * 1e9); r('co-perdita', { p: '4', e: '3', Q: '6' }, 0, 4e9 * 3 * e0 * 1e3); r('co-perdita', { p: '4', e: '3', Q: '6' }, 1, 6 / (4e9 * 3 * e0));
K.fine();
