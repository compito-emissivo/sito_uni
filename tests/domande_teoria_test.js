/* "Vai alla teoria" dopo la risposta: ogni domanda deve portare a una pagina di teoria che esiste davvero. */
var C = require('./teoria_comune.js'), ok = 0, ko = 0; C.carica(); var S = globalThis.SITO;
function t(n, c, info) { c ? ok++ : ko++; if (!c) console.log('FAIL ' + n + (info !== undefined ? '  [' + info + ']' : '')); }
S.materie.forEach(function (m) { m.blocchi.forEach(function (b) {
 if (!b.teoria || !b.voci.length) return;
 var male = b.voci.filter(function (v) { var T = b.teoria[v.u]; return !T || !T.pezzi || !T.pezzi.length || !b.dispense.some(function (d) { return d.unita.some(function (u) { return u.id === v.u; }); }); });
 t(m.id + ' ' + b.id + ': ogni domanda ha la teoria del suo argomento', !male.length, male.slice(0, 5).map(function (v) { return v.id + ' → ' + v.u; }).join(', '));
}); });
t('blocchi controllati', ok > 80, ok);
console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exit(ko ? 1 : 0);
