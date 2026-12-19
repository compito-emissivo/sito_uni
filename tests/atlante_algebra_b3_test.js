/* Test dei laboratori del Blocco 3 di Algebra (materie/algebra/b3/atlante.js): generatori di domande e correzione delle
 * risposte scritte. Ogni risposta generata è controllata con una verifica diretta (il punto sta sulla retta, il residuo è
 * ortogonale, la distanza coincide con la formula in virgola mobile, ...); la correzione accetta le forme equivalenti
 * e rifiuta quelle sbagliate. */
var C = require('../materie/algebra/core/esatto.js');
global.AlgCore = C;
var A = require('../materie/algebra/b3/atlante.js')._core, V = C.V, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function fl(v) { return v.map(C.toNum); }
function fdot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
var N = 250;

/* --- correzione delle risposte --- */
t('numero: "−3/4" = −3/4, "-0.75" = −3/4, "3/4" no', A.verificaNumero('−3/4', C.q(-3, 4)).ok && A.verificaNumero('-0.75', C.q(-3, 4)).ok && !A.verificaNumero('3/4', C.q(-3, 4)).ok);
t('numero: testo non valido → messaggio, non errore', A.verificaNumero('boh', C.ONE).msg && !A.verificaNumero('boh', C.ONE).ok);
var R = C.vscale('5/9', V([2, 2, 1]));
t('vettore: "5/9(2,2,1)", "(10/9, 10/9, 5/9)", "10/9 10/9 5/9" accettati', ['5/9(2,2,1)', '(10/9, 10/9, 5/9)', '10/9 10/9 5/9'].every(function (s) { return A.verificaVettore(s, R).ok; }));
t('vettore: "5/3(2,2,1)" e "(10/9,10/9)" rifiutati (il secondo con messaggio)', !A.verificaVettore('5/3(2,2,1)', R).ok && A.verificaVettore('(10/9,10/9)', R).msg);
t('radicale: 20/√29 = 20√29/29 = √(400/29); 20/29 no; −√2 ≠ √2', A.verificaRadicale('20/√29', C.q(400, 29)).ok && A.verificaRadicale('20√29/29', C.q(400, 29)).ok && A.verificaRadicale('√(400/29)', C.q(400, 29)).ok && !A.verificaRadicale('20/29', C.q(400, 29)).ok && !A.verificaRadicale('-√2', C.q(2)).ok);
t('radicale: distanza 0 si scrive "0"', A.verificaRadicale('0', C.ZERO).ok);
var pl = C.piano([2, -1, 3], 4);
t('piano: "4x − 2y + 6z = 8", "-2x + y - 3z + 4 = 0" accettati; "2x − y + 3z = 5" no', A.verificaPiano('4x − 2y + 6z = 8', pl).ok && A.verificaPiano('-2x + y - 3z + 4 = 0', pl).ok && !A.verificaPiano('2x − y + 3z = 5', pl).ok);
var D = C.rettaPerPunti([7, 4, 6], [1, 2, 3]);
t('retta: cartesiane x − 3y = −5, x − 2z = −5 (scheda 3, es. 3c) e una combinazione equivalente accettate', A.verificaRettaCart('x − 3y = −5', 'x − 2z = −5', D).ok && A.verificaRettaCart('2x − 6y = −10', '3y − 2z = 0', D).ok);
t('retta: due piani uguali → messaggio; piani che non contengono la retta → no', A.verificaRettaCart('x − 3y = −5', '2x − 6y = −10', D).msg && !A.verificaRettaCart('x − 3y = 5', 'x − 2z = 5', D).ok);

/* --- generatori dei vettori --- */
(function () {
 var bad = [], viste = {};
 ['segno', 'scal', 'ang', 'proj', 'cross', 'area'].forEach(function (tp) {
  for (var i = 0; i < N; i++) {
   var e = A.genVettori(tp), u = e.u, v = e.v, fu = fl(u), fv0 = fl(v);
   if (!e.tool || !e.testo) bad.push(tp + ' senza tool/testo');
   if (tp === 'segno') { var sd = Math.sign(fdot(fu, fv0)); if (e.ok !== (sd > 0 ? 0 : sd === 0 ? 1 : 2)) bad.push('segno'); }
   if (tp === 'scal' && C.toNum(e.att) !== fdot(fu, fv0)) bad.push('scal');
   if (tp === 'ang') { var deg = Math.acos(Math.max(-1, Math.min(1, fdot(fu, fv0) / Math.sqrt(fdot(fu, fu) * fdot(fv0, fv0))))) * 180 / Math.PI; if (e.ok < 0 || Math.abs(parseInt(e.opz[e.ok], 10) - deg) > 1e-6) bad.push('ang ' + deg); viste[e.opz[e.ok]] = 1; }
   if (tp === 'proj') { var p = e.att; if (!C.proporzionali(p, v) || !C.isZ(C.dot(C.vsub(u, p), v))) bad.push('proj'); }
   if (tp === 'cross') { var x = e.att; if (!C.isZ(C.dot(x, u)) || !C.isZ(C.dot(x, v)) || C.isNull(x)) bad.push('cross'); }
   if (tp === 'area') { var cr = [fu[1] * fv0[2] - fu[2] * fv0[1], fu[2] * fv0[0] - fu[0] * fv0[2], fu[0] * fv0[1] - fu[1] * fv0[0]]; if (Math.abs(C.toNum(e.att) - fdot(cr, cr)) > 1e-9 || C.isZ(e.att)) bad.push('area'); }
  }
 });
 t(N + ' domande per tipo sui vettori: risposte verificate in modo indipendente', bad.length === 0, bad.slice(0, 4).join(','));
 t('angoli notevoli generati: almeno 5 diversi', Object.keys(viste).length >= 5, Object.keys(viste).join(' '));
})();

/* --- generatori di rette e piani --- */
(function () {
 var bad = [], casi = {};
 ['pos2r', 'rp', 'projr', 'projp', 'distp', 'piano3', 'cart', 'angpp'].forEach(function (tp) {
  for (var i = 0; i < N; i++) {
   var e = A.genRette(tp);
   if (tp === 'pos2r') { // classificazione indipendente: proporzionalità e prodotto misto
    var r1 = e.A.r, r2 = e.B.r, prop = C.proporzionali(r1.v, r2.v), w = C.vsub(r2.P, r1.P), mix = C.dot(w, C.cross(r1.v, r2.v));
    var atteso = prop ? (C.proporzionali(w, r1.v) ? 'coincidenti' : 'parallele') : (C.isZ(mix) ? 'incidenti' : 'sghembe');
    if (e.opz[e.ok] !== atteso) bad.push('pos2r ' + atteso); casi[atteso] = 1;
   }
   if (tp === 'rp') {
    var r = e.A.r, p = e.B.p, nv = C.dot(p.n, r.v), at = !C.isZ(nv) ? 0 : C.suPiano(r.P, p) ? 2 : 1;
    if (e.ok !== at) bad.push('rp tipo');
    if (at === 0 && !(C.suPiano(e.att, p) && C.suRetta(e.att, r))) bad.push('rp punto');
    casi['rp' + at] = 1;
   }
   if (tp === 'projr') { var H = e.att; if (!C.suRetta(H, e.A.r) || !C.isZ(C.dot(C.vsub(e.P, H), e.A.r.v))) bad.push('projr'); }
   if (tp === 'projp') { var K = e.att; if (!C.suPiano(K, e.B.p) || !C.proporzionali(C.vsub(e.P, K), e.B.p.n)) bad.push('projp'); }
   if (tp === 'distp') { var n = fl(e.B.p.n), P = fl(e.P), dd = Math.abs(fdot(n, P) - C.toNum(e.B.p.d)) / Math.sqrt(fdot(n, n)); if (Math.abs(Math.sqrt(C.toNum(e.att)) - dd) > 1e-9 || C.isZ(e.att)) bad.push('distp'); }
   if (tp === 'piano3') { if (!e.punti.every(function (X) { return C.suPiano(X, e.att); })) bad.push('piano3'); if (!A.verificaPiano(C.strPiano(e.att).replace(/−/g, '-'), e.att).ok) bad.push('piano3 rilettura'); }
   if (tp === 'cart') { var car = C.cartesianeRetta(e.att); if (!A.verificaRettaCart(C.strPiano(car[0]), C.strPiano(car[1]), e.att).ok || !e.punti.every(function (X) { return C.suRetta(X, e.att); })) bad.push('cart'); }
   if (tp === 'angpp') { var n1 = fl(e.A.p.n), n2 = fl(e.B.p.n), deg = Math.acos(Math.min(1, Math.abs(fdot(n1, n2)) / Math.sqrt(fdot(n1, n1) * fdot(n2, n2)))) * 180 / Math.PI; if (e.ok < 0 || Math.abs(parseInt(e.opz[e.ok], 10) - deg) > 1e-6) bad.push('angpp ' + deg); }
  }
 });
 t(N + ' domande per tipo su rette e piani: risposte verificate in modo indipendente', bad.length === 0, bad.slice(0, 4).join(','));
 t('posizioni di due rette: escono tutti e quattro i casi', ['incidenti', 'parallele', 'sghembe', 'coincidenti'].every(function (k) { return casi[k]; }), Object.keys(casi).join(' '));
 t('retta e piano: escono incidente, parallela, contenuta', casi.rp0 && casi.rp1 && casi.rp2);
})();

/* --- costruzione degli oggetti dal pannello --- */
(function () {
 var c = A.costruisci('rc', ['x − y = 0', 'x − 2z = 0']);
 t('pannello: retta x = y = 2z (compitino) ha direttore ∝ (2,2,1)', c.k === 'retta' && C.proporzionali(c.r.v, V([2, 2, 1])));
 t('pannello: errori leggibili (direttore nullo, punti allineati, piani paralleli)', /nullo/.test(A.costruisci('rpd', ['(1,2,3)', '(0,0,0)']).err) && /allineati/.test(A.costruisci('p3', ['(0,0,0)', '(1,1,1)', '(2,2,2)']).err) && /paralleli/.test(A.costruisci('rc', ['x = 1', 'x = 2']).err));
 var rel = A.relazione(A.costruisci('rpp', ['(0,0,0)', '(2,2,1)']), { k: 'retta', r: C.retta([2, 0, 1], [0, 1, 0]) });
 t('pannello: relazione tra due rette produce righe di testo', rel.righe.length > 0 && /posizione/.test(rel.righe[0][0]));
 var ex = A.MODI.every(function (m) { var o = A.costruisci(m[0], m[3]); return o && !o.err; });
 t('pannello: tutti gli esempi iniziali dei sei modi sono validi', ex);
 var d = A.descrRetta(C.retta([1, 0, 2], [2, 1, -1]));
 t('pannello: parametriche di (1,0,2) + t(2,1,−1)', d.par === 'x = 1 + 2t, y = t, z = 2 − t', d.par);
})();

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
