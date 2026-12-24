/* Fisica · Blocco 4 · Calcoli e domande dei laboratori (figure e comandi stanno nei file lab_*.js, su core/lab.js): (1) piano inclinato con attrito statico e dinamico e una forza parallela al piano;
 * (2) curva sopraelevata con attrito: velocità minima e massima, attrito richiesto in funzione di v (anche l'imbuto della
 * scheda es. 16); (3) due corpi sovrapposti con attrito tra loro e forza su quello sopra o su quello sotto (scheda es. 3);
 * (4) perlina su una guida circolare che ruota attorno al diametro verticale (compito dell'11/06/2026): equilibri e stabilità;
 * (5) metodo di Eulero per la caduta con resistenza lineare o quadratica, confrontato con la soluzione esatta.
 * Calcoli in forma chiusa; i test (tests/atlante_fisica_b4_test.js) li ricontrollano con sistemi di equazioni, integrazione
 * numerica e simulazioni scritte a parte.
 * Domande "Prevedi": gen… dà testo, opzioni, parametri della figura e strumento (anche nascosto) a cui va l'esito 'atlas-b4-<tool>-<n>'. */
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
  e.sol = 'Vicino al fondo la forza tangente è −m θ(g − ω²R): richiama finché ω² < g/R. Quindi ω₀ = √(g/R) = ' + f3(w0) + ' rad/s; oltre compaiono i due equilibri laterali.';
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

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'piano', title: 'Piano inclinato con attrito', units: ['c5-1'], largo: true, desc: 'Gira il piano, tira o lancia il blocco: attrito statico e dinamico, forze, energia e tempi di salita e discesa.' },
 { id: 'curva', title: 'Curva sopraelevata con attrito', units: ['c5-4'], largo: true, desc: 'Alza la curva e cambia velocità: attrito che serve, velocità minima, ideale e massima, vista di lato e dall’alto.' },
 { id: 'slitte', title: 'Due corpi sovrapposti con attrito', units: ['c5-2'], largo: true, desc: 'Tira la scatola o il carrello: fino a quale forza vanno insieme e che cosa succede quando strisciano.' },
 { id: 'anello', title: 'Perlina sulla guida rotante', units: ['c5-5'], largo: true, desc: 'Fai girare l’anello e lascia la perlina dove vuoi: equilibri stabili e instabili al variare di ω.' },
 { id: 'eulero', title: 'Metodo di Eulero', units: ['c5-6', 'c5-3'], largo: true, desc: 'Costruisci la soluzione a passi, tangente dopo tangente, e guarda quanto sbaglia al variare di Δt.' },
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
g.AtlasFisB4 = {
 version: '2.0', tools: TOOLS,
 mount: function (el, opts) { g.FisLab.apri(el, opts, 4, TOOLS); },
 _core: { piano: piano, genPiano: genPiano, curva: curva, genCurva: genCurva, slitte: slitte, genSlitte: genSlitte, anello: anello, genAnello: genAnello, esatta: esatta, eulero: eulero, errore: errore, genEulero: genEulero, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB4;
})(typeof window !== 'undefined' ? window : globalThis);
