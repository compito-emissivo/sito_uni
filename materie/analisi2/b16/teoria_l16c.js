/* Teoria del Blocco 16, seconda parte · lezioni 100-105 della prof.ssa Ghisi, anno 2025/26: autonome, spirali, non autonome, serie. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function scat(x, y, w, t, c, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h || 32) + '" rx="8" fill="' + c + '" fill-opacity="0.14" stroke="' + c + '"/>' + s(x + w / 2, y + (h || 32) / 2 + 5, t, { a: 'middle', b: 1, g: 13.5 }); }
/* scaletta o spirale di x_{n+1} = f(x_n) */
function ragna(f, x, n, c) { var S = [[x, 0, x, f(x), c, 1]], i, y; for (i = 0; i < n; i++) { y = f(x); if (i) S.push([x, x, x, y, c, 0, 2]); S.push([x, y, y, y, c, 0, 2]); x = y; } return S; }
function figPiano() { var h = '', R = [['1 · recinto', 'a ≤ x_n ≤ b', C.p], ['2 · monotonia', 'x_{n+1} ≥ x_n', C.s], ['3 · il limite esiste', 'teorema', C.ok], ['4 · quanto vale', 'l = f(l)', C.d]]; R.forEach(function (r, i) { var y = 6 + i * 42; h += scat(6, y, 164, r[0], r[2]) + T.freccia(174, y + 16, 198, y + 16, r[2]) + scat(202, y, 124, r[1], r[2]); }); return T.svg(332, 172, 'I quattro passi del piano con la monotonia.', h); }
function figScala() { function f(x) { return x * x / 4 + 1; } return G({ h: 260, nx: 'x', alt: 'Da 0 la scaletta sale e si ferma a 2. Da 3 sale e scappa verso l’infinito.', x: [-0.7, 5.2], y: [-0.5, 5], tx: [[2, '2'], [3, '3']], curve: [{ f: f, da: -0.5, a: 3.95, c: C.p, w: 2.5 }, { f: function (x) { return x; }, da: -0.3, a: 4.8, c: C.mu, w: 1.5 }], seg: ragna(f, 0, 7, C.ok).concat(ragna(f, 3, 3, C.d), [[2, 0, 2, 2, C.s, 1]]), punti: [[2, 2, C.s]], testi: [[3.6, 2.7, 'y = x', { c: C.mu }], [0.25, 4.4, 'da 0: sale fino a 2', { c: C.ok, b: 1 }], [0.25, 3.9, 'da 3: scappa', { c: C.d, b: 1 }]] }); }
function figSpir() { function f(x) { return 7 / (2 * x + 5); } return G({ h: 225, nx: 'x', alt: 'La spirale parte da 0, salta a 1,4 e gira attorno al punto fisso 1 stringendosi.', x: [-0.25, 2.3], y: [-0.22, 1.95], tx: [[1, '1']], curve: [{ f: f, da: -0.15, a: 2.15, c: C.p, w: 2.5 }, { f: function (x) { return x; }, da: -0.1, a: 1.8, c: C.mu, w: 1.5 }], seg: ragna(f, 0, 6, C.d).concat([[1, 0, 1, 1, C.s, 1]]), punti: [[1, 1, C.s]], testi: [[1.5, 1.05, 'y = 7/(2x + 5)', { c: C.p, b: 1 }], [0.35, 1.65, 'x₀ = 0, x₁ = 7/5, …', { c: C.d, b: 1 }]] }); }
function figDist() { var S = [], P = [], k; for (k = 0; k <= 6; k++) { S.push([k, 0, k, 4 / Math.pow(2, k), C.mu, 1]); P.push([k, 4 / Math.pow(2, k), C.s, 0, 4]); if (k) { S.push([k + 0.12, 0, k + 0.12, 4 / Math.pow(2.9, k), C.p, 0, 4]); } } return G({ h: 195, nx: 'n', alt: 'Le distanze vere stanno sotto la stima che si dimezza a ogni passo.', x: [-0.7, 7.2], y: [-0.6, 4.8], tx: [[1, '1'], [3, '3'], [5, '5']], curve: [{ f: function (t) { return 4 / Math.pow(2, t); }, da: 0, a: 6.8, c: C.s, w: 1.5 }], seg: S, punti: P, testi: [[1.6, 3.6, 'gialla: d₀·(1/2)ⁿ', { c: C.s, b: 1 }], [1.6, 2.9, 'azzurre: distanze vere', { c: C.p, b: 1 }]] }); }
function figDue() { function f(x) { return 7 / (2 * x + 5); } var P = [], x = 0, k; for (k = 0; k <= 7; k++) { P.push([k, x, k % 2 ? C.d : C.ok, 0, 5]); x = f(x); } return G({ h: 200, nx: 'n', alt: 'I termini di indice pari salgono verso 1, quelli di indice dispari scendono verso 1.', x: [-0.8, 8.4], y: [-0.25, 2.1], ty: [[1, '1']], tx: [[1, '1'], [3, '3'], [5, '5']], seg: [[0, 1, 7.8, 1, C.s, 1]], punti: P, testi: [[2, 1.7, 'dispari: scendono', { c: C.d, b: 1 }], [2, 0.4, 'pari: salgono', { c: C.ok, b: 1 }]] }); }
function figCar() { var P = [[1, 4, C.p, 0, 5]], x = 4, n; for (n = 1; n < 8; n++) { x = x / (2 * n + 4); P.push([n + 1, x, C.p, 0, 5]); } return G({ h: 195, nx: 'n', alt: 'Dal secondo termine in poi la successione è schiacciata fra 0 e una stima che tende a zero.', x: [-0.7, 9], y: [-0.6, 4.8], tx: [[1, '1'], [2, '2'], [3, '3'], [5, '5']], ty: [[4, 'M']], curve: [{ f: function (t) { return 4 / (2 * t + 2); }, da: 2, a: 8.4, c: C.s }], punti: P, testi: [[2.2, 3.2, 'gialla: M diviso 2n + 4', { c: C.s, b: 1 }], [2.2, 2.5, 'azzurri: i termini', { c: C.p, b: 1 }]] }); }
function figDom() { var h = '', i, X = [8, 90, 172, 254]; for (i = 0; i < 4; i++) { h += scat(X[i], 40, 62, 'n = ' + (i + 1), i ? (i === 1 ? C.s : C.ok) : C.d); if (i) if (i < 3) h += T.freccia(X[i] + 64, 56, X[i + 1] - 3, 56, C.ok); } h += s(40, 26, 'a parte', { a: 'middle', c: C.d, b: 1 }) + s(121, 26, 'la base', { a: 'middle', c: C.s, b: 1 }) + s(244, 26, 'il passo', { a: 'middle', c: C.ok, b: 1 }); return T.svg(328, 82, 'Il caso n uguale 1 si controlla a parte, la base è n uguale 2, da lì parte il passo induttivo.', h); }
function figSerie() { var h = scat(50, 6, 230, 'rapporto fra due termini', C.p) + T.freccia(165, 42, 165, 60, C.s) + scat(50, 64, 230, 'sostituisco la ricorrenza', C.s) + T.freccia(165, 100, 165, 118, C.ok) + scat(50, 122, 230, 'resta x_n, che conosco', C.ok); return T.svg(332, 160, 'Nel rapporto si sostituisce la ricorrenza e resta solo il termine di cui si conosce il limite.', h); }

SITO.teoria('analisi2', 'b16', {
'l16c-1': { domanda: 'Come dimostri dove va x_{n+1} = f(x_n) se non hai la formula?', pezzi: [
 ['p', 'Con un piano di quattro passi. L’idea: se una successione <b>sale sempre</b> e ha un <b>tetto</b>, da qualche parte si deve fermare. E può fermarsi solo dove la regola la lascia ferma.'],
 ['fig', figPiano(), 'Il piano con la monotonia. Scrivilo prima di iniziare i conti.'],
 ['es', 'il piano intero (da lezione)', 'x_{n+1} = x_n²/4 + 1, x₀ = 1.', ['1. Recinto 0 ≤ x_n ≤ 2: f cresce per x ≥ 0, quindi 0 ≤ x_n ≤ 2 dà f(0) ≤ x_{n+1} ≤ f(2), cioè 1 ≤ x_{n+1} ≤ 2.', '2. Cresce: x²/4 + 1 ≥ x ⇔ (x − 2)² ≥ 0, sempre vero.', '3. Monotona e limitata: il limite l esiste ed è un numero.', '4. l = l²/4 + 1 ⇔ (l − 2)² = 0.'], 'x_n → 2.'],
 ['p', 'Per la monotonia ci sono due strade: risolvere <b>f(x) ≥ x</b>, come qui, oppure l’induzione se f è crescente: da x₀ ≤ x₁ segue f(x₀) ≤ f(x₁), cioè x₁ ≤ x₂, e così via.'],
 ['es', 'verso il basso (da lezione)', 'x_{n+1} = x_n − x_n², x₀ = 1/2.', ['Recinto: 0 ≤ x_n ≤ 1, perché x·(1 − x) è prodotto di due numeri fra 0 e 1.', 'Decresce: tolgo x_n² ≥ 0.', 'l = l − l²: l = 0.'], 'x_n → 0.'],
 ['es', 'stessa regola, altro inizio (da lezione)', 'x_{n+1} = x_n − x_n², x₀ = 4.', ['x₁ = 4 − 16 = −12, e continua a decrescere: x_n ≤ −12 per n ≥ 1.', 'L’unico limite finito possibile è 0, ma è impossibile.'], 'x_n → −∞.'],
 ['es', 'nessun punto fisso (da lezione)', 'x_{n+1} = x_n² − x_n + 5, x₀ = 0.', ['x² − 2x + 5 > 0 sempre (Δ < 0): cresce.', 'Se il limite fosse finito, l² − 2l + 5 = 0: impossibile.'], 'x_n → +∞. Qui il recinto non serve.'],
 ['err', 'Partire dal passo 4. l = f(l) vale <b>se</b> il limite esiste ed è finito: da x₀ = 3 la stessa regola x²/4 + 1 va a +∞, eppure l = f(l) dà 2.'],
 ['ricorda', ['I quattro passi.', 'f(x) ≥ x o induzione.', 'Quando serve il recinto.', 'l = f(l) viene dopo.', 'Se non c’è punto fisso.']],
 ['prova', [['Punti fissi di √(x + 20)?', '5: −4 non va, la radice è ≥ 0.'], ['x_{n+1} = x_n + 1/x_n, x₀ = 1?', '+∞: cresce, e l = l + 1/l è impossibile.'], ['Se cresce e x_n ≤ 7, allora l = 7?', 'No: solo l ≤ 7.']]]
] },

'l16c-2': { domanda: 'Come fai a indovinare il piano prima di dimostrarlo?', pezzi: [
 ['p', 'Con un disegno. Tracci <b>y = f(x)</b> e la retta <b>y = x</b>, poi rimbalzi fra le due: è la regola x_{n+1} = f(x_n) fatta con la matita.'],
 ['passi', 'Il rimbalzo', [['da x₀ vai in verticale fino a f', 'l’altezza è f(x₀) = x₁'], ['vai in orizzontale fino a y = x', 'lì anche l’ascissa vale x₁'], ['di nuovo in verticale fino a f', 'trovi x₂, e ricominci']]],
 ['fig', figScala(), 'x²/4 + 1: tocca la retta in 2 e per il resto le sta sopra.'],
 ['tab', ['che cosa vedi', 'che cosa succede'], [['f sopra la retta', 'x_{n+1} > x_n: sale'], ['f sotto la retta', 'x_{n+1} < x_n: scende'], ['f incrocia la retta', 'punto fisso'], ['f decrescente lì vicino', 'spirale: salta da una parte all’altra']]],
 ['p', 'Il disegno dice anche che cosa cambia con <b>x₀</b>. Per x²/4 + 1: se |x₀| ≤ 2 va a 2, se |x₀| > 2 va a +∞. Da −3 si passa subito a 13/4, che è oltre 2.'],
 ['es', 'da due parti (da lezione)', 'x_{n+1} = √(x_n + 20), con x₀ = 1 oppure x₀ = 10.', ['Punto fisso: x² = x + 20, x = 5.', 'Per 0 ≤ x < 5 f sta sopra la retta, per x > 5 sotto.', 'Da 1 sale con tetto 5. Da 10 scende con pavimento 5.'], 'Tende a 5 in tutti e due i casi. Cambiano recinto e verso.'],
 ['fig', figSpir(), 'f decrescente: il disegno gira.'],
 ['err', 'Consegnare il disegno come <b>dimostrazione</b>. Serve a scegliere il piano; poi ogni passo va provato.'],
 ['ricorda', ['Le due curve.', 'Verticale a f, orizzontale alla retta.', 'Sopra sale, sotto scende.', 'Scaletta o spirale.', 'Il ruolo di x₀.']],
 ['prova', [['f(x) = x/2: dove va, da x₀ = 8?', 'A 0, scendendo.'], ['f(x) = 2x, da x₀ = 1/100?', 'A +∞: 0 è punto fisso ma respinge.'], ['f(x) = −x, da x₀ = 3?', '3, −3, 3, …: nessun limite.']]]
] },

'l16c-3': { domanda: 'Si può dimostrare il limite senza usare la monotonia?', pezzi: [
 ['p', 'Sì: guardi quanto sei <b>lontano</b> dal limite. Se a ogni passo la distanza si riduce almeno di un fattore fisso, per esempio della metà, arrivi per forza.'],
 ['f', '|f′| ≤ L nell’intervallo   ⇒   |x_{n+1} − l| ≤ L·|x_n − l|', [['perché', 'x_{n+1} − l = f(x_n) − f(l), e f è lipschitziana'], ['serve', 'L < 1, l = f(l), e x_n sempre in quell’intervallo']]],
 ['fig', figDist(), 'La stima va a 0 e si porta dietro la distanza vera.'],
 ['es', 'il piano intero (da lezione)', 'x_{n+1} = √(x_n + 20), x₀ = 1.', ['Candidato: l = 5. Pongo d_n = |x_n − 5|.', '1. x_n ≥ 0 per ogni n.', '2. f′ = 1/(2√(x + 20)) ≤ 1/2 per x ≥ 0: d_{n+1} ≤ d_n/2.', '3. 0 ≤ d_n ≤ (1/2)^{n}·4 → 0, carabinieri.'], 'x_n → 5. Funziona uguale da qualunque x₀ ≥ 0.'],
 ['es', 'anche per le spirali (da lezione)', 'x_{n+1} = 7/(2x_n + 5), x₀ = 0.', ['Candidato: 2l² + 5l − 7 = 0, l = 1.', '|f′| = 14/(2x + 5)² ≤ 14/25 per x ≥ 0.', 'd_n ≤ (14/25)^{n}.'], 'x_n → 1, senza dividere fra pari e dispari.'],
 ['p', 'In più dice <b>quanto in fretta</b>: con L = 1/2, dieci passi riducono la distanza di più di mille volte.'],
 ['p', 'Se |f′| è piccola solo vicino a l, si calcolano a mano i primi termini, si vede da quale n si entra nella zona buona, e si parte da lì.'],
 ['err', 'Accontentarsi di d_{n+1} < d_n. Le distanze potrebbero scendere e fermarsi a 1. Serve <b>una costante fissa</b> L < 1.'],
 ['ricorda', ['d_n = |x_n − l|.', 'Lipschitz con sup|f′|.', 'L < 1, stretto.', 'I carabinieri.', 'Quando conviene.']],
 ['prova', [['f = cos x/2: si può?', 'Sì: |f′| ≤ 1/2 ovunque.'], ['x²/4 + 1 fra 0 e 2?', 'No: f′ = x/2 arriva a 1.'], ['Con L = 1/3 e d₀ = 9, stima di d₄?', '9/81 = 1/9.']]]
] },

'l16c-4': { domanda: 'E se la successione salta un po’ sopra e un po’ sotto?', pezzi: [
 ['p', 'La guardi <b>un termine sì e uno no</b>. I pari stanno da una parte, i dispari dall’altra, e ciascuno dei due gruppi è monotono.'],
 ['fig', figDue(), 'x_{n+1} = 7/(2x_n + 5) da x₀ = 0.'],
 ['passi', 'Pari e dispari su 7/(2x + 5), x₀ = 0', [['x_{n+2} = 7/(2·7/(2x_n + 5) + 5)', 'applico la regola due volte'], ['= (14x_n + 35)/(10x_n + 39)', 'conto con le frazioni'], ['g′ = (14·39 − 35·10)/(10x + 39)² > 0', 'la regola doppia g è crescente'], ['pari: da 0 salgono, sotto 1', 'y₀ = 0 e y₁ = 35/39'], ['dispari: da 7/5 scendono, sopra 1', 'stesso piano, verso opposto']]],
 ['p', 'Tutte e due hanno limite: l per i pari, m per i dispari. Ora vanno <b>incollate</b>.'],
 ['es', 'i due limiti coincidono (da lezione)', 'm = 7/(2l + 5) e l = 7/(2m + 5).', ['2lm + 5m = 7 e 2lm + 5l = 7.', 'Sottraggo: 5m = 5l.', '2l² + 5l − 7 = 0 con l ≥ 0.'], 'l = m = 1: tutta la successione tende a 1.'],
 ['es', 'i due limiti sono diversi (da lezione)', 'x_{n+1} = 1/x_n, x₀ = 2.', ['x₁ = 1/2, x₂ = 2, x₃ = 1/2.', 'Pari sempre 2, dispari sempre 1/2.'], 'Il limite non esiste, anche se 1 è punto fisso.'],
 ['p', 'Quale metodo scegliere? Se |f′| ≤ L < 1, la <b>distanza</b> è molto più corta. Pari e dispari serve quando la derivata non è abbastanza piccola.'],
 ['err', 'Dimostrare che pari e dispari hanno limite e fermarsi. Manca il passo decisivo: che il limite sia <b>lo stesso</b>.'],
 ['ricorda', ['f decrescente: spirale.', 'f due volte: crescente.', 'Due piani.', 'l = m, da dimostrare.', 'La strada della distanza.']],
 ['prova', [['Perché f(f(x)) cresce se f decresce?', 'Due inversioni si annullano.'], ['x_{n+1} = 6/(x_n + 1), x₀ = 1: x₁ e x₂?', '3 e 3/2; il limite è 2.'], ['Pari → 4, dispari → 4: conclusione?', 'x_n → 4.']]]
] },

'l16d-1': { domanda: 'Se nella regola c’è anche n, come trovi il limite?', pezzi: [
 ['p', 'Il disegno non serve più, perché la funzione cambia a ogni passo. Però spesso n aiuta: basta sapere che x_n <b>non esagera</b>, e i termini con n fanno il resto.'],
 ['fig', figCar(), 'x_{n+1} = x_n/(2n + 4) partendo da M.'],
 ['es', 'tre piani per lo stesso esercizio (da lezione)', 'x_{n+1} = x_n/(2n + 4), x₁ = 2026.', ['Monotonia: 0 ≤ x_{n+1} ≤ x_n, quindi il limite l esiste. Al limite, x_n/(2n + 4) → 0: l = 0.', 'Carabinieri: 0 ≤ x_n ≤ 2026, quindi 0 ≤ x_{n+1} ≤ 2026/(2n + 4) → 0.', 'Rapporto: x_{n+1}/x_n = 1/(2n + 4) → 0 < 1.'], 'x_n → 0. Il più sicuro in generale è il secondo.'],
 ['p', 'La prof segna come <b>vietato</b> scrivere l = l/(2n + 4): sarebbe un limite fatto a metà, con x_n già arrivata e n ancora fermo.'],
 ['es', 'limite diverso da zero (da lezione)', 'x_{n+1} = (x_n + n)/(5n + 4), x₁ = 2026.', ['Limitata: x_{n+1} ≤ (2026 + n)/(5n) ≤ 2026/5 + 1/5 < 2026.', 'Allora x_n/n → 0.', 'x_{n+1} = (x_n/n + 1)/(5 + 4/n) → 1/5.'], 'x_n → 1/5.'],
 ['es', 'quando gli altri piani falliscono (da lezione)', 'x_{n+1} = (x_n + n)/(2x_n + n²), x₁ = 2026.', ['Monotonia: serve 2x_n² + (n² − 1)·x_n − n ≥ 0, scomoda.', 'Rapporto: resta x_n al denominatore, non so niente.', 'Carabinieri: 0 ≤ x_n ≤ 10000, e x_{n+1} ≤ (10000 + n)/n² → 0.'], 'x_n → 0. La costante 10000 è scelta larga apposta.'],
 ['p', 'Il tetto non deve essere preciso. Qualunque M che <b>si riproduce</b> nel passo induttivo va bene.'],
 ['err', 'Usare il criterio del rapporto senza sapere che x_n <b>> 0</b>. Con x_n = 0 non puoi dividere.'],
 ['ricorda', ['I tre piani.', 'Il passaggio vietato.', 'Limitata → x_n/n → 0.', 'Un tetto largo va bene.', 'x_n > 0 per il rapporto.']],
 ['prova', [['x_{n+1} = x_n/n + 3, limitata: limite?', '3.'], ['x_{n+1} = (n/(3n + 1))·x_n, x₁ = 5?', '0: rapporto verso 1/3.'], ['x_{n+1} = sen(x_n)/n?', '0: il seno è fra −1 e 1.']]]
] },

'l16d-2': { domanda: 'Che fai quando il passo induttivo non funziona per n = 1?', pezzi: [
 ['p', 'Parti da dove funziona. L’induzione è una fila di domino: se il primo pezzo non spinge il secondo, cominci <b>dal secondo</b>, e controlli a mano che sia caduto.'],
 ['fig', figDom(), 'Caso tipico: il passo vale da n = 2 in poi.'],
 ['es', 'la base va spostata (da lezione)', 'x_{n+1} = x_n² − n, x₁ = 10. Tesi: x_n ≥ 2n.', ['Passo: x_{n+1} ≥ 4n² − n. Voglio ≥ 2(n + 1), cioè 4n² − 3n − 2 ≥ 0.', 'Per n = 1 viene −1: falso. Da n = 2 è vero.', 'Base in n = 2: x₂ = 99 ≥ 4.', 'n = 1 a parte: 10 ≥ 2.'], 'x_n ≥ 2n per ogni n ≥ 1, quindi x_n → +∞.'],
 ['p', 'A lezione, qui, si chiede 4(n + 1) invece di 2(n + 1): è più di quanto serve, e va bene lo stesso.'],
 ['es', 'dipende tutto dall’inizio (da lezione)', 'x_{n+1} = x_n²/n.', ['Con x₁ = 1: 0 ≤ x_n ≤ 1, quindi x_{n+1} ≤ x_n/n → 0.', 'Con x₁ = 2026, tesi x_n ≥ 4n: x_{n+1} ≥ 16n²/n = 16n ≥ 4(n + 1), vero per n ≥ 1.'], 'Tende a 0 nel primo caso, a +∞ nel secondo.'],
 ['es', 'radice n-esima (da lezione)', 'x_{n+1} = (3x_n + 100)^{1/n}, x₁ = 0.', ['x₂ = 100, x₃ = √400 = 20.', 'Tetto 1000 da n = 3: 3100^{1/n} ≤ 3100^{1/3} < 1000.', '100^{1/n} ≤ x_{n+1} ≤ 3100^{1/n}: tutti e due tendono a 1.'], 'x_n → 1.'],
 ['es', 'arcotangente (da lezione)', 'x_{n+1} = arctg(n·x_n), x₁ = π/2.', ['Tesi x_n ≥ π/4: per n ≥ 2, n·π/4 ≥ 1, e arctg 1 = π/4.', 'Base: x₂ = arctg(π/2) ≥ arctg 1.', 'n·x_n ≥ n·π/4 → +∞.'], 'x_n → π/2.'],
 ['es', 'da un certo punto in poi (da lezione)', 'x_{n+1} = (2^{n}·n!/n^{n})·x_n, x₁ = 1000.', ['Il fattore tende a 0: il rapporto fra due consecutivi va a 2/e < 1.', 'Quindi da un certo n₀ in poi è ≤ 1/2.', '0 ≤ x_{n+1} ≤ x_n/2 per n ≥ n₀.'], 'x_n → 0. Prima di n₀ può anche crescere: non importa.'],
 ['err', 'Verificare la base in n = 1 e usare un passo che vale da n = 2. La catena ha un <b>anello rotto</b> proprio all’inizio.'],
 ['ricorda', ['Prima il passo, poi la base.', 'Casi iniziali a mano.', 'Stima dal basso → +∞.', 'Stima più forte se non chiude.', '«Da n₀ in poi» basta.']],
 ['prova', [['Per quali n interi vale 4n² − 5n − 4 ≥ 0?', 'n ≥ 2.'], ['Limite di 5000^{1/n}?', '1.'], ['x_n ≥ √n: conclusione?', 'x_n → +∞.']]]
] },

'l16d-3': { domanda: 'Come studi Σ di qualcosa che conosci solo per ricorrenza?', pezzi: [
 ['p', 'Con il criterio del rapporto. È perfetto: chiede x_{n+1}/x_n, e la regola ti dà <b>proprio</b> x_{n+1}.'],
 ['fig', figSerie(), 'Prima però serve il limite di x_n.'],
 ['es', 'la serie e il limite (da lezione)', 'x_{n+1} = x_n²/n, x₁ = 1. So già che x_n > 0 e x_n → 0.', ['Σ 2^{n}·x_n: rapporto 2·x_{n+1}/x_n = 2x_n/n → 0. Converge.', 'n^{n}·x_n: rapporto (1 + 1/n)^{n}·((n + 1)/n)·x_n → e·1·0 = 0. Tende a 0.'], 'x_n scende così in fretta che batte perfino n^{n}.'],
 ['es', 'due volte il rapporto (da lezione)', 'Σ n^{n}·2^{n²}·x_n, stessa x_n.', ['Rapporto: (1 + 1/n)^{n}·((n + 1)/n)·2^{2n+1}·x_n.', 'Non so dove va 4^{n}·x_n: rapporto 4·x_n/n → 0, quindi tende a 0.', 'Allora anche il primo rapporto tende a 0.'], 'Converge.'],
 ['es', 'con un parametro (da lezione)', 'x_{n+1} = log(1 + x_n²), x₁ = 4. Per quali a > 0 converge Σ a^{n}·x_n?', ['log(1 + x²) < x per x > 0: la derivata della differenza è −(1 − x)²/(1 + x²) ≤ 0.', 'Quindi x_n > 0, decresce, e l’unico punto fisso è 0: x_n → 0.', 'Rapporto: a·log(1 + x_n²)/x_n → 0, perché log(1 + x²) è circa x².'], 'Per ogni a > 0.'],
 ['es', 'Σ 1/x_n (da lezione)', 'x_{n+1} = (x_n² − n)/(n + 1), x₁ = 100.', ['Tesi x_n ≥ 4n. Passo: 16n² − n ≥ 4(n + 1)², cioè 12n² − 9n − 4 ≥ 0, vero da n = 2.', 'Base: x₂ = 9999/2 ≥ 8.', 'Rapporto: x_n/x_{n+1} = (n + 1)/x_n · 1/(1 − n/x_n²).', '(n + 1)/x_n ≤ (n + 1)/(4n), e l’altro fattore tende a 1.'], 'Da un certo n in poi il rapporto è ≤ 1/2: converge.'],
 ['slide', 'Lezione 105, p. 5: le radici di 12x² − 9x − 4 sono (9 ± √<b>273</b>)/<b>24</b>, perché Δ = 81 + 4·12·4 = 273 e si divide per 2·12. Nel foglio ci sono √177 e 12. La conclusione (vero da n = 2) resta giusta: la radice positiva è circa 1,06.'],
 ['err', 'Scordare di mostrare x_n <b>> 0</b>. Con ≥ 0 il rapporto non si può scrivere: è la correzione in rosso della prof a p. 3.'],
 ['ricorda', ['Prima il limite di x_n.', 'x_n > 0, stretto.', 'Sostituire la regola nel rapporto.', 'Un secondo rapporto, se serve.', 'log(1 + x²) < x.']],
 ['prova', [['x_{n+1} = x_n/(n + 1): Σ x_n converge?', 'Sì: rapporto 1/(n + 1).'], ['x_{n+1} = 2x_n, x₀ = 1: Σ 1/x_n?', 'Converge, somma 2.'], ['x_n ≥ 8n²: Σ 1/x_n?', 'Converge per confronto con 1/n².']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
