/* Fisica · Blocco 3 · Laboratori: (1) sistemi di funi e carrucole risolti come sistema lineare (equazioni di Newton per ogni
 * corpo + vincoli delle funi), con i corpi che si spostano nel tempo; (2) moto con forza motrice costante e forza frenante −rv o
 * −kv², con v(t), x(t) e velocità limite (scheda cap. 4, es. 4–8); (3) forze sui giunti di un treno con due locomotive
 * (scheda es. 3): la terza legge in un sistema di corpi.
 * Calcoli: sistemi risolti con eliminazione di Gauss; leggi orarie delle forze frenanti in forma chiusa. I test
 * (tests/atlante_fisica_b3_test.js) le ricontrollano con integrazione numerica e con le formule della scheda.
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b3-<tool>-<n>', ok). */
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

/* ================= interfaccia ================= */
var h = U.h, COL = U.COL;
function nuovaDomanda(st, e, upd) { st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
function blocco(c, x, y, w, hh, col, testo) { c.fillStyle = col; c.fillRect(x - w / 2, y - hh / 2, w, hh); c.fillStyle = '#06101f'; c.font = 'bold 12px system-ui,sans-serif'; c.fillText(testo, x - c.measureText(testo).width / 2, y + 4); }
function linea(c, x0, y0, x1, y1, col, lw) { c.strokeStyle = col || 'rgba(255,255,255,0.75)'; c.lineWidth = lw || 1.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
function ruota(c, x, y, r) { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 2.5, 0, 2 * PI); c.fill(); }

function toolCarrucole(el, opts) {
 var st = U.nuovoStato(); st.id = 'atwood'; st.par = JSON.parse(JSON.stringify(SISTEMI.atwood.par)); st.t = 0;
 var cv = h('canvas', { class: 'medio' }), boxC = h('div', {});
 var sel = U.selettore(Object.keys(SISTEMI).map(function (k) { return [k, SISTEMI[k].nome]; }), st.id, function (v) { st.id = v; st.par = JSON.parse(JSON.stringify(SISTEMI[v].par)); st.ex = null; cursori(); upd(); });
 var cT = U.cursore('tempo trascorso', 0, 1.2, 0.01, 0, 's', function (v) { st.t = v; upd(); });
 function cursori() { boxC.innerHTML = ''; SISTEMI[st.id].cur.forEach(function (q) { boxC.appendChild(q[0] === 'th' ? U.cursore(q[1], 5, 80, 1, st.par.th, '°', function (v) { st.par.th = v; st.ex = null; upd(); }) : U.cursore(q[1], 0.1, 10, 0.1, st.par[q[0]], 'kg', function (v) { st.par[q[0]] = v; st.ex = null; upd(); })); }); }
 /* i corpi si disegnano fino a 2,5 m: l'animazione finisce lì, al massimo dopo 1,2 s */
 var an = U.animazione(st, function () { var R = SISTEMI[st.id].risolvi(st.par), a = Math.max.apply(null, Object.keys(R.acc).map(function (k) { return Math.abs(R.acc[k]); })); return a > 1e-9 ? Math.min(1.2, Math.sqrt(5 / a)) : 0; }, function () { upd(); }, { senzaCursore: true, da: function () { return st.t; } });
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'sistema' }), sel]), boxC, cT, an, cv,
  h('div', { class: 'nt', html: 'Funi e carrucole ideali, nessun attrito. <span class="leg" style="background:' + COL.a + '"></span>accelerazione di ogni corpo (verso reale). Con il cursore del tempo i corpi si spostano di ½at² partendo da fermi.' })];
 var UI = U.struttura(el, 'Funi e carrucole: equazioni di Newton + vincoli', sx, [['cacc', 'Accelerazione di un corpo'], ['cten', 'Tensione di una fune']], nuova);
 var esito = U.esitoFn('b3', st, opts);
 function disegna(S, R, cop) {
  var dpr = g.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 400; cv.width = W * dpr; cv.height = H * dpr;
  var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  var sc = Math.min(W, H) * 0.06, sp = function (a) { return cop ? 0 : Math.max(-2.5, Math.min(2.5, a * st.t * st.t / 2)) * sc; }; // spostamento disegnato (m → px), limitato
  var fr = function (x, y, dy, col, txt) { if (Math.abs(dy) > 1) U.freccia(c, x, y, x, y + dy, col, 2.2, txt); };
  var fa = function (a) { return Math.max(-70, Math.min(70, a * 9)); }; // lunghezza delle frecce di accelerazione
  var p = st.par, id = st.id;
  if (id === 'atwood') {
   var px = W / 2, py = H * 0.15, r = 26; ruota(c, px, py, r); linea(c, px, 0, px, py);
   var y1 = H * 0.55 + sp(R.acc.m1), y2 = H * 0.55 - sp(R.acc.m1);
   linea(c, px - r, py, px - r, y1 - 18); linea(c, px + r, py, px + r, y2 - 18);
   blocco(c, px - r, y1, 44, 36, COL.x, 'm₁'); blocco(c, px + r, y2, 44, 36, COL.ok, 'm₂');
   if (!cop) { fr(px - r - 40, y1, fa(R.acc.m1), COL.a, 'a'); fr(px + r + 40, y2, -fa(R.acc.m1), COL.a, 'a'); }
  } else if (id === 'tavolo' || id === 'mobile') {
   var ty = H * 0.38, bx = W * 0.62, rr = 18;
   c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(W * 0.08, ty, bx - W * 0.08, 8); ruota(c, bx + rr, ty, rr);
   var x3 = W * 0.33 + sp(id === 'tavolo' ? R.acc.m1 : R.acc.m3);
   blocco(c, x3, ty - 18, 54, 36, id === 'tavolo' ? COL.x : COL.ex, id === 'tavolo' ? 'm₁' : 'm₃'); linea(c, x3 + 27, ty - 18, bx + rr, ty - 18 + 0);
   linea(c, bx + rr, ty - rr, bx + rr, ty - 18);
   if (id === 'tavolo') {
    var yb = ty + 100 + sp(R.acc.m2); linea(c, bx + 2 * rr, ty, bx + 2 * rr, yb - 18); blocco(c, bx + 2 * rr, yb, 44, 36, COL.ok, 'm₂');
    if (!cop) { U.freccia(c, x3, ty - 50, x3 + fa(R.acc.m1), ty - 50, COL.a, 2.2, 'a'); fr(bx + 2 * rr + 40, yb, fa(R.acc.m2), COL.a, 'a'); }
   } else {
    var yp = ty + 80 + sp(R.acc.m3), pr = 16, pxm = bx + 2 * rr; linea(c, pxm, ty, pxm, yp); ruota(c, pxm, yp, pr);
    var ya = yp + 70 + sp(R.acc.m1) - sp(R.acc.m3), yc = yp + 70 + sp(R.acc.m2) - sp(R.acc.m3);
    linea(c, pxm - pr, yp, pxm - pr, ya - 16); linea(c, pxm + pr, yp, pxm + pr, yc - 16);
    blocco(c, pxm - pr - 6, ya, 36, 32, COL.x, 'm₁'); blocco(c, pxm + pr + 6, yc, 36, 32, COL.ok, 'm₂');
    if (!cop) { U.freccia(c, x3, ty - 50, x3 + fa(R.acc.m3), ty - 50, COL.a, 2.2, 'a₃'); fr(pxm - pr - 40, ya, fa(R.acc.m1), COL.a, 'a₁'); fr(pxm + pr + 42, yc, fa(R.acc.m2), COL.a, 'a₂'); }
   }
  } else if (id === 'inclinato') {
   var th = p.th * RAD, x0 = W * 0.12, y0 = H * 0.85, Lp = Math.min(W * 0.55, (H * 0.7) / Math.max(Math.sin(th), 0.2)), xt = x0 + Lp * Math.cos(th), yt = y0 - Lp * Math.sin(th);
   c.fillStyle = 'rgba(255,255,255,0.1)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(xt, yt); c.lineTo(xt, y0); c.closePath(); c.fill();
   ruota(c, xt + 12, yt - 12, 14);
   var d = Lp * 0.5 + sp(R.acc.m1), bxp = x0 + d * Math.cos(th), byp = y0 - d * Math.sin(th);
   c.save(); c.translate(bxp, byp); c.rotate(-th); blocco(c, 0, -16, 46, 32, COL.x, 'm₁'); c.restore();
   var nx = -Math.sin(th), ny = -Math.cos(th); linea(c, bxp + 16 * nx + 23 * Math.cos(th), byp + 16 * ny - 23 * Math.sin(th), xt + 12 + 14 * nx, yt - 12 + 14 * ny);
   var yh = yt + 90 + sp(R.acc.m2); linea(c, xt + 26, yt - 12, xt + 26, yh - 16); blocco(c, xt + 26, yh, 40, 32, COL.ok, 'm₂');
   if (!cop) { var la = fa(R.acc.m1); U.freccia(c, bxp - 30 * Math.sin(th), byp - 30 * Math.cos(th) - 20, bxp - 30 * Math.sin(th) + la * Math.cos(th), byp - 30 * Math.cos(th) - 20 - la * Math.sin(th), COL.a, 2.2, 'a'); fr(xt + 70, yh, fa(R.acc.m2), COL.a, 'a'); }
  }
 }
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { if (st.id !== st.ex.sistema) { st.id = st.ex.sistema; sel.value = st.id; } st.par = JSON.parse(JSON.stringify(st.ex.par)); cursori(); }
  var ta = an.tempo(cop); if (ta !== null) { st.t = ta; cT.set(ta); }
  var S = SISTEMI[st.id], R = S.risolvi(st.par);
  disegna(S, R, cop);
  UI.kv.innerHTML = U.kvHtml([['sistema', S.nome], ['equazioni', R.eq.join(' · ')]].concat(Object.keys(R.acc).map(function (k) { return ['a(' + NOMI[k] + ')', f3(R.acc[k]) + ' m/s² (positiva ' + S.verso[k] + ')']; }))
   .concat(Object.keys(R.ten).map(function (k) { return ['tensione ' + NOMI[k], f3(R.ten[k]) + ' N']; })));
  if (st.anim) return;
  UI.dati.classList.toggle('veil', cop);
  U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { nuovaDomanda(st, genCarrucole(tp), upd); }
 cursori(); upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

function toolFrenata(el, opts) {
 var st = U.nuovoStato(); st.legge = 'quadratica'; st.par = { m: 1000, c: 0.8, F: 3000, v0: 0 };
 var cvv = h('canvas', { class: 'basso' }), cvx = h('canvas', { class: 'basso' });
 var sel = U.selettore([['lineare', 'resistenza −r·v'], ['quadratica', 'resistenza −k·v²']], st.legge, function (v) { st.legge = v; st.par.c = v === 'lineare' ? 100 : 0.8; st.ex = null; cursori(); upd(); });
 var boxC = h('div', {});
 function cursori() {
  boxC.innerHTML = ''; var lin = st.legge === 'lineare';
  [['m', 'massa m', 50, 2000, 50, 'kg'], ['c', lin ? 'r' : 'k', lin ? 5 : 0.05, lin ? 400 : 5, lin ? 5 : 0.05, lin ? 'kg/s' : 'kg/m'], ['F', 'forza motrice F', 0, 8000, 100, 'N'], ['v0', 'velocità iniziale', 0, 80, 1, 'm/s']]
   .forEach(function (q) { boxC.appendChild(U.cursore(q[1], q[2], q[3], q[4], st.par[q[0]], q[5], function (v) { st.par[q[0]] = v; st.ex = null; upd(); })); });
 }
 var sx = [h('div', { class: 'riga' }, [h('label', { text: 'legge' }), sel]), boxC, h('div', { class: 'nt', text: 'v(t)' }), cvv, h('div', { class: 'nt', text: 'x(t)' }), cvx,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.v + '"></span>v(t) · <span class="leg" style="background:' + COL.ex + '"></span>velocità limite · <span class="leg" style="background:' + COL.x + '"></span>x(t). m dv/dt = F − r v oppure F − k v².' })];
 var UI = U.struttura(el, 'Forza motrice e forza frenante: v(t), x(t), velocità limite', sx, [['flim', 'Velocità limite'], ['fmeta', 'Tempo per dimezzare v'], ['fspazio', 'Spazio di frenata']], nuova);
 var esito = U.esitoFn('b3', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.legge = st.ex.legge; sel.value = st.legge; st.par = JSON.parse(JSON.stringify(st.ex.par)); cursori(); }
  var p = st.par;
  if (p.F === 0 && p.v0 === 0) p.v0 = 10;
  var L = frenata(st.legge, p), V = U.campiona(L.v, 0, L.T, 300), X = U.campiona(L.x, 0, L.T, 300);
  U.grafico(cvv, cop ? [] : [{ x: V.x, y: V.y, col: COL.v }], { xlab: 't (s)', ylab: 'v (m/s)', xmin: 0, xmax: L.T, ymin: 0, ymax: Math.max(p.v0, L.vlim) * 1.1 || 1, oriz: cop || !L.vlim ? [] : [{ y: L.vlim, col: COL.ex, et: 'v limite' }] });
  U.grafico(cvx, cop ? [] : [{ x: X.x, y: X.y, col: COL.x }], { xlab: 't (s)', ylab: 'x (m)', xmin: 0, xmax: L.T });
  var lin = st.legge === 'lineare', riga = [['equazione', 'm dv/dt = ' + (p.F ? f3(p.F) + ' − ' : '−') + f3(p.c) + (lin ? '·v' : '·v²')], ['velocità limite', L.vlim ? f3(L.vlim) + ' m/s (' + (lin ? 'F/r' : '√(F/k)') + ')' : '0: senza motore il corpo si ferma (asintoticamente)']];
  if (!p.F) riga.push(lin ? ['spazio totale', f3(p.m * p.v0 / p.c) + ' m = mv₀/r'] : ['spazio totale', 'infinito (cresce come ln t)'], ['v dimezzata dopo', lin ? f3(p.m / p.c * Math.LN2) + ' s = (m/r) ln 2' : f3(p.m / (p.c * p.v0)) + ' s = m/(kv₀)']);
  else riga.push(['tempo caratteristico', lin ? f3(p.m / p.c) + ' s = m/r' : f3(p.m / (p.c * L.vlim)) + ' s = m/(kU)']);
  riga.push(['in t = ' + f3(L.T / 2) + ' s', 'v = ' + f3(L.v(L.T / 2)) + ' m/s, x = ' + f3(L.x(L.T / 2)) + ' m']);
  UI.kv.innerHTML = U.kvHtml(riga);
  if (st.anim) return;
  UI.dati.classList.toggle('veil', cop);
  U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { nuovaDomanda(st, genFrenata(tp), upd); }
 cursori(); upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

function toolTreno(el, opts) {
 var st = U.nuovoStato(); st.par = { n: 10, mv: 46, ML: 70, a: 0.5, q: 0.5 };
 var cv = h('canvas', { class: 'basso' });
 var c = {
  n: U.cursore('vagoni', 1, 12, 1, st.par.n, '', function (v) { st.par.n = v; st.ex = null; upd(); }), mv: U.cursore('massa vagone', 10, 80, 1, st.par.mv, 't', function (v) { st.par.mv = v; st.ex = null; upd(); }),
  ML: U.cursore('massa locomotiva', 20, 150, 1, st.par.ML, 't', function (v) { st.par.ML = v; st.ex = null; upd(); }), a: U.cursore('accelerazione', 0.1, 1.5, 0.05, st.par.a, 'm/s²', function (v) { st.par.a = v; st.ex = null; upd(); }),
  q: U.cursore('quota della testa', 0, 1, 0.05, st.par.q, '', function (v) { st.par.q = v; st.ex = null; upd(); })
 };
 var sx = [cv, c.n, c.mv, c.ML, c.a, c.q, h('div', { class: 'nt', html: 'Barre: forza su ogni giunto, dalla testa (sinistra) alla coda. <span class="leg" style="background:' + COL.ok + '"></span>trazione · <span class="leg" style="background:' + COL.no + '"></span>compressione. Con quota 0,5 è il Frecciarossa della scheda (es. 3).' })];
 var UI = U.struttura(el, 'Treno con due locomotive: forze sui giunti', sx, [['tgiunto', 'Forza su un giunto']], nuova);
 var esito = U.esitoFn('b3', st, opts);
 function upd() {
  var cop = !!(st.ex && !st.esito);
  if (st.ex) { st.par = JSON.parse(JSON.stringify(st.ex.par)); }
  ['n', 'mv', 'ML', 'a', 'q'].forEach(function (k) { c[k].set(st.par[k]); });
  var p = st.par, R = giunti({ n: p.n, mv: p.mv * 1000, ML: p.ML * 1000, a: p.a, q: p.q }), T = R.T.map(function (x) { return x / 1000; });
  var dpr = g.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 300; cv.width = W * dpr; cv.height = H * dpr;
  var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  var nb = p.n + 2, wb = (W - 40) / nb, yT = H * 0.18;
  for (var i = 0; i < nb; i++) { var loco = i === 0 || i === nb - 1; ctx.fillStyle = loco ? 'rgba(255,107,154,0.8)' : 'rgba(77,212,255,0.6)'; ctx.fillRect(20 + i * wb + 3, yT - 14, wb - 6, 28); }
  var mx = Math.max.apply(null, T.map(Math.abs).concat([1])), y0 = H * 0.62, hs = H * 0.3 / mx;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(20, y0); ctx.lineTo(W - 20, y0); ctx.stroke();
  T.forEach(function (x, k) {
   var xc = 20 + (k + 1) * wb; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(xc, yT, 3, 0, 2 * PI); ctx.fill();
   if (cop && st.ex && k + 1 === st.ex.k) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillText('?', xc - 3, y0 - 6); return; }
   if (cop) return;
   ctx.fillStyle = x >= 0 ? COL.ok : COL.no; ctx.fillRect(xc - wb * 0.3, x >= 0 ? y0 - x * hs : y0, wb * 0.6, Math.abs(x) * hs);
   ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '11px system-ui,sans-serif'; var tx = N.fmt(x, 3); ctx.fillText(tx, xc - ctx.measureText(tx).width / 2, x >= 0 ? y0 - x * hs - 4 : y0 + Math.abs(x) * hs + 12);
  });
  UI.kv.innerHTML = U.kvHtml([['massa totale', f3(R.M / 1000) + ' t'], ['forza totale', f3(R.Ftot / 1000) + ' kN = M a'], ['testa / coda', f3(R.Ft / 1000) + ' kN / ' + f3(R.Fc / 1000) + ' kN'],
   ['giunti (kN, + trazione)', T.map(function (x, k) { return (k + 1) + ': ' + f3(x); }).join(' · ')], ['regola', 'giunto k: (massa dietro)·a − F_coda. Con forze uguali le masse delle locomotive si semplificano']]);
  if (st.anim) return;
  UI.dati.classList.toggle('veil', cop);
  U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { nuovaDomanda(st, genTreno(tp), upd); }
 upd();
 g.addEventListener && g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'carrucole', title: 'Funi e carrucole: equazioni + vincoli', units: ['c4-5', 'c4-3'] },
 { id: 'frenata', title: 'Forza frenante −rv o −kv²', units: ['c4-6', 'c4-2'] },
 { id: 'treno', title: 'Treno: forze sui giunti', units: ['c4-4', 'c4-5'] },
 { id: 'cacc', title: 'Accelerazione in un sistema di carrucole', units: ['c4-5'], nascosto: true },
 { id: 'cten', title: 'Tensione di una fune', units: ['c4-3'], nascosto: true },
 { id: 'flim', title: 'Velocità limite', units: ['c4-6'], nascosto: true },
 { id: 'fmeta', title: 'Tempo per dimezzare la velocità', units: ['c4-6'], nascosto: true },
 { id: 'fspazio', title: 'Spazio di frenata', units: ['c4-6'], nascosto: true },
 { id: 'tgiunto', title: 'Forza su un giunto', units: ['c4-4'], nascosto: true }
];
var FN = { carrucole: toolCarrucole, frenata: toolFrenata, treno: toolTreno };
g.AtlasFisB3 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = FN[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  ['carrucole', 'frenata', 'treno'].forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); });
 },
 _core: { gauss: gauss, SISTEMI: SISTEMI, genCarrucole: genCarrucole, frenata: frenata, genFrenata: genFrenata, giunti: giunti, genTreno: genTreno, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasFisB3;
})(typeof window !== 'undefined' ? window : globalThis);
