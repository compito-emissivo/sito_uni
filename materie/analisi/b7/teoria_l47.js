/* Teoria del Blocco 7 di Analisi, terza parte · lezioni 47-49 della prof.ssa Ghisi (serie di potenze, serie di Taylor, calcolo di somme).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b7_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function rett(x, y, w, h, c, p) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="' + (p ? c : 'none') + '"' + (p ? ' fill-opacity="0.2"' : '') + ' stroke="' + c + '" stroke-width="2"/>'; }
function freccia(x, y, X, Y, c) { var a = M.atan2(Y - y, X - x), k = 8; return L(x, y, X, Y, c, 2) + L(X, Y, X - k * M.cos(a - 0.5), Y - k * M.sin(a - 0.5), c, 2) + L(X, Y, X - k * M.cos(a + 0.5), Y - k * M.sin(a + 0.5), c, 2); }
/* estremo di un intervallo: pieno se compreso, vuoto se escluso */
function est(x, y, c, p) { return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + (p ? c : '#0f1424') + '" stroke="' + c + '" stroke-width="2.5"/>'; }
function figR() { var y = 62, h = L(16, y, 88, y, C.d, 5) + L(88, y, 246, y, C.ok, 5) + L(246, y, 318, y, C.d, 5) + est(88, y, C.s, 1) + est(246, y, C.s, 1) + L(167, y - 7, 167, y + 7, C.t, 2); h += s(88, 90, '−R', { a: 'middle', b: 1 }) + s(167, 90, '0', { a: 'middle' }) + s(246, 90, 'R', { a: 'middle', b: 1 }) + s(167, 40, 'converge', { a: 'middle', c: C.ok, b: 1 }) + s(44, 40, 'no', { a: 'middle', c: C.d, b: 1 }) + s(290, 40, 'no', { a: 'middle', c: C.d, b: 1 }) + s(167, 118, 'nei due estremi: da controllare', { a: 'middle', c: C.s, b: 1 }); return T.svg(334, 130, 'Asse delle x: la serie converge fra meno R e R, fuori no, negli estremi dipende.', h); }
function figEstremi() { var h = '', r = [['Σ x^n', 0, 0], ['Σ x^n/n', 1, 0], ['Σ x^n/n²', 1, 1]], i, y; for (i = 0; i < 3; i++) { y = 34 + i * 44; h += s(8, y + 5, r[i][0], { b: 1 }) + L(120, y, 280, y, C.ok, 4) + est(120, y, C.ok, r[i][1]) + est(280, y, C.ok, r[i][2]); } h += s(120, 156, '−1', { a: 'middle' }) + s(280, 156, '1', { a: 'middle' }) + s(167, 182, 'pieno = compreso, vuoto = escluso', { a: 'middle', g: 13 }); return T.svg(334, 194, 'Tre serie con raggio 1: la prima esclude entrambi gli estremi, la seconda comprende solo meno 1, la terza tutti e due.', h); }
function figSen() { function p(n) { return function (x) { var S = 0, t = x, k; for (k = 0; k <= n; k++) { S += t; t *= -x * x / ((2 * k + 2) * (2 * k + 3)); } return S; }; } return D.piano({ w: 330, h: 220, alt: 'Il seno e tre somme parziali della sua serie: più termini, più a lungo restano incollate.', x: [-0.6, 9.6], y: [-2.1, 2.7], nx: 'x', ny: '', curve: [{ f: p(1), da: 0, a: 3.55, c: C.d, w: 2 }, { f: p(3), da: 0, a: 5.25, c: C.s, w: 2 }, { f: p(5), da: 0, a: 6.9, c: C.ok, w: 2 }, { f: M.sin, da: 0, a: 9.2, c: C.p, w: 3 }], testi: [[0.4, 2.2, 'grado 3', { c: C.d, b: 1 }], [2.7, 2.2, 'grado 7', { c: C.s, b: 1 }], [5, 2.2, 'grado 11', { c: C.ok, b: 1 }], [7.5, 1.35, 'sen x', { c: C.p, b: 1 }]] }); }
function figLog() { function p(n) { return function (x) { var S = 0, k; for (k = 1; k <= n; k++) S += (k % 2 ? 1 : -1) * M.pow(x, k) / k; return S; }; } return D.piano({ w: 330, h: 220, alt: 'Il logaritmo di 1 più x e due somme parziali: oltre x uguale 1 le somme scappano via.', x: [-1.25, 2.4], y: [-2.6, 2.4], nx: 'x', ny: '', seg: [[1, -2.3, 1, 2.1, C.mu, 1], [-1, -2.3, -1, 2.1, C.mu, 1]], curve: [{ f: p(5), da: -0.98, a: 1.62, c: C.s, w: 2 }, { f: p(12), da: -0.98, a: 1.31, c: C.d, w: 2 }, { f: function (x) { return M.log(1 + x); }, da: -0.91, a: 2.2, c: C.p, w: 3 }], testi: [[0.88, -0.32, '1', {}], [-1.22, -0.32, '−1', {}], [1.5, 0.45, 'log(1 + x)', { c: C.p, b: 1 }], [0.2, 1.75, '5 termini', { c: C.s, b: 1 }], [0.12, -1.6, '12 termini', { c: C.d, b: 1 }]] }); }
function figY() { var h = L(20, 52, 314, 52, C.p, 2) + L(20, 122, 314, 122, C.ok, 2) + L(77, 52, 257, 52, C.p, 6) + L(167, 122, 287, 122, C.ok, 6) + est(77, 52, C.p, 0) + est(257, 52, C.p, 0) + est(287, 122, C.ok, 0) + freccia(80, 60, 276, 114, C.mu) + freccia(258, 60, 284, 112, C.mu); h += s(20, 36, 'x', { b: 1, c: C.p }) + s(77, 36, '−3', { a: 'middle' }) + s(167, 36, '0', { a: 'middle' }) + s(257, 36, '3', { a: 'middle' }) + s(20, 148, 'y = x²', { b: 1, c: C.ok }) + s(167, 148, '0', { a: 'middle' }) + s(287, 148, '9', { a: 'middle' }); return T.svg(334, 160, 'Con y uguale x al quadrato, y minore di 9 corrisponde a x fra meno 3 e 3: i due estremi finiscono nello stesso punto.', h); }
function figMacchina() { var h = '', t = ['Σ x^n = 1/(1 − x)', 'Σ n·x^{n−1} = 1/(1 − x)²', 'Σ n·x^n = x/(1 − x)²'], c = [C.p, C.s, C.ok], i; for (i = 0; i < 3; i++) h += rett(48, 10 + i * 68, 238, 36, c[i], 1) + s(167, 33 + i * 68, t[i], { a: 'middle', b: 1 }); h += freccia(110, 49, 110, 75, C.mu) + freccia(110, 117, 110, 143, C.mu) + s(126, 67, 'derivo', { g: 13 }) + s(126, 135, 'moltiplico per x', { g: 13 }); return T.svg(334, 192, 'Dalla geometrica, derivando e moltiplicando per x, si ottiene la somma di n per x alla n.', h); }
function figArcc() { return D.piano({ w: 330, h: 210, alt: 'Arcocoseno di 1 meno x e radice di 2x: vicino a zero coincidono e partono in verticale.', x: [-0.25, 2.5], y: [-0.4, 3.5], nx: 'x', ny: '', tx: [[2, '2']], curve: [{ f: function (x) { return M.acos(1 - x); }, da: 0, a: 2, c: C.p, w: 3 }, { f: function (x) { return M.sqrt(2 * x); }, da: 0, a: 2.2, c: C.ok, w: 2 }], testi: [[0.75, 2.55, 'arccos(1 − x)', { c: C.p, b: 1 }], [1.3, 1.15, '√(2x)', { c: C.ok, b: 1 }]] }); }
function figAt() { var q = [], n, x; for (n = 1; n <= 5; n++) { x = n / (n * n + 1) * 2; q.push([x, M.atan(x * 1.6), C.ok, 0, 4.5]); q.push([x, 0, C.d, 0, 4.5]); } return D.piano({ w: 330, h: 200, alt: 'I valori b_n si spostano verso zero; una funzione crescente li manda in valori che scendono nello stesso ordine.', x: [-0.12, 1.35], y: [-0.32, 1.25], nx: '', ny: '', seg: q.filter(function (p) { return p[1]; }).map(function (p) { return [p[0], 0, p[0], p[1], C.mu, 1]; }), curve: [{ f: function (x) { return M.atan(1.6 * x); }, da: 0, a: 1.25, c: C.p, w: 2.5 }], punti: q, testi: [[0.02, 1.08, 'f crescente', { c: C.p, b: 1 }], [0.4, -0.24, 'i b_n vanno verso sinistra', { c: C.d, g: 12.5 }], [1.05, 0.72, 'f(b₁)', { c: C.ok, b: 1 }]] }); }
function figQuattro() { var y = 56, h = L(16, y, 318, y, C.mu, 2) + L(87, y, 247, y, C.ok, 6) + est(87, y, C.ok, 0) + est(247, y, C.ok, 0) + '<circle cx="167" cy="56" r="5" fill="' + C.s + '"/>'; h += s(87, 86, '11/3', { a: 'middle', b: 1 }) + s(167, 86, '4', { a: 'middle', b: 1 }) + s(247, 86, '13/3', { a: 'middle', b: 1 }) + s(127, 36, '1/3', { a: 'middle' }) + s(207, 36, '1/3', { a: 'middle' }) + s(312, 86, 'x', { a: 'middle' }); return T.svg(334, 98, 'Intervallo di centro 4 e raggio un terzo: da 11 terzi a 13 terzi, estremi esclusi.', h); }

SITO.teoria('analisi', 'b7', {
'l47': { filo: 'Una <b>serie di potenze</b> è un polinomio che non finisce mai. Per alcuni x converge e per altri no, ma con una regola molto ordinata: un intervallo simmetrico. E qui si chiude il cerchio con Taylor.' },
'l48': { filo: 'Ora che sai dove converge, usi le serie di potenze per <b>calcolare</b>: valori come log 2 e π/4, e somme che da sole sembravano impossibili. Bastano la geometrica, le derivate e un po’ di pulizia.' },
'l49': { filo: 'Esercizi misti: un limite dove Taylor non si può usare, una monotonia dimostrata in due righe, e una serie dove trovare sia l’insieme di convergenza sia la somma. È il formato delle domande d’esame.' },

'l47-1': { domanda: 'Per quali x converge Σ a_n x^n?', pezzi: [
 ['p', 'Qui x è un parametro: per ogni x hai una serie numerica diversa. In x = 0 converge sempre, perché resta solo a₀. Più ti allontani da 0, più x^n pesa. C’è una distanza oltre la quale non ce la fa più: si chiama <b>raggio di convergenza</b>, R.'],
 ['fig', figR(), 'Dentro converge, fuori no. Sul bordo il raggio non decide.'],
 ['tab', ['dove', 'che cosa succede'], [['|x| < R', 'converge (assolutamente)'], ['|x| > R', 'non converge'], ['x = R, x = −R', 'dipende dalla serie: si controlla a mano']]],
 ['p', 'R può essere 0 (converge solo in x = 0) oppure +∞ (converge per ogni x). Se la serie è Σ a_n(x − x₀)^n il centro è x₀ e l’intervallo diventa ]x₀ − R, x₀ + R[.'],
 ['f', 'se ⁿ√|a_n| → L, allora R = 1/L', [['L = 0', 'R = +∞'], ['L = +∞', 'R = 0'], ['attenzione', 'si prende il coefficiente senza x, in modulo']]],
 ['passi', 'Dimostrazione, con 0 < L < +∞', [['studio i moduli: ⁿ√(|a_n|·|x|^n) = |x|·ⁿ√|a_n| → |x|·L', 'criterio della radice con x fissato'], ['|x|·L < 1, cioè |x| < 1/L', 'converge assolutamente, quindi converge'], ['|x|·L > 1, cioè |x| > 1/L', 'il termine in modulo va a +∞: salta la CN, non converge']]],
 ['p', 'Nota il secondo caso: non dici «non converge assolutamente», dici proprio «non converge». La radice, quando dà più di 1, fa saltare la CN.'],
 ['p', 'Se esiste il limite di |a_{n+1}|/|a_n|, è lo stesso L: con i fattoriali usa quello.'],
 ['es', 'tre raggi (costruito)', '1) Σ (n + 1)·x^n/5^n.   2) Σ n^n·x^n.   3) Σ x^n/n^n.', ['1) ⁿ√((n + 1)/5^n) → 1/5: R = 5.', '2) ⁿ√(n^n) = n → +∞: R = 0, converge solo in 0.', '3) 1/n → 0: R = +∞, converge per ogni x.'], '5, 0 e +∞. Gli ultimi due sono gli esempi di lezione.'],
 ['int', 'Perché è un intervallo simmetrico? Se la serie converge in un punto c, i termini a_n c^n vanno a 0, quindi sono limitati da un numero K. Allora |a_n x^n| ≤ K·(|x|/|c|)^n: per |x| < |c| è sotto una geometrica che converge. Se arriva a distanza |c|, copre tutto quello che sta più vicino.'],
 ['err', 'Scrivere R = L. Se i coefficienti crescono come 3^n, la serie fa <b>più</b> fatica, quindi il raggio è più piccolo: 1/3.'],
 ['ricorda', ['Le tre zone dell’asse.', 'La formula per R con i casi limite.', 'La dimostrazione con la radice.', 'Che cosa cambia con il centro x₀.', 'Perché R è l’inverso di L.']],
 ['prova', [['Σ 7^n x^n?', 'R = 1/7.'], ['Σ n^100·x^n?', 'R = 1: le potenze di n non spostano il raggio.'], ['Converge in x = 4: e in x = −3?', 'Sì: R ≥ 4.']]]
] },

'l47-2': { domanda: 'Che cosa succede proprio agli estremi?', pezzi: [
 ['p', 'Il raggio si trova con la radice. Sul bordo la radice vale 1, il caso in cui il criterio tace. Quindi <b>sostituisci</b> x = R e x = −R e studi due serie numeriche normali, con tutti i criteri che hai.'],
 ['fig', figEstremi(), 'Stesso raggio, tre risposte diverse.'],
 ['tab', ['serie (R = 1)', 'in x = 1', 'in x = −1', 'insieme'], [['Σ x^n', 'Σ 1: diverge', 'Σ (−1)^n: indeterminata', ']−1, 1['], ['Σ x^n/n', 'Σ 1/n: diverge', 'Σ (−1)^n/n: Leibniz', '[−1, 1['], ['Σ x^n/n²', 'Σ 1/n²: converge', 'assolutamente', '[−1, 1]']]],
 ['passi', 'Σ 3^n x^n/n, tutta', [['ⁿ√(3^n/n) = 3/ⁿ√n → 3', 'R = 1/3'], ['x = 1/3: 3^n/(n·3^n) = 1/n', 'diverge'], ['x = −1/3: (−1)^n/n', 'converge per Leibniz'], ['[−1/3, 1/3[', 'insieme di convergenza']]],
 ['p', 'Quando sostituisci, la potenza R^n si cancella <b>sempre</b> con quella dei coefficienti. Se non si cancella, hai sbagliato il raggio: è un controllo gratuito.'],
 ['h', 'La procedura in quattro righe'],
 ['ul', ['centro x₀: il numero che annulla la parentesi;', 'R con la radice o il rapporto sui coefficienti;', 'sostituisco x₀ + R e x₀ − R, uno alla volta;', 'scrivo l’intervallo con le parentesi giuste.']],
 ['es', 'con centro spostato (costruito)', 'Σ_{n≥1} (x + 1)^n/(√n·2^n).', ['Centro −1, ⁿ√(1/(√n·2^n)) → 1/2: R = 2. Estremi −3 e 1.', 'x = 1: 2^n/(√n·2^n) = 1/√n, diverge.', 'x = −3: (−2)^n/(√n·2^n) = (−1)^n/√n, converge per Leibniz.'], 'Insieme di convergenza: [−3, 1[.'],
 ['idea', 'Se in un estremo i moduli convergono, convergono anche nell’altro, perché i moduli sono gli stessi. Due conti al prezzo di uno. Se invece in un estremo la serie converge senza essere assoluta, l’altro va fatto.'],
 ['err', 'Pensare che un estremo decida l’altro. Σ (−1)^n x^n/n converge in 1 e non in −1: il contrario di Σ x^n/n.'],
 ['err', 'Scrivere «R = ]−1, 1[». R è un numero, la distanza. L’intervallo è l’insieme di convergenza.'],
 ['ricorda', ['Le tre serie con R = 1.', 'La serie con 3^n.', 'Il controllo della potenza che si cancella.', 'La procedura in quattro righe.', 'La scorciatoia con i moduli.']],
 ['prova', [['Σ x^n/(n²·4^n)?', '[−4, 4].'], ['Σ n·x^n?', ']−1, 1[: agli estremi il termine non va a 0.'], ['Σ (x − 5)^n/n?', '[4, 6[.']]]
] },

'l47-3': { domanda: 'Che legame c’è fra le serie e gli sviluppi di Taylor?', pezzi: [
 ['p', 'Nello sviluppo di Taylor ti fermi all’ordine n e scrivi un o piccolo. E se non ti fermassi mai? Ottieni la <b>serie di Taylor</b>: niente più errore, ma una somma infinita.'],
 ['f', 'Σ_{n=0}^{∞} f^{(n)}(0)·x^n/n!', [['è una serie di potenze', 'con a_n = f^{(n)}(0)/n!'], ['analitica', 'si dice di una f che, vicino a 0, è uguale alla sua serie di Taylor']]],
 ['tab', ['funzione', 'serie', 'raggio'], [['e^x', 'Σ x^n/n!', '+∞'], ['sen x', 'Σ (−1)^n x^{2n+1}/(2n + 1)!', '+∞'], ['cos x', 'Σ (−1)^n x^{2n}/(2n)!', '+∞'], ['1/(1 − x)', 'Σ x^n', '1']]],
 ['fig', figSen(), 'Ogni somma si stacca prima o poi. Ma aggiungendo termini il distacco va lontano quanto vuoi.'],
 ['p', 'Differenza da tenere a mente: con l’o piccolo x <b>deve</b> tendere a 0. Con la serie x è fisso, e per e^x puoi metterci anche 100: l’uguaglianza è esatta.'],
 ['int', 'Avere tutte le derivate non basta per essere analitica. La funzione che vale e^{−1/x²} per x ≠ 0 e 0 in 0 ha in 0 tutte le derivate nulle: la sua serie di Taylor è Σ 0, ma la funzione non è 0. Quelle elementari, dove sono derivabili, non fanno questo scherzo.'],
 ['h', 'Si deriva termine a termine'],
 ['f', 'g(x) = Σ_{n≥0} a_n x^n  ⟹  g′(x) = Σ_{n≥1} n·a_n x^{n−1}', [['dove', 'dentro il raggio, |x| < R'], ['raggio', 'resta lo stesso, perché ⁿ√n → 1'], ['estremi', 'possono cambiare: dopo aver derivato, ricontrolla']]],
 ['p', 'Esempio: derivando la serie di sen x, (2n + 1)·x^{2n}/(2n + 1)! = x^{2n}/(2n)!. Esce la serie di cos x, come deve.'],
 ['p', 'Per il raggio di sen x la radice va fatta con cura: i coefficienti di posto pari sono 0, quelli di posto dispari vanno come 1/k!. Su tutte e due le sottosuccessioni la radice k-esima tende a 0: quindi L = 0 e R = +∞.'],
 ['es', 'leggere una derivata altissima (costruito)', 'f(x) = x²·e^x. Quanto vale la derivata decima in 0?', ['f(x) = Σ x^{n+2}/n!.', 'x^10 compare per n = 8, con coefficiente 1/8!.', 'f^{(10)}(0) = 10!·(1/8!) = 10·9.'], '90, senza fare nemmeno una derivata.'],
 ['err', 'Dimenticare che dopo la derivata la serie parte da n = 1: il termine costante è sparito. Scritta da n = 0 vale lo stesso, perché c’è il fattore n, ma con x^{n−1} è meglio non lasciare un x^{−1} in giro.'],
 ['ricorda', ['Che cosa è una serie di Taylor.', 'Che cosa vuol dire analitica.', 'Le serie di e^x, sen x, cos x.', 'La derivata per serie.', 'La formula f^{(n)}(0) = n!·a_n.']],
 ['prova', [['Serie di e^{2x}?', 'Σ 2^n x^n/n!.'], ['Σ_{n≥0} 1/n!?', 'e.'], ['Derivata quinta in 0 di sen x?', '5!·(1/5!) = 1.']]]
] },

'l48-1': { domanda: 'Da dove escono log 2 = 1 − 1/2 + 1/3 − … e π/4?', pezzi: [
 ['p', 'Dalle serie di log(1 + x) e arctg x, valutate in x = 1. Queste due non sono come e^x: hanno raggio <b>1</b>, e fuori di lì l’uguaglianza è falsa anche se la funzione esiste.'],
 ['tab', ['funzione', 'serie', 'vale per'], [['log(1 + x)', 'Σ_{n≥1} (−1)^{n+1} x^n/n', ']−1, 1]'], ['arctg x', 'Σ_{n≥0} (−1)^n x^{2n+1}/(2n + 1)', '[−1, 1]']]],
 ['fig', figLog(), 'Fra −1 e 1 le somme si avvicinano. Oltre 1 più termini metti, prima scappano via.'],
 ['p', 'In x = 2 log 3 esiste, ma la serie ha termini 2^n/n che vanno a +∞. In x = −1 il logaritmo non esiste, e il raggio è simmetrico: se a sinistra ti fermi a distanza 1, ti fermi a 1 anche a destra.'],
 ['p', 'E arctg x, che esiste per ogni x? La sua derivata è 1/(1 + x²) = Σ (−1)^n x^{2n}, una geometrica di ragione −x²: converge solo per x² < 1. La lezione dà il motivo profondo: nei numeri complessi 1/(1 + x²) ha un problema dove x² = −1, che dista 1 da 0.'],
 ['h', 'Gli estremi danno somme famose'],
 ['f', '1 − 1/2 + 1/3 − 1/4 + … = log 2     1 − 1/3 + 1/5 − 1/7 + … = π/4', [['perché', 'le serie in x = 1 convergono per Leibniz'], ['e valgono la funzione', 'log(1 + 1) e arctg 1']]],
 ['int', 'C’è un passaggio nascosto: che la serie in x = 1 converga non dice da solo che la somma sia proprio log 2. Lo garantisce un teorema (di Abel): se una serie di potenze converge in un estremo, lì la somma è il limite dei valori interni. Nel corso si usa senza dimostrarlo.'],
 ['es', 'riconoscere x (costruito)', '1) Σ_{n≥1} 1/(n·2^n).   2) Σ_{n≥0} (−1)^n/((2n + 1)·3^n).', ['1) log(1 − t) = −Σ t^n/n: con t = 1/2 la somma è −log(1/2) = log 2.', '2) Con x = 1/√3: x^{2n+1} = 1/(√3·3^n), quindi la somma è √3·arctg(1/√3) = √3·π/6.'], 'log 2 e π/(2√3), circa 0,9069.'],
 ['p', 'Due serie per lo stesso log 2, ma con velocità diverse. Con 10 termini Σ 1/(n·2^n) dà 0,69306 (il valore vero è 0,69315); quella con i segni alterni dà 0,6456. Lontano dal bordo si converge in fretta, sul bordo a fatica.'],
 ['err', 'Usare la serie perché «la funzione è definita lì». Conta il raggio della serie, non il dominio della funzione.'],
 ['err', 'Sbagliare il segno di log(1 − x): è −Σ x^n/n, tutti i termini negativi. Si controlla con x piccolo positivo: log(1 − x) < 0.'],
 ['ricorda', ['Le due serie con i loro intervalli.', 'Perché arctg ha raggio 1.', 'Le due somme in x = 1.', 'La serie di log(1 − x).', 'Come si riconosce x in una somma.']],
 ['prova', [['Σ_{n≥1} 1/(n·4^n)?', '−log(3/4) = log(4/3).'], ['Vale log 4 = Σ (−1)^{n+1} 3^n/n?', 'No: 3 > 1, non converge.'], ['arctg x: estremo −1?', 'Converge, vale −π/4.']]]
] },

'l48-2': { domanda: 'Come trovo il raggio se mancano metà delle potenze?', pezzi: [
 ['p', 'In Σ (−1)^n x^{2n+1}/(2n + 1) ci sono solo potenze dispari. I coefficienti di posto pari sono 0. Quindi la radice k-esima di |a_k| salta fra 0 e valori vicini a 1: il limite non esiste, e la formula R = 1/L non parte.'],
 ['p', 'La via d’uscita è <b>cambiare variabile</b> e tornare a una serie dove le potenze ci sono tutte.'],
 ['passi', 'Il metodo, sulla serie di arctg', [['Σ (−1)^n x^{2n+1}/(2n + 1) = x·Σ (−1)^n (x²)^n/(2n + 1)', 'raccolgo x: fuori dalla somma non cambia la convergenza'], ['y = x²: Σ (−1)^n y^n/(2n + 1)', 'ora ci sono tutte le potenze di y'], ['ⁿ√(1/(2n + 1)) → 1', 'raggio 1 in y'], ['converge per |y| < 1, non converge per |y| > 1', ''], ['x² < 1, cioè |x| < 1', 'torno a x: raggio 1']]],
 ['p', 'Agli estremi: in x = 1 viene Σ (−1)^n/(2n + 1), Leibniz; in x = −1 viene la stessa cambiata di segno. Insieme di convergenza [−1, 1].'],
 ['fig', figY(), 'Con y = x² il raggio va riportato indietro: y < 9 diventa |x| < 3.'],
 ['h', 'Il raggio cambia con la variabile'],
 ['f', 'se in y il raggio è r, e y = x^p, allora in x è R = r^{1/p}', [['p = 2, r = 9', 'R = 3'], ['p = 3, r = 8', 'R = 2'], ['r = 1', 'R = 1 sempre: per questo l’errore a volte non si vede']]],
 ['p', 'C’è una differenza fra p pari e p dispari. Con y = x² tutti e due gli estremi in x danno lo stesso y: stesso comportamento. Con y = x³ invece x negativo dà y negativo: gli estremi restano distinti.'],
 ['es', 'con i cubi (costruito)', 'Σ_{n≥1} x^{3n}/(n·8^n).', ['y = x³: Σ y^n/(n·8^n), raggio 8.', 'y = 8: Σ 1/n diverge. y = −8: Σ (−1)^n/n converge.', 'Converge per −8 ≤ x³ < 8.'], '−2 ≤ x < 2, cioè [−2, 2[.'],
 ['idea', 'In alternativa dimentichi le serie di potenze e usi il criterio della radice direttamente sul termine con dentro x: qui ⁿ√(|x|^{3n}/(n·8^n)) → |x|³/8, e chiedi che sia minore di 1. Stesso risultato, niente sostituzione.'],
 ['err', 'Fermarsi a y. «Il raggio è 9» è la risposta in y; quella in x è 3. Rileggi sempre la domanda prima di scrivere l’intervallo.'],
 ['ricorda', ['Perché il limite della radice non esiste.', 'La sostituzione per arctg.', 'La formula per riportare il raggio.', 'La differenza fra p pari e dispari.', 'La strada alternativa.']],
 ['prova', [['Σ x^{2n}/4^n?', 'x² < 4: ]−2, 2[ (in y = 4 diverge).'], ['Σ x^{2n}/n!?', 'R = +∞; somma e^{x²}.'], ['Σ n·x^{4n}/16^n?', 'x⁴ < 16: raggio 2.']]]
] },

'l48-3': { domanda: 'Come si calcola davvero la somma di una serie di potenze?', pezzi: [
 ['p', 'Hai un catalogo piccolo: geometrica, esponenziale, seno, coseno, logaritmo, arcotangente. Il gioco è <b>smontare</b> la tua serie finché non ci ritrovi dentro una di queste. Le mosse permesse sono poche.'],
 ['tab', ['che cosa vedi', 'mossa'], [['un fattore n davanti', 'derivare, poi moltiplicare per x'], ['3^n·x^{2n}', 'raccogliere: y = 3x²'], ['la somma parte da 1 e non da 0', 'aggiungere e togliere i primi termini'], ['n/(n + 1)', 'spezzare: 1 − 1/(n + 1)'], ['1/(n + 1) con x^n', 'moltiplicare e dividere per x: arriva il logaritmo']]],
 ['fig', figMacchina(), 'La mossa più usata. Vale per |x| < 1.'],
 ['p', 'In x = 1/2: Σ n/2^n = (1/2)/(1/4) = 2. Ripetendo la mossa si arriva a n²: derivando x/(1 − x)² e moltiplicando per x.'],
 ['f', 'Σ_{n≥1} n²·x^n = x/(1 − x)² + 2x²/(1 − x)³', [['|x| < 1', 'dentro il raggio della geometrica']]],
 ['p', 'Con l’esponenziale: Σ_{n≥1} 3^n x^{2n}/n! = Σ_{n≥1} (3x²)^n/n! = e^{3x²} − 1. Il −1 è il termine n = 0 che manca.'],
 ['passi', 'Σ_{n≥1} n·x^n/(n + 1)', [['n/(n + 1) = 1 − 1/(n + 1)', 'due serie, tutte e due di raggio 1'], ['Σ_{n≥1} x^n = x/(1 − x)', 'geometrica da n = 1'], ['Σ_{n≥1} x^n/(n + 1) = (1/x)·Σ_{n≥1} x^{n+1}/(n + 1)', 'x ≠ 0: porto l’esponente a n + 1'], ['= (1/x)·Σ_{k≥2} x^k/k', 'k = n + 1: si parte da 2'], ['= (1/x)·(−log(1 − x) − x)', 'manca il termine k = 1, che vale x'], ['x/(1 − x) + log(1 − x)/x + 1', 'primo meno secondo']]],
 ['p', 'La formula finale non si può usare in x = 0, dove la serie vale 0. Tutto torna: per x → 0 log(1 − x)/x → −1, e la formula tende a 0.'],
 ['es', 'due mosse insieme (costruito)', 'Σ_{n≥0} (2n + 1)·x^n, |x| < 1, e il suo valore in x = 1/3.', ['Spezzo: 2·Σ n·x^n + Σ x^n = 2x/(1 − x)² + 1/(1 − x).', 'Denominatore comune: (2x + 1 − x)/(1 − x)² = (1 + x)/(1 − x)².', 'x = 1/3: (4/3)/(4/9) = 3.'], '(1 + x)/(1 − x)², e 3. Controllo: 1 + 1 + 5/9 + 7/27 + … si avvicina a 3.'],
 ['idea', 'Controlla sempre il risultato con i primi due termini: sviluppa la formula vicino a 0 e guarda se tornano. (1 + x)/(1 − x)² = 1 + 3x + …: giusto.'],
 ['err', 'Cambiare indice senza cambiare la partenza. Con k = n + 1, da n = 1 si va a k = 2. È il punto dove si perdono più termini.'],
 ['ricorda', ['Le cinque mosse.', 'Σ n·x^n e Σ n²·x^n.', 'La serie con 3^n x^{2n}/n!.', 'La serie con n/(n + 1).', 'Il controllo vicino a 0.']],
 ['prova', [['Σ_{n≥1} n/5^n?', '(1/5)/(16/25) = 5/16.'], ['Σ_{n≥2} x^n/n!?', 'e^x − 1 − x.'], ['Σ_{n≥0} x^{n+3}?', 'x³/(1 − x).']]]
] },

'l49-1': { domanda: 'E quando lo sviluppo di Taylor non esiste?', pezzi: [
 ['p', 'arccos(1 − x) per x → 0⁺: l’argomento va a 1, dove arccos ha <b>tangente verticale</b>. La derivata non esiste, quindi niente Taylor. Ma la funzione va a 0 lo stesso, e può avere una parte principale: solo che non sarà una potenza intera.'],
 ['fig', figArcc(), 'Partono in verticale tutte e due. Una retta c·x non potrebbe mai imitarle.'],
 ['passi', 'Cercare l’esponente giusto', [['cerco α con arccos(1 − x)/x^α → c ≠ 0', 'forma 0/0'], ['derivata di arccos(1 − x) = 1/√(1 − (1 − x)²) = 1/√(2x − x²)', 'due segni meno che si annullano'], ['Hôpital: 1/(α·x^{α−1}·√(2x − x²))', ''], ['√(2x − x²) = √x·√(2 − x)', 'è come √(2x): per bilanciare serve α − 1 = −1/2'], ['α = 1/2: il quoziente è 2/√(2 − x) → 2/√2 = √2', 'finito e diverso da 0'], ['arccos(1 − x) = √(2x) + o(√x)', 'parte principale √(2x)']]],
 ['int', 'Una strada senza Hôpital: chiama t = arccos(1 − x). Allora t → 0⁺ e cos t = 1 − x, cioè x = 1 − cos t, che è come t²/2. Quindi t² è come 2x e t come √(2x). Lo stesso trucco va bene per tutte le inverse nei punti a tangente verticale.'],
 ['h', 'Una differenza di radici n-esime'],
 ['passi', 'ⁿ√3 − ⁿ√(3 + sen(1/n))', [['= 3^{1/n}·(1 − e^{(1/n)·log(1 + sen(1/n)/3)})', 'passo alla base e, poi raccolgo il primo'], ['3^{1/n} → 1', 'il fattore davanti non disturba'], ['log(1 + sen(1/n)/3) = 1/(3n) + o(1/n)', 'sen y = y + o(y), log(1 + y) = y + o(y)'], ['l’esponente è 1/(3n²) + o(1/n²)', 'moltiplico per 1/n'], ['1 − e^z = −z + o(z)', 'con z l’esponente'], ['parte principale −1/(3n²)', '']]],
 ['p', 'A che serve, in un capitolo sulle serie? La serie con questo termine generale ha termini negativi e si comporta come −Σ 1/n²: <b>converge</b>. Senza la parte principale non avresti saputo da dove partire.'],
 ['es', 'la stessa idea (costruito)', '1) Parte principale di arccos(1 − 3x²) per x → 0⁺.   2) Σ (ⁿ√5 − ⁿ√(5 + 1/n)).', ['1) arccos(1 − t) è come √(2t), con t = 3x²: √(6x²) = √6·x.', '2) Come sopra: l’esponente è (1/n)·log(1 + 1/(5n)), come 1/(5n²). Il termine è come −1/(5n²).'], '√6·x; la serie converge.'],
 ['err', 'Sviluppare √(2x − x²) come √(2x) − x. La radice di una differenza non è la differenza delle radici. Si raccoglie: √(2x)·√(1 − x/2).'],
 ['ricorda', ['Perché Taylor non si può usare.', 'Come si trova α.', 'La parte principale di arccos(1 − x).', 'La strada con t.', 'Come si trattano le radici n-esime.']],
 ['prova', [['arccos(1 − 2x), x → 0⁺?', '√(4x) = 2√x.'], ['Σ arccos(1 − 1/n²)?', 'Come √2/n: diverge.'], ['Σ (ⁿ√2 − 1)?', 'Come (log 2)/n: diverge.']]]
] },

'l49-2': { domanda: 'Come dimostro in due righe che arctg(n/(n² + 1)) decresce?', pezzi: [
 ['p', 'Non toccando l’arcotangente. Dentro c’è n/(n² + 1), che sai già decrescente. Fuori c’è arctg, che è crescente, quindi <b>conserva l’ordine</b>: se dentro scende, scende anche fuori.'],
 ['f', 'b_{n+1} ≤ b_n e f crescente  ⟹  f(b_{n+1}) ≤ f(b_n)', [['f crescente', 'arctg, log, e^x, radici; sen solo in [0, π/2]'], ['f decrescente', 'gira il verso: f(b_n) cresce']]],
 ['fig', figAt(), 'I b_n vanno verso sinistra. Su una curva che sale, andare a sinistra vuol dire scendere.'],
 ['passi', 'Σ (−1)^n arctg(n/(n² + 1))', [['n/(n² + 1) > 0, quindi arctg(…) > 0', 'prima ipotesi'], ['n/(n² + 1) → 0 e arctg è continua', 'il termine tende ad arctg 0 = 0'], ['b_{n+1} ≤ b_n equivale a n² + n ≥ 1', 'vero per n ≥ 1; è il conto della lezione 45'], ['arctg crescente', 'il termine decresce'], ['Leibniz', 'converge']]],
 ['p', 'E assolutamente? arctg y è come y vicino a 0, quindi i moduli sono come n/(n² + 1), cioè come 1/n: diverge. La serie converge, ma non assolutamente.'],
 ['tab', ['termine a_n', 'dentro', 'fuori'], [['log(1 + 1/√n)', '1/√n decresce', 'log(1 + y) cresce'], ['e^{1/n} − 1', '1/n decresce', 'e^y − 1 cresce'], ['sen(1/n)', '1/n in ]0, 1]', 'il seno cresce fino a π/2'], ['1 − cos(1/n)', '1/n in ]0, 1]', 'il coseno scende, 1 − cos sale']]],
 ['p', 'Con tutti e quattro la monotonia è una riga di testo. Con la definizione sarebbe un muro: prova a dimostrare a mano log(1 + 1/√(n + 1)) ≤ log(1 + 1/√n) e ti accorgi che stai rifacendo questo ragionamento.'],
 ['es', 'una completa (costruito)', 'Σ_{n≥1} (−1)^n (3^{1/n} − 1).', ['1/n decresce e 3^y cresce: 3^{1/n} − 1 decresce, è positivo e tende a 3⁰ − 1 = 0. Leibniz: converge.', 'Moduli: 3^{1/n} − 1 = e^{(log 3)/n} − 1, come (log 3)/n: diverge.'], 'Converge, non assolutamente.'],
 ['err', 'Dimenticare dove la funzione è crescente. sen(b_n) decresce se b_n decresce <b>e sta in [0, π/2]</b>. Se b_n = 10/n, i primi valori escono da lì: il ragionamento vale solo da n = 7 in poi (e per Leibniz basta).'],
 ['idea', 'Scrivi sempre la frase intera: «b_n decresce, f è crescente su un intervallo che contiene i b_n, quindi f(b_n) decresce». Sono i punti che chi corregge va a cercare.'],
 ['ricorda', ['La regola con f crescente.', 'Che cosa succede con f decrescente.', 'Il conto per n/(n² + 1).', 'I quattro esempi della tabella.', 'La frase da scrivere nel compito.']],
 ['prova', [['cos(1/n): cresce o decresce?', 'Cresce: il coseno è decrescente in [0, 1].'], ['Σ (−1)^n log(1 + 1/n)?', 'Converge, non assolutamente.'], ['√(1/n + 1/n²) decresce?', 'Sì: dentro decresce, la radice è crescente.']]]
] },

'l49-3': { domanda: 'Insieme di convergenza e somma: come si fa l’esercizio completo?', pezzi: [
 ['p', 'Due domande, due lavori. <b>Dove</b> converge: raggio ed estremi. <b>Quanto</b> fa: ricondursi a una serie nota. Una buona sostituzione risolve tutte e due.'],
 ['passi', 'Σ_{n≥1} x^{5n+4}', [['= x⁴·Σ_{n≥1} (x⁵)^n', 'raccolgo x⁴: non cambia dove converge'], ['y = x⁵: Σ_{n≥1} y^n', 'geometrica: converge per −1 < y < 1'], ['−1 < x⁵ < 1 equivale a −1 < x < 1', 'x⁵ è crescente'], ['Σ_{n≥1} y^n = y/(1 − y)', 'da n = 1: attenzione al numeratore'], ['x⁴·x⁵/(1 − x⁵) = x⁹/(1 − x⁵)', 'somma, per |x| < 1']]],
 ['p', 'La formula R = 1/L qui non parte: i coefficienti sono 1 ogni cinque posti e 0 negli altri, quindi la radice non ha limite. È lo stesso intoppo dell’arcotangente.'],
 ['passi', 'Σ_{n≥0} n·3^n·(x − 4)^n', [['centro 4; ⁿ√(n·3^n) → 3', 'R = 1/3'], ['estremi 4 − 1/3 = 11/3 e 4 + 1/3 = 13/3', ''], ['x = 11/3: Σ (−1)^n·n', 'il termine non va a 0: non converge'], ['x = 13/3: Σ n', 'diverge a +∞'], [']11/3, 13/3[', 'insieme di convergenza']]],
 ['fig', figQuattro(), 'Centro 4, un terzo per parte, estremi esclusi.'],
 ['slide', 'Nella lezione 49, p. 5, il secondo estremo prima è scritto 13/3 (giusto), poi nella riga del conto diventa x = 14/3. È una svista: con x = 14/3 verrebbe (2/3)^n e non (1/3)^n. Il conto che segue è quello di 13/3.'],
 ['p', 'La somma è lasciata per esercizio, con il suggerimento y = 3(x − 4). Allora la serie è Σ n·y^n = y/(1 − y)², e tornando a x:'],
 ['f', 'Σ_{n≥0} n·3^n·(x − 4)^n = 3(x − 4)/(13 − 3x)²', [['1 − y', '1 − 3x + 12 = 13 − 3x'], ['controllo', 'in x = 4 fa 0, come la serie; in x = 13/3 il denominatore si annulla, e lì diverge']]],
 ['es', 'con un quadrato (costruito)', 'Insieme di convergenza e somma di Σ_{n≥0} (−1)^n (x − 1)^{2n}/4^n.', ['y = −(x − 1)²/4: geometrica Σ y^n.', '|y| < 1: (x − 1)² < 4, cioè −1 < x < 3.', 'Estremi: y = −1, indeterminata. Esclusi.', 'Somma 1/(1 − y) = 1/(1 + (x − 1)²/4).'], 'Per x in ]−1, 3[ la somma è 4/(4 + (x − 1)²).'],
 ['p', 'La funzione 4/(4 + (x − 1)²) esiste per ogni x, ma è uguale alla serie solo fra −1 e 3. Nella risposta scrivi <b>sempre</b> per quali x vale la formula.'],
 ['err', 'Dare la somma e basta. Senza l’insieme di convergenza la risposta è incompleta, e fuori dall’intervallo è falsa.'],
 ['ricorda', ['La serie con x^{5n+4}.', 'La serie con centro 4.', 'La somma lasciata per esercizio.', 'Il controllo nel centro e nell’estremo.', 'Che cosa va scritto nella risposta.']],
 ['prova', [['Σ_{n≥0} x^{2n+1}?', 'x/(1 − x²) per |x| < 1.'], ['Σ_{n≥0} (2x)^n?', '1/(1 − 2x) per |x| < 1/2.'], ['Σ_{n≥1} (x − 2)^n/n?', '−log(3 − x) per 1 ≤ x < 3.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
