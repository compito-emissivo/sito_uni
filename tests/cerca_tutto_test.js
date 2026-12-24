/* Test della ricerca in tutto il sito (js/core/cerca.js: tutto, cerca, suggerisci) sui dati veri di tutte le materie. */
var fs = require('fs'), path = require('path'), g = globalThis; g.window = g;
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
(html.match(/<script src="[^"]+"/g) || []).map(function (s) { return s.slice(13, -1); }).filter(function (s) { return !/^js\/(app|testata|tastiera)\.js|core\/testo\.js/.test(s); }).forEach(function (s) { require('../' + s); });
var C = g.CERCA, S = g.SITO, moduli = function (b) { return [].concat(b.atlante || []).map(function (n) { return g[n]; }).filter(Boolean); };
var T = C.tutto(S, { formule: g.FORMULARI, moduli: moduli, pagine: [['timer', 'Timer', 'Recupero attivo, blurting, pretest a tempo'], ['punti', 'Punti deboli', 'Dove sbagli di più']] });
var di = function (tipo) { return T.righe.filter(function (r) { return r.tipo === tipo; }); };
var titoli = function (x) { return x.righe.slice(0, 3).map(function (r) { return r.tipo + ' ' + r.titolo; }).join(' | '); };

/* ---- c'è tutto, una volta sola ---- */
var blocchi = [], voci = 0, unita = 0, lab = [], formule = 0;
S.materie.forEach(function (m) { m.blocchi.forEach(function (b) { blocchi.push([m, b]); S.vociBlocco(b).forEach(function (v) { if (v.typ === 'u') unita++; else voci++; }); moduli(b).forEach(function (A) { A.tools.forEach(function (x) { if (!x.nascosto) lab.push('m/' + m.id + '/' + b.id + '/vis/' + x.id); }); }); }); formule += (g.FORMULARI[m.id] || { formule: [] }).formule.length; });
t('una riga per ogni argomento e una per ogni domanda', di('arg').length === unita && di('dom').length === voci && voci > 2000, unita + ' argomenti, ' + voci + ' domande');
t('una riga per ogni laboratorio visibile', di('lab').length === lab.length && lab.length > 200 && di('lab').every(function (r, i) { return r.h === lab[i]; }), lab.length);
t('una riga per ogni formula', di('for').length === formule && formule > 500, formule);
t('pagine: le due date, ogni materia e ogni blocco', di('pag').length === 2 + S.materie.length + blocchi.length, di('pag').length);

/* ---- ogni indirizzo porta a qualcosa che esiste ---- */
var rotti = T.righe.filter(function (r) {
 var p = r.h.split('/');
 if (p[0] === 'formule') return !g.FORMULARI[p[1]].formule.some(function (f) { return f.id === p[2]; });
 if (p[0] !== 'm') return ['timer', 'punti'].indexOf(p[0]) < 0;
 var m = S.byMateria[p[1]], b = m && p[2] && m.blocchi.filter(function (x) { return x.id === p[2]; })[0]; if (!m || (p[2] && !b)) return true;
 if (p[3] === 'disp') return !b.dispense.some(function (d) { return d.unita.some(function (u) { return u.id === p[4]; }); }) || (p[5] && !S.vociBlocco(b).some(function (v) { return v.id === p[5] && v.u === p[4]; }));
 return p[3] === 'vis' ? lab.indexOf(r.h) < 0 : p[3] ? p[3] !== 'tipo' : false;
});
t('tutti gli indirizzi dei risultati esistono', !rotti.length, rotti.slice(0, 3).map(function (r) { return r.h; }).join(' '));

/* ---- chi cerca un titolo lo trova tra i primi ---- */
function trovaSe(tipo, primi) {
 var L = di(tipo), male = L.filter(function (r) { var q = r.titolo.replace(/[«»"]/g, ''), x = C.cerca(T, q, { tipo: tipo }); return !x.righe.slice(0, primi).some(function (y) { return y === r || y.titolo === r.titolo; }); });
 t('ogni titolo (' + tipo + ') cercato per intero è tra i primi ' + primi, !male.length, L.length + ' provati' + (male.length ? ', persi: ' + male.slice(0, 4).map(function (r) { return r.titolo; }).join(' | ') : ''));
}
trovaSe('lab', 3); trovaSe('pag', 3);
/* argomenti e formule sono tanti: uno su cinque, ogni volta gli stessi */
[['arg', 5], ['for', 5]].forEach(function (x) {
 var L = di(x[0]).filter(function (r, i) { return i % 5 === 0; }), male = L.filter(function (r) { var y = C.cerca(T, r.titolo, { tipo: x[0], max: x[1] }); return !y.righe.some(function (z) { return z === r || z.titolo === r.titolo; }); });
 t('titoli (' + x[0] + ') cercati per intero tra i primi ' + x[1], !male.length, L.length + ' provati' + (male.length ? ', persi: ' + male.slice(0, 4).map(function (r) { return r.titolo; }).join(' | ') : ''));
});

/* ---- codici ---- */
var x = C.cerca(T, 'Q2.15'); t('codice Q2.15: solo domande con quel codice, come nella ricerca di prima', x.n > 0 && x.righe.every(function (r) { return r.cod === 'q2.15'; }), titoli(x));
x = C.cerca(T, 'p1.1'); t('"p1.1" trova P1.1 e i sottopunti, non P1.10', x.n > 1 && x.righe.every(function (r) { return /^p1\.1[a-z]?$/.test(r.cod); }), x.n);
t('codice che non esiste: nessun risultato', C.cerca(T, 'Q99.99').n === 0);

/* ---- parole ---- */
/* chi contiene una delle due forme come parola intera esce con entrambe (in più possono uscire parole più lunghe: vettori → vettoriale) */
[['vettore', 'vettori'], ['matrice', 'matrici'], ['forza', 'forze'], ['sezione', 'sezioni'], ['limite', 'limiti'], ['formula', 'formule']].forEach(function (p) {
 var con = T.righe.filter(function (r) { return new RegExp('(^| )(' + p.join('|') + ')( |$)').test(r.tit + r.txt); }), persi = p.map(function (q) { var R = C.cerca(T, q).righe; return con.filter(function (r) { return R.indexOf(r) < 0; }).length; });
 t('singolare e plurale si equivalgono: ' + p.join(', '), con.length > 20 && !persi[0] && !persi[1], con.length + ' righe, perse ' + persi.join(' e '));
});
[['ibridasione', 'ibridazione'], ['equilibio chimico', 'equilibrio chimico'], ['tolleranza dimesionale', 'tolleranza dimensionale'], ['attirto', 'attrito'], ['entlapia', 'entalpia']].forEach(function (p) {
 var y = C.cerca(T, p[0]); t('errore di battitura: "' + p[0] + '" → "' + p[1] + '"', y.corretta === p[1] && y.n > 0, y.corretta + ', ' + y.n);
});
t('parola giusta: nessuna correzione', C.cerca(T, 'ibridazione').corretta === null);
t('parola inventata: nessun risultato, nessuna correzione', C.cerca(T, 'xyzwkj').n === 0 && C.cerca(T, 'xyzwkj').corretta === null);
var h1 = C.cerca(T, 'legge di hess'), h2 = C.cerca(T, 'hess legge'); t('le paroline non contano e l\'ordine nemmeno', h1.n > 0 && h1.n === h2.n, h1.n);
t('maiuscole e accenti non contano', C.cerca(T, 'PROPRIETA PERIODICHE').n === C.cerca(T, 'proprietà periodiche').n && C.cerca(T, 'proprietà periodiche').n > 0);
t('tutte le parole devono esserci', C.cerca(T, 'attrito piano').righe.every(function (r) { return /attrit/.test(r.tit + r.txt) && /pian/.test(r.tit + r.txt); }));
t('domande troppo corte o vuote', ['', ' ', 'a', null, undefined].every(function (q) { return C.cerca(T, q).n === 0; }));
[['pila', 'lab'], ['gauss', 'lab'], ['timer', 'pag'], ['ripasso', null], ['urti', 'arg']].forEach(function (p) { if (!p[1]) return; var y = C.suggerisci(T, p[0], 8); t('suggerimenti per "' + p[0] + '": tra i primi c\'è anche ' + p[1], y.righe.some(function (r) { return r.tipo === p[1]; }), titoli(y)); });

/* ---- filtri e conteggi ---- */
['forza', 'pila', 'matrice', 'sezione'].forEach(function (q) {
 var y = C.cerca(T, q), somma = function (o) { return Object.keys(o).reduce(function (s, k) { return s + o[k]; }, 0); };
 var tipi = Object.keys(y.perTipo).every(function (k) { return C.cerca(T, q, { tipo: k }).n === y.perTipo[k]; }), mat = Object.keys(y.perMat).every(function (k) { return C.cerca(T, q, { mat: k }).n === y.perMat[k]; });
 t('conteggi dei filtri giusti per "' + q + '"', somma(y.perTipo) === y.n && y.righe.length === y.n && tipi && mat, JSON.stringify(y.perTipo));
});
var s = C.suggerisci(T, 'forza', 8); t('suggerimenti: al più 8, al più 3 per tipo, nessun doppione', s.righe.length <= 8 && s.righe.every(function (r, i) { return s.righe.indexOf(r) === i && s.righe.filter(function (y) { return y.tipo === r.tipo; }).length <= 3; }), s.righe.length);
t('max taglia le righe ma non il conteggio', C.cerca(T, 'forza', { max: 5 }).righe.length === 5 && C.cerca(T, 'forza', { max: 5 }).n === C.cerca(T, 'forza').n);

/* ---- distanza tra parole, contro la definizione ricorsiva scritta qui ---- */
function lenta(a, b) { var M = {}; return (function d(i, j) { var k = i + ',' + j; if (k in M) return M[k]; if (!i || !j) return (M[k] = i + j); var r = Math.min(d(i - 1, j) + 1, d(i, j - 1) + 1, d(i - 1, j - 1) + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r = Math.min(r, d(i - 2, j - 2) + 1); return (M[k] = r); })(a.length, b.length); }
var seme = 7, caso = function (n) { seme = (seme * 16807) % 2147483647; return seme % n; }, parola = function () { var w = ''; for (var i = 1 + caso(8); i > 0; i--) w += 'abcd'[caso(4)]; return w; }, sbagli = 0;
for (var i = 0; i < 3000; i++) { var a = parola(), b = parola(), d = lenta(a, b), max = caso(5), r = C.distanza(a, b, max); if (d <= max ? r !== d : r <= max) sbagli++; }
t('distanza tra 3000 coppie di parole a caso', !sbagli, sbagli + ' sbagliate');

/* ---- velocità: si cerca a ogni lettera scritta ---- */
var t0 = Date.now(), Q = ['f', 'fo', 'for', 'forz', 'forza', 'legge', 'legge di', 'legge di he', 'legge di hess', 'sezione', 'q2.1', 'momento di inerzia', 'equilibio chimico', 'vettori indipendenti']; Q.forEach(function (q) { C.suggerisci(T, q, 8); });
var ms = (Date.now() - t0) / Q.length; t('meno di 100 ms a ricerca', ms < 100, ms.toFixed(1) + ' ms');

console.log(ok + ' PASS, ' + ko + ' FAIL');
process.exitCode = ko ? 1 : 0;
