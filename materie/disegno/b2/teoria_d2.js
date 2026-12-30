/* Teoria del Blocco 2 di Disegno, parte 2 · costruire le curve, sfera, vera grandezza da una vista. Fonte: slide 2 (DTI_MEC_2), p. 23-31; Esercitazione 2, p. 7-24.
   Le figure sono calcolate dalle coordinate con materie/disegno/core/pagine.js. Gli esempi "(costruito)" non vengono dalle slide. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL, PI = Math.PI, li = D.li, tx = D.tx, po = D.po;

/* cono degli esempi: centro (40; 35), raggio 24, altezza 60; traccia z = 26,4 - 0,8 u, con u = distanza dall'asse verso sinistra */
var CO = { x: 40, y: 35, r: 24, h: 60 };
function suCono(e, lato) { var a = 13.44 / 0.68, b = -13.44 / 1.32, u = (a + b) / 2 + (a - b) / 2 * Math.cos(e), z = 26.4 - 0.8 * u, R = CO.r * (1 - z / CO.h), w = Math.sqrt(Math.max(0, R * R - u * u)); return [CO.x + u, CO.y + (Math.sin(e) >= 0 ? 1 : -1) * w * (lato || 1), z]; }
function figCono(modo) {
 var o = { w: 330, h: 300, ox: 176, oy: 154, u: 2.3, alt: modo ? 'Metodo delle generatrici: la generatrice per il punto cercato, di fronte e in pianta.' : 'Metodo dei piani paralleli: un piano orizzontale taglia il cono in una circonferenza e la traccia in un punto.' }, w = Math.sqrt(192), P = [48, 35 + w, 20], Q = [48, 35 - w, 20], G = Math.sqrt(432);
 return D.foglio(o, function (q, k) {
  var tri = function (i) { return i === 2 ? [k(-CO.x - CO.r, 0), k(-CO.x + CO.r, 0), k(-CO.x, CO.h)] : [k(CO.y - CO.r, 0), k(CO.y + CO.r, 0), k(CO.y, CO.h)]; }, giro = function (R, c, tr, sp) { return T.via(function (a) { return k(-CO.x + R * Math.cos(a), -CO.y + R * Math.sin(a)); }, 0, 2 * PI, c, tr, sp); }, sez = function (i) { return T.via(function (e) { return q(suCono(e), i); }, 0, 2 * PI, C.ok, 0, 2.8); }, t = function (x) { return k(-x, 26.4 - 0.8 * (x - 40)); }, r = '';
  if (!modo) r = li(k(-70, 20), k(66, 20), C.rv, 1, 1.4) + giro(16, C.rv, 0, 1.8) + tx(k(-70, 20), 0, -6, 's₂', { c: C.rv, b: 1 });
  else r = li(k(-40, 60), k(-52, 0), C.rv, 0, 1.8) + [1, -1].map(function (g) { return li(k(-40, -35), k(-52, -35 - g * G), C.rv, 0, 1.8) + po(k(-52, -35 - g * G), C.rv, 3); }).join('') + li(k(-52, 0), k(-52, -35 - G), C.mu, 1, 1) + tx(k(-52, 0), 7, 15, 'G₂', { c: C.rv, b: 1 }) + tx(k(-52, -35 - G), -7, 12, 'G₁', { a: 'end', c: C.rv, b: 1 }) + tx(k(-52, -35 + G), -7, -4, 'H₁', { a: 'end', c: C.rv, b: 1 }) + tx(k(-40, 60), -7, 3, 'V₂', { a: 'end', c: C.tx, b: 1 }) + tx(k(-40, -35), 8, 5, 'V₁', { c: C.tx, b: 1 });
  return D.area(tri(2), K[2], 0) + D.area(tri(3), K[3], 0) + giro(CO.r, K[1], 0, 2) + r + D.richiami(o, P) + li(t(66), t(14), C.ok, 1, 1.4) + li(q(suCono(0), 2), q(suCono(PI), 2), C.ok, 0, 3.6) + sez(1) + sez(3) + [P, Q].map(function (p) { return [1, 2, 3].map(function (i) { return po(q(p, i), C.tx, 3.6); }).join(''); }).join('') + tx(q(P, 1), modo ? 7 : -8, 15, 'P₁', { a: modo ? 'start' : 'end', b: 1 }) + tx(q(P, 2), modo ? 8 : 2, modo ? 16 : -9, 'P₂', { a: modo ? 'start' : 'end', b: 1 }) + tx(q(P, 3), 9, -6, 'P₃', { b: 1 }) + tx(t(14), 2, -7, 't₂', { a: 'middle', c: C.ok, b: 1 });
 });
}
/* sfera R 25 con centro (37; 33; 33); piano a 30° da π₁ e a 7 dal centro */
function figSfera() {
 var c = [37, 33, 33], R = 25, a = PI / 6, M = [c[0] + 7 * Math.sin(a), c[1], c[2] + 7 * Math.cos(a)], P = function (e) { return [M[0] + 24 * Math.cos(e) * Math.cos(a), M[1] + 24 * Math.sin(e), M[2] - 24 * Math.cos(e) * Math.sin(a)]; }, o = { w: 330, h: 292, ox: 170, oy: 150, u: 2.3, alt: 'Sfera tagliata da un piano inclinato di 30 gradi: segmento di fronte, ellissi in pianta e nella terza vista.' };
 return D.foglio(o, function (q, k) { var A = P(0), B = P(PI), F = P(PI / 2), d = [B[0] - A[0], B[2] - A[2]], t = function (f) { return k(-A[0] - f * d[0], A[2] + f * d[1]); };
  return [1, 2, 3].map(function (i) { return T.via(function (e) { var z = q(c, i); return [z[0] + R * o.u * Math.cos(e), z[1] + R * o.u * Math.sin(e)]; }, 0, 2 * PI, K[i], 0, 2) + po(q(c, i), K[i], 2.6); }).join('') + D.richiami(o, F) + li(t(-0.16), t(1.16), C.ok, 1, 1.4) + li(t(0), t(1), C.ok, 0, 3.6) + [1, 3].map(function (i) { return T.via(function (e) { return q(P(e), i); }, 0, 2 * PI, C.ok, 0, 3); }).join('') + [A, B, F].map(function (p) { return [1, 2, 3].map(function (i) { return po(q(p, i), C.ok, 3.2); }).join(''); }).join('') + tx(q(A, 2), -7, 14, 'A₂', { a: 'end', b: 1 }) + tx(q(B, 2), 9, 8, 'B₂', { b: 1 }) + tx(q(A, 1), 7, 5, 'A₁', { b: 1 }) + tx(q(B, 1), -7, 5, 'B₁', { a: 'end', b: 1 }) + tx(q(F, 1), 5, -7, 'F₁', { b: 1 }) + tx(q(F, 2), -4, -9, 'F₂', { a: 'end', b: 1 }) + tx(q(F, 3), -7, -7, 'F₃', { a: 'end', b: 1 }); });
}
/* cilindro da 52 mm visto di fianco, piano a 45° dall'asse */
function figUnaVista() {
 var u = 1.42, O = [212, 178], r = 26 * u, e = Math.SQRT1_2, N = [O[0] - 122 * e, O[1] - 122 * e], p = [O[0] + 10 * u, O[1] - 10 * u], n = [N[0] + 10 * u, N[1] - 10 * u], w = 24 * u, m = function (g) { return [n[0] - g * w * e, n[1] - g * w * e]; };
 return T.svg(330, 248, 'Cilindro visto di fianco con la traccia A-A a 45 gradi, il cerchio della sezione retta ribaltato e, fuori dalla vista, l’ellisse in vera grandezza.', D.area([[106, O[1] - r], [318, O[1] - r], [318, O[1] + r], [106, O[1] + r]], K[2], 0) + li([98, O[1]], [326, O[1]], C.mu, 1, 1.2) + T.via(function (a) { return [O[0] + r * Math.cos(a), O[1] + r * Math.sin(a)]; }, 0, 2 * PI, K[3], 1, 1.8) + li([O[0] - 58, O[1] + 58], [O[0] + 62, O[1] - 62], C.ok, 1, 1.4) + li([O[0] - r, O[1] + r], [O[0] + r, O[1] - r], C.ok, 0, 3.4) + li([N[0] - 48, N[1] + 48], [N[0] + 48, N[1] - 48], C.mu, 1, 1.2) + li([O[0] + w, p[1]], [O[0] - w, p[1]], K[3], 0, 2.6) + li(p, n, C.mu, 1, 1) + T.via(function (a) { var x = r * Math.SQRT2 * Math.cos(a), y = r * Math.sin(a); return [N[0] + (x - y) * e, N[1] - (x + y) * e]; }, 0, 2 * PI, C.ok, 0, 3) + li(m(1), m(-1), K[3], 0, 2.6) + po(p, C.tx) + po(n, C.tx) + po(m(1), C.tx) + po(m(-1), C.tx) + tx([O[0] - 58, O[1] + 58], -7, 6, 'A', { a: 'end', c: C.ok, b: 1 }) + tx([O[0] + 62, O[1] - 62], 7, 0, 'A', { c: C.ok, b: 1 }) + tx(p, 7, 15, 'T', { b: 1 }) + s(N[0], 32, 'ellisse vera', { a: 'middle', c: C.ok, b: 1 }) + s(318, O[1] + r + 18, 'vista di fianco', { a: 'end', c: K[2] }));
}

SITO.teoria('disegno', 'b2', D.V({
'd2-4': { domanda: 'Come trovi i punti della curva se il cono non ha spigoli da seguire?', pezzi: [
 ['p', 'Con la piramide era facile: ogni punto stava su uno spigolo, e lo spigolo ce l’avevi in tutte le viste. Sul cono la traccia t₂ attraversa una superficie liscia. Prendi un punto P₂ sulla traccia: sai la x e la quota, ma non sai quanto è profondo. Ti manca una linea su cui farlo camminare. I due metodi delle slide servono a questo: <b>inventare la linea</b>.'],
 ['ul', ['<b>Piani paralleli</b>: la linea è una circonferenza orizzontale del cono.', '<b>Generatrici</b>: la linea è una retta dal vertice alla base.']],
 ['h', 'Metodo dei piani paralleli'],
 ['p', 'Affetta il cono come una cipolla, parallelo alla base. Ogni fetta è un cerchio, e in pianta il cerchio è vero. Sulla stessa fetta il piano di taglio lascia una retta. Dove retta e cerchio si incrociano c’è un punto della sezione: di solito due, uno davanti e uno dietro.'],
 ['fig', figCono(0), 'Il piano ausiliario s₂ dà il cerchio in pianta. La verticale da P₂ lo incontra in due punti.'],
 ['passi', 'Un punto con i piani paralleli', [['traccia s₂ orizzontale', 'a una quota fra il punto più basso e il più alto della sezione'], ['leggi il raggio', 'su s₂, dall’asse alla generatrice di contorno'], ['disegna il cerchio in pianta', 'centro nel centro della base'], ['scendi da P₂', 'la verticale incontra il cerchio in P₁ e nel suo simmetrico'], ['porta in terza', 'quota di s₂, profondità di P₁']]],
 ['f', 'ρ = r · (h − z)/h', [['ρ', 'raggio della circonferenza ausiliaria'], ['r', 'raggio della base'], ['h', 'altezza del cono'], ['z', 'quota del piano ausiliario'], ['vale per', 'cono retto con la base a quota zero']]],
 ['p', 'La formula serve per controllare. A mano il raggio si prende con il compasso dalla vista di fronte, senza calcoli.'],
 ['h', 'Metodo delle generatrici'],
 ['p', 'Qui unisci il vertice con P₂ e prolunghi fino alla base. Hai scelto la generatrice che passa per il punto. La sua fine sta sul cerchio di base, quindi la trovi in pianta scendendo in verticale.'],
 ['fig', figCono(1), 'Lo stesso punto P, trovato con la generatrice VG. La sua gemella VH dà il punto dietro.'],
 ['passi', 'Un punto con le generatrici', [['da V₂ per P₂ fino alla base', 'trovi G₂'], ['scendi da G₂', 'sul cerchio di base: G₁ davanti, H₁ dietro'], ['unisci con V₁', 'sono le due generatrici in pianta'], ['scendi da P₂', 'incontri le generatrici in P₁ e nel suo gemello'], ['porta in terza', 'quota di P₂, profondità di P₁']]],
 ['es', 'un punto, due strade (costruito)', 'Cono con raggio 24 mm e altezza 60 mm. Sulla traccia, il punto P₂ è a quota 20 mm e dista 8 mm dall’asse. Quanto dista in profondità P dall’asse?', [
  ['24 · (60 − 20)/60 = 16', 'piani paralleli: raggio del cerchio a quota 20'],
  ['√(16² − 8²) = 13,9', 'dove la verticale incontra il cerchio'],
  ['8 · 60/40 = 12', 'generatrici: distanza di G₂ dall’asse, sulla base'],
  ['√(24² − 12²) = 20,8', 'profondità di G₁ sul cerchio di base'],
  ['20,8 · 40/60 = 13,9', 'si scala lungo la generatrice fino a P']],
  'P è 13,9 mm davanti all’asse, il gemello 13,9 mm dietro. I due metodi danno lo stesso punto.'],
 ['h', 'Quale scegliere'],
 ['tab', ['Situazione', 'Metodo comodo'], [['punti vicini all’asse di fronte', 'piani paralleli: la generatrice in pianta è quasi verticale e l’incrocio è incerto'], ['punti vicino al vertice', 'generatrici: i cerchi diventano troppo piccoli'], ['piano verticale, come nell’iperbole', 'tutti e due; le slide usano le generatrici'], ['sfera', 'solo piani paralleli: non ha generatrici']]],
 ['h', 'I punti da non dimenticare'],
 ['p', 'Dieci punti presi a caso danno una curva brutta. Cinque scelti bene danno la forma. Prima gli <b>estremi</b>, dove t₂ tocca il contorno di fronte. Poi i punti <b>sull’asse</b> di fronte: stanno sulle generatrici di contorno della terza vista, e lì la curva è tangente al contorno. Poi gli eventuali punti sulla base. Solo alla fine quelli intermedi.'],
 ['idea', 'Il centro dell’ellisse è a metà del segmento su t₂, non sull’asse del cono. In basso il cono è più largo e il piano lo attraversa per un tratto più lungo. Nella figura si vede: la curva in pianta è spostata verso il lato basso.'],
 ['err', 'Leggere il raggio della circonferenza da P₂ all’asse. Il raggio va dall’asse al <b>contorno</b> del cono. Da P₂ all’asse c’è solo la distanza orizzontale del punto, che è uno dei due cateti.'],
 ['ricorda', ['Serve una linea della superficie che passi per P.', 'Piani paralleli: cerchi veri in pianta.', 'Generatrici: rette dal vertice alla base.', 'Raggio: dall’asse al contorno.', 'Prima gli estremi, poi i punti sul contorno, poi gli altri.']],
 ['prova', [['Perché quasi ogni piano ausiliario dà due punti?', 'La retta attraversa il cerchio in due punti, simmetrici davanti e dietro.'], ['Quando ne dà uno solo?', 'Quando la retta è tangente al cerchio: succede agli estremi su t₂.'], ['Il metodo dei piani paralleli funziona anche su un cilindro verticale?', 'Sì, ma tutti i cerchi coincidono con la base: ritrovi la costruzione diretta.']]]
] },

'd2-5': { domanda: 'Se la sezione di una sfera è sempre un cerchio, perché sul foglio vedi un’ellisse?', pezzi: [
 ['p', 'Taglia un’arancia come ti pare: la faccia è sempre tonda. La sfera è uguale da tutte le parti, quindi il piano non ha direzioni speciali. Conta una cosa sola: quanto passa lontano dal centro. La forma quindi la sai già. Resta da capire come si <b>vede</b>.'],
 ['f', 'ρ = √(R² − d²)', [['ρ', 'raggio del cerchio di sezione'], ['R', 'raggio della sfera'], ['d', 'distanza del piano dal centro'], ['vale se', 'd è minore di R']]],
 ['p', 'Viene da Pitagora: centro della sfera, centro del cerchio e un punto del bordo formano un triangolo rettangolo con ipotenusa R. Con d = 0 il cerchio è massimo. Con d = R il piano tocca la sfera in un punto.'],
 ['h', 'Piano orizzontale'],
 ['p', 'È parallelo a π₁, quindi in pianta il cerchio è vero e ha lo stesso centro della sfera. Di fronte e di fianco è un segmento orizzontale, e dal contorno leggi subito il suo diametro. Nessun conto: compasso sull’asse, apertura fino al contorno.'],
 ['h', 'Piano inclinato'],
 ['p', 'Un piatto rotondo visto di sbieco sembra ovale. Il diametro parallelo ai tuoi occhi resta intero, quello che si allontana da te si accorcia. Per la sezione vale lo stesso, in ogni vista.'],
 ['fig', figSfera(), 'Piano perpendicolare al verticale, inclinato di 30° sull’orizzontale. Il punto F è il più avanti della sezione.'],
 ['tab', ['Vista', 'Che cosa vedi', 'Misure'], [['seconda', 'segmento A₂B₂ su t₂', 'lungo 2ρ'], ['prima', 'ellisse', 'semiassi ρ e ρ · cos α'], ['terza', 'ellisse', 'semiassi ρ e ρ · sen α']]],
 ['p', 'α è l’angolo fra il piano e π₁. In entrambe le ellissi l’asse maggiore è il diametro perpendicolare a π₂: nella prima e nella terza vista si vede vero. L’asse minore è AB, che di fronte è vero e altrove si accorcia.'],
 ['es', 'un taglio inclinato (costruito)', 'Sfera di raggio 25 mm. Piano perpendicolare a π₂, a 7 mm dal centro, inclinato di 30° su π₁; cos 30° = 0,866.', [
  ['√(25² − 7²) = 24', 'raggio del cerchio vero'],
  ['2 · 24 = 48', 'lunghezza di A₂B₂ su t₂'],
  ['24 · 0,866 = 20,8', 'semiasse minore in pianta'],
  ['24 · 0,5 = 12', 'semiasse minore in terza vista: sen 30° = 0,5']],
  'Cerchio vero di raggio 24 mm. In pianta semiassi 24 e 20,8 mm, in terza vista 24 e 12 mm.'],
 ['h', 'Costruirla senza formule'],
 ['passi', 'I punti della sezione', [['estremi A₂ e B₂', 'dove t₂ incontra il cerchio di contorno'], ['punto medio', 'è il centro della sezione: dà F e il suo simmetrico, i più lontani in profondità'], ['piano ausiliario orizzontale', 'taglia la sfera in un cerchio, vero in pianta'], ['scendi dal punto su t₂', 'due incroci, davanti e dietro'], ['ripeti e unisci', 'poi terza vista con quote e profondità']]],
 ['p', 'È il metodo dei piani paralleli già visto per il cono. Le generatrici qui non esistono: su una sfera non c’è nessuna retta.'],
 ['p', 'Ci sono poi i punti di <b>passaggio</b>. Dove t₂ incrocia l’asse orizzontale del cerchio di fronte, in pianta la curva tocca il contorno della sfera: è l’equatore, il confine fra quello che dall’alto vedi e quello che resta sotto. Dove t₂ incrocia l’asse verticale, succede lo stesso in terza vista. Se il pezzo è intero, da lì in poi la curva diventa tratteggiata.'],
 ['idea', 'Il centro della sezione si trova mandando dal centro della sfera la perpendicolare a t₂. È il modo più pulito per controllare il disegno: cade proprio a metà fra A₂ e B₂.'],
 ['p', 'Ribaltando il piano attorno a t₂ deve tornare un cerchio. Se torna un ovale, uno dei punti ha la profondità sbagliata: è un controllo gratuito che con gli altri solidi non hai.'],
 ['err', 'Usare R al posto di ρ per l’asse maggiore dell’ellisse. L’ellisse tocca il contorno della sfera, ma il suo asse è lungo quanto il contorno solo se il piano passa per il centro.'],
 ['ricorda', ['La sezione vera è sempre un cerchio.', 'ρ = √(R² − d²).', 'Asse maggiore: il diametro perpendicolare a π₂.', 'Pianta: coseno. Terza: seno.', 'Punti intermedi con piani orizzontali.']],
 ['prova', [['Per quale inclinazione le due ellissi sono uguali?', '45°: seno e coseno sono uguali.'], ['Due piani diversi danno cerchi uguali. Che cosa hanno in comune?', 'La stessa distanza dal centro.'], ['Il piano è perpendicolare a π₂ e a π₁. Dove vedi il cerchio vero?', 'In terza vista: il piano è parallelo a π₃.']]]
] },

'd2-6': { domanda: 'Se hai solo la vista di fianco, dove prendi la profondità che ti manca?', pezzi: [
 ['p', 'Per ribaltare una sezione servono due misure: quanto si va lungo la traccia, e quanto si va in profondità. La prima è già lì, sulla traccia A-A. La seconda di solito la leggi in pianta. Ma qui la pianta non c’è: hai un rettangolo con una linea obliqua. Il punto è che non ti serve. Sai che è un cilindro, e un cilindro in profondità è fatto a <b>cerchio</b>.'],
 ['h', 'L’idea: il cerchio dentro la vista'],
 ['p', 'Taglia il cilindro perpendicolarmente all’asse e gira il disco che ottieni finché lo vedi di fronte. Disegnato sulla vista è un cerchio con il diametro del cilindro e il centro sull’asse. Una corda di quel cerchio, all’altezza che vuoi, ti dice quanto il cilindro è profondo lì.'],
 ['fig', figUnaVista(), 'Il cerchio a tratti è la sezione retta ribaltata. La corda all’altezza di T torna, uguale, nell’ellisse.'],
 ['p', 'La corda dipende solo dall’altezza rispetto all’asse, non da dove sei lungo il cilindro. Ecco perché puoi mettere un cerchio solo, in un posto comodo, e usarlo per tutti i punti della traccia.'],
 ['passi', 'La costruzione', [['cerchio ausiliario', 'diametro del cilindro, centro dove la traccia taglia l’asse'], ['asse nuovo', 'parallelo ad A-A, fuori dalla vista'], ['scegli T su A-A', 'e manda da T la perpendicolare ad A-A'], ['corda all’altezza di T', 'parallela all’asse del cilindro, dentro il cerchio'], ['riporta mezza corda', 'da una parte e dall’altra dell’asse nuovo'], ['ripeti', 'estremi, centro e qualche punto intermedio']]],
 ['p', 'Nelle slide la stessa lunghezza è scritta come segmento BC: la leggi nel cerchio e la ritrovi nell’ellisse. Il segno ≡ o un’uguaglianza fra punti ti avvisa che di fianco si coprono, uno davanti e uno dietro.'],
 ['h', 'Le due misure in formula'],
 ['f', 'w = √(r² − e²)', [['w', 'mezza corda, cioè la profondità da riportare'], ['r', 'raggio del cilindro'], ['e', 'distanza di T dall’asse del cilindro, in perpendicolare'], ['vale per', 'cilindro circolare visto di fianco']]],
 ['f', 'A = ⌀/sen β', [['A', 'asse maggiore dell’ellisse'], ['⌀', 'diametro, che è anche l’asse minore'], ['β', 'angolo fra A-A e l’asse del cilindro'], ['vale se', 'il piano non incontra le basi']]],
 ['p', 'Prima avevi ⌀/cos α, con α misurato dalla base. È la stessa formula: α e β sommati fanno 90°. Guarda sempre da dove parte la quota dell’angolo nel disegno.'],
 ['es', 'un punto e gli assi (costruito)', 'Cilindro ⌀52 mm visto di fianco, piano A-A a 45° dall’asse; sen 45° = 0,707. Il punto T sta sulla traccia, 10 mm sopra l’asse.', [
  ['52/0,707 = 73,6', 'asse maggiore; l’asse minore è 52'],
  ['√(26² − 10²) = 24', 'mezza corda all’altezza di T'],
  ['10/0,707 = 14,1', 'distanza di T dal centro, lungo A-A'],
  ['(14,1/36,8)² + (24/26)² = 1', 'controllo: il punto sta sull’ellisse con semiassi 36,8 e 26']],
  'Sull’asse nuovo ti sposti di 14,1 mm dal centro e riporti 24 mm da ogni parte.'],
 ['idea', 'Il trucco vale per qualunque solido di rotazione. In un cono visto di fianco il cerchio però cambia da punto a punto: per ogni T ne serve uno, con il raggio letto fra asse e contorno in quella posizione.'],
 ['h', 'Perché è utile'],
 ['p', 'I disegni veri risparmiano le viste. Un albero si disegna di fianco e basta, perché il simbolo ⌀ dice già che è tondo. Se devi mostrare la forma di un taglio obliquo non aggiungi una pianta: ribalti la sezione accanto alla traccia. La tavola 2 dell’esercitazione chiede proprio questo, con un angolo di 40°.'],
 ['p', 'Orienta la figura ribaltata parallela alla traccia. Se la raddrizzi per comodità perdi le perpendicolari di richiamo, e con loro la possibilità di controllare i punti a occhio.'],
 ['err', 'Prendere la corda nella direzione della traccia, o misurare l’altezza di T lungo A-A. L’altezza e si misura in <b>perpendicolare all’asse del cilindro</b>; lungo A-A misuri un’altra cosa, lo spostamento dal centro.'],
 ['ricorda', ['Lungo A-A le distanze sono già vere.', 'La profondità la dà il cerchio ribaltato.', 'Asse nuovo parallelo ad A-A.', 'Si riporta mezza corda per parte.', 'β dall’asse: ⌀/sen β. α dalla base: ⌀/cos α.']],
 ['prova', [['Quanto vale la mezza corda agli estremi della traccia?', 'Zero: lì il punto è sul contorno e la corda si riduce a un punto.'], ['E dove la traccia taglia l’asse?', 'Vale il raggio: è il punto di massima larghezza.'], ['Se β = 90° che cosa ottieni?', 'Un cerchio: sen 90° = 1, gli assi sono uguali.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
