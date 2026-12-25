/* Fisica · Blocco 1 · Metodo di Eulero per due moti con accelerazione che cambia (a = −kv, a = −ω²x): un passo alla volta, v segue la tangente e x cresce del rettangolo v·Δt.
 * In alto il corpo vero e quello calcolato vanno insieme sulla stessa pista. Passi ed esatte da eulero(), MODELLI (atlante.js). Test: tests/lab_fisica_b1_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null);
function K1() { return (g.AtlasFisB1 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

function parti(p) { var D = K1().MODELLI[p.mod], q = p.mod === 'viscoso' ? { v0: p.v0, k: p.k } : { x0: p.x0, w: p.w }; return { acc: D.acc(q), x0: D.x0(q), v0: D.v0(q), esatto: function (t) { return D.esatto(q, t); } }; }
function modello(p) {
 var D = parti(p), n = Math.max(1, Math.ceil(p.dur / p.dt - 1e-9)), E = K1().eulero(D.acc, D.x0, D.v0, p.dt, n), M = { D: D, n: n, T: n * p.dt, X: E.x, V: E.v, ex: 0, ev: 0 }, i, q, a = 1e18, b = -1e18, c = 1e18, d = -1e18, lim = 4 * Math.max(Math.abs(D.x0), Math.abs(D.v0) / (p.mod === 'viscoso' ? p.k : p.w), 1e-9), lv = 4 * Math.max(Math.abs(D.v0), p.mod === 'molla' ? p.x0 * p.w : 0);
 for (i = 0; i <= n; i++) { q = D.esatto(i * p.dt); M.ex = Math.max(M.ex, Math.abs(E.x[i] - q[0])); M.ev = Math.max(M.ev, Math.abs(E.v[i] - q[1])); a = Math.min(a, F.lim(E.x[i], -lim, lim)); b = Math.max(b, F.lim(E.x[i], -lim, lim)); c = Math.min(c, F.lim(E.v[i], -lv, lv)); d = Math.max(d, F.lim(E.v[i], -lv, lv)); }
 for (i = 0; i <= 200; i++) { q = D.esatto(M.T * i / 200); a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[1]); }
 M.bx = [a, b]; M.bv = [c, d]; return M; // estremi per gli assi (se Eulero esplode, l'asse si ferma a 4 volte i valori veri)
}
/* istante t: passo i, valori di Eulero lungo le tangenti del passo in corso, valori esatti */
function stato(p, M, t) { var i = Math.min(M.n - 1, Math.floor(t / p.dt + 1e-9)), u = t - i * p.dt, a = M.D.acc(M.X[i], M.V[i]), q = M.D.esatto(t); return { i: i, u: u, xi: M.X[i], vi: M.V[i], a: a, xE: M.X[i] + M.V[i] * u, vE: M.V[i] + a * u, x: q[0], v: q[1] }; }
/* errore più grande su x con un altro passo */
function erroreCon(p, dt) { var q = F.copia(p); q.dt = dt; return modello(q).ex; }
/* molla: ampiezza calcolata all'istante t divisa per quella vera */
function crescita(p, M, t) { var s = stato(p, M, t); return Math.hypot(s.xE, s.vE / p.w) / p.x0; }
function asse(a, b, n) { a = Math.min(a, 0); b = Math.max(b, 0); if (b - a < 1e-9) b = a + 1; var q = g.Lab ? g.Lab.passoComodo(b - a, n || 4) : (b - a) / 4; return [Math.floor(a / q + 1e-9) * q, Math.ceil(b / q - 1e-9) * q, q]; }

var CE = '#ff9a3c', CX = '#4dd4ff';
function disegna(S, st) {
 var p = st.p, M = st.M, D = M.D, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, i, T = st.tieni || M.T, R = s2 ? [{ b: 78, h: 132 }, { b: 238, h: 146 }] : [{ b: 112, h: 184 }, { b: 326, h: 176 }], a0 = s2 ? 40 : 76, w0 = s2 ? 338 : 758, yt = s2 ? 403 : 526, As = [asse(M.bv[0], M.bv[1], 4), asse(M.bx[0], M.bx[1], 4)];
 var m = R.map(function (r, k) { return F.mappa({ a: a0, b: r.b, w: w0, h: r.h, x0: 0, x1: T, y0: As[k][0], y1: As[k][1], uguale: false }); }), nomi = ['v (m/s)', 'x (m)'], W = [M.V, M.X], ora = [[q.vE, q.v], [q.xE, q.x]]; S.car0 = { m: m, R: R, T: T, a: a0, w: w0 };
 // pista: corpo vero e corpo calcolato
 var yp = s2 ? 46 : 66, X = function (v) { return a0 + 16 + (v - As[1][0]) / (As[1][1] - As[1][0]) * (w0 - 32); }, cw = s2 ? 26 : 38, ch = s2 ? 12 : 17; S.riga(a0 - (s2 ? 26 : 34), yp, a0 + w0, yp, '#8f9fd8', 2.2); if (!cop) for (i = Math.round(As[1][0] / As[1][2]); i * As[1][2] <= As[1][1] + 1e-9; i++) { S.riga(X(i * As[1][2]), yp, X(i * As[1][2]), yp + 5, '#c3ccec', 1.4); S.scrivi(g.Lab.dec(i * As[1][2], F.dp(As[1][2])) + (i ? '' : ' m'), X(i * As[1][2]), yp + (s2 ? 17 : 20), { a: 'center', d: 12, c: '#b8c1e3' }); }
 function molla(xx, col, al) { x.save(); x.globalAlpha *= al; F.molla(S, a0 - (s2 ? 26 : 34), yp - ch, Math.max(xx - cw / 2, a0 - 10), yp - ch, { col: col, n: 9, r: s2 ? 4 : 6 }); x.restore(); }
 var xv = X(cop ? D.x0 : q.x), xc = X(F.lim(cop ? D.x0 : q.xE, As[1][0], As[1][1])); if (p.mod === 'molla') molla(xv, '#a9b8de', 0.9); if (!cop) F.carrello(S, xc, yp, cw, ch, { col: CE, alfa: 0.8, gira: xc }); F.carrello(S, xv, yp, cw, ch, { col: CX, alfa: 0.85, gira: xv });
 if (!cop) { var lv = S.largo('vero', { d: 13, p: 700 }), le = S.largo('Eulero', { d: 13, p: 700 }), pr = (lv + le) / 2 + 9, me = (xv + xc) / 2, ve = xv < xc ? 1 : -1, sep = Math.abs(xc - xv) < pr, nv = sep ? me - ve * pr / 2 : xv, ne = sep ? me + ve * pr / 2 : xc, fuori = Math.max(0, nv + lv / 2 - a0 - w0, ne + le / 2 - a0 - w0) - Math.max(0, 4 - nv + lv / 2, 4 - ne + le / 2); S.scrivi('vero', nv - fuori, yp - (s2 ? 27 : 38), { a: 'center', d: 13, p: 700, c: CX }); S.scrivi('Eulero', ne - fuori, yp - (s2 ? 27 : 38), { a: 'center', d: 13, p: 700, c: CE }); }
 // assi
 var pt = g.Lab.passoComodo(T, s2 ? 5 : 8); R.forEach(function (r, k) {
  x.save(); x.fillStyle = 'rgba(120,145,215,.06)'; x.fillRect(a0, r.b, w0, r.h); x.strokeStyle = 'rgba(120,145,215,.2)'; x.lineWidth = 1; x.beginPath(); for (i = 0; i * pt <= T * 1.0001; i++) { x.moveTo(m[k].X(i * pt), r.b); x.lineTo(m[k].X(i * pt), r.b + r.h); } for (i = Math.round(As[k][0] / As[k][2]); i * As[k][2] <= As[k][1] + 1e-9; i++) { x.moveTo(a0, m[k].Y(i * As[k][2])); x.lineTo(a0 + w0, m[k].Y(i * As[k][2])); } x.stroke(); x.restore(); S.riga(a0, r.b, a0, r.b + r.h, '#9db0ee', 1.5); S.riga(a0, m[k].Y(0), a0 + w0, m[k].Y(0), '#9db0ee', 1.5);
  if (!cop) for (i = Math.round(As[k][0] / As[k][2]); i * As[k][2] <= As[k][1] + 1e-9; i++) S.scrivi(g.Lab.dec(i * As[k][2], F.dp(As[k][2])), a0 - 6, m[k].Y(i * As[k][2]), { a: 'right', b: 'middle', d: 12, c: '#b8c1e3' });
 });
 for (i = 0; i * pt <= T * 1.0001; i++) S.scrivi(g.Lab.dec(i * pt, F.dp(pt)), m[1].X(i * pt), yt, { a: 'center', d: 12, c: '#b8c1e3' }); S.scrivi('t (s)', a0 - (s2 ? 9 : 13), yt, { a: 'right', d: 12.5, p: 600, c: '#b8c1e3' });
 if (cop) { S.scrivi('Δt = ' + n3(p.dt) + ' s', a0 + w0 / 2, R[0].b + R[0].h / 2, { a: 'center', d: 16, p: 700, c: '#dfe7ff' }); return; }
 var fine = st.t >= M.T - 1e-9, N = fine ? M.n : q.i, xi = m[0].X(q.i * p.dt), xf = m[0].X((q.i + 1) * p.dt), xt = m[0].X(st.t), lungo = p.dt * m[0].kx;
 // rettangoli v·Δt: la loro area è lo spazio che Eulero aggiunge a x
 x.save(); x.beginPath(); x.rect(a0, R[0].b, w0, R[0].h); x.clip(); if (st.vedi.rett && lungo > 3) for (i = 0; i <= N && i < M.n; i++) { var ul = i < N ? p.dt : fine ? p.dt : q.u, ra = m[0].X(i * p.dt), rb = m[0].Y(F.lim(M.V[i], 2 * As[0][0], 2 * As[0][1])); x.fillStyle = i === q.i && !fine ? 'rgba(255,210,74,.4)' : 'rgba(255,154,60,.17)'; x.fillRect(ra, Math.min(rb, m[0].Y(0)), ul * m[0].kx, Math.abs(rb - m[0].Y(0))); x.strokeStyle = 'rgba(255,154,60,.4)'; x.lineWidth = 1; x.strokeRect(ra, Math.min(rb, m[0].Y(0)), ul * m[0].kx, Math.abs(rb - m[0].Y(0))); } x.restore();
 // curve esatte e spezzate
 [0, 1].forEach(function (k) {
  x.save(); x.beginPath(); x.rect(a0, R[k].b - 3, w0, R[k].h + 6); x.clip(); x.strokeStyle = CX; x.lineWidth = 2.4; x.beginPath(); for (i = 0; i <= 240; i++) { var t = M.T * i / 240; x[i ? 'lineTo' : 'moveTo'](m[k].X(t), m[k].Y(D.esatto(t)[k ? 0 : 1])); } x.stroke();
  x.strokeStyle = CE; x.lineWidth = 2.8; x.lineJoin = 'round'; x.beginPath(); x.moveTo(m[k].X(0), m[k].Y(W[k][0])); for (i = 1; i <= N; i++) x.lineTo(m[k].X(i * p.dt), m[k].Y(F.lim(W[k][i], 5 * As[k][0] - 1, 5 * As[k][1] + 1))); if (!fine) x.lineTo(xt, m[k].Y(F.lim(ora[k][0], 5 * As[k][0] - 1, 5 * As[k][1] + 1))); x.stroke(); if (lungo > 7) for (i = 0; i <= N; i++) F.cerchio(S, m[k].X(i * p.dt), m[k].Y(F.lim(W[k][i], 5 * As[k][0] - 1, 5 * As[k][1] + 1)), s2 ? 3 : 4, CE, '#0b1020', 1.2);
  // passo in corso: la tangente fissata all'inizio del passo
  if (!fine && lungo > (s2 ? 22 : 30)) { var y0 = W[k][q.i], pen = k ? q.vi : q.a; S.riga(xi, m[k].Y(y0), xf, m[k].Y(y0 + pen * p.dt), '#ffe49a', 1.8, [6, 5]); }
  x.restore(); var lu = S.largo(nomi[k], { d: 13, p: 700 }) + 16, al = R[k].b + S.dim(13) + 3, libero = function (a) { for (i = 0; i <= 20; i++) { var t = m[k].x(a + lu * i / 20); if (t > M.T) return true; if (m[k].Y(D.esatto(t)[k ? 0 : 1]) < al + 8) return false; } return true; }, sx = libero(a0) || !libero(a0 + w0 - lu);
  S.scrivi(nomi[k], sx ? a0 + 8 : a0 + w0 - 8, al, { a: sx ? 'left' : 'right', d: 13, p: 700, c: '#dfe7ff', f: 'rgba(9,13,30,.7)' }); // nell'angolo dove non passa la curva
 });
 if (!fine && st.vedi.rett && xt - xi > S.largo('v·Δt', { d: 13, p: 700 }) + 14) S.scrivi('v·Δt', (xi + xt) / 2, F.lim((m[0].Y(0) + m[0].Y(F.lim(q.vi, As[0][0], As[0][1]))) / 2 + 5, R[0].b + 30, R[0].b + R[0].h - 6), { a: 'center', d: 13, p: 700, c: '#ffe49a', f: 'rgba(9,13,30,.84)' });
 // errore adesso
 if (st.t > 0) { S.riga(xt, R[0].b, xt, R[1].b + R[1].h, 'rgba(255,255,255,.6)', 1.4, [2, 4]); [0, 1].forEach(function (k) { var ye = m[k].Y(F.lim(ora[k][0], As[k][0], As[k][1])), yx = m[k].Y(ora[k][1]); if (Math.abs(ye - yx) > 3) S.riga(xt, ye, xt, yx, '#ff6b7a', 3.4); F.palla(S, xt, yx, s2 ? 4.5 : 5.5, CX); var tt = 'errore ' + n3(Math.abs(ora[k][0] - ora[k][1])) + (k ? ' m' : ' m/s'), l = S.largo(tt, { d: 13, p: 700 }) + 14, de = xt + l > a0 + w0; S.scrivi(tt, xt + (de ? -10 : 10), F.lim((ye + yx) / 2 + (s2 ? 22 : 28), R[k].b + 34, R[k].b + R[k].h - 6), { a: de ? 'right' : 'left', d: 13, p: 700, c: '#ffb0b8', f: 'rgba(9,13,30,.84)' }); }); }
 else S.scrivi('Δt = ' + n3(p.dt) + ' s', Math.min(xf + 14, a0 + w0 - 110), R[1].b + R[1].h - 10, { d: 14, p: 700, c: '#ffe49a', f: 'rgba(9,13,30,.84)' });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(1, 'eulero', [
 { id: 'b1-Q19', nome: 'dimezzare Δt: che cosa fa l’errore?', par: { mod: 'viscoso', v0: 10, k: 1, dt: 0.2 }, nota: 'Numeri scelti qui. Con Δt = 0,2 s l’errore più grande su x è 0,402 m, con 0,1 s è 0,192 m: circa la metà.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'eulero', nome: 'Metodo di Eulero, passo per passo', file: 'eulero-passo-per-passo',
  intro: 'Per un tempo Δt Eulero tiene ferme velocità e accelerazione: v va lungo la tangente, x cresce del rettangolo v·Δt. Tira il pomello per cambiare Δt e confronta con il moto vero.',
  par: { mod: 'viscoso', v0: 10, k: 1, x0: 1, w: 2, dt: 0.5, dur: 4 }, larga: [860, 532], stretta: [390, 408], quota: 0.54, rifai: ['mod'], modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['rett', 'Rettangoli v·Δt']],
  comandi: function (C, st) {
   return [C.gruppo('Moto', [C.menu('mod', { nome: 'accelerazione', opzioni: [['viscoso', 'a = −kv: resistenza'], ['molla', 'a = −ω²x: molla']] })].concat(st.p.mod === 'viscoso' ? [C.cur('v0', { nome: 'velocità v₀', min: 1, max: 20, passo: 0.5, unita: 'm/s', dec: 1 }), C.cur('k', { nome: 'k', min: 0.1, max: 3, passo: 0.05, unita: 's⁻¹', dec: 2 })] : [C.cur('x0', { nome: 'partenza x₀', min: 0.2, max: 3, passo: 0.1, unita: 'm', dec: 1 }), C.cur('w', { nome: 'ω', min: 0.5, max: 4, passo: 0.1, unita: 'rad/s', dec: 1 })])),
    C.gruppo('Metodo', [C.cur('dt', { nome: 'passo Δt', min: 0.01, max: 1, log: true, cifre: 3, unita: 's', numero: true }), C.cur('dur', { nome: 'durata t', min: 1, max: 10, passo: 0.5, unita: 's', dec: 1 })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p; if (!z || st.t > 0) return []; function metti(v) { A.imposta('dt', parseFloat(F.lim(v, 0.01, 1).toPrecision(3))); }
   return [{ id: 'dt', par: 'dt', nome: 'passo Δt', x: z.m[1].X(p.dt), y: z.R[1].b + z.R[1].h, verso: 'x', r: S.stretta ? 9 : 10, inizio: function () { st.tieni = z.T; }, fine: function () { st.tieni = null; S.ridisegna(); }, muovi: function (x) { metti(z.m[1].x(x)); }, passo: function (dx, dy, gr) { metti(p.dt * Math.pow(1.03, (dx - dy) * (gr ? 5 : 1))); }, valore: function () { return n3(st.p.dt) + ' s'; } }];
  },
  clic: function (x, y, S, st, A) { var z = S.car0; if (z && x > z.a && x < z.a + z.w && y > z.R[0].b && y < z.R[1].b + z.R[1].h - 14) A.tempo(z.m[0].x(x)); },
  letture: [{ id: 'vE', nome: 'v con Eulero', unita: 'm/s', t: false }, { id: 'v', nome: 'v vera', unita: 'm/s', t: false }, { id: 'xE', nome: 'x con Eulero', unita: 'm', t: false }, { id: 'x', nome: 'x vera', unita: 'm', t: false }, { id: 'n', nome: 'passi fatti', t: false }],
  valori: function (st) { var q = stato(st.p, st.M, st.t); return { vE: n3(q.vE), v: n3(q.v), xE: n3(q.xE), x: n3(q.x), n: (st.t >= st.M.T - 1e-9 ? st.M.n : q.i) + ' su ' + st.M.n }; },
  grandezze: [{ id: 'ex', nome: 'errore più grande su x', unita: 'm', num: function (st) { return st.M.ex; } }, { id: 'ev', nome: 'errore più grande su v', unita: 'm/s', num: function (st) { return st.M.ev; } },
   { id: 'vd', nome: 'v vera quando scade la durata', unita: 'm/s', num: function (st) { return st.M.D.esatto(st.p.dur)[1]; } }, { id: 'xd', nome: 'x vera quando scade la durata', unita: 'm', num: function (st) { return st.M.D.esatto(st.p.dur)[0]; } }], dipende: [['dt', 'ex']],
  leggi: function (p) {
   var vi = p.mod === 'viscoso', no = '; Una formula semplice non c’è. Con passi piccoli l’errore è proporzionale a $Δt$: metà passo, circa metà errore.';
   return { ex: no, ev: no, vd: vi ? 'v = v₀ e^(−k t)' : 'v = −ω x₀ sin(ω t)', xd: vi ? 'x = v₀ (1 − e^(−k t))/k' : 'x = x₀ cos(ω t)' };
  },
  contiVivi: true, conti: function (st) {
   var p = st.p, M = st.M, q = stato(p, M, st.t), vi = p.mod === 'viscoso', s = function (v) { return v < 0 ? '(' + n3(v) + ')' : n3(v); }, i = q.i, K = [['passo ' + (i + 1) + ', da ' + n3(i * p.dt) + ' s', 'a = ' + (vi ? '−k·v = −' + n3(p.k) + '·' + s(q.vi) : '−ω²x = −' + n3(p.w * p.w) + '·' + s(q.xi)) + ' = ' + n3(q.a) + ' m/s²<br>v ← ' + n3(q.vi) + ' + ' + s(q.a) + '·' + n3(p.dt) + ' = <b>' + n3(M.V[i + 1]) + ' m/s</b><br>x ← ' + n3(q.xi) + ' + ' + s(q.vi) + '·' + n3(p.dt) + ' = <b>' + n3(M.X[i + 1]) + ' m</b> (con la v vecchia)']];
   if (vi) K.push(['in breve', 'ogni passo moltiplica v per 1 − kΔt = ' + n3(1 - p.k * p.dt) + (p.k * p.dt > 1 ? ': è negativo, la v cambia segno a ogni passo' : '; il moto vero per e^{−kΔt} = ' + n3(Math.exp(-p.k * p.dt)))]); else K.push(['ampiezza', 'ogni passo la moltiplica per √(1 + ω²Δt²) = ' + g.Lab.dec(Math.sqrt(1 + p.w * p.w * p.dt * p.dt), 4) + (st.modo === 'sfida' ? '' : ', cioè per ' + n3(Math.pow(1 + p.w * p.w * p.dt * p.dt, M.n / 2)) + ' dopo ' + M.n + ' passi') + ': cresce sempre, quella vera no']);
   var e2 = erroreCon(p, p.dt / 2), ra = e2 > 1e-12 ? M.ex / e2 : 0; K.push(['errore più grande', n3(M.ex) + ' m su x, ' + n3(M.ev) + ' m/s su v' + (st.modo === 'sfida' ? '' : '<br>con Δt/2 su x scende a ' + n3(e2) + ' m' + (ra > 1.8 && ra < 2.25 ? ': circa la metà, il metodo è del primo ordine' : ''))]); return K;
  },
  grafici: [{ titolo: 'Errore più grande su x, al variare di Δt', nome: 'errore più grande su x in funzione del passo', alto: 165,
   dati: function (st) { var p = st.p, P = [[0, 0]], b = Math.min(1, Math.max(0.4, p.dt * 1.2)), i, q = F.copia(p), top = 0; for (i = 1; i <= 40; i++) { q.dt = b * i / 40; P.push([q.dt, modello(q).ex]); } top = Math.max(st.M.ex * 1.6, P[10][1]); return { x: { nome: 'Δt', unita: 's', min: 0, max: b }, y: { nome: 'errore', unita: 'm', min: 0, max: Math.max(top, 1e-6) }, serie: [{ id: 'e', nome: 'errore più grande', colore: '#ff8fa8', punti: P.map(function (z) { return z[1] <= top * 1.0001 ? z : [z[0], NaN]; }) }] }; },
   istante: function (st) { return { punti: [{ x: st.p.dt, y: st.M.ex, colore: '#ffffff' }] }; } },
   { titolo: 'Velocità e posizione insieme', nome: 'velocità in funzione della posizione, moto vero e calcolato', alto: 200,
    dati: function (st) { var p = st.p, M = st.M, A = [], B = [], i, q, s = p.mod === 'molla' ? p.w : 1, u = p.mod === 'molla' ? 'v/ω' : 'v', c = 1.05 * Math.max(Math.abs(M.bx[0]), Math.abs(M.bx[1]), p.mod === 'molla' ? Math.max(Math.abs(M.bv[0]), Math.abs(M.bv[1])) / s : 0); for (i = 0; i <= 160; i++) { q = M.D.esatto(M.T * i / 160); A.push([q[0], q[1] / s]); } for (i = 0; i <= M.n; i++) { if (Math.abs(M.X[i]) > c || (p.mod === 'molla' && Math.abs(M.V[i] / s) > c)) break; B.push([M.X[i], M.V[i] / s]); } return { x: { nome: 'x', unita: 'm', min: p.mod === 'molla' ? -c : 0, max: c }, y: { nome: u, unita: p.mod === 'molla' ? 'm' : 'm/s' }, serie: [{ id: 'a', nome: p.mod === 'molla' ? 'vero: ellisse chiusa' : 'vero', colore: CX, punti: A }, { id: 'b', nome: 'Eulero', colore: CE, tratto: [7, 4], punti: B }] }; },
    istante: function (st) { var q = stato(st.p, st.M, st.t), s = st.p.mod === 'molla' ? st.p.w : 1; return { punti: [{ x: q.x, y: q.v / s, colore: CX }] }; } }],
  descrivi: function (st) { var p = st.p, M = st.M, q = stato(p, M, st.t); return (p.mod === 'viscoso' ? 'Accelerazione −kv, k = ' + n3(p.k) + ' al secondo, velocità iniziale ' + n3(p.v0) + ' m/s' : 'Accelerazione −ω²x, ω = ' + n3(p.w) + ' radianti al secondo, partenza da ' + n3(p.x0) + ' m') + '. Passo ' + n3(p.dt) + ' s. A ' + n3(st.t) + ' s Eulero dà v ' + n3(q.vE) + ' m/s e x ' + n3(q.xE) + ' m; il moto vero v ' + n3(q.v) + ' m/s e x ' + n3(q.x) + ' m.'; },
  domande: [['eerr', 'Eulero a mano: v dopo n passi']], genera: function (t) { return K1().genEulero(t); },
  daDomanda: function (e, p) { p.mod = 'viscoso'; p.v0 = e.v0; p.k = e.k; p.dt = e.dt; p.dur = Math.max(1, Math.ceil(e.n * e.dt * 1.5 * 2) / 2); return p; }, momento: function (e) { return e.n * e.dt; },
  sfide: function (A, st) {
   return [
    { nome: 'Un passo a mano', testo: 'a = −kv con k = 0,5 s⁻¹ e v₀ = 10 m/s. Con quale Δt il primo passo porta v a 8 m/s (entro 0,05)?', prepara: A.sfida({ mod: 'viscoso', v0: 10, k: 0.5, dt: 0.8 }, { fissi: ['mod', 'v0', 'k', 'dur'] }),
     verifica: function () { var v = st.M.V[1]; return { ok: Math.abs(v - 8) <= 0.05, testo: 'Dopo il primo passo v = ' + n3(v) + ' m/s.' }; }, aiuto: 'All’inizio a = −0,5·10 = −5 m/s², e resta quella per tutto il passo.', mostra: function () { A.metti({ dt: 0.4 }, { via: true }); }, spiega: '10 − 5·Δt = 8: Δt = 0,4 s. Il moto vero in 0,4 s arriva a 8,19 m/s: Eulero frena troppo.' },
    { nome: 'Preciso quanto basta', testo: 'k = 1 s⁻¹, v₀ = 10 m/s. Trova un passo per cui l’errore più grande su x sta tra 0,15 e 0,2 m.', prepara: A.sfida({ mod: 'viscoso', v0: 10, k: 1, dt: 0.5 }, { fissi: ['mod', 'v0', 'k', 'dur'] }),
     verifica: function () { var e = st.M.ex; return { ok: e >= 0.15 && e <= 0.2, testo: 'L’errore più grande è ' + n3(e) + ' m.' }; }, aiuto: 'L’errore è quasi proporzionale a Δt: guarda quanto vale adesso e fai la proporzione.', mostra: function () { A.metti({ dt: 0.1 }, { via: true }); }, spiega: 'Con 0,5 s l’errore era 1,18 m: la proporzione darebbe 0,24 m con 0,1 s, quello vero è 0,192 m. Più Δt è piccolo, più la proporzione è esatta.' },
    { nome: 'La molla che si carica da sola', testo: 'Molla con ω = 2 rad/s: con Eulero l’ampiezza cresce. Trova un passo che dopo 4 s la fa diventare 1,5 volte (tra 1,45 e 1,55).', prepara: A.sfida({ mod: 'molla', x0: 1, w: 2, dt: 0.2 }, { fissi: ['mod', 'x0', 'w', 'dur'] }),
     verifica: function () { var c = crescita(st.p, st.M, 4); return { ok: c >= 1.45 && c <= 1.55, testo: 'Dopo 4 s l’ampiezza è ' + n3(c) + ' volte quella vera.' }; }, aiuto: 'Ogni passo moltiplica l’ampiezza per √(1 + ω²Δt²), e i passi sono 4/Δt.', mostra: function () { A.metti({ dt: 0.051 }, { via: true }); }, spiega: '(1 + 4Δt²)^(2/Δt) = 1,5 dà Δt ≈ 0,051 s. Una molla vera non guadagna energia: è solo l’errore del metodo.' },
    { nome: 'Indietro per sbaglio', testo: 'k = 2 s⁻¹: trova un passo con cui Eulero fa andare indietro il corpo, cosa che il moto vero non fa mai.', prepara: A.sfida({ mod: 'viscoso', v0: 10, k: 2, dt: 0.25 }, { fissi: ['mod', 'v0', 'k', 'dur'] }),
     verifica: function () { var ok = st.M.V.some(function (v) { return v < -1e-6; }); return { ok: ok, testo: ok ? 'Sì: v cambia segno già al primo passo.' : 'Con questo passo v resta positiva.' }; }, aiuto: 'Guarda il fattore 1 − kΔt.', mostra: function () { A.metti({ dt: 0.7 }, { via: true }); }, spiega: '1 − kΔt è negativo se Δt > 1/k = 0,5 s: il passo è più lungo del tempo in cui la velocità cambia davvero.' }];
  }
 });
}
g.FisLab1 = g.FisLab1 || {}; g.FisLab1.eulero = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, erroreCon: erroreCon, crescita: crescita } };
if (typeof module !== 'undefined') module.exports = g.FisLab1.eulero;
})(typeof window !== 'undefined' ? window : globalThis);
