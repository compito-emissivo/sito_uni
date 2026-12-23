/* Formulario di Analisi 1: base comune. Le formule di ogni blocco stanno in materie/analisi/b<N>/formule.js, che chiama
 *   FORMULARI.analisi.blocco(4, 'Limiti di funzioni', function (f) { f(id, unità, titolo, formula, {cond, nota, der, fonte, voci, v, fn, es}); });
 * Scrittura delle formule (come nel formulario di fisica): §f{a}{b} frazione, §r{a} radice, §t{testo} testo diritto, _x _{..} pedice, ^x ^{..} apice,
 *   §l{x → 0} limite con il punto sotto, §n a capo. Nei testi (cond, nota, der) la formula sta tra $...$.
 * voci: 'Q17 P1a' → 'b4-Q17 b4-P1a'. Test: tests/formulario_analisi_test.js. */
(function (g) {
'use strict';
var DRITTI = ' sen cos tg log lim arctg arcsen arccos senh cosh tgh sup inf max min per con se e di '.split(' ');
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function M(s) {
 var k = 0;
 function gruppo() { if (s[k] !== '{') return pezzo(s[k++]); k++; var h = corpo(); if (s[k] !== '}') throw new Error('parentesi: ' + s); k++; return h; }
 function pezzo(t) { return t.replace(/[A-Za-z]+/g, function (w) { return w.length > 3 || DRITTI.indexOf(w) > 0 && w !== 'e' ? w : '<i>' + w + '</i>'; }); }
 function corpo() {
  var h = '', b = ''; function via() { if (b) { h += pezzo(b).replace(/ < /g, ' &lt; ').replace(/ > /g, ' &gt; '); b = ''; } }
  while (k < s.length && s[k] !== '}') {
   var c = s[k];
   if (c === '§') {
    via(); var q = s[k + 1]; k += 2;
    if (q === 'f') { var a = gruppo(), d = gruppo(); h += '<span class="fx-fr"><span>' + a + '</span><span>' + d + '</span></span>'; }
    else if (q === 'r') h += '√<span class="fx-rt">' + gruppo() + '</span>';
    else if (q === 't') { var fine = s.indexOf('}', k); h += esc(s.slice(k + 1, fine)); k = fine + 1; }
    else if (q === 'l') h += 'lim<sub>' + gruppo() + '</sub> ';
    else if (q === 'n') h += '<br>'; else throw new Error('comando § sconosciuto: ' + q);
   } else if (c === '_') { via(); k++; h += '<sub>' + gruppo() + '</sub>'; } else if (c === '^') { via(); k++; h += '<sup>' + gruppo() + '</sup>'; } else if (c === '{') { via(); h += gruppo(); } else { b += c === '-' ? '−' : c; k++; }
  }
  via(); return h;
 }
 var r = corpo(); if (k < s.length) throw new Error('parentesi di troppo: ' + s); return r;
}
function T(s) { return s === undefined ? undefined : s.replace(/\$([^$]+)\$/g, function (_, x) { return '<span class="fx-in">' + M(x) + '</span>'; }); }
var D = {
 titolo: 'Formulario di Analisi 1', cerca: 'Cerca (es. coseno, logaritmo, carabinieri)',
 intro: 'Le formule delle lezioni, blocco per blocco: quando valgono, da dove vengono, errori tipici e gli esercizi del sito che le usano. log è il logaritmo naturale.',
 costanti: [
  ['log', 'logaritmo in base e', 'A lezione log senza base è sempre il logaritmo naturale (ln)', 'lez. 24 p. 1'],
  ['sen, tg, arctg', 'seno, tangente, arcotangente', 'Sulla calcolatrice: sin, tan, tan⁻¹. Angoli sempre in radianti', 'lez. 24'],
  [']a, b[', 'intervallo aperto (estremi esclusi)', '[a, b[ comprende a e non b', 'lez. 22'],
  [M('L^+, L^-'), 'il valore L preso da sopra o da sotto', 'f(x) → L⁺: tende a L restando più grande di L', 'lez. 22 p. 2'],
  ['ℝ con la barra', 'ℝ ∪ {+∞, −∞}', 'I teoremi con x₀ o L "in ℝ esteso" valgono anche per ±∞', 'lez. 25 p. 4']
 ], costantiTitolo: 'Notazioni delle lezioni', blocchi: {}, formule: [],
 _M: M,
 blocco: function (n, titolo, scrivi) {
  D.blocchi[n] = titolo;
  scrivi(function (id, u, t, form, x) {
   if (D.formule.some(function (F) { return F.id === id; })) throw new Error('formula doppia: ' + id);
   D.formule.push({ id: id, b: n, u: u, t: t, f: M(form), cond: T(x.cond), nota: T(x.nota), der: T(x.der), fonte: x.fonte, fig: x.fig, aiuto: x.aiuto, v: x.v, fn: x.fn, primo: x.fn ? true : undefined, es: x.es, voci: (x.voci || '').split(' ').filter(Boolean).map(function (w) { return /^(b\d+-|ex-)/.test(w) ? w : 'b' + n + '-' + w; }) });
  });
 }
};
g.FORMULARI = g.FORMULARI || {}; g.FORMULARI.analisi = D;
})(typeof window !== 'undefined' ? window : globalThis);
