/* Laboratori del blocco 1 di Fisica II: ogni domanda si rilegge dal testo e si ricalcola qui; linee di forza, traiettorie e curve si controllano con conti diversi da quelli del sito. */
'use strict';
var K = require('./conti_fisica_ii.js'), m = K.m, M = Math, c = K.cost, k = c.k, PI = M.PI;
function n(s) { return parseFloat(s.replace('−', '-').replace('+', '').replace(',', '.')); }
function sg(s) { return n(s.replace(/^([+−])σ/, '$11σ')); }
var U = K.corri(1, {
 punto: function (e) { var r = m(e, /di (\d+) nC.* a (\d+) cm/); return k * r[1] * 1e-9 / M.pow(r[2] / 100, 2); },
 asse: function (e) { var r = m(e, /q₁ = (\S+) nC .* q₂ = (\S+) nC è in x = (\d+) m.* x = (\d+) m, in/), f = function (q, x) { return k * n(q) * 1e-9 * x / M.pow(M.abs(x), 3); }; return f(r[1], +r[4]) + f(r[2], r[4] - r[3]); },
 zero: function (e) { var r = m(e, /\+(\d+) nC è in x = 0 e una \+(\d+) nC è in x = (\d+)/), a = 0.01, b = r[3] - 0.01, i, x; for (i = 0; i < 80; i++) { x = (a + b) / 2; if (r[1] / x / x > r[2] / (r[3] - x) / (r[3] - x)) a = x; else b = x; } return x; },
 conta: function (e) { var r = m(e, /escono (\d+) .* entrano (\d+)\. A vale \+(\d+)/); return -r[3] * r[2] / r[1]; },
 dipolo: function (e) { var r = m(e, /a (\d) volte/), z = 500, f = /dipolo/.test(e.testo) ? function (z) { return 1 / (z - 0.01) / (z - 0.01) - 1 / (z + 0.01) / (z + 0.01); } : function (z) { return 1 / z / z; }; return M.round(f(z) / f(z * r[1]) * 1e3) / 1e3; },
 accel: function (e) { var r = m(e, /Un (elettrone|protone) .* di (\d+) N\/C/), l = r[1] === 'elettrone'; return M.abs(e.atteso / (c.e * r[2] / (l ? c.me * 1e13 : c.mp * 1e10)) - 1) < 1e-3; },
 sposta: function (e) { var r = m(e, /entra a (\d+)·10⁶ .* di (\d+) kV\/m che occupa (\d+) cm/), T = r[3] / 100 / r[1] / 1e6; return 1e3 * K.quad(function (t) { return c.e * r[2] * 1e3 / c.me * t; }, 0, T); },
 scala: function (e) { var a = 1, l = 1, v = 1, s = m(e, /Se (.*), per quanto/)[1]; if (/campo/.test(s)) a = 2; if (/lunghezza/.test(s)) l = 2; if (/velocità/.test(s)) v = 2; return a * M.pow(l / v, 2); },
 anello: function (e) { var r = m(e, /raggio (\d+) cm ha carica (\d+) nC.* a (\d+) cm/), R = r[1] / 100, z = r[3] / 100; return k * r[2] * 1e-9 * K.quad(function (t) { var d = M.hypot(R * M.cos(t), R * M.sin(t), z); return z / d / d / d / 2 / PI; }, 0, 2 * PI, 20); },
 disco: function (e) { var r = m(e, /raggio (\d+) cm .* A (\d+) cm/), z = +r[2]; return 100 * K.quad(function (s) { return s * z / M.pow(s * s + z * z, 1.5); }, 0, +r[1], 200); },
 piani: function (e) { var r = m(e, /densità (\S+σ), quello a destra (\S+σ)\. .* campo (fra|a destra|a sinistra)/), x = { fra: 0, 'a destra': 2, 'a sinistra': -2 }[r[3]]; return sg(r[1]) / 2 * M.sign(x + 1) + sg(r[2]) / 2 * M.sign(x - 1); },
 sbarra: function (e) { var r = m(e, /lunga (\d+) cm ha carica (\d+) nC.* a (\d+) cm/); return K.quad(function (x) { return k * r[2] * 1e-9 / (r[1] / 100) / x / x; }, r[3] / 100, (+r[3] + +r[1]) / 100, 200); }
}), A = U._core;
/* linee: tangenti al campo ricalcolato, sei per nC dalle positive, nessuna disegnata due volte */
[{ s: 'due', a: 2, b: -2 }, { s: 'due', a: 3, b: -1 }, { s: 'due', a: 2, b: 2 }, { s: 'vic', a: 2, b: -2 }, { s: 'tre', a: 2, b: 2 }, { s: 'due', a: 1, b: -3 }].forEach(function (p) {
 var Q = A.sorgenti(p), L = A.linee(Q), male = 0; L.forEach(function (l) { for (var i = 5; i < l.P.length - 6; i += 7) { var a = l.P[i], d = [l.P[i + 1][0] - a[0], l.P[i + 1][1] - a[1]], E = [0, 0]; Q.forEach(function (q) { var x = a[0] - q[0], y = a[1] - q[1], r = M.pow(x * x + y * y, 1.5); E[0] += q[2] * x / r; E[1] += q[2] * y / r; }); var cs = (d[0] * E[0] + d[1] * E[1]) * l.s / M.hypot(d[0], d[1]) / M.hypot(E[0], E[1]); if (!(cs > 0.99)) male++; } });
 K.t('linee ' + JSON.stringify(p) + ': tangenti al campo', !male, male);
 K.t('... sei per nC da ogni carica positiva, nessuna doppia', Q.every(function (q, h) { return q[2] < 0 || L.filter(function (l) { return l.da === h; }).length === 6 * q[2] && !L.some(function (l) { return l.s < 0 && l.a === h; }); }));
 if (Q.reduce(function (s, q) { return s + q[2]; }, 0) === 0) K.t('... carica totale zero: tutte rientrano', L.every(function (l) { return l.a >= 0; }), L.filter(function (l) { return l.a < 0; }).length + ' perse');
});
/* deflessione: passo per passo, con l'urto */
[['e', 5, 20, 4], ['e', 40, 5, 6], ['p', 40, 1, 8]].forEach(function (q) { var z = A.deflessione({ q: q[0], E: q[1], v: q[2], L: q[3] }), a = c.e * q[1] * 1e3 / (q[0] === 'e' ? c.me : -c.mp), x = 0, y = 0, w = 0, dt = q[3] / 100 / q[2] / 1e6 / 4e4; while (x < q[3] / 100 && M.abs(y) < 0.01) { y += w * dt + a * dt * dt / 2; w += a * dt; x += q[2] * 1e6 * dt; } K.t('deflessione ' + q.join(), M.abs(y * 100 - z.y) < 2e-3 && M.abs(x * 100 - z.x) < 2e-2 && z.urta === (x < q[3] / 100 * 0.999), [y * 100, z.y, x * 100, z.x].join()); });
[['ane', 4, 3], ['dis', 4, 3], ['sba', 4, 3]].forEach(function (q) { var R = q[1] / 100, z = q[2] / 100, w = { ane: function () { return z / M.pow(R * R + z * z, 1.5); }, dis: function () { return K.quad(function (r) { return 2 * r / R / R * z / M.pow(r * r + z * z, 1.5); }, 0, R); }, sba: function () { return K.quad(function (x) { return z / M.pow(x * x + z * z, 1.5) / 2 / R; }, -R, R); } }[q[0]]() * k * 5e-9; K.t('curva ' + q[0], K.vic(A.continuo({ c: q[0], Q: 5, R: q[1], z: q[2] }).E, w), w); });
K.fine();
