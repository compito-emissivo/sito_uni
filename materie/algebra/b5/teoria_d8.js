/* Teoria del Blocco 5 di algebra · settimana 8 (nucleo e immagine, somma, intersezione, generatori, indipendenza). Fonti: note di D'Adderio p. 44-50, appunti di Edoardo p. 64-69. Regole di scrittura in teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, P = T.palla;

function figNucleo() {
 return T.svg(334, 196, 'Il nucleo sta nel dominio e finisce tutto nello zero; l’immagine sta nel codominio.', T.riq(6, 26, 140, 134, { c: C.mu }) + T.riq(190, 26, 138, 134, { c: C.mu })
  + L(22, 128, 130, 58, C.p, 0, 3) + P(76, 93, 5, C.tx) + s(76, 113, '0', { a: 'middle', b: 1 }) + s(128, 48, 'Ker A', { a: 'end', c: C.p, b: 1 })
  + U.area([[206, 130], [290, 146], [312, 62], [228, 46]], C.ok, 0.2) + P(259, 96, 5, C.tx) + s(259, 116, '0', { a: 'middle', b: 1 }) + s(262, 70, 'Im A', { a: 'middle', c: C.ok, b: 1 })
  + F(132, 60, 250, 93, C.p, 1) + F(84, 94, 250, 96, C.p, 1) + F(30, 126, 251, 100, C.p, 1) + s(76, 18, 'dominio V', { a: 'middle' }) + s(259, 18, 'codominio W', { a: 'middle' }) + s(6, 184, 'tutto il nucleo viene schiacciato in 0', { c: C.p }));
}
function figSomma() {
 return U.spazio(330, 226, 150, 150, 44, 'Due rette per l’origine generano un piano: ogni vettore del piano è somma di un pezzo su ciascuna.', [2.2, 3.7, 2.9], function (p) {
  var a = [0.3, 1.5, 0.3], b = [0.4, -0.5, 1.2], q = function (h, k) { return p(a[0] * h + b[0] * k, a[1] * h + b[1] * k, a[2] * h + b[2] * k); };
  return U.area([q(-0.9, -0.7), q(2, -0.7), q(2, 1.9), q(-0.9, 1.9)], C.ok, 0.14) + U.li(q(-0.9, 0), q(2, 0), C.p, 0, 2) + U.li(q(0, -0.7), q(0, 1.9), C.s, 0, 2) + U.li(q(1.4, 0), q(1.4, 1.3), C.mu, 1) + U.li(q(0, 1.3), q(1.4, 1.3), C.mu, 1) + U.fr(q(0, 0), q(1.4, 0), C.p) + U.fr(q(0, 0), q(0, 1.3), C.s) + U.fr(q(0, 0), q(1.4, 1.3), C.ok) + U.tx(q(1.4, 0), 9, -5, 'w₁', { c: C.p, b: 1 }) + U.tx(q(0, 1.3), -10, 4, 'w₂', { a: 'end', c: C.s, b: 1 }) + U.tx(q(1.4, 1.3), -6, -9, 'w₁ + w₂', { a: 'middle', c: C.ok, b: 1 }); });
}
function figInters() {
 return U.spazio(330, 226, 140, 128, 44, 'Due piani per l’origine si tagliano lungo una retta per l’origine.', [2.6, 4, 2.6], function (p) {
  var d = function (k, z) { return p(0.9 * k, 1.1 * k, z); };
  return U.area([p(-1.6, -1.9, 0), p(1.9, -1.9, 0), p(1.9, 2.6, 0), p(-1.6, 2.6, 0)], C.p, 0.16) + U.area([d(-1.6, -0.8), d(2, -0.8), d(2, 1.6), d(-1.6, 1.6)], C.s, 0.16) + U.li(d(-1.6, 0), d(2, 0), C.ok, 0, 3.4) + P(p(0, 0, 0)[0], p(0, 0, 0)[1], 4.5, C.tx) + U.tx(p(-1.6, 2.6, 0), -34, 17, 'W₁', { a: 'end', c: C.p, b: 1 }) + U.tx(d(-1.6, 1.6), 0, -9, 'W₂', { a: 'middle', c: C.s, b: 1 }) + s(322, 218, 'W₁ ∩ W₂: una retta', { a: 'end', c: C.ok, b: 1 }); });
}
function figSpan() {
 var d = function (alt, t, f) { return T.svg(190, 176, alt, f([84, 96]) + P(84, 96, 4.5, C.tx) + s(95, 170, t, { a: 'middle', b: 1 })); };
 var v = [40, -14], w = [14, -38], q = function (o, h, k) { return [o[0] + v[0] * h + w[0] * k, o[1] + v[1] * h + w[1] * k]; };
 return [d('Un vettore non nullo genera una retta.', '⟨v⟩: retta', function (o) { return U.li(q(o, -1.9, 0), q(o, 2.4, 0), C.p, 0, 2.6) + U.fr(o, q(o, 1, 0), C.s) + U.tx(q(o, 1, 0), 0, 20, 'v', { a: 'middle', c: C.s, b: 1 }); }),
  d('Due vettori non allineati generano un piano: la griglia delle loro combinazioni.', '⟨v, w⟩: piano', function (o) { var h = '', k; for (k = -1; k <= 2; k++) h += U.li(q(o, -1.3, k * 0.9), q(o, 1.9, k * 0.9), C.mu, 1) + U.li(q(o, k * 0.9, -1.2), q(o, k * 0.9, 1.9), C.mu, 1); return h + U.fr(o, q(o, 1, 0), C.s) + U.fr(o, q(o, 0, 1), C.ok) + U.tx(q(o, 1, 0), 4, 20, 'v', { a: 'middle', c: C.s, b: 1 }) + U.tx(q(o, 0, 1), -8, 0, 'w', { a: 'end', c: C.ok, b: 1 }); })];
}
function figGeneratori() {
 var d = function (alt, n, k, t) { var o = [70, 116], a = [o[0] + 72, o[1] - 14], b = [o[0] + 6, o[1] - 70], c = [o[0] + 57, o[1] - 64]; return T.svg(190, 176, alt, U.area([[14, 142], [152, 142], [182, 28], [44, 28]], C.p, 0.12) + U.fr(o, a, C.p) + U.fr(o, b, C.s) + (n > 2 ? U.fr(o, c, C.d) + U.tx(c, 6, -8, 'u', { c: C.d, b: 1 }) : '') + P(o[0], o[1], 4.5, C.tx) + U.tx(a, -2, 20, 'v', { a: 'middle', c: C.p, b: 1 }) + U.tx(b, -7, -4, 'w', { a: 'end', c: C.s, b: 1 }) + s(95, 168, t, { a: 'middle', b: 1 })); };
 return [d('Tre generatori di un piano, uno superfluo.', 3, 0, 'u è di troppo'), d('Senza u il piano generato è lo stesso.', 2, 0, 'stesso piano')];
}
function figIndip() {
 var o = [40, 128], a = [134, 108], b = [104, 46];
 return [T.svg(190, 176, 'Due vettori non allineati: nessun giro torna all’origine, se le dosi non sono nulle.', U.fr(o, [o[0] + 104, o[1] - 22], C.p) + U.fr(o, [o[0] + 40, o[1] - 88], C.s) + P(o[0], o[1], 4.5, C.tx) + s(140, 126, 'v₁', { a: 'middle', c: C.p, b: 1 }) + s(90, 38, 'v₂', { a: 'middle', c: C.s, b: 1 }) + s(95, 168, 'indipendenti', { a: 'middle', c: C.ok, b: 1 })),
  T.svg(190, 176, 'Tre multipli messi in fila chiudono un triangolo e tornano all’origine.', U.fr(o, a, C.p) + U.fr(a, b, C.s) + U.fr(b, o, C.d) + P(o[0], o[1], 4.5, C.tx) + s(92, 138, 'λ₁v₁', { a: 'middle', c: C.p, b: 1 }) + s(128, 74, 'λ₂v₂', { c: C.s, b: 1 }) + s(62, 80, 'λ₃v₃', { a: 'end', c: C.d, b: 1 }) + s(95, 168, 'dipendenti', { a: 'middle', c: C.d, b: 1 }))];
}

SITO.teoria('algebra', 'b5', U.V({
'd8': { filo: 'Sai che cos’è un sottospazio. Adesso impari a costruirne: schiacciando o seguendo una trasformazione (nucleo e immagine), unendo o incrociando sottospazi che hai già (somma e intersezione), oppure partendo da pochi vettori e prendendo tutte le combinazioni. L’ultima domanda è quella che apre il blocco successivo: quei vettori servono tutti?' },

'd8-1': { domanda: 'Quando una trasformazione schiaccia lo spazio, che cosa va perso e che cosa si può raggiungere?', pezzi: [
 ['p', 'Ogni trasformazione lineare A : V → W porta con sé due sottospazi. Uno dice chi viene <b>annullato</b>, l’altro dove si può <b>arrivare</b>.'],
 ['f', 'Ker(A) := {v ∈ V | A(v) = 0}<br>Im(A) := {A(v) | v ∈ V}', [['Ker(A) ⊆ V', '<b>nucleo</b> (kernel): sta nel dominio'], ['Im(A) ⊆ W', '<b>immagine</b>: sta nel codominio'], ['0', 'qui è il vettore nullo di W']]],
 ['fig', figNucleo(), 'Il nucleo non è un punto speciale: è tutto ciò che finisce in 0. Il vettore nullo c’è sempre, spesso non è solo.'],
 ['p', 'Con una matrice li hai già incontrati. Ker(A) sono le soluzioni di ax = 0. Im(A) è l’insieme dei b per cui ax = b è compatibile, cioè le combinazioni delle colonne.'],
 ['h', 'Perché sono sottospazi'],
 ['passi', 'Il nucleo, con il criterio', [['A(0) = 0', 'lo zero c’è'], ['A(v + w) = A(v) + A(w) = 0 + 0 = 0', 'se v e w sono nel nucleo, lo è la somma'], ['A(λv) = λA(v) = λ0 = 0', 'e lo sono i multipli']]],
 ['passi', 'L’immagine, con il criterio', [['0 = A(0)', 'lo zero è raggiunto'], ['A(v) + A(w) = A(v + w)', 'la somma di due arrivi è l’arrivo della somma'], ['λA(v) = A(λv)', 'il multiplo di un arrivo è un arrivo']]],
 ['p', 'Nota la differenza. Per il nucleo <b>calcoli</b> A della somma. Per l’immagine devi <b>trovare</b> chi arriva in quel punto. È lo stesso schema in ogni esercizio: «sta nell’immagine» significa «esiste una partenza».'],
 ['h', 'Trasportare sottospazi'],
 ['p', 'Il risultato vale più in generale. Se Z è un sottospazio di V, la sua immagine A(Z) è un sottospazio di W. Se Y è un sottospazio di W, la preimmagine A⁻¹(Y) = {v | A(v) ∈ Y} è un sottospazio di V. Nucleo e immagine sono i casi Y = {0} e Z = V.'],
 ['es', 'nucleo, immagine, preimmagine (costruito)', 'A : R³ → R² ha matrice a = [[1 2 −1; 1 3 1]]. Trova Ker(A), Im(A), e la preimmagine dell’asse x di R².', [
  ['x + 2y − z = 0, x + 3y + z = 0', 'il nucleo è il sistema omogeneo'],
  ['y + 2z = 0', 'seconda meno prima: y = −2z'],
  ['x = −2y + z = 5z', 'dalla prima: Ker(A) = {t(5, −2, 1)}'],
  ['A(1, 0, 0) = (1, 1), A(0, 1, 0) = (2, 3)', 'due colonne non allineate: le combinazioni coprono R²'],
  ['A(x, y, z) ∈ asse x ⟺ x + 3y + z = 0', 'la seconda componente deve essere 0']],
  'Ker(A) è la retta di (5, −2, 1), Im(A) = R², la preimmagine dell’asse x è il piano x + 3y + z = 0. Controllo: 5 − 6 + 1 = 0, il nucleo sta dentro il piano.'],
 ['p', 'Quell’ultimo controllo vale sempre. Ogni sottospazio Y contiene 0, quindi A⁻¹(Y) contiene tutto il nucleo. Se la preimmagine che hai trovato non lo contiene, c’è un errore.'],
 ['h', 'Il nucleo misura l’iniettività'],
 ['f', 'A iniettiva ⟺ Ker(A) = {0}', [['iniettiva', 'vettori diversi hanno immagini diverse'], ['{0}', 'solo il vettore nullo va in 0'], ['ipotesi', 'A <b>lineare</b>: per funzioni qualsiasi è falso']]],
 ['p', 'Il motivo è in una riga: A(v) = A(w) equivale ad A(v − w) = 0, cioè v − w ∈ Ker(A). Se il nucleo contiene solo 0, allora v = w. Se contiene un u ≠ 0, i punti v e v + u finiscono nello stesso posto. Per l’altra proprietà: A è suriettiva quando Im(A) = W.'],
 ['idea', 'Il nucleo dice quanto puoi spostarti alla partenza senza che all’arrivo si veda nulla.'],
 ['err', 'Scambiare le due case: il nucleo ha tante componenti quante le <b>colonne</b> di a, l’immagine quante le <b>righe</b>. Altro errore: prendere come preimmagine di un singolo punto b ≠ 0 un sottospazio. Non lo è mai, perché non contiene 0.'],
 ['ricorda', ['Ker(A) = chi va in 0, nel dominio.', 'Im(A) = chi viene raggiunto, nel codominio.', 'Con una matrice: soluzioni di ax = 0 e combinazioni delle colonne.', 'Immagini e preimmagini di sottospazi sono sottospazi.', 'A lineare è iniettiva se e solo se il nucleo è {0}.']],
 ['prova', [['A(x, y) = x − 3y, da R² a R. Nucleo e immagine?', 'Nucleo: la retta dei multipli di (3, 1). Immagine: tutto R.'], ['Se Ker(A) = V, che trasformazione è?', 'Quella nulla: manda ogni vettore in 0.'], ['A è lineare, u ∈ Ker(A) e A(v) = b. Quanto vale A(v + 4u)?', 'b + 4 · 0 = b: è ancora una soluzione.']]]
] },

'd8-2': { domanda: 'Se l’unione di due rette non è un sottospazio, qual è il modo giusto di metterle insieme?', pezzi: [
 ['p', 'Mettere insieme due sottospazi come insiemi non funziona: prendi un vettore da uno, un vettore dall’altro, li sommi ed esci. Il rimedio è includere fin dall’inizio tutte quelle somme.'],
 ['f', 'W₁ + W₂ := {w₁ + w₂ | w₁ ∈ W₁, w₂ ∈ W₂}', [['W₁, W₂', 'due sottospazi dello stesso V'], ['w₁ + w₂', 'un pezzo preso da ciascuno'], ['W₁ + W₂', 'l’insieme di <b>tutte</b> le somme possibili']]],
 ['fig', figSomma(), 'Due rette distinte per l’origine: la loro somma è il piano che le contiene. L’unione sarebbe solo le due rette.'],
 ['p', 'La somma contiene W₁ (scegli w₂ = 0) e contiene W₂. È un sottospazio, e la verifica è un riordino di addendi.'],
 ['passi', 'La somma è un sottospazio', [['0 = 0 + 0', 'lo zero sta in entrambi'], ['(w₁ + w₂) + (v₁ + v₂) = (w₁ + v₁) + (w₂ + v₂)', 'raggruppo i pezzi di W₁ e quelli di W₂'], ['λ(w₁ + w₂) = λw₁ + λw₂', 'ogni pezzo resta nel suo sottospazio']]],
 ['idea', 'L’unione mette le due rette una accanto all’altra. La somma riempie tutto ciò che si raggiunge camminando prima lungo una e poi lungo l’altra.'],
 ['h', 'Somma diretta'],
 ['p', 'A volte lo stesso vettore si può spezzare in un solo modo, a volte in tanti. Dipende da quanto i due sottospazi si sovrappongono.'],
 ['f', 'la somma W₁ + W₂ è diretta se W₁ ∩ W₂ = {0}', [['W₁ ∩ W₂', 'i vettori in comune'], ['{0}', 'solo il vettore nullo, che c’è per forza'], ['simbolo', 'in molti testi si scrive W₁ ⊕ W₂']]],
 ['p', 'La conseguenza pratica: in una somma diretta ogni vettore si scrive come w₁ + w₂ <b>in un solo modo</b>. Si dimostra supponendo due scritture.'],
 ['passi', 'Unicità della scomposizione', [['w₁ + w₂ = v₁ + v₂', 'due scritture dello stesso vettore'], ['w₁ − v₁ = v₂ − w₂', 'separo: a primo membro sto in W₁, a secondo in W₂'], ['w₁ − v₁ = 0, v₂ − w₂ = 0', 'quel vettore sta in entrambi, quindi è 0'], ['w₁ = v₁, w₂ = v₂', 'le due scritture coincidono']]],
 ['p', 'Vale anche il contrario. Se esiste u ≠ 0 in comune, allora 0 = 0 + 0 = u + (−u): lo zero ha già due scritture.'],
 ['es', 'due rette in R³ (costruito)', 'W₁ = {a(1, 1, 0)}, W₂ = {b(0, 1, 1)}. Descrivi W₁ + W₂ e scomponi (2, 5, 3).', [
  ['a(1, 1, 0) + b(0, 1, 1) = (a, a + b, b)', 'la somma generica'],
  ['y = x + z', 'la seconda componente è la somma delle altre: è un piano'],
  ['5 = 2 + 3', '(2, 5, 3) sta nel piano'],
  ['a = 2, b = 3', 'prima e terza componente'],
  ['a(1, 1, 0) = b(0, 1, 1) solo se a = b = 0', 'intersezione {0}: somma diretta']],
  'W₁ + W₂ è il piano x − y + z = 0, somma diretta. (2, 5, 3) = (2, 2, 0) + (0, 3, 3), e non esiste altra scomposizione.'],
 ['es', 'una somma non diretta (costruito)', 'W₁ è il piano z = 0, W₂ il piano x = 0. Scomponi (1, 1, 1) in due modi.', [
  ['(1, 1, 0) + (0, 0, 1)', 'la y tutta nel primo pezzo'],
  ['(1, 0, 0) + (0, 1, 1)', 'la y tutta nel secondo'],
  ['(0, 1, 0)', 'la differenza fra i due primi pezzi: è un vettore comune']],
  'Le scomposizioni sono infinite: puoi dividere la y come vuoi, perché l’asse y sta in entrambi i piani.'],
 ['h', 'Contare le direzioni'],
 ['p', 'Per ora in modo intuitivo: retta = 1, piano = 2, spazio = 3. Due rette distinte danno un piano, 1 + 1 = 2. Retta e piano che non la contiene danno R³, 1 + 2 = 3. Due piani distinti danno R³, ma 2 + 2 = 4: l’1 in più è la retta che hanno in comune, contata due volte. Nel prossimo blocco diventa un teorema, la formula di Grassmann.'],
 ['err', 'Credere che la somma sia diretta quando i due sottospazi sono «diversi». Diversi non basta: due piani distinti hanno in comune una retta. Il controllo è sempre sull’intersezione. E non dire che è vuota: contiene almeno 0.'],
 ['ricorda', ['Somma = tutte le somme w₁ + w₂, non l’unione.', 'È un sottospazio che contiene entrambi.', 'Diretta ⟺ intersezione {0}.', 'Diretta ⟺ ogni vettore si scompone in un solo modo.', 'Le direzioni in comune vanno contate una volta sola.']],
 ['prova', [['Quanto fa W + W?', 'W: sommando due vettori di W resti in W.'], ['W₁ ⊆ W₂. Quanto fa W₁ + W₂?', 'W₂. È diretta solo se W₁ = {0}.'], ['Una somma di due piani per l’origine di R³ può essere diretta?', 'No: due piani per l’origine hanno sempre in comune almeno una retta.']]]
] },

'd8-3': { domanda: 'Se un vettore deve rispettare due condizioni insieme, l’insieme che resta è ancora un sottospazio?', pezzi: [
 ['p', 'Sì, ed è il modo più naturale di costruirne. Ogni equazione omogenea taglia un sottospazio. Metterne insieme due vuol dire tenere solo i vettori che stanno in entrambi.'],
 ['f', 'W₁ ∩ W₂ := {v ∈ V | v ∈ W₁ e v ∈ W₂}', [['∩', 'intersezione: le due condizioni valgono <b>insieme</b>'], ['W₁, W₂', 'sottospazi dello stesso V'], ['più di due', 'stessa definizione, v sta in tutti i Wᵢ']]],
 ['fig', figInters(), 'Due piani distinti per l’origine: in comune hanno una retta per l’origine.'],
 ['passi', 'L’intersezione è un sottospazio', [['0 ∈ W₁ e 0 ∈ W₂', 'quindi 0 sta nell’intersezione'], ['v, w ∈ W₁ ∩ W₂ ⟹ v + w ∈ W₁', 'W₁ è chiuso per somma'], ['e anche v + w ∈ W₂', 'lo è pure W₂: la somma sta in entrambi'], ['λv ∈ W₁ e λv ∈ W₂', 'stesso ragionamento per i multipli']]],
 ['p', 'La dimostrazione non usa mai il fatto che i sottospazi siano due. Funziona con dieci, e anche con infiniti: basta che ogni verifica si possa fare dentro ciascuno.'],
 ['idea', 'Un sistema omogeneo è un’intersezione: ogni riga è un sottospazio, le soluzioni sono ciò che sopravvive a tutte le righe.'],
 ['h', 'Come si calcola'],
 ['p', 'Dipende da come sono dati i sottospazi. Ci sono tre casi.'],
 ['tab', ['W₁ e W₂ dati con', 'Che cosa fai'], [['equazioni, equazioni', 'metti tutto in un solo sistema'], ['parametri, equazioni', 'sostituisci i parametri nelle equazioni'], ['parametri, parametri', 'uguagli, oppure passi uno dei due a equazioni']]],
 ['es', 'lo stesso conto in due modi (costruito)', 'W₁ è il piano x + y − z = 0, W₂ il piano x − 2y = 0. Trova W₁ ∩ W₂ con le equazioni; poi descrivendo W₁ come {a(1, 0, 1) + b(0, 1, 1)}.', [
  ['x = 2y', 'dalla seconda equazione'],
  ['z = x + y = 3y', 'dalla prima'],
  ['(2t, t, 3t)', 'primo modo: y = t libera'],
  ['(a, b, a + b)', 'secondo modo: il vettore generico di W₁'],
  ['a − 2b = 0, quindi a = 2b', 'deve rispettare l’equazione di W₂'],
  ['(2b, b, 3b)', 'sostituisco']],
  'La retta dei multipli di (2, 1, 3), con entrambi i metodi. Controllo: 2 + 1 − 3 = 0 e 2 − 2 = 0.'],
 ['es', 'due descrizioni con parametri (costruito)', 'W₁ = {a(1, 0, 1) + b(0, 1, 1)} e W₃ = {c(1, 1, 0) + d(0, 0, 1)}. Trova l’intersezione.', [
  ['(a, b, a + b) = (c, c, d)', 'lo stesso vettore scritto in due modi: parametri con nomi diversi'],
  ['a = c, b = c, d = a + b', 'componente per componente'],
  ['a = b = c = t, d = 2t', 'un solo parametro libero']],
  'La retta dei multipli di (1, 1, 2). Controllo: in W₃ con c = 1, d = 2; in W₁ con a = b = 1.'],
 ['p', 'Nel secondo esempio i parametri dei due sottospazi devono avere lettere <b>diverse</b>. Usando a e b per entrambi chiederesti che il vettore abbia le stesse dosi nelle due descrizioni, che è una richiesta molto più forte e quasi sempre sbagliata.'],
 ['h', 'Intersezione, unione, somma'],
 ['ul', ['L’<b>intersezione</b> è il più grande sottospazio contenuto in entrambi.', 'La <b>somma</b> è il più piccolo sottospazio che li contiene entrambi.', 'L’<b>unione</b> sta in mezzo e in generale non è un sottospazio. Lo è solo se uno dei due contiene l’altro.']],
 ['p', 'L’ultima frase si vede così. Se nessuno contiene l’altro, prendi v che sta solo in W₁ e w che sta solo in W₂. Se v + w fosse in W₁, allora w = (v + w) − v sarebbe in W₁: contraddizione. Lo stesso per W₂. Quindi v + w è fuori dall’unione.'],
 ['h', 'Casi in R³'],
 ['p', 'Due piani distinti per l’origine: una retta. Una retta e un piano per l’origine: solo {0}, oppure la retta intera se è contenuta. Non esistono intersezioni vuote. È la differenza con rette e piani qualsiasi, che possono essere paralleli o sghembi: qui passano tutti per l’origine.'],
 ['err', 'Scrivere W₁ ∩ W₂ = ∅ per dire che «non si toccano». Due sottospazi hanno sempre in comune il vettore nullo: la scrittura giusta è {0}. Un insieme vuoto e un insieme con un elemento sono cose diverse.'],
 ['ricorda', ['Intersezione = condizioni valide insieme.', 'È sempre un sottospazio, anche per famiglie infinite.', 'Equazioni con equazioni: un unico sistema.', 'Parametri con parametri: lettere diverse, poi uguaglia.', 'Contiene sempre 0: mai vuota.']],
 ['prova', [['In R⁴ quante equazioni descrivono l’intersezione di {x₁ = 0} e {x₂ = x₃}?', 'Due, messe a sistema: restano i vettori (0, t, t, s).'], ['W₁ ∩ W₂ = W₁. Che cosa puoi dire?', 'W₁ è contenuto in W₂.'], ['Ker(A) ∩ Ker(B) è un sottospazio?', 'Sì, intersezione di sottospazi: sono i vettori annullati da entrambe.']]]
] },

'd8-4': { domanda: 'Se hai a disposizione solo due vettori, fin dove puoi arrivare?', pezzi: [
 ['p', 'Con somme e multipli puoi costruire tutte le combinazioni λv + µw. L’insieme dei punti raggiungibili è il sottospazio che quei vettori <b>generano</b>. È il modo più economico di descrivere un sottospazio infinito: dai pochi vettori e lasci variare le dosi.'],
 ['f', '⟨X⟩ := {λ₁v₁ + … + λ<sub>k</sub>v<sub>k</sub>}', [['X ⊆ V', 'l’insieme di partenza, anche infinito'], ['v₁, …, v<sub>k</sub> ∈ X', 'un numero <b>finito</b> di vettori scelti da X'], ['λᵢ ∈ R', 'le dosi, qualsiasi'], ['⟨X⟩', 'in molti testi si scrive Span(X)']]],
 ['p', 'Per convenzione ⟨∅⟩ = {0}: senza ingredienti resti fermo all’origine. E attenzione alle parentesi: {v, w} sono due vettori, ⟨v, w⟩ è un insieme infinito.'],
 ['fig', figSpan(), 'Un vettore non nullo genera una retta. Un secondo vettore, se non è allineato, apre un piano.'],
 ['p', 'Il terzo vettore apre lo spazio solo se è fuori da quel piano. Se è dentro, non aggiunge nulla: era già una combinazione degli altri due.'],
 ['h', 'È un sottospazio'],
 ['passi', 'Verifica', [['0 = 0v', 'con un qualsiasi v ∈ X'], ['(λ₁v₁ + …) + (µ₁w₁ + …)', 'somma di due combinazioni: è una combinazione più lunga'], ['λ(λ₁v₁ + …) = (λλ₁)v₁ + …', 'un multiplo cambia solo le dosi']]],
 ['h', 'Il più piccolo possibile'],
 ['p', 'Fra tutti i sottospazi che contengono X, ⟨X⟩ è il più piccolo. Il motivo: se W è un sottospazio e contiene i vettori di X, deve contenere i loro multipli e le somme, quindi tutte le combinazioni. Non può fare a meno di nessun punto di ⟨X⟩.'],
 ['f', 'X ⊆ W ⟹ ⟨X⟩ ⊆ W', [['W', 'un <b>sottospazio</b> di V'], ['uso', 'per dimostrare che ⟨X⟩ sta in W basta controllare i vettori di X']]],
 ['p', 'Questa regola fa risparmiare tempo. Per provare che infiniti vettori stanno in W ne controlli due o tre. E per provare ⟨X⟩ = ⟨Y⟩ basta mostrare che i vettori di X stanno in ⟨Y⟩ e viceversa.'],
 ['idea', 'X è la lista degli ingredienti, ⟨X⟩ il menù completo. Due liste diverse possono dare lo stesso menù.'],
 ['h', 'Il vettore b appartiene a ⟨X⟩?'],
 ['p', 'È la domanda standard. Scrivi b come combinazione con dosi incognite: è un sistema lineare, con i vettori di X in colonna. Compatibile vuol dire sì.'],
 ['es', 'dentro o fuori (costruito)', 'X = {(1, 2, 0), (0, 1, −1)}. I vettori (2, 7, −3) e (1, 1, 0) stanno in ⟨X⟩? Trova anche l’equazione di ⟨X⟩.', [
  ['a(1, 2, 0) + b(0, 1, −1) = (a, 2a + b, −b)', 'il vettore generico di ⟨X⟩'],
  ['a = 2, b = 3', 'per (2, 7, −3): prima e terza componente'],
  ['2 · 2 + 3 = 7', 'la seconda torna: è dentro'],
  ['a = 1, b = 0', 'per (1, 1, 0)'],
  ['2 · 1 + 0 = 2', 'la seconda dovrebbe essere 1: è fuori'],
  ['y = 2x − z', 'elimino i parametri con a = x e b = −z']],
  '(2, 7, −3) sì, con dosi 2 e 3; (1, 1, 0) no. ⟨X⟩ è il piano 2x − y − z = 0.'],
 ['p', 'Con l’equazione il controllo diventa immediato: 4 − 7 + 3 = 0 per il primo, 2 − 1 − 0 = 1 per il secondo. Se devi testare molti vettori conviene passare all’equazione. Se devi costruirne, tieni i generatori.'],
 ['h', 'Fuori da R³'],
 ['p', 'Nei polinomi ⟨1, x, x²⟩ è l’insieme dei polinomi di grado al massimo 2, perché la combinazione generica è a + bx + cx². Se X = {1, x, x², x³, …} è infinito, ⟨X⟩ è tutto R[x]: ogni polinomio usa un numero finito di potenze. Ecco perché la definizione parla di combinazioni finite: una somma infinita, qui, non ha significato.'],
 ['err', 'Dire che ⟨v, w⟩ è sempre un piano. Se w è un multiplo di v resta una retta; se sono entrambi nulli resta {0}. Prima di dire «piano» controlla che non siano allineati.'],
 ['ricorda', ['⟨X⟩ = tutte le combinazioni lineari finite di vettori di X.', 'È il più piccolo sottospazio che contiene X.', '⟨∅⟩ = {0}.', 'b ∈ ⟨X⟩ ⟺ il sistema con X in colonna e termine noto b è compatibile.', 'Insiemi diversi possono generare lo stesso sottospazio.']],
 ['prova', [['Che cos’è ⟨(0, 0, 0)⟩?', 'Solo {0}: ogni multiplo del vettore nullo è nullo.'], ['Se w ∈ ⟨v⟩ e w ≠ 0, allora ⟨w⟩ = ⟨v⟩?', 'Sì: w = λv con λ ≠ 0, quindi v = λ⁻¹w. Ognuno genera l’altro.'], ['W è un sottospazio. Quanto vale ⟨W⟩?', 'W stesso: è già chiuso per combinazioni.']]]
] },

'd8-5': { domanda: 'Come capisci se un insieme di vettori basta per costruire tutto lo spazio, e se ne puoi togliere qualcuno?', pezzi: [
 ['p', 'Nell’unità precedente partivi dai vettori e chiedevi dove arrivano. Qui l’obiettivo è fissato: vuoi arrivare <b>ovunque</b>.'],
 ['f', 'X genera V ⟺ ⟨X⟩ = V', [['X', '<b>insieme di generatori</b> di V'], ['in pratica', 'ogni v ∈ V si scrive come combinazione di vettori di X'], ['ogni', 'non basta un vettore riuscito: serve per tutti']]],
 ['p', 'L’esempio modello è la base canonica di R<sup>t</sup>: e₁, …, e<sub>t</sub>, dove eᵢ ha 1 al posto i e 0 altrove. Un vettore qualsiasi si scrive (x₁, …, x<sub>t</sub>) = x₁e₁ + … + x<sub>t</sub>e<sub>t</sub>. Le dosi sono le componenti stesse.'],
 ['p', 'Ogni X genera sempre <b>qualcosa</b>: il proprio ⟨X⟩. La frase «è un insieme di generatori» è incompleta se non dici di quale spazio.'],
 ['h', 'Il test in R<sup>s</sup>'],
 ['p', 'Metti i vettori in colonna in una matrice a. X genera R<sup>s</sup> se ax = b ha soluzione <b>per ogni</b> b. L’unico modo di fallire è una riga di zeri nella forma a scalini, che con certi b darebbe 0 = numero non nullo.'],
 ['f', 'X genera R<sup>s</sup> ⟺ un pivot in ogni riga', [['colonne di a', 'i vettori di X'], ['pivot', 'dopo la riduzione a scalini'], ['s righe', 'servono s pivot, quindi almeno s vettori']]],
 ['es', 'tre vettori di R³ (costruito)', 'X = {(1, 1, 0), (0, 1, 1), (1, 0, 1)} genera R³? Trova le dosi per ottenere (2, 0, 0).', [
  ['[[1 0 1; 1 1 0; 0 1 1]]', 'vettori in colonna'],
  ['[[1 0 1; 0 1 −1; 0 1 1]]', 'R₂ ← R₂ − R₁'],
  ['[[1 0 1; 0 1 −1; 0 0 2]]', 'R₃ ← R₃ − R₂: tre righe, tre pivot'],
  ['α + γ = 2, α + β = 0, β + γ = 0', 'dosi per (2, 0, 0), componente per componente'],
  ['β = −α, γ = α', 'dalle ultime due'],
  ['α = 1, β = −1, γ = 1', 'dalla prima: 2α = 2']],
  'Sì, genera R³. (1, 1, 0) − (0, 1, 1) + (1, 0, 1) = (2, 0, 0).'],
 ['h', 'Aggiungere e togliere'],
 ['p', 'Aggiungere vettori a un insieme di generatori non fa danni: le vecchie combinazioni ci sono ancora, basta mettere dose 0 ai nuovi. Togliere è delicato. Si può togliere un vettore solo se gli altri sanno <b>ricostruirlo</b>.'],
 ['fig', figGeneratori(), 'Nel piano di v e w il vettore u si ottiene dagli altri due: toglierlo non restringe il piano.'],
 ['f', 'x ∈ ⟨X \\ {x}⟩ ⟹ ⟨X \\ {x}⟩ = ⟨X⟩', [['X \\ {x}', 'l’insieme X senza il vettore x'], ['x ∈ ⟨…⟩', 'x è combinazione degli altri: è <b>superfluo</b>'], ['conclusione', 'senza x si genera lo stesso spazio']]],
 ['p', 'Il motivo è una sostituzione. In ogni combinazione che usa x, metti al posto di x la sua ricetta: restano solo gli altri vettori.'],
 ['es', 'eliminare un superfluo (costruito)', 'Y = {(1, 2), (2, 4), (0, 1)} genera R². Quale vettore puoi togliere? Riscrivi 3(1, 2) + 2(2, 4) − (0, 1) senza di lui.', [
  ['(2, 4) = 2(1, 2)', 'è superfluo'],
  ['3(1, 2) + 2 · 2(1, 2) − (0, 1)', 'metto la ricetta al suo posto'],
  ['7(1, 2) − (0, 1)', 'raccolgo: 3 + 4 = 7']],
  'Si toglie (2, 4). Il vettore è (7, 13) in entrambi i modi. In alternativa si poteva togliere (1, 2), che è ½(2, 4), ma non tutti e due.'],
 ['p', 'Il vettore (0, 1) invece è indispensabile: gli altri due stanno sulla retta y = 2x, da soli non uscirebbero.'],
 ['idea', 'Un insieme di generatori è una cassetta degli attrezzi completa. Può contenere doppioni. Toglierli uno alla volta, controllando ogni volta, porta alla cassetta minima.'],
 ['h', 'I generatori del nucleo'],
 ['p', 'Quando risolvi ax = 0 con Gauss scrivi le soluzioni come λ₁v₁ + … + λ<sub>k</sub>v<sub>k</sub>, un vettore per ogni variabile libera. Questa scrittura dice esattamente Ker(A) = ⟨v₁, …, v<sub>k</sub>⟩. L’algoritmo ti consegna generatori già pronti. Quanto all’immagine, i generatori sono le colonne di a.'],
 ['p', 'Non sempre un insieme finito basta. R[x] non ha generatori finiti: se ne prendi un numero finito, c’è un grado massimo n, e combinandoli non superi mai n. Il polinomio x<sup>n+1</sup> resta fuori.'],
 ['err', 'Togliere insieme due vettori perché «ciascuno è superfluo». In Y sia (1, 2) sia (2, 4) sono superflui <b>finché c’è l’altro</b>. Tolto il primo, il secondo diventa necessario. Si toglie un vettore alla volta e si ricontrolla.'],
 ['ricorda', ['X genera V: ogni v è combinazione di X.', 'In R<sup>s</sup>: vettori in colonna, un pivot in ogni riga.', 'Per R<sup>s</sup> servono almeno s vettori.', 'Aggiungere conserva i generatori, togliere solo se il vettore è superfluo.', 'Gauss dà i generatori del nucleo, le colonne quelli dell’immagine.']],
 ['prova', [['Quattro vettori di R³ generano sempre R³?', 'No: possono stare tutti in un piano. Quattro è un numero sufficiente, non una garanzia.'], ['Due polinomi generano lo spazio dei polinomi di grado ≤ 2?', 'No: i coefficienti sono tre, come in R³ servono almeno tre generatori.'], ['X genera V e contiene il vettore nullo. Puoi toglierlo?', 'Sì: 0 è combinazione degli altri con dosi nulle, e per convenzione anche dell’insieme vuoto.']]]
] },

'd8-6': { domanda: 'Come riconosci che in un gruppo di vettori nessuno è un doppione degli altri?', pezzi: [
 ['p', 'L’idea è semplice: vettori <b>indipendenti</b> se nessuno si ottiene dagli altri. Controllarlo così sarebbe lungo, un sistema per ogni vettore. La definizione ufficiale fa la stessa domanda una volta sola.'],
 ['f', 'λ₁v₁ + … + λ<sub>k</sub>v<sub>k</sub> = 0<br>⟹ λ₁ = … = λ<sub>k</sub> = 0', [['v₁, …, v<sub>k</sub>', 'vettori distinti'], ['= 0', 'il vettore nullo'], ['⟹', 'l’<b>unico</b> modo di ottenere 0 è con tutte le dosi nulle']]],
 ['p', 'Le dosi tutte nulle danno sempre 0: quello non prova niente. La domanda è se esistono <b>altre</b> dosi. Se esistono, i vettori sono linearmente dipendenti.'],
 ['fig', figIndip(), 'Dipendenti: dei multipli non tutti nulli, messi in fila, riportano all’origine. Indipendenti: per tornare all’origine devi restare fermo.'],
 ['h', 'Perché le due idee coincidono'],
 ['passi', 'Doppione se e solo se dipendenza', [['v₃ = αv₁ + βv₂', 'v₃ è un doppione'], ['αv₁ + βv₂ − v₃ = 0', 'combinazione nulla con una dose −1: dipendenti'], ['λ₁v₁ + λ₂v₂ + λ₃v₃ = 0, λ₃ ≠ 0', 'viceversa, una combinazione nulla non banale'], ['v₃ = −(λ₁/λ₃)v₁ − (λ₂/λ₃)v₂', 'divido per λ₃: v₃ è un doppione']]],
 ['p', 'Si può ricavare un vettore solo se la sua dose è diversa da zero. Per questo «dipendenti» significa che <b>almeno uno</b> è combinazione degli altri, non che lo siano tutti.'],
 ['h', 'Il test con Gauss'],
 ['p', 'La definizione è un sistema omogeneo: vettori in colonna, dosi come incognite. Indipendenti vuol dire che l’unica soluzione è quella nulla, cioè niente variabili libere.'],
 ['f', 'v₁, …, v<sub>k</sub> indipendenti ⟺ un pivot in ogni colonna', [['colonne di a', 'i vettori'], ['colonna senza pivot', 'una dose libera: dipendenza'], ['in R<sup>s</sup>', 'con più di s vettori sono sempre dipendenti']]],
 ['p', 'L’ultima riga viene dal conto: i pivot sono al massimo uno per riga, quindi al massimo s. Con più di s colonne qualcuna resta senza.'],
 ['es', 'trovare la relazione nascosta (costruito)', 'v₁ = (1, 2, −1), v₂ = (2, 1, 1), v₃ = (1, −4, 5). Sono indipendenti?', [
  ['[[1 2 1; 2 1 −4; −1 1 5]]', 'vettori in colonna'],
  ['[[1 2 1; 0 −3 −6; 0 3 6]]', 'R₂ ← R₂ − 2R₁, R₃ ← R₃ + R₁'],
  ['[[1 2 1; 0 −3 −6; 0 0 0]]', 'R₃ ← R₃ + R₂: la terza colonna non ha pivot'],
  ['λ₂ = −2λ₃', 'dalla seconda riga'],
  ['λ₁ = −2λ₂ − λ₃ = 3λ₃', 'dalla prima'],
  ['3v₁ − 2v₂ + v₃ = 0', 'scelgo λ₃ = 1']],
  'Dipendenti: v₃ = −3v₁ + 2v₂. Controllo: (−3 + 4, −6 + 2, 3 + 2) = (1, −4, 5).'],
 ['p', 'Guardali a coppie: nessuno è multiplo di un altro. Eppure stanno tutti e tre sullo stesso piano. Il controllo «a occhio» sulle coppie funziona con due vettori e non con tre.'],
 ['h', 'Indipendenza e unicità'],
 ['p', 'Se i vettori sono indipendenti, ogni elemento di ⟨v₁, …, v<sub>k</sub>⟩ ha <b>una sola</b> ricetta. Due ricette dello stesso vettore, sottratte, danno una combinazione nulla: le differenze delle dosi sono tutte zero. È ciò che permetterà di usare le dosi come coordinate.'],
 ['idea', 'Generatori: abbastanza vettori per arrivare ovunque. Indipendenti: nessuno di troppo. Quando valgono entrambe le cose hai una base, l’argomento del prossimo blocco.'],
 ['es', 'polinomi (costruito)', '1 + x, 1 − x e x² sono indipendenti?', [
  ['a(1 + x) + b(1 − x) + cx² = 0', 'uguale al polinomio nullo, per ogni x'],
  ['(a + b) + (a − b)x + cx² = 0', 'raccolgo per grado'],
  ['a + b = 0, a − b = 0, c = 0', 'un polinomio è nullo se tutti i coefficienti lo sono'],
  ['a = 0, b = 0, c = 0', 'sommo le prime due: 2a = 0']],
  'Sì, sono indipendenti.'],
 ['p', 'Nelle note c’è anche il caso dei vettori che Gauss dà per il nucleo: sono sempre indipendenti. Ciascuno ha 1 al posto della propria variabile libera, dove tutti gli altri hanno 0. In una combinazione nulla, quella componente vale esattamente la sua dose, che quindi è 0.'],
 ['err', 'Scrivere «sono indipendenti perché con dosi nulle viene 0». Questo vale per qualsiasi gruppo di vettori. Bisogna partire da una combinazione nulla con dosi <b>incognite</b> e dimostrare che le dosi sono costrette a essere zero.'],
 ['ricorda', ['Indipendenti: solo le dosi nulle danno 0.', 'Dipendenti: almeno uno è combinazione degli altri.', 'Vettori in colonna: un pivot in ogni colonna.', 'In R<sup>s</sup> più di s vettori sono sempre dipendenti.', 'Indipendenza = una sola ricetta per ogni vettore generato.']],
 ['prova', [['Un solo vettore v è indipendente quando?', 'Quando v ≠ 0: λv = 0 obbliga λ = 0 solo in quel caso.'], ['Togliendo un vettore da un insieme indipendente, resta indipendente?', 'Sì: una relazione fra i rimasti sarebbe una relazione anche nell’insieme intero.'], ['Pivot in ogni riga o in ogni colonna: quale test è per i generatori?', 'Ogni riga per i generatori, ogni colonna per l’indipendenza.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
