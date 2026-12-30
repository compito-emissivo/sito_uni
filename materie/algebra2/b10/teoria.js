/* Teoria del Blocco 10 di algebra · settimana 13 e prima metà della 14 (autovalori, diagonalizzazione). Fonte: note di D'Adderio 2025/26 p. 80-90.
   Scrittura: ~v = freccia sopra, [[1 2; 3 4]] = matrice (vedi materie/algebra/core/pagine.js). Gli esempi "(costruito)" non vengono dalle note. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, P = T.palla;

function figAuto() {
 var d = function (alt, v, w, t, c) { return U.piano(190, 214, 40, 156, 24, alt, function (p) { return U.li(p(-0.3 * w[0], -0.3 * w[1]), p(1.12 * w[0], 1.12 * w[1]), C.mu, 1, 1) + U.fr(p(0, 0), p(w[0], w[1]), c) + U.fr(p(0, 0), p(v[0], v[1]), C.p) + U.tx(p(v[0], v[1]), v[1] ? 10 : -2, v[1] ? 12 : 18, 'v', { c: C.p, b: 1 }) + U.tx(p(w[0], w[1]), -9, 2, 'Av', { a: 'end', c: c, b: 1 }) + s(95, 208, t, { a: 'middle', c: c, b: 1 }); }, 30); };
 return [d('Autovettore: v e la sua immagine stanno sulla stessa retta.', [1, 1], [5, 5], 'stessa retta', C.ok), d('Vettore qualunque: l’immagine esce dalla retta.', [1, 0], [4, 2], 'cambia direzione', C.d)];
}
function figPoli() {
 return T.grafico({ w: 334, h: 200, sx: 40, alt: 'Grafico di un polinomio di terzo grado che taglia l’asse in 2, 4 e 5.', x: [1.2, 5.7, 'λ'], y: [-4, 4.6, 'p(λ)'], seg: [[1.2, 0, 5.7, 0]], curve: [{ f: function (x) { return (5 - x) * (2 - x) * (4 - x); }, c: C.p, da: 1.55 }], punti: [[2, 0, C.ok], [4, 0, C.ok], [5, 0, C.ok]], testi: [[2.1, 0.7, '2', { c: C.ok, b: 1 }], [3.8, 0.7, '4', { a: 'end', c: C.ok, b: 1 }], [5.1, 0.7, '5', { c: C.ok, b: 1 }]] });
}
function figSomma() {
 return U.spazio(330, 220, 92, 134, 40, 'Un autospazio è un piano, l’altro una retta che lo attraversa: insieme riempiono lo spazio.', [2.6, 4, 2.7], function (p) { return U.area([p(1.7, -1.3, 0), p(1.7, 2.6, 0), p(-1.5, 2.6, 0), p(-1.5, -1.3, 0)], C.p, 0.18) + U.li(p(0, -0.5, -0.9), p(0, 1.4, 2.5), C.s, 0, 2.2) + U.fr(p(0, 0, 0), p(1.2, 0, 0), C.p) + U.fr(p(0, 0, 0), p(0, 1.6, 0), C.p) + U.fr(p(0, 0, 0), p(0, 0.9, 1.6), C.s) + U.tx(p(0, 1.4, 2.5), 8, 6, 'retta: dimensione 1', { c: C.s, b: 1 }) + s(170, 212, 'piano: dimensione 2', { a: 'middle', c: C.p, b: 1 }); });
}
function figPot() {
 var r = function (x, y, t, c) { return T.riq(x, y, 92, 32, { c: c, r: 8 }) + s(x + 46, y + 21, t, { a: 'middle', c: c, b: 1 }); };
 return T.svg(334, 176, 'Per applicare a molte volte conviene passare agli autovettori, elevare i numeri e tornare.', r(10, 16, 'x', C.p) + r(232, 16, 'aᵏx', C.p) + r(10, 108, 'b⁻¹x', C.s) + r(232, 108, 'dᵏb⁻¹x', C.s) + F(106, 32, 228, 32, C.mu, 1) + s(167, 24, 'k prodotti', { a: 'middle' }) + F(56, 52, 56, 104, C.tx) + s(66, 83, 'b⁻¹', {}) + F(106, 124, 228, 124, C.ok) + s(167, 116, 'dᵏ', { a: 'middle', c: C.ok, b: 1 }) + F(278, 104, 278, 52, C.tx) + s(268, 83, 'b', { a: 'end' }) + s(167, 166, 'd diagonale: eleva solo i numeri', { a: 'middle' }));
}
function figOstacoli() {
 var a = U.piano(190, 184, 92, 86, 30, 'Rotazione di novanta gradi: nessuna direzione resta sulla propria retta.', function (p) { return U.fr(p(0, 0), p(2, 0.8), C.p) + U.fr(p(0, 0), p(-0.8, 2), C.d) + U.tx(p(2, 0.8), 4, -6, 'v', { c: C.p, b: 1 }) + U.tx(p(-0.8, 2), -8, 4, 'Av', { a: 'end', c: C.d, b: 1 }) + s(95, 178, 'ruota tutto', { a: 'middle', b: 1 }); }, 30);
 var b = U.piano(190, 184, 60, 120, 32, 'Scorrimento: solo l’asse orizzontale resta fisso.', function (p) { return U.li(p(-1.4, 0), p(3.6, 0), C.ok, 0, 3) + U.li(p(-1, 2), p(3.6, 2), C.mu, 1, 1) + U.fr(p(0, 0), p(0.6, 2), C.p) + U.fr(p(0, 0), p(2.6, 2), C.d) + U.tx(p(0.6, 2), 0, -7, 'v', { a: 'middle', c: C.p, b: 1 }) + U.tx(p(2.6, 2), 0, -7, 'Av', { a: 'middle', c: C.d, b: 1 }) + s(95, 178, 'una sola retta', { a: 'middle', b: 1 }); }, 30);
 return [a, b];
}
function figMolt() {
 var q = function (y, t, n, k, c) { var h = s(12, y + 20, t, {}), i; for (i = 0; i < n; i++) h += T.riq(150 + i * 44, y, 38, 28, { c: i < k ? C.ok : C.d, f: i < k ? C.ok : 'none', op: 0.2, r: 6 }); return h + s(150 + n * 44 + 6, y + 20, c, { b: 1, c: k === n ? C.ok : C.d }); };
 return T.svg(334, 170, 'Caselle da riempire con autovettori indipendenti: se una resta vuota la matrice non è diagonalizzabile.', q(14, 'prima matrice', 2, 2, 'piene') + q(58, 'seconda matrice', 2, 1, 'una vuota') + s(167, 118, 'caselle = molteplicità algebrica', { a: 'middle' }) + s(167, 140, 'piene = molteplicità geometrica', { a: 'middle', c: C.ok }) + s(167, 162, 'servono tutte piene', { a: 'middle', b: 1 }));
}
function figSchema() {
 var r = function (x, y, w, t, c) { return T.riq(x, y, w, 34, { c: c, r: 8 }) + s(x + w / 2, y + 22, t, { a: 'middle', c: c, b: 1 }); };
 return T.svg(334, 262, 'Percorso di decisione: radici nel campo, radici distinte, dimensioni degli autospazi.', r(60, 8, 214, 'tutte le radici in K?', C.p) + F(110, 44, 110, 80, C.tx) + s(120, 68, 'sì', {}) + F(262, 44, 262, 80, C.d) + s(252, 68, 'no', { a: 'end' }) + r(10, 84, 180, 'tutte distinte?', C.p) + r(214, 84, 110, 'non diagon.', C.d) + F(60, 120, 60, 156, C.tx) + s(70, 144, 'no', {}) + F(170, 120, 240, 156, C.ok) + s(216, 138, 'sì', {}) + r(10, 160, 196, 'rango su ogni doppia', C.p) + r(218, 160, 106, 'diagonale', C.ok) + s(167, 224, 'dim V = n − rango(a − λI)', { a: 'middle', b: 1 }) + s(167, 248, 'deve valere la molteplicità di λ', { a: 'middle' }));
}

SITO.teoria('algebra2', 'b10', U.V({
'd13': { filo: 'Una matrice piena mescola tutte le coordinate. Ma quasi sempre esistono direzioni speciali che non vengono mescolate: il vettore resta sulla sua retta e viene solo allungato o accorciato. Se ne trovi abbastanza da fare una base, in quella base la matrice diventa diagonale e i conti si semplificano in modo drastico.' },

'd13-1': { domanda: 'Esistono vettori che la trasformazione si limita ad allungare?', pezzi: [
 ['p', 'Prendi a = [[4 1; 2 3]] e il vettore (1, 1). Trovi a(1, 1) = (5, 5): stessa direzione, cinque volte più lungo. Con (1, 0) invece ottieni (4, 2), che punta altrove. Il primo è un <b>autovettore</b>, il secondo no.'],
 ['fig', figAuto(), 'La linea tratteggiata è la retta dell’immagine. Un autovettore ci sta già sopra.'],
 ['f', 'A(v) = λv, con v ≠ 0', [['A : V → V', '<b>operatore</b>: partenza e arrivo devono coincidere'], ['v', 'autovettore'], ['λ ∈ K', 'autovalore: il fattore di allungamento']]],
 ['p', 'Il valore di λ racconta che cosa succede sulla retta di v: λ > 1 allunga, 0 < λ < 1 accorcia, λ < 0 ribalta il verso, λ = 1 lascia fermo, λ = 0 manda tutto nell’origine. L’insieme degli autovalori si chiama <b>spettro</b>.'],
 ['int', 'Nelle note anche v = 0 è chiamato autovettore, così l’autospazio è l’insieme di <b>tutti</b> gli autovettori. L’autovalore però richiede un v non nullo: altrimenti ogni λ andrebbe bene, perché A(0) = λ0 sempre. In molti libri 0 non è un autovettore. Nei compiti scrivi «autovettore non nullo» e non sbagli mai.'],
 ['h', 'L’autospazio'],
 ['f', 'V<sub>λ</sub> := {v ∈ V | A(v) = λv} = Ker(A − λId)', [['Id', 'l’identità di V'], ['fatto', 'V<sub>λ</sub> è un <b>sottospazio</b> di V'], ['λ autovalore', '⟺ V<sub>λ</sub> ≠ {0}']]],
 ['p', 'È un sottospazio per la linearità: se v e w vengono allungati dello stesso λ, anche v + w e µv lo sono. Per questo di un autovettore puoi prendere qualsiasi multiplo: (1, 1), (2, 2) e (−3, −3) vanno tutti bene. Conta la retta, non la freccia.'],
 ['es', 'verificare e trovare (costruito)', 'Per a = [[4 1; 2 3]] mostra che 2 è un autovalore e trova V₂.', [
  ['a − 2I = [[2 1; 2 1]]', 'tolgo 2 sulla diagonale'],
  ['det = 2 · 1 − 1 · 2 = 0', 'il nucleo non è banale: 2 è autovalore'],
  ['2x + y = 0', 'unica equazione rimasta'],
  ['(1, −2)', 'generatore; controllo: a(1, −2) = (2, −4)']],
  'V₂ = ⟨(1, −2)⟩, retta.'],
 ['idea', 'Cercare gli autovettori è cercare gli assi naturali della trasformazione: lungo quegli assi A fa solo un cambio di scala.'],
 ['h', 'Casi che si leggono a occhio'],
 ['tab', ['Operatore', 'Autovalori e autospazi'], [['Ker(A) ≠ {0}', '0 è autovalore, con V₀ = Ker(A)'], ['A = λId', 'solo λ, con V<sub>λ</sub> = V'], ['matrice diagonale', 'i numeri sulla diagonale; i vettori e<sub>i</sub>'], ['matrice triangolare', 'i numeri sulla diagonale; almeno e₁ è autovettore'], ['rotazione di R², non di un multiplo di 180°', 'nessuno su R'], ['rotazione di R³', '1, lungo l’asse']]],
 ['p', 'Una riflessione del piano rispetto a una retta ha due autospazi: la retta stessa, con autovalore 1, e la perpendicolare, con autovalore −1. Lo vedi senza scrivere nessuna matrice.'],
 ['h', 'Negli spazi che non sono Rⁿ'],
 ['p', 'La definizione funziona ovunque. Con D(p) = p′ sui polinomi, D(p) = λp con p non nullo è possibile solo per λ = 0 e p costante, perché la derivata abbassa il grado. Con la derivata sulle funzioni derivabili infinite volte, invece, e<sup>λx</sup> è un autovettore per ogni λ.'],
 ['err', 'Sommare autovettori di autovalori <b>diversi</b> aspettandosi un autovettore. Con (1, 1) e (1, −2) la somma è (2, −1), e a(2, −1) = (7, 1): non è un multiplo. L’autospazio è un sottospazio, l’unione di due autospazi no.'],
 ['ricorda', ['A(v) = λv con v ≠ 0.', 'V<sub>λ</sub> = Ker(A − λId) è un sottospazio.', '0 autovalore ⟺ A non invertibile.', 'Triangolare: autovalori sulla diagonale.', 'Un autovettore si può sempre riscalare.']],
 ['prova', [['(1, 2) è autovettore di [[1 1; 0 3]]?', 'Sì: l’immagine è (3, 6) = 3(1, 2).'], ['v è autovettore di A con λ = 4. Che cosa puoi dire di v per A + 3Id?', 'È autovettore con autovalore 7: Av + 3v = 7v.'], ['Una proiezione su un piano di R³ quali autovalori ha?', '1 sul piano e 0 lungo la direzione di proiezione.']]]
] },

'd13-2': { domanda: 'Come trovi gli autovalori senza provare numeri a caso?', pezzi: [
 ['p', 'λ è un autovalore quando A − λId ha un nucleo non banale, cioè quando non è invertibile. E una matrice non è invertibile esattamente quando il determinante è zero. Ecco l’equazione.'],
 ['f', 'p<sub>A</sub>(λ) := det(A − λId) = 0', [['p<sub>A</sub>', '<b>polinomio caratteristico</b>, di grado n = dim V'], ['radici in K', 'sono tutti e soli gli autovalori'], ['ipotesi', 'V di dimensione finita']]],
 ['p', 'Un polinomio di grado n ha al massimo n radici distinte, quindi A ha <b>al più n autovalori</b>. Il polinomio non dipende dalla base scelta: lo calcoli nella più comoda.'],
 ['idea', 'Prima gli autovalori, poi gli autovettori. Il polinomio trova i λ; ogni λ apre un sistema omogeneo che trova la sua retta, o il suo piano.'],
 ['h', 'Il 2 × 2 a memoria'],
 ['f', 'p<sub>A</sub>(λ) = λ² − tr(a) · λ + det(a)', [['tr(a)', '<b>traccia</b>: somma della diagonale a₁₁ + a₂₂'], ['somma delle radici', 'è la traccia'], ['prodotto delle radici', 'è il determinante']]],
 ['p', 'Per a = [[4 1; 2 3]] la traccia è 7 e il determinante 10: λ² − 7λ + 10 = (λ − 5)(λ − 2). Trovi 5 e 2 senza sviluppare nulla.'],
 ['p', 'Anche con n più grande la somma degli autovalori è la traccia e il prodotto è il determinante, purché li conti tutti, con la loro molteplicità e anche complessi. È il controllo più economico che esista: usalo sempre.'],
 ['h', 'Un 3 × 3 completo'],
 ['es', 'dal polinomio agli autospazi (costruito)', 'Trova autovalori e autospazi di a = [[3 1 0; 1 3 0; 2 1 5]].', [
  ['p(λ) = (5 − λ)((3 − λ)² − 1)', 'Laplace sulla terza colonna: resta solo 5 − λ'],
  ['(5 − λ)(2 − λ)(4 − λ)', '(3 − λ)² − 1 si scompone in (2 − λ)(4 − λ)'],
  ['λ = 5: a − 5I = [[−2 1 0; 1 −2 0; 2 1 0]]', 'x = y = 0, z libera: (0, 0, 1)'],
  ['λ = 2: a − 2I = [[1 1 0; 1 1 0; 2 1 3]]', 'x = −y e 2x + y + 3z = 0: (3, −3, −1)'],
  ['λ = 4: a − 4I = [[−1 1 0; 1 −1 0; 2 1 1]]', 'x = y e 2x + y + z = 0: (1, 1, −3)'],
  ['5 + 2 + 4 = 11', 'controllo: la traccia è 3 + 3 + 5']],
  'V₅ = ⟨(0, 0, 1)⟩, V₂ = ⟨(3, −3, −1)⟩, V₄ = ⟨(1, 1, −3)⟩.'],
 ['fig', figPoli(), 'Il polinomio dell’esempio: gli autovalori sono i punti in cui taglia l’asse.'],
 ['h', 'Tenere il polinomio fattorizzato'],
 ['p', 'L’obiettivo è trovare radici, quindi <b>non sviluppare</b> se hai già un fattore in comune. Conviene cercare una riga o una colonna con due zeri. Se non c’è, prova a crearla: per esempio sottrai due righe che, tolto λ, si assomigliano.'],
 ['es', 'creare un fattore comune (costruito)', 'Polinomio caratteristico di a = [[3 1 1; 1 3 1; 1 1 3]].', [
  ['[[3−λ 1 1; λ−2 2−λ 0; 1 1 3−λ]]', 'R₂ ← R₂ − R₁'],
  ['(2 − λ) · det [[3−λ 1 1; −1 1 0; 1 1 3−λ]]', 'porto fuori 2 − λ dalla seconda riga'],
  ['(2 − λ)((4 − λ)(3 − λ) − 2)', 'C₁ ← C₁ + C₂, poi Laplace sulla seconda riga'],
  ['λ² − 7λ + 10 = (λ − 2)(λ − 5)', 'il fattore di secondo grado'],
  ['(2 − λ)²(5 − λ)', 'radici 2, 2, 5; traccia 9']],
  'Autovalori 2 (radice doppia) e 5.'],
 ['p', 'Se resta un polinomio di terzo grado senza fattori visibili, prova i divisori interi del termine noto e poi dividi, come hai fatto nella settimana 2. Il termine noto è p<sub>A</sub>(0) = det(a).'],
 ['p', 'Le note scrivono det(A − λId), altri testi det(λId − A). Cambia solo il segno (−1)<sup>n</sup>: le radici sono le stesse.'],
 ['h', 'Quando il sistema dà solo zero'],
 ['p', 'Se risolvendo (a − λI)v = 0 trovi solo v = 0, quel λ <b>non</b> è un autovalore: c’è un errore nel polinomio o nella sottrazione. È un allarme automatico, non ignorarlo. Le righe di a − λI devono sempre essere dipendenti.'],
 ['err', 'Ridurre prima a con Gauss e poi cercare gli autovalori. Le mosse sulle righe conservano il nucleo, non lo spettro: [[1 1; 1 1]] ha autovalori 0 e 2, la sua forma a scalini [[1 1; 0 0]] ha 0 e 1. Le mosse si fanno su a − λI, dentro il determinante o dentro il sistema.'],
 ['ricorda', ['p<sub>A</sub>(λ) = det(A − λId), grado n.', 'Autovalori = radici in K, al più n.', '2 × 2: λ² − tr · λ + det.', 'Controllo: somma = traccia, prodotto = determinante.', 'Non sviluppare: raccogli.']],
 ['prova', [['Traccia 1 e determinante −12 in un 2 × 2: quali autovalori?', '4 e −3.'], ['Perché con n dispari una matrice reale ha almeno un autovalore reale?', 'Un polinomio reale di grado dispari cambia segno, quindi ha almeno una radice reale.'], ['Conosci due autovalori di un 3 × 3, 1 e 6, e la traccia è 5. Qual è il terzo?', '−2.']]]
] },

'd13-3': { domanda: 'Mettendo insieme gli autovettori di autovalori diversi, rischi di avere doppioni?', pezzi: [
 ['p', 'No, mai. È il risultato che fa funzionare tutto il resto: autovettori non nulli relativi ad autovalori <b>distinti</b> sono sempre linearmente indipendenti. Non serve controllarlo ogni volta con Gauss.'],
 ['f', 'λ₁, …, λ<sub>s</sub> distinti, v<sub>i</sub> ∈ V<sub>λi</sub>, v<sub>i</sub> ≠ 0<br>⟹ v₁, …, v<sub>s</sub> indipendenti', [['distinti', 'ipotesi essenziale'], ['s', 'numero di autovalori considerati, al più n']]],
 ['p', 'L’idea della dimostrazione si vede con due vettori: confronti quello che ottieni applicando A con quello che ottieni moltiplicando per λ₂.'],
 ['passi', 'Due autovalori distinti', [['αv + βw = 0', 'parto da una combinazione nulla, Av = λ₁v e Aw = λ₂w'], ['αλ₁v + βλ₂w = 0', 'applico A'], ['αλ₂v + βλ₂w = 0', 'moltiplico la prima per λ₂'], ['α(λ₁ − λ₂)v = 0', 'sottraggo: w sparisce'], ['α = 0, poi β = 0', 'perché λ₁ ≠ λ₂, v ≠ 0 e w ≠ 0']]],
 ['p', 'Con più autovalori si ripete: ogni volta la sottrazione elimina un vettore, e si procede per induzione.'],
 ['idea', 'Ogni autovettore ha la sua firma, il fattore con cui viene allungato. Vettori con firme diverse non possono sostituirsi a vicenda.'],
 ['h', 'La somma diretta degli autospazi'],
 ['p', 'Lo stesso ragionamento vale con interi autospazi, anche di dimensione maggiore di 1. La loro somma è <b>diretta</b>: ogni vettore della somma si scrive in un solo modo prendendo un pezzo da ciascuno.'],
 ['f', 'V<sub>λ1</sub> ⊕ V<sub>λ2</sub> ⊕ … ⊕ V<sub>λs</sub> ⊆ V<br>dim V<sub>λ1</sub> + … + dim V<sub>λs</sub> ≤ n', [['⊕', 'somma diretta: basi unite senza doppioni'], ['n', 'dim V']]],
 ['fig', figSomma(), 'Un autospazio di dimensione 2 e uno di dimensione 1 in R³: 2 + 1 = 3, bastano a riempire lo spazio.'],
 ['p', 'Attenzione a che cosa vuol dire diretta con tre o più sottospazi. Non basta che si incontrino a due a due solo in 0. Tre rette distinte per l’origine nello stesso piano si incontrano solo in 0, ma la loro somma non è diretta, perché tre vettori in un piano sono dipendenti. Con gli autospazi questo guaio non capita.'],
 ['h', 'Come si usa'],
 ['p', 'Prendi una base di ciascun autospazio e mettile in fila. Ottieni un insieme indipendente. Se i vettori sono n hai una <b>base di V fatta di autovettori</b>.'],
 ['es', 'basi unite (costruito)', 'Per a = [[3 1 1; 1 3 1; 1 1 3]], che ha autovalori 2 e 5, trova una base di autovettori.', [
  ['a − 2I = [[1 1 1; 1 1 1; 1 1 1]]', 'rango 1, quindi dim V₂ = 3 − 1 = 2'],
  ['x + y + z = 0', 'due vettori: (1, −1, 0) e (1, 0, −1)'],
  ['a(1, 1, 1) = (5, 5, 5)', 'ogni riga ha somma 5: autovettore (1, 1, 1)'],
  ['2 + 1 = 3', 'le dimensioni riempiono R³']],
  'Base: (1, −1, 0), (1, 0, −1), (1, 1, 1). L’indipendenza è garantita dal teorema.'],
 ['p', 'Nota la scorciatoia: se <b>tutte le righe</b> hanno la stessa somma s, allora (1, 1, …, 1) è autovettore con autovalore s. Vale la pena guardare le somme prima di iniziare qualsiasi conto.'],
 ['h', 'Scomporre un vettore'],
 ['p', 'Con una base di autovettori ogni vettore si decompone in pezzi che A tratta separatamente. Nell’esempio (3, 0, 0) = (1, 1, 1) + (1, −1, 0) + (1, 0, −1). Allora a(3, 0, 0) = 5(1, 1, 1) + 2(1, −1, 0) + 2(1, 0, −1) = (9, 3, 3), che è proprio 3 volte la prima colonna.'],
 ['p', 'Se applichi A dieci volte, i pezzi vengono moltiplicati per 5¹⁰ e 2¹⁰ e non si mescolano mai. È il motivo pratico per cui gli autovettori servono ovunque ci siano processi ripetuti.'],
 ['err', 'Pensare che autovettori dello <b>stesso</b> autovalore siano per forza dipendenti. In un autospazio di dimensione 2 ne trovi due indipendenti. Il teorema dice solo che cosa succede tra autovalori diversi; dentro ciascun autospazio devi scegliere tu una base.'],
 ['ricorda', ['Autovalori distinti ⟹ autovettori indipendenti.', 'Gli autospazi sono sempre in somma diretta.', 'Somma delle dimensioni ≤ n.', 'Righe con somma s: (1, …, 1) ha autovalore s.', 'Basi degli autospazi unite: insieme indipendente.']],
 ['prova', [['V₁ e V₃ hanno un vettore in comune. Quale?', 'Solo 0: Av = v e Av = 3v danno 2v = 0.'], ['Un operatore di R⁴ ha autospazi di dimensione 2 e 1. Può avere un terzo autovalore?', 'Sì, uno solo e con autospazio di dimensione 1.'], ['In R² tre autovettori non nulli, a due a due non proporzionali. Che cosa deduci?', 'A = λId: con due autovalori distinti le rette di autovettori sarebbero solo due.']]]
] },

'd13-4': { domanda: 'Come calcoli a¹⁰⁰ senza fare cento prodotti?', pezzi: [
 ['p', 'Cambi base. Se ne hai una di autovettori, in quella base la matrice è <b>diagonale</b>, e una matrice diagonale si eleva a potenza elevando i numeri sulla diagonale.'],
 ['f', 'd = b<sup>−1</sup>ab', [['b', 'matrice con gli <b>autovettori in colonna</b>'], ['d', 'diagonale, con gli autovalori nello <b>stesso ordine</b> delle colonne'], ['ipotesi', 'esiste una base di V fatta di autovettori']]],
 ['p', 'Quando esiste una base così, A si dice <b>diagonalizzabile</b>. La formula è quella del cambiamento di base. La colonna j di d contiene le coordinate di A(f<sub>j</sub>) nella base F; se A(f<sub>j</sub>) = λ<sub>j</sub>f<sub>j</sub>, quella colonna ha λ<sub>j</sub> al posto j e zeri altrove.'],
 ['p', 'Per controllare non serve l’inversa: verifica <b>ab = bd</b>. A colonne dice Af<sub>j</sub> = λ<sub>j</sub>f<sub>j</sub>, cioè la definizione di autovettore.'],
 ['es', 'diagonalizzare (costruito)', 'Diagonalizza a = [[4 1; 2 3]], sapendo che V₅ = ⟨(1, 1)⟩ e V₂ = ⟨(1, −2)⟩.', [
  ['b = [[1 1; 1 −2]]', 'autovettori in colonna'],
  ['d = [[5 0; 0 2]]', 'autovalori nello stesso ordine'],
  ['ab = [[5 2; 5 −4]]', 'le colonne sono 5f₁ e 2f₂'],
  ['bd = [[5 2; 5 −4]]', 'controllo: è uguale ad ab']],
  'd = b<sup>−1</sup>ab, con determinante di b uguale a −3, quindi b invertibile.'],
 ['h', 'Le potenze'],
 ['f', 'a<sup>k</sup> = b d<sup>k</sup> b<sup>−1</sup>', [['perché', 'in (bdb<sup>−1</sup>)(bdb<sup>−1</sup>) i fattori interni si cancellano'], ['d<sup>k</sup>', 'diagonale con λ₁<sup>k</sup>, …, λ<sub>n</sub><sup>k</sup>']]],
 ['fig', figPot(), 'La strada sotto ha tre passi qualunque sia k.'],
 ['es', 'una potenza con la formula (costruito)', 'Trova a<sup>k</sup> per la stessa matrice e controlla con k = 3.', [
  ['b<sup>−1</sup> = ' + T.fr('1', '3') + ' [[2 1; 1 −1]]', 'inversa di b'],
  ['a<sup>k</sup> = ' + T.fr('1', '3') + ' [[2·5ᵏ+2ᵏ 5ᵏ−2ᵏ; 2·5ᵏ−2·2ᵏ 5ᵏ+2·2ᵏ]]', 'prodotto b d<sup>k</sup> b<sup>−1</sup>'],
  ['5³ = 125, 2³ = 8', 'k = 3'],
  ['(2 · 125 + 8) : 3 = 86', 'primo elemento'],
  ['a³ = [[86 39; 78 47]]', 'gli altri allo stesso modo']],
  'Moltiplicando a · a · a si trova la stessa matrice: 86, 39, 78, 47.'],
 ['idea', 'Nella base giusta le coordinate non si parlano: ogni riga è un’equazione con una sola incognita. Diagonalizzare è separare un problema a n variabili in n problemi a una variabile.'],
 ['h', 'Che cosa si può scegliere'],
 ['p', 'La coppia (b, d) non è unica. Puoi scambiare le colonne di b, a patto di scambiare anche i numeri in d. Puoi moltiplicare una colonna per un numero non nullo senza toccare d. In un autospazio di dimensione 2 puoi prendere qualsiasi sua base. Per questo la tua soluzione può essere diversa da quella del prof e ugualmente giusta.'],
 ['p', 'Lo spettro invece è lo stesso per tutti. Se due matrici sono legate da a′ = b<sup>−1</sup>ab hanno lo stesso polinomio caratteristico, la stessa traccia e lo stesso determinante. Se una di queste tre cose è diversa, non possono rappresentare lo stesso operatore.'],
 ['h', 'Conseguenze sullo spettro'],
 ['p', 'Se Av = λv, applicando ancora A trovi A²v = λ²v: gli autovettori restano gli stessi e gli autovalori si elevano. Se A è invertibile, A<sup>−1</sup> ha autovalori 1/λ. Sono fatti che valgono anche se A non è diagonalizzabile.'],
 ['err', 'Mettere gli autovettori nelle righe, oppure in un ordine e gli autovalori in un altro. Il controllo ab = bd scopre tutti e due gli errori. Un terzo errore: scrivere d = bab<sup>−1</sup>. Leggi da destra: b deve ricevere coordinate nella base di autovettori, quindi sta a contatto con a dalla parte destra.'],
 ['ricorda', ['b = autovettori in colonna, d = autovalori in ordine.', 'd = b<sup>−1</sup>ab, controllo ab = bd.', 'a<sup>k</sup> = b d<sup>k</sup> b<sup>−1</sup>.', 'b non è unica, lo spettro sì.', 'Diagonalizzabile ⟺ base di autovettori.']],
 ['prova', [['Quanto fa d² se d ha diagonale (−1, 3)?', 'Diagonale (1, 9).'], ['a è diagonalizzabile con autovalori solo 1 e −1. Quanto vale a²?', 'L’identità: d² = I, quindi a² = bIb<sup>−1</sup> = I.'], ['Una matrice diagonalizzabile con unico autovalore 4: com’è fatta?', 'È 4I: a = b(4I)b<sup>−1</sup> = 4I. Quindi è già diagonale.']]]
] },

'd14a': { filo: 'Diagonalizzare non è sempre possibile. In questa settimana impari a riconoscere i due motivi per cui può fallire, a contarli con le molteplicità e a rispondere quando nella matrice c’è un parametro. È la parte più presente negli esercizi d’esame.' },

'd14-1': { domanda: 'Perché certe matrici non si possono rendere diagonali?', pezzi: [
 ['p', 'Per due motivi diversi, che le note chiamano <b>algebrico</b> e <b>geometrico</b>. Nel primo caso mancano gli autovalori, nel secondo mancano gli autovettori.'],
 ['fig', figOstacoli(), 'La rotazione non lascia nessuna retta al suo posto. Lo scorrimento ne lascia una sola, e per una base di R² ne servono due.'],
 ['h', 'Ostacolo algebrico: le radici non stanno in K'],
 ['p', 'La rotazione di 90° ha matrice [[0 −1; 1 0]] e polinomio λ² + 1. Su R non ha radici: nessun autovalore, nessun autovettore non nullo. La stessa matrice, pensata su C, ha autovalori i e −i ed è diagonalizzabile. Il problema non è la matrice, è il campo.'],
 ['es', 'stessa matrice, due campi (costruito)', 'a = [[1 −2; 1 3]] è diagonalizzabile su R? E su C?', [
  ['λ² − 4λ + 5', 'traccia 4, determinante 3 + 2 = 5'],
  ['16 − 20 = −4', 'discriminante negativo'],
  ['λ = 2 ± i', 'due radici complesse distinte'],
  ['(1 − λ)x − 2y = 0', 'per λ = 2 + i: x = −2, y = 1 + i']],
  'Su R no, su C sì: due autovalori distinti in dimensione 2 bastano.'],
 ['p', 'Controllo dell’autovettore: con λ = 2 + i la prima equazione dà (−1 − i)(−2) − 2(1 + i) = 2 + 2i − 2 − 2i, cioè zero. Per l’altro autovalore basta prendere i coniugati, perché la matrice è reale.'],
 ['h', 'Ostacolo geometrico: troppo pochi autovettori'],
 ['p', 'Lo scorrimento [[1 1; 0 1]] ha polinomio (1 − λ)². La radice c’è, ed è doppia, ma a − I = [[0 1; 0 0]] ha nucleo di dimensione 1. Gli autovettori stanno tutti sull’asse x e non formano una base. Qui cambiare campo non serve: su C succede la stessa cosa.'],
 ['idea', 'Primo ostacolo: il polinomio non si scompone. Secondo ostacolo: si scompone, ma una radice ripetuta promette più autovettori di quanti ne mantenga.'],
 ['h', 'Una condizione che basta'],
 ['f', 'n autovalori distinti in K ⟹ diagonalizzabile', [['n', 'dim V'], ['perché', 'n autovettori indipendenti in dimensione n sono una base'], ['attenzione', 'è <b>sufficiente</b>, non necessaria']]],
 ['p', 'Non è necessaria: l’identità ha il solo autovalore 1 ed è già diagonale. Quindi da «gli autovalori non sono distinti» <b>non</b> puoi concludere nulla. Devi andare a guardare gli autospazi.'],
 ['h', 'Una condizione che serve'],
 ['f', 'diagonalizzabile ⟹ p<sub>A</sub> si scompone in n fattori di primo grado su K', [['necessaria', 'se il polinomio non si scompone hai finito: la risposta è no'], ['non sufficiente', 'lo scorrimento si scompone e non è diagonalizzabile']]],
 ['tab', ['Che cosa sai', 'Che cosa concludi'], [['n radici distinte in K', 'diagonalizzabile'], ['qualche radice fuori da K', 'non diagonalizzabile su K'], ['tutte in K, ma alcune ripetute', 'ancora niente: servono gli autospazi']]],
 ['es', 'una radice doppia che non basta (costruito)', 'a = [[3 1; −1 1]] è diagonalizzabile?', [
  ['λ² − 4λ + 4 = (λ − 2)²', 'traccia 4, determinante 3 + 1 = 4'],
  ['a − 2I = [[1 1; −1 −1]]', 'rango 1'],
  ['dim V₂ = 2 − 1 = 1', 'una sola retta: ⟨(1, −1)⟩']],
  'No. Più in fretta: con il solo autovalore 2 sarebbe diagonalizzabile solo se fosse già 2I.'],
 ['p', 'Questa scorciatoia vale per ogni n: una matrice con un <b>unico</b> autovalore λ è diagonalizzabile soltanto se è λI. Riconosci la risposta a colpo d’occhio, per esempio per una triangolare con tutti 3 sulla diagonale e qualche numero non nullo sopra.'],
 ['err', 'Scrivere «non è diagonalizzabile perché non ha autovalori distinti». È un errore di logica: scambia una condizione sufficiente per una necessaria. Altro errore: non dire su quale campo lavori quando le radici sono complesse.'],
 ['ricorda', ['Ostacolo algebrico: radici fuori da K.', 'Ostacolo geometrico: autospazi troppo piccoli.', 'n autovalori distinti bastano, ma non sono necessari.', 'Polinomio scomposto: necessario, non sufficiente.', 'Unico autovalore λ: diagonalizzabile solo se è λI.']],
 ['prova', [['[[2 7; 0 5]] è diagonalizzabile?', 'Sì: triangolare con autovalori distinti 2 e 5.'], ['Una matrice reale 2 × 2 con determinante negativo è diagonalizzabile su R?', 'Sì: il prodotto degli autovalori è negativo, quindi sono reali e di segno opposto, dunque distinti.'], ['a non nulla con a² = 0 è diagonalizzabile?', 'No: l’unico autovalore è 0, e dovrebbe essere la matrice nulla.']]]
] },

'd14-2': { domanda: 'Con una radice ripetuta, come decidi in modo sicuro?', pezzi: [
 ['p', 'Confronti due numeri per ogni autovalore: quante volte compare come radice e quanti autovettori indipendenti offre davvero.'],
 ['f', 'm<sub>alg</sub>(λ) = esponente del fattore di λ in p<sub>A</sub><br>m<sub>geo</sub>(λ) = dim V<sub>λ</sub> = n − rango(a − λI)', [['m<sub>alg</sub>', '<b>molteplicità algebrica</b>'], ['m<sub>geo</sub>', '<b>molteplicità geometrica</b>'], ['n', 'dim V']]],
 ['p', 'I simboli m<sub>alg</sub> e m<sub>geo</sub> sono abbreviazioni di questa pagina: le note scrivono i due nomi per esteso.'],
 ['f', '1 ≤ m<sub>geo</sub>(λ) ≤ m<sub>alg</sub>(λ)', [['1 ≤', 'un autovalore ha sempre almeno un autovettore non nullo'], ['conseguenza', 'se λ è radice <b>semplice</b> le due molteplicità sono per forza uguali a 1']]],
 ['p', 'Perché la geometrica non può superare l’algebrica? Se V<sub>λ</sub> ha dimensione d, prendi una sua base e completala. Le prime d colonne della matrice hanno λ sulla diagonale e zeri altrove, quindi (λ − x)<sup>d</sup> divide il polinomio caratteristico.'],
 ['h', 'Il criterio completo'],
 ['f', 'A diagonalizzabile ⟺<br>1) p<sub>A</sub> si scompone in fattori lineari su K<br>2) m<sub>geo</sub>(λ) = m<sub>alg</sub>(λ) per ogni λ', [['equivale a', 'le dimensioni degli autospazi sommano a n']]],
 ['p', 'Il conto torna così: se il polinomio si scompone, le molteplicità algebriche sommano a n. Quelle geometriche sommano a n solo se nessuna perde qualcosa.'],
 ['es', 'stesso polinomio, risposte diverse (costruito)', 'Confronta a = [[2 0 0; 0 2 1; 0 0 3]] e c = [[2 1 0; 0 2 1; 0 0 3]].', [
  ['(2 − λ)²(3 − λ)', 'polinomio di entrambe: sono triangolari'],
  ['λ = 3: radice semplice', 'nessun controllo da fare'],
  ['a − 2I = [[0 0 0; 0 0 1; 0 0 1]]', 'rango 1, dim V₂ = 3 − 1 = 2'],
  ['c − 2I = [[0 1 0; 0 0 1; 0 0 1]]', 'rango 2, dim V₂ = 3 − 2 = 1']],
  'a è diagonalizzabile, c no. Il polinomio da solo non le distingue.'],
 ['fig', figMolt(), 'L’autovalore 2 nelle due matrici dell’esempio. Ogni casella vuota è un autovettore che manca.'],
 ['idea', 'La molteplicità algebrica è il numero di posti prenotati, quella geometrica il numero di vettori che si presentano. Si diagonalizza solo se si presentano tutti.'],
 ['h', 'Il lavoro minimo'],
 ['p', 'In un esercizio non devi calcolare tutti gli autospazi per rispondere sì o no. Ti bastano i <b>ranghi</b> di a − λI per le radici ripetute. Le radici semplici sono a posto da sole. Calcoli le basi degli autospazi solo se il testo chiede una base di autovettori.'],
 ['p', 'Per una radice doppia di un 3 × 3 la domanda diventa ancora più rapida: il rango di a − λI è 1 oppure 2? È 1 se tutte le righe sono proporzionali. Lo vedi spesso senza ridurre.'],
 ['es', 'un operatore sulle matrici (costruito)', 'Sulle matrici 2 × 2 reali considera S(m) = m + m<sup>T</sup>, dove m<sup>T</sup> è la trasposta. È diagonalizzabile?', [
  ['m = m<sup>T</sup> ⟹ S(m) = 2m', 'simmetriche: autovalore 2, dimensione 3'],
  ['m<sup>T</sup> = −m ⟹ S(m) = 0', 'antisimmetriche: autovalore 0, dimensione 1'],
  ['3 + 1 = 4', 'è la dimensione dello spazio']],
  'Sì, senza scrivere la matrice 4 × 4: le dimensioni degli autospazi sommano a 4.'],
 ['p', 'Il secondo esempio mostra il metodo da preferire quando l’operatore è dato con una formula. Cerca sottospazi su cui agisce in modo semplice, somma le dimensioni e fermati quando arrivi a n. Non possono esserci altri autovalori, perché le dimensioni non ci starebbero.'],
 ['err', 'Usare il rango di a al posto del rango di a − λI. Il rango di a parla solo dell’autovalore 0. Altro errore: calcolare dim V<sub>λ</sub> come il rango, dimenticando n − rango.'],
 ['ricorda', ['Algebrica: esponente nel polinomio.', 'Geometrica: n − rango(a − λI).', '1 ≤ geometrica ≤ algebrica.', 'Diagonalizzabile: tutto in K e molteplicità uguali.', 'Si controllano solo le radici ripetute.']],
 ['prova', [['Polinomio λ²(λ − 1) e rango di a uguale a 1. È diagonalizzabile?', 'Sì: dim V₀ = 3 − 1 = 2, come la molteplicità algebrica.'], ['Un 4 × 4 ha autovalori 1 e 2, con autospazi di dimensione 1 e 2. È diagonalizzabile?', 'No: 1 + 2 = 3, manca un vettore.'], ['Le molteplicità algebriche possono sommare a meno di n?', 'Sì, su R: quando ci sono radici complesse non reali.']]]
] },

'd14-3': { domanda: 'Nella matrice c’è una k: per quali valori è diagonalizzabile?', pezzi: [
 ['p', 'È l’esercizio tipico dei compiti. Sembra una discussione infinita, ma si riduce a pochi valori speciali. La domanda chiave è: <b>per quali k due autovalori coincidono?</b> Per tutti gli altri hai autovalori distinti e la risposta è già sì.'],
 ['fig', figSchema(), 'Il percorso da seguire. Con un parametro la seconda domanda si ripete per ogni valore speciale.'],
 ['ul', ['Calcola p<sub>A</sub>(λ) e tienilo fattorizzato. Se il testo regala un autovalore, dividi per quel fattore.', 'Scrivi gli autovalori in funzione di k.', 'Uguaglia gli autovalori a due a due: trovi i valori speciali.', 'Per ogni valore speciale <b>sostituisci</b> k nella matrice e calcola il rango di a − λI per la radice doppia.', 'Concludi: tutti i k non speciali vanno bene, più gli speciali promossi.']],
 ['es', 'discussione completa (costruito)', 'Per quali k ∈ R è diagonalizzabile a = [[1 k 0; 0 2 0; 0 1 k]]?', [
  ['(1 − λ)(2 − λ)(k − λ)', 'Laplace sulla prima e poi sulla terza colonna'],
  ['1, 2, k', 'autovalori; coincidono se k = 1 oppure k = 2'],
  ['k ≠ 1, 2', 'tre autovalori distinti: diagonalizzabile'],
  ['k = 1: a − I = [[0 1 0; 0 1 0; 0 1 0]]', 'rango 1, dim V₁ = 2: diagonalizzabile'],
  ['k = 2: a − 2I = [[−1 2 0; 0 0 0; 0 1 0]]', 'rango 2, dim V₂ = 1: non diagonalizzabile']],
  'Per ogni k diverso da 2.'],
 ['p', 'I due valori speciali si comportano in modo opposto. Per questo non puoi fermarti dopo averli trovati: avere una radice doppia non decide niente.'],
 ['idea', 'Gli autovalori si muovono con k. Finché restano separati, ognuno porta il suo autovettore. Quando si scontrano, a volte conservano due direzioni, a volte ne resta una sola.'],
 ['h', 'Quando compaiono radici quadrate'],
 ['p', 'Se un fattore è di secondo grado in λ, prima viene il <b>discriminante</b>. Con a = [[1 k; 1 1]] trovi (1 − λ)² − k: per k > 0 due radici reali distinte, 1 + √k e 1 − √k, e la matrice è diagonalizzabile su R. Per k < 0 nessuna radice reale. Per k = 0 radice doppia 1 e matrice [[1 0; 1 1]], diversa da I: non diagonalizzabile.'],
 ['p', 'Risposta: su R solo per k > 0. Su C per ogni k ≠ 0. Il testo dice quasi sempre qual è il campo; se scrive «matrice reale» o «A : R³ → R³» il campo è R.'],
 ['h', 'Polinomi al posto dei vettori'],
 ['es', 'un operatore sui polinomi (costruito)', 'Su R<sub>≤2</sub>[t] sia A(p) = t · p′ + p. Autovalori, autovettori, diagonalizzabilità.', [
  ['A(1) = 1, A(t) = 2t, A(t²) = 3t²', 'immagini della base (1, t, t²)'],
  ['matrice diagonale con 1, 2, 3', 'la base canonica è già fatta di autovettori'],
  ['V₁ = ⟨1⟩, V₂ = ⟨t⟩, V₃ = ⟨t²⟩', 'autospazi scritti come polinomi']],
  'Diagonalizzabile. La risposta va data in <b>polinomi</b>, non in colonne di coordinate.'],
 ['h', 'Scorciatoie utili'],
 ['ul', ['<b>Somme di riga uguali:</b> (1, …, 1) è autovettore. Ottieni subito un autovalore, anche con parametri.', '<b>Rango basso:</b> se a ha rango 1 e n ≥ 2, l’autovalore 0 ha dimensione n − 1. L’altro candidato è la traccia. Se tr(a) ≠ 0 è diagonalizzabile, se tr(a) = 0 no.', '<b>Relazioni:</b> se A² = A gli autovalori possono essere solo 0 e 1, perché λ² = λ.']],
 ['p', 'La seconda si prova al volo con [[1 2; 3 6]]: rango 1, traccia 7, autovalori 0 e 7. Con [[2 −4; 1 −2]] la traccia è 0: unico autovalore 0, matrice non nulla, quindi non diagonalizzabile.'],
 ['h', 'Come scrivere la risposta'],
 ['p', 'Il compito chiede di motivare. Una soluzione completa contiene: il polinomio, gli autovalori, la frase «per questi k gli autovalori sono distinti, quindi A è diagonalizzabile», un conto di rango per ogni valore speciale e una riga conclusiva con l’insieme dei k. Cinque pezzi, nessun altro.'],
 ['err', 'Calcolare gli autospazi con k generico e poi sostituire il valore speciale nel risultato. Nei passaggi hai probabilmente diviso per qualcosa che lì si annulla. Sostituisci <b>prima</b> nella matrice, poi riduci.'],
 ['ricorda', ['Trova i k per cui due autovalori coincidono.', 'Gli altri k: diagonalizzabile senza altri conti.', 'Per ogni k speciale: sostituisci e calcola il rango.', 'Fattore di secondo grado: guarda il discriminante.', 'Rango 1: conta la traccia.']],
 ['prova', [['Autovalori k, k + 1 e 5. Quali valori controlli?', 'k = 5 e k = 4. I primi due non coincidono mai.'], ['Per quali k è diagonalizzabile [[3 k; 0 3]]?', 'Solo k = 0: unico autovalore, deve essere già 3I.'], ['a = [[1 k; 0 k²]]: quali k sono speciali, e che cosa succede?', 'k = 1 e k = −1. In entrambi a è triangolare con diagonale 1, 1 e un numero non nullo sopra: non diagonalizzabile.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
