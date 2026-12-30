/* Teoria del Blocco 3 di Disegno, parte 2 · metodo delle sfere, fori, curve semplificate, cono e cilindro, raccordi. Fonte: slide 3 (DTI_MEC_3), p. 24-35; Esercitazione 3; Esercitazione 4, p. 2-16.
   Le figure sono calcolate dalle coordinate con materie/disegno/core/pagine.js. Gli esempi "(costruito)" non vengono dalle slide. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL, PI = Math.PI, li = D.li, tx = D.tx, po = D.po;
function giro(c, r, col, tr, w) { return T.via(function (t) { return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]; }, 0, 2 * PI, col, tr || 0, w || 1.8); }

/* cilindri ⌀80 e ⌀48 dell'esempio, visti di fronte; sfere di raggio 40, 43 e 46,6 */
function figSfere() {
 var u = 1.85, c = [165, 132], p = function (x, y) { return [c[0] + x * u, c[1] - y * u]; }, l = function (a, b, d, e, col, tr, w) { return li(p(a, b), p(d, e), col, tr || 0, w || 2); }, X = Math.sqrt(43 * 43 - 576), Y = Math.sqrt(43 * 43 - 1600);
 return T.svg(330, 288, 'Due cilindri visti di fronte e tre sfere con lo stesso centro. I cerchi della sfera intermedia si vedono come due segmenti che si incrociano in un punto della curva.', [-1, 1].map(function (g) { return l(g * 40, 66, g * 40, 24, K[2]) + l(g * 40, -24, g * 40, -66, K[2]) + l(g * 40, 24, g * 78, 24, K[2]) + l(g * 40, -24, g * 78, -24, K[2]) + l(g * 78, -24, g * 78, 24, K[2]) + l(-40, g * 66, 40, g * 66, K[2]) + T.via(function (y) { return p(g * Math.sqrt(1024 + y * y), y); }, -24, 24, C.ok, 0, 3); }).join('') + l(0, -70, 0, 70, C.mu, 1, 1) + l(-84, 0, 84, 0, C.mu, 1, 1) + giro(c, 40 * u, C.mu, 1, 1.4) + giro(c, Math.sqrt(1600 + 576) * u, C.mu, 1, 1.4) + giro(c, 43 * u, C.rv, 0, 1.6) + l(-40, Y, 40, Y, C.rv, 0, 2.2) + l(X, -24, X, 24, C.rv, 0, 2.2) + po(p(X, Y), C.tx) + po(p(32, 0), C.ok) + po(p(40, 24), C.ok) + po(c, C.mu, 3) + tx(p(X, Y), -7, 16, 'P₂', { a: 'end', b: 1 }) + tx(p(32, 0), -7, 16, 'V₂', { a: 'end', c: C.ok, b: 1 }) + tx(p(40, 24), 8, -8, 'L₂', { c: C.ok, b: 1 }) + tx(c, -7, 16, 'O', { a: 'end', c: C.mu }) + s(165, 280, 'sfera di prova: linea piena', { a: 'middle', c: C.rv }));
}
/* tubo ⌀80/⌀50 con foro radiale ⌀30: sezione assiale */
function figForo() {
 var u = 1.75, c = [150, 96], p = function (x, y) { return [c[0] + x * u, c[1] - y * u]; }, l = function (a, b, d, e, col, tr, w) { return li(p(a, b), p(d, e), col, tr || 0, w || 2.2); }, h = '', x, f = function (R) { return function (g) { return T.via(function (t) { return p(t, g * Math.sqrt(R * R - 225 + t * t)); }, -15, 15, C.ok, 0, 3); }; };
 [[-60, -15], [15, 60]].forEach(function (z) { for (x = z[0] - 15; x < z[1]; x += 7) [1, -1].forEach(function (g) { var a = Math.max(z[0], x), b = Math.min(z[1], x + 15); if (b > a) h += l(a, g > 0 ? 25 + a - x : -40 + a - x, b, g > 0 ? 25 + b - x : -40 + b - x, K[2], 0, 0.9); }); });
 return T.svg(330, 196, 'Sezione di un tubo con un foro radiale: in alto e in basso, a ogni imbocco, una curva esterna e una interna.', h + [1, -1].map(function (g) { return l(-60, g * 40, -15, g * 40, K[2]) + l(15, g * 40, 60, g * 40, K[2]) + l(-60, g * 25, -15, g * 25, K[2]) + l(15, g * 25, 60, g * 25, K[2]) + l(-15, g * 25, -15, g * 40, K[2]) + l(15, g * 25, 15, g * 40, K[2]); }).join('') + l(-60, -40, -60, 40, K[2]) + l(60, -40, 60, 40, K[2]) + f(40)(1) + f(40)(-1) + f(25)(1) + f(25)(-1) + l(-66, 0, 66, 0, C.mu, 1, 1) + l(0, -48, 0, 48, C.mu, 1, 1) + T.linea(153, 34, 268, 34, C.mu, 1, 1) + T.linea(153, 61, 268, 61, C.mu, 1, 1) + s(272, 38, 'esterna', { c: C.ok }) + s(272, 65, 'interna', { c: C.ok }));
}
function figSemplici() {
 return [[0.16, 'segmento', 'Tubo molto piccolo: al posto della curva un segmento.', 1], [0.36, 'arco di raggio R', 'Tubo medio: al posto della curva un arco con il raggio del cilindro grande.', 2], [0.7, 'curva vera', 'Tubo grande: si costruisce la curva per punti.', 3]].map(function (v) {
  var R = 44, r = R * v[0], c = [95, 72], h = function (a, b, d, e, col, w) { return li([c[0] + a, c[1] + b], [c[0] + d, c[1] + e], col || K[2], 0, w || 2); };
  return T.svg(190, 170, v[2], [-1, 1].map(function (g) { var q = Math.asin(r / R), z = R + Math.sqrt(R * R - r * r); return h(g * R, -62, g * R, -r) + h(g * R, r, g * R, 62) + h(g * R, -r, g * 80, -r) + h(g * R, r, g * 80, r) + h(g * 80, -r, g * 80, r) + h(-R, g * 62, R, g * 62) + (v[3] === 1 ? h(g * R, -r, g * R, r, C.ok, 3) : v[3] === 2 ? T.via(function (t) { return [c[0] + g * (z - R * Math.cos(t)), c[1] + R * Math.sin(t)]; }, -q, q, C.ok, 0, 3) : T.via(function (y) { return [c[0] + g * Math.sqrt(R * R - r * r + y * y), c[1] + y]; }, -r, r, C.ok, 0, 3)); }).join('') + s(95, 160, v[1], { a: 'middle', b: 1 }));
 });
}
/* cono r 36, h 72 con base a quota zero e cilindro r 12 con asse a quota 24, parallelo alla linea di terra; assi incidenti */
function figConoCilindro() {
 var o = { w: 330, h: 312, ox: 168, oy: 162, u: 2, alt: 'Cono verticale e cilindro orizzontale con gli assi incidenti; il piano a quota 30 dà un cerchio e una striscia che si incrociano nei punti cercati.' }, x0 = 40, y0 = 38, F = function (e) { var z = 24 + 12 * Math.sin(e), R = 36 * (1 - z / 72), w = 12 * Math.cos(e); return [Math.sqrt(R * R - w * w), w, z]; }, w = Math.sqrt(108), P = [x0 + Math.sqrt(441 - 108), y0 + w, 30];
 return D.foglio(o, function (q, k) {
  var a = function (x, y, z, v, col, tr, sp) { return li(k(x, y), k(z, v), col, tr || 0, sp || 1.8); }, c1 = k(-x0, -y0), S = [];
  [12, 36].forEach(function (z) { var R = 36 - z / 2; S.push(a(-78, z, -x0 - R, z, K[2]) + a(-x0 + R, z, -2, z, K[2])); });
  return a(-x0 - 36, 0, -x0 - 30, 12, K[2]) + a(-x0 - 18, 36, -x0, 72, K[2]) + a(-x0 + 36, 0, -x0 + 30, 12, K[2]) + a(-x0 + 18, 36, -x0, 72, K[2]) + S.join('') + a(-78, 12, -78, 36, K[2]) + a(-2, 12, -2, 36, K[2]) + [0, 1].map(function (n) { var m = Math.asin(1 / 3), f = function (t) { return [c1[0] + 72 * Math.cos(t), c1[1] + 72 * Math.sin(t)]; }; return T.via(f, n * PI + m, n * PI + PI - m, K[1], 0, 2) + T.via(f, n * PI - m, n * PI + m, K[1], 1, 1.4); }).join('') + [26, 50].map(function (y) { var m = Math.sqrt(24 * 24 - 144); return a(-78, -y, -x0 - m, -y, K[1]) + a(-x0 + m, -y, -2, -y, K[1]); }).join('') + a(-78, -26, -78, -50, K[1]) + a(-2, -26, -2, -50, K[1]) + a(2, 0, y0, 72, K[3]) + a(74, 0, y0, 72, K[3]) + giro(k(y0, 24), 24, C.ok, 0, 3)
   + a(-82, 30, 80, 30, C.rv, 1, 1.4) + giro(c1, 42, C.rv, 0, 1.6) + a(-82, -y0 - w, -x0 + 22, -y0 - w, C.rv, 0, 1.4) + a(-82, -y0 + w, -x0 + 22, -y0 + w, C.rv, 0, 1.4)
   + [1, -1].map(function (g) { return T.via(function (e) { var p = F(e); return k(-x0 + g * p[0], p[2]); }, -PI / 2, PI / 2, C.ok, 0, 3) + T.via(function (e) { var p = F(e); return k(-x0 + g * p[0], -y0 - p[1]); }, 0, PI, C.ok, 0, 3) + T.via(function (e) { var p = F(e); return k(-x0 + g * p[0], -y0 - p[1]); }, PI, 2 * PI, C.ok, 1, 1.8); }).join('') + li(q(P, 1), q(P, 2), C.mu, 1, 1) + [1, 2, 3].map(function (i) { return po(q(P, i), C.tx); }).join('') + tx(q(P, 2), 8, 17, 'P₂', { b: 1 }) + tx(q(P, 1), -6, 20, 'P₁', { a: 'end', b: 1 }) + tx(q(P, 3), -6, 17, 'P₃', { a: 'end', b: 1 });
 });
}
/* raccordo dell'Esercitazione 4: base 110 x 70, cilindro ⌀55, R 25 con centro a 52,5 dall'asse e quota 45 */
function figRaccordo() {
 var u = 1.55, X = 165, Y = 116, Y1 = 212, p = function (x, z) { return [X + x * u, Y - z * u]; }, q = function (x, y) { return [X + x * u, Y1 + y * u]; }, l = function (a, b, col, tr, w) { return li(a, b, col, tr || 0, w || 2); }, ro = function (z) { return 52.5 - Math.sqrt(625 - Math.pow(45 - z, 2)); }, zz = function (r) { return 45 - Math.sqrt(625 - Math.pow(52.5 - r, 2)); }, xe = Math.sqrt(52.5 * 52.5 - 1225), R = ro(22), x = Math.sqrt(R * R - 1225);
 return T.svg(330, 300, 'Base rettangolare e cilindro uniti da un raccordo: di fronte la curva è una gobba al centro della faccia anteriore; in pianta i cerchi ausiliari.', [-1, 1].map(function (g) { return l(p(g * 55, 0), p(g * 55, 20), K[2]) + l(p(g * 55, 20), p(g * 52.5, 20), K[2]) + T.via(function (t) { return p(g * (52.5 - 25 * Math.sin(t)), 45 - 25 * Math.cos(t)); }, 0, PI / 2, K[2], 0, 2) + l(p(g * 27.5, 45), p(g * 27.5, 60), K[2]) + l(p(g * 52.5, 20), p(g * xe, 20), K[2]); }).join('') + l(p(-55, 0), p(55, 0), K[2]) + l(p(-27.5, 60), p(27.5, 60), K[2]) + T.via(function (t) { return p(t, zz(Math.hypot(t, 35))); }, -xe, xe, C.ok, 0, 3)
  + l(q(-55, -35), q(55, -35), K[1]) + l(q(-55, 35), q(55, 35), K[1]) + l(q(-xe, 35), q(xe, 35), C.ok, 0, 3) + l(q(-55, -35), q(-55, 35), K[1]) + l(q(55, -35), q(55, 35), K[1]) + giro(q(0, 0), 27.5 * u, K[1], 0, 2) + giro(q(0, 0), 35 * u, C.rv, 0, 1.6) + giro(q(0, 0), R * u, C.rv, 1, 1.6) + l(q(-x, 35), p(-x, 22), C.mu, 1, 1) + l(q(0, 35), p(0, zz(35)), C.mu, 1, 1) + po(q(-x, 35), C.tx) + po(p(-x, 22), C.tx) + po(q(0, 35), C.tx) + po(p(0, zz(35)), C.tx) + tx(p(-x, 22), -5, 19, 'P₂', { a: 'end', b: 1 }) + tx(p(0, zz(35)), 5, -8, 'E₂', { b: 1 }) + tx(q(-x, 35), -4, 16, 'P₁', { a: 'end', b: 1 }) + tx(q(0, 35), 0, 28, 'E₁', { a: 'middle', b: 1 }));
}

SITO.teoria('disegno', 'b3', D.V({
'd3-5': { domanda: 'Come si trova la curva usando una vista sola?', pezzi: [
 ['p', 'Finora servivano due viste per ricavare la terza. Il metodo delle sfere fa tutto nella vista di fronte. L’idea è bella: invece di tagliare i due solidi con un <b>piano</b>, li tagli con una <b>sfera</b>.'],
 ['p', 'Infila una palla su un tubo, con il centro sull’asse. Dove si toccano? In un cerchio, sempre, perché tutti e due sono tondi attorno allo stesso asse. E quel cerchio sta su un piano perpendicolare all’asse, quindi di fianco lo vedi come un <b>segmento dritto</b>. Se la palla ha il centro dove due assi si incontrano, fa un cerchio sul primo solido e un cerchio sul secondo. Due segmenti, un incrocio, un punto della curva.'],
 ['h', 'Quando si può usare'],
 ['ul', ['i due solidi sono <b>di rivoluzione</b>;', 'gli assi <b>si incontrano</b>: lì va il centro delle sfere;', 'il piano dei due assi è <b>parallelo al quadro</b>, altrimenti i cerchi non sono segmenti.']],
 ['p', 'Se ne manca una il metodo non funziona. Con un prisma mai. Con due cilindri sfalsati nemmeno: torni ai piani paralleli.'],
 ['fig', figSfere(), 'I due cilindri dell’esempio. Le circonferenze a tratti sono le sfere limite, quella piena è la sfera di prova.'],
 ['passi', 'Un punto della curva', [['centro in O', 'l’incrocio degli assi'], ['sfera di raggio a scelta', 'fra i due limiti'], ['segmento sul primo solido', 'unisci i punti dove la sfera taglia i suoi due contorni'], ['segmento sul secondo', 'allo stesso modo'], ['incrocio', 'è P₂; vale per un punto davanti e uno dietro']]],
 ['h', 'Le sfere limite'],
 ['p', '<b>La più piccola</b> deve toccare entrambi i solidi. Ognuno ha la sua sfera tangente: prendi la <b>maggiore</b> delle due. È tangente a uno dei solidi e taglia l’altro. Dà il punto della curva più vicino all’asse, quello che con gli altri metodi si trova male.'],
 ['p', '<b>La più grande</b> passa per i punti in cui i contorni dei due solidi si incrociano. Oltre quella, i due segmenti non si incontrano più.'],
 ['f', 'R_{min} = max(R; r)'.replace('_{min}', '<sub>min</sub>'), [['R, r', 'raggi dei due cilindri'], ['vale per', 'due cilindri con gli assi incidenti; con un cono la sfera tangente va costruita']]],
 ['es', 'tre sfere (costruito)', 'Cilindri ⌀80 e ⌀48 mm con assi perpendicolari e incidenti: gli stessi della pagina sui due tubi. Distanze da O.', [
  ['R = 40', 'sfera più piccola: tangente al cilindro grande'],
  ['√(40² − 24²) = 32', 'il suo cerchio sul piccolo: è il punto più interno'],
  ['√(40² + 24²) = 46,6', 'sfera più grande: passa per l’incrocio dei contorni'],
  ['√(43² − 24²) = 35,7', 'sfera di raggio 43: distanza del cerchio sul piccolo, in orizzontale'],
  ['√(43² − 40²) = 15,8', 'la stessa sfera: altezza del cerchio sul grande']],
  'Un punto della curva è a 35,7 mm in orizzontale e 15,8 mm in verticale da O.'],
 ['p', 'Per controllo rifai il punto con l’altro metodo. A 15,8 mm dall’asse del piccolo la profondità è 18,1, e √(40² − 18,1²) dà 35,7. Torna.'],
 ['idea', 'I raggi utili sono pochi: qui da 40 a 46,6. Scegli tre o quattro sfere ben distribuite in quell’intervallo. Se una non dà incroci, è fuori dai limiti.'],
 ['p', 'Un vantaggio spesso dimenticato: gli assi possono anche <b>non essere perpendicolari</b>. Basta che si incontrino. Per un tubo inclinato, come nella tavola 3 dell’esercitazione, è la strada più rapida.'],
 ['err', 'Prendere come limite inferiore la sfera tangente al solido più piccolo. Quella sta tutta dentro il grande e non lo tocca: non dà nessun punto.'],
 ['ricorda', ['Due solidi di rivoluzione, assi incidenti, piano degli assi parallelo al quadro.', 'Sfera e solido coassiale: cerchio, visto come segmento.', 'Limite inferiore: la maggiore delle sfere tangenti.', 'Limite superiore: incrocio dei contorni.', 'Basta una vista.']],
 ['prova', [['Perché il centro deve stare su tutti e due gli assi?', 'Solo così la sfera taglia ognuno dei solidi in un cerchio.'], ['Con due cilindri uguali che cosa succede alla sfera più piccola?', 'È tangente a entrambi: il punto più interno cade sull’asse.'], ['Il metodo vale per un cono e una sfera?', 'Sì, se il centro della sfera sta sull’asse del cono; ma allora l’intersezione è già un cerchio.']]]
] },

'd3-6': { domanda: 'Un foro lascia la stessa curva di un tubo?', pezzi: [
 ['p', 'Trapana un tubo da parte a parte e guarda il bordo del buco. Ora immagina di infilarci una barra dello stesso diametro. Il bordo combacia. La curva è la stessa, perché le superfici che si incontrano sono le stesse: conta la forma della superficie, non da che parte sta il materiale.'],
 ['tab', ['', 'Tubo aggiunto', 'Foro'], [['curva', 'uguale', 'uguale'], ['generatrici del piccolo', 'fuori, in vista', 'dentro, nascoste'], ['costruzione', 'per punti o con le sfere', 'per punti o con le sfere']]],
 ['p', 'Quello che cambia è il <b>disegno attorno</b>. Nel foro il contorno del cilindro grande si interrompe, perché lì il materiale manca. Le generatrici del foro sono dentro il pezzo: a tratti, se non sezioni.'],
 ['h', 'Se il pezzo è cavo'],
 ['p', 'Un tubo ha due superfici, una esterna e una interna. Il foro le attraversa tutte e due, quindi a ogni imbocco le curve sono <b>due</b>. Con due imbocchi diventano quattro. In sezione le vedi bene.'],
 ['fig', figForo(), 'Tubo forato da parte a parte, sezionato con un piano che contiene i due assi. Il tratteggio indica il materiale tagliato.'],
 ['p', 'Le slide costruiscono i punti con le lettere: A e B sul bordo esterno del foro, E ed F su quello interno, C e D come punti intermedi. Sono sempre a coppie, con lo stesso metodo dei due cilindri fatto due volte.'],
 ['passi', 'La costruzione', [['vista in cui il tubo è due cerchi', 'il foro lì è una striscia'], ['incroci con il cerchio esterno', 'danno la curva esterna'], ['incroci con quello interno', 'danno la curva interna'], ['terza misura dalla vista del foro', 'dove il foro è un cerchio'], ['unisci', 'due curve separate per ogni imbocco']]],
 ['h', 'Quale rientra di più'],
 ['p', 'La curva si infossa quanto più i diametri sono vicini. La superficie interna ha un diametro minore di quella esterna, quindi è più vicina a quello del foro: la curva interna è <b>più profonda</b>.'],
 ['f', 'ε = R − √(R² − r²)', [['ε', 'rientro della curva rispetto al contorno'], ['R', 'raggio della superficie attraversata: esterna o interna'], ['r', 'raggio del foro'], ['vale per', 'foro radiale: asse del foro perpendicolare a quello del tubo e incidente']]],
 ['es', 'tubo forato (costruito)', 'Tubo con ⌀ esterno 80 mm e ⌀ interno 50 mm, foro radiale ⌀30 mm.', [
  ['√(40² − 15²) = 37,1', 'punto più interno della curva esterna, dall’asse'],
  ['40 − 37,1 = 2,9', 'rientro della curva esterna'],
  ['√(25² − 15²) = 20', 'punto più interno della curva interna'],
  ['25 − 20 = 5', 'rientro della curva interna']],
  'La curva interna rientra di 5 mm, quella esterna di 2,9 mm.'],
 ['p', 'C’è una conseguenza curiosa. Lo spessore del tubo, misurato sull’asse del foro, sarebbe 37,1 − 20 = 17,1 mm, contro i 15 nominali. Non è cresciuto: stai misurando in un punto a 15 mm dal piano di mezzo, dove attraversi la parete di sbieco.'],
 ['h', 'Quando il foro interno è uguale'],
 ['p', 'Se il foro radiale ha lo stesso diametro di quello interno, dentro le due superfici cilindriche sono uguali e perpendicolari. La curva interna diventa due segmenti incrociati, quella esterna resta curva. Capita spesso nei blocchetti con condotti che si incrociano.'],
 ['idea', 'Prima di disegnare fai l’elenco delle superfici tonde del pezzo e di quelle che le attraversano. Ogni coppia è una curva. Con un tubo e un foro passante: due superfici per due imbocchi, quattro curve. Se ne disegni tre, sai che ne manca una.'],
 ['err', 'Lasciare dritto il contorno del tubo sopra il foro. Dove c’è il buco la linea del contorno si interrompe, e al suo posto c’è la curva.'],
 ['ricorda', ['Foro e tubo: stessa curva.', 'Cambia ciò che si vede.', 'Pezzo cavo: curva esterna e curva interna.', 'La interna rientra di più.', 'Fori uguali: segmenti incrociati.']],
 ['prova', [['Un foro cieco in un cilindro pieno: quante curve?', 'Una, all’imbocco.'], ['Un foro da un lato solo in un tubo: quante curve?', 'Due: una sulla superficie esterna, una su quella interna.'], ['Il foro è sfalsato rispetto all’asse del tubo. Vale la formula del rientro?', 'No: è scritta per assi che si incontrano. Si costruisce per punti.']]]
] },

'd3-7': { domanda: 'Bisogna sempre costruire la curva per punti?', pezzi: [
 ['p', 'Un collettore con venti tubicini saldati ha venti curve per lato. Costruirle tutte per punti sarebbe assurdo, e quasi nessuna si distinguerebbe da una linea dritta. Il disegno serve a <b>far capire il pezzo</b>. Quando la differenza è più piccola dello spessore della linea, la semplificazione è ammessa.'],
 ['h', 'Le tre fasce'],
 ['p', 'Le slide danno una regola basata sul rapporto fra i diametri, per assi che si incontrano. D è il maggiore, d il minore.'],
 ['tab', ['Rapporto', 'Che cosa si disegna'], [['d ≤ D/5', 'un segmento dritto'], ['D/5 < d ≤ D/2', 'un arco di raggio D/2'], ['d > D/2', 'la curva vera, per punti'], ['d = D', 'due segmenti incrociati: esatto, non semplificato']]],
 ['fig', figSemplici(), 'Le tre fasce sullo stesso cilindro verticale.'],
 ['p', 'Per tubi inclinati le slide mostrano gli stessi due casi grandi: curva vera se d supera la metà di D, segmenti incrociati se i diametri sono uguali.'],
 ['h', 'Perché proprio quell’arco'],
 ['p', 'Un arco di raggio R con corda d si infossa di R − √(R² − (d/2)²). È esattamente il rientro della curva vera. Quindi l’arco parte dai punti giusti e passa per il vertice giusto: è sbagliato solo in mezzo, e di poco. Non è una scelta estetica.'],
 ['es', 'tre tubi sullo stesso cilindro (costruito)', 'Cilindro D = 90 mm. Tre tubi con assi incidenti: ⌀14, ⌀30 e ⌀60 mm.', [
  ['90/5 = 18', 'primo limite: ⌀14 sta sotto, segmento'],
  ['90/2 = 45', 'secondo limite: ⌀30 sta in mezzo, arco di raggio 45; ⌀60 sta sopra, curva vera'],
  ['45 − √(45² − 7²) = 0,5', 'rientro trascurato con il segmento'],
  ['45 − √(45² − 15²) = 2,6', 'rientro con ⌀30: lo stesso per l’arco e per la curva vera']],
  'Segmento, arco di raggio 45 mm, curva costruita per punti.'],
 ['p', 'Mezzo millimetro in un disegno al vero è meno dello spessore di una linea grossa da 0,7. Ecco perché il segmento è accettabile.'],
 ['h', 'L’arco si disegna con il compasso, ma dove?'],
 ['p', 'Il raggio è R, però il centro <b>non</b> è sull’asse del cilindro grande. Se ce lo metti l’arco si gonfia verso l’esterno. Il centro sta dalla parte del tubo piccolo, sul suo asse: punta il compasso in un estremo della curva, apri di R, segna sull’asse del tubo. L’arco verrà incavato verso l’asse del grande.'],
 ['h', 'Intersezioni fittizie'],
 ['p', 'Un pezzo fuso non ha spigoli vivi: fra un tubo e l’altro c’è un raccordo morbido. Lo spigolo non esiste, e la linea di intersezione nemmeno. Però, senza niente, la vista diventa illeggibile: due sagome che si fondono e non capisci dove finisce una e comincia l’altra.'],
 ['p', 'La norma permette di indicare dove <b>sarebbe</b> lo spigolo. Si usa una linea <b>continua fine</b>, tipo 01.1, che <b>non tocca i contorni</b>. Le due cose insieme dicono a chi legge: qui c’è un passaggio, non uno spigolo.'],
 ['tab', ['Linea', 'Significa'], [['continua grossa fino ai contorni', 'spigolo vero'], ['continua fine staccata', 'intersezione fittizia, c’è un raccordo'], ['nessuna', 'superfici tangenti, passaggio non indicato']]],
 ['idea', 'La semplificazione cambia il disegno, non il pezzo. L’officina non misura quella curva: viene da sola, facendo il foro o saldando il tubo. Le quote restano sui diametri e sugli assi.'],
 ['err', 'Applicare le fasce quando gli assi sono <b>sfalsati</b>. La regola è per assi incidenti. Con un tubo tangente o spostato la curva è asimmetrica, e un arco centrato racconterebbe un pezzo diverso.'],
 ['ricorda', ['Fino a D/5: segmento.', 'Fino a D/2: arco di raggio D/2, centro dalla parte del tubo piccolo.', 'Oltre: curva vera.', 'Uguali: due segmenti, esatto.', 'Fittizia: continua fine, staccata dai contorni.']],
 ['prova', [['All’esame ti chiedono di costruire la curva con le linee di costruzione. Puoi semplificare?', 'No: la richiesta è la costruzione. La semplificazione vale quando la curva non è lo scopo del disegno.'], ['d = 25 e D = 50. Che cosa disegni?', 'd = D/2, quindi l’arco, di raggio 25.'], ['Perché la fittizia non tocca i contorni?', 'Per non farla scambiare con uno spigolo vero.']]]
] },

'd3-8': { domanda: 'Cono e cilindro insieme: da dove si comincia?', pezzi: [
 ['p', 'Un imbuto attraversato da un tubo. È l’esercizio classico, quello dell’esercitazione 3, e si fa in tre modi. Non sono tre esercizi: sono tre modi di trovare gli stessi punti. Conviene saperli tutti, perché ognuno è comodo dove gli altri inciampano.'],
 ['h', 'Prima domanda: chi attraversa chi?'],
 ['p', 'Guarda la terza vista, dove il cilindro è un cerchio e il cono un triangolo. Se il cerchio sta <b>dentro</b> il triangolo, il cilindro infilza il cono: due curve, una a destra e una a sinistra. Se il cerchio <b>esce</b> dai due lati, è il cono a infilzare il cilindro: due curve, una sopra e una sotto. È il caso dei dati dell’esercitazione.'],
 ['p', 'Deciderlo prima ti dice che forma aspettarti. E in terza vista la linea è già disegnata: sta sul cerchio.'],
 ['h', 'Piani orizzontali'],
 ['fig', figConoCilindro(), 'Cilindro più stretto del cono. Il piano a quota 30 dà in pianta un cerchio e una striscia: quattro incroci.'],
 ['p', 'Un piano orizzontale taglia il cono in un <b>cerchio</b> e il cilindro in una <b>striscia</b> fra due generatrici. In pianta sono veri entrambi. I quattro incroci sono punti della linea.'],
 ['passi', 'Un piano, quattro punti', [['traccia il piano', 'di fronte e in terza vista, alla stessa quota'], ['raggio del cerchio', 'dal contorno del cono'], ['mezza larghezza della striscia', 'dal cerchio in terza vista'], ['incroci in pianta', 'quattro punti P₁'], ['risali', 'verticali fino alla traccia del piano']]],
 ['f', 'x = √(ρ² − w²)', [['x', 'distanza del punto dall’asse del cono, di fronte'], ['ρ', 'raggio del cono a quella quota'], ['w', 'mezza larghezza del cilindro a quella quota'], ['vale se', 'gli assi si incontrano; se w > ρ non ci sono punti']]],
 ['es', 'quattro punti e gli estremi (costruito)', 'Cono con raggio 36 e altezza 72 mm, base a quota zero. Cilindro di raggio 12 mm, asse a quota 24 mm che incontra quello del cono.', [
  ['36 · (72 − 30)/72 = 21', 'piano a quota 30: raggio del cerchio'],
  ['√(12² − 6²) = 10,4', 'mezza striscia: il piano è 6 mm sopra l’asse del cilindro'],
  ['√(21² − 10,4²) = 18,2', 'distanza dei punti dall’asse del cono'],
  ['36 · (72 − 36)/72 = 18', 'generatrice più alta del cilindro, quota 36: sul contorno'],
  ['36 · (72 − 12)/72 = 30', 'generatrice più bassa, quota 12: sul contorno']],
  'La curva va da 18 mm dall’asse in alto a 30 mm in basso. A quota 30 è a 18,2 mm.'],
 ['p', 'Guarda bene: 18 in cima e 18,2 a quota 30. Fra le due la curva è rientrata un poco di più. Il punto più vicino all’asse sta lì in mezzo, e con i piani orizzontali lo becchi solo per tentativi.'],
 ['h', 'La sfera per il punto difficile'],
 ['p', 'La sfera limite inferiore, tangente al cono, lo dà in un colpo. Qui ha raggio 21,5 mm: dà quota 33,6 e distanza 17,8 mm. È la risposta alla domanda delle slide su come trovare il punto più alto o più basso delle curve.'],
 ['h', 'Generatrici'],
 ['p', 'In terza vista tracci una retta dal vertice: è una generatrice del cono. Taglia il cerchio in due punti. Ma quella retta ne rappresenta <b>due</b>, una a destra e una a sinistra dell’asse, che da lì si coprono. Quindi quattro punti. Riporti le due generatrici di fronte e in pianta e ci metti i punti con le orizzontali.'],
 ['p', 'Il caso degenere delle slide è la generatrice che in terza vista coincide con l’asse: di fronte diventa il contorno. Dà i punti sui contorni, quelli che trovi senza costruire.'],
 ['tab', ['Metodo', 'Comodo per'], [['piani orizzontali', 'punti qualsiasi, e la pianta'], ['sfere', 'punti limite, lavorando solo di fronte'], ['generatrici', 'punti a un’angolazione scelta; con le piramidi è il metodo naturale']]],
 ['h', 'Che cosa si vede in pianta'],
 ['p', 'Dall’alto vedi la metà superiore del cilindro. La parte di linea sopra il suo asse è in vista, quella sotto è a tratti. Il cambio avviene sulle generatrici di contorno in pianta, cioè alla quota dell’asse.'],
 ['err', 'Usare piani verticali qualsiasi: sul cono danno iperboli, che andrebbero costruite a loro volta. Il piano ausiliario va scelto in modo che su <b>entrambi</b> i solidi dia rette o cerchi.'],
 ['ricorda', ['In terza vista la linea sta sul cerchio.', 'Cerchio dentro il triangolo: curve ai lati. Fuori: sopra e sotto.', 'Piano orizzontale: cerchio e striscia, quattro punti.', 'Punto limite: sfera tangente.', 'Una generatrice in terza vista vale per due.']],
 ['prova', [['Quando il cerchio è tangente ai due lati del triangolo che cosa succede?', 'Le due curve si toccano: è il passaggio fra i due casi.'], ['A una quota la striscia è più larga del cerchio. Quanti punti?', 'Nessuno: il cono lì è tutto dentro il cilindro.'], ['Perché i piani orizzontali vanno bene per tutti e due i solidi?', 'Sono perpendicolari all’asse del cono e paralleli a quello del cilindro.']]]
] },

'd3-9': { domanda: 'Se lo spigolo è arrotondato, che cosa resta da disegnare?', pezzi: [
 ['p', 'Passa il dito nell’angolo interno di un pezzo di ghisa: non c’è uno spigolo, c’è una curva morbida. È un <b>raccordo</b>. Nasce dalla lavorazione: nella fusione e nello stampaggio gli spigoli vivi vengono male, e al tornio la punta dell’utensile ha un suo raggio. E serve: un angolo vivo interno concentra gli sforzi, un raccordo li distribuisce.'],
 ['h', 'Dove è tangente, nessuna linea'],
 ['p', 'Un raccordo arriva sulle superfici senza angolo: è tangente. Senza angolo non c’è spigolo, e senza spigolo non c’è linea grossa. È la regola che spiega metà dei disegni di fusioni, dove «mancano» delle linee.'],
 ['p', 'Se serve chiarezza si mette la linea fittizia, continua fine e staccata dai contorni.'],
 ['h', 'Dove il raccordo viene tagliato'],
 ['p', 'Il caso dell’esercitazione 4 è un cilindro su una base rettangolare, con un raccordo tutto attorno. Lungo la base c’è spazio e il raccordo finisce tangente. In larghezza no: la base è stretta e la faccia laterale <b>taglia</b> il raccordo prima che sia finito. Lì lo spigolo c’è, ed è una curva che sale al centro.'],
 ['fig', figRaccordo(), 'I dati dell’esercitazione 4. Il cerchio pieno, tangente al lato, dà il punto più alto E.'],
 ['p', 'Come la trovi? Il raccordo è una superficie di rivoluzione attorno all’asse del cilindro, come lo stelo di un calice. Un piano orizzontale lo taglia in un <b>cerchio</b>. Lo stesso piano taglia la faccia laterale in una retta, che in pianta è sempre il lato. Cerchio e lato: due punti.'],
 ['passi', 'Un punto della curva', [['piano orizzontale', 'a una quota fra la base e la fine del raccordo'], ['raggio', 'di fronte, dall’asse al profilo del raccordo'], ['cerchio in pianta', 'centro sull’asse del cilindro'], ['incroci con il lato', 'due punti simmetrici'], ['risali', 'verticali fino alla quota del piano']]],
 ['p', 'Le slide usano cinque piani, da 1 a 5. Il primo è alla quota della base e dà gli estremi della curva. L’ultimo è quello del cerchio <b>tangente</b> al lato: i due punti diventano uno, ed è il più alto. È lo stesso ragionamento della matita.'],
 ['f', 'ρ = c − √(R² − (z₀ − z)²)', [['ρ', 'raggio del cerchio a quota z'], ['c', 'distanza dall’asse del centro del raccordo'], ['R', 'raggio di raccordo'], ['z₀', 'quota del centro del raccordo'], ['vale per', 'z fra z₀ − R e z₀']]],
 ['es', 'la curva dell’esercitazione 4', 'Cilindro ⌀55 mm, raccordo R25 con centro a 52,5 mm dall’asse e quota 45 mm, base larga 70 mm. La base arriva quindi a quota 45 − 25 = 20 mm.', [
  ['√(52,5² − 35²) = 39,1', 'estremi: cerchio di raggio 52,5 e lato a 35 mm dall’asse'],
  ['52,5 − √(25² − 23²) = 42,7', 'piano a quota 22: raggio del cerchio'],
  ['√(42,7² − 35²) = 24,5', 'distanza dei due punti dal centro'],
  ['45 − √(25² − 17,5²) = 27,1', 'punto più alto: cerchio di raggio 35, tangente al lato']],
  'La curva va da quota 20, a 39,1 mm dal centro, fino a quota 27,1 al centro.'],
 ['p', 'I conti non sono nelle slide, che lavorano solo con il compasso. Servono a controllare il disegno: la gobba è alta 7,1 mm.'],
 ['p', 'Com’è l’attacco agli estremi? Morbido: lì il raccordo è tangente al piano della base, quindi la curva parte quasi orizzontale. In cima è orizzontale per simmetria. Viene una specie di campana, senza angoli.'],
 ['h', 'Spigolo vivo e raccordo a confronto'],
 ['p', 'Le slide mettono vicini due pezzi uguali: base quadrata da 56, cilindro ⌀36, uno con lo spigolo vivo e uno con R10. Il raccordo ha bisogno di 18 + 10 = 28 mm dall’asse, e la base ne ha 56/2 = 28. Ci sta giusto giusto: la faccia non lo taglia e la gobba non compare. Con un raggio appena più grande comparirebbe.'],
 ['idea', 'Prima di costruire fai questo conto: raggio del cilindro più raccordo, contro mezza larghezza della base. Se il primo è maggiore, la curva c’è. Se è minore, non c’è niente da costruire.'],
 ['err', 'Disegnare in vista lo spigolo fra cilindro e base come se il raccordo non ci fosse. In presenza di raccordo quel cerchio in pianta e quella linea di fronte spariscono.'],
 ['ricorda', ['Tangenza: nessuna linea grossa.', 'Raccordo attorno a un cilindro: superficie di rivoluzione.', 'Piano orizzontale: cerchio in pianta.', 'Punto più alto: cerchio tangente al lato.', 'La curva c’è se raggio più raccordo supera la mezza base.']],
 ['prova', [['Che cosa vedi in pianta dove il raccordo incontra il cilindro?', 'Il cerchio del cilindro, perché è anche il suo contorno visto dall’alto; dove il raccordo si perde nella base, niente.'], ['Se la base fosse circolare e coassiale, la curva come sarebbe?', 'Un cerchio a quota costante: di fronte un segmento, senza gobba.'], ['Perché due piani diversi non danno mai lo stesso punto?', 'A quote diverse corrispondono raggi diversi del raccordo.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
