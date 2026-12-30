/* Teoria del Blocco 3 di Disegno, parte 1 · prismi, prismi e solidi tondi, matita e dado, due cilindri. Fonte: slide 3 (DTI_MEC_3), p. 3-23; Esercitazione 4, p. 17-31.
   Le figure sono calcolate dalle coordinate con materie/disegno/core/pagine.js. Gli esempi "(costruito)" non vengono dalle slide. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL, PI = Math.PI, li = D.li, tx = D.tx, po = D.po;
function poli(P, c, w, tr) { return P.map(function (p, i) { return li(p, P[(i + 1) % P.length], c, tr || 0, w || 2); }).join(''); }

/* prisma verticale a base quadrata ruotata (semidiagonale 20, asse in 32; 30) e prisma orizzontale con sezione triangolare */
function figPrismi() {
 var o = { w: 330, h: 300, ox: 160, oy: 154, u: 2.4, alt: 'Prisma verticale e prisma orizzontale a sezione triangolare: triangolo di fronte, quadrato in pianta, spezzata nella terza vista.' }, A = [44, 38, 30], B = [24, 42, 44], E = [24, 42, 16], F = [32, 50, 38.4], G = [32, 50, 21.6], sp = function (p) { return [p[0], 60 - p[1], p[2]]; };
 return D.foglio(o, function (q, k) {
  var r3 = function (a, b) { return li(k(a[0], a[1]), k(b[0], b[1]), K[3], 0, 1.8); }, q3 = function (a, b, tr) { return li(q(a, 3), q(b, 3), C.ok, tr, tr ? 1.8 : 3); };
  return li(k(-52, 0), k(-52, 60), K[2], 0, 1.8) + li(k(-12, 0), k(-12, 60), K[2], 0, 1.8) + li(k(-52, 60), k(-12, 60), K[2], 0, 1.8) + li(k(-32, 0), k(-32, 21.6), K[2], 0, 1.8) + li(k(-32, 38.4), k(-32, 60), K[2], 0, 1.8)
   + poli([k(-12, -30), k(-32, -10), k(-52, -30), k(-32, -50)], C.ok, 2.6) + li(k(-44, -3), k(-44, -22), K[1], 0, 1.6) + li(k(-24, -3), k(-24, -18), K[1], 0, 1.6) + li(k(-44, -38), k(-44, -57), K[1], 0, 1.6) + li(k(-24, -42), k(-24, -57), K[1], 0, 1.6) + li(k(-44, -57), k(-24, -57), K[1], 0, 1.6) + li(k(-44, -3), k(-24, -3), K[1], 0, 1.6)
   + r3([10, 0], [10, 21.6]) + r3([10, 38.4], [10, 60]) + r3([50, 0], [50, 21.6]) + r3([50, 38.4], [50, 60]) + r3([10, 60], [50, 60]) + r3([30, 0], [30, 60]) + [16, 30, 44].map(function (z) { var y = z === 30 ? 22 : 10; return r3([3, z], [y, z]) + r3([60 - y, z], [57, z]); }).join('') + r3([3, 16], [3, 44]) + r3([57, 16], [57, 44])
   + D.richiami(o, F) + poli([q(A, 2), q(B, 2), q(E, 2)], C.ok, 3)
   + [1, 0].map(function (m) { var f = m ? function (p) { return p; } : sp; return q3(f(F), f(A)) + q3(f(A), f(G)) + q3(f(F), f(B), 1) + q3(f(B), f(E), 1) + q3(f(E), f(G), 1); }).join('')
   + [A, B, E, F, G].map(function (p) { return [1, 2, 3].map(function (i) { return po(q(p, i), C.tx, 3); }).join(''); }).join('')
   + tx(q(A, 2), 0, 20, 'A₂', { a: 'middle', b: 1 }) + tx(q(B, 2), 6, -5, 'B₂', { b: 1 }) + tx(q(F, 2), -5, -9, 'F₂', { a: 'end', b: 1 }) + tx(q(F, 1), -7, 9, 'F₁', { a: 'end', b: 1 }) + tx(q(F, 3), 4, -14, 'F₃', { b: 1 }) + tx(q(A, 1), -8, 9, 'A₁', { a: 'end', b: 1 });
 });
}
/* prisma ruotato (semidiagonale 24) e cilindro r 15, asse perpendicolare a π₂ a quota 30 */
function figPrismaCilindro() {
 var o = { w: 330, h: 306, ox: 162, oy: 154, u: 2.35, alt: 'Prisma verticale con un cilindro perpendicolare al piano di fronte: cerchio di fronte, quadrato in pianta, due archi nella terza vista.' }, c = [33, 32], P = [c[0] + 12, c[1] + 12, 39];
 return D.foglio(o, function (q, k) {
  var f = function (g) { return T.via(function (e) { return k(c[1] + g * (24 - 15 * Math.abs(Math.cos(e))), 30 + 15 * Math.sin(e)); }, -PI / 2, PI / 2, C.ok, 0, 3); }, r = function (a, b, c1, col) { return li(k(a, b), k(a, c1), col, 0, 1.8); }, h = function (y, a, b) { return li(k(a, y), k(b, y), K[3], 0, 1.8); };
  return r(-57, 0, 60, K[2]) + r(-9, 0, 60, K[2]) + li(k(-57, 60), k(-9, 60), K[2], 0, 1.8) + r(-33, 0, 15, K[2]) + r(-33, 45, 60, K[2]) + T.via(function (e) { return k(-33 + 15 * Math.cos(e), 30 + 15 * Math.sin(e)); }, 0, 2 * PI, C.ok, 0, 3)
   + poli([k(-9, -32), k(-33, -8), k(-57, -32), k(-33, -56)], C.ok, 2.8) + [-48, -18].map(function (x) { return li(k(x, -2), k(x, -23), K[1], 0, 1.7) + li(k(x, -41), k(x, -62), K[1], 0, 1.7); }).join('') + li(k(-48, -62), k(-18, -62), K[1], 0, 1.7) + li(k(-48, -2), k(-18, -2), K[1], 0, 1.7)
   + r(8, 0, 15, K[3]) + r(8, 45, 60, K[3]) + r(56, 0, 15, K[3]) + r(56, 45, 60, K[3]) + r(32, 0, 60, K[3]) + h(60, 8, 56) + [15, 45].map(function (z) { return h(z, 2, 8) + h(z, 56, 62); }).join('') + r(2, 15, 45, K[3]) + r(62, 15, 45, K[3])
   + D.richiami(o, P) + f(1) + f(-1) + [1, 2, 3].map(function (i) { return po(q(P, i), C.tx); }).join('') + tx(q(P, 2), -8, -6, 'P₂', { a: 'end', b: 1 }) + tx(q(P, 1), -8, 10, 'P₁', { a: 'end', b: 1 }) + tx(q(P, 3), -7, -8, 'P₃', { a: 'end', b: 1 });
 });
}
/* matita dell'esempio: esagono di lato 20, cono r 20 con base a quota 30 e alto 50 */
function figMatita() {
 var u = 2.05, X = 112, Y = 190, a = 20 * Math.sqrt(3) / 2, z = function (d) { return 30 + 50 * (1 - d / 20); }, p = function (x, h) { return [X + x * u, Y - h * u]; }, q = function (x, y) { return [X + x * u, Y + 14 + (a + y) * u]; }, arco = function (x0, x1, f) { return T.via(function (t) { return p(t, z(f(t))); }, x0, x1, C.ok, 0, 3); }, lat = function (g) { return function (x) { var m = (Math.abs(x) - 10) / 10, y = a * (1 - m); return Math.hypot(x, y); }; }, zc = z(a);
 return T.svg(330, 290, 'Matita esagonale: di fronte tre archi di iperbole fra gli spigoli; in pianta il cerchio tangente ai lati dà i punti più alti.', li([10, Y], [214, Y], C.mu, 0, 1.4) + li(p(0, -4), p(0, 84), C.mu, 1, 1) + [-20, -10, 10, 20].map(function (x) { return li(p(x, 0), p(x, 30), K[2], 0, 2); }).join('') + li(p(-20, 0), p(20, 0), K[2], 0, 2) + li(p(-20, 30), p(0, 80), K[2], 0, 2) + li(p(20, 30), p(0, 80), K[2], 0, 2) + arco(-10, 10, function (x) { return Math.hypot(x, a); }) + arco(10, 20, lat()) + arco(-20, -10, lat())
  + li(p(-34, zc), p(34, zc), C.rv, 1, 1.5) + poli([[20, 0], [10, a], [-10, a], [-20, 0], [-10, -a], [10, -a]].map(function (v) { return q(v[0], v[1]); }), K[1], 2.2) + T.via(function (t) { return q(a * Math.cos(t), a * Math.sin(t)); }, 0, 2 * PI, C.rv, 0, 1.8) + po(q(0, 0), K[1], 2.6) + li(p(a, zc), q(a, 0), C.mu, 1, 1) + po(p(a, zc), C.rv) + po(q(a, 0), C.rv) + po(p(0, zc), C.ok) + tx(p(34, zc), 6, 4, 'quota più alta', { c: C.rv }) + tx(q(20, 0), 12, 4, 'raggio = apotema', { c: C.rv }) + tx(p(20, 12), 8, 4, 'prisma', { c: K[2] }) + tx(p(6, 68), 10, 4, 'cono', { c: K[2] }));
}
/* cilindro verticale R 20 e orizzontale r 12, assi incidenti */
function figCilindri() {
 var o = { w: 330, h: 290, ox: 166, oy: 154, u: 2.4, alt: 'Cilindro verticale e cilindro orizzontale più piccolo: cerchio grande in pianta, cerchio piccolo nella terza vista, curva da costruire di fronte.' }, cx = 34, cy = 29, w = Math.sqrt(108), P = [cx + Math.sqrt(400 - 108), cy + w, 36];
 return D.foglio(o, function (q, k) {
  var X = function (h) { return Math.sqrt(400 - 144 + h * h); }, r2 = function (a, b, c, d) { return li(k(a, b), k(c, d), K[2], 0, 1.8); }, r3 = function (a, b, c, d) { return li(k(a, b), k(c, d), K[3], 0, 1.8); };
  return r2(-54, 0, -54, 18) + r2(-54, 42, -54, 60) + r2(-14, 0, -14, 18) + r2(-14, 42, -14, 60) + r2(-54, 60, -14, 60) + [18, 42].map(function (z) { return r2(-66, z, -54, z) + r2(-14, z, -3, z); }).join('') + r2(-66, 18, -66, 42) + r2(-3, 18, -3, 42)
   + [1, -1].map(function (g) { return T.via(function (h) { return k(-cx + g * X(h), 30 + h); }, -12, 12, C.ok, 0, 3); }).join('')
   + T.via(function (t) { return k(-cx + 20 * Math.cos(t), -cy + 20 * Math.sin(t)); }, 0, 2 * PI, K[1], 0, 2) + [17, 41].map(function (y) { return li(k(-66, -y), k(-50, -y), K[1], 0, 1.8) + li(k(-18, -y), k(-3, -y), K[1], 0, 1.8); }).join('') + li(k(-66, -17), k(-66, -41), K[1], 0, 1.8) + li(k(-3, -17), k(-3, -41), K[1], 0, 1.8)
   + r3(9, 0, 9, 60) + r3(49, 0, 49, 60) + r3(9, 60, 49, 60) + T.via(function (t) { return k(cy + 12 * Math.cos(t), 30 + 12 * Math.sin(t)); }, 0, 2 * PI, C.ok, 0, 3)
   + D.richiami(o, P) + [1, 2, 3].map(function (i) { return po(q(P, i), C.tx); }).join('') + po(k(-50, 30), C.rv) + tx(q(P, 2), 7, -5, 'P₂', { b: 1 }) + tx(q(P, 1), 6, -6, 'P₁', { b: 1 }) + tx(q(P, 3), 6, -7, 'P₃', { b: 1 }) + tx(k(-50, 30), 7, 5, 'V₂', { c: C.rv, b: 1 });
 });
}
function figRapporti() {
 return [[0.4, 'd piccolo', 'La curva rientra appena.'], [0.8, 'd vicino a D', 'La curva rientra molto.'], [1, 'd = D', 'Con diametri uguali la curva diventa due segmenti incrociati.']].map(function (v) {
  var R = 42, r = R * v[0], c = [95, 76], h = function (a, b, d, e) { return li([c[0] + a, c[1] + b], [c[0] + d, c[1] + e], K[2], 0, 2); };
  return T.svg(190, 176, v[2], [-1, 1].map(function (g) { return h(g * R, -66, g * R, -r) + h(g * R, r, g * R, 66) + h(g * R, -r, g * 80, -r) + h(g * R, r, g * 80, r) + h(g * 80, -r, g * 80, r) + h(-R, g * 66, R, g * 66) + T.via(function (y) { return [c[0] + g * Math.sqrt(R * R - r * r + y * y), c[1] + y]; }, -r, r, C.ok, 0, 3); }).join('') + s(95, 166, v[1], { a: 'middle', b: 1 }));
 });
}

SITO.teoria('disegno', 'b3', D.V({
'd3': { filo: 'Rubinetti, raccordi, giunti: quasi ogni pezzo vero è fatto di solidi semplici che si attraversano. La linea dove si incontrano va disegnata, e non la puoi inventare. L’idea di tutto il blocco è una: tagliare i due solidi con lo stesso piano, o con la stessa sfera, e guardare dove le due sezioni si incrociano.' },

'd3-1': { domanda: 'Che linea resta dove due solidi si attraversano?', pezzi: [
 ['p', 'Infila una scatola lunga dentro un’altra, di traverso, e passa il pennarello lungo l’angolo dove si toccano. Quella riga appartiene a tutte e due le scatole insieme. È la <b>linea di intersezione</b>, e i solidi si dicono <b>compenetrati</b>. Un punto ci sta solo se sta su entrambe le superfici.'],
 ['p', 'Questa frase vale per tutto il blocco. Nei casi facili la usi per ragionare, in quelli difficili per controllare.'],
 ['h', 'Due solidi a facce piane'],
 ['p', 'Una faccia piana incontra un’altra faccia piana in un segmento. Quindi la linea è una <b>spezzata</b>, un segmento per ogni coppia di facce che si incontrano davvero. Dove cambia direzione? Quando si passa da una faccia alla successiva, cioè su uno spigolo.'],
 ['idea', 'I vertici della spezzata sono i punti in cui uno <b>spigolo</b> di un solido buca una <b>faccia</b> dell’altro. Trovati quelli, il resto è unire. Cercali per tutti e due i solidi: ognuno ha spigoli che possono bucare l’altro.'],
 ['h', 'Dove si leggono'],
 ['p', 'Nel caso delle slide un prisma è verticale e l’altro ha l’asse perpendicolare a π₂. Il primo in pianta è tutto sul suo contorno: le facce si vedono di taglio. Il secondo è tutto sul contorno nella vista di fronte. Perciò in quelle due viste la linea <b>è già disegnata</b>: si appoggia sui contorni. Resta la terza.'],
 ['fig', figPrismi(), 'Prisma verticale ruotato di 45° attraversato da un prisma a sezione triangolare. In terza vista le linee a tratti stanno sulle facce che da lì non si vedono.'],
 ['passi', 'Il procedimento', [['trova le viste di taglio', 'dove le facce di un solido sono linee'], ['segna gli spigoli del secondo', 'in pianta, dove incontrano il contorno del primo'], ['segna gli spigoli del primo', 'di fronte, dove incontrano il contorno del secondo'], ['porta tutto in terza', 'quota da P₂, profondità da P₁'], ['unisci nell’ordine', 'due punti si uniscono se stanno sulla stessa faccia di entrambi']]],
 ['p', 'L’ordine giusto lo leggi di fronte, percorrendo il contorno del triangolo. In terza vista percorrerai gli stessi punti nello stesso ordine.'],
 ['es', 'i vertici della spezzata (costruito)', 'Prisma verticale: in pianta un quadrato con le diagonali parallele agli assi e semidiagonale 20 mm. Prisma orizzontale: di fronte un triangolo con vertici A a 12 mm a sinistra dell’asse e quota 30, B ed E a 8 mm a destra e quote 44 e 16. Quanto stanno in avanti i punti rispetto all’asse?', [
  ['20 − 12 = 8', 'spigolo per A: sul lato del quadrato distanza laterale e profondità sommano 20'],
  ['20 − 8 = 12', 'spigoli per B e per E'],
  ['30 + 14 · 12/20 = 38,4', 'spigolo anteriore del prisma verticale: quota a cui incontra il lato AB'],
  ['30 − 14 · 12/20 = 21,6', 'lo stesso con il lato AE']],
  'Davanti la spezzata ha cinque vertici: A (8 mm), B ed E (12 mm), e due sullo spigolo anteriore (20 mm), a quota 38,4 e 21,6. Dietro ce n’è una uguale.'],
 ['p', 'Il terzo e il quarto conto sono quelli che tutti dimenticano. Lo spigolo verticale davanti entra nel prisma triangolare dal lato AB ed esce dal lato AE: senza quei due punti la spezzata taglierebbe dritto attraverso il materiale.'],
 ['h', 'Vista o nascosta'],
 ['p', 'Un tratto si vede solo se <b>tutte e due</b> le facce a cui appartiene sono rivolte verso di te. Ne basta una girata dall’altra parte e il tratto diventa a tratti. Il cambio avviene sempre su un punto del contorno.'],
 ['p', 'E dentro? Se i due solidi sono fusi in un pezzo solo, all’interno non c’è niente. Gli spigoli si interrompono sulla linea di intersezione: non proseguono nel materiale, nemmeno a tratti.'],
 ['err', 'Lasciare gli spigoli del primo solido interi sotto il secondo. Nel pezzo unico quello spigolo non esiste più. Finita la linea di intersezione, ripassa ogni spigolo e chiediti dove si ferma.'],
 ['ricorda', ['Un punto della linea sta su tutte e due le superfici.', 'Facce piane: spezzata.', 'Vertici: spigolo che buca faccia, per entrambi i solidi.', 'Nelle viste di taglio la linea è già disegnata.', 'Si vede solo se si vedono tutte e due le facce.']],
 ['prova', [['Quante linee separate trovi se un prisma attraversa l’altro da parte a parte?', 'Di solito due: una dove entra, una dove esce.'], ['E se un prisma taglia via solo un angolo dell’altro?', 'Può venirne una sola, chiusa.'], ['Due punti della spezzata stanno sulla stessa faccia del primo solido ma su facce diverse del secondo. Li unisci?', 'No: fra i due c’è uno spigolo del secondo, e lì serve un altro vertice.']]]
] },

'd3-2': { domanda: 'Che cosa cambia se uno dei due solidi è tondo?', pezzi: [
 ['p', 'Un tubo passa attraverso una trave quadrata. Le facce della trave sono piani, e un piano che taglia un cilindro l’hai già studiato: ellisse, cerchio o due rette. Non c’è niente di nuovo da imparare. Devi solo fare più sezioni, <b>una per faccia</b>, e tenere di ognuna il pezzo giusto.'],
 ['tab', ['La faccia è', 'Con il cilindro', 'Con il cono'], [['perpendicolare all’asse', 'cerchio', 'cerchio'], ['parallela all’asse', 'due generatrici', 'iperbole'], ['inclinata', 'ellisse', 'ellisse, parabola o iperbole']]],
 ['p', 'Per il cono, se il piano passa per il vertice hai i casi degeneri del blocco precedente.'],
 ['h', 'La linea è fatta di archi'],
 ['p', 'Ogni faccia della trave finisce ai suoi spigoli. Quindi anche la curva che porta con sé finisce lì, e passa il testimone alla curva della faccia vicina. Sullo spigolo le due curve si incontrano formando un <b>angolo</b>: è giusto che ci sia, non va smussato.'],
 ['fig', figPrismaCilindro(), 'Prisma ruotato di 45° attraversato da un cilindro. Di fronte e in pianta la linea è già sui contorni.'],
 ['p', 'Nella figura ogni faccia è inclinata di 45° rispetto all’asse del cilindro, quindi ogni arco è un pezzo di ellisse. Davanti lavorano due facce, dietro altre due. In terza vista gli archi davanti di destra e di sinistra si coprono: per questo ne vedi uno per lato.'],
 ['passi', 'Un punto qualsiasi', [['prendi P₂ sul cerchio', 'di fronte il cilindro è di taglio'], ['scendi in pianta', 'P₁ sta sul lato del quadrato'], ['vai in terza', 'quota da P₂, profondità da P₁'], ['ripeti', '8 o 12 punti sul cerchio, più quelli sugli spigoli']]],
 ['es', 'tre punti che danno la forma (costruito)', 'Prisma con semidiagonale 24 mm. Cilindro di raggio 15 mm con asse perpendicolare a π₂, che incontra l’asse del prisma a quota 30 mm. Profondità davanti all’asse del prisma.', [
  ['24 − 0 = 24', 'punto più alto del cerchio: sta sullo spigolo anteriore, a quota 45'],
  ['24 − 15 = 9', 'punto più a sinistra, a quota 30: qui la curva si avvicina di più all’asse'],
  ['√(15² − 9²) = 12', 'a quota 39, cioè 9 mm sopra il centro: distanza laterale'],
  ['24 − 12 = 12', 'profondità dello stesso punto']],
  'In terza vista la curva parte dal contorno del prisma a quota 45, passa a 12 mm dall’asse a quota 39 e arriva a 9 mm a quota 30. Sotto è simmetrica.'],
 ['p', 'Quanto è grande l’ellisse vera? Il semiasse minore è il raggio, 15 mm. Il maggiore è 15/cos 45°, cioè 21,2 mm. Ne usi solo metà per faccia, fino allo spigolo.'],
 ['idea', 'Scegli sempre la vista di partenza in cui <b>uno</b> dei solidi è di taglio, e l’appoggio nella vista in cui è di taglio <b>l’altro</b>. Se hai entrambe, ogni punto costa due linee di richiamo e nessuna costruzione ausiliaria.'],
 ['h', 'I punti che contano'],
 ['p', 'Prima i punti sugli spigoli della trave, perché lì la curva cambia faccia. Poi quelli sulle generatrici di contorno del cilindro: più alto, più basso, più a destra, più a sinistra. Con questi hai i punti estremi e gli angoli. In mezzo ne bastano due o tre.'],
 ['int', 'Se il cilindro è più largo della trave succede il contrario: è la trave a entrare nel cilindro. Di fronte il cerchio esce dal contorno del prisma, e la linea si appoggia agli spigoli laterali.'],
 ['err', 'Disegnare in terza vista un’ellisse intera perché «la sezione è un’ellisse». È un’ellisse la curva sul piano infinito. Sulla faccia ne resta un arco, e l’arco davanti è separato da quello dietro.'],
 ['ricorda', ['Una sezione piana per ogni faccia.', 'La linea è fatta di archi che si uniscono sugli spigoli.', 'Sullo spigolo l’angolo resta vivo.', 'Punti: spigoli del prisma e contorni del tondo.', 'Due viste di taglio danno la terza.']],
 ['prova', [['Un prisma quadrato dritto, con le facce parallele e perpendicolari all’asse di un cilindro orizzontale, viene attraversato. Che curve trovi?', 'Cerchi sulle facce perpendicolari all’asse; nessuna curva su quelle parallele, se il cilindro è più stretto.'], ['Perché in terza vista la curva tocca il contorno del prisma?', 'Il punto più alto e il più basso stanno sullo spigolo anteriore, che lì è il contorno.'], ['Dove può comparire una parabola?', 'Se il solido tondo è un cono e una faccia è parallela a una sua generatrice.']]]
] },

'd3-3': { domanda: 'Perché la punta di una matita temperata finisce a onde?', pezzi: [
 ['p', 'Prendi una matita esagonale appena temperata e guarda il bordo fra il legno e la vernice. Fa una serie di archetti: alti a metà di ogni faccia, bassi sugli spigoli. Il temperino ha tagliato un <b>cono</b>, la matita è un <b>prisma</b>. Quegli archetti sono la loro intersezione.'],
 ['h', 'Che curva è'],
 ['p', 'Ogni faccia della matita è un piano parallelo all’asse del cono, e non passa per il vertice. Sai già cosa dà: un ramo di <b>iperbole</b>. Sei facce, sei archi uguali.'],
 ['p', 'Perché alti in mezzo? Il cono si restringe salendo. Il centro della faccia è il suo punto più vicino all’asse: lì il cono è abbastanza stretto solo più in alto. Lo spigolo è il punto più lontano dall’asse, e il cono lo raggiunge più in basso.'],
 ['fig', figMatita(), 'La matita dell’esempio. Il cerchio tangente ai lati dell’esagono dà la quota dei punti più alti.'],
 ['h', 'Trovare i punti'],
 ['p', 'In pianta il prisma è di taglio: la linea di intersezione è l’esagono stesso. Conosci P₁ e ti manca la quota. Va bene uno qualsiasi dei due metodi delle sezioni del cono.'],
 ['passi', 'Con i piani orizzontali', [['scegli P₁ su un lato', 'è già un punto della linea'], ['cerchio per P₁', 'centro nell’asse: è il cono tagliato a una certa quota'], ['porta il raggio di fronte', 'sul contorno del cono: quella è la quota'], ['incrocia', 'orizzontale a quella quota e verticale da P₁']]],
 ['p', 'Con le generatrici: unisci P₁ con V₁, prolunga fino alla base del cono, porta la generatrice di fronte e incrociala con la verticale da P₁. Le slide mostrano tutti e due.'],
 ['h', 'Il punto più alto'],
 ['p', 'È quello che si sbaglia, perché a occhio finisce sempre troppo in alto o troppo in basso. Va costruito. Il cerchio più piccolo che tocca ancora la faccia è quello <b>tangente al lato</b> dell’esagono. Il suo raggio è l’apotema.'],
 ['f', 'z = z₀ + h · (1 − ρ/r)', [['z', 'quota del punto'], ['z₀', 'quota della base del cono'], ['h', 'altezza del cono'], ['r', 'raggio di base del cono'], ['ρ', 'distanza del punto dall’asse, letta in pianta'], ['vale per', 'cono retto con l’asse uguale a quello del prisma']]],
 ['es', 'una matita (costruito)', 'Esagono di lato 20 mm. Cono coassiale di raggio 20 mm con la base a quota 30 mm e altezza 50 mm.', [
  ['20 · 0,866 = 17,3', 'apotema: distanza dall’asse del centro della faccia'],
  ['30 + 50 · (1 − 17,3/20) = 36,8', 'quota del punto più alto; con più decimali 36,7'],
  ['√(17,3² + 5²) = 18', 'punto a 5 mm dalla metà della faccia'],
  ['30 + 50 · (1 − 18/20) = 35', 'la sua quota'],
  ['30 + 50 · (1 − 20/20) = 30', 'spigolo: è sul cerchio di base']],
  'La curva parte da quota 30 sullo spigolo e arriva a circa 36,7 a metà faccia.'],
 ['p', 'Di fronte vedi tre facce. Quella centrale è parallela a π₂, quindi la sua iperbole è in vera grandezza. Le due laterali sono di sbieco e i loro archi appaiono stretti, ma le quote sono <b>le stesse</b>: tutti e tre gli archi arrivano alla stessa altezza.'],
 ['h', 'Dado e vite'],
 ['p', 'Un dado è un prisma esagonale corto con gli spigoli smussati. Lo smusso è un cono coassiale, molto più piatto di quello della matita: per questo gli archi sulle facce sono bassi e larghi. La testa della vite è uguale. La costruzione non cambia, cambia solo l’angolo del cono.'],
 ['p', 'Nella pratica quegli archi si disegnano spesso in modo approssimato, con archi di cerchio. Va bene perché si sa che cosa rappresentano. Saperli costruire serve all’esame e a capire il disegno.'],
 ['idea', 'Nel dado il cono è rivolto dalla parte opposta rispetto a dove lo cerchi: il materiale tolto sta agli spigoli. Quindi gli archi hanno la gobba verso la faccia smussata, e gli spigoli verticali finiscono prima.'],
 ['err', 'Smussare l’incontro fra due archi. Sullo spigolo della matita le due iperboli formano una <b>cuspide</b> verso il basso. La curva è liscia solo dentro ogni faccia.'],
 ['ricorda', ['Faccia parallela all’asse: iperbole.', 'In pianta la linea è l’esagono.', 'Punti bassi sugli spigoli, alti a metà faccia.', 'Punto più alto: cerchio tangente, raggio apotema.', 'Archi alla stessa quota in tutte le facce.']],
 ['prova', [['Se il cono è più appuntito, le onde sono più alte o più basse?', 'Più alte: a parità di raggi il dislivello cresce con l’altezza del cono.'], ['Una matita tonda ha le onde?', 'No: cono e cilindro coassiali si incontrano in un cerchio.'], ['Quante facce dell’esagono vedi da sinistra, se di fronte ne vedi tre?', 'Due, uguali e larghe quanto l’apotema.']]]
] },

'd3-4': { domanda: 'Che forma ha la curva dove due tubi si incontrano?', pezzi: [
 ['p', 'Guarda un raccordo a T dell’irrigazione. Dove il tubo piccolo entra nel grande c’è una linea che si incurva. È strana: non sta su nessun piano. Se provassi ad appoggiarla sul tavolo traballerebbe. Le slide lo dicono così: fra solidi di rivoluzione le intersezioni in generale <b>non sono curve piane</b>. Per questo non hanno un nome comodo e vanno fatte per punti.'],
 ['h', 'Costruirla'],
 ['p', 'Metti il cilindro grande in verticale e il piccolo in orizzontale, parallelo alla linea di terra, con gli assi che si incontrano. In pianta il grande è un cerchio, e la linea ci sta sopra. In terza vista il piccolo è un cerchio, e la linea ci sta sopra. Manca la vista di fronte.'],
 ['fig', figCilindri(), 'La curva di fronte si ricava dalle altre due viste. V₂ è il suo punto più vicino all’asse.'],
 ['passi', 'Un punto', [['P₃ sul cerchio piccolo', 'ti dà quota e profondità'], ['porta la profondità in pianta', 'P₁ sta sul cerchio grande'], ['sali e incrocia', 'verticale da P₁, orizzontale da P₃'], ['ripeti', 'per simmetria ogni punto ne vale quattro']]],
 ['h', 'Quanto rientra'],
 ['p', 'Il punto chiave è quello sull’asse del cilindro piccolo. Lì la profondità è massima, vale r, e quindi il cerchio grande è già «girato» verso l’interno.'],
 ['f', 'x = √(R² − r² + e²)', [['x', 'distanza del punto dall’asse del cilindro grande, di fronte'], ['R', 'raggio del cilindro grande'], ['r', 'raggio del cilindro piccolo'], ['e', 'altezza del punto rispetto all’asse del piccolo, da 0 a r'], ['vale per', 'assi perpendicolari e incidenti']]],
 ['p', 'Con e = r viene x = R: la curva parte dal contorno. Con e = 0 viene il minimo, √(R² − r²).'],
 ['es', 'due tubi (costruito)', 'Cilindro verticale ⌀80 mm, orizzontale ⌀48 mm, assi incidenti e perpendicolari.', [
  ['√(40² − 24²) = 32', 'distanza dall’asse del punto più interno'],
  ['40 − 32 = 8', 'rientro rispetto al contorno'],
  ['√(24² − 12²) = 20,8', 'profondità del punto 12 mm sopra l’asse del piccolo'],
  ['√(40² − 20,8²) = 34,2', 'la sua distanza dall’asse del grande']],
  'La curva parte a 40 mm dall’asse, passa a 34,2 e arriva a 32 mm.'],
 ['p', 'Guarda le differenze. Nella prima metà dell’altezza la curva rientra di 5,8 mm, nella seconda di 2,2. Quindi si stacca in fretta dal contorno e in mezzo è quasi verticale: una curva morbida, non un angolo.'],
 ['h', 'Verso dove piega'],
 ['p', 'Sempre verso l’asse del cilindro <b>più grande</b>. È il piccolo a entrare nel grande, e la curva si infossa in quello che riceve. Se i diametri si avvicinano si infossa di più.'],
 ['fig', figRapporti(), 'Lo stesso cilindro verticale con tubi orizzontali sempre più grandi.'],
 ['p', 'Con diametri <b>uguali</b> la curva arriva all’asse e si spezza: diventano due ellissi, su due piani a 45°. Di fronte quei piani sono di taglio, e le ellissi appaiono come due segmenti incrociati. È il caso del raccordo fra tubi uguali, ed è l’unico in cui puoi usare la riga.'],
 ['tab', ['Diametri', 'Di fronte'], [['d minore di D', 'due curve, piegate verso l’asse verticale'], ['d = D', 'due segmenti incrociati'], ['d maggiore di D', 'due curve, piegate verso l’asse orizzontale']]],
 ['h', 'Assi che non si incontrano'],
 ['p', 'Se il tubo piccolo è spostato in avanti, davanti e dietro non sono più simmetrici. Di fronte la curva davanti e quella dietro non si coprono: ne vedi una piena e una a tratti. La costruzione per punti è la stessa, ma ogni punto ne dà due soli.'],
 ['idea', 'Prima di costruire, segna i punti sui <b>contorni</b> di entrambi i cilindri. Lì la curva è tangente al contorno o lo tocca, e lì può passare da vista a nascosta. Il resto è raccordo.'],
 ['err', 'Far piegare la curva dalla parte sbagliata, verso l’asse del piccolo. Controllo in due secondi: il punto più interno deve stare dentro il contorno del cilindro grande.'],
 ['ricorda', ['In generale non è una curva piana.', 'Piega verso l’asse del cilindro maggiore.', 'Punto più interno: √(R² − r²).', 'Diametri uguali: due ellissi, viste come segmenti.', 'Prima i contorni, poi i punti intermedi.']],
 ['prova', [['Se r è piccolissimo rispetto a R, quanto rientra la curva?', 'Quasi niente: sembra un segmento sul contorno.'], ['Con diametri uguali, com’è la linea in pianta?', 'Il cerchio del cilindro verticale, come sempre.'], ['Cambia qualcosa se il tubo piccolo entra da un lato solo?', 'La curva da quel lato è la stessa; dall’altro non c’è.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
