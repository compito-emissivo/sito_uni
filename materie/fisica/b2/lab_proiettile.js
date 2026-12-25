/* Fisica · Blocco 2 · Proiettili: si tira la freccia del lancio, la torre e il bersaglio (fermo o che cade nell'istante dello sparo).
 * Moto, parabola di sicurezza e angoli utili da lancio(), inviluppo(), angoliPer() (atlante.js); qui l'incontro col bersaglio e la figura.
 * Test: tests/lab_fisica_b2_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI, RAD = PI / 180;
function K2() { return (g.AtlasFisB2 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

/* il bersaglio sta a X metri dal cannone e Y metri da terra; se cade, lo fa da fermo quando parte il colpo. Colpito = la palla gli passa a meno di tol;
 * il moto finisce sul bersaglio o a terra. scarto = quanto passa sopra (+) o sotto (−) quando è alla sua distanza */
function quotaB(p, t) { return p.bers === 'cade' ? Math.max(p.Y - GR * t * t / 2, 0) : p.Y; }
function modello(p) {
 var L = K2().lancio(p.v0, p.th, p.h0), M = { L: L, T: L.T, colpito: false, tol: Math.max(0.25, 0.012 * p.X) };
 if (p.bers !== 'no') {
  var D = function (t) { return Math.hypot(L.x(t) - p.X, L.y(t) - quotaB(p, t)); }, i, k = 0, n = 400; for (i = 1; i <= n; i++) if (D(L.T * i / n) < D(L.T * k / n)) k = i;
  var a = L.T * Math.max(0, k - 1) / n, b = L.T * Math.min(n, k + 1) / n; for (i = 0; i < 60; i++) { var u = a + (b - a) / 3, w = b - (b - a) / 3; if (D(u) < D(w)) b = w; else a = u; }
  M.dmin = D((a + b) / 2); M.colpito = M.dmin <= M.tol; if (M.colpito) M.T = (a + b) / 2;
  if (L.vx > 1e-9 && p.X / L.vx <= L.T) M.scarto = L.y(p.X / L.vx) - quotaB(p, p.X / L.vx);
 }
 return M;
}
function stato(p, M, t) { var L = M.L; return { x: L.x(t), y: Math.max(L.y(t), 0), vx: L.vx, vy: L.vyt(t), v: Math.hypot(L.vx, L.vyt(t)), yb: quotaB(p, t) }; }
/* distanza dal cannone: cresce sempre se r·v ≥ 0 in ogni istante del volo (Scheda 3, es. 23) */
function siAllontana(L) { for (var i = 1; i <= 600; i++) { var t = L.T * i / 600; if (L.x(t) * L.vx + (L.y(t) - L.h0) * L.vyt(t) < 0) return false; } return true; }
/* larghezza comoda del campo, che cambia a scatti: così la figura non respira mentre si spostano i cursori */
function campo(w) { var e = Math.pow(10, Math.floor(Math.log10(w))), f = w / e; return [1, 1.25, 1.6, 2, 2.5, 3.2, 4, 5, 6.3, 8, 10].filter(function (z) { return z >= f - 1e-9; })[0] * e; }

function centro(S, x, y, r, alfa) { [[1, '#ff5d6c'], [0.68, '#ffffff'], [0.36, '#ff5d6c']].forEach(function (z) { var c = S.x; c.save(); c.globalAlpha *= alfa; F.cerchio(S, x, y, r * z[0], z[1], z[0] === 1 ? 'rgba(255,255,255,.8)' : null, 1.2); c.restore(); }); }
function disegna(S, st) {
 var p = st.p, M = st.M, L = M.L, s2 = S.stretta, x = S.x, cop = st.cop, dom = cop && st.ex, mira = dom && st.ex.tipo === 'pmira', q = stato(p, M, st.t), K = K2(), rb = s2 ? 5 : 7, ax = s2 ? 40 : 70, dx = s2 ? 16 : 34, su = s2 ? 24 : 34, yg = s2 ? 252 : 432, w = S.x1 - ax - dx, hh = yg - rb - su, bers = p.bers !== 'no', ampio = st.vedi.inv || cop, i;
 var Rm = K.gittataMax(p.v0, p.h0), Hm = p.h0 + p.v0 * p.v0 / (2 * GR), xm = Math.max(L.R, ampio ? Rm : 0, bers ? p.X : 0, 1) * 1.02, ym = Math.max(ampio ? Hm : L.hmax, bers ? p.Y : 0, p.h0) * 1.04, W = st.tieni || campo(Math.max(xm, ym * w / hh)), k = w / W, X = function (v) { return ax + v * k; }, Y = function (v) { return yg - rb - v * k; }, x0 = X(0), y0 = Y(p.h0);
 S.car0 = { X: X, Y: Y, k: k, W: W, ax: ax, yg: yg, rb: rb, kv: st.scala || Math.min(s2 ? 2 : 3, (s2 ? 46 : 70) / Math.sqrt(p.v0 * p.v0 + 2 * GR * p.h0)), x0: x0, y0: y0 };
 F.suolo(S, yg, { h: S.stretta ? 24 : 34 });
 var pas = g.Lab.passoComodo(W, s2 ? 5 : 9), nd = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9)); for (i = 0; i * pas <= W * 1.001; i++) { S.riga(X(i * pas), yg, X(i * pas), yg + 6, '#c3ccec', 1.5); S.scrivi(g.Lab.dec(i * pas, nd) + (i ? '' : ' m'), X(i * pas), yg + (s2 ? 18 : 21), { a: 'center', d: 12.5, c: '#c3ccec' }); }
 // zona raggiungibile con questa v₀
 if (st.vedi.inv && !cop) { var I = K.inviluppo(p.v0, p.h0); x.save(); x.beginPath(); x.moveTo(X(0), yg); for (i = 0; i <= 80; i++) x.lineTo(X(Rm * i / 80), Y(Math.max(I(Rm * i / 80), 0))); x.lineTo(X(Rm), yg); x.closePath(); x.fillStyle = 'rgba(255,178,122,.07)'; x.fill(); x.beginPath(); for (i = 0; i <= 80; i++) x[i ? 'lineTo' : 'moveTo'](X(Rm * i / 80), Y(Math.max(I(Rm * i / 80), 0))); x.setLineDash([7, 5]); x.strokeStyle = '#ffb27a'; x.lineWidth = 1.8; x.stroke(); x.restore(); var xs = Rm * 0.34; S.scrivi(s2 ? 'sicurezza' : 'parabola di sicurezza', X(xs) + 6, Y(I(xs)) - 7, { d: 13, p: 600, c: '#ffb27a' }); }
 // torre e tiri di prima
 if (p.h0 > 0) F.solido(S, [[S.x0, y0 + rb + 5], [x0 + (s2 ? 10 : 18), y0 + rb + 5], [x0 + (s2 ? 10 : 18), yg], [S.x0, yg]], { col: '#4a5da3' }); if (p.h0 * k > 34) S.scrivi((s2 ? '' : 'h₀ = ') + n3(p.h0) + ' m', s2 ? x0 + 15 : (S.x0 + x0) / 2 + 8, (y0 + yg) / 2 + 8, { a: s2 ? 'left' : 'center', d: 13, p: 600, f: 'rgba(9,13,30,.84)' });
 if (!cop) (st.tiri || []).forEach(function (z) { if (z.h0 !== p.h0 || z.v0 === p.v0 && z.th === p.th) return; var Q = K.lancio(z.v0, z.th, z.h0), j; x.save(); x.beginPath(); x.rect(S.x0, S.y0, S.x1 - S.x0, yg - S.y0); x.clip(); x.strokeStyle = 'rgba(154,176,240,.55)'; x.lineWidth = 1.6; x.beginPath(); for (j = 0; j <= 60; j++) x[j ? 'lineTo' : 'moveTo'](X(Q.x(Q.T * j / 60)), Y(Q.y(Q.T * j / 60))); x.stroke(); x.restore(); S.scrivi(g.Lab.dec(z.th, z.th % 1 ? 1 : 0) + '°', F.lim(X(Q.R), S.x0 + 20, S.x1 - 20), yg - 6, { a: 'center', d: 12.5, p: 600, c: '#b8c6f5', f: 'rgba(9,13,30,.7)' }); });
 function curva(a, b, col, tr, sp) { x.save(); x.beginPath(); for (var j = 0; j <= 80; j++) { var t = a + (b - a) * j / 80; x[j ? 'lineTo' : 'moveTo'](X(L.x(t)), Y(L.y(t))); } x.setLineDash(tr || []); x.strokeStyle = col; x.lineWidth = sp; x.stroke(); x.restore(); }
 if (!cop && st.vedi.trai && st.modo !== 'sfida') curva(st.t, L.T, 'rgba(77,212,255,.5)', [3, 5], 1.8);
 if (mira) S.riga(x0, y0, X(p.X), Y(p.Y), 'rgba(223,231,255,.45)', 1.3, [4, 5]);
 // ombre: in orizzontale passi uguali, in verticale moto accelerato
 var dt = F.passoTraccia(L.T), px = X(q.x), py = Y(q.y), xw = s2 ? 14 : 26; if (!cop && st.t > 0) {
  if (st.vedi.omb) { F.traccia(S, function (t) { return [X(L.x(t)), yg + 1]; }, st.t, dt, { col: '#7fe3c4', r: s2 ? 2.4 : 3.2, linea: false }); F.traccia(S, function (t) { return [xw, Y(L.y(t))]; }, st.t, dt, { col: '#ffd24a', r: s2 ? 2.4 : 3.2, linea: false }); S.riga(px, py, px, yg, 'rgba(127,227,196,.5)', 1.2, [3, 4]); S.riga(px, py, xw, py, 'rgba(255,210,74,.45)', 1.2, [3, 4]); }
  F.traccia(S, function (t) { return [X(L.x(t)), Y(L.y(t))]; }, st.t, dt, { col: F.C.uno, r: s2 ? 2.4 : 3.2 });
 }
 // cannone e bersaglio
 var lb = s2 ? 24 : 38, ang = p.th * RAD; x.save(); x.translate(x0, y0); x.rotate(-ang); x.fillStyle = '#8f9fd8'; x.strokeStyle = 'rgba(230,236,255,.8)'; x.lineWidth = 1.2; S.tondo(-lb * 0.35, -rb - 2.5, lb * 1.2, 2 * rb + 5, 4); x.fill(); x.stroke(); x.restore(); F.ruota(S, x0 - lb * 0.1, y0 + rb * 0.4, rb + 3, 0.5, 'cilindro', '#c08a5a'); if (!mira) { F.angolo(S, x0, y0, s2 ? 30 : 48, 0, ang, ''); S.riga(x0 + lb * 0.9, y0, x0 + (s2 ? 40 : 66), y0, 'rgba(223,231,255,.5)', 1.2, [4, 4]); }
 if (bers) { var bx = X(p.X), by = Y(q.yb), r = s2 ? 9 : 13; if (p.bers === 'cade' && st.t > 0 && !cop) { centro(S, bx, Y(p.Y), r * 0.8, 0.3); F.traccia(S, function (t) { return [bx + r + 5, Y(Math.max(p.Y - GR * t * t / 2, 0))]; }, st.t, dt, { col: '#ff9db0', r: s2 ? 2 : 2.6, linea: false }); } centro(S, bx, by, r, 1); }
 // velocità
 var kv = S.car0.kv; if (st.t === 0) { var tx = x0 + L.vx * kv, ty = y0 - L.vy * kv; if (!cop) F.occupa(S, tx - 13, ty - 13, tx + 13, ty + 13); if (!mira) F.vettore(S, x0, y0, L.vx * kv, L.vy * kv, 'v₀', F.C.v, {}); if (!cop && st.vedi.comp) { S.riga(x0, y0 - L.vy * kv, x0 + L.vx * kv, y0 - L.vy * kv, 'rgba(255,210,74,.5)', 1.2, [3, 4]); S.riga(x0 + L.vx * kv, y0, x0 + L.vx * kv, y0 - L.vy * kv, 'rgba(255,210,74,.5)', 1.2, [3, 4]); } }
 else if (!cop) { if (st.vedi.comp) { F.vettore(S, px, py, q.vx * kv, 0, 'vₓ', '#7fe3c4', { sp: 2.4, d: 13 }); F.vettore(S, px, py, 0, q.vy * kv, 'v_{y}', '#ffd24a', { sp: 2.4, d: 13 }); } F.vettore(S, px, py, q.vx * kv, q.vy * kv, 'v', F.C.forza, { d: 14 }); }
 F.palla(S, px, py, rb, '#ffffff'); if (cop) return;
 // le due componenti di v, con lo zero in mezzo: vₓ non cambia mai, v_y cala sempre allo stesso ritmo
 var bw = s2 ? 362 : 376, h = s2 ? 13 : 16, mv = Math.max(p.v0, Math.abs(L.vyt(L.T)), 1e-9);
 [['vₓ: resta la stessa', q.vx, '#7fe3c4'], [q.vy > 0.005 ? 'v_{y}, in su: perde 9,81 m/s ogni secondo' : q.vy < -0.005 ? 'v_{y}, in giù: guadagna 9,81 m/s ogni secondo' : 'v_{y} = 0: è nel punto più alto', q.vy, '#ffd24a']].forEach(function (z, j) {
  var a = s2 ? 14 : 34 + j * 416, y = s2 ? 316 + j * 40 : 512, z0 = a + bw / 2, l = z[1] / mv * bw / 2; S.scrivi(z[0], a, y - 6, { d: 13, c: '#c3ccec' }); S.scrivi(n3(z[1]) + ' m/s', a + bw, y - 6, { a: 'right', d: 13, p: 700, c: z[2] });
  x.fillStyle = 'rgba(159,180,255,.13)'; x.fillRect(a, y, bw, h); x.fillStyle = z[2]; x.fillRect(Math.min(z0, z0 + l), y, Math.abs(l), h); S.riga(z0, y - 3, z0, y + h + 3, '#dfe7ff', 1.6);
 });
 if (st.t >= st.T - 1e-9 && st.T > 0) { var ms = bers ? M.colpito ? ['colpito!', '#8df0c0'] : M.scarto === undefined ? ['cade prima del bersaglio', '#ffb27a'] : ['passa ' + n3(Math.abs(M.scarto)) + ' m ' + (M.scarto > 0 ? 'sopra' : 'sotto'), '#ffb27a'] : ['gittata ' + n3(L.R) + ' m', '#8df0c0']; F.stato(S, ms[0], ms[1], { x: s2 ? 300 : 740, y: s2 ? 22 : 30 }); }
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(2, 'proiettile', [
 { id: 'b2-Q4', nome: 'quota massima di un lancio a 30°', par: { v0: 20, th: 30, h0: 0, bers: 'no' }, nota: 'Conta solo v_{y} = 20 sin 30° = 10 m/s: v_{y}²/(2g) = 5,10 m, a metà del volo.' },
 { id: 'b2-Q5', nome: '20 m/s a 30°, da terra', par: { v0: 20, th: 30, h0: 0, bers: 'no' }, nota: 'Quota massima (v₀ sin θ)²/2g = 5,10 m; gittata v₀² sin 2θ/g = 35,3 m.' },
 { id: 'b2-Q6', nome: 'l’altro angolo con la gittata di 25°', par: { v0: 20, th: 25, h0: 0, bers: 'fermo', X: 31.2, Y: 0 }, nota: 'Velocità scelta qui. A 25° arriva a 31,2 m; metti 65°: sin 130° = sin 50°, stesso punto, ma più in alto e in più tempo.' },
 { id: 'b2-Q7', nome: 'sasso da 20 m di quota', par: { v0: parseFloat(Math.sqrt(125).toFixed(6)), th: parseFloat((Math.atan(2) / RAD).toFixed(6)), h0: 20, bers: 'no' }, nota: 'vₓ = 5 m/s e v_{y} = 10 m/s danno v₀ = 11,2 m/s a 63,4°: tocca terra dopo 3,28 s.' },
 { id: 'b2-Q8', nome: 'l’angolo migliore partendo dall’alto', par: { v0: 20, th: 45, h0: 20, bers: 'no' }, nota: 'Velocità e quota scelte qui. A 45° arriva a 55,5 m, a 35,4° a 57,4 m: premi il pulsante e guarda come l’angolo migliore scende se alzi la torre.' },
 { id: 'b2-Q9', nome: 'che cosa succede in cima a 40°', par: { v0: 20, th: 40, h0: 0, bers: 'no' }, nota: 'Velocità scelta qui. In cima, a 1,31 s, resta solo vₓ = v₀ cos 40° = 15,3 m/s; l’accelerazione è sempre g, verso il basso.' },
 { id: 'b2-S3.7', nome: 'cannone e bersaglio a 5,1 km', par: { v0: 240, th: 30.148, h0: 0, bers: 'fermo', X: 5100, Y: 0 }, nota: 'Due traiettorie: 30,1° in 24,6 s e 59,9° in 42,3 s. Prova anche la seconda.' },
 { id: 'b2-S3.20', nome: 'tiro a canestro', par: { v0: 7.53, th: 51.4, h0: 2, bers: 'fermo', X: 4.6, Y: 3.05 }, nota: 'Misure scelte qui: mano a 2 m, canestro a 4,6 m e alto 3,05 m, cioè β = 12,9°. Con α = 45° + β/2 = 51,4° basta la velocità minima.' },
 { id: 'b2-S3.23', nome: 'la freccia che si allontana sempre', par: { v0: 20, th: 70.5, h0: 0, bers: 'no' }, nota: 'Limite sin θ = √(8/9), cioè 70,5°: nel grafico in basso la distanza dall’arciere ha un tratto quasi piatto. Oltre, torna indietro.' },
 { id: 'ex-A3-2122-1', nome: 'la mela di Guglielmo Tell', par: { v0: 20, th: 58.5, h0: 0, bers: 'fermo', X: 25, Y: 12.7 }, nota: 'Numeri scelti qui: V₀ = 20 m/s e X₀ = 25 m. La mela più alta che può colpire sta sulla parabola di sicurezza: Y₀ = V₀²/(2g) − gX₀²/(2V₀²) = 12,7 m.' },
 { id: 'b2-L1', nome: 'il cannone sulla scogliera', par: { v0: 100, th: 42.9, h0: 80, bers: 'no' }, nota: 'Con l’alzo migliore, 42,9°, dal forte arriva a 1096 m. Dal mare, per colpire a 80 m di quota, la nave deve stare entro 936 m: restano 160 m.' },
 { id: 'b2-L2', nome: 'punizione tesa sopra la barriera', par: { v0: 25.1453, th: 15.9958, h0: 0, bers: 'fermo', X: 18, Y: 2.44 }, vedi: { inv: false }, nota: 'I due limiti insieme: 1,90 m a metà strada e 2,44 m in porta. Ne viene vₓ = √(81g/1,36) = 24,2 m/s: con vₓ più grande una delle due misure salta.' },
 { id: 'b2-L3', nome: 'il dardo e la noce di cocco', par: { v0: 20.93, th: 16.26, h0: 0, bers: 'cade', X: 24, Y: 7 }, vedi: { inv: false }, nota: 'Mirando dritto, tan θ = 7/24, dardo e noce cadono sempre della stessa quota. A 20,9 m/s si incontrano proprio a terra: con di più, in aria.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'proiettile', nome: 'Lancio di un proiettile', file: 'proiettile',
  intro: 'Tira la punta della freccia per scegliere velocità e angolo, poi spara. Si spostano anche la torre e il bersaglio; i tiri di prima restano segnati.',
  par: { v0: 20, th: 45, h0: 0, bers: 'no', X: 30, Y: 6 }, larga: [860, 540], stretta: [390, 382], quota: 0.52, rifai: ['bers'], modello: modello, durata: function (p, M) { return M.T; },
  disegna: function (S, st, A) { disegna(S, st, A); if (!st.cop && st.T > 0 && st.t >= st.T - 1e-9) { var p = st.p, q = st.tiri = st.tiri || [], u = q[q.length - 1]; if (!u || u.v0 !== p.v0 || u.th !== p.th || u.h0 !== p.h0) { q.push({ v0: p.v0, th: p.th, h0: p.h0 }); if (q.length > 5) q.shift(); } } },
  compiti: COMPITI,
  vedi: [['inv', 'Parabola di sicurezza'], ['omb', 'Ombre su terra e muro'], ['comp', 'Componenti di v'], ['trai', 'Traiettoria prevista']],
  comandi: function (C, st) {
   var K = [C.gruppo('Lancio', [C.cur('v0', { nome: 'velocità v₀', min: 5, max: 35, passo: 0.1, unita: 'm/s', dec: 1, maxVero: 300 }), C.cur('th', { nome: 'angolo θ', min: 0, max: 90, passo: 0.5, unita: '°', dec: 1 }), C.cur('h0', { nome: 'altezza della torre h₀', min: 0, max: 40, passo: 0.5, unita: 'm', dec: 1, maxVero: 100 }),
    C.pulsante('Angolo della gittata massima', function () { st.A.imposta('th', Math.round(K2().angoloOttimo(st.p.v0, st.p.h0) * 2) / 2); }, {})])], b = [C.scelta('bers', { nome: 'bersaglio', opzioni: [['no', 'nessuno'], ['fermo', 'fermo'], ['cade', 'cade allo sparo']], riga: true })];
   if (st.p.bers !== 'no') b.push(C.cur('X', { nome: 'distanza', curva: false, min: 1, max: 100, passo: 0.1, unita: 'm', dec: 1, maxVero: 9000 }), C.cur('Y', { nome: 'quota', curva: false, min: 0, max: 40, passo: 0.05, unita: 'm', dec: 2 })); K.push(C.gruppo('Bersaglio', b)); return K;
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p, K = [], s2 = S.stretta; if (!z) return K; st.A = A; function ferma() { st.tieni = z.W; st.scala = z.kv; } function sciogli() { st.tieni = st.scala = null; S.ridisegna(); }
   function lancia(v, a) { v = F.lim(Math.round(v * 10) / 10, 5, 35); a = F.lim(Math.round(a * 2) / 2, 0, 90); if (!A.fisso('v0')) A.imposta('v0', v); if (!A.fisso('th')) A.imposta('th', a); }
   if (st.t === 0) {
    K.push({ id: 'lancio', par: ['v0', 'th'], nome: 'freccia del lancio', x: z.x0 + p.v0 * z.kv * Math.cos(p.th * RAD), y: z.y0 - p.v0 * z.kv * Math.sin(p.th * RAD), verso: 'xy', r: s2 ? 9 : 10, inizio: ferma, fine: sciogli, muovi: function (x, y) { var a = x - z.x0, b = z.y0 - y; lancia(Math.hypot(a, b) / z.kv, Math.atan2(Math.max(b, 0), Math.max(a, 1e-9)) / RAD); }, passo: function (dx, dy, gr) { lancia(p.v0 + dx * (gr ? 2 : 0.5), p.th - dy * (gr ? 5 : 1)); }, valore: function () { return n3(st.p.v0) + ' m/s a ' + n3(st.p.th) + '°'; } });
    K.push(A.man({ id: 'h0', par: 'h0', nome: 'altezza della torre', x: s2 ? 12 : 22, y: z.y0 + z.rb + 5, verso: 'y', r: s2 ? 8 : 10, inizio: ferma, fine: sciogli, val: function (x, y) { return (z.yg - y + 5) / z.k - 0; }, passo: 0.5, min: 0, max: 40, unita: 'm', dec: 1 }));
    if (p.bers !== 'no') K.push({ id: 'bers', par: ['X', 'Y'], nome: 'bersaglio', x: z.X(p.X), y: z.Y(p.Y), verso: 'xy', r: s2 ? 14 : 18, segno: 0, inizio: ferma, fine: sciogli, muovi: function (x, y) { metti((x - z.ax) / z.k, (z.yg - z.rb - y) / z.k); }, passo: function (dx, dy, gr) { metti(p.X + dx * (gr ? 5 : 0.5), p.Y - dy * (gr ? 5 : 0.5)); }, valore: function () { return 'a ' + n3(st.p.X) + ' m, alto ' + n3(st.p.Y) + ' m'; } });
   }
   function metti(X, Y) { if (!A.fisso('X')) A.imposta('X', F.lim(Math.round(X * 10) / 10, 1, 100)); if (!A.fisso('Y')) A.imposta('Y', F.lim(Math.round(Y * 20) / 20, 0, 40)); }
   var q = stato(p, st.M, st.t); if (st.T > 0) K.push({ id: 'palla', nome: 'palla: posizione lungo la traiettoria', x: z.X(q.x), y: z.Y(q.y), verso: 'xy', r: z.rb + 5, segno: 0, muto: st.t === 0,
    muovi: function (x, y) { var L = st.M.L, b = 0, bd = 1e18, i, t, d; for (i = 0; i <= 240; i++) { t = st.T * i / 240; d = Math.pow(z.X(L.x(t)) - x, 2) + Math.pow(z.Y(L.y(t)) - y, 2); if (d < bd) { bd = d; b = t; } } A.tempo(b); }, passo: function (dx, dy, gr) { A.tempo(F.lim(st.t + (dx - dy > 0 ? 1 : -1) * st.T * (gr ? 0.1 : 0.02), 0, st.T)); }, valore: function () { return 'dopo ' + n3(st.t) + ' s'; } });
   return K;
  },
  letture: [{ id: 'R', nome: 'gittata', unita: 'm' }, { id: 'h', nome: 'quota massima', unita: 'm' }, { id: 'T', nome: 'tempo di volo', unita: 's' }, { id: 'v', nome: 'rapidità adesso', unita: 'm/s', t: false }],
  valori: function (st) { var L = st.M.L; return { R: n3(L.R), h: n3(L.hmax), T: n3(L.T), v: n3(stato(st.p, st.M, st.t).v) }; },
  grandezze: [{ id: 'vt', nome: 'rapidità quando tocca terra', unita: 'm/s', num: function (st) { return Math.hypot(st.M.L.vx, st.M.L.vyt(st.M.L.T)); } }, { id: 'Rm', nome: 'gittata con l’angolo migliore', unita: 'm', num: function (st) { return K2().gittataMax(st.p.v0, st.p.h0); } }, { id: 'am', nome: 'angolo migliore', unita: '°', num: function (st) { return K2().angoloOttimo(st.p.v0, st.p.h0); } }], dipende: [['v0', 'R']],
  leggi: function (p, M, k) {
   var t = p.h0 > 0 || k === 'h0', r = '√(v₀² sin²θ + 2 g h₀)', f = '√(v₀² + 2 g h₀)'; return t ? { R: 'R = v₀ cos θ (v₀ sin θ + ' + r + ')/g', h: 'h = h₀ + v₀² sin²θ/(2 g)', T: 'T = (v₀ sin θ + ' + r + ')/g', vt: 'v = ' + f, Rm: 'R_{max} = v₀ ' + f + '/g', am: 'tan θ_{m} = v₀/' + f + '; $θ_{m}$ è l’angolo che porta più lontano' } :
    { R: 'R = v₀² sin 2θ/g; parte da terra: $h₀ = 0$', h: 'h = v₀² sin²θ/(2 g)', T: 'T = 2 v₀ sin θ/g', vt: 'v = v₀; torna a terra con la rapidità di partenza', Rm: 'R_{max} = v₀²/g', am: 'θ_{m} = 45°; $θ_{m}$ è l’angolo che porta più lontano' };
  },
  conti: function (st) {
   var p = st.p, M = st.M, L = M.L, K = K2(), E = [['componenti', 'vₓ = v₀ cos θ = ' + n3(L.vx) + ' m/s, v_{y} = v₀ sin θ = ' + n3(L.vy) + ' m/s'], ['tempo di volo', (p.h0 ? 'h₀ + v_{y}T − ½gT² = 0 ⇒ T = (v_{y} + √(v_{y}² + 2gh₀))/g' : 'T = 2v_{y}/g') + ' = <b>' + n3(L.T) + ' s</b>'], ['quota massima', (p.h0 ? 'h₀ + ' : '') + 'v_{y}²/(2g) = <b>' + n3(L.hmax) + ' m</b>, dopo ' + n3(L.ts) + ' s'], ['gittata', 'vₓT = <b>' + n3(L.R) + ' m</b>']];
   if (st.modo !== 'sfida') E.push(['gittata massima', n3(K.gittataMax(p.v0, p.h0)) + ' m con θ = ' + n3(K.angoloOttimo(p.v0, p.h0)) + '°' + (p.h0 ? ', meno di 45° perché si parte dall’alto' : '')]);
   if (p.bers !== 'no') { var a = K.angoliPer(p.v0, p.X, p.Y - p.h0), dir = Math.atan2(p.Y - p.h0, p.X) / RAD; E.push(['bersaglio', p.bers === 'cade' ? 'cade come cade la palla: si annullano' + (st.modo === 'sfida' ? '' : ', quindi mira dritto a θ = ' + n3(dir) + '°') : !a.length ? 'fuori dalla parabola di sicurezza: con questa v₀ non ci arrivi' : st.modo === 'sfida' ? 'dentro la parabola di sicurezza: due angoli lo colpiscono' : 'lo colpisci con θ = ' + n3(a[0]) + '° o ' + n3(a[1]) + '°']); }
   return E;
  },
  grafici: [{ titolo: 'Gittata al variare dell’angolo', nome: 'gittata in funzione dell’angolo di lancio', alto: 165,
   dati: function (st) { var p = st.p; return { x: { nome: 'θ', unita: '°', min: 0, max: 90 }, y: { nome: 'R', unita: 'm', min: 0, max: Math.max(K2().gittataMax(p.v0, p.h0) * 1.16, 1) }, serie: [{ id: 'R', nome: 'gittata', colore: F.C.uno, f: function (a) { return K2().lancio(p.v0, a, p.h0).R; } }], segni: st.modo === 'sfida' ? [] : [{ x: K2().angoloOttimo(p.v0, p.h0), nome: 'massima', colore: '#ffb27a' }] }; },
   istante: function (st) { return { punti: [{ x: st.p.th, y: st.M.L.R, colore: F.C.uno }] }; }, onx: function (x, st, A) { A.imposta('th', F.lim(Math.round(x * 2) / 2, 0, 90)); } },
   { titolo: 'x, y e distanza dal cannone nel tempo', nome: 'posizione orizzontale, quota e distanza dal cannone in funzione del tempo', alto: 170,
    dati: function (st) { var L = st.M.L; return { x: { nome: 't', unita: 's', min: 0, max: st.T || 1 }, y: { nome: 'metri', unita: 'm', min: 0 }, serie: [{ id: 'x', nome: 'x: retta', colore: '#7fe3c4', f: L.x }, { id: 'y', nome: 'y: parabola', colore: '#ffd24a', tratto: [7, 4], f: function (t) { return Math.max(L.y(t), 0); } }, { id: 'd', nome: 'distanza', colore: '#ff8fa8', tratto: [2, 4], f: function (t) { return Math.hypot(L.x(t), L.y(t) - L.h0); } }] }; },
    istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: [{ x: st.t, y: q.x, colore: '#7fe3c4' }, { x: st.t, y: q.y, colore: '#ffd24a' }] }; }, onx: function (t, st, A) { A.tempo(F.lim(t, 0, st.T)); } }],
  descrivi: function (st) { var p = st.p, M = st.M, q = stato(p, M, st.t); return 'Lancio a ' + n3(p.v0) + ' m/s con ' + n3(p.th) + ' gradi da ' + n3(p.h0) + ' m di quota. Gittata ' + n3(M.L.R) + ' m, quota massima ' + n3(M.L.hmax) + ' m. Adesso x ' + n3(q.x) + ' m, y ' + n3(q.y) + ' m, velocità orizzontale ' + n3(q.vx) + ' e verticale ' + n3(q.vy) + ' m/s.' + (p.bers !== 'no' ? ' Bersaglio ' + (p.bers === 'cade' ? 'che cade' : 'fermo') + ' a ' + n3(p.X) + ' m, alto ' + n3(p.Y) + ' m: ' + (M.colpito ? 'colpito.' : 'mancato.') : ''); },
  domande: [['pgitt', 'gittata'], ['phmax', 'quota massima'], ['pmira', 'mirare un bersaglio']], genera: function (t) { return K2().genProiettile(t); },
  daDomanda: function (e, p) { p.v0 = e.par.v0; p.h0 = e.par.h0; p.bers = e.bersaglio ? 'fermo' : 'no'; p.th = e.par.th; if (e.bersaglio) { p.X = e.bersaglio[0]; p.Y = e.bersaglio[1]; p.th = Math.round(Math.atan2(p.Y, p.X) / RAD); } return p; },
  svela: function (e, p) { p.th = e.par.th; return p; }, momento: function (e, st) { return e.tipo === 'phmax' ? st.M.L.ts : st.T; },
  sfide: function (A, st) {
   return [
    { nome: 'Oltre il muro', testo: 'Con v₀ = 20 m/s fai atterrare la palla a 30 m (entro 0,5 m), ma passando più in alto di 10 m.', prepara: A.sfida({ v0: 20, th: 45, h0: 0, bers: 'no' }, { fissi: ['v0', 'h0', 'bers'], vedi: { inv: true } }),
     verifica: function () { var L = st.M.L; return { ok: Math.abs(L.R - 30) <= 0.5 && L.hmax > 10, testo: 'Atterra a ' + n3(L.R) + ' m e sale fino a ' + n3(L.hmax) + ' m.' }; }, aiuto: 'Due angoli danno la stessa gittata: θ e 90° − θ. Ti serve quello alto.', mostra: function () { A.metti({ th: 66.5 }, { via: true }); }, spiega: 'sin 2θ = 30g/v₀² = 0,736: θ = 23,7° oppure 66,3°. Solo il secondo supera 10 m.' },
    { nome: 'Il bersaglio che cade', testo: 'Il bersaglio si lascia cadere nell’istante in cui spari. Con che angolo lo colpisci?', prepara: A.sfida({ v0: 20, th: 50, h0: 0, bers: 'cade', X: 30, Y: 20 }, { fissi: ['v0', 'h0', 'bers', 'X', 'Y'], vedi: { inv: false } }),
     verifica: function () { var M = st.M; return { ok: M.colpito, testo: M.colpito ? 'Colpito.' : M.scarto === undefined ? 'La palla cade prima di arrivarci.' : 'La palla passa ' + n3(Math.abs(M.scarto)) + ' m ' + (M.scarto > 0 ? 'sopra' : 'sotto') + ' il bersaglio.' }; }, aiuto: 'Palla e bersaglio perdono la stessa quota ½gt² nello stesso tempo.', mostra: function () { A.metti({ th: 33.5 }, { via: true }); }, spiega: 'Si mira dritto: tan θ = 20/30, θ = 33,7°. Vale con qualunque v₀ che arrivi fin lì.' },
    { nome: 'Sempre più lontana', testo: 'Trova l’angolo più grande (entro 1°) con cui la palla si allontana dal cannone per tutto il volo.', prepara: A.sfida({ v0: 20, th: 80, h0: 0, bers: 'no' }, { fissi: ['v0', 'h0', 'bers'], vedi: { inv: false } }),
     verifica: function () { var ok = siAllontana(st.M.L); return { ok: ok && st.p.th >= 69.5, testo: ok ? st.p.th >= 69.5 ? 'Si allontana sempre, e sei al limite.' : 'Si allontana sempre, ma si può salire ancora.' : 'Per un tratto torna verso il cannone.' }; }, aiuto: 'Guarda la distanza nel grafico in basso: non deve mai scendere.', mostra: function () { A.metti({ th: 70.5 }, { via: true }); }, spiega: 'La condizione è sin θ < √(8/9): θ < 70,5°, con qualunque velocità.' },
    { nome: 'Dalla torre', testo: 'Torre di 20 m, v₀ = 15 m/s: trova l’angolo che manda la palla più lontano.', prepara: A.sfida({ v0: 15, th: 45, h0: 20, bers: 'no' }, { fissi: ['v0', 'h0', 'bers'], vedi: { inv: false } }),
     verifica: function () { var R = st.M.L.R; return { ok: R >= 0.998 * K2().gittataMax(15, 20), testo: 'Arriva a ' + n3(R) + ' m.' }; }, aiuto: 'Dall’alto la palla vola comunque a lungo: conviene più velocità orizzontale.', mostra: function () { A.metti({ th: 31 }, { via: true }); }, spiega: 'tan θ = v₀/√(v₀² + 2gh₀) = 15/24,8: θ = 31,1° e arriva a 38,0 m. A 45° solo 35,8 m.' },
    { nome: 'Canestro con meno forza', testo: 'La palla parte da 2 m, il canestro è a 4,6 m e alto 3,05 m. Fai canestro con v₀ non oltre 7,7 m/s.', prepara: A.sfida({ v0: 10, th: 45, h0: 2, bers: 'fermo', X: 4.6, Y: 3.05 }, { fissi: ['h0', 'bers', 'X', 'Y'], vedi: { inv: true } }),
     verifica: function () { var M = st.M; return { ok: M.colpito && st.p.v0 <= 7.7001, testo: (M.colpito ? 'Canestro' : 'Fuori') + ' con ' + n3(st.p.v0) + ' m/s.' }; }, aiuto: 'Alla velocità minima il canestro sta proprio sulla parabola di sicurezza.', mostra: function () { A.metti({ v0: 7.6, th: 51.5 }, { via: true }); }, spiega: 'La retta mano–canestro è inclinata di β = 12,9°: l’angolo migliore è 45° + β/2 = 51,4° e bastano 7,52 m/s.' }];
  }
 });
}
g.FisLab2 = g.FisLab2 || {}; g.FisLab2.proiettile = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, campo: campo, siAllontana: siAllontana } };
if (typeof module !== 'undefined') module.exports = g.FisLab2.proiettile;
})(typeof window !== 'undefined' ? window : globalThis);
