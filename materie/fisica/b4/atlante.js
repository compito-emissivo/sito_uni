/* Fisica · Blocco 4 · Laboratori: (1) piano inclinato con attrito statico e dinamico e una forza parallela al piano;
 * (2) curva sopraelevata con attrito: velocità minima e massima, attrito richiesto in funzione di v (anche l'imbuto della
 * scheda es. 16); (3) due corpi sovrapposti con attrito tra loro e forza su quello sopra o su quello sotto (scheda es. 3);
 * (4) perlina su una guida circolare che ruota attorno al diametro verticale (compito dell'11/06/2026): equilibri e stabilità;
 * (5) metodo di Eulero per la caduta con resistenza lineare o quadratica, confrontato con la soluzione esatta.
 * Calcoli in forma chiusa; i test (tests/atlante_fisica_b4_test.js) li ricontrollano con sistemi di equazioni, integrazione
 * numerica e simulazioni scritte a parte.
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b4-<tool>-<n>', ok). */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../core/ui.js') : null);
var PI = Math.PI, GR = 9.81, RAD = PI / 180, f3 = function (x) { return N.fmt(x, 3); };

/* ================= piano inclinato con attrito ================= */
/* p = {th (°), ms, md, m, F (parallela al piano, > 0 verso l'alto)}; il corpo parte fermo */
function piano(p) {
 var th = p.th * RAD, Nn = p.m * GR * Math.cos(th), Gp = p.m * GR * Math.sin(th), Fn = p.F - Gp; // Fn: risultante senza attrito, > 0 verso l'alto
 var r = { N: Nn, Gpar: Gp, Fnet: Fn, fsMax: p.ms * Nn };
 if (Math.abs(Fn) <= p.ms * Nn + 1e-12) { r.fermo = true; r.attrito = -Fn; r.a = 0; } // attrito > 0 verso l'alto
 else { var s = Fn > 0 ? 1 : -1; r.fermo = false; r.attrito = -s * p.md * Nn; r.a = (Fn + r.attrito) / p.m; }
 return r;
}
function genPiano(tipo) {
 var e = { tipo: tipo, tool: tipo }, m = U.rnd(1, 20) / 2;
 if (tipo === 'pangolo') {
  var ms = U.rnd(5, 120) / 100, th = Math.atan(ms) / RAD;
  var o = U.opzioniNum(th, [Math.asin(Math.min(ms, 1)) / RAD, 90 - th, Math.atan(ms / 2) / RAD, Math.acos(Math.min(ms, 1)) / RAD, 2 * th], '°');
  e.par = { th: Math.round(th), ms: ms, md: ms * 0.8, m: m, F: 0 }; e.opz = o.opz; e.ok = o.ok; e.atteso = th;
  e.testo = 'Tra un blocco e un piano μs = ' + f3(ms) + '. Fino a quale inclinazione il blocco, lasciato fermo, resta fermo?';
  e.sol = 'Al limite mg sin θ = μs mg cos θ ⇒ tan θ = μs ⇒ θ = ' + f3(th) + '°. La massa si semplifica.';
 } else if (tipo === 'pacc') {
  var th2 = U.rnd(4, 12) * 5, t2 = Math.tan(th2 * RAD), md = U.rnd(1, Math.max(1, Math.floor(t2 * 90))) / 100, ms2 = Math.min(md + U.rnd(0, 10) / 100, t2 * 0.95);
  if (ms2 < md) ms2 = md;
  var s2 = Math.sin(th2 * RAD), c2 = Math.cos(th2 * RAD), a = GR * (s2 - md * c2);
  var o2 = U.opzioniNum(a, [GR * (s2 + md * c2), GR * s2, GR * (s2 - md), GR * md * c2, GR * (c2 - md * s2)], 'm/s²');
  e.par = { th: th2, ms: ms2, md: md, m: m, F: 0 }; e.opz = o2.opz; e.ok = o2.ok; e.atteso = a;
  e.testo = 'Un blocco di ' + f3(m) + ' kg su un piano inclinato di ' + th2 + '° (μs = ' + f3(ms2) + ', μd = ' + f3(md) + ') è lasciato libero. Con che accelerazione scende?';
  e.sol = 'tan ' + th2 + '° = ' + f3(t2) + ' > μs: scivola. a = g(sin θ − μd cos θ) = ' + f3(a) + ' m/s², qualunque sia la massa.';
 } else if (tipo === 'pattrito') {
  var th3 = U.rnd(2, 8) * 5, t3 = Math.tan(th3 * RAD), ms3 = Math.min(1.2, t3 + U.rnd(5, 40) / 100), md3 = ms3 * 0.8;
  var s3 = Math.sin(th3 * RAD), c3 = Math.cos(th3 * RAD), fa = m * GR * s3;
  var o3 = U.opzioniNum(fa, [ms3 * m * GR * c3, md3 * m * GR * c3, m * GR * c3, m * GR], 'N');
  e.par = { th: th3, ms: ms3, md: md3, m: m, F: 0 }; e.opz = o3.opz; e.ok = o3.ok; e.atteso = fa;
  e.testo = 'Un blocco di ' + f3(m) + ' kg è appoggiato fermo su un piano inclinato di ' + th3 + '° (μs = ' + f3(ms3) + ', μd = ' + f3(md3) + '). Quanto vale la forza d\'attrito?';
  e.sol = 'tan ' + th3 + '° = ' + f3(t3) + ' < μs: resta fermo, e l\'attrito statico vale quanto serve: f = mg sin θ = ' + f3(fa) + ' N. μsN = ' + f3(ms3 * m * GR * c3) + ' N è solo il massimo.';
 } else {
  var th4 = U.rnd(1, 10) * 5, md4 = U.rnd(5, 60) / 100, s4 = Math.sin(th4 * RAD), c4 = Math.cos(th4 * RAD), F = m * GR * (s4 + md4 * c4);
  var o4 = U.opzioniNum(F, [m * GR * (s4 - md4 * c4), m * GR * s4, md4 * m * GR, m * GR * (s4 + md4), md4 * m * GR * c4], 'N');
  e.par = { th: th4, ms: md4 * 1.2, md: md4, m: m, F: F }; e.opz = o4.opz; e.ok = o4.ok; e.atteso = F;
  e.testo = 'Che forza parallela al piano serve per far salire a velocità costante un blocco di ' + f3(m) + ' kg su un piano inclinato di ' + th4 + '° con μd = ' + f3(md4) + '?';
  e.sol = 'v costante ⇒ ΣF = 0. In salita l\'attrito punta verso il basso: F = mg sin θ + μd mg cos θ = ' + f3(F) + ' N.';
 }
 return e;
}

/* ================= curva sopraelevata ================= */
/* p = {th (° di sopraelevazione), ms, R (m), v (m/s)}; f > 0 = attrito verso l'interno (giù lungo il piano) */
function curva(p) {
 var th = p.th * RAD, s = Math.sin(th), c = Math.cos(th), mu = p.ms, gR = GR * p.R;
 var dmax = c - mu * s, vmax = dmax > 1e-12 ? Math.sqrt(gR * (s + mu * c) / dmax) : Infinity;
 var nmin = s - mu * c, vmin = nmin > 0 ? Math.sqrt(gR * nmin / (c + mu * s)) : 0;
 var ac = p.v * p.v / p.R, Nm = GR * c + ac * s, fm = ac * c - GR * s; // per unità di massa
 return { vmax: vmax, vmin: vmin, videale: Math.sqrt(gR * Math.tan(th)), N: Nm, f: fm, rapporto: fm / Nm, tiene: Math.abs(fm) <= mu * Nm + 1e-12 };
}
function genCurva(tipo) {
 var e = { tipo: tipo, tool: tipo }, R = U.rnd(2, 40) * 10;
 if (tipo === 'cmax') {
  var th = U.pick([0, 0, 5, 10, 15, 20]), mu = U.rnd(2, 9) / 10, C = curva({ th: th, ms: mu, R: R, v: 0 }), gR = GR * R;
  var o = U.opzioniNum(C.vmax, [Math.sqrt(mu * gR), Math.sqrt(2 * mu * gR), C.videale || mu * gR, Math.sqrt(gR * (Math.sin(th * RAD) + mu) / Math.cos(th * RAD)), C.vmax * C.vmax], 'm/s');
  e.par = { th: th, ms: mu, R: R, v: Math.round(C.vmax) }; e.opz = o.opz; e.ok = o.ok; e.atteso = C.vmax;
  e.testo = 'Curva di raggio ' + R + ' m, ' + (th ? 'sopraelevata di ' + th + '°' : 'piana') + ', con μs = ' + f3(mu) + '. Qual è la velocità massima senza slittare?';
  e.sol = th ? 'Al limite l\'attrito punta verso l\'interno e vale μsN: v² = gR(sin θ + μs cos θ)/(cos θ − μs sin θ) ⇒ v = ' + f3(C.vmax) + ' m/s.' : 'L\'attrito statico fa da centripeta: mv²/R ≤ μs mg ⇒ v = √(μs gR) = ' + f3(C.vmax) + ' m/s.';
 } else if (tipo === 'cideale') {
  var th2 = U.rnd(2, 12) * 5, C2 = curva({ th: th2, ms: 0, R: R, v: 0 });
  var o2 = U.opzioniNum(C2.videale, [Math.sqrt(GR * R * Math.sin(th2 * RAD)), Math.sqrt(GR * R / Math.tan(th2 * RAD)), Math.sqrt(GR * R), GR * R * Math.tan(th2 * RAD)], 'm/s');
  e.par = { th: th2, ms: 0.3, R: R, v: Math.round(C2.videale) }; e.opz = o2.opz; e.ok = o2.ok; e.atteso = C2.videale;
  e.testo = 'Curva di raggio ' + R + ' m sopraelevata di ' + th2 + '°. A che velocità la si percorre senza bisogno di attrito?';
  e.sol = 'Senza attrito: N sin θ = mv²/R e N cos θ = mg ⇒ v = √(gR tan θ) = ' + f3(C2.videale) + ' m/s.';
 } else {
  var mu3 = U.rnd(1, 4) / 10, th3 = U.rnd(Math.ceil(Math.atan(mu3) / RAD / 5) + 1, 14) * 5, C3 = curva({ th: th3, ms: mu3, R: R, v: 0 }), s = Math.sin(th3 * RAD), c = Math.cos(th3 * RAD);
  var o3 = U.opzioniNum(C3.vmin, [C3.videale, Math.sqrt(GR * R * (s - mu3 * c)), Math.sqrt(GR * R * (s - mu3)), Math.sqrt(GR * R * (s - mu3 * c) / (c - mu3 * s))], 'm/s');
  e.par = { th: th3, ms: mu3, R: R, v: Math.round(C3.vmin) }; e.opz = o3.opz; e.ok = o3.ok; e.atteso = C3.vmin;
  e.testo = 'Curva di raggio ' + R + ' m sopraelevata di ' + th3 + '°, con μs = ' + f3(mu3) + '. Sotto quale velocità l\'auto scivola verso l\'interno?';
  e.sol = 'tan θ > μs: da ferma scivolerebbe. Al limite l\'attrito punta verso l\'esterno (su per il piano) e vale μsN: v² = gR(sin θ − μs cos θ)/(cos θ + μs sin θ) ⇒ v = ' + f3(C3.vmin) + ' m/s.';
 }
 return e;
}

/* ================= due corpi sovrapposti ================= */
/* p = {m (sopra), M (sotto), mu (statico = dinamico tra i due), dove: 'sopra'|'sotto', F}; pavimento liscio */
function slitte(p) {
 var soglia = p.dove === 'sotto' ? p.mu * GR * (p.m + p.M) : p.mu * GR * p.m * (p.m + p.M) / p.M, r = { soglia: soglia };
 if (p.F <= soglia) { r.insieme = true; r.aSopra = r.aSotto = p.F / (p.m + p.M); r.attrito = p.dove === 'sotto' ? p.m * r.aSopra : p.M * r.aSotto; }
 else if (p.dove === 'sotto') { r.insieme = false; r.aSopra = p.mu * GR; r.aSotto = (p.F - p.mu * p.m * GR) / p.M; r.attrito = p.mu * p.m * GR; }
 else { r.insieme = false; r.aSotto = p.mu * p.m * GR / p.M; r.aSopra = (p.F - p.mu * p.m * GR) / p.m; r.attrito = p.mu * p.m * GR; }
 return r;
}
function genSlitte(tipo) {
 var e = { tipo: tipo, tool: tipo }, p = { m: U.rnd(1, 10) / 2, M: U.rnd(2, 20) / 2, mu: U.rnd(1, 8) / 10, dove: U.pick(['sopra', 'sotto']), F: 0 };
 var dove = p.dove === 'sopra' ? 'su quello di sopra' : 'su quello di sotto', S = slitte(p);
 var dati = 'Un corpo di ' + f3(p.m) + ' kg sta sopra un carrello di ' + f3(p.M) + ' kg su un pavimento liscio; tra i due μ = ' + f3(p.mu) + ' (statico = dinamico). Una forza orizzontale agisce ' + dove + '. ';
 if (tipo === 'ssoglia') {
  var alt = p.dove === 'sotto' ? p.mu * GR * p.m * (p.m + p.M) / p.M : p.mu * GR * (p.m + p.M);
  var o = U.opzioniNum(S.soglia, [alt, p.mu * p.m * GR, p.mu * p.M * GR, p.mu * (p.m + p.M) * GR * 2], 'N');
  p.F = Math.round(S.soglia * 0.6 * 10) / 10; e.par = p; e.opz = o.opz; e.ok = o.ok; e.atteso = S.soglia;
  e.testo = dati + 'Fino a quale valore della forza i due corpi si muovono insieme?';
  e.sol = (p.dove === 'sotto' ? 'Il corpo di sopra è trascinato solo dall\'attrito: a ≤ μg, quindi F ≤ μg(m + M)' : 'Il carrello è trascinato solo dall\'attrito: Ma ≤ μmg, quindi F ≤ μmg(m + M)/M') + ' = ' + f3(S.soglia) + ' N.';
 } else {
  p.F = Math.round(S.soglia * (1.3 + U.rnd(0, 20) / 10) * 10) / 10; S = slitte(p);
  var chi = U.pick(['aSopra', 'aSotto']), a = S[chi], nome = chi === 'aSopra' ? 'del corpo di sopra' : 'del carrello';
  var o2 = U.opzioniNum(a, [p.F / (p.m + p.M), chi === 'aSopra' ? S.aSotto : S.aSopra, p.F / (chi === 'aSopra' ? p.m : p.M), p.mu * GR, p.mu * p.m * GR / p.M, p.F / p.M], 'm/s²');
  e.par = p; e.opz = o2.opz; e.ok = o2.ok; e.atteso = a; e.chi = chi;
  e.testo = dati + 'La forza vale ' + f3(p.F) + ' N. Quanto vale l\'accelerazione ' + nome + '?';
  e.sol = 'La soglia è ' + f3(S.soglia) + ' N < F: i corpi strisciano e l\'attrito vale μmg = ' + f3(S.attrito) + ' N. Sopra: ' + f3(S.aSopra) + ' m/s²; carrello: ' + f3(S.aSotto) + ' m/s².';
 }
 return e;
}

/* ================= perlina sulla guida circolare rotante ================= */
/* θ dal basso; forza tangente per unità di massa nel riferimento rotante: ft = −sin θ (g − ω²R cos θ) (positiva verso θ crescente) */
function anello(p) {
 var w0 = Math.sqrt(GR / p.R), eq = [{ th: 0, stabile: p.w < w0 }, { th: PI, stabile: false }];
 if (p.w > w0) { var a = Math.acos(GR / (p.w * p.w * p.R)); eq.push({ th: a, stabile: true }, { th: -a, stabile: true }); }
 return { w0: w0, eq: eq, ft: function (th) { return -Math.sin(th) * (GR - p.w * p.w * p.R * Math.cos(th)); } };
}
function genAnello(tipo) {
 var e = { tipo: tipo, tool: tipo }, R = U.rnd(1, 20) / 10, w0 = Math.sqrt(GR / R);
 if (tipo === 'acrit') {
  var o = U.opzioniNum(w0, [Math.sqrt(GR * R), Math.sqrt(2 * GR / R), GR / R, Math.sqrt(GR / (2 * R))], 'rad/s');
  e.par = { R: R, w: Math.round(w0 * 10) / 10 }; e.opz = o.opz; e.ok = o.ok; e.atteso = w0;
  e.testo = 'Una perlina scorre senza attrito su una guida circolare di raggio ' + f3(R) + ' m che ruota attorno al diametro verticale. Sopra quale velocità angolare il punto più basso smette di essere un equilibrio stabile?';
  e.sol = 'Vicino al fondo la forza tangente è −mR θ(g − ω²R): richiama finché ω² < g/R. Quindi ω₀ = √(g/R) = ' + f3(w0) + ' rad/s; oltre compaiono i due equilibri laterali.';
 } else {
  var w = w0 * (1.1 + U.rnd(0, 20) / 10), a = Math.acos(GR / (w * w * R)) / RAD;
  e.par = { R: R, w: Math.round(w * 100) / 100 }; w = e.par.w; a = Math.acos(GR / (w * w * R)) / RAD;
  var o2 = U.opzioniNum(a, [Math.asin(GR / (w * w * R)) / RAD, 90 - a, 180 - a, a / 2], '°');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = a;
  e.testo = 'Una perlina scorre senza attrito su una guida circolare di raggio ' + f3(R) + ' m che ruota con ω = ' + f3(w) + ' rad/s attorno al diametro verticale. A che angolo dal basso sta l\'equilibrio laterale?';
  e.sol = 'Nel riferimento rotante la forza tangente −m sin θ(g − ω²R cos θ) si annulla per cos θ = g/(ω²R) ⇒ θ = ' + f3(a) + '°. È stabile; il fondo, con ω > √(g/R) = ' + f3(w0) + ' rad/s, non lo è più.';
 }
 return e;
}

/* ================= metodo di Eulero ================= */
/* caduta da ferma: dv/dt = g − c v (lineare) oppure g − c v² (quadratica) */
function esatta(legge, c) {
 if (legge === 'lineare') { var vt = GR / c; return { vt: vt, tau: 1 / c, v: function (t) { return vt * (1 - Math.exp(-c * t)); } }; }
 var vq = Math.sqrt(GR / c); return { vt: vq, tau: vq / GR, v: function (t) { return vq * Math.tanh(GR * t / vq); } };
}
function eulero(legge, c, dt, T) {
 var t = [0], v = [0], n = Math.round(T / dt);
 for (var i = 0; i < n; i++) { var x = v[i], a = legge === 'lineare' ? GR - c * x : GR - c * x * x; v.push(x + a * dt); t.push((i + 1) * dt); }
 return { t: t, v: v };
}
function genEulero(tipo) {
 var e = { tipo: tipo, tool: tipo }, legge = U.pick(['lineare', 'quadratica']), c = legge === 'lineare' ? U.rnd(2, 20) / 10 : U.rnd(1, 20) / 100;
 var E = esatta(legge, c), dt = Math.round(E.tau / U.pick([4, 5, 8, 10]) * 1000) / 1000;
 if (dt <= 0) dt = 0.01;
 var lg = legge === 'lineare' ? 'dv/dt = g − ' + f3(c) + '·v' : 'dv/dt = g − ' + f3(c) + '·v²';
 if (tipo === 'eupassi') {
  var Eu = eulero(legge, c, dt, 2 * dt), v2 = Eu.v[2];
  var o = U.opzioniNum(v2, [E.v(2 * dt), 2 * GR * dt, Eu.v[1], GR * dt * (2 - c * dt)], 'm/s');
  e.par = { legge: legge, c: c, dt: dt }; e.opz = o.opz; e.ok = o.ok; e.atteso = v2;
  e.testo = 'Un corpo cade da fermo con ' + lg + ' (unità SI). Con il metodo di Eulero e Δt = ' + f3(dt) + ' s, quanto vale v dopo due passi?';
  e.sol = 'v₁ = 0 + g·Δt = ' + f3(Eu.v[1]) + ' m/s; v₂ = v₁ + (g − ' + (legge === 'lineare' ? 'c·v₁' : 'c·v₁²') + ')·Δt = ' + f3(v2) + ' m/s. Il valore esatto è ' + f3(E.v(2 * dt)) + ' m/s.';
 } else {
  var T = 3 * E.tau, r = errore(legge, c, dt / 2, T) / errore(legge, c, dt, T);
  var scelte = [['si dimezza circa', 0.5], ['diventa circa un quarto', 0.25], ['resta circa uguale', 1], ['raddoppia circa', 2]];
  var best = scelte.reduce(function (b, s) { return Math.abs(Math.log(r / s[1])) < Math.abs(Math.log(r / b[1])) ? s : b; });
  var oo = U.opzioni(best[0], scelte.map(function (s) { return s[0]; }));
  e.par = { legge: legge, c: c, dt: dt }; e.opz = oo.opz; e.ok = oo.ok; e.atteso = r; e.forma = null;
  e.testo = 'Un corpo cade da fermo con ' + lg + ' (unità SI). Con Eulero e Δt = ' + f3(dt) + ' s calcoli v(' + f3(T) + ' s). Se dimezzi Δt, come cambia l\'errore su quel valore?';
  e.sol = 'Errore globale O(Δt): il rapporto tra gli errori vale ' + f3(r) + ', cioè l\'errore ' + best[0] + '.';
 }
 return e;
}
function errore(legge, c, dt, T) { var Eu = eulero(legge, c, dt, T); return Math.abs(Eu.v[Eu.v.length - 1] - esatta(legge, c).v(Eu.t[Eu.t.length - 1])); }

/* rigenera finché la domanda ha 4 opzioni distinte */
function quattro(fn) { return function (tipo) { var e; for (var i = 0; i < 30; i++) { e = fn(tipo); if (e.opz && e.opz.length >= 4) return e; } return e; }; }
genPiano = quattro(genPiano); genCurva = quattro(genCurva); genSlitte = quattro(genSlitte); genAnello = quattro(genAnello); genEulero = quattro(genEulero);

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

function toolPiano(el, opts) {
 var st = U.nuovoStato(); st.par = { th: 32, ms: 0.5, md: 0.4, m: 2, F: 0 };
 var cv = h('canvas', { class: 'medio' }), box = h('div', {});
 var L = [['th', 'inclinazione θ', 0, 80, 1, '°'], ['ms', 'μs', 0, 1.5, 0.01, ''], ['md', 'μd', 0, 1.5, 0.01, ''], ['m', 'massa', 0.5, 10, 0.5, 'kg'], ['F', 'forza lungo il piano (+ in su)', -100, 150, 0.5, 'N']];
 /* lungo il piano (disegnato lungo 5 m) il blocco parte da fermo al 55 % e si ferma vicino a un'estremità */
 var LP = 5, an = U.animazione(st, function () { var a = piano(st.par).a; return Math.abs(a) < 1e-9 ? 0 : Math.sqrt(2 * LP * (a > 0 ? 0.36 : 0.47) / Math.abs(a)); }, function () { upd(); });
 var sx = [box, an, cv, h('div', { class: 'nt', html: 'Il blocco parte fermo; ▶ Avvia lo lascia andare (piano lungo 5 m; se l\'attrito statico basta, resta lì e non c\'è niente da animare). <span class="leg" style="background:' + COL.x + '"></span>peso · <span class="leg" style="background:' + COL.v + '"></span>normale · <span class="leg" style="background:' + COL.no + '"></span>attrito · <span class="leg" style="background:' + COL.ok + '"></span>forza applicata · <span class="leg" style="background:' + COL.a + '"></span>accelerazione. Se μd > μs il cursore lo permette, ma di solito μd < μs.' })];
 var UI = U.struttura(el, 'Piano inclinato con attrito', sx, [['pangolo', 'Angolo limite'], ['pacc', 'Accelerazione in discesa'], ['pattrito', 'Attrito su un corpo fermo'], ['pforza', 'Forza per salire a v costante']], nuova);
 var esito = U.esitoFn('b4', st, opts);
 function disegna(R, cop, ta) {
  var T = tela(cv), c = T.c, W = T.W, H = T.H, qb = 0.55 + (ta ? 0.5 * R.a * ta * ta / LP : 0), th = st.par.th * RAD, x0 = W * 0.08, y0 = H * 0.9, Lp = Math.min(W * 0.84, H * 0.8 / Math.max(Math.sin(th), 0.05));
  var xt = x0 + Lp * Math.cos(th), yt = y0 - Lp * Math.sin(th);
  c.fillStyle = 'rgba(255,255,255,0.1)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(xt, yt); c.lineTo(xt, y0); c.closePath(); c.fill();
  var bx = x0 + Lp * qb * Math.cos(th), by = y0 - Lp * qb * Math.sin(th), nx = -Math.sin(th), ny = -Math.cos(th), ux = Math.cos(th), uy = -Math.sin(th);
  var cx = bx + 18 * nx, cy = by + 18 * ny;
  c.save(); c.translate(bx, by); c.rotate(-th); c.fillStyle = COL.ex; c.fillRect(-26, -36, 52, 36); c.restore();
  testo(c, 'θ = ' + f3(st.par.th) + '°', x0 + 40, y0 - 8);
  if (cop) return;
  if (ta !== null) testo(c, 'v = ' + f3(Math.abs(R.a) * ta) + ' m/s, percorsi ' + f3(0.5 * Math.abs(R.a) * ta * ta) + ' m', 12, 18, '#fff');
  var Fm = Math.max(st.par.m * GR, Math.abs(st.par.F), 1), sc = Math.min(W, H) * 0.32 / Fm;
  U.freccia(c, cx, cy, cx, cy + st.par.m * GR * sc, COL.x, 2.2, 'P');
  U.freccia(c, cx, cy, cx + nx * R.N * sc, cy + ny * R.N * sc, COL.v, 2.2, 'N');
  if (Math.abs(R.attrito) > 1e-9) U.freccia(c, bx, by, bx + ux * R.attrito * sc, by + uy * R.attrito * sc, COL.no, 2.6, 'f');
  if (Math.abs(st.par.F) > 1e-9) U.freccia(c, cx + 30 * ux, cy + 30 * uy, cx + 30 * ux + ux * st.par.F * sc, cy + 30 * uy + uy * st.par.F * sc, COL.ok, 2.2, 'F');
  if (!R.fermo) U.freccia(c, cx + 40 * nx, cy + 40 * ny, cx + 40 * nx + ux * R.a * 9, cy + 40 * ny + uy * R.a * 9, COL.a, 2.2, 'a');
 }
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); cursoriDa(box, st, L, upd); }
  var R = piano(st.par), ta = an.tempo(cop);
  disegna(R, cop, ta);
  UI.kv.innerHTML = U.kvHtml([['normale', f3(R.N) + ' N = mg cos θ'], ['peso lungo il piano', f3(R.Gpar) + ' N (verso il basso)'], ['attrito statico massimo', f3(R.fsMax) + ' N = μs N'],
   ['stato', R.fermo ? 'fermo: l\'attrito statico vale ' + f3(Math.abs(R.attrito)) + ' N ' + (R.attrito > 0 ? 'verso l\'alto' : R.attrito < 0 ? 'verso il basso' : '') : 'si muove ' + (R.a > 0 ? 'in su' : 'in giù') + ': attrito dinamico ' + f3(Math.abs(R.attrito)) + ' N'],
   ['accelerazione', f3(R.a) + ' m/s² (+ in su)'], ['angolo limite', f3(Math.atan(st.par.ms) / RAD) + '° = arctan μs']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genPiano(tp), upd); }
 cursoriDa(box, st, L, upd); upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

function toolCurva(el, opts) {
 var st = U.nuovoStato(); st.par = { th: 15, ms: 0.5, R: 80, v: 20 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var L = [['th', 'sopraelevazione θ', 0, 70, 1, '°'], ['ms', 'μs', 0, 1.5, 0.01, ''], ['R', 'raggio', 10, 400, 5, 'm'], ['v', 'velocità', 0, 80, 0.5, 'm/s']];
 var sx = [box, cv, h('div', { class: 'nt', text: 'Attrito richiesto / normale in funzione di v: l\'auto tiene dove la curva sta tra −μs e +μs.' }), cg,
  h('div', { class: 'nt', html: 'Sezione della strada, centro della curva a sinistra. <span class="leg" style="background:' + COL.x + '"></span>peso · <span class="leg" style="background:' + COL.v + '"></span>normale · <span class="leg" style="background:' + COL.no + '"></span>attrito richiesto. L\'imbuto della scheda (es. 16) è la stessa cosa, con θ = 90° − α.' })];
 var UI = U.struttura(el, 'Curva sopraelevata con attrito', sx, [['cmax', 'Velocità massima'], ['cideale', 'Velocità senza attrito'], ['cmin', 'Velocità minima']], nuova);
 var esito = U.esitoFn('b4', st, opts);
 function disegna(C, cop) {
  var T = tela(cv), c = T.c, W = T.W, H = T.H, th = st.par.th * RAD, xc = W * 0.55, yc = H * 0.62, Lr = Math.min(W, H) * 0.55;
  var ux = Math.cos(th), uy = Math.sin(th); // direzione del piano verso l'esterno (destra, in su)
  c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(xc - ux * Lr, yc + uy * Lr); c.lineTo(xc + ux * Lr, yc - uy * Lr); c.stroke();
  c.save(); c.translate(xc, yc); c.rotate(-th); c.fillStyle = COL.ex; c.fillRect(-24, -22, 48, 22); c.restore();
  U.freccia(c, W * 0.2, H * 0.1, W * 0.06, H * 0.1, 'rgba(255,255,255,0.6)', 1.5, ''); testo(c, 'centro', W * 0.06, H * 0.1 - 8);
  if (cop) return;
  var sc = Math.min(W, H) * 0.3 / Math.max(GR, C.N, Math.abs(C.f), 1), px = xc - Math.sin(th) * 11, py = yc - Math.cos(th) * 11;
  U.freccia(c, px, py, px, py + GR * sc, COL.x, 2.2, 'P');
  U.freccia(c, px, py, px - Math.sin(th) * C.N * sc, py - Math.cos(th) * C.N * sc, COL.v, 2.2, 'N');
  var qx = xc + Math.sin(th) * 10, qy = yc + Math.cos(th) * 10; if (Math.abs(C.f) > 1e-9) U.freccia(c, qx, qy, qx - ux * Math.max(Math.abs(C.f) * sc, 14) * Math.sign(C.f), qy + uy * Math.max(Math.abs(C.f) * sc, 14) * Math.sign(C.f), C.tiene ? COL.no : ROSSO, 2.6, C.tiene ? 'f' : 'f (non basta)');
 }
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); cursoriDa(box, st, L, upd); }
  var p = st.par, C = curva(p), vtop = Math.max(80, isFinite(C.vmax) ? C.vmax * 1.3 : 0, p.v * 1.2);
  disegna(C, cop);
  var S = U.campiona(function (v) { return curva({ th: p.th, ms: p.ms, R: p.R, v: v }).rapporto; }, 0, vtop, 300);
  U.grafico(cg, cop ? [] : [{ x: S.x, y: S.y, col: COL.no }], { xlab: 'v (m/s)', ylab: 'f/N', xmin: 0, xmax: vtop, ymin: -Math.max(1, p.ms * 1.5), ymax: Math.max(1, p.ms * 1.5),
   oriz: cop ? [] : [{ y: p.ms, col: COL.ok, et: '+μs' }, { y: -p.ms, col: COL.ok, et: '−μs' }], punti: cop ? [] : [{ x: p.v, y: C.rapporto, col: '#fff', et: 'v attuale' }] });
  UI.kv.innerHTML = U.kvHtml([['velocità senza attrito', f3(C.videale) + ' m/s = √(gR tan θ)'], ['velocità minima', C.vmin > 0 ? f3(C.vmin) + ' m/s' : '0 (tan θ ≤ μs: da ferma non scivola)'],
   ['velocità massima', isFinite(C.vmax) ? f3(C.vmax) + ' m/s' : 'nessun limite (μs tan θ ≥ 1)'], ['a v attuale', 'N/m = ' + f3(C.N) + ' m/s², attrito/m = ' + f3(C.f) + ' m/s² ' + (C.f >= 0 ? '(verso l\'interno)' : '(verso l\'esterno)') + (C.tiene ? ': tiene' : ': slitta')]]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genCurva(tp), upd); }
 cursoriDa(box, st, L, upd); upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

function toolSlitte(el, opts) {
 var st = U.nuovoStato(); st.par = { m: 1, M: 3, mu: 0.4, dove: 'sopra', F: 8 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var sel = U.selettore([['sopra', 'forza sul corpo di sopra'], ['sotto', 'forza sul carrello di sotto']], st.par.dove, function (v) { st.par.dove = v; st.ex = null; upd(); });
 var L = [['m', 'massa di sopra m', 0.5, 10, 0.5, 'kg'], ['M', 'massa del carrello M', 0.5, 10, 0.5, 'kg'], ['mu', 'μ tra i due', 0.05, 1, 0.05, ''], ['F', 'forza F', 0, 400, 0.5, 'N']];
 /* 60 px per metro; finisce quando il corpo di sopra arriva al bordo del carrello, al massimo dopo 3 s */
 var an = U.animazione(st, function () { var S = slitte(st.par), d = S.aSopra - S.aSotto, W = cv.clientWidth || 600, bordo = (d > 0 ? 0.24 : 0.15) * W / 60; return st.par.F > 0 ? Math.min(3, Math.abs(d) > 1e-9 ? Math.sqrt(2 * bordo / Math.abs(d)) : 3) : 0; }, function () { upd(); });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'dove agisce F' }), sel]), box, an, cv, h('div', { class: 'nt', text: 'Accelerazioni in funzione di F: finché F è sotto la soglia vanno insieme.' }), cg,
  h('div', { class: 'nt', html: 'Pavimento liscio; nell\'animazione la visuale segue il carrello e scorre il pavimento. <span class="leg" style="background:' + COL.ok + '"></span>corpo di sopra · <span class="leg" style="background:' + COL.x + '"></span>carrello. Scheda es. 3: F = kt sulla scatola, quindi il grafico in F è anche un grafico nel tempo.' })];
 var UI = U.struttura(el, 'Due corpi sovrapposti con attrito', sx, [['ssoglia', 'Forza di soglia'], ['sacc', 'Accelerazione mentre strisciano']], nuova);
 var esito = U.esitoFn('b4', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); sel.value = st.par.dove; cursoriDa(box, st, L, upd); }
  var p = st.par, S = slitte(p), T = tela(cv), c = T.c, W = T.W, H = T.H;
  var yb = H * 0.75, wM = W * 0.5, hM = 30, wm = W * 0.22, xM = W * 0.2, ta = an.tempo(cop), rel = ta ? 30 * (S.aSopra - S.aSotto) * ta * ta : 0, xm = xM + wM * 0.3 + rel;
  if (ta !== null) { U.terreno(c, W, yb + 4, 60, 30 * S.aSotto * ta * ta); testo(c, 'sopra ' + f3(S.aSopra * ta) + ' m/s · carrello ' + f3(S.aSotto * ta) + ' m/s' + (S.insieme ? ' (insieme)' : ' (strisciano)'), 12, 18, '#fff'); }
  c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(0, yb, W, 4);
  c.fillStyle = COL.x; c.fillRect(xM, yb - hM, wM, hM); c.fillStyle = COL.ok; c.fillRect(xm, yb - hM - 28, wm, 28);
  var yF = p.dove === 'sopra' ? yb - hM - 14 : yb - hM / 2, xF = p.dove === 'sopra' ? xm + wm : xM + wM;
  U.freccia(c, xF, yF, xF + 30 + Math.min(80, p.F), yF, '#fff', 2.4, 'F');
  if (!cop) { U.freccia(c, xm + wm / 2, yb - hM - 40, xm + wm / 2 + Math.min(110, S.aSopra * 14), yb - hM - 40, COL.a, 2.2, 'a'); U.freccia(c, xM + 20, yb + 18, xM + 20 + Math.min(110, S.aSotto * 14), yb + 18, COL.a, 2.2, 'a'); }
  var Fmax = Math.max(S.soglia * 2.5, p.F * 1.2, 1), A = U.campiona(function (F) { return slitte({ m: p.m, M: p.M, mu: p.mu, dove: p.dove, F: F }).aSopra; }, 0, Fmax, 300), B = U.campiona(function (F) { return slitte({ m: p.m, M: p.M, mu: p.mu, dove: p.dove, F: F }).aSotto; }, 0, Fmax, 300);
  U.grafico(cg, cop ? [] : [{ x: A.x, y: A.y, col: COL.ok }, { x: B.x, y: B.y, col: COL.x, tratt: true }], { xlab: 'F (N)', ylab: 'a (m/s²)', xmin: 0, xmax: Fmax, vert: cop ? [] : [{ x: S.soglia, col: COL.ex, et: 'soglia' }, { x: p.F, col: '#fff', et: 'F' }] });
  UI.kv.innerHTML = U.kvHtml([['soglia', f3(S.soglia) + ' N ' + (p.dove === 'sotto' ? '= μg(m + M)' : '= μmg(m + M)/M')], ['stato', S.insieme ? 'insieme: attrito statico ' + f3(S.attrito) + ' N' : 'strisciano: attrito dinamico ' + f3(S.attrito) + ' N'],
   ['a (sopra)', f3(S.aSopra) + ' m/s²'], ['a (carrello)', f3(S.aSotto) + ' m/s²']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genSlitte(tp), upd); }
 cursoriDa(box, st, L, upd); upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

function toolAnello(el, opts) {
 var st = U.nuovoStato(); st.par = { R: 0.5, w: 6 };
 var cv = h('canvas', { class: 'basso' }), cg = h('canvas', { class: 'basso' }), box = h('div', {});
 var L = [['R', 'raggio della guida', 0.1, 2, 0.05, 'm'], ['w', 'ω', 0, 40, 0.1, 'rad/s']];
 /* perlina lasciata ferma (rispetto alla guida) a 10° dal basso: θ″ = f_t/(mR), senza attrito */
 var TH0 = 10, moto = null, chiave = '';
 function traccia() { var k = JSON.stringify(st.par); if (k !== chiave) { chiave = k; var A = anello(st.par), T = 3 * 2 * PI * Math.sqrt(st.par.R / GR), S = N.rk4(function (t, y) { return [y[1], A.ft(y[0]) / st.par.R]; }, [TH0 * RAD, 0], 0, T, 3000); moto = { T: T, f: U.interpola(S.t, S.y) }; } return moto; }
 var an = U.animazione(st, function () { return traccia().T; }, function () { upd(); });
 var sx = [box, an, cv, h('div', { class: 'nt', text: '▶ Avvia lascia la perlina ferma sulla guida a 10° dal basso (senza attrito): sotto ω critica oscilla attorno al fondo, sopra se ne va e oscilla attorno all\'equilibrio laterale.' }), h('div', { class: 'nt', text: 'Forza tangente per unità di massa nel riferimento rotante, in funzione di θ (dal basso): gli zeri sono gli equilibri.' }), cg,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.ok + '"></span>equilibrio stabile · <span class="leg" style="background:' + COL.no + '"></span>instabile. Stabile dove la forza passa da positiva a negativa (richiama). Compito dell\'11/06/2026.' })];
 var UI = U.struttura(el, 'Perlina su una guida circolare che ruota', sx, [['acrit', 'ω critica'], ['aeq', 'Angolo dell\'equilibrio laterale']], nuova);
 var esito = U.esitoFn('b4', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); cursoriDa(box, st, L, upd); }
  var A = anello(st.par), T = tela(cv), c = T.c, W = T.W, H = T.H, r = Math.min(W, H) * 0.38, xc = W / 2, yc = H / 2;
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(xc, 4); c.lineTo(xc, H - 4); c.stroke(); c.setLineDash([]);
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2; c.beginPath(); c.arc(xc, yc, r, 0, 2 * PI); c.stroke();
  if (!cop) A.eq.forEach(function (q) { c.fillStyle = q.stabile ? COL.ok : COL.no; c.beginPath(); c.arc(xc + r * Math.sin(q.th), yc + r * Math.cos(q.th), 7, 0, 2 * PI); c.fill(); });
  testo(c, 'ω = ' + f3(st.par.w) + ' rad/s', 8, 16);
  var ta = an.tempo(cop), thp = null; if (ta !== null) { thp = traccia().f(ta)[0]; c.fillStyle = '#fff'; c.beginPath(); c.arc(xc + r * Math.sin(thp), yc + r * Math.cos(thp), 6, 0, 2 * PI); c.fill(); thp = Math.atan2(Math.sin(thp), Math.cos(thp)); testo(c, 'θ = ' + f3(thp / RAD) + '°', 8, 34, '#fff'); }
  var S = U.campiona(A.ft, -PI, PI, 400);
  U.grafico(cg, cop ? [] : [{ x: S.x.map(function (x) { return x / RAD; }), y: S.y, col: COL.v }], { xlab: 'θ (°)', ylab: 'f_{t}/m (m/s²)', xmin: -180, xmax: 180,
   punti: cop ? [] : A.eq.map(function (q) { var d = q.th / RAD; return { x: d > 180 - 1e-9 ? 180 : d, y: 0, col: q.stabile ? COL.ok : COL.no }; }).concat(thp === null ? [] : [{ x: thp / RAD, y: A.ft(thp), col: '#fff' }]) });
  UI.kv.innerHTML = U.kvHtml([['ω critica', f3(A.w0) + ' rad/s = √(g/R)'], ['equilibri', A.eq.map(function (q) { return f3(q.th / RAD) + '° ' + (q.stabile ? '(stabile)' : '(instabile)'); }).join(' · ')], ['forza tangente', 'f_t = −m sin θ (g − ω²R cos θ)']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genAnello(tp), upd); }
 cursoriDa(box, st, L, upd); upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

function toolEulero(el, opts) {
 var st = U.nuovoStato(); st.par = { legge: 'lineare', c: 0.5, dt: 0.5 };
 var cg = h('canvas', { class: 'medio' }), box = h('div', {});
 var sel = U.selettore([['lineare', 'dv/dt = g − c·v'], ['quadratica', 'dv/dt = g − c·v²']], st.par.legge, function (v) { st.par.legge = v; st.par.c = v === 'lineare' ? 0.5 : 0.05; st.ex = null; cursoriDa(box, st, lista(), upd); upd(); });
 function lista() { var lin = st.par.legge === 'lineare'; return [['c', lin ? 'c = b/m' : 'c = k/m', lin ? 0.1 : 0.01, lin ? 3 : 0.3, 0.01, lin ? '1/s' : '1/m'], ['dt', 'passo Δt', 0.01, 1.5, 0.01, 's']]; }
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'legge' }), sel]), box, cg,
  h('div', { class: 'nt', html: 'Caduta da ferma. <span class="leg" style="background:' + COL.v + '"></span>soluzione esatta · <span class="leg" style="background:' + ROSSO + '"></span>Eulero, v(n+1) = v(n) + a(v(n))·Δt. Con passi grandi Eulero sbaglia molto, e può anche oscillare.' })];
 var UI = U.struttura(el, 'Metodo di Eulero: caduta con resistenza', sx, [['eupassi', 'Due passi di Eulero'], ['euerr', 'Errore e passo']], nuova);
 var esito = U.esitoFn('b4', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); sel.value = st.par.legge; cursoriDa(box, st, lista(), upd); }
  var p = st.par, E = esatta(p.legge, p.c), T = Math.max(4 * E.tau, 4 * p.dt), Eu = eulero(p.legge, p.c, p.dt, T), S = U.campiona(E.v, 0, T, 300);
  var ymax = Math.max(E.vt * 1.15, Math.max.apply(null, Eu.v.filter(isFinite).concat([0])) * 1.05);
  U.grafico(cg, cop ? [] : [{ x: S.x, y: S.y, col: COL.v }, { x: Eu.t, y: Eu.v.map(function (v) { return Math.min(v, ymax * 3); }), col: ROSSO, tratt: true }], { xlab: 't (s)', ylab: 'v (m/s)', xmin: 0, xmax: T, ymin: Math.min(0, Math.min.apply(null, Eu.v.filter(isFinite))), ymax: ymax,
   oriz: cop ? [] : [{ y: E.vt, col: COL.ex, et: 'v limite' }], punti: cop ? [] : Eu.t.slice(0, 60).map(function (t, i) { return { x: t, y: Eu.v[i], col: ROSSO }; }) });
  var k = Eu.t.length - 1;
  UI.kv.innerHTML = U.kvHtml([['velocità limite', f3(E.vt) + ' m/s'], ['tempo caratteristico', f3(E.tau) + ' s'], ['passi', String(k)], ['v(' + f3(Eu.t[k]) + ' s)', 'Eulero ' + f3(Eu.v[k]) + ' m/s · esatta ' + f3(E.v(Eu.t[k])) + ' m/s'],
   ['errore con Δt e con Δt/2', f3(errore(p.legge, p.c, p.dt, Eu.t[k])) + ' · ' + f3(errore(p.legge, p.c, p.dt / 2, Eu.t[k])) + ' m/s']]);
  finale(UI, st, cop, esito, nuova, upd);
 }
 function nuova(tp) { nuovaDomanda(st, genEulero(tp), upd); }
 cursoriDa(box, st, lista(), upd); upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'piano', title: 'Piano inclinato con attrito', units: ['c5-1'] },
 { id: 'curva', title: 'Curva sopraelevata con attrito', units: ['c5-4'] },
 { id: 'slitte', title: 'Due corpi sovrapposti con attrito', units: ['c5-2'] },
 { id: 'anello', title: 'Perlina sulla guida rotante', units: ['c5-5'] },
 { id: 'eulero', title: 'Metodo di Eulero', units: ['c5-6', 'c5-3'] },
 { id: 'pangolo', title: 'Angolo limite', units: ['c5-1'], nascosto: true },
 { id: 'pacc', title: 'Accelerazione in discesa con attrito', units: ['c5-1'], nascosto: true },
 { id: 'pattrito', title: 'Attrito su un corpo fermo', units: ['c5-1'], nascosto: true },
 { id: 'pforza', title: 'Forza per salire a velocità costante', units: ['c5-1'], nascosto: true },
 { id: 'cmax', title: 'Velocità massima in curva', units: ['c5-4'], nascosto: true },
 { id: 'cideale', title: 'Velocità in curva senza attrito', units: ['c5-4'], nascosto: true },
 { id: 'cmin', title: 'Velocità minima in curva', units: ['c5-4'], nascosto: true },
 { id: 'ssoglia', title: 'Forza di soglia tra corpi sovrapposti', units: ['c5-2'], nascosto: true },
 { id: 'sacc', title: 'Accelerazioni di corpi che strisciano', units: ['c5-2'], nascosto: true },
 { id: 'acrit', title: 'ω critica della guida rotante', units: ['c5-5'], nascosto: true },
 { id: 'aeq', title: 'Equilibrio laterale sulla guida rotante', units: ['c5-5'], nascosto: true },
 { id: 'eupassi', title: 'Passi del metodo di Eulero', units: ['c5-6'], nascosto: true },
 { id: 'euerr', title: 'Errore del metodo di Eulero', units: ['c5-6'], nascosto: true }
];
var FN = { piano: toolPiano, curva: toolCurva, slitte: toolSlitte, anello: toolAnello, eulero: toolEulero };
g.AtlasFisB4 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = FN[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); });
 },
 _core: { piano: piano, genPiano: genPiano, curva: curva, genCurva: genCurva, slitte: slitte, genSlitte: genSlitte, anello: anello, genAnello: genAnello, esatta: esatta, eulero: eulero, errore: errore, genEulero: genEulero, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB4;
})(typeof window !== 'undefined' ? window : globalThis);
