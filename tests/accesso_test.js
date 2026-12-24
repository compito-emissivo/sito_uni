/* Test delle parti pure di js/core/accesso.js (nomi per i lettori di schermo). Il resto si prova nel browser: strumenti/accessibilita.js. */
var A = require('../js/core/accesso.js');
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function pari(f, L) { L.forEach(function (x) { var r = A[f](x[0]); t(f + ' «' + String(x[0]).slice(0, 50) + '» → «' + String(x[1]).slice(0, 40) + '»', r === x[1], r); }); }

/* testo accanto a un campo → nome del campo */
pari('nome', [['Reazione', 'Reazione'], ['z =', 'z'], ['  T (K):  ', 'T (K)'], ['Carica: 0', 'Carica'], ['T = 298,15 K', 'T'], ['Kp = 1,3·10⁻⁵', 'Kp'], ['→ quota h₀ ·', 'quota h₀'],
 ['α', 'α'], ['ΔH (kJ)', 'ΔH (kJ)'], ['12,5', ''], ['×', ''], ['', ''], [null, ''], ['oppure', ''], ['e', ''], ['Con', ''], ['con attrito', 'con attrito'], ['a) f.e.m. iniziale', 'a) f.e.m. iniziale']]);
var lungo = A.nome(new Array(30).join('parola ')); t('nome lungo tagliato a parola intera', lungo.length <= 90 && /parola…$/.test(lungo), lungo.length);
/* valore scritto insieme al nome */
pari('valore', [['Carica: 0', '0'], ['T = 298 K', '298 K'], ['ε: −2,5', '−2,5'], ['Reazione', ''], ['', ''], [null, '']]);
/* pulsanti con un solo simbolo */
pari('simbolo', [['+', 'Aumenta'], ['−', 'Diminuisci'], ['-', 'Diminuisci'], ['✕', 'Togli'], [' ▶ ', 'Avvia'], ['▶\ufe0f', 'Avvia'], ['‹', 'Precedente'], ['›', 'Successivo'], ['Ok', ''], ['', '']]);
/* unità dopo un campo */
pari('unita', [[' mol', 'mol'], ['mol/L di HCl', 'mol/L'], [' g (±1 %)', 'g'], ['°C', '°C'], ['m/s²', 'm/s²'], ['m/s', 'm/s'], ['kJ/mol', 'kJ/mol'], ['km/h', 'km/h'], ['con attrito', ''], ['massa', ''], ['grammi', ''], ['', '']]);
/* esiti da leggere ad alta voce */
pari('annuncio', [['✔ Giusto: 2,5 mol', 'Giusto: 2,5 mol'], ['❌  Sbagliato', 'Sbagliato'], ['🎉 Bravo!', 'Bravo!'], ['pH = 3', 'pH = 3'], ['  a \n b ', 'a b'], ['📐⭐', ''], [null, '']]);

console.log(ok + ' PASS, ' + ko + ' FAIL');
process.exitCode = ko ? 1 : 0;
