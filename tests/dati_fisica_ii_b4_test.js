/* Fisica II, blocco 4: ogni risposta ricalcolata senza le formule del sito. Con un dielettrico il campo si trova per tentativi: parte dalle cariche libere, polarizza il materiale, somma le cariche di polarizzazione e ripete finché non cambia più. */
'use strict';
var K = require('./conti_fisica_ii.js'), X = K.dati(4), D = X.dice, SI = X.si, M = Math, PI = M.PI, c = K.cost, k = c.k, e0 = c.e0;
function v(a, b, e) { return M.abs(a - b) <= (e || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-300); }
/* campo a distanza r in unità ε₀ = 1: Q(r) carica libera interna per unità di angolo solido (n = 2), di angolo (1) o di area (0); er(r) costante relativa */
function E(n, Q, er, r) { var g = M.pow(r, n), P = 0, e = 0, i; for (i = 0; i < 4000; i++) { e = (Q(r) - P * g) / g; P += ((er(r) - 1) * e - P) / (er(r) + 1); } return e; }
function dV(n, Q, er, a, b, N) { return K.quad(function (r) { return E(n, Q, er, r); }, a, b, N || 200); }
function un(x) { return function () { return x; }; }
var uno = un(1);
/* energia del campo, ε₀ = 1, per unità di angolo solido o di area */
function en(n, Q, er, a, b, N) { return K.quad(function (r) { var e = E(n, Q, er, r); return er(r) * e * e / 2 * M.pow(r, n); }, a, b, N || 200); }
/* condensatore piano: C per unità di area, dato lo strato h */
function piano(d, h, e) { return 1 / ((h ? dV(0, uno, un(e), 0, h, 20) : 0) + (h < d ? dV(0, uno, uno, h, d, 20) : 0)); }
/* rete: minimo dell'energia elettrostatica a carica totale fissa */
function minimo(f, a, b) { for (var i = 0; i < 200; i++) { var x = a + (b - a) / 3, y = b - (b - a) / 3; if (f(x) < f(y)) b = y; else a = x; } return (a + b) / 2; }

D('sta al centro di un guscio conduttore sottile collegato a terra', '−Q, sulla faccia interna', (function () { /* potenziale del guscio con carica q: k(Q + q)/b = 0 */ var q = -5; return (5 + q) / 2 === 0; })());
D('restano collegati ai poli di una batteria', 'la differenza di potenziale'); D('Raddoppi la carica di un condensatore', 'non cambia', v(2 / dV(0, un(2), uno, 0, 3), 1 / dV(0, uno, uno, 0, 3)));
D('Dimezzi la distanza fra le armature', 'raddoppia', v(piano(1, 0, 1), 2 * piano(2, 0, 1))); D('raddoppi tutti e due i raggi', 'non cambia', v(dV(1, uno, uno, 1, 3), dV(1, uno, uno, 2, 6), 1e-4));
D('vengono collegati in serie e poi a una batteria', 'la carica'); D('La capacità equivalente di due condensatori in serie', 'minore della più piccola', [[1, 5], [3, 3], [2, 9]].every(function (z) { return 1 / (1 / z[0] + 1 / z[1]) < M.min(z[0], z[1]); }));
D('Raddoppi la distanza fra le armature. L’energia', 'raddoppia, a spese di chi tira', v(en(0, uno, uno, 0, 2), 2 * en(0, uno, uno, 0, 1))); D('il campo elettrico raddoppia. La densità', 'diventa quattro volte più grande', v(en(0, un(2), uno, 0, 1), 4 * en(0, uno, uno, 0, 1)));
D('tenendo collegata la batteria. Il campo', 'resta uguale', (function () { var C = piano(1, 1, 4); return v(E(0, un(C), un(4), 0.5), 1) && v(C, 4); })());
D('polarizzato in modo uniforme', 'solo sulle superfici'); D('Il flusso di D', 'alla carica libera interna', (function () { var e = E(2, uno, un(3), 2); return v(3 * e * 4, 1); })());
D('Al confine fra due dielettrici diversi', 'la parte tangente di E e quella normale di D');
D('Il potenziale della sfera è', 'kQ(1/a − 1/b)', v(dV(2, un(5), uno, 2, 7, 2000), 5 * (1 / 2 - 1 / 7), 1e-4));
SI('Due armature di area 100 cm²', e0 * 0.01 * piano(1e-3, 0, 1) * 1e12); SI('Un cavo coassiale vuoto', e0 * 2 * PI * 2 / dV(1, uno, uno, 1, 4, 2000) * 1e12);
D('La capacità di un condensatore sferico vuoto', '4πε₀ab/(b − a)', v(1 / dV(2, uno, uno, 2, 5, 2000), 10 / 3, 1e-4));
(function () { /* serie 3 e 6: a 12 V le cariche si spostano finché l'energia, tolto il lavoro della batteria, è minima */ var V1 = minimo(function (x) { return 3 * x * x / 2 + 6 * (12 - x) * (12 - x) / 2; }, 0, 12); SI('Ai capi di quello', V1); SI('uno da 6,0 μF sono in serie', 3 * V1 / 12); })();
SI('Un condensatore da 10 μF', K.quad(function (q) { return q / 1e-5; }, 0, 1e-3) * 1000); D('viene collegato in parallelo a uno uguale', 'la metà', (function () { var U = function (q) { return q * q / 2 + (1 - q) * (1 - q) / 2; }, q = minimo(U, 0, 1); return v(U(q), 0.25); })());
D('carico e isolato ha energia U', 'U/ε_r', v(en(0, uno, un(4), 0, 1), en(0, uno, uno, 0, 1) / 4)); D('spessa metà della distanza. La capacità diventa', '1,5 volte quella iniziale', v(piano(2, 1, 3), 1.5 * piano(2, 0, 1)));
D('Le armature di un condensatore piano hanno ±6,0', '4,0 μC/m²', v(2 * E(0, un(6), un(3), 1), 4)); D('P = (0, 0, bz)', '−b', (function () { var b = 3, f = function (z) { return b * z; }; return v(-(f(1.01) - f(0.99)) / 0.02, -b); })());
D('è immersa in un liquido isolante', 'kQ/(ε_rR)', (function () { var s = dV(2, uno, un(4), 1, 5, 2000) + dV(2, uno, un(4), 5, 50, 4000) + 1 / 4 / 50; return v(s, 1 / 4, 1e-3); })());
D('Passando dal vuoto al dielettrico', 'D resta σ, E diventa σ/(ε₀ε_r)', v(E(0, un(2), un(5), 1), 0.4) && v(E(0, un(2), uno, 1), 2)); SI('Una linea di campo passa dal vuoto', (function () { /* confine: la carica di polarizzazione s aggiunge ∓s/2 ai campi normali */ var n = M.cos(PI / 6), s = 0, i, m; for (i = 0; i < 500; i++) { m = n + s; s += (-(3 - 1) * m - s) / 4; } return M.atan(M.sin(PI / 6) / (n + s)) * 180 / PI; })());
X.tutte();

/* domande aperte */
(function () { var C = 2, V = 3, R = 0.7, t, dt = 1e-4, q = 0, J = 0, L = 0, i; for (t = 0; t < 30; t += dt) { i = (V - q / C) / R; q += i * dt; J += R * i * i * dt; L += V * i * dt; } K.t('D1: metà del lavoro nei fili', v(J, L / 2, 1e-3) && v(L, C * V * V, 1e-3)); })();
(function () { var h = 1e-4, d = 2, U = function (x) { return en(0, uno, uno, 0, x, 20); }, W = function (x) { return piano(x, 0, 1) / 2; }; K.t('D2: forza Q²/2ε₀A, a carica e a tensione fissa', v((U(d + h) - U(d - h)) / 2 / h, 0.5) && v(-(W(d + h) - W(d - h)) / 2 / h, piano(d, 0, 1) * piano(d, 0, 1) / 2, 1e-4)); })();

/* prove vere */
(function () { var a = 1.3, A = 2, e = 3, Q = function (r) { return A * M.min(r, a); }, er = function (r) { return r < a ? e : 1; }, P = function (r) { return (e - 1) * E(1, Q, er, r); }, h = 1e-4;
 K.t('ex-160608-1: E', v(E(1, Q, er, 0.4), A / e) && v(E(1, Q, er, 1.2), A / e) && v(E(1, Q, er, 2), A * a / 2)); K.t('ex-160608-1: P, σ e ρ', v(P(0.8), A * (e - 1) / e) && v(-((0.8 + h) * P(0.8 + h) - (0.8 - h) * P(0.8 - h)) / 2 / h / 0.8, -A * (e - 1) / (e * 0.8), 1e-4)); })();
(function () { /* k = 1: l'energia per steradiante con ε₀ = 1 è U/4π · 4π = U */ var a = 1, b = 2, f = 3, Q = 2, dentro = en(2, un(Q), uno, a, b, 2000), fuori = K.quad(function (s) { return Q * Q / 2; }, 0, 1 / f); K.t('ex-170217-1: energia', v(dentro + fuori, Q * Q / 2 * (1 / a - 1 / b + 1 / f), 1e-4)); K.t('ex-170217-1: dissipata', v(dentro, Q * Q / 2 * (1 / a - 1 / b), 1e-4)); })();
(function () { var d = 1.4, V = 3, Ca = piano(d, 0, 1), Cb = piano(3 * d, 0, 1), C = Ca + Cb, C2 = 2 * piano(2 * d, 0, 1), Q = C * V, q = minimo(function (x) { return x * x / 2 * 2 * d + (Q - x) * (Q - x) / 2 * 2 * d; }, 0, Q), U = Q * Q / 2 / C, U2 = q * q * d + (Q - q) * (Q - q) * d;
 K.t('ex-190223-1: cariche', v(Q, 4 * V / 3 / d) && v(Ca * V, V / d) && v(Cb * V, V / 3 / d)); K.t('ex-190223-1: ΔU', v((C2 - C) * V * V / 2, -V * V / 6 / d) && v(U2 - U, 2 * V * V / 9 / d, 1e-4)); })();
(function () { var d = 2, V = 5, e = 4; [0.3, 1, 1.7].forEach(function (h) { var q = piano(d, h, e) * V, z = h + e * (d - h); K.t('ex-190607-2: h = ' + h, v(E(0, un(q), un(e), 0.1), V / z) && v(q, e * V / z) && v((e - 1) * E(0, un(q), un(e), 0.1), (e - 1) * V / z)); }); var C = piano(d, 1, e), C0 = piano(d, 0, 1); K.t('ex-190607-2: U e lavoro', v(C * V * V / 2, e * V * V / (1 + e) / d) && v(K.quad(un(V), C0 * V, C * V), V * V / d * (e - 1) / (e + 1)) && v(C * V * V - V * V * (C - C0), V * V / d)); })();
(function () { var d = 1, h = 1.8, e = 2.5, S = 3, Q = 4, l = function (z) { return z < d ? 0 : z < h ? Q / S : z < h + d ? Q / S * (h + d - z) / d : 0; }, er = function (z) { return z > h && z < h + d ? e : 1; }, P = function (z) { return (e - 1) * E(0, l, er, z); }, a = -P(h + 1e-9) * S, b = P(h + d - 1e-9) * S, w = K.quad(function (z) { return -(P(z + 1e-5) - P(z - 1e-5)) / 2e-5 * S; }, h + 1e-4, h + d - 1e-4, 100);
 K.t('ex-200107-3: campo', v(E(0, l, er, 1.4), Q / S) && v(E(0, l, er, 2.3), Q * 0.5 / S / e)); K.t('ex-200107-3: polarizzazione', v(a, -Q * (1 - 1 / e)) && M.abs(b) < 1e-7 && v(w, Q * (1 - 1 / e), 1e-3)); })();
(function () { var a = 1, b = 1.6, al = 4, Q = 3, er = function (r) { return al / r / r; }, P = function (r) { return (er(r) - 1) * E(2, un(Q), er, r); }, h = 1e-4, w = K.quad(function (r) { return -((r + h) * (r + h) * P(r + h) - (r - h) * (r - h) * P(r - h)) / 2 / h; }, a, b, 200);
 K.t('ex-230217-1: E costante', v(E(2, un(Q), er, 1.1), Q / al) && v(E(2, un(Q), er, 1.5), Q / al)); K.t('ex-230217-1: cariche', v(-a * a * P(a), -Q * (1 - a * a / al)) && v(b * b * P(b), Q * (1 - b * b / al)) && v(w, Q * (b * b - a * a) / al, 1e-4)); K.t('ex-230217-1: capacità', v(Q / dV(2, un(Q), er, a, b), al / (b - a))); })();

/* esempi della teoria */
K.t('es. e4a-1', v(k * 5e-8 / 1 , 450, 5e-3) && v(k * 5e-9 * dV(2, uno, uno, 0.1, 0.2, 2000), 225, 5e-3));
K.t('es. e4a-2', (function () { var C = e0 * 0.04 * piano(5e-4, 0, 1); return v(C, 7.1e-10, 5e-3) && v(9 * C, 6.4e-9, 6e-3) && v(9 / 5e-4, 1.8e4); })());
K.t('es. e4a-3', v(e0 * 2 * PI * 10 / dV(1, uno, uno, 0.5, 2.5, 2000), 3.5e-10, 0.015) && v(0.1 / k, 1.1e-11, 0.015));
K.t('es. e4b-1', (function () { var x = minimo(function (u) { return 3 * u * u + 1.5 * (12 - u) * (12 - u); }, 0, 12); return v(x, 4) && v(6 * x, 24) && v(2 * (12 - x), 16); })());
K.t('es. e4b-2', (function () { var F = function (V, C) { return C * V * V / 2; }, m = K.quad(function (x) { var C = 1e-10 / x; return C * 4e4 / 2 / x; }, 1, 2, 2000), q = K.quad(function (x) { return 4e-16 / 2 / 1e-10; }, 1, 2); return v(m, 1e-6, 1e-3) && v(q, 2e-6) && v(F(200, 1e-10), 2e-6); })());
K.t('es. e4c-1', (function () { var C = e0 * 0.02 * piano(3e-3, 2e-3, 5), q = C * 300 / 0.02 / e0; return v(e0 * 0.02 / 3e-3, 5.9e-11, 5e-3) && v(C, 1.26e-10, 5e-3) && v(q, 2.14e5, 5e-3) && v(E(0, un(q), un(5), 1), 4.29e4, 5e-3); })());
K.t('es. e4c-2', (function () { var e = E(0, un(8.85e-6 / e0), un(4), 1); return v(e, 2.5e5, 5e-3) && v(3 * e * e0, 6.6e-6, 8e-3); })());
K.t('es. e4c-3', (function () { var er = function (r) { return r < 2 ? 4 : 1; }; return v(E(2, uno, er, 1), 0.25) && v(E(2, uno, er, 3), 1 / 9) && v(3 * E(2, uno, er, 1.999) * 1.999 * 1.999, 0.75); })());
K.t('es. e4c-4', v(M.hypot(141.42, 28.28), 144, 5e-3) && v(M.atan(5) * 180 / PI, 79, 5e-3) && v(E(0, un(141.42), un(5), 1), 28.28, 1e-3));

/* formulario con altri numeri */
function r(id, d, i, x) { var q = X.fn(id, d)[i][2]; K.t('.' + id, v(+q, x, 2e-3), q + ' / ' + x); }
r('cd-terra', { Q: '-3', a: '4', b: '9' }, 0, -k * 3e-9 * dV(2, uno, uno, 0.04, 0.09, 2000)); r('cd-piano', { A: '250', d: '0.4', u: '6' }, 0, e0 * 0.025 / 4e-4 * 1e12); r('cd-piano', { A: '250', d: '0.4', u: '6' }, 1, 6 * e0 * 0.025 / 4e-4 * 1e9);
r('cd-curvi', { a: '2', b: '7', L: '3' }, 0, e0 * 2 * PI * 3 / dV(1, uno, uno, 2, 7, 2000) * 1e12); r('cd-curvi', { a: '2', b: '7', L: '3' }, 1, e0 * 4 * PI / dV(2, uno, uno, 0.002, 0.007, 2000) * 1e12);
r('cd-serie', { a: '4', b: '12', u: '8' }, 0, 3); r('cd-serie', { a: '4', b: '12', u: '8' }, 1, 16); r('cd-serie', { a: '4', b: '12', u: '8' }, 2, 6); r('cd-energia', { C: '4', u: '50' }, 0, 5); r('cd-energia', { C: '4', u: '50' }, 1, 200);
r('di-condensatore', { A: '80', d: '3', h: '1.2', e: '4' }, 0, e0 * 0.008 * piano(3e-3, 1.2e-3, 4) * 1e12); r('di-condensatore', { A: '80', d: '3', h: '1.2', e: '4' }, 1, 3 * piano(3, 1.2, 4)); r('di-pol', { s: '-10', e: '2.5' }, 0, 6);
var DD = { Q: '-6', r: '20', e: '3' }; r('di-D', DD, 0, -6 / (4 * PI * 0.04)); r('di-D', DD, 1, -k * 6e-9 * E(2, uno, un(3), 0.2)); r('di-D', DD, 2, -2 * 6 / 4 / PI * E(2, uno, un(3), 0.2)); r('di-bordo', { t: '30', a: '3', b: '1' }, 0, M.atan(1 / M.sqrt(3) / 3) * 180 / PI);
K.fine();
