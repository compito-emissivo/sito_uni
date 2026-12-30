/* Analisi 2 · Blocco 20 · Problemi del simulatore (window.An2Prove).
 * genera(tipo, seme, famiglia) ricostruisce sempre lo stesso problema dal seme: la prova in corso salva solo i semi (cambiare i generatori cambia le prove in corso).
 * Problema: { tipo, fam, titolo, testo, domande: [{ d, o, ok, s }], dati } con o = opzioni, ok = indice della giusta, s = svolgimento.
 * SCRITTO: i tipi tra cui si pesca ciascuno dei quattro problemi. VERI: dove stanno gli scritti veri (i testi non si copiano: sono nell'eserciziario).
 * I dati servono al test, che ricalcola tutto con integrali numerici, Runge-Kutta e iterazioni: tests/simulatore_analisi2_b20_test.js. */
(function (g) {
'use strict';
function rng(seed) { var a = (Number(seed) >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
function pick(r, L) { return L[Math.floor(r() * L.length)]; }
function mescola(r, L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x; } return L; }
function mcd(a, b) { return b ? mcd(b, a % b) : Math.abs(a); }
function fraz(p, q) { q = q || 1; if (q < 0) { p = -p; q = -q; } var m = mcd(p, q) || 1; p /= m; q /= m; return (p < 0 ? '−' : '') + Math.abs(p) + (q === 1 ? '' : '/' + q); }
/* coefficiente davanti a una lettera: '', 3, (1/2), −(8/3) */
function k(p, q) { var f = fraz(Math.abs(p), q || 1); return (p < 0 ? '−' : '') + (f === '1' ? '' : /\//.test(f) ? '(' + f + ')' : f); }
/* somma di pezzi [numeratore, lettera, denominatore] */
function somma(L) { var s = ''; L.forEach(function (z) { if (!z[0]) return; if (z[2] < 0) z = [-z[0], z[1], -z[2]]; var m = z[1] ? k(Math.abs(z[0]), z[2]) + z[1] : fraz(Math.abs(z[0]), z[2] || 1); s += (s ? (z[0] < 0 ? ' − ' : ' + ') : z[0] < 0 ? '−' : '') + m; }); return s || '0'; }
function rad(n) { var f = 1; for (var i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; f *= i; } return n === 1 ? String(f) : (f === 1 ? '' : f) + '√' + n; }
/* n/√m scritto senza ambiguità: 1/(2√3), 1/√3, 1/3 */
function su(a, n) { var z = rad(n); return z === '1' ? a : a + '/' + (/^\d+√/.test(z) ? '(' + z + ')' : z); }
function par(a) { return a < 0 ? '(' + fraz(a) + ')' : fraz(a); }
/* p/q · π */
function pi(p, q) { q = q || 1; var m = mcd(p, q); p /= m; q /= m; return (p === 1 ? '' : p) + 'π' + (q === 1 ? '' : '/' + q); }
function ex(a, t) { return a === 0 ? '1' : 'e^{' + (a === 1 ? '' : a === -1 ? '−' : fraz(a)) + (t || 't') + '}'; }
function dom(r, d, giusta, distr, s) { var L = [giusta]; distr.forEach(function (x) { if (L.length < 4 && L.indexOf(x) < 0) L.push(x); }); var o = mescola(r, L); return { d: d, o: o, ok: o.indexOf(giusta), s: s }; }

/* ================= integrali ================= */
var F1 = {
 potenze: function (r) {
  var c = ri(r, 1, 12), v = su('π', c);
  var al = function (n) { return su('π', c * n * n); };
  return { testo: 'Si consideri, per α > 0,\nI(α) = ∫_0^{+∞} 1/((x^α + ' + c + ')·√x) dx.', dati: { c: c }, domande: [
   dom(r, 'Per quali α > 0 l\'integrale converge?', 'α > 1/2', ['α > 1', 'per ogni α > 0', 'α ≥ 1/2', 'α < 1/2'], 'Vicino a 0 l\'integranda è asintotica a 1/(' + (c === 1 ? '' : c) + '√x), integrabile: nessuna condizione. A +∞ è asintotica a 1/x^{α + 1/2}: serve α + 1/2 > 1.'),
   dom(r, 'Quanto vale I(1)?', v, [al(2), 'π/' + (c === 1 ? 4 : c * c), su('2π', c), '+∞', al(3)], 'Con x = y², dx = 2y dy, diventa ∫_0^{+∞} 2/(y² + ' + c + ') dy = ' + (c === 1 ? '2·arctg y' : '(2/' + rad(c) + ')·arctg(y/' + rad(c) + ')') + ' calcolato tra 0 e +∞: ' + v + '.'),
   dom(r, 'E se al posto di √x ci fosse x, con α > 0?', 'diverge per ogni α, per colpa di 0', ['converge per ogni α', 'converge solo per α > 1', 'diverge per ogni α, per colpa di +∞'], 'Vicino a 0 l\'integranda è asintotica a 1/(' + (c === 1 ? '' : c) + 'x), non integrabile. A +∞ invece non ci sono problemi. Basta un estremo cattivo.')] };
 },
 code: function (r) {
  var c = ri(r, 1, 9), a = ri(r, 1, 4), l = 'log(' + fraz(a + c, a) + ')', m = function (q) { return q === 1 ? '' : '(1/' + q + ')·'; };
  return { testo: 'Si consideri, al variare di α reale,\nI(α) = ∫_' + a + '^{+∞} 1/(x^α·(x + ' + c + ')) dx.', dati: { c: c, a: a }, domande: [
   dom(r, 'Per quali α l\'integrale converge?', 'α > 0', ['α > 1', 'α ≥ 0', 'per ogni α', 'α > −1'], 'L\'unico punto critico è +∞, dove l\'integranda è asintotica a 1/x^{α + 1}: converge se e solo se α + 1 > 1.'),
   dom(r, 'Quanto vale I(1)?', m(c) + l, [m(c + 1) + l, l === m(c) + l ? '2·' + l : l, m(c) + 'log(' + (a + c) + ')' === m(c) + l ? m(c) + 'log(' + (a + c + 1) + ')' : m(c) + 'log(' + (a + c) + ')', '+∞', m(2 * c) + l], '1/(x(x + ' + c + ')) = ' + m(c) + '(1/x − 1/(x + ' + c + ')). Una primitiva è ' + m(c) + 'log(x/(x + ' + c + ')), che tende a 0 a +∞ e in ' + a + ' vale ' + m(c) + 'log(' + fraz(a, a + c) + '). I due pezzi separati divergono: si tengono insieme.'),
   dom(r, 'La serie Σ 1/(n^α·(n + ' + c + ')), con n da 1, converge per', 'gli stessi α dell\'integrale', ['nessun α', 'α > 1 soltanto', 'ogni α'], 'Per α > 0 la funzione è positiva e decrescente, quindi vale il criterio integrale. Per α ≤ 0 il termine generale è almeno dell\'ordine di 1/n e la serie diverge.')] };
 },
 esponenziale: function (r) {
  var a = ri(r, 2, 7), p = ri(r, 1, 9), q = ri(r, 1, 9);
  return { testo: 'Si consideri, al variare di α reale,\nI(α) = ∫_0^{+∞} x^α·' + ex(-a, 'x') + ' dx.', dati: { a: a, p: p, q: q }, domande: [
   dom(r, 'Per quali α l\'integrale converge?', 'α > −1', ['α > 0', 'α > 1', 'per ogni α', 'α < −1'], 'A +∞ l\'esponenziale vince su ogni potenza. Vicino a 0 l\'integranda è asintotica a x^α, integrabile se e solo se α > −1.'),
   dom(r, 'Quanto vale ' + somma([[p, 'I(1)'], [q, 'I(0)']]) + '?', fraz(p + q * a, a * a), [fraz(p + q, a), fraz(p - q * a, a * a), fraz(p + q, a * a), fraz(p * a + q, a * a), fraz(p + q * a, a), fraz(2 * p + q * a, a * a)], 'I(0) = 1/' + a + '. Per parti I(1) = (1/' + a + ')·I(0) = 1/' + a * a + '. Quindi ' + fraz(p, a * a) + ' + ' + fraz(q, a) + ' = ' + fraz(p + q * a, a * a) + '.'),
   dom(r, 'Per α > −1 vale', 'I(α + 1) = ((α + 1)/' + a + ')·I(α)', ['I(α + 1) = (α/' + a + ')·I(α)', 'I(α + 1) = ' + a + '(α + 1)·I(α)', 'I(α + 1) = I(α)/' + a], 'Per parti, derivando x^{α + 1}: il termine al bordo è nullo in 0 e a +∞, resta ((α + 1)/' + a + ')·∫ x^α·' + ex(-a, 'x') + ' dx.')] };
 },
 modulo: function (r) {
  var m = ri(r, 1, 6), n = ri(r, 2, 7), v = function (p) { var z = fraz(p, m * m); return z === '1' ? 'π' : /\//.test(z) ? '(' + z + ')π' : z + 'π'; }, se = 'sen(' + (m === 1 ? '' : m) + 'x)', se1 = m === 1 ? 'sen x' : se;
  return { testo: 'Si considerino\nA = ∫_0^{' + pi(n, m) + '} x·|' + se1 + '| dx   e   B(α) = ∫_1^{+∞} |' + se1 + '|/x^α dx.', dati: { m: m, n: n }, domande: [
   dom(r, 'Quanto vale A?', v(n * n), [v(n), v(n * (n + 1)), v(n % 2 ? n : 2 * n * n), '0', v((n + 1) * (n + 1))], 'Con u = ' + (m === 1 ? '' : m) + 'x si ha A = ' + (m === 1 ? '' : '(1/' + m * m + ')·') + '∫_0^{' + n + 'π} u·|sen u| du. Tra jπ e (j + 1)π l\'integrale vale (2j + 1)π (per parti, con il segno giusto). Sommando i primi ' + n + ' dispari si ottiene ' + n * n + '.'),
   dom(r, 'Per quali α > 0 B(α) converge?', 'α > 1', ['α > 0', 'α ≥ 1', 'per nessun α', 'α > 1/2'], 'Per α > 1 si confronta con 1/x^α. Per α ≤ 1 si usa |sen y| ≥ sen² y = (1 − cos 2y)/2: il pezzo con il coseno converge, quello con 1/(2x^α) diverge.'),
   dom(r, 'E ∫_1^{+∞} ' + se1 + '/x^α dx, senza il modulo?', 'converge per ogni α > 0', ['converge solo per α > 1', 'diverge per ogni α > 0', 'converge solo per α ≥ 1'], 'Per parti: il bordo tende a 0 e resta un integrale con 1/x^{α + 1}, assolutamente convergente. Per 0 < α ≤ 1 converge ma non assolutamente.')] };
 },
 radice: function (r) {
  var c = ri(r, 1, 9), t = pick(r, [0, 1]), K = k(c), g1 = t ? K + 'e^{√x}' : c === 1 ? '1 − cos√x' : K + '(1 − cos√x)', lim = t ? '3/2' : '2', b = ri(r, 1, 4), ap = 2 * c * (b - 1);
  var v1 = t ? (b === 1 ? fraz(2 * c) : somma([[ap, ex(b, '').replace('^{1}', '')], [2 * c, '']]).replace('e^{}', 'e')) : null, E = t ? 'e^{' + b + '}' : '';
  if (t) { E = b === 1 ? 'e' : E; v1 = b === 1 ? fraz(2 * c) : ap + E + ' + ' + 2 * c; }
  var up = t ? String(b * b) : 'π²', v0 = somma([[c, 'π²'], [4 * c, '']]);
  return { testo: 'Sia f(x) = ' + g1 + '.', dati: { c: c, t: t, b: b }, domande: [
   dom(r, 'Quanto vale ∫_0^{' + up + '} f(x) dx?', t ? v1 : v0, t ? [2 * c + E, 2 * c + E + ' − ' + 2 * c, 2 * c * b + E, (ap || c) + E + ' − ' + 2 * c, c + E + ' − ' + c] : [somma([[c, 'π²']]), somma([[c, 'π²'], [-4 * c, '']]), somma([[c, 'π²'], [2 * c, '']]), somma([[2 * c, 'π²']])], t ? 'Con x = y² diventa ' + k(2 * c) + '∫_0^{' + b + '} y·e^y dy = ' + k(2 * c) + '[(y − 1)e^y] calcolato tra 0 e ' + b + ' = ' + v1 + '.' : 'Con x = y² si ha ∫_0^{π²} cos√x dx = ∫_0^π 2y·cos y dy = 2[y·sen y + cos y] tra 0 e π = −4. Quindi ' + (c === 1 ? 'π² + 4.' : c + '·(π² + 4).')),
   dom(r, 'Per quali α converge ∫_0^1 ' + (t ? '(f(x) − ' + c + ')' : 'f(x)') + '/x^α dx?', 'α < ' + lim, ['α < 1', 'α < ' + (t ? '1/2' : '3/2'), 'α ≤ ' + lim, 'per nessun α', 'α > ' + lim], t ? 'Vicino a 0 il numeratore è asintotico a ' + K + '√x, quindi l\'integranda a ' + c + '/x^{α − 1/2}: serve α − 1/2 < 1.' : 'Vicino a 0 1 − cos√x è asintotico a x/2, quindi l\'integranda è dell\'ordine di 1/x^{α − 1}: serve α − 1 < 1.'),
   dom(r, 'Come si comporta ∫_0^{+∞} ' + (t ? 'f(x)·e^{−x}' : 'cos√x') + ' dx?', t ? 'converge' : 'è indeterminato', ['diverge a +∞', t ? 'è indeterminato' : 'converge', t ? 'diverge a −∞' : 'converge assolutamente'], t ? 'e^{√x − x} = e^{−x(1 − 1/√x)} è più piccola di e^{−x/2} per x grande: converge per confronto.' : 'Una primitiva è 2(√x·sen√x + cos√x), che oscilla con ampiezza crescente: non ha limite, né finito né infinito.')] };
 },
 razionale: function (r) {
  var p = ri(r, 1, 5), q = p + ri(r, 1, 4), a = ri(r, 0, 3), d = q - p, l = 'log(' + fraz(a + q, a + p) + ')', m = d === 1 ? '' : '(1/' + d + ')·', n = ri(r, 1, 4), h = q * n - p;
  return { testo: 'Sia f(x) = 1/(x² + ' + (p + q) + 'x + ' + p * q + ').', dati: { p: p, q: q, a: a, n: n }, domande: [
   dom(r, 'Quanto vale ∫_' + a + '^{+∞} f(x) dx?', m + l, [d === 1 ? '2·' + l : l, '(1/' + (p + q) + ')·' + l, '+∞', m + 'log(' + fraz(a + q + 1, a + p) + ')', '(1/' + 3 * d + ')·' + l], 'x² + ' + (p + q) + 'x + ' + p * q + ' = (x + ' + p + ')(x + ' + q + '), quindi f(x) = ' + m + '(1/(x + ' + p + ') − 1/(x + ' + q + ')). Una primitiva è ' + m + 'log((x + ' + p + ')/(x + ' + q + ')), nulla a +∞.'),
   dom(r, 'Per quali α converge ∫_0^{+∞} x^α·f(x) dx?', '−1 < α < 1', ['α < 1', 'α > −1', '−2 < α < 1', 'α ≤ 1'], 'Vicino a 0 f tende a un numero positivo: serve α > −1. A +∞ l\'integranda è asintotica a 1/x^{2 − α}: serve 2 − α > 1.'),
   dom(r, 'Quanto vale il limite di x²·∫_x^{+∞} f(t)/t dt per x → +∞?', '1/2', ['0', '1', '+∞', '2'], 'f(t)/t è asintotica a 1/t³, e ∫_x^{+∞} 1/t³ dt = 1/(2x²). Con de l\'Hôpital: rapporto delle derivate −f(x)/x diviso −2/x³.')] };
 }
};

/* ================= problemi di Cauchy ================= */
var F2 = {
 separabile: function (r) {
  var n = pick(r, [2, 3]), m = ri(r, 1, 5), c = ri(r, 1, 6), M = k(m), due = n === 2, soglia = due ? m : 2 * m, uno = due ? c : c * c, lim = due ? fraz(1, m) : su('1', 2 * m), be = fraz(1, c), gl = uno > soglia;
  var D = function (q, h) { return 'u(t) = 1/' + (due ? '' : '√') + '(' + somma([[q, ''], [h, 'sen t']]) + ')'; }, h = due ? m : 2 * m;
  return { testo: 'Si consideri il problema di Cauchy\nu′ = ' + M + 'u' + (due ? '²' : '³') + '·cos t,   u(0) = β,   con β > 0.', dati: { n: n, m: m, c: c }, domande: [
   dom(r, 'Soluzione per β = ' + be, D(uno, -h), [D(uno, h), due ? 'u(t) = ' + (c === 1 ? '' : '(' + be + ')·') + 'e^{' + M + 'sen t}' : D(uno, -m), 'u(t) = ' + be + ' + ' + M + 'sen t'], 'Si separa: u′/u' + (due ? '²' : '³') + ' = ' + M + 'cos t, cioè ' + (due ? '−1/u' : '−1/(2u²)') + ' = ' + M + 'sen t + costante. Con u(0) = ' + be + ' si trova la costante e si ricava u, positiva.'),
   dom(r, 'Per quali β > 0 la soluzione esiste per ogni t reale?', 'β < ' + lim, ['β > ' + lim, 'β ≤ ' + lim, 'per ogni β > 0'], 'Il denominatore non deve annullarsi mai: ' + (due ? '1/β > ' : '1/β² > ') + soglia + ', perché sen t arriva a 1. Se vale l\'uguale si annulla in t = π/2.'),
   dom(r, 'Per β = ' + be + ' la soluzione', gl ? 'è globale e periodica' : 'ha blow-up nel futuro, entro t = π/2', ['è globale e periodica', 'ha blow-up nel futuro, entro t = π/2', 'è globale e tende a 0', 'è globale e tende a +∞'], 'Il denominatore dipende da ' + somma([[uno, ''], [-h, 'sen t']]) + ': ' + (gl ? 'resta sempre positivo, quindi nessun blow-up, e la dipendenza da sen t rende u periodica.' : 'si annulla quando sen t = ' + fraz(uno, h) + ', e lì u tende a +∞.'))] };
 },
 esponenziale: function (r) {
  var m = ri(r, 1, 5), a = ri(r, 2, 9), M = k(m), l = m === 1 ? '0' : '−log ' + m, so = function (s) { return 'u(t) = ' + s; }, g0 = a > m;
  return { testo: 'Si consideri il problema di Cauchy\nu′ = ' + M + 'e^u·cos t,   u(0) = β.', dati: { m: m, a: a }, domande: [
   dom(r, 'Soluzione per β = −log ' + a, so('−log(' + somma([[a, ''], [-m, 'sen t']]) + ')'), [so('−log(' + somma([[a, ''], [m, 'sen t']]) + ')'), so('log(' + somma([[a, ''], [-m, 'sen t']]) + ')'), so('−log ' + a + ' + ' + M + 'sen t')], 'Si separa: e^{−u}·u′ = ' + M + 'cos t, quindi −e^{−u} = ' + M + 'sen t + costante. Con e^{−u(0)} = ' + a + ' si ha e^{−u} = ' + somma([[a, ''], [-m, 'sen t']]) + '.'),
   dom(r, 'Per quali β la soluzione è globale nel passato e nel futuro?', 'β < ' + l, ['β > ' + l, 'β ≤ ' + l, 'per ogni β', 'per nessun β'], 'Serve e^{−β} − ' + M + 'sen t > 0 per ogni t, cioè e^{−β} > ' + m + ': β < ' + (m === 1 ? '−log 1 = 0' : l) + '.'),
   dom(r, 'Per β = −log ' + a + ' la soluzione', g0 ? 'è globale e periodica' : 'nel futuro ha blow-up entro t = π/2', ['è globale e periodica', 'nel futuro ha blow-up entro t = π/2', 'è globale e tende a +∞', 'è globale e tende a −∞'], 'L\'argomento del logaritmo è ' + somma([[a, ''], [-m, 'sen t']]) + ': ' + (g0 ? 'resta sempre positivo, tra ' + (a - m) + ' e ' + (a + m) + '.' : 'si annulla quando sen t = ' + fraz(a, m) + ', e lì u tende a +∞.'))] };
 },
 autonoma: function (r) {
  var a = ri(r, -4, 2), b = a + ri(r, 1, 5), F = function (c) { return c === 0 ? 'u' : '(u ' + (c > 0 ? '− ' : '+ ') + Math.abs(c) + ')'; }, f = F(a) + '·' + F(b), c = b + ri(r, 1, 4), me = fraz(a + b, 2);
  return { testo: 'Si consideri il problema di Cauchy\nu′ = ' + f + ',   u(0) = β.', dati: { a: a, b: b, c: c }, domande: [
   dom(r, 'Per ' + fraz(a) + ' < β < ' + fraz(b) + ' la soluzione', 'è globale, decrescente, tende a ' + fraz(a) + ' nel futuro e a ' + fraz(b) + ' nel passato', ['è globale, crescente, tende a ' + fraz(b) + ' nel futuro e a ' + fraz(a) + ' nel passato', 'è globale, decrescente, tende a −∞ nel futuro', 'ha blow-up nel futuro'], 'Resta chiusa tra le due soluzioni costanti (unicità), quindi è globale. Lì il secondo membro è negativo: decresce, e i limiti devono essere zeri del secondo membro.'),
   dom(r, 'Per β = ' + fraz(c) + ' la soluzione nel futuro', 'ha blow-up: tende a +∞ in tempo finito', ['è globale e tende a +∞', 'è globale e tende a ' + fraz(b), 'è globale e tende a ' + fraz(a)], 'Parte sopra ' + fraz(b) + ', dove cresce. Il secondo membro è dell\'ordine di u² e ∫^{+∞} du/(' + f + ') converge: arriva a +∞ in tempo finito.'),
   dom(r, 'Per ' + fraz(a) + ' < β < ' + fraz(b) + ' il punto di flesso è dove u vale', me, [fraz(a), fraz(b), fraz(a + b), fraz(a * b), fraz(a + 2 * b, 3)].filter(function (x) { return x !== me; }), 'u″ = ' + (a + b ? '(' + somma([[2, 'u'], [-(a + b), '']]) + ')' : '2u') + '·u′: con u′ ≠ 0 si annulla solo quando u = ' + me + ', il valore a metà tra le due costanti.'),
   dom(r, 'Per β < ' + fraz(a) + ' la soluzione', 'è globale nel futuro e tende a ' + fraz(a) + '; nel passato ha blow-up a −∞', ['è globale nel passato e nel futuro', 'ha blow-up nel futuro', 'nel futuro tende a −∞ in tempo infinito'], 'Sotto ' + fraz(a) + ' il secondo membro è positivo: u cresce verso ' + fraz(a) + '. All\'indietro scende e, avendo crescita quadratica, arriva a −∞ in tempo finito.')] };
 },
 tangente: function (r) {
  var m = ri(r, 1, 6), t = pick(r, [0, 1, -1]), T = t === 0 ? pi(1, 2 * m) : t > 0 ? pi(1, 4 * m) : pi(3, 4 * m), a = m === 1 ? 't' : m + 't', M = k(m), mq = m * m;
  var ar = a + (t ? (t > 0 ? ' + ' : ' − ') + 'π/4' : ''), ar2 = a + (t ? (t > 0 ? ' − ' : ' + ') + 'π/4' : ' + π/4');
  return { testo: 'Si consideri il problema di Cauchy\nu′ = u² + ' + mq + ',   u(0) = ' + fraz(t * m) + '.', dati: { m: m, t: t }, domande: [
   dom(r, 'Soluzione', 'u(t) = ' + M + 'tg(' + ar + ')', ['u(t) = ' + M + 'tg(' + ar2 + ')', 'u(t) = ' + (m === 1 ? '2' : '') + 'tg(' + ar + ')', 'u(t) = ' + M + 'arctg(' + ar + ')'], 'Si separa: ∫ du/(u² + ' + mq + ') = ' + (m === 1 ? 'arctg u' : '(1/' + m + ')·arctg(u/' + m + ')') + ' = t + costante. La condizione iniziale dà arctg(' + t + ')'.replace('-', '−') + '.'),
   dom(r, 'Istante di blow-up nel futuro', 't = ' + T, ['t = ' + pi(1, m), 't = ' + pi(1, 2 * m), 't = ' + pi(1, 4 * m), 't = ' + pi(3, 4 * m), 'nessuno: è globale'], 'La tangente esplode quando l\'argomento arriva a π/2: ' + ar + ' = π/2.'),
   dom(r, 'Ampiezza dell\'intervallo massimale di esistenza', pi(1, m), [pi(2, m), pi(1, 2 * m), '+∞', pi(1, 4 * m)], 'È la distanza tra due asintoti consecutivi della tangente, π divisa per ' + m + '. Non dipende dal dato iniziale perché l\'equazione è autonoma.')] };
 },
 lineare: function (r) {
  var n = ri(r, 1, 4), h = ri(r, 1, 3), T = h === 1 ? 't' : 't^' + h, a = ri(r, 1, 6), q = n + 1 + h, c = ri(r, 1, 4), C = [c * q - a, q], tn = function (e) { return e === 1 ? 't' : 't^' + e; }, f0 = function (A, B, p) { return 'u(t) = ' + somma([[A, tn(n + 1), q]]) + (B[0] ? (B[0] < 0 ? ' − ' : ' + ') + k(Math.abs(B[0]), B[1]) + 't^{−' + p + '}' : ''); };
  if (!C[0]) return F2.lineare(r);
  return { testo: 'Per t > 0 si consideri il problema di Cauchy\nu′ + ' + (h === 1 ? '' : h) + 'u/t = ' + somma([[a, tn(n)]]).replace(/^1·/, '') + ',   u(1) = β.', dati: { n: n, h: h, a: a, c: c }, domande: [
   dom(r, 'Soluzione per β = ' + c, f0(a, C, h), [f0(a, [-C[0], q], h), f0(-a, [c * q + a, q], h), f0(a, C, h + 1), 'u(t) = ' + k(c) + 't^{−' + h + '}'], 'Fattore integrante ' + T + ': (' + T + '·u)′ = ' + somma([[a, tn(n + h)]]) + ', quindi ' + T + '·u = ' + somma([[a, tn(q), q]]) + ' + C. Da u(1) = ' + c + ': C = ' + fraz(C[0], q) + '.'),
   dom(r, 'Per quale β la soluzione resta limitata per t → 0⁺?', 'β = ' + fraz(a, q), ['β = 0', 'per ogni β', 'per nessun β', 'β = ' + fraz(a, n + 1), 'β = ' + fraz(-a, q)], 'Il termine C·t^{−' + h + '} esplode in 0 se C ≠ 0. C = β − ' + fraz(a, q) + ' si annulla per un solo valore.'),
   dom(r, 'Per t → +∞ le soluzioni', 'tendono a +∞ tutte, asintotiche a ' + somma([[a, tn(n + 1), q]]), ['tendono tutte a 0', 'tendono a +∞ solo per β > ' + fraz(a, q), 'tendono a −∞ per β < 0'], 'Il termine con C tende a 0: il comportamento all\'infinito non dipende dal dato iniziale.')] };
 },
 affine: function (r) {
  var a = ri(r, 1, 3), h = ri(r, 1, 6), c = ri(r, -3, 8), A = k(a), al = fraz(h, a * a);
  if (c * a * a === h) c++;
  return { testo: 'Si consideri il problema di Cauchy\nu′ = ' + A + 'u − ' + k(h) + 't,   u(0) = β.', dati: { a: a, h: h, c: c }, domande: [
   dom(r, 'Soluzione per β = ' + fraz(c), 'u(t) = ' + somma([[h, 't', a], [h, '', a * a], [c * a * a - h, ex(a), a * a]]), ['u(t) = ' + somma([[h, 't', a], [-h, '', a * a], [c * a * a + h, ex(a), a * a]]), 'u(t) = ' + somma([[-h, 't', a], [h, '', a * a], [c * a * a - h, ex(a), a * a]]), 'u(t) = ' + somma([[h, 't', a], [h, '', a * a], [c * a * a - h, ex(-a), a * a]])], 'Soluzione particolare di primo grado: pt + q con p = ' + A + '(pt + q)' + ' − ' + k(h) + 't, da cui p = ' + fraz(h, a) + ' e q = ' + fraz(h, a * a) + '. Si aggiunge C·' + ex(a) + ' e si impone il dato iniziale.'),
   dom(r, 'Per quali β la soluzione è limitata inferiormente su [0, +∞)?', 'β ≥ ' + al, ['β > ' + al, 'solo β = ' + al, 'per ogni β', 'β ≥ 0', 'per nessun β'], 'C = β − ' + al + '. Se C > 0 vince l\'esponenziale verso +∞, se C < 0 verso −∞. Se C = 0 resta la retta, che cresce: anche quel caso va bene.'),
   dom(r, 'Quante soluzioni hanno crescita al più lineare per t → +∞?', 'una sola', ['nessuna', 'infinite', 'due'], 'Solo quella con C = 0, cioè β = ' + al + '.')] };
 }
};

/* ================= equazioni lineari a coefficienti costanti ================= */
function ode(L, f) { var N = ['u', 'u′', 'u″', 'u‴', 'u⁗']; return somma(L.map(function (c, i) { return [c, N[L.length - 1 - i]]; })) + ' = ' + f; }
var F3 = {
 distinte: function (r) {
  var a = ri(r, -3, 3), b = pick(r, [-3, -2, -1, 0, 1, 2, 3].filter(function (x) { return x !== a; })), h = ri(r, 1, 6), d = a - b, f = a === 0 ? fraz(h) : k(h) + ex(a); if (!a && !b) return F3.distinte(r);
  var pa = function (s) { return somma([[s * h, 't' + (a ? '·' + ex(a) : ''), Math.abs(d)]]); }, sg = d > 0 ? 1 : -1, om = 'A' + (a ? '·' + ex(a) : '') + ' + B' + (b ? '·' + ex(b) : '');
  var lim = [a, b].filter(function (x) { return x <= 0; }).length;
  return { testo: 'Si consideri l\'equazione differenziale\n' + ode([1, -(a + b), a * b], f) + '.', dati: { L: [1, -(a + b), a * b], h: h, a: a, b: b }, domande: [
   dom(r, 'Soluzione generale', 'u(t) = ' + om + (sg > 0 ? ' + ' : ' − ') + pa(1), ['u(t) = ' + om + (sg > 0 ? ' − ' : ' + ') + pa(1), 'u(t) = ' + om + ' + ' + (a ? k(h) + ex(a) : 'C'), 'u(t) = ' + om + ' + ' + somma([[h, 't²' + (a ? '·' + ex(a) : ''), 2]])], 'Il polinomio caratteristico ha radici ' + fraz(a) + ' e ' + fraz(b) + '. Il secondo membro ' + (a ? 'è proporzionale a ' + ex(a) : 'è costante e 0 è una radice') + ': risonanza, si cerca ct' + (a ? '·' + ex(a) : '') + '. Sostituendo, c·(' + fraz(a) + ' − ' + par(b) + ') = ' + h + '.'),
   dom(r, 'Soluzione con u(0) = 0 e u′(0) = ' + fraz(h, d), 'u(t) = ' + (sg > 0 ? '' : '−') + pa(1), ['u(t) = ' + (sg > 0 ? '−' : '') + pa(1), 'u(t) = ' + somma([[h, (a ? ex(a) : ''), Math.abs(d)]]) + (b ? ' − ' + somma([[h, ex(b), Math.abs(d)]]) : ' − ' + fraz(h, Math.abs(d))), 'non esiste'], 'La soluzione particolare vale 0 in t = 0 e ha derivata ' + fraz(h, d) + ': verifica già le due condizioni, quindi A = B = 0. Per il teorema di esistenza e unicità è l\'unica.'),
   dom(r, 'Dimensione dello spazio delle soluzioni dell\'equazione omogenea limitate su [0, +∞)', String(lim), ['0', '1', '2', '3'], 'Sono limitate le esponenziali con esponente minore o uguale a 0. Radici: ' + fraz(a) + ' e ' + fraz(b) + '.')] };
 },
 doppia: function (r) {
  var a = pick(r, [-3, -2, -1, 1, 2, 3]), h = ri(r, 1, 7), c = ri(r, 1, 5), E = ex(a), om = '(A + Bt)·' + E;
  return { testo: 'Si consideri l\'equazione differenziale\n' + ode([1, -2 * a, a * a], k(h) + E) + '.', dati: { L: [1, -2 * a, a * a], h: h, a: a, c: c }, domande: [
   dom(r, 'Soluzione generale', 'u(t) = ' + om + ' + ' + somma([[h, 't²·' + E, 2]]), ['u(t) = ' + om + ' + ' + somma([[h, 't²·' + E]]), 'u(t) = ' + om + ' + ' + somma([[h, 't·' + E]]), 'u(t) = A·' + E + ' + B·' + ex(-a) + ' + ' + somma([[h, 't²·' + E, 2]])], 'Radice doppia ' + fraz(a) + ', e il secondo membro è risonante con molteplicità 2: si cerca ct²·' + E + '. Restano 2c = ' + h + '.'),
   dom(r, 'Soluzione dell\'omogenea con u(0) = ' + c + ' e u′(0) = 0', 'u(t) = ' + (c === 1 ? '' : c) + '(1 ' + (a > 0 ? '− ' : '+ ') + k(Math.abs(a)) + 't)·' + E, ['u(t) = ' + (c === 1 ? '' : c) + '(1 ' + (a > 0 ? '+ ' : '− ') + k(Math.abs(a)) + 't)·' + E, 'u(t) = ' + (c === 1 ? '' : c) + E, 'u(t) = ' + (c === 1 ? '' : c) + '(1 + 4t)·' + E], 'A = ' + c + '. La derivata in 0 è B + ' + par(a) + '·A = 0, quindi B = ' + fraz(-a * c) + '.'),
   dom(r, 'Le soluzioni dell\'equazione completa per t → +∞', a > 0 ? 'tendono tutte a +∞' : 'tendono tutte a 0', ['tendono tutte a +∞', 'tendono tutte a 0', 'dipende da A e B', 'non hanno limite'], a > 0 ? 'Il termine con t² ha coefficiente positivo e vince su A + Bt, qualunque siano A e B.' : 'L\'esponenziale decrescente vince su ogni polinomio.')] };
 },
 oscillatore: function (r) {
  var w = ri(r, 1, 5), h = ri(r, 1, 6), z = pick(r, [1, 2, 3, 4, 5, 6].filter(function (x) { return x !== w; })), W = w === 1 ? 't' : '' + w + 't', c = function (f, a) { return f + (a === 't' ? ' t' : '(' + a + ')'); }, om = 'A·' + c('cos', W) + ' + B·' + c('sen', W), Z = z === 1 ? 't' : z + 't', q = w * w - z * z;
  return { testo: 'Si consideri l\'equazione differenziale\nu″ + ' + k(w * w) + 'u = f(t).', dati: { w: w, h: h, z: z }, domande: [
   dom(r, 'Soluzione generale per f(t) = ' + k(h) + c('cos', W), 'u(t) = ' + om + ' + ' + somma([[h, 't·' + c('sen', W), 2 * w]]), ['u(t) = ' + om + ' + ' + somma([[h, 't·' + c('cos', W), 2 * w]]), 'u(t) = ' + om + ' − ' + somma([[h, 't·' + c('sen', W), 2 * w]]), 'u(t) = ' + om + ' + ' + somma([[h, c('cos', W), 2 * w]])], 'La frequenza è quella propria: si cerca t·(p·cos + q·sen). Sostituendo restano 2·' + w + '·q = ' + h + ' e p = 0.'),
   dom(r, 'Per f(t) = ' + k(h) + c('cos', W) + ' quante soluzioni sono limitate su R?', 'nessuna', ['una sola', 'tutte', 'infinite, ma non tutte'], 'Il termine con t cresce in ampiezza e la parte omogenea è limitata: la somma non può essere limitata.'),
   dom(r, 'Una soluzione per f(t) = ' + k(h) + c('cos', Z), 'u(t) = ' + somma([[h, c('cos', Z), q]]), ['u(t) = ' + somma([[-h, c('cos', Z), q]]), 'u(t) = ' + somma([[h, c('sen', Z), q]]), 'u(t) = ' + somma([[h, 't·' + c('sen', Z), 2 * z]]), 'u(t) = ' + somma([[h, c('cos', Z), w * w + z * z]])], 'Fuori risonanza basta c·' + c('cos', Z) + ': c·(' + w * w + ' − ' + z * z + ') = ' + h + '. In questo caso tutte le soluzioni sono limitate.')] };
 },
 quarto: function (r) {
  var a = ri(r, -3, 3), b = ri(r, -3, 3), h = ri(r, 1, 6); if (!a || !b || a >= b) return F3.quarto(r); var q = a * b, om = 'A + Bt + C·' + ex(a) + ' + D·' + ex(b), neg = (a < 0) + (b < 0), pa = somma([[h, 't²', 2 * q]]), S = pa[0] === '−' ? ' − ' + pa.slice(1) : ' + ' + pa, op = pa[0] === '−' ? ' + ' + pa.slice(1) : ' − ' + pa;
  return { testo: 'Si consideri l\'equazione differenziale\n' + ode([1, -(a + b), q, 0, 0], fraz(h)) + '.', dati: { L: [1, -(a + b), q, 0, 0], h: h, a: a, b: b }, domande: [
   dom(r, 'Soluzione generale', 'u(t) = ' + om + S, ['u(t) = ' + om + op, 'u(t) = ' + om + ' + ' + fraz(h, Math.abs(q)), 'u(t) = A + B·' + ex(a) + ' + C·' + ex(b) + S], 'Il polinomio λ²(' + somma([[1, 'λ'], [-a, '']]) + ')(' + somma([[1, 'λ'], [-b, '']]) + ') ha 0 come radice doppia. Il secondo membro è costante, risonante con molteplicità 2: si cerca ct², e ' + fraz(q) + '·2c = ' + h + '.'),
   dom(r, 'Dimensione dello spazio delle soluzioni dell\'omogenea limitate su [0, +∞)', String(1 + neg), ['0', '1', '2', '3', '4'], 'Va bene la costante, va scartata t. Delle esponenziali restano quelle con esponente negativo: ' + neg + '.'),
   dom(r, 'Quali soluzioni dell\'omogenea sono limitate su tutto R?', 'solo le costanti', ['solo quella nulla', 'tutte', 'quelle con B = 0'], 'Ogni esponenziale non costante è illimitata da una parte, e t da tutte e due. Combinazioni non possono compensarsi perché hanno crescite diverse.')] };
 }
};

/* ================= successioni per ricorrenza ================= */
var F4 = {
 omografica: function (r) {
  var b = ri(r, 1, 7), a = r() < 0.7 ? b + ri(r, 1, 6) : ri(r, 1, 8), x0 = pick(r, ['1/2026', '1/100', '1/10']), L = Math.max(0, a - b); if (a === b) return F4.omografica(r);
  var q = a > b ? fraz(b, a) : fraz(a, b);
  return { testo: 'Si consideri la successione\nx_{n+1} = ' + k(a) + 'x_n/(x_n + ' + b + '),   x_0 = ' + x0 + '.', dati: { a: a, b: b, x0: x0 }, domande: [
   dom(r, 'Limite di x_n', fraz(L), [fraz(L ? 0 : b), fraz(a), fraz(L + 1), '+∞', fraz(b + a)], 'Punti fissi: 0 e ' + fraz(a - b) + '. La funzione è crescente per x > 0, quindi la successione è monotona. ' + (a > b ? 'Parte tra 0 e ' + (a - b) + ', dove f(x) > x: cresce verso ' + (a - b) + '.' : 'Per x > 0 si ha f(x) < x: decresce verso 0, unico punto fisso non negativo.')),
   dom(r, 'Limite della radice n-esima di |x_n − ' + fraz(L) + '|', q, ['1', '0', fraz(1, a + b), fraz(b, a + b), q === '1/2' ? '1/3' : '1/2'], 'Criterio rapporto-radice: |x_{n+1} − L|/|x_n − L| tende a f′(L). f′(x) = ' + a * b + '/(x + ' + b + ')², che in ' + fraz(L) + ' vale ' + q + '.'),
   dom(r, 'La serie Σ |x_n − ' + fraz(L) + '|', 'converge', ['diverge', 'è indeterminata', 'converge solo per x_0 abbastanza piccolo'], 'Per il criterio della radice, perché il limite appena trovato è minore di 1.')] };
 },
 quadratica: function (r) {
  var a = ri(r, 0, 4), b = a + ri(r, 1, 5), s = a + b, x1 = a + b > 2 ? pick(r, [1, 2, 3, 4, 5, 6, 7].filter(function (x) { return x < b && x !== a; })) : undefined; if (x1 === undefined || !a && !x1) { a = 1; b = ri(r, 3, 6); s = a + b; x1 = 2; } var x2 = b + ri(r, 1, 3), q = fraz(2 * a, s);
  return { testo: 'Si consideri la successione\nx_{n+1} = (x_n² + ' + a * b + ')/' + s + ',   x_0 = β,   con β ≥ 0.'.replace(' + 0', ''), dati: { a: a, b: b, x1: x1, x2: x2 }, domande: [
   dom(r, 'Limite per β = ' + x1, fraz(a), [fraz(b), '+∞', fraz(s), fraz(a * b + 1), 'non esiste'], 'Punti fissi: ' + a + ' e ' + b + ' (somma ' + s + ', prodotto ' + a * b + '). f è crescente per x ≥ 0 e f(x) < x solo tra i due: ogni β in [0, ' + b + ') porta a ' + a + '.'),
   dom(r, 'Limite per β = ' + x2, '+∞', [fraz(a), fraz(b), fraz(s), 'non esiste'], 'Sopra ' + b + ' si ha f(x) > x: la successione cresce e non ci sono punti fissi più grandi, quindi tende a +∞.'),
   dom(r, 'Per quali β ≥ 0 la successione converge?', 'β ≤ ' + b, ['β < ' + b, 'per ogni β', 'solo β = ' + a + ' e β = ' + b, 'β ≤ ' + s], 'Per β < ' + b + ' tende a ' + a + ', per β = ' + b + ' è costante, per β > ' + b + ' tende a +∞.'),
   dom(r, 'Per β = ' + x1 + ', limite della radice n-esima di |x_n − ' + a + '|', q, ['1', fraz(2 * b, s), fraz(a, s), fraz(1, s), fraz(b, s)].filter(function (x) { return x !== q; }), 'f′(x) = 2x/' + s + ', quindi il rapporto degli errori tende a f′(' + a + ') = ' + q + (a ? ' < 1.' : ': la convergenza è più veloce di ogni geometrica.'))] };
 },
 lenta: function (r) {
  var A = pick(r, [['sen x_n', '√(3/n)', 2, 3, '1/3'], ['arctg x_n', '√(3/(2n))', 2, 1.5, '2/3'], ['log(1 + x_n)', '2/n', 1, 2, '1/2'], ['x_n/(1 + x_n)', '1/n', 1, 1, '1'], ['x_n/√(1 + x_n²)', '1/√n', 2, 1, '1'], ['1 − e^{−x_n}', '2/n', 1, 2, '1/2'], ['x_n/(1 + 3x_n)', '1/(3n)', 1, 1 / 3, '3'], ['x_n/√(1 + 4x_n²)', '1/(2√n)', 2, 0.25, '4']]), x0 = pick(r, ['1', '1/2', '2', '3', '1/2026']), e = A[2];
  return { testo: 'Si consideri la successione\nx_{n+1} = ' + A[0] + ',   x_0 = ' + x0 + '.', dati: { f: A[0], e: e, l: A[3], x0: x0 }, domande: [
   dom(r, 'Come tende a 0?', 'x_n è asintotica a ' + A[1], ['x_n è asintotica a ' + (e === 2 ? '3/n' : '1/√n'), 'x_n è asintotica a 1/n²', 'più velocemente di ogni potenza di n', 'x_n è asintotica a ' + (e === 2 ? '5/√n' : '5/n')], 'Si studia y_n = 1/x_n' + (e === 2 ? '²' : '') + ': con Taylor y_{n+1} − y_n tende a ' + A[4] + ', e per Cesàro y_n/n ha lo stesso limite.'),
   dom(r, 'Limite della radice n-esima di x_n', '1', ['0', '1/2', 'e', '+∞'], 'Il rapporto x_{n+1}/x_n tende a f′(0) = 1. Coerente con una decrescita da potenza di n.'),
   dom(r, 'Per quali p > 0 converge la serie Σ x_n^p?', 'p > ' + e, ['p > ' + (3 - e), 'per ogni p > 0', 'p ≥ ' + e, 'per nessun p'], 'x_n^p è asintotica a una costante per 1/n^{' + (e === 2 ? 'p/2' : 'p') + '}: confronto con la serie armonica generalizzata.')] };
 },
 crescente: function (r) {
  var c = ri(r, 1, 9), p = pick(r, [1, 2]), x0 = pick(r, ['1', '2', '1/2', '5']), v = p === 1 ? rad(2 * c) : rad3(3 * c), S = p === 1 ? '√n' : '∛n';
  function rad3(n) { var z = Math.round(Math.cbrt(n)); return z * z * z === n ? String(z) : '∛' + n; }
  return { testo: 'Si consideri la successione\nx_{n+1} = x_n + ' + c + '/x_n' + (p === 2 ? '²' : '') + ',   x_0 = ' + x0 + '.', dati: { c: c, p: p, x0: x0 }, domande: [
   dom(r, 'Limite di x_n', '+∞', [String(c), p === 1 ? rad(c) : String(c + 1), '0', 'non esiste'], 'È crescente. Se avesse limite finito L > 0 sarebbe L = L + ' + c + '/L' + (p === 2 ? '²' : '') + ', impossibile.'),
   dom(r, 'Limite di x_n/' + S, v, ['0', '+∞', p === 1 ? rad(3 * c) : rad3(4 * c), p === 1 ? rad(c) : rad3(c), '1/2'], 'y_n = x_n' + (p === 1 ? '²' : '³') + ' cresce a ogni passo di ' + (p + 1) * c + ' più qualcosa che tende a 0. Per Cesàro y_n/n tende a ' + (p + 1) * c + '.'),
   dom(r, 'Per quali q > 0 converge Σ 1/x_n^q?', 'q > ' + (p + 1), ['q > 1', 'per ogni q > 0', 'q ≥ ' + (p + 1), 'q > ' + (p + 2)], 'x_n^q è dell\'ordine di n^{q/' + (p + 1) + '}: serve q/' + (p + 1) + ' > 1.')] };
 }
};

/* ================= funzioni integrali ================= */
var F5 = {
 gauss: function (r) {
  var a = pick(r, [-3, -2, -1, 1, 2]), b = a + ri(r, 1, 4), G = function (c) { return c === 0 ? 't' : '(t ' + (c > 0 ? '− ' : '+ ') + Math.abs(c) + ')'; }; if (!b) b = 1;
  return { testo: 'Sia F(x) = ∫_0^x ' + G(a) + '·' + G(b) + '·e^{−t²} dt.', dati: { a: a, b: b }, domande: [
   dom(r, 'Punti di massimo e minimo locale', 'massimo in x = ' + fraz(a) + ', minimo in x = ' + fraz(b), ['minimo in x = ' + fraz(a) + ', massimo in x = ' + fraz(b), 'massimo in x = 0, nessun minimo', 'nessuno: F è monotona'], 'Per il teorema fondamentale F′(x) è l\'integranda in x: positiva prima di ' + fraz(a) + ', negativa in mezzo, positiva dopo ' + fraz(b) + '.'),
   dom(r, 'Limiti di F per x → ±∞', 'entrambi finiti', ['+∞ da entrambe le parti', '+∞ a destra e −∞ a sinistra', 'non esistono'], 'Il polinomio per e^{−t²} è trascurabile rispetto a 1/t²: l\'integrale improprio converge da tutte e due le parti.'),
   dom(r, 'F su R è', 'limitata e lipschitziana', ['limitata ma non lipschitziana', 'lipschitziana ma non limitata', 'né limitata né lipschitziana'], 'F è continua con limiti finiti, quindi limitata. F′ è continua e tende a 0 a ±∞, quindi limitata: F è lipschitziana.')] };
 },
 estremi: function (r) {
  var m = ri(r, 2, 6), a = ri(r, 1, 3), n = ri(r, 1, 9), K = k(n), l = function (z) { return (n === 1 ? '' : n) + 'log ' + z; };
  return { testo: 'Per x > 0 sia F(x) = ∫_x^{' + m + 'x} ' + (n === 1 ? '' : n) + ex(-a) + '/t dt.', dati: { m: m, a: a, n: n }, domande: [
   dom(r, 'Limite di F(x) per x → 0⁺', l(m), ['0', '+∞', l(m + 1), String(n)], 'Si scrive ' + ex(-a) + ' = 1 + (' + ex(-a) + ' − 1): il primo pezzo dà ' + K + 'log(' + m + 'x/x) = ' + l(m) + ' per ogni x, il secondo ha integranda limitata su un intervallo che si accorcia, quindi tende a 0.'),
   dom(r, 'Derivata di F', 'F′(x) = ' + K + '(' + ex(-a * m, 'x') + ' − ' + ex(-a, 'x') + ')/x', ['F′(x) = ' + K + '(' + ex(-a, 'x') + ' − ' + ex(-a * m, 'x') + ')/x', 'F′(x) = ' + K + '(' + ex(-a * m, 'x') + '/' + m + ' − ' + ex(-a, 'x') + ')/x', 'F′(x) = ' + K + ex(-a * m, 'x') + '/(' + m + 'x)'], 'F′(x) = ' + m + '·f(' + m + 'x) − f(x) con f(t) = ' + (n === 1 ? '' : n) + ex(-a) + '/t: il ' + m + ' davanti si semplifica con quello al denominatore.'),
   dom(r, 'Su (0, +∞) F è', 'strettamente decrescente, con limite 0 a +∞', ['strettamente crescente, con limite +∞', 'strettamente decrescente, con limite −∞', 'crescente e poi decrescente'], ex(-a * m, 'x') + ' < ' + ex(-a, 'x') + ' per x > 0, quindi F′ < 0. A +∞ si ha 0 < F(x) < ' + l(m) + '·' + ex(-a, 'x') + ', che tende a 0.')] };
 },
 taylor: function (r) {
  var a = ri(r, 1, 6), A = pick(r, [['sen(' + k(a) + 't)', 'sen'], ['log(1 + ' + k(a) + 't)', 'log'], ['(' + ex(a) + ' − 1)', 'exp'], ['arctg(' + k(a) + 't)', 'arctg']]), p = pick(r, [2, 3]), P = p === 2 ? 'x²' : 'x³', f = A[0].replace(/t/g, P).replace('arc' + P + 'g', 'arctg'), v = fraz(a, 2);
  if (A[1] === 'exp') f = '(e^{' + k(a) + P + '} − 1)'; if (A[1] === 'arctg') f = 'arctg(' + k(a) + P + ')';
  return { testo: 'Per x ≥ 0 sia F(x) = ∫_0^{' + P + '} ' + A[0] + ' dt.', dati: { a: a, h: A[1], p: p }, domande: [
   dom(r, 'Derivata di F', 'F′(x) = ' + p + (p === 2 ? 'x' : 'x²') + '·' + f, ['F′(x) = ' + f, 'F′(x) = ' + P + '·' + f, 'F′(x) = ' + p + (p === 2 ? 'x' : 'x²') + '·' + A[0].replace('arctg', 'ARC').replace(/t/g, 'x').replace('ARC', 'arctg')], 'Teorema fondamentale e derivata della composta: l\'integranda calcolata in ' + P + ', per la derivata di ' + P + '.'),
   dom(r, 'Limite di F(x)/x^' + 2 * p + ' per x → 0⁺', v, [fraz(a), '0', fraz(a, 4), '+∞', fraz(a, 3)], 'L\'integranda è ' + k(a) + 't + o(t), quindi F(x) = ' + k(a, 2) + '(' + P + ')² + o(x^' + 2 * p + ').'),
   dom(r, 'Per quali α > 0 converge Σ F(1/n^α)?', 'α > 1/' + 2 * p, ['α > 1/' + p, 'α > 1', 'α > ' + 2 * p, 'per ogni α > 0'], 'Per il punto precedente F(1/n^α) è asintotica a ' + k(a, 2) + '1/n^{' + 2 * p + 'α}: serve ' + 2 * p + 'α > 1.')] };
 },
 arco: function (r) {
  var m = ri(r, 1, 5), n = ri(r, 1, 6), L = pi(n, 2 * m), mq = m * m;
  return { testo: 'Sia F(x) = ∫_0^x ' + n + '/(t² + ' + mq + ') dt.', dati: { m: m, n: n }, domande: [
   dom(r, 'Per quali λ l\'equazione F(x) = λ ha soluzione?', '|λ| < ' + L, ['|λ| ≤ ' + L, 'per ogni λ', '|λ| < ' + pi(n, m), '0 ≤ λ < ' + L], 'F è dispari e strettamente crescente, con limite ' + L + ' a +∞ (che non viene raggiunto): l\'immagine è l\'intervallo aperto.'),
   dom(r, 'La più piccola costante di Lipschitz di F', fraz(n, mq), [fraz(n, m), fraz(n, 2 * mq), L, fraz(n + 1, mq), 'non esiste'], 'È il massimo di F′(x) = ' + n + '/(x² + ' + mq + '), raggiunto in x = 0.'),
   dom(r, 'Per x > 0 F è', 'crescente e concava', ['crescente e convessa', 'decrescente e concava', 'decrescente e convessa'], 'F′ > 0 e F′ è decrescente per x > 0. In 0 c\'è un flesso.'),
   dom(r, 'Limite di x·(' + L + ' − F(x)) per x → +∞', fraz(n), ['0', '+∞', fraz(n, m), fraz(n, mq), fraz(n + 1)], 'La differenza è ∫_x^{+∞} ' + n + '/(t² + ' + mq + ') dt, asintotica a ' + n + '/x.')] };
 }
};

var NOMI = { integrali: 'Integrali propri e impropri', cauchy: 'Problemi di Cauchy', lineari: 'Equazioni lineari a coefficienti costanti', ricorrenze: 'Successioni per ricorrenza', funzioni: 'Funzioni integrali' }, TIPI = ['integrali', 'cauchy', 'lineari', 'ricorrenze', 'funzioni'], FAM = { integrali: F1, cauchy: F2, lineari: F3, ricorrenze: F4, funzioni: F5 };
var SCRITTO = [['integrali'], ['cauchy'], ['lineari'], ['ricorrenze', 'funzioni']];
function genera(tipo, seme, fam) { var r = rng(seme), F = FAM[tipo], f = fam || pick(r, Object.keys(F)), e = F[f](r); e.tipo = tipo; e.fam = f; e.titolo = NOMI[tipo]; e.seme = seme; return e; }
function scritto(semi) { return semi.map(function (s, i) { return genera(pick(rng(s + 77), SCRITTO[i]), s); }); }
/* pool: [{ id, b }]; 16 domande, a giro sui blocchi così da toccarli tutti */
function pesca(pool, seme) { var r = rng(seme), B = {}, L = []; mescola(r, pool).forEach(function (x) { (B[x.b] = B[x.b] || []).push(x); }); var nomi = mescola(r, Object.keys(B)); for (var i = 0; L.length < 16 && nomi.some(function (n) { return B[n].length; }); i++) { var q = B[nomi[i % nomi.length]]; if (q.length) L.push(q.pop()); } return mescola(r, L); }
/* giuste e sbagliate → punti (+2, 0, −2), sufficiente da 16 */
function puntiTest(E) { var p = { ok: 0, no: 0, vuote: 0 }; E.forEach(function (x) { if (x === null) p.vuote++; else if (x) p.ok++; else p.no++; }); p.punti = 2 * p.ok - 2 * p.no; p.passa = p.punti >= 16; return p; }
/* scritto: 8 punti a problema divisi tra le domande; vale solo la risposta giusta e giustificata sul foglio */
function puntiProblema(e, ris, gius) { var n = e.domande.length, p = 0; e.domande.forEach(function (q, i) { if (ris[i] === q.ok && gius[i]) p += 8 / n; }); return { p: p, b: 0 }; }
function puntiScritto(Q) { return Math.round(Q.reduce(function (a, q) { return a + q.p; }, 0) * 2) / 2; }
var VERI = ['07/06/2025, p. 208: problemi 2, 3 e 4', '28/06/2025, p. 209: problemi 3 e 4', '19/07/2025, p. 210: problemi 3 e 4', '13/09/2025, p. 211: problemi 3 e 4', '10/01/2026, p. 212: problemi 3 e 4', '31/01/2026, p. 213: problemi 3 e 4', '21/02/2026, p. 214: problema 4'];
g.An2Prove = { TIPI: TIPI, NOMI: NOMI, FAM: FAM, SCRITTO: SCRITTO, VERI: VERI, rng: rng, genera: genera, scritto: scritto, pesca: pesca, puntiTest: puntiTest, puntiProblema: puntiProblema, puntiScritto: puntiScritto };
if (typeof module !== 'undefined') module.exports = g.An2Prove;
})(typeof window !== 'undefined' ? window : globalThis);
