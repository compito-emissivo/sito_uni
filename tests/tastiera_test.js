/* Test dei tasti rapidi (js/tastiera.js): quale comando dà ogni tasto. La prova nel browser è strumenti/interfaccia.js. */
var K = require('../js/tastiera.js');
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var J = JSON.stringify;
t('/ cerca, ? elenco dei tasti: con o senza una domanda aperta', [true, false].every(function (d) { return K.comando('/', d).fa === 'cerca' && K.comando('?', d).fa === 'aiuto'; }));
t('A–E e 1–5 scelgono la stessa risposta', [0, 1, 2, 3, 4].every(function (i) { var a = 'abcde'[i]; return [a, a.toUpperCase(), String(i + 1)].every(function (x) { return J(K.comando(x, true)) === J({ fa: 'risposta', i: i }); }); }));
t('S sicura, R da rivedere (anche minuscole)', ['s', 'S'].every(function (x) { return K.comando(x, true).fa === 'sicura'; }) && ['r', 'R'].every(function (x) { return K.comando(x, true).fa === 'rivedere'; }));
t('N passa alla prossima domanda', ['n', 'N'].every(function (x) { return K.comando(x, true).fa === 'prossima'; }));
t('senza una domanda aperta le lettere non fanno niente', 'abcdeABCDE12345sSrRnN'.split('').every(function (x) { return K.comando(x, false) === null; }));
t('gli altri tasti non fanno niente', ['f', 'g', 'z', '0', '6', '9', ' ', 'Enter', 'Escape', 'Tab', 'ArrowDown', 'Delete', 'F5', 'Backspace', 'Shift', '', undefined, null].every(function (x) { return K.comando(x, true) === null; }));
var elenco = [].concat.apply([], K.ELENCO.map(function (s) { return s[1].map(function (x) { return x[0]; }); }));
t('l\'elenco mostrato con "?" contiene ogni tasto rapido', ['/', '?', 'S', 'R', 'N', 'A B C D E', 'Ctrl + Z'].every(function (x) { return elenco.indexOf(x) >= 0; }), elenco.length + ' righe');
t('ogni riga dell\'elenco ha la spiegazione', K.ELENCO.every(function (s) { return s[0] && s[1].every(function (x) { return x.length === 2 && x[1].length > 8; }); }));
console.log(ok + ' PASS, ' + ko + ' FAIL');
process.exitCode = ko ? 1 : 0;
