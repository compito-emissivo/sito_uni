/* Fisica · Blocco 5 · Laboratori: (1) diagramma dell'energia potenziale (doppia buca e buca di Morse): zone permesse, punti
 * d'inversione, equilibri e piccole oscillazioni; (2) pendolo lasciato da fermo o lanciato dal basso: velocità e tensione in
 * funzione dell'angolo, giro completo e punto in cui il filo si allenta; (3) molla con attrito (scheda cap. 6 es. 6): punti
 * d'inversione e punto in cui si ferma; (4) motore a potenza costante: v(t), F(t) e strada percorsa (locomotiva
 * dell'08/06/2023, trattore della scheda cap. 6 es. 7).
 * Calcoli in forma chiusa; i test (tests/atlante_fisica_b5_test.js) li ricontrollano con integrazione numerica delle equazioni
 * del moto e ricerche di zeri scritte a parte.
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b5-<tool>-<n>', ok). */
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
  e.sol = 'L\'ampiezza cala di 2μmg/k = ' + f3(2 * M.d * 100) + ' cm a ogni mezza oscillazione, finché |x| ≤ μmg/k = ' + f3(M.d * 100) + ' cm. Punti d\'inversione: ' + M.punti.map(function (x) { return f3(x * 100); }).join(', ') + ' cm ⇒ ' + n + ' mezze oscillazioni.';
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

/* ================= interfaccia ================= */
var h = U.h, COL = U.COL, ROSSO = '#ff4d4d';
function nuovaDomanda(st, e, upd) { st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
function tela(cv) { var dpr = g.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 360; cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); return { c: c, W: W, H: H }; }
function testo(c, s, x, y, col) { c.fillStyle = col || 'rgba(255,255,255,0.8)'; c.font = '12px system-ui,sans-serif'; var p = U.dentro(c, s, x, y); U.scrivi(c, s, p[0], p[1]); }
function cursoriDa(box, st, lista, upd) {
 box.innerHTML = ''; var r = {};
 lista.forEach(function (q) { r[q[0]] = U.cursore(q[1], q[2], q[3], q[4], st.par[q[0]], q[5], function (v) { st.par[q[0]] = v; st.ex = null; upd(); }); box.appendChild(r[q[0]]); });
 return r;
}
function finale(UI, st, cop, esito, nuova, upd) {
 if (st.anim) return;
 UI.dati.classList.toggle('veil', cop);
 U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
}
function avvia(el, upd) { upd(); g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); }); }

function toolEnergia(el, opts) {
 var st = U.nuovoStato(); st.par = { pot: 'doppia', U0: 4, a: 1, m: 1, E: -2 };
 var cg = h('canvas', { class: 'medio' }), box = h('div', {});
 var sel = U.selettore([['doppia', 'doppia buca: U₀((x/a)⁴ − 2(x/a)²)'], ['morse', 'buca di Morse: U₀((1 − e^(−(x−1)/a))² − 1)']], st.par.pot, function (v) { st.par.pot = v; st.ex = null; cursoriDa(box, st, L, upd); upd(); });
 var L = [['U0', 'profondità U₀', 0.5, 10, 0.1, 'J'], ['a', 'larghezza a', 0.2, 1.5, 0.05, 'm'], ['m', 'massa', 0.1, 2, 0.1, 'kg'], ['E', 'energia meccanica E', -10, 20, 0.05, 'J']];
 var moto = null, chiave = '';
 function traccia() { var k = JSON.stringify(st.par); if (k !== chiave) { chiave = k; moto = motoBuca(st.par); } return moto; }
 var an = U.animazione(st, function () { var M = traccia(); return M ? M.T : 0; }, function () { upd(); });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'potenziale' }), sel]), box, an, cg,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.v + '"></span>U(x) · <span class="leg" style="background:' + COL.ex + '"></span>energia E · <span class="leg" style="background:' + COL.x + '"></span>tratto in cui E ≥ U, l\'unica zona permessa (il corpo parte dal minimo di destra). <span class="leg" style="background:' + COL.ok + '"></span>equilibrio stabile · <span class="leg" style="background:' + COL.no + '"></span>instabile · <span class="leg" style="background:#fff"></span>punti d\'inversione. ▶ Avvia: il corpo parte da fermo dal punto d\'inversione di sinistra; il segmento verde è l\'energia cinetica K = E − U.' })];
 var UI = U.struttura(el, 'Diagramma dell\'energia potenziale', sx, [['einv', 'Punto d\'inversione'], ['eomega', 'Piccole oscillazioni'], ['evel', 'Velocità nel minimo']], nuova);
 var esito = U.esitoFn('b5', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); sel.value = st.par.pot; cursoriDa(box, st, L, upd); }
  var p = st.par, Pt = potenziale(p), I = inversioni(p), S = U.campiona(Pt.U, Pt.da, Pt.a, 400), ymax = Math.max(p.U0 * 1.5, p.E + p.U0 * 0.3);
  var perm = { x: S.x, y: S.y.map(function (u, i) { return I && S.x[i] >= I[0] - 1e-9 && S.x[i] <= I[1] + 1e-9 ? u : NaN; }), col: COL.x };
  var punti = cop ? [] : Pt.eq.map(function (q) { return { x: q.x, y: Pt.U(q.x), col: q.stabile ? COL.ok : COL.no }; }).concat(I ? I.filter(isFinite).filter(function (x) { return x >= Pt.da && x <= Pt.a; }).map(function (x) { return { x: x, y: p.E, col: '#fff' }; }) : []);
  var ta = an.tempo(cop);
  var Gr = U.grafico(cg, cop ? [{ x: S.x, y: S.y, col: COL.v }] : [{ x: S.x, y: S.y, col: COL.v }, perm], { xlab: 'x (m)', ylab: 'U (J)', xmin: Pt.da, xmax: Pt.a, ymin: -p.U0 * 1.2, ymax: ymax, oriz: cop ? [] : [{ y: p.E, col: COL.ex, et: 'E' }], vert: cop || !I ? [] : I.filter(function (x) { return isFinite(x) && x >= Pt.da && x <= Pt.a; }).map(function (x) { return { x: x, col: 'rgba(255,255,255,0.5)' }; }), punti: punti });
  if (ta !== null) {
   var q = traccia().f(ta), xp = Gr.px(q[0]), cc = Gr.ctx; cc.strokeStyle = COL.ok; cc.lineWidth = 4; cc.beginPath(); cc.moveTo(xp, Gr.py(p.E)); cc.lineTo(xp, Gr.py(Pt.U(q[0]))); cc.stroke(); cc.lineWidth = 1;
   cc.fillStyle = '#fff'; cc.strokeStyle = '#0b1020'; cc.beginPath(); cc.arc(xp, Gr.py(Pt.U(q[0])), 8, 0, 2 * PI); cc.fill(); cc.stroke();
   testo(cc, 'x = ' + f3(q[0]) + ' m, v = ' + f3(q[1]) + ' m/s, K = ' + f3(p.E - Pt.U(q[0])) + ' J', Gr.L + 70, Gr.T + 10, '#fff');
  }
  var w = Math.sqrt(Pt.k / p.m);
  UI.kv.innerHTML = U.kvHtml([['equilibri', Pt.eq.map(function (q) { return 'x = ' + f3(q.x) + ' m ' + (q.stabile ? '(stabile)' : '(instabile)'); }).join(' · ')],
   ['punti d\'inversione', !I ? 'nessuno: E è sotto il minimo di U, moto impossibile' : f3(I[0]) + ' m e ' + (isFinite(I[1]) ? f3(I[1]) + ' m' : '∞ (il corpo se ne va)')],
   ['velocità nel minimo', I ? f3(Math.sqrt(2 * (p.E + p.U0) / p.m)) + ' m/s = √(2(E − U_min)/m)' : '—'],
   ['piccole oscillazioni', 'U″ = ' + f3(Pt.k) + ' N/m, ω = √(U″/m) = ' + f3(w) + ' rad/s, T = ' + f3(2 * PI / w) + ' s']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genEnergia(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

function toolPendolo(el, opts) {
 var st = U.nuovoStato(); st.par = { modo: 'lasciato', L: 1, m: 1, th0: 60, v0: 6 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var sel = U.selettore([['lasciato', 'lasciato da fermo a un angolo θ₀'], ['lanciato', 'lanciato dal basso con velocità v₀']], st.par.modo, function (v) { st.par.modo = v; st.ex = null; cursoriDa(box, st, lista(), upd); upd(); });
 function lista() { return [['L', 'lunghezza del filo', 0.2, 3, 0.05, 'm'], ['m', 'massa', 0.1, 2, 0.1, 'kg']].concat(st.par.modo === 'lasciato' ? [['th0', 'angolo di partenza θ₀', 0, 90, 1, '°']] : [['v0', 'velocità in basso v₀', 0, 15, 0.05, 'm/s']]); }
 var moto = null, chiave = '';
 function traccia() { var k = JSON.stringify(st.par); if (k !== chiave) { chiave = k; moto = motoPendolo(st.par); } return moto; }
 var an = U.animazione(st, function () { return st.par.modo === 'lasciato' ? st.par.th0 && traccia().T : st.par.v0 && traccia().T; }, function () { upd(); });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'partenza' }), sel]), box, an, cv, h('div', { class: 'nt', text: 'Tensione e velocità in funzione dell\'angolo dal basso, finché il filo è teso.' }), cg,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.v + '"></span>v(θ) · <span class="leg" style="background:' + COL.no + '"></span>T(θ)/(mg). Con il filo il giro completo richiede v₀² ≥ 5gL; tra 2gL e 5gL il filo si allenta sopra l\'orizzontale (scheda cap. 7 es. 2, 3 e 5).' })];
 var UI = U.struttura(el, 'Pendolo e giro completo', sx, [['pvel', 'Velocità in basso'], ['pten', 'Tensione in basso'], ['pgiro', 'Velocità per il giro completo'], ['pstacco', 'Dove si allenta il filo']], nuova);
 var esito = U.esitoFn('b5', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); sel.value = st.par.modo; cursoriDa(box, st, lista(), upd); }
  var p = st.par, R = pendolo(p), T = tela(cv), c = T.c, W = T.W, H = T.H, r = Math.min(W, H) * 0.4, xc = W / 2, yc = H / 2;
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.setLineDash([4, 4]); c.beginPath(); c.arc(xc, yc, r, 0, 2 * PI); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(xc, yc, 3, 0, 2 * PI); c.fill();
  if (!cop) {
   c.strokeStyle = R.esito === 'allenta' ? ROSSO : COL.ok; c.lineWidth = 3; c.beginPath(); c.arc(xc, yc, r, PI / 2 - R.thMax, PI / 2 + R.thMax); c.stroke(); c.lineWidth = 1;
   if (R.esito === 'allenta') { var xs = xc + r * Math.sin(R.thMax), ys = yc + r * Math.cos(R.thMax); c.fillStyle = ROSSO; c.beginPath(); c.arc(xs, ys, 6, 0, 2 * PI); c.fill(); testo(c, 'filo allentato', xs + 8, ys - 6, ROSSO); }
  }
  var th = p.modo === 'lasciato' ? p.th0 * RAD : 0, mx = xc + r * Math.sin(th), my = yc + r * Math.cos(th);
  var ta = an.tempo(cop), teso = true;
  if (ta !== null) {
   var M = traccia(), q = M.f(ta), sc = r / p.L; mx = xc + q[0] * sc; my = yc - q[1] * sc; teso = q[2] > 0.5;
   var v2 = R.v02 - 2 * GR * (p.L + q[1]); testo(c, 'v = ' + f3(Math.sqrt(Math.max(0, v2))) + ' m/s' + (teso ? '' : ', filo lento: volo libero'), 10, 18, teso ? '#fff' : ROSSO);
   if (!teso) { c.strokeStyle = 'rgba(255,77,77,0.6)'; c.setLineDash([3, 4]); c.beginPath(); for (var i = 0; i <= 60; i++) { var w = M.f(M.tStacco + (ta - M.tStacco) * i / 60); if (i) c.lineTo(xc + w[0] * sc, yc - w[1] * sc); else c.moveTo(xc + w[0] * sc, yc - w[1] * sc); } c.stroke(); c.setLineDash([]); }
  }
  c.strokeStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.moveTo(xc, yc);
  if (teso) c.lineTo(mx, my); else { var corto = Math.sqrt(Math.max(0, r * r - Math.pow(Math.hypot(mx - xc, my - yc), 2))); c.quadraticCurveTo((xc + mx) / 2, (yc + my) / 2 + 0.6 * corto, mx, my); }
  c.stroke(); c.fillStyle = COL.ex; c.beginPath(); c.arc(mx, my, 9, 0, 2 * PI); c.fill();
  var thm = Math.min(R.thMax, PI), Sv = U.campiona(function (x) { var v2 = R.v2(x * RAD); return v2 >= -1e-9 ? Math.sqrt(Math.max(0, v2)) : NaN; }, 0, thm / RAD, 300), St = U.campiona(function (x) { return R.T(x * RAD) / (p.m * GR); }, 0, thm / RAD, 300);
  U.grafico(cg, cop ? [] : [{ x: Sv.x, y: Sv.y, col: COL.v }, { x: St.x, y: St.y, col: COL.no }], { xlab: 'θ (°)', ylab: 'v (m/s) · T/mg', xmin: 0, xmax: 180 });
  UI.kv.innerHTML = U.kvHtml([['velocità in basso', f3(R.vBasso) + ' m/s'], ['tensione in basso', f3(R.TBasso) + ' N = ' + f3(R.TBasso / (p.m * GR)) + ' mg'], ['velocità per il giro completo', f3(R.vGiro) + ' m/s = √(5gL)'],
   ['esito', R.esito === 'giro' ? 'giro completo, filo sempre teso' : R.esito === 'oscilla' ? 'oscilla fino a ' + f3(R.thMax / RAD) + '° dal basso' : 'il filo si allenta a ' + f3(R.thMax / RAD) + '° dal basso, con v = ' + f3(R.vStacco) + ' m/s']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genPendolo(tp), upd); }
 cursoriDa(box, st, lista(), upd); avvia(el, upd);
}

function toolMolla(el, opts) {
 var st = U.nuovoStato(); st.par = { k: 100, m: 1, mu: 0.2, x0: -0.2354 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var L = [['k', 'costante k', 10, 400, 10, 'N/m'], ['m', 'massa', 0.5, 5, 0.5, 'kg'], ['mu', 'μs = μd', 0, 0.6, 0.01, ''], ['x0', 'posizione iniziale x₀ (− = compressa)', -0.5, 0.5, 0.001, 'm']];
 var an = U.animazione(st, function () { var Lm = leggeMolla(st.par); return Lm.M.d > 0 ? Lm.T : 6 * PI / Lm.M.w; }, function () { upd(); });
 var sx = [box, an, cv, h('div', { class: 'nt', text: 'Posizione nel tempo: ogni mezza oscillazione è un coseno attorno a ±μmg/k, e l\'ampiezza cala ogni volta di 2μmg/k.' }), cg,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.x + '"></span>x(t) · <span class="leg" style="background:' + COL.ex + '"></span>fascia ±μmg/k: se il corpo si ferma lì dentro, la molla non vince l\'attrito statico. Scheda cap. 6 es. 6: x₀ = −12μmg/k.' })];
 var UI = U.struttura(el, 'Molla con attrito', sx, [['mstop', 'Dove si ferma'], ['mnum', 'Quante mezze oscillazioni']], nuova);
 var esito = U.esitoFn('b5', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); cursoriDa(box, st, L, upd); }
  var p = st.par, Lm = leggeMolla(p), M = Lm.M, T = tela(cv), c = T.c, W = T.W, H = T.H, x0p = W * 0.55, sc = W * 0.4 / 0.5, yb = H * 0.7;
  c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(8, 10, 8, yb - 10); c.fillRect(8, yb, W - 16, 3);
  c.fillStyle = 'rgba(255,200,80,0.15)'; c.fillRect(x0p - M.d * sc, 10, 2 * M.d * sc, yb - 10);
  var ta = an.tempo(cop), xb = x0p + (ta === null ? p.x0 : Lm.x(ta)) * sc, xs = [16]; for (var i = 1; i <= 16; i++) xs.push(16 + (xb - 36 - 16) * i / 16);
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.moveTo(16, yb - 20); xs.forEach(function (x, i) { c.lineTo(x, yb - 20 + (i % 2 ? -8 : 8) * (i > 0 && i < 16 ? 1 : 0)); }); c.lineTo(xb - 20, yb - 20); c.stroke();
  c.fillStyle = COL.ex; c.fillRect(xb - 20, yb - 40, 40, 40);
  c.strokeStyle = 'rgba(255,255,255,0.4)'; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(x0p, 10); c.lineTo(x0p, yb); c.stroke(); c.setLineDash([]); testo(c, 'molla a riposo', x0p + 4, 22);
  if (!cop) M.punti.forEach(function (x, i) { var X = x0p + x * sc; c.fillStyle = i === M.punti.length - 1 ? COL.ok : '#fff'; c.beginPath(); c.arc(X, yb + 14, 4, 0, 2 * PI); c.fill(); });
  var tf = Math.max(M.d > 0 ? Lm.T * 1.1 : 6 * PI / M.w, 0.5), S = U.campiona(Lm.x, 0, tf, 600);
  U.grafico(cg, cop ? [] : [{ x: S.x, y: S.y.map(function (y) { return y * 100; }), col: COL.x }], { xlab: 't (s)', ylab: 'x (cm)', xmin: 0, xmax: tf, oriz: cop ? [] : [{ y: M.d * 100, col: COL.ex }, { y: -M.d * 100, col: COL.ex, et: '±μmg/k' }], punti: ta === null ? [] : [{ x: ta, y: Lm.x(ta) * 100, col: '#fff' }] });
  UI.kv.innerHTML = U.kvHtml([['μmg/k', f3(M.d * 100) + ' cm'], ['x₀ in unità μmg/k', M.d > 0 ? f3(p.x0 / M.d) : '∞ (senza attrito)'],
   ['punti d\'inversione', M.d > 0 ? M.punti.slice(0, 30).map(function (x) { return f3(x * 100); }).join(', ') + ' cm' : 'oscilla per sempre tra ±' + f3(Math.abs(p.x0) * 100) + ' cm'],
   ['si ferma', M.d > 0 ? 'in x = ' + f3(M.fine * 100) + ' cm dopo ' + M.mezze + ' mezze oscillazioni (' + f3(Lm.T) + ' s)' : 'mai']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genMolla(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

function toolPotenza(el, opts) {
 var st = U.nuovoStato(); st.par = { P: 1.5e6, m: 2.06e6, v0: 10 };
 var cg = h('canvas', { class: 'basso' }), cf = h('canvas', { class: 'basso' }), box = h('div', {});
 var L = [['P', 'potenza P', 1e3, 3e6, 1e3, 'W'], ['m', 'massa', 100, 3e6, 100, 'kg'], ['v0', 'velocità iniziale v₀', 0, 30, 0.5, 'm/s']];
 var sx = [box, cg, h('div', { class: 'nt', text: 'Velocità nel tempo, finché guadagna 30 m/s: cresce come una radice, non in linea retta.' }), cf,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.v + '"></span>v(t) · <span class="leg" style="background:' + COL.a + '"></span>F(t) = P/v. Valori iniziali: la locomotiva dell\'appello dell\'08/06/2023 (P = 1,5 MW, m = 2,06·10⁶ kg).' })];
 var UI = U.struttura(el, 'Motore a potenza costante', sx, [['ptempo', 'Tempo per arrivare a v'], ['pforza', 'Forza a una certa v'], ['pstrada', 'Strada percorsa']], nuova);
 var esito = U.esitoFn('b5', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); cursoriDa(box, st, L, upd); }
  var p = st.par, W = potenza(p), tf = Math.min(3600, Math.max(5, Math.round(W.tempo(p.v0 + 30)))), Sv = U.campiona(W.v, 0, tf, 300), Sf = U.campiona(function (t) { var v = W.v(t); return v > 0 ? p.P / v / 1000 : NaN; }, 0, tf, 300);
  U.grafico(cg, cop ? [] : [{ x: Sv.x, y: Sv.y, col: COL.v }], { xlab: 't (s)', ylab: 'v (m/s)', xmin: 0, xmax: tf, ymin: 0 });
  var fmax = Math.min(Math.max.apply(null, Sf.y.filter(isFinite).concat([1])), p.P / Math.max(W.v(tf / 50), 1e-9) / 1000);
  U.grafico(cf, cop ? [] : [{ x: Sf.x, y: Sf.y, col: COL.a }], { xlab: 't (s)', ylab: 'F (kN)', xmin: 0, xmax: tf, ymin: 0, ymax: fmax * 1.05 });
  UI.kv.innerHTML = U.kvHtml([['tempo mostrato', f3(tf) + ' s'], ['v alla fine', f3(W.v(tf)) + ' m/s = √(v₀² + 2Pt/m)'], ['strada', f3(W.x(tf)) + ' m = m(v³ − v₀³)/(3P)'], ['forza iniziale', p.v0 > 0 ? f3(p.P / p.v0) + ' N = P/v₀' : 'infinita in teoria (v₀ = 0): in pratica il motore non riesce a dare tutta la potenza da fermo'], ['energia data', f3(p.P * tf) + ' J = P·t']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genPotenza(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'energia', title: 'Diagramma dell\'energia potenziale', units: ['c7-3'] },
 { id: 'pendolo', title: 'Pendolo e giro completo', units: ['c7-4', 'c7-2'] },
 { id: 'molla', title: 'Molla con attrito', units: ['c7-2'] },
 { id: 'potenza', title: 'Motore a potenza costante', units: ['c6-3'] },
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
var FN = { energia: toolEnergia, pendolo: toolPendolo, molla: toolMolla, potenza: toolPotenza };
g.AtlasFisB5 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = FN[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); });
 },
 _core: { potenziale: potenziale, inversioni: inversioni, genEnergia: genEnergia, motoBuca: motoBuca, pendolo: pendolo, motoPendolo: motoPendolo, genPendolo: genPendolo, molla: molla, leggeMolla: leggeMolla, genMolla: genMolla, potenza: potenza, genPotenza: genPotenza, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB5;
})(typeof window !== 'undefined' ? window : globalThis);
