/* Aiuto per i test dei dati di Algebra 2 (non è un test): controlli di forma comuni e conti scritti qui da zero.
 * prova('b9', ['d12'], 7) = blocco, dispense attese, numero di unità. */
'use strict';
exports.prova = function (bid, disp, nu) {
 globalThis.SITO = undefined; require('../js/core/registro.js'); require('../materie/algebra2/materia.js');
 require('../materie/algebra2/' + bid + '/dati.js'); require('../materie/algebra2/' + bid + '/risposte.js');
 var ok = 0, ko = 0, S = globalThis.SITO, b = S.byMateria.algebra2.blocchi[0], Q = b.quesiti, X = {};
 function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  [' + i + ']' : '')); } X.t = t; X.b = b;
 var err = S.controlla(), U = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { U.push(u.id); }); });
 t('registro coerente', !err.length, err.join(' | '));
 t('dispense e unità attese', b.dispense.map(function (d) { return d.id; }).join() === disp.join() && U.length === nu, U.length);
 t('ogni unità ha recupero attivo e almeno un’altra voce', U.every(function (u) { var v = b.voci.filter(function (x) { return x.u === u; }); return v.some(function (x) { return x.typ === 'ra'; }) && v.length > 1; }));
 t('voci e testi si corrispondono', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? b.testi[v.id] && !Q[v.id] && b.risposte[v.id] : Q[v.id] && Q[v.id].f; }) && Object.keys(Q).concat(Object.keys(b.testi)).every(function (i) { return b.voci.some(function (v) { return v.id === i; }); }));
 t('quattro opzioni diverse con a) b) c) d)', Object.keys(Q).every(function (i) { var o = Q[i].o; return o.length === 4 && o.every(function (x, k) { return x.indexOf('abcd'[k] + ') ') === 0; }) && new Set(o.map(function (x) { return x.slice(3); })).size === 4 && Q[i].a >= 0 && Q[i].a < 4; }));
 var N = [0, 0, 0, 0], n = 0, lunga = 0; Object.keys(Q).forEach(function (i) { var o = Q[i].o, L = o.map(function (x) { return x.length; }), g = L[Q[i].a]; N[Q[i].a]++; n++; if (L.every(function (x, k) { return k === Q[i].a || x < g - 6; })) lunga++; });
 t('risposte distribuite sulle quattro lettere', N.every(function (x) { return x >= n * 0.12 && x <= n * 0.45; }), N.join());
 t('la risposta giusta non si riconosce dalla lunghezza', lunga <= n * 0.25, lunga + ' su ' + n);
 t('testi puliti', !/undefined|NaN|\d-\d|\*\*| - /.test(JSON.stringify([Q, b.testi, b.risposte].map(Object.values))));
 X.A = function (i) { return Q[i].a; }; X.giusta = function (i) { return Q[i].o[Q[i].a].slice(3); };
 X.det = function (m) { // somma sulle permutazioni
  var n = m.length, s = 0; (function giro(i, usate, segno, p) { if (i === n) { s += segno * p; return; } for (var j = 0, prima = 0; j < n; j++) { if (usate[j]) continue; if (m[i][j]) { usate[j] = 1; giro(i + 1, usate, prima % 2 ? -segno : segno, p * m[i][j]); usate[j] = 0; } prima++; } })(0, [], 1, 1); return s + 0; };
 X.id = function (n) { return Array.from({ length: n }, function (_, i) { return Array.from({ length: n }, function (_, j) { return i === j ? 1 : 0; }); }); };
 X.per = function (k, m) { return m.map(function (r) { return r.map(function (x) { return k * x; }); }); };
 X.mm = function (a, c) { return a.map(function (r) { return c[0].map(function (_, j) { return r.reduce(function (s, x, k) { return s + x * c[k][j]; }, 0); }); }); };
 X.tr = function (a) { return a[0].map(function (_, j) { return a.map(function (r) { return r[j]; }); }); };
 X.dot = function (v, w) { return v.reduce(function (s, x, i) { return s + x * w[i]; }, 0); };
 X.vic = function V(a, c) { return Array.isArray(a) ? Array.isArray(c) && a.length === c.length && a.every(function (x, i) { return V(x, c[i]); }) : Math.abs(a - c) < 1e-9; };
 X.rk = function (a) { a = a.map(function (r) { return r.slice(); }); var r = 0; for (var c = 0; c < a[0].length && r < a.length; c++) { var p = -1, i; for (i = r; i < a.length; i++) if (Math.abs(a[i][c]) > 1e-9) { p = i; break; } if (p < 0) continue; var s = a[p]; a[p] = a[r]; a[r] = s; for (i = r + 1; i < a.length; i++) { var f = a[i][c] / a[r][c]; a[i] = a[i].map(function (x, j) { return x - f * a[r][j]; }); } r++; } return r; };
 X.meno = function (a, l) { return a.map(function (r, i) { return r.map(function (x, j) { return i === j ? x - l : x; }); }); };
 X.geo = function (a, l) { return a.length - X.rk(X.meno(a, l)); }; // dimensione dell'autospazio
 X.auto = function (a, l, v) { return v.some(function (x) { return x; }) && X.vic(X.mm(a, v.map(function (x) { return [x]; })), v.map(function (x) { return [l * x]; })); };
 X.testo = function (m) { return '[' + m.map(function (r) { return '[' + r.join(', ') + ']'; }).join(', ').replace(/-/g, '−') + ']'; };
 X.fine = function () { console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exit(ko ? 1 : 0); };
 return X;
};
