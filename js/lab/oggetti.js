/* Lab.ogg: oggetti da laboratorio disegnati sul canvas di una scena (S = Lab.scena). Nessuno stato: si disegna quello che si passa.
 *  cilindro con pistone, becher, fornello con fiamma o ghiaccio, termometro, manometro ad ago, display, indicatore Q contro K, barre.
 * Le misure sono in unità della scena; le funzioni che hanno un "dentro" restituiscono il riquadro utile. */
(function (g) {
'use strict';
var L = g.Lab || (typeof require !== 'undefined' ? require('./lab.js') : null), C = L.COL, O = {};
function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
O.rgba = rgba;
function lin(x, a, b, c, d, st) { var q = x.createLinearGradient(a, b, c, d); st.forEach(function (s) { q.addColorStop(s[0], s[1]); }); return q; }
O.lin = lin;

/* recipiente cilindrico con pistone. o = {x, y (tetto della corsa), w, h (corsa), f (0..1 = altezza del gas/corsa), tinte: [[r,g,b,a]], asta: lunghezza sopra, tacche: [[f, testo]], bloccato}
 * → {x0, x1, y0 (sotto il pistone), y1 (fondo), py (pomello)} */
O.cilindro = function (S, o) {
 var x = S.x, a = o.x, b = o.y, w = o.w, hh = o.h, e = 9, yb = b + hh, yp = yb - hh * o.f, sp = 15;
 // gas (tinta delle specie colorate, più scura dove ce n'è di più)
 x.save(); S.tondo(a, yp, w, yb - yp, 10); x.fillStyle = lin(x, a, 0, a + w, 0, [[0, 'rgba(130,165,255,.13)'], [0.5, 'rgba(130,165,255,.05)'], [1, 'rgba(130,165,255,.13)']]); x.fill();
 (o.tinte || []).forEach(function (t) { x.fillStyle = rgba(t, t[3]); x.fill(); }); x.restore();
 // pareti di vetro
 x.save(); x.lineWidth = 5; x.strokeStyle = 'rgba(176,199,255,.55)'; x.beginPath(); x.moveTo(a - 2.5, b - 18); x.lineTo(a - 2.5, yb - e); x.quadraticCurveTo(a - 2.5, yb + 2.5, a + e, yb + 2.5); x.lineTo(a + w - e, yb + 2.5); x.quadraticCurveTo(a + w + 2.5, yb + 2.5, a + w + 2.5, yb - e); x.lineTo(a + w + 2.5, b - 18); x.stroke();
 x.lineWidth = 1.5; x.strokeStyle = 'rgba(235,242,255,.8)'; x.beginPath(); x.moveTo(a - 4, b - 18); x.lineTo(a - 4, yb - e); x.stroke(); x.beginPath(); x.moveTo(a + w + 4, b - 18); x.lineTo(a + w + 4, yb - e); x.stroke(); x.restore();
 // tacche del volume
 (o.tacche || []).forEach(function (t) { var y = yb - hh * t[0]; if (y < b - 4) return; S.riga(a + w + 5, y, a + w + (t[2] ? 13 : 9), y, 'rgba(214,226,255,.6)', 1.3); if (t[1]) S.scrivi(t[1], a + w + 17, y, { d: 12, c: C.mu, b: 'middle' }); });
 // pistone
 var ya = yp - sp - (o.asta === undefined ? 70 : o.asta), xm = a + w / 2; ya = Math.max(ya, o.tetto === undefined ? 6 : o.tetto);
 x.save(); x.fillStyle = lin(x, xm - 8, 0, xm + 8, 0, [[0, '#5d6a94'], [0.45, '#dfe7ff'], [1, '#59658d']]); x.fillRect(xm - 7, ya, 14, yp - sp - ya);
 x.fillStyle = lin(x, a, 0, a + w, 0, [[0, '#56628a'], [0.2, '#cfd9f8'], [0.5, '#96a4cf'], [0.8, '#cfd9f8'], [1, '#56628a']]); S.tondo(a + 1, yp - sp, w - 2, sp, 4); x.fill(); x.fillStyle = 'rgba(10,15,32,.45)'; x.fillRect(a + 1, yp - 4, w - 2, 2);
 S.tondo(xm - 34, ya - 8, 68, 12, 6); x.fillStyle = lin(x, 0, ya - 8, 0, ya + 4, [[0, '#eaf0ff'], [1, '#6c799f']]); x.fill(); x.restore();
 if (o.bloccato) { [a + 6, a + w - 16].forEach(function (q) { x.fillStyle = C.rv; x.fillRect(q, yp - sp - 7, 10, 7); }); }
 return { x0: a + 2, x1: a + w - 2, y0: yp, y1: yb, py: ya - 2, px: xm };
};

/* cilindro con dentro le molecole di Lab.dinamica: q = {x, y, w, h}, u = quanto misura un diametro, uno(X, Y, ang, i) disegna una molecola;
 * o = {asta, tetto, tacche, legami: true (tratteggio tra le molecole vicine del solido)} → come O.cilindro. L'altezza del pistone è D.ly */
O.vaso = function (S, D, q, u, uno, o) {
 o = o || {}; var x = S.x, X0 = q.x + 2, Y0 = q.y + q.h, n = D.conti(), P = [], A = [], i, j, k, z = O.cilindro(S, { x: q.x, y: q.y, w: q.w, h: q.h, f: D.ly * u / q.h, asta: o.asta, tetto: o.tetto, tacche: o.tacche });
 x.save(); if (n.C) { x.fillStyle = 'rgba(152,135,239,' + (0.1 + 0.22 * n.C / D.n).toFixed(2) + ')'; x.fillRect(X0, z.y0, q.w - 4, z.y1 - z.y0 - 1); }
 if (n.L) { // superficie del liquido, lisciata
  for (i = 0; i <= 40; i++) A.push(D.acqua(D.lx * i / 40)); x.fillStyle = 'rgba(80,150,240,.3)'; x.beginPath(); x.moveTo(X0, Y0 - 1); A.forEach(function (v, i) { var a = 0, m = 0; for (k = Math.max(0, i - 5); k <= Math.min(40, i + 5); k++) { a += A[k]; m++; } x.lineTo(X0 + D.lx * i / 40 * u, Math.max(z.y0, Y0 - a / m * u)); }); x.lineTo(X0 + q.w - 4, Y0 - 1); x.closePath(); x.fill();
 }
 x.restore(); D.ogni({ x0: X0, y0: Y0, u: u }, function (i, X, Y, an) { P[i] = [X, Y, an]; });
 if (o.legami && n.S) { x.save(); x.strokeStyle = 'rgba(160,205,255,.6)'; x.lineWidth = 1.3; x.setLineDash([3, 3]); x.beginPath(); for (i = 0; i < D.n; i++) if (D.f[i] === 0) for (j = i + 1; j < D.n; j++) if (D.f[j] === 0) { var dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1]; if (dx * dx + dy * dy < 1.5 * u * u) { x.moveTo(P[i][0], P[i][1]); x.lineTo(P[j][0], P[j][1]); } } x.stroke(); x.restore(); }
 P.forEach(function (p, i) { uno(p[0], p[1], p[2], i); }); return z;
};

/* becher con liquido. o = {x, y, w, h, f (0..1 livello), col: [r,g,b], alfa, tacche: [[f, testo]], t (tempo, per l'onda), agita (0..1)} → {x0, x1, y0 (pelo del liquido), y1} */
O.becher = function (S, o) {
 var x = S.x, a = o.x, b = o.y, w = o.w, hh = o.h, yb = b + hh, r = Math.min(18, w * 0.09), yl = yb - (hh - 10) * o.f, ry = Math.min(7, w * 0.03), k = o.col || [90, 150, 255], al = o.alfa === undefined ? 0.28 : o.alfa, on = o.agita ? Math.sin((o.t || 0) * 5) * 3 * o.agita : 0;
 if (o.f > 0) {
  x.save(); x.beginPath(); x.moveTo(a + 3, yl + on); x.lineTo(a + 3, yb - r); x.quadraticCurveTo(a + 3, yb - 3, a + r, yb - 3); x.lineTo(a + w - r, yb - 3); x.quadraticCurveTo(a + w - 3, yb - 3, a + w - 3, yb - r); x.lineTo(a + w - 3, yl - on); x.closePath();
  x.fillStyle = lin(x, 0, yl, 0, yb, [[0, rgba(k, al * 0.85)], [1, rgba(k, Math.min(1, al * 1.5))]]); x.fill();
  x.beginPath(); x.ellipse(a + w / 2, yl, w / 2 - 3, ry, Math.atan2(-2 * on, w), 0, 7); x.fillStyle = rgba(k.map(function (c) { return Math.min(255, c + 60); }), Math.min(0.9, al + 0.18)); x.fill(); x.strokeStyle = 'rgba(230,240,255,.5)'; x.lineWidth = 1; x.stroke(); x.restore();
 }
 x.save(); x.strokeStyle = 'rgba(190,210,255,.75)'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(a - 9, b - 5); x.quadraticCurveTo(a, b - 4, a, b + 8); x.lineTo(a, yb - r); x.quadraticCurveTo(a, yb, a + r, yb); x.lineTo(a + w - r, yb); x.quadraticCurveTo(a + w, yb, a + w, yb - r); x.lineTo(a + w, b + 8); x.quadraticCurveTo(a + w, b - 4, a + w + 6, b - 5); x.stroke();
 x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 5; x.beginPath(); x.moveTo(a + 11, b + 22); x.lineTo(a + 11, yb - r - 10); x.stroke(); x.restore();
 (o.tacche || []).forEach(function (t) { var y = yb - (hh - 10) * t[0]; S.riga(a + w - 16, y, a + w - 3, y, 'rgba(225,235,255,.7)', 1.4); if (t[1]) S.scrivi(t[1], a + w - 20, y, { d: 11.5, c: '#fff', o: 'rgba(10,18,44,.7)', a: 'right', b: 'middle' }); });
 return { x0: a + 4, x1: a + w - 4, y0: yl, y1: yb - 4 };
};

/* fornello: f > 0 fiamma, f < 0 ghiaccio, 0 spento */
O.fornello = function (S, cx, y, w, f, t) {
 var x = S.x; x.save(); x.fillStyle = lin(x, 0, y, 0, y + 26, [[0, '#3d4870'], [1, '#1c2444']]); S.tondo(cx - w / 2, y + 22, w, 20, 6); x.fill(); x.strokeStyle = 'rgba(190,205,255,.35)'; x.lineWidth = 1; x.stroke();
 var i, n = 5;
 if (f > 0.02) for (i = 0; i < n; i++) {
  var X = cx + (i - 2) * w * 0.17, H = (12 + 20 * f) * (0.86 + 0.14 * Math.sin((t || 0) * 11 + i * 2.1)), B = 7 + 3 * f;
  [['rgba(255,120,30,.85)', 1], ['rgba(255,205,70,.95)', 0.62], ['rgba(150,205,255,.95)', 0.3]].forEach(function (q) { var hh = H * q[1], b = B * (0.45 + 0.55 * q[1]); x.fillStyle = q[0]; x.beginPath(); x.moveTo(X, y + 22 - hh); x.bezierCurveTo(X + b, y + 22 - hh * 0.45, X + b, y + 22, X, y + 22); x.bezierCurveTo(X - b, y + 22, X - b, y + 22 - hh * 0.45, X, y + 22 - hh); x.fill(); });
 }
 if (f < -0.02) for (i = 0; i < n; i++) { var c = 9 + 7 * -f, Xx = cx + (i - 2) * w * 0.17; x.save(); x.translate(Xx, y + 22 - c / 2 - 1); x.rotate((i - 2) * 0.09); x.fillStyle = 'rgba(160,220,255,.5)'; x.strokeStyle = 'rgba(225,245,255,.95)'; x.lineWidth = 1.3; S.tondo(-c / 2, -c / 2, c, c, 3); x.fill(); x.stroke(); x.restore(); }
 x.restore();
};

/* termometro verticale: f 0..1 */
O.termometro = function (S, cx, y, hh, f, testo) {
 var x = S.x, r = 9, y1 = y + hh - r; f = L.limita(f, 0.02, 1); x.save(); x.fillStyle = 'rgba(200,215,255,.14)'; x.strokeStyle = 'rgba(210,225,255,.75)'; x.lineWidth = 1.6; S.tondo(cx - 5, y, 10, hh - r, 5); x.fill(); x.stroke(); x.beginPath(); x.arc(cx, y1, r, 0, 7); x.fillStyle = '#ff5b5b'; x.fill(); x.stroke();
 x.fillStyle = '#ff5b5b'; var hl = (hh - 2 * r - 4) * f; x.fillRect(cx - 2.5, y1 - 4 - hl, 5, hl + 4); for (var i = 1; i < 6; i++) S.riga(cx + 6, y + (hh - 2 * r) * i / 6, cx + 11, y + (hh - 2 * r) * i / 6, 'rgba(210,225,255,.5)', 1); x.restore();
 if (testo) S.scrivi(testo, cx, y + hh + 16, { a: 'center', d: 13, p: 600 });
};

/* manometro ad ago: f 0..1, testo grande sotto il perno, nome sotto */
O.manometro = function (S, cx, cy, r, f, testo, nome) {
 var x = S.x, a0 = Math.PI * 0.78, a1 = Math.PI * 2.22, i; f = L.limita(f, 0, 1.03); x.save();
 var gr = x.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r); gr.addColorStop(0, '#26325f'); gr.addColorStop(1, '#0e152d'); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = gr; x.fill(); x.lineWidth = r * 0.09; x.strokeStyle = lin(x, cx - r, cy - r, cx + r, cy + r, [[0, '#dfe7ff'], [1, '#56638d']]); x.stroke();
 for (i = 0; i <= 10; i++) { var a = a0 + (a1 - a0) * i / 10, q = i % 5 ? 0.8 : 0.72; S.riga(cx + Math.cos(a) * r * q, cy + Math.sin(a) * r * q, cx + Math.cos(a) * r * 0.87, cy + Math.sin(a) * r * 0.87, i % 5 ? 'rgba(200,215,255,.55)' : '#e6edff', i % 5 ? 1 : 2); }
 var b = a0 + (a1 - a0) * f; S.riga(cx - Math.cos(b) * r * 0.16, cy - Math.sin(b) * r * 0.16, cx + Math.cos(b) * r * 0.68, cy + Math.sin(b) * r * 0.68, C.rv, Math.max(2.4, r * 0.06)); x.beginPath(); x.arc(cx, cy, r * 0.1, 0, 7); x.fillStyle = '#f3f6ff'; x.fill(); x.restore();
 var d = S.dim(14); if (testo) S.scrivi(testo, cx, cy + r + 4 + d, { a: 'center', d: 14, p: 700 }); if (nome) S.scrivi(nome, cx, cy + r + 5 + d * 2.2, { a: 'center', d: 12, c: C.mu });
};

/* display a cristalli: testo grande */
O.display = function (S, a, b, w, hh, testo, unita, o) {
 o = o || {}; var x = S.x; x.save(); x.fillStyle = lin(x, 0, b, 0, b + hh, [[0, '#3a4675'], [1, '#1f294f']]); S.tondo(a, b, w, hh, 9); x.fill(); x.strokeStyle = 'rgba(200,215,255,.5)'; x.lineWidth = 1.2; x.stroke(); x.fillStyle = '#c9e8d2'; S.tondo(a + 6, b + 6, w - 12, hh - 12, 5); x.fill(); x.restore();
 var d = Math.min(hh * 0.5, 30), wu = unita ? S.largo(unita, { d: d * 0.62, p: 600 }) + 6 : 0; S.scrivi(testo, a + w / 2 - wu / 2, b + hh / 2, { a: 'center', b: 'middle', d: d, p: 700, c: '#0c2413' }); if (unita) S.scrivi(unita, a + w / 2 - wu / 2 + S.largo(testo, { d: d, p: 700 }) / 2 + 6, b + hh / 2 + d * 0.08, { b: 'middle', d: d * 0.62, p: 600, c: '#173a22' });
 if (o.nome) S.scrivi(o.nome, a + w / 2, b - 7, { a: 'center', d: 12, c: C.mu });
};

/* barre verticali con segno attorno allo zero: righe = [{nome, v, testo, colore, coperto}], o = {max, titolo, zero: 0..1 (posto dello zero dall'alto, 0.5), scala: unità di scena per unità di v, scarto: spazio tra barra e valore} */
O.barreSegno = function (S, a, b, w, hh, righe, o) {
 o = o || {}; var x = S.x, z = o.zero === undefined ? 0.5 : o.zero, y0 = b + hh * z, max = o.max || Math.max.apply(null, righe.map(function (r) { return Math.abs(r.v); }).concat([1e-12])), dx = w / righe.length, bw = Math.min(o.larga || 46, dx * 0.62), k = o.scala || Math.min(z > 0.02 ? hh * z : 1e9, z < 0.98 ? hh * (1 - z) : 1e9) / max, sc = o.scarto || 0;
 if (o.titolo) S.scrivi(o.titolo, a + w / 2, b - 22, { a: 'center', d: 13, p: 700 });
 S.riga(a, y0, a + w, y0, 'rgba(214,226,255,.7)', 1.6);
 righe.forEach(function (r, i) {
  var X = a + dx * (i + 0.5), l = L.limita(r.v * k, -hh * (1 - z), hh * z), su = r.v >= 0; if (r.coperto) { S.scrivi('?', X, y0 - 12, { a: 'center', d: 20, p: 700, c: C.mu }); } else {
   if (Math.abs(l) > 0.7) { x.save(); x.fillStyle = r.colore; S.tondo(X - bw / 2, su ? y0 - l : y0, bw, Math.abs(l), Math.min(4, Math.abs(l) / 2)); x.fill(); x.restore(); }
   S.scrivi(r.testo, X, su ? y0 - l - 7 - sc : y0 - l + 17 + sc, { a: 'center', d: 13, p: 700 });
  }
  S.scrivi(r.nome, X, b + hh + (o.giu === undefined ? 34 : o.giu), { a: 'center', d: 13, p: 600 });
 });
 return function (v) { return y0 - v * k; };
};

/* bussola Q contro K su scala logaritmica: lq, lk = log10; ampiezza in decadi per lato. o = {nq, nk, sin, des, coperto} */
O.bussola = function (S, a, b, w, lq, lk, o) {
 o = o || {}; var x = S.x, A = o.ampiezza || 3, cx = a + w / 2, d = lq - lk, eq = Math.abs(d) < 0.004, q = cx + L.limita(isFinite(d) ? d : d > 0 ? A : -A, -A, A) / A * (w / 2 - 12); x.save();
 x.fillStyle = lin(x, a, 0, a + w, 0, [[0, 'rgba(51,140,237,.75)'], [0.5, 'rgba(60,207,142,.65)'], [1, 'rgba(231,102,36,.78)']]); S.tondo(a, b, w, 14, 7); x.fill(); x.strokeStyle = 'rgba(220,230,255,.4)'; x.lineWidth = 1; x.stroke();
 S.riga(cx, b - 7, cx, b + 21, '#eafff4', 3); x.restore(); S.scrivi(o.nk || 'K', cx, b - 11, { a: 'center', d: 13, p: 700, c: '#c9f7e0' });
 var dt = S.dim(14); if (o.coperto) S.scrivi('Q nascosto', cx, b + 20 + dt, { a: 'center', d: 13, c: C.mu });
 else {
  x.save(); x.fillStyle = C.s; x.strokeStyle = '#141d3d'; x.lineWidth = 2; x.beginPath(); x.moveTo(q, b + 13); x.lineTo(q - 9, b + 29); x.lineTo(q + 9, b + 29); x.closePath(); x.fill(); x.stroke(); x.restore();
  var t = (o.nq || 'Q') + (eq ? ' = ' : d < 0 ? ' < ' : ' > ') + (o.nk || 'K'), s = eq ? 'equilibrio' : d < 0 ? o.des || 'va verso i prodotti →' : o.sin || '← va verso i reagenti', wq = S.largo(t, { d: 14, p: 700 }), mx = L.limita(q, a + wq / 2, a + w - wq / 2);
  S.scrivi(t, mx, b + 31 + dt, { a: 'center', d: 14, p: 700, c: C.s }); if (o.verso !== false) S.scrivi(s, cx, b + 33 + dt * 2.25, { a: 'center', d: 13, c: eq ? '#c9f7e0' : C.tx });
 }
};

/* barre orizzontali con il "prima" tratteggiato: L = [{nome, v, prima, colore, testo}] */
O.barre = function (S, a, b, w, righe, o) {
 o = o || {}; var x = S.x, dy = o.passo || 34, max = o.max || Math.max.apply(null, righe.map(function (r) { return Math.max(r.v, r.prima || 0); }).concat([1e-12])), wn = 0, wt = 0;
 righe.forEach(function (r) { wn = Math.max(wn, S.largo(r.nome, { d: 14, p: 600 })); wt = Math.max(wt, S.largo(r.testo, { d: 13, p: 600 })); }); var x0 = a + wn + 10, ww = w - wn - wt - 24;
 righe.forEach(function (r, i) {
  var y = b + i * dy; S.scrivi(r.nome, a + wn, y + 9, { a: 'right', b: 'middle', d: 14, p: 600 }); x.save(); x.fillStyle = 'rgba(159,180,255,.1)'; S.tondo(x0, y, ww, 18, 5); x.fill(); var l = Math.max(0, r.v / max * ww); if (l > 0.5) { x.fillStyle = r.colore; S.tondo(x0, y, Math.max(3, l), 18, 5); x.fill(); }
  if (r.prima !== undefined && r.prima !== null) { var q = x0 + r.prima / max * ww; S.riga(q, y - 4, q, y + 22, '#fff', 2, [3, 3]); } x.restore(); S.scrivi(r.testo, x0 + ww + 10, y + 9, { b: 'middle', d: 13, p: 600 });
 });
};

/* quello che si versa nel becher: rubinetto dell'acqua o imbuto con una soluzione; getto fino al pelo del liquido */
O.rubinetto = function (S, X, Y) { var x = S.x; x.save(); x.fillStyle = lin(x, 0, Y - 16, 0, Y + 2, [[0, '#dfe7ff'], [1, '#67749c']]); S.tondo(X - 52, Y - 14, 60, 13, 5); x.fill(); S.tondo(X - 9, Y - 14, 18, 26, 5); x.fill(); S.tondo(X - 26, Y - 26, 36, 8, 4); x.fill(); x.restore(); };
O.imbuto = function (S, X, Y, col) { var x = S.x; x.save(); x.strokeStyle = 'rgba(200,215,255,.8)'; x.lineWidth = 2.5; x.fillStyle = rgba(col, 0.75); x.beginPath(); x.moveTo(X - 32, Y - 34); x.lineTo(X + 32, Y - 34); x.lineTo(X + 32, Y - 8); x.lineTo(X + 4, Y + 4); x.lineTo(X + 4, Y + 14); x.lineTo(X - 4, Y + 14); x.lineTo(X - 4, Y + 4); x.lineTo(X - 32, Y - 8); x.closePath(); x.fill(); x.stroke(); x.restore(); };
O.getto = function (S, X, Y0, Y1, col) { var x = S.x; x.save(); x.strokeStyle = rgba(col, 0.85); x.lineWidth = 6; x.beginPath(); x.moveTo(X, Y0); x.lineTo(X + Math.sin(S.t * 30) * 0.8, Y1); x.stroke(); x.restore(); };
/* lente d'ingrandimento sul punto (lx, ly): q = [cx, cy, raggio], col = tinta di fondo; dentro() disegna ciò che si vede (già ritagliato); coperta = '?' */
O.lente = function (S, q, lx, ly, col, dentro, coperta) {
 var x = S.x; x.save(); x.strokeStyle = 'rgba(220,230,255,.45)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(lx, ly - 9); x.lineTo(q[0] - q[2] * 0.5, q[1] - q[2] * 0.866); x.moveTo(lx, ly + 9); x.lineTo(q[0] - q[2] * 0.5, q[1] + q[2] * 0.866); x.stroke(); x.beginPath(); x.arc(lx, ly, 9, 0, 7); x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.stroke();
 x.beginPath(); x.arc(q[0], q[1], q[2], 0, 7); x.fillStyle = '#0c1836'; x.fill(); x.fillStyle = rgba(col, 0.16); x.fill(); x.save(); x.clip(); if (!coperta) dentro(); x.restore();
 x.beginPath(); x.arc(q[0], q[1], q[2], 0, 7); x.strokeStyle = '#cfdaff'; x.lineWidth = 4; x.stroke(); x.restore(); if (coperta) S.scrivi('?', q[0], q[1], { a: 'center', b: 'middle', d: 60, p: 700, c: C.mu });
};
O.lampi = function (S, L0) { var x = S.x; L0.forEach(function (w) { var k = w.t / 0.55; x.strokeStyle = 'rgba(255,240,170,' + (1 - k) + ')'; x.lineWidth = 2.5; x.beginPath(); x.arc(w.x, w.y, 7 + 16 * k, 0, 7); x.stroke(); }); };
/* carica al centro di una pallina di raggio R: ±1 un segno, altrimenti "2+", "3−" */
O.segno = function (S, X, Y, R, segno, col) {
 var sc = col ? null : 'rgba(8,14,34,.85)'; if (Math.abs(segno) > 1) { S.scrivi(Math.abs(segno) + (segno > 0 ? '+' : '−'), X, Y + 0.5, { a: 'center', b: 'middle', d: R * 1.35, p: 700, c: col || '#fff', o: sc }); return; }
 var x = S.x, q = R * 0.44; x.save(); x.lineCap = 'butt'; x.beginPath(); x.moveTo(X - q, Y); x.lineTo(X + q, Y); if (segno > 0) { x.moveTo(X, Y - q); x.lineTo(X, Y + q); } if (sc) { x.strokeStyle = sc; x.lineCap = 'round'; x.lineWidth = Math.max(1.3, R * 0.24) + 1.8; x.stroke(); x.lineCap = 'butt'; } x.strokeStyle = col || '#fff'; x.lineWidth = Math.max(1.3, R * 0.24); x.stroke(); x.restore();
};
/* barre di concentrazioni in scala logaritmica: righe = [{nome, c, colore, nota}], o = {da: -14, a: 0 (decadi), passo, icona(r, X, Y), coperto, titolo} */
O.barreLog = function (S, a, b, w, righe, o) {
 var x = S.x, d0 = o.da === undefined ? -14 : o.da, d1 = o.a || 0, n = Math.round((d1 - d0) / 2), ww = w - 4; S.scrivi(o.titolo || 'concentrazioni (mol/L), ogni tacca = ×100', a, b - 8, { d: 12.5, c: C.mu });
 righe.forEach(function (s, i) {
  var y = b + i * o.passo + 4; o.icona(s, a + 8, y + 7); S.scrivi(s.nome, a + 24, y + 12, { d: 14, p: 600 }); if (s.nota) S.scrivi(s.nota, a + 30 + S.largo(s.nome, { d: 14, p: 600 }), y + 12, { d: 11.5, c: C.mu }); S.scrivi(o.coperto ? '?' : L.num(s.c), a + w, y + 12, { d: 13.5, p: 600, a: 'right' });
  x.save(); x.fillStyle = 'rgba(159,180,255,.12)'; S.tondo(a, y + 18, ww, 9, 4); x.fill(); if (!o.coperto && s.c > 0) { var f = L.limita((Math.log10(s.c) - d0) / (d1 - d0), 0, 1); x.fillStyle = s.colore; S.tondo(a, y + 18, Math.max(3, f * ww), 9, 4); x.fill(); } x.strokeStyle = 'rgba(10,15,32,.75)'; x.lineWidth = 1; x.beginPath(); for (var k = 1; k < n; k++) { x.moveTo(a + ww * k / n, y + 18); x.lineTo(a + ww * k / n, y + 27); } x.stroke(); x.restore();
 });
};

/* blocco di ghiaccio dal pelo dell'acqua in giù, bordo inferiore irregolare: riquadro (a, b, w, hh) */
O.ghiaccio = function (S, a, b, w, hh) {
 if (hh < 1.5) return; var x = S.x, n = Math.max(5, Math.round(w / 24)), i, giu = Math.min(12, hh * 0.35); x.save(); x.beginPath(); x.moveTo(a, b); x.lineTo(a + w, b); x.lineTo(a + w, b + hh - giu * 0.4);
 for (i = n; i >= 0; i--) x.lineTo(a + w * i / n, b + hh - giu * ((i * 37 % 10) / 10)); x.closePath(); x.fillStyle = lin(x, a, b, a + w * 0.4, b + hh, [[0, 'rgba(236,248,255,.93)'], [0.55, 'rgba(176,218,250,.86)'], [1, 'rgba(208,236,255,.88)']]); x.fill(); x.strokeStyle = 'rgba(245,252,255,.95)'; x.lineWidth = 1.6; x.stroke(); x.clip();
 x.strokeStyle = 'rgba(110,160,215,.55)'; x.lineWidth = 1.2; for (i = 0; i < n; i++) { var X = a + w * (i + 0.4) / n, d = (i * 53 % 17) - 8; x.beginPath(); x.moveTo(X, b); x.lineTo(X + d, b + hh * 0.4); x.lineTo(X + d * 0.2 + 9, b + hh * 0.75); x.moveTo(X + d, b + hh * 0.4); x.lineTo(X - 13, b + hh * 0.62); x.stroke(); } x.restore();
};
/* bollicine che salgono: f = quante (0..1), t = tempo; riquadro (a, b, w, hh) */
O.bolle = function (S, a, b, w, hh, f, t) {
 var x = S.x, n = Math.round(34 * f), i; x.save(); x.lineWidth = 1.2; for (i = 0; i < n; i++) { var v = 0.55 + (i * 29 % 10) / 14, q = (t * v + i * 0.618) % 1, X = a + w * ((i * 0.618) % 1) + Math.sin(t * 3 + i) * 4, r = 2 + 5 * q * (0.6 + (i % 4) * 0.18); if (X < a + r || X > a + w - r) continue; x.beginPath(); x.arc(X, b + hh * (1 - q), r, 0, 7); x.fillStyle = 'rgba(225,240,255,.22)'; x.fill(); x.strokeStyle = 'rgba(235,246,255,.75)'; x.stroke(); } x.restore();
};
/* nuvolette di vapore sopra il punto (X, Y), larghezza w */
O.vapore = function (S, X, Y, w, f, t) { var x = S.x, i; x.save(); for (i = 0; i < 9; i++) { var q = (t * 0.45 + i / 9) % 1, r = 7 + 15 * q; x.globalAlpha = 0.34 * f * (1 - q) * Math.min(1, q * 6); x.fillStyle = '#e8f1ff'; x.beginPath(); x.arc(X + w * (((i * 0.618) % 1) - 0.5) + Math.sin(t + i) * 6, Y - 58 * q, r, 0, 7); x.fill(); } x.restore(); };
/* scala di temperatura verticale "ingrandita": (X, y0 in alto, y1 in basso), da Ta (sotto) a Tb (sopra); segni = [{T, nome, colore, sotto}]; restituisce y(T) */
O.scalaT = function (S, X, y0, y1, Ta, Tb, T, segni, dec) {
 var x = S.x, r = 13; function Y(v) { return y1 - (y1 - y0) * L.limita((v - Ta) / (Tb - Ta), 0, 1); } x.save(); x.fillStyle = 'rgba(200,215,255,.13)'; x.strokeStyle = 'rgba(210,225,255,.8)'; x.lineWidth = 1.8; S.tondo(X - 8, y0 - 12, 16, y1 - y0 + 24, 8); x.fill(); x.stroke(); x.beginPath(); x.arc(X, y1 + 18, r, 0, 7); x.fillStyle = '#ff5b5b'; x.fill(); x.stroke(); var yt = Y(T); x.fillStyle = '#ff5b5b'; x.fillRect(X - 4, yt, 8, y1 + 8 - yt); x.restore();
 var p = L.passoComodo(Tb - Ta, 6), nd = dec === undefined ? Math.max(0, -Math.floor(Math.log10(p) + 1e-9)) : dec; for (var k = Math.ceil(Ta / p - 1e-9); k * p <= Tb + p * 1e-6; k++) { var v = k * p, y = Y(v); S.riga(X - 18, y, X - 9, y, 'rgba(220,230,255,.7)', 1.3); S.scrivi(L.dec(v, nd), X - 22, y, { a: 'right', b: 'middle', d: 12, c: C.mu }); }
 (segni || []).forEach(function (s) { var y = Y(s.T); S.riga(X - 10, y, X + 22, y, s.colore, 2.5); S.scrivi(s.nome, X + 27, y + (s.sposta || 0), { b: 'middle', d: 12.5, p: 600, c: '#fff' }); }); return Y;
};

/* rilievo sferico per atomi e ioni: colore esadecimale */
O.sfera = function (x, a, b, r, col) {
 var q = x.createRadialGradient(a - r * 0.35, b - r * 0.4, r * 0.08, a, b, r); q.addColorStop(0, '#ffffff'); q.addColorStop(0.28, chiaro(col, 0.25)); q.addColorStop(0.75, col); q.addColorStop(1, scuro(col, 0.45)); x.fillStyle = q; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill();
};
function parti(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
function chiaro(c, f) { var p = parti(c); return 'rgb(' + p.map(function (v) { return Math.round(v + (255 - v) * f); }).join(',') + ')'; }
function scuro(c, f) { var p = parti(c); return 'rgb(' + p.map(function (v) { return Math.round(v * (1 - f)); }).join(',') + ')'; }
O.parti = parti; O.chiaro = chiaro; O.scuro = scuro;

L.ogg = O;
if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
