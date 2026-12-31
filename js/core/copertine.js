/* Copertine delle materie: un colore e un disegno per ciascuna, uguali in Oggi, in Materie e nella pagina della materia.
 * COPERTINE.di(id, classe) -> HTML del riquadro (decorativo: i lettori di schermo lo saltano); COPERTINE.stile(id) -> ' style="--mat:r,g,b"' per colorare un riquadro.
 * I disegni sono calcolati, non immagini: pesano poco, restano nitidi e funzionano senza rete. Colori in terne r,g,b per poterli usare con rgba(var(--mat), …).
 * Una materia nuova: aggiungere il colore in C e il disegno in F (600 × 160, y verso il basso); senza, prende quelli neutri. */
(function (g) {
'use strict';
var C = { chimica: '60,207,142', fisica: '255,122,107', analisi: '74,170,255', analisi2: '74,210,230', algebra: '255,178,70', algebra2: '176,140,255', disegno: '255,140,190', materiali: '190,220,90', analisi_ii: '110,150,255', fisica_ii: '255,196,60' }, NEUTRO = '120,140,255', FATTE = {};
function n(x) { return Math.round(x * 10) / 10; }
function lin(P, a) { return '<path d="' + P.map(function (p, i) { return (i ? 'L' : 'M') + n(p[0]) + ' ' + n(p[1]); }).join('') + '" ' + (a || '') + '/>'; }
function curva(f, a, b, k, st) { var P = []; for (var i = 0; i <= k; i++) P.push(f(a + (b - a) * i / k)); return lin(P, st); }
function cer(x, y, r, a) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" ' + (a || '') + '/>'; }
/* freccia piena da p a q */
function fr(p, q, a) { var t = Math.atan2(q[1] - p[1], q[0] - p[0]), c = function (s) { return [q[0] - 11 * Math.cos(t + s), q[1] - 11 * Math.sin(t + s)]; }; return lin([p, q], a) + '<path class="pi" d="M' + [q, c(0.4), c(-0.4)].map(function (z) { return n(z[0]) + ' ' + n(z[1]); }).join('L') + 'Z"/>'; }
var LE = 'class="le"', FO = 'class="fo"', TR = 'class="tr"', CH = 'class="ch"';
var F = {
 /* benzene, acqua e un orbitale p */
 chimica: function () {
  var s = '', R = 46, X = 470, Y = 80, V = [0, 1, 2, 3, 4, 5].map(function (i) { return [X + R * Math.sin(i * Math.PI / 3), Y - R * Math.cos(i * Math.PI / 3)]; });
  s += lin(V.concat([V[0]]), FO) + cer(X, Y, 26, LE); V.forEach(function (v) { var d = [v[0] - X, v[1] - Y], h = [X + d[0] * 1.55, Y + d[1] * 1.55]; s += lin([v, h], LE) + cer(v[0], v[1], 7, 'class="pi"') + cer(h[0], h[1], 5, CH); });
  [[330, 58, 0.5], [285, 116, 2.4], [560, 26, 1.2]].forEach(function (w) { [w[2] - 0.912, w[2] + 0.912].forEach(function (t) { var h = [w[0] + 27 * Math.cos(t), w[1] + 27 * Math.sin(t)]; s += lin([[w[0], w[1]], h], FO) + cer(h[0], h[1], 6, CH); }); s += cer(w[0], w[1], 10, 'class="pi"'); });
  [1, -1].forEach(function (v) { s += curva(function (t) { var r = 58 * Math.cos(t); return [175 + r * Math.sin(t) * 0.95, 80 - v * r * Math.cos(t)]; }, -Math.PI / 2, Math.PI / 2, 40, v > 0 ? 'class="ar"' : FO); }); return s + lin([[175, 10], [175, 150]], TR);
 },
 /* piano inclinato con le forze, moto di un proiettile con la velocità */
 fisica: function () {
  var s = lin([[20, 140], [230, 140], [230, 40], [20, 140]], FO), t = Math.atan2(-100, 210), u = [Math.cos(t), Math.sin(t)], m = [Math.sin(t), -Math.cos(t)], b = [135, 85.2], q = function (a, c) { return [b[0] + a * u[0] + c * m[0], b[1] + a * u[1] + c * m[1]]; };
  s += lin([q(-20, 0), q(20, 0), q(20, 28), q(-20, 28), q(-20, 0)], 'class="ar"'); var G = q(0, 14); s += fr(G, [G[0], G[1] + 58], LE) + fr(G, [G[0] + 48 * m[0], G[1] + 48 * m[1]], LE);
  var y = function (x) { return 140 - 1.9 * x + 1.9 * x * x / 290; }, p = function (x) { return [290 + x, y(x)]; }; s += curva(p, 0, 290, 50, TR) + lin([[270, 140], [595, 140]], FO);
  [0, 72, 145, 218].forEach(function (x) { var d = -1.9 + 3.8 * x / 290, P = p(x); s += fr(P, [P[0] + 34, P[1] + 34 * d], LE) + cer(P[0], P[1], 6.5, 'class="pi"'); }); return s;
 },
 /* grafico con area, tangente e rettangoli */
 analisi: function () {
  var f = function (x) { return 78 - 44 * Math.sin((x - 60) / 62) + (x - 300) * -0.04; }, d = function (x) { return -44 / 62 * Math.cos((x - 60) / 62) - 0.04; }, P = function (x) { return [x, f(x)]; }, s = lin([[20, 140], [590, 140]], FO) + lin([[50, 155], [50, 8]], FO), A = [[330, 140]];
  for (var x = 330; x <= 480; x += 5) A.push(P(x)); A.push([480, 140]); s += lin(A, 'class="ar" stroke="none"'); for (x = 330; x < 480; x += 25) s += lin([[x, 140], [x, f(x + 12.5)], [x + 25, f(x + 12.5)], [x + 25, 140]], FO);
  var a = 205; return s + curva(P, 50, 585, 90, LE) + lin([[a - 85, f(a) - 85 * d(a)], [a + 85, f(a) + 85 * d(a)]], TR) + cer(a, f(a), 6.5, 'class="pi"');
 },
 /* campo di pendenze di u' = u(1 − u) con tre soluzioni */
 analisi2: function () {
  var s = '', Y = function (u) { return 125 - 85 * u; }, T = function (t) { return 300 + 60 * t; };
  for (var t = -4.5; t <= 4.8; t += 0.5) for (var u = -0.2; u <= 1.4; u += 0.2) { var p = u * (1 - u) * -85 / 60, k = 9 / Math.sqrt(1 + p * p); s += lin([[T(t) - k, Y(u) - k * p], [T(t) + k, Y(u) + k * p]], FO); }
  [-2.4, 0, 2.2].forEach(function (c, i) { s += curva(function (t) { return [T(t), Y(1 / (1 + Math.exp(c - t)))]; }, -4.8, 4.8, 60, i === 1 ? LE : 'class="le me"'); });
  s += curva(function (t) { return [T(t), Y(1 / (1 - 0.32 * Math.exp(-t - 3.6)))]; }, -4.4, 4.8, 60, 'class="le me"'); return s + lin([[12, Y(1)], [588, Y(1)]], TR) + cer(T(0), Y(0.5), 6.5, 'class="pi"');
 },
 /* reticolo trasformato con la base e la sua immagine */
 algebra: function () {
  var O = [300, 92], a = [58, -14], b = [22, -48], s = '', q = function (i, j) { return [O[0] + i * a[0] + j * b[0], O[1] + i * a[1] + j * b[1]]; };
  for (var i = -5; i <= 5; i++) s += lin([q(i, -4), q(i, 4)], FO); for (i = -4; i <= 4; i++) s += lin([q(-6, i), q(6, i)], FO);
  return s + lin([q(0, 0), q(1, 0), q(1, 1), q(0, 1), q(0, 0)], 'class="ar"') + fr(q(0, 0), q(1, 0), LE) + fr(q(0, 0), q(0, 1), LE) + fr(q(0, 0), q(3, 1), 'class="le me"') + lin([q(3, 0), q(3, 1), q(0, 1)], TR) + cer(O[0], O[1], 5, 'class="pi"');
 },
 /* ellisse e iperbole con gli stessi fuochi, sugli assi principali */
 algebra2: function () {
  var O = [330, 80], th = -0.2, q = function (x, y) { return [O[0] + x * Math.cos(th) - y * Math.sin(th), O[1] + x * Math.sin(th) + y * Math.cos(th)]; }, c = 100, a = 122, b = Math.sqrt(a * a - c * c), A = 62, B = Math.sqrt(c * c - A * A);
  var s = lin([q(-300, 0), q(250, 0)], TR) + lin([q(0, -95), q(0, 95)], TR) + curva(function (t) { return q(a * Math.cos(t), b * Math.sin(t)); }, 0, 2 * Math.PI, 90, 'class="ar"');
  [1, -1].forEach(function (v) { s += curva(function (t) { return q(v * A * Math.cosh(t), B * Math.sinh(t)); }, -1.3, 1.3, 40, LE) + cer(q(v * c, 0)[0], q(v * c, 0)[1], 6, 'class="pi"') + lin([q(-150, -150 * v * B / A), q(150, 150 * v * B / A)], FO); }); return s;
 },
 /* vite a testa esagonale: due viste allineate con gli assi */
 disegno: function () {
  var s = '', X = 480, Y = 80, R = 52, H = R * Math.sqrt(3) / 2, V = [0, 1, 2, 3, 4, 5].map(function (i) { return [X + R * Math.sin(i * Math.PI / 3), Y - R * Math.cos(i * Math.PI / 3)]; });
  s += lin(V.concat([V[0]]), LE) + cer(X, Y, H, FO) + cer(X, Y, 24, LE).replace('/>', ' stroke-dasharray="7 4"/>');
  s += lin([[300, Y - R], [336, Y - R], [336, Y + R], [300, Y + R], [300, Y - R]], LE) + lin([[300, Y - R / 2], [336, Y - R / 2]], LE) + lin([[300, Y + R / 2], [336, Y + R / 2]], LE);
  s += lin([[300, Y - 24], [88, Y - 24], [80, Y - 16], [80, Y + 16], [88, Y + 24], [300, Y + 24]], 'class="ar"') + lin([[88, Y - 24], [88, Y + 24]], LE) + lin([[88, Y - 19], [215, Y - 19]], FO) + lin([[88, Y + 19], [215, Y + 19]], FO) + lin([[215, Y - 24], [215, Y + 24]], LE);
  return s + '<path class="as" d="M55 80H560M480 14V146"/>' + lin([[336, Y - R], [X, Y - R]], FO) + lin([[336, Y + R], [X, Y + R]], FO) + fr([190, 140], [80, 140], FO) + fr([190, 140], [300, 140], FO);
 },
 /* reticolo cristallino con una dislocazione a spigolo, curva di trazione con lo scarico, provino */
 materiali: function () {
  var s = '', i, j, P = function (i, j) { var x = 34 + 30 * i, y = 24 + 28 * j, d = x - 109, h = y - 80; return j < 2 ? [x, y] : [x + 15 * d / (Math.abs(d) + 26) * Math.exp(-Math.max(0, h) / 60) * -0.9, y]; };
  for (j = 0; j < 5; j++) for (i = 0; i < 6; i++) { if (j > 1 && i === 5) continue; var p = P(i, j); if (j > 1) p[0] += 15; s += cer(p[0], p[1], 7.5, j < 2 && i === 3 ? 'class="pi"' : CH); }
  s += lin([[96, 80], [152, 80]], LE) + lin([[124, 80], [124, 58]], LE);
  var f = function (x) { return x < 22 ? 138 - 3.2 * x : 67.6 - 40 * Math.sin(Math.min(1.9, (x - 22) / 110)) + (x > 160 ? (x - 160) * (x - 160) / 90 : 0); }, Q = function (x) { return [262 + x, f(x)]; }, A = [[262, 138]];
  for (i = 0; i <= 110; i += 5) A.push(Q(i)); A.push([372 - (138 - f(110)) / 3.2, 138]); s += lin(A.concat([A[0]]), 'class="ar" stroke="none"') + lin([[250, 138], [460, 138]], FO) + lin([[262, 150], [262, 12]], FO) + curva(Q, 0, 188, 94, LE) + lin([[372, f(110)], [372 - (138 - f(110)) / 3.2, 138]], TR) + cer(372, f(110), 6.5, 'class="pi"');
  return s + lin([[508, 34], [508, 48], [518, 58], [518, 102], [508, 112], [508, 126], [552, 126], [552, 112], [542, 102], [542, 58], [552, 48], [552, 34], [508, 34]], LE) + lin([[518, 66], [542, 66]], FO) + lin([[518, 94], [542, 94]], FO) + fr([530, 30], [530, 6], FO) + fr([530, 130], [530, 154], FO);
 },
 /* un paraboloide a rete, le sue curve di livello viste dall'alto e il gradiente che le taglia ad angolo retto */
 analisi_ii: function () {
  var s = '', i, r, P = function (r, t) { return [165 + 118 * r * Math.cos(t), 122 - 96 * r * r + 34 * r * Math.sin(t)]; }, X = 455, Y = 80, E = function (k, t) { return [X + 112 * k * Math.cos(t), Y + 66 * k * Math.sin(t)]; };
  for (i = 0; i < 12; i++) s += curva(function (r) { return P(r, i * Math.PI / 6); }, 0, 1, 14, FO); for (r = 0.25; r < 0.9; r += 0.25) s += curva(function (t) { return P(r, t); }, 0, 2 * Math.PI, 40, FO); s += curva(function (t) { return P(1, t); }, 0, 2 * Math.PI, 60, LE);
  s += curva(function (t) { return E(0.3, t); }, 0, 2 * Math.PI, 40, 'class="ar"'); [0.55, 0.8, 1.05].forEach(function (k) { s += curva(function (t) { return E(k, t); }, 0, 2 * Math.PI, 60, k === 0.8 ? LE : FO); });
  [-0.6, 0.9, 2.3, 3.9].forEach(function (t) { var p = E(0.8, t), g = [(p[0] - X) / 12544, (p[1] - Y) / 4356], m = Math.hypot(g[0], g[1]); s += fr(p, [p[0] + 30 * g[0] / m, p[1] + 30 * g[1] / m], LE) + cer(p[0], p[1], 5, 'class="pi"'); }); return s;
 },
 /* linee di forza di due cariche opposte, calcolate passo per passo, e un solenoide attraversato dal campo */
 fisica_ii: function () {
  var s = '', i, j, a = [112, 80], b = [232, 80];
  for (i = 0; i < 14; i++) { var t = 2 * Math.PI * (i + 0.5) / 14, p = [a[0] + 13 * Math.cos(t), a[1] + 13 * Math.sin(t)], P = [p]; for (j = 0; j < 260; j++) { var u = [p[0] - a[0], p[1] - a[1]], v = [p[0] - b[0], p[1] - b[1]], m = Math.pow(Math.hypot(u[0], u[1]), 3), n = Math.pow(Math.hypot(v[0], v[1]), 3), x = u[0] / m - v[0] / n, y = u[1] / m - v[1] / n, l = Math.hypot(x, y); if (Math.hypot(v[0], v[1]) < 13) break; p = [p[0] + 3 * x / l, p[1] + 3 * y / l]; if (j % 3 === 2) P.push(p); } P.push(p); s += lin(P, i % 3 === 1 ? LE : FO); }
  s += cer(a[0], a[1], 12, 'class="pi"') + cer(b[0], b[1], 12, CH) + lin([[106, 80], [118, 80]], LE) + lin([[112, 74], [112, 86]], LE) + lin([[226, 80], [238, 80]], LE);
  for (i = -1; i < 2; i++) s += fr([345, 80 + 18 * i], [575, 80 + 18 * i], FO);
  return s + curva(function (t) { return [385 + 15 * t / Math.PI + 13 * Math.sin(t), 80 - 44 * Math.cos(t)]; }, 0, 14 * Math.PI - 5 * Math.PI, 260, LE);
 }
};
function neutro() { var s = ''; for (var i = 0; i < 7; i++) s += curva(function (x) { return [x, 80 + (14 + 7 * i) * Math.sin(x / 70 + i * 0.5)]; }, 0, 600, 80, i === 3 ? LE : FO); return s; }
var X = {
 colore: function (id) { return C[id] || NEUTRO; },
 stile: function (id) { return ' style="--mat:' + X.colore(id) + '"'; },
 disegno: function (id) { return FATTE[id] || (FATTE[id] = (F[id] || neutro)()); },
 di: function (id, cl) { return '<div class="si-cop' + (cl ? ' ' + cl : '') + '"' + X.stile(id) + ' aria-hidden="true"><svg viewBox="0 0 600 160" preserveAspectRatio="xMidYMid slice" focusable="false">' + X.disegno(id) + '</svg></div>'; },
 materie: Object.keys(F)
};
g.COPERTINE = X; if (typeof module !== 'undefined') module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
