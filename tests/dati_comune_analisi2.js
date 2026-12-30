/* Aiuto per i test dei dati di Analisi, 2° semestre (non è un test): controlli di forma comuni e attrezzi numerici scritti qui da zero.
 * prova('b12', ['l12a', …], 15) = blocco, dispense attese, numero di unità. */
'use strict';
exports.prova = function (bid, disp, nu) {
 globalThis.SITO = undefined; require('../js/core/registro.js'); require('../materie/analisi2/materia.js');
 require('../materie/analisi2/' + bid + '/dati.js'); require('../materie/analisi2/' + bid + '/risposte.js');
 var ok = 0, ko = 0, S = globalThis.SITO, b = S.byMateria.analisi2.blocchi[0], Q = b.quesiti, X = {}, visti = {};
 function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  [' + i + ']' : '')); } X.t = t; X.b = b;
 var err = S.controlla(), U = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { U.push(u.id); }); });
 t('registro coerente', !err.length, err.join(' | '));
 t('dispense e unità attese', b.dispense.map(function (d) { return d.id; }).join() === disp.join() && U.length === nu, U.length);
 t('ogni unità ha recupero attivo e almeno un’altra voce', U.every(function (u) { var v = b.voci.filter(function (x) { return x.u === u; }); return v.some(function (x) { return x.typ === 'ra'; }) && v.length > 1; }));
 t('voci e testi si corrispondono', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? b.testi[v.id] && !Q[v.id] && b.risposte[v.id] : Q[v.id] && Q[v.id].f; }) && Object.keys(Q).concat(Object.keys(b.testi)).every(function (i) { return b.voci.some(function (v) { return v.id === i; }); }));
 t('quattro opzioni diverse con a) b) c) d)', Object.keys(Q).every(function (i) { var o = Q[i].o; return o.length === 4 && o.every(function (x, k) { return x.indexOf('abcd'[k] + ') ') === 0; }) && new Set(o.map(function (x) { return x.slice(3); })).size === 4 && Q[i].a >= 0 && Q[i].a < 4; }));
 var N = [0, 0, 0, 0], n = 0, lunga = 0; Object.keys(Q).forEach(function (i) { var L = Q[i].o.map(function (x) { return x.length; }), g = L[Q[i].a]; N[Q[i].a]++; n++; if (L.every(function (x, k) { return k === Q[i].a || x < g - 6; })) lunga++; });
 t('risposte distribuite sulle quattro lettere', N.every(function (x) { return x >= n * 0.12 && x <= n * 0.45; }), N.join());
 t('la risposta giusta non si riconosce dalla lunghezza', lunga <= n * 0.25, lunga + ' su ' + n);
 t('testi puliti', !/undefined|NaN|\d-\d|\*\*| - /.test(JSON.stringify([Q, b.testi, b.risposte].map(Object.values))));
 /* numero scritto in un'opzione: frazioni, π, e, log, √, potenze; null se non è un numero */
 X.num = function (s) {
  var j = s.replace(/−/g, '-').replace(/,/g, '.').replace(/·/g, '*').replace(/\^\{([^}]*)\}/g, '**($1)').replace(/²/g, '**2').replace(/³/g, '**3').replace(/⁴/g, '**4').replace(/√\(/g, 'R(').replace(/√(\d+)/g, 'R($1)').replace(/arctg/g, 'A').replace(/log\s*\(/g, 'L(').replace(/log (\d+|π)/g, 'L($1)').replace(/π/g, 'P').replace(/\be\b/g, 'E');
  j = j.replace(/(\d|\))\s*(?=[PERLA(])/g, '$1*').replace(/([PE])\s*(?=[(RLA])/g, '$1*').replace(/(^|[(+/-]\s*)-E\*\*/g, '$1-1*E**').replace(/^-(\d+|E|P)\*\*/, '-1*$1**');
  if (!/^[\d\s.+\-*\/()PERLA]+$/.test(j)) return null;
  try { var k = Function('P', 'E', 'R', 'L', 'A', '"use strict";return (' + j + ')')(Math.PI, Math.E, Math.sqrt, Math.log, Math.atan); return typeof k === 'number' && isFinite(k) ? k : null; } catch (e) { return null; }
 };
 /* la domanda che contiene `pezzo` ha come risposta giusta il numero x, e nessun'altra opzione vale x */
 X.vale = function (pezzo, x, toll) {
  var K = Object.keys(Q).filter(function (i) { return Q[i].t.indexOf(pezzo) >= 0; }), i = K[0]; if (K.length !== 1) return t('«' + pezzo + '»', false, 'trovata ' + K.length + ' volte');
  visti[i] = 1; var V = Q[i].o.map(function (o) { return X.num(o.slice(3)); }), z = function (v) { return v !== null && Math.abs(v - x) <= (toll || 1e-6) * Math.max(1, Math.abs(x)); };
  t(i + ' = ' + Q[i].o[Q[i].a].slice(3), z(V[Q[i].a]) && V.every(function (v, k) { return k === Q[i].a || !z(v); }), 'ricalcolato ' + x.toPrecision(7));
 };
 /* la domanda che contiene `pezzo` ha come risposta giusta il testo r; c = il ricalcolo che lo sostiene */
 X.dice = function (pezzo, r, c) {
  var K = Object.keys(Q).filter(function (i) { return Q[i].t.indexOf(pezzo) >= 0; }), i = K[0]; if (K.length !== 1) return t('«' + pezzo + '»', false, 'trovata ' + K.length + ' volte');
  visti[i] = 1; t(i + ': ' + r, Q[i].o[Q[i].a].slice(3) === r && !!c, Q[i].o[Q[i].a].slice(3));
 };
 /* integrale con Simpson composto */
 X.I = function (f, a, b, n) { n = n || 4000; var h = (b - a) / n, s = f(a) + f(b), i; for (i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
 X.d = function (f, x, h) { h = h || 1e-5; return (f(x + h) - f(x - h)) / 2 / h; };
 X.vic = function (a, c, e) { return Math.abs(a - c) <= (e || 1e-6) * Math.max(1, Math.abs(c)); };
 X.prim = function (F, f, P) { return P.every(function (x) { return X.vic(X.d(F, x), f(x), 1e-5); }); };
 X.fine = function () { var m = Object.keys(Q).filter(function (i) { return !visti[i]; }); t('ogni domanda a scelta multipla è stata ricontrollata', !m.length, m.join()); console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exit(ko ? 1 : 0); };
 return X;
};
