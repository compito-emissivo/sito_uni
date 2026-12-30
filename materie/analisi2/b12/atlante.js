/* Laboratori del Blocco 12 (integrali): somme sotto e sopra, funzione integrale, palestra delle primitive.
 * Impaginazione in materie/analisi/core/banco.js. Test: tests/atlante_analisi2_b12_test.js. */
(function (g) {
'use strict';
var nodo = typeof require !== 'undefined' && typeof module !== 'undefined';
var B = g.AnBanco || (nodo ? require('../../analisi/core/banco.js') : null), N = g.FisNum || (nodo ? require('../../fisica/core/num.js') : null), R = g.AnGraf || (nodo ? require('../../analisi/core/grafico.js') : null), U = g.FisUI || (nodo ? require('../../fisica/core/ui.js') : null), COL = R.COL;
var fmt = function (x, c) { return N.fmt(Math.abs(x) < 1e-12 ? 0 : x, c || 4); }, rnd = U.rnd, pick = U.pick;

/* funzioni del catalogo: f, una primitiva P, intervallo di partenza, vista */
var FUN = {
 quad: { t: 'x²', f: function (x) { return x * x; }, P: function (x) { return x * x * x / 3; }, a: 0, b: 1, v: [-0.4, 2.4, -0.6, 4.4] },
 retta: { t: 'x − 1', f: function (x) { return x - 1; }, P: function (x) { return x * x / 2 - x; }, a: 0, b: 3, v: [-1.4, 4.4, -2.4, 3.4] },
 cubica: { t: 'x³ − 3x', f: function (x) { return x * x * x - 3 * x; }, P: function (x) { return Math.pow(x, 4) / 4 - 1.5 * x * x; }, a: -1, b: 2, v: [-2.6, 2.6, -3.6, 3.6] },
 sen: { t: 'sen x', f: Math.sin, P: function (x) { return -Math.cos(x); }, a: 0, b: 6, v: [-1, 7.5, -1.8, 1.8] },
 exp: { t: 'e^{x}', f: Math.exp, P: Math.exp, a: 0, b: 1, v: [-2.4, 2.4, -1, 6] },
 inv: { t: '1/x', f: function (x) { return x > 0 ? 1 / x : NaN; }, P: Math.log, a: 1, b: 3, v: [-0.4, 5.4, -1, 3.4], pos: 0.25 },
 salto: { t: '0 su [0, 1], 2 dopo 1', f: function (x) { return x <= 1 ? 0 : 2; }, P: function (x) { return x <= 1 ? 0 : 2 * (x - 1); }, a: 0, b: 2, v: [-0.6, 3.4, -1, 3.4] }
};
var OPZ = Object.keys(FUN).map(function (k) { return [k, FUN[k].t]; });
function lim(k, chi) { var F = FUN[k]; return chi ? F.v[1] - 0.3 : Math.max(F.pos || -Infinity, F.v[0] + 0.3); }
/* estremo inferiore e superiore di f su un pezzo: valori agli estremi e in mezzo (nel catalogo f è monotona a tratti, il campione è fitto) */
function mm(f, a, b) { var lo = Infinity, hi = -Infinity; for (var i = 0; i <= 60; i++) { var y = f(i === 60 ? b : a + (b - a) * i / 60); if (y < lo) lo = y; if (y > hi) hi = y; } return [lo, hi]; }
function somme(f, a, b, n) { var H = (b - a) / n, s = 0, S = 0, P = []; for (var i = 0; i < n; i++) { var m = mm(f, a + i * H, a + (i + 1) * H); s += m[0] * H; S += m[1] * H; P.push([a + i * H, a + (i + 1) * H, m[0], m[1]]); } return { s: s, S: S, P: P }; }
function area2(f, a, b) { var p = 0, m = 0, H = (b - a) / 4000; for (var i = 0; i < 4000; i++) { var y = f(a + (i + 0.5) * H) * H; if (y > 0) p += y; else m -= y; } return [p, m]; }

var SOMME = {
 id: 'somme', title: 'Stringere l\'area: somme sotto e sopra', units: ['l12a-2', 'l12a-1', 'l12a-3'], dati: 'Le due somme',
 desc: 'Dividi l\'intervallo in n parti: i rettangoli sotto il grafico danno la somma inferiore, quelli sopra la superiore. Con n grande si stringono sull\'integrale.',
 par: [{ id: 'f', nome: 'f(x) =', opz: OPZ, val: 'quad' },
  { id: 'a', nome: 'a', min: function (p) { return lim(p.f, 0); }, max: function (p) { return lim(p.f, 1) - 0.5; }, val: function (p) { return FUN[p.f].a; }, rifai: 1, cifre: 3, passo: 0.01 },
  { id: 'b', nome: 'b', min: function (p) { return p.a + 0.25; }, max: function (p) { return lim(p.f, 1); }, val: function (p) { return FUN[p.f].b; }, rifai: 1, cifre: 3, passo: 0.01 },
  { id: 'n', nome: 'n (parti uguali)', min: 1, max: 60, passo: 1, val: 4 }],
 scorri: 'n', scorriTesto: 'Fai crescere n', scorriSec: 10,
 figure: [{ titolo: 'grafico di f con i rettangoli delle somme inferiore e superiore', vista: function (p) { return FUN[p.f].v; }, disegna: function (G, p) {
  var F = FUN[p.f], q = somme(F.f, p.a, p.b, p.n); q.P.forEach(function (r) { B.rett(G, r[0], r[1], r[3], COL.g, 0.16); B.rett(G, r[0], r[1], r[2], COL.ok, 0.34); });
  G.funzione(F.f, { col: COL.f, et: 'f' }); G.vert(p.a, { et: 'a' }); G.vert(p.b, { et: 'b' }); } }],
 legenda: 'Verde: rettangoli alti quanto il valore più basso di f nel pezzo (somma inferiore). Giallo: alti quanto il più alto (somma superiore). Sotto l\'asse l\'area conta negativa.',
 valori: function (p) { var F = FUN[p.f], q = somme(F.f, p.a, p.b, p.n), A = area2(F.f, p.a, p.b); return [['somma inferiore', fmt(q.s, 5)], ['somma superiore', fmt(q.S, 5)], ['quanto manca (sup − inf)', fmt(q.S - q.s, 4)], ['integrale di f da a a b', fmt(F.P(p.b) - F.P(p.a), 5)], ['area sopra l\'asse', fmt(A[0], 4)], ['area sotto l\'asse', fmt(A[1], 4)]]; },
 nota: function (p) { var F = FUN[p.f], y = area2(F.f, p.a, p.b); return y[1] > 1e-6 && y[0] > 1e-6 ? 'L\'integrale è la differenza: area sopra meno area sotto.' : p.f === 'salto' ? 'f fa un salto, ma il pezzo che lo contiene diventa stretto: f è integrabile lo stesso.' : p.n > 40 ? 'La differenza fra le due somme è quasi nulla: è questo che vuol dire "integrabile".' : ''; },
 casi: { 'b12-P1': { f: 'quad', a: 0, b: 1, n: 4 }, 'b12-Q12': { f: 'salto', a: 0, b: 2, n: 7 } },
 domande: [
  ['somcresc', 'Quanto manca?', 'l12a-3', function () { var L = pick([1, 2, 3]), d = rnd(2, 8), n = pick([10, 20, 50, 100]), y0 = rnd(-2, 3); return B.numero('f è debolmente crescente su [0, ' + L + '], f(0) = ' + fmt(y0) + ' e f(' + L + ') = ' + fmt(y0 + d) + '. Dividi in ' + n + ' parti uguali: quanto vale somma superiore meno somma inferiore?', d * L / n, 'Per una funzione crescente i pezzi che avanzano, messi in colonna, fanno un rettangolo alto f(' + L + ') − f(0) = ' + d + ' e largo ' + L + '/' + n + ': ' + fmt(d * L / n, 5) + '.', null, 0.005); }],
  ['sominf', 'Somma con pochi pezzi', 'l12a-2', function () { var n = pick([2, 3, 4]), s = pick(['inferiore', 'superiore']), k = rnd(1, 3), q = 0; for (var i = 0; i < n; i++) q += k * Math.pow((s === 'inferiore' ? i : i + 1) / n, 2) / n; return B.numero('f(x) = ' + B.coef(k, 'x²') + ' su [0, 1], divisa in ' + n + ' parti uguali. Quanto vale la somma ' + s + '?', q, 'f cresce: in ogni pezzo il valore più ' + (s === 'inferiore' ? 'basso è all\'estremo sinistro' : 'alto è all\'estremo destro') + '. Ogni rettangolo è largo 1/' + n + '; sommando viene ' + fmt(q, 5) + '.', { f: 'quad', a: 0, b: 1, n: n }, 0.01); }],
  ['scalino', 'Funzione a scalino', 'l12a-1', function () { var c = rnd(1, 4), d = c + rnd(1, 4), u = rnd(1, 5), v = -rnd(1, 5), I = u * c + v * (d - c); return B.numero('f vale ' + u + ' su [0, ' + c + '[ e ' + fmt(v) + ' su [' + c + ', ' + d + ']. Quanto vale l\'integrale di f da 0 a ' + d + '?', I, 'Base per altezza, con il segno: ' + u + '·' + c + ' − ' + (-v) + '·' + (d - c) + ' = ' + fmt(I) + '. Il valore nel punto del salto non conta.', null, 0.005); }],
  ['sotto', 'Sotto o sopra?', 'l12a-2', function () { var n = pick([5, 12, 40]); return B.scelta('Con ' + n + ' parti la somma inferiore vale 2,1 e la superiore 2,9. Aggiungo altri punti alla suddivisione. Che cosa può succedere?', 'l\'inferiore sale o resta uguale, la superiore scende o resta uguale', ['tutte e due salgono', 'l\'inferiore scende, la superiore sale', 'non si può dire niente'], 'Spezzando un pezzo, il valore più basso può solo salire e il più alto può solo scendere: le due somme si avvicinano sempre.', { f: 'quad', a: 0, b: 2, n: n }, true); }]]
};

/* funzione integrale */
var F2 = OPZ;
var PRIM = {
 id: 'primitive', title: 'La funzione integrale F(x) = area da a fino a x', units: ['l12b-3', 'l12b-1', 'l12b-2'], dati: 'F e la sua derivata',
 desc: 'Muovi x: l\'area si accumula e disegna F. La pendenza di F è il valore di f in quel punto: è il teorema fondamentale, visto sul grafico.',
 par: [{ id: 'f', nome: 'f(t) =', opz: F2, val: 'cubica' },
  { id: 'a', nome: 'a (da dove parte)', min: function (p) { return lim(p.f, 0); }, max: function (p) { return lim(p.f, 1); }, val: function (p) { return FUN[p.f].a; }, rifai: 1, cifre: 3, passo: 0.01 },
  { id: 'x', nome: 'x (dove arriva)', min: function (p) { return lim(p.f, 0); }, max: function (p) { return lim(p.f, 1); }, val: function (p) { return FUN[p.f].b; }, rifai: 1, cifre: 3, passo: 0.01 }],
 scorri: 'x', scorriTesto: 'Fai scorrere x',
 figure: [{ titolo: 'f, con l\'area da a fino a x', vista: function (p) { return FUN[p.f].v; }, disegna: function (G, p) { var F = FUN[p.f]; B.area(G, F.f, p.a, p.x); G.funzione(F.f, { col: COL.f, et: 'f' }); G.vert(p.a, { et: 'a' }); G.vert(p.x, { et: 'x', col: COL.x0 }); G.punto(p.x, F.f(p.x), { col: COL.f }); } },
  { titolo: 'F(x): quanta area si è accumulata, con la tangente', vista: function (p) { var F = FUN[p.f], lo = 0, hi = 0; for (var x = lim(p.f, 0); x <= lim(p.f, 1); x += 0.05) { var y = F.P(x) - F.P(p.a); lo = Math.min(lo, y); hi = Math.max(hi, y); } var m = (hi - lo) * 0.15 + 0.2; return [F.v[0], F.v[1], lo - m, hi + m]; }, disegna: function (G, p) { var F = FUN[p.f], c = F.P(p.a), y = F.P(p.x) - c, m = F.f(p.x), l = (G.V[1] - G.V[0]) * 0.14; G.funzione(function (x) { return F.pos && x <= 0 ? NaN : F.P(x) - c; }, { col: COL.g, et: 'F' }); if (!(p.f === 'salto' && Math.abs(p.x - 1) < 1e-9)) G.segmento(p.x - l, y - m * l, p.x + l, y + m * l, { col: COL.x0 }); G.vert(p.x, { col: COL.x0 }); G.punto(p.x, y, { col: COL.g }); G.punto(p.a, 0, { vuoto: true }); } }],
 legenda: 'Verde: area che si aggiunge. Arancione: area che si toglie. Se x va a sinistra di a, i segni si scambiano. In viola la tangente a F: la sua pendenza è f(x).',
 valori: function (p) { var F = FUN[p.f], y = F.P(p.x) - F.P(p.a), z = p.f === 'salto' && Math.abs(p.x - 1) < 1e-9; return [['F(x) = area da a a x', fmt(y)], ['f(x)', fmt(F.f(p.x))], ['pendenza di F in x', z ? 'non esiste: f salta' : fmt(F.f(p.x))], ['valor medio di f fra a e x', Math.abs(p.x - p.a) < 1e-9 ? '−' : fmt(y / (p.x - p.a))]]; },
 nota: function (p) { var y = FUN[p.f].f(p.x); return p.f === 'salto' ? 'f salta in 1: F lì è continua ma ha uno spigolo. E il valor medio può non essere un valore di f: al teorema della media serve la continuità.' : Math.abs(y) < 0.03 ? 'f(x) è quasi 0: qui F ha la tangente orizzontale.' : y > 0 ? 'f(x) > 0: F sta crescendo.' : 'f(x) < 0: F sta scendendo, anche se vale ancora qualcosa di positivo.'; },
 casi: { 'b12-Q11': { f: 'quad', a: 0, x: 2.1 } },
 domande: [
  ['effeprimo', 'F′ in un punto', 'l12b-3', function () { var k = rnd(1, 4), c = rnd(1, 5), x = rnd(1, 3), a = rnd(-2, 0), v = k * x * x - c; return B.numero('F(x) è l\'integrale di ' + B.coef(k, 't²') + ' − ' + c + ' da ' + fmt(a) + ' a x. Quanto vale F′(' + x + ')?', v, 'F′(x) = f(x), senza calcolare nessun integrale: ' + (k === 1 ? '' : k + '·') + x + '² − ' + c + ' = ' + fmt(v) + '. Il punto di partenza ' + fmt(a) + ' non conta.', null, 0.005); }],
  ['media', 'Valor medio', 'l12b-2', function () { var k = pick([['x²', 2], ['x³', 3], ['x', 1]]), L = rnd(1, 4), v = Math.pow(L, k[1]) / (k[1] + 1); return B.numero('Qual è il valor medio di ' + k[0] + ' su [0, ' + L + ']?', v, 'Integrale diviso lunghezza: (' + L + '^{' + (k[1] + 1) + '}/' + (k[1] + 1) + ')/' + L + ' = ' + fmt(v, 5) + '.', null, 0.01); }],
  ['minimo', 'Dove F ha il minimo', 'l12b-3', function () { var r = rnd(1, 3), s = r + rnd(1, 3), m = pick(['minimo', 'massimo']), q = m === 'minimo' ? s : r, w = m === 'minimo' ? r : s; return B.scelta('F(x) è l\'integrale di (t − ' + r + ')(t − ' + s + ') da 0 a x. In quale punto F ha un ' + m + ' locale?', 'x = ' + q, ['x = ' + w, 'x = 0', 'x = ' + fmt((r + s) / 2, 3)], 'F′(x) = (x − ' + r + ')(x − ' + s + '): positiva prima di ' + r + ', negativa in mezzo, positiva dopo ' + s + '. Massimo in ' + r + ', minimo in ' + s + '.'); }],
  ['costante', 'Due primitive', 'l12b-1', function () { var a = rnd(1, 5), b = a + rnd(1, 6), c = rnd(-4, 9), v = c + b - a; return B.numero('F e G sono primitive della stessa f su un intervallo. F(1) = ' + a + ', G(1) = ' + b + ', F(4) = ' + fmt(c) + '. Quanto vale G(4)?', v, 'Su un intervallo G − F è costante: in 1 vale ' + (b - a) + ', quindi G(4) = ' + fmt(c) + ' + ' + (b - a) + ' = ' + fmt(v) + '.', null, 0.005); }],
  ['pari', 'Simmetrie', 'l12c-2', function () { var L = rnd(2, 6), c = rnd(1, 5), k = pick(['x³·cos x', 'x⁵', 'sen x', 'x/(1 + x²)']); return B.numero('Quanto vale l\'integrale di ' + k + ' + ' + c + ' da −' + L + ' a ' + L + '?', 2 * L * c, k + ' è dispari: su un intervallo simmetrico dà 0. Resta ' + c + '·' + 2 * L + ' = ' + 2 * L * c + '.', null, 0.005); }]]
};

/* palestra: q = {f, F (testo che il sito sa leggere), da, a} */
function ex(testo, f, F, da, a, aiuti) { return { testo: 'Trova una primitiva di ' + testo, prova: B.primitiva({ f: f, da: da, a: a }), aiuti: aiuti, sol: 'F(x) = ' + F + ' + c', f: f, F: F, da: da, a: a }; }
var E = Math.exp, S = Math.sin, K = Math.cos;
var PAL = {
 id: 'palestra', title: 'Palestra: scrivi la primitiva', units: ['l12c-1', 'l12d-1', 'l12d-2', 'l12e-1'], var: 'x',
 desc: 'Esce una funzione, tu scrivi una primitiva: il sito la deriva e ti dice se torna. Tabella, parti, grande ritorno e sostituzione, sempre con numeri nuovi.',
 come: 'Scrivi la formula in x come viene: x^2, sen(x), log(x), e^(3x), arctg(x), √(x), 1/(1+x^2). La costante "+ c" si può mettere o no.', esempi: 'x^3/3 − 2x · −cos(x)·e^x · log(x+1)',
 controllo: 'La tua F viene derivata con i numeri in 14 punti e confrontata con la funzione. Va bene qualunque primitiva giusta, anche scritta in un altro modo o con un\'altra costante.',
 tipi: [
  ['ptab', 'Tabella', 'l12c-1', function () { return pick([
   function () { var n = rnd(2, 5), a = rnd(1, 6), b = rnd(1, 7); return ex(B.testoPoli([a].concat(Array(n - 1).fill(0), [-b])), function (x) { return a * Math.pow(x, n) - b; }, B.coef(a, 'x^{' + (n + 1) + '}') + '/' + (n + 1) + ' − ' + B.coef(b, 'x'), -2, 2, ['Un pezzo alla volta: la primitiva di una somma è la somma delle primitive.', 'x^{n} diventa x^{n+1}/(n+1).']); },
   function () { var k = rnd(2, 6), a = rnd(2, 5); return ex(a + '·e^{' + k + 'x}', function (x) { return a * E(k * x); }, a + 'e^{' + k + 'x}/' + k, -1, 1, ['Prova con e^{' + k + 'x} e derivalo: che numero esce di troppo?', 'Esce ' + k + ' volte tanto: dividi per ' + k + '.']); },
   function () { var k = rnd(2, 5), a = rnd(2, 5); return ex(a + '/x + sen(' + k + 'x), per x > 0', function (x) { return a / x + S(k * x); }, a + '·log(x) − cos(' + k + 'x)/' + k, 0.3, 4, ['La primitiva di 1/x, per x > 0, è log x.', 'Derivando cos(' + k + 'x) esce −' + k + '·sen(' + k + 'x): correggi segno e numero.']); },
   function () { var a = rnd(2, 6), b = rnd(2, 5); return ex(a + '/(1 + x²) − ' + b + '√x, per x > 0', function (x) { return a / (1 + x * x) - b * Math.sqrt(x); }, a + '·arctg(x) − ' + 2 * b + '·x·√(x)/3', 0.2, 4, ['1/(1 + x²) è la derivata di arctg x.', '√x = x^{1/2}: l\'esponente diventa 3/2 e si divide per 3/2.']); },
   function () { var n = rnd(2, 4), a = rnd(2, 6); return ex(a + '/x^{' + n + '}, per x > 0', function (x) { return a / Math.pow(x, n); }, '−' + a + '/(' + (n > 2 ? n - 1 + '·' : '') + 'x' + (n > 2 ? '^{' + (n - 1) + '}' : '') + ')', 0.5, 4, ['Scrivilo come ' + a + 'x^{−' + n + '} e usa la regola delle potenze.', 'L\'esponente diventa −' + (n - 1) + ', e si divide per −' + (n - 1) + '.']); }])(); }],
  ['pparti', 'Per parti', 'l12d-1', function () { return pick([
   function () { var k = rnd(1, 4), kk = k === 1 ? '' : k; return ex('x·e^{' + kk + 'x}', function (x) { return x * E(k * x); }, k === 1 ? '(x − 1)·e^{x}' : 'x·e^{' + k + 'x}/' + k + ' − e^{' + k + 'x}/' + k * k, -1, 1, ['Deriva x (diventa 1 e sparisce) e integra e^{' + kk + 'x}.', 'x·e^{' + kk + 'x}/' + k + ' meno l\'integrale di e^{' + kk + 'x}/' + k + '.']); },
   function () { var k = rnd(2, 5); return ex('x·cos(' + k + 'x)', function (x) { return x * K(k * x); }, 'x·sen(' + k + 'x)/' + k + ' + cos(' + k + 'x)/' + k * k, -2, 2, ['Deriva x, integra cos(' + k + 'x).', 'Resta da togliere l\'integrale di sen(' + k + 'x)/' + k + ': occhio al segno.']); },
   function () { var a = rnd(1, 6); return ex('log(x + ' + a + ')', function (x) { return Math.log(x + a); }, '(x + ' + a + ')·log(x + ' + a + ') − x', 0, 5, ['Il prodotto è nascosto: 1·log(x + ' + a + '). Si deriva il logaritmo.', 'Come primitiva di 1 scegli x + ' + a + ': la frazione si semplifica.']); },
   function () { var n = rnd(1, 4), nn = n === 1 ? 'x' : 'x^{' + n + '}'; return ex(nn + '·log x, per x > 0', function (x) { return Math.pow(x, n) * Math.log(x); }, 'x^{' + (n + 1) + '}·log(x)/' + (n + 1) + ' − x^{' + (n + 1) + '}/' + (n + 1) * (n + 1), 0.4, 3, ['Qui si deriva il logaritmo, non la potenza.', 'x^{' + (n + 1) + '}/' + (n + 1) + '·log x meno l\'integrale di x^{' + n + '}/' + (n + 1) + '.']); },
   function () { return ex('x²·e^{x}', function (x) { return x * x * E(x); }, '(x² − 2x + 2)·e^{x}', -1, 1.5, ['Due volte per parti, derivando sempre la potenza.', 'Dopo la prima: x²·e^{x} meno l\'integrale di 2x·e^{x}.']); }])(); }],
  ['pritorno', 'Grande ritorno', 'l12d-2', function () { var a = pick([1, 2, 3, -1]), b = pick([1, 2, 3]), c = pick([0, 1]), D = a * a + b * b, ea = a === 1 ? 'x' : a === -1 ? '−x' : a + 'x', eb = b === 1 ? 'x' : b + 'x'; return ex('e^{' + ea + '}·' + (c ? 'cos' : 'sen') + '(' + eb + ')', function (x) { return E(a * x) * (c ? K : S)(b * x); }, 'e^{' + ea + '}·(' + (c ? B.coef(a, '·cos(' + eb + ')').replace(/^(−?)·/, '$1') + ' + ' + (b === 1 ? '' : b + '·') + 'sen(' + eb + ')' : B.coef(a, '·sen(' + eb + ')').replace(/^(−?)·/, '$1') + ' − ' + (b === 1 ? '' : b + '·') + 'cos(' + eb + ')') + ')/' + D, -1.5, 1.5, ['Integra per parti due volte, derivando sempre la stessa delle due (per esempio la trigonometrica).', 'Ricompare l\'integrale di partenza con un coefficiente diverso da 1: portalo a sinistra.', 'In fondo si divide per ' + D + '.']); }],
  ['psost', 'Sostituzione', 'l12e-1', function () { return pick([
   function () { var k = rnd(2, 5); return ex('x·e^{' + k + 'x²}', function (x) { return x * E(k * x * x); }, 'e^{' + k + 'x²}/' + 2 * k, -1, 1, ['Che cosa ha per derivata, a meno di un numero, la x che sta davanti?', 'y = x²: dy = 2x dx.']); },
   function () { var n = rnd(2, 6); return ex('sen^{' + n + '}x·cos x', function (x) { return Math.pow(S(x), n) * K(x); }, '(sen(x))^{' + (n + 1) + '}/' + (n + 1), -1.4, 3, ['cos x dx è il differenziale di sen x.', 'Con y = sen x resta y^{' + n + '}.']); },
   function () { var n = rnd(2, 4), a = rnd(1, 5); return ex('x^{' + (n - 1) + '}/(' + a + ' + x^{' + n + '}), per x > 0', function (x) { return Math.pow(x, n - 1) / (a + Math.pow(x, n)); }, 'log(' + a + ' + x^{' + n + '})/' + n, 0.1, 3, ['Sopra c\'è quasi la derivata di sotto.', 'y = ' + a + ' + x^{' + n + '}: resta 1/y diviso ' + n + '.']); },
   function () { return ex('x/(1 + x⁴)', function (x) { return x / (1 + Math.pow(x, 4)); }, 'arctg(x²)/2', -2, 2, ['x⁴ = (x²)²: quale sostituzione usa la x che sta sopra?', 'y = x² dà (1/2)·1/(1 + y²).']); },
   function () { var n = rnd(2, 5); return ex('(log x)^{' + n + '}/x, per x > 0', function (x) { return Math.pow(Math.log(x), n) / x; }, '(log(x))^{' + (n + 1) + '}/' + (n + 1), 1.05, 5, ['1/x è la derivata del logaritmo.', 'y = log x: resta y^{' + n + '}.']); },
   function () { return ex('sen³x', function (x) { return Math.pow(S(x), 3); }, '(cos(x))³/3 − cos(x)', -2, 2, ['Potenza dispari: stacca un sen x e trasforma il resto con sen² = 1 − cos².', 'y = cos x, e sen x dx = −dy.']); },
   function () { var a = rnd(2, 6); return ex('x·√(' + a + ' + x²)', function (x) { return x * Math.sqrt(a + x * x); }, '(' + a + ' + x²)·√(' + a + ' + x²)/3', -2, 2, ['Dentro la radice c\'è qualcosa la cui derivata è 2x.', 'y = ' + a + ' + x²: resta √y/2.']); }])(); }]]
};
var A = B.atlante(12, [SOMME, PRIM, PAL], { FUN: FUN, somme: somme, area2: area2 });
if (typeof module !== 'undefined') module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
