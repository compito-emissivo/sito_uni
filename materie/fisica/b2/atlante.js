/* Fisica · Blocco 2 · Laboratori: (1) proiettili da una quota h₀, con la parabola di sicurezza (inviluppo di tutte le
 * traiettorie con la stessa v₀) e il bersaglio di Guglielmo Tell; (2) accelerazione tangenziale e normale e raggio di curvatura su
 * quattro moti piani (circolare accelerato, proiettile, ellisse, cicloide della ruota); (3) moto relativo: attraversare un fiume
 * puntando la prua, con i casi di minimo tempo e minimo tragitto (anche con la barca più lenta della corrente).
 * Calcoli: formule chiuse degli appunti p. 8–10 e delle schede; aₜ = v·a/v, aₙ = |v × a|/v, ρ = v³/|v × a|. I test
 * (tests/atlante_fisica_b2_test.js) li ricontrollano con integrazione numerica, derivate numeriche e ricerche di minimo.
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b2-<tool>-<n>', ok). */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../core/ui.js') : null);
var PI = Math.PI, GR = 9.81, RAD = PI / 180, f3 = function (x) { return N.fmt(x, 3); };

/* ================= proiettili ================= */
/* lancio da (0, h0) con v0 e angolo th (gradi); arrivo al suolo y = 0 */
function lancio(v0, th, h0) {
 var vx = v0 * Math.cos(th * RAD), vy = v0 * Math.sin(th * RAD), T = (vy + Math.sqrt(vy * vy + 2 * GR * h0)) / GR;
 var ts = Math.max(0, vy / GR);
 return { v0: v0, th: th, h0: h0, vx: vx, vy: vy, T: T, R: vx * T, ts: ts, hmax: h0 + (vy > 0 ? vy * vy / (2 * GR) : 0),
  x: function (t) { return vx * t; }, y: function (t) { return h0 + vy * t - GR * t * t / 2; }, vyt: function (t) { return vy - GR * t; } };
}
function inviluppo(v0, h0) { return function (x) { return h0 + v0 * v0 / (2 * GR) - GR * x * x / (2 * v0 * v0); }; } // parabola di sicurezza
function angoloOttimo(v0, h0) { return Math.atan(v0 / Math.sqrt(v0 * v0 + 2 * GR * h0)) / RAD; }
function gittataMax(v0, h0) { return v0 / GR * Math.sqrt(v0 * v0 + 2 * GR * h0); }
/* angoli (gradi) che passano per (X, Y) relativo al punto di lancio: [] se fuori dalla parabola di sicurezza */
function angoliPer(v0, X, Y) {
 var d = Math.pow(v0, 4) - GR * (GR * X * X + 2 * Y * v0 * v0);
 if (d < 0) return [];
 return [Math.atan((v0 * v0 - Math.sqrt(d)) / (GR * X)) / RAD, Math.atan((v0 * v0 + Math.sqrt(d)) / (GR * X)) / RAD];
}
function genProiettile(tipo) {
 var e = { tipo: tipo, tool: tipo };
 if (tipo === 'pgitt' || tipo === 'phmax') {
  var v0 = U.rnd(8, 30), th = U.rnd(3, 15) * 5, h0 = U.pick([0, 0, U.rnd(1, 6) * 5]), L = lancio(v0, th, h0);
  e.par = { v0: v0, th: th, h0: h0 };
  var dati = 'v₀ = ' + v0 + ' m/s, θ = ' + th + '°, partenza da ' + (h0 ? 'una quota h₀ = ' + h0 + ' m' : 'terra');
  if (tipo === 'pgitt') {
   var o = U.opzioniNum(L.R, [v0 * v0 * Math.sin(2 * th * RAD) / GR, L.vx * 2 * L.vy / GR + L.vx * Math.sqrt(2 * h0 / GR), v0 * L.T, L.hmax * 2, L.R * 1.5, L.vx * L.T / 2], 'm');
   e.opz = o.opz; e.ok = o.ok; e.atteso = L.R;
   e.testo = dati + ', arrivo al suolo. Quanto vale la gittata?';
   e.sol = 'Tempo di volo: y(T) = 0 ⇒ T = (v₀ᵧ + √(v₀ᵧ² + 2gh₀))/g = ' + f3(L.T) + ' s; R = v₀ₓT = ' + f3(L.vx) + ' · ' + f3(L.T) + ' = ' + f3(L.R) + ' m.' + (h0 ? ' La formula v₀² sin2θ/g = ' + f3(v0 * v0 * Math.sin(2 * th * RAD) / GR) + ' m vale solo con arrivo alla quota di partenza.' : '');
  } else {
   var o2 = U.opzioniNum(L.hmax, [L.vy * L.vy / (2 * GR), h0 + v0 * v0 / (2 * GR), h0 + L.vy * L.vy / GR, h0 + L.vx * L.vx / (2 * GR), h0 + L.vy * L.T, h0 + v0 * v0 * Math.sin(th * RAD) / (2 * GR)], 'm');
   e.opz = o2.opz; e.ok = o2.ok; e.atteso = L.hmax;
   e.testo = dati + '. A che altezza dal suolo arriva al massimo?';
   e.sol = 'Al culmine vᵧ = 0: t = v₀ᵧ/g = ' + f3(L.ts) + ' s e h = h₀ + v₀ᵧ²/(2g) = ' + f3(h0) + ' + ' + f3(L.vy * L.vy / (2 * GR)) + ' = ' + f3(L.hmax) + ' m. Lì vₓ = ' + f3(L.vx) + ' m/s non è nulla.';
  }
 } else if (tipo === 'pmira') { // Guglielmo Tell: angolo del tiro teso per colpire (X, Y)
  var w, X, Y, ang;
  do { w = U.rnd(15, 35); X = U.rnd(4, 16) * 5; Y = U.rnd(0, 6) * 2; ang = angoliPer(w, X, Y); } while (ang.length < 2 || ang[1] - ang[0] < 6 || ang[0] < 3);
  var dir = Math.atan2(Y, X) / RAD;
  var o3 = U.opzioniNum(ang[0], [ang[1], dir, 45, 45 + dir / 2, 90 - ang[0]], '°');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = ang[0]; e.par = { v0: w, th: ang[0], h0: 0 }; e.bersaglio = [X, Y];
  e.testo = 'Le frecce partono con v₀ = ' + w + ' m/s. Il bersaglio è a ' + X + ' m in orizzontale e ' + Y + ' m più in alto. Con quale angolo (il più basso, tiro teso) lo colpisci?';
  e.sol = 'Con 1/cos²θ = 1 + tan²θ la traiettoria è un\'equazione di 2° grado in tan θ: (gX²/2v₀²)tan²θ − X tan θ + (gX²/2v₀²) + Y = 0. Radici: θ = ' + f3(ang[0]) + '° (tiro teso) e ' + f3(ang[1]) + '° (a campanile). Mirare dritto (' + f3(dir) + '°) non basta: la freccia cade.';
 }
 return e;
}

/* ================= moti curvilinei: aₜ, aₙ, ρ ================= */
/* ogni moto: r(t), v(t), a(t) esatti; T = durata mostrata */
function moto(id, p) {
 var M = { id: id, par: p };
 if (id === 'circ') { // circolare con ω = ω₀ + αt
  M.T = p.T || 4;
  var th = function (t) { return p.w0 * t + p.al * t * t / 2; }, w = function (t) { return p.w0 + p.al * t; };
  M.r = function (t) { return [p.R * Math.cos(th(t)), p.R * Math.sin(th(t))]; };
  M.v = function (t) { return [-p.R * w(t) * Math.sin(th(t)), p.R * w(t) * Math.cos(th(t))]; };
  M.a = function (t) { var c = Math.cos(th(t)), s = Math.sin(th(t)), W = w(t); return [-p.R * W * W * c - p.R * p.al * s, -p.R * W * W * s + p.R * p.al * c]; };
  M.nome = 'Circolare: ω = ω₀ + αt'; M.descr = 'R = ' + f3(p.R) + ' m, ω₀ = ' + f3(p.w0) + ' rad/s, α = ' + f3(p.al) + ' rad/s²';
 } else if (id === 'proiettile') {
  var vx = p.v0 * Math.cos(p.th * RAD), vy = p.v0 * Math.sin(p.th * RAD); M.T = 2 * vy / GR;
  M.r = function (t) { return [vx * t, vy * t - GR * t * t / 2]; }; M.v = function (t) { return [vx, vy - GR * t]; }; M.a = function () { return [0, -GR]; };
  M.nome = 'Proiettile'; M.descr = 'v₀ = ' + f3(p.v0) + ' m/s, θ = ' + f3(p.th) + '°';
 } else if (id === 'ellisse') { // x = A cos ωt, y = B sin ωt
  M.T = 2 * PI / p.w;
  M.r = function (t) { return [p.A * Math.cos(p.w * t), p.B * Math.sin(p.w * t)]; };
  M.v = function (t) { return [-p.A * p.w * Math.sin(p.w * t), p.B * p.w * Math.cos(p.w * t)]; };
  M.a = function (t) { return [-p.A * p.w * p.w * Math.cos(p.w * t), -p.B * p.w * p.w * Math.sin(p.w * t)]; };
  M.nome = 'Ellisse: x = A cos ωt, y = B sin ωt'; M.descr = 'A = ' + f3(p.A) + ' m, B = ' + f3(p.B) + ' m, ω = ' + f3(p.w) + ' rad/s';
 } else if (id === 'cicloide') { // punto del battistrada di una ruota di raggio R che rotola a velocità V (scheda es. 24)
  var om = p.V / p.R; M.T = 2 * 2 * PI / om;
  M.r = function (t) { return [p.V * t - p.R * Math.sin(om * t), p.R - p.R * Math.cos(om * t)]; };
  M.v = function (t) { return [p.V - p.V * Math.cos(om * t), p.V * Math.sin(om * t)]; };
  M.a = function (t) { return [p.V * om * Math.sin(om * t), p.V * om * Math.cos(om * t)]; };
  M.nome = 'Cicloide: punto del battistrada (scheda es. 24)'; M.descr = 'R = ' + f3(p.R) + ' m, V = ' + f3(p.V) + ' m/s';
 }
 return M;
}
var PRESET_M = { circ: { R: 2, w0: 0.5, al: 0.4, T: 4 }, proiettile: { v0: 20, th: 60 }, ellisse: { A: 3, B: 1.5, w: 1 }, cicloide: { R: 0.35, V: 2 } };
var CURSORI_M = {
 circ: [['R', 'R (m)', 0.5, 5, 0.1], ['w0', 'ω₀ (rad/s)', -2, 3, 0.1], ['al', 'α (rad/s²)', -1, 1, 0.05]],
 proiettile: [['v0', 'v₀ (m/s)', 5, 30, 1], ['th', 'θ (°)', 10, 85, 1]],
 ellisse: [['A', 'A (m)', 0.5, 4, 0.1], ['B', 'B (m)', 0.5, 4, 0.1], ['w', 'ω (rad/s)', 0.2, 3, 0.1]],
 cicloide: [['R', 'R ruota (m)', 0.2, 0.6, 0.01], ['V', 'V bici (m/s)', 0.5, 8, 0.1]]
};
function intrinseche(M, t) { // aₜ, aₙ (con segno: positivo verso il centro di curvatura), ρ
 var v = M.v(t), a = M.a(t), s = Math.hypot(v[0], v[1]), cr = v[0] * a[1] - v[1] * a[0];
 if (s < 1e-12) return { v: 0, at: Math.hypot(a[0], a[1]), an: 0, rho: 0, a: Math.hypot(a[0], a[1]) };
 return { v: s, at: (v[0] * a[0] + v[1] * a[1]) / s, an: Math.abs(cr) / s, rho: Math.abs(cr) > 1e-12 ? s * s * s / Math.abs(cr) : Infinity, a: Math.hypot(a[0], a[1]), segno: cr >= 0 ? 1 : -1 };
}
function genCurvo(tipo) {
 var e = { tipo: tipo, tool: tipo };
 if (tipo === 'cint') { // circolare accelerato: aₙ e a totale
  var R = U.rnd(1, 8) / 2, w0 = U.rnd(1, 6) / 2, al = U.pick([-1, 1]) * U.rnd(1, 4) / 4, t = U.rnd(1, 6) / 2, M;
  if (w0 + al * t <= 0.2) al = Math.abs(al);
  M = moto('circ', { R: R, w0: w0, al: al, T: Math.max(4, t + 1) });
  var W = w0 + al * t, an = R * W * W, at = R * al, a = Math.hypot(an, at);
  var o = U.opzioniNum(a, [an, R * w0 * w0, Math.hypot(R * w0 * w0, at), an + Math.abs(at), Math.abs(at), R * W], 'm/s²');
  e.opz = o.opz; e.ok = o.ok; e.atteso = a; e.moto = 'circ'; e.par = M.par; e.t = t;
  e.testo = 'Moto circolare: ' + M.descr + '. Quanto vale l\'accelerazione totale in t = ' + f3(t) + ' s?';
  e.sol = 'ω(t) = ω₀ + αt = ' + f3(W) + ' rad/s; aₙ = Rω² = ' + f3(an) + ' m/s², aₜ = Rα = ' + f3(at) + ' m/s²; a = √(aₙ² + aₜ²) = ' + f3(a) + ' m/s². Non si sommano i moduli: aₜ e aₙ sono perpendicolari.';
 } else if (tipo === 'crho') { // raggio di curvatura di un proiettile in un istante
  var v0 = U.rnd(10, 30), th = U.rnd(4, 15) * 5, Mp = moto('proiettile', { v0: v0, th: th }), tt = Math.round(Mp.T * U.rnd(1, 9) / 10 * 10) / 10;
  var I = intrinseche(Mp, tt), vv = Mp.v(tt);
  var o2 = U.opzioniNum(I.rho, [I.v * I.v / GR, vv[0] * vv[0] / GR, I.v * I.v * I.v / (GR * GR), I.v / GR * Math.abs(vv[0]), I.rho * I.v / Math.abs(vv[0])], 'm');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = I.rho; e.moto = 'proiettile'; e.par = Mp.par; e.t = tt;
  e.testo = 'Proiettile: ' + Mp.descr + '. Quanto vale il raggio di curvatura della traiettoria in t = ' + f3(tt) + ' s?';
  e.sol = 'v = (' + f3(vv[0]) + ', ' + f3(vv[1]) + ') m/s, |v| = ' + f3(I.v) + ' m/s; aₙ = componente di g perpendicolare a v = g·vₓ/v = ' + f3(I.an) + ' m/s²; ρ = v²/aₙ = v³/(g vₓ) = ' + f3(I.rho) + ' m. v²/g = ' + f3(I.v * I.v / GR) + ' m varrebbe solo se g fosse tutta normale (al culmine).';
 } else if (tipo === 'cat') { // aₜ del proiettile: variazione della rapidità
  var v1 = U.rnd(10, 30), th1 = U.rnd(4, 15) * 5, M1 = moto('proiettile', { v0: v1, th: th1 }), t1 = Math.round(M1.T * U.rnd(1, 9) / 10 * 10) / 10;
  var I1 = intrinseche(M1, t1), w1 = M1.v(t1);
  var o3 = U.opzioniNum(I1.at, [-I1.at, -GR, I1.an, -GR * Math.abs(w1[0]) / I1.v, 0], 'm/s²');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = I1.at; e.moto = 'proiettile'; e.par = M1.par; e.t = t1;
  e.testo = 'Proiettile: ' + M1.descr + '. Quanto vale l\'accelerazione tangenziale aₜ = dv/dt (con segno) in t = ' + f3(t1) + ' s?';
  e.sol = 'aₜ = v·a/v = −g vᵧ/v = −9,81 · ' + f3(w1[1]) + ' / ' + f3(I1.v) + ' = ' + f3(I1.at) + ' m/s²: ' + (w1[1] > 0 ? 'in salita la rapidità diminuisce.' : 'in discesa la rapidità aumenta.');
 }
 return e;
}

/* ================= fiume ================= */
/* corrente lungo +x con velocità vc; barca kv rispetto all'acqua, prua ad angolo phi (gradi) dalla corrente; riva opposta a y = L */
function attraversa(L, vc, k, phi) {
 var vb = k * vc, gx = vc + vb * Math.cos(phi * RAD), gy = vb * Math.sin(phi * RAD);
 if (gy <= 1e-12) return { ok: false, gx: gx, gy: gy };
 var T = L / gy, drift = gx * T;
 return { ok: true, gx: gx, gy: gy, vt: Math.hypot(gx, gy), T: T, drift: drift, s: Math.hypot(L, drift) };
}
function minimoTragitto(k) { return k > 1 ? 90 + Math.asin(1 / k) / RAD : Math.acos(-k) / RAD; } // angolo prua–corrente
function genFiume(tipo) {
 var e = { tipo: tipo, tool: tipo }, L = U.rnd(4, 30) * 10, vc = U.rnd(2, 10) / 2, k = U.pick([U.rnd(12, 30) / 10, U.rnd(3, 8) / 10]);
 if (tipo === 'fderiva') k = U.rnd(12, 30) / 10;
 var dati = 'Fiume largo L = ' + L + ' m, corrente ' + f3(vc) + ' m/s, barca ' + f3(k * vc) + ' m/s rispetto all\'acqua';
 e.par = { L: L, vc: vc, k: k };
 if (tipo === 'fderiva') {
  var A = attraversa(L, vc, k, 90);
  var o = U.opzioniNum(A.drift, [L * k, L, A.s, L / Math.sqrt(k * k - 1), L * vc / (k * vc + vc)], 'm');
  e.opz = o.opz; e.ok = o.ok; e.atteso = A.drift; e.phi = 90;
  e.testo = dati + '. La prua punta perpendicolare alla corrente (minimo tempo). Di quanto viene trascinata a valle?';
  e.sol = 'T = L/(kv) = ' + f3(A.T) + ' s; intanto la corrente la sposta di vT = L/k = ' + f3(A.drift) + ' m. Spazio percorso ' + f3(A.s) + ' m.';
 } else if (tipo === 'fangolo') {
  var ph = minimoTragitto(k), a1 = Math.asin(k > 1 ? 1 / k : k) / RAD; // ph = 90° + a1
  var o2 = U.opzioniNum(ph, [180 - ph, 90, 90 + (90 - a1), 180 - Math.atan(k) / RAD, 90 + a1 / 2], '°');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = ph; e.phi = ph;
  e.testo = dati + '. Vuole il tragitto più corto: che angolo deve formare la prua con la direzione della corrente?';
  e.sol = (k > 1 ? 'La barca è più veloce della corrente: può andare dritta. kv cos φ = −v ⇒ φ = 90° + arcsin(1/k) = ' : 'La barca è più lenta della corrente (k < 1): non può andare dritta. Lo spazio L/sin β è minimo quando la velocità a riva è perpendicolare alla prua: cos φ = −k ⇒ φ = ') + f3(ph) + '°.';
 } else if (tipo === 'ftempo') {
  var p3 = minimoTragitto(k), B = attraversa(L, vc, k, p3);
  var o3 = U.opzioniNum(B.T, [L / (k * vc), L / vc, L / (vc * Math.abs(k * k - 1) + 1e-9), B.s / (k * vc), B.T * k], 's');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = B.T; e.phi = p3;
  e.testo = dati + '. Sceglie il tragitto più corto (prua a ' + f3(p3) + '° dalla corrente). Quanto tempo impiega?';
  e.sol = 'Componente perpendicolare alle rive: kv sin φ = ' + f3(B.gy) + ' m/s ⇒ T = L/(kv sin φ) = ' + f3(B.T) + ' s. Spazio ' + f3(B.s) + ' m' + (k > 1 ? ' (= L: va dritta).' : ' (= L/k, più di L: la corrente vince).');
 }
 return e;
}

/* rigenera finché la domanda ha 4 opzioni distinte (al massimo 30 tentativi) */
function quattro(fn) { return function (tipo) { var e; for (var i = 0; i < 30; i++) { e = fn(tipo); if (e.opz && e.opz.length >= 4) return e; } return e; }; }
genProiettile = quattro(genProiettile); genCurvo = quattro(genCurvo); genFiume = quattro(genFiume);

/* ================= disegno con la stessa scala su x e y ================= */
function piano(cv, xmin, xmax, ymin, ymax) {
 var W = cv.clientWidth || 600, H = cv.clientHeight || 300, L = 46, R = 10, T = 12, B = 26, sx = (xmax - xmin) / (W - L - R), sy = (ymax - ymin) / (H - T - B), s = Math.max(sx, sy);
 var cx = (xmin + xmax) / 2, cy = (ymin + ymax) / 2, hw = s * (W - L - R) / 2, hh = s * (H - T - B) / 2;
 return { xmin: cx - hw, xmax: cx + hw, ymin: cy - hh, ymax: cy + hh };
}

/* ================= interfaccia ================= */
var h = U.h, COL = U.COL;
function nuovaDomanda(st, e, upd) { st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }

function toolProiettile(el, opts) {
 var st = U.nuovoStato(); st.v0 = 20; st.th = 45; st.h0 = 0; st.t = 0; st.inv = true; st.tell = false; st.X = 30; st.Y = 6;
 var cv = h('canvas', { class: 'basso' }), chk = h('input', { type: 'checkbox', checked: 'checked' }), chk2 = h('input', { type: 'checkbox' });
 chk.checked = true; chk.onchange = function () { st.inv = chk.checked; upd(); }; chk2.onchange = function () { st.tell = chk2.checked; upd(); };
 var c = {
  v0: U.cursore('v₀', 5, 35, 0.5, st.v0, 'm/s', function (v) { st.v0 = v; upd(); }),
  th: U.cursore('θ', 0, 90, 0.5, st.th, '°', function (v) { st.th = v; upd(); }),
  h0: U.cursore('quota h₀', 0, 40, 0.5, st.h0, 'm', function (v) { st.h0 = v; upd(); }),
  t: U.cursore('istante t', 0, 1, 0.001, 0, 's', function (v) { st.t = v; upd(); }),
  X: U.cursore('bersaglio X', 1, 100, 0.5, st.X, 'm', function (v) { st.X = v; upd(); }),
  Y: U.cursore('bersaglio Y', -20, 40, 0.5, st.Y, 'm', function (v) { st.Y = v; upd(); })
 };
 var bOtt = h('button', { class: 'eb', text: 'angolo della gittata massima', onclick: function () { st.th = Math.round(angoloOttimo(st.v0, st.h0) * 2) / 2; upd(); } });
 var an = U.animazione(st, function () { return lancio(st.v0, st.th, st.h0).T; }, function () { upd(); }, { senzaCursore: true, da: function () { return st.t; } });
 var sx = [cv, c.v0, c.th, c.h0, c.t, an, h('div', { class: 'riga' }, [chk, h('span', { text: 'parabola di sicurezza (tutti i punti raggiungibili con questa v₀)' })]),
  h('div', { class: 'riga' }, [chk2, h('span', { text: 'bersaglio di Guglielmo Tell (relativo al punto di lancio)' })]), c.X, c.Y, h('div', { class: 'riga' }, [bOtt]),
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.x + '"></span>traiettoria · <span class="leg" style="background:' + COL.ex + '"></span>parabola di sicurezza · <span class="leg" style="background:' + COL.v + '"></span>v in t · <span class="leg" style="background:' + COL.a + '"></span>bersaglio. Stessa scala sui due assi.' })];
 var UI = U.struttura(el, 'Proiettili: gittata, quota massima, parabola di sicurezza', sx, [['pgitt', 'Gittata (anche da una quota)'], ['phmax', 'Quota massima'], ['pmira', 'Mirare un bersaglio (tiro teso)']], nuova);
 var esito = U.esitoFn('b2', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex && st.ex.par) { st.v0 = st.ex.par.v0; st.h0 = st.ex.par.h0; if (!cop || st.ex.tipo !== 'pmira') st.th = st.ex.par.th; if (st.ex.bersaglio) { st.tell = true; chk2.checked = true; st.X = st.ex.bersaglio[0]; st.Y = st.ex.bersaglio[1]; } }
  var ta = an.tempo(cop); if (ta !== null) st.t = ta;
  var L = lancio(st.v0, st.th, st.h0); st.t = Math.min(st.t, L.T);
  ['v0', 'th', 'h0', 'X', 'Y'].forEach(function (k) { c[k].set(st[k]); }); c.t.input.max = L.T; c.t.set(st.t);
  c.X.style.display = c.Y.style.display = st.tell ? '' : 'none';
  var Rm = gittataMax(st.v0, st.h0), xmax = Math.max(Rm, st.tell ? st.X : 0) * 1.05, ymax = Math.max(st.h0 + st.v0 * st.v0 / (2 * GR), st.tell ? st.Y : 0) * 1.1, ymin = Math.min(0, st.tell ? st.Y : 0);
  var P = piano(cv, 0, xmax, ymin, ymax);
  var Tr = U.campiona(function (t) { return t; }, 0, L.T, 300), serie = cop ? [] : [{ x: Tr.y.map(L.x), y: Tr.y.map(L.y), col: COL.x }];
  if (st.inv && !(cop && st.ex.tipo === 'pmira')) { var I = U.campiona(inviluppo(st.v0, st.h0), 0, Rm, 200); serie.push({ x: I.x, y: I.y, col: COL.ex, tratt: true, larg: 1.6 }); }
  var punti = cop ? [] : [{ x: L.x(L.ts), y: L.hmax, col: COL.s, et: 'h max' }, { x: L.R, y: 0, col: COL.s, et: 'R' }];
  if (st.tell) punti.push({ x: st.X, y: st.Y, col: COL.a, et: 'bersaglio' });
  var G2 = U.grafico(cv, serie, { xlab: 'x (m)', ylab: 'y (m)', xmin: P.xmin, xmax: P.xmax, ymin: P.ymin, ymax: P.ymax, punti: punti });
  if (!cop) { var x = L.x(st.t), y = L.y(st.t), k = 0.25 * xmax / st.v0; U.freccia(G2.ctx, G2.px(x), G2.py(y), G2.px(x + L.vx * k), G2.py(y + L.vyt(st.t) * k), COL.v, 2.5, 'v'); G2.ctx.fillStyle = '#fff'; G2.ctx.beginPath(); G2.ctx.arc(G2.px(x), G2.py(y), 6, 0, 2 * PI); G2.ctx.fill(); }
  var ang = st.tell ? angoliPer(st.v0, st.X, st.Y) : [];
  UI.kv.innerHTML = U.kvHtml([['lancio', 'v₀ = ' + f3(st.v0) + ' m/s, θ = ' + f3(st.th) + '°, h₀ = ' + f3(st.h0) + ' m'], ['componenti', 'v₀ₓ = ' + f3(L.vx) + ' m/s, v₀ᵧ = ' + f3(L.vy) + ' m/s'],
   ['tempo di volo', f3(L.T) + ' s (salita ' + f3(L.ts) + ' s)'], ['quota massima', f3(L.hmax) + ' m'], ['gittata', f3(L.R) + ' m'],
   ['gittata massima', f3(Rm) + ' m a θ = ' + f3(angoloOttimo(st.v0, st.h0)) + '°' + (st.h0 > 0 ? ' (< 45° perché si parte da h₀)' : '')],
   ['in t = ' + f3(st.t) + ' s', 'x = ' + f3(L.x(st.t)) + ' m, y = ' + f3(L.y(st.t)) + ' m, v = (' + f3(L.vx) + ', ' + f3(L.vyt(st.t)) + ') m/s']]
   .concat(st.tell ? [['bersaglio', ang.length ? 'raggiungibile con θ = ' + f3(ang[0]) + '° o ' + f3(ang[1]) + '°' : 'fuori dalla parabola di sicurezza: irraggiungibile']] : []));
  if (st.anim) return;
  UI.dati.classList.toggle('veil', cop);
  U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { nuovaDomanda(st, genProiettile(tp), upd); }
 upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

function toolCurvo(el, opts) {
 var st = U.nuovoStato(); st.id = 'circ'; st.par = JSON.parse(JSON.stringify(PRESET_M.circ)); st.t = 1;
 var cv = h('canvas', { class: 'medio' }), boxC = h('div', {});
 var sel = U.selettore(Object.keys(PRESET_M).map(function (k) { return [k, moto(k, PRESET_M[k]).nome]; }), st.id, function (v) { st.id = v; st.par = JSON.parse(JSON.stringify(PRESET_M[v])); st.ex = null; cursori(); upd(); });
 var cT = U.cursore('istante t', 0, 1, 0.001, st.t, 's', function (v) { st.t = v; upd(); });
 function cursori() { boxC.innerHTML = ''; CURSORI_M[st.id].forEach(function (q) { boxC.appendChild(U.cursore(q[1], q[2], q[3], q[4], st.par[q[0]], '', function (v) { st.par[q[0]] = v; st.ex = null; upd(); })); }); }
 var an = U.animazione(st, function () { return moto(st.id, st.par).T; }, function () { upd(); }, { senzaCursore: true, da: function () { return st.t; } });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'moto' }), sel]), boxC, cT, an, cv,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.v + '"></span>v · <span class="leg" style="background:' + COL.a + '"></span>a · <span class="leg" style="background:' + COL.s + '"></span>aₜ (lungo v) · <span class="leg" style="background:' + COL.ex + '"></span>aₙ (verso il centro di curvatura) · tratteggio: cerchio osculatore di raggio ρ. Stessa scala sui due assi.' })];
 var UI = U.struttura(el, 'Accelerazione tangenziale e normale, raggio di curvatura', sx, [['cint', 'Circolare accelerato: a totale'], ['crho', 'Raggio di curvatura'], ['cat', 'aₜ con il segno']], nuova);
 var esito = U.esitoFn('b2', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { if (st.id !== st.ex.moto) { st.id = st.ex.moto; sel.value = st.id; } st.par = JSON.parse(JSON.stringify(st.ex.par)); st.t = st.ex.t; cursori(); }
  var ta = an.tempo(cop); if (ta !== null) st.t = ta;
  var M = moto(st.id, st.par); st.t = Math.min(st.t, M.T); cT.input.max = M.T; cT.set(st.t);
  var S = U.campiona(function (t) { return t; }, 0, M.T, 500), X = S.y.map(function (t) { return M.r(t)[0]; }), Y = S.y.map(function (t) { return M.r(t)[1]; });
  var x0 = Math.min.apply(null, X), x1 = Math.max.apply(null, X), y0 = Math.min.apply(null, Y), y1 = Math.max.apply(null, Y), pd = 0.15 * Math.max(x1 - x0, y1 - y0, 1);
  var P = piano(cv, x0 - pd, x1 + pd, y0 - pd, y1 + pd);
  var Gf = U.grafico(cv, [{ x: X, y: Y, col: COL.x }], { xlab: 'x (m)', ylab: 'y (m)', xmin: P.xmin, xmax: P.xmax, ymin: P.ymin, ymax: P.ymax });
  var r = M.r(st.t), v = M.v(st.t), a = M.a(st.t), I = intrinseche(M, st.t), c = Gf.ctx, sc = (P.xmax - P.xmin) * 0.12;
  var kv = sc / Math.max(I.v, 1e-9), ka = sc / Math.max(I.a, 1e-9), tv = I.v > 1e-12 ? [v[0] / I.v, v[1] / I.v] : [0, 0], nv = [-tv[1] * (I.segno || 1), tv[0] * (I.segno || 1)];
  if (!cop) {
   if (isFinite(I.rho) && I.rho > 0 && I.rho < 20 * (P.xmax - P.xmin)) { var cc = [r[0] + nv[0] * I.rho, r[1] + nv[1] * I.rho]; c.setLineDash([5, 5]); c.strokeStyle = 'rgba(192,132,252,0.55)'; c.lineWidth = 1.2; c.beginPath(); c.arc(Gf.px(cc[0]), Gf.py(cc[1]), Math.abs(Gf.px(cc[0] + I.rho) - Gf.px(cc[0])), 0, 2 * PI); c.stroke(); c.setLineDash([]); }
   U.freccia(c, Gf.px(r[0]), Gf.py(r[1]), Gf.px(r[0] + v[0] * kv), Gf.py(r[1] + v[1] * kv), COL.v, 2.5, 'v');
   U.freccia(c, Gf.px(r[0]), Gf.py(r[1]), Gf.px(r[0] + a[0] * ka), Gf.py(r[1] + a[1] * ka), COL.a, 2.5, 'a');
   U.freccia(c, Gf.px(r[0]), Gf.py(r[1]), Gf.px(r[0] + tv[0] * I.at * ka), Gf.py(r[1] + tv[1] * I.at * ka), COL.s, 2, 'aₜ');
   U.freccia(c, Gf.px(r[0]), Gf.py(r[1]), Gf.px(r[0] + nv[0] * I.an * ka), Gf.py(r[1] + nv[1] * I.an * ka), COL.ex, 2, 'aₙ');
  }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(Gf.px(r[0]), Gf.py(r[1]), 4, 0, 2 * PI); c.fill();
  UI.kv.innerHTML = U.kvHtml([['moto', M.descr], ['in t = ' + f3(st.t) + ' s', 'r = (' + f3(r[0]) + ', ' + f3(r[1]) + ') m'], ['velocità', 'v = (' + f3(v[0]) + ', ' + f3(v[1]) + ') m/s, |v| = ' + f3(I.v) + ' m/s'],
   ['accelerazione', 'a = (' + f3(a[0]) + ', ' + f3(a[1]) + ') m/s², |a| = ' + f3(I.a) + ' m/s²'], ['tangenziale', 'aₜ = v·a/v = ' + f3(I.at) + ' m/s² (' + (I.at > 1e-9 ? 'la rapidità cresce' : I.at < -1e-9 ? 'la rapidità cala' : 'rapidità ferma') + ')'],
   ['normale', 'aₙ = |v × a|/v = ' + f3(I.an) + ' m/s²'], ['raggio di curvatura', isFinite(I.rho) ? 'ρ = v²/aₙ = ' + f3(I.rho) + ' m' : 'infinito (tratto rettilineo)'], ['controllo', 'aₜ² + aₙ² = ' + f3(I.at * I.at + I.an * I.an) + ' = |a|² = ' + f3(I.a * I.a)]]);
  if (st.anim) return;
  UI.dati.classList.toggle('veil', cop);
  U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { nuovaDomanda(st, genCurvo(tp), upd); }
 cursori(); upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

function toolFiume(el, opts) {
 var st = U.nuovoStato(); st.L = 100; st.vc = 2; st.k = 1.5; st.phi = 90;
 var cv = h('canvas', { class: 'basso' });
 var c = { L: U.cursore('larghezza L', 20, 400, 10, st.L, 'm', function (v) { st.L = v; upd(); }), vc: U.cursore('corrente v', 0.5, 6, 0.1, st.vc, 'm/s', function (v) { st.vc = v; upd(); }),
  k: U.cursore('k = v_barca/v', 0.2, 4, 0.05, st.k, '', function (v) { st.k = v; upd(); }), phi: U.cursore('prua (dalla corrente)', 1, 179, 0.5, st.phi, '°', function (v) { st.phi = v; upd(); }) };
 var b1 = h('button', { class: 'eb', text: 'minimo tempo', onclick: function () { st.phi = 90; upd(); } }), b2 = h('button', { class: 'eb', text: 'minimo tragitto', onclick: function () { st.phi = Math.round(minimoTragitto(st.k) * 2) / 2; upd(); } });
 var an = U.animazione(st, function () { var A = attraversa(st.L, st.vc, st.k, st.phi); return A.ok ? A.T : 0; }, function () { upd(); });
 var sx = [cv, an, c.L, c.vc, c.k, c.phi, h('div', { class: 'riga' }, [b1, b2]),
  h('div', { class: 'nt', html: 'La corrente va verso destra; nell\'animazione i puntini sono l\'acqua. <span class="leg" style="background:' + COL.x + '"></span>corrente · <span class="leg" style="background:' + COL.v + '"></span>barca rispetto all\'acqua (prua) · <span class="leg" style="background:' + COL.s + '"></span>velocità rispetto a riva e percorso. v_barca/riva = v_barca/acqua + v_acqua/riva.' })];
 var UI = U.struttura(el, 'Moto relativo: attraversare un fiume', sx, [['fderiva', 'Minimo tempo: deriva'], ['fangolo', 'Minimo tragitto: angolo'], ['ftempo', 'Minimo tragitto: tempo']], nuova);
 var esito = U.esitoFn('b2', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.L = st.ex.par.L; st.vc = st.ex.par.vc; st.k = st.ex.par.k; st.phi = cop && st.ex.tipo === 'fangolo' ? 90 : st.ex.phi; }
  ['L', 'vc', 'k', 'phi'].forEach(function (k) { c[k].set(st[k]); });
  var A = attraversa(st.L, st.vc, st.k, st.phi), d = A.ok ? A.drift : 0;
  var xa = Math.min(0, d) - 0.15 * st.L, xb = Math.max(0, d) + 0.15 * st.L, P = piano(cv, xa, xb, -0.12 * st.L, 1.12 * st.L);
  var Gf = U.grafico(cv, A.ok && !cop ? [{ x: [0, d], y: [0, st.L], col: COL.s }] : [], { xlab: 'x a valle (m)', ylab: 'y (m)', xmin: P.xmin, xmax: P.xmax, ymin: P.ymin, ymax: P.ymax, oriz: [{ y: 0, et: 'riva di partenza' }, { y: st.L, et: 'riva opposta' }] });
  var ctx = Gf.ctx, sc = 0.45 * st.L / Math.max(st.vc, st.k * st.vc, A.ok ? A.vt : 0), o = [Gf.px(0), Gf.py(0)], vb = [st.k * st.vc * Math.cos(st.phi * RAD), st.k * st.vc * Math.sin(st.phi * RAD)], ta = an.tempo(cop);
  if (ta !== null) {
   var larg = P.xmax - P.xmin; ctx.fillStyle = 'rgba(77,212,255,0.55)';
   for (var i = 0; i < 40; i++) { var cas = function (n) { var z = Math.sin(n * 127.1 + 311.7) * 43758.5453; return z - Math.floor(z); }, fx = (cas(i) + st.vc * ta / larg) % 1; ctx.fillRect(Gf.L + fx * (Gf.W - Gf.L - Gf.R) - 3, Gf.py((0.04 + 0.92 * cas(i + 50)) * st.L), 6, 1.5); }
   var bx = Gf.px(A.gx * ta), by = Gf.py(A.gy * ta), al = st.phi * RAD; ctx.save(); ctx.translate(bx, by); ctx.rotate(-al); ctx.fillStyle = COL.v; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-8, 7); ctx.lineTo(-8, -7); ctx.closePath(); ctx.fill(); ctx.restore();
   ctx.fillStyle = '#fff'; ctx.font = '12px system-ui,sans-serif'; ctx.fillText('deriva ' + f3(A.gx * ta) + ' m, dalla riva ' + f3(A.gy * ta) + ' m', Gf.L + 60, Gf.T + 10);
  } else if (!cop) {
   U.freccia(ctx, o[0], o[1], Gf.px(vb[0] * sc), Gf.py(vb[1] * sc), COL.v, 2.5);
   ctx.fillStyle = COL.v; ctx.font = 'bold 13px system-ui,sans-serif'; ctx.fillText('prua', Math.min(o[0], Gf.px(vb[0] * sc)) - 38, (o[1] + Gf.py(vb[1] * sc)) / 2);
   U.freccia(ctx, Gf.px(vb[0] * sc), Gf.py(vb[1] * sc), Gf.px((vb[0] + st.vc) * sc), Gf.py(vb[1] * sc), COL.x, 2.5);
   ctx.fillStyle = COL.x; ctx.font = 'bold 13px system-ui,sans-serif'; ctx.fillText('corrente', Gf.px((vb[0] + st.vc / 2) * sc) - 60, Gf.py(vb[1] * sc) - 10);
   U.freccia(ctx, o[0], o[1], Gf.px((vb[0] + st.vc) * sc), Gf.py(vb[1] * sc), COL.s, 3, 'a riva');
  }
  UI.kv.innerHTML = U.kvHtml([['dati', 'L = ' + f3(st.L) + ' m, corrente ' + f3(st.vc) + ' m/s, barca ' + f3(st.k * st.vc) + ' m/s (k = ' + f3(st.k) + ')'], ['prua', f3(st.phi) + '° dalla corrente'],
   ['velocità a riva', A.ok ? '(' + f3(A.gx) + ', ' + f3(A.gy) + ') m/s, modulo ' + f3(A.vt) + ' m/s' : 'non si allontana dalla riva'], ['tempo', A.ok ? f3(A.T) + ' s' : '—'], ['deriva a valle', A.ok ? f3(A.drift) + ' m' : '—'], ['spazio percorso', A.ok ? f3(A.s) + ' m' : '—'],
   ['minimo tempo', 'prua a 90°: ' + f3(st.L / (st.k * st.vc)) + ' s'], ['minimo tragitto', 'prua a ' + f3(minimoTragitto(st.k)) + '°: ' + f3(attraversa(st.L, st.vc, st.k, minimoTragitto(st.k)).s) + ' m' + (st.k > 1 ? ' (dritta)' : ' (k < 1: non può andare dritta)')]]);
  if (st.anim) return;
  UI.dati.classList.toggle('veil', cop);
  U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { nuovaDomanda(st, genFiume(tp), upd); }
 upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'proiettile', title: 'Proiettili e parabola di sicurezza', units: ['c3-2'] },
 { id: 'curvo', title: 'aₜ, aₙ e raggio di curvatura', units: ['c3-4', 'c3-3', 'c3-1'] },
 { id: 'fiume', title: 'Moto relativo: attraversare un fiume', units: ['c3-5', 'c3-6'] },
 { id: 'pgitt', title: 'Gittata', units: ['c3-2'], nascosto: true },
 { id: 'phmax', title: 'Quota massima', units: ['c3-2'], nascosto: true },
 { id: 'pmira', title: 'Mirare un bersaglio', units: ['c3-2'], nascosto: true },
 { id: 'cint', title: 'Circolare accelerato', units: ['c3-3'], nascosto: true },
 { id: 'crho', title: 'Raggio di curvatura', units: ['c3-4'], nascosto: true },
 { id: 'cat', title: 'Accelerazione tangenziale', units: ['c3-4'], nascosto: true },
 { id: 'fderiva', title: 'Deriva a minimo tempo', units: ['c3-5'], nascosto: true },
 { id: 'fangolo', title: 'Angolo del minimo tragitto', units: ['c3-5'], nascosto: true },
 { id: 'ftempo', title: 'Tempo del minimo tragitto', units: ['c3-5'], nascosto: true }
];
var FN = { proiettile: toolProiettile, curvo: toolCurvo, fiume: toolFiume };
g.AtlasFisB2 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = FN[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  ['proiettile', 'curvo', 'fiume'].forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); });
 },
 _core: { lancio: lancio, inviluppo: inviluppo, angoloOttimo: angoloOttimo, gittataMax: gittataMax, angoliPer: angoliPer, genProiettile: genProiettile,
  moto: moto, PRESET_M: PRESET_M, intrinseche: intrinseche, genCurvo: genCurvo, attraversa: attraversa, minimoTragitto: minimoTragitto, genFiume: genFiume, piano: piano, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB2;
})(typeof window !== 'undefined' ? window : globalThis);
