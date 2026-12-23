/* Fisica · Blocco 6 · Laboratori: (1) urto in una dimensione con coefficiente di restituzione e (da totalmente anelastico a
 * elastico); (2) urto elastico in due dimensioni con bersaglio fermo, visto dal laboratorio e dal centro di massa (cerchio delle
 * velocità finali, deviazione massima, masse uguali a 90°); (3) razzo nello spazio o in verticale: v(t) con l'equazione del razzo,
 * confrontata con l'espulsione di tutto il propellente in un colpo solo; (4) corda che cade sulla bilancia (scheda cap. 8 es. 15).
 * Calcoli in forma chiusa; i test (tests/atlante_fisica_b6_test.js) li ricontrollano con simulazioni scritte a parte (urti a
 * molla, razzo a pacchetti di massa, teorema dell'impulso sulla corda).
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b6-<tool>-<n>', ok). */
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
 var dati = 'Un carrello di ' + f3(m1) + ' kg va a ' + v1 + ' m/s verso un carrello di ' + f3(m2) + ' kg ' + (v2 ? 'che gli viene incontro a ' + (-v2) + ' m/s' : 'fermo') + ', sulla stessa rotaia. ';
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
 return { vcm: vcm, u1: u1, v1: v1, v2: v2, th1: th1, th2: th2, s1: Math.hypot(v1[0], v1[1]), s2: Math.hypot(v2[0], v2[1]), thMax: p.m1 > p.m2 ? Math.asin(p.m2 / p.m1) : PI };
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

function toolUrto1(el, opts) {
 var st = U.nuovoStato(); st.par = { m1: 2, m2: 1, v1: 6, v2: 0, e: 1 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var L = [['m1', 'massa m₁', 0.5, 10, 0.5, 'kg'], ['m2', 'massa m₂', 0.5, 10, 0.5, 'kg'], ['v1', 'velocità v₁', -20, 20, 0.5, 'm/s'], ['v2', 'velocità v₂', -20, 20, 0.5, 'm/s'], ['e', 'coefficiente di restituzione e', 0, 1, 0.01, '']];
 var an = U.animazione(st, function () { return 2; }, function () { upd(); });
 var sx = [box, an, cv, h('div', { class: 'nt', text: '▶ Avvia mostra i due corpi in moto (urto dopo 1 s). A figura ferma: sopra prima dell\'urto, sotto dopo. La linea tratteggiata è la velocità del centro di massa, che l\'urto non cambia.' }), cg,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.x + '"></span>v₁′(e) · <span class="leg" style="background:' + COL.a + '"></span>v₂′(e) · <span class="leg" style="background:' + COL.ex + '"></span>v_cm. A e = 0 si muovono insieme a v_cm; a e = 1 ognuna rimbalza simmetricamente rispetto a v_cm.' })];
 var UI = U.struttura(el, 'Urto in una dimensione', sx, [['u1el', 'Urto elastico'], ['u1persa', 'Energia persa'], ['u1e', 'Con restituzione e']], nuova);
 var esito = U.esitoFn('b6', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); cursoriDa(box, st, L, upd); }
  var p = st.par, R = urto1(p), T = tela(cv), c = T.c, W = T.W, H = T.H, vmax = Math.max(Math.abs(p.v1), Math.abs(p.v2), Math.abs(R.v1f), Math.abs(R.v2f), 1), sc = W * 0.2 / vmax;
  function riga(y, va, vb, et) {
   var s1 = 16 + 12 * Math.cbrt(p.m1), s2 = 16 + 12 * Math.cbrt(p.m2), x1 = W * 0.42 - s1 / 2, x2 = W * 0.58 + s2 / 2;
   c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(10, y + 2, W - 20, 2);
   c.fillStyle = COL.x; c.fillRect(x1 - s1 / 2, y - s1, s1, s1); c.fillStyle = COL.a; c.fillRect(x2 - s2 / 2, y - s2, s2, s2);
   testo(c, et, 12, y - 30);
   if (va !== null) { if (Math.abs(va) > 1e-9) U.freccia(c, x1, y - s1 - 10, x1 + va * sc, y - s1 - 10, COL.x, 2.5, f3(va)); if (Math.abs(vb) > 1e-9) U.freccia(c, x2, y - s2 - 10, x2 + vb * sc, y - s2 - 10, COL.a, 2.5, f3(vb)); }
   else testo(c, '?', W / 2 - 4, y - 40, '#fff');
  }
  var ta = an.tempo(cop);
  if (ta !== null) {
   var q = posUrto1(p, ta), k = W * 0.4 / vmax, s1 = 16 + 12 * Math.cbrt(p.m1), s2 = 16 + 12 * Math.cbrt(p.m2), y = H * 0.7, dopo = R.urtano && ta >= 1, xa = W / 2 + (R.urtano ? 0 : -W * 0.2) + q[0] * k - s1 / 2, xb = W / 2 + (R.urtano ? 0 : -W * 0.2) + q[1] * k + s2 / 2, va = dopo ? R.v1f : p.v1, vb = dopo ? R.v2f : p.v2, xm = (p.m1 * xa + p.m2 * xb) / (p.m1 + p.m2);
   c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(10, y + 2, W - 20, 2);
   c.fillStyle = COL.x; c.fillRect(xa - s1 / 2, y - s1, s1, s1); c.fillStyle = COL.a; c.fillRect(xb - s2 / 2, y - s2, s2, s2);
   if (Math.abs(va) > 1e-9) U.freccia(c, xa, y - s1 - 12, xa + va * sc * 0.6, y - s1 - 12, COL.x, 2.5, f3(va)); if (Math.abs(vb) > 1e-9) U.freccia(c, xb, y - s2 - 12, xb + vb * sc * 0.6, y - s2 - 12, COL.a, 2.5, f3(vb));
   c.strokeStyle = COL.ex; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(xm, 30); c.lineTo(xm, y + 14); c.stroke(); c.setLineDash([]); testo(c, 'CM: ' + f3(R.vcm) + ' m/s, sempre', Math.min(W - 130, Math.max(6, xm - 50)), y + 30, COL.ex);
   testo(c, (R.urtano ? dopo ? 'dopo l\'urto' : 'prima dell\'urto' : 'non si raggiungono') + ' · K = ' + f3(dopo ? R.Kf : R.Ki) + ' J', 12, 18, '#fff');
  } else {
  riga(H * 0.45, p.v1, p.v2, 'prima');
  riga(H * 0.92, cop || !R.urtano ? null : R.v1f, R.v2f, R.urtano ? 'dopo' : 'non si raggiungono: nessun urto');
  c.strokeStyle = COL.ex; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(W / 2 + R.vcm * sc, 6); c.lineTo(W / 2 + R.vcm * sc, H - 4); c.stroke(); c.setLineDash([]);
  }
  var S1 = U.campiona(R.w1, 0, 1, 100), S2 = U.campiona(R.w2, 0, 1, 100);
  U.grafico(cg, cop ? [] : [{ x: S1.x, y: S1.y, col: COL.x }, { x: S2.x, y: S2.y, col: COL.a }], { xlab: 'e', ylab: 'v dopo (m/s)', xmin: 0, xmax: 1, oriz: [{ y: R.vcm, col: COL.ex, et: 'v_cm' }], vert: [{ x: p.e, col: 'rgba(255,255,255,0.5)' }] });
  UI.kv.innerHTML = U.kvHtml([['v_cm', f3(R.vcm) + ' m/s'], ['dopo', R.urtano ? 'v₁′ = ' + f3(R.v1f) + ' m/s, v₂′ = ' + f3(R.v2f) + ' m/s' : 'nessun urto (v₁ ≤ v₂)'],
   ['energia cinetica', f3(R.Ki) + ' J → ' + f3(R.Kf) + ' J (persi ' + f3(R.persa) + ' J = ½μv_rel²(1 − e²))'], ['energia del CM', f3(R.Kcm) + ' J: questa non si può perdere'], ['quantità di moto', f3(p.m1 * p.v1 + p.m2 * p.v2) + ' kg·m/s, prima e dopo']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genUrto1(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

function toolUrto2(el, opts) {
 var st = U.nuovoStato(); st.par = { m1: 3, m2: 1, v: 4, chi: 90 };
 var cv = h('canvas', { class: 'quad' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var L = [['m1', 'massa che arriva m₁', 0.5, 30, 0.5, 'kg'], ['m2', 'massa ferma m₂', 0.5, 10, 0.5, 'kg'], ['v', 'velocità v', 1, 20, 0.5, 'm/s'], ['chi', 'deviazione nel CM χ', 0, 180, 1, '°']];
 var an = U.animazione(st, function () { return 2; }, function () { upd(); });
 var sx = [box, an, cv, h('div', { class: 'nt', html: '▶ Avvia mostra l\'urto visto dall\'alto fra due dischi lisci (urto dopo 1 s). A figura ferma: diagramma delle velocità, <span class="leg" style="background:#fff"></span>v prima · <span class="leg" style="background:' + COL.ex + '"></span>v_cm · <span class="leg" style="background:' + COL.x + '"></span>v₁′ · <span class="leg" style="background:' + COL.a + '"></span>v₂′. La punta di v₁′ gira sul cerchio di raggio u = m₂v/(m₁ + m₂) attorno a v_cm: è l\'urto visto dal centro di massa.' }), cg,
  h('div', { class: 'nt', text: 'Angoli nel laboratorio in funzione di χ: θ₁ (disco 1) e |θ₂| (bersaglio). Se m₁ > m₂, θ₁ non supera arcsin(m₂/m₁); con masse uguali θ₁ + |θ₂| = 90°.' })];
 var UI = U.struttura(el, 'Urto elastico in due dimensioni', sx, [['u2max', 'Deviazione massima'], ['u2uguali', 'Masse uguali'], ['u2cm', 'Dal CM al laboratorio']], nuova);
 var esito = U.esitoFn('b6', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); cursoriDa(box, st, L, upd); }
  var p = st.par, R = urto2(p), T = tela(cv), c = T.c, W = T.W, H = T.H, sc = Math.min(W * 0.8, H * 0.9) / Math.max(p.v, R.vcm + R.u1, 2 * Math.max(R.s2 * Math.abs(Math.sin(R.th2)), R.u1), 1e-9), x0 = W * 0.12, y0 = H * 0.5, P = function (v) { return [x0 + v[0] * sc, y0 - v[1] * sc]; };
  var ta = an.tempo(cop);
  if (ta !== null) {
   var k = W * 0.42 / Math.max(p.v, R.s1, R.s2), g1 = 10 + 8 * Math.cbrt(p.m1), g2 = 10 + 8 * Math.cbrt(p.m2), r1 = g1 / k, r2 = g2 / k, X = function (v) { return [W / 2 + v[0] * k, H / 2 - v[1] * k]; }, q = posUrto2(p, r1, r2, ta), i0 = posUrto2(p, r1, r2, 0), iu = posUrto2(p, r1, r2, 1), dopo = ta >= 1;
   var tratto = function (u, v, col) { u = X(u); v = X(v); c.strokeStyle = col; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(u[0], u[1]); c.lineTo(v[0], v[1]); c.stroke(); c.setLineDash([]); };
   tratto(i0[0], dopo ? iu[0] : q[0], COL.x); if (dopo) { tratto(iu[0], q[0], COL.x); tratto(iu[1], q[1], COL.a); }
   [[q[0], g1, COL.x, dopo ? R.v1 : [p.v, 0], '1'], [q[1], g2, COL.a, dopo ? R.v2 : [0, 0], '2']].forEach(function (d) { var z = X(d[0]), u = 0.28; c.fillStyle = d[2]; c.beginPath(); c.arc(z[0], z[1], d[1], 0, 2 * PI); c.fill(); if (Math.hypot(d[3][0], d[3][1]) > 1e-9) U.freccia(c, z[0], z[1], z[0] + d[3][0] * k * u, z[1] - d[3][1] * k * u, '#fff', 2, ''); });
   var m = X([(p.m1 * q[0][0] + p.m2 * q[1][0]) / (p.m1 + p.m2), (p.m1 * q[0][1] + p.m2 * q[1][1]) / (p.m1 + p.m2)]); c.fillStyle = COL.ex; c.beginPath(); c.arc(m[0], m[1], 5, 0, 2 * PI); c.fill(); testo(c, 'CM', m[0] + 8, m[1] - 6, COL.ex);
   testo(c, dopo ? 'dopo: disco 1 a ' + f3(R.th1 / RAD) + '°' + (p.chi > 0 ? ', bersaglio a ' + f3(R.th2 / RAD) + '°' : ' (lo sfiora)') : 'prima: il disco 1 arriva a ' + f3(p.v) + ' m/s', 12, 18, '#fff');
  } else {
  c.strokeStyle = 'rgba(255,255,255,0.15)'; c.beginPath(); c.moveTo(0, y0); c.lineTo(W, y0); c.stroke();
  U.freccia(c, x0, y0 + 2, P([p.v, 0])[0], y0 + 2, '#fff', 2, 'v');
  var cm = P([R.vcm, 0]); c.fillStyle = COL.ex; c.beginPath(); c.arc(cm[0], cm[1], 4, 0, 2 * PI); c.fill();
  if (!cop) {
   c.strokeStyle = 'rgba(192,132,252,0.6)'; c.setLineDash([4, 4]); c.beginPath(); c.arc(cm[0], cm[1], R.u1 * sc, 0, 2 * PI); c.stroke(); c.setLineDash([]);
   var a = P(R.v1), b = P(R.v2); U.freccia(c, x0, y0, a[0], a[1], COL.x, 2.5, 'v₁′'); U.freccia(c, x0, y0, b[0], b[1], COL.a, 2.5, 'v₂′');
   c.strokeStyle = 'rgba(192,132,252,0.9)'; c.beginPath(); c.moveTo(cm[0], cm[1]); c.lineTo(a[0], a[1]); c.stroke();
   if (p.m1 > p.m2) { var tm = R.thMax; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.setLineDash([2, 5]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(tm) * W, y0 - Math.sin(tm) * W); c.stroke(); c.setLineDash([]); testo(c, 'deviazione massima', x0 + Math.cos(tm) * W * 0.55, y0 - Math.sin(tm) * W * 0.55 - 6); }
  }
  }
  var S1 = U.campiona(function (x) { return urto2({ m1: p.m1, m2: p.m2, v: p.v, chi: x }).th1 / RAD; }, 0, 180, 360), S2 = U.campiona(function (x) { return x === 0 ? NaN : -urto2({ m1: p.m1, m2: p.m2, v: p.v, chi: x }).th2 / RAD; }, 0, 180, 360);
  U.grafico(cg, cop ? [] : [{ x: S1.x, y: S1.y, col: COL.x }, { x: S2.x, y: S2.y, col: COL.a }], { xlab: 'χ (°)', ylab: 'angolo nel laboratorio (°)', xmin: 0, xmax: 180, ymin: 0, ymax: 180, vert: [{ x: p.chi, col: 'rgba(255,255,255,0.5)' }] });
  UI.kv.innerHTML = U.kvHtml([['v_cm e u', f3(R.vcm) + ' m/s e ' + f3(R.u1) + ' m/s'], ['disco 1 dopo', f3(R.s1) + ' m/s a ' + f3(R.th1 / RAD) + '°'], ['bersaglio dopo', p.chi > 0 ? f3(R.s2) + ' m/s a ' + f3(R.th2 / RAD) + '°' : 'fermo (nessun urto)'],
   ['angolo tra le due', p.chi > 0 ? f3(Math.abs(R.th1 - R.th2) / RAD) + '°' : '—'], ['deviazione massima di 1', p.m1 > p.m2 ? f3(R.thMax / RAD) + '° = arcsin(m₂/m₁)' : 'nessun limite: può anche tornare indietro'], ['energia cinetica', f3(0.5 * p.m1 * p.v * p.v) + ' J prima e dopo']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genUrto2(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

function toolRazzo(el, opts) {
 var st = U.nuovoStato(); st.par = { M0: 20000, fr: 0.25, u: 2500, q: 200, vert: false };
 var cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var sel = U.selettore([['spazio', 'nello spazio (nessuna forza esterna)'], ['vert', 'in verticale da terra (g costante)']], 'spazio', function (v) { st.par.vert = v === 'vert'; st.ex = null; upd(); });
 var L = [['M0', 'massa iniziale M₀', 1000, 100000, 1000, 'kg'], ['fr', 'massa finale / iniziale', 0.05, 0.95, 0.01, ''], ['u', 'velocità dei gas u', 500, 5000, 50, 'm/s'], ['q', 'propellente bruciato al secondo', 10, 2000, 10, 'kg/s']];
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'dove' }), sel]), box, cg,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.v + '"></span>v(t) con l\'equazione del razzo · <span class="leg" style="background:' + COL.ex + '"></span>tutto il propellente espulso in un colpo solo a u rispetto al razzo. Espellere a poco a poco conviene: ogni pezzo parte da un razzo già più veloce.' })];
 var UI = U.struttura(el, 'Razzo', sx, [['rdv', 'Velocità finale nello spazio'], ['racc', 'Accelerazione al decollo'], ['rfine', 'Velocità finale in verticale']], nuova);
 var esito = U.esitoFn('b6', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); sel.value = st.par.vert ? 'vert' : 'spazio'; cursoriDa(box, st, L, upd); }
  var p = st.par, R = razzo(p), tf = R.tb * 1.25, S = U.campiona(R.v, 0, tf, 300), decolla = !p.vert || R.a0 > 0;
  U.grafico(cg, cop ? [] : [{ x: S.x, y: decolla ? S.y : S.y.map(function () { return 0; }), col: COL.v }], { xlab: 't (s)', ylab: 'v (m/s)', xmin: 0, xmax: tf, oriz: cop || p.vert ? [] : [{ y: R.colpo, col: COL.ex, et: 'in un colpo' }], vert: [{ x: R.tb, col: 'rgba(255,255,255,0.4)' }] });
  UI.kv.innerHTML = U.kvHtml([['spinta', f3(R.spinta) + ' N = u·q'], ['durata della spinta', f3(R.tb) + ' s'], ['accelerazione', decolla ? f3(R.a0) + ' m/s² all\'inizio, ' + f3(R.af) + ' m/s² alla fine' : 'la spinta non vince il peso: resta sulla rampa'],
   ['Δv senza gravità', f3(R.dv) + ' m/s = u ln(M₀/M_f)'], ['velocità a fine spinta', decolla ? f3(R.vfine) + ' m/s' : '—'], ['in un colpo solo', f3(R.colpo) + ' m/s = u(1 − M_f/M₀)']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genRazzo(tp), upd); }
 cursoriDa(box, st, L, upd); avvia(el, upd);
}

function toolCorda(el, opts) {
 var st = U.nuovoStato(); st.par = { m: 2, L: 1.5, t: 0.4 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var L = [['m', 'massa della corda', 0.25, 10, 0.25, 'kg'], ['L', 'lunghezza', 0.5, 4, 0.1, 'm'], ['t', 'istante t', 0, 1, 0.005, 's']];
 var an = U.animazione(st, function () { return corda(st.par).tf * 1.2; }, function () { upd(); });
 var sx = [box, an, cv, cg,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.a + '"></span>lettura della bilancia N(t) · <span class="leg" style="background:' + COL.ex + '"></span>solo il peso della corda già arrivata. La differenza è la forza che ferma la corda che arriva (λv²): alla fine la bilancia segna 3mg, poi di colpo mg (scheda cap. 8 es. 15).' })];
 var UI = U.struttura(el, 'Corda che cade sulla bilancia', sx, [['cmax', 'Lettura massima'], ['cmezzo', 'A metà corda'], ['ct', 'A un certo istante']], nuova);
 var cur, esito = U.esitoFn('b6', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); cur = cursoriDa(box, st, L, upd); }
  var ta = an.tempo(cop); if (ta !== null) { st.par.t = Math.min(1, ta); cur.t.set(st.par.t); }
  var p = st.par, R = corda(p), T = tela(cv), c = T.c, W = T.W, H = T.H, yb = H * 0.85, sc = (H * 0.75) / p.L, xa = W * 0.3, x = R.x(p.t);
  c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(xa - 40, yb, 80, 6); c.fillRect(xa - 6, yb + 6, 12, H - yb - 6);
  c.strokeStyle = COL.x; c.lineWidth = 4; c.beginPath(); c.moveTo(xa, yb - (p.L - x) * sc); c.lineTo(xa, yb); c.stroke(); c.lineWidth = 1;
  var hh = Math.max(2, x / p.L * 26); c.fillStyle = COL.x; c.beginPath(); c.ellipse(xa, yb - hh / 2, 30, hh / 2, 0, 0, 2 * PI); c.fill();
  testo(c, 't = ' + f3(p.t) + ' s, arrivati ' + f3(x) + ' m', W * 0.5, 30); testo(c, cop ? 'bilancia: ?' : 'bilancia: ' + f3(R.N(p.t)) + ' N', W * 0.5, 52, '#fff');
  var tf = Math.max(1, R.tf * 1.3), SN = U.campiona(R.N, 0, tf, 400), SP = U.campiona(R.peso, 0, tf, 400);
  U.grafico(cg, cop ? [] : [{ x: SN.x, y: SN.y, col: COL.a }, { x: SP.x, y: SP.y, col: COL.ex }], { xlab: 't (s)', ylab: 'N (N)', xmin: 0, xmax: tf, ymin: 0, ymax: R.Nmax * 1.1, vert: [{ x: p.t, col: 'rgba(255,255,255,0.5)' }] });
  UI.kv.innerHTML = U.kvHtml([['tempo di caduta', f3(R.tf) + ' s = √(2L/g)'], ['bilancia ora', cop ? '?' : f3(R.N(p.t)) + ' N = ' + f3(R.N(p.t) / (p.m * GR)) + ' mg'], ['peso già arrivato', f3(R.peso(p.t)) + ' N'], ['massimo', f3(R.Nmax) + ' N = 3mg, un istante prima della fine']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genCorda(tp), upd); }
 cur = cursoriDa(box, st, L, upd); avvia(el, upd);
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'urto1', title: 'Urto in una dimensione', units: ['c8-5'] },
 { id: 'urto2', title: 'Urto elastico in due dimensioni', units: ['c8-6'] },
 { id: 'razzo', title: 'Razzo', units: ['c8-4'] },
 { id: 'corda', title: 'Corda che cade sulla bilancia', units: ['c8-4'] },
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
var FN = { urto1: toolUrto1, urto2: toolUrto2, razzo: toolRazzo, corda: toolCorda };
g.AtlasFisB6 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = FN[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); });
 },
 _core: { posUrto1: posUrto1, posUrto2: posUrto2, urto1: urto1, genUrto1: genUrto1, urto2: urto2, genUrto2: genUrto2, razzo: razzo, genRazzo: genRazzo, corda: corda, genCorda: genCorda, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB6;
})(typeof window !== 'undefined' ? window : globalThis);
