/* Test dei laboratori rifatti del Blocco 7 di Fisica (lab_inerzia, lab_carrucola, lab_asta, lab_scala).
 * Controlli comuni in lab_fisica_prova.js; qui la fisica mostrata è rifatta per un'altra strada: corpi riempiti di punti sparsi, sistema delle
 * tre equazioni risolto a mano, moti integrati a parte, forze ricavate dall'accelerazione del centro di massa, e i numeri delle spiegazioni. */
var P = require('./lab_fisica_prova.js'), ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180, q = Math.sqrt, sin = Math.sin, cos = Math.cos;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-4) * Math.max(1, Math.abs(b)); }
function rel(a, b, e) { return Math.abs(a - b) <= e * Math.abs(b); }
function istanti(T, n) { var a = []; for (var i = 1; i < n; i++) a.push(T * i / n); return a; }
function rk(f, y, dt) { function s(a, b, c) { return a.map(function (v, i) { return v + b[i] * c; }); } var k1 = f(y), k2 = f(s(y, k1, dt / 2)), k3 = f(s(y, k2, dt / 2)), k4 = f(s(y, k3, dt)); return y.map(function (v, i) { return v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]); }); }
function zero(f, a, b) { var fa = f(a), m, i; for (i = 0; i < 200; i++) { m = (a + b) / 2; if ((f(m) > 0) === (fa > 0)) a = m; else b = m; } return m; }
var I = P.controlli(t, 7, 'inerzia'), C = P.controlli(t, 7, 'carrucola'), A = P.controlli(t, 7, 'asta'), S = P.controlli(t, 7, 'scala');

/* ---------- momento d'inerzia: il corpo riempito di punti sparsi in modo regolare (successione di Halton) ---------- */
function halton(i, b) { var f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
var PUNTO = { // un punto del corpo di misura 1, visto lungo l'asse: (x, y)
 asta: function (a) { return [a - 0.5, 0]; }, quadrato: function (a, b) { return [a - 0.5, b - 0.5]; }, anello: function (a) { return [cos(2 * PI * a), sin(2 * PI * a)]; },
 disco: function (a, b) { var r = q(b); return [r * cos(2 * PI * a), r * sin(2 * PI * a)]; },
 guscio: function (a, b) { var z = 2 * b - 1, r = q(1 - z * z); return [r * cos(2 * PI * a), r * sin(2 * PI * a)]; },
 sfera: function (a, b, c) { var z = 2 * b - 1, R = Math.cbrt(c), r = q(1 - z * z) * R; return [r * cos(2 * PI * a), r * sin(2 * PI * a)]; } };
Object.keys(PUNTO).forEach(function (forma) {
 [{ M: 2, D: 1, d: 0.5, w: 5 }, { M: 0.7, D: 0.35, d: 0, w: 12 }, { M: 11, D: 1.6, d: 1.9, w: 1.5 }].forEach(function (z) {
  var p = { forma: forma, M: z.M, D: z.D, d: z.d, w: z.w }, n = 40000, s = 0, i; for (i = 1; i <= n; i++) { var u = PUNTO[forma](halton(i, 2), halton(i, 3), halton(i, 5)); s += Math.pow(u[0] * p.D + p.d, 2) + Math.pow(u[1] * p.D, 2); }
  var M = I.core.modello(p), L = I.core.pezzi(p), m = 0, J = 0; L.forEach(function (c) { m += c[0]; J += c[0] * c[1]; });
  t('inerzia ' + forma + ' d = ' + p.d + ': I uguale alla somma sui punti e sui pezzi colorati', rel(M.R.I, p.M * s / n, 3e-3) && vic(m, p.M, 1e-9) && rel(J, M.R.I, 1e-9), M.R.I + ' ' + p.M * s / n);
  t('inerzia ' + forma + ' d = ' + p.d + ': energia = somma di ½mv² = moto del CM + giro su di sé', rel(M.R.K, L.reduce(function (a, c) { return a + 0.5 * c[0] * c[1] * p.w * p.w; }, 0), 1e-9) && vic(M.R.K, 0.5 * M.R.Icm * p.w * p.w + 0.5 * p.M * M.vcm * M.vcm, 1e-9) && vic(M.R.raggio * M.R.raggio * p.M, M.R.I, 1e-9));
 });
});
t('inerzia: due giri nella durata della figura', vic(I.core.modello({ forma: 'asta', M: 1, D: 1, d: 0.2, w: 5 }).T * 5, 4 * PI, 1e-9));

/* ---------- carrucola con massa: le tre equazioni messe in un sistema e il moto integrato ---------- */
function risolvi(A, b) { var n = b.length, i, j, k; for (i = 0; i < n; i++) { var m = i; for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; var x = A[i]; A[i] = A[m]; A[m] = x; x = b[i]; b[i] = b[m]; b[m] = x; for (j = i + 1; j < n; j++) { var f = A[j][i] / A[i][i]; for (k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } } var s = []; for (i = n - 1; i >= 0; i--) { var v = b[i]; for (j = i + 1; j < n; j++) v -= A[i][j] * s[j]; s[i] = v / A[i][i]; } return s; }
[{ modo: 'atwood', m1: 2, m2: 3, M: 2, mu: 0.2, h: 1 }, { modo: 'atwood', m1: 6, m2: 1.5, M: 9, mu: 0.2, h: 2.5 }, { modo: 'tavolo', m1: 2, m2: 3, M: 12, mu: 0.2, h: 1 }, { modo: 'tavolo', m1: 4, m2: 2.5, M: 1, mu: 0.6, h: 0.4 }].forEach(function (p) {
 var c = C.core, M = c.modello(p), nome = 'carrucola ' + p.modo + ' ' + p.m1 + ', ' + p.m2 + ', M = ' + p.M, tav = p.modo === 'tavolo', R = 0.37;
 // incognite a (m₂ verso il basso), T₁, T₂; la carrucola con il suo raggio R: ½MR²·(a/R) = (T₂ − T₁)R
 var s = risolvi([[p.m2, 0, 1], [p.m1, -1, 0], [0.5 * p.M * R * R / R, R, -R]], [p.m2 * G, tav ? -p.mu * p.m1 * G : -p.m1 * G, 0]);
 t(nome + ': a, T₁ e T₂ dal sistema delle tre equazioni', vic(M.R.a, s[0], 1e-9) && vic(M.R.T1, s[1], 1e-9) && vic(M.R.T2, s[2], 1e-9), s.join(' '));
 t(nome + ': fine corsa dopo h, velocità della tabella', vic(Math.abs(c.stato(p, M, M.T).x), p.h, 1e-9) && vic(Math.abs(c.stato(p, M, M.T).v), M.R.vh, 1e-9));
 t(nome + ': il lavoro del peso diventa tutto energia e calore', istanti(M.T, 20).concat(M.T).every(function (u) { var z = c.stato(p, M, u); return vic(z.K1 + z.K2 + z.Kr + z.Q, z.W, 1e-9); }) && vic(c.stato(p, M, M.T).W, M.W, 1e-9));
 t(nome + ': lavoro delle due tensioni = energia della carrucola', istanti(M.T, 10).every(function (u) { var z = c.stato(p, M, u); return vic((M.R.T2 - M.R.T1) * z.x, z.Kr, 1e-9); }));
});
(function () {
 var p = { modo: 'tavolo', m1: 5, m2: 2, M: 3, mu: 0.6, h: 1 }, M = C.core.modello(p); t('carrucola: con m₂ < μm₁ resta tutto fermo e le tensioni sono uguali al peso', M.T === 0 && M.R.ferma && vic(M.R.T1, 2 * G, 1e-9) && vic(M.R.T2, 2 * G, 1e-9));
 function T(m1, m2, m) { var a = (m2 - m1) * G / (m1 + m2 + m / 2); return [m1 * (G + a), m2 * (G - a)]; } var z = T(2, 3, 2), a11 = (2 - 0.3 * 2) * G / (4 + 0.5);
 t('carrucola: numeri degli esercizi', vic(z[0] / z[1], 14 / 15, 1e-9) && vic(-0.3 * 2 * G * a11 / 2, -8.98, 1e-3) && vic(a11 / 2, 1.526, 1e-3) && vic(-0.3 * 2 * G * G * (2 - 0.6) / (1 + 8), -8.98, 1e-3));
 t('carrucola: numeri delle spiegazioni', vic(1 / (3 + 3), 0.5 / 3, 1e-9) && vic(G * 5.2 / 10.2, 5, 1e-3) && vic(zero(function (y) { return G * y / (5 + y) - 5; }, 0, 50), 5.2, 1e-3) && vic(0.1 * G / 7.1, 0.138, 3e-3) && vic((7 - 0.2) / (1 + 7 + 0.5), 0.8, 1e-9));
})();

/* ---------- asta che cade: moto integrato a parte per un'oscillazione intera, forza del perno dal moto del centro di massa ---------- */
[{ L: 1.2, m: 2, th0: 0 }, { L: 2, m: 70, th0: -60 }, { L: 0.5, m: 0.8, th0: 40 }].forEach(function (p) {
 var c = A.core, M = c.modello(p), nome = 'asta L = ' + p.L + ' θ₀ = ' + p.th0, n = 40000, dt = M.T / n, y = [p.th0 * RAD, 0], err = 0, i; for (i = 1; i <= n; i++) { y = rk(function (z) { return [z[1], 1.5 * G * cos(z[0]) / p.L]; }, y, dt); if (i % 500 === 0) { var w = c.stato(p, M, i * dt); err = Math.max(err, Math.abs(w.th - y[0]), Math.abs(w.w - y[1]) / 5); } }
 t(nome + ': stesso angolo del moto integrato per un giro intero di andata e ritorno', err < 2e-3, err.toExponential(1));
 var h = M.T * 1e-3, cm = function (u) { var z = c.stato(p, M, u); return [p.L / 2 * cos(z.th), -p.L / 2 * sin(z.th)]; };
 t(nome + ': forza del perno = m·a del CM + peso', istanti(M.T, 37).every(function (u) { var a = cm(u - h), b = cm(u), d = cm(u + h), z = c.stato(p, M, u), F = [p.m * (a[0] - 2 * b[0] + d[0]) / h / h, p.m * ((a[1] - 2 * b[1] + d[1]) / h / h + G)]; return Math.abs(F[0] - z.rx) < 2e-3 * p.m * G && Math.abs(F[1] - z.ry) < 2e-3 * p.m * G; }));
 t(nome + ': energia costante, forza lungo l’asta come proiezione', istanti(M.T, 50).every(function (u) { var z = c.stato(p, M, u), a = [cos(z.th), -sin(z.th)]; return vic(z.K + z.U, M.E, 1e-4) && vic(z.lungo, -(z.rx * a[0] + z.ry * a[1]), 1e-9) && vic(z.lungo, p.m * G * sin(z.th) + p.m * z.w * z.w * p.L / 2, 1e-6); }));
 t(nome + ': il sasso parte dalla punta e cade libero', istanti(M.T, 9).every(function (u) { var z = c.stato(p, M, u); return vic(z.sasso[0], p.L * cos(p.th0 * RAD), 1e-9) && vic(z.sasso[1], -p.L * sin(p.th0 * RAD) - 0.5 * G * u * u, 1e-9); }));
});
(function () { // zeri dalla verticale: R verticale a cos = 1/3 (anzi si annulla senza cambiare segno), forza lungo l'asta a cos = 3/5
 function Ry(f) { return 1 + 0.5 * (1.5 * 2 * (1 - cos(f)) * -cos(f) - 1.5 * sin(f) * sin(f)); } function lungo(f) { return cos(f) - 1.5 * (1 - cos(f)); } // in unità di mg, angolo f dalla verticale in alto
 var R = A.core.modello({ L: 2, m: 2, th0: -89.9 }).R, r = R.reaz(-19.47)[1]; t('asta: forza verticale nulla a θ = −19,5°, forza lungo l’asta nulla a θ = −36,9°', vic(Ry(Math.acos(1 / 3)), 0, 1e-9) && vic(Math.acos(1 / 3) / RAD, 90 - 19.47, 1e-4) && Math.abs(r) < 0.02 && vic(lungo(Math.acos(0.6)), 0, 1e-9) && vic(Math.acos(0.6) / RAD, 53.13, 1e-4) && vic(90 - 53.13, 36.87, 1e-9), r);
 t('asta: numeri delle spiegazioni', vic(Math.acos(q(2 / 3)) / RAD, 35.3, 2e-3) && vic(1 - 0.75, 0.25) && vic(Math.asin(1 - 100 / (3 * G * 2)) / RAD, -44.3, 2e-3) && vic(100 / (3 * G * 2), 1.7, 1e-3) && vic(Math.asin(-1 / 3) / RAD, -19.5, 2e-3) && vic(Math.acos(2 / 3) / RAD, 48.2, 1e-3) && vic(1 + 1.5, 2.5));
})();

/* ---------- scala che scivola: moto integrato con le forze come incognite, prima e dopo il distacco ---------- */
[{ L: 3, m: 10, a0: 70 }, { L: 4, m: 12, a0: 75 }, { L: 1, m: 3, a0: 35 }, { L: 7, m: 50, a0: 88 }].forEach(function (p) {
 var c = S.core, M = c.modello(p), nome = 'scala L = ' + p.L + ' α₀ = ' + p.a0, n = 60000, dt = M.T / n, Ic = p.m * p.L * p.L / 12, l = p.L / 2, y = [p.a0 * RAD, 0, l * cos(p.a0 * RAD), 0], tocca = true, tS = null, err = 0, eN = 0, i;
 // a contatto: incognite α″, N_muro, N_pav con x = l·cos α, y = l·sin α; dopo il distacco N_muro = 0 e x libera
 function forze(z) { var s = sin(z[0]), k = cos(z[0]), w2 = z[1] * z[1]; if (tocca) return risolvi([[p.m * -l * s, -1, 0], [p.m * l * k, 0, -1], [Ic, -l * s, l * k]], [p.m * l * k * w2, -p.m * G + p.m * l * s * w2, 0]); var u = risolvi([[p.m * l * k, -1], [Ic, l * k]], [-p.m * G + p.m * l * s * w2, 0]); return [u[0], 0, u[1]]; }
 function f(z) { var u = forze(z); return [z[1], u[0], z[3], u[1] / p.m]; }
 for (i = 1; i <= n; i++) { if (tocca && forze(y)[1] < 0 && i > 5) { tocca = false; tS = (i - 1) * dt; } y = rk(f, y, dt); if (i % 1000 === 0 && y[0] > 0.01) { var w = c.stato(p, M, i * dt), u = forze(y); err = Math.max(err, Math.abs(w.a - y[0]), Math.abs(w.x - y[2]) / p.L); if (Math.abs(i * dt - M.tS) > 3 * dt) eN = Math.max(eN, Math.abs(w.muro - Math.max(u[1], 0)) / p.m / G, Math.abs(w.pav - u[2]) / p.m / G); } }
 t(nome + ': stesso moto e stesse spinte del calcolo a parte', err < 2e-3 && eN < 5e-3, err.toExponential(1) + ' ' + eN.toExponential(1)); t(nome + ': stesso istante di distacco, a terra alla fine', Math.abs(tS - M.tS) < 2e-3 * M.T && Math.abs(y[0]) < 5e-3, tS + ' ' + M.tS);
 t(nome + ': si stacca a sin α = ⅔ sin α₀ e poi va a ⅓√(gL sin³α₀)', vic(sin(M.R.aStacco * RAD), 2 / 3 * sin(p.a0 * RAD), 1e-9) && vic(M.vx, q(G * p.L * Math.pow(sin(p.a0 * RAD), 3)) / 3, 1e-6) && vic(y[3], M.vx, 2e-3));
 t(nome + ': energia costante', istanti(M.T, 60).every(function (u) { var z = c.stato(p, M, u); return vic(z.Kt + z.Kr + z.U, M.E, 1e-4); }));
 var h = M.T * 1e-4; t(nome + ': velocità di piede, cima e CM uguali allo spostamento nel tempo', istanti(M.T, 23).every(function (u) { if (Math.abs(u - M.tS) < 2 * h) return true; var a = c.stato(p, M, u - h), b = c.stato(p, M, u), d = c.stato(p, M, u + h); return vic((d.piede[0] - a.piede[0]) / 2 / h, b.vPiede, 2e-3) && vic((a.cima[1] - d.cima[1]) / 2 / h, b.vCima, 2e-3) && vic((d.x - a.x) / 2 / h, b.vx, 2e-3) && vic((d.y - a.y) / 2 / h, b.vy, 2e-3); }));
 t(nome + ': dopo il distacco la cima si allontana dal muro, il pavimento continua a spingere', istanti(M.T, 80).every(function (u) { var z = c.stato(p, M, u); return Math.abs(u - M.tS) < 0.01 * M.T || (u < M.tS ? Math.abs(z.cima[0]) < 1e-6 * p.L : z.cima[0] > 0) && z.pav > 0 && z.muro >= 0; }));
});
(function () {
 function vx(L, a) { return q(G * L * Math.pow(sin(a * RAD), 3)) / 3; } var c = S.core, T5 = c.modello({ L: 5, m: 10, a0: 60 }).T;
 t('scala: numeri di esercizi e spiegazioni', vic(Math.asin(2 / 3 * sin(60 * RAD)) / RAD, 35.3, 2e-3) && vic(1.5 * sin(40 * RAD), 0.964, 1e-3) && vic(Math.asin(1.5 * sin(40 * RAD)) / RAD, 74.6, 1e-3) && vic(Math.asin(2 / 3) / RAD, 41.8, 1e-3) && vic(9 * 3.24 / G / 4, 0.743, 1e-3) && vic(Math.cbrt(0.743), 0.906, 1e-3) && vic(vx(4, 64.9), 1.8, 2e-3) && vic(T5, 1.085, 1e-3) && vic(5 / T5 / T5, 4.25, 2e-3) && vic(c.modello({ L: 4.25, m: 33, a0: 60 }).T, 1, 2e-3));
 var mx = 0, am = 0; for (var a = 10; a < 90; a += 0.5) { var N = c.modello({ L: 3, m: 10, a0: a }); N = c.stato({ L: 3, m: 10, a0: a }, N, 0).muro; if (N > mx) { mx = N; am = a; } } t('scala: la spinta iniziale del muro è massima a 45° e vale ⅜mg', am === 45 && vic(mx, 3 / 8 * 10 * G, 1e-9) && vic(mx, 36.8, 1e-3), am + ' ' + mx);
 t('scala: v del CM = ½√(3gL(sin α₀ − sin α)) finché tocca', [70, 60, 50, 40].every(function (a) { var p = { L: 4, m: 12, a0: 75 }, M = c.modello(p), u = zero(function (x) { return c.stato(p, M, x).a / RAD - a; }, 0, M.tS), z = c.stato(p, M, u); return a < M.R.aStacco || vic(Math.hypot(z.vx, z.vy), 0.5 * q(3 * G * 4 * (sin(75 * RAD) - sin(a * RAD))), 2e-3); }));
})();
console.log('\n' + ok + ' ok, ' + ko + ' ko'); process.exit(ko ? 1 : 0);
