/* Formulario di Algebra lineare, 2° semestre: base comune. Le formule di ogni blocco stanno in materie/algebra2/b<N>/formule.js, che chiama
 *   FORMULARI.algebra2.blocco(9, 'Determinanti e campi', function (f, A) { f(id, unità, titolo, formula, {cond, nota, der, fonte, voci, v, fn, es}); });
 * A = attrezzi per le calcolatrici (sotto). Scrittura delle formule e campi: come in materie/analisi/formulario.js, di cui riusa _M.
 * det, tr, dim, Ker, rango si scrivono così come sono: vengono messi in tondo qui. Test: tests/formulario_algebra2_test.js. */
(function (g) {
'use strict';
var W = g;
function M(s) { var F = g.FORMULARI.analisi; if (!F) return s; return F._M(s.replace(/§t\{[^}]*\}|(^|[^A-Za-zà-ú])(det|tr|dim|Ker|rango)(?![A-Za-zà-ú])/g, function (t, a, w) { return w ? a + '§t{' + w + '}' : t; })); }
function T(s) { return s === undefined ? undefined : s.replace(/\$([^$]+)\$/g, function (_, x) { return '<span class="fx-in">' + M(x) + '</span>'; }); }
function no(s) { throw new Error(s); }
function valore(s, nome) { var v = W.AnCalc.numero(s); if (v === null || !isFinite(v)) { var q = /[a-wyz]/i.test(s.replace(/√/g, '')) ? { errore: 1 } : W.AnCalc.formula(s); v = q.errore || /x/.test(s) ? NaN : q.f(0); } if (!isFinite(v)) no(nome + ': "' + s + '" non è un numero.'); return v; }
var A = {
 txt: function (k, nome, che, val) { return [k, nome, che, 'txt', '', undefined, val]; },
 num: function (d, k, nome) { return valore(String(d[k]).trim(), nome || k); },
 /* vettore: (1, −2, 1/3) oppure 1 −2 1/3; n = coordinate richieste */
 vet: function (d, k, n) {
  var s = String(d[k]).trim().replace(/^[(\[]|[)\]]$/g, '').trim(), p = s.split(/;|,(?=\s)|\s+/).map(function (x) { return x.trim(); }).filter(Boolean);
  if (p.length === 1 && /,.*,|^[^,]+,[^,]+$/.test(s)) p = s.split(',');
  if (!p.length || !s) no(k + ': scrivi le coordinate, per esempio 1 −2 3.');
  if (n && p.length !== n) no(k + ' deve avere ' + n + ' coordinate, ne leggo ' + p.length + '.');
  return p.map(function (x) { return valore(x.trim(), k); });
 },
 /* matrice per righe: 1 2; 3 4 */
 mat: function (d, k, quadrata) {
  var R = String(d[k]).replace(/\]\s*,?\s*\[/g, ';').replace(/[\[\]]/g, '').split(/;|\n/).filter(function (r) { return r.trim(); }).map(function (r) { return A.vet({ r: r }, 'r'); });
  if (!R.length) no('Scrivi la matrice per righe, separate da un punto e virgola: 1 2; 3 4.');
  if (R.some(function (r) { return r.length !== R[0].length; })) no('Le righe della matrice non hanno tutte la stessa lunghezza.');
  if (quadrata && R.length !== R[0].length) no('La matrice deve essere quadrata: leggo ' + R.length + ' righe e ' + R[0].length + ' colonne.');
  if (R.length > 6) no('Fino a 6 righe.');
  return R;
 },
 sim: function (d, k) { var a = A.mat(d, k, true); if (a.some(function (r, i) { return r.some(function (x, j) { return Math.abs(x - a[j][i]) > 1e-9; }); })) no('La matrice deve essere simmetrica.'); return a; },
 /* numeri scritti come frazione, o come radice di una frazione, quando lo sono; altrimenti con la virgola */
 nu: function (x) {
  if (Math.abs(x) < 1e-10) return '0'; var s = x < 0 ? '−' : '', y = Math.abs(x), q, p;
  for (q = 1; q <= 60; q++) { p = Math.round(y * q); if (p && Math.abs(y * q - p) < 1e-8 * Math.max(1, y)) return s + p + (q > 1 ? '/' + q : ''); }
  for (q = 1; q <= 60; q++) { p = Math.round(y * y * q); if (p && p < 1000 && Math.abs(y * y * q - p) < 1e-8 * Math.max(1, y * y)) return s + '√' + (q > 1 ? '(' + p + '/' + q + ')' : p); }
  return s + (+y.toPrecision(5)).toString().replace('.', ',');
 },
 vt: function (v) { var p = v.map(A.nu); return '(' + p.join(p.some(function (x) { return x.indexOf(',') > 0; }) ? '; ' : ', ') + ')'; },
 mt: function (a) { return '[' + a.map(function (r) { return '[' + A.vt(r).slice(1, -1) + ']'; }).join(', ') + ']'; },
 dot: function (a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); },
 piu: function (a, b, k) { return a.map(function (x, i) { return x + (k === undefined ? 1 : k) * b[i]; }); },
 per: function (k, a) { return a.map(function (x) { return k * x; }); },
 mv: function (a, v) { return a.map(function (r) { return A.dot(r, v); }); },
 tr: function (a) { return a[0].map(function (_, j) { return a.map(function (r) { return r[j]; }); }); },
 mul: function (a, b) { var t = A.tr(b); return a.map(function (r) { return t.map(function (c) { return A.dot(r, c); }); }); },
 traccia: function (a) { return a.reduce(function (s, r, i) { return s + r[i]; }, 0); },
 meno: function (a, l) { return a.map(function (r, i) { return r.map(function (x, j) { return x - (i === j ? l : 0); }); }); },
 /* riduzione di Gauss: { det, rango, nucleo: base } */
 gauss: function (a) {
  var m = a.map(function (r) { return r.slice(); }), n = m[0].length, r = 0, piv = [], D = 1, i, j, max = 0;
  m.forEach(function (q) { q.forEach(function (x) { max = Math.max(max, Math.abs(x)); }); });
  for (j = 0; j < n && r < m.length; j++) {
   var p = r; for (i = r; i < m.length; i++) if (Math.abs(m[i][j]) > Math.abs(m[p][j])) p = i;
   if (Math.abs(m[p][j]) < 1e-9 * Math.max(1, max)) continue;
   if (p !== r) { var t = m[p]; m[p] = m[r]; m[r] = t; D = -D; } D *= m[r][j]; m[r] = A.per(1 / m[r][j], m[r]);
   for (i = 0; i < m.length; i++) if (i !== r) m[i] = A.piu(m[i], m[r], -m[i][j]); piv.push(j); r++;
  }
  var N = []; for (j = 0; j < n; j++) if (piv.indexOf(j) < 0) { var v = m[0].map(function () { return 0; }); v[j] = 1; piv.forEach(function (c, k) { v[c] = -m[k][j]; }); N.push(A.bello(v)); }
  return { det: r === m.length && r === n ? D : 0, rango: r, nucleo: N };
 },
 det: function (a) { return A.gauss(a).det; },
 /* multiplo a coordinate intere, se c'è; prima coordinata non nulla positiva */
 bello: function (v) { var m = Math.max.apply(null, v.map(Math.abs)), q, w = v; if (m < 1e-12) return v; var u = A.per(1 / m, v); for (q = 1; q <= 200; q++) { var z = A.per(q, u); if (z.every(function (x) { return Math.abs(x - Math.round(x)) < 1e-7; })) { w = z.map(function (x) { return Math.round(x) + 0; }); break; } } var c = w.filter(function (x) { return Math.abs(x) > 1e-9; })[0]; return c < 0 ? w.map(function (x) { return -x + 0; }) : w; },
 risolvi: function (a, b) { var D = A.det(a); return b.map(function (_, j) { return A.det(a.map(function (r, i) { return r.map(function (x, k) { return k === j ? b[i] : x; }); })) / D; }); },
 /* autovalori di una simmetrica, dal più grande (rotazioni di Jacobi) */
 simm: function (a) {
  var m = a.map(function (r) { return r.slice(); }), n = m.length, giri, p, q, k;
  for (giri = 0; giri < 60; giri++) for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) {
   if (Math.abs(m[p][q]) < 1e-15) continue; var t = 0.5 * Math.atan2(2 * m[p][q], m[p][p] - m[q][q]), c = Math.cos(t), s = Math.sin(t);
   for (k = 0; k < n; k++) { var x = m[k][p], y = m[k][q]; m[k][p] = c * x + s * y; m[k][q] = c * y - s * x; }
   for (k = 0; k < n; k++) { x = m[p][k]; y = m[q][k]; m[p][k] = c * x + s * y; m[q][k] = c * y - s * x; }
  }
  return m.map(function (r, i) { return Math.abs(r[i]) < 1e-9 ? 0 : r[i]; }).sort(function (x, y) { return y - x; });
 },
 segnatura: function (L) { return [L.filter(function (x) { return !x; }).length, L.filter(function (x) { return x > 0; }).length, L.filter(function (x) { return x < 0; }).length]; }
};
var D = {
 titolo: 'Formulario di Algebra lineare, 2° semestre', cerca: 'Cerca (es. proiezione, Sylvester, asse di rotazione)',
 intro: 'Le formule del secondo semestre, blocco per blocco: quando valgono, da dove vengono, errori tipici e gli esercizi del sito che le usano. Le pagine sono delle note di D\'Adderio 2025/26. Nelle calcolatrici le matrici si scrivono per righe, separate da un punto e virgola: 1 2; 3 4.',
 costanti: [
  ['a, b', 'matrici', 'Minuscole, come nelle note; A è la trasformazione x ↦ ax', 'D\'Adderio p. 80'],
  [M('V_λ'), 'autospazio di λ', 'Tutti i v con Av = λv, vettore nullo compreso', 'D\'Adderio p. 80'],
  [M('x · y'), 'prodotto scalare', 'Quando non è detto altro, quello standard', 'D\'Adderio p. 90'],
  [M('W^⊥'), 'sottospazio ortogonale a W', 'I vettori ortogonali a tutti quelli di W', 'D\'Adderio p. 97'],
  [M('a^T'), 'trasposta di a', 'Le righe diventano colonne', 'D\'Adderio p. 102'],
  [M('(n_0, n_+, n_−)'), 'segnatura', 'Quanti zeri, quanti segni più, quanti segni meno', 'D\'Adderio p. 115']
 ], costantiTitolo: 'Notazioni', blocchi: {}, formule: [], _M: M, _A: A,
 blocco: function (n, titolo, scrivi) {
  D.blocchi[n] = titolo;
  scrivi(function (id, u, t, form, x) {
   if (D.formule.some(function (F) { return F.id === id; })) throw new Error('formula doppia: ' + id);
   D.formule.push({ id: id, b: n, u: u, t: t, f: M(form), cond: T(x.cond), nota: T(x.nota), der: T(x.der), fonte: 'D\'Adderio p. ' + x.fonte, aiuto: x.aiuto, v: x.v, fn: x.fn, primo: x.fn ? true : undefined, es: x.es, voci: (x.voci || '').split(' ').filter(Boolean).map(function (w) { return /^ex-/.test(w) ? w : 'b' + n + '-' + w; }) });
  }, A);
 }
};
g.FORMULARI.algebra2 = D;
})(typeof window !== 'undefined' ? window : globalThis);
