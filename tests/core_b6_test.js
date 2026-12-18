/* Test del motore del Blocco 6 (materie/chimica/b6/core.js) con formule chiuse scritte qui a parte
 * e con i valori degli esempi degli appunti (p. 225–250) e delle soluzioni della docente (Esercitazione 4). */
require('../materie/chimica/b6/core.js');
var C = B6CORE, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function rel(a, b) { return Math.abs(a - b) / Math.abs(b); }
function near(n, a, b, tol) { t(n, rel(a, b) <= (tol || 1e-6), a + ' vs ' + b); }
function rx(sp, K) { return { sp: sp.map(function (s) { return { f: s[0], nu: s[1], ph: s[2] || 'g' }; }), K: K }; }
var R = 0.08206;

/* ---- 1) equilibrio ---- */
// Esempio 2 (p. 226): H2 + I2 ⇌ 2 HI, K = 50, 1,00 mol ciascuno in 1,00 L -> x = 0,780; [HI] 1,56; [H2] 0,220
var e = C.equilibrio(rx([['H2', -1], ['I2', -1], ['HI', 2]], 50), [1, 1, 0], { V: 1, T: 700 });
near('es. 2: x = √50/(2+√50)', e.xi, Math.sqrt(50) / (2 + Math.sqrt(50)), 1e-9);
t('es. 2: x ≈ 0,780 come negli appunti', Math.abs(e.xi - 0.780) < 0.0005, e.xi);
t('es. 2: [HI] = 1,56 e [H2] = 0,220', Math.abs(e.n[2] - 1.56) < 0.001 && Math.abs(e.n[0] - 0.220) < 0.001);
// Esempio 3 (p. 227): N2O4 ⇌ 2 NO2, K = 0,20, N2O4 puro 1,00 atm a V,T costanti -> x = 0,200 atm
var T3 = 300, V3 = R * T3;          // con V = RT, 1 mol = 1 atm
e = C.equilibrio(rx([['N2O4', -1], ['NO2', 2]], 0.2), [1, 0], { V: V3, T: T3 });
near('es. 3: 4x² + 0,2x − 0,2 = 0', e.xi, (-0.2 + Math.sqrt(0.04 + 3.2)) / 8, 1e-9);
t('es. 3: p(NO2) = 0,400 atm, p(N2O4) = 0,800 atm', Math.abs(e.a[1] - 0.4) < 1e-9 && Math.abs(e.a[0] - 0.8) < 1e-9);
// Esempio 4 (p. 227–228): CaCO3(s) ⇌ CaO(s) + CO2, K = 0,25, 900 K, 10 L
var rC = rx([['CaCO3', -1, 's'], ['CaO', 1, 's'], ['CO2', 1]], 0.25);
e = C.equilibrio(rC, [5 / 100.09, 0, 0], { V: 10, T: 900 });
t('es. 4: 5,00 g bastano, n(CO2) = 0,0339 mol, p = 0,25', e.raggiunto && Math.abs(e.xi - 0.0339) < 0.0001 && Math.abs(e.a[2] - 0.25) < 1e-9, e.xi);
e = C.equilibrio(rC, [0.02, 0, 0], { V: 10, T: 900 });
t('es. 4: con 0,0200 mol il solido finisce, p = 0,148 < K', !e.raggiunto && e.n[0] === 0 && Math.abs(e.a[2] - 0.148) < 0.0005, e.a[2]);
// Esercitazione 4, es. 4 (soluzione della docente): NH4Cl, K = 1,04e-2, 0,98 g, 1 L, 275 °C -> 0,102 atm, 0,859 g
var rN = rx([['NH4Cl', -1, 's'], ['NH3', 1], ['HCl', 1]], 1.04e-2), MN = C.massaMolare('NH4Cl');
e = C.equilibrio(rN, [0.98 / MN, 0, 0], { V: 1, T: C.TK(275) });
t('Esercitazione 4 es. 4: p = 0,102 atm', Math.abs(e.a[1] - 0.102) < 0.0005, e.a[1]);
t('Esercitazione 4 es. 4: restano 0,859 g', Math.abs((0.98 / MN - e.xi) * MN - 0.859) < 0.001);
// 200 casi casuali A ⇌ B + C (formula chiusa) e A + B ⇌ 2 C
var seed = 11, rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, bad = 0;
for (var i = 0; i < 200; i++) {
 var K = Math.pow(10, rnd() * 6 - 3), n0 = 0.05 + rnd(), V = 0.5 + rnd() * 20, T = 300 + rnd() * 700, a = R * T / V;
 var x = (-K / a + Math.sqrt(K * K / (a * a) + 4 * K / a * n0)) / 2;      // x² a = K (n0 − x)
 var r1 = C.equilibrio(rx([['A', -1], ['B', 1], ['C', 1]], K), [n0, 0, 0], { V: V, T: T });
 if (rel(r1.xi, x) > 1e-8) bad++;
 var nb = 0.05 + rnd(), sK = Math.sqrt(K);  // A + B ⇌ 2C con Δn = 0: (2x)² = K (n0−x)(nb−x)
 var qa = 4 - K, qb = K * (n0 + nb), qc = -K * n0 * nb, xr = Math.abs(qa) < 1e-12 ? -qc / qb : (-qb + Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa);
 var r2 = C.equilibrio(rx([['A', -1], ['B', -1], ['C', 2]], K), [n0, nb, 0], { V: V, T: T });
 if (rel(r2.xi, xr) > 1e-7) bad++;
 if (Math.abs(C.lnQ(r2.sp ? r2 : rx([['A', -1], ['B', -1], ['C', 2]], K), r2.n, { V: V, T: T }) - Math.log(K)) > 1e-9) bad++;
 void sK;
}
t('400 equilibri casuali = formule chiuse; Q = K all’equilibrio', bad === 0, bad + ' errori');
// a pressione totale costante: N2O4, α = √(Kp/(Kp + 4P))
[[0.15, 1], [0.15, 0.1], [2, 3]].forEach(function (c) { var r = C.equilibrio(rx([['N2O4', -1], ['NO2', 2]], c[0]), [1, 0], { P: c[1], T: 298 }); near('α a P costante (Kp ' + c[0] + ', P ' + c[1] + ')', r.xi, Math.sqrt(c[0] / (c[0] + 4 * c[1])), 1e-8); });
// Q e verso
e = C.equilibrio(rx([['H2', -1], ['I2', -1], ['HI', 2]], 50), [0.1, 0.1, 0.5], { V: 1, T: 700 });
t('es. 1 (p. 226): Q = 25 < 50, verso destra', Math.abs(e.Q0 - 25) < 1e-9 && e.verso === 'destra');
t('Δn gas di N2 + 3H2 ⇌ 2NH3 = −2', C.dn(rx([['N2', -1], ['H2', -3], ['NH3', 2]], 1)) === -2);
near('Kp = Kc (RT)^Δn', C.kpDaKc(2, -2, 500), 2 / Math.pow(R * 500, 2), 1e-12);
near('kcDaKp inverso', C.kcDaKp(C.kpDaKc(3.3, 1, 700), 1, 700), 3.3, 1e-12);
// Esempio 6 (p. 229): ΔG° = −10,0 kJ/mol a 298 K -> K ≈ 57; +20,0 -> 3,1e-4
t('es. 6: K ≈ 57', Math.abs(C.kDaDG(-10000, 298) - 57) < 0.5, C.kDaDG(-10000, 298));
t('es. 6: K ≈ 3,1·10⁻⁴', Math.abs(C.kDaDG(20000, 298) - 3.1e-4) < 0.05e-4, C.kDaDG(20000, 298));
near('ΔG° da K e ritorno', C.kDaDG(C.dgDaK(42, 350), 350), 42, 1e-12);
// Esempio 7 (p. 230): Haber 298 -> 723 K, ΔH = −92200 J: ln(K2/K1) ≈ −21,9
var lr = Math.log(C.vantHoff(1, -92200, 298, 723));
t('es. 7: ln(K2/K1) ≈ −21,9', Math.abs(lr + 21.9) < 0.1, lr);
t('van ’t Hoff: endotermica, T↑ ⇒ K↑; esotermica ⇒ K↓', C.vantHoff(1, 5e4, 300, 350) > 1 && C.vantHoff(1, -5e4, 300, 350) < 1);

/* ---- 2) pH ---- */
// tabella p. 232 (calcolo esatto corretto negli appunti)
[[1e-3, 3], [1e-6, 5.996], [1e-7, 6.79], [1e-8, 6.98]].forEach(function (c) { var p = C.pH(C.hEsatto({ ca: c[0] })); t('acido forte ' + c[0] + ' M: pH ' + c[1], Math.abs(p - c[1]) < 0.006, p.toFixed(4)); });
near('acido forte: bilancio di carica = (C + √(C²+4Kw))/2', C.hEsatto({ ca: 3e-7 }), (3e-7 + Math.sqrt(9e-14 + 4e-14)) / 2, 1e-6);
t('acido forte diluito non dà mai pH > 7', [1e-9, 1e-10, 1e-12].every(function (c) { return C.pH(C.hEsatto({ ca: c })) <= 7; }));
// Esempio 8 e 9 (p. 233–234), acido acetico Ka 1,75e-5
var m8 = C.metodoDebole(1e-3, 1.75e-5);
t('es. 8: formula semplice 1,32e-4 fallisce la verifica /50', !m8.approx && /1\.32/.test(Math.sqrt(1.75e-8).toExponential(2)));
t('es. 8: [H3O+] = 1,24e-4, pH 3,91, α = 0,124', Math.abs(m8.x - 1.24e-4) < 0.01e-4 && Math.abs(C.pH(m8.x) - 3.91) < 0.005 && Math.abs(m8.x / 1e-3 - 0.124) < 0.001);
near('es. 8: metodo d’esame = bilancio di carica (entro 0,1%)', m8.x, C.hEsatto({ acidi: [[1e-3, 1.75e-5]] }), 1e-3);
var m9 = C.metodoDebole(0.1, 1.75e-5);
t('es. 9: 1,32e-3, verifica superata, pH 2,88', m9.approx && Math.abs(m9.x - 1.32e-3) < 0.005e-3 && Math.abs(C.pH(m9.x) - 2.88) < 0.005);
// Esempio 10 (p. 234): acido acetico 0,1 + HCl 1e-3 -> x = 9,14e-4, [H3O+] 1,914e-3, pH 2,72
var h10 = C.hEsatto({ ca: 1e-3, acidi: [[0.1, 1.75e-5]] });
t('es. 10: [H3O+] ≈ 1,914e-3 (gli appunti approssimano Ca − x ≈ Ca: scarto < 0,5%), pH 2,72', rel(h10, 1.914e-3) < 0.005 && Math.abs(C.pH(h10) - 2.72) < 0.005, h10);
// Esempio 11 (p. 235): NH3 0,10 M -> pH 11,12
var m11 = C.metodoDebole(0.1, 1.75e-5);
t('es. 11: NH3 0,10 M pH 11,12', Math.abs(14 + Math.log10(m11.x) - 11.12) < 0.005 && Math.abs(C.pH(C.hEsatto({ basi: [[0.1, 1.75e-5]] })) - 11.12) < 0.005);
// idrolisi: CH3COONa 0,10 M -> pH 8,88 (p. 235)
t('CH3COONa 0,10 M: pH 8,88', Math.abs(C.pH(C.hEsatto({ cb: 0.1, acidi: [[0.1, 1.75e-5]] })) - 8.88) < 0.005);
t('NaCl: pH 7', Math.abs(C.pH(C.hEsatto({ ca: 0.1, cb: 0.1 })) - 7) < 1e-6);
// NH4Cl 0,10 M con Kb = 1,75e-5: Ki = Kw/Kb = 5,71e-10 -> pH 5,12 (la slide 18 p. 31 scrive Ki 1,73e-10 e pH 5,38: incoerente con Kb)
t('NH4Cl 0,10 M: pH 5,12 con Ki = Kw/Kb', Math.abs(C.pH(C.hEsatto({ ca: 0.1, basi: [[0.1, 1.75e-5]] })) - 5.12) < 0.005);
// bilancio di carica casuale: acido debole contro quadratica completa con l'acqua trascurabile (C grandi)
bad = 0;
for (i = 0; i < 100; i++) { var Ca = Math.pow(10, -3 + 2 * rnd()), Ka = Math.pow(10, -7 + 5 * rnd()), xq = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * Ca)) / 2; if (rel(C.hEsatto({ acidi: [[Ca, Ka]] }), xq) > 1e-3) bad++; }
t('100 acidi deboli: bilancio di carica = quadratica (acqua trascurabile)', bad === 0, bad);
var mf = C.metodoAcidoForte(1e-6);
t('metodo acido forte: sotto 1e-5 M usa la formula con Kw', !mf.approx && Math.abs(mf.h - 1.01e-6) < 0.005e-6 && C.metodoAcidoForte(1e-3).approx);

/* ---- 3) Kps ---- */
t('AgCl: s = 1,34e-5', Math.abs(C.sDaKpsPura(1.8e-10, 1, 1) - 1.34e-5) < 0.005e-5);
t('CaF2: s = 2,2e-4 (Kps = 4s³)', Math.abs(C.sDaKpsPura(4e-11, 1, 2) - 2.15e-4) < 0.01e-4);
t('Ag2CrO4: s = 6,5e-5 (Kps = 4s³)', Math.abs(C.sDaKpsPura(1.1e-12, 2, 1) - 6.5e-5) < 0.05e-5);
near('kpsDaS inverso di sDaKpsPura (1:2, 2:1, 1:3, 2:3)', [[1, 2], [2, 1], [1, 3], [2, 3]].map(function (c) { return C.kpsDaS(C.sDaKpsPura(1e-15, c[0], c[1]), c[0], c[1]); }).reduce(function (a, b) { return a + b; }), 4e-15, 1e-9);
t('es. 18: AgCl in NaCl 0,010 M, s ≈ 1,8e-8', Math.abs(C.sConIoni(1.8e-10, 1, 1, 0, 0.01) - 1.8e-8) < 0.01e-8);
near('es. 18: con NaCl 1e-4 M, s = (−C + √(C²+4Kps))/2 = 1,77e-6', C.sConIoni(1.8e-10, 1, 1, 0, 1e-4), (-1e-4 + Math.sqrt(1e-8 + 7.2e-10)) / 2, 1e-8);
t('es. 19: CaF2 in NaF 0,010 M: s ≈ 4,0e-7', Math.abs(C.sConIoni(4e-11, 1, 2, 0, 0.01) - 4.0e-7) < 0.01e-7);
t('es. 15: Q = 1,0e-6 > Kps, precipita', Math.abs(C.qIonico(1e-3, 1e-3, 1, 1) - 1e-6) < 1e-18 && C.dopoPrecipitazione(1.8e-10, 1, 1, 1e-3, 1e-3).precipita);
t('es. 16: Q = 1,0e-11 < 4,0e-11, non precipita', Math.abs(C.qIonico(1e-3, 1e-4, 1, 2) - 1e-11) < 1e-22 && !C.dopoPrecipitazione(4e-11, 1, 2, 1e-3, 1e-4).precipita);
t('es. 17: massimo NaCl ≈ 7,0e-5 g', Math.abs(1.8e-10 / 1.5e-5 * 0.1 * C.massaMolare('NaCl') - 7.0e-5) < 0.05e-5);
t('es. 20: soglie OH⁻ 1,52e-4 (AgOH) e 2,19e-8 (Cu(OH)2)', Math.abs(C.sogliaPrecipitante(1.52e-8, 1, 1, 1e-4) - 1.52e-4) < 1e-9 && Math.abs(C.sogliaPrecipitante(4.8e-20, 1, 2, 1e-4) - 2.19e-8) < 0.01e-8);
t('es. 20: Cu²⁺ rimasto 2,08e-12, rapporto 4,81e7', Math.abs(4.8e-20 / Math.pow(1.52e-4, 2) - 2.08e-12) < 0.01e-12 && Math.abs(1e-4 / (4.8e-20 / Math.pow(1.52e-4, 2)) - 4.81e7) < 0.01e7);
var d21 = C.dopoPrecipitazione(8.1e-9, 1, 1, 2.857e-2, 7.143e-2);
t('es. 21: BaCO3, [Ba²⁺] residuo ≈ 1,89e-7, carbonato 4,29e-2', Math.abs(d21.A - 1.89e-7) < 0.01e-7 && Math.abs(d21.B - 4.29e-2) < 0.01e-2, d21.A);
near('dopoPrecipitazione: alla fine Q = Kps (1:2)', C.qIonico(C.dopoPrecipitazione(4e-11, 1, 2, 1.6e-3, 1e-2).A, C.dopoPrecipitazione(4e-11, 1, 2, 1.6e-3, 1e-2).B, 1, 2), 4e-11, 1e-6);

/* ---- 4) elettrochimica ---- */
function met(E0, c, V) { return { E0: E0, n: 2, V: V || 1, sp: [{ nome: 'M2+', nu: -1, c: c }, { nome: 'M', nu: 1, ph: 's' }] }; }
var p = C.pila(met(-0.76, 1), met(0.34, 1));
t('Daniell: E° = 1,10 V, catodo Cu (destra)', Math.abs(p.E0 - 1.10) < 1e-12 && p.catodo === 'destra' && Math.abs(p.fem - 1.10) < 1e-12);
t('Zn/Ba: E° = 2,14 V; Cu/Ag: 0,46 V', Math.abs(C.pila(met(-2.90, 1), met(-0.76, 1)).E0 - 2.14) < 1e-9 && Math.abs(C.pila(met(0.34, 1), { E0: 0.8, n: 1, V: 1, sp: [{ nome: 'Ag+', nu: -1, c: 1 }, { nome: 'Ag', nu: 1, ph: 's' }] }).E0 - 0.46) < 1e-9);
t('es. 23: ΔG° Daniell (E° = 1,1 V) = −2,12e5 J', Math.abs(-2 * C.F * 1.1 + 2.12e5) < 0.005e5);
t('es. 24: K Daniell = 10^37,2', Math.abs(p.logK - 37.16) < 0.01, p.logK);
var sn = { E0: 0.13, n: 2, V: 1, sp: [{ nome: 'Sn4+', nu: -1, c: 0.01 }, { nome: 'Sn2+', nu: 1, c: 0.1 }] };
t('es. 25a: Pt | Sn²⁺ 0,10, Sn⁴⁺ 0,010: E = 0,10 V', Math.abs(C.Esemi(sn) - 0.1004) < 0.0005, C.Esemi(sn));
t('es. 25b: Ni | Ni²⁺ 0,010: E = −0,31 V', Math.abs(C.Esemi(met(-0.25, 0.01)) + 0.3092) < 0.0005);
var fe3 = { E0: 0.80, n: 1, V: 1, sp: [{ nome: 'Fe3+', nu: -1, c: 0.05 }, { nome: 'Fe2+', nu: 1, c: 0.5 }] }, p26 = C.pila(met(-0.44, 0.1), fe3);
t('es. 26: E+ = 0,74, E− = −0,47, fem 1,21 V', Math.abs(p26.Edx - 0.74) < 0.001 && Math.abs(p26.Esx + 0.47) < 0.001 && Math.abs(p26.fem - 1.21) < 0.001, p26.fem);
t('es. 26: controllo con la globale E° − 0,0296 log 10', Math.abs(p26.fem - (1.24 - 0.0296)) < 1e-9);
t('es. 27: pila a concentrazione Cu 0,010 | 1,0: E = 0,059 V', Math.abs(C.pila(met(0.34, 0.01), met(0.34, 1)).fem - 0.0592) < 1e-9);
t('es. 28: Daniell Zn²⁺ 1,0, Cu²⁺ 0,001: E = 1,01 V', Math.abs(C.pila(met(-0.76, 1), met(0.34, 0.001)).fem - (1.10 - 0.0296 * 3)) < 1e-9);
// scarica: metallo/metallo con volumi diversi -> c_an/c_cat = K (forma chiusa lineare)
bad = 0;
for (i = 0; i < 60; i++) {
 var E1 = -0.5 + rnd() * 0.3, E2 = E1 + rnd() * 0.08, c1 = 0.01 + rnd() * 0.5, c2 = 0.01 + rnd() * 0.5, V1 = 0.1 + rnd() * 2, V2 = 0.1 + rnd() * 2;
 var A = met(E1, c1, V1), B = met(E2, c2, V2), pp = C.pila(A, B), s = C.scarica(A, B);
 var Kk = pp.K, cat = pp.catodo === 'sinistra' ? [c1, V1] : [c2, V2], an = pp.catodo === 'sinistra' ? [c2, V2] : [c1, V1];
 // (an0 + z)/Van = K·(cat0 − z)/Vcat
 var z = (Kk * cat[0] * cat[1] / cat[1] - an[0] * an[1] / an[1]) / (1 / an[1] + Kk / cat[1]);
 if (Math.abs(s.q / 2 - z) > 1e-9 * Math.max(1, z) || Math.abs(s.Efin) > 1e-9) bad++;
}
t('60 pile metallo/metallo: scarica = soluzione lineare, E finale = 0', bad === 0, bad);
// pila a concentrazione Cu2+/Cu+ (Pt): q = 0,025 mol
var cu = function (a, b) { return { E0: 0.153, n: 1, V: 1, sp: [{ nome: 'Cu2+', nu: -1, c: a }, { nome: 'Cu+', nu: 1, c: b }] }; };
t('Cu²⁺/Cu⁺: q di scarica = 0,02/0,8 = 0,025', Math.abs(C.scarica(cu(0.1, 0.2), cu(0.1, 0.4)).q - 0.025) < 1e-12);
// K enorme: la specie limitante si esaurisce ma resta > 0 e E finale = 0
var s27 = C.scarica({ E0: 0, n: 2, V: 1, sp: [{ nome: 'H+', nu: -2, c: 0, acido: { C: 2.2e-3, Ka: 1.6e-5 } }, { nome: 'H2', nu: 1, ph: 'g', p: 1 }] }, met(0.34, 0.15));
t('K enorme: Cu²⁺ residuo > 0 e ≈ [H⁺]²/K', s27.cat['M2+'] > 0 && rel(s27.cat['M2+'], Math.pow(s27.an['H+'], 2) / Math.pow(10, 2 * 0.34 / 0.0592)) < 1e-6, s27.cat['M2+']);
t('Faraday: 2,00 A per 965 s = 0,0200 mol e⁻', Math.abs(C.moliElettroni(2, 965) - 0.02) < 1e-5 && Math.abs(C.tempoFaraday(0.02, 2) - 964.85) < 1e-9);
t('mcm(2,3) = 6, mcm(1,2) = 2', C.mcm(2, 3) === 6 && C.mcm(1, 2) === 2);

/* ---- 5) masse molari e formattazione ---- */
t('masse molari: NH4NO3 80,04; Ca(OH)2 74,09; Ag2CrO4 331,73', Math.abs(C.massaMolare('NH4NO3') - 80.04) < 0.01 && Math.abs(C.massaMolare('Ca(OH)2') - 74.09) < 0.01 && Math.abs(C.massaMolare('Ag2CrO4') - 331.73) < 0.01);
t('num: 1,23·10⁻⁵ · 4,32·10⁻⁴ · 123 · 0,0300 · 9,9996e-5 → 1,00·10⁻⁴', C.num(1.234e-5) === '1,23·10⁻⁵' && C.num(0.0004321) === '4,32·10⁻⁴' && C.num(123.456) === '123' && C.num(0.03) === '0,0300' && C.num(9.9996e-5) === '1,00·10⁻⁴', [C.num(1.234e-5), C.num(0.03), C.num(9.9996e-5)].join(' '));

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
