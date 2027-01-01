/* Analisi · grafici interattivi (AnGraf): piano cartesiano su canvas con spostamento (trascina, frecce), zoom (rotella, due dita, pulsanti, + e −)
 * e grafici di funzione che reggono oscillazioni fitte e salti.
 * var G = AnGraf.crea({ vista: [xmin, xmax, ymin, ymax], classe: 'medio', disegna: function (G) { ... } });  G.nodo → da inserire; G.aggiorna().
 * Dentro disegna: G.funzione(f, {col, larg, tratt, da, a, et: nome della curva}), G.punto(x, y, {col, et, vuoto, r}), G.vert(x, {col, et, tratt}), G.oriz(y, ...),
 *  G.fasciaX(a, b, col), G.fasciaY(a, b, col), G.segmento(x1, y1, x2, y2, {...}), G.testo(s, x, y, col), G.px, G.py.
 * iso: 1 → stessa scala sui due assi (cerchi rotondi, angoli retti veri); iso: 2 → lo stesso, ma senza griglia né numeri, per i disegni che non si misurano; gira: [giro, altezza] in gradi → figura nello spazio senza griglia: trascinando o con le frecce cambiano G.az e G.el.
 * tratti(f, a, b, larghezza, ymin, ymax) (pura, provata nei test) campiona f in tante colonne: ogni colonna dà minimo e massimo. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var COL = { f: '#4dd4ff', g: '#ffd24a', ok: '#51cf66', no: '#ff8a5c', x0: '#c084fc', gr: 'rgba(255,255,255,0.5)', banda: 'rgba(81,207,102,0.16)', bandax: 'rgba(192,132,252,0.16)', extra: '#ff6b9a' };
var SOTTO = 6;
/* pezzi continui del grafico: elenco di spezzate [[x, y], ...] in cui ogni colonna larga (b − a)/n compare con primo, minimo, massimo e ultimo valore.
 * Un salto che non si restringe dimezzando l'intervallo spezza il grafico (parte intera, x/|x|, 1/x); i valori non definiti anche. */
function tratti(f, a, b, n, ymin, ymax) {
 var P = [], cor = [], H = ymax - ymin, prec = null, passo = (b - a) / (n * SOTTO);
 function via() { if (cor.length) P.push(cor); cor = []; }
 function salto(p, q) {
  var x1 = p[0], y1 = p[1], x2 = q[0], y2 = q[1]; var d0 = Math.abs(y2 - y1); if (d0 < H * 0.03) return false; if (y1 > ymax && y2 > ymax || y1 < ymin && y2 < ymin) return false;
  for (var k = 0; k < 45; k++) { var m = (x1 + x2) / 2, y = f(m); if (m === x1 || m === x2) break; if (!isFinite(y)) return true; if (Math.abs(y - y1) > Math.abs(y2 - y)) { x2 = m; y2 = y; } else { x1 = m; y1 = y; } if (Math.abs(y2 - y1) < d0 * 0.3) return false; }
  return true;
 }
 for (var i = 0; i < n; i++) {
  var col = [];
  for (var j = 0; j <= (i === n - 1 ? SOTTO : SOTTO - 1); j++) {
   var x = a + (i * SOTTO + j) * passo, y = f(x);
   if (!isFinite(y)) { versa(col); col = []; via(); prec = null; continue; }
   var q = [x, y]; if (prec && salto(prec, q)) { versa(col); col = []; via(); } col.push(q); prec = q;
  }
  versa(col);
 }
 via(); return P;
 function versa(c) {
  if (!c.length) return; var lo = c[0], hi = c[0]; c.forEach(function (p) { if (p[1] < lo[1]) lo = p; if (p[1] > hi[1]) hi = p; });
  [c[0], lo[0] < hi[0] ? lo : hi, lo[0] < hi[0] ? hi : lo, c[c.length - 1]].forEach(function (p) { if (cor[cor.length - 1] !== p) cor.push(p); });
 }
}
function passo(r) { var p = Math.pow(10, Math.floor(Math.log10(r / 5))), m = r / 5 / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
function crea(o) {
 var h = U.h, cv = h('canvas', { class: o.classe || 'medio', style: 'cursor:grab;touch-action:pan-y' }), V = o.vista.slice(), base = V.slice(), G = { V: V, cv: cv, az: o.gira ? o.gira[0] : 0, el: o.gira ? o.gira[1] : 0 }, ctx, W, H, dpr;
 var L = 6, R = 6, T = 6, B = 6, curve = [];
 function bottone(t, titolo, fn) { return h('button', { class: 'eb', text: t, title: titolo, 'aria-label': titolo, onclick: fn }); }
 var barra = h('div', { class: 'riga' }, [bottone('+', 'ingrandisci', function () { zoom(0.6); }), bottone('−', 'rimpicciolisci', function () { zoom(1 / 0.6); }), o.iso || o.gira ? null : bottone('↔', 'allarga in orizzontale', function () { zoom(1 / 0.6, 1); }), o.iso || o.gira ? null : bottone('↕', 'allarga in verticale', function () { zoom(1, 1 / 0.6); }), bottone('↺ vista', 'torna alla vista iniziale', function () { inizio(); }), h('span', { class: 'nt', style: 'margin:0', text: o.gira ? 'trascina per girare la figura, oppure frecce' : 'trascina o doppio clic per spostarti, oppure frecce' })].filter(Boolean));
 function inizio() { if (o.gira) { G.az = o.gira[0]; G.el = o.gira[1]; } G.vista(base); }
 function gira(dx, dy) { G.az = (G.az + dx + 360) % 360; G.el = Math.max(-89, Math.min(89, G.el + dy)); G.aggiorna(); }
 /* stessa scala: si allarga l'asse che ha più posto, il centro resta fermo */
 function scala() { var ux = (W - L - R) / (V[1] - V[0]), uy = (H - T - B) / (V[3] - V[2]), i = ux > uy ? 0 : 2, m = (V[i] + V[i + 1]) / 2, d = (V[i + 1] - V[i]) / 2 * Math.max(ux / uy, uy / ux); if (isFinite(d) && d > 0) { V[i] = m - d; V[i + 1] = m + d; } }
 G.nodo = h('div', {}, [cv, barra]);
 function lim(k, v) { return Math.max(1e-7, Math.min(1e7, v)) * k; }
 function zoom(kx, ky, cx, cy) { if (ky === undefined) ky = kx; cx = cx === undefined ? (V[0] + V[1]) / 2 : cx; cy = cy === undefined ? (V[2] + V[3]) / 2 : cy; var rx = lim(1, (V[1] - V[0]) * kx) / (V[1] - V[0]), ry = lim(1, (V[3] - V[2]) * ky) / (V[3] - V[2]); V[0] = cx - (cx - V[0]) * rx; V[1] = cx + (V[1] - cx) * rx; V[2] = cy - (cy - V[2]) * ry; V[3] = cy + (V[3] - cy) * ry; G.aggiorna(); }
 G.zoom = zoom; G.vista = function (v) { base = v.slice(); for (var i = 0; i < 4; i++) V[i] = v[i]; G.aggiorna(); };
 G.setBase = function (v) { base = v.slice(); for (var i = 0; i < 4; i++) V[i] = v[i]; };
 G.px = function (x) { return L + (x - V[0]) / (V[1] - V[0]) * (W - L - R); }; G.py = function (y) { return T + (V[3] - y) / (V[3] - V[2]) * (H - T - B); };
 G.ix = function (p) { return V[0] + (p - L) / (W - L - R) * (V[1] - V[0]); }; G.iy = function (p) { return V[3] - (p - T) / (H - T - B) * (V[3] - V[2]); };
 function cl(p) { return Math.max(-1e4, Math.min(1e4, p)); }
 G.funzione = function (f, q) {
  q = q || {}; var a = Math.max(V[0], q.da === undefined ? -Infinity : q.da), b = Math.min(V[1], q.a === undefined ? Infinity : q.a); if (!(b > a)) return; curve.push({ f: f, a: a, b: b, col: q.col || COL.f, et: q.et });
  ctx.strokeStyle = q.col || COL.f; ctx.lineWidth = q.larg || 2.2; ctx.lineJoin = 'round'; ctx.setLineDash(q.tratt ? [6, 5] : []); ctx.globalAlpha = q.alfa || 1;
  tratti(f, a, b, Math.max(20, Math.round((b - a) / (V[1] - V[0]) * (W - L - R))), V[2], V[3]).forEach(function (t) { ctx.beginPath(); t.forEach(function (p, i) { var X = G.px(p[0]), Y = cl(G.py(p[1])); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); if (t.length === 1) ctx.lineTo(G.px(t[0][0]) + 0.5, cl(G.py(t[0][1]))); ctx.stroke(); });
  ctx.setLineDash([]); ctx.globalAlpha = 1;
 };
 /* nomi delle curve (et), scritti per ultimi: ognuno dove la sua curva è più lontana dalle altre, così si distinguono anche senza i colori */
 function nomi() {
  var presi = [];
  curve.forEach(function (c) {
   if (!c.et) return; var meglio = null, voto = -1;
   for (var k = 0.95; k > 0.04; k -= 0.03) {
    var x = V[0] + (V[1] - V[0]) * k, y = x < c.a || x > c.b ? NaN : c.f(x), X = G.px(x), Y = G.py(y), d = 50; if (!isFinite(y) || Y < 28 || Y > H - 14) continue;
    curve.forEach(function (q) { var z = q === c || x < q.a || x > q.b ? NaN : G.py(q.f(x)); if (isFinite(z)) d = Math.min(d, Math.abs(z - Y)); }); presi.forEach(function (p) { if (Math.abs(p[0] - X) < 70) d = Math.min(d, Math.abs(p[1] - Y) - 10); });
    if (d + k * 12 > voto) { voto = d + k * 12; meglio = [x, y, X, Y, c.f(x + (V[1] - V[0]) * 0.02) > y]; }
   }
   if (!meglio) return; ctx.font = 'bold 13px system-ui,sans-serif'; presi.push([meglio[2], meglio[3]]); G.testo(c.et, meglio[0], meglio[1], c.col, meglio[4] ? -U.larghezza(ctx, c.et) - 8 : 8, -8);
  });
 }
 G.testo = function (s, x, y, col, dx, dy) { ctx.font = 'bold 13px system-ui,sans-serif'; ctx.fillStyle = col || '#fff'; var w = U.larghezza(ctx, s); U.scrivi(ctx, s, Math.max(4, Math.min(W - w - 4, G.px(x) + (dx === undefined ? 7 : dx))), Math.max(14, Math.min(H - 6, G.py(y) + (dy === undefined ? -7 : dy))), '#0b1020'); };
 G.punto = function (x, y, q) { q = q || {}; if (!isFinite(y)) return; var X = G.px(x), Y = G.py(y); ctx.beginPath(); ctx.arc(X, cl(Y), q.r || 5, 0, 2 * Math.PI); if (q.vuoto) { ctx.fillStyle = '#0b1020'; ctx.fill(); ctx.strokeStyle = q.col || '#fff'; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = q.col || '#fff'; ctx.fill(); } if (q.et) G.testo(q.et, x, y, q.col || '#fff'); };
 G.segmento = function (x1, y1, x2, y2, q) { q = q || {}; ctx.strokeStyle = q.col || '#fff'; ctx.lineWidth = q.larg || 2; ctx.setLineDash(q.tratt ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(G.px(x1), cl(G.py(y1))); ctx.lineTo(G.px(x2), cl(G.py(y2))); ctx.stroke(); ctx.setLineDash([]); };
 G.vert = function (x, q) { q = q || {}; if (x < V[0] || x > V[1]) return; ctx.strokeStyle = q.col || COL.gr; ctx.lineWidth = q.larg || 1.5; ctx.setLineDash(q.tratt === false ? [] : [5, 4]); ctx.beginPath(); ctx.moveTo(G.px(x), T); ctx.lineTo(G.px(x), H - B); ctx.stroke(); ctx.setLineDash([]); if (q.et) G.testo(q.et, x, V[2], q.col || '#fff', 5, q.dy || -24); };
 G.oriz = function (y, q) { q = q || {}; if (y < V[2] || y > V[3]) return; ctx.strokeStyle = q.col || COL.gr; ctx.lineWidth = q.larg || 1.5; ctx.setLineDash(q.tratt === false ? [] : [5, 4]); ctx.beginPath(); ctx.moveTo(L, G.py(y)); ctx.lineTo(W - R, G.py(y)); ctx.stroke(); ctx.setLineDash([]); if (q.et) G.testo(q.et, V[1], y, q.col || '#fff', -60); };
 G.fasciaX = function (a, b, col) { var A = Math.max(L, G.px(a)), C = Math.min(W - R, G.px(b)); if (C > A) { ctx.fillStyle = col || COL.bandax; ctx.fillRect(A, T, C - A, H - T - B); } };
 G.fasciaY = function (a, b, col) { var A = Math.max(T, G.py(b)), C = Math.min(H - B, G.py(a)); if (C > A) { ctx.fillStyle = col || COL.banda; ctx.fillRect(L, A, W - L - R, C - A); } };
 function griglia() {
  var sx = passo(V[1] - V[0]), sy = passo(V[3] - V[2]), k, y0 = Math.max(T + 12, Math.min(H - B - 4, G.py(0) + 14)), x0 = Math.max(4, Math.min(W - 48, G.px(0) + 4));
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.font = '12px system-ui,sans-serif';
  for (k = Math.ceil(V[0] / sx); k * sx <= V[1]; k++) { ctx.beginPath(); ctx.moveTo(G.px(k * sx), T); ctx.lineTo(G.px(k * sx), H - B); ctx.stroke(); }
  for (k = Math.ceil(V[2] / sy); k * sy <= V[3]; k++) { ctx.beginPath(); ctx.moveTo(L, G.py(k * sy)); ctx.lineTo(W - R, G.py(k * sy)); ctx.stroke(); }
  ctx.strokeStyle = COL.gr; ctx.beginPath(); if (V[2] < 0 && V[3] > 0) { ctx.moveTo(L, G.py(0)); ctx.lineTo(W - R, G.py(0)); } if (V[0] < 0 && V[1] > 0) { ctx.moveTo(G.px(0), T); ctx.lineTo(G.px(0), H - B); } ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  for (k = Math.ceil(V[0] / sx); k * sx <= V[1]; k++) if (k) { var s = N.fmt(k * sx, 4), X = G.px(k * sx) - ctx.measureText(s).width / 2; if (X > 2 && X + ctx.measureText(s).width < W - 2) ctx.fillText(s, X, y0); }
  for (k = Math.ceil(V[2] / sy); k * sy <= V[3]; k++) if (k && G.py(k * sy) > 14 && G.py(k * sy) < H - 6) ctx.fillText(N.fmt(k * sy, 4), x0, G.py(k * sy) + 4);
 }
 G.aggiorna = function () {
  dpr = g.devicePixelRatio || 1; W = cv.clientWidth || 600; H = cv.clientHeight || 400; cv.width = W * dpr; cv.height = H * dpr; ctx = G.ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); G.W = W; G.H = H; ctx.clearRect(0, 0, W, H);
  curve = []; if (o.iso || o.gira) scala(); if (o.sfondo) o.sfondo(G); if (!o.gira && o.iso !== 2) griglia(); o.disegna(G); nomi();
 };
 /* trascinamento con mouse o un dito, due dita per lo zoom */
 var dita = {}, ult = null;
 function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
 cv.onpointerdown = function (e) { dita[e.pointerId] = pos(e); ult = null; if (cv.setPointerCapture) try { cv.setPointerCapture(e.pointerId); } catch (x) {} cv.style.cursor = 'grabbing'; };
 cv.onpointermove = function (e) {
  if (!dita[e.pointerId]) return; var p = pos(e), q = dita[e.pointerId], K = Object.keys(dita);
  if (K.length === 1 && o.gira) { dita[e.pointerId] = p; gira((p[0] - q[0]) * 0.5, e.pointerType === 'touch' ? 0 : (p[1] - q[1]) * 0.5); return; }
  if (K.length === 1) { var dx = (p[0] - q[0]) / (W - L - R) * (V[1] - V[0]), dy = (p[1] - q[1]) / (H - T - B) * (V[3] - V[2]); V[0] -= dx; V[1] -= dx; if (e.pointerType !== 'touch') { V[2] += dy; V[3] += dy; } dita[e.pointerId] = p; G.aggiorna(); return; }
  dita[e.pointerId] = p; var A = dita[K[0]], C = dita[K[1]], d = Math.hypot(A[0] - C[0], A[1] - C[1]); if (ult) { var k = ult / Math.max(d, 1); zoom(k, k, G.ix((A[0] + C[0]) / 2), G.iy((A[1] + C[1]) / 2)); } ult = d;
 };
 cv.onpointerup = cv.onpointercancel = function (e) { delete dita[e.pointerId]; ult = null; cv.style.cursor = 'grab'; };
 cv.addEventListener('wheel', function (e) { if (!e.ctrlKey && !(g.DISEGNI ? g.DISEGNI.rotella(cv) : document.activeElement === cv)) return; /* solo dopo un clic sul grafico: la pagina deve poter scorrere */ e.preventDefault(); var p = pos(e), k = Math.exp(e.deltaY * 0.0015); zoom(k, k, G.ix(p[0]), G.iy(p[1])); }, { passive: false });
 cv.addEventListener('dblclick', function (e) { if (o.gira) return; var p = pos(e), x = G.ix(p[0]), y = G.iy(p[1]), a = (V[1] - V[0]) / 2, b = (V[3] - V[2]) / 2; V[0] = x - a; V[1] = x + a; V[2] = y - b; V[3] = y + b; zoom(0.6); });      // spostarsi senza trascinare
 cv.setAttribute('aria-label', o.titolo || 'grafico');
 if (g.DISEGNI) g.DISEGNI.tasti(cv, {
  tasti: (o.gira ? 'frecce = girano la figura' : 'frecce = spostano il grafico') + ' (Maiusc = di più) · + − = zoom · 0 = vista iniziale',
  frecce: function (dx, dy, tanto) { if (o.gira) return gira(dx * (tanto ? 30 : 6), dy * (tanto ? 30 : 6)); var k = tanto ? 0.5 : 0.1, a = -dx * k * (V[1] - V[0]), b = -dy * k * (V[3] - V[2]); V[0] += a; V[1] += a; V[2] += b; V[3] += b; G.aggiorna(); },
  zoom: function (f) { zoom(1 / f); }, iniziale: function () { inizio(); },
  dillo: function () { return o.gira ? 'girata di ' + Math.round(G.az) + ' gradi, vista da ' + Math.round(G.el) + ' gradi di altezza' : 'x da ' + N.fmt(V[0], 3) + ' a ' + N.fmt(V[1], 3) + ', y da ' + N.fmt(V[2], 3) + ' a ' + N.fmt(V[3], 3); }
 });
 if (g.addEventListener) g.addEventListener('resize', function () { if (cv.isConnected) G.aggiorna(); });
 return G;
}
var AnGraf = { crea: crea, tratti: tratti, passo: passo, COL: COL };
g.AnGraf = AnGraf;
if (typeof module !== 'undefined') module.exports = AnGraf;
})(typeof window !== 'undefined' ? window : globalThis);
