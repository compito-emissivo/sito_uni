/* Fisica · Blocco 5 · Calcoli e domande dei laboratori (figure e comandi stanno in lab_energia.js, lab_pendolo.js, lab_molla.js, lab_potenza.js, su core/lab.js): (1) diagramma dell'energia potenziale (doppia buca e buca di Morse): zone permesse, punti
 * d'inversione, equilibri e piccole oscillazioni; (2) pendolo lasciato da fermo o lanciato dal basso: velocità e tensione in
 * funzione dell'angolo, giro completo e punto in cui il filo si allenta; (3) molla con attrito (scheda cap. 6 es. 6): punti
 * d'inversione e punto in cui si ferma; (4) motore a potenza costante: v(t), F(t) e strada percorsa (locomotiva
 * dell'08/06/2023, trattore della scheda cap. 6 es. 7).
 * Calcoli in forma chiusa; i test (tests/atlante_fisica_b5_test.js) li ricontrollano con integrazione numerica delle equazioni
 * del moto e ricerche di zeri scritte a parte.
 * Domande "Prevedi": gen… dà testo, opzioni, parametri della figura e strumento (anche nascosto) a cui va l'esito 'atlas-b5-<tool>-<n>'. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../core/ui.js') : null);
var PI = Math.PI, GR = 9.81, RAD = PI / 180, f3 = function (x) { return N.fmt(x, 3); };

/* ================= energia potenziale ================= */
/* p = {pot: 'doppia'|'morse', U0 (J), a (m), m (kg), E (J)}
 * doppia: U = U0((x/a)⁴ − 2(x/a)²), minimi in ±a (U = −U0), massimo in 0 (U = 0)
 * morse:  U = U0((1 − e^(−(x − 1)/a))² − 1), minimo in x = 1 m (U = −U0), U → 0 per x → ∞ */
function potenziale(p) {
 if (p.pot === 'doppia') {
  var U = function (x) { var s = x / p.a; return p.U0 * (s * s * s * s - 2 * s * s); };
  var F = function (x) { var s = x / p.a; return -p.U0 * (4 * s * s * s - 4 * s) / p.a; };
  return { U: U, F: F, eq: [{ x: -p.a, stabile: true }, { x: 0, stabile: false }, { x: p.a, stabile: true }], Umin: -p.U0, k: 8 * p.U0 / (p.a * p.a), xmin: p.a, da: -2.2 * p.a, a: 2.2 * p.a };
 }
 var Um = function (x) { var e = Math.exp(-(x - 1) / p.a); return p.U0 * ((1 - e) * (1 - e) - 1); };
 var Fm = function (x) { var e = Math.exp(-(x - 1) / p.a); return -2 * p.U0 * (1 - e) * e / p.a; };
 return { U: Um, F: Fm, eq: [{ x: 1, stabile: true }], Umin: -p.U0, k: 2 * p.U0 / (p.a * p.a), xmin: 1, da: Math.max(0, 1 - 1.2 * p.a), a: 1 + 6 * p.a };
}
/* punti d'inversione del moto che passa per il minimo di destra (x = a o x = 1): [sinistro, destro]; destro = Infinity se libero */
function inversioni(p) {
 var r = (p.E + p.U0) / p.U0; // = 1 + E/U0
 if (r < 0) return null;
 if (p.pot === 'doppia') {
  var q = Math.sqrt(r), est = p.a * Math.sqrt(1 + q);
  if (p.E < 0) return [p.a * Math.sqrt(1 - q), est];
  return [-est, est];
 }
 var s = Math.sqrt(r), sx = 1 - p.a * Math.log(1 + s);
 return [sx, p.E < 0 ? 1 - p.a * Math.log(1 - s) : Infinity];
}
function genEnergia(tipo) {
 var e = { tipo: tipo, tool: tipo }, pot = tipo === 'einv' ? 'doppia' : U.pick(['doppia', 'morse']);
 var U0 = U.rnd(1, 20) / 2, a = U.rnd(2, 15) / 10, m = U.rnd(1, 20) / 10, P = { pot: pot, U0: U0, a: a, m: m, E: 0 }, nomeU = pot === 'doppia' ? 'U(x) = U₀((x/a)⁴ − 2(x/a)²)' : 'U(x) = U₀((1 − e^(−(x − 1 m)/a))² − 1)';
 var dati = 'Un corpo di ' + f3(m) + ' kg si muove lungo x con ' + nomeU + ', U₀ = ' + f3(U0) + ' J, a = ' + f3(a) + ' m. ';
 if (tipo === 'einv') {
  var E = Math.round(U0 * U.rnd(2, 30) / 10 * 10) / 10; P.E = E; var r = 1 + E / U0, xs = a * Math.sqrt(1 + Math.sqrt(r));
  var o = U.opzioniNum(xs, [a * Math.sqrt(r), a * Math.sqrt(2), a * Math.pow(r, 0.25), a * Math.sqrt(1 + r), a * (1 + Math.sqrt(r)) / 2], 'm');
  e.par = P; e.opz = o.opz; e.ok = o.ok; e.atteso = xs;
  e.testo = dati + 'L\'energia meccanica vale E = ' + f3(E) + ' J. Fin dove arriva il corpo verso le x positive?';
  e.sol = 'Punto d\'inversione: U(x) = E. Con s = (x/a)²: s² − 2s = E/U₀ ⇒ s = 1 + √(1 + E/U₀) ⇒ x = a√(1 + √(1 + E/U₀)) = ' + f3(xs) + ' m. Con E > 0 il corpo supera il massimo in 0 e va da −x a +x.';
 } else if (tipo === 'eomega') {
  P.E = -U0 * 0.9; var Pt = potenziale(P), w = Math.sqrt(Pt.k / m);
  var o2 = U.opzioniNum(w, [Math.sqrt(U0 / (m * a * a)), Math.sqrt(Pt.k / (2 * m)), Pt.k / m, Math.sqrt(4 * Pt.k / m), Math.sqrt(Pt.k * m)], 'rad/s');
  e.par = P; e.opz = o2.opz; e.ok = o2.ok; e.atteso = w;
  e.testo = dati + 'Con che pulsazione oscilla, per piccole ampiezze, attorno al minimo in x = ' + f3(Pt.xmin) + ' m?';
  e.sol = 'Vicino al minimo U ≈ U_min + ½U″(x − x₀)²: k_eff = U″ = ' + (pot === 'doppia' ? '8U₀/a²' : '2U₀/a²') + ' = ' + f3(Pt.k) + ' N/m ⇒ ω = √(U″/m) = ' + f3(w) + ' rad/s.';
 } else {
  var E3 = Math.round(-U0 * U.rnd(1, 9) / 10 * 100) / 100; P.E = E3; var v = Math.sqrt(2 * (E3 + U0) / m);
  var o3 = U.opzioniNum(v, [Math.sqrt((E3 + U0) / m), 2 * (E3 + U0) / m, Math.sqrt(2 * U0 / m), Math.sqrt(2 * Math.abs(E3) / m)], 'm/s');
  e.par = P; e.opz = o3.opz; e.ok = o3.ok; e.atteso = v;
  e.testo = dati + 'L\'energia meccanica vale E = ' + f3(E3) + ' J. Con che velocità passa per il minimo di U?';
  e.sol = 'Nel minimo U = −U₀ = ' + f3(-U0) + ' J, quindi K = E − U_min = ' + f3(E3 + U0) + ' J ⇒ v = √(2K/m) = ' + f3(v) + ' m/s.';
 }
 return e;
}

/* moto nella buca: parte da fermo dal punto d'inversione di sinistra, x″ = F(x)/m; dura 3 piccole oscillazioni (o finché esce dal grafico) */
function motoBuca(p) {
 var I = inversioni(p); if (!I || p.E + p.U0 < 1e-9) return null;
 var Pt = potenziale(p), T0 = 2 * PI * Math.sqrt(p.m / Pt.k), S = N.rk4(function (t, y) { return [y[1], Pt.F(y[0]) / p.m]; }, [I[0], 0], 0, 3 * T0, 4000), n = S.t.length;
 for (var i = 0; i < n; i++) if (S.y[i][0] > Pt.a) { n = i; break; }
 return { T: S.t[n - 1], f: U.interpola(S.t.slice(0, n), S.y.slice(0, n)) };
}

/* ================= pendolo ================= */
/* p = {modo: 'lasciato'|'lanciato', L (m), m (kg), th0 (° da cui parte, se lasciato), v0 (m/s in basso, se lanciato)}; θ dal basso */
function pendolo(p) {
 var v02 = p.modo === 'lasciato' ? 2 * GR * p.L * (1 - Math.cos(p.th0 * RAD)) : p.v0 * p.v0;
 var v2 = function (th) { return v02 - 2 * GR * p.L * (1 - Math.cos(th)); };
 var T = function (th) { return p.m * (v2(th) / p.L + GR * Math.cos(th)); };
 var r = { v02: v02, v2: v2, T: T, vBasso: Math.sqrt(v02), TBasso: p.m * (v02 / p.L + GR), vGiro: Math.sqrt(5 * GR * p.L) };
 if (v02 >= 5 * GR * p.L) { r.esito = 'giro'; r.thMax = PI; }
 else if (v02 <= 2 * GR * p.L) { r.esito = 'oscilla'; r.thMax = Math.acos(1 - v02 / (2 * GR * p.L)); }
 else { r.esito = 'allenta'; r.thMax = Math.acos((2 * GR * p.L - v02) / (3 * GR * p.L)); r.vStacco = Math.sqrt(v2(r.thMax)); }
 return r;
}
/* moto del pendolo: finché il filo è teso θ″ = −(g/L) sin θ; se si allenta, volo da proiettile finché il filo torna teso.
 * Restituisce { T, f(t) → [x, y (verso l'alto, dal perno), teso (1 o 0)], tStacco } */
function motoPendolo(p) {
 var R = pendolo(p), L = p.L, T0 = 2 * PI * Math.sqrt(L / GR), der = function (t, y) { return [y[1], -GR / L * Math.sin(y[0])]; }, y0 = p.modo === 'lasciato' ? [p.th0 * RAD, 0] : [0, p.v0 / L];
 var pos = function (y) { return [L * Math.sin(y[0]), -L * Math.cos(y[0]), 1]; }, dur = R.esito === 'giro' ? 2 * T0 : 2.5 * T0;
 if (R.esito !== 'allenta') { var S = N.rk4(der, y0, 0, dur, 4000); return { T: dur, f: U.interpola(S.t, S.y.map(pos)), tStacco: null }; }
 var E = N.rk4Evento(der, y0, 0, T0 / 2000, function (t, y) { return y[0] >= R.thMax; }, 3 * T0), A = N.rk4(der, y0, 0, E.t, 2000), t = A.t.slice(), Y = A.y.map(pos);
 var a = pos(E.y), vx = L * E.y[1] * Math.cos(E.y[0]), vy = L * E.y[1] * Math.sin(E.y[0]), volo = function (s) { return [a[0] + vx * s, a[1] + vy * s - 0.5 * GR * s * s, 0]; };
 for (var i = 1; i <= 4000; i++) { var s = i * T0 / 2000, q = volo(s); if (i > 5 && Math.hypot(q[0], q[1]) >= L) break; t.push(E.t + s); Y.push(q); }
 return { T: t[t.length - 1], f: U.interpola(t, Y), tStacco: E.t };
}
function genPendolo(tipo) {
 var e = { tipo: tipo, tool: tipo }, L = U.rnd(3, 30) / 10, m = U.rnd(1, 20) / 10, th0 = U.rnd(2, 18) * 5;
 if (tipo === 'pvel' || tipo === 'pten') {
  var P = { modo: 'lasciato', L: L, m: m, th0: th0, v0: 0 }, R = pendolo(P), c = Math.cos(th0 * RAD);
  var dati = 'Un pendolo (filo lungo ' + f3(L) + ' m, massa ' + f3(m) + ' kg) viene lasciato da fermo con il filo a ' + th0 + '° dalla verticale. ';
  e.par = P;
  if (tipo === 'pvel') {
   var o = U.opzioniNum(R.vBasso, [Math.sqrt(GR * L * (1 - c)), Math.sqrt(2 * GR * L * c), Math.sqrt(2 * GR * L), Math.sqrt(2 * GR * L * Math.sin(th0 * RAD)), 2 * GR * L * (1 - c)], 'm/s');
   e.opz = o.opz; e.ok = o.ok; e.atteso = R.vBasso; e.testo = dati + 'Con che velocità passa nel punto più basso?';
   e.sol = 'La tensione è perpendicolare alla velocità e non compie lavoro: ½mv² = mgL(1 − cos θ₀) ⇒ v = ' + f3(R.vBasso) + ' m/s. Non dipende dalla massa.';
  } else {
   var o2 = U.opzioniNum(R.TBasso, [m * GR, m * GR * (3 - c), m * GR * (2 - c), m * GR * (3 - 2 * c) * c, m * GR * 3 * c], 'N');
   e.opz = o2.opz; e.ok = o2.ok; e.atteso = R.TBasso; e.testo = dati + 'Quanto vale la tensione nel punto più basso?';
   e.sol = 'In basso T − mg = mv²/L con v² = 2gL(1 − cos θ₀) ⇒ T = mg(3 − 2cos θ₀) = ' + f3(R.TBasso) + ' N, più del peso.';
  }
 } else if (tipo === 'pgiro') {
  var vg = Math.sqrt(5 * GR * L);
  var o3 = U.opzioniNum(vg, [Math.sqrt(4 * GR * L), Math.sqrt(GR * L), Math.sqrt(2 * GR * L), Math.sqrt(6 * GR * L), Math.sqrt(3 * GR * L)], 'm/s');
  e.par = { modo: 'lanciato', L: L, m: m, th0: 30, v0: Math.round(vg * 100) / 100 }; e.opz = o3.opz; e.ok = o3.ok; e.atteso = vg;
  e.testo = 'Una massa appesa a un filo lungo ' + f3(L) + ' m riceve in basso una velocità orizzontale. Qual è la velocità minima per un giro completo con il filo teso?';
  e.sol = 'In cima T + mg = mv²/L con T ≥ 0 ⇒ v_cima² ≥ gL. Energia: v₀² = v_cima² + 4gL ≥ 5gL ⇒ v₀ = √(5gL) = ' + f3(vg) + ' m/s. √(4gL) basterebbe con un\'asta rigida, non con un filo.';
 } else {
  var v0 = Math.sqrt(GR * L * (2 + U.rnd(5, 28) / 10)), P4 = { modo: 'lanciato', L: L, m: m, th0: 30, v0: Math.round(v0 * 100) / 100 }; v0 = P4.v0;
  var R4 = pendolo(P4), ang = R4.thMax / RAD, alt = Math.acos(Math.max(-1, Math.min(1, 1 - v0 * v0 / (2 * GR * L)))) / RAD;
  var o4 = U.opzioniNum(ang, [alt, 180 - ang, Math.acos(Math.max(-1, Math.min(1, (2 * GR * L - v0 * v0) / (2 * GR * L)))) / RAD, 90 + ang / 4], '°');
  e.par = P4; e.opz = o4.opz; e.ok = o4.ok; e.atteso = ang;
  e.testo = 'Una massa appesa a un filo lungo ' + f3(L) + ' m riceve in basso una velocità orizzontale di ' + f3(v0) + ' m/s. A che angolo dal basso il filo si allenta?';
  e.sol = 'v₀² = ' + f3(v0 * v0) + ' m²/s² sta tra 2gL e 5gL: la massa supera l\'orizzontale ma non fa il giro. T = m(v²/L + g cos θ) = 0 con v² = v₀² − 2gL(1 − cos θ) ⇒ cos θ = (2gL − v₀²)/(3gL) ⇒ θ = ' + f3(ang) + '°. Da lì la massa vola come un proiettile.';
 }
 return e;
}

/* ================= molla con attrito ================= */
/* p = {k (N/m), m (kg), mu (statico = dinamico), x0 (m, < 0 = molla compressa)}; restituisce i punti d'inversione */
function molla(p) {
 var d = p.mu * p.m * GR / p.k, xs = [p.x0], x = p.x0, guard = 0;
 while (Math.abs(x) > d * (1 + 1e-12) && guard++ < 10000) { x = 2 * Math.sign(x) * d - x; xs.push(x); }
 return { d: d, punti: xs, mezze: xs.length - 1, fine: x, w: Math.sqrt(p.k / p.m) };
}
function leggeMolla(p) { // x(t) a tratti: ogni mezza oscillazione è un coseno attorno a sign(x_n)·d
 var M = molla(p), mezzo = PI / M.w;
 return { M: M, T: M.mezze * mezzo, x: function (t) { var n = Math.min(Math.floor(t / mezzo), M.mezze); if (n >= M.mezze) return M.fine; var xn = M.punti[n], c = Math.sign(xn) * M.d; return c + (xn - c) * Math.cos(M.w * (t - n * mezzo)); } };
}
function genMolla(tipo) {
 var e = { tipo: tipo, tool: tipo }, k = U.rnd(2, 40) * 10, m = U.rnd(1, 10) / 2, mu = U.rnd(1, 6) / 10, d = mu * m * GR / k, P, M;
 for (var i = 0; i < 50; i++) { // frazione lontana da un intero, perché la fine non dipenda da arrotondamenti
  P = { k: k, m: m, mu: mu, x0: -Math.round(d * (U.rnd(25, 140) / 10) * 1000) / 1000 }; M = molla(P);
  var f = Math.abs(P.x0) / d; if (Math.abs(f - Math.round(f)) > 0.08) break;
 }
 var dati = 'Un corpo di ' + f3(m) + ' kg, legato a una parete da una molla con k = ' + k + ' N/m, sta su un piano con μs = μd = ' + f3(mu) + '. Lo si lascia da fermo con la molla compressa di ' + f3(-P.x0 * 100) + ' cm. ';
 e.par = P;
 if (tipo === 'mstop') {
  var fin = M.fine * 100, oo = U.opzioniNum(fin, [0, -fin, P.x0 * 100 + 2 * M.d * 100 * M.mezze, M.d * 100, -M.d * 100, fin + 2 * M.d * 100], 'cm');
  e.opz = oo.opz; e.ok = oo.ok; e.atteso = fin;
  e.testo = dati + 'Dove si ferma? (x > 0: molla allungata, x < 0: compressa)';
  e.sol = 'Ogni mezza oscillazione è un pezzo di moto armonico attorno a ±μmg/k = ±' + f3(M.d * 100) + ' cm (dal lato da cui parte), quindi l\'ampiezza cala di 2μmg/k. Punti d\'inversione: ' + M.punti.map(function (x) { return f3(x * 100); }).join(', ') + ' cm. Si ferma dove |x| ≤ μmg/k: la molla non vince più l\'attrito statico.';
 } else {
  var n = M.mezze, ov = U.opzioniNum(n, [n + 1, n - 1, n * 2, Math.ceil(n / 2), n + 2], '');
  e.opz = ov.opz; e.ok = ov.ok; e.atteso = n;
  e.testo = dati + 'Quante volte si ferma e riparte, cioè quante mezze oscillazioni fa prima di fermarsi del tutto?';
  e.sol = 'L\'ampiezza cala di 2μmg/k = ' + f3(2 * M.d * 100) + ' cm a ogni mezza oscillazione, finché |x| ≤ μmg/k = ' + f3(M.d * 100) + ' cm. Punti d\'inversione: ' + M.punti.map(function (x) { return f3(x * 100); }).join(', ') + ' cm ⇒ ' + n + (n === 1 ? ' mezza oscillazione.' : ' mezze oscillazioni.');
 }
 return e;
}

/* ================= potenza costante ================= */
/* p = {P (W), m (kg), v0 (m/s)}; niente attriti */
function potenza(p) {
 return { v: function (t) { return Math.sqrt(p.v0 * p.v0 + 2 * p.P * t / p.m); }, x: function (t) { var w = p.v0 * p.v0 + 2 * p.P * t / p.m; return p.m / (3 * p.P) * (Math.pow(w, 1.5) - Math.pow(p.v0, 3)); },
  tempo: function (v) { return p.m * (v * v - p.v0 * p.v0) / (2 * p.P); }, strada: function (v) { return p.m * (v * v * v - Math.pow(p.v0, 3)) / (3 * p.P); } };
}
function genPotenza(tipo) {
 var e = { tipo: tipo, tool: tipo }, treno = U.rnd(0, 1) === 1, m = treno ? U.rnd(2, 40) * 5e4 : U.rnd(8, 25) * 100, P = Math.round(m * (treno ? U.rnd(5, 30) / 10 : U.rnd(30, 100)) / 1000) * 1000, v0 = U.rnd(0, 10), v = v0 + U.rnd(5, 25), Pp = { P: P, m: m, v0: v0 }, W = potenza(Pp);
 var dati = 'Un motore a potenza costante P = ' + f3(P / 1000) + ' kW spinge un veicolo di ' + f3(m) + ' kg, senza attriti, partendo da ' + v0 + ' m/s. ';
 e.par = Pp;
 if (tipo === 'ptempo') {
  var tt = W.tempo(v), o = U.opzioniNum(tt, [m * (v - v0) * (v - v0) / (2 * P), m * v * v / (2 * P), m * (v - v0) * v / P, m * (v * v - v0 * v0) / P], 's');
  e.opz = o.opz; e.ok = o.ok; e.atteso = tt; e.testo = dati + 'Quanto tempo impiega ad arrivare a ' + v + ' m/s?';
  e.sol = 'dK/dt = P costante ⇒ ½m(v² − v₀²) = P t ⇒ t = ' + f3(tt) + ' s.';
 } else if (tipo === 'pforza') {
  var F = P / v, o2 = U.opzioniNum(F, [m * (v - v0) / W.tempo(v), P / (v - v0), P * v, P / ((v + v0) / 2)], 'N');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = F; e.testo = dati + 'Quanto vale la forza motrice quando la velocità è ' + v + ' m/s?';
  e.sol = 'P = F v ⇒ F = P/v = ' + f3(F) + ' N. La forza diminuisce mentre il veicolo accelera; ' + f3(m * (v - v0) / W.tempo(v)) + ' N è solo la forza media nel tempo.';
 } else {
  var D = W.strada(v), o3 = U.opzioniNum(D, [(v + v0) / 2 * W.tempo(v), v * W.tempo(v), m * (v * v - v0 * v0) / (2 * P) * v0, m * (v * v * v - Math.pow(v0, 3)) / (2 * P)], 'm');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = D; e.testo = dati + 'Quanta strada fa mentre passa da ' + v0 + ' a ' + v + ' m/s?';
  e.sol = 'Con P = F v = m v² dv/dx: dx = (m/P) v² dv ⇒ D = m(v³ − v₀³)/(3P) = ' + f3(D) + ' m. La velocità media (v₀ + v)/2 varrebbe solo a forza costante.';
 }
 return e;
}

/* rigenera finché la domanda ha 4 opzioni distinte */
function quattro(fn) { return function (tipo) { var e; for (var i = 0; i < 40; i++) { e = fn(tipo); if (e.opz && e.opz.length >= 4) return e; } return e; }; }
genEnergia = quattro(genEnergia); genPendolo = quattro(genPendolo); genMolla = quattro(genMolla); genPotenza = quattro(genPotenza);

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'energia', title: 'Diagramma dell\'energia potenziale', units: ['c7-3'], largo: true, desc: 'Trascina la riga dell’energia o il corpo sulla curva U(x): punti d’inversione, equilibri, forza e moto vero insieme.' },
 { id: 'pendolo', title: 'Pendolo e giro completo', units: ['c7-4', 'c7-2'], largo: true, desc: 'Lascia o lancia la pallina: tensione del filo, energia, giro completo e punto in cui il filo si allenta.' },
 { id: 'molla', title: 'Molla con attrito', units: ['c7-2'], largo: true, desc: 'Tira il blocco e lascialo: dove si inverte, quando si ferma e quanta energia diventa calore.' },
 { id: 'potenza', title: 'Motore a potenza costante', units: ['c6-3'], largo: true, desc: 'Locomotiva, trattore o auto a potenza costante: la forza cala mentre la velocità cresce, F·v resta uguale.' },
 { id: 'einv', title: 'Punto d\'inversione', units: ['c7-3'], nascosto: true },
 { id: 'eomega', title: 'Piccole oscillazioni attorno a un minimo', units: ['c7-3'], nascosto: true },
 { id: 'evel', title: 'Velocità nel minimo di U', units: ['c7-3'], nascosto: true },
 { id: 'pvel', title: 'Velocità del pendolo in basso', units: ['c7-4'], nascosto: true },
 { id: 'pten', title: 'Tensione del pendolo in basso', units: ['c7-4'], nascosto: true },
 { id: 'pgiro', title: 'Velocità per il giro completo', units: ['c7-4'], nascosto: true },
 { id: 'pstacco', title: 'Dove si allenta il filo', units: ['c7-4'], nascosto: true },
 { id: 'mstop', title: 'Dove si ferma la molla con attrito', units: ['c7-2'], nascosto: true },
 { id: 'mnum', title: 'Mezze oscillazioni con attrito', units: ['c7-2'], nascosto: true },
 { id: 'ptempo', title: 'Tempo a potenza costante', units: ['c6-3'], nascosto: true },
 { id: 'pforza', title: 'Forza a potenza costante', units: ['c6-3'], nascosto: true },
 { id: 'pstrada', title: 'Strada a potenza costante', units: ['c6-3'], nascosto: true }
];
g.AtlasFisB5 = {
 version: '2.0', tools: TOOLS,
 mount: function (el, opts) { g.FisLab.apri(el, opts, 5, TOOLS); },
 _core: { potenziale: potenziale, inversioni: inversioni, genEnergia: genEnergia, motoBuca: motoBuca, pendolo: pendolo, motoPendolo: motoPendolo, genPendolo: genPendolo, molla: molla, leggeMolla: leggeMolla, genMolla: genMolla, potenza: potenza, genPotenza: genPotenza, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB5;
})(typeof window !== 'undefined' ? window : globalThis);
