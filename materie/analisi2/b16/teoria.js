/* Teoria del Blocco 16 (Analisi 1, 2° semestre) · lezioni 97-105 della prof.ssa Ghisi, anno 2025/26: successioni per ricorrenza lineari e autonome. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function scat(x, y, w, t, c, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h || 32) + '" rx="8" fill="' + c + '" fill-opacity="0.14" stroke="' + c + '"/>' + s(x + w / 2, y + (h || 32) / 2 + 5, t, { a: 'middle', b: 1, g: 13.5 }); }
/* scaletta o spirale di x_{n+1} = f(x_n) */
function ragna(f, x, n, c) { var S = [[x, 0, x, f(x), c, 1]], i, y; for (i = 0; i < n; i++) { y = f(x); if (i) S.push([x, x, x, y, c, 0, 2]); S.push([x, y, y, y, c, 0, 2]); x = y; } return S; }
function figPassi() { var h = '', V = ['5', '10', '20', '40'], X = [8, 92, 176, 260]; V.forEach(function (v, i) { h += scat(X[i], 40, 60, v, C.p) + s(X[i] + 30, 92, 'x' + '₀₁₂₃'[i], { a: 'middle', c: C.mu }); if (i < 3) h += T.freccia(X[i] + 62, 56, X[i + 1] - 3, 56, C.s) + s(X[i] + 72, 30, '×2', { a: 'middle', c: C.s, b: 1 }); }); return T.svg(328, 106, 'Da 5 si passa a 10, 20, 40 moltiplicando ogni volta per 2.', h); }
function figFisso() { var h = '', p = [[0, C.mu]], k, x = 0, a = [], b = []; for (k = 0; k <= 7; k++) { a.push([k, x, C.p, 0, 4]); x = x / 2 + 3; } x = 9; for (k = 0; k <= 7; k++) { b.push([k, x, C.ok, 0, 4]); x = x / 2 + 3; } return G({ h: 205, nx: 'n', alt: 'Partendo da 0 o da 9 i termini si avvicinano tutti al punto fisso 6.', x: [-0.7, 8.4], y: [-1, 10.6], ty: [[6, '6']], tx: [[1, '1'], [3, '3'], [5, '5']], seg: [[0, 6, 7.8, 6, C.s, 1]], punti: a.concat(b), testi: [[2.2, 9, 'x₀ = 9: scende', { c: C.ok, b: 1 }], [2.2, 2.6, 'x₀ = 0: sale', { c: C.p, b: 1 }]] }); }
function figOrd2() { var h = scat(50, 6, 230, 'x_{n+1} = 2x_n + 3x_{n−1}', C.p) + T.freccia(165, 42, 165, 60, C.s) + scat(50, 64, 230, 'L² = 2L + 3', C.s) + T.freccia(165, 100, 165, 118, C.ok) + scat(50, 122, 230, 'L = 3 e L = −1', C.ok) + T.freccia(165, 158, 165, 176, C.d) + scat(50, 180, 230, 'c₁·3ⁿ + c₂·(−1)ⁿ', C.d); return T.svg(332, 218, 'Dalla ricorrenza al polinomio, alle radici, alla soluzione generale.', h); }
function figMolt() { var h = '', R = [['non è radice', 'provo così com’è', C.ok], ['radice semplice', 'moltiplico per n', C.s], ['radice doppia', 'moltiplico per n²', C.d]]; R.forEach(function (r, i) { var y = 6 + i * 42; h += scat(6, y, 140, r[0], r[2]) + T.freccia(150, y + 16, 176, y + 16, r[2]) + scat(180, y, 146, r[1], r[2]); }); return T.svg(332, 130, 'Quante volte moltiplicare per n: dipende dalla molteplicità della radice.', h); }

SITO.teoria('analisi2', 'b16', {
'l16a': { filo: 'Una successione per ricorrenza è la versione a <b>scatti</b> di un’equazione differenziale: sai da dove parti e la regola per fare il passo dopo.' },
'l16b': { filo: 'Se la regola guarda <b>due passi</b> indietro, torna in gioco il polinomio delle equazioni differenziali: qui però al posto di e^{Lt} c’è L^{n}.' },
'l16c': { filo: 'Quasi mai c’è una formula. La domanda allora cambia: <b>dove va a finire</b>? Per rispondere si scrive un piano di pochi passi e lo si dimostra.' },
'l16d': { filo: 'Se nella regola compare anche n, la legge cambia a ogni passo. I punti fissi non bastano più: si lavora di <b>stime</b>.' },

'l16a-1': { domanda: 'Se conosco solo la regola per passare al termine dopo, come trovo una formula?', pezzi: [
 ['p', 'Calcoli i primi termini, <b>indovini</b> lo schema, poi lo dimostri per induzione. L’induzione è fatta apposta: anche lei va di passo in passo.'],
 ['fig', figPassi(), 'x_{n+1} = 2x_n con x₀ = 5: si vede già 5·2^{n}.'],
 ['tab', ['regola', 'ordine', 'autonoma?'], [['x_{n+1} = x_n²', '1', 'sì'], ['x_{n+1} = 3x_n + n³', '1', 'no, c’è n'], ['x_{n+1} = x_n² + x_{n−1}', '2', 'sì']]],
 ['p', '<b>Ordine</b> = indice più alto meno indice più basso. Servono tanti valori iniziali quanto l’ordine.'],
 ['passi', 'x_{n+1} = x_n², x₀ = 5 (da lezione)', [['5, 5², 5⁴, 5⁸', 'l’esponente raddoppia'], ['x_n = 5^{2^n}', 'ipotesi'], ['x₀ = 5^{1} = 5', 'passo base, perché 2⁰ = 1'], ['x_{n+1} = (5^{2^n})² = 5^{2·2^n} = 5^{2^{n+1}}', 'passo induttivo']]],
 ['es', 'dove parte l’indice conta (da lezione)', 'x_{n+1} = (n + 1)·x_n, x₁ = α.', ['x₂ = 2α, x₃ = 3·2α, x₄ = 4·3·2α.', 'Ipotesi: x_n = n!·α.', 'x_{n+1} = (n + 1)·n!·α = (n + 1)!·α.'], 'x_n = n!·α.'],
 ['es', 'stessa regola, altro inizio (da lezione)', 'x_{n+1} = x_n⁴ con x₁ = 5 invece che x₀ = 5.', ['Con x₀ = 5: esponente 4^{n}.', 'Con x₁ = 5 tutto è spostato di uno: 4^{n−1}.'], 'Controlla sempre la formula sul primo termine.'],
 ['err', 'Confondere 5^{2^n} con (5²)^{n} = 5^{2n}. Per n = 3 il primo è 5⁸, il secondo 5⁶.'],
 ['ricorda', ['Come si legge l’ordine.', 'Quanti dati iniziali.', 'Autonoma.', 'I due passi dell’induzione.', 'Controllo sul primo termine.']],
 ['prova', [['x_{n+1} = x_n + 3, x₀ = 1?', 'x_n = 1 + 3n.'], ['Ordine di x_{n+3} = x_n?', '3.'], ['x_{n+1} = x_n/(n + 1), x₀ = 1?', 'x_n = 1/n!.']]]
] },

'l16a-2': { domanda: 'Come trovi subito la formula di x_{n+1} = a·x_n + b?', pezzi: [
 ['p', 'Cerchi il valore che <b>non si muove</b>: se parti da p e resti in p, quello è il punto fisso. Tutto il resto è la distanza da p, che a ogni passo si moltiplica per a.'],
 ['f', 'p = b/(1 − a),   x_n = (x₀ − p)·a^{n} + p', [['a ≠ 1', 'p risolve p = a·p + b'], ['a = 1', 'non c’è punto fisso: x_n = x₀ + n·b'], ['|a| < 1', 'x_n → p, da qualunque x₀']]],
 ['fig', figFisso(), 'x_{n+1} = x_n/2 + 3: tutti verso 6.'],
 ['es', 'con il punto fisso (costruito)', 'x_{n+1} = x_n/2 + 3, x₀ = 0.', ['p = p/2 + 3: p = 6.', 'x_n − 6 = (0 − 6)·(1/2)^{n}.'], 'x_n = 6 − 6/2^{n}, che tende a 6.'],
 ['h', 'Se al posto di b c’è g(n)'],
 ['p', 'Come nelle equazioni differenziali: <b>omogenea + particolare</b>. L’omogenea è c·a^{n}. La particolare si cerca nella famiglia di g.'],
 ['es', 'esponenziale (da lezione)', 'x_{n+1} = 3x_n + 2^{n}, x₀ = 4.', ['Provo a·2^{n}: 2a = 3a + 1, a = −1.', 'x_n = c·3^{n} − 2^{n}.', '4 = c − 1: c = 5.'], 'x_n = 5·3^{n} − 2^{n}.'],
 ['es', 'polinomio (da lezione)', 'x_{n+1} = 3x_n + n².', ['Provo a·n² + b·n + c, completo.', 'n²: a = 3a + 1, a = −1/2.', 'n: 2a + b = 3b, b = −1/2.', 'termini noti: a + b + c = 3c, c = −1/2.'], 'x_n = C·3^{n} − (n² + n + 1)/2.'],
 ['es', 'tentativo che si scontra (da lezione)', 'x_{n+1} = 3x_n + 3^{n}.', ['3^{n} risolve l’omogenea: provo a·n·3^{n}.', 'a·(n + 1)·3 = 3a·n + 1: a = 1/3.'], 'x_n = c·3^{n} + n·3^{n}/3.'],
 ['es', 'polinomio per esponenziale (da lezione)', 'x_{n+1} = 2x_n + n·3^{n}.', ['Provo (a·n + b)·3^{n}.', 'n: 3a = 2a + 1, a = 1.', 'resto: 3(a + b) = 2b, b = −3.'], 'x_n = c·2^{n} + (n − 3)·3^{n}.'],
 ['err', 'Dimenticare che n diventa <b>n + 1</b> anche dentro il tentativo: a·2^{n} a sinistra è a·2^{n+1}.'],
 ['ricorda', ['Il punto fisso.', 'La formula.', 'Il caso a = 1.', 'I tentativi.', 'Il fattore n.']],
 ['prova', [['Punto fisso di x_{n+1} = 4x_n − 6?', '2.'], ['x_{n+1} = −x_n, x₀ = 1?', '(−1)^{n}: nessun limite.'], ['Tentativo per x_{n+1} = x_n + n?', 'n·(a·n + b): le costanti risolvono l’omogenea.']]]
] },

'l16b-1': { domanda: 'Che formula ha una successione che dipende dai due termini prima?', pezzi: [
 ['p', 'Provi L^{n}, cioè una geometrica. Sostituisci, dividi per L^{n−1} e resta un’equazione di secondo grado.'],
 ['f', 'x_{n+1} = a·x_n + b·x_{n−1}   →   L² = a·L + b', [['due radici', 'c₁·L₁^{n} + c₂·L₂^{n}'], ['una doppia', 'c₁·L^{n} + c₂·n·L^{n}'], ['ρ(cos θ ± i sen θ)', 'ρ^{n}·(A·cos nθ + B·sen nθ)']]],
 ['fig', figOrd2(), 'Quattro righe, sempre le stesse.'],
 ['es', 'con i dati (da lezione)', 'x_{n+1} = 2x_n + 3x_{n−1}, x₀ = 1, x₁ = 0.', ['L² − 2L − 3 = (L − 3)·(L + 1).', 'c₁ + c₂ = 1 e 3c₁ − c₂ = 0.', 'c₁ = 1/4, c₂ = 3/4.'], 'x_n = 3^{n}/4 + 3·(−1)^{n}/4.'],
 ['p', 'Controllo: x₂ = 2·0 + 3·1 = 3, e la formula dà 9/4 + 3/4 = 3.'],
 ['es', 'radice doppia (da lezione)', 'x_{n+1} = 2x_n − x_{n−1}.', ['(L − 1)² = 0.', '1^{n} = 1: restano c₁ e c₂·n.'], 'x_n = c₁ + c₂·n: sono le progressioni aritmetiche.'],
 ['es', 'Fibonacci (completato da qui)', 'x_{n+2} = x_{n+1} + x_n, x₀ = x₁ = 1.', ['L² = L + 1: L = (1 ± √5)/2. Le chiamo φ e ψ.', 'c₁ + c₂ = 1 e c₁·φ + c₂·ψ = 1.', 'c₁ = φ/√5, c₂ = −ψ/√5.'], 'x_n = (φ^{n+1} − ψ^{n+1})/√5. Pieno di radici, eppure è sempre un numero naturale: lo garantisce la regola, che somma interi.'],
 ['es', 'complesse (costruito)', 'x_{n+1} = −x_{n−1}, x₀ = 1, x₁ = 0.', ['L² = −1: L = ±i, cioè ρ = 1 e θ = π/2.', 'A = 1, B = 0.'], 'x_n = cos(nπ/2): 1, 0, −1, 0, e da capo.'],
 ['err', 'Sbagliare il segno nel polinomio: è L² <b>−</b> a·L <b>−</b> b, con tutto portato a sinistra. Scrivere L² = a·L + b evita il problema.'],
 ['ricorda', ['Provo L^{n}.', 'I tre casi.', 'Il fattore n.', 'Due dati, due costanti.', 'Controllo su x₂.']],
 ['prova', [['Polinomio di x_{n+1} = 5x_n − 6x_{n−1}?', 'L² − 5L + 6: radici 2 e 3.'], ['x_{n+1} = 9x_{n−1}?', 'c₁·3^{n} + c₂·(−3)^{n}.'], ['Quando tutte tendono a 0?', 'Se |L₁| < 1 e |L₂| < 1.']]]
] },

'l16b-2': { domanda: 'E se c’è un termine in più, o le successioni sono due?', pezzi: [
 ['p', 'Termine in più: omogenea + particolare, con la solita attenzione. Due successioni: ne elimini una e torni all’ordine 2.'],
 ['fig', figMolt(), 'Quante n mettere davanti al tentativo. Per i polinomi la radice da guardare è 1.'],
 ['es', 'nessuno scontro (da lezione)', 'x_{n+1} = 5x_n − 6x_{n−1} + 4^{n}.', ['Omogenea: c₁·2^{n} + c₂·3^{n}.', 'Provo a·4^{n} e divido per 4^{n−1}: 16a = 20a − 6a + 4.', 'a = 2.'], 'x_n = c₁·2^{n} + c₂·3^{n} + 2·4^{n}.'],
 ['es', 'somma con uno scontro (corretto da qui)', 'x_{n+1} = 5x_n − 6x_{n−1} + 2^{n} + 4.', ['Spezzo: prima 2^{n}, poi 4.', 'Provo a·n·2^{n} e divido per 2^{n−1}: 4a(n + 1) = 10a·n − 6a(n − 1) + 2.', '4a = 6a + 2: a = −1.', 'Per il 4 provo una costante: k = 5k − 6k + 4, k = 2.'], 'x_n = c₁·2^{n} + c₂·3^{n} − n·2^{n} + 2.'],
 ['slide', 'Lezione 99, p. 2–3: dividendo 2^{n} per 2^{n−1} resta <b>2</b>, non 1. Quindi a = −1 e non −1/2. Inoltre non è vero che la successione tende sempre a −∞: comanda 3^{n}. Se c₂ > 0 va a +∞, se c₂ ≤ 0 va a −∞.'],
 ['es', 'radice doppia (da lezione)', 'x_{n+2} = 2x_{n+1} − x_n + n, x₀ = x₁ = 1.', ['1 è radice doppia e il termine noto è un polinomio: n²·(a·n + b).', 'Sostituendo: 6a·n + 6a + 2b = n.', 'a = 1/6, b = −1/2.', 'x₀ = c₁ = 1; x₁ = 1 + c₂ + 1/6 − 1/2 = 1, c₂ = 1/3.'], 'x_n = 1 + n/3 − n²/2 + n³/6.'],
 ['h', 'Sistemi'],
 ['passi', 'x_{n+1} = 2x_n + y_n, y_{n+1} = x_n + 3y_n', [['y_n = x_{n+1} − 2x_n', 'dalla prima'], ['x_{n+2} = 2x_{n+1} + y_{n+1}', 'la prima, un passo dopo'], ['x_{n+2} = 2x_{n+1} + x_n + 3(x_{n+1} − 2x_n)', 'uso la seconda, poi elimino y'], ['x_{n+2} = 5x_{n+1} − 5x_n', 'L = (5 ± √5)/2']]],
 ['p', 'Trovata x_n, <b>y_n = x_{n+1} − 2x_n</b>: nessuna costante nuova. È lo stesso sistema visto con le derivate, con lo stesso polinomio.'],
 ['err', 'Fermarsi a n·(a·n + b) quando 1 è radice <b>doppia</b>. I termini con n si cancellano tutti e resta «2a = n», impossibile.'],
 ['ricorda', ['Omogenea + particolare.', 'n o n².', 'Spezzare le somme.', 'Chi comanda per n grande.', 'Come si elimina y.']],
 ['prova', [['Tentativo per x_{n+1} = 5x_n − 6x_{n−1} + 3^{n}?', 'a·n·3^{n}.'], ['E con + n al posto di 3^{n}?', 'a·n + b: 1 non è radice.'], ['x_{n+1} = y_n, y_{n+1} = x_n?', 'x_{n+2} = x_n: L = ±1.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
