/* Formulario di Analisi 1, 2° semestre: base comune. Le formule di ogni blocco stanno in materie/analisi2/b<N>/formule.js, che chiama
 *   FORMULARI.analisi2.blocco(12, 'Integrali', function (f, A) { f(id, unità, titolo, formula, {cond, nota, der, fonte, voci, v, fn, es}); });
 * A = attrezzi per le calcolatrici: txt, num, fun, area. Scrittura delle formule e campi: come in materie/analisi/formulario.js, di cui riusa _M.
 * Test: tests/formulario_analisi2_test.js. */
(function (g) {
'use strict';
var M = g.FORMULARI.analisi._M, W = g;
function T(s) { return s === undefined ? undefined : s.replace(/\$([^$]+)\$/g, function (_, x) { return '<span class="fx-in">' + M(x) + '</span>'; }); }
var A = {
 txt: function (k, nome, che, val) { return [k, nome, che, 'txt', '', undefined, val]; },
 num: function (d, k, nome) { var v = W.AnCalc.numero(String(d[k])); if (v === null || !isFinite(v)) { var q = W.AnCalc.formula(String(d[k])); v = q.errore ? NaN : q.f(0); } if (!isFinite(v)) throw new Error((nome || k) + ' deve essere un numero.'); return v; },
 fun: function (d, k) { var q = W.AnCalc.formula(String(d[k]).replace(/(^|[^a-zà-ú])[tu](?![a-zà-ú])/g, '$1x').replace(/(^|[^a-zà-ú])[tu](?![a-zà-ú])/g, '$1x')); if (q.errore) throw new Error(q.errore); return q.f; },
 /* integrale numerico (Gauss a 3 punti su n pezzi) */
 area: function (f, a, b, n) { n = n || 2000; var h = (b - a) / n, s = 0, r = Math.sqrt(0.6), i, c; for (i = 0; i < n; i++) { c = a + h * (i + 0.5); s += 5 * f(c - r * h / 2) + 8 * f(c) + 5 * f(c + r * h / 2); } s *= h / 18; if (!isFinite(s)) throw new Error('La funzione non è definita in tutto l\'intervallo.'); return s; }
};
var D = {
 titolo: 'Formulario di Analisi 1, 2° semestre', cerca: 'Cerca (es. per parti, risonanza, blow-up)',
 intro: 'Le formule del secondo semestre, blocco per blocco: quando valgono, da dove vengono, errori tipici e gli esercizi del sito che le usano. Le pagine sono delle lezioni del 2025/26; log è il logaritmo naturale.',
 costanti: [
  [M('∫_a^b f'), 'integrale di f fra a e b', 'Area con segno: sotto l\'asse conta negativa', 'lez. 67 p. 1 (25-26)'],
  [M('[F]_a^b'), 'F(b) − F(a)', 'Si scrive dopo aver trovato una primitiva F', 'lez. 69 p. 4 (25-26)'],
  ['c, A, B', 'costanti qualunque', 'Una per ogni ordine dell\'equazione o della ricorrenza', 'lez. 88 (25-26)'],
  ['u′', 'derivata di u rispetto a t', 'A lezione è la u con il puntino', 'lez. 86 (25-26)'],
  [M('x_n'), 'termine n-esimo', 'Le ricorrenze danno il termine dopo in funzione di quelli prima', 'lez. 97 (25-26)']
 ], costantiTitolo: 'Notazioni', blocchi: {}, formule: [], _M: M, _A: A,
 blocco: function (n, titolo, scrivi) {
  D.blocchi[n] = titolo;
  scrivi(function (id, u, t, form, x) {
   if (D.formule.some(function (F) { return F.id === id; })) throw new Error('formula doppia: ' + id);
   D.formule.push({ id: id, b: n, u: u, t: t, f: M(form), cond: T(x.cond), nota: T(x.nota), der: T(x.der), fonte: x.fonte + ' (25-26)', aiuto: x.aiuto, v: x.v, fn: x.fn, primo: x.fn ? true : undefined, es: x.es, voci: (x.voci || '').split(' ').filter(Boolean).map(function (w) { return 'b' + n + '-' + w; }) });
  }, A);
 }
};
g.FORMULARI.analisi2 = D;
})(typeof window !== 'undefined' ? window : globalThis);
