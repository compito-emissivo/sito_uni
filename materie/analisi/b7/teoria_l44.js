/* Teoria del Blocco 7 di Analisi, seconda parte · lezioni 44-46 della prof.ssa Ghisi (casi limite, convergenza assoluta, Leibniz, parametri).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b7_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function rett(x, y, w, h, c, p) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="' + (p ? c : 'none') + '"' + (p ? ' fill-opacity="0.2"' : '') + ' stroke="' + c + '" stroke-width="2"/>'; }
function freccia(x, y, X, Y, c) { var a = M.atan2(Y - y, X - x), k = 8; return L(x, y, X, Y, c, 2) + L(X, Y, X - k * M.cos(a - 0.5), Y - k * M.sin(a - 0.5), c, 2) + L(X, Y, X - k * M.cos(a + 0.5), Y - k * M.sin(a + 0.5), c, 2); }
function pt(f, da, a, c, p) { var q = [], n; for (n = da; n <= a; n += p || 1) q.push([n, f(n), c, 0, 4]); return q; }
function figZero() { return D.piano({ w: 330, h: 210, alt: 'Se il quoziente va a zero, da un certo n in poi a_n sta sotto b_n.', x: [-0.8, 14], y: [-0.25, 3.3], nx: 'n', ny: '', punti: pt(function (n) { return 3 / n; }, 1, 13, C.d).concat(pt(function (n) { return 3 * 2.2 / n / n / (1 + 2 / n); }, 1, 13, C.p)), testi: [[4.2, 1.5, 'b_n', { c: C.d, b: 1 }], [0.9, 0.35, 'a_n', { c: C.p, b: 1 }], [5.2, 2.5, 'a_n/b_n → 0', { b: 1 }]] }); }
function figEsp() { var h = L(20, 66, 110, 66, C.d, 5) + L(110, 66, 212, 66, C.ok, 5) + L(212, 66, 316, 66, C.d, 5) + '<circle cx="110" cy="66" r="6" fill="' + C.s + '"/><circle cx="212" cy="66" r="6" fill="' + C.s + '"/>'; h += s(110, 92, '1', { a: 'middle', b: 1 }) + s(212, 92, '2', { a: 'middle', b: 1 }) + s(312, 92, 'α', { b: 1, a: 'middle' }) + s(161, 48, 'va bene', { a: 'middle', c: C.ok, b: 1 }) + s(60, 48, 'non dice niente', { a: 'middle', c: C.d, g: 12.5 }) + s(266, 48, 'non dice niente', { a: 'middle', c: C.d, g: 12.5 }) + s(161, 22, 'confronto di (log n)/n² con 1/n^α', { a: 'middle', b: 1 }) + s(58, 118, 'Σ 1/n^α diverge', { a: 'middle', g: 12.5 }) + s(262, 118, 'quoziente → +∞', { a: 'middle', g: 12.5 }); return T.svg(334, 130, 'Asse degli esponenti: solo quelli fra 1 e 2 danno un confronto utile.', h); }
function figCatena() { var h = rett(12, 16, 310, 38, C.p, 1) + rett(12, 88, 310, 38, C.s, 1) + rett(12, 160, 310, 38, C.d, 1); h += s(167, 40, 'log(1 + n^n)/(n² + 100n + 5)', { a: 'middle', b: 1 }) + s(167, 112, '(log n)/n', { a: 'middle', b: 1 }) + s(167, 184, '1/n, la cui serie diverge', { a: 'middle', b: 1 }) + freccia(100, 58, 100, 84, C.mu) + freccia(100, 156, 100, 130, C.mu) + s(116, 76, '1) quoziente → 1: CA', { g: 13 }) + s(116, 148, '2) è più grande, per n ≥ 3', { g: 13 }); return T.svg(334, 208, 'Catena in due passaggi: la serie equivale a quella di log n su n, che sta sopra quella di 1 su n e quindi diverge.', h); }
function figInsiemi() { var h = rett(8, 10, 318, 178, C.d, 1) + rett(24, 44, 286, 130, C.s, 1) + rett(40, 100, 254, 62, C.ok, 1); h += s(167, 32, 'tutte le serie: Σ (−1)^n', { a: 'middle' }) + s(167, 66, 'convergono', { a: 'middle', b: 1, c: C.s }) + s(167, 88, 'Σ (−1)^n/n', { a: 'middle' }) + s(167, 122, 'convergono assolutamente', { a: 'middle', b: 1, c: C.ok }) + s(167, 146, 'Σ (−1)^n/n²', { a: 'middle' }); return T.svg(334, 198, 'Le serie che convergono assolutamente sono una parte di quelle che convergono.', h); }
function figLeib() { var S = 0, q = [], n; for (n = 0; n <= 13; n++) { S += (n % 2 ? -1 : 1) / (n + 1); q.push([n, S, n % 2 ? C.ok : C.d, 0, 4.5]); } return D.piano({ w: 330, h: 220, alt: 'Somme parziali di una serie a segni alterni: quelle pari scendono, quelle dispari salgono, verso lo stesso limite.', x: [-1, 14.8], y: [-0.12, 1.2], nx: 'n', ny: '', ty: [[M.log(2), 'S']], seg: [[0, M.log(2), 14, M.log(2), C.mu, 1]], punti: q, testi: [[3.2, 0.95, 'pari: scendono', { c: C.d, b: 1 }], [3.6, 0.42, 'dispari: salgono', { c: C.ok, b: 1 }]] }); }
function figMono() { return D.piano({ w: 330, h: 210, alt: 'La successione n su n al quadrato più 9 sale fino a n uguale 3 e poi scende.', x: [-1.4, 15], y: [-0.03, 0.22], nx: 'n', ny: '', seg: [[3, 0, 3, 3 / 18, C.mu, 1]], punti: pt(function (n) { return n / (n * n + 9); }, 1, 2, C.d).concat(pt(function (n) { return n / (n * n + 9); }, 3, 14, C.ok)), testi: [[2.8, -0.022, '3', {}], [4.3, 0.18, 'da qui in poi decresce', { c: C.ok, b: 1 }]] }); }
function figSpezza() { var h = rett(52, 12, 230, 36, C.p, 1) + rett(8, 92, 152, 58, C.ok, 1) + rett(174, 92, 152, 58, C.s, 1); h += s(167, 35, 'Σ (−1)^n (n + cos n)/(n² + 1)', { a: 'middle', b: 1, g: 13 }) + freccia(120, 52, 88, 88, C.mu) + freccia(214, 52, 246, 88, C.mu) + s(84, 116, '(−1)^n n/(n² + 1)', { a: 'middle', b: 1, g: 13 }) + s(84, 138, 'Leibniz', { a: 'middle', c: C.ok, b: 1 }) + s(250, 116, '(−1)^n cos n/(n² + 1)', { a: 'middle', b: 1, g: 12.5 }) + s(250, 138, 'assoluta', { a: 'middle', c: C.s, b: 1 }) + s(167, 176, 'convergono tutte e due: converge la somma', { a: 'middle', g: 13 }); return T.svg(334, 188, 'La serie si divide in due: la prima converge per Leibniz, la seconda assolutamente.', h); }
function figModello() { var h = rett(72, 12, 190, 36, C.p, 1) + rett(8, 92, 152, 58, C.ok, 1) + rett(174, 92, 152, 58, C.s, 1); h += s(167, 35, 'a_n = b_n + (a_n − b_n)', { a: 'middle', b: 1 }) + freccia(120, 52, 88, 88, C.mu) + freccia(214, 52, 246, 88, C.mu) + s(84, 116, 'il modello b_n', { a: 'middle', b: 1 }) + s(84, 138, 'monotono a vista', { a: 'middle', c: C.ok, g: 13 }) + s(250, 116, 'la differenza', { a: 'middle', b: 1 }) + s(250, 138, 'molto più piccola', { a: 'middle', c: C.s, g: 13 }); return T.svg(334, 162, 'a_n si scrive come modello più differenza: il modello va con Leibniz, la differenza con la convergenza assoluta.', h); }
function figPar() { var h = L(24, 66, 164, 66, C.ok, 5) + L(164, 66, 238, 66, C.s, 5) + L(238, 66, 314, 66, C.d, 5) + '<circle cx="164" cy="66" r="6" fill="' + C.s + '"/><circle cx="238" cy="66" r="6" fill="' + C.d + '"/><circle cx="24" cy="66" r="6" fill="' + C.ok + '"/>'; h += s(24, 92, '0', { a: 'middle' }) + s(164, 92, '6', { a: 'middle', b: 1 }) + s(238, 92, '7', { a: 'middle', b: 1 }) + s(312, 92, 'a', { a: 'middle', b: 1 }) + s(92, 46, 'assolutamente', { a: 'middle', c: C.ok, b: 1 }) + s(201, 46, 'solo', { a: 'middle', c: C.s, b: 1 }) + s(201, 28, 'converge', { a: 'middle', c: C.s, b: 1 }) + s(282, 46, 'no', { a: 'middle', c: C.d, b: 1 }); return T.svg(334, 104, 'Asse del parametro a: assoluta da 0 a 6 escluso, semplice da 6 a 7 escluso, poi non converge.', h); }

SITO.teoria('analisi', 'b7', {
'l44': { filo: 'E se il quoziente tende a 0, o a +∞? Il confronto asintotico normale si ferma, ma metà delle volte puoi concludere lo stesso. Serve capire quale metà, e scegliere bene la serie di confronto quando ci sono i logaritmi.' },
'l45': { filo: 'Finora i termini avevano tutti lo stesso segno. Se il segno cambia hai due strade: togliere i segni e sperare (<b>convergenza assoluta</b>), oppure sfruttare le compensazioni (<b>Leibniz</b>).' },
'l46': { filo: 'Qui i criteri si combinano. L’idea che torna sempre: dividere una serie brutta in due pezzi, uno facile e uno piccolo. Alla fine c’è l’esercizio con il parametro, quello tipico del compito.' },

'l44-1': { domanda: 'Che cosa concludo se il quoziente va a 0 o a +∞?', pezzi: [
 ['p', 'Se a_n/b_n → 0, allora a_n è <b>molto più piccolo</b> di b_n. Se a_n/b_n → +∞, è molto più grande. Da qui in poi è il confronto semplice: da un certo n in poi hai una disuguaglianza.'],
 ['tab', ['quoziente a_n/b_n', 'Σ b_n converge', 'Σ b_n diverge'], [['→ 0', 'Σ a_n converge', 'niente'], ['→ l, con 0 < l < +∞', 'Σ a_n converge', 'Σ a_n diverge'], ['→ +∞', 'niente', 'Σ a_n diverge']]],
 ['p', 'Ipotesi: a_n ≥ 0 e b_n > 0 da un certo n in poi. La riga di mezzo è il caso standard: è l’unica in cui concludi sempre.'],
 ['fig', figZero(), 'Con il quoziente che va a 0, i termini a_n restano sotto. Se ha un tetto la serie di sopra, ce l’ha anche quella di sotto.'],
 ['passi', 'Dimostrazione', [['a_n/b_n → 0: da un certo n in poi a_n/b_n ≤ 1', 'definizione di limite con ε = 1'], ['0 ≤ a_n ≤ b_n', 'moltiplico per b_n > 0: confronto semplice'], ['a_n/b_n → +∞: da un certo n in poi a_n/b_n ≥ 1', 'definizione di limite +∞'], ['a_n ≥ b_n', 'confronto semplice, nell’altro verso']]],
 ['p', 'Perché le caselle «niente» sono vuote davvero? Con b_n = 1/n: sia 1/n² sia 1/(n·log n) hanno quoziente che va a 0. La prima serie converge, la seconda diverge.'],
 ['passi', 'L’esempio di lezione', [['Σ (n² + 3)/(n⁴·log n + 5)', 'senza il logaritmo sarebbe come 1/n²'], ['quoziente con 1/n²: (n⁴ + 3n²)/(n⁴·log n + 5)', ''], ['= (1 + 3/n²)/(log n + 5/n⁴) → 0', 'raccolgo n⁴ sopra e sotto'], ['Σ 1/n² converge e il quoziente va a 0', 'casella buona: converge']]],
 ['es', 'due confronti, uno inutile (costruito)', 'Σ_{n≥2} 1/(n²·log n + n).', ['Con 1/n: quoziente 1/(n·log n + 1) → 0, ma Σ 1/n diverge. Niente.', 'Con 1/n²: quoziente 1/(log n + 1/n) → 0, e Σ 1/n² converge.'], 'Converge. Il primo confronto non era sbagliato: era solo inutile.'],
 ['idea', 'Non imparare la tabella: ricostruiscila ogni volta. Quoziente 0 vuol dire «sto sotto»; stare sotto è utile solo se quello sopra converge.'],
 ['err', 'Scrivere «il quoziente va a 0, quindi la serie converge». Il quoziente da solo non dice niente: serve sapere che cosa fa Σ b_n.'],
 ['ricorda', ['La tabella con le due caselle vuote.', 'La disuguaglianza dietro ogni riga.', 'I due controesempi con b_n = 1/n.', 'Le ipotesi sul segno.', 'L’esempio con n⁴·log n.']],
 ['prova', [['Quoziente con 1/n³ → +∞?', 'Niente: Σ 1/n³ converge.'], ['Quoziente con 1/√n → +∞?', 'Diverge.'], ['Quoziente con (1/2)^n → 0?', 'Converge.']]]
] },

'l44-2': { domanda: 'Un logaritmo può cambiare il destino di una serie?', pezzi: [
 ['p', 'Il logaritmo è lentissimo: qualunque potenza positiva di n, anche n^{0,01}, alla lunga lo batte. Quindi di solito conta poco. Ma il CA con la potenza «ovvia» non funziona, e bisogna <b>cedere un pezzetto di esponente</b>.'],
 ['passi', 'Σ (log n)/n²', [['con 1/n²: quoziente log n → +∞', 'Σ 1/n² converge: casella vuota'], ['cerco 1/n^α con 1 < α < 2', 'così la serie nota converge e il quoziente può andare a 0'], ['α = 3/2: quoziente (log n)/√n → 0', 'n^{3/2}/n² = 1/√n'], ['Σ 1/n^{3/2} converge', 'casella buona: Σ (log n)/n² converge']]],
 ['fig', figEsp(), 'α deve stare in mezzo. 3/2 è comodo, ma va bene anche 1,1.'],
 ['p', 'L’altro verso: Σ_{n≥2} 1/(√n·log n). Il logaritmo sotto aiuta, ma l’esponente 1/2 è troppo basso. Confronto con 1/n: il quoziente è √n/log n → +∞ e Σ 1/n diverge. Quindi diverge.'],
 ['tab', ['Σ (log n)^b/n^a', 'esito'], [['a > 1', 'converge, qualunque sia b'], ['a < 1', 'diverge, qualunque sia b'], ['a = 1', 'decide il logaritmo: Σ 1/(n·(log n)^c) converge se c > 1']]],
 ['h', 'Esponenziali che vanno piano'],
 ['p', '(1/2)^{√n} va a 0 più piano di qualunque geometrica: il quoziente con (1/2)^n è 2^{n−√n} → +∞, che non dice niente. Però va a 0 più in fretta di ogni potenza, e questo basta.'],
 ['passi', 'Confronto con 1/n²', [['n²·(1/2)^{√n} = e^{2·log n − √n·log 2}', 'tutto in base e'], ['= e^{−√n·(log 2 − 2·log n/√n)}', 'raccolgo √n, che comanda'], ['la parentesi tende a log 2 > 0', 'perché (log n)/√n → 0'], ['l’esponente va a −∞, il quoziente a 0', 'converge']]],
 ['p', 'Stesso spirito per 1/(log n)^{log n}. Si riscrive: (log n)^{log n} = e^{log n·log(log n)} = n^{log(log n)}. L’esponente cresce, anche se piano: il quoziente con 1/n² è 1/n^{log(log n) − 2} → 0. Converge.'],
 ['es', 'cedere poco (costruito)', '1) Σ (log n)³/n^{1,2}.   2) Σ_{n≥2} 1/(n^{0,9}·(log n)⁵).', ['1) Prendo α = 1,1: quoziente (log n)³/n^{0,1} → 0 e Σ 1/n^{1,1} converge.', '2) Con 1/n: quoziente n^{0,1}/(log n)⁵ → +∞ e Σ 1/n diverge.'], 'La prima converge, la seconda diverge. Ha deciso l’esponente di n.'],
 ['err', 'Provare a verificarlo con la calcolatrice. In (log n)³/n^{0,1} con n = 1000 trovi circa 165: sembra andare a +∞. Il limite è 0, ma ci arriva per n enormi. Qui ci si fida del teorema.'],
 ['ricorda', ['Perché 1/n² non va bene per (log n)/n².', 'Come si sceglie α.', 'La tabella delle potenze con logaritmo.', 'Il conto con (1/2)^{√n}.', 'Come si riscrive (log n)^{log n}.']],
 ['prova', [['Σ (log n)/n³?', 'Converge, con 1/n².'], ['Σ (log n)/√n?', '≥ 1/√n per n ≥ 3: diverge.'], ['Σ n^10·3^{−√n}?', 'Converge, confronto con 1/n².']]]
] },

'l44-3': { domanda: 'E se i termini sono negativi, o un confronto solo non basta?', pezzi: [
 ['p', 'Termini tutti negativi: cambi segno a tutto, studi la serie positiva e poi torni indietro. Se quella converge, converge anche la tua. Se quella va a +∞, la tua va a −∞.'],
 ['passi', 'Σ (n^10 − n^100)/(2^{√n} + 4)', [['n^10 − n^100 ≤ 0', 'studio la serie con n^100 − n^10'], ['quoziente con 1/n²: n^102·(1 − 1/n^90)/(2^{√n}·(1 + 4/2^{√n}))', 'raccolgo sopra e sotto'], ['n^102/2^{√n} = e^{102·log n − √n·log 2} → 0', 'comanda √n, le parentesi vanno a 1'], ['Σ 1/n² converge', 'converge la serie cambiata, quindi anche quella di partenza']]],
 ['h', 'Due passaggi'],
 ['p', 'A volte la prima semplificazione porta a una serie che ancora non è nel catalogo. Allora fai un secondo confronto. Il primo serve a togliere il disordine, il secondo a decidere.'],
 ['fig', figCatena(), 'Prima si pulisce, poi si confronta.'],
 ['passi', 'Σ log(1 + n^n)/(n² + 100n + 5)', [['log(1 + n^n) = log(n^n) + log(1 + 1/n^n)', 'raccolgo n^n dentro il logaritmo'], ['= n·log n + una quantità che va a 0', 'proprietà delle potenze'], ['diviso per n²: circa (log n)/n', 'CA standard, il quoziente tende a 1'], ['(log n)/n ≥ 1/n per n ≥ 3', 'perché log n ≥ 1 quando n ≥ e'], ['Σ 1/n diverge', 'diverge Σ (log n)/n, quindi anche la serie di partenza']]],
 ['p', 'Si poteva fare in un colpo solo: il quoziente con 1/n va come log n → +∞ e Σ 1/n diverge. Caso limite, casella buona. Due strade, stessa risposta.'],
 ['idea', 'log(1 + qualcosa di enorme) = log(qualcosa) + un resto che va a 0. log(1 + e^n) è circa n, log(1 + 2^n) è circa n·log 2. Il logaritmo ha smontato l’esponenziale: non è più «lento».'],
 ['es', 'segno e logaritmo (costruito)', '1) Σ (√n − n)/(n³ + 1).   2) Σ log(1 + 3^n)/n³.', ['1) Termini ≤ 0. Cambio segno: (n − √n)/(n³ + 1) ~ 1/n², converge.', '2) log(1 + 3^n) ~ n·log 3, quindi il termine è come (log 3)/n²: converge.'], 'Convergono tutte e due.'],
 ['err', 'Fare una catena con confronti in versi opposti: «a_n è più piccolo di b_n, b_n è più grande di 1/n, quindi…». Non segue niente su a_n. Il CA si può incatenare sempre; le disuguaglianze solo se vanno tutte dalla stessa parte.'],
 ['ricorda', ['Che cosa fare con i termini negativi.', 'Come si traduce il risultato al ritorno.', 'log(1 + n^n) riscritto.', 'I due passaggi e la scorciatoia.', 'Quando una catena è valida.']],
 ['prova', [['Σ log(1 − 1/n²), n ≥ 2?', 'Negativi, −log(…) ~ 1/n²: converge.'], ['Σ (1 − n)/(n² + 3)?', 'Come −1/n: diverge a −∞.'], ['Σ log(1 + e^n)/n²?', '~ 1/n: diverge.']]]
] },

'l45-1': { domanda: 'Se il segno cambia, posso toglierlo e studiare i moduli?', pezzi: [
 ['p', 'I criteri visti finora chiedono segno costante. Con segni misti la prima mossa è prendere i moduli: |a_n| ≥ 0, quindi tutti gli attrezzi tornano buoni. Se convergono i moduli, sei a posto.'],
 ['f', 'Σ |a_n| converge  ⟹  Σ a_n converge', [['si dice', 'Σ a_n converge assolutamente'], ['idea', 'nel caso peggiore, tutti i segni uguali, il totale è finito: con le compensazioni lo è a maggior ragione']]],
 ['fig', figInsiemi(), 'Il riquadro verde sta dentro quello giallo. Ma il giallo è più grande.'],
 ['tab', ['che cosa trovi', 'che cosa concludi su Σ a_n'], [['Σ |a_n| converge', 'converge'], ['Σ |a_n| = +∞', 'niente: può convergere oppure no'], ['a_n non tende a 0', 'non converge (la CN vale con qualunque segno)']]],
 ['p', 'La riga di mezzo è quella dove si sbaglia. Σ (−1)^n/n ha i moduli 1/n, che divergono, eppure converge: lo dirà Leibniz.'],
 ['int', 'A lezione il criterio è enunciato. La dimostrazione è breve: 0 ≤ a_n + |a_n| ≤ 2|a_n|, perché a_n + |a_n| vale 2|a_n| oppure 0. Quindi Σ (a_n + |a_n|) converge per confronto. Togliendo Σ |a_n|, che converge, resta Σ a_n.'],
 ['p', 'Attento alla scrittura: Σ a_n < +∞ ha senso solo con i termini positivi. Con segni misti scrivi «converge», perché potrebbe anche essere indeterminata.'],
 ['es', 'segni qualunque (costruito)', '1) Σ (sen n)/n².   2) Σ (−1)^n (2n + 1)/n³.   3) Σ (−1)^n (2n + 1)/(n + 3).', ['1) |sen n|/n² ≤ 1/n²: converge assolutamente. I segni di sen n non sono alterni, ma qui non importa.', '2) I moduli sono come 2/n²: converge assolutamente.', '3) I moduli tendono a 2: la CN non è verificata. Non converge.'], 'Prima la CN, poi i moduli. Solo se falliscono tutti e due si passa ad altro.'],
 ['idea', 'Se in un termine c’è un pezzo limitato (sen n, cos n, (−1)^n, arctg n) moltiplicato per qualcosa la cui serie converge assolutamente, il prodotto converge assolutamente.'],
 ['err', 'Scrivere «Σ |a_n| diverge, quindi Σ a_n diverge». Al massimo puoi scrivere «non converge assolutamente», e continuare.'],
 ['ricorda', ['L’enunciato e il suo verso.', 'La dimostrazione con a_n + |a_n|.', 'L’esempio che converge ma non assolutamente.', 'Che la CN vale sempre.', 'L’ordine: CN, moduli, altro.']],
 ['prova', [['Σ (cos n)/2^n?', 'Assolutamente: ≤ 1/2^n.'], ['Σ (−1)^n/√n: assolutamente?', 'No: Σ 1/√n diverge.'], ['a_n ≥ 0: che differenza c’è?', 'Nessuna: |a_n| = a_n.']]]
] },

'l45-2': { domanda: 'Perché 1 − 1/2 + 1/3 − 1/4 + … converge?', pezzi: [
 ['p', 'Fai un passo avanti, poi uno indietro più corto, poi uno avanti ancora più corto. Resti intrappolato in uno spazio che si stringe. Se i passi vanno a 0, lo spazio si riduce a un punto. È il criterio di Leibniz.'],
 ['f', 'a_n ≥ 0,  a_n decrescente,  a_n → 0  ⟹  Σ (−1)^n a_n converge', [['a_n', 'è il termine senza il segno'], ['decrescente', 'anche debolmente, e basta da un certo n in poi']]],
 ['fig', figLeib(), 'I totali pari scendono, i dispari salgono, e la distanza fra loro è a_n. Qui a_n = 1/(n + 1).'],
 ['passi', 'Dimostrazione', [['S_{2n+2} = S_{2n} − (a_{2n+1} − a_{2n+2}) ≤ S_{2n}', 'tolgo qualcosa di non negativo: i pari scendono'], ['S_{2n+3} = S_{2n+1} + (a_{2n+2} − a_{2n+3}) ≥ S_{2n+1}', 'i dispari salgono'], ['S_{2n+1} = S_{2n} − a_{2n+1} ≤ S_{2n}', 'ogni dispari sta sotto il pari prima di lui'], ['S₁ ≤ S_{2n+1} ≤ S_{2n} ≤ S₀', 'quindi tutte e due sono limitate'], ['S_{2n} → L₁, S_{2n+1} → L₂', 'monotone e limitate: limiti finiti'], ['L₁ − L₂ = limite di a_{2n+1} = 0', 'stesso limite: allora S_n → L₁']]],
 ['p', 'L’ultimo passo usa un lemma: se i termini pari e i termini dispari di una successione vanno allo stesso limite, ci va tutta la successione. Funziona perché insieme <b>la coprono tutta</b>. Con gli indici 4n e 4n + 1 non basterebbe.'],
 ['slide', 'Nella lezione 45, p. 4, alla fine della dimostrazione si legge S_{2n+1} ≤ S₀ = 0. Deve essere S₀ = <b>a₀</b>: se fosse 0, tutti i totali dispari sarebbero negativi o nulli, e nel disegno qui sopra sono positivi. La dimostrazione resta giusta, perché serve solo un tetto.'],
 ['int', 'In regalo hai una stima dell’errore: la somma sta fra due totali consecutivi, quindi |S − S_n| ≤ a_{n+1}. Il totale sbaglia al più quanto il primo termine che hai trascurato.'],
 ['es', 'quanto fermarsi (costruito)', 'Σ_{n≥0} (−1)^n/(n + 1): fra quali valori sta la somma dopo S₃ e S₄? Quanti termini per sbagliare al più 0,01?', ['S₃ = 1 − 1/2 + 1/3 − 1/4 = 0,5833; S₄ = S₃ + 1/5 = 0,7833.', 'Serve a_{n+1} = 1/(n + 2) ≤ 1/100, cioè n ≥ 98.'], 'La somma sta fra 0,5833 e 0,7833 (è log 2, circa 0,6931). Servono 99 termini: converge, ma con calma.'],
 ['p', 'Con lo stesso criterio Σ (−1)^n/n^a converge per ogni a > 0. Assolutamente, invece, solo per a > 1.'],
 ['err', 'Dire «Leibniz non si applica, quindi non converge». Se manca una ipotesi il criterio tace. L’unica eccezione è a_n che non tende a 0: lì decide la CN, non Leibniz.'],
 ['ricorda', ['Le tre ipotesi.', 'Chi scende e chi sale.', 'Dove serve a_n → 0.', 'Il lemma su pari e dispari.', 'La stima dell’errore.']],
 ['prova', [['Σ (−1)^n/log n, n ≥ 2?', 'Converge per Leibniz.'], ['Σ (−1)^n·n/(n + 1)?', 'Non converge: salta la CN.'], ['a_n = (2 + (−1)^n)/n: che ipotesi manca?', 'La monotonia.']]]
] },

'l45-3': { domanda: 'Come dimostro che a_n è decrescente?', pezzi: [
 ['p', 'Positività e limite 0 si vedono quasi sempre in una riga. Il lavoro vero di Leibniz è la <b>monotonia</b>. E «tende a 0» non basta: una successione può andare a 0 oscillando.'],
 ['tab', ['Σ (−1)^n a_n, esempi di lezione', 'che cosa si usa'], [['a_n = n/(n + 1)', 'tende a 1: salta la CN, non converge'], ['a_n = n/(n³ + 1)', 'moduli come 1/n²: converge assolutamente'], ['a_n = n/(n² + 1)', 'moduli come 1/n: resta solo Leibniz']]],
 ['p', 'Il terzo è il caso interessante. n cresce sopra, n² + 1 cresce sotto: a occhio non si decide.'],
 ['passi', 'Con la definizione', [['(n + 1)/((n + 1)² + 1) ≤ n/(n² + 1)', 'è quello che voglio'], ['(n + 1)(n² + 1) ≤ n(n² + 2n + 2)', 'moltiplico in croce: i denominatori sono positivi'], ['n³ + n² + n + 1 ≤ n³ + 2n² + 2n', 'sviluppo'], ['1 ≤ n² + n', 'vera per ogni n ≥ 1: decrescente. Ogni passaggio è un «se e solo se»']]],
 ['h', 'Quattro strade'],
 ['ul', ['<b>A vista</b>: 1/(qualcosa che cresce) decresce. 1/√n, 1/(n + log n).', '<b>Composta</b>: una funzione crescente di una successione che decresce, decresce. sen(1/n), log(1 + 1/n).', '<b>Definizione</b>: a_{n+1} ≤ a_n, e semplifichi.', '<b>Derivata</b>: se f(x) decresce per x ≥ x₀, allora f(n) decresce da lì in poi. A lezione è citata ma arriva con il blocco 8.']],
 ['fig', figMono(), 'n/(n² + 9): prima sale, poi scende. Per la convergenza va bene lo stesso.'],
 ['p', 'Per n/(n² + 9) il conto porta a n² + n ≥ 9, vera da n = 3 in poi. I primi termini non contano, quindi Leibniz si applica «da un certo n in poi».'],
 ['es', 'con una radice (costruito)', 'Da quale n in poi √n/(n + 4) è decrescente?', ['√(n + 1)/(n + 5) ≤ √n/(n + 4): tutto positivo, moltiplico in croce ed elevo al quadrato.', '(n + 1)(n + 4)² ≤ n(n + 5)².', 'n³ + 9n² + 24n + 16 ≤ n³ + 10n² + 25n, cioè n² + n ≥ 16.'], 'Da n = 4 (4² + 4 = 20). Per n = 3 fa 12: non ancora. Quindi Σ (−1)^n √n/(n + 4) converge per Leibniz.'],
 ['idea', 'Se il conto diventa brutto non insistere. Nella lezione 46 c’è un trucco per evitarlo del tutto: togliere una serie modello.'],
 ['err', 'Scrivere «è decrescente perché tende a 0». a_n = (2 + (−1)^n)/n tende a 0, ma vale 3/n sui pari e 1/n sui dispari: salta su e giù. E la serie Σ (−1)^n a_n diverge.'],
 ['ricorda', ['I tre esempi di lezione.', 'Il conto per n/(n² + 1).', 'Le quattro strade.', 'Perché basta «da un certo n in poi».', 'Il controesempio che oscilla.']],
 ['prova', [['1/(n + √n) decresce?', 'Sì, a vista: il denominatore cresce.'], ['e^{1/n} − 1 decresce?', 'Sì: esponenziale crescente di 1/n.'], ['Con 100 termini iniziali disordinati?', 'Leibniz vale lo stesso, da lì in poi.']]]
] },

'l46-1': { domanda: 'Quando conviene spezzare una serie in due?', pezzi: [
 ['p', 'Quando nel termine c’è un pezzo regolare e uno disturbato, come n + cos n. Insieme danno fastidio, da soli si trattano bene. La regola è quella della lezione 41: è lecito se <b>almeno una</b> delle due converge.'],
 ['passi', 'Σ (n + cos n)/(n³ + 1)', [['n/(n³ + 1) ≤ 1/n²', 'converge per confronto'], ['|cos n|/(n³ + 1) ≤ 1/n³', 'converge assolutamente'], ['convergono tutte e due', 'la serie di partenza converge']]],
 ['p', 'Qui i termini sono positivi, perché n ≥ 1 ≥ −cos n: andava bene anche il CA diretto con 1/n². Spezzare diventa necessario quando arriva il (−1)^n.'],
 ['fig', figSpezza(), 'Il cos n rovinerebbe la monotonia. Separandolo, il problema sparisce.'],
 ['passi', 'Σ (−1)^n (n + cos n)/(n² + 1)', [['Leibniz diretto?', 'dovrei dimostrare che (n + cos n)/(n² + 1) decresce: un incubo'], ['Σ (−1)^n n/(n² + 1)', 'converge per Leibniz, già fatto'], ['Σ (−1)^n (cos n)/(n² + 1)', 'moduli ≤ 1/n²: converge assolutamente'], ['somma di due che convergono', 'converge']]],
 ['slide', 'Nella lezione 46, p. 1, il secondo pezzo è scritto Σ (cos n)/(n² + 1), senza (−1)^n. Il segno moltiplica tutta la parentesi, quindi va tenuto. La conclusione non cambia, perché la convergenza assoluta non guarda i segni.'],
 ['p', 'E la convergenza assoluta di tutta la serie? I moduli sono come 1/n: diverge. Quindi converge, ma non assolutamente. In generale: «non assoluta» più «assoluta» dà «non assoluta».'],
 ['h', 'Quando i pezzi non convergono tutti'],
 ['tab', ['primo pezzo', 'secondo pezzo', 'somma'], [['converge', 'converge', 'converge'], ['converge', 'diverge a +∞', 'diverge a +∞'], ['converge', 'indeterminata', 'indeterminata'], ['diverge a +∞', 'diverge a −∞', 'non si sa: spezzare non serve']]],
 ['es', 'un pezzo che rovina tutto (costruito)', 'Σ_{n≥1} ((−1)^n·√n + 1)/(n + 1).', ['Primo pezzo: (−1)^n √n/(n + 1). √n/(n + 1) decresce (il conto porta a 1 ≤ n² + n) e tende a 0: converge per Leibniz.', 'Secondo pezzo: Σ 1/(n + 1) diverge a +∞.', 'Converge più diverge a +∞.'], 'Diverge a +∞. Eppure i segni cambiano e il termine va a 0: a occhio sembrava da Leibniz.'],
 ['err', 'Perdere il (−1)^n nel secondo pezzo. Qui non fa danni, ma in un esercizio dove il secondo pezzo è 1/n sì: Σ (−1)^n/n converge, Σ 1/n no.'],
 ['ricorda', ['Quando spezzare è lecito.', 'I due esempi di lezione.', 'Perché Leibniz diretto era una cattiva idea.', 'La tabella delle somme.', 'Dove va il (−1)^n.']],
 ['prova', [['Σ (−1)^n (n² + sen n)/n³?', 'Leibniz più assoluta: converge.'], ['È anche assoluta?', 'No: i moduli sono come 1/n.'], ['Σ (1/n − 1/n²)?', 'Diverge a +∞: diverge meno converge.']]]
] },

'l46-2': { domanda: 'Posso evitare di dimostrare la monotonia?', pezzi: [
 ['p', 'Sì, ed è il trucco più utile della lezione. Se a_n somiglia a qualcosa di ovviamente decrescente, come 1/(5n), scrivi a_n come <b>modello più differenza</b>. Al modello applichi Leibniz senza conti; la differenza è così piccola che converge assolutamente.'],
 ['fig', figModello(), 'La parte difficile, la monotonia, resta solo sul pezzo dove è ovvia.'],
 ['passi', 'Σ (−1)^n n⁴/(5n⁵ + 2n + 2)', [['per n grande a_n è come 1/(5n)', 'è il modello: tieni anche il 5'], ['a_n − 1/(5n) = (5n⁵ − 5n⁵ − 2n − 2)/(5n(5n⁵ + 2n + 2))', 'denominatore comune: i termini più grandi si cancellano'], ['in modulo (2n + 2)/(5n(5n⁵ + 2n + 2))', 'grado 1 sopra, grado 6 sotto'], ['~ 1/n⁵', 'converge assolutamente'], ['Σ (−1)^n/(5n)', 'converge per Leibniz, a vista'], ['somma di due che convergono', 'converge']]],
 ['p', 'A lezione si parte da n⁴ + 3n + 7 al numeratore. Il pezzo 3n + 7 si stacca subito: i suoi moduli sono come 1/n⁴, converge assolutamente. Resta quello qui sopra.'],
 ['h', 'La costante conta'],
 ['p', 'Il modello deve avere <b>lo stesso coefficiente</b>. Se togli 1/n al posto di 1/(5n), i termini più grandi non si cancellano: resta qualcosa come −4/(5n), e in modulo la serie diverge. Il trucco non funziona più.'],
 ['f', 'modello b_n = la parte principale di a_n, con il suo coefficiente', [['controllo', 'a_n/b_n → 1, non un altro numero']]],
 ['es', 'in tre righe (costruito)', 'Σ (−1)^n (n + 3)/(2n² − 1).', ['Modello: 1/(2n).', '(n + 3)/(2n² − 1) − 1/(2n) = (2n² + 6n − 2n² + 1)/(2n(2n² − 1)) = (6n + 1)/(2n(2n² − 1)), come 3/(2n²).', 'Modello con Leibniz, differenza assoluta.'], 'Converge. Non assolutamente, perché i moduli sono come 1/(2n).'],
 ['int', 'Lo stesso trucco scopre anche le serie che <b>non</b> convergono. In Σ_{n≥2} (−1)^n/(√n + (−1)^n) il modello è (−1)^n/√n, che converge. La differenza però viene −1/(√n(√n + (−1)^n)), come −1/n: diverge a −∞, e con lei tutta la serie. Il termine va a 0, i segni sono alterni, ma manca la monotonia.'],
 ['err', 'Dire «a_n ~ 1/(5n), e Σ (−1)^n/(5n) converge, quindi per il CA converge anche la mia». Il CA non vale con i segni alterni: l’esempio appena visto è proprio il controesempio. Devi scrivere la differenza e dimostrare che converge.'],
 ['ricorda', ['Le due parti in cui si divide a_n.', 'Il conto con 5n⁵.', 'Perché serve il coefficiente giusto.', 'Che cosa si dimostra su ciascun pezzo.', 'Perché il CA non basta.']],
 ['prova', [['Modello per n²/(3n³ + 1)?', '1/(3n).'], ['Modello per (√n + 1)/(n + 2)?', '1/√n; la differenza è come 1/n: quindi non è assoluta, e va studiata ancora con Leibniz.'], ['Modello per n/(n³ + 1)?', 'Non serve: converge assolutamente.']]]
] },

'l46-3': { domanda: 'Come si risolve un esercizio con un parametro?', pezzi: [
 ['p', 'Un parametro è tanti esercizi in uno. Il lavoro è trovare le <b>soglie</b> dove cambia il comportamento, dividere in casi e dimostrare <b>ogni</b> caso, anche quelli in cui non converge.'],
 ['p', 'L’esempio di lezione: per quali a ≥ 0 converge Σ (−1)^n n^a/(n⁷ + 5)? E per quali converge assolutamente?'],
 ['passi', '1 · La CN taglia via un pezzo', [['n^a/(n⁷ + 5) tende a +∞ se a > 7', ''], ['a 1 se a = 7, a 0 se a < 7', 'raccogliendo n⁷'], ['a ≥ 7: non converge', 'il termine non va a 0']]],
 ['passi', '2 · Convergenza assoluta', [['per 0 ≤ a < 7 i moduli sono ~ 1/n^{7−a}', 'CA: il quoziente tende a 1'], ['converge se e solo se 7 − a > 1', 'armonica generalizzata'], ['cioè a < 6', 'assoluta per 0 ≤ a < 6; per 6 ≤ a < 7 no']]],
 ['passi', '3 · Il tratto rimasto, 6 ≤ a < 7', [['modello (−1)^n/n^{7−a}', '7 − a > 0: Leibniz, a vista'], ['n^a/(n⁷ + 5) − 1/n^{7−a} = −5/(n^{7−a}(n⁷ + 5))', 'i termini in n⁷ si cancellano'], ['in modulo ~ 1/n^{14−a}', 'a meno della costante 5'], ['14 − a > 7 > 1', 'assoluta: quindi la serie converge']]],
 ['fig', figPar(), 'La risposta completa è questo disegno, con gli estremi al posto giusto.'],
 ['h', 'La scorciatoia che non vale'],
 ['p', 'La prof insiste su questo punto. Scrivere n^a/(n⁷ + 5) ≤ 1/n^{7−a} è vero, e per a < 6 dimostra la convergenza assoluta. Ma per a ≥ 6 la serie più grande diverge, e stare sotto a qualcosa che diverge <b>non dice niente</b>. «Con il mio metodo non ci riesco» non vuol dire «non converge». Il CA invece è un «se e solo se»: chiude i due casi insieme.'],
 ['es', 'le soglie con il seno (costruito)', 'Σ_{n≥1} (−1)^n sen(1/n^a), con a > 0.', ['CN: 1/n^a → 0, quindi il termine va a 0 per ogni a > 0.', 'Moduli: sen(1/n^a) ~ 1/n^a, convergono se e solo se a > 1.', '0 < a ≤ 1: 1/n^a decresce e sta in ]0, 1], dove il seno cresce. Quindi sen(1/n^a) decresce e tende a 0: Leibniz.'], 'Assolutamente per a > 1; solo semplicemente per 0 < a ≤ 1.'],
 ['idea', 'Fai la bozza sull’asse prima di scrivere: metti le soglie, colora i tratti, controlla che non resti niente di bianco e che ogni estremo abbia un colore.'],
 ['err', 'Lasciare fuori gli estremi. a = 6 e a = 7 sono casi come gli altri: in a = 6 la serie converge (non assolutamente), in a = 7 no.'],
 ['ricorda', ['L’ordine: CN, assoluta, resto.', 'Le tre conclusioni dell’esempio.', 'Perché il modello è 1/n^{7−a}.', 'La scorciatoia sbagliata e perché.', 'Il controllo finale sull’asse.']],
 ['prova', [['Σ n^a/(n⁷ + 5), senza segno?', 'Converge se e solo se a < 6.'], ['Σ (−1)^n/n^a, a reale?', 'Assoluta a > 1, semplice 0 < a ≤ 1, no per a ≤ 0.'], ['Se il denominatore fosse n³ + 5?', 'Soglie 2 e 3.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
