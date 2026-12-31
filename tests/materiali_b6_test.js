/* Blocco 6 di Materiali strutturali. Schmid con gli angoli veri fra vettori, energia con integrazione numerica, strizione cercando il massimo della forza, Avrami integrando df = (1 − f)·df_e: nessuna funzione del sito. */
var M = require('./materiali_comune.js')(6, { unita: 7 }), v = M.voce, g = Math.PI / 180;
function mod(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); }
function ang(a, b) { return Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / mod(a) / mod(b))); }
function sch(t, n, d) { if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) throw new Error('la direzione non sta nel piano'); return Math.cos(ang(t, n)) * Math.cos(ang(t, d)); }
function due(x1, y1, x2, y2) { var k = (y2 - y1) / (1 / Math.sqrt(x2) - 1 / Math.sqrt(x1)), o = y1 - k / Math.sqrt(x1); return { k: k, o: o, s: function (d) { return o + k / Math.sqrt(d); }, d: function (s) { return Math.pow(k / (s - o), 2); } }; }
/* massimo della forza F/A0 = K·e^n·exp(−e) cercato a tappeto */
function rm(K, n) { var b = 0, x = 0, e; for (e = 1e-5; e < 1; e += 1e-5) { var y = K * Math.pow(e, n) * Math.exp(-e); if (y > b) { b = y; x = e; } } return { rm: b, e: x }; }
function area(K, n) { var N = 20000, s = 0, i, h = n / N; for (i = 0; i < N; i++) s += K * Math.pow((i + 0.5) * h, n) * h; return s; }
function meno(f) { return -Math.log(1 - f); }
function avr(t1, f1, n, f) { return t1 * Math.pow(meno(f) / meno(f1), 1 / n); }
v('P1', 20.7 / Math.cos(43.1 * g) / Math.cos(47.9 * g)); v('P2', sch([1, 0, 0], [1, 1, 1], [1, -1, 0])); v('P3', 52 * sch([0, 1, 0], [1, 1, 0], [-1, 1, 1]));
/* P2: è davvero il migliore dei 12 sistemi CFC */
var mx = 0; [[1, 1, 1], [-1, 1, 1], [1, -1, 1], [1, 1, -1]].forEach(function (n) { [[1, 1, 0], [1, -1, 0], [1, 0, 1], [1, 0, -1], [0, 1, 1], [0, 1, -1]].forEach(function (d) { if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] === 0) mx = Math.max(mx, sch([1, 0, 0], n, d)); }); }); M.t('massimo fra i 12 sistemi', Math.abs(mx - 0.4082) < 1e-3, mx);
var fe = due(0.05, 135, 0.008, 260); v('P4', fe.d(205)); v('P5', 100 * (1 - 100 / 15.2 / 15.2)); v('P6', 10 / Math.sqrt(0.8));
var a = rm(550, 0.21); v('P7', a.rm); M.t('la strizione inizia a n', Math.abs(a.e - 0.21) < 1e-4, a.e); v('P8', area(550, 0.21));
v('P9', avr(200, 0.4, 2.5, 0.5)); var n = Math.log(meno(0.7) / meno(0.2)) / Math.log(29.1 / 13.1); v('P10', n); v('P11', avr(29.1, 0.7, n, 0.99)); var h = Math.log(23) / Math.log(2); v('P12', Math.pow(50 / 15, h));
var va = sch([0, 0, 1], [6, 3, 2], [-1, 0, 3]); v('ex-25lug-2d', va); M.t('184 MPa', M.giusta('ex-25lug-2d').indexOf('184') > 0 && Math.abs(50 / va - 184) < 1, 50 / va);
var co = sch([1, 0, 1], [0, 0, 1], [1, 1, 0]); v('ex-21cov-s', co); M.t('33,9 MPa', M.giusta('ex-21cov-s').indexOf('33,9') > 0 && Math.abs(12 / co - 33.94) < 0.05);
v('ex-22giub-2b', avr(3, 0.3, 2.4, 0.5)); v('ex-21cov-n', Math.pow(22 / 12, Math.log(6) / Math.log(17 / 12))); v('ex-21cov-r', due(12, 580, 17, 490).s(22));
/* Avrami: integro la crescita corretta con sfere, k = 4πNv³/3 */
(function () { var N = 0.01, u = 1, f = 0, t, dt = 1e-4; for (t = 0; t < 3; t += dt) f += (1 - f) * 4 * Math.PI * N * u * Math.pow(t + dt / 2, 2) * dt; M.t('dimostrazione di Avrami', Math.abs(f - (1 - Math.exp(-4 / 3 * Math.PI * N * 27))) < 1e-4, f); })();
M.scritto('m7-1', 'il conto dà 20,7/(0,7302 · 0,6704) = 42,3', 20.7 / Math.cos(43.1 * g) / Math.cos(47.9 * g)); M.scritto('m7-1', 'il taglio è 22,0', 45 * Math.cos(43.1 * g) * Math.cos(47.9 * g));
M.scritto('m7-7', 'si trova −0,44', 3 * 150e-7 * (1 / 0.005 - 1 / 0.0001), 0.01); M.scritto('m7-6', '≈ 22,4', avr(29.1, 0.7, n, 0.5)); M.scritto('m7-6', '≈ 54,9', avr(29.1, 0.7, n, 0.99));
function vet(s) { var o = [], i; for (i = 0; i < s.length; i++) if (/\d/.test(s[i])) o.push(s[i + 1] === '\u0304' ? -s[i] : +s[i]); return o; }
var FUS = { piombo: 600.6, stagno: 505, alluminio: 933.5, rame: 1357.8, ferro: 1811, tungsteno: 3695, zinco: 692.7 };
M.lab({
 schm: function (t, q) { return q[2] / Math.cos(q[0] * g) / Math.cos(q[1] * g); }, mill: function (t) { var z = t.match(/[\[(][^\])]*[\])]/g).map(vet); return sch(z[0], z[1], z[2]); }, nulla: function (t) { return /parallelo|perpendicolare/.test(t) ? 'no, mai' : 'sì'; },
 hpuno: function (t, q) { return q[0] + q[1] * Math.pow(q[2], -0.5); }, hpdue: function (t, q) { return due(q[1], q[0], q[3], q[2]).s(q[4]); },
 cwd: function (t, q) { return 100 * (q[0] * q[0] - q[1] * q[1]) / (q[0] * q[0]); }, cwinv: function (t, q) { return Math.sqrt(q[0] * q[0] / (1 - q[1] / 100)); }, solu: function (t, q) { return q[1] * Math.sqrt(q[2] / q[0]); },
 rmkn: function (t, q) { return rm(q[0], q[1]).rm; }, nunif: function (t, q) { return Math.log(1 + q[0] / 100); }, energ: function (t, q) { return area(q[0], q[1]); },
 avt: function (t, q) { return avr(q[1], q[2] / 100, q[0], 0.5); }, avn: function (t, q) { return Math.log(meno(q[2] / 100) / meno(q[0] / 100)) / Math.log(q[3] / q[1]); }, caldo: function (t, q) { var m = FUS[/Il (\S+)/.exec(t)[1]]; if (Math.abs(m - q[0]) > 1) throw new Error('fusione ' + m); return q[1] > 0.3 * m ? 'a caldo' : 'a freddo'; },
 hiln: function (t, q) { return Math.log(q[3]) / Math.log(q[2] / q[0]); }, hilt: function (t, q) { return Math.pow(q[3] / q[1], q[0]); }, hile: function (t, q) { var N = function (r) { return 1 / (4 / 3 * Math.PI * r * r * r) * 4 * Math.PI * r * r; }; return q[0] * (N(q[1] / 1e4) - N(q[2] / 1e4)); }
});
M.fine();
