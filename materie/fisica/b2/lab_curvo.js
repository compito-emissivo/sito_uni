/* Fisica · Blocco 2 · Accelerazione tangenziale e normale: si tira la freccia dell'accelerazione e la strada si piega; cerchio osculatore, frecce e barre con la stessa scala per tutto il moto.
 * Moti e scomposizione da moto(), intrinseche() (atlante.js); qui in più la strada con aₜ e aₙ costanti e l'arco oscillante della Scheda 3, es. 17. Test: tests/lab_fisica_b2_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI, RAD = PI / 180;
function K2() { return (g.AtlasFisB2 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

/* strada: si parte verso destra con rapidità u; aₜ e aₙ restano costanti (aₙ > 0 = curva a sinistra).
 * v = u + aₜt, direzione θ = ∫aₙ/v dt, posizione in forma chiusa: u²/aₜ · (w^(2+ic) − 1)/(2 + ic) con w = v/u e c = aₙ/aₜ */
function strada(p) {
 var u = p.u, s = p.at, n = p.an, T = p.dur; if (s < 0) T = Math.min(T, 0.985 * u / -s);
 var th = Math.abs(s) < 1e-9 ? function (t) { return n * t / u; } : function (t) { return n / s * Math.log(1 + s * t / u); }, v = function (t) { return u + s * t; };
 return { T: T, th: th,
  r: function (t) {
   if (Math.abs(s) < 1e-9) { if (Math.abs(n) < 1e-9) return [u * t, 0]; var R = u * u / n, a = n * t / u; return [R * Math.sin(a), R * (1 - Math.cos(a))]; }
   var c = n / s, l = Math.log(1 + s * t / u), m = Math.exp(2 * l), A = m * Math.cos(c * l) - 1, B = m * Math.sin(c * l), k = u * u / s / (4 + c * c); return [k * (2 * A + c * B), k * (2 * B - c * A)];
  },
  v: function (t) { var a = th(t); return [v(t) * Math.cos(a), v(t) * Math.sin(a)]; }, a: function (t) { var a = th(t); return [s * Math.cos(a) - n * Math.sin(a), s * Math.sin(a) + n * Math.cos(a)]; } };
}
/* arco: s = A sin ωt lungo una circonferenza di raggio R, s = 0 nel punto più basso */
function arco(p) {
 var R = p.Ra, A = p.As, w = p.wa, f = function (t) { return A * Math.sin(w * t) / R; }, f1 = function (t) { return A * w * Math.cos(w * t) / R; }, f2 = function (t) { return -A * w * w * Math.sin(w * t) / R; };
 return { T: 2 * PI / w, r: function (t) { return [R * Math.sin(f(t)), R - R * Math.cos(f(t))]; }, v: function (t) { return [R * f1(t) * Math.cos(f(t)), R * f1(t) * Math.sin(f(t))]; },
  a: function (t) { var c = Math.cos(f(t)), s = Math.sin(f(t)), q = f1(t) * f1(t); return [R * (f2(t) * c - q * s), R * (f2(t) * s + q * c)]; } };
}
function moto(p) {
 return p.id === 'strada' ? strada(p) : p.id === 'arco' ? arco(p) : K2().moto(p.id, p.id === 'circ' ? { R: p.R, w0: p.w0, al: p.al, T: p.dur } : p.id === 'proiettile' ? { v0: p.v0, th: p.th } : p.id === 'ellisse' ? { A: p.A, B: p.B, w: p.w } : { R: p.r, V: p.V });
}
/* scale delle frecce fissate dai massimi di tutto il moto: due istanti si possono confrontare a occhio */
function modello(p) {
 var M = moto(p), n = 240, i, q; M.P = []; M.vmax = 0; M.amax = 0; M.x0 = M.y0 = 1e18; M.x1 = M.y1 = -1e18;
 for (i = 0; i <= n; i++) { q = M.r(M.T * i / n); M.P.push(q); M.x0 = Math.min(M.x0, q[0]); M.x1 = Math.max(M.x1, q[0]); M.y0 = Math.min(M.y0, q[1]); M.y1 = Math.max(M.y1, q[1]); var v = M.v(M.T * i / n), a = M.a(M.T * i / n); M.vmax = Math.max(M.vmax, Math.hypot(v[0], v[1])); M.amax = Math.max(M.amax, Math.hypot(a[0], a[1])); }
 if (p.id === 'circ' || p.id === 'ellisse') { var A = p.id === 'circ' ? p.R : p.A, B = p.id === 'circ' ? p.R : p.B; M.x0 = -A; M.x1 = A; M.y0 = -B; M.y1 = B; } if (p.id === 'cicloide') M.y1 = Math.max(M.y1, 2 * p.r); if (p.id === 'proiettile') M.y0 = 0;
 return M;
}
function stato(p, M, t) { var r = M.r(t), v = M.v(t), a = M.a(t), I = K2().intrinseche(M, t); return { r: r, v: v, a: a, I: I, u: I.v > 1e-9 ? [v[0] / I.v, v[1] / I.v] : null, sin: I.segno !== -1, dir: Math.atan2(v[1], v[0]) / RAD }; }
/* istante che conta nel pannello «Come dipende?»: la partenza, tranne per la cicloide, che in quel punto tocca terra ed è ferma */
function parte(p) { return p.id === 'cicloide' ? false : 'avvio'; }
var NOMI = [['strada', 'strada: scegli tu l’accelerazione'], ['circ', 'circolare che accelera'], ['proiettile', 'proiettile'], ['ellisse', 'ellisse'], ['cicloide', 'punto di una ruota che rotola'], ['arco', 'avanti e indietro su un arco']];

function auto(S, x, y, ang, l, frena) { // vista dall'alto, muso verso ang
 var c = S.x, w = l * 0.5; c.save(); c.translate(x, y); c.rotate(-ang); c.fillStyle = '#4dd4ff'; c.strokeStyle = 'rgba(9,13,30,.9)'; c.lineWidth = 1.5; S.tondo(-l / 2, -w / 2, l, w, w * 0.28); c.fill(); c.stroke(); c.fillStyle = '#12306b'; S.tondo(-l * 0.02, -w * 0.36, l * 0.2, w * 0.72, 2); c.fill(); S.tondo(-l * 0.36, -w * 0.32, l * 0.12, w * 0.64, 2); c.fill();
 c.fillStyle = '#fff3b0'; c.fillRect(l * 0.44, -w * 0.4, l * 0.05, w * 0.2); c.fillRect(l * 0.44, w * 0.2, l * 0.05, w * 0.2); c.fillStyle = frena ? '#ff3d4f' : '#7d2733'; c.fillRect(-l / 2, -w * 0.4, l * 0.06, w * 0.24); c.fillRect(-l / 2, w * 0.16, l * 0.06, w * 0.24); c.restore();
}
function disegna(S, st) {
 var p = st.p, M = st.M, s2 = S.stretta, x = S.x, cop = st.cop, q = stato(p, M, cop && st.ex ? Math.min(st.ex.t, M.T) : st.t), I = q.I, i, R = s2 ? { a: 12, b: 14, w: 366, h: 246 } : { a: 26, b: 16, w: 808, h: 382 }, lun = s2 ? 74 : 116;
 // spazio per le frecce attorno alla traiettoria; la scala cambia a scatti
 var mx = s2 ? 52 : 92, bx = Math.max(M.x1 - M.x0, 1e-6), by = Math.max(M.y1 - M.y0, 1e-6), W = st.tieni || campo(Math.max(bx, by * (R.w - 2 * mx) / (R.h - 2 * mx * 0.72), 0.4)), k = (R.w - 2 * mx) / W, ox = R.a + R.w / 2 - (M.x0 + M.x1) / 2 * k, oy = R.b + R.h / 2 + (M.y0 + M.y1) / 2 * k, X = function (v) { return ox + v * k; }, Y = function (v) { return oy - v * k; };
 if (st.fermo) { ox = st.fermo[0]; oy = st.fermo[1]; }
 var kv = lun / Math.max(M.vmax, 1e-9), ka = lun / Math.max(M.amax, 1e-9); if (st.scale) { kv = st.scale.kv; ka = st.scale.ka; }
 S.car0 = { X: X, Y: Y, k: k, W: W, ox: ox, oy: oy, kv: kv, ka: ka, R: R };
 x.save(); x.beginPath(); x.rect(S.x0, 0, S.x1 - S.x0, R.b + R.h + 4); x.clip();
 if (p.id === 'proiettile' || p.id === 'cicloide') F.suolo(S, Y(0), { h: 22 });
 // traiettoria
 function linea(col, sp, tr) { x.save(); x.strokeStyle = col; x.lineWidth = sp; x.lineJoin = x.lineCap = 'round'; if (tr) { x.setLineDash(tr); x.lineCap = 'butt'; } x.beginPath(); M.P.forEach(function (z, j) { x[j ? 'lineTo' : 'moveTo'](X(z[0]), Y(z[1])); }); x.stroke(); x.restore(); }
 if (p.id === 'strada') { linea('#2c3970', s2 ? 24 : 38); linea('#4a5da3', s2 ? 20 : 33); linea('#33447f', s2 ? 18 : 30); linea('rgba(235,240,255,.55)', 1.6, [9, 9]); } else linea('rgba(77,212,255,.75)', 2.4);
 if (p.id === 'cicloide') { var hub = [p.V * st.t, p.r]; F.ruota(S, X(hub[0]), Y(hub[1]), p.r * k, -p.V * st.t / p.r, 'cerchione', '#8f9fd8', { alfa: 0.55 }); }
 var px = X(q.r[0]), py = Y(q.r[1]);
 if (!cop) {
  // cerchio osculatore: quello che in quel punto ha la stessa curva della traiettoria
  if (st.vedi.cerchio && isFinite(I.rho) && I.rho > 0 && q.u && I.rho * k < 6000) {
   var nx = q.sin ? -q.u[1] : q.u[1], ny = q.sin ? q.u[0] : -q.u[0], cx = px + nx * I.rho * k, cy = py - ny * I.rho * k; x.save(); x.beginPath(); x.arc(cx, cy, I.rho * k, 0, 2 * PI); x.fillStyle = 'rgba(192,139,255,.09)'; x.fill(); x.setLineDash([7, 6]); x.strokeStyle = '#c08bff'; x.lineWidth = 1.8; x.stroke(); x.restore();
   S.riga(px, py, cx, cy, 'rgba(206,170,255,.8)', 1.5, [4, 4]); if (I.rho * k > 14) { F.cerchio(S, cx, cy, 3.5, '#dcbcff'); var fin = 1; if (cx < R.a + 50) fin = Math.min(fin, (R.a + 50 - px) / (cx - px)); if (cx > R.a + R.w - 50) fin = Math.min(fin, (R.a + R.w - 50 - px) / (cx - px)); if (cy < R.b + 16) fin = Math.min(fin, (R.b + 16 - py) / (cy - py)); if (cy > R.b + R.h - 14) fin = Math.min(fin, (R.b + R.h - 14 - py) / (cy - py)); var tr = 'ρ = ' + n3(I.rho) + ' m', me = S.largo(tr, { d: 13, p: 700 }) / 2 + 10; // accanto al centro, dalla parte opposta a v: lì non passano frecce
    S.scrivi(tr, F.lim(px + (cx - px) * fin - q.u[0] * me, R.a + me, R.a + R.w - me), F.lim(py + (cy - py) * fin + q.u[1] * 18 + 5, R.b + 14, R.b + R.h - 4), { a: 'center', d: 13, p: 700, c: '#dcbcff', f: 'rgba(9,13,30,.84)' }); }
  }
  if (st.vedi.tracce) F.traccia(S, function (t) { var z = M.r(t); return [X(z[0]), Y(z[1])]; }, st.t, F.passoTraccia(M.T), { col: F.C.uno, r: s2 ? 2.4 : 3.2, linea: false });
 }
 if (p.id === 'strada') auto(S, px, py, q.dir * RAD, s2 ? 26 : 40, p.at < 0 && !cop); else F.palla(S, px, py, s2 ? 6 : 8, '#ffffff');
 if (!cop) {
  var tx = q.u ? q.u[0] : 1, ty = q.u ? q.u[1] : 0, nx2 = q.sin ? -ty : ty, ny2 = q.sin ? tx : -tx, at = I.at, an = I.an;
  if (!q.u) { var am = Math.max(I.a, 1e-9); tx = q.a[0] / am; ty = q.a[1] / am; an = 0; }
  if (st.vedi.comp && Math.abs(at) * ka > 3 && an * ka > 3) { var ex = px + q.a[0] * ka, ey = py - q.a[1] * ka; S.riga(px + tx * at * ka, py - ty * at * ka, ex, ey, 'rgba(255,255,255,.45)', 1.2, [3, 4]); S.riga(px + nx2 * an * ka, py - ny2 * an * ka, ex, ey, 'rgba(255,255,255,.45)', 1.2, [3, 4]); }
  if (st.vedi.vel && I.v * kv > 3) F.vettore(S, px, py, q.v[0] * kv, q.v[1] * kv, 'v', F.C.v, { sp: 3 });
  if (st.vedi.comp) { if (Math.abs(at) * ka > 3) F.vettore(S, px, py, tx * at * ka, ty * at * ka, 'aₜ', at > 0 ? '#3ccf8e' : '#ff9a3c', { sp: 3, d: 14 }); if (an * ka > 3) F.vettore(S, px, py, nx2 * an * ka, ny2 * an * ka, 'aₙ', '#c08bff', { sp: 3, d: 14 }); }
  if (I.a * ka > 3 && !(st.vedi.comp && (Math.abs(at) * ka <= 3 || an * ka <= 3))) F.vettore(S, px, py, q.a[0] * ka, q.a[1] * ka, 'a', '#ffffff', { sp: 2.2, d: 14 });
 }
 x.restore(); if (cop) { if (st.ex) S.scrivi('t = ' + n3(st.ex.t) + ' s', F.lim(px + (s2 ? 12 : 16), S.x0 + 6, S.x1 - 90), py - (s2 ? 10 : 14), { d: 14, p: 700, f: 'rgba(9,13,30,.84)' }); return; }
 // sotto: chi cambia la rapidità e chi cambia la direzione
 var bw = s2 ? 362 : 250, h = s2 ? 13 : 16, am2 = Math.max(M.amax, 1e-9), righe = [
  ['rapidità v', I.v, F.C.v, 'm/s', M.vmax, false], [I.at > 5e-4 ? 'aₜ, lungo v: la rapidità cresce' : I.at < -5e-4 ? 'aₜ, contro v: la rapidità cala' : 'aₜ = 0: rapidità costante', Math.abs(I.at) < 5e-4 ? 0 : I.at, I.at >= 0 ? '#3ccf8e' : '#ff9a3c', 'm/s²', am2, true],
  [I.an > 5e-4 ? 'aₙ, di lato: curva a ' + (q.sin ? 'sinistra' : 'destra') : 'aₙ = 0: va dritto', I.an, '#c08bff', 'm/s²', am2, false]];
 righe.forEach(function (z, j) { var a = s2 ? 14 : 30 + j * 275, y = s2 ? 288 + j * 38 : 436, z0 = z[5] ? a + bw / 2 : a, l = z[1] / z[4] * (z[5] ? bw / 2 : bw); S.scrivi(z[0], a, y - 6, { d: 13, c: '#c3ccec' }); S.scrivi(n3(z[1]) + ' ' + z[3], a + bw, y - 6, { a: 'right', d: 13, p: 700, c: z[2] }); x.fillStyle = 'rgba(159,180,255,.13)'; x.fillRect(a, y, bw, h); x.fillStyle = z[2]; x.fillRect(Math.min(z0, z0 + l), y, Math.abs(l), h); S.riga(z0, y - 3, z0, y + h + 3, '#dfe7ff', 1.6); });
}
function campo(w) { var e = Math.pow(10, Math.floor(Math.log10(w))), f = w / e; return [1, 1.25, 1.6, 2, 2.5, 3.2, 4, 5, 6.3, 8, 10].filter(function (z) { return z >= f - 1e-9; })[0] * e; }
/* istante in cui f è minima (o massima con segno −1) nel moto */
function minimo(M, f) { var n = 600, b = 0, i; for (i = 1; i <= n; i++) if (f(M.T * i / n) < f(M.T * b / n)) b = i; var a = M.T * Math.max(0, b - 1) / n, c = M.T * Math.min(n, b + 1) / n; for (i = 0; i < 60; i++) { var u = a + (c - a) / 3, w = c - (c - a) / 3; if (f(u) < f(w)) c = w; else a = u; } return (a + c) / 2; }

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(2, 'curvo', [
 { id: 'b2-Q1', nome: 'rapidità costante su una circonferenza', par: { id: 'circ', R: 2, w0: 1, al: 0, dur: 6.28 }, nota: 'Raggio e ω scelti qui. La rapidità non cambia ma la direzione sì: aₜ = 0 e aₙ = ω²R = 2 m/s², sempre verso il centro.' },
 { id: 'b2-Q2', nome: '|dr/dt| e d|r|/dt', par: { id: 'circ', R: 2, w0: 1, al: 0, dur: 6.28 }, nota: 'Raggio e ω scelti qui. La distanza dal centro resta 2 m, quindi d|r|/dt = 0, ma il punto si muove a |dr/dt| = ωR = 2 m/s.' },
 { id: 'b2-Q3', nome: 'dv/dt con v = (3, 4) e a = (0, −10)', par: { id: 'strada', u: 5, at: -8, an: -6, dur: 6 }, nota: 'La strada parte a 5 m/s verso destra invece che a 53°, ma la scomposizione è la stessa: aₜ = −8 m/s² lungo v, aₙ = 6 m/s² di lato.' },
 { id: 'b2-Q10', nome: 'accelerazione dal periodo', par: { id: 'circ', R: 2, w0: 1.570796, al: 0, dur: 4 }, nota: 'Un giro in 4 s: ω = 2π/4 = 1,57 rad/s, a = ω²R = 4,93 m/s², tutta verso il centro.' },
 { id: 'b2-Q11', nome: 'ruota con ω = 4 rad/s e α = 2 rad/s²', par: { id: 'circ', R: 0.5, w0: 4, al: 2, dur: 3 }, nota: 'All’inizio aₙ = Rω² = 8 m/s² e aₜ = Rα = 1 m/s²: a = 8,06 m/s².' },
 { id: 'b2-Q12', nome: 'moto rettilineo che accelera', par: { id: 'strada', u: 5, at: 2, an: 0, dur: 6 }, nota: 'Numeri scelti qui. In linea retta aₙ = 0: tutta l’accelerazione cambia la rapidità. Tira la punta di a di lato e la strada si piega.' },
 { id: 'b2-Q13', nome: 'proiettile a 20 m/s e 60°: curvatura in cima', par: { id: 'proiettile', v0: 20, th: 60 }, nota: 'In cima g è tutta normale: ρ = v²/g = 10,2 m. Porta il corpo fin lassù.' },
 { id: 'b2-S3.11c', nome: 'quando v e a fanno 45°', par: { id: 'proiettile', v0: 20, th: 45 }, nota: 'x = at, y = at(1 − bt) è un lancio a 45° con g = 2ab, qui a = 14,1 m/s. In t₀ = 1/b = 2,88 s ripassa da y = 0: v punta 45° in giù, a è verticale.' },
 { id: 'b2-S3.13', nome: 'x = A sin ωt, y = A(1 − cos ωt)', par: { id: 'circ', R: 2, w0: 1, al: 0, dur: 6.28 }, nota: 'Numeri scelti qui: A = 2 m, ω = 1 rad/s. È un cerchio percorso a rapidità costante Aω: in un tempo τ fa Aωτ metri, con a sempre a 90° da v.' },
 { id: 'b2-S3.17a', nome: 's = A sin ωt su un arco', par: { id: 'arco', Ra: 1, As: 0.8, wa: 2 }, nota: 'In s = 0 è tutta normale, 2,56 m/s²; in s = A è tutta tangenziale, 3,20 m/s². Il minimo, 2,50 m/s², sta in s = ±0,374 m.' },
 { id: 'b2-S3.17b', nome: 'dove a è più piccola', par: { id: 'arco', Ra: 1, As: 0.8, wa: 2 }, nota: 'Il minimo, 2,50 m/s², non è né in basso né agli estremi ma a s = ±0,374 m: lì aₙ è calata e aₜ non è ancora cresciuta.' },
 { id: 'b2-S3.18', nome: 'v = K√s su una circonferenza', par: { id: 'circ', R: 2, w0: 0, al: 0.5, dur: 6 }, nota: 'Numeri scelti qui: R = 2 m, K² = 2 m/s². v = K√s vuol dire aₜ = K²/2 = 1 m/s² costante da fermo, e tan φ = aₙ/aₜ = 2s/R.' },
 { id: 'b2-S3.24', nome: 'punto del battistrada', par: { id: 'cicloide', r: 0.35, V: 5 }, nota: 'Raggio e velocità scelti qui. L’accelerazione ha sempre modulo V²/R e punta al mozzo; la rapidità media è 4V/π = 6,37 m/s.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'curvo', nome: 'Accelerazione tangenziale e normale', file: 'accelerazione-tangenziale-normale',
  intro: 'Tira la punta dell’accelerazione: la parte lungo v cambia la rapidità, la parte di lato piega la strada. Poi prendi il corpo e portalo lungo la traiettoria.',
  par: { id: 'strada', u: 10, at: 0, an: 4, dur: 6, R: 2, w0: 1, al: 0.5, v0: 20, th: 60, A: 3, B: 1.5, w: 1, r: 0.35, V: 2, Ra: 1, As: 0.8, wa: 2 }, larga: [860, 466], stretta: [390, 386], quota: 0.52, rifai: ['id'],
  modello: modello, durata: function (p, M) { return M.T; }, ciclo: function (st) { return st.p.id === 'ellisse' || st.p.id === 'arco'; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['comp', 'aₜ e aₙ', true], ['vel', 'Velocità', true], ['cerchio', 'Cerchio osculatore', true], ['tracce', 'Posizioni a tempi uguali', true]],
  comandi: function (C, st) {
   var K = [C.menu('id', { nome: 'Moto', opzioni: NOMI })], id = st.p.id;
   if (id === 'strada') K.push(C.cur('u', { nome: 'rapidità iniziale v₀', min: 1, max: 20, passo: 0.1, unita: 'm/s', dec: 1 }), C.cur('at', { nome: 'aₜ (tangenziale)', min: -6, max: 6, passo: 0.05, unita: 'm/s²', dec: 2, minVero: -8 }), C.cur('an', { nome: 'aₙ (positiva: a sinistra)', min: -8, max: 8, passo: 0.05, unita: 'm/s²', dec: 2 }));
   else if (id === 'circ') K.push(C.cur('R', { nome: 'raggio R', min: 0.5, max: 5, passo: 0.1, unita: 'm', dec: 1 }), C.cur('w0', { nome: 'ω₀', min: -4, max: 4, passo: 0.1, unita: 'rad/s', dec: 1 }), C.cur('al', { nome: 'α', min: -2, max: 2, passo: 0.05, unita: 'rad/s²', dec: 2 }));
   else if (id === 'proiettile') K.push(C.cur('v0', { nome: 'velocità v₀', min: 5, max: 30, passo: 0.5, unita: 'm/s', dec: 1 }), C.cur('th', { nome: 'angolo θ', min: 10, max: 85, passo: 1, unita: '°' }));
   else if (id === 'ellisse') K.push(C.cur('A', { nome: 'semiasse A', min: 0.5, max: 4, passo: 0.1, unita: 'm', dec: 1 }), C.cur('B', { nome: 'semiasse B', min: 0.5, max: 4, passo: 0.1, unita: 'm', dec: 1 }), C.cur('w', { nome: 'ω', min: 0.2, max: 3, passo: 0.1, unita: 'rad/s', dec: 1 }));
   else if (id === 'cicloide') K.push(C.cur('r', { nome: 'raggio R della ruota', min: 0.2, max: 0.6, passo: 0.01, unita: 'm', dec: 2 }), C.cur('V', { nome: 'velocità V della bici', min: 0.5, max: 8, passo: 0.1, unita: 'm/s', dec: 1 }));
   else K.push(C.cur('Ra', { nome: 'raggio R', min: 0.5, max: 3, passo: 0.05, unita: 'm', dec: 2 }), C.cur('As', { nome: 'ampiezza A (lungo l’arco)', min: 0.1, max: 3, passo: 0.05, unita: 'm', dec: 2 }), C.cur('wa', { nome: 'ω', min: 0.5, max: 4, passo: 0.1, unita: 'rad/s', dec: 1 }));
   return [C.gruppo('Moto', K)];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p, M = st.M, K = [], s2 = S.stretta, r = s2 ? 9 : 10; if (!z) return K; function ferma() { st.tieni = z.W; st.fermo = [z.ox, z.oy]; st.scale = { kv: z.kv, ka: z.ka }; } function sciogli() { st.tieni = st.fermo = st.scale = null; S.ridisegna(); }
   function man(o) { o.inizio = ferma; o.fine = sciogli; o.r = o.r || r; K.push(o.par && !o.muovi ? A.man(o) : o); }
   if (st.t === 0) {
    if (p.id === 'strada') {
     man({ id: 'acc', par: ['at', 'an'], nome: 'punta dell’accelerazione', x: z.X(0) + p.at * z.ka, y: z.Y(0) - p.an * z.ka, verso: 'xy', muovi: function (x, y) { acc((x - z.X(0)) / z.ka, (z.Y(0) - y) / z.ka); }, passo: function (dx, dy, gr) { acc(p.at + dx * (gr ? 0.5 : 0.1), p.an - dy * (gr ? 0.5 : 0.1)); }, valore: function () { return 'tangenziale ' + n3(st.p.at) + ', normale ' + n3(st.p.an) + ' m/s²'; } });
     man({ par: 'u', nome: 'rapidità iniziale', x: z.X(0) + p.u * z.kv, y: z.Y(0), verso: 'x', val: function (x) { return (x - z.X(0)) / z.kv; }, passo: 0.1, min: 1, max: 20, unita: 'm/s', dec: 1 });
    } else if (p.id === 'proiettile') man({ id: 'lancio', par: ['v0', 'th'], nome: 'velocità di lancio', x: z.X(0) + p.v0 * z.kv * Math.cos(p.th * RAD), y: z.Y(0) - p.v0 * z.kv * Math.sin(p.th * RAD), verso: 'xy', muovi: function (x, y) { var a = x - z.X(0), b = z.Y(0) - y; lancia(Math.hypot(a, b) / z.kv, Math.atan2(b, a) / RAD); }, passo: function (dx, dy, gr) { lancia(p.v0 + dx * (gr ? 2 : 0.5), p.th - dy * (gr ? 5 : 1)); }, valore: function () { return n3(st.p.v0) + ' m/s a ' + n3(st.p.th) + '°'; } });
   }
   function acc(a, b) { if (!A.fisso('at')) A.imposta('at', F.lim(Math.abs(a) < 0.12 && !A.fisso('an') ? 0 : Math.round(a * 20) / 20, -6, 6)); if (!A.fisso('an')) A.imposta('an', F.lim(Math.abs(b) < 0.12 ? 0 : Math.round(b * 20) / 20, -8, 8)); }
   function lancia(v, a) { A.imposta('v0', F.lim(Math.round(v * 2) / 2, 5, 30)); A.imposta('th', F.lim(Math.round(a), 10, 85)); }
   if (p.id === 'circ' && st.t === 0) man({ par: 'R', nome: 'raggio della circonferenza', x: z.X(0), y: z.Y(p.R), verso: 'y', val: function (x, y) { return (z.Y(0) - y) / z.k; }, passo: 0.1, min: 0.5, max: 5, unita: 'm', dec: 1 });
   if (p.id === 'ellisse' && st.t === 0) { man({ par: 'A', nome: 'semiasse A', x: z.X(-p.A), y: z.Y(0), verso: 'x', val: function (x) { return (z.X(0) - x) / z.k; }, segnoX: -1, passo: 0.1, min: 0.5, max: 4, unita: 'm', dec: 1 }); man({ par: 'B', nome: 'semiasse B', x: z.X(0), y: z.Y(p.B), verso: 'y', val: function (x, y) { return (z.Y(0) - y) / z.k; }, passo: 0.1, min: 0.5, max: 4, unita: 'm', dec: 1 }); }
   var q = stato(p, M, st.t); K.push({ id: 'corpo', nome: 'corpo: posizione lungo la traiettoria', x: z.X(q.r[0]), y: z.Y(q.r[1]), verso: 'xy', r: s2 ? 14 : 18, segno: 0, muto: st.t === 0 && p.id !== 'ellisse' && p.id !== 'circ' && p.id !== 'arco' && p.id !== 'cicloide',
    muovi: function (x, y) { var b = st.t, bd = 1e18, i, n = 300, fin = M.T * (p.id === 'arco' ? 0.12 : 0.2); for (i = 0; i <= n; i++) { var t = M.T * i / n; if (Math.abs(t - st.t) > fin && !(p.id === 'ellisse' && M.T - Math.abs(t - st.t) <= fin)) continue; var r2 = M.r(t), d = Math.pow(z.X(r2[0]) - x, 2) + Math.pow(z.Y(r2[1]) - y, 2); if (d < bd) { bd = d; b = t; } } A.tempo(b); },
    passo: function (dx, dy, gr) { A.tempo(F.lim(st.t + (dx - dy > 0 ? 1 : -1) * M.T * (gr ? 0.1 : 0.01), 0, M.T)); }, valore: function () { return 'dopo ' + n3(st.t) + ' s'; } });
   return K;
  },
  letture: [{ id: 'v', nome: 'rapidità v', unita: 'm/s', t: parte }, { id: 'a', nome: 'accelerazione', unita: 'm/s²', t: parte }, { id: 'rho', nome: 'raggio ρ', unita: 'm', t: parte }, { id: 'dir', nome: 'direzione di v', unita: '°', t: false }],
  valori: function (st) { var q = stato(st.p, st.M, st.t); return { v: n3(q.I.v), a: n3(q.I.a), rho: !q.u ? '—' : isFinite(q.I.rho) && q.I.rho < 1e5 ? n3(q.I.rho) : ['va dritto', '', ''], dir: q.u ? n3(Math.abs(q.dir) < 5e-3 ? 0 : q.dir) : '—' }; },
  grandezze: function (st) { function cima(k) { return function (z) { return stato(z.p, z.M, z.M.T / 4).I[k]; }; } return st.p.id !== 'cicloide' ? [] : [{ id: 'vc', nome: 'rapidità nel punto più alto', unita: 'm/s', num: cima('v') }, { id: 'ac', nome: 'accelerazione nel punto più alto', unita: 'm/s²', num: cima('a') }, { id: 'rc', nome: 'raggio ρ nel punto più alto', unita: 'm', num: cima('rho') }]; },
  dipende: [['u', 'rho'], ['w0', 'a'], ['v0', 'rho'], ['A', 'rho'], ['r', 'rc'], ['As', 'a']],
  leggi: function (p) {
   var id = p.id, qui = '; alla partenza, in cima al semiasse $A$'; return id === 'strada' ? { v: 'v = v₀; alla partenza', a: 'a = √(aₜ² + aₙ²)', rho: 'ρ = v₀²/|aₙ|; alla partenza' } : id === 'circ' ? { v: 'v = |ω₀| R; alla partenza', a: 'a = R √(α² + ω₀⁴); alla partenza, con $aₜ = α R$ e $aₙ = ω₀² R$', rho: 'ρ = R' } :
    id === 'proiettile' ? { v: 'v = v₀; alla partenza', a: 'a = g', rho: 'ρ = v₀²/(g cos θ); alla partenza, dove $aₙ = g cos θ$' } : id === 'ellisse' ? { v: 'v = B ω' + qui, a: 'a = A ω²' + qui, rho: 'ρ = B²/A' + qui } :
    id === 'cicloide' ? { vc: 'v = 2 V', ac: 'a = V²/R', rc: 'ρ = 4 R; da $ρ = v²/a$ con $v = 2 V$ e $a = V²/R$' } : { v: 'v = A ω; dove parte, a metà dell’arco', a: 'a = A² ω²/R; dove parte, a metà dell’arco: tutta normale', rho: 'ρ = R' };
  },
  contiVivi: true, conti: function (st) {
   var p = st.p, M = st.M, q = stato(p, M, st.t), I = q.I, id = p.id, K = [];
   if (id === 'strada') { var g2 = M.th(st.t) / RAD; K.push(['rapidità', 'v = v₀ + aₜt = ' + n3(p.u) + ' + (' + n3(p.at) + ')·' + n3(st.t) + ' = <b>' + n3(I.v) + ' m/s</b>'], ['quanto ha girato', 'dθ/dt = aₙ/v' + (Math.abs(p.at) < 1e-9 ? ' ⇒ θ = aₙt/v = ' : ' ⇒ θ = (aₙ/aₜ) ln(v/v₀) = ') + '<b>' + n3(g2) + '°</b>']); }
   else if (id === 'circ') { var W = p.w0 + p.al * st.t; K.push(['adesso', 'ω = ω₀ + αt = ' + n3(W) + ' rad/s'], ['componenti', 'aₜ = Rα = ' + n3(p.R * p.al) + ' m/s²<br>aₙ = Rω² = ' + n3(p.R * W * W) + ' m/s²']); }
   else if (id === 'proiettile') K.push(['a = g, sempre in giù', q.v[1] > 0.005 ? 'in salita una parte di g frena' : q.v[1] < -0.005 ? 'in discesa una parte di g spinge avanti' : 'in cima g è tutta normale'], ['componenti', 'aₜ = −g·v_{y}/v = ' + n3(I.at) + ' m/s²<br>aₙ = g·vₓ/v = ' + n3(I.an) + ' m/s²']);
   else if (id === 'cicloide') K.push(['modulo di a', 'V²/R = ' + n3(p.V * p.V / p.r) + ' m/s²: non cambia mai e punta al mozzo'], ['rapidità', 'da 0 (dove tocca terra) a 2V = ' + n3(2 * p.V) + ' m/s; media 4V/π = ' + n3(4 * p.V / PI) + ' m/s']);
   else if (id === 'arco') { var s = p.As * Math.sin(p.wa * st.t); K.push(['posizione sull’arco', 's = A sin ωt = ' + n3(s) + ' m'], ['componenti', 'aₜ = −ω²s = ' + n3(-p.wa * p.wa * s) + ' m/s²<br>aₙ = v²/R = ω²(A² − s²)/R = ' + n3(I.an) + ' m/s²']); }
   else K.push(['componenti', 'aₜ = v·a/v = ' + n3(I.at) + ' m/s²<br>aₙ = |v × a|/v = ' + n3(I.an) + ' m/s²']);
   K.push(['totale', 'a = √(aₜ² + aₙ²) = √(' + n3(I.at * I.at) + ' + ' + n3(I.an * I.an) + ') = <b>' + n3(I.a) + ' m/s²</b>']); if (q.u) K.push(['raggio di curvatura', isFinite(I.rho) && I.rho < 1e5 ? 'ρ = v²/aₙ = ' + n3(I.v * I.v) + '/' + n3(I.an) + ' = <b>' + n3(I.rho) + ' m</b>' : 'aₙ = 0: tratto dritto, ρ infinito']); return K;
  },
  grafici: [{ titolo: 'Rapidità: la pendenza è aₜ', nome: 'rapidità in funzione del tempo', alto: 150,
   dati: function (st) { var M = st.M; return { x: { nome: 't', unita: 's', min: 0, max: M.T }, y: { nome: 'v', unita: 'm/s', min: 0 }, serie: [{ id: 'v', nome: 'rapidità', colore: F.C.v, f: function (t) { return K2().intrinseche(M, t).v; } }] }; }, istante: function (st) { return { punti: [{ x: st.t, y: K2().intrinseche(st.M, st.t).v, colore: F.C.v }] }; }, onx: function (t, st, A) { A.tempo(F.lim(t, 0, st.T)); } },
   { titolo: 'Le due parti dell’accelerazione', nome: 'accelerazione tangenziale, normale e totale in funzione del tempo', alto: 170,
    dati: function (st) { var M = st.M; return { x: { nome: 't', unita: 's', min: 0, max: M.T }, y: { nome: 'a', unita: 'm/s²' }, serie: [{ id: 'at', nome: 'aₜ', colore: '#3ccf8e', f: function (t) { return K2().intrinseche(M, t).at; } }, { id: 'an', nome: 'aₙ', colore: '#c08bff', tratto: [7, 4], f: function (t) { return K2().intrinseche(M, t).an; } }, { id: 'a', nome: 'totale', colore: '#ffffff', tratto: [2, 4], f: function (t) { return K2().intrinseche(M, t).a; } }] }; },
    istante: function (st) { var I = K2().intrinseche(st.M, st.t); return { punti: [{ x: st.t, y: I.at, colore: '#3ccf8e' }, { x: st.t, y: I.an, colore: '#c08bff' }] }; }, onx: function (t, st, A) { A.tempo(F.lim(t, 0, st.T)); } }],
  descrivi: function (st) { var p = st.p, q = stato(p, st.M, st.t), I = q.I; return NOMI.filter(function (z) { return z[0] === p.id; })[0][1] + '. A ' + n3(st.t) + ' s la rapidità è ' + n3(I.v) + ' m/s, l’accelerazione tangenziale ' + n3(I.at) + ' e quella normale ' + n3(I.an) + ' m/s quadrati' + (q.u && isFinite(I.rho) && I.rho < 1e5 ? ', il raggio di curvatura ' + n3(I.rho) + ' m verso ' + (q.sin ? 'sinistra' : 'destra') : ', la traiettoria è dritta') + '.'; },
  domande: [['cint', 'circolare che accelera'], ['crho', 'raggio di curvatura'], ['cat', 'aₜ con il segno']], genera: function (t) { return K2().genCurvo(t); },
  daDomanda: function (e, p) { p.id = e.moto; if (e.moto === 'circ') { p.R = e.par.R; p.w0 = e.par.w0; p.al = e.par.al; p.dur = e.par.T; } else { p.v0 = e.par.v0; p.th = e.par.th; } return p; }, momento: function (e) { return e.t; },
  sfide: function (A, st) {
   return [
    { nome: 'La curva giusta', testo: 'L’auto va a 10 m/s. Falle fare una curva a sinistra di raggio 20 m, a rapidità costante.', prepara: A.sfida({ id: 'strada', u: 10, at: 1, an: 2, dur: 6 }, { fissi: ['id', 'u'], vedi: { cerchio: true } }),
     verifica: function () { var q = stato(st.p, st.M, 0), ok = Math.abs(st.p.at) < 0.03 && q.sin && Math.abs(q.I.rho - 20) <= 0.4; return { ok: ok, testo: (Math.abs(st.p.at) < 0.03 ? 'Rapidità costante' : 'La rapidità cambia') + ', raggio iniziale ' + (isFinite(q.I.rho) ? n3(q.I.rho) + ' m' : 'infinito') + (q.sin ? '.' : ', ma a destra.') }; }, aiuto: 'Rapidità costante vuol dire aₜ = 0. Poi ρ = v²/aₙ.', mostra: function () { A.metti({ at: 0, an: 5 }, { via: true }); }, spiega: 'aₙ = v²/ρ = 100/20 = 5 m/s². È quasi metà di g: gomme e asfalto devono reggere questa.' },
    { nome: 'Frena e gira', testo: 'Parte a 12 m/s. Dopo 4 s deve andare a 4 m/s ed essersi girata di 90° a sinistra (entro 3°).', prepara: A.sfida({ id: 'strada', u: 12, at: 0, an: 3, dur: 4 }, { fissi: ['id', 'u'], vedi: { cerchio: false } }),
     verifica: function () { var v = st.p.u + st.p.at * 4, a = st.M.T >= 3.999 ? st.M.th(4) / RAD : NaN; return { ok: Math.abs(v - 4) <= 0.15 && Math.abs(a - 90) <= 3, testo: isFinite(a) ? 'Dopo 4 s va a ' + n3(v) + ' m/s ed è girata di ' + n3(a) + '°.' : 'Si ferma prima di 4 s.' }; }, aiuto: 'Prima aₜ dalla rapidità. Poi aₙ: mentre rallenta gira sempre più in fretta, perché dθ/dt = aₙ/v.', mostra: function () { A.metti({ at: -2, an: 2.85 }, { via: true }); }, spiega: 'aₜ = (4 − 12)/4 = −2 m/s². θ = (aₙ/aₜ) ln(v/v₀) = π/2 dà aₙ = 2,86 m/s².' },
    { nome: 'Il punto più curvo', testo: 'Proiettile a 25 m/s e 50°: portalo dove il raggio di curvatura è più piccolo.', prepara: A.sfida({ id: 'proiettile', v0: 25, th: 50 }, { fissi: ['id', 'v0', 'th'], vedi: { cerchio: true } }),
     verifica: function () { var r = K2().intrinseche(st.M, st.t).rho, m = K2().intrinseche(st.M, st.M.T / 2).rho; return { ok: r <= 1.01 * m, testo: 'Qui ρ vale ' + n3(r) + ' m.' }; }, aiuto: 'ρ = v²/aₙ: serve poca rapidità e tanta g di lato.', mostra: function () { A.tempo(st.M.T / 2); }, spiega: 'In cima: v è minima (v₀ cos θ) e g è tutta normale. ρ = (25 cos 50°)²/9,81 = 26,3 m.' },
    { nome: 'Accelerazione minima', testo: 'Scheda 3, es. 17: s = A sin ωt su un arco di raggio 1 m. Porta il corpo dove l’accelerazione totale è più piccola.', prepara: A.sfida({ id: 'arco', Ra: 1, As: 0.8, wa: 2 }, { fissi: ['id', 'Ra', 'As', 'wa'], vedi: { cerchio: false } }),
     verifica: function () { var M = st.M, f = function (t) { return K2().intrinseche(M, t).a; }, a = f(st.t), m = f(minimo(M, f)); return { ok: a <= 1.0008 * m, testo: 'Qui a = ' + n3(a) + ' m/s², s = ' + n3(st.p.As * Math.sin(st.p.wa * st.t)) + ' m.' }; }, aiuto: 'Non è nel punto più basso: guarda la curva tratteggiata bianca del grafico.', mostra: function () { A.tempo(Math.asin(Math.sqrt(0.14) / 0.8) / 2); }, spiega: 'a² = ω⁴[s² + (A² − s²)²/R²] è minima per s² = A² − R²/2: s = 0,374 m e a = 2,50 m/s², contro 2,56 in fondo.' }];
  }
 });
}
g.FisLab2 = g.FisLab2 || {}; g.FisLab2.curvo = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, strada: strada, arco: arco, minimo: minimo } };
if (typeof module !== 'undefined') module.exports = g.FisLab2.curvo;
})(typeof window !== 'undefined' ? window : globalThis);
