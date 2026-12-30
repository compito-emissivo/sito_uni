/* Teoria del Blocco 4 di algebra · settimana 5 (matrici, forma ridotta, trasformazioni del piano). Fonti: note di D'Adderio p. 29-32, appunti di Edoardo p. 39-47. Regole di scrittura in teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, fr = T.fr, s = T.scritta, C = T.C, F = T.freccia;

function figTraduci() {
 var M = [['1', '2', '0', '−1', '4'], ['0', '3', '1', '0', '−1']];
 return T.svg(330, 140, 'La matrice completa: una colonna per ogni incognita e una per i termini noti.', ['x₁', 'x₂', 'x₃', 'x₄', 'b'].map(function (t, j) { return s(60 + 46 * j, 28, t, { a: 'middle', b: 1, c: j === 4 ? C.s : C.p }); }).join('') + U.tab(37, 38, M, 46, 32, function (i, j) { return j === 4 ? C.s : M[i][j] === '0' ? C.d : 0; }, 4) + s(37, 128, '0 = incognita che manca nell’equazione', { c: C.d }));
}
function figRidotta() {
 var d = function (M, t, alt, z) { return T.svg(190, 136, alt, U.tab(18, 12, M, 31, 28, function (i, j) { return M[i][j] === '■' || M[i][j] === '1' ? C.p : z(i, j) ? C.ok : M[i][j] === '0' ? C.mu : 0; }) + s(95, 124, t, { a: 'middle', b: 1 })); };
 return [d([['■', '∗', '∗', '∗', '∗'], ['0', '0', '■', '∗', '∗'], ['0', '0', '0', '0', '0']], 'a scalini', 'Forma a scalini: pivot qualsiasi non nulli, sopra di loro qualsiasi numero.', function () { return 0; }),
  d([['1', '∗', '0', '∗', '∗'], ['0', '0', '1', '∗', '∗'], ['0', '0', '0', '0', '0']], 'ridotta', 'Forma ridotta: pivot uguali a 1 e zeri anche sopra i pivot.', function (i, j) { return i === 0 && j === 2; })];
}
function figUnica() {
 var c = function (x, y, t, k, w) { return T.riq(x - w / 2, y - 16, w, 30, { c: k, f: k, op: 0.1, r: 8 }) + s(x, y + 5, t, { a: 'middle', c: k, b: 1 }); };
 return T.svg(330, 196, 'Da una matrice partono strade diverse, che passano da scalini diversi e arrivano alla stessa forma ridotta.', F(140, 38, 84, 76, C.mu) + F(190, 38, 246, 76, C.mu) + F(84, 114, 140, 150, C.mu) + F(246, 114, 190, 150, C.mu) + c(165, 24, 'a', C.tx, 60) + c(82, 96, 'scalini di Anna', C.s, 144) + c(248, 96, 'scalini di Bea', C.s, 144) + c(165, 168, 'stessa ridotta', C.ok, 150));
}
function figColonne() {
 return U.piano(330, 220, 90, 180, 42, 'Il vettore b si raggiunge con due passi lungo la prima colonna e uno lungo la seconda.', function (p) { var o = p(0, 0), c1 = p(2, 0.5), d1 = p(4, 1), c2 = p(-1, 2), b = p(3, 3); return U.li(d1, b, C.s, 1) + U.li(c2, b, C.p, 1) + U.fr(o, b, C.ok) + U.fr(c1, d1, C.p) + U.fr(o, c1, C.p) + U.fr(o, c2, C.s) + U.tx(c1, 0, -10, 'c₁', { a: 'end', c: C.p, b: 1 }) + U.tx(d1, 4, 18, '2c₁', { c: C.p, b: 1 }) + U.tx(c2, -4, -8, 'c₂', { c: C.s, b: 1, a: 'middle' }) + U.tx(b, 0, -10, 'b = 2c₁ + c₂', { c: C.ok, b: 1, a: 'middle' }); });
}
function figPiano2() {
 return [U.piano(190, 180, 60, 84, 36, 'La matrice diagonale con 2 e meno 1 allunga in orizzontale e ribalta in verticale.', function (p) { return U.area([p(0, 0), p(1, 0), p(1, 1), p(0, 1)], C.p, 0.2) + U.area([p(0, 0), p(2, 0), p(2, -1), p(0, -1)], C.s, 0.2) + U.tx(p(0.5, 0.5), 0, 5, 'Q', { a: 'middle', c: C.p, b: 1 }) + U.tx(p(1, -0.5), 0, 5, 'A(Q)', { a: 'middle', c: C.s, b: 1 }) + s(95, 172, 'allunga e ribalta', { a: 'middle' }); }, 28),
  U.piano(190, 180, 95, 118, 60, 'Rotazione di 40 gradi: e1 va nella prima colonna, e2 nella seconda.', function (p) { var c = Math.cos(0.7), q = Math.sin(0.7); return U.fr(p(0, 0), p(1, 0), C.mu) + U.fr(p(0, 0), p(0, 1), C.mu) + U.fr(p(0, 0), p(c, q), C.p) + U.fr(p(0, 0), p(-q, c), C.s) + T.arco(95, 118, 22, 0, 40, C.p) + s(121, 111, 'θ', { c: C.p }) + U.tx(p(c, q), -6, -8, 'A(e₁)', { c: C.p, b: 1 }) + U.tx(p(-q, c), -6, -8, 'A(e₂)', { a: 'middle', c: C.s, b: 1 }) + s(95, 172, 'ruota', { a: 'middle' }); }, 28)];
}

SITO.teoria('algebra', 'b4', U.V({
'd5': { filo: 'Le lettere di un sistema non servono: bastano i numeri messi in tabella. Prima porti questa tabella nella sua forma più pulita, che è unica. Poi scopri che la stessa tabella è anche una macchina: le dai un vettore e te ne restituisce un altro. Nel piano queste macchine allungano, ribaltano, schiacciano, ruotano.' },

'd5-1': { domanda: 'Perché si può buttare via tutto tranne i numeri e risolvere lo stesso il sistema?', pezzi: [
 ['p', 'Quando fai l’eliminazione, x, y e z non fanno niente: stanno ferme al loro posto. Lavorano solo i coefficienti. Se decidi una volta per tutte che la prima colonna è di x₁, la seconda di x₂ e così via, puoi scrivere soltanto i numeri.'],
 ['f', 'a = [a<sub>ij</sub>] ∈ M<sub>s×t</sub>(R)', [['s', 'numero di righe: una per equazione'], ['t', 'numero di colonne: una per incognita'], ['a<sub>ij</sub>', 'il numero nella riga i e colonna j: il coefficiente di x<sub>j</sub> nell’equazione i'], ['M<sub>s×t</sub>(R)', 'l’insieme delle matrici s × t con numeri reali']]],
 ['p', 'L’ordine è sempre <b>righe, poi colonne</b>, sia nella taglia s × t sia negli indici ij.'],
 ['h', 'Matrice dei coefficienti e matrice completa'],
 ['p', 'La matrice a contiene i soli coefficienti. Per risolvere serve anche il termine noto, che aggiungi come ultima colonna: ottieni la <b>matrice completa</b> [a | b]. La barra non è un’operazione, serve solo a ricordarti dove sta l’uguale.'],
 ['fig', figTraduci(), 'Il sistema x₁ + 2x₂ − x₄ = 4, 3x₂ + x₃ = −1. Ogni incognita che manca lascia uno zero.'],
 ['slide', 'Nelle note (p. 29) il prof porta tutto dalla stessa parte dell’uguale e nell’ultima colonna scrive −b. Negli appunti e nel sito trovi invece [a | b]. Le due scritture funzionano allo stesso modo: con −b, però, alla fine devi ricordarti di cambiare segno all’ultima colonna. Scegline una e dichiarala.'],
 ['h', 'Le operazioni sulle righe'],
 ['p', 'Una riga della matrice è un’equazione, quindi le tre mosse di Gauss diventano mosse sulle righe:'],
 ['tab', ['Sul sistema', 'Sulla matrice', 'Per annullarla'], [['scambi due equazioni', 'R<sub>i</sub> ↔ R<sub>j</sub>', 'la stessa'], ['moltiplichi per λ ≠ 0', 'R<sub>i</sub> ← λR<sub>i</sub>', 'R<sub>i</sub> ← (1/λ)R<sub>i</sub>'], ['sommi un multiplo di un’altra', 'R<sub>i</sub> ← R<sub>i</sub> + λR<sub>j</sub>', 'R<sub>i</sub> ← R<sub>i</sub> − λR<sub>j</sub>']]],
 ['p', 'Due matrici che si ottengono l’una dall’altra con queste mosse si dicono <b>equivalenti per righe</b>. I due sistemi corrispondenti hanno le stesse soluzioni.'],
 ['idea', 'Le righe si possono mescolare, le colonne no. Mescolare righe vuol dire combinare richieste sulle stesse incognite. Sommare la colonna di x₁ a quella di x₂ vorrebbe dire confondere due incognite diverse.'],
 ['es', 'dal testo alla matrice e ritorno (costruito)', 'Scrivi la matrice completa di 2x₃ = 5 − x₁, x₂ + 3 = x₁ e applica R₂ ← R₂ − R₁. Che equazione ottieni?', [
  ['x₁ + 2x₃ = 5<br>x₁ − x₂ = 3', 'prima riordini: incognite tutte da una parte, nello stesso ordine, numeri dall’altra'],
  ['[[1 0 2|5; 1 −1 0|3]]', 'zeri dove manca l’incognita'],
  ['[[1 0 2|5; 0 −1 −2|−2]]', 'sottrai la prima riga dalla seconda, compreso il termine noto: 3 − 5 = −2'],
  ['−x₂ − 2x₃ = −2', 'traduci la seconda riga in equazione']],
  'La nuova equazione è x₂ + 2x₃ = 2, dopo aver cambiato tutti i segni. Prova con x₃ = 0: x₁ = 5, x₂ = 2, e infatti 5 − 2 = 3.'],
 ['h', 'Come leggere la taglia'],
 ['p', 'La taglia dei coefficienti dice già qualcosa. Se t > s, cioè più incognite che equazioni, e il sistema è compatibile, ci sono sempre variabili libere: i pivot sono al massimo uno per riga. Se s > t, dopo la riduzione avrai per forza righe nulle nella parte dei coefficienti, e lì vanno controllate le contraddizioni. Attento a non contare la colonna dei termini noti: un sistema di 3 equazioni in 4 incognite ha a di taglia 3 × 4 e [a | b] di taglia 3 × 5.'],
 ['err', 'Copiare i numeri nell’ordine in cui compaiono nel testo, senza riordinare. Se la seconda equazione è scritta 4y − x = 1, la riga è (−1, 4 | 1) e non (4, −1 | 1). E un’incognita senza coefficiente scritto ha coefficiente 1, non 0.'],
 ['ricorda', ['Righe = equazioni, colonne = incognite.', 'a<sub>ij</sub>: prima la riga, poi la colonna.', '[a | b] è la matrice completa; nelle note l’ultima colonna è −b.', 'Uno zero segna un’incognita che manca.', 'Le mosse sulle righe conservano le soluzioni; sulle colonne non si fanno.']],
 ['prova', [['Una matrice completa ha taglia 3 × 6. Quante equazioni e quante incognite?', '3 equazioni e 5 incognite: una colonna è dei termini noti.'], ['In una matrice a di righe (2, 5, 1) e (0, 7, 3), quanto vale a₂₃?', '3: riga 2, colonna 3.'], ['Quale equazione rappresenta la riga (0 1 0 | 0) in tre incognite?', 'x₂ = 0. È un vincolo vero, non una riga da cancellare.']]]
] },

'd5-2': { domanda: 'Se la forma a scalini basta già per risolvere, perché continuare fino alla ridotta?', pezzi: [
 ['p', 'Con gli scalini devi ancora risalire sostituendo. La <b>forma a scalini ridotta</b> fa questo lavoro dentro la matrice: alla fine ogni incognita con pivot è già isolata, e la soluzione si copia.'],
 ['h', 'Le quattro condizioni'],
 ['ul', ['(0) Le righe nulle stanno in fondo.', '(1) Il primo coefficiente non nullo di ogni riga, il pivot, vale <b>1</b>.', '(2) Nella colonna di un pivot tutti gli altri numeri sono <b>0</b>, anche sopra.', '(3) Scendendo di riga il pivot si sposta verso destra.']],
 ['fig', figRidotta(), 'Prima: pivot qualsiasi e numeri qualsiasi sopra. Dopo: pivot 1 e colonne dei pivot pulite. Le colonne senza pivot possono contenere altri numeri.'],
 ['idea', 'Una colonna con un solo 1 e tutti zeri dice che quell’incognita compare in una sola equazione, con coefficiente 1. È già isolata.'],
 ['h', 'Come ci arrivi'],
 ['ul', ['Scendi: con le mosse di Gauss arrivi alla forma a scalini.', 'Dividi ogni riga non nulla per il suo pivot.', 'Risali: partendo dal <b>pivot più in basso</b>, azzera i numeri sopra ciascun pivot.']],
 ['p', 'Si può anche pulire sopra e sotto a ogni pivot appena lo trovi. Il risultato è lo stesso, come vedrai nella prossima unità.'],
 ['es', 'quattro incognite (costruito)', 'Risolvi x₁ + 2x₂ + x₃ + 4x₄ = 5, 2x₁ + 4x₂ + 3x₃ + 11x₄ = 12, −x₁ − 2x₂ + x₃ + 2x₄ = −1.', [
  ['[[1 2 1 4|5; 2 4 3 11|12; −1 −2 1 2|−1]]', 'matrice completa'],
  ['[[1 2 1 4|5; 0 0 1 3|2; 0 0 2 6|4]]', 'R₂ ← R₂ − 2R₁ e R₃ ← R₃ + R₁'],
  ['[[1 2 1 4|5; 0 0 1 3|2; 0 0 0 0|0]]', 'R₃ ← R₃ − 2R₂: qui è a scalini'],
  ['[[1 2 0 1|3; 0 0 1 3|2; 0 0 0 0|0]]', 'R₁ ← R₁ − R₂ pulisce sopra il secondo pivot: è ridotta'],
  ['x₁ + 2x₂ + x₄ = 3<br>x₃ + 3x₄ = 2', 'traduci: i pivot sono nelle colonne 1 e 3'],
  ['x₂ = λ, x₄ = µ', 'le colonne 2 e 4 non hanno pivot: variabili libere'],
  ['x₁ = 3 − 2λ − µ<br>x₃ = 2 − 3µ', 'porti le libere dall’altra parte, cambiando segno']],
  '(3, 0, 2, 0) + λ(−2, 1, 0, 0) + µ(−1, 0, −3, 1), con λ, µ ∈ R.'],
 ['h', 'Scrivere il risultato senza sbagliare'],
 ['p', 'L’ultimo passaggio è quello dove è facile perdere un segno. Conviene scrivere le incognite <b>tutte e in ordine</b>, comprese le libere, una sotto l’altra:'],
 ['f', 'x₁ = 3 − 2λ − 1µ<br>x₂ = 0 + 1λ + 0µ<br>x₃ = 2 + 0λ − 3µ<br>x₄ = 0 + 0λ + 1µ', [['senza parametro', 'il punto (3, 0, 2, 0)'], ['coefficienti di λ', 'il vettore (−2, 1, 0, 0)'], ['coefficienti di µ', 'il vettore (−1, 0, −3, 1)']]],
 ['p', 'Un controllo rapido: guarda le posizioni delle variabili libere, qui la 2 e la 4. Nel vettore di λ valgono 1 e 0, in quello di µ 0 e 1. Se non è così, hai scambiato qualcosa.'],
 ['p', 'Poi sostituisci nella seconda equazione di partenza. Il punto: 2·3 + 3·2 = 12. Il primo vettore deve dare zero: 2·(−2) + 4·1 = 0. Il secondo pure: 2·(−1) + 3·(−3) + 11·1 = 0.'],
 ['err', 'Dimenticare di cambiare segno quando sposti le libere: la riga (1 2 0 1 | 3) dà x₁ = 3 − 2λ − µ, non 3 + 2λ + µ. Altro errore: cercare di azzerare anche le colonne senza pivot. In generale non si può, e non serve.'],
 ['ricorda', ['Ridotta = pivot 1, soli nelle loro colonne, sempre più avanti, righe nulle in fondo.', 'Si scende fino agli scalini, si normalizza, si risale pulendo.', 'Colonne con pivot: incognite ricavate. Senza pivot: parametri.', 'Spostando le libere oltre l’uguale i segni cambiano.', 'Scrivi tutte le incognite in ordine, poi separa punto e vettori.']],
 ['prova', [['La matrice di righe (1 0 5) e (0 1 0) è ridotta?', 'Sì: pivot 1 nelle colonne 1 e 2, puliti. Il 5 sta in una colonna senza pivot e può restare.'], ['E quella di righe (1 3 0) e (0 1 2)?', 'No: sopra il secondo pivot c’è 3. Serve R₁ ← R₁ − 3R₂, che dà (1 0 −6).'], ['Ridotta completa con righe (1 0 | 4) e (0 1 | −2): soluzione?', 'x₁ = 4, x₂ = −2: una sola, si legge nell’ultima colonna.']]]
] },

'd5-3': { domanda: 'Due persone riducono la stessa matrice con passaggi diversi: devono ottenere la stessa cosa?', pezzi: [
 ['p', 'Dipende da dove si fermano. Se si fermano agli scalini, no. Se arrivano alla forma <b>ridotta</b>, sì, sempre. È utile anche in pratica: puoi confrontare la tua ridotta con quella di un compagno, i passaggi intermedi no.'],
 ['f', 'ogni matrice a ∈ M<sub>s×t</sub>(R) è equivalente per righe<br>a <b>una e una sola</b> matrice in forma a scalini ridotta', [['equivalente per righe', 'si ottiene con un numero finito delle tre mosse'], ['una', 'esiste: la costruisce l’algoritmo di Gauss'], ['una sola', 'non dipende dalle scelte fatte lungo la strada']]],
 ['fig', figUnica(), 'Gli scalini intermedi dipendono dalle mosse, il punto d’arrivo no.'],
 ['es', 'due strade (costruito)', 'Riduci la matrice completa [[0 2|4; 3 3|9]] in due modi diversi.', [
  ['[[3 3|9; 0 2|4]]', 'Anna scambia le righe: è già a scalini'],
  ['[[3 5|13; 3 3|9]]', 'Bea invece fa R₁ ← R₁ + R₂'],
  ['[[3 5|13; 0 −2|−4]]', 'poi R₂ ← R₂ − R₁: a scalini, ma diversa da quella di Anna'],
  ['[[1 0|1; 0 1|2]]', 'tutte e due dividono per i pivot e puliscono sopra: arrivano qui']],
  'Scalini diversi, stessa ridotta: x₁ = 1, x₂ = 2. Controllo: 2·2 = 4 e 3·1 + 3·2 = 9.'],
 ['h', 'Perché è unica: due osservazioni'],
 ['p', 'Le mosse sostituiscono righe con <b>combinazioni</b> delle righe vecchie, cioè somme di loro multipli. Quindi, se b e b′ sono due ridotte ottenute dalla stessa a, ogni riga di b′ è una combinazione delle righe di b, e viceversa.'],
 ['p', 'Prendi ora una combinazione delle righe non nulle r₁, …, r<sub>k</sub> di b:'],
 ['f', 'c₁r₁ + c₂r₂ + … + c<sub>k</sub>r<sub>k</sub>', [['c<sub>h</sub>', 'numeri reali qualsiasi'], ['r<sub>h</sub>', 'la riga di b che ha il pivot nella colonna i<sub>h</sub>']]],
 ['p', 'Nella colonna i<sub>h</sub> solo r<sub>h</sub> ha un numero non nullo, ed è 1. Quindi <b>nella colonna i<sub>h</sub> la combinazione vale proprio c<sub>h</sub></b>. È il cuore della dimostrazione: le colonne dei pivot fanno da cartellino, ti dicono quali righe hai usato e quanto.'],
 ['passi', 'Dalle osservazioni al teorema', [
  ['la combinazione comincia su un pivot di b', 'se c<sub>h</sub> è il primo coefficiente non nullo, le righe r<sub>h</sub>, r<sub>h+1</sub>, … hanno solo zeri prima della colonna i<sub>h</sub>, e in i<sub>h</sub> la combinazione vale c<sub>h</sub> ≠ 0'],
  ['b e b′ hanno le stesse colonne di pivot', 'ogni riga di b′ è una combinazione delle righe di b, quindi il suo pivot cade su una colonna di pivot di b; scambiando i ruoli vale il contrario'],
  ['r′<sub>h</sub> = c₁r₁ + … + c<sub>k</sub>r<sub>k</sub>', 'scrivi la riga h di b′ con le righe di b e leggi i coefficienti nelle colonne dei pivot'],
  ['c<sub>h</sub> = 1, gli altri nulli', 'nelle colonne dei pivot la riga r′<sub>h</sub> ha un 1 al posto h e zeri altrove, perché anche b′ è ridotta'],
  ['r′<sub>h</sub> = r<sub>h</sub>', 'le righe sono uguali una per una, quindi b′ = b']]],
 ['h', 'Che cosa te ne fai'],
 ['ul', ['Il <b>numero dei pivot</b> non dipende dai calcoli: è una proprietà della matrice. Più avanti si chiamerà rango.', 'Anche le <b>colonne dei pivot</b>, e quindi le variabili che il metodo lascia libere, sono sempre le stesse. Vale già per gli scalini, perché passando alla ridotta i pivot non si spostano.', 'Per sapere se due matrici della stessa taglia sono equivalenti per righe le riduci e le confronti.']],
 ['p', 'Attenzione a che cosa <b>non</b> dice il teorema. L’insieme delle soluzioni è uno solo, ma il modo di scriverlo no: al posto di (1, 2) + t(1, 1) puoi scrivere (3, 4) + t(2, 2). Due risposte dall’aspetto diverso possono essere entrambe giuste.'],
 ['err', 'Concludere «ho sbagliato» perché la tua forma a scalini è diversa da quella delle soluzioni. Confronta le ridotte. Se differiscono anche quelle, allora c’è davvero un errore di calcolo.'],
 ['ricorda', ['La forma a scalini non è unica, la ridotta sì.', 'Le mosse trasformano righe in combinazioni di righe.', 'In una ridotta la colonna del pivot h legge il coefficiente c<sub>h</sub>.', 'Numero e posizione dei pivot sono proprietà della matrice.', 'Unica è la ridotta, non la scrittura parametrica delle soluzioni.']],
 ['prova', [['Le matrici [[1 2; 0 0]] e [[1 0; 0 1]] sono equivalenti per righe?', 'No: sono entrambe ridotte e diverse, quindi per unicità le mosse non possono collegarle.'], ['Quanti pivot ha la ridotta di [[2 6; 1 3]]?', 'Uno: la prima riga è il doppio della seconda, la ridotta è [[1 3; 0 0]].'], ['Righe r₁ = (1, 0, 4) e r₂ = (0, 1, −1). La riga (2, 5, 3) è una loro combinazione?', 'Dalle colonne dei pivot i coefficienti possono essere solo 2 e 5. Nella terza colonna: 2·4 + 5·(−1) = 3. Sì, torna.']]]
] },

'd5-4': { domanda: 'Che significato ha moltiplicare una matrice per un vettore, oltre alla regola di calcolo?', pezzi: [
 ['p', 'Il prodotto av è fatto apposta per scrivere un sistema in tre lettere: ax = b. Ha due letture. Quella per righe serve a fare i conti, quella per colonne serve a capire.'],
 ['h', 'Per righe: come si calcola'],
 ['f', '(av)<sub>i</sub> = a<sub>i1</sub>v₁ + a<sub>i2</sub>v₂ + … + a<sub>it</sub>v<sub>t</sub>', [['a ∈ M<sub>s×t</sub>(R)', 's righe, t colonne'], ['v ∈ R<sup>t</sup>', 'tante componenti quante sono le <b>colonne</b> di a'], ['av ∈ R<sup>s</sup>', 'tante componenti quante sono le <b>righe</b> di a']]],
 ['p', 'La componente i del risultato è il prodotto scalare fra la riga i e il vettore. Se le taglie non combaciano il prodotto <b>non esiste</b>: (s × t) per (t × 1) dà (s × 1), e le due t vicine devono essere uguali.'],
 ['h', 'Per colonne: che cosa significa'],
 ['f', 'av = v₁c₁ + v₂c₂ + … + v<sub>t</sub>c<sub>t</sub>', [['c₁, …, c<sub>t</sub> ∈ R<sup>s</sup>', 'le colonne di a'], ['v₁, …, v<sub>t</sub>', 'le componenti di v, usate come dosi']]],
 ['idea', 'Le colonne sono gli ingredienti, il vettore è la ricetta: v₁ dosi del primo, v₂ del secondo. Il prodotto è il piatto finito.'],
 ['es', 'lo stesso prodotto nei due modi (costruito)', 'Calcola av con a = [[2 −1 0; 1 3 4]] e v = (3, 1, −2).', [
  ['2·3 + (−1)·1 + 0·(−2) = 5', 'prima riga per v'],
  ['1·3 + 3·1 + 4·(−2) = −2', 'seconda riga per v'],
  ['3(2, 1) + 1(−1, 3) − 2(0, 4)', 'ora per colonne: dosi 3, 1, −2'],
  ['(6 − 1 − 0, 3 + 3 − 8)', 'sommi componente per componente: gli stessi numeri, raggruppati in altro modo']],
  'av = (5, −2). Tre componenti in entrata, due in uscita: a è 2 × 3.'],
 ['h', 'Il sistema in tre lettere'],
 ['p', 'Metti le incognite in colonna, x = (x₁, …, x<sub>t</sub>), e i termini noti in b = (b₁, …, b<sub>s</sub>). La riga i di ax è esattamente il primo membro dell’equazione i. Quindi il sistema è:'],
 ['f', 'ax = b', [['a', 'la matrice dei <b>coefficienti</b>, senza la colonna dei termini noti'], ['x ∈ R<sup>t</sup>', 'il vettore delle incognite'], ['b ∈ R<sup>s</sup>', 'il vettore dei termini noti']]],
 ['p', 'Con la lettura per colonne la domanda diventa: <b>quali dosi delle colonne danno b?</b> Un sistema è compatibile quando b si può costruire con le colonne di a.'],
 ['fig', figColonne(), 'Con c₁ = (2, 1/2) e c₂ = (−1, 2), il vettore b = (3, 3) si ottiene con dosi 2 e 1: la soluzione del sistema è x = (2, 1).'],
 ['p', 'I tre casi si rivedono così. Nel piano, se c₁ e c₂ hanno direzioni diverse, ogni b si raggiunge in un solo modo. Se sono allineate (e non tutte e due nulle), raggiungi solo i punti della loro retta: per un b fuori dalla retta nessuna soluzione, per un b sulla retta infinite, perché puoi compensare più dose dell’una con meno dell’altra.'],
 ['h', 'Vettori riga e vettori colonna'],
 ['p', 'Nel testo si scrive v = (3, 1, −2) per risparmiare spazio, ma nel prodotto v va sempre pensato <b>in colonna</b>. È la stessa lista di numeri, cambia solo come la disponi.'],
 ['err', 'Scrivere va al posto di av: l’ordine conta, e con v in colonna va di solito non è neppure definito. Altro errore: usare la matrice completa nel prodotto. In ax = b la colonna b sta già dall’altra parte dell’uguale.'],
 ['ricorda', ['av esiste se v ha tante componenti quante le colonne di a.', 'Per righe: riga i per v dà la componente i.', 'Per colonne: av = somma delle colonne con dosi v₁, …, v<sub>t</sub>.', 'ax = b è il sistema; a è la matrice dei coefficienti.', 'Compatibile = b si costruisce con le colonne di a.']],
 ['prova', [['a ha taglia 4 × 2. Quante componenti devono avere v e av?', 'v ne ha 2, av ne ha 4.'], ['Che cosa ottieni moltiplicando a per e₂ = (0, 1, 0, …, 0)?', 'La seconda colonna di a: dose 1 di quella e 0 di tutte le altre.'], ['Le colonne di a sono (1, 2) e (3, 6). Il sistema ax = (2, 5) ha soluzioni?', 'No: le colonne stanno sulla retta dei multipli di (1, 2) e (2, 5) non ci sta.']]]
] },

'd5-5': { domanda: 'Guardando quattro numeri in una tabella, come fai a sapere che cosa succede al piano?', pezzi: [
 ['p', 'Una matrice 2 × 2 prende un punto v del piano e lo manda nel punto av. È una funzione, la <b>trasformazione lineare associata</b> ad a, e si indica con la maiuscola A.'],
 ['f', 'A : R² → R², A(v) := av', [['a ∈ M<sub>2×2</sub>(R)', 'la matrice, tabella di numeri'], ['A', 'la funzione che la usa'], ['v ∈ R²', 'il punto di partenza, in colonna']]],
 ['h', 'Il trucco: guarda le colonne'],
 ['f', 'A(e₁) = prima colonna<br>A(e₂) = seconda colonna', [['e₁ = (1, 0)', 'il passo unitario lungo x'], ['e₂ = (0, 1)', 'il passo unitario lungo y']]],
 ['p', 'Sapere dove vanno e₁ ed e₂ basta per sapere tutto, perché av = v₁c₁ + v₂c₂. Il quadretto di lati e₁ ed e₂ diventa il parallelogramma costruito sulle colonne (o si schiaccia, se sono allineate), e tutta la quadrettatura si deforma nello stesso modo.'],
 ['h', 'Matrici diagonali: ogni asse per conto suo'],
 ['f', '[[λ 0; 0 µ]] ~v = (λv₁, µv₂)', [['λ', 'fattore lungo x'], ['µ', 'fattore lungo y']]],
 ['tab', ['Fattori λ e µ', 'Che cosa fa'], [['uguali e positivi', 'omotetia: ingrandisce o rimpicciolisce tutto'], ['1 e −1', 'riflessione rispetto all’asse x'], ['−1 e 1', 'riflessione rispetto all’asse y'], ['−1 e −1', 'simmetria rispetto all’origine, cioè mezzo giro'], ['1 e 0', 'proiezione ortogonale sull’asse x: schiaccia'], ['2 e 1', 'dilatazione solo lungo x']]],
 ['p', 'Le due coordinate non si mescolano, quindi leggi i due numeri separatamente: valore assoluto maggiore di 1 allunga, minore di 1 accorcia, segno meno ribalta, zero schiaccia.'],
 ['fig', figPiano2(), 'Il quadrato Q trasformato dalla matrice diagonale con 2 e −1; poi una rotazione, con le immagini di e₁ ed e₂ che formano ancora un angolo retto.'],
 ['h', 'Rotazioni'],
 ['f', 'r<sub>θ</sub> = [[cos_θ −sin_θ; sin_θ cos_θ]]', [['θ', 'angolo in senso <b>antiorario</b>, intorno all’origine'], ['prima colonna', '(cos θ, sin θ): dove va e₁'], ['seconda colonna', '(−sin θ, cos θ): dove va e₂']]],
 ['p', 'Non impararla a memoria, ricostruiscila: e₁ ruotato di θ finisce, per definizione di seno e coseno, in (cos θ, sin θ). Il vettore e₂ è avanti di 90°, quindi finisce in (cos(θ + 90°), sin(θ + 90°)), che è (−sin θ, cos θ).'],
 ['p', 'Che ruoti davvero <b>ogni</b> vettore lo dicono le formule di addizione. Scrivi v = (ρ cos α, ρ sin α):'],
 ['passi', 'Rotazione di un vettore qualsiasi', [
  ['ρ(cos θ cos α − sin θ sin α) = ρ cos(θ + α)', 'prima riga di r<sub>θ</sub> per v'],
  ['ρ(sin θ cos α + cos θ sin α) = ρ sin(θ + α)', 'seconda riga per v'],
  ['stessa ρ, angolo θ + α', 'la distanza dall’origine non cambia e l’angolo cresce di θ']]],
 ['int', 'È la moltiplicazione per un numero complesso di modulo 1 vista nel Blocco 1: moltiplicare per cos θ + i sin θ somma θ all’argomento.'],
 ['es', 'rotazione di 120° (costruito)', 'Dove va v = (2, 2)?', [
  ['cos 120° = −' + fr('1', '2') + '<br>sin 120° = ' + fr('√3', '2'), 'secondo quadrante: coseno negativo'],
  ['x = −1 − √3', 'prima riga: −' + fr('1', '2') + ' per 2, meno ' + fr('√3', '2') + ' per 2'],
  ['y = √3 − 1', 'seconda riga: ' + fr('√3', '2') + ' per 2, meno ' + fr('1', '2') + ' per 2'],
  ['x² + y² = (4 + 2√3) + (4 − 2√3) = 8', 'controllo: è la lunghezza al quadrato di (2, 2), cioè 4 + 4']],
  'v va in (−1 − √3, √3 − 1), circa (−2,73; 0,73): secondo quadrante, coerente con 45° + 120° = 165°.'],
 ['err', 'Mettere il meno nel posto sbagliato e ottenere la rotazione oraria. Prova con θ = 90°: e₁ deve finire in (0, 1), quindi il seno positivo sta nella prima colonna, in basso.'],
 ['ricorda', ['A(v) = av: la matrice è una funzione del piano.', 'Colonne = immagini di e₁ ed e₂.', 'Diagonale: ogni asse ha il suo fattore; segno meno ribalta, zero schiaccia.', 'r<sub>θ</sub>: antiorario, prima colonna (cos θ, sin θ).', 'L’origine resta sempre ferma: A(0) = 0.']],
 ['prova', [['Che cosa fa la matrice [[0 −1; 1 0]]?', 'Rotazione di 90° antioraria: e₁ va in (0, 1), e₂ in (−1, 0).'], ['Una trasformazione lineare può spostare tutto il piano di (3, 0)?', 'No: l’origine finirebbe in (3, 0), mentre il prodotto di a per il vettore nullo è sempre il vettore nullo.'], ['La matrice diagonale con 4 e 1/4: che area ha l’immagine del quadrato unitario?', 'Un rettangolo di lati 4 e 1/4, area 1: deforma ma conserva l’area.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
