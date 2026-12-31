/* Fisica II, blocco 8: ogni risposta ricalcolata senza le formule del sito. I flussi si sommano e si derivano numericamente, barrette e circuiti si integrano passo passo (Runge–Kutta), le energie si ricavano sommando il campo o bilanciando i lavori. */
'use strict';
var K = require('./conti_fisica_ii.js'), X = K.dati(8), D = X.dice, SI = X.si, M = Math, PI = M.PI, U = 4e-7 * PI, L3 = M.log(3);
function v(a, b, t) { return M.abs(a - b) <= (t || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-300); }
function der(f, t, h) { return (f(t + h) - f(t - h)) / 2 / h; }
function rk(f, y, T, N) { var h = T / N, i; function s(a, b, k) { return a.map(function (z, j) { return z + k * b[j]; }); } for (i = 0; i < N; i++) { var a = f(y, i * h), b = f(s(y, a, h / 2), (i + 0.5) * h), c = f(s(y, b, h / 2), (i + 0.5) * h), d = f(s(y, c, h), (i + 1) * h); y = y.map(function (z, j) { return z + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j]); }); } return y; }
function x3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
/* flusso (1 A) di un filo in un rettangolo alto h fra le distanze b e c */
function filo(h, b, c) { return K.quad(function (x) { return 2e-7 / x * h; }, b, c, 4000); }
function sol(n) { return K.quad(function (a) { return U * n / 2 * M.cos(a); }, -PI / 2, PI / 2, 400); }
/* circuito LI' = V − RI */
function rl(V, R, L, I0, T) { return rk(function (y) { return [(V - R * y[0]) / L, R * y[0] * y[0]]; }, [I0, 0], T, 4000); }
/* barretta libera: [v, x, calore] */
function moto(B, l, m, R, v0, T) { return rk(function (y) { var I = B * l * y[0] / R; return [-B * l * I / m, y[0], R * I * I]; }, [v0, 0, 0], T, 6000); }
/* campo indotto a distanza r, dB/dt = f(s) entro R */
function ind(f, R, r) { return -K.quad(function (s) { return f(s) * 2 * PI * s; }, 0, M.min(r, R), 400) / (2 * PI * r); }
function un(c) { return function () { return c; }; }

D('flusso magnetico molto grande, che non cambia', 'zero', der(un(1e6), 0, 1) === 0);
D('Una spira rigida si sposta senza ruotare', 'nulla', der(function (x) { return K.quad(un(3), x, x + 2, 10); }, 1, 0.1) < 1e-9);
/* anello con corrente J (positiva: campo verso +z) e magnete puntiforme sotto, momento +z: flusso esterno cresce, J ha segno opposto; dipoli opposti si respingono */
D('Avvicini il polo nord di una calamita', 'viene respinto', (function () { var J = -1, E = function (z) { return -2 * 1 * J / z / z / z; }; return -der(E, 1, 1e-3) > 0; })());
D('Un campo uscente dal foglio attraversa una spira e sta diminuendo', 'in senso antiorario', -der(function (t) { return 5 - t; }, 0, 0.1) > 0);
D('In un punto fuori dal solenoide', 'c’è, e cala come 1/r', v(ind(un(3), 1, 4) / ind(un(3), 1, 2), 0.5) && ind(un(3), 1, 4) !== 0);
D('L’energia dissipata nella resistenza viene', 'dal lavoro di chi tira', (function () { var B = 0.7, l = 0.4, w = 3, R = 2, I = B * l * w / R; return v(B * I * l * w, R * I * I); })());
function cond(Q0, C, R, B, l, m, T, N) { return rk(function (s) { var I = (s[0] / C - B * l * s[1]) / R; return [-I, B * l * I / m]; }, [Q0, 0], T, N || 8000); }
D('Un condensatore carico si scarica attraverso', 'la barretta va a velocità costante e il condensatore ha ancora carica', (function () { var y = cond(1, 0.5, 0.9, 0.6, 0.5, 0.05, 10); return y[0] > 0.1 && v(y[0] / 0.5, 0.3 * y[1]); })());
D('Una spira ruota in un campo uniforme. La fem è massima', 'nullo', (function () { var b = 0, k = 0, i, e; for (i = 0; i < 180; i++) { e = M.abs(der(M.cos, i * PI / 180, 1e-4)); if (e > b) { b = e; k = i; } } return k === 90; })());
D('fatto di lamierini isolati', 'ridurre le correnti parassite', (function () { function P(w) { return K.quad(function (x) { return x * x; }, -w / 2, w / 2, 200); } return v(10 * P(0.1), P(1) / 100, 1e-4); })());
D('Il secondo ha il doppio delle spire', 'quattro volte più grande', v(sol(200) * 200, 4 * sol(100) * 100));
/* reciprocità con la formula di Neumann, due spire coassiali di raggi diversi */
function neu(a, b, z) { return K.quad(function (t) { return U / 2 * a * b * M.cos(t) / M.sqrt(a * a + b * b + z * z - 2 * a * b * M.cos(t)); }, 0, 2 * PI, 2000); }
D('calcolato mettendo corrente nella piccola', 'uguale', v(neu(0.01, 1, 0), neu(1, 0.01, 0)) && v(neu(0.01, 1, 0), U / 2 * PI * 1e-4, 1e-3));
D('Appena chiudi l’interruttore', 'tutta sulla bobina', v(6e-3 * rl(12, 4, 6e-3, 0, 1e-8)[0] / 1e-8, 12, 1e-4));
D('Una spira chiusa senza resistenza', 'resta zero', (function () { var L = 0.2, y = rk(function (s, t) { return [-(3 * M.cos(t) + 0 * s[0]) / L]; }, [0], 1.3, 2000); return M.abs(L * y[0] + 3 * M.sin(1.3)) < 1e-9; })());
D('Raddoppi la corrente in una bobina', 'diventa quattro volte più grande', v(K.quad(function (i) { return i; }, 0, 2, 100), 4 * K.quad(function (i) { return i; }, 0, 1, 100)));

SI('Una bobina di 100 spire', M.abs(der(function (t) { return 100 * 20e-4 * 0.5 * t; }, 1, 0.1)));
SI('La giri di 180°', 1e3 * K.quad(function (a) { return 50 * 10e-4 * 0.2 * M.sin(a) / 5; }, 0, PI, 400));
SI('A 5,0 cm dall’asse il campo elettrico indotto', 1e3 * -ind(un(2), 0.1, 0.05));
SI('Una barretta di 50 cm va a 4,0 m/s', K.quad(un(4 * 0.3), 0, 0.5, 10));
SI('chiude un circuito di resistenza 2,0', 1e3 * (0.6 * 0.6 / 2) / 4);
SI('Una barretta di 20 g e lunga', moto(0.4, 0.5, 0.02, 0.5, 1, 8)[1]);
SI('Una bobina di 200 spire e area 50', der(function (t) { return 200 * 0.1 * 50e-4 * M.sin(100 * PI * t); }, 0, 1e-6));
SI('Un solenoide lungo 20 cm ha 400 spire', 1e3 * sol(2000) * 400 * 5e-4);
SI('In una bobina da 50 mH la corrente scende', 0.05 * 2 / 1e-3);
SI('Un solenoide ha 1000 spire al metro', 1e6 * sol(1000) * 50 * 2e-4, 0.04);
SI('Una bobina da 20 mH con resistenza', (function () { var a = 0, b = 0.02, i, c; for (i = 0; i < 40; i++) { c = (a + b) / 2; if (rl(10, 10, 0.02, 0, c)[0] < 0.632) a = c; else b = c; } return a * 1e3; })());
SI('Dopo 3,0 ms dalla chiusura', rl(12, 4, 6e-3, 0, 3e-3)[0]);
SI('Una bobina da 50 mH è percorsa da 4,0 A', rl(0, 3, 0.05, 4, 1)[1]);
SI('In un litro d’aria', 1e-3 * K.quad(function (b) { return b / U; }, 0, 1, 100) * 1e-3);
X.tutte();

/* domande aperte */
K.t('D1: continuo sul bordo', v(ind(un(3), 0.4, 0.4 - 1e-9), ind(un(3), 0.4, 0.4 + 1e-9)) && v(ind(un(3), 0.4, 0.4), -0.6) && v(ind(un(3), 0.4, 1), -0.24));
K.t('D2: spazio e calore', (function () { var B = 0.7, l = 0.4, m = 0.3, R = 0.5, T = m * R / (B * B * l * l), y = moto(B, l, m, R, 3, 25 * T); return v(y[1], 3 * T) && v(y[2], m * 9 / 2) && v(moto(B, l, m, R, 3, T)[0], 3 / M.E); })());
K.t('D3: accensione e calore allo spegnimento', v(rl(5, 2, 0.6, 0, 0.3)[0], 2.5 * (1 - 1 / M.E)) && v(rl(0, 2, 0.6, 4, 8)[1], 0.6 * 8));
K.t('D4: cavo coassiale, energia e flusso danno lo stesso L', (function () { var a = 0.001, b = 0.004, I = 3, E = K.quad(function (r) { var B = 2e-7 * I / r; return B * B / 2 / U * 2 * PI * r; }, a, b, 2000); return v(2 * E / I / I, U / 2 / PI * M.log(4)) && v(filo(1, a, b), U / 2 / PI * M.log(4)); })());

/* esami: valori a caso, risultati simbolici contro il conto numerico */
K.t('23/11/2022 es. 2', (function () { var d = 0.3, I = 7, F = -filo(d, d / 2, 1.5 * d) * -I + filo(d, d / 2, 1.5 * d) * I; return v(F, U * I * d / PI * L3); })());
K.t('23/11/2022 es. 2: tutti e due i campi escono', x3([0, -1, 0], [1, 0, 0])[2] > 0 && x3([0, 1, 0], [-1, 0, 0])[2] > 0);
K.t('23/11/2022 es. 3', (function () { var B = 0.8, h = 0.3, w = 2, I = 5, R = 0.7, I2 = 4, T = 1.7, f = x3([0, I * h, 0], [0, 0, B]); var fem = -B * h * w, e1 = R * I - fem, M1 = B * h * w / I2, e2 = I * M1, dU = I * I2 * M1; return v(f[0], I * h * B) && v(e1 * I * T, (R * I * I + B * h * w * I) * T) && v(e2, I * B * h * w / I2) && v(e1 * I + e2 * I2, R * I * I + dU + f[0] * w); })());
K.t('18/07/2018 es. 3', (function () { var Q0 = 0.7, C = 0.3, R = 1.1, B = 0.9, l = 0.6, m = 0.2, k = B * l, T = 1 / (1 / R / C + k * k / m / R), I0 = Q0 / R / C, t = 0.21, y = cond(Q0, C, R, B, l, m, t), z = cond(Q0, C, R, B, l, m, 60 * T), I = (y[0] / C - k * y[1]) / R; return v(I, I0 * M.exp(-t / T)) && v(y[1], k * I0 * T / m * (1 - M.exp(-t / T))) && v(z[1], k * Q0 / (m + k * k * C)) && v(z[0], Q0 * k * k * C / (m + k * k * C)) && x3([0, -1, 0], [0, 0, -1])[0] > 0; })());
K.t('28/06/2017 es. 3', [0.2, 1.1, 2.6, 4].every(function (t) { var B = 0.7, a = 0.4, w = 1.3, R1 = 2, R2 = 5, F = function (s) { return B * a * a * M.cos(w * s); }, e = -der(F, t, 1e-5), I = e / R1, d = e / 2 / R1, s = e / 2 / R2, q = M.sin(w * t); return v(I, B * a * a * w * q / R1) && v(s - d, B * a * a * w / 2 * q * (1 / R2 - 1 / R1)) && v(I * a * a * B * q, B * B * M.pow(a, 4) * w * q * q / R1) && v((d + s) * a * a / 2 * B * q, B * B * M.pow(a, 4) * w / 4 * (1 / R1 + 1 / R2) * q * q); }));
K.t('18/09/2019 es. 2.2', [0.1, 0.35, 0.5, 0.9].every(function (r) { var h = 3, a = 0.2, b = 0.5, wp = 4, f = function (s) { return s >= b ? 0 : U * h * wp * (b * b - M.pow(M.max(a, s), 2)) / 2; }, F = 0, i, c = M.min(r, b); [[0, M.min(a, c)], [M.min(a, c), c]].forEach(function (z) { if (z[1] > z[0]) F += K.quad(function (s) { return f(M.min(s, b - 1e-12)) * 2 * PI * s; }, z[0], z[1], 400); }); var E = -F / 2 / PI / r, g = -U * h * wp; return v(E, r <= a ? g * (b * b - a * a) * r / 4 : r <= b ? g * (2 * b * b * r * r - M.pow(a, 4) - M.pow(r, 4)) / 8 / r : g * (M.pow(b, 4) - M.pow(a, 4)) / 8 / r); }));
K.t('18/09/2019 es. 2.2: parte radiale con Gauss', [0.35, 0.9].every(function (r) { var h = 3, a = 0.2, b = 0.5, q = K.quad(function (s) { return h * 2 * PI * s; }, a, M.min(r, b), 200), c = M.min(r, b); return v(q / (2 * PI * r) / 8.854e-12, h * (c * c - a * a) / 2 / 8.854e-12 / r); }));
K.t('7/06/2019 es. 3', (function () { var d = 0.5, h = 0.3, m = 2 * filo(h, (d - h) / 2, (d + h) / 2), L = 0.4, C = 0.02, al = 3, T = 0.37, w = 1 / M.sqrt(L * C), k = 0.6, y = rk(function (s) { return [s[1], (-k * al - s[0] / C) / L]; }, [0, 0], T, 8000); return v(m, U * h / PI * M.log((d + h) / (d - h))) && v(y[0], -k * al * C * (1 - M.cos(w * T))) && v(y[1], -k * al * M.sqrt(C / L) * M.sin(w * T)); })());
K.t('18/09/2019 es. 3.2 e 3.3', (function () { var N = 50, b = 0.03, h = 0.6, a = 0.02, Mg = 3e5, R = 0.2, L = sol(N / h) * N * PI * b * b, F = N * U * Mg * PI * a * a, dt = 1e-7 * L / R, y = rk(function (s) { return [(-F / dt - R * s[0]) / L]; }, [0], dt, 2000), I1 = -Mg * h * a * a / N / b / b; return v(y[0], I1) && v(-F / L, I1) && v(rl(0, R, L, I1, 25 * L / R)[1], U * PI * Mg * Mg * M.pow(a, 4) * h / 2 / b / b); })());
K.t('10/01/2018 es. 3: M da Neumann', v(neu(0.01, 0.01, 1), U * PI * 1e-8 / 2, 1e-3));
K.t('10/01/2018 es. 3: bilancio', (function () { var L = 0.7, m = 0.2, I = 3, N = 4000, i, g = 0, w = 0, k, J; for (i = 0; i < N; i++) { k = m * (i + 0.5) / N; J = -k * I / L; g += I * (-2 * k * I / L) * m / N; w += -(I * J) * m / N; } var J2 = -m * I / L, dU = L * J2 * J2 / 2 + m * I * J2; return v(g, -m * m * I * I / L) && v(w, m * m * I * I / 2 / L) && v(dU, g + w); })());
K.t('19/07/2017 es. 3', (function () { var L = 0.7, I = 3, k = -L, g = I * I * k, E = L * I * I + k * I * I, dU = E - L * I * I, w = -I * I * k; return v(g, -L * I * I) && E === 0 && v(dU, -L * I * I) && v(w, L * I * I) && v(dU, 2 * g + w); })());
K.t('30/01/2019 es. 3: velocità dal lavoro della forza', (function () { var a = 0.2, b = 0.05, i = 40, j = 6, m = 0.01, W = K.quad(function (s) { var x = b * M.exp(s); return i * j * a * (2e-7 / x - 2e-7 / (x + a)) * x; }, 0, 20, 20000); return v(W, i * j * filo(a, b, a + b)) && v(M.sqrt(2 * W / m), M.sqrt(U * a * i * j * M.log((a + b) / b) / PI / m)); })());

/* esempi della teoria */
K.t('es. e8a-1', v(200 * PI * 9e-4 * M.cos(PI / 3) * 0.3 / 0.05, 1.70, 0.005) && v(1.7 / 4, 0.425));
K.t('es. e8a-2', v(1e-3 * 12 / (2 * 40 * 3e-4), 0.5));
K.t('es. e8a-3', v(-ind(un(3), 0.04, 0.02), 0.03) && v(-ind(un(3), 0.04, 0.08), 0.03) && v(3 * PI * 0.0016, 0.0151, 0.002));
K.t('es. e8b-1', v(0.8 * 0.25 * 6, 1.2) && v(0.8 * 3 * 0.25, 0.6) && v(0.4 * 9, 3.6));
K.t('es. e8b-2', (function () { var y = moto(0.6, 0.5, 0.05, 0.9, 4, 15); return v(y[1], 2) && v(y[2], 0.4) && v(moto(0.6, 0.5, 0.05, 0.9, 4, 1)[0], 0.54, 0.005) && v(16 / (2 * 4 / 0.5), y[1] / 2); })());
K.t('es. e8b-3', (function () { var e = der(function (t) { return 100 * 0.15 * 2e-3 * M.sin(100 * PI * t); }, 0, 1e-6); return v(e, 9.42, 1e-3) && v(e / 30, 0.314, 1e-3) && v(100 * 2e-3 * e / 30 * 0.15, 9.4e-3, 5e-3); })());
K.t('es. e8c-1', v(sol(2500) * 500 * 8e-4, 1.26e-3, 3e-3) && v(1.26e-3 * 2000, 2.5, 0.01));
K.t('es. e8c-2', v(filo(0.1, 0.05, 0.15), 2.2e-8, 2e-3) && v(filo(0.1, 0.05, 0.15) * 200, 4.4e-6, 2e-3) && v(1 - 2e-7 * 0.01 / 0.1 / filo(0.1, 0.05, 0.15), 0.09, 0.02));
K.t('es. e8c-3', v(rl(24, 12, 0.6, 0, 0.1)[0], 1.73, 1e-3) && v(rl(24, 12, 0.6, 0, 1e-7)[0] / 1e-7, 40, 1e-4) && v(1.73 / 2, 0.86, 0.01));
K.t('es. e8c-4', v(100 * 20 * 3e-8, 6e-5) && v(M.sqrt(2 * 6e-5 / 5e-3), 0.155, 2e-3));

/* formule */
function r(id, d, i, x) { var y = parseFloat(X.fn(id, d)[i][2]); K.t(id + ' riga ' + (i + 1), v(y, x, 2e-3)); if (!v(y, x, 2e-3)) console.log('   ' + y + ' contro ' + x); }
r('in-faraday', { N: '30', A: '12', b: '-4', t: '60' }, 0, der(function (t) { return 30 * 12e-4 * 4 * t * M.cos(PI / 3); }, 0, 1)); r('in-carica', { F: '7', R: '2' }, 0, 3.5);
r('in-campo', { b: '3', R: '6', r: '2' }, 0, -1e3 * ind(un(3), 0.06, 0.02)); r('in-campo', { b: '3', R: '6', r: '9' }, 0, -1e3 * ind(un(3), 0.06, 0.09));
(function () { var d = { B: '0.7', l: '40', v: '3', R: '5' }, e = K.quad(un(2.1), 0, 0.4, 10); r('in-barretta', d, 0, e); r('in-barretta', d, 1, 1e3 * e / 5 * 0.28); r('in-barretta', d, 2, e * e / 5); })();
(function () { var d = { m: '30', R: '0.7', B: '0.5', l: '60', v: '3' }, y = moto(0.5, 0.6, 0.03, 0.7, 3, 8); r('in-frenata', d, 0, y[1] / 3); r('in-frenata', d, 1, y[1]); })();
r('in-gira', { N: '20', B: '0.3', A: '70', f: '12' }, 0, der(function (t) { return 20 * 0.3 * 70e-4 * M.sin(24 * PI * t); }, 0, 1e-6)); r('in-gira', { N: '20', B: '0.3', A: '70', f: '12' }, 1, 24 * PI);
r('in-auto', { N: '700', A: '3', l: '35' }, 0, 1e3 * sol(2000) * 700 * 3e-4); r('in-mutua', { n: '3000', N: '20', A: '4' }, 0, 1e6 * sol(3000) * 20 * 4e-4);
(function () { var d = { e: '9', R: '3', L: '12', t: '5' }; r('in-rl', d, 0, rl(9, 3, 0.012, 0, 5e-3)[0]); r('in-rl', d, 1, 4); r('in-rl', d, 2, rl(9, 3, 0.012, 0, 0.2)[0]); })();
r('in-energia', { L: '30', I: '5', B: '0.4' }, 0, rl(0, 1, 0.03, 5, 1)[1]); r('in-energia', { L: '30', I: '5', B: '0.4' }, 1, 1e-3 * K.quad(function (b) { return b / U; }, 0, 0.4, 100));
K.fine();
