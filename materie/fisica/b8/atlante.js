/* Fisica · Blocco 8 · Laboratori: (1) corpi che scendono lungo un piano inclinato (anello, cilindro, guscio, sfera):
 * rotolamento puro o, se l'attrito non basta, rotolamento con strisciamento; (2) palla da biliardo colpita da una stecca a
 * quota h: striscia, poi rotola (tempo, spazio, velocità finale, quota per rotolare subito); (3) corpo che rotola su un
 * cuneo libero di scorrere sul piano (accelerazioni del cuneo e del corpo); (4) corpo che rotola giù dalla cima di una
 * cupola (cilindro o sfera fissi): angolo e velocità di distacco, forza normale lungo la discesa.
 * Calcoli in forma chiusa; i test (tests/atlante_fisica_b8_test.js) li ricontrollano con equazioni di Lagrange e con le
 * forze d'attrito integrate numericamente, scritte a parte.
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b8-<tool>-<n>', ok). */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../core/ui.js') : null);
var PI = Math.PI, GR = 9.81, RAD = PI / 180, f3 = function (x) { return N.fmt(x, 3); };

/* corpi che rotolano: I_cm = k·m·R² */
var CORPI = {
 anello: { nome: 'anello (cilindro cavo sottile)', k: 1, frase: 'un anello sottile' },
 cilindro: { nome: 'cilindro pieno', k: 1 / 2, frase: 'un cilindro pieno' },
 guscio: { nome: 'guscio sferico sottile', k: 2 / 3, frase: 'un guscio sferico sottile' },
 sfera: { nome: 'sfera piena', k: 2 / 5, frase: 'una sfera piena' }
};
var COLC = { anello: '#c084fc', cilindro: '#ffd24a', guscio: '#4dd4ff', sfera: '#ff6b9a' };

/* ================= piano inclinato ================= */
/* p = {corpo, th (°), mu (attrito, statico = dinamico), m (kg), R (m), L (m di discesa lungo il piano)} */
function piano(p) {
 var k = CORPI[p.corpo].k, t = p.th * RAD, s = Math.sin(t), c = Math.cos(t), aPuro = GR * s / (1 + k), muMin = k * Math.tan(t) / (1 + k);
 var rotola = p.mu >= muMin - 1e-12, a = rotola ? aPuro : GR * (s - p.mu * c), alfa = rotola ? aPuro / p.R : p.mu * GR * c / (k * p.R);
 var fr = rotola ? k * p.m * aPuro : p.mu * p.m * GR * c, tempo = Math.sqrt(2 * p.L / a), v = a * tempo, w = alfa * tempo;
 return { a: a, alfa: alfa, rotola: rotola, muMin: muMin, attrito: fr, tempo: tempo, v: v, w: w, h: p.L * s, aPuro: aPuro,
  Kt: 0.5 * p.m * v * v, Kr: 0.5 * k * p.m * p.R * p.R * w * w, persa: rotola ? 0 : fr * (p.L - 0.5 * alfa * p.R * tempo * tempo) };
}
function genPiano(tipo) {
 var e = { tipo: tipo, tool: tipo }, chiavi = Object.keys(CORPI), corpo = chiavi[U.rnd(0, 3)], C = CORPI[corpo], k = C.k;
 var th = U.rnd(2, 12) * 5, t = th * RAD, muMin = k * Math.tan(t) / (1 + k), mu = tipo === 'pmu' ? 0.9 : Math.round((muMin * 1.2 + U.rnd(0, 30) / 100) * 100) / 100;
 var P = { corpo: corpo, th: th, mu: mu, m: U.rnd(1, 20) / 2, R: U.rnd(5, 40) / 100, L: U.rnd(5, 40) / 10 }, R = piano(P);
 var dati = 'Su un piano inclinato di ' + th + '° rotola senza strisciare ' + C.frase + ' di ' + f3(P.m) + ' kg e raggio ' + f3(P.R) + ' m (I = ' + f3(k) + '·mR²). ';
 e.par = P;
 if (tipo === 'pacc') {
  var o = U.opzioniNum(R.a, [GR * Math.sin(t), GR * Math.sin(t) / (1 + k * k), GR * Math.sin(t) * k / (1 + k), GR * Math.sin(t) / (2 + k), GR * Math.sin(t) / k], 'm/s²');
  e.opz = o.opz; e.ok = o.ok; e.atteso = R.a; e.testo = dati + 'Con che accelerazione scende il centro?';
  e.sol = 'Lungo il piano: ma = mg sin θ − f; momenti dal centro: fR = Iα = kmR²·(a/R). Quindi f = kma e a = g sin θ/(1 + k) = ' + f3(R.a) + ' m/s². La massa e il raggio non contano: conta solo k.';
 } else if (tipo === 'pmu') {
  var o2 = U.opzioniNum(R.muMin, [Math.tan(t), Math.tan(t) / (1 + k), k * Math.tan(t), k * Math.sin(t) / (1 + k)], '');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = R.muMin; e.testo = dati + 'Qual è il minimo coefficiente d\'attrito statico perché rotoli senza strisciare?';
  e.sol = 'Serve f = kma = mg sin θ·k/(1 + k), mentre l\'attrito può arrivare a μmg cos θ. Quindi μ ≥ k tan θ/(1 + k) = ' + f3(R.muMin) + '. Con l\'anello (k = 1) serve l\'attrito più grande.';
 } else {
  var hh = R.h, o3 = U.opzioniNum(R.v, [Math.sqrt(2 * GR * hh), Math.sqrt(2 * GR * hh / (1 + k)) * Math.sqrt(k), Math.sqrt(GR * hh / (1 + k)), Math.sqrt(2 * GR * hh * (1 + k))], 'm/s');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = R.v; e.testo = dati + 'Parte da fermo: che velocità ha il centro dopo ' + f3(P.L) + ' m lungo il piano?';
  e.sol = 'Scende di h = L sin θ = ' + f3(hh) + ' m. L\'attrito statico non fa lavoro (il punto di contatto è fermo): mgh = ½mv² + ½kmR²(v/R)² = ½(1 + k)mv². v = √(2gh/(1 + k)) = ' + f3(R.v) + ' m/s.';
 }
 return e;
}

/* ================= palla da biliardo ================= */
/* p = {m (kg), R (m), J (N·s, impulso orizzontale), hq (quota del colpo in unità di R, da 0 a 2), mu (attrito dinamico)} */
function biliardo(p) {
 var I = 0.4 * p.m * p.R * p.R, v0 = p.J / p.m, w0 = p.J * (p.hq - 1) * p.R / I, u0 = v0 - w0 * p.R, sg = u0 > 0 ? 1 : u0 < 0 ? -1 : 0;
 var a = -sg * p.mu * GR, alfa = sg * p.mu * p.m * GR * p.R / I, ts = sg ? Math.abs(u0) / (p.mu * GR * 3.5) : 0, vf = v0 + a * ts;
 return { v0: v0, w0: w0, u0: u0, a: a, alfa: alfa, t: ts, vf: vf, wf: w0 + alfa * ts, x: v0 * ts + 0.5 * a * ts * ts, hSubito: 1.4,
  v: function (t) { return t < ts ? v0 + a * t : vf; }, wR: function (t) { return (t < ts ? w0 + alfa * t : w0 + alfa * ts) * p.R; },
  persa: 0.5 * p.m * v0 * v0 + 0.5 * I * w0 * w0 - 0.5 * p.m * vf * vf - 0.5 * I * Math.pow(w0 + alfa * ts, 2) };
}
function genBiliardo(tipo) {
 var e = { tipo: tipo, tool: tipo }, m = U.rnd(14, 22) / 100, R = U.rnd(26, 31) / 1000, J = U.rnd(5, 40) / 100, mu = U.rnd(10, 30) / 100;
 var hq = tipo === 'bquota' ? 1.4 : [0.5, 0.8, 1, 1.2, 1.6, 1.8][U.rnd(0, 5)];
 var P = { m: m, R: R, J: J, hq: hq, mu: mu }, B = biliardo(P), v0 = J / m;
 var dati = 'Una palla da biliardo (sfera piena) di ' + f3(m) + ' kg e raggio ' + f3(R * 1000) + ' mm, ferma, riceve un colpo di stecca orizzontale (impulso ' + f3(J) + ' N·s) ' + (tipo === 'bquota' ? '' : 'a quota ' + f3(hq) + 'R dal tavolo') + '; attrito con il panno μ = ' + f3(mu) + '. ';
 e.par = P;
 if (tipo === 'btempo') {
  var o = U.opzioniNum(B.t, [Math.abs(B.u0) / (mu * GR), Math.abs(B.u0) / (mu * GR * 2.5), Math.abs(B.u0) / (mu * GR * 1.4), v0 / (mu * GR)], 's');
  e.opz = o.opz; e.ok = o.ok; e.atteso = B.t; e.testo = dati + 'Dopo quanto tempo smette di strisciare?';
  e.sol = 'Subito dopo il colpo v₀ = J/m = ' + f3(v0) + ' m/s e ω₀ = J(h − R)/I = ' + f3(B.w0) + ' rad/s (positiva = in avanti). Il punto di contatto striscia a v₀ − ω₀R = ' + f3(B.u0) + ' m/s; l\'attrito μmg cambia v di μg e ωR di (5/2)μg al secondo, in versi opposti: la differenza cala di (7/2)μg al secondo. t* = |v₀ − ω₀R|/((7/2)μg) = ' + f3(B.t) + ' s.';
 } else if (tipo === 'bvfin') {
  var o2 = U.opzioniNum(B.vf, [v0, 5 * v0 / 7, (5 * v0 - 2 * B.w0 * R) / 7, (2 * v0 + 5 * B.w0 * R) / 7, 0.5 * (v0 + B.w0 * R)], 'm/s');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = B.vf; e.testo = dati + 'Con che velocità rotola alla fine, quando non striscia più?';
  e.sol = 'Il momento angolare rispetto a un punto fisso del tavolo si conserva (l\'attrito passa per quel punto, peso e normale si annullano): mv₀R + Iω₀ = mvR + I(v/R). Con I = (2/5)mR²: v = (5v₀ + 2ω₀R)/7 = ' + f3(B.vf) + ' m/s. Si arriva allo stesso risultato con t* e le accelerazioni costanti.';
 } else {
  var o3 = U.opzioniNum(1.4 * R * 1000, [R * 1000, 2 * R * 1000, 1.2 * R * 1000, 1.6 * R * 1000, (1 + 2 / 3) * R * 1000], 'mm');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = 1.4 * R * 1000; e.testo = dati + 'A che altezza dal tavolo va colpita perché rotoli subito senza strisciare?';
  e.sol = 'Serve ω₀R = v₀: J(h − R)R/I = J/m ⇒ h − R = I/(mR) = (2/5)R ⇒ h = 7R/5 = ' + f3(1.4 * R * 1000) + ' mm, indipendente da J e da μ.';
 }
 return e;
}

/* ================= corpo che rotola su un cuneo libero ================= */
/* p = {corpo, M (kg, cuneo), m (kg), al (°, inclinazione), h (m di discesa in verticale)}; nessun attrito tra cuneo e piano */
function cuneo(p) {
 var k = CORPI[p.corpo].k, t = p.al * RAD, s = Math.sin(t), c = Math.cos(t), den = (1 + k) * (p.M + p.m) - p.m * c * c;
 var srel = GR * s * (p.M + p.m) / den, A = p.m * GR * s * c / den, d = p.h / s, vrel = Math.sqrt(2 * srel * d), V = p.m * c * vrel / (p.M + p.m), tempo = Math.sqrt(2 * d / srel);
 var attrito = k * p.m * srel, fisso = GR * s / (1 + k);
 return { srel: srel, A: A, V: V, vrel: vrel, tempo: tempo, attrito: attrito, fisso: fisso, vx: vrel * c - V, vy: -vrel * s, d: d };
}
function genCuneo(tipo) {
 var e = { tipo: tipo, tool: tipo }, chiavi = Object.keys(CORPI), corpo = chiavi[U.rnd(0, 3)], C = CORPI[corpo], k = C.k;
 var P = { corpo: corpo, M: U.rnd(2, 20) / 2, m: U.rnd(1, 10) / 2, al: U.rnd(3, 12) * 5, h: U.rnd(2, 10) / 10 }, R = cuneo(P), t = P.al * RAD, s = Math.sin(t), c = Math.cos(t);
 var dati = C.frase.charAt(0).toUpperCase() + C.frase.slice(1) + ' (I = ' + f3(k) + '·mR²) di ' + f3(P.m) + ' kg rotola senza strisciare sulla faccia inclinata di ' + P.al + '° di un cuneo di ' + f3(P.M) + ' kg, libero di scivolare senza attrito sul pavimento. Tutto parte da fermo. ';
 e.par = P;
 if (tipo === 'kA') {
  var o = U.opzioniNum(R.A, [P.m * GR * s * c / (P.M + P.m), P.m * GR * s * c / (P.M + P.m * s * s), P.m * GR * s * c / ((1 + k) * (P.M + P.m)), GR * s * c * P.m / ((1 + k) * P.M)], 'm/s²');
  e.opz = o.opz; e.ok = o.ok; e.atteso = R.A; e.testo = dati + 'Con che accelerazione si muove il cuneo?';
  e.sol = 'Coordinate: X del cuneo, s del corpo lungo la faccia. La quantità di moto orizzontale si conserva: (M + m)Ẍ + m s̈ cos α = 0. Corpo lungo la faccia (nel riferimento del cuneo, con la forza apparente): (1 + k)s̈ + Ẍ cos α = g sin α. Risolvendo: A = mg sin α cos α/((1 + k)(M + m) − m cos²α) = ' + f3(R.A) + ' m/s².';
 } else if (tipo === 'krel') {
  var o2 = U.opzioniNum(R.srel, [R.fisso, GR * s, GR * s * (P.M + P.m) / ((1 + k) * P.M), GR * s * (P.M + P.m) / ((1 + k) * (P.M + P.m) - P.m * s * s)], 'm/s²');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = R.srel; e.testo = dati + 'Con che accelerazione scende il centro del corpo rispetto al cuneo, lungo la faccia?';
  e.sol = 's̈ = g sin α (M + m)/((1 + k)(M + m) − m cos²α) = ' + f3(R.srel) + ' m/s²: più del valore con il cuneo fermo, g sin α/(1 + k) = ' + f3(R.fisso) + ' m/s², perché il cuneo arretra.';
 } else {
  var vr = Math.sqrt(2 * R.fisso * R.d), o3 = U.opzioniNum(R.V, [P.m * c * vr / (P.M + P.m), P.m * vr / (P.M + P.m), P.m * R.vrel / P.M, P.m * c * R.vrel / P.M], 'm/s');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = R.V; e.testo = dati + 'Che velocità ha il cuneo quando il corpo è sceso di ' + f3(P.h) + ' m in verticale?';
  e.sol = 'Le accelerazioni sono costanti: lungo la faccia il corpo percorre d = h/sin α = ' + f3(R.d) + ' m, con velocità relativa √(2s̈d) = ' + f3(R.vrel) + ' m/s. Quantità di moto orizzontale: (M + m)V = m v_rel cos α ⇒ V = ' + f3(R.V) + ' m/s. Controllo con l\'energia: mgh = ½MV² + ½m|v|² + ½kmv_rel².';
 }
 return e;
}

/* ================= corpo che rotola giù da una cupola ================= */
/* p = {corpo, Rc (m, raggio della cupola fissa), r (m, raggio del corpo), m (kg), th (° osservati dalla verticale)}; parte da fermo in cima */
function cupola(p) {
 var k = CORPI[p.corpo].k, D = p.Rc + p.r, cd = 2 / (3 + k), thd = Math.acos(cd) / RAD;
 var v = function (th) { return Math.sqrt(Math.max(0, 2 * GR * D * (1 - Math.cos(th * RAD)) / (1 + k))); };
 var Nn = function (th) { var c = Math.cos(th * RAD); return p.m * GR * (c - 2 * (1 - c) / (1 + k)); };
 var fr = function (th) { return p.m * GR * Math.sin(th * RAD) * k / (1 + k); };
 return { D: D, cd: cd, thd: thd, v: v, vd: v(thd), wd: v(thd) / p.r, N: Nn, attrito: fr, muServe: function (th) { var n = Nn(th); return n > 0 ? fr(th) / n : Infinity; } };
}
function genCupola(tipo) {
 var e = { tipo: tipo, tool: tipo }, chiavi = Object.keys(CORPI), corpo = chiavi[U.rnd(0, 3)], C = CORPI[corpo], k = C.k;
 var P = { corpo: corpo, Rc: U.rnd(5, 30) / 10, r: U.rnd(2, 20) / 100, m: U.rnd(1, 20) / 2, th: 0 }, R = cupola(P), D = R.D;
 var dati = C.frase.charAt(0).toUpperCase() + C.frase.slice(1) + ' (I = ' + f3(k) + '·mr²) di ' + f3(P.m) + ' kg e raggio ' + f3(P.r) + ' m parte quasi da ferma dalla cima di una cupola fissa (cilindro di raggio ' + f3(P.Rc) + ' m) e rotola senza strisciare. ';
 e.par = P;
 if (tipo === 'dang') {
  P.th = Math.round(R.thd * 10) / 10;
  var o = U.opzioniNum(R.thd, [Math.acos(2 / 3) / RAD, Math.acos(1 / (2 + k)) / RAD, Math.acos(2 / (3 + 2 * k)) / RAD, Math.acos(2 * k / (1 + 2 * k)) / RAD], '°');
  e.opz = o.opz; e.ok = o.ok; e.atteso = R.thd; e.testo = dati + 'A che angolo dalla verticale si stacca dalla cupola?';
  e.sol = 'Il centro gira su un cerchio di raggio D = R + r. Energia: mgD(1 − cos θ) = ½(1 + k)mv². Radiale: mg cos θ − N = mv²/D. Si stacca quando N = 0: cos θ = 2(1 − cos θ)/(1 + k) ⇒ cos θ = 2/(3 + k) = ' + f3(R.cd) + ', θ = ' + f3(R.thd) + '°. Un punto che scivola (k = 0) si stacca a cos θ = 2/3.';
 } else if (tipo === 'dvel') {
  P.th = Math.round(R.thd * 10) / 10;
  var o2 = U.opzioniNum(R.vd, [Math.sqrt(GR * D * 2 / 3), Math.sqrt(GR * P.Rc * R.cd), Math.sqrt(2 * GR * D * (1 - R.cd)), Math.sqrt(GR * D)], 'm/s');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = R.vd; e.testo = dati + 'Che velocità ha il centro quando si stacca?';
  e.sol = 'Al distacco N = 0, quindi v² = gD cos θ con cos θ = 2/(3 + k) e D = R + r = ' + f3(D) + ' m: v = √(gD·2/(3 + k)) = ' + f3(R.vd) + ' m/s. Attenzione al raggio: il centro sta a R + r, non a R.';
 } else {
  P.th = Math.round(R.thd * U.rnd(30, 80) / 100);
  var c = Math.cos(P.th * RAD), o3 = U.opzioniNum(R.N(P.th), [P.m * GR * c, P.m * GR * (c - 2 * (1 - c)), P.m * GR * (3 * c - 2), P.m * GR * (c - (1 - c) / (1 + k))], 'N');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = R.N(P.th); e.testo = dati + 'Quanto vale la forza normale della cupola quando il centro è a ' + P.th + '° dalla verticale?';
  e.sol = 'v² = 2gD(1 − cos θ)/(1 + k), N = mg cos θ − mv²/D = mg[cos θ − 2(1 − cos θ)/(1 + k)] = ' + f3(R.N(P.th)) + ' N. Non dipende dai raggi, solo dall\'angolo e da k.';
 }
 return e;
}

/* rigenera finché la domanda ha 4 opzioni distinte */
function quattro(fn) { return function (tipo) { var e; for (var i = 0; i < 40; i++) { e = fn(tipo); if (e.opz && e.opz.length >= 4) return e; } return e; }; }
genPiano = quattro(genPiano); genBiliardo = quattro(genBiliardo); genCuneo = quattro(genCuneo); genCupola = quattro(genCupola);

/* cupola nel tempo: parte da 3° con la velocità data dall'energia, rotola fino al distacco, poi vola fino a terra (centro a quota r).
 * f(t) → [x, y del centro (dal centro della cupola), rotazione (rad), staccato] */
function motoCupola(p) {
 var R = cupola(p), D = R.D, f1 = function (t, y) { return [R.v(y[0] / RAD) / D]; }, E = N.rk4Evento(f1, [3 * RAD], 0, 1e-3, function (t, y) { return y[0] >= R.thd * RAD; }, 60), S = N.rk4(f1, [3 * RAD], 0, E.t, 1500), td = R.thd * RAD;
 var T = S.t.slice(), Y = S.y.map(function (y) { return [D * Math.sin(y[0]), D * Math.cos(y[0]), D * y[0] / p.r, 0]; }), vx = R.vd * Math.cos(td), vy = -R.vd * Math.sin(td), y0 = D * Math.cos(td), tv = Math.max(0, (vy + Math.sqrt(vy * vy + 2 * GR * Math.max(0, y0 - p.r))) / GR);
 for (var i = 1; i <= 400; i++) { var s = tv * i / 400; T.push(E.t + s); Y.push([D * Math.sin(td) + vx * s, y0 + vy * s - 0.5 * GR * s * s, D * td / p.r + R.wd * s, 1]); }
 return { T: E.t + tv, tStacco: E.t, f: U.interpola(T, Y) };
}

/* ================= interfaccia ================= */
var h = U.h, COL = U.COL;
function nuovaDomanda(st, e, upd) { st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
function tela(cv) { var dpr = g.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 300; cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); return { c: c, W: W, H: H }; }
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
/* ruota: cerchio con un raggio segnato all'angolo phi (rad, antiorario) */
function ruota(c, x, y, r, phi, col, pieno) {
 c.strokeStyle = col; c.lineWidth = 2; c.fillStyle = pieno ? 'rgba(255,255,255,0.12)' : 'transparent';
 c.beginPath(); c.arc(x, y, r, 0, 2 * PI); if (pieno) c.fill(); c.stroke();
 c.beginPath(); c.moveTo(x, y); c.lineTo(x + r * Math.cos(phi), y - r * Math.sin(phi)); c.stroke(); c.lineWidth = 1;
 c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 2.5, 0, 2 * PI); c.fill();
}
function selCorpo(st, upd) { return U.selettore(Object.keys(CORPI).map(function (k) { return [k, CORPI[k].nome]; }), st.par.corpo, function (v) { st.par.corpo = v; st.ex = null; upd(); }); }

function toolPiano(el, opts) {
 var st = U.nuovoStato(); st.par = { corpo: 'cilindro', th: 30, mu: 0.5, m: 2, R: 0.2, L: 2 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {}), sel = selCorpo(st, upd);
 var L = [['th', 'inclinazione θ', 5, 75, 1, '°'], ['mu', 'attrito μ (statico = dinamico)', 0, 1, 0.01, ''], ['m', 'massa m', 0.5, 10, 0.5, 'kg'], ['R', 'raggio R', 0.05, 0.5, 0.01, 'm'], ['L', 'discesa lungo il piano L', 0.5, 4, 0.1, 'm']];
 function tMax() { var p = st.par; return Math.max.apply(null, Object.keys(CORPI).map(function (k) { return piano({ corpo: k, th: p.th, mu: p.mu, m: p.m, R: p.R, L: p.L }).tempo; })); }
 var an = U.animazione(st, tMax, function () { upd(); });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'corpo' }), sel]), box, an, cv, cg,
  h('div', { class: 'nt', html: '▶ Avvia: gara tra i quattro corpi, partiti insieme da fermi (il traguardo è la riga verde). Arriva prima chi ha k più piccolo; massa e raggio non contano. v(t) del centro per i quattro corpi con lo stesso attrito: <span class="leg" style="background:' + COLC.sfera + '"></span>sfera · <span class="leg" style="background:' + COLC.cilindro + '"></span>cilindro · <span class="leg" style="background:' + COLC.guscio + '"></span>guscio · <span class="leg" style="background:' + COLC.anello + '"></span>anello · <span class="leg" style="background:rgba(255,255,255,0.55)"></span>blocco senza attrito. Se μ è sotto k tan θ/(1 + k) il corpo striscia e scende con g(sin θ − μ cos θ).' })];
 var UI = U.struttura(el, 'Rotolamento su un piano inclinato', sx, [['pacc', 'Accelerazione'], ['pmu', 'Attrito minimo'], ['pvel', 'Velocità dopo L']], nuova);
 var esito = U.esitoFn('b8', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); sel.value = st.par.corpo; cursoriDa(box, st, L, upd); }
  var p = st.par, R = piano(p), T = tela(cv), c = T.c, W = T.W, H = T.H, t = p.th * RAD;
  var x0 = 30, y0 = H - 20, len = Math.min((W - 60) / Math.cos(t), (H - 50) / Math.sin(t)), x1 = x0 + len * Math.cos(t), y1 = y0 - len * Math.sin(t);
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.closePath(); c.fill();
  var rp = Math.max(8, Math.min(30, p.R * 80)), fr = 0.75, cx = x1 - fr * len * Math.cos(t) - rp * Math.sin(t), cy = y1 + fr * len * Math.sin(t) - rp * Math.cos(t);
  var ta = an.tempo(cop);
  if (ta !== null) {
   var pista = 0.82 * len, posto = function (f) { return [x1 - (rp + f * pista) * Math.cos(t) - rp * Math.sin(t), y1 + (rp + f * pista) * Math.sin(t) - rp * Math.cos(t)]; }, tr = posto(1);
   c.strokeStyle = COL.ok; c.lineWidth = 3; c.beginPath(); c.moveTo(tr[0] - rp * Math.cos(t) + rp * Math.sin(t), tr[1] + rp * Math.sin(t) + rp * Math.cos(t)); c.lineTo(tr[0] - rp * Math.cos(t) - rp * Math.sin(t), tr[1] + rp * Math.sin(t) - rp * Math.cos(t)); c.stroke(); c.lineWidth = 1;
   var classifica = Object.keys(CORPI).map(function (k) { return [k, piano({ corpo: k, th: p.th, mu: p.mu, m: p.m, R: p.R, L: p.L })]; }).sort(function (u, v) { return v[1].tempo - u[1].tempo; });
   classifica.forEach(function (q) { var tt = Math.min(ta, q[1].tempo), s = 0.5 * q[1].a * tt * tt, z = posto(s / p.L); ruota(c, z[0], z[1], rp, PI / 2 + 0.5 * q[1].alfa * tt * tt * p.R / p.L * pista / rp, COLC[q[0]], q[0] === p.corpo); });
   classifica.reverse().forEach(function (q, i) { testo(c, CORPI[q[0]].nome.split(' (')[0] + ': ' + (ta >= q[1].tempo ? 'arrivato in ' + f3(q[1].tempo) + ' s' : f3(q[1].a * ta) + ' m/s') + (q[1].rotola ? '' : ' (striscia)'), 12, 18 + 16 * i, COLC[q[0]]); });
  } else ruota(c, cx, cy, rp, fr * len / rp, COLC[p.corpo], p.corpo === 'cilindro' || p.corpo === 'sfera');
  if (!cop && ta === null) {
   U.freccia(c, cx, cy, cx - 40 * Math.cos(t), cy + 40 * Math.sin(t), COL.v, 2, 'a');
   var px = cx + rp * Math.sin(t), py = cy + rp * Math.cos(t); U.freccia(c, px, py, px + 30 * Math.cos(t), py - 30 * Math.sin(t), COL.no, 2, 'f');
   testo(c, R.rotola ? 'rotola senza strisciare: a = ' + f3(R.a) + ' m/s²' : 'striscia! (servirebbe μ ≥ ' + f3(R.muMin) + ')', 12, 18, R.rotola ? '#fff' : COL.no);
  }
  var tf = 0, ser = [];
  Object.keys(CORPI).forEach(function (k) { var Rk = piano({ corpo: k, th: p.th, mu: p.mu, m: p.m, R: p.R, L: p.L }); tf = Math.max(tf, Rk.tempo); });
  Object.keys(CORPI).forEach(function (k) { var Rk = piano({ corpo: k, th: p.th, mu: p.mu, m: p.m, R: p.R, L: p.L }), S = U.campiona(function (tt) { return tt <= Rk.tempo ? Rk.a * tt : NaN; }, 0, tf, 150); ser.push({ x: S.x, y: S.y, col: COLC[k] }); });
  var ab = GR * Math.sin(t), tb = Math.sqrt(2 * p.L / ab), Sb = U.campiona(function (tt) { return tt <= tb ? ab * tt : NaN; }, 0, tf, 150); ser.push({ x: Sb.x, y: Sb.y, col: COL.gr });
  U.grafico(cg, cop ? [] : ser, { xlab: 't (s)', ylab: 'v del centro (m/s)', xmin: 0, xmax: tf, ymin: 0, vert: ta === null ? [] : [{ x: ta, col: 'rgba(255,255,255,0.5)' }] });
  UI.kv.innerHTML = U.kvHtml([['accelerazione del centro', f3(R.a) + ' m/s²' + (R.rotola ? ' = g sin θ/(1 + k)' : ' = g(sin θ − μ cos θ)')], ['attrito minimo per rotolare', f3(R.muMin) + ' = k tan θ/(1 + k)'], ['forza d\'attrito', f3(R.attrito) + ' N' + (R.rotola ? ' (statico)' : ' (dinamico)')],
   ['in fondo', 'v = ' + f3(R.v) + ' m/s dopo ' + f3(R.tempo) + ' s'], ['energia cinetica', 'traslazione ' + f3(R.Kt) + ' J + rotazione ' + f3(R.Kr) + ' J'], ['dissipata dall\'attrito', f3(R.persa) + ' J']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genPiano(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

function toolBiliardo(el, opts) {
 var st = U.nuovoStato(); st.par = { m: 0.17, R: 0.028, J: 0.3, hq: 1.8, mu: 0.2 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var L = [['hq', 'quota del colpo h/R', 0, 2, 0.05, ''], ['J', 'impulso J', 0.05, 1, 0.05, 'N·s'], ['mu', 'attrito μ', 0.05, 0.5, 0.01, ''], ['m', 'massa m', 0.1, 0.3, 0.01, 'kg'], ['R', 'raggio R', 0.02, 0.04, 0.001, 'm']];
 var an = U.animazione(st, function () { return Math.max(biliardo(st.par).t * 1.5, 0.2); }, function () { upd(); });
 var sx = [box, an, cv, cg,
  h('div', { class: 'nt', html: '▶ Avvia: la visuale segue la palla e scorre il panno (tacche ogni 2 cm, tutto in scala). <span class="leg" style="background:' + COL.x + '"></span>v del centro · <span class="leg" style="background:' + COL.a + '"></span>ωR (ω positiva = in avanti). Dove le due curve si incontrano smette di strisciare. Colpita a 7R/5 rotola subito; colpita sotto il centro parte con rotazione all\'indietro (effetto "a rientrare") e rallenta finché non rotola.' })];
 var UI = U.struttura(el, 'Palla da biliardo: striscia, poi rotola', sx, [['btempo', 'Tempo di strisciamento'], ['bvfin', 'Velocità finale'], ['bquota', 'Dove colpire']], nuova);
 var esito = U.esitoFn('b8', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); cursoriDa(box, st, L, upd); }
  var p = st.par, B = biliardo(p), T = tela(cv), c = T.c, W = T.W, H = T.H, rp = Math.min(H * 0.3, 70), cx = W * 0.35, yt = H - 24, cy = yt - rp;
  c.fillStyle = 'rgba(81,207,102,0.25)'; c.fillRect(0, yt, W, 8);
  var ta = an.tempo(cop), t1 = ta === null ? 0 : Math.min(ta, B.t), dopo = ta === null ? 0 : ta - t1;
  if (ta !== null) U.terreno(c, W, yt + 1, 0.02 * rp / p.R, (B.v0 * t1 + 0.5 * B.a * t1 * t1 + B.vf * dopo) * rp / p.R);
  ruota(c, cx, cy, rp, PI / 2 - (B.w0 * t1 + 0.5 * B.alfa * t1 * t1 + B.wf * dopo), '#fff', true);
  if (ta !== null) {
   var striscia = B.u0 !== 0 && ta < B.t, kv = 70 / Math.max(Math.abs(B.v0), Math.abs(B.w0 * p.R), 1e-9);
   U.freccia(c, cx, cy, cx + B.v(ta) * kv, cy, COL.x, 2.5, 'v'); testo(c, 'v = ' + f3(B.v(ta)) + ' m/s', W * 0.62, 20, COL.x); testo(c, 'ωR = ' + f3(B.wR(ta)) + ' m/s', W * 0.62, 38, COL.a); testo(c, striscia ? 'striscia' : 'rotola: v = ωR', W * 0.62, 56, striscia ? COL.no : COL.ok);
   if (striscia) U.freccia(c, cx, yt, cx - Math.sign(B.u0) * 40, yt, COL.no, 2, 'attrito');
  } else {
  var hy = yt - p.hq * rp; c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.moveTo(cx - rp - 120, yt - 1.4 * rp); c.lineTo(cx + rp + 20, yt - 1.4 * rp); c.stroke(); c.setLineDash([]); testo(c, '7R/5', cx + rp + 24, yt - 1.4 * rp + 4, 'rgba(255,255,255,0.6)');
  var dx = Math.sqrt(Math.max(0, rp * rp - Math.pow(hy - cy, 2))); c.strokeStyle = '#d6a15a'; c.lineWidth = 5; c.beginPath(); c.moveTo(cx - dx - 120, hy); c.lineTo(cx - dx - 6, hy); c.stroke(); c.lineWidth = 1;
  if (!cop) {
   testo(c, 'v₀ = ' + f3(B.v0) + ' m/s, ω₀R = ' + f3(B.w0 * p.R) + ' m/s', W * 0.55, 20, '#fff');
   testo(c, B.u0 === 0 ? 'rotola subito' : 'striscia per ' + f3(B.t) + ' s, poi rotola a ' + f3(B.vf) + ' m/s', W * 0.55, 38, '#fff');
   if (Math.abs(B.u0) > 1e-12) U.freccia(c, cx, yt, cx - Math.sign(B.u0) * 40, yt, COL.no, 2, 'attrito');
  }
  }
  var tf = Math.max(B.t * 1.5, 0.2), Sv = U.campiona(B.v, 0, tf, 200), Sw = U.campiona(B.wR, 0, tf, 200);
  U.grafico(cg, cop ? [] : [{ x: Sv.x, y: Sv.y, col: COL.x }, { x: Sw.x, y: Sw.y, col: COL.a }], { xlab: 't (s)', ylab: 'm/s', xmin: 0, xmax: tf, vert: [{ x: B.t, col: 'rgba(255,255,255,0.5)' }].concat(ta === null ? [] : [{ x: ta, col: COL.v }]) });
  UI.kv.innerHTML = U.kvHtml([['subito dopo il colpo', 'v₀ = J/m = ' + f3(B.v0) + ' m/s, ω₀ = J(h − R)/I = ' + f3(B.w0) + ' rad/s'], ['strisciamento del contatto', f3(B.u0) + ' m/s = v₀ − ω₀R'], ['durata', f3(B.t) + ' s = |v₀ − ω₀R|/((7/2)μg)'],
   ['spazio strisciando', f3(B.x) + ' m'], ['velocità finale', f3(B.vf) + ' m/s = (5v₀ + 2ω₀R)/7'], ['energia dissipata', f3(B.persa) + ' J']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genBiliardo(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

function toolCuneo(el, opts) {
 var st = U.nuovoStato(); st.par = { corpo: 'sfera', M: 3, m: 1, al: 35, h: 0.5 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {}), sel = selCorpo(st, upd);
 var L = [['M', 'massa del cuneo M', 0.5, 10, 0.5, 'kg'], ['m', 'massa del corpo m', 0.5, 5, 0.5, 'kg'], ['al', 'inclinazione α', 10, 70, 1, '°'], ['h', 'discesa in verticale h', 0.1, 1, 0.05, 'm']];
 var an = U.animazione(st, function () { return cuneo(st.par).tempo; }, function () { upd(); });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'corpo' }), sel]), box, an, cv, cg,
  h('div', { class: 'nt', html: '▶ Avvia: il corpo scende di h e il cuneo scappa dall\'altra parte; il centro di massa non si sposta in orizzontale. <span class="leg" style="background:' + COL.x + '"></span>velocità del cuneo · <span class="leg" style="background:' + COL.a + '"></span>velocità del corpo rispetto al cuneo, lungo la faccia. Il tratteggio è la traiettoria del centro del corpo vista da terra: una retta più ripida della faccia.' })];
 var UI = U.struttura(el, 'Corpo che rotola su un cuneo libero', sx, [['kA', 'Accelerazione del cuneo'], ['krel', 'Accelerazione relativa'], ['kvel', 'Velocità del cuneo']], nuova);
 var esito = U.esitoFn('b8', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); sel.value = st.par.corpo; cursoriDa(box, st, L, upd); }
  var p = st.par, R = cuneo(p), T = tela(cv), c = T.c, W = T.W, H = T.H, t = p.al * RAD, yb = H - 16, hw = Math.min(H - 50, (W * 0.45) * Math.tan(t)), bw = hw / Math.tan(t), xr = W * 0.62, ta = an.tempo(cop), k = 0.65 * hw / p.h, u = 0.35, sp = 0, trac = null;
  if (ta !== null) { var Xf = 0.5 * R.A * R.tempo * R.tempo * k; xr = Math.max(bw + 24, Math.min(xr, W - 12 - Xf)) + 0.5 * R.A * ta * ta * k; sp = 0.5 * R.srel * ta * ta * k; u = 0.88 - sp * Math.sin(t) / hw; }
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, yb, W, 4);
  c.fillStyle = 'rgba(77,212,255,0.18)'; c.strokeStyle = COL.x; c.beginPath(); c.moveTo(xr - bw, yb); c.lineTo(xr, yb); c.lineTo(xr, yb - hw); c.closePath(); c.fill(); c.stroke();
  var rp = 16, sx0 = xr - bw + u * bw - rp * Math.sin(t), sy0 = yb - u * hw - rp * Math.cos(t);
  ruota(c, sx0, sy0, rp, 0.3 + sp / rp, COLC[p.corpo], p.corpo === 'cilindro' || p.corpo === 'sfera');
  if (ta !== null) testo(c, 'cuneo ' + f3(R.A * ta) + ' m/s · corpo rispetto al cuneo ' + f3(R.srel * ta) + ' m/s', 12, 18, '#fff');
  else if (!cop) {
   U.freccia(c, xr - bw / 2, yb - 10, xr - bw / 2 + 50, yb - 10, COL.x, 2, 'A');
   var ax = -R.srel * Math.cos(t) + R.A, ay = -R.srel * Math.sin(t), am = Math.hypot(ax, ay), dx = ax / am, dy = ay / am;
   c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,107,154,0.7)'; c.beginPath(); c.moveTo(sx0 - dx * 200, sy0 + dy * 200); c.lineTo(sx0 + dx * 200, sy0 - dy * 200); c.stroke(); c.setLineDash([]);
   testo(c, 'A = ' + f3(R.A) + ' m/s², s̈ = ' + f3(R.srel) + ' m/s²', 12, 18, '#fff');
  }
  var tf = R.tempo, SV = U.campiona(function (tt) { return R.A * tt; }, 0, tf, 100), SR = U.campiona(function (tt) { return R.srel * tt; }, 0, tf, 100);
  U.grafico(cg, cop ? [] : [{ x: SV.x, y: SV.y, col: COL.x }, { x: SR.x, y: SR.y, col: COL.a }], { xlab: 't (s)', ylab: 'm/s', xmin: 0, xmax: tf, ymin: 0, vert: ta === null ? [] : [{ x: ta, col: 'rgba(255,255,255,0.5)' }] });
  UI.kv.innerHTML = U.kvHtml([['accelerazione del cuneo', f3(R.A) + ' m/s² = mg sin α cos α/((1 + k)(M + m) − m cos²α)'], ['del corpo lungo la faccia', f3(R.srel) + ' m/s² (con il cuneo fermo: ' + f3(R.fisso) + ')'], ['attrito sul corpo', f3(R.attrito) + ' N = k·m·s̈'],
   ['dopo una discesa h', 'cuneo ' + f3(R.V) + ' m/s, corpo ' + f3(R.vrel) + ' m/s rispetto al cuneo, in ' + f3(R.tempo) + ' s']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genCuneo(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

function toolCupola(el, opts) {
 var st = U.nuovoStato(); st.par = { corpo: 'sfera', Rc: 1, r: 0.1, m: 1, th: 30 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {}), sel = selCorpo(st, upd);
 var L = [['Rc', 'raggio della cupola R', 0.3, 3, 0.1, 'm'], ['r', 'raggio del corpo r', 0.02, 0.5, 0.01, 'm'], ['m', 'massa m', 0.5, 10, 0.5, 'kg'], ['th', 'posizione θ dalla verticale', 0, 90, 0.5, '°']];
 var moto = null, chiave = '';
 function traccia() { var p = st.par, k = [p.corpo, p.Rc, p.r].join('/'); if (k !== chiave) { chiave = k; moto = motoCupola(p); } return moto; }
 var an = U.animazione(st, function () { return traccia().T; }, function () { upd(); });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'corpo' }), sel]), box, an, cv, cg,
  h('div', { class: 'nt', html: '▶ Avvia: il corpo parte quasi da fermo in cima (da 3°), rotola, si stacca e cade. <span class="leg" style="background:' + COL.x + '"></span>N/mg · <span class="leg" style="background:' + COL.no + '"></span>attrito/mg necessario per rotolare. Dove N arriva a zero (cos θ = 2/(3 + k)) il corpo si stacca; poco prima l\'attrito necessario supera qualunque μ, quindi in pratica comincia a strisciare un po\' prima.' })];
 var UI = U.struttura(el, 'Corpo che rotola giù da una cupola', sx, [['dang', 'Angolo di distacco'], ['dvel', 'Velocità al distacco'], ['dnorm', 'Forza normale']], nuova);
 var esito = U.esitoFn('b8', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); sel.value = st.par.corpo; cursoriDa(box, st, L, upd); }
  var p = st.par, R = cupola(p), T = tela(cv), c = T.c, W = T.W, H = T.H, ta = an.tempo(cop), q = ta === null ? null : traccia().f(ta), th = q ? Math.min(R.thd, Math.atan2(q[0], q[1]) / RAD) : Math.min(p.th, R.thd), sc = Math.min(W * 0.4, H * 0.8) / (p.Rc + 2 * p.r), cx = W / 2, cy = H - 12;
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.arc(cx, cy, p.Rc * sc, PI, 2 * PI); c.fill();
  c.setLineDash([4, 4]); c.strokeStyle = 'rgba(250,204,21,0.6)'; var td = R.thd * RAD; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + R.D * sc * 1.15 * Math.sin(td), cy - R.D * sc * 1.15 * Math.cos(td)); c.stroke(); c.setLineDash([]);
  var t = th * RAD, bx = cx + R.D * sc * Math.sin(t), by = cy - R.D * sc * Math.cos(t);
  if (q) { bx = cx + q[0] * sc; by = cy - q[1] * sc; }
  ruota(c, bx, by, p.r * sc, PI / 2 - (q ? q[2] : R.D * t / p.r), COLC[p.corpo], p.corpo === 'cilindro' || p.corpo === 'sfera');
  if (!cop) testo(c, q && q[3] > 0.5 ? 'staccato a ' + f3(R.thd) + '°: ora è un proiettile' : !q && p.th > R.thd ? 'si è già staccato a ' + f3(R.thd) + '°' : 'v = ' + f3(R.v(th)) + ' m/s, N = ' + f3(R.N(th)) + ' N', 12, 18, '#fff');
  var SN = U.campiona(function (x) { return R.N(x) / (p.m * GR); }, 0, R.thd, 150), SF = U.campiona(function (x) { return R.attrito(x) / (p.m * GR); }, 0, R.thd, 150);
  U.grafico(cg, cop ? [] : [{ x: SN.x, y: SN.y, col: COL.x }, { x: SF.x, y: SF.y, col: COL.no }], { xlab: 'θ (°)', ylab: 'forza / mg', xmin: 0, xmax: 90, vert: [{ x: th, col: 'rgba(255,255,255,0.5)' }, { x: R.thd, col: 'rgba(250,204,21,0.6)' }] });
  UI.kv.innerHTML = U.kvHtml([['si stacca a', f3(R.thd) + '° (cos θ = 2/(3 + k) = ' + f3(R.cd) + ')'], ['velocità al distacco', f3(R.vd) + ' m/s, ω = ' + f3(R.wd) + ' rad/s'], ['in θ', p.th > R.thd ? '—' : 'v = ' + f3(R.v(th)) + ' m/s, N = ' + f3(R.N(th)) + ' N, attrito ' + f3(R.attrito(th)) + ' N'],
   ['μ necessario in θ', p.th > R.thd ? '—' : f3(R.muServe(th))]]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genCupola(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'piano', title: 'Rotolamento su un piano inclinato', units: ['c9-7'] },
 { id: 'biliardo', title: 'Palla da biliardo: striscia, poi rotola', units: ['c9-9'] },
 { id: 'cuneo', title: 'Corpo che rotola su un cuneo libero', units: ['c9-8'] },
 { id: 'cupola', title: 'Corpo che rotola giù da una cupola', units: ['c9-10'] },
 { id: 'pacc', title: 'Piano inclinato: accelerazione', units: ['c9-7'], nascosto: true },
 { id: 'pmu', title: 'Piano inclinato: attrito minimo', units: ['c9-7'], nascosto: true },
 { id: 'pvel', title: 'Piano inclinato: velocità con l\'energia', units: ['c9-10'], nascosto: true },
 { id: 'btempo', title: 'Biliardo: tempo di strisciamento', units: ['c9-9'], nascosto: true },
 { id: 'bvfin', title: 'Biliardo: velocità finale', units: ['c9-9'], nascosto: true },
 { id: 'bquota', title: 'Biliardo: dove colpire', units: ['c9-9'], nascosto: true },
 { id: 'kA', title: 'Cuneo libero: accelerazione del cuneo', units: ['c9-8'], nascosto: true },
 { id: 'krel', title: 'Cuneo libero: accelerazione relativa', units: ['c9-8'], nascosto: true },
 { id: 'kvel', title: 'Cuneo libero: velocità del cuneo', units: ['c9-8'], nascosto: true },
 { id: 'dang', title: 'Cupola: angolo di distacco', units: ['c9-10'], nascosto: true },
 { id: 'dvel', title: 'Cupola: velocità al distacco', units: ['c9-10'], nascosto: true },
 { id: 'dnorm', title: 'Cupola: forza normale', units: ['c9-10'], nascosto: true }
];
var FN = { piano: toolPiano, biliardo: toolBiliardo, cuneo: toolCuneo, cupola: toolCupola };
g.AtlasFisB8 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = FN[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); });
 },
 _core: { CORPI: CORPI, piano: piano, genPiano: genPiano, biliardo: biliardo, genBiliardo: genBiliardo, cuneo: cuneo, genCuneo: genCuneo, motoCupola: motoCupola, cupola: cupola, genCupola: genCupola, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB8;
})(typeof window !== 'undefined' ? window : globalThis);
