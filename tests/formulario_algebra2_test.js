/* Test del formulario di Algebra lineare, 2° semestre: legami con unità e voci, markup, calcolatrici confrontate con le risposte delle voci
 * e con conti indipendenti (tests/conti_algebra2.js), e le identità scritte nelle formule ricalcolate su numeri a caso. */
global.window = global;
var C = require('./conti_algebra2.js'), fs = require('fs'), path = require('path'), vm = require('vm'), R0 = path.join(__dirname, '..');
fs.readFileSync(path.join(R0, 'index.html'), 'utf8').replace(/src="([^"]+)"/g, function (m, s) { if (/^materie\/(analisi\/(core\/calc|formulario)|algebra2)|registro|js\/formulario/.test(s) && !/atlante|teoria|simulatore|core\/lab/.test(s)) vm.runInThisContext(fs.readFileSync(path.join(R0, s), 'utf8'), s); });
var ok = 0, ko = 0, D = FORMULARI.algebra2;
function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  [' + i + ']' : '')); }
function v(a, b, e) { return Math.abs(a - b) < (e || 1e-7) * Math.max(1, Math.abs(b)); }
var unita = {}, voci = {}, usate = {}; SITO.byMateria.algebra2.blocchi.forEach(function (b) { b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = b.n; }); }); b.voci.forEach(function (w) { voci[w.id] = w; }); });
D.formule.forEach(function (F) {
 usate[F.u] = 1;
 t(F.id + ': unità, voci e testo', unita[F.u] === F.b && F.voci.length && F.voci.every(function (w) { return voci[w]; }) && F.f && /^D'Adderio p\. \d/.test(F.fonte) && F.cond && !/[§$]|undefined/.test([F.f, F.cond, F.nota, F.der].join(' ')), F.voci.filter(function (w) { return !voci[w]; }).join());
 if (F.fn) t(F.id + ': esempio', JSON.stringify(F.fn(F.es.d)).indexOf(F.es.r) >= 0, JSON.stringify(F.fn(F.es.d)));
});
t('ogni blocco pubblicato ha formule', SITO.byMateria.algebra2.blocchi.every(function (b) { return b.sim || b.n === 15 || D.blocchi[b.n]; }));
t('ogni unità ha almeno una formula (simulatore escluso)', Object.keys(unita).every(function (u) { return usate[u] || /^sim-/.test(u); }), Object.keys(unita).filter(function (u) { return !usate[u] && !/^sim-/.test(u); }).join());
t('ogni voce richiama almeno una formula', Object.keys(voci).every(function (w) { return D.formule.some(function (F) { return F.voci.indexOf(w) >= 0; }); }), Object.keys(voci).filter(function (w) { return !D.formule.some(function (F) { return F.voci.indexOf(w) >= 0; }); }).join());
function fn(id) { return D.formule.filter(function (F) { return F.id === id; })[0].fn; }
function ha(id, d) { var s = JSON.stringify(fn(id)(d)); return [].slice.call(arguments, 2).every(function (x) { var c = s.indexOf(x) >= 0; if (!c) console.log('  manca ' + x + ' in ' + s); return c; }); }
function err(id, d) { try { fn(id)(d); return false; } catch (e) { return !/undefined|not a function|of null/.test(e.message); } }
/* sulle voci del sito */
t('blocco 9', ha('de-laplace', { a: '2 4 3; −2 3 0; 0 2 1' }, '"2"') && ha('de-laplace', { a: '[[1, 2, 3, 4], [2, 1, 2, 1], [0, 0, 1, 1], [3, 4, 1, 2]]' }, '"0"', '"no"') && ha('de-laplace', { a: '1 0 2 0; 3 0 1 5; 2 4 7 1; 0 0 3 1' }, '"80"') && ha('de-laplace', { a: '1 2 1 2 1; 0 0 1 1 1; 1 1 0 0 0; 0 0 1 1 2; 1 2 2 1 1' }, '"2"') && err('de-laplace', { a: '1 2; 3' }) && err('de-laplace', { a: '1 2 3; 4 5 6' }) && err('de-laplace', { a: '1 b; 2 3' }) && err('de-area', { P: '1', Q: '1 2', R: '0 0' }));
t('blocco 10', ha('au-due', { a: '2 3; 3 2' }, '5 e −1') && ha('au-due', { a: '4 1; 0 4' }, 'doppio', '"no"') && ha('au-due', { a: '0 −1; 1 0' }, 'complessi') && ha('au-molteplicita', { a: '−3 1 −1; −7 5 −1; −6 6 −2', l: '−2' }, '"1"', '(1, 1, 0)') && ha('au-molteplicita', { a: '1 2 3; 0 2 3; 0 0 3', l: '3' }, '(9, 6, 2)') && ha('au-molteplicita', { a: '1 2; 3 4', l: '1' }, '"no"') && err('au-potenze', { a: '1 2; 3 4', n: '−1' }));
t('blocco 11', ha('ps-proiezione', { x: '2 −1 5 1 3', y: '4 0 1 −1 2' }, '9/11') && err('ps-proiezione', { x: '1 2', y: '0 0' }) && err('ps-proiezione', { x: '1 2', y: '1 2 3' }) && err('ps-gram', { f: '1 2; 2 4' }) && ha('ps-piano', { v: '2 3 4', n: '2 −1 2' }, '"3"') && ha('ps-minimi', { x: '0 1 2', y: '3 1 2' }, '5/2') && err('ps-minimi', { x: '1 1', y: '2 3' }));
t('blocco 12', ha('is-piano', { a: '0 1; −1 0' }, 'rotazione', '−90') && ha('is-piano', { a: '1 1; 0 1' }, 'no:') && ha('is-spazio', { a: '−6/7 3/7 −2/7; 2/7 6/7 3/7; 3/7 2/7 −6/7' }, '"rotazione"', '(1, 5, 1)') && ha('is-spazio', { a: '−1 0 0; 0 1 0; 0 0 1' }, 'riflessione rispetto', '(1, 0, 0)') && ha('is-spazio', { a: '−1 0 0; 0 1 0; 0 0 −1' }, 'rotazione', '180°', '(0, 1, 0)') && ha('is-spazio', { a: '1 0 0; 0 √3/2 1/2; 0 1/2 −√3/2' }, 'riflessione rispetto') && ha('is-spazio', { a: '−1 0 0; 0 −1 0; 0 0 −1' }, 'origine') && ha('is-piano-affine', { n: '1 −2 2', c: '0', v: '9 0 0' }, '(7, 4, −4)') && ha('is-piano-affine', { n: '1 1 1', c: '1', v: '0 0 0' }, '[[1/3, −2/3, −2/3]') && err('is-centro', { g: '360', b: '1 1' }));
t('blocco 13', ha('fq-segnatura', { g: '1 5; 5 1' }, '(0, 1, 1)', 'indefinita') && ha('fq-segnatura', { g: '1 1 1; 1 1 1; 1 1 1' }, '(2, 1, 0)', 'semidefinita positiva') && ha('fq-segnatura', { g: '17 6; 6 8' }, '"definita positiva"') && ha('fq-segnatura', { g: '−1 3 1; 3 −1 1; 1 1 1' }, 'indefinita') && ha('fq-segnatura', { g: '2 0 0 1; 0 2 1 0; 0 1 2 0; 1 0 0 2' }, '3 ; 3 ; 1 ; 1') && err('fq-segnatura', { g: '1 2; 3 4' }) && err('fq-base', { g: '1 0; 0 1', b: '1 2; 2 4' }));
t('blocco 14: coniche', ha('co-tipo', { k: '1 4 4 1 0 0' }, 'parabola') && ha('co-tipo', { k: '1 0 −4 2 8 −3' }, 'due rette incidenti') && ha('co-tipo', { k: '1 0 2 −2 0 4' }, 'insieme vuoto') && ha('co-tipo', { k: '1 2 1 1 1 0' }, 'due rette parallele') && ha('co-tipo', { k: '1 2 1 0 0 0' }, 'retta doppia') && ha('co-tipo', { k: '1 0 1 0 0 1' }, 'insieme vuoto') && ha('co-tipo', { k: '1 0 0 0 0 1' }, 'insieme vuoto') && ha('co-tipo', { k: '−1 0 −4 0 0 4' }, 'ellisse') && ha('co-tipo', { k: '1 1 1 −3 0 0' }, '(2, −1)') && ha('co-tipo', { k: '3 2 3 0 0 −8' }, '√2 e 2') && err('co-tipo', { k: '0 0 0 1 1 1' }) && ha('co-cinque', { p: '1 0; 1 1; 2 1; 3 0; 3 3' }, 'x²') && err('co-cinque', { p: '0 0; 1 0; 2 0; 3 0; 1 1' }));
t('blocco 14: quadriche', ha('qu-tipi', { q: '1 0 0; 0 1 0; 0 0 −2', p: '0 0 0', c: '−4' }, 'una falda') && ha('qu-tipi', { q: '36 0 0; 0 −9 0; 0 0 −4', p: '−72 36 24', c: '−72' }, 'due falde', '(1, 2, 3)') && ha('qu-tipi', { q: '1 0 0; 0 −1 0; 0 0 −1', p: '0 0 0', c: '0' }, 'cono') && ha('qu-tipi', { q: '4 0 0; 0 −1 0; 0 0 0', p: '0 0 −1', c: '0' }, 'paraboloide iperbolico', 'nessuno') && ha('qu-tipi', { q: '1 0 0; 0 1 0; 0 0 0', p: '0 0 −1', c: '0' }, 'paraboloide ellittico') && ha('qu-tipi', { q: '1 2 1; 2 4 2; 1 2 −1', p: '2 4 −2', c: '0' }, 'cilindro', 'più di uno') && ha('qu-tipi', { q: '5 1 −1; 1 5 1; −1 1 5', p: '10 2 −2', c: '4' }, 'ellissoide', '6 ; 6 ; 3'));
/* su numeri a caso, contro i conti indipendenti */
function caso(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function M(n, m) { return Array.from({ length: n }, function () { return Array.from({ length: m || n }, function () { return caso(-4, 4); }); }); }
function s(a) { return a.map(function (r) { return r.join(' '); }).join('; '); }
function val(x) { return C.num(x); }
var A = D._A, buoni = 0, N = 300;
for (var z = 0; z < N; z++) {
 var n = caso(2, 4), a = M(n), S = a.map(function (r, i) { return r.map(function (_, j) { return a[Math.min(i, j)][Math.max(i, j)]; }); }), g = A.gauss(a), L = A.simm(S), l = caso(-4, 4), b = M(n);
 var c1 = v(g.det, C.det(a), 1e-6) && g.rango === C.rango(a) && g.nucleo.length === n - g.rango && g.nucleo.every(function (w) { return C.mv(a, w).every(function (x) { return Math.abs(x) < 1e-7; }); });
 var c2 = v(L.reduce(function (p, q) { return p + q; }, 0), S.reduce(function (p, r, i) { return p + r[i]; }, 0), 1e-7) && L.every(function (x) { return Math.abs(C.det(A.meno(S, x))) < 1e-5 * Math.pow(20, n); });
 var c3 = v(C.det(C.mul(a, b)), C.det(a) * C.det(b), 1e-9) && v(C.det(C.mul(C.mul(C.tr(b), S), b)), Math.pow(C.det(b), 2) * C.det(S), 1e-9) && v(C.det(a.map(function (r) { return A.per(l, r); })), Math.pow(l, n) * C.det(a), 1e-9);
 if (c1 && c2 && c3) buoni++; else console.log(' caso', JSON.stringify(a), l, c1, c2, c3);
}
t('determinante, nucleo, autovalori, Binet, cambio di base', buoni === N, buoni + '/' + N);
for (z = 0, buoni = 0; z < N; z++) { // proiezione, riflessione, minimi quadrati: distanza davvero minima
 var x = M(1, 3)[0], y = M(1, 3)[0]; if (!C.dot(y, y)) { buoni++; continue; }
 var R = fn('ps-piano')({ v: x.join(' '), n: y.join(' ') }), w = C.vett(R[0][2])[0]; if (!w) { buoni++; continue; }
 var u = C.piu(x, w, -1), di = Math.sqrt(C.dot(u, u)); buoni += Math.abs(C.dot(w, y)) < 1e-3 && [[1, 0, 0], [0, 1, 0], [0, 0, 1]].every(function (e) { var q = C.piu(e, y, -C.dot(e, y) / C.dot(y, y)), k = C.piu(x, C.piu(w, q, 0.1), -1); return Math.sqrt(C.dot(k, k)) >= di - 1e-3; }) ? 1 : 0;
}
t('proiezione su un piano: il punto è il più vicino', buoni === N, buoni + '/' + N);
for (z = 0, buoni = 0; z < N; z++) { // rotazioni e riflessioni dello spazio costruite con due specchi
 var n1 = M(1, 3)[0], n2 = M(1, 3)[0]; if (C.rango([n1, n2]) < 2) { buoni++; continue; }
 function sp(n) { var q = C.dot(n, n); return C.id(3).map(function (r, i) { return r.map(function (x, j) { return x - 2 * n[i] * n[j] / q; }); }); }
 var ro = C.mul(sp(n2), sp(n1)), r = fn('is-spazio')({ a: s(ro.map(function (q) { return q.map(function (x) { return x.toFixed(14); }); })) }), co = C.dot(n1, n2) / Math.sqrt(C.dot(n1, n1) * C.dot(n2, n2)), an = 2 * Math.acos(Math.min(1, Math.abs(co))) * 180 / Math.PI;
 var ax = C.vett(r[1][2])[0]; buoni += r[0][2] === 'rotazione' && Math.abs(val(String(r[3][2]).replace('°', '')) - an) < 0.02 && ax && Math.abs(C.dot(ax, n1)) < 1e-6 && Math.abs(C.dot(ax, n2)) < 1e-6 ? 1 : (console.log(JSON.stringify(r), n1, n2, an), 0);
}
t('due specchi danno una rotazione di angolo doppio, con l\'asse giusto', buoni === N, buoni + '/' + N);
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
