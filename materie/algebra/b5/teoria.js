/* Teoria del Blocco 5 di algebra · settimana 7 (spazi vettoriali, trasformazioni lineari, sottospazi). Fonti: note di D'Adderio p. 40-43, appunti di Edoardo p. 56-63. Regole di scrittura in teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, P = T.palla;

/* curva y = f(x) in un piano con centro (ox, oy) e unità u */
function curva(ox, oy, u, f, a, b, c, w) { var o = [], i, x; for (i = 0; i <= 60; i++) { x = a + (b - a) * i / 60; o.push((ox + u * x).toFixed(1) + ',' + (oy - u * f(x)).toFixed(1)); } return '<polyline points="' + o.join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2.4) + '"/>'; }

function figChiuso() {
 return T.svg(330, 190, 'Un insieme V: somme e multipli dei suoi elementi restano dentro.', T.riq(8, 28, 200, 128, { c: C.p, r: 26 }) + s(108, 20, 'V', { a: 'middle', c: C.p, b: 1 })
  + P(48, 70, 5, C.s) + s(48, 58, 'v', { a: 'middle', c: C.s, b: 1 }) + P(48, 126, 5, C.s) + s(48, 146, 'w', { a: 'middle', c: C.s, b: 1 }) + F(56, 73, 128, 95, C.mu) + F(56, 123, 128, 101, C.mu) + P(137, 98, 5, C.ok) + s(147, 103, 'v + w', { c: C.ok, b: 1 }) + F(57, 67, 134, 55, C.mu) + P(143, 54, 5, C.ok) + s(153, 59, 'λv', { c: C.ok, b: 1 })
  + P(262, 92, 5, C.d) + s(262, 116, 'fuori: mai', { a: 'middle', c: C.d }) + s(8, 180, 'le due operazioni non ti fanno uscire da V', {}));
}
function figFunzioni() {
 var ox = 40, oy = 136, u = 40, f = function (x) { return 0.35 * x; }, h = function (x) { return 1 + 0.4 * Math.sin(1.6 * x); }, k = function (x) { return f(x) + h(x); }, x = 3.6, X = ox + u * x, Y = function (q) { return oy - u * q(x); };
 return U.piano(330, 190, ox, oy, u, 'Somma di due funzioni: su ogni verticale si sommano le due altezze.', function () { return curva(ox, oy, u, f, 0, 5, C.p) + curva(ox, oy, u, h, 0, 5, C.s) + curva(ox, oy, u, k, 0, 5, C.ok, 2.8) + L(X, oy, X, Y(k), C.mu, 1) + P(X, Y(f), 4, C.p) + P(X, Y(h), 4, C.s) + P(X, Y(k), 4.5, C.ok) + s(X, oy + 17, 'x', { a: 'middle' }) + s(248, 66, 'f', { c: C.p, b: 1 }) + s(248, 88, 'g', { c: C.s, b: 1 }) + s(150, 54, 'f + g', { c: C.ok, b: 1, a: 'middle' }); }, 8);
}
function figMultipli() {
 var o = [150, 84], v = [52, -18], q = function (k) { return [o[0] + v[0] * k, o[1] + v[1] * k]; };
 return T.svg(330, 160, 'I multipli di v stanno tutti sulla stessa retta: il multiplo zero è l’origine, il multiplo meno uno è l’opposto.', U.li(q(-2.6), q(3.1), C.mu, 1) + U.fr(q(0), q(2), C.s) + U.fr(q(0), q(1), C.p) + U.fr(q(0), q(-1), C.d) + P(o[0], o[1], 5, C.tx) + U.tx(q(1), 0, 22, 'v = 1v', { a: 'middle', c: C.p, b: 1 }) + U.tx(q(2), 4, -10, '2v', { a: 'middle', c: C.s, b: 1 }) + U.tx(q(-1), -14, 32, '(−1)v = −v', { a: 'middle', c: C.d, b: 1 }) + s(146, 110, '0v = 0', { a: 'middle', b: 1 }) + s(8, 150, 'un solo vettore disegna tutta la retta', {}));
}
function figQuadrato() {
 var b = function (x, y, w, t, c) { return T.riq(x, y, w, 32, { c: c, r: 7 }) + s(x + w / 2, y + 21, t, { a: 'middle', c: c, b: 1 }); };
 return T.svg(334, 186, 'Due strade dallo stesso inizio: sommare e poi trasformare, oppure trasformare e poi sommare. Arrivano nello stesso punto.', b(8, 26, 92, 'v, w', C.tx) + b(206, 26, 120, 'A(v), A(w)', C.p) + b(8, 118, 92, 'v + w', C.s) + b(206, 118, 120, 'A(v + w)', C.ok) + F(102, 42, 203, 42, C.p) + F(102, 134, 203, 134, C.ok) + F(54, 60, 54, 115, C.s) + F(266, 60, 266, 115, C.ok) + s(152, 34, 'A', { a: 'middle', b: 1 }) + s(152, 126, 'A', { a: 'middle', b: 1 }) + s(64, 92, 'somma in V', {}) + s(256, 92, 'somma in W', { a: 'end' }) + s(167, 176, 'stesso arrivo: è la linearità', { a: 'middle' }));
}
function figSotto() {
 return [U.piano(190, 176, 84, 88, 24, 'Retta per l’origine: la somma di due suoi vettori resta sulla retta.', function () { return L(22, 119, 172, 44, C.ok, 0, 2.8) + F(84, 88, 108, 76, C.p) + F(84, 88, 132, 64, C.s) + F(84, 88, 156, 52, C.tx) + s(104, 100, 'v', { c: C.p, b: 1 }) + s(134, 82, 'w', { c: C.s, b: 1 }) + s(150, 38, 'v + w', { a: 'middle', b: 1 }) + s(95, 170, 'sottospazio', { a: 'middle', c: C.ok, b: 1 }); }, 24),
  U.piano(190, 176, 95, 128, 24, 'Parabola per l’origine: la somma di due suoi vettori esce dalla curva.', function () { return curva(95, 128, 24, function (x) { return x * x * 0.36; }, -3.1, 3.1, C.s) + F(95, 128, 135, 104, C.p) + F(95, 128, 55, 104, C.p) + F(95, 128, 95, 80, C.d) + L(135, 104, 95, 80, C.mu, 1) + L(55, 104, 95, 80, C.mu, 1) + s(142, 114, 'v', { c: C.p, b: 1 }) + s(48, 114, 'w', { a: 'end', c: C.p, b: 1 }) + s(100, 66, 'v + w', { c: C.d, b: 1 }) + s(95, 170, 'non lo è', { a: 'middle', c: C.d, b: 1 }); }, 24)];
}

SITO.teoria('algebra', 'b5', U.V({
'd7': { filo: 'Fin qui i vettori erano frecce o liste di numeri. Adesso ti chiedi: quali proprietà ho usato davvero? Sono otto regole. Tutto ciò che le rispetta, polinomi e funzioni compresi, si tratta con gli stessi teoremi. Poi guardi le funzioni che rispettano le regole, le trasformazioni lineari, e i pezzi che le rispettano da soli, i sottospazi.' },

'd7-1': { domanda: 'Che cosa devono avere in comune frecce e polinomi per meritare lo stesso nome, «vettori»?', pezzi: [
 ['p', 'Con le frecce sai fare due cose: sommarle e allungarle con un numero. Con i polinomi pure. Non conta di che cosa sono fatti gli oggetti, conta che le due operazioni si comportino bene. Uno <b>spazio vettoriale</b> è un insieme in cui questo gioco funziona.'],
 ['f', 'somma: v, w ∈ V ↦ v + w ∈ V<br>scalare: λ ∈ R, v ∈ V ↦ λv ∈ V', [['V', 'l’insieme: i suoi elementi si chiamano <b>vettori</b>'], ['λ', 'un numero reale, detto <b>scalare</b>'], ['∈ V', 'il risultato deve restare in V']]],
 ['fig', figChiuso(), 'Prima di ogni regola: sommando e moltiplicando per un numero non si esce da V.'],
 ['p', 'Quel «∈ V» finale si chiama <b>chiusura</b>. È già dentro la definizione di operazione, ma è la prima cosa che si rompe negli esercizi. Controllala per prima.'],
 ['h', 'Le otto regole, a gruppi'],
 ['p', 'Impararle in fila è faticoso. Dividile in due gruppi: quattro riguardano solo la somma, quattro riguardano gli scalari. La numerazione è quella delle note.'],
 ['tab', ['Somma', 'Regola'], [['(1) associativa', 'u + (v + w) = (u + v) + w'], ['(2) neutro', 'esiste 0 con v + 0 = v'], ['(3) opposto', 'per ogni v esiste −v con v + (−v) = 0'], ['(4) commutativa', 'v + w = w + v']]],
 ['tab', ['Scalari', 'Regola'], [['(5) associativa', 'λ(µv) = (λµ)v'], ['(6) distributiva sui vettori', 'λ(v + w) = λv + λw'], ['(7) distributiva sui numeri', '(λ + µ)v = λv + µv'], ['(8) neutralità', '1v = v']]],
 ['p', 'Attento ai simboli doppi. In (7) il primo + somma due <b>numeri</b>, il secondo due <b>vettori</b>. In (2) lo 0 è un <b>vettore</b>, quello di V: per i polinomi è il polinomio nullo, per le matrici la matrice di tutti zeri.'],
 ['idea', 'Gli assiomi sono le regole di calcolo che useresti comunque senza pensarci. Dichiararle serve a sapere con precisione che cosa puoi fare anche quando gli oggetti sono strani.'],
 ['h', 'Smontare un’operazione'],
 ['p', 'Negli esercizi ti danno a volte un’operazione inventata e chiedono se gli assiomi reggono. Il metodo è sempre lo stesso: scrivi i due membri con la <b>regola data</b>, non con quella abituale, e confronta.'],
 ['es', 'un prodotto per scalari difettoso (costruito)', 'Su R² la somma è quella solita, ma λ(x, y) := (x, λy). È uno spazio vettoriale?', [
  ['1(x, y) = (x, y)', 'la (8) regge'],
  ['λ(µ(x, y)) = λ(x, µy) = (x, λµy)', 'la (5) regge'],
  ['λ((x, y) + (x′, y′)) = (x + x′, λy + λy′)', 'coincide con λ(x, y) + λ(x′, y′): la (6) regge'],
  ['(λ + µ)(x, y) = (x, (λ + µ)y)', 'primo membro della (7)'],
  ['λ(x, y) + µ(x, y) = (2x, (λ + µ)y)', 'secondo membro: la prima componente è raddoppiata'],
  ['x = 1: 1 ≠ 2', 'la (7) cade']],
  'No. Basta un caso: con λ = µ = 1 e v = (1, 0) il primo membro è (1, 0), il secondo (2, 0).'],
 ['p', 'Nota la differenza di lavoro. Per dire <b>no</b> basta un controesempio con numeri. Per dire <b>sì</b> devi verificare tutte le regole con lettere generiche: provare tre numeri non dimostra niente.'],
 ['h', 'Il neutro e l’opposto sono unici'],
 ['p', 'La definizione dice che esistono. Che siano unici si dimostra. Se w e w′ fanno entrambi da opposto di v, allora:'],
 ['passi', 'Unicità dell’opposto', [['w = w + 0', 'regola (2)'], ['w = w + (v + w′)', 'w′ è un opposto di v'], ['w = (w + v) + w′', 'regola (1)'], ['w = 0 + w′ = w′', 'anche w è un opposto di v, poi regola (2)']]],
 ['p', 'Per questo si può scrivere −v senza ambiguità, e v − w diventa un’abbreviazione di v + (−w). La sottrazione non è una terza operazione.'],
 ['err', 'Dire «le operazioni sono un po’ strane, quindi non è uno spazio vettoriale». La stranezza non conta. Esistono operazioni insolite che rispettano tutte e otto le regole: decidono solo i conti.'],
 ['ricorda', ['Spazio vettoriale = insieme + somma + prodotto per scalari + 8 regole.', 'Prima controlla la chiusura.', 'Quattro regole sulla somma, quattro sugli scalari.', 'Per negare basta un controesempio; per affermare servono lettere generiche.', 'Il neutro 0 è un elemento di V, non il numero zero.']],
 ['prova', [['Nella regola (6), λ(v + w) = λv + λw, quali + sono somme di vettori?', 'Tutti e due. È nella (7) che il primo + è fra numeri.'], ['Un insieme con un solo elemento può essere uno spazio vettoriale?', 'Sì: {0}, con 0 + 0 = 0 e λ0 = 0. Tutte le regole diventano 0 = 0.'], ['L’insieme vuoto può esserlo?', 'No: la regola (2) chiede che esista almeno il vettore 0.']]]
] },

'd7-2': { domanda: 'Se un polinomio è un vettore, che cosa vuol dire sommarne due e qual è lo zero?', pezzi: [
 ['p', 'Gli esempi seguono uno schema unico: si lavora <b>pezzo per pezzo</b>. Le liste si sommano componente per componente, le matrici casella per casella, i polinomi coefficiente per coefficiente, le funzioni punto per punto. Ogni regola vale perché vale per i numeri che stanno nei singoli pezzi.'],
 ['tab', ['Spazio', 'Un vettore è', 'Il vettore 0 è'], [['R<sup>t</sup>', 'una lista di t numeri', '(0, …, 0)'], ['M<sub>s×t</sub>(R)', 'una tabella s × t', 'la tabella di zeri'], ['R[x]', 'un polinomio', 'il polinomio 0'], ['R<sup>X</sup>', 'una funzione da X a R', 'la funzione sempre 0'], ['W₀', 'una soluzione di ax = 0', 'la soluzione nulla']]],
 ['p', 'Nell’ultima riga le operazioni sono quelle di R<sup>t</sup>: hai già visto che somme e multipli di soluzioni di un omogeneo sono ancora soluzioni.'],
 ['h', 'Le funzioni'],
 ['p', 'È l’esempio che spiazza di più. Una funzione intera, con tutto il suo grafico, è <b>un solo vettore</b>. Per sommare f e g devi dire quanto vale la somma in ogni x.'],
 ['f', '(f + g)(x) := f(x) + g(x)<br>(λf)(x) := λ f(x)', [['f + g', 'una funzione nuova, che stai definendo'], ['f(x) + g(x)', 'una normale somma di numeri'], ['x ∈ X', 'un punto qualsiasi del dominio']]],
 ['fig', figFunzioni(), 'Su ogni verticale sommi le due altezze: l’insieme dei nuovi punti è il grafico di f + g.'],
 ['p', 'Una lista (v₁, v₂, v₃) si può leggere come la funzione che a 1 associa v₁, a 2 associa v₂, a 3 associa v₃. Quindi R³ è lo spazio delle funzioni da {1, 2, 3} a R. Le funzioni su tutto R sono «liste» con una componente per ogni numero reale. Le successioni sono il caso X = N.'],
 ['idea', 'Una funzione è una lista lunghissima: l’indice è x, la componente è f(x). Somma e multipli sono gli stessi di sempre.'],
 ['es', 'stesso conto, tre vestiti (costruito)', 'Calcola 2u − v per: u = (1, 2, −1), v = (3, 0, −1); poi u = 1 + 2x − x², v = 3 − x²; poi u = [[1 2; −1 0]], v = [[3 0; −1 0]].', [
  ['(2 − 3, 4 − 0, −2 + 1)', 'liste: componente per componente'],
  ['2 + 4x − 2x² − 3 + x²', 'polinomi: raccogli per grado'],
  ['[[2−3 4−0; −2+1 0]]', 'matrici: casella per casella']],
  '(−1, 4, −1); −1 + 4x − x²; [[−1 4; −1 0]]. Gli stessi tre numeri, in tre contenitori diversi.'],
 ['p', 'Non è una coincidenza: i polinomi di grado al massimo 2 sono descritti da tre coefficienti, come R³. Quando arriveranno le basi questa corrispondenza diventerà uno strumento preciso.'],
 ['h', 'Quando non funziona'],
 ['p', 'Le note danno questo esempio: la retta dei punti (1, 0, 0) + λ(1, 1, 1), con le operazioni di R³. Prendi due suoi punti, per λ = 0 e λ = 1.'],
 ['f', '(1, 0, 0) + (2, 1, 1) = (3, 1, 1)', [['i due addendi', 'stanno sulla retta'], ['(3, 1, 1)', 'per y = 1 serve λ = 1, ma allora x = 2, non 3'], ['conclusione', 'la somma è uscita: niente chiusura']]],
 ['p', 'C’è un segnale ancora più veloce: quella retta non contiene (0, 0, 0), quindi manca il neutro. Se le operazioni sono quelle dello spazio grande, controllare lo zero elimina molti candidati in due secondi.'],
 ['h', 'Funzioni continue'],
 ['p', 'Prendi solo le funzioni continue su un intervallo I, l’insieme C(I). La somma di due continue è continua, e così i multipli: lo sai da Analisi. Le regole valgono perché valgono per tutte le funzioni. Quindi C(I) è uno spazio vettoriale. Il lavoro vero è stato solo la chiusura, e a fine settimana diventa un criterio generale.'],
 ['err', 'Confondere f con f(x). f è il vettore, f(x) è un numero, la sua «componente» in x. «f = 0» significa che f vale 0 in <b>ogni</b> punto, non che esiste un punto in cui si annulla. La funzione sin x non è il vettore nullo.'],
 ['ricorda', ['Le operazioni usuali lavorano pezzo per pezzo.', 'Il vettore nullo cambia con lo spazio.', 'Una funzione intera è un solo vettore.', 'f = 0 significa f(x) = 0 per ogni x.', 'Con le operazioni solite, se manca lo zero non è uno spazio vettoriale.']],
 ['prova', [['Qual è l’opposto del polinomio x² − 3?', '−x² + 3: sommati danno il polinomio nullo.'], ['Le funzioni f da R a R con f(2) = 5 formano uno spazio vettoriale?', 'No: la somma di due di loro vale 10 in 2, e manca la funzione nulla.'], ['Che tipo di oggetto è un vettore di R<sup>X</sup> se X ha 4 elementi?', 'In pratica una lista di 4 numeri: è R⁴ scritto in un altro modo.']]]
] },

'd7-3': { domanda: 'Che 0 per un vettore faccia il vettore nullo è ovvio: perché dimostrarlo?', pezzi: [
 ['p', 'Per le liste di numeri è ovvio davvero: moltiplichi ogni componente per zero. In uno spazio qualsiasi però non hai componenti. Hai solo le otto regole, e nessuna dice quanto vale 0v. Se lo ricavi da quelle, vale <b>ovunque</b> in un colpo solo, anche per le funzioni e per operazioni insolite.'],
 ['f', 'λ0 = 0<br>0v = 0<br>(−1)v = −v', [['λ0 = 0', 'qui entrambi gli zeri sono il vettore nullo'], ['0v = 0', 'il primo zero è un <b>numero</b>, il secondo un <b>vettore</b>'], ['−v', 'l’opposto, definito dalla regola (3)']]],
 ['fig', figMultipli(), 'Il disegno è quello delle frecce, ma le tre uguaglianze valgono in ogni spazio vettoriale.'],
 ['h', 'L’idea: sdoppiare lo zero'],
 ['p', 'Tutte le dimostrazioni partono da un trucco: scrivere 0 = 0 + 0, distribuire, cancellare. Vediamolo sul primo caso.'],
 ['passi', 'Perché λ0 = 0', [['λ0 = λ(0 + 0)', 'il neutro sommato a sé non cambia, regola (2)'], ['λ0 = λ0 + λ0', 'regola (6)'], ['0 = λ0', 'sommo −λ0 a entrambi i membri: regole (3) e (1)']]],
 ['p', 'L’ultimo passo è la <b>cancellazione</b>. Se a = a + b, sommando −a resta 0 = b. È lecita proprio perché ogni vettore ha un opposto.'],
 ['passi', 'Perché 0v = 0', [['v = 1v = (1 + 0)v', 'regola (8), e 1 = 1 + 0 fra numeri'], ['v = 1v + 0v = v + 0v', 'regole (7) e (8)'], ['0 = 0v', 'cancello v']]],
 ['passi', 'Perché (−1)v è l’opposto', [['v + (−1)v = 1v + (−1)v', 'regola (8)'], ['v + (−1)v = (1 − 1)v', 'regola (7) al contrario'], ['v + (−1)v = 0v = 0', 'risultato appena trovato'], ['(−1)v = −v', 'l’opposto è unico: chi si comporta da opposto è l’opposto']]],
 ['idea', 'Per dimostrare che un vettore è l’opposto di v non devi calcolarlo. Sommalo a v e controlla che venga 0.'],
 ['h', 'La legge di annullamento'],
 ['f', 'se λv = 0 allora λ = 0 oppure v = 0', [['λ', 'uno scalare reale'], ['v', 'un vettore di V'], ['oppure', 'almeno uno dei due è nullo']]],
 ['p', 'Se λ = 0 hai finito. Se λ ≠ 0 puoi moltiplicare per λ⁻¹: v = 1v = (λ⁻¹λ)v = λ⁻¹(λv) = λ⁻¹0 = 0. Qui serve che ogni numero non nullo abbia un inverso. È il punto che distingue R dagli interi, e tornerà quando al posto di R metterai altri insiemi di numeri.'],
 ['p', 'È la legge che userai di più, perché permette di <b>semplificare</b>. Da λv = µv ottieni (λ − µ)v = 0. Se v ≠ 0, allora λ = µ.'],
 ['es', 'conti senza componenti (costruito)', 'In uno spazio vettoriale qualsiasi: semplifica 3(v − 2w) − 2(v − 3w); poi trova v sapendo che 5v = 2v; infine trova u con 2u + w = 4v − w.', [
  ['3v − 6w − 2v + 6w', 'distribuisco, regole (5) e (6)'],
  ['(3 − 2)v + (−6 + 6)w = v', 'raccolgo con la (7), e 0w = 0'],
  ['5v − 2v = 3v = 0', 'porto tutto a sinistra'],
  ['v = 0', 'perché 3 ≠ 0: legge di annullamento'],
  ['2u = 4v − 2w', 'sommo −w a entrambi i membri'],
  ['u = 2v − w', 'moltiplico per ½']],
  'v; v = 0; u = 2v − w. Controllo l’ultimo: 2(2v − w) + w = 4v − w.'],
 ['p', 'Hai risolto equazioni in cui v poteva essere una freccia, una matrice o una funzione. Non è servito saperlo.'],
 ['h', 'Somme lunghe'],
 ['p', 'Le regole distributive sono scritte per due addendi. Per k addendi si ripetono: (λ₁ + … + λ<sub>k</sub>)v = λ₁v + … + λ<sub>k</sub>v, e λ(v₁ + … + v<sub>k</sub>) = λv₁ + … + λv<sub>k</sub>. Si dimostra per induzione: il passaggio da k a k + 1 usa la regola per due addendi, considerando i primi k come un blocco solo.'],
 ['err', 'Dividere per un vettore. Da λv = µv non si ottiene λ = µ «dividendo per v»: la divisione per v non esiste. Si porta tutto da una parte, si raccoglie e si usa la legge di annullamento, controllando che v ≠ 0. Se v = 0 qualunque λ va bene.'],
 ['ricorda', ['λ0 = 0 e 0v = 0: ogni volta il risultato è il vettore nullo.', '(−1)v = −v, quindi l’opposto si ottiene con uno scalare.', 'λv = 0 costringe λ = 0 oppure v = 0.', 'Trucco: 0 = 0 + 0, distribuisci, cancella.', 'Per provare che w = −v basta v + w = 0.']],
 ['prova', [['Se −3v = 0, che cosa concludi?', 'v = 0, perché −3 non è zero.'], ['Se λv = λw, puoi concludere v = w?', 'Solo se λ ≠ 0: da λ(v − w) = 0 segue v − w = 0. Con λ = 0 non sai niente.'], ['In quale passaggio di 0v = 0 usi che esiste l’opposto?', 'Nella cancellazione di v da v = v + 0v.']]]
] },

'd7-4': { domanda: 'In che senso valutare un polinomio in un punto o integrare una funzione somigliano a moltiplicare per una matrice?', pezzi: [
 ['p', 'Tutte e tre le operazioni rispettano somme e multipli. Nel blocco precedente avevi solo funzioni A(v) = av da R<sup>t</sup> a R<sup>s</sup>. Ora che i vettori possono essere altro, la proprietà diventa la <b>definizione</b>.'],
 ['f', 'A : V → W è lineare se<br>A(v + w) = A(v) + A(w)<br>A(λv) = λA(v)', [['V, W', 'due spazi vettoriali, anche di natura diversa'], ['v + w', 'somma fatta in <b>V</b>'], ['A(v) + A(w)', 'somma fatta in <b>W</b>'], ['v, w, λ', 'qualsiasi: due condizioni per ogni scelta']]],
 ['fig', figQuadrato(), 'Due strade: sommare e poi trasformare, oppure trasformare e poi sommare. Lineare vuol dire che l’arrivo è lo stesso.'],
 ['idea', 'Una trasformazione lineare è una traduzione che conserva la grammatica: la somma si traduce in somma, il multiplo in multiplo.'],
 ['h', 'Tre famiglie'],
 ['ul', ['<b>Matrici</b>: A(v) = av. Rotazioni, proiezioni, riflessioni rispetto a rette per l’origine.', '<b>Derivata</b> sui polinomi: la derivata di una somma è la somma delle derivate, le costanti escono.', '<b>Integrale</b>: Int(f)(x) = ∫₀<sup>x</sup> f(t) dt. A una funzione continua associa un’altra funzione.']],
 ['p', 'Le regole di derivazione e di integrazione che usi in Analisi sono la linearità detta con altre parole.'],
 ['h', 'Come si verifica'],
 ['p', 'Primo controllo rapido: A(0) deve essere 0, perché A(0) = A(0v) = 0A(v) = 0. Se fallisce, hai già la risposta. Se riesce, non hai dimostrato nulla. Devi passare a lettere generiche.'],
 ['es', 'dai polinomi a R² (costruito)', 'Sui polinomi di grado al massimo 2 definisci A(p) = (p(1), p′(0)). È lineare? Calcola A(2 − x + 3x²) e scrivi la formula sui coefficienti.', [
  ['(p + q)(1) = p(1) + q(1)', 'è la definizione di somma di funzioni'],
  ['(p + q)′(0) = p′(0) + q′(0)', 'derivata di una somma'],
  ['(λp)(1) = λp(1), (λp)′(0) = λp′(0)', 'gli scalari escono: A è lineare'],
  ['p = 2 − x + 3x²: p(1) = 2 − 1 + 3', 'prima componente'],
  ['p′ = −1 + 6x, quindi p′(0) = −1', 'seconda componente'],
  ['p = a + bx + cx²: A(p) = (a + b + c, b)', 'formula generale']],
  'Sì, è lineare. A(2 − x + 3x²) = (4, −1). La formula con a = 2, b = −1, c = 3 lo conferma.'],
 ['p', 'Guarda la formula finale: ogni componente è una combinazione di a, b, c, senza costanti aggiunte e senza prodotti fra loro. Sembra una matrice, e in effetti lo diventerà appena sceglierai delle basi.'],
 ['es', 'un caso che inganna (costruito)', 'Sui polinomi, Q(p) = p². È lineare?', [
  ['Q(0) = 0', 'il controllo rapido passa'],
  ['Q(2p) = (2p)² = 4p²', 'primo membro della seconda condizione'],
  ['2Q(p) = 2p²', 'secondo membro: diverso appena p ≠ 0']],
  'No. Con p = 1: Q(2) = 4, mentre 2Q(1) = 2.'],
 ['h', 'Basta sapere poco'],
 ['p', 'La linearità è molto restrittiva. Nel primo esempio, se conosci A(1), A(x) e A(x²), conosci A ovunque: A(a + bx + cx²) = aA(1) + bA(x) + cA(x²). Con A(1) = (1, 0), A(x) = (1, 1), A(x²) = (1, 0) ritrovi (a + b + c, b). È la regola delle colonne, detta senza colonne.'],
 ['f', 'A(λ₁v₁ + … + λ<sub>k</sub>v<sub>k</sub>) =<br>λ₁A(v₁) + … + λ<sub>k</sub>A(v<sub>k</sub>)', [['λᵢ', 'dosi qualsiasi'], ['stesse dosi', 'prima e dopo la trasformazione'], ['ipotesi', 'A lineare, somma finita']]],
 ['p', 'Un uso tipico: se sai A(v) = (1, 2) e A(w) = (0, −1), allora A(3v − w) = 3(1, 2) − (0, −1) = (3, 7), senza sapere altro di A.'],
 ['err', 'Fidarsi della parola «lineare» come si usa per le rette. La funzione f(x) = 2x + 1 ha per grafico una retta ma non è lineare: f(0) = 1. In algebra lineare sono ammesse solo f(x) = mx. Con il termine aggiunto si parla di funzione <b>affine</b>.'],
 ['ricorda', ['Lineare: rispetta somma e prodotto per scalari.', 'La somma a sinistra è in V, quella a destra in W.', 'A(0) = 0 è necessario, non sufficiente.', 'Derivata e integrale sono lineari.', 'Le dosi di una combinazione non cambiano passando per A.']],
 ['prova', [['La funzione che a una matrice 2 × 2 associa la somma delle due caselle sulla diagonale è lineare?', 'Sì: (a₁₁ + b₁₁) + (a₂₂ + b₂₂) è la somma dei due valori, e λ si raccoglie.'], ['A è lineare e A(v) = A(w). Che cosa vale A(v − w)?', 'A(v) − A(w) = 0.'], ['La funzione p ↦ p(3) + 2 è lineare?', 'No: al polinomio nullo associa 2.']]]
] },

'd7-5': { domanda: 'Devi davvero ricontrollare otto regole ogni volta che prendi un pezzo di R³?', pezzi: [
 ['p', 'No. Se le operazioni sono quelle dello spazio grande, regole come v + w = w + v valgono già per tutti i suoi vettori, quindi anche per i tuoi. Resta da controllare solo che non si <b>esca</b> dal pezzo.'],
 ['p', 'Un <b>sottospazio</b> W di V è un sottoinsieme che è a sua volta uno spazio vettoriale con le operazioni di V. Il criterio riduce il lavoro a tre verifiche.'],
 ['f', '(1) v, w ∈ W ⟹ v + w ∈ W<br>(2) λ ∈ R, v ∈ W ⟹ λv ∈ W<br>(3) 0 ∈ W', [['(1)', 'chiuso per la somma'], ['(2)', 'chiuso per i multipli, <b>negativi compresi</b>'], ['(3)', 'contiene il vettore nullo']]],
 ['fig', figSotto(), 'Entrambi gli insiemi contengono l’origine. Nella retta la somma resta dentro, nella parabola esce.'],
 ['p', 'Perché bastano? L’opposto è compreso nella (2), prendendo λ = −1. Le altre regole si ereditano. La (3) serve a escludere l’insieme vuoto: se W contiene almeno un v, allora 0 = 0v arriva già dalla (2).'],
 ['idea', 'Un sottospazio è una stanza da cui non puoi uscire usando somme e multipli. Le porte sono tutte chiuse, e lo zero è sempre dentro.'],
 ['h', 'Ordine di lavoro'],
 ['ul', ['Guarda se c’è lo zero. Se manca, hai finito: no.', 'Se c’è, cerca di uscire: multipli negativi, somme di vettori «di tipo diverso».', 'Se non ci riesci, dimostra (1) e (2) con lettere generiche.']],
 ['es', 'tre insiemi a confronto (costruito)', 'Quali sono sottospazi? W = {x − 2y + 3z = 0} in R³, K = {x − 2y + 3z = 6} in R³, G = {y = x²} in R².', [
  ['0 − 0 + 0 = 0', 'W contiene lo zero'],
  ['(x + x′) − 2(y + y′) + 3(z + z′) = 0 + 0', 'in W la somma di due soluzioni è una soluzione'],
  ['λx − 2λy + 3λz = λ · 0 = 0', 'e i multipli pure: W è un sottospazio'],
  ['0 − 0 + 0 ≠ 6', 'K non contiene lo zero: no'],
  ['(1, 1) + (−1, 1) = (0, 2)', 'due punti di G; la somma dovrebbe avere y = 0² = 0: no']],
  'Solo W. K cade sulla (3), G sulla (1) pur contenendo lo zero.'],
 ['p', 'W è il caso generale: le soluzioni di un sistema <b>omogeneo</b> ax = 0 formano sempre un sottospazio. Con termini noti non nulli, mai. Se riesci a scrivere il tuo insieme come soluzioni di un omogeneo, hai già la risposta.'],
 ['h', 'I sottospazi di R² e di R³'],
 ['p', 'Per ora prendilo come mappa, la giustificazione completa arriva con la dimensione.'],
 ['tab', ['Dentro', 'Sottospazi possibili'], [['R²', '{0}, le rette per l’origine, R²'], ['R³', '{0}, le rette per l’origine, i piani per l’origine, R³']]],
 ['p', 'Nessun segmento, nessun disco, nessun semipiano. Se W contiene v ≠ 0 deve contenere tutti i multipli, cioè una retta intera, senza bordi e senza buchi. Una figura limitata, a parte {0}, non è mai un sottospazio.'],
 ['p', 'Le note fanno notare due casi. Una retta per l’origine a cui togli un solo punto w non va bene: −w c’è ancora, ma (−1)(−w) = w no. E due rette unite contengono tutti i multipli, ma sommando un vettore dell’una e uno dell’altra esci.'],
 ['h', 'Fuori dalle coordinate'],
 ['p', 'Il criterio funziona in ogni spazio. Esempio con le matrici 2 × 2: quelle con la somma delle caselle della prima riga uguale a 0. La matrice nulla c’è; sommando due matrici le somme di riga si sommano, 0 + 0 = 0; moltiplicando per λ la somma di riga diventa λ · 0 = 0. È un sottospazio, e l’hai visto senza disegni.'],
 ['p', 'Anche le soluzioni di un’equazione differenziale lineare omogenea formano un sottospazio, dentro lo spazio delle funzioni. Il motivo è lo stesso di ax = 0: derivare è lineare e il secondo membro è zero.'],
 ['err', 'Fermarsi a «contiene lo zero». È una condizione necessaria. La parabola contiene l’origine e non è un sottospazio. Altro errore: controllare i multipli solo con λ positivo. È spesso λ = −1 a far cadere l’insieme.'],
 ['ricorda', ['Tre verifiche: somma, multipli, zero.', 'Le altre regole si ereditano da V.', 'Soluzioni di ax = 0: sempre sottospazio. Di ax = b con b ≠ 0: mai.', 'In R³: origine, rette e piani per l’origine, tutto.', 'Per dire no basta un controesempio.']],
 ['prova', [['I vettori (x, y) di R² con x e y entrambi ≥ 0 formano un sottospazio?', 'No: (1, 0) c’è, ma (−1)(1, 0) = (−1, 0) no. La somma invece resta dentro.'], ['Le matrici 2 × 2 con a₁₁ = 1 formano un sottospazio?', 'No: manca la matrice nulla.'], ['W è un sottospazio e contiene v e v + w. Contiene w?', 'Sì: w = (v + w) + (−1)v, somma di due elementi di W.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
