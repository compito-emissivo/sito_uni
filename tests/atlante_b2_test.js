/* Test del modello VSEPR (Blocco 2) e verifica incrociata delle risposte Q2.x con il modello. */
require('../materie/chimica/b2/atlante.js');
var C = AtlasB2._core, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
// 1) le 13 combinazioni (legami, doppietti)
var exp = { '2,0': ['lineare', 'lineare', 'AX2'], '3,0': ['trigonale planare', 'trigonale planare', 'AX3'], '2,1': ['trigonale planare', 'angolata', 'AX2E'],
 '4,0': ['tetraedrica', 'tetraedrica', 'AX4'], '3,1': ['tetraedrica', 'piramidale trigonale', 'AX3E'], '2,2': ['tetraedrica', 'angolata', 'AX2E2'],
 '5,0': ['bipiramidale trigonale', 'bipiramidale trigonale', 'AX5'], '4,1': ['bipiramidale trigonale', 'ad altalena (see-saw)', 'AX4E'], '3,2': ['bipiramidale trigonale', 'a T', 'AX3E2'], '2,3': ['bipiramidale trigonale', 'lineare', 'AX2E3'],
 '6,0': ['ottaedrica', 'ottaedrica', 'AX6'], '5,1': ['ottaedrica', 'piramidale a base quadrata', 'AX5E'], '4,2': ['ottaedrica', 'planare quadrata', 'AX4E2'] };
Object.keys(exp).forEach(function (k) { var p = k.split(','), I = C.info(+p[0], +p[1]); t('combinazione ' + k + ' → ' + exp[k][2] + ' ' + exp[k][1], I && I.geoE === exp[k][0] && I.geoM === exp[k][1] && I.ax === exp[k][2], I && I.ax + ' ' + I.geoM); });
t('ibridazioni sp…sp³d²', C.info(2, 0).hyb === 'sp' && C.info(2, 1).hyb === 'sp²' && C.info(2, 2).hyb === 'sp³' && C.info(4, 1).hyb === 'sp³d' && C.info(4, 2).hyb === 'sp³d²');
// 2) angoli ideali
function angs(n) { var P = C.POS[n], a = [], i, j; for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) a.push(Math.round(C.angDeg(P[i], P[j]) * 100) / 100); return a.sort(function (x, y) { return x - y; }); }
t('lineare 180°', angs(2).every(function (x) { return x === 180; }));
t('trigonale planare 120°', angs(3).every(function (x) { return x === 120; }));
t('tetraedrica 109,47°', angs(4).every(function (x) { return Math.abs(x - 109.47) < 0.01; }), angs(4).join());
var a5 = angs(5); t('bipiramidale: 6×90°, 3×120°, 1×180°', a5.filter(function (x) { return x === 90; }).length === 6 && a5.filter(function (x) { return x === 120; }).length === 3 && a5.filter(function (x) { return x === 180; }).length === 1, a5.join());
var a6 = angs(6); t('ottaedrica: 12×90°, 3×180°', a6.filter(function (x) { return x === 90; }).length === 12 && a6.filter(function (x) { return x === 180; }).length === 3);
[1, 2, 3].forEach(function (nl) { var P = C.positions(5 - nl, nl); t('bipiramidale: ' + nl + ' LP tutti equatoriali', P.lp.every(function (v) { return Math.abs(v[1]) < 1e-12; })); });
var P6 = C.positions(4, 2); t('ottaedrica: secondo LP trans al primo', Math.abs(C.angDeg(P6.lp[0], P6.lp[1]) - 180) < 1e-9);
// 3) molecole: LP calcolati = tabella; domini; geometrie attese
C.MOL.forEach(function (m) { var L = C.lewis(m); t('LP calcolati ' + m[0] + ' = ' + m[4], L.lp === m[4], L.lp); t('cariche formali ' + m[0] + ': somma = carica', L.fcC + L.fcT.reduce(function (a, b) { return a + b; }, 0) === m[2]); });
var GEO = { 'H₂O': 'angolata', 'NH₃': 'piramidale trigonale', 'CH₄': 'tetraedrica', 'CO₂': 'lineare', 'SO₂': 'angolata', 'SO₃': 'trigonale planare', 'BF₃': 'trigonale planare', 'CCl₄': 'tetraedrica',
 'SF₄': 'ad altalena (see-saw)', 'PCl₅': 'bipiramidale trigonale', 'SF₆': 'ottaedrica', 'ClF₃': 'a T', 'XeF₂': 'lineare', 'XeF₄': 'planare quadrata', 'BrF₅': 'piramidale a base quadrata', 'NH₄⁺': 'tetraedrica',
 'H₃O⁺': 'piramidale trigonale', 'CO₃²⁻': 'trigonale planare', 'NO₂⁻': 'angolata', 'I₃⁻': 'lineare', 'HCN': 'lineare', 'CH₂O': 'trigonale planare', 'ICl₄⁻': 'planare quadrata', 'SOCl₂': 'piramidale trigonale', 'O₃': 'angolata', 'XeO₃': 'piramidale trigonale' };
Object.keys(GEO).forEach(function (k) { var d = C.descr(C.molByName(k)); t('geometria ' + k + ' = ' + GEO[k], d.geoM === GEO[k], d.geoM); });
t('cariche formali: N in NH₄⁺ = +1, centrale di O₃ = +1, N in NO₃⁻ = +1', C.lewis(C.molByName('NH₄⁺')).fcC === 1 && C.lewis(C.molByName('O₃')).fcC === 1 && C.lewis(C.molByName('NO₃⁻')).fcC === 1);
t('BF₃ ottetto incompleto (6 e⁻), PCl₅ 10, SF₆ 12, XeF₂ 10', C.lewis(C.molByName('BF₃')).elettroniCentrale === 6 && C.lewis(C.molByName('PCl₅')).elettroniCentrale === 10 && C.lewis(C.molByName('SF₆')).elettroniCentrale === 12 && C.lewis(C.molByName('XeF₂')).elettroniCentrale === 10);
// 4) polarità
['CO₂', 'CH₄', 'CCl₄', 'CF₄', 'BF₃', 'SF₆', 'XeF₄', 'XeF₂', 'PCl₅', 'SO₃', 'BeCl₂', 'BH₃'].forEach(function (k) { var s = C.dipolo(C.molByName(k)); t(k + ' apolare (somma < 1e-9)', Math.hypot(s[0], s[1], s[2]) < 1e-9, Math.hypot(s[0], s[1], s[2]).toExponential(1)); });
['H₂O', 'NH₃', 'SO₂', 'SF₄', 'ClF₃', 'PCl₃', 'CH₂O', 'HCN', 'CHCl₃', 'CH₂Cl₂', 'BrF₅', 'H₂S', 'SOCl₂', 'O₃'].forEach(function (k) { t(k + ' polare', C.polare(C.molByName(k))); });
// 5) generatori: 2000 estrazioni, risposta = ricalcolo
var seed = 7, rng = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, bad = [];
for (var i = 0; i < 2000; i++) {
 var tipo = ['geometria', 'lp', 'polare', 'costruisci'][i % 4], e = C.genEsercizio(tipo, rng), m = C.molByName(e.mol);
 if (tipo === 'geometria' && (e.ok !== C.descr(m).geoM || e.opz.indexOf(e.ok) < 0 || e.opz.length !== 4)) bad.push(e.mol);
 if (tipo === 'lp' && e.ok !== String(C.lewis(m).lp)) bad.push(e.mol);
 if (tipo === 'polare' && (m[2] !== 0 || e.ok !== (C.polare(m) ? 'sì' : 'no'))) bad.push(e.mol);
 if (tipo === 'costruisci') { var good = C.verificaCostruzione(m, m[3].map(function (x) { return x[1]; }), C.lewis(m).lp), wrong = C.verificaCostruzione(m, m[3].map(function (x) { return x[1]; }), C.lewis(m).lp + 1); if (!good.ok || wrong.ok) bad.push('costruisci ' + e.mol); }
}
t('2000 esercizi: risposte coerenti con il modello', bad.length === 0, bad.slice(0, 5).join(', '));
// 6) verifica incrociata dei quesiti Q2.x che il modello sa decidere
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/chimica/materia.js'); require('../materie/chimica/b2/dati.js');
var B = SITO.byMateria.chimica.blocchi[0].quesiti, lett = function (id) { return 'abcde'[B[id].a]; };
var pol = function (k) { return C.polare(C.molByName(k)); };
t('Q2.12: unica planare quadrata = ICl₄⁻ (a)', lett('b2-Q2.12') === 'a' && ['ICl₄⁻', 'NH₄⁺', 'SF₄', 'XeO₃', 'SO₃'].filter(function (k) { return C.descr(C.molByName(k)).geoM === 'planare quadrata'; }).join() === 'ICl₄⁻');
t('Q2.13: unica polare = SO₂ (d)', lett('b2-Q2.13') === 'd' && ['CO₂', 'BF₃', 'CCl₄', 'SO₂'].filter(pol).join() === 'SO₂');
t('Q2.14: dipolo nullo con legami polari = BF₃ (d)', lett('b2-Q2.14') === 'd' && !pol('BF₃') && pol('NH₃') && pol('H₂O') && pol('SO₂'));
t('Q2.15: FC di N in NH₄⁺ = +1 (c)', lett('b2-Q2.15') === 'c' && C.lewis(C.molByName('NH₄⁺')).fcC === 1);
t('Q2.16: ordine medio NO₃⁻ = (2+1+1)/3 = 4/3 (b)', lett('b2-Q2.16') === 'b' && C.molByName('NO₃⁻')[3].reduce(function (a, x) { return a + x[1]; }, 0) / 3 === 4 / 3);
t('Q2.17: ottetto incompleto = BF₃ (b)', lett('b2-Q2.17') === 'b' && C.lewis(C.molByName('BF₃')).elettroniCentrale < 8 && ['NH₃', 'PCl₅', 'SF₆', 'XeF₂'].every(function (k) { return C.lewis(C.molByName(k)).elettroniCentrale >= 8; }));
t('Q2.18: CH₄ > NH₃ > H₂O (a): LP 0 < 1 < 2', lett('b2-Q2.18') === 'a' && C.lewis(C.molByName('CH₄')).lp === 0 && C.lewis(C.molByName('NH₃')).lp === 1 && C.lewis(C.molByName('H₂O')).lp === 2);
t('Q2.8 sp³d = SF₄ (c)', lett('b2-Q2.8') === 'c' && C.descr(C.molByName('SF₄')).hyb === 'sp³d' && C.descr(C.molByName('PCl₃')).hyb === 'sp³' && C.descr(C.molByName('SF₆')).hyb === 'sp³d²' && C.descr(C.molByName('NH₃')).hyb === 'sp³');
t('Q2.5 sp² = BH₃ (d)', lett('b2-Q2.5') === 'd' && C.descr(C.molByName('BH₃')).hyb === 'sp²' && C.descr(C.molByName('NH₃')).hyb === 'sp³');
t('esame 12/01/24 B #10: sp³ = H₃O⁺ (b)', 'abcde'[B['ex-T-12012024B-10'].a] === 'b' && C.descr(C.molByName('H₃O⁺')).hyb === 'sp³');
t('esame 12/01/24 B #1: CH₂Cl₂ polare, PCl₅ SF₆ BF₃ apolari (d)', 'abcde'[B['ex-T-12012024B-1'].a] === 'd' && pol('CH₂Cl₂') && !pol('PCl₅') && !pol('SF₆') && !pol('BF₃'));
t('esame senza data #4: CCl₄ tetraedrica (b)', 'abcde'[B['ex-T-SecAppello-4'].a] === 'b' && C.descr(C.molByName('CCl₄')).geoM === 'tetraedrica');
t('esame 12/01/24 C #4: SF₄ ad altalena, nessuna opzione la nomina (e)', 'abcde'[B['ex-T-12012024C-4'].a] === 'e' && C.descr(C.molByName('SF₄')).geoM === 'ad altalena (see-saw)');
// ΔEN (Pauling, valori dati nel problema 2.3 / CRC)
var EN = C.EL, d = function (a, b) { return Math.abs(EN[a][1] - EN[b][1]); };
t('Q2.1 HF: ΔEN 1,78 < 1,9 → covalente polare (a)', lett('b2-Q2.1') === 'a' && d('H', 'F') > 0.4 && d('H', 'F') < 1.9);
t('esame 12/01/24 D #8 HCl covalente polare (a): ΔEN 0,96', 'abcde'[B['ex-T-12012024D-8'].a] === 'a' && d('H', 'Cl') > 0.4 && d('H', 'Cl') < 1.7);
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exitCode = 1;
