/* Disegno tecnico · Blocco 14: linguette e chiavette (DisCaletta). Dimensioni dalle tabelle 10.2b, 10.3b e 10.1b del libro
 * (UNI 6604, UNI 6606, UNI 6607: norme ritirate, ma sono quelle citate nelle prove). Intervalli di diametro: oltre il primo valore, fino al secondo compreso.
 * gruppo(par) costruisce albero, linguetta e mozzo in 3D nel formato di DisInsiemi, da cui si calcolano le sezioni. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null, S = g.DisSolidi || req('../core/solidi.js'), D = g.DisInsiemi || req('../b11/insiemi.js');
var X = [1, 0, 0], Y = [0, 1, 0], b = S.scatola, cil = S.cilindro, u = S.unione, m = S.meno;
/* oltre d0 fino a d1, b, h, Lmin, Lmax, t1 albero, t2 mozzo della linguetta, t2 della chiavetta */
var LING = [[6, 8, 2, 2, 6, 20, 1.2, 1, 0.5], [8, 10, 3, 3, 6, 36, 1.8, 1.4, 0.9], [10, 12, 4, 4, 8, 45, 2.5, 1.8, 1.2], [12, 17, 5, 5, 10, 56, 3, 2.3, 1.7], [17, 22, 6, 6, 14, 70, 3.5, 2.8, 2.2], [22, 30, 8, 7, 18, 90, 4, 3.3, 2.4], [30, 38, 10, 8, 22, 110, 5, 3.3, 2.4], [38, 44, 12, 8, 28, 140, 5, 3.3, 2.4], [44, 50, 14, 9, 36, 160, 5.5, 3.8, 2.9], [50, 58, 16, 10, 45, 180, 6, 4.3, 3.4], [58, 65, 18, 11, 50, 200, 7, 4.4, 3.4], [65, 75, 20, 12, 56, 220, 7.5, 4.9, 3.9], [75, 85, 22, 14, 63, 250, 9, 5.4, 4.4], [85, 95, 25, 14, 70, 280, 9, 5.4, 4.4]];
/* linguette a disco, serie 1 (trasmissione di momento): oltre d0 fino a d1, b, h1, D, t1, t2 */
var DISCO = [[8, 10, 3, 5, 13, 3.8, 1.4], [10, 12, 3, 6.5, 16, 5.3, 1.4], [12, 14, 4, 6.5, 16, 5, 1.8], [14, 16, 4, 7.5, 19, 6, 1.8], [16, 18, 5, 6.5, 16, 4.5, 2.3], [18, 20, 5, 7.5, 19, 5.5, 2.3], [20, 22, 5, 9, 22, 7, 2.3], [22, 25, 6, 9, 22, 6.5, 2.8], [25, 28, 6, 10, 25, 7.5, 2.8], [28, 32, 8, 11, 28, 8, 3.3], [32, 38, 10, 13, 32, 10, 3.3]];
var LUNGHE = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63, 70, 80, 90, 100, 110, 125, 140, 160, 180, 200, 220, 250, 280];
function riga(T, d) { return T.filter(function (r) { return d > r[0] && d <= r[1]; })[0] || null; }
function linguetta(d) { var r = riga(LING, d); return r && { b: r[2], h: r[3], Lmin: r[4], Lmax: r[5], t1: r[6], t2: r[7], t2ch: r[8], tol: d <= 22 ? 0.1 : 0.2 }; }
function disco(d) { var r = riga(DISCO, d); return r && { b: r[2], h: r[3], D: r[4], t1: r[5], t2: r[6] }; }
/* la più lunga della serie che lascia almeno margine mm per parte dentro il mozzo */
function lunghezza(q, Lm, margine) { return LUNGHE.filter(function (L) { return L >= q.Lmin && L <= q.Lmax && L <= Lm - 2 * margine; }).pop() || null; }

/* ---- solidi ---- */
/* cava dell'albero: tipo A (fresa a bottone), B (fresa a disco, larga L nel tratto utile), disco, aperta; zb = fondo */
function cava(t, p, alt) { alt = alt || 40; var zb = p.d / 2 - p.t1, rf = p.rf || 15; function ruota(x, r) { return cil([x, -p.b / 2, zb + r], Y, r, p.b, { senzaAsse: true }); }
 if (t === 'disco') return ruota(p.x0 + p.L / 2, p.D / 2); if (t === 'A') return D.tonda(p.x0, p.L, p.b, zb, alt); if (t === 'aperta') return u(b(p.x0, -p.b / 2, zb, p.fine - p.x0 + 2, p.b, alt), ruota(p.x0, rf));
 if (t === 'spianatura') return b(p.x0 - 1, -p.d, Math.sqrt(p.d * p.d / 4 - p.b * p.b / 4), p.L + 2, 2 * p.d, alt); if (t === 'niente') return null; return u(b(p.x0, -p.b / 2, zb, p.L, p.b, alt), ruota(p.x0, rf), ruota(p.x0 + p.L, rf)); }
function albero(t, p) { var s = u(cil([-0.8 * p.d, 0, 0], X, p.d / 2 + 5, 0.8 * p.d), cil([0, 0, 0], X, p.d / 2, p.fine)), c = cava(t, p); return c ? m(s, c) : s; }
function chiave(t, p) { // linguetta o chiavetta; largh = larghezza vera, se diversa dalla cava
 var w = p.largh || p.b, zb = p.d / 2 - p.t1; if (t === 'disco') return S.inter(cil([p.x0 + p.L / 2, -w / 2, zb + p.D / 2], Y, p.D / 2, w), b(p.x0 - 1, -w, zb - 1, p.L + 2, 2 * w, p.h + 1)); if (t === 'A') return D.tonda(p.x0, p.L, w, zb + (p.alza || 0), p.h);
 if (t === 'spianatura') return b(p.x0, -w / 2, Math.sqrt(p.d * p.d / 4 - p.b * p.b / 4), p.L, w, p.h); if (t === 'niente') return m(b(p.x0, -w / 2, 0, p.L, w, p.d / 2 + p.h), cil([p.x0 - 1, 0, 0], X, p.d / 2, p.L + 2)); return b(p.x0, -w / 2, zb + (p.alza || 0), p.L, w, p.h); }
function mozzo(p) { var s = [cil([0, 0, 0], X, p.R, p.Lm), cil([-1, 0, 0], X, p.d / 2, p.Lm + 2)], z = p.d / 2 + p.t2; if (p.cavaMozzo === 'cieca') s.push(b(p.x0 - 1, -p.b / 2, 0, p.L + 2, p.b, z)); else if (p.cavaMozzo !== 'niente') s.push(b(-1, -p.b / 2, 0, p.Lm + 2, p.b, z)); return m.apply(null, s); }
/* p: { tipo, d, Lm, b, h, L, t1, t2, D } → gruppo nel formato di DisInsiemi */
var conta = 0;
function completa(q) { var p = Object.assign({}, q); if (p.tipo === 'disco') p.L = 2 * Math.sqrt(p.D * p.D / 4 - Math.pow(p.D / 2 - p.h, 2)); p.x0 = p.x0 === undefined ? (p.Lm - p.L) / 2 : p.x0; p.fine = p.fine || p.Lm - 2; p.R = p.R || Math.round(p.d / 2 + p.t2 + 0.3 * p.d + 3); return p; }
function gruppo(q) {
 var p = completa(q), sotto = p.tipo === 'spianatura' ? Math.sqrt(p.d * p.d / 4 - p.b * p.b / 4) : p.tipo === 'niente' ? p.d / 2 : p.d / 2 - p.t1, est = p.tipo === 'B' ? Math.sqrt(Math.max(0, 225 - Math.pow(15 - p.t1, 2))) : 0, dd = p.tipo === 'disco' ? p.D / 2 - p.L / 2 : 0;
 var I = { id: 'cal' + (++conta), nome: '', scopo: '', base: 'albero', p: p, aperti: p.tipo === 'niente' || p.senzaFinestra ? undefined : { albero: [{ x0: Math.max(0.6, p.x0 - est - dd - 2.5), x1: Math.min(p.fine - 0.6, p.x0 + p.L + est + dd + 2.5), z0: sotto - 3.5 }] },
  pezzi: [{ id: 'albero', nome: 'Albero', intero: 'albero pieno', via: [0, 0, 0], fa: function () { return albero(p.tipo, p); } }, { id: 'linguetta', nome: 'Linguetta', intero: 'linguetta', via: [0, 0, 40], fa: function () { return chiave(p.tipo, p); } }, { id: 'mozzo', nome: 'Mozzo', via: [60, 0, 0], fa: function () { return mozzo(p); } }] };
 I.pezzi.forEach(function (z) { z.copie = [0]; z.q = 1; }); return I;
}
var TR = { albero: { ang: 45, passo: 3 }, mozzo: { ang: 135, passo: 3 }, linguetta: { ang: 45, passo: 1.3 } };
function lunga(I, o) { o = Object.assign({}, o); o.tr = Object.assign({}, TR, o.tr); return D.sezione(I, o); }
/* sezione trasversale a metà linguetta; o.solo = nomi, o.interi = { linguetta: true } per lasciarla bianca (errore) */
function traversa(I, o) { o = o || {}; var p = I.p, x = p.x0 + p.L / 2; return S.vista(I.pezzi.filter(function (z) { return !o.solo || o.solo.indexOf(z.id) >= 0; }).map(function (z) { return { solido: D.solidi(I, z)[0], nome: z.id, intero: !!(o.interi && o.interi[z.id]), tratteggio: (o.tr && o.tr[z.id]) || TR[z.id] }; }), 'C', { sezione: { tratti: [[null, null, x]] }, soloVisibili: true }); }

g.DisCaletta = { LING: LING, DISCO: DISCO, LUNGHE: LUNGHE, linguetta: linguetta, disco: disco, lunghezza: lunghezza, cava: cava, albero: albero, chiave: chiave, mozzo: mozzo, completa: completa, gruppo: gruppo, lunga: lunga, traversa: traversa, TR: TR };
if (typeof module !== 'undefined') module.exports = g.DisCaletta;
})(typeof window !== 'undefined' ? window : globalThis);
