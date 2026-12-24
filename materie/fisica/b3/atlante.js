/* Fisica · Blocco 3 · Calcoli e domande dei laboratori (figure e comandi stanno nei file lab_*.js, su core/lab.js): (1) sistemi di funi e carrucole risolti come sistema lineare (equazioni di Newton per ogni
 * corpo + vincoli delle funi), con i corpi che si spostano nel tempo; (2) moto con forza motrice costante e forza frenante −rv o
 * −kv², con v(t), x(t) e velocità limite (scheda cap. 4, es. 4–8); (3) forze sui giunti di un treno con due locomotive
 * (scheda es. 3): la terza legge in un sistema di corpi.
 * Calcoli: sistemi risolti con eliminazione di Gauss; leggi orarie delle forze frenanti in forma chiusa. I test
 * (tests/atlante_fisica_b3_test.js) le ricontrollano con integrazione numerica e con le formule della scheda.
 * Domande "Prevedi": gen… dà testo, opzioni, parametri della figura e strumento (anche nascosto) a cui va l'esito 'atlas-b3-<tool>-<n>'. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../core/ui.js') : null);
var PI = Math.PI, GR = 9.81, RAD = PI / 180, f3 = function (x) { return N.fmt(x, 3); };

/* ================= sistemi di carrucole ================= */
function gauss(A, c) {
 var n = c.length, M = A.map(function (r, i) { return r.concat([c[i]]); });
 for (var k = 0; k < n; k++) {
  var p = k; for (var i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
  var tmp = M[k]; M[k] = M[p]; M[p] = tmp;
  for (var i2 = k + 1; i2 < n; i2++) { var f = M[i2][k] / M[k][k]; for (var j = k; j <= n; j++) M[i2][j] -= f * M[k][j]; }
 }
 var x = new Array(n); for (var r = n - 1; r >= 0; r--) { var s = M[r][n]; for (var j2 = r + 1; j2 < n; j2++) s -= M[r][j2] * x[j2]; x[r] = s / M[r][r]; }
 return x;
}
/* ogni sistema: risolvi(p) → { acc: {corpo: accelerazione con il suo verso}, ten: {fune: tensione}, eq: [testo delle equazioni] } */
var SISTEMI = {
 atwood: { nome: 'Macchina di Atwood', par: { m1: 3, m2: 1 }, cur: [['m1', 'm₁ (kg)'], ['m2', 'm₂ (kg)']],
  verso: { m1: 'giù', m2: 'su' },
  risolvi: function (p) { // incognite a (m₁ verso il basso), T
   var x = gauss([[p.m1, 1], [p.m2, -1]], [p.m1 * GR, -p.m2 * GR]);
   return { acc: { m1: x[0], m2: x[0] }, ten: { T: x[1] }, eq: ['m₁a = m₁g − T', 'm₂a = T − m₂g', 'fune: stessa a in modulo'] }; } },
 tavolo: { nome: 'Corpo sul tavolo liscio e corpo appeso', par: { m1: 2, m2: 1 }, cur: [['m1', 'm₁ sul tavolo (kg)'], ['m2', 'm₂ appesa (kg)']],
  verso: { m1: 'verso il bordo', m2: 'giù' },
  risolvi: function (p) { var x = gauss([[p.m1, -1], [p.m2, 1]], [0, p.m2 * GR]); return { acc: { m1: x[0], m2: x[0] }, ten: { T: x[1] }, eq: ['m₁a = T', 'm₂a = m₂g − T'] }; } },
 inclinato: { nome: 'Piano inclinato liscio e corpo appeso', par: { m1: 2, m2: 1.5, th: 30 }, cur: [['m1', 'm₁ sul piano (kg)'], ['m2', 'm₂ appesa (kg)'], ['th', 'θ (°)']],
  verso: { m1: 'su per il piano', m2: 'giù' },
  risolvi: function (p) { var s = Math.sin(p.th * RAD), x = gauss([[p.m1, -1], [p.m2, 1]], [-p.m1 * GR * s, p.m2 * GR]); return { acc: { m1: x[0], m2: x[0] }, ten: { T: x[1] }, eq: ['m₁a = T − m₁g sin θ', 'm₂a = m₂g − T', 'N = m₁g cos θ'] }; } },
 mobile: { nome: 'Tavolo e carrucola mobile (scheda es. 9)', par: { m1: 2, m2: 1, m3: 3 }, cur: [['m1', 'm₁ (kg)'], ['m2', 'm₂ (kg)'], ['m3', 'm₃ sul tavolo (kg)']],
  verso: { m1: 'giù', m2: 'giù', m3: 'verso il bordo' },
  risolvi: function (p) { // incognite a₁, a₂, a₃, T, T₃
   var x = gauss([[p.m1, 0, 0, 1, 0], [0, p.m2, 0, 1, 0], [0, 0, p.m3, 0, -1], [0, 0, 0, -2, 1], [1, 1, -2, 0, 0]], [p.m1 * GR, p.m2 * GR, 0, 0, 0]);
   return { acc: { m1: x[0], m2: x[1], m3: x[2] }, ten: { T: x[3], T3: x[4] }, eq: ['m₁a₁ = m₁g − T', 'm₂a₂ = m₂g − T', 'm₃a₃ = T₃', 'carrucola senza massa: T₃ = 2T', 'funi: a₁ + a₂ = 2a₃'] }; } }
};
var NOMI = { m1: 'm₁', m2: 'm₂', m3: 'm₃', T: 'T', T3: 'T₃' };
function genCarrucole(tipo) {
 var id = U.pick(Object.keys(SISTEMI)), S = SISTEMI[id], p = {};
 S.cur.forEach(function (c) { p[c[0]] = c[0] === 'th' ? U.rnd(2, 12) * 5 : U.rnd(1, 10) / 2; });
 var R = S.risolvi(p), e = { tipo: tipo, tool: tipo, sistema: id, par: p };
 var dati = S.nome + ': ' + S.cur.map(function (c) { return c[1].split(' ')[0] + ' = ' + f3(p[c[0]]) + (c[0] === 'th' ? '°' : ' kg'); }).join(', ');
 if (tipo === 'cacc') {
  var corpo = U.pick(Object.keys(R.acc)), a = R.acc[corpo], tot = Object.keys(p).filter(function (k) { return k !== 'th'; }).reduce(function (s, k) { return s + p[k]; }, 0);
  var o = U.opzioniNum(a, [GR, -a, a * 2, a / 2, GR * (p.m1 - p.m2) / (p.m1 + p.m2), GR * p.m2 / tot, GR - a], 'm/s²');
  e.opz = o.opz; e.ok = o.ok; e.atteso = a; e.corpo = corpo;
  e.testo = dati + '. Quanto vale l\'accelerazione di ' + NOMI[corpo] + ' (positiva ' + S.verso[corpo] + ')?';
  e.sol = 'Equazioni: ' + R.eq.join('; ') + '. Risolvendo: a(' + NOMI[corpo] + ') = ' + f3(a) + ' m/s²' + (a < 0 ? ' (negativa: va nel verso opposto)' : '') + '.';
 } else {
  var fune = U.pick(Object.keys(R.ten)), T = R.ten[fune];
  var o2 = U.opzioniNum(T, [p.m1 * GR, p.m2 * GR, (p.m1 + p.m2) * GR / 2, T * 2, T / 2, Math.abs(p.m1 - p.m2) * GR], 'N');
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = T; e.fune = fune;
  e.testo = dati + '. Quanto vale la tensione ' + NOMI[fune] + '?';
  e.sol = 'Equazioni: ' + R.eq.join('; ') + '. Risolvendo: ' + NOMI[fune] + ' = ' + f3(T) + ' N. Una fune che accelera un corpo appeso non vale il suo peso.';
 }
 return e;
}

/* ================= forze frenanti ================= */
/* m dv/dt = F − r v (lineare) oppure F − k v|v| (quadratica); v0 ≥ 0 */
function frenata(tipo, p) {
 var m = p.m, F = p.F, v0 = p.v0, L = { tipo: tipo, p: p };
 if (tipo === 'lineare') {
  var r = p.c, vl = F / r, tau = m / r;
  L.vlim = vl; L.v = function (t) { return vl + (v0 - vl) * Math.exp(-t / tau); }; L.x = function (t) { return vl * t + tau * (v0 - vl) * (1 - Math.exp(-t / tau)); };
  L.T = 5 * tau;
 } else {
  var k = p.c;
  if (F > 0) {
   var Uv = Math.sqrt(F / k), w = k * Uv / m;
   L.vlim = Uv;
   if (Math.abs(v0 - Uv) < 1e-12) { L.v = function () { return Uv; }; L.x = function (t) { return Uv * t; }; }
   else if (v0 < Uv) { var c = 0.5 * Math.log((1 + v0 / Uv) / (1 - v0 / Uv)); L.v = function (t) { return Uv * Math.tanh(w * t + c); }; L.x = function (t) { return m / k * (Math.log(Math.cosh(w * t + c)) - Math.log(Math.cosh(c))); }; }
   else { var c2 = 0.5 * Math.log((v0 / Uv + 1) / (v0 / Uv - 1)); L.v = function (t) { return Uv / Math.tanh(w * t + c2); }; L.x = function (t) { return m / k * (Math.log(Math.sinh(w * t + c2)) - Math.log(Math.sinh(c2))); }; }
   L.T = 3 / w;
  } else {
   L.vlim = 0; L.v = function (t) { return v0 / (1 + k * v0 * t / m); }; L.x = function (t) { return m / k * Math.log(1 + k * v0 * t / m); };
   L.T = 20 * m / (k * Math.max(v0, 1e-9));
  }
 }
 L.a = function (t) { var v = L.v(t); return (F - (tipo === 'lineare' ? p.c * v : p.c * v * Math.abs(v))) / m; };
 return L;
}
function genFrenata(tipo) {
 var e = { tipo: tipo, tool: tipo }, m = U.rnd(1, 20) * 50;
 if (tipo === 'flim') {
  var lin = U.rnd(0, 1) === 1, c = lin ? U.rnd(2, 40) * 5 : U.rnd(1, 20) / 10, F = U.rnd(2, 40) * 100;
  var vl = lin ? F / c : Math.sqrt(F / c);
  var o = U.opzioniNum(vl, [lin ? Math.sqrt(F / c) : F / c, F / m, lin ? F / (2 * c) : Math.sqrt(F / (2 * c)), lin ? m * GR / c : Math.sqrt(m * GR / c)], 'm/s');
  e.par = { m: m, c: c, F: F, v0: 0 }; e.legge = lin ? 'lineare' : 'quadratica';
  e.opz = o.opz; e.ok = o.ok; e.atteso = vl;
  e.testo = 'Un veicolo di ' + m + ' kg parte da fermo con una forza motrice costante F = ' + F + ' N; la resistenza vale ' + (lin ? f3(c) + '·v' : f3(c) + '·v²') + ' (N, con v in m/s). Quanto vale la velocità limite?';
  e.sol = 'A regime a = 0: F = ' + (lin ? 'rv ⇒ v = F/r' : 'kv² ⇒ v = √(F/k)') + ' = ' + f3(vl) + ' m/s. Non dipende dalla massa, che decide solo quanto in fretta ci si arriva.';
 } else if (tipo === 'fmeta') {
  var lin2 = U.rnd(0, 1) === 1, c2 = lin2 ? U.rnd(2, 40) * 5 : U.rnd(1, 20) / 10, v0 = U.rnd(2, 30);
  var th = lin2 ? m / c2 * Math.LN2 : m / (c2 * v0);
  var o2 = U.opzioniNum(th, [lin2 ? m / c2 : m * Math.LN2 / (c2 * v0), lin2 ? m / (2 * c2) : m / (2 * c2 * v0), lin2 ? m * v0 / (2 * c2) : m / c2 * Math.LN2, th * 2], 's');
  e.par = { m: m, c: c2, F: 0, v0: v0 }; e.legge = lin2 ? 'lineare' : 'quadratica';
  e.opz = o2.opz; e.ok = o2.ok; e.atteso = th;
  e.testo = 'Un corpo di ' + m + ' kg con velocità iniziale ' + v0 + ' m/s è frenato solo da una forza ' + (lin2 ? f3(c2) + '·v' : f3(c2) + '·v²') + ' (N). In quanto tempo la velocità si dimezza?';
  e.sol = lin2 ? 'm dv/dt = −rv ⇒ v = v₀e^(−rt/m): metà per t = (m/r)ln 2 = ' + f3(th) + ' s, qualunque sia v₀.' : 'm dv/dt = −kv² ⇒ 1/v − 1/v₀ = kt/m: metà per t = m/(kv₀) = ' + f3(th) + ' s (scheda es. 6).';
 } else if (tipo === 'fspazio') {
  var lin3 = U.rnd(0, 1) === 1, c3 = lin3 ? U.rnd(2, 40) * 5 : U.rnd(1, 20) / 10, w0 = U.rnd(2, 30);
  var s = lin3 ? m * w0 / c3 : m / c3 * Math.LN2;
  var o3 = U.opzioniNum(s, [lin3 ? m * w0 / (2 * c3) : m * w0 / c3, lin3 ? m * w0 * w0 / c3 : m / (2 * c3), lin3 ? m / c3 * Math.LN2 : m * Math.LN2 / (c3 * w0), s * 2], 'm');
  e.par = { m: m, c: c3, F: 0, v0: w0 }; e.legge = lin3 ? 'lineare' : 'quadratica';
  e.opz = o3.opz; e.ok = o3.ok; e.atteso = s;
  e.testo = 'Un corpo di ' + m + ' kg con velocità iniziale ' + w0 + ' m/s è frenato solo da una forza ' + (lin3 ? f3(c3) + '·v' : f3(c3) + '·v²') + ' (N). ' + (lin3 ? 'Che distanza percorre in tutto?' : 'Che distanza percorre mentre la velocità si dimezza?');
  e.sol = lin3 ? 'Con a = v dv/ds: m dv/ds = −r ⇒ v = v₀ − rs/m; v = 0 per s = mv₀/r = ' + f3(s) + ' m (scheda es. 4).' : 'Con a = v dv/ds: m dv/ds = −kv ⇒ v = v₀e^(−ks/m); metà per s = (m/k)ln 2 = ' + f3(s) + ' m, qualunque sia v₀.';
 }
 return e;
}

/* ================= treno: forze sui giunti ================= */
/* corpi: locomotiva, n vagoni, locomotiva; la testa dà la frazione q della forza totale; giunto k tra il corpo k e il k+1 (k = 1 … n+1) */
function giunti(p) {
 var masse = [p.ML].concat(Array(p.n).fill(p.mv)).concat([p.ML]), M = masse.reduce(function (s, x) { return s + x; }, 0), Ftot = M * p.a, Fc = (1 - p.q) * Ftot, T = [];
 for (var k = 1; k < masse.length; k++) { var dietro = masse.slice(k).reduce(function (s, x) { return s + x; }, 0); T.push(dietro * p.a - Fc); } // > 0 trazione
 return { T: T, Ftot: Ftot, Ft: p.q * Ftot, Fc: Fc, M: M };
}
function genTreno(tipo) {
 var p = { n: U.rnd(3, 12), mv: U.rnd(20, 60), ML: U.rnd(60, 120), a: U.rnd(1, 8) / 10, q: U.pick([1, 0.5, 0.5, 0.6, 0.75, 0.25, 0]) };
 var R = giunti({ n: p.n, mv: p.mv * 1000, ML: p.ML * 1000, a: p.a, q: p.q }), k = U.rnd(1, p.n + 1), T = R.T[k - 1] / 1000;
 var e = { tipo: tipo, tool: tipo, par: p, k: k };
 var o = U.opzioniNum(T, [-T, (p.n + 1 - k) * p.mv * p.a + p.ML * p.a, R.T[0] / 1000, k * p.mv * p.a, T + p.ML * p.a, (p.n - k + 1) * p.mv * p.a], 'kN');
 e.opz = o.opz; e.ok = o.ok; e.atteso = T;
 e.testo = 'Treno: locomotiva, ' + p.n + ' vagoni da ' + p.mv + ' t, locomotiva; le locomotive pesano ' + p.ML + ' t; parte con a = ' + f3(p.a) + ' m/s². La locomotiva di testa dà il ' + Math.round(p.q * 100) + ' % della forza totale, quella di coda il resto. Quanto vale la forza sul giunto ' + k + ' (contando dalla testa; positiva = trazione, negativa = compressione)?';
 e.sol = 'Forza totale (M a) = ' + f3(R.Ftot / 1000) + ' kN, coda ' + f3(R.Fc / 1000) + ' kN. Il giunto ' + k + ' accelera tutto ciò che sta dietro, aiutato dalla spinta della coda: T = (massa dietro)·a − F_coda = ' + f3(T) + ' kN' + (T < -1e-9 ? ' (compressione).' : T > 1e-9 ? ' (trazione).' : '.');
 return e;
}

/* rigenera finché la domanda ha 4 opzioni distinte */
function quattro(fn) { return function (tipo) { var e; for (var i = 0; i < 30; i++) { e = fn(tipo); if (e.opz && e.opz.length >= 4) return e; } return e; }; }
genCarrucole = quattro(genCarrucole); genFrenata = quattro(genFrenata); genTreno = quattro(genTreno);

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'carrucole', title: 'Funi e carrucole: equazioni + vincoli', units: ['c4-5', 'c4-3'], largo: true, desc: 'Due o tre corpi legati da funi senza massa: tira i blocchi per cambiare le masse e guarda l’equazione di ognuno.' },
 { id: 'frenata', title: 'Forza frenante −rv o −kv²', units: ['c4-6', 'c4-2'], largo: true, desc: 'Motore contro aria o acqua: la resistenza cresce con la velocità finché pareggia la spinta.' },
 { id: 'treno', title: 'Treno: forze sui giunti', units: ['c4-4', 'c4-5'], largo: true, desc: 'Ogni giunto tira o spinge le carrozze che restano: scegli il giunto e guarda che cosa c’è dietro.' },
 { id: 'cacc', title: 'Accelerazione in un sistema di carrucole', units: ['c4-5'], nascosto: true },
 { id: 'cten', title: 'Tensione di una fune', units: ['c4-3'], nascosto: true },
 { id: 'flim', title: 'Velocità limite', units: ['c4-6'], nascosto: true },
 { id: 'fmeta', title: 'Tempo per dimezzare la velocità', units: ['c4-6'], nascosto: true },
 { id: 'fspazio', title: 'Spazio di frenata', units: ['c4-6'], nascosto: true },
 { id: 'tgiunto', title: 'Forza su un giunto', units: ['c4-4'], nascosto: true }
];
g.AtlasFisB3 = {
 version: '2.0', tools: TOOLS,
 mount: function (el, opts) { g.FisLab.apri(el, opts, 3, TOOLS); },
 _core: { gauss: gauss, SISTEMI: SISTEMI, genCarrucole: genCarrucole, frenata: frenata, genFrenata: genFrenata, giunti: giunti, genTreno: genTreno, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB3;
})(typeof window !== 'undefined' ? window : globalThis);
