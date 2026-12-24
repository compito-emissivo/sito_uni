/* Laboratorio dei calorimetri: conti rifatti per un'altra strada (integrali numerici, dati ricopiati qui) e domande rilette dal testo. */
var B = require('../materie/chimica/b5/lab_calore.js')._core, assert = require('assert'), n = 0, K0 = 273.15;
function ok(c, m) { n++; if (!c) throw new Error('NO: ' + m); }
function vicino(a, b, t, m) { ok(Math.abs(a - b) <= t, m + ': ' + a + ' invece di ' + b); }
var seme = 20261224; function rnd() { seme = (seme * 1664525 + 1013904223) % 4294967296; return seme / 4294967296; }
function N(s) { return parseFloat(s.replace(/\s/g, '').replace('−', '-').replace('+', '').replace(',', '.')); }
/* tabelle ricopiate a mano: J/(g·K), g/mol, kJ/mol */
var CS = { acqua: 4.184, etanolo: 2.44, ghiaccio: 2.09, alluminio: 0.9, ferro: 0.45, nichel: 0.46, rame: 0.385, argento: 0.235, piombo: 0.13 };
var COMB = { benzene: [6 * 12.011 + 6 * 1.008, -3267, 6 - 7.5], 'acido benzoico': [7 * 12.011 + 6 * 1.008 + 2 * 15.999, -3227, 7 - 7.5], naftalene: [10 * 12.011 + 8 * 1.008, -5157, 10 - 12], etanolo: [2 * 12.011 + 6 * 1.008 + 15.999, -1366.9, 2 - 3], glucosio: [6 * 12.011 + 12 * 1.008 + 6 * 15.999, -2808, 0], 'zucchero da tavola': [12 * 12.011 + 22 * 1.008 + 11 * 15.999, -5645, 0] };
var SA = { 'NH₄NO₃': [2 * 14.007 + 4 * 1.008 + 3 * 15.999, 28.05], 'CaCl₂': [40.078 + 2 * 35.45, -81.3], NaOH: [22.99 + 15.999 + 1.008, -44.5], 'KNO₃': [39.098 + 14.007 + 3 * 15.999, 34.9], NaCl: [22.99 + 35.45, 3.9] };
function entropia(C, a, b) { var s = 0, k = 2000, d = (b - a) / k; for (var i = 0; i < k; i++) s += C * d / (a + K0 + (i + 0.5) * d); return s; }

/* dati */
B.METALLI.forEach(function (m) { ok(CS[m.nome] === m.c, 'c di ' + m.nome); }); B.SOST.forEach(function (s) { ok(CS[s.nome] === s.c, 'c di ' + s.nome); ok(s.lim <= 100 || s.lim <= 327, 'il ' + s.nome + ' non fonde'); });
B.BRUCIA.forEach(function (b) { var q = COMB[b.nome]; vicino(b.M, q[0], 0.02, 'M di ' + b.nome); vicino(b.dH, q[1], 1e-9, 'ΔH di ' + b.nome); vicino(b.dn, q[2], 1e-9, 'Δn di ' + b.nome); });
B.SALI.forEach(function (s) { var q = SA[s.f]; vicino(s.M, q[0], 0.02, 'M di ' + s.f); vicino(s.dH, q[1], 1e-9, 'ΔH di ' + s.f); var o = B.sciogli(s, s.max, 100); ok(20 + o.dT > -12 && 20 + o.dT < 75, 'temperatura credibile con tanto ' + s.f + ': ' + (20 + o.dT)); });
/* ΔH di combustione dell'etanolo e del benzene dalle entalpie di formazione */
vicino(2 * -393.5 + 3 * -285.8 + 277.7, B.brucia('etanolo').dH, 1, 'etanolo dalle formazioni'); vicino(6 * -393.5 + 3 * -285.8 - 49.1, B.brucia('benzene').dH, 2, 'benzene dalle formazioni'); vicino(-3227 / 122.12, -26.4, 0.05, 'acido benzoico 26,4 kJ/g');

/* numeri del corso */
var o = B.sulGhiaccio(73, 0.46, 100, 20); vicino(o.fusi, 10, 0.1, 'slide 24, ghiaccio fuso'); ok(Math.round(o.S1) === -10 || Math.round(o.S1) === -11, 'slide 24, nichel'); vicino(o.S2, 12, 0.4, 'slide 24, bagno'); vicino(o.S1 + o.S2, 2, 0.3, 'slide 24, totale');
o = B.corpi(1000, 400, 300); vicino(o.S1, -2.5, 0.005, '1000 J'); vicino(o.S2, 3.33, 0.005, '1000 J'); vicino(o.tot, 0.83, 0.005, '1000 J');
o = B.nellaBomba(B.brucia('benzene'), 2, 10); vicino(o.dU, -3263.3, 0.05, 'P5.13, ΔU'); vicino(-o.q, 83.6, 0.1, 'P5.13, calore'); vicino(o.dT, 8.36, 0.01, 'P5.13, ΔT');
vicino(250 * 4.184 * 5 / 1000, 5.23, 0.001, '250 g da 20 a 25 °C'); vicino(B.scalda(B.sost('acqua'), 250, 5230, 20).T, 25, 0.001, '250 g da 20 a 25 °C');

for (var i = 0; i < 4000; i++) {
 var M = B.METALLI[Math.floor(rnd() * 6)], m = 10 + rnd() * 390, T1 = 30 + rnd() * 70, mw = 100 + rnd() * 300, T2 = 2 + rnd() * 58; o = B.mescola(m, M.c, T1, mw, T2);
 vicino(m * M.c * (T1 - o.T), mw * 4.184 * (o.T - T2), 1e-6, 'bilancio in acqua'); ok(o.T >= Math.min(T1, T2) - 1e-9 && o.T <= Math.max(T1, T2) + 1e-9, 'temperatura in mezzo'); ok(o.S1 + o.S2 >= -1e-9, 'entropia totale mai negativa');
 if (i % 40 === 0) { vicino(o.S1, entropia(m * M.c, T1, o.T), 1e-4, 'ΔS metallo'); vicino(o.S2, entropia(mw * 4.184, T2, o.T), 1e-4, 'ΔS acqua'); }
 var mi = 5 + rnd() * 75; o = B.sulGhiaccio(m, M.c, T1, mi); var preso = o.fusi * 334 + (o.tutto ? mi * 4.184 * o.T : 0); vicino(m * M.c * (T1 - o.T), preso, 1e-6, 'bilancio sul ghiaccio'); ok(o.fusi <= mi + 1e-9 && o.T >= 0 && (o.tutto || o.T === 0), 'ghiaccio'); ok(o.S1 + o.S2 > 0, 'entropia sul ghiaccio'); vicino(o.S2, o.fusi * 334 / K0 + (o.tutto ? entropia(mi * 4.184, 0, o.T) : 0), 1e-3, 'ΔS bagno');
 var s = B.SOST[Math.floor(rnd() * B.SOST.length)], q = B.massimo(s, m, 20); vicino(B.scalda(s, m, q, 20).T, s.lim, 1e-6, 'limite del fornello');
 /* livello: il volume dell'acqua resta quello */
 var A = Math.PI * 4.6 * 4.6, a = Math.pow(m / M.d, 1 / 3), ab = a * a * 1.15, hb = a / 1.15, zb = rnd() * 3, hl = B.livello(mw, A, ab, hb, zb); vicino(hl * A - ab * Math.min(hb, Math.max(0, hl - zb)), mw, 1e-6, 'volume dell’acqua');
 var P = B.posti(12, { x: 0, y: 0, w: 200, h: 80 }, [{ x: 60, y: 20, w: 90, h: 70 }], 7); ok(P.length === 12, 'dodici posti'); P.forEach(function (p) { ok(p[0] >= 0 && p[0] <= 200 && p[1] >= 0 && p[1] <= 80 && !(p[0] > 53 && p[0] < 157 && p[1] > 13), 'posto libero'); });
}
ok(B.fatto(0, 2) === 0 && B.fatto(1e9, 2) === 1 && B.fatto(1, 2) < B.fatto(2, 2), 'andamento nel tempo');

/* "Come si fa nel compito": nessun buco, qualunque sia lo stato */
for (i = 0; i < 3000; i++) {
 var st = { e: ['scalda', 'mescola', 'ghiaccio', 'bomba', 'sciogli', 'corpi'][i % 6], A: { s: B.SOST[i % 8], m: 50 + rnd() * 250 }, B: i % 5 ? { s: B.SOST[(i * 3) % 8], m: 50 + rnd() * 250 } : null, q: 100 + rnd() * 2000, T0: 20, M: B.METALLI[i % 6], m: 10 + rnd() * 390, T1: 30 + rnd() * 70, mw: 100 + rnd() * 300, T2: 2 + rnd() * 58, mi: 5 + rnd() * 75, b: B.BRUCIA[i % 6], mb: 0.2 + rnd() * 2.8, C: 5 + rnd() * 15, s: B.SALI[i % 5], ms: 1 + rnd() * 12, K1: 250 + rnd() * 450, K2: i % 7 ? 250 + rnd() * 450 : 400, qc: 100 + rnd() * 9900, dir: i % 2 ? 1 : -1 };
 if (i % 14 === 0) st.K1 = st.K2 = 400; var R = B.metodo(st); ok(R.length >= 2 && !/NaN|undefined|Infinity|null|--|\+−/.test(R.join(' ')), 'metodo: ' + R.join(' | '));
}

/* domande: si rilegge il testo e si rifà il conto */
var visti = {};
for (i = 0; i < 24000; i++) {
 var d = B.domanda(rnd), t = d.testo, r, y; visti[d.tipo] = (visti[d.tipo] || 0) + 1; ok(!/NaN|undefined|Infinity/.test(t + d.spiega + JSON.stringify(d.opzioni || '')), 'testo pulito: ' + t); ok(['caldo', 'bomb', 'entcal'].indexOf(d.sotto) >= 0, 'strumento'); ok(['scalda', 'mescola', 'ghiaccio', 'bomba', 'sciogli', 'corpi'].indexOf(d.e) >= 0, 'esperimento');
 if (d.numero !== undefined) ok(isFinite(d.numero) && (d.toll > 0 || d.tollAss > 0), 'numero e tolleranza'); else ok(d.opzioni.filter(function (z) { return z[0] === d.giusta; }).length === 1 && new Set(d.opzioni.map(function (z) { return z[1]; })).size === d.opzioni.length, 'una sola risposta giusta');
 function uguale(v, m) { vicino(d.numero, v, Math.abs(v) * 0.004 + 1e-9, d.tipo + ' · ' + t + ' ' + (m || '')); }
 if (d.tipo === 'q') { r = t.match(/scaldare (\d+) g di (\S+) da (\S+) a (\S+) °C\? \(c = ([\d,]+)/); vicino(N(r[5]), CS[r[2]], 1e-9, 'c scritto'); uguale(+r[1] * CS[r[2]] * (N(r[4]) - N(r[3])) / 1000); }
 else if (d.tipo === 'dT') { r = t.match(/^(\d+) g di (\S+) .* ricevono ([\d,]+) kJ/); uguale(N(r[3]) * 1000 / (r[1] * CS[r[2]])); ok(20 + d.numero <= (r[2] === 'etanolo' ? 78 : 100), 'niente ebollizioni: ' + t); }
 else if (d.tipo === 'cs') { r = t.match(/da (\d+) g assorbe (\d+) J e si scalda di (\d+) K/); uguale(r[2] / (r[1] * r[3])); y = Object.keys(CS).filter(function (k) { return Math.abs(CS[k] - d.numero) < 0.006 && k !== 'acqua'; }); ok(y.some(function (k) { return d.spiega.indexOf(k) > 0; }), 'metallo nominato: ' + d.spiega); }
 else if (d.tipo === 'cal') { r = t.match(/(calorie|joule) sono ([\d,]+)/); uguale(r[1] === 'joule' ? N(r[2]) * 4.184 : N(r[2]) / 4.184); }
 else if (d.tipo === 'reaz') { r = t.match(/con (\d+) g di acqua, che passa da (\d+) a (\d+)/); uguale(-r[1] * 4.184 * (r[3] - r[2]) / 1000); ok((d.numero < 0) === /esotermica/.test(d.spiega), 'segno'); }
 else if (d.tipo === 'Tf') { r = t.match(/^(\d+) g di (\S+) .* a (\d+) °C finiscono in (\d+) g d’acqua a (\d+) °C/); /* bisezione sul bilancio */ var lo = +r[5], hi = +r[3]; for (var k = 0; k < 60; k++) { y = (lo + hi) / 2; if (r[1] * CS[r[2]] * (r[3] - y) > r[4] * 4.184 * (y - r[5])) lo = y; else hi = y; } vicino(d.numero, y, 1e-6, t); ok(y - r[5] < r[3] - y, 'più vicina all’acqua'); }
 else if (d.tipo === 'chi' || d.tipo === 'due') { r = t.match(/^100 g di (\S+) e 100 g di ([^\s,]+)/); y = (CS[r[1]] > CS[r[2]]) === (d.tipo === 'chi') ? r[1] : r[2]; ok(d.opzioni.filter(function (z) { return z[0] === d.giusta; })[0][1].indexOf(y) >= 0, t + ' → ' + y); }
 else if (d.tipo === 'fusa') { r = t.match(/^(\d+) g di (\S+) .* a (\d+) °C si/); uguale(r[1] * CS[r[2]] * r[3] / 334); ok(d.numero < d.mi, 'il ghiaccio della figura basta'); }
 else if (d.tipo === 'bDT' || d.tipo === 'bU') { var nome = Object.keys(COMB).filter(function (k) { return t.indexOf(' g di ' + k) > 0; })[0], c0 = COMB[nome], U = c0[1] - 8.314e-3 * 298.15 * c0[2]; if (d.tipo === 'bDT') { r = t.match(/^([\d,]+) g .*C = (\d+) kJ/); uguale(-N(r[1]) / c0[0] * U / r[2]); vicino(N(t.match(/ΔU = (−[\d,]+)/)[1]), U, 0.06, 'ΔU scritto'); } else { r = t.match(/C = (\d+) kJ\/K\) si bruciano ([\d,]+) g .*sale di ([\d,]+) K/); uguale(-r[1] * N(r[3]) / (N(r[2]) / c0[0])); vicino(d.numero, U, Math.abs(U) * 0.005, 'vicino a quello vero'); } }
 else if (d.tipo === 'bC') { r = t.match(/bruciano ([\d,]+) g .*cede ([\d,]+) kJ.*sale di ([\d,]+) K/); uguale(N(r[1]) * N(r[2]) / N(r[3])); }
 else if (d.tipo === 'sale') { r = t.match(/^(\d+) g di (\S+) .* in (\d+) g/); y = SA[r[2]]; uguale(-(r[1] / y[0]) * y[1] * 1000 / (r[3] * 4.184)); ok(/trascura il calore specifico/.test(t), 'ipotesi scritta'); ok(r[1] / r[3] * 100 <= B.SALI.filter(function (z) { return z.f === r[2]; })[0].max, 'si scioglie'); }
 else if (d.tipo === 'dSf') { r = t.match(/^(\d+) g di (acqua gelano|ghiaccio fondono)/); uguale((r[2][0] === 'a' ? -1 : 1) * r[1] * 334 / K0); }
 else if (d.tipo === 'dSc') { r = t.match(/^(\d+) g di (\S+) .* passano da (\d+) a (\d+)/); vicino(d.numero, entropia(r[1] * CS[r[2]], +r[3], +r[4]), 0.001, t); }
 else if (d.tipo === 'corpi') { r = t.match(/^(\d+) J passano da un corpo a (\d+) K a uno a (\d+) K/); uguale(r[1] / r[3] - r[1] / r[2]); ok(d.numero > 0, 'dal caldo al freddo'); }
 else if (d.tipo === 'verso') { r = t.match(/a (\d+) K cede (\d+) J a un corpo a (\d+) K/); ok(r[2] / r[3] - r[2] / r[1] < 0 && d.giusta === 'm', 'dal freddo al caldo: negativo'); }
 else ok(false, 'tipo non controllato: ' + d.tipo);
}
ok(Object.keys(visti).length === 17, 'tutti i tipi di domanda: ' + Object.keys(visti).length);
console.log('Calorimetri (B5): ' + n + ' controlli OK');
