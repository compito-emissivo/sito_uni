/* Laboratorio di solubilità (B6): i conti rifatti qui da zero per bisezione, i risultati dei compiti e degli esempi degli appunti, le domande a caso. */
'use strict';
var K6 = require('../materie/chimica/b6/lab_kps.js')._core, ok = 0, ko = 0;
function t(n, c) { if (c) ok++; else { ko++; console.log('FALLITO: ' + n); } }
function vic(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-6) * Math.abs(b)); }
function bis(f, a, b) { for (var i = 0; i < 200; i++) { var m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } return (a + b) / 2; }
function bisLog(f, a, b) { return Math.exp(bis(function (u) { return f(Math.exp(u)); }, Math.log(a), Math.log(b))); }
var P = { 'AgCl': [1, 1], 'AgBr': [1, 1], 'AgI': [1, 1], 'BaSO₄': [1, 1], 'CaCO₃': [1, 1], 'BaCO₃': [1, 1], 'FeCO₃': [1, 1], 'PbCl₂': [1, 2], 'CaF₂': [1, 2], 'MgF₂': [1, 2], 'Mg(OH)₂': [1, 2], 'Ag₂CrO₄': [2, 1], 'AgOH': [1, 1], 'Cu(OH)₂': [1, 2] };
var APICI = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };
/* numero scritto all'italiana: "1,29·10⁻⁵" */
function leggi(s) { var m = /^([\d,]+)(?:·10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?$/.exec(s); return parseFloat(m[1].replace(',', '.')) * (m[2] ? Math.pow(10, parseInt(m[2].split('').map(function (c) { return APICI[c]; }).join(''), 10)) : 1); }
var NUM = '([\\d,]+(?:·10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)';

/* stechiometria e cariche: formula neutra */
K6.SALI.forEach(function (s) { t('indici di ' + s.n, P[s.n] && P[s.n][0] === s.x && P[s.n][1] === s.y); t('neutro ' + s.n, s.x * K6.cari(s.A) + s.y * K6.cari(s.B) === 0); t('sale solubile per ' + s.n, K6.DA[s.A] && K6.DA[s.B]); t('colori diversi ' + s.n, K6.COL[s.A] && K6.COL[s.B] && K6.COL[s.A] !== K6.COL[s.B]); });
K6.COPPIE.forEach(function (k) { var c = [K6.COL[k.P]].concat(k.s.map(function (n) { var s = K6.sale(n); t(k.id + ' contiene ' + k.P, s.A === k.P || s.B === k.P); return K6.COL[s.A === k.P ? s.B : s.A]; })); t('colori ' + k.id, c[0] !== c[1] && c[1] !== c[2] && c[0] !== c[2]); });

/* 1) sciogliere: s da (x s)^x (y s + com)^y = K, moli conservate */
K6.SALI.forEach(function (s) {
 [0, 1e-6, 1e-3, 0.1].forEach(function (com) {
  var lim = bisLog(function (v) { return Math.pow(s.x * v, s.x) * Math.pow(s.y * v + com, s.y) - s.K; }, 1e-40, 10), r = K6.sciogli(s, 1, 500, com); vic(s.n + ' s con ' + com, r.limite, lim, 1e-6); t(s.n + ' satura', r.satura); vic(s.n + ' moli', r.moli + r.resta, 1, 1e-12); vic(s.n + ' Q = K', r.Q, s.K, 1e-5);
  var p = K6.sciogli(s, lim * 0.5 * 0.3, 500, com); t(s.n + ' insatura', !p.satura && p.resta === 0 && p.Q < s.K); vic(s.n + ' concentrazione insatura', p.A, s.x * lim * 0.3, 1e-9);
 });
});
/* raddoppiare l'acqua: stessa concentrazione, doppio di sale sciolto; altro solido: niente cambia */
(function () { var s = K6.sale('AgCl'), a = K6.sciogli(s, 1e-3, 200, 0), b = K6.sciogli(s, 1e-3, 400, 0), c = K6.sciogli(s, 2e-3, 200, 0); vic('stessa concentrazione', b.A, a.A); vic('doppio sciolto', b.moli, 2 * a.moli); vic('altro solido', c.A, a.A); })();

/* 2) mescolare: precipitato p con (A0 − x p)^x (B0 − y p)^y = K */
K6.SALI.forEach(function (s) {
 [[1e-3, 50, 1e-3, 50], [0.1, 20, 0.02, 80], [1e-5, 30, 1e-2, 10], [2e-7, 100, 1e-7, 5]].forEach(function (d) {
  var V = d[1] + d[3], A0 = d[0] * d[1] / V, B0 = d[2] * d[3] / V, Q = Math.pow(A0, s.x) * Math.pow(B0, s.y), r = K6.mescola(s, s.K, { C: d[0], V: d[1] }, d[2], d[3]); vic(s.n + ' Q0', r.Q0, Q); t(s.n + ' precipita?', r.precipita === (Q > s.K));
  if (Q > s.K) { var pm = Math.min(A0 / s.x, B0 / s.y), p = bis(function (v) { return s.K - Math.pow(A0 - s.x * v, s.x) * Math.pow(B0 - s.y * v, s.y); }, 0, pm); t(s.n + ' p', Math.abs(r.p - p) <= 1e-9 * pm + 1e-6 * p); t(s.n + ' prodotto finale', Math.abs(Math.pow(r.A, s.x) * Math.pow(r.B, s.y) / s.K - 1) < 1e-3); vic(s.n + ' bilancio', r.A + s.x * r.p, A0, 1e-6); vic(s.n + ' moli solido', r.moli, r.p * V / 1000, 1e-9); } else t(s.n + ' niente solido', r.p === 0 && Math.abs(r.A / A0 - 1) < 1e-12);
 });
});
/* volume di inizio precipitazione */
(function () { var s = K6.sale('CaF₂'), a = { C: 2e-3, V: 25 }, v = K6.inizio(s, s.K, a, 2e-4, 400), f = function (v) { return 2e-3 * 25 / (25 + v) * Math.pow(2e-4 * v / (25 + v), 2); }; t('es. 16: a 25 mL non precipita', f(25) < s.K); t('es. 16: soglia', v === null || Math.abs(f(v) / s.K - 1) < 1e-6); var w = K6.inizio(K6.sale('AgCl'), 1.8e-10, { C: 2e-3, V: 50 }, 2e-3, 100); vic('es. 15: prime gocce', 2e-3 * 50 / (50 + w) * 2e-3 * w / (50 + w), 1.8e-10, 1e-6); t('es. 15: pochissimo volume', w < 0.01); })();

/* 3) separare: soglie, ione rimasto, precipitante speso */
K6.COPPIE.forEach(function (k) {
 for (var i = 0; i <= 30; i++) { var lib = k.da * Math.pow(k.a / k.da, i / 30), r = K6.separa(k, k.c, lib), sp = lib; r.R.forEach(function (z, j) { var s = K6.sale(k.s[j]), P1 = s.A === k.P, nI = P1 ? s.y : s.x, nP = P1 ? s.x : s.y, Q = Math.pow(k.c[j], nI) * Math.pow(lib, nP); t(k.id + ' ' + s.n + ' precipita?', z.precipita === (Q > s.K) || Math.abs(Q / s.K - 1) < 1e-9); if (Q > s.K) vic(k.id + ' ' + s.n + ' rimasto', Math.pow(z.resta, nI) * Math.pow(lib, nP), s.K, 1e-9); else t(k.id + ' tutto in soluzione', z.resta === k.c[j]); sp += nP * (k.c[j] - z.resta) / nI; }); vic(k.id + ' aggiunto', r.aggiunto, sp, 1e-9); }
});

/* 4) risultati dei compiti e degli esempi degli appunti */
var S = K6.sale, sep = function (id) { var k = K6.COPPIE.filter(function (q) { return q.id === id; })[0]; return K6.separazione(k, k.c); }, x;
vic('es. 12 AgCl', K6.solPura(S('AgCl')), 1.3e-5, 0.04); vic('es. 13 CaF₂', K6.solPura(S('CaF₂')), 2.2e-4, 0.03); vic('es. 14 Ag₂CrO₄', K6.solPura(S('Ag₂CrO₄')), 6.5e-5, 0.01);
x = K6.mescola(S('AgCl'), 1.8e-10, { C: 2e-3, V: 50 }, 2e-3, 50); vic('es. 15 Q', x.Q0, 1e-6); t('es. 15 precipita', x.precipita); x = K6.mescola(S('CaF₂'), 4e-11, { C: 2e-3, V: 25 }, 2e-4, 25); vic('es. 16 Q', x.Q0, 1e-11); t('es. 16 non precipita', !x.precipita);
vic('es. 18 a', K6.sciogli(S('AgCl'), 1, 1000, 0.01).limite, 1.8e-8, 0.01); vic('es. 18 b', K6.sciogli(S('AgCl'), 1, 1000, 1e-4).limite, 1.77e-6, 0.005); vic('es. 19', K6.sciogli(S('CaF₂'), 1, 1000, 0.01).limite, 4e-7, 0.01);
x = sep('ag-cu'); t('es. 20 Cu per primo', x.primo === 1); vic('es. 20 soglia Cu', x.soglia1, 2.19e-8, 0.005); x = K6.mescola(S('BaCO₃'), 8.1e-9, { C: 0.1, V: 20 }, 0.1, 50); vic('es. 21 Ba²⁺', x.A, 1.89e-7, 0.005);
vic('P6.16 s', K6.sciogli(S('MgF₂'), 1, 1000, 0.1).limite, 4 * Math.pow(1.17e-3, 3) / 0.01, 0.01); vic('P6.16: 0,010 mg in 250 mL', K6.sciogli(S('MgF₂'), 1, 250, 0.1).moli * 62.301 * 1000, 0.01, 0.01);
x = K6.mescola(S('CaF₂'), 4e-11, { C: 2.4e-3, V: 100 }, 3e-2, 50); vic('P6.17 Q', x.Q0, 1.6e-7); t('P6.17 precipita', x.precipita); vic('P6.17 F⁻ rimasto', x.B, 6.8e-3, 0.001);
x = sep('ca-fe'); t('P6.18 Fe per primo', x.primo === 1); vic('P6.18 CO₃²⁻', x.soglia2, 5e-9 / 2.2e-4, 1e-9); vic('P6.18 Fe²⁺ rimasto', x.resta, 3.1e-11 * 2.2e-4 / 5e-9, 1e-9);
x = K6.solPura(S('Mg(OH)₂')); vic('P6.21 a s', x, 1.12e-4, 0.005); vic('P6.21 a pH', K6.pHoh(2 * x), 10.35, 0.0005); vic('P6.21 b', K6.sciogli(S('Mg(OH)₂'), 1, 1000, 0.1).limite, 5.6e-10, 0.001); x = K6.mescola(S('PbCl₂'), 1.7e-5, { C: 2e-3, V: 50 }, 4e-3, 50); vic('P6.21 c Q', x.Q0, 4e-9); t('P6.21 c non precipita', !x.precipita);
x = sep('cl-cro4'); t('P6.22 AgCl per primo', x.primo === 0); vic('P6.22 prima soglia', x.soglia1, 1.8e-8); vic('P6.22 seconda soglia', x.soglia2, Math.sqrt(1.1e-10)); vic('P6.22 Cl⁻', x.resta, 1.72e-5, 0.005);
/* il cursore a 0,10 M di OH⁻ in P6.21b non deve cambiare il Kps */
vic('Kps costante', Math.pow(0.1 + 2 * 5.6e-10, 2) * 5.6e-10, 5.6e-12, 1e-6);
/* pH con l'acqua: bilancio di carica [OH⁻] = [H⁺] + c */
[0, 1e-9, 1e-7, 4.6e-7, 1e-4, 0.1].forEach(function (c) { var oh = Math.pow(10, K6.pHoh(c) - 14); t('bilancio di carica ' + c, Math.abs(oh - 1e-14 / oh - c) < 1e-6 * Math.max(oh, 1e-7)); }); vic('acqua pura', K6.pHoh(0), 7, 1e-12);

/* 5) compiti pronti: esistono nei dati e con lo stesso Kps */
(function () { var fs = require('fs'), d = fs.readFileSync(__dirname + '/../materie/chimica/b6/dati.js', 'utf8'); K6.COMPITI.forEach(function (c) { if (c.id[0] === 'P') t('voce ' + c.id, d.indexOf(c.id.replace(/[a-z]$/, '')) >= 0); if (c.e !== 'separa') t('sale ' + c.id, !!K6.sale(c.s)); else t('coppia ' + c.id, K6.COPPIE.some(function (k) { return k.id === c.k; })); t('niente undefined ' + c.id, !/undefined|NaN/.test(JSON.stringify(c))); }); })();

/* 6) metodo del compito: i numeri scritti sono quelli giusti */
K6.SALI.forEach(function (s) {
 [0, 0.01, 1e-4, 1e-6].forEach(function (com) { var m = K6.metodoSciogli(s, 250, com).join(' '), r = K6.sciogli(s, 1, 250, com), u = new RegExp('massimo ' + NUM + '·0,250 = ' + NUM + ' mol').exec(m); t('metodo senza buchi ' + s.n + ' ' + com, !/undefined|NaN|Infinity/.test(m)); t('metodo s ' + s.n + ' ' + com, u && Math.abs(leggi(u[1]) / r.limite - 1) < 0.006 && Math.abs(leggi(u[2]) / r.moli - 1) < 0.006); if (com) { var tr = !/non si può trascurare/.test(m), ap = Math.pow(s.K / Math.pow(com, s.y), 1 / s.x) / s.x; t('regola del cinquantesimo ' + s.n + ' ' + com, tr === (s.y * ap <= com / 50)); if (tr) t('trascurare va bene ' + s.n, Math.abs(ap / r.limite - 1) < 0.045); } });
 [[0.02, 50, 0.01, 50], [1e-3, 30, 0.1, 20], [1e-9, 10, 1e-9, 10]].forEach(function (d) { var a = { C: d[0], V: d[1] }, m = K6.metodoMescola(s, s.K, a, d[2], d[3]).join(' '), r = K6.mescola(s, s.K, a, d[2], d[3]); t('mescola senza buchi ' + s.n, !/undefined|NaN|Infinity/.test(m)); t('verdetto ' + s.n, /non precipita niente/.test(m) === !r.precipita); if (r.precipita) { var u = new RegExp('Alla fine \\[[^\\]]+\\] = ' + NUM + ' M e \\[[^\\]]+\\] = ' + NUM + ' M').exec(m); t('concentrazioni finali ' + s.n, u && Math.abs(leggi(u[1]) / r.A - 1) < 0.006 && Math.abs(leggi(u[2]) / r.B - 1) < 0.006); } });
});
K6.COPPIE.forEach(function (k) { var m = K6.metodoSepara(k, k.c).join(' '), z = K6.separazione(k, k.c); t('separa senza buchi ' + k.id, !/undefined|NaN|Infinity/.test(m)); t('separa verdetto ' + k.id, /è efficace/.test(m) === (z.frazione <= 1e-3)); });

/* 7) 4000 domande: la risposta rifatta dai numeri scritti nel testo */
var seme = 7; function rnd() { seme = (seme * 16807) % 2147483647; return (seme - 1) / 2147483646; }
var visti = {}; function solo(s, com) { return bisLog(function (v) { return Math.pow(s.x * v, s.x) * Math.pow(s.y * v + com, s.y) - s.K; }, 1e-40, 10); }
for (var i = 0; i < 4000; i++) {
 var q = K6.domanda(rnd), u, bene = false; visti[q.tipo] = (visti[q.tipo] || 0) + 1;
 if (/undefined|NaN|Infinity/.test(q.testo + q.spiega)) { t('testo pulito: ' + q.testo + q.spiega, false); continue; }
 if (q.opzioni && !q.opzioni.some(function (o) { return o[0] === q.giusta; })) { t('risposta tra le opzioni: ' + q.testo, false); continue; }
 if (q.tipo === 'precipita') { u = new RegExp('mescolano ' + NUM + ' mL di \\S+ ' + NUM + ' M e ' + NUM + ' mL di \\S+ ' + NUM + ' M').exec(q.testo); var s = S(q.s), V = leggi(u[1]) + leggi(u[3]), Q = Math.pow(leggi(u[2]) * leggi(u[1]) / V, s.x) * Math.pow(leggi(u[4]) * leggi(u[3]) / V, s.y); bene = (Q > s.K ? 'si' : 'no') === q.giusta && (Q / s.K > 2 || Q / s.K < 0.5); }
 else if (q.tipo === 'confronta') { var a = solo(S(q.A), 0), b = solo(S(q.B), 0); bene = (a > b ? 'a' : 'b') === q.giusta && Math.abs(Math.log(a / b)) > 0.4; }
 else if (q.tipo === 'comune') bene = q.giusta === (q.cosa === 'K' ? 'ug' : solo(S(q.s), q.com) < solo(S(q.s), 0) ? 'giu' : 'su');
 else if (q.tipo === 'acqua') { var s1 = S(q.s), n = solo(s1, 0), p1 = K6.sciogli(s1, n, 200, 0), p2 = K6.sciogli(s1, q.cosa === 'solido' ? n * 2 : n, q.cosa === 'solido' ? 200 : 400, 0), g = q.cosa === 'moli' ? p2.moli / p1.moli : p2.A / p1.A; bene = q.giusta === (g > 1.001 ? 'su' : g < 0.999 ? 'giu' : 'ug') && p2.resta > 0; }
 else if (q.tipo === 'separa') { var k = K6.COPPIE.filter(function (c) { return c.id === q.k; })[0], so = k.s.map(function (n, j) { var z = S(n), A1 = z.A === k.P; return bisLog(function (v) { return Math.pow(k.c[j], A1 ? z.y : z.x) * Math.pow(v, A1 ? z.x : z.y) - z.K; }, 1e-30, 10); }); bene = q.giusta === (so[0] < so[1] ? '0' : '1'); }
 else if (q.tipo === 'inverso') { u = new RegExp('fosse ' + NUM + ' M').exec(q.testo); var z1 = S(q.s), sd = leggi(u[1]); bene = Math.abs(Math.pow(z1.x * sd, z1.x) * Math.pow(z1.y * sd, z1.y) / q.numero - 1) < 0.006 * (z1.x + z1.y); }
 else if (q.tipo === 'numero') bene = Math.abs(solo(S(q.s), q.com || 0) / q.numero - 1) < 1e-5;
 if (!bene) t('domanda ' + q.tipo + ': ' + q.testo + ' → ' + (q.giusta || q.numero), false); else ok++;
}
t('tutti i tipi di domanda', Object.keys(visti).length === 7);
console.log(ok + ' superati, ' + ko + ' falliti'); process.exit(ko ? 1 : 0);
