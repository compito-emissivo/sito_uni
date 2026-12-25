/* Laboratorio della tensione di vapore (B4): curve contro valori di riferimento, recipiente chiuso rifatto per bisezione, retta di Clausius-Clapeyron con un'altra formula, domande rilette dal testo. */
'use strict';
var B = require('../materie/chimica/b4/lab_vapore.js')._core, Mi = require('../materie/chimica/b4/lab_miscela.js')._core, ok = 0, ko = 0, K0 = 273.15;
function t(n, c) { if (c) ok++; else { ko++; if (ko < 40) console.log('FALLITO: ' + n); } }
function vic(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-9) * Math.abs(b) + 1e-12); }
var sem = 20261224; function rnd() { sem = (sem + 0x6D2B79F5) | 0; var z = Math.imul(sem ^ (sem >>> 15), 1 | sem); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; }
var SU = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };
function n(s) { s = String(s).replace(/[−–]/g, '-').replace('+', '').replace(',', '.'); var m = /^(-?[\d.]+)·10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)$/.exec(s); return m ? parseFloat(m[1]) * Math.pow(10, parseInt(m[2].split('').map(function (c) { return SU[c]; }).join(''), 10)) : parseFloat(s); }
function pulito(x) { return x && !/NaN|undefined|Infinity/.test(typeof x === 'string' ? x : JSON.stringify(x)); }
var i, j, q, r, o;

/* 1) tensioni di vapore: valori di riferimento in mmHg ogni 10 °C da 0 a 110 (CoolProp 6: per l'acqua IAPWS-95) */
var RIF = {
 H2O: [4.584, 9.212, 17.546, 31.855, 55.392, 92.647, 149.61, 234.03, 355.64, 526.41, 760.7, 1075.43], C2H5OH: [12.014, 23.615, 44.073, 78.51, 134.11, 220.571, 350.54, 540, 808.61, 1179.91, 1681.45, 2344.72],
 C6H6: [26.379, 45.554, 75.228, 119.4, 182.931, 271.567, 391.92, 551.47, 758.45, 1021.87, 1351.4, 1757.3], C3H6O: [69.749, 115.916, 184.977, 284.727, 424.397, 614.655, 867.57, 1196.54, 1616.25, 2142.56, 2792.48, 3584.1],
 C4H10O: [185.562, 291.404, 441.255, 646.962, 921.769, 1280.193, 1737.88, 2311.48, 3018.54, 3877.44, 4907.38, 6128.5] };
var TB = { H2O: [99.974, 40.651], C2H5OH: [78.42, 39.14], C6H6: [80.066, 30.749], C3H6O: [56.075, 29.122], C4H10O: [34.454, 26.548] };
B.LIQ.forEach(function (A) {
 RIF[A.id].forEach(function (P, k) { vic(A.nome + ' a ' + k * 10 + ' °C', B.pv(A.id, K0 + k * 10), P, A.id === 'H2O' ? 2e-3 : 0.012); }); vic('bolle: ' + A.nome, A.Tb, TB[A.id][0], 3e-3); vic('ΔHv: ' + A.nome, A.dH, TB[A.id][1], A.id === 'C2H5OH' ? 0.015 : 6e-3); /* etanolo: le tabelle (CRC) danno 38,6 */
 vic('a 1 atm bolle a Tb', B.teb(A.id, 760) - K0, TB[A.id][0], 5e-3); for (i = 0; i < 40; i++) { var P = 12 + rnd() * 2200; vic('teb è l’inversa di pv', B.pv(A.id, B.teb(A.id, P)), P, 1e-6); } t('cresce sempre', RIF[A.id].every(function (_, k) { return !k || B.pv(A.id, K0 + k * 10) > B.pv(A.id, K0 + k * 10 - 5); }));
 /* ΔHv ricavato dalla pendenza della curva: gas ideale, quindi un po' più alto del vero */ var T = A.Tb + K0; r = 8.314462 * T * T * Math.log(B.pv(A.id, T + 1) / B.pv(A.id, T - 1)) / 2000; t('ΔHv dalla pendenza: ' + A.nome + ' ' + r, r > A.dH && r < A.dH * 1.08);
});
for (i = 2; i < 110; i += 9) vic('la stessa acqua delle miscele', B.pv('H2O', i + K0), Mi.pvAcqua(i), 1e-6);

/* 2) pressione e quota: atmosfera standard ISA (Pa) */
[[0, 101325], [500, 95461], [1000, 89876], [2000, 79501], [3000, 70121], [4000, 61660], [5000, 54048], [7000, 41105], [9000, 30800]].forEach(function (p) { vic('ISA a ' + p[0] + ' m', B.pQuota(p[0]) * 101325, p[1], 2e-3); t('quota inversa', Math.abs(B.quota(B.pQuota(p[0])) - p[0]) < 1); });

/* 3) recipiente chiuso: bisezione sulle moli di vapore */
function eq(id, nn, V, T) { var Pv = B.pv(id, T) / 760, a = 0, b = nn; if (nn * 0.082057 * T / V <= Pv) return { P: nn * 0.082057 * T / V * 760, ng: nn, sat: false }; for (var k = 0; k < 80; k++) { var c = (a + b) / 2; if (c * 0.082057 * T / V < Pv) a = c; else b = c; } return { P: Pv * 760, ng: a, sat: true }; }
var sa = 0, se = 0; for (i = 0; i < 4000; i++) {
 var A = B.LIQ[i % 5], nn = 0.01 + rnd() * 0.29, V = 0.5 + rnd() * 9.5, T = K0 + rnd() * 110; q = eq(A.id, nn, V, T); o = B.chiuso(A.id, nn, V, T); if (Math.abs(o.secca / o.Pv - 1) < 1e-3) continue; o.sat ? sa++ : se++; t('sat', !!o.sat === q.sat); vic('P', o.P, q.P, 2e-4); vic('moli di vapore', o.ng, q.ng, 2e-4); vic('le moli si conservano', o.ng + o.nl, nn, 1e-9); t('P mai sopra la tensione di vapore', o.P <= o.Pv * (1 + 1e-9));
 if (i % 8 === 0) { var g = rnd() * nn, d0 = g - o.ng, x = g, segno = d0; for (j = 0; j < 100; j++) { var y = B.rilassa(A.id, nn, V, T, x, 0.1); t('il ritorno non scavalca', (y - o.ng) * segno >= -1e-12 && Math.abs(y - o.ng) <= Math.abs(x - o.ng) + 1e-12 && y >= 0 && y <= nn + 1e-12); x = y; } t('dopo 10 s è all’equilibrio', Math.abs(x - o.ng) < nn * 0.002); }
}
t('provati tutti e due i casi: ' + sa + ', ' + se, sa > 600 && se > 600);

/* 4) Clausius-Clapeyron con i logaritmi decimali e R in calorie */
function cc(dH, T1, P1, T2) { return P1 * Math.pow(10, -(dH * 1000 / 4.184) / (2.302585 * 1.98709) * (1 / T2 - 1 / T1)); }
for (i = 0; i < 500; i++) { var dH = 15 + rnd() * 45, T1 = 290 + rnd() * 110, T2 = 275 + rnd() * 125, P1 = 50 + rnd() * 900; if (Math.abs(T1 - T2) < 1) continue; var P2 = B.p2(dH, T1, P1, T2); vic('P₂', P2, cc(dH, T1, P1, T2), 2e-4); vic('T₂ torna', B.t2(dH, T1, P1, P2), T2, 1e-9); vic('ΔHv torna', B.dHv(T1, P1, T2, P2), dH, 1e-9); t('più freddo, meno pressione', (T2 < T1) === (P2 < P1)); }
vic('P4.8 a: 0,352 atm', B.p2(33, 353.15, 1, 323.15), 0.352, 2e-3); vic('P4.8 b: 326,2 K', B.t2(33, 353.15, 760, 300), 326.17, 1e-4); vic('acqua a 90 °C: 0,70 atm', B.p2(40.8, 373, 1, 363), 0.70, 0.01);
B.LIQ.forEach(function (A) { [-15, -8, 6].forEach(function (d) { vic('vicino a Tb la retta segue la curva misurata: ' + A.nome + ' ' + d, B.p2(A.dH, A.Tb + K0, 760, A.Tb + K0 + d), B.pv(A.id, A.Tb + K0 + d), d < -10 ? 0.045 : 0.022); }); });

/* 5) compiti: gli stessi dati del blocco; svolgimenti con i numeri giusti */
B.COMPITI.forEach(function (c) { t('compito ' + c.id, pulito(c) && /^(bolle|retta)$/.test(c.e) && (c.e === 'bolle' ? B.liq(c.s) && c.Pe > 0 && c.T > K0 : c.T2 > K0 && (c.l !== 'mio' || c.dH && c.T1 && c.P1))); });
var dati = require('fs').readFileSync(__dirname + '/../materie/chimica/b4/problemi.js', 'utf8'), p48 = B.COMPITI.filter(function (c) { return c.id === 'P4.8'; })[0]; t('P4.8: 33 kJ/mol, 80 °C e 50 °C come nel problema', p48.dH === 33 && p48.T1 === 353.15 && p48.T2 === 323.15 && /33/.test(dati) && /353[.,]15|80/.test(dati));
for (i = 0; i < 400; i++) {
 A = B.LIQ[i % 5]; T = K0 + Math.round(rnd() * 100); nn = Math.round(1 + rnd() * 29) / 100; V = Math.round(5 + rnd() * 95) / 10; o = eq(A.id, nn, V, T); r = B.metodoChiuso(A.id, nn, V, T); t('svolgimento chiuso', r.every(pulito)); vic('P scritta', n(/P = ([\d,]+) mmHg|questa, ([\d,]+) mmHg/.exec(r[2]).slice(1).filter(Boolean)[0]), o.P, 6e-3);
 var Pe = Math.round(3 + rnd() * 200) / 100; r = B.metodoBolle(A.id, T, Pe); t('svolgimento ebollizione', r.every(pulito)); vic('Tb scritta', n(/ a (−?[\d,]+) °C: è la temp/.exec(r[3])[1]) + K0, B.teb(A.id, Pe * 760), 3e-4); t('bolle o no', /non bolle/.test(r[2]) === (B.pv(A.id, T) < Pe * 760 * 0.998));
 dH = Math.round(200 + rnd() * 350) / 10; T1 = K0 + Math.round(30 + rnd() * 90); T2 = K0 + Math.round(5 + rnd() * 120); if (Math.abs(T1 - T2) < 2) continue; r = B.metodoRetta(dH, T1, 760, T2); t('svolgimento retta', r.every(pulito)); vic('esponente scritto', n(/ = (\S+?)\.$/.exec(r[2])[1]), Math.log(cc(dH, T1, 1, T2)), 2e-3); vic('P₂ scritta', n(/= ([\d,]+) mmHg/.exec(r[3])[1]), cc(dH, T1, 760, T2), 6e-3);
}

/* 6) domande rilette dal testo */
var visti = {}, NOM = { acqua: 'H2O', etanolo: 'C2H5OH', benzene: 'C6H6', acetone: 'C3H6O', 'etere etilico': 'C4H10O' }, DEL = { 'dell’acqua': 'H2O', 'dell’etanolo': 'C2H5OH', 'del benzene': 'C6H6', 'dell’acetone': 'C3H6O', 'dell’etere etilico': 'C4H10O' }, primo = {};
function interp(id, tc) { var L = RIF[id], k = Math.min(10, Math.floor(tc / 10)), a = 1 / (K0 + k * 10), b = 1 / (K0 + k * 10 + 10), x = (1 / (K0 + tc) - a) / (b - a); return Math.exp(Math.log(L[k]) + x * Math.log(L[k + 1] / L[k])); }
function scelta(d) { return d.opzioni.filter(function (o) { return o[0] === d.giusta; })[0][1]; }
for (i = 0; i < 12000; i++) {
 var d = B.domanda(rnd), X = d.testo; visti[d.tipo] = 1 + (visti[d.tipo] || 0); t('pulita ' + d.tipo, pulito(d) && /^vap(press|cc)$/.test(d.sotto) && /^(chiuso|bolle|retta)$/.test(d.e) && d.spiega.length > 20);
 if (d.opzioni) { t('una giusta ' + d.tipo, d.opzioni.filter(function (o) { return o[0] === d.giusta; }).length === 1); t('opzioni diverse: ' + X, d.opzioni.map(function (o) { return o[1]; }).every(function (o, k, l) { return l.indexOf(o) === k; })); if (d.opzioni.length === 4) { primo[d.tipo] = primo[d.tipo] || {}; primo[d.tipo][d.opzioni.map(function (o) { return o[0]; }).indexOf(d.giusta)] = 1; } } else t('numero', isFinite(d.numero) && d.toll > 0 && d.unita);
 if (d.e === 'chiuso') t('sta nella figura', d.V >= 0.5 && d.V <= 10 && d.n > 0 && d.n <= 0.3 && d.T <= B.liq(d.s).Tb + 10 + K0 + 0.5 && d.T >= K0);
 if (d.tipo === 'volume' || d.tipo === 'comprimi') { r = +/equilibrio a (\d+) °C/.exec(X)[1]; vic('T', d.T, r + K0); t('c’è liquido prima e dopo', eq('H2O', d.n, d.V, d.T).sat && eq('H2O', d.n, d.dopo.V, d.T).sat && d.giusta === (d.tipo === 'volume' ? '=' : 'c')); vic('P scritta', n(/(?:vapore,|torna a) ([\d,]+) mmHg/.exec(d.spiega)[1]), interp('H2O', r), 0.01); }
 else if (d.tipo === 'quantita') { r = +/a (\d+) °C/.exec(X)[1]; t('quantità', d.giusta === '=' && eq('H2O', d.n, d.V, r + K0).sat && eq('H2O', d.n / 2, d.V, r + K0).sat); }
 else if (d.tipo === 'temp') { r = /da (\d+) a (\d+) °C/.exec(X); q = interp('H2O', +r[2]) / interp('H2O', +r[1]); t('volte: ' + q + ' ' + scelta(d), Math.abs(+/circa (\d+) volte/.exec(scelta(d))[1] - q) < 0.6); t('le altre sono lontane', d.opzioni.every(function (o) { var m = /di ([\d,]+) volte, come/.exec(o[1]); return !m || Math.abs(n(m[1]) / q - 1) > 0.15; })); t('sempre liquido', eq('H2O', d.n, d.V, d.dopo.T).sat); }
 else if (d.tipo === 'equil') t('equilibrio dinamico', scelta(d) === 'ne evaporano quante ne condensano');
 else if (d.tipo === 'secco') { r = /^Metti (\S+) mol di acqua in (\d+),0 L vuoti a (\d+) °C \(tensione di vapore (\S+) mmHg\)/.exec(X); q = eq('H2O', n(r[1]), +r[2], +r[3] + K0); vic('tensione data', n(r[4]), interp('H2O', +r[3]), 0.01); j = /^(.*) e P = (\S+) mmHg/.exec(scelta(d)); t('liquido? ' + X, (j[1] === 'c’è liquido') === q.sat && (j[1] === 'è tutto vapore') === !q.sat); vic('P: ' + X, n(j[2]), q.P, 0.01); t('le due pressioni sono diverse', new Set(d.opzioni.map(function (o) { return o[1].split('P = ')[1]; })).size === 2); vic('figura', d.n * 1000 + d.V + d.T, n(r[1]) * 1000 + +r[2] + +r[3] + K0); }
 else if (d.tipo === 'volatile') { r = /tensione di vapore (.+?) è (\S+) mmHg, quella (.+?) (\S+) mmHg/.exec(X); q = [DEL[r[1]], DEL[r[3]]]; vic('dato 1', n(r[2]), interp(q[0], 25), 0.02); vic('dato 2', n(r[4]), interp(q[1], 25), 0.02); t('chi ha P minore bolle più in alto: ' + X, d.giusta === (n(r[2]) < n(r[4]) ? q[0] : q[1]) && TB[d.giusta][0] === Math.max(TB[q[0]][0], TB[q[1]][0])); }
 else if (d.tipo === 'monte') { r = n(/\((\S+) atm\)/.exec(X)[1]); t('monte', d.giusta === (r < 1 ? 'm' : 'p')); j = n(/succede a (−?\d+) °C/.exec(d.spiega)[1]); if (j <= 105) vic('la T scritta dà quella pressione', interp('H2O', j), r * 760, 0.03); else t('pentola: ' + j, j === 121); r = /a (\d+) m/.exec(X); if (r) vic('quota', B.pQuota(+r[1]), d.Pe, 1e-9); }
 else if (d.tipo === 'bolleono') { r = /^A (\d+) °C la tensione di vapore (.+?) è (\S+) mmHg\. La pressione esterna è (\S+) atm/.exec(X); q = DEL[r[2]]; if (+r[1] <= 110) vic('tensione scritta: ' + X, n(r[3]), interp(q, +r[1]), 0.02); t('bolle? ' + X, d.giusta === (n(r[3]) > n(r[4]) * 760 ? 's' : 'e')); vic('figura', d.Pe, n(r[4])); vic('T figura', d.T, +r[1] + K0); }
 else if (d.tipo === 'def') t('definizione', scelta(d) === 'quando la tensione di vapore uguaglia la pressione esterna'); else if (d.tipo === 'panni') t('panni', scelta(d) === 'l’acqua evapora dalla superficie a ogni temperatura');
 else if (d.tipo === 'pvap') { r = /bolle a (\S+) °C a 1 atm e ha ΔHv = (\S+) kJ\/mol.*vapore a (\S+) °C/.exec(X); q = cc(n(r[2]), n(r[1]) + K0, 760, n(r[3]) + K0); vic('pvap: ' + X, d.numero, q, 5e-4); vic('risultato scritto', n(/ = (\S+) mmHg\.$/.exec(d.spiega)[1]), q, 6e-3); vic('figura', d.T2 + d.T1 + d.dH, n(r[1]) + n(r[2]) + n(r[3]) + 2 * K0); }
 else if (d.tipo === 'tvap') { r = /bolle a (\S+) °C a 1 atm e ha ΔHv = (\S+) kJ\/mol.*vale (\d+) mmHg/.exec(X); vic('la T trovata dà la pressione chiesta: ' + X, cc(n(r[2]), n(r[1]) + K0, 760, d.numero + K0), +r[3], 1e-3); vic('T scritta', n(/K = (\S+) °C\.$/.exec(d.spiega)[1]), d.numero, 2e-2); }
 else if (d.tipo === 'dhv') { r = /vapore (\S+) mmHg a (\S+) °C e bolle a (\S+) °C/.exec(X); q = 2.302585 * 1.98709 * 4.184 / 1000 * Math.log10(760 / n(r[1])) / (1 / (n(r[2]) + K0) - 1 / (n(r[3]) + K0)); vic('ΔHv: ' + X, d.numero, q, 5e-4); vic('ΔHv scritto', n(/ = (\S+) kJ\/mol\.$/.exec(d.spiega)[1]), q, 6e-3); }
 else if (d.tipo === 'pend') t('pendenza', scelta(d) === '−ΔHv/R'); else if (d.tipo === 'ripida') { r = /ripida: (.+?) \(ΔHv = (\S+) kJ\/mol\) o (.+?) \((\S+) kJ\/mol\)/.exec(X); t('ripida: ' + X, d.giusta === NOM[n(r[2]) > n(r[4]) ? r[1] : r[3]]); vic('ΔHv scritto', n(r[2]), TB[NOM[r[1]]][1], 0.015); }
 else if (d.tipo === 'errore') { r = /= ([−+])(\d+(?:,\d+)?)\/(\S+?)·\(1\/(\d+) − 1\/(\d+)\)/.exec(X); q = r[1] === '+' ? 's' : n(r[2]) < 1000 ? 'j' : r[3] !== '8,314' ? 'r' : +r[4] < 200 ? 'k' : '?'; t('errore: ' + X, d.giusta === q); }
 else t('tipo sconosciuto ' + d.tipo, false);
}
t('17 tipi: ' + Object.keys(visti).length, Object.keys(visti).length === 17); Object.keys(primo).forEach(function (k) { t('la giusta cambia posto: ' + k, Object.keys(primo[k]).length >= (k === 'errore' ? 3 : 4)); });
console.log(ko ? ko + ' FALLITI su ' + (ok + ko) : ok + ' test OK'); process.exit(ko ? 1 : 0);
