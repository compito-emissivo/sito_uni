/* Teoria del Blocco 13 (Analisi 1, 2° semestre) · lezioni 73-76 della prof.ssa Ghisi, anno 2025/26: funzioni razionali, esponenziali, radici di primo grado.
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi2_b13_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function scat(x, y, w, t, c, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h || 32) + '" rx="8" fill="' + c + '" fill-opacity="0.14" stroke="' + c + '"/>' + s(x + w / 2, y + (h || 32) / 2 + 5, t, { a: 'middle', b: 1, g: 13.5 }); }
function figTappe() { var h = '', R = ['1. divido, se serve', '2. fattorizzo Q', '3. spezzo in fratti', '4. integro i pezzi'], c = [C.p, C.d, C.s, C.ok]; R.forEach(function (r, i) { h += scat(40, 8 + i * 48, 190, r, c[i]); if (i < 3) h += T.freccia(135, 41 + i * 48, 135, 55 + i * 48, C.mu); }); h += s(240, 77, 'qui ci si', { g: 13, c: C.d }) + s(240, 94, 'può bloccare', { g: 13, c: C.d }); return T.svg(330, 192, 'Le quattro tappe in ordine: divisione, fattorizzazione, fratti semplici, integrazione.', h); }
function figFratti() { var a = function (x) { return 1 / x; }, b = function (x) { return -1 / (x + 1); }, t = function (x) { return 1 / x / (x + 1); }; return G({ h: 220, alt: 'Per x positivo la funzione 1 su x per x più 1 è la somma di 1 su x e di meno 1 su x più 1.', x: [-0.3, 3.6], y: [-1.2, 3], tx: [[1, '1', 1]], curve: [{ f: a, da: 0.34, a: 3.4, c: C.s, w: 2 }, { f: b, da: 0, a: 3.4, c: C.d, w: 2 }, { f: t, da: 0.25, a: 3.4, c: C.p }], testi: [[1.15, 1.35, '1/x', { c: C.s, b: 1 }], [1.6, -0.75, '−1/(x + 1)', { c: C.d, b: 1 }], [0.95, 2.35, 'azzurra = la somma', { c: C.p, b: 1 }]] }); }
function figSopra() { var h = '', r = function (y, a, b, c) { h += scat(14, y, 140, a, C.mu) + T.freccia(158, y + 16, 180, y + 16, C.mu) + scat(184, y, 134, b, c); }; h += s(84, 16, 'fattore sotto', { a: 'middle', g: 13 }) + s(251, 16, 'numeratore', { a: 'middle', g: 13 }); r(26, 'primo grado', 'un numero', C.p); r(70, 'secondo, Δ < 0', 'Cx + D', C.ok); return T.svg(332, 112, 'Sopra un fattore di primo grado va un numero, sopra un secondo grado senza radici va Cx più D.', h); }
function figMult() { var h = s(166, 18, 'x³ sotto: tre gradini, nessuno saltato', { a: 'middle', b: 1, g: 13.5 }); [['A₁/x', 34], ['A₂/x²', 34], ['A₃/x³', 34]].forEach(function (r, i) { h += scat(14 + i * 106, 34 + 0 * i, 92, r[0], [C.p, C.s, C.ok][i], 36); }); h += s(60, 92, 'logaritmo', { a: 'middle', g: 13, c: C.p }) + s(219, 92, 'potenze, facili', { a: 'middle', g: 13, c: C.ok }); return T.svg(332, 104, 'Con x al cubo al denominatore servono tre pezzi, con x, x² e x³.', h); }
function figCampana() { function f(b) { return function (x) { return 1 / (x * x + b); }; } return G({ h: 200, alt: 'Due campane: 1 su x² più 1, e 1 su x² più 4, più bassa e più larga.', x: [-4.3, 5], y: [-0.2, 1.3], ty: [[1, '1', 1], [0.25, '1/4']], curve: [{ f: f(1), da: -4, a: 4, c: C.p }, { f: f(4), da: -4, a: 4, c: C.s }], testi: [[0.75, 0.85, 'b = 1: area π', { c: C.p, b: 1 }], [1.45, 0.52, 'b = 4: area π/2', { c: C.s, b: 1 }]] }); }
function figQuarto() { var h = '', i, R = 62, cx = 110, cy = 92, a, P = []; h += T.freccia(16, cy, 208, cy, C.mu) + T.freccia(cx, 176, cx, 8, C.mu) + '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="' + C.mu + '"/>'; for (i = 0; i < 4; i++) { a = M.PI / 4 + i * M.PI / 2; P.push([cx + R * M.cos(a), cy - R * M.sin(a)]); } h += L(P[0][0], P[0][1], P[3][0], P[3][1], C.ok, 1) + L(P[1][0], P[1][1], P[2][0], P[2][1], C.s, 1); P.forEach(function (p, i) { h += D.cerchio(p[0], p[1], i === 0 || i === 3 ? C.ok : C.s); }); h += s(222, 62, 'coppia destra:', { g: 13, c: C.ok }) + s(222, 80, 'x² − √2x + 1', { g: 13, c: C.ok, b: 1 }) + s(222, 118, 'coppia sinistra:', { g: 13, c: C.s }) + s(222, 136, 'x² + √2x + 1', { g: 13, c: C.s, b: 1 }); return T.svg(334, 184, 'Le quattro radici di x⁴ = −1 sul cerchio, accoppiate con le coniugate.', h); }
function figExp() { var f = function (x) { return 1 / (1 + M.exp(x)); }; return G({ h: 190, alt: 'La funzione 1 su 1 più e alla x, area da 0 a log 2.', x: [-1.3, 3.4], y: [-0.18, 0.95], tx: [[M.log(2), 'log 2']], ty: [[0.5, '1/2']], aree: [{ f: f, da: 0, a: M.log(2), c: C.ok }], seg: [[M.log(2), 0, M.log(2), 1 / 3, C.ok]], curve: [{ f: f, da: -1.2, a: 3.2, c: C.p }], testi: [[0.95, 0.45, 'area log(4/3)', { c: C.ok, b: 1 }]] }); }
function figIndici() { var h = scat(14, 14, 80, '√x', C.p) + scat(14, 60, 80, '∛x', C.s) + T.freccia(97, 30, 128, 44, C.mu) + T.freccia(97, 76, 128, 60, C.mu) + scat(131, 36, 78, 'x = y⁶', C.ok) + T.freccia(212, 44, 242, 30, C.mu) + T.freccia(212, 60, 242, 76, C.mu) + scat(245, 14, 74, 'y³', C.p) + scat(245, 60, 74, 'y²', C.s); return T.svg(332, 104, 'Con x uguale a y alla sesta, radice quadrata e radice cubica diventano y al cubo e y al quadrato.', h); }

SITO.teoria('analisi2', 'b13', {
'l13a': { filo: 'Qui smetti di cercare il trucco giusto: per P/Q c’è un <b>procedimento</b> che arriva sempre in fondo, se sai fattorizzare Q. È lungo, ma non richiede ispirazione.' },
'l13b': { filo: 'Molti integrali brutti sono funzioni razionali <b>travestite</b>. Il gioco è trovare il cambio di variabile che toglie il travestimento.' },
'l13c': { filo: 'Con √(ax² + bx + c) prima si <b>completa il quadrato</b>, poi si sceglie. Ogni caso ha la sua sostituzione, e i casi sono pochi.' },
'l13d': { filo: 'Una sostituzione universale c’è, e funziona sempre. Ma è una ruspa: prima si provano le <b>scorciatoie</b>.' },

'l13a-1': { domanda: 'Esiste un metodo che integra tutte le funzioni razionali?', pezzi: [
 ['p', 'Sì: per P(x)/Q(x), con P e Q polinomi. Il risultato è sempre fatto degli stessi mattoni: una funzione razionale, dei <b>logaritmi</b>, delle <b>arcotangenti</b>.'],
 ['fig', figTappe(), 'Sempre in quest’ordine.'],
 ['p', 'La tappa rischiosa è la seconda: per fattorizzare Q devi trovarne le radici, e in generale non si riesce. Negli esercizi si riesce.'],
 ['h', 'Tappa 1: la divisione'],
 ['f', 'P(x)/Q(x) = S(x) + R(x)/Q(x),   grado R < grado Q', [['S', 'quoziente: un polinomio, si integra subito'], ['R', 'resto'], ['quando', 'solo se grado P ≥ grado Q']]],
 ['es', 'la divisione (da lezione)', '(x⁴ + x)/(x² − 4).', ['x⁴ : x² = x². Tolgo x²(x² − 4): resta 4x² + x.', '4x² : x² = 4. Tolgo 4(x² − 4): resta x + 16.', 'Controllo: (x² + 4)(x² − 4) + x + 16 = x⁴ + x.'], 'x² + 4 + (x + 16)/(x² − 4).'],
 ['p', 'Spesso basta <b>aggiungere e togliere</b> senza fare la divisione in colonna: x²/(x² + 1) = (x² + 1 − 1)/(x² + 1) = 1 − 1/(x² + 1).'],
 ['es', 'aggiungere e togliere (costruito)', '∫_{0}^{1} x³/(x² + 1) dx.', ['x³ = x(x² + 1) − x.', '∫_{0}^{1} x dx − ∫_{0}^{1} x/(x² + 1) dx.'], '1/2 − (log 2)/2, circa 0,153.'],
 ['err', 'Saltare la divisione. Se grado P ≥ grado Q i fratti semplici <b>non hanno soluzione</b>: il sistema viene impossibile e perdi dieci minuti.'],
 ['ricorda', ['Le quattro tappe.', 'Di che cosa è fatto il risultato.', 'Quando serve dividere.', 'Quale tappa può bloccare.', 'Aggiungere e togliere.']],
 ['prova', [['(x² + 1)/x: come si integra?', 'x + 1/x: viene x²/2 + log|x|.'], ['Grado 2 sopra e 2 sotto: divido?', 'Sì.'], ['Può uscire un arcoseno da P/Q?', 'No.']]]
] },

'l13a-2': { domanda: 'Come si spezza una frazione in pezzi che sai integrare?', pezzi: [
 ['p', 'Sommare 1/x e −1/(x + 1) è facile: viene 1/(x(x + 1)). Noi vogliamo il percorso <b>inverso</b>: partire dalla frazione e ritrovare gli addendi, perché quelli si integrano a vista.'],
 ['fig', figFratti(), 'Una funzione difficile è la somma di due facili.'],
 ['f', 'P(x)/((x − x₁)…(x − x_k)) = A₁/(x − x₁) + … + A_k/(x − x_k)', [['ipotesi', 'grado P < k, radici reali tutte <b>diverse</b>'], ['A_i', 'numeri: esistono e sono unici']]],
 ['h', 'Trovare i coefficienti'],
 ['p', '<b>Metodo lento</b>: denominatore comune, poi uguagli i coefficienti di ogni potenza di x. Viene un sistema lineare di k equazioni in k incognite, con una sola soluzione.'],
 ['p', '<b>Metodo veloce</b>: nell’uguaglianza fra i numeratori metti al posto di x una radice. Tutti i pezzi tranne uno si annullano.'],
 ['es', 'il metodo veloce (da lezione)', '(x² + x + 1)/(x(x + 1)(x + 2)).', ['A₁(x + 1)(x + 2) + A₂x(x + 2) + A₃x(x + 1) = x² + x + 1.', 'x = 0: 2A₁ = 1.', 'x = −1: −A₂ = 1.', 'x = −2: 2A₃ = 3.'], 'A₁ = 1/2, A₂ = −1, A₃ = 3/2.'],
 ['f', '∫ A/(x − x₀) dx = A·log|x − x₀|', [['dove', 'su un intervallo che non contiene x₀']]],
 ['es', 'fino in fondo (costruito)', '∫_{3}^{4} (x + 4)/(x² − x − 2) dx.', ['x² − x − 2 = (x − 2)(x + 1).', 'x + 4 = A(x + 1) + B(x − 2): x = 2 dà A = 2, x = −1 dà B = −1.', '[2·log(x − 2) − log(x + 1)]_{3}^{4} = 2·log 2 − log 5 + log 4.'], '4·log 2 − log 5 = log(16/5), circa 1,163.'],
 ['idea', 'Controllo in cinque secondi: metti un valore comodo di x, per esempio 1, nella frazione di partenza e nella somma. Devono dare lo stesso numero.'],
 ['err', 'Dimenticare il coefficiente di x nei fattori: ∫ 1/(2x + 1) dx = <b>(1/2)</b>·log|2x + 1|.'],
 ['ricorda', ['La forma della decomposizione.', 'Le due ipotesi: grado e radici diverse.', 'Il metodo veloce.', 'Il logaritmo col modulo.', 'Il controllo con un valore.']],
 ['prova', [['1/(x(x + 1)) = ?', '1/x − 1/(x + 1).'], ['1/(x² − 4): quali pezzi?', 'A/(x − 2) + B/(x + 2), con A = 1/4 e B = −1/4.'], ['∫ 1/(3 − x) dx?', '−log|3 − x|.']]]
] },

'l13a-3': { domanda: 'E se un fattore del denominatore non ha radici?', pezzi: [
 ['p', 'x² + 1 non si spezza in fattori reali di primo grado. Resta un blocco unico, e sopra vuole un numeratore <b>più ricco</b>: non un numero, ma Cx + D.'],
 ['fig', figSopra(), 'Il numeratore ha sempre un grado in meno del fattore.'],
 ['f', 'P(x)/((x − x₁)(x² + px + q)) = A/(x − x₁) + (Cx + D)/(x² + px + q)', [['ipotesi', 'grado P < 3 e p² − 4q < 0']]],
 ['p', 'Regola per non sbagliare: il numero dei coefficienti deve essere uguale al <b>grado</b> del denominatore. Qui 3 e 3.'],
 ['es', 'due radici reali e due no (da lezione)', '(2x + 3)/(x⁴ − 1).', ['x⁴ − 1 = (x − 1)(x + 1)(x² + 1).', 'Numeratori: 2x + 3 = A(x + 1)(x² + 1) + B(x − 1)(x² + 1) + (Cx + D)(x² − 1).', 'x = 1: 4·A = 5. x = −1: −4·B = 1.', 'x = 0: 3 = A − B − D, quindi D = −3/2.', 'Grado 3: A + B + C = 0, quindi C = −1.'], 'A = 5/4, B = −1/4, C = −1, D = −3/2.'],
 ['h', 'Con i numeri complessi'],
 ['p', 'La scorciatoia della lezione: metti anche <b>x = i</b>. Allora x² + 1 = 0, spariscono A e B, e resta 2i + 3 = −2(Ci + D). Parte reale e parte immaginaria danno D e C in un colpo.'],
 ['err', 'Scrivere solo un numero sopra x² + 1. Il sistema viene quasi sempre impossibile: hai tolto un’incognita che serviva.'],
 ['ricorda', ['Cx + D sopra il secondo grado.', 'Coefficienti = grado di Q.', 'Le radici reali per prime.', 'Poi x = 0 e il grado massimo.', 'Il trucco x = i.']],
 ['prova', [['1/(x(x² + 1)) = ?', '1/x − x/(x² + 1).'], ['x² + x − 2 va trattato come blocco?', 'No: (x − 1)(x + 2).'], ['Come capisci se è un blocco?', 'Δ < 0.']]]
] },

'l13a-4': { domanda: 'Che cosa succede quando una radice è doppia o tripla?', pezzi: [
 ['p', 'Con x² sotto non basta A/x, e non basta B/x²: servono <b>tutti e due</b>. Con esponente m servono m pezzi, uno per ogni potenza da 1 a m.'],
 ['fig', figMult(), 'Tutte le potenze, dalla prima all’ultima.'],
 ['f', '(x − x₀)^m  →  A₁/(x − x₀) + A₂/(x − x₀)² + … + A_m/(x − x₀)^m', [['secondo grado', 'stessa cosa, con numeratori C_i x + D_i']]],
 ['es', 'radice doppia (da lezione)', '(x + 3)/(x²(x + 1)).', ['x + 3 = A·x(x + 1) + B(x + 1) + C·x².', 'x = 0: B = 3. x = −1: C = 2.', 'Un altro valore, x = 1: 2·A + 6 + 2 = 4, quindi A = −2.'], '−2/x + 3/x² + 2/(x + 1).'],
 ['p', 'Le potenze dalla seconda in poi non danno logaritmi: ∫ dx/(x − x₀)² = −1/(x − x₀).'],
 ['h', 'Il metodo di Hermite'],
 ['p', 'Un’altra strada: metti i fattori <b>come se fossero tutti semplici</b>, e raccogli il resto dentro una derivata.'],
 ['f', 'P(x)/((x − 1)³(x² + 1)²) = A/(x − 1) + (Bx + C)/(x² + 1) + d/dx [ R(x)/((x − 1)²(x² + 1)) ]', [['sotto R', 'stessi fattori, con l’esponente calato di 1'], ['R', 'polinomio di grado minore del suo denominatore: qui al più 3'], ['ipotesi', 'grado P < 7']]],
 ['p', 'Il vantaggio: l’integrale di una derivata è <b>gratis</b>. Lo svantaggio: devi derivare una frazione con dentro delle lettere. Conviene quando ci sono fattori di secondo grado al quadrato.'],
 ['es', 'Hermite in piccolo (costruito)', '(x + 3)/(x²(x + 1)) = A/x + B/(x + 1) + d/dx [K/x].', ['d/dx [K/x] = −K/x².', 'Dal confronto con prima: A = −2, B = 2, K = −3.'], 'Primitiva: −2·log|x| + 2·log|x + 1| − 3/x.'],
 ['err', 'Con x²(x + 1) scrivere solo B/x² + C/(x + 1). Manca A/x: conta i coefficienti, devono essere 3.'],
 ['ricorda', ['Un pezzo per ogni potenza.', 'Quali pezzi danno logaritmi.', 'La forma di Hermite.', 'Il grado di R.', 'Quando conviene.']],
 ['prova', [['Quanti coefficienti per 1/(x − 1)⁴?', '4, ma è già un fratto semplice.'], ['∫ dx/(x − 1)³?', '−1/(2(x − 1)²).'], ['x/(x + 1)² = ?', '1/(x + 1) − 1/(x + 1)².']]]
] },

'l13a-5': { domanda: 'Come integri un secondo grado senza radici?', pezzi: [
 ['p', 'Due pezzi, due destini. La parte con <b>x sopra</b> diventa un logaritmo, la parte <b>costante</b> diventa un’arcotangente. Il lavoro è separarle.'],
 ['f', '∫ dx/(x² + b) = (1/√b)·arctg(x/√b)', [['b', '> 0'], ['caso b = 1', 'arctg x']]],
 ['fig', figCampana(), 'Su tutta la retta: con b più grande, area più piccola.'],
 ['passi', 'Ricetta per (Ax + B)/(x² + px + q)', [['2x + p', 'è la derivata del denominatore: la faccio comparire sopra'], ['Ax + B = (A/2)(2x + p) + (B − Ap/2)', 'aggiungo e tolgo'], ['il primo pezzo dà (A/2)·log(x² + px + q)', 'senza modulo: il denominatore è sempre positivo'], ['x² + px + q = (x + p/2)² + b', 'completo il quadrato: b = q − p²/4 > 0'], ['il secondo pezzo dà un’arcotangente in x + p/2', 'con la formula qui sopra']]],
 ['es', 'tutto insieme (da lezione)', 'Una primitiva di x/(x² + x + 1).', ['x = (1/2)(2x + 1) − 1/2.', 'Primo pezzo: (1/2)·log(x² + x + 1).', 'x² + x + 1 = (x + 1/2)² + 3/4, quindi √b = √3/2.', 'Secondo: −(1/2)·(2/√3)·arctg((2x + 1)/√3).'], '(1/2)·log(x² + x + 1) − (1/√3)·arctg((2x + 1)/√3).'],
 ['es', 'con gli estremi (costruito)', '∫_{1}^{3} dx/(x² − 2x + 5).', ['(x − 1)² + 4: √b = 2.', '[(1/2)·arctg((x − 1)/2)]_{1}^{3} = (1/2)·arctg 1.'], 'π/8.'],
 ['p', 'Se davanti a x² c’è un numero a, <b>raccoglilo</b> per prima cosa: 4x² + 3 = 4(x² + 3/4).'],
 ['err', 'Perdere il fattore 1/√b davanti. Derivando arctg(x/2) esce già un 1/2: ∫ dx/(x² + 4) = <b>(1/2)</b>·arctg(x/2), non (1/4).'],
 ['ricorda', ['La formula con b.', 'x sopra: logaritmo.', 'Costante sopra: arcotangente.', 'Completare il quadrato.', 'Raccogliere a.']],
 ['prova', [['∫ x/(4x² + 3) dx?', '(1/8)·log(4x² + 3).'], ['x² − 6x + 10 = ?', '(x − 3)² + 1.'], ['∫ dx/(x² + 2)?', '(1/√2)·arctg(x/√2).']]]
] },

'l13a-6': { domanda: 'Come tratti (x² + 1)² e x⁴ + 1?', pezzi: [
 ['p', 'Sono i due casi che fanno più paura. Il primo si risolve <b>abbassando la potenza</b>, il secondo scoprendo che <b>si fattorizza</b> anche se non ha radici.'],
 ['h', '1/(1 + x²)²'],
 ['passi', 'Abbasso l’esponente', [['1/(1 + x²)² = (1 + x² − x²)/(1 + x²)²', 'aggiungo e tolgo x²'], ['= 1/(1 + x²) − x·x/(1 + x²)²', 'il primo è un’arcotangente'], ['∫ x·[x/(1 + x²)²] dx = −x/(2(1 + x²)) + (1/2)·arctg x', 'per parti: la primitiva di x/(1 + x²)² è −1/(2(1 + x²))'], ['arctg x − (quello)', 'metto insieme']]],
 ['f', '∫ dx/(1 + x²)² = (1/2)·(arctg x + x/(1 + x²))', [['con esponente n', 'stesso trucco: ogni giro lo abbassa di 1']]],
 ['p', 'Hermite dà lo stesso: 1/(1 + x²)² = (1/2)/(1 + x²) + d/dx [ (x/2)/(1 + x²) ].'],
 ['h', 'x⁴ + 1'],
 ['p', 'Non ha radici reali, ma un polinomio reale si spezza <b>sempre</b> in fattori di grado 1 e 2. Basta completare il quadrato «dall’altra parte».'],
 ['f', 'x⁴ + 1 = (x² + 1)² − 2x² = (x² + 1 − √2·x)(x² + 1 + √2·x)', [['trucco', 'differenza di quadrati']]],
 ['fig', figQuarto(), 'Le quattro radici complesse, a coppie coniugate, danno i due fattori.'],
 ['es', 'x²/(1 + x⁴), finito (completato da qui)', '∫_{0}^{1} x²/(1 + x⁴) dx.', ['x² = (Ax + B)(x² + √2x + 1) + (Cx + D)(x² − √2x + 1).', 'Viene B = D = 0, A = 1/(2√2), C = −1/(2√2).', 'Primitiva: (1/(4√2))·log((x² − √2x + 1)/(x² + √2x + 1)) + (1/(2√2))·(arctg(√2x + 1) + arctg(√2x − 1)).'], '(π − 2·log(1 + √2))/(4√2) ≈ 0,244.'],
 ['err', 'Dire «x⁴ + 1 non ha radici, quindi non si fattorizza». Vale solo per i polinomi di secondo grado.'],
 ['ricorda', ['Aggiungere e togliere x².', 'La primitiva di 1/(1 + x²)².', 'La fattorizzazione di x⁴ + 1.', 'Il legame con le radici quarte.', 'Come si ripete con n.']],
 ['prova', [['∫ di 1/(1 + x²)² da 0 a 1?', 'π/8 + 1/4.'], ['x⁴ + x² + 1 = ?', '(x² + 1)² − x² = (x² − x + 1)(x² + x + 1).'], ['∫ x/(1 + x²)² dx?', '−1/(2(1 + x²)).']]]
] },

'l13b-1': { domanda: 'Che cosa fai se dappertutto c’è e^x?', pezzi: [
 ['p', 'Lo chiami y. Tutti gli altri esponenziali sono sue potenze: e^{2x} = y², e^{−x} = 1/y. Quello che resta è una funzione razionale.'],
 ['f', 'y = e^x,   x = log y,   dx = dy/y', [['y', '> 0: i moduli nei logaritmi di y non servono']]],
 ['fig', figExp(), '1/(1 + e^x) diventa 1/(y(1 + y)).'],
 ['es', 'il modello (costruito)', '∫_{0}^{log 2} dx/(1 + e^x).', ['y va da 1 a 2, dx = dy/y.', '∫_{1}^{2} dy/(y(1 + y)) = [log(y/(1 + y))]_{1}^{2}.', 'log(2/3) − log(1/2).'], 'log(4/3), circa 0,288.'],
 ['es', 'con un’arcotangente (da lezione)', 'Una primitiva di (e^x + 1)/(e^{2x} + 1).', ['Diventa (y + 1)/(y(y² + 1)) = 1/y + (1 − y)/(y² + 1).', 'log y + arctg y − (1/2)·log(1 + y²).', 'Torno a x: log e^x = x.'], 'x + arctg(e^x) − (1/2)·log(1 + e^{2x}).'],
 ['h', 'Con un’altra base'],
 ['p', 'Con 3^x fai lo stesso, ma la derivata porta un log 3: <b>dx = dy/(y·log 3)</b>. E 27^x = (3^x)³ = y³.'],
 ['es', 'base 2 (costruito)', '∫_{0}^{1} 4^x/(2^x + 1) dx.', ['y = 2^x da 1 a 2: ∫ y²/(y + 1) · dy/(y·log 2).', 'y/(y + 1) = 1 − 1/(y + 1).', '(1 − log(3/2))/log 2.'], 'Circa 0,858.'],
 ['err', 'Dimenticare il <b>dy/y</b>. Sostituire e^x con y e scrivere dx = dy è l’errore più comune di tutti.'],
 ['ricorda', ['y = e^x, dx = dy/y.', 'Le potenze.', 'La base 3.', 'Gli estremi.', 'y > 0.']],
 ['prova', [['e^{−2x} in y?', '1/y².'], ['∫ e^x/(e^x + 1) dx?', 'log(e^x + 1), senza sostituire.'], ['8^x con y = 2^x?', 'y³.']]]
] },

'l13b-2': { domanda: 'Come fai sparire una radice?', pezzi: [
 ['p', 'Chiami y <b>tutta la radice</b>. Se dentro c’è il primo grado, ricavi x senza altre radici, e tutto diventa razionale.'],
 ['f', '√(ax + b) = y   ⟹   x = (y² − b)/a,   dx = (2y/a) dy', [['a', '≠ 0'], ['y', '≥ 0']]],
 ['es', 'il modello (costruito)', '∫_{0}^{4} dx/(1 + √x).', ['x = y², dx = 2y dy, y da 0 a 2.', '2y/(1 + y) = 2 − 2/(1 + y).'], '4 − 2·log 3, circa 1,803.'],
 ['h', 'Radici con indici diversi'],
 ['p', 'Serve una y che le faccia sparire <b>tutte</b>: l’esponente è il minimo comune multiplo degli indici.'],
 ['fig', figIndici(), 'Indici 2 e 3: minimo comune multiplo 6, dx = 6y⁵ dy.'],
 ['es', 'indici 2 e 3 (costruito)', '∫_{0}^{1} dx/(√x + ∛x).', ['x = y⁶: 6y⁵/(y³ + y²) = 6y³/(y + 1).', 'Divisione: y³ = (y + 1)(y² − y + 1) − 1.', '6·[y³/3 − y²/2 + y − log(1 + y)]_{0}^{1} = 6·(5/6 − log 2).'], '5 − 6·log 2, circa 0,841.'],
 ['h', 'Radice di un quoziente'],
 ['p', 'Anche √((x + 3)/(x + 1)) va bene: elevando, x + 3 = y²(x + 1) è di <b>primo grado in x</b>.'],
 ['passi', 'x e dx', [['x(1 − y²) = y² − 3', 'raccolgo x'], ['x = (y² − 3)/(1 − y²)', 'niente radici'], ['dx = −4y/(1 − y²)² dy', 'derivata del quoziente']]],
 ['err', 'Sostituire la radice e lasciare dx com’era. Prima ricavi x, <b>poi</b> derivi: dx = 2y dy, non dy.'],
 ['ricorda', ['y = tutta la radice.', 'x e dx in funzione di y.', 'Il minimo comune multiplo.', 'La radice di un quoziente.', 'Spesso dopo serve la divisione.']],
 ['prova', [['√x e ⁴√x: quale y?', 'x = y⁴.'], ['Con y = √(3x + 4), dx = ?', '(2/3)·y dy.'], ['∫ x/√(x + 1) dx: serve la y?', 'Aiuta: diventa ∫ 2(y² − 1) dy.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
