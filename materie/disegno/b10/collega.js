/* Disegno tecnico · collegamenti filettati (DisCollega): figure quotabili calcolate dalle misure, nel formato di DisFilett.
 * Origine sulla giunzione tra i due pezzi, asse della vite x = 0, y verso l'alto. Tipi: 'te' vite mordente a testa esagonale, 'tcei' testa cilindrica
 * con esagono incassato, 'svasata', 'bullone' (vite, rosetta, dado), 'prigioniero'. Nei test ogni figura è confrontata con la sezione del motore 3D.
 * Misure: teste ISO 4014 / 4762 / UNI 5933, chiave e dado normale slide 8 p. 38, rosetta p. 40, fori passanti ISO 273 serie media p. 24. */
(function (g) {
'use strict';
var D = g.DisFilett || require('../b9/filetti.js'), RAD3 = Math.sqrt(3), due = D.due, rett = D.rett, PQ = D.PERCHE;
/* k testa esagonale, s chiave, m dado normale, r2/rs rosetta (diametro esterno, spessore), dh foro passante medio, dk/kc testa cilindrica, sc chiave a brugola,
 * Dl/kl lamatura (per M8 ⌀ 15 × 9 come nell'esercitazione 9, p. 12), sv testa svasata */
var MIS = {
 6: { k: 4, s: 10, m: 5, r2: 12.5, rs: 1.6, dh: 6.6, dk: 10, kc: 6, sc: 5, Dl: 11, kl: 7, sv: 12 },
 8: { k: 5.3, s: 13, m: 6.5, r2: 17, rs: 1.6, dh: 9, dk: 13, kc: 8, sc: 6, Dl: 15, kl: 9, sv: 16 },
 10: { k: 6.4, s: 17, m: 8, r2: 21, rs: 2, dh: 11, dk: 16, kc: 10, sc: 8, Dl: 18, kl: 11, sv: 20 },
 12: { k: 7.5, s: 19, m: 10, r2: 24, rs: 2.5, dh: 13.5, dk: 18, kc: 12, sc: 10, Dl: 20, kl: 13, sv: 24 },
 16: { k: 10, s: 24, m: 13, r2: 30, rs: 3, dh: 17.5, dk: 24, kc: 16, sc: 14, Dl: 26, kl: 17, sv: 30 },
 20: { k: 12.5, s: 30, m: 16, r2: 37, rs: 3, dh: 22, dk: 30, kc: 20, sc: 17, Dl: 33, kl: 21, sv: 36 }
};
var FORI = { 6: [6.4, 6.6, 7], 8: [8.4, 9, 10], 10: [10.5, 11, 12], 12: [13, 13.5, 14.5], 16: [17, 17.5, 18.5], 20: [21, 22, 24] }; // ISO 273: serie fine, media, grossolana
var LUNGHE = [16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100, 110, 120, 130, 140, 150];
var NOMI = { te: 'Vite mordente a testa esagonale', tcei: 'Vite mordente a testa cilindrica con esagono incassato', svasata: 'Vite mordente a testa svasata piana', bullone: 'Bullone con rosetta', prigioniero: 'Prigioniero con rosetta e dado' };

/* testa esagonale o dado visti di fronte a una faccia (spigoli a ±e/2 e ±e/4), smusso di 30° sopra e/o sotto: linee e archi veri (iperboli) */
function esagono(y0, y1, s, sopra, sotto) {
 var e = 2 * s / RAD3, hh = (e - s) / 2 / RAD3, a = y0 + (sotto ? hh : 0), b = y1 - (sopra ? hh : 0), seg = due(e / 2, a, b).concat(due(e / 4, a, b)), out = [];
 function lato(y, v) { // v = +1 smusso in alto, −1 in basso
  seg.push([-s / 2, y, s / 2, y], [-s / 2, y, -e / 2, y - v * hh], [s / 2, y, e / 2, y - v * hh]);
  [-1, 0, 1].forEach(function (f) { var c = []; for (var i = -12; i <= 12; i++) { var t = i / 12 * e / 4; c.push([f ? f * s / 2 * RAD3 / 2 + t / 2 : t, y - v * (Math.sqrt(s * s / 4 + t * t) - s / 2) / RAD3]); } out.push({ t: 'v', curva: c }); });
 }
 if (sopra) lato(y1, 1); else seg.push([-e / 2, y1, e / 2, y1]); if (sotto) lato(y0, -1); else seg.push([-e / 2, y0, e / 2, y0]);
 return [{ t: 'v', seg: seg }].concat(out);
}
function brugola(y, sc, h) { var x = sc / RAD3; return { t: 'n', seg: due(x, y - h, y).concat([[-x, y - h, x, y - h], [-x, y - h, 0, y - h - x / RAD3], [x, y - h, 0, y - h - x / RAD3]]) }; }

/* misure di partenza di un collegamento, poi modificabili: s1, s2 spessori; L vite; b tratto filettato; f e prof del foro cieco */
function standard(tipo, d, s1, s2) {
 var M = MIS[d], P = D.PASSO[d], p = { tipo: tipo, d: d, s1: s1, s2: s2, dh: M.dh, P: P, tan: 1 / RAD3, b: 2 * d + 6 };
 if (tipo === 'bullone') { p.L = bulloneL(d, s1, s2); p.b = Math.max(p.b, p.L - s1 - s2 + 1.5 * P + 3); return p; }
 if (tipo === 'prigioniero') { p.a = 1.25 * d; p.spor = 3 * P; p.b = M.m + M.rs + p.spor + Math.min(8, 0.45 * s1); }
 else { p.L = mordenteL(tipo, d, s1); p.a = p.L - presa(tipo, d, s1); p.b = Math.min(p.b, p.L - (tipo === 'svasata' ? (M.sv - d) / 2 : 0) - 1.5 * P); if (p.b < p.a) p.b = p.a + 2; }
 p.f = p.a + 3 * P; p.prof = p.f + D.Y5710[P]; if (p.s2 < p.prof + d) p.s2 = Math.ceil((p.prof + d) / 5) * 5; return p;
}
/* spessore del primo pezzo attraversato dalla vite: la lunghezza della svasata comprende la testa, la cilindrica appoggia in fondo alla lamatura */
function presa(tipo, d, s1) { return tipo === 'tcei' ? s1 - MIS[d].kl : s1; }
/* lunghezze unificate che danno un avvitamento tra d e 1,5·d; la più corta, o null */
function ammesse(tipo, d, s1) { var c = presa(tipo, d, s1); return LUNGHE.filter(function (L) { return L - c >= d - 1e-9 && L - c <= 1.5 * d + 1e-9; }); }
function mordenteL(tipo, d, s1) { var a = ammesse(tipo, d, s1); return a.length ? a[0] : Math.round(presa(tipo, d, s1) + 1.25 * d); }
/* bullone: spessori + rosetta + dado + sporgenza di almeno 2 filetti */
function serveL(d, s1, s2) { return s1 + s2 + MIS[d].rs + MIS[d].m + 2 * D.PASSO[d]; }
function bulloneL(d, s1, s2) { var q = serveL(d, s1, s2); return LUNGHE.filter(function (L) { return L >= q - 1e-9; })[0]; }

function figura(p) {
 var d = p.d, M = MIS[d], R = d / 2, n = 0.8 * R, c = R - n, q = p.dh / 2, tipo = p.tipo, s1 = p.s1, s2 = p.s2, cieco = tipo !== 'bullone', el = [], dati = [], zone = [];
 var e2 = M.s / RAD3, W = Math.max(e2, M.r2 / 2, tipo === 'tcei' ? M.Dl / 2 : 0, tipo === 'svasata' ? M.sv / 2 : 0) + 0.7 * d;
 function L(id, nome, t, perche, seg) { el.push({ id: id, nome: nome, t: t, perche: perche, seg: seg }); } function Z(id, nome, parte, perche, poli) { zone.push({ id: id, nome: nome, parte: parte, perche: perche, poli: poli }); }
 function dd(poli) { return [poli, D.specchia(poli)]; }
 var su = s1, giu = cieco ? -p.a : s1 - p.L, sopra = s1, vte = giu + p.b; // su = dove comincia il gambo; giu = estremità; vte = termine della filettatura della vite
 dati.push({ t: 'v', seg: due(W, -s2, s1).concat([[-W, -s2, W, -s2]]) });
 if (tipo === 'te' || tipo === 'bullone') { dati.push({ t: 'v', seg: [[-W, s1, W, s1]] }); dati = dati.concat(esagono(s1, s1 + M.k, M.s, true, false)); sopra = s1 + M.k; }
 if (tipo === 'tcei') { su = s1 - M.kl; dati.push({ t: 'v', seg: [[-W, s1, W, s1], [-M.Dl / 2, su, M.Dl / 2, su], [-M.dk / 2, su + M.kc, M.dk / 2, su + M.kc]].concat(due(M.Dl / 2, su, s1), due(M.dk / 2, su, su + M.kc)) }, brugola(su + M.kc, M.sc, M.kc / 2)); }
 if (tipo === 'svasata') { su = s1 - (M.sv - d) / 2; dati.push({ t: 'v', seg: [[-W, s1, W, s1], [-M.sv / 2, s1, -R, su], [M.sv / 2, s1, R, su], [-R, su, R, su]] }, brugola(s1, M.sc * 0.75, (s1 - su) * 0.6)); }
 var fp = tipo === 'svasata' ? s1 - (M.sv - p.dh) / 2 : su; // il foro passante arriva fin qui
 if (cieco && tipo !== 'prigioniero') {
  L('gambo', 'Contorno della vite', 'v', 'cresta e gambo hanno lo stesso diametro: contorno in vista, continua grossa', due(R, giu + c, su));
  L('vfondo', 'Fondo del filetto della vite', 'f', PQ.fondo, due(n, giu, vte)); if (su - vte > 0.5) L('vprol', 'Prolungamento del fondo nel gambo liscio', null, PQ.liscio, due(n, vte, su));
  L('vfine', 'Termine della filettatura della vite', 'v', PQ.fine, [[-R, vte, R, vte]]);
 }
 if (tipo === 'bullone') {
  var sr = -s2 - M.rs, sd = sr - M.m, fuori = giu < sd - 1e-6; dati.push({ t: 'v', seg: [[-M.r2 / 2, sr, M.r2 / 2, sr]].concat(due(M.r2 / 2, sr, -s2)) }); dati = dati.concat(esagono(sd, sr, M.s, true, true));
  L('gambo', 'Contorno della vite', 'v', 'contorno in vista, continua grossa', due(R, -s2, s1).concat(fuori ? due(R, giu + c, sd) : []));
  L('vfondo', 'Fondo del filetto della vite', 'f', PQ.fondo, due(n, -s2, vte).concat(fuori ? due(n, giu, sd) : [])); L('vprol', 'Prolungamento del fondo nel gambo liscio', null, PQ.liscio, due(n, vte, s1));
  L('vfine', 'Termine della filettatura della vite', 'v', PQ.fine, [[-R, vte, R, vte]]); L('dentro', 'Vite attraverso dado e rosetta', null, 'dado e rosetta non si sezionano: coprono la vite', due(R, sd, -s2));
 }
 var pt = s1;
 if (tipo === 'prigioniero') {
  var z0 = -0.15 * d, r0 = s1 + M.rs, r1 = r0 + M.m, top = r1 + p.spor, cap = 1.4 * d - Math.sqrt(1.96 * d * d - n * n), tb = top - cap; pt = s1; vte = tb - p.b + cap; sopra = top; // estremità bombata di raggio 1,4·d (slide 8, p. 6)
  dati.push({ t: 'v', seg: [[-W, s1, W, s1], [-M.r2 / 2, r0, M.r2 / 2, r0]].concat(due(M.r2 / 2, s1, r0)) }); dati = dati.concat(esagono(r0, r1, M.s, true, true));
  dati.push({ t: 'v', curva: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { var x = -n + i * n / 4; return [x, top - 1.4 * d + Math.sqrt(1.96 * d * d - x * x)]; }) });
  L('gambo', 'Contorno del prigioniero', 'v', 'contorno in vista, continua grossa', due(R, giu + c, s1).concat(due(R, r1, tb - c)));
  L('estrs', 'Smusso ed estremità bombata', 'v', 'spigoli in vista', [[-R, tb - c, R, tb - c], [-R, tb - c, -n, tb], [R, tb - c, n, tb], [-n, tb, n, tb]]);
  L('vfondo', 'Fondo del filetto, dalla parte del dado', 'f', PQ.fondo, due(n, vte, s1).concat(due(n, r1, tb))); L('rfondo', 'Fondo del filetto della radice', 'f', PQ.fondo, due(n, giu, z0)); L('vprol', 'Fondo del filetto nel tratto liscio', null, PQ.liscio, due(n, z0, vte));
  L('vfine', 'Termine della filettatura dalla parte del dado', 'v', 'sta sotto la faccia del pezzo, altrimenti il dado non serra', [[-R, vte, R, vte]]); L('rfine', 'Termine della filettatura della radice', 'v', 'la radice è avvitata a fondo, fino ai filetti incompleti: la linea sta subito sotto la giunzione', [[-R, z0, R, z0]]);
  L('dentro', 'Prigioniero attraverso dado e rosetta', null, 'dado e rosetta non si sezionano: coprono la filettatura', due(R, s1, r1));
 }
 if (cieco || giu < -s2 - M.rs - M.m) L('estr', cieco ? 'Estremità smussata nel foro' : 'Estremità smussata oltre il dado', 'v', 'spigoli della vite in vista', [[-R, giu + c, R, giu + c], [-R, giu + c, -n, giu], [R, giu + c, n, giu], [-n, giu, n, giu]]);
 if (q > R + 0.01) L('foro', cieco ? 'Foro passante del pezzo superiore' : 'Fori passanti dei due pezzi', 'v', 'il foro è più largo della vite: restano due linee distinte', due(q, cieco ? 0 : -s2, fp));
 L('giunz', 'Linea di giunzione tra i due pezzi', 'v', 'spigolo in vista fino al contorno della vite', [[-W, 0, -R, 0], [R, 0, W, 0]]); L('giunzv', 'Giunzione attraverso la vite', null, 'la vite sta davanti e copre la giunzione', [[-R, 0, R, 0]]);
 if (cieco) {
  var h = n * p.tan;
  L('mcresta', 'Cresta della madrevite e parete del preforo', 'v', 'finita la vite, il foro torna a essere disegnato come madrevite: nocciolo grosso', due(n, -p.prof, giu)); L('mfondo', 'Fondo della madrevite sotto la vite', 'f', PQ.fondo, due(R, -p.f, giu + c));
  L('mfine', 'Termine della filettatura del foro', 'v', PQ.fine, [[-R, -p.f, R, -p.f]]); if (p.prof - p.f > 0.5) L('mprol', 'Fondo della madrevite prolungato fino al fondo del preforo', null, 'sotto il termine della filettatura il preforo è liscio', due(R, -p.prof, -p.f));
  L('base', 'Spigolo tra preforo e cono', 'v', 'spigolo in vista', [[-n, -p.prof, n, -p.prof]]); L('punta', 'Cono lasciato dalla punta (120°)', 'v', 'contorno del materiale tagliato', [[-n, -p.prof, 0, -p.prof - h], [n, -p.prof, 0, -p.prof - h]]);
 }
 var low = cieco ? -p.prof - n * p.tan : giu; L('asse', 'Asse', 'a', PQ.asse, [[0, low - 5, 0, sopra + 5]]);
 /* zone */
 var a1 = [[q, 0], [W, 0], [W, s1]]; if (tipo === 'tcei') a1.push([M.Dl / 2, s1], [M.Dl / 2, su], [q, su]); else if (tipo === 'svasata') a1.push([M.sv / 2, s1], [q, fp]); else a1.push([q, s1]);
 Z('p1', 'Pezzo superiore', 'pezzo superiore', 'materiale tagliato', dd(a1)); if (q > R + 0.01) Z('gioco', 'Gioco tra vite e foro', null, 'lì c\'è aria', dd(tipo === 'svasata' ? [[R, cieco ? 0 : -s2], [q, cieco ? 0 : -s2], [q, fp], [R, su]] : rett(R, cieco ? 0 : -s2, q, su)));
 if (cieco) {
  Z('p2', 'Pezzo inferiore', 'pezzo inferiore', 'materiale tagliato', [[[0, -s2], [W, -s2], [W, 0], [R, 0], [R, -p.f], [n, -p.f], [n, -p.prof], [0, low], [-n, -p.prof], [-n, -p.f], [-R, -p.f], [-R, 0], [-W, 0], [-W, -s2]]]);
  Z('banda', 'Striscia tra linea fine e grossa, sotto la vite', 'pezzo inferiore', PQ.campo, dd([[n, -p.f], [R, -p.f], [R, giu + c], [n, giu]])); Z('vuoto', 'Foro sotto la vite', null, PQ.vuoto, [[[-n, giu], [-n, -p.prof], [0, low], [n, -p.prof], [n, giu]]]);
  Z('vite', tipo === 'prigioniero' ? 'Prigioniero' : 'Vite', null, 'viti e prigionieri non si sezionano se il piano passa per l\'asse', [[[-R, su], [-R, giu + c], [-n, giu], [n, giu], [R, giu + c], [R, su]]]);
 } else { Z('p2', 'Pezzo inferiore', 'pezzo inferiore', 'materiale tagliato', dd(rett(q, -s2, W, 0))); Z('vite', 'Vite', null, 'le viti non si sezionano se il piano passa per l\'asse', [rett(-R, -s2, R, s1)]); Z('dado', 'Dado', null, 'i dadi non si sezionano', [rett(-e2, -s2 - M.rs - M.m, e2, -s2 - M.rs)]); }
 var testo = tipo === 'prigioniero' ? 'Prigioniero M' + d + ': radice nel pezzo inferiore, sopra rosetta e dado.' : tipo === 'bullone' ? 'Bullone M' + d + ' × ' + p.L + ' con rosetta sotto il dado.' : NOMI[tipo] + ' M' + d + ' × ' + p.L + '.';
 return { nome: NOMI[tipo], testo: testo + ' Sezione con il piano passante per l\'asse.', box: [-W, Math.min(-s2, giu), W, sopra], el: el, zone: zone, dati: dati, vicine: [['pezzo superiore', 'pezzo inferiore']], p: p };
}

/* controlli di progetto: [{ id, nome, ok, dice }] */
function controlla(p) {
 var o = [], d = p.d, P = p.P, M = MIS[d]; function C(id, nome, ok, dice) { o.push({ id: id, nome: nome, ok: ok, dice: dice }); } function v(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
 C('gioco', 'Foro passante più largo della vite', p.dh > d + 1e-9, '⌀ ' + v(p.dh) + ' contro ' + d);
 if (p.tipo === 'bullone') {
  var sp = p.L - p.s1 - p.s2 - M.rs - M.m; C('spor', 'La vite sporge dal dado di almeno 2 filetti', sp >= 2 * P - 1e-9, sp < 0 ? 'mancano ' + v(-sp) + ' mm per riempire il dado' : 'sporge di ' + v(sp) + ' mm, 2P = ' + v(2 * P));
  C('serra', 'La filettatura comincia prima della rosetta', p.b > p.L - p.s1 - p.s2 + 1e-9, 'filettati ' + v(p.b) + ' mm, ne servono più di ' + v(p.L - p.s1 - p.s2)); return o;
 }
 C('avv', 'Avvitamento tra 1 e 1,5 volte d', p.a >= d - 1e-9 && p.a <= 1.5 * d + 1e-9, v(p.a) + ' mm, cioè ' + v(p.a / d) + '·d'); C('filo', 'Filettatura del foro oltre la vite di almeno 3P', p.f >= p.a + 3 * P - 1e-9, 'oltre la vite: ' + v(p.f - p.a) + ' mm, 3P = ' + v(3 * P));
 C('preforo', 'Preforo oltre la filettatura (UNI 5710)', p.prof >= p.f + D.Y5710[P] - 1e-9, 'oltre la filettatura: ' + v(p.prof - p.f) + ' mm, y = ' + v(D.Y5710[P])); C('fondo', 'Il foro non sfonda il pezzo', p.s2 > p.prof + (d - P) / 2 / RAD3, 'foro con il cono: ' + v(p.prof + (d - P) / 2 / RAD3) + ' mm su ' + v(p.s2));
 C('serra', 'Nel foro entra solo gambo filettato', p.b >= p.a - 1e-9, 'filettati ' + v(p.b) + ' mm, avvitati ' + v(p.a)); return o;
}

g.DisCollega = { MIS: MIS, FORI: FORI, LUNGHE: LUNGHE, NOMI: NOMI, esagono: esagono, brugola: brugola, standard: standard, presa: presa, ammesse: ammesse, mordenteL: mordenteL, serveL: serveL, bulloneL: bulloneL, figura: figura, controlla: controlla };
if (typeof module !== 'undefined') module.exports = g.DisCollega;
})(typeof window !== 'undefined' ? window : globalThis);
