/* Teoria del Blocco 2 di Analisi, prima parte · lezioni 3, 10, 11 e 12 della prof.ssa Ghisi (funzioni, proprietà, funzioni elementari e inverse).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b2_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, D = g.AnDis, PI = Math.PI;
function bolla(cx, c, n, tit) { return '<ellipse cx="' + cx + '" cy="86" rx="28" ry="50" fill="' + c + '" fill-opacity=".1" stroke="' + c + '" stroke-width="2"/>' + s(cx, 156, tit, { a: 'middle', c: c, b: 1 }); }
function alt4(i, n) { return 86 + (i - (n - 1) / 2) * (n > 3 ? 23 : 28); }
function mappa(tit, alt, A, B, fre, rossi) {
 var h = s(95, 20, tit, { a: 'middle', b: 1, g: 14 }) + bolla(42, C.p, A.length, 'A') + bolla(148, C.s, B.length, 'B');
 fre.forEach(function (f) { h += F(50, alt4(f[0], A.length), 136, alt4(f[1], B.length), C.mu); });
 A.forEach(function (a, i) { h += D.cerchio(46, alt4(i, A.length), C.p, 0, 3.5) + s(28, alt4(i, A.length) + 5, a, { a: 'middle', g: 13 }); });
 B.forEach(function (b, i) { var r = (rossi || []).indexOf(i) >= 0; h += D.cerchio(142, alt4(i, B.length), r ? C.d : C.s, 0, r ? 5 : 3.5) + s(161, alt4(i, B.length) + 5, b, { a: 'middle', g: 13, c: r ? C.d : C.tx }); });
 return T.svg(190, 164, alt, h);
}
function figFunz() { return [mappa('non iniettiva', '1 e 2 finiscono tutti e due in a: la funzione non è iniettiva.', ['1', '2', '3'], ['a', 'b'], [[0, 0], [1, 0], [2, 1]], [0]), mappa('non surgettiva', 'Nessun elemento di A arriva in c: la funzione non è surgettiva.', ['1', '2', '3'], ['a', 'b', 'c', 'd'], [[0, 0], [1, 1], [2, 3]], [2]), mappa('tutte e due: si inverte', 'Ogni elemento di B è raggiunto una volta sola.', ['1', '2', '3'], ['a', 'b', 'c'], [[0, 1], [1, 0], [2, 2]])]; }
function figComp() {
 var h = '', X = [40, 165, 290], N = [['1', '2', '3', '4'], ['a', 'b', 'c'], ['α', 'β', 'γ']], col = [C.p, C.s, C.ok], nm = ['A', 'B', 'C'];
 X.forEach(function (x, k) { h += bolla(x, col[k], N[k].length, nm[k]); });
 [[0, 0], [1, 0], [2, 1], [3, 1]].forEach(function (f) { h += F(48, alt4(f[0], 4), 153, alt4(f[1], 3), C.mu); }); [[0, 0], [1, 1], [2, 2]].forEach(function (f) { h += F(187, alt4(f[0], 3), 278, alt4(f[1], 3), C.mu); });
 X.forEach(function (x, k) { N[k].forEach(function (t, i) { var y = alt4(i, N[k].length); h += D.cerchio(x + (k ? -6 : 4), y, col[k], 0, 3.5) + s(x + (k ? 13 : -14), y + 5, t, { a: 'middle', g: 13 }); }); });
 return T.svg(330, 164, 'Prima f porta A in B, poi g porta B in C: 1 e 2 finiscono in alfa, 3 e 4 in beta.', h + s(102, 30, 'prima f', { a: 'middle', b: 1 }) + s(228, 30, 'poi g', { a: 'middle', b: 1 }));
}
function figSimm() {
 var q = function (o) { return D.piano(Object.assign({ w: 190, h: 170, x: [-2, 2], y: [-2.4, 3], nx: '', ny: '' }, o)); };
 return [q({ alt: 'Funzione pari: i valori in x e in meno x sono uguali.', curve: [{ f: function (x) { return x * x; }, c: C.p }], seg: [[-1.4, 1.96, 1.4, 1.96, C.s, 1]], punti: [[-1.4, 1.96, C.s], [1.4, 1.96, C.s]], tx: [[-1.4, '−x'], [1.4, 'x']], testi: [[0.15, -2.1, 'pari', { b: 1, c: C.p }]] }),
  q({ alt: 'Funzione dispari: i valori in x e in meno x sono opposti.', curve: [{ f: function (x) { return x * x * x / 1.5; }, c: C.p }], seg: [[-1.4, -1.83, 1.4, 1.83, C.s, 1]], punti: [[-1.4, -1.83, C.s], [1.4, 1.83, C.s]], tx: [[-1.4, '−x', 1], [1.4, 'x']], testi: [[0.15, -2.1, 'dispari', { b: 1, c: C.p }]] })];
}
function figPeriodo() { return D.piano({ w: 330, h: 120, alt: 'Modulo del seno: archi tutti uguali che si ripetono ogni pi greco.', x: [-4, 7], y: [-0.7, 1.7], ny: '', curve: [{ f: function (x) { return Math.abs(Math.sin(x)); }, c: C.mu }, { f: function (x) { return Math.abs(Math.sin(x)); }, da: 0, a: PI, c: C.ok, w: 4 }], tx: [[-PI, '−π'], [PI, 'π'], [2 * PI, '2π']], testi: [[0.35, 1.3, 'basta questo pezzo', { c: C.ok, b: 1 }]] }); }
function figRette() {
 var f = function (x) { return x * x * x / 3 - x; };
 return D.piano({ w: 330, h: 210, alt: 'Curva tagliata da due rette orizzontali: una la incontra una volta, l’altra tre volte.', x: [-3, 3], y: [-2, 2.4], curve: [{ f: f, c: C.p }, { f: function () { return 0.35; }, c: C.d, tr: 1, w: 2 }, { f: function () { return 1.5; }, c: C.ok, tr: 1, w: 2 }], punti: [[-1.52, 0.35, C.d], [-0.365, 0.35, C.d], [1.885, 0.35, C.d], [2.236, 1.5, C.ok]], testi: [[-2.95, 1.62, 'y = 1,5: una volta', { c: C.ok, b: 1 }], [0.15, 0.5, 'tre volte', { c: C.d, b: 1 }]] });
}
function figRadice() { return D.piano({ w: 330, h: 230, alt: 'Grafici di x al quadrato e della radice, simmetrici rispetto alla retta y uguale x.', x: [-0.5, 4.1], y: [-0.5, 2.7], tx: [[1, '1']], ty: [[1, '1']], curve: [{ f: function (x) { return x; }, c: C.mu, tr: 1, w: 1.5 }, { f: function (x) { return x * x; }, da: 0, c: C.p }, { f: function (x) { return Math.sqrt(x); }, da: 0, c: C.s }], punti: [[1, 1, C.ok], [1.5, 2.25, C.p], [2.25, 1.5, C.s]], testi: [[0.75, 2.35, 'x²', { c: C.p, b: 1 }], [3.4, 1.55, '√x', { c: C.s, b: 1 }], [2.75, 2.45, 'y = x', { c: C.mu }]] }); }
function figPotenze() { return D.piano({ w: 330, h: 220, alt: 'x al quadrato, x alla quarta e radice per x positivo: si incrociano tutte in 1.', x: [-0.12, 1.6], y: [-0.2, 2], tx: [[1, '1']], ty: [[1, '1']], seg: [[1, 0, 1, 1, C.mu, 1], [0, 1, 1, 1, C.mu, 1]], curve: [{ f: Math.sqrt, da: 0, c: C.s }, { f: function (x) { return x * x; }, da: 0, c: C.p }, { f: function (x) { return Math.pow(x, 4); }, da: 0, c: C.d }], punti: [[1, 1, C.ok]], testi: [[1.12, 1.88, 'x⁴', { c: C.d, b: 1, a: 'end' }], [1.4, 1.75, 'x²', { c: C.p, b: 1 }], [1.42, 1.05, '√x', { c: C.s, b: 1 }]] }); }
function figExp() { return D.piano({ w: 330, h: 250, alt: 'Esponenziale di base 2, la sua simmetrica di base un mezzo, e il logaritmo in base 2.', x: [-3.4, 4.4], y: [-2.6, 4], tx: [[1, '1']], ty: [[1, '1', 1]], curve: [{ f: function (x) { return Math.pow(2, x); }, c: C.p }, { f: function (x) { return Math.pow(2, -x); }, c: C.d, tr: 1 }, { f: function (x) { return x > 0 ? Math.log2(x) : NaN; }, da: 0.01, c: C.s }], punti: [[0, 1, C.ok], [1, 0, C.s]], testi: [[1.95, 3.5, '2^x', { c: C.p, b: 1 }], [-3.3, 3.5, '(1/2)^x', { c: C.d, b: 1 }], [2.6, 0.75, 'log₂ x', { c: C.s, b: 1 }]] }); }
function figSeno() {
 var h = PI / 2; return D.piano({ w: 330, h: 150, alt: 'Grafico del seno con evidenziato il tratto da meno pi mezzi a pi mezzi, dove è crescente.', x: [-3.6, 6.8], y: [-1.7, 1.7], tx: [[-h, '−π/2', 1], [h, 'π/2'], [PI, 'π', 1], [2 * PI, '2π']], curve: [{ f: Math.sin, c: C.mu }, { f: Math.sin, da: -h, a: h, c: C.ok, w: 4 }], punti: [[h, 1, C.ok], [-h, -1, C.ok]], testi: [[2.3, 1.25, 'si inverte qui', { c: C.ok, b: 1 }]] });
}
function figInverse() {
 var h = PI / 2; return [D.piano({ w: 190, h: 200, alt: 'Grafico dell’arcoseno.', x: [-1.9, 1.9], y: [-2, 2.1], tx: [[-1, '−1', 1], [1, '1']], ty: [[h, 'π/2'], [-h, '−π/2', 1]], nx: '', ny: '', curve: [{ f: Math.asin, da: -1, a: 1, c: C.p }], punti: [[1, h, C.p], [-1, -h, C.p]], testi: [[0.15, -1.1, 'arcsen', { c: C.p, b: 1 }]] }),
  D.piano({ w: 190, h: 200, alt: 'Grafico dell’arcocoseno.', x: [-1.9, 1.9], y: [-0.6, 3.6], tx: [[-1, '−1'], [1, '1']], ty: [[PI, 'π', 1]], nx: '', ny: '', curve: [{ f: Math.acos, da: -1, a: 1, c: C.s }], punti: [[1, 0, C.s], [-1, PI, C.s]], testi: [[0.35, 2.1, 'arccos', { c: C.s, b: 1 }]] }),
  D.piano({ w: 190, h: 200, alt: 'Grafico dell’arcotangente fra due rette orizzontali.', x: [-6, 6], y: [-2.1, 2.1], nx: '', ny: '', ty: [[h, ''], [-h, '']], curve: [{ f: function () { return h; }, c: C.mu, tr: 1, w: 1.5 }, { f: function () { return -h; }, c: C.mu, tr: 1, w: 1.5 }, { f: Math.atan, c: C.ok }], testi: [[1, 0.45, 'arctg', { c: C.ok, b: 1 }], [-5.8, 1.72, 'π/2', { g: 13 }], [2.6, -1.4, '−π/2', { g: 13 }]] })];
}
function figModuli() {
 var q = function (f, t, c, alt) { return D.piano({ w: 190, h: 160, alt: alt, x: [-6.5, 8.5], y: [-5.5, 6.5], nx: '', ny: '', tx: [[4, '4', t === '|f(x)|' ? 0 : 0]], curve: [{ f: function (x) { return x - 4; }, c: C.mu, tr: 1, w: 1.5 }, { f: f, c: c }], testi: [[-6.2, 5.6, t, { c: c, b: 1 }]] }); };
 return [q(function (x) { return Math.abs(x - 4); }, '|f(x)|', C.p, 'Modulo di x meno 4: la parte sotto l’asse x è ribaltata sopra.'), q(function (x) { return Math.abs(x) - 4; }, 'f(|x|)', C.s, 'Modulo di x, meno 4: la parte destra è copiata a sinistra.')];
}

SITO.teoria('analisi', 'b2', {
'l3': { filo: 'Una funzione non è una formula: è una macchina che prende un elemento e ne restituisce <b>uno solo</b>. La lezione 3 fissa le parole: dominio, codominio, iniettiva, surgettiva, inversa. Tutto il resto del blocco è usarle su funzioni vere.' },
'l10': { filo: 'Prima di fare conti su una funzione conviene guardarle la faccia: è simmetrica? Si ripete? Sale sempre? Ogni risposta «sì» ti regala metà del lavoro. La lezione 10 dà le definizioni e insegna a leggerle dal grafico.' },
'l11': { filo: 'Potenze, radici, esponenziali, logaritmi. Li conosci già: qui li riguardi con le parole nuove. La domanda che torna ogni volta è una sola: <b>su quale pezzo</b> la funzione è invertibile, e chi è l’inversa?' },
'l12': { filo: 'Seno, coseno e tangente si ripetono all’infinito, quindi non sono invertibili. Eppure arcsen, arccos e arctg esistono: si ottengono tenendo <b>un pezzo solo</b> del grafico. Nella seconda parte: quando puoi «togliere f» da un’equazione, e come si sposta un grafico.' },

'l3-1': { domanda: 'La funzione n → 2n è surgettiva?', pezzi: [
 ['p', 'Domanda a trabocchetto: <b>non si può rispondere</b>. Da ℕ a ℕ non lo è, perché nessun naturale raddoppiato dà 3. Da ℕ ai numeri pari lo è. Stessa regola, risposta diversa: vuol dire che la regola da sola non è la funzione.'],
 ['h', 'Tre cose, non una'],
 ['p', 'Una funzione f: A → B è fatta di un insieme di partenza A (<b>dominio</b>), un insieme di arrivo B (<b>codominio</b>) e un modo di passare dal primo al secondo. La condizione è una: a <b>ogni</b> a ∈ A va associato <b>un solo</b> elemento di B.'],
 ['ul', ['Due elementi di A possono finire nello stesso b: è permesso.', 'Un elemento di A non può avere due immagini: vietato.', 'Un elemento di B può restare senza frecce: è permesso.']],
 ['fig', figFunz(), 'In rosso il guaio: un elemento raggiunto due volte, oppure mai. Nel terzo disegno non succede né l’uno né l’altro.'],
 ['h', 'Iniettiva'],
 ['p', 'Vuol dire che punti diversi vanno in posti diversi: nessuna collisione.'],
 ['f', 'a₁ ≠ a₂ ⇒ f(a₁) ≠ f(a₂)<br>f(a₁) = f(a₂) ⇒ a₁ = a₂', [['prima riga', 'è l’idea'], ['seconda riga', 'dice la stessa cosa (è la contronominale) ed è quella comoda nei conti: parti da un’uguaglianza']]],
 ['tab', ['vuoi mostrare che', 'devi fare'], [['è iniettiva', 'una dimostrazione per <b>tutte</b> le coppie: da f(a₁) = f(a₂) arrivi a a₁ = a₂'], ['non è iniettiva', '<b>un esempio</b>: due punti diversi con la stessa immagine']]],
 ['p', 'Gli esempi della prof: n → 2n da ℕ a ℕ è iniettiva, perché 2n = 2m dà n = m. Invece z → z² da ℤ a ℕ non lo è: f(−1) = f(1) = 1, e con questo hai finito.'],
 ['h', 'Immagine e surgettiva'],
 ['f', 'f(A) = {b ∈ B : esiste a ∈ A con f(a) = b}', [['f(A)', 'immagine di f, scritta anche Im f: gli elementi di B raggiunti da qualcuno'], ['surgettiva', 'f(A) = B: sono raggiunti tutti']]],
 ['p', 'L’immagine sta sempre dentro B, ma può essere più piccola. Se decidi di prendere come codominio proprio l’immagine, la funzione diventa surgettiva d’ufficio. Per questo la surgettività dipende dal codominio che scegli.'],
 ['es', 'le due domande su una funzione (costruito)', 'f: ℤ → ℤ, f(n) = 5n + 2. È iniettiva? È surgettiva?', ['Iniettiva: 5n + 2 = 5m + 2 dà 5n = 5m, quindi n = m. Sì.', 'Surgettiva: dato b intero, cerco n con 5n + 2 = b, cioè n = (b − 2)/5.', 'Deve essere intero, e non sempre lo è: per b = 0 viene −2/5. Quindi 0 non è raggiunto.'], 'Iniettiva, non surgettiva. Da ℝ a ℝ la stessa formula sarebbe tutte e due le cose.'],
 ['err', 'Negare male «iniettiva». «f(a₁) ≠ f(a₂) per certi a₁, a₂» non prova niente. Per smentirla ti serve una coppia con a₁ ≠ a₂ e f(a₁) = f(a₂).'],
 ['idea', 'Per la surgettività risolvi f(a) = b con b fisso e a incognita. Se trovi sempre almeno una soluzione <b>dentro A</b>, è surgettiva. Se ne trovi al più una, è iniettiva.'],
 ['ricorda', ['Le tre cose che formano una funzione.', 'La condizione sulla regola: ogni a, un solo b.', 'Iniettiva nelle due forme.', 'Immagine e surgettiva.', 'Che cosa serve per dimostrare e che cosa per smentire.']],
 ['prova', [['Un registro che a ogni studente associa la sua data di nascita: è una funzione? È iniettiva?', 'Sì, ogni studente ha una sola data. Iniettiva solo se non ci sono due nati lo stesso giorno.'], ['x → x² da ℝ a [0, +∞[: che proprietà ha?', 'Surgettiva (ogni b ≥ 0 è il quadrato di √b), non iniettiva: (−2)² = 2².'], ['Se A ha 5 elementi e B ne ha 3, f: A → B può essere iniettiva?', 'No: 5 frecce su 3 bersagli, almeno due finiscono nello stesso posto.']]]
] },

'l3-2': { domanda: 'Quando si può tornare indietro?', pezzi: [
 ['h', 'Controimmagine: si calcola sempre'],
 ['p', 'Prendi un pezzo E del codominio e chiedi: <b>chi ci finisce dentro?</b> La risposta è un insieme di elementi di A.'],
 ['f', 'f⁻¹(E) = {a ∈ A : f(a) ∈ E}', [['E ⊆ B', 'un insieme, non un elemento'], ['f⁻¹(E)', 'controimmagine: un sottoinsieme di A, che può anche essere vuoto']]],
 ['p', 'Con f(x) = x² su ℝ: f⁻¹({4}) = {−2, 2} e f⁻¹({−1}) = ∅. La funzione non è invertibile, eppure la controimmagine c’è. Il simbolo è lo stesso dell’inversa, l’oggetto no.'],
 ['h', 'Composizione: una dopo l’altra'],
 ['fig', figComp(), 'g∘f va da A a C saltando il passaggio intermedio: 1 → α, 2 → α, 3 → β, 4 → β.'],
 ['f', '(g∘f)(x) = g(f(x))', [['g∘f', 'si legge «g composto f»; agisce per prima quella scritta <b>a destra</b>, cioè la più vicina a x'], ['ha senso se', 'i valori di f stanno nel dominio di g']]],
 ['p', 'Con f(n) = 2n e g(k) = k²: g(f(n)) = (2n)² = 4n², mentre f(g(k)) = 2k². L’ordine conta. E non sempre si può comporre: √x dopo x − 5 ha senso solo per x ≥ 5.'],
 ['h', 'Inversa'],
 ['p', 'f: A → B è <b>invertibile</b> se esiste g: B → A che annulla l’effetto di f, in tutti e due i sensi.'],
 ['f', 'g(f(a)) = a per ogni a ∈ A<br>f(g(b)) = b per ogni b ∈ B', [['g', 'se esiste è una sola e si scrive f⁻¹'], ['in breve', 'g∘f = I_A e f∘g = I_B, dove I è la funzione identità: lascia tutto dov’è']]],
 ['p', '<b>Teorema.</b> f è invertibile se e solo se è iniettiva e surgettiva. Guarda le frecce al contrario: se un b è senza frecce, da lì non sai dove tornare (manca la surgettività). Se un b ne riceve due, non sai quale scegliere (manca l’iniettività). Se ogni b ne riceve esattamente una, la giri e hai fatto.'],
 ['passi', 'La dimostrazione in quattro righe', [['f(a₁) = f(a₂) ⇒ g(f(a₁)) = g(f(a₂)) ⇒ a₁ = a₂', 'se g esiste, f è iniettiva'], ['dato b, prendo a = g(b): f(a) = b', 'se g esiste, f è surgettiva'], ['dato b, esiste a con f(a) = b, ed è unico', 'viceversa: surgettiva dà «esiste», iniettiva dà «unico»'], ['pongo g(b) = a', 'è una funzione vera e inverte f']]],
 ['es', 'trovare un’inversa (costruito)', 'Inverti f(x) = (x + 1)/(x − 2), definita per x ≠ 2.', ['Scrivo y = (x + 1)/(x − 2) e risolvo rispetto a x.', 'y(x − 2) = x + 1, cioè xy − x = 2y + 1.', 'x(y − 1) = 2y + 1, quindi x = (2y + 1)/(y − 1), con y ≠ 1.'], 'f⁻¹(y) = (2y + 1)/(y − 1). Controllo: f(3) = 4 e f⁻¹(4) = 9/3 = 3. Il valore 1 è quello che f non prende mai.'],
 ['err', 'Confondere f⁻¹(x) con 1/f(x). La prima è la <b>funzione inversa</b>, il secondo è il <b>reciproco</b>. Per x³: l’inversa è ∛x, il reciproco è 1/x³.'],
 ['p', 'Un’ultima definizione che userai sempre: il <b>grafico</b> di f è l’insieme delle coppie (a, f(a)) con a ∈ A. È un sottoinsieme di A × B, quel prodotto cartesiano visto nel blocco 1.'],
 ['ricorda', ['Che cos’è f⁻¹(E) e perché esiste sempre.', 'In g∘f chi agisce per prima.', 'Le due uguaglianze dell’inversa.', 'Il teorema: invertibile = iniettiva + surgettiva.', 'Inversa e reciproco: differenza.']],
 ['prova', [['Con f(x) = 3x − 1, quanto fa f⁻¹(f(17))?', '17, senza conti: l’inversa annulla f.'], ['Se f e g sono iniettive, g∘f lo è?', 'Sì: g(f(a₁)) = g(f(a₂)) dà f(a₁) = f(a₂), che dà a₁ = a₂.'], ['f⁻¹({0, 1}) per f(x) = |x|?', '{−1, 0, 1}: tutti i punti che finiscono in 0 o in 1.']]]
] },

'l10-1': { domanda: 'Quanto grafico ti basta per conoscerlo tutto?', pezzi: [
 ['p', 'Dipende. Se la funzione è simmetrica te ne basta metà. Se si ripete te ne basta un pezzo. Queste due fortune hanno un nome: parità e periodicità.'],
 ['h', 'Pari e dispari'],
 ['f', 'pari: f(−x) = f(x) &nbsp; per ogni x<br>dispari: f(−x) = −f(x) &nbsp; per ogni x', [['pari', 'x², x⁴, cos x, |x|: il grafico è simmetrico rispetto all’asse y'], ['dispari', 'x, x³, sen x, tg x: simmetrico rispetto all’origine']]],
 ['fig', figSimm(), 'A sinistra x e −x stanno alla stessa altezza. A destra stanno ad altezze opposte, e il segmento che li unisce passa per l’origine.'],
 ['p', 'Per parlarne serve che, se c’è x, ci sia anche −x: il dominio deve essere <b>simmetrico</b> rispetto a 0. Su [0, 3] la domanda «è pari?» non ha senso.'],
 ['p', 'Una dispari definita in 0 vale 0 lì. Metti x = 0: f(−0) = −f(0), ma −0 è 0, quindi f(0) = −f(0) e 2f(0) = 0. È un controllo rapido: se f(0) = 1, dispari non è.'],
 ['tab', ['prodotto', 'risultato', 'come i segni'], [['pari · pari', 'pari', '+ · + = +'], ['pari · dispari', 'dispari', '+ · − = −'], ['dispari · dispari', 'pari', '− · − = +']]],
 ['p', 'Pari e dispari non sono l’una il contrario dell’altra, come nei numeri interi. La maggior parte delle funzioni non è <b>né</b> l’una <b>né</b> l’altra: x + 1, per esempio. E una sola è tutte e due: la funzione che vale sempre 0.'],
 ['h', 'Periodiche'],
 ['f', 'f(x + T) = f(x) &nbsp; per ogni x ∈ ℝ, con T ≠ 0', [['T', 'periodo: di quanto ti sposti per ritrovare lo stesso disegno'], ['kT', 'con k intero diverso da 0: anche questo è un periodo']]],
 ['fig', figPeriodo(), '|sen x|: conosciuto l’arco verde, il resto è una copia.'],
 ['p', 'Il passaggio da T a kT è solo ripetizione: f(x + 2T) = f((x + T) + T) = f(x + T) = f(x). Quindi «il» periodo non è unico, e di solito si cerca il <b>più piccolo positivo</b>. Le costanti hanno ogni periodo, e per loro il più piccolo non esiste.'],
 ['es', 'riconoscere la simmetria (costruito)', 'Studia la parità di f(x) = x³/(x² + 1) e di h(x) = x³ + x².', ['f(−x) = (−x)³/((−x)² + 1) = −x³/(x² + 1) = −f(x): dispari.', 'Per h provo un numero: h(1) = 2 e h(−1) = −1 + 1 = 0.', '0 non è né 2 né −2.'], 'f è dispari; h non è né pari né dispari.'],
 ['err', 'Decidere dalla formula senza calcolare f(−x). x² con l’esponente pari è pari, ma x² − 2x no: basta un termine dispari a rovinare tutto. E |x − 4| non è pari, anche se c’è un modulo.'],
 ['idea', 'Per dire <b>sì</b> servono le lettere: f(−x) per x qualunque. Per dire <b>no</b> basta un numero.'],
 ['ricorda', ['Le due definizioni e le due simmetrie.', 'La condizione sul dominio.', 'Perché una dispari vale 0 in 0.', 'Definizione di periodo e perché anche kT va bene.', 'Quanto grafico basta in ognuno dei tre casi.']],
 ['prova', [['x·cos x è pari o dispari?', 'Dispari: dispari per pari. Infatti (−x)·cos(−x) = −x·cos x.'], ['f ha periodo 4 e f(1) = 7. Quanto vale f(21)?', '7, perché 21 = 1 + 5 · 4.'], ['f è dispari e f(3) = −2. Quanto vale f(−3) + f(0)?', '2 + 0 = 2.']]]
] },

'l10-2': { domanda: 'Come si vede da un grafico se una funzione è invertibile?', pezzi: [
 ['p', 'Con un righello orizzontale. Fallo scorrere dal basso verso l’alto e conta quante volte tocca il grafico. Prima però servono le parole giuste per dire «sale».'],
 ['h', 'Monotonia'],
 ['tab', ['se x < y allora', 'f si dice', 'nel grafico'], [['f(x) < f(y)', 'strettamente crescente', 'sale sempre'], ['f(x) ≤ f(y)', 'debolmente crescente', 'sale o resta piatta'], ['f(x) > f(y)', 'strettamente decrescente', 'scende sempre'], ['f(x) ≥ f(y)', 'debolmente decrescente', 'scende o resta piatta']]],
 ['p', '«Monotona» vuol dire che è di uno di questi tipi, <b>sempre lo stesso</b> su tutto il dominio. Chi è strettamente crescente lo è anche debolmente. Il contrario è falso: un tratto piatto rovina la stretta. La prof insiste: «crescente» da solo non si dice, va specificato debolmente o strettamente.'],
 ['h', 'Strettamente monotona ⇒ iniettiva'],
 ['passi', 'Dimostrazione (caso crescente)', [['prendo x ≠ y nel dominio', 'due punti diversi qualunque'], ['uno è più piccolo: diciamo x < y', 'se è il contrario scambio i nomi'], ['f(x) < f(y)', 'perché f è strettamente crescente'], ['quindi f(x) ≠ f(y)', 'è la definizione di iniettiva']]],
 ['p', 'Con «debolmente» il terzo passaggio dà solo ≤, e l’uguale non è escluso. La freccia opposta è falsa: 1/x (con f(0) = 0 aggiunto) è iniettiva su ℝ ma non è monotona. Scende a sinistra, scende a destra, ma da −1 a 1 il valore passa da −1 a 1, cioè sale.'],
 ['h', 'Il righello'],
 ['fig', figRette(), 'La retta rossa tocca in tre punti: f non è iniettiva. Tutte le rette toccano almeno una volta: f è surgettiva da ℝ a ℝ.'],
 ['tab', ['ogni retta y = b tocca il grafico', 'allora f è'], [['al più una volta', 'iniettiva'], ['almeno una volta', 'surgettiva'], ['esattamente una volta', 'invertibile']]],
 ['p', 'Il motivo: le ascisse dei punti di incontro con y = b sono proprio le soluzioni di f(x) = b.'],
 ['p', 'Due conseguenze immediate su tutto ℝ. Una funzione <b>pari</b> non è mai iniettiva, perché f(−1) = f(1). Una <b>periodica</b> nemmeno, perché f(0) = f(T). Di una dispari invece non puoi dire niente a priori: x³ è iniettiva, sen x no.'],
 ['h', 'Se dominio e codominio non sono ℝ'],
 ['p', 'Con f: A → B cambi due cose: tieni solo la parte di grafico <b>sopra A</b>, e muovi il righello solo fra le altezze <b>che stanno in B</b>. Tutto il resto non esiste.'],
 ['es', 'stesso grafico, domini diversi (costruito)', 'f(x) = x² da [0, 2] a [0, 9]. È iniettiva? È surgettiva?', ['Su [0, 2] la parabola sale sempre: ogni retta tocca al più una volta. Iniettiva.', 'I valori vanno da 0 a 4.', 'La retta y = 5 ha 5 ∈ [0, 9] ma non tocca: f(x) = 5 chiederebbe x = √5, circa 2,24, fuori da [0, 2].'], 'Iniettiva, non surgettiva. Con codominio [0, 4] sarebbe invertibile.'],
 ['err', 'Contare anche le intersezioni che stanno fuori dal dominio. La retta y = 1 taglia x² in due punti, ma se il dominio è [0, 2] il punto x = −1 non c’è.'],
 ['idea', 'Prima di usare il righello, cancella (anche a mente) la parte di grafico che non sta sopra il dominio.'],
 ['ricorda', ['Le quattro definizioni di monotonia.', 'Quale implica quale.', 'La dimostrazione: stretta monotonia dà iniettività.', 'La prova delle rette orizzontali.', 'Che cosa cambia con f: A → B.']],
 ['prova', [['Una funzione costante è monotona?', 'Sì, debolmente: è debolmente crescente e anche debolmente decrescente.'], ['f strettamente crescente e g strettamente decrescente: g∘f?', 'Strettamente decrescente: x < y dà f(x) < f(y), che dà g(f(x)) > g(f(y)).'], ['cos x da [0, π] a [−1, 1] è invertibile?', 'Sì: scende sempre da 1 a −1, ogni altezza è presa una volta sola.']]]
] },

'l11-1': { domanda: 'Perché √(x²) non è x?', pezzi: [
 ['p', 'Prova con x = −3: (−3)² = 9 e √9 = 3. Sei partito da −3 e tornato a 3. La radice non poteva saperlo: quando ha visto 9, il segno era già sparito. Il quadrato <b>perde</b> il segno perché non è iniettivo.'],
 ['f', '√(x²) = |x|', [['x ≥ 0', 'allora viene x'], ['x < 0', 'allora viene −x, che è positivo']]],
 ['h', 'Il quadrato: tre versioni'],
 ['tab', ['x² vista come', 'iniettiva', 'surgettiva'], [['ℝ → ℝ', 'no', 'no'], ['ℝ → [0, +∞[', 'no', 'sì'], ['[0, +∞[ → [0, +∞[', '<b>sì</b>', '<b>sì</b>']]],
 ['p', 'Solo l’ultima si inverte, e la sua inversa è √x, che va da [0, +∞[ a [0, +∞[. La radice quindi è sempre ≥ 0: non è una scelta di stile, è il dominio che abbiamo tenuto. Anche lei è strettamente crescente: l’inversa conserva il tipo di monotonia.'],
 ['fig', figRadice(), 'Se (1,5; 2,25) sta sul grafico di x², allora (2,25; 1,5) sta su quello di √x. Scambiare le coordinate è riflettere rispetto a y = x.'],
 ['p', 'Questa riflessione vale per <b>ogni</b> funzione e la sua inversa: b = f(a) è la stessa frase di a = f⁻¹(b), quindi nelle coppie si scambiano i posti.'],
 ['h', 'Potenze pari e potenze dispari'],
 ['tab', ['', 'x², x⁴, x⁶, …', 'x³, x⁵, x⁷, …'], [['simmetria', 'pari', 'dispari'], ['su ℝ', 'né iniettiva né surgettiva', 'strettamente crescente, invertibile'], ['radice definita per', 'x ≥ 0', 'ogni x reale'], ['esempio', '⁴√(−1) non esiste in ℝ', '∛(−8) = −2']]],
 ['h', 'Chi sta sopra?'],
 ['fig', figPotenze(), 'Fra 0 e 1 l’ordine è x⁴ < x² < √x. Dopo 1 si ribalta. In 0 e in 1 valgono tutte uguale.'],
 ['p', 'Il motivo sta in una moltiplicazione. Se 0 < x < 1, moltiplicare per x rimpicciolisce: ogni potenza in più è più piccola della precedente. Se x > 1 ingrandisce. Lo ritroverai nei limiti: vicino a 0 comandano le potenze basse, all’infinito quelle alte.'],
 ['es', 'il segno che ricompare (costruito)', 'Semplifica √(x² − 6x + 9) per x < 3.', ['x² − 6x + 9 = (x − 3)².', '√((x − 3)²) = |x − 3|.', 'Per x < 3 la parentesi è negativa: |x − 3| = 3 − x.'], '3 − x. Controllo con x = 1: √4 = 2 e 3 − 1 = 2.'],
 ['err', 'Scrivere √(x²) = x, oppure √(x²) = ±x. La radice è <b>un</b> numero, ed è ≥ 0. Il ± compare quando risolvi x² = 9, che è un’equazione: lì cerchi tutti gli x.'],
 ['h', 'Attenzione agli esponenti frazionari'],
 ['p', 'La lezione distingue x^{2/3}, definita solo per x ≥ 0, da (x²)^{1/3} = ∛(x²), definita per ogni x. Per x ≥ 0 coincidono. È una <b>convenzione</b>: un esponente non intero vuole base positiva. Altrove puoi trovarla diversa, qui usa questa.'],
 ['ricorda', ['√(x²) = |x| e perché.', 'Su quali insiemi x² è invertibile.', 'Come si ottiene il grafico dell’inversa.', 'Pari contro dispari: simmetria, iniettività, radici.', 'L’ordine delle potenze prima e dopo 1.']],
 ['prova', [['√((−5)²) e (√5)²?', 'Tutti e due 5. Invece (√(−5))² non ha senso in ℝ.'], ['Per 0 < x < 1, chi è più grande fra x³ e ∛x?', '∛x: l’esponente 1/3 è più piccolo di 3. Prova con 1/8: 1/512 contro 1/2.'], ['Quante soluzioni ha x⁵ = −32?', 'Una, x = −2: la potenza quinta è invertibile su ℝ.']]]
] },

'l11-2': { domanda: 'A quale esponente devo elevare 2 per avere 10?', pezzi: [
 ['p', '2³ = 8 è poco, 2⁴ = 16 è troppo: sta fra 3 e 4. Quel numero si chiama log₂ 10 e vale circa 3,32. Il logaritmo è questo: la risposta alla domanda «quale esponente?», cioè l’inversa dell’esponenziale.'],
 ['h', 'L’esponenziale a^x'],
 ['p', 'La base a è fissa, positiva e diversa da 1. L’esponente x varia in tutto ℝ. È il contrario delle potenze, dove l’esponente è fisso: in x² varia la base, in 2^x varia l’esponente.'],
 ['tab', ['', 'a > 1 (2^x)', '0 < a < 1 ((1/2)^x)'], [['segno', 'sempre positivo', 'sempre positivo'], ['in x = 0', 'vale 1', 'vale 1'], ['monotonia', 'strettamente crescente', 'strettamente <b>decrescente</b>'], ['immagine', ']0, +∞[', ']0, +∞[']]],
 ['fig', figExp(), 'Azzurra 2^x, tratteggiata (1/2)^x, gialla log₂ x. Le prime due sono specchiate rispetto all’asse y, la prima e la terza rispetto a y = x.'],
 ['p', 'Lo specchio fra le due esponenziali è un conto di una riga: (1/2)^x = 2^{−x}. Per questo basta conoscere le basi maggiori di 1.'],
 ['p', 'Fra basi diverse: 2^x, 3^x e 4^x passano tutte da (0, 1). A destra di 0 la base più grande sta sopra, a sinistra sta sotto: 4^{−1} = 1/4 è minore di 2^{−1} = 1/2.'],
 ['h', 'Il logaritmo'],
 ['p', 'Da ℝ a ℝ l’esponenziale non è surgettiva, perché non tocca mai 0 né i negativi. Con codominio ]0, +∞[ è iniettiva e surgettiva, quindi si inverte.'],
 ['f', 'y = log<sub>a</sub> x &nbsp; ⇔ &nbsp; a^y = x', [['dominio', ']0, +∞[: è l’immagine di a^x'], ['immagine', 'ℝ: è il dominio di a^x'], ['monotonia', 'la stessa di a^x: cresce se a > 1, decresce se 0 < a < 1']]],
 ['p', 'Le proprietà dei logaritmi sono quelle delle potenze lette al contrario. a^{p+q} = a^p · a^q diventa: il logaritmo di un prodotto è la somma dei logaritmi.'],
 ['f', 'log<sub>a</sub>(xy) = log<sub>a</sub> x + log<sub>a</sub> y<br>log<sub>a</sub>(x^p) = p log<sub>a</sub> x', [['x, y > 0', 'ipotesi da non dimenticare'], ['log senza base', 'in Analisi è in base e']]],
 ['int', 'Le due regole di calcolo non sono scritte nella lezione, che le dà per note. Sono qui perché servono in quasi tutti gli esercizi.'],
 ['h', 'La trappola degli esponenti impilati'],
 ['f', '2^{x²} ≠ (2^x)² = 2^{2x}', [['2^{x²}', 'prima fai x², poi elevi 2 a quel numero'], ['(2^x)²', 'prima 2^x, poi il quadrato: gli esponenti si moltiplicano']]],
 ['p', 'Con x = 3: 2^9 = 512 da una parte, 8² = 64 dall’altra. Senza parentesi si legge sempre dall’alto.'],
 ['es', 'invertire un’esponenziale (costruito)', 'Trova l’inversa di f(x) = 3 · 2^x − 1 e il suo dominio.', ['y = 3 · 2^x − 1, quindi 2^x = (y + 1)/3.', 'x = log₂((y + 1)/3).', 'L’argomento deve essere positivo: y > −1, che è proprio l’immagine di f.'], 'f⁻¹(y) = log₂((y + 1)/3) per y > −1. Controllo: f(1) = 5 e log₂(6/3) = 1.'],
 ['err', 'Pensare che a^x diventi negativo per x negativo. 2^{−3} è 1/8, non −8: piccolo, ma positivo.'],
 ['ricorda', ['Segno, valore in 0 e immagine di a^x.', 'Che cosa cambia fra a > 1 e 0 < a < 1.', 'Dominio, immagine e monotonia del logaritmo.', '(1/2)^x = 2^{−x}.', '2^{x²} non è (2^x)².']],
 ['prova', [['Quanto vale il logaritmo in base 1/2 di 8?', '−3, perché (1/2)^{−3} = 8.'], ['log₂ x < 0: per quali x?', '0 < x < 1. Il limite 0 viene dal dominio.'], ['Risolvi 3^{2x} = 27.', '3^{2x} = 3³ e l’esponenziale è iniettiva: 2x = 3, x = 3/2.']]]
] },

'l12-1': { domanda: 'Perché arcsen(sen(2π/3)) non fa 2π/3?', pezzi: [
 ['p', 'sen(2π/3) = √3/2. Ora chiedi: quale angolo ha seno √3/2? Ce ne sono infiniti: π/3, 2π/3, π/3 + 2π, … L’arcoseno ne deve scegliere <b>uno</b>, e la scelta è stata fatta una volta per tutte: quello in [−π/2, π/2]. Risposta: π/3.'],
 ['h', 'Tenere un pezzo solo'],
 ['fig', figSeno(), 'Su tutto ℝ il seno non è iniettivo. Sul tratto verde sale da −1 a 1, prendendo ogni valore una volta sola.'],
 ['p', 'Il seno come funzione da ℝ a ℝ ha periodo 2π, è dispari, non è iniettivo e non è surgettivo. Ristretto a [−π/2, π/2] e con codominio [−1, 1] diventa invertibile. L’inversa si chiama <b>arcsen</b>: «l’angolo di quel tratto che ha questo seno».'],
 ['tab', ['', 'dominio', 'immagine', 'monotonia'], [['arcsen', '[−1, 1]', '[−π/2, π/2]', 'crescente'], ['arccos', '[−1, 1]', '[0, π]', '<b>decrescente</b>'], ['arctg', 'ℝ', ']−π/2, π/2[', 'crescente']]],
 ['p', 'In tabella la monotonia è sempre quella stretta. Per il coseno non si può usare lo stesso tratto del seno, perché lì è pari: cos(−π/3) = cos(π/3). Si prende [0, π], dove scende da 1 a −1. Per la tangente, un ramo solo: ]−π/2, π/2[, estremi esclusi perché lì non è definita.'],
 ['fig', figInverse(), 'arcsen e arctg passano per l’origine e sono dispari. arccos no: parte da π in −1 e arriva a 0 in 1.'],
 ['h', 'I due versi non sono uguali'],
 ['f', 'sen(arcsen x) = x &nbsp; per ogni x ∈ [−1, 1]<br>arcsen(sen x) = x &nbsp; <b>solo</b> per x ∈ [−π/2, π/2]', [['prima riga', 'sempre: arcsen x è per definizione un angolo con seno x'], ['seconda riga', 'se parti da un angolo fuori dal tratto, non puoi tornarci']]],
 ['p', 'Lo stesso per le altre: arccos(cos x) = x solo per x ∈ [0, π], arctg(tg x) = x solo per x ∈ ]−π/2, π/2[.'],
 ['es', 'stesso angolo, tre inverse (costruito)', 'Con α = 5π/6 calcola arcsen(sen α), arccos(cos α), arctg(tg α).', ['sen(5π/6) = 1/2, e in [−π/2, π/2] l’angolo con seno 1/2 è π/6.', '5π/6 sta in [0, π]: per arccos va bene così com’è.', 'La tangente ha periodo π: 5π/6 − π = −π/6, che sta in ]−π/2, π/2[.'], 'π/6, 5π/6, −π/6: tre risposte diverse dallo stesso angolo.'],
 ['err', 'Semplificare arcsen con sen a occhi chiusi. Prima di scrivere il risultato chiediti se sta in [−π/2, π/2]. 2π/3 non ci sta, quindi <b>non può</b> essere la risposta.'],
 ['p', 'Sulle scritture: arcsen x si trova anche come sen⁻¹ x sulla calcolatrice, e non è 1/sen x. arctg x a lezione è scritto anche atg x.'],
 ['idea', 'Impara gli intervalli di arrivo, non le regole di semplificazione. Con l’intervallo in testa ogni risultato si controlla in due secondi.'],
 ['ricorda', ['Perché bisogna restringere.', 'Dominio e immagine di arcsen, arccos, arctg.', 'Quale è decrescente e quali sono dispari.', 'Il verso che vale sempre e quello che vale a volte.', 'Come si controlla un risultato.']],
 ['prova', [['arcsen(−1/2) e arccos(−1/2)?', '−π/6 e 2π/3: ciascuno nel suo intervallo.'], ['Ha senso arcsen(2)?', 'No: nessun angolo ha seno 2. Il dominio è [−1, 1].'], ['Quali valori non prende mai arctg?', 'π/2, −π/2 e tutti quelli più lontani da 0: ci si avvicina senza arrivarci.']]]
] },

'l12-2': { domanda: 'Quando puoi «togliere» la stessa funzione dai due lati?', pezzi: [
 ['p', '(x + 100)^{2015} = (3x + 10)^{2015}. Nessuno sviluppa quella potenza. Si scrive x + 100 = 3x + 10 e si trova x = 45. È lecito perché la potenza dispari è <b>iniettiva</b>: valori uguali solo da numeri uguali.'],
 ['h', 'Equazioni'],
 ['f', 'f iniettiva: &nbsp; f(g(x)) = f(h(x)) &nbsp; ⇔ &nbsp; g(x) = h(x)', [['⇐', 'vale sempre, per qualunque f'], ['⇒', 'è proprio la definizione di iniettiva'], ['attenzione', 'g(x) e h(x) devono stare nel dominio di f']]],
 ['p', 'Esempio della lezione: arctg(x² + 2x) = arctg(2x² − x). arctg è iniettiva, quindi x² + 2x = 2x² − x, cioè x² = 3x: x = 0 oppure x = 3.'],
 ['p', 'Con una potenza <b>pari</b> non si può: (g)² = (h)² vuol dire g = h <b>oppure</b> g = −h.'],
 ['h', 'Disequazioni'],
 ['tab', ['se f è', 'f(g(x)) ≥ f(h(x)) diventa'], [['strettamente crescente', 'g(x) ≥ h(x)'], ['strettamente decrescente', 'g(x) <b>≤</b> h(x): il verso si gira']]],
 ['p', 'Decrescente vuol dire che inverte l’ordine: a input più grande output più piccolo. Per passare dagli output agli input giri il verso. Succede con (1/2)^x, con i logaritmi di base minore di 1 e con arccos.'],
 ['es', 'disequazione con il dominio (costruito)', 'Risolvi log(x + 1) ≤ log(5 − x), logaritmo in base e.', ['Dominio: x + 1 > 0 e 5 − x > 0, cioè −1 < x < 5.', 'Il logaritmo è strettamente crescente: x + 1 ≤ 5 − x, quindi x ≤ 2.', 'Metto insieme le due condizioni.'], '−1 < x ≤ 2. Senza il dominio avresti preso anche x = −10, dove il logaritmo non esiste.'],
 ['err', 'Dimenticare il dominio dopo aver tolto f. La nuova disequazione «non si ricorda» che prima c’erano logaritmi o arcocoseni: le condizioni le devi riportare tu.'],
 ['h', 'Spostare un grafico'],
 ['tab', ['funzione', 'che cosa succede al grafico di f'], [['f(x) + a', 'sale di a (scende se a < 0)'], ['f(x + a)', 'va a <b>sinistra</b> di a (a destra se a < 0)'], ['−f(x)', 'si specchia rispetto all’asse x'], ['f(−x)', 'si specchia rispetto all’asse y'], ['|f(x)|', 'le parti sotto l’asse x si ribaltano sopra'], ['f(|x|)', 'si butta la parte con x < 0 e si copia quella destra']]],
 ['p', 'Perché f(x + 3) va a sinistra? Chiediti dove adesso succede quello che prima succedeva in 0. Serve x + 3 = 0, cioè x = −3. Il grafico è arrivato lì in anticipo.'],
 ['fig', figModuli(), 'Dalla stessa retta tratteggiata f(x) = x − 4 nascono due grafici diversi: |x − 4| a sinistra, |x| − 4 a destra.'],
 ['idea', 'Modifiche <b>fuori</b> da f agiscono in verticale e fanno quello che ti aspetti. Modifiche <b>dentro</b> agiscono in orizzontale e fanno il contrario.'],
 ['ricorda', ['Quando si può togliere f da un’equazione.', 'Che cosa succede con le potenze pari.', 'Il verso con f strettamente decrescente.', 'Le sei trasformazioni.', 'La differenza fra |f(x)| e f(|x|).']],
 ['prova', [['(x − 2)⁷ = (3x)⁷?', 'x − 2 = 3x, quindi x = −1. Una sola soluzione.'], ['(1/3)^{x} > (1/3)²?', 'x < 2: base minore di 1, il verso si gira.'], ['Dove finisce il vertice di x² in (x − 1)² + 4?', 'In (1, 4): 1 a destra, 4 in su.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
