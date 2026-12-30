/* Teoria del Blocco 9 di algebra · settimana 12 (determinante, campi). Fonte: note di D'Adderio 2025/26 p. 72-79.
   Scrittura: ~v = freccia sopra, [[1 2; 3 4]] = matrice (vedi materie/algebra/core/pagine.js). Gli esempi "(costruito)" non vengono dalle note. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, P = T.palla;

function figArea() {
 return U.piano(330, 196, 42, 160, 40, 'Parallelogramma costruito sui vettori tre uno e uno due: area cinque.', function (p) {
  return U.area([p(0, 0), p(3, 1), p(4, 3), p(1, 2)], C.ok) + U.fr(p(0, 0), p(3, 1), C.p) + U.fr(p(0, 0), p(1, 2), C.s) + U.tx(p(3, 1), 8, 10, 'x = (3, 1)', { c: C.p, b: 1 }) + U.tx(p(1, 2), -6, -8, 'y = (1, 2)', { a: 'middle', c: C.s, b: 1 }) + U.tx(p(2, 1.5), 0, 5, 'area 5', { a: 'middle', c: C.ok, b: 1 });
 });
}
function figScorre() {
 var d = function (alt, y, t) { return U.piano(190, 164, 26, 118, 32, alt, function (p) { return U.area([p(0, 0), p(2, 0), p(2 + y[0], y[1]), p(y[0], y[1])], C.ok) + U.li(p(-0.4, 2), p(4.8, 2), C.mu, 1, 1) + U.fr(p(0, 0), p(2, 0), C.p) + U.fr(p(0, 0), p(y[0], y[1]), C.s) + U.tx(p(2, 0), -2, 18, 'x', { a: 'middle', c: C.p, b: 1 }) + U.tx(p(y[0], y[1]), 4, -8, t, { a: 'middle', c: C.s, b: 1 }); }); };
 return [d('Parallelogramma di base x e lato y.', [0.6, 2], 'y'), d('Aggiungendo a y un multiplo di x il lato scorre: base e altezza restano uguali.', [2.2, 2], 'y + λx')];
}
function figTri() {
 var h = '', i, j, x, y; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { x = 40 + j * 44; y = 20 + i * 32; h += i === j ? T.riq(x, y, 40, 28, { c: C.ok, r: 6 }) + s(x + 20, y + 19, ['p₁', 'p₂', 'p₃', 'p₄'][i], { a: 'middle', c: C.ok, b: 1 }) : i > j ? s(x + 20, y + 19, '0', { a: 'middle', c: C.mu }) : s(x + 20, y + 19, '∗', { a: 'middle' }); }
 return T.svg(334, 190, 'Matrice a scalini: il determinante è il prodotto della diagonale, con un segno per ogni scambio.', h + s(221, 44, 'sommare righe:', {}) + s(221, 62, 'nulla cambia', { c: C.ok, b: 1 }) + s(221, 94, 'scambiarle:', {}) + s(221, 112, 'cambia segno', { c: C.d, b: 1 }) + s(167, 180, 'det = ± p₁ · p₂ · p₃ · p₄', { a: 'middle', b: 1 }));
}
function figSegni() {
 var h = '', i, j, x, y; for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) { x = 14 + j * 40; y = 20 + i * 36; h += T.riq(x, y, 36, 32, { c: (i + j) % 2 ? C.d : C.p, r: 6 }) + s(x + 18, y + 22, (i + j) % 2 ? '−' : '+', { a: 'middle', c: (i + j) % 2 ? C.d : C.p, b: 1 }); }
 for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) { x = 196 + j * 40; y = 20 + i * 36; var via = i === 2 || j === 1; h += i === 2 && j === 1 ? T.riq(x, y, 36, 32, { c: C.d, r: 6 }) + s(x + 18, y + 22, '4', { a: 'middle', c: C.d, b: 1 }) : s(x + 18, y + 22, ['2', '0', '1', '3', '0', '−2', '1', '4', '5'][3 * i + j], { a: 'middle', c: via ? C.mu : C.ok, b: via ? 0 : 1 }); }
 return T.svg(334, 178, 'La scacchiera dei segni e un minore: tolte riga tre e colonna due restano quattro numeri.', h + L(196, 108, 308, 108, C.mu, 1) + L(254, 20, 254, 88, C.mu, 1) + s(72, 154, 'segni (−1)ⁱ⁺ʲ', { a: 'middle', b: 1 }) + s(252, 154, 'riga 3, colonna 2', { a: 'middle', b: 1 }) + s(252, 172, 'restano 2, 1, 3, −2', { a: 'middle' }));
}
function figBinet() {
 var b = function (x, w, t, c) { return T.riq(x, 40, w, 40, { c: c, r: 8 }) + s(x + w / 2, 65, t, { a: 'middle', c: c, b: 1 }); };
 return T.svg(334, 130, 'Due trasformazioni di seguito: i fattori di area si moltiplicano.', b(8, 74, 'area 1', C.p) + F(86, 60, 126, 60, C.tx) + s(106, 30, 'b: × 2', { a: 'middle' }) + b(130, 74, 'area 2', C.s) + F(208, 60, 248, 60, C.tx) + s(228, 30, 'a: × 5', { a: 'middle' }) + b(252, 74, 'area 10', C.ok) + s(167, 114, 'ab moltiplica le aree per 5 · 2 = 10', { a: 'middle', b: 1 }));
}
function figOrient() {
 var f = function (p, q) { var c = [[0.2, 0.15], [0.2, 0.9], [0.8, 0.9], [0.8, 0.72], [0.4, 0.72], [0.4, 0.58], [0.65, 0.58], [0.65, 0.42], [0.4, 0.42], [0.4, 0.15]]; return U.area(c.map(function (k) { var z = q(k[0], k[1]); return p(z[0], z[1]); }), C.tx, 0.3); };
 var d = function (alt, a, b, t, c) { return U.piano(190, 184, 78, 126, 44, alt, function (p) { var q = function (h, k) { return [a[0] * h + b[0] * k, a[1] * h + b[1] * k]; }; return U.area([p(0, 0), p(a[0], a[1]), p(a[0] + b[0], a[1] + b[1]), p(b[0], b[1])], c) + f(p, q) + s(95, 178, t, { a: 'middle', c: c, b: 1 }); }, 26); };
 return [d('Determinante due: la figura si allarga ma resta dritta.', [2, 0], [0.4, 1], 'det = 2', C.ok), d('Determinante meno uno: la figura è riflessa.', [-1, 0], [0, 1], 'det = −1', C.d)];
}
function figCampi() {
 var r = function (x, y, w, h, c, t, ty) { return T.riq(x, y, w, h, { c: c, r: 12 }) + s(x + 14, ty, t, { c: c, b: 1 }); };
 return T.svg(334, 190, 'Q è contenuto in R, R in C: sono tre campi. Z sta dentro Q ma non è un campo.', r(8, 10, 318, 150, C.p, 'C: campo', 32) + r(24, 44, 250, 106, C.s, 'R: campo', 66) + r(40, 78, 196, 64, C.ok, 'Q: campo', 100) + T.riq(130, 96, 96, 36, { c: C.d, r: 10 }) + s(178, 119, 'Z: no', { a: 'middle', c: C.d, b: 1 }) + s(167, 182, 'in Z non puoi dividere per 2', { a: 'middle' }));
}

SITO.teoria('algebra2', 'b9', U.V({
'd12': { filo: 'A ogni matrice quadrata si può associare un numero che dice due cose insieme: se la matrice è invertibile e di quanto dilata aree e volumi. Prima nasce dalla geometria del piano, poi si estende a n dimensioni con tre sole regole, infine si calcola in due modi. L’ultima unità toglie l’ipotesi «numeri reali» da tutto il corso.' },

'd12-1': { domanda: 'Come si calcola l’area di un parallelogramma avendo solo le coordinate dei lati?', pezzi: [
 ['p', 'Prendi due vettori x e y del piano e chiudi il parallelogramma. Base per altezza funziona, ma ti costringe a cercare un’altezza. C’è una formula che usa soltanto le quattro coordinate.'],
 ['f', 'A<sup>or</sup>(x, y) = x₁y₂ − x₂y₁', [['x = (x₁, x₂)', 'primo vettore, <b>prima colonna</b>'], ['y = (y₁, y₂)', 'secondo vettore, seconda colonna'], ['A<sup>or</sup>', 'area <b>orientata</b>: il valore assoluto è l’area, il segno dipende dall’ordine']]],
 ['fig', figArea(), 'Con x = (3, 1) e y = (1, 2) il conto è 3 · 2 − 1 · 1 = 5.'],
 ['p', 'Il numero x₁y₂ − x₂y₁ si chiama <b>determinante</b> della matrice [[x₁ y₁; x₂ y₂]]: prodotto della diagonale principale meno prodotto dell’altra.'],
 ['h', 'Perché serve il segno'],
 ['p', 'Le aree vere non si comportano bene con la somma: a volte A(x + z, y) è la somma delle due aree, a volte no, perché un parallelogramma può sottrarsi all’altro. Se accetti aree negative la regola torna <b>sempre</b>. Il segno è il prezzo per avere una funzione lineare in ogni vettore.'],
 ['p', 'Le note partono da quattro richieste ragionevoli:'],
 ['ul', ['sommando nel primo o nel secondo vettore, le aree si sommano;', 'moltiplicando un vettore per λ, l’area si moltiplica per λ;', 'A<sup>or</sup>(x, x) = 0: un parallelogramma schiacciato non ha area;', 'A<sup>or</sup>(e₁, e₂) = 1: il quadrato unitario fa da unità di misura.']],
 ['p', 'Da qui segue lo scambio di segno. Sviluppa A<sup>or</sup>(x + y, x + y) = 0: i termini con due vettori uguali spariscono e resta A<sup>or</sup>(x, y) + A<sup>or</sup>(y, x) = 0.'],
 ['passi', 'La formula, dalle sole richieste', [['x = x₁e₁ + x₂e₂, y = y₁e₁ + y₂e₂', 'scrivo i vettori nella base canonica'], ['x₁y₁A<sup>or</sup>(e₁, e₁) + x₁y₂A<sup>or</sup>(e₁, e₂) + x₂y₁A<sup>or</sup>(e₂, e₁) + x₂y₂A<sup>or</sup>(e₂, e₂)', 'linearità in entrambi i posti'], ['0 + x₁y₂ − x₂y₁ + 0', 'i quattro valori sono 0, 1, −1, 0']]],
 ['idea', 'Non è una formula caduta dal cielo: è l’unica compatibile con «lineare in ogni lato» e «zero se i lati coincidono».'],
 ['h', 'Leggere il segno'],
 ['p', 'È positivo se per andare da x a y, per la via più breve, giri in senso antiorario. È negativo se giri in senso orario. È zero se i vettori sono allineati: quindi x₁y₂ − x₂y₁ ≠ 0 vuol dire che x e y sono una base di R².'],
 ['es', 'area di un triangolo (costruito)', 'Calcola l’area del triangolo di vertici A = (1, 1), B = (4, 2), C = (2, 5).', [
  ['B − A = (3, 1), C − A = (1, 4)', 'due lati dallo stesso vertice'],
  ['3 · 4 − 1 · 1 = 11', 'area orientata del parallelogramma'],
  ['11 : 2 = 5,5', 'il triangolo è metà']],
  'Area 5,5. Il segno è positivo: da B − A a C − A si gira in senso antiorario.'],
 ['p', 'Il vettore di partenza si può scegliere: partendo da B o da C ottieni lo stesso valore assoluto. È un buon controllo.'],
 ['err', 'Usare direttamente le coordinate dei vertici. Le colonne devono essere <b>lati</b>, cioè differenze di punti. Altro errore: rispondere con un’area negativa. L’area è il valore assoluto del determinante.'],
 ['ricorda', ['det [[x₁ y₁; x₂ y₂]] = x₁y₂ − x₂y₁.', 'Valore assoluto = area del parallelogramma.', 'Scambiando i vettori cambia il segno.', 'Zero ⟺ vettori allineati.', 'Triangolo: metà del valore assoluto.']],
 ['prova', [['Quanto vale l’area del parallelogramma su (2, 0) e (7, 3)?', '2 · 3 − 0 · 7 = 6: base 2, altezza 3. Il 7 non conta.'], ['A<sup>or</sup>(x, y) = 4. Quanto vale A<sup>or</sup>(y, 3x)?', '−12: scambio e poi fattore 3.'], ['Per quale t i vettori (1, 2) e (t, 6) sono allineati?', '6 − 2t = 0, quindi t = 3.']]]
] },

'd12-2': { domanda: 'Che cosa diventa l’area orientata con tre vettori, o con n?', pezzi: [
 ['p', 'Diventa un volume orientato, e in n dimensioni un determinante n × n. Non serve immaginare un parallelepipedo in R⁵: bastano le stesse regole del piano. Le note le prendono come definizione.'],
 ['f', 'det(a) := det(a₁, a₂, …, a<sub>n</sub>)', [['a', 'matrice <b>quadrata</b> n × n'], ['a₁, …, a<sub>n</sub>', 'le sue colonne'], ['multilineare', 'lineare in ogni colonna, tenendo ferme le altre'], ['alternante', 'vale 0 se due colonne sono uguali'], ['normalizzata', 'det(e₁, …, e<sub>n</sub>) = 1, cioè det(I) = 1']]],
 ['p', 'La Proposizione 12.1 dice che di funzioni così ce n’è <b>una sola</b>. Le note non la dimostrano, e la usiamo come fatto noto. Da qui in poi ogni proprietà si ricava dalle tre regole.'],
 ['h', 'Tre mosse sulle colonne'],
 ['tab', ['Se nelle colonne', 'il determinante'], [['scambi due colonne', 'cambia segno'], ['moltiplichi una colonna per λ', 'si moltiplica per λ'], ['sommi a una colonna un multiplo di un’altra', 'non cambia']]],
 ['fig', figScorre(), 'La terza riga della tabella nel piano: il lato scorre parallelo a x, base e altezza restano le stesse.'],
 ['p', 'La terza segue dalle altre due: det(x, y + λx) = det(x, y) + λ det(x, x), e l’ultimo termine è 0. È la proprietà più usata, perché permette di creare zeri gratis.'],
 ['p', 'Le stesse regole valgono per le <b>righe</b>. Le note lo enunciano senza dimostrarlo: il determinante calcolato sulle righe è uguale a quello calcolato sulle colonne. In altre parole, scambiare righe e colonne non lo cambia.'],
 ['idea', 'Il determinante misura quanto le colonne sono davvero n direzioni diverse. Se una dipende dalle altre, il solido è piatto e il volume è 0.'],
 ['h', 'Colonne dipendenti'],
 ['p', 'Se una colonna è combinazione delle altre, sviluppi quella colonna per linearità e ogni termine contiene due colonne uguali: tutto si annulla. Quindi colonne dipendenti danno det = 0. Vale anche il contrario, come vedrai con le matrici invertibili.'],
 ['h', 'Matrici triangolari'],
 ['f', 'a<sub>ij</sub> = 0 per i > j ⟹<br>det(a) = a₁₁ · a₂₂ · · · a<sub>nn</sub>', [['ipotesi', 'zeri <b>sotto</b> la diagonale (o tutti sopra)'], ['gli altri numeri', 'non contano']]],
 ['es', 'usare solo le regole (costruito)', 'In R³ sai che det(u, v, w) = 5. Calcola det(v, u, w), det(2u, v, w), det(u + 3v, v, w), det(2u, 2v, 2w) e det(u, v, u − 2v).', [
  ['det(v, u, w) = −5', 'uno scambio'],
  ['det(2u, v, w) = 2 · 5 = 10', 'fattore su una colonna'],
  ['det(u + 3v, v, w) = 5', 'ho aggiunto un multiplo di un’altra colonna'],
  ['det(2u, 2v, 2w) = 2 · 2 · 2 · 5 = 40', 'un fattore 2 per ogni colonna'],
  ['det(u, v, u − 2v) = 0', 'la terza dipende dalle prime due']],
  '−5, 10, 5, 40, 0. Non è servito conoscere nessuna componente.'],
 ['p', 'Il quarto conto è il più insidioso. Moltiplicare tutta la matrice per λ vuol dire moltiplicare n colonne, quindi:'],
 ['f', 'det(λa) = λ<sup>n</sup> det(a)', [['n', 'numero di righe e di colonne'], ['esempio', 'raddoppiando i tre lati di una scatola il volume diventa 8 volte più grande']]],
 ['err', 'Credere che il determinante sia lineare sulla matrice intera. In generale det(a + b) ≠ det(a) + det(b): con a = b = I in dimensione 2 trovi 4 contro 2. È lineare in <b>una</b> colonna per volta.'],
 ['ricorda', ['Tre regole: multilineare, alternante, det(I) = 1.', 'Scambio: cambia segno. Fattore: esce. Somma di un multiplo: niente.', 'Le regole valgono anche per le righe.', 'Colonne dipendenti ⟹ det = 0.', 'det(λa) = λ<sup>n</sup> det(a).']],
 ['prova', [['Quanto vale det(−a) se a è 3 × 3 con det(a) = 7?', '−7: (−1)³ = −1. Se a fosse 4 × 4 il segno non cambierebbe.'], ['Una matrice ha una riga nulla. Quanto vale il determinante?', '0: puoi portare fuori il fattore 0 da quella riga.'], ['Di quante unità cambia det se scambio la prima con la seconda colonna e poi la seconda con la terza?', 'Nessuna: due scambi, il segno torna quello di prima.']]]
] },

'd12-3': { domanda: 'Come calcoli un determinante 4 × 4 senza perderti in decine di prodotti?', pezzi: [
 ['p', 'Con Gauss. Porti la matrice in forma triangolare tenendo il conto di che cosa fanno le mosse al determinante, poi moltiplichi la diagonale.'],
 ['tab', ['Mossa sulle righe', 'Effetto sul determinante'], [['R<sub>i</sub> ← R<sub>i</sub> + λR<sub>j</sub>, con i&nbsp;≠&nbsp;j', 'nessuno'], ['R<sub>i</sub> ↔ R<sub>j</sub>', 'cambia segno'], ['R<sub>i</sub> ← λR<sub>i</sub>', 'si moltiplica per λ: da evitare']]],
 ['fig', figTri(), 'Le caselle con l’asterisco possono contenere qualsiasi numero: non entrano nel risultato.'],
 ['f', 'det(a) = (−1)<sup>k</sup> · p₁ · p₂ · · · p<sub>n</sub>', [['k', 'numero di scambi di righe'], ['p₁, …, p<sub>n</sub>', 'numeri sulla diagonale alla fine'], ['ipotesi', 'usate solo le prime due mosse della tabella']]],
 ['es', 'un 3 × 3 con uno scambio (costruito)', 'Calcola il determinante di a = [[0 2 1; 1 1 3; 2 4 1]].', [
  ['− det [[1 1 3; 0 2 1; 2 4 1]]', 'R₁ ↔ R₂: serve un pivot, metto il segno meno'],
  ['− det [[1 1 3; 0 2 1; 0 2 −5]]', 'R₃ ← R₃ − 2R₁: nessun effetto'],
  ['− det [[1 1 3; 0 2 1; 0 0 −6]]', 'R₃ ← R₃ − R₂: nessun effetto'],
  ['−(1 · 2 · (−6)) = 12', 'prodotto della diagonale']],
  'det(a) = 12.'],
 ['p', 'Scrivi il segno meno <b>subito</b>, davanti alla matrice, nel momento dello scambio. Rimandarlo alla fine è il modo più sicuro per perderlo.'],
 ['h', 'Portare fuori un fattore'],
 ['p', 'Se una riga ha un fattore comune puoi semplificare la vita ai conti seguenti, a patto di scriverlo fuori. Per esempio in [[6 9; 2 5]] la prima riga è 3 volte (2, 3): il determinante è 3 · (2 · 5 − 3 · 2) = 12. Controllo diretto: 6 · 5 − 9 · 2 = 12.'],
 ['p', 'Il pericolo è la mossa mascherata. Scrivere R₂ ← 2R₂ − R₁ sembra innocuo, ma contiene un raddoppio di R₂: il determinante si raddoppia. Usa sempre la forma R₂ ← R₂ − (un multiplo di un’altra riga), con coefficiente 1 davanti a R₂.'],
 ['idea', 'In un sistema puoi cambiare le equazioni come vuoi, purché le soluzioni restino. Qui stai seguendo un numero: ogni mossa ha un costo e va registrato.'],
 ['h', 'Con un parametro'],
 ['es', 'un determinante che dipende da k (costruito)', 'Per quali k si annulla il determinante di a = [[1 1 1; 1 k 1; 1 1 k]]?', [
  ['[[1 1 1; 0 k−1 0; 0 0 k−1]]', 'R₂ ← R₂ − R₁ e R₃ ← R₃ − R₁'],
  ['det(a) = (k − 1)²', 'diagonale 1, k − 1, k − 1'],
  ['(k − 1)² = 0 ⟺ k = 1', 'un solo valore']],
  'Solo per k = 1, quando le tre righe diventano uguali.'],
 ['p', 'Nota che non hai diviso per nulla: il metodo funziona per ogni k insieme. Se per andare avanti dovessi dividere per un’espressione con k, tratta a parte il valore che la annulla, oppure scambia le righe.'],
 ['h', 'Se la diagonale contiene uno zero'],
 ['p', 'Non è un ostacolo, è il risultato. Se riducendo trovi una riga nulla, o in generale meno di n pivot, il determinante vale 0. Non serve finire i conti. Questo è già il legame con il rango: det(a) ≠ 0 esattamente quando i pivot sono n.'],
 ['p', 'Il numero di operazioni cresce come il cubo di n. Con n = 10 sono qualche centinaio di moltiplicazioni, contro i milioni di prodotti dello sviluppo completo. Per questo i programmi usano Gauss.'],
 ['err', 'Dimenticare il segno di uno scambio. È l’errore più comune, e il risultato sbagliato ha il valore assoluto giusto, quindi sembra plausibile. Se hai tempo, ricalcola con un altro ordine delle righe.'],
 ['ricorda', ['Riduci a triangolare, poi moltiplica la diagonale.', 'Somma di un multiplo: gratis. Scambio: segno meno.', 'Mai moltiplicare la riga che stai modificando.', 'Un fattore comune di riga si porta fuori.', 'Meno di n pivot ⟹ det = 0.']],
 ['prova', [['Hai fatto tre scambi e la diagonale finale è 2, 1, 5. Quanto vale il determinante?', '−10.'], ['Quanto vale det [[1 2 3; 2 4 6; 5 0 1]]?', '0: la seconda riga è il doppio della prima.'], ['Hai usato R₂ ← 3R₂ + R₁ e hai trovato 12. Quanto vale il determinante di partenza?', '12 : 3 = 4.']]]
] },

'd12-4': { domanda: 'Se una riga è quasi tutta zeri, si può approfittarne?', pezzi: [
 ['p', 'Sì, ed è il caso in cui la formula di Laplace batte Gauss. Riduce un determinante n × n a determinanti più piccoli, uno per ogni numero di una riga o di una colonna. Gli zeri fanno sparire i loro termini.'],
 ['f', 'det(a) = a<sub>i1</sub>A<sub>1i</sub> + a<sub>i2</sub>A<sub>2i</sub> + … + a<sub>in</sub>A<sub>ni</sub><br>A<sub>ji</sub> := (−1)<sup>i+j</sup> · det(a senza riga i e colonna j)', [['i', 'riga scelta: una qualsiasi'], ['a<sub>ij</sub>', 'numero nella riga i, colonna j'], ['A<sub>ji</sub>', '<b>cofattore</b> di a<sub>ij</sub>']]],
 ['int', 'Gli indici del cofattore sono scambiati di proposito: il cofattore di a<sub>ij</sub> si chiama A<sub>ji</sub>. Così la matrice dei cofattori [A<sub>ij</sub>] è già pronta per l’inversa: a · [A<sub>ij</sub>] = det(a) · I. In altri libri il cofattore di a<sub>ij</sub> si scrive A<sub>ij</sub> e nell’inversa compare una trasposizione. Il significato è lo stesso.'],
 ['fig', figSegni(), 'I segni si alternano come su una scacchiera, con + in alto nell’angolo di partenza. Accanto, il minore di 4 nell’esempio qui sotto.'],
 ['p', 'Vale anche lungo una <b>colonna</b>, con le stesse regole. Il risultato non dipende dalla riga o colonna che scegli: conviene quindi quella con più zeri.'],
 ['es', 'scegliere la colonna giusta (costruito)', 'Calcola det [[2 0 1; 3 0 −2; 1 4 5]].', [
  ['colonna 2: 0, 0, 4', 'resta un solo termine'],
  ['segno (−1)<sup>3+2</sup> = −1', 'il 4 sta in riga 3, colonna 2'],
  ['det [[2 1; 3 −2]] = −4 − 3 = −7', 'minore: via riga 3 e colonna 2'],
  ['4 · (−1) · (−7) = 28', 'numero, segno, minore']],
  'det = 28. Sulla prima riga avresti trovato 2 · (0 + 8) + 1 · (12 − 0) = 28.'],
 ['h', 'Gauss e Laplace insieme'],
 ['p', 'Nella pratica conviene mescolarli. Usa mosse gratuite per creare zeri in una riga o in una colonna, poi sviluppa lì. Gli zeri si possono creare anche con mosse sulle <b>colonne</b>, che per il determinante sono altrettanto lecite.'],
 ['es', 'prima gli zeri, poi lo sviluppo (costruito)', 'Calcola det [[1 2 1; 3 1 4; 2 5 1]].', [
  ['[[1 0 0; 3 −5 1; 2 1 −1]]', 'colonna 2 meno 2 volte colonna 1; colonna 3 meno colonna 1'],
  ['1 · det [[−5 1; 1 −1]]', 'sviluppo sulla prima riga'],
  ['5 − 1 = 4', 'determinante 2 × 2']],
  'det = 4.'],
 ['h', 'Il caso 3 × 3 per esteso'],
 ['f', 'a₁₁(a₂₂a₃₃ − a₂₃a₃₂)<br>− a₁₂(a₂₁a₃₃ − a₂₃a₃₁)<br>+ a₁₃(a₂₁a₃₂ − a₂₂a₃₁)', [['prima riga', 'segni +, −, +'], ['parentesi', 'minori 2 × 2']]],
 ['p', 'Sviluppando escono sei prodotti di tre numeri, tre con il + e tre con il −. È la regola di Sarrus, che si fa ricopiando le prime due colonne di fianco. Vale <b>soltanto</b> per il 3 × 3: per n = 4 i prodotti sono 24 e lo schema delle diagonali ne prende 8.'],
 ['idea', 'Laplace smonta il problema: un 4 × 4 diventa quattro 3 × 3, ciascuno tre 2 × 2. Senza zeri il lavoro esplode, con gli zeri quasi sparisce.'],
 ['h', 'L’inversa con i cofattori'],
 ['p', 'Se det(a) ≠ 0, dalla relazione del riquadro segue a<sup>−1</sup> = [A<sub>ij</sub>] diviso per det(a). Per il 2 × 2 ritrovi la scorciatoia: con a = [[5 2; 7 3]], det = 15 − 14 = 1 e l’inversa è [[3 −2; −7 5]]. Per n ≥ 3 conviene quasi sempre Gauss.'],
 ['err', 'Dimenticare il segno (−1)<sup>i+j</sup>, soprattutto quando il numero è già negativo: i due segni si moltiplicano. Altro errore: applicare Sarrus a una matrice 4 × 4.'],
 ['ricorda', ['Scegli la riga o la colonna con più zeri.', 'Termine = numero · segno · minore.', 'Segni a scacchiera, + in posizione (1, 1).', 'Prima crea zeri, poi sviluppa.', 'Sarrus solo per il 3 × 3.']],
 ['prova', [['Qual è il segno del cofattore del numero in riga 2, colonna 4?', '+: 2 + 4 = 6 è pari.'], ['Quanti prodotti compaiono nello sviluppo completo di un 5 × 5?', '5 · 4 · 3 · 2 · 1 = 120.'], ['Con Laplace dimostra che una matrice triangolare ha per determinante il prodotto della diagonale.', 'Sviluppa sulla prima colonna: resta a₁₁ per il minore, che è ancora triangolare. Poi ripeti.']]]
] },

'd12-5': { domanda: 'Un numero solo può dirti se una matrice è invertibile?', pezzi: [
 ['p', 'Sì: basta che non sia zero. La chiave è che il determinante si comporta bene con il prodotto, molto meglio che con la somma.'],
 ['f', 'det(ab) = det(a) · det(b)', [['a, b', 'matrici quadrate della <b>stessa</b> taglia'], ['nome', 'formula di <b>Binet</b>; nelle note è enunciata senza dimostrazione']]],
 ['fig', figBinet(), 'Prima agisce b e raddoppia le aree, poi agisce a e le moltiplica per 5. L’effetto totale è il prodotto.'],
 ['p', 'Con a = [[2 1; 1 3]] e b = [[1 4; 0 2]] i determinanti sono 5 e 2. Il prodotto ab = [[2 10; 1 10]] ha determinante 20 − 10 = 10. Anche se ab ≠ ba, i due determinanti sono uguali: det(ab) = det(ba).'],
 ['h', 'Conseguenze immediate'],
 ['f', 'det(a<sup>−1</sup>) = ' + T.fr('1', 'det(a)') + '<br>det(a<sup>k</sup>) = (det(a))<sup>k</sup>', [['prima', 'da aa<sup>−1</sup> = I segue det(a) · det(a<sup>−1</sup>) = 1'], ['ipotesi', 'a invertibile; per la seconda k ≥ 1 intero']]],
 ['p', 'Dalla prima leggi anche che se a è invertibile il suo determinante non può essere 0. Il teorema dice che vale pure il contrario.'],
 ['f', 'a invertibile ⟺ det(a) ≠ 0', [['equivale a', 'rango n; nucleo {0}; colonne che formano una base; ax = b con una sola soluzione per ogni b']]],
 ['passi', 'Se a non è invertibile, det(a) = 0', [['v ≠ 0 con av = 0', 'il nucleo contiene un vettore non nullo'], ['v₁a₁ + v₂a₂ + … + v<sub>n</sub>a<sub>n</sub> = 0', 'av è la combinazione delle colonne'], ['a₁ = −' + T.fr('1', 'v₁') + '(v₂a₂ + … + v<sub>n</sub>a<sub>n</sub>)', 'se v₁ ≠ 0; altrimenti uso un’altra colonna'], ['det(a) = 0', 'la prima colonna dipende dalle altre']]],
 ['es', 'invertibilità con un parametro (costruito)', 'Per quali k è invertibile a = [[k 2; 3 k−1]]? E per gli altri valori, qual è il nucleo?', [
  ['k(k − 1) − 6 = k² − k − 6', 'determinante'],
  ['(k − 3)(k + 2)', 'radici 3 e −2'],
  ['k = 3: [[3 2; 3 2]]', 'nucleo 3x + 2y = 0: retta di (2, −3)'],
  ['k = −2: [[−2 2; 3 −3]]', 'nucleo x = y: retta di (1, 1)']],
  'Invertibile per ogni k diverso da 3 e da −2.'],
 ['idea', 'Con un parametro il determinante trasforma una discussione di casi in una sola equazione da risolvere. Il suo limite: dice <b>se</b> il rango scende, non di quanto.'],
 ['h', 'Il determinante di un operatore'],
 ['p', 'Cambiando base la matrice di un operatore A diventa b<sup>−1</sup>ab. Per Binet i fattori det(b<sup>−1</sup>) e det(b) si cancellano: il determinante resta lo stesso. Quindi ha senso parlare di <b>det(A)</b>, senza dire in quale base.'],
 ['f', 'det(b<sup>−1</sup>ab) = det(a)', [['b', 'matrice di cambiamento di base, invertibile'], ['ipotesi', 'operatore A : V → V, stessa base in partenza e in arrivo']]],
 ['p', 'La stessa base in partenza e in arrivo è essenziale. Con due basi diverse il numero cambia, e per A : V → W con V ≠ W il determinante di A non è definito.'],
 ['es', 'la derivata come operatore (costruito)', 'Calcola il determinante di D(p) = p′ sui polinomi di grado al massimo 2.', [
  ['D(1) = 0, D(x) = 1, D(x²) = 2x', 'immagini della base (1, x, x²)'],
  ['[[0 1 0; 0 0 2; 0 0 0]]', 'matrice nella stessa base due volte'],
  ['0 · 0 · 0 = 0', 'triangolare con diagonale nulla']],
  'det(D) = 0: D non è invertibile, e infatti annulla le costanti.'],
 ['err', 'Estendere Binet alla somma. Anche se det(a) = det(b) = 0, det(a + b) può essere 1: prendi [[1 0; 0 0]] e [[0 0; 0 1]]. Altro errore: concludere che det(a) piccolo significhi «quasi non invertibile». 0,001 è diverso da zero e basta.'],
 ['ricorda', ['det(ab) = det(a) det(b).', 'det(a<sup>−1</sup>) = 1/det(a).', 'Invertibile ⟺ det ≠ 0.', 'det(A) non dipende dalla base.', 'Per la somma non c’è nessuna formula.']],
 ['prova', [['a² = a. Quali valori può avere det(a)?', '0 oppure 1: det(a)² = det(a).'], ['a è 3 × 3 con det(a) = 2. Quanto vale det(2a<sup>−1</sup>)?', '2³ · 1/2 = 4.'], ['ab è invertibile, con a e b quadrate. Lo sono anche a e b?', 'Sì: se il prodotto dei due determinanti è diverso da 0, lo sono entrambi.']]]
] },

'd12-6': { domanda: 'Che cosa racconta il determinante della figura che stai trasformando?', pezzi: [
 ['p', 'Di quanto si ingrandisce e se viene ribaltata. Le colonne di a sono le immagini di e₁, …, e<sub>n</sub>, quindi il cubo unitario diventa il parallelepipedo costruito sulle colonne. Il suo volume è |det(a)|.'],
 ['f', 'volume di A(P) = |det(a)| · volume di P', [['A', 'trasformazione x ↦ ax di R<sup>n</sup>'], ['P', 'una figura qualsiasi di cui si possa misurare il volume'], ['n = 2', 'al posto del volume c’è l’area']]],
 ['p', 'Vale per ogni figura, non solo per i cubi. L’idea è di riempirla con tanti quadratini: ognuno viene deformato allo stesso modo e la sua area si moltiplica per lo stesso numero. Le note avvertono che è una spiegazione intuitiva, non una dimostrazione.'],
 ['fig', figOrient(), 'La lettera F prima si allarga, poi si specchia. Con determinante negativo la figura non si può più sovrapporre all’originale solo ruotandola.'],
 ['tab', ['Determinante', 'Che cosa succede'], [['|det| > 1', 'aree e volumi aumentano'], ['|det| < 1, non nullo', 'diminuiscono'], ['det = 0', 'tutto si schiaccia: volume 0'], ['det < 0', 'l’orientazione si inverte']]],
 ['idea', 'Il determinante è un cambio di scala con un segno: il valore assoluto è lo zoom, il segno dice se hai guardato la figura nello specchio.'],
 ['p', 'Alcuni casi da avere in mente. Una rotazione del piano ha determinante cos² θ + sin² θ = 1: non cambia aree e non ribalta. Una riflessione ha −1. Uno scorrimento [[1 k; 0 1]] ha 1: deforma la figura ma conserva l’area.'],
 ['es', 'un’ellisse dal cerchio (costruito)', 'Quanto vale l’area dell’ellisse ottenuta dal cerchio di raggio 1 con a = [[3 0; 0 2]]?', [
  ['π', 'area del cerchio di partenza'],
  ['det(a) = 3 · 2 = 6', 'fattore di area'],
  ['6 · π', 'area dell’immagine']],
  '6π. In generale, con semiassi p e q, l’area è πpq.'],
 ['h', 'Volume di un parallelepipedo'],
 ['p', 'In R³ metti i tre spigoli nelle colonne (o nelle righe, è lo stesso) e prendi il valore assoluto. È il legame con il prodotto vettoriale: per tre vettori u, v, w vale det(u, v, w) = ⟨u, v ∧ w⟩.'],
 ['es', 'volume con tre spigoli (costruito)', 'Spigoli u = (1, 0, 2), v = (0, 3, 1), w = (1, 1, 0).', [
  ['det [[1 0 2; 0 3 1; 1 1 0]]', 'spigoli nelle righe'],
  ['1 · (0 − 1) − 0 + 2 · (0 − 3) = −7', 'Laplace sulla prima riga'],
  ['v ∧ w = (−1, 1, −3)', 'controllo con il prodotto vettoriale'],
  ['−1 + 0 − 6 = −7', 'prodotto scalare con u: stesso numero']],
  'Volume 7. Il segno meno dice che la terna u, v, w ha orientazione opposta a e₁, e₂, e₃.'],
 ['p', 'Il tetraedro con gli stessi tre spigoli ha volume pari a un sesto, quindi 7/6. È l’analogo del triangolo, che è metà del parallelogramma.'],
 ['h', 'Il significato di det = 0'],
 ['p', 'Volume zero vuol dire che il parallelepipedo è schiacciato su un piano, una retta o un punto. Le colonne non generano tutto lo spazio, quindi A non è suriettiva. Ritrovi per via geometrica il criterio di invertibilità.'],
 ['slide', 'Nelle note (p. 77, ultima riga della sezione 6) si legge «det(a) = 0 se e solo se A è un isomorfismo». Manca un <b>non</b>: det(a) = 0 se e solo se A <b>non</b> è un isomorfismo, come dice il Teorema 12.4 della pagina prima.'],
 ['err', 'Applicare il fattore |det(a)| alle lunghezze. Con a = [[3 0; 0 2]] le aree si moltiplicano per 6, ma un segmento orizzontale si allunga di 3 volte e uno verticale di 2. Il determinante parla solo del volume di dimensione n.'],
 ['ricorda', ['|det(a)| = fattore di area o di volume.', 'Segno negativo = orientazione invertita.', 'det(u, v, w) = ⟨u, v ∧ w⟩ in R³.', 'Rotazioni 1, riflessioni −1, scorrimenti 1.', 'det = 0: la figura si schiaccia.']],
 ['prova', [['Applichi tre volte una trasformazione con det = 2. Di quanto cambia l’area?', 'Si moltiplica per 2³ = 8.'], ['Una trasformazione del piano conserva le aree. È per forza una rotazione?', 'No: anche gli scorrimenti e le riflessioni le conservano.'], ['Quattro punti di R³ stanno sullo stesso piano. Come lo controlli?', 'Prendi le tre differenze da uno di essi: il determinante deve essere 0.']]]
] },

'd12-7': { domanda: 'Tutto quello che hai studiato funziona anche con i numeri complessi?', pezzi: [
 ['p', 'Sì, parola per parola. In sistemi, basi, dimensioni e determinanti hai usato solo quattro operazioni: sommare, sottrarre, moltiplicare e dividere per un numero non nullo. Non hai mai usato l’ordine, cioè «maggiore di». Un insieme in cui quelle operazioni si fanno liberamente si chiama <b>campo</b>.'],
 ['f', '(K, +, ·)', [['+', 'associativa, commutativa, con 0 e con gli opposti −a'], ['·', 'associativa, commutativa, con 1 ≠ 0'], ['inverso', 'ogni a ≠ 0 ha un a<sup>−1</sup> in K'], ['insieme', 'a · (b + c) = a · b + a · c']]],
 ['fig', figCampi(), 'Q, R e C sono campi. Z no: 2 non ha un inverso intero.'],
 ['p', 'La proprietà che fa la differenza è l’inverso. È quella che usi quando dividi una riga per il suo pivot. Senza, l’algoritmo di Gauss si blocca al primo passo.'],
 ['int', 'Ci sono campi anche lontani dai numeri usuali. In {0, 1}, con 1 + 1 = 0, valgono tutte le proprietà: è il campo dei bit. E nei numeri a + b√2 con a, b razionali l’inverso si trova razionalizzando: per esempio l’inverso di 1 + √2 è √2 − 1, perché il prodotto vale 2 − 1 = 1.'],
 ['idea', 'Il campo è il magazzino delle dosi. Cambiando magazzino cambiano i numeri che puoi usare come coefficienti, non le regole del gioco.'],
 ['h', 'La dimensione dipende dal campo'],
 ['p', 'Lo stesso insieme può essere uno spazio vettoriale su due campi diversi, con dimensioni diverse. Prendi C. Con dosi <b>complesse</b> il solo vettore 1 genera tutto: z = z · 1. Con dosi <b>reali</b> ne servono due, 1 e i.'],
 ['f', 'dim<sub>C</sub> C = 1, dim<sub>R</sub> C = 2', [['pedice', 'il campo da cui prendi le dosi'], ['in generale', 'uno spazio complesso di dimensione n ha dimensione 2n sui reali']]],
 ['p', 'Per C² una base complessa è (1, 0), (0, 1). Sui reali servono anche (i, 0) e (0, i): quattro vettori. Quando non è scritto, il campo si capisce dal contesto, ma nel dubbio dichiaralo.'],
 ['h', 'Gauss e determinanti in C'],
 ['es', 'dipendenti o no? (costruito)', 'In C² sono dipendenti v = (1, i) e w = (i, −1)? Trova anche il nucleo di a = [[1 i; i −1]].', [
  ['1 · (−1) − i · i = −1 + 1 = 0', 'determinante: i² = −1'],
  ['w = i · v', 'infatti i(1, i) = (i, i²) = (i, −1)'],
  ['x + iy = 0', 'la seconda riga è i volte la prima'],
  ['(x, y) = y(−i, 1)', 'y libera in C']],
  'Dipendenti <b>su C</b>. Il nucleo è la retta complessa generata da (−i, 1).'],
 ['p', 'Con sole dosi reali v e w sarebbero invece indipendenti: nessun numero reale moltiplicato per (1, i) dà (i, −1). La dipendenza è sempre una frase incompleta finché non dici su quale campo.'],
 ['p', 'Per dividere per un pivot complesso si usa il coniugato: l’inverso di (1 + i)/2 è 1 − i, perché (1 + i)(1 − i) = 2. Le note usano proprio questo inverso in un esempio 3 × 3, dove tutti i coefficienti sono complessi e il determinante viene 3.'],
 ['h', 'Perché serve'],
 ['p', 'Nelle prossime settimane dovrai trovare le radici di polinomi. Su R può non essercene nessuna, su C un polinomio di grado n ne ha sempre n, contate con la molteplicità. Lavorare con un campo K qualsiasi permette di fare la teoria una volta sola e poi scegliere: in questo corso K sarà R oppure C.'],
 ['p', 'Una cosa però non si trasporta: tutto ciò che usa l’ordine o le lunghezze. In C non ha senso chiedere se z è positivo, e una somma di quadrati può annullarsi senza che siano nulli i termini: 1² + i² = 0. Per i prodotti scalari su C servirà una correzione.'],
 ['err', 'Dire che (1, i) e (i, −1) sono indipendenti «perché non sono proporzionali», avendo provato solo fattori reali. In C² come spazio complesso il fattore può essere i.'],
 ['ricorda', ['Campo: le quattro operazioni, con divisione per ogni numero non nullo.', 'Q, R, C sono campi; Z no.', 'Gauss, basi e determinanti valgono su ogni campo.', 'dim<sub>R</sub> = 2 · dim<sub>C</sub> per uno spazio complesso.', 'Dipendenza e dimensione: dichiara il campo.']],
 ['prova', [['I polinomi a coefficienti reali sono un campo?', 'No: x non ha un inverso che sia un polinomio.'], ['Quanto vale la dimensione di M₂ₓ₂(C) su C e su R?', '4 su C, 8 su R.'], ['R è un sottospazio di C?', 'Di C visto come spazio reale sì; come spazio complesso no: i · 1 non è reale.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
