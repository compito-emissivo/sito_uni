/* Fisica · Blocco 8 · Calcoli e domande dei laboratori (figure e comandi stanno nei file lab_*.js, su core/lab.js): (1) corpi che scendono lungo un piano inclinato (anello, cilindro, guscio, sfera):
 * rotolamento puro o, se l'attrito non basta, rotolamento con strisciamento; (2) palla da biliardo colpita da una stecca a
 * quota h: striscia, poi rotola (tempo, spazio, velocità finale, quota per rotolare subito); (3) corpo che rotola su un
 * cuneo libero di scorrere sul piano (accelerazioni del cuneo e del corpo); (4) corpo che rotola giù dalla cima di una
 * cupola (cilindro o sfera fissi): angolo e velocità di distacco, forza normale lungo la discesa.
 * Calcoli in forma chiusa; i test (tests/atlante_fisica_b8_test.js) li ricontrollano con equazioni di Lagrange e con le
 * forze d'attrito integrate numericamente, scritte a parte.
 * Domande "Prevedi": gen… dà testo, opzioni, parametri della figura e strumento (anche nascosto) a cui va l'esito 'atlas-b8-<tool>-<n>'. */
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

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'piano', title: 'Rotolamento su un piano inclinato', units: ['c9-7'], largo: true, desc: 'Gara tra sfera, cilindro, guscio e anello: quanta energia va a girare, quanto attrito serve per non strisciare.' },
 { id: 'biliardo', title: 'Palla da biliardo: striscia, poi rotola', units: ['c9-9'], largo: true, desc: 'Colpisci la palla più in alto o più in basso: prima striscia, poi v e ωR si incontrano e rotola.' },
 { id: 'cuneo', title: 'Corpo che rotola su un cuneo libero', units: ['c9-8'], largo: true, desc: 'Un corpo rotola su un cuneo che può scivolare: il cuneo arretra, il centro di massa scende dritto.' },
 { id: 'cupola', title: 'Corpo che rotola giù da una cupola', units: ['c9-10'], largo: true, desc: 'Un corpo rotola giù da una cupola: la spinta N cala fino a zero, il corpo si stacca e vola.' },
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
g.AtlasFisB8 = {
 version: '2.0', tools: TOOLS,
 mount: function (el, opts) { g.FisLab.apri(el, opts, 8, TOOLS); },
 _core: { CORPI: CORPI, piano: piano, genPiano: genPiano, biliardo: biliardo, genBiliardo: genBiliardo, cuneo: cuneo, genCuneo: genCuneo, motoCupola: motoCupola, cupola: cupola, genCupola: genCupola, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB8;
})(typeof window !== 'undefined' ? window : globalThis);
