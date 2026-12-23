/* Fisica · Blocco 1 · Laboratori: (1) grafici x(t), v(t), a(t) collegati per cinque leggi del moto rettilineo, con spostamento e
 * distanza percorsa su un intervallo (area sotto v e sotto |v|); (2) vettori nel piano: componenti, quadrante (atan2), somma e
 * differenza, rotazione degli assi; (3) metodo di Eulero confrontato con la soluzione esatta.
 * Calcoli: formule esatte delle leggi orarie (appunti p. 6–7) e zeri di v trovati in forma chiusa; la distanza percorsa somma
 * |Δx| tra gli zeri di v. I test (tests/atlante_fisica_b1_test.js) li ricontrollano con integrazione numerica indipendente.
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b1-<tool>-<n>', ok). */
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

/* ================= interfaccia ================= */
var h = U.h, COL = U.COL;
function toolMoto(el, opts) {
 var st = U.nuovoStato(); st.id = 'tratti'; st.par = JSON.parse(JSON.stringify(PRESET.tratti)); st.t = 0; st.fin = [0, 0];
 var sel = U.selettore(Object.keys(PRESET).map(function (k) { return [k, legge(k, PRESET[k]).nome]; }), st.id, function (v) { st.id = v; st.par = JSON.parse(JSON.stringify(PRESET[v])); st.ex = null; costruisciCursori(); upd(); });
 var boxC = h('div', {}), cx = h('canvas', { class: 'basso' }), cv = h('canvas', { class: 'basso' }), ca = h('canvas', { class: 'basso' });
 var cT = U.cursore('istante t', 0, 1, 0.01, 0, 's', function (v) { st.t = v; upd(); });
 var cW1 = U.cursore('intervallo da', 0, 1, 0.01, 0, 's', function (v) { st.fin[0] = v; upd(); });
 var cW2 = U.cursore('intervallo a', 0, 1, 0.01, 0, 's', function (v) { st.fin[1] = v; upd(); });
 function costruisciCursori() {
  boxC.innerHTML = '';
  CURSORI[st.id].forEach(function (c) { boxC.appendChild(U.cursore(c[1], c[2], c[3], c[4], st.par[c[0]], '', function (v) { st.par[c[0]] = v; st.ex = null; upd(); })); });
 }
 var pista = h('canvas', { style: 'aspect-ratio:9/1;min-height:58px' });
 var an = U.animazione(st, function () { return L().T; }, function () { upd(); }, { senzaCursore: true, da: function () { return st.t; } });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'legge' }), sel]), boxC, cT, an, pista, cW1, cW2,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.x + '"></span>x(t) · <span class="leg" style="background:' + COL.s + '"></span>distanza s(t) da 0 · <span class="leg" style="background:' + COL.v + '"></span>v(t), area = Δx sull\'intervallo · <span class="leg" style="background:' + COL.a + '"></span>a(t)' }),
  h('div', { class: 'nt', text: 'x(t)' }), cx, h('div', { class: 'nt', text: 'v(t)' }), cv, h('div', { class: 'nt', text: 'a(t)' }), ca];
 var UI = U.struttura(el, 'Moto rettilineo: x(t), v(t), a(t) collegati', sx, [['mdx', 'Spostamento su un intervallo'], ['mdist', 'Distanza percorsa'], ['mvzero', 'Quando si inverte']], nuova);
 var esito = U.esitoFn('b1', st, opts);
 function L() { return legge(st.id, st.par); }
 function upd() {
  var Lg = L(), T = Lg.T, cop = !!(st.ex && !st.esito), ta = an.tempo(cop); if (ta !== null) st.t = ta;
  [cT, cW1, cW2].forEach(function (c) { c.input.max = T; c.input.step = T / 400; });
  if (st.ex && st.ex.t1 !== undefined) { st.fin = [st.ex.t1, st.ex.t2]; }
  st.t = Math.min(st.t, T); st.fin = [Math.min(st.fin[0], T), Math.min(Math.max(st.fin[1], st.fin[0]), T)];
  if (st.fin[1] === 0 && st.fin[0] === 0) st.fin = [0, T / 2];
  cT.set(st.t); cW1.set(st.fin[0]); cW2.set(st.fin[1]);
  var X = U.campiona(Lg.x, 0, T, 400), V = U.campiona(Lg.v, 0, T, 400), A = U.campiona(Lg.a, 0, T, 400), S = U.campiona(function (t) { return distanza(Lg, 0, t); }, 0, T, 200);
  var t = st.t, w = st.fin;
  var dpr = g.devicePixelRatio || 1, W = pista.clientWidth || 600, H = pista.clientHeight || 60; pista.width = W * dpr; pista.height = H * dpr; var p = pista.getContext('2d'); p.setTransform(dpr, 0, 0, dpr, 0, 0);
  var xa = Math.min.apply(null, X.y), xb = Math.max.apply(null, X.y), sx1 = (W - 60) / Math.max(xb - xa, 1e-9), P = function (x) { return 30 + (x - xa) * sx1; }, vm = Math.max.apply(null, V.y.map(Math.abs).concat([1e-9])), yb = H * 0.62;
  p.strokeStyle = 'rgba(255,255,255,0.45)'; p.beginPath(); p.moveTo(10, yb); p.lineTo(W - 10, yb); p.stroke(); p.font = '11px system-ui,sans-serif'; p.fillStyle = 'rgba(255,255,255,0.65)';
  [xa, xb].concat(xa < 0 && xb > 0 && P(0) > 80 && P(0) < W - 80 ? [0] : []).forEach(function (x) { p.fillRect(P(x) - 0.5, yb - 4, 1, 8); var s = f3(x) + ' m'; p.fillText(s, Math.max(4, Math.min(W - p.measureText(s).width - 4, P(x) - p.measureText(s).width / 2)), yb + 18); });
  if (!cop) { var xp = P(Lg.x(t)), vv = Lg.v(t) / vm * 60; p.fillStyle = COL.x; p.beginPath(); p.arc(xp, yb, 7, 0, 2 * PI); p.fill(); if (Math.abs(vv) > 2) U.freccia(p, xp, yb - 14, xp + vv, yb - 14, COL.v, 2.2, 'v'); }
  U.grafico(cx, [{ x: X.x, y: X.y, col: COL.x }, { x: S.x, y: S.y, col: COL.s, tratt: true, larg: 1.6 }], { xlab: 't (s)', ylab: 'x (m)', punti: cop ? [] : [{ x: t, y: Lg.x(t), col: COL.x }], vert: [{ x: t }] });
  U.grafico(cv, [{ x: V.x, y: V.y, col: COL.v, area: COL.area, da: w[0], a: w[1] }], { xlab: 't (s)', ylab: 'v (m/s)', punti: cop ? [] : [{ x: t, y: Lg.v(t), col: COL.v }], vert: [{ x: w[0], col: COL.s }, { x: w[1], col: COL.s }, { x: t }] });
  U.grafico(ca, [{ x: A.x, y: A.y, col: COL.a }], { xlab: 't (s)', ylab: 'a (m/s²)', punti: cop ? [] : [{ x: t, y: Lg.a(t), col: COL.a }], vert: [{ x: t }] });
  UI.kv.innerHTML = U.kvHtml([['legge', Lg.descr], ['in t = ' + f3(t) + ' s', 'x = ' + f3(Lg.x(t)) + ' m · v = ' + f3(Lg.v(t)) + ' m/s · a = ' + f3(Lg.a(t)) + ' m/s²'],
   ['intervallo', f3(w[0]) + ' → ' + f3(w[1]) + ' s'], ['Δx (area di v)', f3(spostamento(Lg, w[0], w[1])) + ' m'], ['distanza (area di |v|)', f3(distanza(Lg, w[0], w[1])) + ' m'],
   ['v media / rapidità media', w[1] > w[0] ? f3(spostamento(Lg, w[0], w[1]) / (w[1] - w[0])) + ' m/s · ' + f3(distanza(Lg, w[0], w[1]) / (w[1] - w[0])) + ' m/s' : '—'],
   ['v = 0 in', Lg.zeriV(0, T * 1.0001).map(function (z) { return f3(z) + ' s'; }).join(', ') || 'mai (nell\'intervallo mostrato)']]);
  if (st.anim) return;
  UI.dati.classList.toggle('veil', cop);
  U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) {
  var e = null;
  for (var i = 0; i < 40 && !e; i++) {
   if (tp === 'mvzero' && !legge(st.id, st.par).zeriV(0, legge(st.id, st.par).T * 1.0001).length) { st.id = U.pick(['verticale', 'lineare', 'at']); st.par = JSON.parse(JSON.stringify(PRESET[st.id])); sel.value = st.id; costruisciCursori(); }
   e = genMoto(tp, L()); if (e && e.opz && e.opz.length < 3) e = null;
  }
  st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd();
 }
 costruisciCursori(); upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

function toolVettori(el, opts) {
 var st = U.nuovoStato(); st.mA = 4; st.tA = 30; st.mB = 3; st.tB = 120; st.phi = 0; st.diff = false;
 var cv = h('canvas', { class: 'quad' }), chk = h('input', { type: 'checkbox' });
 chk.onchange = function () { st.diff = chk.checked; upd(); };
 var cur = [U.cursore('|A|', 0, 6, 0.1, st.mA, '', function (v) { st.mA = v; upd(); }), U.cursore('θA (°)', 0, 359, 1, st.tA, '°', function (v) { st.tA = v; upd(); }),
  U.cursore('|B|', 0, 6, 0.1, st.mB, '', function (v) { st.mB = v; upd(); }), U.cursore('θB (°)', 0, 359, 1, st.tB, '°', function (v) { st.tB = v; upd(); }),
  U.cursore('assi ruotati φ', -180, 180, 1, 0, '°', function (v) { st.phi = v; upd(); })];
 var sx = [cv].concat(cur).concat([h('div', { class: 'riga' }, [chk, h('span', { text: 'mostra anche A − B' })]),
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.x + '"></span>A · <span class="leg" style="background:' + COL.v + '"></span>B · <span class="leg" style="background:' + COL.s + '"></span>A + B · <span class="leg" style="background:' + COL.ex + '"></span>A − B · tratteggio: assi x′, y′ ruotati di φ' })]);
 var UI = U.struttura(el, 'Vettori: componenti, somma, rotazione degli assi', sx, [['vang', 'Angolo con atan2'], ['vsom', 'Modulo della somma'], ['vrot', 'Componenti negli assi ruotati']], nuova);
 var esito = U.esitoFn('b1', st, opts);
 function disegna(A, B) {
  var dpr = g.devicePixelRatio || 1, W = cv.clientWidth || 400, H = cv.clientHeight || 400; cv.width = W * dpr; cv.height = H * dpr;
  var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  var R = 12, s = Math.min(W, H) / (2 * R) * 0.95, ox = W / 2, oy = H / 2;
  function P(v) { return [ox + v[0] * s, oy - v[1] * s]; }
  c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 1;
  for (var k = -R; k <= R; k++) { c.beginPath(); c.moveTo(P([k, -R])[0], 0); c.lineTo(P([k, -R])[0], H); c.stroke(); c.beginPath(); c.moveTo(0, P([0, k])[1]); c.lineTo(W, P([0, k])[1]); c.stroke(); }
  c.strokeStyle = COL.gr; c.beginPath(); c.moveTo(0, oy); c.lineTo(W, oy); c.moveTo(ox, 0); c.lineTo(ox, H); c.stroke();
  if (st.phi) { var e1 = polare(R, st.phi), e2 = polare(R, st.phi + 90); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(192,132,252,0.7)'; c.beginPath(); c.moveTo.apply(c, P([-e1[0], -e1[1]])); c.lineTo.apply(c, P(e1)); c.moveTo.apply(c, P([-e2[0], -e2[1]])); c.lineTo.apply(c, P(e2)); c.stroke(); c.setLineDash([]); c.fillStyle = COL.ex; c.fillText('x′', P(polare(R * 0.9, st.phi))[0] + 4, P(polare(R * 0.9, st.phi))[1]); c.fillText('y′', P(polare(R * 0.9, st.phi + 90))[0] + 4, P(polare(R * 0.9, st.phi + 90))[1]); }
  var o = P([0, 0]);
  U.freccia(c, o[0], o[1], P(A)[0], P(A)[1], COL.x, 3, 'A');
  U.freccia(c, P(A)[0], P(A)[1], P([A[0] + B[0], A[1] + B[1]])[0], P([A[0] + B[0], A[1] + B[1]])[1], COL.v, 2.5, 'B');
  U.freccia(c, o[0], o[1], P([A[0] + B[0], A[1] + B[1]])[0], P([A[0] + B[0], A[1] + B[1]])[1], COL.s, 3, 'A + B');
  if (st.diff) U.freccia(c, o[0], o[1], P([A[0] - B[0], A[1] - B[1]])[0], P([A[0] - B[0], A[1] - B[1]])[1], COL.ex, 2.5, 'A − B');
 }
 function upd() {
  var cop = !!(st.ex && !st.esito), A = polare(st.mA, st.tA), B = polare(st.mB, st.tB);
  if (st.ex && st.ex.A) { A = st.ex.A; B = st.ex.B || [0, 0]; }
  if (st.ex && st.ex.phi !== undefined) { st.phi = st.ex.phi; cur[4].set(st.phi); }
  var S = [A[0] + B[0], A[1] + B[1]], Ar = ruota(A, st.phi), Br = ruota(B, st.phi);
  disegna(A, B);
  UI.kv.innerHTML = U.kvHtml([['A', '(' + f3(A[0]) + ', ' + f3(A[1]) + '), |A| = ' + f3(modulo(A)) + ', θ = ' + f3(angolo(A)) + '°'], ['B', '(' + f3(B[0]) + ', ' + f3(B[1]) + '), |B| = ' + f3(modulo(B)) + ', θ = ' + f3(angolo(B)) + '°'],
   ['A + B', '(' + f3(S[0]) + ', ' + f3(S[1]) + '), |A + B| = ' + f3(modulo(S)) + ', θ = ' + f3(angolo(S)) + '°'], ['A − B', '(' + f3(A[0] - B[0]) + ', ' + f3(A[1] - B[1]) + '), |A − B| = ' + f3(Math.hypot(A[0] - B[0], A[1] - B[1]))],
   ['limiti', '||A| − |B|| = ' + f3(Math.abs(modulo(A) - modulo(B))) + ' ≤ |A + B| ≤ ' + f3(modulo(A) + modulo(B))],
   ['assi ruotati di ' + f3(st.phi) + '°', 'A′ = (' + f3(Ar[0]) + ', ' + f3(Ar[1]) + '), B′ = (' + f3(Br[0]) + ', ' + f3(Br[1]) + '); |A′| = ' + f3(modulo(Ar))]]);
  UI.dati.classList.toggle('veil', cop);
  U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { st.ex = genVettori(tp); st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 upd();
}

function toolEulero(el, opts) {
 var st = U.nuovoStato(); st.mod = 'viscoso'; st.dt = 0.25; st.T = 4; st.par = JSON.parse(JSON.stringify(MODELLI.viscoso.par));
 var cv = h('canvas', { class: 'basso' });
 var sel = U.selettore([['viscoso', 'a = −kv (v₀ = 10 m/s, k = 1 s⁻¹)'], ['molla', 'a = −ω²x (x₀ = 1 m, ω = 2 s⁻¹)']], st.mod, function (v) { st.mod = v; st.par = JSON.parse(JSON.stringify(MODELLI[v].par)); upd(); });
 var cdt = U.cursore('passo Δt', 0.01, 0.5, 0.01, st.dt, 's', function (v) { st.dt = v; upd(); });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'modello' }), sel]), cdt, cv, h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.x + '"></span>x esatta · <span class="leg" style="background:' + COL.no + '"></span>x con Eulero (x ← x + vΔt, v ← v + aΔt)' })];
 var UI = U.struttura(el, 'Metodo di Eulero contro la soluzione esatta', sx, [['eerr', 'Eulero a mano: v dopo n passi']], nuova);
 var esito = U.esitoFn('b1', st, opts);
 function calcola(dt) { var M = MODELLI[st.mod], n = Math.round(st.T / dt), E = eulero(M.acc(st.par), M.x0(st.par), M.v0(st.par), dt, n); return { n: n, E: E, ex: M.esatto(st.par, n * dt) }; }
 function upd() {
  var cop = !!(st.ex && !st.esito), M = MODELLI[st.mod], R = calcola(st.dt), R2 = calcola(st.dt / 2), tt = [];
  for (var i = 0; i <= R.n; i++) tt.push(i * st.dt);
  var X = U.campiona(function (t) { return M.esatto(st.par, t)[0]; }, 0, st.T, 300);
  U.grafico(cv, [{ x: X.x, y: X.y, col: COL.x }, { x: tt, y: R.E.x, col: COL.no, larg: 1.8 }], { xlab: 't (s)', ylab: 'x (m)', punti: R.n <= 60 ? tt.map(function (t, i) { return { x: t, y: R.E.x[i], col: COL.no }; }) : [] });
  var e1 = Math.abs(R.E.x[R.n] - R.ex[0]), e2 = Math.abs(R2.E.x[R2.n] - R2.ex[0]);
  UI.kv.innerHTML = U.kvHtml([['passi', R.n + ' da Δt = ' + f3(st.dt) + ' s fino a t = ' + f3(R.n * st.dt) + ' s'], ['x esatta in fondo', f3(R.ex[0]) + ' m'], ['x con Eulero', f3(R.E.x[R.n]) + ' m (errore ' + f3(e1) + ' m)'],
   ['con Δt/2', 'errore ' + f3(e2) + ' m: rapporto ' + f3(e1 / e2) + ' (metodo del 1° ordine: circa 2)']]);
  UI.dati.classList.toggle('veil', cop);
  U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { st.ex = genEulero(tp); st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 upd();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'moto', title: 'Grafici x(t), v(t), a(t) collegati', units: ['c2-4', 'c2-1', 'c2-2', 'c2-3'] },
 { id: 'vettori', title: 'Vettori: componenti, somma, assi ruotati', units: ['c1-3', 'c1-4'] },
 { id: 'eulero', title: 'Metodo di Eulero contro la soluzione esatta', units: ['c2-6'] },
 // nascosti: rimettono "da rivedere" l'argomento giusto quando una domanda è sbagliata
 { id: 'mdx', title: 'Spostamento come area sotto v', units: ['c2-4'], nascosto: true },
 { id: 'mdist', title: 'Distanza percorsa', units: ['c2-1'], nascosto: true },
 { id: 'mvzero', title: 'Inversione del moto', units: ['c2-3'], nascosto: true },
 { id: 'vang', title: 'Direzione con atan2', units: ['c1-3'], nascosto: true },
 { id: 'vsom', title: 'Somma di vettori', units: ['c1-3'], nascosto: true },
 { id: 'vrot', title: 'Rotazione degli assi', units: ['c1-4'], nascosto: true },
 { id: 'eerr', title: 'Passi di Eulero', units: ['c2-6'], nascosto: true }
];
var FN = { moto: toolMoto, vettori: toolVettori, eulero: toolEulero };
g.AtlasFisB1 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = FN[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  ['moto', 'vettori', 'eulero'].forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); });
 },
 _core: { legge: legge, PRESET: PRESET, spostamento: spostamento, distanza: distanza, genMoto: genMoto, polare: polare, angolo: angolo, ruota: ruota, modulo: modulo, genVettori: genVettori, eulero: eulero, MODELLI: MODELLI, genEulero: genEulero, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB1;
})(typeof window !== 'undefined' ? window : globalThis);
