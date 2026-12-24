/* Laboratorio dei due liquidi (B5): Raoult e distillazione rifatti qui da zero, risultati di slide e compiti, domande rilette dal testo. */
'use strict';
var B = require('../materie/chimica/b5/lab_raoult.js')._core, ok = 0, ko = 0;
function t(n, c) { if (c) ok++; else { ko++; if (ko < 40) console.log('FALLITO: ' + n); } }
function vic(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-9) * Math.abs(b) + 1e-14); }
var AT = { H: 1.008, C: 12.011, O: 15.999, Cl: 35.45 }, FO = { benzene: { C: 6, H: 6 }, toluene: { C: 7, H: 8 }, pentano: { C: 5, H: 12 }, esano: { C: 6, H: 14 }, etanolo: { C: 2, H: 6, O: 1 }, acetone: { C: 3, H: 6, O: 1 }, cloroformio: { C: 1, H: 1, Cl: 3 }, acqua: { H: 2, O: 1 } };
function massa(n) { var f = FO[n]; return Object.keys(f).reduce(function (a, k) { return a + AT[k] * f[k]; }, 0); }
B.COPPIE.forEach(function (c) { if (FO[c.A]) vic('massa ' + c.A, c.MA, massa(c.A), 4e-4); if (FO[c.B]) vic('massa ' + c.B, c.MB, massa(c.B), 4e-4); t('A più volatile ' + c.id, c.PA > c.PB); });
/* Antoine (log10 P[torr] = A − B/(C + T)): le tensioni di vapore scritte sono quelle vere a quella temperatura */
[['pentano', 6.85221, 1064.63, 232.0, 25, 512], ['esano', 6.87776, 1171.53, 224.366, 25, 151], ['benzene', 6.90565, 1211.033, 220.79, 25, 95.1], ['toluene', 6.95464, 1344.8, 219.482, 25, 28.4], ['etanolo', 8.04494, 1554.3, 222.65, 25, 59], ['acetone', 7.02447, 1161.0, 224, 35, 344.5]].forEach(function (d) { vic('P° di ' + d[0], d[5], Math.pow(10, d[1] - d[2] / (d[3] + d[4])), 0.015); });

/* Raoult e Dalton su una griglia; con D = 0 il modello è ideale; con D il segno della deviazione */
for (var i = 1; i < 20; i++) { var x = i / 20, s = B.stato(95.1, 28.4, x, 0); vic('P', s.P, x * 95.1 + (1 - x) * 28.4); vic('y', s.y, x * 95.1 / (x * 95.1 + (1 - x) * 28.4)); t('vapore più ricco di A', s.y > x); vic('curva del vapore', s.P, 95.1 * 28.4 / (95.1 - s.y * (95.1 - 28.4))); t('deviazione positiva', B.stato(95.1, 59, x, 1).P > B.stato(95.1, 59, x, 0).P); t('deviazione negativa', B.stato(344.5, 293.1, x, -0.9).P < B.stato(344.5, 293.1, x, 0).P); }
[0, 1].forEach(function (x) { [-1.8, 0, 1.8].forEach(function (D) { vic('liquido puro ' + x + ' ' + D, B.stato(100, 40, x, D).P, x ? 100 : 40); }); });
/* consistenza termodinamica del modello (Gibbs–Duhem): x_A dlnP_A = −x_B dlnP_B */
[0.2, 0.5, 0.7].forEach(function (x) { var h = 1e-5, a = B.stato(95.1, 59, x + h, 1.3), b = B.stato(95.1, 59, x - h, 1.3); t('Gibbs–Duhem a ' + x, Math.abs(x * Math.log(a.pA / b.pA) + (1 - x) * Math.log(a.pB / b.pB)) < 1e-9); });
/* cicli: formula chiusa delle slide */
[[200, 100], [95.1, 28.4], [150, 50]].forEach(function (p) { [0.1, 0.5, 0.8].forEach(function (x) { B.cicli(p[0], p[1], x, 8).forEach(function (v, n) { var r = Math.pow(p[0] / p[1], n) * x; vic('ciclo ' + n, v, r / (r + 1 - x)); }); [0.9, 0.95, 0.99].forEach(function (m) { var n = B.quanti(p[0], p[1], x, m), f = function (k) { var r = Math.pow(p[0] / p[1], k) * x; return r / (r + 1 - x); }; t('minimo di cicli', f(n) >= m - 1e-9 && (n === 0 || f(n - 1) < m)); }); }); });

/* risultati di slide e compiti */
vic('slide 10', B.stato(200, 100, 0.5, 0).y, 2 / 3); vic('slide 12, secondo ciclo', B.cicli(200, 100, 0.5, 2)[2], 4 / 5); vic('slide 12, n = 5', B.cicli(200, 100, 0.5, 5)[5], 0.97, 0.001);
(function () { var c = B.coppia('bt'), m = B.daMasse(c, 39, 46), s = B.stato(c.PA, c.PB, m.x, 0); vic('P5.11 x', m.x, 39 / 78.11 / (39 / 78.11 + 46 / 92.14)); vic('P5.11 P', s.P, 61.8, 0.002); vic('P5.11 y', s.y, 0.77, 0.002); })();
(function () { var x = (3.95 - 3.15) / (7.95 - 3.15), n = 80 / 18.015 * x / (1 - x), M = 24.5 / n, c = {}, k, c0 = B.coppia('ha'); for (k in c0) c[k] = c0[k]; c.MA = M; vic('P5.7: M', M, 27.59, 0.001); vic('P5.7: con quella M la pressione è 3,95', B.stato(7.95, 3.15, B.daMasse(c, 24.5, 80).x, 0).P, 3.95); })();
(function () { var d = require('fs').readFileSync(__dirname + '/../materie/chimica/b5/problemi.js', 'utf8'); B.COMPITI.forEach(function (c) { if (c.id[0] === 'P') t('problema ' + c.id, d.indexOf(c.id) >= 0); t('miscela di ' + c.id, !!B.coppia(c.c)); }); })();

/* domande: rilette dal testo e ricalcolate */
function n(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-')); }
var sem = 11, visti = {}; function rnd() { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; }
for (var k = 0; k < 6000; k++) {
 var q = B.domanda(rnd), T = q.testo, m, a, b, v; visti[q.tipo] = (visti[q.tipo] || 0) + 1;
 t('testi ' + q.tipo, q.spiega && !/NaN|undefined|Infinity/.test(T + q.spiega + JSON.stringify(q.opzioni || ''))); t('strumento ' + q.tipo, q.sotto === (/^(segno|Teb|misurata)$/.test(q.tipo) ? 'raoultdev' : 'raoultq')); if (q.opzioni) t('una sola giusta', q.opzioni.filter(function (o) { return o[0] === q.giusta; }).length === 1);
 m = /A \(P° = ([\d,]+) torr\) e B \(P° = ([\d,]+) torr\)/.exec(T); a = m && n(m[1]); b = m && n(m[2]);
 if (q.tipo === 'P') { v = n(/x_A = ([\d,]+)/.exec(T)[1]); vic('P', q.numero, v * a + (1 - v) * b); }
 else if (q.tipo === 'parziale') { v = 1 - n(/x_B = ([\d,]+)/.exec(T)[1]); vic('parziale', q.numero, v * a); }
 else if (q.tipo === 'y') { v = n(/x_A = ([\d,]+)/.exec(T)[1]); vic('y', q.numero, v * a / (v * a + (1 - v) * b)); }
 else if (q.tipo === 'x') { v = n(/liquido è ([\d,]+) torr/.exec(T)[1]); vic('x', q.numero, (v - b) / (a - b)); }
 else if (q.tipo === 'masse') { m = /mescolano (\d+) g di (\S+) \(M = [\d,]+ g\/mol, P° = ([\d,]+) torr\) e (\d+) g di (\S+) \(M = [\d,]+, P° = ([\d,]+) torr\)/.exec(T); a = +m[1] / massa(m[2]); b = +m[4] / massa(m[5]); v = a / (a + b); var P = v * n(m[3]) + (1 - v) * n(m[6]); vic('masse', q.numero, /pressione totale/.test(T) ? P : v * n(m[3]) / P, 1e-3); }
 else if (q.tipo === 'ignoto') { m = /^(\d+) g di un liquido ignoto \(P° = ([\d,]+) kPa a 25 °C\) si mescolano con (\d+) g d’acqua .* ha P = ([\d,]+) kPa/.exec(T); v = (n(m[4]) - 3.15) / (n(m[2]) - 3.15); vic('ignoto', q.numero, +m[1] / (+m[3] / 18.015 * v / (1 - v))); }
 else if (q.tipo === 'chi') t('chi', q.giusta === (a > b ? 'A' : a < b ? 'B' : '='));
 else if (q.tipo === 'cicli') { m = /x_A = ([\d,]+), P°_A = ([\d,]+) torr e P°_B = ([\d,]+) torr. Dopo (\d) cicli/.exec(T); v = Math.pow(n(m[2]) / n(m[3]), +m[4]) * n(m[1]); vic('cicli', q.numero, v / (v + 1 - n(m[1]))); }
 else if (q.tipo === 'quanti') { m = /P°_A = ([\d,]+) torr, P°_B = ([\d,]+) torr, .*x_A = ([\d,]+)\. .* x_A = ([\d,]+)\?/.exec(T); v = n(m[3]) / (1 - n(m[3])); a = n(m[4]) / (1 - n(m[4])); b = Math.ceil(Math.log(a / v) / Math.log(n(m[1]) / n(m[2])) - 1e-9); t('quanti', q.numero === b && b <= 8); }
 else if (q.tipo === 'resta') t('resta', q.giusta === 'p' && /B|toluene/.test(q.opzioni[0][1]));
 else if (q.tipo === 'segno') t('segno', q.giusta === (/A–B sono più deboli/.test(T) ? '0' : /A–B sono più forti/.test(T) ? '1' : '2') && (q.D > 0) === /più deboli/.test(T));
 else if (q.tipo === 'Teb') t('Teb', q.giusta === (/deviazione positiva/.test(T) ? 'b' : 'a'));
 else if (q.tipo === 'misurata') { v = n(/x_A = ([\d,]+)/.exec(T)[1]); a = v * a + (1 - v) * b; b = n(/misura P = ([\d,]+)/.exec(T)[1]); t('misurata', q.giusta === (b > a ? 'd' : 'f') && Math.abs(b / a - 1) > 0.05); }
 else t('tipo sconosciuto ' + q.tipo, false);
}
t('13 tipi di domanda', Object.keys(visti).length === 13);
B.COPPIE.forEach(function (c) { [0, 1, -1].forEach(function (D) { B.metodo(c, 10, 20, D).concat(B.metodoCicli(c, 0.3, 4)).forEach(function (r) { t('passo', r && !/NaN|undefined|Infinity/.test(r)); }); }); });

console.log(ko ? ko + ' FALLITI su ' + (ok + ko) : ok + ' test OK'); process.exit(ko ? 1 : 0);
