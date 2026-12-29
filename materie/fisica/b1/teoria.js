/* Teoria del Blocco 1 di fisica · capitolo 1 (misura e vettori). Base: "Meccanica. Dalle misure ai sistemi di punti" v0.2 (lezioni di Triggiani e Rizzi,
 * "libro p. X"), cap. 1-4; ordine delle unità dagli appunti di Edoardo; Tipler-Mosca cap. 1 come controllo. Il libro non ha licenza: testi, esempi e
 * disegni sono nostri. Conti rifatti in tests/teoria_test.js e tests/teoria_fisica_b1_test.js. Formato: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, v = T.vet;

function figRadiante() {
 var O = [40, 168], a = 0.72, h = '', arco = function (R, c) { return '<path d="M' + (O[0] + R) + ' ' + O[1] + 'A' + R + ' ' + R + ' 0 0 0 ' + (O[0] + R * Math.cos(a)).toFixed(1) + ' ' + (O[1] - R * Math.sin(a)).toFixed(1) + '" fill="none" stroke="' + c + '" stroke-width="3"/>'; };
 h += T.linea(O[0], O[1], 300, O[1]) + T.linea(O[0], O[1], O[0] + 250 * Math.cos(a), O[1] - 250 * Math.sin(a)) + arco(110, C.p) + arco(220, C.s) + arco(34, C.tx);
 return T.svg(330, 200, 'Un angolo con due archi: raggio R e arco s, raggio doppio e arco doppio. L’angolo è lo stesso.', h + s(82, 158, 'θ') + s(154, 130, 's', { c: C.p, b: 1 }) + s(258, 112, '2s', { c: C.s, b: 1 }) + s(95, 190, 'R', { c: C.p, a: 'middle' }) + s(205, 190, '2R', { c: C.s, a: 'middle' }));
}
function figQuadrati() {
 var h = '', i; h += T.riq(20, 26, 150, 150, { c: C.tx, r: 0 });
 for (i = 1; i < 10; i++) h += T.linea(20 + i * 15, 26, 20 + i * 15, 176, C.mu, 0, 1) + T.linea(20, 26 + i * 15, 170, 26 + i * 15, C.mu, 0, 1);
 h += T.riq(20, 161, 15, 15, { f: C.s, r: 0 });
 return T.svg(330, 206, 'Un quadrato di lato un metro diviso in dieci per dieci quadretti di lato un decimetro: sono cento.', h + s(95, 196, '1 m = 10 dm', { a: 'middle', g: 13 }) + T.righe(250, 70, ['10 quadretti', 'per 10 file', '= 100'], { g: 14 }) + T.righe(250, 140, ['uno solo vale', '1 dm²'], { c: C.s }) );
}
function figQuadranti() {
 var X = 165, Y = 105, h = T.freccia(20, Y, 316, Y, C.mu) + T.freccia(X, 200, X, 12, C.mu);
 h += T.freccia(X, Y, X + 76, Y - 57, C.p) + T.freccia(X, Y, X - 76, Y + 57, C.s);
 return T.svg(330, 212, 'Due vettori opposti: A nel primo quadrante con componenti 4 e 3, B nel terzo con componenti meno 4 e meno 3. Il rapporto fra le componenti è lo stesso.', h + s(X + 82, Y - 58, 'A = (4, 3)', { c: C.p }) + s(X - 82, Y + 74, 'B = (−4, −3)', { c: C.s, a: 'middle' }) + s(312, Y + 18, 'x', { c: C.mu, a: 'end' }) + s(X + 8, 22, 'y', { c: C.mu }) + s(X + 40, Y - 8, '37°', { g: 13 }));
}
function figSomma() {
 var P = function (t, nome, d, corpo) { return T.svg(165, 170, d, s(82, 18, t, { a: 'middle', b: 1 }) + corpo); }, O = [22, 146], A = [92, 122], B = [58, 66], S = [128, 42];
 return [P('Somma', '', 'Parallelogramma: la somma di A e B è la diagonale che parte dall’origine comune.', T.linea(A[0], A[1], S[0], S[1], C.mu, 1) + T.linea(B[0], B[1], S[0], S[1], C.mu, 1) + T.freccia(O[0], O[1], A[0], A[1], C.p) + T.freccia(O[0], O[1], B[0], B[1], C.d) + T.freccia(O[0], O[1], S[0], S[1], C.s) + s(98, 134, 'A', { c: C.p, b: 1 }) + s(42, 62, 'B', { c: C.d, b: 1 }) + s(98, 40, 'A + B', { c: C.s, a: 'middle', b: 1 })),
  P('Differenza', '', 'La differenza A meno B va dalla punta di B alla punta di A.', T.freccia(O[0], O[1], A[0], A[1], C.p) + T.freccia(O[0], O[1], B[0], B[1], C.d) + T.freccia(B[0], B[1], A[0], A[1], C.s) + s(98, 134, 'A', { c: C.p, b: 1 }) + s(42, 62, 'B', { c: C.d, b: 1 }) + s(84, 90, 'A − B', { c: C.s, b: 1 }))];
}
function figProiezione() {
 var h = T.freccia(24, 140, 312, 140, C.mu) + T.freccia(40, 140, 210, 42, C.p) + T.linea(210, 42, 210, 140, C.mu, 1) + T.linea(40, 146, 210, 146, C.s, 0, 5) + T.freccia(40, 140, 92, 140, C.d);
 return T.svg(330, 180, 'Il vettore A inclinato di un angolo theta rispetto alla direzione n. La sua ombra sulla direzione è A coseno theta.', h + s(118, 82, 'A', { c: C.p, b: 1 }) + s(84, 130, 'θ') + s(125, 168, 'A cos θ = A · n̂', { c: C.s, a: 'middle', b: 1 }) + s(238, 132, 'direzione n̂', { c: C.d, g: 13 }));
}
function figAssi() {
 var O = [120, 150], f = 30 * Math.PI / 180, L = 150, h = T.freccia(O[0] - 60, O[1], O[0] + 180, O[1], C.mu) + T.freccia(O[0], O[1] + 30, O[0], 14, C.mu);
 h += T.freccia(O[0], O[1], O[0] + L * Math.cos(f), O[1] - L * Math.sin(f), C.d) + T.freccia(O[0], O[1], O[0] - 120 * Math.sin(f), O[1] - 120 * Math.cos(f), C.d);
 var A = [O[0] + 75, O[1] - 100], k = (75 * Math.cos(f) + 100 * Math.sin(f)), P = [O[0] + k * Math.cos(f), O[1] - k * Math.sin(f)];
 h += T.linea(A[0], A[1], A[0], O[1], C.mu, 1) + T.linea(A[0], A[1], P[0], P[1], C.d, 1) + T.freccia(O[0], O[1], A[0], A[1], C.s);
 return T.svg(330, 190, 'Un vettore A fermo e due coppie di assi: x y e x’ y’ ruotati di 30 gradi in senso antiorario. Le proiezioni sui due sistemi sono diverse.', h + s(A[0] + 6, A[1] - 2, 'A', { c: C.s, b: 1 }) + s(300, O[1] + 18, 'x', { c: C.mu, a: 'end' }) + s(O[0] + 6, 22, 'y', { c: C.mu }) + s(256, 74, 'x′', { c: C.d }) + s(42, 44, 'y′', { c: C.d }) + s(O[0] + 48, O[1] - 8, 'φ'));
}

SITO.teoria('fisica', 'b1', {
'c1': { filo: 'Prima di studiare un moto serve saperlo <b>scrivere</b>: con le unità giuste, con le cifre che hai davvero, e con i vettori quando una direzione conta. Sembra la parte noiosa, ma è quella che ti fa scoprire un errore in dieci secondi invece che dopo due pagine. Segue le lezioni (libro, cap. 1–4), con il Tipler come controllo.' },

'c1-1': { domanda: 'Hai scritto x = v₀t + at² al compito. C’è un modo per accorgersi in cinque secondi se è sbagliata?', pezzi: [
 ['h', 'Dimensione e unità non sono la stessa cosa'],
 ['p', 'La <b>dimensione</b> dice che tipo di grandezza hai: una lunghezza, un tempo, una massa. L’<b>unità</b> è il campione con cui la misuri: metri, piedi, anni luce sono tutte unità della stessa dimensione, la lunghezza L.'],
 ['p', 'In meccanica bastano tre dimensioni: massa M, lunghezza L, tempo T. Tutto il resto si costruisce moltiplicando e dividendo. Le parentesi quadre si leggono «dimensioni di».'],
 ['tab', ['Grandezza', 'Da dove viene', 'Dimensioni'], [['velocità', 'lunghezza / tempo', 'L T⁻¹ (m/s)'], ['accelerazione', 'velocità / tempo', 'L T⁻² (m/s²)'], ['forza', 'massa per accelerazione', 'M L T⁻² (N)'], ['energia', 'forza per spostamento', 'M L² T⁻² (J)'], ['angolo', 'arco / raggio', '1 (rad)']]],
 ['h', 'La regola'],
 ['p', 'Puoi sommare e uguagliare solo cose dello stesso tipo. Tre metri più due secondi non fa cinque di niente. Quindi <b>ogni termine</b> di un’equazione, non solo i due membri, deve avere le stesse dimensioni.'],
 ['passi', 'Controlliamo x = v₀t + at²', [
  ['[x] = L', 'il primo membro è una lunghezza'],
  ['[v₀t] = L T⁻¹ · T = L', 'il tempo si semplifica: va bene'],
  ['[at²] = L T⁻² · T² = L', 'va bene anche questo']]],
 ['p', 'Tutto torna, eppure la formula è <b>sbagliata</b>: manca il ½ davanti ad at². Ecco il limite del controllo: vede le dimensioni, non i numeri puri. Se le dimensioni non tornano, la formula è sicuramente sbagliata. Se tornano, <b>può</b> essere giusta.'],
 ['idea', 'Il controllo dimensionale è come il metal detector: se suona c’è un problema di sicuro, se non suona non hai ancora la garanzia che vada tutto bene.'],
 ['h', 'Perché il radiante sparisce'],
 ['fig', figRadiante(), 'Raddoppi il raggio e raddoppia anche l’arco. Il rapporto resta lo stesso: è quello che chiamiamo angolo.'],
 ['f', 'θ = ' + fr('s', 'R'), [['s', 'lunghezza dell’arco'], ['R', 'raggio'], ['θ', 'angolo in <b>radianti</b>: lunghezza diviso lunghezza, quindi un numero puro']]],
 ['p', 'Scrivere «rad» è solo un promemoria. Per questo Rω, con ω in rad/s, viene in m/s senza che resti niente in più. Con i gradi invece s = Rθ non funziona: dovresti infilarci un π/180.'],
 ['h', 'Dentro seno, esponenziale e logaritmo'],
 ['p', 'L’argomento di queste funzioni deve essere un numero puro. Il motivo si vede con il logaritmo: una distanza di 1 km avrebbe logaritmo 0 se la scrivi in km, e quasi 7 se la scrivi in metri. Un risultato fisico non può dipendere dal righello (libro, p. 13).'],
 ['p', 'Quindi non esiste e^{−t} da solo: ci vuole un tempo di confronto, e^{−t/τ}. E in cos(ωt) la ω deve essere per forza un inverso di tempo. Questo ti dà <b>gratis</b> le dimensioni delle costanti.'],
 ['ul', ['Se a = −kv, allora [k] = L T⁻² diviso L T⁻¹, cioè T⁻¹: k si misura in s⁻¹.', 'Derivare rispetto al tempo divide per T, integrare nel tempo moltiplica per T. Per esempio [∫ v dt] = L.', 'd²x/dt² è in m/s². Invece (dx/dt)² è in m²/s²: non sono parenti.']],
 ['es', 'indovinare una formula (esempio inventato)', 'Un sasso cade da fermo da un’altezza h. Senza cinematica: come può dipendere il tempo di caduta da h e da g?', [
  'L’unica possibilità è un prodotto di potenze: t = C · h^α · g^β, con C numero puro.',
  'Dimensioni: a sinistra T; a destra L^α · (L T⁻²)^β, cioè L^{α+β} T^{−2β}.',
  'Il tempo chiede −2β = 1, quindi β = −½. La lunghezza chiede α + β = 0, quindi α = ½.',
  'Resta t = C √(h/g). Il conto vero dà C = √2, che le dimensioni non possono vedere.'],
  't ∝ √(h/g): da un’altezza quadrupla ci mette solo il doppio.'],
 ['err', 'Fermarsi a «le dimensioni tornano, quindi è giusta». Il controllo non vede fattori numerici, non vede i segni e non sa se le ipotesi valgono. F = mv/t supera l’esame, ma non è una legge generale (libro, p. 4).'],
 ['int', 'Nel libro delle lezioni <b>log</b> vuol dire logaritmo naturale (p. 12), poi da p. 40 lo stesso logaritmo si chiama ln. Sono la stessa cosa. Sulla calcolatrice però «log» è in base 10: premi ln.'],
 ['ricorda', ['Che differenza c’è tra dimensione e unità.', 'Perché il radiante è adimensionale.', 'Che cosa ti garantisce il controllo dimensionale e che cosa no.', 'Perché dentro un esponenziale ci va sempre un numero puro.']],
 ['prova', [
  ['In x = A cos(ωt) + Bt, che dimensioni hanno A, ω e B?', 'A è una lunghezza, ω è T⁻¹, B è una velocità (L T⁻¹), perché Bt deve essere una lunghezza come A cos(ωt).'],
  ['La formula v = √(2gh) può essere giusta?', 'gh ha dimensioni L T⁻² · L, cioè L² T⁻²; la radice è L T⁻¹, una velocità. Quindi può esserlo. Il 2 le dimensioni non lo controllano.'],
  ['Se la forza d’attrito dell’aria è F = −bv, b si misura in s⁻¹?', 'No. [b] = M L T⁻² diviso L T⁻¹, cioè M T⁻¹: kg/s. In s⁻¹ si misura b/m, che è la k di a = −kv.']]]
] },

'c1-2': { domanda: 'La calcolatrice dice 103,75 m². Quante di queste cifre puoi scrivere davvero?', pezzi: [
 ['h', 'Convertire è moltiplicare per 1'],
 ['p', '«Per 3,6 o diviso 3,6?» Non impararlo a memoria, si ricava ogni volta. 1000 m e 1 km sono la stessa lunghezza, quindi il loro rapporto vale 1, e moltiplicare per 1 non cambia la grandezza. L’unico trucco è mettere il rapporto <b>dal verso che semplifica</b> l’unità che vuoi togliere.'],
 ['passi', 'Da km/h a m/s', [
  ['90 ' + fr('km', 'h') + ' · ' + fr('1000 m', '1 km') + ' · ' + fr('1 h', '3600 s'), 'km sta sopra, quindi lo rimetti sotto; h sta sotto, quindi la rimetti sopra'],
  ['90 · 1000/3600 m/s', 'km e h si cancellano'],
  ['25 m/s', '1000/3600 è 1/3,6: ecco da dove viene']]],
 ['p', 'Controllo di buon senso: una persona che corre fa circa 10 km/h, cioè quasi 3 m/s. In m/s il numero è <b>più piccolo</b>. Se ti viene più grande, hai girato il rapporto.'],
 ['h', 'Aree e volumi: il fattore va elevato'],
 ['fig', figQuadrati(), 'In un metro ci stanno 10 decimetri, ma in un metro quadrato ci stanno 100 decimetri quadrati.'],
 ['p', 'Un’area è lunghezza per lunghezza, e <b>tutte e due</b> vanno convertite. Quindi un cm² è un centesimo di metro per un centesimo di metro: 10⁻⁴ m². Un cm³ sono tre fattori: 10⁻⁶ m³.'],
 ['es', 'densità (numeri inventati)', 'L’acciaio ha una densità di circa 7,8 g/cm³. Quanto fa in kg/m³?', [
  'I grammi stanno sopra: 1 g vale 10⁻³ kg.',
  'I cm³ stanno sotto: 1 cm³ vale 10⁻⁶ m³, e dividere per 10⁻⁶ vuol dire moltiplicare per 10⁶.',
  'In tutto: 7,8 · 10⁻³ · 10⁶ = 7800.'],
  '7800 kg/m³. Ha senso: l’acqua fa 1000 e l’acciaio affonda.'],
 ['h', 'Le cifre significative dicono quanto ti fidi'],
 ['p', 'Una misura non è mai un numero solo. È un valore, un’incertezza e un’unità: x = (x₀ ± δx). Per esempio t = (2,3 ± 0,1) s. Le cifre significative sono il modo veloce di dire la stessa cosa: scrivere 1,200 m vuol dire «ho visto anche i millimetri». Scrivere 1,2 m vuol dire che non li hai visti.'],
 ['ul', ['Gli zeri <b>davanti</b> non contano: servono solo a mettere la virgola. 0,00340 ha 3 cifre.', 'Gli zeri <b>in fondo dopo la virgola</b> contano: 1,200 ne ha 4.', 'Gli zeri in fondo a un intero sono ambigui. 3200 ne ha 2, 3 o 4? Per dirlo si usa la notazione scientifica: 3,20 · 10³ ne ha 3.']],
 ['h', 'Due regole diverse'],
 ['tab', ['Operazione', 'Che cosa guardi', 'Esempio'], [['prodotti e quozienti', 'il dato con <b>meno cifre significative</b>', '2,5 · 1,234 → 3,1'], ['somme e differenze', 'il dato con <b>meno decimali</b>', '12,3 + 0,456 → 12,8']]],
 ['p', 'Perché due? Nei prodotti conta l’errore in percentuale; nelle somme conta l’errore in metri. Se misuri una strada al decimetro, aggiungere un pezzo misurato al micron non la rende più precisa.'],
 ['es', 'il giardino (numeri inventati)', 'Un giardino misura 12,5 m per 8,3 m. Quanto è grande?', [
  'La calcolatrice: 12,5 · 8,3 = 103,75.',
  '12,5 ha 3 cifre, 8,3 ne ha 2: vince il più povero, quindi 2 cifre.',
  '«100» sarebbe ambiguo, meglio la notazione scientifica.'],
  '1,0 · 10² m². Se nei calcoli dopo ti serve ancora, porta avanti 103,75 e arrotonda solo alla fine.'],
 ['err', 'Sottrarre due numeri quasi uguali e credere di avere ancora tante cifre. 12,84 − 12,79 = 0,05: partivi da quattro cifre e te ne resta <b>una</b>. Succede spesso quando calcoli una piccola variazione: meglio fare la differenza in lettere, prima di mettere i numeri.'],
 ['h', 'L’ordine di grandezza'],
 ['p', 'È la potenza di 10 più vicina, e serve a capire se un risultato è assurdo. Quanti battiti fa un cuore in 80 anni? Circa 70 al minuto: 70 · 60 · 24 · 365 · 80 = 2,9 · 10⁹. Tre miliardi, più o meno. Non serve la calcolatrice per scoprire che «tre milioni» era sbagliato.'],
 ['idea', 'Prima di fare i conti scrivi quanto ti aspetti. Un’auto che frena si ferma in decine di metri, non in 4 cm né in 3 km. Questo controllo salva più punti di qualunque formula.'],
 ['ricorda', ['Perché un fattore di conversione non cambia la grandezza.', 'Perché un cm³ è 10⁻⁶ m³.', 'Le due regole: prodotti e somme.', 'Quando si arrotonda.']],
 ['prova', [
  ['Quante cifre significative ha 0,0250?', 'Tre: 2, 5 e lo zero finale. I due zeri davanti servono solo per la virgola.'],
  ['Il raggio di un tavolo è metà del diametro. Il «2» limita le cifre?', 'No: è un numero esatto, non una misura. È come avere infinite cifre. Vale anche per π e per i conteggi.'],
  ['Una portata di 6,0 L/min quanto fa in m³/s?', 'Un litro è 10⁻³ m³ e un minuto è 60 s: 6,0 · 10⁻³/60 = 1,0 · 10⁻⁴, in m³/s.']]]
] },

'c1-3': { domanda: 'Cammini 3 km, poi ti giri e ne fai altri 4. A che distanza sei da dove sei partito?', pezzi: [
 ['p', 'Non si può dire: dipende da <b>quanto</b> ti sei girato. Se hai tirato dritto sei a 7 km, se sei tornato indietro a 1 km, se hai svoltato ad angolo retto a 5. Il numero «4 km» da solo non basta, serve anche la direzione. Ecco perché servono i vettori.'],
 ['h', 'Che cos’è un vettore'],
 ['p', 'È un oggetto con tre informazioni: <b>modulo</b> (quanto), <b>direzione</b> (lungo quale retta), <b>verso</b> (da che parte). Spostamenti, velocità, accelerazioni e forze sono così. Massa, tempo e temperatura no: sono <b>scalari</b>, basta un numero con l’unità.'],
 ['p', 'Una freccia però si maneggia male nei conti. Allora la proiettiamo sugli assi e lavoriamo con le sue ombre, le <b>componenti</b>.'],
 ['f', v('A') + ' = A_x î + A_y ĵ + A_z k̂', [['î, ĵ, k̂', 'i <b>versori</b> degli assi: lunghi 1, senza unità, dicono solo la direzione'], ['A_x', 'componente: un numero <b>con segno</b> e con l’unità di A'], ['A', 'senza freccia è il modulo: √(A_{x}² + A_{y}² + A_{z}²), mai negativo']]],
 ['p', 'In un piano, con θ misurato dall’asse x positivo in senso antiorario: A_x = A cos θ, A_y = A sin θ. Occhio: il coseno va con l’asse <b>da cui misuri l’angolo</b>, non «con l’orizzontale». Se l’angolo è dato dalla verticale, i due si scambiano.'],
 ['h', 'Tornare all’angolo: la trappola del quadrante'],
 ['fig', figQuadranti(), 'Il rapporto 3/4 è uguale a (−3)/(−4). La tangente non li distingue.'],
 ['p', 'Viene da scrivere θ = arctan(A_y/A_x) e fidarsi. Ma dividendo hai <b>buttato via i segni</b>. Per A = (4, 3) la calcolatrice dà 37°, giusto. Per B = (−4, −3) dà ancora 37°, mentre B punta dalla parte opposta: 217°, che è lo stesso di −143°.'],
 ['idea', 'Regola pratica: se A_x è negativo aggiungi 180°. E fai sempre un disegnino: due secondi per vedere il quadrante. La funzione <b>atan2(A_y, A_x)</b> lo fa da sola perché riceve le due componenti separate.'],
 ['h', 'Somma e differenza'],
 ['fig', figSomma(), 'La somma è la diagonale che parte dall’origine. La differenza è l’altra: va dalla punta di B alla punta di A.'],
 ['p', 'Sommare vuol dire fare un tragitto e poi l’altro. In componenti è facilissimo: R_x = A_x + B_x, R_y = A_y + B_y. La differenza è una somma con l’opposto, e la userai di continuo: Δ' + v('v') + ' = ' + v('v') + '₂ − ' + v('v') + '₁ è «che cosa devo aggiungere alla velocità di prima per avere quella di dopo».'],
 ['p', 'Il modulo della somma sta sempre fra due estremi: |A − B| ≤ |' + v('A') + ' + ' + v('B') + '| ≤ A + B. Il massimo quando sono allineati e concordi, il minimo quando sono opposti.'],
 ['es', 'la passeggiata (numeri inventati)', 'Fai 3,0 km verso est, poi 4,0 km in una direzione che forma 120° con l’est. Dove sei?', [
  'Primo tratto: (3,0; 0).',
  'Secondo tratto: 4,0 · cos 120° è −2,0 e 4,0 · sin 120° è 3,46. Il segno meno dice che stai tornando un po’ indietro.',
  'Somma: (1,0; 3,46).',
  'Distanza: √(1,0² + 3,46²) = 3,6 km. Angolo: arctan(3,46/1,0), circa 74°, e A_x è positivo quindi va bene così.'],
  'Sei a 3,6 km, a 74° dall’est, anche se hai camminato 7,0 km.'],
 ['h', 'Il prodotto scalare: quanto di A sta lungo B'],
 ['fig', figProiezione(), 'Con un versore il prodotto scalare è proprio l’ombra di A su quella direzione, con il segno.'],
 ['f', v('A') + ' · ' + v('B') + ' = A B cos θ = A_x B_x + A_y B_y + A_z B_z', [['θ', 'angolo fra i due vettori, tra 0 e 180°'], ['risultato', 'uno <b>scalare</b>, non un vettore']]],
 ['p', 'La stessa quantità si calcola in due modi: uno contiene l’angolo, l’altro solo le componenti. Mettendoli uguali <b>ricavi l’angolo</b>. Positivo: angolo acuto. Negativo: ottuso. Zero: perpendicolari. Tornerà nel lavoro, dove conta solo la parte di forza lungo lo spostamento.'],
 ['es', 'angolo fra due vettori (numeri inventati)', 'Che angolo formano A = (2, 1, 2) e B = (0, 3, 4)?', [
  'Con le componenti: 2 · 0 + 1 · 3 + 2 · 4 = 11.',
  'I moduli: √(4 + 1 + 4) = 3 e √(9 + 16) = 5.',
  'cos θ = 11/(3 · 5) = 0,733.'],
  'θ = 42,8°.'],
 ['err', 'Sommare i moduli: «3 km più 4 km fa 7 km». Vale solo se i vettori sono paralleli e concordi. Al compito capita con le velocità: 3 m/s della corrente e 4 m/s della barca di traverso fanno 5 m/s, non 7.'],
 ['ricorda', ['Le tre informazioni di un vettore, e la differenza fra componente e modulo.', 'Perché arctan da sola può sbagliare e come si corregge.', 'Che cosa rappresenta A − B nel disegno.', 'I due modi di scrivere il prodotto scalare e a che cosa serve averne due.']],
 ['prova', [
  ['Due vettori hanno moduli 5 e 8. La somma può valere 2?', 'No. Il minimo è 8 − 5 = 3, quando sono opposti. Il massimo è 13.'],
  ['Un vettore può avere una componente più grande del modulo?', 'No: la componente è A cos θ, e il coseno non supera mai 1. Al massimo sono uguali, se il vettore è lungo quell’asse.'],
  ['Un’auto va a 10 m/s verso est, poi a 10 m/s verso nord. Quanto vale il modulo di Δv?', 'Non zero. Δv = (0 − 10, 10 − 0), cioè (−10, 10): modulo √(100 + 100) = 14,1 m/s, verso nord-ovest.']]]
] },

'c1-4': { domanda: 'Se giro il foglio, il vettore cambia?', pezzi: [
 ['h', 'Il vettore no, le componenti sì'],
 ['p', 'Il vettore è una cosa vera: «la finestra è laggiù, a 5 metri». Non gli importa di come hai disegnato gli assi. Le componenti invece sono la <b>descrizione</b> di quel vettore con i tuoi assi. Cambi assi, cambiano i numeri. È come la stessa frase in due lingue.'],
 ['fig', figAssi(), 'Il vettore A è sempre lo stesso. Le sue ombre su x, y e su x′, y′ sono lunghe diverse.'],
 ['p', 'A che serve? A scegliere assi <b>comodi</b>. Su un piano inclinato, con un asse lungo la discesa, il moto avviene su una coordinata sola. Con assi orizzontale e verticale dovresti tenerne due.'],
 ['h', 'La formula'],
 ['f', 'A′_x = A_x cos φ + A_y sin φ<br>A′_y = −A_x sin φ + A_y cos φ', [['φ', 'di quanto hai ruotato <b>gli assi</b>, in senso antiorario'], ['A′_x, A′_y', 'le componenti nei nuovi assi']]],
 ['p', 'Non devi ricordarla. A′_x è l’ombra di A sul nuovo asse x′, cioè un prodotto scalare con il versore î′. E î′, visto dai vecchi assi, è (cos φ, sin φ). Fine: A_x cos φ + A_y sin φ. Per y′ il versore è (−sin φ, cos φ), da qui il meno.'],
 ['ul', ['Prova con φ = 0: non cambia niente. Giusto.', 'Prova con φ = 90°: A′_x = A_y e A′_y = −A_x. Il nuovo x′ è il vecchio y. Giusto anche questo.']],
 ['es', 'assi girati di 30° (numeri inventati)', 'A = (3,00; 4,00) e giri gli assi di 30° in senso antiorario. Quali sono le nuove componenti? Il modulo torna?', [
  'A′_x: 3,00 · 0,8660 + 4,00 · 0,5000 = 4,598.',
  'A′_y: −3,00 · 0,5000 + 4,00 · 0,8660 = 1,964.',
  'Modulo: √(4,598² + 1,964²) = 5,00. Prima era √(3² + 4²) = 5.'],
  'A′ = (4,60; 1,96), modulo 5,00 come prima.'],
 ['passi', 'Perché il modulo resta uguale sempre', [
  ['A′_{x}² = A_{x}² cos²φ + A_{y}² sin²φ + 2A_xA_y sin φ cos φ', 'quadrato della prima riga'],
  ['A′_{y}² = A_{x}² sin²φ + A_{y}² cos²φ − 2A_xA_y sin φ cos φ', 'quadrato della seconda'],
  ['A′_{x}² + A′_{y}² = A_{x}² + A_{y}²', 'i doppi prodotti si cancellano e cos²φ + sin²φ fa 1']]],
 ['idea', 'Quello che non cambia girando gli assi si chiama <b>invariante</b>: il modulo, l’angolo fra due vettori, il prodotto scalare. Sono le cose «vere». Se dopo un cambio di assi il modulo non torna, hai sbagliato un segno.'],
 ['h', 'Un vettore che cambia nel tempo'],
 ['p', 'Se ' + v('A') + ' dipende dal tempo, come si deriva? Una componente alla volta:'],
 ['f', fr('d' + v('A'), 'dt') + ' = ' + fr('dA_x', 'dt') + ' î + ' + fr('dA_y', 'dt') + ' ĵ + ' + fr('dA_z', 'dt') + ' k̂', [['ipotesi', 'î, ĵ, k̂ sono <b>fissi</b>: la loro derivata è zero']]],
 ['p', 'L’ipotesi conta. La regola del prodotto darebbe anche il termine A_x · (dî/dt): sparisce solo perché gli assi cartesiani stanno fermi. Nel moto circolare userai versori che <b>ruotano</b> insieme al corpo, e lì quel termine c’è: è proprio lui a dare l’accelerazione centripeta (Blocco 2).'],
 ['p', 'Per l’integrale è uguale: î esce dal segno di integrale e integri le componenti una per una. Così da ' + v('v') + '(t) ottieni lo spostamento Δ' + v('r') + '.'],
 ['es', 'derivata del vettore e derivata del modulo (numeri inventati)', 'Un punto ha ' + v('v') + ' = (4t, 3), in m/s con t in secondi. A t = 1 s, quanto vale l’accelerazione? E quanto in fretta cresce la rapidità?', [
  'Accelerazione: derivo le componenti, (4, 0). Modulo 4 m/s², sempre.',
  'Rapidità: √(16t² + 9). A t = 1 s vale √(16 + 9) = 5 m/s.',
  'La sua derivata è 16t/√(16t² + 9). A t = 1 s fa 16/5 = 3,2 m/s².',
  'Non è 4: una parte dell’accelerazione sta girando la velocità invece di allungarla.'],
  '|a| = 4 m/s², ma la rapidità cresce di 3,2 m/s ogni secondo.'],
 ['err', 'Confondere «ruoto gli assi» con «ruoto il vettore». Sono due operazioni opposte: girare gli assi di 30° in senso antiorario ha sulle componenti lo stesso effetto di girare il vettore di 30° in senso <b>orario</b>. Il meno cambia posto. Per controllare usa il caso a 90°.'],
 ['int', 'Due vettori generici sono uguali se hanno stesso modulo, direzione e verso, <b>ovunque</b> siano disegnati. Il vettore posizione invece parte sempre dall’origine: se cambi origine cambia anche lui. Lo spostamento, che è una differenza di posizioni, no.'],
 ['ricorda', ['Che cosa cambia e che cosa no quando ruoti gli assi.', 'Come si ricava A′_x con il prodotto scalare.', 'Perché posso derivare componente per componente, e quando non basta più.', 'Perché la derivata del modulo non è il modulo della derivata.']],
 ['prova', [
  ['Su un piano inclinato di φ prendi x′ lungo la salita e y′ perpendicolare. Quanto vale g lungo x′?', 'Nei vecchi assi è (0, −g). Con la formula: A′_x = −g sin φ, A′_y = −g cos φ. Il meno dice che tira verso la discesa.'],
  ['Il prodotto scalare di due vettori cambia se ruoto gli assi?', 'No: è AB cos θ, e girando il foglio non cambiano né le lunghezze né l’angolo fra i due.'],
  ['Se ' + v('v') + ' = (4t, 3) m/s, di quanto si sposta il punto fra 0 e 2 s?', 'Integro le componenti: 2t² tra 0 e 2 dà 8; 3t dà 6. Spostamento (8, 6) m, lungo 10 m.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
