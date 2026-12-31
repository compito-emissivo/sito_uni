/* Teoria del Blocco 3 di Fisica II (potenziale ed energia). Traccia: Tipler–Mosca cap. 23; testi, esempi e figure sono nostri. Figure con materie/analisi_ii/core/disegni.js.
 * Ogni risultato è ricalcolato in tests/dati_fisica_ii_b3_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, C = T.C, D = g.DisII, M = Math, S = M.sin, K = M.cos, PI = M.PI, R3 = C.no || C.s;
function cer(x, y, r, c, w, tr, a, b) { return { p: function (t) { return [x + r * K(t), y + r * S(t)]; }, a: a || 0, b: b || 2 * PI, c: c || C.mu, w: w || 2, tr: tr }; }
function graf(o) { o.w = 335; o.h = o.h || 200; return D.piano(o); }
function figPercorsi() { return D.piano({ w: 335, x: [-0.4, 6.2], y: [-0.5, 3.3], assi: false, alt: 'Un campo uniforme verso destra e due percorsi da A a B: uno diretto, uno con una deviazione. Il lavoro è lo stesso.', fre: [0.1, 0.8, 1.5, 2.2, 2.9].map(function (y) { return [0, y, 5.8, y, C.p]; }), curve: [{ p: function (t) { return [1 + 3.5 * t, 0.45 + 1.4 * t]; }, a: 0, b: 1, c: C.s, w: 3 }, { p: function (t) { return t < 0.5 ? [1, 0.45 + 2.8 * t] : [1 + 7 * (t - 0.5), 1.85]; }, a: 0, b: 1, c: C.ok, w: 3, tr: 1 }], punti: [[1, 0.45, C.s], [4.5, 1.85, C.s]], testi: [[0.65, 0.38, 'A', { b: 1, a: 'middle' }], [4.85, 1.78, 'B', { b: 1, a: 'middle' }]] }); }
function figVE() { return graf({ x: [-0.4, 5.2], y: [-0.25, 2.6], tx: [[1, 'a'], [2, '2a'], [4, '4a']], nx: 'r', ny: 'V, E', alt: 'Potenziale e campo di una carica positiva in funzione della distanza: il campo cala più in fretta.', curve: [{ f: function (r) { return 2 / r; }, a: 0.8, b: 5, c: C.s, w: 3 }, { f: function (r) { return 2 / r / r; }, a: 0.89, b: 5, c: C.p, w: 3, tr: 1 }], testi: [[2.2, 1.2, 'V: metà a distanza doppia', { c: C.s }], [2.75, 0.37, 'E: 1/4', { c: C.p }]] }); }
function figMappa() { var q = [[-1.3, 1], [1.3, -1]]; function V(x, y) { return q.reduce(function (s, c) { return s + c[1] / M.hypot(x - c[0], y); }, 0); } return D.piano({ w: 335, x: [-3.4, 3.4], y: [-2.2, 2.2], assi: false, alt: 'Equipotenziali di una carica positiva e di una negativa: fitte vicino alle cariche e fra le due. Le frecce del campo le attraversano ad angolo retto.', liv: [{ f: V, v: [0.2, 0.4, 0.7, 1.2], c: R3, w: 1.6 }, { f: V, v: [-0.2, -0.4, -0.7, -1.2], c: C.d, w: 1.6 }], seg: [[0, -2.1, 0, 2.1, C.mu]], fre: [[-0.75, 0, 0.75, 0, C.p], [-1.55, 0.62, -1.86, 1.3, C.p], [1.86, 1.3, 1.55, 0.62, C.p], [-1.55, -0.62, -1.86, -1.3, C.p], [1.86, -1.3, 1.55, -0.62, C.p]], curve: [cer(-1.3, 0, 0.13, R3, 6), cer(1.3, 0, 0.13, C.d, 6)], testi: [[0.12, 1.8, 'V = 0', {}], [-1.32, -0.42, '+', { b: 1, a: 'middle' }], [1.32, -0.42, '−', { b: 1, a: 'middle' }]] }); }
function figAnello() { return D.piano({ w: 335, h: 190, x: [-1.6, 5.4], y: [-1.55, 1.75], assi: false, alt: 'Un anello visto di lato e un punto sull’asse: tutti i pezzetti dell’anello sono alla stessa distanza dal punto.', seg: [[-1.2, 0, 5.1, 0, C.mu], [0, 1.2, 4, 0, C.ok], [0, -1.2, 4, 0, C.ok, 1], [0, 0, 0, 1.2, C.mu, 1]], curve: [{ p: function (t) { return [0.32 * K(t), 1.2 * S(t)]; }, a: 0, b: 2 * PI, c: C.s, w: 4 }], punti: [[4, 0, C.p]], testi: [[2.1, 0.82, '√(z² + R²)', { c: C.ok }], [-0.62, 0.5, 'R', { a: 'middle' }], [2, -0.32, 'z', { a: 'middle' }], [4, 0.28, 'P', { b: 1, a: 'middle' }], [0.12, 1.42, 'dq', { c: C.s }]] }); }
function figFilo() { return graf({ x: [-0.4, 5.3], y: [-1.75, 1.6], tx: [[1, 'r₀'], [2, '2r₀'], [4, '4r₀']], nx: 'r', ny: 'V', alt: 'Potenziale di un filo positivo: zero in r₀, positivo più vicino, negativo più lontano, senza un valore limite.', curve: [{ f: function (r) { return -M.log(r); }, a: 0.23, b: 5.1, c: C.s, w: 3 }], punti: [[1, 0, C.ok], [2, -M.log(2), C.p], [4, -M.log(4), C.p]], testi: [[1.15, 0.42, 'zero scelto da te', { c: C.ok }], [2.4, -0.6, '−(λ/2πε₀) ln 2', { c: C.p }], [2.0, -1.52, 'il doppio, a 4r₀', { c: C.p }]] }); }
function figSfere() { return graf({ h: 215, x: [-0.4, 3.6], y: [-0.2, 1.8], tx: [[1, 'R'], [2, '2R'], [3, '3R']], nx: 'r', ny: 'V', alt: 'Potenziale di un guscio e di una sfera piena con la stessa carica: uguali fuori; dentro il guscio è costante, la sfera piena arriva a tre mezzi nel centro.', curve: [{ f: function (r) { return 1 / r; }, a: 1, b: 3.5, c: C.s, w: 3 }, { f: function (r) { return 1.5 - r * r / 2; }, a: 0, b: 1, c: C.s, w: 3 }, { f: function () { return 1; }, a: 0, b: 1, c: C.p, w: 3, tr: 1 }], seg: [[1, 0, 1, 1, C.mu, 1]], testi: [[0.7, 1.45, 'sfera piena: 3kQ/(2R) nel centro', { c: C.s }], [0.1, 0.8, 'guscio:', { c: C.p }], [0.1, 0.62, 'kQ/R', { c: C.p }], [1.9, 0.68, 'fuori: kQ/r']] }); }
function figEnergia() { return graf({ h: 215, x: [-3.3, 3.5], y: [-0.25, 1.75], tx: [[-2, '−b'], [2, 'b']], nx: 'x', ny: 'U', alt: 'Energia potenziale di una carica positiva fra due fili: una collina con la cima nell’origine. Con energia totale più bassa della cima la particella torna indietro.', curve: [{ f: function (x) { return 1.35 - 0.5 * M.log(1 + x * x); }, a: -3.2, b: 3.2, c: C.s, w: 3 }], seg: [[-3.2, 1.52, 3.2, 1.52, C.ok, 1], [0.75, 1.12, 3.2, 1.12, C.d, 1]], punti: [[0.765, 1.12, C.d]], testi: [[-3.1, 1.6, 'passa', { c: C.ok }], [1.6, 1.2, 'torna indietro', { c: C.d }], [-1.4, 0.35, 'U = qV', { c: C.s }]] }); }
function figTriangolo() { var a = [0, 0], b = [3, 0], c = [1.5, 2.6]; return D.piano({ w: 300, x: [-1, 4], y: [-0.7, 3.3], assi: false, alt: 'Tre cariche nei vertici di un triangolo: tre coppie, tre lati, tre termini.', seg: [[0, 0, 3, 0, C.ok], [0, 0, 1.5, 2.6, C.ok], [3, 0, 1.5, 2.6, C.ok]], punti: [[a[0], a[1], R3], [b[0], b[1], R3], [c[0], c[1], C.d]], testi: [[-0.4, -0.35, 'q₁', { b: 1, a: 'middle' }], [3.4, -0.35, 'q₂', { b: 1, a: 'middle' }], [1.5, 2.9, 'q₃', { b: 1, a: 'middle' }], [1.5, -0.42, 'r₁₂', { a: 'middle', c: C.ok }], [0.35, 1.45, 'r₁₃', { a: 'middle', c: C.ok }], [2.7, 1.45, 'r₂₃', { a: 'middle', c: C.ok }]] }); }

SITO.teoria('fisica_ii', 'b3', {
'e3a': { filo: 'Il campo ti dice come viene spinta una carica in ogni punto. Il potenziale ti dice quanta energia ci guadagna spostandosi. È un numero solo per ogni punto, senza direzioni: per questo i conti diventano più corti.' },
'e3b': { filo: 'Ci sono due strade per trovare V. Se conosci il campo, lo integri lungo un percorso. Se conosci le cariche, sommi i loro contributi. Qui impari a scegliere quella più corta.' },
'e3c': { filo: 'Quando un esercizio chiede una velocità, una distanza minima o un lavoro, la risposta passa quasi sempre dall’energia. Qui usi il potenziale per questo.' },

'e3a-1': { domanda: 'Che cosa vuol dire che una pila è «da 1,5 volt»?', pezzi: [
 ['p', 'Vuol dire che ogni coulomb di carica che passa da un polo all’altro scambia 1,5 joule di energia. Il <b>potenziale</b> è questo: energia per ogni unità di carica. Non dice quanta carica c’è, dice quanto «vale» spostarla.'],
 ['p', 'L’immagine giusta è una montagna. Un sasso che scende perde energia potenziale, e quanta ne perde dipende solo dal dislivello. Il potenziale fa la parte della quota. Una carica positiva, lasciata libera, scende. Una negativa va al contrario: sale.'],
 ['h', 'Dal lavoro al potenziale'],
 ['p', 'Il campo spinge una carica q con la forza qE. Se la carica va da A a B, il campo compie un lavoro. Dividi per q e ottieni un numero che dipende solo dal campo e dai due punti.'],
 ['f', 'V_A − V_B = L_{AB}/q', [['V_A, V_B', 'potenziale nei due punti, in volt (1 V = 1 J/C)'], ['L_{AB}', 'lavoro fatto dal campo da A a B, in J'], ['q', 'carica che si sposta, con il segno, in C']]],
 ['f', 'V_B − V_A = −∫_A^B E·dl', [['dl', 'pezzetto del percorso, un vettore'], ['−', 'se vai nel verso di E, il potenziale cala']]],
 ['p', 'L’<b>energia potenziale</b> della carica è U = qV. Attento ai segni: V è una proprietà del punto, U dipende anche da quale carica ci metti.'],
 ['h', 'Perché il percorso non conta'],
 ['fig', figPercorsi(), 'Due percorsi da A a B. Quando sali in verticale il campo è perpendicolare e non fa lavoro. Conta solo quanto ti sposti verso destra.'],
 ['p', 'Vale per ogni campo creato da cariche ferme, non solo per quello uniforme. È un <a href="#m/analisi_ii/b6/teoria/v6b-1">campo conservativo</a>, come il peso in Fisica I. Quindi puoi scegliere il percorso più comodo, e su un giro chiuso il lavoro è zero.'],
 ['p', 'Hanno significato solo le <b>differenze</b> di potenziale. Lo zero lo scegli tu: di solito all’infinito, o a terra nei circuiti. Se lo sposti, tutti i valori cambiano della stessa quantità e le differenze restano uguali.'],
 ['h', 'Campo uniforme'],
 ['p', 'Fra due piastre vicine il campo è uniforme. Se ti sposti di d nel verso del campo, il potenziale cala di Ed. In modulo:'],
 ['f', 'ΔV = E·d', [['d', 'spostamento misurato lungo il campo, in m'], ['E', 'campo: per questo si misura anche in V/m']]],
 ['es', 'Un elettrone fra due piastre', 'Due piastre distano 4,0 mm, con una differenza di potenziale di 200 V. Trova il campo e il lavoro del campo su un elettrone che va dalla piastra negativa a quella positiva.', ['Campo: E = 200/0,0040 = 5,0 · 10⁴ V/m, diretto dalla piastra positiva a quella negativa.', 'Per l’elettrone q = −1,60 · 10⁻¹⁹ C. Parte dal potenziale basso, V_A = 0, e arriva a V_B = 200 V.', 'L = q(V_A − V_B) = −1,60 · 10⁻¹⁹ · (0 − 200) = +3,2 · 10⁻¹⁷ J.'], 'E = 5,0 · 10⁴ V/m; L = 3,2 · 10⁻¹⁷ J, positivo: il campo accelera l’elettrone.'],
 ['err', 'Perdere il segno della carica. Un elettrone va spontaneamente verso i potenziali più alti. Scrivi sempre L = q(V_A − V_B) con q negativa e lascia che i segni facciano il loro lavoro.'],
 ['ricorda', ['V è energia per unità di carica; U = qV.', 'Nel verso di E il potenziale cala.', 'Conta solo dove parti e dove arrivi.', 'Lo zero si sceglie; le differenze no.']],
 ['prova', [['Una carica di −2 nC va da 100 V a 300 V. Lavoro del campo?', '−2 nC · (100 − 300) V = +4,0 · 10⁻⁷ J.'], ['Ti sposti perpendicolarmente a E. Quanto cambia V?', 'Non cambia.'], ['In un campo uniforme di 500 V/m ti sposti di 20 cm nel verso opposto al campo. ΔV?', '+100 V.']]]
] },

'e3a-2': { domanda: 'Per avvicinare due cariche uguali devi spingere. Dove finisce il lavoro che hai fatto?', pezzi: [
 ['p', 'Resta immagazzinato: se le lasci andare, si allontanano e lo restituiscono. Il potenziale di una carica puntiforme misura proprio quanto lavoro serve, per ogni coulomb, per arrivare da molto lontano fino a distanza r.'],
 ['p', 'Il conto è un integrale solo. Il campo è kq/r². Scendi lungo il raggio dall’infinito fino a r e ottieni kq/r.'],
 ['f', 'V = kq/r', [['q', 'carica che crea il potenziale, con il segno'], ['r', 'distanza dalla carica, sempre positiva'], ['V', 'potenziale, con lo zero all’infinito']]],
 ['p', 'Il potenziale di una carica positiva è positivo ovunque, quello di una negativa è negativo ovunque. E va come 1/r, non come 1/r².'],
 ['fig', figVE(), 'V ed E di una carica positiva. A distanza doppia V si dimezza, E diventa un quarto.'],
 ['h', 'Più cariche'],
 ['p', 'I lavori si sommano, quindi si sommano i potenziali. Sono <b>numeri con segno</b>: nessuna componente, nessun angolo.'],
 ['f', 'V(P) = kq₁/r₁ + kq₂/r₂ + …', [['r₁, r₂', 'distanze del punto P da ogni carica']]],
 ['p', 'È il motivo per cui conviene passare dal potenziale anche quando l’esercizio chiede il campo: prima V, poi le derivate. Lo vedi nella prossima unità.'],
 ['es', 'Due cariche e due punti', 'Una carica q₁ = +4,0 nC è nell’origine, una q₂ = −4,0 nC è in x = 6,0 cm. Trova V nel punto di mezzo M e nel punto A = (0, 8,0 cm).', ['In M le distanze sono uguali, 3,0 cm: V = k(4,0 − 4,0) · 10⁻⁹/0,030 = 0.', 'Da A la distanza da q₁ è 8,0 cm. Da q₂ è √(6,0² + 8,0²) = 10 cm.', 'V₁ = 8,99 · 10⁹ · 4,0 · 10⁻⁹/0,080 = 450 V.', 'V₂ = −8,99 · 10⁹ · 4,0 · 10⁻⁹/0,10 = −360 V.', 'V_A = 450 − 360 = 90 V.'], 'V_M = 0 e V_A = 90 V.'],
 ['p', 'In M il potenziale è zero ma il campo no: i due campi vanno tutti e due verso la carica negativa. <b>V = 0 non significa E = 0.</b> Se da M porti una carica all’infinito, il lavoro totale del campo è zero, anche se per strada la carica viene spinta.'],
 ['h', 'Il dipolo, da lontano'],
 ['p', 'Con lo stesso metodo trovi il potenziale del <a href="#m/fisica_ii/b1/teoria/e1b-4">dipolo</a> del blocco 1. Le due distanze differiscono di circa d cos θ e i termini 1/r si cancellano quasi del tutto.'],
 ['f', 'V = kp·cos θ/r²', [['p', 'momento di dipolo, qd'], ['θ', 'angolo fra p e la direzione del punto'], ['r', 'distanza, molto maggiore di d']]],
 ['p', 'Cala come 1/r², più in fretta di una carica sola. Sul piano di mezzo, a 90°, è zero.'],
 ['err', 'Mettere r² al denominatore, oppure sommare i potenziali come vettori con le componenti. Se nel conto di V compare un seno o un coseno, chiediti da dove viene: di solito non serve.'],
 ['ricorda', ['V = kq/r, con il segno di q.', 'Più cariche: somma di numeri.', 'V = 0 non vuol dire E = 0, e viceversa.', 'Lo zero qui è all’infinito.']],
 ['prova', [['Quattro cariche nei vertici di un quadrato: +q, −q, +q, −q. V nel centro?', 'Zero: stesse distanze, somma zero.'], ['A 10 cm da una carica V = 90 V. A 30 cm?', '30 V.'], ['Due cariche +q distano 2a. V nel punto di mezzo?', '2kq/a. Il campo lì è zero.']]]
] },

'e3a-3': { domanda: 'Se hai una mappa con le quote, sai dire dove l’acqua scende più in fretta?', pezzi: [
 ['p', 'Sì: dove le curve di livello sono più fitte, e nella direzione che le taglia ad angolo retto. Con il potenziale è identico. Le curve di livello diventano <b>superfici equipotenziali</b> e la discesa più ripida è il campo.'],
 ['h', 'Il campo è la pendenza, cambiata di segno'],
 ['p', 'Per uno spostamento piccolo lungo x, il potenziale cambia di dV = −Eₓ dx. Quindi Eₓ è la derivata di V rispetto a x, con il segno meno. Lo stesso per y e z. Tutto insieme è il <a href="#m/analisi_ii/b2/teoria/v2b-3">gradiente</a> di Analisi II.'],
 ['f', 'E = −grad V = −(∂V/∂x, ∂V/∂y, ∂V/∂z)', [['grad V', 'punta dove V cresce di più'], ['−', 'E punta dalla parte opposta: verso i potenziali più bassi']]],
 ['p', 'Se V dipende solo dalla distanza r da un punto o da una retta, basta una derivata.'],
 ['f', 'E_r = −dV/dr', [['E_r', 'componente radiale, positiva verso l’esterno']]],
 ['p', 'Prova con V = kq/r: la derivata è −kq/r², con il meno torna kq/r². È il campo di Coulomb.'],
 ['h', 'Superfici equipotenziali'],
 ['p', 'Su una superficie equipotenziale V è costante. Se ti muovi restando lì il lavoro è zero, quindi il campo non ha una parte tangente: è <b>perpendicolare</b> alla superficie. Le equipotenziali di una carica sono sfere, quelle di un piano sono piani paralleli, quelle di un filo sono cilindri.'],
 ['fig', figMappa(), 'Equipotenziali di +q e −q. Le frecce azzurre sono il campo: tagliano le curve ad angolo retto e vanno dal potenziale alto al basso.'],
 ['p', 'Se la mappa è disegnata a passi uguali di V, la distanza fra due curve ti dà l’intensità del campo: |E| ≈ ΔV/Δs. Curve fitte, campo forte.'],
 ['p', 'La superficie di un conduttore in equilibrio è equipotenziale, e lo è tutto il suo volume: dentro E = 0, quindi V non cambia. È un altro modo di dire che appena fuori <a href="#m/fisica_ii/b2/teoria/e2c-1">il campo è perpendicolare</a>.'],
 ['es', 'Dal potenziale al campo', 'In una regione V(x, y) = 5x² − 3xy, in volt con x e y in metri. Trova E nel punto (1, 2) e l’angolo che forma con l’asse x.', ['Eₓ = −∂V/∂x = −(10x − 3y) = −(10 − 6) = −4 V/m.', 'E_y = −∂V/∂y = 3x = 3 V/m.', 'Modulo: √(16 + 9) = 5 V/m.', 'Direzione: verso sinistra e in alto, tan α = 3/4 rispetto al semiasse x negativo, α = 37°.'], 'E = (−4, 3) V/m, modulo 5 V/m, a 37° dal semiasse x negativo.'],
 ['p', 'Attenzione: per avere E in un punto ti serve V <b>intorno</b> a quel punto. Sapere che lì V = −1 V non basta.'],
 ['err', 'Calcolare V in un solo punto e poi derivare. Se conosci V solo sull’asse x, puoi ricavare solo Eₓ sull’asse. Per E_y ti serve sapere come cambia V anche fuori dall’asse, oppure un argomento di simmetria.'],
 ['ricorda', ['E = −grad V.', 'Il campo taglia le equipotenziali ad angolo retto.', 'Punta verso i potenziali bassi.', 'Equipotenziali fitte: campo intenso.']],
 ['prova', [['V = 20 − 4x (SI). Campo?', '+4 V/m lungo x, uniforme.'], ['Due equipotenziali di valore diverso possono incrociarsi?', 'No: in quel punto V avrebbe due valori.'], ['Dentro un metallo V = 50 V ovunque. Campo?', 'Zero.']]]
] },

'e3b-1': { domanda: 'Un anello carico: per il campo servivano componenti e simmetrie. Per il potenziale?', pezzi: [
 ['p', 'Basta guardare le distanze. Tutti i pezzetti dell’anello sono alla stessa distanza da un punto dell’asse, quindi il conto è una moltiplicazione. È il caso in cui si vede meglio quanto conviene il potenziale.'],
 ['h', 'Il metodo'],
 ['p', 'Dividi il corpo in pezzetti di carica dq, ognuno a distanza r dal punto. Ogni pezzetto dà k dq/r. Poi sommi.'],
 ['f', 'V = ∫ k·dq/r', [['dq', 'λ dl su un filo, σ dA su una superficie, ρ dV in un volume'], ['r', 'distanza del pezzetto dal punto'], ['V', 'con lo zero all’infinito: va bene solo se il corpo ha dimensioni finite']]],
 ['h', 'Anello e arco'],
 ['fig', figAnello(), 'L’anello visto di lato. Ogni pezzetto dista √(z² + R²) da P: esce dall’integrale.'],
 ['f', 'V = kQ/√(z² + R²)', [['Q', 'carica totale dell’anello'], ['R', 'raggio'], ['z', 'posizione di P sull’asse']]],
 ['p', 'Non ho usato che la carica sia uniforme. Anche se è sparsa in modo irregolare, o se c’è solo un arco, sull’asse conta solo la carica totale. Per il campo non è vero: lì le direzioni contano.'],
 ['p', 'Ora deriva: E_z = −dV/dz = kQz/(z² + R²)^{3/2}. È il risultato del <a href="#m/fisica_ii/b1/teoria/e1c-2">blocco 1</a>, senza componenti.'],
 ['h', 'Disco'],
 ['p', 'Un disco è una pila di anelli uno dentro l’altro. L’anello di raggio r e spessore dr ha carica σ·2πr dr. Sommi fra 0 e R.'],
 ['f', 'V = (σ/(2ε₀))·(√(z² + R²) − |z|)', [['σ', 'densità superficiale, Q/(πR²)'], ['|z|', 'distanza dal disco: V è uguale dalle due parti']]],
 ['p', 'Nel centro V = σR/(2ε₀), un valore finito, anche se lì vicino ci sono cariche a distanza piccolissima. Hanno poca carica: gli anelli piccoli contano poco.'],
 ['es', 'Spira con due metà diverse', 'Una spira di raggio 10 cm ha 3,0 nC su metà circonferenza e −1,0 nC sull’altra metà. Trova V nel centro e sull’asse a 24 cm. Il campo nel centro è zero?', ['Nel centro tutte le cariche distano 10 cm. Conta la somma: 3,0 − 1,0 = 2,0 nC.', 'V(0) = 8,99 · 10⁹ · 2,0 · 10⁻⁹/0,10 = 180 V.', 'A 24 cm la distanza è √(10² + 24²) = 26 cm: V = 17,98/0,26 = 69 V.', 'Il campo nel centro non è zero: la metà positiva spinge più forte e la negativa attira. I due contributi hanno lo stesso verso.'], '180 V nel centro, 69 V a 24 cm. Nel centro E è diverso da zero.'],
 ['p', 'Quando la distribuzione è metà positiva e metà negativa, cerca i punti in cui V = 0 per simmetria. Se a ogni pezzetto positivo ne corrisponde uno negativo alla stessa distanza, non serve nessun integrale.'],
 ['err', 'Dire «la carica totale è zero, quindi il campo nel centro è zero». Per il potenziale nel centro il ragionamento va bene. Per il campo no: devi sommare vettori.'],
 ['ricorda', ['V = ∫ k dq/r: una somma di numeri.', 'Anello, sull’asse: kQ/√(z² + R²), anche se non è uniforme.', 'Disco: somma di anelli.', 'Dal potenziale sull’asse ricavi la componente del campo lungo l’asse.']],
 ['prova', [['Mezza circonferenza di raggio R e carica Q. V nel centro?', 'kQ/R.'], ['Per z molto grande, quanto vale V dell’anello?', 'kQ/|z|: sembra una carica puntiforme.'], ['Un anello con carica totale zero. V sull’asse?', 'Zero in ogni punto dell’asse.']]]
] },

'e3b-2': { domanda: 'Quanto lavoro serve per portare una carica dall’infinito fino a un filo infinito?', pezzi: [
 ['p', 'Infinito. Un filo infinito ha carica infinita e il suo campo cala troppo lentamente. Quindi qui «V = 0 all’infinito» non si può scegliere. Nessun problema: contano le differenze, e lo zero lo metti a una distanza comoda.'],
 ['h', 'La strada con il campo'],
 ['p', 'Quando il campo viene da Gauss, il potenziale si trova integrandolo. Scegli un percorso lungo il campo, così il prodotto scalare diventa un prodotto normale.'],
 ['f', 'V(r) = V(r₀) − ∫ E dr', [['r₀', 'punto in cui hai scelto lo zero, o in cui conosci V'], ['∫ E dr', 'integrale da r₀ a r'], ['E', 'componente lungo il percorso, con il segno']]],
 ['p', 'Se il campo ha espressioni diverse in zone diverse, spezzi l’integrale. Dove E = 0 il potenziale resta quello che era: <b>costante, non zero</b>.'],
 ['h', 'Filo'],
 ['p', 'Con E = λ/(2πε₀r) l’integrale di 1/r dà un logaritmo.'],
 ['f', 'V(r) − V(r₀) = −(λ/(2πε₀))·ln(r/r₀)', [['λ', 'densità lineare di carica'], ['r₀', 'distanza in cui V = 0'], ['ln', 'l’argomento deve essere un numero puro: una distanza divisa per un’altra']]],
 ['fig', figFilo(), 'Ogni volta che raddoppi la distanza V cala della stessa quantità. Non si ferma mai: per questo lo zero all’infinito non funziona.'],
 ['p', 'Con più fili paralleli sommi i potenziali, tutti con lo zero nello stesso punto.'],
 ['h', 'Piano e lastre'],
 ['p', 'Il campo di un piano è costante, quindi V è una retta: cala di σ/(2ε₀) per ogni metro, da tutte e due le parti. Fra due piani con cariche opposte E = σ/ε₀ e la differenza di potenziale è:'],
 ['f', 'ΔV = σd/ε₀', [['d', 'distanza fra i piani'], ['σ', 'densità del piano positivo, che ha il potenziale più alto']]],
 ['es', 'Una lastra isolante e un piano', 'Una lastra isolante occupa 0 < z < s con densità ρ > 0. Sul piano z = 2s c’è un foglio con σ = −ρs. Dal <a href="#m/fisica_ii/b2/teoria/e2b-3">blocco 2</a> sai che E = 0 per z < 0, ρz/ε₀ nella lastra, ρs/ε₀ fra lastra e foglio, 0 oltre. Con V = 0 in z = 0 trova V ovunque.', ['z < 0: E = 0, quindi V = 0.', '0 < z < s: V = −∫ ρz/ε₀ dz = −ρz²/(2ε₀). In z = s vale −ρs²/(2ε₀).', 's < z < 2s: parto da lì e tolgo (ρs/ε₀)(z − s). In z = 2s: −ρs²/(2ε₀) − ρs²/ε₀ = −3ρs²/(2ε₀).', 'z > 2s: E = 0, V resta −3ρs²/(2ε₀).'], 'V scende da 0 a −3ρs²/(2ε₀): prima una parabola, poi una retta, poi costante.'],
 ['p', 'Fai sempre il controllo di <b>continuità</b>: V non salta mai attraversando una superficie carica. Salta E, che è la pendenza: V fa uno spigolo.'],
 ['err', 'Scrivere V = 0 nelle zone in cui E = 0. Oltre il foglio il campo è zero, ma il potenziale vale −3ρs²/(2ε₀). Una carica portata da z < 0 fino a lì ha scambiato energia.'],
 ['ricorda', ['V(r) = V(r₀) − ∫ E dr, una zona alla volta.', 'Filo: logaritmo. Piano: retta.', 'Corpi infiniti: zero a distanza finita.', 'V è continuo; E può saltare.']],
 ['prova', [['Fra 1 cm e 2 cm da un filo ΔV = 100 V. E fra 2 cm e 4 cm?', 'Ancora 100 V: conta il rapporto.'], ['Due piani con ±σ distano d. Raddoppi d a parità di σ. ΔV?', 'Raddoppia; il campo non cambia.'], ['Fuori da un filo con λ < 0, allontanandoti V cresce o cala?', 'Cresce.']]]
] },

'e3b-3': { domanda: 'Un uccello si posa su un cavo a 130.000 volt e non gli succede nulla. Perché?', pezzi: [
 ['p', 'Perché le sue due zampe sono praticamente allo stesso potenziale. Il valore alto da solo non fa danni: serve una <b>differenza</b>. Con i conduttori ragionerai sempre così, perché un conduttore in equilibrio ha un potenziale solo, uguale in tutti i suoi punti.'],
 ['h', 'Guscio e sfera conduttrice'],
 ['p', 'Fuori il campo è quello di una carica puntiforme, quindi anche il potenziale: kQ/r. Dentro E = 0, quindi V non cambia più: resta il valore della superficie.'],
 ['f', 'V = kQ/r  (fuori) ,   V = kQ/R  (dentro)', [['Q', 'carica totale'], ['R', 'raggio'], ['V', 'con lo zero all’infinito']]],
 ['p', 'Una sfera conduttrice piena si comporta come il guscio: la carica sta comunque sulla superficie.'],
 ['h', 'Sfera isolante piena'],
 ['p', 'Dentro il campo è kQr/R³, quindi andando verso il centro V continua a salire. Parti dalla superficie e integra.'],
 ['f', 'V = (kQ/(2R))·(3 − r²/R²) ,   r < R', [['3kQ/(2R)', 'valore nel centro, una volta e mezzo quello della superficie']]],
 ['fig', figSfere(), 'Guscio e sfera piena con la stessa carica. Fuori sono indistinguibili.'],
 ['h', 'Conduttori collegati'],
 ['p', 'Collega con un filo due conduttori carichi. La carica passa dall’uno all’altro finché i potenziali sono uguali, poi si ferma. <b>Si uguagliano i potenziali, non le cariche.</b> Per due sfere lontane:'],
 ['f', 'Q₁/R₁ = Q₂/R₂', [['Q₁ + Q₂', 'la carica totale, che non cambia: è la seconda equazione']]],
 ['p', 'La sfera grande prende più carica. Ma il campo vicino alla superficie è kQ/R² = V/R: più intenso sulla sfera piccola. Per lo stesso motivo il campo è forte vicino alle <b>punte</b>. Quando supera circa 3 · 10⁶ V/m l’aria secca comincia a condurre e scocca la scintilla.'],
 ['es', 'Due sfere e un filo', 'Una sfera conduttrice di raggio 6,0 cm ha carica 24 nC. La colleghi, con un filo lungo e sottile, a una sfera scarica di raggio 2,0 cm. Trova le cariche finali, il potenziale e i campi vicino alle superfici.', ['Carica totale 24 nC. Potenziali uguali: Q₁/6 = Q₂/2, quindi Q₁ = 3Q₂.', '4Q₂ = 24 nC: Q₂ = 6,0 nC e Q₁ = 18 nC.', 'V = 8,99 · 10⁹ · 18 · 10⁻⁹/0,060 = 2,7 · 10³ V. Controllo con l’altra: 8,99 · 6,0/0,020 = 2,7 · 10³ V.', 'Campi: E₁ = V/R₁ = 2697/0,060 = 4,5 · 10⁴ V/m; E₂ = 2697/0,020 = 1,35 · 10⁵ V/m.'], '18 nC e 6,0 nC; 2,7 kV; il campo sulla sfera piccola è il triplo.'],
 ['p', 'Con due gusci <b>concentrici</b> le sfere non sono lontane e quella formula non vale. Lì trovi E fra i gusci con Gauss e lo integri. La carica del guscio esterno alza il potenziale di tutti e due allo stesso modo, quindi non cambia la differenza.'],
 ['err', 'Dire che dentro il guscio V = 0 perché E = 0. Il campo zero dice solo che V non cambia. Il valore lo decide la superficie, per continuità.'],
 ['ricorda', ['Conduttore in equilibrio: un solo valore di V.', 'Guscio: dentro V = kQ/R costante.', 'Sfera piena: nel centro 3kQ/(2R).', 'Collegare conduttori: stesso V, carica totale conservata.']],
 ['prova', [['Un guscio di raggio 10 cm è a 900 V. V nel centro? E a 30 cm dal centro?', '900 V; 300 V.'], ['Due sfere uguali con 8 nC e 2 nC vengono collegate. Cariche finali?', '5 nC ciascuna.'], ['Aggiungi carica al guscio esterno di due gusci concentrici. La differenza di potenziale fra i due cambia?', 'No: dentro il guscio esterno la sua carica non crea campo.']]]
] },

'e3c-1': { domanda: 'Lanci una carica contro un’altra dello stesso segno. Riesce ad arrivarci?', pezzi: [
 ['p', 'È come lanciare una biglia su per una collina. Se parte abbastanza veloce passa, altrimenti rallenta, si ferma e torna indietro. Non ti serve sapere come varia la forza lungo la strada: ti basta l’altezza della collina. Qui l’altezza è U = qV.'],
 ['h', 'La regola'],
 ['p', 'Se agisce solo la forza elettrostatica, l’energia totale si conserva. Quello che perdi in potenziale lo guadagni in cinetica.'],
 ['f', '½mv_A² + qV_A = ½mv_B² + qV_B', [['m', 'massa della particella, in kg'], ['v_A, v_B', 'velocità nei due punti'], ['q', 'carica che si muove, con il segno'], ['V_A, V_B', 'potenziale creato dalle altre cariche, ferme']]],
 ['p', 'I passi: trova V (o solo la differenza) lungo il percorso, scrivi l’energia nei due punti, risolvi per la velocità.'],
 ['p', 'Le formule del <a href="#m/fisica_ii/b1/teoria/e1b-3">moto in campo uniforme</a> non vanno bene se il campo cambia da punto a punto: l’accelerazione non è costante.'],
 ['h', 'Da ferma, e l’elettronvolt'],
 ['p', 'Una carica ferma che attraversa una differenza di potenziale ΔV arriva con energia cinetica |q|·|ΔV|.'],
 ['f', 'v = √(2|q·ΔV|/m)', [['ΔV', 'differenza di potenziale attraversata, in V']]],
 ['p', 'Per elettroni e protoni si usa l’<b>elettronvolt</b>: l’energia guadagnata da una carica e in 1 V, cioè 1,60 · 10⁻¹⁹ J. Un elettrone accelerato con 100 V ha 100 eV. Per la velocità devi convertire in joule.'],
 ['h', 'Ci arriva o torna indietro?'],
 ['fig', figEnergia(), 'Energia potenziale di una carica positiva sull’asse fra due fili positivi. La riga tratteggiata è l’energia totale: dove incontra la curva la velocità è zero.'],
 ['p', 'La particella può stare solo dove l’energia totale supera U. Per passare un ostacolo confronta l’energia con il <b>massimo</b> di U sul percorso, non solo con il valore all’arrivo.'],
 ['es', 'Una carica dal centro di un anello', 'Un anello fisso di raggio 30 cm ha carica 50 nC. Nel centro, appena spostata lungo l’asse, c’è una pallina ferma di massa 2,0 mg e carica 4,0 nC. A che velocità passa a 40 cm dal centro? E molto lontano? Trascura il peso.', ['V(0) = 8,99 · 10⁹ · 50 · 10⁻⁹/0,30 = 1498 V.', 'V(40 cm) = 449,4/0,50 = 899 V. Molto lontano V = 0.', 'Fino a 40 cm: ½mv² = q(1498 − 899) = 4,0 · 10⁻⁹ · 599 = 2,40 · 10⁻⁶ J. Con m = 2,0 · 10⁻⁶ kg: v = √2,40 = 1,5 m/s.', 'Fino all’infinito: ½mv² = 4,0 · 10⁻⁹ · 1498 = 5,99 · 10⁻⁶ J, v = √5,99 = 2,4 m/s.'], '1,5 m/s a 40 cm; 2,4 m/s molto lontano.'],
 ['p', 'Con il peso o una molla aggiungi mgh o ½kx² da tutte e due le parti, come in Fisica I. Se un esterno sposta la carica lentamente, il suo lavoro è l’opposto di quello del campo: q(V_B − V_A).'],
 ['err', 'Usare v² = 2as con il campo calcolato nel punto di partenza. Vicino a un anello, a un disco o a un filo il campo cambia lungo la strada. L’energia ti evita il problema.'],
 ['ricorda', ['K + qV resta costante.', 'Da ferma: K = |qΔV|.', 'La particella si ferma dove U è uguale all’energia totale.', 'Controlla il massimo di U sul percorso, non solo l’arrivo.']],
 ['prova', [['Un protone fermo attraversa 500 V. Energia cinetica in eV?', '500 eV.'], ['Raddoppi ΔV. La velocità finale?', 'Aumenta di √2.'], ['Una carica +q parte ferma da un punto a V = 0 e si muove verso un punto a V = −50 V. È possibile?', 'Sì: scende di potenziale, K = 50q.']]]
] },

'e3c-2': { domanda: 'Quanto costa montare tre cariche ai vertici di un triangolo?', pezzi: [
 ['p', 'La prima è gratis: non c’è ancora niente che la respinga. La seconda la porti nel campo della prima. La terza nel campo di tutte e due. L’<b>energia elettrostatica</b> è il lavoro totale che hai fatto, con le cariche che partono ferme da lontano e arrivano ferme.'],
 ['h', 'Una coppia, poi tutte'],
 ['p', 'La carica q₁ crea il potenziale kq₁/r. Portarci q₂ costa q₂ volte quel valore.'],
 ['f', 'U = kq₁q₂/r', [['q₁, q₂', 'le due cariche, con il segno'], ['r', 'la loro distanza'], ['U', 'energia della coppia, zero a distanza infinita']]],
 ['p', 'Stesso segno: energia positiva, tendono ad allontanarsi. Segno opposto: energia negativa, per separarle devi metterci lavoro tu. È un’energia della <b>coppia</b>, non di una delle due cariche.'],
 ['p', 'Con tante cariche scrivi un termine per ogni coppia.'],
 ['fig', figTriangolo(), 'Tre cariche, tre lati, tre termini. Con quattro cariche le coppie sono sei.'],
 ['es', 'Costruire e poi modificare', 'Tre cariche di 2,0 μC, 3,0 μC e −1,0 μC sono nei vertici di un triangolo equilatero di lato 30 cm. Trova l’energia. Quanto lavoro serve per portare via la terza?', ['Fattore comune: k/a = 8,99 · 10⁹/0,30 = 3,00 · 10¹⁰.', 'Prodotti, in μC²: 2 · 3 = 6; 2 · (−1) = −2; 3 · (−1) = −3. Somma: 1.', 'U = 3,00 · 10¹⁰ · 1 · 10⁻¹² = 0,030 J.', 'Senza la terza resta solo la prima coppia: 3,00 · 10¹⁰ · 6 · 10⁻¹² = 0,18 J.', 'Lavoro esterno: 0,18 − 0,03 = +0,15 J. È positivo perché la terza era attirata.'], 'U = 0,030 J; per toglierla servono 0,15 J.'],
 ['h', 'Con i potenziali'],
 ['p', 'Puoi anche moltiplicare ogni carica per il potenziale creato dalle altre e sommare. Ma così ogni coppia compare due volte: serve ½.'],
 ['f', 'U = ½·(q₁V₁ + q₂V₂ + …)', [['V₁', 'potenziale nel punto della carica 1, dovuto a tutte le altre']]],
 ['h', 'Un conduttore carico'],
 ['p', 'Per caricare un conduttore porti la carica un po’ alla volta. La prima arriva gratis, l’ultima deve superare tutto il potenziale V. In media lavori contro V/2.'],
 ['f', 'U = ½QV', [['Q', 'carica finale del conduttore'], ['V', 'potenziale finale del conduttore']]],
 ['p', 'Per una sfera V = kQ/R, quindi U = kQ²/(2R). Questo ½ torna nel blocco 4, con i condensatori.'],
 ['p', 'Per una sfera isolante piena il conto si fa a strati e dà 3kQ²/(5R): un po’ di più, perché le cariche sono in media più vicine fra loro. Lo trovi svolto nella domanda D4.'],
 ['err', 'Contare le coppie due volte, oppure usare U = QV per un conduttore. QV è il lavoro per portare una carica Q dove il potenziale vale già V. Qui invece il potenziale cresce mentre carichi.'],
 ['ricorda', ['Un termine kqᵢqⱼ/r per ogni coppia, una volta sola.', 'Il segno di U dice se il sistema tende a disfarsi o a restare unito.', 'Conduttore: U = ½QV.', 'Lavoro esterno, lento: U finale meno U iniziale.']],
 ['prova', [['Quante coppie ci sono con quattro cariche?', 'Sei.'], ['Raddoppi la carica di una sfera conduttrice. L’energia?', 'Diventa 4 volte più grande.'], ['Due cariche ±q passano da distanza r a 2r. Lavoro esterno?', '−kq²/(2r) − (−kq²/r) = +kq²/(2r).']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
