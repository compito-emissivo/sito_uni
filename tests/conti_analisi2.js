/* Attrezzi comuni ai test dei laboratori di Analisi, 2° semestre (blocchi 12-19).
 * Ogni tipo di domanda viene estratto molte volte; la risposta si ricalcola rileggendo il TESTO, con conti numerici
 * che non usano le funzioni del laboratorio. Un tipo senza controllo fa fallire il test. */
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js'); global.AnCalc = require('../materie/analisi/core/calc.js');
global.AnGraf = require('../materie/analisi/core/grafico.js'); global.AnBanco = require('../materie/analisi/core/banco.js');
var ok = 0, ko = 0, INF = Infinity;
function t(n, c, i) { c ? ok++ : ko++; if (!c || !/^\./.test(n)) console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined && i !== '' ? '  [' + i + ']' : '')); }
function num(s) { s = String(s).trim().replace(/−/g, '-').replace(',', '.'); if (s === '+∞') return INF; if (s === '-∞') return -INF; var q = s.split('/'); return q.length === 2 ? +q[0] / +q[1] : +s; }
/* testo di una formula → funzione della variabile v; le altre lettere si danno in par */
function fz(s, v, par) {
 s = s.replace(/ₙ(?!₊|₋)/g, 'ₙ'); par = par || {};
 Object.keys(par).forEach(function (k) { s = s.replace(new RegExp('(^|[^a-zà-ú])' + k + '(?![a-zà-ú′])', 'g'), function (a, p) { return p + '(' + String(par[k]).replace('-', '−') + ')'; }); });
 if (v && v !== 'x') s = s.replace(new RegExp('(^|[^a-zà-ú])' + v + '(?![a-zà-ú])', 'g'), '$1x').replace(new RegExp('(^|[^a-zà-ú])' + v + '(?![a-zà-ú])', 'g'), '$1x');
 var q = AnCalc.formula(s.replace(/\^\{([^}]*)\}/g, '^($1)')); if (q.errore) throw new Error('non si legge «' + s + '»: ' + q.errore); return q.f;
}
function quad(f, a, b, n) { n = n || 2000; var h = (b - a) / n, s = 0, X = [-0.7745966692414834, 0, 0.7745966692414834], W = [5 / 18, 8 / 18, 5 / 18]; for (var i = 0; i < n; i++) for (var k = 0; k < 3; k++) s += W[k] * f(a + h * (i + 0.5 + X[k] / 2)); return s * h; }
function rk(F, y, a, b, n) { n = n || 4000; var h = (b - a) / n, x = a; y = y.slice(); function m(u, k, c) { return u.map(function (z, i) { return z + c * k[i]; }); } for (var i = 0; i < n; i++) { var k1 = F(x, y), k2 = F(x + h / 2, m(y, k1, h / 2)), k3 = F(x + h / 2, m(y, k2, h / 2)), k4 = F(x + h, m(y, k3, h)); y = y.map(function (z, j) { return z + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); x += h; } return y; }
function d1(f, x, h) { h = h || 1e-3; return (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h); }
function d2(f, x, h) { h = h || 2e-3; return (-f(x + 2 * h) + 16 * f(x + h) - 30 * f(x) + 16 * f(x - h) - f(x - 2 * h)) / (12 * h * h); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-6) * Math.max(1, Math.abs(b)); }
/* minimi quadrati: y sta nello spazio generato dalle colonne? */
function dentro(col, y) { var B = []; col.forEach(function (c) { c = c.slice(); B.forEach(function (b) { var p = 0; c.forEach(function (z, i) { p += z * b[i]; }); c = c.map(function (z, i) { return z - p * b[i]; }); }); var n = Math.sqrt(c.reduce(function (a, z) { return a + z * z; }, 0)); if (n > 1e-7) B.push(c.map(function (z) { return z / n; })); }); var r = y.slice(), n0 = Math.sqrt(r.reduce(function (a, z) { return a + z * z; }, 0)); B.forEach(function (b) { var p = 0; r.forEach(function (z, i) { p += z * b[i]; }); r = r.map(function (z, i) { return z - p * b[i]; }); }); return Math.sqrt(r.reduce(function (a, z) { return a + z * z; }, 0)) < 1e-5 * n0; }
function m(e, re) { var r = e.testo.match(re); if (!r) throw new Error('testo non riconosciuto: ' + e.testo); return r; }

/* C[tipo](e) → numero | testo dell'opzione giusta | funzione opzione→vera? | true/false */
function corri(N, C, volte) {
 var A = require('../materie/analisi2/b' + N + '/atlante.js'), J, visti = {};
 require('../js/core/registro.js'); require('../materie/analisi2/materia.js'); require('../materie/analisi2/b' + N + '/dati.js'); J = JSON.stringify(SITO.byMateria.analisi2.blocchi[0]);
 volte = volte || 60;
 A._core.LAB.forEach(function (l) {
  var tutte = l.units.slice(); (l.domande || l.tipi).forEach(function (d) { tutte.push(d[2]); }); Object.keys(l.casi || {}).forEach(function (k) { t('.' + l.id + ': il caso ' + k + ' esiste', J.indexOf('"' + k + '"') >= 0 || J.indexOf(k.replace(/^b\d+-/, '')) >= 0, k); });
  t(l.id + ': unità esistenti', tutte.every(function (u) { return J.indexOf('"' + u + '"') >= 0; }), tutte.filter(function (u) { return J.indexOf('"' + u + '"') < 0; }).join());
  (l.domande || l.tipi).forEach(function (d) {
   var male = '', diversi = {}, i, e; if (visti[d[0]]) t('id ripetuto', false, d[0]); visti[d[0]] = 1;
   if (!C[d[0]]) { t(l.id + '/' + d[0] + ': manca il controllo', false); return; }
   for (i = 0; i < volte && !male; i++) try {
    e = AnBanco.domanda(l, d[0]); diversi[e.testo] = 1;
    if (/undefined|NaN|\[object|\b1\/1(?![\d.,])/.test(e.testo + '|' + e.sol + '|' + (e.opz || []).join('|') + (e.aiuti || []).join('|'))) male = 'scritta rotta: ' + e.testo + ' / ' + e.sol;
    if (e.opz && (e.opz.length < 3 || e.opz.some(function (o, k) { return e.opz.indexOf(o) !== k; }) || !(e.ok >= 0 && e.ok < e.opz.length))) male = 'opzioni: ' + e.opz.join(' ; ');
    if (l.tipi) {
     var s = e.sol.replace(/^[^=]*= /, '').replace(/ \+ c$/, ''); e.soluzione = s;
     if (e.prova(s) !== '') male = 'la soluzione non passa: ' + s + ' → ' + e.prova(s);
     else if (e.prova('(' + s + ')·1,01 + ' + (l.var || 'x').replace(/ₙ/, '') + '/50') === '') male = 'passa una risposta sbagliata: ' + e.testo;
    }
    var r = C[d[0]](e);
    if (typeof r === 'number') { if (!vic(e.atteso, r, 2e-4)) male = 'atteso ' + e.atteso + ', ricalcolato ' + r; }
    else if (typeof r === 'string') { if (e.opz[e.ok] !== r) male = 'giusta «' + e.opz[e.ok] + '», ricalcolata «' + r + '»'; }
    else if (typeof r === 'function') { var v = e.opz.map(r); if (v.some(function (b, k) { return !!b !== (k === e.ok); })) male = 'opzioni vere: ' + e.opz.filter(function (o, k) { return v[k]; }).join(' ; ') + ' invece di ' + e.opz[e.ok]; }
    else if (r !== true) male = 'non torna';
   } catch (x) { male = x.message; }
   t(l.id + '/' + d[0], !male, male ? (e && e.testo) + ' — ' + male : Object.keys(diversi).length + ' testi');
  });
 });
}
/* la derivata della primitiva scritta è la funzione del testo */
function primitiva(e) { var r = m(e, /^Trova una primitiva di (.*?)(?:, per .*)?$/), f = fz(r[1]), F = fz(e.soluzione), n = 0; [0.21, 0.37, 0.52, 0.68, 0.83].forEach(function (x) { if (!vic(d1(F, x), f(x), 1e-6)) throw new Error('derivata in ' + x + ': ' + d1(F, x) + ' e ' + f(x)); n++; }); return n === 5; }
function fine() { console.log('\n' + ok + ' ok, ' + ko + ' falliti'); process.exit(ko ? 1 : 0); }
module.exports = { t: t, num: num, fz: fz, quad: quad, rk: rk, d1: d1, d2: d2, vic: vic, dentro: dentro, m: m, corri: corri, primitiva: primitiva, fine: fine };
