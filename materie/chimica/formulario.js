/* Formulario interattivo di Chimica (blocchi 1–6). Fonte: 00.APPUNTI_chimica_LATEX.pdf (numeri di pagina) e slide della docente.
 * Ogni formula: {id, b (blocco), u (unità degli appunti), t (titolo), f (HTML della formula), leg (simboli e unità),
 *   cond (condizioni di validità), nota (errori tipici, avvisi), fonte, int (true = integrazione, non nelle slide),
 *   v (variabili: [chiave, simbolo, nome, dimensione, unità base]), eq (per ogni variabile risolvibile: funzione che la ricava
 *   dalle altre, tutte nelle unità base), oppure fn (calcolatrice con ingressi v e uscite), extra (righe aggiuntive),
 *   es (esempio precaricato: dati nelle unità base, incognita, risultato atteso, riferimento), voci (esercizi del sito che la usano)}.
 * Le dimensioni e le unità sono quelle di js/formulario.js (FORMULARIO.UNITA). Tutto è verificato in tests/formulario_test.js.
 * Costanti con i valori usati negli appunti e nei motori dei blocchi (R = 0,08206 L·atm/(mol·K) come in b4–b6). */
(function (g) {
'use strict';
var K = {
 R: 8.314, Ra: 0.08206, NA: 6.022e23, h: 6.626e-34, c: 2.998e8, kB: 1.381e-23, F: 96485, E0: 2.179e-18,
 me: 9.109e-31, e: 1.602e-19, Kw: 1e-14, N: 0.0592, T0: 273.15, Ts: 298.15
};
var COSTANTI = [
 ['R', '8,314 J/(mol·K) = 0,08206 L·atm/(mol·K)', 'Con P in atm e V in L usa 0,08206 (gli appunti scrivono anche 0,082 e 0,0821); con le energie 8,314 (o 8,31).', 'p. 136'],
 ['N<sub>A</sub>', '6,022·10²³ mol⁻¹', 'Numero di Avogadro; u·N<sub>A</sub> = 1 g/mol.', 'p. 18'],
 ['u', '1,6605·10⁻²⁴ g', 'Unità di massa atomica, 1/12 della massa del ¹²C.', 'p. 17'],
 ['h', '6,626·10⁻³⁴ J·s', 'Costante di Planck.', 'p. 22'],
 ['c', '2,998·10⁸ m/s', 'Velocità della luce.', 'p. 22'],
 ['E<sub>0</sub>', '2,179·10⁻¹⁸ J (13,6 eV)', 'Energia di Bohr per l\'idrogeno (n = 1).', 'p. 23'],
 ['m<sub>e</sub>', '9,109·10⁻³¹ kg', 'Massa dell\'elettrone.', 'p. 24'],
 ['k', '1,381·10⁻²³ J/K', 'Costante di Boltzmann, k = R/N<sub>A</sub>.', 'p. 142'],
 ['F', '96485 C/mol', 'Costante di Faraday: carica di una mole di elettroni.', 'p. 247'],
 ['K<sub>w</sub>', '1,0·10⁻¹⁴ a 25 °C', 'Prodotto ionico dell\'acqua (dipende da T).', 'p. 231'],
 ['RT ln10/F', '0,0592 V a 25 °C', 'Fattore dell\'equazione di Nernst con i logaritmi decimali: vale solo a 25 °C.', 'p. 248'],
 ['1 atm', '101325 Pa = 760 torr = 760 mmHg', '1 torr = 133,322 Pa; 1 L·atm ≈ 101,3 J.', 'p. 136, 186'],
 ['0 °C', '273,15 K', 'T(K) = t(°C) + 273,15. Un ΔT in °C vale lo stesso in K.', 'p. 15'],
 ['1 cal', '4,184 J', 'Caloria termochimica.', 'p. 15, 186'],
 ['V<sub>m</sub>', '22,4 L/mol a 0 °C e 1 atm', 'Solo a 0 °C e 1 atm: a 25 °C e 1 atm è 24,5 L/mol.', 'p. 137']
];

/* ---- piccoli aiuti per scrivere le formule in HTML ---- */
function fr(a, b) { return '<span class="fx-fr"><span>' + a + '</span><span>' + b + '</span></span>'; }
function rt(a) { return '√<span class="fx-rt">' + a + '</span>'; }
function i(s) { return '<i>' + s + '</i>'; }
function lg10(x) { return Math.log(x) / Math.LN10; }
/* uscita di una calcolatrice fn: [simbolo, nome, valore (unità base), dimensione, unità base] oppure una stringa */
function o(s, n, val, d, b) { return [s, n, val, d, b]; }
function classeEN(d) { return d <= 0.4 ? 'covalente puro (apolare)' : d < 1.7 ? 'covalente polare' : d <= 1.9 ? 'zona di confine: la slide 13 non la classifica' : 'ionico'; }
function bisect(f, lo, hi) {   // f crescente in [lo, hi]
 for (var k = 0; k < 300; k++) { var m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
 return (lo + hi) / 2;
}
function deboleEsatto(C, Kx) { return (-Kx + Math.sqrt(Kx * Kx + 4 * Kx * C)) / 2; }
function forteEsatto(C) { return (C + Math.sqrt(C * C + 4 * K.Kw)) / 2; }
function ver(x, C) { return 50 * x <= C; }

var F = [];
function f(o) { F.push(o); }

/* =================================== BLOCCO 1 =================================== */
f({ id: 'kelvin', b: 1, u: 'd1-1', t: 'Da gradi Celsius a kelvin', f: i('T') + '(K) = ' + i('t') + '(°C) + 273,15',
 cond: 'Nei calcoli sui gas e in termodinamica la temperatura va sempre in kelvin. Per le differenze di temperatura ΔT(K) = Δt(°C).',
 nota: 'Errore tipico: usare i °C nei rapporti (V₁/T₁ = V₂/T₂) o negli esponenziali.', fonte: 'p. 15 (slide 16–18)', int: true,
 v: [['T', 'T', 'temperatura assoluta', 'T', 'K'], ['t', 't', 'temperatura Celsius', 'tC', '°C']],
 eq: { T: function (v) { return v.t + K.T0; }, t: function (v) { return v.T - K.T0; } },
 es: { d: { t: 25 }, x: 'T', r: 298.15, rif: 'appunti p. 15: 25 °C → 298,15 K' },
 voci: ['b4-RA11', 'b4-RA12', 'b4-Q4.10', 'b4-Q4.11'] });
f({ id: 'fahrenheit', b: 1, u: 'd1-1', t: 'Da gradi Celsius a Fahrenheit', f: i('t') + '(°F) = 1,8·' + i('t') + '(°C) + 32',
 cond: 'Il fattore 1,8 = 180/100: tra congelamento (32 °F) ed ebollizione (212 °F) ci sono 180 divisioni contro 100.',
 fonte: 'p. 15', int: true,
 v: [['tF', 't<sub>F</sub>', 'temperatura Fahrenheit', 'tF', '°F'], ['t', 't', 'temperatura Celsius', 'tC', '°C']],
 eq: { tF: function (v) { return 1.8 * v.t + 32; }, t: function (v) { return (v.tF - 32) / 1.8; } },
 es: { d: { t: 25 }, x: 'tF', r: 77, rif: 'appunti p. 15: 25 °C → 77 °F' }, voci: [] });
f({ id: 'densita', b: 1, u: 'd1-1', t: 'Densità', f: 'ρ = ' + fr(i('m'), i('V')),
 cond: 'In chimica si usa g/cm³ = g/mL; 1 g/cm³ = 1000 kg/m³ = 1000 g/L. Ricorda 1 mL = 1 cm³ e 1 L = 1 dm³.',
 nota: 'Errore tipico: convertire cm³ in m³ con 10² invece di 10⁶.', fonte: 'p. 14 (slide 6–13)',
 v: [['r', 'ρ', 'densità', 'rho', 'g/cm³'], ['m', 'm', 'massa', 'm', 'g'], ['V', 'V', 'volume', 'V', 'cm³']],
 eq: { r: function (v) { return v.m / v.V; }, m: function (v) { return v.r * v.V; }, V: function (v) { return v.m / v.r; } },
 es: { d: { r: 0.789, V: 1000 }, x: 'm', r: 789, rif: 'quesito Q1.17: 1 L di etanolo, ρ = 0,789 g/cm³' },
 voci: ['b1-Q1.18', 'b1-Q1.17', 'b1-P1.7a', 'b1-P1.7b', 'b1-P1.7c'] });
f({ id: 'nucleo', b: 1, u: 'd1-3', t: 'Protoni, neutroni, elettroni', f: i('N') + ' = ' + i('A') + ' − ' + i('Z') + ' &nbsp; ; &nbsp; elettroni = ' + i('Z') + ' − carica',
 cond: 'Z (numero atomico) = protoni e identifica l\'elemento; A (numero di massa) = protoni + neutroni. Catione +q: Z − q elettroni; anione −q: Z + q.',
 nota: 'Il numero di massa A non è la massa atomica: è un numero intero di nucleoni.', fonte: 'p. 16 (slide 42–54)',
 v: [['Z', 'Z', 'numero atomico', '', ''], ['A', 'A', 'numero di massa', '', ''], ['q', 'q', 'carica dello ione (es. −4, +3)', '', '']],
 fn: function (v) {
  if (v.A < v.Z) return ['A deve essere ≥ Z.'];
  return [o('p⁺', 'protoni', v.Z, '', ''), o('n', 'neutroni', v.A - v.Z, '', ''), o('e⁻', 'elettroni', v.Z - v.q, '', '')];
 },
 es: { d: { Z: 6, A: 13, q: -4 }, r: [6, 7, 10], rif: 'quesito Q1.6: ¹³₆C⁴⁻ ha 6 p, 7 n, 10 e⁻' },
 voci: ['b1-RA2', 'b1-Q1.6', 'b1-Q1.12', 'ex-T-12012024B-5', 'ex-T-12012024C-10'] });
f({ id: 'massa-media', b: 1, u: 'd1-3', t: 'Massa atomica media (due isotopi)', f: i('M') + ' = ' + i('x') + '<sub>1</sub>·' + i('m') + '<sub>1</sub> + (1 − ' + i('x') + '<sub>1</sub>)·' + i('m') + '<sub>2</sub>',
 cond: 'Media pesata sulle abbondanze isotopiche: in generale M = Σ xᵢ·mᵢ con Σ xᵢ = 1. Il risultato sta tra le due masse, più vicino all\'isotopo più abbondante.',
 nota: 'Usa le frazioni (0,7576), non le percentuali (75,76): qui puoi scrivere 75,76 scegliendo l\'unità %.', fonte: 'p. 17 (slide 63–64)',
 v: [['M', 'M', 'massa atomica media', 'mu', 'u'], ['x', 'x₁', 'abbondanza dell\'isotopo 1', 'x', ''], ['m1', 'm₁', 'massa dell\'isotopo 1', 'mu', 'u'], ['m2', 'm₂', 'massa dell\'isotopo 2', 'mu', 'u']],
 eq: { M: function (v) { return v.x * v.m1 + (1 - v.x) * v.m2; }, x: function (v) { return (v.M - v.m2) / (v.m1 - v.m2); },
  m1: function (v) { return (v.M - (1 - v.x) * v.m2) / v.x; }, m2: function (v) { return (v.M - v.x * v.m1) / (1 - v.x); } },
 es: { d: { x: 0.7576, m1: 34.969, m2: 36.966 }, x: 'M', r: 35.45, tol: 2e-4, rif: 'appunti p. 17: cloro, 35,45 u' },
 voci: ['b1-Q1.19'] });
f({ id: 'moli', b: 1, u: 'd1-4', t: 'Moli da massa e massa molare', f: i('n') + ' = ' + fr(i('m'), i('M')),
 cond: 'M (g/mol) è numericamente uguale alla massa atomica o molecolare in u. Per moli di atomi moltiplica per il pedice (in 1 mol di H₂O ci sono 2 mol di H).',
 nota: 'Errori tipici: usare 16 per O₂ invece di 32; perdere le cifre significative.', fonte: 'p. 18–19 (slide 70–74)',
 v: [['n', 'n', 'quantità di sostanza', 'n', 'mol'], ['m', 'm', 'massa', 'm', 'g'], ['M', 'M', 'massa molare', 'M', 'g/mol']],
 eq: { n: function (v) { return v.m / v.M; }, m: function (v) { return v.n * v.M; }, M: function (v) { return v.m / v.n; } },
 es: { d: { m: 1.0821, M: 53.492 }, x: 'n', r: 0.020229, tol: 1e-4, rif: 'appunti p. 19: 1,0821 g di NH₄Cl → 0,020229 mol' },
 voci: ['b1-RA3', 'b1-Q1.17', 'b1-P1.1a', 'b1-P1.1b', 'b1-P1.1c', 'b1-P1.2b', 'b1-P1.2c', 'b1-P1.7b', 'b1-P1.8a', 'b1-P1.8b', 'b1-P1.10a', 'b1-P1.10b', 'b3-P3.1', 'b3-P3.3a', 'b3-P3.3b', 'b3-Q3.16'] });
f({ id: 'particelle', b: 1, u: 'd1-4', t: 'Numero di particelle', f: i('N') + ' = ' + i('n') + '·' + i('N') + '<sub>A</sub>',
 cond: 'N è un numero puro di entità (atomi, molecole, ioni, elettroni). Combinata: N = (m/M)·N<sub>A</sub>.',
 nota: 'Se cerchi le moli, il numero di particelle va diviso per N<sub>A</sub>, non moltiplicato.', fonte: 'p. 18–19 (slide 69, 73–74)',
 v: [['N', 'N', 'numero di particelle', '', ''], ['n', 'n', 'moli', 'n', 'mol']],
 eq: { N: function (v) { return v.n * K.NA; }, n: function (v) { return v.N / K.NA; } },
 es: { d: { N: 6.654e22 }, x: 'n', r: 0.1105, tol: 1e-3, rif: 'appunti p. 19: 6,6540·10²² atomi di Ni → 0,1105 mol' },
 voci: ['b1-RA3', 'b1-Q1.7', 'b1-Q1.14', 'b1-Q1.16', 'b1-P1.1c', 'b1-P1.7c', 'ex-T-28062024-8', 'ex-T-31012024-8', 'ex-T-16112024-4'] });
f({ id: 'composizione', b: 1, u: 'd1-4', t: 'Composizione percentuale in massa', f: '%X = ' + fr(i('k') + '·' + i('M') + '<sub>X</sub>', i('M') + '<sub>composto</sub>') + '·100',
 cond: 'k = numero di atomi di X nella formula (pedice per fattore fuori parentesi). La somma delle percentuali dà 100.',
 fonte: 'p. 18–19 e problemi 1.1–1.2', int: true,
 v: [['p', '%X', 'percentuale in massa di X', 'x', '%'], ['k', 'k', 'atomi di X nella formula', '', ''], ['MX', 'M<sub>X</sub>', 'massa atomica di X', 'M', 'g/mol'], ['M', 'M', 'massa molare del composto', 'M', 'g/mol']],
 eq: { p: function (v) { return 100 * v.k * v.MX / v.M; }, k: function (v) { return v.p * v.M / (100 * v.MX); }, MX: function (v) { return v.p * v.M / (100 * v.k); }, M: function (v) { return 100 * v.k * v.MX / v.p; } },
 es: { d: { k: 3, MX: 35.45, M: 162.2 }, x: 'p', r: 65.57, tol: 1e-3, rif: 'FeCl₃ (M = 162,2 g/mol): Cl = 3·35,45/162,2 = 65,57 %' },
 voci: ['b1-P1.1a', 'b1-P1.2a', 'b1-P1.2b', 'b1-P1.5', 'b1-P1.10a', 'b1-Q1.20', 'b4-P4.1'] });
f({ id: 'combustione-analisi', b: 1, u: 'd1-4', t: 'Analisi per combustione (C, H, O)', f: i('m') + '<sub>C</sub> = ' + i('m') + '<sub>CO₂</sub>·' + fr('12,011', '44,009') + ' &nbsp; ' + i('m') + '<sub>H</sub> = ' + i('m') + '<sub>H₂O</sub>·' + fr('2·1,008', '18,015') + ' &nbsp; ' + i('m') + '<sub>O</sub> = ' + i('m') + ' − ' + i('m') + '<sub>C</sub> − ' + i('m') + '<sub>H</sub>',
 cond: 'Combustione completa di un composto con soli C, H, O: tutto il C finisce in CO₂, tutto l\'H in H₂O; l\'O si ricava per differenza (l\'O₂ usato per bruciare non conta). Poi moli di ciascun elemento, divise per la più piccola → formula minima.',
 nota: 'Errore tipico: dare all\'H il fattore 1,008/18,015 dimenticando che H₂O ha due H.', fonte: 'problemi 1.6 e 1.9 (dispensa 1)', int: true,
 v: [['m', 'm', 'massa del campione', 'm', 'g'], ['mc', 'm<sub>CO₂</sub>', 'massa di CO₂', 'm', 'g'], ['mh', 'm<sub>H₂O</sub>', 'massa di H₂O', 'm', 'g']],
 fn: function (v) {
  var mC = v.mc * 12.011 / 44.009, mH = v.mh * 2 * 1.008 / 18.015, mO = v.m - mC - mH;
  if (mO < -1e-9) return ['m_C + m_H supera la massa del campione: dati incoerenti.'];
  var nC = mC / 12.011, nH = mH / 1.008, nO = Math.max(mO, 0) / 15.999, mn = Math.min.apply(null, [nC, nH].concat(nO > 1e-12 ? [nO] : []));
  var r = function (x) { return (x / mn).toFixed(2).replace('.', ','); };
  return [o('m<sub>C</sub>', 'massa di carbonio', mC, 'm', 'g'), o('m<sub>H</sub>', 'massa di idrogeno', mH, 'm', 'g'), o('m<sub>O</sub>', 'massa di ossigeno (per differenza)', Math.max(mO, 0), 'm', 'g'),
   'Rapporto in moli C : H : O = ' + r(nC) + ' : ' + r(nH) + ' : ' + (nO > 1e-12 ? r(nO) : '0') + ' (arrotonda a interi piccoli, moltiplicando se serve)'];
 },
 es: { d: { m: 0.5, mc: 0.733, mh: 0.3 }, r: [0.2000, 0.03357, 0.2664], tol: 2e-3, rif: 'problema 1.9: 0,500 g → 0,733 g CO₂ e 0,300 g H₂O, formula minima CH₂O' },
 voci: ['b1-P1.6', 'b1-P1.9a', 'b1-P1.9b', 'b1-P1.9c'] });
f({ id: 'fotone', b: 1, u: 'd2a-2', t: 'Energia di un fotone (Planck)', f: i('E') + ' = ' + i('h') + 'ν = ' + fr(i('h') + i('c'), 'λ'),
 cond: 'L\'energia si scambia per quanti hν. Per una mole di fotoni moltiplica per N<sub>A</sub>. Con la luce conta l\'energia del singolo fotone, non l\'intensità.',
 nota: 'Converti λ in metri (1 nm = 10⁻⁹ m) prima di dividere.', fonte: 'p. 22 (slide 20–23)',
 v: [['E', 'E', 'energia del fotone', 'E', 'J'], ['l', 'λ', 'lunghezza d\'onda', 'l', 'm']],
 eq: { E: function (v) { return K.h * K.c / v.l; }, l: function (v) { return K.h * K.c / v.E; } },
 ui: { l: 'nm' },
 es: { d: { l: 589e-9 }, x: 'E', r: 3.37e-19, tol: 3e-3, rif: 'appunti p. 23: lampada al sodio, 589 nm → 3,37·10⁻¹⁹ J' },
 voci: ['b1-Q1.27'] });
f({ id: 'onda', b: 1, u: 'd2a-2', t: 'Lunghezza d\'onda e frequenza', f: i('c') + ' = λ·ν &nbsp; ; &nbsp; ν̃ = ' + fr('1', 'λ'),
 cond: 'Vale per la radiazione elettromagnetica nel vuoto (c = 2,998·10⁸ m/s). ν̃ è il numero d\'onda.', fonte: 'p. 22 (slide 20)',
 v: [['nu', 'ν', 'frequenza', 'f', 'Hz'], ['l', 'λ', 'lunghezza d\'onda', 'l', 'm']],
 eq: { nu: function (v) { return K.c / v.l; }, l: function (v) { return K.c / v.nu; } }, ui: { l: 'nm' },
 es: { d: { l: 656e-9 }, x: 'nu', r: 4.570e14, tol: 1e-3, rif: 'riga rossa di Balmer, 656 nm' }, voci: [] });
f({ id: 'fotoelettrico', b: 1, u: 'd2a-2', t: 'Effetto fotoelettrico (Einstein)', f: i('E') + '<sub>c,max</sub> = ½' + i('m') + '<sub>e</sub>' + i('v') + '² = ' + i('h') + 'ν − ' + i('h') + 'ν<sub>0</sub>',
 cond: 'Elettroni emessi solo se ν > ν₀ (soglia del metallo), qualunque sia l\'intensità. Qui hν = hc/λ.',
 nota: 'Se il risultato è negativo non esce nessun elettrone, anche con luce intensissima.', fonte: 'p. 22 (slide 35–37)',
 v: [['Ek', 'E<sub>c,max</sub>', 'energia cinetica massima', 'E', 'J'], ['l', 'λ', 'lunghezza d\'onda della luce', 'l', 'm'], ['W', 'hν₀', 'energia di soglia (lavoro di estrazione)', 'E', 'J']],
 eq: { Ek: function (v) { return K.h * K.c / v.l - v.W; }, W: function (v) { return K.h * K.c / v.l - v.Ek; }, l: function (v) { return K.h * K.c / (v.Ek + v.W); } }, ui: { l: 'nm' },
 extra: function (v) { var e = K.h * K.c / v.l - v.W; return e < 0 ? ['E < hν₀: nessun elettrone emesso.'] : []; },
 es: { d: { l: 400e-9, W: 3.6e-19 }, x: 'Ek', r: 1.37e-19, tol: 0.01, rif: 'appunti p. 22: 400 nm, hν₀ = 3,6·10⁻¹⁹ J → 1,4·10⁻¹⁹ J' }, voci: [] });
f({ id: 'bohr', b: 1, u: 'd2a-2', t: 'Livelli di energia di Bohr', f: i('E') + '<sub>n</sub> = −' + i('E') + '<sub>0</sub>' + fr(i('Z') + '²', i('n') + '²'),
 cond: 'Solo per l\'idrogeno e gli ioni con un solo elettrone (He⁺, Li²⁺). E₀ = 2,179·10⁻¹⁸ J = 13,6 eV. n → ∞: E = 0 (elettrone libero), quindi l\'energia di ionizzazione dal livello n è E₀Z²/n².',
 fonte: 'p. 23 (slide 38–46)',
 v: [['E', 'E<sub>n</sub>', 'energia del livello', 'E', 'J'], ['Z', 'Z', 'numero atomico', '', ''], ['n', 'n', 'numero quantico principale', '', '']],
 eq: { E: function (v) { return -K.E0 * v.Z * v.Z / (v.n * v.n); }, n: function (v) { return v.Z * Math.sqrt(-K.E0 / v.E); }, Z: function (v) { return v.n * Math.sqrt(-v.E / K.E0); } },
 ui: { E: 'eV' },
 es: { d: { Z: 2, n: 1 }, x: 'E', r: -8.716e-18, tol: 1e-3, rif: 'esame 12/01/2024 B #8: He⁺, ionizzazione 4·13,6 = 54,4 eV' },
 voci: ['b1-Q1.13', 'ex-T-12012024B-8'] });
f({ id: 'bohr-salto', b: 1, u: 'd2a-2', t: 'Salto tra due livelli (righe spettrali)', f: 'Δ' + i('E') + ' = ' + i('h') + 'ν = ' + i('E') + '<sub>0</sub>' + i('Z') + '²(' + fr('1', i('n') + '<sub>f</sub>²') + ' − ' + fr('1', i('n') + '<sub>i</sub>²') + ') &nbsp; ; &nbsp; λ = ' + fr(i('hc'), 'Δ' + i('E')),
 cond: 'Atomi con un elettrone. n_i > n_f: emissione (ΔE > 0 = energia del fotone emesso); n_i < n_f: assorbimento (ΔE < 0). Il salto più energetico finisce su n = 1.',
 nota: 'Numero di righe possibili da un livello n (tutti i salti verso il basso, a cascata): n(n − 1)/2 [integrazione].', fonte: 'p. 23 (slide 38–46)',
 v: [['dE', 'ΔE', 'energia del fotone (emissione > 0)', 'E', 'J'], ['Z', 'Z', 'numero atomico', '', ''], ['ni', 'n<sub>i</sub>', 'livello iniziale', '', ''], ['nf', 'n<sub>f</sub>', 'livello finale', '', '']],
 eq: { dE: function (v) { return K.E0 * v.Z * v.Z * (1 / (v.nf * v.nf) - 1 / (v.ni * v.ni)); } },
 extra: function (v) {
  var dE = K.E0 * v.Z * v.Z * (1 / (v.nf * v.nf) - 1 / (v.ni * v.ni));
  return dE === 0 ? [] : [o('λ', 'lunghezza d\'onda del fotone', K.h * K.c / Math.abs(dE), 'l', 'm'), (dE > 0 ? 'Emissione' : 'Assorbimento') + '. Righe possibili scendendo da n = ' + Math.max(v.ni, v.nf) + ': ' + (Math.max(v.ni, v.nf) * (Math.max(v.ni, v.nf) - 1) / 2)];
 },
 es: { d: { Z: 1, ni: 3, nf: 2 }, x: 'dE', r: 3.03e-19, tol: 3e-3, rif: 'appunti p. 23: Balmer 3 → 2, 3,03·10⁻¹⁹ J e 656 nm' },
 voci: ['b1-Q1.26', 'ex-T-12012024D-4'] });
f({ id: 'heisenberg', b: 1, u: 'd2a-2', t: 'Principio di indeterminazione (Heisenberg)', f: 'Δ' + i('x') + '·Δ' + i('v') + '<sub>x</sub> ≥ ' + fr(i('h'), '4π' + i('m')),
 cond: 'Il calcolo dà il valore minimo dell\'incertezza. Per l\'elettrone in un atomo (Δx ≈ 10⁻¹⁰ m) Δv è enorme: niente traiettoria, quindi orbitale e non orbita.',
 fonte: 'p. 24 (slide 47–49)',
 v: [['dv', 'Δv<sub>x</sub>', 'incertezza minima sulla velocità', 'v', 'm/s'], ['dx', 'Δx', 'incertezza sulla posizione', 'l', 'm'], ['m', 'm', 'massa della particella', 'mp', 'kg']],
 eq: { dv: function (v) { return K.h / (4 * Math.PI * v.m * v.dx); }, dx: function (v) { return K.h / (4 * Math.PI * v.m * v.dv); }, m: function (v) { return K.h / (4 * Math.PI * v.dx * v.dv); } },
 es: { d: { dx: 1e-10, m: 9.109e-31 }, x: 'dv', r: 5.8e5, tol: 0.01, rif: 'appunti p. 24: elettrone, Δx = 10⁻¹⁰ m → 5,8·10⁵ m/s' }, voci: [] });
f({ id: 'debroglie', b: 1, u: 'd2a-2', t: 'Lunghezza d\'onda di de Broglie', f: 'λ = ' + fr(i('h'), i('m') + i('v')),
 cond: 'Ogni particella ha un\'onda associata. Per l\'elettrone λ è confrontabile con le dimensioni di un atomo; per un oggetto macroscopico è trascurabile.',
 fonte: 'p. 24 (slide 50)',
 v: [['l', 'λ', 'lunghezza d\'onda', 'l', 'm'], ['m', 'm', 'massa della particella', 'mp', 'kg'], ['v', 'v', 'velocità', 'v', 'm/s']],
 eq: { l: function (v) { return K.h / (v.m * v.v); }, m: function (v) { return K.h / (v.l * v.v); }, v: function (v) { return K.h / (v.m * v.l); } },
 es: { d: { m: 9.109e-31, v: 1e6 }, x: 'l', r: 7.3e-10, tol: 0.01, rif: 'appunti p. 24: elettrone a 10⁶ m/s → 7,3·10⁻¹⁰ m' }, voci: [] });
f({ id: 'capienza', b: 1, u: 'd2a-3', t: 'Numeri quantici: orbitali ed elettroni', f: '2' + i('l') + ' + 1 orbitali per sottolivello &nbsp; ; &nbsp; ' + i('n') + '² orbitali e 2' + i('n') + '² elettroni per livello',
 cond: 'n = 1, 2, 3, …; l = 0 … n − 1 (s, p, d, f); m_l = −l … +l; m_s = ±½. Ogni orbitale contiene al massimo 2 elettroni (Pauli).',
 fonte: 'p. 25–26 (slide 60–61)',
 v: [['n', 'n', 'numero quantico principale', '', ''], ['l', 'l', 'numero quantico secondario', '', '']],
 fn: function (v) {
  if (!(v.n >= 1) || v.n % 1 || v.l % 1) return ['n e l devono essere interi, n ≥ 1.'];
  var r = [o('n²', 'orbitali nel livello n', v.n * v.n, '', ''), o('2n²', 'elettroni nel livello n', 2 * v.n * v.n, '', '')];
  if (v.l < 0 || v.l >= v.n) r.push('l = ' + v.l + ' non è ammesso per n = ' + v.n + ' (serve 0 ≤ l ≤ n − 1).');
  else r.push(o('2l + 1', 'orbitali del sottolivello ' + v.n + 'spdfg'.charAt(v.l), 2 * v.l + 1, '', ''), o('2(2l + 1)', 'elettroni del sottolivello', 2 * (2 * v.l + 1), '', ''));
  return r;
 },
 es: { d: { n: 3, l: 2 }, r: [9, 18, 5, 10], rif: 'appunti p. 26: per n = 3 i posti sono 2·9 = 18' },
 voci: ['b1-RA5', 'b1-Q1.4', 'b1-Q1.10', 'b1-Q1.21', 'b1-Q1.2', 'b1-Q1.5'] });
f({ id: 'nodi', b: 1, u: 'd2b-1', t: 'Nodi di un orbitale', f: 'angolari = ' + i('l') + ' &nbsp; ; &nbsp; radiali = ' + i('n') + ' − ' + i('l') + ' − 1 &nbsp; ; &nbsp; totali = ' + i('n') + ' − 1',
 cond: 'Un nodo è una superficie dove ψ = 0 (probabilità nulla). Esempi: 2p 1 nodo angolare e 0 radiali; 3p 1 angolare e 1 radiale.',
 fonte: 'p. 28 (slide 80)', int: true,
 v: [['n', 'n', 'numero quantico principale', '', ''], ['l', 'l', 'numero quantico secondario', '', '']],
 fn: function (v) {
  if (v.l < 0 || v.l >= v.n || v.n % 1 || v.l % 1) return ['Serve 0 ≤ l ≤ n − 1, interi.'];
  return [o('', 'nodi angolari', v.l, '', ''), o('', 'nodi radiali', v.n - v.l - 1, '', ''), o('', 'nodi totali', v.n - 1, '', '')];
 },
 es: { d: { n: 3, l: 1 }, r: [1, 1, 2], rif: 'appunti p. 28: 3p ha 2 nodi, 1 angolare e 1 radiale' }, voci: ['b1-Q1.2', 'b1-Q1.5'] });
f({ id: 'zeff', b: 1, u: 'd3-1', t: 'Carica nucleare efficace', f: i('Z') + '<sub>eff</sub> = ' + i('Z') + ' − ' + i('S'),
 cond: 'S = schermo degli elettroni interni. Solo uso qualitativo (le regole di Slater non sono nel programma): lungo un periodo Z_eff cresce (raggio ↓, energia di ionizzazione ↑); lungo un gruppo cresce n (raggio ↑).',
 fonte: 'p. 29, 34', int: true, v: [],
 voci: ['b1-RA7', 'b1-RA9', 'b1-RA10', 'b1-Q1.23', 'b1-Q1.24', 'b1-Q1.25', 'b1-D1.1'] });

/* =================================== BLOCCO 2 =================================== */
f({ id: 'delta-en', b: 2, u: 'd4-2', t: 'Differenza di elettronegatività e tipo di legame', f: 'Δ' + i('EN') + ' = |' + i('EN') + '<sub>A</sub> − ' + i('EN') + '<sub>B</sub>|',
 cond: 'Criterio della slide 13: ΔEN ≤ 0,4 covalente puro; tra 0,4 e 1,7 covalente polare; > 1,9 ionico. Tra 1,7 e 1,9 la slide non dice nulla: le soglie sono convenzioni.',
 nota: 'EN di Pauling: H 2,20; C 2,55; N 3,04; O 3,44; F 3,98; Cl 3,16; Na 0,93.', fonte: 'p. 59–60 (dispensa 4, slide 11–13)',
 v: [['a', 'EN<sub>A</sub>', 'elettronegatività di A', '', ''], ['b', 'EN<sub>B</sub>', 'elettronegatività di B', '', '']],
 fn: function (v) { var d = Math.abs(v.a - v.b); return [o('ΔEN', 'differenza', d, '', ''), 'Legame: ' + classeEN(d)]; },
 es: { d: { a: 3.16, b: 0.93 }, r: [2.23], tol: 1e-3, rif: 'appunti p. 60: Na–Cl, ΔEN ≈ 2,23, ionico' },
 voci: ['b2-Q2.1', 'b2-Q2.2', 'ex-T-12012024D-8', 'ex-T-SecAppello-6'] });
f({ id: 'lewis', b: 2, u: 'd5-2', t: 'Strutture di Lewis: quanti legami', f: 'legami = ' + fr(i('S') + ' − ' + i('V'), '2') + ' &nbsp; ; &nbsp; e⁻ solitari = ' + i('V') + ' − 2·legami',
 cond: 'V = elettroni di valenza totali (con la carica: +1 per ogni carica negativa, −1 per ogni positiva). S = elettroni necessari per completare gli ottetti (2 per H). Non vale per ottetto espanso (PCl₅, SF₆, SF₄): lì si parte dallo scheletro.',
 fonte: 'p. 62–63, 69 (slide 7–13, 25–26)',
 v: [['S', 'S', 'elettroni necessari (8 per atomo, 2 per H)', '', ''], ['V', 'V', 'elettroni di valenza disponibili', '', '']],
 fn: function (v) {
  var b = (v.S - v.V) / 2;
  if (b < 0 || b % 1) return ['(S − V)/2 = ' + b + ': deve essere un intero ≥ 0. Controlla i conteggi o se è un caso di ottetto espanso.'];
  return [o('', 'legami (coppie condivise)', b, '', ''), o('', 'elettroni non di legame', v.V - 2 * b, '', ''), o('', 'doppietti solitari', (v.V - 2 * b) / 2, '', '')];
 },
 es: { d: { S: 18, V: 10 }, r: [4, 2, 1], rif: 'appunti p. 63: HCN, 4 legami e un doppietto su N' },
 voci: ['b2-Q2.17'] });
f({ id: 'carica-formale', b: 2, u: 'd5-3', t: 'Carica formale', f: i('FC') + ' = ' + i('V') + ' − ' + i('L') + ' − ' + fr(i('B'), '2'),
 cond: 'V = elettroni di valenza dell\'atomo libero; L = elettroni dei doppietti solitari sull\'atomo; B = elettroni di legame dell\'atomo. La somma delle FC è la carica totale. Meglio |FC| piccole e la carica negativa sull\'atomo più elettronegativo.',
 nota: 'FC ≠ numero di ossidazione: la FC divide a metà gli elettroni di legame, il n.o. li dà tutti al più elettronegativo.', fonte: 'p. 63 (slide 14–16)',
 v: [['FC', 'FC', 'carica formale', '', ''], ['V', 'V', 'elettroni di valenza dell\'atomo libero', '', ''], ['L', 'L', 'elettroni nei doppietti solitari', '', ''], ['B', 'B', 'elettroni di legame', '', '']],
 eq: { FC: function (v) { return v.V - v.L - v.B / 2; }, V: function (v) { return v.FC + v.L + v.B / 2; }, L: function (v) { return v.V - v.FC - v.B / 2; }, B: function (v) { return 2 * (v.V - v.L - v.FC); } },
 es: { d: { V: 5, L: 0, B: 8 }, x: 'FC', r: 1, rif: 'quesito Q2.15: N in NH₄⁺ ha FC = +1' },
 voci: ['b2-Q2.15'] });
f({ id: 'numero-sterico', b: 2, u: 'd5-6', t: 'Numero sterico e ibridazione', f: i('SN') + ' = atomi legati + doppietti solitari (dell\'atomo centrale)',
 cond: 'Un legame doppio o triplo conta come un solo dominio. SN 2 → sp, lineare; 3 → sp², trigonale planare; 4 → sp³, tetraedrica; 5 → sp³d, bipiramide trigonale; 6 → sp³d², ottaedrica (geometria dei domini). La forma della molecola dipende anche da quanti domini sono doppietti.',
 fonte: 'p. 65, 73 (dispensa 5 slide 38–52, dispensa 6)',
 v: [['X', 'X', 'atomi legati all\'atomo centrale', '', ''], ['E', 'E', 'doppietti solitari sull\'atomo centrale', '', '']],
 fn: function (v) {
  var sn = v.X + v.E, T = { 2: ['sp', 'lineare'], 3: ['sp²', 'trigonale planare'], 4: ['sp³', 'tetraedrica'], 5: ['sp³d', 'bipiramide trigonale'], 6: ['sp³d²', 'ottaedrica'] }[sn];
  var r = [o('SN', 'numero sterico', sn, '', '')];
  r.push(T ? 'Ibridazione ' + T[0] + ', geometria dei domini ' + T[1] + ' · notazione AX' + (v.X > 1 ? v.X : '') + (v.E ? 'E' + (v.E > 1 ? v.E : '') : '') : 'SN fuori dai casi del corso (2–6).');
  return r;
 },
 es: { d: { X: 4, E: 2 }, r: [6], rif: 'appunti p. 65: IF₄⁻, SN = 4 + 2 = 6' },
 voci: ['b2-Q2.3', 'b2-Q2.5', 'b2-Q2.6', 'b2-Q2.7', 'b2-Q2.8', 'b2-Q2.9', 'b2-Q2.12', 'b2-Q2.18', 'b2-Q2.20', 'ex-T-12012024B-10', 'ex-T-12012024C-4', 'ex-T-12012024D-9', 'ex-T-SecAppello-4'] });
f({ id: 'sigma-pi', b: 2, u: 'd6-5', t: 'Legami σ e π, ordine di legame medio', f: i('n') + '<sub>π</sub> = (somma degli ordini di legame) − ' + i('n') + '<sub>σ</sub> &nbsp; ; &nbsp; OL medio = ' + fr('coppie di legame tra le due specie', 'legami equivalenti'),
 cond: 'Ogni legame (singolo, doppio o triplo) contiene un solo σ; doppio = σ + π, triplo = σ + 2π. Con la risonanza l\'ordine di legame si media sulle strutture limite (NO₃⁻: 4/3).',
 fonte: 'p. 62, 64, 74–75', int: true,
 v: [['OL', 'ΣOL', 'somma degli ordini di legame', '', ''], ['s', 'n<sub>σ</sub>', 'numero di legami (= legami σ)', '', '']],
 fn: function (v) { return v.OL < v.s ? ['La somma degli ordini non può essere minore del numero di legami.'] : [o('n<sub>π</sub>', 'legami π', v.OL - v.s, '', '')]; },
 es: { d: { OL: 9, s: 6 }, r: [3], rif: 'appunti p. 75: acrilonitrile, OL totale 9 con 6 σ → 3 π' },
 voci: ['b2-Q2.16', 'b2-Q2.19', 'ex-T-12012024B-9'] });
f({ id: 'dipolo', b: 2, u: 'd5-7', t: 'Momento di dipolo', f: 'μ = ' + i('q') + '·' + i('d'),
 cond: 'Carica parziale per distanza tra le cariche; unità debye (1 D = 3,336·10⁻³⁰ C·m). Una molecola è polare se la somma vettoriale dei dipoli di legame non è nulla (CO₂, BF₃, CCl₄ apolari pur con legami polari).',
 fonte: 'p. 67 (slide 53–61)',
 v: [['mu', 'μ', 'momento di dipolo', 'dip', 'C·m'], ['q', 'q', 'carica parziale', 'qe', 'C'], ['d', 'd', 'distanza tra le cariche', 'l', 'm']],
 eq: { mu: function (v) { return v.q * v.d; }, q: function (v) { return v.mu / v.d; }, d: function (v) { return v.mu / v.q; } }, ui: { mu: 'D', q: 'e', d: 'Å' },
 es: { d: { q: 1.602e-19, d: 1e-10 }, x: 'mu', r: 1.602e-29, tol: 1e-3, rif: 'una carica elementare a 1 Å: 1,602·10⁻²⁹ C·m ≈ 4,8 D' },
 voci: ['b2-Q2.4', 'b2-Q2.13', 'b2-Q2.14', 'ex-T-12012024B-1', 'ex-T-12012024D-7'] });

/* =================================== BLOCCO 3 =================================== */
f({ id: 'numero-ossidazione', b: 3, u: 'd7-1', t: 'Numero di ossidazione da una formula', f: 'Σ (indice × n.o.) = carica totale &nbsp; ⇒ &nbsp; ' + i('x') + ' = ' + fr('carica − Σ altri', 'indice'),
 cond: 'Regole: elementi 0; F −1; O −2 (perossidi −1); H +1 (idruri metallici −1); metalli alcalini +1, alcalino-terrosi +2. Gli altri si ricavano per differenza.',
 fonte: 'p. 93–94 (slide 2–9)',
 v: [['x', 'x', 'n.o. dell\'atomo cercato', '', ''], ['k', 'k', 'quanti atomi di quel tipo', '', ''], ['A', 'Σ altri', 'somma (indice × n.o.) degli altri atomi', '', ''], ['q', 'carica', 'carica totale della specie', '', '']],
 eq: { x: function (v) { return (v.q - v.A) / v.k; }, q: function (v) { return v.k * v.x + v.A; }, A: function (v) { return v.q - v.k * v.x; }, k: function (v) { return (v.q - v.A) / v.x; } },
 es: { d: { k: 1, A: -6, q: 0 }, x: 'x', r: 6, rif: 'appunti p. 94: H₂SO₄, 2·(+1) + x + 4·(−2) = 0 → x = +6' },
 voci: ['b3-Q3.6', 'b3-Q3.9', 'b3-Q3.10', 'b3-Q3.11'] });
f({ id: 'stechiometria', b: 3, u: 'd9-2', t: 'Rapporto stechiometrico', f: i('n') + '<sub>B</sub> = ' + i('n') + '<sub>A</sub>·' + fr(i('b'), i('a')),
 cond: 'Per la reazione bilanciata a A + … → b B + …: i coefficienti sono rapporti in moli (non in grammi). Percorso: massa → moli (n = m/M) → rapporto → moli → massa.',
 nota: 'Errore tipico: usare il rapporto dei coefficienti sulle masse.', fonte: 'p. 102–103 (slide 11–15)',
 v: [['nB', 'n<sub>B</sub>', 'moli della specie cercata', 'n', 'mol'], ['nA', 'n<sub>A</sub>', 'moli della specie nota', 'n', 'mol'], ['a', 'a', 'coefficiente di A', '', ''], ['b', 'b', 'coefficiente di B', '', '']],
 eq: { nB: function (v) { return v.nA * v.b / v.a; }, nA: function (v) { return v.nB * v.a / v.b; } },
 es: { d: { nA: 0.25, a: 1, b: 5 }, x: 'nB', r: 1.25, rif: 'appunti p. 103: 0,250 mol di C₃H₈ richiedono 1,25 mol di O₂' },
 voci: ['b3-P3.1', 'b3-P3.2', 'b3-P3.3b', 'b3-P3.4a', 'b3-P3.4b', 'b3-P3.5', 'b3-P3.6', 'b3-P3.7', 'b3-P3.9b', 'b3-P3.10b', 'b3-P3.10c', 'b3-P3.11b', 'b3-Q3.16', 'ex-C-07062024-2', 'ex-C-12012024-2', 'ex-C-12012024-4', 'ex-C-30012026-2', 'b4-P4.2', 'b4-P4.4a', 'b5-P5.1', 'b5-P5.2'] });
f({ id: 'limitante', b: 3, u: 'd9-2', t: 'Reagente limitante', f: 'limitante = il reagente con ' + fr(i('n') + '<sub>i</sub>', i('a') + '<sub>i</sub>') + ' più piccolo',
 cond: 'Si confrontano le moli divise per il proprio coefficiente, non le moli e non i grammi. Il limitante fissa la resa massima; dell\'altro resta n − (coefficiente × n_lim/a_lim).',
 nota: 'All\'equilibrio chimico (blocco 6) il limitante non si esaurisce: la reazione si ferma a Q = K.', fonte: 'p. 103 (slide 14)',
 v: [['n1', 'n₁', 'moli del reagente 1', 'n', 'mol'], ['a1', 'a₁', 'coefficiente del reagente 1', '', ''], ['n2', 'n₂', 'moli del reagente 2', 'n', 'mol'], ['a2', 'a₂', 'coefficiente del reagente 2', '', '']],
 fn: function (v) {
  var r1 = v.n1 / v.a1, r2 = v.n2 / v.a2, x = Math.min(r1, r2), lim = r1 < r2 ? 1 : r2 < r1 ? 2 : 0;
  return [lim ? 'Limitante: reagente ' + lim + ' (n/a = ' + (lim === 1 ? r1 : r2).toPrecision(4).replace('.', ',') + ' contro ' + (lim === 1 ? r2 : r1).toPrecision(4).replace('.', ',') + ')' : 'I due reagenti sono in rapporto stechiometrico esatto.',
   o('ξ', 'moli di reazione (moltiplica per i coefficienti dei prodotti)', x, 'n', 'mol'),
   o('', 'avanzo del reagente ' + (lim === 1 ? 2 : 1), lim === 1 ? v.n2 - v.a2 * x : v.n1 - v.a1 * x, 'n', 'mol')];
 },
 es: { d: { n1: 0.2, a1: 4, n2: 0.1, a2: 3 }, r: [0.03333, 0.06667], tol: 1e-3, rif: 'appunti p. 103: Al 0,200 mol e O₂ 0,100 mol, O₂ limitante, resta 0,0667 mol di Al' },
 voci: ['b3-P3.1', 'b3-P3.2', 'b3-P3.3a', 'b3-P3.3b', 'b3-P3.4a', 'b3-P3.9b', 'b3-P3.7', 'b3-Q3.16', 'ex-C-07062024-2', 'ex-C-12012024-2', 'b4-P4.4a', 'b4-P4.5a', 'b5-P5.1', 'b5-P5.2'] });
f({ id: 'resa', b: 3, u: 'd9-2', t: 'Resa percentuale', f: 'resa % = ' + fr(i('m') + '<sub>ottenuta</sub>', i('m') + '<sub>teorica</sub>') + '·100',
 cond: 'La massa teorica si calcola dal reagente limitante. Si può usare anche il rapporto tra le moli.', fonte: 'p. 104',
 v: [['y', 'resa', 'resa percentuale', 'x', '%'], ['m', 'm<sub>ott</sub>', 'massa ottenuta', 'm', 'g'], ['mt', 'm<sub>teor</sub>', 'massa teorica', 'm', 'g']],
 eq: { y: function (v) { return 100 * v.m / v.mt; }, m: function (v) { return v.y * v.mt / 100; }, mt: function (v) { return 100 * v.m / v.y; } },
 es: { d: { m: 6.12, mt: 6.8 }, x: 'y', r: 90, rif: 'appunti p. 104: 6,12 g di Al₂O₃ su 6,80 g teorici → 90 %' }, voci: ['b3-Q3.22'] });
f({ id: 'ossigeno-combustione', b: 3, u: 'd9-6', t: 'Ossigeno per bruciare un idrocarburo', f: 'C<sub>' + i('x') + '</sub>H<sub>' + i('y') + '</sub> + (' + i('x') + ' + ' + fr(i('y'), '4') + ') O₂ → ' + i('x') + ' CO₂ + ' + fr(i('y'), '2') + ' H₂O',
 cond: 'Solo combustione completa a CO₂ e H₂O di una sostanza con soli C e H. [Integrazione] Se contiene anche z atomi di O: x + y/4 − z/2 mol di O₂.',
 nota: 'Aria: 21 % di O₂ in volume (= in moli per gas ideali); per l\'aria in massa usa il dato del testo (es. 23,2 %).', fonte: 'p. 107, 109',
 v: [['x', 'x', 'atomi di C', '', ''], ['y', 'y', 'atomi di H', '', ''], ['z', 'z', 'atomi di O (0 per un idrocarburo)', '', '']],
 fn: function (v) { return [o('', 'mol di O₂ per mole di combustibile', v.x + v.y / 4 - v.z / 2, '', ''), o('', 'mol di CO₂', v.x, '', ''), o('', 'mol di H₂O', v.y / 2, '', '')]; },
 es: { d: { x: 3, y: 8, z: 0 }, r: [5, 3, 4], rif: 'appunti p. 109: C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O' },
 voci: ['b3-Q3.20', 'b3-P3.11a', 'b3-P3.11b', 'b4-P4.5a', 'ex-C-08022023-1'] });
f({ id: 'aria', b: 3, u: 'd9-6', t: 'Aria per una combustione, con eccesso', f: i('n') + '<sub>aria</sub> = ' + fr(i('n') + '<sub>O₂</sub>', i('f')) + '·(1 + ' + i('e') + ')',
 cond: 'f = frazione di O₂ nell\'aria (0,21 in moli/volume; in massa usa il dato del testo). «Eccesso del 15 %» = 15 % in più del necessario: e = 0,15.',
 fonte: 'p. 107 (slide 52)',
 v: [['na', 'n<sub>aria</sub>', 'aria necessaria', 'n', 'mol'], ['no', 'n<sub>O₂</sub>', 'O₂ stechiometrico', 'n', 'mol'], ['fr', 'f', 'frazione di O₂ nell\'aria', 'x', ''], ['e', 'e', 'eccesso', 'x', '']],
 eq: { na: function (v) { return v.no / v.fr * (1 + v.e); }, no: function (v) { return v.na * v.fr / (1 + v.e); }, e: function (v) { return v.na * v.fr / v.no - 1; } }, ui: { e: '%' },
 es: { d: { no: 1.25, fr: 0.21, e: 0.15 }, x: 'na', r: 6.85, tol: 1e-3, rif: 'appunti p. 107: 10,0 g di CH₄ con eccesso del 15 % → 6,85 mol di aria' },
 voci: ['b3-P3.11b'] });

/* =================================== BLOCCO 4 =================================== */
f({ id: 'gas-ideali', b: 4, u: 'd11-1', t: 'Equazione di stato dei gas ideali', f: i('PV') + ' = ' + i('nRT'),
 cond: 'Gas ideale: molecole puntiformi e senza attrazioni; buona a bassa P e T non troppo bassa. T in kelvin. R = 0,08206 L·atm/(mol·K) con P in atm e V in L; 8,314 J/(mol·K) con Pa e m³.',
 nota: 'Errori tipici: °C invece di K, mmHg presi per atm, mL con R in litri, R = 8,314 con P in atm.', fonte: 'p. 135–136 (slide 5–6)',
 v: [['P', 'P', 'pressione', 'P', 'atm'], ['V', 'V', 'volume', 'V', 'L'], ['n', 'n', 'moli di gas', 'n', 'mol'], ['T', 'T', 'temperatura', 'T', 'K']],
 eq: { P: function (v) { return v.n * K.Ra * v.T / v.V; }, V: function (v) { return v.n * K.Ra * v.T / v.P; }, n: function (v) { return v.P * v.V / (K.Ra * v.T); }, T: function (v) { return v.P * v.V / (v.n * K.Ra); } },
 ui: { P: 'mmHg', V: 'mL', T: '°C' },
 es: { d: { P: 570 / 760, V: 0.5, T: 300.15 }, x: 'n', r: 0.0152, tol: 3e-3, rif: 'appunti p. 138: 500 mL a 27 °C e 570 mmHg → 0,0152 mol di O₂' },
 voci: ['b4-RA11', 'b4-RA14', 'b4-Q4.3', 'b4-Q4.12', 'b4-Q4.9', 'b4-P4.2', 'b4-P4.3a', 'b4-P4.4b', 'b4-P4.4c', 'b4-P4.6a', 'b4-P4.7a', 'ex-C-12012024-4', 'ex-C-30012026-2', 'ex-T-31012024-7', 'b5-P5.8a', 'b6-P6.2a', 'b6-P6.4', 'b6-P6.12a'] });
f({ id: 'boyle', b: 4, u: 'd11-2', t: 'Isoterma (Boyle)', f: i('P') + '<sub>1</sub>' + i('V') + '<sub>1</sub> = ' + i('P') + '<sub>2</sub>' + i('V') + '<sub>2</sub>',
 cond: 'T e n costanti (lenta compressione a temperatura costante). Nel piano P–V è un\'iperbole. Basta usare la stessa unità a destra e a sinistra.',
 fonte: 'p. 136 (slide 7)',
 v: [['P1', 'P₁', 'pressione iniziale', 'P', 'atm'], ['V1', 'V₁', 'volume iniziale', 'V', 'L'], ['P2', 'P₂', 'pressione finale', 'P', 'atm'], ['V2', 'V₂', 'volume finale', 'V', 'L']],
 eq: { P1: function (v) { return v.P2 * v.V2 / v.V1; }, V1: function (v) { return v.P2 * v.V2 / v.P1; }, P2: function (v) { return v.P1 * v.V1 / v.V2; }, V2: function (v) { return v.P1 * v.V1 / v.P2; } },
 es: { d: { P1: 10, V1: 12.2, P2: 1 }, x: 'V2', r: 122, rif: 'appunti p. 197: 5 mol da 10 atm (12,2 L) a 1 atm → 122 L' }, voci: ['b4-RA4'] });
f({ id: 'charles', b: 4, u: 'd11-2', t: 'Isobara (Charles–Gay-Lussac)', f: fr(i('V') + '<sub>1</sub>', i('T') + '<sub>1</sub>') + ' = ' + fr(i('V') + '<sub>2</sub>', i('T') + '<sub>2</sub>'),
 cond: 'P e n costanti (stantuffo libero con pressione esterna fissa). T obbligatoriamente in kelvin: la proporzionalità vale solo dallo zero assoluto.',
 fonte: 'p. 136–137 (slide 8)',
 v: [['V1', 'V₁', 'volume iniziale', 'V', 'L'], ['T1', 'T₁', 'temperatura iniziale', 'T', 'K'], ['V2', 'V₂', 'volume finale', 'V', 'L'], ['T2', 'T₂', 'temperatura finale', 'T', 'K']],
 eq: { V1: function (v) { return v.V2 * v.T1 / v.T2; }, T1: function (v) { return v.V1 * v.T2 / v.V2; }, V2: function (v) { return v.V1 * v.T2 / v.T1; }, T2: function (v) { return v.V2 * v.T1 / v.V1; } },
 ui: { T1: '°C', T2: '°C' },
 es: { d: { V1: 1, T1: 300.15, T2: 600.15 }, x: 'V2', r: 1.9995, tol: 1e-4, rif: 'quesito Q4.11: da 27 °C a 327 °C il volume quasi raddoppia (non diventa 12 volte)' },
 voci: ['b4-RA4', 'b4-Q4.11'] });
f({ id: 'gay-lussac', b: 4, u: 'd11-2', t: 'Isocora (2ª legge di Gay-Lussac)', f: fr(i('P') + '<sub>1</sub>', i('T') + '<sub>1</sub>') + ' = ' + fr(i('P') + '<sub>2</sub>', i('T') + '<sub>2</sub>'),
 cond: 'V e n costanti (recipiente rigido, bombola). T in kelvin.', nota: 'Con i °C, 5,0·80/20 = 20 atm è assurdo: il valore giusto è 6,0 atm.', fonte: 'p. 136–139 (slide 9)',
 v: [['P1', 'P₁', 'pressione iniziale', 'P', 'atm'], ['T1', 'T₁', 'temperatura iniziale', 'T', 'K'], ['P2', 'P₂', 'pressione finale', 'P', 'atm'], ['T2', 'T₂', 'temperatura finale', 'T', 'K']],
 eq: { P1: function (v) { return v.P2 * v.T1 / v.T2; }, T1: function (v) { return v.P1 * v.T2 / v.P2; }, P2: function (v) { return v.P1 * v.T2 / v.T1; }, T2: function (v) { return v.P2 * v.T1 / v.P1; } },
 ui: { T1: '°C', T2: '°C' },
 es: { d: { P1: 5, T1: 293.15, T2: 353.15 }, x: 'P2', r: 6.02, tol: 2e-3, rif: 'appunti p. 139: bombola da 20 °C e 5,0 atm a 80 °C → 6,0 atm' },
 voci: ['b4-RA4', 'b4-RA12', 'b4-Q4.10'] });
f({ id: 'volume-molare', b: 4, u: 'd11-3', t: 'Volume molare (Avogadro)', f: i('V') + '<sub>m</sub> = ' + fr(i('V'), i('n')) + ' = ' + fr(i('RT'), i('P')),
 cond: 'Uguale per ogni gas ideale a pari T e P. 22,4 L/mol solo a 0 °C e 1 atm (condizioni normali); a 25 °C e 1 atm 24,5 L/mol. Per volumi di gas nelle stesse T e P i coefficienti stechiometrici valgono anche per i volumi.',
 nota: 'L\'errore classico è usare 22,4 L/mol a qualsiasi temperatura.', fonte: 'p. 137 (slide 10)',
 v: [['Vm', 'V<sub>m</sub>', 'volume molare', 'Vm', 'L/mol'], ['T', 'T', 'temperatura', 'T', 'K'], ['P', 'P', 'pressione', 'P', 'atm']],
 eq: { Vm: function (v) { return K.Ra * v.T / v.P; }, T: function (v) { return v.Vm * v.P / K.Ra; }, P: function (v) { return K.Ra * v.T / v.Vm; } }, ui: { T: '°C' },
 es: { d: { T: 298.15, P: 1 }, x: 'Vm', r: 24.47, tol: 1e-3, rif: 'quesito Q4.8: a 25 °C e 1 atm circa 24,5 L/mol' },
 voci: ['b4-RA5', 'b4-D4.3', 'b4-Q4.7', 'b4-Q4.8', 'b4-P4.1', 'b4-P4.3b', 'b4-P4.5a', 'b4-P4.5b', 'b4-P4.5c', 'b3-Q3.8', 'ex-T-16022024-9', 'b5-P5.6'] });
f({ id: 'densita-gas', b: 4, u: 'd11-3', t: 'Densità di un gas ideale e massa molare', f: 'ρ = ' + fr(i('PM'), i('RT')) + ' &nbsp; ⇔ &nbsp; ' + i('M') + ' = ' + fr('ρ' + i('RT'), i('P')),
 cond: 'Da PV = nRT con n = m/M. A pari T e P il gas più denso è quello con M maggiore (aria: M media ≈ 29 g/mol).',
 fonte: 'p. 135–137', int: true,
 v: [['r', 'ρ', 'densità del gas', 'rho', 'g/L'], ['P', 'P', 'pressione', 'P', 'atm'], ['M', 'M', 'massa molare', 'M', 'g/mol'], ['T', 'T', 'temperatura', 'T', 'K']],
 eq: { r: function (v) { return v.P * v.M / (K.Ra * v.T); }, M: function (v) { return v.r * K.Ra * v.T / v.P; }, P: function (v) { return v.r * K.Ra * v.T / v.M; }, T: function (v) { return v.P * v.M / (K.Ra * v.r); } },
 ui: { P: 'mmHg', T: '°C' },
 es: { d: { r: 0.612 / 0.25, P: 740 / 760, T: 293.15 }, x: 'M', r: 60.48, tol: 2e-3, rif: 'problema 4.3: 0,612 g in 250 mL a 20,0 °C e 740 mmHg' },
 voci: ['b4-Q4.14', 'b4-P4.1', 'b4-P4.3a', 'b4-P4.3b', 'b4-P4.3c'] });
f({ id: 'dalton', b: 4, u: 'd11-4', t: 'Pressioni parziali (Dalton)', f: i('P') + '<sub>i</sub> = ' + i('x') + '<sub>i</sub>·' + i('P') + '<sub>tot</sub> = ' + fr(i('n') + '<sub>i</sub>' + i('RT'), i('V')) + ' &nbsp; ; &nbsp; ' + i('P') + '<sub>tot</sub> = Σ' + i('P') + '<sub>i</sub>',
 cond: 'Ogni gas della miscela si comporta come se fosse solo nel recipiente. La pressione parziale dipende dalle moli, non dalla massa molare. Gas raccolto su acqua: P_gas = P_tot − P_vap(H₂O).',
 fonte: 'p. 137–139 (slide 12–13)',
 v: [['Pi', 'P<sub>i</sub>', 'pressione parziale', 'P', 'atm'], ['x', 'x<sub>i</sub>', 'frazione molare', 'x', ''], ['Pt', 'P<sub>tot</sub>', 'pressione totale', 'P', 'atm']],
 eq: { Pi: function (v) { return v.x * v.Pt; }, x: function (v) { return v.Pi / v.Pt; }, Pt: function (v) { return v.Pi / v.x; } },
 es: { d: { x: 0.2, Pt: 0.611 }, x: 'Pi', r: 0.122, tol: 2e-3, rif: 'appunti p. 139: x(O₂) = 0,20 su 0,611 atm → 0,122 atm' },
 voci: ['b4-RA6', 'b4-Q4.13', 'b4-P4.4c', 'b4-P4.5b', 'b4-P4.6a', 'ex-T-secondoappello-5', 'ex-C-08022023-1', 'b6-P6.4', 'b6-P6.9'] });
f({ id: 'frazione-molare', b: 4, u: 'd11-4', t: 'Frazione molare', f: i('x') + '<sub>i</sub> = ' + fr(i('n') + '<sub>i</sub>', i('n') + '<sub>tot</sub>'),
 cond: 'Numero puro, tra 0 e 1; la somma su tutti i componenti è 1. Vale per gas (blocco 4) e soluzioni (blocco 5, X).',
 fonte: 'p. 137 e 177',
 v: [['x', 'x<sub>i</sub>', 'frazione molare', 'x', ''], ['ni', 'n<sub>i</sub>', 'moli del componente', 'n', 'mol'], ['nt', 'n<sub>tot</sub>', 'moli totali', 'n', 'mol']],
 eq: { x: function (v) { return v.ni / v.nt; }, ni: function (v) { return v.x * v.nt; }, nt: function (v) { return v.ni / v.x; } },
 es: { d: { ni: 1, nt: 4 }, x: 'x', r: 0.25, rif: 'quesito Q5.6: 1 mol di etanolo e 3 di acqua → 0,25' },
 voci: ['b4-Q4.13', 'b4-P4.5b', 'ex-T-secondoappello-5', 'ex-C-08022023-1', 'b5-RA1', 'b5-Q5.6', 'b5-P5.11a', 'b6-P6.4'] });
f({ id: 'energia-cinetica', b: 4, u: 'd12-2', t: 'Energia cinetica media e temperatura', f: '½' + i('m') + '·' + i('v') + '² = ' + fr('3', '2') + i('kT') + ' (per molecola) &nbsp; ; &nbsp; ' + fr('3', '2') + i('RT') + ' (per mole)',
 cond: 'Dipende solo da T assoluta: non da P, V o dal tipo di gas. Due gas alla stessa T hanno la stessa energia cinetica media; quello più leggero è più veloce. Deriva da PV = ⅓Nm·v² (modello cinetico).',
 fonte: 'p. 141–142 (slide 2–5)',
 v: [['E', 'E<sub>c</sub>', 'energia cinetica media per molecola', 'E', 'J'], ['T', 'T', 'temperatura', 'T', 'K']],
 eq: { E: function (v) { return 1.5 * K.kB * v.T; }, T: function (v) { return v.E / (1.5 * K.kB); } },
 extra: function (v) { return [o('', 'per mole (3/2 RT)', 1.5 * K.R * v.T, 'Em', 'J/mol')]; },
 es: { d: { T: 300 }, x: 'E', r: 6.21e-21, tol: 2e-3, rif: '3/2·1,381·10⁻²³·300 = 6,21·10⁻²¹ J' },
 voci: ['b4-RA8', 'b4-Q4.15', 'b4-P4.6c'] });
f({ id: 'vrms', b: 4, u: 'd12-3', t: 'Velocità quadratica media', f: i('v') + ' = ' + rt(fr('3' + i('RT'), i('M'))),
 cond: 'Unità SI obbligatorie: R = 8,314 J/(mol·K), M in kg/mol, T in K, risultato in m/s (qui puoi scrivere M in g/mol: la conversione è automatica). v ∝ √T: se T quadruplica, v raddoppia.',
 nota: 'Errore tipico: M = 28 invece di 0,028 kg/mol (risultato 30 volte troppo piccolo), o R = 0,082.', fonte: 'p. 143 (slide 6)',
 v: [['v', 'v', 'velocità quadratica media', 'v', 'm/s'], ['T', 'T', 'temperatura', 'T', 'K'], ['M', 'M', 'massa molare', 'M', 'kg/mol']],
 eq: { v: function (v) { return Math.sqrt(3 * K.R * v.T / v.M); }, T: function (v) { return v.v * v.v * v.M / (3 * K.R); }, M: function (v) { return 3 * K.R * v.T / (v.v * v.v); } },
 ui: { M: 'g/mol', T: '°C' },
 es: { d: { T: 300.15, M: 0.028 }, x: 'v', r: 517, tol: 2e-3, rif: 'appunti p. 143: N₂ a 27 °C → 517 m/s' },
 voci: ['b4-Q4.15', 'b4-Q4.16', 'b4-P4.6b', 'b4-P4.9b'] });
f({ id: 'graham', b: 4, u: 'd12-3', t: 'Legge di Graham (diffusione)', f: fr(i('v') + '<sub>A</sub>', i('v') + '<sub>B</sub>') + ' = ' + rt(fr(i('M') + '<sub>B</sub>', i('M') + '<sub>A</sub>')),
 cond: 'Due gas alla stessa temperatura. Il più leggero è più veloce. È un caso della velocità quadratica media, non una legge nuova.',
 nota: 'Errore tipico: capovolgere il rapporto (M_A/M_B).', fonte: 'p. 143–144 (slide 7–8)',
 v: [['r', 'v<sub>A</sub>/v<sub>B</sub>', 'rapporto delle velocità', '', ''], ['MA', 'M<sub>A</sub>', 'massa molare di A', 'M', 'g/mol'], ['MB', 'M<sub>B</sub>', 'massa molare di B', 'M', 'g/mol']],
 eq: { r: function (v) { return Math.sqrt(v.MB / v.MA); }, MA: function (v) { return v.MB / (v.r * v.r); }, MB: function (v) { return v.MA * v.r * v.r; } },
 es: { d: { r: 0.354, MB: 2.016 }, x: 'MA', r: 16.09, tol: 2e-3, rif: 'problema 4.9: 0,354 volte H₂ → M ≈ 16,1 g/mol' },
 voci: ['b4-Q4.16', 'b4-P4.9a', 'b4-P4.9c'] });
f({ id: 'compressibilita', b: 4, u: 'd13-1', t: 'Fattore di compressibilità', f: i('z') + ' = ' + fr(i('PV'), i('nRT')),
 cond: 'z = 1 gas ideale; z < 1 prevalgono le attrazioni (più comprimibile); z > 1 prevale il volume proprio delle molecole (alta P). Il gas reale si allontana dall\'ideale ad alta P e bassa T.',
 fonte: 'p. 147–148 (slide 2–3)', int: true,
 v: [['z', 'z', 'fattore di compressibilità', '', ''], ['P', 'P', 'pressione', 'P', 'atm'], ['V', 'V', 'volume', 'V', 'L'], ['n', 'n', 'moli', 'n', 'mol'], ['T', 'T', 'temperatura', 'T', 'K']],
 eq: { z: function (v) { return v.P * v.V / (v.n * K.Ra * v.T); }, P: function (v) { return v.z * v.n * K.Ra * v.T / v.V; } },
 es: { d: { P: 1.6011, V: 15, n: 1, T: 293.15 }, x: 'z', r: 0.9984, tol: 2e-4, rif: 'appunti p. 150: O₂ con van der Waals, 1,6011 atm contro 1,6037 ideale' },
 voci: ['b4-Q4.5', 'b4-D4.2'] });
f({ id: 'van-der-waals', b: 4, u: 'd13-2', t: 'Equazione di van der Waals', f: '(' + i('P') + ' + ' + fr(i('a') + i('n') + '²', i('V') + '²') + ')(' + i('V') + ' − ' + i('nb') + ') = ' + i('nRT'),
 cond: 'nb = volume escluso (molecole di dimensioni finite); an²/V² = pressione interna (attrazioni). Con a in L²·atm/mol² e b in L/mol servono P in atm, V in L e R = 0,08206. a grande = attrazioni forti (H₂O, NH₃); b cresce con le dimensioni.',
 nota: 'Risolvendo per P: P = nRT/(V − nb) − an²/V². Errore di segno tipico: scrivere P − an²/V² a sinistra.', fonte: 'p. 148–150 (slide 8–11), formula ricostruita',
 v: [['P', 'P', 'pressione', 'P', 'atm'], ['V', 'V', 'volume', 'V', 'L'], ['n', 'n', 'moli', 'n', 'mol'], ['T', 'T', 'temperatura', 'T', 'K'], ['a', 'a', 'costante di attrazione', 'avdw', 'L²·atm/mol²'], ['b', 'b', 'covolume', 'bvdw', 'L/mol']],
 eq: { P: function (v) { return v.n * K.Ra * v.T / (v.V - v.n * v.b) - v.a * v.n * v.n / (v.V * v.V); }, T: function (v) { return (v.P + v.a * v.n * v.n / (v.V * v.V)) * (v.V - v.n * v.b) / (v.n * K.Ra); },
  a: function (v) { return (v.n * K.Ra * v.T / (v.V - v.n * v.b) - v.P) * v.V * v.V / (v.n * v.n); } },
 extra: function (v) { var pid = v.n * K.Ra * v.T / v.V, p = v.n * K.Ra * v.T / (v.V - v.n * v.b) - v.a * v.n * v.n / (v.V * v.V); return [o('P<sub>id</sub>', 'pressione ideale nRT/V', pid, 'P', 'atm'), 'Differenza (vdW − ideale)/ideale = ' + (100 * (p - pid) / pid).toFixed(2).replace('.', ',') + ' %: ' + (p < pid ? 'prevalgono le attrazioni' : 'prevale il volume proprio')]; },
 es: { d: { V: 15, n: 1, T: 293.15, a: 1.36, b: 0.03183 }, x: 'P', r: 1.6011, tol: 2e-4, rif: 'appunti p. 150: 1 mol di O₂ in 15 L a 20 °C → 1,6011 atm (−0,16 %)' },
 voci: ['b4-RA9', 'b4-Q4.17', 'b4-Q4.18', 'b4-Q4.5', 'b4-P4.7a', 'b4-P4.7b', 'b4-P4.7c', 'b4-D4.2'] });
f({ id: 'clapeyron', b: 4, u: 'd10-4', t: 'Equazione di Clapeyron (pendenza delle linee di equilibrio)', f: fr('d' + i('P'), 'd' + i('T')) + ' = ' + fr('Δ' + i('H'), i('T') + 'Δ' + i('V')),
 cond: 'ΔH e ΔV molari nello stesso verso (dalla fase a alla fase b, ΔV = V_b − V_a); T > 0, quindi il segno lo danno ΔH/ΔV. Acqua, fusione: ΔH > 0, ΔV < 0 → pendenza negativa (la pressione abbassa la T di fusione).',
 nota: 'Unità coerenti: J/mol e m³/mol danno Pa/K.', fonte: 'p. 131–133 (slide 10–12)',
 v: [['s', 'dP/dT', 'pendenza della curva', 'dPdT', 'Pa/K'], ['H', 'ΔH', 'entalpia molare del passaggio', 'Em', 'J/mol'], ['T', 'T', 'temperatura', 'T', 'K'], ['V', 'ΔV', 'variazione di volume molare', 'Vm', 'm³/mol']],
 eq: { s: function (v) { return v.H / (v.T * v.V); }, H: function (v) { return v.s * v.T * v.V; }, V: function (v) { return v.H / (v.T * v.s); }, T: function (v) { return v.H / (v.s * v.V); } },
 ui: { H: 'kJ/mol', V: 'cm³/mol', s: 'atm/K' },
 es: { d: { H: 6010, T: 273, V: -1.6e-6 }, x: 's', r: -1.376e7, tol: 3e-3, rif: 'appunti p. 132: ghiaccio, −1,4·10⁷ Pa/K ≈ −135 atm/K' },
 voci: ['b4-RA7', 'b4-Q4.19', 'b4-P4.10d'] });
f({ id: 'clausius-clapeyron', b: 4, u: 'd13-4', t: 'Tensione di vapore (Clausius–Clapeyron)', f: 'ln' + fr(i('P') + '<sub>2</sub>', i('P') + '<sub>1</sub>') + ' = −' + fr('Δ' + i('H') + '<sub>v</sub>', i('R')) + '(' + fr('1', i('T') + '<sub>2</sub>') + ' − ' + fr('1', i('T') + '<sub>1</sub>') + ')',
 cond: 'Ipotesi: ΔH_v costante nell\'intervallo, vapore ideale, volume del liquido trascurabile. T in kelvin, ΔH in J/mol con R = 8,314. Ebollizione normale: tensione di vapore = 1 atm. ln P contro 1/T è una retta di pendenza −ΔH_v/R.',
 nota: 'Errore tipico: ΔH in kJ con R in J (esponente sbagliato di un fattore 1000).', fonte: 'p. 151–152 (slide 13–15)',
 v: [['P2', 'P₂', 'tensione di vapore a T₂', 'P', 'atm'], ['P1', 'P₁', 'tensione di vapore a T₁', 'P', 'atm'], ['H', 'ΔH<sub>v</sub>', 'entalpia di vaporizzazione', 'Em', 'J/mol'], ['T2', 'T₂', 'temperatura 2', 'T', 'K'], ['T1', 'T₁', 'temperatura 1', 'T', 'K']],
 eq: { P2: function (v) { return v.P1 * Math.exp(-v.H / K.R * (1 / v.T2 - 1 / v.T1)); }, P1: function (v) { return v.P2 / Math.exp(-v.H / K.R * (1 / v.T2 - 1 / v.T1)); },
  H: function (v) { return -K.R * Math.log(v.P2 / v.P1) / (1 / v.T2 - 1 / v.T1); }, T2: function (v) { return 1 / (1 / v.T1 - K.R * Math.log(v.P2 / v.P1) / v.H); }, T1: function (v) { return 1 / (1 / v.T2 + K.R * Math.log(v.P2 / v.P1) / v.H); } },
 ui: { H: 'kJ/mol', T2: '°C', T1: '°C' },
 es: { d: { P1: 1, H: 40800, T2: 363.15, T1: 373.15 }, x: 'P2', r: 0.70, tol: 0.01, rif: 'appunti p. 151: acqua a 90 °C → 0,70 atm' },
 voci: ['b4-Q4.1', 'b4-Q4.2', 'b4-Q4.21', 'b4-Q4.22', 'b4-P4.8a', 'b4-P4.8b', 'b4-P4.8c', 'b4-D4.5'] });

/* =================================== BLOCCO 5 =================================== */
f({ id: 'molarita', b: 5, u: 'd14-1', t: 'Molarità', f: i('M') + ' = ' + fr(i('n') + '<sub>soluto</sub>', i('V') + '<sub>soluzione</sub>(L)'),
 cond: 'Divide per il volume della soluzione (solvente + soluto), non del solvente. Dipende dalla temperatura (il volume si dilata).',
 fonte: 'p. 177 (slide 4)',
 v: [['c', 'M', 'molarità', 'c', 'mol/L'], ['n', 'n', 'moli di soluto', 'n', 'mol'], ['V', 'V', 'volume della soluzione', 'V', 'L']],
 eq: { c: function (v) { return v.n / v.V; }, n: function (v) { return v.c * v.V; }, V: function (v) { return v.n / v.c; } }, ui: { V: 'mL' },
 es: { d: { n: 0.0278, V: 0.25 }, x: 'c', r: 0.1112, tol: 1e-3, rif: 'appunti p. 184: 0,0278 mol di glucosio in 250 mL → 0,111 M' },
 voci: ['b5-RA1', 'b3-P3.5', 'b3-P3.7', 'b3-P3.9c', 'b3-P3.10b', 'b3-P3.10c', 'b4-P4.4a', 'ex-C-30012026-2', 'b6-P6.14', 'b6-P6.15', 'b6-P6.17', 'b6-P6.20a'] });
f({ id: 'molalita', b: 5, u: 'd14-1', t: 'Molalità', f: i('m') + ' = ' + fr(i('n') + '<sub>soluto</sub>', 'kg di solvente'),
 cond: 'Divide per la massa del solo solvente: non dipende dalla temperatura. È la concentrazione delle proprietà colligative ΔT_eb e ΔT_cr.',
 nota: 'Errore tipico: prendere 1000 g di solvente «perché è un litro di soluzione».', fonte: 'p. 177–178 (slide 4–6)',
 v: [['b', 'm', 'molalità', 'bmol', 'mol/kg'], ['n', 'n', 'moli di soluto', 'n', 'mol'], ['w', 'm<sub>solv</sub>', 'massa del solvente', 'm', 'kg']],
 eq: { b: function (v) { return v.n / v.w; }, n: function (v) { return v.b * v.w; }, w: function (v) { return v.n / v.b; } }, ui: { w: 'g' },
 es: { d: { n: 5.376, w: 0.71585 }, x: 'b', r: 7.51, tol: 1e-3, rif: 'appunti p. 178: acqua salata al 30,5 % → 7,51 m' },
 voci: ['b5-RA1', 'b5-Q5.5', 'b5-P5.9a', 'b5-P5.14a'] });
f({ id: 'frazione-peso', b: 5, u: 'd14-1', t: 'Frazione in peso', f: i('w') + '<sub>i</sub> = ' + fr(i('m') + '<sub>i</sub>', i('m') + '<sub>tot</sub>'),
 cond: 'Numero puro (o in %). Per passare da volume a massa della soluzione serve la densità: m_tot = ρ·V. 1 ppm = 1 mg/kg.',
 fonte: 'p. 177–178 (slide 4–6)',
 v: [['w', 'w<sub>i</sub>', 'frazione in peso', 'x', ''], ['m', 'm<sub>i</sub>', 'massa del componente', 'm', 'g'], ['mt', 'm<sub>tot</sub>', 'massa totale', 'm', 'g']],
 eq: { w: function (v) { return v.m / v.mt; }, m: function (v) { return v.w * v.mt; }, mt: function (v) { return v.m / v.w; } },
 es: { d: { w: 0.305, mt: 1030 }, x: 'm', r: 314.15, rif: 'appunti p. 178: 30,5 % di 1030 g → 314,15 g di NaCl' },
 voci: ['b5-P5.9a', 'b4-P4.2', 'ex-C-12012024-4'] });
f({ id: 'diluizione', b: 5, u: 'd14-1', t: 'Diluizione e mescolamento', f: i('c') + '<sub>1</sub>' + i('V') + '<sub>1</sub> = ' + i('c') + '<sub>2</sub>' + i('V') + '<sub>2</sub>',
 cond: 'Le moli di soluto non cambiano diluendo. Mescolando due soluzioni la concentrazione di ogni ione è c·V/(V₁ + V₂) (volumi additivi); se reagiscono, ragiona prima in moli (limitante).',
 fonte: 'appunti p. 239, 243 (concentrazioni dopo la miscelazione)', int: true,
 v: [['c1', 'c₁', 'concentrazione iniziale', 'c', 'mol/L'], ['V1', 'V₁', 'volume iniziale', 'V', 'L'], ['c2', 'c₂', 'concentrazione finale', 'c', 'mol/L'], ['V2', 'V₂', 'volume finale (totale)', 'V', 'L']],
 eq: { c1: function (v) { return v.c2 * v.V2 / v.V1; }, V1: function (v) { return v.c2 * v.V2 / v.c1; }, c2: function (v) { return v.c1 * v.V1 / v.V2; }, V2: function (v) { return v.c1 * v.V1 / v.c2; } }, ui: { V1: 'mL', V2: 'mL' },
 es: { d: { c1: 0.002, V1: 0.05, V2: 0.1 }, x: 'c2', r: 0.001, rif: 'appunti p. 239: 50,0 mL di AgNO₃ 0,0020 M in 100,0 mL → 1,0·10⁻³ M' },
 voci: ['b3-P3.9c', 'b6-P6.14', 'b6-P6.15', 'b6-P6.17', 'b6-P6.19a', 'b6-P6.20a', 'b6-P6.21a'] });
f({ id: 'raoult', b: 5, u: 'd14-2', t: 'Legge di Raoult (due liquidi volatili)', f: i('P') + ' = ' + i('X') + '<sub>A</sub>' + i('P') + '°<sub>A</sub> + (1 − ' + i('X') + '<sub>A</sub>)' + i('P') + '°<sub>B</sub> &nbsp; ; &nbsp; ' + i('X') + '′<sub>A</sub> = ' + fr(i('X') + '<sub>A</sub>' + i('P') + '°<sub>A</sub>', i('P')),
 cond: 'Soluzione ideale: interazioni A–B simili ad A–A e B–B. P° = tensione di vapore del liquido puro alla stessa T. X′ = composizione del vapore (Dalton): il vapore è più ricco del componente più volatile.',
 nota: 'Deviazione positiva (A–B più deboli): P più alta; negativa (A–B più forti, es. acetone–cloroformio): P più bassa.', fonte: 'p. 178–179 (slide 7–12, 16–17)',
 v: [['P', 'P', 'tensione di vapore della soluzione', 'P', 'torr'], ['X', 'X<sub>A</sub>', 'frazione molare di A nel liquido', 'x', ''], ['PA', 'P°<sub>A</sub>', 'tensione di vapore di A puro', 'P', 'torr'], ['PB', 'P°<sub>B</sub>', 'tensione di vapore di B puro', 'P', 'torr']],
 eq: { P: function (v) { return v.X * v.PA + (1 - v.X) * v.PB; }, X: function (v) { return (v.P - v.PB) / (v.PA - v.PB); }, PA: function (v) { return (v.P - (1 - v.X) * v.PB) / v.X; }, PB: function (v) { return (v.P - v.X * v.PA) / (1 - v.X); } },
 extra: function (v) { var P = v.X * v.PA + (1 - v.X) * v.PB; return [o('X′<sub>A</sub>', 'frazione molare di A nel vapore', v.X * v.PA / P, 'x', '')]; },
 es: { d: { X: 0.5, PA: 2, PB: 1 }, x: 'P', r: 1.5, rif: 'appunti p. 179: X_A = 0,5 e P°_A = 2P°_B → X′_A = 2/3' },
 voci: ['b5-RA2', 'b5-RA12', 'b5-P5.7', 'b5-P5.11a', 'b5-P5.11b', 'b5-P5.11c', 'ex-T-12012024B-7'] });
f({ id: 'abbassamento-tensione', b: 5, u: 'd14-4', t: 'Soluto non volatile: abbassamento della tensione di vapore', f: i('P') + ' = ' + i('X') + '<sub>solv</sub>·' + i('P') + '° &nbsp; ⇔ &nbsp; Δ' + i('P') + ' = ' + i('P') + '° − ' + i('P') + ' = ' + i('X') + '<sub>soluto</sub>·' + i('P') + '°',
 cond: 'Il soluto non evapora (P°_B ≈ 0). Proprietà colligativa: conta il numero di particelle, quindi per un elettrolita X_soluto si calcola con le moli di ioni (i·n). Va bene qualsiasi unità di pressione, purché la stessa per P e P°.',
 nota: 'Attenzione: la slide 14 e gli appunti (p. 180) scrivono n(H₂O) = 1000/18,016 = 5,55 mol: è 55,5 mol, quindi P = 28,07 torr e non 25,77.', fonte: 'p. 179–180 (slide 13–14, 22)',
 v: [['dP', 'ΔP', 'abbassamento della tensione di vapore', 'P', 'torr'], ['X', 'X<sub>soluto</sub>', 'frazione molare delle particelle di soluto', 'x', ''], ['P0', 'P°', 'tensione di vapore del solvente puro', 'P', 'torr']],
 eq: { dP: function (v) { return v.X * v.P0; }, X: function (v) { return v.dP / v.P0; }, P0: function (v) { return v.dP / v.X; } },
 extra: function (v) { return [o('P', 'tensione di vapore della soluzione', (1 - v.X) * v.P0, 'P', 'torr')]; },
 es: { d: { X: 0.5551 / (0.5551 + 55.51), P0: 28.35 }, x: 'dP', r: 0.2807, tol: 3e-3, rif: 'slide 14 corretta: 100 g di glucosio in 1000 g di acqua a 28 °C → P = 28,07 torr' },
 voci: ['b5-Q5.7', 'b5-P5.14b', 'ex-C-30012026-4', 'ex-T-secondoappello-10', 'b5-D5.3'] });
f({ id: 'crioscopia', b: 5, u: 'd14-5', t: 'Abbassamento crioscopico', f: 'Δ' + i('T') + '<sub>cr</sub> = ' + i('i') + '·' + i('k') + '<sub>cr</sub>·' + i('m'),
 cond: 'm = molalità del soluto intero (mol per kg di solvente), i = fattore di van \'t Hoff. Soluzione diluita, soluto non volatile. Acqua: k_cr = 1,86 K·kg/mol. La T di congelamento scende: T = T₀ − ΔT.',
 nota: 'ΔT in °C vale lo stesso in K. Errore tipico: dimenticare i per un elettrolita o usare la molarità.', fonte: 'p. 181–183 (slide 19–21, 28)',
 v: [['dT', 'ΔT<sub>cr</sub>', 'abbassamento della T di congelamento', 'dT', 'K'], ['i', 'i', 'fattore di van \'t Hoff', '', ''], ['k', 'k<sub>cr</sub>', 'costante crioscopica', 'kcol', 'K·kg/mol'], ['m', 'm', 'molalità del soluto', 'bmol', 'mol/kg']],
 eq: { dT: function (v) { return v.i * v.k * v.m; }, i: function (v) { return v.dT / (v.k * v.m); }, k: function (v) { return v.dT / (v.i * v.m); }, m: function (v) { return v.dT / (v.i * v.k); } },
 es: { d: { i: 1.1, k: 1.86, m: 0.2 }, x: 'dT', r: 0.4092, tol: 1e-3, rif: 'appunti p. 183: acido debole 0,20 mol/kg con α = 0,10 → 0,41 °C' },
 voci: ['b5-RA3', 'b5-Q5.10', 'b5-P5.9a', 'b5-P5.9b', 'b5-P5.14a', 'ex-T-12012024C-5', 'ex-T-secondoappello-10', 'b5-D5.3'] });
f({ id: 'ebullioscopia', b: 5, u: 'd14-5', t: 'Innalzamento ebullioscopico', f: 'Δ' + i('T') + '<sub>eb</sub> = ' + i('i') + '·' + i('k') + '<sub>eb</sub>·' + i('m'),
 cond: 'Stesse condizioni della crioscopia. Acqua: k_eb = 0,512 K·kg/mol. La T di ebollizione sale: T = T₀ + ΔT (il soluto abbassa la tensione di vapore, serve T più alta per arrivare a P_est).',
 fonte: 'p. 181 (slide 19–21)',
 v: [['dT', 'ΔT<sub>eb</sub>', 'innalzamento della T di ebollizione', 'dT', 'K'], ['i', 'i', 'fattore di van \'t Hoff', '', ''], ['k', 'k<sub>eb</sub>', 'costante ebullioscopica', 'kcol', 'K·kg/mol'], ['m', 'm', 'molalità del soluto', 'bmol', 'mol/kg']],
 eq: { dT: function (v) { return v.i * v.k * v.m; }, i: function (v) { return v.dT / (v.k * v.m); }, k: function (v) { return v.dT / (v.i * v.m); }, m: function (v) { return v.dT / (v.i * v.k); } },
 es: { d: { i: 2, k: 0.512, m: 0.1 }, x: 'dT', r: 0.1024, rif: 'NaCl 0,10 m (i = 2) in acqua: 0,102 °C' },
 voci: ['b5-RA3', 'b5-Q5.8', 'b5-P5.9b', 'ex-T-12012024D-10', 'ex-T-secondoappello-10', 'b5-D5.3'] });
f({ id: 'van-t-hoff-i', b: 5, u: 'd14-6', t: 'Fattore di van \'t Hoff', f: i('i') + ' = 1 + α(ν − 1)',
 cond: 'ν = ioni per unità formula (NaCl 2, MgCl₂ e CaCl₂ 3); α = grado di dissociazione. Non elettrolita α = 0, i = 1; elettrolita forte α = 1, i = ν; debole 0 < α < 1.',
 fonte: 'p. 182 (slide 23–27)',
 v: [['i', 'i', 'fattore di van \'t Hoff', '', ''], ['a', 'α', 'grado di dissociazione', 'x', ''], ['nu', 'ν', 'ioni per unità formula', '', '']],
 eq: { i: function (v) { return 1 + v.a * (v.nu - 1); }, a: function (v) { return (v.i - 1) / (v.nu - 1); }, nu: function (v) { return 1 + (v.i - 1) / v.a; } },
 es: { d: { a: 0.1, nu: 2 }, x: 'i', r: 1.1, rif: 'appunti p. 183: α = 0,10, ν = 2 → i = 1,10' },
 voci: ['b5-RA3', 'b5-Q5.4', 'b5-Q5.8', 'b5-P5.14a', 'b5-P5.14c', 'ex-C-30012026-4', 'ex-T-secondoappello-10'] });
f({ id: 'osmotica', b: 5, u: 'd14-7', t: 'Pressione osmotica', f: 'π = ' + i('i') + '·' + i('c') + '·' + i('R') + '·' + i('T'),
 cond: 'c = molarità (mol/L), T in K, R = 0,08206 L·atm/(mol·K) → π in atm. Soluzioni diluite. Il solvente passa verso la soluzione più concentrata; π è la pressione che ferma il flusso. Soluzioni isotoniche: stesso i·c.',
 fonte: 'p. 183–184 (slide 26)',
 v: [['p', 'π', 'pressione osmotica', 'P', 'atm'], ['i', 'i', 'fattore di van \'t Hoff', '', ''], ['c', 'c', 'molarità', 'c', 'mol/L'], ['T', 'T', 'temperatura', 'T', 'K']],
 eq: { p: function (v) { return v.i * v.c * K.Ra * v.T; }, c: function (v) { return v.p / (v.i * K.Ra * v.T); }, i: function (v) { return v.p / (v.c * K.Ra * v.T); }, T: function (v) { return v.p / (v.i * v.c * K.Ra); } },
 ui: { T: '°C' },
 es: { d: { i: 1, c: 0.111, T: 298 }, x: 'p', r: 2.71, tol: 3e-3, rif: 'appunti p. 184: glucosio 0,111 M a 25 °C → 2,7 atm' },
 voci: ['b5-RA4', 'b5-Q5.9', 'b5-Q5.17', 'b5-P5.10a', 'b5-P5.10b', 'b5-P5.10c'] });
f({ id: 'lavoro', b: 5, u: 'd15-2', t: 'Lavoro di volume', f: i('w') + ' = −' + i('P') + '<sub>est</sub>·Δ' + i('V'),
 cond: 'Convenzione del corso: w > 0 se entra nel sistema (compressione), w < 0 in espansione. P_est costante. 1 L·atm = 101,3 J (qui la conversione è automatica).',
 nota: 'Errore tipico: w = +PΔV (è l\'altra convenzione, lavoro fatto dal sistema).', fonte: 'p. 185–186 (slide 8)',
 v: [['w', 'w', 'lavoro (entrante > 0)', 'E', 'L·atm'], ['P', 'P<sub>est</sub>', 'pressione esterna', 'P', 'atm'], ['dV', 'ΔV', 'variazione di volume', 'V', 'L']],
 eq: { w: function (v) { return -v.P * v.dV; }, P: function (v) { return -v.w / v.dV; }, dV: function (v) { return -v.w / v.P; } }, ui: { w: 'J' },
 es: { d: { P: 1, dV: 109.8 }, x: 'w', r: -109.8, tol: 1e-3, rif: 'appunti p. 197: espansione contro 1 atm da 12,2 a 122 L → −11,1 kJ' },
 voci: ['b5-RA6'] });
f({ id: 'calore', b: 5, u: 'd15-3', t: 'Calore e capacità termica', f: i('q') + ' = ' + i('m') + '·' + i('c') + '<sub>s</sub>·Δ' + i('T') + ' &nbsp; ; &nbsp; ' + i('q') + ' = ' + i('C') + '·Δ' + i('T') + ' &nbsp; ; &nbsp; ' + i('q') + ' = ' + i('n') + '·' + i('c') + '<sub>m</sub>·Δ' + i('T'),
 cond: 'q > 0 se il sistema assorbe. Nel calorimetro il calore della reazione è l\'opposto di quello assorbito dall\'acqua o dal calorimetro: q_reaz = −q_acqua. Acqua: c_s = 4,184 J/(g·K).',
 nota: 'Nella slide 12 M indica la massa in grammi, non la massa molare.', fonte: 'p. 186–187 (slide 10–13)',
 v: [['q', 'q', 'calore', 'E', 'J'], ['m', 'm', 'massa', 'm', 'g'], ['cs', 'c<sub>s</sub>', 'calore specifico', 'cs', 'J/(g·K)'], ['dT', 'ΔT', 'variazione di temperatura', 'dT', 'K']],
 eq: { q: function (v) { return v.m * v.cs * v.dT; }, m: function (v) { return v.q / (v.cs * v.dT); }, cs: function (v) { return v.q / (v.m * v.dT); }, dT: function (v) { return v.q / (v.m * v.cs); } },
 es: { d: { m: 250, cs: 4.184, dT: 5 }, x: 'q', r: 5230, rif: 'appunti p. 186: 250 g di acqua da 20 a 25 °C → 5,23 kJ' },
 voci: ['b5-P5.13a', 'b5-P5.13b', 'b5-P5.13c'] });
f({ id: 'primo-principio', b: 5, u: 'd15-4', t: 'Primo principio', f: 'Δ' + i('U') + ' = ' + i('q') + ' + ' + i('w'),
 cond: 'Segni dal punto di vista del sistema: entrante positivo. A volume costante w = 0, quindi ΔU = q_V (bomba calorimetrica); a pressione costante ΔH = q_P.',
 fonte: 'p. 187–188 (slide 14–18)',
 v: [['dU', 'ΔU', 'variazione di energia interna', 'E', 'kJ'], ['q', 'q', 'calore (assorbito > 0)', 'E', 'kJ'], ['w', 'w', 'lavoro (subìto > 0)', 'E', 'kJ']],
 eq: { dU: function (v) { return v.q + v.w; }, q: function (v) { return v.dU - v.w; }, w: function (v) { return v.dU - v.q; } },
 es: { d: { q: -92.22, w: 4.95 }, x: 'dU', r: -87.27, tol: 1e-4, rif: 'appunti p. 187: sintesi di NH₃, −92,22 + 4,95 = −87,27 kJ' },
 voci: ['b5-RA6', 'b5-RA7', 'b5-Q5.2', 'b5-P5.13b'] });
f({ id: 'dh-du', b: 5, u: 'd15-6', t: 'Relazione tra ΔH e ΔU', f: 'Δ' + i('H') + ' = Δ' + i('U') + ' + ' + i('RT') + 'Δ' + i('n') + '<sub>g</sub>',
 cond: 'Δn_g = moli di gas prodotti − moli di gas reagenti (solidi e liquidi non contano). Gas ideali, T e P costanti, solo lavoro P–V. ΔH ≈ ΔU se Δn_g = 0 o non ci sono gas.',
 nota: 'RTΔn_g con R = 8,314 esce in J: converti in kJ prima di sommare (qui è automatico).', fonte: 'p. 189 (slide 25)',
 v: [['dH', 'ΔH', 'variazione di entalpia', 'E', 'kJ'], ['dU', 'ΔU', 'variazione di energia interna', 'E', 'kJ'], ['T', 'T', 'temperatura', 'T', 'K'], ['dn', 'Δn<sub>g</sub>', 'variazione delle moli di gas', '', '']],
 eq: { dH: function (v) { return v.dU + K.R * v.T * v.dn / 1000; }, dU: function (v) { return v.dH - K.R * v.T * v.dn / 1000; }, dn: function (v) { return (v.dH - v.dU) * 1000 / (K.R * v.T); }, T: function (v) { return (v.dH - v.dU) * 1000 / (K.R * v.dn); } },
 es: { d: { dH: -92.22, T: 298, dn: -2 }, x: 'dU', r: -87.27, tol: 1e-3, rif: 'appunti p. 189: N₂ + 3H₂ → 2NH₃, Δn = −2 → ΔU = ΔH + 4,95 kJ' },
 voci: ['b5-RA7', 'b5-D5.4', 'b5-Q5.12', 'b5-P5.8a', 'b5-P5.13a'] });
f({ id: 'entalpia-reazione', b: 5, u: 'd15-7', t: 'Entalpia di reazione dalle entalpie di formazione', f: 'Δ' + i('H') + '°<sub>r</sub> = Σ ν<sub>p</sub>Δ' + i('H') + '°<sub>f</sub>(prodotti) − Σ ν<sub>r</sub>Δ' + i('H') + '°<sub>f</sub>(reagenti)',
 cond: 'ΔH°_f degli elementi nello stato standard = 0. Vale per la reazione come è scritta: raddoppiando i coefficienti raddoppia ΔH. La fase conta (H₂O(l) −286, H₂O(g) −242 kJ/mol). Per il calore di una certa quantità: q = n·ΔH°_r (per mole della specie di coefficiente 1).',
 nota: 'Errori tipici: dimenticare i coefficienti, scambiare prodotti e reagenti, dare ΔH°_f ≠ 0 a un elemento.', fonte: 'p. 190–191 (slide 28–31)',
 reaz: { modo: 'somma', g: 'ΔH°<sub>f</sub>', d: 'Em', b: 'kJ/mol', ris: 'ΔH°<sub>r</sub>', rd: 'E', rb: 'kJ' },
 es: { righe: [['r', 1, -74.9], ['r', 2, 0], ['p', 1, -394], ['p', 2, -286]], r: -891.1, tol: 1e-6, rif: 'appunti p. 190: combustione del metano, −891,1 kJ' },
 voci: ['b5-Q5.11', 'b5-P5.1', 'b5-P5.2', 'b5-P5.6', 'b5-P5.8a', 'b5-P5.16a', 'ex-C-07062024-2', 'ex-C-12012024-2'] });
f({ id: 'hess', b: 5, u: 'd15-8', t: 'Legge di Hess', f: 'Δ' + i('H') + '<sub>obiettivo</sub> = Σ ' + i('k') + '<sub>j</sub>·Δ' + i('H') + '<sub>j</sub>',
 cond: 'Vale perché H è una funzione di stato. Operazioni: invertire una reazione cambia segno a ΔH (k = −1); moltiplicarla per un fattore moltiplica ΔH (k = fattore); sommare reazioni somma i ΔH. Combina le reazioni finché si semplificano nella reazione obiettivo.',
 fonte: 'p. 191–192 (slide 23–24)',
 reaz: { modo: 'hess', g: 'ΔH<sub>j</sub>', d: 'E', b: 'kJ', ris: 'ΔH', rd: 'E', rb: 'kJ' },
 es: { righe: [['k', -1, -2808], ['k', 6, -393.51], ['k', 6, -285.83]], r: -1268.04, tol: 1e-6, rif: 'appunti p. 192: ΔH°_f del glucosio −1268,04 kJ/mol' },
 voci: ['b5-RA8', 'b5-D5.1', 'b5-Q5.13', 'b5-P5.3', 'b5-P5.4', 'b5-P5.5', 'b5-P5.12a'] });
f({ id: 'kirchhoff', b: 5, u: 'd15-9', t: 'ΔH a un\'altra temperatura (Kirchhoff)', f: 'Δ' + i('H') + '°(' + i('T') + ') = Δ' + i('H') + '°(298,15) + Δ' + i('C') + '<sub>p</sub>·(' + i('T') + ' − 298,15)',
 cond: 'ΔC_p = Σν·c_p(prodotti) − Σν·c_p(reagenti), supposta costante nell\'intervallo. Di solito ΔC_p è piccola: ΔH dipende poco da T.',
 nota: 'ΔC_p è in J/K e ΔH in kJ: converti (qui è automatico).', fonte: 'p. 192–193 (slide 32)',
 v: [['H', 'ΔH°(T)', 'entalpia di reazione a T', 'E', 'kJ'], ['H0', 'ΔH°(298)', 'entalpia di reazione a 298,15 K', 'E', 'kJ'], ['C', 'ΔC<sub>p</sub>', 'variazione di capacità termica', 'S', 'J/K'], ['T', 'T', 'temperatura', 'T', 'K']],
 eq: { H: function (v) { return v.H0 + v.C * (v.T - K.Ts) / 1000; }, H0: function (v) { return v.H - v.C * (v.T - K.Ts) / 1000; }, C: function (v) { return (v.H - v.H0) * 1000 / (v.T - K.Ts); }, T: function (v) { return K.Ts + (v.H - v.H0) * 1000 / v.C; } },
 es: { d: { H0: -92.22, C: -30, T: 398.15 }, x: 'H', r: -95.22, tol: 1e-6, rif: 'appunti p. 193: −92,22 kJ e ΔC_p = −30 J/K a 398,15 K → −95,22 kJ' }, voci: [] });
f({ id: 'entropia', b: 5, u: 'd16-1', t: 'Entropia: calore reversibile e transizioni di fase', f: 'Δ' + i('S') + ' = ' + fr(i('q') + '<sub>rev</sub>', i('T')) + ' &nbsp; ; &nbsp; Δ' + i('S') + '<sub>trans</sub> = ' + fr('Δ' + i('H') + '<sub>trans</sub>', i('T') + '<sub>trans</sub>'),
 cond: 'Processo isotermo reversibile, T in kelvin. Fusione ed evaporazione ΔS > 0; solidificazione e condensazione ΔS < 0. Trouton: ΔS_vap ≈ 88 J/(mol·K) per molti liquidi.',
 fonte: 'p. 194, 200 (slide 4, 6)',
 v: [['dS', 'ΔS', 'variazione di entropia', 'S', 'J/K'], ['q', 'q<sub>rev</sub>', 'calore reversibile (o ΔH di transizione)', 'E', 'J'], ['T', 'T', 'temperatura assoluta', 'T', 'K']],
 eq: { dS: function (v) { return v.q / v.T; }, q: function (v) { return v.dS * v.T; }, T: function (v) { return v.q / v.dS; } },
 es: { d: { q: 6000, T: 273 }, x: 'dS', r: 21.98, tol: 1e-3, rif: 'appunti p. 194: fusione del ghiaccio, 6000/273 ≈ +22 J/(mol·K)' },
 voci: ['b5-RA9', 'b5-Q5.14', 'b5-Q5.16'] });
f({ id: 'entropia-gas', b: 5, u: 'd16-1', t: 'Entropia di un gas ideale a T costante', f: 'Δ' + i('S') + ' = ' + i('nR') + ' ln' + fr(i('V') + '<sub>f</sub>', i('V') + '<sub>i</sub>') + ' = ' + i('nR') + ' ln' + fr(i('P') + '<sub>i</sub>', i('P') + '<sub>f</sub>'),
 cond: 'Gas ideale, isoterma. Espansione ΔS > 0, compressione ΔS < 0. ΔS del sistema è lo stesso per la via reversibile e irreversibile (funzione di stato); cambia l\'ambiente.',
 fonte: 'p. 194–195, 197 (slide 5, 25–27)',
 v: [['dS', 'ΔS', 'variazione di entropia del gas', 'S', 'J/K'], ['n', 'n', 'moli', 'n', 'mol'], ['Vf', 'V<sub>f</sub>', 'volume finale', 'V', 'L'], ['Vi', 'V<sub>i</sub>', 'volume iniziale', 'V', 'L']],
 eq: { dS: function (v) { return v.n * K.R * Math.log(v.Vf / v.Vi); }, n: function (v) { return v.dS / (K.R * Math.log(v.Vf / v.Vi)); }, Vf: function (v) { return v.Vi * Math.exp(v.dS / (v.n * K.R)); }, Vi: function (v) { return v.Vf / Math.exp(v.dS / (v.n * K.R)); } },
 extra: function (v) { return [o('w<sub>rev</sub>', 'lavoro reversibile a 298 K (−nRT ln V_f/V_i)', -v.n * K.R * 298 * Math.log(v.Vf / v.Vi), 'E', 'J')]; },
 es: { d: { n: 5, Vf: 122, Vi: 12.2 }, x: 'dS', r: 95.7, tol: 1e-3, rif: 'appunti p. 197: 5 mol da 12,2 a 122 L → +95,7 J/K' },
 voci: ['b5-RA9'] });
f({ id: 'entropia-riscaldamento', b: 5, u: 'd16-1', t: 'Entropia con temperatura variabile', f: 'Δ' + i('S') + ' = ' + i('C') + '·ln' + fr(i('T') + '<sub>f</sub>', i('T') + '<sub>i</sub>'),
 cond: 'C = capacità termica totale (C = n·c_m o m·c_s), supposta costante; C_p a pressione costante, C_v a volume costante. Riscaldando ΔS > 0.',
 fonte: 'p. 195–196 (slide 8, 24)',
 v: [['dS', 'ΔS', 'variazione di entropia', 'S', 'J/K'], ['C', 'C', 'capacità termica totale', 'S', 'J/K'], ['Tf', 'T<sub>f</sub>', 'temperatura finale', 'T', 'K'], ['Ti', 'T<sub>i</sub>', 'temperatura iniziale', 'T', 'K']],
 eq: { dS: function (v) { return v.C * Math.log(v.Tf / v.Ti); }, C: function (v) { return v.dS / Math.log(v.Tf / v.Ti); }, Tf: function (v) { return v.Ti * Math.exp(v.dS / v.C); }, Ti: function (v) { return v.Tf / Math.exp(v.dS / v.C); } },
 ui: { Tf: '°C', Ti: '°C' },
 es: { d: { C: 73 * 0.46, Tf: 273.15, Ti: 373.15 }, x: 'dS', r: -10.47, tol: 2e-3, rif: 'appunti p. 196: 73 g di Ni da 100 a 0 °C → ≈ −10 J/K' }, voci: [] });
f({ id: 'entropia-totale', b: 5, u: 'd16-2', t: 'Secondo principio: entropia totale', f: 'Δ' + i('S') + '<sub>tot</sub> = Δ' + i('S') + '<sub>sis</sub> + Δ' + i('S') + '<sub>amb</sub> &nbsp; ; &nbsp; Δ' + i('S') + '<sub>amb</sub> = −' + fr('Δ' + i('H') + '<sub>sis</sub>', i('T') + '<sub>amb</sub>'),
 cond: 'ΔS_tot > 0 spontaneo, = 0 reversibile, < 0 non spontaneo. Il criterio vale per ΔS totale, non per il solo sistema.',
 fonte: 'p. 196–197 (slide 6–7, 9, 24)',
 v: [['dS', 'ΔS<sub>sis</sub>', 'entropia del sistema', 'S', 'J/K'], ['dH', 'ΔH<sub>sis</sub>', 'calore scambiato dal sistema a P costante', 'E', 'J'], ['T', 'T<sub>amb</sub>', 'temperatura dell\'ambiente', 'T', 'K']],
 fn: function (v) { var sa = -v.dH / v.T, st = v.dS + sa; return [o('ΔS<sub>amb</sub>', 'entropia dell\'ambiente', sa, 'S', 'J/K'), o('ΔS<sub>tot</sub>', 'entropia totale', st, 'S', 'J/K'), st > 1e-12 ? 'ΔS_tot > 0: spontaneo' : st < -1e-12 ? 'ΔS_tot < 0: non spontaneo' : 'ΔS_tot = 0: reversibile (equilibrio)']; },
 es: { d: { dS: -2.5, dH: -1000, T: 300 }, r: [3.333, 0.8333], tol: 1e-3, rif: 'appunti p. 196: 1000 J da un corpo a 400 K a un ambiente a 300 K → +0,83 J/K' },
 voci: ['b5-RA9'] });
f({ id: 'entropia-reazione', b: 5, u: 'd16-4', t: 'Entropia standard di reazione', f: 'Δ' + i('S') + '° = Σ ν<sub>p</sub>' + i('S') + '°(prodotti) − Σ ν<sub>r</sub>' + i('S') + '°(reagenti)',
 cond: 'S° sono entropie assolute (terzo principio): S° degli elementi NON è zero. ΔS > 0 se aumentano le moli di gas.',
 nota: 'Errore tipico: mettere S° = 0 per gli elementi, come per ΔH°_f.', fonte: 'p. 195 (slide 10–11, 17)',
 reaz: { modo: 'somma', g: 'S°', d: 'Sm', b: 'J/(mol·K)', ris: 'ΔS°', rd: 'S', rb: 'J/K' },
 es: { righe: [['r', 1, 91.7], ['p', 1, 38.1], ['p', 1, 213.8]], r: 160.2, tol: 1e-6, rif: 'appunti p. 201: CaCO₃ → CaO + CO₂, +160,2 J/K' },
 voci: ['b5-Q5.14', 'b5-P5.15a', 'b5-P5.16a'] });
f({ id: 'gibbs', b: 5, u: 'd16-5', t: 'Energia libera di Gibbs', f: 'Δ' + i('G') + ' = Δ' + i('H') + ' − ' + i('T') + 'Δ' + i('S') + ' &nbsp; ; &nbsp; ' + i('T') + '<sub>inv</sub> = ' + fr('Δ' + i('H'), 'Δ' + i('S')),
 cond: 'T e P costanti, grandezze del sistema. ΔG < 0 spontaneo; = 0 equilibrio; > 0 non spontaneo. ΔH e ΔS quasi costanti con T: ΔG°(T) ≈ ΔH° − TΔS°. Quattro casi: ΔH < 0, ΔS > 0 sempre; ΔH > 0, ΔS < 0 mai; entrambi > 0 solo sopra T_inv; entrambi < 0 solo sotto T_inv.',
 nota: 'ΔH in kJ e ΔS in J/K: converti prima di sottrarre (qui è automatico). ΔG non dice nulla sulla velocità.', fonte: 'p. 198–202 (slide 12–19)',
 v: [['dG', 'ΔG', 'energia libera', 'E', 'kJ'], ['dH', 'ΔH', 'entalpia', 'E', 'kJ'], ['T', 'T', 'temperatura', 'T', 'K'], ['dS', 'ΔS', 'entropia', 'S', 'J/K']],
 eq: { dG: function (v) { return v.dH - v.T * v.dS / 1000; }, dH: function (v) { return v.dG + v.T * v.dS / 1000; }, T: function (v) { return (v.dH - v.dG) * 1000 / v.dS; }, dS: function (v) { return (v.dH - v.dG) * 1000 / v.T; } },
 extra: function (v) {
  var r = [], dG = v.dH - v.T * v.dS / 1000;
  r.push(dG < 0 ? 'ΔG < 0: spontanea a questa T' : dG > 0 ? 'ΔG > 0: non spontanea a questa T' : 'ΔG = 0: equilibrio');
  if (v.dH * v.dS > 0) r.push(o('T<sub>inv</sub>', 'temperatura di inversione ΔH/ΔS (spontanea ' + (v.dH > 0 ? 'sopra' : 'sotto') + ')', v.dH * 1000 / v.dS, 'T', 'K'));
  else r.push(v.dH < 0 ? 'ΔH < 0 e ΔS > 0: spontanea a ogni T' : 'ΔH > 0 e ΔS < 0: mai spontanea');
  return r;
 },
 es: { d: { dH: 28.05, T: 298, dS: 108.72 }, x: 'dG', r: -4.35, tol: 2e-3, rif: 'appunti p. 199: dissoluzione di NH₄NO₃ a 298 K → −4,35 kJ' },
 voci: ['b5-RA10', 'b5-RA11', 'b5-D5.2', 'b5-D5.5', 'b5-Q5.1', 'b5-Q5.15', 'b5-Q5.16', 'b5-P5.15a', 'b5-P5.15b', 'b5-P5.15c', 'b5-P5.16b', 'b5-P5.16c'] });
f({ id: 'gibbs-formazione', b: 5, u: 'd16-7', t: 'ΔG° di reazione dalle energie libere di formazione', f: 'Δ' + i('G') + '° = Σ ν<sub>p</sub>Δ' + i('G') + '°<sub>f</sub>(prodotti) − Σ ν<sub>r</sub>Δ' + i('G') + '°<sub>f</sub>(reagenti)',
 cond: 'ΔG°_f degli elementi nella forma stabile = 0. Vale a 25 °C (i ΔG°_f sono tabulati lì); a un\'altra T usa ΔG° ≈ ΔH° − TΔS°. Controllo incrociato: deve coincidere con ΔH° − 298,15·ΔS°.',
 fonte: 'p. 200–201 (slide 17, 20–21)',
 reaz: { modo: 'somma', g: 'ΔG°<sub>f</sub>', d: 'Em', b: 'kJ/mol', ris: 'ΔG°', rd: 'E', rb: 'kJ' },
 es: { righe: [['r', 1, -1129.1], ['p', 1, -603.3], ['p', 1, -394.4]], r: 131.4, tol: 1e-6, rif: 'appunti p. 201: CaCO₃ → CaO + CO₂, +131,4 kJ' },
 voci: ['b5-P5.16b'] });

/* =================================== BLOCCO 6 =================================== */
f({ id: 'costante-equilibrio', b: 6, u: 'd17-1', t: 'Costante di equilibrio e quoziente di reazione', f: i('K') + ' = ' + fr('[C]<sup><i>c</i></sup>[D]<sup><i>d</i></sup>', '[A]<sup><i>a</i></sup>[B]<sup><i>b</i></sup>') + ' &nbsp; (Q: stessa espressione con i valori del momento)',
 cond: 'Gas in atm (pressioni parziali), soluti in mol/L; solidi e liquidi puri (e il solvente) non compaiono. K dipende solo da T. Q < K → verso destra; Q > K → verso sinistra; Q = K equilibrio. Reazione raddoppiata: K²; invertita: 1/K; somma di reazioni: prodotto dei K.',
 nota: 'Nei compiti, «K» di una reazione in fase gas = K con le pressioni in atm (soluzioni della docente, Esercitazione 4).', fonte: 'p. 225–228 (slide 9–20)',
 reaz: { modo: 'prodotto', g: 'c o p', d: '', b: '', ris: 'K (o Q)', rd: '', rb: '', confronto: true },
 es: { righe: [['r', 1, 0.1], ['r', 1, 0.1], ['p', 2, 0.5]], r: 25, tol: 1e-9, rif: 'appunti p. 226: H₂ + I₂ ⇌ 2HI con 0,10, 0,10 e 0,50 M → Q = 25 < 50' },
 voci: ['b6-RA1', 'b6-RA2', 'b6-RA3', 'b6-RA20', 'b6-D6.1', 'b6-Q6.1', 'b6-Q6.2', 'b6-Q6.9', 'b6-Q6.11', 'b6-P6.1', 'b6-P6.2a', 'b6-P6.3', 'b6-P6.4', 'b6-P6.5a', 'b6-P6.6', 'b6-P6.7a', 'b6-P6.8a', 'b6-P6.9', 'b6-P6.10a', 'b6-P6.11a', 'b6-P6.12a', 'b6-P6.13a', 'ex-C-30012026-3', 'ex-C-08022023-4'] });
f({ id: 'kp-kc', b: 6, u: 'd17-1', t: 'Relazione tra Kp e Kc', f: i('K') + '<sub>p</sub> = ' + i('K') + '<sub>c</sub>·(' + i('RT') + ')<sup>Δ<i>n</i><sub>g</sub></sup>',
 cond: 'Gas ideali (p = cRT). Δn_g = moli di gas prodotti − moli di gas reagenti; R = 0,08206 L·atm/(mol·K), T in K. Se Δn_g = 0, K_p = K_c.',
 fonte: 'p. 225 (integrazione) e slide 10–11', int: true,
 v: [['Kp', 'K<sub>p</sub>', 'costante con le pressioni (atm)', '', ''], ['Kc', 'K<sub>c</sub>', 'costante con le concentrazioni (mol/L)', '', ''], ['T', 'T', 'temperatura', 'T', 'K'], ['dn', 'Δn<sub>g</sub>', 'variazione delle moli di gas', '', '']],
 eq: { Kp: function (v) { return v.Kc * Math.pow(K.Ra * v.T, v.dn); }, Kc: function (v) { return v.Kp / Math.pow(K.Ra * v.T, v.dn); }, dn: function (v) { return Math.log(v.Kp / v.Kc) / Math.log(K.Ra * v.T); } },
 es: { d: { Kc: 5.7e-3, T: 298.15, dn: 1 }, x: 'Kp', r: 0.1395, tol: 1e-3, rif: 'N₂O₄ ⇌ 2NO₂ con K_c = 5,7·10⁻³ a 25 °C' },
 voci: ['b6-Q6.10', 'b6-P6.2a', 'b6-P6.7a', 'b6-P6.13a'] });
f({ id: 'dg-k', b: 6, u: 'd17-4', t: 'Energia libera ed equilibrio', f: 'Δ' + i('G') + '° = −' + i('RT') + ' ln' + i('K') + ' &nbsp; ; &nbsp; Δ' + i('G') + ' = Δ' + i('G') + '° + ' + i('RT') + ' ln' + i('Q') + ' = ' + i('RT') + ' ln' + fr(i('Q'), i('K')),
 cond: 'R = 8,314 J/(mol·K) con ΔG° in J/mol (converti i kJ), T in K. ΔG° < 0 ⇔ K > 1. ΔG° vale nello stato standard, ΔG nelle condizioni attuali; all\'equilibrio ΔG = 0 e Q = K.',
 fonte: 'p. 202, 229 (slide 30–35)',
 v: [['G', 'ΔG°', 'energia libera standard', 'Em', 'J/mol'], ['T', 'T', 'temperatura', 'T', 'K'], ['K', 'K', 'costante di equilibrio', '', '']],
 eq: { G: function (v) { return -K.R * v.T * Math.log(v.K); }, K: function (v) { return Math.exp(-v.G / (K.R * v.T)); }, T: function (v) { return -v.G / (K.R * Math.log(v.K)); } },
 ui: { G: 'kJ/mol' },
 es: { d: { G: -10000, T: 298 }, x: 'K', r: 56.7, tol: 3e-3, rif: 'appunti p. 229: ΔG° = −10,0 kJ/mol a 298 K → K ≈ 57' },
 voci: ['b6-RA5', 'b6-RA19', 'b6-RA15'] });
f({ id: 'van-t-hoff', b: 6, u: 'd17-4', t: 'Dipendenza di K dalla temperatura (van \'t Hoff)', f: 'ln' + fr(i('K') + '<sub>2</sub>', i('K') + '<sub>1</sub>') + ' = −' + fr('Δ' + i('H') + '°', i('R')) + '(' + fr('1', i('T') + '<sub>2</sub>') + ' − ' + fr('1', i('T') + '<sub>1</sub>') + ')',
 cond: 'ΔH° costante nell\'intervallo, T in kelvin, ΔH° in J/mol con R = 8,314. Endotermica: T ↑ → K ↑; esotermica: T ↑ → K ↓. Vale anche per K_ps (ΔH° di dissoluzione).',
 fonte: 'p. 229–230, 243 (slide 17 p. 36; slide 19 p. 19)',
 v: [['K2', 'K₂', 'costante a T₂', '', ''], ['K1', 'K₁', 'costante a T₁', '', ''], ['H', 'ΔH°', 'entalpia di reazione', 'Em', 'J/mol'], ['T2', 'T₂', 'temperatura 2', 'T', 'K'], ['T1', 'T₁', 'temperatura 1', 'T', 'K']],
 eq: { K2: function (v) { return v.K1 * Math.exp(-v.H / K.R * (1 / v.T2 - 1 / v.T1)); }, K1: function (v) { return v.K2 / Math.exp(-v.H / K.R * (1 / v.T2 - 1 / v.T1)); },
  H: function (v) { return -K.R * Math.log(v.K2 / v.K1) / (1 / v.T2 - 1 / v.T1); }, T2: function (v) { return 1 / (1 / v.T1 - K.R * Math.log(v.K2 / v.K1) / v.H); } },
 ui: { H: 'kJ/mol' },
 es: { d: { K1: 1, H: -92200, T2: 723, T1: 298 }, x: 'K2', r: 3.0e-10, tol: 0.06, rif: 'appunti p. 230: Haber da 25 a 450 °C, K₂/K₁ ≈ 3·10⁻¹⁰' },
 voci: ['b6-RA5', 'b6-Q6.13', 'ex-T-secondoappello-8'] });
f({ id: 'ph', b: 6, u: 'd18-1', t: 'pH, pOH e prodotto ionico dell\'acqua', f: 'pH = −log[H₃O⁺] &nbsp; ; &nbsp; ' + i('K') + '<sub>w</sub> = [H₃O⁺][OH⁻] &nbsp; ; &nbsp; pH + pOH = 14',
 cond: 'Kw = 1,0·10⁻¹⁴ e pH + pOH = 14 solo a 25 °C. Neutra pH 7; acida pH < 7; basica pH > 7. Da [OH⁻] passa sempre per pOH.',
 fonte: 'p. 230–231 (slide 2–5)',
 v: [['pH', 'pH', 'pH', '', ''], ['h', '[H₃O⁺]', 'concentrazione di H₃O⁺', 'c', 'mol/L']],
 eq: { pH: function (v) { return -lg10(v.h); }, h: function (v) { return Math.pow(10, -v.pH); } },
 extra: function (v) { return [o('[OH⁻]', 'Kw/[H₃O⁺]', K.Kw / v.h, 'c', 'mol/L'), o('pOH', '14 − pH', 14 + lg10(v.h), '', '')]; },
 es: { d: { h: 1.24e-4 }, x: 'pH', r: 3.907, tol: 1e-3, rif: 'appunti p. 234: [H₃O⁺] = 1,24·10⁻⁴ M → pH 3,91' },
 voci: ['b6-RA6', 'b6-Q6.3', 'b6-Q6.14', 'b6-Q6.15', 'b6-P6.14', 'b6-P6.15', 'b6-P6.19a', 'b6-P6.20a', 'b6-P6.21a', 'ex-T-secondoappello-9'] });
f({ id: 'acido-forte', b: 6, u: 'd18-2', t: 'Acido forte (anche molto diluito)', f: '[H₃O⁺] = ' + fr(i('C') + '<sub>a</sub> + ' + rt(i('C') + '<sub>a</sub>² + 4' + i('K') + '<sub>w</sub>'), '2') + ' &nbsp; (≈ ' + i('C') + '<sub>a</sub> se ' + i('C') + '<sub>a</sub> ≥ 10⁻⁵ M)',
 cond: 'Dissociazione completa. Per C_a ≥ 10⁻⁵ M l\'H₃O⁺ dell\'acqua è trascurabile; sotto va contato. Un acido non rende mai basica l\'acqua: HCl 10⁻⁸ M ha pH 6,98, non 8. Base forte: stessa formula con [OH⁻] e C_b (Ca(OH)₂, Ba(OH)₂: [OH⁻] = 2C_b).',
 nota: 'La slide 18 (p. 16, 18) scrive pH 6,95 per 10⁻⁷ M e 1,0125·10⁻⁷ per 10⁻⁸: con la sua formula esatta si ottiene 6,79 e 6,98.', fonte: 'p. 232–233 (slide 12–18)',
 v: [['C', 'C', 'concentrazione dell\'acido (o della base)', 'c', 'mol/L'], ['k', 'H⁺/OH⁻', 'H⁺ (o OH⁻) per unità formula (1, o 2 per Ba(OH)₂)', '', ''], ['tipo', 'tipo', 'acido forte o base forte', '', '', [[1, 'acido forte'], [2, 'base forte']]]],
 fn: function (v) {
  var c = v.C * v.k, x = forteEsatto(c), base = v.tipo === 2, ph = base ? 14 + lg10(x) : -lg10(x);
  return [o(base ? '[OH⁻]' : '[H₃O⁺]', 'valore esatto', x, 'c', 'mol/L'), o('pH', 'pH', ph, '', ''),
   c >= 1e-5 ? 'C ≥ 10⁻⁵ M: va bene anche ' + (base ? '[OH⁻]' : '[H₃O⁺]') + ' = C (errore trascurabile).' : 'C < 10⁻⁵ M: serve la formula esatta (l\'acqua conta).'];
 },
 es: { d: { C: 1e-7, k: 1, tipo: 1 }, r: [1.618e-7, 6.791], tol: 1e-3, rif: 'appunti p. 232: HCl 10⁻⁷ M → 1,62·10⁻⁷ M, pH 6,79' },
 voci: ['b6-RA6', 'b6-RA7', 'b6-Q6.3', 'b6-Q6.14', 'b6-P6.14', 'b6-P6.15', 'b6-P6.20a', 'b6-P6.21a'] });
f({ id: 'acido-debole', b: 6, u: 'd18-3', t: 'Acido debole e base debole', f: i('x') + ' ≈ ' + rt(i('K') + '·' + i('C')) + ' &nbsp; se 50' + i('x') + ' ≤ ' + i('C') + ' ; altrimenti ' + i('x') + ' = ' + fr('−' + i('K') + ' + ' + rt(i('K') + '² + 4' + i('KC')), '2'),
 cond: 'Acido: x = [H₃O⁺], K = K_a; base: x = [OH⁻], K = K_b (poi pOH e pH = 14 − pOH). Ipotesi: l\'acqua trascurabile e x ≪ C (verifica x ≤ C/50). Grado di dissociazione α = x/C, cresce diluendo.',
 nota: 'Errore tipico: usare sempre √(K·C) senza verifica (a 10⁻³ M per l\'acido acetico l\'errore è circa 6 %).', fonte: 'p. 233–235 (slide 19–28)',
 v: [['C', 'C', 'concentrazione analitica', 'c', 'mol/L'], ['K', 'K', 'K_a (acido) o K_b (base)', '', ''], ['tipo', 'tipo', 'acido debole o base debole', '', '', [[1, 'acido debole'], [2, 'base debole']]]],
 fn: function (v) {
  var xa = Math.sqrt(v.K * v.C), ok = ver(xa, v.C), x = ok ? xa : deboleEsatto(v.C, v.K), base = v.tipo === 2;
  return ['√(K·C) = ' + xa.toExponential(3).replace('.', ',') + ' M: verifica 50x ≤ C ' + (ok ? 'superata, approssimazione accettata' : 'NON superata, uso l\'equazione completa'),
   o(base ? '[OH⁻]' : '[H₃O⁺]', 'concentrazione', x, 'c', 'mol/L'), o('pH', 'pH', base ? 14 + lg10(x) : -lg10(x), '', ''), o('α', 'grado di dissociazione', x / v.C, 'x', '')];
 },
 es: { d: { C: 1e-3, K: 1.75e-5, tipo: 1 }, r: [1.237e-4, 3.908, 0.1237], tol: 2e-3, rif: 'appunti p. 234: acido acetico 10⁻³ M, la verifica fallisce → 1,24·10⁻⁴ M, pH 3,91' },
 voci: ['b6-RA7', 'b6-Q6.15', 'b6-P6.14', 'b6-P6.15', 'b6-P6.19a', 'b6-P6.27', 'ex-C-08022023-3'] });
f({ id: 'ka-kb', b: 6, u: 'd18-4', t: 'Coppie coniugate e idrolisi', f: i('K') + '<sub>a</sub>·' + i('K') + '<sub>b</sub> = ' + i('K') + '<sub>w</sub> &nbsp; ; &nbsp; ' + i('K') + '<sub>i</sub> = ' + fr(i('K') + '<sub>w</sub>', i('K') + '<sub>a</sub>') + ' (anione A⁻) , ' + fr(i('K') + '<sub>w</sub>', i('K') + '<sub>b</sub>') + ' (catione BH⁺)',
 cond: 'Vale per acido e base della stessa coppia coniugata, a 25 °C. Più l\'acido è forte, più la base coniugata è debole. Ioni di acidi e basi forti (Na⁺, Cl⁻) non idrolizzano: NaCl ha pH 7.',
 fonte: 'p. 235 (slide 28–31)',
 v: [['Ka', 'K<sub>a</sub>', 'costante acida', '', ''], ['Kb', 'K<sub>b</sub>', 'costante basica della coniugata', '', '']],
 eq: { Ka: function (v) { return K.Kw / v.Kb; }, Kb: function (v) { return K.Kw / v.Ka; } },
 es: { d: { Ka: 6.8e-4 }, x: 'Kb', r: 1.47e-11, tol: 2e-3, rif: 'appunti p. 235: F⁻, K_i = 10⁻¹⁴/6,80·10⁻⁴ = 1,47·10⁻¹¹' },
 voci: ['b6-RA8', 'b6-RA9', 'b6-Q6.16', 'ex-T-12012024A-8', 'ex-T-secondoappello-9'] });
f({ id: 'idrolisi', b: 6, u: 'd18-4', t: 'pH di un sale che idrolizza', f: '[OH⁻] = ' + rt(fr(i('K') + '<sub>w</sub>', i('K') + '<sub>a</sub>') + '·' + i('C') + '<sub>s</sub>') + ' (sale di acido debole) &nbsp; ; &nbsp; [H₃O⁺] = ' + rt(fr(i('K') + '<sub>w</sub>', i('K') + '<sub>b</sub>') + '·' + i('C') + '<sub>s</sub>') + ' (sale di base debole)',
 cond: 'Stesse ipotesi dell\'acido/base debole con K = K_i e C = concentrazione del sale (verifica 50x ≤ C_s). CH₃COONa basico, NH₄Cl acido.',
 nota: 'La slide 18 (p. 31) usa K_i(NH₄⁺) = 1,73·10⁻¹⁰ e trova pH 5,38; con K_b = 1,75·10⁻⁵ della sua stessa tabella si ottiene K_i = 5,71·10⁻¹⁰ e pH 5,12.', fonte: 'p. 235 (slide 28–31)',
 v: [['C', 'C<sub>s</sub>', 'concentrazione del sale', 'c', 'mol/L'], ['K', 'K', 'K_a dell\'acido debole (o K_b della base debole) di origine', '', ''], ['tipo', 'ione', 'quale ione idrolizza', '', '', [[1, 'anione di acido debole (pH > 7)'], [2, 'catione di base debole (pH < 7)']]]],
 fn: function (v) {
  var Ki = K.Kw / v.K, xa = Math.sqrt(Ki * v.C), ok = ver(xa, v.C), x = ok ? xa : deboleEsatto(v.C, Ki), an = v.tipo !== 2;
  return [o('K<sub>i</sub>', 'costante di idrolisi Kw/K', Ki, '', ''), o(an ? '[OH⁻]' : '[H₃O⁺]', 'concentrazione' + (ok ? '' : ' (equazione completa)'), x, 'c', 'mol/L'), o('pH', 'pH', an ? 14 + lg10(x) : -lg10(x), '', '')];
 },
 es: { d: { C: 0.1, K: 1.75e-5, tipo: 1 }, r: [5.714e-10, 7.559e-6, 8.878], tol: 2e-3, rif: 'appunti p. 235: CH₃COONa 0,10 M → [OH⁻] 7,56·10⁻⁶ M, pH 8,88' },
 voci: ['b6-RA9', 'b6-Q6.16', 'b6-P6.20a', 'ex-T-12012024A-8', 'ex-T-secondoappello-9'] });
f({ id: 'ostwald', b: 6, u: 'd18-3', t: 'Grado di dissociazione e diluizione (Ostwald)', f: i('K') + '<sub>a</sub> = ' + fr(i('C') + 'α²', '1 − α'),
 cond: 'Elettrolita debole HA ⇌ H⁺ + A⁻, acqua trascurabile. Diluendo (C ↓) α cresce verso 1. Per α ≪ 1: α ≈ √(K_a/C).',
 fonte: 'p. 234 (slide 28)',
 v: [['Ka', 'K<sub>a</sub>', 'costante di dissociazione', '', ''], ['C', 'C', 'concentrazione analitica', 'c', 'mol/L'], ['a', 'α', 'grado di dissociazione', 'x', '']],
 eq: { Ka: function (v) { return v.C * v.a * v.a / (1 - v.a); }, C: function (v) { return v.Ka * (1 - v.a) / (v.a * v.a); }, a: function (v) { return (-v.Ka + Math.sqrt(v.Ka * v.Ka + 4 * v.C * v.Ka)) / (2 * v.C); } },
 es: { d: { Ka: 1.75e-5, C: 0.1 }, x: 'a', r: 0.01314, tol: 2e-3, rif: 'appunti p. 234: acido acetico 0,1 M → α ≈ 0,0132' },
 voci: ['b6-P6.15', 'b6-P6.19a', 'b6-P6.19b', 'b6-P6.19c'] });
f({ id: 'kps', b: 6, u: 'd19-1', t: 'Prodotto di solubilità e solubilità molare', f: 'A<sub><i>x</i></sub>B<sub><i>y</i></sub>(s) ⇌ ' + i('x') + 'A + ' + i('y') + 'B: &nbsp; ' + i('K') + '<sub>ps</sub> = (' + i('xs') + ')<sup><i>x</i></sup>(' + i('ys') + ')<sup><i>y</i></sup>',
 cond: 'Acqua pura, soluzione diluita, nessuna reazione degli ioni. AgCl: K_ps = s²; CaF₂: 4s³; Ag₂CrO₄: 4s³. Per confrontare la solubilità di sali con formule diverse confronta s, non K_ps. In g/L: s·M.',
 nota: 'Errori tipici: K_ps = s² per sali non 1:1; non elevare al quadrato 2s.', fonte: 'p. 237–238 (slide 5–8)',
 v: [['Kps', 'K<sub>ps</sub>', 'prodotto di solubilità', '', ''], ['s', 's', 'solubilità molare', 'c', 'mol/L'], ['x', 'x', 'cationi per unità formula', '', ''], ['y', 'y', 'anioni per unità formula', '', '']],
 eq: { Kps: function (v) { return Math.pow(v.x * v.s, v.x) * Math.pow(v.y * v.s, v.y); }, s: function (v) { return Math.pow(v.Kps / (Math.pow(v.x, v.x) * Math.pow(v.y, v.y)), 1 / (v.x + v.y)); } },
 es: { d: { Kps: 4e-11, x: 1, y: 2 }, x: 's', r: 2.154e-4, tol: 1e-3, rif: 'appunti p. 238: CaF₂, s = ∛(K_ps/4) = 2,2·10⁻⁴ mol/L' },
 voci: ['b6-RA10', 'b6-RA17', 'b6-D6.3', 'b6-Q6.17', 'b6-P6.16', 'b6-P6.21a'] });
f({ id: 'solubilita-massa', b: 6, u: 'd19-1', t: 'Solubilità in g/L', f: i('s') + '(g/L) = ' + i('s') + '(mol/L)·' + i('M'),
 cond: 'Classi della slide: solubile ≥ 10 g/L; poco solubile 0,1–10 g/L; insolubile < 0,1 g/L.', fonte: 'p. 237–238 (slide 3, 19)',
 v: [['sg', 's', 'solubilità in massa', 'rho', 'g/L'], ['s', 's', 'solubilità molare', 'c', 'mol/L'], ['M', 'M', 'massa molare', 'M', 'g/mol']],
 eq: { sg: function (v) { return v.s * v.M; }, s: function (v) { return v.sg / v.M; }, M: function (v) { return v.sg / v.s; } },
 es: { d: { s: 1.34e-5, M: 143.32 }, x: 'sg', r: 1.92e-3, tol: 2e-3, rif: 'appunti p. 238: AgCl, 1,9·10⁻³ g/L' },
 voci: ['b6-P6.16'] });
f({ id: 'precipitazione', b: 6, u: 'd19-2', t: 'Precipita o no? (Q contro Kps dopo il mescolamento)', f: i('Q') + ' = [A]<sup><i>x</i></sup>[B]<sup><i>y</i></sup> &nbsp; con &nbsp; [A] = ' + fr(i('c') + '<sub>1</sub>' + i('V') + '<sub>1</sub>', i('V') + '<sub>1</sub> + ' + i('V') + '<sub>2</sub>') + ', [B] = ' + fr(i('c') + '<sub>2</sub>' + i('V') + '<sub>2</sub>', i('V') + '<sub>1</sub> + ' + i('V') + '<sub>2</sub>'),
 cond: 'Concentrazioni nel volume totale, dopo la miscelazione (volumi additivi). Q < K_ps insatura; Q = K_ps satura; Q > K_ps precipita finché Q torna K_ps (non precipita «tutto»).',
 nota: 'Errori tipici: usare le concentrazioni prima del mescolamento; non elevare [F⁻] al quadrato.', fonte: 'p. 239–240 (slide 9–14)',
 v: [['c1', 'c₁', 'conc. del catione nella soluzione 1', 'c', 'mol/L'], ['V1', 'V₁', 'volume della soluzione 1', 'V', 'L'], ['c2', 'c₂', 'conc. dell\'anione nella soluzione 2', 'c', 'mol/L'], ['V2', 'V₂', 'volume della soluzione 2', 'V', 'L'], ['x', 'x', 'cationi nel sale poco solubile', '', ''], ['y', 'y', 'anioni nel sale poco solubile', '', ''], ['Kps', 'K<sub>ps</sub>', 'prodotto di solubilità', '', '']],
 fn: function (v) {
  var V = v.V1 + v.V2, A = v.c1 * v.V1 / V, B = v.c2 * v.V2 / V, q = Math.pow(A, v.x) * Math.pow(B, v.y);
  return [o('[A]', 'catione dopo il mescolamento', A, 'c', 'mol/L'), o('[B]', 'anione dopo il mescolamento', B, 'c', 'mol/L'), o('Q', 'prodotto ionico', q, '', ''),
   q > v.Kps ? 'Q > K_ps: precipita' : q < v.Kps ? 'Q < K_ps: non precipita (soluzione insatura)' : 'Q = K_ps: soluzione satura'];
 },
 ui: { V1: 'mL', V2: 'mL' },
 es: { d: { c1: 2e-3, V1: 0.025, c2: 2e-4, V2: 0.025, x: 1, y: 2, Kps: 4e-11 }, r: [1e-3, 1e-4, 1e-11], tol: 1e-9, rif: 'appunti p. 239: CaCl₂ + NaF, Q = 1,0·10⁻¹¹ < 4,0·10⁻¹¹, non precipita' },
 voci: ['b6-RA11', 'b6-Q6.19', 'b6-P6.17', 'b6-P6.21a', 'b3-P3.9b'] });
f({ id: 'ione-comune', b: 6, u: 'd19-3', t: 'Solubilità con ione comune', f: i('K') + '<sub>ps</sub> = (' + i('x') + i('s') + ' + ' + i('C') + '<sub>A</sub>)<sup><i>x</i></sup>(' + i('y') + i('s') + ' + ' + i('C') + '<sub>B</sub>)<sup><i>y</i></sup> &nbsp; ⇒ &nbsp; per AB: ' + i('s') + ' ≈ ' + fr(i('K') + '<sub>ps</sub>', i('C')),
 cond: 'C_A, C_B = ioni già presenti (da un elettrolita forte solubile). Lo ione comune riduce la solubilità (Le Châtelier). Approssimazione s ≪ C da verificare (s ≤ C/50); qui il calcolo è esatto.',
 nota: 'Errore tipico: scrivere s·s dimenticando la concentrazione già presente.', fonte: 'p. 240–241 (slide 11–12)',
 v: [['Kps', 'K<sub>ps</sub>', 'prodotto di solubilità', '', ''], ['x', 'x', 'cationi per unità formula', '', ''], ['y', 'y', 'anioni per unità formula', '', ''], ['CA', 'C<sub>A</sub>', 'catione già presente', 'c', 'mol/L'], ['CB', 'C<sub>B</sub>', 'anione già presente', 'c', 'mol/L']],
 fn: function (v) {
  var g = function (ls) { var s = Math.pow(10, ls); return v.x * Math.log(v.x * s + v.CA) + v.y * Math.log(v.y * s + v.CB) - Math.log(v.Kps); };
  var s = Math.pow(10, bisect(g, -40, 3)), s0 = Math.pow(v.Kps / (Math.pow(v.x, v.x) * Math.pow(v.y, v.y)), 1 / (v.x + v.y));
  return [o('s', 'solubilità con lo ione comune', s, 'c', 'mol/L'), o('s<sub>0</sub>', 'solubilità in acqua pura', s0, 'c', 'mol/L'), 'Rapporto s₀/s = ' + (s0 / s).toPrecision(3).replace('.', ',')];
 },
 es: { d: { Kps: 1.8e-10, x: 1, y: 1, CA: 0, CB: 1e-4 }, r: [1.769e-6], tol: 2e-3, rif: 'appunti p. 240: AgCl in NaCl 10⁻⁴ M → 1,77·10⁻⁶ M' },
 voci: ['b6-RA11', 'b6-Q6.18', 'b6-P6.16', 'b6-P6.21a'] });
f({ id: 'precipitazione-selettiva', b: 6, u: 'd19-4', t: 'Soglia di precipitazione (precipitazione selettiva)', f: '[B]<sub>soglia</sub> = (' + fr(i('K') + '<sub>ps</sub>', '[A]<sup><i>x</i></sup>') + ')<sup>1/<i>y</i></sup>',
 cond: 'Concentrazione di precipitante B alla quale A_xB_y comincia a precipitare con [A] dato. Aggiungendo B a poco a poco precipita per primo il sale con la soglia più bassa: confronta le soglie, non i K_ps.',
 fonte: 'p. 241–242 (slide 15–16)',
 v: [['B', '[B]', 'soglia del precipitante', 'c', 'mol/L'], ['Kps', 'K<sub>ps</sub>', 'prodotto di solubilità', '', ''], ['A', '[A]', 'concentrazione dello ione da precipitare', 'c', 'mol/L'], ['x', 'x', 'esponente di A', '', ''], ['y', 'y', 'esponente di B', '', '']],
 eq: { B: function (v) { return Math.pow(v.Kps / Math.pow(v.A, v.x), 1 / v.y); }, A: function (v) { return Math.pow(v.Kps / Math.pow(v.B, v.y), 1 / v.x); }, Kps: function (v) { return Math.pow(v.A, v.x) * Math.pow(v.B, v.y); } },
 es: { d: { Kps: 4.8e-20, A: 1e-4, x: 1, y: 2 }, x: 'B', r: 2.19e-8, tol: 2e-3, rif: 'appunti p. 241: Cu(OH)₂ con [Cu²⁺] = 10⁻⁴ M → [OH⁻] ≥ 2,19·10⁻⁸ M' },
 voci: ['b6-P6.18a', 'b6-P6.22a'] });
f({ id: 'fem-standard', b: 6, u: 'd20-2', t: 'Forza elettromotrice standard', f: i('E') + '°<sub>cella</sub> = ' + i('E') + '°<sub>catodo</sub> − ' + i('E') + '°<sub>anodo</sub>',
 cond: 'Entrambi potenziali di RIDUZIONE dalla tabella. Il catodo (riduzione, polo +) è la coppia con E° più alto. E° > 0: spontanea (pila). E° è intensivo: non si moltiplica per i coefficienti.',
 nota: 'Valori di p. 255 degli appunti: Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Zn²⁺/Zn −0,76. Negli esercizi usa quelli del testo.', fonte: 'p. 245–247 (slide 16–30)',
 v: [['E', 'E°<sub>cella</sub>', 'f.e.m. standard', 'Epot', 'V'], ['Ec', 'E°<sub>cat</sub>', 'potenziale di riduzione del catodo', 'Epot', 'V'], ['Ea', 'E°<sub>an</sub>', 'potenziale di riduzione dell\'anodo', 'Epot', 'V']],
 eq: { E: function (v) { return v.Ec - v.Ea; }, Ec: function (v) { return v.E + v.Ea; }, Ea: function (v) { return v.Ec - v.E; } },
 extra: function (v) { var e = v.Ec - v.Ea; return [e > 0 ? 'E° > 0: reazione spontanea in condizioni standard (pila)' : 'E° ≤ 0: non spontanea così scritta (scambia catodo e anodo, o serve l\'elettrolisi)']; },
 es: { d: { Ec: 0.34, Ea: -0.76 }, x: 'E', r: 1.10, tol: 1e-9, rif: 'appunti p. 247: pila Daniell, 0,34 − (−0,76) = 1,10 V' },
 voci: ['b6-RA14', 'b6-RA18', 'b6-Q6.7', 'b6-Q6.20', 'ex-T-12012024B-3', 'ex-T-secondoappello-7', 'b6-P6.23', 'b6-P6.31a', 'b6-P6.33a'] });
f({ id: 'dg-fem', b: 6, u: 'd20-3', t: 'F.e.m. ed energia libera', f: 'Δ' + i('G') + ' = −' + i('nFE') + ' &nbsp; ; &nbsp; Δ' + i('G') + '° = −' + i('nFE') + '°',
 cond: 'n = moli di elettroni scambiate nella reazione come è scritta; F = 96485 C/mol; C·V = J. ΔG < 0 (E > 0): pila; ΔG > 0: elettrolisi.',
 nota: 'Errore tipico: ΔG in kJ con F in C/mol senza convertire.', fonte: 'p. 247 (slide 31–34)',
 v: [['G', 'ΔG', 'energia libera', 'E', 'J'], ['n', 'n', 'elettroni scambiati', '', ''], ['E', 'E', 'f.e.m.', 'Epot', 'V']],
 eq: { G: function (v) { return -v.n * K.F * v.E; }, n: function (v) { return -v.G / (K.F * v.E); }, E: function (v) { return -v.G / (v.n * K.F); } }, ui: { G: 'kJ' },
 es: { d: { n: 2, E: 1.1 }, x: 'G', r: -2.12e5, tol: 2e-3, rif: 'appunti p. 247: Daniell, ΔG° = −2·96485·1,1 = −2,12·10⁵ J' },
 voci: ['b6-RA15', 'b6-RA21'] });
f({ id: 'nernst', b: 6, u: 'd20-4', t: 'Equazione di Nernst', f: i('E') + ' = ' + i('E') + '° − ' + fr('0,0592', i('n')) + ' log' + i('Q') + ' &nbsp; (25 °C)',
 cond: 'Solo a 25 °C (a un\'altra T: E = E° − (RT/nF) ln Q). Per una semireazione di riduzione Q = [ridotto]/[ossidato] con gli esponenti; solidi puri e acqua valgono 1; H⁺ o OH⁻ entrano se compaiono nella semireazione. Pila: E = E₊ − E₋ con i due potenziali di Nernst, oppure Nernst sulla reazione globale.',
 nota: 'Errori tipici: capovolgere Q, includere i solidi, sbagliare n, usare ln al posto di log con 0,0592.', fonte: 'p. 248–250 (slide 35–38)',
 v: [['E', 'E', 'potenziale (o f.e.m.)', 'Epot', 'V'], ['E0', 'E°', 'potenziale standard', 'Epot', 'V'], ['n', 'n', 'elettroni scambiati', '', ''], ['Q', 'Q', 'quoziente di reazione', '', '']],
 eq: { E: function (v) { return v.E0 - K.N / v.n * lg10(v.Q); }, E0: function (v) { return v.E + K.N / v.n * lg10(v.Q); }, Q: function (v) { return Math.pow(10, (v.E0 - v.E) * v.n / K.N); }, n: function (v) { return K.N * lg10(v.Q) / (v.E0 - v.E); } },
 es: { d: { E0: 0.13, n: 2, Q: 10 }, x: 'E', r: 0.1004, tol: 1e-6, rif: 'appunti p. 248: Pt | Sn²⁺ 0,10 M, Sn⁴⁺ 0,010 M → 0,10 V' },
 voci: ['b6-RA16', 'b6-D6.5', 'b6-Q6.21', 'b6-Q6.22', 'b6-P6.23', 'b6-P6.24', 'b6-P6.25', 'b6-P6.26', 'b6-P6.27', 'b6-P6.28a', 'b6-P6.29', 'b6-P6.30', 'b6-P6.31a', 'b6-P6.32a', 'b6-P6.33a', 'ex-C-30012026-1', 'ex-C-08022023-3', 'ex-T-12012024C-8', 'ex-T-secondoappello-3'] });
f({ id: 'k-da-e', b: 6, u: 'd20-4', t: 'Costante di equilibrio dalla f.e.m. standard', f: 'log' + i('K') + ' = ' + fr(i('n') + i('E') + '°', '0,0592') + ' &nbsp; ⇔ &nbsp; ' + i('K') + ' = 10<sup><i>nE</i>°/0,0592</sup>',
 cond: 'A 25 °C. All\'equilibrio E = 0 e Q = K: la pila è scarica. È la stessa ΔG° = −RT ln K scritta in volt: E° > 0 ⇔ K > 1.',
 fonte: 'p. 248 (slide 36)',
 v: [['K', 'K', 'costante di equilibrio', '', ''], ['n', 'n', 'elettroni scambiati', '', ''], ['E0', 'E°', 'f.e.m. standard', 'Epot', 'V']],
 eq: { K: function (v) { return Math.pow(10, v.n * v.E0 / K.N); }, E0: function (v) { return K.N * lg10(v.K) / v.n; }, n: function (v) { return K.N * lg10(v.K) / v.E0; } },
 es: { d: { n: 2, E0: 1.1 }, x: 'K', r: 1.4e37, tol: 0.05, rif: 'appunti p. 248: Daniell, K ≈ 1,4·10³⁷' },
 voci: ['b6-RA15', 'b6-D6.5', 'b6-P6.31a', 'ex-T-secondoappello-3'] });
f({ id: 'faraday', b: 6, u: 'd20-5', t: 'Carica, elettroni e massa depositata (Faraday)', f: i('q') + ' = ' + i('I') + '·' + i('t') + ' &nbsp; ; &nbsp; ' + i('n') + '<sub>e⁻</sub> = ' + fr(i('q'), i('F')) + ' &nbsp; ; &nbsp; ' + i('m') + ' = ' + fr(i('M') + '·' + i('I') + '·' + i('t'), i('z') + '·' + i('F')),
 cond: 'Corrente costante. z = elettroni per ione che si deposita o si scioglie (Ag⁺ 1, Cu²⁺ 2). La durata di una pila si ricava dalle moli di elettroni fino all\'esaurimento della prima specie (o fino a E = 0).',
 nota: 'Non è nelle slide lette, ma serve in tre problemi d\'appello del 2024 (P6.24, P6.26, P6.28).', fonte: 'appunti p. 255 (integrazione)', int: true,
 v: [['m', 'm', 'massa depositata o sciolta', 'm', 'g'], ['M', 'M', 'massa molare', 'M', 'g/mol'], ['I', 'I', 'corrente', 'I', 'A'], ['t', 't', 'tempo', 't', 's'], ['z', 'z', 'elettroni per ione', '', '']],
 eq: { m: function (v) { return v.M * v.I * v.t / (v.z * K.F); }, I: function (v) { return v.m * v.z * K.F / (v.M * v.t); }, t: function (v) { return v.m * v.z * K.F / (v.M * v.I); }, M: function (v) { return v.m * v.z * K.F / (v.I * v.t); } },
 extra: function (v) { var q = v.I * v.t; return [o('q', 'carica', q, 'q', 'C'), o('n<sub>e⁻</sub>', 'moli di elettroni', q / K.F, 'n', 'mol')]; },
 es: { d: { M: 107.87, I: 2, t: 965, z: 1 }, x: 'm', r: 2.1576, tol: 1e-3, rif: 'quesito Q6.23: 2,00 A per 965 s → 0,0200 mol di e⁻ (2,16 g di Ag)' },
 voci: ['b6-Q6.23', 'b6-P6.24', 'b6-P6.26', 'b6-P6.28a', 'b6-P6.33a', 'ex-C-30012026-1'] });

g.FORMULARI = g.FORMULARI || {};
g.FORMULARI.chimica = { materia: 'chimica', titolo: 'Formulario di Chimica', costanti: COSTANTI, K: K, formule: F,
 blocchi: { 1: 'Generalità, atomo, proprietà periodiche', 2: 'Legami e geometria', 3: 'N.o., reazioni, stechiometria', 4: 'Stati di aggregazione e gas', 5: 'Soluzioni e termodinamica', 6: 'Equilibri ed elettrochimica' },
 _aiuti: { classeEN: classeEN, deboleEsatto: deboleEsatto, forteEsatto: forteEsatto } };
})(typeof window !== 'undefined' ? window : globalThis);
