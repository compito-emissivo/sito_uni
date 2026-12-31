/* Teoria del Blocco 10 di Materiali strutturali · capitolo 10 del libro, danneggiamento e rottura (p. 216–239). Testo e disegni scritti per questo sito. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGMAT) return;
var T = g.TEORIA, P = g.PAGMAT, C = T.C, s = T.scritta, L = T.linea, F = T.freccia, f = P.F, m = P.m;
function mez(x, y, t, o) { return s(x, y, t, Object.assign({ a: 'middle' }, o)); }
function via(d, c, w, fill, op) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + c + '" stroke-width="' + (w || 2) + '"' + (fill ? ' fill-opacity="' + (op || 0.2) + '"' : '') + ' stroke-linejoin="round"/>'; }
function lg(x) { return Math.log(x) / Math.LN10; }

function figGobba() { return T.grafico({ w: 334, h: 240, sx: 40, alt: 'Curva di trazione con punto superiore, punto inferiore e pianerottolo di Lüders.', x: [0, 12, 'ε (%)'], y: [0, 440, 'σ (MPa)'], tx: [[1, '1'], [4, '4'], [10, '10']], ty: [[250, '250'], [310, '310']], curve: [{ f: P.tr([[4, 252], [5, 290], [7, 340], [9, 368], [11.5, 385]]), c: C.p, da: 4, a: 11.5 }], seg: [[0, 0, 0.35, 310, C.p], [0.35, 310, 0.7, 250, C.p], [0.7, 250, 1.3, 256, C.p], [1.3, 256, 2, 248, C.p], [2, 248, 2.7, 256, C.p], [2.7, 256, 3.3, 249, C.p], [3.3, 249, 4, 252, C.p], [4, 0, 4, 252, C.mu, 1]], punti: [[0.35, 310, C.d], [0.7, 250, C.ok]], testi: [[0.7, 340, 'superiore: si staccano', { c: C.d }], [0.8, 205, 'inferiore', { c: C.ok }], [4.4, 110, 'allungamento di Lüders:'], [4.4, 80, 'fin qui, a σ costante'], [6.6, 280, 'incrudimento', { c: C.p }]] }); }
function figNuvola() { function rete(ox, on) { var h = '', i, j; for (i = 0; i < 7; i++) for (j = 0; j < 6; j++) { if (j > 2 && i === 3) continue; var dx = j > 2 ? (i < 3 ? 6 : -6) * (j === 3 ? 1.1 : 0.6) : 0; h += T.palla(ox + i * 19 + dx, 38 + j * 19, 4.5, C.p); } h += L(ox + 57, 38, ox + 57, 80, C.s, 0, 2.5) + L(ox + 45, 86, ox + 69, 86, C.s, 0, 2.5); if (on) [[48, 104], [66, 104], [57, 118], [57, 101], [44, 122], [70, 122]].forEach(function (q) { h += T.palla(ox + q[0], q[1], 3.4, C.d); }); else [[10, 47], [104, 66], [29, 124], [86, 47], [104, 124], [10, 86]].forEach(function (q) { h += T.palla(ox + q[0], q[1], 3.4, C.d); }); return h; } return T.svg(334, 186, 'Atomi di carbonio raccolti sotto una dislocazione, poi dislocazione libera.', mez(84, 18, 'ancorata', { b: 1, c: C.d }) + mez(250, 18, 'libera', { b: 1, c: C.ok }) + rete(27, 1) + rete(193, 0) + mez(84, 160, 'carbonio vicino:') + mez(84, 178, 'serve più sforzo') + mez(250, 160, 'carbonio lontano:') + mez(250, 178, 'ne basta meno')); }
function figLud() { function prov(x, t, n, c) { var h = T.riq(x, 24, 46, 120, { c: C.mu, r: 2 }), i; for (i = 0; i < n; i++) h += via('M' + x + ' ' + (138 - i * 24) + ' l46 -46 v-20 l-46 46 z', c, 1, c, 0.4); return h + mez(x + 23, 164, t); } return T.svg(334, 194, 'Tre provini: una banda inclinata, tre bande, superficie tutta coperta.', '<g>' + prov(24, 'inizio', 1, C.s) + prov(144, 'a metà', 2, C.s) + T.riq(264, 24, 46, 120, { c: C.s, f: C.s, op: 0.4, r: 2 }) + mez(287, 164, 'coperto') + '</g>' + F(47, 20, 47, 4, C.mu) + F(167, 20, 167, 4, C.mu) + F(287, 20, 287, 4, C.mu) + F(84, 84, 130, 84, C.mu) + F(204, 84, 250, 84, C.mu) + mez(167, 186, 'le bande avanzano, σ resta quasi ferma', { c: C.mu })); }

function figCoppa() { function pezzo(x, k) { var a = 'M' + (x - 24) + ' 26 V52 Q' + (x - 10) + ' 82 ' + (x - 24) + ' 112 V138 H' + (x + 24) + ' V112 Q' + (x + 10) + ' 82 ' + (x + 24) + ' 52 V26 Z', h = ''; if (k < 3) h = via(a, C.p, 2, C.p, 0.15); if (k === 0) [[-6, 80], [4, 76], [8, 86], [-2, 90], [0, 70]].forEach(function (q) { h += T.palla(x + q[0], q[1], 2.4, C.s); }); if (k === 1) h += via('M' + (x - 9) + ' 82 q9 -7 18 0 q-9 7 -18 0', C.s, 2, C.s, 0.8); if (k === 2) h += via('M' + (x - 16) + ' 72 L' + (x - 9) + ' 82 L' + (x + 9) + ' 82 L' + (x + 16) + ' 72', C.d, 2.6); if (k === 3) h = via('M' + (x - 24) + ' 18 V44 Q' + (x - 20) + ' 56 ' + (x - 17) + ' 62 L' + (x - 9) + ' 72 H' + (x + 9) + ' L' + (x + 17) + ' 62 Q' + (x + 20) + ' 56 ' + (x + 24) + ' 44 V18 Z', C.p, 2, C.p, 0.15) + via('M' + (x - 24) + ' 146 V120 Q' + (x - 20) + ' 100 ' + (x - 17) + ' 82 L' + (x - 9) + ' 92 H' + (x + 9) + ' L' + (x + 17) + ' 82 Q' + (x + 20) + ' 100 ' + (x + 24) + ' 120 V146 Z', C.p, 2, C.p, 0.15); return h; } return T.svg(334, 190, 'Quattro stadi della frattura duttile, dai microvuoti alla forma a coppa e cono.', pezzo(42, 0) + pezzo(125, 1) + pezzo(208, 2) + pezzo(291, 3) + mez(42, 166, '1. vuoti') + mez(125, 166, '2. cricca') + mez(208, 166, '3. taglio') + mez(291, 166, '4. coppa') + mez(291, 184, 'e cono')); }
var GR = [[[10, 20], [44, 10], [60, 38], [38, 60], [8, 50]], [[44, 10], [92, 14], [98, 44], [60, 38]], [[92, 14], [140, 18], [136, 56], [98, 44]], [[8, 50], [38, 60], [44, 96], [12, 104]], [[60, 38], [98, 44], [90, 88], [44, 96], [38, 60]], [[98, 44], [136, 56], [142, 100], [90, 88]], [[12, 104], [44, 96], [66, 130], [14, 134]], [[44, 96], [90, 88], [112, 132], [66, 130]], [[90, 88], [142, 100], [140, 134], [112, 132]]];
function figFragile() { function gr(ox) { return '<g transform="translate(' + ox + ' 20)">' + GR.map(function (Q) { return P.pol(Q, C.mu, 0.12); }).join(''); } return T.svg(334, 190, 'Cricca che attraversa i grani e cricca che segue i bordi.', mez(84, 16, 'transgranulare', { b: 1, c: C.p }) + mez(250, 16, 'intergranulare', { b: 1, c: C.d }) + gr(9) + P.rotta([[8, 76], [41, 72], [68, 78], [94, 66], [139, 78]], C.p, 0, 3.4) + '</g>' + gr(175) + P.rotta([[8, 50], [38, 60], [60, 38], [98, 44], [136, 56]], C.d, 0, 3.4) + '</g>' + mez(84, 170, 'taglia i grani:') + mez(84, 187, 'tipica del freddo') + mez(250, 170, 'segue i bordi:') + mez(250, 187, 'bordi sporchi')); }

function figPicco() { return T.grafico({ w: 334, h: 236, sx: 40, alt: 'La tensione vicino alla punta di una cricca sale molto oltre quella media.', x: [-10, 10, 'x (mm)'], y: [0, 6, 'σ/σ₀'], tx: [[-3, '−3'], [3, '3']], ty: [[1, '1'], [5, '5']], curve: [{ f: function (x) { return Math.abs(x) / Math.sqrt(x * x - 9); }, c: C.p, da: 3.06, a: 10 }, { f: function (x) { return Math.abs(x) / Math.sqrt(x * x - 9); }, c: C.p, da: -10, a: -3.06 }], seg: [[-10, 1, 10, 1, C.mu, 1], [-3, 0.08, 3, 0.08, C.d]], testi: [[0, 0.4, 'cricca, 2a', { a: 'middle', c: C.d, b: 1 }], [-9.6, 1.9, 'media σ₀'], [4.1, 4.9, 'picco', { c: C.p, b: 1 }], [4.1, 4.2, 'in punta:', { c: C.p, b: 1 }], [4.1, 3.5, 'decide K']] }); }
function figDue() { var K = 60.4, S = 1515; return T.grafico({ w: 334, h: 246, sx: 46, alt: 'Tensione di rottura contro lunghezza della cricca per acciaio 4340 e alluminio 7075.', x: [0, 6, 'a (mm)'], y: [0, 1700, 'MPa'], tx: [[1, '1'], [2, '2'], [4, '4']], ty: [[495, '495'], [1515, '1515']], curve: [{ f: function (a) { return K / Math.sqrt(Math.PI * a / 1000); }, c: C.p, da: 0.506, a: 6 }, { f: function (a) { return 24.2 / Math.sqrt(Math.PI * a / 1000); }, c: C.s, da: 0.761, a: 6 }], seg: [[0, S, 0.506, S, C.p], [0, 495, 0.761, 495, C.s]], punti: [[0.506, S, C.p], [0.761, 495, C.s]], testi: [[1, 1480, 'acciaio 4340', { c: C.p, b: 1 }], [2.6, 760, 'cede la cricca'], [3.1, 330, 'alluminio 7075', { c: C.s, b: 1 }], [0.15, 130, 'tratto piatto: si snerva']] }); }

function figCiclo() { var q = 'M40', i, x; for (i = 0; i <= 120; i++) { x = 40 + i * 2.0; q += (i ? ' L' + x.toFixed(1) : '') + ' ' + (84 - 48 * Math.sin(i / 120 * 5 * Math.PI)).toFixed(1); } return T.svg(334, 206, 'Tensione che oscilla fra un massimo e un minimo attorno alla media.', F(40, 196, 40, 8, C.tx) + F(40, 116, 326, 116, C.tx) + s(48, 18, 'σ') + s(318, 134, 't', { a: 'end' }) + L(40, 84, 284, 84, C.ok, 1) + L(40, 36, 292, 36, C.d, 1) + L(40, 132, 292, 132, C.s, 1) + via(q, C.p, 2.6) + s(328, 40, 'max', { a: 'end', c: C.d }) + s(328, 88, 'media', { a: 'end', c: C.ok }) + s(328, 150, 'min', { a: 'end', c: C.s }) + F(192, 84, 192, 38, C.tx) + s(192, 24, 'ampiezza: dalla media in su', { a: 'middle' }) + mez(170, 178, 'esempio: +100, −50, media 25,') + mez(170, 196, 'ampiezza 75, R = −0,5')); }
function figWoh() { return T.grafico({ w: 334, h: 250, sx: 40, alt: 'Curve di Wöhler: acciaio con limite di fatica, alluminio senza.', x: [3, 9.4, 'cicli N'], y: [0, 560, 'MPa'], tx: [[4, '10⁴'], [6, '10⁶'], [8, '10⁸']], ty: [[150, '150'], [300, '300']], curve: [{ f: function (x) { return x < 6 ? 540 * Math.pow(300 / 540, (x - 3) / 3) : 300; }, c: C.p, da: 3, a: 9.2 }, { f: function (x) { return 400 * Math.pow(150 / 400, (x - 3) / 5); }, c: C.s, da: 3, a: 9.2 }], seg: [[8, 0, 8, 150, C.mu, 1]], punti: [[6, 300, C.p], [8, 150, C.s]], testi: [[5.4, 425, 'acciaio (rottura 600)', { c: C.p, b: 1 }], [6.3, 325, 'limite di fatica'], [3.2, 170, 'alluminio', { c: C.s, b: 1 }], [3.2, 130, 'scende sempre']] }); }

function figScorr() { function k(ox, t, n) { var h = '', i, y = 46, d = 'M' + (ox - 58) + ' 46 H' + (ox - 24); if (n === 0) d += ' H' + (ox + 58); if (n === 1) d += ' l0 -9 h10 v16 h9 v-20 h10 v18 h9 v-5 H' + (ox + 58); if (n === 2) d += ' l0 -9 h10 v16 h4 l8 52 l8 -72 h8 v13 H' + (ox + 58); h += via(d + ' V132 H' + (ox - 58) + ' Z', C.p, 2, C.p, 0.14); for (i = 0; i < 4; i++) h += L(ox - 22 + i * 11, y + 24, ox + 14 + i * 11, 124, C.mu, 1); return h; } return T.svg(334, 178, 'Superficie liscia che si increspa e poi si apre in una cricca.', '<g transform="scale(0.86 1)">' + k(66, '', 0) + k(194, '', 1) + k(322, '', 2) + '</g>' + mez(57, 152, 'all’inizio') + mez(167, 152, 'gradini') + mez(277, 152, 'cricca', { c: C.d, b: 1 }) + mez(57, 170, 'liscia') + mez(167, 170, 'dentro e fuori') + mez(277, 170, 'dal rientro')); }
function figSpia() { var h = '<defs><clipPath id="b10spia"><circle cx="100" cy="100" r="78"/></clipPath></defs><circle cx="100" cy="100" r="78" fill="' + C.s + '" fill-opacity="0.35" stroke="' + C.tx + '" stroke-width="2"/><g clip-path="url(#b10spia)">', i, j; h += '<circle cx="100" cy="22" r="112" fill="' + C.p + '" fill-opacity="1"/><circle cx="100" cy="22" r="112" fill="#0e1424" fill-opacity="0.6" stroke="' + C.d + '" stroke-width="2.5"/>'; for (i = 1; i < 6; i++) h += '<circle cx="100" cy="22" r="' + (i * 18.5) + '" fill="none" stroke="' + C.p + '" stroke-width="1.6"/>'; h += '</g>' + T.palla(100, 24, 5, C.d); for (j = 0; j < 9; j++) h += T.palla(56 + j * 11, 152 + (j % 3) * 4 - Math.abs(j - 4) * 1.5, 2, C.s); return T.svg(334, 200, 'Sezione di un albero rotto a fatica: innesco in alto, linee di spiaggia, zona finale in basso.', h + L(106, 24, 194, 34, C.mu, 1) + s(198, 30, 'innesco', { b: 1, c: C.d }) + s(198, 47, 'graffio, intaglio') + L(160, 84, 194, 92, C.mu, 1) + s(198, 90, 'zona liscia', { b: 1, c: C.p }) + s(198, 107, 'linee di spiaggia') + L(142, 156, 194, 156, C.mu, 1) + s(198, 154, 'zona ruvida', { b: 1, c: C.s }) + s(198, 171, 'schianto finale')); }

function figParis() { function da(k) { return lg(1e-12 * Math.pow(Math.pow(10, k), 3)); } return T.grafico({ w: 334, h: 262, sx: 44, alt: 'Velocità della cricca contro delta K in scala logaritmica, con tre zone.', x: [0.35, 1.55, 'ΔK'], y: [-12, -5, 'da/dN'], tx: [[lg(5), '5'], [1, '10'], [lg(25), '25']], ty: [[-11, '10⁻¹¹'], [-9, '10⁻⁹'], [-7, '10⁻⁷']], curve: [{ f: P.tr([[lg(4.5), -11.8], [lg(4.7), -11], [lg(5.2), -10.1], [lg(6), da(lg(6))]]), c: C.p, da: lg(4.5), a: lg(6) }, { f: da, c: C.s, da: lg(6), a: lg(20) }, { f: P.tr([[lg(20), da(lg(20))], [lg(23), -7.6], [lg(24.5), -6.6], [lg(24.9), -5.4]]), c: C.d, da: lg(20), a: lg(24.9) }], seg: [[lg(4.4), -12, lg(4.4), -5.6, C.mu, 1], [lg(25), -12, lg(25), -5.2, C.mu, 1]], testi: [[lg(4.4), -5.4, 'soglia', { a: 'middle' }], [lg(26), -6.4, 'rottura', { c: C.d }], [lg(7), -10.9, 'zona II: Paris', { c: C.s, b: 1 }], [lg(7), -11.5, 'pendenza m'], [lg(5), -8.9, 'I', { b: 1, c: C.p }], [lg(20), -6.8, 'III', { a: 'end', b: 1, c: C.d }]] }); }
function figVita() { function a(n) { var u = 1 / Math.sqrt(0.002) - n * 1e6 * 5.5683e-6 / 2; return 1000 / (u * u); } return T.grafico({ w: 334, h: 236, sx: 40, alt: 'Lunghezza della cricca contro numero di cicli: lenta a lungo, poi rapidissima.', x: [0, 6.3, 'N (milioni)'], y: [0, 22, 'a (mm)'], tx: [[2.35, '2,35'], [5.48, '5,48']], ty: [[2, '2'], [4, '4'], [19.9, '19,9']], curve: [{ f: a, c: C.p, da: 0, a: 5.48 }], seg: [[2.35, 0, 2.35, 4, C.mu, 1], [5.48, 0, 5.48, 19.9, C.d, 1]], punti: [[0, 2, C.ok], [2.35, 4, C.s], [5.48, 19.9, C.d]], testi: [[0.3, 13, 'per raddoppiare da 2 a 4 mm'], [0.3, 11, 'serve il 43% della vita', { c: C.s, b: 1 }], [5.3, 19.4, 'schianto', { a: 'end', c: C.d, b: 1 }]] }); }

function figFin() { return T.grafico({ w: 334, h: 246, sx: 40, alt: 'Coefficiente di riduzione del limite di fatica contro rottura, per quattro superfici.', x: [300, 1500, 'rottura (MPa)'], y: [0, 1.12, 'η'], tx: [[400, '400'], [1000, '1000'], [1400, '1400']], ty: [[0.5, '0,5'], [1, '1']], curve: [{ f: function () { return 1; }, c: C.ok, da: 300, a: 1500 }, { f: P.tr([[300, 0.95], [400, 0.92], [1000, 0.79], [1500, 0.69]]), c: C.p, da: 300, a: 1500 }, { f: P.tr([[300, 0.79], [400, 0.74], [600, 0.6], [800, 0.5], [1000, 0.41], [1200, 0.35], [1500, 0.29]]), c: C.s, da: 300, a: 1500 }, { f: P.tr([[300, 0.5], [400, 0.46], [600, 0.36], [800, 0.27], [1000, 0.2], [1500, 0.12]]), c: C.d, da: 300, a: 1500 }], testi: [[1480, 1.03, 'a specchio', { a: 'end', c: C.ok }], [1480, 0.82, 'spianata', { a: 'end', c: C.p }], [1480, 0.52, 'grezza di laminazione', { a: 'end', c: C.s }], [320, 0.2, 'acqua di mare', { c: C.d }]] }); }
function figRes() { function gr(ox, Q, c, t, u) { return L(ox, 100, ox + 92, 100, C.mu) + L(ox, 40, ox, 160, C.tx) + P.rotta(Q.map(function (q) { return [ox + q[0], 100 - q[1]]; }), c, 0, 2.8) + mez(ox + 46, 18, t, { b: 1, c: c }) + mez(ox + 46, 182, u); } return T.svg(334, 212, 'Tensione residua di compressione più tensione del carico danno una superficie poco tesa.', gr(12, [[0, -48], [14, -40], [26, 4], [40, 12], [92, 12]], C.ok, 'residua', 'compressa') + mez(112, 105, '+') + gr(122, [[0, 56], [92, 20]], C.d, 'del carico', 'tesa') + mez(222, 105, '=') + gr(232, [[0, 8], [14, 11], [26, 50], [40, 52], [92, 32]], C.p, 'totale', 'quasi scarica') + mez(167, 206, 'a sinistra di ogni grafico c’è la superficie', { c: C.mu })); }

function eps(t) { return 0.012 + 0.018 * (1 - Math.exp(-t / 90)) + 5e-5 * t + 0.02 * Math.exp((t - 1000) / 75); }
function figCreep() { return T.grafico({ w: 334, h: 250, sx: 40, alt: 'Curva di creep con stadio primario, secondario e terziario.', x: [0, 1130, 'tempo'], y: [0, 0.13, 'ε'], tx: [[150, ' '], [830, ' ']], ty: [[0.012, 'ε₀']], curve: [{ f: eps, c: C.d, da: 0, a: 150 }, { f: eps, c: C.ok, da: 150, a: 830 }, { f: eps, c: C.s, da: 830, a: 1050 }], seg: [[150, 0, 150, 0.12, C.mu, 1], [830, 0, 830, 0.12, C.mu, 1]], punti: [[1050, eps(1050), C.s]], testi: [[75, 0.124, 'I', { a: 'middle', b: 1, c: C.d }], [490, 0.124, 'II', { a: 'middle', b: 1, c: C.ok }], [940, 0.124, 'III', { a: 'middle', b: 1, c: C.s }], [490, 0.1, 'velocità costante', { a: 'middle' }], [490, 0.087, 'e minima', { a: 'middle' }], [170, 0.015, 'I rallenta, III accelera']] }); }
function figBordi() { function tri(ox, k) { var c = [ox, 74], h = via('M' + (ox - 60) + ' 74 H' + ox + ' L' + (ox + 48) + ' 34 M' + ox + ' 74 L' + (ox + 48) + ' 118', C.mu, 2.4); if (k) h += via('M' + (ox - 12) + ' 74 L' + (ox + 10) + ' 60 L' + (ox + 10) + ' 88 Z', C.d, 1.5, C.d, 0.75); else [[-46, 74], [-30, 74], [-14, 74], [14, 62], [28, 50], [14, 87], [28, 100]].forEach(function (q) { h += T.palla(ox + q[0], q[1], 5, C.d); }); return h; } return T.svg(334, 172, 'Cavità tonde lungo i bordi di grano e fessura a cuneo nel punto triplo.', mez(84, 18, 'cavità', { b: 1, c: C.d }) + mez(250, 18, 'cunei', { b: 1, c: C.d }) + tri(90, 0) + tri(256, 1) + mez(84, 146, 'tensione bassa,') + mez(84, 164, 'tempi lunghi') + mez(250, 146, 'tensione alta, dove') + mez(250, 164, 'si toccano tre grani')); }
var LM = [['carbonio', [[14, 520], [16, 330], [18, 170], [19.3, 97], [20, 68]], C.d], ['basso legato', [[16, 480], [18, 330], [19.5, 180], [20.6, 97], [22, 42]], C.s], ['alto legato', [[17.5, 480], [19.5, 330], [20.8, 180], [21.9, 97], [24, 24]], C.ok], ['austenitico', [[18.8, 360], [21, 260], [22.4, 160], [23.6, 97], [26.6, 24]], C.p]];
function figLM() { return T.grafico({ w: 334, h: 262, sx: 40, alt: 'Curve maestre di Larson-Miller per quattro famiglie di acciai.', x: [13.5, 27, 'P/1000'], y: [1.3, 2.8, 'MPa'], tx: [[19.3, '19,3'], [21, '21'], [23.4, '23,4']], ty: [[lg(30), '30'], [lg(97), '97'], [lg(300), '300']], curve: LM.map(function (q) { return { f: P.tr(q[1].map(function (z) { return [z[0], lg(z[1])]; })), c: q[2], da: q[1][0][0], a: q[1][q[1].length - 1][0] }; }), seg: [[13.5, lg(97), 27, lg(97), C.mu, 1], [19.3, 1.3, 19.3, lg(97), C.mu, 1], [20.95, 1.3, 20.95, lg(97), C.mu, 1], [23.35, 1.3, 23.35, lg(97), C.mu, 1]], punti: [[19.3, lg(97), C.tx], [20.95, lg(97), C.tx], [23.35, lg(97), C.tx]], testi: [[13.8, 1.62, 'carbonio', { c: C.d, b: 1 }], [13.8, 1.5, 'costo 1'], [22.2, 2.7, 'austenitico', { c: C.p, b: 1 }], [22.2, 2.58, 'costo 5'], [19.55, 2.04, '1', { b: 1 }], [20.95, 2.07, '2', { a: 'middle', b: 1 }], [23.75, 2.06, '3', { b: 1 }]] }); }

g.SITO.teoria('materiali', 'b10', {
'm10': { filo: 'Finora hai chiesto a un materiale quanto regge. Qui chiedi come muore. Un pezzo può cedere di colpo per una cricca, dopo un milione di giri per fatica, o piano piano perché è caldo. Quasi tutti gli esercizi d’esame del capitolo sono tre: cricca critica, Paris e creep.' },

'm10-1': { domanda: 'Perché certi acciai cedono con una gobba?', pezzi: [
 ['p', 'Tiri un acciaio dolce. La tensione sale dritta, arriva a un picco, poi **cala** di colpo e resta quasi piatta. Solo dopo ricomincia a salire. Un alluminio invece passa dall’elastico al plastico con una curva morbida. La differenza la fanno pochi atomi di carbonio.'],
 ['fig', figGobba(), 'Snervamento discontinuo, valori d’esempio. La parte iniziale è allargata per farla vedere.'],
 ['h', 'La nuvola di Cottrell'],
 ['p', 'Sotto una dislocazione il reticolo è stirato: c’è più posto. Carbonio e azoto, che stanno stretti negli interstizi, ci vanno volentieri. Formano una nuvola intorno alla dislocazione, l’**atmosfera di Cottrell**. L’energia cala, e la dislocazione resta ancorata.'],
 ['fig', [figNuvola()], 'In giallo la dislocazione, in rosso gli atomi di carbonio.'],
 ['p', 'Per partire deve staccarsi dalla nuvola: costa molto, ed è il **punto superiore**. Una volta libera si muove con meno sforzo: è il **punto inferiore**. È come spostare un armadio: il difficile è il primo centimetro.'],
 ['idea', 'Lo snervamento con la gobba non dipende da quanto è forte il metallo. Dipende dal fatto che gli atomi piccoli hanno avuto il tempo di raggiungere le dislocazioni.'],
 ['h', 'Le bande di Lüders'],
 ['p', 'Il pezzo non cede tutto insieme. Parte una zona, di solito vicino agli attacchi, e forma una banda inclinata di circa 45°, dove la tensione tangenziale è massima. Poi la banda si allarga, a tensione quasi costante, finché copre tutto. La deformazione accumulata in questo tratto si chiama **allungamento di Lüders**.'],
 ['fig', figLud(), 'Le bande avanzano da una parte all’altra del provino.'],
 ['p', 'Per chi stampa lamiere è un guaio. Dove la deformazione è piccola restano zone cedute accanto a zone intatte, e la superficie esce segnata. Una portiera così non si vernicia.'],
 ['h', 'La gobba torna'],
 ['p', 'Tira oltre la gobba, scarica e ricarica **subito**: la gobba non c’è più, le dislocazioni sono già libere. Aspetta qualche mese, o scalda un po’, e la gobba **ritorna**: il carbonio è diffuso di nuovo verso le dislocazioni. Si chiama invecchiamento da deformazione.'],
 ['ul', ['**Predeformare** la lamiera in acciaieria e usarla presto: il libro dice entro sei mesi.', '**Superare ovunque** l’allungamento di Lüders durante lo stampaggio.', '**Legare** carbonio e azoto con elementi che li catturano, come cromo e alluminio.']],
 ['int', 'La gobba si vede facilmente nei metalli CCC e più di rado nei CFC, dove servono più elementi di lega. Un metallo purissimo non la mostra.'],
 ['err', 'Usare il punto superiore come snervamento di progetto. Dipende da come è allineato il provino e da quanto veloce tiri. Il valore affidabile è quello inferiore.'],
 ['ricorda', ['Atomi interstiziali più dislocazioni = atmosfere di Cottrell.', 'Punto superiore: staccarsi. Punto inferiore: muoversi.', 'Bande a 45° a tensione quasi costante.', 'Tempo e temperatura fanno tornare la gobba.']],
 ['prova', [['Perché ricaricando subito la gobba non c’è?', 'Le dislocazioni si sono già staccate e il carbonio non ha avuto il tempo di raggiungerle.'], ['Perché una lamiera con alluminio aggiunto soffre meno il problema?', 'L’alluminio cattura l’azoto in nitruri: restano pochi interstiziali liberi.']]]
] },

'm10-2': { domanda: 'Come fai a capire da un pezzo rotto che cosa è successo?', pezzi: [
 ['p', 'Una superficie di frattura è una scena del delitto. Se sai che cosa cercare, ti dice se il pezzo ha avvisato prima di rompersi, o se è andato di schianto.'],
 ['h', 'Duttile: prima si buca, poi si strappa'],
 ['p', 'In trazione il provino si strizza. Lì il metallo si stacca dalle particelle dure che ha dentro, carburi, ossidi, solfuri, e nascono **microvuoti**. Crescono, si uniscono e fanno una cricca al centro. L’anello che resta fuori cede a taglio, a 45°.'],
 ['fig', figCoppa(), 'Le due metà sono una coppa e un cono.'],
 ['p', 'A occhio la superficie è opaca e fibrosa. Al microscopio elettronico è piena di piccoli **crateri** (in inglese dimples): ognuno è mezzo microvuoto, e spesso sul fondo si vede ancora la particella.'],
 ['h', 'Fragile: una fessura che corre'],
 ['p', 'Nessuna strizione, quasi nessuna deformazione. La cricca corre perpendicolare al carico, velocissima. I due pezzi combaciano come un piatto rotto. Può prendere due strade.'],
 ['fig', figFragile(), 'La strada della cricca racconta qual era il punto debole.'],
 ['ul', ['**Transgranulare**, per clivaggio: spacca i grani lungo piani cristallini. Ogni grano mostra una faccetta piatta e lucida. Tipica degli acciai al freddo.', '**Intergranulare**: segue i bordi. Succede quando i bordi sono indeboliti da zolfo, fosforo o idrogeno.']],
 ['tab', ['', 'duttile', 'fragile'], [['deformazione', 'tanta', 'quasi zero'], ['energia assorbita', 'alta', 'bassa'], ['a occhio', 'opaca, coppa e cono', 'piana, lucida'], ['al microscopio', 'crateri', 'faccette o grani interi'], ['velocità', 'lenta, stabile', 'di schianto']]],
 ['h', 'Che cosa spinge verso il fragile'],
 ['p', 'Freddo, urti, intagli, grano grosso, reticolo CCC. Sono le stesse cose che spostano la curva di Charpy del blocco 1. Vicino alla temperatura di transizione la superficie è **mista**: crateri da una parte, faccette dall’altra.'],
 ['idea', 'Un pezzo duttile ti avvisa: si piega, si strizza, perde. Un pezzo fragile no. Per questo spesso si accetta un acciaio meno resistente ma più tenace.'],
 ['err', 'Confondere la frattura con il materiale. Lo stesso acciaio può rompersi duttile a 20 °C e fragile a −40 °C. “Fragile” descrive come si è rotto, in quelle condizioni.'],
 ['ricorda', ['Duttile: microvuoti, crateri, coppa e cono.', 'Fragile: clivaggio attraverso i grani, oppure lungo i bordi.', 'Lungo i bordi: sospetta S, P, H.']],
 ['prova', [['Vedi la superficie lucida con faccette piatte. Che cosa è successo?', 'Clivaggio: frattura fragile transgranulare, probabilmente a freddo o per urto.'], ['Perché un acciaio con meno inclusioni è più duttile?', 'Ha meno particelle da cui possono nascere i microvuoti.']]]
] },

'm10-3': { domanda: 'Quanto può essere lunga una cricca prima che sia pericolosa?', pezzi: [
 ['p', 'Se calcoli la forza dei legami atomici, un metallo dovrebbe reggere da 10 a 1000 volte più di quanto regge davvero. Il motivo è che nessun pezzo è perfetto: ha graffi, pori, inclusioni. E in punta a un difetto la tensione si concentra.'],
 ['fig', figPicco(), 'Lastra infinita tesa, con una cricca lunga 6 mm al centro. In punta la curva teorica sale senza limite.'],
 ['h', 'Difetto arrotondato'],
 ['p', 'Se la punta ha un raggio ρ, la tensione massima vale:'],
 ['f', f('σ_m = 2·σ_0·√{§f{a}{ρ}}'), [['σ₀', 'tensione media'], ['a', 'lunghezza del difetto di bordo, o metà di quello interno'], ['ρ', 'raggio in punta']]],
 ['p', 'Ecco perché si fa un **foro** in fondo a una crepa del vetro o della lamiera: aumenti ρ e il picco scende.'],
 ['h', 'Cricca vera: entra K'],
 ['p', 'In una cricca acuta ρ è quasi zero e la formula darebbe infinito. Serve un numero diverso, che misuri quanto è “cattivo” tutto il campo di tensione in punta. È il **fattore di intensificazione degli sforzi**:'],
 ['f', f('K = B·σ·√{π·a}'), [['K', 'in MPa·√m'], ['B', 'fattore di forma, vicino a 1; a lezione si trova anche come Y'], ['σ', 'tensione lontano dalla cricca'], ['a', 'in metri']]],
 ['p', 'La cricca parte quando K arriva a un valore critico, la **tenacità a frattura** K_Ic. È una proprietà del materiale, come lo snervamento.'],
 ['tab', ['materiale', 'tenacità (MPa·√m)', 'snervamento (MPa)'], [['alluminio 7075-T651', '24,2', '495'], ['titanio Ti6Al4V', '55', '1035'], ['acciaio 4340', '60,4', '1515'], ['inox 17-7 PH', '76,9', '1435'], ['vetro', '0,7–0,8', 'non si snerva']]],
 ['h', 'Le tre domande che puoi fare'],
 ['ul', ['Conosci σ e a: calcoli K e controlli che stia sotto K_Ic.', 'Conosci σ: trovi la **cricca critica**.', 'Conosci la cricca più piccola che sai vedere: trovi la **tensione ammessa**.']],
 ['f', f('a_c = §f{1}{π}·(§f{K_{Ic}}{B·σ})^2'), [['a_c', 'cricca critica, in metri']]],
 ['es', 'La cricca ammessa', 'Acciaio con snervamento 1400 MPa e tenacità 77 MPa·√m, caricato a metà dello snervamento. B = 1. Che cricca puoi tollerare? (Es. p. 51, es. 6)', ['Tensione: 1400/2 = 700 MPa.', 'Rapporto: 77/700 = 0,11 (in √m).', 'Al quadrato diviso π: 0,0121/3,1416 = 0,00385 m.'], 'a = 3,9 mm. Se la cricca è interna, è lunga 7,7 mm in tutto'],
 ['fig', figDue(), 'Con cricche corte comanda lo snervamento, con cricche lunghe la tenacità.'],
 ['idea', 'Vince chi si raggiunge prima. Con cricche piccolissime il pezzo si snerva; oltre una certa lunghezza si spacca prima ancora di snervarsi.'],
 ['slide', 'A p. 223 la tensione in punta ha il fattore 2, ma nella riga dopo il rapporto fra tensioni è scritto senza. Il segno ≈ salva l’ordine di grandezza; nei conti usa la formula con il 2.'],
 ['err', 'Mettere a in millimetri. Con K in MPa·√m la cricca va in metri. L’altro errore tipico: usare tutta la lunghezza di una cricca interna, quando a è la metà.'],
 ['ricorda', ['K = B·σ·√(π·a). Si rompe quando K arriva a K_Ic.', 'a di bordo: tutta. a interna: metà.', 'Cricca quattro volte più lunga: tensione dimezzata.', 'Controlla sempre anche lo snervamento.']],
 ['prova', [['Una lastra con cricca interna di 10 mm è tesa a 200 MPa. K?', 'a = 0,005 m. K = 200 · √(3,1416 · 0,005) = 25,1 MPa·√m: troppo per l’alluminio 7075.'], ['Perché il vetro si rompe con un graffio?', 'Ha K_Ic sotto 1 e non si snerva: basta una cricca minuscola a portarlo al limite.']]]
] },

'm10-4': { domanda: 'Perché un pezzo si rompe a un carico che ha retto mille volte?', pezzi: [
 ['p', 'Prendi una graffetta. Piegarla una volta non la rompe. Piegala avanti e indietro e dopo un po’ cede. Questa è la **fatica**. Il libro le attribuisce l’80–90% delle rotture in servizio. E la parte brutta è che la tensione può essere ben sotto lo snervamento.'],
 ['h', 'Le parole del ciclo'],
 ['fig', figCiclo(), 'Un ciclo sinusoidale. L’ampiezza è metà dell’escursione totale.'],
 ['f', f('σ_a = §f{σ_{max} − σ_{min}}{2}   σ_m = §f{σ_{max} + σ_{min}}{2}   R = §f{σ_{min}}{σ_{max}}'), [['σ_a', 'ampiezza'], ['σ_m', 'media (qui non è la tensione in punta dell’unità 3)'], ['R', 'rapporto del ciclo']]],
 ['tab', ['R', 'che ciclo è'], [['−1', 'alternato simmetrico: tanto in trazione quanto in compressione'], ['0', 'dallo zero: carico e scarico completo'], ['fra 0 e 1', 'sempre in trazione'], ['1', 'carico fermo, niente fatica']]],
 ['h', 'La prova'],
 ['p', 'Il modo classico è la **flessione rotante**: una barretta piegata che gira. Ogni punto della superficie passa da trazione a compressione a ogni giro. Conti i giri fino alla rottura, poi rifai la prova con un carico diverso. Una barretta, un punto. La curva che viene è quella di **Wöhler**, o curva S-N.'],
 ['fig', figWoh(), 'Curve indicative. In basso i cicli sono in scala logaritmica.'],
 ['h', 'Due famiglie'],
 ['ul', ['**Acciai**: dopo circa un milione di cicli la curva diventa piatta. Sotto quel valore, il **limite di fatica**, il pezzo in pratica non si rompe mai.', '**Leghe leggere**: la curva continua a scendere. Il limite non c’è. Si sceglie un numero di cicli, per esempio 10⁸, e la tensione che lo garantisce.']],
 ['f', f('σ_{Lf} ≈ §f{σ_r}{2}'), [['σ_Lf', 'limite di fatica, superficie a specchio, R = −1'], ['σ_r', 'carico di rottura. È solo una stima, per gli acciai']]],
 ['es', 'Il perno della lezione', 'Perno in Fe430, diametro 6 mm, forza assiale ±8 kN. Dura per sempre?', ['Sezione: 3,1416 · 3² = 28,27 mm².', 'Ampiezza: 8000/28,27 = 283 MPa. Media zero, R = −1.', 'Limite stimato: 430/2 = 215 MPa.'], 'No: 283 supera 215. La vita è finita, e i cicli si leggono sulla curva'],
 ['h', 'Più pericolosa o meno, se R cambia?'],
 ['p', 'Qui il libro sembra contraddirsi. Dipende da che cosa tieni fermo.'],
 ['ul', ['**Stessa ampiezza**, media più alta: la cricca resta più aperta. La vita si **accorcia**.', '**Stesso massimo**, R più alto: il ciclo oscilla di meno. La vita si **allunga**. In questo senso R = −1 è il caso più prudente, come dice p. 228.']],
 ['int', 'La frequenza conta pochissimo, finché il pezzo non si scalda e non c’è corrosione. Così in laboratorio si fanno in pochi giorni i cicli che un pezzo vede in anni.'],
 ['err', 'Usare l’escursione al posto dell’ampiezza. Un ciclo da −100 a +100 MPa ha ampiezza 100, non 200. Nella legge di Paris, invece, servirà l’escursione: attento a quale delle due ti chiedono.'],
 ['ricorda', ['Ampiezza = metà escursione. R = min/max.', 'Acciai: limite di fatica, circa metà della rottura.', 'Alluminio: nessun limite.', 'I provini sono lucidati a specchio: il pezzo vero sta peggio.']],
 ['prova', [['Ciclo da 0 a 200 MPa: ampiezza, media, R?', 'Ampiezza 100, media 100, R = 0.'], ['Un acciaio ha rottura 800 MPa. Limite di fatica stimato?', 'Circa 400 MPa, con superficie a specchio e ciclo simmetrico.']]]
] },

'm10-5': { domanda: 'Che cosa succede dentro il metallo, ciclo dopo ciclo?', pezzi: [
 ['p', 'La vita di un pezzo a fatica ha tre atti: nasce una cricca, la cricca cammina, il pezzo si schianta. I primi due consumano quasi tutto il tempo.'],
 ['f', f('N_f = N_i + N_p'), [['N_f', 'cicli a rottura'], ['N_i', 'cicli per far nascere la cricca'], ['N_p', 'cicli per farla crescere']]],
 ['h', 'Atto primo: l’innesco'],
 ['p', 'Quasi sempre in **superficie**. Lì ci sono graffi, intagli, segni di utensile, piccole cricche di tempra o di saldatura. E anche se lucidi tutto a specchio, il metallo se le fabbrica da solo.'],
 ['p', 'Come? Anche con una tensione media bassa, qualche grano orientato male si snerva. I piani scorrono avanti e indietro, ma non tornano mai proprio al loro posto. Escono lamelle e si formano rientranze. Una rientranza è già un intaglio.'],
 ['fig', figScorr(), 'La superficie si increspa come un mazzo di carte mischiato male. Il rientro più profondo diventa la cricca.'],
 ['h', 'Atto secondo: la propagazione'],
 ['p', 'Per i primi grani la cricca va in diagonale, a circa 45°, lungo i piani di scorrimento. Poi si gira e avanza **perpendicolare al carico**. In trazione si apre e fa un passetto; in compressione si richiude. A ogni ciclo lascia una stria microscopica.'],
 ['p', 'Quando la macchina cambia regime o si ferma, il fronte lascia un segno visibile a occhio. Sono le **linee di spiaggia**, come quelle della marea sulla sabbia.'],
 ['h', 'Atto terzo: lo schianto'],
 ['p', 'La sezione rimasta è sempre più piccola. A un certo punto non basta più, e il pezzo si rompe in un ciclo solo. Questa zona è ruvida.'],
 ['fig', figSpia(), 'Un albero rotto a fatica. Le linee curve puntano verso il punto d’innesco.'],
 ['es', 'Leggi la frattura', 'Trovi un albero rotto. Le linee di spiaggia hanno il centro sullo spigolo di una sede per chiavetta. La zona ruvida è il 10% della sezione. Che cosa dici?', ['Innesco: lo spigolo della sede, che concentra gli sforzi.', 'Propagazione lunga: ha attraversato il 90% della sezione.', 'Zona finale piccola: il carico era basso rispetto alla resistenza.'], 'Non è un sovraccarico. Va raccordato lo spigolo, non ingrossato l’albero'],
 ['idea', 'Zona ruvida grande: carico alto, oppure materiale poco tenace. Zona ruvida piccola: carico basso, che ha avuto tempo.'],
 ['err', 'Dire che un pezzo rotto a fatica era “cristallizzato” o fragile. Il metallo è lo stesso di prima, e può essere duttilissimo. È la cricca che è cresciuta senza deformare il resto.'],
 ['int', 'Strie e linee di spiaggia non sono la stessa cosa. Le strie si vedono solo al microscopio elettronico, una per ciclo. Fra due linee di spiaggia possono starci migliaia di strie.'],
 ['ricorda', ['Innesco in superficie, propagazione, schianto.', 'Zona liscia con linee curve, poi zona ruvida.', 'Il centro delle linee è l’innesco.']],
 ['prova', [['Perché la compressione da sola quasi non fa crescere la cricca?', 'La chiude: in punta non c’è più trazione che la apra.'], ['Due linee di spiaggia molto distanti. Che cosa ti dicono?', 'In quell’intervallo la cricca è avanzata molto: era già lunga, oppure è passato molto tempo fra una fermata e l’altra.']]]
] },

'm10-6': { domanda: 'Se trovo una cricca, quanti cicli mi restano?', pezzi: [
 ['p', 'Un controllo trova una cricca di 2 mm in un’ala. Butti via l’aereo? No: calcoli quanto ci mette a diventare pericolosa, e fissi il prossimo controllo molto prima. Serve sapere **quanto avanza a ogni ciclo**.'],
 ['h', 'La legge'],
 ['p', 'La velocità di avanzamento da/dN dipende da quanto K oscilla, cioè da ΔK. In scala logaritmica viene una curva con tre zone.'],
 ['fig', figParis(), 'Esempio con C = 10⁻¹² e m = 3. La parte centrale è una retta.'],
 ['ul', ['**Zona I.** Sotto la soglia la cricca sta ferma.', '**Zona II.** Cresce in modo regolare: vale la legge di Paris.', '**Zona III.** K si avvicina alla tenacità, e in pochi cicli arriva lo schianto.']],
 ['f', f('§f{da}{dN} = C·ΔK^m   ΔK = B·Δσ·√{π·a}'), [['C, m', 'costanti del materiale; le unità di C dipendono da m'], ['Δσ', 'escursione della tensione, solo la parte di trazione']]],
 ['p', 'Perché solo la trazione? Perché in compressione la cricca è chiusa e non avanza. Se il ciclo va da −50 a +100, usi Δσ = 100.'],
 ['h', 'Dai millimetri ai cicli'],
 ['passi', 'Contare i cicli', [['dN = §f{da}{C·(B·Δσ·√{π·a})^m}', 'rovescio la legge: quanti cicli per un pezzetto di cricca'], ['N = §f{1}{C·(B·Δσ·√π)^m}·∫_{a_0}^{a_f} a^{−m/2} da', 'porto fuori ciò che non cambia, se B è costante'], ['N = §f{a_0^{1−m/2} − a_f^{1−m/2}}{(§f{m}{2} − 1)·C·(B·Δσ·√π)^m}', 'faccio l’integrale, per m diverso da 2'], ['N = §f{2}{C·(B·Δσ·√π)^3}·(§f{1}{√{a_0}} − §f{1}{√{a_f}})', 'caso m = 3, quello che capita all’esame']]],
 ['p', 'Gli estremi: a₀ è la cricca di oggi. Se il controllo non trova niente, **a₀ non è zero**: è la più piccola che lo strumento sa vedere. a_f è la cricca critica dell’unità 3, calcolata con la tensione massima.'],
 ['es', 'L’esercizio che torna sempre', 'Foglio di acciaio fra +100 e −50 MPa, cricca superficiale di 2,0 mm, tenacità 25 MPa·√m, m = 3, C = 10⁻¹², B = 1. Quanti cicli? (Es. p. 47, 3.1.11)', ['Cricca finale: (25/100)²/3,1416 = 0,0199 m, circa 20 mm.', 'Radici inverse: 1/√0,002 = 22,36 e 1/√0,0199 = 7,09.', 'Fattore: 2/(10⁻¹² · 10⁶ · 5,568) ≈ 359 200.', 'Cicli: 359 200 · (22,36 − 7,09) ≈ 5,49 milioni.'], 'circa 5,5 milioni di cicli'],
 ['fig', figVita(), 'La stessa cricca, ciclo dopo ciclo.'],
 ['idea', 'La cricca passa quasi tutta la vita da piccola. Dimezzare la cricca iniziale allunga la vita molto più che raddoppiare la tenacità.'],
 ['h', 'Al contrario'],
 ['p', 'A settembre 2022 è uscito al rovescio: ti danno la durata richiesta e chiedono la cricca iniziale massima. Trovi N dal tempo e dalla frequenza, poi ricavi 1/√a₀ e lo inverti. Stessa formula.'],
 ['slide', 'Nelle slide del 4 maggio 2023 l’estremo superiore, dopo l’integrazione, è scritto 0,2 invece di 0,02. Il risultato, 5,49 milioni, è giusto ed è quello con 0,02.'],
 ['h', 'Tre modi di finire'],
 ['ul', ['K arriva alla tenacità: schianto. È il caso degli esercizi.', 'La sezione rimasta è troppo piccola: collasso plastico.', 'In un serbatoio la cricca attraversa la parete: perdita. È il finale migliore, perché te ne accorgi.']],
 ['err', 'Usare l’escursione completa, 150, invece di 100. Oppure scambiare l’ampiezza con Δσ. E occhio a C: con MPa e metri è un numero, con altre unità è un altro.'],
 ['ricorda', ['da/dN = C·ΔK^m, retta di pendenza m.', 'Δσ: solo trazione. a_f: con la tensione massima.', 'm = 3: conta la differenza fra le radici inverse.', 'Il controllo pulito non vuol dire cricca zero.']],
 ['prova', [['Raddoppi Δσ, con m = 3 e gli stessi estremi. I cicli?', 'Si dividono per 2³ = 8.'], ['Perché a_f conta poco nel risultato?', 'Compare come 1/√a_f, piccolo rispetto a 1/√a₀.'], ['E se m fosse 2?', 'L’integrale di 1/a è un logaritmo: N = ln(a_f/a₀)/(C·π·(B·Δσ)²).']]]
] },

'm10-7': { domanda: 'Come si fa durare di più un pezzo?', pezzi: [
 ['p', 'La cricca nasce in superficie e si apre in trazione. Quindi le armi sono due: superficie **pulita** e superficie **compressa**. Tutto il resto viene dopo.'],
 ['h', 'La finitura'],
 ['p', 'La stima “metà della rottura” vale per un provino lucidato. Il pezzo vero ha una superficie peggiore, e il suo limite va ridotto con un coefficiente η.'],
 ['f', f('σ_{pezzo} ≈ η·§f{σ_r}{2}'), [['η', 'coefficiente di riduzione, fra 0 e 1']]],
 ['fig', figFin(), 'Andamento indicativo, valori letti dalla figura 10.21 del libro.'],
 ['p', 'Guarda come scendono le curve. Più l’acciaio è resistente, più soffre una superficie brutta. Un acciaio dolce “perdona”: in punta al graffio si snerva e arrotonda la punta. Uno duro no.'],
 ['es', 'Vale la pena spendere?', 'Passi da un acciaio con rottura 600 MPa a uno da 1200, lasciando la superficie grezza di laminazione. Quanto guadagni a fatica?', ['Primo: η = 0,60. Limite 0,60 · 300 = 180 MPa.', 'Secondo: η = 0,35. Limite 0,35 · 600 = 210 MPa.', 'Se però spiani il secondo, η ≈ 0,75 e il limite sale: 0,75 · 600 = 450 MPa.'], 'Grezzo: solo il 17% in più, con il doppio della rottura. Il guadagno vero viene dalla finitura'],
 ['h', 'La compressione'],
 ['p', 'Se la superficie parte già compressa, il carico deve prima annullare quella compressione. In punta alla cricca arriva poca trazione, o niente.'],
 ['fig', figRes(), 'Le due tensioni si sommano. Il massimo si sposta sotto la superficie, dove non ci sono graffi.'],
 ['ul', ['**Nitrurazione, cementazione, tempra superficiale**: lo strato esterno vorrebbe gonfiarsi e il cuore non lo lascia.', '**Pallinatura e rullatura**: schiacci la pelle del pezzo. È il trattamento delle molle.']],
 ['h', 'La forma'],
 ['p', 'Niente spigoli vivi, raccordi ampi, fori lontano dalle zone più tese. Costa zero se lo decidi mentre disegni.'],
 ['h', 'La struttura'],
 ['ul', ['Struttura fine e omogenea: bonificata o bainitica.', 'La perlite lamellare è peggio: le lamine fanno da piccoli intagli.', 'La martensite non rinvenuta è pessima: dura ma non tenace, non arrotonda la punta della cricca.', 'Poche inclusioni, piccole e tonde.']],
 ['h', 'Il nemico in più: la corrosione'],
 ['p', 'Con acqua di mare e carico ciclico insieme, la superficie si rovina in continuazione. Il limite di fatica **sparisce**: la curva scende sempre, anche per un acciaio.'],
 ['int', 'I bulloni di una testata si serrano fortissimo anche per la fatica. Il precarico alza la media, ma riduce tantissimo l’ampiezza che il bullone sente. E a decidere è soprattutto l’ampiezza.'],
 ['err', 'Lucidare tutto. Costa molto, e su un acciaio dolce serve a poco. Si lucida dove la tensione è alta e l’acciaio è resistente.'],
 ['ricorda', ['Superficie liscia, soprattutto se l’acciaio è duro.', 'Compressione superficiale: nitrurare, pallinare.', 'Raccordi ampi.', 'Corrosione più fatica: niente limite.']],
 ['prova', [['Perché pallinare una molla?', 'Lascia la superficie in compressione, e la cricca fatica ad aprirsi.'], ['Quando conviene un acciaio più resistente?', 'Quando puoi curare la superficie. Se resta grezza, il guadagno a fatica è minimo.']]]
] },

'm10-8': { domanda: 'Perché un pezzo caldo si allunga da solo?', pezzi: [
 ['p', 'Appendi un peso a un filo d’acciaio a temperatura ambiente. Si allunga subito di pochissimo e resta così per sempre. Fai lo stesso a 600 °C: continua ad allungarsi, giorno dopo giorno, finché si spezza. Con lo stesso peso. Si chiama **creep**, o scorrimento viscoso.'],
 ['p', 'Quando devi preoccuparti? Quando la temperatura supera circa **0,4–0,5 volte quella di fusione, in kelvin**. Per l’acciaio vuol dire oltre 450–500 °C. Per il piombo, che fonde a 600 K, basta la temperatura ambiente.'],
 ['h', 'Tre stadi'],
 ['fig', figCreep(), 'Carico e temperatura costanti. ε₀ è l’allungamento immediato.'],
 ['ul', ['**Primario.** La velocità cala. Le dislocazioni si moltiplicano e si intralciano: incrudimento.', '**Secondario.** La velocità è costante. Il caldo disfa i grovigli alla stessa velocità con cui si formano.', '**Terziario.** La velocità esplode. Dentro si aprono cavità, la sezione vera cala.']],
 ['p', 'A te interessa il **secondario**: dura di più e ha una sola velocità.'],
 ['h', 'La velocità'],
 ['f', f('v = K·σ^n·e^{−Q/(R·T)}'), [['v', 'velocità di deformazione in regime secondario (h⁻¹); il libro scrive ε con il punto'], ['n', 'esponente della tensione'], ['Q', 'energia di attivazione (J/mol)'], ['T', 'in kelvin'], ['K', 'costante del materiale, diversa dal K delle cricche']]],
 ['p', 'È la formula di Arrhenius del blocco 5, con in più la tensione. Non è un caso: il creep va avanti grazie alla **diffusione**. Le vacanze permettono alle dislocazioni bloccate di salire e scavalcare l’ostacolo.'],
 ['h', 'I quattro provini'],
 ['p', 'È l’esercizio 3.1.13, ed è uscito a settembre 2022. Il trucco è scegliere le coppie giuste: due prove alla stessa tensione danno Q, due alla stessa temperatura danno n.'],
 ['f', f('Q = §f{R·ln(v_1/v_2)}{1/T_2 − 1/T_1}   n = §f{ln(v_3/v_4)}{ln(σ_3/σ_4)}'), [['1, 2', 'stessa tensione, temperature diverse'], ['3, 4', 'stessa temperatura, tensioni diverse']]],
 ['tab', ['prova', 'T (°C)', 'σ (MPa)', 'v (h⁻¹)'], [['1', '670', '64', '6·10⁻⁶'], ['2', '615', '64', '9·10⁻⁷'], ['3', '645', '80', '4,5·10⁻⁶'], ['4', '645', '48', '6,25·10⁻⁷']]],
 ['es', 'Quanto dura a 700 °C e 100 MPa?', 'Rottura quando la deformazione arriva a 0,1. (Es. p. 49, 3.1.13)', ['Temperature: 670 °C sono 943 K, 615 °C sono 888 K.', 'Q dalle prove 1 e 2: circa 240 000 J/mol.', 'n dalle prove 3 e 4: 1,974/0,5108 = 3,86.', 'Non serve K: parti dalla prova 1. Fattore tensione (100/64)^3,86 ≈ 5,60. Fattore temperatura e^0,944 ≈ 2,57.', 'Velocità: 6·10⁻⁶ · 5,60 · 2,57 ≈ 8,6·10⁻⁵ h⁻¹.', 'Tempo: 0,1 diviso la velocità, circa 1160 ore.'], 'circa 1160 ore, 48 giorni'],
 ['slide', 'Il libro ottiene 1031 ore, 43 giorni. La differenza sta in K: con i suoi stessi numeri viene 12,6 e non 14,29. All’esame conta il metodo; se parti dal rapporto con una prova nota, K non ti serve e questo errore non lo fai.'],
 ['h', 'Come si rompe'],
 ['p', 'A caldo i **bordi di grano** scorrono uno sull’altro. Da rinforzo diventano il punto debole, e la rottura è intergranulare.'],
 ['fig', figBordi(), 'I due danni tipici. Unendosi formano la cricca finale.'],
 ['idea', 'A freddo vuoi il grano fine. A caldo lo vuoi grosso, o addirittura un grano solo. È lo stesso bordo che cambia mestiere.'],
 ['err', 'Lasciare la temperatura in gradi Celsius nell’esponente. E dimenticare che ε a rottura diviso velocità è una stima: ignora il primario e il terziario.'],
 ['ricorda', ['Creep: carico fermo, allungamento che continua, T oltre 0,4–0,5 di fusione.', 'Primario cala, secondario costante, terziario esplode.', 'Stessa σ: trovi Q. Stessa T: trovi n.', 'Tempo ≈ deformazione a rottura / velocità.']],
 ['prova', [['Con n = 4, se la tensione raddoppia la velocità?', 'Va per 2⁴ = 16.'], ['Un filo di tungsteno a 700 °C ha creep?', 'Quasi no: fonde a 3695 K, e 973/3695 = 0,263. Siamo ben sotto 0,4.'], ['Perché nel secondario la velocità è costante?', 'L’incrudimento e il recupero dovuto al caldo si compensano.']]]
] },

'm10-9': { domanda: 'Come si prevedono vent’anni di servizio con una prova di un mese?', pezzi: [
 ['p', 'Una centrale deve reggere 100 000 ore: più di undici anni. Nessuno aspetta undici anni per scegliere un tubo. L’idea è barattare il tempo con la **temperatura**: provi più caldo, si rompe prima, e poi riporti il risultato.'],
 ['h', 'Il cambio di moneta'],
 ['passi', 'Da Arrhenius a Larson-Miller', [['t_r = A·e^{Q/(R·T)}', 'a tensione fissa, il tempo a rottura segue l’esponenziale rovesciata'], ['§t{log }t_r = §t{log }A + §f{Q}{2,303·R·T}', 'passo ai logaritmi in base 10'], ['T·(20 + §t{log }t_r) = §f{Q}{2,303·R}', 'sperimentalmente log A vale circa −20: il membro di destra dipende solo dalla tensione']]],
 ['f', f('P = T·(20 + §t{log }t_r)'), [['P', 'parametro di Larson-Miller'], ['T', 'in kelvin'], ['t_r', 'tempo a rottura in ore'], ['log', 'in base 10']]],
 ['p', 'Per ogni materiale fai le prove e disegni una sola curva: tensione contro P. È la **curva maestra**. Da quella leggi qualunque combinazione di tempo e temperatura.'],
 ['fig', figLM(), 'Curve indicative, ricavate dal diagramma di Es. p. 48. I tre punti sono i tre casi dell’esercizio qui sotto.'],
 ['es', 'Il filo che regge 500 kg', 'Filo di raggio 4 mm. Scegli l’acciaio meno caro per: 1) 500 °C e 100 000 ore; 2) 600 °C e 10 000 ore; 3) 700 °C e 10 000 ore. (Es. p. 47, 3.1.12)', ['Tensione: 4905/50,27 = 97,6 MPa.', 'Caso 1: 773 · (20 + 5) = 19325. Al limite del carbonio.', 'Caso 2: 873 · (20 + 4) = 20952. Oltre i basso legati.', 'Caso 3: 973 · (20 + 4) = 23352. Solo l’austenitico.'], '1) basso legato, o carbonio rischiando; 2) alto legato; 3) inox austenitico, al limite'],
 ['p', 'Il conto al rovescio è altrettanto comune. A luglio 2025: superlega a 900 °C e 207 MPa, dal grafico P ≈ 27 800. Quindi log t = 27800/1173 − 20 = 3,70, circa 5000 ore.'],
 ['idea', 'Il tempo sta in un logaritmo. Un errore dell’1% nella lettura di P cambia la vita di quasi il doppio: leggi il grafico con cura e scrivi il valore che hai letto.'],
 ['slide', 'Il libro a p. 238 usa P = (1,8·T + 491)·(log t + 20)·10⁻³, con T in °C. Non è un’altra legge: 1,8·T + 491 è la temperatura in gradi Rankine. Quel P vale 1,8 volte il nostro, diviso 1000. Guarda sempre che cosa c’è scritto sull’asse prima di leggere.'],
 ['h', 'Che materiale scegliere'],
 ['p', 'Il creep vive di diffusione. Tutto quello che la rallenta ti aiuta.'],
 ['tab', ['caratteristica', 'perché', 'esempi'], [['fusione alta', 'a pari T gli atomi si muovono meno', 'W, Mo, Ta'], ['reticolo CFC', 'più compatto, diffusione più lenta', 'inox austenitici, nichel'], ['precipitati stabili', 'fermano le dislocazioni anche a caldo', 'superleghe di Ni e Co'], ['modulo alto', 'legami forti', 'W, Mo'], ['grano grosso o monocristallo', 'meno bordi che scorrono', 'palette di turbina']]],
 ['int', 'Le palette delle turbine più spinte sono un cristallo solo. Si solidificano pianissimo, lasciando passare un unico grano attraverso un canale a spirale.'],
 ['err', 'Usare il logaritmo naturale. La costante 20 va con il logaritmo in base 10 e il tempo in ore. Con secondi o con ln il numero non significa più niente.'],
 ['ricorda', ['P = T·(20 + log t): kelvin, ore, base 10.', 'Stessa tensione, stesso P: stessa rottura.', 'Per il caldo: CFC, fusione alta, grano grosso.']],
 ['prova', [['Un pezzo dura 10 000 ore a 600 °C. E a 650 °C?', 'P = 20952. log t = 20952/923 − 20 = 2,70, circa 500 ore. Cinquanta gradi costano un fattore 20.'], ['Perché per una turbina non basta un acciaio al carbonio?', 'È CCC fino a 723 °C e i suoi carburi si ingrossano a caldo: già a 500 °C è al limite.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
