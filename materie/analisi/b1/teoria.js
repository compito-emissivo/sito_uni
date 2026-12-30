/* Teoria del Blocco 1 di Analisi, prima parte · lezioni 1-6 della prof.ssa Ghisi (insiemi, logica, induzione). La seconda parte (lezioni 7-9) è in teoria_l7.js.
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b1_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, D = g.AnDis;
function ell(x, c) { return '<ellipse cx="' + x + '" cy="62" rx="44" ry="34" fill="none" stroke="' + c + '" stroke-width="2.5"/>'; }
/* due insiemi che si incrociano; pezzi da colorare: s = solo A, m = in comune, d = solo B */
function venn(q, t, alt) {
 var a = 'M95 31.4 A44 34 0 1 0 95 92.6 A44 34 0 0 1 95 31.4Z', b = 'M95 31.4 A44 34 0 1 1 95 92.6 A44 34 0 0 0 95 31.4Z', m = 'M95 31.4 A44 34 0 0 1 95 92.6 A44 34 0 0 1 95 31.4Z', k = function (p) { return '<path d="' + p + '" fill="' + C.ok + '" fill-opacity=".45"/>'; };
 return T.svg(190, 124, alt, (/s/.test(q) ? k(a) : '') + (/d/.test(q) ? k(b) : '') + (/m/.test(q) ? k(m) : '') + ell(76, C.p) + ell(114, C.s) + s(22, 30, 'A', { b: 1, c: C.p }) + s(160, 30, 'B', { b: 1, c: C.s }) + s(95, 118, t, { a: 'middle' }));
}
function figAlbero() {
 var h = '', liv = [[165, 24]], y = [24, 74, 124, 174], n = ['1', '3', '5'], i;
 for (i = 0; i < 3; i++) { var nu = [], dx = [80, 40, 20][i]; liv.forEach(function (p) { [-1, 1].forEach(function (v) { var q = [p[0] + v * dx, y[i + 1]]; h += L(p[0], y[i], q[0], q[1], v > 0 ? C.ok : C.mu, v < 0); nu.push(q); }); }); liv = nu; h += s(4, (y[i] + y[i + 1]) / 2 + 5, n[i] + '?', { b: 1, c: C.p }); }
 liv.forEach(function (p) { h += T.palla(p[0], p[1], 4, C.s); }); h += T.palla(165, 24, 4, C.tx) + s(165, 198, '2 · 2 · 2 = 8 sottoinsiemi', { a: 'middle' }) + s(238, 40, 'sì', { c: C.ok, b: 1 }) + s(82, 40, 'no', { c: C.mu, b: 1 });
 return T.svg(330, 206, 'Albero delle scelte: per ognuno dei tre elementi un ramo sì e un ramo no, otto rami finali.', h);
}
function figCoppie() {
 var h = '', B = ['c', '1', '4'], i, j; for (i = 0; i < 2; i++) for (j = 0; j < 3; j++) h += T.palla(110 + i * 120, 130 - j * 44, 6, i === 0 && j === 1 ? C.ok : C.p) + s(120 + i * 120, 125 - j * 44, '(' + [1, 3][i] + ', ' + B[j] + ')', { g: 13.5 });
 return T.svg(330, 190, 'Prodotto cartesiano come griglia: due colonne per A, tre righe per B, sei coppie.', L(66, 152, 310, 152, C.mu) + L(66, 152, 66, 20, C.mu) + s(110, 172, '1', { a: 'middle', b: 1 }) + s(230, 172, '3', { a: 'middle', b: 1 }) + s(306, 172, 'A', { c: C.p, b: 1 }) + B.map(function (b, j) { return s(52, 135 - j * 44, b, { a: 'middle', b: 1 }); }).join('') + s(30, 32, 'B', { c: C.s, b: 1 }) + h);
}
function quadro(t, alt, M) {
 var h = s(95, 16, t, { a: 'middle', b: 1 }), i, j; for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) h += T.riq(38 + j * 34, 28 + i * 30, 30, 26, { c: C.mu, f: M[i][j] ? C.ok : 'none', op: 0.5, r: 3 });
 return T.svg(190, 146, alt, h + ['a₁', 'a₂', 'a₃'].map(function (a, i) { return s(18, 46 + i * 30, a, { a: 'middle' }); }).join('') + s(104, 138, 'colori b', { a: 'middle', c: C.mu }));
}
function figInclusione() {
 return T.svg(330, 176, 'P implica Q disegnato come insieme P dentro l’insieme Q: chi sta fuori da Q sta fuori anche da P.', '<ellipse cx="150" cy="88" rx="126" ry="70" fill="' + C.p + '" fill-opacity=".12" stroke="' + C.p + '" stroke-width="2.5"/><ellipse cx="118" cy="96" rx="62" ry="38" fill="' + C.ok + '" fill-opacity=".25" stroke="' + C.ok + '" stroke-width="2.5"/>' + s(118, 101, 'P vera', { a: 'middle', b: 1, c: C.ok }) + s(196, 48, 'Q vera', { a: 'middle', b: 1, c: C.p }) + T.palla(304, 130, 5, C.d) + s(326, 154, 'Q falsa', { a: 'end', b: 1, c: C.d }) + s(222, 110, 'Q sì, P no', { a: 'middle', g: 13 }));
}
function figDomino() {
 var h = '', i, x, a = [62, 50, 36, 20, 6, 0, 0]; for (i = 0; i < 7; i++) { x = 40 + i * 40; h += '<g transform="rotate(' + a[i] + ' ' + (x + 6) + ' 120)">' + T.riq(x - 4, 56, 12, 64, { c: i ? C.p : C.ok, f: i ? C.p : C.ok, op: 0.35, r: 2 }) + '</g>'; }
 return T.svg(330, 172, 'Tessere del domino in fila: la prima è spinta e ognuna butta giù la seguente.', L(10, 121, 322, 121, C.mu, 0, 3) + h + F(8, 40, 34, 60, C.ok) + s(6, 30, 'passo base', { b: 1, c: C.ok }) + s(200, 30, 'passo induttivo', { b: 1, c: C.p, a: 'middle' }) + F(150, 44, 190, 44, C.p) + s(165, 146, '0     1     2     3     …', { a: 'middle', c: C.mu }) + s(165, 166, 'P(0), P(1), P(2), P(3), …', { a: 'middle', g: 13 }));
}
function figScala() {
 var h = '', i, j; for (i = 0; i < 5; i++) for (j = 0; j < 6; j++) h += T.riq(70 + j * 30, 20 + i * 26, 26, 22, { c: j <= i ? C.p : C.s, f: j <= i ? C.p : C.s, op: 0.35, r: 3 });
 return T.svg(330, 186, 'Rettangolo 5 per 6 diviso in due scale uguali: ogni scala vale 1+2+3+4+5.', h + s(56, 90, 'n', { b: 1, a: 'middle' }) + s(158, 168, 'n + 1', { b: 1, a: 'middle' }) + s(262, 50, '1 + … + n', { c: C.s, b: 1, g: 13 }) + s(262, 132, '1 + … + n', { c: C.p, b: 1, g: 13 }));
}
/* confronto fra due successioni a colonne di punti */
function figPunti(f, k, a, b, M, nf, nk, alt, passo) {
 var P = [], Q = [], i; for (i = a; i <= b; i++) { P.push([i, f(i), C.p]); Q.push([i, k(i), C.s]); }
 return D.piano({ w: 330, h: 214, alt: alt, x: [-0.7, b + 1.4], y: [-M * 0.14, M], tx: Array.apply(0, { length: b - a + 1 }).map(function (_, i) { return [a + i, '' + (a + i)]; }).filter(function (t) { return t[0]; }), ty: passo, nx: 'n', ny: '', punti: P.concat(Q), testi: [[0.35, M * 0.92, nf, { c: C.p, b: 1 }], [0.35, M * 0.8, nk, { c: C.s, b: 1 }]] });
}
function figBern() {
 return D.piano({ w: 330, h: 220, alt: 'Curva (1+x) al cubo e retta 1+3x: la curva sta sopra la retta per x maggiore o uguale a meno 1.', x: [-2.6, 1.6], y: [-3, 5], tx: [[1, '1']], ty: [[1, '1', 1]], curve: [{ f: function (x) { return Math.pow(1 + x, 3); }, c: C.p }, { f: function (x) { return 1 + 3 * x; }, c: C.s }], punti: [[0, 1, C.ok], [-1, 0, C.p], [-1, -2, C.s]], seg: [[-1, -3, -1, 5, C.mu, 1]], testi: [[-2.5, 4.2, '(1 + x)³', { c: C.p, b: 1 }], [-2.5, 3.4, '1 + 3x', { c: C.s, b: 1 }], [-1.35, 0.35, '−1', { g: 13 }], [0.15, -1.8, 'qui vale: x ≥ −1', { g: 13 }]] });
}
function figPartenze() {
 var r = function (y, t, da, c) { var h = s(6, y - 14, t, { b: 1, c: c, g: 13.5 }), i; for (i = 0; i <= 8; i++) h += T.palla(24 + i * 34, y + 6, 10, i >= da ? c : C.mu, null, i >= da ? 1 : 0.35) + s(24 + i * 34, y + 11, '' + i, { a: 'middle', b: 1, c: 'var(--bg)', g: 13 }); return h; };
 return T.svg(330, 172, 'Tre file di numeri da 0 a 8: il passo funziona da 3, la base è vera da 4, quindi la tesi vale da 4.', r(26, 'il passo parte da 3', 3, C.s) + r(82, 'prima base buona: 4', 4, C.p) + r(138, 'tesi: da 4 in poi (vince il più grande)', 4, C.ok));
}
function figTetto() {
 var P = [], Q = [], S = 0, n; for (n = 1; n <= 9; n++) { S += 1 / n / n; P.push([n, S, C.p]); Q.push([n, 2 - 1 / n, C.s]); }
 return D.piano({ w: 330, h: 220, alt: 'Somme parziali di 1 su k al quadrato, sotto il tetto mobile 2 meno 1 su n, che sta sotto 2.', x: [-0.7, 10.2], y: [-0.3, 2.5], tx: [[1, '1'], [5, '5'], [9, '9']], ty: [[1, '1'], [2, '2']], nx: 'n', ny: '', seg: [[0, 2, 9.8, 2, C.d, 1]], punti: P.concat(Q), testi: [[4.2, 2.18, 'tetto fisso: 2', { c: C.d, b: 1 }], [2.3, 0.75, 'tetto mobile: 2 − 1/n', { c: C.s, b: 1 }], [2.3, 0.4, 'somma fino a n', { c: C.p, b: 1 }]] });
}

SITO.teoria('analisi', 'b1', {
'l1': { filo: 'Gli insiemi sono l’alfabeto del corso: da qui in poi domini, soluzioni di disequazioni e condizioni si scrivono tutti così. Non c’è niente di difficile, ma i simboli ∈ e ⊆ vanno messi al posto giusto senza pensarci, perché nei test a crocette si perdono punti proprio lì.' },
'l2': { filo: 'Analisi è fatta di frasi del tipo «per ogni… esiste…». Se sai leggerle e soprattutto <b>negarle</b>, la definizione di limite smette di sembrare una formula magica. Questa lezione è quella che sembra più ovvia e che poi torna più spesso.' },
'l4': { filo: 'Come si dimostra una cosa per infiniti numeri senza controllarli uno per uno? Con il domino: fai cadere la prima tessera e controlla che ognuna butti giù la successiva. La lezione 4 presenta il metodo e lo prova sulle somme e su una prima disuguaglianza.' },
'l5': { filo: 'Qui l’induzione diventa più realistica: con le disuguaglianze il passo può funzionare solo da un certo numero in poi, e la base può essere vera solo da un altro. Impari a cercarli tutti e due. In mezzo c’è Bernoulli, che riuserai nei limiti.' },
'l6': { filo: 'Ultima lezione sull’induzione, con due casi istruttivi: una frase vera per n = 0, falsa per 1, 2, 3 e poi vera per sempre; e una frase vera che l’induzione non riesce a dimostrare finché non ne dimostri una <b>più forte</b>.' },

'l1-1': { domanda: 'Che differenza c’è fra «3 sta in A» e «{3} sta in A»?', pezzi: [
 ['p', 'Pensa a un insieme come a una scatola. Dentro ci sono degli <b>elementi</b>. La domanda da farti ogni volta è: sto parlando di un oggetto nella scatola, oppure di una scatola più piccola fatta con alcuni di quegli oggetti?'],
 ['h', 'Due modi di descrivere un insieme'],
 ['ul', ['<b>Per elenco</b>: A = {0, 1, 2, 3, 4, 5, 6, 7}. L’ordine non conta e le ripetizioni nemmeno.', '<b>Per proprietà</b>: A = {n ∈ ℕ : n ≤ 7}. I due punti si leggono «tale che».']],
 ['p', 'Occhio ai bordi: {n dispari, n ≤ 9} ha 5 elementi (1, 3, 5, 7, 9), {n dispari, n < 9} ne ha 4. Un simbolo solo, un elemento in meno.'],
 ['h', 'Appartiene o è contenuto'],
 ['tab', ['si scrive', 'si legge', 'che cosa c’è a sinistra'], [
  ['a ∈ A', 'a è un elemento di A', 'un <b>oggetto</b>'], ['B ⊆ A', 'B è un sottoinsieme di A, e può essere tutto A', 'un <b>insieme</b>'], ['B ⊂ A', 'B è un sottoinsieme e in A c’è almeno un elemento in più', 'un <b>insieme</b>']]],
 ['p', 'Con A = {1, 3, 5}: 3 ∈ A è giusto, {3} ⊆ A è giusto, {3} ∈ A è <b>sbagliato</b>. La scatola che contiene solo il 3 non è uno degli oggetti di A.'],
 ['err', 'Scrivere B ∈ A quando B è un sottoinsieme. Se a sinistra ci sono le graffe, quasi sempre serve ⊆. «Quasi», perché esistono insiemi i cui elementi sono a loro volta insiemi: arrivano fra un attimo.'],
 ['h', 'L’insieme delle parti'],
 ['p', 'P(A) è l’insieme di <b>tutti</b> i sottoinsiemi di A. I suoi elementi sono scatole. Per A = {1, 3, 5}:'],
 ['f', 'P(A) = { ∅, {1}, {3}, {5}, {1, 3}, {1, 5}, {3, 5}, {1, 3, 5} }', [['∅', 'l’insieme vuoto: è sottoinsieme di ogni insieme'], ['A', 'anche A è un sottoinsieme di sé stesso'], ['|A| = N', 'la <b>cardinalità</b>: quanti elementi ha A']]],
 ['p', 'Quanti sono? Per costruire un sottoinsieme passi in rassegna gli elementi e per ognuno rispondi sì o no. Con N elementi fai N scelte, ognuna con 2 risposte.'],
 ['fig', figAlbero(), 'Ogni percorso dall’alto in basso è un sottoinsieme. Tutti «no» dà ∅, tutti «sì» dà A.'],
 ['f', '|A| = N ⇒ |P(A)| = 2^N', [['2', 'le risposte possibili per ogni elemento: dentro o fuori']]],
 ['p', 'La formula regge anche nel caso limite. ∅ ha 0 elementi, quindi P(∅) ne ha 2^0 = 1: è {∅}. Non è vuoto: è una scatola che contiene una scatola vuota. Ripetendo il giro, P(P(∅)) = {∅, {∅}} ha 2 elementi.'],
 ['idea', '∅ e {∅} sono diversi. Il primo è una scatola vuota, il secondo è una scatola con dentro una scatola vuota: ha un elemento.'],
 ['es', 'tutti i simboli in una volta (costruito)', 'A = {2, {2}, 7}. Quali sono vere: 2 ∈ A, {2} ∈ A, {2} ⊆ A, {7} ∈ A, {7} ⊆ A? Quanti elementi ha P(A)?', [
  'Gli elementi di A sono tre: il numero 2, l’insieme {2}, il numero 7.', '2 ∈ A vera. {2} ∈ A vera: compare proprio nell’elenco.', '{2} ⊆ A vera: chiede che il suo unico elemento, 2, stia in A.', '{7} ∈ A falsa: nell’elenco c’è 7, non {7}. {7} ⊆ A vera.', 'P(A) ha 2^3 = 8 elementi.'], 'Tutte vere tranne {7} ∈ A. Qui {2} sta in A in tutti e due i sensi, ma solo perché l’ho messo apposta.'],
 ['ricorda', ['Descrizione per elenco e per proprietà.', 'Che cosa cambia fra ∈, ⊆ e ⊂.', 'Che cos’è P(A) e perché ha 2^N elementi.', '∅ è sottoinsieme di ogni insieme.', 'Perché P(∅) ha un elemento e P(P(∅)) due.']],
 ['prova', [['Vero o falso: ∅ ∈ {1, 2}?', 'Falso. ∅ ⊆ {1, 2} è vera, ma nell’elenco degli elementi ci sono solo 1 e 2.'], ['A ha 4 elementi. Quanti sottoinsiemi diversi da A e da ∅ ha?', 'In tutto 2^4 = 16; ne tolgo 2 e restano 14.'], ['Se B ⊆ A e A ⊆ B, che cosa puoi dire?', 'Che A = B: ognuno contiene tutti gli elementi dell’altro. È il modo standard per dimostrare che due insiemi sono uguali.']]]
] },

'l1-2': { domanda: 'Se unisco due insiemi, perché non basta sommare quanti elementi hanno?', pezzi: [
 ['p', 'Perché gli elementi in comune li conteresti due volte. Tutte le operazioni fra insiemi si capiscono così: guardando i tre pezzi in cui due insiemi si dividono, cioè <b>solo A</b>, <b>in comune</b>, <b>solo B</b>.'],
 ['h', 'Le quattro operazioni'],
 ['fig', [venn('m', 'A ∩ B', 'Intersezione: colorata solo la parte comune.'), venn('smd', 'A ∪ B', 'Unione: colorato tutto.'), venn('s', 'A \\ B', 'Differenza: colorata solo la parte di A fuori da B.'), venn('sd', 'A Δ B', 'Differenza simmetrica: colorate le due parti esterne, non quella comune.')], 'Ogni operazione sceglie quali dei tre pezzi tenere.'],
 ['tab', ['operazione', 'chi ci sta'], [['A ∩ B, intersezione', 'gli elementi comuni'], ['A ∪ B, unione', 'chi sta in A <b>oppure</b> in B, anche in tutti e due'], ['A \\ B, differenza', 'chi sta in A ma non in B'], ['A Δ B, differenza simmetrica', 'chi sta in uno solo dei due']]],
 ['p', 'La «o» della matematica è inclusiva: «A oppure B» comprende il caso in cui valgono entrambe. Quando vuoi escluderlo usi Δ.'],
 ['int', 'A lezione la differenza è scritta con la barra A / B. Sul sito trovi A \\ B, il simbolo più comune nei libri. È la stessa cosa.'],
 ['f', 'A Δ B = (A \\ B) ∪ (B \\ A) = (A ∪ B) \\ (A ∩ B)', [['prima forma', 'metti insieme i due pezzi esterni'], ['seconda forma', 'prendi tutto e togli il pezzo comune']]],
 ['p', 'Due insiemi sono <b>disgiunti</b> se A ∩ B = ∅. I pezzi A ∩ B e A Δ B sono disgiunti e insieme fanno A ∪ B. Con insiemi finiti questo ti dà il conteggio giusto:'],
 ['f', '|A ∪ B| = |A| + |B| − |A ∩ B|', [['− |A ∩ B|', 'toglie i comuni, contati una volta in A e una in B']]],
 ['es', 'contare con i pezzi (costruito)', 'A ha 12 elementi, B ne ha 9, A ∪ B ne ha 16. Quanti ne ha A Δ B?', ['In comune: 12 + 9 − 16 = 5.', 'Solo A: 12 − 5 = 7. Solo B: 9 − 5 = 4.', 'A Δ B: 7 + 4 = 11. Controllo: 16 − 5 = 11.'], '11 elementi.'],
 ['h', 'Il prodotto cartesiano'],
 ['p', 'A × B è un oggetto diverso: non contiene elementi di A o di B, ma <b>coppie</b>. È quello che usi da sempre quando scrivi un punto del piano come (x, y).'],
 ['f', 'A × B = { (a, b) : a ∈ A e b ∈ B }', [['(a, b)', 'coppia <b>ordinata</b>: il primo viene da A, il secondo da B'], ['|A × B|', '|A| · |B|, per insiemi finiti'], ['A × B × C', 'le terne ordinate, stessa idea']]],
 ['fig', figCoppie(), 'A = {1, 3} e B = {c, 1, 4}: ogni incrocio della griglia è una coppia. 2 colonne, 3 righe, 6 coppie.'],
 ['p', 'In una coppia conta il posto: (1, 3) e (3, 1) sono diverse. In un insieme no: {1, 3} e {3, 1} sono lo stesso insieme. E una coppia può avere due elementi uguali: (1, 1) ∈ A × A.'],
 ['err', 'Pensare che A × B e B × A siano uguali. Hanno lo stesso numero di elementi, ma (1, c) sta nel primo e non nel secondo. Coincidono solo se A = B, oppure se uno dei due è vuoto (e allora sono vuoti entrambi).'],
 ['idea', 'Parentesi graffe: conta chi c’è. Parentesi tonde: conta anche in che posizione.'],
 ['es', 'coppie con una condizione (costruito)', 'A = {1, 2, 3, 4}. Quante coppie (a, b) di A × A hanno a ≠ b? E quante hanno a < b?', ['In tutto 4 · 4 = 16 coppie.', 'Quelle con a = b sono 4, la diagonale della griglia. Restano 16 − 4 = 12.', 'Fra queste, a < b e b < a sono scambiate dalla simmetria: metà ciascuna, 12/2 = 6.'], '12 e 6.'],
 ['ricorda', ['I tre pezzi: solo A, comune, solo B.', 'Le quattro operazioni a parole.', 'Le due formule per A Δ B.', 'Perché |A ∪ B| toglie i comuni.', 'Che cos’è A × B e perché l’ordine conta.']],
 ['prova', [['Quando A Δ B = A ∪ B?', 'Quando il pezzo comune è vuoto, cioè quando A e B sono disgiunti.'], ['Quando A \\ B = ∅?', 'Quando ogni elemento di A sta anche in B, cioè A ⊆ B. Non vuol dire che A = B.'], ['A ha 3 elementi e B ne ha 2. Quanti elementi ha P(A × B)?', 'A × B ne ha 6, quindi P(A × B) ne ha 2^6 = 64.']]]
] },

'l2-1': { domanda: 'Qual è il contrario di «tutti passeranno l’esame»?', pezzi: [
 ['p', 'Verrebbe da dire «nessuno passerà l’esame». È sbagliato: perché «tutti» sia falsa basta <b>uno</b> che non passa. Negare vuol dire descrivere <b>tutte</b> le situazioni in cui la frase è falsa, non la più lontana possibile.'],
 ['h', 'Proposizioni e predicati'],
 ['ul', ['Una <b>proposizione</b> è una frase che è vera oppure falsa: «5 ≤ 7» è vera, «5 è pari» è falsa.', 'Un <b>predicato</b> dipende da un parametro: «n è pari» non è né vera né falsa finché non dici chi è n. Si scrive P(n).']],
 ['p', 'Per trasformare un predicato in una proposizione hai due strade: fissare il parametro, oppure dire <b>per quanti</b> valori vale. Per la seconda servono i quantificatori.'],
 ['tab', ['simbolo', 'si legge', 'attenzione'], [['∀', 'per ogni', 'tutti, senza eccezioni'], ['∃', 'esiste', '<b>almeno</b> uno: possono essere anche tutti'], ['∄', 'non esiste', 'nessuno'], ['∃!', 'esiste ed è uno solo', 'esattamente uno']]],
 ['h', 'Negare con un quantificatore'],
 ['f', 'non (∀a : P(a)) ⇔ ∃a : P(a) è falsa<br>non (∃a : P(a)) ⇔ ∀a : P(a) è falsa', [['prima riga', '«non tutti» = «almeno uno no»: basta un <b>controesempio</b>'], ['seconda riga', '«non esiste» = «per tutti è no»']]],
 ['p', 'E «esiste uno solo»? È falsa in due modi diversi: <b>nessuno</b> oppure <b>più di uno</b>. Servono tutti e due i pezzi, uniti da un «oppure».'],
 ['h', 'Con due quantificatori'],
 ['p', 'Qui sta il cuore della lezione. L’esempio della prof: a è uno studente, b un colore, P(a, b) dice «ad a piace b». Mettilo in una tabella: una riga per studente, una colonna per colore, casella verde se gli piace.'],
 ['fig', [quadro('∀a ∃b: un sì per riga', 'Tabella in cui ogni riga ha almeno una casella verde, in colonne diverse.', [[1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]), quadro('∃b ∀a: una colonna piena', 'Tabella con una colonna tutta verde.', [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 1]])], 'A sinistra ognuno ha un colore, ma non lo stesso. A destra c’è un colore che piace a tutti: è molto più forte.'],
 ['p', 'L’ordine quindi conta. In «∀a ∃b» il b può <b>dipendere da a</b>: lo scegli dopo aver visto a. In «∃b ∀a» devi scegliere b prima, e deve andare bene per tutti. La seconda implica la prima, non viceversa.'],
 ['passi', 'Negare: scorri da sinistra e scambia', [['non (∀a ∃b : P(a, b))', 'frase di partenza: a ogni studente piace almeno un colore'], ['∃a : non (∃b : P(a, b))', 'il ∀ diventa ∃, la negazione passa dentro'], ['∃a : ∀b, P(a, b) è falsa', 'il ∃ diventa ∀: c’è uno studente a cui non piace nessun colore']]],
 ['idea', 'Regola meccanica: ogni ∀ diventa ∃, ogni ∃ diventa ∀, <b>l’ordine resta</b>, e in fondo neghi il predicato. Negare «≤» dà «>», non «≥».'],
 ['err', 'Negare «esiste uno studente a cui piace almeno un colore» con «esiste uno studente a cui non piace nessun colore». Non basta: a un altro studente un colore potrebbe piacere. La negazione è: <b>a tutti</b> gli studenti non piace nessun colore.'],
 ['es', 'una frase che somiglia a un limite (costruito)', 'Nega: ∀ε > 0 ∃n ∈ ℕ : 1/n < ε (con n ≥ 1). Quale delle due è vera?', ['Scambio i quantificatori: ∃ε > 0 : ∀n ≥ 1, 1/n ≥ ε.', 'La condizione «ε > 0» non si nega: dice solo dove peschi ε.', 'È vera la frase di partenza: dato ε prendo n più grande di 1/ε. Con ε = 0,01 va bene n = 101.'], 'Negazione: esiste ε > 0 tale che 1/n ≥ ε per ogni n. È falsa. Nota che n dipende da ε.'],
 ['ricorda', ['Proposizione e predicato.', 'I quattro simboli ∀, ∃, ∄, ∃!.', 'La negazione di «tutti» e di «uno solo».', 'La differenza fra ∀∃ e ∃∀.', 'La regola: scambia i quantificatori, lascia l’ordine, nega il predicato.']],
 ['prova', [['«∀x ∈ ℝ ∃y ∈ ℝ : y > x» e «∃y ∈ ℝ ∀x ∈ ℝ : y > x»: quali sono vere?', 'La prima è vera: dato x prendo y = x + 1. La seconda è falsa: y dovrebbe superare tutti i reali, compreso y + 1.'], ['Nega «c’è un solo studente che ha preso 30».', '«Nessuno ha preso 30, oppure l’hanno preso almeno in due».'], ['Una frase con ∀ è falsa: come lo dimostri nel modo più breve?', 'Mostrando un controesempio: un solo valore per cui il predicato è falso.']]]
] },

'l2-2': { domanda: 'Se so che «P implica Q» e scopro che Q è falsa, che cosa ho imparato su P?', pezzi: [
 ['p', 'Che anche P è falsa. Se piove (P) la strada è bagnata (Q). La strada è asciutta? Allora non piove. Questo ragionamento all’indietro è il <b>contronominale</b>, ed è uno degli attrezzi più usati nelle dimostrazioni.'],
 ['h', 'Che cosa dice P ⇒ Q'],
 ['p', 'P ⇒ Q vuol dire: <b>ogni volta</b> che P è vera, è vera anche Q. P è l’<b>ipotesi</b> (la prof la chiama anche assunzione), Q la <b>tesi</b>. Non dice niente su che cosa succede quando P è falsa.'],
 ['tab', ['P', 'Q', 'P ⇒ Q'], [['vera', 'vera', 'vera'], ['vera', 'falsa', '<b>falsa</b>'], ['falsa', 'vera', 'vera'], ['falsa', 'falsa', 'vera']]],
 ['p', 'C’è una sola riga falsa: quella in cui la promessa è tradita, P vera e Q falsa. Se non piove, la strada può essere bagnata o asciutta e la frase non è smentita.'],
 ['fig', figInclusione(), 'P ⇒ Q come disegno: la zona dove vale P sta tutta dentro quella dove vale Q. Chi è fuori da Q è per forza fuori da P.'],
 ['h', 'Il contronominale'],
 ['f', '(P ⇒ Q) ⇔ (¬Q ⇒ ¬P)', [['¬P', 'si legge «non P»: è vera quando P è falsa'], ['⇔', 'le due frasi sono vere o false <b>insieme</b>: dimostrarne una è dimostrare l’altra']]],
 ['p', 'Il disegno lo spiega già. In tabella: ¬Q ⇒ ¬P è falsa solo quando ¬Q è vera e ¬P è falsa, cioè Q falsa e P vera. È la stessa unica riga.'],
 ['err', 'Confondere P ⇒ Q con Q ⇒ P. Sono due frasi diverse: x > 3 ⇒ x² > 9 è vera, x² > 9 ⇒ x > 3 è falsa, perché x = −4 dà 16. E nemmeno ¬P ⇒ ¬Q segue da P ⇒ Q: è il contronominale di Q ⇒ P.'],
 ['p', 'Se valgono tutte e due le direzioni si scrive P ⇔ Q, «P se e solo se Q». Quando un teorema ha il «se e solo se», le dimostrazioni da fare sono due: è il caso della caratterizzazione del sup, alla lezione 9.'],
 ['es', 'dimostrare con il contronominale (costruito)', 'Dimostra: se n² è pari, allora n è pari (n ∈ ℕ).', ['Partire da «n² è pari» è scomodo: non so estrarre n.', 'Contronominale: se n è dispari, allora n² è dispari.', 'n = 2k + 1 dà n² = 4k² + 4k + 1 = 2(2k² + 2k) + 1, che è dispari.'], 'Ho dimostrato la frase equivalente, quindi anche quella di partenza.'],
 ['h', 'Negare un’implicazione e un «e»'],
 ['f', '¬(P ⇒ Q) ⇔ P <b>e</b> ¬Q<br>¬(P e Q) ⇔ ¬P <b>o</b> ¬Q<br>¬(P o Q) ⇔ ¬P <b>e</b> ¬Q', [['prima riga', 'la promessa tradita: la negazione di un «se… allora» non è un «se… allora»'], ['le altre due', 'negando, «e» e «o» si scambiano']]],
 ['p', 'L’esempio di lezione: «c’è almeno uno studente che avrà superato Analisi <b>e</b> Geometria». La negazione: per <b>ogni</b> studente, non ha superato Analisi <b>oppure</b> non ha superato Geometria. Hai usato due regole insieme: ∃ diventa ∀, «e» diventa «o».'],
 ['int', 'In fondo alla lezione c’è l’alfabeto greco. Le lettere che ti serviranno subito sono ε (epsilon) e δ (delta) nei limiti, α (alfa) e β (beta) come esponenti, λ (lambda) in algebra, ξ (xi) nei teoremi sulle derivate.'],
 ['idea', 'Prima di dimostrare un’implicazione scrivi il contronominale e chiediti quale delle due ipotesi ti dà più informazioni da usare. Parti da quella.'],
 ['ricorda', ['L’unico caso in cui P ⇒ Q è falsa.', 'Il contronominale e perché è equivalente.', 'Un esempio in cui P ⇒ Q è vera e Q ⇒ P è falsa.', 'La negazione di un’implicazione.', 'Che cosa diventano «e» e «o» quando si nega.']],
 ['prova', [['Vero o falso: «se 5 è pari, allora 5 > 100»?', 'Vera come implicazione: l’ipotesi è falsa, quindi la promessa non è mai tradita. Non dice che 5 > 100.'], ['Il contronominale di «se f è derivabile allora è continua»?', '«Se f non è continua allora non è derivabile». Lo userai spesso nel blocco 5.'], ['Nega «per ogni x, se x > 0 allora f(x) > 1».', '«Esiste x con x > 0 e f(x) ≤ 1».']]]
] },

'l4-1': { domanda: 'Come si controllano infiniti casi con due sole verifiche?', pezzi: [
 ['p', 'Metti in fila infinite tessere di domino. Se la prima cade, e se ogni tessera cadendo butta giù la successiva, cadono tutte. Non devi guardarle una per una: devi controllare la <b>spinta</b> e la <b>distanza</b>.'],
 ['fig', figDomino(), 'La spinta alla prima è il passo base. Il fatto che ognuna tocchi la seguente è il passo induttivo.'],
 ['h', 'Il principio'],
 ['f', 'P(0) vera<br>P(n) ⇒ P(n + 1) per ogni n ≥ 0<br>⇒ P(n) vera per ogni n ≥ 0', [['P(n)', 'una proposizione che dipende da n ∈ ℕ'], ['prima riga', '<b>passo base</b>'], ['seconda riga', '<b>passo induttivo</b>; P(n), assunta vera, è l’<b>ipotesi induttiva</b>']]],
 ['p', 'Due precisazioni che la prof mette in verde. Se la prima vera è P(n₀) e il passo funziona da lì, la conclusione vale per n ≥ n₀. E se il passo parte solo da n₀, come base ti serve proprio P(n₀).'],
 ['p', 'L’ipotesi induttiva sembra un trucco: «suppongo vero ciò che voglio dimostrare». Non è così. Supponi vera P per <b>un</b> n e ne ricavi quella dopo. Stai dimostrando un’implicazione, non la tesi.'],
 ['h', 'Lo schema sulla somma dei primi n numeri'],
 ['f', 'Σ_{k=0}^{n} k = ' + fr('n(n + 1)', '2'), [['Σ_{k=0}^{n} k', '0 + 1 + 2 + … + n: k è l’indice che corre, n dove si ferma']]],
 ['passi', 'Dimostrazione', [['n = 0: &nbsp; 0 = ' + fr('0 · 1', '2'), 'passo base, vero'], ['Σ_{k=0}^{n+1} k = Σ_{k=0}^{n} k + (n + 1)', 'stacco l’<b>ultimo</b> addendo: è la mossa di ogni somma per induzione'], ['= ' + fr('n(n + 1)', '2') + ' + (n + 1)', 'uso l’ipotesi induttiva sul pezzo che resta'], ['= (n + 1)(' + fr('n', '2') + ' + 1)', 'raccolgo n + 1, senza sviluppare'], ['= ' + fr('(n + 1)(n + 2)', '2'), 'è la formula con n + 1 al posto di n: fatto']]],
 ['fig', figScala(), 'Perché proprio quella formula: due scale uguali riempiono un rettangolo n per n + 1. Una sola è la metà.'],
 ['idea', 'Prima di fare conti scrivi <b>che cosa vuoi ottenere</b>: P(n + 1), con n + 1 al posto di ogni n. Sapendo dove arrivare, raccogli nel modo giusto invece di sviluppare tutto.'],
 ['h', 'Le altre due somme'],
 ['f', '1 + a + a² + … + a^n = ' + fr('a^{n+1} − 1', 'a − 1') + ' &nbsp; (a ≠ 1)', [['a ≠ 1', 'con a = 1 il denominatore è 0; lì la somma è n + 1'], ['esponente', 'n + 1 è il numero di addendi']]],
 ['p', 'Passo: aggiungo a^{n+1} e metto a denominatore comune. Al numeratore a^{n+1} − 1 + a^{n+2} − a^{n+1}: i due a^{n+1} si cancellano e resta a^{n+2} − 1. È la base della serie geometrica: tornerà nel blocco 7.'],
 ['f', fr('1', '1·2') + ' + ' + fr('1', '2·3') + ' + … + ' + fr('1', 'n(n + 1)') + ' = ' + fr('n', 'n + 1'), [['da n = 1', 'con k = 0 il primo termine non esisterebbe']]],
 ['p', 'Nel passo ti trovi con (n² + 2n + 1)/((n + 1)(n + 2)). Se riconosci (n + 1)² semplifichi subito. Se non lo riconosci, la prof mostra la scappatoia: scrivi l’uguaglianza che <b>vorresti</b>, con il punto interrogativo sopra, e semplifica finché diventa evidente.'],
 ['es', 'i primi numeri dispari (costruito)', 'Dimostra che 1 + 3 + 5 + … + (2n − 1) = n² per ogni n ≥ 1.', ['Base, n = 1: 1 = 1².', 'L’addendo dopo 2n − 1 è 2(n + 1) − 1 = 2n + 1.', 'Somma fino a n + 1: n² + (2n + 1), per ipotesi induttiva.', 'n² + 2n + 1 = (n + 1)².'], 'Vera per ogni n ≥ 1. Controllo: 1 + 3 + 5 + 7 = 16.'],
 ['err', 'Saltare il passo base. «Σ da 0 a n di k = n(n + 1)/2 + 5» supera il passo induttivo senza problemi, eppure è falsa per ogni n: la prima tessera non cade mai.'],
 ['ricorda', ['Base, passo, ipotesi induttiva.', 'La conclusione quando si parte da n₀.', 'Le tre somme con le loro ipotesi.', 'La mossa: staccare l’ultimo addendo.', 'Perché il passo da solo non basta.']],
 ['prova', [['Quanto fa 1 + 2 + 4 + … + 2^9?', 'a = 2 e n = 9: (2^10 − 1)/(2 − 1) = 1023.'], ['P(5) è vera e P(n) ⇒ P(n + 1) per ogni n ≥ 3. Per quali n puoi concludere?', 'Per n ≥ 5. Su P(3) e P(4) non sai niente: il passo va in avanti, non indietro.'], ['Quale termine aggiungi per passare da n a n + 1 nella somma dei quadrati?', '(n + 1)², cioè il termine generico k² con k = n + 1.']]]
] },

'l4-2': { domanda: 'Nel passo di una disuguaglianza non torna un’uguaglianza: che cosa devi far tornare?', pezzi: [
 ['p', 'Con le somme alla fine i due membri coincidono. Con le disuguaglianze no: costruisci una <b>catena</b>. Parti dal membro grande, usi l’ipotesi induttiva, arrivi a qualcosa che è ancora più grande di quello che ti serve. Basta che i versi siano tutti d’accordo.'],
 ['h', 'L’esempio della lezione: 3^n ≥ 2n'],
 ['p', 'La tesi è 3^n ≥ 2n per ogni n ≥ 1. Che sia vera si vede a occhio: a sinistra triplichi ogni volta, a destra aggiungi 2.'],
 ['fig', figPunti(function (n) { return Math.pow(3, n); }, function (n) { return 2 * n; }, 0, 3, 30, '3^n', '2n', 'Punti di 3 alla n e di 2n per n da 0 a 3: i primi stanno sempre sopra.', [[10, '10'], [27, '27']]), 'Già a n = 3 il confronto è 27 contro 6. Ma «si vede» non è una dimostrazione.'],
 ['passi', 'Dimostrazione per n ≥ 1', [['n = 1: &nbsp; 3 ≥ 2', 'passo base'], ['3^{n+1} = 3 · 3^n', 'mi riporto a 3^n: è l’unica cosa che so stimare'], ['≥ 3 · 2n = 6n', 'ipotesi induttiva, moltiplicata per 3, che è positivo'], ['6n ≥ 2(n + 1) &nbsp; ?', 'è quello che <b>mi serve</b>: lo scrivo come domanda'], ['⇔ 4n ≥ 2 ⇔ n ≥ ½', 'vero per ogni n ≥ 1: catena chiusa']]],
 ['idea', 'Due colonne mentali: «che cosa so» e «che cosa mi serve». Il passo induttivo è costruire il ponte. Il punto interrogativo sopra il ≥ serve a non confonderle.'],
 ['h', 'Il dettaglio che fa perdere punti: da dove parte il passo'],
 ['p', 'Nella dimostrazione hai usato n ≥ 1, perché per n = 0 la condizione 4n ≥ 2 è falsa. Quindi il passo porta da 1 a 2, da 2 a 3 e così via. <b>Non</b> porta da 0 a 1.'],
 ['p', 'E se la tesi fosse «per ogni n ≥ 0»? Resta vera, perché 3^0 = 1 ≥ 0. Ma la dimostrazione va aggiustata: controlli a mano P(0) <b>e</b> P(1), poi il domino parte da 1. La tessera 0 cade da sola, senza toccare la 1.'],
 ['err', 'Verificare solo P(0) e poi usare un passo valido per n ≥ 1. La catena si interrompe subito: P(1) non l’ha dimostrata nessuno, e con lei tutte le altre.'],
 ['h', 'Come si imposta in generale'],
 ['ul', ['Scrivi per bene P(n) e P(n + 1).', 'Nel membro «grande» di P(n + 1) fai comparire quello di P(n): a^{n+1} = a · a^n, (n + 1)! = (n + 1) · n!, una somma = somma prima + ultimo termine.', 'Applica l’ipotesi induttiva. Se moltiplichi, controlla il segno del fattore.', 'Scrivi la disuguaglianza che resta e trova <b>per quali n</b> è vera.', 'Confronta quell’n con la base.']],
 ['es', 'lo stesso schema con un’altra base (costruito)', 'Dimostra che 4^n ≥ 3n + 1 per ogni n ≥ 0.', ['Base, n = 0: 1 ≥ 1, vera.', '4^{n+1} = 4 · 4^n ≥ 4(3n + 1) = 12n + 4.', 'Mi serve 12n + 4 ≥ 3(n + 1) + 1 = 3n + 4.', 'Diventa 9n ≥ 0: vera per ogni n ≥ 0.'], 'Qui il passo funziona già da 0, quindi basta la base P(0).'],
 ['int', 'Le catene vanno lette in un verso solo. 3^{n+1} ≥ 6n e 6n ≥ 2n + 2 danno 3^{n+1} ≥ 2n + 2. Se invece trovi 3^{n+1} ≥ 6n e 6n ≤ qualcosa, non hai ottenuto niente: quel qualcosa può stare sopra o sotto.'],
 ['ricorda', ['Che cosa vuol dire «catena» e perché i versi devono concordare.', 'Come si fa comparire l’ipotesi induttiva in una potenza.', 'La dimostrazione di 3^n ≥ 2n.', 'Perché per la tesi da n ≥ 0 servono P(0) e P(1).', 'I cinque passi dello schema.']],
 ['prova', [['Nel passo di 5^n ≥ 4n, quale disuguaglianza resta da controllare?', '5 · 4n ≥ 4(n + 1), cioè 16n ≥ 4, vera per n ≥ 1.'], ['Il passo vale per n ≥ 2 e hai verificato P(0) e P(2). Che cosa puoi dire?', 'P(n) è vera per n = 0 e per ogni n ≥ 2. Su P(1) serve una verifica a parte.'], ['Perché puoi moltiplicare 3^n ≥ 2n per 3 senza problemi?', 'Perché 3 > 0. Con un fattore negativo il verso si invertirebbe.']]]
] },

'l5-1': { domanda: 'Una crescita dell’1% ripetuta 50 volte arriva almeno al 50%?', pezzi: [
 ['p', 'Sì, e anche qualcosa in più, perché ogni aumento si applica a un valore già aumentato. La disuguaglianza di <b>Bernoulli</b> dice questo: una potenza sta sempre sopra la sua versione «semplice», quella in cui gli aumenti si sommano e basta.'],
 ['f', '(1 + x)^n ≥ 1 + nx &nbsp; per ogni n ≥ 1', [['x ≥ −1', 'ipotesi indispensabile per questa dimostrazione'], ['1 + nx', 'n aumenti uguali a x, senza interessi sugli interessi']]],
 ['p', 'Con x = 0,01 e n = 50 dà (1,01)^50 ≥ 1,5. Il valore vero è circa 1,64: la stima è per difetto, ma l’hai ottenuta a mente.'],
 ['fig', figBern(), 'Caso n = 3. La retta 1 + 3x è tangente alla curva in x = 0 e le sta sotto per x ≥ −1. Molto più a sinistra (qui prima di −3, fuori dal disegno) il verso si inverte.'],
 ['h', 'La dimostrazione'],
 ['passi', 'Per induzione su n, con x fissato', [['n = 1: &nbsp; 1 + x ≥ 1 + x', 'base: è un’uguaglianza, quindi il ≥ è vero'], ['(1 + x)^{n+1} = (1 + x)(1 + x)^n', 'faccio comparire l’ipotesi induttiva'], ['≥ (1 + x)(1 + nx)', 'ho moltiplicato per 1 + x: posso, perché <b>1 + x ≥ 0</b>'], ['= 1 + nx + x + nx²', 'sviluppo'], ['= 1 + (n + 1)x + nx²', 'raccolgo: i primi due pezzi sono quello che voglio'], ['≥ 1 + (n + 1)x', 'perché nx² ≥ 0 sempre']]],
 ['p', 'Guarda dove sta il guadagno: nel termine nx², gli «interessi sugli interessi». È sempre positivo o nullo e nel passo viene buttato via. Per questo la stima è buona per x piccoli e grossolana per x grandi.'],
 ['h', 'Dove hai usato x ≥ −1'],
 ['f', 'A ≤ B &nbsp; e &nbsp; C ≥ 0 &nbsp; ⇒ &nbsp; AC ≤ BC', [['C ≥ 0', 'se C < 0 il verso si <b>inverte</b>: 2 ≤ 3, ma −2 ≥ −3'], ['C = 0', 'va bene: dà 0 ≤ 0']]],
 ['p', 'Una sola volta, nel moltiplicare per 1 + x. È una domanda che la prof fa a voce alta («dove abbiamo usato l’ipotesi?») ed è un buon controllo per <b>ogni</b> dimostrazione: se un’ipotesi non l’hai usata, o è superflua o hai sbagliato qualcosa.'],
 ['err', 'Moltiplicare una disuguaglianza per un’espressione con una lettera senza guardarne il segno. Vale anche nelle disequazioni: da 1/x > 2 non segue 1 > 2x, se non sai che x > 0.'],
 ['slide', 'Il passo mostra che x ≥ −1 è <b>sufficiente</b>, non che sia necessario. Per n = 2 la disuguaglianza è x² ≥ 0, vera per ogni x. Per n = 3 fallisce solo per x < −3. Non è un errore della lezione: è solo da non leggere come «per x < −1 è falsa».'],
 ['es', 'da dove una potenza supera una soglia (costruito)', 'Trova un n per cui (1,2)^n ≥ 100, senza calcolatrice.', ['x = 0,2: Bernoulli dà (1,2)^n ≥ 1 + 0,2n.', 'Mi basta 1 + 0,2n ≥ 100, cioè n ≥ 99/0,2 = 495.', 'Quindi n = 495 va bene di sicuro.'], 'n = 495. Non è il più piccolo: il primo che funziona è 26. Bernoulli garantisce, non ottimizza.'],
 ['idea', 'Se a > 1, scrivi a = 1 + x con x > 0: a^n ≥ 1 + nx, e il membro destro supera qualunque numero. È il motivo per cui a^n tende a infinito, nel blocco 3.'],
 ['ricorda', ['L’enunciato con l’ipotesi.', 'La base e i passaggi del passo.', 'Il punto esatto in cui serve x ≥ −1.', 'La regola del segno quando moltiplichi una disuguaglianza.', 'A che cosa serve: una crescita esponenziale sta sopra una retta.']],
 ['prova', [['Quando vale l’uguaglianza per n ≥ 2?', 'Per x = 0. Altrimenti nel passo c’è nx² > 0 che si butta via (con x ≥ −1).'], ['Stima dal basso 0,9^5 con Bernoulli.', 'x = −0,1, che è ≥ −1: 0,9^5 ≥ 1 − 0,5 = 0,5. Il valore vero è circa 0,59.'], ['Con x = −4 e n = 3 la disuguaglianza è vera?', 'No: (−3)³ = −27 e 1 − 12 = −11, quindi −27 ≥ −11 è falsa.']]]
] },

'l5-2': { domanda: 'Devi dimostrare 2^n ≥ n² per n ≥ 2026: da dove conviene partire?', pezzi: [
 ['p', 'Non da 2026. Il passo base chiederebbe di confrontare 2^2026 con 2026²: possibile, ma scomodo. Se la frase è vera già da un numero piccolo, a maggior ragione lo è da 2026. Dimostrare <b>di più</b> qui costa meno.'],
 ['h', 'La strategia: prima il passo, poi la base'],
 ['passi', 'Passo induttivo: per quali n funziona?', [['2^{n+1} = 2 · 2^n ≥ 2n²', 'ipotesi induttiva'], ['2n² ≥ (n + 1)² &nbsp; ?', 'quello che mi serve'], ['n² − 2n − 1 ≥ 0', 'porto tutto a sinistra'], ['n ≤ 1 − √2 &nbsp; oppure &nbsp; n ≥ 1 + √2', 'disequazione di secondo grado: valori esterni alle radici'], ['n ≥ 3', 'sui naturali: 1 + √2 è circa 2,41']]],
 ['p', 'Quindi le tessere si toccano da 3 in poi. Ora cerco la prima che cade, partendo da 3.'],
 ['tab', ['n', '2^n', 'n²', '2^n ≥ n² ?'], [['3', '8', '9', '<b>no</b>'], ['4', '16', '16', 'sì'], ['5', '32', '25', 'sì']]],
 ['fig', figPartenze(), 'Il passo sarebbe pronto da 3, ma la base buona è 4. Vale la partenza più in là.'],
 ['idea', 'Servono due numeri: da dove funziona il passo e da dove è vera la base. La tesi vale dal <b>più grande</b> dei due. La prof dice: comanda il più «cattivo».'],
 ['p', 'A questo punto riscrivi in ordine: «dimostro che 2^n ≥ n² per ogni n ≥ 4. Base: P(4) è 16 ≥ 16. Passo: per n ≥ 4 vale in particolare n ≥ 3, quindi 2n² ≥ (n + 1)²…». La ricerca sta in brutta copia, la dimostrazione in bella.'],
 ['p', 'E 0, 1, 2? 2^0 ≥ 0, 2^1 ≥ 1 e 2^2 ≥ 4 sono vere. La frase è falsa solo per n = 3. Non contraddice niente: sono casi isolati, da controllare a mano se la domanda è «per quali n».'],
 ['err', 'Verificare P(2), che è vera, e far partire il domino da lì. Il passo da 2 a 3 non funziona, e infatti P(3) è falsa.'],
 ['h', 'Confrontare due frazioni'],
 ['f', 'A, B, C > 0: &nbsp; ' + fr('A', 'B') + ' ≥ ' + fr('A', 'C') + ' ⇔ C ≥ B', [['a parole', 'per avere una cosa più grande serve un denominatore più <b>piccolo</b>'], ['A, B, C > 0', 'con segni diversi la regola salta']]],
 ['p', 'Sembra banale, ma nelle stime si usa di continuo e sotto pressione si sbaglia verso. Un controllo rapido: una pizza divisa in 3 dà fette più grandi che divisa in 8.'],
 ['h', 'Il fattoriale'],
 ['f', 'n! = n · (n − 1) · … · 2 · 1, &nbsp; 0! = 1', [['n!', 'i modi di mettere <b>in fila</b> n oggetti diversi (permutazioni)'], ['(n + 1)! = (n + 1) · n!', 'la relazione che userai in ogni induzione']]],
 ['p', 'Perché conta gli ordini: per il primo posto hai n scelte, per il secondo ne restano n − 1, e così via. Le lettere di ESAMI si ordinano in 5! = 120 modi. E 0! = 1 perché c’è un solo modo di mettere in fila niente; in più fa funzionare 1! = 1 · 0!.'],
 ['es', 'stesso metodo, altro confronto (costruito)', 'Da quale n in poi vale 3^n ≥ n³? Sai che il passo funziona da n = 3.', ['Perché da 3: serve 3n³ ≥ (n + 1)³, e per n = 3 è 81 ≥ 64; crescendo n il rapporto (1 + 1/n)³ diminuisce.', 'Base in n = 3: 27 ≥ 27, vera.', 'Quindi vale per ogni n ≥ 3.', 'Prima: 1 ≥ 0, 3 ≥ 1, 9 ≥ 8, tutte vere a mano.'], 'Vale per ogni n ≥ 0; l’induzione copre da 3 in poi, i primi tre casi si controllano a mano.'],
 ['ricorda', ['Perché conviene dimostrare da un n più piccolo.', 'L’ordine: prima il passo, poi la base.', 'Quale delle due partenze comanda.', 'La regola sui denominatori, con l’ipotesi sui segni.', 'Definizione di n!, 0! e il loro significato.']],
 ['prova', [['Il passo funziona da 5, la base è vera da 2. Che cosa devi verificare?', 'P(5): da lì vale tutto. Se vuoi anche 2, 3, 4 li controlli a mano.'], ['Semplifica (n + 2)!/n!.', '(n + 2)(n + 1): il fattoriale più grande si srotola finché compare n!.'], ['È vero che 1/(n + 1)² ≤ 1/n² per n ≥ 1?', 'Sì: numeratori uguali e positivi, denominatore più grande, quindi frazione più piccola.']]]
] },

'l6-1': { domanda: 'Chi cresce di più, 2^n oppure n fattoriale?', pezzi: [
 ['p', 'Tutti e due si ottengono moltiplicando. A 2^n aggiungi sempre un fattore 2, a n! un fattore che cresce: 3, 4, 5… All’inizio vince la potenza, poi il fattoriale scappa e non si fa più riprendere. La domanda della prof è: <b>per quali n</b> vale 2^n ≤ n!?'],
 ['h', 'Prima si prova con i numeri'],
 ['tab', ['n', '2^n', 'n!', '2^n ≤ n! ?'], [['0', '1', '1', 'sì'], ['1', '2', '1', '<b>no</b>'], ['2', '4', '2', '<b>no</b>'], ['3', '8', '6', '<b>no</b>'], ['4', '16', '24', 'sì'], ['5', '32', '120', 'sì']]],
 ['fig', figPunti(function (n) { return Math.pow(2, n); }, function (n) { var p = 1; for (; n > 1; n--) p *= n; return p; }, 0, 4, 28, '2^n', 'n!', 'Punti di 2 alla n e di n fattoriale per n da 0 a 4: il sorpasso avviene fra 3 e 4.', [[8, '8'], [16, '16'], [24, '24']]), 'Il sorpasso è fra 3 e 4. In n = 0 i due punti coincidono.'],
 ['p', 'Congettura: vera per n = 0 e per ogni n ≥ 4. I numeri suggeriscono, non dimostrano. Serve l’induzione.'],
 ['h', 'La dimostrazione per n ≥ 4'],
 ['passi', 'Passo induttivo', [['n = 4: &nbsp; 16 ≤ 24', 'base'], ['2^{n+1} = 2 · 2^n ≤ 2 · n!', 'ipotesi induttiva'], ['2 · n! ≤ (n + 1)! &nbsp; ?', 'quello che mi serve'], ['2 · n! ≤ (n + 1) · n!', 'srotolo il fattoriale di un passo'], ['2 ≤ n + 1 ⇔ n ≥ 1', 'semplifico n!, che è positivo: vero']]],
 ['p', 'Il passo funziona da n = 1, molto prima della base. Ma P(1), P(2), P(3) sono false: le tessere si toccano, però nessuno dà la spinta finché non arrivi a 4.'],
 ['h', 'Perché P(0) non serve a niente'],
 ['p', 'P(0) è vera, quindi la tentazione è: base in 0, passo, fine. Fai il controllo: il passo vale per n ≥ 1, quindi <b>da 0 a 1 non si passa</b>. Infatti con n = 0 chiederebbe 2 ≤ 1. Se dimentichi di annotare «n ≥ 1» finisci per dimostrare che 2 ≤ 1.'],
 ['err', 'Scrivere «il passo è vero» senza dire per quali n. Il numero da cui funziona è parte della dimostrazione, non un dettaglio.'],
 ['idea', 'Quando semplifichi, guarda sempre <b>quale condizione su n</b> resta. È quella che poi confronti con la base.'],
 ['h', 'Le tre situazioni possibili'],
 ['tab', ['caso', 'esempio', 'conclusione'], [['passo pronto prima della base', '2^n ≤ n!: passo da 1, base in 4', 'da 4'], ['base pronta prima del passo', '3^n ≥ 2n: base in 0, passo da 1', 'da 1, più 0 a mano'], ['stesso punto', 'somme: base e passo da 0', 'da 0']]],
 ['es', 'con base 3 (costruito)', 'Per quali n vale 3^n ≤ n!?', ['Provo: 3, 9, 27, 81, 243, 729, 2187 contro 1, 2, 6, 24, 120, 720, 5040.', 'Per n da 1 a 6 è falsa (729 > 720). Per n = 7 è vera: 2187 ≤ 5040.', 'Passo: 3 · n! ≤ (n + 1) · n! chiede n ≥ 2.', 'Base in 7 e passo pronto da 2: vale da 7.'], 'Per n = 0 e per ogni n ≥ 7. Più grande è la base, più tardi arriva il sorpasso, ma arriva sempre.'],
 ['int', 'Nel blocco 3 questo diventerà un limite: per qualunque a fissato, a^n/n! tende a 0. Il fattoriale batte ogni potenza con base fissa.'],
 ['ricorda', ['Per quali n vale 2^n ≤ n!.', 'Il passo con (n + 1)! = (n + 1) · n!.', 'Da dove funziona il passo e da dove la base.', 'Perché la verità di P(0) non aiuta.', 'I tre casi possibili fra passo e base.']],
 ['prova', [['P(0) è vera e il passo vale per n ≥ 1. Che cosa puoi concludere?', 'Solo P(0). Serve almeno P(1) o una base successiva.'], ['Nel passo di 2^n ≤ n! puoi semplificare n!. Perché?', 'Perché n! > 0: divido una disuguaglianza per un numero positivo.'], ['Dimostrato 2^n ≤ n! per n ≥ 4, che cosa sai di 1/n! rispetto a 1/2^n?', 'Che 1/n! ≤ 1/2^n: denominatore più grande, frazione più piccola.']]]
] },

'l6-2': { domanda: 'Come può essere più facile dimostrare una cosa più difficile?', pezzi: [
 ['p', 'Nell’induzione l’ipotesi non è solo un peso, è anche un <b>aiuto</b>: più è forte ciò che vuoi dimostrare, più è forte ciò che puoi usare nel passo. A volte la tesi giusta è troppo debole per tirarsi su da sola, e quella più forte ce la fa.'],
 ['h', 'Il tentativo che fallisce'],
 ['f', '1 + ' + fr('1', '2²') + ' + ' + fr('1', '3²') + ' + … + ' + fr('1', 'n²') + ' ≤ 2 &nbsp; per ogni n ≥ 1', [['P(n)', 'la frase da dimostrare'], ['vera?', 'sì: con n = 10 la somma è circa 1,55']]],
 ['p', 'Base: 1 ≤ 2. Passo: la somma fino a n + 1 è la somma fino a n, che è ≤ 2, più 1/(n + 1)². Quindi è ≤ 2 + 1/(n + 1)². E qui ti fermi: non c’è speranza che sia ≤ 2.'],
 ['p', 'Attenzione a che cosa hai scoperto. Non che P(n) è falsa, ma che <b>l’ipotesi «≤ 2» non basta</b>. Sapere solo che sei sotto il tetto non ti dice quanto spazio è rimasto.'],
 ['h', 'La tesi più forte'],
 ['f', 'P̂(n): &nbsp; Σ_{k=1}^{n} ' + fr('1', 'k²') + ' ≤ 2 − ' + fr('1', 'n'), [['2 − 1/n', 'un tetto che <b>si alza</b> con n, sempre sotto 2'], ['P̂(n) ⇒ P(n)', 'perché 2 − 1/n ≤ 2']]],
 ['fig', figTetto(), 'La somma resta sotto il tetto mobile, che a sua volta non supera 2. Ora sai quanto margine hai a ogni passo.'],
 ['passi', 'Passo induttivo per P̂', [['n = 1: &nbsp; 1 ≤ 2 − 1', 'base: uguaglianza'], ['Σ_{k=1}^{n+1} ' + fr('1', 'k²') + ' ≤ 2 − ' + fr('1', 'n') + ' + ' + fr('1', '(n + 1)²'), 'ipotesi induttiva più l’ultimo termine'], ['≤ 2 − ' + fr('1', 'n + 1') + ' &nbsp; ?', 'quello che mi serve'], [fr('1', '(n + 1)²') + ' ≤ ' + fr('1', 'n') + ' − ' + fr('1', 'n + 1') + ' = ' + fr('1', 'n(n + 1)'), 'riordino: il nuovo pezzo deve stare nello spazio in cui il tetto si alza'], [fr('1', 'n + 1') + ' ≤ ' + fr('1', 'n'), 'semplifico un fattore n + 1: vero']]],
 ['idea', 'Se il passo si blocca per poco, non buttare via tutto: prova a dimostrare una frase più forte con un margine scritto dentro.'],
 ['h', 'Da dove salta fuori 2 − 1/n'],
 ['p', 'Non per ispirazione. La somma con i quadrati è difficile, ma puoi ingrandire ogni termine in modo che diventi una <b>differenza</b>:'],
 ['f', fr('1', 'k²') + ' ≤ ' + fr('1', 'k(k − 1)') + ' = ' + fr('1', 'k − 1') + ' − ' + fr('1', 'k') + ' &nbsp; (k ≥ 2)', [['k(k − 1) ≤ k²', 'denominatore più piccolo, frazione più grande'], ['differenza', 'nella somma i pezzi intermedi si cancellano']]],
 ['p', 'Allora 1 + 1/4 + 1/9 + 1/16 ≤ 1 + (1 − 1/2) + (1/2 − 1/3) + (1/3 − 1/4). Si cancella tutto tranne 1 + 1 − 1/4, cioè 2 − 1/4. In generale 2 − 1/n. Questa cancellazione a catena si chiama <b>telescopica</b>, la stessa della somma dei 1/(k(k + 1)) di lezione 4.'],
 ['p', 'Volendo è già una dimostrazione completa, senza induzione. L’induzione la rende formale.'],
 ['err', 'Concludere «il passo non riesce, quindi la frase è falsa». Il fallimento di una dimostrazione non dimostra il contrario. Per dire che è falsa ti serve un n che la smentisce.'],
 ['es', 'trovare il margine (costruito)', 'Vuoi 1/2 + 1/4 + … + 1/2^n < 1 per n ≥ 1. Il passo diretto fallisce. Quale tesi più forte funziona?', ['Diretto: < 1 + 1/2^{n+1}. Non basta.', 'Guardo i valori: 1/2, 3/4, 7/8. Manca sempre 1/2^n.', 'Provo l’uguaglianza: somma = 1 − 1/2^n. Base: 1/2 = 1 − 1/2.', 'Passo: 1 − 1/2^n + 1/2^{n+1} = 1 − 1/2^{n+1}.'], 'Somma = 1 − 1/2^n, che è < 1. Un’uguaglianza è la tesi più forte possibile.'],
 ['int', 'Che le somme restino sotto 2 per ogni n vuol dire che la serie dei 1/k² converge: lo riprenderai nel blocco 7. Il valore esatto è π²/6, circa 1,645, ma non si ricava con questi strumenti.'],
 ['ricorda', ['Perché il passo con «≤ 2» si blocca.', 'L’enunciato più forte e perché implica quello debole.', 'Il passo di P̂.', 'Come si trova 2 − 1/n con le differenze.', 'Che cosa significa, e che cosa no, un passo che non riesce.']],
 ['prova', [['Perché P̂ è «più forte» di P?', 'Perché da P̂ segue P (2 − 1/n ≤ 2), mentre da P non segue P̂.'], ['Quanto vale 1/(2·3) + 1/(3·4) + 1/(4·5)?', '1/2 − 1/5 = 3/10: i pezzi intermedi si cancellano.'], ['Con 2 − 1/(n + 1) al posto di 2 − 1/n, la base sarebbe ancora vera?', 'Sì (1 ≤ 3/2), ma il passo no: chiederebbe 1/(n + 1)² ≤ 1/((n + 1)(n + 2)), cioè n + 2 ≤ n + 1.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
