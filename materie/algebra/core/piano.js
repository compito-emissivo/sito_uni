/* AlgPiano: il piano R² dei laboratori di algebra, gemello di AlgSpazio (stessi nomi e stessi modi), disegnato sul canvas di Lab.scena.
 *   var V = AlgPiano.vista({nome, E: 5, oggetti: function (V) { return [...]; }, maniglie: function (V) { return [...]; }, descrivi: function () {...}});
 *   figura.appendChild(V.el); ... V.ridisegna();
 * Oggetti (punti [x, y] in numeri, c = colore '#rrggbb', s = scritta, tr: true = tratteggiato):
 *   {t:'punto', p, c, s, r, piede: true (tratteggi fino agli assi), cavo, forte}     {t:'vettore', a: origine, v, c, s, sp, tr, alfa, meta}
 *   {t:'segmento', a, b, c, s, sp, tr, alfa}   {t:'retta', p, v, c, s, sp, tr, alfa}  {t:'poligono', v: [vertici], c, alfa, s, bordo: false}
 *   {t:'linea', v: [punti], c, sp, tr, chiusa, riempi: alfa, s}                        curva per punti (cerchi, immagini di curve)
 *   {t:'griglia', o, u, w, c, alfa, sp, lim}   le rette o + i·u + λw e o + λu + j·w: tutte quelle che si vedono, oppure con |i|, |j| ≤ lim
 *   {t:'tutto', c, alfa}   tutto il piano       {t:'angolo', o, u, w, r, c, s, giro: true}  con giro va da u a w in senso antiorario, anche oltre 180°
 *   {t:'retto', o, u, w, l, c}                  {t:'scritta', p, s, c}
 * Maniglie: {id, nome, p, metti(p), passo: 1, lim, valore}, oppure con su: {p, v} (sta su una retta: metti(t)), o con sul: {u, w} e ab: [a, b] (il punto au + bw: metti([a, b])). fine(id): lo spostamento è finito.
 * Il fondo si trascina, la rotella ingrandisce (dopo un clic), 0 rimette la vista iniziale; clic(p): clic in un punto senza trascinare.
 * Provato in tests/piano_algebra_test.js. */
(function (g) {
'use strict';
var L = g.Lab || {}, Z = g.AlgSpazio || (typeof require !== 'undefined' ? require('./spazio.js') : null), Q = Z._comune, rgb = Q.rgb, mista = Q.mista, css = Q.css, limita = Q.limita, PI = Math.PI;
var ORO = '#ffd24a', BIANCO = [255, 255, 255], FONDO = [13, 19, 42], SCURO = [8, 12, 28];

function som(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
function dif(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
function per(a, k) { return [a[0] * k, a[1] * k]; }
function sca(a, b) { return a[0] * b[0] + a[1] * b[1]; }
function det(a, b) { return a[0] * b[1] - a[1] * b[0]; }
function lun(a) { return Math.hypot(a[0], a[1]); }
function ver(a) { var l = lun(a); return l < 1e-12 ? [0, 0] : per(a, 1 / l); }
function tra(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }

/* ---------------------------------------------------------------- camera, quadretti, tagli */
/* st = {zoom, c: punto al centro}; E = mezzo lato mostrato: il quadrato [−E, E]² sta sempre tutto nella figura */
function camera(st, W, H, E) {
 var k = st.zoom * Math.min(W, H) / (2.2 * E), c = st.c || [0, 0];
 return { k: k, c: c, px: function (p) { return [W / 2 + k * (p[0] - c[0]), H / 2 - k * (p[1] - c[1])]; }, inv: function (X, Y) { return [c[0] + (X - W / 2) / k, c[1] + (H / 2 - Y) / k]; } };
}
/* lato dei quadretti: il più piccolo fra 1, 2, 5 × 10ⁿ che sullo schermo misura almeno "min" */
function quadretto(k, min) { var e = Math.pow(10, Math.floor(Math.log10(min / k))), i, L0 = [1, 2, 5, 10]; for (i = 0; i < 4; i++) if (L0[i] * e * k >= min - 1e-9) return parseFloat((L0[i] * e).toPrecision(3)); return 10 * e; }
/* tratto della retta p + tv dentro il rettangolo [x0, y0, x1, y1]: [t0, t1] oppure null */
function tagliaRetta(p, v, R) {
 var a = -Infinity, b = Infinity, i; for (i = 0; i < 2; i++) { if (Math.abs(v[i]) < 1e-12) { if (p[i] < R[i] || p[i] > R[i + 2]) return null; } else { var s = (R[i] - p[i]) / v[i], t = (R[i + 2] - p[i]) / v[i]; a = Math.max(a, Math.min(s, t)); b = Math.min(b, Math.max(s, t)); } }
 return a < b && isFinite(a) && isFinite(b) ? [a, b] : null;
}
/* rette o + i·u + λw che attraversano il rettangolo: gli interi i (al massimo "tanti") */
function filari(o, u, w, R, tanti) {
 var n = [-w[1], w[0]], d = sca(n, u); if (Math.abs(d) < 1e-9 * (lun(u) * lun(w) + 1e-30)) return lun(w) < 1e-12 ? [] : [0];
 var V = [[R[0], R[1]], [R[2], R[1]], [R[2], R[3]], [R[0], R[3]]].map(function (p) { return sca(n, dif(p, o)) / d; }), a = Math.ceil(Math.min.apply(null, V) - 1e-9), b = Math.floor(Math.max.apply(null, V) + 1e-9), I = [], i;
 if (b - a + 1 > (tanti || 80)) return []; for (i = a; i <= b; i++) I.push(i); return I;
}
/* angolo antiorario da u a w, in [0, 2π[; senza giro quello tra i due vettori, in [0, π], con il suo verso */
function apertura(u, w, giro) { var a = Math.atan2(det(u, w), sca(u, w)); if (giro && a < -1e-12) a += 2 * PI; return a; }
function arco(o, u, w, r, giro) { var a0 = Math.atan2(u[1], u[0]), a = apertura(u, w, giro), n = Math.max(6, Math.ceil(Math.abs(a) / 0.09)), P = [], i; for (i = 0; i <= n; i++) P.push([o[0] + r * Math.cos(a0 + a * i / n), o[1] + r * Math.sin(a0 + a * i / n)]); return { punti: P, a: a, a0: a0, medio: [o[0] + r * Math.cos(a0 + a / 2), o[1] + r * Math.sin(a0 + a / 2)] }; }
/* punti dell'immagine di una curva per punti: f(p) → p */
function cerchio(c, r, n) { var P = [], i; n = n || 72; for (i = 0; i < n; i++) P.push([c[0] + r * Math.cos(2 * PI * i / n), c[1] + r * Math.sin(2 * PI * i / n)]); return P; }

/* ---------------------------------------------------------------- pennelli: P = {x, K, R: rettangolo visibile, eti, ost} */
function traccia(P, V, chiusa) { var x = P.x; x.beginPath(); V.forEach(function (p, i) { var q = P.K.px(p); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); if (chiusa) x.closePath(); }
function tratto(P, V, o, c, sp, chiusa) {
 var x = P.x; x.save(); if (o.alfa !== undefined) x.globalAlpha = o.alfa; x.lineCap = o.tr ? 'butt' : 'round'; x.lineJoin = 'round';
 if (!o.sottile && !o.tr) { traccia(P, V, chiusa); x.strokeStyle = css(SCURO, 0.6); x.lineWidth = sp + 3.4; x.stroke(); }
 if (o.tr) x.setLineDash(o.tr === true ? [9, 6] : o.tr); traccia(P, V, chiusa); x.strokeStyle = css(c); x.lineWidth = sp; x.stroke(); x.restore();
}
function ostacoli(P, a, b) { var p = P.K.px(a), q = P.K.px(b), n = Math.min(60, Math.max(2, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 16))), i; for (i = 0; i <= n; i++) P.ost.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]); }
function scrivi(P, o, id, a, gap, pri, extra) { if (!o.s) return; var e = { id: id + (o.id || o.s), a: a, s: o.s, c: rgb(o.c || '#eef1fb'), gap: gap, pri: pri, d: o.d }; for (var k in extra || {}) e[k] = extra[k]; P.eti.push(e); }
var STRATO = { tutto: 0, poligono: 1, griglia: 2, linea: 3, retta: 3, segmento: 3, angolo: 4, retto: 4, vettore: 5, punto: 6, scritta: 7 };
var FAI = {
 tutto: function (o, P) { var a = P.K.px([P.R[0], P.R[1]]), b = P.K.px([P.R[2], P.R[3]]); P.x.fillStyle = css(rgb(o.c), o.alfa || 0.16); P.x.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); },
 poligono: function (o, P) {
  var c = rgb(o.c || '#7d8cff'); traccia(P, o.v, true); P.x.fillStyle = css(c, o.alfa === undefined ? 0.3 : o.alfa); P.x.fill(); if (o.bordo !== false) tratto(P, o.v, { sottile: true, tr: o.tr }, mista(c, BIANCO, 0.2), o.sp || 1.8, true);
  scrivi(P, o, 'g', [per(o.v.reduce(som, [0, 0]), 1 / o.v.length)], 0, 3, { centro: true });
 },
 griglia: function (o, P) {
  var c = rgb(o.c || '#4ad2ff'), x = P.x, O = o.o || [0, 0]; x.save(); x.strokeStyle = css(c, o.alfa === undefined ? 0.5 : o.alfa); x.lineWidth = o.sp || 1.2;
  [[o.u, o.w], [o.w, o.u]].forEach(function (d) {
   if (lun(d[1]) < 1e-9) return; filari(O, d[0], d[1], P.R, 160).forEach(function (i) {
    if (o.lim && Math.abs(i) > o.lim) return; var p = som(O, per(d[0], i)), t = o.lim ? [-o.lim, o.lim] : tagliaRetta(p, d[1], P.R); if (!t) return; var a = P.K.px(som(p, per(d[1], t[0]))), b = P.K.px(som(p, per(d[1], t[1]))); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
   });
  }); x.restore();
 },
 linea: function (o, P) {
  var c = rgb(o.c || '#4ad2ff'), i; if (o.riempi) { traccia(P, o.v, true); P.x.fillStyle = css(c, o.riempi); P.x.fill(); } tratto(P, o.v, o, c, o.sp || 2.6, o.chiusa); for (i = 0; i < o.v.length; i += Math.max(1, Math.floor(o.v.length / 40))) P.ost.push(P.K.px(o.v[i]));
  var n = o.v.length; scrivi(P, o, 'l', [o.v[Math.floor(n * 0.12)], o.v[Math.floor(n * 0.38)], o.v[Math.floor(n * 0.62)], o.v[Math.floor(n * 0.88)]], 8, 1);
 },
 retta: function (o, P) {
  var t = tagliaRetta(o.p, o.v, P.R), c = rgb(o.c || '#4ad2ff'); if (!t) return; var a = som(o.p, per(o.v, t[0])), b = som(o.p, per(o.v, t[1])); tratto(P, [a, b], o, c, o.sp || 3); ostacoli(P, a, b); scrivi(P, o, 'r', [tra(a, b, 0.88), tra(a, b, 0.12), tra(a, b, 0.74), tra(a, b, 0.26)], 8, 1);
 },
 segmento: function (o, P) { tratto(P, [o.a, o.b], o, rgb(o.c || '#eef1fb'), o.sp || 2.6); if (!o.sottile) ostacoli(P, o.a, o.b); scrivi(P, o, 's', [tra(o.a, o.b, 0.5), tra(o.a, o.b, 0.32), tra(o.a, o.b, 0.68)], 7, 1); },
 angolo: function (o, P) {
  var r = o.r || 34 / P.K.k, A = arco(o.o, o.u, o.w, r, o.giro), c = rgb(o.c || ORO), x = P.x; if (Math.abs(A.a) < 1e-4) return; traccia(P, [o.o].concat(A.punti), true); x.fillStyle = css(c, 0.25); x.fill(); tratto(P, A.punti, { sottile: true }, c, 2.4);
  if (o.giro) { var q = A.punti, n = q.length, a = P.K.px(q[n - 1]), d = P.K.px(q[n - 2]), l = Math.hypot(a[0] - d[0], a[1] - d[1]) || 1; punta(x, a, [(a[0] - d[0]) / l, (a[1] - d[1]) / l], 9, css(c)); }
  scrivi(P, o, 'a', [som(o.o, per(dif(A.medio, o.o), 1.04))], 5, 1);
 },
 retto: function (o, P) { var l = o.l || 13 / P.K.k, u = per(ver(o.u), l), w = per(ver(o.w), l); tratto(P, [som(o.o, u), som(som(o.o, u), w), som(o.o, w)], { sottile: true }, rgb(o.c || '#eef1fb'), 2); },
 vettore: function (o, P) {
  var a = o.a || [0, 0], b = som(a, o.v), c = rgb(o.c || ORO), sp = o.sp || 4, p = P.K.px(a), q = P.K.px(b), l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = P.x;
  if (l < 1) { FAI.punto({ p: a, c: o.c, r: 5, s: o.s, id: 'v' + (o.id || o.s) }, P); return; }
  var h = Math.min(l * 0.55, 7 + sp * 2.2), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], z = [q[0] - d[0] * h * 0.8, q[1] - d[1] * h * 0.8]; x.save(); if (o.alfa !== undefined) x.globalAlpha = o.alfa; x.lineCap = o.tr ? 'butt' : 'round';
  function asta(col, s) { x.strokeStyle = col; x.lineWidth = s; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(z[0], z[1]); x.stroke(); }
  if (!o.tr) asta(css(SCURO, 0.6), sp + 3.4); punta(x, q, d, h, css(SCURO, 0.6), 1.7); if (o.tr) x.setLineDash([9, 6]); asta(css(c), sp); x.setLineDash([]); punta(x, q, d, h, css(c)); x.restore();
  ostacoli(P, a, b); scrivi(P, o, 'v', o.meta ? [tra(a, b, 0.5), tra(a, b, 0.35), tra(a, b, 0.65)] : [b, tra(a, b, 0.62)], o.meta ? 8 : 11, 0);
 },
 punto: function (o, P) {
  var c = rgb(o.c || ORO), q = P.K.px(o.p), r = o.r || 6.5, x = P.x;
  if (o.piede) [[o.p[0], 0], [0, o.p[1]]].forEach(function (f) { if (lun(dif(f, o.p)) > 1e-9) tratto(P, [o.p, f], { sottile: true, tr: [5, 5], alfa: 0.7 }, mista(c, BIANCO, 0.2), 1.5); });
  x.fillStyle = css(SCURO, 0.75); x.beginPath(); x.arc(q[0], q[1], r + 1.9, 0, 7); x.fill(); x.beginPath(); x.arc(q[0], q[1], o.cavo ? r - 0.9 : r, 0, 7); if (o.cavo) { x.fillStyle = css(FONDO); x.fill(); x.strokeStyle = css(c); x.lineWidth = 2.4; x.stroke(); } else { x.fillStyle = css(c); x.fill(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(q[0] - r * 0.3, q[1] - r * 0.34, r * 0.28, 0, 7); x.fill(); }
  if (o.forte) { x.strokeStyle = css(mista(c, BIANCO, 0.3), 0.9); x.lineWidth = 1.8; x.beginPath(); x.arc(q[0], q[1], r + 5, 0, 7); x.stroke(); }
  P.occ.push([q[0] - r - 1, q[1] - r - 1, 2 * r + 2, 2 * r + 2]); scrivi(P, o, 'p', [o.p], 10, 0);
 },
 scritta: function (o, P) { scrivi(P, o, 't', [o.p], o.gap === undefined ? 6 : o.gap, 1); }
};
function punta(x, q, d, h, col, bordo) { var a = Math.atan2(d[1], d[0]), l = h * 0.44; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] - h * Math.cos(a) + l * Math.sin(a), q[1] - h * Math.sin(a) - l * Math.cos(a)); x.lineTo(q[0] - h * Math.cos(a) - l * Math.sin(a), q[1] - h * Math.sin(a) + l * Math.cos(a)); x.closePath(); if (bordo) { x.strokeStyle = col; x.lineWidth = bordo * 2; x.lineJoin = 'round'; x.stroke(); } else { x.fillStyle = col; x.fill(); } }

/* ---------------------------------------------------------------- vista */
function vista(o) {
 Q.stile();
 var V = { E: o.E || 5, C: o.centro || [0, 0], attiva: null, st: { zoom: 1 } }, S, cam, ED = V.E, posti = {}, M2 = [], nomi = o.assi === undefined || o.assi === true ? ['x', 'y'] : o.assi; V.st.c = V.C.slice();
 Q.motore(V, function () { return S; }); var legenda = Q.faiLegenda(V, o, function () { return S; });
 function aggiorna() { cam = V.cam = camera(V.st, S.W, S.H, ED); var a = cam.inv(S.x0, S.y1), b = cam.inv(S.x1, S.y0); V.R = [a[0], a[1], b[0], b[1]]; }

 function disegna() {
  var x = S.x; aggiorna(); fondale(x); var P = { x: x, K: cam, R: V.R, eti: [], ost: [], occ: [] }; if (o.griglia !== false) quadretti(x);
  if (o.sotto) o.sotto(S, V, P); var O = (o.oggetti(V) || []).filter(Boolean); O.forEach(function (e, i) { e.n = i; }); O.sort(function (a, b) { return STRATO[a.t] - STRATO[b.t] || a.n - b.n; });
  if (nomi) assi(x, O); O.forEach(function (e) { x.save(); FAI[e.t](e, P); x.restore(); });
  M2 = o.maniglie ? (o.maniglie(V) || []).filter(Boolean) : []; M2.forEach(maniglia);
  var LA = o.lavagna ? Q.lavagna(S, o.lavagna(V)) : null; if (LA) P.occ.push(LA.r);
  P.eti.forEach(function (e) { e.px = e.a.map(cam.px); var d = S.dim(e.d || 14.5); e.w = S.largo(e.s, { d: e.d || 14.5, p: 700 }) + 12; e.h = d * 1.42; });
  Z._core.disponi(P.eti, P.occ, P.ost, [S.x0 + 4, S.y0 + 4, S.x1 - 4, S.y1 - 4], posti);
  P.eti.sort(function (a, b) { return b.pri - a.pri; }).forEach(function (e) { if (e.pri > 2 && e.costo > 150) return; S.scrivi(e.s, e.r[0] + 6, e.r[1] + e.h / 2, { d: e.d || 14.5, p: 700, c: css(mista(e.c, BIANCO, 0.25)), b: 'middle', f: 'rgba(9,14,32,.78)' }); });
  if (LA) LA.disegna(); if (o.sopra) o.sopra(S, V, P); legenda();
 }
 function fondale(x) { var G = x.createRadialGradient(S.W / 2, S.H / 2, 0, S.W / 2, S.H / 2, S.W * 0.72); G.addColorStop(0, '#141d42'); G.addColorStop(1, '#0a1023'); x.fillStyle = G; x.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); }
 function quadretti(x) {
  var q = quadretto(cam.k, 26), R = V.R, i; x.save(); x.lineCap = 'butt';
  [0, 1].forEach(function (a) { for (i = Math.ceil(R[a] / q); i <= R[a + 2] / q; i++) { if (!i && nomi) continue; var p = cam.px(a ? [0, i * q] : [i * q, 0]); x.strokeStyle = i % 5 === 0 ? 'rgba(142,164,232,.26)' : 'rgba(142,164,232,.14)'; x.lineWidth = 1; x.beginPath(); if (a) { x.moveTo(S.x0, p[1]); x.lineTo(S.x1, p[1]); } else { x.moveTo(p[0], S.y0); x.lineTo(p[0], S.y1); } x.stroke(); } }); x.restore();
 }
 function assi(x) {
  var O0 = cam.px([0, 0]), q = quadretto(cam.k, 26), R = V.R, i, j; if (cam.k * q < 34) q = quadretto(cam.k, 2 * cam.k * q); x.save(); x.lineCap = 'butt';
  [0, 1].forEach(function (a) {
   var c = rgb(Z.ASSI[a]), u = a ? S.y1 : S.x0, w = a ? S.y0 : S.x1, f = O0[1 - a], dentro = a ? f > S.x0 && f < S.x1 : f > S.y0 && f < S.y1; if (dentro) { x.strokeStyle = css(c, 0.8); x.lineWidth = 1.7; x.beginPath(); if (a) { x.moveTo(f, u); x.lineTo(f, w + 10); } else { x.moveTo(u, f); x.lineTo(w - 10, f); } x.stroke(); punta(x, a ? [f, w + 3] : [w - 3, f], a ? [0, -1] : [1, 0], 11, css(c, 0.9)); }
   if (o.numeri !== false) for (i = Math.ceil(R[a] / q), j = R[a + 2] / q; i <= j; i++) { if (!i) continue; var p = cam.px(a ? [0, i * q] : [i * q, 0]), t = Z.scriviNum(i * q), X = a ? limita(p[0] - 9, S.x0 + 24, S.x1 - 6) : p[0], Y = a ? p[1] : limita(p[1] + 13, S.y0 + 12, S.y1 - 9); if (a ? p[1] < S.y0 + 26 || p[1] > S.y1 - 8 : p[0] > S.x1 - 30 || p[0] < S.x0 + 10) continue; Q.cifra(S, t, X, Y, { a: a ? 'right' : 'center', c: css(c) }); }
   if (dentro) Q.cifra(S, nomi[a], a ? f + 13 : w - 14, a ? w + 14 : f - 14, { d: 16, p: 700, c: css(mista(c, BIANCO, 0.25)) });
  }); x.restore();
 }
 function posMan(m) { return m.su ? som(m.su.p, per(m.su.v, m.t)) : m.sul ? som(per(m.sul.u, m.ab[0]), per(m.sul.w, m.ab[1])) : m.p; }
 function maniglia(m) {
  var x = S.x, q = cam.px(posMan(m)), su = S.scelta === m.id || S.sopra === m.id; x.save(); if (su) { x.fillStyle = 'rgba(255,210,74,.2)'; x.beginPath(); x.arc(q[0], q[1], 16, 0, 7); x.fill(); } x.strokeStyle = su ? ORO : 'rgba(255,255,255,.72)'; x.lineWidth = su ? 2.4 : 1.6; x.beginPath(); x.arc(q[0], q[1], 11.5, 0, 7); x.stroke();
  if (m.su) { var d = ver(m.su.v); [1, -1].forEach(function (s) { x.save(); punta(x, [q[0] + d[0] * s * 23, q[1] - d[1] * s * 23], [d[0] * s, -d[1] * s], 9, su ? ORO : 'rgba(255,255,255,.85)'); x.restore(); }); } x.restore();
 }
 function scriviPunto(p) { return '(' + p.map(Z.scriviNum).join(', ') + ')'; }
 function maniglie() {
  aggiorna(); return (o.maniglie ? o.maniglie(V) || [] : []).filter(Boolean).map(function (m) {
   var q = cam.px(posMan(m)), ps = m.passo || 1, dxy = [0, 0]; function lim(v) { return m.lim ? limita(v, -m.lim, m.lim) : v; } function fine() { if (o.fine) o.fine(m.id); }
   function vai(p) { p = p.map(function (v) { return Z._core.arrotonda(lim(v), ps, m.lim || 1e6); }); if (p[0] !== m.p[0] || p[1] !== m.p[1]) { m.p = p; m.metti(p); } } function vaiT(t) { t = limita(Math.round(t / ps) * ps, m.da === undefined ? -20 : m.da, m.a === undefined ? 20 : m.a); if (t !== m.t) { m.t = t; m.metti(t); } }
   function vaiAB(c) { c = c.map(function (x) { return Z._core.arrotonda(lim(x), ps, m.lim || 1e6); }); if (c[0] !== m.ab[0] || c[1] !== m.ab[1]) { m.ab = c; m.metti(c); } }
   return { id: m.id, nome: m.nome, x: q[0], y: q[1], r: 17, segno: 0, valore: m.valore || function () { return m.su ? Z.scriviNum(m.t) : scriviPunto(posMan(m)); }, fine: fine, inizio: function (X, Y) { V.attiva = m.id; dxy = [X - q[0], Y - q[1]]; if (o.tocco) o.tocco(m.id); },
    muovi: function (X, Y) { var p = cam.inv(X - dxy[0], Y - dxy[1]); if (m.su) vaiT(sca(dif(p, m.su.p), m.su.v) / sca(m.su.v, m.su.v)); else if (m.sul) vaiAB([det(p, m.sul.w) / det(m.sul.u, m.sul.w), det(m.sul.u, p) / det(m.sul.u, m.sul.w)]); else vai(p); },
    passo: function (dx, dy, grande) { var k = ps * (grande ? 2 : 1); V.attiva = m.id; if (m.su) vaiT(m.t + (sca([dx, -dy], m.su.v) > 0 || !sca([dx, -dy], m.su.v) && (dx || -dy) > 0 ? k : -k)); else if (m.sul) vaiAB([m.ab[0] + dx * k, m.ab[1] - dy * k]); else vai([m.p[0] + dx * k, m.p[1] - dy * k]); fine(); } };
  });
 }
 V.intera = function (dur) { var z = V.st.zoom, c = V.st.c.slice(); V.anima(dur === undefined ? 0.5 : dur, function (f) { V.st.zoom = z + (1 - z) * f; V.st.c = tra(c, V.C, f); }, null, 'camera'); };
 /* mezzo lato e centro del quadrato che si deve vedere */
 V.spazio = function (E, C, subito) { var a = ED, c1 = C || [0, 0]; if (E === V.E && V.C.join() === c1.join() && V.st.zoom === 1) return; V.E = E; V.C = c1; var c0 = V.st.c.slice(), z = V.st.zoom; V.togli('camera'); V.anima(subito ? 0 : 0.6, function (f) { ED = a * Math.pow(E / a, f); V.st.zoom = z + (1 - z) * f; V.st.c = tra(c0, c1, f); }, null, 'spazio'); };
 function zoom(f) { V.togli('camera'); V.st.zoom = limita(V.st.zoom * f, 0.15, 12); }

 S = V.S = L.scena({ nome: o.nome || 'Piano con gli assi x e y', file: o.file || 'piano', larga: o.larga || [860, 540], stretta: o.stretta || [380, 340], soglia: 560, get riserva() { return Q.quota(o.riserva); }, quota: o.quota,
  disegna: disegna, passo: function (dt) { if (!V.passo(dt)) S.ferma(false); }, descrivi: o.descrivi ? function () { return o.descrivi(V); } : null, maniglie: maniglie,
  trascina: function (dx, dy) { V.togli('camera'); V.st.c = [V.st.c[0] - dx / cam.k, V.st.c[1] + dy / cam.k]; }, frecce: function (dx, dy, grande) { V.togli('camera'); var k = (grande ? 90 : 36) / cam.k; V.st.c = [V.st.c[0] + dx * k, V.st.c[1] - dy * k]; }, zoom: zoom, iniziale: function () { V.intera(); },
  tasti: (o.maniglie ? 'P sceglie il punto da muovere, le frecce lo spostano (Maiusc = passo doppio), Esc lo lascia; senza punto scelto le frecce spostano il piano' : 'le frecce spostano il piano') + ', + e − ingrandiscono, 0 rimette la vista iniziale' });
 V.el = S.el; S.el.classList.add('alg-sc'); V.canvas = S.canvas;
 if (o.clic) { var giu = null; S.canvas.addEventListener('pointerdown', function (e) { giu = e.button ? null : [e.clientX, e.clientY, S.scelta]; }); S.canvas.addEventListener('pointerup', function (e) { if (giu && !giu[2] && Math.hypot(e.clientX - giu[0], e.clientY - giu[1]) < 5) { aggiorna(); var p = S.pos(e); o.clic(cam.inv(p[0], p[1])); } giu = null; }); }
 function bot(t, fn, a, pc) { var b = L.pulsante(t, fn, { aria: a, titolo: a, classe: pc ? 'alg-pc' : '' }); S.barra.insertBefore(b, S.spazio); return b; }
 if (o.viste !== false) { bot('Centra', function () { V.intera(); }, 'Centra: vista iniziale'); bot('−', function () { zoom(1 / 1.25); S.ridisegna(); }, 'Rimpicciolisci'); bot('+', function () { zoom(1.25); S.ridisegna(); }, 'Ingrandisci'); }
 V.barra = function (t, fn, a) { return bot(t, fn, a); }; V.misura = function () { S.pronta = false; S.ridisegna(); }; V.ridisegna = S.ridisegna; V.px = function (p) { aggiorna(); return cam.px(p); };
 return V;
}

g.AlgPiano = { vista: vista, som: som, dif: dif, per: per, sca: sca, det: det, lun: lun, ver: ver, tra: tra, cerchio: cerchio, semilato: Z.semilato, scriviNum: Z.scriviNum,
 _core: { camera: camera, quadretto: quadretto, tagliaRetta: tagliaRetta, filari: filari, apertura: apertura, arco: arco } };
if (typeof module !== 'undefined') module.exports = g.AlgPiano;
})(typeof window !== 'undefined' ? window : globalThis);
