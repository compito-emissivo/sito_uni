/* Teoria del Blocco 4 di Disegno, parte 2 · cerchi e ovali, cavaliera, planometrica, dalle viste all'assonometria. Fonte: slide 4 (DTI_MEC_4), p. 38-58; Esercitazione 4, p. 31-42.
   Le figure sono calcolate dalle coordinate. Gli esempi "(costruito)" non vengono dalle slide. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL, li = D.li, tx = D.tx, po = D.po, PI = Math.PI, R = PI / 180, c3 = Math.cos(30 * R);
function iso(o, u) { return function (x, y, z) { return [o[0] + u * (y - x) * c3, o[1] + u * ((x + y) / 2 - z)]; }; }
function facce(p, F, c) { return F.map(function (f, i) { return D.area(f.map(function (v) { return p(v[0], v[1], v[2]); }), c || K[2], [0.08, 0.2, 0.3, 0.14][i % 4]); }).join(''); }
function cassa(a, b, c) { return [[[0, 0, c], [a, 0, c], [a, b, c], [0, b, c]], [[a, 0, 0], [a, b, 0], [a, b, c], [a, 0, c]], [[0, b, 0], [a, b, 0], [a, b, c], [0, b, c]]]; }

function figTreCerchi() {
 var p = iso([165, 96], 84), o = function (f) { return T.via(function (t) { return f(0.5 + 0.5 * Math.cos(t), 0.5 + 0.5 * Math.sin(t)); }, 0, 2 * PI, C.ok, 0, 2.6); }, f = [function (a, b) { return p(a, b, 1); }, function (a, b) { return p(1, a, b); }, function (a, b) { return p(a, 1, b); }], m = [[0, -34], [-30, 17], [30, 17]];
 return T.svg(330, 200, 'Cubo in isometrica con un cerchio su ogni faccia: tre ellissi uguali, orientate in modo diverso. Le frecce sono gli assi dei tre fori.', facce(p, cassa(1, 1, 1)) + f.map(function (h, i) { var c = h(0.5, 0.5); return o(h) + T.freccia(c[0], c[1], c[0] + m[i][0], c[1] + m[i][1], C.rv) + po(c, C.tx, 2.6); }).join(''));
}
/* ovale su faccia orizzontale: rombo di lato 1 con i vertici di 120 gradi in alto e in basso */
function figOvale() {
 var u = 165, O = [165, 104], q = function (x, y) { return [O[0] + x * u, O[1] - y * u]; }, h = c3, A = q(0, 0.5), B = q(0, -0.5), S = q(-h, 0), E = q(h, 0), M = [q(-h / 2, 0.25), q(h / 2, 0.25), q(h / 2, -0.25), q(-h / 2, -0.25)], e = 1 / (2 * Math.sqrt(3)), P = q(-e, 0), Q = q(e, 0), RG = h * u, r = e * u, ar = function (c, r, a, b) { return T.via(function (t) { return [c[0] + r * Math.cos(t), c[1] - r * Math.sin(t)]; }, a * R, b * R, C.ok, 0, 3); }, f = function (a, b) { return li(a, b, C.mu, 1, 1.2); };
 return T.svg(330, 208, 'Rombo con l’ovale a quattro centri: due archi grandi con centro nei vertici di 120 gradi e due piccoli con centro sulla diagonale maggiore. A tratti l’ellisse vera.', D.area([A, E, B, S], K[1], 0.07) + li(S, E, C.mu, 1, 1) + f(A, M[2]) + f(A, M[3]) + f(B, M[0]) + f(B, M[1]) + ar(B, RG, 60, 120) + ar(A, RG, 240, 300) + ar(P, r, 120, 240) + ar(Q, r, -60, 60) + T.via(function (t) { return q(Math.sqrt(6) / 4 * Math.cos(t), Math.SQRT2 / 4 * Math.sin(t)); }, 0, 2 * PI, C.rv, 1, 1.4) + [A, B, P, Q].map(function (z) { return po(z, C.tx); }).join('') + tx(A, 9, -2, 'A', { b: 1 }) + tx(B, 9, 10, 'B', { b: 1 }) + tx(P, 9, -7, 'P', { b: 1 }) + tx(Q, -9, -7, 'Q', { a: 'end', b: 1 }));
}
function figCav() {
 var u = 78, w = Math.SQRT1_2 / 2, p = function (x, y, z) { return [34 + u * (x + y * w), 146 - u * (z + y * w)]; }, e = function (f) { return T.via(function (t) { return f(0.5 + 0.5 * Math.cos(t), 0.5 + 0.5 * Math.sin(t)); }, 0, 2 * PI, C.ok, 0, 2.4); }, cubo = facce(p, [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]]);
 var c = [74, 106], d = [36, -36], r = 48, i = 30, n = Math.hypot(d[0], d[1]), m = Math.acos(n / (2 * i)), a = function (c, r, a, b, w) { return T.via(function (t) { return [c[0] + r * Math.cos(t), c[1] - r * Math.sin(t)]; }, a, b, C.ok, 0, w || 2.6); }, z = r * Math.SQRT1_2, k = [c[0] + d[0], c[1] + d[1]];
 return [T.svg(190, 176, 'Cubo in cavaliera: il cerchio davanti resta un cerchio, sulle altre due facce diventa un’ellisse stretta.', cubo + e(function (a, b) { return p(a, 0, b); }) + e(function (a, b) { return p(a, b, 1); }) + e(function (a, b) { return p(1, a, b); }) + s(95, 169, 'solo davanti è tondo', { a: 'middle' })),
  T.svg(190, 176, 'Boccola in cavaliera con l’asse in profondità: solo cerchi e due rette tangenti a 45 gradi.', a(c, r, 0, 2 * PI) + a(c, i, 0, 2 * PI) + a(k, r, -PI / 4, 3 * PI / 4) + a(k, i, 5 * PI / 4 - m, 5 * PI / 4 + m, 1.8) + li([c[0] - z, c[1] - z], [k[0] - z, k[1] - z], C.ok, 0, 2.6) + li([c[0] + z, c[1] + z], [k[0] + z, k[1] + z], C.ok, 0, 2.6) + li(c, k, C.mu, 1, 1.2) + po(c, C.tx) + po(k, C.tx) + s(95, 170, 'asse lungo Y: compasso', { a: 'middle' }))];
}
function figPlan() {
 return [[45, 45, 'Cubo in planometrica con gli assi a 45 gradi: la faccia sopra è un quadrato girato e il cerchio resta tondo.'], [30, 60, 'Cubo in planometrica con gli assi a 30 e 60 gradi: la faccia sopra è un quadrato girato e il cerchio resta tondo.']].map(function (v) {
  var u = 66, o = [v[0] === 45 ? 95 : 118, v[0] === 45 ? 12 : 10], p = function (x, y, z) { return [o[0] + u * (-x * Math.cos(v[0] * R) + y * Math.cos(v[1] * R)), o[1] + u * (x * Math.sin(v[0] * R) + y * Math.sin(v[1] * R) + (1 - z) * 2 / 3)]; }, e = function (f) { return T.via(function (t) { return f(0.5 + 0.5 * Math.cos(t), 0.5 + 0.5 * Math.sin(t)); }, 0, 2 * PI, C.ok, 0, 2.4); };
  return T.svg(190, 186, v[2], facce(p, cassa(1, 1, 1)) + e(function (a, b) { return p(a, b, 1); }) + e(function (a, b) { return p(1, a, b); }) + e(function (a, b) { return p(a, 1, b); }) + s(95, 179, v[0] === 45 ? '45° e 45°' : '30° e 60°', { a: 'middle', b: 1 }));
 });
}
function figPassi() {
 var p = iso([87, 80], 1.5), a = 55, b = 35, h = 45, t = 15, L = [[[0, 0, h], [t, 0, h], [t, b, h], [0, b, h]], [[t, 0, t], [t, b, t], [t, b, h], [t, 0, h]], [[t, 0, t], [a, 0, t], [a, b, t], [t, b, t]], [[a, 0, 0], [a, b, 0], [a, b, t], [a, 0, t]], [[0, b, 0], [a, b, 0], [a, b, t], [t, b, t], [t, b, h], [0, b, h]]];
 var fine = function (F, c, w, tr) { return F.map(function (f) { return f.map(function (v, i) { var n = f[(i + 1) % f.length]; return li(p(v[0], v[1], v[2]), p(n[0], n[1], n[2]), c, tr || 0, w); }).join(''); }).join(''); }, B = cassa(a, b, h), S = function (alt, x, t) { return T.svg(190, 190, alt, x + s(95, 182, t, { a: 'middle', b: 1 })); };
 return [S('Primo passo: la cassa d’ingombro, linee fini.', fine(B, C.mu, 1.2), '1 · cassa'), S('Secondo passo: si toglie il volume in eccesso, tracciando la L sulla faccia laterale.', fine(B, C.mu, 1, 1) + fine(L, C.rv, 1.4), '2 · volumi'), S('Terzo passo: si ripassano solo gli spigoli in vista.', facce(p, L), '3 · ripasso')];
}

SITO.teoria('disegno', 'b4', D.V({
'd4-5': { domanda: 'Perché il foro verticale ha l’ellisse sdraiata?', pezzi: [
 ['p', 'Guarda una tazza dall’alto: il bordo è un cerchio. Abbassati un po’: diventa un’ellisse, larga come prima e più bassa. La larghezza non cambia, perché quel diametro è di traverso al tuo sguardo. Si schiaccia l’altro.'],
 ['p', 'In isometrica guardi tutte e tre le facce del cubo con la stessa inclinazione. Quindi un cerchio dà sempre la <b>stessa ellisse</b>, e cambia solo come è girata.'],
 ['fig', figTreCerchi(), 'Le tre ellissi e gli assi dei tre fori. Ogni freccia coincide con l’asse minore della sua ellisse.'],
 ['h', 'La regola per girarla'],
 ['p', 'L’<b>asse minore</b> dell’ellisse va nella direzione dell’asse del foro. Il maggiore è perpendicolare. Foro verticale: asse minore verticale, quindi ellisse sdraiata. Foro lungo X: asse minore a 30°, maggiore a 60°. Basta immaginare il chiodo che entra nel foro.'],
 ['p', 'La regola vale per tutte le assonometrie ortogonali. Nella cavaliera no.'],
 ['h', 'Dove tocca'],
 ['p', 'Un cerchio tocca il quadrato che lo contiene nei quattro punti medi. I raggi paralleli conservano punti medi e tangenze. Quindi l’ellisse sta nel <b>rombo</b> che rappresenta il quadrato e ne tocca i lati nei punti medi. Il rombo si disegna facilmente: lati lunghi quanto il diametro, paralleli agli assi.'],
 ['h', 'L’ovale a quattro centri'],
 ['p', 'L’ellisse vera non si fa con il compasso. Si sostituisce con quattro archi raccordati, un <b>ovale</b>.'],
 ['fig', figOvale(), 'La linea piena è l’ovale, quella a tratti l’ellisse vera. A e B sono i centri degli archi grandi, P e Q dei piccoli.'],
 ['passi', 'La costruzione', [['rombo', 'lato D, paralleli agli assi della faccia'], ['punti medi', 'dei quattro lati: lì gli archi si toccano'], ['centri grandi A e B', 'i vertici con l’angolo di 120°'], ['linee dai vertici ai punti medi opposti', 'sono perpendicolari ai lati'], ['centri piccoli P e Q', 'dove quelle linee tagliano la diagonale maggiore'], ['quattro archi', 'da punto medio a punto medio']]],
 ['p', 'Perché funziona? Metà rombo è un triangolo equilatero, e la linea dal vertice al punto medio ne è l’altezza. È quindi perpendicolare al lato: l’arco con centro nel vertice arriva tangente. I due archi che si incontrano nel punto medio hanno i centri sulla stessa retta, perciò si raccordano senza spigolo.'],
 ['f', 'R = D · √3/2;  r = D/(2√3)', [['R', 'raggio degli archi grandi'], ['r', 'raggio degli archi piccoli, un terzo di R'], ['D', 'diametro del cerchio'], ['vale per', 'isometrica con rapporti 1']]],
 ['es', 'un foro da 70 (costruito)', 'Cerchio ⌀70 mm in isometrica unificata.', [
  ['70 · 0,866 = 60,6', 'raggio degli archi grandi'],
  ['60,6/3 = 20,2', 'raggio dei piccoli'],
  ['70 · √(3/2) = 85,7', 'asse maggiore dell’ellisse vera'],
  ['70 · √(1/2) = 49,5', 'asse minore dell’ellisse vera'],
  ['2 · (20,2 + 20,2) = 80,8', 'lunghezza dell’ovale: distanza del centro piccolo più raggio, due volte']],
  'L’ovale è lungo 80,8 mm contro 85,7: più corto di circa il 6%.'],
 ['p', 'La differenza si vede solo se sovrapponi le due curve. Coincidono nei quattro punti medi, e a mano è più che sufficiente. Se ti serve più precisione, prendi altri punti del cerchio, riporta le loro due coordinate lungo gli assi e unisci.'],
 ['p', 'Per i raccordi non serve tutto l’ovale. Un angolo arrotondato è un quarto di cerchio, quindi uno solo dei quattro archi: grande se l’angolo del rombo è di 120°, piccolo se è di 60°.'],
 ['idea', 'Lo spessore di una piastra forata: non ricostruire il secondo ovale. Sposta i quattro centri lungo l’asse del foro, della misura dello spessore, e ripeti gli archi. Disegna solo il pezzo che si vede attraverso il foro.'],
 ['err', 'Mettere i centri grandi nei vertici acuti, quelli di 60°. Da lì la linea al punto medio del lato opposto non è perpendicolare e l’arco taglia il lato.'],
 ['ricorda', ['Cerchio in isometrica: ellisse nel rombo, tangente nei punti medi.', 'Asse minore parallelo all’asse del foro.', 'Centri grandi: vertici di 120°.', 'Centri piccoli: sulla diagonale maggiore.', 'Raccordi: un arco solo dei quattro.']],
 ['prova', [['Un albero orizzontale lungo Y. Come sono le ellissi alle estremità?', 'Con l’asse minore lungo Y, quindi a 30° dall’orizzontale.'], ['Che cosa succede se il rombo non ha angoli di 60° e 120°?', 'La costruzione non vale: i centri non stanno nei vertici.'], ['Quale lunghezza del cerchio si conserva se il rapporto è 0,816?', 'Il diametro parallelo al quadro: l’asse maggiore è uguale al diametro vero.']]]
] },

'd4-6': { domanda: 'E se una faccia la tenessi semplicemente dritta?', pezzi: [
 ['p', 'È il cubo che disegnavi alle elementari: un quadrato, un altro spostato in diagonale, e li unisci. Funziona benissimo e ha un nome: <b>assonometria cavaliera</b>. La faccia davanti è una vista normale, da cui il pezzo «esce» in obliquo.'],
 ['p', 'Il motivo teorico è la prima proprietà dei raggi paralleli. La faccia è parallela al quadro, quindi si proietta vera, anche se i raggi arrivano storti. E devono arrivare storti, altrimenti vedresti solo quella.'],
 ['tab', ['', 'Asse Y', 'Rapporti X, Y, Z'], [['cavaliera (dimetrica)', 'a 45°', '1, ½, 1'], ['cavaliera speciale (isometrica)', 'a 45°', '1, 1, 1']]],
 ['p', 'X è orizzontale, Z verticale, Y in diagonale. Fra X e Z ci sono 90°, fra gli altri 135°.'],
 ['h', 'Perché la metà'],
 ['p', 'Con il rapporto 1 un cubo sembra una scatola profonda. L’occhio si aspetta che la profondità si accorci, e la metà dà un aspetto credibile. È una scelta di comodo, non una conseguenza geometrica: con i raggi obliqui il rapporto lo decidi tu, scegliendo la loro inclinazione.'],
 ['f', 'spostamento = (Y/2) · cos 45°', [['Y', 'profondità vera'], ['spostamento', 'di quanto va di lato; in alto va della stessa quantità'], ['vale per', 'cavaliera con Y a 45° e rapporto ½']]],
 ['h', 'I cerchi'],
 ['fig', figCav(), 'Stesso cerchio su tre facce del cubo, e una boccola orientata nel modo conveniente.'],
 ['p', 'Sulla faccia davanti restano <b>cerchi</b>. Sulle altre due diventano ellissi, inscritte in un parallelogramma che non è un rombo: l’ovale a quattro centri qui non si può usare. Vanno fatte per punti.'],
 ['p', 'Da qui la regola pratica: metti davanti la faccia con i cerchi. Per un pezzo tondo vuol dire l’<b>asse lungo Y</b>. Allora ogni cerchio si fa con il compasso, basta spostare il centro.'],
 ['passi', 'Un pezzo tondo con l’asse lungo Y', [['asse a 45°', 'dal centro della faccia davanti'], ['centri', 'a distanze pari alla metà di quelle vere'], ['cerchi', 'con i raggi veri'], ['tangenti a 45°', 'uniscono i cerchi dello stesso cilindro'], ['pulizia', 'dietro resta solo l’arco che sporge, e quello che si vede dentro il foro']]],
 ['es', 'un blocco e una boccola (costruito)', 'Blocco 50 × 60 × 35 mm: larghezza, profondità, altezza. Boccola lunga 60 mm con l’asse lungo Y. Rapporto ½.', [
  ['60/2 = 30', 'tratto da misurare sulla linea a 45°'],
  ['30 · 0,707 = 21,2', 'spostamento di lato e in alto'],
  ['50 + 21,2 = 71,2', 'larghezza totale del blocco'],
  ['35 + 21,2 = 56,2', 'altezza totale del blocco']],
  'Il blocco occupa 71,2 × 56,2 mm. Per la boccola il centro del cerchio dietro è a 30 mm sulla diagonale.'],
 ['p', 'Dove toccano le tangenti della boccola? Il raggio nel punto di contatto è perpendicolare alla tangente. La tangente è a 45°, quindi il punto sta sul diametro a 135°. Lo segni con la squadra e la linea parte da lì, non «dove sembra».'],
 ['h', 'Quando ti obbligano all’asse verticale'],
 ['p', 'La boccola esagonale della tavola 4 è data in piedi. Se la consegna non fissa l’orientamento conviene sdraiarla. Se invece lo fissa, i cerchi sono orizzontali e servono le ellissi per punti: per ogni punto riporti la x vera e la y dimezzata, a 45°.'],
 ['idea', 'Isometrica o cavaliera? Guarda dove sono i cerchi. Tutti su facce parallele: cavaliera, è molto più rapida. Su facce diverse: isometrica, dove almeno l’ovale funziona ovunque.'],
 ['err', 'Dimezzare anche il raggio dei cerchi dietro. La metà vale solo per le distanze lungo Y: il cerchio dietro è parallelo al quadro e ha il raggio vero.'],
 ['ricorda', ['Faccia XZ parallela al quadro: vera forma.', 'Y a 45°, di solito dimezzato.', 'Cerchi davanti: compasso. Altrove: ellissi per punti.', 'Pezzi tondi con l’asse lungo Y.', 'Le tangenti toccano sul diametro a 135°.']],
 ['prova', [['Un cerchio a metà profondità di un pezzo, parallelo alla faccia davanti: che forma e che raggio?', 'Un cerchio con il raggio vero: la distanza dal quadro non conta.'], ['Si potrebbe mandare Y a 30° invece che a 45°?', 'Sì, resta un’assonometria obliqua corretta; 45° è la scelta delle slide.'], ['La diagonale della faccia davanti si può misurare?', 'Sì: su quella faccia tutto è vero, anche gli angoli.']]]
] },

'd4-7': { domanda: 'Come mai gli arredatori disegnano le stanze viste da sopra?', pezzi: [
 ['p', 'Hai la pianta di una stanza e vuoi far vedere anche i muri. Il modo più rapido è non ridisegnarla: la giri un po’ sul foglio, e da ogni angolo tiri su una linea verticale. In due minuti hai un plastico. È la <b>planometrica</b>, chiamata anche cavaliera militare perché si usava per le fortificazioni.'],
 ['p', 'È la sorella della cavaliera. Lì la faccia parallela al quadro è quella davanti, qui è la <b>pianta</b>. Quindi resta vera la faccia orizzontale: lunghezze, angoli e cerchi.'],
 ['fig', figPlan(), 'Lo stesso cubo con le due inclinazioni delle slide. Sopra il cerchio resta un cerchio.'],
 ['tab', ['Asse', 'Direzione', 'Rapporto'], [['X e Y', 'a 90° fra loro; 45° e 45°, oppure 30° e 60° dall’orizzontale', '1'], ['Z', 'verticale', '2/3 nelle slide']]],
 ['h', 'Perché gli assi vanno girati'],
 ['p', 'Se lasci la pianta dritta, con Y verticale sul foglio, l’asse Z le finisce sopra: due direzioni diverse disegnate sulla stessa retta. I muri laterali diventano segmenti. Girando la pianta le tre direzioni si separano.'],
 ['p', 'Con 45° e 45° le due facce verticali sono uguali. Con 30° e 60° una si vede di più: utile se da quella parte c’è qualcosa da mostrare. In tutti e due i casi l’angolo fra X e Y resta di 90°, ed è il controllo da fare per primo.'],
 ['h', 'Perché Z si riduce'],
 ['p', 'Con le altezze intere il pezzo sembra una torre. È lo stesso motivo per cui nella cavaliera si dimezza Y: la direzione obliqua, senza riduzione, appare troppo lunga. Qui le slide usano due terzi.'],
 ['f', 'z′ = 2/3 · z', [['z', 'altezza vera'], ['z′', 'altezza da disegnare, in verticale'], ['X, Y', 'misure vere, sui lati della pianta girata']]],
 ['es', 'un blocco in planometrica (costruito)', 'Blocco 30 × 50 mm in pianta, alto 36 mm. Lato da 30 a 30° dall’orizzontale, lato da 50 a 60°.', [
  ['36 · 2/3 = 24', 'altezza da disegnare'],
  ['30 · 0,866 + 50 · 0,5 = 51', 'larghezza totale: i due lati proiettati in orizzontale'],
  ['30 · 0,5 + 50 · 0,866 + 24 = 82,3', 'altezza totale del disegno'],
  ['√(30² + 50²) = 58,3', 'diagonale della pianta: qui si può misurare, è vera']],
  'Il disegno occupa 51 × 82,3 mm.'],
 ['p', 'L’ultima riga è il punto forte. In isometrica una diagonale non si misura mai. Qui sulla pianta sì, e puoi usare il compasso e il goniometro come in una vista normale.'],
 ['passi', 'La costruzione', [['pianta', 'copiata in vera forma, girata'], ['verticali', 'da ogni vertice'], ['altezze', 'ridotte a due terzi'], ['pianta superiore', 'uguale a quella di partenza, spostata in alto'], ['cerchi orizzontali', 'con il compasso, spostando il centro'], ['ripasso', 'solo ciò che si vede']]],
 ['p', 'Un trucco: parti dalla pianta <b>di sopra</b>, che si vede tutta, e scendi. Così non tracci spigoli che poi dovresti cancellare.'],
 ['h', 'Quale scegliere'],
 ['tab', ['Cerchi e profili importanti', 'Assonometria'], [['su facce orizzontali', 'planometrica'], ['su una faccia frontale', 'cavaliera'], ['su facce diverse', 'isometrica']]],
 ['p', 'In meccanica la planometrica è rara. Nel programma compare fra le oblique e basta saperla riconoscere e costruire su un caso semplice. In architettura invece è comune, perché la pianta c’è già.'],
 ['idea', 'Per riconoscere un’obliqua cerca l’angolo di 90° fra gli assi. Fra X e Z è una cavaliera, fra X e Y è una planometrica. Se nessuno è retto è ortogonale.'],
 ['err', 'Disegnare la pianta a rombo, con X e Y a 30° come in isometrica. Nella planometrica la pianta è un rettangolo vero, solo girato.'],
 ['ricorda', ['Quadro parallelo alla pianta.', 'X e Y a 90°, rapporti 1.', 'Girati a 45° e 45°, oppure 30° e 60°.', 'Z verticale, 2/3 nelle slide.', 'Cerchi orizzontali con il compasso.']],
 ['prova', [['Un foro sulla parete verticale come viene?', 'Un’ellisse: quella faccia non è parallela al quadro.'], ['Perché è un’assonometria obliqua?', 'La pianta è parallela al quadro: per vedere anche le pareti i raggi devono essere inclinati.'], ['Un pentagono regolare in pianta resta regolare?', 'Sì: sulla pianta lunghezze e angoli sono veri.']]]
] },

'd4-8': { domanda: 'Hai tre viste davanti: qual è la prima linea da tirare?', pezzi: [
 ['p', 'Uno scultore non comincia dal naso. Parte da un blocco e toglie. Con l’assonometria conviene fare uguale: prima la scatola che contiene il pezzo, poi via i volumi che non ci sono. Se invece parti da uno spigolo qualsiasi, a metà ti accorgi che non torna, o che esci dal foglio.'],
 ['fig', figPassi(), 'Un pezzo a L: cassa, volume da togliere, spigoli in vista.'],
 ['passi', 'L’ordine di lavoro', [['orientamento', 'quello in cui si vedono più dettagli'], ['ingombro', 'due conti, per centrare il disegno'], ['cassa', 'fine, con le tre misure totali'], ['volumi', 'uno alla volta, misurando lungo gli assi'], ['cerchi', 'prima i rombi, poi gli ovali'], ['inclinati', 'dai loro estremi'], ['ripasso', 'solo gli spigoli in vista']]],
 ['h', 'Leggere i volumi dalle viste'],
 ['p', 'Per ogni zona chiudi un rettangolo in una vista e cerca nelle altre che cosa gli corrisponde. Il primo esercizio delle slide è una piastra smussata con un’asola e una sponda a L: tre volumi, più due smussi da togliere. Il secondo è fatto di due testate uguali unite da due longheroni. Scritto così, il disegno è quasi fatto.'],
 ['p', 'Quando un profilo si ripete, come le due testate, costruisci una faccia sola. L’altra è la stessa figura spostata lungo un asse: da ogni vertice tiri la parallela e riporti la distanza.'],
 ['es', 'un pezzo a L (costruito)', 'Ingombro 55 × 35 × 45 mm, spessori 15 mm. Isometrica con rapporti 1.', [
  ['(55 + 35) · 0,866 = 77,9', 'larghezza del disegno'],
  ['(55 + 35)/2 + 45 = 90', 'altezza del disegno'],
  ['55 − 15 = 40', 'volume da togliere, lungo X'],
  ['45 − 15 = 30', 'volume da togliere, in altezza'],
  ['8 + 12 − 18 = 2', 'controllo: facce più vertici meno spigoli']],
  'Si toglie un blocco 40 × 35 × 30 mm. I conti di facce, vertici e spigoli tornano.'],
 ['p', 'L’ultima riga è la formula di Eulero. Vale per solidi a facce piane senza fori passanti, e conta anche ciò che non si vede. È un controllo rapido: se non fa 2, hai dimenticato uno spigolo o ne hai inventato uno.'],
 ['h', 'Che cosa dice la norma'],
 ['p', 'Le slide riassumono la UNI EN ISO 5456-3 in sei punti.'],
 ['tab', ['Argomento', 'Regola'], [['assi di riferimento', 'Z verticale'], ['oggetto', 'facce e spigoli principali paralleli ai piani; si mostra la vista principale'], ['assi di simmetria', 'non si disegnano, se non serve'], ['nascosti', 'meglio ometterli'], ['campitura', 'a 45° rispetto ad assi e contorni della sezione'], ['quote', 'parallele agli assi coordinati']]],
 ['p', 'Confrontala con le viste ortogonali. Lì gli assi di simmetria sono obbligatori e i nascosti si fanno a tratti. Qui il disegno deve <b>farsi capire</b>, e quelle linee lo riempirebbero. Attenzione alle parole: per i nascosti la norma dice «preferibilmente», non «mai».'],
 ['h', 'Che cosa si vede'],
 ['p', 'Per ogni faccia chiediti se guarda verso di te. In isometrica vedi quelle rivolte verso +X, +Y e +Z, se niente le copre. Uno spigolo si ripassa quando almeno una delle sue due facce è in vista e nessun altro volume gli sta davanti.'],
 ['p', 'Per la seconda parte serve attenzione con le cave: attraverso un foro o una gola vedi anche un pezzetto della parete interna. È la linea che si dimentica più spesso.'],
 ['idea', 'A fine disegno fai il percorso inverso. Copri le viste, guarda l’assonometria di fronte e disegna a mano libera la vista frontale. Poi confronta. Un errore di volume salta fuori subito.'],
 ['err', 'Ripassare grosso prima di aver finito. Le linee di costruzione vanno fini fino all’ultimo: finché sono fini, correggere costa un secondo. E nella prova conviene lasciarle, perché mostrano il metodo.'],
 ['ricorda', ['Prima la cassa d’ingombro.', 'Poi un volume alla volta, lungo gli assi.', 'Cerchi: rombo, poi ovale.', 'Nascosti e assi di simmetria di regola non si fanno.', 'Quote parallele agli assi.']],
 ['prova', [['Un cubo con un angolo tagliato da un piano: quante facce, vertici e spigoli?', 'Se il taglio passa per tre spigoli: 7 facce, 10 vertici, 15 spigoli. 7 + 10 − 15 = 2.'], ['Perché scegliere l’orientamento prima dell’ingombro?', 'Girando il pezzo larghezza e profondità si scambiano e il dettaglio importante può finire dietro.'], ['Quando un nascosto si può disegnare?', 'Quando senza di lui la forma resta dubbia: la norma lo sconsiglia ma non lo vieta.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
