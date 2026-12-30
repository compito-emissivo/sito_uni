/* Teoria del Blocco 15, seconda parte · lezioni 88-90 e 93-96 della prof.ssa Ghisi, anno 2025/26: coefficienti costanti, cambi di variabile, sistemi. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function scat(x, y, w, t, c, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h || 32) + '" rx="8" fill="' + c + '" fill-opacity="0.14" stroke="' + c + '"/>' + s(x + w / 2, y + (h || 32) / 2 + 5, t, { a: 'middle', b: 1, g: 13.5 }); }
function figRad() { var h = '', R = [['Δ > 0: x₁, x₂', 'due esponenziali', C.p], ['Δ = 0: x₁ doppia', 'esponenziale, e per t', C.s], ['Δ < 0: α ± iβ', 'esponenz. per onde', C.ok]]; R.forEach(function (r, i) { var y = 6 + i * 42; h += scat(6, y, 142, r[0], r[2]) + T.freccia(152, y + 16, 174, y + 16, r[2]) + scat(178, y, 150, r[1], r[2]); }); return T.svg(334, 130, 'Tre casi per il discriminante e la forma delle soluzioni in ciascuno.', h); }
function figSmorz() { return G({ h: 205, nx: 't', alt: 'Tre soluzioni con radici reali negative, doppia e complesse: due scendono a zero, la terza oscilla smorzandosi.', x: [-0.5, 7.4], y: [-0.85, 1.6], ty: [[1, '1']], curve: [{ f: function (t) { return 1.5 * M.exp(-t / 2) - 0.5 * M.exp(-1.5 * t); }, da: 0, a: 7, c: C.p }, { f: function (t) { return M.exp(-0.35 * t) * M.cos(2.2 * t); }, da: 0, a: 7, c: C.ok }], testi: [[2.1, 1.3, 'radici reali: scende', { c: C.p, b: 1 }], [2.1, 1.02, 'complesse: oscilla', { c: C.ok, b: 1 }]] }); }
function figTent() { var h = ''; h += scat(76, 6, 180, 'termine noto e^{λt}', C.p) + T.freccia(120, 42, 84, 66, C.ok) + T.freccia(212, 42, 248, 66, C.d) + scat(6, 70, 154, 'λ non è radice', C.ok) + scat(172, 70, 154, 'λ è radice', C.d) + T.freccia(83, 106, 83, 126, C.ok) + T.freccia(249, 106, 249, 126, C.d) + scat(6, 130, 154, 'a·e^{λt}', C.ok) + scat(172, 130, 154, 'per t (per t² se 2)', C.d); return T.svg(332, 170, 'Se lambda non è radice si prova a per e alla lambda t, se è radice si moltiplica per t tante volte quanta è la molteplicità.', h); }
function figRis() { return G({ h: 215, nx: 't', alt: 'La soluzione meno t quarti coseno di 2t oscilla fra due rette che si allargano.', x: [-0.8, 13.5], y: [-3.9, 4.6], ty: [[3, '3']], curve: [{ f: function (t) { return -t / 4 * M.cos(2 * t); }, da: 0, a: 12.6, c: C.d }, { f: function (t) { return M.sin(t) / 3; }, da: 0, a: 12.6, c: C.p, w: 3 }], seg: [[0, 0, 12.6, 3.15, C.mu, 1], [0, 0, 12.6, -3.15, C.mu, 1]], testi: [[1, 3.9, 'α = 2: risonanza, cresce', { c: C.d, b: 1 }], [1, 3.1, 'α = 1: limitata', { c: C.p, b: 1 }]] }); }
function figSov() { var h = scat(66, 6, 200, 'L(u) = t² + eᵗ', C.p) + T.freccia(120, 42, 84, 66, C.s) + T.freccia(212, 42, 248, 66, C.ok) + scat(6, 70, 154, 'L(v) = t²', C.s) + scat(172, 70, 154, 'L(z) = eᵗ', C.ok) + T.freccia(84, 106, 120, 128, C.s) + T.freccia(248, 106, 212, 128, C.ok) + scat(66, 132, 200, 'u = v + z', C.p); return T.svg(332, 172, 'Il termine noto si spezza in due, si risolve ciascun pezzo e si sommano le soluzioni.', h); }
function figBern() { var K = [0.2, 1, 4].map(function (c) { return { f: function (t) { return 1 / (c * M.exp(-t) + 1); }, da: -4, a: 4.2, c: c === 1 ? C.p : C.mu, w: c === 1 ? 3 : 1.6 }; }); return G({ h: 195, nx: 't', alt: 'Le soluzioni logistiche partono vicino a zero e salgono verso il valore 1.', x: [-4.4, 4.6], y: [-0.28, 1.5], curve: K, seg: [[-4, 1, 4.2, 1, C.s, 1]], testi: [[-4.2, 1.12, 'il livello 1', { c: C.s, b: 1 }], [0.7, 0.1, 'u = 1/(c·e⁻ᵗ + 1)', { c: C.p, b: 1 }]] }); }
function figCamb() { var h = scat(6, 6, 140, 'equazione in u', C.p) + T.freccia(150, 22, 184, 22, C.s) + scat(188, 6, 138, 'equazione in y', C.s) + T.freccia(257, 42, 257, 70, C.ok) + s(180, 62, 'risolvo', { a: 'middle', c: C.ok }) + scat(188, 74, 138, 'trovo y(t)', C.ok) + T.freccia(184, 90, 150, 90, C.d) + scat(6, 74, 140, 'torno a u(t)', C.d); return T.svg(332, 112, 'Dall’equazione in u si passa a quella in y, si risolve e si torna indietro.', h); }
function figSis() { var h = scat(40, 6, 250, 'u′ = 2u + v,  v′ = u + 3v', C.p) + T.freccia(165, 42, 165, 60, C.s) + scat(40, 64, 250, 'v = u′ − 2u', C.s) + T.freccia(165, 100, 165, 118, C.ok) + scat(40, 122, 250, 'u″ − 5u′ + 5u = 0', C.ok) + T.freccia(165, 158, 165, 176, C.d) + scat(40, 180, 250, 'trovo u, poi v senza integrare', C.d); return T.svg(332, 218, 'Dal sistema si ricava v, si ottiene un’equazione di ordine due in u, poi si torna a v.', h); }

SITO.teoria('analisi2', 'b15', {
'l15d-1': { domanda: 'Perché per risolvere a·u″ + b·u′ + c·u = 0 basta un polinomio?', pezzi: [
 ['p', 'Perché l’esponenziale, quando la derivi, <b>resta se stessa</b> e fa uscire solo un numero. Provo u = e^{xt}: ogni derivata porta fuori una x.'],
 ['f', 'a·u″ + b·u′ + c·u = 0   →   a·x² + b·x + c = 0', [['regola', 'u diventa 1, u′ diventa x, u″ diventa x²'], ['nome', 'polinomio caratteristico']]],
 ['fig', figRad(), 'Tre casi, uno per ogni segno di Δ.'],
 ['tab', ['radici', 'soluzioni'], [['x₁ ≠ x₂ reali', 'A·e^{x₁t} + B·e^{x₂t}'], ['x₁ doppia', 'A·e^{x₁t} + B·t·e^{x₁t}'], ['α ± iβ', 'e^{αt}·(A·cos βt + B·sen βt)']]],
 ['p', 'Il terzo caso viene da e^{iβt} = cos βt + i·sen βt. La parte reale α dice se l’ampiezza cresce o si smorza, β quanto in fretta si oscilla.'],
 ['fig', figSmorz(), 'Radici negative e radici complesse con α < 0: tutte vanno a 0, in modo diverso.'],
 ['es', 'reali distinte (costruito)', 'u″ − 3u′ + 2u = 0, u(0) = 0, u′(0) = 1.', ['x² − 3x + 2 = 0: x = 1 e x = 2.', 'A + B = 0 e A + 2B = 1.', 'B = 1, A = −1.'], 'u = e^{2t} − e^{t}.'],
 ['h', 'Ordine più alto'],
 ['p', 'Stessa cosa: servono <b>n funzioni</b> per ordine n. Una radice di molteplicità m ne dà m: la sua esponenziale per 1, t, …, t^{m−1}. Le coppie complesse danno seno e coseno.'],
 ['es', 'ordine 4 (da lezione)', 'u⁽⁴⁾ + 4u″ = 0.', ['x⁴ + 4x² = x²·(x² + 4).', 'x = 0 doppia: 1 e t.', 'x = ±2i: cos 2t e sen 2t.'], 'u = A + B·t + C·cos 2t + D·sen 2t.'],
 ['es', 'ordine 3 (da lezione)', 'u‴ + 2u″ − 3u = 0.', ['x = 1 si vede a occhio: (x − 1)·(x² + 3x + 3).', 'Le altre: x = (−3 ± i√3)/2.'], 'u = A·e^{t} + e^{−3t/2}·(B·cos(√3·t/2) + C·sen(√3·t/2)).'],
 ['err', 'Con Δ = 0 scrivere A·e^{x₁t} + B·e^{x₁t}. È <b>una funzione sola</b> con costante A + B: non riusciresti a soddisfare due condizioni.'],
 ['ricorda', ['Dall’equazione al polinomio.', 'I tre casi.', 'Che cosa dicono α e β.', 'Il fattore t.', 'n funzioni per ordine n.']],
 ['prova', [['u″ + 9u = 0?', 'A·cos 3t + B·sen 3t.'], ['u″ − 6u′ + 9u = 0?', 'A·e^{3t} + B·t·e^{3t}.'], ['u‴ = 0?', 'A + B·t + C·t².']]]
] },

'l15d-2': { domanda: 'Come trovi una soluzione particolare senza integrare?', pezzi: [
 ['p', 'Provi una funzione <b>della stessa famiglia</b> del termine noto, con coefficienti da determinare. Funziona perché polinomi, esponenziali, seni e coseni, derivati, restano nella loro famiglia.'],
 ['tab', ['termine noto', 'tentativo'], [['polinomio di grado n', 'polinomio completo di grado n'], ['e^{λt}', 'a·e^{λt}'], ['cos βt oppure sen βt', 'a·cos βt + b·sen βt, sempre tutti e due'], ['polinomio per e^{λt}', 'polinomio completo per e^{λt}']]],
 ['p', 'Se un pezzo del tentativo <b>risolve già l’omogenea</b>, moltiplichi tutto per t. Se non basta, per t². Conta la molteplicità della radice.'],
 ['fig', figTent(), 'Prima di provare, guarda se λ è fra le radici. Per i polinomi λ = 0.'],
 ['es', 'polinomio (da lezione)', 'u″ − u = t + 4.', ['Provo a·t + b: u″ = 0.', '−a·t − b = t + 4: a = −1, b = −4.'], 'u = −t − 4.'],
 ['es', 'con radice (da lezione)', 'u″ − u = e^{t}.', ['Radici ±1: λ = 1 è radice. Provo a·t·e^{t}.', 'u″ = a·(t + 2)·e^{t}.', 'u″ − u = 2a·e^{t}: a = 1/2.'], 'u = t·e^{t}/2.'],
 ['es', 'seno da solo non basta (da lezione)', 'u″ + u′ = sen t.', ['Provo a·cos t + b·sen t.', 'cos t: −a + b = 0. sen t: −b − a = 1.', 'a = b = −1/2.'], 'u = −(sen t + cos t)/2.'],
 ['es', 'completo (da lezione)', 'u″ + 2u′ + u = t, u(0) = 0, u′(0) = 1.', ['Radice −1 doppia: A·e^{−t} + B·t·e^{−t}.', 'Particolare a·t + b: a = 1, 2a + b = 0, quindi t − 2.', 'u(0) = 0 chiede A = 2.', 'u′(0) = −A + B + 1 = 1: B = 2.'], 'u = 2·e^{−t} + 2t·e^{−t} + t − 2.'],
 ['slide', 'Lezione 89, p. 4: per u″ − u = t·e^{t} il secondo coefficiente è b = −1/4, quindi la particolare è (t²/4 <b>−</b> t/4)·e^{t}, con il meno. Con il più, sostituendo, avanza un e^{t}.'],
 ['err', 'Provare un polinomio <b>incompleto</b>. Per t² serve at² + bt + c: i termini più bassi compaiono comunque quando derivi.'],
 ['ricorda', ['La tabella.', 'Seno e coseno insieme.', 'Quando si moltiplica per t.', 'Polinomi completi.', 'Le condizioni iniziali alla fine.']],
 ['prova', [['Tentativo per u″ + u′ = 5?', 'a·t, perché le costanti risolvono l’omogenea; a = 5.'], ['Particolare di u″ − u = e^{2t}?', 'e^{2t}/3.'], ['Tentativo per u″ − 2u′ + u = e^{t}?', 'a·t²·e^{t}: 1 è radice doppia.']]]
] },

'l15d-3': { domanda: 'E se il termine noto è una somma, o qualcosa di strano come 1/cos t?', pezzi: [
 ['p', 'Una somma si <b>spezza</b>. Una cosa strana si affronta con la <b>variazione delle costanti</b>, che funziona sempre ma chiede due integrali.'],
 ['h', 'Sovrapposizione'],
 ['f', 'se L(v) = f e L(z) = g, allora L(v + z) = f + g', [['L', 'il primo membro, per esempio u″ − u′'], ['vale perché', 'l’equazione è lineare']]],
 ['fig', figSov(), 'Due problemi facili al posto di uno difficile.'],
 ['es', 'due pezzi (da lezione)', 'u″ − u′ = t² + e^{t}.', ['Radici 0 e 1: tutti e due i pezzi vogliono un t in più.', 'Per t²: t·(at² + bt + c) dà −t³/3 − t² − 2t.', 'Per e^{t}: d·t·e^{t} dà d = 1.'], 'u = −t³/3 − t² − 2t + t·e^{t}.'],
 ['h', 'Variazione delle costanti'],
 ['p', 'L’omogenea ha soluzioni A·u₁ + B·u₂. Lascio che A e B dipendano da t e chiedo:'],
 ['f', 'A′·u₁ + B′·u₂ = 0,   A′·u₁′ + B′·u₂′ = f(t)', [['prima riga', 'la impongo io, per semplificare'], ['f', 'termine noto con coefficiente 1 davanti a u″']]],
 ['es', 'tutti i passaggi (da lezione)', 'u″ + 2u′ = e^{t}.', ['Radici 0 e −2: u₁ = 1, u₂ = e^{−2t}.', 'A′ + B′·e^{−2t} = 0 e −2·B′·e^{−2t} = e^{t}.', 'B′ = −e^{3t}/2, A′ = e^{t}/2.', 'B = −e^{3t}/6, A = e^{t}/2.', 'u = e^{t}/2 − e^{t}/6.'], 'u = e^{t}/3. Con il tentativo a·e^{t} era una riga: 3a = 1.'],
 ['es', 'quando serve davvero (costruito)', 'u″ + u = 1/cos t, su ]−π/2, π/2[.', ['A′·cos t + B′·sen t = 0 e −A′·sen t + B′·cos t = 1/cos t.', 'B′ = 1, A′ = −tg t.', 'B = t, A = log(cos t).'], 'u = cos t·log(cos t) + t·sen t.'],
 ['err', 'Dimenticare di dividere per il coefficiente di u″. Se è 2u″ + … = f, nel sistema va <b>f/2</b>.'],
 ['ricorda', ['La sovrapposizione.', 'Le due righe del sistema.', 'Quale riga scelgo io.', 'Coefficiente 1 davanti.', 'Tentativi prima, variazione dopo.']],
 ['prova', [['Particolare di u″ + u = t + e^{t}?', 't + e^{t}/2.'], ['La variazione serve per u″ + u = t³?', 'No: basta un polinomio.'], ['Per u″ − u, u₁ e u₂?', 'e^{t} ed e^{−t}.']]]
] },

'l15d-4': { domanda: 'Quando una soluzione resta limitata e quando esplode oscillando?', pezzi: [
 ['p', 'Pensa a un’altalena. Se la spingi a caso, si muove un po’. Se la spingi <b>al suo ritmo</b>, ogni spinta si aggiunge e l’ampiezza cresce: è la risonanza.'],
 ['f', 'u″ + ω²·u = sen αt', [['ω', 'ritmo proprio: omogenea A·cos ωt + B·sen ωt'], ['α', 'ritmo della spinta']]],
 ['tab', ['caso', 'particolare', 'soluzioni'], [['|α| ≠ ω', 'sen αt/(ω² − α²)', 'tutte limitate'], ['α = ω', '−(t/(2ω))·cos ωt', 'tutte illimitate']]],
 ['fig', figRis(), 'u″ + 4u = sen αt: fuori ritmo e a ritmo.'],
 ['es', 'a ritmo (da lezione)', 'u″ + 4u = sen 2t.', ['2i è radice: provo t·(a·cos 2t + b·sen 2t).', 'Resta −4a·sen 2t + 4b·cos 2t = sen 2t.', 'a = −1/4, b = 0.'], 'u = −(t/4)·cos 2t: illimitata, e l’omogenea non la salva.'],
 ['h', 'Ampiezza'],
 ['p', 'A·cos ωt + B·sen ωt è <b>una sola onda</b>, spostata: vale √(A² + B²)·cos(ωt − φ). Quindi il massimo è √(A² + B²), e il periodo è 2π/ω.'],
 ['h', 'Leggere il limite dalle costanti'],
 ['es', 'a −∞ comanda un altro termine (costruito)', 'u = c₁ + c₂·e^{−2t}: quando u → +∞ per t → −∞?', ['Per t → −∞, e^{−2t} → +∞: comanda c₂.'], 'Se c₂ > 0. Se c₂ = 0, u è costante.'],
 ['slide', 'Lezione 93, p. 4: la risposta finale sul limite +∞ per t → −∞ riporta c₂ > 0, ma dai passaggi viene c₂ <b>&lt; 0</b> (oppure c₂ = 0 e c₁ > 0). Lì davanti a c₂ c’è t·e^{−t}, e t è negativo.'],
 ['err', 'Guardare solo la particolare. «Tutte limitate» riguarda ogni A e B: va controllata anche l’<b>omogenea</b>.'],
 ['ricorda', ['L’altalena.', 'La condizione di risonanza.', 'Il fattore t.', 'L’ampiezza √(A² + B²).', 'Il segno di t a −∞.']],
 ['prova', [['u″ + 9u = cos 3t: limitate?', 'Nessuna: è in risonanza.'], ['Ampiezza di 5·cos t − 12·sen t?', '13.'], ['Con u″ + 2u′ + 2u = 0, per t → +∞?', 'Tutte a 0: α = −1.']]]
] },

'l15e-1': { domanda: 'Come si doma un’equazione con u e u^α insieme?', pezzi: [
 ['p', 'Dividendo per u^α e chiamando y quello che resta. Magicamente diventa <b>lineare</b>. Si chiama equazione di Bernoulli.'],
 ['f', 'u′ = a(t)·u + b(t)·u^{α},   y = u^{1−α}', [['α', 'diverso da 0 e da 1, altrimenti è già lineare'], ['u', 'la tengo positiva, così le potenze hanno senso']]],
 ['passi', 'Perché funziona', [['u^{−α}·u′ = a·u^{1−α} + b', 'divido per u^α'], ['y′ = (1 − α)·u^{−α}·u′', 'derivo y = u^{1−α}'], ['y′ = (1 − α)·(a·y + b)', 'sostituisco: è lineare']]],
 ['es', 'la crescita con un limite (da lezione)', 'u′ = u − u².', ['α = 2: y = 1/u.', 'y′ = −(y − 1) = −y + 1.', 'y = c·e^{−t} + 1.'], 'u = 1/(c·e^{−t} + 1), oltre a u ≡ 0.'],
 ['fig', figBern(), 'La popolazione cresce, poi si ferma al livello 1.'],
 ['p', 'Dividere per u^α fa <b>perdere</b> u ≡ 0 (se α > 0). Va aggiunta a mano, come nelle variabili separabili.'],
 ['es', 'con il dato (costruito)', 'u′ = u − u², u(0) = 1/4.', ['y(0) = 4 = c + 1: c = 3.'], 'u = 1/(3·e^{−t} + 1), che tende a 1.'],
 ['err', 'Scordare il fattore <b>(1 − α)</b>. Con α = 2 vale −1: sbagli il segno di tutta l’equazione.'],
 ['ricorda', ['La forma.', 'La sostituzione.', 'Il fattore 1 − α.', 'La soluzione persa.', 'Trasforma anche il dato iniziale.']],
 ['prova', [['Sostituzione per u′ = u + t·√u?', 'y = √u.'], ['E l’equazione in y?', 'y′ = y/2 + t/2.'], ['u′ = u − u² è anche separabile?', 'Sì: è autonoma.']]]
] },

'l15e-2': { domanda: 'Quali cambi di variabile conviene avere in tasca?', pezzi: [
 ['p', 'La regola è una: chiama y <b>il blocco che dà fastidio</b>, calcola y′, e guarda se t o u spariscono.'],
 ['tab', ['se vedi', 'poni', 'ottieni'], [['u′ = f(at + bu)', 'y = at + bu', 'y′ = a + b·f(y), separabile'], ['u′ = a(t) + b(t)·e^{−u}', 'y = e^{u}', 'y′ = a·y + b, lineare'], ['solo u′ e u″, niente u', 'y = u′', 'un ordine in meno'], ['u″ = f(u), niente t', 'moltiplica per u′', '(u′)²/2 = F(u) + c']]],
 ['fig', figCamb(), 'L’ultimo passo, tornare a u, è quello che si dimentica.'],
 ['es', 'blocco lineare (da lezione)', 'u′ = (2t + u)².', ['y = 2t + u: y′ = 2 + y².', '(1/√2)·arctg(y/√2) = t + k.', 'y = √2·tg(√2·t + c).'], 'u = √2·tg(√2·t + c) − 2t.'],
 ['es', 'con e^{−u} (da lezione)', 'u′ = 3t + t·e^{−u}, u(0) = α.', ['y = e^{u}: y′ = 3t·y + t.', 'y = c·e^{3t²/2} − 1/3.', 'y(0) = e^{α}: c = e^{α} + 1/3.'], 'u = log((e^{α} + 1/3)·e^{3t²/2} − 1/3), globale: l’argomento è sempre almeno e^{α}.'],
 ['es', 'manca u (costruito)', 'u″ = 2t·u′.', ['y = u′: y′ = 2t·y, quindi y = c·e^{t²}.', 'Resta da integrare: u = c·∫ e^{s²} ds + k.'], 'Una primitiva elementare non c’è: la risposta resta con l’integrale.'],
 ['h', 'Il trucco dell’energia'],
 ['passi', 'y″ = y², dove y è funzione di t', [['y′·y″ = y²·y′', 'moltiplico per y′'], ['((y′)²/2)′ = (y³/3)′', 'sono due derivate esatte'], ['(y′)²/2 = y³/3 + c', 'integro: sono sceso all’ordine 1']]],
 ['p', 'È la conservazione dell’energia di Fisica: (y′)²/2 è la cinetica, −y³/3 la potenziale.'],
 ['err', 'Lasciare la risposta in y, oppure dimenticare di trasformare il <b>dato iniziale</b>. Se y = e^{u}, allora y(0) = e^{u(0)}.'],
 ['ricorda', ['I quattro cambi.', 'Calcola sempre y′.', 'Trasforma il dato.', 'Il trucco dell’energia.', 'Torna a u.']],
 ['prova', [['u′ = cos(t + u): che poni?', 'y = t + u; y′ = 1 + cos y.'], ['u″ + (u′)² = 0?', 'y = u′: y′ = −y².'], ['u″ = −u con il trucco?', '(u′)² + u² = costante.']]]
] },

'l15e-3': { domanda: 'Due funzioni legate fra loro: da che parte si comincia?', pezzi: [
 ['p', 'Dall’equazione <b>più facile</b>. Se una contiene una sola funzione, risolvi quella e sostituisci. Se sono intrecciate, ne ricavi una e ottieni un’equazione di ordine 2.'],
 ['es', 'a cascata (da lezione)', 'u′ = 2u + v, v′ = −v.', ['v = B·e^{−t}: è da sola.', 'u′ = 2u + B·e^{−t}: provo a·e^{−t}, −a = 2a + B, a = −B/3.'], 'u = A·e^{2t} − (B/3)·e^{−t}, v = B·e^{−t}.'],
 ['fig', figSis(), 'Sistema intrecciato: si passa a un’equazione sola.'],
 ['passi', 'u′ = 2u + v, v′ = u + 3v', [['v = u′ − 2u', 'dalla prima'], ['v′ = u″ − 2u′', 'derivo'], ['u″ − 2u′ = u + 3(u′ − 2u)', 'metto tutto nella seconda'], ['u″ − 5u′ + 5u = 0', 'x = (5 ± √5)/2'], ['v = u′ − 2u', 'v si trova derivando: niente costanti nuove']]],
 ['p', 'Per chi ha fatto Algebra: il polinomio x² − 5x + 5 è quello <b>caratteristico della matrice</b> [2 1; 1 3], e le radici sono gli autovalori.'],
 ['f', 'x² − (a + d)·x + (ad − bc) = 0', [['sistema', 'u′ = a·u + b·v, v′ = c·u + d·v'], ['a + d, ad − bc', 'traccia e determinante']]],
 ['es', 'con i dati (da lezione)', 'u′ = 2u + v, v′ = u − v, u(0) = 1, v(0) = 0.', ['Traccia 1, determinante −3: x² − x − 3 = 0, x = (1 ± √13)/2.', 'v = P·e^{x₁t} + Q·e^{x₂t}, con v(0) = 0: Q = −P.', 'v′(0) = u(0) − v(0) = 1 = P·(x₁ − x₂) = P·√13.'], 'v = (e^{x₁t} − e^{x₂t})/√13, e u = v′ + v.'],
 ['p', 'Il conto delle costanti: due equazioni del primo ordine, <b>due costanti</b> in tutto. Se te ne trovi tre, hai integrato una volta di troppo.'],
 ['slide', 'Lezione 96, p. 7: per passare da v″ = −u + u′ + v al primo ordine si pone w = u′ e z = v′. L’ultima riga diventa z′ = −u + w <b>+ v</b>, non «+ z».'],
 ['err', 'Trovata u, cercare v <b>integrando</b> la seconda equazione. Spunta una costante in più: v va presa da v = u′ − 2u.'],
 ['ricorda', ['Prima l’equazione da sola.', 'Come si elimina v.', 'Traccia e determinante.', 'Quante costanti.', 'v senza integrare.']],
 ['prova', [['u′ = v, v′ = u: equazione in u?', 'u″ − u = 0.'], ['Le radici per u′ = u + v, v′ = u + v?', '0 e 2.'], ['Quante costanti con 3 equazioni del primo ordine?', '3.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
