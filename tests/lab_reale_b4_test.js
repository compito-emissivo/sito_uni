/* Laboratorio dei gas reali (B4): van der Waals rifatto a mano, z contro un'altra equazione, CO₂ contro valori di riferimento (CoolProp), domande rilette dal testo. */
'use strict';
var B = require('../materie/chimica/b4/lab_reale.js')._core, Mi = require('../materie/chimica/b4/lab_miscela.js')._core, Mol = require('../materie/chimica/core/molecole.js'), ok = 0, ko = 0, R = 0.08206, K0 = 273.15;
function t(n, c) { if (c) ok++; else { ko++; if (ko < 40) console.log('FALLITO: ' + n); } }
function vic(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-9) * Math.abs(b) + 1e-12); }
var sem = 77; function rnd() { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; }
function n(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-')); }
function pulito(x) { return x && !/NaN|undefined|Infinity/.test(typeof x === 'string' ? x : JSON.stringify(x)); }
var F2 = {}; B.GAS.forEach(function (G) { F2[G.f] = G; vic('massa molare di ' + G.f, G.M, Mol.massa(G.id), 0.001); t('articolo di ' + G.f, /^dell|^del /.test(G.dal)); });

/* 1) van der Waals: i problemi del corso e la formula scritta in un altro modo */
var o = B.vdw(2, 5, 300, 3.59, 0.0427); vic('P4.7 ideale', o.Pi, 9.847, 1e-4); vic('P4.7 vdW', o.P, 9.444, 1e-4); vic('P4.7 differenza', o.diff, -4.10, 2e-3); t('P4.7 c più piccola a 450 K', Math.abs(B.vdw(2, 5, 450, 3.59, 0.0427).diff) < Math.abs(o.diff)); vic('P4.7 c nel testo', B.vdw(2, 5, 450, 3.59, 0.0427).diff, -2.1, 0.03);
o = B.vdw(1, 15, 293.15, 1.36, 0.0318); vic('slide 11 ideale', o.Pi, 1.6037, 1e-4); vic('slide 11', o.diff, -0.164, 0.01); vic('slide 11 b', B.vdw(1, 15, 213.15, 1.36, 0.0318).diff, -0.306, 0.02);
for (var i = 0; i < 400; i++) { var G = B.GAS[Math.floor(rnd() * 13)], q = [0.1 + rnd() * 3.9, 0.5 + rnd() * 49, 200 + rnd() * 1000]; o = B.vdw(q[0], q[1], q[2], G.a, G.b); var v = q[1] / q[0]; vic('forma molare', o.P, R * q[2] / (v - G.b) - G.a / v / v, 1e-9); vic('somma delle correzioni', o.dB / o.Pi * 100 - o.dA / o.Pi * 100, o.diff, 1e-6); vic('z', o.z, o.P * v / R / q[2], 1e-9); var Tp = B.Tpari(q[0], q[1], G.a, G.b); t('compensazione', Math.abs(B.vdw(q[0], q[1], Tp, G.a, G.b).diff) < 1e-6); }
/* le due tabelle (a, b) e (Tc) vengono da fonti diverse e devono dirsi la stessa cosa */
B.CRIT.forEach(function (c) { var G = B.gas(c.id); if (G) vic('Tc di ' + c.f + ' da a e b', B.tcVdw(G.a, G.b), c.Tc, 0.04); t('ordine di Tc', B.CRIT.every(function (d, j) { return !j || d.Tc > B.CRIT[j - 1].Tc; })); });
vic('appunti: idrogeno −240 °C', B.crit('H2').Tc - K0, -240, 1e-3); vic('CO₂ 31 °C', B.crit('CO2').Tc - K0, 31, 0.01);

/* 2) z: tabella contro il segno del secondo coefficiente (temperature di Boyle note) e contro l'equazione della CO₂ */
var BOYLE = { H2: 110, N2: 327, CH4: 510, CO2: 715 };
Object.keys(B.Z).forEach(function (id) { Object.keys(B.Z[id]).forEach(function (T) { var z = B.Z[id][T]; t('lunghezza ' + id + T, z.length === B.PZ.length && z[0] === 1); t('segno ' + id + ' ' + T, (z[1] > 1) === (+T > BOYLE[id])); for (var j = 1; j < z.length; j++) { t('z ragionevole', z[j] > 0.1 && z[j] < 1.8); vic('nodo', B.zeta(id, +T, B.PZ[j]), z[j], 1e-9); } }); });
[['H2', 200], ['H2', 293], ['H2', 400], ['N2', 293], ['N2', 400], ['N2', 600], ['CH4', 400], ['CH4', 600]].forEach(function (c) { var G = B.gas(c[0]); [20, 50, 100].forEach(function (P) { t('vicino a van der Waals ' + c + ' ' + P + ': ' + B.zVdw(P, c[1], G.a, G.b).toFixed(3) + ' e ' + B.zeta(c[0], c[1], P).toFixed(3), Math.abs(B.zVdw(P, c[1], G.a, G.b) - B.zeta(c[0], c[1], P)) < 0.06); }); });
function volume(P, T) { var a = 0.036, b = 1, s = B.co2Sat(T), m; if (s) { if (P > s.P) b = s.l; else a = s.g; } b = s && P > s.P ? b : Math.max(b, 60 / P); for (var i = 0; i < 80; i++) { m = (a + b) / 2; if (B.co2Eos(m, T) > P) a = m; else b = m; } return m; }
[293, 320, 400].forEach(function (T) { [20, 50, 70, 100, 150, 200].forEach(function (P) { var z = P * volume(P, T) / (R * T); t('CO₂ ' + T + ' K ' + P + ' atm: ' + z.toFixed(4) + ' e ' + B.zeta('CO2', T, P).toFixed(4), Math.abs(z / B.zeta('CO2', T, P) - 1) < 0.03); }); });
var s = B.co2Sat(293); vic('salto di z: pressione', B.SALTO.P, s.P, 2e-3); vic('salto: vapore', B.SALTO.su, s.P * s.g / (R * 293), 5e-3); vic('salto: liquido', B.SALTO.giu, s.P * s.l / (R * 293), 5e-3); t('z salta in giù', B.zeta('CO2', 293, 56) > 0.5 && B.zeta('CO2', 293, 57) < 0.15);

/* 3) CO₂: saturazione e pressioni contro CoolProp (MPa, kg/m³ e atm) */
[[273.15, 3.4851, 927.4, 97.65], [293.15, 5.7291, 773.4, 194.2], [298.15, 6.4342, 710.5, 242.73]].forEach(function (c) { var s = B.co2Sat(c[0]); vic('Psat ' + c[0], s.P, c[1] * 1e6 / 101325, 1e-3); vic('liquido ' + c[0], s.l, 44.0098 / c[2], 2e-3); vic('vapore ' + c[0], s.g, 44.0098 / c[3], 2e-3); });
[[304.13, [39.12, 54.97, 66.3, 72.65, 72.81, 74.59, 117.82, 190.22]], [310.15, [40.39, 57.4, 70.45, 80.61, 83.03, 90.53, 147.1, 228.6]], [323.15, [43.12, 62.53, 79.11, 97.2, 105.45, 126.61, 211.08, 311.72]], [333.15, [45.18, 66.39, 85.59, 109.75, 122.84, 155.09, 260.72, 375.7]]].forEach(function (r) { [0.5, 0.3, 0.2, 0.12, 0.0941, 0.07, 0.055, 0.05].forEach(function (V, i) { vic('P(' + V + ', ' + r[0] + ')', B.co2(V, r[0]).P, r[1][i], 6e-3); }); });
[[0.5, 36.75], [0.3, 50.42], [0.2, 56.54], [0.1, 56.54], [0.06, 56.54], [0.055, 65.47], [0.05, 120.57]].forEach(function (c) { vic('20 °C, V = ' + c[0], B.co2(c[0], 293.15).P, c[1], 0.05); });
for (i = 0; i < 300; i++) { var T = K0 + rnd() * 30.5, V = 0.047 + rnd() * 0.55; o = B.co2(V, T); s = B.co2Sat(T); if (V > s.l && V < s.g) { t('due fasi', o.fase === 'liquido e vapore' && o.P === s.P); vic('leva', o.xl * s.l + (1 - o.xl) * s.g, V, 1e-9); } else t('una fase', o.fase === (V > s.g ? 'vapore' : 'liquido') && (o.fase === 'liquido' ? o.xl === 1 && o.P >= s.P - 1e-9 : o.xl === 0 && o.P <= s.P + 1e-9)); }
t('sopra Tc mai due fasi', [0.05, 0.09, 0.2, 0.5].every(function (V) { var f = B.co2(V, 305).fase; return f === 'gas' || f === 'supercritico'; }));
[283.15, 293.15, 303, B.CO.Tc, 313.15, 330].forEach(function (T) { var l = B.isoterma(T, 0.6, 120), s = B.co2Sat(T), a = l.every(function (p, i) { return !i || p[0] < l[i - 1][0] + 1e-12 && p[1] >= l[i - 1][1] - 0.02; }); t('isoterma ordinata a ' + T, a && Math.abs(l[l.length - 1][1] - 120) < 1e-6 && l[0][0] === 0.6); if (s) t('tratto piatto a ' + T, l.some(function (p) { return p[0] === s.g; }) && l.some(function (p) { return p[0] === s.l; }) && l.filter(function (p) { return p[0] < s.g && p[0] > s.l; }).every(function (p) { return p[1] === s.P; })); });
var cu = B.cupola(), m = cu.map(function (p) { return p[1]; }); vic('la cima è il punto critico', Math.max.apply(null, m), 72.808, 1e-6); vic('parte dal punto triplo: 5,11 atm', cu[0][1], 5.11, 5e-3); vic('anche dall’altra parte', cu[cu.length - 1][1], 5.11, 5e-3); t('liquido da un lato, vapore dall’altro', cu[0][0] < 0.038 && cu[cu.length - 1][0] > 3 && cu.every(function (p, i) { return !i || p[0] >= cu[i - 1][0] - 1e-9; }));
for (i = 0; i < 100; i++) { V = 0.05 + rnd() * 0.5; T = K0 + rnd() * 60; vic('da P a T', B.co2(V, B.tDaP(V, B.co2(V, T).P)).P, B.co2(V, T).P, 1e-5); }
t('comprimere a 10 °C attraversa le due fasi', B.passaDue(0.42, 283.15, 0.0495, 283.15)); t('girando attorno al punto critico no', !B.passaDue(0.42, 283.15, 0.42, 315.15) && !B.passaDue(0.42, 315.15, 0.0495, 315.15) && !B.passaDue(0.0495, 315.15, 0.0495, 283.15) && B.co2(0.0495, 283.15).fase === 'liquido');

/* 4) volume del vapore saturo: contro la CO₂, l'acqua del laboratorio delle miscele e i punti di ebollizione */
for (T = 217; T < 303; T += 3) vic('vapore saturo di CO₂ a ' + T, B.vVapore('CO2', T), B.co2Sat(T).g, 0.03);
[20, 40, 60, 80, 100].forEach(function (c) { var P = Mi.pvAcqua(c) / 760; vic('vapore d’acqua a ' + c, B.vVapore('H2O', c + K0), R * (c + K0) / P, 0.045); });
[['NH3', 239.83], ['Cl2', 239.1]].forEach(function (c) { vic('ebollizione di ' + c[0], B.vVapore(c[0], c[1]), R * c[1], 0.06); });
t('sopra Tc non condensa', B.GAS.every(function (G) { return B.vVapore(G.id, 700) === 0; }) && !B.condensa('N2', 0.1, 200) && B.condensa('H2O', 5, 300) && !B.condensa('H2O', 40, 400) && !B.condensa('CO2', 2.5, 300) && B.condensa('CO2', 0.1, 300));
B.COMPITI.forEach(function (c) { t('compito ' + c.id, pulito(c) && c.prova.length > 20 && c.e === 'vdw' && B.gas(c.g) && !B.condensa(c.g, c.V / c.n, c.T)); });
B.GAS.forEach(function (G) { [250, 500, 1100].forEach(function (T) { [[0.1, 50], [2, 5], [4, 0.6]].forEach(function (q) { t('passi vdW', pulito(B.metodoVdw({ n: q[0], V: q[1], T: T }, G))); }); }); }); Object.keys(B.Z).forEach(function (id) { Object.keys(B.Z[id]).forEach(function (T) { [1, 100, 600].forEach(function (P) { t('passi z', pulito(B.metodoZ(id, +T, P))); }); }); }); [K0, 290, 304, 305, 333].forEach(function (T) { t('passi Andrews', pulito(B.metodoAndrews(0.2, T))); }); [1, 5, 100, 298, 700].forEach(function (T) { t('passi Tc', pulito(B.metodoTc(T)) && B.metodoTc(T).length === 4); });

/* 5) domande rilette dal testo */
var visti = {};
for (i = 0; i < 9000; i++) {
 var d = B.domanda(rnd), X = d.testo, r, u; visti[d.tipo] = 1; t('pulita ' + d.tipo, pulito(d) && d.spiega.length > 15 && /^(gasreale|gasz|gascrit)$/.test(d.sotto) && /^(vdw|z|andrews|tc)$/.test(d.e));
 if (d.opzioni) { t('giusta tra le opzioni ' + d.tipo, d.opzioni.filter(function (p) { return p[0] === d.giusta; }).length === 1); t('opzioni diverse ' + d.tipo, d.opzioni.every(function (p, j) { return d.opzioni.every(function (q, k) { return j === k || p[0] !== q[0] && p[1] !== q[1]; }); })); }
 if (d.e === 'vdw') t('la figura non condensa: ' + X, !B.condensa(d.g, d.V / d.n, d.T) && !(d.dopo && B.condensa(d.dopo.g || d.g, d.V / d.n, d.dopo.T || d.T)));
 if (d.tipo === 'vdwP') { r = /^(\S+) mol di (\S+) stanno in (\S+) L a (\d+) K.*a = (\S+) L.*b = (\S+) L/.exec(X); u = [n(r[1]), n(r[3]), +r[4], n(r[5]), n(r[6])]; vic('P di van der Waals', d.numero, u[0] * R * u[2] / (u[1] - u[0] * u[4]) - u[3] * u[0] * u[0] / u[1] / u[1], 1e-6); t('costanti di ' + r[2], F2[r[2]].a === u[3] && F2[r[2]].b === u[4]); }
 else if (d.tipo === 'termine') t('termine', d.giusta === (/a·n²/.test(X) ? 'a' : 'v'));
 else if (d.tipo === 'piuT') { r = /^(\d+) mol di (\S+) in (\d+) L passano da (\d+) a (\d+) K/.exec(X); G = F2[r[2]]; t('più caldo, più vicino', d.giusta === 'm' && Math.abs(B.vdw(+r[1], +r[3], +r[5], G.a, G.b).diff) < Math.abs(B.vdw(+r[1], +r[3], +r[4], G.a, G.b).diff) && d.dopo.T === +r[5]); }
 else if (d.tipo === 'segno') { G = B.gas(d.g); r = B.vdw(d.n, d.V, d.T, G.a, G.b).diff; t('segno della figura', /più alta/.test(X) === (r > 0) && d.giusta === (r > 0 ? 'v' : 'a')); }
 else if (d.tipo === 'quale') { r = /\(([^)]*)\)/.exec(X)[1].split('; ').map(function (p) { p = p.split(' '); return [p[0], n(p[1])]; }).sort(function (a, b) { return b[1] - a[1]; }); t('a più grande', B.gas(d.giusta).f === r[0][0] && r[0][1] > r[1][1] && r.length === 4 && r.every(function (p) { return F2[p[0]].a === p[1]; }) && d.g === 'Ar'); }
 else if (d.tipo === 'quando') t('quando', d.giusta === (/vicino/.test(X) ? 'bA' : 'aB') && /(lontano dal|vicino al) comportamento/.test(X));
 else if (d.tipo === 'zcalc') { r = /Una mole di (\S+) a (\d+) atm e (\d+) K occupa (\S+) L/.exec(X); vic('z dal volume', d.numero, +r[2] * n(r[4]) / (R * +r[3]), 6e-3); vic('z dalla tabella', d.numero, B.zeta(F2[r[1]].id, +r[3], +r[2]), 6e-3); }
 else if (d.tipo === 'zsegno') { r = B.zeta(d.g, d.T, d.P); t('z e volume', d.giusta === (/maggiore/.test(X) ? 'g' : 'p') && (r > 1) === /maggiore/.test(X)); }
 else if (d.tipo === 'comprimi') { r = +/a (\d+) °C\. Che/.exec(X)[1]; t('si liquefa?', d.giusta === (r < 31 ? 'l' : 'n')); vic('T della figura', d.T, r + K0); t('la strada attraversa le due fasi', B.passaDue(d.V, d.T, d.dopo.V, d.T) === (r < 31)); }
 else if (d.tipo === 'piatto') { r = +/a (\d+) °C/.exec(X)[1]; t('piatto', d.giusta === '=' && B.co2(d.V, r + K0).P === B.co2(d.dopo.V, r + K0).P && B.co2(d.dopo.V, r + K0).fase === 'liquido e vapore'); }
 else if (d.tipo === 'gasvap') { r = /è (\S+) °C\. A (\S+) °C/.exec(X); t('gas o vapore: ' + X, d.giusta === (n(r[2]) < n(r[1]) ? 'vapore' : 'gas') && Math.abs(n(r[1]) - n(r[2])) > 20); }
 else if (d.tipo === 'forze') { r = d.opzioni.map(function (p) { return B.crit(p[0]).Tc; }).sort(function (a, b) { return b - a; }); t('Tc più alta', B.crit(d.giusta).Tc === r[0] && r[0] - r[1] >= 60); }
 else if (d.tipo === 'accorcia') { r = B.co2Sat(283.15); u = B.co2Sat(301.15); t('sale e si accorcia', d.giusta === 'su' && u.P > r.P && u.g - u.l < r.g - r.l); }
 else t('tipo sconosciuto ' + d.tipo, false);
}
t('13 tipi: ' + Object.keys(visti).length, Object.keys(visti).length === 13);
console.log(ko ? ko + ' FALLITI su ' + (ok + ko) : ok + ' test OK'); process.exit(ko ? 1 : 0);
