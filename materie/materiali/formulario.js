/* Formulario di Materiali strutturali: base comune. Le formule di ogni blocco stanno in materie/materiali/formule/f1.js e formule/f2.js, che chiamano
 *   FORMULARI.materiali.blocco(1, 'Prove meccaniche', function (f, A) { f(id, unità, titolo, formula, {cond, nota, der, fonte, voci, v, fn, es}); });
 * A = attrezzi per le calcolatrici. Scrittura delle formule: come in materie/analisi/formulario.js, di cui riusa _M (§f{a}{b} frazione, §r{a} radice, §t{testo}).
 * I campi sono di testo (A.c) con l'unità scritta nel nome; accettano 1,2e-5, 1,2·10^-5, frazioni e √. Test: tests/formulario_materiali_test.js. */
(function (g) {
'use strict';
function M(s) { var F = g.FORMULARI.analisi; return F ? s.split(/ {3,}/).map(F._M).join('&emsp;&emsp; ') : s; }
function T(s) { return s === undefined ? undefined : s.replace(/\$([^$]+)\$/g, function (_, x) { return '<span class="fx-in">' + M(x) + '</span>'; }); }
function no(s) { throw new Error(s); }
var SU = '⁰¹²³⁴⁵⁶⁷⁸⁹';
var A = {
 no: no,
 /* campo: [chiave, simbolo, "che cosa (unità)", esempio] */
 c: function (k, nome, che, val) { return [k, nome, che, 'txt', '', undefined, val]; },
 /* numero da un campo; q = { da: minimo, a: massimo, pos: 1 → deve essere > 0 } */
 n: function (d, k, q) {
  var s = String(d[k]).trim().replace(/−/g, '-').replace(/\s*[·×x*]\s*10\s*\^?\s*\(?(-?\d+)\)?$/, 'e$1').replace(/\s/g, ''), r = /^√\(?([\d.,]+)\)?$/.exec(s), v;
  if (r) v = Math.sqrt(+r[1].replace(',', '.')); else { var p = s.split('/').map(function (x) { return /^[+-]?(\d+([.,]\d*)?|[.,]\d+)(e[+-]?\d+)?$/i.test(x) ? +x.replace(',', '.') : NaN; }); v = p.length === 2 ? p[0] / p[1] : p.length === 1 ? p[0] : NaN; }
  if (!isFinite(v)) no(k + ': "' + d[k] + '" non è un numero.'); q = q || {};
  if (q.pos && !(v > 0)) no(k + ' deve essere maggiore di zero.'); if (q.da !== undefined && v < q.da || q.a !== undefined && v > q.a) no(k + ' deve stare fra ' + A.w(q.da) + ' e ' + A.w(q.a) + '.');
  return v;
 },
 /* scrive un numero con c cifre significative: 0,0123; 1,67·10⁻⁷ */
 w: function (x, c) {
  if (x === 0) return '0'; c = c || 4; var a = Math.abs(x), e = Math.floor(Math.log10(a) + 1e-12), s;
  if (e >= 6 || e <= -4) { s = (x / Math.pow(10, e)).toFixed(c - 1); if (Math.abs(+s) >= 10) { e++; s = (x / Math.pow(10, e)).toFixed(c - 1); } return s.replace(/\.?0+$/, '').replace('-', '−').replace('.', ',') + '·10' + String(e).replace('-', '⁻').replace(/\d/g, function (k) { return SU[k]; }); }
  s = (+x.toPrecision(c)).toFixed(Math.max(0, c - 1 - e)); if (s.indexOf('.') > 0) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s.replace('-', '−').replace('.', ',');
 },
 /* riga di risultato */
 r: function (nome, che, x, u, c) { return [nome, che, typeof x === 'number' ? A.w(x, c) + (u ? ' ' + u : '') : x, '', '']; },
 erf: function (z) { var s = 0, t = z, n; if (z < 0) return -A.erf(-z); if (z > 5) return 1; for (n = 0; n < 200; n++) { s += t / (2 * n + 1); t *= -z * z / (n + 1); if (Math.abs(t) < 1e-17) break; } return 2 / Math.sqrt(Math.PI) * s; },
 erfinv: function (y) { if (!(y > -1 && y < 1)) no('erf vale sempre fra −1 e 1: controlla le concentrazioni.'); var a = -5, b = 5, m, i; for (i = 0; i < 80; i++) { m = (a + b) / 2; if (A.erf(m) < y) a = m; else b = m; } return (a + b) / 2; }
};
var D = {
 titolo: 'Formulario di Materiali strutturali', cerca: 'Cerca (es. Hall-Petch, leva, Paris, Nernst)',
 intro: 'Le formule del corso, blocco per blocco: quando valgono, da dove vengono, errori tipici e gli esercizi del sito che le usano. Nelle calcolatrici ogni campo ha la sua unità: scrivi il numero già in quella.',
 costanti: [
  ['R', 'costante dei gas = 8,314 J/(mol·K)', 'Il libro degli esercizi usa 8,31 e la chiama K', 'Es. p. 18'],
  [M('k_B'), 'costante di Boltzmann = 1,381·10⁻²³ J/K = 8,62·10⁻⁵ eV/K', 'Si usa quando l\'energia è per atomo invece che per mole', 'p. 79'],
  [M('N_A'), 'numero di Avogadro = 6,022·10²³ atomi/mol', 'Il libro scrive 6,023·10²³', 'p. 44'],
  ['e', 'carica elementare = 1,602·10⁻¹⁹ C', '1 eV = 1,602·10⁻¹⁹ J', 'p. 43'],
  ['F', 'costante di Faraday = 96 485 C/mol', 'Carica di una mole di elettroni', 'p. 330'],
  ['T', 'temperatura in kelvin', 'T(K) = T(°C) + 273. Nelle formule con T si usano sempre i kelvin', 'Es. p. 16'],
  ['MPa', 'megapascal = N/mm²', 'Forza in N diviso area in mm² dà direttamente MPa', 'p. 21']
 ], costantiTitolo: 'Costanti e unità', blocchi: {}, formule: [], _M: M, _A: A,
 blocco: function (n, titolo, scrivi) {
  D.blocchi[n] = titolo;
  scrivi(function (id, u, t, form, x) {
   if (D.formule.some(function (F) { return F.id === id; })) throw new Error('formula doppia: ' + id);
   D.formule.push({ id: id, b: n, u: u, t: t, f: M(form), cond: T(x.cond), nota: T(x.nota), der: T(x.der), fonte: x.fonte, v: x.v, fn: x.fn, primo: x.fn ? true : undefined, es: x.es, voci: (x.voci || '').split(' ').filter(Boolean).map(function (w) { return /^ex-/.test(w) ? w : 'b' + n + '-' + w; }) });
  }, A);
 }
};
g.FORMULARI.materiali = D;
})(typeof window !== 'undefined' ? window : globalThis);
