/* Fisica · Blocco 1 · Moto rettilineo: il corpo sulla pista e i tre grafici x(t), v(t), a(t) uno sopra l'altro con lo stesso tempo. La v(t) si disegna
 * trascinando i nodi; l'area sotto v tra t₁ e t₂ dà spostamento (con segno) e strada fatta (senza segno).
 * Leggi, spostamento e distanza da legge(), spostamento(), distanza() (atlante.js); qui la v(t) a tratti dritti. Test: tests/lab_fisica_b1_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), DT = 2, NODI = ['n0', 'n1', 'n2', 'n3', 'n4', 'n5'];
function K1() { return (g.AtlasFisB1 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
function par(x) { return x < 0 ? '(' + n3(x) + ')' : n3(x); }
function segno(x) { return (x < 0 ? '−' : '+') + n3(Math.abs(x)); }

/* v(t) disegnata: tratti dritti tra i nodi, uno ogni DT secondi. a = pendenza di ogni tratto, x = area esatta (trapezi) */
function disegnata(V) {
 var n = V.length - 1, X = [0], i, Z = [], seg = 0, j = 0, T = n * DT; for (i = 0; i < n; i++) X.push(X[i] + (V[i] + V[i + 1]) / 2 * DT);
 for (i = 0; i <= n; i++) { var s = V[i] > 0 ? 1 : V[i] < 0 ? -1 : 0; if (!s) continue; if (seg && s !== seg) Z.push(j === i - 1 ? (j + V[j] / (V[j] - V[i])) * DT : (j + 1) * DT); seg = s; j = i; }
 function q(t) { return Math.max(0, Math.min(n - 1, Math.floor(t / DT + 1e-9))); }
 return { id: 'mio', T: T, nodi: V, a: function (t) { var k = q(t); return (V[k + 1] - V[k]) / DT; }, v: function (t) { var k = q(t); return V[k] + (V[k + 1] - V[k]) * (t / DT - k); },
  x: function (t) { var k = q(t), u = t - k * DT; return X[k] + V[k] * u + (V[k + 1] - V[k]) / DT * u * u / 2; }, zeriV: function (a, b) { return Z.filter(function (z) { return z > a && z < b; }); }, nome: 'Disegni tu v(t)', descr: 'v(t) a tratti dritti' };
}
function leggeDi(p) {
 return p.id === 'mio' ? disegnata(NODI.map(function (k) { return p[k]; })) : K1().legge(p.id, p.id === 'tratti' ? { a: p.acc, t1: p.ta, tu: p.tu } : p.id === 'verticale' ? { v0: p.v0 } : p.id === 'viscoso' ? { v0: p.vv, k: p.kv } : p.id === 'lineare' ? { V0: p.V0, tau: p.tau } : { v0: p.va, k: p.ka });
}
/* parametri del laboratorio da una legge() di atlante.js (domande) */
function daLegge(L, p) { var q = L.par; p.id = L.id; if (L.id === 'tratti') { p.acc = q.a; p.ta = q.t1; p.tu = q.tu; } else if (L.id === 'verticale') p.v0 = q.v0; else if (L.id === 'viscoso') { p.vv = q.v0; p.kv = q.k; } else if (L.id === 'lineare') { p.V0 = q.V0; p.tau = q.tau; } else { p.va = q.v0; p.ka = q.k; } return p; }
function campoV0(p) { return p.V0 > 2 ? [1, 40, 0.5] : [0.05, 2, 0.05]; } // V₀ della legge lineare: centimetri al secondo (scheda) o velocità di un'auto
function daDomanda(e, p) { daLegge(e.legge, p); if (e.t1 !== undefined) { p.f1 = e.t1 / e.legge.T; p.f2 = e.t2 / e.legge.T; } else { p.f1 = 0; p.f2 = 1; } return p; }
/* vero se la risposta e' anche uno dei numeri scritti sugli assi di v e di a: la domanda si rifa' */
function sugliAssi(e) { var M = modello(daDomanda(e, {})), r = String(e.opz[e.ok]).split(' ')[0]; return [asse(M.ev[0], M.ev[1], 4), asse(M.ea[0], M.ea[1], 3)].some(function (z) { for (var i = Math.round(z[0] / z[2]); i * z[2] <= z[1] + 1e-9; i++) if (g.Lab.dec(i * z[2], F.dp(z[2])) === r) return true; return false; }); }
function estremi(f, T, altri) { var a = 1e18, b = -1e18, i, y; for (i = 0; i <= 400; i++) { y = f(T * i / 400); a = Math.min(a, y); b = Math.max(b, y); } (altri || []).forEach(function (t) { a = Math.min(a, f(t)); b = Math.max(b, f(t)); }); return [a, b]; }
function modello(p) {
 var L = leggeDi(p), K = K1(), T = L.T, Z = L.zeriV(0, T * (1 + 1e-9)), M = { L: L, T: T, Z: Z, t1: Math.min(p.f1, p.f2) * T, t2: Math.max(p.f1, p.f2) * T };
 M.ex = estremi(L.x, T, Z); M.ev = estremi(L.v, T); M.ea = estremi(L.a, T);
 M.dx = K.spostamento(L, M.t1, M.t2); M.s = K.distanza(L, M.t1, M.t2); M.pos = (M.s + M.dx) / 2; M.neg = (M.s - M.dx) / 2; return M; // aree sopra e sotto lo zero
}
function stato(p, M, t) { var L = M.L; return { x: L.x(t), v: L.v(t), a: L.a(t), s: K1().distanza(L, 0, t) }; }
/* estremi tondi di un asse che contiene lo zero */
function asse(a, b, n) { a = Math.min(a, 0); b = Math.max(b, 0); if (b - a < 1e-9) { a = -1; b = 1; } var p = (g.Lab ? g.Lab.passoComodo(b - a, n || 4) : (b - a) / 4); return [Math.floor(a / p + 1e-9) * p, Math.ceil(b / p - 1e-9) * p, p]; }

var COLO = { x: '#4dd4ff', v: '#ffd24a', a: '#ff8fa8' };
function geo(S, p, As) {
 var s2 = S.stretta, su = p.id === 'verticale', a = s2 ? (su ? 48 : 0) : su ? 132 : 76, H = s2 ? (su ? [[16, 158], [194, 126], [350, 82]] : [[66, 108], [194, 126], [350, 82]]) : su ? [[18, 212], [252, 146], [432, 92]] : [[106, 124], [252, 146], [432, 92]];
 if (s2) a += 15 + Math.max.apply(null, As.map(function (z) { var u = F.dp(z[2]); return Math.max(24, S.largo(g.Lab.dec(z[0], u), { d: 12 }), S.largo(g.Lab.dec(z[1], u), { d: 12 })); })); // sul telefono il margine e' quello che serve ai numeri
 return { a: a, w: (s2 ? 378 : 834) - a, R: H.map(function (h) { return { b: h[0], h: h[1] }; }), pista: su ? null : s2 ? 36 : 54, su: su, yt: s2 ? 452 : 547 };
}
function tratteggia(S, P, col, verso) { // riempimento con righe inclinate: il verso distingue sopra e sotto anche senza colori
 var x = S.x; x.save(); x.beginPath(); P.forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); x.closePath(); x.globalAlpha *= 0.3; x.fillStyle = col; x.fill(); x.clip(); x.globalAlpha *= 1.9; x.strokeStyle = col; x.lineWidth = 1.3; var a = 1e9, b = -1e9, c = 1e9, d = -1e9, i; P.forEach(function (q) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[1]); });
 x.beginPath(); for (i = a - (d - c); i < b; i += 9) { x.moveTo(i, verso > 0 ? d : c); x.lineTo(i + (d - c), verso > 0 ? c : d); } x.stroke(); x.restore();
}
function disegna(S, st) {
 var p = st.p, M = st.M, L = M.L, s2 = S.stretta, x = S.x, cop = st.cop, ex = cop && st.ex, q = stato(p, M, st.t), i, tipo = ex ? ex.tipo : '', T = st.tieni ? st.tieni.T : M.T, d = S.dim(12.5);
 var As = [asse(M.ex[0], M.ex[1], 4), p.id === 'mio' ? [-10, 10, 5] : asse(M.ev[0], M.ev[1], 4), p.id === 'mio' ? [-10, 10, 5] : asse(M.ea[0], M.ea[1], 3)]; if (st.tieni && p.id !== 'mio') As[1] = st.tieni.v; var G = geo(S, p, As);
 var m = G.R.map(function (r, k) { return F.mappa({ a: G.a, b: r.b, w: G.w, h: r.h, x0: 0, x1: T, y0: As[k][0], y1: As[k][1], uguale: false }); }), f = [L.x, L.v, L.a], nomi = ['x', 'v', 'a'], un = [' (m)', ' (m/s)', ' (m/s²)'], tx = m[0].X(st.t), vista = [!(cop && tipo !== 'x'), tipo !== 'mvzero', true];
 S.car0 = { m: m, G: G, As: As, T: T };
 // assi e quadrettatura con lo stesso tempo per i tre grafici
 var pt = g.Lab.passoComodo(T, s2 ? 5 : 10); G.R.forEach(function (r, k) {
  x.save(); x.fillStyle = 'rgba(120,145,215,.06)'; x.fillRect(G.a, r.b, G.w, r.h); x.strokeStyle = 'rgba(120,145,215,.2)'; x.lineWidth = 1; x.beginPath(); for (i = 0; i * pt <= T * 1.0001; i++) { x.moveTo(m[k].X(i * pt), r.b); x.lineTo(m[k].X(i * pt), r.b + r.h); } for (i = Math.round(As[k][0] / As[k][2]); i * As[k][2] <= As[k][1] + 1e-9; i++) { x.moveTo(G.a, m[k].Y(i * As[k][2])); x.lineTo(G.a + G.w, m[k].Y(i * As[k][2])); } x.stroke(); x.restore();
  S.riga(G.a, r.b, G.a, r.b + r.h, '#9db0ee', 1.5); S.riga(G.a, m[k].Y(0), G.a + G.w, m[k].Y(0), '#9db0ee', 1.5);
  if (vista[k]) { var salto = As[k][2] * m[k].ky < d + 1 ? 2 : 1, i0 = Math.round(As[k][0] / As[k][2]); for (i = i0; i * As[k][2] <= As[k][1] + 1e-9; i++) if (i % salto === 0) S.scrivi(g.Lab.dec(i * As[k][2], F.dp(As[k][2])), G.a - (s2 ? 11 : 13), m[k].Y(i * As[k][2]), { a: 'right', b: 'middle', d: 12, c: '#b8c1e3' }); }
 });
 if (tipo !== 'mvzero') for (i = 0; i * pt <= T * 1.0001; i++) S.scrivi(g.Lab.dec(i * pt, F.dp(pt)), m[2].X(i * pt), G.yt, { a: 'center', d: 12, c: '#b8c1e3' }); S.scrivi('t (s)', G.a - (s2 ? 11 : 13), G.yt, { a: 'right', d: 12.5, p: 600, c: '#b8c1e3' });
 // area sotto v tra t₁ e t₂: sopra lo zero in avanti, sotto lo zero indietro
 if (p.id && vista[1] && st.vedi.area && M.t2 > M.t1) {
  var B = [M.t1].concat(L.zeriV(M.t1, M.t2), [M.t2]); for (i = 0; i + 1 < B.length; i++) {
   var P = [[m[1].X(B[i]), m[1].Y(0)]], j; for (j = 0; j <= 60; j++) { var u = B[i] + (B[i + 1] - B[i]) * j / 60; P.push([m[1].X(u), F.lim(m[1].Y(L.v(u)), G.R[1].b, G.R[1].b + G.R[1].h)]); } P.push([m[1].X(B[i + 1]), m[1].Y(0)]); var A = L.x(B[i + 1]) - L.x(B[i]); if (Math.abs(A) < 1e-12) continue; tratteggia(S, P, A > 0 ? '#3ccf8e' : '#ff9a3c', A > 0 ? 1 : -1);
   if (!cop) { var sx = 0, sy = 0, sw = 0; for (j = 1; j < P.length - 1; j++) { var w = Math.abs(P[j][1] - m[1].Y(0)); sx += w * P[j][0]; sw += w; sy += w * (P[j][1] + m[1].Y(0)) / 2; } var ta = segno(A) + ' m', me = S.largo(ta, { d: 13, p: 700 }) / 2 + 6, cxa = F.lim(sx / sw, G.a + me, G.a + G.w - me), cya = sy / sw + d * 0.35, dentro = [-1, -0.5, 0, 0.5, 1].every(function (e) { var t = m[1].x(cxa + e * me), y = t < B[i] || t > B[i + 1] ? m[1].Y(0) : m[1].Y(L.v(t)); return A > 0 ? y < cya - d - 2 : y > cya + 5; }); S.scrivi(ta, cxa, dentro ? cya : m[1].Y(0) + (A > 0 ? d + 6 : -8), { a: 'center', d: 13, p: 700, c: A > 0 ? '#8df0c0' : '#ffc48f', f: 'rgba(9,13,30,.84)' }); }
  }
  [[M.t1, 't₁'], [M.t2, 't₂']].forEach(function (z) { [0, 1].forEach(function (k) { S.riga(m[k].X(z[0]), G.R[k].b, m[k].X(z[0]), G.R[k].b + G.R[k].h, 'rgba(141,240,192,.6)', 1.3, [5, 4]); }); });
 }
 // curve
 f.forEach(function (h, k) {
  if (!vista[k]) { S.scrivi(k ? 'v(t) coperta' : 'x(t) coperta', G.a + G.w / 2, G.R[k].b + G.R[k].h / 2 + 5, { a: 'center', d: 14, p: 600, c: '#b8c1e3', f: 'rgba(9,13,30,.84)' }); return; }
  x.save(); x.beginPath(); x.rect(G.a, G.R[k].b - 2, G.w, G.R[k].h + 4); x.clip(); x.strokeStyle = COLO[nomi[k]]; x.lineWidth = 2.6; x.lineJoin = 'round'; x.beginPath(); var su = false, pr = null; for (i = 0; i <= 500; i++) { var t = M.T * i / 500, y = h(t === M.T && k === 2 ? t - 1e-9 : t); if (k === 2 && pr !== null && Math.abs(y - pr) > 0.02 * (As[2][1] - As[2][0]) && p.id !== 'viscoso' && p.id !== 'at') su = false; if (su) x.lineTo(m[k].X(t), m[k].Y(y)); else { x.moveTo(m[k].X(t), m[k].Y(y)); su = true; } pr = y; } x.stroke(); x.restore();
 });
 G.R.forEach(function (r, k) { // nome di ogni grafico nell'angolo dove non passa la curva
  var te = nomi[k] + un[k], l = S.largo(te, { d: 13, p: 700 }) + 16, su = r.b + d + 3, giu = r.b + r.h - 6, posti = k === 1 ? [[0, su], [1, su]] : k ? [[0, su], [1, su], [0, giu]] : [[0, su], [1, su], [0, giu], [1, giu]], z = !vista[k] ? posti[0] : posti.filter(function (q) { var a = q[0] ? G.a + G.w - l : G.a, j, t, y; for (j = 0; j <= 30; j++) { t = m[k].x(a + l * j / 30); if (t > M.T) return true; y = m[k].Y(f[k](Math.max(0, Math.min(t, M.T - 1e-9)))); if (y > q[1] - d - 5 && y < q[1] + 7) return false; } return true; })[0] || posti[0];
  S.scrivi(te, z[0] ? G.a + G.w - 8 : G.a + 8, z[1], { a: z[0] ? 'right' : 'left', d: 13, p: 700, c: COLO[nomi[k]], f: 'rgba(9,13,30,.7)' });
 });
 // corpo: sulla pista, o sull'asse verticale accanto al suo grafico
 function px(v) { return G.a + 14 + (v - As[0][0]) / (As[0][1] - As[0][0]) * (G.w - 28); } S.car0.px = px; var xc = cop ? L.x(0) : q.x, vm = Math.max(Math.abs(M.ev[0]), Math.abs(M.ev[1]), 1e-9);
 if (G.pista) {
  var yp = G.pista, k2 = As[0][2]; S.riga(G.a - (s2 ? 26 : 30), yp, G.a + G.w, yp, '#8f9fd8', 2.4); if (!cop) for (i = Math.round(As[0][0] / k2); i * k2 <= As[0][1] + 1e-9; i++) { S.riga(px(i * k2), yp, px(i * k2), yp + 5, '#c3ccec', 1.4); S.scrivi(g.Lab.dec(i * k2, F.dp(k2)) + (i === 0 ? ' m' : ''), px(i * k2), yp + (s2 ? 18 : 21), { a: 'center', d: 12, c: '#b8c1e3' }); }
  if (!cop && st.vedi.tracce) F.traccia(S, function (t) { return [px(L.x(t)), yp - 2]; }, st.t, F.passoTraccia(M.T), { col: COLO.x, r: s2 ? 2.3 : 3, linea: false });
  F.carrello(S, px(xc), yp, s2 ? 30 : 44, s2 ? 14 : 19, { col: '#d6a15a', gira: px(xc) - px(0) });
  if (!cop) { var lv = (s2 ? 52 : 92) / vm; if (Math.abs(q.v * lv) > 3) F.vettore(S, px(xc), yp - (s2 ? 27 : 38), q.v * lv, 0, 'v', COLO.v, { d: 13 }); }
 } else {
  var xr = s2 ? 24 : 54, Y0 = m[0]; S.riga(xr, G.R[0].b, xr, G.R[0].b + G.R[0].h, '#8f9fd8', 2); S.riga(xr - 14, Y0.Y(0), xr + 14, Y0.Y(0), '#c3ccec', 2.4); if (!cop && st.vedi.tracce) F.traccia(S, function (t) { return [xr, Y0.Y(L.x(t))]; }, st.t, F.passoTraccia(M.T), { col: COLO.x, r: s2 ? 2.3 : 3, linea: false }); F.palla(S, xr, Y0.Y(xc) - (s2 ? 7 : 10), s2 ? 7 : 10, '#d6a15a');
  if (!cop) { S.riga(xr, Y0.Y(xc), tx, Y0.Y(xc), 'rgba(77,212,255,.5)', 1.2, [3, 4]); var lu = (s2 ? 34 : 60) / vm; if (Math.abs(q.v * lu) > 3) F.vettore(S, xr - (s2 ? 13 : 22), Y0.Y(xc) - (s2 ? 7 : 10), 0, q.v * lu, 'v', COLO.v, { d: 13 }); }
 }
 if (cop) return;
 // istante t: stessa riga verticale nei tre grafici, con le tangenti
 S.riga(tx, G.R[0].b, tx, G.R[2].b + G.R[2].h, 'rgba(255,255,255,.75)', 1.5, [2, 4]);
 if (st.vedi.tang) [[0, q.x, q.v, COLO.v], [1, q.v, q.a, COLO.a]].forEach(function (z) { var mk = m[z[0]], lx = s2 ? 40 : 74, sl = z[2] * mk.ky / mk.kx, n = Math.hypot(1, sl), ux = lx / n, uy = lx * sl / n, r = G.R[z[0]]; x.save(); x.beginPath(); x.rect(G.a, r.b - 6, G.w, r.h + 12); x.clip(); S.riga(tx - ux, mk.Y(z[1]) + uy, tx + ux, mk.Y(z[1]) - uy, z[3], 2.2); x.restore(); });
 [q.x, q.v, q.a].forEach(function (y, k) { F.palla(S, tx, m[k].Y(y), s2 ? 4.5 : 5.5, COLO[nomi[k]]); if (!(st.t > 0)) return; var tt = n3(y) + (k ? k > 1 ? ' m/s²' : ' m/s' : ' m'), l = S.largo(tt, { d: 13, p: 700 }) + 14, dx = tx + l + 6 > G.a + G.w; S.scrivi(tt, tx + (dx ? -10 : 10), F.lim(m[k].Y(y) - 9, G.R[k].b + d * 2 + 6, G.R[k].b + G.R[k].h - 5), { a: dx ? 'right' : 'left', d: 13, p: 700, c: COLO[nomi[k]], f: 'rgba(9,13,30,.84)' }); });
 // riga dei conti: aree con segno, spostamento e strada
 if (st.vedi.area) {
  var ya = G.R[1].b + G.R[1].h + (s2 ? 22 : 23), due = M.neg > 1e-9 * M.s, o = { d: 13, p: 700, c: '#dfe7ff' }, tot = n3(Math.abs(M.dx) < 1e-9 * (M.s + 1e-9) ? 0 : M.dx) + ' m', td = (s2 ? 'Δx = ' : 'tra t₁ e t₂:  spostamento Δx = ') + (due ? n3(M.pos) + ' − ' + n3(M.neg) + ' = ' : '') + tot, ts = 'strada ' + (due && !s2 ? '= ' + n3(M.pos) + ' + ' + n3(M.neg) + ' = ' : '') + n3(M.s) + ' m';
  if (S.largo(td, o) + S.largo(ts, o) + 40 > G.w) td = 'Δx = ' + tot; S.scrivi(td, G.a + 14, ya, o); S.scrivi(ts, G.a + G.w - 14, ya, { a: 'right', d: 13, p: 700, c: '#dfe7ff' });
 }
}

var LEGGI = [['mio', 'disegni tu v(t)'], ['tratti', 'accelera, va uniforme, frena'], ['verticale', 'lancio verticale'], ['viscoso', 'resistenza: a = −kv'], ['lineare', 'v = V₀(1 − t/τ)'], ['at', 'a = kt, con k negativa']];
/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(1, 'moto', [
 { id: 'b1-Q11', nome: 'avanti 10 m, indietro fino a 4 m', par: { id: 'mio', n0: 10, n1: 0, n2: -6, n3: 0, n4: 0, n5: 0, f2: 0.4 }, nota: 'Moto scelto qui: 10 m in 2 s, poi 6 m indietro in altri 2 s. Spostamento 4 m, velocità media 1 m/s; strada 16 m, rapidità media 4 m/s.' },
 { id: 'b1-Q12', nome: 'che cosa succede in cima', par: { id: 'verticale', v0: 20 }, nota: 'Velocità scelta qui. Porta il tempo a 2,04 s: in cima v = 0, ma il grafico di a resta fermo a −9,81 m/s².' },
 { id: 'b1-Q13', nome: 'lancio verticale a 19,62 m/s', par: { id: 'verticale', v0: 19.62 }, nota: 'In cima dopo 2,00 s: v = 0, ma a = −g come sempre. In tutto spostamento zero e 39,2 m di strada.' },
 { id: 'b1-Q14', nome: 'auto a 30 m/s che frena', par: { id: 'lineare', V0: 30, tau: 6, f2: 0.25 }, nota: 'Frena con 5 m/s²: si ferma dopo 6 s e 90 m, l’area del triangolo. Dopo 6 s la formula la farebbe tornare indietro: l’auto vera resta ferma.' },
 { id: 'b1-Q15', nome: 'che cos’è l’area sotto v(t)', par: {}, nota: 'Moto scelto qui. Sposta t₁ e t₂: l’area colorata, negativa sotto l’asse, è lo spostamento x(t₂) − x(t₁).' },
 { id: 'b1-Q16', nome: 'v = −3 m/s con a = +2 m/s²', par: { id: 'mio', n0: -5, n1: -1, n2: 3, n3: 7, n4: 7, n5: 7 }, nota: 'Qui a t = 1 s è v = −3 m/s con a = +2 m/s²: il modulo di v cala fino a zero, a 2,5 s, poi ricresce nell’altro verso.' },
 { id: 'b1-Q17', nome: 'spazio di arresto con a = −kv', par: { id: 'viscoso', vv: 12, kv: 0.5 }, nota: 'Numeri scelti qui. Tende a v₀/k = 24 m senza fermarsi mai del tutto: dopo 10 s ne ha fatti 23,8.' },
 { id: 'b1-S2.4', nome: 'accelera, uniforme, frena', par: { id: 'tratti', acc: 10, ta: 5, tu: 15 }, nota: 'L’area del trapezio è 50·(25 + 15)/2 = 1000 m in 25 s: velocità media 40 m/s, cioè 144 km/h.' },
 { id: 'b1-S2.9a', nome: 'dov’è a 6, 10 e 20 s', par: { id: 'lineare', V0: 0.1, tau: 5 }, nota: 'x = V₀t(1 − t/(2τ)): 0,24 m a 6 s, di nuovo 0 a 10 s, −2 m a 20 s. Porta il tempo su quei tre istanti.' },
 { id: 'b1-S2.9b', nome: 'quando è a 10 cm dall’origine', par: { id: 'lineare', V0: 0.1, tau: 5 }, nota: 'Tre volte: a 1,13 s e 8,87 s da una parte, a 10,9 s dall’altra. Cerca x = 0,1 m e x = −0,1 m nel grafico di x.' },
 { id: 'b1-S2.9c', nome: 'v = V₀(1 − t/τ) fino a 8 s', par: { id: 'lineare', V0: 0.1, tau: 5, f2: 0.4 }, nota: 'Fino a 8 s: 25 cm in avanti e 9 cm indietro. È a 16 cm dall’origine, ma ha fatto 34 cm di strada.' },
 { id: 'b1-L2', nome: 'frenata dietro un trattore', par: { id: 'lineare', V0: 15, tau: 3, f2: 0.25 }, nota: 'Visto dal trattore, che fa 10 m/s: l’auto arriva a 15 m/s, frena con 5 m/s² e in 3 s si ferma rispetto a lui dopo 22,5 m, l’area del triangolo.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'moto', nome: 'Moto rettilineo e i suoi tre grafici', file: 'grafici-del-moto',
  intro: 'Trascina i pallini di v(t) e guarda come cambiano il moto, x(t) e a(t). L’area sotto v è lo spostamento: verde in avanti, arancione indietro.',
  par: { id: 'mio', n0: 0, n1: 6, n2: 6, n3: 0, n4: -4, n5: 0, acc: 10, ta: 5, tu: 15, v0: 20, vv: 12, kv: 0.5, V0: 0.1, tau: 5, va: 8, ka: -2, f1: 0, f2: 1 }, larga: [860, 552], stretta: [390, 458], quota: 0.56, rifai: ['id'], tengono: NODI.concat(['f1', 'f2']),
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna, vincola: function (p, k) { if (k === 'id') { p.f1 = 0; p.f2 = 1; } },
  compiti: COMPITI,
  vedi: [['area', 'Area sotto v'], ['tang', 'Tangenti'], ['tracce', 'Posizioni a tempi uguali']],
  comandi: function (C, st) {
   var id = st.p.id, K = [C.menu('id', { nome: 'Moto', opzioni: LEGGI })];
   if (id === 'mio') NODI.forEach(function (k, i) { K.push(C.cur(k, { nome: 'v a ' + i * DT + ' s', sim: 'v_{' + i * DT + '}', min: -10, max: 10, passo: 0.5, unita: 'm/s', dec: 1 })); });
   else if (id === 'tratti') K.push(C.cur('acc', { nome: 'accelerazione a', min: 1, max: 12, passo: 0.5, unita: 'm/s²', dec: 1 }), C.cur('ta', { nome: 'accelera per tₐ', min: 1, max: 10, passo: 0.5, unita: 's', dec: 1 }), C.cur('tu', { nome: 'va uniforme per tᵤ', min: 0, max: 20, passo: 0.5, unita: 's', dec: 1 }));
   else if (id === 'verticale') K.push(C.cur('v0', { nome: 'velocità v₀', min: 2, max: 40, passo: 0.5, unita: 'm/s', dec: 1 }));
   else if (id === 'viscoso') K.push(C.cur('vv', { nome: 'velocità v₀', min: 1, max: 30, passo: 0.5, unita: 'm/s', dec: 1 }), C.cur('kv', { nome: 'k', min: 0.1, max: 2, passo: 0.05, unita: 's⁻¹', dec: 2 }));
   else if (id === 'lineare') { var c0 = campoV0(st.p); K.push(C.cur('V0', { nome: 'velocità V₀', min: c0[0], max: c0[1], passo: c0[2], unita: 'm/s', dec: c0[1] > 2 ? 1 : 2, minVero: 0.05, maxVero: 40 }), C.cur('tau', { nome: 'τ', min: 1, max: 10, passo: 0.5, unita: 's', dec: 1 })); }
   else K.push(C.cur('va', { nome: 'velocità v₀', min: 1, max: 20, passo: 0.5, unita: 'm/s', dec: 1 }), C.cur('ka', { nome: 'k', min: -5, max: -0.5, passo: 0.25, unita: 'm/s³', dec: 2 }));
   function sec(v) { return n3(v * st.T); } return [C.gruppo('Moto', K), C.gruppo('Intervallo da misurare', [C.cur('f1', { nome: 't₁', curva: false, min: 0, max: 1, passo: 0.005, unita: 's', testo: sec }), C.cur('f2', { nome: 't₂', curva: false, min: 0, max: 1, passo: 0.005, unita: 's', testo: sec })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p, M = st.M, K = [], s2 = S.stretta, r = s2 ? 8 : 9; if (!z || !z.px) return K; var mv = z.m[1], R = z.G.R[1]; function ferma() { st.tieni = { T: z.T, v: z.As[1] }; } function sciogli() { st.tieni = null; S.ridisegna(); }
   if (p.id === 'mio') NODI.forEach(function (k, i) { K.push(A.man({ par: k, nome: 'v a ' + i * DT + ' secondi', x: mv.X(i * DT) + (i ? 0 : 3), y: mv.Y(p[k]), verso: 'y', r: r, val: function (x, y) { return mv.y(y); }, passo: 0.5, min: -10, max: 10, unita: 'm/s', dec: 1 })); });
   else if (st.t === 0) {
    var par = { verticale: 'v0', viscoso: 'vv', lineare: 'V0', at: 'va' }[p.id], lim = { v0: [2, 40, 0.5], vv: [1, 30, 0.5], V0: campoV0(p), va: [1, 20, 0.5] }[par];
    if (par) K.push(A.man({ par: par, nome: 'velocità iniziale', x: mv.X(0) + 3, y: mv.Y(p[par]), verso: 'y', r: r, inizio: ferma, fine: sciogli, val: function (x, y) { return mv.y(y); }, passo: lim[2], min: lim[0], max: lim[1], unita: 'm/s', dec: 2 }));
    if (p.id === 'tratti') K.push(A.man({ par: 'ta', nome: 'fine dell’accelerazione', x: mv.X(p.ta), y: mv.Y(p.acc * p.ta), verso: 'x', r: r, inizio: ferma, fine: sciogli, val: function (x) { return mv.x(x); }, passo: 0.5, min: 1, max: 10, unita: 's', dec: 1 }));
   }
   if (st.vedi.area) ['f1', 'f2'].forEach(function (k, i) { K.push(A.man({ par: k, nome: i ? 'fine dell’intervallo t₂' : 'inizio dell’intervallo t₁', x: mv.X(p[k] * M.T), y: R.b + R.h, verso: 'x', r: s2 ? 7 : 8, val: function (x) { return mv.x(x) / M.T; }, passo: 0.005, min: 0, max: 1, testo: function (v) { return n3(v * M.T); }, unita: 's' })); });
   var q = stato(p, M, st.t); K.push({ id: 'corpo', nome: 'corpo: posizione lungo il moto', x: z.G.pista ? z.px(q.x) : s2 ? 24 : 54, y: z.G.pista ? z.G.pista - (s2 ? 12 : 17) : z.m[0].Y(q.x) - (s2 ? 7 : 10), verso: z.G.pista ? 'x' : 'y', r: s2 ? 17 : 24, segno: 0,
    muovi: function (x, y) { var b = st.t, bd = 1e18, i, n = 400, meta = z.G.pista ? x : y; for (i = 0; i <= n; i++) { var t = M.T * i / n; if (Math.abs(t - st.t) > M.T * 0.14) continue; var u = M.L.x(t), d = Math.abs((z.G.pista ? z.px(u) : z.m[0].Y(u)) - meta) + Math.abs(t - st.t) / M.T * 4; if (d < bd) { bd = d; b = t; } } A.tempo(b); },
    passo: function (dx, dy, gr) { A.tempo(F.lim(st.t + (dx - dy > 0 ? 1 : -1) * M.T * (gr ? 0.1 : 0.01), 0, M.T)); }, valore: function () { return 'dopo ' + n3(st.t) + ' s'; } });
   if (!s2) K.push({ id: 'tempo', nome: 'istante t', x: z.m[2].X(st.t), y: z.G.R[2].b + z.G.R[2].h, verso: 'x', r: 8, muovi: function (x) { A.tempo(F.lim(z.m[2].x(x), 0, M.T)); }, passo: function (dx, dy, gr) { A.tempo(F.lim(st.t + (dx - dy > 0 ? 1 : -1) * M.T * (gr ? 0.1 : 0.01), 0, M.T)); }, valore: function () { return n3(st.t) + ' s'; } });
   return K;
  },
  clic: function (x, y, S, st, A) { var z = S.car0; if (z && x > z.G.a && x < z.G.a + z.G.w && y > z.G.R[0].b && y < z.G.R[2].b + z.G.R[2].h) A.tempo(z.m[0].x(x)); },
  letture: [{ id: 'dx', nome: 'spostamento', unita: 'm' }, { id: 's', nome: 'strada fatta', unita: 'm' }, { id: 'vm', nome: 'velocità media', unita: 'm/s' }, { id: 'rm', nome: 'rapidità media', unita: 'm/s' }],
  valori: function (st) { var M = st.M, D = M.t2 - M.t1, dx = Math.abs(M.dx) < 1e-9 * (M.s + 1e-9) ? 0 : M.dx; return { dx: n3(dx), s: n3(M.s), vm: D > 1e-9 ? n3(dx / D) : '—', rm: D > 1e-9 ? n3(M.s / D) : '—' }; },
  grandezze: function (st) { return [{ id: 'xm', nome: 'x più grande', unita: 'm', num: function (z) { return z.M.ex[1]; } }].concat(st.p.id === 'verticale' || st.p.id === 'tratti' ? [{ id: 'tt', nome: 'durata del moto', unita: 's', num: function (z) { return z.M.T; } }] : []); }, dipende: [['v0', 'xm'], ['acc', 's'], ['n1', 'dx'], ['vv', 'xm'], ['V0', 'xm'], ['va', 'xm']],
  leggi: function (p, M) {
   var id = p.id, R = {}, t = '; il grafico arriva a $t = ', o; if (id === 'mio') { o = NODI.map(function (k, i) { return 'v_{' + i * DT + '}' + (i && i < NODI.length - 1 ? '' : '/2'); }).join(' + '); R = { dx: 'Δx = Δt (' + o + '); area dei trapezi, con $Δt = ' + DT + '$ s', vm: 'v_{med} = (' + o + ')/' + (NODI.length - 1), xm: '; È la posizione dove $v$ passa da positiva a negativa, oppure quella all’inizio o alla fine.' };
    if (M.Z.length) R.s = R.rm = '; Dove $v$ cambia segno le aree si sommano tutte come positive: una formula sola non c’è.'; else { R.s = 's = Δt |' + o + '|; $v$ non cambia mai segno, con $Δt = ' + DT + '$ s'; R.rm = 's/T = |' + o + '|/' + (NODI.length - 1) + '; $v$ non cambia mai segno'; } }
   else if (id === 'tratti') { o = 'a tₐ (tₐ + tᵤ)'; R = { dx: 'Δx = ' + o, s: 's = ' + o, xm: 'x_{max} = ' + o, tt: 'T = 2 tₐ + tᵤ', vm: 'v_{med} = ' + o + '/(2 tₐ + tᵤ)', rm: 's/T = ' + o + '/(2 tₐ + tᵤ)' }; }
   else if (id === 'verticale') { o = '; torna al punto di partenza'; R = { dx: 'Δx = 0' + o, vm: 'v_{med} = 0' + o, s: 's = v₀²/g', rm: 's/T = v₀/2', xm: 'x_{max} = v₀²/(2 g)', tt: 'T = 2 v₀/g' }; }
   else if (id === 'viscoso') { o = 'v₀ (1 − e^(−5))'; t = '; il grafico arriva a $t = 5/k$, dove $e^(−k t) = e^(−5)$'; R = { dx: 'Δx = ' + o + '/k' + t, s: 's = ' + o + '/k' + t, xm: 'x_{max} = ' + o + '/k' + t, vm: 'v_{med} = ' + o + '/5' + t, rm: 's/T = ' + o + '/5' + t }; }
   else if (id === 'lineare') { t += '4 τ$'; R = { dx: 'Δx = −4 V₀ τ' + t, s: 's = 5 V₀ τ' + t, xm: 'x_{max} = V₀ τ/2', vm: 'v_{med} = −V₀' + t, rm: 's/T = 5 V₀/4' + t }; }
   else { o = 'v₀ √(2 v₀/|k|)'; t += '2 √(2 v₀/|k|)$'; R = { dx: 'Δx = −⅔ ' + o + t, s: 's = 2 ' + o + t, xm: 'x_{max} = ⅔ ' + o, vm: 'v_{med} = −v₀/3' + t, rm: 's/T = v₀' + t }; }
   if (p.f1 !== 0 || p.f2 !== 1) R.dx = R.s = R.vm = R.rm = '; Una formula breve c’è se l’intervallo è tutto il moto: metti $t₁$ all’inizio e $t₂$ alla fine.'; return R;
  },
  contiVivi: true, conti: function (st) {
   var p = st.p, M = st.M, L = M.L, q = stato(p, M, st.t), K = [], D = M.t2 - M.t1, t = n3(st.t), id = p.id;
   if (id === 'mio') { var k = Math.min(4, Math.floor(st.t / DT + 1e-9)), a = p['n' + k], b = p['n' + (k + 1)]; K.push(['tratto da ' + k * DT + ' a ' + (k + 1) * DT + ' s', 'a = Δv/Δt = (' + n3(b) + ' − ' + par(a) + ')/2 = <b>' + n3((b - a) / 2) + ' m/s²</b><br>area = (' + n3(a) + ' + ' + par(b) + ')/2 · 2 = ' + n3(a + b) + ' m']); }
   else if (id === 'tratti') K.push(['velocità massima', 'v = a·tₐ = ' + n3(p.acc * p.ta) + ' m/s'], ['strada in tutto', 'trapezio: v·(T + tᵤ)/2 = ' + n3(p.acc * p.ta) + '·(' + n3(M.T) + ' + ' + n3(p.tu) + ')/2 = <b>' + n3(L.x(M.T)) + ' m</b>']);
   else if (id === 'verticale') K.push(['adesso', 'v = v₀ − gt = ' + n3(p.v0) + ' − 9,81·' + t + ' = ' + n3(q.v) + ' m/s<br>x = v₀t − ½gt² = ' + n3(q.x) + ' m'], ['in cima', 't = v₀/g = ' + n3(p.v0 / 9.81) + ' s, x = v₀²/(2g) = ' + n3(p.v0 * p.v0 / 19.62) + ' m, a = −g']);
   else if (id === 'viscoso') K.push(['adesso', 'v = v₀e^{−kt} = ' + n3(q.v) + ' m/s, a = −kv = ' + n3(q.a) + ' m/s²<br>x = (v₀ − v)/k = ' + n3(q.x) + ' m'], ['spazio di arresto', 'v₀/k = <b>' + n3(p.vv / p.kv) + ' m</b>']);
   else if (id === 'lineare') K.push(['adesso', 'v = V₀(1 − t/τ) = ' + n3(q.v) + ' m/s, a = −V₀/τ = ' + n3(q.a) + ' m/s²<br>x = V₀t(1 − t/(2τ)) = ' + n3(q.x) + ' m'], ['si inverte', 'a t = τ = ' + n3(p.tau) + ' s, in x = V₀τ/2 = ' + n3(p.V0 * p.tau / 2) + ' m; torna in x = 0 a t = 2τ']);
   else K.push(['adesso', 'a = kt = ' + n3(q.a) + ' m/s²<br>v = v₀ + kt²/2 = ' + n3(q.v) + ' m/s<br>x = v₀t + kt³/6 = ' + n3(q.x) + ' m'], ['si inverte', 't = √(2v₀/|k|) = ' + n3(Math.sqrt(2 * p.va / -p.ka)) + ' s']);
   if (D > 1e-9) K.push(['tra ' + n3(M.t1) + ' e ' + n3(M.t2) + ' s', 'velocità media Δx/Δt = ' + n3(Math.abs(M.dx) < 1e-9 * (M.s + 1e-9) ? 0 : M.dx) + '/' + n3(D) + ' = <b>' + n3(Math.abs(M.dx) < 1e-9 * (M.s + 1e-9) ? 0 : M.dx / D) + ' m/s</b><br>rapidità media strada/Δt = ' + n3(M.s) + '/' + n3(D) + ' = <b>' + n3(M.s / D) + ' m/s</b>']);
   return K;
  },
  grafici: [{ titolo: 'Posizione e strada fatta', nome: 'posizione e strada fatta in funzione del tempo', alto: 165,
   dati: function (st) { var M = st.M, L = M.L; return { x: { nome: 't', unita: 's', min: 0, max: M.T }, y: { nome: 'metri', unita: 'm' }, serie: [{ id: 'x', nome: 'posizione x', colore: COLO.x, f: L.x }, { id: 's', nome: 'strada (non torna mai indietro)', colore: '#8df0c0', tratto: [7, 4], f: function (t) { return K1().distanza(L, 0, t); } }] }; },
   istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: [{ x: st.t, y: q.x, colore: COLO.x }, { x: st.t, y: q.s, colore: '#8df0c0' }] }; }, onx: function (t, st, A) { A.tempo(F.lim(t, 0, st.T)); } }],
  descrivi: function (st) { var M = st.M, q = stato(st.p, M, st.t); return LEGGI.filter(function (z) { return z[0] === st.p.id; })[0][1] + '. A ' + n3(st.t) + ' s: posizione ' + n3(q.x) + ' m, velocità ' + n3(q.v) + ' m/s, accelerazione ' + n3(q.a) + ' m/s quadrati. Tra ' + n3(M.t1) + ' e ' + n3(M.t2) + ' s: area sopra lo zero ' + n3(M.pos) + ' m, sotto lo zero ' + n3(M.neg) + ' m; spostamento ' + n3(M.dx) + ' m, strada ' + n3(M.s) + ' m.'; },
  domande: [['mdx', 'spostamento'], ['mdist', 'strada fatta'], ['mvzero', 'quando si inverte']],
  genera: function (tipo) {
   var K = K1(), U = g.FisUI, e = null, i; function legge() { var id = U.pick(tipo === 'mvzero' ? ['verticale', 'lineare', 'at'] : ['tratti', 'verticale', 'viscoso', 'lineare', 'at']); return K.legge(id, id === 'tratti' ? { a: U.rnd(2, 12), t1: U.rnd(2, 8), tu: U.rnd(0, 15) } : id === 'verticale' ? { v0: U.rnd(5, 30) } : id === 'viscoso' ? { v0: U.rnd(4, 20), k: U.pick([0.2, 0.25, 0.5, 1]) } : id === 'lineare' ? { V0: U.pick([0.1, 0.2, 0.5, 1, 2]), tau: U.rnd(2, 8) } : { v0: U.rnd(2, 16), k: -U.pick([0.5, 1, 1.5, 2, 3]) }); }
   for (i = 0; i < 60; i++) { e = K.genMoto(tipo, legge()); if (e && e.opz && e.opz.length >= 4 && !sugliAssi(e)) break; }
   e.testo = e.testo.replace('Legge: ', 'Legge: ' + ({ viscoso: 'a = −kv, ', lineare: 'v = V₀(1 − t/τ), ', at: 'a = kt, ' }[e.legge.id] || '')); return e; // con la domanda aperta il menu delle leggi non si vede
  },
  daDomanda: daDomanda, momento: function (e) { return e.tipo === 'mvzero' ? e.atteso : e.t2; },
  sfide: function (A, st) {
   function v(L) { var o = { id: 'mio', f1: 0, f2: 1 }; L.forEach(function (y, i) { o['n' + i] = y; }); return o; }
   return [
    { nome: 'Fuori e ritorno', testo: 'Disegna v(t) in modo che il carrello faccia 40 m di strada in tutto e dopo 10 s sia tornato al punto di partenza.', prepara: A.sfida(v([0, 5, 5, 5, 0, 0]), { fissi: ['id', 'f1', 'f2'], vedi: { area: true } }),
     verifica: function () { var M = st.M; return { ok: Math.abs(M.dx) <= 0.5 && Math.abs(M.s - 40) <= 1, testo: 'Spostamento ' + n3(Math.abs(M.dx) < 1e-9 ? 0 : M.dx) + ' m, strada ' + n3(M.s) + ' m.' }; }, aiuto: 'Servono due aree uguali: 20 m sopra lo zero e 20 m sotto.', mostra: function () { A.metti(v([0, 10, 0, -10, 0, 0]), { via: true }); }, spiega: 'Un triangolo di base 4 s e altezza 10 m/s vale 20 m. Uno sopra e uno sotto: Δx = 0, strada 40 m.' },
    { nome: 'Media 3, rapidità 5', testo: 'In 10 s la velocità media deve essere 3 m/s e la rapidità media 5 m/s.', prepara: A.sfida(v([0, 3, 3, 3, 3, 3]), { fissi: ['id', 'f1', 'f2'], vedi: { area: true } }),
     verifica: function () { var M = st.M; return { ok: Math.abs(M.dx / 10 - 3) <= 0.05 && Math.abs(M.s / 10 - 5) <= 0.05, testo: 'Velocità media ' + n3(M.dx / 10) + ' m/s, rapidità media ' + n3(M.s / 10) + ' m/s.' }; }, aiuto: 'Spostamento 30 m, strada 50 m: quanto deve valere l’area sotto lo zero?', mostra: function () { A.metti(v([0, 10, 10, 0, -5, 0]), { via: true }); }, spiega: 'Avanti 40 m e indietro 10 m: 40 − 10 = 30 e 40 + 10 = 50.' },
    { nome: 'Spostamento zero', testo: 'Lancio verticale a 20 m/s. Sposta t₁ e t₂ in modo che lo spostamento sia zero, ma la strada almeno 30 m.', prepara: A.sfida({ id: 'verticale', v0: 20, f1: 0.1, f2: 0.5 }, { fissi: ['id', 'v0'], vedi: { area: true } }),
     verifica: function () { var M = st.M; return { ok: Math.abs(M.dx) <= 0.2 && M.s >= 30, testo: 'Spostamento ' + n3(Math.abs(M.dx) < 1e-9 ? 0 : M.dx) + ' m, strada ' + n3(M.s) + ' m.' }; }, aiuto: 'La palla ripassa alla stessa quota: i due istanti sono simmetrici rispetto alla cima.', mostra: function () { A.metti({ f1: 0.05, f2: 0.95 }, { via: true }); }, spiega: 'Sale e scende dello stesso tratto: le due aree sono uguali e opposte. La cima è a 2,04 s.' },
    { nome: 'Da fermo a fermo', testo: 'Scheda 2, es. 4: con a = 10 m/s² il viaggio deve durare 25 s, a velocità media 144 km/h.', prepara: A.sfida({ id: 'tratti', acc: 10, ta: 3, tu: 10 }, { fissi: ['id', 'acc', 'f1', 'f2'], vedi: { area: true } }),
     verifica: function () { var M = st.M, m = M.L.x(M.T) / M.T; return { ok: Math.abs(M.T - 25) <= 0.01 && Math.abs(m - 40) <= 0.2, testo: 'Dura ' + n3(M.T) + ' s, velocità media ' + n3(m * 3.6) + ' km/h.' }; }, aiuto: '144 km/h sono 40 m/s: in 25 s servono 1000 m, l’area del trapezio.', mostra: function () { A.metti({ ta: 5, tu: 15 }, { via: true }); }, spiega: 'Con t₁ = 5 s arriva a 50 m/s: 50·(25 + 15)/2 = 1000 m. L’altra radice, t₁ = 20 s, darebbe un tratto uniforme di durata negativa.' },
    { nome: 'Di nuovo lì', testo: 'Scheda 2, es. 9: porta il corpo dove ripassa a 10 cm dall’origine mentre torna indietro.', prepara: A.sfida({ id: 'lineare', V0: 0.1, tau: 5 }, { fissi: ['id', 'V0', 'tau'], vedi: { area: false } }),
     verifica: function () { var q = stato(st.p, st.M, st.t); return { ok: Math.abs(q.x - 0.1) <= 0.002 && q.v < 0, testo: 'A ' + n3(st.t) + ' s: x = ' + n3(q.x * 100) + ' cm, ' + (q.v < 0 ? 'torna indietro.' : 'va avanti.') }; }, aiuto: 'Dopo τ = 5 s la velocità è negativa. Cerca x = 0,1 m nel primo grafico.', mostra: function () { A.tempo(5 + Math.sqrt(15)); }, spiega: 'x = V₀t(1 − t/(2τ)) = 0,1 m dà t = 5 ± √15 = 1,13 s e 8,87 s: la seconda è quella del ritorno.' }];
  }
 });
}
g.FisLab1 = g.FisLab1 || {}; g.FisLab1.moto = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, disegnata: disegnata, leggeDi: leggeDi, daLegge: daLegge, asse: asse, estremi: estremi } };
if (typeof module !== 'undefined') module.exports = g.FisLab1.moto;
})(typeof window !== 'undefined' ? window : globalThis);
