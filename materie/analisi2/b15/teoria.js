/* Teoria del Blocco 15 (Analisi 1, 2° semestre) · lezioni 86-87 e 91-94 della prof.ssa Ghisi, anno 2025/26: tipi, Cauchy, variabili separabili, lineari del primo ordine. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function scat(x, y, w, t, c, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h || 32) + '" rx="8" fill="' + c + '" fill-opacity="0.14" stroke="' + c + '"/>' + s(x + w / 2, y + (h || 32) / 2 + 5, t, { a: 'middle', b: 1, g: 13.5 }); }
function figTipi() { var h = '', R = [['u′ = f(t)·g(u)', 'separo e integro', C.p], ['u′ = a(t)·u + b(t)', 'formula', C.s], ['coeff. costanti', 'polinomio', C.ok], ['altro', 'cambio variabile', C.d]]; R.forEach(function (r, i) { var y = 6 + i * 42; h += scat(6, y, 150, r[0], r[2]) + T.freccia(160, y + 16, 184, y + 16, r[2]) + scat(188, y, 138, r[1], r[2]); }); return T.svg(332, 172, 'Quattro tipi di equazione, ciascuno con il suo metodo.', h); }
function figFam() { var cc = [-1, -0.4, 0.4, 1, 2], K = cc.map(function (c) { return { f: function (t) { return c * M.exp(t); }, da: -2, a: 1.6, c: C.mu, w: 1.5 }; }); K.push({ f: function (t) { return M.exp(t); }, da: -2, a: 1.25, c: C.p, w: 3 }); return G({ h: 215, nx: 't', alt: 'Le curve A per e alla t riempiono il piano senza toccarsi; fissato un punto ne resta una sola.', x: [-2.2, 1.9], y: [-2.4, 3.6], curve: K, punti: [[0, 1, C.s]], testi: [[-2.05, 2.9, 'da (0, 1) ne', { c: C.p, b: 1 }], [-2.05, 2.45, 'passa una sola', { c: C.p, b: 1 }]] }); }
function figPeano() { var K = [0, 0.8, 1.6].map(function (a, i) { return { f: function (t) { return M.pow(t - a, 3); }, da: a, a: a + 1.3, c: [C.p, C.s, C.ok][i] }; }); return G({ h: 205, nx: 't', alt: 'Tutte le soluzioni stanno a zero per un po’ e poi si staccano come un cubo, in un istante qualunque.', x: [-1.3, 3.3], y: [-0.55, 2.5], tx: [[0.8, 'a'], [1.6, 'b']], curve: K, seg: [[-1.1, 0, 1.6, 0, C.d, 0, 4]], testi: [[-1.15, 1.7, 'parti', { b: 1, c: C.p }], [-1.15, 1.42, 'a piacere', { b: 1, c: C.p }], [-1.15, 0.2, 'u ≡ 0', { b: 1, c: C.d }]] }); }
function figSep() { var K = [2, 8, 15].map(function (c) { return { f: function (t) { return M.sqrt(t * t + c); }, da: -3.6, a: 3.6, c: c === 15 ? C.p : C.mu, w: c === 15 ? 3 : 1.5 }; }); return G({ h: 200, nx: 't', alt: 'Le soluzioni di u primo uguale t su u con u positiva: archi di iperbole. Quello per (1, 4) è evidenziato.', x: [-4, 4.2], y: [-0.7, 6.4], tx: [[1, '1']], seg: [[1, 0, 1, 4, C.s, 1]], curve: K, punti: [[1, 4, C.s]], testi: [[-3, 5.7, 'u² = t² + 15', { c: C.p, b: 1 }], [1.05, 4.9, '(1, 4)', { c: C.s, b: 1 }]] }); }
function figVita() { return G({ h: 215, nx: 't', alt: 'Due soluzioni che partono da 1 e muoiono in t = 1: una va all’infinito, l’altra arriva a zero con tangente verticale.', x: [-1.4, 2.3], y: [-0.5, 4.2], tx: [[1, '1']], seg: [[1, 0, 1, 4.1, C.mu, 1]], curve: [{ f: function (t) { return 1 / (1 - t); }, da: -1.2, a: 0.76, c: C.d }, { f: function (t) { return M.sqrt(M.max(0, 1 - t)); }, da: -1.2, a: 1, c: C.s }], punti: [[0, 1, C.p], [1, 0, C.s, 1]], testi: [[-1.25, 3.2, 'blow-up:', { c: C.d, b: 1 }], [-1.25, 2.8, 'sale a +∞', { c: C.d, b: 1 }], [1.12, 1.1, 'break-down,', { c: C.s, b: 1 }], [1.12, 0.72, 'verticale', { c: C.s, b: 1 }]] }); }
function figLin() { var K = [-1.5, 0.7, 1.4, 2.1].map(function (c) { return { f: function (t) { return c * M.exp(-t * t) + (t * t - 1) / 2; }, da: -1.2, a: 2.6, c: C.mu, w: 1.5 }; }); K.push({ f: function (t) { return (t * t - 1) / 2; }, da: -1.2, a: 2.6, c: C.p, w: 3 }); return G({ h: 215, nx: 't', alt: 'Le soluzioni di u primo più 2t u uguale t al cubo si schiacciano tutte sulla parabola, che è la soluzione particolare.', x: [-1.4, 3], y: [-2.3, 3.3], tx: [[1, '1']], curve: K, testi: [[0.45, 2.2, 'la particolare', { c: C.p, b: 1 }], [0.45, 2.65, 'grigie: le altre', { c: C.mu }]] }); }
function figEq() { var K = [-0.5, -0.12, 0.12, 0.5].map(function (c) { return { f: function (t) { return c * M.exp(2 * t) + 0.5; }, da: -1.4, a: 1.2, c: c > 0 ? C.ok : C.d, w: 2 }; }); return G({ h: 200, nx: 't', alt: 'Le soluzioni di u primo uguale 2u meno 1 si allontanano dalla soluzione costante un mezzo.', x: [-1.6, 1.6], y: [-1.7, 2.7], curve: K, seg: [[-1.4, 0.5, 1.2, 0.5, C.p, 0, 3]], testi: [[-1.5, 1.9, 'sopra 1/2: sale', { c: C.ok, b: 1 }], [-1.5, -1.1, 'sotto 1/2: scende', { c: C.d, b: 1 }], [1.24, 0.42, '1/2', { c: C.p, b: 1 }]] }); }

SITO.teoria('analisi2', 'b15', {
'l15a': { filo: 'Finora cercavi un numero. Adesso cerchi una <b>funzione</b>: sai come cambia, vuoi sapere com’è fatta. È la lingua in cui è scritta tutta la meccanica.' },
'l15b': { filo: 'Il tipo più naturale: tutto quello che riguarda u da una parte, tutto quello che riguarda t dall’altra. Poi si <b>integra</b>. La sorpresa è che la soluzione può morire presto.' },
'l15c': { filo: 'Quando u compare solo alla prima potenza c’è una <b>formula</b> che funziona sempre. Conviene però ricordare da dove viene, più che impararla.' },
'l15d': { filo: 'Con i coefficienti costanti l’equazione differenziale diventa un problema di <b>algebra</b>: trovare le radici di un polinomio. Molle, circuiti e oscillazioni stanno tutti qui.' },
'l15e': { filo: 'Se un’equazione non è di nessun tipo noto, si cerca un <b>cambio di variabile</b> che la riporti a uno noto. I sistemi si riportano a un’equazione sola.' },

'l15a-1': { domanda: 'Hai davanti un’equazione differenziale: qual è la prima cosa da fare?', pezzi: [
 ['p', '<b>Riconoscerla.</b> Il metodo dipende solo dal tipo, quindi cinque secondi di classificazione valgono più di dieci minuti di conti.'],
 ['p', 'Un’equazione differenziale lega t, la funzione u(t) e qualche sua derivata. Qui u′ è la u con il puntino delle lezioni. Risolverla vuol dire trovare <b>tutte le funzioni</b> che la rendono vera.'],
 ['tab', ['parola', 'vuol dire', 'esempio'], [['ordine', 'la derivata più alta', 'u″ + t·u′ = 0: ordine 2'], ['forma normale', 'quella derivata è isolata', 'u′ = −u − t²'], ['autonoma', 't non si vede', 'u″ + u = 0'], ['lineare', 'u e derivate alla prima potenza', 'u′ + (sen t)·u = t²'], ['omogenea', 'lineare, senza termine noto', 'u′ + (sen t)·u = 0']]],
 ['fig', figTipi(), 'Tipo a sinistra, strada a destra.'],
 ['p', 'La <b>forma normale</b> non è sempre possibile: (u′)² + t·u = 1 darebbe due valori di u′. E t·u″ + u = 1 si può isolare solo dove t ≠ 0.'],
 ['es', 'separabili o no? (da lezione)', 'u′ = t²·u⁴, u′ = t + u, u′ = arctg(t·u).', ['La prima è un prodotto f(t)·g(u): sì.', 'La seconda è una somma: no, però è lineare.', 'La terza mescola t e u dentro l’arcotangente: no.'], 'Solo la prima. Tutte le autonome del primo ordine lo sono, con f = 1.'],
 ['es', 'verificare una soluzione (da lezione)', 'u = sen t risolve u″ + u = 0?', ['u″ = −sen t.', '−sen t + sen t = 0, per ogni t.'], 'Sì. Per verificare basta derivare e sostituire.'],
 ['idea', 'Se l’equazione è autonoma, spostare la soluzione nel tempo dà un’altra soluzione: la legge è la stessa oggi e domani. Da e^{t} ottieni e^{t+200}.'],
 ['err', 'Chiamare non lineare u′ + e^{t³}·u = 0. I coefficienti in t possono essere brutti quanto vuoi: conta solo come compare <b>u</b>.'],
 ['ricorda', ['Le cinque parole.', 'I quattro tipi con il metodo.', 'Come si verifica una soluzione.', 'Autonoma = si trasla.', 'Somma ≠ prodotto.']],
 ['prova', [['4u‴ + u′ + 4 = 0 è omogenea?', 'No: il 4 è un termine noto.'], ['u″ + u² = 3 è lineare?', 'No, per u².'], ['Ordine di u′·u″ = t?', '2, e non è lineare.']]]
] },

'l15a-2': { domanda: 'Quante informazioni servono per avere una sola soluzione?', pezzi: [
 ['p', 'Tante quante l’ordine. Pensa a un’auto: se sai l’accelerazione, per sapere dov’è ti servono <b>posizione e velocità</b> all’inizio. Ordine 2, due dati.'],
 ['f', 'u^{(k)} = G(t, u, u′, …, u^{(k−1)}),   con u(t₀), u′(t₀), …, u^{(k−1)}(t₀) assegnati', [['si chiama', 'problema di Cauchy'], ['importante', 'forma normale, e tutti i dati nello stesso t₀']]],
 ['fig', figFam(), 'u′ = u: infinite soluzioni A·e^{t}, una per ogni punto.'],
 ['p', 'Il teorema (la prof lo chiama <b>molto misterioso</b>, perché la dimostrazione è di un altro corso): se G è continua, la soluzione <b>esiste</b>. Se G è un po’ più regolare, per esempio C¹, è anche <b>unica</b>. In tutti e due i casi, vicino a t₀.'],
 ['es', 'due dati, una soluzione (da lezione)', 'u″ + u = 0, u(0) = 0, u′(0) = 1.', ['Soluzione generale: A·sen t + B·cos t.', 'u(0) = B = 0.', 'u′(0) = A = 1.'], 'u = sen t.'],
 ['es', 'due dati, nessuna soluzione (da lezione)', 'u″ + u = 0, u(0) = 0, u′(π/2) = 1.', ['u(0) = 0 dà B = 0.', 'u′(π/2) = A·cos(π/2) − B·sen(π/2) = −B.', 'Servirebbe −B = 1: impossibile.'], 'Nessuna. Non era un problema di Cauchy: gli istanti sono due.'],
 ['tab', ['condizioni', 'di solito'], [['k, nello stesso istante', 'una soluzione'], ['troppe', 'nessuna'], ['troppo poche', 'infinite'], ['in istanti diversi', 'non si sa: va controllato']]],
 ['err', 'Usare il teorema quando i dati sono in <b>due istanti diversi</b>. Lì il numero di condizioni è giusto ma il teorema non dice niente.'],
 ['ricorda', ['Ordine = numero di dati.', 'La definizione di Cauchy.', 'Continua → esiste.', 'Più regolare → unica.', 'L’esempio senza soluzioni.']],
 ['prova', [['u″ = 3t² + 4, u(0) = 2: che manca?', 'u′(0).'], ['Quanti parametri ha la soluzione generale di ordine 3?', 'Di solito 3.'], ['u′ = u, u(0) = 0?', 'u ≡ 0, unica.']]]
] },

'l15a-3': { domanda: 'Può succedere che dallo stesso punto partano infinite soluzioni?', pezzi: [
 ['p', 'Sì, se la funzione a destra è continua ma con uno <b>spigolo troppo ripido</b>. L’esempio classico è di Peano.'],
 ['f', 'u′ = 3|u|^{2/3},   u(0) = 0', [['g(u) = 3|u|^{2/3}', 'continua, ma in u = 0 non è derivabile']]],
 ['fig', figPeano(), 'Il pennello di Peano: puoi restare a 0 quanto vuoi, poi staccarti.'],
 ['passi', 'Le soluzioni', [['u ≡ 0', '0 = 3·0, e u(0) = 0'], ['u = t³', 'u′ = 3t² = 3|t³|^{2/3}'], ['0 fino ad a, poi (t − a)³', 'nel punto di raccordo valore e derivata sono 0 da tutte e due le parti']]],
 ['p', 'Fisicamente è strano: un oggetto fermo che <b>decide da solo</b> quando partire. Per questo si chiede un po’ di regolarità in più.'],
 ['h', 'Futuro, passato, globale'],
 ['ul', ['<b>Nel futuro</b>: per t > t₀. <b>Nel passato</b>: per t < t₀.', '<b>Locale</b>: la soluzione c’è solo per un po’, attorno a t₀.', '<b>Globale</b>: c’è per ogni t.']],
 ['p', 'Il teorema di Cauchy promette solo una soluzione <b>locale</b>. Quanto duri lo scopri risolvendo, o con lo studio qualitativo.'],
 ['es', 'una che non è globale (costruito)', 'u′ = u², u(0) = 1.', ['u = 1/(1 − t): infatti u′ = 1/(1 − t)² = u².', 'In t = 1 esplode.'], 'Vive in ]−∞, 1[: globale nel passato, non nel futuro.'],
 ['err', 'Dire «g è continua, quindi la soluzione è unica». La continuità dà l’<b>esistenza</b>. L’unicità si paga con più regolarità.'],
 ['ricorda', ['L’equazione di Peano.', 'Perché sono infinite.', 'Che cosa non funziona in 0.', 'Futuro e passato.', 'Locale e globale.']],
 ['prova', [['Con u(0) = 1 l’equazione di Peano è a posto?', 'Sì, vicino a t = 0: lontano da u = 0 è regolare.'], ['Quanto vale lì u?', '(t + 1)³, finché u > 0.'], ['e^{t} è globale?', 'Sì.']]]
] },

'l15b-1': { domanda: 'Come risolvi u′ = f(t)·g(u) senza sbagliare?', pezzi: [
 ['p', 'Metti tutte le u da una parte e tutte le t dall’altra, poi integri. Trattare du/dt come una frazione è un <b>abuso</b>, ma funziona: sotto c’è la derivata della funzione composta.'],
 ['p', '<b>Prima di tutto</b> controlla se g(u₀) = 0. In quel caso la soluzione è la costante u ≡ u₀, e hai finito.'],
 ['passi', 'I sei passi della prof, su u′ = t/u con u(1) = 4', [['u du = t dt', '1. separo'], ['u²/2 = t²/2 + c', '2. integro'], ['u = +√(t² + 2c)', '3. ricavo: segno + perché u(1) > 0'], ['4 = √(1 + 2c) → 2c = 15', '4. condizione iniziale'], ['u′ = t/√(t² + 15) = t/u', '5. verifica'], ['t² + 15 > 0 sempre', '6. studio: è globale']]],
 ['fig', figSep(), 'Tutte le soluzioni positive; il dato ne sceglie una.'],
 ['es', 'con un quadrato (da lezione)', 'u′ = t·u², u(0) = 4.', ['du/u² = t dt: −1/u = t²/2 + c.', 'Da u(0) = 4: c = −1/4.', 'u = 1/(1/4 − t²/2).'], 'u = 4/(1 − 2t²).'],
 ['es', 'la divisione vietata (da lezione)', 'u′ = t·u², u(0) = 0.', ['Con la formula: 0 = −1/c. Impossibile.', 'Hai diviso per u² che all’inizio vale 0.', 'g(0) = 0: soluzione costante.'], 'u ≡ 0.'],
 ['p', 'La costante c conviene metterla <b>una volta sola</b>, appena integri. Se la metti dopo aver ricavato u, sbagli: √(t²) + c non è √(t² + c).'],
 ['err', 'Saltare il controllo g(u₀) = 0. È un punto regalato, e chi lo salta di solito conclude che «la soluzione non esiste».'],
 ['ricorda', ['Il controllo iniziale.', 'I sei passi.', 'Il segno della radice.', 'Quando si mette c.', 'La verifica.']],
 ['prova', [['u′ = −2t·u, u(0) = 1?', 'u = e^{−t²}.'], ['u′ = cos t·(u − 1), u(0) = 1?', 'u ≡ 1.'], ['u′ = e^{−u}, u(0) = 0?', 'u = log(1 + t), per t > −1.']]]
] },

'l15b-2': { domanda: 'Perché una soluzione può finire in un tempo finito?', pezzi: [
 ['p', 'Perché cresce così in fretta da arrivare all’infinito <b>prima</b> che il tempo finisca. Oppure perché arriva in un punto dove l’equazione non ha più senso.'],
 ['p', 'L’<b>intervallo massimale</b> è il più grande intervallo che contiene t₀ su cui la soluzione vive. I suoi estremi sono i tempi di vita: nel futuro (life span) e nel passato.'],
 ['tab', ['come finisce', 'che cosa succede', 'esempio'], [['blow-up', 'u → ±∞', 'u′ = u²'], ['break-down', 'u resta finita, ma u′ → ∞ o g smette di essere definita', 'u′ = 1/u']]],
 ['fig', figVita(), 'Due modi di finire in t = 1: u′ = u² e u′ = −1/(2u), con u(0) = 1.'],
 ['es', 'blow-up da due parti (da lezione)', 'u = 4/(1 − 2t²), dato in t = 0.', ['Il denominatore si annulla in ±1/√2.', 'Prendo il pezzo che contiene 0.'], ']−1/√2, 1/√2[. Fuori da lì la formula ha senso, ma non è più la tua soluzione.'],
 ['es', 'break-down (da lezione)', 'u′ = 1/u, u(0) = 4.', ['u²/2 = t + 8, quindi u = √(2t + 16).', 'In t = −8 u arriva a 0, e 1/u non esiste più.'], ']−8, +∞[: globale nel futuro, break-down nel passato.'],
 ['es', 'al variare del dato (da lezione)', 'u′ = u², u(0) = α.', ['α = 0: u ≡ 0, globale.', 'α ≠ 0: u = α/(1 − αt), che esplode in t = 1/α.', 'α > 0: esplode nel futuro. α < 0: nel passato.'], 'Globale nel futuro ⇔ α ≤ 0.'],
 ['es', 'periodica o no (da lezione)', 'u′ = u²·sen t, u(0) = α.', ['1/u = cos t + c, con c = 1/α − 1.', 'Problema se cos t = 1 − 1/α ha soluzione.', 'Non ce l’ha se 1/α < 0 oppure 1/α > 2.'], 'Globale ⇔ α < 1/2, compreso α = 0. Altrimenti esplode in t = arccos(1 − 1/α).'],
 ['slide', 'Lezione 91, p. 7: l’intervallo è scritto [−8, +∞[. L’estremo va <b>escluso</b>: ]−8, +∞[. In t = −8 si ha u = 0, e l’equazione u′ = 1/u lì non vuol dire niente.'],
 ['err', 'Rispondere con il <b>dominio</b> della formula. L’intervallo massimale è un intervallo solo, quello che contiene t₀.'],
 ['ricorda', ['La definizione di intervallo massimale.', 'Blow-up.', 'Break-down.', 'u′ = u² al variare di α.', 'Dominio ≠ intervallo massimale.']],
 ['prova', [['u = 1/(t − 3), dato in t = 0: dove vive?', ']−∞, 3[.'], ['u = tg t, dato in t = 0?', ']−π/2, π/2[.'], ['u′ = −1/u, u(0) = 2: quando finisce?', 'In t = 2: u² = 4 − 2t.']]]
] },

'l15c-1': { domanda: 'C’è una formula per tutte le lineari del primo ordine?', pezzi: [
 ['p', 'Sì, e nasce da un’idea sola: moltiplicare per qualcosa che trasformi il primo membro nella <b>derivata di un prodotto</b>.'],
 ['passi', 'Il fattore integrante', [['u′ − a(t)·u = b(t)', 'porto a sinistra il pezzo con u'], ['e^{−A}·u′ − a·e^{−A}·u = e^{−A}·b', 'moltiplico per e^{−A(t)}, con A′ = a'], ['(e^{−A}·u)′ = e^{−A}·b', 'regola del prodotto letta al contrario'], ['e^{−A}·u = c + ∫ e^{−A(s)}·b(s) ds', 'integro']]],
 ['f', 'u(t) = c·e^{A(t)} + e^{A(t)}·∫ e^{−A(s)}·b(s) ds', [['A', 'una primitiva di a, una qualunque'], ['c', 'si trova con la condizione iniziale'], ['forma', 'u′ = a(t)·u + b(t): con a dalla parte destra']]],
 ['fig', figLin(), 'u′ + 2t·u = t³: la particolare (t² − 1)/2 e attorno le altre, che le si avvicinano.'],
 ['es', 'completo (da lezione)', 'u′ = t·u + t, u(1) = 2.', ['A = t²/2: moltiplico per e^{−t²/2}.', '(e^{−t²/2}·u)′ = t·e^{−t²/2}, che ha primitiva −e^{−t²/2}.', 'u = c·e^{t²/2} − 1.', '2 = c·e^{1/2} − 1, quindi c = 3·e^{−1/2}.'], 'u = 3·e^{(t² − 1)/2} − 1.'],
 ['es', 'attento al segno (da lezione)', 'u′ + 2t·u = t³.', ['La forma giusta è u′ = −2t·u + t³: A = −t².', '∫ e^{s²}·s³ ds = (1/2)·e^{t²}·(t² − 1), ponendo x = s².'], 'u = c·e^{−t²} + (t² − 1)/2.'],
 ['p', 'Una bella notizia: niente blow-up. Se a e b sono continue su un intervallo, la soluzione vive su <b>tutto quell’intervallo</b>. Le sorprese erano colpa dei termini come u².'],
 ['err', 'Prendere A con il segno sbagliato. Se l’equazione è scritta u′ + 2t·u = …, allora a = <b>−2t</b>. È la correzione in rosso della prof a p. 4.'],
 ['ricorda', ['L’idea della derivata di un prodotto.', 'La formula.', 'La forma u′ = a·u + b.', 'Il segno di A.', 'Perché è globale.']],
 ['prova', [['Fattore integrante di u′ − 3u = t?', 'e^{−3t}.'], ['u′ = u + e^{t}, u(0) = 0?', 'u = t·e^{t}.'], ['E di u′ + (cos t)·u = 0, le soluzioni?', 'c·e^{−sen t}.']]]
] },

'l15c-2': { domanda: 'E se non ricordi la formula?', pezzi: [
 ['p', 'La ricostruisci in due mosse. Prima l’<b>omogenea</b>, che è a variabili separabili. Poi fai finta che la costante non sia costante.'],
 ['passi', 'u′ = u/t + 1, u(1) = 3, con t > 0', [['u′ = u/t → u = c·t', 'omogenea, separando'], ['v = c(t)·t', 'la costante diventa una funzione'], ['v′ = c′·t + c', 'derivo il prodotto'], ['c′·t + c = c + 1', 'sostituisco: i c si cancellano sempre'], ['c′ = 1/t → c = log t', 'integro'], ['u = c·t + t·log t', 'omogenea più particolare']]],
 ['p', 'Con u(1) = 3 viene c = 3: <b>u = 3t + t·log t</b>. Se i termini con c non si cancellano, c’è un errore prima.'],
 ['f', 'soluzione generale = soluzione generale dell’omogenea + una particolare', [['perché', 'la differenza di due soluzioni risolve l’omogenea']]],
 ['h', 'Una equazione, tre metodi'],
 ['tab', ['u′ = 2u − 1', 'come', 'fatica'], [['coefficienti costanti', 'particolare costante: 0 = 2k − 1, k = 1/2', 'poca'], ['variazione della costante', 'c′ = −e^{−2t}', 'media'], ['variabili separabili', '(1/2)·log|2u − 1| = t + c', 'media, con un modulo']]],
 ['fig', figEq(), 'La particolare u ≡ 1/2 fa da spartiacque.'],
 ['es', 'la soluzione (da lezione)', 'u′ = 2u − 1, u(0) = 4.', ['u = c·e^{2t} + 1/2.', '4 = c + 1/2: c = 7/2.'], 'u = (7/2)·e^{2t} + 1/2.'],
 ['es', 'quando il tentativo fallisce (da lezione)', 'u′ + u/t = 1/t², u(1) = 4.', ['Provo a/t: viene −a/t² + a/t² = 0. Non va: a/t risolve l’omogenea.', 'Con la formula: A = −log t, ∫ s/s² ds = log t.'], 'u = (4 + log t)/t.'],
 ['err', 'Trovare c prima di aver aggiunto la particolare. La condizione iniziale si usa <b>per ultima</b>, sulla soluzione completa.'],
 ['ricorda', ['L’omogenea: separabile.', 'c diventa c(t).', 'I c si cancellano.', 'Generale = omogenea + particolare.', 'Cerca la particolare a occhio, prima.']],
 ['prova', [['Particolare di u′ = −u + 5?', 'u ≡ 5.'], ['Omogenea di u′ = 3u/t, t > 0?', 'c·t³.'], ['u′ = 2u − 1 con u(0) = 1/2?', 'u ≡ 1/2.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
