/* Teoria del Blocco 18 (Analisi 1, 2° semestre) · lezioni 109-112 della prof.ssa Ghisi, anno 2025/26: studio qualitativo delle equazioni differenziali. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
/* soluzione di u' = f(t, u) da (t0, u0) fino a t1 (Runge-Kutta), come funzione da disegnare */
function sol(f, u0, t0, t1) { var n = 400, h = (t1 - t0) / n, V = [u0], u = u0, t = t0, i, a, b, c, d; for (i = 0; i < n; i++) { a = f(t, u); b = f(t + h / 2, u + h * a / 2); c = f(t + h / 2, u + h * b / 2); d = f(t + h, u + h * c); u += h * (a + 2 * b + 2 * c + d) / 6; t += h; V.push(u); } return function (x) { var k = (x - t0) / h, j = M.max(0, M.min(n - 1, M.floor(k))); return V[j] + (V[j + 1] - V[j]) * (k - j); }; }
function pezzi(f, u0, a, b, col) { return [{ f: sol(f, u0, 0, b), da: 0, a: b, c: col }, { f: sol(f, u0, 0, a), da: a, a: 0, c: col }]; }
function retta(y, a, b, col) { return [a, y, b, y, col, 0, 2.5]; }
function figSen() { function f(t, u) { return M.sin(u); } return G({ h: 235, nx: 't', ny: 'u', alt: 'Soluzioni di u′ = sen u: ogni curva resta nella sua striscia fra due soluzioni costanti.', x: [-4.6, 5.6], y: [-3.9, 7], ty: [], seg: [retta(M.PI, -4.4, 4.2, C.d), retta(-M.PI, -4.4, 4.2, C.d), retta(2 * M.PI, -4.4, 4.2, C.d), retta(0, -4.4, 4.2, C.d)], curve: pezzi(f, 1.2, -4.2, 4.2, C.p).concat(pezzi(f, 4.6, -4.2, 4.2, C.s), pezzi(f, -1.5, -4.2, 4.2, C.ok)), testi: [[4.35, 6.1, '2π', { c: C.d, b: 1 }], [4.35, 2.95, 'π', { c: C.d, b: 1 }], [4.35, -3.3, '−π', { c: C.d, b: 1 }], [-4.2, 1.1, 'sale', { c: C.p, b: 1 }], [1.6, 4.6, 'scende', { c: C.s, b: 1 }]] }); }
function figAs() { return G({ h: 200, nx: 't', alt: 'Una curva che si schiaccia su una retta orizzontale: la pendenza deve andare a zero.', x: [-0.4, 6.4], y: [-0.4, 3], ty: [[2.2, 'l']], seg: [[0, 2.2, 6.1, 2.2, C.d, 1]], curve: [{ f: function (t) { return 2.2 - 1.9 * M.exp(-0.8 * t); }, da: 0, a: 6, c: C.p }], testi: [[0.4, 2.55, 'mi fermo a quota l', { c: C.d, b: 1 }], [2.2, 1.1, 'quindi la velocità', { c: C.p, b: 1 }], [2.2, 0.7, 'deve spegnersi', { c: C.p, b: 1 }]] }); }
function figAr() { function f(t, u) { return M.atan(u); } return G({ h: 215, nx: 't', ny: 'u', alt: 'Soluzione di u′ = arctg u con u(0) = 4: a sinistra si schiaccia su 0, a destra diventa quasi una retta.', x: [-7, 3.4], y: [-0.9, 8.6], ty: [[4, '4']], seg: [retta(0, -6.8, 2.8, C.d)], curve: pezzi(f, 4, -6.8, 2.6, C.p), punti: [[0, 4, C.p]], testi: [[-6.6, 1.7, 'come e^{t}', { c: C.ok, b: 1 }], [-6.4, 6.6, 'pendenza → π/2', { c: C.s, b: 1 }]] }); }
function figConf() { function U(t) { var k = 0.2 * M.exp(4 * t); return 2 * (1 + k) / (1 - k); } function V(t) { return 1 / (1 / 3 - t / 2); } return G({ h: 220, nx: 't', alt: 'u sta sopra v. Siccome v va a infinito in tempo finito, u ci va ancora prima.', x: [-0.08, 0.86], y: [-1.6, 17], ty: [[3, '3']], seg: [[M.log(5) / 4, 0, M.log(5) / 4, 16, C.p, 1], [2 / 3, 0, 2 / 3, 16, C.s, 1]], curve: [{ f: U, da: 0, a: 0.332, c: C.p }, { f: V, da: 0, a: 0.54, c: C.s }], punti: [[0, 3, C.ok]], testi: [[0.24, 13, 'u', { c: C.p, b: 1, g: 16 }], [0.56, 10.5, 'v', { c: C.s, b: 1, g: 16 }]] }); }
function figMorti() { function f(t, u) { return (u * u * u - 1) / (u + 2); } return G({ h: 235, nx: 't', ny: 'u', alt: 'Tre destini di u′ = (u³ − 1)/(u + 2): blow-up sopra 1, costante in 1, break-down sulla retta u = −2.', x: [-2.2, 3.3], y: [-3, 5.6], seg: [retta(1, -2, 3, C.ok), [-2, -2, 3, -2, C.d, 0, 3], [0.78, 1, 0.78, 5.4, C.p, 1]], curve: pezzi(f, 2, -2, 0.55, C.p).concat(pezzi(f, 0.5, -2, 2.6, C.s)), testi: [[0.95, 4.1, 'blow-up', { c: C.p, b: 1 }], [-2, 1.35, 'u = 1', { c: C.ok, b: 1 }], [0.2, -2.75, 'linea di morte: u = −2', { c: C.d, b: 1 }], [0.55, -1.2, 'break-down', { c: C.s, b: 1 }]] }); }
function figNA() { function U(t) { var a = 5 / M.E, b = 60, m, i; for (i = 0; i < 60; i++) { m = (a + b) / 2; if (m * M.log(m / 5) < t) a = m; else b = m; } return a; } return G({ h: 225, nx: 't', ny: 'u', alt: 'Soluzione di u′ = u/(t + u) con u(0) = 5: nel passato muore sulla retta u = −t, nel futuro cresce.', x: [-7, 7.6], y: [-1.6, 10.5], ty: [[5, '5']], seg: [[-6.6, 6.6, 1.2, -1.2, C.d, 0, 2.5], retta(0, -6.8, 6.6, C.ok)], curve: [{ f: U, da: -5 / M.E, a: 6.6, c: C.p }], punti: [[0, 5, C.p], [-5 / M.E, 5 / M.E, C.d]], testi: [[-6.4, 8, 'u = −t: qui f', { c: C.d, b: 1 }], [-6.4, 7, 'non esiste', { c: C.d, b: 1 }], [1.7, 5.4, 'cresce fino a +∞', { c: C.p, b: 1 }], [1.7, 0.6, 'u = 0 è soluzione', { c: C.ok, b: 1 }]] }); }

SITO.teoria('analisi2', 'b18', {
'l18a': { filo: 'Quasi nessuna equazione differenziale si risolve con una formula. Però puoi dire <b>tutto sul grafico</b>: se sale, fin dove vive, a che cosa tende.' },
'l18b': { filo: 'Tre domande difficili: quando la soluzione <b>esplode</b>, quando muore restando finita, e che cosa cambia se nell’equazione compare anche il tempo.' },

'l18a-1': { domanda: 'Come fai a disegnare una soluzione che non sai calcolare?', pezzi: [
 ['p', 'L’equazione u′ = g(u) ti dice la pendenza a ogni altezza. Dove g = 0 la pendenza è zero: chi sta lì ci resta per sempre. Sono le <b>soluzioni costanti</b>, e fanno da muri.'],
 ['idea', 'Se g è di classe C¹, soluzioni diverse non si toccano mai. Quindi chi parte fra due muri resta fra quei due muri.'],
 ['passi', 'I primi tre passi, sempre', [['g(u) = 0', 'trovo i muri'], ['segno di g fra un muro e l’altro', '+ sale, − scende: u è monotona'], ['guardo dove cade il dato iniziale', 'so la striscia, quindi monotonia e limiti']]],
 ['es', 'le strisce del seno (da lezione)', 'u′ = sen u, u(0) = α.', ['Muri: u = kπ.', 'Fra 0 e π: sen u > 0, sale. Fra π e 2π: scende.', 'La striscia è limitata e il seno è definito ovunque: la soluzione vive per tutti i tempi.', 'α fra 0 e π: cresce, da 0 (nel passato) a π (nel futuro).'], 'Se α è un multiplo di π, è costante.'],
 ['fig', figSen(), 'In rosa i muri. Ogni curva resta nella sua striscia.'],
 ['p', 'Perché u′ non può cambiare segno? Per cambiarlo dovrebbe passare per zero, cioè toccare un muro. Vietato.'],
 ['err', 'Studiare il segno di g rispetto a <b>t</b>. In u′ = g(u) le strisce sono <b>orizzontali</b>: conta l’altezza u, non il tempo.'],
 ['ricorda', ['Zeri di g: soluzioni costanti.', 'Non si attraversano.', 'Segno di g: monotonia.', 'Striscia limitata e g definita: globale.', 'Dato iniziale: scegli la striscia.']],
 ['prova', [['u′ = u² − 9, u(0) = 0: sale o scende?', 'Scende: fra −3 e 3 è negativa.'], ['Verso quale valore nel futuro?', '−3.'], ['u′ = arctg u, u(0) = −1: può diventare positiva?', 'No, u = 0 è una soluzione.']]]
] },

'l18a-2': { domanda: 'Come scopri il limite, e come escludi che esploda?', pezzi: [
 ['p', 'Con due criteri. Il primo dice <b>dove</b> può fermarsi, il secondo garantisce che non scappi a infinito in un tempo finito.'],
 ['h', 'Criterio dell’asintoto'],
 ['f', 'u → l finito  e  u′ → m   ⇒   m = 0', [['quando', 't → +∞ oppure t → −∞'], ['serve', 'che il limite di u′ esista, anche infinito']]],
 ['fig', figAs(), 'Se la quota si ferma, anche la velocità deve spegnersi.'],
 ['passi', 'Perché', [['u(t + 1) − u(t) = u′(ξ)', 'Lagrange, con ξ fra t e t + 1'], ['a sinistra tende a l − l = 0', 'u ha limite finito'], ['a destra tende a m', 'anche ξ → +∞'], ['m = 0', 'il limite è uno solo']]],
 ['es', 'come si usa (da lezione)', 'u′ = arctg u, u(0) = 4, u crescente nel futuro.', ['Se u → l finito, u′ → arctg l, quindi arctg l = 0, cioè l = 0.', 'Ma u cresce da 4: l ≥ 4.'], 'Limite finito impossibile: u → +∞.'],
 ['h', 'Criterio di sublinearità'],
 ['f', '|g(u)| ≤ A·|u| + B  nella zona dove sta u   ⇒   niente blow-up', [['idea', 'al massimo cresce come un esponenziale, che è sempre finito'], ['A, B', 'costanti qualsiasi, ≥ 0']]],
 ['tab', ['g(u)', 'sublineare?', 'perché'], [['arctg u', 'sì', '≤ π/2'], ['sen u', 'sì', '≤ 1'], ['u + arctg u', 'sì', '≤ |u| + π/2'], ['1/u, con u ≥ 3', 'sì', '≤ 1/3'], ['u² − 4', 'no', 'cresce più di una retta']]],
 ['err', 'Usare l’asintoto senza sapere che u′ <b>ha limite</b>. u = sen(t²)/t tende a 0, ma u′ = 2cos(t²) − sen(t²)/t² continua a oscillare.'],
 ['ricorda', ['u → l finito, u′ → m: m = 0.', 'Lagrange su [t, t + 1].', 'Il limite di u′ deve esistere.', '|g| ≤ A·|u| + B.', 'Non sublineare non vuol dire che esplode.']],
 ['prova', [['u′ = u² + 1 può avere limite finito a +∞?', 'No: l² + 1 non è mai 0.'], ['u′ = √(1 + u²): può esplodere?', 'No: √(1 + u²) ≤ 1 + |u|.'], ['u′ = 2 − u con u → l: quanto vale l?', '2.']]]
] },

'l18a-3': { domanda: 'Che aspetto ha uno studio completo, dall’inizio alla fine?', pezzi: [
 ['p', 'Sempre la stessa scaletta, una volta per il <b>futuro</b> e una per il <b>passato</b>. La monotonia è gratis e ti regala l’esistenza dei limiti.'],
 ['passi', 'La scaletta', [['muri e segno', 'striscia e monotonia'], ['blow-up? break-down?', 'sublinearità; g definita ovunque nella striscia?'], ['se nessuno dei due: globale', 'vive per sempre in quella direzione'], ['il limite esiste', 'è monotona'], ['criterio dell’asintoto', 'scelgo il limite']]],
 ['es', 'il futuro (da lezione)', 'u′ = arctg u, u(0) = 4, t ≥ 0.', ['Muro u = 0. Sopra, u′ > 0: positiva e crescente.', '|arctg u| ≤ π/2 e arctg è definita ovunque: globale.', 'Limite finito l ≥ 4? No: arctg l ≠ 0.'], 'u → +∞.'],
 ['es', 'il passato (da lezione)', 'La stessa, t ≤ 0.', ['Andando indietro scende: 0 < u ≤ 4. Globale.', 'Esiste il limite l, con 0 ≤ l < 4.', 'Asintoto: arctg l = 0.'], 'u → 0 per t → −∞.'],
 ['fig', figAr(), 'Il risultato: tutto dedotto, niente formula.'],
 ['h', 'I dettagli fini'],
 ['p', '<b>Convessità</b>: derivo l’equazione. u″ = u′/(1 + u²) > 0, convessa.'],
 ['p', '<b>Quanto veloce</b>, con Hôpital. Nel futuro u/t ha lo stesso limite di u′, cioè <b>π/2</b>. Nel passato log(u)/t ha lo stesso limite di arctg(u)/u con u → 0, cioè <b>1</b>: decade più o meno come e^{t}.'],
 ['es', 'un segno negativo (da lezione)', 'u′ = u + arctg u, u(0) = −1.', ['Muro solo in 0. Sotto, u′ < 0: scende.', '|g| ≤ |u| + π/2: globale.', 'Passato: −1 ≤ u < 0, limite 0. Futuro: limite finito impossibile.'], 'Da 0 a −∞. E log(−u)/t → 1 nel futuro.'],
 ['p', 'Nel passato quel rapporto tende invece a <b>2</b>: vicino a 0 anche arctg u vale circa u, e i due pezzi si sommano (completato da qui).'],
 ['err', 'Integrare una disuguaglianza nel passato senza girare gli estremi. Per t ≤ 0 si integra <b>da t a 0</b>: u(0) − u(t) ≥ (−t)·arctg l.'],
 ['ricorda', ['La scaletta.', 'Futuro e passato separati.', 'Monotona: il limite c’è.', 'u″ si trova derivando.', 'Velocità con Hôpital.']],
 ['prova', [['u′ = arctg u, u(0) = −2: limite nel futuro?', '−∞.'], ['Nel passato?', '0.'], ['È convessa o concava?', 'Concava: u′ < 0, quindi u″ < 0.']]]
] },

'l18b-1': { domanda: 'E se confronti la tua equazione con una che sai risolvere?', pezzi: [
 ['p', 'Due macchine partono dallo stesso punto e una va sempre almeno veloce quanto l’altra. Quella più lenta non la supera mai. Se la lenta arriva a infinito in un’ora, l’altra ci arriva <b>prima</b>.'],
 ['f', 'u′ = f(t, u),  v′ = g(t, v),  f ≤ g', [['futuro', 'u(T₀) ≤ v(T₀) ⇒ u ≤ v per t ≥ T₀'], ['passato', 'u(T₀) ≥ v(T₀) ⇒ u ≥ v per t ≤ T₀']]],
 ['p', 'Vale finché esistono tutte e due. Nel passato si inverte: chi è più veloce, tornando indietro, perde più quota.'],
 ['es', 'un blow-up dimostrato (corretto da qui)', 'u′ = u² − 4, u(0) = 10, nel futuro.', ['Muri in 2 e −2. Sopra 2 cresce: u ≥ 10.', 'Cerco una v più lenta ma che esplode: v′ = v²/2.', 'u² − 4 ≥ u²/2 ⇔ u² ≥ 8. Vero, perché u² ≥ 100.', 'v(0) = 10 dà v = 1/(1/10 − t/2), che esplode in t = 1/5.'], 'u ≥ v: esplode anche u, al più tardi in 1/5.'],
 ['slide', 'Lezione 111, p. 2: c’è scritto (3/2)·u² ≥ 4, cioè u² ≥ 8/3. Spostando u²/2 a sinistra resta invece <b>(1/2)·u² ≥ 4</b>, cioè u² ≥ 8. La conclusione non cambia, perché u² ≥ 100.'],
 ['fig', figConf(), 'Lo stesso confronto partendo da 3: u, più veloce, esplode prima di v.'],
 ['tab', ['vuoi dimostrare', 'cerca v'], [['blow-up', 'più lenta di u, ma che esplode'], ['niente blow-up', 'più veloce di u, ma globale']]],
 ['err', 'Confrontare dalla parte sbagliata: «v è più veloce di u ed esplode, quindi esplode anche u». Non dice <b>niente</b>.'],
 ['ricorda', ['f ≤ g e i dati in ordine.', 'Nel passato si inverte.', 'v lenta che esplode.', 'Tempo massimo, non esatto.', 'v′ = k·v² è l’amica giusta.']],
 ['prova', [['u′ = u² + 1, u(0) = 1: con chi confronti?', 'Con v′ = v².'], ['v esplode in?', 't = 1. Quindi u al più tardi lì.'], ['u′ = sen²u + 1: esplode?', 'No: u′ ≤ 2, confronto con una retta.']]]
] },

'l18b-2': { domanda: 'Come decidi in fretta se una soluzione esplode o muore?', pezzi: [
 ['p', 'Per l’esplosione basta un <b>integrale improprio</b>. Da du/g(u) = dt: sommando i tempi piccoli ottieni quanto ci mette u per arrivare a +∞. Se il totale è finito, esplode.'],
 ['f', 'g > 0 da u₀ in su:   blow-up nel futuro   ⇔   ∫_{u₀}^{+∞} 1/g(s) ds < +∞', [['valore dell’integrale', 'è il tempo di vita, da T₀'], ['g < 0, verso −∞', 'stesso criterio, da −∞ a u₀']]],
 ['tab', ['g(u)', '∫ 1/g a +∞', 'destino'], [['u^{α}, α > 1', 'converge', 'esplode'], ['u', 'diverge', 'vive sempre'], ['u·log u', 'diverge', 'vive sempre, anche se non è sublineare'], ['u² − 4', 'converge', 'esplode']]],
 ['h', 'Break-down: la linea di morte'],
 ['p', 'Se g ha un denominatore, dove si annulla c’è una quota <b>proibita</b>. Per far vedere che u ci arriva in tempo finito si ragiona per assurdo.'],
 ['es', 'muore nel passato (da lezione)', 'u′ = 1/u, u(0) = 3, t ≤ 0.', ['u > 0, crescente: nel passato 0 < u ≤ 3.', 'Se fosse globale: u → l ≥ 0.', 'l > 0: u′ → 1/l, non è 0. l = 0: u′ → +∞.', 'Contro il criterio dell’asintoto.'], 'Break-down, con u → 0. Infatti u = √(9 + 2t), che muore in −9/2.'],
 ['es', 'tre destini (da lezione)', 'u′ = (u³ − 1)/(u + 2), u(0) = α > 0.', ['Muro u = 1, linea di morte u = −2.', 'α > 1: cresce, e (y + 2)/(y³ − 1) è come 1/y²: converge. Blow-up.', 'Fra 0 e 1: scende. Se fosse globale, u′ tenderebbe a un numero negativo o a −∞. Break-down su −2.', 'Passato: tutte globali, limite 1.'], 'Dipende solo da che parte di 1 parti.'],
 ['fig', figMorti(), 'Blow-up, costante, break-down.'],
 ['err', 'Dire «g non è sublineare, quindi esplode». <b>u·log u</b> non è sublineare e non esplode: decide l’integrale.'],
 ['ricorda', ['∫ 1/g converge ⇔ esplode.', 'Il valore è il tempo.', 'Nessun muro sopra.', 'Break-down: per assurdo, con l’asintoto.', 'La striscia decide il destino.']],
 ['prova', [['u′ = e^{u}, u(0) = 0: quando esplode?', 'In t = 1.'], ['u′ = u³ da u(0) = 1?', 'Esplode in t = 1/2.'], ['u′ = −1/u, u(0) = 2: nel futuro?', 'Break-down in t = 2.']]]
] },

'l18b-3': { domanda: 'E se la pendenza dipende anche dal tempo?', pezzi: [
 ['p', 'Perdi i muri orizzontali: il segno di f(t, u) va studiato nel <b>piano</b>. Resta tutto il resto: monotonia, confronto, maggiorare e integrare.'],
 ['tab', ['autonoma', 'non autonoma'], [['zeri di g: soluzioni', 'solo se f(t, c) = 0 per <b>ogni</b> t'], ['strisce', 'regioni del piano'], ['∫ 1/g', 'non si può usare'], ['asintoto', 'si usa, ma a volte non basta']]],
 ['es', 'l’asintoto basta (da lezione)', 'u′ = t²u/(t + u), u(0) = 5, t ≥ 0.', ['u = 0 è soluzione: u > 0, e u′ ≥ 0.', 't + u ≥ u, quindi u′ ≤ t²: u ≤ 5 + t³/3. Globale.', 'Se u ≤ l: u′ ≥ 5t²/(t + l) → +∞. Impossibile.'], 'u → +∞. Nel passato incontra la retta u = −t e muore.'],
 ['p', 'Con u(0) = −5 non serve rifare i conti: se u è soluzione, lo è anche <b>v(t) = −u(−t)</b>. Il grafico si gira attorno all’origine.'],
 ['es', 'l’asintoto non basta (da lezione)', 'u′ = u/(t + u), u(0) = 5, t ≥ 0.', ['0 < u′ ≤ 1: globale, crescente.', 'Se u → l finito, u′ → 0: nessuna contraddizione.', 'Allora stimo dal basso: u′ ≥ 5/(t + l).', 'Integro: u ≥ 5 + 5·log((t + l)/l) → +∞. Assurdo.'], 'u → +∞, ma piano.'],
 ['fig', figNA(), 'u′ = u/(t + u): nel passato finisce sulla retta proibita.'],
 ['p', 'Qui la formula c’è, al contrario: <b>t = u·log(u/5)</b>. Muore in t = −5/e, proprio dove u = −t (completato da qui).'],
 ['es', 'limiti finiti (da lezione)', 'u′ = 1/(t² + u²), u(0) = 5.', ['Futuro: u ≥ 5, quindi u′ ≤ 1/(25 + t²).', 'Integro: u ≤ 5 + π/10. Limite finito.', 'Passato: u′ ≤ 1/t² lontano da 0: scende poco, limite finito.', 'u″ = −(2t + 2u·u′)/(t² + u²)² < 0 per t ≥ 0.'], 'Globale, concava nel futuro, due asintoti orizzontali.'],
 ['err', 'Prendere uno zero di f in un punto per una soluzione costante. In u′ = t − u la retta u = t annulla f, ma <b>non è</b> una soluzione: avrebbe pendenza 1.'],
 ['ricorda', ['Segno nel piano (t, u).', 'Costante solo se vale per ogni t.', 'Maggiora con una funzione di t.', 'Stima dal basso se u′ → 0.', 'Cerca simmetrie.']],
 ['prova', [['u′ = t·u: u = 0 è soluzione?', 'Sì, per ogni t.'], ['u′ = e^{−t}·sen u, nel futuro: può esplodere?', 'No: |u′| ≤ e^{−t}, che ha integrale finito.'], ['E ha limite finito?', 'Sì: è monotona e limitata.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
