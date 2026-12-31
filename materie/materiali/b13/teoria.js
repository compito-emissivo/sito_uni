/* Teoria del Blocco 13 di Materiali strutturali · capitolo 14 del libro: corrosione e protezione (p. 322–358). Testo e disegni scritti per questo sito. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGMAT) return;
var T = g.TEORIA, P = g.PAGMAT, C = T.C, s = T.scritta, L = T.linea, F = T.freccia, B = T.palla, R = T.riq, f = P.F, m = P.m;
function mez(x, y, t, o) { return s(x, y, t, Object.assign({ a: 'middle' }, o)); }
function via(d, c, w, fill, op) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + c + '" stroke-width="' + (w || 2) + '"' + (fill ? ' fill-opacity="' + (op || 0.2) + '"' : '') + ' stroke-linejoin="round" stroke-linecap="round"/>'; }
function box(x, y, w, h, c, op, tr) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '" fill-opacity="' + (op === undefined ? 0.2 : op) + '" stroke="' + c + '" stroke-width="2"' + (tr ? ' stroke-dasharray="5 4"' : '') + '/>'; }
function ion(x, y, r, c, t) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="2"/>' + mez(x, y + 6, t, { b: 1 }); }

function figGoccia() {
 var h = via('M34 112 Q50 28 167 24 Q284 28 300 112 z', C.p, 2, C.p, 0.12) + box(14, 112, 306, 38, C.mu, 0.25);
 h += via('M136 112 Q167 146 198 112 z', C.d, 2, C.d, 0.35) + F(167, 110, 167, 78, C.d) + mez(167, 66, 'Fe²⁺', { c: C.d, b: 1 });
 h += via('M150 138 Q100 146 70 124', C.s, 2) + via('M184 138 Q234 146 264 124', C.s, 2) + F(76, 129, 66, 119, C.s) + F(258, 129, 268, 119, C.s) + s(92, 137, 'e⁻', { c: C.s }) + s(228, 137, 'e⁻', { c: C.s });
 h += mez(70, 98, 'OH⁻', { c: C.p }) + mez(264, 98, 'OH⁻', { c: C.p }) + F(40, 20, 58, 52, C.p) + F(294, 20, 276, 52, C.p) + mez(36, 16, 'O₂') + mez(298, 16, 'O₂');
 return T.svg(334, 178, 'Goccia sul ferro: al centro il ferro si scioglie, ai bordi l’ossigeno prende gli elettroni.', h + mez(167, 170, 'centro: anodo · bordi: catodo'));
}
function figPila() {
 var h = box(20, 74, 130, 88, C.p, 0.12) + box(184, 74, 130, 88, C.p, 0.12) + box(150, 74, 34, 88, C.mu, 0.2) + box(72, 48, 26, 92, C.d, 0.35) + box(236, 48, 26, 92, C.ok, 0.35);
 h += via('M85 48 L85 24 L249 24 L249 48', C.s, 2.5) + F(130, 24, 206, 24, C.s) + mez(167, 16, 'elettroni', { c: C.s });
 h += mez(46, 66, 'Fe', { c: C.d, b: 1 }) + mez(288, 66, 'Cu', { c: C.ok, b: 1 }) + F(100, 116, 128, 116, C.d) + mez(124, 104, 'Fe²⁺') + F(300, 116, 266, 116, C.ok) + mez(290, 104, 'Cu²⁺');
 return T.svg(334, 204, 'Pila ferro e rame: gli elettroni vanno dal ferro al rame.', h + mez(85, 182, 'anodo: si consuma', { c: C.d }) + mez(249, 182, 'catodo: cresce', { c: C.ok }) + mez(167, 200, 'in mezzo, il setto poroso'));
}
function figScala() {
 function y(e) { return 24 + (0.9 - e) * 96; }
 var h = L(150, 14, 150, 196, C.mu, 0, 2.5); [['Ag', 0.8, C.ok, '+0,80'], ['Cu', 0.34, C.ok, '+0,34'], ['H', 0, C.s, '0'], ['Fe', -0.44, C.d, '−0,44'], ['Zn', -0.763, C.d, '−0,76']].forEach(function (q) { h += L(142, y(q[1]), 158, y(q[1]), q[2], 0, 3) + s(132, y(q[1]) + 5, q[0], { a: 'end', c: q[2], b: 1 }) + s(166, y(q[1]) + 5, q[3]); });
 return T.svg(334, 206, 'Scala dei potenziali: in alto i nobili, in basso quelli che si corrodono.', h + F(54, 100, 54, 34, C.ok) + mez(54, 26, 'nobile', { c: C.ok }) + F(54, 120, 54, 182, C.d) + mez(54, 198, 'si corrode', { c: C.d }) + via('M226 ' + y(0.34) + ' l14 0 l0 ' + (0.78 * 96) + ' l-14 0', C.p, 2) + s(248, y(-0.05) + 5, '0,78 V', { c: C.p, b: 1 }));
}
function figNern() {
 return T.grafico({ w: 334, h: 224, sx: 52, titolo: 'Meno ioni, più voglia di sciogliersi', alt: 'Il potenziale del ferro cresce di 29,5 millivolt ogni volta che la concentrazione decuplica.', x: [-6, 0.4, 'log c'], y: [-0.66, -0.4, 'E (V)'], tx: [[-6, '−6'], [-4, '−4'], [-2, '−2'], [0, '0']], ty: [[-0.6, '−0,60'], [-0.5, '−0,50'], [-0.44, '−0,44']], curve: [{ f: function (x) { return -0.44 + 0.0295 * x; }, c: C.p, da: -6, a: 0.2 }], aree: [], seg: [[-3, -0.66, -3, -0.5285, C.s]], punti: [[-3, -0.5285, C.s], [0, -0.44, C.ok]], testi: [[-4.6, -0.49, '−0,529 V', C.s], [-2.6, -0.42, 'standard', C.ok]] });
}
function figPour() {
 var X = function (p) { return 44 + p * 19; }, Y = function (e) { return 30 + (1.4 - e) * 78; };
 var h = '<rect x="' + X(0) + '" y="' + Y(1.4) + '" width="266" height="' + (2.5 * 78) + '" fill="none" stroke="' + C.mu + '"/>';
 h += via('M' + X(0) + ' ' + Y(-0.617) + ' L' + X(9) + ' ' + Y(-0.617) + ' L' + X(14) + ' ' + Y(-0.912) + ' L' + X(14) + ' ' + Y(-1.1) + ' L' + X(0) + ' ' + Y(-1.1) + ' z', C.ok, 2, C.ok, 0.2);
 h += via('M' + X(0) + ' ' + Y(-0.617) + ' L' + X(9) + ' ' + Y(-0.617) + ' L' + X(1.8) + ' ' + Y(0.77) + ' L' + X(1.8) + ' ' + Y(1.4) + ' L' + X(0) + ' ' + Y(1.4) + ' z', C.d, 2, C.d, 0.2);
 h += via('M' + X(1.8) + ' ' + Y(1.4) + ' L' + X(1.8) + ' ' + Y(0.77) + ' L' + X(9) + ' ' + Y(-0.617) + ' L' + X(14) + ' ' + Y(-0.912) + ' L' + X(14) + ' ' + Y(1.4) + ' z', C.p, 2, C.p, 0.12);
 h += L(X(0), Y(0), X(14), Y(-0.826), C.s, 1) + L(X(0), Y(1.23), X(14), Y(0.404), C.s, 1);
 h += mez(X(2.25), Y(0.2), 'corrosione', { c: C.d, b: 1 }) + mez(X(9), Y(0.16), 'passività possibile', { c: C.p, b: 1 }) + mez(X(4), Y(-0.92), 'immunità', { c: C.ok, b: 1 }) + s(X(10.6), Y(0.75), 'ossigeno', { c: C.s }) + s(X(10.6), Y(-0.5), 'idrogeno', { c: C.s });
 [[0, 0], [7, 7], [14, 14]].forEach(function (q) { h += mez(X(q[0]), Y(-1.1) + 18, String(q[1])); }); [[1, '1'], [0, '0'], [-1, '−1']].forEach(function (q) { h += s(38, Y(q[0]) + 5, q[1], { a: 'end' }); });
 return T.svg(334, 252, 'Mappa del ferro in acqua: corrosione in basso a sinistra, passività a destra, immunità in fondo.', h + s(8, 20, 'E (V)') + s(X(10.6), Y(-1.1) + 18, 'pH'));
}
function figTafel() {
 return T.grafico({ w: 334, h: 236, sx: 46, titolo: 'Due rette di Tafel', alt: 'Dal potenziale di equilibrio partono una retta che sale e una che scende.', x: [-9, -4, 'log i'], y: [-0.7, 0.05, 'E (V)'], tx: [[-8, '−8'], [-6, '−6'], [-4, '−4']], ty: [[0, '0'], [-0.3, '−0,3'], [-0.6, '−0,6']], curve: [{ f: function (x) { return -0.3 + 0.1 * (x + 8); }, c: C.d, da: -8, a: -4.9 }, { f: function (x) { return -0.3 - 0.1 * (x + 8); }, c: C.p, da: -8, a: -4.4 }], aree: [], seg: [[-9, -0.3, -8, -0.3, C.mu], [-6, -0.3, -6, -0.1, C.s]], punti: [[-8, -0.3, C.s]], testi: [[-7.9, -0.02, 'anodica: si scioglie', C.d], [-8.7, -0.62, 'catodica', C.p], [-5.8, -0.24, 'η = 0,2 V', C.s], [-8.8, -0.24, 'i₀', C.s]] });
}
function figLim() {
 return T.grafico({ w: 334, h: 216, sx: 46, titolo: 'Quando l’ossigeno non arriva', alt: 'La curva catodica scende piano e poi precipita alla corrente limite.', x: [-8, -4, 'log i'], y: [-0.9, 0.1, 'E (V)'], tx: [[-8, '−8'], [-6, '−6'], [-4.6, '−4,6']], ty: [[0, '0'], [-0.4, '−0,4'], [-0.8, '−0,8']], curve: [{ f: function (x) { return -0.1 * (x + 8) + 0.0295 * Math.log(1 - Math.pow(10, x + 4.6)) / Math.LN10; }, c: C.p, da: -8, a: -4.63 }], aree: [], seg: [[-4.6, -0.9, -4.6, 0.05, C.s], [-4.602, -0.40, -4.602, -0.9, C.p]], punti: [], testi: [[-7, -0.05, 'comanda la reazione', C.p], [-7.5, -0.7, 'comanda la diffusione', C.p], [-4.5, -0.05, 'iₗ', C.s]] });
}
function figEvans() {
 return T.grafico({ w: 334, h: 244, sx: 52, titolo: 'Dove si incrociano', alt: 'La retta del nichel sale, quella dell’idrogeno scende: si incrociano nel punto di corrosione.', x: [-9, -5, 'log i'], y: [-0.29, 0.03, 'E (V)'], tx: [[-9, '−9'], [-8, '−8'], [-6.97, '−6,97']], ty: [[0, '0'], [-0.103, '−0,103'], [-0.25, '−0,25']], curve: [{ f: function (x) { return -0.25 + 0.11 * (x + 8.301); }, c: C.d, da: -8.301, a: -5.9 }, { f: function (x) { return -0.1 * (x + 8); }, c: C.p, da: -8, a: -5.4 }], aree: [], seg: [[-9, -0.1033, -6.967, -0.1033, C.s], [-6.967, -0.29, -6.967, -0.1033, C.s]], punti: [[-6.967, -0.1033, C.s], [-8.301, -0.25, C.d], [-8, 0, C.p]], testi: [[-7.5, -0.015, 'idrogeno', C.p], [-7.8, -0.255, 'nichel', C.d]] });
}
function figPass() {
 var h = F(44, 196, 316, 196) + F(44, 196, 44, 14) + s(52, 20, 'E') + s(284, 214, 'log i');
 h += via('M84 176 L230 128 Q252 118 226 112 L112 104 Q96 102 96 92 L96 56 Q98 44 130 40 L250 22', C.p, 3);
 h += L(44, 118, 244, 118, C.mu, 1) + L(44, 48, 110, 48, C.mu, 1);
 return T.svg(334, 222, 'Curva di un metallo che si passiva: la corrente sale, crolla, resta bassa e poi risale.', h + s(160, 172, 'attivo', { c: C.d, b: 1 }) + s(110, 80, 'passivo', { c: C.ok, b: 1 }) + s(196, 54, 'transpassivo', { c: C.d, b: 1 }) + s(256, 126, 'i critica') + L(96, 100, 96, 196, C.mu, 1) + s(102, 190, 'i passiva'));
}
function figAree() {
 function k(x0, a, b, tt, c) { return box(x0, 60, 150, 34, C.mu, 0.12) + box(x0, 60, a, 34, C.d, 0.4) + box(x0 + a, 60, b, 34, C.ok, 0.25) + mez(x0 + 75, 122, tt, { c: c, b: 1 }); }
 var h = k(6, 22, 128, 'bucato in fretta', C.d) + k(178, 128, 22, 'dura a lungo', C.ok);
 [0, 1, 2].forEach(function (i) { h += F(12 + i * 5, 56, 12 + i * 5, 30, C.d); }); [0, 1, 2].forEach(function (i) { h += F(200 + i * 42, 56, 200 + i * 42, 44, C.d); });
 return T.svg(334, 156, 'Anodo piccolo con catodo grande contro anodo grande con catodo piccolo.', h + mez(84, 18, 'poco acciaio') + mez(253, 18, 'tanto acciaio') + mez(167, 148, 'rosso acciaio, verde rame'));
}
function figPit() {
 var h = box(14, 74, 306, 80, C.mu, 0.25) + L(14, 72, 142, 72, C.ok, 0, 5) + L(192, 72, 320, 72, C.ok, 0, 5) + via('M142 72 Q122 130 167 138 Q212 130 192 72 z', C.d, 2, C.d, 0.35);
 h += mez(167, 96, 'H⁺ Cl⁻', { b: 1 }) + mez(167, 122, 'Fe²⁺', { c: C.d, b: 1 }) + F(86, 34, 86, 66, C.p) + F(248, 34, 248, 66, C.p) + mez(86, 28, 'O₂') + mez(248, 28, 'O₂') + F(140, 32, 158, 66, C.s) + mez(140, 26, 'Cl⁻', { c: C.s });
 return T.svg(334, 180, 'Un pit: fuori catodo con ossigeno, dentro anodo acido e ricco di cloruri.', h + mez(66, 98, 'catodo') + mez(268, 98, 'catodo') + mez(167, 174, 'fuori il film passivo, dentro il buco'));
}
function figCromo() {
 return T.grafico({ w: 334, h: 214, sx: 42, titolo: 'Il cromo vicino al bordo di grano', alt: 'Il cromo scende sotto il 12% accanto al carburo sul bordo.', x: [-4, 4, 'distanza'], y: [0, 24, 'Cr (%)'], tx: [[0, 'bordo']], ty: [[12, '12'], [18, '18']], curve: [{ f: function (x) { return 18 - 11 * Math.exp(-x * x / 0.9); }, c: C.p, da: -4, a: 4 }, { f: function () { return 12; }, c: C.s, da: -4, a: 4, tr: 1 }], aree: [], seg: [], punti: [], testi: [[-3.7, 9, 'limite inox', C.s], [1.3, 6, 'zona scoperta', C.d]] });
}
function figSCC() {
 function o(x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="52" fill="' + c + '" fill-opacity="0.18" stroke="' + c + '" stroke-width="2"/>'; }
 return T.svg(334, 206, 'Tre cerchi che si incrociano: trazione, ambiente specifico, lega sensibile.', o(134, 72, C.d) + o(200, 72, C.p) + o(167, 126, C.s) + s(74, 28, 'trazione', { a: 'end', c: C.d, b: 1 }) + s(258, 28, 'ambiente', { c: C.p, b: 1 }) + mez(167, 198, 'lega sensibile', { c: C.s, b: 1 }) + mez(167, 96, 'SCC', { b: 1 }));
}
function figGraffio() {
 function k(tt, c1, fondo, sotto, c2) { var h = box(8, 84, 144, 54, C.mu, 0.28) + box(8, 62, 56, 22, c1, 0.35) + box(96, 62, 56, 22, c1, 0.35) + mez(80, 20, tt, { c: c1, b: 1 }) + mez(80, 124, 'acciaio'); return h + fondo + mez(80, 164, sotto, { c: c2, b: 1 }); }
 return [T.svg(160, 176, 'Cromo graffiato: si buca l’acciaio sotto.', k('cromo', C.p, via('M64 84 Q80 118 96 84 z', C.d, 2, C.d, 0.5) + F(80, 78, 80, 44, C.d), 'si buca l’acciaio', C.d)), T.svg(160, 176, 'Zinco graffiato: si consuma lo zinco.', k('zinco', C.s, F(56, 60, 56, 36, C.d) + F(104, 60, 104, 36, C.d), 'si consuma lo zinco', C.ok))];
}
function figOss() {
 return T.grafico({ w: 334, h: 222, sx: 36, titolo: 'Tre modi di crescere', alt: 'Ossido lineare, parabolico e logaritmico.', x: [0, 10, 'tempo'], y: [0, 10, 'ossido'], tx: [], ty: [], curve: [{ f: function (x) { return x * 0.95; }, c: C.d, da: 0, a: 9.6 }, { f: function (x) { return 2 * Math.sqrt(x); }, c: C.p, da: 0, a: 9.6 }, { f: function (x) { return 0.8 * Math.log(1 + 12 * x) / Math.LN10; }, c: C.ok, da: 0, a: 9.6 }], aree: [], seg: [], punti: [], testi: [[3.6, 7.6, 'lineare', C.d], [6.2, 4, 'parabolica', C.p], [6, 0.5, 'logaritmica', C.ok]] });
}

g.SITO.teoria('materiali', 'b13', {
'm14': { filo: 'Il ferro in natura è ruggine. L’altoforno lo trasforma in metallo pagando energia, e lui appena può torna indietro. In questo capitolo impari tre cose: se un metallo si corrode, quanto in fretta, e come fermarlo.' },

'm14-1': { domanda: 'Perché un cancello arrugginisce e un anello d’oro no?', pezzi: [
 ['p', 'Quasi tutti i metalli in natura sono ossidi. Per ottenere il metallo ci metti energia. La **corrosione** è la strada di ritorno: il metallo cede elettroni all’ambiente e torna composto. Il libro la chiama antimetallurgia.'],
 ['h', 'Prima domanda: può succedere?'],
 ['p', 'Risponde l’energia libera, la stessa ΔG che conosci da Chimica. Se scende, la reazione va da sola.'],
 ['tab', ['Metallo', 'Con l’acido (pH 0)', 'Con l’ossigeno (pH 7)', 'Come si chiama'], [['zinco, ferro', 'ΔG negativo', 'ΔG negativo', 'attivi'], ['rame, argento', 'ΔG positivo', 'ΔG negativo', 'seminobili'], ['oro, platino', 'ΔG positivo', 'ΔG positivo', 'nobili']]],
 ['p', 'Ecco perché esistono pepite d’oro e non pepite di zinco.'],
 ['h', 'Due reazioni alla volta'],
 ['p', 'Nell’acqua la corrosione è elettrica. Il metallo perde elettroni in un punto e qualcun altro li prende in un altro punto.'],
 ['ul', ['**Anodo**: il metallo si ossida e si scioglie. Fe → Fe²⁺ + 2e⁻.', '**Catodo**: qualcosa si riduce. In acqua naturale ½O₂ + H₂O + 2e⁻ → 2OH⁻. In acido 2H⁺ + 2e⁻ → H₂.']],
 ['p', 'Gli elettroni ceduti e quelli presi sono **sempre gli stessi**: il metallo non può accumulare carica. Se fermi una delle due reazioni, si ferma anche l’altra. Mezza corrosione non esiste.'],
 ['h', 'Il caso della goccia'],
 ['fig', figGoccia(), 'Il ferro si buca dove l’ossigeno manca, non dove ce n’è di più.'],
 ['p', 'L’ossigeno arriva facilmente ai bordi e a fatica al centro. I bordi diventano catodo, il centro anodo. Si chiama **aerazione differenziale**, e spiega anche i pali che si corrodono sotto il livello dell’acqua.'],
 ['h', 'E la ruggine?'],
 ['p', 'Gli ioni Fe²⁺ incontrano OH⁻ e fanno Fe(OH)₂. L’ossigeno lo ossida ancora, fino a Fe₂O₃ idrato: la polvere rossa. È porosa, quindi non protegge, e sotto si continua.'],
 ['idea', 'Attività, immunità, passività. Attivo: si corrode. Immune: non può. Passivo: potrebbe, ma si è coperto con un film e va lentissimo.'],
 ['err', 'Dire che «il catodo si corrode perché lì c’è l’ossigeno». Il catodo è la parte protetta. Si scioglie sempre l’**anodo**.'],
 ['ricorda', ['Corrosione: ritorno spontaneo all’ossido.', 'Anodo si ossida, catodo riduce qualcosa.', 'Stessi elettroni da una parte e dall’altra.', 'Dove manca ossigeno c’è l’anodo.', 'A umido: elettrochimica. A secco: ossidazione a caldo.']],
 ['prova', [['Perché togliere l’ossigeno dall’acqua di una caldaia rallenta la corrosione?', 'Togli la reazione catodica. Senza chi prende gli elettroni, il ferro non può cederli.'], ['Zinco purissimo in acido: si vedono zone anodiche e catodiche separate?', 'No. Servono punti diversi, per esempio impurezze di ferro.']]]
] },

'm14-2': { domanda: 'Se collego due metalli, quale dei due si sacrifica?', pezzi: [
 ['p', 'Metti ferro e rame in acqua e uniscili con un filo. Gli elettroni partono dal ferro e arrivano al rame. Il ferro si consuma, il rame è protetto.'],
 ['fig', figPila(), 'Gli elettroni passano nel filo, gli ioni attraverso il setto.'],
 ['h', 'La classifica'],
 ['p', 'Per sapere chi cede si confronta ogni metallo con lo stesso riferimento, l’**elettrodo standard a idrogeno**, che vale 0 per convenzione. Condizioni: ioni 1 mol/L, 25 °C, 1 atm.'],
 ['fig', figScala(), 'Più è in basso, più cede volentieri. La distanza fra due metalli è la tensione della pila.'],
 ['tab', ['Coppia', 'E° (V)', 'Coppia', 'E° (V)'], [['Au³⁺/Au', '+1,420', 'Ni²⁺/Ni', '−0,250'], ['Ag⁺/Ag', '+0,800', 'Cd²⁺/Cd', '−0,403'], ['Cu²⁺/Cu', '+0,340', 'Fe²⁺/Fe', '−0,440'], ['H⁺/H₂', '0', 'Zn²⁺/Zn', '−0,763'], ['Pb²⁺/Pb', '−0,126', 'Al³⁺/Al', '−1,662']]],
 ['h', 'La tensione e l’energia'],
 ['f', f('fem = E_{catodo} − E_{anodo}'), [[m('E_{catodo}'), 'il potenziale più alto (V)'], [m('E_{anodo}'), 'il potenziale più basso (V)']]],
 ['f', f('ΔG = −z·F·fem'), [['z', 'elettroni scambiati'], ['F', '96 500 C/mol'], ['fem', 'tensione della pila (V)']]],
 ['p', 'Fem positiva vuol dire ΔG negativo: va da sola.'],
 ['es', 'Ferro e zinco (prova di luglio 2022)', 'E° del ferro −0,440 V, dello zinco −0,763 V. Due elettroni.', ['Lo zinco è più in basso: si ossida. Zn → Zn²⁺ + 2e⁻.', 'Il ferro si riduce. Fe²⁺ + 2e⁻ → Fe.', 'Somma: Zn + Fe²⁺ → Zn²⁺ + Fe.', 'fem: −0,440 + 0,763 = 0,323 V.', 'ΔG: −2 · 96500 · 0,323 = −62339 J/mol.'], '0,323 V e circa −62 kJ/mol: spontanea.'],
 ['slide', 'A p. 330 il libro scrive ΔG > 0 quando il catodo ha potenziale più alto e ΔG < 0 nel caso contrario. È al rovescio: basta la sua stessa formula di p. 329, e la riga subito sotto dice che la corrosione chiede ΔG < 0. Nelle figure 14.4 e 14.5 c’è anche 0,1 M per il ferro, ma 0,780 e 0,323 V valgono con 1 M; e nella 14.5 gli ioni a destra devono essere zinco, non rame.'],
 ['int', 'All’esame scrivi prima le due semireazioni, poi la somma, poi i numeri. Chi si ossida è quello con il potenziale più **basso**.'],
 ['err', 'Moltiplicare E° per 2 quando raddoppi una semireazione. Il potenziale non si moltiplica. Si moltiplica l’energia, e a quello pensa già z.'],
 ['ricorda', ['Più basso in classifica: si ossida, è l’anodo.', 'fem = più alto meno più basso.', 'ΔG = −z·F·fem, negativo se va da sola.', 'La tabella vale per ioni 1 mol/L.']],
 ['prova', [['Vite d’acciaio su lamiera di rame bagnata: chi si buca?', 'L’acciaio: −0,440 contro +0,340.'], ['Pila argento e rame: quanto vale la fem?', '0,800 − 0,340 = 0,460 V, con il rame che si scioglie.']]]
] },

'm14-3': { domanda: 'E se le concentrazioni non sono quelle della tabella?', pezzi: [
 ['p', 'La tabella dei potenziali vale con ioni 1 mol/L. In un tubo d’acqua ce ne sono milioni di volte meno. **Meno ioni** ci sono in giro, più il metallo ha voglia di mandarne: il suo potenziale scende.'],
 ['f', f('E = E_0 + §f{R·T}{z·F}·§t{ln}(c)'), [[m('E_0'), 'potenziale standard (V)'], ['z', 'elettroni scambiati'], ['c', 'concentrazione degli ioni (mol/L)']]],
 ['p', 'A 25 °C, passando ai logaritmi in base 10:'],
 ['f', f('E = E_0 + §f{0,059}{z}·§t{log}(c)'), [['0,059', 'volt, vale solo a 25 °C'], ['z', 'per Fe²⁺, Zn²⁺, Cd²⁺ vale 2']]],
 ['fig', figNern(), 'Ferro. Ogni zero in meno nella concentrazione toglie 29,5 mV.'],
 ['es', 'Il ferro in acqua con pochi ioni', 'Fe²⁺ a 10⁻³ mol/L, E° = −0,440 V.', ['log di 10⁻³ fa −3.', '0,059/2 · (−3) = −0,0885.', '−0,440 − 0,0885 = −0,5285.'], '−0,529 V: più facile da corrodere.'],
 ['slide', 'A p. 331 lo stesso conto parte da −0,409 V, mentre la Tabella 14.2 del libro dà −0,440 V. All’esame usa il valore scritto nel testo. A p. 329 la formula generale ha i prodotti sopra e i reagenti sotto con il segno più: per una riduzione è il contrario, gli ioni vanno sopra. L’esempio di p. 331 è giusto.'],
 ['h', 'Una pila con metalli diversi'],
 ['es', 'Cadmio e ferro (Es. p. 56, n. 3)', 'Cd²⁺ a 2·10⁻³ mol/L, Fe²⁺ a 0,4 mol/L.', ['log(0,002) = −2,699. Cadmio: −0,403 − 0,0295 · 2,699 = −0,4826 V.', 'log(0,4) = −0,398. Ferro: −0,440 − 0,0295 · 0,398 = −0,4517 V.', 'Adesso è il cadmio il più basso.', '−0,4517 + 0,4826 = 0,0309 V.'], '0,031 V. Si ossida il cadmio: Cd + Fe²⁺ → Cd²⁺ + Fe.'],
 ['p', 'Guarda bene: con la sola tabella avresti detto il ferro. Le concentrazioni hanno **ribaltato** il risultato. Quando i due E° sono vicini, il conto va fatto sempre.'],
 ['h', 'Stesso metallo, due concentrazioni'],
 ['p', 'È una **pila di concentrazione**. I due E° si cancellano:'],
 ['f', f('fem = §f{0,059}{z}·§t{log}(§f{c_{alta}}{c_{bassa}})'), [[m('c_{alta}'), 'dove gli ioni si depositano: catodo'], [m('c_{bassa}'), 'dove il metallo si scioglie: anodo']]],
 ['p', 'La natura cerca di pareggiare: scioglie metallo dove ci sono pochi ioni e lo deposita dove ce ne sono troppi.'],
 ['h', 'E per idrogeno e ossigeno conta il pH'],
 ['tab', ['Reazione catodica', 'Potenziale (V)', 'A pH 7'], [['idrogeno', '−0,059 · pH', '−0,413'], ['ossigeno', '1,23 − 0,059 · pH', '+0,817']]],
 ['slide', 'Sempre a p. 331, nella riga dell’ossigeno è stampato 0,59 invece di 0,059, e la reazione ha 2 elettroni mentre per pareggiare le cariche ne servono 4: O₂ + 4H⁺ + 4e⁻ → 2H₂O.'],
 ['err', 'Usare 0,059 a 80 °C. Quel numero contiene la temperatura. Lontano da 25 °C torna a R·T/(z·F).'],
 ['ricorda', ['Meno ioni, potenziale più basso.', '0,059 diviso z per ogni potenza di dieci.', 'Pila di concentrazione: anodo dove ci sono meno ioni.', 'Idrogeno e ossigeno scendono di 59 mV per unità di pH.']],
 ['prova', [['Due elettrodi di zinco, uno in 0,1 e uno in 0,001 mol/L. Chi si scioglie e quanto vale la fem?', 'Quello in 0,001. Due decadi: 0,0295 · 2 = 0,059 V.'], ['Perché l’acqua acida senza ossigeno corrode il piombo ma non il rame?', 'A pH 0 l’idrogeno sta a 0 V: sopra il piombo (−0,126), sotto il rame (+0,340).']]]
] },

'm14-4': { domanda: 'Esiste una mappa che dice dove il ferro è al sicuro?', pezzi: [
 ['p', 'Sì: è il **diagramma di Pourbaix**. In orizzontale il pH, in verticale il potenziale. Ogni zona dice in che forma sta il metallo.'],
 ['fig', figPour(), 'Schema per il ferro, con ioni a 10⁻⁶ mol/L. Le due linee tratteggiate gialle sono idrogeno e ossigeno.'],
 ['h', 'Le tre zone'],
 ['ul', ['**Corrosione**: la forma stabile è lo ione. Il metallo si scioglie.', '**Immunità**: la forma stabile è il metallo. Non succede niente.', '**Passività**: la forma stabile è un ossido solido. Se è compatto protegge, altrimenti no. Per questo il libro scrive «eventuale».']],
 ['h', 'Come si leggono i confini'],
 ['tab', ['Confine', 'Forma', 'Perché'], [['Fe con Fe²⁺', 'orizzontale', 'H⁺ non compare: il pH non conta'], ['Fe con Fe₃O₄', 'scende con il pH', 'compaiono sia H⁺ sia elettroni'], ['idrogeno, ossigeno', 'scendono di 59 mV per unità', 'compaiono H⁺ in numero uguale agli elettroni']]],
 ['p', 'Il primo si calcola con Nernst. Per convenzione si dice che un metallo è immune se in soluzione restano meno di 10⁻⁶ mol/L di ioni.'],
 ['es', 'Dove comincia l’immunità del ferro', 'Fe²⁺ a 10⁻⁶ mol/L.', ['log di 10⁻⁶ fa −6.', '−0,440 − 0,0295 · 6 = −0,617.'], 'Sotto −0,617 V il ferro non si scioglie più.'],
 ['slide', 'A p. 333 il libro scrive 0,33 come coefficiente. Il valore giusto è 0,059/2 = 0,0295 (circa 0,03). Il risultato, −0,62 V, torna. Alla frontiera fra Fe e Fe₃O₄ il potenziale **scende** con il pH, mentre a p. 333 c’è scritto che cresce: si vede anche dalla figura del libro.'],
 ['h', 'Le due linee gialle'],
 ['p', 'Sono i potenziali di idrogeno e ossigeno. La regola è semplice: **il metallo si corrode se la sua linea sta sotto** quella di uno dei due. Il ferro sta sotto entrambe a pH acido, quindi si corrode con tutte e due.'],
 ['h', 'Tre modi di salvarsi'],
 ['ul', ['Scendere: abbassi il potenziale fino all’immunità. È la **protezione catodica**.', 'Andare a destra: alzi il pH. È quello che fa il calcestruzzo con i ferri d’armatura.', 'Salire: spingi il metallo nella passività. È la **protezione anodica**.']],
 ['idea', 'Il calcestruzzo è basico, pH circa 12,5: i ferri dentro sono passivi. Quando l’anidride carbonica lo neutralizza, i ferri si svegliano e arrugginiscono.'],
 ['err', 'Leggere la velocità sulla mappa. Pourbaix dice se può succedere, non quanto in fretta. Per quello servono le prossime due unità.'],
 ['ricorda', ['pH in orizzontale, potenziale in verticale.', 'Ione stabile: corrosione. Metallo stabile: immunità. Ossido stabile: forse passività.', 'Confine orizzontale: il pH non entra.', 'Dice se, non quanto.']],
 ['prova', [['Ferro a pH 7 e −0,8 V: che cosa succede?', 'Immunità: sta sotto −0,617 V.'], ['Perché il confine fra Fe e Fe²⁺ è piatto?', 'Nella reazione non compaiono H⁺, quindi il pH non cambia il potenziale.']]]
] },

'm14-5': { domanda: 'Quanta spinta serve per far correre la reazione?', pezzi: [
 ['p', 'All’equilibrio il metallo non sta fermo. Atomi che escono e ioni che rientrano, alla stessa velocità. Questa velocità di andata e ritorno si misura come corrente: è la **corrente di scambio** ' + m('i_0') + '.'],
 ['p', 'Per avere un flusso netto devi spostare il potenziale. Lo spostamento si chiama **sovratensione**, η.'],
 ['ul', ['Potenziale sopra l’equilibrio, η positiva: vince l’uscita. Il metallo si scioglie.', 'Potenziale sotto, η negativa: vince la riduzione.']],
 ['h', 'La legge di Tafel'],
 ['f', f('η = β·§t{log}(§f{i}{i_0})'), [['η', 'sovratensione (V)'], ['β', 'pendenza di Tafel (V per decade)'], [m('i_0'), 'corrente di scambio (A/cm²)'], ['i', 'densità di corrente (A/cm²)']]],
 ['p', 'Il logaritmo dice una cosa concreta: per **decuplicare** la corrente basta aggiungere sempre la stessa tensione, β. Per il lato anodico β è positivo, per il catodico negativo.'],
 ['fig', figTafel(), 'Sull’asse orizzontale c’è il logaritmo: per questo le curve diventano rette.'],
 ['es', 'L’idrogeno a corrente alta', 'i₀ = 10⁻⁸ A/cm², β = −0,10 V. Vuoi 10⁻⁵ A/cm².', ['Tre decadi: log(1000) = 3.', '−0,10 · 3 = −0,30.'], 'Il potenziale deve scendere di 0,30 V sotto l’equilibrio.'],
 ['p', 'Tafel vale quando la spinta è abbastanza forte, oltre circa 50 mV. Vicino all’equilibrio, sotto i 30 mV, la relazione è una retta semplice: η = R_p · i, con R_p resistenza di polarizzazione.'],
 ['h', 'Perché serve una spinta: l’attivazione'],
 ['p', 'Per fare una bolla di idrogeno servono quattro passi in fila: lo ione si attacca al metallo, prende l’elettrone, due atomi si uniscono, le molecole fanno la bolla. Il passo **più lento** decide per tutti, e per superarlo serve energia. È la sovratensione di attivazione, chiesta nella prova di luglio 2022.'],
 ['h', 'Quando non arriva abbastanza roba'],
 ['p', 'L’ossigeno nell’acqua è poco e arriva solo per diffusione. Se la reazione va troppo in fretta lo consuma e resta a secco. Più spingi, meno cambia: è la **polarizzazione di concentrazione**.'],
 ['fig', figLim(), 'Oltre la corrente limite puoi abbassare il potenziale quanto vuoi: la corrente non cresce.'],
 ['f', f('i_L = §f{z·F·D·c}{δ}'), [['D', 'diffusione (cm²/s)'], ['c', 'concentrazione lontano dal metallo (mol/cm³)'], ['δ', 'strato d’acqua ferma (cm)']]],
 ['es', 'Ossigeno in acqua ferma', 'z = 4, D = 2·10⁻⁵ cm²/s, c = 2,5·10⁻⁷ mol/cm³, δ = 0,05 cm.', ['4 · 96500 = 386000.', '386000 · 0,00002 · 0,00000025/0,05 = 0,0000386 A/cm².'], 'Circa 39 µA/cm². Se agiti l’acqua, δ si assottiglia e la corrente sale.'],
 ['idea', 'Riconosci Fick? La corrente limite è la prima legge della diffusione moltiplicata per la carica.'],
 ['err', 'Usare il logaritmo naturale. β è «volt per decade»: ci vuole il logaritmo in base 10.'],
 ['ricorda', ['Corrente di scambio: andata e ritorno all’equilibrio.', 'Tafel: ogni β volt, corrente per dieci.', 'Attivazione: comanda il passo più lento.', 'Concentrazione: comanda la diffusione, c’è una corrente limite.']],
 ['prova', [['β = 0,12 V: di quanto alzo il potenziale per moltiplicare la corrente per 100?', 'Due decadi: 0,24 V.'], ['Perché un tubo con acqua veloce si corrode di più?', 'Lo strato fermo è sottile, l’ossigeno arriva prima, la corrente limite cresce.']]]
] },

'm14-6': { domanda: 'Come si calcola quanto metallo sparisce in un anno?', pezzi: [
 ['p', 'È l’esercizio di corrosione più probabile. L’idea sta in una frase: metallo e idrogeno stanno sullo stesso pezzo, quindi hanno **lo stesso potenziale** e **la stessa corrente**.'],
 ['p', 'Il metallo viene tirato su dal suo equilibrio, l’idrogeno viene tirato giù dal suo. Si fermano nel mezzo, dove le due rette si incrociano.'],
 ['fig', figEvans(), 'Dall’incrocio leggi a sinistra il potenziale e sotto la corrente di corrosione.'],
 ['h', 'Il metodo, in quattro righe'],
 ['passi', 'Due rette che si incontrano', [[f('V_c = V_M + β_M·§t{log}(§f{i_c}{i_M})'), 'retta del metallo, che sale'], [f('V_c = V_H + β_H·§t{log}(§f{i_c}{i_H})'), 'retta dell’idrogeno, che scende: β negativo'], [f('§t{log}(i_c) = §f{V_H − V_M + β_M·§t{log}(i_M) − β_H·§t{log}(i_H)}{β_M − β_H}'), 'uguagliando e raccogliendo il logaritmo'], [f('v = §f{i_c}{z·F}'), 'da corrente a moli al secondo per cm²']]],
 ['es', 'Nichel in acido (1° appello estivo 2025)', 'Ni: −0,25 V, 5·10⁻⁹ A/cm², β = 0,11. H: 0 V, 10⁻⁸ A/cm², β = −0,10.', ['log(0,000000005) = −8,301 e log(0,00000001) = −8.', 'Sopra: 0,25 − 0,11 · 8,301 − 0,10 · 8 = −1,46311.', 'Sotto: 0,11 + 0,10 = 0,21.', '−1,46311/0,21 = −6,967, quindi la corrente è circa 1,08·10⁻⁷ A/cm².', 'Potenziale: −0,10 · (−6,967 + 8) = −0,1033.', 'Velocità: 1,08·10⁻⁷ diviso 2 e diviso 96 500 ≈ 5,6·10⁻¹³ mol/(cm²·s).'], '−0,103 V e 5,6·10⁻¹³ mol/(cm²·s).'],
 ['p', 'Controllo gratis: il potenziale di corrosione sta **sempre fra** i due di equilibrio. Se ti esce fuori, hai sbagliato un segno.'],
 ['slide', 'Proprio per questo la soluzione n. 4 a p. 64 degli esercizi (piombo) non può essere −0,19 V: i due equilibri sono −0,126 e 0. Il conto dà **−0,019 V**. La velocità del libro, 8·10⁻¹⁴, è giusta.'],
 ['h', 'Da moli a millimetri'],
 ['p', 'Un ingegnere vuole sapere quanto spessore perde. Moltiplichi per la massa molare e dividi per la densità.'],
 ['f', f('CPR = §f{M·i_c}{z·F·ρ}'), [['CPR', 'velocità di penetrazione (cm/s)'], ['M', 'massa molare (g/mol)'], ['ρ', 'densità (g/cm³)']]],
 ['es', 'Ferro a 10 µA/cm²', 'M = 55,85 g/mol, ρ = 7,87 g/cm³, z = 2.', ['55,85 · 0,00001/(2 · 96500 · 7,87) ≈ 3,68·10⁻¹⁰ cm/s.', 'Un anno sono circa 3,156·10⁷ s.', 'Prodotto ≈ 0,0116 cm.'], 'Circa 0,12 mm all’anno. Regola comoda per il ferro: 1 µA/cm² vale circa 0,012 mm/anno.'],
 ['p', 'Dal peso perso si fa lo stesso: massa persa diviso densità, area e tempo.'],
 ['idea', 'Se cambi l’idrogeno con l’ossigeno, spesso comanda la diffusione. Allora la corrosione vale quasi come la corrente limite, qualunque sia l’acciaio.'],
 ['int', 'La terza domanda di quella prova chiede la curva attivo-passivo: è nell’unità dopo. Spesso i due pezzi arrivano insieme.'],
 ['err', 'Prendere β del catodo positivo. Con il meno le rette si incontrano, senza meno vanno nella stessa direzione.'],
 ['ricorda', ['Stesso potenziale e stessa corrente per le due reazioni.', 'L’incrocio dà potenziale e corrente di corrosione.', 'Il potenziale sta fra i due di equilibrio.', 'Moli: diviso z·F. Spessore: per M, diviso ρ.']],
 ['prova', [['Una superficie rende l’idrogeno più veloce (i₀ più alta). La corrosione?', 'Cresce: la retta dell’idrogeno si sposta a destra e l’incrocio anche.'], ['Perché il potenziale di corrosione non è nelle tabelle?', 'Dipende dalle velocità di due reazioni diverse, non da un equilibrio.']]]
] },

'm14-7': { domanda: 'Perché l’alluminio, che dovrebbe sciogliersi, dura decenni?', pezzi: [
 ['p', 'In classifica l’alluminio è fra i peggiori: −1,662 V. Eppure le finestre sono lì. Appena tocca l’aria si copre di un ossido sottilissimo, compatto e attaccato bene. Sotto, il metallo non sente più l’ambiente. È la **passività**.'],
 ['h', 'La curva attivo-passivo'],
 ['fig', figPass(), 'Dal basso verso l’alto alzi il potenziale. La curva torna indietro: è il film che si chiude.'],
 ['ul', ['**Attivo**: più potenziale, più corrente, come vuole Tafel.', '**Potenziale di Flade**: la corrente tocca il massimo, la corrente critica. Il film si completa.', '**Passivo**: la corrente crolla di molte decine o migliaia di volte e poi non cambia più.', '**Transpassivo**: ad alto potenziale il film si scioglie o l’acqua sviluppa ossigeno. La corrente risale.']],
 ['p', 'Nella zona passiva la corrente resta costante per un motivo semplice: se alzi il potenziale il film si ispessisce, la resistenza cresce insieme alla tensione, e il rapporto non cambia.'],
 ['f', f('E_F = E_{F0} − 0,059·pH'), [[m('E_F'), 'potenziale di Flade (V)'], [m('E_{F0}'), 'il suo valore a pH 0']]],
 ['p', 'Più acido è l’ambiente, più in alto bisogna arrivare per passivarsi: più difficile.'],
 ['h', 'Dove si ferma il tuo pezzo?'],
 ['p', 'Come prima, decide l’incrocio con la curva catodica.'],
 ['tab', ['Curva catodica', 'Dove incrocia', 'Risultato'], [['debole', 'ramo attivo', 'si corrode'], ['media', 'sia attivo sia passivo', 'instabile: un graffio può riaccendere tutto'], ['forte (molto ossidante)', 'solo ramo passivo', 'protetto']]],
 ['p', 'Il risultato sembra assurdo: un ambiente **più ossidante** può corrodere **meno**. Il ferro si scioglie nell’acido nitrico diluito e resiste in quello concentrato.'],
 ['h', 'Chi si passiva'],
 ['ul', ['Film di pochi nanometri: cromo, titanio, alluminio, nichel, ferro. Il cromo oltre il 12% passa questa dote all’acciaio inox.', 'Strati spessi di sali: piombo in acido solforico, rame in acqua di mare.']],
 ['p', 'Nel liquido di raffreddamento dell’auto ci sono inibitori che fanno proprio questo: spingono l’acciaio nella passività. Una volta si usavano i cromati, poi sostituiti perché tossici.'],
 ['h', 'La serie galvanica'],
 ['p', 'La tabella dei potenziali non vede i film. Per i materiali veri si usa la **serie galvanica**, misurata in acqua di mare. L’inox 304 compare due volte: in alto se passivo, in basso se attivo.'],
 ['err', 'Pensare che la passività sia immunità. Il metallo passivo potrebbe corrodersi: lo ferma solo il film. Se il film si rompe e non si riforma, parte tutto.'],
 ['ricorda', ['Film sottile, compatto, aderente.', 'Attivo, Flade, passivo, transpassivo.', 'Corrente critica bassa: si passiva facilmente.', 'Conta dove incrocia la curva catodica.', 'Serie galvanica: materiali veri in acqua di mare.']],
 ['prova', [['Perché la ruggine non passiva il ferro all’aria?', 'È porosa e si stacca: acqua e ossigeno passano.'], ['Il cromo abbassa la corrente critica del ferro. È un bene?', 'Sì: anche un ambiente poco ossidante riesce a superare il massimo e a chiudere il film.']]]
] },

'm14-8': { domanda: 'Perché un forellino è peggio di tutta la superficie arrugginita?', pezzi: [
 ['p', 'La **corrosione uniforme** consuma dappertutto allo stesso modo. Brutta, ma prevedibile: aggiungi qualche millimetro di spessore e sai quanti anni dura. Il pericolo vero è quella **localizzata**, che perde pochi grammi e buca il pezzo.'],
 ['h', 'Galvanica: due metalli in contatto'],
 ['p', 'Il meno nobile si consuma, l’altro è protetto. La corrente totale è la stessa, ma conta su quale superficie si distribuisce.'],
 ['f', f('i_a·A_a = i_k·A_k'), [[m('i_a, A_a'), 'densità di corrente e area dell’anodo'], [m('i_k, A_k'), 'densità di corrente e area del catodo']]],
 ['fig', figAree(), 'Le frecce sono il metallo che se ne va. A parità di corrente, su poca area il buco è profondo.'],
 ['es', 'Rivetti d’acciaio su lastra di rame', 'Catodo 500 cm² a 10 µA/cm², anodo 5 cm².', ['Corrente totale: 10 · 500 = 5000 µA.', 'Sull’anodo: 5000/5 = 1000 µA/cm².'], 'Cento volte la densità del catodo. Per il ferro sono circa 12 mm all’anno: sparisce in pochi mesi.'],
 ['p', 'Rivetti di rame su lastra d’acciaio, invece, danno pochi fastidi. Come ci si difende:'],
 ['ul', ['metalli vicini nella serie galvanica;', 'anodo grande, catodo piccolo;', 'rondelle isolanti fra i due;', 'un terzo metallo, ancora meno nobile, che si sacrifica.']],
 ['h', 'Vaiolatura, o pitting'],
 ['p', 'Colpisce i metalli **passivi**, soprattutto inox in acqua con cloruri. Il film si rompe in un punto debole: un’inclusione, un bordo di grano. Da lì il buco si scava da solo.'],
 ['fig', figPit(), 'Il buco è piccolo e il film intorno è grande: il rapporto fra le aree è il peggiore possibile.'],
 ['ul', ['Dentro l’ossigeno finisce, quindi il fondo diventa anodo.', 'Gli ioni metallici si legano all’acqua e liberano H⁺: il pH scende.', 'Per bilanciare la carica entrano altri cloruri.', 'Più acido e più cloruri, più corrosione. È un circolo vizioso.']],
 ['p', 'Si perde poco metallo, ma il fondo del pit è un intaglio: da lì partono cricche di fatica.'],
 ['h', 'Interstiziale: le fessure'],
 ['p', 'Stesso copione, ma la fessura c’è già: sotto una rondella, in un filetto, in una saldatura porosa. Basta un’apertura di 0,025–0,1 mm: l’acqua entra e l’ossigeno non si rinnova. Si previene in disegno: saldature continue, niente ristagni.'],
 ['err', 'Verniciare solo l’anodo per proteggerlo. Se la vernice si graffia, resta un anodo minuscolo davanti a un catodo enorme. Meglio verniciare il **catodo**, o tutti e due.'],
 ['ricorda', ['Uniforme: prevedibile. Localizzata: pericolosa.', 'Anodo piccolo con catodo grande: il caso peggiore.', 'Pitting: metallo passivo e cloruri.', 'Fessura: poco ossigeno dentro, molto acido.']],
 ['prova', [['Perché l’inox al mare va sciacquato con acqua dolce?', 'Per togliere i cloruri, che rompono il film e fanno partire i pit.'], ['Tubo di rame avvitato a uno d’acciaio: chi si buca e dove?', 'L’acciaio, vicino al raccordo.']]]
] },

'm14-9': { domanda: 'Come fa un inox lucido a spaccarsi all’improvviso?', pezzi: [
 ['p', 'Ci sono attacchi che non si vedono. Fuori il pezzo è lucido, dentro ha perso i collegamenti fra i grani o ha una cricca che cammina.'],
 ['h', 'Intergranulare: si scava lungo i bordi'],
 ['p', 'Il caso da esame è l’inox saldato. Fra 450 e 850 °C il carbonio si prende il cromo e forma Cr₂₃C₆ proprio sui bordi di grano. Accanto resta poco cromo.'],
 ['fig', figCromo(), 'Schema. Sotto il 12% l’acciaio non si passiva più: una striscia sottile diventa anodo.'],
 ['p', 'Striscia anodica minuscola, grani catodici enormi: di nuovo il rapporto fra le aree peggiore. Si chiama **sensibilizzazione**, e succede a pochi millimetri dal cordone di saldatura.'],
 ['es', 'Quanto cromo ruba il carbonio', 'Cr₂₃C₆: 23 atomi di cromo (52 g/mol) ogni 6 di carbonio (12 g/mol).', ['23 · 52 = 1196 e 6 · 12 = 72.', '1196/72 = 16,6.', 'Con 0,06% di carbonio: 16,6 · 0,06 = 1,0.'], 'In media appena l’1% di cromo. Ma lo prende tutto lì, accanto al bordo.'],
 ['p', 'I rimedi:'],
 ['ul', ['meno carbonio: 304L e 316L, con L per low carbon;', 'titanio o niobio, che si prendono il carbonio al posto del cromo: 321 e 347;', 'riscaldare a circa 1050 °C e raffreddare in fretta, per rimettere tutto in soluzione.']],
 ['p', 'Succede anche nelle leghe Al-Cu: CuAl₂ sui bordi impoverisce di rame la zona accanto.'],
 ['h', 'Sotto sforzo: SCC'],
 ['p', 'La cricca nasce solo se ci sono **tutte e tre** le cose insieme.'],
 ['fig', figSCC(), 'Togline una e la SCC non parte.'],
 ['ul', ['**Trazione**, anche piccola, anche solo residua da saldatura o montaggio.', '**Ambiente specifico** per quel metallo.', '**Lega sensibile**: i metalli puri di solito ne sono immuni.']],
 ['tab', ['Materiale', 'Ambiente pericoloso'], [['inox', 'cloruri, solfuri'], ['acciaio al carbonio', 'nitrati, cianuri, soda concentrata'], ['ottone e rame', 'ammoniaca, mercurio']]],
 ['p', 'La cricca parte spesso da un pit, è **perpendicolare alla trazione** e ramificata. Al suo apice il film si rompe di continuo; i fianchi restano passivi. Può avanzare di millimetri all’ora.'],
 ['p', 'Serve un equilibrio delicato: se il film si riforma troppo in fretta la cricca non parte, se è troppo lento si scava un pit largo.'],
 ['p', 'Difese: cambiare lega, togliere l’ambiente, distendere le tensioni dopo la saldatura, pallinare per lasciare la superficie compressa.'],
 ['h', 'Selettiva: resta lo scheletro'],
 ['p', 'Nell’ottone se ne va lo zinco e resta una spugna di rame. Il pezzo ha la stessa forma, è diventato rosso e si rompe con le mani. Si chiama **dezincificazione**. In realtà si sciolgono entrambi e il rame si rideposita.'],
 ['err', 'Dire che nella sensibilizzazione l’acciaio perde cromo. Il cromo è ancora tutto lì, ma è chiuso nei carburi e non serve più a passivare.'],
 ['ricorda', ['Sensibilizzazione: 450–850 °C, carburi di cromo, meno del 12% accanto.', 'Rimedi: L, titanio o niobio, solubilizzazione.', 'SCC: trazione, ambiente specifico, lega sensibile.', 'Dezincificazione: ottone che diventa rosso e poroso.']],
 ['prova', [['Perché il titanio salva l’inox saldato?', 'Forma TiC prima che il carbonio arrivi al cromo.'], ['Una cricca di fatica e una da SCC: come le distingui?', 'La fatica vuole carico variabile e lascia linee di arresto. La SCC cresce a carico fermo, ed è ramificata.']]]
] },

'm14-10': { domanda: 'Come si protegge un pezzo, e quale rivestimento conviene?', pezzi: [
 ['p', 'Torna alle due reazioni: per fermarle puoi togliere l’acqua, togliere chi prende gli elettroni, oppure sacrificare qualcun altro. Tutti i metodi sono una di queste tre idee.'],
 ['h', 'Il rivestimento graffiato'],
 ['p', 'Finché è intero, quasi ogni rivestimento funziona. La domanda vera è: **che cosa succede quando si graffia?**'],
 ['fig', figGraffio(), 'A sinistra rivestimento più nobile dell’acciaio, a destra meno nobile.'],
 ['tab', ['', 'Più nobile: cromo, nichel, stagno', 'Meno nobile: zinco'], [['intero', 'protegge', 'protegge'], ['graffiato', 'peggio che senza: anodo piccolo', 'lo zinco si sacrifica'], ['esempio', 'paraurti cromato, latta', 'guardrail, lamiera zincata']]],
 ['p', 'Il cromo passivo si comporta da nobile, anche se nella tabella dei potenziali starebbe sotto il ferro: è l’effetto del film.'],
 ['h', 'Come si mette un metallo'],
 ['tab', ['Metodo', 'Come', 'Quando'], [['placcatura', 'due lamiere laminate insieme', 'grandi apparecchi, forme semplici'], ['a caldo', 'bagno di metallo fuso: Zn, Sn, Pb, Al', 'strato spesso, ambienti duri'], ['galvanica', 'corrente in un bagno di sali', 'strato sottile e bello'], ['chimica', 'un riducente nel bagno, senza corrente', 'forme complicate, anche su plastica e vetro']]],
 ['h', 'Anodi e corrente: protezione catodica'],
 ['p', 'Lo zinco può stare anche lontano, collegato con un filo: blocchetti sullo scafo di una barca, magnesio nello scaldabagno. In alternativa la corrente la dà un alimentatore. In ogni caso il pezzo diventa **tutto catodo**.'],
 ['es', 'Quanto zinco serve per un anno', 'Corrente di protezione 1 A, M = 65,4 g/mol, z = 2.', ['Carica in un anno: 1 A per 3,156·10⁷ s ≈ 3,156·10⁷ C.', '31560000/(2 · 96500) = 163,5 mol.', '163,5 · 65,4 = 10693 g.'], 'Circa 10,7 kg di zinco.'],
 ['h', 'Strati non metallici'],
 ['ul', ['**Smalti**: vetro sul metallo. Ottimi con gli acidi, ma si scheggiano.', '**Gomme e polimeri a spessore**: tubi interrati e sottomarini. Fino a circa 70–80 °C.', '**Vernici e pitture**, 20–200 µm. La pittura ha i pigmenti, la vernice no. Prima si sgrassa e si sabbia, poi un fondo che protegge, poi la finitura che isola.']],
 ['p', 'Il pigmento del fondo può lavorare: cromati e minio passivano, la polvere di zinco si sacrifica.'],
 ['h', 'Trasformare la superficie'],
 ['ul', ['**Anodizzazione**: l’alluminio fa da anodo e il suo ossido cresce fino a 3–30 µm. Poi si chiudono i pori in acqua bollente.', '**Fosfatazione**: fosfati su acciaio, base perfetta per la vernice.', '**Cromatazione**: su zinco e cadmio, per rallentare anche loro.']],
 ['slide', 'Per i rivestimenti da deposito, p. 351 consiglia che siano **anodici** rispetto al pezzo. È la stessa idea di qui: se si graffiano, continuano a proteggere.'],
 ['err', 'Mettere cromo «perché è più nobile e quindi protegge meglio». Protegge meglio finché è intero. Al primo graffio buca l’acciaio.'],
 ['ricorda', ['Meno nobile: protegge anche graffiato.', 'Più nobile: guai se si graffia.', 'Protezione catodica: anodo sacrificale o corrente impressa.', 'A caldo spesso, galvanica sottile.', 'Anodizzazione: alluminio che ispessisce il suo film.']],
 ['prova', [['Perché la scatola di latta si arrugginisce dove è ammaccata?', 'Lo stagno all’aria è più nobile del ferro: dove manca, il ferro fa da anodo piccolo.'], ['Perché l’anodo dello scaldabagno è di magnesio?', 'È molto meno nobile dell’acciaio (−2,363 V): si consuma lui.']]]
] },

'm14-11': { domanda: 'E senza acqua, a 900 °C, che cosa succede?', pezzi: [
 ['p', 'Ad alta temperatura il metallo reagisce direttamente con l’ossigeno dell’aria. È la corrosione a **secco**. Conta per turbine, forni, scarichi.'],
 ['p', 'Anche qui ci sono due reazioni: M → M²⁺ + 2e⁻ dalla parte del metallo, ½O₂ + 2e⁻ → O²⁻ dalla parte dell’aria. Solo che al posto dell’acqua c’è l’ossido stesso: ioni ed elettroni lo devono attraversare.'],
 ['p', 'Quasi sempre è il metallo a migrare verso fuori, e l’ossido cresce **in superficie**. Più raramente l’ossigeno entra e l’ossido cresce sotto.'],
 ['h', 'L’ossido protegge? Il rapporto di Pilling-Bedworth'],
 ['p', 'L’ossido occupa un volume diverso dal metallo che ha consumato. È come rivestire un pavimento con piastrelle di misura sbagliata: se sono piccole restano fessure, se sono grandi si sollevano.'],
 ['f', f('PB = §f{V_{ossido}}{V_{metallo}} = §f{M_o·ρ_m}{n·M_m·ρ_o}'), [[m('M_o, ρ_o'), 'massa molare e densità dell’ossido'], [m('M_m, ρ_m'), 'massa molare e densità del metallo'], ['n', 'atomi di metallo in una formula di ossido']]],
 ['tab', ['PB', 'Che cosa succede', 'Esempi'], [['meno di 1', 'ossido teso e poroso: non protegge', 'K 0,45, Na 0,576'], ['poco sopra 1', 'copre bene: può proteggere', 'Al circa 1,3'], ['molto sopra 1', 'compresso: si crepa e si stacca', 'Fe 2,15, Ta 2,50']]],
 ['es', 'L’alluminio', 'Al₂O₃: 102 g/mol e 3,95 g/cm³. Al: 27 g/mol e 2,70 g/cm³. n = 2.', ['Sopra: 102 · 2,70 = 275,4.', 'Sotto: 2 · 27 · 3,95 = 213,3.', '275,4/213,3 = 1,29.'], 'Vicino a 1: il film copre ed è un po’ compresso. Bene.'],
 ['p', 'Un PB buono non basta. Servono anche aderenza, punto di fusione alto, dilatazione simile al metallo, un po’ di plasticità, e diffusione lenta.'],
 ['h', 'Quanto in fretta cresce'],
 ['fig', figOss(), 'Stesso inizio, tre destini.'],
 ['tab', ['Legge', 'Quando', 'Chi'], [['lineare: w = k·t', 'ossido poroso o crepato, non fa da barriera', 'K, Ta'], ['parabolica: w² = k·t + C', 'ossido compatto, comanda la diffusione', 'Fe, Cu, Co a caldo'], ['logaritmica: w = k·log(C·t + A)', 'film sottile, temperatura bassa', 'Al, Cu, Fe vicino a temperatura ambiente']]],
 ['p', 'La parabola ha una spiegazione semplice: più l’ossido è spesso, più strada devono fare gli ioni, più rallenta. È la stessa radice quadrata del tempo della cementazione.'],
 ['es', 'Ossido parabolico', '10 µm in 1 ora, C = 0. Dopo 9 ore?', ['√9 = 3.', '10 · 3 = 30.'], '30 µm. Con la legge lineare sarebbero 90.'],
 ['p', 'Il caso peggiore: se la reazione scalda il pezzo, va più veloce e lo scalda ancora di più. È l’**ossidazione catastrofica**, tipica con molibdeno e vanadio, che hanno ossidi volatili o che fondono presto. Cromo e nichel aiutano a evitarla.'],
 ['err', 'Applicare la parabola a ogni metallo. Se l’ossido si stacca, la superficie torna nuda e si riparte da zero: la crescita diventa circa lineare.'],
 ['ricorda', ['A secco: l’ossido fa da elettrolita.', 'PB sotto 1 poroso, vicino a 1 buono, molto sopra si stacca.', 'Lineare: nessuna barriera. Parabolica: diffusione. Logaritmica: film sottile.', 'Condizione necessaria, non sufficiente.']],
 ['prova', [['Il magnesio ha PB circa 0,8. Che ossido fa?', 'Troppo piccolo per coprire tutto: poroso, poco protettivo.'], ['Per raddoppiare uno spessore parabolico quanto tempo serve?', 'Quattro volte tanto.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
