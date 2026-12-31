/* Teoria del Blocco 4 di Fisica II (condensatori e dielettrici). Traccia: Tipler–Mosca cap. 24; per P, D e condizioni al contorno Feynman, vol. II, cap. 10, e le dispense di Fitzpatrick.
 * Testi, esempi e figure sono nostri; figure con materie/analisi_ii/core/disegni.js. Ogni risultato è ricalcolato in tests/dati_fisica_ii_b4_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, C = T.C, D = g.DisII, M = Math, S = M.sin, K = M.cos, PI = M.PI, R3 = C.no || C.s;
function cer(x, y, r, c, w, tr, a, b) { return { p: function (t) { return [x + r * K(t), y + r * S(t)]; }, a: a || 0, b: b || 2 * PI, c: c || C.mu, w: w || 2, tr: tr }; }
function graf(o) { o.w = 335; o.h = o.h || 200; return D.piano(o); }
function rett(a, b, c, d) { return [[a, b], [c, b], [c, d], [a, d]]; }
function disc(r) { var P = [], i; for (i = 0; i < 48; i++) P.push([r * K(i * PI / 24), r * S(i * PI / 24)]); return P; }
function figTerra() { var L = [], F = [], i, t; for (i = 0; i < 8; i++) { t = (i + 0.5) * PI / 4; L.push([0.62 * K(t), 0.62 * S(t) - 0.1, '+', { a: 'middle', b: 1, c: R3 }], [1.72 * K(t), 1.72 * S(t) - 0.1, '−', { a: 'middle', b: 1, c: C.d }]); F.push([0.98 * K(t), 0.98 * S(t), 1.5 * K(t), 1.5 * S(t), C.p]); } return D.piano({ w: 335, x: [-3, 4], y: [-2.7, 2.3], assi: false, alt: 'Una sfera carica positiva dentro un guscio collegato a terra. Sul guscio, dal lato interno, ci sono cariche negative. Fuori non c’è campo.', zone: [{ P: disc(0.85), c: C.mu, op: 0.3 }], curve: [cer(0, 0, 0.85), cer(0, 0, 1.95, C.mu, 4)], fre: F, seg: [[1.95, 0, 3.1, 0, C.mu], [3.1, 0, 3.1, -1.6, C.mu], [2.7, -1.6, 3.5, -1.6, C.mu], [2.85, -1.8, 3.35, -1.8, C.mu], [3, -2, 3.2, -2, C.mu]], testi: L.concat([[3.1, -2.45, 'V = 0', { a: 'middle' }], [2.35, 1.6, 'E = 0'], [0, -0.1, 'Q', { a: 'middle', b: 1 }]]) }); }
function figPiano() { var L = [], F = [], i; for (i = 0; i < 6; i++) { F.push([0.6 + i * 0.8, 1.85, 0.6 + i * 0.8, 0.35, C.p]); L.push([0.6 + i * 0.8, 2.12, '+', { a: 'middle', b: 1, c: R3 }], [0.6 + i * 0.8, -0.22, '−', { a: 'middle', b: 1, c: C.d }]); } return D.piano({ w: 335, x: [-0.6, 6.4], y: [-0.7, 2.7], assi: false, alt: 'Due armature piane con cariche opposte. Il campo va dalla positiva alla negativa ed è uniforme.', seg: [[0.2, 2, 5, 2, R3, 0, 5], [0.2, 0.2, 5, 0.2, C.d, 0, 5], [5.4, 0.2, 5.4, 2, C.mu, 1]], fre: F, testi: L.concat([[5.55, 1, 'd'], [2.6, 2.42, 'area A, carica +Q', { a: 'middle' }], [2.6, -0.58, '−Q', { a: 'middle' }]]) }); }
function figCoassiale() { var F = [], i, t; for (i = 0; i < 10; i++) { t = i * PI / 5 + 0.3; F.push([0.72 * K(t), 0.72 * S(t), 1.75 * K(t), 1.75 * S(t), C.p]); } return D.piano({ w: 335, x: [-2.6, 4.6], y: [-2.2, 2.2], assi: false, alt: 'Sezione di un condensatore cilindrico o sferico: un conduttore interno di raggio a, uno esterno di raggio b, campo radiale fra i due.', zone: [{ P: disc(0.65), c: R3, op: 0.35 }], curve: [cer(0, 0, 0.65, R3, 3), cer(0, 0, 1.9, C.d, 4), cer(0, 0, 1.25, C.ok, 2, 1)], fre: F, testi: [[2.15, 1.3, 'raggio b, −Q', { c: C.d }], [2.15, 0.1, 'Gauss, raggio r', { c: C.ok }], [2.15, -1.2, 'raggio a, +Q', { c: R3 }]] }); }
function figRete() { function cond(x, y, v) { return v ? [[x - 0.45, y + 0.12, x + 0.45, y + 0.12, C.s, 0, 4], [x - 0.45, y - 0.12, x + 0.45, y - 0.12, C.s, 0, 4]] : [[x - 0.12, y - 0.45, x - 0.12, y + 0.45, C.s, 0, 4], [x + 0.12, y - 0.45, x + 0.12, y + 0.45, C.s, 0, 4]]; } return D.piano({ w: 335, x: [-0.4, 8.4], y: [-1.7, 1.9], assi: false, alt: 'A sinistra due condensatori in parallelo fra gli stessi due fili. A destra due condensatori in serie, uno dopo l’altro.', seg: cond(0.7, 0, 1).concat(cond(2.3, 0, 1), cond(5.3, 0, 0), cond(7, 0, 0), [[0.7, 0.12, 0.7, 1.1, C.mu], [2.3, 0.12, 2.3, 1.1, C.mu], [0.7, 1.1, 2.3, 1.1, C.mu], [0.7, -0.12, 0.7, -1.1, C.mu], [2.3, -0.12, 2.3, -1.1, C.mu], [0.7, -1.1, 2.3, -1.1, C.mu], [4.2, 0, 5.18, 0, C.mu], [5.42, 0, 6.88, 0, C.ok], [7.12, 0, 8.1, 0, C.mu]]), testi: [[1.5, 1.45, 'parallelo: stessa ΔV', { a: 'middle' }], [6.15, 1.45, 'serie: stessa Q', { a: 'middle' }], [4.78, 0.55, '+Q', { a: 'middle', c: R3 }], [5.8, 0.55, '−Q', { a: 'middle', c: C.d }], [6.48, 0.55, '+Q', { a: 'middle', c: R3 }], [7.5, 0.55, '−Q', { a: 'middle', c: C.d }], [6.15, -1.0, 'pezzo isolato, neutro', { a: 'middle', c: C.ok }]] }); }
function figCarica() { return graf({ x: [-0.35, 3.6], y: [-0.25, 2.5], tx: [[3, 'Q']], ty: [[2, 'ΔV']], nx: 'q', ny: 'V', alt: 'Differenza di potenziale in funzione della carica: una retta. L’area sotto la retta è l’energia, un triangolo.', zone: [{ P: [[0, 0], [3, 0], [3, 2]], c: C.ok, op: 0.3 }], curve: [{ f: function (x) { return x * 2 / 3; }, a: 0, b: 3, c: C.s, w: 3 }], seg: [[3, 0, 3, 2, C.mu, 1], [0, 2, 3, 2, C.mu, 1]], testi: [[1.55, 0.35, 'area = QΔV/2', { c: C.ok }], [0.5, 1.5, 'V = q/C', { c: C.s }]] }); }
function figInduce() { var L = [], F = [], i; for (i = 0; i < 6; i++) { F.push([0.5 + i, 2.55, 0.5 + i, i % 2 ? 0.45 : 1.98, C.p]); L.push([0.5 + i, 2.82, '+', { a: 'middle', b: 1, c: R3 }], [0.5 + i, -0.02, '−', { a: 'middle', b: 1, c: C.d }]); if (!(i % 2)) L.push([0.5 + i, 1.62, '−', { a: 'middle', b: 1, c: C.d }], [0.5 + i, 0.62, '+', { a: 'middle', b: 1, c: R3 }]); } return D.piano({ w: 335, x: [-0.4, 8], y: [-0.5, 3.3], assi: false, alt: 'Fra le armature c’è una lastra di dielettrico. Sulla sua faccia vicina all’armatura positiva ci sono cariche negative, sull’altra positive. Metà delle linee del campo si ferma sulla lastra.', zone: [{ P: rett(0, 0.5, 6, 1.95), c: C.s, op: 0.2 }], seg: [[0, 2.7, 6, 2.7, R3, 0, 5], [0, 0.25, 6, 0.25, C.d, 0, 5]], fre: F, testi: L.concat([[6.2, 2.62, '+σ'], [6.2, 1.72, '−σ_{pol}', { c: C.d }], [6.2, 0.68, '+σ_{pol}', { c: R3 }], [6.2, 0.12, '−σ']]) }); }
function figDipoli() { var L = [], i, j; for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) { L.push([0.55 + i, 0.32 + j * 0.8, '−', { a: 'middle', b: 1, c: C.d }], [0.95 + i, 0.32 + j * 0.8, '+', { a: 'middle', b: 1, c: R3 }]); } return D.piano({ w: 335, x: [-1.3, 8.2], y: [-0.7, 3.2], assi: false, alt: 'Un blocco di dipoli allineati. Dentro ogni più è accanto a un meno. Restano scoperti i meno sulla faccia sinistra e i più sulla faccia destra.', zone: [{ P: rett(0.25, 0, 0.75, 2.5), c: C.d, op: 0.3 }, { P: rett(5.75, 0, 6.25, 2.5), c: R3, op: 0.3 }], seg: [[0.25, 0, 6.25, 0, C.mu], [6.25, 0, 6.25, 2.5, C.mu], [6.25, 2.5, 0.25, 2.5, C.mu], [0.25, 2.5, 0.25, 0, C.mu]], fre: [[2.4, 2.8, 4.2, 2.8, C.s]], testi: L.concat([[4.35, 2.72, 'P', { b: 1, c: C.s }], [0.1, 1.15, '−σ_{pol}', { a: 'end', c: C.d }], [6.4, 1.15, '+σ_{pol}', { c: R3 }], [3.25, -0.45, 'dentro si compensano', { a: 'middle' }]]) }); }
function figDE() { return graf({ h: 215, x: [-0.35, 3.7], y: [-0.18, 1.5], tx: [[1, 'a'], [2, '2a'], [3, '3a']], nx: 'r', ny: 'D, ε₀E', alt: 'Cilindro dielettrico carico in modo uniforme. D cresce fino al bordo e poi decresce, senza salti. Il campo E dentro è più piccolo e in r uguale ad a fa un salto.', curve: [{ f: function (r) { return r; }, a: 0, b: 1, c: C.s, w: 3 }, { f: function (r) { return 1 / r; }, a: 1, b: 3.5, c: C.s, w: 3 }, { f: function (r) { return r / 2.5; }, a: 0, b: 1, c: C.p, w: 3, tr: 1 }], seg: [[1, 0.4, 1, 1, C.p, 1]], testi: [[1.15, 1.08, 'D: continuo', { c: C.s }], [1.12, 0.1, 'ε₀E: salta in r = a', { c: C.p }], [2.1, 0.68, 'fuori: ε₀E = D']] }); }
function figBordo() { var a = PI / 6, b = PI / 3, L = 1.9, l = L * S(a) / S(b); return D.piano({ w: 335, x: [-2.9, 4.2], y: [-1.9, 2.3], assi: false, alt: 'Una linea di campo passa dal vuoto a un dielettrico. La componente parallela al confine resta uguale, quella perpendicolare diventa più piccola: la linea si piega e si allontana dalla normale.', zone: [{ P: rett(-2.8, -1.8, 3, 0), c: C.s, op: 0.2 }], seg: [[-2.8, 0, 3, 0, C.mu], [0, -1.7, 0, 2.1, C.mu, 1]], fre: [[-L * S(a), L * K(a), 0, 0, C.p], [0, 0, l * S(b), -l * K(b), C.p]], curve: [cer(0, 0, 0.8, C.ok, 2, 0, PI / 2, PI / 2 + a), cer(0, 0, 0.55, C.ok, 2, 0, -PI / 2, -PI / 2 + b)], testi: [[-0.24, 0.98, 'θ₁', { a: 'middle', c: C.ok }], [0.42, -0.88, 'θ₂', { a: 'middle', c: C.ok }], [-1.5, 1.35, 'E₁', { a: 'middle', b: 1, c: C.p }], [1.4, -0.5, 'E₂', { b: 1, c: C.p }], [1.1, 0.9, '1: vuoto'], [-2.6, -1.4, '2: dielettrico'], [0.12, 1.9, 'normale']] }); }

SITO.teoria('fisica_ii', 'b4', {
'e4a': { filo: 'Finora le cariche erano date. Nei circuiti e nelle prove vere spesso conosci un potenziale e devi trovare le cariche. Qui impari a passare da uno all’altra: il ponte si chiama capacità.' },
'e4b': { filo: 'Un condensatore da solo fa poco. Qui impari a collegarne più di uno e a fare il bilancio dell’energia, che è la domanda più frequente negli esercizi di questo blocco.' },
'e4c': { filo: 'Metti un isolante fra le armature e la capacità aumenta. Prima vedi che cosa succede, poi perché, e alla fine impari un metodo che funziona anche quando il materiale non è uniforme.' },

'e4a-1': { domanda: 'Che cosa succede quando colleghi un oggetto carico alla terra con un filo?', pezzi: [
 ['p', 'La Terra è un conduttore enorme. Puoi darle o toglierle carica e il suo potenziale praticamente non cambia, come il livello del mare quando ci versi un secchio. Il conduttore collegato si porta allo stesso potenziale, che di solito si chiama zero.'],
 ['p', 'Attento: V = 0 non vuol dire «carica zero». Vuol dire che la carica si sistema da sola, qualunque essa sia, finché il potenziale è quello giusto.'],
 ['h', 'Che cosa è dato e che cosa si trova'],
 ['tab', ['Situazione', 'Conosci', 'Trovi'], [['conduttore isolato', 'la sua carica totale', 'il potenziale'], ['conduttore a terra', 'il potenziale, V = 0', 'la carica'], ['due conduttori con una batteria', 'la differenza ΔV', 'la carica spostata']]],
 ['p', 'Una batteria ideale tiene fissa la <b>differenza</b> di potenziale fra i suoi poli. Prende carica da un conduttore e la mette sull’altro. Se i due erano scarichi, alla fine hanno cariche opposte.'],
 ['p', 'Restano valide le regole dei <a href="#m/fisica_ii/b2/teoria/e2c-1">conduttori</a>: nel metallo E = 0, la carica sta sulle superfici, vicino alla superficie E = σ/ε₀.'],
 ['h', 'Una sfera dentro un guscio a terra'],
 ['fig', figTerra(), 'Il guscio è a terra. Le linee che partono dalla sfera finiscono tutte sulla sua faccia interna. Fuori non c’è campo.'],
 ['p', 'Il guscio e l’infinito hanno lo stesso potenziale, zero. Se fuori ci fosse un campo, sarebbe radiale e sempre dello stesso verso, e i due potenziali sarebbero diversi. Quindi fuori E = 0. Con Gauss la carica totale è zero, e sul guscio c’è −Q.'],
 ['p', 'Fra sfera e guscio il campo è quello della sola sfera, kQ/r². Integri fra i due raggi e trovi il potenziale della sfera:'],
 ['f', 'V_{sfera} = kQ(1/a − 1/b)', [['a', 'raggio della sfera'], ['b', 'raggio del guscio, a potenziale zero'], ['Q', 'carica della sfera']]],
 ['es', 'Quanto cambia con la terra', 'Una sfera di raggio 10 cm ha carica 5,0 nC. La circonda un guscio sottile di raggio 20 cm, neutro e isolato. Trova il potenziale della sfera. Poi collega il guscio a terra e ripeti il conto.', ['Guscio isolato: ha −5,0 nC dentro e +5,0 nC fuori. Fuori il campo è quello di 5,0 nC.', 'Potenziale del guscio: 8,99 · 10⁹ · 5,0 · 10⁻⁹/0,20 = 225 V.', 'Fra i due: 44,95 · (1/0,10 − 1/0,20) = 225 V.', 'Sfera, prima: 225 + 225 = 450 V.', 'Con la terra i +5,0 nC della faccia esterna se ne vanno. Il guscio passa a 0 V, la differenza resta la stessa: la sfera è a 225 V.'], '450 V con il guscio isolato, 225 V con il guscio a terra.'],
 ['err', 'Scrivere che un conduttore a terra è scarico. È scarico solo se vicino non c’è nient’altro. Con una carica accanto, la terra manda sul conduttore la carica che serve per tenerlo a zero.'],
 ['ricorda', ['A terra: V fissato, carica da trovare.', 'Isolato: carica fissata, V da trovare.', 'La batteria fissa ΔV, non le cariche.', 'Un guscio a terra scherma: fuori non arriva nulla.']],
 ['prova', [['Una sfera carica è dentro un guscio a terra. Raddoppi la sua carica. Quanto campo c’è fuori?', 'Zero, come prima.'], ['Stacchi il guscio dalla terra dopo averlo collegato. La sua carica?', 'Resta −Q: adesso è isolato.'], ['Due lastre scariche vengono collegate a una batteria. Una prende +3 nC. E l’altra?', '−3 nC.']]]
] },

'e4a-2': { domanda: 'Quanta carica ci sta in un condensatore da 1 μF?', pezzi: [
 ['p', 'Dipende da quanto «spingi». Con 1 volt ce ne sta 1 μC, con 10 volt 10 μC. La carica è sempre proporzionale alla differenza di potenziale, e il rapporto è la <b>capacità</b>. È come un secchio cilindrico: più è largo, più acqua serve per alzare il livello di un centimetro.'],
 ['p', 'Un <b>condensatore</b> è fatto di due conduttori, le armature, con cariche +Q e −Q. Quando si dice «la carica del condensatore» si intende Q, quella dell’armatura positiva. La somma è zero.'],
 ['f', 'C = Q/ΔV', [['C', 'capacità, in farad (1 F = 1 C/V)'], ['Q', 'carica dell’armatura positiva'], ['ΔV', 'differenza di potenziale fra le armature, presa positiva']]],
 ['p', 'Perché sono proporzionali? Se raddoppi tutte le cariche, il campo raddoppia in ogni punto, e quindi raddoppia anche ΔV. Il rapporto resta uguale: dipende solo da forma, misure e materiale.'],
 ['h', 'Il condensatore piano'],
 ['fig', figPiano(), 'Due armature vicine. Il campo è uniforme e sta quasi tutto nello spazio in mezzo.'],
 ['p', 'Se le armature sono vicine, puoi trattarle come <a href="#m/fisica_ii/b2/teoria/e2b-3">due piani infiniti</a> con densità +σ e −σ. In mezzo i due campi si sommano, fuori si annullano:'],
 ['f', 'E = σ/ε₀ = Q/(ε₀A)', [['σ', 'densità sulla faccia interna delle armature, Q/A'], ['A', 'area di una sola armatura']]],
 ['p', 'Il campo è uniforme, quindi ΔV = Ed = Qd/(ε₀A). Dividi Q per ΔV: la carica si semplifica.'],
 ['f', 'C = ε₀A/d', [['d', 'distanza fra le armature'], ['ε₀', '8,85 · 10⁻¹² F/m, la costante di prima in unità più comode']]],
 ['p', 'Torna con il buon senso. Con più area la carica sta più larga e il campo è più debole. Con meno distanza basta meno tensione per lo stesso campo.'],
 ['p', 'Un farad è enorme: a 1 mm di distanza servirebbero armature di 113 km². Nella pratica trovi pF, nF e μF.'],
 ['es', 'Un condensatore fatto in casa', 'Due fogli di alluminio quadrati, di lato 20 cm, distano 0,50 mm, nell’aria. Li colleghi a una pila da 9,0 V. Trova capacità, carica e campo.', ['Area: 0,20² = 0,040 m².', 'C = 8,85 · 10⁻¹² · 0,040/(5,0 · 10⁻⁴) = 7,1 · 10⁻¹⁰ F, cioè 0,71 nF.', 'Q = CΔV = 7,08 · 10⁻¹⁰ · 9,0 = 6,4 · 10⁻⁹ C.', 'E = ΔV/d = 9,0/(5,0 · 10⁻⁴) = 1,8 · 10⁴ V/m. Per l’aria il limite è circa 3 · 10⁶ V/m: siamo lontani dalla scintilla.'], 'C = 0,71 nF, Q = 6,4 nC, E = 18 kV/m.'],
 ['err', 'Usare σ/(2ε₀) fra le armature. È il campo di una sola. In mezzo ce ne sono due che si sommano. Il valore σ/(2ε₀) serve solo per la forza che un’armatura fa sull’altra.'],
 ['ricorda', ['C = Q/ΔV: carica di una sola armatura.', 'Dipende dalla geometria, non da Q.', 'Piano: C = ε₀A/d.', 'Batteria collegata: ΔV fissa. Staccata: Q fissa.']],
 ['prova', [['Un condensatore da 2 μF ha 10 μC. ΔV?', '5 V.'], ['Triplichi l’area e triplichi la distanza. C?', 'Non cambia.'], ['A batteria staccata allontani le armature. Il campo in mezzo?', 'Non cambia: σ è la stessa.']]]
] },

'e4a-3': { domanda: 'Il cavo dell’antenna ha un filo al centro e una calza di rame intorno. È un condensatore anche lui?', pezzi: [
 ['p', 'Sì: due conduttori separati da un isolante. Ogni metro di cavo ha la sua capacità, e nei cavi lunghi si fa sentire. La forma è diversa da quella piana, ma il metodo è sempre lo stesso.'],
 ['h', 'Quattro passi che valgono sempre'],
 ['p', '1) Metti +Q su un’armatura e −Q sull’altra. 2) Trova E in mezzo con la legge di Gauss. 3) Integra E da un’armatura all’altra e trovi ΔV. 4) Dividi Q per ΔV. Se alla fine compare ancora Q, c’è un errore.'],
 ['fig', figCoassiale(), 'La stessa sezione vale per il cavo e per i gusci sferici. La superficie di Gauss sta fra i due conduttori: dentro c’è solo la carica di quello interno.'],
 ['h', 'Cilindrico'],
 ['p', 'Cilindro interno di raggio a, esterno di raggio b, lunghezza L. In mezzo il campo è quello di un <a href="#m/fisica_ii/b2/teoria/e2b-2">filo</a> con densità Q/L. L’integrale di 1/r fra a e b è il logaritmo del rapporto.'],
 ['f', 'ΔV = (Q/(2πε₀L))·ln(b/a)', [['a, b', 'raggi delle due superfici affacciate'], ['L', 'lunghezza, molto più grande di b']]],
 ['f', 'C_{cil} = 2πε₀L/ln(b/a)', [['C_{cil}', 'capacità del condensatore cilindrico'], ['ln(b/a)', 'conta solo il rapporto fra i raggi']]],
 ['h', 'Sferico'],
 ['p', 'Due gusci concentrici di raggi a e b. In mezzo il campo è kQ/r² e la differenza di potenziale è kQ(1/a − 1/b). Mettendo a denominatore comune:'],
 ['f', 'C_{sf} = 4πε₀ab/(b − a)', [['C_{sf}', 'capacità del condensatore sferico'], ['b − a', 'spessore dello spazio fra i gusci']]],
 ['p', 'Due controlli utili. Se b è lontanissimo, ab/(b − a) diventa a: resta 4πε₀a, la capacità di una sfera isolata. Se invece b è appena più grande di a, ab vale circa a² e ritrovi ε₀·4πa²/d, cioè un condensatore piano con l’area della sfera.'],
 ['es', 'Un cavo e una sfera', 'Un cavo coassiale ha raggi 0,50 mm e 2,5 mm. Quanto vale la capacità di 10 m di cavo, se in mezzo c’è il vuoto? E quella di una sfera conduttrice isolata di raggio 10 cm?', ['Cavo: ln(b/a) = ln 5 = 1,609.', '2πε₀L = 5,56 · 10⁻¹¹ · 10 = 5,56 · 10⁻¹⁰ F.', 'C = 5,56 · 10⁻¹⁰/1,609 = 3,5 · 10⁻¹⁰ F.', 'Sfera: C = R/k = 0,10/(8,99 · 10⁹) = 1,1 · 10⁻¹¹ F.'], '0,35 nF per il cavo, 11 pF per la sfera.'],
 ['err', 'Mettere nel logaritmo lo spessore al posto del rapporto, cioè ln(b − a). L’argomento di un logaritmo deve essere un numero senza unità: se dentro ci sono dei metri, hai sbagliato.'],
 ['ricorda', ['Q, poi E con Gauss, poi ΔV, poi C.', 'Cilindrico: 2πε₀L/ln(b/a).', 'Sferico: 4πε₀ab/(b − a).', 'Sfera isolata: 4πε₀a, cioè a/k.']],
 ['prova', [['Un condensatore sferico ha b = 2a. Quante volte la capacità della sfera di raggio a isolata?', '2 volte.'], ['Raddoppi la lunghezza di un cavo. C?', 'Raddoppia.'], ['Stesso cavo, ma il filo interno più sottile. C?', 'Diminuisce: b/a cresce.']]]
] },

'e4b-1': { domanda: 'Hai solo condensatori da 10 μF e te ne serve uno da 5 μF. Come fai?', pezzi: [
 ['p', 'Ne metti due uno dopo l’altro. Per capire perché, chiediti sempre che cosa hanno in comune: la tensione o la carica.'],
 ['fig', figRete(), 'In parallelo i due condensatori toccano gli stessi due fili. In serie il pezzo verde in mezzo non tocca nient’altro.'],
 ['h', 'Parallelo: stessa tensione'],
 ['p', 'Le armature di sopra sono collegate fra loro, quindi sono un conduttore solo, allo stesso potenziale. Lo stesso vale per quelle di sotto. ΔV è uguale, le cariche si sommano. È come avere armature più grandi.'],
 ['f', 'C_{par} = C₁ + C₂', [['C₁, C₂', 'capacità dei due condensatori'], ['C_{par}', 'capacità dell’unico condensatore che li sostituisce']]],
 ['h', 'Serie: stessa carica'],
 ['p', 'Il pezzo in mezzo è isolato. Se all’inizio era neutro, resta neutro: con −Q da una parte ha +Q dall’altra. La carica è uguale, le tensioni si sommano: ΔV = Q/C₁ + Q/C₂. È come avere una distanza più grande.'],
 ['f', '1/C_{ser} = 1/C₁ + 1/C₂', [['C_{ser}', 'capacità equivalente, sempre minore della più piccola']]],
 ['p', 'Per due soli condensatori conviene ricordarla già girata: prodotto diviso somma. Con tre o più, somma i reciproci.'],
 ['f', 'C_{ser} = C₁C₂/(C₁ + C₂)', [['C₁C₂', 'prodotto'], ['C₁ + C₂', 'somma: controlla le unità, viene una capacità']]],
 ['p', 'Se due condensatori erano già carichi prima di collegarli, queste regole non bastano. Allora scrivi due equazioni: la carica totale di ogni pezzo isolato non cambia, e alla fine le tensioni devono accordarsi.'],
 ['es', 'Una rete e poi un ricollegamento', 'Un condensatore da 6,0 μF è in serie a un gruppo formato da 2,0 μF e 1,0 μF in parallelo. Il tutto è a 12 V. Trova cariche e tensioni.', ['Parallelo: 2,0 + 1,0 = 3,0 μF.', 'Serie: 6,0 · 3,0/9,0 = 2,0 μF.', 'Carica totale: 2,0 · 12 = 24 μC. È la carica del condensatore da 6,0 μF.', 'Su di lui: 24/6,0 = 4,0 V. Sul gruppo: 24/3,0 = 8,0 V.', 'Nel gruppo: 2,0 · 8,0 = 16 μC e 1,0 · 8,0 = 8,0 μC. La somma è 24 μC.'], '24 μC e 4,0 V sul primo; 16 μC e 8,0 μC, a 8,0 V, sugli altri due.'],
 ['err', 'Fermarsi a 1/C. Se 1/C = 1/3 + 1/6 = 1/2, la capacità è 2, non 1/2. Controlla che in serie il risultato sia più piccolo di tutti e due.'],
 ['ricorda', ['Parallelo: stessa ΔV, capacità sommate.', 'Serie: stessa Q, reciproci sommati.', 'In serie il più piccolo prende più tensione.', 'La serie vale se il pezzo in mezzo era neutro.']],
 ['prova', [['Tre condensatori da 6 μF in serie?', '2 μF.'], ['Gli stessi tre in parallelo?', '18 μF.'], ['Due uguali in serie a 10 V. Tensione su ognuno?', '5 V.']]]
] },

'e4b-2': { domanda: 'Il flash di una macchina fotografica si carica in qualche secondo e si scarica in un millesimo. Dove tiene l’energia?', pezzi: [
 ['p', 'In un condensatore. Caricarlo costa lavoro, perché devi portare carica positiva su un’armatura che è già positiva. All’inizio è gratis, alla fine ogni coulomb costa ΔV joule.'],
 ['fig', figCarica(), 'Mentre la carica cresce, la tensione cresce in proporzione. Il lavoro totale è l’area del triangolo.'],
 ['p', 'Sommi i lavori (q/C)·dq da 0 a Q. Il fattore 1/2 è quello dell’area di un triangolo: in media la tensione è metà di quella finale.'],
 ['f', 'U = Q²/(2C) = QΔV/2 = CΔV²/2', [['U', 'energia elettrostatica, in J'], ['Q, ΔV', 'valori alla fine della carica']]],
 ['p', 'Le tre forme danno lo stesso numero. Scegli quella con la quantità che non cambia. Batteria staccata: Q²/(2C). Batteria collegata: CΔV²/2. Per più conduttori vale ancora <a href="#m/fisica_ii/b3/teoria/e3c-2">la formula con i potenziali</a>, metà della somma di QV.'],
 ['h', 'L’energia sta nel campo'],
 ['p', 'Metti nella formula C = ε₀A/d e ΔV = Ed. Viene ε₀E²/2 moltiplicato per Ad, il volume fra le armature. Puoi quindi dire che ogni metro cubo di campo contiene una certa energia:'],
 ['f', 'u = ε₀E²/2', [['u', 'densità di energia nel vuoto, in J/m³'], ['E', 'campo in quel punto']]],
 ['p', 'L’abbiamo ricavata per il piano, ma vale per qualunque campo. Se E cambia da punto a punto, integri u sul volume. Per una sfera ogni guscio ha volume 4πr² dr.'],
 ['h', 'Quando la batteria resta collegata'],
 ['p', 'La batteria fa lavoro anche lei: carica spostata per tensione, cioè ΔV·ΔQ. L’energia del condensatore cambia solo di metà. Nel bilancio vanno messi tutti e due, più il lavoro di chi muove le armature.'],
 ['es', 'Allontanare le armature, in due modi', 'Un condensatore piano da 100 pF è carico a 200 V. Raddoppi la distanza. Quanto lavoro fai se la batteria è staccata? E se è collegata?', ['Energia iniziale: 100 · 10⁻¹² · 200²/2 = 2,0 · 10⁻⁶ J. La nuova capacità è 50 pF.', 'Staccata: Q è fissa, C si dimezza, U raddoppia. Il tuo lavoro è +2,0 · 10⁻⁶ J.', 'Collegata: U finale = 50 · 10⁻¹² · 200²/2 = 1,0 · 10⁻⁶ J, quindi ΔU = −1,0 · 10⁻⁶ J.', 'La carica passa da 20 nC a 10 nC. La batteria fa lavoro 200 · (−10 · 10⁻⁹) = −2,0 · 10⁻⁶ J: riprende energia.', 'Bilancio: il tuo lavoro è ΔU meno quello della batteria, −1,0 + 2,0 = +1,0 μJ.'], '2,0 μJ a batteria staccata, 1,0 μJ a batteria collegata. In tutti e due i casi il lavoro è positivo: le armature si attirano.'],
 ['err', 'Con la batteria collegata, dire che il tuo lavoro è ΔU. Qui ΔU è negativo, eppure devi tirare. Manca il lavoro della batteria.'],
 ['ricorda', ['Il fattore 1/2 viene dalla tensione che cresce.', 'Q fissa: U = Q²/(2C). ΔV fissa: U = CΔV²/2.', 'u = ε₀E²/2, ovunque ci sia campo nel vuoto.', 'La batteria fa lavoro ΔV·ΔQ.']],
 ['prova', [['Raddoppi la tensione di un condensatore. U?', 'Diventa 4 volte più grande.'], ['E = 1000 V/m. Densità di energia?', '4,4 · 10⁻⁶ J/m³.'], ['Una batteria da 10 V sposta 3 μC. Lavoro?', '30 μJ.']]]
] },

'e4c-1': { domanda: 'Infili un foglio di plastica fra le armature di un condensatore carico e la tensione scende. Dove è finita?', pezzi: [
 ['p', 'La carica sulle armature è ancora tutta lì: non aveva una strada per andarsene. È il campo che è diminuito. La plastica, che si chiama <b>dielettrico</b>, cioè isolante, crea un campo suo contro quello delle armature.'],
 ['p', 'Se riempi tutto lo spazio, il campo si divide per un numero che dipende dal materiale, la <b>costante dielettrica relativa</b> ε_r. Vale 1 nel vuoto, quasi 1 nell’aria, circa 2 o 3 in molte plastiche, 80 nell’acqua. Nelle prove si chiama spesso solo ε, nel Tipler κ.'],
 ['f', 'E = E₀/ε_r', [['E₀', 'campo con le stesse cariche sulle armature, ma nel vuoto'], ['ε_r', 'costante dielettrica relativa, senza unità, mai minore di 1']]],
 ['p', 'Stessa Q e ΔV divisa per ε_r: la capacità è moltiplicata per ε_r.'],
 ['f', 'C = ε_rC₀', [['C₀', 'capacità con il vuoto in mezzo'], ['C', 'capacità con lo spazio pieno di dielettrico']]],
 ['h', 'Prima domanda da farsi: la batteria c’è?'],
 ['tab', ['', 'Staccata', 'Collegata'], [['carica Q', 'uguale', '× ε_r'], ['tensione ΔV', '÷ ε_r', 'uguale'], ['campo E', '÷ ε_r', 'uguale'], ['energia U', '÷ ε_r', '× ε_r']]],
 ['h', 'Quando il dielettrico non riempie tutto'],
 ['fig', figInduce(), 'Uno strato di dielettrico fra le armature. Una parte delle linee si ferma sulle cariche comparse sulle sue facce: dentro ne passano meno.'],
 ['p', 'Uno strato parallelo alle armature si comporta come due condensatori in serie: uno vuoto spesso d − h e uno pieno spesso h. Le linee attraversano prima l’uno e poi l’altro. Se invece il dielettrico copre solo una parte dell’area, a tutta altezza, sono due condensatori in parallelo.'],
 ['f', 'C = ε₀A/((d − h) + h/ε_r)', [['h', 'spessore dello strato di dielettrico'], ['d', 'distanza fra le armature'], ['h/ε_r', 'lo strato «vale» come uno spessore più piccolo di vuoto']]],
 ['p', 'La posizione dello strato non conta: vicino a un’armatura o in mezzo, la somma degli spessori vuoti è la stessa.'],
 ['es', 'Una lastra di vetro', 'Un condensatore piano ha armature di 200 cm² a distanza 3,0 mm. È collegato a 300 V. Infili una lastra di vetro spessa 2,0 mm, con ε_r = 5,0. Trova la capacità prima e dopo e il campo nei due strati.', ['Prima: C₀ = 8,85 · 10⁻¹² · 0,020/0,0030 = 5,9 · 10⁻¹¹ F.', 'Spessore equivalente: 1,0 + 2,0/5,0 = 1,4 mm.', 'Dopo: C = 8,85 · 10⁻¹² · 0,020/0,0014 = 1,26 · 10⁻¹⁰ F.', 'Nell’aria: E = 300/0,0014 = 2,14 · 10⁵ V/m. Nel vetro cinque volte meno: 4,3 · 10⁴ V/m.', 'Controllo: 2,14 · 10⁵ · 0,0010 + 4,29 · 10⁴ · 0,0020 = 300 V.'], 'Da 59 pF a 126 pF. Campo 214 kV/m nell’aria, 43 kV/m nel vetro.'],
 ['err', 'Dividere E per ε_r in ogni caso. Vale a parità di carica sulle armature. Se la batteria è collegata e lo spazio è pieno, E resta ΔV/d.'],
 ['ricorda', ['Spazio pieno: C = ε_rC₀.', 'Prima guarda se la batteria è collegata.', 'Strato parallelo alle armature: serie.', 'Dielettrico affiancato al vuoto: parallelo.']],
 ['prova', [['Batteria staccata, ε_r = 4. La tensione da 100 V diventa?', '25 V.'], ['Dielettrico con ε_r = 3 su metà dell’area, a tutta altezza. C?', '2C₀.'], ['Uno strato di metallo spesso h al posto del dielettrico. C?', 'ε₀A/(d − h): come ε_r infinito.']]]
] },

'e4c-2': { domanda: 'Un isolante non ha cariche libere di muoversi. Allora come fa a indebolire il campo?', pezzi: [
 ['p', 'Le sue cariche non viaggiano, ma si spostano di pochissimo. In ogni molecola il più va un po’ da una parte e il meno dall’altra. Oppure le molecole sono già dei piccoli <a href="#m/fisica_ii/b1/teoria/e1b-4">dipoli</a>, come nell’acqua, e il campo le orienta. In tutti e due i casi ottieni tanti dipoli in fila: il materiale si è <b>polarizzato</b>.'],
 ['fig', figDipoli(), 'Dipoli allineati. Dentro ogni + ha accanto un −. Restano scoperte solo le cariche sulle due facce.'],
 ['p', 'Per descriverli tutti insieme si usa il vettore P: il momento di dipolo di un metro cubo di materiale. Punta dal meno al più, quindi, nei casi comuni, nel verso del campo.'],
 ['h', 'Dove compaiono le cariche'],
 ['p', 'Sulla faccia da cui P esce restano scoperti i più, su quella in cui entra i meno. Se P è inclinato conta solo la parte perpendicolare alla faccia.'],
 ['f', 'σ_{pol} = P·n̂', [['σ_{pol}', 'densità di carica di polarizzazione sulla superficie, in C/m²'], ['P', 'polarizzazione, in C/m²'], ['n̂', 'versore perpendicolare alla superficie, uscente dal dielettrico']]],
 ['p', 'Nel volume, se P è uniforme, ogni carica trova la sua vicina e non resta nulla. Se P cambia da punto a punto, la compensazione non è perfetta. Se da un cubetto esce più P di quanto ne entri, dentro è rimasta carica negativa: ecco il meno.'],
 ['f', 'ρ_{pol} = −div P', [['ρ_{pol}', 'densità di carica di polarizzazione nel volume, in C/m³'], ['div P', 'divergenza: quanto P «nasce» in quel punto']]],
 ['p', 'La somma di tutte le cariche di polarizzazione è zero, sempre. Il corpo era neutro e lo è ancora. Usala come controllo alla fine di ogni esercizio.'],
 ['h', 'Il legame con il campo'],
 ['p', 'In un materiale lineare e isotropo P è proporzionale al campo che c’è davvero dentro, non a quello di prima.'],
 ['f', 'P = ε₀(ε_r − 1)E', [['E', 'campo totale dentro il materiale'], ['ε_r − 1', 'si chiama suscettività e si indica con χ']]],
 ['p', 'Torniamo al condensatore pieno. Dentro E = σ/(ε₀ε_r), quindi sulle facce del dielettrico |σ_pol| = σ(1 − 1/ε_r). È sempre meno di σ: il campo si indebolisce ma non si annulla.'],
 ['es', 'Quanta carica compare', 'Fra due armature con densità ±8,85 μC/m² c’è un dielettrico con ε_r = 4,0. Trova il campo, P e la densità sulle facce. Verifica che il campo torni sommando tutte le cariche.', ['Nel vuoto sarebbe E₀ = 8,85 · 10⁻⁶/(8,85 · 10⁻¹²) = 1,0 · 10⁶ V/m.', 'Con il dielettrico: E = 1,0 · 10⁶/4,0 = 2,5 · 10⁵ V/m.', 'P = 8,85 · 10⁻¹² · 3,0 · 2,5 · 10⁵ = 6,6 · 10⁻⁶ C/m².', 'P è perpendicolare alle facce: |σ_pol| = 6,6 μC/m², con segno opposto all’armatura vicina.', 'Verifica: restano 8,85 − 6,64 = 2,21 μC/m², che danno 2,21 · 10⁻⁶/(8,85 · 10⁻¹²) = 2,5 · 10⁵ V/m.'], 'E = 250 kV/m, P = 6,6 μC/m², ±6,6 μC/m² sulle facce.'],
 ['err', 'Sbagliare il segno sulla faccia vicina all’armatura positiva. La normale esce dal dielettrico, quindi lì punta contro P: σ_pol è negativa. Il più attira il meno.'],
 ['ricorda', ['P è il momento di dipolo per unità di volume.', 'Superficie: P·n̂, con n̂ uscente.', 'Volume: −div P, zero se P è uniforme.', 'Le cariche di polarizzazione sommano a zero.']],
 ['prova', [['Un cilindretto ha P uniforme parallelo all’asse. Dove sono le cariche?', 'Sulle due basi: +P e −P. Sulla superficie laterale niente.'], ['ε_r molto grande. |σ_pol|?', 'Quasi σ: il campo dentro è quasi zero, come in un metallo.'], ['P = (ax, 0, 0). ρ_pol?', '−a.']]]
] },

'e4c-3': { domanda: 'Per trovare il campo ti servono le cariche di polarizzazione, ma per trovare loro ti serve il campo. Come se ne esce?', pezzi: [
 ['p', 'Con un vettore costruito apposta, che ignora le cariche di polarizzazione e guarda solo quelle che hai messo tu. Queste ultime si chiamano <b>cariche libere</b>: quelle sulle armature, o quelle distribuite dentro un isolante carico.'],
 ['h', 'Da dove viene'],
 ['p', 'La <a href="#m/fisica_ii/b2/teoria/e2c-2">legge di Gauss</a> vale per tutte le cariche, libere e di polarizzazione: ε₀ div E = ρ_lib + ρ_pol. Ma ρ_pol = −div P. Porti il termine dall’altra parte e a destra resta solo ρ_lib. Quello che c’è dentro la divergenza si chiama D.'],
 ['f', 'D = ε₀E + P', [['D', 'vettore spostamento elettrico, in C/m²'], ['E', 'campo totale'], ['P', 'polarizzazione']]],
 ['f', '∮ D·n̂ dA = Q_{lib}', [['Q_{lib}', 'carica libera dentro la superficie chiusa'], ['∮', 'flusso uscente: non c’è ε₀, perché è già in D']]],
 ['p', 'In un materiale lineare metti P = ε₀(ε_r − 1)E e i due pezzi si sommano:'],
 ['f', 'D = ε₀ε_rE', [['ε_r', 'può cambiare da punto a punto: usa il valore del punto in cui sei']]],
 ['h', 'Il metodo delle prove vere'],
 ['p', '1) Riconosci la simmetria e scegli la superficie di Gauss, come nel vuoto. 2) Trova D contando solo le cariche libere. 3) Dividi per ε₀ε_r, materiale per materiale, e hai E. 4) P = D − ε₀E. 5) Dalle formule di prima ricavi σ_pol e ρ_pol. 6) Controlla che la loro somma sia zero.'],
 ['fig', figDE(), 'Cilindro dielettrico carico in modo uniforme, con ε_r = 2,5. D non si accorge del bordo. E invece salta, perché sul bordo c’è carica di polarizzazione.'],
 ['p', 'Il metodo funziona quando c’è simmetria sferica, cilindrica o piana, e il materiale la rispetta. Altrimenti non puoi portare D fuori dall’integrale.'],
 ['es', 'Una carica dentro una sfera di plastica', 'Una carica puntiforme q sta nel centro di una sfera di dielettrico di raggio R e costante ε_r. Fuori c’è il vuoto. Trova D, E, P e la carica di polarizzazione sulla superficie.', ['Gauss per D, sfera di raggio r: D · 4πr² = q, quindi D = q/(4πr²) dentro e fuori.', 'Dentro: E = kq/(ε_rr²). Fuori: E = kq/r², come se la plastica non ci fosse.', 'P = D − ε₀E = (1 − 1/ε_r)·q/(4πr²) dentro, zero fuori.', 'Superficie r = R: σ_pol = P(R), carica totale 4πR²P(R) = q(1 − 1/ε_r).', 'Volume: r²P è costante, quindi ρ_pol = 0. La carica opposta, −q(1 − 1/ε_r), sta tutta attorno alla carica puntiforme.'], 'E si divide per ε_r solo dentro la sfera. Sulla superficie c’è q(1 − 1/ε_r).'],
 ['err', 'Mettere nella legge di Gauss per D anche le cariche di polarizzazione, oppure lasciare ε₀ a destra. Se scrivi D a sinistra, a destra c’è solo Q_lib.'],
 ['ricorda', ['Prima D, poi E, poi P, poi le cariche.', '∮ D·n̂ dA = Q_{lib}, senza ε₀.', 'D = ε₀ε_rE con ε_r del punto.', 'ε_r non uniforme: il metodo è lo stesso.']],
 ['prova', [['Fuori da un corpo dielettrico neutro e simmetrico che circonda una carica q, il campo cambia?', 'No: D = q/(4πr²) ed ε_r = 1.'], ['Fra due piani con ±σ, ε_r = 5. D?', 'σ.'], ['Unità di D?', 'C/m², come σ e P.']]]
] },

'e4c-4': { domanda: 'Un raggio di luce si piega quando entra nell’acqua. Anche le linee di campo si piegano?', pezzi: [
 ['p', 'Sì, ma al contrario: entrando nel dielettrico si allontanano dalla normale. Il motivo è che sul confine ci sono cariche di polarizzazione, e queste cambiano solo una delle due componenti del campo.'],
 ['p', 'Dividi il campo in due parti: una <b>tangente</b> al confine, cioè parallela, e una <b>normale</b>, cioè perpendicolare. Le due seguono regole diverse.'],
 ['fig', figBordo(), 'La parte parallela al confine è la stessa sopra e sotto. Quella perpendicolare si riduce. La freccia si corica.'],
 ['h', 'La parte tangente di E non cambia'],
 ['p', 'Prendi un rettangolo stretto a cavallo del confine e fai un giro completo. Il campo è conservativo: il lavoro è zero. I lati corti li fai tendere a zero, restano i due lunghi, percorsi in versi opposti. Quindi le due componenti tangenti sono uguali.'],
 ['f', 'E_{1t} = E_{2t}', [['E_{1t}, E_{2t}', 'componente di E parallela al confine, nei due materiali']]],
 ['h', 'La parte normale di D non cambia'],
 ['p', 'Ora prendi un cilindretto piatto a cavallo del confine. Se sul confine non c’è carica libera, il flusso di D che entra da una base esce dall’altra.'],
 ['f', 'D_{1n} = D_{2n}', [['D_{1n}, D_{2n}', 'componente di D perpendicolare al confine'], ['σ', 'se sul confine c’è densità libera σ, la differenza D₂n − D₁n vale σ']]],
 ['p', 'Con D = ε₀ε_rE la seconda diventa ε₁E₁n = ε₂E₂n: la componente normale di E salta, ed è più piccola dove ε_r è più grande. Dividi una regola per l’altra e trovi come cambia l’angolo.'],
 ['f', 'tan θ₂/tan θ₁ = ε₂/ε₁', [['θ₁, θ₂', 'angoli fra il campo e la normale'], ['ε₁, ε₂', 'costanti relative dei due materiali']]],
 ['h', 'Accanto a un conduttore'],
 ['p', 'Dentro il metallo E = 0. La parte tangente è continua, quindi è zero anche fuori: il campo arriva perpendicolare. La parte normale di D vale σ, la densità libera. Se il conduttore è immerso in un dielettrico, il campo vicino è σ/(ε₀ε_r).'],
 ['p', 'Due casi servono sempre. Strati paralleli alle armature: il campo è tutto normale, D è uguale ovunque. Dielettrico affiancato al vuoto fra le stesse armature: il campo è tutto tangente al confine, quindi è E a essere uguale, mentre D e la carica sulle armature cambiano.'],
 ['es', 'Da aria a vetro', 'Nell’aria il campo vale 200 V/m e forma 45° con la normale alla superficie di una lastra di vetro con ε_r = 5,0. Trova il campo nel vetro, in modulo e direzione.', ['Componenti nell’aria: 200/√2 = 141 V/m, sia tangente sia normale.', 'Tangente nel vetro: ancora 141 V/m.', 'Normale nel vetro: 141/5,0 = 28 V/m.', 'Modulo: √(141² + 28²) = 144 V/m.', 'Angolo: tan θ₂ = 5,0 · 1 = 5,0, quindi θ₂ = 79°.'], '144 V/m, a 79° dalla normale: quasi parallelo alla superficie.'],
 ['err', 'Dividere per ε_r tutto il vettore. Il campo è E₀/ε_r solo se è perpendicolare al confine. Qui avresti trovato 40 V/m invece di 144 V/m.'],
 ['ricorda', ['Tangente: continua quella di E.', 'Normale: continua quella di D, senza carica libera.', 'Le linee si allontanano dalla normale dove ε_r è più grande.', 'Accanto a un conduttore il campo è perpendicolare.']],
 ['prova', [['Il campo è parallelo alla superficie di una lastra sottile e lunga. Dentro quanto vale?', 'Uguale a fuori: è tutto tangente.'], ['Il campo è perpendicolare, ε_r = 4. Dentro?', 'Un quarto di quello fuori.'], ['Dal materiale con ε_r = 6 al vuoto, tan θ₁ = 3. tan θ₂?', '0,5.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
