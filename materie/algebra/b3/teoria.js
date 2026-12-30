/* Teoria del Blocco 3 di algebra · settimane 3-4 (vettori, rette e piani, angoli, proiezioni). Fonti: note di D'Adderio p. 16-27, appunti di Edoardo p. 24-34.
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle note né dalle schede. Ricalcoli in tests/teoria_algebra_b3_test.js.
 * Nei testi ~v diventa la lettera con la freccia sopra. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, P = T.palla, arco = T.arco;
function V(o) { if (typeof o === 'string') return o.replace(/~(\w)([₀-₉]*[,.;:)]?)/g, function (_, x, y) { return y ? '<span style="white-space:nowrap">' + T.vet(x) + y + '</span>' : T.vet(x); }); if (Array.isArray(o)) return o.map(V); var r = {}; Object.keys(o).forEach(function (k) { r[k] = V(o[k]); }); return r; }
function area(Q, c, op) { return '<polygon points="' + Q.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="' + c + '" fill-opacity="' + (op || 0.16) + '" stroke="' + c + '" stroke-width="1.6"/>'; }
/* spazio disegnato in assonometria: x viene verso chi guarda */
function spazio(w, h, ox, oy, u, alt, lung, d) {
 var p = function (x, y, z) { return [ox + u * (y - 0.55 * x), oy - u * (z - 0.4 * x)]; }, a = p(lung[0], 0, 0), b = p(0, lung[1], 0), c = p(0, 0, lung[2]);
 return T.svg(w, h, alt, F(ox, oy, a[0], a[1], C.mu) + F(ox, oy, b[0], b[1], C.mu) + F(ox, oy, c[0], c[1], C.mu) + s(a[0] - 4, a[1] + 16, 'x', { a: 'middle', c: C.mu }) + s(b[0] - 2, b[1] + 17, 'y', { a: 'middle', c: C.mu }) + s(c[0] + 9, c[1] + 8, 'z', { c: C.mu }) + d(p));
}
function FR(a, b, c, tr) { return F(a[0], a[1], b[0], b[1], c, tr); }
function LI(a, b, c, tr, w) { return L(a[0], a[1], b[0], b[1], c, tr, w); }
function retto(o, a, b, k) { var n = function (v) { var l = Math.hypot(v[0] - o[0], v[1] - o[1]); return [(v[0] - o[0]) / l * k, (v[1] - o[1]) / l * k]; }, p = n(a), q = n(b); return L(o[0] + p[0], o[1] + p[1], o[0] + p[0] + q[0], o[1] + p[1] + q[1], C.tx, 0, 1.5) + L(o[0] + q[0], o[1] + q[1], o[0] + p[0] + q[0], o[1] + p[1] + q[1], C.tx, 0, 1.5); }

function figSomma() {
 return [T.svg(190, 180, 'Regola del parallelogramma: v più u è la diagonale che parte dall’origine.', L(56, 62, 160, 32, C.mu, 1) + L(124, 120, 160, 32, C.mu, 1) + F(20, 150, 56, 62, C.p) + F(20, 150, 124, 120, C.s) + F(20, 150, 160, 32, C.ok) + s(34, 58, 'v', { c: C.p, b: 1 }) + s(128, 134, 'u', { c: C.s, b: 1 }) + s(136, 24, 'v + u', { c: C.ok, b: 1, a: 'middle' }) + s(16, 170, '0', {})),
  T.svg(190, 180, 'La differenza B meno A è la freccia che va da A a B.', F(20, 150, 50, 50, C.p) + F(20, 150, 158, 96, C.s) + F(50, 50, 158, 96, C.ok) + P(50, 50, 4, C.p) + P(158, 96, 4, C.s) + s(40, 42, 'A', { c: C.p, b: 1 }) + s(162, 116, 'B', { c: C.s, b: 1 }) + s(112, 64, 'B − A', { c: C.ok, b: 1 }) + s(16, 170, '0', {}))];
}
function figRetta() {
 return spazio(330, 226, 120, 140, 34, 'Retta per il punto w con direttore v: da w ti sposti di λ volte v.', [2.6, 5.6, 3.8], function (p) { var w = p(1, 1, 2), d = [0.2, 1.3, 0.35], q = function (k) { return p(1 + d[0] * k, 1 + d[1] * k, 2 + d[2] * k); }; return LI(q(-1.5), q(3.4), C.p, 1) + FR(p(0, 0, 0), w, C.s) + FR(w, q(1), C.ok) + P(q(2)[0], q(2)[1], 4, C.p) + P(q(-1)[0], q(-1)[1], 4, C.p) + s(w[0] - 4, w[1] + 28, 'w', { c: C.s, b: 1 }) + s(q(1)[0] - 26, q(1)[1] - 6, 'v', { c: C.ok, b: 1 }) + s(q(1)[0] - 12, q(1)[1] + 20, 'λ = 1', { c: C.ok }) + s(q(2)[0] - 8, q(2)[1] + 20, 'λ = 2', { c: C.p }) + s(q(-1)[0] - 4, q(-1)[1] + 20, 'λ = −1', { a: 'middle', c: C.p }) + s(158, 214, 'w + λv: tutta la retta', { c: C.p }); });
}
function figPianoABC() {
 return spazio(330, 214, 130, 142, 38, 'Piano che taglia gli assi in 1, 2 e 3.', [2.6, 4.6, 3.6], function (p) { var a = p(1, 0, 0), b = p(0, 2, 0), c = p(0, 0, 3); return area([a, b, c], C.ok, 0.25) + P(a[0], a[1], 4.5, C.s) + P(b[0], b[1], 4.5, C.s) + P(c[0], c[1], 4.5, C.s) + s(a[0] - 8, a[1] + 2, '1', { a: 'end' }) + s(b[0] - 2, b[1] + 18, '2', { a: 'middle' }) + s(c[0] - 10, c[1] + 6, '3', { a: 'end' }) + s(196, 72, '6x + 3y + 2z = 6', { c: C.ok, b: 1 }); });
}
/* piano di taglio in prospettiva con un punto base */
var PIA = [[40, 170], [214, 170], [286, 104], [112, 104]];
function figNormale() {
 var w = [150, 142], x = [226, 128];
 return T.svg(330, 206, 'Piano con il vettore normale a nel punto w: per ogni altro punto x del piano, x meno w è perpendicolare ad a.', area(PIA, C.p) + F(w[0], w[1], 150, 40, C.s) + F(w[0], w[1], x[0], x[1], C.ok) + retto(w, [150, 40], x, 12) + P(w[0], w[1], 4.5, C.tx) + P(x[0], x[1], 4.5, C.ok) + s(160, 48, 'a = (a, b, c)', { c: C.s, b: 1 }) + s(138, 158, 'w', { b: 1 }) + s(232, 122, 'x', { b: 1, c: C.ok }) + s(176, 160, 'x − w', { c: C.ok, b: 1 }) + s(36, 194, '⟨x − w, a⟩ = 0 per ogni x del piano', {}));
}
function figPosizioni() {
 var q = function (t, alt, d) { return T.svg(190, 150, alt, d + s(95, 144, t, { a: 'middle' })); }, A = [[14, 120], [128, 120], [176, 76], [62, 76]];
 return [q('stesso conto: 0', 'Una retta sopra il piano e una dentro il piano: per tutte e due direttore e normale sono perpendicolari.', area(A, C.p) + L(30, 34, 170, 34, C.s, 0, 2.5) + L(48, 104, 160, 88, C.ok, 0, 2.5) + s(34, 26, 'parallela', { c: C.s }) + s(20, 68, 'contenuta', { c: C.ok })),
  q('sghembe', 'Due rette su piani diversi, una sopra l’altra, con direzioni diverse: non si incontrano e non sono parallele.', L(16, 104, 174, 92, C.p, 0, 2.5) + L(52, 124, 90, 101, C.s, 0, 2.5) + L(100, 95, 164, 24, C.s, 0, 2.5).replace(/x1="100" y1="95"/, 'x1="104" y1="92"') + s(20, 88, 'passa sotto', { c: C.p, g: 13 }) + s(74, 40, 'passa sopra', { c: C.s, g: 13 }))];
}
function figTriang() {
 return T.svg(330, 176, 'Triangolo di lati v, w e v più w: la via diretta è la più corta.', F(30, 140, 130, 40, C.p) + F(130, 40, 290, 110, C.s) + F(30, 140, 290, 110, C.ok) + s(54, 84, '‖v‖', { a: 'middle', c: C.p, b: 1 }) + s(220, 62, '‖w‖', { c: C.s, b: 1 }) + s(170, 146, '‖v + w‖', { a: 'middle', c: C.ok, b: 1 }) + s(30, 168, 'uguali solo se il triangolo si schiaccia', {}));
}
function figAngolo() {
 var f = function (a, t, seg, c) { var x = 80 + 72 * Math.cos(a * Math.PI / 180), y = 118 - 72 * Math.sin(a * Math.PI / 180); return T.svg(190, 160, 'Angolo ' + t + ' fra due vettori: prodotto scalare ' + seg + '.', F(80, 118, 166, 118, C.p) + F(80, 118, x, y, C.s) + arco(80, 118, 26, 0, a, c) + s(156, 110, 'v', { b: 1, c: C.p }) + s(x + (a > 90 ? -14 : 8), y + 4, 'w', { b: 1, c: C.s }) + s(95, 148, t + ': ' + seg, { a: 'middle', c: c })); };
 return [f(50, 'acuto', '⟨v, w⟩ > 0', C.ok), f(125, 'ottuso', '⟨v, w⟩ &lt; 0'.replace('&lt;', '<'), C.d)];
}
function figRettaPiano() {
 var o = [140, 134], v = [226, 52], n = [140, 26], h = [234, 134];
 return T.svg(330, 214, 'Retta e piano: l’angolo cercato α è fra la retta e la sua ombra, il complementare è quello con la normale.', area([[24, 178], [226, 178], [308, 92], [106, 92]], C.p) + F(o[0], o[1], n[0], n[1], C.s) + F(o[0], o[1], v[0], v[1], C.ok) + LI(o, h, C.mu, 1) + LI(v, [226, 134], C.mu, 1) + arco(o[0], o[1], 40, 0, 43.6, C.ok) + arco(o[0], o[1], 28, 43.6, 90, C.s) + s(186, 122, 'α', { c: C.ok, b: 1 }) + s(153, 98, 'β', { c: C.s, b: 1 }) + s(130, 34, 'a', { a: 'end', b: 1, c: C.s }) + s(232, 52, 'v', { b: 1, c: C.ok }) + s(24, 202, 'β dà il coseno; α = 90° − β', {}));
}
function figProiezione() {
 var o = [36, 150], w = [296, 150], v = [196, 40], p = [196, 150];
 return T.svg(330, 206, 'Proiezione di v su w: p è l’ombra lungo w, v meno p è perpendicolare a w.', F(o[0], o[1], w[0], w[1], C.mu) + F(o[0], o[1], v[0], v[1], C.p) + F(p[0], p[1], v[0], v[1], C.d) + L(o[0], o[1], p[0] - 4, p[1], C.ok, 0, 5) + retto(p, v, w, 12) + s(100, 84, 'v', { b: 1, c: C.p }) + s(206, 96, 'v − p', { b: 1, c: C.d }) + s(112, 174, 'p = λw', { b: 1, c: C.ok, a: 'middle' }) + s(294, 140, 'w', { b: 1, c: C.mu, a: 'end' }) + s(36, 198, 'λ si decide chiedendo v − p ⊥ w', {}));
}
function figVettoriale() {
 var o = [90, 150], v = [206, 168], w = [150, 104], q = [266, 122];
 return T.svg(330, 206, 'Prodotto vettoriale: freccia perpendicolare al parallelogramma di v e w, lunga quanto la sua area.', area([o, v, q, w], C.ok, 0.22) + FR(o, v, C.p) + FR(o, w, C.s) + F(o[0], o[1], 90, 22, C.d) + s(194, 184, 'v', { b: 1, c: C.p }) + s(136, 100, 'w', { b: 1, c: C.s, a: 'middle' }) + s(100, 32, 'v × w', { b: 1, c: C.d }) + s(100, 52, 'lungo quanto', {}) + s(100, 69, 'l’area qui sotto', {}) + s(190, 142, 'area', { a: 'middle', c: C.ok, b: 1 }));
}
function figPrisma() {
 var q = function (t, alt, d) { return T.svg(190, 160, alt, d + s(95, 152, t, { a: 'middle' })); };
 return [q('una retta comune', 'Tre piani visti di taglio che passano per la stessa retta.', L(20, 118, 170, 34, C.p) + L(20, 34, 170, 118, C.s) + L(95, 12, 95, 134, C.ok) + P(95, 76, 5, C.tx)),
  q('nessun punto comune', 'Tre piani visti di taglio che formano un triangolo: si tagliano a coppie ma mai tutti insieme.', L(14, 112, 176, 112, C.p) + L(34, 130, 112, 14, C.s) + L(78, 14, 156, 130, C.ok) + P(46, 112, 4, C.tx) + P(144, 112, 4, C.tx) + P(95, 39.5, 4, C.tx))];
}

SITO.teoria('algebra', 'b3', V({
'd3': { filo: 'Vuoi parlare di rette e piani nello spazio senza doverli disegnare. Il trucco è scrivere ogni punto come freccia che parte dall’origine: sommare frecce e allungarle basta per descrivere rette e piani, e il prodotto scalare aggiunge lunghezze e perpendicolari. Tutto ciò che qui fai in tre coordinate tornerà uguale con n coordinate.' },
'd4': { filo: 'Con il prodotto scalare in mano arrivano gli strumenti di misura: angoli, ombre, distanze, aree. La proiezione ortogonale è quella da capire meglio, perché tornerà nel secondo parziale quasi con le stesse parole. Alla fine scopri che ogni domanda sulle intersezioni è un sistema lineare, ed è il motivo per cui il blocco dopo parla di Gauss.' },

'd3-1': { domanda: 'Che differenza c’è fra un punto e una freccia, se si scrivono con gli stessi tre numeri?', pezzi: [
 ['p', 'I numeri sono gli stessi, cambia che cosa ne fai. Un <b>punto</b> dice dove sei; una <b>freccia</b> dice come ti sposti. Il corso li identifica: al punto v associa la freccia ~v che parte dall’origine 0 e arriva in v. Così puoi sommare e allungare, operazioni che per dei «luoghi» non avrebbero senso.'],
 ['h', 'Le due operazioni'],
 ['f', '~v + ~u = (v₁ + u₁, v₂ + u₂, v₃ + u₃)<br>λ~v = (λv₁, λv₂, λv₃)', [['v, u ∈ R³', 'v = (v₁, v₂, v₃), u = (u₁, u₂, u₃)'], ['λ ∈ R', 'uno <b>scalare</b>, cioè un numero'], ['~v + ~u', 'regola del parallelogramma'], ['λ~v', 'stessa retta per l’origine; lunghezza moltiplicata per |λ|, verso opposto se λ < 0']]],
 ['p', 'La differenza è la più utile delle tre: ~B − ~A è lo spostamento che ti porta <b>da A a B</b>. Arrivo meno partenza.'],
 ['fig', figSomma(), 'La somma parte dall’origine. La differenza la vedi meglio appoggiata fra i due punti: è la stessa freccia, spostata.'],
 ['es', 'conti a coordinate (costruito)', 'u = (1, −2, 3), v = (4, 0, −1). Calcola 2~u − ~v. Poi, con A = (1, 2, 0) e B = (4, 0, 1), la freccia da A a B e il punto medio.', [
  '2~u = (2, −4, 6). Tolgo v: (2 − 4, −4 − 0, 6 + 1).',
  'B − A = (4 − 1, 0 − 2, 1 − 0).',
  'Punto medio: parto da A e faccio mezzo spostamento, A + ½(B − A) = ½(A + B).'],
  '2~u − ~v = (−2, −4, 7); B − A = (3, −2, 1); punto medio (5/2, 1, 1/2).'],
 ['err', 'Scrivere A − B quando ti serve lo spostamento da A a B. Per una <b>direzione</b> non cambia niente, perché il verso non conta; per un angolo o una somma cambia tutto.'],
 ['h', 'Le regole di calcolo'],
 ['p', 'Le note elencano nove proprietà. Non sono da imparare come una filastrocca: dicono che puoi fare con i vettori ciò che fai con le lettere. Si dividono in due famiglie.'],
 ['ul', ['<b>La somma si comporta bene</b>: ordine e parentesi non contano, c’è lo zero ~0, ogni vettore ha un opposto −~v.', '<b>Lo scalare si distribuisce</b>: λ(~v + ~u) = λ~v + λ~u, (λ + μ)~v = λ~v + μ~v, λ(μ~v) = (λμ)~v, 1~v = ~v.']],
 ['passi', 'Come si dimostra una di queste: λ(v + u) = λv + λu', [
  ['λ(v₁ + u₁, …) ', 'scrivi la somma a coordinate'],
  ['= (λ(v₁ + u₁), …)', 'definizione di prodotto per scalare'],
  ['= (λv₁ + λu₁, …)', 'proprietà distributiva <b>dei numeri</b>, su ogni coordinata'],
  ['= λv + λu', 'rileggi al contrario le definizioni']]],
 ['p', 'Tutte le altre si fanno così: scendi alle coordinate, usi la proprietà dei numeri reali, risali. Tieni d’occhio questa lista, perché fra due blocchi diventerà la <b>definizione</b> di spazio vettoriale: qualunque insieme in cui valgono queste regole si tratterà come R³.'],
 ['h', 'Stare sulla stessa retta'],
 ['f', '~u e ~v proporzionali<br>⇔ &nbsp; ~u = λ~v oppure ~v = λ~u', [['a che serve', 'due frecce non nulle proporzionali hanno la <b>stessa direzione</b>'], ['~0', 'è proporzionale a tutti: 0 · ~v = ~0'], ['controllo', 'i rapporti fra coordinate corrispondenti devono coincidere']]],
 ['es', 'tre punti allineati? (costruito)', 'A = (1, 0, 2), B = (3, 1, 1), C = (7, 3, −1) stanno su una retta?', [
  'Parto sempre dallo stesso punto: B − A = (2, 1, −1).',
  'C − A = (6, 3, −3).',
  'C − A = 3(B − A): proporzionali.'],
  'Sì, sono allineati. E B sta fra A e C, a un terzo della strada.'],
 ['p', 'Con lo stesso linguaggio risolvi problemi di figure. In un parallelogramma ABCD i lati opposti sono <b>la stessa freccia</b>: D − A = C − B, quindi D = A + C − B. Nessun disegno, nessuna formula da ricordare.'],
 ['ricorda', ['Che cosa rappresenta la freccia associata a un punto.', 'Somma, prodotto per scalare e il loro disegno.', 'B − A come spostamento da A a B.', 'Le due famiglie di proprietà e come se ne dimostra una.', 'Come si controlla che tre punti sono allineati.']],
 ['prova', [
  ['Che cosa disegna l’insieme dei punti λv, con v ≠ 0 e λ ≥ 0?', 'La semiretta che parte dall’origine e passa per v.'],
  ['Il vettore (0, 3, 0) è proporzionale a (1, 6, 0)?', 'No: la prima coordinata chiederebbe λ = 0, la seconda λ = 1/2.'],
  ['Dove si trova A + 2(B − A)?', 'Oltre B, sulla retta AB, alla stessa distanza da B che ha A: è il simmetrico di A rispetto a B.']]]
] },

'd3-2': { domanda: 'Quante equazioni servono per descrivere una retta nello spazio, e perché non una sola?', pezzi: [
 ['p', 'Una retta la puoi raccontare in due modi. Puoi dire <b>come percorrerla</b>: parti da qui e vai in quella direzione. Oppure puoi dire <b>quali condizioni</b> rispettano i suoi punti. Il primo modo dà le equazioni parametriche, il secondo le cartesiane. Descrivono lo stesso insieme, ma servono a cose diverse.'],
 ['h', 'Percorrere: un punto e le direzioni'],
 ['f', 'retta D: &nbsp; ~w + λ~v<br>piano π: &nbsp; ~w + λ~v + μ~u', [['w', 'un punto di passaggio'], ['~v', 'vettore <b>direttore</b>, non nullo'], ['~v, ~u', 'per il piano servono due direzioni <b>non proporzionali</b>, altrimenti ottieni una retta'], ['λ, μ ∈ R', 'i parametri: ogni valore dà un punto']]],
 ['fig', figRetta(), 'Il punto di partenza e il direttore non sono unici: la stessa retta ha infinite scritture.'],
 ['p', 'Scritte coordinata per coordinata diventano le <b>equazioni parametriche</b>: x = w₁ + λv₁, y = w₂ + λv₂, z = w₃ + λv₃. Un parametro, una dimensione; due parametri, due dimensioni.'],
 ['p', 'Per due punti p e q il direttore è ~p − ~q (o l’opposto). Per tre punti non allineati p, q, r le due direzioni del piano sono ~p − ~q e ~p − ~r.'],
 ['h', 'Vincolare: equazioni cartesiane'],
 ['f', 'piano: &nbsp; ax + by + cz = d<br>retta: &nbsp; <b>due</b> equazioni di questo tipo', [['(a, b, c)', 'non tutti nulli'], ['due equazioni', 'la retta è l’intersezione di due piani non paralleli né coincidenti']]],
 ['idea', 'Regola del conto: lo spazio ha 3 gradi di libertà e ogni equazione «vera» ne toglie uno. Piano: 3 − 1 = 2. Retta: 3 − 2 = 1. Per questo x + y = 1 nello spazio è un piano, mentre nel piano è una retta.'],
 ['h', 'Da parametriche a cartesiane'],
 ['p', 'Tratta i parametri come incognite, ricavali e <b>sostituiscili</b> nelle equazioni che restano. Spariti i parametri, ciò che avanza è la forma cartesiana.'],
 ['es', 'una retta (costruito)', 'Porta in forma cartesiana x = 1 + 2λ, y = 2 − λ, z = λ.', [
  'La terza dà già λ = z.',
  'Nella prima: x = 1 + 2z. Nella seconda: y = 2 − z.'],
  'x − 2z = 1 e y + z = 2. Controllo con λ = 1: il punto (3, 1, 1) soddisfa 3 − 2 = 1 e 1 + 1 = 2.'],
 ['es', 'un piano per tre punti (costruito)', 'Trova l’equazione cartesiana del piano per P = (1, 0, 0), Q = (0, 2, 0), R = (0, 0, 3).', [
  'Direzioni: Q − P = (−1, 2, 0), R − P = (−1, 0, 3).',
  'x = 1 − λ − μ, y = 2λ, z = 3μ.',
  'Ricavo λ = y/2 e μ = z/3 e sostituisco: x = 1 − y/2 − z/3.',
  'Moltiplico per 6 per togliere le frazioni.'],
  '6x + 3y + 2z = 6. Controllo: i tre punti danno tutti 6.'],
 ['fig', figPianoABC(), 'Se conosci dove il piano taglia gli assi, lo disegni in un attimo: metti a zero due coordinate per volta.'],
 ['h', 'Da cartesiane a parametriche'],
 ['p', 'Al contrario: scegli una coordinata libera (due per il piano), chiamala parametro e ricava le altre.'],
 ['es', 'due piani, una retta (costruito)', 'Parametrizza x + y + z = 3, x − y + 2z = 1.', [
  'Sommo: 2x + 3z = 4, quindi x = 2 − 3z/2.',
  'Dalla prima: y = 3 − x − z = 1 + z/2.',
  'Scelgo z = 2t, così le frazioni spariscono.'],
  'x = 2 − 3t, y = 1 + t, z = 2t. Direttore (−3, 1, 2), passaggio per (2, 1, 0).'],
 ['err', 'Leggere (a, b, c) come una direzione del piano. In ax + by + cz = d i coefficienti danno la direzione <b>perpendicolare</b> al piano; ci arrivi nella prossima pagina. Solo nelle parametriche i coefficienti dei parametri sono direzioni.'],
 ['tab', ['Se devi…', 'usa'], [['controllare se un punto appartiene', 'cartesiane: sostituisci e basta'], ['produrre punti, leggere la direzione', 'parametriche'], ['intersecare', 'una cartesiana e una parametrica, sostituendo']]],
 ['ricorda', ['Equazione vettoriale di retta e piano, con le ipotesi sui direttori.', 'Quante equazioni cartesiane servono e perché.', 'Come si eliminano i parametri.', 'Come si torna alle parametriche.', 'Quale forma conviene per quale domanda.']],
 ['prova', [
  ['Le rette (1, 0, 0) + λ(1, 2, 0) e (2, 2, 0) + μ(−2, −4, 0) sono la stessa?', 'Sì: direttori proporzionali e (2, 2, 0) si ottiene dalla prima con λ = 1.'],
  ['Che cosa descrive (0, 0, 1) + λ(1, 1, 0) + μ(2, 2, 0)?', 'Una retta: le due direzioni sono proporzionali.'],
  ['z = 0 e z = 5 insieme descrivono una retta?', 'No, l’insieme è vuoto: sono due piani paralleli.']]]
] },

'd3-3': { domanda: 'Come fa un numero solo a dirti se due frecce sono perpendicolari?', pezzi: [
 ['p', 'Il prodotto scalare prende due vettori e restituisce <b>un numero</b>. Quel numero misura quanto vanno d’accordo: positivo se puntano più o meno dalla stessa parte, negativo se si contrastano, zero se sono perpendicolari. È tutto qui, il resto è calcolo.'],
 ['h', 'La definizione'],
 ['f', '⟨~v, ~w⟩ = v₁w₁ + v₂w₂ + v₃w₃', [['~v, ~w ∈ R³', 'vettori'], ['⟨ , ⟩', 'il risultato è un <b>numero reale</b>, non un vettore'], ['ortogonali', 'se ⟨~v, ~w⟩ = 0'], ['~0', 'risulta ortogonale a tutti']]],
 ['h', 'Perché zero vuol dire perpendicolare'],
 ['p', 'Le note lo lasciano come esercizio geometrico. Basta il teorema di Pitagora: il quadrato della lunghezza di ~v è v₁² + v₂² + v₃² = ⟨~v, ~v⟩.'],
 ['passi', 'Pitagora letto al contrario', [
  ['lati ~v, ~w e ~v − ~w', 'il triangolo con i due vettori che partono dall’origine'],
  ['⟨~v − ~w, ~v − ~w⟩ = ⟨~v, ~v⟩ + ⟨~w, ~w⟩ − 2⟨~v, ~w⟩', 'sviluppi il quadrato con le proprietà qui sotto'],
  ['angolo retto ⇔ (terzo lato)² = somma dei quadrati', 'Pitagora e il suo inverso'],
  ['⇔ ⟨~v, ~w⟩ = 0', 'il termine in più deve sparire']]],
 ['p', 'Le proprietà che hai usato sono quattro: si distribuisce sulla somma, gli scalari escono, ⟨~v, ~w⟩ = ⟨~w, ~v⟩, e ⟨~v, ~v⟩ ≥ 0 con uguale solo per ~v = ~0. Le prime tre dicono che puoi «fare i conti come con i prodotti»; la quarta permette di misurare lunghezze.'],
 ['err', 'Semplificare: da ⟨~v, ~u⟩ = ⟨~v, ~w⟩ <b>non</b> segue ~u = ~w. Segue solo che ~u − ~w è perpendicolare a ~v. Per lo stesso motivo un prodotto scalare nullo non obbliga uno dei due vettori a essere nullo.'],
 ['h', 'Il piano da un punto e una perpendicolare'],
 ['p', 'Un piano è fissato da un punto w e da una freccia ~a perpendicolare: lascia la penna in verticale sul tavolo e il tavolo è determinato. Un punto x sta sul piano se lo spostamento ~x − ~w è perpendicolare ad ~a.'],
 ['fig', figNormale(), 'Tutti gli spostamenti dentro il piano sono perpendicolari alla stessa freccia.'],
 ['f', '⟨~x − ~w, ~a⟩ = 0<br>⇔ &nbsp; ax + by + cz = d', [['~a = (a, b, c)', 'vettore <b>normale</b>, non nullo'], ['d', 'aw₁ + bw₂ + cw₃, cioè ⟨~w, ~a⟩'], ['al contrario', 'dall’equazione leggi subito la normale: sono i coefficienti']]],
 ['es', 'scrivere il piano (costruito)', 'Piano per w = (2, −1, 1) perpendicolare ad ~a = (3, 1, −2).', [
  'I coefficienti sono già decisi: 3x + y − 2z = d.',
  'd si trova imponendo il passaggio: 3 · 2 − 1 − 2 = 3.'],
  '3x + y − 2z = 3.'],
 ['es', 'trovare una perpendicolare (costruito)', 'I vettori ~v = (1, 2, −2) e ~w = (4, −1, 1) sono ortogonali? E per quale k lo sono (k, 1, 3) e (2, k, −1)?', [
  '⟨~v, ~w⟩ = 4 − 2 − 2 = 0.',
  'Per l’altra coppia: 2k + k − 3 = 3k − 3.'],
  'I primi due sì. Gli altri solo per k = 1.'],
 ['h', 'Il significato di d'],
 ['p', 'Se cambi solo d, il piano <b>scorre parallelo a sé stesso</b>: la normale resta quella. Passa per l’origine quando d = 0. E puoi moltiplicare tutta l’equazione per un numero non nullo senza cambiare piano: 3x + y − 2z = 3 e 6x + 2y − 4z = 6 sono lo stesso insieme.'],
 ['idea', 'Anche una singola equazione lineare è un prodotto scalare: ax + by + cz = 0 dice «(x, y, z) è perpendicolare ad (a, b, c)». Un sistema omogeneo chiede quindi i vettori perpendicolari a tutte le righe. Tienilo da parte: rispunterà con le matrici.'],
 ['p', 'Per il piano dato in forma vettoriale ~w + λ~v + μ~u la normale deve essere ortogonale a <b>entrambe</b> le direzioni: due equazioni in tre incognite, con infinite soluzioni tutte proporzionali fra loro. Fra poco il prodotto vettoriale te ne darà una in un colpo solo.'],
 ['ricorda', ['Definizione e che tipo di oggetto è il risultato.', 'Le quattro proprietà.', 'Perché zero significa perpendicolare, con Pitagora.', 'Il piano da punto e normale, e come si trova d.', 'Che cosa succede al piano se cambia solo d.']],
 ['prova', [
  ['Il segno del prodotto scalare fra ~v e −~v?', 'Negativo se ~v ≠ ~0: è −⟨~v, ~v⟩.'],
  ['Ha senso scrivere ⟨⟨~u, ~v⟩, ~w⟩?', 'No: ⟨~u, ~v⟩ è un numero e il prodotto scalare vuole due vettori.'],
  ['La normale al piano y = 4?', '(0, 1, 0), l’asse y. Il piano è «verticale» rispetto a quell’asse e lo taglia in 4.']]]
] },

'd3-4': { domanda: 'Come capisci se due rette nello spazio si incontrano, senza disegnarle?', pezzi: [
 ['p', 'Nel piano due rette o si tagliano o sono parallele. Nello spazio c’è una terza possibilità: passano una sopra l’altra come due cavalcavia, senza toccarsi e senza essere parallele. Quindi le domande da fare sono <b>due</b>, sempre: che direzioni hanno? Hanno punti in comune?'],
 ['h', 'Il vocabolario del corso'],
 ['tab', ['Coppia', 'parallele', 'ortogonali'], [
  ['retta, retta', 'disgiunte e direttori proporzionali', 'si tagliano in un punto e ⟨~v₁, ~v₂⟩ = 0'],
  ['piano, piano', 'disgiunti (e allora le normali sono proporzionali)', 'normali ortogonali: ⟨~a₁, ~a₂⟩ = 0'],
  ['retta, piano', 'disgiunti (e allora ⟨~v, ~a⟩ = 0)', '~v e ~a <b>proporzionali</b>']]],
 ['p', 'Due avvertenze sulle convenzioni. Qui «parallelo» implica <b>disgiunto</b>: una retta non è parallela a sé stessa, e una retta contenuta in un piano non è parallela a quel piano. E «ortogonali» per due rette richiede che si incontrino. Altri libri, Martelli compreso in alcuni punti, sono più larghi: all’esame usa le definizioni delle note.'],
 ['h', 'Due rette: la procedura'],
 ['ul', ['<b>Direttori proporzionali?</b> Se sì, prendi un punto della prima e guarda se sta sulla seconda: se ci sta coincidono, altrimenti sono parallele.', '<b>Direttori non proporzionali?</b> Uguaglia le due scritture parametriche, con <b>lettere diverse</b> per i parametri. Tre equazioni, due incognite: se c’è soluzione si tagliano in un punto, altrimenti sono <b>sghembe</b>.']],
 ['es', 'due rette (costruito)', 'Che posizione hanno (1, 0, 2) + λ(1, 1, 0) e (0, 1, 0) + μ(0, 1, 1)?', [
  'Direttori (1, 1, 0) e (0, 1, 1): non proporzionali.',
  'Prima coordinata: 1 + λ = 0, quindi λ = −1.',
  'Seconda: λ = 1 + μ, quindi μ = −2.',
  'Terza, che non ho ancora usato: 2 = μ? No, μ = −2.'],
  'Nessun punto comune: sono sghembe.'],
 ['err', 'Usare la stessa lettera λ per le due rette. Chiederesti che i due «viaggiatori» siano nello stesso punto <b>nello stesso istante</b>, mentre ti interessa solo se le strade si incrociano.'],
 ['h', 'Retta e piano'],
 ['f', '⟨~v, ~a⟩ ≠ 0 &nbsp; ⇔ &nbsp; un punto comune', [['~v', 'direttore della retta'], ['~a', 'normale del piano'], ['= 0', 'la retta è parallela <b>oppure contenuta</b>: prova un suo punto']]],
 ['passi', 'Perché', [
  ['⟨~w + λ~v, ~a⟩ = d', 'sostituisci il punto generico della retta nel piano'],
  ['⟨~w, ~a⟩ + λ⟨~v, ~a⟩ = d', 'una sola equazione, con incognita λ'],
  ['⟨~v, ~a⟩ ≠ 0', 'si divide: un solo λ, un solo punto'],
  ['⟨~v, ~a⟩ = 0', 'λ sparisce: o l’uguaglianza è vera sempre (contenuta) o mai (parallela)']]],
 ['fig', figPosizioni(), 'Nel primo disegno il prodotto scalare è nullo per tutte e due le rette: serve un punto per distinguerle. Nel secondo, il caso che nel piano non esiste.'],
 ['es', 'parallela o contenuta (costruito)', 'La retta (1, 1, 1) + λ(2, −1, 1) rispetto ai piani x + y − z = 4 e x + y − z = 1.', [
  'La normale è la stessa: ~a = (1, 1, −1).',
  '⟨~v, ~a⟩ = 2 − 1 − 1 = 0: niente punto unico.',
  'Il punto (1, 1, 1) dà 1 + 1 − 1 = 1.'],
  'Parallela al primo piano, contenuta nel secondo.'],
 ['h', 'Due piani'],
 ['p', 'Se le normali <b>non</b> sono proporzionali, l’intersezione è una retta. Se lo sono, scala un’equazione finché i coefficienti coincidono e confronta i termini noti: uguali, stesso piano; diversi, paralleli. Per esempio x − y + 2z = 1 e 2x − 2y + 4z = 5: raddoppio la prima, ottengo 2 contro 5, quindi sono paralleli.'],
 ['p', 'Nota l’incrocio che confonde tutti: per <b>retta e piano</b> i ruoli si scambiano. Direttore e normale proporzionali vuol dire ortogonali; direttore e normale ortogonali vuol dire parallela o contenuta. Il motivo è che la normale descrive il piano «dal di fuori».'],
 ['ricorda', ['Le definizioni di parallelo e ortogonale per le tre coppie.', 'Le due domande da farsi per due rette.', 'Che cosa sono le rette sghembe.', 'Che cosa dice ⟨v, a⟩ e che cosa resta da controllare.', 'Come si confrontano due piani con normali proporzionali.']],
 ['prova', [
  ['Due rette ortogonali alla stessa retta sono parallele fra loro?', 'Nello spazio no: gli assi x e y sono entrambi ortogonali all’asse z.'],
  ['Due rette contenute in due piani paralleli possono incontrarsi?', 'No. Possono essere parallele o sghembe.'],
  ['Un piano e una retta con direttore proporzionale alla normale: quanti punti comuni?', 'Uno: ⟨~v, ~a⟩ è un multiplo non nullo di ⟨~a, ~a⟩, che è positivo.']]]
] },

'd3-5': { domanda: 'Perché il prodotto scalare di due vettori non può superare il prodotto delle lunghezze?', pezzi: [
 ['p', 'La lunghezza viene da Pitagora, applicato due volte: prima sul pavimento, poi in altezza. Da lì nascono la distanza fra punti e due disuguaglianze che sembrano astratte ma dicono cose che sai già camminando: la strada dritta è la più corta.'],
 ['h', 'Norma e distanza'],
 ['f', '‖~v‖ = √⟨~v, ~v⟩ = √(v₁² + v₂² + v₃²)<br>dist(v, w) = ‖~v − ~w‖', [['‖~v‖', 'norma: la lunghezza della freccia, cioè la distanza di v dall’origine'], ['‖~v‖ = 0', 'solo per ~v = ~0'], ['‖λ~v‖', '|λ| ‖~v‖, con il <b>valore assoluto</b>']]],
 ['p', 'Da ogni ~v ≠ ~0 ottieni una freccia di lunghezza 1 con la stessa direzione dividendo per la norma: ~v/‖~v‖ si chiama <b>versore</b>.'],
 ['es', 'distanza e versore (costruito)', 'Distanza fra A = (1, 2, 0) e B = (4, 0, 1). Versore di (1, 2, 2).', [
  'B − A = (3, −2, 1): somma dei quadrati 9 + 4 + 1 = 14.',
  '‖(1, 2, 2)‖ = √(1 + 4 + 4) = 3.'],
  'Distanza √14, circa 3,74. Versore (1/3, 2/3, 2/3).'],
 ['h', 'Cauchy-Schwarz'],
 ['f', '|⟨~v, ~w⟩| ≤ ‖~v‖ ‖~w‖', [['vale', 'per <b>tutti</b> i vettori'], ['uguale', 'se e solo se ~v e ~w sono proporzionali']]],
 ['p', 'L’idea della dimostrazione è furba: una lunghezza al quadrato non è mai negativa, qualunque cosa ci metti dentro. Si prende ~v − λ~w e si guarda che cosa impone questa banalità <b>per ogni λ</b>.'],
 ['passi', 'Dimostrazione', [
  ['~w = ~0 : 0 ≤ 0', 'caso ovvio; da qui in poi ~w ≠ ~0'],
  ['0 ≤ ‖~v − λ~w‖²', 'vero per ogni λ reale'],
  ['= ‖~v‖² − 2λ⟨~v, ~w⟩ + λ²‖~w‖²', 'sviluppi: è un polinomio di secondo grado in λ, con primo coefficiente ‖~w‖² > 0'],
  ['Δ ≤ 0', 'una parabola che non scende mai sotto zero non può avere due radici distinte'],
  ['4⟨~v, ~w⟩² − 4‖~v‖²‖~w‖² ≤ 0', 'scrivi il discriminante'],
  ['|⟨~v, ~w⟩| ≤ ‖~v‖ ‖~w‖', 'dividi per 4 e fai la radice']]],
 ['p', '<b>Quando è uguale?</b> Se Δ = 0 la parabola tocca lo zero in un λ₀: allora ‖~v − λ₀~w‖ = 0, cioè ~v = λ₀~w. Sono proporzionali.'],
 ['slide', 'A p. 21 le note scrivono che con discriminante negativo il trinomio aλ² + bλ + c è < 0 per ogni λ. È un refuso: il trinomio ha <b>il segno di a</b>. Qui a = ‖~w‖² è positivo, quindi è > 0, ed è proprio questo il caso ammesso dalla disuguaglianza. La conclusione della dimostrazione non cambia.'],
 ['h', 'La disuguaglianza triangolare'],
 ['f', '‖~v + ~w‖ ≤ ‖~v‖ + ‖~w‖', [['uguale', 'solo se uno è multiplo dell’altro con coefficiente <b>≥ 0</b>: stessa retta, stesso verso']]],
 ['passi', 'Da Cauchy-Schwarz in due righe', [
  ['‖~v + ~w‖² = ‖~v‖² + 2⟨~v, ~w⟩ + ‖~w‖²', 'sviluppi il quadrato'],
  ['≤ ‖~v‖² + 2‖~v‖‖~w‖ + ‖~w‖²', 'il prodotto scalare è al più il prodotto delle norme'],
  ['= (‖~v‖ + ‖~w‖)²', 'e fai la radice: sono tutti numeri ≥ 0']]],
 ['fig', figTriang(), 'Andare dall’inizio alla fine passando per un punto intermedio non accorcia mai la strada.'],
 ['es', 'verifica con i numeri (costruito)', '~v = (1, 2, 2), ~w = (2, −1, 2). Controlla le due disuguaglianze.', [
  '‖~v‖ = 3, ‖~w‖ = 3, ⟨~v, ~w⟩ = 2 − 2 + 4 = 4.',
  'Cauchy-Schwarz: 4 ≤ 9.',
  '~v + ~w = (3, 1, 4), norma √26, circa 5,10.',
  'Triangolare: 5,10 ≤ 6. E 9 + 2 · 4 + 9 = 26, come deve.'],
  'Valgono entrambe, e con il segno stretto: i due vettori non sono proporzionali.'],
 ['err', 'Scrivere ‖~v + ~w‖ = ‖~v‖ + ‖~w‖. È falso quasi sempre. E ‖−3~v‖ è 3‖~v‖, non −3‖~v‖: una lunghezza non è negativa.'],
 ['h', 'Un uso che non ti aspetti'],
 ['p', 'Quanto può valere al massimo x + 2y + 2z se (x, y, z) sta sulla sfera di raggio 1? È ⟨(x, y, z), (1, 2, 2)⟩, quindi al più 1 · 3 = 3. E ci si arriva, perché l’uguaglianza vale per vettori proporzionali: nel punto (1/3, 2/3, 2/3). Un problema di massimo risolto senza derivate.'],
 ['ricorda', ['Norma, distanza, versore.', 'Enunciato di Cauchy-Schwarz e caso di uguaglianza.', 'La dimostrazione con il discriminante, e perché Δ ≤ 0.', 'La triangolare ricavata da Cauchy-Schwarz.', 'Il segno di un trinomio con discriminante negativo.']],
 ['prova', [
  ['Se ‖~v‖ = 2 e ‖~w‖ = 5, fra quali valori sta ⟨~v, ~w⟩?', 'Fra −10 e 10, estremi compresi.'],
  ['Quando ‖~v + ~w‖² = ‖~v‖² + ‖~w‖²?', 'Quando ⟨~v, ~w⟩ = 0: è il teorema di Pitagora.'],
  ['‖~v − ~w‖ può superare ‖~v‖ + ‖~w‖?', 'No: applica la triangolare a ~v e −~w, che ha la stessa norma di ~w.']]]
] },

'd4-1': { domanda: 'Come misuri l’angolo fra due frecce conoscendo solo le coordinate?', pezzi: [
 ['p', 'Il segno del prodotto scalare diceva già se l’angolo è acuto, retto o ottuso. Se però dividi per le due lunghezze, togli l’effetto «quanto sono lunghe» e resta solo <b>quanto sono allineate</b>: un numero fra −1 e 1. Ed è un coseno.'],
 ['h', 'La definizione'],
 ['f', 'α = arccos ' + fr('⟨~v, ~w⟩', '‖~v‖ ‖~w‖') + ' ∈ [0, π]', [['~v, ~w', '<b>non nulli</b>: ~0 non ha direzione'], ['frazione', 'sta in [−1, 1] grazie a Cauchy-Schwarz: per questo l’arccos si può fare'], ['α', 'l’angolo più piccolo dei due, mai oltre 180°']]],
 ['f', '⟨~v, ~w⟩ = ‖~v‖ ‖~w‖ cos α', [['stessa cosa', 'rigirata: è la forma che usi in Fisica per il lavoro']]],
 ['h', 'Perché è proprio l’angolo che disegni'],
 ['passi', 'Il controllo nel piano', [
  ['~v/‖~v‖ = (cos α, sin α)', 'un vettore lungo 1 sta sulla circonferenza unitaria; α è la sua direzione'],
  ['~w/‖~w‖ = (cos β, sin β)', 'stessa cosa per l’altro'],
  ['prodotto = cos α cos β + sin α sin β', 'definizione di prodotto scalare'],
  ['= cos(α − β)', 'formula di sottrazione: è il coseno dell’angolo compreso']]],
 ['p', 'Le lunghezze non contano perché escono dal prodotto scalare e si semplificano: raddoppiare ~v non cambia l’angolo. Cambiarlo di segno sì: diventa il supplementare.'],
 ['fig', figAngolo(), 'Il segno si legge prima ancora di fare la divisione. Usalo per controllare il risultato dell’arccos.'],
 ['es', 'un angolo pulito (costruito)', 'Angolo fra ~v = (1, 0, 1) e ~w = (0, 1, 1).', [
  '⟨~v, ~w⟩ = 0 + 0 + 1 = 1.',
  '‖~v‖ = ‖~w‖ = √2, prodotto 2.',
  'cos α = 1/2.'],
  'α = π/3, cioè 60°.'],
 ['es', 'gli angoli di un triangolo (costruito)', 'Triangolo di vertici A = (0, 1, 0), B = (1, 1, 1), C = (0, 2, 1). Calcola l’angolo in A e quello in B.', [
  'In A le frecce devono <b>uscire da A</b>: B − A = (1, 0, 1), C − A = (0, 1, 1). È l’esempio di prima: 60°.',
  'In B escono da B: A − B = (−1, 0, −1), C − B = (−1, 1, 0).',
  'Prodotto scalare 1, norme √2 e √2: ancora cos = 1/2.'],
  '60° e 60°: il triangolo è equilatero, infatti i lati sono tutti √2.'],
 ['err', 'Usare B − A e C − B per l’angolo in B. Una entra in B e l’altra esce: ottieni il <b>supplementare</b>, 120° invece di 60°. Per un angolo in un vertice le due frecce partono tutte e due da lì.'],
 ['h', 'Valori da riconoscere'],
 ['tab', ['Rapporto', 'α', 'Situazione'], [
  ['1', '0°', 'stesso verso'], ['√2/2', '45°', ''], ['1/2', '60°', ''], ['0', '90°', 'ortogonali'], ['−1/2', '120°', ''], ['−1', '180°', 'versi opposti']]],
 ['p', 'Se il rapporto non è notevole, lascia scritto arccos(…): è una risposta esatta. Se invece ti esce un numero maggiore di 1 in valore assoluto, non è un caso strano: Cauchy-Schwarz lo vieta, quindi c’è <b>un errore di conto</b>.'],
 ['h', 'Il teorema del coseno, gratis'],
 ['p', 'Sviluppa ‖~v − ~w‖² e sostituisci il prodotto scalare: viene ‖~v‖² + ‖~w‖² − 2‖~v‖‖~w‖ cos α. È il teorema di Carnot della scuola, e qui è una riga. Quando α = 90° torna Pitagora.'],
 ['idea', 'Nota la direzione del ragionamento. In R³ l’angolo lo vedevi già; qui però lo si <b>definisce</b> con il prodotto scalare. Il vantaggio arriva dopo: la stessa formula dà un angolo fra vettori con 4 o 100 coordinate, dove non c’è niente da vedere.'],
 ['ricorda', ['La formula, con le ipotesi e l’intervallo di α.', 'Dove serve Cauchy-Schwarz.', 'La verifica nel piano con cos(α − β).', 'Quali frecce usare per l’angolo in un vertice.', 'Che cosa succede all’angolo se cambi segno a un vettore.']],
 ['prova', [
  ['~v e ~w formano 70°. Quale angolo formano −2~v e 5~w?', '110°: le lunghezze non contano, il segno meno manda nel supplementare.'],
  ['Trovi cos α = 1,2. Che cosa fai?', 'Ricontrolli: di solito è una norma senza radice o un segno sbagliato.'],
  ['‖~v‖ = 2, ‖~w‖ = 3, angolo 60°. Quanto vale ‖~v + ~w‖²?', '4 + 9 + 2 · 3 = 19, perché ⟨~v, ~w⟩ = 2 · 3 · 1/2 = 3.']]]
] },

'd4-2': { domanda: 'Perché con la retta e il piano compare il seno, e con tutto il resto il coseno?', pezzi: [
 ['p', 'Fra due <b>frecce</b> l’angolo va da 0° a 180°. Una <b>retta</b> però non ha un verso: due rette che si tagliano formano quattro angoli, uguali a coppie, e per accordo si prende il più piccolo. Nelle formule questo si traduce in un valore assoluto. Il seno arriva perché di un piano conosci la perpendicolare, non una direzione interna.'],
 ['h', 'Due rette incidenti'],
 ['f', 'α = arccos ' + fr('|⟨~v₁, ~v₂⟩|', '‖~v₁‖ ‖~v₂‖') + ' ∈ ]0, π/2]', [['~v₁, ~v₂', 'direttori'], ['| |', 'sceglie automaticamente l’angolo acuto fra i due supplementari'], ['ipotesi', 'le rette si tagliano in <b>un punto</b>']]],
 ['passi', 'Perché basta il valore assoluto', [
  ['~v₁ e ~v₂ → α', 'un angolo fra le frecce'],
  ['−~v₁ e ~v₂ → α′ = π − α', 'stessa retta, freccia girata: il coseno cambia segno'],
  ['min(α, α′)', 'è quello con il coseno ≥ 0'],
  ['cos = |⟨~v₁, ~v₂⟩| / (‖~v₁‖ ‖~v₂‖)', 'cioè il valore assoluto del rapporto']]],
 ['es', 'rette (costruito)', 'Angolo fra (0, 0, 0) + λ(1, 0, 1) e (0, 0, 0) + μ(−1, 1, 0).', [
  'Si tagliano nell’origine e i direttori non sono proporzionali.',
  '⟨~v₁, ~v₂⟩ = −1; norme √2 e √2.',
  'Le frecce fanno 120°. Per le rette: |−1|/2 = 1/2.'],
  '60°.'],
 ['h', 'Due piani'],
 ['f', 'α = arccos ' + fr('|⟨~a₁, ~a₂⟩|', '‖~a₁‖ ‖~a₂‖'), [['~a₁, ~a₂', 'le normali'], ['ipotesi', 'i piani si tagliano in una retta']]],
 ['p', 'Perché l’angolo fra le normali è quello fra i piani? Guarda un libro socchiuso di taglio: se giri una pagina di 30°, anche la freccia perpendicolare a quella pagina gira di 30°. Per esempio (costruito) x + y = 1 e y + z = 0 hanno normali (1, 1, 0) e (0, 1, 1): rapporto 1/2, angolo 60°.'],
 ['h', 'Retta e piano'],
 ['p', 'L’angolo fra una retta e un piano è quello fra la retta e la sua <b>ombra</b> sul piano. Tu però conosci la normale, che con il piano fa 90°. Quindi calcoli l’angolo β con la normale e poi fai il complementare. Ma cos β = sin(90° − β): invece di sottrarre dopo, usi subito l’arcoseno.'],
 ['fig', figRettaPiano(), 'α e β insieme fanno un angolo retto. Il prodotto scalare ti dà β, a te serve α.'],
 ['f', 'α = ' + fr('π', '2') + ' − arccos ' + fr('|⟨~v, ~a⟩|', '‖~v‖ ‖~a‖') + '<br>= arcsin ' + fr('|⟨~v, ~a⟩|', '‖~v‖ ‖~a‖'), [['~v', 'direttore della retta'], ['~a', 'normale del piano'], ['ipotesi', 'un punto comune, cioè ⟨~v, ~a⟩ ≠ 0'], ['α = π/2', 'quando ~v e ~a sono proporzionali']]],
 ['es', 'retta e piano (costruito)', 'Angolo fra la retta (0, 0, 2) + λ(1, 0, 1) e il piano x + y = 3.', [
  '~v = (1, 0, 1), ~a = (1, 1, 0): prodotto scalare 1, diverso da zero, quindi si tagliano.',
  'Rapporto 1/(√2 · √2) = 1/2.',
  'Angolo con il piano: arcsin(1/2).'],
  '30°. Con la normale sarebbero 60°: è l’errore classico.'],
 ['err', 'Usare arccos anche per retta e piano. Fai la prova con un caso estremo: un palo piantato dritto ha ~v = ~a, rapporto 1. arccos dà 0°, arcsin dà 90°. Solo il secondo è giusto.'],
 ['tab', ['Coppia', 'vettori da usare', 'funzione'], [
  ['retta, retta', 'due direttori', 'arccos'],
  ['piano, piano', 'due normali', 'arccos'],
  ['retta, piano', 'direttore e normale', '<b>arcsin</b>']]],
 ['p', 'La regola dietro la tabella: se i due vettori sono dello stesso tipo (tutti e due dentro, o tutti e due fuori) usi il coseno; se sono di tipo diverso, il seno.'],
 ['p', 'E prima di calcolare, <b>controlla l’ipotesi</b>. Per rette sghembe o parallele, e per retta e piano disgiunti, le note non definiscono l’angolo. Se le equazioni sono cartesiane, il direttore va prima ricavato.'],
 ['ricorda', ['Perché per le rette serve il valore assoluto.', 'Le tre formule, ciascuna con la sua ipotesi.', 'Perché l’angolo fra piani è quello fra le normali.', 'Perché fra retta e piano c’è l’arcoseno.', 'La prova del palo verticale.']],
 ['prova', [
  ['Due piani hanno normali che fanno 150°. Che angolo formano?', '30°: si prende l’angolo acuto.'],
  ['Una retta fa 20° con la normale di un piano. E con il piano?', '70°, il complementare.'],
  ['L’asse z e il piano z = 7?', '90°: il direttore (0, 0, 1) è proporzionale alla normale.']]]
] },

'd4-3': { domanda: 'Qual è il punto di una retta più vicino a te, e come lo trovi?', pezzi: [
 ['p', 'Pensa all’ombra di un bastone con il sole a picco su una retta: l’ombra è la parte del bastone che «va nella direzione» della retta, e ciò che manca per tornare alla punta è <b>perpendicolare</b>. Questa scomposizione, una parte lungo e una parte di traverso, risolve quasi tutti i problemi di distanza.'],
 ['h', 'La formula'],
 ['f', '~p = ' + fr('⟨~v, ~w⟩', '⟨~w, ~w⟩') + ' ~w', [['~p', 'proiezione ortogonale di ~v su ~w: un <b>vettore</b>'], ['~w ≠ ~0', 'dà la direzione su cui proietti'], ['⟨~w, ~w⟩', 'è ‖~w‖², <b>senza radice</b>'], ['⟨~v, ~w⟩ < 0', '~p punta dalla parte opposta a ~w']]],
 ['passi', 'Da dove viene', [
  ['~p = λ~w', 'l’ombra sta sulla retta di ~w: manca solo il numero λ'],
  ['⟨~v − ~p, ~w⟩ = 0', 'ciò che avanza deve essere perpendicolare'],
  ['⟨~v, ~w⟩ − λ⟨~w, ~w⟩ = 0', 'sostituisci ~p e distribuisci'],
  ['λ = ⟨~v, ~w⟩ / ⟨~w, ~w⟩', 'si può dividere perché ~w ≠ ~0']]],
 ['fig', figProiezione(), 'Non serve ricordare la formula: basta il disegno e la condizione di perpendicolarità.'],
 ['es', 'scomporre un vettore (costruito)', 'Proietta ~v = (3, 1, 2) su ~w = (1, 1, 0).', [
  '⟨~v, ~w⟩ = 4, ⟨~w, ~w⟩ = 2, λ = 2.',
  '~p = (2, 2, 0).',
  '~v − ~p = (1, −1, 2). Controllo: ⟨~v − ~p, ~w⟩ = 1 − 1 = 0.'],
  '~v = (2, 2, 0) + (1, −1, 2): una parte lungo ~w, una di traverso.'],
 ['err', 'Dividere per ‖~w‖ invece che per ‖~w‖². Prova con ~w lungo 10: la proiezione non può dipendere da quanto è lungo ~w, solo dalla direzione. Nella formula giusta ~w compare due volte sopra e due sotto, e la lunghezza si semplifica.'],
 ['h', 'Perché è anche il punto più vicino'],
 ['p', 'Se ti sposti dal piede p a un altro punto q della retta, il triangolo fra v, p e q è rettangolo in p: ‖~v − ~q‖² = ‖~v − ~p‖² + ‖~p − ~q‖². Il secondo pezzo è ≥ 0, quindi la distanza può solo crescere. <b>Perpendicolare e più vicino sono la stessa cosa.</b>'],
 ['h', 'Distanza di un punto da una retta'],
 ['p', 'Porta il problema nell’origine: prendi un punto w₀ della retta e proietta P − w₀ sul direttore. La parte di traverso è la distanza.'],
 ['es', 'punto e retta (costruito)', 'Distanza di P = (1, 3, 3) dalla retta (1, 0, 0) + λ(1, 1, 1).', [
  'P − w₀ = (0, 3, 3).',
  'λ = 6/3 = 2: proiezione (2, 2, 2).',
  'Avanza (−2, 1, 1), di norma √(4 + 1 + 1).',
  'Il piede è w₀ + (2, 2, 2) = (3, 2, 2).'],
  'Distanza √6, piede (3, 2, 2).'],
 ['h', 'Distanza di un punto da un piano'],
 ['f', 'dist(P, π) = ' + fr('|ax₀ + by₀ + cz₀ − d|', '√(a² + b² + c²)'), [['P = (x₀, y₀, z₀)', 'il punto'], ['π', 'ax + by + cz = d'], ['numeratore', 'di quanto P «sbaglia» l’equazione'], ['denominatore', 'la norma della normale']]],
 ['p', 'È ancora una proiezione, questa volta <b>sulla normale</b>: se w sta sul piano, la distanza è la lunghezza della proiezione di P − w su ~a, cioè |⟨~P − ~w, ~a⟩|/‖~a‖; e ⟨~w, ~a⟩ = d.'],
 ['es', 'punto e piano (costruito)', 'Distanza di P = (3, −1, 3) dal piano 2x − y + 2z = 4, e punto del piano più vicino.', [
  'Scarto: 6 + 1 + 6 − 4 = 9.',
  'Norma di ~a = (2, −1, 2): √9 = 3. Distanza 9/3 = 3.',
  'Per il piede togli da P il multiplo giusto della normale: scarto/‖~a‖² = 9/9 = 1.',
  'H = (3, −1, 3) − (2, −1, 2).'],
  'Distanza 3, H = (1, 0, 1). Controllo: 2 − 0 + 2 = 4.'],
 ['p', 'Per due piani paralleli prendi un punto qualunque del primo e misura la distanza dal secondo. Lo stesso per una retta parallela a un piano.'],
 ['int', 'Se devi proiettare un vettore sul <b>piano</b> per l’origine con normale ~a, fai il contrario: togli la parte lungo la normale, ~v − (⟨~v, ~a⟩/⟨~a, ~a⟩)~a. Nel secondo parziale questa idea diventa la proiezione su un sottospazio qualunque.'],
 ['ricorda', ['La formula della proiezione, ricavata dalla perpendicolarità.', 'Perché a denominatore c’è la norma al quadrato.', 'Perché il piede della perpendicolare è il punto più vicino.', 'Distanza punto-retta, con il piede.', 'Distanza punto-piano: formula e motivo.']],
 ['prova', [
  ['Proietti ~v su ~w e ottieni ~0. Che cosa sai?', 'Che ~v e ~w sono ortogonali.'],
  ['Quanto vale la proiezione di ~v su 5~w rispetto a quella su ~w?', 'È identica: conta solo la direzione.'],
  ['Se P sta sul piano, quanto fa la formula della distanza?', '0: il numeratore è lo scarto dall’equazione, che è soddisfatta.']]]
] },

'd4-4': { domanda: 'Come trovi al volo una freccia perpendicolare a due frecce date?', pezzi: [
 ['p', 'Con il prodotto scalare dovresti risolvere due equazioni. Il prodotto vettoriale fa il lavoro per te: gli dai due vettori e ti restituisce <b>un vettore</b> perpendicolare a entrambi, lungo quanto l’area che racchiudono. C’è un prezzo: funziona <b>solo in R³</b>.'],
 ['h', 'La definizione'],
 ['f', '~v × ~w =<br>( v₂w₃ − v₃w₂ ,<br>&nbsp; −(v₁w₃ − v₃w₁) ,<br>&nbsp; v₁w₂ − v₂w₁ )', [['~v, ~w ∈ R³', 'vettori'], ['prima coordinata', 'copri la prima colonna e fai il prodotto in croce delle altre due'], ['meno in mezzo', 'la seconda coordinata cambia segno: è quella che si sbaglia']]],
 ['p', 'Il modo comodo: scrivi ~v sopra e ~w sotto. Per ogni coordinata copri la sua colonna e calcoli «alto-basso meno basso-alto» con le due rimaste. Alla coordinata centrale metti un meno davanti.'],
 ['es', 'il conto e i due controlli (costruito)', 'Calcola ~v × ~w con ~v = (1, 2, 0), ~w = (0, 1, 3).', [
  'Prima: 2 · 3 − 0 · 1 = 6.',
  'Seconda: −(1 · 3 − 0 · 0) = −3.',
  'Terza: 1 · 1 − 2 · 0 = 1.',
  'Controllo con ~v: 6 − 6 + 0 = 0. Con ~w: 0 − 3 + 3 = 0.'],
  '(6, −3, 1). I due prodotti scalari nulli vanno verificati <b>sempre</b>: costano dieci secondi.'],
 ['h', 'Le regole'],
 ['ul', ['Si distribuisce sulla somma e gli scalari escono, come sempre.', '<b>Cambia segno se scambi</b>: ~v × ~w = −(~w × ~v).', 'È ~0 esattamente quando i due vettori sono proporzionali. In particolare ~v × ~v = ~0.', 'Il verso segue la mano destra: ~e₁ × ~e₂ = ~e₃, ~e₂ × ~e₃ = ~e₁, ~e₃ × ~e₁ = ~e₂.']],
 ['err', 'Trattarlo come un prodotto normale. Non è commutativo e <b>non è nemmeno associativo</b>: (~e₁ × ~e₁) × ~e₂ = ~0, ma ~e₁ × (~e₁ × ~e₂) = ~e₁ × ~e₃ = −~e₂. Le parentesi contano.'],
 ['h', 'La lunghezza è un’area'],
 ['f', '‖~v × ~w‖ = ‖~v‖ ‖~w‖ sin α', [['α ∈ [0, π]', 'angolo fra i due vettori: il seno è ≥ 0'], ['parallelogramma', 'base ‖~v‖, altezza ‖~w‖ sin α'], ['triangolo', 'la metà']]],
 ['passi', 'Dimostrazione', [
  ['‖~v × ~w‖² = ‖~v‖²‖~w‖² − ⟨~v, ~w⟩²', 'si verifica sviluppando le coordinate: è un conto lungo, ma solo conto'],
  ['= ‖~v‖²‖~w‖² (1 − cos² α)', 'sostituisci ⟨~v, ~w⟩ = ‖~v‖‖~w‖ cos α'],
  ['= ‖~v‖²‖~w‖² sin² α', 'e fai la radice: sin α non è negativo']]],
 ['p', 'La prima riga regala anche Cauchy-Schwarz un’altra volta: il primo membro è un quadrato, quindi il secondo non può essere negativo.'],
 ['fig', figVettoriale(), 'Il risultato esce dal piano dei due vettori. Se lo scambi, punta dalla parte opposta ma l’area è la stessa.'],
 ['h', 'A che cosa serve'],
 ['es', 'piano e area da tre punti (costruito)', 'A = (1, 0, 0), B = (2, 2, 0), C = (1, 1, 3). Trova il piano per i tre punti e l’area del triangolo.', [
  'B − A = (1, 2, 0) e C − A = (0, 1, 3): sono i vettori di prima.',
  'Normale: (6, −3, 1). Il piano è 6x − 3y + z = d.',
  'Passa per A: d = 6. Controllo con C: 6 − 3 + 3 = 6.',
  'Area: metà di √(36 + 9 + 1) = √46.'],
  'Piano 6x − 3y + z = 6, area √46/2, circa 3,39.'],
 ['p', 'Confronta con l’eliminazione dei parametri di due pagine fa: qui non c’è nessun sistema da risolvere.'],
 ['p', '<b>Direttore di una retta data da due piani.</b> La retta sta in entrambi, quindi il suo direttore è perpendicolare a entrambe le normali: ~a₁ × ~a₂. Per x + y + z = 3 e x − y + 2z = 1 viene (1 · 2 − 1 · (−1), −(1 · 2 − 1 · 1), 1 · (−1) − 1 · 1) = (3, −1, −2): proporzionale a (−3, 1, 2), quello trovato a mano nella pagina sulle equazioni.'],
 ['int', '<b>Distanza fra rette sghembe</b>, che le note non trattano. La direzione perpendicolare a tutte e due è ~n = ~v₁ × ~v₂; presi A sulla prima e B sulla seconda, la distanza è la proiezione di B − A su ~n: |⟨~B − ~A, ~n⟩|/‖~n‖.'],
 ['ricorda', ['La definizione, con il segno della seconda coordinata.', 'Le proprietà: scambio, proporzionali, base canonica.', 'I due controlli di ortogonalità.', 'La norma come area, con la dimostrazione.', 'Piano per tre punti e direttore dell’intersezione.']],
 ['prova', [
  ['~v × ~w = (1, 2, 3) e scambi i vettori. Risultato?', '(−1, −2, −3).'],
  ['Sai che ~v × ~w = ~0 e nessuno dei due è nullo. E l’angolo?', '0° oppure 180°: sono proporzionali.'],
  ['~v × ~w può essere uguale a ~v, con ~v ≠ ~0?', 'No: deve essere ortogonale a ~v, e ~v non è ortogonale a sé stesso.']]]
] },

'd4-5': { domanda: 'Che cosa hanno in comune una parabola per tre punti, una bilancia in equilibrio e tre piani che si tagliano?', pezzi: [
 ['p', 'Sono tutti lo stesso oggetto: un <b>sistema di equazioni lineari</b>. È la ragione per cui esiste questo corso. La geometria ti aiuta a vedere che cosa può succedere; l’algebra ti dà un metodo che funziona anche quando non c’è più niente da vedere.'],
 ['h', 'Intersecare vuol dire «e»'],
 ['p', 'Un punto sta nell’intersezione se soddisfa le equazioni dell’uno <b>e</b> dell’altro. Quindi intersecare significa mettere insieme le equazioni e risolvere. Conta solo scegliere la forma comoda.'],
 ['tab', ['Intersezione', 'come conviene', 'che cosa può uscire'], [
  ['retta, piano', 'parametrica dentro cartesiana', 'un punto, vuoto, tutta la retta'],
  ['piano, piano', 'le due cartesiane insieme', 'una retta, vuoto, tutto il piano'],
  ['retta, retta', 'uguaglia le due parametriche', 'un punto, vuoto, tutta la retta'],
  ['tre piani', 'sistema 3 × 3', 'un punto, una retta, un piano, vuoto']]],
 ['es', 'retta e piano (costruito)', 'Dove la retta (1, 0, 2) + λ(1, 1, −1) buca il piano x + y + z = 5?', [
  'Punto generico: (1 + λ, λ, 2 − λ).',
  'Sostituisco: 1 + λ + λ + 2 − λ = 3 + λ.',
  '3 + λ = 5 dà λ = 2.'],
  'Nel punto (3, 2, 0). Controllo: 3 + 2 + 0 = 5.'],
 ['es', 'tre piani, un punto (costruito)', 'Interseca x + y + z = 6, x − y + z = 2, z = 1.', [
  'Prima meno seconda: 2y = 4, quindi y = 2.',
  'Con z = 1, dalla prima: x = 3.'],
  '(3, 2, 1). Ho risolto <b>sottraendo equazioni</b>: è l’idea che Gauss trasforma in un metodo.'],
 ['h', 'Tre piani senza punti comuni'],
 ['p', 'Si può non avere soluzioni in due modi. Il primo è ovvio: due piani sono paralleli. Il secondo no: i piani si tagliano <b>a due a due</b> in tre rette parallele, come le facce di una tenda. Per esempio y = 0, z = 0 e y + z = 1: ogni coppia ha una retta in comune, tutti e tre insieme niente, perché 0 + 0 non fa 1.'],
 ['fig', figPrisma(), 'I piani visti di taglio diventano rette. Con tre piani per la stessa retta le soluzioni sono infinite; con la «tenda» non ce ne sono.'],
 ['err', 'Concludere «le normali sono tutte diverse, quindi c’è un punto». Controllare le coppie <b>non basta</b>: nella tenda nessuna coppia è parallela. Bisogna guardare le tre equazioni insieme.'],
 ['idea', 'In ogni tabella i risultati possibili sono sempre gli stessi tre tipi: <b>nessuna soluzione, una sola, infinite</b>. Due soluzioni esatte non capitano mai: se due punti distinti risolvono un sistema lineare, lo risolve tutta la retta che li unisce.'],
 ['passi', 'Perché mai esattamente due', [
  ['⟨~a, ~p⟩ = d , ⟨~a, ~q⟩ = d', 'p e q risolvono entrambi un’equazione del sistema'],
  ['⟨~a, ~p + λ(~q − ~p)⟩', 'prendi un punto qualunque della retta per p e q'],
  ['= d + λ(d − d) = d', 'la risolve anche lui. Vale per ogni equazione, quindi per tutto il sistema']]],
 ['h', 'Problemi che non sembrano geometria'],
 ['p', 'La regola per tradurli: dai un nome alle quantità incognite e scrivi <b>una riga per ogni condizione</b>. L’equazione è lineare se le incognite compaiono solo alla prima potenza e mai moltiplicate fra loro.'],
 ['es', 'una parabola su misura (costruito)', 'Trova y = αx² + βx + γ passante per (0, 1), (1, 0), (2, 3).', [
  'Le incognite sono α, β, γ, <b>non</b> x e y. In quelle il problema è lineare.',
  'Da (0, 1): γ = 1.',
  'Da (1, 0): α + β + 1 = 0.',
  'Da (2, 3): 4α + 2β + 1 = 3, cioè 2α + β = 1.',
  'Sottraggo α + β = −1: α = 2, quindi β = −3.'],
  'y = 2x² − 3x + 1. Controllo in 2: 8 − 6 + 1 = 3.'],
 ['p', 'Il quadrato di x non deve spaventare: x vale 0, 1 e 2, quindi x² è un numero come gli altri. Allo stesso modo le note scrivono il bilanciamento di una reazione, una riga per ogni elemento chimico, e l’equilibrio di una leva, una riga per ogni configurazione.'],
 ['p', 'Con tre incognite puoi ancora immaginare dei piani. Con dieci no, ma le operazioni restano sottrarre equazioni e sostituire. Il prossimo blocco le mette in ordine.'],
 ['ricorda', ['Perché intersecare equivale a risolvere un sistema.', 'Quale forma scegliere per ogni coppia.', 'I tre esiti possibili e perché mai due soluzioni.', 'Come tre piani possono non avere punti comuni pur tagliandosi a coppie.', 'Come si traduce un problema in equazioni lineari.']],
 ['prova', [
  ['Due piani nello spazio possono avere un solo punto in comune?', 'No: due equazioni in tre incognite, se compatibili, lasciano almeno una libertà.'],
  ['Nella sostituzione di una retta in un piano esce 7 = 7. Che cosa significa?', 'Che la retta è contenuta nel piano: va bene ogni λ.'],
  ['xy + z = 1 è un’equazione lineare?', 'No: c’è un prodotto fra incognite.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
