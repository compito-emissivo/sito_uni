/* Teoria del Blocco 11 di Materiali strutturali · capitolo 11 del libro, i materiali polimerici (p. 240–279). Testo e disegni scritti per questo sito. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGMAT) return;
var T = g.TEORIA, P = g.PAGMAT, C = T.C, s = T.scritta, L = T.linea, F = T.freccia, B = T.palla, R = T.riq, f = P.F, m = P.m;
function mez(x, y, t, o) { return s(x, y, t, Object.assign({ a: 'middle' }, o)); }
function via(d, c, w, fill, op) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + c + '" stroke-width="' + (w || 2) + '"' + (fill ? ' fill-opacity="' + (op || 0.2) + '"' : '') + ' stroke-linejoin="round" stroke-linecap="round"/>'; }

/* etilene che si aggancia: carboni azzurri, doppio legame giallo, elettrone spaiato rosso */
function figAdd() {
 function c2(x, y, dop) { return (dop ? L(x, y - 4, x + 34, y - 4, C.s, 0, 3) + L(x, y + 4, x + 34, y + 4, C.s, 0, 3) : L(x, y, x + 34, y, C.p, 0, 3)) + [0, 34].map(function (k) { return L(x + k, y, x + k, y - 22, C.mu) + L(x + k, y, x + k, y + 22, C.mu) + B(x + k, y - 22, 4, C.tx) + B(x + k, y + 22, 4, C.tx) + B(x + k, y, 8, C.p); }).join(''); }
 return T.svg(334, 214, 'Un radicale apre il doppio legame dell’etilene e la catena cresce.', B(24, 50, 10, C.ok) + mez(34, 84, 'radicale') + mez(56, 55, '+') + c2(84, 50, 1) + mez(101, 94, 'etilene') + F(146, 50, 182, 50) + B(204, 50, 10, C.ok) + L(214, 50, 236, 50, C.p, 0, 3) + c2(240, 50) + B(292, 50, 4, C.d) + mez(292, 94, 'attivo', { c: C.d }) +
  B(24, 146, 10, C.ok) + L(34, 146, 58, 146, C.p, 0, 3) + c2(60, 146) + L(94, 146, 128, 146, C.p, 0, 3) + c2(128, 146) + L(162, 146, 196, 146, C.p, 0, 3) + c2(196, 146) + B(248, 146, 4, C.d) + F(256, 146, 290, 146) + mez(167, 190, 'ogni aggancio rende 17 kJ/mol:') + mez(167, 207, 'la catena continua da sola'));
}
function figRete() {
 function p(x0) { var h = '', i, j; for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) { var x = x0 + i * 34 + (j % 2) * 17, y = 40 + j * 34; if (i < 3) h += L(x, y, x + 34, y, C.p, 0, 2.5); if (j < 2) h += L(x, y, x + (j % 2 ? -17 : 17), y + 34, C.s, 0, 2.5); h += B(x, y, 6, C.p); } return h; }
 var a = '', y; for (y = 0; y < 3; y++) a += via('M16 ' + (40 + y * 34) + [0, 1, 2, 3, 4].map(function (i) { return ' l12 ' + (i % 2 ? -9 : 9) + ' l12 ' + (i % 2 ? 9 : -9); }).join(''), C.p, 2.5) + [0, 1, 2, 3, 4, 5].map(function (i) { return B(16 + i * 24, 40 + y * 34, 6, C.p); }).join('');
 return T.svg(334, 168, 'Due punti di attacco formano catene, tre formano una rete.', mez(76, 18, 'due attacchi', { c: C.p, b: 1 }) + a + mez(76, 140, 'catene separate') + mez(76, 158, 'si può fondere') + mez(252, 18, 'tre attacchi', { c: C.s, b: 1 }) + p(190) + mez(252, 140, 'rete') + mez(252, 158, 'non si fonde'));
}
function figCop() {
 var Q = [['casuale', 'ABBAABABBBAA'], ['alternato', 'ABABABABABAB'], ['a blocchi', 'AAAABBBBAAAA']], h = '';
 Q.forEach(function (q, j) { var y = 22 + j * 30; h += s(6, y + 5, q[0]) + L(96, y, 316, y, C.mu); q[1].split('').forEach(function (z, i) { h += B(96 + i * 20, y, 8, z === 'A' ? C.p : C.s); }); });
 var y = 122; h += s(6, y + 5, 'a innesto') + L(96, y, 316, y, C.mu); for (var i = 0; i < 12; i++) h += B(96 + i * 20, y, 8, C.p); [2, 7].forEach(function (i) { h += L(96 + i * 20, y, 96 + i * 20, y + 56, C.mu); for (var k = 1; k < 4; k++) h += B(96 + i * 20, y + k * 18, 8, C.s); });
 return T.svg(334, 192, 'Quattro modi di mettere insieme due monomeri: casuale, alternato, a blocchi, a innesto.', h);
}
function figTat() {
 var Q = [['isotattico', '111111'], ['sindiotattico', '101010'], ['atattico', '110100']], h = '';
 Q.forEach(function (q, j) { var y = 40 + j * 66; h += s(6, y + 5, q[0]) + L(112, y, 322, y, C.p, 0, 3); q[1].split('').forEach(function (z, i) { var x = 126 + i * 36; h += L(x, y, x, y + (z === '1' ? -20 : 20), C.mu) + B(x, y + (z === '1' ? -20 : 20), 7, C.d) + B(x, y, 5, C.p); }); });
 return T.svg(334, 204, 'Gruppi laterali tutti da un lato, alternati oppure a caso.', h);
}
function figPM() { var q = P.tr([[0, 0], [3000, 5], [7000, 42], [9500, 46], [14000, 26], [19000, 8], [25000, 0]]); return T.grafico({ w: 334, h: 240, sx: 36, alt: 'Distribuzione dei pesi molecolari con la media numerale a sinistra di quella ponderale.', x: [0, 26000, 'peso molecolare (g/mol)'], y: [0, 60, 'catene'], tx: [[5000, '5000'], [20000, '20 000']], ty: [], curve: [{ f: q, c: C.p, da: 0, a: 25000 }], seg: [[9800, 0, 9800, 51, C.ok, 1], [12800, 0, 12800, 43, C.s, 1]], testi: [[9400, 53, 'Mn', { a: 'end', c: C.ok, b: 1 }], [13100, 44, 'Mw', { c: C.s, b: 1 }], [16500, 30, 'le catene lunghe'], [16500, 25, 'tirano la media'], [16500, 20, 'ponderale']] }); }
function figTre() {
 function k(ox, t, c, a, b2, pal) { var h = '', y; for (y = 0; y < 5; y++) h += via('M' + (ox - 44) + ' ' + (38 + y * 18) + ' q11 -14 22 0 t22 0 t22 0 t22 0', C.p, 2.2); return h + pal.map(function (q) { return L(ox + q[0], 38 + q[1] * 18, ox + q[0], 56 + q[1] * 18, C.d, 0, 3) + B(ox + q[0], 38 + q[1] * 18, 3.5, C.d) + B(ox + q[0], 56 + q[1] * 18, 3.5, C.d); }).join('') + mez(ox, 16, t, { c: c, b: 1 }) + mez(ox, 144, a) + mez(ox, 162, b2); }
 var X = []; [-44, -22, 0, 22, 44].forEach(function (x) { [0, 1, 2, 3].forEach(function (y) { X.push([x, y]); }); });
 return T.svg(334, 172, 'Catene libere, catene con pochi ponti, rete fitta.', k(52, 'termoplastico', C.p, 'nessun ponte', 'si rimodella', []) + k(158, 'gomma', C.ok, 'pochi ponti', 'torna indietro', [[-22, 0], [22, 2], [0, 3]]) + k(268, 'termoindurente', C.d, 'tanti ponti', 'rigido', X));
}
function figTg() { return T.grafico({ w: 334, h: 260, sx: 40, alt: 'Modulo elastico in funzione della temperatura per polimero amorfo, semicristallino e reticolato fitto.', x: [0, 200, 'temperatura (°C)'], y: [-1, 4.2, 'E (MPa)'], tx: [[80, 'Tg'], [165, 'fusione']], ty: [[0, '1'], [3, '1000']], curve: [{ f: P.tr([[0, 3.4], [70, 3.32], [80, 2.6], [92, 0.7], [120, 0.3], [150, -0.6]]), c: C.p, da: 0, a: 150 }, { f: P.tr([[0, 3.45], [70, 3.38], [92, 3.05], [150, 2.75], [160, 2.2], [167, -0.4]]), c: C.s, da: 0, a: 167 }, { f: P.tr([[0, 3.62], [100, 3.58], [130, 3.45], [195, 3.3]]), c: C.d, da: 0, a: 195 }], seg: [[80, -1, 80, 2.5, C.mu, 1]], testi: [[100, 3.8, 'rete fitta', { c: C.d, b: 1 }], [99, 2.45, 'semi-', { c: C.s, b: 1 }], [99, 2.05, 'cristallino', { c: C.s, b: 1 }], [70, 1.2, 'amorfo', { a: 'end', c: C.p, b: 1 }], [70, 0.75, 'crolla qui', { a: 'end' }]] }); }
function figLam() {
 function lam(x, y) { var d = 'M' + x + ' ' + (y + 40), i; for (i = 0; i < 6; i++) d += ' v-40 q5 -9 10 0 v40' + (i < 5 ? ' q5 9 10 0' : ''); return via(d, C.p, 2.2); }
 var a = lam(24, 40) + lam(24, 128) + via('M44 88 q-14 14 4 26 t-4 14', C.s, 2.4) + via('M104 88 q16 12 0 22 t0 18', C.s, 2.4) + via('M64 80 q10 26 24 14 t6 26', C.mu, 1.6) + mez(80, 200, 'lamelle e catene') + mez(80, 218, 'che le legano', { c: C.s });
 var h = '', i, j; for (i = 0; i < 16; i++) { var A = i * Math.PI / 8; h += L(252, 106, 252 + 60 * Math.cos(A), 106 + 60 * Math.sin(A), C.p, 0, 2.6); [28, 44].forEach(function (r) { h += L(252 + r * Math.cos(A), 106 + r * Math.sin(A), 252 + (r + 13) * Math.cos(A + 0.24), 106 + (r + 13) * Math.sin(A + 0.24), C.p, 0, 1.6); }); }
 return T.svg(334, 226, 'Lamelle di catene ripiegate collegate da molecole legaccio, e una sferulite a raggiera.', mez(80, 18, 'la lamella', { c: C.p, b: 1 }) + a + mez(252, 18, 'la sferulite', { c: C.p, b: 1 }) + h + B(252, 106, 5, C.s) + '<circle cx="252" cy="106" r="63" fill="none" stroke="' + C.mu + '" stroke-width="1.5"/>' + mez(252, 200, 'lamelle a raggiera') + mez(252, 218, 'da un solo germe'));
}
function figTTT() { return T.grafico({ w: 334, h: 262, sx: 42, alt: 'Curva di inizio e fine cristallizzazione del PET con tre raffreddamenti.', x: [0, 5, 'tempo (s)'], y: [40, 290, '°C'], tx: [[1, '10'], [2, '100'], [3, '1000'], [4, '10⁴']], ty: [[75, 'Tg'], [255, 'Tm']], curve: [{ f: P.tr([[0, 262], [0.5, 250], [0.85, 200], [1.05, 60]]), c: C.p, da: 0, a: 1.05 }, { f: P.tr([[0, 270], [1.5, 235], [2.4, 170], [3.1, 60]]), c: C.ok, da: 0, a: 3.1 }], seg: [[0, 255, 5, 255, C.mu, 1], [0, 75, 5, 75, C.mu, 1]].concat((function () { var A = [[4.3, 240], [2.6, 220], [1.75, 185], [1.75, 160], [2.4, 125], [3.9, 95]], D = [[4.9, 236], [3.5, 215], [2.7, 185], [2.7, 160], [3.3, 125], [4.7, 95]], Z = []; [A, D].forEach(function (q, k) { for (var i = 0; i < 5; i++) Z.push(q[i].concat(q[i + 1], k ? C.s : C.d)); }); return Z; })()), testi: [[1.12, 112, 'rapido:', { c: C.p, b: 1 }], [1.12, 93, 'vetro', { c: C.p }], [3.2, 50, 'lento: cristalli', { c: C.ok }], [3.15, 172, 'zona cristalli'], [3.15, 272, 'liquido']] }); }
function figGom() {
 var a = via('M22 44 C70 4 20 96 62 66 S96 18 80 66 S26 92 58 100 S126 56 92 40 S118 104 132 98', C.p, 2.6) + via('M26 98 C48 58 76 108 98 84 S128 40 134 52', C.ok, 2.6) + B(62, 66, 5, C.d) + B(98, 84, 5, C.d);
 var b = via('M186 48 q20 -8 40 0 t40 0 t40 0', C.p, 2.6) + via('M186 86 q20 8 40 0 t40 0 t40 0', C.ok, 2.6) + L(226, 50, 226, 86, C.d, 0, 3) + L(276, 48, 276, 86, C.d, 0, 3) + F(186, 67, 164, 67, C.s) + F(308, 67, 330, 67, C.s);
 return T.svg(334, 164, 'Catene raggomitolate a riposo e allineate sotto trazione.', mez(78, 18, 'a riposo', { b: 1 }) + a + mez(78, 134, 'tanti modi possibili') + mez(78, 152, 'entropia alta', { c: C.ok }) + mez(246, 18, 'tirata', { b: 1 }) + b + mez(246, 134, 'quasi un modo solo') + mez(246, 152, 'entropia bassa', { c: C.d }));
}
function figSig() { return T.grafico({ w: 334, h: 252, sx: 42, alt: 'Tensione di una gomma ideale in funzione dell’allungamento.', x: [0, 4, 'λ = L/L₀'], y: [-2.6, 2.4, 'σ (MPa)'], tx: [[1, '1'], [2, '2'], [3, '3']], ty: [[0.875, '0,875'], [-1.75, '−1,75']], curve: [{ f: function (x) { return 0.5 * (x - 1 / x / x); }, c: C.p, da: 0.44, a: 3.9 }, { f: function (x) { return 1.5 * (x - 1); }, c: C.s, da: 0.4, a: 1.9, tr: 1 }], seg: [[2, 0, 2, 0.875, C.mu, 1], [0, 0.875, 2, 0.875, C.mu, 1], [0, -1.75, 0.5, -1.75, C.mu, 1], [0, 0, 4, 0, C.mu]], punti: [[1, 0, C.tx], [2, 0.875, C.p], [0.5, -1.75, C.p]], testi: [[1.0, 2.05, 'retta iniziale', { c: C.s }], [1.0, 1.72, 'pendenza 3G', { c: C.s }], [0.9, -1.4, 'compressione: si irrigidisce'], [2.2, 0.45, 'trazione']] }); }
function figRes() { return T.grafico({ w: 334, h: 262, sx: 34, alt: 'Tre cure di una resina: fredda, a gradini e troppo calda.', x: [0, 10, 'tempo'], y: [0, 10, 'T'], tx: [], ty: [], curve: [{ f: P.tr([[1.2, 8], [2.2, 5.2], [3.6, 3.4], [5.4, 2.4]]), c: C.s, da: 1.2, a: 5.4 }, { f: P.tr([[4.6, 7.6], [5.6, 5.2], [7, 3.6], [9.2, 2.5]]), c: C.ok, da: 4.6, a: 9.2 }, { f: P.tr([[0, 3], [0.6, 5], [1.6, 7.6], [2.8, 9.3]]), c: C.d, da: 0, a: 2.8 }], seg: [[0, 3, 9.6, 3, C.p], [0, 3, 1.6, 4.6, C.mu], [1.6, 4.6, 9.6, 4.6, C.mu], [1.6, 9, 9.6, 8.2, C.d, 1]], testi: [[3, 9.4, 'si decompone', { c: C.d, b: 1 }], [2.3, 6.4, 'gelazione', { c: C.s, b: 1 }], [5.6, 6.4, 'vetrificazione', { c: C.ok, b: 1 }], [0.3, 1.9, 'cura fredda: lenta, senza tensioni', { c: C.p }], [6.4, 4.85, 'a gradini']] }); }
function figTraz() { return T.grafico({ w: 334, h: 250, sx: 36, alt: 'Curve di trazione di un vetro polimerico, di un semicristallino e di una gomma.', x: [0, 8, 'ε (ΔL/L₀)'], y: [0, 70, 'MPa'], tx: [[1, '100%'], [4, '400%'], [7, '700%']], ty: [[30, '30'], [60, '60']], curve: [{ f: P.tr([[0, 0], [0.12, 40], [0.18, 62]]), c: C.d, da: 0, a: 0.18 }, { f: P.tr([[0, 0], [0.25, 28], [0.5, 34], [0.9, 30.5], [2.2, 29], [3.4, 31], [4.3, 36]]), c: C.p, da: 0, a: 4.3 }, { f: P.tr([[0, 0], [3, 2], [5, 6], [6.3, 13], [7.6, 28]]), c: C.ok, da: 0, a: 7.6 }], punti: [[0.18, 62, C.d], [4.3, 36, C.p], [7.6, 28, C.ok]], testi: [[0.45, 62, 'vetroso: rigido e fragile', { c: C.d }], [1.6, 40, 'semicristallino', { c: C.p }], [3.6, 12, 'gomma', { c: C.ok }]] }); }
function figCollo() {
 function k(ox, w1, da, a, t) { var y0 = 24, y1 = 128; return via('M' + (ox - 16) + ' ' + y0 + ' H' + (ox + 16) + ' V' + da + ' Q' + (ox + w1) + ' ' + (da + 6) + ' ' + (ox + w1) + ' ' + (da + 12) + ' V' + (a - 12) + ' Q' + (ox + w1) + ' ' + (a - 6) + ' ' + (ox + 16) + ' ' + a + ' V' + y1 + ' H' + (ox - 16) + ' V' + a + ' Q' + (ox - w1) + ' ' + (a - 6) + ' ' + (ox - w1) + ' ' + (a - 12) + ' V' + (da + 12) + ' Q' + (ox - w1) + ' ' + (da + 6) + ' ' + (ox - 16) + ' ' + da + ' Z', C.p, 2, C.p) + (a - da > 20 ? [-3, 0, 3].map(function (d) { return L(ox + d, da + 14, ox + d, a - 14, C.s, 0, 1.4); }).join('') : '') + t.map(function (q, i) { return mez(ox, 150 + 18 * i, q); }).join(''); }
 return T.svg(334, 176, 'Il collo nasce e si allunga su tutto il provino.', R(24, 24, 32, 104, { c: C.p, f: C.p, op: 0.2 }) + mez(40, 150, 'intero') + k(124, 7, 58, 96, ['nasce', 'il collo']) + k(208, 7, 40, 112, ['si allunga', '']) + k(292, 7, 24, 128, ['tutto', 'orientato']));
}
function molla(x, y, h, c) { var d = 'M' + x + ' ' + y + ' v6', i, q = (h - 12) / 6; for (i = 0; i < 6; i++) d += ' l' + (i % 2 ? -16 : i ? 16 : 8) + ' ' + q; d += ' l8 0 v6'; return via(d, c, 2.4); }
function smorz(x, y, h, c) { return L(x, y, x, y + h * 0.5, c, 0, 2.4) + L(x - 10, y + h * 0.5, x + 10, y + h * 0.5, c, 0, 2.4) + via('M' + (x - 14) + ' ' + (y + h * 0.28) + ' V' + (y + h * 0.78) + ' H' + (x + 14) + ' V' + (y + h * 0.28), c, 2.4) + L(x, y + h * 0.78, x, y + h, c, 0, 2.4); }
function figMod() { return T.svg(334, 212, 'Kelvin: molla e smorzatore in parallelo. Maxwell: in serie.', mez(84, 18, 'Kelvin: in parallelo', { c: C.p, b: 1 }) + F(84, 48, 84, 28, C.tx) + L(50, 48, 118, 48, C.tx) + molla(50, 48, 90, C.p) + smorz(118, 48, 90, C.s) + L(50, 138, 118, 138, C.tx) + F(84, 138, 84, 158, C.tx) + mez(84, 182, 'stessa deformazione') + mez(84, 200, 'per il creep', { c: C.p }) + mez(250, 18, 'Maxwell: in serie', { c: C.s, b: 1 }) + F(250, 40, 250, 26, C.tx) + molla(250, 40, 54, C.p) + smorz(250, 94, 54, C.s) + F(250, 148, 250, 162, C.tx) + mez(250, 182, 'stessa tensione') + mez(250, 200, 'per il rilassamento', { c: C.s })); }
function figDue() {
 function k(t, y, fn, nm, tt, c) { return T.svg(160, 176, t, F(24, 140, 24, 20, C.tx) + F(24, 140, 154, 140, C.tx) + s(30, 20, nm) + mez(140, 158, 't') + via('M24 ' + fn(0).toFixed(1) + [].concat(Array.from({ length: 40 }, function (_, i) { var u = (i + 1) / 40; return ' L' + (24 + 116 * u).toFixed(1) + ' ' + fn(u).toFixed(1); })).join(''), c, 2.6) + L(24, y[0], 144, y[0], C.mu, 1) + L(53, y[1], 53, 140, C.mu, 1) + B(53, y[1], 4, c) + s(60, y[1] + y[2], tt, { b: 1 })+ mez(56, 158, y[3])); }
 return [k('Creep di Kelvin', [44, 79.4, 16, 'τ'], function (u) { return 140 - 96 * (1 - Math.exp(-u * 4)); }, 'ε', '63%', C.p), k('Rilassamento di Maxwell', [44, 104.7, -8, 'λ'], function (u) { return 140 - 96 * Math.exp(-u * 4); }, 'σ', 'resta il 37%', C.s)];
}

g.SITO.teoria('materiali', 'b11', {
'm11': { filo: 'Un piatto di spaghetti spiega quasi tutto il capitolo. Se gli spaghetti sono liberi hai la plastica, se li leghi in pochi punti hai la gomma, se li incolli ovunque hai la resina. All’esame contano la molla entropica, i pesi molecolari e il rilassamento.' },

'm11-1': { domanda: 'Che cosa c’è dentro un sacchetto di plastica?', pezzi: [
 ['p', 'Molecole lunghissime, aggrovigliate come spaghetti. Ognuna è fatta ripetendo lo stesso piccolo gruppo di atomi, il **monomero**. Molti pezzi uguali: polimero. Una catena pesa fra 10 000 e 1 000 000 g/mol, contro i 18 dell’acqua.'],
 ['h', 'Due legami molto diversi'],
 ['ul', ['**Lungo la catena** ci sono legami covalenti: fortissimi.', '**Fra catena e catena** di solito ci sono solo legami deboli, Van der Waals o ponti idrogeno.']],
 ['p', 'Quando scaldi o tiri una plastica cedono i secondi. È per questo che è tenera e leggera (densità intorno a 1–1,5 g/cm³) pur essendo fatta di legami fortissimi.'],
 ['idea', 'La resistenza di una plastica non è quella dei suoi legami. È quella degli intrecci. Se allinei le catene, come nelle fibre, usi finalmente i legami forti.'],
 ['h', 'Addizione: aprire e agganciare'],
 ['p', 'L’etilene, C₂H₄, ha un doppio legame fra i due carboni. Se lo apri, ogni carbonio ha un gancio libero. Serve qualcuno che inizi: un **radicale**, cioè un pezzo di molecola con un elettrone spaiato. Si attacca a un etilene, il doppio legame si apre e il gancio libero passa in fondo alla catena.'],
 ['fig', figAdd(), 'In giallo il doppio legame, in verde il radicale, in rosso l’estremità attiva.'],
 ['passi', 'Perché continua da sola', [[f('−721 kJ/mol'), 'costa aprire un doppio legame C=C'], [f('+2·369 = 738 kJ/mol'), 'rendono i due legami singoli che lo sostituiscono'], [f('738 − 721 = 17 kJ/mol'), 'avanzano a ogni aggancio']]],
 ['p', 'La catena finisce quando due estremità attive si incontrano, oppure quando un radicale la tappa.'],
 ['h', 'Cambiare un atomo, cambiare materiale'],
 ['tab', ['Al posto di un H', 'Ottieni', 'Nome'], [['niente', 'polietilene', 'PE'], ['cloro', 'polivinilcloruro', 'PVC'], ['gruppo CH₃', 'polipropilene', 'PP'], ['anello benzenico', 'polistirene', 'PS'], ['fluoro al posto di tutti gli H', 'politetrafluoroetilene', 'PTFE, il Teflon']]],
 ['h', 'Due ganci o tre'],
 ['fig', figRete(), 'Il numero di ganci si chiama funzionalità.'],
 ['p', 'Con due ganci puoi fare solo un filo. Con tre nasce una rete, di solito più rigida e resistente: è il caso delle resine fenoliche.'],
 ['err', 'Dire che scaldando la plastica si rompono i legami covalenti. Si allentano quelli fra le catene. I covalenti cedono solo quando la plastica brucia o si degrada.'],
 ['ricorda', ['Covalente lungo la catena, debole fra le catene.', 'Addizione: si apre un C=C, non esce niente.', '17 kJ/mol a monomero: la reazione va da sola.', 'Due ganci catena, tre ganci rete.']],
 ['prova', [['A che cosa serve il radicale?', 'A iniziare: apre il primo doppio legame e lascia un’estremità attiva.'], ['Quanta energia libera una catena di 1000 monomeri?', 'Circa 1000 · 17 = 17000 kJ per mole di catene.']]]
] },

'm11-2': { domanda: 'Perché due plastiche con gli stessi atomi sono così diverse?', pezzi: [
 ['p', 'Sacchetto e tubo rigido possono essere entrambi polietilene. Stessi atomi, stessi legami. Cambia la **forma** della catena. In questa unità impari le parole per descriverla.'],
 ['h', 'L’altro modo di costruirle: condensazione'],
 ['p', 'Due molecole diverse, ognuna con due gruppi reattivi, si stringono la mano. A ogni stretta esce una piccola molecola. Nel PET delle bottiglie si alternano due monomeri ed esce alcol metilico. Se non lo porti via, la reazione rallenta: è un equilibrio che torna indietro.'],
 ['tab', ['', 'Addizione', 'Condensazione'], [['che cosa reagisce', 'un doppio legame', 'due gruppi funzionali'], ['scarto', 'nessuno', 'una piccola molecola'], ['esempi', 'PE, PVC, PP, PS', 'PET, nylon']]],
 ['h', 'Copolimeri'],
 ['p', 'Puoi mescolare due monomeri nella stessa catena. L’ABS dei mattoncini unisce acrilonitrile, butadiene e stirene: resistenza al calore, agli urti e rigidezza.'],
 ['fig', figCop(), 'Azzurro e giallo sono due monomeri diversi.'],
 ['h', 'I rami'],
 ['p', 'Un ramo laterale tiene lontane le catene vicine. Meno contatto, meno ordine. È la differenza fra **LDPE** (bassa densità, tanti rami, sacchetti) e **HDPE** (alta densità, pochi rami, flaconi e tubi).'],
 ['h', 'Conformazione e configurazione'],
 ['ul', ['**Conformazione**: la forma che la catena prende **ruotando** intorno ai legami. Cambia di continuo, gratis.', '**Configurazione**: come sono attaccati i pezzi. Per cambiarla devi **rompere** legami.']],
 ['idea', 'Il tuo braccio può piegarsi in mille modi: conformazioni. Ma se fosse montato al contrario servirebbe un chirurgo: configurazione.'],
 ['h', 'Da che parte stanno i gruppi laterali'],
 ['fig', figTat(), 'In rosso il gruppo laterale, per esempio CH₃ nel polipropilene.'],
 ['p', 'Le catene **isotattiche** e **sindiotattiche** sono regolari: si impacchettano e cristallizzano. Le **atattiche** no: meno dense, meno rigide, meno resistenti a caldo e agli agenti chimici. Il polipropilene utile è isotattico.'],
 ['int', 'Altri due esempi di configurazione. Testa-coda o testa-testa: in che verso si attaccano i monomeri. Cis e trans: da che parte prosegue la catena rispetto a un doppio legame. Il poliisoprene cis è la gomma naturale, elastica; il trans è rigido.'],
 ['err', 'Scambiare le due parole. Tirando una gomma cambi le conformazioni, non le configurazioni: per questo torna indietro.'],
 ['ricorda', ['Condensazione: esce una piccola molecola.', 'Quattro copolimeri: casuale, alternato, a blocchi, a innesto.', 'Rami e disordine: meno densità, meno rigidezza.', 'Conformazione si ruota, configurazione si rompe.']],
 ['prova', [['Perché il polipropilene atattico è appiccicoso e molle?', 'I gruppi a caso impediscono alle catene di ordinarsi: resta amorfo.'], ['Perché nel PET bisogna togliere l’alcol che si forma?', 'La reazione è un equilibrio: togliendo il prodotto va avanti.']]]
] },

'm11-3': { domanda: 'Come si pesa un mucchio di catene tutte diverse?', pezzi: [
 ['p', 'In un pezzo di plastica le catene non sono lunghe uguali. Serve una media, e qui sta la trappola: ce ne sono **due**, e danno numeri diversi. È un esercizio breve e molto probabile.'],
 ['h', 'Quanti anelli'],
 ['f', f('n = §f{M_{catena}}{M_{monomero}}'), [['n', 'grado di polimerizzazione: quanti monomeri per catena']]],
 ['p', 'L’etilene pesa 28 g/mol. Una catena da 140 000 g/mol ha 140000/28 = 5000 monomeri.'],
 ['h', 'La media numerale'],
 ['f', f('M_n = §f{Σ n_i·M_i}{Σ n_i}'), [['n_i', 'quante catene nella classe i'], ['M_i', 'peso al centro della classe']]],
 ['p', 'Ogni catena vale uno. È la media dei voti senza crediti.'],
 ['h', 'La media ponderale'],
 ['f', f('M_w = §f{Σ W_i·M_i}{Σ W_i} = §f{Σ n_i·M_i^2}{Σ n_i·M_i}'), [['W_i', 'peso totale delle catene della classe, n_i·M_i']]],
 ['p', 'Qui ogni catena conta quanto pesa. È la media dei voti **pesata sui crediti**: gli esami grossi spostano di più.'],
 ['fig', figPM(), 'Le poche catene lunghissime contano molto nella ponderale.'],
 ['idea', 'M_w è sempre maggiore di M_n. Sono uguali solo se le catene sono tutte identiche. Il loro rapporto dice quanto è larga la distribuzione.'],
 ['p', 'Si usa di più M_w, perché resistenza e viscosità sono decise dalle catene lunghe: sono quelle che si intrecciano.'],
 ['es', 'Il polietilene del libro', '4000 catene fra 0 e 5000 g/mol, 8000 fra 5000 e 10 000, 7000 fra 10 000 e 15 000, 2000 fra 15 000 e 20 000. (Es. p. 54, 4.1.3)', ['Centri delle classi: 2500, 7500, 12 500, 17 500.', 'Pesi in milioni: 4 · 2,5 = 10; 8 · 7,5 = 60; 7 · 12,5 = 87,5; 2 · 17,5 = 35. Totale 192,5.', 'Catene: 4 + 8 + 7 + 2 = 21, cioè 21 000.', 'M_n: 192500/21 = 9167 g/mol.', 'Per M_w: 10 · 2,5 + 60 · 7,5 + 87,5 · 12,5 + 35 · 17,5 = 2181,25. Diviso 192,5 dà 11,331, cioè 11 331 g/mol.'], 'M_n = 9167 g/mol, M_w = 11 331 g/mol'],
 ['slide', 'Nelle slide del 18 maggio 2023 il totale delle catene è scritto 19 000 e M_n diventa 10 131. Ma 4000 + 8000 + 7000 + 2000 = 21000. Il libro dà 9160, che va bene a meno degli arrotondamenti. M_w invece è giusto.'],
 ['err', 'Usare gli estremi delle classi invece dei centri, o fare la media dei quattro centri senza pesarla: verrebbe 10 000.'],
 ['ricorda', ['M_n: ogni catena vale uno.', 'M_w: ogni catena vale quanto pesa.', 'M_w ≥ M_n, sempre.', 'Tabella con quattro colonne: n, M, n·M, n·M².']],
 ['prova', [['Metà catene da 1000 e metà da 3000: M_n e M_w?', 'M_n: 4000/2 = 2000. M_w: (1 + 9)/(1 + 3) = 2,5, cioè 2500.'], ['Se spezzi alcune catene lunghe, quale media cala di più?', 'La ponderale, perché dipende dal quadrato di M.']]]
] },

'm11-4': { domanda: 'Perché alcune plastiche si sciolgono e altre no?', pezzi: [
 ['p', 'Torna agli spaghetti. La domanda giusta è: sono **legati fra loro**? Dai ponti fra le catene dipende tutto: se fonde, se si ricicla, se torna indietro.'],
 ['fig', figTre(), 'In azzurro le catene, in rosso i ponti covalenti.'],
 ['tab', ['Famiglia', 'A caldo', 'Esempi'], [['termoplastici', 'scorrono, si rimodellano', 'PE, PET, PVC, nylon, policarbonato'], ['elastomeri', 'restano elastici, poi si degradano', 'gomma naturale, neoprene, siliconi'], ['termoindurenti', 'non fondono, si decompongono', 'epossidiche, fenoliche']]],
 ['p', 'I termoplastici si dividono ancora in due: **amorfi**, disordinati e trasparenti (policarbonato, plexiglas), e **semicristallini**, con zone ordinate, di solito opachi (polietilene, nylon).'],
 ['h', 'La temperatura di transizione vetrosa'],
 ['p', 'Metti un tubo di gomma nell’azoto liquido: si rompe come vetro. Sotto una certa temperatura, **T_g**, i tratti di catena non hanno abbastanza energia per muoversi. Il materiale è bloccato: rigido e fragile. Sopra, le catene si agitano e il materiale diventa morbido.'],
 ['fig', figTg(), 'Andamenti indicativi. La scala verticale è logaritmica: ogni 3 tacche il modulo cambia di mille volte.'],
 ['ul', ['**Amorfo**: superata T_g il modulo crolla di circa mille volte. Si usa solo sotto.', '**Semicristallino**: cala di circa metà, perché i cristalli reggono. Si usa anche sopra, fino quasi alla fusione.', '**Rete fitta**: cala poco. Non scorre mai.', '**Gomma**: T_g è molto sotto zero. Quando la usi è già sopra.']],
 ['idea', 'T_g non è una fusione. Non si rompe un ordine e non serve calore latente. È un ingorgo che si scioglie: prima le auto sono ferme, poi iniziano a muoversi.'],
 ['h', 'Da che cosa dipende'],
 ['f', f('T_g = T_{g∞} − §f{A}{M_w}'), [['T_{g∞}', 'valore per catene lunghissime'], ['A', 'costante del polimero']]],
 ['p', 'Catene corte: più estremità libere, più movimento, T_g più bassa. Per un poliestere il libro dà 380,6 K e A = 71 870. Con M_w = 1000: 380,6 − 71,87 = 308,73 K, cioè 36 °C. Con M_w = 100 000 siamo già a 379,9 K: oltre un certo punto allungare non serve.'],
 ['int', 'T_g dipende anche da quanto in fretta raffreddi. In fretta, le catene si bloccano prima di sistemarsi e resta più spazio vuoto. Per questo le tabelle danno intervalli.'],
 ['err', 'Usare un amorfo vicino alla sua T_g. Un bicchiere di polistirene (circa 100 °C) con l’acqua bollente si affloscia.'],
 ['ricorda', ['Nessun ponte: fonde. Pochi: torna indietro. Tanti: rigido.', 'Sotto T_g vetro, sopra T_g gomma.', 'Amorfo: crolla. Semicristallino: si dimezza.', 'Gomma: T_g molto sotto la temperatura d’uso.']],
 ['prova', [['Perché un pneumatico non si può fondere?', 'I ponti di zolfo sono covalenti: tengono insieme le catene fino alla degradazione.'], ['Il nylon si usa sopra la sua T_g. Come mai regge?', 'È semicristallino: le zone ordinate fanno da scheletro.']]]
] },

'm11-5': { domanda: 'Come fa uno spaghetto a diventare cristallo?', pezzi: [
 ['p', 'Un atomo si mette a posto facilmente. Una catena di migliaia di pezzi no: deve trascinarsi dietro tutto il resto. Eppure molte plastiche sono in parte cristalline. Il trucco è **piegarsi**.'],
 ['h', 'Dalla lamella alla sferulite'],
 ['fig', figLam(), 'A sinistra due lamelle. In giallo le molecole legaccio, che entrano in entrambe.'],
 ['ul', ['La **lamella**: tratti di catena ripiegati avanti e indietro, spessi circa 10 nm.', 'Le **molecole legaccio**: catene che stanno in due lamelle e le cuciono insieme.', 'La **sferulite**: tante lamelle che crescono a raggiera da un germe. Fra i raggi resta materiale amorfo.']],
 ['p', 'Le sferuliti crescono finché si toccano. I bordi sono il punto debole: grandi sferuliti, bordi netti, pezzo più fragile. Ti ricorda i grani dei metalli, ed è giusto.'],
 ['idea', 'Un polimero non arriva mai al 100% di cristallo. È un muro di mattoni (lamelle) con malta gommosa (amorfo): i mattoni danno rigidezza, la malta tenacità.'],
 ['h', 'Quanto cristallo vuoi? Lo decide il raffreddamento'],
 ['fig', figTTT(), 'Schema per il PET. Rosso: inizio dei cristalli. Giallo: fine, cioè il massimo raggiungibile.'],
 ['p', 'È la stessa idea delle curve di Bain dell’acciaio. Se passi a sinistra del naso ottieni un **vetro**, amorfo e trasparente. Se passi in mezzo, cristalli. Per il PET bastano circa dieci secondi. Per il polietilene servirebbero 1000 °C al secondo: in pratica cristallizza sempre.'],
 ['p', 'Le bottiglie sono un compromesso: 15–20% di cristallo. Abbastanza da trattenere il gas, abbastanza poco da restare trasparenti.'],
 ['h', 'Misurarlo con una bilancia'],
 ['p', 'Il cristallo è più denso dell’amorfo. Se conosci le due densità, quella del pezzo dice quanto cristallo c’è:'],
 ['f', f('d = x·d_{crist} + (1 − x)·d_{am}'), [['x', 'frazione cristallina']]],
 ['es', 'Un polietilene', 'Densità 0,955 g/cm³. Cristallo puro 1,00, amorfo 0,85. Quanto vale x?', ['Ricavo x: (d − 0,85) diviso (1,00 − 0,85).', '0,105/0,15 = 0,70.'], 'x = 70%'],
 ['slide', 'Il libro (p. 256) definisce x come rapporto fra masse. Ma questa regola lineare per la densità è esatta con le frazioni in **volume**. Quella in massa si ottiene moltiplicando per 1,00/0,955: 0,70 · 1,047 = 0,733. La differenza è piccola; all’esame usa la formula del libro e dillo.'],
 ['p', 'Aiutano la cristallizzazione: catena regolare e senza rami, raffreddamento lento, catene non troppo lunghe.'],
 ['err', 'Pensare che opaco voglia dire sporco o colorato. La luce rimbalza sui confini fra cristallo e amorfo, che hanno densità diverse.'],
 ['ricorda', ['Lamella, legaccio, sferulite: dal piccolo al grande.', 'Veloce: vetro. Lento: cristalli.', 'Più cristallo: più rigido, denso, opaco.', 'x si ricava dalla densità.']],
 ['prova', [['Perché una bottiglia di PET scaldata diventa bianca?', 'Sopra T_g le catene si muovono e cristallizzano: i cristalli diffondono la luce.'], ['Densità 0,925 con gli stessi dati: x?', '(0,925 − 0,85)/(1 − 0,85) = 0,5.']]]
] },

'm11-6': { domanda: 'Perché un elastico tira di più quando è caldo?', pezzi: [
 ['p', 'Appendi un peso a un elastico e scaldalo con il phon. Il peso **sale**. Con una molla di acciaio scenderebbe. È il segno che dentro succede qualcosa di completamente diverso. Questa domanda è uscita al terzo appello del 2022.'],
 ['h', 'Chi tira indietro è il disordine'],
 ['fig', figGom(), 'In rosso i ponti di zolfo.'],
 ['p', 'A riposo le catene sono raggomitolate. Ci sono tantissimi modi di stare raggomitolati e quasi uno solo di stare dritti. L’agitazione termica le riporta sempre verso il groviglio, cioè verso l’**entropia** più alta. Tu senti questa tendenza come una forza.'],
 ['f', f('F = §f{dH}{dL} − T·§f{dS}{dL}'), [['dH/dL', 'energia dei legami: per la gomma ideale vale zero'], ['dS/dL', 'negativa: tirando metti ordine'], ['T', 'temperatura in kelvin']]],
 ['p', 'Resta il secondo termine, positivo e proporzionale a T. Per questo si chiama **molla entropica**. In un metallo succede l’opposto: conta solo il primo termine, perché stiri i legami.'],
 ['idea', 'La gomma somiglia a un gas. In un gas la pressione viene dal disordine delle molecole e cresce con T. Nella gomma la forza viene dal disordine delle catene e cresce con T.'],
 ['h', 'La curva σ(λ), passo per passo'],
 ['passi', 'Dall’energia alla tensione', [[f('W = §f{V·G}{2}·(λ_x^2 + λ_y^2 + λ_z^2 − 3)'), 'energia di deformazione; G è il modulo a taglio, V il volume'], [f('λ_x·λ_y·λ_z = 1'), 'il volume non cambia (ν = 0,5)'], [f('λ_z = λ   λ_x = λ_y = §f{1}{√{λ}}'), 'tiro lungo z, i fianchi si stringono'], [f('W = §f{V·G}{2}·(λ^2 + §f{2}{λ} − 3)'), 'sostituisco'], [f('F = §f{dW}{dλ}·§f{1}{L_0} = §f{V·G}{L_0}·(λ − §f{1}{λ^2})'), 'derivo; λ = L/L₀'], [f('σ = G·(λ − §f{1}{λ^2})'), 'divido per la sezione iniziale']]],
 ['fig', figSig(), 'Gomma ideale con G = 0,5 MPa. Il modello è molto buono in compressione.'],
 ['h', 'Il modulo'],
 ['p', 'Con λ = 1 + ε derivi la tensione:'],
 ['f', f('E(ε) = §f{dσ}{dε} = G·(1 + §f{2}{(1 + ε)^3})'), [['ε', 'deformazione ingegneristica']]],
 ['p', 'Per ε che tende a zero E = 3G. È coerente: con ν = 0,5 la formula 2G(1 + ν) dà 3G. Tirando, E cala verso G.'],
 ['es', 'Raddoppiare un elastico', 'G = 0,5 MPa. Tensione a λ = 2 e modulo iniziale?', ['A λ = 2: 2 − 1/4 = 1,75.', '0,5 · 1,75 = 0,875 MPa.', 'Modulo: 3 · 0,5 = 1,5 MPa.'], '0,875 MPa e 1,5 MPa. L’acciaio è oltre centomila volte più rigido'],
 ['h', 'La vulcanizzazione'],
 ['p', 'Senza ponti le catene, una volta tirate, scivolano via e la gomma non torna. Lo zolfo lega le catene in pochi punti: è la **memoria** della forma. Nei pneumatici basta il 2–3%. Con troppi ponti la gomma diventa dura. E la forma va data **prima**: dopo non si cambia.'],
 ['int', 'A grandi allungamenti la gomma vera si irrigidisce di nuovo: le catene sono ormai dritte e si tirano i legami. Il modello ideale non lo vede.'],
 ['err', 'Scrivere σ = E·ε con E fisso. Vale solo per deformazioni piccolissime. A λ = 2 daresti 1,5 MPa invece di 0,875.'],
 ['ricorda', ['Forza = −T·dS/dL, cresce con T.', 'σ = G·(λ − 1/λ²).', 'E = 3G vicino a zero, poi cala.', 'Zolfo: pochi ponti, memoria della forma.']],
 ['prova', [['Un elastico a lunghezza fissa tira 10 N a 293 K. A 333 K?', '10 · 333/293 ≈ 11,4 N.'], ['Tensione a λ = 0,5 con G = 0,5 MPa?', '0,5 · (0,5 − 4) = −1,75 MPa.']]]
] },

'm11-7': { domanda: 'Perché una colla a due componenti si scalda?', pezzi: [
 ['p', 'Hai due tubetti. Li mescoli, e il miele diventa sasso. In mezzo alla mano senti caldo. Hai appena fatto una **reticolazione**: hai trasformato molecole piccole in un’unica rete.'],
 ['h', 'La ricetta dell’epossidica'],
 ['p', 'La resina è un liquido denso, il **prepolimero**, con un gruppo epossidico a ogni estremità: un anellino di tre atomi, teso, che si apre volentieri. L’indurente è una **diammina**, con due gruppi NH₂. Ogni gruppo apre gli anelli e aggancia catene diverse.'],
 ['ul', ['Diammina **corta**: maglia stretta. Regge più caldo ma è fragile.', 'Diammina **lunga**: maglia larga. Più tenace, ma si ammorbidisce prima.']],
 ['h', 'Due momenti da non confondere'],
 ['fig', figRes(), 'Schema della cura: tempo in orizzontale, temperatura in verticale.'],
 ['ul', ['**Gelazione**: almeno una molecola è diventata grande come il pezzo. Non si versa più: la forma è decisa.', '**Vetrificazione**: la rete cresce e T_g sale. Quando raggiunge la temperatura di cura, tutto si blocca e la reazione quasi si ferma.']],
 ['p', 'Prima della gelazione puoi versare, spalmare, impregnare le fibre. Dopo, no. È il tempo utile scritto sul tubetto.'],
 ['idea', 'Se curi a 60 °C, T_g si ferma poco sopra i 60 °C: il materiale si congela da solo. Per andare oltre serve una seconda cura più calda.'],
 ['h', 'Il pezzo che si brucia da solo'],
 ['p', 'La reazione produce calore. Ogni 10 °C in più, la velocità circa raddoppia. E la resina conduce male. In un blocco spesso il calore resta dentro: più caldo, più reazione, più caldo. La linea rossa sale fino a decomporre la resina, con fumo e bolle.'],
 ['es', 'Quanto accelera', 'A 60 °C una cura dura 8 ore. E a 90 °C?', ['Tre gradini da 10 °C: 2 · 2 · 2 = 8 volte più veloce.', '8/8 = 1 ora.'], 'Circa 1 ora, se riesci a smaltire il calore'],
 ['p', 'I rimedi: strati sottili, cura fredda e lenta, oppure riscaldamento a gradini, il compromesso usato di solito.'],
 ['int', 'Se la gelazione avviene troppo a caldo, raffreddando il pezzo si ritira quando è già rigido. Restano tensioni interne e deformazioni.'],
 ['err', 'Pensare che più caldo sia sempre meglio perché si fa prima. Su un pezzo spesso è il modo più rapido per buttarlo.'],
 ['ricorda', ['Prepolimero più indurente = rete.', 'Gelazione: forma fissata. Vetrificazione: T_g raggiunge la cura.', '+10 °C, velocità doppia.', 'Pezzo spesso: il calore non esce.']],
 ['prova', [['Puoi riciclare un’epossidica fondendola?', 'No: la rete è covalente. Scaldandola si decompone.'], ['Perché un pezzo può restare poco curato anche dopo una settimana?', 'Si è vetrificato: le molecole non si muovono più. Serve una cura più calda.']]]
] },

'm11-8': { domanda: 'Che cosa succede quando tiri un sacchetto?', pezzi: [
 ['p', 'Prova davvero: prendi un pezzo di sacchetto e tiralo piano. Si forma una zona stretta e lucida che si **allunga** senza rompersi. In un metallo la strizione è l’inizio della fine. Qui è l’inizio di un materiale più forte.'],
 ['fig', figTraz(), 'Tre comportamenti. Valori d’esempio.'],
 ['h', 'Il semicristallino, tappa per tappa'],
 ['fig', figCollo(), 'In giallo le catene allineate.'],
 ['ul', ['**Elastico**: le sferuliti si deformano insieme.', '**Massimo**: snervamento, nasce il collo.', '**Tratto piatto**: nel collo le sferuliti si sfaldano e le catene si allineano. Il collo ora resiste più del resto, quindi cede il materiale accanto.', '**Risalita**: tutto è orientato. Tiri i legami covalenti, fino alla rottura.']],
 ['idea', 'Il collo si propaga perché chi si è già deformato è diventato più forte. È incrudimento, ma fatto di catene allineate invece che di dislocazioni.'],
 ['h', 'Lo stiro a freddo'],
 ['p', 'È lo stesso trucco usato apposta: la lenza da pesca e i fili di nylon si tirano fino ad allineare le catene. Il volume resta costante:'],
 ['f', f('A_0·L_0 = A·L'), [['A, L', 'sezione e lunghezza durante lo stiro']]],
 ['p', 'Un filo tirato a 4 volte la lunghezza ha un quarto della sezione. In più, per molti termoplastici la velocità con cui la sezione cala non dipende da quanto è grande la sezione. Le zone sottili non corrono avanti, e non serve la trafila dei metalli.'],
 ['h', 'Come si rompe'],
 ['tab', ['', 'Sotto T_g', 'Sopra T_g'], [['termoplastico', 'fragile, con craze', 'duttile'], ['termoindurente', 'fragile', 'ancora fragile, più debole'], ['gomma', 'fragile', 'si allunga moltissimo, poi si spezza']]],
 ['p', 'Tirare più **piano** aiuta la rottura duttile: le catene hanno il tempo di scorrere.'],
 ['h', 'I craze'],
 ['p', 'Piega un righello di plexiglas: compaiono righe bianche. Non sono ancora crepe. Sono zone porose, attraversate da fibrille di catene tese che tengono uniti i due lati. Stirarle costa energia: rompere il PMMA richiede circa 1700 J/m², contro circa 0,1 dei soli legami.'],
 ['h', 'Quattro plastiche da riconoscere'],
 ['tab', ['Plastica', 'Carattere', 'Uso'], [['HDPE', 'flessibile, tenace, oltre 1000% di allungamento', 'flaconi, tubi'], ['polistirene', 'rigido (3–4 GPa), fragile', 'vaschette'], ['ABS', 'rigido e resistente agli urti', 'valigie, tastiere'], ['policarbonato', 'trasparente, circa 60 MPa, tenace', 'scudi, visiere']]],
 ['slide', 'A p. 267 una tabellina dà per l’HDPE 2000 e per il Teflon 20 000 nella colonna E, senza unità. Se fossero MPa, l’HDPE non andrebbe d’accordo con gli 0,4–1 GPa di p. 277, e il Teflon sarebbe rigido quanto un cemento. Per l’HDPE usa 0,4–1 GPa.'],
 ['err', 'Dire che la strizione nella plastica annuncia la rottura, come nei metalli. Nel semicristallino il collo si stabilizza e viaggia.'],
 ['ricorda', ['Collo che si propaga: catene allineate, più forti.', 'Sotto T_g fragile, sopra duttile.', 'Craze: fibrille che assorbono energia.', 'Termoindurenti: sempre fragili.']],
 ['prova', [['Perché il sacchetto tirato diventa più resistente in una direzione sola?', 'Le catene si sono allineate in quella direzione: di traverso restano solo legami deboli.'], ['Filo da 2 mm² stirato 5 volte: sezione?', '2/5 = 0,4 mm².']]]
] },

'm11-9': { domanda: 'Perché un tappo stretto, dopo un anno, è lento?', pezzi: [
 ['p', 'Una plastica risponde in ritardo. Se la tiri, un po’ si allunga subito e un po’ dopo. Se la tieni ferma, piano piano smette di tirare. È mezza molla e mezza miele: si dice **viscoelastica**.'],
 ['h', 'Due prove, due nomi'],
 ['ul', ['**Creep**: tieni fisso il **carico**. La deformazione cresce. La mensola che si imbarca.', '**Rilassamento degli sforzi**: tieni fissa la **deformazione**. La tensione cala. Il tappo che si allenta.']],
 ['h', 'Molla e smorzatore'],
 ['f', f('σ = E·ε   σ = η·§f{dε}{dt}'), [['E', 'modulo: la molla risponde a quanto la tiri'], ['η', 'viscosità: lo smorzatore risponde a quanto in fretta lo tiri']]],
 ['fig', figMod(), 'Gli stessi due pezzi, montati in due modi.'],
 ['h', 'Kelvin, per il creep'],
 ['passi', 'In parallelo si sommano le tensioni', [[f('σ_0 = E·ε + η·§f{dε}{dt}'), 'carico costante dal tempo zero'], [f('ε = §f{σ_0}{E} + A·e^{−t/τ}   τ = §f{η}{E}'), 'soluzione costante più soluzione omogenea'], [f('ε(0) = 0   →   A = −§f{σ_0}{E}'), 'lo smorzatore non scatta all’istante'], [f('ε = §f{σ_0}{E}·(1 − e^{−t/τ})'), 'sale verso il valore della molla']]],
 ['h', 'Maxwell, per il rilassamento'],
 ['passi', 'In serie si sommano le deformazioni', [[f('§f{dε}{dt} = §f{1}{E}·§f{dσ}{dt} + §f{σ}{η} = 0'), 'deformazione bloccata'], [f('§f{dσ}{σ} = −§f{dt}{λ}   λ = §f{η}{E}'), 'separo le variabili'], [f('σ = σ_0·e^{−t/λ}'), 'la tensione si spegne']]],
 ['fig', figDue(), 'A sinistra Kelvin a carico fisso, a destra Maxwell a deformazione fissa.'],
 ['idea', 'Dopo un tempo caratteristico è successo il 63% di quello che deve succedere. Vale per il creep, per il rilassamento, e per la carica di un condensatore.'],
 ['es', 'La fascia di gomma', 'Diametro 4 mm. In laboratorio 86,5 N calano a 84,9 N in 6 settimane. Deve tirare almeno 130 N dopo 52 settimane. Con che forza la monti? (Es. p. 54, 4.1.2)', ['La sezione è la stessa: puoi lavorare con le forze.', 'ln(86,5/84,9) ≈ 0,01867, quindi λ = 6 diviso 0,01867, circa 321 settimane.', '52/321 = 0,162 ed e^0,162 ≈ 1,176.', '130 · 1,176 = 152,9 N, cioè 12,2 MPa sulla sezione di 12,57 mm².'], 'Circa 153 N'],
 ['slide', 'Libro e slide scrivono 10,35·e^(52/341) = 28,13 MPa, cioè 353 N. L’esponenziale però vale 1,165 e il prodotto 12,05 MPa: 28,13 si ottiene moltiplicando per il numero e invece che per la potenza. Anche 341 viene da tensioni arrotondate; con i dati veri è 321. Prova del nove: in un anno la gomma perde il 15%, quindi 353 N sarebbero assurdi.'],
 ['h', 'Lineare o no'],
 ['f', f('D(t) = §f{ε(t)}{σ}'), [['D', 'cedevolezza: quanto si allunga per ogni MPa, a un tempo fissato']]],
 ['p', 'Finché la deformazione resta sotto circa 0,5%, D dipende solo dal tempo: carico doppio, allungamento doppio. Oltre, la plastica cede più del previsto.'],
 ['p', 'Per progettare: fissi la vita del pezzo e leggi la tensione che non lo rompe, oppure fissi la deformazione massima e leggi quanto dura. Di solito comanda la seconda.'],
 ['err', 'Usare Kelvin per il rilassamento o Maxwell per il creep. Guarda che cosa è **fermo**: il carico (Kelvin) o la lunghezza (Maxwell).'],
 ['ricorda', ['Creep: carico fermo. Rilassamento: lunghezza ferma.', 'Kelvin in parallelo, sale con 1 − e^(−t/τ).', 'Maxwell in serie, cala con e^(−t/λ).', 'Dopo un tempo caratteristico: 63% fatto.']],
 ['prova', [['Kelvin, σ₀/E = 1%, τ = 100 ore. Deformazione dopo 200 ore?', '1 − e^(−2) ≈ 0,865, quindi circa 0,86%.'], ['Una fascia ha λ = 100 settimane. Quanto resta dopo 100 settimane?', 'Il 37% della forza iniziale.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
