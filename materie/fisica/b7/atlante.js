/* Fisica · Blocco 7 · Laboratori: (1) momenti d'inerzia dei corpi più comuni e teorema di Steiner, con l'energia cinetica di
 * rotazione; (2) carrucola con massa (macchina di Atwood o corpo sul tavolo con attrito): accelerazione, tensioni diverse
 * sui due rami, velocità dopo una discesa; (3) asta incernierata a un estremo lasciata cadere: ω, α e reazione del perno
 * lungo la caduta; (4) scala che scivola tra muro e pavimento lisci: velocità, reazioni e distacco dal muro (scheda cap. 9 es. 20).
 * Calcoli in forma chiusa; i test (tests/atlante_fisica_b7_test.js) li ricontrollano con integrali numerici sulle figure e con
 * equazioni di Lagrange integrate numericamente, scritte a parte.
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b7-<tool>-<n>', ok). */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../core/ui.js') : null);
var PI = Math.PI, GR = 9.81, RAD = PI / 180, f3 = function (x) { return N.fmt(x, 3); };

/* ================= momenti d'inerzia ================= */
/* forme: coefficiente k di I_cm = k·M·D², con D la misura indicata (asse per il CM; per le figure piane asse perpendicolare) */
var FORME = {
 asta: { nome: 'asta sottile (asse perpendicolare)', mis: 'lunghezza L', k: 1 / 12, frase: 'un\'asta sottile lunga' },
 disco: { nome: 'disco o cilindro pieno (asse)', mis: 'raggio R', k: 1 / 2, frase: 'un disco pieno di raggio' },
 anello: { nome: 'anello o cilindro cavo sottile (asse)', mis: 'raggio R', k: 1, frase: 'un anello sottile di raggio' },
 sfera: { nome: 'sfera piena', mis: 'raggio R', k: 2 / 5, frase: 'una sfera piena di raggio' },
 guscio: { nome: 'guscio sferico sottile', mis: 'raggio R', k: 2 / 3, frase: 'un guscio sferico sottile di raggio' },
 quadrato: { nome: 'lastra quadrata (asse perpendicolare)', mis: 'lato a', k: 1 / 6, frase: 'una lastra quadrata di lato' }
};
/* p = {forma, M (kg), D (m), d (m, distanza dell'asse dal CM), w (rad/s)} */
function inerzia(p) {
 var Icm = FORME[p.forma].k * p.M * p.D * p.D, I = Icm + p.M * p.d * p.d;
 return { Icm: Icm, I: I, K: 0.5 * I * p.w * p.w, raggio: Math.sqrt(I / p.M) };
}
function genInerzia(tipo) {
 var e = { tipo: tipo, tool: tipo }, chiavi = Object.keys(FORME), forma = chiavi[U.rnd(0, chiavi.length - 1)], F = FORME[forma];
 var M = U.rnd(1, 40) / 2, D = U.rnd(2, 20) / 10, w = U.rnd(2, 30);
 var d = tipo === 'iestremo' ? (forma === 'asta' || forma === 'quadrato' ? D / 2 : D) : U.rnd(1, 20) / 10;
 if (tipo === 'iestremo' && forma === 'quadrato') d = D / Math.SQRT2;
 var P = { forma: forma, M: M, D: D, d: d, w: w }, R = inerzia(P), dati = 'Hai ' + F.frase + ' ' + f3(D) + ' m, di massa ' + f3(M) + ' kg. ';
 e.par = P;
 if (tipo === 'isteiner') {
  var o = U.opzioniNum(R.I, [R.Icm, R.Icm + M * d, R.Icm - M * d * d, M * d * d, 2 * R.Icm + M * d * d], 'kg·m²');
  e.opz = o.opz; e.ok = o.ok; e.atteso = R.I; e.testo = dati + 'Quanto vale il momento d\'inerzia rispetto a un asse parallelo a quello per il centro di massa, a ' + f3(d) + ' m da esso?';
  e.sol = 'I_cm = ' + f3(F.k) + '·M·' + (forma === 'quadrato' ? 'a²' : forma === 'asta' ? 'L²' : 'R²') + ' = ' + f3(R.Icm) + ' kg·m². Steiner: I = I_cm + Md² = ' + f3(R.Icm) + ' + ' + f3(M * d * d) + ' = ' + f3(R.I) + ' kg·m². L\'asse per il CM dà sempre il minimo.';
 } else if (tipo === 'iestremo') {
  var o2 = U.opzioniNum(R.I, [R.Icm, 4 * R.Icm, M * d * d, R.Icm + M * D * D, 2 * R.Icm], 'kg·m²');
  var dove = forma === 'asta' ? 'un asse perpendicolare per un estremo' : forma === 'quadrato' ? 'un asse perpendicolare per uno spigolo' : 'un asse parallelo a quello del CM, tangente al bordo';
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = R.I; e.testo = dati + 'Quanto vale il momento d\'inerzia rispetto a ' + dove + '?';
  e.sol = 'L\'asse è a d = ' + f3(d) + ' m dal CM. I = I_cm + Md² = ' + f3(R.Icm) + ' + ' + f3(M * d * d) + ' = ' + f3(R.I) + ' kg·m²' + (forma === 'asta' ? ' = ML²/3.' : forma === 'quadrato' ? ' = 2Ma²/3.' : '.');
 } else {
  var o3 = U.opzioniNum(R.K, [0.5 * R.Icm * w * w, R.I * w * w, 0.5 * M * w * w * d * d, 0.5 * R.I * w], 'J');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = R.K; e.testo = dati + 'Gira a ' + w + ' rad/s attorno a un asse parallelo a quello per il CM, a ' + f3(d) + ' m da esso. Quanta energia cinetica ha?';
  e.sol = 'I = I_cm + Md² = ' + f3(R.I) + ' kg·m², K = ½Iω² = ' + f3(R.K) + ' J. È anche ½Mv_cm² + ½I_cmω² (v_cm = ωd): ' + f3(0.5 * M * w * w * d * d) + ' + ' + f3(0.5 * R.Icm * w * w) + ' J.';
 }
 return e;
}

/* ================= carrucola con massa ================= */
/* p = {modo: 'atwood' | 'tavolo', m1, m2 (kg; m2 è sempre appesa), M (kg, carrucola = disco pieno), mu (attrito di m1 sul tavolo), h (m di discesa)} */
function carrucola(p) {
 var den = p.m1 + p.m2 + p.M / 2, spinta = p.modo === 'atwood' ? (p.m2 - p.m1) * GR : p.m2 * GR - p.mu * p.m1 * GR, a = spinta / den, ferma = false;
 if (p.modo === 'tavolo' && a < 0) { a = 0; ferma = true; } // l'attrito statico (preso uguale a quello dinamico) la tiene ferma
 var T1 = p.modo === 'atwood' ? p.m1 * (GR + a) : (ferma ? p.m2 * GR : p.m1 * (a + p.mu * GR)), T2 = p.m2 * (GR - a);
 return { a: a, ferma: ferma, T1: T1, T2: T2, alfa: a, v: function (t) { return a * t; }, vh: Math.sqrt(2 * Math.abs(a) * p.h), senza: spinta / (p.m1 + p.m2) };
}
function genCarrucola(tipo) {
 var e = { tipo: tipo, tool: tipo }, modo = U.rnd(0, 1) ? 'atwood' : 'tavolo', m1 = U.rnd(1, 20) / 2, m2, M = U.rnd(1, 20) / 2, mu = modo === 'tavolo' ? U.rnd(1, 6) / 10 : 0;
 m2 = modo === 'atwood' ? m1 + U.rnd(1, 16) / 2 : Math.ceil(mu * m1 * 2) / 2 + U.rnd(1, 16) / 2;
 var P = { modo: modo, m1: m1, m2: m2, M: M, mu: mu, h: U.rnd(5, 30) / 10 }, R = carrucola(P), den = m1 + m2 + M / 2;
 var dati = modo === 'atwood' ? 'Macchina di Atwood: ' + f3(m1) + ' kg e ' + f3(m2) + ' kg appesi ai due capi di un filo su una carrucola (disco pieno) di ' + f3(M) + ' kg; il filo non scivola. '
  : 'Un blocco di ' + f3(m1) + ' kg su un tavolo (attrito μ = ' + f3(mu) + ') è legato con un filo che passa su una carrucola (disco pieno, ' + f3(M) + ' kg) a un peso di ' + f3(m2) + ' kg che pende; il filo non scivola. ';
 e.par = P;
 if (tipo === 'cacc') {
  var o = U.opzioniNum(R.a, [R.senza, (R.senza * (m1 + m2)) / (m1 + m2 + M), m2 * GR / den, R.senza * (m1 + m2) / (m1 + m2 + M / 4)], 'm/s²');
  e.opz = o.opz; e.ok = o.ok; e.atteso = R.a; e.testo = dati + 'Con che accelerazione si muovono?';
  e.sol = 'Ogni corpo ha la sua equazione e la carrucola Iα = (T₂ − T₁)R con I = MR²/2 e a = αR. Sommando: a = (forza motrice)/(m₁ + m₂ + M/2) = ' + f3(R.a) + ' m/s². La carrucola conta come una massa M/2 in più: senza massa verrebbe ' + f3(R.senza) + ' m/s².';
 } else if (tipo === 'cdiff') {
  var dT = R.T2 - R.T1, o2 = U.opzioniNum(dT, [0, M * R.a, M * GR / 2, m2 * GR - m1 * GR], 'N');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = dT; e.testo = dati + 'Quanto vale la differenza T₂ − T₁ tra la tensione del ramo con il peso di ' + f3(m2) + ' kg e quella dell\'altro ramo?';
  e.sol = 'T₁ = ' + f3(R.T1) + ' N, T₂ = ' + f3(R.T2) + ' N. Non sono uguali perché devono far girare la carrucola: (T₂ − T₁)R = Iα = (MR²/2)(a/R) ⇒ T₂ − T₁ = Ma/2 = ' + f3(dT) + ' N.';
 } else {
  var o3 = U.opzioniNum(R.vh, [Math.sqrt(2 * GR * P.h), Math.sqrt(2 * Math.abs(R.senza) * P.h), Math.sqrt(Math.abs(R.a) * P.h), 2 * R.a * P.h], 'm/s');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = R.vh; e.testo = dati + 'Partono da fermi: che velocità hanno quando il peso è sceso di ' + f3(P.h) + ' m?';
  e.sol = 'Energia: lavoro delle forze = ' + (modo === 'atwood' ? '(m₂ − m₁)gh' : '(m₂ − μm₁)gh') + ' = ½(m₁ + m₂)v² + ½Iω² con ω = v/R, cioè ½(m₁ + m₂ + M/2)v². v = √(2ah) = ' + f3(R.vh) + ' m/s.';
 }
 return e;
}

/* ================= asta incernierata ================= */
/* p = {L (m), m (kg), th0 (° sotto l'orizzontale di partenza, negativo = sopra), th (° posizione osservata)}; θ cresce scendendo */
function asta(p) {
 var L = p.L, m = p.m, s0 = Math.sin(p.th0 * RAD);
 var w2 = function (th) { return Math.max(0, 3 * GR * (Math.sin(th * RAD) - s0) / L); }, al = function (th) { return 1.5 * GR * Math.cos(th * RAD) / L; };
 var reaz = function (th) { var t = th * RAD, A = al(th), W = w2(th), ax = -L / 2 * (Math.sin(t) * A + Math.cos(t) * W), ay = -L / 2 * (Math.cos(t) * A - Math.sin(t) * W); return [m * ax, m * ay + m * GR]; };
 return { w: function (th) { return Math.sqrt(w2(th)); }, al: al, reaz: reaz, vPunta: Math.sqrt(3 * GR * L * (1 - s0)), Ry0: m * GR * (1 - 0.75 * Math.pow(Math.cos(p.th0 * RAD), 2)), alfa0: al(p.th0) };
}
function genAsta(tipo) {
 var e = { tipo: tipo, tool: tipo }, L = U.rnd(3, 30) / 10, m = U.rnd(1, 20) / 2, th0 = tipo === 'areaz' || tipo === 'aalfa' ? U.rnd(-12, 12) * 5 : U.rnd(-16, 16) * 5;
 var P = { L: L, m: m, th0: th0, th: th0 }, R = asta(P), dove = th0 === 0 ? 'orizzontale' : Math.abs(th0) + '° ' + (th0 > 0 ? 'sotto' : 'sopra') + ' l\'orizzontale';
 var dati = 'Un\'asta uniforme di ' + f3(m) + ' kg, lunga ' + f3(L) + ' m, è incernierata a un estremo (perno senza attrito) e viene lasciata da ferma ' + dove + '. ';
 e.par = P;
 if (tipo === 'aalfa') {
  var c = Math.cos(th0 * RAD), o = U.opzioniNum(R.alfa0, [GR * c / L, 3 * GR / (2 * L), 2 * GR * c / L, 3 * GR * c / L, 1.5 * GR * Math.sin(th0 * RAD) / L], 'rad/s²');
  e.opz = o.opz; e.ok = o.ok; e.atteso = R.alfa0; e.testo = dati + 'Quanto vale l\'accelerazione angolare appena lasciata?';
  e.sol = 'Momento del peso rispetto al perno: mg(L/2)cos θ₀ (braccio = distanza orizzontale del CM). I = mL²/3, quindi α = 3g cos θ₀/(2L) = ' + f3(R.alfa0) + ' rad/s². Non dipende dalla massa.';
 } else if (tipo === 'apunta') {
  P.th = 90; var o2 = U.opzioniNum(R.vPunta, [Math.sqrt(2 * GR * L * (1 - Math.sin(th0 * RAD))), Math.sqrt(GR * L * (1 - Math.sin(th0 * RAD)) * 1.5), Math.sqrt(3 * GR * L), Math.sqrt(6 * GR * L * (1 - Math.sin(th0 * RAD)))], 'm/s');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = R.vPunta; e.testo = dati + 'Con che velocità passa l\'estremo libero nel punto più basso (asta verticale)?';
  e.sol = 'Energia: il CM scende di (L/2)(1 − sin θ₀); ½(mL²/3)ω² = mg(L/2)(1 − sin θ₀) ⇒ ω² = 3g(1 − sin θ₀)/L. L\'estremo va a v = ωL = √(3gL(1 − sin θ₀)) = ' + f3(R.vPunta) + ' m/s: più di un sasso lasciato cadere dalla stessa quota.';
 } else {
  var c2 = Math.cos(th0 * RAD), o3 = U.opzioniNum(R.Ry0, [m * GR, m * GR / 2, m * GR * (1 - 0.5 * c2 * c2), m * GR * 0.25 * c2 * c2, m * GR * (1 - 0.75 * c2)], 'N');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = R.Ry0; e.testo = dati + 'Quanto vale la componente verticale della forza del perno appena lasciata?';
  e.sol = 'All\'inizio ω = 0: il CM ha solo l\'accelerazione tangenziale α·L/2 = (3g/4)cos θ₀, la cui componente verticale è (3g/4)cos²θ₀ verso il basso. m·a_y = R_y − mg ⇒ R_y = mg(1 − ¾cos²θ₀) = ' + f3(R.Ry0) + ' N (da orizzontale: mg/4). Il perno regge meno del peso perché il CM accelera verso il basso.';
 }
 return e;
}

/* cadute nel tempo: { T, f(t) → [angolo (rad), velocità angolare] } */
function motoAsta(p) { // da θ₀ alla verticale: θ″ = α(θ)
 var R = asta(p), E = N.rk4Evento(function (t, y) { return [y[1], R.al(y[0] / RAD)]; }, [p.th0 * RAD, 0], 0, 1e-3, function (t, y) { return y[0] >= PI / 2; }, 60);
 if (!E) return null; var S = N.rk4(function (t, y) { return [y[1], R.al(y[0] / RAD)]; }, [p.th0 * RAD, 0], 0, E.t, 2000); return { T: E.t, f: U.interpola(S.t, S.y) };
}
/* scala: prima del distacco α″ = −(3g/2L) cos α; dopo, il CM va in orizzontale a velocità costante e resta la reazione del pavimento.
 * f(t) → [α, |ω|, x del CM, staccata]; finisce quando la scala è a terra */
function motoScala(p) {
 var L = p.L, R = scala(p), aS = R.aStacco * RAD, d1 = function (t, y) { return [y[1], -1.5 * GR / L * Math.cos(y[0])]; }, E = N.rk4Evento(d1, [p.a0 * RAD, 0], 0, 1e-3, function (t, y) { return y[0] <= aS; }, 60);
 if (!E) return null; var S1 = N.rk4(d1, [p.a0 * RAD, 0], 0, E.t, 2000), vx = -L / 2 * Math.sin(aS) * E.y[1], xS = L / 2 * Math.cos(aS);
 var d2 = function (t, y) { var c = Math.cos(y[0]), s = Math.sin(y[0]); return [y[1], (-L / 2 * c * GR + L * L / 4 * s * c * y[1] * y[1]) / (L * L / 12 + L * L / 4 * c * c)]; };
 var F = N.rk4Evento(d2, E.y, E.t, 1e-3, function (t, y) { return y[0] <= 0; }, E.t + 60), S2 = N.rk4(d2, E.y, E.t, F.t, 2000);
 var Y = S1.y.map(function (y) { return [y[0], -y[1], L / 2 * Math.cos(y[0]), 0]; }).concat(S2.y.map(function (y, i) { return [y[0], -y[1], xS + vx * (S2.t[i] - E.t), 1]; }).slice(1));
 return { T: F.t, tStacco: E.t, vx: vx, f: U.interpola(S1.t.concat(S2.t.slice(1)), Y) };
}

/* ================= scala che scivola ================= */
/* p = {L (m), m (kg), a0 (° iniziali col pavimento), a (° osservati)}; muro e pavimento lisci */
function scala(p) {
 var L = p.L, m = p.m, s0 = Math.sin(p.a0 * RAD), sStacco = 2 * s0 / 3;
 var w = function (a) { return Math.sqrt(Math.max(0, 3 * GR * (s0 - Math.sin(a * RAD)) / L)); };
 var Nmuro = function (a) { var t = a * RAD; return 0.75 * m * GR * Math.cos(t) * (3 * Math.sin(t) - 2 * s0); };
 var Npav = function (a) { var t = a * RAD, s = Math.sin(t); return m * GR * (1 - 0.75 * (Math.cos(t) * Math.cos(t) + 2 * s * s0 - 2 * s * s)); };
 return { w: w, vcm: function (a) { return 0.5 * L * w(a); }, vPiede: function (a) { return L * Math.sin(a * RAD) * w(a); }, vCima: function (a) { return L * Math.cos(a * RAD) * w(a); },
  Nmuro: Nmuro, Npav: Npav, aStacco: Math.asin(sStacco) / RAD };
}
function genScala(tipo) {
 var e = { tipo: tipo, tool: tipo }, L = U.rnd(10, 60) / 10, m = U.rnd(4, 40) / 2, a0 = U.rnd(9, 17) * 5;
 var P = { L: L, m: m, a0: a0, a: a0 }, R = scala(P), dati = 'Una scala (asta uniforme) di ' + f3(m) + ' kg, lunga ' + f3(L) + ' m, è appoggiata a un muro liscio su un pavimento liscio e parte da ferma a ' + a0 + '° dal pavimento. ';
 e.par = P;
 if (tipo === 'sstacco') {
  var s0 = Math.sin(a0 * RAD), o = U.opzioniNum(R.aStacco, [Math.asin(0.4 * s0) / RAD, Math.asin(s0 / 2) / RAD, Math.asin(s0 / 3) / RAD, a0 * 2 / 3, 0], '°');
  P.a = R.aStacco;
  e.opz = o.opz; e.ok = o.ok; e.atteso = R.aStacco; e.testo = dati + 'A che angolo dal pavimento la scala si stacca dal muro?';
  e.sol = 'Finché tocca il muro, energia: ω² = 3g(sin α₀ − sin α)/L; la reazione del muro è m·ẍ_cm = (3mg/4)cos α(3 sin α − 2 sin α₀). Si annulla per sin α = (2/3)sin α₀: α = ' + f3(R.aStacco) + '° (scheda es. 20 f). Dopo non potrebbe tirare: la scala si stacca.';
 } else if (tipo === 'svcm') {
  var a = Math.round((R.aStacco + U.rnd(10, 80) / 100 * (a0 - R.aStacco)) * 10) / 10; P.a = a;
  var d = Math.sin(a0 * RAD) - Math.sin(a * RAD), o2 = U.opzioniNum(R.vcm(a), [Math.sqrt(GR * L * d), Math.sqrt(3 * GR * L * d), 0.5 * Math.sqrt(2 * GR * L * d), L * R.w(a)], 'm/s');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = R.vcm(a); e.testo = dati + 'Che velocità ha il centro di massa quando l\'angolo è sceso a ' + f3(a) + '°? (È ancora a contatto col muro.)';
  e.sol = 'Il CM sta sul cerchio di raggio L/2 centrato nello spigolo, quindi v_cm = (L/2)ω. Energia con I_cm = mL²/12: mg(L/2)(sin α₀ − sin α) = ½m(L/2)²ω² + ½(mL²/12)ω² = (mL²/6)ω² ⇒ v_cm = ½√(3gL(sin α₀ − sin α)) = ' + f3(R.vcm(a)) + ' m/s.';
 } else {
  var a2 = Math.round((R.aStacco + U.rnd(10, 80) / 100 * (a0 - R.aStacco)) * 10) / 10; P.a = a2;
  var o3 = U.opzioniNum(R.vPiede(a2), [R.vCima(a2), R.vcm(a2), L * R.w(a2), 2 * R.vcm(a2) * Math.cos(a2 * RAD)], 'm/s');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = R.vPiede(a2); e.testo = dati + 'Con che velocità scivola il piede della scala quando l\'angolo è sceso a ' + f3(a2) + '°? (È ancora a contatto col muro.)';
  e.sol = 'Il piede sta a x = L cos α: ẋ = L sin α·ω. Con ω² = 3g(sin α₀ − sin α)/L viene ' + f3(R.vPiede(a2)) + ' m/s (la cima scende a L cos α·ω = ' + f3(R.vCima(a2)) + ' m/s).';
 }
 return e;
}

/* rigenera finché la domanda ha 4 opzioni distinte */
function quattro(fn) { return function (tipo) { var e; for (var i = 0; i < 40; i++) { e = fn(tipo); if (e.opz && e.opz.length >= 4) return e; } return e; }; }
genInerzia = quattro(genInerzia); genCarrucola = quattro(genCarrucola); genAsta = quattro(genAsta); genScala = quattro(genScala);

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
function disco(c, x, y, r, col, w) { c.strokeStyle = col; c.lineWidth = w || 2; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.stroke(); c.lineWidth = 1; }

function toolInerzia(el, opts) {
 var st = U.nuovoStato(); st.par = { forma: 'asta', M: 2, D: 1, d: 0.5, w: 5 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var sel = U.selettore(Object.keys(FORME).map(function (k) { return [k, FORME[k].nome]; }), 'asta', function (v) { st.par.forma = v; st.ex = null; upd(); });
 var L = [['M', 'massa M', 0.5, 20, 0.5, 'kg'], ['D', 'misura (L, R o a)', 0.1, 2, 0.05, 'm'], ['d', 'distanza asse–CM d', 0, 2, 0.01, 'm'], ['w', 'velocità angolare ω', 0, 30, 0.5, 'rad/s']];
 var an = U.animazione(st, function () { return st.par.w > 0 ? 4 * PI / st.par.w : 0; }, function () { upd(); });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'corpo' }), sel]), box, an, cv, cg,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.a + '"></span>I(d) = I_cm + Md² (Steiner): parabola con il minimo sull\'asse per il CM. Il punto è l\'asse scelto. ▶ Avvia: due giri attorno all\'asse, alla velocità ω.' })];
 var UI = U.struttura(el, 'Momenti d\'inerzia e Steiner', sx, [['isteiner', 'Asse spostato'], ['iestremo', 'Asse sul bordo'], ['ienergia', 'Energia di rotazione']], nuova);
 var esito = U.esitoFn('b7', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); sel.value = st.par.forma; cursoriDa(box, st, L, upd); }
  var p = st.par, R = inerzia(p), F = FORME[p.forma], T = tela(cv), c = T.c, W = T.W, H = T.H, sc = Math.min(W, H) * 0.35 / Math.max(p.D, p.d + p.D / 2, 0.1), cx = W / 2 - p.d * sc / 2, cy = H / 2, ta = an.tempo(cop), tondo = p.forma !== 'asta' && p.forma !== 'quadrato';
  if (ta !== null) { sc = Math.min(W, H) * 0.44 / Math.max(p.d + (tondo ? p.D : p.forma === 'asta' ? p.D / 2 : p.D / Math.SQRT2), 0.1); cx = W / 2 - p.d * sc; c.save(); c.translate(W / 2, cy); c.rotate(-p.w * ta); c.translate(-W / 2, -cy); if (tondo) { c.strokeStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - p.D * sc); c.stroke(); } }
  c.fillStyle = 'rgba(96,165,250,0.25)'; c.strokeStyle = COL.v;
  if (p.forma === 'asta') { c.fillRect(cx - p.D * sc / 2, cy - 4, p.D * sc, 8); }
  else if (p.forma === 'quadrato') { c.fillRect(cx - p.D * sc / 2, cy - p.D * sc / 2, p.D * sc, p.D * sc); }
  else if (p.forma === 'anello' || p.forma === 'guscio') { disco(c, cx, cy, p.D * sc, COL.v, 4); }
  else { c.beginPath(); c.arc(cx, cy, p.D * sc, 0, 2 * PI); c.fill(); }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, 3, 0, 2 * PI); c.fill(); if (ta === null) testo(c, 'CM', cx - 8, cy - 8);
  if (ta !== null) { if (p.d > 0) U.freccia(c, cx, cy, cx, cy + Math.min(60, 10 + p.w * p.d * 6), COL.v, 2.2, ''); c.restore(); if (p.d > 0) testo(c, 'v_cm = ωd = ' + f3(p.w * p.d) + ' m/s', 10, 36, COL.v); }
  c.fillStyle = COL.a; c.beginPath(); c.arc(cx + p.d * sc, cy, 5, 0, 2 * PI); c.fill(); testo(c, 'asse', cx + p.d * sc + 8, cy + 4, COL.a);
  testo(c, F.nome + ': I_cm = ' + f3(F.k) + '·M·' + F.mis.split(' ')[1] + '²', 10, 18);
  var Sg = U.campiona(function (d) { return inerzia({ forma: p.forma, M: p.M, D: p.D, d: d, w: 0 }).I; }, 0, 2, 200);
  U.grafico(cg, cop ? [] : [{ x: Sg.x, y: Sg.y, col: COL.a }], { xlab: 'd (m)', ylab: 'I (kg·m²)', xmin: 0, xmax: 2, ymin: 0, vert: [{ x: p.d, col: 'rgba(255,255,255,0.5)' }] });
  UI.kv.innerHTML = U.kvHtml([['I_cm', f3(R.Icm) + ' kg·m²'], ['I rispetto all\'asse', f3(R.I) + ' kg·m² = I_cm + Md²'], ['raggio giratore √(I/M)', f3(R.raggio) + ' m'], ['energia cinetica ½Iω²', f3(R.K) + ' J'], ['di cui del CM ½M(ωd)²', f3(0.5 * p.M * p.w * p.w * p.d * p.d) + ' J']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genInerzia(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

function toolCarrucola(el, opts) {
 var st = U.nuovoStato(); st.par = { modo: 'atwood', m1: 2, m2: 3, M: 2, mu: 0.2, h: 1 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var sel = U.selettore([['atwood', 'macchina di Atwood (due pesi appesi)'], ['tavolo', 'blocco sul tavolo e peso appeso']], 'atwood', function (v) { st.par.modo = v; st.ex = null; upd(); });
 var L = [['m1', 'massa m₁ (sinistra / sul tavolo)', 0.5, 10, 0.5, 'kg'], ['m2', 'massa m₂ (appesa a destra)', 0.5, 10, 0.5, 'kg'], ['M', 'massa della carrucola M', 0, 10, 0.5, 'kg'], ['mu', 'attrito sul tavolo μ', 0, 1, 0.05, ''], ['h', 'discesa h', 0.1, 3, 0.1, 'm']];
 var an = U.animazione(st, function () { var a = Math.abs(carrucola(st.par).a); return a > 1e-9 ? Math.sqrt(2 * st.par.h / a) : 0; }, function () { upd(); });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'sistema' }), sel]), box, an, cv, cg,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.v + '"></span>v(t) con la carrucola · <span class="leg" style="background:' + COL.ex + '"></span>con carrucola senza massa. Con M > 0 le tensioni dei due rami sono diverse: (T₂ − T₁)R = Iα.' })];
 var UI = U.struttura(el, 'Carrucola con massa', sx, [['cacc', 'Accelerazione'], ['cdiff', 'Tensioni diverse'], ['cvel', 'Velocità dopo h']], nuova);
 var esito = U.esitoFn('b7', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); sel.value = st.par.modo; cursoriDa(box, st, L, upd); }
  var p = st.par, R = carrucola(p), T = tela(cv), c = T.c, W = T.W, H = T.H, xc = W * 0.6, yc = H * 0.25, r = 26, tav = p.modo === 'tavolo', ta = an.tempo(cop), s = ta === null ? 0 : 0.5 * R.a * ta * ta, giu = s / p.h * Math.min(H * 0.2, 60 * p.h), y1 = H * 0.75, y2 = H * 0.6, x1 = xc - 190;
  if (ta !== null) { y1 = H * 0.6 - giu; y2 = H * 0.6 + giu; x1 += giu; if (!tav && R.a < 0) { y1 = H * 0.6 - giu; } }
  disco(c, xc, yc, r, COL.ex, 3); c.fillStyle = '#fff'; c.beginPath(); c.arc(xc, yc, 3, 0, 2 * PI); c.fill();
  c.strokeStyle = COL.ex; c.beginPath(); c.moveTo(xc, yc); c.lineTo(xc + r * Math.sin(giu / r), yc - r * Math.cos(giu / r)); c.stroke();
  if (ta !== null) testo(c, 'v = ' + f3(Math.abs(R.a) * ta) + ' m/s, spostamento ' + f3(Math.abs(s)) + ' m', 12, 18, '#fff');
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.beginPath();
  if (tav) { c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(20, yc - r + 24, xc - 20, 6); c.moveTo(xc, yc - r); c.lineTo(x1 + 40, yc - r); }
  else { c.moveTo(xc - r, yc); c.lineTo(xc - r, y1); }
  c.moveTo(xc + r, yc); c.lineTo(xc + r, y2); c.stroke();
  c.fillStyle = COL.x; if (tav) c.fillRect(x1, yc - r - 16, 40, 40); else c.fillRect(xc - r - 16, y1, 32, 32);
  c.fillStyle = COL.a; c.fillRect(xc + r - 16, y2, 32, 32);
  testo(c, 'm₁', tav ? x1 + 12 : xc - r - 8, tav ? yc - r + 8 : y1 + 20, '#0b1020'); testo(c, 'm₂', xc + r - 8, y2 + 20, '#0b1020');
  if (!cop) { testo(c, 'T₁ = ' + f3(R.T1) + ' N', tav ? xc - 140 : xc - r - 110, tav ? yc - r - 8 : H * 0.6); testo(c, 'T₂ = ' + f3(R.T2) + ' N', xc + r + 6, H * 0.5); testo(c, R.ferma ? 'ferma: l\'attrito la tiene' : 'a = ' + f3(R.a) + ' m/s²', 12, H - 10, '#fff'); }
  var tf = 3, S1 = U.campiona(R.v, 0, tf, 100), S0 = U.campiona(function (t) { return (R.ferma ? 0 : R.senza) * t; }, 0, tf, 100);
  U.grafico(cg, cop ? [] : [{ x: S1.x, y: S1.y, col: COL.v }, { x: S0.x, y: S0.y, col: COL.ex }], { xlab: 't (s)', ylab: 'v (m/s), positiva se m₂ scende', xmin: 0, xmax: tf, vert: ta === null ? [] : [{ x: ta, col: 'rgba(255,255,255,0.5)' }] });
  UI.kv.innerHTML = U.kvHtml([['accelerazione', R.ferma ? '0 (la forza non vince l\'attrito)' : f3(R.a) + ' m/s² = forza/(m₁ + m₂ + M/2)'], ['senza massa della carrucola', f3(R.ferma ? 0 : R.senza) + ' m/s²'], ['tensioni', 'T₁ = ' + f3(R.T1) + ' N, T₂ = ' + f3(R.T2) + ' N'],
   ['T₂ − T₁', f3(R.T2 - R.T1) + ' N' + (R.ferma ? '' : ' = Ma/2')], ['velocità dopo h', f3(R.vh) + ' m/s = √(2ah)']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genCarrucola(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

function toolAsta(el, opts) {
 var st = U.nuovoStato(); st.par = { L: 1, m: 2, th0: 0, th: 30 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var L = [['L', 'lunghezza L', 0.3, 3, 0.1, 'm'], ['m', 'massa m', 0.5, 10, 0.5, 'kg'], ['th0', 'partenza θ₀ (sotto l\'orizzontale; negativo = sopra)', -85, 85, 1, '°'], ['th', 'posizione θ', -85, 90, 1, '°']];
 var moto = null, chiave = '';
 function traccia() { var k = st.par.L + '/' + st.par.th0; if (k !== chiave) { chiave = k; moto = motoAsta(st.par); } return moto; }
 var an = U.animazione(st, function () { var M = traccia(); return M ? M.T : 0; }, function () { upd(); });
 var sx = [box, an, cv, cg,
  h('div', { class: 'nt', html: '▶ Avvia lascia cadere l\'asta da ferma, da θ₀ fino alla verticale. Forza del perno lungo la caduta: <span class="leg" style="background:' + COL.x + '"></span>orizzontale R_x · <span class="leg" style="background:' + COL.a + '"></span>verticale R_y, in unità di mg. È m·a_cm − m·g: all\'inizio meno del peso, in fondo 2,5mg se parte orizzontale.' })];
 var UI = U.struttura(el, 'Asta incernierata che cade', sx, [['aalfa', 'Accelerazione angolare iniziale'], ['apunta', 'Velocità dell\'estremo'], ['areaz', 'Forza del perno']], nuova);
 var esito = U.esitoFn('b7', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); cursoriDa(box, st, L, upd); }
  var ta = an.tempo(cop), p = st.par, th = ta === null ? Math.max(p.th, p.th0) : traccia().f(ta)[0] / RAD, R = asta(p), T = tela(cv), c = T.c, W = T.W, H = T.H, x0 = W * 0.35, y0 = H * 0.5, sc = Math.min(W * 0.5, H * 0.45) / p.L;
  var tip = function (t) { return [x0 + p.L * sc * Math.cos(t * RAD), y0 + p.L * sc * Math.sin(t * RAD)]; };
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.setLineDash([3, 5]); var q0 = tip(p.th0); c.beginPath(); c.moveTo(x0, y0); c.lineTo(q0[0], q0[1]); c.stroke(); c.setLineDash([]);
  var q = tip(th); c.strokeStyle = COL.v; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, y0); c.lineTo(q[0], q[1]); c.stroke(); c.lineWidth = 1;
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x0, y0, 5, 0, 2 * PI); c.fill();
  if (!cop) { var Rv = R.reaz(th), k = 40 / (p.m * GR); U.freccia(c, x0, y0, x0 + Rv[0] * k, y0 - Rv[1] * k, COL.a, 2.5, 'R'); testo(c, 'ω = ' + f3(R.w(th)) + ' rad/s, α = ' + f3(Math.abs(R.al(th)) < 1e-9 ? 0 : R.al(th)) + ' rad/s²', 10, 18, '#fff'); }
  var Sx = U.campiona(function (t) { return R.reaz(t)[0] / (p.m * GR); }, p.th0, 90, 200), Sy = U.campiona(function (t) { return R.reaz(t)[1] / (p.m * GR); }, p.th0, 90, 200);
  U.grafico(cg, cop ? [] : [{ x: Sx.x, y: Sx.y, col: COL.x }, { x: Sy.x, y: Sy.y, col: COL.a }], { xlab: 'θ (°)', ylab: 'forza del perno / mg', xmin: p.th0, xmax: 90, vert: [{ x: th, col: 'rgba(255,255,255,0.5)' }] });
  var Rr = R.reaz(th);
  UI.kv.innerHTML = U.kvHtml([['momento d\'inerzia dal perno', f3(p.m * p.L * p.L / 3) + ' kg·m² = mL²/3'], ['α iniziale', f3(R.alfa0) + ' rad/s² = 3g cos θ₀/(2L)'], ['ω in θ', f3(R.w(th)) + ' rad/s'], ['forza del perno in θ', 'R_x = ' + f3(Rr[0]) + ' N, R_y = ' + f3(Rr[1]) + ' N'],
   ['estremo in fondo', f3(R.vPunta) + ' m/s = √(3gL(1 − sin θ₀))']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genAsta(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

function toolScala(el, opts) {
 var st = U.nuovoStato(); st.par = { L: 3, m: 10, a0: 70, a: 50 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var L = [['L', 'lunghezza L', 1, 6, 0.1, 'm'], ['m', 'massa m', 2, 20, 1, 'kg'], ['a0', 'angolo iniziale α₀', 10, 89, 1, '°'], ['a', 'angolo attuale α', 0, 89, 0.5, '°']];
 var moto = null, chiave = '';
 function traccia() { var k = st.par.L + '/' + st.par.a0; if (k !== chiave) { chiave = k; moto = motoScala(st.par); } return moto; }
 var an = U.animazione(st, function () { var M = traccia(); return M ? M.T : 0; }, function () { upd(); });
 var sx = [box, an, cv, cg,
  h('div', { class: 'nt', html: '▶ Avvia lascia scivolare la scala da ferma, da α₀ fino a terra. <span class="leg" style="background:' + COL.x + '"></span>reazione del muro · <span class="leg" style="background:' + COL.a + '"></span>reazione del pavimento, in unità di mg. Quando quella del muro arriva a zero (sin α = ⅔ sin α₀) la scala si stacca: oltre, le curve non valgono più. Il tratteggio è la traiettoria del CM, un arco di cerchio di raggio L/2.' })];
 var UI = U.struttura(el, 'Scala che scivola (muro e pavimento lisci)', sx, [['sstacco', 'Distacco dal muro'], ['svcm', 'Velocità del CM'], ['spiede', 'Velocità del piede']], nuova);
 var esito = U.esitoFn('b7', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); cursoriDa(box, st, L, upd); }
  var p = st.par, R = scala(p), ta = an.tempo(cop), q = ta === null ? null : traccia().f(ta), a = q ? q[0] / RAD : Math.min(p.a, p.a0), staccata = q ? q[3] > 0.5 : a < R.aStacco, T = tela(cv), c = T.c, W = T.W, H = T.H, x0 = W * 0.12, y0 = H * 0.9, sc = Math.min(W * 0.75, H * 0.8) / p.L;
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x0 - 8, y0 - p.L * sc - 10, 8, p.L * sc + 18); c.fillRect(x0 - 8, y0, W - x0, 6);
  c.strokeStyle = 'rgba(192,132,252,0.6)'; c.setLineDash([4, 4]); c.beginPath(); c.arc(x0, y0, p.L * sc / 2, -p.a0 * RAD, 0); c.stroke(); c.setLineDash([]);
  var piede = [x0 + p.L * sc * Math.cos(a * RAD), y0], cima = [x0, y0 - p.L * sc * Math.sin(a * RAD)];
  if (q) { piede[0] = x0 + (q[2] + p.L / 2 * Math.cos(q[0])) * sc; cima[0] = x0 + (q[2] - p.L / 2 * Math.cos(q[0])) * sc; }
  c.strokeStyle = staccata ? 'rgba(250,204,21,0.6)' : COL.v; c.lineWidth = 6; c.beginPath(); c.moveTo(piede[0], piede[1]); c.lineTo(cima[0], cima[1]); c.stroke(); c.lineWidth = 1;
  c.fillStyle = '#fff'; c.beginPath(); c.arc((piede[0] + cima[0]) / 2, (piede[1] + cima[1]) / 2, 4, 0, 2 * PI); c.fill();
  if (!cop) { testo(c, staccata && q ? 'staccata dal muro: il CM avanza a ' + f3(traccia().vx) + ' m/s costanti' : staccata ? 'qui si è già staccata dal muro (α < ' + f3(R.aStacco) + '°)' : 'v_cm = ' + f3(R.vcm(a)) + ' m/s, piede ' + f3(R.vPiede(a)) + ' m/s', W * 0.3, 18, '#fff'); }
  var Sm = U.campiona(function (x) { return R.Nmuro(x) / (p.m * GR); }, R.aStacco, p.a0, 200), Sp = U.campiona(function (x) { return R.Npav(x) / (p.m * GR); }, R.aStacco, p.a0, 200);
  U.grafico(cg, cop ? [] : [{ x: Sm.x, y: Sm.y, col: COL.x }, { x: Sp.x, y: Sp.y, col: COL.a }], { xlab: 'α (°)', ylab: 'reazione / mg', xmin: 0, xmax: 90, vert: [{ x: a, col: 'rgba(255,255,255,0.5)' }, { x: R.aStacco, col: 'rgba(250,204,21,0.6)' }] });
  UI.kv.innerHTML = U.kvHtml([['si stacca dal muro a', f3(R.aStacco) + '° (sin α = ⅔ sin α₀)'], ['ω in α', staccata ? '—' : f3(R.w(a)) + ' rad/s'], ['v_cm', staccata ? '—' : f3(R.vcm(a)) + ' m/s = ½√(3gL(sin α₀ − sin α))'],
   ['piede e cima', staccata ? '—' : f3(R.vPiede(a)) + ' m/s e ' + f3(R.vCima(a)) + ' m/s'], ['reazioni', staccata ? '—' : 'muro ' + f3(R.Nmuro(a)) + ' N, pavimento ' + f3(R.Npav(a)) + ' N']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genScala(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'inerzia', title: 'Momenti d\'inerzia e Steiner', units: ['c9-2'] },
 { id: 'carrucola', title: 'Carrucola con massa', units: ['c9-3'] },
 { id: 'asta', title: 'Asta incernierata che cade', units: ['c9-5'] },
 { id: 'scala', title: 'Scala che scivola', units: ['c9-6'] },
 { id: 'isteiner', title: 'Teorema di Steiner', units: ['c9-2'], nascosto: true },
 { id: 'iestremo', title: 'Momento d\'inerzia da un estremo', units: ['c9-2'], nascosto: true },
 { id: 'ienergia', title: 'Energia cinetica di rotazione', units: ['c9-5'], nascosto: true },
 { id: 'cacc', title: 'Accelerazione con la carrucola', units: ['c9-3'], nascosto: true },
 { id: 'cdiff', title: 'Tensioni sui due rami', units: ['c9-3'], nascosto: true },
 { id: 'cvel', title: 'Carrucola: velocità dopo una discesa', units: ['c9-5'], nascosto: true },
 { id: 'aalfa', title: 'Asta: accelerazione angolare', units: ['c9-3'], nascosto: true },
 { id: 'apunta', title: 'Asta: velocità dell\'estremo', units: ['c9-5'], nascosto: true },
 { id: 'areaz', title: 'Asta: forza del perno', units: ['c9-5'], nascosto: true },
 { id: 'sstacco', title: 'Scala: distacco dal muro', units: ['c9-6'], nascosto: true },
 { id: 'svcm', title: 'Scala: velocità del CM', units: ['c9-6'], nascosto: true },
 { id: 'spiede', title: 'Scala: velocità del piede', units: ['c9-6'], nascosto: true }
];
var FN = { inerzia: toolInerzia, carrucola: toolCarrucola, asta: toolAsta, scala: toolScala };
g.AtlasFisB7 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = FN[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); });
 },
 _core: { FORME: FORME, inerzia: inerzia, genInerzia: genInerzia, carrucola: carrucola, genCarrucola: genCarrucola, motoAsta: motoAsta, motoScala: motoScala, asta: asta, genAsta: genAsta, scala: scala, genScala: genScala, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB7;
})(typeof window !== 'undefined' ? window : globalThis);
