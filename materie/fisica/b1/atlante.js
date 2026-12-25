/* Fisica · Blocco 1 · Calcoli e domande dei laboratori (figure e comandi stanno nei file lab_*.js, su core/lab.js): (1) grafici x(t), v(t), a(t) collegati per cinque leggi del moto rettilineo, con spostamento e
 * distanza percorsa su un intervallo (area sotto v e sotto |v|); (2) vettori nel piano: componenti, quadrante (atan2), somma e
 * differenza, rotazione degli assi; (3) metodo di Eulero confrontato con la soluzione esatta.
 * Calcoli: formule esatte delle leggi orarie (appunti p. 6–7) e zeri di v trovati in forma chiusa; la distanza percorsa somma
 * |Δx| tra gli zeri di v. I test (tests/atlante_fisica_b1_test.js) li ricontrollano con integrazione numerica indipendente.
 * Domande "Prevedi": gen… dà testo, opzioni, parametri della figura e strumento (anche nascosto) a cui va l'esito 'atlas-b1-<tool>-<n>'. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../core/ui.js') : null);
var PI = Math.PI, GR = 9.81, f3 = function (x) { return N.fmt(x, 3); };

/* ================= leggi del moto rettilineo ================= */
/* ogni legge: { id, nome, par:{...}, T, x(t), v(t), a(t), zeriV(t1, t2) (istanti in ]t1, t2[ in cui v cambia segno), descr } */
function legge(id, p) {
 var L = { id: id, par: p };
 if (id === 'tratti') { // accelera (a) per t1, uniforme per tu, frena (−a) per t1 (scheda cap. 2 es. 4)
  var a = p.a, t1 = p.t1, tu = p.tu, vm = a * t1, x1 = a * t1 * t1 / 2, x2 = x1 + vm * tu;
  L.T = 2 * t1 + tu;
  L.a = function (t) { return t < t1 ? a : t < t1 + tu ? 0 : t <= L.T ? -a : 0; };
  L.v = function (t) { return t < t1 ? a * t : t < t1 + tu ? vm : t <= L.T ? vm - a * (t - t1 - tu) : 0; };
  L.x = function (t) { if (t < t1) return a * t * t / 2; if (t < t1 + tu) return x1 + vm * (t - t1); var s = Math.min(t, L.T) - t1 - tu; return x2 + vm * s - a * s * s / 2; };
  L.zeriV = function () { return []; };
  L.nome = 'Accelera, va uniforme, frena (scheda es. 4)'; L.descr = 'a = ' + f3(a) + ' m/s² per ' + f3(t1) + ' s, poi uniforme per ' + f3(tu) + ' s, poi −a fino a fermarsi';
 } else if (id === 'verticale') { // lancio verticale, asse verso l'alto
  var v0 = p.v0; L.T = 2 * v0 / GR;
  L.a = function () { return -GR; }; L.v = function (t) { return v0 - GR * t; }; L.x = function (t) { return v0 * t - GR * t * t / 2; };
  L.zeriV = function (t1, t2) { var z = v0 / GR; return z > t1 && z < t2 ? [z] : []; };
  L.nome = 'Lancio verticale (asse verso l\'alto)'; L.descr = 'v₀ = ' + f3(v0) + ' m/s, a = −g = −9,81 m/s²';
 } else if (id === 'viscoso') { // a = −kv
  var w0 = p.v0, k = p.k; L.T = 5 / k;
  L.a = function (t) { return -k * w0 * Math.exp(-k * t); }; L.v = function (t) { return w0 * Math.exp(-k * t); }; L.x = function (t) { return w0 / k * (1 - Math.exp(-k * t)); };
  L.zeriV = function () { return []; };
  L.nome = 'Resistenza lineare: a = −kv'; L.descr = 'v₀ = ' + f3(w0) + ' m/s, k = ' + f3(k) + ' s⁻¹';
 } else if (id === 'lineare') { // V = V0(1 − t/τ) (scheda es. 9)
  var V0 = p.V0, tau = p.tau; L.T = 4 * tau;
  L.a = function () { return -V0 / tau; }; L.v = function (t) { return V0 * (1 - t / tau); }; L.x = function (t) { return V0 * (t - t * t / (2 * tau)); };
  L.zeriV = function (t1, t2) { return tau > t1 && tau < t2 ? [tau] : []; };
  L.nome = 'v = V₀(1 − t/τ) (scheda es. 9)'; L.descr = 'V₀ = ' + f3(V0) + ' m/s, τ = ' + f3(tau) + ' s';
 } else if (id === 'at') { // a = kt con k < 0, partenza con v0 > 0
  var u0 = p.v0, kk = p.k; L.T = 2 * Math.sqrt(2 * u0 / -kk);
  L.a = function (t) { return kk * t; }; L.v = function (t) { return u0 + kk * t * t / 2; }; L.x = function (t) { return u0 * t + kk * t * t * t / 6; };
  L.zeriV = function (t1, t2) { var z = Math.sqrt(2 * u0 / -kk); return z > t1 && z < t2 ? [z] : []; };
  L.nome = 'a = kt (k < 0)'; L.descr = 'v₀ = ' + f3(u0) + ' m/s, k = ' + f3(kk) + ' m/s³';
 }
 return L;
}
var PRESET = {
 tratti: { a: 10, t1: 5, tu: 15 }, verticale: { v0: 20 }, viscoso: { v0: 12, k: 0.5 }, lineare: { V0: 0.1, tau: 5 }, at: { v0: 8, k: -2 }
};
var CURSORI = {
 tratti: [['a', 'a (m/s²)', 1, 12, 0.5], ['t1', 't accel. (s)', 1, 10, 0.5], ['tu', 't uniforme (s)', 0, 20, 0.5]],
 verticale: [['v0', 'v₀ (m/s)', 2, 40, 1]],
 viscoso: [['v0', 'v₀ (m/s)', 1, 30, 1], ['k', 'k (s⁻¹)', 0.1, 2, 0.05]],
 lineare: [['V0', 'V₀ (m/s)', 0.05, 2, 0.05], ['tau', 'τ (s)', 1, 10, 0.5]],
 at: [['v0', 'v₀ (m/s)', 1, 20, 1], ['k', 'k (m/s³)', -5, -0.5, 0.25]]
};
function spostamento(L, t1, t2) { return L.x(t2) - L.x(t1); }
function distanza(L, t1, t2) {
 var pts = [t1].concat(L.zeriV(t1, t2)).concat([t2]), s = 0;
 for (var i = 0; i + 1 < pts.length; i++) s += Math.abs(L.x(pts[i + 1]) - L.x(pts[i]));
 return s;
}

/* domande sul moto */
function genMoto(tipo, L) {
 var T = L.T, p = T > 8 ? 1 : T > 2 ? 0.5 : 0.1, K = Math.floor(T / p + 1e-9), t1, t2, e = { tipo: tipo, legge: L };
 if (tipo === 'mdx' || tipo === 'mdist') {
  var z = L.zeriV(0, T)[0];
  if (tipo === 'mdist' && z !== undefined) { // un intervallo che contiene l'inversione del moto
   var kz = Math.floor(z / p + 1e-9);
   t1 = U.rnd(0, Math.max(0, kz - 1)) * p; t2 = Math.min(K, U.rnd(kz + 1, K)) * p;
   if (!(t2 > z)) t2 = K * p;
  } else { var k1 = U.rnd(0, K - 1), k2 = U.rnd(k1 + 1, K); t1 = k1 * p; t2 = k2 * p; }
  t1 = Math.round(t1 * 1e6) / 1e6; t2 = Math.round(t2 * 1e6) / 1e6;
  var dx = spostamento(L, t1, t2), s = distanza(L, t1, t2);
  e.t1 = t1; e.t2 = t2;
  if (tipo === 'mdx') {
   var o = U.opzioniNum(dx, [s, L.x(t2), (L.v(t2) - L.v(t1)) * (t2 - t1), L.v(t1) * (t2 - t1), -dx, dx * 2], 'm');
   e.tool = 'mdx'; e.opz = o.opz; e.ok = o.ok; e.atteso = dx;
   e.testo = 'Legge: ' + L.descr + '. Quanto vale lo spostamento Δx tra t₁ = ' + f3(t1) + ' s e t₂ = ' + f3(t2) + ' s? (area con segno sotto v(t))';
   e.sol = 'Δx = x(t₂) − x(t₁) = ' + f3(L.x(t2)) + ' − ' + f3(L.x(t1)) + ' = ' + f3(dx) + ' m.' + (Math.abs(s - Math.abs(dx)) > 1e-9 ? ' La distanza percorsa invece è ' + f3(s) + ' m, perché v cambia segno.' : '');
  } else {
   var o2 = U.opzioniNum(s, [Math.abs(dx), L.x(t2), s * 2, Math.abs(L.x(t2)) + Math.abs(L.x(t1)), s / 2, Math.abs(L.v(t2) - L.v(t1)) * (t2 - t1), s * 1.5], 'm');
   e.tool = 'mdist'; e.opz = o2.opz; e.ok = o2.ok; e.atteso = s;
   e.testo = 'Legge: ' + L.descr + '. Che distanza percorre il corpo tra t₁ = ' + f3(t1) + ' s e t₂ = ' + f3(t2) + ' s? (area sotto |v(t)|)';
   var zz = L.zeriV(t1, t2);
   e.sol = (zz.length ? 'v si annulla in t = ' + f3(zz[0]) + ' s: si sommano |x(' + f3(zz[0]) + ') − x(t₁)| e |x(t₂) − x(' + f3(zz[0]) + ')|' : 'v non cambia segno: la distanza coincide con |Δx|') + ' = ' + f3(s) + ' m (Δx = ' + f3(dx) + ' m).';
  }
 } else if (tipo === 'mvzero') {
  var z0 = L.zeriV(0, L.T * 1.0001);
  if (!z0.length) return null;
  var o3 = U.opzioniNum(z0[0], [L.T, L.T / 4, z0[0] * Math.SQRT2, z0[0] / 2, z0[0] * 1.5], 's');
  e.tool = 'mvzero'; e.opz = o3.opz; e.ok = o3.ok; e.atteso = z0[0];
  e.testo = 'Legge: ' + L.descr + '. In che istante il corpo inverte il moto (v = 0)?';
  e.sol = 'v(t) = 0 per t = ' + f3(z0[0]) + ' s; lì x è massima e a = ' + f3(L.a(z0[0])) + ' m/s² (non nulla).';
 }
 return e;
}

/* ================= vettori ================= */
function polare(m, gradi) { var r = gradi * PI / 180; return [m * Math.cos(r), m * Math.sin(r)]; }
function angolo(v) { var d = Math.atan2(v[1], v[0]) * 180 / PI; return d < 0 ? d + 360 : d; } // in [0, 360[
function ruota(v, phiGradi) { var p = phiGradi * PI / 180; return [v[0] * Math.cos(p) + v[1] * Math.sin(p), -v[0] * Math.sin(p) + v[1] * Math.cos(p)]; }
function modulo(v) { return Math.hypot(v[0], v[1]); }
function genVettori(tipo) {
 var e = { tipo: tipo };
 if (tipo === 'vang') {
  var ax, ay; do { ax = U.pick([-1, 1]) * U.rnd(1, 6); ay = U.pick([-1, 1]) * U.rnd(1, 6); } while (ax > 0 && ay > 0 && U.rnd(0, 2));
  var giusto = angolo([ax, ay]), ingenuo = Math.atan(ay / ax) * 180 / PI;
  var o = U.opzioniNum(giusto, [(ingenuo + 360) % 360, (180 - giusto + 360) % 360, (360 - giusto) % 360, (giusto + 90) % 360], '°');
  e.tool = 'vang'; e.opz = o.opz; e.ok = o.ok; e.A = [ax, ay]; e.atteso = giusto;
  e.testo = 'A = (' + f3(ax) + ', ' + f3(ay) + '). Che angolo forma con l\'asse x positivo (in [0°, 360°[, antiorario)?';
  e.sol = 'arctan(Ay/Ax) = ' + f3(ingenuo) + '° non distingue i quadranti; A sta nel ' + (ax > 0 ? (ay > 0 ? 'primo' : 'quarto') : (ay > 0 ? 'secondo' : 'terzo')) + ' quadrante: θ = atan2(Ay, Ax) = ' + f3(giusto) + '°.';
 } else if (tipo === 'vsom') {
  var mA = U.rnd(2, 6), mB = U.rnd(2, 6), tA = U.rnd(0, 11) * 30, tB = U.rnd(0, 11) * 30;
  var A = polare(mA, tA), B = polare(mB, tB), S = [A[0] + B[0], A[1] + B[1]], s = modulo(S);
  var o2 = U.opzioniNum(s, [mA + mB, Math.abs(mA - mB), Math.hypot(mA, mB), Math.sqrt(Math.abs(mA * mA + mB * mB - 2 * mA * mB * Math.cos((tA - tB) * PI / 180)))], '');
  e.tool = 'vsom'; e.opz = o2.opz; e.ok = o2.ok; e.A = A; e.B = B; e.atteso = s;
  e.testo = '|A| = ' + mA + ' a ' + tA + '°, |B| = ' + mB + ' a ' + tB + '°. Quanto vale |A + B|?';
  e.sol = 'Componenti: A + B = (' + f3(S[0]) + ', ' + f3(S[1]) + '), modulo ' + f3(s) + '. Controllo: |A + B|² = A² + B² + 2AB cos(θA − θB).';
 } else if (tipo === 'vrot') {
  var v = [U.rnd(-5, 5) || 3, U.rnd(-5, 5) || 2], phi = U.pick([30, 45, 60, 90, 120, 135, 150, 180, -30, -45, -90]), r = ruota(v, phi);
  var o3 = U.opzioniNum(r[0], [ruota(v, -phi)[0], v[0] * Math.cos(phi * PI / 180) - v[1] * Math.sin(phi * PI / 180), r[1], v[0]], '');
  e.tool = 'vrot'; e.opz = o3.opz; e.ok = o3.ok; e.A = v; e.phi = phi; e.atteso = r[0];
  e.testo = 'A = (' + f3(v[0]) + ', ' + f3(v[1]) + '). Si ruotano gli assi di φ = ' + f3(phi) + '° (antiorario se positivo). Quanto vale A′x?';
  e.sol = 'A′x = Ax cos φ + Ay sin φ = ' + f3(r[0]) + '; A′y = −Ax sin φ + Ay cos φ = ' + f3(r[1]) + '. Il modulo resta ' + f3(modulo(v)) + '.';
 }
 return e;
}

/* ================= Eulero ================= */
function eulero(acc, x0, v0, dt, n) { // acc(x, v) ; restituisce le liste
 var X = [x0], V = [v0], x = x0, v = v0;
 for (var i = 0; i < n; i++) { var a = acc(x, v); x = x + v * dt; v = v + a * dt; X.push(x); V.push(v); }
 return { x: X, v: V };
}
var MODELLI = {
 viscoso: { nome: 'a = −kv', par: { v0: 10, k: 1 }, acc: function (p) { return function (x, v) { return -p.k * v; }; }, esatto: function (p, t) { return [p.v0 / p.k * (1 - Math.exp(-p.k * t)), p.v0 * Math.exp(-p.k * t)]; }, x0: function () { return 0; }, v0: function (p) { return p.v0; } },
 molla: { nome: 'a = −ω²x', par: { x0: 1, w: 2 }, acc: function (p) { return function (x) { return -p.w * p.w * x; }; }, esatto: function (p, t) { return [p.x0 * Math.cos(p.w * t), -p.x0 * p.w * Math.sin(p.w * t)]; }, x0: function (p) { return p.x0; }, v0: function () { return 0; } }
};
function genEulero(tipo) {
 var v0 = U.rnd(4, 20), k = U.pick([0.2, 0.25, 0.5, 1]), dt = U.pick([0.1, 0.2, 0.25, 0.5]), n = U.rnd(2, 4);
 if (k * dt >= 1) dt = 0.1;
 var vE = v0 * Math.pow(1 - k * dt, n), vX = v0 * Math.exp(-k * n * dt);
 var o = U.opzioniNum(vE, [vX, v0 * Math.pow(1 + k * dt, n), v0 * (1 - n * k * dt * dt), v0 * Math.pow(1 - k * dt, n + 1)], 'm/s');
 return { tipo: tipo, tool: 'eerr', opz: o.opz, ok: o.ok, atteso: vE, v0: v0, k: k, dt: dt, n: n,
  testo: 'a = −kv con k = ' + f3(k) + ' s⁻¹, v₀ = ' + v0 + ' m/s. Con Eulero (v ← v + aΔt) e Δt = ' + f3(dt) + ' s, quanto vale v dopo ' + n + ' passi?',
  sol: 'Ogni passo moltiplica v per (1 − kΔt) = ' + f3(1 - k * dt) + ': v = v₀(1 − kΔt)^' + n + ' = ' + f3(vE) + ' m/s. La soluzione esatta in t = ' + f3(n * dt) + ' s è ' + f3(vX) + ' m/s.' };
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'moto', title: 'Grafici x(t), v(t), a(t) collegati', units: ['c2-4', 'c2-1', 'c2-2', 'c2-3'], largo: true, desc: 'Disegna v(t) con il mouse e guarda muoversi il corpo e gli altri due grafici: l’area sotto v è lo spostamento.' },
 { id: 'vettori', title: 'Vettori: componenti, somma, assi ruotati', units: ['c1-3', 'c1-4'], largo: true, desc: 'Tira le punte di A e B, gira gli assi: componenti in fila, modulo della somma, angolo con il quadrante giusto.' },
 { id: 'eulero', title: 'Metodo di Eulero contro la soluzione esatta', units: ['c2-6'], largo: true, desc: 'Il moto calcolato a passi accanto a quello vero: tangente per v, rettangoli per x, errore che cala con Δt.' },
 // nascosti: rimettono "da rivedere" l'argomento giusto quando una domanda è sbagliata
 { id: 'mdx', title: 'Spostamento come area sotto v', units: ['c2-4'], nascosto: true },
 { id: 'mdist', title: 'Distanza percorsa', units: ['c2-1'], nascosto: true },
 { id: 'mvzero', title: 'Inversione del moto', units: ['c2-3'], nascosto: true },
 { id: 'vang', title: 'Direzione con atan2', units: ['c1-3'], nascosto: true },
 { id: 'vsom', title: 'Somma di vettori', units: ['c1-3'], nascosto: true },
 { id: 'vrot', title: 'Rotazione degli assi', units: ['c1-4'], nascosto: true },
 { id: 'eerr', title: 'Passi di Eulero', units: ['c2-6'], nascosto: true }
];
g.AtlasFisB1 = {
 version: '2.0', tools: TOOLS,
 mount: function (el, opts) { g.FisLab.apri(el, opts, 1, TOOLS); },
 _core: { legge: legge, PRESET: PRESET, spostamento: spostamento, distanza: distanza, genMoto: genMoto, polare: polare, angolo: angolo, ruota: ruota, modulo: modulo, genVettori: genVettori, eulero: eulero, MODELLI: MODELLI, genEulero: genEulero, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB1;
})(typeof window !== 'undefined' ? window : globalThis);
