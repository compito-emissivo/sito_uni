/* Test del nucleo di calcolo del Blocco 3 (materie/chimica/b3/core.js).
 * Valori attesi INDIPENDENTI: soluzioni della docente (esercitazioni 2 e 3, slide 9 pag. 41), esempi svolti degli appunti
 * (p. 94–109) e calcoli a mano. Il conteggio degli atomi per controllare i bilanciamenti usa un parser scritto qui,
 * non quello del nucleo; le masse molari si confrontano con la tabella del Blocco 1 (AtlasB1, altra fonte). */
require('../materie/chimica/b3/core.js'); require('../materie/chimica/b1/atlante.js');
var C = ChimicaB3, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function near(a, b, rel) { return Math.abs(a - b) <= (rel || 0.005) * Math.abs(b); }

/* parser indipendente: espande le parentesi ricorsivamente con una regex */
function conta(f) {
 var q = 0, m = f.match(/\^(\d*)([+-])$/); if (m) { q = (m[1] ? +m[1] : 1) * (m[2] === '+' ? 1 : -1); f = f.slice(0, m.index); }
 if (f === 'e') return { a: {}, q: -1 };
 while (/\(/.test(f)) f = f.replace(/\(([^()]*)\)(\d*)/, function (x, inn, k) { return inn.replace(/([A-Z][a-z]?)(\d*)/g, function (y, e, n) { return e + ((n ? +n : 1) * (k ? +k : 1)); }); });
 var a = {}; f.replace(/([A-Z][a-z]?)(\d*)/g, function (x, e, n) { a[e] = (a[e] || 0) + (n ? +n : 1); });
 return { a: a, q: q };
}
function bilanciata(r, p, cr, cp) {
 var s = {}, add = function (f, k, sg) { var c = conta(f); for (var e in c.a) s[e] = (s[e] || 0) + sg * k * c.a[e]; s.q = (s.q || 0) + sg * k * c.q; };
 r.forEach(function (f, i) { add(f, cr[i], 1); }); p.forEach(function (f, i) { add(f, cp[i], -1); });
 return Object.keys(s).every(function (k) { return s[k] === 0; });
}

/* ---- parser e masse molari ---- */
var D1 = AtlasB1._core.C;
var massB1 = function (f) { var c = conta(f).a, M = 0; for (var e in c) M += D1.MASS54[D1.SYM54.indexOf(e)] * c[e]; return M; };
['H2O', 'NaCl', 'Fe2(SO4)3', 'Cu(NO3)2', 'KMnO4', 'K2Cr2O7', 'C8H18', 'Ca3(PO4)2', '(NH4)2SO4', 'Al2(SO4)3', 'KIO4', 'AgNO3', 'Na2S2O3', 'C12H22O11'].forEach(function (f) {
 t('massa molare ' + f + ' = tabella del Blocco 1', near(C.massaMolare(f), massB1(f), 2e-4), C.massaMolare(f).toFixed(3) + ' vs ' + massB1(f).toFixed(3));
});
t('parser: Fe2(SO4)3 → Fe 2, S 3, O 12', JSON.stringify(C.parse('Fe2(SO4)3').atomi) === JSON.stringify({ Fe: 2, S: 3, O: 12 }));
t('parser: CuSO4*5H2O → H 10, O 9', C.parse('CuSO4*5H2O').atomi.H === 10 && C.parse('CuSO4*5H2O').atomi.O === 9);
t('parser: carica Cr2O7^2- = −2, NH4^+ = +1, e^- = −1', C.parse('Cr2O7^2-').q === -2 && C.parse('NH4^+').q === 1 && C.parse('e^-').q === -1);
var errore = false; try { C.parse('Xx2'); } catch (e) { errore = true; } t('parser: elemento sconosciuto → errore', errore);
t('pedici Unicode: Fe2(SO4)3 → Fe₂(SO₄)₃, SO4^2- → SO₄²⁻', C.bella('Fe2(SO4)3') === 'Fe₂(SO₄)₃' && C.bella('SO4^2-') === 'SO₄²⁻');

/* ---- numeri di ossidazione: esempi delle slide 7 e degli appunti, più casi a mano ---- */
var NOX = [['Na2SO4', 'S', '+6'], ['PO4^3-', 'P', '+5'], ['K2Cr2O7', 'Cr', '+6'], ['MnO4^-', 'Mn', '+7'], ['H2O2', 'O', '−1'], ['OF2', 'O', '+2'], ['BF3', 'B', '+3'],
 ['CO', 'C', '+2'], ['CO2', 'C', '+4'], ['NH3', 'N', '−3'], ['CH4', 'C', '−4'], ['C2H6', 'C', '−3'], ['C3H8', 'C', '−8/3'], ['C5H12', 'C', '−12/5'], ['I3^-', 'I', '−1/3'],
 ['KO2', 'O', '−1/2'], ['Na2O2', 'O', '−1'], ['LiH', 'H', '−1'], ['CaH2', 'H', '−1'], ['BeH2', 'H', '−1'], ['NaClO', 'Cl', '+1'], ['HClO4', 'Cl', '+7'], ['Cl2O7', 'Cl', '+7'],
 ['NH4^+', 'N', '−3'], ['Na2S2O3', 'S', '+2'], ['FeSO4', 'Fe', '+2'], ['Fe2(SO4)3', 'Fe', '+3'], ['Cu(NO3)2', 'Cu', '+2'], ['FeCl3', 'Fe', '+3'], ['PCl5', 'P', '+5'],
 ['H2C2O4', 'C', '+3'], ['H2SnO3', 'Sn', '+4'], ['K2MnO4', 'Mn', '+6'], ['MnO2', 'Mn', '+4'], ['Mn2O3', 'Mn', '+3'], ['MnSO4', 'Mn', '+2'], ['P2O7^4-', 'P', '+5'],
 ['S8', 'S', '0'], ['Fe^3+', 'Fe', '+3'], ['HIO3', 'I', '+5'], ['N2O5', 'N', '+5'], ['NO2^-', 'N', '+3'], ['SO3^2-', 'S', '+4'], ['ICl', 'I', '+1'], ['(NH4)2SO4', 'S', '+6'], ['(NH4)2SO4', 'N', '−3'],
 ['CrO4^2-', 'Cr', '+6'], ['H2S', 'S', '−2'], ['N2H4', 'N', '−2'], ['K2S', 'S', '−2'], ['Cu2O', 'Cu', '+1'], ['PbO2', 'Pb', '+4'], ['NaH', 'H', '−1']];
NOX.forEach(function (x) { var r = C.noSpecie(x[0]); t('n.o. di ' + x[1] + ' in ' + x[0] + ' = ' + x[2], r.ok && C.fstr(r.val[x[1]]) === x[2], r.ok ? C.fstr(r.val[x[1]]) : r.motivo); });
t('NH4NO3: N −3 in NH₄⁺ e +5 in NO₃⁻ (media +1)', (function () { var r = C.noSpecie('NH4NO3'); return C.fstr(r.parti[0].val.N) === '−3' && C.fstr(r.parti[1].val.N) === '+5' && C.fstr(r.val.N) === '+1' && r.medio; })());
t('C3H8 segnalato come n.o. medio', C.noSpecie('C3H8').medio === true && C.noSpecie('Na2SO4').medio === false);
// proprietà: per ogni specie la somma indice × n.o. = carica (controllo con il parser indipendente)
NOX.forEach(function (x) {
 var r = C.noSpecie(x[0]), c = conta(x[0]), s = 0; for (var e in c.a) s += c.a[e] * C.fval(r.val[e]);
 t('somma dei n.o. = carica in ' + x[0], Math.abs(s - c.q) < 1e-9, s);
});

/* ---- nomenclatura: formule e nomi contro le slide 8 e i test d'esame ---- */
var cat = function (f, q) { return C.CATIONI.filter(function (x) { return x.f === f && x.q === q; })[0]; };
var an = function (f) { return C.ANIONI.filter(function (x) { return x.f === f; })[0]; };
[[['Ca', 2], 'ClO3', 'Ca(ClO3)2', 'clorato(V) di calcio'], [['Cu', 2], 'SO3', 'CuSO3', 'solfato(IV) di rame(II)'], [['NH4', 1], 'NO3', 'NH4NO3', 'nitrato(V) di ammonio'],
 [['NH4', 1], 'NO2', 'NH4NO2', 'nitrato(III) di ammonio'], [['K', 1], 'HS', 'KHS', 'idrogenosolfuro di potassio'], [['Fe', 3], 'SO4', 'Fe2(SO4)3', 'solfato(VI) di ferro(III)'],
 [['Na', 1], 'ClO', 'NaClO', 'clorato(I) di sodio'], [['Ca', 2], 'HCO3', 'Ca(HCO3)2', 'idrogenocarbonato(IV) di calcio'], [['Ca', 2], 'SO3', 'CaSO3', 'solfato(IV) di calcio'],
 [['Na', 1], 'S', 'Na2S', 'solfuro di sodio'], [['Al', 3], 'O', 'Al2O3', 'ossido di alluminio'], [['Fe', 3], 'Cl', 'FeCl3', 'cloruro di ferro(III)'], [['K', 1], 'NO2', 'KNO2', 'nitrato(III) di potassio'],
 [['Na', 1], 'HCO3', 'NaHCO3', 'idrogenocarbonato(IV) di sodio'], [['NH4', 1], 'SO4', '(NH4)2SO4', 'solfato(VI) di ammonio'], [['Ba', 2], 'SO4', 'BaSO4', 'solfato(VI) di bario'],
 [['Ca', 2], 'OH', 'Ca(OH)2', 'idrossido di calcio'], [['Fe', 2], 'OH', 'Fe(OH)2', 'idrossido di ferro(II)'], [['Cu', 2], 'NO3', 'Cu(NO3)2', 'nitrato(V) di rame(II)']]
 .forEach(function (x) {
  var c = cat(x[0][0], x[0][1]), a = an(x[1]);
  t('formula ' + x[3] + ' = ' + x[2], C.formulaSale(c, a) === x[2], C.formulaSale(c, a));
  t('nome (docente) di ' + x[2] + ' = ' + x[3], C.nomiSale(c, a).stock === x[3], C.nomiSale(c, a).stock);
 });
// nomi tradizionali e con prefissi (slide 8 pag. 9–10 e 16)
t('FeCl3: tricloruro di ferro / cloruro ferrico', C.nomiSale(cat('Fe', 3), an('Cl')).prefissi === 'tricloruro di ferro' && C.nomiSale(cat('Fe', 3), an('Cl')).trad === 'cloruro ferrico');
t('Fe2O3: triossido di diferro / ossido ferrico', C.nomiSale(cat('Fe', 3), an('O')).prefissi === 'triossido di diferro' && C.nomiSale(cat('Fe', 3), an('O')).trad === 'ossido ferrico');
t('FeO: monossido di ferro (slide 8 pag. 10)', C.nomiSale(cat('Fe', 2), an('O')).prefissi === 'monossido di ferro');
t('MgO: ossido di magnesio; Na2O: ossido di disodio; K2S: solfuro di dipotassio', C.nomiSale(cat('Mg', 2), an('O')).prefissi === 'ossido di magnesio' && C.nomiSale(cat('Na', 1), an('O')).prefissi === 'ossido di disodio' && C.nomiSale(cat('K', 1), an('S')).prefissi === 'solfuro di dipotassio');
t('CuSO4: solfato rameico; Cu2SO4: solfato rameoso; FeCO3: carbonato ferroso (slide 8 pag. 16)', C.nomiSale(cat('Cu', 2), an('SO4')).trad === 'solfato rameico' && C.formulaSale(cat('Cu', 1), an('SO4')) === 'Cu2SO4' && C.nomiSale(cat('Cu', 1), an('SO4')).trad === 'solfato rameoso' && C.nomiSale(cat('Fe', 2), an('CO3')).trad === 'carbonato ferroso');
t('Fe2(CO3)3 carbonato ferrico; KClO ipoclorito di potassio', C.formulaSale(cat('Fe', 3), an('CO3')) === 'Fe2(CO3)3' && C.nomiSale(cat('Fe', 3), an('CO3')).trad === 'carbonato ferrico' && C.nomiSale(cat('K', 1), an('ClO')).trad === 'ipoclorito di potassio');
// numeri romani nei nomi della docente = n.o. calcolato dell'atomo centrale
C.ANIONI.filter(function (a) { return a.s && /\(([IVX]+)\)/.test(a.s); }).forEach(function (a) {
 var rom = a.s.match(/\(([IVX]+)\)/)[1], q = a.q === -1 ? '-' : (-a.q) + '-', r = C.noSpecie(a.f + '^' + q), el = Object.keys(r.val).filter(function (e) { return e !== 'O' && e !== 'H'; })[0];
 t('numero romano di ' + a.s + ' = n.o. di ' + el + ' in ' + a.f, C.ROM.indexOf(rom) === C.fval(r.val[el]), C.fstr(r.val[el]));
});
C.MOLECOLARI.forEach(function (m) {
 var r = C.noSpecie(m.f), rom = (m.s || '').match(/\(([IVX]+)\)/);
 if (rom) t('numero romano in ' + m.s + ' (' + m.f + ') = n.o. di ' + m.el, C.ROM.indexOf(rom[1]) === C.fval(r.val[m.el]), C.fstr(r.val[m.el]));
});
// regola -oso (n.o. basso) / -ico (alto)
var multi = {}; C.CATIONI.filter(function (c) { return c.t; }).forEach(function (c) { (multi[c.f] = multi[c.f] || []).push(c); });
Object.keys(multi).forEach(function (f) { var L = multi[f].sort(function (a, b) { return a.q - b.q; }); t('-oso al n.o. basso, -ico al alto: ' + f, /oso$/.test(L[0].t) && /ico$/.test(L[1].t)); });

/* ---- bilanciamento: soluzioni della docente ---- */
var SOL = [
 [['Al', 'O2'], ['Al2O3'], [4, 3, 2]],
 [['HNO3', 'S'], ['NO', 'SO2', 'H2O'], [4, 3, 4, 3, 2]],
 [['KMnO4', 'KI', 'H2SO4'], ['MnSO4', 'I2', 'K2SO4', 'H2O'], [2, 10, 8, 2, 5, 6, 8]],
 [['KMnO4', 'K2S', 'HCl'], ['MnCl2', 'SO2', 'KCl', 'H2O'], [6, 5, 28, 6, 5, 16, 14]],
 [['Cu(NO3)2', 'KI', 'KOH'], ['Cu', 'KIO3', 'KNO3', 'H2O'], [3, 1, 6, 3, 1, 6, 3]],
 [['Al', 'KMnO4', 'HCl'], ['AlCl3', 'MnCl2', 'KCl', 'H2O'], [5, 3, 24, 5, 3, 3, 12]],
 [['K2Cr2O7', 'FeSO4', 'H2SO4'], ['Fe2(SO4)3', 'K2SO4', 'Cr2(SO4)3', 'H2O'], [1, 6, 7, 3, 1, 1, 7]],
 [['MnO2', 'HCl'], ['MnCl2', 'Cl2', 'H2O'], [1, 4, 1, 1, 2]],
 [['I2', 'HNO3'], ['HIO3', 'NO2', 'H2O'], [1, 10, 2, 10, 4]],
 [['Ag', 'HNO3'], ['AgNO3', 'NO', 'H2O'], [3, 4, 3, 1, 2]],
 [['Fe(NO3)2', 'HNO3'], ['Fe(NO3)3', 'NO', 'H2O'], [3, 4, 3, 1, 2]],
 [['CuSO4', 'KI'], ['CuI', 'I2', 'K2SO4'], [2, 4, 2, 1, 2]],
 [['KIO4', 'KI', 'HCl'], ['KCl', 'I2', 'H2O'], [1, 7, 8, 8, 4, 4]],
 [['Cu', 'AgNO3'], ['Cu(NO3)2', 'Ag'], [1, 2, 1, 2]],
 [['Al', 'H2O', 'NaOH'], ['NaAlO2', 'H2'], [2, 2, 2, 2, 3]],
 [['H3PO4', 'CuO'], ['Cu3(PO4)2', 'H2O'], [2, 3, 1, 3]],
 [['Ca^2+', 'HPO4^2-', 'NH3'], ['Ca3(PO4)2', 'NH4^+'], [3, 2, 2, 1, 2]],
 [['C3H8', 'O2'], ['CO2', 'H2O'], [1, 5, 3, 4]],
 [['C6H6', 'O2'], ['CO2', 'H2O'], [2, 15, 12, 6]],
 [['PCl3', 'H2O'], ['H3PO3', 'HCl'], [1, 3, 1, 3]],
 [['Na2SO4', 'BaCl2'], ['BaSO4', 'NaCl'], [1, 1, 1, 2]],
 [['Cr2(SO4)3'], ['Cr2O3', 'SO3'], [1, 1, 3]],
 [['Al2(SO4)3', 'Ca(OH)2'], ['Al(OH)3', 'CaSO4'], [1, 3, 2, 3]],
 [['NaHCO3'], ['Na2CO3', 'CO2', 'H2O'], [2, 1, 1, 1]],
 [['K2CrO4', 'H2SO4'], ['K2Cr2O7', 'H2O', 'K2SO4'], [2, 1, 1, 1, 1]],
 [['NH3', 'NaClO'], ['N2H4', 'NaCl', 'H2O'], [2, 1, 1, 1, 1]],
 [['H2SO4', 'KI'], ['K2SO4', 'K2S', 'I2', 'H2O'], [4, 8, 3, 1, 4, 4]],
 [['Mg', 'Fe2O3'], ['MgO', 'Fe'], [3, 1, 3, 2]],
 [['Sn', 'HNO3', 'H2O'], ['H2SnO3', 'NO'], [3, 4, 1, 3, 4]],
 [['Al', 'HCl'], ['AlCl3', 'H2'], [2, 6, 2, 3]],
 [['C8H18', 'O2'], ['CO2', 'H2O'], [2, 25, 16, 18]]
];
SOL.forEach(function (x) {
 var b = C.bilancia(x[0], x[1]);
 t('bilancia ' + x[0].join('+') + ' → ' + x[1].join('+') + ' = ' + x[2].join(','), b.ok && b.c.join(',') === x[2].join(','), b.ok ? b.c.join(',') : b.motivo);
 t('  (controllo indipendente della soluzione attesa)', bilanciata(x[0], x[1], x[2].slice(0, x[0].length), x[2].slice(x[0].length)));
});
t('KMnO4 + H2O2 molecolare: più soluzioni → segnalato, non inventato', C.bilancia(['MnO4^-', 'H2O2', 'H^+'], ['Mn^2+', 'O2', 'H2O']).ok === false && C.bilancia(['MnO4^-', 'H2O2', 'H^+'], ['Mn^2+', 'O2', 'H2O']).dim === 2);
t('formule incompatibili: nessuna soluzione', C.bilancia(['NaCl'], ['KBr']).ok === false);

/* ---- semireazioni (metodo della docente) contro esercitazione 3 e slide 9 ---- */
function eqStr(L) { return L.map(function (x) { return x[0] + ' ' + x[1]; }).sort().join(' + '); }
function eqEq(r, sx, dx) { return eqStr(r.r) === eqStr(sx) && eqStr(r.p) === eqStr(dx); }
var s1 = C.semireazione('NO3^-', 'NO', 'acido');
t('NO3- → NO (acido): NO3- + 3e + 4H+ → NO + 2H2O (esercitazione 3)', eqEq(s1, [[1, 'NO3^-'], [3, 'e^-'], [4, 'H^+']], [[1, 'NO'], [2, 'H2O']]) && s1.tipo === 'riduzione' && s1.e === 3);
var s2 = C.semireazione('NO3^-', 'NO', 'basico');
t('NO3- → NO (basico): NO3- + 3e + 2H2O → NO + 4OH- (esercitazione 3)', eqEq(s2, [[1, 'NO3^-'], [3, 'e^-'], [2, 'H2O']], [[1, 'NO'], [4, 'OH^-']]));
var s3 = C.semireazione('H2O2', 'O2', 'basico');
t('H2O2 → O2 (basico): H2O2 + 2OH- → O2 + 2e + 2H2O', eqEq(s3, [[1, 'H2O2'], [2, 'OH^-']], [[1, 'O2'], [2, 'e^-'], [2, 'H2O']]) && s3.tipo === 'ossidazione');
var s4 = C.semireazione('Cl2', 'ClO3^-', 'basico');
t('Cl2 → ClO3- (basico): Cl2 + 12OH- → 2ClO3- + 10e + 6H2O', eqEq(s4, [[1, 'Cl2'], [12, 'OH^-']], [[2, 'ClO3^-'], [10, 'e^-'], [6, 'H2O']]));
var s5 = C.semireazione('MnO4^-', 'Mn^2+', 'acido');
t('MnO4- → Mn2+ (acido): 5 e acquistati, 8 H+, 4 H2O (Q3.19)', s5.e === 5 && s5.tipo === 'riduzione' && eqEq(s5, [[1, 'MnO4^-'], [5, 'e^-'], [8, 'H^+']], [[1, 'Mn^2+'], [4, 'H2O']]));
var s6 = C.semireazione('I^-', 'IO3^-', 'basico');
t('I- → IO3- (basico): I- + 6OH- → IO3- + 3H2O + 6e (appunti es. 9)', eqEq(s6, [[1, 'I^-'], [6, 'OH^-']], [[1, 'IO3^-'], [6, 'e^-'], [3, 'H2O']]));
var RX = [
 [['NO3^-', 'NO'], ['H2O2', 'O2'], 'basico', [[2, 'NO3^-'], [3, 'H2O2']], [[2, 'NO'], [2, 'OH^-'], [3, 'O2'], [2, 'H2O']], 'esercitazione 3'],
 [['Cl2', 'Cl^-'], ['Cl2', 'ClO3^-'], 'basico', [[3, 'Cl2'], [6, 'OH^-']], [[1, 'ClO3^-'], [5, 'Cl^-'], [3, 'H2O']], 'esercitazione 3'],
 [['NO3^-', 'NO'], ['Fe^2+', 'Fe^3+'], 'acido', [[3, 'Fe^2+'], [4, 'H^+'], [1, 'NO3^-']], [[3, 'Fe^3+'], [1, 'NO'], [2, 'H2O']], 'esercitazione 3'],
 [['Cu^2+', 'Cu^+'], ['I^-', 'I2'], 'acido', [[2, 'Cu^2+'], [2, 'I^-']], [[2, 'Cu^+'], [1, 'I2']], 'esercitazione 3'],
 [['NO3^-', 'NO'], ['Ag', 'Ag^+'], 'acido', [[3, 'Ag'], [1, 'NO3^-'], [4, 'H^+']], [[3, 'Ag^+'], [1, 'NO'], [2, 'H2O']], 'slide 9 pag. 27'],
 [['Cu^2+', 'Cu'], ['I^-', 'IO3^-'], 'basico', [[3, 'Cu^2+'], [1, 'I^-'], [6, 'OH^-']], [[3, 'Cu'], [1, 'IO3^-'], [3, 'H2O']], 'slide 9 pag. 19'],
 [['NO3^-', 'NO'], ['S', 'SO2'], 'acido', [[4, 'NO3^-'], [4, 'H^+'], [3, 'S']], [[4, 'NO'], [3, 'SO2'], [2, 'H2O']], 'slide 9 pag. 33 in forma ionica'],
 [['Cr2O7^2-', 'Cr^3+'], ['Fe^2+', 'Fe^3+'], 'acido', [[1, 'Cr2O7^2-'], [6, 'Fe^2+'], [14, 'H^+']], [[2, 'Cr^3+'], [6, 'Fe^3+'], [7, 'H2O']], 'a mano'],
 [['MnO4^-', 'MnO2'], ['I^-', 'I2'], 'basico', [[2, 'MnO4^-'], [6, 'I^-'], [4, 'H2O']], [[2, 'MnO2'], [3, 'I2'], [8, 'OH^-']], 'a mano'],
 [['Br2', 'Br^-'], ['Br2', 'BrO3^-'], 'basico', [[3, 'Br2'], [6, 'OH^-']], [[5, 'Br^-'], [1, 'BrO3^-'], [3, 'H2O']], 'a mano'],
 [['MnO4^-', 'Mn^2+'], ['H2O2', 'O2'], 'acido', [[2, 'MnO4^-'], [5, 'H2O2'], [6, 'H^+']], [[2, 'Mn^2+'], [5, 'O2'], [8, 'H2O']], 'a mano'],
 [['CrO4^2-', 'Cr^3+'], ['H2C2O4', 'CO2'], 'acido', [[2, 'CrO4^2-'], [3, 'H2C2O4'], [10, 'H^+']], [[2, 'Cr^3+'], [6, 'CO2'], [8, 'H2O']], 'a mano'],
 [['MnO4^-', 'Mn^2+'], ['Fe^2+', 'Fe^3+'], 'acido', [[1, 'MnO4^-'], [5, 'Fe^2+'], [8, 'H^+']], [[1, 'Mn^2+'], [5, 'Fe^3+'], [4, 'H2O']], 'a mano'],
 [['Cr2O7^2-', 'Cr^3+'], ['NH4^+', 'N2'], 'acido', [[1, 'Cr2O7^2-'], [2, 'NH4^+'], [6, 'H^+']], [[2, 'Cr^3+'], [1, 'N2'], [7, 'H2O']], 'a mano']
];
RX.forEach(function (x) {
 var r = C.redox(x[0], x[1], x[2]);
 t('redox ' + x[0][0] + ' + ' + x[1][0] + ' (' + x[2] + ', ' + x[5] + ')', r.ok && eqEq(r, x[3], x[4]), r.ok ? C.bellaEq(r) : r.motivo);
 t('  atomi e carica conservati (controllo indipendente)', bilanciata(x[3].map(function (y) { return y[1]; }), x[4].map(function (y) { return y[1]; }), x[3].map(function (y) { return y[0]; }), x[4].map(function (y) { return y[0]; })));
});
t('dismutazione Br2: 5 elettroni scambiati', C.redox(['Br2', 'Br^-'], ['Br2', 'BrO3^-'], 'basico').e === 5);
t('specie scambiate (ossidante dato come riducente) → errore', C.redox(['Fe^2+', 'Fe^3+'], ['MnO4^-', 'Mn^2+'], 'acido').ok === false);

/* ---- limitante e combustioni: esempi svolti degli appunti e delle slide ---- */
var L1 = C.limitante(C.bilancia(['H2', 'O2'], ['H2O']), { H2: 10, O2: 7 });
t('10 mol H2 + 7 mol O2: H2 limitante, 10 H2O, restano 2 O2 (slide 9 pag. 13)', L1.lim === 'H2' && near(L1.prodotti.H2O, 10) && near(L1.resta.O2, 2));
var L2 = C.limitante(C.bilancia(['HCl', 'Ca(OH)2'], ['CaCl2', 'H2O']), { HCl: 0.15, 'Ca(OH)2': 0.05 });
t('0,15 HCl + 0,05 Ca(OH)2: Ca(OH)2 in difetto, restano 0,05 HCl (slide 9 pag. 12)', L2.lim === 'Ca(OH)2' && near(L2.resta.HCl, 0.05) && near(L2.prodotti.CaCl2, 0.05));
var b4 = C.bilancia(['Al', 'O2'], ['Al2O3']), L4 = C.limitante(b4, { Al: 5.40 / 27.0, O2: 3.20 / 32.0 });
t('appunti es. 4: O2 limitante, 0,0667 mol Al2O3, resta 0,0667 mol Al', L4.lim === 'O2' && near(L4.prodotti.Al2O3, 0.0667, 0.002) && near(L4.resta.Al, 0.0667, 0.002));
var L5 = C.limitante(C.bilancia(['N2', 'H2'], ['NH3']), { N2: 3, H2: 6 });
t('Q3.16: 3 N2 + 6 H2 → 4 NH3, H2 limitante', L5.lim === 'H2' && near(L5.prodotti.NH3, 4));
t('combustione: O2 per mole = x + y/4 (CH4 2, C3H8 5, C6H6 7,5, C8H18 12,5)', C.combustione('CH4').O2 === 2 && C.combustione('C3H8').O2 === 5 && C.combustione('C6H6').O2 === 7.5 && C.combustione('C8H18').O2 === 12.5);
t('combustione dell\'etanolo C2H6O: 3 O2', C.combustione('C2H6O').O2 === 3);
var suc = C.combustione('C12H22O11'), nS = 0.342 / C.massaMolare('C12H22O11');
t('slide 9 pag. 51: 0,342 g di saccarosio → 0,528 g CO2 e 0,198 g H2O', near(nS * suc.CO2 * C.massaMolare('CO2'), 0.528, 0.005) && near(nS * suc.H2O * C.massaMolare('H2O'), 0.198, 0.005), (nS * suc.CO2 * C.massaMolare('CO2')).toFixed(4) + ' / ' + (nS * suc.H2O * C.massaMolare('H2O')).toFixed(4));
var nCH4 = 10.0 / C.massaMolare('CH4');
t('appunti es. 10: aria per 10,0 g di CH4 con eccesso del 15% ≈ 6,85 mol', near(nCH4 * 2 / 0.21 * 1.15, 6.85, 0.01), (nCH4 * 2 / 0.21 * 1.15).toFixed(3));

/* ---- problemi: risultati contro la docente e contro calcoli a mano ---- */
function ris(id, k) { return C.risolvi(id).ris.filter(function (r) { return r.id === k; })[0].v; }
var ATT = [
 ['P3.1', 'a', 11.78, 'a mano: NaClO limitante, 0,2015 mol × 58,44'],
 ['P3.2', 'a', 97.5, 'docente (esercitazione 2)'],
 ['P3.3', 'b1', 5.33, 'a mano'], ['P3.3', 'b2', 1.72, 'a mano'],
 ['P3.4', 'a', 23.4, 'docente (esercitazione 2)'], ['P3.4', 'b', 64.5, 'a mano'],
 ['P3.5', 'a', 0.15, 'docente (esercitazione 3)'], ['P3.6', 'a', 18.58, 'docente (esercitazione 3)'], ['P3.7', 'a', 21.57, 'docente (esercitazione 3)'],
 ['P3.8', 'a', 6, 'a mano'], ['P3.8', 'b', 6, 'a mano'], ['P3.8', 'c', 5, 'a mano'],
 ['P3.9', 'b', 2.100, 'a mano: 0,00900 × 233,39'], ['P3.9', 'c1', 0.0125, 'a mano'], ['P3.9', 'c2', 0.250, 'a mano'], ['P3.9', 'c3', 0.225, 'a mano'],
 ['P3.10', 'b', 0.0736, 'a mano'], ['P3.10', 'c', 0.2795, 'a mano'],
 ['P3.11', 'b1', 350.1, 'a mano'], ['P3.11', 'b2', 1509, 'a mano'], ['P3.11', 'b3', 308.2, 'a mano'], ['P3.11', 'b4', 141.9, 'a mano'],
 ['C-07062024-2', 'a', 1119, 'a mano: Fe2O3 limitante'], ['C-07062024-2', 'b', 9815, 'a mano: 10,02 × 979,6 kJ'],
 ['C-12012024-2', 'a', 1072, 'a mano: Mg limitante'], ['C-12012024-2', 'b', 9404, 'a mano: 9,600 × 979,6 kJ'],
 ['C-12012024-4', 'a', 47.9, 'a mano: 0,01784 mol N2'], ['C-30012026-2', 'a', 0.2231, 'a mano: 25/22,414/5'], ['C-08022023-1', 'a', 0.1831, 'a mano: (2 − 1,935)/0,355']
];
ATT.forEach(function (x) { var v = ris(x[0], x[1]); t(x[0] + ' ' + x[1] + ' = ' + x[2] + ' (' + x[3] + ')', near(v, x[2], 0.003), v); });
t('P3.3 a: limitante Cl2', ris('P3.3', 'a') === 'Cl2');
t('P3.11 c: massa conservata (100 + O2 = CO2 + H2O)', near(100 + ris('P3.11', 'b1'), ris('P3.11', 'b3') + ris('P3.11', 'b4'), 1e-9));
Object.keys(C.PROBLEMI).forEach(function (id) { var s = C.risolvi(id); t('problema ' + id + ': passi e risultati numerici finiti', s.passi.length > 0 && s.ris.every(function (r) { return typeof r.v === 'string' || isFinite(r.v); })); });

console.log(ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
