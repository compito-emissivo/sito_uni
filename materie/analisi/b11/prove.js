/* Analisi · Blocco 11 · Problemi del simulatore (window.AnProve).
 * genera(tipo, seme) ricostruisce sempre lo stesso problema dal seme: la prova in corso salva solo i semi (cambiare i generatori cambia le prove in corso).
 * Problema: { tipo, fam, titolo, testo, domande: [{ d, o, ok, s, bonus }], dati } con o = opzioni, ok = indice della giusta, s = svolgimento.
 * Le risposte escono da formule chiuse; tests/simulatore_analisi_b11_test.js le ricalcola in virgola mobile rileggendo il testo.
 * VERE: soluzioni scritte per il sito delle due prove di Meccanica del 2025; i testi non sono riportati (sono nell'eserciziario). */
(function (g) {
'use strict';
var INF = Infinity;
function rng(seed) { var a = (Number(seed) >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
function pick(r, L) { return L[Math.floor(r() * L.length)]; }
function mescola(r, L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x; } return L; }
function mcd(a, b) { return b ? mcd(b, a % b) : Math.abs(a); }
function fraz(p, q) { q = q || 1; if (q < 0) { p = -p; q = -q; } var m = mcd(p, q) || 1; p /= m; q /= m; return (p < 0 ? '−' : '') + Math.abs(p) + (q === 1 ? '' : '/' + q); }
/* coefficiente davanti a una lettera: 1 non si scrive */
function k(n) { return n === 1 ? '' : n === -1 ? '−' : fraz(n); }
/* coefficiente con frazione tra parentesi: '', 3, (1/2), −(8/3) */
function cf(p, q) { var f = fraz(Math.abs(p), q), m = p < 0 ? '−' : ''; return m + (f === '1' ? '' : /\//.test(f) ? '(' + f + ')' : f); }
/* polinomio da [[p, q, esponente], ...] */
function poli(L) { var s = ''; L.forEach(function (z) { var p = z[0], q = z[1], e = z[2]; if (!p) return; var m = fraz(Math.abs(p), q), x = e === 0 ? '' : e === 1 ? 'x' : 'x^' + (e > 9 ? '{' + e + '}' : e); if (x && m === '1') m = ''; else if (x && /\//.test(m)) m = '(' + m + ')'; s += (s ? (p < 0 ? ' − ' : ' + ') : p < 0 ? '−' : '') + m + x; }); return s || '0'; }
/* domanda: la giusta più i primi tre distrattori diversi, in ordine mescolato */
function dom(r, d, giusta, distr, s, bonus) { var L = [giusta]; distr.forEach(function (x) { if (L.length < 4 && L.indexOf(x) < 0) L.push(x); }); var o = mescola(r, L); return { d: d, o: o, ok: o.indexOf(giusta), s: s, bonus: !!bonus }; }
var LIM = ['0', '+∞', '−∞', 'non esiste'];

/* ================= 1 · limiti ================= */
var F1 = {
 radice: function (r) {
  var a = pick(r, [1, 2, 4, 5]), b = ri(r, 2, 4), c = ri(r, 1, 3), n = a * a * (3 - a), v = fraz(n, 2 * b);
  return { testo: 'f(x) = (x·sen(' + k(a) + 'x) − log(1 + ' + k(a) + 'x²))/(∛(1 + ' + b + 'x⁴) − cos(' + k(c) + 'x³))', domande: [
   dom(r, 'Limite di f(x) per x → 0', v, [fraz(-n, 2 * b), fraz(a * a * (3 + a), 2 * b), '0', fraz(n, 6 * b), '+∞'], 'Numeratore: ' + k(a) + 'x² − ' + cf(a * a * a, 6) + 'x⁴ − ' + k(a) + 'x² + ' + cf(a * a, 2) + 'x⁴ + o(x⁴) = ' + cf(n, 6) + 'x⁴ + o(x⁴). Denominatore: ' + cf(b, 3) + 'x⁴ + o(x⁴), perché 1 − cos(' + k(c) + 'x³) è di ordine 6. Il rapporto tende a ' + v + '.'),
   dom(r, 'Limite di f(x) per x → −∞', '0', LIM, 'Il numeratore in modulo è al più |x| + log(1 + ' + k(a) + 'x²), il denominatore cresce come ∛' + b + '·|x|^{4/3}. Poiché 4/3 > 1 il rapporto tende a 0.')] };
 },
 esponenziale: function (r) {
  var a = ri(r, 1, 4), b = ri(r, 1, 4), c = ri(r, 1, 3), n = b * b - 2 * a, v = fraz(n, 2 * c); if (!n) return F1.esponenziale(r);
  return { testo: 'f(x) = (e^{−' + k(a) + 'x²} − cos(' + k(b) + 'x))/(x·arctg(' + k(c) + 'x))', domande: [
   dom(r, 'Limite di f(x) per x → 0', v, [fraz(b * b + 2 * a, 2 * c), fraz(-n, 2 * c), fraz(n, c), '0', '+∞', '1'], 'Numeratore: 1 − ' + k(a) + 'x² − 1 + ' + cf(b * b, 2) + 'x² + o(x²) = ' + cf(n, 2) + 'x² + o(x²). Denominatore: ' + k(c) + 'x² + o(x²).'),
   dom(r, 'Limite di f(x) per x → +∞', '0', LIM, 'Il numeratore è limitato (in modulo al più 2) e il denominatore tende a +∞, perché arctg(' + k(c) + 'x) → π/2.')] };
 },
 logaritmo: function (r) {
  var a = ri(r, 1, 5), b = ri(r, 1, 6), v = fraz(-a * a, b);
  return { testo: 'f(x) = (log(1 + ' + k(a) + 'x) − ' + k(a) + 'sen x)/(√(1 + ' + k(b) + 'x²) − 1)', domande: [
   dom(r, 'Limite di f(x) per x → 0', v, [fraz(a * a, b), fraz(-a * a, 2 * b), '0', fraz(-a, b), '−∞'], 'Numeratore: ' + k(a) + 'x − ' + cf(a * a, 2) + 'x² − ' + k(a) + 'x + o(x²) = −' + cf(a * a, 2) + 'x² + o(x²). Denominatore: ' + cf(b, 2) + 'x² + o(x²).'),
   dom(r, 'Limite di f(x) per x → +∞', '0', LIM, 'Il numeratore cresce come log x più un pezzo limitato, il denominatore come ' + (b === 1 ? '' : b === 4 ? '2' : '√' + b + '·') + 'x.')] };
 },
 gerarchia: function (r) {
  var a = ri(r, 1, 6), b = ri(r, 1, 3), c = ri(r, 1, 3); if (a === 2 * b) a++; var v = fraz(a - 2 * b, c * c);
  return { testo: 'f(x) = (√(1 + ' + k(a) + 'x²) − e^{' + k(b) + 'x²})/(1 − cos(' + k(c) + 'x) + x⁴)', domande: [
   dom(r, 'Limite di f(x) per x → 0', v, [fraz(a + 2 * b, c * c), fraz(a - 2 * b, 2 * c * c), fraz(2 * b - a, c * c), '0', fraz(a - b, c * c), '−∞'], 'Numeratore: ' + cf(a, 2) + 'x² − ' + k(b) + 'x² + o(x²) = ' + cf(a - 2 * b, 2) + 'x² + o(x²). Denominatore: ' + cf(c * c, 2) + 'x² + o(x²).'),
   dom(r, 'Limite di f(x) per x → +∞', '−∞', LIM, 'Vince l\'esponenziale, che ha il segno meno: il numeratore è −e^{' + k(b) + 'x²}(1 + o(1)) e il denominatore cresce come x⁴.')] };
 },
 arcotangente: function (r) {
  var a = ri(r, 1, 4), v = fraz(-2 * a * a * a);
  return { testo: 'f(x) = (arctg(' + k(a) + 'x) − ' + k(a) + 'x)/(x − sen x)', domande: [
   dom(r, 'Limite di f(x) per x → 0', v, [fraz(2 * a * a * a), fraz(-a * a * a, 3), fraz(-a * a * a), '0', '−∞'], 'Numeratore: −' + cf(a * a * a, 3) + 'x³ + o(x³). Denominatore: (1/6)x³ + o(x³).'),
   dom(r, 'Limite di f(x) per x → +∞', fraz(-a), ['0', '−∞', fraz(a), 'non esiste'], 'arctg e sen sono limitate: raccogliendo x restano −' + a + ' sopra e 1 sotto.')] };
 },
 ordine: function (r) {
  var a = ri(r, 1, 4), b = ri(r, 1, 3), c = ri(r, 1, 3), n = a * (3 * b * b - a * a); if (!n) return F1.ordine(r); var m = function (p, q, e) { return 'ordine ' + e + ', parte principale ' + poli([[p, q, e]]); };
  return { testo: 'f(x) = sen(' + k(a) + 'x) − ' + k(a) + 'x·cos(' + k(b) + 'x)', domande: [
   dom(r, 'Ordine di infinitesimo e parte principale di f(x) per x → 0', m(n, 6, 3), [m(-n, 6, 3), m(-a * (3 * b * b + a * a), 6, 3), m(a, 1, 1), m(n, 6, 2)], 'sen(' + k(a) + 'x) = ' + k(a) + 'x − ' + cf(a * a * a, 6) + 'x³ + o(x³) e ' + k(a) + 'x·cos(' + k(b) + 'x) = ' + k(a) + 'x − ' + cf(a * b * b, 2) + 'x³ + o(x³). I termini di grado 1 si cancellano.'),
   dom(r, 'Limite per x → 0 di f(x)/(x·log(1 + ' + k(c) + 'x²))', fraz(n, 6 * c), ['0', fraz(-n, 6 * c), fraz(n, 6), '+∞', fraz(n, 3 * c)], 'Il denominatore è ' + k(c) + 'x³ + o(x³).')] };
 }
};

/* ================= 2 · numero di soluzioni ================= */
/* conta(λ) = numero di soluzioni; prova = valori di λ su cui fare la domanda */
function quante(r, conta, prove, perche) { var L = mescola(r, prove).slice(0, 3).sort(function (a, b) { return a[1] - b[1]; }); return L.map(function (z) { var n = conta(z[1]); return dom(r, 'Numero di soluzioni reali per λ = ' + z[0], String(n), mescola(r, ['0', '1', '2', '3', '4']), perche(z[1], n)); }); }
var F2 = {
 esponenziale: function (r) {
  var p = ri(r, 1, 3), E = Math.exp(p) / Math.pow(p, p), ss = ['e', 'e²/4', 'e³/27'][p - 1], al = [['1/e', 'e²/4', '2e', '1'], ['e²/2', 'e²', '4/e²', '1'], ['e³/9', 'e³/3', '27/e³', '1']][p - 1];
  var conta = function (l) { var n = l > E ? 2 : l === E ? 1 : 0; return n + (p === 2 ? (l > 0 ? 1 : 0) : l < 0 ? 1 : 0); }, pr = p === 1 ? [['−2', -2], ['1', 1], ['2', 2], ['3', 3], ['0', 0], ['10', 10]] : p === 2 ? [['−1', -1], ['0', 0], ['1', 1], ['2', 2], ['10', 10]] : [['−1', -1], ['0', 0], ['1/2', 0.5], ['1', 1], ['5', 5]];
  return { testo: 'Studia, al variare di λ reale, il numero di soluzioni reali dell\'equazione e^x = λ' + ['x', 'x²', 'x³'][p - 1], dati: { p: p }, domande: [dom(r, 'Per quale λ > 0 il numero di soluzioni è diverso sia da quello appena prima sia da quello appena dopo?', 'λ = ' + ss, al.map(function (x) { return 'λ = ' + x; }), 'x = 0 non è soluzione, quindi λ = e^x/' + ['x', 'x²', 'x³'][p - 1] + '. Per x > 0 la derivata si annulla solo in x = ' + p + ', dove c\'è il minimo ' + ss + '.')].concat(quante(r, conta, pr, function (l, n) { return 'Sul ramo x > 0 si scende da +∞ a ' + ss + ' e si risale a +∞. ' + (p === 2 ? 'Sul ramo x < 0 si sale da 0 a +∞: una soluzione per ogni λ > 0.' : 'Sul ramo x < 0 si scende da 0 a −∞: una soluzione per ogni λ < 0.') + ' In tutto per questo λ: ' + n + '.'; })) };
 },
 cubica: function (r) {
  var a = ri(r, 1, 3), c = ri(r, -2, 3), T = 2 * a * a * a, v = function (l) { return [fraz(l), l]; }, tra = function (u, w, sg) { return fraz(u) + sg + 'λ' + sg + fraz(w); }, pr = [v(c - T), v(c + T), v(c), v(c + T - 1), v(c + T + 1), v(c - T - 1)];
  return { testo: 'Studia, al variare di λ reale, il numero di soluzioni reali dell\'equazione x³ − ' + 3 * a * a + 'x' + (c ? (c > 0 ? ' + ' : ' − ') + Math.abs(c) : '') + ' = λ', dati: { a: a, c: c }, domande: [dom(r, 'Per quali λ le soluzioni sono esattamente tre?', tra(c - T, c + T, ' < '), [tra(c - T, c + T, ' ≤ '), tra(c - 3 * a * a, c + 3 * a * a, ' < '), 'λ > ' + fraz(c + T), tra(c - a, c + a, ' < ')], 'La derivata 3x² − ' + 3 * a * a + ' si annulla in ±' + a + ': massimo relativo ' + fraz(c + T) + ' in −' + a + ', minimo relativo ' + fraz(c - T) + ' in ' + a + '. La funzione va a −∞ per x → −∞ e a +∞ per x → +∞.')].concat(quante(r, function (l) { var m = Math.abs(l - c); return m < T ? 3 : m === T ? 2 : 1; }, pr, function (l) { var m = Math.abs(l - c); return m === T ? 'La retta tocca il grafico in un punto di massimo o minimo relativo e lo taglia in un altro.' : m < T ? 'La retta sta tra il minimo e il massimo relativo e taglia i tre tratti monotoni.' : 'La retta sta fuori dalla fascia tra ' + fraz(c - T) + ' e ' + fraz(c + T) + ': taglia un tratto solo.'; })) };
 },
 potenze: function (r) {
  var p = pick(r, [3, 5, 9]), P = p + 1, A = { 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 9: '⁹', 10: '^{10}' }, m = -p / P * Math.pow(P, -1 / p), w = function (n, e) { return '−' + n + '·' + P + '^{' + e + '}'; };
  return { testo: 'Studia, al variare di λ reale, il numero di soluzioni reali dell\'equazione λx' + A[P] + ' + x' + A[p] + ' = 1', dati: { p: p }, domande: [dom(r, 'Per quale valore m non ci sono soluzioni se e solo se λ < m?', w(p, '−' + P + '/' + p), [w(p, '−1/' + p), '0', '−1', w(p, '−1')], 'x = 0 non è soluzione: si pone t = 1/x ≠ 0 e l\'equazione diventa λ = t^{' + P + '} − t. Il minimo è in t = ' + P + '^{−1/' + p + '} e vale −(' + p + '/' + P + ')·' + P + '^{−1/' + p + '}, circa ' + m.toFixed(3).replace('-', '−').replace('.', ',') + '.')].concat(quante(r, function (l) { return l < m ? 0 : l === 0 ? 1 : 2; }, [['−1', -1], ['−1/10', -0.1], ['0', 0], ['1', 1], ['5', 5]], function (l) { return l < m ? 't^{' + P + '} − t non scende mai sotto il suo minimo.' : l === 0 ? 't^{' + P + '} = t dà t = 1 e t = 0, ma t = 0 non corrisponde a nessun x: resta x = 1.' : 'La retta y = λ taglia i due rami di t^{' + P + '} − t, e nessuna delle due soluzioni è t = 0.'; })) };
 },
 logaritmo: function (r) {
  var p = ri(r, 1, 4), M = 1 / (p * Math.E), ss = '1/' + (p === 1 ? '' : p) + 'e', X = ['x', 'x²', 'x³', 'x⁴'][p - 1], pr = [['−1', -1], ['0', 0], ['1/20', 0.05], ['1/2', 0.5], ['1', 1]];
  return { testo: 'Studia, al variare di λ reale, il numero di soluzioni reali dell\'equazione log x = λ' + X, dati: { p: p }, domande: [dom(r, 'Per quali λ l\'equazione ha almeno una soluzione?', 'λ ≤ 1/(' + (p === 1 ? '' : p) + 'e)', ['λ < 1/(' + (p === 1 ? '' : p) + 'e)', '0 < λ ≤ 1/(' + (p === 1 ? '' : p) + 'e)', 'λ ≤ ' + (p === 1 ? '' : p) + 'e', 'λ ≤ 0'], 'λ = log x/' + X + ' con x > 0. La derivata si annulla in x = e' + (p === 1 ? '' : '^{1/' + p + '}') + ', dove c\'è il massimo ' + ss.replace(/\/(.*)$/, '/($1)') + '; per x → 0⁺ si va a −∞, per x → +∞ a 0 da sopra.')].concat(quante(r, function (l) { return l > M ? 0 : l > 0 ? 2 : 1; }, pr, function (l) { return l > M ? 'λ è maggiore del massimo.' : l > 0 ? 'λ sta tra 0 e il massimo: una soluzione prima del punto di massimo e una dopo.' : 'Per λ ≤ 0 si incontra solo il tratto crescente: dopo il massimo la funzione resta positiva.'; })) };
 },
 arcotangente: function (r) {
  var a = ri(r, 1, 5), pr = [['−1', -1], ['0', 0], [fraz(a, 2), a / 2], [fraz(a), a], [fraz(a + 1), a + 1]];
  return { testo: 'Studia, al variare di λ reale, il numero di soluzioni reali dell\'equazione arctg(' + k(a) + 'x) = λx', dati: { a: a }, domande: [dom(r, 'Per quali λ le soluzioni sono tre?', '0 < λ < ' + a, ['0 ≤ λ ≤ ' + a, 'λ > ' + a, '0 < λ < ' + (a === 1 ? 2 : 1), '|λ| < ' + a, '0 < λ ≤ ' + a], 'x = 0 è sempre soluzione. Per x ≠ 0 si studia arctg(' + k(a) + 'x)/x, che è pari, strettamente decrescente per x > 0, tende a ' + a + ' in 0 e a 0 all\'infinito.')].concat(quante(r, function (l) { return l > 0 && l < a ? 3 : 1; }, pr, function (l) { return l > 0 && l < a ? 'Oltre a x = 0 ci sono due soluzioni opposte.' : 'arctg(' + k(a) + 'x)/x non vale mai λ: resta solo x = 0.'; })) };
 },
 disuguaglianza: function (r) {
  var b = ri(r, 1, 3), a = 2 * b * b, q = b + ri(r, 1, 2), L = function (n, m, x) { return x === 1 ? String(n) : n + ' − ' + (m === 1 ? '' : m) + 'log ' + x; }, c = L(b * b, a, b);
  return { testo: 'f(x) = x² − ' + a + 'log x, definita per x > 0', dati: { b: b, q: q }, domande: [
   dom(r, 'La più grande costante c per cui f(x) ≥ c per ogni x > 0', c, [L(a * a, a, a), '0', L(b * b, b, b === 1 ? 2 : b), String(a), '1'], 'f′(x) = 2x − ' + a + '/x si annulla solo in x = ' + b + ', prima è negativa e poi positiva: lì c\'è il minimo.'),
   dom(r, 'La più grande costante c per cui f(x) ≥ c per ogni x ≥ ' + q, L(q * q, a, q), [c, L(q * q, a, q + 1), String(q * q), L(q, a, q)], 'Per x ≥ ' + q + ' la funzione è crescente, quindi il minimo è in x = ' + q + '.'),
   dom(r, 'Numero di soluzioni di f(x) = ' + (b * b + 1), '2', ['0', '1', '3'], 'f tende a +∞ per x → 0⁺ e per x → +∞, è monotona ai due lati di ' + b + ' e il minimo è minore di ' + (b * b + 1) + '.')] };
 }
};

/* ================= 3 · serie ================= */
var V1 = ['converge', 'diverge a +∞', 'diverge a −∞', 'è indeterminata'], V2 = ['converge assolutamente', 'converge, ma non assolutamente', 'non converge', 'diverge a +∞'];
var F3 = {
 radice: function (r) {
  var q = ri(r, 2, 3), c = ri(r, 2, 9), h = ri(r, 1, 9), al = [1, 2, pick(r, [3, 4, 5])];
  return { testo: 'Considera la serie Σ (√(n^α + ' + c + ') − n)/(n' + (q === 2 ? '²' : '³') + ' + ' + h + '), con n da 1 a +∞', dati: { q: q, c: c, h: h }, domande: mescola(r, al).map(function (a) {
   var v = a === 2 ? 0 : a < 2 ? (q > 2 ? 0 : 2) : q - a / 2 > 1 ? 0 : 1, e = fraz(2 * q - a, 2);
   return dom(r, 'Comportamento per α = ' + a, V1[v], V1, a === 2 ? 'Razionalizzando, il numeratore è ' + c + '/(√(n² + ' + c + ') + n), cioè circa ' + (c % 2 ? c + '/(2n)' : c / 2 + '/n') + '. Il termine è confrontabile con 1/n^' + (q + 1) + '.' : a < 2 ? 'Domina −n: il termine è confrontabile con −1/n' + (q === 2 ? '' : '²') + '.' : 'Domina n^{' + fraz(a, 2) + '}: il termine è confrontabile con ' + (e === '0' ? 'la costante 1, quindi non tende a 0.' : '1/n^{' + e + '}.')); }) };
 },
 arcotangente: function (r) {
  var b = ri(r, 0, 2), A = ri(r, 2, 5), w = b ? 1 : 0, rag = b === 0 ? 'Il termine è confrontabile con 1/n²' : b === 1 ? 'Il termine è confrontabile con 1/n' : 'Il termine non tende a 0';
  return { testo: 'Considera, per a > 0, la serie Σ ' + ['', 'n·', 'n²·'][b] + 'arctg(1/(n² + a^n)), con n da 1 a +∞', dati: { b: b }, domande: [
   dom(r, 'Comportamento per a = 1/' + A, V1[w], V1, 'a^n → 0, quindi il denominatore è circa n². ' + rag + '.'),
   dom(r, 'Comportamento per a = ' + A, V1[0], V1, 'Il termine è al più ' + ['', 'n', 'n²'][b] + (b ? '/' : '1/') + A + '^n, e il criterio del rapporto dà ' + fraz(1, A) + ' < 1.'),
   dom(r, 'Per quali a > 0 la serie converge?', b === 0 ? 'per ogni a > 0' : 'a > 1', ['a ≥ 1', 'per ogni a > 0', 'a > 1', 'a < 1', 'per nessun a > 0'], (b === 0 ? 'Il termine è sempre al più 1/n².' : 'Per a ≤ 1 vale il primo caso (per a = 1 il denominatore è n² + 1), per a > 1 il secondo.'))] };
 },
 alterna: function (r) {
  var p = ri(r, 1, 2), h = ri(r, 1, 9), N = ['', 'n', 'n²'][p], cas = [[fraz(p), p, 2], [fraz(2 * p + 1, 2), p + 0.5, 1], [fraz(p + 1), p + 1, 1], [fraz(p + 2), p + 2, 0]];
  return { testo: 'Considera, per a > 0, la serie Σ (−1)^n·' + N + '/(n^a + ' + h + '), con n da 1 a +∞', dati: { p: p, h: h }, domande: mescola(r, cas).slice(0, 3).map(function (z) { return dom(r, 'Comportamento per a = ' + z[0], V2[z[2]], V2, z[2] === 2 ? 'Il termine non tende a 0: in modulo tende a 1.' : z[2] === 1 ? 'In modulo è confrontabile con 1/n' + (z[1] - p === 1 ? '' : '^{1/2}') + ', la cui serie diverge. ' + N + '/(n^{' + z[0] + '} + ' + h + ') tende a 0 ed è decrescente da un certo n in poi: converge per Leibniz.' : 'In modulo è confrontabile con 1/n².'); }).concat([dom(r, 'Per quali a la serie converge assolutamente?', 'a > ' + (p + 1), ['a > ' + p, 'a ≥ ' + (p + 1), 'a > 1/2', 'a > 0', 'a > ' + (p + 2)], 'In modulo il termine è confrontabile con 1/n^{a − ' + p + '}: serve a − ' + p + ' > 1.')]) };
 },
 potenze: function (r) {
  var c = ri(r, 2, 6), s = pick(r, [0.5, 1, 2]), D = { 0.5: '√n·', 1: 'n·', 2: 'n²·' }[s], u = { 0.5: '1/√n', 1: '1/n', 2: '1/n²' }[s];
  return { testo: 'Considera, al variare di x reale, la serie Σ x^n/(' + D + c + '^n), con n da 1 a +∞', dati: { c: c, s: s }, domande: [
   dom(r, 'Comportamento per x = ' + c, V1[s > 1 ? 0 : 1], V1, 'Diventa la serie di ' + u + '.'),
   dom(r, 'Comportamento per x = −' + c, V2[s > 1 ? 0 : 1], V2, 'Diventa la serie di (−1)^n·' + u + ': converge per Leibniz' + (s > 1 ? ', e anche in modulo.' : ', ma in modulo diverge.')),
   dom(r, 'Comportamento per x = ' + (c + 1), V1[1], V1, 'Il termine è positivo e tende a +∞.'),
   dom(r, 'Per quali x la serie converge?', '−' + c + ' ≤ x ' + (s > 1 ? '≤ ' : '< ') + c, ['−' + c + ' < x < ' + c, '−' + c + ' ≤ x ≤ ' + c, '−' + c + ' ≤ x < ' + c, '−' + c + ' < x ≤ ' + c], 'Il raggio è ' + c + '; i due estremi si guardano a parte.')] };
 },
 coseno: function (r) {
  var b = ri(r, 1, 3), S = fraz(b + 1, 2), N = ['', 'n', 'n²', 'n³'][b], al = [[S, 0], [fraz(b + 2, 2), 1], [fraz(b, 2), 0], [fraz(b + 1), 1]];
  return { testo: 'Considera, per α > 0, la serie Σ ' + N + '·(1 − cos(1/n^α)), con n da 1 a +∞', dati: { b: b }, domande: mescola(r, al).slice(0, 2).map(function (z) { return dom(r, 'Comportamento per α = ' + z[0], V1[z[1] ? 0 : 1], V1, '1 − cos t è circa t²/2: il termine è confrontabile con ' + N + '/n^{2α}' + (z[1] ? ', con esponente totale maggiore di 1.' : z[0] === S ? ' = 1/n.' : ', che non tende a 0.')); }).concat([dom(r, 'Per quali α > 0 la serie converge?', 'α > ' + S, ['α ≥ ' + S, 'α > ' + (b + 1), 'α > ' + fraz(b, 2), 'α > 1/2', 'per ogni α > 0'], 'Serve 2α − ' + b + ' > 1.')]) };
 }
};

/* ================= 4 · una funzione, molte domande ================= */
var GL = ['ha minimo, non ha massimo e non è surgettiva', 'è surgettiva', 'ha massimo, non ha minimo e non è surgettiva', 'è limitata'], ST = ['punto di minimo relativo', 'punto di massimo relativo', 'punto di flesso a tangente orizzontale', 'punto non stazionario'];
var F4 = {
 coseno: function (r) {
  var A = ri(r, 1, 4), a = ri(r, 1, 2), b = ri(r, 1, 3), c4 = 2 * b - A * a * a, q = ri(r, 2, 4), Kn = q * q * q; if (!c4) return F4.coseno(r);
  var P = function (u, v) { return poli([[A, 1, 0], [u, 2, 4], [v, 3, 6]]); }, D = [
   dom(r, 'Polinomio di Taylor di grado 6 con centro in 0', P(c4, -b * b * b), [P(2 * b + A * a * a, -b * b * b), P(c4, b * b * b), P(c4, -b), P(-A * a * a, b * b * b)], k(A) + 'cos(' + k(a) + 'x²) = ' + A + ' − ' + cf(A * a * a, 2) + 'x⁴ + o(x⁶) e x³·arctg(' + k(b) + 'x) = ' + k(b) + 'x⁴ − ' + cf(b * b * b, 3) + 'x⁶ + o(x⁶).'),
   dom(r, 'Derivata sesta in x = 0', fraz(-240 * b * b * b), [fraz(-b * b * b, 3), fraz(240 * b * b * b), fraz(-120 * b * b * b), '0'], 'È 6! = 720 per il coefficiente di x⁶.'),
   dom(r, 'Come funzione da ℝ a ℝ, g', GL[0], GL, 'Per x → ±∞ il primo pezzo è limitato e x³·arctg(' + k(b) + 'x) → +∞ da tutte e due le parti. g è continua: per la versione di Weierstrass con i limiti agli estremi ha minimo, quindi non prende i valori più piccoli.'),
   dom(r, 'Il punto x = 0 è un', ST[c4 > 0 ? 0 : 1], ST, 'g(x) = ' + A + ' ' + (c4 > 0 ? '+' : '−') + ' ' + cf(Math.abs(c4), 2) + 'x⁴ + o(x⁴): vicino a 0 si sta ' + (c4 > 0 ? 'sopra' : 'sotto') + ' il valore ' + A + '.')];
  if (c4 < 0) D.push(dom(r, 'Quante soluzioni di g(x) = ' + A + ' si possono garantire con il teorema degli zeri, contando x = 0?', 'almeno 3', ['almeno 1', 'almeno 2', 'infinite'], 'Vicino a 0 g è minore di ' + A + ', per x → ±∞ tende a +∞: c\'è una soluzione positiva e una negativa, oltre a x = 0.'));
  D.push(dom(r, 'c_n è una successione di numeri positivi con g(c_n) = ' + Kn + '^n. Per quali x converge Σ c_n·x^n?', '|x| < 1/' + q, ['|x| ≤ 1/' + q, '|x| < 1/' + Kn, '|x| < ' + q, 'per ogni x reale'], 'c_n → +∞ e g(c_n) è circa (π/2)·c_n³, quindi c_n è circa una costante per ' + q + '^n. Il raggio è 1/' + q + ' e agli estremi il termine non tende a 0.', true));
  return { testo: 'g(x) = ' + k(A) + 'cos(' + k(a) + 'x²) + x³·arctg(' + k(b) + 'x)', dati: { A: A, q: q }, domande: D };
 },
 esponenziale: function (r) {
  var a = ri(r, 1, 3), b = pick(r, [-3, -2, -1, 1, 2, 3]), n = a * a * a + a - 6 * b, P = function (u, v) { return poli([[1, 1, 0], [u, 2, 2], [v, 6, 3]]); }, a4 = a * a * a * a, D = [
   dom(r, 'Polinomio di Taylor di grado 3 con centro in 0', P(a * a, n), [P(a * a, a * a * a - a - 6 * b), P(2 * a * a, n), P(a * a, a * a * a + a + 6 * b), P(a * a, a * a * a - 6 * b)], 'e^{' + k(a) + 'x} = 1 + ' + k(a) + 'x + ' + cf(a * a, 2) + 'x² + ' + cf(a * a * a, 6) + 'x³ + o(x³) e ' + k(a) + 'sen x = ' + k(a) + 'x − ' + cf(a, 6) + 'x³ + o(x³).'),
   dom(r, 'Derivata quarta in x = 0', fraz(a4), [fraz(a4, 24), fraz(a4 - a), '0', fraz(a4 + a), fraz(n)], 'sen x e x³ non hanno termini di grado 4: resta il coefficiente ' + fraz(a4, 24) + ' dell\'esponenziale, per 4! = 24.'),
   dom(r, 'Come funzione da ℝ a ℝ, h', GL[b > 0 ? 0 : 1], GL, b > 0 ? 'Per x → +∞ vince l\'esponenziale, per x → −∞ vince −' + k(b) + 'x³: h → +∞ da tutte e due le parti ed è continua, quindi ha minimo.' : 'h → +∞ per x → +∞ e h → −∞ per x → −∞ (vince ' + k(-b) + 'x³). È continua: prende tutti i valori.'),
   dom(r, 'Il punto x = 0 è un', ST[0], ST, 'h(x) = 1 + ' + cf(a * a, 2) + 'x² + o(x²): i termini di grado 1 si cancellano e il coefficiente di x² è positivo.')];
  if (b < 0) D.push(dom(r, 'Quante soluzioni di h(x) = 1 si possono garantire con il teorema degli zeri, contando x = 0?', 'almeno 2', ['almeno 1', 'almeno 3', 'infinite'], 'Vicino a 0 h è maggiore di 1 e per x → −∞ tende a −∞: c\'è una soluzione negativa, oltre a x = 0.'));
  D.push(dom(r, 'x_n → +∞ e h(x_n) = n per ogni n abbastanza grande. Limite di x_n/log n', fraz(1, a), [fraz(a), '0', '+∞', fraz(1, a + 1)], 'h(x_n) = e^{' + k(a) + 'x_n}(1 + o(1)) = n: passando ai logaritmi ' + k(a) + 'x_n = log n + o(1).', true));
  return { testo: 'h(x) = e^{' + k(a) + 'x} − ' + k(a) + 'sen x ' + (b > 0 ? '− ' : '+ ') + k(Math.abs(b)) + 'x³', dati: { a: a, b: b }, domande: D };
 },
 seno: function (r) {
  var a = ri(r, 1, 4), b = ri(r, 1, 4); if (a === b) return F4.seno(r); var n = b * b * b - 3 * a * a, P = function (u, v) { return poli([[u, 1, 2], [v, 6, 4]]); };
  return { testo: 'f(x) = log(1 + ' + k(a) + 'x²) − x·sen(' + k(b) + 'x)', dati: { a: a, b: b }, domande: [
   dom(r, 'Polinomio di Taylor di grado 4 con centro in 0', P(a - b, n), [P(a + b, n), P(a - b, -n), P(a - b, -b * b * b - 3 * a * a), P(a - b, b * b * b - 6 * a * a)], 'log(1 + ' + k(a) + 'x²) = ' + k(a) + 'x² − ' + cf(a * a, 2) + 'x⁴ + o(x⁴) e x·sen(' + k(b) + 'x) = ' + k(b) + 'x² − ' + cf(b * b * b, 6) + 'x⁴ + o(x⁴).'),
   dom(r, 'Derivata quarta in x = 0', fraz(4 * n), [fraz(n, 6), fraz(-4 * n), '0', fraz(n)], 'È 4! = 24 per il coefficiente di x⁴.'),
   dom(r, 'Come funzione da ℝ a ℝ, f', GL[1], GL, 'x·sen(' + k(b) + 'x) prende valori vicini a x e a −x per x grandi, mentre il logaritmo cresce molto più piano di x: limsup = +∞ e liminf = −∞. f è continua, quindi prende tutti i valori.'),
   dom(r, 'Il punto x = 0 è un', ST[a > b ? 0 : 1], ST, 'f(x) = ' + poli([[a - b, 1, 2]]) + ' + o(x²).'),
   dom(r, 'L\'equazione f(x) = λ ha infinite soluzioni', 'per ogni λ reale', ['solo per λ = 0', 'per nessun λ', 'solo per |λ| < 1', 'solo per λ > 0'], 'È il teorema degli zeri generalizzato, con limsup = +∞ e liminf = −∞ per x → +∞.'),
   dom(r, 'limsup di f(x)/x per x → +∞', '1', ['0', '+∞', b === 1 ? '2' : String(b), fraz(a - b)], 'log(1 + ' + k(a) + 'x²)/x → 0 e limsup(−sen(' + k(b) + 'x)) = 1. Quando un pezzo ha limite, il limsup della somma è la somma.', true)] };
 }
};

var NOMI = { limiti: 'Limiti e parti principali', soluzioni: 'Numero di soluzioni e disuguaglianze', serie: 'Serie con un parametro', funzione: 'Una funzione, molte domande' }, TIPI = ['limiti', 'soluzioni', 'serie', 'funzione'], FAM = { limiti: F1, soluzioni: F2, serie: F3, funzione: F4 };
function genera(tipo, seme, fam) { var r = rng(seme), F = FAM[tipo], L = Object.keys(F), f = fam || pick(r, L), e = F[f](r); e.tipo = tipo; e.fam = f; e.titolo = NOMI[tipo]; e.seme = seme; return e; }

/* ================= test di 16 domande ================= */
/* pool: [{ id, b, vf }]; 8 vero/falso e 8 a scelta multipla, a giro sui blocchi così da toccarne il più possibile */
function pesca(pool, seme) {
 var r = rng(seme), out = []; [true, false].forEach(function (vf) { var B = {}, L = []; mescola(r, pool.filter(function (x) { return x.vf === vf; })).forEach(function (x) { (B[x.b] = B[x.b] || []).push(x); }); var nomi = mescola(r, Object.keys(B)); for (var i = 0; L.length < 8 && nomi.some(function (n) { return B[n].length; }); i++) { var q = B[nomi[i % nomi.length]]; if (q.length) L.push(q.pop()); } out = out.concat(mescola(r, L)); }); return out;
}
/* giuste e sbagliate → punti (+2, 0, −2), sufficiente da 16 */
function puntiTest(E) { var p = { ok: 0, no: 0, vuote: 0 }; E.forEach(function (x) { if (x === null) p.vuote++; else if (x) p.ok++; else p.no++; }); p.punti = 2 * p.ok - 2 * p.no; p.passa = p.punti >= 16; return p; }
/* scritto: 8 punti a problema divisi tra le domande normali; vale solo la risposta giusta e giustificata sul foglio. La bonus aggiunge 2 punti, fino a 32 in tutto. */
function puntiProblema(e, ris, gius) { var n = e.domande.filter(function (q) { return !q.bonus; }).length, p = 0, b = 0; e.domande.forEach(function (q, i) { if (ris[i] === q.ok && gius[i]) { if (q.bonus) b += 2; else p += 8 / n; } }); return { p: p, b: b }; }
function puntiScritto(Q) { return Math.min(32, Math.round(Q.reduce(function (a, q) { return a + q.p + q.b; }, 0) * 2) / 2); }

/* ================= prove vere (Meccanica, 2025) ================= */
var VERE = [
 { n: 'Prova in itinere del 25 gennaio 2025', p: 206, e: [
  { t: '1', b: ['b6', 'b4'], s: '(a) Il limite è 1. Al numeratore x·sen x = x² − x⁴/6 + o(x⁴) e log(1 + x²) = x² − x⁴/2 + o(x⁴): resta x⁴/3. Al denominatore la radice dà x⁴/3 e il coseno contribuisce solo dal grado 6.\n(b) Il limite è 0. Il numeratore in modulo è al più |x| + log(1 + x²), il denominatore cresce come |x|^{4/3}.' },
  { t: '2', b: ['b9'], s: 'x = 0 non è soluzione. Con t = 1/x si ottiene λ = t⁸ − t, t ≠ 0. Il minimo è in t = 8^{−1/7} e vale m = −7·8^{−8/7}, circa −0,65.\nλ < m: nessuna soluzione. λ = m: una. m < λ < 0: due. λ = 0: una (x = 1, perché t = 0 è escluso). λ > 0: due.' },
  { t: '3', b: ['b7'], s: '(a) Diverge a +∞: il termine tende a 1.\n(b) Diverge a −∞: domina −n, il termine è confrontabile con −1/n.\n(c) Converge: razionalizzando il numeratore è circa 3/(2n), il termine è confrontabile con 1/n³.' },
  { t: '4', b: ['b6', 'b8', 'b10'], s: '(a) 3 − x⁸/2. Il coseno dà 3 − (3/2)x⁸, il secondo pezzo dà x⁸.\n(b) No: g è continua e tende a +∞ per x → +∞ e per x → −∞, quindi ha minimo.\n(c) x = 0 è soluzione. Vicino a 0 g(x) = 3 − x⁸/2 + o(x⁸) < 3 e all\'infinito g → +∞: per il teorema degli zeri ce n\'è una positiva e una negativa.\n(d) (8/3)·14!. Il coefficiente di x^{14} è 3 (dal doppio prodotto nel coseno) meno 1/3 (dal termine −t³/3 dell\'arcotangente).\n(e) c_n → +∞ e (π/2)c_n⁵ è circa 2025^n: il raggio è 2025^{−1/5}. Agli estremi il termine non tende a 0, quindi converge per |x| < 2025^{−1/5}.' } ] },
 { n: 'Prova in itinere del 15 febbraio 2025', p: 207, e: [
  { t: '1', b: ['b8', 'b9'], s: 'f′(x) = 2x − 1/x è negativa prima di 1/√2 e positiva dopo.\n(a) Per x ≥ 1 f è crescente e f(1) = 1.\n(b) Il minimo su x > 0 è f(1/√2) = 1/2 + (log 2)/2 = log √(2e).' },
  { t: '2', b: ['b7'], s: 'Converge se e solo se a > 1.\nSe a ≤ 1 il denominatore è circa n² e il termine è confrontabile con 1/n. Se a > 1 il termine è al più n/a^n, che converge per il criterio del rapporto.' },
  { t: '3', b: ['b4', 'b6'], s: '(a) +∞: gli esponenti sono x²·log(1 + x) e x·log(1 + x²), e il primo cresce molto di più.\n(b) Ordine 4, parte principale −x⁴/2: x²·log(1 + x) = x³ − x⁴/2 + o(x⁴), x·log(1 + x²) = x³ + o(x⁴); i quadrati degli esponenti hanno grado 6.\n(c) Ordine 1, parte principale (2log 2 − 1)(x − 1). g(1) = 0 e g′(1) = (4log 2 + 1) − (2log 2 + 2), diversa da 0.' },
  { t: '4', b: ['b8', 'b9'], s: '(a) Sì: h → +∞ per x → +∞ (vince l\'esponenziale) e per x → −∞ (vince −x^{77}), ed è continua.\n(b) h′(0) = 1 − 1 = 0 e h″(0) = 1 > 0: minimo relativo.\n(c) h(0) = 1 > 0, h(2) < 0 perché 2^{77} è molto più grande di e², e h → +∞: una soluzione tra 0 e 2 e una dopo 2.\n(d) Sì, strettamente decrescente. e^x·(1 + x²) è crescente (derivata e^x·(1 + x)²) e vale 1 in 0: per x < 0 si ha e^x < 1/(1 + x²), quindi h′(x) < −77x^{76} < 0.' } ] }
];

g.AnProve = { TIPI: TIPI, NOMI: NOMI, FAM: FAM, V1: V1, V2: V2, GL: GL, ST: ST, VERE: VERE, rng: rng, genera: genera, pesca: pesca, puntiTest: puntiTest, puntiProblema: puntiProblema, puntiScritto: puntiScritto, INF: INF };
if (typeof module !== 'undefined') module.exports = g.AnProve;
})(typeof window !== 'undefined' ? window : globalThis);
