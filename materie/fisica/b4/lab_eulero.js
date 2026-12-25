/* Fisica · Blocco 4 · Metodo di Eulero per la caduta con resistenza dell'aria: la spezzata si costruisce un passo alla volta lungo la tangente e si
 * confronta con la soluzione esatta. Il passo Δt si trascina sull'asse. Soluzioni da esatta, eulero (atlante.js). Test: tests/lab_fisica_b4_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81;
function K4() { return (g.AtlasFisB4 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

function accel(p, v) { return p.legge === 'lineare' ? GR - p.c * v : GR - p.c * v * v; }
function modello(p) {
 var E = K4().esatta(p.legge, p.c), n = Math.max(6, Math.ceil(5 * E.tau / p.dt)), Eu = K4().eulero(p.legge, p.c, p.dt, n * p.dt), M = { E: E, v: Eu.v, n: n, T: n * p.dt, i: 0 }, top = E.vt, err = 0, i;
 for (i = 0; i <= n; i++) { if (isFinite(Eu.v[i]) && Math.abs(Eu.v[i]) < 1e6) top = Math.max(top, Math.min(3 * E.vt, Math.abs(Eu.v[i]))); err = Math.max(err, Math.abs(Eu.v[i] - E.v(i * p.dt))); }
 M.top = top * 1.12; M.giu = Eu.v.some(function (v) { return v < -1e-9; }) ? -top * 0.6 : 0; M.err = err; return M;
}
/* spezzata all'istante t: passo i, valore interpolato lungo la tangente */
function stato(p, M, t) { var i = Math.min(M.n - 1, Math.floor(t / p.dt + 1e-9)), a = accel(p, M.v[i]), u = t - i * p.dt; return { i: i, vi: M.v[i], a: a, vE: M.v[i] + a * u, ve: M.E.v(t), res: GR - accel(p, M.E.v(t)) }; }
function erroreMax(p, dt) { var E = K4().esatta(p.legge, p.c), n = Math.max(6, Math.ceil(5 * E.tau / dt)), V = K4().eulero(p.legge, p.c, dt, n * dt).v, e = 0, i; for (i = 0; i <= n; i++) e = Math.max(e, Math.abs(V[i] - E.v(i * dt))); return e; }

function disegna(S, st) {
 var p = st.p, M = st.M, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, i, R = s2 ? { a: 44, b: 112, w: 330, h: 236 } : { a: 246, b: 26, w: 596, h: 410 };
 // il corpo che cade, con le forze (soluzione esatta)
 var cx = s2 ? 58 : 96, cy = s2 ? 50 : 262, rb = s2 ? 13 : 22, scorre = st.t * 60, kf = (s2 ? 34 : 128) / GR; x.save(); x.beginPath(); if (s2) x.rect(S.x0, S.y0, 390 - S.x0, 100); else x.rect(S.x0, 94, 196 - S.x0, S.y1 - 94); x.clip(); x.strokeStyle = 'rgba(190,210,255,.28)'; x.lineWidth = 2; for (i = 0; i < 16; i++) { var lx = s2 ? 14 + (i * 53) % 96 : 14 + (i * 67) % 172, l = 8 + 40 * (cop ? 0 : q.ve / M.E.vt), hh = s2 ? 100 : S.H, ly = ((i * 97 - scorre * (cop ? 0 : 0.3 + 2 * q.ve / M.E.vt)) % (hh + 40) + hh + 40) % (hh + 40) - 20; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx, ly + l); x.stroke(); } x.restore();
 F.palla(S, cx, cy, rb, F.C.uno);
 if (!cop) { F.vettore(S, cx, cy, 0, -GR * kf, 'mg', F.C.peso); if (q.res * kf > 2) F.vettore(S, cx, cy, 0, q.res * kf, 'aria', F.C.attrito); }
 S.scrivi(p.legge === 'lineare' ? 'dv/dt = g − c·v' : 'dv/dt = g − c·v²', s2 ? 122 : 18, s2 ? 28 : 34, { d: 15, p: 700 }); S.scrivi('c = ' + n3(p.c) + (p.legge === 'lineare' ? ' s⁻¹' : ' m⁻¹'), s2 ? 122 : 18, s2 ? 48 : 58, { d: 13, c: '#b8c1e3' });
 if (!cop) S.scrivi(s2 ? 'limite ' + n3(M.E.vt) + ' m/s' : 'velocità limite ' + n3(M.E.vt) + ' m/s', s2 ? 122 : 18, s2 ? 68 : 80, { d: 13, c: '#8df0c0' });
 // grafico v(t)
 var m = F.mappa({ a: R.a, b: R.b, w: R.w, h: R.h, x0: 0, x1: st.tieni || M.T, y0: M.giu, y1: M.top, uguale: false }), yb = R.b + R.h; S.car0 = { m: m, R: R, T: st.tieni || M.T };
 F.griglia(S, m, { x0: R.a, x1: R.a + R.w, y0: R.b, y1: yb, n: s2 ? 5 : 8, ny: 6, numeri: false }); S.riga(R.a, R.b, R.a, yb, '#9db0ee', 1.6); S.riga(R.a, m.Y(0), R.a + R.w, m.Y(0), '#9db0ee', 1.6);
 var pt = g.Lab.passoComodo(st.tieni || M.T, s2 ? 5 : 8), pv = g.Lab.passoComodo(M.top - M.giu, 6); if (!cop) { for (i = 0; i * pt <= (st.tieni || M.T) * 1.001; i++) S.scrivi(g.Lab.dec(i * pt, F.dp(pt)), m.X(i * pt), yb + S.dim(12) + 6, { a: 'center', d: 12, c: '#b8c1e3' }); for (i = Math.ceil(M.giu / pv); i * pv < M.top; i++) S.scrivi(g.Lab.dec(i * pv, F.dp(pv)), R.a - 7, m.Y(i * pv), { a: 'right', b: 'middle', d: 12, c: '#b8c1e3' }); }
 S.scrivi('v (m/s)', R.a + 8, R.b + S.dim(12) + 2, { d: 13, p: 600, c: F.C.v }); S.scrivi('t (s)', R.a + R.w, yb + (s2 ? 34 : 40), { a: 'right', d: 13, p: 600, c: '#b8c1e3' });
 if (cop) { S.scrivi('Δt = ' + n3(p.dt) + ' s', R.a + R.w / 2, R.b + R.h / 2, { a: 'center', d: 16, p: 700, c: '#b8c1e3' }); return; }
 x.save(); x.beginPath(); x.rect(R.a, R.b, R.w, R.h); x.clip();
 S.riga(R.a, m.Y(M.E.vt), R.a + R.w, m.Y(M.E.vt), '#3ccf8e', 1.6, [7, 5]);
 if (st.vedi.esatta) { x.strokeStyle = F.C.uno; x.lineWidth = 2.6; x.beginPath(); for (i = 0; i <= 160; i++) { var t = M.T * i / 160; if (i) x.lineTo(m.X(t), m.Y(M.E.v(t))); else x.moveTo(m.X(t), m.Y(0)); } x.stroke(); }
 // spezzata fino a t, con i nodi; il passo in corso segue la tangente
 var fine = st.t >= M.T - 1e-9, N = fine ? M.n : q.i; if (st.vedi.tutta) { x.strokeStyle = 'rgba(255,154,60,.35)'; x.lineWidth = 1.8; x.setLineDash([4, 4]); x.beginPath(); for (i = 0; i <= M.n; i++) { if (i) x.lineTo(m.X(i * p.dt), m.Y(M.v[i])); else x.moveTo(m.X(0), m.Y(0)); } x.stroke(); x.setLineDash([]); }
 x.strokeStyle = '#ff9a3c'; x.lineWidth = 3; x.beginPath(); x.moveTo(m.X(0), m.Y(0)); for (i = 1; i <= N; i++) x.lineTo(m.X(i * p.dt), m.Y(M.v[i])); if (!fine) x.lineTo(m.X(st.t), m.Y(q.vE)); x.stroke(); if (N < 90) for (i = 0; i <= N; i++) { x.fillStyle = '#ff9a3c'; x.strokeStyle = '#0b1020'; x.lineWidth = 1.2; x.beginPath(); x.arc(m.X(i * p.dt), m.Y(M.v[i]), s2 ? 3.6 : 4.8, 0, 7); x.fill(); x.stroke(); }
 if (!fine && st.vedi.passo && p.dt * m.kx > (s2 ? 18 : 26)) { var X0 = m.X(q.i * p.dt), X1 = m.X((q.i + 1) * p.dt), Y0 = m.Y(q.vi), Y1 = m.Y(q.vi + q.a * p.dt); S.riga(X0, Y0, X1, Y1, '#ffd24a', 1.8, [6, 5]); S.riga(X0, Y0, X1, Y0, 'rgba(255,255,255,.7)', 1.3); S.riga(X1, Y0, X1, Y1, 'rgba(255,255,255,.7)', 1.3); if (Math.abs(Y1 - Y0) > 18) S.scrivi('a·Δt', X1 + 6, (Y0 + Y1) / 2, { b: 'middle', d: 13, p: 600, c: '#ffe08a', f: 'rgba(9,13,30,.6)' }); }
 x.restore();
 if (st.t > 0) { var Ya = m.Y(q.ve), Yb = m.Y(F.lim(q.vE, M.giu, M.top)); if (Math.abs(Ya - Yb) > 3) S.riga(m.X(st.t), Ya, m.X(st.t), Yb, '#ff6b7a', 3.2); F.palla(S, m.X(st.t), Ya, s2 ? 5 : 6, F.C.uno); S.scrivi('errore ' + n3(Math.abs(q.vE - q.ve)) + ' m/s', Math.min(m.X(st.t) + 10, R.a + R.w - (s2 ? 122 : 134)), F.lim((Ya + Yb) / 2 + (s2 ? 26 : 34), R.b + 20, yb - 12), { d: 13, p: 700, c: '#ff9aa6', f: 'rgba(9,13,30,.7)' }); }
 if (st.t === 0) S.scrivi('Δt = ' + n3(p.dt) + ' s', m.X(p.dt) + 14, m.Y(0) - 12, { d: 14, p: 700, c: F.C.v, f: 'rgba(9,13,30,.7)' });
 if (p.legge === 'lineare' && p.c * p.dt > 2) F.stato(S, 'c·Δt > 2: Eulero esplode', '#ff9aa6', { x: R.a + (s2 ? 70 : 190), y: R.b + 24 }); else if (M.v.some(function (v) { return v > M.E.vt * (1 + 1e-9); })) F.stato(S, s2 ? 'supera la velocità limite' : 'passo troppo lungo: supera la velocità limite', '#ffb56b', { x: R.a + (s2 ? 96 : 150), y: R.b + 24 });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(4, 'eulero', [
 { id: 'b4-Q8', nome: 'velocità dopo un tempo τ', par: { legge: 'lineare', c: 2.5, dt: 0.1 }, nota: 'c = b/m = 2,5 s⁻¹, velocità limite mg/b = 3,92 m/s. A t = τ = 0,4 s la curva azzurra è al 63%: 2,48 m/s.' },
 { id: 'b4-Q9', nome: 'metà della velocità limite', par: { legge: 'quadratica', c: 0.00613125, dt: 0.5 }, nota: 'Limite 40 m/s: k/m = g/40² = 0,00613 m⁻¹. La curva azzurra passa per 20 m/s a 2,24 s.' },
 { id: 'b4-Q17', nome: 'due passi da 0,1 s', par: { legge: 'lineare', c: 1, dt: 0.1 }, nota: 'Primo passo: 9,81·0,1 = 0,981 m/s. Secondo: 0,981 + (9,81 − 0,981)·0,1 = 1,86 m/s. Porta il tempo a 0,2 s.' },
 { id: 'b4-Q18', nome: 'dimezzare il passo', par: { legge: 'lineare', c: 1, dt: 0.5 }, nota: 'Con Δt = 0,5 s l’errore più grande è 1,16 m/s, con 0,25 s è 0,505: circa la metà. Lo leggi in «errore massimo».' },
 { id: 'ex-A1-2122-1b', nome: 'biglia frenata da −γV: velocità verticale', par: { legge: 'lineare', c: 0.5, dt: 0.4 }, nota: 'È la velocità verticale della biglia, V_y = (mg/γ)(1 − e^(−γt/m)), con γ/m = 0,5 s⁻¹: la curva azzurra.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'eulero', nome: 'Caduta con resistenza dell’aria: soluzione esatta e metodo di Eulero', file: 'metodo-di-eulero',
  intro: 'Eulero finge che per un tempo Δt l’accelerazione non cambi: parte dal punto, segue la tangente, ricalcola. Trascina il pomello sull’asse per cambiare Δt e avvia per costruire la spezzata.',
  par: { legge: 'lineare', c: 1, dt: 0.5 }, larga: [860, 490], stretta: [390, 392], rifai: ['legge'],
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  vincola: function (p, k) { if (k === 'legge') { p.c = p.legge === 'lineare' ? 1 : 0.05; p.dt = p.legge === 'lineare' ? 0.5 : 0.7; } },
  compiti: COMPITI,
  vedi: [['esatta', 'Soluzione esatta'], ['passo', 'Passo in corso'], ['tutta', 'Spezzata intera']],
  comandi: function (C, st) {
   var li = st.p.legge === 'lineare'; return [C.gruppo('Legge e passo', [C.scelta('legge', { nome: 'Resistenza', riga: true, opzioni: [['lineare', 'proporzionale a v'], ['quadratica', 'proporzionale a v²']] }),
    li ? C.cur('c', { nome: 'c = γ/m', min: 0.1, max: 3, passo: 0.05, unita: 's⁻¹', dec: 2 }) : C.cur('c', { nome: 'c = k/m', min: 0.005, max: 0.3, passo: 0.005, unita: 'm⁻¹', testo: function (v) { return n3(v); } }), C.cur('dt', { nome: 'passo Δt', min: 0.01, max: 6, log: true, cifre: 3, unita: 's', numero: true })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p; if (!z || st.t > 0) return [];
   return [{ id: 'dt', par: 'dt', nome: 'passo Δt', x: z.m.X(p.dt), y: z.m.Y(0), verso: 'x', inizio: function () { st.tieni = z.T; }, fine: function () { st.tieni = null; }, muovi: function (x) { A.imposta('dt', parseFloat(F.lim(z.m.x(x), 0.01, 6).toPrecision(3))); }, passo: function (dx, dy, gr) { A.imposta('dt', parseFloat(F.lim(p.dt * Math.pow(1.03, (dx - dy) * (gr ? 5 : 1)), 0.01, 6).toPrecision(3))); }, valore: function () { return n3(p.dt) + ' s'; } }];
  },
  letture: [{ id: 'vE', nome: 'v con Eulero', unita: 'm/s', t: false }, { id: 've', nome: 'v esatta', unita: 'm/s', t: false }, { id: 'e', nome: 'errore ora', unita: 'm/s', t: false }, { id: 'em', nome: 'errore massimo', unita: 'm/s' }, { id: 'n', nome: 'passi fatti', t: false }],
  valori: function (st) { var q = stato(st.p, st.M, st.t); return { vE: n3(q.vE), ve: n3(q.ve), e: n3(Math.abs(q.vE - q.ve)), em: n3(st.M.err), n: String(st.t >= st.M.T - 1e-9 ? st.M.n : q.i) }; },
  grandezze: [{ id: 'vl', nome: 'velocità limite', unita: 'm/s', num: function (st) { return st.M.E.vt; } }, { id: 'tau', nome: 'tempo tipico τ', unita: 's', num: function (st) { return st.M.E.tau; } }], dipende: [['dt', 'em']],
  leggi: function (p) { var li = p.legge === 'lineare'; return { em: '; Una formula semplice non c’è. Con passi piccoli l’errore è proporzionale a $Δt$: metà passo, circa metà errore.', vl: 'v_{lim} = ' + (li ? 'g/c' : '√(g/c)'), tau: 'τ = ' + (li ? '1/c' : '1/√(g c)') }; },
  conti: function (st) {
   var p = st.p, M = st.M, sq = p.legge === 'lineare' ? '' : '²', K = []; for (var i = 0; i < 4; i++) K.push(['passo ' + (i + 1), 'a = 9,81 − ' + n3(p.c) + '·' + (M.v[i] < 0 ? '(' + n3(M.v[i]) + ')' : n3(M.v[i])) + sq + ' = ' + n3(accel(p, M.v[i])) + ' ⇒ v = ' + n3(M.v[i]) + ' + a·Δt = <b>' + n3(M.v[i + 1]) + ' m/s</b> (esatta ' + n3(M.E.v((i + 1) * p.dt)) + ')']);
   K.push(['velocità limite', (p.legge === 'lineare' ? 'g/c' : '√(g/c)') + ' = <b>' + n3(M.E.vt) + ' m/s</b>, tempo caratteristico ' + (p.legge === 'lineare' ? '1/c' : 'v_lim/g') + ' = ' + n3(M.E.tau) + ' s']); K.push(['errore', 'è circa proporzionale a Δt: con Δt/2 l’errore massimo diventa ' + n3(erroreMax(p, p.dt / 2)) + ' m/s invece di ' + n3(M.err)]); return K;
  },
  grafici: [{ titolo: 'Errore massimo al variare di Δt: metà passo, metà errore', nome: 'errore massimo in funzione del passo', alto: 165,
   dati: function (st) { var p = st.p, M = st.M, P = [], i, b = Math.max(M.E.tau, p.dt * 1.2); for (i = 1; i <= 36; i++) P.push([b * i / 36, erroreMax(p, b * i / 36)]); return { x: { nome: 'Δt', unita: 's', min: 0, max: b }, y: { nome: 'errore', unita: 'm/s', max: Math.min(3 * M.E.vt, Math.max(P[35][1], M.err) * 1.1) }, serie: [{ id: 'e', nome: 'errore massimo', colore: '#ff8fa8', punti: [[0, 0]].concat(P.map(function (q) { return [q[0], q[1] <= 3 * M.E.vt ? q[1] : NaN]; })) }] }; },
   istante: function (st) { return { punti: st.M.err <= 3 * st.M.E.vt ? [{ x: st.p.dt, y: st.M.err, colore: '#fff' }] : [] }; } }],
  descrivi: function (st) { var p = st.p, M = st.M, q = stato(p, M, st.t); return 'Caduta con resistenza ' + (p.legge === 'lineare' ? 'proporzionale a v' : 'proporzionale a v al quadrato') + ', passo ' + n3(p.dt) + ' s. A ' + n3(st.t) + ' s Eulero dà ' + n3(q.vE) + ' m/s, il valore esatto è ' + n3(q.ve) + ' m/s. Velocità limite ' + n3(M.E.vt) + ' m/s, errore massimo ' + n3(M.err) + ' m/s.'; },
  domande: [['eupassi', 'due passi di Eulero'], ['euerr', 'errore e passo']], genera: function (t) { return K4().genEulero(t); },
  momento: function (e, st) { return e.tipo === 'eupassi' ? 2 * st.p.dt : null; },
  sfide: function (A, st) {
   return [
    { nome: 'Preciso, ma senza esagerare', testo: 'Resistenza proporzionale a v, c = 1 s⁻¹. Trova il passo più lungo con cui l’errore massimo non supera il 2% della velocità limite (almeno 1,6%).', prepara: A.sfida({ legge: 'lineare', c: 1, dt: 0.6 }, { fissi: ['legge', 'c'] }),
     verifica: function () { var r = st.M.err / st.M.E.vt * 100; return { ok: r <= 2 && r >= 1.6, testo: 'Errore massimo ' + n3(r) + '%.' }; }, aiuto: 'L’errore è quasi proporzionale a Δt: guarda quanto vale adesso e fai la proporzione.', mostra: function () { A.metti({ dt: 0.1 }, { via: true }); }, spiega: 'L’errore massimo è circa 0,18·c·Δt volte la velocità limite: 2% con Δt ≈ 0,11 s.' },
    { nome: 'Troppo svelto', testo: 'Trova un passo con cui Eulero supera la velocità limite, cosa che il corpo vero non fa mai.', prepara: A.sfida({ legge: 'lineare', c: 1, dt: 0.4 }, { fissi: ['legge', 'c'] }),
     verifica: function () { var ok = st.M.v.some(function (v) { return v > st.M.E.vt * (1 + 1e-6); }); return { ok: ok, testo: ok ? 'Sì: il primo passo arriva oltre g/c.' : 'Con questo passo resta sempre sotto.' }; }, aiuto: 'Il primo passo porta a v = g·Δt. La velocità limite è g/c.', mostra: function () { A.metti({ dt: 1.4 }, { via: true }); }, spiega: 'g·Δt > g/c quando Δt > 1/c = 1 s: il passo è più lungo del tempo caratteristico.' },
    { nome: 'Fallo esplodere', testo: 'Con c = 2 s⁻¹ trova un passo con cui i valori di Eulero si allontanano sempre di più invece di assestarsi.', prepara: A.sfida({ legge: 'lineare', c: 2, dt: 0.3 }, { fissi: ['legge', 'c'] }),
     verifica: function () { var V = st.M.v, vt = st.M.E.vt, n = V.length - 1, ok = Math.abs(V[n] - vt) > Math.abs(V[1] - vt) * 1.0001; return { ok: ok, testo: ok ? 'A ogni passo lo scarto dalla velocità limite cresce.' : 'Lo scarto dalla velocità limite diminuisce ancora.' }; }, aiuto: 'A ogni passo lo scarto da g/c si moltiplica per 1 − cΔt.', mostra: function () { A.metti({ dt: 1.15 }, { via: true }); }, spiega: '|1 − cΔt| > 1 quando Δt > 2/c = 1 s.' },
    { nome: 'Metà errore', testo: 'Resistenza proporzionale a v², c = 0,05 m⁻¹. Con Δt = 0,4 s l’errore massimo è 0,80 m/s: portalo alla metà (errore 5%).', prepara: A.sfida({ legge: 'quadratica', c: 0.05, dt: 0.4 }, { fissi: ['legge', 'c'] }),
     verifica: function () { var e0 = erroreMax(st.p, 0.4), r = st.M.err / e0; return { ok: Math.abs(r - 0.5) <= 0.025, testo: 'Adesso è ' + n3(st.M.err) + ' m/s, cioè ' + n3(r) + ' volte quello di partenza.' }; }, aiuto: 'Metodo del primo ordine: errore proporzionale a Δt.', mostra: function () { A.metti({ dt: 0.21 }, { via: true }); }, spiega: 'Basta quasi dimezzare il passo: Δt ≈ 0,21 s.' }];
  }
 });
}
g.FisLab4 = g.FisLab4 || {}; g.FisLab4.eulero = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, erroreMax: erroreMax } };
if (typeof module !== 'undefined') module.exports = g.FisLab4.eulero;
})(typeof window !== 'undefined' ? window : globalThis);
