/* Attrezzi comuni ai test dei laboratori di Algebra lineare, 2° semestre (blocchi 9-14).
 * Ogni tipo di domanda viene estratto molte volte; la risposta si ricalcola rileggendo il TESTO, con conti scritti qui
 * (determinanti con le permutazioni, autovalori controllati sul polinomio, distanze minime cercate a passi) e non con
 * le funzioni del laboratorio. Un tipo senza controllo fa fallire il test. */
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js');
global.AnGraf = require('../materie/analisi/core/grafico.js'); global.AnBanco = require('../materie/analisi/core/banco.js'); global.AlgLab2 = require('../materie/algebra2/core/lab.js');
var ok = 0, ko = 0;
function t(n, c, i) { c ? ok++ : ko++; if (!c || !/^\./.test(n)) console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined && i !== '' ? '  [' + i + ']' : '')); }
function num(s) { s = String(s).trim().replace(/−/g, '-').replace(',', '.'); var q = s.split('/'); return q.length === 2 ? +q[0] / +q[1] : +s; }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-6) * Math.max(1, Math.abs(b)); }
function m(e, re) { var r = (e.testo || e).match(re); if (!r) throw new Error('testo non riconosciuto: ' + (e.testo || e)); return r; }
/* tutti i vettori "(1, −2, 1/3)" e tutte le matrici "[[1, 2], [3, 4]]" (anche con (1/7)· davanti) di un testo */
function vett(s) { return (String(s).match(/\([−\d\/., ]+\)/g) || []).filter(function (x) { return x.indexOf(', ') > 0; }).map(function (x) { return x.slice(1, -1).split(', ').map(num); }); }
function matr(s) { var o = [], r, re = /(?:\(1\/(√?)(\d+)\)·)?\[(\[[^\]]*\](?:, \[[^\]]*\])*)\]/g; while ((r = re.exec(s))) { var d = r[2] ? (r[1] ? Math.sqrt(+r[2]) : +r[2]) : 1; o.push(r[3].slice(1, -1).split('], [').map(function (w) { return w.split(', ').map(function (x) { return num(x) / d; }); })); } return o; }
/* forma lineare o quadratica: coefficiente di ciascun nome ('' = termine noto) */
function coef(s, nomi) { var o = nomi.map(function () { return 0; }); s = s.replace(/\s/g, '').replace(/−/g, '-'); if (!s || s === '0') return o; (s.match(/[+-]?[^+-]+/g) || []).forEach(function (z) { var r = z.match(/^([+-]?)([\d\/,]*)(.*)$/), k = nomi.indexOf(r[3]); if (k < 0) throw new Error('termine «' + z + '» in ' + s); o[k] += (r[1] === '-' ? -1 : 1) * (r[2] ? num(r[2]) : 1); }); return o; }
function dot(a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); }
function mv(M, v) { return M.map(function (r) { return dot(r, v); }); }
function mul(P, Q) { return P.map(function (r) { return Q[0].map(function (_, j) { return r.reduce(function (s, x, k) { return s + x * Q[k][j]; }, 0); }); }); }
function tr(M) { return M[0].map(function (_, j) { return M.map(function (r) { return r[j]; }); }); }
function piu(a, b, k) { return a.map(function (x, i) { return Array.isArray(x) ? piu(x, b[i], k) : x + (k === undefined ? 1 : k) * b[i]; }); }
function id(n) { return Array.from({ length: n }, function (_, i) { return Array.from({ length: n }, function (_, j) { return i === j ? 1 : 0; }); }); }
/* determinante come somma sulle permutazioni */
function det(M) { var n = M.length, s = 0; (function giro(i, usati, segno, p) { if (i === n) { s += segno * p; return; } for (var j = 0; j < n; j++) { if (usati.indexOf(j) >= 0) continue; var inv = usati.filter(function (u) { return u > j; }).length; giro(i + 1, usati.concat([j]), inv % 2 ? -segno : segno, p * M[i][j]); } })(0, [], 1, 1); return s; }
/* sistema con eliminazione: rango, e soluzione se è unica */
function rango(M) { M = M.map(function (r) { return r.slice(); }); var r = 0; for (var j = 0; j < M[0].length && r < M.length; j++) { var p = r; for (var i = r; i < M.length; i++) if (Math.abs(M[i][j]) > Math.abs(M[p][j])) p = i; if (Math.abs(M[p][j]) < 1e-9) continue; var z = M[p]; M[p] = M[r]; M[r] = z; for (i = 0; i < M.length; i++) if (i !== r) M[i] = piu(M[i], M[r], -M[i][j] / M[r][j]); r++; } return r; }
function risolvi(M, b) { var d = det(M); return M.map(function (_, j) { return det(M.map(function (r, i) { return r.map(function (x, k) { return k === j ? b[i] : x; }); })) / d; }); }
function ug(a, b, e) { return a.length === b.length && a.every(function (x, i) { return Array.isArray(x) ? ug(x, b[i], e) : Math.abs(x - b[i]) < (e || 1e-9); }); }
/* zero di una funzione affine */
function zeroAff(f) { var a = f(0), b = f(1); return a / (a - b); }
/* complesso "2 − 3i" o "(1/√2)·…" letto come [re, im] */
function comp(s) { s = s.replace(/\s/g, '').replace(/−/g, '-'); var o = [0, 0]; (s.match(/[+-]?[^+-]+/g) || []).forEach(function (z) { if (/i$/.test(z)) { z = z.slice(0, -1); o[1] += z === '' || z === '+' ? 1 : z === '-' ? -1 : +z; } else o[0] += +z; }); return o; }
function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
function matC(s) { var r = s.match(/^(?:\(1\/(√?)(\d+)\)·)?\[\[(.*)\]\]$/), d = r[2] ? (r[1] ? Math.sqrt(+r[2]) : +r[2]) : 1; return r[3].split('], [').map(function (w) { return w.split(', ').map(function (x) { return comp(x).map(function (y) { return y / d; }); }); }); }

/* C[tipo](e) → numero | testo dell'opzione giusta | funzione opzione→vera? | true/false */
function corri(N, C, volte) {
 var A = require('../materie/algebra2/b' + N + '/atlante.js'), J, visti = {};
 require('../js/core/registro.js'); require('../materie/algebra2/materia.js'); require('../materie/algebra2/b' + N + '/dati.js'); J = JSON.stringify(SITO.byMateria.algebra2.blocchi[0]);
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
function fine() { console.log('\n' + ok + ' ok, ' + ko + ' falliti'); process.exit(ko ? 1 : 0); }
module.exports = { t: t, num: num, vic: vic, m: m, vett: vett, matr: matr, coef: coef, dot: dot, mv: mv, mul: mul, tr: tr, piu: piu, id: id, det: det, rango: rango, risolvi: risolvi, ug: ug, zeroAff: zeroAff, comp: comp, cmul: cmul, matC: matC, corri: corri, fine: fine };
