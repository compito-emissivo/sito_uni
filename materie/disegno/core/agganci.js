/* Disegno tecnico · agganci (DisAgganci): i punti notevoli di un disegno a cui si attacca il puntatore, calcolati dalle linee e non letti dai pixel.
 *  punti(nuovi, altri) → [{ p: [x, y], tipo, fine }]: estremi, centri, quarti di cerchio e incroci degli elementi nuovi tra loro e con gli altri;
 *    fine = incrocio trovato con una linea di costruzione (t: 'f'), cioè un punto cercato apposta
 *  vicino(L, q, r) → il punto più vicino a q entro r, oppure null
 *  piede(E, q, r) → il punto più vicino a q sopra una linea qualsiasi (per prendere un punto a piacere di una curva), oppure null
 * Elementi: { k: 'l', a, b } segmento, { k: 'c', c, r, a0, a1 } arco, { k: 's', L } spezzata fitta (curva). Prove in tests/curve_disegno_test.js. */
(function (g) {
'use strict';
var T2 = 2 * Math.PI, TOL = 0.02, NOMI = { estremo: 'estremo', centro: 'centro', incrocio: 'incrocio', quarto: 'quarto di cerchio', griglia: '', linea: 'sulla linea' }, PRIMA = { estremo: 0, centro: 1, incrocio: 2, quarto: 3 };
function su(e, t) { if (e.a1 - e.a0 > T2 - 1e-3) return true; var k = 0.02 / Math.max(e.r, 0.1); while (t < e.a0 - k) t += T2; while (t > e.a0 + T2 - k) t -= T2; return t <= e.a1 + k; }
function pa(e, t) { return [e.c[0] + e.r * Math.cos(t), e.c[1] + e.r * Math.sin(t)]; }
/* segmento ∩ segmento */
function ll(a, b, c, d, o) {
 var ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - c[0], vy = d[1] - c[1], D = ux * vy - uy * vx, lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy); if (Math.abs(D) < 1e-6 * lu * lv || !lu || !lv) return;
 var wx = c[0] - a[0], wy = c[1] - a[1], s = (wx * vy - wy * vx) / D, t = (wx * uy - wy * ux) / D; if (s > -TOL / lu && s < 1 + TOL / lu && t > -TOL / lv && t < 1 + TOL / lv) o.push([a[0] + s * ux, a[1] + s * uy]);
}
/* segmento ∩ arco (anche tangente) */
function lc(a, b, e, o) {
 var ux = b[0] - a[0], uy = b[1] - a[1], L = Math.hypot(ux, uy); if (L < 1e-9) return; ux /= L; uy /= L; var wx = e.c[0] - a[0], wy = e.c[1] - a[1], m = wx * ux + wy * uy, d = Math.abs(wx * uy - wy * ux); if (d > e.r + TOL / 4) return;
 var q = Math.sqrt(Math.max(0, e.r * e.r - d * d)); (q < 0.01 ? [m] : [m - q, m + q]).forEach(function (s) { if (s < -TOL || s > L + TOL) return; var p = [a[0] + s * ux, a[1] + s * uy]; if (su(e, Math.atan2(p[1] - e.c[1], p[0] - e.c[0]))) o.push(p); });
}
function cc(e, f, o) {
 var dx = f.c[0] - e.c[0], dy = f.c[1] - e.c[1], d = Math.hypot(dx, dy); if (d < 1e-6 || d > e.r + f.r + TOL / 4 || d < Math.abs(e.r - f.r) - TOL / 4) return;
 var m = (d * d + e.r * e.r - f.r * f.r) / (2 * d), q = Math.sqrt(Math.max(0, e.r * e.r - m * m)); (q < 0.01 ? [0] : [-q, q]).forEach(function (s) { var p = [e.c[0] + (m * dx - s * dy) / d, e.c[1] + (m * dy + s * dx) / d]; if (su(e, Math.atan2(p[1] - e.c[1], p[0] - e.c[0])) && su(f, Math.atan2(p[1] - f.c[1], p[0] - f.c[0]))) o.push(p); });
}
function riquadro(e) {
 if (e._q) return e._q; var P = e.k === 'l' ? [e.a, e.b] : e.k === 'c' ? [[e.c[0] - e.r, e.c[1] - e.r], [e.c[0] + e.r, e.c[1] + e.r]] : e.L, q = [Infinity, Infinity, -Infinity, -Infinity];
 P.forEach(function (p) { q[0] = Math.min(q[0], p[0]); q[1] = Math.min(q[1], p[1]); q[2] = Math.max(q[2], p[0]); q[3] = Math.max(q[3], p[1]); }); return (e._q = q);
}
function incroci(e, f) {
 var a = riquadro(e), b = riquadro(f), o = []; if (a[0] > b[2] + TOL || b[0] > a[2] + TOL || a[1] > b[3] + TOL || b[1] > a[3] + TOL) return o;
 if (e.k === 's' && f.k === 's') return o; // due curve: l'incrocio si segna con i punti
 if (e.k === 's') return incroci(f, e);
 if (f.k === 's') { for (var i = 1; i < f.L.length; i++) if (e.k === 'l') ll(e.a, e.b, f.L[i - 1], f.L[i], o); else lc(f.L[i - 1], f.L[i], e, o); return o; }
 if (e.k === 'l' && f.k === 'l') ll(e.a, e.b, f.a, f.b, o); else if (e.k === 'c' && f.k === 'c') cc(e, f, o); else if (e.k === 'l') lc(e.a, e.b, f, o); else lc(f.a, f.b, e, o); return o;
}
function punti(nuovi, altri) {
 var o = [], G = {};
 function metti(p, tipo, fine) { // un punto solo per posto: vince il nome più utile; fine = c'è di mezzo una linea di costruzione
  var i = Math.round(p[0] * 20), j = Math.round(p[1] * 20); for (var a = i - 1; a <= i + 1; a++) for (var b = j - 1; b <= j + 1; b++) { var q = G[a + ',' + b]; if (q && Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < 0.05) { if (PRIMA[tipo] < PRIMA[q.tipo]) { q.tipo = tipo; q.p = p; } if (fine) q.fine = true; return; } }
  o.push(G[i + ',' + j] = { p: p, tipo: tipo, fine: !!fine });
 }
 nuovi.forEach(function (e, i) {
  if (e.k === 'l') { metti(e.a, 'estremo'); metti(e.b, 'estremo'); }
  else if (e.k === 'c') { metti(e.c, 'centro'); if (e.a1 - e.a0 < T2 - 1e-3) { metti(pa(e, e.a0), 'estremo'); metti(pa(e, e.a1), 'estremo'); } [0, 1, 2, 3].forEach(function (k) { if (su(e, k * Math.PI / 2)) metti(pa(e, k * Math.PI / 2), 'quarto'); }); }
  else if (e.L.length) { metti(e.L[0], 'estremo'); metti(e.L[e.L.length - 1], 'estremo'); }
  for (var j = 0; j < i; j++) incroci(e, nuovi[j]).forEach(function (p) { metti(p, 'incrocio', e.t === 'f' || nuovi[j].t === 'f'); }); (altri || []).forEach(function (f) { incroci(e, f).forEach(function (p) { metti(p, 'incrocio', e.t === 'f'); }); });
 });
 return o;
}
function vicino(L, q, r) { var m = r, k = null; L.forEach(function (x) { var d = Math.hypot(x.p[0] - q[0], x.p[1] - q[1]); if (d < m) { m = d; k = x; } }); return k; }
function sulSegmento(q, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l)) : 0; return [a[0] + t * dx, a[1] + t * dy]; }
function piede(E, q, r) {
 var m = r, k = null; function prova(p) { var d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < m) { m = d; k = p; } }
 E.forEach(function (e) { var b = riquadro(e); if (q[0] < b[0] - m || q[0] > b[2] + m || q[1] < b[1] - m || q[1] > b[3] + m) return; if (e.k === 'l') prova(sulSegmento(q, e.a, e.b)); else if (e.k === 'c') { var t = Math.atan2(q[1] - e.c[1], q[0] - e.c[0]); if (su(e, t)) prova(pa(e, t)); } else for (var i = 1; i < e.L.length; i++) prova(sulSegmento(q, e.L[i - 1], e.L[i])); });
 return k ? { p: k, tipo: 'linea' } : null;
}
g.DisAgganci = { punti: punti, vicino: vicino, piede: piede, incroci: incroci, NOMI: NOMI };
if (typeof module !== 'undefined') module.exports = g.DisAgganci;
})(typeof window !== 'undefined' ? window : globalThis);
