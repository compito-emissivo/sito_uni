/* Teoria del Blocco 5 di fisica · capitolo 7 (energia potenziale e conservazione). Fonti: libro delle lezioni p. 97-99 (molle) e 153-181, appunti di
 * Edoardo p. 20-22, Tipler cap. 7. Testi, disegni ed esempi scritti da capo. Ricalcoli in tests/teoria_fisica_b5_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, V = T.vet, fr = T.fr, s = T.scritta, C = T.C, G = T.grafico, L = T.linea, F = T.freccia, P = T.palla, Q = T.riq, via = T.via, arco = T.arco, suolo = T.suolo, cassa = T.cassa, R = Math.PI / 180;
var intg = function (a, b) { return '∫<sub>' + a + '</sub><sup>' + b + '</sup> '; };
/* molla orizzontale o verticale fra due punti */
function molla(x1, y1, x2, y2, c) { var l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l; return via(function (t) { var u = Math.max(0, Math.min(1, (t - 0.1) / 0.8)), k = u > 0 && u < 1 ? 6 * Math.sin(u * 2 * Math.PI * 6) : 0; return [x1 + ux * l * t - uy * k, y1 + uy * l * t + ux * k]; }, 0, 0.5, c || C.p, 0, 2) + via(function (t) { var u = Math.max(0, Math.min(1, (t - 0.1) / 0.8)), k = u > 0 && u < 1 ? 6 * Math.sin(u * 2 * Math.PI * 6) : 0; return [x1 + ux * l * t - uy * k, y1 + uy * l * t + ux * k]; }, 0.5, 1, c || C.p, 0, 2); }

function figLivelli() {
 var c = [150, 100], e = function (k) { return via(function (a) { return [c[0] + 62 * k * Math.cos(a), c[1] - 40 * k * Math.sin(a)]; }, 0, 6.2832, C.mu, 0, 2); }, a = 0.75, k = 1.45, x = 62 * k * Math.cos(a), y = 40 * k * Math.sin(a), gx = x / 3844, gy = y / 1600, n = Math.hypot(gx, gy);
 return T.svg(330, 200, 'Curve di livello di una buca di energia potenziale. In un punto la forza è perpendicolare alla curva e punta verso valori più bassi.', e(0.7) + e(1.45) + e(2.2) + P(c[0], c[1], 4, C.ok) + s(c[0] - 6, c[1] + 18, 'minimo', { a: 'middle', c: C.ok, g: 13 }) + F(c[0] + x, c[1] - y, c[0] + x - 44 * gx / n, c[1] - y + 44 * gy / n, C.d) + F(c[0] + x, c[1] - y, c[0] + x + 40 * gx / n, c[1] - y - 40 * gy / n, C.p, 1) + P(c[0] + x, c[1] - y, 5, C.tx) + s(206, 92, 'F', { c: C.d, b: 1 }) + s(248, 28, '∇U', { c: C.p, b: 1 }) + s(304, 172, 'U alta', { a: 'middle', g: 13 }));
}
function figBarre() {
 var b = function (x, t, k, u, q) { var y = 130, r = '', h = function (v, c) { y -= v; return v ? Q(x, y, 46, v, { c: c, f: c, op: 0.4 }) : ''; }; r = h(u * 20, C.p) + h(k * 20, C.d) + h(q * 20, C.mu); return r + s(x + 23, 148, t, { a: 'middle', g: 13 }); };
 return T.svg(330, 160, 'Barre dell’energia in tre momenti: tutta nella molla, poi metà cinetica e metà calore, alla fine tutta calore. L’altezza totale non cambia.', suolo(10, 214, 131) + b(20, 'compressa', 0, 4.5, 0) + b(90, 'a metà', 2.25, 0, 2.25) + b(160, 'ferma', 0, 0, 4.5) + L(14, 40, 212, 40, C.mu, 1) + s(222, 58, 'calore', { c: C.mu }) + s(222, 82, 'cinetica', { c: C.d }) + s(222, 106, 'della molla', { c: C.p }) + s(110, 26, 'totale: 4,5 J', { a: 'middle' }));
}
function figU() {
 var U = function (x) { return x * x * x * x - 2 * x * x; };
 return G({ h: 250, sx: 40, alt: 'Energia potenziale con due buche a meno 1 e più 1 e una collina in zero. Una retta di energia sotto la collina lascia il corpo in una buca sola; una sopra lo lascia passare.', x: [-1.75, 2.3, 'x (m)'], y: [-1.35, 1.7, 'U (J)'], tx: [[-1, '−1'], [0, '0'], [1, '1']], ty: [[-1, '−1'], [0, '0']], curve: [{ f: U, da: -1.62, a: 1.62, c: C.p }], seg: [[-1.7, -0.5, 1.8, -0.5, C.d, 1], [-1.7, 0.5, 1.8, 0.5, C.s, 1], [0.5412, -0.5, 1.3066, -0.5, C.d], [1, -1, 1, -0.5, C.ok]], punti: [[-1, -1, C.ok], [1, -1, C.ok], [0, 0, C.tx], [0.5412, -0.5, C.d], [1.3066, -0.5, C.d]], testi: [[-0.15, 0.62, 'E = 0,5: passa', { c: C.s, a: 'middle' }], [1.38, -0.72, 'E = −0,5', { c: C.d }], [0, 0.18, 'instabile', { a: 'middle' }], [1.06, -0.8, 'K', { c: C.ok }]] });
}
function figParabola() {
 return G({ h: 200, sx: 40, alt: 'La buca vicino al minimo confrontata con una parabola: si sovrappongono vicino al fondo e si separano lontano.', x: [0.35, 1.7, 'x (m)'], y: [-1.15, 0.45, 'U (J)'], tx: [[0.5, '0,5'], [1, '1'], [1.5, '1,5']], ty: [[-1, '−1'], [0, '0']], curve: [{ f: function (x) { return x * x * x * x - 2 * x * x; }, da: 0.4, a: 1.52, c: C.p }, { f: function (x) { return -1 + 4 * (x - 1) * (x - 1); }, da: 0.42, a: 1.58, c: C.d, tr: 1 }], testi: [[0.52, 0.25, 'parabola −1 + 4(x − 1)²', { c: C.d }], [1.2, 0.12, 'U vera', { c: C.p }]] });
}
function figMolle() {
 return [T.svg(190, 130, 'Molle in serie, una dopo l’altra: stessa forza, gli allungamenti si sommano.', s(95, 18, 'in serie', { a: 'middle', b: 1 }) + L(12, 44, 12, 92, C.mu, 0, 4) + molla(12, 68, 72, 68) + P(72, 68, 3, C.tx) + molla(72, 68, 132, 68, C.d) + cassa(132, 52, 32, 32, 'm') + s(95, 116, 'stessa forza', { a: 'middle' })),
  T.svg(190, 130, 'Molle in parallelo, affiancate: stesso allungamento, le forze si sommano.', s(95, 18, 'in parallelo', { a: 'middle', b: 1 }) + L(12, 38, 12, 98, C.mu, 0, 4) + molla(12, 54, 120, 54) + molla(12, 82, 120, 82, C.d) + cassa(120, 44, 44, 48, 'm') + s(95, 116, 'stesso allungamento', { a: 'middle' }))];
}
function figIgloo() {
 var c = [130, 168], r = 122, q = 42 * R, X = c[0] + r * Math.sin(q), Y = c[1] - r * Math.cos(q);
 return T.svg(330, 190, 'Corpo che scivola su una calotta liscia: a un angolo teta dalla verticale agiscono la normale verso l’esterno e il peso verso il basso.', suolo(4, 262, 168) + arco(c[0], c[1], r, 0, 180, C.mu, 0, 3) + L(c[0], c[1], c[0], c[1] - r, C.mu, 1) + L(c[0], c[1], X, Y, C.mu, 1) + arco(c[0], c[1], 40, 48, 90, C.tx) + s(c[0] + 12, c[1] - 46, 'θ', {}) + F(X, Y, X + 26 * Math.sin(q), Y - 26 * Math.cos(q), C.p) + F(X, Y, X, Y + 56, C.d) + P(X, Y, 7, C.tx) + s(X + 22, Y - 14, 'N', { c: C.p, b: 1 }) + s(X + 8, Y + 54, 'mg', { c: C.d, b: 1 }) + s(c[0] - 8, c[1] - 50, 'R', { a: 'end', g: 13 }) + s(252, 62, 'si stacca', { g: 13 }) + s(252, 80, 'se N = 0', { g: 13 }));
}
function figFuga() {
 return G({ h: 215, sx: 24, alt: 'Energia potenziale gravitazionale: negativa e molto profonda vicino al pianeta, sale verso zero lontano. Con energia negativa il corpo torna indietro, con zero o più scappa.', x: [0, 6, 'r / R'], y: [-1.2, 0.5, 'U'], tx: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], ty: [], curve: [{ f: function (x) { return -1 / x; }, da: 1, a: 5.8, c: C.p }], seg: [[0, 0, 5.8, 0, C.s, 1], [1, -0.4, 2.5, -0.4, C.d], [1, -1.2, 1, 0, C.mu, 1]], punti: [[2.5, -0.4, C.d]], testi: [[2, 0.12, 'E = 0: scappa, arriva fermo', { c: C.s }], [2.7, -0.55, 'E negativa: torna giù', { c: C.d }], [1.35, -0.95, 'U = −GMm/r', { c: C.p }]] });
}

SITO.teoria('fisica', 'b5', {
'c7': { filo: 'Alcune forze ti <b>restituiscono</b> tutto quello che gli dai: sollevi un peso e ricade, comprimi una molla e riparte. Per quelle il lavoro si mette in conto come energia <b>potenziale</b>, e il problema diventa: totale prima uguale totale dopo. L’attrito è quello che si tiene il resto. Il libro scrive E_M per l’energia meccanica, qui è E. Libro, p. 153–181.' },

'c7-1': { domanda: 'Sali in cima a un monte per la strada o per il sentiero. Il peso ti ha tolto la stessa energia?', pezzi: [
 ['p', 'Sì, conta solo il dislivello. L’attrito delle scarpe invece no: strada più lunga, più energia persa. Questa è tutta la differenza fra forze <b>conservative</b> e non.'],
 ['h', 'Forza conservativa'],
 ['f', '∮ ' + V('F') + ' · d' + V('r') + ' = 0 su <b>ogni</b> percorso chiuso', [['equivale a', 'il lavoro da A a B non dipende dalla strada'], ['perché', 'vai per una strada e torni per un’altra: se il totale è zero, le due erano uguali']]],
 ['tab', ['Conservative', 'Non conservative'], [['peso, gravitazione', 'attrito'], ['molla', 'resistenza dell’aria'], ['forza elettrica fra cariche ferme', 'spinta di un motore, muscoli']]],
 ['p', 'Il primo controllo è semplice: la forza è decisa dalla <b>sola posizione</b>? L’attrito no, nello stesso punto cambia verso a seconda di dove vai. È necessario ma in due dimensioni non basta: (2y, 0), della prima pagina, dipende solo dal posto eppure dava 0, 1 o 2 J.'],
 ['h', 'Energia potenziale'],
 ['f', 'ΔU = U_B − U_A = −W_{cons}', [['meno', 'se la forza lavora per te, la riserva scende'], ['lo zero', 'lo scegli tu: contano solo le differenze. Poi non lo cambi più'], ['U negativa', 'normalissima: vuol dire «sotto lo zero che ho scelto»']]],
 ['p', 'U esiste <b>solo</b> perché il lavoro non dipende dalla strada: altrimenti nello stesso punto dovrebbe avere due valori. Per questo non c’è un’energia potenziale dell’attrito.'],
 ['tab', ['Forza', 'U', 'Zero'], [['peso', 'mgy', 'dove vuoi'], ['molla', '½k(ℓ − ℓ₀)²', 'a riposo'], ['gravitazione', '−GMm/r', 'all’infinito']]],
 ['p', 'La terza serve quando ti allontani tanto da non poter dire «g costante». Vicino a terra ridà la prima: GMm (1/R − 1/(R + h)) ≈ mgh se h è piccolo rispetto a R.'],
 ['h', 'Tornare dalla U alla forza'],
 ['f', 'F_x = −' + fr('dU', 'dx') + ' &nbsp; in più dimensioni &nbsp; ' + V('F') + ' = −∇U', [['∇U', 'gradiente: (∂U/∂x, ∂U/∂y, ∂U/∂z)'], ['∂', 'derivi in una variabile tenendo <b>ferme</b> le altre'], ['in parole', 'la forza spinge in discesa sul grafico di U']]],
 ['fig', figLivelli(), 'Curve a U costante, come le quote su una carta. Il gradiente punta dove U cresce di più, la forza dalla parte opposta. Tutti e due perpendicolari alla curva.'],
 ['es', 'da U a F (numeri inventati)', 'U(x) = 3x² − 2x (J, con x in m). Forza in x = 1 m? Dove è zero?', [
  'F = −(6x − 2) = 2 − 6x.',
  'In x = 1: 2 − 6 = −4 N, verso sinistra.',
  'Zero in x = 1/3.'],
  '−4 N; equilibrio a 0,33 m, dove U è minima.'],
 ['h', 'In due dimensioni: come si controlla'],
 ['p', 'Se F_x = −∂U/∂x e F_y = −∂U/∂y, allora derivando in croce viene la stessa cosa: ∂F_x/∂y = ∂F_y/∂x. Se non sono uguali, la forza <b>non</b> è conservativa. Se lo sono in tutto il piano, lo è (se il dominio ha dei buchi può non bastare).'],
 ['es', 'due forze a confronto', 'Sono conservative (2y, 0) e (2xy, x²)?', [
  'Prima: ∂(2y)/∂y = 2, ∂(0)/∂x = 0. Diverse: no.',
  'Seconda: ∂(2xy)/∂y = 2x, ∂(x²)/∂x = 2x. Uguali: sì.',
  'Trovi U: −∂U/∂x = 2xy dà U = −x²y + una funzione di y; dalla seconda componente quella funzione è costante.'],
  'U = −x²y. Da (0, 0) a (1, 1) il lavoro è 1 J per qualunque strada.'],
 ['err', 'Dimenticare il meno. Oppure sostituire la strada dentro U e poi derivare: se scrivi y = x prima di fare ∂/∂x, stai variando anche y e non trovi F_x (libro, p. 157).'],
 ['ricorda', ['Le due definizioni equivalenti di forza conservativa.', 'Perché l’attrito non ha una U.', 'ΔU = −W e la scelta dello zero.', 'Le tre U della tabella.', 'Da U a F, in una e più dimensioni.', 'Il controllo con le derivate in croce.']],
 ['prova', [
  ['Metti lo zero di U sul tavolo, alto 0,8 m. U di una penna da 10 g a terra?', '−0,010 · 9,81 · 0,8 = −0,078 J. Negativa e va benissimo.'],
  ['Una forza vale F = −3x + 2 lungo x. È conservativa?', 'Sì: in una dimensione basta che dipenda solo da x. U = 1,5x² − 2x.'],
  ['U è costante in una zona. La forza?', 'Zero: grafico piatto, nessuna discesa.']]]
] },

'c7-2': { domanda: 'Scendi da due scivoli alti uguali, uno dritto e uno tutto curve, senza attrito. In quale arrivi più veloce?', pezzi: [
 ['p', 'Uguale. Hai speso la stessa altezza, hai comprato la stessa velocità. Il tempo invece cambia, e l’energia su quello non dice niente.'],
 ['h', 'Il bilancio'],
 ['passi', 'Dal teorema dell’energia cinetica', [['ΔK = W_{cons} + W_{nc}', 'separi le forze in due gruppi'], ['ΔK = −ΔU + W_{nc}', 'quelle conservative le conti con U'], ['Δ(K + U) = W_{nc}', 'porti di là']]],
 ['f', 'ΔE = W_{nc} &nbsp; con &nbsp; E = K + U', [['W_{nc} = 0', 'K_A + U_A = K_B + U_B: energia meccanica conservata'], ['basta', 'che le altre forze non facciano <b>lavoro</b>: normale su vincolo fisso, tensione di un pendolo']]],
 ['idea', 'Ogni forza si conta <b>una volta sola</b>: o come lavoro, o come energia potenziale. Se scrivi mgh in U, il peso non deve più comparire fra i lavori.'],
 ['es', 'lo scivolo (numeri inventati)', 'Alto 3 m, liscio, da fermo. Velocità in fondo?', [
  'mgh = ½mv².',
  'v = √(2 · 9,81 · 3) = 7,67 m/s.'],
  '7,67 m/s, qualunque forma abbia.'],
 ['h', 'Con l’attrito'],
 ['f', 'ΔE = −μ_d N s', [['s', 'strada percorsa, non spostamento'], ['dove finisce', 'scalda le superfici: l’energia <b>totale</b> si conserva sempre'], ['se N cambia', 'integrale: −∫ μ_d N ds']]],
 ['es', 'molla e attrito (numeri inventati)', 'Una molla con k = 400 N/m, compressa di 15 cm, lancia un blocco da 0,5 kg (non attaccato) su un piano con μ_d = 0,3. Quanta strada fa in tutto?', [
  'All’inizio: ½ · 400 · 0,15² = 4,5 J, tutti nella molla.',
  'Alla fine fermo e lontano dalla molla: E = 0.',
  'Attrito: 0,3 · 0,5 · 9,81 = 1,47 N. 4,5/1,4715 = 3,06 m.'],
  '3,06 m dal punto di partenza. Non ti è servito sapere la velocità di stacco.'],
 ['fig', figBarre(), 'L’altezza totale resta la stessa. Cambia come è divisa, e dal calore non si torna indietro.'],
 ['p', 'Se invece il blocco resta <b>attaccato</b> alla molla può fermarsi e ripartire più volte. A ogni inversione controlla: la forza della molla supera μ_s N? Se no, resta lì. Se sì, riparte e l’attrito cambia verso: bilancio nuovo, tratto per tratto.'],
 ['h', 'Più corpi legati'],
 ['p', 'Prendi il sistema intero: K è la somma, U pure. La tensione di una fune ideale lavora +T d su un corpo e −T d sull’altro: sparisce.'],
 ['es', 'Atwood con l’energia', 'I secchi da 3 e 2 kg del Blocco 3, da fermi. Velocità quando si sono mossi di 1 m?', [
  'U cala di 3 · 9,81 · 1 e cresce di 2 · 9,81 · 1: in tutto −9,81 J.',
  'K = ½ · (3 + 2) · v² = 9,81.'],
  'v = 1,98 m/s, come con a = 1,96 m/s²: √(2 · 1,962 · 1) = 1,98. Una riga invece di due corpi liberi.'],
 ['h', 'L’energia da sola non basta'],
 ['p', 'Ti dice che velocità avresti in un punto. Non ti dice se ci <b>arrivi</b>. Due controlli:'],
 ['ul', ['<b>Vincolo</b>: la normale deve restare ≥ 0, la fune tesa T ≥ 0. Servono F = ma e l’asse verso il centro.', '<b>Arresto prima</b>: con l’attrito il corpo può fermarsi a metà e restarci. K deve restare positiva per tutto il tragitto.']],
 ['p', 'Il giro sul piano inclinato con attrito (libro, p. 171) è l’esempio perfetto: tutti e due i controlli, uno dopo l’altro.'],
 ['err', 'Scrivere K_A + U_A = K_B + U_B con l’attrito che lavora. Oppure usare −μ_d mg s su un piano inclinato: N non è mg. Oppure cambiare lo zero di U a metà esercizio.'],
 ['ricorda', ['ΔE = W_{nc}, ricavata.', 'Quando l’energia meccanica si conserva: la condizione esatta.', 'Bilancio con l’attrito e dove va l’energia.', 'Perché la tensione sparisce nel sistema.', 'I due controlli oltre all’energia.']],
 ['prova', [
  ['Lanci una palla dal balcone alla stessa rapidità, verso l’alto o verso il basso. Dove arriva più veloce (senza aria)?', 'Uguale: stesso K iniziale, stesso dislivello.'],
  ['Un corpo torna al punto di partenza con meno velocità. Che cosa concludi?', 'ΔU = 0 e ΔK negativa: qualche forza non conservativa ha fatto lavoro negativo.'],
  ['Un ascensore sale a velocità costante. L’energia meccanica si conserva?', 'No, cresce: U sale e K no. Il lavoro lo fa il cavo.']]]
] },

'c7-3': { domanda: 'Hai solo il grafico di U(x). Riesci a raccontare il moto senza risolvere nessuna equazione?', pezzi: [
 ['p', 'Sì, quasi tutto. Immagina una pallina che rotola su quel profilo: accelera in discesa, rallenta in salita, torna indietro dove finisce l’energia. È solo un’immagine (il moto vero è lungo x), ma funziona.'],
 ['h', 'Le regole di lettura'],
 ['ul', ['Disegna la retta orizzontale E. Senza attrito non si muove.', 'K = E − U è la <b>distanza</b> fra la retta e la curva.', 'Dove U &gt; E non ci puoi stare: K sarebbe negativa.', 'Dove U = E la velocità è zero: punto di inversione, se lì la curva è in pendenza.', 'La forza è −(pendenza): spinge sempre in discesa.']],
 ['f', '|v| = √(2(E − U)/m)', [['segno di v', 'non lo sai: dipende da dove stava andando'], ['tempo', 't = ∫ dx/|v|, se te lo chiedono']]],
 ['h', 'Equilibri'],
 ['p', 'Dove dU/dx = 0 la forza è zero. Poi guardi che cosa succede se lo sposti un po’:'],
 ['tab', ['Forma', 'U″', 'Equilibrio'], [['minimo, buca', 'positiva', '<b>stabile</b>: torna'], ['massimo, collina', 'negativa', '<b>instabile</b>: scappa'], ['piatto', 'zero', 'indifferente: resta dove lo metti']]],
 ['p', 'Se U″ = 0 in un punto solo, il criterio non decide: guardi il segno della forza ai due lati.'],
 ['es', 'due buche (numeri inventati)', 'U = x⁴ − 2x² (J, x in m), m = 0,5 kg. Equilibri? Che cosa fa con E = −0,5 J partendo a destra?', [
  'dU/dx = 4x³ − 4x = 4x(x² − 1): zero in 0, 1 e −1.',
  'U″ = 12x² − 4: vale −4 in 0 (instabile), 8 in ±1 (stabili, U = −1 J).',
  'Inversioni: x⁴ − 2x² = −0,5, quindi x² = 1 ± 0,7071, cioè x = 0,54 e x = 1,31 m.',
  'Velocità massima in x = 1: √(2 · 0,5/0,5) = 1,41 m/s.'],
  'Oscilla fra 0,54 e 1,31 m e non può passare nell’altra buca. Con E sopra zero, sì.'],
 ['fig', figU(), 'La retta bassa taglia la curva: il corpo è chiuso in una buca. La retta alta passa sopra la collina: visita tutto. K è la distanza dalla curva.'],
 ['p', 'Stessa energia, due storie possibili: nella buca di destra o in quella di sinistra. Il grafico ti dice dove <b>può</b> stare, le condizioni iniziali dove <b>sta</b>.'],
 ['h', 'Piccole oscillazioni'],
 ['p', 'Vicino al fondo ogni buca assomiglia a una parabola. E una parabola è una molla.'],
 ['passi', 'Dalla buca alla molla', [['U ≈ U(x₀) + ½ U″(x₀) (x − x₀)²', 'Taylor: il termine con U′ manca, perché U′(x₀) = 0'], ['F ≈ −U″(x₀) (x − x₀)', 'derivi: è Hooke'], ['k_{eff} = U″(x₀)', 'la molla equivalente'], ['ω = √(U″(x₀)/m)', 'pulsazione; periodo 2π/ω']]],
 ['fig', figParabola(), 'La parabola ricalca la buca vicino al minimo. Lontano no: per questo le oscillazioni devono essere piccole.'],
 ['p', 'Nell’esempio: ω = √(8/0,5) = 4 rad/s, periodo 6,283/4 = 1,57 s. Per il pendolo U = mgL(1 − cos θ) ≈ ½ mgL θ²; la massa si muove con velocità Lθ̇, quindi K = ½ mL² θ̇² e ω² = mgL/(mL²) = g/L. Se la coordinata è un angolo, al posto di m c’è quello che moltiplica ½θ̇² in K.'],
 ['idea', 'Questo è il motivo per cui le oscillazioni armoniche sono dappertutto: qualunque equilibrio stabile, guardato da vicino, è una molla.'],
 ['err', 'Leggere il grafico come un disegno del percorso: la pallina non sale davvero. E dire «dove U = 0 è fermo»: è fermo dove U = <b>E</b>. Lo zero di U l’hai scelto tu.'],
 ['ricorda', ['Le regole di lettura, in particolare dove sta K.', 'Zone proibite e punti di inversione.', 'I tre equilibri con la derivata seconda.', 'k_{eff} e ω, con Taylor.', 'Perché due buche separate non comunicano.']],
 ['prova', [
  ['Parti fermo in un punto dove U è in pendenza. Quanto vale E?', 'Proprio U in quel punto. È già un punto di inversione: riparti in discesa.'],
  ['Aggiungi 10 J a tutta la U. Cambia il moto?', 'No: anche E sale di 10 J. Contano le differenze.'],
  ['Con un po’ di attrito, che cosa succede alla retta E?', 'Scende piano piano. Alla fine il corpo si ferma nel fondo di una buca, o vicino.']]]
] },

'c7-4': { domanda: 'Una pista con il giro della morte. Basta partire alti quanto la cima dell’anello?', pezzi: [
 ['p', 'No, e l’errore è istruttivo. A quell’altezza arriveresti in cima con velocità zero, ma fermo in cima non ci puoi stare: ti sei staccato molto prima. Qui servono <b>due equazioni insieme</b>, l’energia e F = ma verso il centro. Quasi tutti i problemi di questa pagina sono così.'],
 ['idea', 'L’energia dà <b>v</b> in quel punto. La seconda legge verso il centro dà la <b>forza</b> (N o T). La condizione limite è «quella forza vale zero».'],
 ['h', 'Giro della morte'],
 ['passi', 'Altezza minima, pista liscia', [['mgh = ½mv² + mg · 2R', 'energia fra partenza e cima'], ['N + mg = m v²/R', 'in cima, verso il centro'], ['N = 0 &nbsp; → &nbsp; v² = gR', 'al limite'], ['h = 2R + ' + fr('R', '2') + ' = ' + fr('5', '2') + ' R', 'metti v² nella prima']]],
 ['p', 'Anello di raggio 2 m: 2,5 · 2 = 5 m, non 4. Vale per un corpo che <b>scivola</b>: se rotola, una parte dell’energia va nella rotazione e serve partire più in alto (Blocco 7).'],
 ['h', 'Scivolare da una cupola'],
 ['fig', figIgloo(), 'La componente del peso verso il centro cala mentre la velocità cresce: a un certo angolo non basta più a farti curvare.'],
 ['passi', 'Dove ti stacchi, partendo quasi fermo dalla cima', [['½mv² = mgR(1 − cos θ)', 'energia'], ['mg cos θ − N = m v²/R', 'verso il centro'], ['N = mg(3 cos θ − 2)', 'elimini v'], ['cos θ = ' + fr('2', '3'), 'N = 0']]],
 ['p', '48,2° dalla verticale, su qualunque cupola liscia e con qualunque massa (libro, p. 161).'],
 ['h', 'Pendolo'],
 ['f', '½mv² = mgL(cos θ − cos θ₀)<br>T − mg cos θ = m ' + fr('v²', 'L'), [['θ₀', 'angolo da cui lo lasci'], ['agli estremi', 'v = 0, T = mg cos θ₀; accelerazione solo tangente, g sin θ₀'], ['in fondo', 'accelerazione solo verso il centro, v²/L']]],
 ['es', 'da 60° (numeri inventati)', 'L = 1 m, lasciato da 60°. Velocità e tensione in fondo?', [
  'v² = 2 · 9,81 · 1 · (1 − 0,5) = 9,81, v = 3,13 m/s.',
  'T = mg + m · 9,81/1 = 2mg.'],
  '3,13 m/s e il doppio del peso. La fune rischia di rompersi in basso, non agli estremi.'],
 ['h', 'Molle'],
 ['fig', figMolle(), 'In serie la stessa forza attraversa tutte e due. In parallelo tirano insieme sullo stesso corpo.'],
 ['f', 'serie: ' + fr('1', 'k') + ' = ' + fr('1', 'k₁') + ' + ' + fr('1', 'k₂') + '<br>parallelo: k = k₁ + k₂', [['controllo', 'due molle uguali: in serie k/2 (più morbide), in parallelo 2k (più dure)'], ['nel libro', 'p. 97–99']]],
 ['p', '<b>Molla verticale.</b> Appoggi piano la massa: si ferma a x₀ = mg/k. La lasci andare <b>di colpo</b> dalla lunghezza di riposo: mgx = ½kx², quindi scende fino a 2x₀, il doppio, e poi oscilla attorno a x₀. Con 2 kg e k = 200 N/m: 19,62/200 = 0,098 m contro 0,196 m.'],
 ['p', '<b>Due corpi e una molla in mezzo.</b> L’energia della molla si scrive <b>una volta sola</b>, ½k(ℓ − ℓ₀)², anche se tira tutti e due. Quando la distanza è massima o minima i corpi non sono fermi: hanno la <b>stessa velocità</b>, quella del CM (libro, p. 168).'],
 ['h', 'Corde e catene'],
 ['p', 'Tutta la catena si muove, quindi in K c’è la massa intera. In U conta il centro di massa di ogni pezzo: un tratto che pende per una lunghezza d ha il suo CM a −d/2, non a −d. Con queste due frasi imposti l’esercizio della scheda.'],
 ['h', 'Velocità di fuga'],
 ['passi', 'Da un pianeta di raggio R', [['½mv² − ' + fr('GMm', 'R') + ' = 0', 'al limite: arriva infinitamente lontano, fermo'], ['v = √(2GM/R) = √(2gR)', 'perché g = GM/R² in superficie']]],
 ['fig', figFuga(), 'Con energia totale negativa c’è un punto di inversione: ricadi. Da zero in su non c’è più.'],
 ['p', 'Terra, R = 6,37 · 10⁶ m: √(2 · 9,81 · 6,37 · 10⁶) = 11180 m/s, 11,2 km/s. La massa del corpo non conta, e nemmeno la direzione del lancio (se non incontri il suolo, e senza aria).'],
 ['err', 'Nel giro della morte e nel pendolo che fa il giro mettere v = 0 in cima. Con un’<b>asta rigida</b> al posto della fune invece va bene: l’asta può anche spingere. Leggi sempre che vincolo è.'],
 ['ricorda', ['Le due equazioni e che cosa dà ciascuna.', 'h minima del giro della morte.', 'L’angolo di distacco dalla cupola.', 'Tensione del pendolo in fondo.', 'Molle in serie e in parallelo.', 'Velocità di fuga e il significato di E = 0.']],
 ['prova', [
  ['Pendolo con asta rigida e senza massa: velocità minima in basso per il giro completo?', 'In cima può arrivare a zero: ½v² = g · 2L, quindi v = 2√(gL). Con la fune sarebbe √(5gL).'],
  ['Dove è massima la velocità di una massa che oscilla su una molla verticale?', 'In x₀, dove le forze si pareggiano: prima accelerava, dopo rallenta.'],
  ['Su un pianeta con stesso raggio e massa quadrupla, la velocità di fuga?', 'Doppia: va con √M.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
