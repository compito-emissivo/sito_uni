/* Laboratorio delle soluzioni (B5): masse molari dalle masse atomiche, conti rifatti qui da zero, risultati di slide e compiti,
 * domande "Prevedi" rilette dal testo e ricalcolate. */
'use strict';
var B = require('../materie/chimica/b5/lab_soluzioni.js')._core, ok = 0, ko = 0;
function t(n, c) { if (c) ok++; else { ko++; if (ko < 40) console.log('FALLITO: ' + n); } }
function vic(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-9) * Math.abs(b) + 1e-15); }
var AT = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.990, Mg: 24.305, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078 };
/* formula grezza e ioni di ogni soluto, scritti qui a parte */
var F = { 'glucosio': [{ C: 6, H: 12, O: 6 }, 1], 'saccarosio': [{ C: 12, H: 22, O: 11 }, 1], 'urea': [{ C: 1, O: 1, N: 2, H: 4 }, 1], 'glicole etilenico': [{ C: 2, H: 6, O: 2 }, 1], 'NaCl': [{ Na: 1, Cl: 1 }, 2], 'KCl': [{ K: 1, Cl: 1 }, 2], 'CaCl₂': [{ Ca: 1, Cl: 2 }, 3], 'MgCl₂': [{ Mg: 1, Cl: 2 }, 3], 'Na₂SO₄': [{ Na: 2, S: 1, O: 4 }, 3] };
Object.keys(F).forEach(function (n) { var s = B.sol(n), M = Object.keys(F[n][0]).reduce(function (a, k) { return a + AT[k] * F[n][0][k]; }, 0); t('c’è ' + n, !!s); vic('massa molare ' + n, s.M, M, 4e-4); t('ioni ' + n, s.nu === F[n][1] && s.p.reduce(function (a, p) { return a + p[1]; }, 0) === s.nu); t('neutro ' + n, s.p.reduce(function (a, p) { return a + p[1] * p[2]; }, 0) === 0); });
t('acido debole neutro', B.sol('acido debole HA').p.reduce(function (a, p) { return a + p[1] * p[2]; }, 0) === 0);
B.SOLUTI.forEach(function (s) { t('nome unico ' + s.n, B.SOLUTI.filter(function (q) { return q.n === s.n; }).length === 1); });

/* 1) crioscopia, ebullioscopia, ghiaccio */
[['NaCl', 5, 200], ['CaCl₂', 1, 200], ['glucosio', 36, 500], ['Na₂SO₄', 12, 750]].forEach(function (d) { var s = B.sol(d[0]), o = B.gelo(s, d[1], d[2], 0), np = d[1] / s.M * F[d[0]][1]; vic(d[0] + ' ΔTcr', o.dTc, 1.86 * np / (d[2] / 1000)); vic(d[0] + ' ΔTeb', o.dTe, 0.512 * np / (d[2] / 1000)); });
[0, 0.1, 0.5, 1].forEach(function (a) { vic('i di HA, α = ' + a, B.iDi(B.sol('acido debole HA'), a), (1 - a) + 2 * a); });
/* il ghiaccio: il liquido rimasto deve congelare proprio a T (bilancio delle particelle) */
[0.05, 0.2, 1, 3].forEach(function (mp) { for (var k = 1; k < 12; k++) { var T = -1.86 * mp * (0.7 + 0.37 * k), f = B.fase(mp, T); if (T > -1.86 * mp) t('sopra Tcr è liquida', f.stato === 'liquido' && f.ghiaccio === 0); else { t('misto', f.stato === 'misto' && f.ghiaccio > 0 && f.ghiaccio < 1); vic('molalità del liquido rimasto', 1.86 * mp / (1 - f.ghiaccio), -T); } } });
t('acqua pura sotto zero è tutta ghiaccio', B.fase(0, -0.1).stato === 'ghiaccio' && B.fase(0, -0.1).ghiaccio === 1); t('acqua pura a 0 °C liquida', B.fase(0, 0).stato === 'liquido'); t('acqua pura bolle a 100', B.fase(0, 100).stato === 'bolle'); t('soluzione a 100 °C non bolle', B.fase(0.2, 100).stato === 'liquido'); t('bolle a Teb', B.fase(0.2, 100 + 0.512 * 0.2).stato === 'bolle');

/* 2) tensione di vapore: particelle contate una per una */
[['NaCl', 5.14, 200, 4.62], ['CaCl₂', 1, 200, 23.8], ['glucosio', 100, 1000, 28.35]].forEach(function (d) { var s = B.sol(d[0]), v = B.vapore(s, d[1], d[2], 0, d[3]), np = d[1] / s.M * F[d[0]][1], nw = d[2] / 18.015; vic(d[0] + ' P = x(H₂O)·P°', v.P, nw / (nw + np) * d[3]); vic(d[0] + ' ΔP + P = P°', v.dP + v.P, d[3]); });

/* 3) osmosi: all'equilibrio la differenza di π è la pressione applicata, il soluto non passa, l'acqua si conserva */
[[0, 0.111, 25, 0.5], [0.3, 0.3, 25, 0], [0.2, 0.6, 37, 3], [0.1, 0.5, 10, 0], [0.4, 0.1, 25, 2]].forEach(function (d) { var v = B.equilibrio(d[0], d[1], d[2], d[3]), RT = 0.08206 * (d[2] + 273.15), pd = d[1] / v * RT, ps = d[0] / (2 - v) * RT; if (v > 0.002 && v < 1.998) t('equilibrio ' + d, Math.abs(pd - ps - d[3]) < 1e-6); if (d[3] === 0 && v < 1.99) t('senza pressione stessa concentrazione ' + d, Math.abs(d[1] / v - d[0] / (2 - v)) < 1e-6 || d[0] === 0); });
t('acqua verso la soluzione più concentrata', B.spinta(0.1, 0.3, 25, 1) > 0 && B.spinta(0.3, 0.1, 25, 1) < 0 && Math.abs(B.spinta(0.3, 0.3, 25, 1)) < 1e-12); vic('π di 0,111 M', B.pigreco(0.111, 25), 0.111 * 0.08206 * 298.15);

/* 4) risultati di slide, appunti e compiti */
vic('slide 28: 7,86 g di NaCl', B.gelo(B.sol('NaCl'), 7.86, 1000, 0).dTc, 0.5, 0.002); vic('slide 28: CaCl₂ 9,94 g', 0.5 / 1.86 / 3 * B.sol('CaCl₂').M, 9.94, 0.002); vic('appunti p. 183 HX', B.gelo(B.sol('acido debole HA'), 0.2 * 60.05, 1000, 0.1).dTc, 0.41, 0.01); vic('appunti p. 184 π', B.pigreco(5 / 180.16 / 0.25, 25), 2.7, 0.01);
vic('slide 14: 28,07 torr', B.vapore(B.sol('glucosio'), 100, 1000, 0, 28.35).P, 28.07, 0.0004); var x22 = B.sol('soluto ignoto'); x22.M = 58.69; vic('slide 22: P = 4,512 con M = 58,69', B.vapore(x22, 15.6, 200, 0, 4.62).P, 4.512, 2e-5); vic('compito 30/01/2026', B.vapore(B.sol('NaCl'), 5.14, 200, 0, 4.62).P, 4.548, 2e-5); t('stessa massa di CaCl₂: P meno ridotta', B.vapore(B.sol('CaCl₂'), 5.14, 200, 0, 4.62).P > 4.548);
vic('P5.10 a: 2,50 mmHg', B.pigreco(1.344e-4, 25) * 760, 2.5, 0.001); vic('P5.10 b isotonica', B.pigreco(2 * 0.15, 25), B.pigreco(0.3, 25)); vic('P5.9 a', B.gelo(B.sol('glicole etilenico'), 25, 75, 0).dTc, 1.86 * 25 / 62.07 / 0.075); vic('P5.14 a', B.gelo(B.sol('CaCl₂'), 1, 200, 0).dTc, 0.251, 0.002);
/* i compiti pronti esistono nei dati e usano strumenti giusti */
(function () { var d = require('fs').readFileSync(__dirname + '/../materie/chimica/b5/problemi.js', 'utf8'); B.COMPITI.forEach(function (c) { if (c.id[0] === 'P') t('problema ' + c.id, d.indexOf(c.id.split(' ')[0]) >= 0); t('soluto di ' + c.id, c.e === 'osmosi' ? !!B.sol(c.d[0]) : !!B.sol(c.s)); t('id unico ' + c.id, B.COMPITI.filter(function (q) { return q.id === c.id; }).length === 1); }); })();

/* 5) domande: si rilegge il testo e si rifà il conto */
function n(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-')); }
function M0(nome) { var f = F[nome]; return Object.keys(f[0]).reduce(function (a, k) { return a + AT[k] * f[0][k]; }, 0); }
var sem = 7, visti = {}; function rnd() { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; }
for (var q0 = 0; q0 < 6000; q0++) {
 var q = B.domanda(rnd), x = q.testo, m, a; visti[q.tipo] = (visti[q.tipo] || 0) + 1;
 t('spiegazione ' + q.tipo, q.spiega && !/NaN|undefined|Infinity/.test(q.testo + q.spiega + JSON.stringify(q.opzioni || ''))); t('strumento ' + q.tipo, ['colcong', 'colvh', 'colosm', 'colvap'].indexOf(q.sotto) >= 0); if (q.opzioni) t('una sola giusta ' + q.tipo, q.opzioni.filter(function (o) { return o[0] === q.giusta; }).length === 1 && new Set(q.opzioni.map(function (o) { return o[1]; })).size === q.opzioni.length);
 if (q.tipo === 'confronta') { var v = q.opzioni.map(function (o) { m = /^(.+) ([\d,]+) mol\/kg$/.exec(o[1]); return F[m[1]][1] * n(m[2]); }), mx = Math.max.apply(null, v); t('confronta', v[+q.giusta] === mx && v.filter(function (z) { return z > mx * 0.88; }).length === 1); }
 else if (q.tipo === 'i') { m = /van ’t Hoff i di (.+) in acqua/.exec(x); t('i ' + m[1], +q.giusta === F[m[1]][1]); }
 else if (q.tipo === 'debole') { m = /α = ([\d,]+)/.exec(x); vic('debole', q.numero, 1 + n(m[1])); }
 else if (q.tipo === 'dT') { m = /sciolgono (\d+) g di (.+) \(M = ([\d,]+) g\/mol\) in (\d+) g/.exec(x); a = +m[1] / M0(m[2]) * F[m[2]][1] / (+m[4] / 1000); vic('dT', q.numero, /ebollizione/.test(x) ? 0.512 * a : -1.86 * a, 1e-3); }
 else if (q.tipo === 'massa') { m = /grammi di (.+) \(M = ([\d,]+) g\/mol\) servono per abbassare di ([\d,]+) °C il punto di congelamento di (\d+) g/.exec(x); vic('massa', q.numero, n(m[3]) / 1.86 * (+m[4] / 1000) / F[m[1]][1] * M0(m[1]), 1e-3); }
 else if (q.tipo === 'ghiaccio') { if (q.cosa === 'quanto') { m = /soluzione di (.+) ([\d,]+) mol\/kg .* La si porta a −([\d,]+) °C/.exec(x); a = 1 - 1.86 * F[m[1]][1] * n(m[2]) / n(m[3]); var g = q.opzioni.filter(function (o) { return o[0] === q.giusta; })[0][1]; vic('ghiaccio ' + g, a, { 'metà': 0.5, 'tre quarti': 0.75 }[g], 0.01); } else t('ghiaccio', q.giusta === 'a'); }
 else if (q.tipo === 'dP') { m = /sciolgono (\d+) g di (.+) \(M = [\d,]+ g\/mol\) in (\d+) g d’acqua a \d+ °C, dove P°\(H₂O\) = ([\d,]+) mmHg/.exec(x); a = +m[1] / M0(m[2]) * F[m[2]][1]; vic('dP', q.numero, a / (a + +m[3] / 18.015) * n(m[4]), 1e-3); t('soluzione diluita: x/(1−x) entro la tolleranza', a / (+m[3] / 18.015) * n(m[4]) / q.numero - 1 <= q.toll); }
 else if (q.tipo === 'stessaMassa') { v = q.opzioni.map(function (o) { return F[o[1]][1] / M0(o[1]); }); t('stessaMassa', v[+q.giusta] > v[1 - q.giusta]); }
 else if (q.tipo === 'verso') { m = /separa (.+) ([\d,]+) M \(a sinistra\) da (.+) ([\d,]+) M \(a destra\)/.exec(x); a = F[m[3]][1] * n(m[4]) - F[m[1]][1] * n(m[2]); t('verso', q.giusta === (Math.abs(a) < 1e-9 ? 'n' : a > 0 ? 'd' : 's')); }
 else if (q.tipo === 'pi') { m = /soluzione ([\d,]+) M di (.+) a (\d+) °C/.exec(x); vic('pi', q.numero, F[m[2]][1] * n(m[1]) * 0.08206 * (+m[3] + 273.15)); }
 else if (q.tipo === 'isotonica') { m = /soluzione di (.+) per essere isotonica con (.+) ([\d,]+) M/.exec(x); vic('isotonica', q.numero, F[m[2]][1] * n(m[3]) / F[m[1]][1]); }
 else if (q.tipo === 'molalita') { m = /sciolgono (\d+) g di (.+) \(M = [\d,]+ g\/mol\) in (\d+) g/.exec(x); vic('molalità', q.numero, +m[1] / M0(m[2]) / (+m[3] / 1000), 1e-3); }
 else t('tipo sconosciuto ' + q.tipo, false);
}
t('12 tipi di domanda', Object.keys(visti).length === 12);
/* metodo scritto passo passo: nessun numero mancante */
B.SOLUTI.forEach(function (s) { [B.metodoGelo(s, 3, 250, 0.2), B.metodoVapore(s, 3, 250, 0.2, 23.8), B.metodoOsmosi(null, 0, s, 0.1, 25, 0.2), B.metodoOsmosi(B.sol('NaCl'), 0.1, s, 0.1, 25, 0.2)].forEach(function (P) { P.forEach(function (r) { t('passo ' + s.n, r && !/NaN|undefined|Infinity/.test(r)); }); }); });

console.log(ko ? ko + ' FALLITI su ' + (ok + ko) : ok + ' test OK'); process.exit(ko ? 1 : 0);
