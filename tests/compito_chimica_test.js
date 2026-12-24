/* Compito con correzione (blocchi 4 e 5): il consiglio sull'errore è quello giusto e non svela il risultato; ogni collegamento apre un laboratorio che ha davvero quei numeri. */
'use strict';
var vm = require('vm'), fs = require('fs'), path = require('path'), ok = 0, ko = 0, B = path.join(__dirname, '../materie/chimica/');
function t(n, c) { if (c) ok++; else { ko++; if (ko < 30) console.log('FALLITO: ' + n); } }
var W = { console: console, Math: Math }; W.window = W; W.globalThis = W; W.SITO = { blocco: function () {}, risposte: function () {}, risposteProblemi: function () {} }; vm.createContext(W);
function carica(f) { vm.runInContext(fs.readFileSync(f, 'utf8'), W, { filename: f }); }
carica(path.join(__dirname, '../js/lab/lab.js')); ['b4/compito.js', 'b4/problemi.js', 'b5/problemi.js', 'b5/atlante.js', 'b5/lab_soluzioni.js', 'b5/lab_raoult.js', 'b5/lab_cilindro.js', 'b5/lab_hess.js', 'b5/lab_gibbs.js', 'b5/lab_calore.js', 'b4/atlante.js', 'b4/lab_gas.js', 'b4/lab_miscela.js', 'b4/lab_maxwell.js', 'b4/lab_reale.js', 'b4/lab_fasi.js', 'b4/lab_vapore.js'].forEach(function (f) { carica(B + f); });
var C = W.CompitoChimica._core, D = C.diagnosi, P = (W.ProblemiB4 || []).concat(W.ProblemiB5 || []), n = 0, nT = 0;
t('ci sono i problemi dei due blocchi', (W.ProblemiB4 || []).length >= 10 && W.ProblemiB5.length === 17);
P.forEach(function (p) {
 p.calc().r.forEach(function (r) {
  if (r.scelte || !r.v || !isFinite(r.v)) return; n++; var v = r.v, nome = p.id + ' ' + r.k;
  t(nome + ' segno', /segno/.test(D(-v, v, r.tol)));
  t(nome + ' ×1000', /cifre sono giuste.*10³ volte più grande/.test(D(v * 1000, v, r.tol)) && /più piccolo/.test(D(v / 1000, v, r.tol)));
  t(nome + ' ×1000 e segno', /segno/.test(D(-v * 1000, v, r.tol)) && !/segno/.test(D(v * 1000, v, r.tol)));
  t(nome + ' atm e Pa', /101,3/.test(D(v * 101.325, v, r.tol)) && /101,3/.test(D(v / 101.325, v, r.tol)));
  t(nome + ' torr', /760/.test(D(v * 760, v, r.tol))); t(nome + ' calorie', /4,184/.test(D(v / 4.184, v, r.tol)));
  t(nome + ' doppio', /doppio|273/.test(D(v * 2, v, r.tol)) && /metà|273|101/.test(D(v / 2, v, r.tol)));
  if (/^(K|°C)$/.test(r.u || '')) { nT++; t(nome + ' kelvin e Celsius', /273/.test(D(v + 273.15, v, r.tol, r.u)) && /273/.test(D(v - 273.15, v, r.tol, r.u))); }
  [v * 1.03, v * 1.4, -v * 3.3, v * 1000, v * 2, v + 273.15, 0].forEach(function (x) { var m = D(x, v, r.tol); t(nome + ' non svela il risultato', m.length > 10 && m.indexOf(C.fmt(v)) < 0 && m.indexOf(C.fmt(v, 3)) < 0 && !/NaN|undefined/.test(m)); });
  t(nome + ' quasi', /quasi|segno|inverso/.test(D(v * (1 + Math.max(0.03, (r.tol || 0.01) * 1.5)), v, r.tol)) || (r.tol || 0.01) > 0.03);
 });
});
t('risultati provati', n > 60 && nT >= 5);
/* collegamenti: strumento visibile e dati conosciuti da quel laboratorio */
var L5 = W.B5LAB, noti = {}; function ids(L) { return L.map(function (c) { return c.id; }); }
noti.colligative = ids(L5.colligative._core.COMPITI); noti.raoult = ids(L5.raoult._core.COMPITI); noti.calore = ['P5.13', 'slide 24', 'nitrato', 'corpi', 'acqua']; noti.gibbs = ids(L5.gibbs._core.PROCESSI).concat(['P5.15', 'P5.16']);
var H = L5.entalpie._core; noti.entalpie = ['P5.2', 'P5.8']; Object.keys(H).forEach(function (k) { if (Array.isArray(H[k]) && H[k][0] && H[k][0].id) noti.entalpie = noti.entalpie.concat(ids(H[k])); });
W.ProblemiB5.forEach(function (p) { t(p.id + ' ha un laboratorio', !!p.lab); var T = W.AtlasB5.tools.filter(function (x) { return x.id === p.lab[0] && !x.nascosto; })[0]; t(p.id + ': strumento ' + p.lab[0], !!T); t(p.id + ': dati ' + p.lab[1], noti[p.lab[0]].indexOf(p.lab[1]) >= 0); });
W.ProblemiB4.forEach(function (p) { t(p.id + ' ha un laboratorio', !!p.lab); var T = W.AtlasB4.tools.filter(function (x) { return x.id === p.lab[0] && !x.nascosto; })[0]; t(p.id + ': strumento ' + p.lab[0], !!T); t(p.id + ': dati ' + p.lab[1], ids(W.B4LAB[p.lab[0]]._core.COMPITI).indexOf(p.lab[1]) >= 0); });
console.log('Compito con correzione (chimica): ' + ok + ' ok, ' + ko + ' falliti'); process.exitCode = ko ? 1 : 0;
