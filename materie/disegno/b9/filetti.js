/* Disegno tecnico · filettature (DisFilett): misure della filettatura metrica ISO, figure convenzionali UNI EN ISO 6410 e "foglio da completare".
 * Usato dai laboratori dei Blocchi 9 e 10. Una figura è { nome, testo, el, zone, dati, box, vicine }:
 *  - el: gruppi di linee [{ id, nome, t, perche, seg: [[x0, y0, x1, y1], ...] | arco: [cx, cy, r, a0, a1] }]; t = 'v' continua grossa 01.2,
 *    'f' continua fine 01.1, 'n' a tratti fine 02.1, 'a' mista fine 04.1, null = lì non va nessuna linea;
 *  - zone: aree da campire o no [{ id, nome, parte, perche, poli: [[[x, y], ...], ...] }]; parte = nome del pezzo tagliato, null = resta bianca;
 *  - dati: linee già disegnate; vicine: coppie di pezzi che si toccano (tratteggi diversi).
 * Misure in mm, y verso l'alto, asse della filettatura su x = 0. Le linee grosse sono controllate con il motore 3D (DisSolidi) nei test:
 * il motore conosce i pezzi lisci, le regole delle filettature si aggiungono qui. Il nocciolo è disegnato a 0,8·d per leggibilità. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var F = g.DisFoglio || req('../core/foglio.js'), U = g.FisUI || req('../../fisica/core/ui.js'), T = g.DisTavolo || req('../core/tavolo.js');
var PI = Math.PI, h = U.h;

/* ================= filettatura metrica ISO (UNI 4535, slide 7, p. 20–24) ================= */
var PASSO = { 3: 0.5, 4: 0.7, 5: 0.8, 6: 1, 8: 1.25, 10: 1.5, 12: 1.75, 14: 2, 16: 2, 18: 2.5, 20: 2.5, 22: 2.5, 24: 3, 27: 3, 30: 3.5, 33: 3.5, 36: 4 };
var FINI = { 8: [0.75, 1], 10: [0.75, 1, 1.25], 12: [1, 1.25, 1.5], 14: [1, 1.25, 1.5], 16: [1, 1.5], 18: [1, 1.5, 2], 20: [1, 1.5, 2], 24: [1, 1.5, 2] };
/* y = distanza tra fine della filettatura utile e fondo del foro (UNI 5710, slide 7, p. 66), per passo */
var Y5710 = { 0.5: 3.6, 0.7: 4.4, 0.75: 4.7, 0.8: 4.9, 1: 5.6, 1.25: 6.7, 1.5: 7.6, 1.75: 8.5, 2: 9.7, 2.5: 11.4, 3: 13, 3.5: 14.8, 4: 16.4 };
var RAD3 = Math.sqrt(3);
/* tutte le misure in funzione del passo: triangolo equilatero di altezza H */
function metrica(d, P) {
 P = P || PASSO[d]; var H = P * RAD3 / 2, H1 = 5 * H / 8, h3 = 17 * H / 24, d2 = d - 0.75 * H, d3 = d - 2 * h3;
 return { d: d, P: P, H: H, H1: H1, h3: h3, d2: d2, D1: d - 2 * H1, d3: d3, r: H / 6, As: PI / 4 * Math.pow((d2 + d3) / 2, 2), Dp: d - P };
}

/* ================= figure ================= */
function due(x, y0, y1) { return [[-x, y0, -x, y1], [x, y0, x, y1]]; } // a sinistra e a destra dell'asse
function rett(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
function specchia(p) { return p.map(function (q) { return [-q[0], q[1]]; }).reverse(); }
var PERCHE = {
 cresta: 'la cresta è il contorno vero del pezzo: continua grossa', fondo: 'il fondo del filetto si indica con la continua fine',
 fine: 'il termine del tratto a filetto completo è una continua grossa, fino al diametro esterno', asse: 'asse di un elemento di rotazione',
 liscio: 'il fondo del filetto finisce dove finisce la filettatura', campo: 'la campitura arriva fino alla cresta, cioè alla linea grossa: attraversa la linea fine',
 arco: 'il fondo si indica con circa 3/4 di circonferenza in continua fine', quarto: 'il quarto mancante distingue la filettatura da un cerchio qualunque',
 nasc: 'filettatura non in vista: cresta e fondo a tratti fini, tutti e due', vuoto: 'dentro il foro non c\'è materiale tagliato'
};
/* punta del trapano: cono di 120° */
function punta(r) { return r / RAD3; }

function vite(d) { // vite senza testa, tratto filettato in basso
 var R = d / 2, n = 0.8 * R, L = 3 * d, b = 1.9 * d, c = R - n;
 return { nome: 'Vite in vista, di fianco', testo: 'Estremità di una vite M' + d + ' con il gambo in parte liscio.', box: [-R, 0, R, L], el: [
  { id: 'gambo', nome: 'Contorno del gambo liscio', t: 'v', perche: 'contorno in vista', seg: due(R, b, L) },
  { id: 'cresta', nome: 'Cresta del filetto', t: 'v', perche: PERCHE.cresta, seg: due(R, c, b) },
  { id: 'fondo', nome: 'Fondo del filetto', t: 'f', perche: PERCHE.fondo, seg: due(n, 0, b) },
  { id: 'prol', nome: 'Prolungamento del fondo nel gambo liscio', t: null, perche: PERCHE.liscio, seg: due(n, b, L) },
  { id: 'fine', nome: 'Termine della filettatura', t: 'v', perche: PERCHE.fine, seg: [[-R, b, R, b]] },
  { id: 'smusso', nome: 'Smusso ed estremità', t: 'v', perche: 'spigoli in vista', seg: [[-R, c, -n, 0], [R, c, n, 0], [-n, 0, n, 0]] },
  { id: 'spigolo', nome: 'Spigolo dove comincia lo smusso', t: 'v', perche: 'spigolo in vista', seg: [[-R, c, R, c]] },
  { id: 'asse', nome: 'Asse', t: 'a', perche: PERCHE.asse, seg: [[0, -5, 0, L + 5]] }], zone: [], dati: [{ t: 'f', curva: onda(-R, R, L) }], vicine: [] };
}
function onda(x0, x1, y) { var o = []; for (var i = 0; i <= 24; i++) o.push([x0 + (x1 - x0) * i / 24, y + (i % 24 ? 1.3 * Math.sin(i * PI / 6) : 0)]); return o; } // rottura a mano libera
function cerchi(d, interno) {
 var R = d / 2, n = 0.8 * R, S = 1.7 * d, dato = interno ? [{ t: 'v', seg: [[-S / 2, -S / 2, S / 2, -S / 2], [S / 2, -S / 2, S / 2, S / 2], [S / 2, S / 2, -S / 2, S / 2], [-S / 2, S / 2, -S / 2, -S / 2]] }] : [], m = interno ? S / 2 : R;
 var grosso = interno ? n : R, fine = interno ? R : n;
 return { nome: interno ? 'Foro filettato visto dall\'alto' : 'Vite vista dall\'estremità', testo: interno ? 'Piastra con un foro filettato M' + d + ', vista lungo l\'asse.' : 'Vite M' + d + ' vista lungo l\'asse, dalla parte filettata.', box: [-m, -m, m, m], el: [
  { id: 'cresta', nome: interno ? 'Cresta della madrevite (cerchio interno)' : 'Cresta della vite (cerchio esterno)', t: 'v', perche: interno ? 'nella madrevite la cresta è sul diametro più piccolo: è il foro che si vede' : PERCHE.cresta, arco: [0, 0, grosso, 0, 2 * PI] },
  { id: 'fondo', nome: 'Tre quarti di circonferenza sul fondo', t: 'f', perche: PERCHE.arco, arco: [0, 0, fine, PI / 2, 2 * PI] },
  { id: 'quarto', nome: 'Quarto che chiude la circonferenza sul fondo', t: null, perche: PERCHE.quarto, arco: [0, 0, fine, 0, PI / 2] },
  { id: 'asse', nome: 'Assi', t: 'a', perche: PERCHE.asse, seg: [[-m - 5, 0, m + 5, 0], [0, -m - 5, 0, m + 5]] }], zone: [], dati: dato, vicine: [] };
}
function contorno(W, y0, y1) { return { t: 'v', seg: [[-W, y0, W, y0], [W, y0, W, y1], [W, y1, -W, y1], [-W, y1, -W, y0]] }; }
function foroPassante(d) {
 var R = d / 2, n = 0.8 * R, W = 1.4 * d, H = 1.6 * d;
 return { nome: 'Foro filettato passante, in sezione', testo: 'Piastra con un foro filettato passante M' + d + ', tagliata lungo l\'asse.', box: [-W, 0, W, H], el: [
  { id: 'cresta', nome: 'Cresta della madrevite', t: 'v', perche: 'nella madrevite la cresta è sul diametro più piccolo ed è il contorno del foro', seg: due(n, 0, H) },
  { id: 'fondo', nome: 'Fondo del filetto', t: 'f', perche: PERCHE.fondo, seg: due(R, 0, H) },
  { id: 'asse', nome: 'Asse', t: 'a', perche: PERCHE.asse, seg: [[0, -5, 0, H + 5]] }],
  zone: [{ id: 'pieno', nome: 'Piastra fino alla linea fine', parte: 'piastra', perche: 'materiale tagliato', poli: [rett(R, 0, W, H), rett(-W, 0, -R, H)] },
   { id: 'banda', nome: 'Striscia tra linea fine e linea grossa', parte: 'piastra', perche: PERCHE.campo, poli: [rett(n, 0, R, H), rett(-R, 0, -n, H)] },
   { id: 'foro', nome: 'Interno del foro', parte: null, perche: PERCHE.vuoto, poli: [rett(-n, 0, n, H)] }], dati: [contorno(W, 0, H)], vicine: [] };
}
function foroCieco(d) {
 var R = d / 2, n = 0.8 * R, W = 1.4 * d, H = 2.8 * d, b = H - 1.5 * d, L = H - 2.05 * d, p = punta(n);
 return { nome: 'Foro filettato cieco, in sezione', testo: 'Foro cieco filettato M' + d + ': il preforo è più profondo della filettatura.', box: [-W, 0, W, H], el: [
  { id: 'cresta', nome: 'Cresta della madrevite e parete del preforo', t: 'v', perche: 'cresta e preforo hanno lo stesso diametro: una sola linea grossa', seg: due(n, L, H) },
  { id: 'fondo', nome: 'Fondo del filetto', t: 'f', perche: PERCHE.fondo, seg: due(R, b, H) },
  { id: 'prol', nome: 'Fondo del filetto prolungato oltre la filettatura', t: null, perche: 'sotto il termine della filettatura c\'è soltanto il preforo liscio', seg: due(R, L, b) },
  { id: 'fine', nome: 'Termine della filettatura', t: 'v', perche: PERCHE.fine, seg: [[-R, b, R, b]] },
  { id: 'base', nome: 'Spigolo tra preforo e punta conica', t: 'v', perche: 'spigolo in vista: lì il cilindro diventa cono', seg: [[-n, L, n, L]] },
  { id: 'punta', nome: 'Cono lasciato dalla punta (120°)', t: 'v', perche: 'contorno del materiale tagliato', seg: [[-n, L, 0, L - p], [n, L, 0, L - p]] },
  { id: 'asse', nome: 'Asse', t: 'a', perche: PERCHE.asse, seg: [[0, L - p - 5, 0, H + 5]] }],
  zone: [{ id: 'pieno', nome: 'Piastra fino alla linea fine', parte: 'piastra', perche: 'materiale tagliato', poli: [[[0, 0], [W, 0], [W, H], [R, H], [R, b], [n, b], [n, L], [0, L - p], [-n, L], [-n, b], [-R, b], [-R, H], [-W, H], [-W, 0]]] },
   { id: 'banda', nome: 'Striscia tra linea fine e linea grossa', parte: 'piastra', perche: PERCHE.campo, poli: [rett(n, b, R, H), rett(-R, b, -n, H)] },
   { id: 'foro', nome: 'Interno del foro', parte: null, perche: PERCHE.vuoto, poli: [[[-n, H], [-n, L], [0, L - p], [n, L], [n, H]]] }], dati: [contorno(W, 0, H)], vicine: [] };
}
function foroNascosto(d) {
 var c = foroCieco(d), N = { cresta: 1, fondo: 1, fine: 1, base: 1, punta: 1 };
 c.nome = 'Foro filettato cieco, non in vista'; c.testo = 'La stessa piastra con foro cieco M' + d + ' vista da fuori, senza taglio: il foro è dentro il materiale.';
 c.el.forEach(function (e) { if (N[e.id]) { e.t = 'n'; e.perche = e.id === 'cresta' || e.id === 'fondo' ? PERCHE.nasc : 'spigolo nascosto'; } });
 c.zone = [{ id: 'pieno', nome: 'Faccia della piastra', parte: null, perche: 'il pezzo non è tagliato: nessuna campitura', poli: [rett(-c.box[2], 0, c.box[2], c.box[3])] }]; return c;
}
function avvitata(d) { // vite senza testa in un foro cieco: in sezione prevale la vite
 var R = d / 2, n = 0.8 * R, W = 1.4 * d, H = 2.8 * d, c = R - n, e = H - 1.2 * d, b = H - 1.7 * d, L = H - 2.2 * d, p = punta(n), top = H + 0.7 * d;
 return { nome: 'Vite avvitata in un foro cieco, in sezione', testo: 'Vite M' + d + ' tutta filettata, avvitata in un foro cieco. Il piano di taglio passa per l\'asse.', box: [-W, 0, W, top], el: [
  { id: 'vcresta', nome: 'Cresta della vite', t: 'v', perche: 'dove c\'è la vite comanda la vite: il suo contorno è grosso', seg: due(R, e + c, top) },
  { id: 'vfondo', nome: 'Fondo del filetto della vite', t: 'f', perche: PERCHE.fondo, seg: due(n, e, top) },
  { id: 'estr', nome: 'Estremità smussata della vite', t: 'v', perche: 'contorno e spigoli della vite in vista', seg: [[-R, e + c, R, e + c], [-R, e + c, -n, e], [R, e + c, n, e], [-n, e, n, e]] },
  { id: 'mcresta', nome: 'Cresta della madrevite sotto la vite', t: 'v', perche: 'finita la vite, il foro torna a essere disegnato come madrevite', seg: due(n, L, e) },
  { id: 'mfondo', nome: 'Fondo della madrevite sotto la vite', t: 'f', perche: PERCHE.fondo, seg: due(R, b, e + c) },
  { id: 'fine', nome: 'Termine della filettatura del foro', t: 'v', perche: PERCHE.fine, seg: [[-R, b, R, b]] },
  { id: 'base', nome: 'Spigolo tra preforo e punta conica', t: 'v', perche: 'spigolo in vista', seg: [[-n, L, n, L]] },
  { id: 'punta', nome: 'Cono lasciato dalla punta (120°)', t: 'v', perche: 'contorno del materiale tagliato', seg: [[-n, L, 0, L - p], [n, L, 0, L - p]] },
  { id: 'filo', nome: 'Faccia della piastra attraverso la vite', t: null, perche: 'la vite sta davanti e copre la faccia', seg: [[-R, H, R, H]] },
  { id: 'asse', nome: 'Asse', t: 'a', perche: PERCHE.asse, seg: [[0, L - p - 5, 0, top + 5]] }],
  zone: [{ id: 'pieno', nome: 'Piastra', parte: 'piastra', perche: 'materiale tagliato', poli: [[[0, 0], [W, 0], [W, H], [R, H], [R, b], [n, b], [n, L], [0, L - p], [-n, L], [-n, b], [-R, b], [-R, H], [-W, H], [-W, 0]]] },
   { id: 'banda', nome: 'Striscia tra linea fine e grossa, sotto la vite', parte: 'piastra', perche: PERCHE.campo, poli: [[[n, b], [R, b], [R, e + c], [n, e]], [[-n, b], [-n, e], [-R, e + c], [-R, b]]] },
   { id: 'vite', nome: 'Vite', parte: null, perche: 'le viti non si sezionano se il piano passa per l\'asse', poli: [[[-R, top], [-R, e + c], [-n, e], [n, e], [R, e + c], [R, top]]] },
   { id: 'foro', nome: 'Foro sotto la vite', parte: null, perche: PERCHE.vuoto, poli: [[[-n, e], [-n, L], [0, L - p], [n, L], [n, e]]] }],
  dati: [{ t: 'v', seg: [[-W, H, -W, 0], [-W, 0, W, 0], [W, 0, W, H], [-W, H, -R, H], [R, H, W, H]] }, { t: 'f', curva: onda(-R, R, top) }], vicine: [] };
}
var CASI = { vite: vite, estremita: function (d) { return cerchi(d, false); }, passante: foroPassante, cieco: foroCieco, alto: function (d) { return cerchi(d, true); }, nascosto: foroNascosto, avvitata: avvitata };

/* quarti di giro in senso antiorario */
function gira(f, q) {
 q = ((q % 4) + 4) % 4; if (!q) return f; var c = [1, 0, -1, 0][q], s = [0, 1, 0, -1][q];
 function p(x, y) { return [c * x - s * y + 0, s * x + c * y + 0]; } function sg(a) { return p(a[0], a[1]).concat(p(a[2], a[3])); } function el(e) { var o = {}; for (var k in e) o[k] = e[k]; if (e.seg) o.seg = e.seg.map(sg); if (e.curva) o.curva = e.curva.map(function (z) { return p(z[0], z[1]); }); if (e.arco) { var z = p(e.arco[0], e.arco[1]); o.arco = [z[0], z[1], e.arco[2], e.arco[3] + q * PI / 2, e.arco[4] + q * PI / 2]; } return o; }
 var o = {}, a = p(f.box[0], f.box[1]), b = p(f.box[2], f.box[3]); for (var k in f) o[k] = f[k]; o.el = f.el.map(el); o.dati = f.dati.map(el);
 o.zone = f.zone.map(function (z) { var y = {}; for (var k in z) y[k] = z[k]; y.poli = z.poli.map(function (P) { return P.map(function (v) { return p(v[0], v[1]); }); }); return y; });
 o.box = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; return o;
}

/* ================= campitura, correzione ================= */
/* righe inclinate di ang gradi dentro il poligono (regola pari-dispari); stessa griglia per tutte le zone, così le righe si continuano */
function campisci(poli, ang, passo) {
 var a = ang * PI / 180, d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], out = [], lo = Infinity, hi = -Infinity;
 poli.forEach(function (p) { var o = p[0] * n[0] + p[1] * n[1]; lo = Math.min(lo, o); hi = Math.max(hi, o); });
 for (var k = Math.ceil(lo / passo - 0.37); (k + 0.37) * passo < hi; k++) {
  var o = (k + 0.37) * passo, t = []; if (o <= lo) continue;
  poli.forEach(function (p, i) { var q = poli[(i + 1) % poli.length], A = p[0] * n[0] + p[1] * n[1] - o, B = q[0] * n[0] + q[1] * n[1] - o; if ((A > 0) !== (B > 0)) { var s = A / (A - B); t.push((p[0] + s * (q[0] - p[0])) * d[0] + (p[1] + s * (q[1] - p[1])) * d[1]); } });
  t.sort(function (x, y) { return x - y; }); for (var i = 0; i + 1 < t.length; i += 2) if (t[i + 1] - t[i] > 0.05) out.push([o * n[0] + t[i] * d[0], o * n[1] + t[i] * d[1], o * n[0] + t[i + 1] * d[0], o * n[1] + t[i + 1] * d[1]]);
 }
 return out;
}
function dentro(poli, x, y) { var c = false; poli.forEach(function (p, i) { var q = poli[(i + poli.length - 1) % poli.length]; if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) c = !c; }); return c; }
/* sc: { idLinea: tipo }, ca: { idZona: 45 | 135 }. Ogni pezzo tagliato ha una sola inclinazione; pezzi vicini inclinazioni diverse */
function correggi(f, sc, ca) {
 var el = f.el.map(function (e) { return { id: e.id, ok: (sc[e.id] || null) === e.t, dato: sc[e.id] || null, e: e }; }), inc = {}, conta = {};
 f.zone.forEach(function (z) { if (z.parte && ca[z.id]) { var c = conta[z.parte] = conta[z.parte] || { 45: 0, 135: 0 }; c[ca[z.id]]++; } });
 Object.keys(conta).forEach(function (p) { inc[p] = conta[p][135] > conta[p][45] ? 135 : 45; });
 var zone = f.zone.map(function (z) { var v = ca[z.id] || null, m = null; if (!z.parte) { if (v) m = 'resta bianca'; } else if (!v) m = 'va campita'; else if (v !== inc[z.parte]) m = 'stesso pezzo, stessa inclinazione'; return { id: z.id, ok: !m, motivo: m, z: z }; });
 var uguali = (f.vicine || []).filter(function (c) { return inc[c[0]] && inc[c[0]] === inc[c[1]]; });
 return { el: el, zone: zone, uguali: uguali, ok: el.every(function (x) { return x.ok; }) && zone.every(function (x) { return x.ok; }) && !uguali.length };
}
function soluzione(f) {
 var sc = {}, ca = {}, inc = {}; f.el.forEach(function (e) { if (e.t) sc[e.id] = e.t; });
 f.zone.forEach(function (z) { if (!z.parte) return; if (!inc[z.parte]) { var no = (f.vicine || []).map(function (c) { return c[0] === z.parte ? inc[c[1]] : c[1] === z.parte ? inc[c[0]] : null; }); inc[z.parte] = no.indexOf(45) >= 0 ? 135 : 45; } ca[z.id] = inc[z.parte]; });
 return { sc: sc, ca: ca };
}

/* ================= disegno ================= */
function tracciaEl(e, t, col, w) {
 if (e.arco) return F.arco({ c: [e.arco[0], e.arco[1]], r: e.arco[2], a0: e.arco[3], a1: e.arco[4], tipo: t, intero: e.arco[4] - e.arco[3] > 2 * PI - 1e-6 }, [0, 0], col, w);
 if (e.curva) return F.curva({ p: e.curva, tipo: t }, [0, 0], col, w);
 return e.seg.map(function (s) { return F.linea([s[0], s[1]], [s[2], s[3]], t, [0, 0], col, w); }).join('');
}
function areaSvg(poli, col, op) { return '<path d="M' + poli.map(function (p) { return p[0].toFixed(3) + ' ' + (-p[1]).toFixed(3); }).join('L') + 'Z" fill="' + col + '" fill-opacity="' + op + '"/>'; }
var ROSSO = '#d6336c', VERDE = '#12854a';
/* corpo SVG: opz.fantasma = mostra in grigio le linee non ancora scelte; opz.C = correzione; opz.sel = id evidenziato */
function corpo(f, sc, ca, opz) {
 opz = opz || {}; var s = '', C = opz.C, passo = opz.passo || 2.6;
 function esito(lista, id) { if (!C) return null; return C[lista].filter(function (x) { return x.id === id; })[0]; }
 f.zone.forEach(function (z) {
  var r = esito('zone', z.id); if (r && !r.ok) z.poli.forEach(function (p) { s += areaSvg(p, ROSSO, 0.14); }); if (opz.sel === 'z:' + z.id) z.poli.forEach(function (p) { s += areaSvg(p, '#ffd24a', 0.45); });
  if (ca[z.id]) z.poli.forEach(function (p) { campisci(p, ca[z.id], passo).forEach(function (l) { s += F.linea([l[0], l[1]], [l[2], l[3]], 'f', [0, 0], r && !r.ok ? ROSSO : '#4a5470', 0.22); }); });
 });
 f.dati.forEach(function (e) { s += tracciaEl(e, e.t); });
 f.el.forEach(function (e) { if (opz.sel === e.id) s += tracciaEl(e, 'f', '#ffd24a', 1.8); if (!sc[e.id] && opz.fantasma) s += tracciaEl(e, 'f', '#a9b1c4', 0.3); });
 ['f', 'a', 'n', 'v'].forEach(function (t) { f.el.forEach(function (e) { if (sc[e.id] !== t) return; var r = esito('el', e.id); s += tracciaEl(e, t, r ? (r.ok ? (opz.sol ? null : VERDE) : ROSSO) : null); }); });
 if (C) C.el.forEach(function (r) { if (!r.ok && !r.dato) s += tracciaEl(r.e, r.e.t, ROSSO); });
 return s;
}
function svgDi(f, sc, ca, opz) { return F.svg(corpo(f, sc, ca, opz), f.box, 7, opz && opz.extra); }
function distSeg(x, y, s) { var dx = s[2] - s[0], dy = s[3] - s[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / l)) : 0; return Math.hypot(x - s[0] - t * dx, y - s[1] - t * dy); }
function distArco(x, y, a) { var t = Math.atan2(y - a[1], x - a[0]), T2 = 2 * PI; while (t < a[3]) t += T2; while (t > a[3] + T2) t -= T2; if (t <= a[4] + 1e-9) return Math.abs(Math.hypot(x - a[0], y - a[1]) - a[2]); return Math.min.apply(null, [a[3], a[4]].map(function (k) { return Math.hypot(x - a[0] - a[2] * Math.cos(k), y - a[1] - a[2] * Math.sin(k)); })); }
/* linea più vicina al punto, entro tol mm */
function vicina(f, x, y, tol) { var b = null, m = tol; f.el.forEach(function (e) { var d = e.arco ? distArco(x, y, e.arco) : Math.min.apply(null, e.seg.map(function (s) { return distSeg(x, y, s); })); if (d < m) { m = d; b = e; } }); return b; }
/* punto dell'elemento e dove un clic prende proprio lui e non un altro che gli passa sopra */
function presa(f, e) {
 var L = [], T3 = [0.5, 0.3, 0.7, 0.15, 0.85, 0.05, 0.95]; if (e.arco) T3.forEach(function (t) { var a = e.arco[3] + t * (e.arco[4] - e.arco[3]); L.push([e.arco[0] + e.arco[2] * Math.cos(a), e.arco[1] + e.arco[2] * Math.sin(a)]); });
 else e.seg.slice().sort(function (a, b) { return Math.hypot(b[2] - b[0], b[3] - b[1]) - Math.hypot(a[2] - a[0], a[3] - a[1]); }).forEach(function (s) { T3.forEach(function (t) { L.push([s[0] + t * (s[2] - s[0]), s[1] + t * (s[3] - s[1])]); }); });
 return L.filter(function (p) { return vicina(f, p[0], p[1], 3) === e; })[0] || L[0];
}
/* un punto dentro la zona: a metà della riga di campitura più lunga */
function mezzo(z) { var b = null, m = 0; z.poli.forEach(function (p) { campisci(p, 45, 0.7).forEach(function (l) { var d = Math.hypot(l[2] - l[0], l[3] - l[1]); if (d > m) { m = d; b = [(l[0] + l[2]) / 2, (l[1] + l[3]) / 2]; } }); }); return b; }
/* zona cliccata: una striscia più stretta di circa 10 px vince se il clic le cade vicino (tol = 5 px in mm), altrimenti non si riuscirebbe a prenderla */
function zonaClic(f, x, y, tol) {
 var b = null, m = tol; f.zone.forEach(function (z) { z.poli.forEach(function (p) {
  var a = 0, per = 0, d = Infinity; p.forEach(function (q, i) { var r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; per += Math.hypot(r[0] - q[0], r[1] - q[1]); d = Math.min(d, distSeg(x, y, [q[0], q[1], r[0], r[1]])); });
  if (Math.abs(a) / per > 2 * tol) return; if (dentro(p, x, y)) d = 0; if (d < m) { m = d; b = z; }
 }); }); return b || zonaDi(f, x, y);
}
function zonaDi(f, x, y) { return f.zone.filter(function (z) { return z.poli.some(function (p) { return dentro(p, x, y); }); })[0] || null; }

/* ================= foglio da completare ================= */
var PENNE = [['v', '01.2 Continua grossa'], ['f', '01.1 Continua fine'], ['n', '02.1 A tratti fine'], ['a', '04.1 Mista fine'], [45, 'Campitura ⟋'], [135, 'Campitura ⟍'], ['x', 'Gomma']];
function icona(k) { return '<span class="carta" style="width:36px;flex:0 0 36px;border-radius:4px"><svg viewBox="0 -4 28 8" style="display:block;width:100%">' + (typeof k === 'number' ? campisci(rett(1, -3.4, 27, 3.4), k, 2.4).map(function (l) { return F.linea([l[0], l[1]], [l[2], l[3]], 'f', [0, 0], '#4a5470', 0.3); }).join('') : k === 'x' ? '' : F.linea([1, 0], [27, 0], k, [0, 0], null, F.STILE[k].w * 1.4)) + '</svg></span>'; }
var TIPO = { v: 'continua grossa', f: 'continua fine', n: 'a tratti fine', a: 'mista fine' };
/* monta(el, { titolo, scelte: [[id, nome], ...], genera(id) → figura, onEsito(ok), nota }) */
function monta(el, o) {
 T.stile(); var st = { pen: 'v', sc: {}, ca: {}, C: null, sel: null, tipo: o.scelte[0][0], f: null, punti: { ok: 0, tot: 0 }, vista: false }, fo = h('div', { class: 'carta', style: 'cursor:pointer' }), pal = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(142px,1fr));gap:4px;margin-bottom:8px' }), q = h('div', {}), txt = h('div', { style: 'margin:0 0 8px;line-height:1.45' });
 var sel = U.selettore([['', 'Una a caso']].concat(o.scelte), '', function (v) { nuova(v); });
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: o.titolo }), h('div', { class: 'riga' }, [sel, h('button', { class: 'eb', text: 'Altra figura', onclick: function () { nuova(sel.value); } })]), txt, pal, fo, h('div', { class: 'nt', text: 'Le linee grigie sono solo possibili: alcune non ci vanno. Scegli un tipo di linea e clicca quelle giuste; con la campitura clicca le zone tagliate.' })]), h('div', { class: 'pan' }, [h('h3', { text: 'Correzione' }), q])])]));
 /* da tastiera: P passa da una linea all'altra; con la campitura, da una zona all'altra. Il nome si legge solo quando lo vede anche chi usa il mouse */
 function tappe() {
  var L = [], E = st.f.el, Z = st.f.zone, zone = typeof st.pen === 'number';
  if (!zone || st.C) E.forEach(function (e, i) { var p = presa(st.f, e); L.push([p[0], p[1], st.C || st.sc[e.id] ? e.nome : 'linea ' + (i + 1) + ' di ' + E.length]); });
  if (zone || st.C || st.pen === 'x') Z.forEach(function (z, i) { var p = mezzo(z); if (p) L.push([p[0], p[1], st.C ? z.nome : 'zona ' + (i + 1) + ' di ' + Z.length]); });
  return L;
 }
 if (g.DISEGNI) g.DISEGNI.mira(fo, { nome: 'Disegno da completare', passo: 1, grande: 5, punti: tappe, da: function () { var L = tappe(); return L.length ? L[0].slice(0, 2) : [0, 0]; }, dillo: function (p) { var n = g.DISEGNI.num, b = st.f.box; return n(p[0] - b[0]) + ' da sinistra, ' + n(p[1] - b[1]) + ' dal basso'; }, tasti: function () { return 'P = ' + (typeof st.pen === 'number' ? 'zona successiva' : 'linea successiva') + ' · Invio = clic · frecce = 1 mm (Maiusc = 5)'; } });
 function nuova(t) { st.tipo = t || U.pick(o.scelte)[0]; st.f = o.genera(st.tipo); st.sc = {}; st.ca = {}; st.C = null; st.sel = null; st.vista = false; upd(); }
 fo.addEventListener('click', function (ev) {
  var svg = fo.querySelector('svg'), m = svg.getScreenCTM(); if (!m) return; var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; p = p.matrixTransform(m.inverse()); var x = p.x, y = -p.y, tol = 13 / m.a, e = vicina(st.f, x, y, tol), z = zonaClic(st.f, x, y, 5 / m.a);
  if (st.C) { st.sel = e ? e.id : z ? 'z:' + z.id : null; upd(); return; }
  if (typeof st.pen === 'number') { if (!z) return; if (st.ca[z.id] === st.pen) delete st.ca[z.id]; else st.ca[z.id] = st.pen; st.sel = null; }
  else if (st.pen === 'x') { if (e && st.sc[e.id]) delete st.sc[e.id]; else if (z) delete st.ca[z.id]; st.sel = null; }
  else { if (!e) return; if (st.sc[e.id] === st.pen) { delete st.sc[e.id]; st.sel = null; } else { st.sc[e.id] = st.pen; st.sel = e.id; } }
  upd();
 });
 function verifica() { st.C = correggi(st.f, st.sc, st.ca); st.sel = null; st.punti.tot++; if (st.C.ok) st.punti.ok++; if (o.onEsito) o.onEsito(st.C.ok); upd(); }
 function upd() {
  var S = soluzione(st.f); txt.textContent = st.f.testo;
  fo.innerHTML = st.vista ? svgDi(st.f, S.sc, S.ca) : svgDi(st.f, st.sc, st.ca, { fantasma: !st.C, C: st.C, sel: st.sel });
  pal.innerHTML = ''; PENNE.forEach(function (p) { pal.appendChild(h('button', { class: 'eb' + (st.pen === p[0] ? ' on' : ''), style: 'display:flex;align-items:center;gap:7px;text-align:left;margin:0;padding:5px 7px;font-size:13px', html: icona(p[0]) + '<span>' + p[1] + '</span>', onclick: function () { st.pen = p[0]; st.sel = null; upd(); } })); });
  q.innerHTML = '';
  if (!st.C) {
   var e = st.sel && st.f.el.filter(function (x) { return x.id === st.sel; })[0]; q.appendChild(h('div', { class: 'nt', style: 'color:var(--tx);min-height:20px', 'data-annuncia': '', text: e ? e.nome + ': ' + TIPO[st.sc[e.id]] : '' }));
   var b = h('button', { class: 'eb prim', style: 'margin-top:8px', text: 'Verifica', onclick: function () { if (Object.keys(st.sc).length) verifica(); } }); b.disabled = !Object.keys(st.sc).length; q.appendChild(b);
  } else {
   var C = st.C, com = []; C.el.forEach(function (r) { if (r.ok) return; com.push(r.e.nome + ': ' + (r.e.t ? TIPO[r.e.t] + (r.dato ? ', non ' + TIPO[r.dato] : ' (mancava)') : 'non va tracciata') + '. Perché: ' + r.e.perche + '.'); });
   C.zone.forEach(function (r) { if (!r.ok) com.push(r.z.nome + ': ' + r.motivo + '. Perché: ' + (r.motivo.indexOf('stesso') === 0 ? 'è lo stesso pezzo' : r.z.perche) + '.'); }); C.uguali.forEach(function (c) { com.push('I pezzi che si toccano (' + c.join(' e ') + ') hanno la stessa campitura: va cambiata inclinazione.'); });
   q.appendChild(h('div', { class: 'fbk ' + (C.ok ? 'si' : 'no'), text: C.ok ? '✅ Disegno giusto' : '❌ ' + com.length + (com.length === 1 ? ' cosa da correggere (in rosso)' : ' cose da correggere (in rosso)') }));
   if (com.length) q.appendChild(h('ul', { class: 'com' }, com.map(function (t) { return h('li', { text: t }); })));
   var id = st.sel || '', w = id.indexOf('z:') === 0 ? st.f.zone.filter(function (z) { return 'z:' + z.id === id; })[0] : st.f.el.filter(function (x) { return x.id === id; })[0];
   q.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: w ? w.nome + ': ' + w.perche + '.' : 'Clicca una linea o una zona per leggere il motivo.' }));
   q.appendChild(h('button', { class: 'eb', text: st.vista ? 'Torna al tuo disegno' : 'Mostra il disegno giusto', onclick: function () { st.vista = !st.vista; upd(); } }));
   if (!C.ok) q.appendChild(h('button', { class: 'eb', text: 'Correggi il tuo', onclick: function () { st.C = null; st.vista = false; st.sel = null; upd(); } }));
  }
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb', text: '🖨 Stampa la tavola (1:1)', onclick: function () { if (!stampa(st.f)) q.appendChild(h('div', { class: 'err', text: 'Il browser ha bloccato la finestra di stampa.' })); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
  if (o.nota) q.appendChild(h('div', { class: 'nt', text: o.nota }));
 }
 nuova('');
}
/* prima pagina: solo le parti già date e l'asse; seconda pagina: soluzione */
function stampa(f) {
 var win = g.open('', '_blank'); if (!win) return false; var m = 7, w = f.box[2] - f.box[0] + 2 * m, a = f.box[3] - f.box[1] + 2 * m, mm = 'style="width:' + w + 'mm;height:' + a + 'mm"', S = soluzione(f), solo = {}; if (S.sc.asse) solo.asse = 'a';
 win.document.write('<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>Tavola – ' + U.esc(f.nome) + '</title><style>@page{size:A4;margin:12mm}body{font:4mm/1.45 system-ui,sans-serif;color:#111;margin:0}section{break-after:page}section:last-child{break-after:auto}h1{font-size:5mm;margin:0 0 2mm}svg{display:block;margin:6mm auto}</style></head><body>' +
  '<section><h1>' + U.esc(f.nome) + ' – scala 1:1</h1><div>' + U.esc(f.testo) + ' Completa il disegno a mano: linee grosse, fini, assi e campitura. Stampa al 100 %.</div>' + svgDi(f, solo, {}, { extra: mm }) + '</section><section><h1>Soluzione</h1>' + svgDi(f, S.sc, S.ca, { extra: mm }) + '<ul>' + f.el.filter(function (e) { return e.t && e.id !== 'asse'; }).map(function (e) { return '<li>' + U.esc(e.nome + ': ' + TIPO[e.t]) + '</li>'; }).join('') + '</ul></section></body></html>');
 win.document.close(); win.focus(); setTimeout(function () { win.print(); }, 300); return true;
}

g.DisFilett = { zonaClic: zonaClic, PASSO: PASSO, FINI: FINI, Y5710: Y5710, metrica: metrica, CASI: CASI, TIPO: TIPO, PERCHE: PERCHE, due: due, rett: rett, specchia: specchia, punta: punta, contorno: contorno, onda: onda, gira: gira, campisci: campisci, dentro: dentro, correggi: correggi, soluzione: soluzione, svgDi: svgDi, vicina: vicina, zonaDi: zonaDi, presa: presa, mezzo: mezzo, monta: monta, stampa: stampa };
if (typeof module !== 'undefined') module.exports = g.DisFilett;
})(typeof window !== 'undefined' ? window : globalThis);
