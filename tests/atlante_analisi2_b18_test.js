/* Test dei laboratori del Blocco 18 (studio qualitativo): le equazioni si rileggono dal testo e si integrano al computer; tempi di vita come aree sotto 1/g. */
var K = require('./conti_analisi2.js'), m = K.m, n = K.num;
function val(s) { return K.fz(s)(0); }
function va(f, u, T, s) { return K.rk(function (t, y) { return [s * f(y[0])]; }, [u], 0, T, T * 200)[0]; }
/* tempo per andare da u a +∞: area di 1/g con u = u0 + e^s; infinito se la coda non si spegne */
function vita(g, u0) { var h = function (s) { var z = Math.exp(s); return z / g(u0 + z); }; return h(60) > 1e-6 ? Infinity : K.quad(h, -40, 60, 20000); }
K.corri(18, {
 costq: function (e) { var r = m(e, /^u′ = (.*), u\(0\) = (.*)\. Il limite di u per t → (.)∞/); return va(K.fz(r[1], 'u'), n(r[2]), 30, r[3] === '+' ? 1 : -1); },
 attira: function (e) { var f = K.fz(m(e, /^u′ = (.*)\. Quali/)[1], 'u'), A = [-3, -2, -1, 0, 1, 2, 3].filter(function (z) { return Math.abs(f(z)) < 1e-9 && f(z - 0.01) > 0 && f(z + 0.01) < 0; }); return function (o) { var L = o === 'nessuna' ? [] : o.split(/, | e /).map(n); return L.join() === A.join(); }; },
 asin: function (e) { var f = K.fz(m(e, /^Per u′ = (.*), se/)[1], 'u'), Z = []; for (var z = -6; z <= 6; z += 0.5) if (Math.abs(f(z)) < 1e-9) Z.push(z); return function (o) { if (/qualunque/.test(o)) return false; if (/^nessun/.test(o)) return !Z.length; return o.replace('solo ', '').split(/, | oppure /).map(val).sort(function (a, b) { return a - b; }).join() === Z.join(); }; },
 subl: function () { return function (o) { var f = K.fz(o.replace('u′ = ', ''), 'u'); return [1, -1].every(function (s) { return Math.abs(f(s * 1e2) / 1e2) < 60 && Math.abs(f(s * 600) / 600) < 60; }); }; },
 pend: function (e) { var r = m(e, /^u′ = (.*), u\(0\) = (.*)\. Il limite di u\(t\)\/t/), f = K.fz(r[1], 'u'), a = va(f, n(r[2]), 1000, 1), b = va(f, n(r[2]), 2000, 1); return Math.round((b - a) / 1000 * 50) / 50; },
 blowq: function (e) { var r = m(e, /^u′ = (.*), u\(0\) = (.*)\. Nel/), f = K.fz(r[1], 'u'), u = n(r[2]); if (!(f(u) > 0)) return 'da vedere'; for (var z = u; z < 50; z += 0.01) if (f(z) <= 0) return 'tende a un numero finito'; var h = function (s) { var z = Math.exp(s); return z / f(z); }, a = h(40), b = h(80); return b < 1e-9 || Math.log(b / a) / Math.LN2 < -1.02 ? 'ha blow-up' : 'è globale'; },
 istante: function (e) { var r = m(e, /^u′ = (.*), u\(0\) = (.*)\. In quale/); return vita(K.fz(r[1], 'u'), val(r[2])); },
 breakq: function (e) { var r = m(e, /^u′ = (.*), u\(0\) = (.*)\. In quale istante u arriva a (.*), dove/), f = K.fz(r[1], 'u'); return K.quad(function (u) { return 1 / f(u); }, n(r[2]), n(r[3])); },
 versoc: function (e) { var r = m(e, /con f ([≤≥]) g ovunque\. Per t ([≤≥]) 0/), k = r[1] === '≤' ? 1 : -1, s = r[2] === '≤' ? -1 : 1, d = 1; // esempio: g = f + k, con f = sen u + t
  for (var i = 0; i < 20 && d; i++) { var a = Math.random() * 4 - 2, u = K.rk(function (t, y) { return [Math.sin(y[0]) + t]; }, [a], 0, s, 200)[0], v = K.rk(function (t, y) { return [Math.sin(y[0]) + t + k * (0.2 + y[0] * y[0] / 9)]; }, [a], 0, s, 200)[0], z = u >= v ? 1 : -1; if (d !== 1 && d !== z * 2) d = 0; else d = z * 2; } return d > 0 ? 'u ≥ v' : d < 0 ? 'u ≤ v' : 'dipende dal dato'; },
 entroq: function (e) { var r = m(e, /u\(0\) = (.*)\. Confrontando con v′ = (.*), il blow-up/), q = m(e, /^u′ = (.*), u\(0\)/)[1], g = K.fz(r[2], 'v'); if (!(K.fz(q, null, { t: 0.3, u: 1.7 })(0) > g(1.7))) throw new Error('confronto falso'); return vita(g, n(r[1])); },
 tettoq: function (e) { var r = m(e, /^u′ = (.*)·cos²\(u\), u\(0\) = (.*)\. .* u\((.*)\) non supera/); return n(r[2]) + K.quad(K.fz(r[1], 't'), 0, n(r[3])); },
 simm: function (e) { var s = m(e, /risolve u′ = (.*), la risolve/)[1], g = function (t, u) { return K.fz(s, null, { t: t, u: u })(0); }, V = { '−u(−t)': function (t, w) { return K.vic(g(-t, w), g(t, -w)); }, 'u(t + 1)': function (t, w) { return K.vic(g(t + 1, w), g(t, w)); }, '−u(t)': function (t, w) { return K.vic(-g(t, w), g(t, -w)); }, 'u(−t)': function (t, w) { return K.vic(-g(-t, w), g(t, w)); }, 't·u(t)': function () { return false; } }; return function (o) { return [[0.3, 0.8], [1.2, -0.7], [-0.9, 1.4]].every(function (p) { return V[o](p[0], p[1]); }); }; }
}, 25);
K.fine();
