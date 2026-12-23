/* Risposte svolte di fisica (materie/fisica/b<N>/risposte.js): copertura completa, numeri rifatti e formule controllate con integrazioni numeriche. */
global.window = global;
var fs = require('fs'), path = require('path'), vm = require('vm'), R0 = path.join(__dirname, '..');
fs.readFileSync(path.join(R0, 'index.html'), 'utf8').replace(/src="([^"]+)"/g, function (m, s) { if (/^materie\/fisica|registro/.test(s)) vm.runInThisContext(fs.readFileSync(path.join(R0, s), 'utf8'), s); });
var ok = 0, ko = 0;
function t(n, c, x) { if (c) ok++; else { ko++; console.log('FAIL ' + n + (x !== undefined ? ' → ' + x : '')); } }
var RI = {};
SITO.byMateria.fisica.blocchi.forEach(function (b) {
 var a = Object.keys(b.testi).filter(function (i) { return !b.risposte[i]; }), q = Object.keys(b.quesiti).filter(function (i) { return !b.quesiti[i].f && !b.risposte[i]; });
 t(b.id + ': ogni domanda aperta ha la risposta svolta', !a.length, a.join(' ')); t(b.id + ': ogni quiz ha la spiegazione', !q.length, q.join(' '));
 for (var k in b.risposte) { RI[k] = b.risposte[k]; if (/<[a-z\/]|undefined|NaN|\d-\d/.test(RI[k])) t(k + ': testo pulito', false, RI[k].slice(0, 80)); }
});
function d(id, s, c, x) { t(id + ': «' + s + '» è nel testo', RI[id] && RI[id].indexOf(s) >= 0); t(id + ': ' + s, c, x); }
function n(id, s, v) { var m = /[−-]?\d[\d ]*(,\d+)?/.exec(s)[0], dec = (m.split(',')[1] || '').length, x = +m.replace(/ /g, '').replace('−', '-').replace(',', '.'); d(id, s, Math.abs(x - v) <= 0.55 * Math.pow(10, -dec), v); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-6) * Math.max(1, Math.abs(b)); }
/* RK4 su un vettore di stato fino a stop(y, t) */
function rk(y, f, h, stop, max) {
 var t0 = 0, k = 0; function s(a, b, c) { return a.map(function (v, i) { return v + c * b[i]; }); }
 while (!stop(y, t0) && k++ < (max || 2e6)) { var a = f(y, t0), b = f(s(y, a, h / 2), t0 + h / 2), c = f(s(y, b, h / 2), t0 + h / 2), e = f(s(y, c, h), t0 + h); y = y.map(function (v, i) { return v + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + e[i]); }); t0 += h; }
 return { y: y, t: t0 };
}
var g = 9.81, S = Math.sin, C = Math.cos, T = Math.tan, Q = Math.sqrt, PI = Math.PI;

/* blocco 1 */
n('b1-RA2', '25 m/s', 90 / 3.6); n('b1-RA3', '3,1', 2.5 * 1.234); n('b1-RA3', '12,8', 12.3 + 0.456); n('b1-RA19', '0,70 s', Q(2 * 2.7 / (g + 1.2)));
d('b1-RA12', 'Dopo t = 3/k però ha già perso il 95%', 1 - Math.exp(-3) > 0.945 && 1 - Math.exp(-3) < 0.955);
(function () { var k = 0.7, v0 = 5, r = rk([0, v0], function (y) { return [y[1], -k * y[1]]; }, 0.001, function (y, t) { return t >= 2; }); d('b1-D2', 'x₀ + (v₀/k)(1 − e^(−kt))', vic(r.y[0], v0 / k * (1 - Math.exp(-k * r.t)))); d('b1-D2', 'v = v₀ − k(x − x₀)', vic(r.y[1], v0 - k * r.y[0])); })();
(function () { var v0 = 12, r = rk([0, v0], function (y) { return [y[1], -g]; }, 1e-4, function (y, t) { return t > 0 && y[0] <= 0; }); d('b1-D3', 'T = 2v₀/g', vic(r.t, 2 * v0 / g, 1e-3)); d('b1-D3', 'v(T) = v₀ − 2v₀ = −v₀', vic(r.y[1], -v0, 1e-3)); })();
/* blocco 2 */
n('b2-D1', 'T = 2,04 s', 2 * 20 * 0.5 / g); n('b2-D1', 'h = 5,10 m', 100 / (2 * g)); n('b2-D1', 'R = 35,3 m', 400 * S(PI / 3) / g);
(function () { var v0 = 15, h = 10, best = 0, arg = 0; for (var a = 0.2; a < 1; a += 1e-5) { var vy = v0 * S(a), R = v0 * C(a) * (vy + Q(vy * vy + 2 * g * h)) / g; if (R > best) { best = R; arg = a; } } d('b2-RA4', 'tan θ = v₀/√(v₀² + 2gh)', vic(T(arg), v0 / Q(v0 * v0 + 2 * g * h), 1e-3)); })();
(function () { var l1 = 30, l2 = 50, v1 = 4, v2 = 3, m = 1e9; for (var t = 0; t < 30; t += 1e-3) m = Math.min(m, Math.hypot(l1 - v1 * t, l2 - v2 * t)); d('b2-RA11', 'd = |l₁v₂ − l₂v₁|/√(v₁² + v₂²)', vic(m, Math.abs(l1 * v2 - l2 * v1) / 5, 1e-4)); })();
(function () { var R = 3, v0 = 7, r = rk([0, v0], function (y) { return [y[1], -y[1] * y[1] / R]; }, 1e-4, function (y, t) { return t >= 1; }); d('b2-D3', 'v = v₀/(1 + v₀t/R)', vic(r.y[1], v0 / (1 + v0 * r.t / R))); d('b2-D3', 'v = v₀e^(−s/R)', vic(r.y[1], v0 * Math.exp(-r.y[0] / R))); })();
/* blocco 3 */
n('b3-RA6', '827 N', 70 * (g + 2)); n('b3-RA6', '687 N', 70 * g);
(function () { var m = 2, r = 0.6, k = 0.3, v0 = 9, a = rk([0, v0], function (y) { return [y[1], -r * y[1] / m]; }, 1e-3, function (y, t) { return t >= 3; }), b = rk([0, v0], function (y) { return [y[1], -k * y[1] * y[1] / m]; }, 1e-4, function (y) { return y[1] <= v0 / 2; });
 d('b3-RA11', 'v = v₀ − rs/m', vic(a.y[1], v0 - r * a.y[0] / m)); d('b3-D3', 't = m/(kv₀)', vic(b.t, m / (k * v0), 1e-3)); d('b3-D3', 's = (m/k)ln 2', vic(b.y[0], m / k * Math.log(2), 1e-3));
 var F = 8, U = Q(F / k), c = rk([0], function (y) { return [(F - k * y[0] * y[0]) / m]; }, 1e-4, function (y) { return y[0] >= U / 2; }); d('b3-D3', '(ln 3/2)·mU/F', vic(c.t, Math.log(3) / 2 * m * U / F, 1e-3)); d('b3-D3', 'U tanh(Ft/(mU))', vic(c.y[0], U * Math.tanh(F * c.t / (m * U)))); })();
/* blocco 4 */
n('b4-RA2', '26,6°', Math.atan(0.5) * 180 / PI); d('b4-RA3', '63% di v_t, dopo 3τ al 95%', Math.round(100 * (1 - Math.exp(-1))) === 63 && Math.round(100 * (1 - Math.exp(-3))) === 95);
(function () { var m = 2, K = 0.4, vt = Q(m * g / K), r = rk([0], function (y) { return [g - K * y[0] * y[0] / m]; }, 1e-4, function (y, t) { return t >= 0.8; }); d('b4-RA5', 'v = v_t tanh(gt/v_t)', vic(r.y[0], vt * Math.tanh(g * r.t / vt))); })();
(function () { // curva sopraelevata: si risolve il sistema delle due equazioni per N e v²
 var th = 0.3, mu = 0.2, R = 40; [[1, '(sin θ + μ cos θ)/(cos θ − μ sin θ)'], [-1, '(sin θ − μ cos θ)/(cos θ + μ sin θ)']].forEach(function (q) { var N = g / (C(th) - q[0] * mu * S(th)), v2 = R * (N * S(th) + q[0] * mu * N * C(th)); d('b4-D2', 'gR' + q[1], vic(v2, g * R * (S(th) + q[0] * mu * C(th)) / (C(th) - q[0] * mu * S(th)))); });
 var b = PI / 6, w = function (s) { return Q(100 * (S(b) + s * 0.5 * C(b)) / (C(b) - s * 0.5 * S(b))); }; n('b4-D2', '2,45 rad/s', w(-1)); n('b4-D2', '12,3 rad/s', w(1)); })();
(function () { var a = 0.4, mu = 0.3, best = 1e9, arg; for (var b = 0; b < 1.2; b += 1e-5) { var X = (S(a) + mu * C(a)) / (C(b) + mu * S(b)); if (X < best) { best = X; arg = b; } } d('b4-D1', 'minima per tan β = μ_d', vic(T(arg), mu, 1e-3)); })();
(function () { // sfera accelerata: distacco simulato
 [0.5, 3, 8].forEach(function (A) { var R = 1, r = rk([1e-4, 0], function (y) { return [y[1], (g * S(y[0]) + A * C(y[0])) / R]; }, 1e-4, function (y) { return g * C(y[0]) - A * S(y[0]) - R * y[1] * y[1] <= 0; }); d('b4-D3', 'v = √(2gR/3), qualunque sia A', vic(R * r.y[1], Q(2 * g * R / 3), 2e-3)); }); })();
/* blocco 5 */
n('b5-RA15', '5,1 m', 25 / (2 * 0.25 * g)); n('b5-RA18', '11,2 km/s', Q(2 * g * 6.37e6) / 1000); n('b5-D2', 'm = 2PΔt/(V₂² − V₁²) = 2,06'.replace(/.*= /, ''), 2 * 1.5 * 360 / 525);
n('b5-D2', '167 km/h', Math.cbrt(116 * 219 * (116 * 116 + 219 * 219) / 335)); n('b5-D6', '8,86 m/s', Q(2 * (g - 2.45) * 5.33)); n('b5-D6', 'x = 1,13 m', (14720 + Q(14720 * 14720 + 4 * 75000 * 14720 * 5.33)) / 150000); n('b5-D6', '39H', 1 + 2 * 0.95 / 0.05);
(function () { var P = 5, m = 2, r = rk([0, 1e-3], function (y) { return [y[1], P / (m * y[1])]; }, 1e-5, function (y, t) { return t >= 1; }, 2e5); d('b5-D2', 'x = (2/3)√(2P/m)·t^(3/2)', vic(r.y[0], 2 / 3 * Q(2 * P / m), 2e-3)); })();
(function () { var h = 1e-4, U = function (x) { return Math.pow(x, 4) - 2 * x * x; }; d('b5-D5', 'ω = √(8/m)', vic((U(1 + h) - 2 * U(1) + U(1 - h)) / h / h, 8, 1e-4) && vic((U(h) - 2 * U(0) + U(-h)) / h / h, -4, 1e-4)); })();
(function () { var k = 0.5, W = 0, dU, y, N = 1e5; for (var i = 0; i < N; i++) { y = (i + 0.5) / N / (2 * k); W += 2 * (1 - k * y) / N / (2 * k); } d('b5-D4', '3mg/(4k), ΔU = mg/(2k)', vic(W, 3 / (4 * k))); })();
/* blocco 6 */
d('b6-RA2', 'la zattera arretra di 1 m, la persona avanza di 3 m', 60 * 4 / 240 === 1 && 180 * 4 / 240 === 3);
n('b6-D2', '35 400 N', 99 * 600 - 96 * 250); d('b6-D4', '1/3 + 4/15 = 0,6', vic(1 / 3 + 4 / 15, 0.6));
(function () { var m1 = 3, m2 = 1.2, v = 5, th = 0, M = m1 + m2; for (var c = 0; c < PI; c += 1e-4) th = Math.max(th, Math.atan2(m2 * v / M * S(c), m1 * v / M + m2 * v / M * C(c))); d('b6-RA11', 'sin θ_max = u₁/v_CM = m₂/m₁', vic(S(th), m2 / m1, 1e-5)); })();
(function () { var m1 = 2, m2 = 5, v1 = 4, v2 = -1, a = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2), b = v1 + a - v2; d('b6-RA9', '[(m₁ − m₂)v₁ + 2m₂v₂]/(m₁ + m₂)', vic(m1 * v1 + m2 * v2, m1 * a + m2 * b) && vic(m1 * v1 * v1 + m2 * v2 * v2, m1 * a * a + m2 * b * b));
 var e = 0.6, vc = (m1 * v1 + m2 * v2) / 7, x = vc - e * (v1 - vc), y = vc - e * (v2 - vc), K = function (p, q) { return (m1 * p * p + m2 * q * q) / 2; }; d('b6-D3', 'ΔK = −½μv_rel²(1 − e²)', vic(K(x, y) - K(v1, v2), -0.5 * 10 / 7 * 25 * (1 - e * e))); })();
(function () { var u = 2000, M = 5, r = rk([0], function (y, t) { return [u * 0.5 / (M - 0.5 * t)]; }, 1e-3, function (y, t) { return t >= 6; }); d('b6-RA7', 'u ln(M_i/M_f)', vic(r.y[0], u * Math.log(M / (M - 0.5 * r.t)))); })();
/* blocco 7 */
function integ(f, a, b) { var N = 20000, h = (b - a) / N, s = 0; for (var i = 0; i < N; i++) s += f(a + (i + 0.5) * h) * h; return s; }
d('b7-RA5', 'ML²/12', vic(integ(function (x) { return x * x; }, -0.5, 0.5), 1 / 12)); d('b7-RA6', '(15/32)MR²', vic(2 * integ(function (r) { return r * r * r; }, 0.5, 1), 15 / 32));
d('b7-D2', '(8/15)πρR⁵ = (2/5)MR²', vic(integ(function (z) { return PI / 2 * Math.pow(1 - z * z, 2); }, -1, 1), 8 / 15 * PI) && vic(8 / 15 / (4 / 3), 0.4));
n('b7-D5', '1,27 m/s', Q(3 * 0.6 * 0.9)); n('b7-D4', '490,5 N', 100 * g / 2); n('b7-D4', '785 N', 80 * g);
(function () { // scala liscia e asta incernierata: angoli dove la reazione si annulla
 var L = 2, a0 = 1.2, r = rk([a0, 0], function (y) { return [y[1], -1.5 * g / L * C(y[0])]; }, 1e-5, function (y) { var al = -1.5 * g / L * C(y[0]); return -(L / 2) * (S(y[0]) * al + C(y[0]) * y[1] * y[1]) <= 0 && y[1] < -1e-3; }); d('b7-RA15', 'sin α = (2/3)sin α₀', vic(S(r.y[0]), 2 / 3 * S(a0), 1e-3));
 var q = rk([0.001, 0], function (y) { return [y[1], 1.5 * g / L * S(y[0])]; }, 1e-4, function (y) { return g * C(y[0]) - y[1] * y[1] * L / 2 <= 0; }); d('b7-RA15', 'cos θ = 3/5', vic(C(q.y[0]), 0.6, 1e-3)); })();
(function () { var k = 0.7, w0 = 5, r = rk([0, w0], function (y) { return [y[1], -k * Q(Math.max(y[1], 0))]; }, 1e-4, function (y) { return y[1] <= 1e-7; }); d('b7-D1', 'la velocità angolare media è ω₀/3', vic(r.y[0] / r.t, w0 / 3, 2e-3)); d('b7-RA2', 't = 2√ω₀/k', vic(r.t, 2 * Q(w0) / k, 2e-3)); })();
/* blocco 8 */
function rot(v, w, beta) { var mu = 0.2, R = 0.3, r = rk([v, w], function (y) { var s = v - w * R > 0 ? -1 : 1; return [s * mu * g, -s * mu * g / (beta * R)]; }, 1e-6, function (y) { return (y[0] - y[1] * R) * (v - w * R) <= 0; }); return { t: r.t, v: r.y[0], mu: mu, R: R }; }
(function () { var a = rot(4, 0, 0.4), b = rot(0, 20, 0.5); d('b8-RA17', 't = 2v₀/(7μg), v = 5v₀/7', vic(a.t, 8 / (7 * a.mu * g), 1e-3) && vic(a.v, 20 / 7, 1e-3)); d('b8-RA17', 't = ω₀R/(3μg), v = ω₀R/3', vic(b.t, 20 * b.R / (3 * b.mu * g), 1e-3) && vic(b.v, 2, 1e-3));
 d('b8-D3', 'v = (5v₀ + 2ω₀R)/7', vic(rot(4, -6, 0.4).v, (20 - 12 * 0.3) / 7, 1e-3)); d('b8-D3', 'si perdono i 2/7', vic(1 - 1.4 * 25 / 49, 2 / 7)); d('b8-D3', 'si perdono i 2/3', vic(1 - 1.5 / 9 / 0.5, 2 / 3)); })();
(function () { var M = 3, m = 2, F = 7, A = 7 * F / (7 * M + 2 * m), a = 2 * A / 7, f = m * a; d('b8-RA16', 'a = 2A/7, A = 7F/(7M + 2m)', vic(F - f, M * A) && vic(a + f / (0.4 * m), A)); })();
d('b8-RA18', 'h = 27(R − r)/10', vic(2 + 0.7, 2.7)); d('b8-RA18', 'cos θ = 10/17', vic(10 / 7 * (1 - 10 / 17), 10 / 17));
n('b8-D4', '1,01 m/s', Q(g * 0.15 * (7 * C(PI / 6) - 4) / 3));
(function () { // es. 52: sistema del testo risolto numericamente; l'energia scritta deve restare costante
 var m = 1.3, M = 2.1, R = 0.4, L = 3;
 function acc(x, v) { // incognite: ẍ, θ̈, ω̇, N, f → lineari
  var th = 2 * Math.atan(R / x), s = S(th), c = C(th), td = -v * s / x;
  // da (1): θ̇ = −ẋ sinθ/x ⇒ θ̈ = −ẍ s/x − v c td/x + v² s/x² ; da (2): ω̇R = ẍ c − v s td ; (5) f = −(2/5)m ω̇R ; (4) N = (mẍ − f c)/s ; (3)
  var A = function (X) { var f = -0.4 * m * (X * c - v * s * td), N = (m * X - f * c) / s, tdd = -X * s / x - v * c * td / x + v * v * s / x / x; return M * L * L / 3 * tdd + M * g * L / 2 * c - N * x; };
  var a0 = A(0); return -a0 / (A(1) - a0);
 }
 function E(x, v) { var th = 2 * Math.atan(R / x), s = S(th), td = -v * s / x; return M * L * L / 6 * td * td + m * v * v / 2 + m * v * v * C(th) * C(th) / 5 + M * g * L / 2 * s; }
 var x0 = 0.6, r = rk([x0, 0], function (y) { return [y[1], acc(y[0], y[1])]; }, 1e-4, function (y) { return y[0] >= 2; }, 2e5);
 d('b8-D5', '½(ML²/3)θ̇² + ½mẋ² + (1/5)mẋ²cos²θ + Mg(L/2)sin θ = costante', r.y[0] >= 2 && vic(E(r.y[0], r.y[1]), E(x0, 0), 1e-6), E(r.y[0], r.y[1]) + ' ' + E(x0, 0));
})();
console.log(ok + ' superati, ' + ko + ' falliti'); process.exitCode = ko ? 1 : 0;
