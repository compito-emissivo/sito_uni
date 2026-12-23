/* Disegno tecnico · tolleranze ISO 286 (DisTol): gradi IT, scostamenti fondamentali, classi e accoppiamenti fino a 500 mm.
 * Valori in µm, copiati dalle tabelle della slide 10 (p. 12, 16, 25, 26) e ricontrollati in tests/iso_disegno_b13_test.js con la formula
 * dell'unità di tolleranza, con la tabella della prova del 2023 e con gli esercizi risolti del prof.
 * Unica correzione: zc tra 250 e 280 mm vale +1550 (la slide 25 scrive +1150, la 26 dà −1550 per ZC).
 * Fori: K, M, N fino a IT8 e P–ZC fino a IT7 si aumentano di Δ = IT(n) − IT(n−1) (nota 3 della slide 26). */
(function (g) {
'use strict';
var FASCE = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500]; // "fino a"
var IT = { // IT1 … IT18
 3: [0.8, 1.2, 2, 3, 4, 6, 10, 14, 25, 40, 60, 100, 140, 250, 400, 600, 1000, 1400], 6: [1, 1.5, 2.5, 4, 5, 8, 12, 18, 30, 48, 75, 120, 180, 300, 480, 750, 1200, 1800],
 10: [1, 1.5, 2.5, 4, 6, 9, 15, 22, 36, 58, 90, 150, 220, 360, 580, 900, 1500, 2200], 18: [1.2, 2, 3, 5, 8, 11, 18, 27, 43, 70, 110, 180, 270, 430, 700, 1100, 1800, 2700],
 30: [1.5, 2.5, 4, 6, 9, 13, 21, 33, 52, 84, 130, 210, 330, 520, 840, 1300, 2100, 3300], 50: [1.5, 2.5, 4, 7, 11, 16, 25, 39, 62, 100, 160, 250, 390, 620, 1000, 1600, 2500, 3900],
 80: [2, 3, 5, 8, 13, 19, 30, 46, 74, 120, 190, 300, 460, 740, 1200, 1900, 3000, 4600], 120: [2.5, 4, 6, 10, 15, 22, 35, 54, 87, 140, 220, 350, 540, 870, 1400, 2200, 3500, 5400],
 180: [3.5, 5, 8, 12, 18, 25, 40, 63, 100, 160, 250, 400, 630, 1000, 1600, 2500, 4000, 6300], 250: [4.5, 7, 10, 14, 20, 29, 46, 72, 115, 185, 290, 460, 720, 1150, 1850, 2900, 4600, 7200],
 315: [6, 8, 12, 16, 23, 32, 52, 81, 130, 210, 320, 520, 810, 1300, 2100, 3200, 5200, 8100], 400: [7, 9, 13, 18, 25, 36, 57, 89, 140, 230, 360, 570, 890, 1400, 2300, 3600, 5700, 8900],
 500: [8, 10, 15, 20, 27, 40, 63, 97, 155, 250, 400, 630, 970, 1550, 2500, 4000, 6300, 9700]
};
var MOLT = { 5: 7, 6: 10, 7: 16, 8: 25, 9: 40, 10: 64, 11: 100, 12: 160, 13: 250, 14: 400, 15: 640, 16: 1000, 17: 1600, 18: 2500 };
/* scostamenti fondamentali degli alberi per fascia fine ("fino a"); null = casella vuota */
var FINI = [3, 6, 10, 14, 18, 24, 30, 40, 50, 65, 80, 100, 120, 140, 160, 180, 200, 225, 250, 280, 315, 355, 400, 450, 500], X = null;
/* colonne che cambiano solo con le 13 fasce principali: si riportano sulle fasce fini */
function larga(v) { return FINI.map(function (f) { for (var i = 0; i < FASCE.length; i++) if (f <= FASCE[i]) return v[i]; }); }
var ES = { // scostamento superiore es (negativo)
 a: [-270, -270, -280, -290, -290, -300, -300, -310, -320, -340, -360, -380, -410, -460, -520, -580, -660, -740, -820, -920, -1050, -1200, -1350, -1500, -1650],
 b: [-140, -140, -150, -150, -150, -160, -160, -170, -180, -190, -200, -220, -240, -260, -280, -310, -340, -380, -420, -480, -540, -600, -680, -760, -840],
 c: [-60, -70, -80, -95, -95, -110, -110, -120, -130, -140, -150, -170, -180, -200, -210, -230, -240, -260, -280, -300, -330, -360, -400, -440, -480],
 cd: larga([-34, -46, -56, X, X, X, X, X, X, X, X, X, X]), d: larga([-20, -30, -40, -50, -65, -80, -100, -120, -145, -170, -190, -210, -230]),
 e: larga([-14, -20, -25, -32, -40, -50, -60, -72, -85, -100, -110, -125, -135]), ef: larga([-10, -14, -18, X, X, X, X, X, X, X, X, X, X]),
 f: larga([-6, -10, -13, -16, -20, -25, -30, -36, -43, -50, -56, -62, -68]), fg: larga([-4, -6, -8, X, X, X, X, X, X, X, X, X, X]),
 g: larga([-2, -4, -5, -6, -7, -9, -10, -12, -14, -15, -17, -18, -20]), h: larga([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
};
var EI = { // scostamento inferiore ei (positivo)
 m: larga([2, 4, 6, 7, 8, 9, 11, 13, 15, 17, 20, 21, 23]), n: larga([4, 8, 10, 12, 15, 17, 20, 23, 27, 31, 34, 37, 40]), p: larga([6, 12, 15, 18, 22, 26, 32, 37, 43, 50, 56, 62, 68]),
 r: [10, 15, 19, 23, 23, 28, 28, 34, 34, 41, 43, 51, 54, 63, 65, 68, 77, 80, 84, 94, 98, 108, 114, 126, 132],
 s: [14, 19, 23, 28, 28, 35, 35, 43, 43, 53, 59, 71, 79, 92, 100, 108, 122, 130, 140, 158, 170, 190, 208, 232, 252],
 t: [X, X, X, X, X, X, 41, 48, 54, 66, 75, 91, 104, 122, 134, 146, 166, 180, 196, 218, 240, 268, 294, 330, 360],
 u: [18, 23, 28, 33, 33, 41, 48, 60, 70, 87, 102, 124, 144, 170, 190, 210, 236, 258, 284, 315, 350, 390, 435, 490, 540],
 v: [X, X, X, X, 39, 47, 55, 68, 81, 102, 120, 146, 172, 202, 228, 252, 284, 310, 340, 385, 425, 475, 530, 595, 660],
 x: [20, 28, 34, 40, 45, 54, 64, 80, 97, 122, 146, 178, 210, 248, 280, 310, 350, 385, 425, 475, 525, 590, 660, 740, 820],
 y: [X, X, X, X, X, 63, 75, 94, 114, 144, 174, 214, 254, 300, 340, 380, 425, 470, 520, 580, 650, 730, 820, 920, 1000],
 z: [26, 35, 42, 50, 60, 73, 88, 112, 136, 172, 210, 258, 310, 365, 415, 465, 520, 575, 640, 710, 790, 900, 1000, 1100, 1250],
 za: [32, 42, 52, 64, 77, 98, 118, 148, 180, 226, 274, 335, 400, 470, 535, 600, 670, 740, 820, 920, 1000, 1150, 1300, 1450, 1600],
 zb: [40, 50, 67, 90, 108, 136, 160, 200, 242, 300, 360, 445, 525, 620, 700, 780, 880, 960, 1050, 1200, 1300, 1500, 1650, 1850, 2100],
 zc: [60, 80, 97, 130, 150, 188, 218, 274, 325, 405, 480, 585, 690, 800, 900, 1000, 1150, 1250, 1350, 1550, 1700, 1900, 2100, 2400, 2600]
};
var KK = larga([0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5]); // k da IT4 a IT7
var J6 = larga([-2, -2, -2, -3, -4, -5, -7, -9, -11, -13, -16, -18, -20]), J7 = larga([-4, -4, -5, -6, -8, -10, -12, -15, -18, -21, -26, -29, -32]); // j5, j6 / j7
var JF = { 6: larga([2, 5, 5, 6, 8, 10, 13, 16, 18, 22, 25, 29, 33]), 7: larga([4, 6, 8, 10, 12, 14, 18, 22, 26, 30, 36, 39, 43]), 8: larga([6, 10, 12, 15, 20, 24, 28, 34, 41, 47, 55, 60, 66]) }; // J: ES
var LETTERE = ['a', 'b', 'c', 'cd', 'd', 'e', 'ef', 'f', 'fg', 'g', 'h', 'js', 'j', 'k', 'm', 'n', 'p', 'r', 's', 't', 'u', 'v', 'x', 'y', 'z', 'za', 'zb', 'zc'];
/* gradi consigliati per ogni posizione (slide 28) */
var CONSIGLIATI = {
 alberi: { 5: 'g h j js k m n p r s t', 6: 'f g h j js k m n p r s t u', 7: 'e f h j js k m n p r s t u z', 8: 'd e f h', 9: 'a b d e h', 10: 'd h', 11: 'a b c h' },
 fori: { 6: 'F G H J JS K M N P R S T', 7: 'F G H J JS K M N P R S T', 8: 'E F H J JS K M N P R Z', 9: 'CD D E F H J JS ZB ZC', 10: 'CD D E G', 11: 'A B C CD D H', 13: 'B' }
};

function valida(D) { return D > 0 && D <= 500; }
function indice(D, v) { for (var i = 0; i < v.length; i++) if (D <= v[i]) return i; return -1; }
function fascia(D) { var i = indice(D, FASCE); return i < 0 ? null : [i ? FASCE[i - 1] : 0, FASCE[i]]; }
function fasciaFine(D) { var i = indice(D, FINI); return i < 0 ? null : [i ? FINI[i - 1] : 0, FINI[i]]; }
function it(D, n) { var f = valida(D) && fascia(D); return f && IT[f[1]][n - 1] !== undefined ? IT[f[1]][n - 1] : null; }
/* unità di tolleranza i (µm) della fascia: per la prima si usa la media tra 1 e 3 mm */
function media(D) { var f = fascia(D); return Math.sqrt((f[0] || 1) * f[1]); }
function unita(D) { var m = media(D); return 0.45 * Math.cbrt(m) + 0.001 * m; }
function delta(D, n) { return D <= 3 || n < 3 || n > 8 ? 0 : it(D, n) - it(D, n - 1); }
function leggi(s) { var m = /^\s*([A-Za-z]{1,2})\s*(\d{1,2})\s*$/.exec(String(s)); if (!m) return null; var l = m[1], foro = l === l.toUpperCase(); if (!foro && l !== l.toLowerCase()) return null; if (LETTERE.indexOf(l.toLowerCase()) < 0 || +m[2] < 1 || +m[2] > 18) return null; return { lettera: l, grado: +m[2], foro: foro }; }
/* scostamento fondamentale: { quale: 'sup' | 'inf' | 'sim', v, delta (già compreso in v) } oppure null se non previsto */
function fondamentale(D, l, n) {
 if (!valida(D)) return null; var i = indice(D, FINI), foro = l === l.toUpperCase(), k = l.toLowerCase(), t = it(D, n), d;
 if (t === null || LETTERE.indexOf(k) < 0) return null; if ((k === 'a' || k === 'b') && D <= 1) return null;
 if (k === 'js') return { quale: 'sim', v: (n >= 7 && n <= 11 && t % 2 ? t - 1 : t) / 2, delta: 0 };
 if (!foro) {
  if (k === 'j') { var j = n === 5 || n === 6 ? J6[i] : n === 7 ? J7[i] : n === 8 && D <= 3 ? -6 : null; return j === null ? null : { quale: 'inf', v: j, delta: 0 }; }
  if (k === 'k') return { quale: 'inf', v: n >= 4 && n <= 7 ? KK[i] : 0, delta: 0 };
  if (ES[k]) return ES[k][i] === null ? null : { quale: 'sup', v: ES[k][i], delta: 0 };
  return EI[k][i] === null ? null : { quale: 'inf', v: EI[k][i], delta: 0 };
 }
 if (ES[k]) return ES[k][i] === null ? null : { quale: 'inf', v: -ES[k][i] + 0, delta: 0 };
 if (k === 'j') return JF[n] ? { quale: 'sup', v: JF[n][i], delta: 0 } : null;
 if (k === 'k') { if (n > 8) return D <= 3 ? { quale: 'sup', v: 0, delta: 0 } : null; d = delta(D, n); return { quale: 'sup', v: -KK[i] + d, delta: d }; }
 if (k === 'm') { if (n === 6 && D > 250 && D <= 315) return { quale: 'sup', v: -9, delta: 9 }; d = delta(D, n); return { quale: 'sup', v: -EI.m[i] + d, delta: d }; }
 if (k === 'n') { if (n > 8) return D <= 1 ? null : { quale: 'sup', v: D <= 3 ? -4 : 0, delta: 0 }; d = delta(D, n); return { quale: 'sup', v: -EI.n[i] + d, delta: d }; }
 if (EI[k][i] === null) return null; d = n <= 7 ? delta(D, n) : 0; return { quale: 'sup', v: -EI[k][i] + d, delta: d };
}
/* classe 'H7' sul nominale D → { sup, inf, t, foro, lettera, grado, fond } in µm, max e min in mm */
function classe(D, s) {
 var c = leggi(s); if (!c) return null; var f = fondamentale(D, c.lettera, c.grado); if (!f) return null; var t = it(D, c.grado), a, b;
 if (f.quale === 'sim') { a = f.v; b = -f.v; t = 2 * f.v; } else if (f.quale === 'sup') { a = f.v; b = f.v - t; } else { b = f.v; a = f.v + t; }
 return { sup: a + 0, inf: b + 0, t: t, foro: c.foro, lettera: c.lettera, grado: c.grado, fond: f, max: mm(D, a), min: mm(D, b), sigla: c.lettera + c.grado };
}
function mm(D, s) { return Math.round((D + s / 1000) * 1e5) / 1e5; }
/* accoppiamento da due coppie di scostamenti: gmax e gmin con segno (negativo = interferenza) */
function condizioni(F, A) {
 var gmax = F.sup - A.inf, gmin = F.inf - A.sup, tipo = gmin >= 0 ? 'gioco' : gmax <= 0 ? 'interferenza' : 'incerto';
 return { tipo: tipo, gmax: gmax, gmin: gmin, Gmax: gmax > 0 || tipo === 'gioco' ? gmax : null, Gmin: tipo === 'gioco' ? gmin : null, Imax: gmin < 0 ? -gmin : null, Imin: tipo === 'interferenza' ? -gmax : null };
}
function sistema(f, a) { var H = /^H\d/.test(f), h = /^h\d/.test(a); return H && h ? 'entrambi' : H ? 'foro' : h ? 'albero' : 'nessuno'; }
function accoppia(D, f, a) { var F = classe(D, f), A = classe(D, a); if (!F || !A || !F.foro || A.foro) return null; var c = condizioni(F, A); c.F = F; c.A = A; c.sistema = sistema(f, a); return c; }
/* classi che danno esattamente questi scostamenti */
function riconosci(D, sup, inf, foro) { var o = []; LETTERE.forEach(function (l) { for (var n = 4; n <= 13; n++) { var s = (foro ? l.toUpperCase() : l) + n, c = classe(D, s); if (c && c.sup === sup && c.inf === inf) o.push(s); } }); return o; }
function consigliate(foro) { var T = CONSIGLIATI[foro ? 'fori' : 'alberi'], o = []; Object.keys(T).forEach(function (n) { T[n].split(' ').forEach(function (l) { o.push(l + n); }); }); return o; }

/* scritture: segno sempre presente tranne che per lo zero */
function um(x) { if (!x) return '0'; var s = String(Math.round(Math.abs(x) * 10) / 10).replace('.', ','); return (x > 0 ? '+' : '−') + s; }
function smm(x) { if (!x) return '0'; var s = Math.abs(x / 1000).toFixed(x % 1 ? 4 : 3).replace('.', ','); return (x > 0 ? '+' : '−') + s; }
function dmm(D, s) { var v = mm(D, s); return v.toFixed(s % 1 ? 4 : 3).replace('.', ','); }
g.DisTol = { FASCE: FASCE, FINI: FINI, IT: IT, MOLT: MOLT, ES: ES, EI: EI, LETTERE: LETTERE, CONSIGLIATI: CONSIGLIATI, fascia: fascia, fasciaFine: fasciaFine, it: it, media: media, unita: unita, delta: delta, leggi: leggi, fondamentale: fondamentale, classe: classe, condizioni: condizioni, sistema: sistema, accoppia: accoppia, riconosci: riconosci, consigliate: consigliate, um: um, smm: smm, dmm: dmm };
if (typeof module !== 'undefined') module.exports = g.DisTol;
})(typeof window !== 'undefined' ? window : globalThis);
