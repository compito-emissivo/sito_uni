/* Fisica · Blocco 2 · Calcoli e domande dei laboratori (figure e comandi stanno nei file lab_*.js, su core/lab.js): (1) proiettili da una quota h₀, con la parabola di sicurezza (inviluppo di tutte le
 * traiettorie con la stessa v₀) e il bersaglio di Guglielmo Tell; (2) accelerazione tangenziale e normale e raggio di curvatura su
 * quattro moti piani (circolare accelerato, proiettile, ellisse, cicloide della ruota); (3) moto relativo: attraversare un fiume
 * puntando la prua, con i casi di minimo tempo e minimo tragitto (anche con la barca più lenta della corrente).
 * Calcoli: formule chiuse degli appunti p. 8–10 e delle schede; aₜ = v·a/v, aₙ = |v × a|/v, ρ = v³/|v × a|. I test
 * (tests/atlante_fisica_b2_test.js) li ricontrollano con integrazione numerica, derivate numeriche e ricerche di minimo.
 * Domande "Prevedi": gen… dà testo, opzioni, parametri della figura e strumento (anche nascosto) a cui va l'esito 'atlas-b2-<tool>-<n>'. */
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

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'proiettile', title: 'Proiettili e parabola di sicurezza', units: ['c3-2'], largo: true, desc: 'Tira la freccia del lancio, la torre e il bersaglio: gittata, quota, tiri di prima e parabola di sicurezza.' },
 { id: 'curvo', title: 'aₜ, aₙ e raggio di curvatura', units: ['c3-4', 'c3-3', 'c3-1'], largo: true, desc: 'La parte dell’accelerazione lungo v cambia la rapidità, quella di lato piega la traiettoria: tirala tu.' },
 { id: 'fiume', title: 'Moto relativo: attraversare un fiume', units: ['c3-5', 'c3-6'], largo: true, desc: 'Gira la prua e guarda dove arriva la barca, dalla riva oppure dalla zattera che va con la corrente.' },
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
g.AtlasFisB2 = {
 version: '2.0', tools: TOOLS,
 mount: function (el, opts) { g.FisLab.apri(el, opts, 2, TOOLS); },
 _core: { lancio: lancio, inviluppo: inviluppo, angoloOttimo: angoloOttimo, gittataMax: gittataMax, angoliPer: angoliPer, genProiettile: genProiettile,
  moto: moto, PRESET_M: PRESET_M, intrinseche: intrinseche, genCurvo: genCurvo, attraversa: attraversa, minimoTragitto: minimoTragitto, genFiume: genFiume, piano: piano, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB2;
})(typeof window !== 'undefined' ? window : globalThis);
