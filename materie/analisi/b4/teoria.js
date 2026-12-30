/* Teoria del Blocco 4 di Analisi, prima parte · lezioni 22-24 della prof.ssa Ghisi (limiti di funzioni, continuità, limiti notevoli in 0).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b4_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis;
function k(y) { return function () { return y; }; }
function figInf() { var f = function (x) { return 2 + 2.2 * Math.cos(1.7 * x) / (0.5 * x + 1); }; return D.piano({ w: 330, h: 210, alt: 'Funzione che oscilla e da x segnato in poi resta nella striscia intorno a L.', x: [-0.8, 14], y: [-0.7, 4.6], nx: 'x', ny: '', ty: [[2, 'L']], tx: [[7, 'x̄']], aree: [{ f: k(2.5), g: k(1.5), da: 0, a: 13.6, c: C.ok }], seg: [[7, 0, 7, 3.6, C.mu, 1], [0, 2, 13.6, 2, C.mu, 1]], curve: [{ f: f, da: 0, a: 7, c: C.d }, { f: f, da: 7, a: 13.6, c: C.ok }], testi: [[7.4, 3.4, 'da x̄: tutto dentro', { c: C.ok, b: 1 }], [10.8, 2.72, 'L + ε', { g: 13 }], [10.8, 1.05, 'L − ε', { g: 13 }]] }); }
function figAcc() {
 var h = '', r = function (y, t) { h += s(8, y - 20, t, { b: 1, g: 13.5 }) + L(12, y, 322, y, C.mu, 1.2); }, X = function (x) { return 24 + x * 88; }, p = function (x, y, c, v) { return '<circle cx="' + X(x) + '" cy="' + y + '" r="5" stroke-width="2" stroke="' + c + '" fill="' + (v ? 'none' : c) + '"/>'; };
 r(46, 'D = [0, 1[ ∪ {3}'); h += L(X(0), 46, X(1), 46, C.p, 5) + p(0, 46, C.p) + p(1, 46, C.p, 1) + p(3, 46, C.d) + s(X(0), 70, '0', { a: 'middle' }) + s(X(1), 70, '1: sì, anche se manca', { a: 'middle', c: C.ok, g: 13 }) + s(X(3), 70, '3: isolato', { a: 'middle', c: C.d, g: 13 });
 r(130, 'D = {1/n : n ≥ 1}'); var n; for (n = 1; n < 30; n++) h += '<circle cx="' + (24 + 280 / n) + '" cy="130" r="3.2" fill="' + C.d + '"/>'; h += '<circle cx="24" cy="130" r="5" stroke-width="2" stroke="' + C.ok + '" fill="none"/>' + s(16, 154, '0: l’unico di accumulazione', { c: C.ok, g: 13 }) + s(304, 154, '1', { a: 'middle' });
 return T.svg(334, 166, 'Due insiemi: nel primo 1 è di accumulazione e 3 è isolato, nel secondo solo 0 è di accumulazione.', h);
}
function figDelta() { var f = function (x) { return 0.35 * (x - 3) * (x - 3) + 0.9 * (x - 3) + 2; }; return D.piano({ w: 330, h: 230, alt: 'Finestra larga due delta e alta due epsilon intorno al punto x con zero, L, dove la funzione ha un buco.', x: [-0.7, 6.4], y: [-0.7, 4.8], nx: 'x', ny: '', ty: [[2, 'L']], tx: [[3, 'x₀']], aree: [{ f: k(2.7), g: k(1.3), da: 2.35, a: 3.6, c: C.ok }], seg: [[2.35, 0, 2.35, 3.4, C.mu, 1], [3.6, 0, 3.6, 3.4, C.mu, 1], [0, 2.7, 6, 2.7, C.mu, 1], [0, 1.3, 6, 1.3, C.mu, 1]], curve: [{ f: f, da: 0.2, a: 5.2, c: C.p }], punti: [[3, 2, C.p, 1, 5], [3, 3.9, C.d, 0, 5]], testi: [[3.25, 4, 'f(x₀) non conta', { c: C.d, b: 1 }], [5, 2.9, 'L + ε', { g: 13 }], [5, 0.85, 'L − ε', { g: 13 }], [0.45, 3.2, 'largo 2δ', { c: C.ok, b: 1 }]] }); }
function figReciproci() { return [D.piano({ w: 190, h: 170, alt: '1 su x: da destra sale a più infinito, da sinistra scende a meno infinito.', x: [-3, 3], y: [-5, 5], nx: '', ny: '', curve: [{ f: function (x) { return 1 / x; }, da: 0.2, a: 2.9, c: C.ok }, { f: function (x) { return 1 / x; }, da: -2.9, a: -0.2, c: C.d }], testi: [[0.9, 3, '1/x', { b: 1 }]] }), D.piano({ w: 190, h: 170, alt: '1 su x al quadrato: sale a più infinito dai due lati.', x: [-3, 3], y: [-1.5, 8.5], nx: '', ny: '', curve: [{ f: function (x) { return 1 / x / x; }, da: 0.35, a: 2.9, c: C.ok }, { f: function (x) { return 1 / x / x; }, da: -2.9, a: -0.35, c: C.ok }], testi: [[0.9, 5.5, '1/x²', { b: 1 }]] })]; }
function figCont() { return [D.piano({ w: 190, h: 160, alt: 'Funzione con un punto spostato: il limite esiste ma è diverso dal valore.', x: [-0.5, 4], y: [-0.8, 4.4], nx: '', ny: '', tx: [[2, 'x₀']], curve: [{ f: function (x) { return 0.5 + 0.6 * x; }, da: 0, a: 3.8, c: C.p }], punti: [[2, 1.7, C.p, 1, 5], [2, 3.4, C.d, 0, 5]], testi: [[0.2, 3.9, 'limite ≠ f(x₀)', { c: C.d, b: 1 }]] }), D.piano({ w: 190, h: 160, alt: 'Funzione con un salto: i limiti destro e sinistro sono diversi.', x: [-0.5, 4], y: [-0.8, 4.4], nx: '', ny: '', tx: [[2, 'x₀']], curve: [{ f: function (x) { return 0.5 + 0.3 * x; }, da: 0, a: 2, c: C.p }, { f: function (x) { return 2 + 0.3 * x; }, da: 2, a: 3.8, c: C.p }], punti: [[2, 1.1, C.p, 0, 5], [2, 2.6, C.p, 1, 5]], testi: [[0.2, 3.9, 'salto', { c: C.d, b: 1 }]] })]; }
function figScala() { var c = [{ f: function (x) { return Math.pow(2, x) / x; }, da: 1, a: 5.2, c: C.p }], n, q = []; for (n = 1; n < 6; n++) { c.push({ f: k(Math.pow(2, n) / (n + 1)), da: n, a: Math.min(n + 1, 5.9), c: C.s, w: 3 }); q.push([n, Math.pow(2, n) / (n + 1), C.s, 0, 4]); } return D.piano({ w: 330, h: 210, alt: 'La curva 2 alla x fratto x sta sopra una scala che va a più infinito.', x: [-0.4, 6.2], y: [-0.9, 7.6], nx: 'x', ny: '', tx: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], curve: c, punti: q, testi: [[2.6, 5.6, 'f(x) = 2^x/x', { c: C.p, b: 1 }], [1.1, 0.35, 'g: scala, 2^n/(n + 1)', { c: C.s, b: 1 }]] }); }
function figTang() { return D.piano({ w: 330, h: 240, alt: 'Vicino a zero sen x, logaritmo di 1 più x ed e alla x meno 1 si confondono con la retta y uguale x.', x: [-1.5, 2.3], y: [-1.7, 2.3], nx: 'x', ny: '', curve: [{ f: function (x) { return x; }, da: -1.4, a: 2.1, c: C.mu, tr: 1, w: 2 }, { f: function (x) { return Math.exp(x) - 1; }, da: -1.4, a: 1.15, c: C.d }, { f: Math.sin, da: -1.4, a: 2.2, c: C.p }, { f: function (x) { return Math.log(1 + x); }, da: -0.8, a: 2.2, c: C.ok }], testi: [[0.2, 1.75, 'e^x − 1', { c: C.d, b: 1 }], [1.45, 0.62, 'log(1 + x)', { c: C.ok, b: 1 }], [1.62, 1.18, 'sen x', { c: C.p, b: 1 }], [1.75, 2.02, 'y = x', { c: C.mu, b: 1 }]] }); }
function figXlog() { return D.piano({ w: 330, h: 210, alt: 'Grafico di x logaritmo di x: parte da zero, scende fino a meno 1 su e e risale tagliando l’asse in 1.', x: [-0.15, 1.6], y: [-0.6, 0.75], nx: 'x', ny: '', tx: [[1, '1', 1], [1 / Math.E, '1/e', 1]], ty: [[-1 / Math.E, '−1/e']], seg: [[1 / Math.E, 0, 1 / Math.E, -1 / Math.E, C.mu, 1], [0, -1 / Math.E, 1 / Math.E, -1 / Math.E, C.mu, 1]], curve: [{ f: function (x) { return x * Math.log(x); }, da: 0.0005, a: 1.5, c: C.p }], punti: [[0, 0, C.p, 1, 5]], testi: [[0.6, 0.45, 'y = x·log x', { c: C.p, b: 1 }], [0.08, 0.2, 'torna a 0', { c: C.ok, b: 1 }]] }); }
function figSinc() { return D.piano({ w: 330, h: 200, alt: 'Grafico di sen x fratto x: vale quasi 1 vicino a zero e si smorza a zero lontano.', x: [-1.5, 21], y: [-0.4, 1.25], nx: 'x', ny: '', ty: [[1, '1']], curve: [{ f: function (x) { return 1 / x; }, da: 0.85, a: 20.6, c: C.mu, tr: 1, w: 1.5 }, { f: function (x) { return -1 / x; }, da: 2.8, a: 20.6, c: C.mu, tr: 1, w: 1.5 }, { f: function (x) { return Math.sin(x) / x; }, da: 0.001, a: 20.6, c: C.p }], punti: [[0, 1, C.p, 1, 5]], testi: [[3.2, 0.92, 'x → 0: fa 1', { c: C.ok, b: 1 }], [9, 0.36, 'x → +∞: fa 0', { c: C.d, b: 1 }]] }); }

SITO.teoria('analisi', 'b4', {
'l22': { filo: 'Le definizioni di limite per le funzioni sono sempre la stessa frase: «se x è abbastanza vicino a dove deve andare, f(x) è vicino quanto voglio a dove deve arrivare». Cambiano solo le parole «vicino a» quando la meta è un numero o un infinito. Capito questo, non devi memorizzarne quindici.' },
'l23': { filo: 'Due strade semplificano quasi tutto: guardare destra e sinistra separatamente, e usare la <b>continuità</b>, cioè sostituire. Poi un ponte: i limiti di successioni che già conosci diventano limiti di funzioni.' },
'l24': { filo: 'I limiti notevoli in 0 sono la cassetta degli attrezzi del semestre. Dicono che vicino a 0 sen x, e^x − 1 e log(1 + x) si comportano come x. Con questi e con «raccogli chi comanda» si fa la maggior parte degli esercizi.' },

'l22-1': { domanda: 'Che cosa cambia se al posto di n c’è una x reale che va a +∞?', pezzi: [
 ['p', 'Quasi niente. Con le successioni dicevi «da n₀ in poi». Con le funzioni dici «da un certo x̄ in poi». Cambia il nome della soglia e il fatto che x scorre senza salti.'],
 ['f', 'f(x) → L per x → +∞: &nbsp; ∀ε > 0 &nbsp; ∃x̄ : ∀x ≥ x̄, x ∈ D, &nbsp; L − ε ≤ f(x) ≤ L + ε', [['ε', 'tolleranza sull’arrivo, scelta per prima'], ['x̄', 'soglia sulla partenza: dipende da ε'], ['D', 'il dominio di f']]],
 ['fig', figInf(), 'Prima di x̄ la funzione può fare quello che vuole. Dopo, resta nella striscia.'],
 ['h', 'Che cosa serve al dominio'],
 ['p', 'Per mandare x a +∞ devono esserci punti di D grandi quanto vuoi: sup D = +∞. Con D = [0, 1[ la domanda «dove va f per x → +∞?» non ha senso. Per x → −∞ serve inf D = −∞.'],
 ['h', 'Costruirsi le definizioni'],
 ['p', 'Ogni definizione ha due pezzi: l’<b>arrivo</b> (con la sfida, ∀) e la <b>partenza</b> (con la risposta, ∃). Componili.'],
 ['tab', ['', 'numero L', '+∞', '−∞'], [['arrivo f(x) →', '∀ε > 0: |f(x) − L| ≤ ε', '∀M > 0: f(x) ≥ M', '∀M > 0: f(x) ≤ −M'], ['partenza x →', '(la pagina dopo la prossima)', '∃x̄: x ≥ x̄', '∃x̄: x ≤ x̄']]],
 ['p', 'Esempio: f(x) → −∞ per x → +∞ diventa ∀M > 0 ∃x̄ : ∀x ≥ x̄, x ∈ D, si ha f(x) ≤ −M. Hai preso la terza colonna sopra e la seconda sotto.'],
 ['h', 'L⁺ e L⁻'],
 ['p', 'Si arriva a L da una parte sola: per L⁺ chiedi L < f(x) ≤ L + ε, per L⁻ chiedi L − ε ≤ f(x) < L. La disuguaglianza con L è <b>stretta</b>. Per esempio arctg x → (π/2)⁻ per x → +∞, perché arctg x non raggiunge mai π/2.'],
 ['es', 'con la definizione (costruito)', 'Dimostra che (2x + 1)/x → 2 per x → +∞, e dì da che parte.', ['Per x > 0: (2x + 1)/x − 2 = 1/x.', 'Voglio 1/x ≤ ε, cioè x ≥ 1/ε. Prendo x̄ = 1/ε.', '1/x > 0, quindi il valore è sempre sopra 2.'], 'Il limite è 2⁺. Rispetto alle successioni non serve la parte intera: x̄ può essere un numero reale qualunque.'],
 ['err', 'Scambiare i quantificatori. «∃x̄ : ∀M …» chiederebbe a un solo x̄ di andar bene per ogni M: f(x) dovrebbe essere più grande di tutti i numeri. Prima la sfida, poi la risposta.'],
 ['idea', 'Per il segno di M ci sono due scritture equivalenti: ∀M > 0 con f(x) ≤ −M, oppure ∀M ∈ ℝ con f(x) ≤ M. La prof usa tutte e due. Scegline una e non mescolarle.'],
 ['ricorda', ['La struttura: sfida sull’arrivo, risposta sulla partenza.', 'La condizione su sup D o inf D.', 'La tabella dei tre arrivi.', 'Le disuguaglianze strette in L⁺ e L⁻.', 'Perché ∃x̄ viene dopo ∀ε.']],
 ['prova', [['Scrivi f(x) → +∞ per x → −∞.', '∀M > 0 ∃x̄ : ∀x ≤ x̄, x ∈ D, f(x) ≥ M.'], ['√(5 − x) per x → +∞ ha senso?', 'No: il dominio è x ≤ 5.'], ['e^x per x → −∞?', '0⁺.']]]
] },

'l22-2': { domanda: 'Ha senso chiedere il limite in un punto dove la funzione non esiste?', pezzi: [
 ['p', 'Sì, ed è il caso più interessante. (sen x)/x in 0 non è definita, ma puoi avvicinarti a 0 quanto vuoi e guardare che cosa succede. L’unica richiesta è che ci siano punti di D <b>vicini quanto vuoi</b> a x₀. Se intorno a x₀ c’è il deserto, non c’è niente da guardare.'],
 ['f', 'x₀ è di <b>accumulazione</b> per D: &nbsp; ∀δ > 0 &nbsp; ([x₀ − δ, x₀ + δ] \\ {x₀}) ∩ D ≠ ∅', [['a parole', 'in ogni intervallino intorno a x₀ c’è almeno un punto di D <b>diverso</b> da x₀'], ['nota', 'x₀ può stare in D oppure no: non è richiesto']]],
 ['p', 'Al contrario, x₀ è un <b>punto isolato</b> se sta in D ma non è di accumulazione: esiste un intervallino in cui di D c’è solo lui.'],
 ['fig', figAcc(), 'In verde i punti di accumulazione, in rosso gli isolati. Anche tutti i punti di [0, 1] sono di accumulazione per il primo insieme.'],
 ['h', 'Gli esempi della lezione'],
 ['tab', ['D', 'punti di accumulazione', 'perché'], [['[0, 1[', '[0, 1]', '1 manca da D ma ci arrivi quanto vuoi'], ['[0, 1] ∪ {3}', '[0, 1]', '3 è isolato'], ['{1/n : n ≥ 1}', 'solo {0}', 'ogni 1/n ha un vuoto intorno'], ['ℤ', 'nessuno (fra i reali)', 'fra due interi c’è distanza 1']]],
 ['p', 'Fermati sul terzo. Prendi 1/2: i vicini sono 1/3 e 1. Con δ = 1/10 l’intervallo [0,4; 0,6] non contiene nessun altro 1/n. Per 0 invece, dato qualunque δ, trovi 1/n ≤ δ.'],
 ['es', 'un insieme misto (costruito)', 'D = ]2, 5] ∪ {7 + 1/n : n ≥ 1}. Trova i punti di accumulazione e gli isolati.', [']2, 5] dà tutto [2, 5], compreso 2 che non sta in D.', '7 + 1/n → 7: vicino a 7 ci sono punti di D quanto vuoi. 7 è di accumulazione e non sta in D.', 'Ogni 7 + 1/n ha un vuoto intorno: isolato.'], 'Accumulazione: [2, 5] ∪ {7}. Isolati: tutti i 7 + 1/n.'],
 ['err', 'Confondere «di accumulazione» con «appartiene a D». Sono indipendenti: 0 per {1/n} è di accumulazione e non sta in D; 3 per [0, 1] ∪ {3} sta in D e non è di accumulazione.'],
 ['idea', 'Per un’unione di intervalli la risposta è quasi automatica: chiudi gli estremi, butta via i punti staccati.'],
 ['ricorda', ['La definizione e il ruolo di «diverso da x₀».', 'Che cos’è un punto isolato.', 'I punti di accumulazione di [0, 1[ e di {1/n}.', 'Perché serve per definire il limite.', 'Accumulazione e appartenenza sono indipendenti.']],
 ['prova', [['ℝ \\ {0}: 0 è di accumulazione?', 'Sì.'], ['Un insieme finito ha punti di accumulazione?', 'No: basta δ minore della distanza più piccola.'], ['Il dominio di √x: ha senso il limite in 0? E in −1?', 'In 0 sì, da destra. In −1 no: intorno non c’è dominio.']]]
] },

'l22-3': { domanda: 'Quanto devo stare vicino a x₀ perché f(x) sia vicino a L?', pezzi: [
 ['p', 'Dipende da quanto vuoi essere vicino a L. Tu fissi l’altezza della finestra (ε), io ti devo trovare una larghezza (δ) tale che il grafico passi solo per i lati, mai sopra o sotto.'],
 ['f', '∀ε > 0 &nbsp; ∃δ > 0 : &nbsp; |x − x₀| ≤ δ, x ≠ x₀, x ∈ D &nbsp; ⇒ &nbsp; |f(x) − L| ≤ ε', [['x₀', 'punto di accumulazione di D'], ['x ≠ x₀', 'il valore in x₀ <b>non si guarda</b>'], ['δ', 'dipende da ε: finestra più bassa, finestra più stretta']]],
 ['fig', figDelta(), 'Il punto rosso è f(x₀): può essere dovunque, o non esserci. Il limite è 2 lo stesso.'],
 ['p', 'È la frase della prof da tenere: quello che conta è ciò che succede <b>vicino</b> al punto. Non nel punto, e non lontano.'],
 ['h', 'Con arrivo infinito'],
 ['f', 'f(x) → +∞ per x → x₀: &nbsp; ∀M > 0 &nbsp; ∃δ > 0 : &nbsp; |x − x₀| ≤ δ, x ≠ x₀, x ∈ D &nbsp; ⇒ &nbsp; f(x) ≥ M', [['stesso schema', 'cambia solo il pezzo dell’arrivo, come nella tabella della prima pagina']]],
 ['h', 'Da una parte sola'],
 ['tab', ['partenza', 'x da considerare'], [['x → x₀', '[x₀ − δ, x₀ + δ] senza x₀'], ['x → x₀⁺', ']x₀, x₀ + δ]'], ['x → x₀⁻', '[x₀ − δ, x₀[']]],
 ['p', 'La parentesi è aperta dalla parte di x₀, perché x₀ è escluso. Attento a non confondere i due apici: x → x₀⁺ dice da dove <b>parti</b>, L⁺ dice da dove <b>arrivi</b>. Per esempio per x → 0⁺ si ha −x → 0⁻.'],
 ['es', 'trovare δ (costruito)', 'Dimostra che 3x − 1 → 5 per x → 2.', ['|f(x) − 5| = |3x − 6| = 3|x − 2|.', 'Voglio 3|x − 2| ≤ ε, cioè |x − 2| ≤ ε/3.', 'Prendo δ = ε/3.'], 'Fatto. Il 3 è la pendenza: più la funzione è ripida, più la finestra dev’essere stretta.'],
 ['es', 'arrivo infinito (costruito)', 'Dimostra che 1/(x − 4)² → +∞ per x → 4.', ['Voglio 1/(x − 4)² ≥ M.', 'Tutto positivo, giro i reciproci: (x − 4)² ≤ 1/M.', 'Radice: |x − 4| ≤ 1/√M. Prendo δ = 1/√M.'], 'Fatto. L’esclusione di x = 4 è servita: lì la frazione non esiste.'],
 ['err', 'Sostituire x₀ nella funzione e chiamarlo «limite». A volte funziona, e la pagina sulla continuità dice quando. Ma se f(x) = x² per x ≠ 1 e f(1) = 3, il limite in 1 è 1, non 3.'],
 ['ricorda', ['La definizione con ε e δ.', 'Perché x ≠ x₀.', 'L’arrivo infinito.', 'I tre intervalli di partenza e le parentesi.', 'Come si trova δ in un esempio lineare.']],
 ['prova', [['Se cambio f nel punto x₀, cambia il limite in x₀?', 'No.'], ['Se δ = 0,1 funziona, funziona anche δ = 0,01?', 'Sì: finestra più stretta, meno x da controllare.'], ['Scrivi f(x) → −∞ per x → 3⁻.', '∀M > 0 ∃δ > 0 : x ∈ [3 − δ, 3[ ∩ D ⇒ f(x) ≤ −M.']]]
] },

'l23-1': { domanda: '1/x in 0 dove va?', pezzi: [
 ['p', 'Da destra a +∞, da sinistra a −∞. Due risposte per una domanda: allora la risposta non c’è. 1/x² invece va a +∞ da tutti e due i lati, e lì il limite esiste.'],
 ['fig', figReciproci(), 'A sinistra i due rami scappano in direzioni opposte. A destra sono d’accordo.'],
 ['f', 'lim per x → x₀ esiste ed è L &nbsp; ⇔ &nbsp; limite destro = limite sinistro = L', [['L', 'un numero, oppure +∞ o −∞'], ['ipotesi', 'D ha punti vicini a x₀ da tutte e due le parti']]],
 ['p', 'La freccia ⇒ è ovvia: se la finestra funziona tutta, funzionano le due metà. Per ⇐ hai un δ₁ a destra e un δ₂ a sinistra. Prendi il <b>più piccolo</b> e vanno bene tutti e due. È il «max» delle successioni, visto da vicino.'],
 ['p', 'Se il dominio sta da una parte sola, come √x in 0, il limite è semplicemente quello di quella parte. Non serve inventarsi l’altro.'],
 ['h', 'Quando conviene separare'],
 ['ul', ['Funzioni definite <b>a pezzi</b>, nel punto di cambio.', '|x| e simili, dove il segno cambia.', 'Denominatori che vanno a 0 cambiando segno.', 'e^{1/x} e arctg(1/x) in 0: l’argomento va a +∞ da una parte e a −∞ dall’altra.']],
 ['es', 'due lati, due mondi (costruito)', 'Studia per x → 0 la funzione 1/(1 + e^{1/x}).', ['x → 0⁺: 1/x → +∞, e^{1/x} → +∞, la funzione va a 0.', 'x → 0⁻: 1/x → −∞, e^{1/x} → 0, la funzione va a 1/(1 + 0) = 1.', '0 ≠ 1.'], 'Il limite non esiste. I due laterali sì, e sono finiti: nel grafico c’è un salto.'],
 ['es', 'trovare un parametro (costruito)', 'f(x) = x² + a per x < 1, f(x) = 3x − 5 per x > 1. Per quale a esiste il limite in 1?', ['Da sinistra: 1 + a.', 'Da destra: 3 − 5 = −2.', 'Uguaglio: 1 + a = −2.'], 'a = −3. Che f(1) non sia definita non importa.'],
 ['err', 'Scrivere «il limite è ±∞». Non è una risposta: significa che i due laterali sono diversi, quindi il limite <b>non esiste</b>. Scrivi i due laterali e la conclusione.'],
 ['idea', 'Per dimostrare che un limite in x₀ non esiste, il primo tentativo è questo: due laterali diversi. Se invece la funzione oscilla da una stessa parte, serviranno le successioni della lezione 26.'],
 ['ricorda', ['L’equivalenza con i due laterali.', 'Il δ più piccolo nella dimostrazione.', '1/x contro 1/x².', 'Quando conviene separare.', 'Come si scrive la conclusione se sono diversi.']],
 ['prova', [['|x|/x in 0?', 'Destro 1, sinistro −1: non esiste.'], ['1/(x − 2) per x → 2⁻?', '−∞.'], ['Limite destro 4, limite sinistro 4, f(x₀) = 9. Il limite?', '4.']]]
] },

'l23-2': { domanda: 'Quando posso semplicemente sostituire?', pezzi: [
 ['p', 'Quando la funzione è <b>continua</b> in quel punto. «Continua» vuol dire esattamente questo: il limite coincide con il valore. L’immagine del grafico disegnato senza staccare la penna aiuta, ma la definizione è un’altra ed è locale: si guarda un punto alla volta.'],
 ['f', 'f continua in x₀ ∈ D: &nbsp; x₀ è isolato, &nbsp; oppure &nbsp; lim per x → x₀ di f(x) = f(x₀)', [['x₀ ∈ D', 'necessario: fuori dal dominio la domanda non si pone'], ['isolato', 'lì è continua per definizione, non c’è niente da controllare'], ['con ε e δ', '∀ε > 0 ∃δ > 0 : |x − x₀| ≤ δ, x ∈ D ⇒ |f(x) − f(x₀)| ≤ ε']]],
 ['fig', figCont(), 'Due modi di non essere continua: il valore è fuori posto, oppure i due lati non si incontrano.'],
 ['h', 'Quali funzioni sono continue'],
 ['ul', ['Le elementari dove sono definite: potenze, radici, esponenziali, logaritmi, seno, coseno, tangente, e le inverse.', 'Somme, prodotti, quozienti di continue (dove il denominatore non è 0).', 'Composizioni di continue: 2^{x²} è 2^y con y = x².']],
 ['p', 'Quindi quasi ogni formula che scrivi è continua nel suo dominio. I problemi stanno ai bordi del dominio e dove una funzione è definita a pezzi. Esempio della lezione: (cos x − e^x)/x per x → 1 fa (cos 1 − e)/1, sostituendo.'],
 ['p', 'Nota: 1/x è continua. In 0 non è «discontinua»: 0 non sta nel suo dominio.'],
 ['h', 'Cambio di variabile'],
 ['passi', 'La ricetta', [['scelgo y = …', 'il pezzo che dà fastidio'], ['calcolo dove va y', 'se x → +∞ e y = 1/x, allora y → 0⁺'], ['riscrivo <b>tutto</b> in y', 'la x deve sparire ovunque'], ['calcolo il limite nuovo', '']]],
 ['p', 'Con la lezione: (3 + 1/x)^{1/x} per x → +∞. Pongo y = 1/x → 0⁺ e ottengo (3 + y)^y = e^{y·log(3 + y)} → e⁰ = 1. L’ultima scrittura spiega perché puoi sostituire: è una composizione di funzioni continue.'],
 ['int', 'Una condizione che di solito è gratis: vicino a x₀, y non deve essere <b>uguale</b> al valore a cui tende. Con y = 1/x, x², e^x − 1 va sempre bene.'],
 ['es', 'cambio completo (costruito)', 'Calcola il limite per x → +∞ di e^{1/x} · (1 + 2/x²).', ['y = 1/x → 0⁺. Allora 2/x² = 2y².', 'Diventa e^y(1 + 2y²).', 'È continua in y = 0: sostituisco, 1 · 1.'], '1.'],
 ['err', 'Cambiare variabile a metà, lasciando qualche x in giro, oppure cambiare la formula e dimenticare la meta. «y → +∞» al posto di «y → 0⁺» rovina tutto anche con i conti giusti.'],
 ['ricorda', ['La definizione di continuità, con il caso isolato.', 'Quali funzioni sono continue e dove.', 'Perché 1/x è continua.', 'I quattro passi del cambio di variabile.', 'I due modi di perdere la continuità nel disegno.']],
 ['prova', [['f(x) = (sen x)/x per x ≠ 0. Che valore metti in 0 perché sia continua?', '1, il limite (dimostrato nella lezione 25).'], ['x·log x per x → 0⁺ con y = 1/x?', '−(log y)/y con y → +∞.'], ['[x], parte intera: è continua in 2?', 'No: da sinistra 1, in 2 vale 2.']]]
] },

'l23-3': { domanda: 'So che 2^n/n va a +∞. Vale anche per 2^x/x con x reale?', pezzi: [
 ['p', 'Sì, ma va dimostrato: fra un intero e l’altro la funzione potrebbe fare le capriole. L’idea della prof è costruire una <b>scala</b> che su ogni intervallo [n, n + 1[ resta sotto la funzione, e che è fatta di termini di una successione nota.'],
 ['h', 'Che cosa si porta dietro dalle successioni'],
 ['tab', ['strumento', 'per le funzioni'], [['teoremi algebrici', 'sì'], ['confronto a due, carabinieri', 'sì'], ['criteri di radice e rapporto', '<b>no</b>: usano n e n + 1'], ['divieto del limite a metà', 'sì, vale sempre']]],
 ['h', 'La scala'],
 ['p', 'Se f(x) = a_n quando x ∈ [n, n + 1[, il limite di f per x → +∞ è quello di a_n. Il grafico è a gradini, e i gradini hanno le altezze della successione.'],
 ['passi', 'a^x/x^b → +∞, con a > 1 e b > 0', [['x ∈ [n, n + 1[', 'fisso il gradino, n ≥ 1'], ['a^x ≥ a^n', 'x ≥ n e l’esponenziale cresce: numeratore più piccolo'], ['x^b ≤ (n + 1)^b', 'x ≤ n + 1: denominatore più grande'], ['a^x/x^b ≥ a^n/(n + 1)^b', 'ho rimpicciolito la frazione in tutti e due i modi'], ['a^n/(n + 1)^b → +∞', 'è la gara del blocco 3, con (n/(n + 1))^b → 1'], ['a^x/x^b → +∞', 'confronto a due']]],
 ['fig', figScala(), 'Con a = 2 e b = 1. La scala sta sotto e va a +∞: la curva non ha scampo.'],
 ['h', '(1 + 1/x)^x → e'],
 ['p', 'Stessa idea, ma il limite è finito: servono <b>due</b> scale, una sopra e una sotto. Per x ∈ [n, n + 1[ base ed esponente si stimano separatamente.'],
 ['f', '(1 + ' + fr('1', 'n + 1') + ')^n ≤ (1 + ' + fr('1', 'x') + ')^x ≤ (1 + ' + fr('1', 'n') + ')^{n+1}', [['a sinistra', 'base più piccola, esponente più piccolo'], ['a destra', 'base più grande, esponente più grande'], ['le basi sono > 1', 'per questo un esponente più grande dà un numero più grande']]],
 ['p', 'La destra è (1 + 1/n)^n · (1 + 1/n) → e · 1. La sinistra è [(1 + 1/(n + 1))^{n+1}]^{n/(n+1)} → e¹. Carabinieri.'],
 ['h', '(1 + x)^{1/x} → e per x → 0'],
 ['p', 'Per x → 0⁺ poni y = 1/x → +∞ e ritrovi (1 + 1/y)^y → e. Per x → 0⁻ la prof lascia l’esercizio con y = −1/x. Eccolo:'],
 ['passi', 'Da sinistra', [['x = −1/y, y → +∞', 'il cambio suggerito'], ['(1 − 1/y)^{−y} = (y/(y − 1))^y', 'potenza negativa: rovescio la frazione'], ['= (1 + 1/(y − 1))^y', 'y = (y − 1) + 1'], ['= (1 + 1/(y − 1))^{y−1} · (1 + 1/(y − 1)) → e · 1', 'il primo è il limite di prima con y − 1']]],
 ['int', 'A lezione questo pezzo è «provare per esercizio»: lo svolgimento è mio.'],
 ['es', 'una potenza di x al quadrato (costruito)', 'Calcola il limite per x → +∞ di 1,5^x/x^{12}.', ['È a^x/x^b con a = 1,5 > 1 e b = 12 > 0.', 'Il risultato vale per ogni coppia, anche con b grande.'], '+∞. Per x = 20 la funzione vale meno di un milionesimo di milionesimo: il limite non si legge dai primi valori.'],
 ['err', 'Fare il «criterio del rapporto» con f(x + 1)/f(x). La lezione dice di no: i criteri sono dimostrati per le successioni. Si passa dalla scala, o dai limiti già noti.'],
 ['ricorda', ['Che cosa resta valido per le funzioni e che cosa no.', 'La scala per a^x/x^b, con le due stime.', 'Le due scale per (1 + 1/x)^x.', 'Il cambio y = 1/x per x → 0⁺.', 'Come si tratta x → 0⁻.']],
 ['prova', [['x^{100}/e^x per x → +∞?', '0: è il reciproco.'], ['x(2 + sen x) per x → +∞?', '+∞: è ≥ x.'], ['(1 + 1/x)^x per x → −∞?', 'e: con t = 1/x → 0⁻ è (1 + t)^{1/t}.']]]
] },

'l24-1': { domanda: 'Perché vicino a 0 il seno, l’esponenziale e il logaritmo si somigliano?', pezzi: [
 ['p', 'Prova con x = 0,01. sen x = 0,0099998. e^x − 1 = 0,01005. log(1 + x) = 0,00995. Tutti praticamente x. Ingrandendo il grafico vicino all’origine vedresti la stessa retta: y = x. I limiti notevoli dicono esattamente questo.'],
 ['fig', figTang(), 'Tre curve molto diverse, che nell’origine si appoggiano alla stessa retta.'],
 ['tab', ['per x → 0', 'limite'], [['(sen x)/x, &nbsp; (tg x)/x, &nbsp; (arcsen x)/x, &nbsp; (arctg x)/x', '1'], ['(1 − cos x)/<b>x²</b>', '1/2'], ['(e^x − 1)/x, &nbsp; log(1 + x)/x', '1'], ['(a^x − 1)/x, con a > 0', 'log a'], ['(1 + x)^{1/x}', 'e']]],
 ['p', 'log è il logaritmo in base e. I due <b>capostipiti</b> sono (sen x)/x e (1 + x)^{1/x}: tutti gli altri si ricavano da loro.'],
 ['passi', 'Il coseno', [['(1 − cos x)/x² · (1 + cos x)/(1 + cos x)', 'faccio comparire 1 − cos² x'], ['= (sen² x)/x² · 1/(1 + cos x)', '1 − cos² x = sen² x'], ['→ 1² · 1/2', 'ecco da dove viene 1/2']]],
 ['passi', 'Logaritmo ed esponenziale', [['log(1 + x)/x = log((1 + x)^{1/x}) → log e = 1', 'porto 1/x all’esponente; il log è continuo'], ['(e^x − 1)/x: pongo y = e^x − 1 → 0', 'quindi x = log(1 + y)'], ['= y/log(1 + y) → 1', 'reciproco del precedente'], ['(a^x − 1)/x = (e^{x·log a} − 1)/(x·log a) · log a → log a', 'a^x = e^{x·log a}, con a ≠ 1 (per a = 1 è 0 = log 1)']]],
 ['passi', 'Tangente e inverse', [['(tg x)/x = (sen x)/x · 1/cos x → 1', ''], ['(arctg x)/x: pongo y = arctg x', 'x = tg y'], ['= y/tg y → 1', 'arcsen: identico, con sen']]],
 ['h', 'La forma che userai: con il rettangolo'],
 ['f', fr('sen ▢', '▢') + ' → 1 &nbsp; se ▢ → 0', [['▢', 'qualunque espressione, purché sia la <b>stessa</b> sopra e sotto e vada a 0']]],
 ['es', 'far comparire il denominatore giusto (costruito)', 'Calcola il limite per x → 0 di sen(4x)/(e^{3x} − 1).', ['sen(4x)/(4x) → 1 e (3x)/(e^{3x} − 1) → 1.', 'Moltiplico e divido: sen(4x)/(4x) · 3x/(e^{3x} − 1) · 4x/(3x).', 'Resta 4/3.'], '4/3.'],
 ['err', 'Dimenticare il quadrato: 1 − cos(5x) va diviso per <b>(5x)²</b> = 25x², non per 5x². Quindi (1 − cos 5x)/x² → 25/2.'],
 ['err', 'Sostituire sen x con x dentro una somma. (sen x − x)/x³ non fa 0: se scrivi x − x cancelli proprio l’informazione che serviva. Con la tecnica dei limiti notevoli puoi sostituire nei <b>prodotti</b>.'],
 ['ricorda', ['La tabella, scritta a memoria.', 'I due capostipiti.', 'Dimostrazione del coseno.', 'Dimostrazione di log(1 + x)/x ed (e^x − 1)/x.', 'La versione con il rettangolo.']],
 ['prova', [['log(1 + 7x)/x?', '7.'], ['(tg 2x)/(sen 6x)?', '1/3.'], ['(2^x − 1)/(3^x − 1)?', 'log 2/log 3.']]]
] },

'l24-2': { domanda: 'In x·log x per x → 0⁺ chi vince, lo 0 o il −∞?', pezzi: [
 ['p', 'Con x = 0,001: log x ≈ −6,9, il prodotto è −0,0069. Con un milionesimo: log ≈ −13,8, il prodotto è −0,0000138. Il logaritmo va a −∞ con una calma esasperante, e x lo schiaccia. <b>Vince lo 0.</b>'],
 ['f', 'x · log x → 0 &nbsp; per x → 0⁺<br>x^b · log x → 0 &nbsp; per ogni b > 0', [['x → 0⁺', 'solo da destra: a sinistra log x non esiste'], ['forma', '0 · (−∞), indeterminata: serve una dimostrazione'], ['da che lato', '0⁻: per 0 < x < 1 il logaritmo è negativo']]],
 ['fig', figXlog(), 'Scende fino a −1/e e poi risale verso l’origine. Il minimo lo calcolerai con le derivate.'],
 ['p', 'La prof lo chiama «il limite dimenticato»: non sta nelle tabelle classiche e serve in continuazione.'],
 ['passi', 'Dimostrazione', [['y = log x, x = e^y', 'per x → 0⁺, y → −∞'], ['x·log x = e^y · y', 'niente più x'], ['z = −y → +∞', 'preferisco andare a +∞'], ['= −z · e^{−z} = −z/e^z', ''], ['e^z/z → +∞, quindi −z/e^z → 0', 'è a^x/x^b della lezione 23 con a = e, b = 1']]],
 ['p', 'È la solita gara fra esponenziale e potenza, travestita. Il logaritmo che perde a 0 è l’esponenziale che vince a +∞.'],
 ['h', 'Con un esponente qualunque'],
 ['passi', 'x^b · log x', [['log x = (1/b) · log(x^b)', 'l’esponente esce dal log'], ['x^b·log x = (1/b) · x^b·log(x^b)', ''], ['y = x^b → 0⁺', 'perché b > 0'], ['= (1/b) · y·log y → 0', 'limite precedente']]],
 ['p', 'Vale anche con b minuscolo: √x · log x → 0, e perfino x^{0,001}·log x → 0.'],
 ['h', 'A che cosa serve'],
 ['ul', ['x^x = e^{x·log x} → e⁰ = 1 per x → 0⁺.', 'Capire i grafici con log vicino a 0.', 'Più avanti, integrali impropri e sviluppi.']],
 ['es', 'un logaritmo al quadrato (costruito)', 'Calcola il limite per x → 0⁺ di x·log² x.', ['Lo spezzo in due copie: x·log² x = (√x·log x)².', '√x·log x → 0 (b = 1/2).', 'Il quadrato è continuo: 0² = 0.'], '0. Lo stesso trucco funziona con ogni potenza del logaritmo.'],
 ['err', 'Usarlo quando la potenza sta al denominatore. (log x)/x per x → 0⁺ non è indeterminata: è −∞ · (+∞) = −∞. Prima guarda la forma.'],
 ['err', 'Confondere con x → +∞. Lì x·log x → +∞ senza discussioni. Il limite 0 vale solo vicino a 0.'],
 ['ricorda', ['I due enunciati e la condizione b > 0.', 'Perché solo da destra.', 'Il doppio cambio di variabile.', 'Come si riconduce x^b·log x a x·log x.', 'Il trucco per log² x.']],
 ['prova', [['x³·log(x²) per x → 0⁺?', '2·x³·log x → 0.'], ['sen x · log x per x → 0⁺?', '(sen x)/x · x·log x → 1 · 0 = 0.'], ['x·log x + 1/log x per x → 0⁺?', '0 + 0 = 0: 1/(−∞) → 0.']]]
] },

'l24-3': { domanda: 'In x + x³ chi comanda?', pezzi: [
 ['p', 'Domanda incompleta: <b>dove</b>? Per x → +∞ comanda x³. Per x → 0 comanda x: con x = 0,1 hai 0,1 contro 0,001. Vicino a 0 le potenze alte sono minuscole. La gerarchia si rovescia.'],
 ['tab', ['', 'per x → +∞', 'per x → 0'], [['in una somma di potenze comanda', 'l’esponente più <b>alto</b>', 'l’esponente più <b>basso</b>'], ['(x + x³)/(2x + 5x³)', '1/5', '1/2'], ['(sen x)/x', '0, con i carabinieri', '1, limite notevole'], ['x·sen(1/x)', '1, con y = 1/x', '0, con i carabinieri']]],
 ['fig', figSinc(), 'La stessa formula, due limiti. L’avvertimento in maiuscolo della prof: non confondere i limiti notevoli in 0 con i limiti all’infinito.'],
 ['h', 'Raccogliere vicino a 0'],
 ['p', 'La ricetta è quella del blocco 3, con il nuovo criterio su chi comanda. Ogni pezzo va misurato: sen(x⁵) vale come x⁵, 1 − cos x come x²/2, e^x − 1 come x.'],
 ['f', fr('sen(x⁵) + x⁶', 'x⁵ + x^{20}·cos x') + ' = ' + fr('sen(x⁵)/x⁵ + x', '1 + x^{15}·cos x') + ' → ' + fr('1 + 0', '1 + 0') + ' = 1', [['x⁵', 'l’esponente più basso, raccolto e semplificato'], ['sen(x⁵)/x⁵', 'limite notevole con ▢ = x⁵']]],
 ['p', 'Se manca un −1 lo aggiungi e lo togli. In 3^x − cos x scrivi (3^x − 1) + (1 − cos x): il primo vale x·log 3, il secondo x²/2. Quindi (3^x − cos x)/(x + x²) → log 3.'],
 ['h', 'Razionalizzare'],
 ['p', '√A − √B con A e B grandi è +∞ − ∞. Se i termini principali sono <b>uguali</b>, raccogliere dà ∞ · 0 e non risolve. Si moltiplica e si divide per la somma.'],
 ['f', '√A − √B = ' + fr('A − B', '√A + √B'), [['sopra', 'i termini principali si cancellano davvero'], ['sotto', 'una somma: niente più differenze']]],
 ['passi', '√(x² + x) − √(x² + 1), per x → +∞', [['= (x − 1)/(√(x² + x) + √(x² + 1))', 'x² si cancella'], ['= x(1 − 1/x)/(x(√(1 + 1/x) + √(1 + 1/x²)))', 'per x > 0, √(x²) = x'], ['→ 1/2', '']]],
 ['es', 'verso −∞ attenzione al segno (costruito)', 'Calcola il limite per x → −∞ di √(x² + 6x) + x.', ['Razionalizzo: 6x/(√(x² + 6x) − x).', 'Per x < 0 √(x²) = −x: il denominatore è −x(√(1 + 6/x) + 1).', '6x/(−x · (…)) → −6/2.'], '−3. Con √(x²) = x avresti trovato uno 0 al denominatore: segnale di errore.'],
 ['err', 'Razionalizzare sempre. √(9x² + 1) − x non ne ha bisogno: i termini principali sono 3x e x, non si cancellano. Raccogli x e viene +∞ · 2.'],
 ['ricorda', ['Chi comanda in 0 e chi a +∞.', 'I quattro limiti di (sen x)/x e x·sen(1/x).', 'Il trucco di aggiungere e togliere 1.', 'Quando si razionalizza e quando no.', '√(x²) = |x|.']],
 ['prova', [['(1 − cos x)/x per x → 0?', '0: è (1 − cos x)/x² · x.'], ['(x² + sen x)/(3x) per x → 0?', '1/3.'], ['√(x + 9) − √x per x → +∞?', '0: 9/(√(x + 9) + √x).']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
