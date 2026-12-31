/* Blocco 3 di Materiali strutturali. Qui gli atomi si contano davvero: si costruisce un cristallo di molte celle, si cercano i vicini, si contano i centri su rette e piani. */
var M = require('./materiali_comune.js')(3, { unita: 7 }), v = M.voce, p = Math.pow, PI = Math.PI;
var B = { CS: [[0, 0, 0]], CCC: [[0, 0, 0], [0.5, 0.5, 0.5]], CFC: [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]] }, N = 6;
var X = {}; Object.keys(B).forEach(function (t) { X[t] = []; for (var i = -N; i < N; i++) for (var j = -N; j < N; j++) for (var k = -N; k < N; k++) B[t].forEach(function (b) { X[t].push([i + b[0], j + b[1], k + b[2]]); }); });
function norma(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); }
function vicini(t) { var D = X[t].map(norma).filter(function (d) { return d > 1e-9; }), m = Math.min.apply(0, D); return { d: m, n: D.filter(function (d) { return d < m + 1e-9; }).length }; }
function lato(t, R) { return 2 * R / vicini(t).d; }
function apf(t) { return B[t].length * 4 / 3 * PI * p(vicini(t).d / 2, 3); }
/* atomi per unità di lunghezza lungo u, contati su una retta lunga */
function lin(t, u, a) { var n = norma(u), T = X[t].map(function (q) { var s = (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) / n, r = [q[0] - s * u[0] / n, q[1] - s * u[1] / n, q[2] - s * u[2] / n]; return norma(r) < 1e-9 ? s : null; }).filter(function (s) { return s !== null && s >= -1e-9; }).sort(function (x, y) { return x - y; }); return 1 / (T[1] - T[0]) / a; }
/* atomi per unità di area sul piano h·x = 0: densità di volume per distanza fra due piani successivi */
function pla(t, h, a) { var n = norma(h), D = X[t].map(function (q) { return Math.abs(q[0] * h[0] + q[1] * h[1] + q[2] * h[2]) / n; }).filter(function (d) { return d > 1e-9; }); return B[t].length * Math.min.apply(0, D) / (a * a); }
function vesa(R) { return 1.5 * Math.sqrt(3) * 4 * R * R * 2 * Math.sqrt(2 / 3) * 2 * R; }
function rho(t, R, m) { return (t === 'EC' ? 6 * m / vesa(R) : B[t].length * m / p(lato(t, R), 3)) / 602.2; }
M.t('vicini 12, 8, 6', vicini('CFC').n === 12 && vicini('CCC').n === 8 && vicini('CS').n === 6); M.t('impacchettamento 0,74 e 0,68', Math.abs(apf('CFC') - 0.7405) < 1e-4 && Math.abs(apf('CCC') - 0.6802) < 1e-4);
v('Q6', 2 * Math.sqrt(2 / 3), 0.005); v('P1', lato('CFC', 0.1431)); v('P2', rho('CFC', 0.1278, 63.55)); v('P3', rho('CCC', 0.1249, 52)); v('P4', rho('EC', 0.16, 24.31)); v('P8', lin('CFC', [1, 0, 0], lato('CFC', 0.1246))); v('P9', pla('CCC', [1, 1, 0], lato('CCC', 0.1241)));
v('P10', -100 * (1 - (p(lato('CFC', 1), 3) / 4) / (p(lato('CCC', 1), 3) / 2)), 0.01);
var due = function (id, x) { var n = M.numeri(M.giusta(id)); M.t(id + ': secondo valore', Math.abs(n[1] - x) < 0.006 * x, [n[1], x]); };
v('ex-25lug-2a', 2); due('ex-25lug-2a', 0.312 * vicini('CCC').d / 2); v('ex-25lug-2b', lin('CCC', [1, 1, 1], 0.312)); due('ex-25lug-2b', lin('CCC', [0, 0, 1], 0.312));
v('ex-21cov-c', rho('CCC', 0.14, 55)); due('ex-21cov-c', pla('CCC', [1, 0, 0], lato('CCC', 0.14))); v('ex-21cov-d', 360 / p(0.29, 3) / 602.2); due('ex-21cov-d', lin('CCC', [1, 1, 0], 0.29));
M.scritto('m4-1', '4,189/8 = 0,524', apf('CS')); M.scritto('m4-2', '16,76/22,63 = 0,74', apf('CFC')); M.scritto('m4-4', '= 8,9', rho('CFC', 0.128, 63.5), 0.01); M.scritto('m4-4', '5,66/6,16 = 0,919', apf('CCC') / apf('CFC')); M.scritto('m4-3', '2 · 0,8165 = 1,633', 2 * Math.sqrt(2 / 3)); M.scritto('m4-7', '1/0,0821 = 12,2', pla('CCC', [1, 0, 0], 0.2866)); M.scritto('m4-7', '2/0,1161 = 17,2', pla('CCC', [1, 1, 0], 0.2866));
M.t('errore segnalato p. 57: con 0,1750 il ferro peserebbe 2,8', Math.abs(rho('CCC', 0.175, 55.85) - 2.8) < 0.02); M.t('... e con 0,1241 torna 7,87', Math.abs(rho('CCC', 0.1241, 55.85) - 7.87) < 0.03); M.t('oro con 0,1442: 19,3', Math.abs(rho('CFC', 0.1442, 197) - 19.3) < 0.05);
M.t('piani pieni al 91% e 83%', Math.abs(PI / 4 * p(vicini('CFC').d, 2) * pla('CFC', [1, 1, 1], 1) - 0.907) < 0.001 && Math.abs(PI / 4 * p(vicini('CCC').d, 2) * pla('CCC', [1, 1, 0], 1) - 0.833) < 0.001);
function mcd(a, b) { return b ? mcd(b, a % b) : Math.abs(a); } function rid(x) { var q = mcd(mcd(x[0], x[1]), x[2]); return x.map(function (y) { return y / q; }); }
function piano(T) { var k = 1; while (!T.every(function (x) { return Math.abs(k / x - Math.round(k / x)) < 1e-9; })) k++; return rid(T.map(function (x) { return Math.round(k / x); })); }
M.t('P7: tagli 2, 3, 8/3 su lato 4', M.giusta('b3-P7') === '(' + piano([2 / 4, 3 / 4, 8 / 12]).join(' ') + ')', piano([0.5, 0.75, 2 / 3])); M.t('P6', M.giusta('b3-P6') === '(' + piano([0.5, Infinity, 1]).join(' ') + ')');
var seg = function (x) { return '[' + x.map(function (y) { return y < 0 ? -y + '\u0304' : y; }).join(' ') + ']'; }; M.t('P5', M.giusta('b3-P5') === seg(rid([2, 1, -2])));
var FR = function (s) { return s.split(', ').map(function (x) { return x === '∞' ? Infinity : /\//.test(x) ? x.split('/')[0] / x.split('/')[1] : +x; }); }, tip = function (t) { return /CFC|CCC|EC/.exec(t)[0]; }, vet = function (s) { return s.split(' ').map(function (x) { return /\u0304/.test(x) ? -parseInt(x, 10) : +x; }); };
M.lab({
 latocella: function (t, n) { return lato(tip(t), n[0]); }, raggio: function (t, n) { return n[0] * vicini(tip(t)).d / 2; }, conta: function (t, n) { return n[0] / 8 + n[1] / 2 + n[2] / 4 + n[3]; },
 strutt: function (t) { return /allum|rame|nichel|1000/.test(t) ? 'CFC' : /ferro|tung|cromo/.test(t) ? 'CCC' : 'EC'; }, impila: function (t) { var s = /ordine (\w+)/.exec(t)[1]; return s[0] === s[2] ? 'esagonale compatta' : 'cubica a facce centrate'; }, altezza: function (t, n) { return n[0] * 4 * Math.sqrt(2 / 3); },
 densteo: function (t, n) { return rho(tip(t), n[0], n[1]); }, quale: function (t, n) { var a = +/a = ([\d,]+)/.exec(t)[1].replace(',', '.'), m = +/M = (\d+)/.exec(t)[1], d = +/densità ([\d,]+)/.exec(t)[1].replace(',', '.'), k = Math.round(d * p(a, 3) * 602.2 / m); return k === 4 ? 'CFC, con 4 atomi per cella' : k === 2 ? 'CCC, con 2 atomi per cella' : '?'; },
 pianotagli: function (t) { var q = /x a (\S+), y a (\S+) e z a (\S+)/.exec(t); return '(' + piano(FR(q[1] + ', ' + q[2] + ', ' + q[3])).join(' ') + ')'; }, dirpunti: function (t) { var q = /da \((.+?)\) a \((.+?)\)/.exec(t), a = FR(q[1]), b = FR(q[2]); return seg(rid(b.map(function (x, i) { return Math.round(2 * (x - a[i])); }))); },
 sta: function (t) { var u = vet(/\[(.+?)\]/.exec(t)[1]), h = vet(/\((.+?)\)/.exec(t)[1]); return u[0] * h[0] + u[1] * h[1] + u[2] * h[2] ? 'no' : 'sì'; },
 denlin: function (t, n) { return lin(tip(t), /\[(\d)(\d)(\d)\]/.exec(t).slice(1).map(Number), n[0]); }, denpla: function (t, n) { return pla(tip(t), /\((\d)(\d)(\d)\)/.exec(t).slice(1).map(Number), lato(tip(t), n[0])); },
 compatta: function (t) { var s = tip(t), pn = /piano/.test(t), D = [[1, 0, 0], [1, 1, 0], [1, 1, 1]].map(function (u) { return [pn ? pla(s, u, 1) : lin(s, u, 1), u.join('')]; }).sort(function (a, b) { return b[0] - a[0]; }); return pn ? '(' + D[0][1] + ')' : '[' + D[0][1] + ']'; }
});
M.fine();
