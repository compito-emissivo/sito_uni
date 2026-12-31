/* Attrezzi dei test di Analisi II (non è un test). Tutto è calcolato qui da zero, senza le funzioni del sito.
 *  fz('x² − 2xy', ['x', 'y']) → funzione; quad, quad2 (f, a, b, giù, su), quad3, lin(P, f, a, b), lav(P, F, a, b), der, lung
 *  dati(n): controlli di forma del blocco e X.vale('pezzo del testo', numero) sulla risposta giusta; corri(n, C): domande dei laboratori, come conti_analisi2.js;
 *  formule(n): legami ed esempi del formulario */
'use strict';
var K = require('./conti_analisi2.js'), T = require('./teoria_comune.js'), M = Math, ok = 0, ko = 0, X = {};
function t(n, c, i) { c ? ok++ : ko++; if (!c || n[0] !== '.') console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined && i !== '' ? '  [' + i + ']' : '')); }
function js(s) {
 var U = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
 s = s.replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2').replace(/\^\{([^}]*)\}/g, '**($1)').replace(/[⁰¹²³⁴-⁹]+/g, function (z) { return '**' + z.split('').map(function (c) { return U[c]; }).join(''); }).replace(/·/g, '*');
 s = s.replace(/√\(/g, 'R(').replace(/√(\d+|[a-z])/g, 'R($1)').replace(/arctg/g, 'A').replace(/arcsen/g, 'J').replace(/senh/g, 'H').replace(/cosh/g, 'I').replace(/sen/g, 'S').replace(/cos/g, 'C').replace(/log/g, 'L').replace(/tg/g, 'T').replace(/π/g, 'P').replace(/\be\b/g, 'E').replace(/θ/g, 'q').replace(/ρ/g, 'r').replace(/φ/g, 'f');
 s = s.replace(/([SCLATHIJ]) ?\(/g, '$1(').replace(/([SCLATHIJ]) (\d*[a-zP](?:\*\*\d+)?)/g, '$1($2)');
 var p; do { p = s; s = s.replace(/([\da-zPE)])\s*(?=[a-zPERSCLATHIJ(])(?<![SCLATHIJR]\()/g, function (m, a, i, w) { return a + '*'; }); } while (p !== s && p.length > 3000);
 return s.replace(/(\d)\*\*(\d+)(?=[a-z(])/g, '$1**$2*').replace(/(^|[(+*/,-]\s*)-([\w.]+)\*\*/g, '$1-1*$2**');
}
function fz(s, v) { var N = { 'θ': 'q', 'ρ': 'r', 'φ': 'f' }; v = (v || []).map(function (z) { return N[z] || z; }); var j = js(String(s)); if (/[^\d\s.+\-*/()a-zPERSCLATHIJ,]/.test(j)) throw new Error('non leggo ' + s + ' → ' + j); var F; try { F = Function.apply(null, ['P', 'E', 'R', 'S', 'C', 'L', 'A', 'T', 'H', 'I', 'J'].concat(v, ['"use strict";return ' + j])); } catch (e) { throw new Error('non leggo ' + s + ' → ' + j); } return F.bind(null, M.PI, M.E, M.sqrt, M.sin, M.cos, M.log, M.atan, M.tan, M.sinh, M.cosh, M.asin); }
var GX = [-0.9061798459386640, -0.5384693101056831, 0, 0.5384693101056831, 0.9061798459386640], GW = [0.2369268850561891, 0.4786286704993665, 0.5688888888888889, 0.4786286704993665, 0.2369268850561891];
function quad(f, a, b, n) { n = n || 200; var h = (b - a) / n, s = 0, i, k; for (i = 0; i < n; i++) for (k = 0; k < 5; k++) s += GW[k] * f(a + h * (i + 0.5 + GX[k] / 2)); return s * h / 2; }
function cost(x) { return typeof x === 'function' ? x : function () { return x; }; }
function quad2(f, a, b, g, s, n) { g = cost(g); s = cost(s); return quad(function (x) { return quad(function (y) { return f(x, y); }, g(x), s(x), n || 40); }, a, b, n || 40); }
function quad3(f, a, b, g, s, p, q, n) { p = cost(p); q = cost(q); return quad2(function (x, y) { return quad(function (z) { return f(x, y, z); }, p(x, y), q(x, y), n || 12); }, a, b, g, s, n || 12); }
function vel(P, u) { var e = 1e-4, a = P(u + e), b = P(u - e), c = P(u + 2 * e), d = P(u - 2 * e); return a.map(function (_, i) { return (8 * (a[i] - b[i]) - c[i] + d[i]) / 12 / e; }); }
function nor(v) { return M.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); }
function dot(a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); }
function lin(P, f, a, b, n) { return quad(function (u) { return f.apply(null, P(u)) * nor(vel(P, u)); }, a, b, n); }
function lav(P, F, a, b, n) { return quad(function (u) { return dot(F.apply(null, P(u)), vel(P, u)); }, a, b, n); }
function der(f, i, P) { return vel(function (u) { var q = P.slice(); q[i] = u; return [f.apply(null, q)]; }, P[i])[0]; }
function vic(a, b, e) { return M.abs(a - b) <= (e || 1e-6) * M.max(1, M.abs(b)); }
function fine() { console.log('\n' + ok + ' ok, ' + ko + ' falliti'); process.exit(ko ? 1 : 0); }
function dati(n) {
 T.carica(); var S = globalThis.SITO, b = S.byMateria.analisi_ii.blocchi.filter(function (z) { return z.n === n; })[0], Q = b.quesiti, U = [], visti = {}, err = S.controlla(), D = globalThis.FORMULARI.analisi_ii.formule.filter(function (F) { return F.b === n; }), voci = {};
 globalThis.TEORIA || require('../js/core/teoria.js'); require('../materie/analisi_ii/b' + n + '/risposte.js'); b.dispense.forEach(function (d) { d.unita.forEach(function (u) { U.push(u.id); }); }); b.voci.forEach(function (v) { voci[v.id] = v; });
 t('registro coerente', !err.length, err.join(' | '));
 t('ogni unità ha recupero attivo e almeno altre due voci', U.every(function (u) { var v = b.voci.filter(function (x) { return x.u === u; }); return v.some(function (x) { return x.typ === 'ra'; }) && v.length > 2; }), U.filter(function (u) { return b.voci.filter(function (x) { return x.u === u; }).length < 3; }).join());
 t('voci, testi e risposte si corrispondono', b.voci.every(function (v) { return Q[v.id] ? Q[v.id].f && !b.testi[v.id] : b.testi[v.id] && b.risposte[v.id]; }) && Object.keys(b.risposte).every(function (i) { return b.testi[i]; }), b.voci.filter(function (v) { return !Q[v.id] && !b.risposte[v.id]; }).map(function (v) { return v.id; }).join());
 t('quattro opzioni diverse', Object.keys(Q).every(function (i) { var o = Q[i].o; return o.length === 4 && new Set(o.map(function (x) { return x.slice(3); })).size === 4 && !/undefined/.test(o.join()); }));
 var N = [0, 0, 0, 0], tot = 0, lunga = 0; Object.keys(Q).forEach(function (i) { var L = Q[i].o.map(function (x) { return x.length; }), q = L[Q[i].a]; N[Q[i].a]++; tot++; if (L.every(function (x, k) { return k === Q[i].a || x < q - 6; })) lunga++; });
 t('risposte distribuite sulle quattro lettere', N.every(function (x) { return x >= tot * 0.12 && x <= tot * 0.45; }), N.join()); t('la giusta non si riconosce dalla lunghezza', lunga <= tot * 0.25, lunga + ' su ' + tot);
 t('testi puliti', !/undefined|NaN|\d-\d|\*\*| - /.test(JSON.stringify([Q, b.testi, b.risposte].map(Object.values))));
 function trova(p) { var R = Object.keys(Q).filter(function (i) { return Q[i].t.indexOf(p) >= 0; }); if (R.length !== 1) { t('una sola voce con «' + p + '»', false, R.join()); return null; } visti[R[0]] = 1; return Q[R[0]]; }
 X.dice = function (p, giusta, prova) { var q = trova(p); if (q) t('.' + p, q.o[q.a].slice(3) === giusta && prova !== false, q.o[q.a]); };
 X.vale = function (p, x, tol) { var q = trova(p); if (!q) return; var v = q.o.map(function (o) { var m = o.slice(3).split(' = ').pop(); try { return fz(m)(); } catch (e) { return NaN; } }); t('.' + p, vic(v[q.a], x, tol || 1e-5) && v.every(function (z, k) { return k === q.a || !vic(z, x, 1e-4); }), q.o[q.a] + ' ricalcolato ' + x); };
 X.tutte = function () { var m = Object.keys(Q).filter(function (i) { return !visti[i]; }); t('ogni risposta ricalcolata (' + Object.keys(visti).length + ')', !m.length, m.join()); };
 D.forEach(function (F) { t('.formula ' + F.id, U.indexOf(F.u) >= 0 && F.voci.every(function (w) { return voci[w]; }) && F.cond && !/[§$]|undefined/.test([F.f, F.cond, F.nota, F.der].join(' ')), F.voci.filter(function (w) { return !voci[w]; }).join()); if (F.fn) { var r; try { r = JSON.stringify(F.fn(F.es.d)); } catch (e) { r = e.message; } t('.esempio di ' + F.id, r.indexOf(F.es.r) >= 0, r); } });
 t('ogni unità ha una formula', U.every(function (u) { return D.some(function (F) { return F.u === u; }) || /^sim/.test(u) || X.senza && X.senza.indexOf(u) >= 0; }), U.filter(function (u) { return !D.some(function (F) { return F.u === u; }); }).join());
 X.b = b; X.fn = function (id, d) { return D.filter(function (F) { return F.id === id; })[0].fn(d); }; return X;
}
/* teoria: ogni unità completa, più i conti scritti per esteso */
function teoria(n) {
 T.carica(); var S = globalThis.SITO, b = S.byMateria.analisi_ii.blocchi.filter(function (z) { return z.n === n; })[0], fs = require('fs'), path = require('path'), d = path.join(__dirname, '../materie/analisi_ii'); require('../js/core/teoria.js'); require('../materie/analisi_ii/core/disegni.js');
 fs.readdirSync(d + '/b' + n).filter(function (f) { return /^teoria/.test(f); }).forEach(function (f) { require(d + '/b' + n + '/' + f); }); var P = T.prova('analisi_ii', 'b' + n), C = { provati: 0, male: [] };
 b.dispense.forEach(function (q) { P.t('filo ' + q.id, b.teoria[q.id] && b.teoria[q.id].filo); q.unita.forEach(function (u) {
  var z = b.teoria[u.id]; if (!z) return P.t('manca ' + u.id, false); var k = z.pezzi.map(function (p) { return p[0]; }), h = globalThis.TEORIA.html(z.pezzi, ''), w = globalThis.TEORIA.parole(z.pezzi).split(' ').length, c = T.conti(h);
  P.t(u.id + ' completa (' + w + ' parole)', ['fig', 'es', 'err', 'ricorda', 'prova', 'f'].every(function (x) { return k.indexOf(x) >= 0; }) && w > 350 && !/undefined|NaN|\*\*| - |<\/?(b|i)>\s*<\/?\1>/.test(h) && !/\d-\d/.test(h.replace(/<[^>]+>/g, ' ')), k.join(' ').slice(0, 0));
  C.provati += c.provati; C.male = C.male.concat(c.male.map(function (m) { return u.id + ': ' + m; })); h.replace(/viewBox="0 0 (\d+)/g, function (_, x) { if (+x > 342) P.t('figura larga in ' + u.id, false, x); }); }); });
 // i rimandi alle altre materie devono esistere
 fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').replace(/<script src="(materie\/(?:algebra|algebra2|analisi|analisi2|fisica)\/(?:materia|lezioni|b\d+\/dati[^"/]*)\.js)"/g, function (_, f) { require('../' + f); });
 fs.readFileSync(d + '/b' + n + '/teoria.js', 'utf8').replace(/href="#m\/([^"]+)"/g, function (_, h) { var q = h.split('/'), m = S.byMateria[q[0]], k = m && m.blocchi.filter(function (z) { return z.id === q[1]; })[0]; P.t('rimando ' + h, !!k && q[2] === 'teoria' && k.dispense.some(function (x) { return x.id === q[3] || x.unita.some(function (u) { return u.id === q[3]; }); })); });
 P.t('uguaglianze scritte: ' + C.provati, !C.male.length, C.male.join(' | ')); return P;
}
function corri(n, C, volte) {
 require('../materie/analisi/core/grafico.js'); require('../materie/analisi/core/banco.js'); require('../materie/algebra2/core/lab.js'); T.carica(); var A = require('../materie/analisi_ii/b' + n + '/atlante.js'), J = JSON.stringify(globalThis.SITO.byMateria.analisi_ii.blocchi.filter(function (z) { return z.n === n; })[0]), B = globalThis.AnBanco, visti = {};
 A._core.LAB.forEach(function (l) {
  var tutte = l.units.slice(), p = {}; (l.domande || l.tipi).forEach(function (d) { tutte.push(d[2]); }); Object.keys(l.casi || {}).forEach(function (k) { t('.' + l.id + ': caso ' + k, J.indexOf('"' + k + '"') >= 0, k); }); t(l.id + ': unità esistenti', tutte.every(function (u) { return J.indexOf('"' + u + '"') >= 0; }));
  (l.par || []).forEach(function (q) { p[q.id] = q.val === undefined ? q.opz ? q.opz[0][0] : q.min : q.val; }); if (l.valori) [p].concat(Object.keys(l.casi || {}).map(function (k) { return Object.assign({}, p, l.casi[k]); })).forEach(function (r) { var v = JSON.stringify([l.valori(r), l.nota ? l.nota(r) : '', l.tabella ? l.tabella(r) : '']); t('.' + l.id + ': valori', !/undefined|NaN|\bnull\b/.test(v), v); });
  (l.domande || l.tipi).forEach(function (d) {
   var male = '', div = {}, i, e; t('.id nuovo ' + d[0], !visti[d[0]]); visti[d[0]] = 1; if (!C[d[0]]) return t(l.id + '/' + d[0] + ': manca il controllo', false);
   for (i = 0; i < (volte || 80) && !male; i++) try {
    e = B.domanda(l, d[0]); div[e.testo] = 1; if (/undefined|NaN|\[object|\*\*|\d-\d/.test(e.testo + '|' + e.sol + '|' + (e.opz || []).join('|'))) male = 'scritta rotta: ' + e.sol;
    if (e.opz && (e.opz.length < 3 || new Set(e.opz).size !== e.opz.length || !(e.ok >= 0 && e.ok < e.opz.length))) male = 'opzioni: ' + e.opz.join(' ; ');
    var r = C[d[0]](e); if (typeof r === 'number') { if (!vic(e.atteso, r, 3e-4)) male = 'atteso ' + e.atteso + ', ricalcolato ' + r; } else if (typeof r === 'string') { if (e.opz[e.ok] !== r) male = 'giusta «' + e.opz[e.ok] + '», ricalcolata «' + r + '»'; } else if (typeof r === 'function') { var v = e.opz.map(r); if (v.some(function (z, k) { return !!z !== (k === e.ok); })) male = 'vere: ' + e.opz.filter(function (_, k) { return v[k]; }).join(' ; ') + ' e non ' + e.opz[e.ok]; } else if (r !== true) male = 'non torna';
   } catch (x) { male = x.message; }
   t(l.id + '/' + d[0], !male, male ? (e && e.testo) + ' — ' + male : Object.keys(div).length + ' testi');
  }); });
 return A;
}
function m(e, re) { var r = (e.testo || e).match(re); if (!r) throw new Error('testo non riconosciuto'); return r; }
function num(s) { return fz(s)(); }
function punto(s) { return s.split(/[,;] /).map(num); }
module.exports = { t: t, js: js, fz: fz, quad: quad, quad2: quad2, quad3: quad3, vel: vel, nor: nor, dot: dot, lin: lin, lav: lav, der: der, vic: vic, fine: fine, dati: dati, teoria: teoria, corri: corri, m: m, num: num, punto: punto };
