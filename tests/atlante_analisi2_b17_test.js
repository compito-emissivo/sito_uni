/* Test dei laboratori del Blocco 17 (funzioni integrali): integrali riletti dal testo e fatti con la quadratura. */
var K = require('./conti_analisi2.js'), m = K.m, n = K.num, INT = '∫_\\{(.*?)\\}\\^(?:\\{(.*?)\\}) ';
function R(a, b) { return new RegExp(a + INT + b); }
function g(s) { return K.fz(s.replace(/^\((.*)\)$/, function (z, q) { return /^[^()]*(\([^()]*\)[^()]*)*$/.test(q) ? q : z; }), 't'); }
function F(r) { var a = K.fz(r[1]), b = K.fz(r[2]), f = g(r[3]); return function (x) { return K.quad(f, a(x), b(x), 400); }; }
/* coefficiente di x^k: interpolazione polinomiale in 21 punti e sistema risolto con Gauss */
function coef(f, k) { var N = 21, A = [], i, j, p; for (i = 0; i < N; i++) { var z = Math.cos(Math.PI * (i + 0.5) / N), r = []; for (j = 0; j < N; j++) r.push(Math.pow(z, j)); r.push(f(0.9 * z)); A.push(r); }
 for (i = 0; i < N; i++) { p = i; for (j = i; j < N; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; z = A[i]; A[i] = A[p]; A[p] = z; for (j = 0; j < N; j++) if (j !== i) { var q = A[j][i] / A[i][i]; for (p = i; p <= N; p++) A[j][p] -= q * A[i][p]; } } return A[k][N] / A[k][k] / Math.pow(0.9, k); }
function derivata(e) { var H = F(m(e, R('^F\\(x\\) = ', '(.*) dt\\. Scrivi'))), s = K.fz(e.soluzione); return [0.31, 0.62, 0.94].every(function (x) { return K.vic(K.d1(H, x, 2e-4), s(x), 1e-6); }); }
K.corri(17, {
 estremi: function (e) { var r = m(e, R('^F\\(x\\) = ', '(.*) dt\\. .* di (minimo|massimo)')), f = g(r[3]), z = []; for (var x = -9.0137; x < 9; x += 0.01) if (f(x) * f(x + 0.01) < 0 && (f(x) < 0) === (r[4] === 'minimo')) z.push(Math.round((x + 0.005) * 50) / 50); if (z.length !== 1) throw new Error('punti ' + z); return z[0]; },
 parita: function (e) { var H = F(m(e, R('^F\\(x\\) = ', '(.*) dt è'))), X = [0.4, 1.1, 1.9]; return X.every(function (x) { return K.vic(H(x), H(-x)); }) ? 'pari' : X.every(function (x) { return K.vic(H(x), -H(-x)); }) ? 'dispari' : 'né pari né dispari'; },
 quante: function (e) { var r = m(e, R('reali ha ', '(.*) dt = (.*)\\?')), f = g(r[3]), d = K.fz(r[4]), B = Math.abs(f(6)) > 1e3 ? 3.013 : 12.013, y = K.quad(f, 0, -B, 4000), c = 0, h = 0.01; for (var x = -B; x < B; x += h) { var z = y + K.quad(f, x, x + h, 1), a = y - d(x), b = z - d(x + h); if (a * b < 0) c++; y = z; } return c; },
 dominio: function (e) { var r = m(e, R('^F\\(x\\) = ', '(.*) dt\\. Il dom')), f = g(r[3]), a = n(r[1]), s = []; // punti dove l'integrale diverge
  for (var p = -6; p <= 6; p++) { if (Math.abs(f(p + 1e-7)) < 50 && Math.abs(f(p - 1e-7)) < 50) continue; var ex = -Math.log(Math.abs(f(p + 1e-6) / f(p + 1e-4)) || Math.abs(f(p - 1e-6) / f(p - 1e-4))) / Math.log(1e-2); if (ex >= 0.99) s.push(p); else { s.debole = p; s.due = isFinite(f(p - 1e-3)) && isFinite(f(p + 1e-3)); } }
  var gi = s.filter(function (p) { return p < a; }), su = s.filter(function (p) { return p > a; }); function w(p) { return String(p).replace('-', '−'); } return !s.length ? function (o) { return s.debole === undefined ? o === 'ℝ' || o === 'tutto ℝ' : s.due ? o === 'ℝ' : o === '[' + w(s.debole) + ', +∞['; } : (gi.length ? ']' + w(Math.max.apply(null, gi)) : ']−∞') + ', ' + (su.length ? w(Math.min.apply(null, su)) : '+∞') + '['; },
 deriva: function (e) { var r = m(e, R('^F\\(x\\) = ', '(.*) dt\\. Quanto vale F′\\((.*)\\)\\?')); return K.d1(F(r), n(r[4])); },
 derformula: function (e) { var H = F(m(e, R('derivata di ', '(.*) dt è:'))); return function (o) { var f = K.fz(o); return [0.4, 0.8, 1.2].every(function (x) { return K.vic(K.d1(H, x), f(x), 1e-6); }); }; },
 limmob: function (e) { var r = m(e, R('\\+∞ di ', '(.*) dt è:')), a = K.fz(r[1]), b = K.fz(r[2]), f = g(r[3]); function I(x) { var A = Math.log(a(x)), B = Math.log(b(x)); return K.quad(function (s) { return f(Math.exp(s)) * Math.exp(s); }, A, B, 4000); } var u = I(1e4), v = I(1e6); return function (o) { return o === '+∞' ? v > 2 * u && v > 50 : Math.abs(v - K.fz(o)(0)) < 1e-2 && Math.abs(u - v) < 0.1; }; },
 coeff: function (e) { var r = m(e, R('sviluppo di ', '(.*) dt, il coefficiente di x\\^\\{(\\d+)\\}')); return Math.round(1e2 / coef(F(r), +r[4])) / 1e2; },
 limtay: function (e) { var r = m(e, /di (.*?)∫_\{(.*?)\}\^\{(.*?)\} (.*?) dt(.*) è:$/), H = F([0, r[2], r[3], r[4]]), q = function (x) { return K.fz(r[1] + 'z' + r[5], 'x', { z: H(x).toFixed(18) })(x); }; function p(h) { return (q(h) + q(-h)) / 2; } return (4 * p(0.01) - p(0.02)) / 3; },
 trovax: function (e) { var r = m(e, /∫_\{0\}\^\{xₙ\} (.*) dt, x₀ = (.*)\. Quanto/); return K.quad(g(r[1]), 0, n(r[2])); },
 confr: function (e) { var r = m(e, /∫_\{0\}\^\{xₙ\} (.*) dt, x₀ = (.*)\. La/), f = g(r[1]), x = n(r[2]), X = [x]; for (var k = 0; k < 400 && x < 1e6; k++) { x = K.quad(f, 0, x, 20); X.push(x); if (x > 20) break; } return X[1] < X[0] && x < X[1] ? 'decresce e tende a 0' : X[1] > X[0] && x > 20 ? 'cresce e tende a +∞' : 'altro ' + x; },
 psopra: derivata, pdueest: derivata
}, 40);
K.fine();
