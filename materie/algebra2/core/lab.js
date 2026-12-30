/* Algebra lineare, 2° semestre · attrezzi dei laboratori (AlgLab2): matrici scritte e calcolate, frecce, poligoni, curve f(x, y) = 0, figure nello spazio.
 * L'impaginazione è quella di materie/analisi/core/banco.js (AnBanco): qui solo ciò che serve all'algebra.
 *  testo:   mt([[1, 2], [3, 4]]) → "[[1, 2], [3, 4]]" (come nelle domande del sito), vt(v), nu(x) numero o frazione semplice, mh(M, nome) matrice in HTML per `tabella`
 *  conti:   det, mul, mv, tr, inv, dot, nor, cross, piu, per, id, minore, simm (autovalori e autovettori di una matrice simmetrica, dal più grande), rango
 *  piano:   fr(G, da, a, {col, et}), poli(G, punti, {col, alfa}), curva(G, f, {col}), cerchio(M, c, n) → punti dell'immagine del cerchio unitario
 *  spazio:  p3(G, v) → [x, y] sullo schermo; assi3, fr3, seg3, poli3, linea3, testo3 — le figure hanno gira: [giro, altezza]
 * Numeri in virgola mobile: gli esempi hanno dati piccoli, e ogni risposta è ricontrollata nei test. */
(function (g) {
'use strict';
var nodo = typeof require !== 'undefined' && typeof module !== 'undefined';
var B = g.AnBanco || (nodo ? require('../../analisi/core/banco.js') : null), N = g.FisNum || (nodo ? require('../../fisica/core/num.js') : null), COL = (g.AnGraf || (nodo ? require('../../analisi/core/grafico.js') : null) || {}).COL || {};
var A = { COL: COL };
function meno(s) { return String(s).replace(/-/g, '−'); }
/* 0,5 → 1/2; un numero che non è una frazione con denominatore ≤ 60 resta decimale */
A.nu = function (x) { if (Math.abs(x) < 1e-10) return '0'; for (var d = 1; d <= 60; d++) { var n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9 * d) return meno(n) + (d > 1 ? '/' + d : ''); } return N.fmt(x, 4); };
A.vt = function (v) { return '(' + v.map(A.nu).join(', ') + ')'; };
A.mt = function (M) { return '[' + M.map(function (r) { return '[' + r.map(A.nu).join(', ') + ']'; }).join(', ') + ']'; };
/* somma scritta bene: som([2, -1], ['x', 'y']) → 2x − y */
A.som = function (c, l) { var o = ''; c.forEach(function (k, i) { if (Math.abs(k) < 1e-12) return; var a = Math.abs(k), t = A.nu(a); if (l[i] && t === '1') t = ''; else if (l[i] && t.indexOf('/') > 0) t = '(' + t + ')'; o += (o ? k < 0 ? ' − ' : ' + ' : k < 0 ? '−' : '') + t + l[i]; }); return o || '0'; };
A.mh = function (M, nome, segna) {
 var n = M[0].length, c = M.map(function (r, i) { return r.map(function (x, j) { return '<span' + (segna && segna(i, j) ? ' style="color:' + COL.g + ';font-weight:700"' : '') + '>' + (typeof x === 'string' ? x : A.nu(x)) + '</span>'; }).join(' '); }).join(' ');
 return '<span style="display:inline-flex;align-items:center;gap:6px;margin:4px 14px 4px 0;font-size:15px">' + (nome ? '<span>' + nome + ' =</span>' : '') + '<span style="display:inline-grid;grid-template-columns:repeat(' + n + ',auto);column-gap:.8em;text-align:center;line-height:1.4;padding:.05em .45em;border:solid;border-width:0 1.5px;border-radius:.5em">' + c + '</span></span>';
};
/* ---------- conti ---------- */
A.id = function (n) { var o = [], i, j; for (i = 0; i < n; i++) { o.push([]); for (j = 0; j < n; j++) o[i].push(i === j ? 1 : 0); } return o; };
A.dot = function (a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); };
A.nor = function (a) { return Math.sqrt(A.dot(a, a)); };
A.per = function (k, a) { return a.map(function (x) { return Array.isArray(x) ? A.per(k, x) : k * x; }); };
A.piu = function (a, b, k) { k = k === undefined ? 1 : k; return a.map(function (x, i) { return Array.isArray(x) ? A.piu(x, b[i], k) : x + k * b[i]; }); };
A.tr = function (M) { return M[0].map(function (_, j) { return M.map(function (r) { return r[j]; }); }); };
A.mul = function (P, Q) { var T = A.tr(Q); return P.map(function (r) { return T.map(function (c) { return A.dot(r, c); }); }); };
A.mv = function (M, v) { return M.map(function (r) { return A.dot(r, v); }); };
A.minore = function (M, i, j) { return M.filter(function (_, a) { return a !== i; }).map(function (r) { return r.filter(function (_, b) { return b !== j; }); }); };
A.det = function (M) { return M.length === 1 ? M[0][0] : M[0].reduce(function (s, x, j) { return x ? s + (j % 2 ? -1 : 1) * x * A.det(A.minore(M, 0, j)) : s; }, 0); };
A.inv = function (M) { var d = A.det(M); return M.map(function (r, i) { return r.map(function (_, j) { return ((i + j) % 2 ? -1 : 1) * (M.length === 1 ? 1 : A.det(A.minore(M, j, i))) / d; }); }); };
A.traccia = function (M) { return M.reduce(function (s, r, i) { return s + r[i]; }, 0); };
A.cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
A.rango = function (M) { M = M.map(function (r) { return r.slice(); }); var r = 0, i, j, k; for (j = 0; j < M[0].length && r < M.length; j++) { var p = r; for (i = r; i < M.length; i++) if (Math.abs(M[i][j]) > Math.abs(M[p][j])) p = i; if (Math.abs(M[p][j]) < 1e-7) continue; var t = M[p]; M[p] = M[r]; M[r] = t; for (i = r + 1; i < M.length; i++) { var q = M[i][j] / M[r][j]; for (k = j; k < M[0].length; k++) M[i][k] -= q * M[r][k]; } r++; } return r; };
/* autovalori (decrescenti) e autovettori unitari di una matrice simmetrica: rotazioni di Jacobi */
A.simm = function (M) {
 var n = M.length, a = M.map(function (r) { return r.slice(); }), v = A.id(n), s, i, j, k;
 for (s = 0; s < 60; s++) for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) { if (Math.abs(a[i][j]) < 1e-14) continue; var t = 0.5 * Math.atan2(2 * a[i][j], a[j][j] - a[i][i]), c = Math.cos(t), q = Math.sin(t); for (k = 0; k < n; k++) { var x = a[k][i], y = a[k][j]; a[k][i] = c * x - q * y; a[k][j] = q * x + c * y; } for (k = 0; k < n; k++) { x = a[i][k]; y = a[j][k]; a[i][k] = c * x - q * y; a[j][k] = q * x + c * y; x = v[k][i]; y = v[k][j]; v[k][i] = c * x - q * y; v[k][j] = q * x + c * y; } }
 return A.tr(v).map(function (u, k) { return { val: Math.abs(a[k][k]) < 1e-11 ? 0 : a[k][k], vet: u }; }).sort(function (p, q) { return q.val - p.val; });
};
/* autovalori reali di una 2 × 2, dal più grande; [] se complessi */
A.auto2 = function (M) { var t = A.traccia(M), d = A.det(M), D = t * t - 4 * d; if (D < -1e-12) return []; D = Math.sqrt(Math.max(0, D)); return D < 1e-7 ? [t / 2] : [(t + D) / 2, (t - D) / 2]; };
/* un autovettore di una 2 × 2 (null se ogni vettore va bene) */
A.nucleo2 = function (M, l) { var r = Math.abs(M[0][0] - l) + Math.abs(M[0][1]) > Math.abs(M[1][0]) + Math.abs(M[1][1] - l) ? [M[0][0] - l, M[0][1]] : [M[1][0], M[1][1] - l]; return Math.abs(r[0]) + Math.abs(r[1]) < 1e-9 ? null : [-r[1], r[0]]; };
/* il multiplo intero più piccolo di un vettore quasi razionale */
A.intero = function (v) { for (var k = 1; k <= 60; k++) { var m = Math.max.apply(null, v.map(Math.abs)), w = v.map(function (x) { return x * k / m; }); if (w.every(function (x) { return Math.abs(x - Math.round(x)) < 1e-6 * k; })) return w.map(Math.round).map(function (x) { return x || 0; }); } return v; };

/* ---------- piano ---------- */
function punta(G, X1, Y1, X2, Y2, col, larg) { var ctx = G.ctx, d = Math.hypot(X2 - X1, Y2 - Y1); if (d < 1) return; var ux = (X2 - X1) / d, uy = (Y2 - Y1) / d, L = Math.min(12, d * 0.45); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = larg || 2.6; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(X1, Y1); ctx.lineTo(X2 - ux * L * 0.7, Y2 - uy * L * 0.7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X2, Y2); ctx.lineTo(X2 - ux * L - uy * L * 0.42, Y2 - uy * L + ux * L * 0.42); ctx.lineTo(X2 - ux * L + uy * L * 0.42, Y2 - uy * L - ux * L * 0.42); ctx.fill(); }
/* nome accanto alla punta, dalla parte in cui va la freccia, sempre dentro il riquadro */
function nome(G, s, X, Y, dx, dy, col) { var ctx = G.ctx, d = Math.hypot(dx, dy) || 1; ctx.font = 'bold 14px system-ui,sans-serif'; var w = ctx.measureText(s).width, x = X + dx / d * 14 - (dx < 0 ? w : 0) - (Math.abs(dx) < d * 0.3 ? (dx < 0 ? -w - 6 : -6) : 0), y = Y + dy / d * 14 + 5; x = Math.max(8, Math.min(G.W - w - 8, x)); y = Math.max(18, Math.min(G.H - 10, y)); ctx.fillStyle = 'rgba(11,16,32,0.72)'; ctx.fillRect(x - 3, y - 13, w + 6, 18); ctx.fillStyle = col; ctx.fillText(s, x, y); }
A.fr = function (G, a, b, q) { var X = G.px(a[0]), Y = G.py(a[1]), Z = G.px(b[0]), T = G.py(b[1]); punta(G, X, Y, Z, T, q.col || '#fff', q.larg); if (q.et) nome(G, q.et, Z, T, Z - X, T - Y, q.col || '#fff'); };
A.riempi = function (G, P, q) { var ctx = G.ctx; ctx.beginPath(); P.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.globalAlpha = q.alfa === undefined ? 0.22 : q.alfa; ctx.fillStyle = q.col; ctx.fill(); ctx.globalAlpha = 1; if (q.bordo !== 0) { ctx.strokeStyle = q.bordo || q.col; ctx.lineWidth = q.larg || 1.6; ctx.setLineDash(q.tratt ? [6, 5] : []); ctx.stroke(); ctx.setLineDash([]); } };
A.poli = function (G, P, q) { A.riempi(G, P.map(function (p) { return [G.px(p[0]), G.py(p[1])]; }), q); };
A.retta = function (G, p, v, q) { var k = (G.V[1] - G.V[0] + G.V[3] - G.V[2]) / A.nor(v) * 2; G.segmento(p[0] - k * v[0], p[1] - k * v[1], p[0] + k * v[0], p[1] + k * v[1], q); };
A.cerchio = function (M, n) { var o = []; n = n || 96; for (var i = 0; i < n; i++) { var t = 2 * Math.PI * i / n; o.push(A.mv(M, [Math.cos(t), Math.sin(t)])); } return o; };
/* una F e il suo quadrato: si vede se la figura è girata o rovesciata */
A.EFFE = [[0.2, 0.15], [0.2, 0.9], [0.8, 0.9], [0.8, 0.72], [0.4, 0.72], [0.4, 0.6], [0.68, 0.6], [0.68, 0.43], [0.4, 0.43], [0.4, 0.15]];
/* curva f(x, y) = 0: quadretti con il segno negli angoli, zero per interpolazione */
A.curva = function (G, f, q) {
 var ctx = G.ctx, D = 5, n = Math.ceil(G.W / D), m = Math.ceil(G.H / D), i, j, V = [], P; q = q || {};
 for (j = 0; j <= m; j++) { V.push([]); for (i = 0; i <= n; i++) V[j].push(f(G.ix(i * D), G.iy(j * D)) || 1e-12); }
 ctx.strokeStyle = q.col || COL.f; ctx.lineWidth = q.larg || 2.4; ctx.setLineDash([]); ctx.beginPath();
 function z(a, b, x1, y1, x2, y2) { if ((a > 0) !== (b > 0)) { var t = a / (a - b); P.push([x1 + t * (x2 - x1), y1 + t * (y2 - y1)]); } }
 for (j = 0; j < m; j++) for (i = 0; i < n; i++) { var x = i * D, y = j * D, a = V[j][i], b = V[j][i + 1], c = V[j + 1][i + 1], d = V[j + 1][i]; P = []; z(a, b, x, y, x + D, y); z(b, c, x + D, y, x + D, y + D); z(d, c, x, y + D, x + D, y + D); z(a, d, x, y, x, y + D); for (var k = 0; k + 1 < P.length; k += 2) { ctx.moveTo(P[k][0], P[k][1]); ctx.lineTo(P[k + 1][0], P[k + 1][1]); } }
 ctx.stroke();
};
/* zone di segno di f, a quadretti */
A.segni = function (G, f, D) { var ctx = G.ctx; D = D || 8; ctx.save(); ctx.globalAlpha = 0.13; for (var X = 6; X < G.W - 6; X += D) for (var Y = 6; Y < G.H - 6; Y += D) { var v = f(G.ix(X + D / 2), G.iy(Y + D / 2)); if (Math.abs(v) < 1e-12) continue; ctx.fillStyle = v > 0 ? COL.ok : COL.no; ctx.fillRect(X, Y, Math.min(D, G.W - 6 - X), Math.min(D, G.H - 6 - Y)); } ctx.restore(); };

/* ---------- spazio: x viene verso chi guarda, z in alto; proiezione parallela, quindi il parallelismo si vede ---------- */
A.p3 = function (G, v) { var a = G.az * Math.PI / 180, e = G.el * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), x = -sa * v[0] + ca * v[1], d = ca * v[0] + sa * v[1]; return [x, v[2] * Math.cos(e) - d * Math.sin(e), d * Math.cos(e) + v[2] * Math.sin(e)]; };
function px3(G, v) { var p = A.p3(G, v); return [G.px(p[0]), G.py(p[1])]; }
A.assi3 = function (G, R) { [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(function (e, i) { var a = px3(G, A.per(-R * 0.35, e)), b = px3(G, A.per(R, e)); punta(G, a[0], a[1], b[0], b[1], 'rgba(255,255,255,0.45)', 1.3); nome(G, 'xyz'[i], b[0], b[1], b[0] - a[0], b[1] - a[1], '#cfd6ea'); }); };
A.fr3 = function (G, a, b, q) { var p = px3(G, a), r = px3(G, b); punta(G, p[0], p[1], r[0], r[1], q.col || '#fff', q.larg); if (q.et) nome(G, q.et, r[0], r[1], r[0] - p[0], r[1] - p[1], q.col || '#fff'); };
A.seg3 = function (G, a, b, q) { var p = A.p3(G, a), r = A.p3(G, b); G.segmento(p[0], p[1], r[0], r[1], q); };
A.linea3 = function (G, P, q) { B.spezzata(G, P.map(function (v) { return A.p3(G, v); }), q); };
A.poli3 = function (G, P, q) { A.riempi(G, P.map(function (v) { return px3(G, v); }), q); };
A.punto3 = function (G, v, q) { var p = A.p3(G, v); G.punto(p[0], p[1], q); };
/* pezzo quadrato del piano per p con vettori direzione unitari u, w */
A.piano3 = function (G, p, u, w, R, q) { A.poli3(G, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (s) { return A.piu(A.piu(p, u, s[0] * R), w, s[1] * R); }), q); };
/* due vettori unitari ortogonali fra loro e a n */
A.base = function (n) { var k = Math.abs(n[0]) < 0.9 * A.nor(n) ? [1, 0, 0] : [0, 1, 0], u = A.cross(n, k), w; u = A.per(1 / A.nor(u), u); w = A.cross(n, u); return [u, A.per(1 / A.nor(w), w)]; };
/* parallelepipedo su tre vettori: le facce dietro prima */
A.scatola3 = function (G, u, v, w, q) { var F = [[u, v, w], [v, w, u], [w, u, v]], L = []; F.forEach(function (t) { [[0, 0, 0], t[2]].forEach(function (o) { var P = [o, A.piu(o, t[0]), A.piu(A.piu(o, t[0]), t[1]), A.piu(o, t[1])]; L.push([P.reduce(function (s, p) { return s + A.p3(G, p)[2]; }, 0), P]); }); }); L.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (f) { A.poli3(G, f[1], { col: q.col, alfa: q.alfa || 0.12, larg: 1.3 }); }); };
/* rotazione di angolo t (radianti) attorno a n; riflessione rispetto al piano ortogonale a n */
A.rot3 = function (n, t) { var u = A.per(1 / A.nor(n), n), c = Math.cos(t), s = Math.sin(t), K = [[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]; return A.id(3).map(function (r, i) { return r.map(function (x, j) { return c * x + (1 - c) * u[i] * u[j] + s * K[i][j]; }); }); };
A.rif = function (n) { var q = A.dot(n, n); return A.id(n.length).map(function (r, i) { return r.map(function (x, j) { return x - 2 * n[i] * n[j] / q; }); }); };
g.AlgLab2 = A;
if (nodo) module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
