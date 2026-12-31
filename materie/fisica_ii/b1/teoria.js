/* Teoria del Blocco 1 di Fisica II · carica, forza e campo elettrico (Tipler, cap. 21 e par. 22-1).
 * Testi, disegni ed esempi scritti da capo. Ricalcoli in tests/teoria_fisica_ii_b1_test.js. Disegni: materie/analisi_ii/core/disegni.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, C = T.C, D = g.DisII, M = Math, S = M.sin, K = M.cos, PI = M.PI;
function cerc(x, y, r, c, w) { return { p: function (t) { return [x + r * K(t), y + r * S(t)]; }, a: 0, b: 2 * PI, c: c || C.mu, w: w || 2 }; }
/* cariche Q = [[x, y, q], ...]: linee di forza seguite a passi uguali, partendo dalle positive (o dalle negative se non ce ne sono) */
function campo(Q, x, y) { var a = 0, b = 0; Q.forEach(function (c) { var u = x - c[0], v = y - c[1], r = M.pow(u * u + v * v, 1.5); a += c[2] * u / r; b += c[2] * v / r; }); return [a, b]; }
function linee(Q, n, W, H, giro) {
 var pos = Q.some(function (c) { return c[2] > 0; }), L = [], F = [];
 Q.filter(function (c) { return pos ? c[2] > 0 : true; }).forEach(function (c) { var m = M.round(n * M.abs(c[2])); for (var i = 0; i < m; i++) {
  var a = 2 * PI * (i + (giro === undefined ? 0.5 : giro)) / m, p = [c[0] + 0.16 * K(a), c[1] + 0.16 * S(a)], P = [p], k, s = pos ? 1 : -1, fine = false;
  for (k = 0; k < 900 && !fine; k++) { var f = campo(Q, p[0], p[1]), l = M.hypot(f[0], f[1]); p = [p[0] + 0.02 * s * f[0] / l, p[1] + 0.02 * s * f[1] / l]; if (M.abs(p[0]) > W || M.abs(p[1]) > H) break; P.push(p); fine = Q.some(function (z) { return z !== c && M.hypot(z[0] - p[0], z[1] - p[1]) < 0.13; }); }
  L.push({ p: (function (P) { return function (t) { return P[M.round(t)]; }; })(P), a: 0, b: P.length - 1, n: M.min(P.length - 1, 80), c: C.p, w: 1.6 });
  var q = M.min(M.round(P.length * 0.45), 42), A = P[q], B = P[M.min(q + 5, P.length - 1)]; if (P.length > 20) F.push(s > 0 ? [A[0], A[1], B[0], B[1], C.p] : [B[0], B[1], A[0], A[1], C.p]);
 } }); return { L: L, F: F };
}
function cariche(Q) { return { curve: Q.map(function (c) { return { p: function (t) { return [c[0] + 0.15 * K(t), c[1] + 0.15 * S(t)]; }, a: 0, b: 2 * PI, c: c[2] > 0 ? C.no || C.s : C.d, w: 7 }; }), testi: Q.map(function (c) { return [c[0], c[1] - 0.42, c[2] > 0 ? '+' : '−', { a: 'middle', b: 1 }]; }) }; }
function figLinee(Q, n, alt, W, H, o) { o = o || {}; var z = linee(Q, n, W, H, o.giro), c = cariche(Q); return D.piano({ w: 335, x: [-W, W], y: [-H, H], assi: false, alt: alt, curve: z.L.concat(c.curve), fre: z.F, testi: c.testi }); }
function figInduzione() { return D.piano({ w: 335, x: [0, 9], y: [-1.5, 1.8], assi: false, alt: 'Tre momenti: una bacchetta negativa vicina a una sfera sposta le cariche, un filo a terra porta via le negative, alla fine la sfera resta positiva.', curve: [cerc(1.6, 0, 0.75, C.p), cerc(4.7, 0, 0.75, C.p), cerc(7.9, 0, 0.75, C.p)], seg: [[0.12, 0.7, 0.12, -0.7, C.d, 0, 7], [3.2, 0.7, 3.2, -0.7, C.d, 0, 7], [5.45, 0, 5.95, 0, C.s], [5.95, 0, 5.95, -0.9, C.s], [5.65, -0.9, 6.25, -0.9, C.s], [5.75, -1.05, 6.15, -1.05, C.s]], testi: [[1.12, -0.1, '+', { a: 'middle', b: 1 }], [2.08, -0.1, '−', { a: 'middle', b: 1 }], [4.25, -0.1, '+', { a: 'middle', b: 1 }], [7.6, 0.2, '+', { a: 'middle', b: 1 }], [8.25, -0.3, '+', { a: 'middle', b: 1 }], [1.5, 1.2, 'avvicino', { a: 'middle' }], [4.7, 1.2, 'terra', { a: 'middle' }], [7.9, 1.2, 'stacco tutto', { a: 'middle' }]] }); }
function figCoulomb() { return D.piano({ w: 335, x: [-3.2, 3.2], y: [-1.5, 1.4], assi: false, alt: 'Due cariche dello stesso segno sulla stessa retta: due frecce uguali e opposte che le allontanano. Il versore va da 1 a 2.', seg: [[-1.3, 0, 1.3, 0, C.mu, 1]], fre: [[1.3, 0, 2.7, 0, C.s], [-1.3, 0, -2.7, 0, C.s], [-1.3, 0, -0.55, 0, C.ok]], punti: [[-1.3, 0, C.no || C.s], [1.3, 0, C.no || C.s]], testi: [[-1.3, -0.5, 'q₁', { a: 'middle', b: 1 }], [1.3, -0.5, 'q₂', { a: 'middle', b: 1 }], [2.1, 0.32, 'F su 2', { a: 'middle', c: C.s }], [-2.1, 0.32, 'F su 1', { a: 'middle', c: C.s }], [-0.9, 0.32, 'û', { a: 'middle', c: C.ok, b: 1 }], [0.1, -0.5, 'r', { a: 'middle' }]] }); }
function figSomma() { return D.piano({ w: 335, x: [-0.8, 5.6], y: [-0.8, 4.3], assi: false, alt: 'Tre cariche ai vertici di un triangolo rettangolo. Sulla carica in basso a sinistra agiscono due forze: la risultante è la diagonale.', seg: [[0.9, 0.9, 4.6, 0.9, C.mu, 1], [0.9, 0.9, 0.9, 3.6, C.mu, 1], [2.5, 0.9, 2.5, 2.3, C.mu, 1], [0.9, 2.3, 2.5, 2.3, C.mu, 1]], fre: [[0.9, 0.9, 2.5, 0.9, C.p], [0.9, 0.9, 0.9, 2.3, C.ok], [0.9, 0.9, 2.5, 2.3, C.s]], punti: [[0.9, 0.9, C.no || C.s], [4.6, 0.9, C.d], [0.9, 3.6, C.d]], testi: [[0.35, 0.35, '+q₀', { b: 1 }], [4.6, 0.3, '−q₁', { a: 'middle', b: 1 }], [0.3, 3.85, '−q₂', { b: 1 }], [1.9, 0.4, 'F₁', { a: 'middle', c: C.p, b: 1 }], [0.2, 1.75, 'F₂', { c: C.ok, b: 1 }], [2.7, 2.5, 'F', { c: C.s, b: 1 }]] }); }
function figProva() { var fr = [], i, a; for (i = 0; i < 8; i++) { a = i * PI / 4 + 0.2; fr.push([0.6 * K(a), 0.6 * S(a), 1.35 * K(a), 1.35 * S(a), C.p]); fr.push([1.7 * K(a), 1.7 * S(a), 2.0 * K(a), 2.0 * S(a), C.p]); } return D.piano({ w: 300, x: [-2.4, 2.4], y: [-2.1, 2.1], assi: false, alt: 'Campo di una carica positiva: frecce che escono in tutte le direzioni, lunghe vicino e corte lontano.', fre: fr, curve: cariche([[0, 0, 1]]).curve }); }
function figMoto() { var P = function (t) { return [t, 2 - 0.09 * t * t]; }; return D.piano({ w: 335, x: [-1.6, 7], y: [-0.6, 4.1], assi: false, alt: 'Un elettrone entra fra due piastre con il campo diretto verso l’alto: curva verso il basso seguendo una parabola e poi prosegue dritto.', seg: [[0, 3.4, 4, 3.4, C.d, 0, 5], [0, 0.4, 4, 0.4, C.no || C.s, 0, 5], [-1.4, 2, 6.6, 2, C.mu, 1]], fre: [0.5, 1.5, 2.5, 3.5].map(function (x) { return [x, 0.6, x, 1.15, C.p]; }).concat([[-1.4, 2, -0.3, 2, C.ok], [4, P(4)[1], 5.2, P(4)[1] - 0.72 * 1.2, C.ok]]), curve: [{ p: P, a: -0.3 * 0, b: 4, c: C.s, w: 3 }], punti: [[0, 2, C.s]], testi: [[-1.3, 2.3, 'v₀', { c: C.ok, b: 1 }], [0.7, 0.72, 'E', { c: C.p, b: 1 }], [4.3, 3.25, '−', { b: 1 }], [4.3, 0.25, '+', { b: 1 }], [2, 3.7, 'L', { a: 'middle' }]] }); }
function figCoppia() { var t = 0.65, a = [1.25 * K(t), 1.25 * S(t)]; return D.piano({ w: 320, x: [-3, 3.3], y: [-1.6, 1.7], assi: false, alt: 'Un dipolo inclinato in un campo orizzontale: sulla carica positiva la forza va a destra, sulla negativa a sinistra. La coppia fa ruotare il dipolo verso il campo.', campo: { f: function () { return [1, 0]; }, n: 8, k: 0.36, c: C.d, op: 0.35 }, seg: [[-a[0], -a[1], a[0], a[1], C.mu, 0, 3]], fre: [[a[0], a[1], a[0] + 1.3, a[1], C.s], [-a[0], -a[1], -a[0] - 1.3, -a[1], C.s], [-0.5 * K(t), -0.5 * S(t), 0.55 * K(t), 0.55 * S(t), C.ok]], punti: [[a[0], a[1], C.no || C.s], [-a[0], -a[1], C.d]], testi: [[a[0] - 0.1, a[1] + 0.25, '+q', { a: 'middle', b: 1 }], [-a[0] + 0.1, -a[1] - 0.5, '−q', { a: 'middle', b: 1 }], [a[0] + 0.7, a[1] + 0.25, '+qE', { a: 'middle', c: C.s }], [-a[0] - 0.7, -a[1] + 0.25, '−qE', { a: 'middle', c: C.s }], [0.05, 0.55, 'p', { a: 'middle', c: C.ok, b: 1 }]] }); }
function figFilo() { return D.piano({ w: 335, x: [-3.2, 3.2], y: [-0.7, 2.9], assi: false, alt: 'Una sbarretta orizzontale carica. Due pezzetti simmetrici danno in P due contributi: le parti orizzontali si cancellano, quelle verticali si sommano.', seg: [[-2.6, 0, 2.6, 0, C.mu, 0, 5], [-1.9, 0, -1.4, 0, C.s, 0, 7], [1.4, 0, 1.9, 0, C.s, 0, 7], [-1.65, 0, 0, 1.6, C.mu, 1], [1.65, 0, 0, 1.6, C.mu, 1], [0, 0, 0, 1.6, C.mu, 1]], fre: [[0, 1.6, 0.72, 2.3, C.p], [0, 1.6, -0.72, 2.3, C.p], [0, 1.6, 0, 2.7, C.s]], punti: [[0, 1.6, C.ok]], testi: [[0.2, 1.4, 'P', { b: 1 }], [1.65, -0.5, 'dq', { a: 'middle', b: 1 }], [-1.65, -0.5, 'dq', { a: 'middle', b: 1 }], [0.12, 0.65, 'y'], [0.15, 2.7, 'E', { c: C.s, b: 1 }], [-1.15, 0.95, 'r', { a: 'middle' }]] }); }
function figAnello() { var R = 1.1, P = [0, 0, 1.9], a = [R * K(-0.6), R * S(-0.6), 0], b = [-a[0], -a[1], 0], k = 0.42, e = function (q) { return [P[0] - k * q[0], P[1] - k * q[1], P[2] + k * P[2]]; }; return D.spazio({ w: 320, h: 270, g: [30, 20], s: 62, assi: 0, o: [160, 200], alt: 'Un anello carico visto di lato. Due pezzetti opposti danno in P due contributi inclinati: resta solo la parte lungo l’asse.', curve: [{ p: function (t) { return [R * K(t), R * S(t), 0]; }, a: 0, b: 2 * PI, c: C.no || C.s, w: 4 }], seg: [[[0, 0, -0.4], [0, 0, 3.2], C.mu, 1], [a, P, C.mu, 1], [b, P, C.mu, 1], [[0, 0, 0], a, C.mu, 1]], fre: [[P, e(a), C.p, ''], [P, e(b), C.p, ''], [P, [0, 0, 3.0], C.s, 'E']], punti: [[P, C.ok, 'P']], testi: [[[a[0] * 0.5, a[1] * 0.5, -0.28], 'R', { b: 1 }], [[0, 0.12, 0.85], 'z', { b: 1 }]] }); }
function figDisco() { return D.piano({ w: 335, h: 215, x: [-0.6, 3.3], y: [-0.12, 1.15], tx: [[1, 'R'], [2, '2R'], [3, '3R']], ty: [[1, 'σ/2ε₀']], nx: 'z', ny: 'E', alt: 'Campo sull’asse di un disco: parte dal valore del piano infinito e scende. La carica puntiforme tratteggiata coincide solo da lontano.', curve: [{ f: function (z) { return 1 - z / M.sqrt(z * z + 1); }, a: 0, b: 3.2, c: C.s, w: 3 }, { f: function (z) { return 0.5 / z / z; }, a: 0.69, b: 3.2, c: C.p, tr: 1 }], seg: [[0, 1, 3.2, 1, C.ok, 1]], testi: [[1.5, 1.04, 'piano infinito', { c: C.ok }], [0.95, 0.7, 'carica puntiforme', { c: C.p }], [0.32, 0.38, 'disco', { c: C.s, b: 1 }]] }); }
var CO = '8,99 · 10⁹';

SITO.teoria('fisica_ii', 'b1', {
'e1a': { filo: 'In <a href="#m/fisica/b3/teoria/c4-1">Fisica I</a> le forze si vedevano quasi sempre: una corda, un piano, una molla. Qui due corpi si spingono senza toccarsi. Cominci dalla carica, poi impari quanto vale la forza fra due cariche e come si sommano le forze quando le cariche sono tante.' },
'e1b': { filo: 'Invece di chiederti ogni volta quale forza agisce fra due cariche, descrivi lo spazio attorno a una di loro. Questa idea, il campo, regge tutto il resto del corso: Gauss, condensatori, onde.' },
'e1c': { filo: 'I corpi carichi veri contengono un numero enorme di cariche. Si trattano come carica spalmata e la somma diventa un <a href="#m/analisi2/b12/teoria/l12b-3">integrale</a>. Bastano quattro casi, che poi ritrovi in quasi tutte le prove.' },

'e1a-1': { domanda: 'Strofini un palloncino sul maglione e si attacca al muro. Da dove arriva la carica, se prima non c’era?', pezzi: [
 ['p', 'C’era già. La materia è fatta di protoni, con carica positiva, ed elettroni, con carica negativa. Di solito sono in numero uguale e gli effetti si cancellano. Strofinando, qualche elettrone passa dal maglione al palloncino. Uno diventa negativo, l’altro positivo della stessa quantità.'],
 ['p', 'Quindi caricare un corpo non vuol dire creare carica: vuol dire <b>spostarla</b>. Da questa idea seguono le proprietà che userai sempre.'],
 ['h', 'Tre proprietà'],
 ['p', '<b>Due segni.</b> Cariche dello stesso segno si respingono, di segno opposto si attraggono.'],
 ['p', '<b>Si conserva.</b> In un sistema isolato la somma delle cariche, con il segno, non cambia mai.'],
 ['p', '<b>È a pacchetti.</b> Ogni carica che trovi su un corpo è un multiplo intero della carica del protone.'],
 ['f', 'q = N·e ,   e = 1,60 · 10⁻¹⁹ C', [['q', 'carica del corpo, in coulomb (C)'], ['N', 'numero intero: protoni meno elettroni'], ['e', 'carica elementare. Il protone ha carica +e, l’elettrone −e']]],
 ['p', 'Un coulomb è tantissimo. Negli esercizi troverai microcoulomb (1 μC = 10⁻⁶ C) e nanocoulomb (1 nC = 10⁻⁹ C). I pacchetti sono così piccoli che un corpo carico sembra avere una carica continua, come l’acqua sembra continua anche se è fatta di molecole.'],
 ['h', 'Conduttori e isolanti'],
 ['p', 'In un <b>conduttore</b>, come un metallo, alcuni elettroni sono liberi di muoversi in tutto il pezzo. In un <b>isolante</b>, come vetro o plastica, ogni elettrone resta legato al suo atomo: può spostarsi di pochissimo. Se metti carica in un punto di un isolante, resta lì. Se la metti su un conduttore, si ridistribuisce.'],
 ['p', 'Con un conduttore puoi fare una cosa curiosa: caricarlo senza toccarlo con il corpo carico. Si chiama <b>induzione</b>.'],
 ['fig', figInduzione(), 'La bacchetta negativa (a sinistra) spinge gli elettroni sul lato lontano. Il collegamento a terra li lascia scappare. Tolto prima il filo e poi la bacchetta, la sfera resta positiva.'],
 ['p', 'L’ordine conta: se allontani la bacchetta mentre il filo è ancora attaccato, gli elettroni tornano su e la sfera torna neutra. «Terra» qui significa un conduttore così grande che può ricevere o cedere carica senza cambiare.'],
 ['es', 'Due sfere che si toccano', 'Due sfere di metallo uguali hanno cariche q₁ = +6 nC e q₂ = −2 nC. Si toccano e poi si separano. Quanta carica ha ognuna? Quanti elettroni si sono spostati?', ['La carica totale si conserva: 6 − 2 = 4 nC.', 'Le sfere sono uguali, quindi alla fine nessuna delle due è speciale: 4/2 = 2 nC ciascuna.', 'La prima è passata da +6 a +2 nC: ha ricevuto carica −4 nC, cioè elettroni.', 'Il numero è (4 · 10⁻⁹)/(1,60 · 10⁻¹⁹) = 2,5 · 10¹⁰.'], '+2 nC ciascuna; circa 25 miliardi di elettroni sono passati dalla seconda sfera alla prima.'],
 ['p', 'La divisione a metà vale solo perché le sfere sono uguali. Se i raggi sono diversi serve il <a href="#m/fisica_ii/b1/teoria/e1b-1">campo</a> e poi il potenziale: ci torni nel Blocco 3.'],
 ['err', 'Pensare che siano i protoni a spostarsi. Nei solidi si muovono gli elettroni: un corpo diventa positivo perché li ha persi, non perché ha guadagnato protoni.'],
 ['ricorda', ['Caricare = spostare elettroni.', 'La carica totale di un sistema isolato non cambia.', 'q è sempre un multiplo intero di e.', 'Nei conduttori le cariche si muovono in tutto il pezzo, negli isolanti no.']],
 ['prova', [['Un corpo ha carica −3,2 · 10⁻¹⁹ C. Quanti elettroni ha in più?', 'Due: 3,2/1,6 = 2.'], ['Tre sfere uguali hanno +9, 0 e −3 nC. Le fai toccare tutte insieme. Quanta carica ha ognuna?', '+2 nC: il totale è 6 nC, diviso per tre.'], ['Con una bacchetta positiva e il collegamento a terra, che segno prende la sfera?', 'Negativo: la bacchetta richiama elettroni da terra.']]]
] },

'e1a-2': { domanda: 'Quanto forte si spingono due cariche? E se raddoppi la distanza?', pezzi: [
 ['p', 'Ti aspetti due cose: più carica c’è, più forte è la spinta; più i corpi sono lontani, più la spinta è debole. La <b>legge di Coulomb</b> dice esattamente quanto. La forza è proporzionale a ciascuna carica e inversamente proporzionale al <b>quadrato</b> della distanza.'],
 ['p', 'È la stessa forma della gravitazione di Newton. Le differenze sono due: la massa ha un segno solo, quindi la gravità attrae sempre; e la forza elettrica è enormemente più intensa.'],
 ['f', 'F = k·|q₁q₂|/r²', [['F', 'modulo della forza su ciascuna carica, in newton'], ['q₁, q₂', 'le due cariche, in coulomb'], ['r', 'distanza fra le cariche, in metri'], ['k', 'costante di Coulomb: 8,99 · 10⁹ N·m²/C²']]],
 ['p', 'Negli esami k si scrive quasi sempre con un’altra costante, ε₀, perché così le formule dei prossimi blocchi vengono più pulite. Il contenuto è identico.'],
 ['f', 'k = 1/(4πε₀)', [['ε₀', 'costante dielettrica del vuoto: 8,85 · 10⁻¹² C²/(N·m²)'], ['4π', 'arriva dall’area di una sfera, 4πr²: si capirà con Gauss']]],
 ['h', 'La direzione'],
 ['p', 'La forza sta sulla retta che unisce le cariche. Il verso lo decidono i segni: uguali si respingono, opposti si attraggono.'],
 ['fig', figCoulomb(), 'Le due forze sono uguali e opposte anche se le cariche sono diverse: è la terza legge di Newton.'],
 ['p', 'Con i vettori: chiama û il <b>versore</b>, cioè il vettore lungo 1, che va dalla carica 1 alla carica 2.'],
 ['f', 'F₁₂ = k·(q₁q₂/r²)·û', [['F₁₂', 'forza che la carica 1 esercita sulla 2'], ['û', 'versore da 1 verso 2'], ['q₁q₂', 'qui con i segni: se il prodotto è negativo la forza va verso la carica 1']]],
 ['es', 'Protone ed elettrone', 'Nell’atomo di idrogeno protone ed elettrone distano circa 5,3 · 10⁻¹¹ m. Trova la forza elettrica.', ['Le due cariche valgono e in modulo: q₁q₂ = (1,60 · 10⁻¹⁹)² = 2,56 · 10⁻³⁸ C².', 'Il quadrato della distanza è (5,3 · 10⁻¹¹)² = 2,81 · 10⁻²¹ m².', 'F = ' + CO + ' · 2,56 · 10⁻³⁸/(2,81 · 10⁻²¹) = 8,2 · 10⁻⁸ N.'], '8,2 · 10⁻⁸ N, attrattiva. Sembra poco, ma sull’elettrone, che ha massa 9,1 · 10⁻³¹ kg, produce un’accelerazione di circa 9 · 10²² m/s².'],
 ['p', 'La forza gravitazionale fra gli stessi due corpi è circa 10³⁹ volte più piccola. Per questo negli atomi la gravità si ignora del tutto.'],
 ['h', 'Quando puoi usarla'],
 ['p', 'La formula vale per cariche <b>puntiformi</b> e <b>ferme</b>. Puntiformi significa: corpi molto più piccoli della distanza che li separa. Funziona anche per una sfera con la carica distribuita in modo uniforme, vista da fuori: si comporta come se tutta la carica fosse nel centro. Non è un’approssimazione, ma per dimostrarlo serve Gauss. Con due sfere di metallo vicine invece non va bene, perché le cariche si spostano.'],
 ['err', 'Mettere i centimetri nella formula. Con r = 30 cm devi scrivere 0,30 e poi elevare al quadrato: 0,09. Un errore di 100 sulla distanza diventa un errore di 10 000 sulla forza.'],
 ['ricorda', ['F è proporzionale a q₁q₂ e a 1/r².', 'Distanza doppia: forza quattro volte più piccola.', 'Le due forze sono uguali in modulo, sempre.', 'k = 1/(4πε₀).']],
 ['prova', [['Due cariche si respingono con 12 N. Triplichi la distanza. Quanto vale la forza?', '12/9 = 1,33 N.'], ['Due cariche di 1 μC distano 1 m. Forza?', CO + ' · 10⁻¹² = 8,99 · 10⁻³ N, circa 9 mN.'], ['Se q₂ diventa −2q₂, che cosa cambia?', 'Il modulo raddoppia e la forza cambia verso.']]]
] },

'e1a-3': { domanda: 'Con tre cariche, la forza fra le prime due cambia perché c’è la terza?', pezzi: [
 ['p', 'No. È un fatto sperimentale: ogni coppia di cariche si comporta come se le altre non ci fossero. La forza totale su una carica è la <b>somma vettoriale</b> delle forze di ciascuna delle altre. Si chiama principio di <b>sovrapposizione</b>.'],
 ['f', 'F₀ = F₁ + F₂ + … = ∑ k·(q₀qᵢ/rᵢ²)·ûᵢ', [['F₀', 'forza totale sulla carica q₀'], ['qᵢ', 'una delle altre cariche, con il suo segno'], ['rᵢ', 'distanza fra qᵢ e q₀'], ['ûᵢ', 'versore che va da qᵢ verso q₀']]],
 ['p', 'La parola importante è <b>vettoriale</b>. Due forze da 3 N possono dare 6 N, 0 N o qualunque valore in mezzo: dipende dall’angolo.'],
 ['h', 'Come si procede'],
 ['p', '<b>1.</b> Disegna le cariche e isola quella su cui vuoi la forza. <b>2.</b> Per ognuna delle altre traccia la freccia, verso l’esterno se respinge, verso l’interno se attrae. <b>3.</b> Calcola i moduli con Coulomb, senza segni. <b>4.</b> Scomponi lungo x e y mettendo i segni che vedi nel disegno. <b>5.</b> Somma le componenti.'],
 ['p', 'Mettere i segni guardando il disegno evita l’errore più comune, cioè contarli due volte.'],
 ['fig', figSomma(), 'q₀ è attratta da tutte e due le cariche negative. Le due forze sono perpendicolari e la risultante è la diagonale del rettangolo.'],
 ['es', 'Triangolo rettangolo', 'q₀ = +2,0 μC è nell’origine. q₁ = −4,0 μC è in (0,30 m, 0), q₂ = −3,0 μC è in (0, 0,30 m). Trova la forza su q₀.', ['F₁ = ' + CO + ' · (2,0 · 10⁻⁶) · (4,0 · 10⁻⁶)/0,30² = 0,80 N, verso +x perché attrae.', 'F₂ = ' + CO + ' · (2,0 · 10⁻⁶) · (3,0 · 10⁻⁶)/0,30² = 0,60 N, verso +y.', 'Le componenti sono 0,80 N e 0,60 N. Il modulo è √(0,80² + 0,60²) = 1,0 N.', 'L’angolo con l’asse x ha tangente 0,60/0,80 = 0,75: circa 37°.'], '1,0 N, inclinata di 37° sopra l’asse x.'],
 ['h', 'Il punto in cui la forza è nulla'],
 ['p', 'Una domanda frequente: dove metto una carica perché resti ferma? Serve un punto in cui le spinte siano opposte e uguali. Con due cariche dello stesso segno il punto sta <b>fra</b> loro, più vicino alla più piccola. Con segni opposti sta <b>fuori</b>, dalla parte della più piccola in modulo.'],
 ['es', 'Equilibrio fra +q e +4q', '+q è in x = 0, +4q è in x = d. Trova il punto fra le due in cui una carica non sente forza.', ['Le due forze devono avere lo stesso modulo: 1/x² = 4/(d − x)².', 'Prendo la radice, tenendo il segno giusto perché 0 < x < d: 1/x = 2/(d − x).', 'Quindi d − x = 2x, cioè x = d/3.'], 'x = d/3. La carica messa lì è scomparsa dai conti: il punto dipende solo dalle altre due.'],
 ['err', 'Sommare i moduli. Nell’esempio del triangolo 0,80 + 0,60 farebbe 1,4 N, ma le due forze tirano in direzioni diverse e la risultante è 1,0 N.'],
 ['ricorda', ['Le coppie non si disturbano: calcola una forza alla volta.', 'Si sommano le componenti, non i moduli.', 'I segni delle cariche servono per il verso; poi usa i moduli.', 'Sfrutta la simmetria: spesso una componente si cancella.']],
 ['prova', [['Una carica è al centro di un quadrato con quattro cariche uguali nei vertici. Forza su di lei?', 'Zero: le forze si cancellano a coppie.'], ['Due forze di 5 N formano un angolo di 90°. Risultante?', '√(5² + 5²) = 7,1 N.'], ['Tre cariche +q in fila, distanti d. Forza su quella in fondo?', 'kq²/d² + kq²/(4d²) = 5kq²/(4d²), verso l’esterno.']]]
] },

'e1b-1': { domanda: 'Come fa una carica a sapere che ce n’è un’altra a un metro di distanza?', pezzi: [
 ['p', 'La risposta moderna è: non lo sa. Sente soltanto ciò che c’è <b>nel punto in cui si trova</b>. La prima carica modifica lo spazio intorno a sé, creando in ogni punto un vettore. La seconda reagisce al vettore che trova lì. Quel vettore è il <b>campo elettrico</b>.'],
 ['p', 'Pensa alla temperatura in una stanza: ogni punto ha il suo valore, anche se non hai un termometro lì. Il campo è uguale, solo che a ogni punto è associato un vettore. In Analisi II li hai chiamati <a href="#m/analisi_ii/b6/teoria/v6a-1">campi vettoriali</a>.'],
 ['h', 'La definizione'],
 ['p', 'Per misurarlo metti nel punto una piccola carica di prova q₀, misuri la forza e dividi per q₀.'],
 ['f', 'E = F/q₀', [['E', 'campo elettrico nel punto, in N/C'], ['F', 'forza che sente la carica di prova'], ['q₀', 'carica di prova, tanto piccola da non spostare le cariche che creano il campo']]],
 ['p', 'Dividendo per q₀ resta qualcosa che dipende solo dalle <b>sorgenti</b> e dal punto. Se raddoppi q₀ raddoppia anche F, e il rapporto non cambia. Una volta noto E, la forza su qualunque carica q si trova al contrario: F = qE. Se q è negativa, la forza è opposta al campo.'],
 ['h', 'Il campo di una carica puntiforme'],
 ['f', 'E = k·(q/r²)·û', [['q', 'carica che crea il campo, con il segno'], ['r', 'distanza dalla carica al punto'], ['û', 'versore dalla carica verso il punto']]],
 ['fig', figProva(), 'Il campo di una carica positiva esce in tutte le direzioni e si indebolisce come 1/r². Per una negativa tutte le frecce si girano verso il centro.'],
 ['p', 'Con più cariche vale la sovrapposizione: in ogni punto sommi i vettori delle singole cariche. Una carica <b>non sente il proprio campo</b>: quando calcoli la forza su q usa il campo di tutte le altre.'],
 ['es', 'Due cariche, un punto', 'q₁ = +8,0 nC è in x = 0, q₂ = +12 nC è in x = 4,0 m. Quanto vale il campo in x = 7,0 m? E la forza su un elettrone messo lì?', ['Il punto dista 7,0 m da q₁ e 3,0 m da q₂. Tutti e due i campi vanno verso +x.', 'E₁ = ' + CO + ' · 8,0 · 10⁻⁹/7,0² = 1,47 N/C.', 'E₂ = ' + CO + ' · 12 · 10⁻⁹/3,0² = 11,99 N/C.', 'Il totale è 1,47 + 11,99 = 13,5 N/C, verso +x.', 'Sull’elettrone F = 1,60 · 10⁻¹⁹ · 13,5 = 2,2 · 10⁻¹⁸ N, verso −x.'], '13,5 N/C verso destra; 2,2 · 10⁻¹⁸ N verso sinistra.'],
 ['p', 'Il campo non è solo un trucco per fare meno conti. Se sposti di colpo una carica, le altre se ne accorgono dopo un certo tempo, quello che serve alla luce per arrivare. In quell’intervallo è il campo a portare energia. Lo vedrai con le <b>equazioni di Maxwell</b>, nell’ultimo blocco.'],
 ['err', 'Scrivere E = F/q₀ e concludere che il campo diminuisce se aumenti q₀. Cresce anche F nello stesso rapporto: E in quel punto non cambia.'],
 ['ricorda', ['E = F/q₀, in N/C. La forza su q è qE.', 'Il campo esce dalle cariche positive, entra nelle negative.', 'E dipende dalle sorgenti e dal punto, non dalla carica che ci metti.', 'I campi si sommano come vettori.']],
 ['prova', [['In un punto E = 200 N/C verso l’alto. Forza su q = −3 nC?', '200 · 3 · 10⁻⁹ = 6 · 10⁻⁷ N, verso il basso.'], ['A 1 m da una carica il campo è 36 N/C. A 3 m?', '36/9 = 4 N/C.'], ['Fra due cariche +q uguali, nel punto di mezzo, quanto vale E?', 'Zero: i due campi sono uguali e opposti.']]]
] },

'e1b-2': { domanda: 'Come disegni un vettore in ogni punto dello spazio senza riempire il foglio di frecce?', pezzi: [
 ['p', 'Unisci le frecce. Parti da un punto, fai un passetto nella direzione del campo, guarda il campo nel nuovo punto, fai un altro passetto. La curva che ottieni è una <b>linea di forza</b>, o linea di campo.'],
 ['p', 'Per costruzione, in ogni punto il campo è <b>tangente</b> alla linea che passa di lì. E dove le linee sono fitte il campo è intenso.'],
 ['fig', figLinee([[-1, 0, 1], [1, 0, -1]], 14, 'Linee di forza di una carica positiva e una negativa uguali: escono dalla prima ed entrano nella seconda.', 2.6, 1.9), 'Cariche opposte e uguali. Fra le due le linee sono fitte: lì i due campi si sommano nello stesso verso.'],
 ['h', 'Le regole'],
 ['p', '<b>1.</b> Le linee escono dalle cariche positive ed entrano in quelle negative. Possono anche partire o finire all’infinito. <b>2.</b> Attorno a una carica isolata sono disposte in modo uniforme. <b>3.</b> Il numero di linee che esce o entra è proporzionale alla carica. <b>4.</b> Non si incrociano mai.'],
 ['p', 'La quarta regola si capisce subito: in un incrocio ci sarebbero due tangenti, quindi due campi nello stesso punto. Il campo invece è uno solo. L’unica eccezione apparente sono i punti in cui E = 0.'],
 ['f', 'N₁/N₂ = |q₁|/|q₂|', [['N₁, N₂', 'linee che escono o entrano nelle due cariche, nello stesso disegno'], ['q₁, q₂', 'le due cariche']]],
 ['fig', figLinee([[-1, 0, 1], [1, 0, 1]], 14, 'Linee di forza di due cariche positive uguali: si allontanano e lasciano vuoto il punto di mezzo.', 2.6, 1.9), 'Cariche uguali e positive. Nel punto di mezzo il campo è zero e le linee girano al largo.'],
 ['h', 'Perché la fittezza dà il modulo'],
 ['p', 'Da una carica escono N linee. A distanza r attraversano una sfera di area 4πr², quindi ce ne sono N/(4πr²) per metro quadro. Va come 1/r², esattamente come il campo. Se la legge di Coulomb avesse un esponente diverso da 2, questo disegno non funzionerebbe. È il seme della legge di Gauss.'],
 ['es', 'Leggere un disegno', 'In un disegno da una carica A escono 12 linee. In una carica B ne entrano 4. A vale +6 nC. Trova B e di’ che cosa vedi da molto lontano.', ['Da A escono, quindi A è positiva. In B entrano, quindi B è negativa.', 'Il rapporto è 4/12 = 1/3, quindi |B| = 6/3 = 2 nC.', 'La carica totale è 6 − 2 = 4 nC.', 'Delle 12 linee, 4 finiscono su B e 12 − 4 = 8 vanno all’infinito.'], 'B = −2 nC. Da lontano il sistema sembra una sola carica di +4 nC, con 8 linee che escono in tutte le direzioni.'],
 ['p', 'Una linea di forza <b>non è una traiettoria</b>. Il campo dà la direzione della forza, quindi dell’accelerazione, non della velocità. Una carica che parte ferma segue la linea solo se questa è dritta. In curva l’inerzia la porta fuori.'],
 ['err', 'Dire che fra una linea e l’altra il campo è zero. Le linee disegnate sono una scelta: il campo c’è in ogni punto, e per ogni punto passa una linea.'],
 ['ricorda', ['Tangente alla linea = direzione di E.', 'Linee fitte = campo intenso.', 'Dal + al −, oppure all’infinito.', 'Linea di forza e traiettoria sono cose diverse.']],
 ['prova', [['Linee dritte, parallele ed equidistanti: che campo è?', 'Uniforme: stessa direzione e stesso modulo ovunque.'], ['In un disegno due linee si incrociano in un punto con E ≠ 0. Che cosa concludi?', 'Il disegno è sbagliato.'], ['Da A escono 10 linee e in B ne entrano 10. Carica totale?', 'Zero: B ha la carica opposta di A.']]]
] },

'e1b-3': { domanda: 'Un elettrone entra di lato fra due piastre cariche. Dove esce?', pezzi: [
 ['p', 'Hai già risolto questo problema in Fisica I. Fra due piastre grandi e vicine il campo è quasi uniforme. Forza costante vuol dire accelerazione costante: è il <a href="#m/fisica/b2/teoria/c3-2">moto del proiettile</a>, con un’accelerazione diversa da g.'],
 ['f', 'a = qE/m', [['a', 'accelerazione della particella'], ['q', 'carica, con il segno: se è negativa a è opposta a E'], ['E', 'campo elettrico uniforme'], ['m', 'massa della particella']]],
 ['p', 'C’è una differenza importante dal caso della gravità. Lì la massa si semplificava e tutti i corpi cadevano uguale. Qui no: conta il rapporto q/m. Elettrone e protone nello stesso campo sentono forze uguali in modulo, ma l’elettrone accelera circa 1800 volte di più.'],
 ['h', 'Lungo il campo: moto rettilineo'],
 ['p', 'Se la particella parte ferma, o si muove già lungo E, usi le formule del moto uniformemente accelerato. Per esempio v² = v₀² + 2a·Δx.'],
 ['h', 'Di traverso al campo: parabola'],
 ['p', 'La velocità iniziale v₀ è lungo x, il campo lungo y. Lungo x non agisce niente, quindi x = v₀t. Lungo y si parte da fermi con accelerazione a, quindi y = at²/2. Ricavi t dalla prima e lo metti nella seconda.'],
 ['f', 'y = (qE/2m)·(x²/v₀²)', [['y', 'spostamento lungo il campo'], ['x', 'distanza percorsa lungo la direzione iniziale'], ['v₀', 'velocità con cui la particella entra']]],
 ['fig', figMoto(), 'Il campo va verso l’alto, dalla piastra positiva alla negativa. L’elettrone è negativo e devia verso il basso. Fuori dalle piastre prosegue in linea retta.'],
 ['es', 'Deviazione di un elettrone', 'Un elettrone entra a v₀ = 2,0 · 10⁷ m/s parallelo a piastre lunghe L = 4,0 cm. Il campo è 5,0 · 10³ N/C. Trova lo spostamento all’uscita e l’angolo.', ['a = 1,60 · 10⁻¹⁹ · 5,0 · 10³/(9,11 · 10⁻³¹) = 8,8 · 10¹⁴ m/s².', 'Tempo fra le piastre: t = 0,040/(2,0 · 10⁷) = 2,0 · 10⁻⁹ s.', 'Spostamento: 8,8 · 10¹⁴ · (2,0 · 10⁻⁹)²/2 = 1,8 · 10⁻³ m.', 'Velocità lungo il campo: 8,8 · 10¹⁴ · 2,0 · 10⁻⁹ = 1,8 · 10⁶ m/s.', 'Tangente dell’angolo: 1,8 · 10⁶/(2,0 · 10⁷) = 0,09, cioè circa 5°.'], '1,8 mm dalla parte opposta al campo; esce inclinato di circa 5°.'],
 ['h', 'E il peso?'],
 ['p', 'Per un elettrone in 5000 N/C l’accelerazione è quasi 10¹⁴ volte g. Il peso si trascura senza pensarci. Per una gocciolina o una pallina appesa a un filo, invece, i due effetti possono essere confrontabili: se il testo dà la massa in grammi, metti anche mg.'],
 ['p', 'Un controllo utile: le velocità devono restare molto sotto 3 · 10⁸ m/s. Sopra un decimo di quel valore la meccanica di Newton comincia a non bastare. Un elettrone ci arriva in fretta.'],
 ['err', 'Continuare la parabola fuori dalle piastre. Lì il campo è circa zero, quindi l’accelerazione è zero: la particella va dritta con la velocità che aveva all’uscita.'],
 ['ricorda', ['Campo uniforme = accelerazione costante, a = qE/m.', 'Di traverso: parabola, come un proiettile.', 'Carica negativa: accelera contro il campo.', 'Conta q/m: la massa non si semplifica.']],
 ['prova', [['Protone ed elettrone partono fermi nello stesso campo e percorrono la stessa distanza. Chi ha più energia cinetica alla fine?', 'La stessa: il lavoro è qEd in modulo per tutti e due.'], ['Raddoppi v₀. Lo spostamento all’uscita diventa?', 'Un quarto: va come 1/v₀².'], ['Una pallina di 2,0 g con q = 4,0 μC sta sospesa ferma. Quanto vale E?', 'qE = mg, quindi 2,0 · 10⁻³ · 9,81/(4,0 · 10⁻⁶) = 4,9 · 10³ N/C, verso l’alto.']]]
] },

'e1b-4': { domanda: 'La molecola d’acqua è neutra. Perché allora sente un campo elettrico?', pezzi: [
 ['p', 'Perché la carica è zero in totale, ma non è distribuita in modo simmetrico: un lato è un po’ positivo, l’altro un po’ negativo. Il modello più semplice è il <b>dipolo</b>: due cariche opposte, +q e −q, a distanza fissa d.'],
 ['f', 'p = q·d', [['p', 'momento di dipolo, in C·m: è un vettore'], ['q', 'modulo di ciascuna carica'], ['d', 'vettore che va dalla carica negativa alla positiva']]],
 ['p', 'Attento al verso: p va dal <b>meno al più</b>, al contrario delle linee di campo fra le due cariche. Da lontano q e d separatamente non si riescono a distinguere: conta solo il loro prodotto.'],
 ['h', 'Il campo lontano'],
 ['p', 'Visto da lontano, il dipolo ha due cariche opposte quasi nello stesso posto. I loro campi quasi si cancellano, e quello che resta è la piccola differenza. Mettiti sull’asse, a distanza r dal centro, con r molto più grande di d.'],
 ['f', 'E = kq/(r − d/2)² − kq/(r + d/2)² ≈ 2kp/r³', [['r', 'distanza dal centro del dipolo'], ['r − d/2', 'distanza dalla carica positiva'], ['r + d/2', 'distanza dalla carica negativa'], ['≈', 'la differenza vale 2rd/r⁴ per r molto maggiore di d']]],
 ['p', 'Ecco perché decresce come 1/r³, più in fretta di una carica sola. Nel piano di mezzo, a distanza r dal centro, il campo vale la metà, kp/r³, ed è opposto a p.'],
 ['h', 'Un dipolo in un campo uniforme'],
 ['p', 'Sulle due cariche agiscono +qE e −qE. La somma è zero: il dipolo <b>non trasla</b>. Le due forze però sono applicate in punti diversi, quindi formano una coppia che lo fa <b>ruotare</b> finché p si allinea con E.'],
 ['fig', figCoppia(), 'La coppia gira p verso la direzione del campo. Quando p ed E sono paralleli il momento è zero.'],
 ['f', 'τ = p × E ,   U = −p·E', [['τ', 'momento delle forze; in modulo pE sen θ'], ['θ', 'angolo fra p ed E'], ['U', 'energia potenziale, −pE cos θ, con lo zero scelto a θ = 90°']]],
 ['p', 'U è minima quando p è parallelo a E: quello è l’equilibrio stabile. È massima quando p è opposto: lì il momento è zero, ma basta un soffio per farlo girare. È il prodotto vettoriale dei <a href="#m/fisica/b7/teoria/c9-3">momenti delle forze</a> di Fisica I.'],
 ['es', 'Coppia ed energia', 'Un dipolo ha q = 2,0 nC e d = 3,0 mm. È in un campo di 5,0 · 10⁴ N/C, a 30° dal campo. Trova momento, energia e lavoro per portarlo a 90°.', ['p = 2,0 · 10⁻⁹ · 3,0 · 10⁻³ = 6,0 · 10⁻¹² C·m.', 'pE = 6,0 · 10⁻¹² · 5,0 · 10⁴ = 3,0 · 10⁻⁷ J.', 'τ = 3,0 · 10⁻⁷ · 0,5 = 1,5 · 10⁻⁷ N·m.', 'U = −3,0 · 10⁻⁷ · 0,866 = −2,6 · 10⁻⁷ J.', 'A 90° l’energia è 0: il lavoro da fare è 0 − (−2,6 · 10⁻⁷), cioè +2,6 · 10⁻⁷ J.'], 'τ = 1,5 · 10⁻⁷ N·m, U = −2,6 · 10⁻⁷ J, lavoro 2,6 · 10⁻⁷ J.'],
 ['h', 'Se il campo non è uniforme'],
 ['p', 'Allora le due forze non sono più uguali e resta una risultante. Un dipolo allineato viene tirato <b>verso la zona in cui il campo è più intenso</b>. Così una bacchetta carica attira la carta neutra: prima ne separa un po’ le cariche, creando dipoli, e poi li attira. Dipoli creati dal campo si chiamano <b>indotti</b>; quelli che ci sono sempre, come nell’acqua, <b>permanenti</b>. Tornano nel Blocco 4 con i dielettrici.'],
 ['err', 'Disegnare p dal più al meno. Con il verso sbagliato cambiano segno il momento, l’energia e l’equilibrio stabile.'],
 ['ricorda', ['p va dal meno al più.', 'Lontano: 2kp/r³ sull’asse, kp/r³ nel piano di mezzo.', 'Campo uniforme: forza zero, momento pE sen θ.', 'Stabile con p parallelo a E: U = −pE.']],
 ['prova', [['Sull’asse, a distanza doppia, il campo del dipolo diventa?', 'Otto volte più piccolo.'], ['Con p perpendicolare a E, quanto valgono τ e U?', 'τ = pE, il massimo; U = 0.'], ['Lavoro per girare p da allineato a opposto?', 'pE − (−pE) = 2pE.']]]
] },

'e1c-1': { domanda: 'Una sbarretta contiene miliardi di miliardi di elettroni. Come sommi i loro campi?', pezzi: [
 ['p', 'Non uno per uno. Tratti la carica come se fosse spalmata, come la vernice: dici quanta ce n’è per metro, per metro quadro o per metro cubo. Poi tagli il corpo in pezzetti così piccoli da sembrare cariche puntiformi, e sommi. La somma di infiniti pezzetti è un integrale.'],
 ['tab', ['Dove sta la carica', 'Densità', 'Unità', 'Pezzetto dq'], [['lungo un filo', 'λ', 'C/m', 'λ dl'], ['su una superficie', 'σ', 'C/m²', 'σ dA'], ['in un volume', 'ρ', 'C/m³', 'ρ dV']]],
 ['f', 'E = ∫ k·(dq/r²)·û', [['dq', 'carica del pezzetto'], ['r', 'distanza dal pezzetto al punto in cui vuoi il campo: cambia da un pezzetto all’altro'], ['û', 'versore dal pezzetto al punto: cambia anche lui']]],
 ['p', 'L’integrale di un vettore non si fa in un colpo: si fa una componente alla volta. Prima però conviene guardare la <b>simmetria</b>, che spesso cancella una componente intera.'],
 ['h', 'I passi, sempre gli stessi'],
 ['p', '<b>1.</b> Disegna e scegli gli assi. <b>2.</b> Scegli un pezzetto generico e scrivi dq. <b>3.</b> Scrivi r e il coseno dell’angolo in funzione della variabile. <b>4.</b> Guarda quale componente si cancella. <b>5.</b> Integra. <b>6.</b> Controlla: da lontano deve venire kQ/r².'],
 ['fig', figFilo(), 'Punto sull’asse della sbarretta. I pezzetti a destra e a sinistra danno componenti orizzontali opposte: resta solo quella verticale.'],
 ['es', 'Punto sul prolungamento', 'Una sbarretta lunga L ha carica Q uniforme. Trova il campo in un punto sul suo prolungamento, a distanza d dall’estremo più vicino.', ['La densità è λ = Q/L. Metto l’origine nel punto: i pezzetti stanno a distanza x, da d a d + L.', 'Tutti i campi hanno la stessa direzione, quindi sommo i moduli: E = ∫ kλ dx/x² fra d e d + L.', 'La primitiva di 1/x² è −1/x. Resta kλ·(1/d − 1/(d + L)).', 'La parentesi vale L/(d(d + L)). Con λL = Q ottengo E = kQ/(d(d + L)).'], 'E = kQ/(d(d + L)), diretto via dalla sbarretta se Q > 0. Per d molto grande diventa kQ/d².'],
 ['h', 'Punto di fianco, a metà'],
 ['p', 'Il punto è a distanza y dal centro della sbarretta. Un pezzetto in x ha dq = λ dx e distanza r = √(x² + y²). Prendo solo la componente verticale, quindi moltiplico per y/r. L’integrale di y/(x² + y²)^{3/2} dà x/(y·√(x² + y²)): lo verifichi derivando.'],
 ['f', 'E = kQ/(y·√(y² + (L/2)²))', [['y', 'distanza dalla sbarretta, sull’asse'], ['L', 'lunghezza della sbarretta'], ['Q', 'carica totale']]],
 ['p', 'Se la sbarretta diventa lunghissima, y² si trascura rispetto a (L/2)² e resta E = 2kλ/y. È il campo del <b>filo infinito</b>: va come 1/y, non come 1/y². Nel Blocco 2 lo ritrovi in due righe.'],
 ['es', 'Numeri', 'Una sbarretta di 20 cm ha carica 4,0 nC. Trova il campo a 10 cm dall’estremo, sul prolungamento, e a 10 cm dal centro, di fianco.', ['Sul prolungamento: ' + CO + ' · 4,0 · 10⁻⁹/(0,10 · 0,30) = 1,2 · 10³ N/C.', 'Di fianco √(0,10² + 0,10²) = 0,141 m.', 'Quindi ' + CO + ' · 4,0 · 10⁻⁹/(0,10 · 0,141) = 2,6 · 10³ N/C.'], '1,2 · 10³ N/C e 2,6 · 10³ N/C.'],
 ['err', 'Mettere tutta la carica nel centro della sbarretta. Nel primo caso daresti ' + CO + ' · 4,0 · 10⁻⁹/0,20² = 899 N/C, troppo poco: i pezzi vicini contano più di quelli lontani, perché c’è il quadrato.'],
 ['ricorda', ['dq = λ dl, σ dA oppure ρ dV.', 'r e la direzione cambiano da pezzetto a pezzetto: stanno dentro l’integrale.', 'Prima la simmetria, poi l’integrale.', 'Filo infinito: E = 2kλ/y = λ/(2πε₀y).']],
 ['prova', [['Una sbarretta di 0,50 m ha 10 nC. Quanto vale λ?', '10/0,50 = 20 nC/m.'], ['Ti sposti dal doppio della distanza da un filo infinito. Il campo?', 'Si dimezza.'], ['Metà sbarretta ha +Q, l’altra metà −Q. Sull’asse, di fianco, quale componente resta?', 'Quella parallela alla sbarretta: ora sono le verticali a cancellarsi.']]]
] },

'e1c-2': { domanda: 'Al centro di un anello carico il campo è zero, lontano è zero. In mezzo che cosa succede?', pezzi: [
 ['p', 'Se vale zero ai due estremi e in mezzo no, da qualche parte c’è un massimo. L’anello è il caso più facile di distribuzione continua, perché tutti i pezzetti sono alla stessa distanza dal punto. Ed è il mattone con cui costruisci il disco.'],
 ['h', 'Il conto'],
 ['p', 'Anello di raggio R e carica Q, punto P sull’asse a quota z. Ogni pezzetto dista √(z² + R²) e dà un contributo inclinato. Il pezzetto dall’altra parte del diametro dà un contributo con la componente laterale opposta. Resta solo la parte lungo l’asse.'],
 ['fig', figAnello(), 'I contributi di due pezzetti opposti sono le due frecce azzurre. La somma è lungo l’asse.'],
 ['p', 'La parte lungo l’asse si ottiene moltiplicando per il coseno dell’angolo, che è z/√(z² + R²). Tutto è costante lungo l’anello, quindi esce dall’integrale e resta ∫ dq = Q.'],
 ['f', 'E(z) = kQz/(z² + R²)^{3/2}', [['z', 'coordinata del punto sull’asse, con segno: sotto l’anello il campo si gira'], ['R', 'raggio dell’anello'], ['Q', 'carica totale'], ['3/2', 'due mezzi vengono da 1/r², un mezzo dal coseno']]],
 ['h', 'I casi limite'],
 ['p', '<b>Al centro</b>, z = 0: E = 0, per simmetria. <b>Lontano</b>, z molto maggiore di R: R² si trascura, (z²)^{3/2} = z³ e resta kQ/z². L’anello sembra un punto. <b>Vicino al centro</b>, z molto minore di R: E ≈ kQz/R³, proporzionale a z.'],
 ['p', 'Il massimo si trova con la <a href="#m/analisi/b8/teoria/l52-1">derivata</a>. Il numeratore della derivata è (z² + R²) − 3z² = R² − 2z²: si annulla per z = R/√2.'],
 ['es', 'Campo massimo', 'Un anello ha R = 5,0 cm e Q = 10 nC. Trova dove il campo è massimo, quanto vale e quanto vale a 5,0 cm dal centro.', ['z = 5,0/√2 = 3,54 cm.', 'Lì z² + R² = 1,5·R², quindi E = kQ/(R²) · 2/(3√3).', 'kQ/R² = ' + CO + ' · 10 · 10⁻⁹/0,050² = 3,60 · 10⁴ N/C.', 'Il massimo è 3,60 · 10⁴ · 0,385 = 1,39 · 10⁴ N/C.', 'Per z = R il fattore è 1/2^{3/2}, cioè 0,354: 3,60 · 10⁴ · 0,354 = 1,27 · 10⁴ N/C.'], '1,39 · 10⁴ N/C a 3,5 cm; 1,27 · 10⁴ N/C a 5,0 cm.'],
 ['h', 'Una carica che oscilla'],
 ['p', 'Metti sull’asse una carica di segno opposto all’anello. Vicino al centro sente una forza −(kQq/R³)·z: proporzionale allo spostamento e diretta verso il centro. È una molla, con costante elastica kQq/R³. La carica oscilla avanti e indietro attraverso l’anello con periodo 2π√(m/costante), come nel <a href="#m/fisica/b5/teoria/c7-1">moto con la molla</a>.'],
 ['p', 'Questa coppia, anello e carica sull’asse, compare in una prova del 2020 nella versione rovesciata: la carica è fissa e si muove l’anello. La forza ha lo stesso modulo, per la terza legge di Newton.'],
 ['err', 'Dire che al centro il campo è kQ/R² perché tutta la carica dista R. Stai sommando i moduli. Le direzioni sono opposte a due a due e la somma è zero.'],
 ['ricorda', ['E(z) = kQz/(z² + R²)^{3/2}.', 'Zero al centro, massimo in R/√2, come un punto da lontano.', 'Il fattore z viene dal coseno.', 'Carica opposta vicino al centro: moto armonico.']],
 ['prova', [['Metà anello ha +Q/2, l’altra metà −Q/2. Campo sull’asse lungo z?', 'Zero: i contributi lungo z si cancellano. Resta una componente laterale.'], ['Quanto vale E in z = −R rispetto a z = R?', 'È opposto, con lo stesso modulo.'], ['Per z = 10R, di quanto sbagli usando kQ/z²?', 'Il fattore è 1/(1 + 1/100)^{3/2} = 0,985: circa 1,5% in più del vero.']]]
] },

'e1c-3': { domanda: 'Ti allontani da una grande lastra carica. Perché il campo non diminuisce?', pezzi: [
 ['p', 'Mentre ti allontani, ogni pezzetto conta meno, come 1/r². Però ne «vedi» di più: i pezzetti lontani, che prima spingevano di lato e si cancellavano, adesso spingono nella direzione giusta. Per una lastra infinita i due effetti si compensano esattamente.'],
 ['p', 'Per dimostrarlo parti dal disco e lo tagli in <b>anelli</b>. Il campo di un anello lo conosci già.'],
 ['h', 'Dal disco agli anelli'],
 ['p', 'Un anello di raggio r e spessore dr ha area 2πr dr, quindi carica dq = σ·2πr dr. Sull’asse, a distanza z, dà k·z·dq/(z² + r²)^{3/2}. Sommi da r = 0 a r = R. L’integrale di r/(z² + r²)^{3/2} è −1/√(z² + r²).'],
 ['f', 'E = (σ/2ε₀)·(1 − z/√(z² + R²))', [['σ', 'densità superficiale di carica, in C/m²'], ['z', 'distanza dal disco lungo l’asse, positiva'], ['R', 'raggio del disco'], ['ε₀', 'costante dielettrica del vuoto; ho usato 2πk = 1/(2ε₀)']]],
 ['fig', figDisco(), 'Vicino al disco il campo è quello del piano infinito. Da lontano la curva si appoggia a quella di una carica puntiforme.'],
 ['h', 'Il piano infinito'],
 ['p', 'Se R è molto più grande di z, la frazione va a zero e resta un numero che non dipende dalla distanza.'],
 ['f', 'E = σ/(2ε₀)', [['σ', 'densità di carica del piano'], ['2', 'il campo esce da due lati: metà per parte']]],
 ['p', 'Nessuna lastra è infinita. La formula vale vicino alla lastra e lontano dai bordi. A distanza un decimo del raggio l’errore è già circa il 10%.'],
 ['p', 'Il campo esce dal piano se σ > 0, da tutte e due le parti. Attraversando la superficie, quindi, passa da σ/(2ε₀) in un verso a σ/(2ε₀) nel verso opposto: <b>salta di σ/ε₀</b>. Questo salto vale per qualunque superficie carica, anche curva, e lo userai spesso.'],
 ['h', 'Due piani paralleli'],
 ['p', 'Metti di fronte un piano con +σ e uno con −σ. Fra i due i campi vanno nello stesso verso e si sommano. Fuori sono opposti e si cancellano.'],
 ['f', 'E = σ/ε₀ fra i piani ,   E = 0 fuori', [['σ', 'modulo della densità su ciascun piano']]],
 ['p', 'È il <b>condensatore piano</b>, il modo più semplice per avere un campo uniforme. Lo userai nel Blocco 4.'],
 ['es', 'Disco e piano a confronto', 'Un disco di raggio 4,0 cm ha σ = 20 nC/m². Trova il campo a 3,0 cm sull’asse e confrontalo con quello del piano infinito.', ['Piano: 20 · 10⁻⁹/(2 · 8,85 · 10⁻¹²) = 1,13 · 10³ N/C.', '√(3,0² + 4,0²) = 5,0 cm, quindi la parentesi vale 1 − 3,0/5,0 = 0,40.', 'Disco: 1,13 · 10³ · 0,40 = 452 N/C.'], '452 N/C: il 40% del valore del piano. A 3 cm da un disco di 4 cm di raggio l’approssimazione del piano infinito non va bene.'],
 ['h', 'Controllo da lontano'],
 ['p', 'Per z molto maggiore di R la parentesi deve diventare piccola. Scrivi z/√(z² + R²) come (1 + R²/z²)^{−1/2} e usa lo <a href="#m/analisi/b6/teoria/l35-1">sviluppo di Taylor</a>: circa 1 − R²/(2z²). Allora E ≈ σR²/(4ε₀z²). Con Q = σπR² diventa Q/(4πε₀z²): la carica puntiforme, come deve.'],
 ['err', 'Usare σ/ε₀ per un piano solo. Il valore σ/ε₀ è quello fra <b>due</b> piani opposti, oppure appena fuori da un conduttore. Per un piano isolato c’è il 2 a denominatore.'],
 ['ricorda', ['Piano infinito: σ/(2ε₀), uguale a ogni distanza.', 'Due piani opposti: σ/ε₀ dentro, 0 fuori.', 'Attraversando una carica superficiale E salta di σ/ε₀.', 'Il disco si costruisce sommando anelli.']],
 ['prova', [['Due piani con la stessa densità +σ. Campo fra i due e fuori?', 'Zero in mezzo, σ/ε₀ fuori.'], ['Disco con un foro centrale di raggio a: come trovi il campo sull’asse?', 'Integri gli anelli da a a R, oppure sottrai al disco grande quello piccolo.'], ['Che densità serve per avere 1000 N/C vicino a una lastra isolata?', '2 · 8,85 · 10⁻¹² · 1000 = 1,77 · 10⁻⁸ C/m².']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
