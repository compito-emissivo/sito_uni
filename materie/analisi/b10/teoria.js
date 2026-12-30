/* Teoria del Blocco 10 di Analisi · lezioni 67-69 della prof.ssa Ghisi (limsup e liminf di successioni e di funzioni).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b10_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function pallini(f, a, b, col) { var p = [], n; for (n = a; n <= b; n++) p.push([n, f(n), typeof col === 'function' ? col(n) : col || C.p, 0, 4]); return p; }
function segno(n) { return n % 2 ? -1 : 1; }
function figCode() { function x(n) { return segno(n) * (1 + 2 / n); } var sg = [], n, k; for (n = 1; n < 14; n++) { k = n % 2 ? n + 1 : n; sg.push([n, x(k), n + 1, x(k), C.s]); k = n % 2 ? n : n + 1; sg.push([n, x(k), n + 1, x(k), C.ok]); } return G({ h: 230, nx: 'n', alt: 'Successione che salta fra alto e basso; il sup delle code scende a gradini verso 1, l’inf sale a gradini verso meno 1.', x: [-0.9, 15.5], y: [-3.6, 2.9], ty: [[1, '1'], [-1, '−1']], seg: sg, punti: pallini(x, 1, 14), testi: [[4.6, 2.2, 'S_n scende verso 1', { c: C.s, b: 1 }], [4.6, -2.5, 'I_n sale verso −1', { c: C.ok, b: 1 }]] }); }
function figEps() { function x(n) { return segno(n) * (1 + 2.2 / n); } return G({ h: 220, nx: 'n', alt: 'Dopo un certo indice nessun punto sta sopra L più epsilon, ma infiniti punti stanno sopra L meno epsilon.', x: [-1.6, 21], y: [-2.3, 3.5], ty: [[1, 'L']], seg: [[0, 1.3, 20, 1.3, C.d, 1], [0, 0.7, 20, 0.7, C.ok, 1]], punti: pallini(x, 2, 19, function (n) { return x(n) > 1.3 ? C.d : x(n) > 0.7 ? C.ok : C.mu; }), testi: [[5.2, 2.6, 'sopra L + ε: pochi, poi basta', { c: C.d, b: 1 }], [7.2, 0.25, 'sopra L − ε: infiniti', { c: C.ok, b: 1 }]] }); }
function figSomma() { var h = '', i, X, a = 'a_n', b = 'b_n', c = 'somma'; [[a, 40, C.p], [b, 85, C.s], [c, 130, C.ok]].forEach(function (r, j) { h += s(12, r[1] + 5, r[0], { c: r[2], b: 1 }); for (i = 0; i < 6; i++) { X = 92 + i * 38; h += '<rect x="' + (X - 14) + '" y="' + (r[1] - 15) + '" width="28" height="30" rx="6" fill="' + r[2] + '" fill-opacity="0.15" stroke="' + r[2] + '"/>' + s(X, r[1] + 5, String(j === 2 ? 1 : (i + j) % 2 ? 0 : 1), { a: 'middle', b: 1 }); } }); return T.svg(310, 160, 'Due successioni 1 0 1 0 e 0 1 0 1: i massimi non arrivano mai insieme, la somma vale sempre 1.', h); }
function figSott() { function x(n) { return (segno(n) * n + 2) / (n + 1); } return G({ h: 215, nx: 'n', alt: 'I termini pari scendono verso 1, i dispari vanno verso meno 1; tutto sta sotto la successione b n.', x: [-1.1, 17], y: [-1.7, 2.1], ty: [[1, '1'], [-1, '−1']], seg: [[0, 1, 16, 1, C.s, 1], [0, -1, 16, -1, C.s, 1]], punti: pallini(x, 1, 16, function (n) { return n % 2 ? C.d : C.ok; }), testi: [[6, 1.45, 'pari: → 1', { c: C.ok, b: 1 }], [6, -1.4, 'dispari: → −1', { c: C.d, b: 1 }]] }); }
function figAlfa() { function u(al) { return function (n) { return n * M.sin(M.PI * n / 4) - al * n; }; } var p = pallini(u(1), 0, 20, function (n) { return n % 8 === 2 ? C.ok : C.p; }); return G({ h: 215, nx: 'n', alt: 'Con alfa uguale a 1 i punti stanno tutti sotto l’asse e lo toccano ogni otto passi.', x: [-1.2, 21.5], y: [-41, 9], tx: [[10, '10'], [18, '18']], seg: [[0, 0, 20, -40, C.mu, 1]], punti: p, testi: [[4.5, 4, 'tocca 0 ogni 8 passi', { c: C.ok, b: 1 }], [0.6, -36, 'α = 1: x_n ≤ 0', { c: C.p, b: 1 }]] }); }
function figCatena() { var N = [['inf rapp.', C.s], ['inf rad.', C.p], ['sup rad.', C.p], ['sup rapp.', C.s]], h = L(14, 70, 320, 70, C.mu, 2, 0), X = [42, 124, 206, 288]; N.forEach(function (r, i) { h += '<circle cx="' + X[i] + '" cy="70" r="6" fill="' + r[1] + '"/>' + s(X[i], i % 2 ? 100 : 48, r[0], { a: 'middle', b: 1, c: r[1] }); }); h += s(165, 134, 'le radici stanno sempre in mezzo ai rapporti', { a: 'middle', g: 13 }); return T.svg(334, 150, 'In ordine: liminf dei rapporti, liminf delle radici, limsup delle radici, limsup dei rapporti.', h); }
function figFun() { function f(x) { return M.sin(3 * x) * (1 + 2 / (x + 1)); } var p = [], k, x, X; for (k = 0; k < 6; k++) { x = (M.PI / 2 + 2 * M.PI * k) / 3; X = (M.PI / 2 + 2 * M.PI * (k + 1)) / 3; if (X < 11) p.push([x, f(X), X, f(X), C.s, 1]); } return G({ h: 215, alt: 'Funzione che oscilla con ampiezza che cala verso 1; il sup da x in poi scende verso 1.', x: [-0.7, 11.6], y: [-2.6, 3.2], ty: [[1, '1'], [-1, '−1']], seg: p, curve: [{ f: f, da: 0, a: 11, c: C.p, w: 2.5 }], testi: [[4, 2.35, 'S(x) = sup da x in poi', { c: C.s, b: 1 }]] }); }
function figSen1x() { return G({ h: 215, alt: 'Seno di 1 su x vicino a zero: oscilla sempre più fitto fra meno 1 e 1.', x: [-0.045, 0.64], y: [-1.5, 1.7], ty: [[1, '1'], [-1, '−1']], tx: [], seg: [[0, 1, 0.6, 1, C.s, 1], [0, -1, 0.6, -1, C.s, 1]], curve: [{ f: function (x) { return M.sin(1 / x); }, da: 0.035, a: 0.6, c: C.p, w: 2 }], punti: [1, 2, 3].map(function (n) { return [1 / (2 * n * M.PI + M.PI / 2), 1, C.s, 0, 5]; }), testi: [[0.2, 1.25, 'qui vale 1', { c: C.s, b: 1 }]] }); }
function figZeri() { function f(x) { return M.sin(1.5 * x) * (1 - 0.8 / (x + 1)); } var p = [], i, X = [], a, b, m, k; for (i = 0; i < 1100; i++) { a = i / 100; b = a + 0.01; if ((f(a) - 0.4) * (f(b) - 0.4) < 0) p.push([(a + b) / 2, 0.4, C.s, 0, 5]); } return G({ h: 215, alt: 'Funzione continua che oscilla: l’altezza l compresa fra liminf e limsup è presa infinite volte.', x: [-0.9, 11.8], y: [-1.5, 1.7], ty: [[1, '1'], [-1, '−1']], seg: [[0, 0.4, 11.2, 0.4, C.s, 1], [0, 1, 11.2, 1, C.mu, 1], [0, -1, 11.2, -1, C.mu, 1]], curve: [{ f: f, da: 0, a: 11, c: C.p, w: 2.5 }], punti: p, testi: [[1.9, 1.25, 'altezza l: presa sempre di nuovo', { c: C.s, b: 1 }]] }); }

SITO.teoria('analisi', 'b10', {
'l67': { filo: 'Una successione che oscilla non ha limite, ma non per questo è un caos: ha un <b>tetto</b> e un <b>pavimento</b> a cui torna sempre. Limsup e liminf sono quei due numeri, ed esistono sempre.' },
'l68': { filo: 'La definizione serve a capire, ma per calcolare c’è una via più comoda: guardare dove vanno le <b>sottosuccessioni</b>. Il limsup è il più grande dei limiti possibili.' },
'l69': { filo: 'Le stesse idee per le funzioni, con le code al posto degli indici. In fondo c’è un regalo: una versione del teorema degli zeri che ti dà <b>infinite</b> soluzioni.' },

'l67-1': { domanda: 'Che cosa puoi dire di una successione che non ha limite?', pezzi: [
 ['p', '(−1)^n salta fra 1 e −1 per sempre. «Non ha limite» è vero ma povero: sai anche che in alto torna sempre a 1 e in basso sempre a −1. Il <b>limsup</b> è 1, il <b>liminf</b> è −1.'],
 ['p', 'L’idea: butta via i primi termini, che non contano, e guarda il <b>sup di quello che resta</b> (la coda). Poi butta via sempre di più e guarda dove va quel sup.'],
 ['f', 'S_n = sup{x_k : k ≥ n},   limsup x_n = limite di S_n', [['S_n', 'il sup della coda che parte da n'], ['ipotesi', 'x_n limitata superiormente. Se non lo è, si pone limsup x_n = +∞']]],
 ['f', 'I_n = inf{x_k : k ≥ n},   liminf x_n = limite di I_n', [['ipotesi', 'x_n limitata inferiormente. Se non lo è, si pone liminf x_n = −∞']]],
 ['fig', figCode(), 'S_n è una scala che scende, I_n una scala che sale.'],
 ['h', 'Perché esistono sempre'],
 ['p', 'Passando da n a n + 1 la coda perde un elemento. Il sup di un insieme più piccolo non può crescere: S_n è <b>debolmente decrescente</b>. E una successione monotona ha sempre limite. Con I_n è lo stesso, al contrario.'],
 ['p', 'Inoltre I_n ≤ x_n ≤ S_n. Quindi liminf ≤ limsup, e se coincidono, per i carabinieri, il limite esiste ed è quel numero. Vale anche il viceversa.'],
 ['es', 'con i primi termini ingannevoli (costruito)', 'x_n = 10/n, n ≥ 1.', ['Il primo elemento della coda è il più grande: S_n = 10/n → 0.', 'I_n = 0 per ogni n: è l’inf, mai raggiunto.'], 'limsup = liminf = 0, anche se sup x_n = 10.'],
 ['slide', 'Lezione 67, p. 3: i valori di sen(nπ/3) sono scritti 0, √3/2, √3/2, −√3/2, −√3/2, 0. Manca lo zero di mezzo (n = 3): il giro giusto è <b>0, √3/2, √3/2, 0, −√3/2, −√3/2</b> e poi si riparte. S_n = √3/2 e I_n = −√3/2 restano giusti.'],
 ['err', 'Confondere limsup con sup. Il sup guarda <b>tutti</b> i termini, anche i primi; il limsup solo quelli lontani. In generale limsup ≤ sup.'],
 ['ricorda', ['S_n e I_n con le code.', 'Perché S_n scende e I_n sale.', 'I casi ±∞.', 'liminf = limsup ⟺ c’è il limite.', 'La differenza fra sup e limsup.']],
 ['prova', [['limsup e liminf di n·(−1)^n?', '+∞ e −∞.'], ['limsup di (−1)^n/n?', '0: ha limite 0.'], ['Se cambi i primi mille termini, il limsup cambia?', 'No.']]]
] },

'l67-2': { domanda: 'Che cosa vuol dire, in concreto, che il limsup è L?', pezzi: [
 ['p', 'Due parole fanno tutto il lavoro.'],
 ['tab', ['parola', 'significato'], [['definitivamente', 'da un certo n in poi, <b>sempre</b>'], ['frequentemente', 'per <b>infiniti</b> n, cioè sempre di nuovo, anche se non sempre']]],
 ['p', '«Definitivamente piove»: da domani non smette più. «Frequentemente piove»: smette, ma ricomincia, all’infinito.'],
 ['f', 'limsup x_n = L ∈ ℝ  ⟺  per ogni ε > 0:  x_n ≤ L + ε definitivamente,  x_n ≥ L − ε frequentemente', [['la prima', 'L è un tetto, con un po’ di tolleranza'], ['la seconda', 'non puoi abbassarlo: ci torni sempre vicino']]],
 ['fig', figEps(), 'Rosa: superano L + ε, ma sono in numero finito. Verdi: infiniti. Grigi: tutti gli altri.'],
 ['tab', ['', 'dall’alto', 'dal basso'], [['lim = L', '≤ L + ε definitivamente', '≥ L − ε definitivamente'], ['limsup = L', '≤ L + ε definitivamente', '≥ L − ε frequentemente'], ['liminf = L', '≤ L + ε frequentemente', '≥ L − ε definitivamente']]],
 ['p', 'Guarda la tabella: il limite è quello in cui <b>tutte e due</b> sono definitive. Limsup e liminf ne indeboliscono una a testa.'],
 ['h', 'I casi infiniti'],
 ['tab', ['', 'per ogni M'], [['limsup = +∞', 'x_n ≥ M frequentemente (non è limitata dall’alto)'], ['limsup = −∞', 'x_n ≤ M definitivamente: allora lim x_n = −∞'], ['liminf = −∞', 'x_n ≤ M frequentemente'], ['liminf = +∞', 'x_n ≥ M definitivamente: allora lim x_n = +∞']]],
 ['es', 'trovare l’indice (costruito)', 'x_n = (−1)^n·(3 + 2/n), limsup 3. Con ε = 0,1: da quando x_n ≤ 3,1?', ['I dispari sono negativi, vanno sempre bene.', 'Pari: 2/n ≤ 0,1, cioè n ≥ 20.', 'x₁₈ = 3,11 circa non va; x₁₉ è negativo.'], 'Da n = 19 in poi. E x_n ≥ 2,9 è vera per tutti i pari: frequentemente.'],
 ['err', 'Scrivere «x_n ≤ L definitivamente». Senza ε è falso: 2 + 1/n ha limsup 2 ed è sempre sopra 2.'],
 ['ricorda', ['Definitivamente e frequentemente.', 'La caratterizzazione con ε.', 'La tabella dei tre casi.', 'limsup = −∞ vuol dire lim = −∞.', 'A che cosa serve ε.']],
 ['prova', [['(−1)^n ≥ 0: come accade?', 'Frequentemente, non definitivamente.'], ['1/n < 0,01?', 'Definitivamente: da n = 101.'], ['Se una cosa accade definitivamente, accade frequentemente?', 'Sì.']]]
] },

'l67-3': { domanda: 'Quali regole dei limiti valgono ancora, e quali no?', pezzi: [
 ['p', 'La buona notizia: i <b>confronti</b> funzionano. La cattiva: le <b>operazioni</b> no, o solo a metà.'],
 ['tab', ['', 'regola'], [['confronto', 'a_n ≤ b_n definitivamente ⟹ limsup a_n ≤ limsup b_n e liminf a_n ≤ liminf b_n'], ['somma, limsup', 'limsup(a_n + b_n) ≤ limsup a_n + limsup b_n'], ['somma, liminf', 'liminf(a_n + b_n) ≥ liminf a_n + liminf b_n'], ['prodotto', 'nessuna regola generale'], ['sottosuccessione', 'limsup x_{n_k} ≤ limsup x_n e liminf x_{n_k} ≥ liminf x_n']]],
 ['p', 'Le due sulla somma valgono quando il membro destro ha senso, cioè niente +∞ − ∞.'],
 ['h', 'Perché la somma perde qualcosa'],
 ['fig', figSomma(), 'I picchi di una cadono nei buchi dell’altra.'],
 ['p', 'a_n = 1, 0, 1, 0, … e b_n = 0, 1, 0, 1, …: tutti e due i limsup sono 1, ma la somma è sempre 1, non 2. Il tetto della somma sarebbe 2 solo se i picchi arrivassero <b>insieme</b>. Per i liminf: 0 + 0 = 0, ma quello della somma è 1.'],
 ['p', 'Le sottosuccessioni si ricordano da sole: scegliendo meno termini il tetto può solo scendere e il pavimento solo salire.'],
 ['h', 'I carabinieri, rivisti'],
 ['p', 'Se a_n ≤ b_n ≤ c_n e a_n, c_n tendono allo stesso ℓ, allora ℓ ≤ liminf b_n ≤ limsup b_n ≤ ℓ: tutto è schiacciato e b_n → ℓ. Il vantaggio: puoi scrivere limsup b_n <b>prima</b> di sapere se il limite di b_n esiste.'],
 ['es', 'somma con le disuguaglianze (costruito)', 'a_n = (−1)^n e b_n = sen(nπ/2).', ['limsup a_n = 1, limsup b_n = 1.', 'Valori della somma, n = 0, 1, 2, 3: 1, 0, 1, −2.'], 'limsup = 1 ≤ 2 e liminf = −2 ≥ −1 + (−1): nel secondo c’è l’uguale, nel primo no.'],
 ['int', 'Se <b>una</b> delle due ha limite, l’uguale torna: limsup(a_n + b_n) = lim a_n + limsup b_n. La prof lo enuncia per le funzioni nella lezione 69, ma vale anche qui.'],
 ['err', 'Trattare limsup come lim: spezzare somme, prodotti, tirare fuori un segno meno. Attenzione anche a quest’ultimo: <b>limsup(−x_n) = −liminf x_n</b>. Il tetto diventa pavimento.'],
 ['ricorda', ['Il confronto vale.', 'I due versi per la somma.', 'L’esempio 1, 0, 1, 0.', 'Le sottosuccessioni.', 'Il segno meno scambia i ruoli.']],
 ['prova', [['limsup x_n = 5: limsup di x_{2n}?', '≤ 5, non di più.'], ['liminf(−x_n) se limsup x_n = 3?', '−3.'], ['limsup a_n = 2, b_n → 1: limsup(a_n + b_n)?', '3.']]]
] },

'l68-1': { domanda: 'Come calcoli limsup e liminf senza passare da S_n?', pezzi: [
 ['p', 'Prendi tutte le sottosuccessioni che hanno un limite, finito o infinito, e metti questi limiti in un insieme A. La prof chiama <b>maxlim</b> il più grande e <b>minlim</b> il più piccolo.'],
 ['f', 'limsup x_n = max A,   liminf x_n = min A', [['A', 'i limiti delle sottosuccessioni, compresi +∞ e −∞'], ['max e min', 'esistono sempre: sono raggiunti da qualche sottosuccessione']]],
 ['h', 'Il metodo per il limsup'],
 ['tab', ['voglio mostrare', 'devo trovare'], [['limsup x_n = +∞', 'una sottosuccessione che va a +∞. Basta così'], ['limsup x_n = L finito', '(a) x_n ≤ b_n definitivamente con b_n → L <b>e</b> (b) una sottosuccessione che tende a L']]],
 ['p', '(a) dice «più di L no», (b) dice «L sì». Ne serve una per tipo. Per il liminf: x_n ≥ b_n con b_n → ℓ, e una sottosuccessione che tende a ℓ.'],
 ['es', 'da lezione', 'x_n = ((−1)^n·n + 2)/(n + 1).', ['Limsup: (−1)^n ≤ 1, quindi x_n ≤ (n + 2)/(n + 1) → 1.', 'Sui pari x_{2n} = (2n + 2)/(2n + 1) → 1. Quindi limsup = 1.', 'Liminf: x_n ≥ (−n + 2)/(n + 1) → −1.', 'Sui dispari x_{2n+1} = (−(2n + 1) + 2)/(2n + 2) → −1. Quindi liminf = −1.'], 'limsup 1, liminf −1.'],
 ['fig', figSott(), 'Due sottosuccessioni coprono tutto: due limiti, il più grande e il più piccolo.'],
 ['p', 'Perché b_n e non semplicemente L? Perché qui i pari valgono (n + 2)/(n + 1), che è <b>più grande</b> di 1. «x_n ≤ 1» sarebbe falso.'],
 ['es', 'tre famiglie (costruito)', 'x_n = cos(2nπ/3)·(2n + 1)/n, n ≥ 1.', ['Se n è multiplo di 3 il coseno è 1: → 2.', 'Altrimenti è −1/2: → −1.', 'Le due famiglie insieme prendono tutti gli n.'], 'A = {−1, 2}: limsup 2, liminf −1.'],
 ['idea', 'Se dividi gli indici in un <b>numero finito</b> di famiglie, ognuna con un limite, A è fatto solo di quei limiti e hai finito.'],
 ['err', 'Trovare una sottosuccessione che tende a 1 e scrivere «limsup = 1». Hai mostrato solo limsup ≥ 1. Manca il controllo dall’alto.'],
 ['ricorda', ['maxlim e minlim.', 'Le due condizioni (a) e (b).', 'Quando ne basta una.', 'Perché serve b_n.', 'Le famiglie di indici.']],
 ['prova', [['limsup di (−1)^n·n/(2n + 1)?', '1/2.'], ['Se A = {0, 3, +∞}, liminf?', '0.'], ['Se A ha un solo elemento?', 'La successione ha limite.']]]
] },

'l68-2': { domanda: 'E se nella successione c’è un parametro?', pezzi: [
 ['p', '<b>x_n = n·sen(πn/4) − αn</b>. Due forze che si contendono n: il seno, che fra gli altri valori tocca 1 e −1, e α che tira giù (o su). Chi vince dipende da α.'],
 ['p', 'sen(πn/4) si ripete ogni 8 passi: 0, √2/2, 1, √2/2, 0, −√2/2, −1, −√2/2. Il valore 1 arriva per n = 2 + 8k, il valore −1 per n = 6 + 8k.'],
 ['passi', 'Limsup', [['x_{2+8k} = (2 + 8k)(1 − α)', 'la sottosuccessione migliore'], ['α < 1: va a +∞', 'quindi limsup = +∞, basta questo'], ['x_n ≤ n − αn = n(1 − α)', 'perché sen ≤ 1. È la stima (a)'], ['α = 1: x_n ≤ 0 e x_{2+8k} = 0', '(a) e (b): limsup = 0'], ['α > 1: x_n ≤ n(1 − α) → −∞', 'il limite è −∞, e così il limsup']]],
 ['fig', figAlfa(), 'Il caso di confine, α = 1.'],
 ['p', 'Per il liminf la prof lascia l’esercizio. È lo stesso discorso rovesciato, con sen ≥ −1 e n = 6 + 8k:'],
 ['passi', 'Liminf', [['x_{6+8k} = −(6 + 8k)(1 + α)', 'la sottosuccessione peggiore'], ['α > −1: va a −∞', 'liminf = −∞'], ['α = −1: x_n = n(sen(πn/4) + 1) ≥ 0, e vale 0 per n = 6 + 8k', 'liminf = 0'], ['α < −1: x_n ≥ −n(1 + α) → +∞', 'il limite è +∞']]],
 ['tab', ['α', 'liminf', 'limsup'], [['α < −1', '+∞', '+∞'], ['α = −1', '0', '+∞'], ['−1 < α < 1', '−∞', '+∞'], ['α = 1', '−∞', '0'], ['α > 1', '−∞', '−∞']]],
 ['p', 'Il limite esiste solo quando |α| > 1: è dove le due colonne coincidono.'],
 ['es', 'variante (costruito)', 'x_n = (−1)^n·n² + α·n².', ['Pari: (1 + α)n². Dispari: (α − 1)n².'], 'limsup: +∞ se α > −1, 0 se α = −1, −∞ se α < −1. Liminf: +∞ se α > 1, 0 se α = 1, −∞ se α < 1.'],
 ['idea', 'I valori di confine di α si leggono dai valori estremi del seno: 1 e −1. Tratta sempre i casi con l’<b>uguale</b> a parte: lì l’infinito sparisce e resta un numero.'],
 ['err', 'Dire «sen(πn/4) ≤ 1, quindi limsup = limite di n(1 − α)» senza mostrare la sottosuccessione. Se il seno non arrivasse mai a 1 sarebbe falso: per sen(πn/3) il massimo è √3/2 e il confine si sposta lì.'],
 ['ricorda', ['Gli indici in cui il seno vale ±1.', 'La stima (a) e la sottosuccessione (b).', 'I tre casi del limsup.', 'La tabella completa.', 'Quando esiste il limite.']],
 ['prova', [['Con sen(πn/3), per quali α limsup = +∞?', 'α < √3/2.'], ['α = 0: limsup e liminf?', '+∞ e −∞.'], ['x_n = n·sen(πn/2) − n: limsup?', '0.']]]
] },

'l68-3': { domanda: 'Che cosa ci guadagnano i criteri del rapporto e della radice?', pezzi: [
 ['p', 'Il criterio del rapporto che conosci chiede che a_{n+1}/a_n abbia limite. Spesso non ce l’ha. Con limsup e liminf il criterio <b>non chiede più niente di esistere</b>.'],
 ['tab', ['ipotesi (a_n > 0)', 'conclusione'], [['limsup a_{n+1}/a_n < 1', 'a_n → 0'], ['liminf a_{n+1}/a_n > 1', 'a_n → +∞'], ['limsup ⁿ√a_n < 1', 'a_n → 0'], ['liminf ⁿ√a_n > 1', 'a_n → +∞']]],
 ['p', 'La logica: per andare a 0 deve essere sotto 1 anche il <b>peggiore</b>, il limsup. Per andare a +∞ deve essere sopra 1 anche il più piccolo, il liminf.'],
 ['passi', 'Dimostrazione del primo', [['L < 1: scelgo ε₀ con L + ε₀ < 1', 'c’è spazio'], ['a_{n+1} ≤ (L + ε₀)·a_n per n ≥ n₀', 'limsup: definitivamente ≤ L + ε₀'], ['a_{n₀+h} ≤ (L + ε₀)^h·a_{n₀}', 'per induzione su h'], ['→ 0 per h → +∞', 'potenza con base < 1']]],
 ['h', 'Rapporto contro radice'],
 ['f', 'liminf a_{n+1}/a_n ≤ liminf ⁿ√a_n ≤ limsup ⁿ√a_n ≤ limsup a_{n+1}/a_n', [['conseguenza', 'se il rapporto ha limite, la radice ha lo stesso limite']]],
 ['fig', figCatena(), 'Per questo il criterio della radice decide in più casi.'],
 ['es', 'dove il rapporto non decide (costruito)', 'a_n = 1/2^n per n pari, 1/3^n per n dispari.', ['Rapporto da dispari a pari: 3^n/2^{n+1} → +∞. Da pari a dispari: 2^n/3^{n+1} → 0. Il rapporto non dice niente.', 'Radice: vale 1/2 o 1/3. limsup = 1/2 < 1.'], 'a_n → 0, grazie alla radice.'],
 ['h', 'Il raggio di convergenza, sempre'],
 ['f', 'Σ a_k·x^k:   R = 1/limsup ᵏ√|a_k|', [['limsup = 0', 'R = +∞'], ['limsup = +∞', 'R = 0']]],
 ['p', 'Finalmente una formula che vale per <b>tutte</b> le serie di potenze, anche se mancano dei termini.'],
 ['es', 'da lezione', 'Σ (2n + 1)·x^{2n+1}.', ['a_k = k se k è dispari, 0 se è pari.', 'ᵏ√|a_k| ≤ ᵏ√k → 1: stima (a).', 'Sui dispari ᵏ√k → 1: sottosuccessione (b).'], 'limsup = 1, quindi R = 1. Il limite delle radici non esiste: sui pari sono 0.'],
 ['es', 'l’esercizio lasciato', 'Σ n·x^{2n+1}: quali sono i coefficienti?', ['L’esponente è k = 2n + 1, quindi n = (k − 1)/2.', 'a_k = (k − 1)/2 se k è dispari, 0 se è pari.', 'Le radici sui dispari tendono a 1.'], 'Ancora R = 1.'],
 ['err', 'Leggere il coefficiente dall’indice della somma invece che dall’<b>esponente</b>. In Σ 4^n·x^{2n} il coefficiente di x^{2n} è 4^n, cioè 2^k con k = 2n: R = 1/2, non 1/4.'],
 ['ricorda', ['Limsup per «→ 0», liminf per «→ +∞».', 'La dimostrazione con ε₀.', 'La catena delle quattro quantità.', 'La formula del raggio.', 'Coefficiente letto dall’esponente.']],
 ['prova', [['limsup del rapporto = 3: a_n → +∞?', 'Non si sa: serve il liminf.'], ['Raggio di Σ x^{n²}?', '1: coefficienti 0 o 1, infiniti 1.'], ['Raggio di Σ 9^n·x^{2n}?', '1/3.']]]
] },

'l69-1': { domanda: 'Come si definiscono limsup e liminf per una funzione?', pezzi: [
 ['p', 'Per x → +∞ è identico alle successioni: la coda «da n in poi» diventa la semiretta <b>da x in poi</b>.'],
 ['f', 'S(x) = sup{f(t) : t ≥ x},   limsup f = limite di S(x) per x → +∞', [['ipotesi', 'f limitata superiormente in una semiretta [a, +∞['], ['altrimenti', 'limsup f = +∞'], ['liminf', 'uguale, con I(x) = inf{f(t) : t ≥ x}']]],
 ['fig', figFun(), 'Più vai a destra, meno picchi restano: S(x) può solo scendere.'],
 ['h', 'Verso un punto'],
 ['p', 'Per x → x₀⁺ la coda è un intervallino che si accorcia verso x₀, <b>senza</b> x₀:'],
 ['f', 'S(x) = sup{f(t) : x₀ < t < x},   limsup f = limite di S(x) per x → x₀⁺', [['f(x₀)', 'non conta, come per i limiti'], ['ipotesi', 'f limitata superiormente in un ]x₀, x₀ + r]']]],
 ['tab', ['dove', 'insieme su cui fai sup e inf'], [['x → +∞', 't ≥ x'], ['x → −∞', 't ≤ x'], ['x → x₀⁺', 'x₀ < t < x'], ['x → x₀⁻', 'x < t < x₀']]],
 ['h', 'Con le successioni'],
 ['p', 'Prendi tutte le successioni x_n → +∞ (oppure x_n → x₀⁺) per cui f(x_n) ha limite, e metti i limiti in A. Allora <b>limsup f = max A e liminf f = min A</b>. È la versione che userai nei conti.'],
 ['es', 'le due strade a confronto (costruito)', 'f(x) = e^{−x} + sen x per x → +∞.', ['Con le code: 1 ≤ S(x) ≤ 1 + e^{−x}, quindi S(x) → 1. (Il primo ≤: da x in poi c’è un punto con sen = 1.)', 'Con le successioni: f(x) ≤ 1 + e^{−x} → 1, e in π/2 + 2nπ f → 1.'], 'limsup = 1. E liminf = −1.'],
 ['p', 'Tutto quello che valeva per le successioni resta: liminf ≤ limsup, sono uguali se e solo se c’è il limite, confronto, somme con ≤ e ≥.'],
 ['err', 'Per x → −∞ usare ancora «t ≥ x». La coda va dalla parte in cui vai: sono i t <b>più piccoli</b> di x.'],
 ['ricorda', ['La coda giusta per ogni caso.', 'Perché S(x) ha limite.', 'x₀ escluso.', 'La versione con le successioni.', 'Uguali ⟺ limite.']],
 ['prova', [['limsup di arctg x per x → −∞?', '−π/2: ha limite.'], ['limsup di x·sen x per x → +∞?', '+∞.'], ['f(x) = 1 per x ≠ 0, f(0) = 9: limsup in 0?', '1.']]]
] },

'l69-2': { domanda: 'Come si calcolano in pratica, e quando puoi spezzare una somma?', pezzi: [
 ['p', 'Stesso metodo in due mosse della lezione 68: una <b>stima</b> che chiude da un lato e una <b>successione</b> che ci arriva.'],
 ['es', 'da lezione', 'sen(1/x) per x → 0⁺.', ['(a) sen(1/x) ≤ 1.', '(b) x_n = 1/(2nπ + π/2) → 0⁺ e f(x_n) = 1 per ogni n.'], 'limsup = 1. Con 1/(2nπ − π/2), n ≥ 1, trovi liminf = −1.'],
 ['fig', figSen1x(), 'I punti gialli si accumulano verso 0: ce ne sono infiniti.'],
 ['es', 'da lezione', '(x + 3)/(x + 1)·cos x per x → +∞.', ['(a) f(x) ≤ (x + 3)/(x + 1) → 1, perché la frazione è positiva.', '(b) x_n = 2nπ: f(x_n) = (2nπ + 3)/(2nπ + 1) → 1.'], 'limsup = 1.'],
 ['p', 'La positività conta: moltiplicare cos x ≤ 1 per una frazione <b>negativa</b> rovescerebbe il verso. Per x → −∞ controlla: (x + 3)/(x + 1) è positiva per x < −3.'],
 ['es', 'da lezione, a −∞', 'liminf della stessa funzione per x → −∞.', ['(a) cos x ≥ −1 e frazione positiva: f(x) ≥ −(x + 3)/(x + 1) → −1.', '(b) x_n = −2nπ + π → −∞: cos = −1 e f(x_n) → −1.'], 'liminf = −1.'],
 ['slide', 'Lezione 69, p. 4–5: nella stima (a) la frazione è scritta rovesciata, (x + 1)/(x + 3). Quella che viene dal conto è <b>(x + 3)/(x + 1)</b>, la frazione di f. Il risultato −1 non cambia.'],
 ['h', 'Somma con una che ha limite'],
 ['f', 'limsup(f + g) = limsup f + lim g', [['ipotesi', 'g ha limite e la somma ha senso (niente +∞ − ∞)'], ['vale', 'anche per il liminf, a ±∞ e nei punti']]],
 ['es', 'da lezione', 'limsup di x/(x + 3) + sen x per x → +∞.', ['x/(x + 3) → 1.', 'limsup sen x = 1.'], '1 + 1 = 2.'],
 ['p', 'Perché qui torna l’uguale? Se g si è già assestata su un valore, i picchi di f + g sono i picchi di f spostati in su: non c’è più il problema dei picchi che non arrivano insieme.'],
 ['err', 'Usarla con due funzioni che oscillano: sen x − sen x = 0 ma limsup sen x + limsup(−sen x) = 2.'],
 ['ricorda', ['Stima più successione.', 'Controllare il segno prima di moltiplicare.', 'Gli esempi in 0⁺, +∞, −∞.', 'La regola della somma con limite.', 'Perché serve il limite di g.']],
 ['prova', [['limsup di 3 + cos x + 1/x per x → +∞?', '4.'], ['liminf di cos(1/x) per x → 0⁺?', '−1.'], ['limsup di x + sen x per x → +∞?', '+∞.']]]
] },

'l69-3': { domanda: 'Come ottieni infinite soluzioni con un solo teorema?', pezzi: [
 ['p', 'Una funzione continua che oscilla per sempre fra alto e basso deve attraversare ogni altezza intermedia, e deve farlo <b>sempre di nuovo</b>. È il teorema degli zeri ripetuto all’infinito.'],
 ['p', 'Versione semplice. f continua su [a, +∞[, x_n → +∞ e y_n → +∞ con f(x_n) → un limite positivo e f(y_n) → un limite negativo. Allora esiste z_n → +∞ con <b>f(z_n) = 0 per ogni n</b>.'],
 ['f', 'f continua, liminf f < ℓ < limsup f per x → +∞  ⟹  esiste z_n → +∞ con f(z_n) = ℓ per ogni n', [['ℓ', 'un’altezza <b>strettamente</b> in mezzo'], ['ipotesi nascosta', 'liminf < limsup vuol dire che il limite non esiste']]],
 ['fig', figZeri(), 'Ogni giallo è una soluzione di f(x) = ℓ. Non finiscono mai.'],
 ['passi', 'Perché è vero', [['ℓ < limsup f', 'c’è una successione x_n → +∞ con f(x_n) > ℓ da un certo punto in poi'], ['ℓ > liminf f', 'c’è y_n → +∞ con f(y_n) < ℓ da un certo punto in poi'], ['scelgo x_n e y_n oltre n', 'si può, vanno a +∞'], ['valori intermedi fra x_n e y_n', 'f è continua: trovo z_n con f(z_n) = ℓ'], ['z_n > n', 'sta fra due punti oltre n, quindi z_n → +∞']]],
 ['p', 'Gli estremi possono mancare. (1 − 1/x)·sen x, per x ≥ 1, ha limsup 1, ma non vale mai 1: resta sempre un po’ sotto. Per questo ℓ deve stare <b>strettamente</b> in mezzo.'],
 ['es', 'infinite soluzioni (costruito)', 'x·sen x = 100 per x > 0.', ['f(x) = x·sen x è continua.', 'In π/2 + 2nπ va a +∞, in −π/2 + 2nπ va a −∞: limsup +∞, liminf −∞.', '100 sta in mezzo.'], 'Infinite soluzioni, che vanno a +∞. E lo stesso con 100 sostituito da qualunque numero.'],
 ['es', 'fin dove si arriva (costruito)', 'Per quali ℓ il teorema garantisce infinite soluzioni di 2x/(x + 1) + cos x = ℓ, per x > 0?', ['2x/(x + 1) → 2: posso spezzare la somma.', 'liminf = 2 − 1 = 1, limsup = 2 + 1 = 3.'], 'Per 1 < ℓ < 3. Per ℓ < 1 o ℓ > 3 no: lontano f resta fra quasi 1 e quasi 3.'],
 ['idea', 'Lo hai già usato nella lezione 56, con le due successioni scelte a mano. Qui la stessa mossa ha un enunciato pronto.'],
 ['err', 'Dimenticare la <b>continuità</b>. La funzione che vale 1 quando la parte intera di x è pari e −1 quando è dispari ha liminf −1 e limsup 1, ma non vale mai 0.'],
 ['ricorda', ['L’enunciato con ℓ strettamente in mezzo.', 'Serve la continuità.', 'La dimostrazione con x_n, y_n, z_n.', 'Un esempio in cui l’estremo manca.', 'Limsup e liminf danno le altezze buone.']],
 ['prova', [['sen x + 1/x = 0 per x > 0: quante?', 'Infinite.'], ['x + sen x = 50?', 'Il teorema non si applica (f → +∞). È crescente: una sola.'], ['ℓ = limsup: può essere preso?', 'Può: per sen x sì. Non è garantito.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
