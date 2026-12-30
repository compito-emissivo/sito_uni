/* Teoria del Blocco 13 di algebra · settimane 17 e 18 (matrici simmetriche, teorema spettrale, forme quadratiche, segnatura). Fonte: note di D'Adderio 2025/26 p. 108-118.
   Scrittura: ~v = freccia sopra, [[1 2; 3 4]] = matrice (vedi materie/algebra/core/pagine.js). Gli esempi "(costruito)" non vengono dalle note. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, L = T.linea;

function giro(f) { var a = [], i; for (i = 0; i < 60; i++) a.push(f(i * Math.PI / 30)); return a; }
function figAssi() {
 var h = Math.SQRT1_2, e = function (a) { return [Math.cos(a), Math.sin(a)]; }, m = function (a) { var v = e(a); return [2 * v[0] + v[1], v[0] + 2 * v[1]]; };
 return U.piano(330, 262, 165, 122, 34, 'Il cerchio di raggio uno e la sua immagine: un’ellisse con gli assi perpendicolari lungo le due direzioni degli autovettori.', function (p) { var q = function (f) { return giro(f).map(function (v) { return p(v[0], v[1]); }); }; return U.area(q(m), C.ok, 0.12) + U.area(q(e), C.mu, 0.1) + U.li(p(-2.9, -2.9), p(2.9, 2.9), C.s, 1, 1.4) + U.li(p(-1.9, 1.9), p(1.9, -1.9), C.d, 1, 1.4) + U.fr(p(0, 0), p(3 * h, 3 * h), C.s) + U.fr(p(0, 0), p(h, -h), C.d) + U.tx(p(3 * h, 3 * h), 14, 8, 'λ = 3', { c: C.s, b: 1 }) + U.tx(p(1.3, -1.3), 12, 8, 'λ = 1', { c: C.d, b: 1 }) + s(165, 256, 'le due direzioni sono perpendicolari', { a: 'middle' }); }, 26);
}
function figSpet() {
 return U.spazio(330, 240, 140, 142, 40, 'Il piano autospazio di 1 e la retta autospazio di 4, perpendicolare al piano.', [2.4, 3.9, 2.9], function (p) { var c = function (a, b) { return p((a - b) * 0.8, (-a - b) * 0.8, 2 * b * 0.8); }; return U.area([c(1.5, 0.7), c(-1.5, 0.7), c(-1.5, -0.7), c(1.5, -0.7)], C.p, 0.2) + U.li(p(-0.7, -0.7, -0.7), p(3.3, 3.3, 3.3), C.s, 0, 2.4) + U.fr(p(0, 0, 0), p(1.1, 1.1, 1.1), C.s) + U.tx(p(3.3, 3.3, 3.3), 10, 4, 'V₄: retta', { c: C.s, b: 1 }) + s(165, 232, 'V₁: piano perpendicolare a V₄', { a: 'middle', c: C.p, b: 1 }); });
}
function figMat() {
 var q = [['1', '−2', '0'], ['−2', '0', '3'], ['0', '3', '5']];
 return T.svg(330, 192, 'Matrice di una forma quadratica: i coefficienti dei quadrati sulla diagonale, metà dei coefficienti misti nei due posti simmetrici.', q.map(function (r, i) { return s(56, 60 + 42 * i, 'x' + '₁₂₃'[i], { a: 'middle', c: C.p, b: 1 }) + s(103 + 62 * i, 22, 'x' + '₁₂₃'[i], { a: 'middle', c: C.p, b: 1 }) + r.map(function (x, j) { var k = i === j ? C.ok : i + j === 1 ? C.s : i + j === 3 ? C.d : C.mu; return T.riq(76 + 62 * j, 36 + 42 * i, 54, 36, { c: k, f: k, op: 0.14 }) + s(103 + 62 * j, 59 + 42 * i, x, { a: 'middle', c: k, b: 1 }); }).join(''); }).join('') + s(165, 182, 'x₁² − 4x₁x₂ + 6x₂x₃ + 5x₃²', { a: 'middle', b: 1 }));
}
function figSegni() {
 var d = function (alt, t, z, c, h) { return U.piano(190, 200, 95, 90, 34, alt, function (p) { return h(p) + s(95, 188, t, { a: 'middle', c: c, b: 1 }); }, 30); }, el = function (p, r, c) { return U.area(giro(function (a) { return [r * Math.cos(a), r * 0.6 * Math.sin(a)]; }).map(function (v) { return p(v[0], v[1]); }), c, 0.08); };
 var ip = function (p, k, o, c) { var a = [], i, x; for (i = -8; i <= 8; i++) { x = i * 0.15; a.push(o ? p(k * Math.sinh(x), k * Math.cosh(x)) : p(k * Math.cosh(x), k * Math.sinh(x))); } return a.slice(1).map(function (z, j) { return U.li(a[j], z, c, 0, 2); }).join(''); };
 return [d('Livelli di una forma definita positiva: ellissi una dentro l’altra.', 'definita: ellissi', 0, C.ok, function (p) { return el(p, 0.8, C.ok) + el(p, 1.4, C.ok) + el(p, 2, C.ok); }), d('Livelli di una forma indefinita: iperboli in due direzioni diverse.', 'indefinita: iperboli', 0, C.d, function (p) { return ip(p, 1, 0, C.s) + ip(p, -1, 0, C.s) + ip(p, 1, 1, C.p) + ip(p, -1, 1, C.p); })];
}
function figInerzia() {
 var r = function (y, t, v) { return s(20, y + 24, t, { c: C.mu }) + v.map(function (x, i) { var c = x[0] === '−' ? C.d : C.ok; return T.riq(128 + 64 * i, y, 56, 36, { c: c, f: c, op: 0.16 }) + s(156 + 64 * i, y + 24, x, { a: 'middle', c: c, b: 1 }); }).join(''); };
 return T.svg(330, 172, 'La stessa forma in due basi: i numeri sulla diagonale cambiano, i segni no.', r(14, 'base E', ['1', '−3', '10/3']) + r(74, 'base F', ['4', '−12', '30']) + s(165, 142, 'numeri diversi, stessi segni:', { a: 'middle' }) + s(165, 162, 'n₊ = 2, n₋ = 1', { a: 'middle', b: 1 }));
}

SITO.teoria('algebra2', 'b13', U.V({
'd17': { filo: 'Diagonalizzare di solito è una scommessa: a volte gli autovettori non bastano. C’è una famiglia di matrici per cui la scommessa è sempre vinta, e in più gli autovettori si possono scegliere perpendicolari. Sono le simmetriche. Servono subito, perché ogni polinomio di secondo grado ne nasconde una.' },

'd17-1': { domanda: 'Che cosa ha di speciale una matrice uguale alla propria trasposta?', pezzi: [
 ['p', 'Immagina di stirare un foglio di gomma. Una matrice qualunque lo stira e lo storce. Una matrice simmetrica lo stira soltanto, lungo direzioni perpendicolari fra loro, ognuna con il suo fattore (se il fattore è negativo, lungo quella direzione lo ribalta anche). Il disegno qui sotto mostra il caso del piano: un cerchio diventa un’ellisse, e gli assi dell’ellisse sono gli autovettori.'],
 ['fig', figAssi(), 'La matrice è [[2 1; 1 2]]. Il cerchio piccolo ha raggio 1; lungo una direzione si allunga di 3, lungo l’altra resta uguale.'],
 ['f', 'a = a<sup>T</sup>', [['a', 'matrice reale quadrata: <b>simmetrica</b>'], ['su C', 'a uguale alla trasposta <b>coniugata</b>: <b>hermitiana</b>'], ['conseguenza', 'la diagonale di una hermitiana è fatta di numeri reali']]],
 ['p', 'Una matrice simmetrica reale è anche hermitiana, perché coniugare un numero reale non lo cambia. Quindi basta ragionare sulle hermitiane e valgono tutte e due.'],
 ['h', 'La proprietà che fa funzionare tutto'],
 ['f', 'a(x) · y = x · a(y)', [['ipotesi', 'a simmetrica (o hermitiana) e prodotto standard'], ['in parole', 'la matrice può saltare da un fattore all’altro'], ['per una a qualunque', 'dall’altra parte passa la trasposta coniugata']]],
 ['es', 'far saltare la matrice (costruito)', 'a = [[2 2; 2 5]], x = (1, 0), y = (1, 3).', [
  ['a(x) = (2, 2)', 'prima colonna'],
  ['(2, 2) · (1, 3) = 8', 'primo modo'],
  ['a(y) = (8, 17)', '2 + 6 e 2 + 15'],
  ['(1, 0) · (8, 17) = 8', 'secondo modo: stesso numero']],
  'I due conti coincidono per ogni coppia di vettori.'],
 ['h', 'Gli autovalori sono reali'],
 ['p', 'Prendi un autovalore λ, a priori complesso, e un suo autovettore x non nullo. Calcola a(x) · x nei due modi: da una parte esce λ(x · x), dall’altra λ coniugato per (x · x). Poiché x · x è un numero positivo, λ è uguale al suo coniugato: è reale.'],
 ['slide', 'La Proposizione 17.1 delle note dice «matrice in M(C) simmetrica o hermitiana». Per le simmetriche con numeri <b>non reali</b> l’enunciato è falso: [[1 i; i 1]] è uguale alla propria trasposta, ma da (1 − λ)² = −1 escono gli autovalori 1 + i e 1 − i. Le note definiscono simmetriche solo le matrici reali, e con quella definizione tutto torna.'],
 ['h', 'Autovettori di autovalori diversi sono perpendicolari'],
 ['p', 'Stesso trucco con due autovettori: a(x) = λx e a(y) = μy. Facendo saltare la matrice trovi λ(x · y) = μ(x · y). Se λ e μ sono diversi, resta solo x · y = 0.'],
 ['es', 'controllo su un caso (costruito)', 'Autovalori e autovettori di [[2 2; 2 5]].', [
  ['λ² − 7λ + 6 = 0', 'traccia 7, determinante 10 − 4'],
  ['λ = 1 e λ = 6', 'reali, come previsto'],
  ['λ = 1: x + 2y = 0', 'autovettore (2, −1)'],
  ['λ = 6: −4x + 2y = 0', 'autovettore (1, 2)'],
  ['2 − 2 = 0', 'prodotto scalare: perpendicolari']],
  'Il controllo costa una riga e scopre quasi tutti gli errori di conto.'],
 ['idea', 'In R³ questo ti fa risparmiare lavoro. Se conosci due autovettori perpendicolari, il terzo è il loro prodotto vettoriale. Se conosci un autospazio che è un piano, il terzo autovettore è la normale al piano.'],
 ['p', 'Nel caso complesso vale lo stesso, con il prodotto hermitiano. Per esempio [[2 i; −i 2]] è hermitiana, ha traccia 4 e determinante 4 + i² = 3: gli autovalori sono 1 e 3, reali anche se la matrice contiene i.'],
 ['err', 'Pensare che due autovettori qualunque di una simmetrica siano perpendicolari. Vale se gli <b>autovalori sono diversi</b>. Dentro uno stesso autospazio ci sono anche coppie non perpendicolari: lì devi intervenire tu, con Gram-Schmidt.'],
 ['ricorda', ['Simmetrica: a = a<sup>T</sup>, reale.', 'Hermitiana: uguale alla trasposta coniugata.', 'a(x) · y = x · a(y).', 'Autovalori reali.', 'Autovalori diversi: autovettori ortogonali.']],
 ['prova', [['Una hermitiana può avere 3i sulla diagonale?', 'No: 3i dovrebbe essere uguale al suo coniugato, −3i.'], ['a simmetrica con autovettori (1, 1) e (1, 2) per due autovalori diversi. Possibile?', 'No: il prodotto scalare è 3, non 0.'], ['Perché una rotazione di 90° nel piano non può avere matrice simmetrica?', 'Non ha autovalori reali, mentre una simmetrica reale 2 × 2 li ha entrambi.']]]
] },

'd17-2': { domanda: 'Perché con le matrici simmetriche la diagonalizzazione riesce sempre?', pezzi: [
 ['p', 'Con una matrice qualunque il problema è un autospazio troppo piccolo. Con una simmetrica non succede. L’idea: trovi un autovettore, guardi il sottospazio perpendicolare, e ti accorgi che la matrice lo manda in sé stesso. Lì dentro hai di nuovo una simmetrica, più piccola. Ripeti finché hai finito. È l’induzione delle note.'],
 ['f', 'b<sup>−1</sup>ab = b<sup>T</sup>ab diagonale', [['a', 'simmetrica reale n × n: nessun’altra ipotesi'], ['b', '<b>ortogonale</b>: le colonne sono una base ortonormale di autovettori'], ['diagonale', 'autovalori, nell’ordine delle colonne'], ['su C', 'a hermitiana, b unitaria con la trasposta coniugata']]],
 ['p', 'Si chiama <b>teorema spettrale</b>. Dice due cose insieme: gli autovettori bastano sempre, e si possono prendere ortonormali. In R vale anche il contrario: se esiste una base ortonormale di autovettori, la matrice è simmetrica. Infatti da a = bdb<sup>T</sup> trasponendo ritrovi la stessa cosa.'],
 ['h', 'Perché il perpendicolare resta al suo posto'],
 ['p', 'Sia x un autovettore e y ⊥ x. Allora a(y) · x = y · a(x) = λ(y · x) = 0: anche a(y) è perpendicolare a x. Senza simmetria il primo passaggio non si può fare, e infatti il ragionamento crolla.'],
 ['h', 'Il procedimento'],
 ['passi', 'Dalla matrice alla base ortonormale', [['autovalori', 'dal polinomio caratteristico; usa traccia e determinante come controllo'], ['basi degli autospazi', 'risolvi (a − λI)x = 0 per ogni λ'], ['Gram-Schmidt', 'solo <b>dentro</b> gli autospazi di dimensione 2 o più'], ['normalizza', 'dividi ogni vettore per la sua norma'], ['b', 'i vettori in colonna; b<sup>T</sup>ab è già nota, non serve calcolarla']]],
 ['es', 'un autovalore doppio (note, p. 110)', 'a = [[2 1 1; 1 2 1; 1 1 2]]. Trova una base ortonormale di autovettori.', [
  ['λ = 1, 1, 4', 'somma 6, come la traccia'],
  ['λ = 4: (1, 1, 1)', 'ogni riga ha somma 4'],
  ['λ = 1: x + y + z = 0', 'tre equazioni uguali: un piano'],
  ['(1, −1, 0) e (1, 0, −1)', 'base del piano, non ortogonale: il prodotto è 1'],
  ['(1, 0, −1) − (1/2)(1, −1, 0) = (1/2, 1/2, −1)', 'Gram-Schmidt'],
  ['(1, 1, −2)', 'moltiplico per 2: stessa direzione'],
  ['norme: √2, √6, √3', 'per normalizzare']],
  '(1, −1, 0)/√2, (1, 1, −2)/√6, (1, 1, 1)/√3.'],
 ['fig', figSpet(), 'I due autospazi dell’esempio. Fra loro sono già perpendicolari: il lavoro da fare è solo dentro il piano.'],
 ['idea', 'Sull’autovalore doppio hai libertà: qualunque coppia ortonormale del piano va bene. Se il tuo risultato è diverso da quello del prof, controlla che i vettori stiano nell’autospazio e siano ortonormali: possono essere giusti tutti e due.'],
 ['h', 'Tornare indietro'],
 ['p', 'Conoscendo autovalori e autovettori ortonormali p₁, …, p<sub>n</sub> ricostruisci la matrice senza invertire nulla, perché b<sup>−1</sup> = b<sup>T</sup>.'],
 ['f', 'a = λ₁p₁p₁<sup>T</sup> + … + λ<sub>n</sub>p<sub>n</sub>p<sub>n</sub><sup>T</sup>', [['p<sub>k</sub>p<sub>k</sub><sup>T</sup>', 'matrice della proiezione sulla retta di p<sub>k</sub>'], ['ipotesi', 'p₁, …, p<sub>n</sub> ortonormali'], ['lettura', 'proietto su ogni asse e stiro del suo fattore']]],
 ['es', 'ricostruire la matrice (costruito)', 'Autovalore 3 su (1, 1), autovalore −1 su (1, −1).', [
  ['p₁p₁<sup>T</sup> = (1/2)·[[1 1; 1 1]]', 'proiezione sulla prima retta'],
  ['p₂p₂<sup>T</sup> = (1/2)·[[1 −1; −1 1]]', 'proiezione sulla seconda'],
  ['3/2 − 1/2 = 1', 'elementi sulla diagonale'],
  ['3/2 + 1/2 = 2', 'elementi fuori']],
  'a = [[1 2; 2 1]]. Controllo: a(1, 1) = (3, 3).'],
 ['err', 'Trovare una base di autovettori, metterla in colonna e scrivere b<sup>−1</sup> = b<sup>T</sup> senza averla <b>normalizzata</b>. Con vettori solo perpendicolari b<sup>T</sup>ab viene diagonale, ma i numeri sono gli autovalori moltiplicati per le norme al quadrato.'],
 ['ricorda', ['Simmetrica reale: sempre diagonalizzabile.', 'b ortogonale, b<sup>T</sup>ab diagonale.', 'Gram-Schmidt solo dentro gli autospazi.', 'Poi normalizza.', 'Base ortonormale di autovettori ⟺ simmetrica.']],
 ['prova', [['Una simmetrica 3 × 3 ha un solo autovalore, 5. Chi è?', '5I: è diagonalizzabile, quindi b(5I)b<sup>T</sup> = 5I.'], ['Una matrice diagonalizzabile non simmetrica può avere una base ortonormale di autovettori?', 'No, sui reali: esisterebbe b ortogonale e la matrice sarebbe simmetrica.'], ['a simmetrica e a² = 0. Che cosa sai di a?', 'Gli autovalori sono tutti 0 ed è diagonalizzabile: a = 0.']]]
] },

'd17-3': { domanda: 'Che cosa c’entra una matrice con un polinomio di secondo grado?', pezzi: [
 ['p', 'L’energia cinetica, ½mv², la lunghezza al quadrato, x² + y², i termini di secondo grado di una curva: sono tutti polinomi in cui ogni termine ha grado 2. Sotto c’è sempre la stessa struttura, una matrice simmetrica. Trovarla ti dà accesso agli autovalori, cioè alla forma del grafico.'],
 ['h', 'Prima la forma bilineare'],
 ['p', 'Una <b>forma bilineare simmetrica</b> f prende due vettori e dà un numero. È lineare in ciascun posto e f(v, w) = f(w, v). È un prodotto scalare a cui hai tolto l’obbligo di essere positivo. Mettendo due volte lo stesso vettore ottieni la <b>forma quadratica</b>.'],
 ['f', 'q(v) := f(v, v)', [['q', 'forma quadratica associata a f'], ['q(λv)', 'λ²q(v): scala con il quadrato'], ['esempio', 'se f è il prodotto scalare, q(v) = ‖v‖²']]],
 ['h', 'Tornare da q a f'],
 ['p', 'Sembra che passando a q si perda qualcosa, perché guardi solo le coppie uguali. Invece f si recupera tutta: sviluppa q(v + w) = q(v) + 2f(v, w) + q(w) e isola il termine misto.'],
 ['f', 'f(v, w) = ½[q(v + w) − q(v) − q(w)]', [['nome', 'formula di <b>polarizzazione</b>'], ['serve', 'che f sia <b>simmetrica</b>: altrimenti trovi solo la sua parte simmetrica'], ['½', 'il termine misto compare due volte']]],
 ['h', 'La matrice'],
 ['p', 'Fissata una base e₁, …, e<sub>n</sub>, tutto è deciso dai numeri g<sub>ij</sub> = f(e<sub>i</sub>, e<sub>j</sub>). Messi in tabella formano una matrice simmetrica g, e con le coordinate in colonna si scrive:'],
 ['f', 'f(v, w) = x<sup>T</sup>gy<br>q(v) = x<sup>T</sup>gx', [['x, y', 'colonne delle coordinate di v e w'], ['g', 'matrice di f (e di q) in quella base']]],
 ['p', 'In pratica la leggi dal polinomio. Sulla diagonale vanno i coefficienti dei quadrati. Il coefficiente di x<sub>i</sub>x<sub>j</sub> si divide <b>a metà</b>, perché nel conto quel prodotto compare due volte, una per ciascun posto simmetrico.'],
 ['fig', figMat(), 'Il coefficiente −4 diventa due volte −2, il 6 diventa due volte 3. Manca x₂²: sulla diagonale c’è 0.'],
 ['es', 'dal polinomio alla forma (costruito)', 'q = x₁² − 4x₁x₂ + 6x₂x₃ + 5x₃². Calcola f(v, w) con v = (1, 1, 0), w = (0, 1, 1).', [
  ['g = [[1 −2 0; −2 0 3; 0 3 5]]', 'dalla figura'],
  ['gy = (−2, 3, 8)', 'righe per w'],
  ['f = −2 + 3 + 0 = 1', 'prodotto con v'],
  ['q(v) = 1 − 4 = −3', 'ora con la polarizzazione'],
  ['q(w) = 6 + 5 = 11', 'secondo vettore'],
  ['q(1, 2, 1) = 1 − 8 + 12 + 5 = 10', 'la somma'],
  ['(10 + 3 − 11)/2 = 1', 'stesso risultato']],
  'f(v, w) = 1. Le due strade si controllano a vicenda.'],
 ['idea', 'Quattro modi di dire la stessa cosa: forma bilineare simmetrica, forma quadratica, matrice simmetrica, polinomio omogeneo di grado 2. Fissata la base, da uno ricavi gli altri tre. Scegli ogni volta quello più comodo.'],
 ['tab', ['Vuoi…', 'Parti da…'], [['calcolare un valore', 'polinomio'], ['f(v, w)', 'matrice: x<sup>T</sup>gy'], ['capire il segno', 'autovalori della matrice'], ['dimostrare un’identità', 'bilinearità di f']]],
 ['p', 'Con lo stesso metodo ogni termine lineare o costante è escluso: x₁² + 3x₁ non è una forma quadratica, perché 3x₁ ha grado 1. Un controllo veloce: q(2v) deve fare 4q(v).'],
 ['err', 'Scrivere il coefficiente misto intero nei due posti. Con 6x₂x₃ e 6 in entrambi i posti, il conto darebbe 12x₂x₃. Controllo: scegli un vettore con due componenti 1 e confronta polinomio e matrice.'],
 ['ricorda', ['q(v) = f(v, v).', 'Polarizzazione: ½[q(v + w) − q(v) − q(w)].', 'Diagonale: coefficienti dei quadrati.', 'Fuori diagonale: metà del misto.', 'q(v) = x<sup>T</sup>gx.']],
 ['prova', [['Quanto vale q(−v)?', 'q(v): il fattore è (−1)² = 1.'], ['q è zero su tutti i vettori. E f?', 'Zero anche lei, per la polarizzazione.'], ['q(v) = 0 implica v = 0?', 'No. Con q = x₁² − x₂² il vettore (1, 1) dà 0.']]]
] },

'd18': { filo: 'La matrice di una forma quadratica cambia quando cambi base. Qualcosa però non cambia mai: quanti segni più e quanti segni meno. Questa settimana impari a leggere il segno di una forma e a contarlo senza calcolare nemmeno un autovalore.' },

'd18-1': { domanda: 'Una forma quadratica è sempre positiva, sempre negativa, oppure cambia segno?', pezzi: [
 ['p', 'Metti una pallina nell’origine e guarda il grafico di q come un terreno. Se il terreno sale in ogni direzione è una conca: la pallina sta ferma. Se da una parte sale e dall’altra scende è una sella: basta un soffio. Sapere quale dei casi hai è la domanda più utile che puoi fare a una forma quadratica, e tornerà in Analisi con i massimi e i minimi.'],
 ['h', 'I nomi'],
 ['tab', ['Nome', 'Segno di q', 'Autovalori'], [['definita positiva', 'q(v) > 0 se v ≠ 0', 'tutti positivi'], ['semidefinita positiva', 'q(v) ≥ 0', 'tutti ≥ 0'], ['definita negativa', 'q(v) < 0 se v ≠ 0', 'tutti negativi'], ['semidefinita negativa', 'q(v) ≤ 0', 'tutti ≤ 0'], ['indefinita', 'prende i due segni', 'uno positivo e uno negativo']]],
 ['p', 'Attenzione alle parole: una definita positiva è anche semidefinita positiva. Quando vuoi dire che la forma si annulla fuori dall’origine devi aggiungere «non definita».'],
 ['fig', figSegni(), 'I punti in cui q ha lo stesso valore. Nella sella le due famiglie di iperboli sono i valori positivi e i valori negativi.'],
 ['h', 'Come cambia la matrice'],
 ['p', 'Le colonne di b sono i vettori nuovi scritti nella base vecchia. Le coordinate vecchie sono x = bx′. Sostituisci in x<sup>T</sup>gx e ricorda che la trasposta inverte l’ordine:'],
 ['f', 'g′ = b<sup>T</sup>gb', [['g, g′', 'matrici della stessa forma nelle due basi'], ['b', 'invertibile'], ['confronto', 'per un operatore era b<sup>−1</sup>ab: qui c’è la <b>trasposta</b>']]],
 ['es', 'non sono gli autovalori (costruito)', 'g = [[1 2; 2 1]], base nuova (1, 1) e (1, −1).', [
  ['q(1, 1) = 1 + 4 + 1 = 6', 'primo posto della diagonale'],
  ['q(1, −1) = 1 − 4 + 1 = −2', 'secondo posto'],
  ['f((1, 1), (1, −1)) = 0', 'fuori diagonale'],
  ['g′ = [[6 0; 0 −2]]', 'matrice nuova'],
  ['autovalori di g: 3 e −1', 'traccia 2, determinante −3']],
  'I numeri sono diversi perché la base non è normalizzata. I segni sono gli stessi.'],
 ['idea', 'Se b è ortogonale, b<sup>T</sup> = b<sup>−1</sup> e le due formule coincidono. È il ponte con il teorema spettrale: in una base ortonormale di autovettori la forma diventa q = λ₁y₁² + … + λ<sub>n</sub>y<sub>n</sub>², senza termini misti.'],
 ['h', 'Perché decidono gli autovalori'],
 ['p', 'In λ₁y₁² + … + λ<sub>n</sub>y<sub>n</sub>² i quadrati non sono mai negativi. Se tutti i λ sono positivi la somma è positiva appena un y non è zero. Se un λ è negativo, prendi il suo autovettore: lì q è negativa. Non resta altro da dimostrare.'],
 ['h', 'Senza calcolare gli autovalori'],
 ['p', 'Il polinomio caratteristico di una simmetrica ha solo radici reali. In questo caso i segni dei coefficienti bastano (note, p. 115):'],
 ['ul', ['segni <b>alternanti</b>, nessun coefficiente nullo: definita positiva;', '<b>tutti dello stesso segno</b>, nessuno nullo: definita negativa;', 'termine noto nullo: 0 è un autovalore, quindi non è definita.']],
 ['es', 'leggere i segni (costruito)', 'g = [[3 1 0; 1 2 1; 0 1 3]].', [
  ['traccia: 8', 'coefficiente di λ²'],
  ['5 + 9 + 5 = 19', 'somma dei tre minori principali 2 × 2'],
  ['det = 3·5 − 1·3 = 12', 'termine noto'],
  ['p(λ) = −λ³ + 8λ² − 19λ + 12', 'segni −, +, −, +']],
  'Definita positiva. In effetti gli autovalori sono 1, 3, 4.'],
 ['int', 'Per una matrice 2 × 2 bastano due numeri: det > 0 e primo elemento > 0 vuol dire definita positiva; det > 0 e primo elemento < 0 definita negativa; det < 0 indefinita. Le note non lo enunciano a parte, ma segue subito da somma e prodotto degli autovalori.'],
 ['p', 'Per mostrare che una forma è <b>indefinita</b> non serve nessuna teoria: trova un vettore dove è positiva e uno dove è negativa. Comincia dai vettori della base: danno i numeri sulla diagonale. Due segni opposti sulla diagonale chiudono la questione.'],
 ['err', 'Concludere che una forma è definita positiva perché i numeri sulla diagonale sono positivi. È necessario, ma non basta: x₁² + 6x₁x₂ + x₂² ha diagonale 1, 1, eppure in (1, −1) vale −4.'],
 ['ricorda', ['Cambio di base: b<sup>T</sup>gb.', 'Definita positiva: autovalori tutti positivi.', 'Coefficienti alternanti: definita positiva.', 'Indefinita: bastano due vettori.', 'Diagonale positiva: necessario, non sufficiente.']],
 ['prova', [['q definita positiva. E −q?', 'Definita negativa: tutti gli autovalori cambiano segno.'], ['x₁² + x₂² su R³ è definita positiva?', 'No: in (0, 0, 1) vale 0. È semidefinita.'], ['Una forma bilineare simmetrica quando è un prodotto scalare?', 'Quando la sua q è definita positiva.']]]
] },

'd18-2': { domanda: 'Come conti i segni di una forma quadratica senza trovare gli autovalori?', pezzi: [
 ['p', 'Due persone descrivono lo stesso passo di montagna con cartine diverse. Le altezze sono in unità diverse e le direzioni hanno altri nomi, ma tutte e due devono dire: di qua si sale, di là si scende. Il numero di direzioni in salita e in discesa appartiene alla montagna, non alla cartina. Questo conteggio è la segnatura.'],
 ['f', '(n₀, n₊, n₋)', [['n₀', 'quanti autovalori <b>nulli</b>'], ['n₊', 'quanti <b>positivi</b>'], ['n₋', 'quanti <b>negativi</b>, sempre con molteplicità'], ['somma', 'n₀ + n₊ + n₋ = n'], ['ordine', 'quello delle note; altri libri ne usano un altro']]],
 ['p', '<b>Teorema di Sylvester</b>, o legge di inerzia: se g è simmetrica e a è invertibile, a<sup>T</sup>ga ha la stessa segnatura di g. Quindi la segnatura è della forma, non della base.'],
 ['fig', figInerzia(), 'La base F si ottiene da E moltiplicando i vettori per 2, 2 e 3: i numeri si moltiplicano per 4, 4 e 9.'],
 ['h', 'Perché è vero'],
 ['p', 'In una base ci sono p direzioni con segno +: generano un sottospazio U dove q è positiva. In un’altra base ce ne sono p′: le altre n − p′ direzioni generano un sottospazio W dove q non è mai positiva. U e W si incontrano solo in 0, perché un vettore non può stare dalle due parti. Allora le dimensioni non possono superare n: p + n − p′ ≤ n, cioè p ≤ p′. Scambiando i ruoli p′ ≤ p.'],
 ['h', 'L’algoritmo'],
 ['p', 'Somiglia a Gauss, con una regola in più: ogni operazione fatta sulle righe va rifatta <b>identica sulle colonne</b>. Così stai calcolando b<sup>T</sup>gb e la matrice resta simmetrica. Alla fine è diagonale e conti i segni.'],
 ['es', 'righe e colonne insieme (costruito)', 'g = [[1 2 1; 2 1 0; 1 0 3]].', [
  ['R₂ − 2R₁, C₂ − 2C₁', '1 − 4 = −3 e 0 − 2 = −2'],
  ['R₃ − R₁, C₃ − C₁', '3 − 1 = 2'],
  ['[[1 0 0; 0 −3 −2; 0 −2 2]]', 'prima riga e prima colonna pulite'],
  ['R₃ − (2/3)R₂, C₃ − (2/3)C₂', '2 + 4/3 = 10/3'],
  ['diagonale: 1, −3, 10/3', 'due positivi e un negativo']],
  'Segnatura (0, 2, 1): forma indefinita. Controllo: det(g) = −10 = 1·(−3)·(10/3).'],
 ['idea', 'Il determinante si conserva perché le operazioni usate hanno determinante 1. È un controllo gratuito: il prodotto dei numeri finali deve fare det(g). Se moltiplichi una riga e una colonna per k, invece, il determinante si moltiplica per k².'],
 ['h', 'Se il pivot è zero'],
 ['p', 'Con zero al posto del pivot non puoi eliminare. In Gauss scambieresti due righe; qui conviene <b>sommare</b> una riga che ha un numero non nullo in quella colonna, e poi fare lo stesso con le colonne. Così il nuovo pivot diventa il doppio di quel numero, più l’eventuale elemento diagonale.'],
 ['es', 'il caso più piccolo (costruito)', 'g = [[0 1; 1 0]], cioè q = 2x₁x₂.', [
  ['R₁ + R₂: [[1 1; 1 0]]', 'solo righe: manca ancora metà del lavoro'],
  ['C₁ + C₂: [[2 1; 1 0]]', 'ora il pivot è 2'],
  ['R₂ − (1/2)R₁ e colonne', '0 − 1/2 = −1/2'],
  ['diagonale: 2, −1/2', 'un segno per tipo']],
  'Segnatura (0, 1, 1). Gli autovalori veri sono 1 e −1: numeri diversi, stessi segni.'],
 ['slide', 'Nell’esempio di p. 116 la formula è 2x₁x₂ + 2x₁x₃ + x₂x₃, ma la matrice scritta sotto, [[0 1 1/2; 1 0 1; 1/2 1 0]], è quella di 2x₁x₂ + x₁x₃ + 2x₂x₃: i coefficienti di x₁x₃ e x₂x₃ sono scambiati. La segnatura finale (0, 1, 2) è giusta in tutti e due i casi, perché scambiare x₁ e x₂ è solo un cambio di base.'],
 ['h', 'Scorciatoie'],
 ['tab', ['Se sai…', 'allora…'], [['il rango r', 'n₀ = n − r'], ['det > 0', 'n₋ è pari'], ['det < 0', 'n₋ è dispari'], ['due segni opposti sulla diagonale', 'n₊ e n₋ almeno 1'], ['(0, n, 0)', 'definita positiva']]],
 ['p', 'Spesso determinante e un vettore scelto bene bastano. Per una 3 × 3 con determinante negativo restano due casi: (0, 2, 1) e (0, 0, 3). Un solo valore positivo di q esclude il secondo.'],
 ['err', 'Fare l’operazione sulle righe e dimenticare le colonne. Ottieni una matrice triangolare, come in Gauss, ma i segni dei pivot non sono garantiti se lungo la strada hai scambiato righe o moltiplicato per numeri negativi. Secondo errore: chiamare <b>autovalori</b> i numeri finali.'],
 ['ricorda', ['Segnatura: (n₀, n₊, n₋).', 'Sylvester: non dipende dalla base.', 'Stessa operazione su righe e colonne.', 'Pivot zero: somma, non scambiare.', 'Contano i segni, non i numeri.']],
 ['prova', [['q su R³ ha segnatura (1, 2, 0). Che tipo di forma è?', 'Semidefinita positiva, non definita.'], ['g e 5g hanno la stessa segnatura? E g e −g?', 'g e 5g sì. Con −g si scambiano n₊ e n₋.'], ['Due forme con la stessa segnatura sono la stessa forma vista in basi diverse?', 'Sì: riscalando i vettori, tutte e due diventano la diagonale con gli stessi 1, −1 e 0.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
