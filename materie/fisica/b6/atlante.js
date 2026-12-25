/* Fisica · Blocco 6 · Calcoli e domande dei laboratori (figure e comandi stanno nei file lab_*.js, su core/lab.js): (1) urto in una dimensione con coefficiente di restituzione e (da totalmente anelastico a
 * elastico); (2) urto elastico in due dimensioni con bersaglio fermo, visto dal laboratorio e dal centro di massa (cerchio delle
 * velocità finali, deviazione massima, masse uguali a 90°); (3) razzo nello spazio o in verticale: v(t) con l'equazione del razzo,
 * confrontata con l'espulsione di tutto il propellente in un colpo solo; (4) corda che cade sulla bilancia (scheda cap. 8 es. 15).
 * Calcoli in forma chiusa; i test (tests/atlante_fisica_b6_test.js) li ricontrollano con simulazioni scritte a parte (urti a
 * molla, razzo a pacchetti di massa, teorema dell'impulso sulla corda).
 * Domande "Prevedi": gen… dà testo, opzioni, parametri della figura e strumento (anche nascosto) a cui va l'esito 'atlas-b6-<tool>-<n>'. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../core/ui.js') : null);
var PI = Math.PI, GR = 9.81, RAD = PI / 180, f3 = function (x) { return N.fmt(x, 3); };

/* ================= urto in 1D ================= */
/* p = {m1, m2 (kg), v1, v2 (m/s, m1 a sinistra), e (0 = totalmente anelastico, 1 = elastico)} */
function urto1(p) {
 var M = p.m1 + p.m2, vcm = (p.m1 * p.v1 + p.m2 * p.v2) / M, mu = p.m1 * p.m2 / M, si = p.v1 > p.v2;
 var w1 = function (e) { return si ? vcm - e * (p.v1 - vcm) : p.v1; }, w2 = function (e) { return si ? vcm - e * (p.v2 - vcm) : p.v2; };
 var Ki = 0.5 * p.m1 * p.v1 * p.v1 + 0.5 * p.m2 * p.v2 * p.v2, v1f = w1(p.e), v2f = w2(p.e), Kf = 0.5 * p.m1 * v1f * v1f + 0.5 * p.m2 * v2f * v2f;
 return { urtano: si, vcm: vcm, mu: mu, v1f: v1f, v2f: v2f, w1: w1, w2: w2, Ki: Ki, Kf: Kf, persa: Ki - Kf, Kcm: 0.5 * M * vcm * vcm };
}
function genUrto1(tipo) {
 var e = { tipo: tipo, tool: tipo }, m1 = U.rnd(1, 20) / 2, m2 = U.rnd(1, 20) / 2, v1 = U.rnd(2, 20), v2 = tipo === 'u1el' ? U.rnd(-8, 1) : 0;
 var P = { m1: m1, m2: m2, v1: v1, v2: v2, e: 1 }, M = m1 + m2;
 var dati = 'Un carrello di ' + f3(m1) + ' kg va a ' + v1 + ' m/s verso un carrello di ' + f3(m2) + ' kg ' + (v2 < 0 ? 'che gli viene incontro a ' + (-v2) + ' m/s' : v2 ? 'che va nello stesso verso a ' + v2 + ' m/s' : 'fermo') + ', sulla stessa rotaia. ';
 e.par = P;
 if (tipo === 'u1el') {
  var R = urto1(P), o = U.opzioniNum(R.v1f, [(m1 - m2) * v1 / M, R.v2f, -v1, R.vcm, (m2 - m1) * v1 / M + 2 * m2 * v2 / M, (m1 - m2) * v1 / M - 2 * m2 * v2 / M], 'm/s');
  e.opz = o.opz; e.ok = o.ok; e.atteso = R.v1f; e.testo = dati + 'L\'urto è elastico. Che velocità ha il primo carrello dopo l\'urto? (positiva = verso destra, il verso iniziale del primo)';
  e.sol = 'Conviene il centro di massa: v_cm = ' + f3(R.vcm) + ' m/s. In un urto elastico ogni velocità relativa al CM si inverte: v₁′ = 2v_cm − v₁ = ' + f3(R.v1f) + ' m/s (e v₂′ = 2v_cm − v₂ = ' + f3(R.v2f) + ' m/s).';
 } else if (tipo === 'u1persa') {
  P.e = 0; var R2 = urto1(P), o2 = U.opzioniNum(R2.persa, [R2.Ki, R2.Kcm, 2 * R2.persa, 0.5 * m2 * v1 * v1, 0.5 * R2.mu * v1], 'J');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = R2.persa; e.testo = dati + 'Si agganciano e proseguono insieme. Quanta energia cinetica si perde nell\'urto?';
  e.sol = 'Si conserva P: v = m₁v₁/(m₁ + m₂) = ' + f3(R2.vcm) + ' m/s. Resta l\'energia del centro di massa ' + f3(R2.Kcm) + ' J; si perde tutta quella del moto relativo, ½μv_rel² con μ = m₁m₂/(m₁ + m₂): ' + f3(R2.persa) + ' J.';
 } else {
  var ee = U.rnd(2, 9) / 10; P.e = ee; var R3 = urto1(P), o3 = U.opzioniNum(R3.v2f, [2 * m1 * v1 / M, m1 * v1 / M, ee * 2 * m1 * v1 / M, ee * v1, (1 + ee) * v1 / 2], 'm/s');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = R3.v2f; e.testo = dati + 'Il coefficiente di restituzione vale e = ' + f3(ee) + '. Con che velocità parte il secondo carrello?';
  e.sol = 'P: m₁v₁ = m₁v₁′ + m₂v₂′; restituzione: v₂′ − v₁′ = e·v₁. Insieme: v₂′ = (1 + e)m₁v₁/(m₁ + m₂) = ' + f3(R3.v2f) + ' m/s: tra m₁v₁/(m₁ + m₂) (e = 0, insieme) e 2m₁v₁/(m₁ + m₂) (e = 1, elastico).';
 }
 return e;
}

/* animazione: posizioni (m) delle facce che si toccano, con l'urto in t = 1 s nell'origine; restituisce [x1, x2, xCM relativo ai corpi puntiformi] */
function posUrto1(p, t) { var R = urto1(p), d = t - 1; if (!R.urtano) return [p.v1 * t, 4 + p.v2 * t]; return d < 0 ? [p.v1 * d, p.v2 * d] : [R.v1f * d, R.v2f * d]; }

/* ================= urto elastico in 2D ================= */
/* p = {m1, m2 (kg), v (m/s, m1 lungo x, m2 fermo), chi (° di deviazione nel CM)} */
function urto2(p) {
 var M = p.m1 + p.m2, vcm = p.m1 * p.v / M, u1 = p.m2 * p.v / M, c = Math.cos(p.chi * RAD), s = Math.sin(p.chi * RAD);
 var v1 = [vcm + u1 * c, u1 * s], v2 = [vcm * (1 - c), -vcm * s];
 var th1 = Math.atan2(v1[1], v1[0]), th2 = Math.atan2(v2[1], v2[0]);
 return { vcm: vcm, u1: u1, v1: v1, v2: v2, th1: th1, th2: th2, s1: Math.hypot(v1[0], v1[1]), s2: Math.hypot(v2[0], v2[1]), thMax: p.m1 > p.m2 ? Math.asin(p.m2 / p.m1) : p.m1 === p.m2 ? PI / 2 : PI }; // masse uguali: θ₁ = χ/2, si avvicina a 90°
}
/* urto visto dall'alto fra due dischi lisci di raggi r1, r2: il bersaglio (nell'origine) parte lungo la congiungente dei centri, cioè lungo v₂′; urto in t = 1.
 * Restituisce [centro 1, centro 2] all'istante t. Il parametro d'urto è b = (r1 + r2) cos(χ/2). */
function posUrto2(p, r1, r2, t) {
 var R = urto2(p), n = R.s2 > 1e-9 ? [R.v2[0] / R.s2, R.v2[1] / R.s2] : [0, -1], c1 = [-(r1 + r2) * n[0], -(r1 + r2) * n[1]], d = t - 1;
 return d < 0 ? [[c1[0] + p.v * d, c1[1]], [0, 0]] : [[c1[0] + R.v1[0] * d, c1[1] + R.v1[1] * d], [R.v2[0] * d, R.v2[1] * d]];
}
function genUrto2(tipo) {
 var e = { tipo: tipo, tool: tipo }, v = U.rnd(2, 20), m1, m2, P, R;
 if (tipo === 'u2max') {
  m2 = U.rnd(1, 10); m1 = m2 + U.rnd(1, 30) / 2; P = { m1: m1, m2: m2, v: v, chi: 90 }; R = urto2(P);
  var mx = R.thMax / RAD, o = U.opzioniNum(mx, [Math.acos(m2 / m1) / RAD, Math.atan(m2 / m1) / RAD, 90, Math.asin(m2 / (m1 + m2)) / RAD, Math.asin(Math.sqrt(m2 / m1)) / RAD], '°');
  P.chi = Math.acos(-m2 / m1) / RAD; // nel laboratorio si vede il caso della deviazione massima
  e.par = P; e.opz = o.opz; e.ok = o.ok; e.atteso = mx;
  e.testo = 'Un disco di ' + f3(m1) + ' kg urta elasticamente un disco fermo di ' + f3(m2) + ' kg. Di quanto può essere deviato, al massimo, il disco che arriva?';
  e.sol = 'Nel CM il disco 1 esce con velocità u = m₂v/(m₁ + m₂), in una direzione qualunque; nel laboratorio si aggiunge v_cm = m₁v/(m₁ + m₂) > u. Le velocità finali possibili stanno su un cerchio di raggio u centrato in v_cm: la deviazione è massima quando la velocità è tangente al cerchio, sin θ = u/v_cm = m₂/m₁ ⇒ θ = ' + f3(mx) + '° (scheda es. 11).';
 } else if (tipo === 'u2uguali') {
  m1 = m2 = U.rnd(1, 10) / 2; var th = U.rnd(10, 80), chi = 2 * th; P = { m1: m1, m2: m2, v: v, chi: chi }; R = urto2(P);
  var o2 = U.opzioniNum(R.s2, [v * Math.cos(th * RAD), v / 2, v, v * Math.sin(th * RAD) * Math.cos(th * RAD), v * (1 - Math.cos(th * RAD))], 'm/s');
  e.par = P; e.opz = o2.opz; e.ok = o2.ok; e.atteso = R.s2;
  e.testo = 'Una palla da biliardo a ' + v + ' m/s urta elasticamente una palla ferma identica e viene deviata di ' + th + '°. Con che velocità parte l\'altra palla?';
  e.sol = 'Con masse uguali le due velocità finali sono perpendicolari (p = p₁′ + p₂′ e p² = p₁′² + p₂′²): il bersaglio parte a ' + (90 - th) + '° dall\'altra parte, e il triangolo delle velocità è rettangolo con ipotenusa v. v₂′ = v sin ' + th + '° = ' + f3(R.s2) + ' m/s, v₁′ = v cos ' + th + '° = ' + f3(R.s1) + ' m/s.';
 } else {
  m1 = U.rnd(1, 10); m2 = U.rnd(1, 10); var chi3 = U.rnd(3, 33) * 5; P = { m1: m1, m2: m2, v: v, chi: chi3 }; R = urto2(P);
  var o3 = U.opzioniNum(R.s1, [R.u1, R.vcm + R.u1 * Math.cos(chi3 * RAD), v * Math.cos(chi3 * RAD / 2), v, Math.abs(R.vcm - R.u1)], 'm/s');
  e.par = P; e.opz = o3.opz; e.ok = o3.ok; e.atteso = R.s1;
  e.testo = 'Un disco di ' + f3(m1) + ' kg a ' + v + ' m/s urta elasticamente un disco fermo di ' + f3(m2) + ' kg. Nel riferimento del centro di massa viene deviato di ' + chi3 + '°. Che velocità ha, nel laboratorio, dopo l\'urto?';
  e.sol = 'v_cm = m₁v/(m₁ + m₂) = ' + f3(R.vcm) + ' m/s; nel CM il disco 1 va a u = m₂v/(m₁ + m₂) = ' + f3(R.u1) + ' m/s prima e dopo (urto elastico), ruotato di ' + chi3 + '°. Nel laboratorio: v₁′ = √(v_cm² + u² + 2v_cm u cos χ) = ' + f3(R.s1) + ' m/s.';
 }
 return e;
}

/* ================= razzo ================= */
/* p = {M0 (kg), fr (massa finale / iniziale), u (m/s), q (kg/s bruciati), vert (true = in verticale con g)} */
function razzo(p) {
 var Mf = p.M0 * p.fr, tb = (p.M0 - Mf) / p.q, gg = p.vert ? GR : 0;
 var v = function (t) { var tt = Math.min(t, tb), vv = p.u * Math.log(p.M0 / (p.M0 - p.q * tt)) - gg * tt; return t <= tb ? vv : vv - gg * (t - tb); };
 return { Mf: Mf, tb: tb, v: v, spinta: p.u * p.q, a0: p.u * p.q / p.M0 - gg, af: p.u * p.q / Mf - gg, dv: p.u * Math.log(1 / p.fr), vfine: v(tb), colpo: p.u * (1 - p.fr) };
}
function genRazzo(tipo) {
 var e = { tipo: tipo, tool: tipo }, M0 = U.rnd(5, 60) * 1000, fr = U.rnd(10, 60) / 100, u = U.rnd(15, 45) * 100, q = Math.round(M0 * GR * U.rnd(13, 30) / 10 / u), P = { M0: M0, fr: fr, u: u, q: q, vert: tipo !== 'rdv' }, R = razzo(P);
 var dati = 'Un razzo di ' + f3(M0) + ' kg (al ' + Math.round((1 - fr) * 100) + ' % propellente) espelle i gas a ' + u + ' m/s rispetto a sé, bruciando ' + q + ' kg/s. ';
 e.par = P;
 if (tipo === 'rdv') {
  var o = U.opzioniNum(R.dv, [R.colpo, u * (1 / fr - 1), u * Math.log(1 / fr) / 2, u * (1 - fr) / fr * Math.log(1 / fr)], 'm/s');
  e.opz = o.opz; e.ok = o.ok; e.atteso = R.dv; e.testo = dati + 'Partendo da fermo nello spazio (nessuna forza esterna), che velocità ha quando ha finito il propellente?';
  e.sol = 'Equazione del razzo: M dv = −u dM ⇒ Δv = u ln(M₀/M_f) = ' + f3(R.dv) + ' m/s. Se espellesse tutto in un colpo solo (a u rispetto al razzo) arriverebbe solo a u(1 − M_f/M₀) = ' + f3(R.colpo) + ' m/s.';
 } else if (tipo === 'racc') {
  var o2 = U.opzioniNum(R.a0, [R.a0 + GR, R.a0 + 2 * GR, u * q / (M0 * fr) - GR, u * q / M0 / 2], 'm/s²');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = R.a0; e.testo = dati + 'Parte in verticale dalla rampa. Con che accelerazione si stacca?';
  e.sol = 'Spinta = u·(dM/dt) = ' + f3(R.spinta) + ' N; peso = ' + f3(M0 * GR) + ' N. a = spinta/M₀ − g = ' + f3(R.a0) + ' m/s². Mentre la massa cala l\'accelerazione cresce: alla fine vale ' + f3(R.af) + ' m/s².';
 } else {
  var o3 = U.opzioniNum(R.vfine, [R.dv, R.vfine + GR * R.tb / 2, R.colpo - GR * R.tb, R.dv - GR * R.tb * fr], 'm/s');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = R.vfine; e.testo = dati + 'Parte in verticale dalla rampa (g costante, niente aria). Che velocità ha quando finisce il propellente?';
  e.sol = 'Con la gravità: M dv/dt = u q − M g ⇒ v(t) = u ln(M₀/(M₀ − q t)) − g t. Il propellente dura t_b = ' + f3(R.tb) + ' s ⇒ v = ' + f3(R.dv) + ' − ' + f3(GR * R.tb) + ' = ' + f3(R.vfine) + ' m/s.';
 }
 return e;
}

/* ================= corda sulla bilancia ================= */
/* p = {m (kg), L (m), t (s)}: la corda parte appesa con l'estremo che sfiora il piatto */
function corda(p) {
 var tf = Math.sqrt(2 * p.L / GR), lam = p.m / p.L;
 var x = function (t) { return Math.min(p.L, 0.5 * GR * t * t); };
 var N = function (t) { return t < tf ? 3 * p.m * GR * GR * t * t / (2 * p.L) : p.m * GR; };
 var peso = function (t) { return lam * x(t) * GR; };
 return { tf: tf, x: x, N: N, peso: peso, Nmax: 3 * p.m * GR };
}
function genCorda(tipo) {
 var e = { tipo: tipo, tool: tipo }, m = U.rnd(1, 40) / 4, L = U.rnd(5, 40) / 10, P = { m: m, L: L, t: 0 }, R = corda(P), mg = m * GR;
 var dati = 'Una corda di ' + f3(m) + ' kg, lunga ' + f3(L) + ' m, è appesa in verticale con l\'estremo inferiore che sfiora il piatto di una bilancia; la si lascia cadere. ';
 e.par = P;
 if (tipo === 'cmax') {
  P.t = R.tf * 0.999; var o = U.opzioniNum(R.Nmax, [mg, 2 * mg, 1.5 * mg, 4 * mg], 'N');
  e.opz = o.opz; e.ok = o.ok; e.atteso = R.Nmax; e.testo = dati + 'Quanto segna la bilancia (in newton) un istante prima che l\'ultimo pezzo tocchi il piatto?';
  e.sol = 'La bilancia regge la corda già arrivata (peso λxg) e ferma quella che arriva a v = √(2gx) (forza λv² = 2λgx). Con x = L: N = mg + 2mg = 3mg = ' + f3(R.Nmax) + ' N. Subito dopo segna solo mg.';
 } else if (tipo === 'cmezzo') {
  var tm = Math.sqrt(L / GR); P.t = tm; var Nm = R.N(tm), o2 = U.opzioniNum(Nm, [mg / 2, mg, 2 * mg, 0.75 * mg], 'N');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = Nm; e.testo = dati + 'Quanto segna la bilancia quando è arrivata metà della corda?';
  e.sol = 'x = L/2: peso della parte arrivata ½mg; la parte che arriva va a v² = 2g(L/2) = gL e la bilancia la ferma con λv² = mg. Totale 1,5mg = ' + f3(Nm) + ' N.';
 } else {
  var tt = Math.round(R.tf * U.rnd(15, 90)) / 100; P.t = tt; var Nt = R.N(tt), o3 = U.opzioniNum(Nt, [mg * GR * tt * tt / (2 * L), mg * GR * tt * tt / L, mg, 2 * mg * GR * tt * tt / L], 'N');
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = Nt; e.testo = dati + 'Quanto segna la bilancia ' + f3(tt) + ' s dopo?';
  e.sol = 'Dopo t è arrivato x = gt²/2 = ' + f3(R.x(tt)) + ' m di corda, che arriva a v = gt: N = λxg + λv² = 3mg²t²/(2L) = ' + f3(Nt) + ' N (scheda es. 15). Il solo peso della parte arrivata sarebbe un terzo.';
 }
 return e;
}

/* rigenera finché la domanda ha 4 opzioni distinte */
function quattro(fn) { return function (tipo) { var e; for (var i = 0; i < 40; i++) { e = fn(tipo); if (e.opz && e.opz.length >= 4) return e; } return e; }; }
genUrto1 = quattro(genUrto1); genUrto2 = quattro(genUrto2); genRazzo = quattro(genRazzo); genCorda = quattro(genCorda);

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'urto1', title: 'Urto in una dimensione', units: ['c8-5'], largo: true, desc: 'Dai massa e velocità a due carrelli e guardali urtare: quantità di moto in fila, energia persa, vista dal centro di massa.' },
 { id: 'urto2', title: 'Urto elastico in due dimensioni', units: ['c8-6'], largo: true, desc: 'Colpisci un disco fermo più o meno di striscio: angoli, energia ceduta e il cerchio di tutte le velocità finali possibili.' },
 { id: 'razzo', title: 'Razzo', units: ['c8-4'], largo: true, desc: 'Decidi propellente e consumo: velocità, spinta, gas lasciato indietro e confronto con lo stesso gas sparato a colpi.' },
 { id: 'corda', title: 'Corda che cade sulla bilancia', units: ['c8-4'], largo: true, desc: 'Lascia cadere una corda sulla bilancia: peso già arrivato e forza per fermare gli anelli, fino a tre volte il peso.' },
 { id: 'u1el', title: 'Urto elastico in 1D', units: ['c8-5'], nascosto: true },
 { id: 'u1persa', title: 'Energia persa in un urto anelastico', units: ['c8-5'], nascosto: true },
 { id: 'u1e', title: 'Urto con coefficiente di restituzione', units: ['c8-5'], nascosto: true },
 { id: 'u2max', title: 'Deviazione massima', units: ['c8-6'], nascosto: true },
 { id: 'u2uguali', title: 'Urto obliquo tra masse uguali', units: ['c8-6'], nascosto: true },
 { id: 'u2cm', title: 'Dal centro di massa al laboratorio', units: ['c8-6'], nascosto: true },
 { id: 'rdv', title: 'Equazione del razzo', units: ['c8-4'], nascosto: true },
 { id: 'racc', title: 'Accelerazione al decollo', units: ['c8-4'], nascosto: true },
 { id: 'rfine', title: 'Razzo in verticale', units: ['c8-4'], nascosto: true },
 { id: 'cmax', title: 'Corda sulla bilancia: massimo', units: ['c8-4'], nascosto: true },
 { id: 'cmezzo', title: 'Corda sulla bilancia: metà', units: ['c8-4'], nascosto: true },
 { id: 'ct', title: 'Corda sulla bilancia: istante t', units: ['c8-4'], nascosto: true }
];
g.AtlasFisB6 = {
 version: '2.0', tools: TOOLS,
 mount: function (el, opts) { g.FisLab.apri(el, opts, 6, TOOLS); },
 _core: { posUrto1: posUrto1, posUrto2: posUrto2, urto1: urto1, genUrto1: genUrto1, urto2: urto2, genUrto2: genUrto2, razzo: razzo, genRazzo: genRazzo, corda: corda, genCorda: genCorda, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB6;
})(typeof window !== 'undefined' ? window : globalThis);
