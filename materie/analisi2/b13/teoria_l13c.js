/* Teoria del Blocco 13 (Analisi 1, 2° semestre) · lezioni 77-79 della prof.ssa Ghisi, anno 2025/26: radici di secondo grado, seno e coseno, simmetrie. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function figTreRad() { var R = [['A − (…)²', 'seno', C.p], ['A + (…)²', 'seno iperbolico', C.s], ['(…)² − A', 'coseno iperbolico', C.ok]], h = s(80, 16, 'sotto la radice', { a: 'middle', g: 13 }) + s(240, 16, 'uso', { a: 'middle', g: 13 }); R.forEach(function (r, i) { var y = 26 + i * 42; h += '<rect x="8" y="' + y + '" width="316" height="34" rx="8" fill="' + r[2] + '" fill-opacity="0.13" stroke="' + r[2] + '"/>' + s(80, y + 22, r[0], { a: 'middle', b: 1 }) + s(240, y + 22, r[1], { a: 'middle', b: 1, c: r[2] }); }); return T.svg(332, 154, 'Tre forme sotto la radice, tre sostituzioni.', h); }
function figIper() { return G({ h: 230, alt: 'Ramo destro dell’iperbole y² uguale x² più 1 con l’asintoto y uguale x: la distanza verticale fra i due è la nuova variabile.', x: [-1.2, 3.4], y: [-1.2, 3.7], curve: [{ f: function (x) { return M.sqrt(x * x + 1); }, da: -1.1, a: 3.2, c: C.p }, { f: function (x) { return x; }, da: -1.1, a: 3.2, c: C.s, w: 2 }], seg: [[0.75, 0.75, 0.75, 1.25, C.d]], testi: [[0.9, 0.55, 'y = lo scarto', { c: C.d, b: 1 }], [0.45, 2.75, '√(x² + 1)', { c: C.p, b: 1 }], [2.35, 1.55, 'retta x', { c: C.s, b: 1 }]] }); }
function figMeta() { var R = 74, cx = 105, cy = 100, a = 1.05, px = cx + R * M.cos(a), py = cy - R * M.sin(a), h = T.freccia(12, cy, 200, cy, C.mu) + T.freccia(cx, 190, cx, 10, C.mu) + '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="' + C.mu + '"/>' + L(cx - R, cy, px, py, C.s) + L(cx, cy, px, py, C.p) + D.cerchio(cx - R, cy, C.s) + D.cerchio(px, py, C.ok); h += s(208, 60, 'dal centro: x', { g: 13, c: C.p }) + s(208, 84, 'da sinistra:', { g: 13, c: C.s }) + s(208, 101, 'x/2, pendenza T', { g: 13, c: C.s, b: 1 }); return T.svg(338, 200, 'Punto sul cerchio visto dal centro con angolo x e dal punto opposto con angolo x mezzi.', h); }
function figScorc() { var f = function (x) { return 1 / M.cos(x) / M.cos(x); }; return G({ h: 215, alt: 'La funzione 1 su coseno quadro da 0 a pi quarti: area 1.', x: [-0.35, 1.45], y: [-0.5, 4.6], tx: [[M.PI / 4, 'π/4']], ty: [[1, '1'], [2, '2']], aree: [{ f: f, da: 0, a: M.PI / 4, c: C.ok }], seg: [[M.PI / 4, 0, M.PI / 4, 2, C.ok]], curve: [{ f: f, da: -0.3, a: 1.06, c: C.p }], testi: [[0.17, 0.45, 'area tg(π/4) = 1', { c: C.ok, b: 1, g: 13 }], [0.2, 3.3, '1/cos² x', { c: C.p, b: 1 }]] }); }
function figPer() { var f = function (x) { return M.pow(M.sin(x), 2); }; return G({ h: 180, alt: 'Seno al quadrato: la metà sopra un mezzo riempie esattamente la valle.', x: [-0.5, 7], y: [-0.25, 1.35], tx: [[M.PI, 'π'], [2 * M.PI, '2π']], ty: [[0.5, '1/2'], [1, '1']], aree: [{ f: f, da: 0, a: 2 * M.PI, c: C.ok }], seg: [[0, 0.5, 2 * M.PI, 0.5, C.s, 1]], curve: [{ f: f, da: 0, a: 2 * M.PI, c: C.p }], testi: [[2.2, 1.15, 'media 1/2: area π', { c: C.s, b: 1 }]] }); }

SITO.teoria('analisi2', 'b13', {
'l13c-1': { domanda: 'Perché mettere un seno al posto di x fa sparire una radice?', pezzi: [
 ['p', 'Perché 1 − sen² T è un <b>quadrato</b>: cos² T. Se x = sen T, la radice √(1 − x²) diventa cos T e basta. Ogni forma ha la sua identità.'],
 ['tab', ['radice', 'sostituzione', 'diventa', 'perché'], [['√(1 − x²)', 'x = sen T', 'cos T', '1 − sen² = cos²'], ['√(1 + x²)', 'x = senh T', 'cosh T', '1 + senh² = cosh²'], ['√(x² − 1), x ≥ 1', 'x = cosh T', 'senh T', 'cosh² − 1 = senh²']]],
 ['p', 'Il segno conta: √(cos² T) = |cos T|. Con <b>T in [−π/2, π/2]</b> il coseno è ≥ 0 e il modulo sparisce. Per l’ultima si prende T ≥ 0.'],
 ['fig', figTreRad(), 'Prima completi il quadrato, poi leggi la riga giusta.'],
 ['f', '∫ √(1 − x²) dx = (1/2)·(arcsen x + x·√(1 − x²))', [['dove', 'x in [−1, 1]'], ['da', '∫ cos² T dT = (T + sen T·cos T)/2']]],
 ['f', '∫ √(1 + x²) dx = (1/2)·(arcsenh x + x·√(1 + x²))', [['arcsenh x', 'log(x + √(1 + x²)), l’inversa del seno iperbolico'], ['da', '∫ cosh² T dT = (T + senh T·cosh T)/2']]],
 ['es', 'completare il quadrato (da lezione)', '√(4 − x² − 2x).', ['4 − x² − 2x = 5 − (x + 1)².', 'x + 1 = √5·sen T, dx = √5·cos T dT.', '∫ √(4 − x² − 2x) dx = 5∫ cos² T dT.'], '(5/2)·arcsen((x + 1)/√5) + (1/2)(x + 1)·√(4 − x² − 2x).'],
 ['es', 'una x fuori cambia tutto (da lezione)', '∫ x·√(1 − 4x²) dx.', ['La derivata di 1 − 4x² è −8x: c’è già.', 'y = 1 − 4x²: −(1/8)∫ √y dy.'], '−(1/12)·(1 − 4x²)^{3/2}. Niente seni.'],
 ['slide', 'Lezione 77, p. 4: nella formula di cosh² T c’è un «fratto 2» di troppo. È <b>cosh² T = (1 + cosh 2T)/2</b>; la riga dopo, con ½(1 + cosh 2T), è giusta. In fondo alla pagina manca un quadrato: il caso è (Ax + B)² − C.'],
 ['err', 'Partire con i seni senza guardare. Se fuori c’è la <b>derivata</b> di quello che sta sotto radice, basta una sostituzione normale.'],
 ['ricorda', ['Le tre coppie.', 'Dove sta T, e perché.', 'Completare il quadrato.', 'Le due primitive.', 'Il controllo sulla x fuori.']],
 ['prova', [['√(9 − x²)?', 'x = 3·sen T.'], ['√(x² + 2x + 5)?', '(x + 1)² + 4: x + 1 = 2·senh T.'], ['∫ dx/√(4 − x²)?', 'arcsen(x/2).']]]
] },

'l13c-2': { domanda: 'Si può togliere la radice senza seni e coseni?', pezzi: [
 ['p', 'Sì, con un’idea furba: scegliere y in modo che, elevando al quadrato, il termine <b>x² si cancelli</b>. Resta il primo grado, e x si ricava senza radici.'],
 ['h', 'Se a > 0'],
 ['f', '√(ax² + bx + c) = y + √a·x', [['elevando', 'ax² + bx + c = y² + 2√a·xy + ax²: gli ax² se ne vanno']]],
 ['fig', figIper(), 'Con √(x² + 1): y è quanto la curva sta sopra la retta.'],
 ['passi', '√(x² + 1) = y + x', [['1 = y² + 2xy', 'x² cancellato'], ['x = (1 − y²)/(2y)', 'primo grado'], ['dx = −(1 + y²)/(2y²) dy', 'derivo'], ['√(x² + 1) = y + x = (1 + y²)/(2y)', 'niente radici']]],
 ['es', 'si semplifica tutto (costruito)', '∫_{0}^{1} dx/√(x² + 1).', ['dx diviso la radice fa −dy/y.', 'x = 0 → y = 1; x = 1 → y = √2 − 1.', '−log(√2 − 1).'], 'log(1 + √2), circa 0,881.'],
 ['h', 'Se il polinomio ha due radici reali'],
 ['f', '√((x − x₁)(x − x₂)) = y·(x − x₁)', [['elevando', 'x − x₂ = y²(x − x₁): un fattore si semplifica'], ['a', 'se non è 1 resta davanti: ax − … = y²(…)']]],
 ['es', '√(x² − 1) (da lezione)', '√((x − 1)(x + 1)) = y(x + 1).', ['x − 1 = y²(x + 1), quindi x = (1 + y²)/(1 − y²).', '√(x² − 1) = 2y/(1 − y²).', 'dx = 4y/(1 − y²)² dy.'], 'Tutto razionale. Per x > 1, y sta in ]0, 1[.'],
 ['p', 'I casi sono finiti? Manca a < 0 senza radici reali. Ma allora il polinomio è <b>sempre negativo</b>: la radice non esiste mai, e non c’è niente da integrare.'],
 ['tab', ['caso', 'che cosa puoi usare'], [['a > 0', 'y + √a·x; oppure senh, cosh'], ['due radici reali', 'y(x − x₁); con a < 0 anche il seno'], ['a < 0, Δ < 0', 'non serve: la radice non è definita']]],
 ['err', 'Elevare y + √a·x e scordare il <b>doppio prodotto</b>. È proprio lui che contiene la x da ricavare.'],
 ['ricorda', ['L’idea: cancellare x².', 'y + √a·x.', 'y(x − x₁).', 'La tabella dei casi.', 'Quale conviene: di solito la più corta.']],
 ['prova', [['√(4x² + x + 1) = ?', 'y + 2x.'], ['Ricava x da lì.', 'x = (1 − y²)/(4y − 1).'], ['√(−x² − 1) dove è definita?', 'Mai.']]]
] },

'l13d-1': { domanda: 'C’è una sostituzione che funziona per ogni frazione di seni e coseni?', pezzi: [
 ['p', 'Sì: <b>T = tg(x/2)</b>. L’idea è geometrica. Guarda il punto del cerchio non dal centro, ma dal punto opposto (−1, 0): la pendenza della visuale è T, e le coordinate del punto diventano frazioni di T.'],
 ['fig', figMeta(), 'L’angolo alla circonferenza è metà di quello al centro.'],
 ['f', 'sen x = 2T/(1 + T²),   cos x = (1 − T²)/(1 + T²),   dx = 2/(1 + T²) dT', [['T', 'tg(x/2)'], ['dove', 'x in ]−π, π[, altrimenti tg(x/2) non è definita']]],
 ['passi', 'Da dove vengono', [['cos² (x/2) = 1/(1 + T²)', 'dalla tangente'], ['cos x = 2cos² (x/2) − 1', 'duplicazione'], ['sen x = 2·tg(x/2)·cos² (x/2)', 'duplicazione'], ['x = 2·arctg T', 'derivo: ecco dx']]],
 ['es', 'il caso facile (costruito)', '∫_{0}^{π/2} dx/(1 + cos x).', ['1 + cos x = 2/(1 + T²).', 'Si semplifica con dx: resta ∫_{0}^{1} dT.'], '1.'],
 ['es', 'con un’arcotangente (costruito)', '∫_{0}^{π/2} dx/(2 + cos x).', ['2 + cos x = (3 + T²)/(1 + T²).', '∫_{0}^{1} 2/(3 + T²) dT = (2/√3)·arctg(1/√3).'], 'π/(3√3), circa 0,605.'],
 ['p', 'Il consiglio della prof è scritto in rosso: <b>solo se disperati</b>. I gradi crescono in fretta. Con (cos² x + 1)/(cos x + 1) esce una frazione molto più lunga del necessario.'],
 ['err', 'Usarla da 0 a 2π. In x = π la tangente di x/2 va a infinito, e gli estremi diventano 0 e 0: verrebbe zero anche per una funzione positiva. <b>Spezza</b>, o usa le simmetrie.'],
 ['ricorda', ['Le tre formule.', 'La figura: metà angolo.', 'x in ]−π, π[.', 'Quando usarla: per ultima.', 'La trappola di 2π.']],
 ['prova', [['Con T = 1, sen x e cos x?', '1 e 0.'], ['Se x = 0, T = ?', '0.'], ['1 + T² in termini di x?', '1/cos² (x/2).']]]
] },

'l13d-2': { domanda: 'Quali scorciatoie provi prima della tangente di metà angolo?', pezzi: [
 ['p', 'Quasi tutte nascono da una riga sola: <b>1 = sen² x + cos² x</b>. La usi per moltiplicare, per sostituire o per spezzare.'],
 ['h', 'Potenza dispari sotto'],
 ['p', '1/sen x: moltiplica e dividi per sen x. Sotto resta sen² x = 1 − cos² x, sopra c’è già la derivata di −cos x.'],
 ['f', '∫ dx/sen x = (1/2)·log((1 − cos x)/(1 + cos x))', [['da', 'y = cos x: −∫ dy/(1 − y²)'], ['dove', 'su un intervallo in cui sen x ≠ 0']]],
 ['h', 'Potenza pari sotto'],
 ['p', '1/cos⁴ x: scrivi 1 = sen² x + cos² x e spezza. Oppure, più corto, y = tg x: dy = dx/cos² x e 1/cos² x = 1 + y².'],
 ['fig', figScorc(), 'Il mattone di partenza: ∫ dx/cos² x = tg x.'],
 ['f', '∫ dx/cos⁴ x = tg x + tg³ x/3', [['da', '∫ (1 + y²) dy']]],
 ['h', '1 ± seno o coseno sotto'],
 ['p', 'Moltiplica per il coniugato: (1 − sen x)(1 + sen x) = cos² x.'],
 ['es', 'il coniugato (da lezione)', 'Una primitiva di 1/(1 − sen x).', ['(1 + sen x)/cos² x.', '1/cos² x dà tg x; sen x/cos² x dà 1/cos x.'], 'tg x + 1/cos x.'],
 ['es', 'la frazione della prof, finita (completato da qui)', 'Una primitiva di (cos² x + 1)/(cos x + 1).', ['Con c = cos x, divido: c² + 1 = (c + 1)(c − 1) + 2.', 'Resta c − 1 + 2/(1 + c), e ∫ dx/(1 + cos x) = tg(x/2).'], 'sen x − x + 2·tg(x/2).'],
 ['slide', 'Lezione 78, p. 5: nella seconda riga dell’integrazione per parti compare «−1/3» davanti al primo termine. Il segno giusto è <b>+1/3</b>, come nella riga sopra: ∫ sen² x/cos⁴ x dx = sen x/(3cos³ x) − (1/3)∫ dx/cos² x.'],
 ['err', 'Moltiplicare per il coniugato senza controllare gli zeri: 1 + cos x moltiplicato per 1 − cos x introduce una divisione per 0 in <b>x = 0</b>, che prima non c’era. Con estremi in 0 scegli un’altra via.'],
 ['ricorda', ['Dispari sotto: moltiplica e dividi.', 'Pari sotto: y = tg x.', 'Il coniugato.', '∫ dx/cos² x = tg x.', 'Prima la divisione, se serve.']],
 ['prova', [['∫ dx/cos x: la mossa?', 'Per cos x sopra e sotto, y = sen x.'], ['∫ dx/sen² x?', '−1/tg x.'], ['∫ tg² x dx?', 'tg x − x.']]]
] },

'l13d-3': { domanda: 'Quando puoi non calcolare affatto?', pezzi: [
 ['p', 'Quando la figura è <b>ripetuta</b> o <b>speculare</b>. Tre regole, tutte da usare prima di scrivere una primitiva.'],
 ['f', 'f dispari: ∫_{−a}^{a} f = 0;   f pari: ∫_{−a}^{a} f = 2∫_{0}^{a} f', []],
 ['f', 'f di periodo T: ∫_{a}^{a+kT} f(x) dx = k·∫_{0}^{T} f(x) dx', [['k', 'numero naturale'], ['a', 'qualunque: il punto di partenza non conta']]],
 ['p', 'Perché non conta da dove parti: spostando l’intervallo perdi una fetta a sinistra e ne guadagni una <b>identica</b> a destra.'],
 ['fig', figPer(), 'Le punte sopra 1/2 riempiono le valli.'],
 ['passi', '∫_{0}^{2π} sen² x dx senza primitive', [['∫ sen² = ∫ cos² su [0, 2π]', 'cos è sen spostato di π/2, e l’intervallo è un periodo'], ['∫ (sen² + cos²) = ∫ 1 = 2π', 'la somma è 1'], ['2∫ sen² = 2π', 'quindi ciascuno vale π']]],
 ['p', 'Vale anche su [0, π/2], per specchio: ∫ = π/4. Vale solo sugli intervalli in cui i due integrali sono <b>davvero uguali</b>: su [0, π/4] no.'],
 ['es', 'dieci periodi (da lezione)', '∫_{0}^{10π} sen⁴ x dx.', ['sen⁴ ha periodo π: sono 10 periodi.', 'sen⁴ x = (3 − 4cos 2x + cos 4x)/8: su un periodo resta 3π/8.'], '30π/8 = 15π/4.'],
 ['es', 'pari e dispari insieme (costruito)', '∫_{−2}^{2} (x³·cos x + 3x² + sen x) dx.', ['Primo e terzo: dispari, 0.', '3x² è pari: 2·[x³]_{0}^{2}.'], '16.'],
 ['es', 'da non fare a mano (da lezione)', '∫_{−10}^{10} x^{2025}·e^{x^{2040}} dx.', ['Esponente dispari per funzione pari: dispari.', 'L’intervallo è simmetrico.'], '0.'],
 ['err', 'Usare la periodicità su un intervallo che non è un multiplo di T. Da 0 a 7 per sen x non sono «periodi interi».'],
 ['ricorda', ['Pari e dispari.', 'k periodi.', 'L’inizio non conta.', '∫ sen² su un periodo.', 'Il periodo di sen² è π.']],
 ['prova', [['∫ di cos³ x da 0 a 2π?', '0.'], ['∫ di |sen x| da 0 a 6π?', '12.'], ['∫ di sen² x da 3 a 3 + π?', 'π/2.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
