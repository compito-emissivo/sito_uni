/* Teoria del Blocco 2 di Analisi, seconda parte · lezioni 13-15 della prof.ssa Ghisi (esercizi su simmetrie, immagini, numero di soluzioni, funzioni trigonometriche inverse).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b2_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, D = g.AnDis, PI = Math.PI;
function figM() { return D.piano({ w: 330, h: 150, alt: 'Grafico di seno di modulo di x: vicino a zero c’è una forma a M che non si ripete.', x: [-9.5, 9.5], y: [-1.6, 2], nx: '', ny: '', tx: [[-PI, ''], [PI, '']], curve: [{ f: function (x) { return Math.sin(Math.abs(x)); }, c: C.p }, { f: function (x) { return Math.sin(Math.abs(x)); }, da: -PI, a: PI, c: C.s, w: 4 }], testi: [[0.5, 1.45, 'solo qui', { c: C.s, b: 1 }], [-2.9, -0.55, '−π', { g: 13 }], [2.1, -0.55, 'π', { g: 13 }]] }); }
function figImm() {
 var f = function (x) { return x * x - 2 * x; };
 return D.piano({ w: 330, h: 240, alt: 'Parabola x al quadrato meno 2x: l’intervallo aperto da 0 a 3 ha per immagine da meno 1 compreso a 3 escluso.', x: [-1.6, 4], y: [-1.8, 4.2], tx: [[1, '1', 1], [2, '2'], [3, '3']], ty: [[3, '3'], [-1, '−1']], curve: [{ f: f, c: C.mu, tr: 1, w: 1.5 }, { f: f, da: 0, a: 3, c: C.p, w: 3.5 }], seg: [[0, 0, 3, 0, C.ok, 0, 5], [0, -1, 0, 3, C.s, 0, 5], [3, 0, 3, 3, C.mu, 1], [0, 3, 3, 3, C.mu, 1], [0, -1, 1, -1, C.mu, 1]], punti: [[3, 3, C.p, 1], [1, -1, C.p], [0, 3, C.s, 1], [0, -1, C.s], [3, 0, C.ok, 1]], testi: [[1.35, 0.3, 'I', { c: C.ok, b: 1 }], [0.15, 1.6, 'f(I)', { c: C.s, b: 1 }]] });
}
function figContro() {
 var f = function (x) { return x * x - 2 * x; }, r = Math.sqrt(2);
 return D.piano({ w: 330, h: 200, alt: 'Retta y uguale 1 e parabola: la parte sotto la retta sta fra 1 meno radice di 2 e 1 più radice di 2.', x: [-1.6, 4], y: [-1.6, 3], tx: [[1 - r, '1 − √2'], [1 + r, '1 + √2']], ty: [[1, '1', 1]], curve: [{ f: f, c: C.mu }, { f: f, da: 1 - r, a: 1 + r, c: C.p, w: 3.5 }, { f: function () { return 1; }, c: C.s, tr: 1, w: 2 }], seg: [[1 - r, 0, 1 + r, 0, C.ok, 0, 5], [1 - r, 0, 1 - r, 1, C.mu, 1], [1 + r, 0, 1 + r, 1, C.mu, 1]], punti: [[1 - r, 0, C.ok, 1], [1 + r, 0, C.ok, 1]], testi: [[1, 0.25, 'A', { c: C.ok, b: 1 }]] });
}
function figMod4() {
 var f = function (x) { return Math.abs(x * x - 4); };
 return D.piano({ w: 330, h: 220, alt: 'Modulo di x al quadrato meno 4: una W con minimi in meno 2 e 2 e gobba alta 4. Evidenziata la parte con x maggiore o uguale a 2.', x: [-3.6, 3.6], y: [-1.2, 7], tx: [[-2, '−2'], [2, '2']], ty: [[4, '4', 1]], curve: [{ f: f, c: C.mu }, { f: f, da: 0, a: 2, c: C.s, w: 3.5 }, { f: f, da: 2, c: C.ok, w: 3.5 }, { f: function () { return 2; }, c: C.d, tr: 1, w: 1.5 }], punti: [[Math.sqrt(2), 2, C.d], [Math.sqrt(6), 2, C.d], [2, 0, C.ok]], testi: [[-3.5, 2.25, 'y = 2', { c: C.d }]] });
}
function figLambda() { return D.piano({ w: 330, h: 210, alt: 'Grafico di x meno il modulo di x più 4: sale fino a meno 4 e poi resta piatto. Tre rette orizzontali danno zero, infinite e una soluzione.', x: [-8, 4.5], y: [-10.5, 2.5], tx: [[-4, '−4', 1]], ny: '', curve: [{ f: function (x) { return x - Math.abs(x + 4); }, c: C.p, w: 3 }, { f: function () { return -1.5; }, c: C.d, tr: 1, w: 1.5 }, { f: function () { return -7; }, c: C.ok, tr: 1, w: 1.5 }], punti: [[-5.5, -7, C.ok], [-4, -4, C.s]], testi: [[0.3, -1.1, 'λ > −4: nessuna', { c: C.d }], [0.3, -3.5, 'λ = −4: infinite', { c: C.s }], [0.3, -6.6, 'λ < −4: una', { c: C.ok }]] }); }
function figTan2() { return D.piano({ w: 330, h: 180, alt: 'Tangente al quadrato fra pi mezzi e tre pi mezzi: una valle con il fondo in pi.', x: [-0.6, 5.4], y: [-1, 5], tx: [[PI / 2, 'π/2'], [PI, 'π'], [3 * PI / 2, '3π/2']], ny: '', seg: [[PI / 2, 0, PI / 2, 5, C.mu, 1], [3 * PI / 2, 0, 3 * PI / 2, 5, C.mu, 1]], curve: [{ f: function (x) { return Math.pow(Math.tan(x), 2); }, da: 0, a: PI / 2 - 0.01, c: C.mu }, { f: function (x) { return Math.pow(Math.tan(x), 2); }, da: PI / 2 + 0.01, a: 3 * PI / 2 - 0.01, c: C.p, w: 3 }, { f: function () { return 2.5; }, c: C.s, tr: 1, w: 1.5 }], punti: [[PI - Math.atan(Math.sqrt(2.5)), 2.5, C.s], [PI + Math.atan(Math.sqrt(2.5)), 2.5, C.s], [PI, 0, C.ok]] }); }
function figGiro() {
 var cx = 165, cy = 100, r = 78, P = function (a, k) { return [cx + (k || r) * Math.cos(a), cy - (k || r) * Math.sin(a)]; }, a = 4 * PI / 7, b = 3 * PI / 7, p = P(a), q = P(b), h = '', i, A = [];
 for (i = 0; i <= 40; i++) { var z = P(-PI / 2 + PI * i / 40); A.push(z[0].toFixed(1) + ',' + z[1].toFixed(1)); }
 h += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + C.mu + '" stroke-width="1.5"/><polyline points="' + A.join(' ') + '" fill="none" stroke="' + C.ok + '" stroke-width="5"/>' + L(cx - 100, cy, cx + 100, cy, C.mu) + L(cx, 8, cx, 192, C.mu);
 h += L(p[0], p[1], q[0], q[1], C.s, 1) + L(cx, cy, p[0], p[1], C.p, 0, 2.5) + L(cx, cy, q[0], q[1], C.ok, 0, 2.5) + D.cerchio(p[0], p[1], C.p) + D.cerchio(q[0], q[1], C.ok);
 return T.svg(330, 200, 'Circonferenza: 4 pi settimi e 3 pi settimi sono alla stessa altezza, quindi hanno lo stesso seno.', h + s(p[0] - 10, p[1] - 4, '4π/7', { a: 'end', c: C.p, b: 1 }) + s(q[0] + 10, q[1] - 4, '3π/7', { c: C.ok, b: 1 }) + s(252, 60, 'arcsen', { c: C.ok, b: 1 }) + s(252, 78, 'arriva qui', { c: C.ok }) + s(12, 60, 'stesso', { c: C.s }) + s(12, 78, 'seno', { c: C.s }));
}
function figTri() { return T.svg(330, 170, 'Triangolo rettangolo con ipotenusa 1, cateto opposto ad alfa lungo x e cateto adiacente radice di 1 meno x al quadrato.', '<polygon points="60,130 240,130 240,30" fill="' + C.p + '" fill-opacity=".12" stroke="' + C.p + '" stroke-width="2.5"/>' + L(228, 130, 228, 118, C.mu) + L(228, 118, 240, 118, C.mu) + s(98, 124, 'α', { c: C.s, b: 1, g: 16 }) + s(210, 60, 'β', { c: C.ok, b: 1, g: 16 }) + s(250, 86, 'x', { b: 1, g: 16 }) + s(142, 70, '1', { b: 1, g: 16 }) + s(150, 154, '√(1 − x²)', { a: 'middle', b: 1 })); }

SITO.teoria('analisi', 'b2', {
'l13': { filo: 'Lezione di esercizi. Il filo è uno: un’impressione presa dal grafico è ottima per <b>capire</b>, ma per <b>dimostrare</b> serve la definizione oppure un controesempio con un numero. Poi immagini e controimmagini di intervalli, che riportano a sup e inf.' },
'l14': { filo: 'Quante soluzioni ha f(x) = λ? Dipende da λ, e dipende da <b>dove</b> le cerchi. È la stessa domanda di «iniettiva o surgettiva?», ma al posto di sì o no la risposta è un numero. È uno degli esercizi classici d’esame.' },
'l15': { filo: 'Tutti gli esercizi su arcsen, arccos e arctg hanno lo stesso errore in agguato: un risultato che non sta nell’intervallo giusto. La lezione 15 lo smonta caso per caso, e ricava le uguaglianze che userai con derivate e integrali.' },

'l13-1': { domanda: 'sen|x| si ripete per sempre: è periodica?', pezzi: [
 ['p', 'A destra di 0 è un seno normale, che si ripete. A sinistra è lo stesso seno specchiato, che si ripete. Eppure la risposta è <b>no</b>.'],
 ['fig', figM(), 'Vicino a 0 due gobbe positive stanno una accanto all’altra: una «M». Da nessun’altra parte succede: quindi il disegno non è la copia di un pezzo solo.'],
 ['h', 'Dimostrare che non è pari né dispari'],
 ['p', 'Prendi h(x) = |x − 4|. La tentazione: h(−x) = |−x − 4| = |x + 4|, «è diverso, quindi non è pari». Non basta. Due scritte diverse possono essere la stessa funzione: |−x| e |x|, per esempio. Serve <b>un numero</b>.'],
 ['f', 'h(1) = 3, &nbsp; h(−1) = 5', [['5 ≠ 3', 'quindi non è pari'], ['5 ≠ −3', 'quindi non è dispari']]],
 ['p', 'Invece |x| − 4 è pari, e lì servono le lettere: |−x| − 4 = |x| − 4 per ogni x. Attento a quale delle due hai davanti: il modulo dentro o fuori cambia tutto.'],
 ['h', 'Dimostrare che non è periodica'],
 ['p', 'Due strade per f(x) = x² − 2x = (x − 1)² − 1.'],
 ['ul', ['<b>Con il grafico.</b> È una parabola con il vertice in (1, −1): c’è un solo punto più basso. In una funzione periodica quel punto si ripeterebbe.', '<b>Con la definizione.</b> Supponi che T ≠ 0 vada bene e guarda che cosa dovrebbe valere.']],
 ['passi', 'La strada della definizione', [['(x + T)² − 2(x + T) = x² − 2x', 'deve valere per ogni x'], ['2xT + T² − 2T = 0', 'ho tolto x² e −2x dai due lati'], ['T = 2 − 2x', 'ho diviso per T ≠ 0'], ['assurdo', 'T cambierebbe con x, ma deve essere un numero fisso']]],
 ['p', 'La prof lo dice chiaro: la seconda è precisa, ma spesso i conti non vengono. Con sen(x²), per esempio, conviene il grafico: gli zeri positivi sono √π, √(2π), √(3π), … e sono sempre più vicini fra loro. In una periodica le distanze si ripeterebbero.'],
 ['h', 'Funzioni composte: guarda quella interna'],
 ['tab', ['f interna', 'g(f(x))', 'perché'], [['periodica', 'periodica', 'g(f(x + T)) = g(f(x))'], ['pari', 'pari', 'g(f(−x)) = g(f(x))'], ['dispari', '<b>dipende da g</b>', 'g(f(−x)) = g(−f(x)), e qui ci si ferma']]],
 ['p', 'Con l’interna dispari: se g è pari la composta è pari, se g è dispari è dispari, altrimenti può non essere niente. e^{x³}: in 1 vale e, in −1 vale 1/e. Né uguali né opposti.'],
 ['p', 'Se è periodica solo <b>l’esterna</b>, non puoi concludere: sen(x²) e sen|x| non sono periodiche. Con un’interna del tipo ax invece funziona: sen(3x) si ripete quando 3x avanza di 2π, cioè ogni 2π/3.'],
 ['es', 'il periodo più piccolo (costruito)', 'Trova il più piccolo periodo positivo di |sen(4x)|.', ['sen(4x) ha periodo 2π/4 = π/2.', 'Dopo metà periodo cambia solo segno: sen(4(x + π/4)) = sen(4x + π) = −sen(4x).', 'Il modulo cancella il segno.'], 'π/4. Come per |sen x|, che ha periodo π e non 2π.'],
 ['err', 'Dire «periodo 2π» per |sen x| e fermarsi. 2π è <b>un</b> periodo, ma se la domanda chiede il più piccolo la risposta è π.'],
 ['ricorda', ['Perché un numero basta per il no e non per il sì.', 'Le due strade per escludere la periodicità.', 'La tabella delle composte.', 'Perché sen|x| non è periodica.', 'Che cosa fa il modulo al periodo del seno.']],
 ['prova', [['arctg(sen x) è periodica?', 'Sì, periodo 2π: l’interna è periodica.'], ['cos(x³) è pari, dispari o niente?', 'Pari: interna dispari ed esterna pari.'], ['x² + x è pari? Mostralo nel modo giusto.', 'No: in 1 vale 2, in −1 vale 0. Per lo stesso motivo non è dispari.']]]
] },

'l13-2': { domanda: 'Se f vale 0 in 0 e 3 in 3, l’immagine di [0, 3] è [0, 3]?', pezzi: [
 ['p', 'Con f(x) = x² − 2x è proprio così agli estremi. Ma in mezzo, in x = 1, la funzione vale −1. L’immagine è [−1, 3]. Gli estremi dell’intervallo ti dicono da dove parti e dove arrivi, non dove sei passato.'],
 ['h', 'Immagine di un insieme'],
 ['f', 'f(I) = {f(x) : x ∈ I}', [['parti da', 'un insieme sull’asse x'], ['arrivi a', 'un insieme sull’asse y: tutte le altezze toccate']]],
 ['fig', figImm(), 'I = ]0, 3[ sull’asse x, la sua immagine [−1, 3[ sull’asse y. L’altezza 3 si prenderebbe solo in x = 3, che è escluso. L’altezza −1 si prende in x = 1, che c’è.'],
 ['p', 'La ricetta: disegna il pezzo di grafico sopra I, guarda i valori agli estremi <b>e</b> nei punti in cui la funzione gira. Il più basso e il più alto ti danno l’intervallo. Se f è strettamente monotona su I non gira mai, e solo allora bastano gli estremi: x³ manda [0, 2] in [0, 8].'],
 ['p', 'Un’onestà dovuta: che le altezze intermedie si prendano <b>tutte</b>, senza buchi, lo vedi dal disegno. La dimostrazione è il teorema dei valori intermedi, più avanti nel corso.'],
 ['h', 'Controimmagine di un insieme'],
 ['f', 'f⁻¹(E) = {x : f(x) ∈ E}', [['parti da', 'un insieme sull’asse y'], ['arrivi a', 'un insieme sull’asse x: chi ci finisce dentro'], ['in pratica', 'si risolve una disequazione']]],
 ['p', 'Con x² − 2x e E = ]−∞, 0]: risolvo x² − 2x ≤ 0 e trovo [0, 2]. Con x³ ed E = [−1, 1]: −1 ≤ x³ ≤ 1 dà [−1, 1].'],
 ['h', 'Dove rientrano sup e inf'],
 ['p', 'Un insieme come A = {x : x² − 2x < 1} è una controimmagine. Lo trovi, e poi rispondi come nel blocco 1.'],
 ['fig', figContro(), 'Tengo la parte di parabola sotto la retta y = 1 e la proietto sull’asse x. Gli estremi sono esclusi perché la disuguaglianza è stretta.'],
 ['p', 'Le radici di x² − 2x − 1 = 0 sono 1 ± √2, quindi A = ]1 − √2, 1 + √2[. Allora inf A = 1 − √2 e sup A = 1 + √2; minimo e massimo non esistono.'],
 ['p', 'Confronta con B = {x² − 2x : x ∈ ]0, 3[}. Qui i due punti hanno i ruoli scambiati: B è un’<b>immagine</b>, cioè [−1, 3[. Quindi min B = −1, sup B = 3 e il massimo non esiste.'],
 ['tab', ['scrittura', 'che cos’è', 'che cosa fai'], [['{x : f(x) &lt; 1}', 'controimmagine', 'risolvi la disequazione'], ['{f(x) : x ∈ I}', 'immagine', 'guardi le altezze']]],
 ['es', 'un’immagine con il vertice dentro (costruito)', 'Trova l’immagine di ]−1, 3] con f(x) = 4x − x², e i suoi estremi.', ['Parabola rivolta in basso, vertice in x = 2 con f(2) = 4.', 'Agli estremi: f(−1) = −5 (escluso), f(3) = 3.', 'Il valore più alto è 4, preso in 2. Il più basso sarebbe −5, ma −1 non c’è.'], ']−5, 4]: massimo 4, estremo inferiore −5, minimo che non esiste.'],
 ['err', 'Calcolare f agli estremi e scrivere l’intervallo fra i due numeri. In questo esempio daresti ]−5, 3] e perderesti tutto il pezzo fino a 4.'],
 ['ricorda', ['Immagine: da x a y. Controimmagine: da y a x.', 'Quando bastano gli estremi.', 'Come si decide se un estremo dell’immagine è compreso.', 'La differenza fra {x : f(x) …} e {f(x) : x …}.', 'Che cosa si risolve per una controimmagine.']],
 ['prova', [['Immagine di [−2, 1] con x²?', '[0, 4]: il minimo è in 0, che sta dentro.'], ['Controimmagine di [0, 1] con |x|?', '[−1, 1].'], ['Controimmagine di ]−4, −2] con x²?', '∅: nessun quadrato è negativo.']]]
] },

'l14-1': { domanda: 'Come rendi invertibile |x² − 4|?', pezzi: [
 ['p', 'La stessa formula può essere iniettiva o no, surgettiva o no. Dipende da <b>dove parte</b> e da <b>dove arriva</b>. In questa pagina giochi con questi due comandi.'],
 ['h', 'Riscaldamento: n²'],
 ['tab', ['f(n) = n² da', 'iniettiva', 'surgettiva', 'perché'], [['ℕ a ℕ', 'sì', 'no', 'quadrati diversi; 2 non è un quadrato'], ['ℤ a ℕ', 'no', 'no', 'f(−1) = f(1); 2 non è un quadrato'], ['[0, +∞[ a [0, +∞[', 'sì', 'sì', 'qui la radice esiste sempre']]],
 ['p', 'Due regole che spiegano tutto. Allargando il <b>dominio</b> puoi perdere l’iniettività, perché aggiungi concorrenti. Stringendo il <b>codominio</b> puoi guadagnare la surgettività, perché togli bersagli mancati.'],
 ['h', 'Il disegno di |x² − 4|'],
 ['p', 'Parti da x² − 4, parabola abbassata di 4. Fra −2 e 2 sta sotto l’asse x: il modulo ribalta quel pezzo. Viene una «W» con i due fondi in ±2 e la gobba alta 4 in x = 0.'],
 ['fig', figMod4(), 'Giallo: da 0 a 2 scende. Verde: da 2 in poi sale. La retta y = 2 li taglia tutti e due.'],
 ['tab', ['f da … a …', 'iniettiva', 'surgettiva'], [['ℝ a ℝ', 'no: f(−2) = f(2) = 0', 'no: −4 non è mai raggiunto'], ['[0, +∞[ a ℝ', 'no: f(0) = f(√8) = 4', 'no: −4 non è mai raggiunto'], ['[0, +∞[ a [0, +∞[', 'no, come sopra', '<b>sì</b>'], ['[2, +∞[ a [0, +∞[', '<b>sì</b>', '<b>sì</b>']]],
 ['p', 'Nella seconda riga c’è il dettaglio che la prof sottolinea: l’esempio f(−2) = f(2) <b>non vale più</b>, perché −2 è uscito dal dominio. Bisogna trovarne un altro: x² − 4 = 4 dà x = √8.'],
 ['p', 'L’ultima riga, che completa il gioco, è la risposta alla domanda: da 2 in poi il grafico sale sempre e copre tutte le altezze da 0 in su. Lì |x² − 4| = x² − 4, e l’inversa è √(y + 4).'],
 ['es', 'trovare il dominio giusto (costruito)', 'f(x) = x² − 6x + 5. Trova il più piccolo a per cui f è iniettiva su [a, +∞[, e il codominio che la rende invertibile.', ['x² − 6x + 5 = (x − 3)² − 4: vertice in (3, −4).', 'Da 3 in poi sale sempre: iniettiva. Partendo prima, i punti 3 − t e 3 + t danno lo stesso valore.', 'Su [3, +∞[ i valori vanno da −4 in su.'], 'a = 3, codominio [−4, +∞[. L’inversa è 3 + √(y + 4).'],
 ['p', 'Perché + e non − davanti alla radice? Risolvendo (x − 3)² = y + 4 trovi x = 3 ± √(y + 4). Il dominio vuole x ≥ 3: sceglie lui il segno.'],
 ['err', 'Usare un controesempio che sta fuori dal dominio. Prima di scrivere f(a) = f(b), controlla che a e b siano ammessi tutti e due.'],
 ['idea', 'Per l’iniettività guarda dove il grafico <b>gira</b>: i punti di svolta sono i confini fra i pezzi invertibili.'],
 ['ricorda', ['Che cosa può cambiare allargando il dominio.', 'Che cosa può cambiare stringendo il codominio.', 'Come si disegna un modulo.', 'Quattro versioni di |x² − 4| e le loro proprietà.', 'Chi decide il segno della radice nell’inversa.']],
 ['prova', [['|x − 3| da [3, +∞[ a [0, +∞[ è invertibile?', 'Sì: lì vale x − 3. L’inversa è y + 3.'], ['f(n) = n + 1 da ℕ a ℕ (con 0 in ℕ)?', 'Iniettiva, non surgettiva: 0 non è raggiunto.'], ['Una funzione iniettiva da ℝ resta iniettiva su [0, 1]?', 'Sì: togliendo punti dal dominio non nascono coppie nuove.']]]
] },

'l14-2': { domanda: 'Quante soluzioni ha x − |x + 4| = λ?', pezzi: [
 ['p', 'Non è una domanda sola: è una per ogni λ. Il trucco è non risolvere niente. Disegni f <b>una volta</b>, poi fai scorrere una retta orizzontale all’altezza λ e conti gli incontri.'],
 ['f', 'soluzioni di f(x) = λ &nbsp; = &nbsp; incontri fra il grafico e y = λ', [['x', 'l’incognita'], ['λ', 'un numero fissato: per ogni valore rifai il conto']]],
 ['h', 'Con un modulo: spezza'],
 ['passi', 'f(x) = x − |x + 4|', [['x ≥ −4: &nbsp; x − (x + 4) = −4', 'il modulo non fa niente e le x si cancellano: tratto piatto'], ['x < −4: &nbsp; x − (−x − 4) = 2x + 4', 'il modulo cambia segno: retta che sale'], ['in x = −4 i due pezzi valgono −4', 'controllo: si attaccano']]],
 ['fig', figLambda(), 'Tre altezze, tre risposte.'],
 ['tab', ['λ', 'soluzioni', 'quali'], [['λ > −4', '0', ''], ['λ = −4', 'infinite', 'tutto [−4, +∞['], ['λ < −4', '1', 'x = (λ − 4)/2']]],
 ['p', 'Leggi anche il resto: f non è surgettiva da ℝ a ℝ (c’è un λ con 0 soluzioni) e non è iniettiva (ce n’è uno con più di una).'],
 ['h', 'Conta anche dove cerchi'],
 ['p', 'La prof prende tg²x e cambia solo il dominio.'],
 ['tab', ['x in', 'λ < 0', 'λ = 0', 'λ > 0'], [['[0, π/2[', '0', '1', '1'], [']π/2, 3π/2[', '0', '1', '2'], ['x ≥ 0 dove è definita', '0', 'infinite', 'infinite']]],
 ['fig', figTan2(), 'Fra π/2 e 3π/2 c’è una valle: sopra il fondo ogni retta la taglia due volte. A sinistra, su [0, π/2[, c’è solo mezza valle.'],
 ['p', 'Lo stesso vale per sen⁴x su ℝ: infinite soluzioni se 0 ≤ λ ≤ 1, nessuna altrimenti. L’esponente pari ha tolto i valori negativi.'],
 ['h', 'Funzioni pari: le soluzioni vanno a coppie'],
 ['p', 'Se f è pari e x₀ è soluzione, anche −x₀ lo è. Quindi si contano a due a due, con una sola eccezione: x₀ = 0, che è opposto di se stesso.'],
 ['f', 'numero finito e dispari di soluzioni ⇒ λ = f(0)', [['perché', 'le coppie danno un numero pari; per essere dispari ci deve essere 0'], ['al contrario', 'se λ = f(0) le soluzioni sono in numero dispari <b>oppure infinite</b>']]],
 ['es', 'tutti i casi (costruito)', 'Quante soluzioni ha |x² − 1| = λ al variare di λ?', ['Grafico a W: fondi in ±1, gobba alta 1 in x = 0.', 'Sotto 0 niente; a 0 i due fondi; fra 0 e 1 la retta taglia quattro volte.', 'A 1 tocca la gobba e taglia i due rami: 3. Sopra solo i rami: 2.'], 'λ < 0: 0. λ = 0: 2. 0 < λ < 1: 4. λ = 1: 3. λ > 1: 2. Le tre soluzioni capitano proprio per λ = f(0) = 1.'],
 ['err', 'Saltare i valori di confine. I casi interessanti sono λ = 0 e λ = 1, dove il numero cambia. Trattali sempre da soli, mai dentro un ≤.'],
 ['idea', 'Ordine di lavoro: grafico, altezze speciali (minimi, massimi, tratti piatti, asintoti), poi un caso per ogni altezza speciale e uno per ogni fascia in mezzo.'],
 ['ricorda', ['Soluzioni come intersezioni.', 'Come si tratta un modulo.', 'Che cosa cambia con il dominio.', 'Perché con f pari le soluzioni vanno a coppie.', 'I valori di confine si trattano a parte.']],
 ['prova', [['Quante soluzioni ha |x| − 4 = λ?', 'λ < −4: 0. λ = −4: 1. λ > −4: 2.'], ['cos x = 1/2 in [0, 2π]?', '2: π/3 e 5π/3.'], ['f: ℝ → ℝ è invertibile. Quante soluzioni ha f(x) = λ?', 'Una per ogni λ.']]]
] },

'l15-1': { domanda: 'Come si calcola arcsen(sen(18π/7)) senza calcolatrice?', pezzi: [
 ['p', 'Non è 18π/7: quel numero è più di 8, mentre l’arcoseno arriva al massimo a π/2, circa 1,57. Cerchi un <b>altro</b> angolo, con lo stesso seno, che stia nell’intervallo giusto.'],
 ['h', 'Due passi'],
 ['passi', 'La ricetta per arcsen(sen α)', [['tolgo giri interi: α − 2kπ', 'il seno ha periodo 2π, quindi non cambia'], ['se non sono in [−π/2, π/2], uso π − α', 'sen(π − α) = sen α: stessa altezza sulla circonferenza'], ['controllo che il risultato stia in [−π/2, π/2]', 'se non ci sta, non è la risposta']]],
 ['fig', figGiro(), '18π/7 = 2π + 4π/7. 4π/7 è appena oltre π/2: il suo specchio alla stessa altezza è 3π/7.'],
 ['p', 'Tre casi della lezione:'],
 ['tab', ['α', 'tolti i giri', 'secondo passo', 'arcsen(sen α)'], [['16π/7', '2π/7', 'non serve', '2π/7'], ['18π/7', '4π/7', 'π − 4π/7', '3π/7'], ['22π/7', '8π/7', 'π − 8π/7', '−π/7']]],
 ['p', 'Nell’ultimo l’angolo è nel terzo quadrante, dove il seno è negativo: il risultato deve essere negativo, e lo è. Il segno del seno è un controllo gratis.'],
 ['h', 'Le ricette per le altre due'],
 ['tab', ['', 'intervallo', 'giri', 'specchio'], [['arcsen(sen α)', '[−π/2, π/2]', '2π', 'π − α'], ['arccos(cos α)', '[0, π]', '2π', '−α, cioè 2π − α'], ['arctg(tg α)', ']−π/2, π/2[', '<b>π</b>', 'non serve']]],
 ['h', 'Funzioni mescolate'],
 ['p', 'arcsen(cos α) si fa trasformando il coseno in seno. La formula è una sola, e vale nei due versi:'],
 ['f', 'cos α = sen(π/2 − α), &nbsp;&nbsp; sen α = cos(π/2 − α)', [['π/2 − α', 'angolo complementare: seno e coseno si scambiano']]],
 ['p', 'Quindi arcsen(cos(π/5)) = π/2 − π/5 = 3π/10, che sta nell’intervallo. Per arccos(sen(7π/3)): prima tolgo il giro, sen(7π/3) = sen(π/3); poi sen(π/3) = cos(π/2 − π/3) = cos(π/6). Risultato π/6.'],
 ['p', 'E se applichi subito la formula? π/2 − 7π/3 = −11π/6: il coseno è giusto, ma −11π/6 non sta in [0, π]. Devi ancora sistemarlo: più 2π fa π/6. La prof chiude così: conta che <b>alla fine</b> il risultato sia nell’intervallo, non l’ordine delle operazioni.'],
 ['es', 'due modi, stesso numero (costruito)', 'Calcola arccos(cos(17π/6)) e arcsen(cos(17π/6)).', ['17π/6 − 2π = 5π/6, che sta in [0, π]: il primo è 5π/6.', 'cos(5π/6) = sen(π/2 − 5π/6) = sen(−π/3).', '−π/3 sta in [−π/2, π/2]: il secondo è −π/3.'], '5π/6 e −π/3. La somma è π/2: non è un caso, lo vedi nella prossima pagina.'],
 ['h', 'Inverse dispari'],
 ['p', 'arcsen e arctg sono dispari, perché lo sono seno e tangente. In generale, se f è dispari e f(x) = y allora f(−x) = −y, cioè f⁻¹(−y) = −x = −f⁻¹(y). Così arcsen(−1/2) = −arcsen(1/2) = −π/6. arccos invece non è dispari: arccos(−x) = π − arccos x.'],
 ['err', 'Togliere giri di π anche con il seno. sen(α − π) = −sen α: il segno cambia. Solo la tangente ha periodo π.'],
 ['ricorda', ['I due passi per arcsen(sen α).', 'Lo specchio per il seno e quello per il coseno.', 'Come si passa da seno a coseno.', 'Il controllo finale.', 'Perché l’inversa di una dispari è dispari.']],
 ['prova', [['arcsen(sen(6π/5))?', '−π/5: π − 6π/5. Il seno è negativo, torna.'], ['arctg(tg(8π/7))?', 'π/7: tolgo π.'], ['arccos(cos(−π/9))?', 'π/9: il coseno è pari, e π/9 sta in [0, π].']]]
] },

'l15-2': { domanda: 'Quanto fa sen(arccos(3/5)), senza trovare l’angolo?', pezzi: [
 ['p', 'Disegna un triangolo rettangolo con ipotenusa 5 e un cateto 3: l’altro è 4. L’angolo che ha coseno 3/5 ha seno 4/5. Finito. Tutte le uguaglianze di questa pagina escono da un triangolo, più un controllo sugli intervalli.'],
 ['fig', figTri(), 'Ipotenusa 1, cateto opposto ad α lungo x: allora α = arcsen x. Lo stesso x è adiacente a β: allora β = arccos x. L’altro cateto viene da Pitagora.'],
 ['f', 'arcsen x + arccos x = π/2 &nbsp; per ogni x ∈ [−1, 1]<br>sen(arccos x) = cos(arcsen x) = √(1 − x²) &nbsp; per ogni x ∈ [−1, 1]<br>tg(arcsen x) = ' + fr('x', '√(1 − x²)') + ' &nbsp; per x ∈ ]−1, 1[', [['prima riga', 'α e β sono i due angoli acuti: insieme fanno π/2'], ['terza riga', 'in ±1 si dividerebbe per 0']]],
 ['p', 'Il triangolo però copre solo 0 < x < 1. Per gli x negativi serve la dimostrazione vera.'],
 ['passi', 'arcsen x + arccos x = π/2, per ogni x', [['α = arcsen x, quindi x = sen α', 'con α in [−π/2, π/2]'], ['x = cos(π/2 − α)', 'angolo complementare'], ['0 ≤ π/2 − α ≤ π', 'parto da −π/2 ≤ α ≤ π/2: <b>questo è il passaggio che conta</b>'], ['arccos x = π/2 − α', 'π/2 − α sta nell’intervallo giusto e ha coseno x']]],
 ['p', 'E perché davanti alla radice c’è + ? Da sen²y + cos²y = 1 ricavi sen y = ±√(1 − cos²y). Con y = arccos x sei in [0, π], dove il seno è ≥ 0: segno +. Con cos(arcsen x) sei in [−π/2, π/2], dove il coseno è ≥ 0: di nuovo +.'],
 ['h', 'La coppia di arcotangenti'],
 ['f', 'arctg x + arctg(1/x) = π/2 &nbsp; per x > 0<br>arctg x + arctg(1/x) = −π/2 &nbsp; per x < 0', [['x = 0', 'escluso: 1/x non c’è']]],
 ['passi', 'Il caso x > 0', [['α = arctg x, con α ∈ ]0, π/2[', 'x > 0 dà un angolo positivo'], ['1/x = 1/tg α = tg(π/2 − α)', 'cos α/sen α, e seno e coseno si scambiano nel complementare'], ['π/2 − α ∈ ]0, π/2[', 'è nell’immagine di arctg: qui serve x > 0'], ['arctg(1/x) = π/2 − α', 'sommo ad α e resta π/2']]],
 ['p', 'Per x < 0 non rifare i conti: la somma è una funzione dispari, quindi cambia solo segno. Nota la stranezza: la funzione è costante a sinistra e costante a destra, ma con due valori diversi. Tornerà utile quando parlerai di derivata nulla.'],
 ['es', 'con un numero negativo (costruito)', 'Calcola cos(arcsen(−5/13)) e tg(arcsen(−5/13)).', ['cos = √(1 − 25/169) = √(144/169) = 12/13, con il +.', 'tg = seno su coseno = (−5/13)/(12/13).'], '12/13 e −5/12. L’angolo sta fra −π/2 e 0: coseno positivo, tangente negativa. Torna.'],
 ['err', 'Applicare arctg x + arctg(1/x) = π/2 anche per x negativo. Prova x = −1: −π/4 − π/4 = −π/2.'],
 ['idea', 'Se dimentichi una formula, ridisegna il triangolo: ipotenusa 1, un cateto x. Le leggi tutte da lì, poi controlli il segno con l’intervallo.'],
 ['ricorda', ['Le uguaglianze, ognuna con le x per cui vale.', 'Il triangolo da cui escono.', 'Perché davanti alla radice c’è +.', 'Dove si usa l’intervallo nelle dimostrazioni.', 'Che cosa cambia per x < 0 con le arcotangenti.']],
 ['prova', [['arcsen(0,3) + arccos(0,3)?', 'π/2, senza calcolare niente.'], ['arctg 7 + arctg(1/7)?', 'π/2, perché 7 > 0.'], ['tg(arccos(4/5))?', '3/4: seno 3/5 diviso coseno 4/5.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
