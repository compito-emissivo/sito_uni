/* Teoria del Blocco 1 di fisica · capitolo 2 (moto in una dimensione). Fonti e regole: vedi teoria.js. Libro delle lezioni p. 33-47. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, G = T.grafico;
var intg = function (a, b) { return '∫<sub>' + a + '</sub><sup>' + b + '</sup> '; };

function figAndata() {
 return G({ alt: 'Grafico di x in funzione di t: sale fino a 9 metri a 3 secondi, poi torna indietro fino a 5 metri a 5 secondi.', x: [0, 5.6, 't (s)'], y: [0, 11, 'x (m)'], h: 240, tx: [[3, '3'], [5, '5']], ty: [[5, '5'], [9, '9']], curve: [{ f: function (t) { return 6 * t - t * t; }, da: 0, a: 5 }], seg: [[0, 9, 3, 9, C.mu, 1], [0, 5, 5, 5, C.mu, 1], [0, 0, 5, 5, C.s, 1]], punti: [[3, 9, C.d], [5, 5, C.s]], testi: [[3, 9.7, 'si ferma e si gira', { a: 'middle', c: C.d }], [2.9, 1.7, 'pendenza = v_{med}', { c: C.s }]] });
}
function figTangente() {
 var f = function (t) { return 5 * t * t; };
 return G({ alt: 'Parabola x uguale 5 t al quadrato. Una secante fra t uguale 2 e t uguale 3,5 e, più bassa, la tangente in t uguale 2.', x: [0, 4, 't (s)'], y: [0, 70, 'x (m)'], h: 230, tx: [[2, '2']], ty: [[20, '20']], curve: [{ f: f, da: 0, a: 3.6 }], seg: [[1.35, 2.1, 3.7, 66.75, C.s, 1], [1.1, 2, 3.7, 54, C.d]], punti: [[2, 20, C.d], [3.5, 61.25, C.s]], testi: [[2.05, 58, 'secante', { c: C.s, a: 'middle' }], [3.2, 30, 'tangente', { c: C.d, a: 'middle' }]] });
}
function figArea() {
 var f = function (t) { return 2 + 0.5 * t * t; }, R = [], i, n = 8, d = 4 / n; for (i = 0; i < n; i++) (function (q) { R.push({ f: function () { return q; }, da: i * d, a: (i + 1) * d, c: i % 2 ? C.p : C.d }); })(f(i * d));
 return G({ alt: 'Curva v di t con sotto otto rettangoli stretti: la somma delle loro aree è lo spostamento.', x: [0, 4.6, 't'], y: [0, 11, 'v'], h: 210, tx: [[0, 't_0'], [4, 't']], aree: R, curve: [{ f: f, da: 0, a: 4 }], testi: [[0.35, 7.2, 'ogni striscia: v · dt', {}], [0.35, 5.6, 'tutte insieme: Δx', { b: 1 }]] });
}
function figSmorzato() {
 return [G({ w: 330, h: 180, titolo: 'Velocità con a = −kv', alt: 'La velocità parte da 12 metri al secondo e scende sempre più piano senza toccare lo zero.', x: [0, 9, 't (s)'], y: [0, 14, 'v (m/s)'], tx: [[2, '2'], [4, '4'], [6, '6'], [8, '8']], ty: [[12, '12'], [4.4, '4,4']], curve: [{ f: function (t) { return 12 * Math.exp(-t / 2); }, da: 0, a: 8.5 }], seg: [[0, 4.415, 2, 4.415, C.mu, 1], [2, 0, 2, 4.415, C.mu, 1]] }),
  G({ w: 330, h: 180, titolo: 'Posizione', alt: 'La posizione cresce e si avvicina a 24 metri senza superarli.', x: [0, 9, 't (s)'], y: [0, 28, 'x (m)'], tx: [[2, '2'], [4, '4'], [6, '6'], [8, '8']], ty: [[24, '24']], curve: [{ f: function (t) { return 24 * (1 - Math.exp(-t / 2)); }, da: 0, a: 8.5, c: C.s }], seg: [[0, 24, 8.6, 24, C.mu, 1]] })];
}
function figLancio() {
 return [G({ w: 330, h: 180, titolo: 'Quota', alt: 'Quota in funzione del tempo: parte da 10 metri, arriva a 21,5 a 1,53 secondi, tocca terra a 3,62 secondi.', x: [0, 4.2, 't (s)'], y: [0, 26, 'y (m)'], tx: [[1.53, '1,53'], [3.62, '3,62']], ty: [[10, '10'], [21.5, '21,5']], curve: [{ f: function (t) { return 10 + 15 * t - 4.905 * t * t; }, da: 0, a: 3.621 }], seg: [[0, 21.47, 1.53, 21.47, C.mu, 1], [1.53, 0, 1.53, 21.47, C.mu, 1]], punti: [[1.53, 21.47, C.d]] }),
  G({ w: 330, h: 190, titolo: 'Velocità', sx: 44, alt: 'Velocità in funzione del tempo: una retta che scende da più 15 a meno 20,5 e passa per zero a 1,53 secondi.', x: [0, 4.2, 't (s)'], y: [-24, 20, 'v (m/s)'], tx: [[1.53, '1,53'], [3.62, '3,62']], ty: [[15, '15'], [0, '0'], [-20.5, '−20,5']], curve: [{ f: function (t) { return 15 - 9.81 * t; }, da: 0, a: 3.621, c: C.s }], seg: [[0, 0, 4.1, 0, C.mu, 1]], punti: [[1.53, 0, C.d]], testi: [[1.75, 3, 'v = 0, ma la pendenza no', { c: C.d }]] })];
}
var pz = { x: function (t) { return t < 2 ? 1.5 * t * t : t < 5 ? 6 * t - 6 : 24 + 6 * (t - 5) - 1.5 * (t - 5) * (t - 5); }, v: function (t) { return t < 2 ? 3 * t : t < 5 ? 6 : 6 - 3 * (t - 5); } };
function figTre() {
 var X = [0, 8.7, 't (s)'], tx = [[2, '2'], [5, '5'], [7, '7'], [8, '8']];
 return [G({ h: 190, titolo: 'x(t): la pendenza è v', alt: 'Posizione: curva verso l’alto fino a 2 secondi, retta fino a 5, poi curva verso il basso con massimo 30 metri a 7 secondi.', x: X, y: [0, 36, 'x (m)'], tx: tx, ty: [[6, '6'], [24, '24'], [30, '30']], curve: [{ f: pz.x, da: 0, a: 8 }], punti: [[7, 30, C.d]], seg: [[0, 30, 7, 30, C.mu, 1]] }),
  G({ h: 190, titolo: 'v(t): pendenza a, area Δx', alt: 'Velocità: sale da 0 a 6 in 2 secondi, resta 6 fino a 5, poi scende e a 8 secondi vale meno 3.', x: X, y: [-4, 8, 'v (m/s)'], tx: tx, ty: [[6, '6'], [0, '0'], [-3, '−3']], aree: [{ f: pz.v, g: function () { return 0; }, da: 0, a: 7, c: C.ok }, { f: pz.v, g: function () { return 0; }, da: 7, a: 8, c: C.rv }], curve: [{ f: pz.v, da: 0, a: 8, c: C.s }], seg: [[0, 0, 8.6, 0, C.mu, 1]], testi: [[3.5, 2.4, 'area +30', { a: 'middle' }]] }),
  G({ h: 170, titolo: 'a(t): l’area è Δv', alt: 'Accelerazione a gradini: 3 fino a 2 secondi, 0 fino a 5, meno 3 fino a 8.', x: X, y: [-5, 5, 'a (m/s²)'], tx: tx, ty: [[3, '3'], [0, '0'], [-3, '−3']], seg: [[0, 0, 8.6, 0, C.mu, 1], [0, 3, 2, 3, C.p], [2, 3, 2, 0, C.p, 1], [2, 0, 5, 0, C.p], [5, 0, 5, -3, C.p, 1], [5, -3, 8, -3, C.p]] })];
}
function figTangenza() {
 var A = function (t) { return 30 * t - 2 * t * t; };
 return G({ h: 250, alt: 'Posizione nel tempo. La retta del camion parte da 12,5 metri e la parabola dell’auto la tocca in un solo punto, a 2,5 secondi, con la stessa pendenza.', x: [0, 5.4, 't (s)'], y: [0, 125, 'x (m)'], sx: 40, tx: [[2.5, '2,5']], ty: [[12.5, '12,5'], [62.5, '62,5']], curve: [{ f: A, da: 0, a: 5, c: C.p }, { f: function (t) { return 12.5 + 20 * t; }, da: 0, a: 5, c: C.s }], punti: [[2.5, 62.5, C.d]], seg: [[2.5, 0, 2.5, 62.5, C.mu, 1]], testi: [[4.3, 113, 'camion', { c: C.s, a: 'end' }], [4.2, 78, 'auto', { c: C.p }], [2.75, 44, 'si sfiorano:', {}], [2.75, 34, 'stessa x e stessa v', {}]] });
}
function figEulero() {
 var e = function (k) { return function (t) { return 12 * Math.exp(-k * t); }; }, P = [12, 6, 3, 1.5, 0.75], S = [], i; for (i = 0; i < 4; i++) S.push([i, P[i], i + 1, P[i + 1], C.s, 1]);
 return G({ h: 230, alt: 'La curva vera della velocità e la spezzata di Eulero con passo 1 secondo, che le sta sempre sotto: 12, 6, 3, 1,5, 0,75.', x: [0, 4.6, 't (s)'], y: [0, 14, 'v (m/s)'], tx: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], ty: [[12, '12'], [6, '6'], [3, '3']], curve: [{ f: e(0.5), da: 0, a: 4.3 }], seg: S, punti: P.map(function (y, k) { return [k, y, C.s]; }), testi: [[1.3, 8.2, 'curva vera', { c: C.p }], [2.2, 4.9, 'Eulero sta sotto', { c: C.s }]] });
}

SITO.teoria('fisica', 'b1', {
'c2': { filo: 'Qui il corpo è un punto e si muove su una retta. Tutto il capitolo è una sola catena: <b>posizione, velocità, accelerazione</b>. Verso destra si deriva, verso sinistra si integra. Se lo vedi così, le «formule del moto» non sono più da imparare: sono il caso in cui l’integrale viene facile. Segue le lezioni (libro, p. 33–47).' },

'c2-1': { domanda: 'Vai a trovare un amico a 100 all’ora e torni a 50. Qual è la media? E la velocità media?', pezzi: [
 ['p', 'Due sorprese: la media <b>non è 75 km/h</b>, e la velocità media è <b>zero</b>. La fisica usa «velocità» e «rapidità» per due cose diverse, e qui si vede perché.'],
 ['h', 'Spostamento e strada fatta'],
 ['p', 'Metti un asse lungo la retta, con origine e verso scelti da te. La posizione è x. Lo <b>spostamento</b> è Δx = x₂ − x₁: conta solo dove parti e dove arrivi, e ha un segno. La <b>distanza percorsa</b> s è quella del contachilometri: non torna mai indietro.'],
 ['fig', figAndata(), 'x = 6t − t². Il punto arriva a 9 m, si gira e a 5 s è a 5 m. Spostamento: 5 m. Strada: 9 metri di andata più 4 di ritorno.'],
 ['p', 'Una x negativa non vuol dire niente di strano: sei dall’altra parte dell’origine. E una velocità negativa vuol dire che vai verso le x più piccole.'],
 ['h', 'Due medie diverse'],
 ['f', 'v_{med} = ' + fr('Δx', 'Δt') + '<br>rapidità media = ' + fr('s', 'Δt'), [['Δx', 'spostamento, con segno'], ['s', 'strada percorsa, sempre ≥ 0'], ['Δt', 'tutto il tempo, soste comprese']]],
 ['es', 'andata e ritorno (numeri inventati)', '100 km di andata a 100 km/h, poi 100 km di ritorno a 50 km/h. Rapidità media e velocità media?', [
  'Tempi: 1 h all’andata, 2 h al ritorno. In tutto 3 h.',
  'Strada: 200 km. Rapidità media: 200/3 = 66,7 km/h.',
  'Spostamento: 0, sei tornato a casa. Velocità media: 0.'],
  '66,7 km/h e 0. Non viene 75 perché alla velocità bassa ci passi più tempo.'],
 ['idea', 'La media delle velocità è giusta solo se i <b>tempi</b> sono uguali, oppure se l’accelerazione è costante. Se sono uguali gli spazi, no. Nel dubbio torna alla definizione: strada totale diviso tempo totale.'],
 ['h', 'La velocità in un istante'],
 ['p', 'La media sul viaggio non dice a quanto andavi passando davanti all’autovelox. Allora fai la media su un intervallo piccolo, poi più piccolo, e guardi dove va. Con x = 5t², attorno a t = 2 s:'],
 ['tab', ['Intervallo', 'Δx / Δt'], [['da 2 a 3 s', '25 m/s'], ['da 2 a 2,1 s', '20,5 m/s'], ['da 2 a 2,01 s', '20,05 m/s'], ['quando Δt va a zero', '<b>20 m/s</b>']]],
 ['fig', figTangente(), 'La media è la pendenza della secante. Avvicinando i due punti la secante diventa la tangente, e la pendenza diventa la velocità istantanea.'],
 ['f', 'v = ' + fr('dx', 'dt') + ' = ẋ &nbsp; a = ' + fr('dv', 'dt') + ' = ẍ', [['v', 'quanto in fretta cambia la posizione (m/s)'], ['a', 'quanto in fretta cambia la velocità (m/s²)'], ['il punto sopra', 'derivata rispetto al tempo; due punti, derivata seconda']]],
 ['p', 'La strada vera si ottiene contando tutti i pezzetti come positivi: s = ∫ |v| dt. Lo spostamento invece è ∫ v dt, e i tratti all’indietro si sottraggono.'],
 ['es', 'quanta strada ha fatto (numeri inventati)', 'x = 6t − t² (metri e secondi). Fra 0 e 5 s: spostamento, strada, le due medie.', [
  'Velocità: v = 6 − 2t. Si annulla a t = 3 s: lì si gira.',
  'Posizioni: x(0) = 0, x(3) = 18 − 9 = 9, x(5) = 30 − 25 = 5.',
  'Spostamento: 5 m. Strada: 9 + 4 = 13 m.',
  'Velocità media: 5/5 = 1 m/s. Rapidità media: 13/5 = 2,6 m/s.'],
  'Prima cerca dove v = 0, poi spezza lì. Senza quel passaggio la strada viene sbagliata.'],
 ['err', 'Calcolare la strada come x(finale) − x(iniziale). Vale solo se il corpo non si gira mai. Domanda da farsi sempre: <b>v cambia segno nell’intervallo?</b>'],
 ['int', 'Il libro delle lezioni parla di «spazio totale percorso» (p. 34) senza definire la rapidità media. Il Tipler la chiama «average speed» e i tuoi appunti rapidità media: strada diviso tempo, mai negativa.'],
 ['ricorda', ['Differenza fra posizione, spostamento e strada percorsa.', 'Quando velocità media e rapidità media coincidono.', 'Come si passa dalla media all’istantanea, con le parole e sul grafico.', 'Perché si cerca l’istante in cui v = 0.']],
 ['prova', [
  ['La velocità media può essere zero se il corpo non è mai fermo?', 'Quasi: su un giro completo sì, basta tornare al punto di partenza. Però su una retta, per tornare indietro, un istante con v = 0 ci deve essere.'],
  ['La rapidità media può essere più piccola del modulo della velocità media?', 'No. La strada è sempre maggiore o uguale allo spostamento in valore assoluto.'],
  ['Metà del <b>tempo</b> a 100 km/h e metà a 50. Quanto fa la media?', '75 km/h: qui i tempi sono uguali, quindi la media semplice funziona.']]]
] },

'c2-2': { domanda: 'Sai l’accelerazione istante per istante. Basta per dire dove si trova il corpo?', pezzi: [
 ['p', 'No. Immagina di viaggiare da Pisa a Firenze a 100 km/h fissi e che ti chiedano dove sei alle due. Sai quanto ti sposti in dieci minuti, ma se non dici <b>dov’eri a una certa ora</b> non puoi rispondere (libro, p. 36). Con l’accelerazione i dati che mancano sono due.'],
 ['h', 'Tornare indietro nella catena'],
 ['p', 'Dalla posizione all’accelerazione si deriva: è facile. Al contrario si integra. In un tempo minuscolo dt la velocità quasi non cambia, quindi lo spostamento è v dt: una strisciolina. Le sommi tutte.'],
 ['fig', figArea(), 'Più le strisce sono strette, meno sbagli. Nel limite è l’integrale: l’area sotto v(t).'],
 ['f', 'v(t) = v₀ + ' + intg('t₀', 't') + 'a(t′) dt′<br>x(t) = x₀ + ' + intg('t₀', 't') + 'v(t′) dt′', [['v₀, x₀', 'le <b>condizioni iniziali</b>: velocità e posizione all’istante t₀'], ['t′', 'variabile che scorre da t₀ a t; il nome non conta']]],
 ['p', 'L’integrale dà la <b>variazione</b>, non il valore. Il valore di partenza lo devi mettere tu. La stessa a = −g vale per un sasso che lasci cadere e per uno che lanci in su: la differenza sta tutta in v₀.'],
 ['h', 'La domanda che decide il metodo'],
 ['p', 'Prima di scrivere qualunque cosa chiediti: <b>a dipende da che cosa?</b>'],
 ['tab', ['a dipende da', 'Che cosa fai', 'Che cosa ottieni'], [['niente (costante)', 'integri due volte', 'le formule dell’unità 3'], ['t', 'integri due volte, davvero', 'v(t), poi x(t)'], ['v', 'separi: dv/a(v) = dt', 'v(t)'], ['x', 'usi v dv = a dx', 'v in funzione di x']]],
 ['h', 'Caso a(t): non infilarla nella formula'],
 ['p', 'Sia a = kt. La tentazione è prendere ½at² e metterci kt: verrebbe ½kt³. Le dimensioni tornano pure. Controlla derivando due volte: esce 3kt, <b>il triplo</b> del dovuto.'],
 ['passi', 'Fatto bene', [
  ['v = v₀ + ' + intg('0', 't') + 'kt′ dt′ = v₀ + ½kt²', 'k esce dall’integrale, t′ no'],
  ['x = x₀ + ' + intg('0', 't') + '(v₀ + ½kt′²) dt′', 'integri la velocità appena trovata'],
  ['x = x₀ + v₀t + ' + fr('1', '6') + 'kt³', 'un sesto, non un mezzo; derivando due volte torna kt']]],
 ['h', 'Caso a(v): separare le variabili'],
 ['p', 'Un corpo in un fluido frena tanto più quanto più va forte: a = −kv. Se scrivi v = v₀ − ∫ kv dt sei fermo: sotto l’integrale c’è proprio quello che cerchi. Il trucco è portare tutta la v da una parte e il tempo dall’altra.'],
 ['passi', 'a = −kv', [
  [fr('dv', 'dt') + ' = −kv', 'la definizione di accelerazione'],
  [fr('dv', 'v') + ' = −k dt', 'v a sinistra, t a destra (serve v ≠ 0)'],
  ['ln ' + fr('v', 'v₀') + ' = −kt', 'integri fra i valori iniziali e quelli generici'],
  ['v = v₀ e^{−kt}', 'esponenziale da tutte e due le parti'],
  ['x = x₀ + ' + fr('v₀', 'k') + '(1 − e^{−kt})', 'integri ancora']]],
 ['fig', figSmorzato(), 'Con v₀ = 12 m/s e k = 0,5 s⁻¹. La velocità non arriva mai a zero, eppure la strada totale è finita: 24 m.'],
 ['p', 'Sembra un paradosso: non si ferma mai ma non supera i 24 m. Il motivo è che più rallenta, meno viene frenato: in ogni secondo fa sempre meno strada, e la somma di pezzi sempre più piccoli può restare finita. Per t grande e^{−kt} sparisce e resta v₀/k.'],
 ['es', 'due secondi dopo (numeri inventati)', 'v₀ = 12 m/s, k = 0,5 s⁻¹. Dopo 2 s: velocità e strada?', [
  'kt = 0,5 · 2 = 1, e e⁻¹ vale 0,3679.',
  'v: 12 · 0,3679 = 4,41 m/s.',
  'x: (12/0,5) · (1 − 0,3679) = 15,2 m.'],
  '4,4 m/s e 15,2 m, su un massimo di 24.'],
 ['p', 'Con lo stesso metodo si fa la <b>caduta nell’aria</b> con a = g − bv (asse verso il basso, libro p. 41). La velocità cresce finché il freno pareggia g: v_{lim} = g/b. Con b = 0,5 s⁻¹ fa 9,81/0,5 = 19,6 m/s, e dopo un tempo 1/b sei già al 63%.'],
 ['h', 'Caso a(x): eliminare il tempo'],
 ['passi', 'Da dove viene v dv = a dx', [
  ['a = ' + fr('dv', 'dt'), 'la definizione'],
  ['a = ' + fr('dv', 'dx') + ' · ' + fr('dx', 'dt') + ' = v ' + fr('dv', 'dx'), 'regola della catena: v dipende da t passando per x'],
  ['v dv = a dx', 'separi v e x'],
  ['½(v² − v₀²) = ' + intg('x₀', 'x') + 'a(x′) dx′', 'integri: il tempo è sparito']]],
 ['p', 'Per una molla, a = −ω²x: viene v² + ω²x² costante. Se riconosci qualcosa hai ragione: è la conservazione dell’energia, che ritroverai nel Blocco 5. Questa relazione vale <b>sempre</b>, non solo per a costante.'],
 ['err', 'Usare x₀ + v₀t + ½at² quando a cambia. Quella formula nasce portando a fuori dall’integrale: si può fare solo se è costante su <b>tutto</b> l’intervallo.'],
 ['idea', 'Controllo finale che costa dieci secondi: deriva due volte la x(t) che hai trovato. Deve tornare l’accelerazione di partenza. E per t = 0 devono tornare x₀ e v₀.'],
 ['ricorda', ['Perché servono due condizioni iniziali.', 'I quattro casi: da che cosa dipende a, e che cosa fai.', 'Il ricavo di v dv = a dx.', 'Perché con a = −kv la strada è finita ma il tempo no.']],
 ['prova', [
  ['Con a = −kv, di quanto cala la velocità ogni volta che passa un tempo 1/k?', 'Si divide sempre per e, circa 2,72: ne resta il 37%. Dopo 3/k ne resta il 5%.'],
  ['a = 6t, corpo fermo nell’origine a t = 0. Dove si trova a 2 s?', 'v = 3t², x = t³: a 2 s è a 8 m. Con ½at² verrebbe 24, il triplo.'],
  ['a = −kv e vuoi v in funzione di x. Quale strada è la più corta?', 'v dv = −kv dx, semplifichi v: dv = −k dx, quindi v = v₀ − k(x − x₀). Cala in linea retta, e si annulla dopo v₀/k.']]]
] },

'c2-3': { domanda: 'Lanci una palla in aria. Nel punto più alto è ferma: la sua accelerazione è zero?', pezzi: [
 ['p', 'No, è sempre 9,81 m/s² verso il basso. Se fosse zero anche lei, la palla resterebbe appesa lassù. «Ferma» dice quanto vale v; l’accelerazione dice come sta <b>cambiando</b>. Un attimo prima saliva, un attimo dopo scende: sta cambiando eccome.'],
 ['h', 'Quando a è costante'],
 ['p', 'È il caso in cui i due integrali si fanno a occhio, perché a esce fuori. Con t₀ = 0:'],
 ['f', 'v = v₀ + at<br>x = x₀ + v₀t + ½at²<br>v² = v₀² + 2a(x − x₀)<br>x − x₀ = ' + fr('v₀ + v', '2') + ' t', [['a', 'accelerazione, <b>costante</b> in tutto l’intervallo'], ['x₀, v₀', 'posizione e velocità a t = 0'], ['v, x', 'velocità e posizione all’istante t']]],
 ['p', 'Sembrano quattro, ma ne bastano due: le ultime si ottengono eliminando t oppure a. La terza è v dv = a dx integrata con a fuori. La quarta dice che, <b>se a è costante</b>, la velocità media è la media fra iniziale e finale.'],
 ['tab', ['Che cosa non sai e non ti serve', 'Formula'], [['la posizione', 'v = v₀ + at'], ['la velocità finale', 'x = x₀ + v₀t + ½at²'], ['il tempo', 'v² = v₀² + 2a(x − x₀)'], ['l’accelerazione', 'x − x₀ = ½(v₀ + v) t']]],
 ['idea', 'Non chiederti «quale formula uso?», ma «quale grandezza <b>manca</b>?». Scrivi l’elenco x₀, x, v₀, v, a, t: metti i numeri che hai, un punto di domanda su quella che cerchi, e scegli la riga senza quella che resta fuori.'],
 ['h', 'La caduta libera'],
 ['p', 'Vicino a terra, senza aria, tutti i corpi hanno la stessa accelerazione: g = 9,81 m/s² verso il basso. Prendi l’asse y <b>verso l’alto</b>: allora a = −g, e resta −g sia mentre sali sia mentre scendi. Il segno viene dall’asse, non dal moto.'],
 ['f', 'v = v₀ − gt &nbsp; y = y₀ + v₀t − ½gt²', [['g', '9,81 m/s², un numero positivo: il meno è già nella formula'], ['ipotesi', 'aria trascurabile, quote piccole rispetto al raggio della Terra']]],
 ['ul', ['In cima v = 0: tempo di salita v₀/g, altezza guadagnata v₀²/(2g).', 'Ogni quota viene attraversata due volte con la <b>stessa rapidità</b>, una in su e una in giù: lo dice v² = v₀² − 2g(y − y₀), dove il tempo non c’è.', 'Per questo salire e tornare allo stesso livello richiedono lo stesso tempo.']],
 ['es', 'dal balcone (numeri inventati)', 'Da un balcone a 10 m lanci una palla in su a 15 m/s. Quanto sale? Quando tocca terra, e a che velocità?', [
  'Asse in su, origine a terra: y₀ = 10, v₀ = 15, a = −9,81.',
  'Altezza massima (manca il tempo): 10 + 15²/(2 · 9,81) = 21,5 m.',
  'A terra y = 0: 0 = 10 + 15t − 4,905t². È di secondo grado: t = (15 ± √(225 + 196,2))/9,81.',
  'Le due radici sono 3,62 s e −0,56 s. Tengo quella positiva.',
  'Velocità: 15 − 9,81 · 3,62 = −20,5 m/s. Il meno dice che scende.'],
  '21,5 m di quota massima, 3,62 s di volo, arrivo a 20,5 m/s verso il basso.'],
 ['fig', figLancio(), 'In alto la quota, in basso la velocità. Nel punto più alto v passa per zero, ma la retta continua con la stessa pendenza: quella pendenza è a.'],
 ['p', 'E la radice −0,56 s? Non è un numero a caso: è l’istante in cui la palla sarebbe partita <b>da terra</b> per passare dal balcone proprio a 15 m/s. Matematicamente giusta, ma prima di t = 0 il tuo moto non c’era.'],
 ['h', 'Un trucco che torna spesso'],
 ['p', 'Un vaso cade davanti a una finestra e sai solo quanto ci mette a passarci (libro, p. 44). Con a costante, la velocità media su quel tratto è quella che il vaso ha <b>a metà del tempo</b>. Quindi da «2,0 m in 0,20 s» hai subito 10 m/s a metà passaggio, e da lì risali a tutto con v = gt.'],
 ['err', 'Cambiare il segno di g fra salita e discesa. L’asse lo scegli una volta sola e la formula vale per <b>tutto</b> il volo: non serve spezzarlo in cima. Altro classico: mettere −9,81 al posto di g nella formula che ha già il meno.'],
 ['ricorda', ['Le quattro relazioni e l’ipotesi sotto cui valgono.', 'Come scegli la formula guardando che cosa manca.', 'Quanto valgono v e a nel punto più alto, e perché.', 'Che cosa cambia se l’asse punta verso il basso.']],
 ['prova', [
  ['Un’auto a 20 m/s frena a 10 m/s². Quanto spazio le serve? E a 40 m/s?', 'Manca il tempo: v₀²/(2a) = 400/20 = 20 m. A 40 m/s: 1600/20 = 80 m. Velocità doppia, spazio quadruplo.'],
  ['Due palle dallo stesso balcone, una lanciata in su e una in giù, alla stessa rapidità. Quale arriva a terra più veloce?', 'Uguali. In v² = v₀² − 2g(y − y₀) il segno di v₀ sparisce. Cambia solo il tempo.'],
  ['Con l’asse verso il basso, come diventano le formule?', 'a = +g, e una palla lanciata in su ha v₀ negativa. Tempi e altezze vengono identici: il fenomeno non sa come hai disegnato l’asse.']]]
] },

'c2-4': { domanda: 'Il grafico scende. Il corpo sta scendendo, sta frenando o sta tornando indietro?', pezzi: [
 ['p', 'Dipende da <b>quale</b> grafico è. Se è x(t), sta tornando indietro. Se è v(t), l’accelerazione è negativa, ma il corpo può benissimo andare ancora avanti. La prima cosa da guardare è sempre che cosa c’è scritto sull’asse verticale.'],
 ['h', 'Pendenze in giù, aree in su'],
 ['tab', ['Grafico', 'La pendenza è', 'L’area sotto è'], [['x(t)', 'v', 'niente di utile'], ['v(t)', 'a', 'Δx (con segno)'], ['a(t)', 'nessun nome che ci serva', 'Δv (con segno)']]],
 ['p', 'È la catena di prima disegnata: derivare è leggere pendenze, integrare è contare aree. Dalle aree però ottieni solo <b>variazioni</b>: da v(t) non saprai mai x₀, ti deve essere dato.'],
 ['h', 'Un moto letto tre volte'],
 ['fig', figTre(), 'Lo stesso moto. Scorri in verticale: dove x è una retta, v è piatta e a è zero. Dove x ha il massimo (7 s), v attraversa lo zero.'],
 ['ul', ['<b>0–2 s</b>: v sale, a = 3 m/s². x(t) si piega verso l’alto.', '<b>2–5 s</b>: v costante a 6 m/s, a = 0. x(t) è una retta in salita. Il corpo <b>si muove</b>, anche se a è zero.', '<b>5–7 s</b>: a = −3 m/s², v ancora positiva. Rallenta ma va avanti.', '<b>7–8 s</b>: stessa a = −3 m/s², v negativa. Torna indietro e va sempre più forte.']],
 ['es', 'le aree (numeri inventati)', 'Dal grafico di v: spostamento e strada fra 0 e 8 s?', [
  'Da 0 a 2 s, triangolo: 2 · 6/2 = 6 m.',
  'Da 2 a 5 s, rettangolo: 3 · 6 = 18 m.',
  'Da 5 a 7 s, triangolo: 2 · 6/2 = 6 m. Fin qui sono 30 m.',
  'Da 7 a 8 s, triangolo sotto l’asse: 1 · 3/2 = 1,5 m, all’indietro.'],
  'Spostamento 30 − 1,5 = 28,5 m. Strada 30 + 1,5 = 31,5 m.'],
 ['h', 'Curva in su o in giù?'],
 ['p', 'La concavità di x(t) ti dà il <b>segno di a</b>. Se la curva è una tazza (aperta in alto), la pendenza cresce: a > 0. Se è una cupola, la pendenza cala: a < 0. Se è una retta, a = 0. Non ti serve sapere quanto vale v.'],
 ['h', '«a negativa» non vuol dire «frena»'],
 ['p', 'Il corpo va più forte quando v e a hanno lo <b>stesso segno</b>, rallenta quando hanno segno opposto. Pensa a un sasso che cade, con l’asse in su: v negativa, a negativa, e accelera eccome.'],
 ['tab', ['', 'a > 0', 'a < 0'], [['v > 0', 'avanti, sempre più forte', 'avanti, rallenta'], ['v < 0', 'indietro, rallenta', 'indietro, sempre più forte']]],
 ['f', fr('d|v|', 'dt') + ' = ' + fr('v a', '|v|'), [['d|v|/dt', 'quanto in fretta cambia la rapidità'], ['v ≠ 0', 'la formula vale se il corpo si sta muovendo']]],
 ['idea', 'v e a sono indipendenti. v = 0 con a ≠ 0: la palla in cima. a = 0 con v ≠ 0: l’auto in autostrada a velocità fissa. Sapere una non ti dice niente dell’altra.'],
 ['err', 'Leggere il grafico x(t) come se fosse il <b>disegno della strada</b>. Una x(t) a forma di collina non è una collina: il corpo va avanti e torna indietro su una retta piatta. In orizzontale c’è il tempo, non lo spazio.'],
 ['int', 'I grafici veri non hanno spigoli in v(t): vorrebbe dire un’accelerazione che cambia di colpo. Un gradino proprio in v(t) è ancora peggio: accelerazione infinita. Negli esercizi si accetta lo spigolo perché semplifica i conti.'],
 ['ricorda', ['Pendenza e area per ciascuno dei tre grafici.', 'Come si vede il segno di a dalla forma di x(t).', 'La tabella dei quattro casi v e a.', 'Che cosa non puoi leggere dal solo grafico di v.']],
 ['prova', [
  ['In un grafico x(t) due rette si incrociano. Che cosa succede in quel punto?', 'I due corpi sono nello stesso posto nello stesso istante: si incontrano. Le velocità sono diverse, perché le pendenze sono diverse.'],
  ['In un grafico v(t) due curve si incrociano. I due corpi si incontrano?', 'No, hanno solo la stessa <b>velocità</b> in quell’istante. Dove si trovano dipende dalle aree e dalle posizioni iniziali.'],
  ['v = −3 m/s e a = +2 m/s². Rallenta o accelera?', 'Segni opposti: rallenta. Dopo 1 s va a −1 m/s, dopo 1,5 s è fermo per un istante, poi riparte in avanti.']]]
] },

'c2-5': { domanda: 'Il camion davanti va più piano di te. Freni: basta che, quando ti fermi, lui sia più avanti?', pezzi: [
 ['p', 'No, e questo è il tranello più bello del capitolo. Potresti averlo già <b>tamponato</b> prima, e il calcolo con le posizioni finali non se ne accorgerebbe: sulla carta i due punti si attraversano, e poi il camion ti ripassa davanti. Per non sbagliare serve la domanda giusta.'],
 ['h', 'Moti a tratti: la staffetta'],
 ['p', 'Se l’accelerazione cambia, spezza il moto. In ogni tratto a è costante e le formule valgono. Il passaggio di consegne è semplice: <b>posizione e velocità finali di un tratto sono quelle iniziali del successivo</b>. E in ogni tratto conviene far ripartire il cronometro da zero.'],
 ['es', 'la metropolitana (numeri inventati)', 'Accelera a 1,2 m/s² per 10 s, va costante per 30 s, frena a 1,5 m/s² fino a fermarsi. Quanto distano le due stazioni?', [
  'Tratto 1: velocità finale 1,2 · 10 = 12 m/s. Strada ½ · 1,2 · 10² = 60 m.',
  'Tratto 2: 12 · 30 = 360 m.',
  'Tratto 3: si ferma in 12/1,5 = 8 s. Strada 12 · 8/2 = 48 m, perché la media fra 12 e 0 è 6.',
  'Totale: 60 + 360 + 48 = 468 m in 48 s.'],
  '468 m. Dal grafico di v è un trapezio: (48 + 30) · 12/2 = 468, stesso risultato in una riga.'],
 ['h', 'Due corpi: scrivi due leggi orarie'],
 ['p', 'Un solo asse, una sola origine e <b>un solo cronometro</b> per tutti e due. Poi «si incontrano» si traduce in x_1(t) = x_2(t). Se uno parte dopo, nella sua legge il tempo è t meno il ritardo.'],
 ['h', 'L’inseguimento'],
 ['p', 'Tu vai a v₀, il camion a V costante più piccola, e la distanza all’inizio è d. Freni con decelerazione b. Finché sei più veloce di lui la distanza cala; quando sei più lento ricresce. Il momento peggiore è quello in mezzo: <b>quando le due velocità sono uguali</b>.'],
 ['passi', 'La distanza di sicurezza', [
  ['v₀ − bt* = V', 'istante in cui le velocità sono uguali'],
  ['t* = ' + fr('v₀ − V', 'b'), 'il momento peggiore'],
  ['distanza minima = d − ' + fr('(v₀ − V)²', '2b'), 'sostituisci t* nella differenza delle posizioni'],
  ['d > ' + fr('(v₀ − V)²', '2b'), 'condizione per non toccarsi']]],
 ['fig', figTangenza(), 'Il caso limite: la parabola dell’auto sfiora la retta del camion. Nel contatto hanno la stessa posizione e la stessa pendenza, cioè la stessa velocità.'],
 ['es', 'quanto spazio serve (numeri inventati)', 'Vai a 30 m/s, il camion a 20 m/s, freni a 4 m/s². Distanza minima iniziale?', [
  'Velocità uguali dopo (30 − 20)/4 = 2,5 s.',
  'In quel tempo tu fai 30 · 2,5 − 2 · 2,5² = 62,5 m, il camion 20 · 2,5 = 50 m.',
  'La differenza, 12,5 m, è lo spazio che devi avere. Con la formula: 10²/(2 · 4) = 12,5 m.',
  'Se reagisci dopo 0,8 s, in quel tempo ti avvicini ancora di 10 · 0,8 = 8 m: ne servono 20,5.'],
  '12,5 m con riflessi perfetti, 20,5 m con 0,8 s di reazione.'],
 ['p', 'Adesso prova il ragionamento sbagliato: ti fermi dopo 7,5 s e 112,5 m, mentre il camion ne ha fatti 150. È «più avanti» anche partendo a un metro da te! Eppure lo avresti preso in pieno.'],
 ['h', 'Mettersi sul camion'],
 ['p', 'C’è una strada più corta: guarda tutto <b>dal camion</b>. Lui è fermo, tu arrivi a v₀ − V = 10 m/s e freni a 4. Quanto ti serve per fermarti? 10²/(2 · 4), una riga. Se il riferimento si muove a velocità costante V e le origini coincidono a t = 0:'],
 ['f', 'x′ = x − Vt &nbsp; v′ = v − V &nbsp; a′ = a', [['x, v, a', 'visti da terra'], ['x′, v′, a′', 'visti da chi si muove a velocità V'], ['a′ = a', 'vale perché V è <b>costante</b>: derivandola dà zero']]],
 ['p', 'Se invece il riferimento accelera, a′ non è più a. In un ascensore che accelera verso l’alto con A, un bullone che si stacca dal soffitto cade rispetto alla cabina con g + A: il pavimento gli va incontro. Tempo di caduta √(2h/(g + A)).'],
 ['idea', 'Quando ci sono due corpi chiediti: <b>da chi conviene guardare?</b> Spesso uno dei due si ferma e il problema diventa con un corpo solo.'],
 ['err', 'Prolungare la frenata oltre l’arresto. La parabola x = v₀t − ½bt² dopo il vertice torna indietro, ma un’auto con il freno premuto resta ferma. Ogni soluzione t va controllata: <b>è dentro l’intervallo in cui la formula vale?</b>'],
 ['ricorda', ['Che cosa si passano due tratti consecutivi.', 'Perché il minimo della distanza è quando le velocità sono uguali.', 'Che aspetto ha il caso limite sul grafico.', 'Che cosa cambia e che cosa no guardando da un riferimento in moto uniforme.']],
 ['prova', [
  ['Il camion parte da fermo e accelera mentre tu freni. La condizione cambia?', 'L’idea no: velocità uguali e posizioni uguali nel caso limite. Cambia il conto: visto dal camion ti avvicini a v₀ e «freni» a b + A, quindi serve d > v₀²/(2(b + A)) (libro, p. 46).'],
  ['Se il camion va più forte di te, che distanza ti serve?', 'Nessuna in particolare: la distanza cresce da subito. La formula con il quadrato darebbe un numero positivo, ma l’istante t* sarebbe negativo, quindi non vale.'],
  ['Una barca perde un salvagente e se ne accorge dopo 10 minuti. Torna indietro: quanto ci mette, se la corrente è uniforme?', 'Altri 10 minuti. Visto dall’acqua il salvagente è fermo e la barca si allontana e torna alla stessa rapidità. La corrente non conta.']]]
] },

'c2-6': { domanda: 'E se l’integrale non si sa fare?', pezzi: [
 ['p', 'Si fa a passi, come un computer. Anzi, è quello che succede quasi sempre fuori dagli esercizi: l’attrito vero dell’aria, i razzi, le orbite. L’idea però è la più semplice del capitolo: <b>in un tempo abbastanza corto, niente fa in tempo a cambiare</b>.'],
 ['h', 'Il metodo di Eulero'],
 ['p', 'Dividi il tempo in passetti Δt. All’inizio di ogni passo conosci v e x, e quindi puoi calcolare a. Fai finta che per tutto il passo restino così, e avanzi:'],
 ['f', 'v_{n+1} = v_n + a_n Δt<br>x_{n+1} = x_n + v_n Δt', [['n', 'numero del passo'], ['a_n', 'accelerazione calcolata con i valori <b>all’inizio</b> del passo'], ['Δt', 'durata del passo, la scegli tu'], ['v_0, x_0', 'le condizioni iniziali: servono anche qui']]],
 ['p', 'È la definizione di derivata letta al contrario: se dv/dt = a, allora per un Δt piccolo Δv è circa a Δt. Sono le strisce dell’integrale, prese una alla volta.'],
 ['es', 'a mano (numeri inventati)', 'a = −0,5 v, con v₀ = 12 m/s e x₀ = 0. Passo Δt = 1 s, fino a 4 s.', [
  'Passo 1: a = −0,5 · 12 = −6. Quindi v = 12 − 6 = 6, e x = 0 + 12 = 12. Per x ho usato la v <b>vecchia</b>.',
  'Passo 2: a = −0,5 · 6 = −3. v = 6 − 3 = 3, x = 12 + 6 = 18.',
  'Passo 3: a = −1,5. v = 1,5, x = 18 + 3 = 21.',
  'Passo 4: a = −0,75. v = 0,75, x = 21 + 1,5 = 22,5.'],
  'Dopo 4 s: v = 0,75 m/s, x = 22,5 m.'],
 ['p', 'Questo caso lo sappiamo risolvere (unità 2), quindi possiamo dare il voto al metodo. I valori veri sono 12 · 0,1353 = 1,62 m/s e 20,8 m. Ci siamo andati vicino, ma non tanto.'],
 ['fig', figEulero(), 'Ogni pezzo parte con la pendenza giusta per quel punto, poi tira dritto mentre la curva vera si piega. Da lì viene l’errore.'],
 ['h', 'Passi più corti, errore più piccolo'],
 ['tab', ['Δt', 'passi', 'v a 4 s', 'errore'], [['1 s', '4', '0,750', '0,874'], ['0,5 s', '8', '1,201', '0,423'], ['0,25 s', '16', '1,417', '0,207'], ['0,125 s', '32', '1,521', '0,103'], ['valore vero', '', '1,624', '']]],
 ['p', 'Guarda l’ultima colonna: ogni volta che dimezzi il passo l’errore <b>circa si dimezza</b>. Per questo si dice che Eulero è del primo ordine. Paghi il doppio dei conti per avere metà dell’errore: è semplice, non è furbo.'],
 ['idea', 'E se il valore vero non lo conosci? Rifai il conto con Δt dimezzato e confronta. Se le cifre che ti interessano non cambiano più, il passo è abbastanza corto. È così che si controlla davvero una simulazione.'],
 ['h', 'Dove serve sul serio'],
 ['p', 'Prendi un paracadutista: la resistenza dell’aria va circa con il quadrato della velocità, a = g − cv². Si può ancora risolvere a mano, ma con fatica. Se in più l’aria diventa più densa scendendo, a mano non se ne esce. Con Eulero cambi <b>una riga</b>, quella che calcola a, e il resto è identico.'],
 ['err', 'Aggiornare prima v e poi usare la v <b>nuova</b> per x. Nel metodo di Eulero degli appunti a_n e v_n sono tutti e due i valori a inizio passo. Con la v nuova ottieni un altro metodo (esiste, e a volte va meglio), ma i numeri non combaciano con quelli dell’esercizio.'],
 ['int', 'C’è un limite anche dall’altra parte: con un passo troppo lungo il risultato può essere assurdo. In questo esempio con Δt = 2 s hai a Δt = −0,5 · 12 · 2 = −12: il corpo si ferma di colpo al primo passo. Con Δt = 3 s andrebbe addirittura all’indietro.'],
 ['ricorda', ['Le due righe del metodo e che cosa si suppone costante.', 'Da quale definizione vengono.', 'Come si controlla l’errore senza conoscere la soluzione.', 'Perché servono ancora le condizioni iniziali.']],
 ['prova', [
  ['Se a è costante, Eulero dà la v giusta? E la x?', 'La v sì, esatta: cambia davvero in linea retta. La x no: in ogni passo manca il pezzetto ½aΔt², perché v cresce anche dentro il passo.'],
  ['Con Δt = 0,1 s l’errore è 0,08. Che cosa ti aspetti con 0,05 s?', 'Circa 0,04: passo a metà, errore a metà.'],
  ['Nel grafico Eulero sta sotto la curva vera. Succede sempre?', 'No. Succede perché la curva è una tazza: la tangente le sta sotto. Se la curva fosse una cupola, Eulero starebbe sopra.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
