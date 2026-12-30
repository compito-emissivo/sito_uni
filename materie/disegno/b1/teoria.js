/* Teoria del Blocco 1 di Disegno · punto, retta, piano, figure piane, vera grandezza. Fonte: slide 1 (DTI_MEC_1), p. 3-38; pagine = pagine del PDF.
   Le figure sono calcolate dalle coordinate con materie/disegno/core/pagine.js. Gli esempi "(costruito)" non vengono dalle slide. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL, PI = Math.PI, li = D.li, tx = D.tx, po = D.po;

function figProietta() {
 var q = function (alt, tit, f) { return T.svg(190, 176, alt, li([150, 14], [150, 138], C.mu, 0, 2.4) + s(150, 152, 'quadro', { a: 'middle', c: C.mu }) + f + s(95, 170, tit, { a: 'middle', b: 1 })); }, A = [80, 48], B = [80, 92];
 var r = function (a, b) { return li(A, a, C.p, 1, 1.2) + li(B, b, C.p, 1, 1.2) + li(A, B, C.s, 0, 3) + li(a, b, C.d, 0, 3.4) + po(A, C.s) + po(B, C.s) + po(a, C.d) + po(b, C.d); };
 return [q('Proiezione centrale: i raggi escono da un punto e l’immagine è più grande dell’oggetto.', 'centrale', li([22, 70], A, C.p, 1, 1.2) + li([22, 70], B, C.p, 1, 1.2) + r([150, 21.4], [150, 118.6]) + po([22, 70], C.p, 4) + s(12, 106, 'centro', { c: C.p })), q('Proiezione ortogonale: raggi paralleli e perpendicolari al quadro.', 'ortogonale', r([150, 48], [150, 92])), q('Proiezione obliqua: raggi paralleli ma inclinati rispetto al quadro.', 'obliqua', r([150, 76], [150, 120]))];
}
function figQuadranti() {
 var n = [[238, 62, 'I', 'sopra, davanti', C.ok], [92, 62, 'II', 'sopra, dietro', C.mu], [92, 158, 'III', 'sotto, dietro', C.mu], [238, 158, 'IV', 'sotto, davanti', C.mu]];
 return T.svg(330, 212, 'I due piani visti di taglio: il verticale e l’orizzontale si incrociano e formano quattro quadranti.', T.riq(168, 14, 146, 92, { c: C.ok, f: C.ok, op: 0.1 }) + li([165, 10], [165, 202], C.s, 0, 2.6) + li([14, 109], [316, 109], C.p, 0, 2.6) + n.map(function (x) { return s(x[0], x[1] - 6, x[2], { a: 'middle', c: x[4], b: 1 }) + s(x[0], x[1] + 14, x[3], { a: 'middle', c: C.tx }); }).join('') + s(172, 200, 'π₂', { c: C.s, b: 1 }) + s(20, 103, 'π₁', { c: C.p, b: 1 }));
}
var PP = [45, 25, 30];
function figPunto() {
 return D.diedro({ w: 330, h: 262, ox: 214, oy: 168, u: 2.35, l: [80, 48, 62], alt: 'Il punto P nello spazio e le tre perpendicolari ai piani di proiezione.' }, function (p) {
  var P = p(PP[0], PP[1], PP[2]), a = p(PP[0], PP[1], 0), b = p(PP[0], 0, PP[2]), c = p(0, PP[1], PP[2]), t = function (x, y) { return li(x, y, C.mu, 1, 1); };
  return t(a, p(PP[0], 0, 0)) + t(p(PP[0], 0, 0), b) + t(b, p(0, 0, PP[2])) + t(p(0, 0, PP[2]), c) + t(c, p(0, PP[1], 0)) + t(p(0, PP[1], 0), a) + li(P, a, K[1], 0, 1.8) + li(P, b, K[2], 0, 1.8) + li(P, c, K[3], 0, 1.8) + po(P, C.tx, 4.5) + po(a, K[1]) + po(b, K[2]) + po(c, K[3]) + tx(P, -8, 17, 'P', { a: 'end', b: 1 }) + tx(a, 6, 17, 'P₁', { c: K[1], b: 1 }) + tx(b, -6, -7, 'P₂', { a: 'end', c: K[2], b: 1 }) + tx(c, 8, -6, 'P₃', { c: K[3], b: 1 });
 });
}
function figMonge() {
 var o = { w: 330, h: 236, ox: 186, oy: 122, u: 2.6, alt: 'I tre piani aperti sul foglio con le tre proiezioni di P e le linee di richiamo.' };
 return D.foglio(o, function (q, k) {
  var a = q(PP, 1), b = q(PP, 2), c = q(PP, 3);
  return D.richiami(o, PP) + po(a, K[1]) + po(b, K[2]) + po(c, K[3]) + tx(a, -8, 16, 'P₁', { a: 'end', c: K[1], b: 1 }) + tx(b, -8, -6, 'P₂', { a: 'end', c: K[2], b: 1 }) + tx(c, 8, -6, 'P₃', { c: K[3], b: 1 }) + tx(k(-45, 15), -6, 5, 'z', { a: 'end' }) + tx(k(-45, -12.5), -6, 5, 'y', { a: 'end' }) + tx(k(-22, 0), 0, -7, 'x', { a: 'middle' }) + tx(k(12.5, 0), 0, -7, 'y', { a: 'middle' });
 });
}
var SA = [65, 15, 10], SB = [5, 40, 70];
function figSegmento() {
 var o = { w: 330, h: 330, ox: 180, oy: 142, u: 1.8, alt: 'Le tre proiezioni del segmento AB e, sulla pianta, il triangolo rettangolo che dà la vera lunghezza.' };
 return D.foglio(o, function (q, k) {
  var n = [-25 / 65, 60 / 65], a = q(SA, 1), b = q(SB, 1), h = k(-SB[0] - 60 * n[0] * -1, -SB[1] - 60 * n[1] * 1), m = function (P, i, t, dx, dy, e) { return po(q(P, i), K[i]) + tx(q(P, i), dx, dy, t + '₁₂₃'[i - 1], { a: e || 'start', c: K[i], b: 1 }); };
  return D.richiami(o, SA) + D.richiami(o, SB) + D.area([a, b, h], C.ok, 0.12) + li(a, h, C.ok, 0, 3) + li(a, b, K[1], 0, 2.6) + li(q(SA, 2), q(SB, 2), K[2], 0, 2.6) + li(q(SA, 3), q(SB, 3), K[3], 0, 2.6) + m(SA, 1, 'A', -4, -8, 'end') + m(SB, 1, 'B', 15, -5) + m(SA, 2, 'A', -4, -7, 'end') + m(SB, 2, 'B', -8, 5, 'end') + m(SA, 3, 'A', 7, 14) + m(SB, 3, 'B', 8, 4) + tx([(a[0] + h[0]) / 2, (a[1] + h[1]) / 2], -14, 8, 'vera', { a: 'end', c: C.ok, b: 1 }) + tx([(a[0] + h[0]) / 2, (a[1] + h[1]) / 2], -8, 26, 'lunghezza', { a: 'end', c: C.ok, b: 1 });
 });
}
function figPiano() {
 var c = 40, X = [50, 0, 0], Y = [0, c, 0], Z = [0, 0, 45], o = { w: 330, h: 224, ox: 178, oy: 122, u: 2.3, alt: 'Le tre tracce del piano generico sul foglio: si incontrano a due a due sugli assi.' };
 return [D.diedro({ w: 330, h: 228, ox: 200, oy: 146, u: 2.2, l: [72, 54, 58], alt: 'Un piano generico nello spazio taglia i tre piani di proiezione lungo tre rette.' }, function (p) { var a = p.apply(0, X), b = p.apply(0, Y), z = p.apply(0, Z); return D.area([a, b, z], C.ok, 0.18) + li(a, b, K[1], 0, 3) + li(a, z, K[2], 0, 3) + li(b, z, K[3], 0, 3) + tx([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], -4, 20, 't₁', { a: 'end', c: K[1], b: 1 }) + tx([(a[0] + z[0]) / 2, (a[1] + z[1]) / 2], -8, -4, 't₂', { a: 'end', c: K[2], b: 1 }) + tx([(b[0] + z[0]) / 2, (b[1] + z[1]) / 2], 8, 0, 't₃', { c: K[3], b: 1 }); }),
 D.foglio(o, function (q, k) { return li(k(-50, 0), k(0, -c), K[1], 0, 3) + li(k(-50, 0), k(0, 45), K[2], 0, 3) + li(k(c, 0), k(0, 45), K[3], 0, 3) + T.via(function (t) { return k(c * Math.sin(t), -c * Math.cos(t)); }, 0, PI / 2, C.mu, 0, 1.2) + tx(k(-28, -20), -6, 16, 't₁', { a: 'end', c: K[1], b: 1 }) + tx(k(-28, 22), -8, -4, 't₂', { a: 'end', c: K[2], b: 1 }) + tx(k(21, 23), 9, -4, 't₃', { c: K[3], b: 1 }); })];
}
function figPianiSpeciali() {
 var f = function (alt, tit, d) { return D.foglio({ w: 190, h: 186, ox: 98, oy: 82, u: 1.6, alt: alt, senza: 1, giu: 26 }, function (q, k) { return '<g>' + d(k) + '</g>' + s(95, 180, tit, { a: 'middle', b: 1 }); }); }, t = function (k, a, b, i) { return li(k(a[0], a[1]), k(b[0], b[1]), K[i], 0, 3); }, n = function (k, a, b, x, i, e) { return tx(k(a, b), 0, 0, x, { c: K[i], b: 1, a: e || 'start' }); };
 return [f('Piano perpendicolare al piano orizzontale: una traccia obliqua in basso e due verticali in alto.', 'perpendicolare a π₁', function (k) { return t(k, [-40, 0], [0, -28], 1) + t(k, [-40, 0], [-40, 44], 2) + t(k, [28, 0], [28, 44], 3) + T.via(function (a) { return k(28 * Math.sin(a), -28 * Math.cos(a)); }, 0, PI / 2, C.mu, 0, 1.2) + n(k, -26, -23, 't₁', 1, 'end') + n(k, -36, 30, 't₂', 2) + n(k, 32, 30, 't₃', 3); }), f('Piano parallelo al piano orizzontale: due tracce orizzontali sulla stessa retta.', 'parallelo a π₁', function (k) { return t(k, [-52, 26], [0, 26], 2) + t(k, [0, 26], [46, 26], 3) + n(k, -34, 31, 't₂', 2) + n(k, 18, 31, 't₃', 3); }), f('Piano parallelo al piano laterale: due tracce verticali sulla stessa retta.', 'parallelo a π₃', function (k) { return t(k, [-32, 0], [-32, 44], 2) + t(k, [-32, 0], [-32, -44], 1) + n(k, -27, 24, 't₂', 2) + n(k, -27, -24, 't₁', 1); })];
}
function figTriangolo() {
 var o = { w: 330, h: 226, ox: 184, oy: 96, u: 2.4, alt: 'Triangolo parallelo al piano orizzontale: vero in pianta, un segmento orizzontale nelle altre due viste.' }, V = [[58, 40, 24], [22, 40, 24], [40, 14, 24]];
 return D.foglio(o, function (q) { var a = function (i) { return V.map(function (P) { return q(P, i); }); }, b = a(2), c = a(3); return V.map(function (P) { return D.richiami(o, P); }).join('') + D.area(a(1), K[1], 0.2) + li(b[0], b[1], K[2], 0, 3.2) + li(c[0], c[2], K[3], 0, 3.2) + tx(b[2], 0, -9, 'segmento', { a: 'middle', c: K[2], b: 1 }) + tx(c[2], 0, -9, 'segmento', { c: K[3], b: 1 }) + tx(a(1)[2], 0, 36, 'vera', { a: 'middle', c: K[1], b: 1 }); });
}
var CE = { c: [38, 28, 32], r: 20, al: 40 * PI / 180 };
function suCerchio(f) { var h = CE.r * Math.cos(f); return [CE.c[0] + h * Math.cos(CE.al), CE.c[1] - h * Math.sin(CE.al), CE.c[2] + CE.r * Math.sin(f)]; }
function figCerchio() {
 var o = { w: 330, h: 300, ox: 186, oy: 150, u: 2.4, giu: 24, alt: 'Cerchio su un piano perpendicolare al piano orizzontale: segmento in pianta, due ellissi alte uguali ma larghe diverse nelle altre viste. Sulla pianta è ribaltato il cerchio vero.' };
 return D.foglio(o, function (q, k) {
  var P = suCerchio(PI / 4), c1 = [-CE.c[0], -CE.c[1]], n = [Math.sin(CE.al), -Math.cos(CE.al)], h = CE.r * Math.SQRT1_2, R = k(-P[0] + h * n[0], -P[1] + h * n[1]), V = function (i, c) { return T.via(function (f) { return q(suCerchio(f), i); }, 0, 2 * PI, c, 0, 2.6); };
  return D.richiami(o, P) + T.via(function (f) { return k(c1[0] + CE.r * Math.cos(f), c1[1] + CE.r * Math.sin(f)); }, 0, 2 * PI, C.ok, 1, 1.6) + li(q(suCerchio(0), 1), q(suCerchio(PI), 1), K[1], 0, 3.4) + V(2, K[2]) + V(3, K[3]) + li(q(P, 1), R, C.ok, 0, 2) + po(R, C.ok) + po(q(P, 1), K[1]) + po(q(P, 2), K[2]) + po(q(P, 3), K[3]) + tx(q(P, 1), -20, -2, 'E₁', { a: 'end', c: K[1], b: 1 }) + tx(q(P, 2), -7, -8, 'E₂', { a: 'end', c: K[2], b: 1 }) + tx(q(P, 3), -7, -8, 'E₃', { a: 'end', c: K[3], b: 1 }) + s(36, 292, 'tratteggiato: cerchio ribaltato', { c: C.ok });
 });
}
var RI = { x: 60, al: Math.atan2(4, 3), p: [[15, 10], [45, 20], [30, 45]] };
function suPiano(v) { return [RI.x - v[0] * Math.cos(RI.al), v[1], v[0] * Math.sin(RI.al)]; }
function figVera() {
 var o = { w: 330, h: 318, ox: 236, oy: 176, u: 2.75, alt: 'Ribaltamento attorno alla traccia: dalla pianta e dalla traccia si ricava il triangolo in vera grandezza.', senza: 1 }, N = 'ABC';
 return D.foglio(o, function (q, k) {
  var c = Math.cos(RI.al), z = Math.sin(RI.al), W = RI.p.map(function (v) { return k(-RI.x + v[0] * c - v[1] * z, v[0] * z + v[1] * c); }), S = RI.p.map(suPiano);
  return li(k(-RI.x, 0), k(-RI.x + 58 * c, 58 * z), K[2], 0, 2.4) + li(k(-RI.x, 0), k(-RI.x, -50), K[1], 1, 1.4) + S.map(function (P, i) { return li(q(P, 1), q(P, 2), C.mu, 1, 1) + li(q(P, 2), W[i], C.ok, 1, 1.3); }).join('') + D.area(S.map(function (P) { return q(P, 1); }), K[1], 0.18) + D.area(W, C.ok, 0.22) + S.map(function (P, i) { return po(q(P, 2), K[2]) + tx(q(P, 2), 8, 9, N[i] + '₂', { c: K[2], b: 1 }) + tx(q(P, 1), i === 2 ? 2 : i ? 8 : -8, i === 2 ? 17 : 5, N[i] + '₁', { a: i === 0 ? 'end' : 'start', c: K[1], b: 1 }) + tx(W[i], i === 1 ? 4 : -8, i === 1 ? -8 : 4, N[i], { a: i === 1 ? 'start' : 'end', c: C.ok, b: 1 }); }).join('') + tx(k(-RI.x + 58 * c, 58 * z), 6, 2, 't₂', { c: K[2], b: 1 }) + tx(k(-RI.x, -50), -6, 0, 't₁', { a: 'end', c: K[1], b: 1 }) + tx(k(-RI.x, 0), -6, 15, 'R', { a: 'end', b: 1 });
 });
}

SITO.teoria('disegno', 'b1', D.V({
'd1': { filo: 'Un pezzo ha tre dimensioni, il foglio due. Tutto il corso vive di questo problema. La soluzione è guardare l’oggetto da più lati, sempre di fronte, e mettere le viste in un ordine fisso. Qui impari la grammatica: punti, rette, piani. Se questa è solida, le viste dei pezzi veri vengono da sole.' },

'd1-1': { domanda: 'Come fa un oggetto solido a finire su un foglio senza perdere le misure?', pezzi: [
 ['p', 'Metti una mano davanti a una lampadina e guarda l’ombra sul muro: è più grande della mano, e cresce se ti avvicini alla luce. Ora fallo al sole: l’ombra ha la grandezza della mano, se la tieni parallela al muro. La differenza è tutta nei raggi. Dalla lampadina escono a ventaglio, dal sole arrivano paralleli.'],
 ['p', 'Una proiezione è questo: da ogni punto dell’oggetto parte un raggio, e dove il raggio tocca il foglio metti un punto. In disegno il muro si chiama <b>quadro</b>, il raggio <b>proiettante</b>, l’ombra <b>proiezione</b>.'],
 ['fig', figProietta(), 'Lo stesso segmento proiettato in tre modi. Solo quando i raggi sono paralleli e il segmento è parallelo al quadro la misura si conserva.'],
 ['tab', ['Tipo', 'Raggi', 'Dove si usa'], [['centrale', 'escono da un punto, il centro', 'prospettiva, fotografia'], ['parallela ortogonale', 'paralleli, perpendicolari al quadro', 'viste dei disegni tecnici'], ['parallela obliqua', 'paralleli, inclinati', 'assonometria cavaliera']]],
 ['h', 'La definizione delle slide'],
 ['p', 'Hai un piano π e una direzione s. Per il punto P mandi la parallela a s: dove incontra π sta la proiezione P′. L’unica condizione è che s <b>non sia parallela</b> a π, altrimenti il raggio non arriva mai sul foglio. Se s è perpendicolare a π la proiezione è ortogonale, altrimenti è obliqua.'],
 ['h', 'Che cosa si conserva'],
 ['p', 'Con i raggi paralleli non tutto si deforma. Queste proprietà le userai di continuo:'],
 ['ul', ['una retta resta una retta (o diventa un punto, se è parallela ai raggi);', 'rette parallele restano parallele;', 'il punto medio resta punto medio, e in generale i rapporti lungo una retta non cambiano;', 'tutto ciò che è parallelo al quadro resta uguale: lunghezze, angoli, forme.']],
 ['p', 'Quello che è inclinato rispetto al quadro, nella proiezione ortogonale, si <b>accorcia</b>. Mai il contrario.'],
 ['f', 'L′ = L · cos α', [['L', 'lunghezza vera del segmento'], ['L′', 'lunghezza della proiezione ortogonale'], ['α', 'angolo fra il segmento e il quadro'], ['vale per', 'la sola proiezione ortogonale']]],
 ['p', 'Guarda i due estremi. Con α = 0 il coseno è 1 e il segmento si vede vero. Con α = 90° il coseno è 0: lo guardi di punta e vedi un punto.'],
 ['es', 'lampadina contro sole (costruito)', 'Un’asta di 40 mm è parallela al muro. Lampadina a 200 mm dall’asta, muro a 500 mm dalla lampadina.', [
  ['40 · 500/200 = 100', 'triangoli simili: proiezione centrale'],
  ['L′ = 40', 'proiezione ortogonale, α = 0'],
  ['40 · 0,5 = 20', 'ortogonale, con l’asta inclinata di 60°: cos 60° = 0,5']],
  'Dall’immagine centrale non leggi la misura se non sai le distanze. Da quella ortogonale sì, se sai com’è orientata l’asta.'],
 ['idea', 'Per questo il disegno tecnico usa la proiezione ortogonale. È meno realistica di una foto, ma un pezzo messo dritto davanti al quadro si misura direttamente sul foglio.'],
 ['p', 'C’è un prezzo. Una sola proiezione ortogonale cancella la profondità: tutti i punti dello stesso raggio finiscono nello stesso posto. Un disco e un cilindro lungo un metro, visti di fronte, danno lo stesso cerchio. Da qui la necessità di più viste.'],
 ['err', 'Confondere «parallela» e «ortogonale». Parallela dice com’è un raggio rispetto agli altri raggi. Ortogonale dice com’è rispetto al <b>quadro</b>. L’obliqua è parallela ma non ortogonale.'],
 ['ricorda', ['Proiettante, quadro, proiezione.', 'La direzione s non deve essere parallela a π.', 'Ortogonale: s perpendicolare a π.', 'Ciò che è parallelo al quadro si vede vero.', 'Il resto si accorcia: L′ = L · cos α.']],
 ['prova', [['Una proiezione ortogonale può essere più lunga del segmento vero?', 'No: il coseno non supera 1.'], ['E una proiezione obliqua?', 'Sì: raggi molto inclinati allungano l’ombra, come al tramonto.'], ['Due rette che sul foglio sono parallele lo sono anche nello spazio?', 'Non per forza: una sola proiezione non dice niente sulla profondità.']]]
] },

'd1-2': { domanda: 'Perché le viste stanno sul foglio proprio in quella posizione?', pezzi: [
 ['p', 'Appoggia un oggetto nell’angolo di una stanza. Lo guardi dall’alto e disegni sul pavimento quello che vedi. Lo guardi di fronte e disegni sulla parete dietro. Lo guardi di lato e disegni sull’altra parete. Poi apri la stanza come una scatola di cartone, finché pavimento e pareti sono tutti in piano. Quello è il foglio.'],
 ['tab', ['Piano', 'Nomi', 'Proiezione'], [['π₁', 'orizzontale, di pianta, P.O.', 'prima, P₁'], ['π₂', 'verticale, frontale, P.V.', 'seconda, P₂'], ['π₃', 'laterale, di profilo, P.L.', 'terza, P₃']]],
 ['p', 'Le slide usano tutte e due le scritture: P₁, P₂, P₃ nelle pagine sul punto e P′, P″, P‴ in quelle sul segmento. Sono la stessa cosa.'],
 ['h', 'Il punto e le sue tre distanze'],
 ['p', 'Un punto è fissato da tre distanze: x da π₃, y da π₂, z da π₁. La z si chiama <b>quota</b>, la y a volte <b>aggetto</b>. Su ogni piano cade la perpendicolare mandata dal punto, e lì se ne leggono due.'],
 ['fig', figPunto(), 'P = (45; 25; 30), in millimetri. Su π₁ vedi x e y, su π₂ x e z, su π₃ y e z.'],
 ['h', 'Il ribaltamento di Monge'],
 ['p', 'π₂ resta fermo: è il foglio. π₁ ruota di 90° verso il basso attorno all’asse x, che si chiama <b>linea di terra</b>. π₃ ruota di 90° verso destra attorno all’asse z. L’asse y appartiene a tutti e due i piani che ruotano, quindi sul foglio lo ritrovi <b>due volte</b>: sotto O e alla destra di O.'],
 ['fig', figMonge(), 'Lo stesso punto dopo l’apertura. Le linee sottili sono le linee di richiamo.'],
 ['p', 'Dalla figura escono tre regole, e le userai in ogni disegno del corso:'],
 ['ul', ['P₁ e P₂ stanno sulla stessa <b>verticale</b>, perché hanno la stessa x;', 'P₂ e P₃ stanno sulla stessa <b>orizzontale</b>, perché hanno la stessa z;', 'P₁ e P₃ sono legati dalla y, che passa da un asse all’altro con un arco di centro O (o con una retta a 45°).']],
 ['h', 'Due proiezioni danno la terza'],
 ['passi', 'Da P₁ e P₂ a P₃', [['orizzontale da P₂', 'P₃ avrà la stessa quota'], ['orizzontale da P₁', 'fino all’asse y in basso: lì leggi y'], ['arco di centro O', 'porta quella y sull’asse di destra'], ['verticale verso l’alto', 'dove incontra la prima orizzontale c’è P₃']]],
 ['es', 'leggere un foglio (costruito)', 'P₁ è 25 sotto la linea di terra e 45 alla sinistra di O. P₂ è 30 sopra la linea di terra. Dov’è P₃? Quanto dista P dall’asse z?', [
  ['x = 45, y = 25', 'da P₁'],
  ['z = 30', 'da P₂; la x deve essere la stessa'],
  ['P₃: 25 a destra di O, 30 sopra', 'y e z'],
  ['√(45² + 25²) = 51,5', 'distanza dall’asse z: è OP₁, letta in pianta']],
  'P₃ = (25 a destra; 30 in alto).'],
 ['idea', 'Le due proiezioni ti danno quattro numeri, ma le coordinate sono tre: una, la x, è scritta due volte. Se P₁ e P₂ non sono allineati in verticale non esiste nessun punto con quelle proiezioni: hai sbagliato a disegnare.'],
 ['h', 'I quadranti'],
 ['p', 'π₁ e π₂ si prolungano oltre la linea di terra e dividono lo spazio in quattro parti. Si contano a partire da quella in cui sta di solito l’oggetto: sopra e davanti. Aggiungendo π₃ ognuna si divide in due e diventano otto <b>ottanti</b>.'],
 ['fig', figQuadranti(), 'I piani visti di taglio, da un lato, con l’osservatore dalla parte del primo quadrante.'],
 ['p', 'Le viste europee, quelle che disegni nel corso, nascono mettendo il pezzo nel primo: per questo la pianta finisce <b>sotto</b> il prospetto. Mettendolo nel terzo cambia la disposizione, e lo ritroverai con le norme.'],
 ['err', 'Riportare in terza proiezione la x al posto della y. Controllo veloce: la distanza di P₃ dall’asse z verticale deve essere uguale a quella di P₁ dalla linea di terra.'],
 ['ricorda', ['π₁ pianta, π₂ prospetto, π₃ fianco.', 'P₁ e P₂ sulla stessa verticale.', 'P₂ e P₃ sulla stessa orizzontale.', 'La y passa con l’arco di centro O.', 'Due proiezioni danno la terza.']],
 ['prova', [['Un punto ha P₂ sulla linea di terra. Dove sta?', 'Sul piano orizzontale: la quota è zero.'], ['P₁ e P₂ coincidono in un punto della linea di terra. Dov’è P?', 'Su quel punto: y e z sono zero.'], ['Quale piano non si muove nel ribaltamento?', 'π₂, il piano del foglio.']]]
] },

'd1-3': { domanda: 'Quando un segmento disegnato è lungo davvero quanto quello vero?', pezzi: [
 ['p', 'Tieni una matita davanti agli occhi. Se è di traverso la vedi tutta. Se la punti verso di te vedi solo la gomma. In mezzo la vedi accorciata. Lo stesso segmento può quindi avere tre lunghezze diverse nelle tre viste, e una domanda ti accompagna per tutto il corso: in quale vista lo sto vedendo vero?'],
 ['h', 'Disegnarlo'],
 ['p', 'Per due punti passa una sola retta. Quindi prendi due punti A e B, trovi le loro proiezioni e unisci quelle con lo stesso indice: A₁ con B₁, A₂ con B₂, A₃ con B₃. Per una <b>retta</b> prolunghi, per un <b>segmento</b> ti fermi agli estremi.'],
 ['p', 'Come sai se un punto sta su una retta? Le sue proiezioni devono stare sulle proiezioni della retta con lo stesso indice. Di solito ne bastano due. Attenzione quando r₁ e r₂ sono entrambe verticali: la retta è parallela a π₃ e devi controllare la terza.'],
 ['h', 'Le posizioni particolari'],
 ['tab', ['Il segmento è', 'Si vede vero in', 'È un punto in'], [['perpendicolare a π₁', 'seconda e terza', 'prima'], ['perpendicolare a π₂', 'prima e terza', 'seconda'], ['perpendicolare a π₃', 'prima e seconda', 'terza'], ['parallelo solo a π₁', 'prima', 'nessuna'], ['parallelo solo a π₂', 'seconda', 'nessuna'], ['parallelo solo a π₃', 'terza', 'nessuna'], ['inclinato a tutti', 'nessuna', 'nessuna']]],
 ['p', 'Non impararla a memoria. Basta una regola: <b>vero dove è parallelo, punto dove è perpendicolare</b>. E c’è un segnale sul foglio: se in una vista il segmento è parallelo a un asse, in un’altra lo vedi vero. Per esempio A₂B₂ orizzontale vuol dire quota costante, quindi la pianta è vera.'],
 ['p', 'Il segmento parallelo alla linea di terra è solo un altro nome per «perpendicolare a π₃».'],
 ['h', 'La vera lunghezza quando nessuna vista è buona'],
 ['p', 'Pensa a una scala appoggiata al muro. La sua ombra a mezzogiorno è la pianta. L’altezza a cui arriva è il dislivello. Scala, ombra e muro formano un triangolo rettangolo: se conosci i due cateti, la scala è l’ipotenusa.'],
 ['f', 'L = √(Δx² + Δy² + Δz²)', [['√(Δx² + Δy²)', 'lunghezza della prima proiezione'], ['Δz', 'dislivello, letto in seconda proiezione'], ['Δ', 'differenza fra le coordinate dei due estremi']]],
 ['p', 'Con riga e squadra il triangolo si costruisce sul foglio, e la calcolatrice non serve.'],
 ['passi', 'Il triangolo sulla pianta', [['A₁B₁', 'primo cateto: c’è già'], ['perpendicolare in B₁', 'lunga quanto il dislivello'], ['ipotenusa', 'è la vera lunghezza'], ['angolo in A₁', 'è l’inclinazione del segmento su π₁']]],
 ['es', 'segmento inclinato a tutti i piani (costruito)', 'A(65; 15; 10) e B(5; 40; 70), in millimetri.', [
  ['60, 25, 60', 'differenze in x, y, z'],
  ['√(60² + 25²) = 65', 'pianta'],
  ['√(60² + 60²) = 84,9', 'seconda proiezione'],
  ['√(25² + 60²) = 65', 'terza proiezione'],
  ['√(65² + 60²) = 88,5', 'pianta e dislivello: vera lunghezza']],
  'AB = 88,5 mm: più di tutte e tre le proiezioni, come deve essere.'],
 ['fig', figSegmento(), 'Il triangolo rettangolo è costruito su A₁B₁. Il cateto più corto è il dislivello, 60 mm.'],
 ['idea', 'Lo stesso triangolo si può costruire sulla seconda proiezione. In quel caso l’altro cateto è la differenza delle <b>y</b>, e l’angolo che trovi è quello con π₂. Regola: il secondo cateto è sempre la coordinata che quella vista non mostra.'],
 ['err', 'Usare come cateti due proiezioni, per esempio A₁B₁ e A₂B₂. Il dislivello è solo la parte verticale di A₂B₂, non la sua lunghezza.'],
 ['ricorda', ['Proietta gli estremi, unisci gli stessi indici.', 'Vero dove è parallelo.', 'Punto dove è perpendicolare.', 'Una proiezione non è mai più lunga del vero.', 'Pianta e dislivello: triangolo rettangolo.']],
 ['prova', [['A₁B₁ è parallelo alla linea di terra e A₂B₂ è obliquo. In che vista è vero?', 'In seconda: la y è costante, quindi il segmento è parallelo a π₂.'], ['Un segmento può essere vero in tutte e tre le viste?', 'No: dovrebbe essere parallelo a tre piani perpendicolari fra loro.'], ['Il punto medio di AB dove va in pianta?', 'Nel punto medio di A₁B₁: i rapporti si conservano.']]]
] },

'd1-4': { domanda: 'Come si disegna un piano, se un piano è infinito?', pezzi: [
 ['p', 'Infila un cartoncino di traverso nell’angolo della stanza. Dove tocca il pavimento segna una linea, dove tocca le due pareti segna altre due linee. Ora togli il cartoncino: dalle tre linee puoi rimetterlo esattamente dov’era. Quelle linee sono le <b>tracce</b>, e sono il modo di disegnare un piano.'],
 ['f', 't₁, t₂, t₃', [['t₁', 'intersezione con π₁'], ['t₂', 'intersezione con π₂'], ['t₃', 'intersezione con π₃'], ['si incontrano', 't₁ e t₂ sull’asse x, t₂ e t₃ su z, t₁ e t₃ su y']]],
 ['fig', figPiano(), 'Un piano generico nello spazio e sul foglio. Il punto sull’asse y si sdoppia: lo riporta l’arco.'],
 ['p', 'Bastano due tracce per trovare la terza. Da t₁ e t₂ leggi dove il piano incontra y e z. Con l’arco porti y sull’asse di destra e unisci con il punto su z: quella è t₃.'],
 ['int', 'Se il piano taglia gli assi in x = a, y = b, z = c, i suoi punti soddisfano x/a + y/b + z/c = 1. Non serve per disegnare, ma è il controllo più rapido che un punto stia davvero sul piano.'],
 ['h', 'Un punto che sta sul piano'],
 ['p', 'Se conosci la pianta P₁ di un punto del piano, la quota è già decisa. Per trovarla usi una retta d’appoggio, scelta comoda: la parallela a π₂. In pianta è orizzontale, in seconda proiezione è <b>parallela a t₂</b>.'],
 ['es', 'trovare la quota (costruito)', 'Il piano taglia gli assi in x = 50, y = 60, z = 30. Il punto P ha x = 10 e y = 30.', [
  ['retta del piano a y = 30', 'in pianta è orizzontale e passa per P₁'],
  ['50 · (1 − 30/60) = 25', 'x in cui incontra t₁: lì la quota è zero'],
  ['30/50 = 0,6', 'pendenza di t₂, e quindi della retta'],
  ['(25 − 10) · 0,6 = 9', 'quota salendo da x = 25 a x = 10'],
  ['10/50 + 30/60 + 9/30 = 1', 'controllo con l’equazione']],
  'La quota di P è 9 mm. Con squadra e matita: parallela a t₂ dal punto di quota zero, poi verticale da P₁.'],
 ['h', 'I piani proiettanti'],
 ['p', 'Guarda una porta dall’alto: vedi una linea. Qualunque cosa tu disegni sulla porta, dall’alto finisce su quella linea. Un piano <b>perpendicolare</b> a un quadro si chiama proiettante in quella proiezione, e ha questa proprietà preziosa: tutto ciò che contiene si proietta sulla sua traccia.'],
 ['fig', figPianiSpeciali(), 'Tre casi. Nel primo il piano è proiettante in una proiezione, negli altri due in due proiezioni insieme.'],
 ['tab', ['Piano', 'Traccia obliqua', 'Le altre'], [['perpendicolare solo a π₁', 't₁', 't₂ e t₃ verticali'], ['perpendicolare solo a π₂', 't₂', 't₁ verticale, t₃ orizzontale'], ['perpendicolare solo a π₃', 't₃', 't₁ e t₂ orizzontali'], ['parallelo a π₁', 'nessuna', 't₂ e t₃ orizzontali, manca t₁'], ['parallelo a π₂', 'nessuna', 't₁ orizzontale, t₃ verticale, manca t₂'], ['parallelo a π₃', 'nessuna', 't₁ e t₂ verticali, manca t₃']]],
 ['p', 'Anche qui c’è un modo per non impararla. Una traccia manca quando il piano è parallelo a quel quadro. E se il piano è perpendicolare a un quadro, le sue tracce sugli altri due sono perpendicolari agli assi che li separano da quel quadro: con π₁, t₂ è perpendicolare a x e t₃ a y.'],
 ['idea', 'I piani con cui taglierai i solidi saranno quasi sempre proiettanti. Il motivo è pratico: in una vista il taglio è già disegnato, è la traccia, e i punti si riportano nelle altre con le linee di richiamo.'],
 ['err', 'Trattare t₁ e t₂ come le due proiezioni di una stessa retta. Sono due rette <b>diverse</b>, una sul pavimento e una sulla parete, disegnate sullo stesso foglio. La seconda proiezione di t₁ è sulla linea di terra.'],
 ['ricorda', ['Traccia: intersezione con un quadro.', 'Le tracce si incontrano sugli assi.', 'Due tracce danno la terza.', 'Proiettante: perpendicolare a un quadro.', 'Tutto finisce sulla sua traccia.']],
 ['prova', [['Un piano ha t₁ e t₂ entrambe orizzontali. Come sta?', 'È parallelo alla linea di terra, cioè perpendicolare a π₃. La traccia obliqua è t₃.'], ['Un piano può non avere nessuna traccia?', 'No: può essere parallelo a un quadro solo, quindi almeno due tracce ci sono.'], ['Un piano passa per O. Bastano i tre incontri con gli assi per disegnarlo?', 'No: coincidono tutti in O. Servono le direzioni delle tracce.']]]
] },

'd1-5': { domanda: 'Come si vede una figura piana quando non la guardi di fronte?', pezzi: [
 ['p', 'Prendi una moneta. Di fronte è un cerchio. Di taglio è una linea. Girandola piano, il cerchio si stringe in un’ellisse sempre più sottile, ma l’altezza non cambia: si accorcia solo la larghezza. In questa pagina non c’è altro: devi solo decidere in quale dei tre casi sei, per ciascuna vista.'],
 ['tab', ['La figura, rispetto al quadro, è', 'La vedi'], [['parallela', 'in <b>vera grandezza</b>'], ['perpendicolare', 'come un <b>segmento</b>, sulla traccia del suo piano'], ['inclinata', '<b>deformata</b>, più stretta in una direzione']]],
 ['fig', figTriangolo(), 'Triangolo parallelo a π₁: vero in pianta, un segmento orizzontale nelle altre due.'],
 ['p', 'Se una figura è parallela a un quadro è per forza perpendicolare agli altri due. Quindi o la vedi vera una volta e di taglio due volte, oppure non la vedi mai vera.'],
 ['h', 'Come si procede'],
 ['ul', ['parti dalla vista in cui la figura è vera, se c’è;', 'dai un nome a ogni vertice e proiettane <b>uno alla volta</b>;', 'unisci i vertici nello stesso ordine in tutte le viste;', 'se due vertici si sovrappongono, scrivi le due lettere.']],
 ['p', 'Quando la figura è deformata qualcosa resta: il numero dei lati, il parallelismo, i punti medi. Un parallelogramma resta un parallelogramma, un quadrato in genere no.'],
 ['f', 'A′ = A · cos α', [['A', 'area vera'], ['A′', 'area della proiezione ortogonale'], ['α', 'angolo fra il piano della figura e il quadro'], ['controllo', 'perpendicolare: cos 90° = 0, un segmento non ha area']]],
 ['h', 'Il cerchio inclinato'],
 ['p', 'È il caso che le slide svolgono, ed è quello che torna più spesso: ogni foro visto di sbieco è così. Il cerchio sta su un piano perpendicolare a π₁, che forma l’angolo α con π₂. In pianta è un segmento lungo quanto il diametro, posato su t₁. Nelle altre viste è un’ellisse.'],
 ['p', 'Il ragionamento sta tutto in due diametri. Quello <b>verticale</b> è parallelo sia a π₂ sia a π₃: resta lungo 2r in entrambe. Quello <b>orizzontale</b> è inclinato, e si accorcia.'],
 ['f', 'seconda: r e r · cos α<br>terza: r e r · sen α', [['r', 'semiasse verticale: sempre il raggio'], ['r · cos α', 'semiasse orizzontale su π₂'], ['r · sen α', 'semiasse orizzontale su π₃'], ['α', 'angolo del piano con π₂']]],
 ['fig', figCerchio(), 'Il cerchio vero è ribaltato attorno alla traccia, in pianta. Da lì si riporta ogni punto.'],
 ['h', 'Costruirlo per punti'],
 ['passi', 'Dal cerchio ribaltato alle ellissi', [['cerchio in pianta', 'centro C₁, raggio vero, disegnato attorno alla traccia'], ['scegli un punto', 'meglio 8 o 12, a distanze regolari'], ['perpendicolare alla traccia', 'il piede è E₁; la sua lunghezza è l’altezza sopra il centro'], ['richiamo in alto', 'su π₂, alla quota del centro più quell’altezza'], ['richiamo su π₃', 'stessa quota, y con l’arco']]],
 ['es', 'un punto del cerchio (costruito)', 'Centro (38; 28; 32), raggio 20, α = 40°. Punto a 45° sul cerchio.', [
  ['20 · 0,766 = 15,3', 'semiasse orizzontale in seconda: cos 40° = 0,766'],
  ['20 · 0,643 = 12,9', 'semiasse orizzontale in terza: sen 40° = 0,643'],
  ['20 · 0,707 = 14,1', 'altezza sopra il centro, uguale allo scarto lungo la traccia'],
  ['32 + 14,1 = 46,1', 'quota del punto'],
  ['14,1 · 0,766 = 10,8', 'scarto in x: da sommare a 38']],
  'E₂ ha x = 48,8 e quota 46,1. In terza la quota è la stessa.'],
 ['idea', 'Il cerchio ribaltato ti dà quattro punti con un conto solo: quelli simmetrici rispetto al centro hanno gli stessi scarti con segni diversi. Con un punto a 45°, più i quattro estremi degli assi, hai già otto punti.'],
 ['err', 'Accorciare anche l’altezza. Con un piano perpendicolare a π₁ l’ellisse è alta sempre 2r. Se la tua è più bassa del diametro, hai riportato le altezze dalla traccia sbagliata.'],
 ['ricorda', ['Parallela: vera grandezza.', 'Perpendicolare: segmento sulla traccia.', 'Inclinata: deformata, area per cos α.', 'Un vertice alla volta, con il suo nome.', 'Cerchio: un diametro resta sempre 2r.']],
 ['prova', [['Le tre viste di un poligono sono tutte deformate. Che cosa sai?', 'Il suo piano è inclinato rispetto a tutti e tre i quadri.'], ['Con quale α le due ellissi del cerchio sono uguali?', 'Con 45°: seno e coseno coincidono.'], ['Un quadrato può proiettarsi in un rettangolo?', 'Sì, se due lati sono paralleli al quadro e gli altri due inclinati.']]]
] },

'd1-6': { domanda: 'Come misuri una figura che in nessuna vista si vede vera?', pezzi: [
 ['p', 'Sul lato di un tetto c’è una finestra. Dalla strada la vedi schiacciata, dall’alto pure. Per misurarla davvero dovresti staccare la falda e appoggiarla a terra, facendola ruotare attorno alla grondaia. Il ribaltamento fa questo: gira il piano della figura attorno a una cerniera finché coincide con il foglio. Girando, la figura non si deforma.'],
 ['h', 'Dov’è la cerniera'],
 ['p', 'La cerniera è la retta in comune fra il piano della figura e il quadro su cui lo ribalti: cioè la <b>traccia</b>. Nelle slide il piano è perpendicolare a π₂ e lo si ribalta su π₂, attorno a t₂.'],
 ['p', 'Per un piano così la seconda proiezione della figura è tutta schiacciata su t₂. Sembra una perdita, invece è un vantaggio. Le due dimensioni vere si leggono in due posti diversi:'],
 ['ul', ['<b>lungo t₂</b> le distanze sono già vere, perché t₂ sta sul foglio;', '<b>perpendicolarmente a t₂</b> va la distanza da π₂, cioè la y, che è vera in pianta.']],
 ['fig', figVera(), 'In basso la pianta, sulla traccia la seconda proiezione, in alto il triangolo vero. Le linee tratteggiate dal triangolo vero sono perpendicolari a t₂.'],
 ['passi', 'Il procedimento', [['segna i punti su t₂', 'sono A₂, B₂, C₂'], ['perpendicolari a t₂', 'una per ogni punto'], ['riporta la y', 'misurata in pianta dalla linea di terra'], ['unisci', 'nello stesso ordine della pianta']]],
 ['p', 'Le slide riportano le y con gli archi di centro R, il piede della traccia. Mandi le orizzontali dai punti della pianta fino alla verticale per R, le giri con il compasso sulla perpendicolare a t₂ in R, e da lì mandi le parallele a t₂. Il risultato è lo stesso; con molti punti è più veloce.'],
 ['es', 'un triangolo (costruito)', 'Il piano è perpendicolare a π₂, parte da x = 60 e sale verso destra di 4 ogni 3. In pianta A₁ = (51; 10), B₁ = (33; 20), C₁ = (42; 45), come (x; y).', [
  ['60 − 51 = 9; 60 − 33 = 27; 60 − 42 = 18', 'distanze orizzontali dal piede R'],
  ['9 · 5/3 = 15; 27 · 5/3 = 45; 18 · 5/3 = 30', 'distanze vere lungo t₂: triangolo 3, 4, 5'],
  ['A(15; 10), B(45; 20), C(30; 45)', 'coordinate sul piano: lungo t₂ e y'],
  ['√(30² + 10²) = 31,6', 'lato AB'],
  ['√(15² + 25²) = 29,2', 'lato BC'],
  ['√(15² + 35²) = 38,1', 'lato CA']],
  'Lati veri 31,6, 29,2 e 38,1 mm.'],
 ['p', 'Ora il controllo con le aree. L’area vera è 450 mm², quella della pianta 270 mm²: 270/450 = 0,6, che è il coseno dell’inclinazione del piano (3 su 5). Torna.'],
 ['h', 'Al contrario'],
 ['p', 'Spesso il problema è rovesciato: conosci la figura vera, per esempio un esagono regolare, e vuoi le proiezioni. Percorri gli stessi passi all’indietro. Disegni l’esagono ribaltato accanto a t₂, torni sulla traccia con le perpendicolari, scendi in pianta con le linee di richiamo e lì riporti la y.'],
 ['idea', 'La strategia è sempre quella: una dimensione dalla traccia, l’altra dalla vista accanto. Con le sezioni dei solidi farai esattamente questo: il piano di taglio è proiettante, la vista mostra la traccia, e il ribaltamento dà la forma del taglio.'],
 ['p', 'Se il piano è perpendicolare a π₁ cambia solo il nome: la cerniera è t₁, e perpendicolarmente si riportano le <b>quote</b>, lette in seconda proiezione. È il cerchio ribaltato della pagina precedente.'],
 ['err', 'Riportare le distanze in verticale invece che <b>perpendicolarmente alla traccia</b>. Ogni punto gira attorno alla cerniera, quindi si muove su un piano perpendicolare a lei: sul foglio la sua strada è perpendicolare a t₂.'],
 ['ricorda', ['Cerniera: la traccia.', 'Lungo la traccia: distanze già vere.', 'Perpendicolare alla traccia: la y dalla pianta.', 'I punti sulla cerniera non si muovono.', 'Controllo: area della pianta = area vera per cos α.']],
 ['prova', [['Un lato della figura è perpendicolare a π₂. Come lo ritrovi nel ribaltamento?', 'Perpendicolare a t₂ e lungo quanto in pianta.'], ['Un lato della figura sta su t₂. Dove va?', 'Resta dov’è: è sulla cerniera.'], ['Si può ribaltare dall’altra parte di t₂?', 'Sì. Viene la figura speculare rispetto a t₂, con le stesse misure.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
