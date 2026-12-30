/* Teoria del Blocco 2 di Disegno, parte 1 · solidi, poliedri tagliati, cilindro, curve del cono. Fonte: slide 1 (DTI_MEC_1), p. 39-46; slide 2 (DTI_MEC_2), p. 3-22; Esercitazione 2.
   Le figure sono calcolate dalle coordinate con materie/disegno/core/pagine.js. Gli esempi "(costruito)" non vengono dalle slide. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL, PI = Math.PI, li = D.li, tx = D.tx, po = D.po;
var CUBO = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], PIR = [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]];

function figSolidi() {
 var c = [28, 26], r = 16, h = 46, f = function (alt, tit, d) { return D.foglio({ w: 190, h: 196, ox: 88, oy: 86, u: 1.55, alt: alt, senza: 1, giu: 26 }, function (q, k) { return d(q, k) + s(95, 190, tit, { a: 'middle', b: 1 }); }); }, giro = function (q) { return T.via(function (a) { return q([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), 0], 1); }, 0, 2 * PI, K[1], 0, 2.4); }, poli = function (q, i, P) { return P.map(function (p, j) { return li(q(p, i), q(P[(j + 1) % P.length], i), K[i], 0, 2.4); }).join(''); }, assi = function (q) { return li(q([c[0], 0, -4], 2), q([c[0], 0, h + 4], 2), C.mu, 1, 1) + li(q([0, c[1], -4], 3), q([0, c[1], h + 4], 3), C.mu, 1, 1); };
 var V = [[c[0] - r, c[1] - r, 0], [c[0] + r, c[1] - r, 0], [c[0] + r, c[1] + r, 0], [c[0] - r, c[1] + r, 0], [c[0], c[1], h]], x0 = c[0] - r, x1 = c[0] + r, y0 = c[1] - r, y1 = c[1] + r;
 return [f('Piramide a base quadrata: quadrato con le diagonali in pianta, triangoli uguali nelle altre viste.', 'piramide', function (q) { return assi(q) + D.solido(q, 1, V, PIR, K[1]) + D.solido(q, 2, V, PIR, K[2]) + D.solido(q, 3, V, PIR, K[3]); }),
  f('Cilindro: cerchio in pianta, rettangoli uguali nelle altre viste.', 'cilindro', function (q) { return assi(q) + giro(q) + poli(q, 2, [[x0, 0, 0], [x1, 0, 0], [x1, 0, h], [x0, 0, h]]) + poli(q, 3, [[0, y0, 0], [0, y1, 0], [0, y1, h], [0, y0, h]]); }),
  f('Cono: cerchio in pianta, triangoli uguali nelle altre viste.', 'cono', function (q) { return assi(q) + giro(q) + po(q([c[0], c[1], 0], 1), K[1], 2.6) + poli(q, 2, [[x0, 0, 0], [x1, 0, 0], [c[0], 0, h]]) + poli(q, 3, [[0, y0, 0], [0, y1, 0], [0, c[1], h]]); })];
}
function figInclina() {
 var a = 25 * PI / 180, b = 40 * PI / 180, V = []; [0, 30].forEach(function (z) { [[0, 0], [16, 0], [16, 16], [0, 16]].forEach(function (p) { V.push([p[0], p[1], z]); }); });
 var V2 = V.map(function (p) { return [p[0] * Math.cos(a) - p[2] * Math.sin(a) + 30 * Math.sin(a), p[1], p[0] * Math.sin(a) + p[2] * Math.cos(a)]; }), V3 = V2.map(function (p) { return [p[0] * Math.cos(b) - p[1] * Math.sin(b), p[0] * Math.sin(b) + p[1] * Math.cos(b), p[2]]; }), u = 2.3, y0 = 104;
 return T.svg(330, 218, 'Prisma in tre posizioni: dritto, con la base inclinata, poi girato anche in pianta. Sopra le viste di fronte, sotto le piante.', li([6, y0], [324, y0], C.mu, 0, 1.6) + [V, V2, V3].map(function (W, n) {
  var xs = W.map(function (p) { return p[0]; }), m = (Math.min.apply(0, xs) + Math.max.apply(0, xs)) / 2, q = function (P, i) { return [58 + 107 * n - (P[0] - m) * u, i === 2 ? y0 - P[2] * u : y0 + 12 + P[1] * u]; };
  return D.solido(q, 2, W, CUBO, K[2]) + D.solido(q, 1, W, CUBO, K[1]) + s(58 + 107 * n, 212, ['1', '2', '3'][n], { a: 'middle', b: 1 });
 }).join(''));
}
/* piramide dell'esempio: base 40, altezza 60, asse in (30; 28); traccia dal punto a quota 15 sugli spigoli di sinistra a quota 30 su quelli di destra */
function figPiramide() {
 var c = [30, 28], V = [[10, 8, 0], [50, 8, 0], [50, 48, 0], [10, 48, 0], [30, 28, 60]], S = [[45, 13, 15], [45, 43, 15], [20, 38, 30], [20, 18, 30]], o = { w: 330, h: 300, ox: 172, oy: 156, u: 2.35, alt: 'Piramide tagliata da un piano inclinato: segmento di fronte, trapezio in pianta e nella terza vista.' };
 return [D.foglio(o, function (q, k) { var t = function (x) { return k(-x, 15 + (45 - x) * 0.6); }; return [1, 2, 3].map(function (i) { return D.solido(q, i, V, PIR, K[i], 1.6); }).join('') + S.map(function (P, i) { return i === 1 || i === 2 ? D.richiami(o, P) : ''; }).join('') + li(t(66), t(4), C.ok, 1, 1.4) + D.area(S.map(function (P) { return q(P, 1); }), C.ok, 0.25) + D.area(S.map(function (P) { return q(P, 3); }), C.ok, 0.25) + li(q(S[0], 2), q(S[2], 2), C.ok, 0, 3.6) + [0, 1, 2, 3].map(function (i) { return po(q(S[i], 1), C.ok, 3) + po(q(S[i], 2), C.ok, 3) + po(q(S[i], 3), C.ok, 3); }).join('') + tx(t(66), 2, -8, 't₂', { a: 'middle', c: C.ok, b: 1 }); }),
 T.svg(190, 150, 'La sezione vera: trapezio isoscele con basi 30 e 20 e altezza 29,2.', D.area([[50, 118], [140, 118], [125, 30.5], [65, 30.5]], C.ok, 0.22) + li([95, 118], [95, 30.5], C.mu, 1, 1.2) + s(95, 138, '30', { a: 'middle', c: C.tx }) + s(95, 22, '20', { a: 'middle', c: C.tx }) + s(101, 80, '29,2', { c: C.tx }))];
}
function figCilindro() {
 var c = [34, 30], r = 20, al = 35 * PI / 180, m = Math.tan(al), P = function (a) { return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), 32 - r * Math.cos(a) * m]; }, o = { w: 330, h: 284, ox: 174, oy: 156, u: 2.35, alt: 'Cilindro tagliato da un piano inclinato: segmento di fronte, cerchio in pianta, ellisse nella terza vista.' };
 return [D.foglio(o, function (q, k) { var R = function (i, a, b) { return [[a, 0], [b, 0], [b, 60], [a, 60]].map(function (p) { return i === 2 ? k(-p[0], p[1]) : k(p[0], p[1]); }); }, giro = function (i, col, w) { return T.via(function (a) { return q(P(a), i); }, 0, 2 * PI, col, 0, w); }, t = function (x) { return k(-x, 32 - (x - c[0]) * m); }, U = P(2 * PI / 3), B = P(0), A = P(PI);
  return D.area(R(2, 14, 54), K[2], 0) + D.area(R(3, 10, 50), K[3], 0) + D.richiami(o, U) + li(t(66), t(6), C.ok, 1, 1.4) + li(q(A, 2), q(B, 2), C.ok, 0, 3.6) + giro(1, C.ok, 3) + giro(3, C.ok, 3) + [A, B, U].map(function (p) { return po(q(p, 1), C.ok) + po(q(p, 2), C.ok) + po(q(p, 3), C.ok); }).join('') + tx(q(A, 2), 6, -8, 'A₂', { b: 1 }) + tx(q(B, 2), -6, 16, 'B₂', { a: 'end', b: 1 }) + tx(q(U, 1), 7, 10, 'P₁', { b: 1 }) + tx(q(U, 2), -4, -8, 'P₂', { a: 'end', b: 1 }) + tx(q(U, 3), 7, -5, 'P₃', { b: 1 }); }),
 T.svg(190, 150, 'La sezione vera: ellisse con asse minore 40 e asse maggiore 48,8.', T.via(function (a) { return [95 + 61 * Math.cos(a), 72 + 50 * Math.sin(a)]; }, 0, 2 * PI, C.ok, 0, 3) + li([34, 72], [156, 72], C.mu, 1, 1.2) + li([95, 22], [95, 122], C.mu, 1, 1.2) + s(114, 66, '48,8', { c: C.tx }) + s(90, 108, '40', { a: 'end', c: C.tx }) + s(95, 142, 'vera grandezza', { a: 'middle', b: 1 }))];
}
/* cono r 20, h 50; u = distanza dall'asse verso sinistra; traccia per (u0, z0) con direzione d = (du, dz) */
function figConiche() {
 var k = 1.72, X = 95, Y = 100, r = 20, h = 50;
 var f = function (alt, tit, col, u0, z0, du, dz, s0, s1, a, b) {
  var p = function (u, z) { return [X - u * k, Y - z * k]; }, q = function (t) { return [u0 + t * du, z0 + t * dz]; }, w = function (t) { var c = q(t), R = r * (1 - c[1] / h); return Math.sqrt(Math.max(0, R * R - c[0] * c[0])); }, m = (s0 + s1) / 2, l = (s1 - s0) / 2, base = s0 === 0 && z0 === 0, y0 = 208 - (base ? 0 : (84 - 2 * l * k) / 2), c = function (g) { return T.via(function (e) { var t = base ? s1 * (1 - Math.pow(1 - e, 2)) : m - l * Math.cos(PI * e); return [X + g * w(t) * k, y0 - (t - s0) * k]; }, 0, 1, col, 0, 3); }, A = q(s0), B = q(s1), E = q(s0 - a), G = q(s1 + b);
  return T.svg(190, 240, alt, D.area([p(r, 0), p(-r, 0), p(0, h)], C.mu, 0.1) + li(p(0, -3), p(0, h + 4), C.mu, 1, 1) + li(p(E[0], E[1]), p(G[0], G[1]), col, 1, 1.4) + li(p(A[0], A[1]), p(B[0], B[1]), col, 0, 3.4) + c(1) + c(-1) + (base ? li([X - w(0) * k, y0], [X + w(0) * k, y0], col, 0, 2) : '') + s(95, 232, tit, { a: 'middle', b: 1 }));
 };
 var b = 50 * PI / 180, S = Math.sin(b), Q = Math.cos(b), lo = -(20 - 0.4 * 22) / (S - 0.4 * Q), hi = (20 - 0.4 * 22) / (S + 0.4 * Q), n = Math.hypot(1, 2.5);
 return [f('Il piano taglia tutte le generatrici: sezione ellittica.', 'ellisse', C.p, 0, 22, -S, Q, lo, hi, 8, 12), f('Il piano è parallelo a una generatrice: parabola.', 'parabola', C.s, 6, 0, -1 / n, 2.5 / n, 0, 13 * n, 4, 12), f('Il piano è parallelo all’asse: ramo di iperbole.', 'iperbole', C.d, 7, 0, 0, 1, 0, 32.5, 4, 14)];
}

SITO.teoria('disegno', 'b2', D.V({
'd1b': { filo: 'Un solido è un insieme di punti, segmenti e facce: cose che sai già proiettare. La novità è l’ordine con cui lavorare. Prima la vista facile, quella dove una figura è vera. Poi le altre, ricavate con i richiami.' },

'd1b-1': { domanda: 'Da quale vista conviene cominciare a disegnare un solido?', pezzi: [
 ['p', 'Prendi un barattolo e mettilo sul tavolo. Dall’alto vedi un cerchio. Di fronte e di lato vedi un rettangolo. Se cominci dal rettangolo non sai ancora se è un barattolo o una scatola; se cominci dal cerchio hai già deciso quasi tutto. La regola è questa: si parte dalla vista in cui la <b>base è vera</b>.'],
 ['p', 'Con la base appoggiata su π₁, quella vista è la pianta. Poi servono solo le altezze.'],
 ['passi', 'Il procedimento', [['la base in pianta', 'è parallela a π₁, quindi è in vera grandezza'], ['verticali verso l’alto', 'portano le x nella vista di fronte'], ['altezza di fronte', 'la base sta sulla linea di terra, la parte alta alla sua quota'], ['terza vista', 'quote dalla seconda, profondità y dalla prima con l’arco'], ['visto o nascosto', 'per ogni spigolo, vista per vista']]],
 ['fig', figSolidi(), 'Tre solidi con la base sul piano orizzontale. Le linee a tratti sono gli assi.'],
 ['tab', ['Solido', 'Pianta', 'Altre due viste'], [['cubo', 'quadrato', 'quadrati'], ['piramide quadrata', 'quadrato con le diagonali', 'triangoli isosceli'], ['cilindro', 'cerchio', 'rettangoli'], ['cono', 'cerchio con il centro', 'triangoli isosceli'], ['prisma pentagonale', 'pentagono', 'rettangoli divisi da spigoli']]],
 ['p', 'La tabella vale per solidi retti e con i lati della base ben disposti, come nelle slide. Se giri la piramide attorno al suo asse, la pianta gira e i triangoli cambiano larghezza.'],
 ['h', 'Spigoli e generatrici di contorno'],
 ['p', 'Nella piramide i lati del triangolo sono spigoli, cose che puoi toccare. Nel cilindro e nel cono no: la superficie è liscia e non c’è nessuno spigolo laterale. Quello che disegni è il <b>contorno apparente</b>, cioè le generatrici dove la superficie smette di essere rivolta verso di te.'],
 ['p', 'Il contorno dipende da dove guardi. Di fronte usi la generatrice più a sinistra e quella più a destra. Dalla terza vista usi quella più avanti e quella più indietro. Sono quattro generatrici diverse, e ti serviranno tutte quando taglierai il solido.'],
 ['idea', 'Per ogni punto importante chiediti il nome nelle tre viste. Il vertice del cono è in cima ai due triangoli e nel <b>centro</b> del cerchio. La generatrice più avanti, di fronte, sta sull’asse. Se sai seguire un punto, sai disegnare tutto il solido.'],
 ['h', 'Attenzione alle lunghezze'],
 ['p', 'Il lato inclinato del triangolo che vedi di fronte sembra lo spigolo della piramide. Non lo è: lo spigolo corre anche verso il fondo, quindi lì lo vedi accorciato.'],
 ['f', 'a = √(h² + (l/2)²)', [['a', 'apotema: altezza di una faccia laterale'], ['h', 'altezza della piramide'], ['l', 'lato della base quadrata'], ['vale per', 'piramide retta, con due lati della base paralleli alla linea di terra']]],
 ['es', 'spigolo o apotema? (costruito)', 'Piramide retta a base quadrata, lato 30 mm e altezza 36 mm, con un lato parallelo alla linea di terra.', [
  ['√(15² + 36²) = 39', 'lato inclinato del triangolo di fronte: è l’apotema'],
  ['√(15² + 15²) = 21,2', 'mezza diagonale: è lo spigolo visto in pianta'],
  ['√(15² + 15² + 36²) = 41,8', 'spigolo vero: pianta e altezza sono i cateti']],
  'Di fronte misuri 39 mm, ma lo spigolo è lungo 41,8 mm.'],
 ['p', 'Nel cono retto questo problema non c’è: la generatrice di contorno è parallela al quadro, e quindi il lato del triangolo è la generatrice in vera grandezza.'],
 ['err', 'Dimenticare gli assi, oppure disegnarli come linee continue. Ogni solido di rotazione vuole il suo asse in tutte le viste: a tratto e punto nelle viste rettangolari o triangolari, e due assi incrociati sul cerchio.'],
 ['ricorda', ['Si parte dalla vista con la base vera.', 'Quote dalla seconda, profondità dalla prima.', 'Cilindro e cono: generatrici di contorno, non spigoli.', 'Il contorno di fronte non è quello di fianco.', 'Il lato del triangolo della piramide è l’apotema.']],
 ['prova', [['Le tre viste di un solido sono un cerchio e due rettangoli uguali. Che cos’è?', 'Un cilindro retto, con l’asse perpendicolare al piano dove vedi il cerchio.'], ['Dov’è, di fronte, la generatrice più lontana da te?', 'Sull’asse, coperta da quella più vicina.'], ['Perché in pianta la piramide mostra le diagonali e il cono no?', 'Le diagonali sono spigoli veri; il cono non ne ha.']]]
] },

'd1b-2': { domanda: 'Come si disegna un solido storto senza perdersi?', pezzi: [
 ['p', 'Un cubo appoggiato su uno spigolo e girato di traverso ha facce tutte deformate, in tutte le viste. Costruirlo da zero è un incubo. Il trucco è non farlo mai: parti dal cubo dritto e lo muovi <b>un giro alla volta</b>. A ogni giro una vista resta identica, e la copi.'],
 ['h', 'Il principio'],
 ['p', 'Tieni una moneta di piatto contro la parete e falla rotolare lungo il pavimento. Il disegno sulla moneta gira ma non si deforma, e la distanza dalla parete resta uguale. È sempre così: se un corpo ruota attorno a un asse perpendicolare a un quadro, su quel quadro la proiezione ruota rigida, e le distanze da quel quadro non cambiano.'],
 ['tab', ['Asse di rotazione', 'Vista che gira intera', 'Misura che resta'], [['perpendicolare a π₂', 'seconda', 'la profondità y'], ['perpendicolare a π₁', 'prima', 'la quota z']]],
 ['h', 'Le tre posizioni'],
 ['fig', figInclina(), 'Un prisma a base quadrata. Sopra le viste di fronte, sotto le piante; a tratti gli spigoli nascosti.'],
 ['passi', 'Dalla prima alla terza', [['posizione 1: base su π₁', 'pianta vera, fronte immediata'], ['posizione 2: giri la fronte', 'la ridisegni uguale, inclinata dell’angolo dato'], ['pianta della 2', 'x dalle verticali della nuova fronte, y dalle orizzontali della vecchia pianta'], ['posizione 3: giri la pianta', 'la ridisegni uguale, ruotata dell’angolo dato'], ['fronte della 3', 'x dalle verticali della nuova pianta, quote dalle orizzontali della fronte 2']]],
 ['p', 'Nella posizione 2 gli spigoli laterali sono inclinati ma ancora paralleli a π₂, quindi di fronte si misurano veri. Nella 3 sono obliqui a tutti i piani e non li misuri più da nessuna parte. Per questo la 3 si fa per ultima e non si misura: si costruisce.'],
 ['idea', 'Dai un numero a ogni vertice nella posizione 1 e tienilo fino alla fine. Il vertice 5 della pianta nuova sta sulla verticale del 5 di fronte e sull’orizzontale del 5 della pianta vecchia. Diventa un gioco di incroci, e sbagliare è difficile.'],
 ['h', 'Quanto ingombra'],
 ['p', 'Nella posizione 2 la vista di fronte è un rettangolo girato. Larghezza e altezza dell’ingombro si trovano proiettando i due lati.'],
 ['f', 'H = b · sen α + h · cos α', [['H', 'quota del punto più alto'], ['b', 'lato di base visto di fronte'], ['h', 'altezza del prisma'], ['α', 'angolo fra la base e π₁'], ['vale per', 'α fra 0 e 90°, con uno spigolo di base appoggiato su π₁ e perpendicolare a π₂']]],
 ['es', 'prisma inclinato (costruito)', 'Prisma con base quadrata di lato 20 mm e altezza 40 mm, base inclinata di 25°. sen 25° = 0,423 e cos 25° = 0,906.', [
  ['20 · 0,423 = 8,5', 'quota guadagnata salendo lungo la base'],
  ['40 · 0,906 = 36,2', 'quota guadagnata lungo lo spigolo laterale'],
  ['8,5 + 36,2 = 44,7', 'altezza dell’ingombro'],
  ['20 · 0,906 = 18,1', 'larghezza dovuta alla base'],
  ['40 · 0,423 = 16,9', 'larghezza dovuta agli spigoli laterali'],
  ['18,1 + 16,9 = 35', 'larghezza dell’ingombro']],
  'Di fronte il prisma sta in un rettangolo largo 35 mm e alto 44,7 mm.'],
 ['p', 'Con α = 0 la formula dà H = h, con α = 90° dà H = b: il prisma è sdraiato. Torna.'],
 ['h', 'Quali spigoli si vedono'],
 ['p', 'Il contorno esterno si vede sempre. Per l’interno guarda gli incroci: dove due spigoli si incrociano sul foglio senza toccarsi nello spazio, uno sta davanti all’altro. In pianta vince quello con la quota più alta, e la quota la leggi di fronte. Di fronte vince quello con la y più grande, e la y la leggi in pianta.'],
 ['p', 'Per un solido senza rientranze c’è un controllo in più. Un vertice interno al contorno o è tutto visto o è tutto nascosto: gli spigoli che ci arrivano hanno lo stesso tipo di linea.'],
 ['int', 'La piramide e il prisma esagonale delle slide seguono lo stesso schema. Per la piramide non dimenticare il vertice V: è un punto come gli altri, con il suo incrocio.'],
 ['err', 'Fare due rotazioni insieme, o ricavare la pianta della posizione 3 da quella della 1. La posizione 3 nasce dalla <b>2</b>: pianta copiata e girata, quote prese dalla fronte 2.'],
 ['ricorda', ['Una rotazione alla volta.', 'Asse perpendicolare al quadro: la vista gira rigida.', 'Posizione 2: gira la fronte, restano le y.', 'Posizione 3: gira la pianta, restano le z.', 'Vertici numerati dall’inizio alla fine.']],
 ['prova', [['Nella posizione 2 una faccia laterale si vede ancora vera. Dove?', 'Di fronte: è la faccia parallela a π₂.'], ['Passando dalla 2 alla 3 cambia l’altezza dell’ingombro?', 'No: la rotazione attorno a una verticale non cambia le quote.'], ['Un vertice cade dentro il contorno e lì si incontrano una linea continua e due a tratti. Va bene?', 'No, se il solido è senza rientranze: devono essere tutte dello stesso tipo.']]]
] },

'd2': { filo: 'Tagliare un solido con un piano sembra un problema nello spazio. Con un piano proiettante diventa un problema da foglio: in una vista il taglio è una retta, e tutto il resto si legge da lì. Cambia il solido, il metodo resta lo stesso.' },

'd2-1': { domanda: 'Dove passa il taglio quando un piano attraversa un prisma o una piramide?', pezzi: [
 ['p', 'Taglia in obliquo una carota squadrata. La lama entra da uno spigolo, esce da un altro, e sulla faccia tagliata compare un poligono. I suoi vertici stanno dove la lama ha incontrato gli <b>spigoli</b>, i suoi lati dove ha attraversato le <b>facce</b>. Trovare la sezione di un poliedro vuol dire trovare quei punti e unirli.'],
 ['h', 'Perché il piano è proiettante'],
 ['p', 'Le slide usano quasi sempre un piano perpendicolare a π₂. È una scelta comoda: di fronte il piano si vede di taglio, come la retta t₂, e tutta la sezione ci finisce sopra. Quindi i punti di intersezione li <b>leggi</b>, senza costruire niente.'],
 ['passi', 'Sezione di un poliedro', [['segna i punti di fronte', 'dove t₂ incontra gli spigoli'], ['scendi in pianta', 'ogni punto resta sul suo spigolo'], ['vai in terza', 'orizzontale fino allo stesso spigolo'], ['unisci', 'solo punti che stanno sulla stessa faccia'], ['tratteggia', 'la parte tagliata; la parte tolta si cancella o si lascia sottile']]],
 ['fig', figPiramide(), 'La piramide dell’esempio tagliata lungo t₂ e, a parte, la sezione in vera grandezza.'],
 ['p', 'Nella vista di fronte ogni punto della traccia vale doppio: uno spigolo davanti e uno dietro si coprono. Le slide lo scrivono con ≡, per esempio E₂ ≡ F₂. In pianta i due punti si separano.'],
 ['h', 'Prisma e piramide, che cosa cambia'],
 ['ul', ['<b>Prisma con spigoli verticali</b>: in pianta ogni spigolo è un punto. Se il piano taglia solo gli spigoli laterali, la pianta della sezione è già disegnata: è la base.', '<b>Piramide</b>: gli spigoli in pianta sono segmenti verso V₁. Ogni punto va portato giù sul segmento giusto.', '<b>Il piano arriva a una base</b>: compaiono due vertici sui lati della base, e la sezione ha un lato anche lì.']],
 ['h', 'Quanti lati'],
 ['p', 'Un lato per ogni faccia attraversata. Non di più, perché due piani si incontrano in una retta sola. È un controllo rapido: conta le facce toccate dalla traccia e conta i lati che hai disegnato.'],
 ['h', 'La vera grandezza'],
 ['p', 'In pianta e in terza vista la sezione è deformata. Per averla vera ribalti il piano attorno a t₂, come nel Blocco 1: lungo la traccia le distanze sono già vere, e in perpendicolare riporti le y lette in pianta.'],
 ['es', 'piramide tagliata (costruito)', 'Piramide retta, base quadrata di lato 40 mm con un lato parallelo alla linea di terra, altezza 60 mm. La traccia incontra gli spigoli di sinistra a quota 15 mm e quelli di destra a quota 30 mm.', [
  ['20 · 45/60 = 15', 'distanza dall’asse a quota 15: al vertice mancano 45 mm'],
  ['20 · 30/60 = 10', 'distanza dall’asse a quota 30'],
  ['2 · 15 = 30', 'lato della sezione a sinistra: la piramide è larga quanto profonda'],
  ['2 · 10 = 20', 'lato della sezione a destra'],
  ['√(25² + 15²) = 29,2', 'altezza del trapezio, letta su t₂: 15 + 10 in orizzontale, 15 di dislivello'],
  ['(30 + 20)/2 · 29,2 = 730', 'area vera, in mm²']],
  'È un trapezio isoscele con basi 30 e 20 mm e altezza 29,2 mm.'],
 ['p', 'Per controllo guarda la pianta. Il trapezio lì ha le stesse basi ma altezza 25, quindi area 625 mm². Il rapporto fra le aree è 25/29,2, cioè il coseno dell’inclinazione del piano. Come deve essere.'],
 ['p', 'Nel conto c’è un’idea che userai anche con il cono. A una certa quota la piramide è una copia rimpicciolita della base, e il rapporto è la distanza dal <b>vertice</b> divisa per l’altezza totale. Non la distanza dalla base.'],
 ['idea', 'Se il piano è perpendicolare a π₁ scambia i ruoli. Parti dalla pianta, dove il taglio è la retta t₁, e porta i punti in alto. Per la vera grandezza la cerniera è t₁ e in perpendicolare riporti le quote.'],
 ['err', 'Unire punti che non stanno sulla stessa faccia: viene fuori una diagonale che attraversa il solido. Prima di tracciare un lato chiediti quale faccia contiene i due punti. Se non sai dirlo, quel lato non esiste.'],
 ['ricorda', ['Vertici sugli spigoli, lati sulle facce.', 'Piano perpendicolare a π₂: tutto sta su t₂.', 'Ogni punto resta sul suo spigolo.', 'Un lato per faccia attraversata.', 'Piramide: si scala dalla distanza dal vertice.']],
 ['prova', [['Un piano parallelo alla base taglia una piramide. Che cosa ottieni?', 'Una figura simile alla base, più piccola, vera in pianta.'], ['La traccia incontra tre spigoli laterali di un prisma triangolare verticale. Com’è la pianta della sezione?', 'Coincide con la base: gli spigoli lì sono punti.'], ['Quanti lati può avere al massimo la sezione di un cubo?', 'Sei, perché ha sei facce.']]]
] },

'd2-2': { domanda: 'Perché lo stesso cilindro tagliato può dare un cerchio, un rettangolo o un’ellisse?', pezzi: [
 ['p', 'Prendi un salame. Tagliato dritto dà fette tonde. Tagliato in obliquo dà fette allungate, larghe uguale ma più lunghe. Tagliato per il lungo dà una striscia rettangolare. Il salame non è cambiato: è cambiato l’angolo fra la lama e l’asse.'],
 ['tab', ['Piano', 'Sezione', 'Misure'], [['perpendicolare all’asse', 'cerchio', 'lo stesso raggio della base'], ['parallelo all’asse', 'rettangolo', 'lungo quanto il cilindro, largo quanto la corda'], ['inclinato', 'ellisse', 'asse minore = diametro']]],
 ['p', 'Il terzo caso dà un’ellisse intera solo se il piano attraversa tutta la superficie laterale. Se incontra anche una base, l’ellisse è tagliata da un segmento.'],
 ['h', 'Il rettangolo: serve una corda'],
 ['p', 'Un piano parallelo all’asse tocca la superficie lungo due generatrici. Quanto sono lontane? Lo vedi solo dalla vista in cui il cilindro è un cerchio: lì il piano è una retta e fra i due incroci c’è la corda. Le slide, avendo solo la vista di fianco, disegnano un mezzo cerchio accanto e ci leggono la mezza corda.'],
 ['f', 'c = 2 · √(r² − d²)', [['c', 'larghezza del rettangolo'], ['r', 'raggio del cilindro'], ['d', 'distanza del piano dall’asse'], ['vale se', 'd è minore di r; con d = r il piano è tangente']]],
 ['h', 'L’ellisse, punto per punto'],
 ['fig', figCilindro(), 'Un piano inclinato di 35°. In pianta la sezione è nascosta nel cerchio di base.'],
 ['p', 'Il cilindro ha l’asse verticale, quindi in pianta tutta la superficie laterale è schiacciata sul cerchio. Anche la sezione, che sta su quella superficie, in pianta è <b>quel cerchio</b>. E di fronte è un segmento su t₂. Hai già due proiezioni di ogni punto: la terza è gratis.'],
 ['passi', 'La terza proiezione', [['dividi il cerchio in parti uguali', '8 o 12 punti, compresi quelli sugli assi'], ['sali su t₂', 'ogni verticale incontra la traccia nel punto P₂'], ['vai in terza', 'quota da P₂, profondità da P₁'], ['unisci a mano o con il curvilineo', 'una curva liscia, senza spigoli']]],
 ['p', 'I punti sugli assi valgono più degli altri: danno gli estremi dell’ellisse. Il punto più basso e il più alto sono sulle generatrici di contorno della vista di fronte. Gli altri due toccano il contorno della terza vista.'],
 ['h', 'Quanto è lunga'],
 ['p', 'In larghezza non è cambiato niente: l’asse minore è il diametro. In lunghezza la lama ha fatto più strada. Quella strada la vedi di fronte: è il pezzo di t₂ dentro il rettangolo.'],
 ['f', 'A = ⌀/cos α', [['A', 'asse maggiore dell’ellisse vera'], ['⌀', 'diametro del cilindro, cioè l’asse minore'], ['α', 'angolo fra il piano di taglio e la base'], ['vale se', 'il piano non incontra le basi']]],
 ['es', 'due tagli dello stesso cilindro (costruito)', 'Cilindro ⌀40 mm ad asse verticale. Primo piano parallelo all’asse, a 12 mm da esso. Secondo piano inclinato di 35° sulla base; cos 35° = 0,819 e tan 35° = 0,7.', [
  ['2 · √(20² − 12²) = 32', 'larghezza del rettangolo'],
  ['40/0,819 = 48,8', 'asse maggiore dell’ellisse vera'],
  ['40 · 0,7 = 28', 'dislivello fra i due estremi: è l’altezza dell’ellisse in terza vista'],
  ['√(40² + 28²) = 48,8', 'controllo: larghezza e dislivello sono i cateti']],
  'Rettangolo largo 32 mm; ellisse vera con assi 40 e 48,8 mm; in terza vista assi 40 e 28 mm.'],
 ['idea', 'Con α = 45° il dislivello è uguale al diametro. In terza vista l’ellisse diventa un cerchio, anche se la sezione vera è un’ellisse. Il disegno sembra sbagliato, invece è giusto.'],
 ['p', 'La vera grandezza si ottiene ribaltando attorno a t₂: gli stessi punti, con le loro y. Se ribalti e viene più corta del pezzo di traccia, hai misurato nel posto sbagliato.'],
 ['err', 'Disegnare un’ellisse in pianta. Con l’asse verticale la pianta è sempre il cerchio di base, a qualunque inclinazione. L’ellisse compare in terza vista e nel ribaltamento.'],
 ['ricorda', ['Perpendicolare: cerchio. Parallelo: rettangolo. Inclinato: ellisse.', 'La larghezza del rettangolo è una corda.', 'In pianta l’ellisse coincide con la base.', 'Asse minore = diametro.', 'Asse maggiore = tratto di t₂ dentro il cilindro.']],
 ['prova', [['Un piano contiene l’asse. Quanto è largo il rettangolo?', 'Quanto il diametro: d = 0.'], ['Aumentando l’inclinazione che cosa succede ai due assi?', 'Il minore resta uguale, il maggiore cresce.'], ['Il piano inclinato esce dalla base superiore. Com’è la sezione?', 'Un’ellisse troncata, chiusa da un segmento sulla base.']]]
] },

'd2-3': { domanda: 'Come fai a sapere quale curva esce da un cono prima di disegnarla?', pezzi: [
 ['p', 'Una torcia fa un cono di luce. Puntala dritta contro il muro: cerchio. Inclinala un po’: il cerchio si allunga e diventa un’ellisse. Inclina ancora e a un certo punto la macchia non si chiude più, scappa lungo il muro all’infinito. In quel momento esatto è una parabola. Oltre, è un’iperbole. Il muro è il piano di taglio, i raggi sono le generatrici.'],
 ['h', 'La regola delle slide'],
 ['p', 'Si guarda a quante generatrici il piano è <b>parallelo</b>. Una generatrice parallela al piano non lo incontra mai, e lì la curva resta aperta.'],
 ['tab', ['Il piano', 'Curva', 'Chiusa?'], [['incontra tutte le generatrici', 'ellisse', 'sì'], ['è perpendicolare all’asse', 'cerchio', 'sì'], ['è parallelo a una generatrice', 'parabola', 'no, un ramo'], ['è parallelo a due generatrici', 'iperbole', 'no, due rami']]],
 ['p', 'Tutto questo vale se il piano <b>non passa per il vertice</b>. Il secondo ramo dell’iperbole sta sull’altra falda del cono, quella opposta al vertice: su un cono solo, come quelli che disegni, ne vedi uno.'],
 ['fig', figConiche(), 'Sopra il cono e la traccia, visti di fronte. Sotto la sezione in vera grandezza, chiusa dalla base quando il piano ci arriva.'],
 ['h', 'La regola con gli angoli'],
 ['p', 'Contare le generatrici parallele è chiaro ma scomodo. Sul foglio è più rapido confrontare due angoli, tutti e due misurati dall’asse.'],
 ['f', 'tan γ = r/h', [['γ', 'semiapertura del cono: angolo fra asse e generatrice'], ['r', 'raggio della base'], ['h', 'altezza del cono'], ['vale per', 'cono circolare retto']]],
 ['ul', ['β > γ: ellisse, e per β = 90° cerchio;', 'β = γ: parabola;', 'β < γ: iperbole.']],
 ['p', 'β è l’angolo fra il piano di taglio e l’asse. Per un piano perpendicolare a π₂ è semplicemente l’angolo fra t₂ e l’asse nella vista di fronte. Quindi si legge con il goniometro: traccia più sdraiata della generatrice, ellisse; parallela, parabola; più ripida, iperbole.'],
 ['es', 'tre piani sullo stesso cono (costruito)', 'Cono retto con raggio 20 mm e altezza 50 mm. Tre piani che non passano per il vertice formano con l’asse 50°, 21,8° e 0°.', [
  ['20/50 = 0,4', 'tangente della semiapertura'],
  ['γ = 21,8°', 'arcotangente di 0,4'],
  ['50° > 21,8°', 'il piano è più sdraiato delle generatrici: ellisse'],
  ['β = γ', 'parallelo a una generatrice di contorno: parabola'],
  ['0° < 21,8°', 'parallelo all’asse, quindi più ripido: iperbole']],
  'Ellisse, parabola, iperbole, nell’ordine.'],
 ['p', 'Un piano parallelo all’asse è il caso delle slide per l’iperbole. Perché è parallelo a due generatrici? Spostalo finché passa per il vertice: lì taglia il cono proprio lungo due generatrici, e quelle sono parallele al piano di partenza. Il ragionamento funziona per qualunque piano: portalo sul vertice e conta le generatrici che contiene.'],
 ['h', 'Se passa per il vertice'],
 ['p', 'La curva degenera. Con β < γ la sezione è un <b>triangolo</b> fatto di due generatrici e di una corda della base. Con β = γ il piano tocca il cono lungo una sola generatrice. Con β > γ lo tocca solo nel vertice. Le slide non ne parlano, ma basta questo per non sbagliare una domanda a tranello.'],
 ['idea', 'Il cilindro è un cono con il vertice lontanissimo: γ = 0. Allora β < γ è impossibile, e restano solo l’ellisse e il caso β = 0, che dà due rette parallele. Ecco perché un cilindro non dà mai parabole.'],
 ['p', 'Un’ultima cosa sul pezzo vero. Il cono finisce alla base, quindi anche un’ellisse può risultare troncata, se il piano arriva alla base prima di aver incontrato tutte le generatrici. La natura della curva però la decide l’angolo, non quanto cono hai a disposizione.'],
 ['err', 'Misurare un angolo dall’asse e l’altro dalla base. Se il testo ti dà l’inclinazione del piano sulla <b>base</b>, prima fai 90° meno quell’angolo, poi confronti con γ.'],
 ['ricorda', ['Tutte le generatrici: ellisse.', 'Parallelo a una: parabola.', 'Parallelo a due: iperbole.', 'β e γ si misurano tutti e due dall’asse.', 'Per il vertice: triangolo, retta o punto.']],
 ['prova', [['Un piano inclinato di 70° sulla base taglia un cono con γ = 25°, senza passare per il vertice. Che curva è?', 'β = 90° − 70° = 20°, minore di 25°: iperbole.'], ['Può un cono dare un cerchio con un piano inclinato?', 'No, se è circolare retto: serve un piano perpendicolare all’asse.'], ['Quante generatrici non incontrano il piano nel caso della parabola?', 'Una sola, quella parallela.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
