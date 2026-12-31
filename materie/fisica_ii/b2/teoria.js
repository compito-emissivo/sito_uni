/* Teoria del Blocco 2 di Fisica II · flusso e legge di Gauss (Tipler, cap. 22; forma locale: Feynman, vol. II, par. 4-6).
 * Testi, disegni ed esempi scritti da capo. Ricalcoli in tests/dati_fisica_ii_b2_test.js e teoria_fisica_ii_b2_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, C = T.C, D = g.DisII, M = Math, S = M.sin, K = M.cos, PI = M.PI, R3 = C.no || C.s;
function cer(x, y, r, c, w, tr) { return { p: function (t) { return [x + r * K(t), y + r * S(t)]; }, a: 0, b: 2 * PI, c: c || C.mu, w: w || 2, tr: tr }; }
function raggi(n, a, b, c, da) { var L = [], i, t; for (i = 0; i < n; i++) { t = 2 * PI * (i + (da || 0.5)) / n; L.push([a * K(t), a * S(t), b * K(t), b * S(t), c]); } return L; }
function disc(r, c, op) { var P = [], i; for (i = 0; i < 48; i++) P.push([r * K(i * PI / 24), r * S(i * PI / 24)]); return { P: P, c: c, op: op }; }
function figFlusso() { var f = [], y; [0, 5].forEach(function (d) { for (y = -1; y <= 1.01; y += 0.5) f.push([d - 1.6, y, d + 1.7, y, C.p]); }); return D.piano({ w: 335, x: [-2, 7], y: [-1.6, 1.9], assi: false, alt: 'La stessa superficie, vista di taglio, prima perpendicolare al campo e poi inclinata: inclinata è attraversata da meno linee.', fre: f.concat([[0, 0, 1.05, 0, C.s], [5, 0, 5 + 1.05 * K(0.96), 1.05 * S(0.96), C.s]]), seg: [[0, -1.2, 0, 1.2, C.ok, 0, 5], [5 + 1.2 * S(0.96), -1.2 * K(0.96), 5 - 1.2 * S(0.96), 1.2 * K(0.96), C.ok, 0, 5]], testi: [[0, 1.45, 'cinque linee', { a: 'middle' }], [5, 1.45, 'tre linee', { a: 'middle' }], [0.75, -0.4, 'n̂', { c: C.s, b: 1 }], [5.75, 0.72, 'n̂', { c: C.s, b: 1 }]] }); }
function figGauss() { var P = function (t) { var r = 1.35 + 0.3 * S(3 * t) + 0.2 * K(2 * t); return [r * K(t), r * S(t)]; }; return D.piano({ w: 335, x: [-3, 5.4], y: [-2.1, 2.1], assi: false, alt: 'Una carica dentro una superficie chiusa irregolare: tutte le linee escono. Una carica fuori: le sue linee entrano ed escono.', curve: [{ p: P, a: 0, b: 2 * PI, c: C.ok, w: 3 }, cer(0, 0, 0.13, R3, 6), cer(4.4, 0, 0.13, C.d, 6)], fre: raggi(8, 0.7, 1.95, C.p, 0.3).concat([[4.1, 0.06, -2.3, 1.75, C.d], [4.1, -0.06, -2.3, -1.75, C.d]]), testi: [[0, -0.52, 'q₁', { a: 'middle', b: 1 }], [4.4, 0.4, 'q₂', { a: 'middle', b: 1 }], [-2.5, 0.05, 'S', { c: C.ok, b: 1 }]] }); }
function figForme() { return D.spazio({ w: 335, h: 190, g: [72, 18], s: 34, assi: 0, o: [167, 100], alt: 'Le tre superfici di Gauss: una sfera attorno a una carica, un cilindro attorno a un filo, un cilindretto a cavallo di un piano.', curve: [{ p: function (t) { return [-3.2 + 1.05 * K(t), 0, 1.05 * S(t)]; }, a: 0, b: 2 * PI, c: C.ok }, { p: function (t) { return [-3.2 + 1.05 * K(t), 1.05 * S(t), 0]; }, a: 0, b: 2 * PI, c: C.ok, tr: 1, w: 1.5 }, { p: function (t) { return [0.75 * K(t), 0.75 * S(t), -1]; }, a: 0, b: 2 * PI, c: C.ok }, { p: function (t) { return [0.75 * K(t), 0.75 * S(t), 1]; }, a: 0, b: 2 * PI, c: C.ok }, { p: function (t) { return [3.2 + 0.5 * K(t), 0.5 * S(t), 0.9]; }, a: 0, b: 2 * PI, c: C.ok }, { p: function (t) { return [3.2 + 0.5 * K(t), 0.5 * S(t), -0.9]; }, a: 0, b: 2 * PI, c: C.ok }], sup: [{ p: function (u, v) { return [3.2 + u, v, 0]; }, u: [-1.2, 1.2, 1], v: [-1.2, 1.2, 1], c: R3, op: 0.35 }], seg: [[[0, 0, -1.7], [0, 0, 1.7], R3], [[0.75, 0, -1], [0.75, 0, 1], C.ok], [[-0.75, 0, -1], [-0.75, 0, 1], C.ok], [[2.7, 0, -0.9], [2.7, 0, 0.9], C.ok], [[3.7, 0, -0.9], [3.7, 0, 0.9], C.ok]], fre: [[[-3.2, 0, 0], [-1.7, 0, 0], C.p, ''], [[-3.2, 0, 0], [-3.2, 0, 1.6], C.p, ''], [[0.75, 0, 0], [1.55, 0, 0], C.p, ''], [[-0.75, 0, 0], [-1.45, 0, 0], C.p, ''], [[3.2, 0, 0.9], [3.2, 0, 1.6], C.p, ''], [[3.2, 0, -0.9], [3.2, 0, -1.6], C.p, '']], punti: [[[-3.2, 0, 0], R3, '']] }); }
/* grafico di E in unità del massimo; f a pezzi */
function graf(alt, x, tx, pezzi, testi, seg) { return D.piano({ w: 335, h: 190, x: [-0.12 * x, x], y: [-0.12, 1.25], tx: tx, nx: 'r', ny: 'E', alt: alt, curve: pezzi.map(function (p) { return { f: p[0], a: p[1], b: p[2], c: p[3] || C.s, w: 3, tr: p[4] }; }), seg: seg || [], testi: testi || [] }); }
function figSfera() { return graf('Campo di una sfera piena: retta fino al raggio, poi decresce come uno su r al quadrato. Il guscio tratteggiato ha campo zero dentro.', 3.4, [[1, 'R'], [2, '2R'], [3, '3R']], [[function (r) { return r; }, 0, 1], [function (r) { return 1 / r / r; }, 1, 3.3], [function () { return 0.012; }, 0, 1, C.p, 1]], [[1.12, 0.96, 'sfera piena', { c: C.s }], [0.3, 0.07, 'guscio', { c: C.p }], [1.5, 0.55, 'uguali fuori: kQ/r²']], [[1, 0, 1, 1, C.p, 1]]); }
function figCilindro() { return graf('Campo di un cilindro pieno: retta fino al raggio a, poi decresce come uno su r.', 4.3, [[1, 'a'], [2, '2a'], [3, '3a'], [4, '4a']], [[function (r) { return r; }, 0, 1], [function (r) { return 1 / r; }, 1, 4.2]], [[1.7, 0.72, 'fuori: λ/(2πε₀r)'], [1.15, 0.12, 'dentro: ρr/(2ε₀)']], [[1, 0, 1, 1, C.mu, 1]]); }
function figLastra() { return D.piano({ w: 335, h: 215, x: [-2.7, 2.7], y: [-1.45, 1.55], tx: [[-1, '−s/2'], [1, 's/2']], nx: 'x', ny: 'Eₓ', alt: 'Componente x del campo di una lastra: costante e negativa a sinistra, retta crescente dentro, costante e positiva a destra.', zone: [{ P: [[-1, -1.35], [1, -1.35], [1, 1.35], [-1, 1.35]], c: R3, op: 0.16 }], curve: [{ f: function () { return -1; }, a: -2.6, b: -1, c: C.s, w: 3 }, { f: function (x) { return x; }, a: -1, b: 1, c: C.s, w: 3 }, { f: function () { return 1; }, a: 1, b: 2.6, c: C.s, w: 3 }], testi: [[1.15, 1.13, 'ρs/(2ε₀)'], [-2.5, -0.85, '−ρs/(2ε₀)']] }); }
function figGuscio() { return D.piano({ w: 320, x: [-3.1, 3.1], y: [-2.6, 2.6], assi: false, alt: 'Una carica positiva nella cavità di un guscio conduttore: cariche negative sulla faccia interna, positive su quella esterna, campo zero nel metallo.', zone: [disc(2.05, C.mu, 0.35), disc(1.2, 'var(--bg)', 1)], curve: [cer(0, 0, 1.2, C.mu), cer(0, 0, 2.05, C.mu), cer(0, 0, 1.62, C.ok, 2, 1), cer(0, 0, 0.12, R3, 6)], fre: raggi(8, 0.62, 1.12, C.p).concat(raggi(8, 2.12, 2.85, C.p)), testi: [[0, -0.45, 'q', { a: 'middle', b: 1 }]].concat([0, 1, 2, 3, 4, 5, 6, 7].reduce(function (L, i) { var t = i * PI / 4; L.push([1.36 * K(t), 1.36 * S(t) - 0.12, '−', { a: 'middle', b: 1, c: C.d }]); L.push([1.88 * K(t), 1.88 * S(t) - 0.12, '+', { a: 'middle', b: 1, c: R3 }]); return L; }, [])) }); }
function figCubetto() { return D.piano({ w: 320, x: [-0.6, 5.2], y: [-0.5, 2.7], assi: false, alt: 'Un cubetto visto di fronte: dalla faccia destra esce più campo di quello che entra dalla sinistra. La differenza misura la carica dentro.', seg: [[1.5, 0.4, 3.1, 0.4, C.ok], [3.1, 0.4, 3.1, 2, C.ok], [3.1, 2, 1.5, 2, C.ok], [1.5, 2, 1.5, 0.4, C.ok]], zone: [{ P: [[1.5, 0.4], [3.1, 0.4], [3.1, 2], [1.5, 2]], c: R3, op: 0.18 }], fre: [[0.6, 1.6, 1.5, 1.6, C.p], [0.6, 0.8, 1.5, 0.8, C.p], [3.1, 1.7, 4.7, 1.7, C.s], [3.1, 1.2, 4.7, 1.2, C.s], [3.1, 0.7, 4.7, 0.7, C.s]], testi: [[-0.4, 1.12, 'Eₓ(x)', { c: C.p }], [3.35, 2.2, 'Eₓ(x + dx)', { c: C.s }], [2.3, 1.1, 'ρ', { a: 'middle', b: 1 }], [2.3, -0.1, 'dx', { a: 'middle' }]] }); }

SITO.teoria('fisica_ii', 'b2', {
'e2a': { filo: 'Nel <a href="#m/fisica_ii/b1/teoria/e1c-1">blocco 1</a> trovavi il campo sommando pezzetti. Funziona sempre, ma spesso è lungo. Qui impari a contare quante linee escono da una superficie chiusa: quel conto ti dice subito quanta carica c’è dentro.' },
'e2b': { filo: 'Tre forme, tre superfici, sempre gli stessi quattro passaggi. Sono l’inizio di quasi tutte le prove vere: vale la pena saperle ricavare senza guardare.' },
'e2c': { filo: 'Due conseguenze della legge di Gauss che userai fino alla fine del corso: come si comportano i conduttori, e che cosa dice la legge in un punto solo.' },

'e2a-1': { domanda: 'Tieni un retino in un fiume. Quanta acqua ci passa se lo metti di traverso? E se lo giri?', pezzi: [
 ['p', 'Di traverso ne passa il massimo. Se lo giri fino a metterlo parallelo alla corrente, non passa più niente. Il <b>flusso</b> misura proprio questo: quanto campo attraversa una superficie. Conta l’intensità, conta l’area e conta l’inclinazione.'],
 ['p', 'Nel campo elettrico non scorre nulla. Il paragone con l’acqua serve solo per l’immagine. Al posto dell’acqua ci sono le linee di forza: il flusso è proporzionale a quante linee attraversano la superficie.'],
 ['fig', figFlusso(), 'La stessa superficie, vista di taglio. Inclinata, è attraversata da meno linee: conta solo la parte di area che il campo «vede».'],
 ['h', 'Campo uniforme e superficie piana'],
 ['p', 'Per dire come è orientata una superficie si usa la <b>normale</b>: un vettore lungo 1, perpendicolare alla superficie.'],
 ['f', 'Φ = E·A·cos θ', [['Φ', 'flusso, in N·m²/C'], ['E', 'modulo del campo, in N/C'], ['A', 'area, in m²'], ['θ', 'angolo fra il campo e la normale (non fra il campo e la superficie)']]],
 ['p', 'Con θ = 0 il campo è perpendicolare alla superficie e il flusso è EA. Con θ = 90° il campo striscia lungo la superficie e il flusso è zero.'],
 ['h', 'Il caso generale'],
 ['p', 'Se la superficie è curva o il campo cambia da punto a punto, la dividi in pezzetti così piccoli da sembrare piani. Su ognuno il campo è quasi uniforme. Poi sommi: è un <a href="#m/analisi_ii/b7/teoria/v7b-1">flusso di Analisi II</a>.'],
 ['f', 'Φ = ∫ E·n̂ dA', [['n̂', 'versore normale nel pezzetto'], ['dA', 'area del pezzetto'], ['E·n̂', 'componente del campo perpendicolare alla superficie']]],
 ['p', 'Per una superficie <b>chiusa</b>, cioè senza bordo, come una sfera o una scatola, la normale va sempre verso l’esterno. Così il segno ha un significato: positivo dove le linee escono, negativo dove entrano.'],
 ['es', 'Una scatola in un campo uniforme', 'Un cubo di lato 10 cm è in un campo di 300 N/C, perpendicolare a due sue facce. Trova il flusso su ogni faccia e quello totale.', ['Ogni faccia ha area 0,10² = 0,010 m².', 'Faccia da cui il campo esce: θ = 0, quindi Φ = 300 · 0,010 = 3,0 N·m²/C.', 'Faccia opposta: la normale esterna è contraria al campo, θ = 180°, Φ = −3,0 N·m²/C.', 'Altre quattro facce: il campo è parallelo alla faccia, Φ = 0.'], 'Totale zero. Quello che entra da una parte esce dall’altra.'],
 ['p', 'Il risultato non dipende da come giri la scatola. Dentro non nasce e non finisce nessuna linea: il totale deve essere zero. Tieni a mente questa idea, perché la legge di Gauss è già qui.'],
 ['err', 'Usare l’angolo fra il campo e la superficie. Se il testo dice «il campo forma 30° con la superficie», l’angolo con la normale è 60°. Fai sempre il disegno con la normale.'],
 ['ricorda', ['Φ = EA cos θ, con θ rispetto alla normale.', 'Superficie chiusa: normale verso l’esterno.', 'Esce: positivo. Entra: negativo.', 'Il flusso è un numero con segno, non un vettore.']],
 ['prova', [['Il campo forma 30° con una superficie di 0,20 m² ed è di 100 N/C. Quanto vale il flusso?', '10 N·m²/C: l’angolo con la normale è 60°, quindi 100 · 0,20 · 0,5 = 10.'], ['Una mezza sfera chiusa da un disco è in un campo uniforme perpendicolare al disco. Quanto vale il flusso sulla parte curva?', 'In modulo quanto quello sul disco, EπR², perché il totale è zero.'], ['Il flusso totale può essere zero anche se il campo sulla superficie non è zero?', 'Sì: basta che entrate e uscite si compensino.']]]
] },

'e2a-2': { domanda: 'Sei fuori da una scatola chiusa. Puoi sapere quanta carica c’è dentro, senza aprirla?', pezzi: [
 ['p', 'Sì: misuri il campo su tutta la superficie e fai il conto del flusso. Dentro può esserci una carica o mille, sparse come vuoi. Il flusso totale dipende solo dalla loro somma.'],
 ['p', 'L’idea è semplice. Le linee nascono sulle cariche positive e finiscono sulle negative. Se da una superficie chiusa escono più linee di quante ne entrano, dentro c’è carica positiva in più.'],
 ['h', 'La prova con una carica sola'],
 ['p', 'Metti una carica q al centro di una sfera di raggio r. Il campo è perpendicolare alla sfera e vale q/(4πε₀r²) dappertutto. L’area è 4πr². Moltiplica: r² si semplifica e resta q/ε₀.'],
 ['p', 'Il raggio è sparito. Allontanandoti il campo cala come 1/r² e l’area cresce come r²: si compensano. Succede solo perché nella legge di Coulomb l’esponente è esattamente 2. E siccome le linee non si perdono per strada, va bene qualunque superficie chiusa attorno alla carica, anche ammaccata.'],
 ['fig', figGauss(), 'Le linee di q₁, che è dentro, escono tutte. Le linee di q₂, che è fuori, entrano ed escono: il loro contributo totale è zero.'],
 ['p', 'Con più cariche si sommano i campi, quindi si sommano i flussi. Ecco la <b>legge di Gauss</b>:'],
 ['f', '∮ E·n̂ dA = Q_{int}/ε₀', [['∮', 'integrale su una superficie chiusa'], ['E', 'campo totale sulla superficie, di tutte le cariche'], ['Q_{int}', 'somma delle cariche dentro, con il segno, in C'], ['ε₀', '8,85 · 10⁻¹² C²/(N·m²)']]],
 ['p', 'La superficie la scegli tu. È immaginaria: non deve coincidere con un oggetto. Si chiama <b>superficie gaussiana</b>.'],
 ['h', 'Che cosa dice e che cosa no'],
 ['p', 'Una carica esterna <b>cambia il campo</b> in ogni punto della superficie, ma <b>non cambia il flusso totale</b>. E un flusso totale zero non vuol dire campo zero: vuol dire solo che dentro la carica totale è zero.'],
 ['es', 'Carica nel centro e nel vertice di un cubo', 'Una carica di 6,0 nC è nel centro di un cubo. Quanto flusso passa da una faccia? E se la carica è in un vertice?', ['Flusso totale: 6,0 · 10⁻⁹/(8,85 · 10⁻¹²) = 678 N·m²/C.', 'Nel centro le sei facce sono equivalenti: 678/6 = 113 N·m²/C.', 'Nel vertice: affianca 8 cubi uguali in modo che la carica sia nel centro del cubo grande. A ognuno tocca 1/8 del totale.', 'Le tre facce che si toccano nel vertice contengono la carica: il campo è parallelo a loro, flusso zero. Le altre tre sono equivalenti: 678/(8 · 3) = 28 N·m²/C.'], '113 N·m²/C con la carica nel centro. 28 N·m²/C sulle facce lontane, con la carica nel vertice.'],
 ['p', 'Il trucco dei cubi affiancati è tipico: completi la figura finché diventa simmetrica.'],
 ['err', 'Mettere in Q anche le cariche esterne, oppure credere che E sia dovuto solo a quelle interne. A destra ci va solo la carica dentro. A sinistra il campo è quello di tutte.'],
 ['ricorda', ['Flusso totale uscente = carica interna/ε₀.', 'La forma della superficie non conta.', 'Le cariche esterne non cambiano il flusso totale.', 'Flusso zero: carica interna totale zero, non campo zero.']],
 ['prova', [['Dentro una superficie ci sono +3, −5 e +2 nC. Quanto vale il flusso?', 'Zero: la somma è zero.'], ['Il flusso uscente è negativo. Che cosa sai?', 'La carica totale dentro è negativa.'], ['Schiacci la superficie senza far uscire la carica. Il flusso cambia?', 'No.']]]
] },

'e2a-3': { domanda: 'Gauss dà un numero solo, il flusso. Come fai a ricavarne il campo in un punto?', pezzi: [
 ['p', 'Di solito non puoi. Il flusso è una somma su tutta la superficie, e da una somma non risali ai singoli termini. Ma se sai già che tutti i termini sono uguali, dividi e hai finito. È la <b>simmetria</b> a dirti che sono uguali.'],
 ['p', 'Immagina di sapere solo che cinque amici hanno speso 100 euro in tutto. Non sai quanto ha speso ciascuno. Se però sai che hanno preso la stessa cosa, ognuno ha speso 20.'],
 ['h', 'Tre forme che funzionano'],
 ['p', '<b>Sfera.</b> La carica dipende solo dalla distanza da un punto. Il campo è radiale e uguale su ogni sfera concentrica.'],
 ['p', '<b>Cilindro.</b> La carica dipende solo dalla distanza da una retta molto lunga. Il campo è perpendicolare alla retta e uguale su ogni cilindro coassiale.'],
 ['p', '<b>Piano.</b> La carica dipende solo dalla distanza da un piano molto esteso. Il campo è perpendicolare al piano.'],
 ['fig', figForme(), 'Da sinistra: sfera, cilindro coassiale, cilindretto a cavallo del piano. In verde la superficie che scegli tu.'],
 ['h', 'I quattro passi'],
 ['p', '<b>1.</b> Guarda la simmetria e di’ in quale direzione va E e da quale variabile dipende. Scrivilo: nelle prove vere questo passaggio è richiesto.'],
 ['p', '<b>2.</b> Scegli una superficie chiusa che passi <b>per il punto</b> in cui vuoi il campo. Su ogni suo pezzo E deve essere o perpendicolare e costante, o parallelo (e allora il flusso è zero).'],
 ['p', '<b>3.</b> Il flusso diventa E per l’area utile.'],
 ['f', 'E·A_{utile} = Q_{int}/ε₀', [['A_{utile}', 'area della parte in cui E è perpendicolare: 4πr² per la sfera, 2πrh per il cilindro, una o due basi per il piano'], ['Q_{int}', 'carica dentro la superficie che hai scelto, non quella totale del corpo']]],
 ['p', '<b>4.</b> Calcola la carica interna e risolvi. Ripeti per ogni zona: dentro il corpo, fuori, nelle cavità.'],
 ['es', 'Un esempio in cui non funziona', 'Un cubo isolante è carico uniformemente. Posso usare una superficie cubica per trovare E sulla faccia?', ['La legge vale: il flusso totale è Q/ε₀.', 'Però sulla faccia il campo non è uguale dappertutto: al centro è diverso che vicino agli spigoli, e non è neanche perpendicolare.', 'Quindi non posso portare E fuori dall’integrale.'], 'La legge è vera ma non basta. Serve sommare i pezzetti, come nel blocco 1.'],
 ['p', 'La carica interna si calcola con le densità del blocco 1. Densità costante: moltiplichi per il volume. Densità variabile: integri. Se ρ dipende da r, in una sfera usi gusci di volume 4πr² dr, in un cilindro gusci di volume 2πrh dr.'],
 ['f', 'Q_{int} = ∫ ρ dV', [['ρ', 'densità di volume, in C/m³'], ['dV', '4πr² dr con simmetria sferica, 2πrh dr con simmetria cilindrica']]],
 ['err', 'Usare la carica totale del corpo quando il punto è all’interno. La superficie passa per il punto: conta solo la carica che sta dentro quella superficie.'],
 ['ricorda', ['Prima la simmetria, poi la superficie, poi il conto.', 'La superficie deve passare per il punto.', 'Un conto per ogni zona.', 'Gauss vale sempre; per trovare E serve la simmetria.']],
 ['prova', [['Quale superficie usi per un cavo coassiale molto lungo?', 'Un cilindro coassiale, di raggio uguale alla distanza che ti interessa.'], ['Per un anello carico puoi usare Gauss?', 'No: non c’è una superficie su cui E sia costante e perpendicolare.'], ['Densità ρ = α/r in una sfera: quanta carica c’è entro r?', '∫ (α/r)·4πr² dr = 2παr².']]]
] },

'e2b-1': { domanda: 'Scavi un pozzo fino al centro di una sfera carica. Il campo aumenta sempre di più?', pezzi: [
 ['p', 'No: diminuisce, e nel centro è zero. Scendendo lasci sopra di te sempre più carica, e quella carica non conta più. È una delle cose più utili che la legge di Gauss ti regala.'],
 ['h', 'Sfera isolante piena'],
 ['p', 'La carica Q è spalmata in modo uniforme in una sfera di raggio R. La simmetria è sferica: E è radiale e dipende solo da r. La superficie è una sfera di raggio r con lo stesso centro, area 4πr².'],
 ['p', '<b>Fuori</b> (r > R) racchiudi tutta la carica: E·4πr² = Q/ε₀.'],
 ['f', 'E = Q/(4πε₀r²) = kQ/r² ,   r > R', [['Q', 'carica totale'], ['r', 'distanza dal centro']]],
 ['p', 'È la formula della carica puntiforme. Da fuori la sfera si comporta come se tutta la carica fosse nel centro, anche appena fuori dalla superficie.'],
 ['p', '<b>Dentro</b> (r < R) racchiudi solo la sfera piccola. Con densità uniforme la carica sta al volume: Q·(r/R)³. Dividi per 4πr²ε₀.'],
 ['f', 'E = kQr/R³ = ρr/(3ε₀) ,   r < R', [['ρ', 'densità, Q diviso per il volume 4πR³/3'], ['R', 'raggio della sfera']]],
 ['p', 'La carica racchiusa cresce come r³, l’area come r²: resta r. In r = R le due formule danno lo stesso valore. È il controllo da fare sempre.'],
 ['fig', figSfera(), 'In arancio la sfera piena. Tratteggiato il guscio sottile: zero dentro, poi salta e segue la stessa curva.'],
 ['h', 'Guscio sottile'],
 ['p', 'Se la carica sta tutta su una superficie sferica, una sfera più piccola non racchiude nulla: dentro E = 0, in ogni punto, non solo nel centro. Fuori vale ancora kQ/r². Sulla superficie il campo salta da 0 a kQ/R².'],
 ['es', 'Densità che cresce con la distanza', 'Una sfera di raggio R ha densità ρ(r) = αr. Trova il campo dentro e fuori.', ['Guscio di raggio r e spessore dr: volume 4πr² dr, carica αr·4πr² dr = 4παr³ dr.', 'Carica entro r: ∫ 4παr³ dr fra 0 e r = παr⁴.', 'Dentro: E·4πr² = παr⁴/ε₀, quindi E = αr²/(4ε₀).', 'Fuori: la carica totale è παR⁴, quindi E = αR⁴/(4ε₀r²).', 'Controllo in r = R: tutte e due danno αR²/(4ε₀).'], 'E = αr²/(4ε₀) dentro; E = αR⁴/(4ε₀r²) fuori.'],
 ['err', 'Con densità variabile, calcolare la carica come ρ(r) per il volume. Va bene solo se ρ è costante. Altrimenti devi integrare, e l’elemento è 4πr² dr, non dr.'],
 ['ricorda', ['Fuori: come una carica puntiforme nel centro.', 'Dentro la sfera piena: E cresce come r.', 'Dentro un guscio sottile: E = 0 ovunque.', 'Controlla che le formule si incontrino in r = R (se non c’è carica superficiale).']],
 ['prova', [['A 2R dal centro il campo è 100 N/C. Quanto vale sulla superficie?', '400 N/C: fuori va come 1/r².'], ['E a R/4 dal centro della stessa sfera piena?', '100 N/C: un quarto di quello sulla superficie.'], ['Una carica puntiforme q nel centro di un guscio con carica −q. Campo fuori?', 'Zero: la carica racchiusa è zero.']]]
] },

'e2b-2': { domanda: 'Perché il campo di un filo cala meno in fretta di quello di una carica?', pezzi: [
 ['p', 'Perché le linee hanno meno spazio per allargarsi. Da un punto escono in tutte le direzioni e si spargono su una sfera, la cui area cresce come r². Da un filo escono solo di lato e si spargono su un cilindro, la cui superficie cresce come r. Quindi il campo cala come 1/r.'],
 ['h', 'Filo molto lungo'],
 ['p', 'Il filo ha densità λ. La superficie è un cilindro coassiale di raggio r e altezza h, chiuso da due basi. Sulle <b>basi</b> il campo è parallelo alla superficie: flusso zero. Sulla <b>parte laterale</b> è perpendicolare e costante: flusso E·2πrh.'],
 ['p', 'La carica dentro è λh. Allora E·2πrh = λh/ε₀. L’altezza h si semplifica, come deve: l’hai inventata tu.'],
 ['f', 'E = λ/(2πε₀r)', [['λ', 'densità lineare di carica, in C/m'], ['r', 'distanza dal filo']]],
 ['p', 'Nella pratica «molto lungo» vuol dire che sei vicino al filo rispetto alla sua lunghezza e lontano dalle estremità.'],
 ['h', 'Cilindro pieno'],
 ['p', 'Un cilindro isolante di raggio a ha densità ρ uniforme. Fuori racchiudi tutta la carica: è come un filo con λ = ρπa². Dentro racchiudi ρπr²h.'],
 ['f', 'E = ρr/(2ε₀) ,   r < a', [['ρ', 'densità di volume, in C/m³'], ['a', 'raggio del cilindro']]],
 ['fig', figCilindro(), 'Dentro è una retta, fuori un’iperbole. Le due parti si incontrano in r = a.'],
 ['p', 'Il 2 a denominatore distingue il cilindro dalla sfera, che ha 3, e dalla lastra, che ha 1. È il numero di direzioni in cui le linee possono allargarsi.'],
 ['es', 'Cilindro dentro un tubo conduttore', 'Un cilindro isolante di raggio 2,0 cm ha ρ = 5,0 μC/m³. Attorno c’è un tubo metallico neutro, fra 4,0 e 5,0 cm. Trova E a 1,0, 3,0, 4,5 e 8,0 cm dall’asse.', ['A 1,0 cm: E = 5,0 · 10⁻⁶ · 0,010/(2 · 8,85 · 10⁻¹²) = 2,82 · 10³ N/C.', 'λ = 5,0 · 10⁻⁶ · π · 0,020² = 6,28 · 10⁻⁹ C/m.', 'A 3,0 cm: E = 2 · 8,99 · 10⁹ · 6,28 · 10⁻⁹/0,030 = 3,76 · 10³ N/C.', 'A 4,5 cm sei nel metallo: E = 0.', 'A 8,0 cm: il tubo è neutro, quindi racchiudi ancora solo λ. E = 2 · 8,99 · 10⁹ · 6,28 · 10⁻⁹/0,080 = 1,41 · 10³ N/C.'], '2,82 kN/C; 3,76 kN/C; 0; 1,41 kN/C.'],
 ['p', 'Il tubo neutro non cambia il campo fuori dal metallo. Al suo interno però le cariche si spostano: ci arrivi nell’unità 7.'],
 ['err', 'Dimenticare la carica per unità di lunghezza quando il testo dà la carica totale Q del cilindro. In quel caso λ = Q/H, con H altezza vera del cilindro. L’altezza h della tua superficie invece deve sparire dal risultato.'],
 ['ricorda', ['Filo: λ/(2πε₀r), decresce come 1/r.', 'Dentro il cilindro pieno: ρr/(2ε₀).', 'Le basi hanno flusso zero.', 'L’altezza della superficie gaussiana si semplifica sempre.']],
 ['prova', [['A 5 cm da un filo E = 600 N/C. A 15 cm?', '200 N/C.'], ['Due fili paralleli uguali. Campo nel punto di mezzo?', 'Zero: i due campi sono opposti.'], ['Tubo sottile isolante carico: campo dentro?', 'Zero, come per il guscio sferico.']]]
] },

'e2b-3': { domanda: 'Una lastra carica ha uno spessore vero. Che campo c’è nel suo interno?', pezzi: [
 ['p', 'Mettiti esattamente a metà. A destra e a sinistra hai la stessa quantità di carica, che ti spinge in versi opposti: campo zero. Spostandoti verso una faccia, dietro di te resta sempre più carica. Il campo cresce fino alla faccia, poi, fuori, non cambia più.'],
 ['h', 'Piano sottile'],
 ['p', 'Ritrova con Gauss il risultato del <a href="#m/fisica_ii/b1/teoria/e1c-3">blocco 1</a>. Un cilindretto a cavallo del piano ha due basi di area A. Il campo le attraversa tutte e due uscendo; di lato il flusso è zero. Quindi 2EA = σA/ε₀, cioè E = σ/(2ε₀). Una riga, invece di un integrale.'],
 ['h', 'Lastra spessa'],
 ['p', 'La lastra ha spessore s e densità ρ. Metti l’origine nel piano di mezzo. Per simmetria E è perpendicolare alla lastra ed è opposto dalle due parti. Scegli un cilindretto simmetrico, da −x a +x.'],
 ['p', '<b>Dentro</b> (x < s/2): la carica racchiusa è ρ·2x·A, le basi sono due, quindi 2EA = 2ρxA/ε₀.'],
 ['f', 'E = ρx/ε₀ ,   x < s/2', [['x', 'distanza dal piano di mezzo'], ['ρ', 'densità di volume'], ['s', 'spessore della lastra']]],
 ['p', '<b>Fuori</b> (x > s/2): racchiudi tutto lo spessore, ρsA.'],
 ['f', 'E = ρs/(2ε₀) ,   x > s/2', [['ρs', 'carica per unità di area, come una σ']]],
 ['fig', figLastra(), 'La componente lungo x: negativa a sinistra, zero nel mezzo, positiva a destra. Non ci sono salti, perché la carica è distribuita nel volume.'],
 ['h', 'Più lastre'],
 ['p', 'Con più lastre hai due strade. O sommi i campi di ciascuna, oppure usi una sola superficie con una base in un punto dove sai già che E = 0. La seconda è quasi sempre più rapida: se una base ha flusso zero, l’altra dà subito E = Q_int/(ε₀A).'],
 ['p', 'Un trucco comodo: se la carica totale di tutte le lastre è zero, fuori da tutte il campo è zero.'],
 ['es', 'Lastra piena e lastra sottile opposte', 'Una lastra isolante occupa 0 < z < s con densità ρ > 0. Sul piano z = 2s c’è un foglio con σ = −ρs. Trova E ovunque.', ['Carica totale per unità di area: ρs − ρs = 0. Quindi E = 0 per z < 0 e per z > 2s.', 'Dentro la lastra: superficie con una base in z < 0 (E = 0) e l’altra in z. Racchiudi ρz: E = ρz/ε₀, verso +z.', 'Fra lastra e foglio, s < z < 2s: racchiudi ρs, quindi E = ρs/ε₀.', 'Controllo sul foglio: il campo passa da ρs/ε₀ a 0, un salto di −ρs/ε₀ = σ/ε₀. Torna.'], 'E = ρz/ε₀ nella lastra, ρs/ε₀ nello spazio vuoto, 0 fuori.'],
 ['p', 'Attenzione: qui il campo dentro la lastra è ρz/ε₀, con z misurata dalla faccia sinistra, e non ρx/ε₀ dal piano di mezzo. Il foglio ha aggiunto il suo campo. Le formule della lastra isolata non si copiano: si rifà il ragionamento.'],
 ['err', 'Contare una base sola quando il campo esce da tutte e due. Il fattore 2 c’è se le due basi hanno flusso uguale; sparisce se su una delle due E = 0.'],
 ['ricorda', ['Piano sottile: σ/(2ε₀).', 'Lastra: ρx/ε₀ dentro, ρs/(2ε₀) fuori.', 'Carica totale zero: campo zero all’esterno di tutte le lastre.', 'Conviene mettere una base dove E = 0.']],
 ['prova', [['In una lastra isolata dove il campo è metà di quello esterno?', 'A x = s/4 dal piano di mezzo.'], ['Raddoppi lo spessore tenendo ρ uguale. Il campo fuori?', 'Raddoppia.'], ['Due lastre uguali con +ρ e −ρ, affiancate. Campo fuori?', 'Zero.']]]
] },

'e2c-1': { domanda: 'Perché in auto, durante un temporale, sei al sicuro?', pezzi: [
 ['p', 'Perché la carrozzeria è un conduttore, e le cariche in un conduttore si spostano finché il campo al suo interno diventa zero. La carica del fulmine resta all’esterno. Le gomme non c’entrano.'],
 ['h', 'Dentro il metallo il campo è zero'],
 ['p', 'Se nel metallo ci fosse un campo, gli elettroni liberi si muoverebbero. In <b>equilibrio</b> non si muove nulla, quindi E = 0 in tutto il metallo. Gli elettroni ci mettono pochissimo a sistemarsi.'],
 ['p', 'Ora disegna una superficie gaussiana tutta dentro il metallo. Lì E = 0, quindi il flusso è zero, quindi la carica racchiusa è zero. Puoi farla piccola quanto vuoi: nel volume non c’è carica in eccesso. <b>La carica sta tutta sulla superficie</b>.'],
 ['h', 'Appena fuori'],
 ['p', 'Il campo non può avere una parte parallela alla superficie: sposterebbe gli elettroni. È <b>perpendicolare</b>. Prendi un cilindretto sottile, con una base appena dentro e una appena fuori. Dentro E = 0, di lato il flusso è zero: resta una base sola.'],
 ['f', 'E = σ/ε₀', [['σ', 'densità superficiale di carica in quel punto, in C/m²'], ['E', 'campo appena fuori, verso l’esterno se σ > 0']]],
 ['p', 'Il 2 non c’è, perché il campo esce da una parte sola. Il salto è comunque σ/ε₀, come per ogni superficie carica: qui passa da 0 a σ/ε₀, nel piano isolato da −σ/(2ε₀) a +σ/(2ε₀).'],
 ['f', 'E_{n,2} − E_{n,1} = σ/ε₀', [['E_n', 'componente perpendicolare alla superficie, dal lato 1 al lato 2'], ['σ', 'carica totale per unità di area sulla superficie']]],
 ['h', 'Gusci e cavità'],
 ['p', 'Un guscio conduttore ha una carica q nella cavità. La superficie verde nel disegno è tutta nel metallo: flusso zero, carica racchiusa zero. Quindi sulla <b>faccia interna</b> deve esserci −q. Il resto della carica del guscio va sulla <b>faccia esterna</b>.'],
 ['fig', figGuscio(), 'Carica q nella cavità di un guscio neutro: −q sulla faccia interna, +q su quella esterna. Nel metallo non ci sono linee.'],
 ['p', 'Se la cavità è vuota, sulla faccia interna non c’è carica e nella cavità il campo è zero, qualunque cosa succeda fuori. È lo <b>schermo elettrostatico</b>, o gabbia di Faraday. Il contrario non vale: una carica interna si sente anche fuori, a meno che il guscio sia collegato a terra.'],
 ['es', 'Sfera dentro un guscio', 'Una sfera metallica di raggio a ha carica +3 nC. Attorno, un guscio metallico fra b e c ha carica totale −1 nC. Trova le cariche sulle facce e il campo in ogni zona.', ['Sfera: +3 nC sulla superficie, E = 0 per r < a.', 'Fra a e b racchiudi 3 nC: E = k·3 nC/r², verso l’esterno.', 'Nel guscio E = 0, quindi sulla faccia interna ci sono −3 nC.', 'Faccia esterna: −1 − (−3) = +2 nC.', 'Fuori racchiudi 3 − 1 = 2 nC: E = k·2 nC/r².'], 'Facce del guscio: −3 nC e +2 nC. Il campo è zero nei metalli, k·3 nC/r² nell’intercapedine, k·2 nC/r² fuori.'],
 ['err', 'Usare σ/(2ε₀) vicino a un conduttore, oppure mettere tutta la carica del guscio sulla faccia esterna. Prima scrivi la carica della faccia interna con Gauss, poi ricavi quella esterna per differenza.'],
 ['ricorda', ['In equilibrio, nel metallo E = 0.', 'La carica in eccesso sta sulle superfici.', 'Appena fuori: E = σ/ε₀, perpendicolare.', 'Faccia interna: carica opposta a quella nella cavità.']],
 ['prova', [['Lastra conduttrice isolata con carica Q e area A (per faccia). Quanta carica su ogni faccia?', 'Q/2 per faccia; campo fuori Q/(2ε₀A).'], ['Guscio neutro con +q nella cavità, collegato a terra. Carica sulla faccia esterna?', 'Zero: fuori il campo diventa zero.'], ['Il campo appena fuori è 9,0 kN/C. Quanto vale σ?', '8,85 · 10⁻¹² · 9000 = 7,97 · 10⁻⁸ C/m².']]]
] },

'e2c-2': { domanda: 'Se ti danno il campo punto per punto, sai dire dove sono le cariche?', pezzi: [
 ['p', 'Sì. Applica la legge di Gauss a un cubetto piccolissimo attorno al punto. Se da lì esce più campo di quanto ne entra, dentro c’è carica positiva. Questa versione «in un punto» si chiama <b>forma locale</b>.'],
 ['int', 'Il Tipler si ferma alla forma integrale. La forma locale è nel Feynman (volume II, capitolo 4, paragrafo 6) e nelle prove vere serve: a volte ti danno il campo e chiedono la densità, soprattutto con i dielettrici.'],
 ['h', 'Dal cubetto alla divergenza'],
 ['p', 'Guarda le due facce perpendicolari a x, di area dy dz. Da quella destra esce Eₓ(x + dx), in quella sinistra entra Eₓ(x). La differenza è la derivata per dx. Il flusso delle due facce è quindi (∂Eₓ/∂x)·dx dy dz. Lo stesso vale per y e z.'],
 ['fig', figCubetto(), 'Escono più linee di quante ne entrano: nel cubetto c’è carica positiva.'],
 ['p', 'La somma delle tre derivate è la <a href="#m/analisi_ii/b7/teoria/v7b-2">divergenza</a>. La carica nel cubetto è ρ dx dy dz. Il volume si semplifica.'],
 ['f', 'div E = ∂Eₓ/∂x + ∂E_y/∂y + ∂E_z/∂z = ρ/ε₀', [['div E', 'flusso uscente per unità di volume, in quel punto'], ['ρ', 'densità di carica nello stesso punto, in C/m³']]],
 ['p', 'È il teorema della divergenza di Analisi II letto al contrario: ∮ E·n̂ dA = ∫ div E dV, e deve essere uguale a ∫ (ρ/ε₀) dV per ogni volume. Allora le due funzioni integrate sono uguali.'],
 ['h', 'Con le simmetrie'],
 ['p', 'Se E è radiale, la divergenza si scrive meglio così:'],
 ['f', 'div E = (1/r²)·d(r²E)/dr', [['r', 'distanza dal centro: simmetria sferica']]],
 ['f', 'div E = (1/r)·d(rE)/dr', [['r', 'distanza dall’asse: simmetria cilindrica']]],
 ['p', 'Non sono formule nuove: r²E e rE sono, a parte 4π e 2πh, il flusso attraverso la sfera o il cilindro. La derivata dice quanta carica aggiungi passando da r a r + dr.'],
 ['es', 'Dal campo alla densità', 'In una sfera di raggio R il campo è radiale e vale E = βr³. Trova la densità e la carica totale. Fuori non ci sono cariche e sulla superficie non c’è carica.', ['r²E = βr⁵, la derivata è 5βr⁴.', 'Divido per r²: div E = 5βr², quindi ρ = 5ε₀βr².', 'Carica totale con Gauss: Q = ε₀·4πR²·βR³ = 4πε₀βR⁵.', 'Controllo con l’integrale: ∫ 5ε₀βr²·4πr² dr = 20πε₀βR⁵/5 = 4πε₀βR⁵.'], 'ρ = 5ε₀βr²; Q = 4πε₀βR⁵.'],
 ['p', 'Dove non c’è carica la divergenza è zero, anche se il campo non lo è. Per la carica puntiforme r²E è costante: derivata zero, come deve essere, ovunque tranne nel punto della carica.'],
 ['err', 'Scrivere div E = dE/dr quando il campo è radiale. Manca l’allargamento della superficie. Con E = kq/r² avresti una densità diversa da zero nel vuoto.'],
 ['ricorda', ['div E = ρ/ε₀ in ogni punto.', 'Divergenza zero: lì non nascono e non finiscono linee.', 'Campo radiale: deriva r²E (sfera) o rE (cilindro), poi dividi.', 'Sulle superfici cariche usa il salto σ/ε₀, non la divergenza.']],
 ['prova', [['Dentro una sfera piena E = ρr/(3ε₀). Verifica la forma locale.', '(1/r²)·d(ρr³/(3ε₀))/dr = ρ/ε₀.'], ['E = (0, 0, cz) in una zona. Densità?', 'ε₀c.'], ['Fuori da un filo E = A/r. Densità?', 'Zero: rE è costante.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
