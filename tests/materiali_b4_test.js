/* Blocco 4 di Materiali strutturali. I raggi dei siti, i moduli di b e i sistemi di scorrimento si ricavano cercando gli atomi in un cristallo costruito qui. */
var M = require('./materiali_comune.js')(4, { unita: 7 }), v = M.voce, PI = Math.PI, k = 8.617333e-5;
var B = { CCC: [[0, 0, 0], [0.5, 0.5, 0.5]], CFC: [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]] }, X = {};
Object.keys(B).forEach(function (t) { X[t] = []; for (var a = -2; a < 4; a++) for (var b = -2; b < 4; b++) for (var c = -2; c < 4; c++) B[t].forEach(function (q) { X[t].push([a + q[0], b + q[1], c + q[2]]); }); });
function dist(t, p) { return X[t].map(function (q) { return Math.sqrt(Math.pow(q[0] - p[0], 2) + Math.pow(q[1] - p[1], 2) + Math.pow(q[2] - p[2], 2)); }).filter(function (d) { return d > 1e-9; }).sort(function (a, b) { return a - b; }); }
function b0(t) { return dist(t, [0, 0, 0])[0]; }            /* passo più corto, in lati */
function lato(t, R) { return 2 * R / b0(t); }
function buco(t, p, R) { return dist(t, p)[0] * lato(t, R) - R; }
function vicini(t, p, n) { var D = dist(t, p); return D[n] / D[n - 1] > 1.2; }   /* i primi n sono un gruppo staccato dal resto */
M.t('sei e quattro vicini', vicini('CFC', [0.5, 0, 0], 6) && vicini('CFC', [0.25, 0.25, 0.25], 4) && vicini('CCC', [0.5, 0.25, 0], 4) && vicini('CCC', [0.5, 0.5, 0], 6));
/* sistemi di scorrimento: direzioni di passo minimo contenute nei piani più densi */
function sistemi(t, piani) { var D = X[t].filter(function (q) { return Math.abs(Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2]) - b0(t)) < 1e-9; }), n = 0; piani.forEach(function (h) { n += D.filter(function (q) { return Math.abs(q[0] * h[0] + q[1] * h[1] + q[2] * h[2]) < 1e-9; }).length / 2; }); return n; }
M.t('12 sistemi nella CFC', sistemi('CFC', [[1, 1, 1], [-1, 1, 1], [1, -1, 1], [1, 1, -1]]) === 12); M.t('12 sistemi nella CCC', sistemi('CCC', [[1, 1, 0], [1, -1, 0], [1, 0, 1], [1, 0, -1], [0, 1, 1], [0, 1, -1]]) === 12);
function vac(E, T) { return Math.exp(-E / k / T); }
v('P1', vac(0.9, 1273.15), 0.02); v('P2', vac(0.66, 900) / vac(0.66, 300), 0.02); v('P3', buco('CFC', [0.5, 0, 0], 0.1246)); v('P4', b0('CFC') * lato('CFC', 0.1431)); v('P5', b0('CCC') * 0.2866); v('P6', 1e7 / Math.sqrt(4e10)); v('P7', 26e3 * 0.286 / 200); v('P8', 82 / 2 / PI); v('P9', 100 * (1 - (6 + 6) / 36 / (2 / 4)), 0.02);
v('ex-22giub-1c', b0('CFC')); M.t('secondo modulo', Math.abs(M.numeri(M.giusta('ex-22giub-1c'))[1] - b0('CCC')) < 0.001); v('ex-21cov-i', buco('CCC', [0.5, 0.25, 0], 0.14));
M.t('sito del testo equivalente', Math.abs(dist('CCC', [0, 0.5, 0.25])[0] - dist('CCC', [0.5, 0.25, 0])[0]) < 1e-12);
[['CFC', [0.5, 0, 0], '0,414'], ['CFC', [0.25, 0.25, 0.25], '0,225'], ['CCC', [0.5, 0.25, 0], '0,291'], ['CCC', [0.5, 0.5, 0], '0,155']].forEach(function (z) { M.scritto('m5-3', z[2], buco(z[0], z[1], 1)); });
M.scritto('m5-3', '1,768 − 1,25 = 0,518', buco('CFC', [0.5, 0, 0], 1.25)); M.scritto('m5-5', '0,4047/√2 = 0,286', b0('CFC') * 0.4047); M.scritto('m5-7', '26000 · 0,286/50 = 148,7', 26e3 * 0.286 / 50); M.scritto('m5-1', 'n/N = 3,2·10⁻⁴', vac(0.9, 1300), 0.02); M.scritto('m5-1', 'n/N = 8·10⁻¹⁶', vac(0.9, 300), 0.06); M.scritto('m5-2', '(0,1750 − 0,1278)/0,1278 = 0,369', (0.175 - 0.1278) / 0.1278);
M.t('energia con R = 100 b', Math.abs(Math.log(100) / (4 * PI * (2 / 3)) - 0.55) < 0.005); M.t('somma delle parziali', (-2 - 1) / 6 === -0.5 && (1 + 2) / 6 === 0.5 && 1 - 1 === 0);
var tip = function (t) { return /CFC|CCC/.exec(t)[0]; }, fr = function (s) { return s.split(', ').map(function (x) { x = x.split('/'); return x[1] ? x[0] / x[1] : +x[0]; }); };
M.lab({
 frazvac: function (t, n) { return 1e6 * Math.exp(-n[0] / n[2] / (n[1] + 273)); }, energiavac: function (t, n) { return -Math.log(n[1] * 1e-6) * n[2] * n[0]; }, diffraggi: function (t, n) { return Math.abs(n[1] / n[0] - 1) * 100; }, tiposol: function (t) { return /carbonio|azoto|idrogeno|boro/.test(t) ? 'interstiziale' : 'sostituzionale'; },
 buco: function (t, n) { var c = tip(t), o = /ottaed/.test(t); return buco(c, c === 'CFC' ? (o ? [0.5, 0.5, 0.5] : [0.25, 0.25, 0.25]) : o ? [0.5, 0, 0] : [0.5, 0.25, 0], n[0]); }, chesito: function (t) { var p = fr(/\((.+?)\)/.exec(t)[1]); return vicini(tip(t), p, 4) ? 'tetraedrico, con 4 vicini' : vicini(tip(t), p, 6) ? 'ottaedrico, con 6 vicini' : '?'; },
 teorica: function (t, n) { return n[0] / (2 * PI); }, spigvite: function (t) { return /parallelo/.test(t) ? 'a vite' : /perpend/.test(t) ? 'a spigolo' : 'mista'; }, modb: function (t, n) { return b0(tip(t)) * n[0]; }, nsist: function (t) { return /CFC/.test(t) ? '12: 4 piani per 3 direzioni' : /CCC/.test(t) ? '12: 6 piani per 2 direzioni' : '3: 1 piano per 3 direzioni'; },
 divide: function (t) { var q = /b² = (\d+) .*b² = (\d+) e (\d+)/.exec(t); return +q[1] > +q[2] + +q[3] ? 'sì' : 'no'; }, orow: function (t, n) { return n[0] * 1000 * n[1] / n[2]; }, distdis: function (t, n) { return 1e7 / Math.sqrt(n[0]); }, lungtot: function (t, n) { return n[0] * n[1] / 1e5; }
});
M.fine();
