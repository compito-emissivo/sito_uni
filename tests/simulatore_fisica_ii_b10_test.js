/* Simulatore dello scritto di Fisica II (materie/fisica_ii/b10): ogni testo si rilegge e le risposte si ricalcolano per via numerica
 * (somme di gusci, anelli e strisce, derivate del flusso, circuiti e moti integrati passo passo), senza usare i conti del generatore. Una famiglia senza controllo fa fallire il test. */
'use strict';
var K = require('./conti_fisica_ii.js'), P = require('../materie/fisica_ii/b10/prove.js'), S = require('../materie/fisica_ii/b10/simulatore.js'), M = Math, PI = M.PI, t = K.t, m = K.m, Q = K.quad;
var E0 = 8.854e-12, U = 4e-7 * PI, qp = 1.602e-19, mp = 1.673e-27;
function n(s) { return parseFloat(s.replace('−', '-').replace(',', '.')); }
function leg(s, re) { return m(s, re).slice(1).map(n); }
function der(f, x, h) { return (f(x + h) - f(x - h)) / 2 / h; }
/* sistema y' = f(y) da 0 a T */
function rk(f, y, T, N) { var h = T / N, i; function s(a, b, k) { return a.map(function (z, j) { return z + k * b[j]; }); } for (i = 0; i < N; i++) { var a = f(y), b = f(s(y, a, h / 2)), c = f(s(y, b, h / 2)), d = f(s(y, c, h)); y = y.map(function (z, j) { return z + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j]); }); } return y; }
/* integrale a pezzi, perché il campo salta alle superfici */
function pezzi(f, L) { var s = 0; for (var i = 1; i < L.length; i++) s += Q(f, L[i - 1], L[i], 300); return s; }
function filo(I, r) { return Q(function (x) { return 1e-7 * I * M.cos(x) / r; }, -PI / 2, PI / 2, 200); }
/* autoflusso e corrente: numero di spire al metro per B sull'asse come somma di spire */
function sol(nn, I) { return Q(function (a) { return U * nn * I / 2 * M.cos(a); }, -PI / 2, PI / 2, 200); }

var A = {
 'elettro/guscio': function (s, d) {
  var z = leg(s, /raggio a = (\d+) cm ha una carica Q = (\d+) nC.*interno b = (\d+) cm ed esterno c = (\d+) cm/), a = z[0] / 100, q = z[1] * 1e-9, b = z[2] / 100, c = z[3] / 100, x = leg(d[0], /r = (\S+) cm/)[0] / 100;
  function den(r) { return q / Q(function (u) { return 4 * PI * u * u; }, 0, a, 100); } function E(r) { return Q(function (u) { return den(u) * 4 * PI * u * u; }, 0, M.min(r, a), 60) / E0 / (4 * PI * r * r); }
  function V(da) { return Q(function (w) { return E(1 / w) / w / w; }, 1e-9, 1 / c, 300) + (da < c ? (da < a ? Q(function (r) { return r ? E(r) : 0; }, 1e-7, a, 200) : 0) + Q(E, a, b, 300) : 0); }
  return [E(x) / 1000, -E0 * E(b) * 1e9, V(c), V(0), 'diventa zero'];
 },
 'elettro/cilindro': function (s) {
  var z = leg(s, /a = (\d+) mm e b = (\d+) mm.*ε_r = (\S+) riempie.*R = (\d+) mm.*V = (\d+) V/), a = z[0] / 1e3, b = z[1] / 1e3, e = z[2], R = z[3] / 1e3, V = z[4], u = 0, w = 0;
  function er(r) { return r < R ? e : 1; } function E(r) { return 1 / (2 * PI * E0 * er(r) * r); } var v1 = Q(E, a, R - 1e-12, 400) + Q(E, R + 1e-12, b, 400), l = V / v1;
  u = pezzi(function (r) { return E0 * (r <= R ? e : 1) * M.pow(l / (2 * PI * E0 * (r <= R ? e : 1) * r), 2) / 2 * 2 * PI * r; }, [a, R]) + Q(function (r) { return E0 * M.pow(l / (2 * PI * E0 * r), 2) / 2 * 2 * PI * r; }, R, b, 400);
  /* σ_P dal salto di E: ε₀(E fuori − E dentro) = carica totale di superficie, qui solo legata */
  w = E0 * l * (E(R + 1e-12) - E(R - 1e-12)); return [l * 1e9, l * E(a) / 1000, w * 1e9, u * 1e6, 'La componente radiale di D'];
 },
 'elettro/lastra': function (s) {
  var z = leg(s, /A = (\d+) cm² distanti d = (\d+) mm.*V₀ = (\d+) V.*s = (\d+) mm e con ε_r = (\d+)/), S1 = z[0] * 1e-4, d = z[1] / 1e3, V = z[2], w = z[3] / 1e3, e = z[4], sg = E0 * V / d, q = sg * S1;
  function E(x) { return x < w ? sg / E0 / e : sg / E0; } var V1 = Q(E, 0, w - 1e-15, 50) + Q(E, w, d, 50), en = function (D, k) { return D * D / 2 / E0 / k; };
  return [q * 1e9, q / V1 * 1e12, V1, S1 * (en(sg, e) * w + en(sg, 1) * (d - w) - en(sg, 1) * d) * 1e6, 'attirata dentro'];
 },
 'elettro/lineare': function (s, d) {
  var z = leg(s, /R = (\d+) cm ha densità.*ρ₀ = (\d+) μC/), R = z[0] / 100, p = z[1] * 1e-6, y = leg(d[2], /a (\d+) cm/)[0] / 100, qi = function (r) { return Q(function (u) { return p * u / R * 4 * PI * u * u; }, 0, M.min(r, R), 60); }, E = function (r) { return qi(r) / E0 / (4 * PI * r * r); };
  var V = Q(E, 1e-9, R, 400) + Q(function (w) { return E(1 / w) / w / w; }, 1e-9, 1 / R, 200);
  /* velocità finale: moto integrato fino al bordo, poi energia fuori */
  var o = [0.0001 * R, 0], v0 = M.sqrt(2 * qp * V / mp), T = 0, h = R / v0 / 800; while (o[0] < R && T++ < 60000) o = rk(function (g) { return [g[1], qp * (g[0] < R ? p * g[0] * g[0] / 4 / E0 / R : E(g[0])) / mp]; }, o, h, 1);
  var vf = M.sqrt(o[1] * o[1] + 2 * qp / mp * qi(R) / (4 * PI * E0 * o[0]));
  return [qi(R) * 1e9, E(R / 2) / 1000, E(y) / 1000, V, T < 60000 ? { v: vf / 1000, e: 3e-3 } : v0 / 1000, ];
 },
 'correnti/coassiale': function (s, d) {
  var z = leg(s, /a = (\d+) mm, percorso da una corrente I = (\d+) A.*b = (\d+) mm e c = (\d+) mm/), a = z[0] / 1e3, I = z[1], b = z[2] / 1e3, c = z[3] / 1e3;
  function anello(j, r0, r1) { return Q(function (u) { return j * 2 * PI * u; }, r0, r1, 100); }
  function B(r) { var i = anello(I / PI / a / a, 0, M.min(r, a)) - (r > b ? anello(I / anello(1, b, c), b, M.min(r, c)) : 0); return U * i / (2 * PI * r); }
  return [B(a / 2) * 1e3, B(leg(d[1], /a (\S+) mm/)[0] / 1e3) * 1e3, B(leg(d[2], /a (\S+) mm/)[0] / 1e3) * 1e3, Q(function (r) { return B(r) * B(r) / 2 / U * 2 * PI * r; }, a, b, 400) * 1e6, M.abs(B(2 * c)) < 1e-9 * B(a) ? 'è zero' : ''];
 },
 'correnti/resistivo': function (s) {
  var z = leg(s, /a = (\d+) cm e b = (\d+) cm e lunghi L = (\d+) cm.*R = (\d+) cm la resistività è ρ₁ = (\d+) .*ρ₂ = (\d+) .*V = (\d+) V/), a = z[0] / 100, b = z[1] / 100, L = z[2] / 100, R = z[3] / 100;
  function g(p) { return function (r) { return p / (2 * PI * r * L); }; } var r1 = Q(g(z[4]), a, R, 400), r2 = Q(g(z[5]), R, b, 400), I = z[6] / (r1 + r2), J = function (r) { return I / (2 * PI * r * L); };
  return [r1 + r2, J(R), E0 * (z[5] * J(R) - z[4] * J(R)) * 1e12, Q(function (r) { return z[4] * J(r) * J(r) * 2 * PI * r * L; }, a, R, 400), 'diventa quattro volte più grande'];
 },
 'correnti/corona': function (s, d) {
  var z = leg(s, /a = (\d+) cm ed esterno b = (\d+) cm.*σ = (\d+) μC.*ω = (\d+) rad/), a = z[0] / 100, b = z[1] / 100, g = z[2] * 1e-6, w = z[3], B = leg(d[4], /di (\S+) T/)[0], T = 2 * PI / w;
  /* carica dell'anello divisa per il periodo; campo al centro da Biot–Savart; coppia sommando gli archi */
  function dI(r) { return g * 2 * PI * r / T; } var mu = Q(function (r) { return dI(r) * PI * r * r; }, a, b, 200);
  var cop = Q(function (r) { return Q(function (f) { var Fz = dI(r) * r * M.cos(f) * B * 0.5; return Fz * r * M.cos(f); }, 0, 2 * PI, 60); }, a, b, 60);
  return [Q(function (r) { return g * 2 * PI * r; }, a, b, 100) * 1e9, Q(dI, a, b, 100) * 1e6, Q(function (r) { return Q(function () { return 1e-7 * dI(r) / r; }, 0, 2 * PI, 20); }, a, b, 100) * 1e12, mu * 1e9, cop * 1e9, 'verso l\'alto'];
 },
 'correnti/spira': function (s) {
  var z = leg(s, /I₁ = (\d+) A.*h = (\d+) cm.*a = (\d+) cm.*d = (\d+) cm.*I₂ = (\d+) A/), I = z[0], h = z[1] / 100, a = z[2] / 100, d = z[3] / 100, J = z[4], Fl = function (x) { return Q(function (r) { return filo(I, r) * h; }, x, x + a, 300); };
  var F = -J * der(Fl, d, 1e-5), L = Q(function (w) { var x = 1 / w; return J * h * (filo(I, x) - filo(I, x + a)) * x * x; }, 1e-7, 1 / d, 2000);
  return [J * h * filo(I, d) * 1e6, { v: F * 1e6, e: 1e-4 }, F > 0 ? 'la avvicina al filo' : 'la allontana dal filo', Fl(d) * 1e9, { v: L * 1e9, e: 1e-4 }];
 },
 'correnti/traferro': function (s) {
  var z = leg(s, /R = (\d+) cm, sezione S = (\d+) cm².*μ_r = (\d+), che.*t = (\d+) mm.*N = (\d+) spire percorse da I = (\S+) A/), l = 2 * PI * z[0] / 100, k = z[2], g = z[3] / 1e3, N = z[4], I = z[5], a = 0, b = 100, i, c;
  function giro(B) { return Q(function (x) { return B / U / (x < l - g ? k : 1); }, 0, l - g - 1e-12, 20) + Q(function () { return B / U; }, 0, g, 20); } for (i = 0; i < 80; i++) { c = (a + b) / 2; if (giro(c) < N * I) a = c; else b = c; }
  t('.B plausibile nel ferro', a < 1.6 && a > 0.005, s); return [a * 1e3, a / U / k, a / U / 1000, N * a * z[1] * 1e-4 / I * 1e3, 'La componente normale di B'];
 },
 'induzione/barretta': function (s, d) {
  var z = leg(s, /m = (\d+) g.*l = (\d+) cm.*R = (\S+) Ω.*B = (\S+) T.*v₀ = (\d+) m\/s/), w = z[0] / 1e3, l = z[1] / 100, R = z[2], B = z[3], v = z[4], e = der(function (u) { return B * l * v * u; }, 0, 1), F = e / R * l * B, tt = leg(d[3], /t = (\S+) ms/)[0] / 1e3, T = w * R / M.pow(B * l, 2);
  function f(y) { var i = B * l * y[0] / R; return [-B * l * i / w, y[0], R * i * i]; } var y = rk(f, [v, 0, 0], tt, 2000), z2 = rk(f, [v, 0, 0], 25 * T, 20000);
  t('.tempi e distanze ragionevoli', tt >= 1e-3 && z2[1] < 200, s); return [e, 'Orario', F, y[0], z2[1], z2[2]];
 },
 'induzione/rampa': function (s, d) {
  var z = leg(s, /β = (\d+) A\/s.*lato a = (\d+) cm.*d = (\d+) cm.*R = (\S+) mΩ e induttanza L = (\S+) μH/), a = z[1] / 100, x = z[2] / 100, R = z[3] / 1e3, L = z[4] / 1e6, Fl = function (I) { return Q(function (r) { return filo(I, r) * a; }, x, x + a, 300); }, e = der(function (u) { return Fl(z[0] * u); }, 1, 0.1), tt = leg(d[4], /t = (\S+) ms/)[0] / 1e3;
  function f(y) { return [(e - R * y[0]) / L]; } return [Fl(1) * 1e9, e * 1e6, 'in verso opposto a quella del filo', rk(f, [0], 40 * L / R, 20000)[0] * 1e3, rk(f, [0], tt, 3000)[0] * 1e3];
 },
 'induzione/solenoide': function (s) {
  var z = leg(s, /n = (\d+) spire al metro e raggio R = (\d+) cm.*I₀ = (\d+) A e τ = (\d+) ms.*N = (\d+) spire di raggio c = (\d+) cm e resistenza (\d+) Ω/), R = z[1] / 100, T = z[3] / 1e3, c = z[5] / 100, B = function (u) { return sol(z[0], z[2] * M.exp(-u / T)); };
  function Fl(r) { return function (u) { var b = B(u); return Q(function (q) { return b * 2 * PI * q; }, 0, M.min(r, R), 40); }; } var e = -z[4] * der(Fl(c), 0, T * 1e-4), q = z[4] * (Fl(c)(0) - Fl(c)(60 * T)) / z[6];
  return [B(0) * 1e3, e * 1e3, -der(Fl(R / 2), 0, T * 1e-4) / (PI * R) * 1e3, q * 1e6, e > 0 ? 'nello stesso verso di quella del solenoide' : ''];
 },
 'induzione/rl': function (s, d) {
  var z = leg(s, /l = (\d+) cm, con N = (\d+) spire e sezione S = (\d+) cm².*V = (\d+) V.*R₁ = (\d+) Ω.*R₂ = (\d+) Ω/), L = z[1] * sol(z[1] / (z[0] / 100), 1) * z[2] * 1e-4, R = z[4], V = z[3], T = L / R, tt = leg(d[1], /t = (\S+) μs/)[0] / 1e6, f = function (y) { return [(V - R * y[0]) / L]; }, I = rk(f, [0], 40 * T, 20000)[0], y = rk(function (y) { return [-z[5] * y[0] / L, z[5] * y[0] * y[0]]; }, [I, 0], 40 * L / z[5], 20000), w = rk(function (y) { return [f(y)[0], y[0] * L * f(y)[0]]; }, [0, 0], 40 * T, 20000)[1];
  return [L * 1e3, rk(f, [0], tt, 3000)[0], w * 1e3, z[5] * I, K.vic(y[1], w, 1e-4) ? 'Tutta quella che c\'era nella bobina' : ''];
 },
 'induzione/spostamento': function (s, d) {
  var z = leg(s, /a = (\d+) cm distanti d = (\d+) mm.*V = (\d+) V.*R = (\d+) kΩ/), a = z[0] / 100, g = z[1] / 1e3, V = z[2], R = z[3] * 1e3, Sg = PI * a * a, C = E0 * Sg / g, tt = leg(d[1], /t = (\S+) ns/)[0] / 1e9, q = function (u) { return rk(function (y) { return [(V - y[0] / C) / R]; }, [0], u, 3000)[0]; }, T = R * C;
  /* I_s e B dalla derivata del flusso di E = q/(ε₀S) */
  function Is(r) { return E0 * der(function (u) { return Q(function (x) { return q(u) / Sg / E0 * 2 * PI * x; }, 0, r, 10); }, tt, T * 1e-3); }
  var lo = 0, hi = 3 * T, i, c; for (i = 0; i < 40; i++) { c = (lo + hi) / 2; if ((V - q(c) / C) / R > V / R / 2) lo = c; else hi = c; }
  /* τ: tempo in cui la carica arriva a 1 − 1/e */
  var l2 = 0, h2 = 3 * T; for (i = 0; i < 40; i++) { c = (l2 + h2) / 2; if (q(c) < C * V * (1 - M.exp(-1))) l2 = c; else h2 = c; }
  return [l2 * 1e9, { v: Is(a) * 1e3, e: 1e-4 }, { v: U * Is(a / 2) / (PI * a) * 1e9, e: 1e-4 }, { v: q(lo) / Sg / E0 / 1000, e: 1e-4 }, 'è zero'];
 }
};
function giusta(q, a) {
 var e = 2e-5; if (a && a.v !== undefined) { e = a.e; a = a.v; } if (q.k === 's' ? q.o[q.a] !== a || new Set(q.o).size !== q.o.length || q.o.length !== 4 : !K.vic(a, q.a, e)) return 'ricalcolato ' + a + ' contro ' + q.a;
 if (/undefined|NaN|\[object|− −|\+ −|\*\*|\d-\d| - |,,/.test(q.d + '|' + q.m + '|' + q.s)) return 'scritta rotta: ' + q.s; if (q.k === 's') return '';
 var r = P.leggi(q, q.m); if (!r || !r.ok) return 'non riconosce ' + q.m; if (P.leggi(q, '123457').ok || P.leggi(q, String(q.a * 1.05)).ok || P.leggi(q, String(-q.a)).ok) return 'accetta un valore sbagliato'; if (!P.leggi(q, String(-q.a)).segno) return 'non riconosce il segno opposto'; return M.abs(q.a) < 1e-3 || M.abs(q.a) > 99999 ? 'unità scomoda: ' + q.m : '';
}
P.TIPI.forEach(function (T) { Object.keys(P.PROVE[T]).forEach(function (f) {
 var k = T + '/' + f, male = '', div = {}, i, e, R; if (!A[k]) return t(k + ': manca il controllo', false);
 for (i = 1; i <= 22 && !male; i++) try { e = P.esercizio(T, i * 7919, f); div[e.testo] = 1; R = A[k](e.testo, e.domande.map(function (q) { return q.d; })); if (R.length !== e.domande.length) male = 'domande senza controllo'; e.domande.forEach(function (q, j) { var x = giusta(q, R[j]); if (!male && x) male = q.d + ' — ' + q.m + ' — ' + x; }); } catch (x) { male = x.message; }
 t(k, !male && Object.keys(div).length > 16, male ? e.testo + ' — ' + male : Object.keys(div).length + ' testi');
}); });

/* ---------- formato e regole ---------- */
var L = P.prova([1, 2, 3]), e0 = L[0], r0 = e0.domande.map(function (q) { return q.k === 's' ? q.a : q.m; }), si = e0.domande.map(function () { return true; });
t('tre esercizi di parti diverse in 3 ore', L.length === 3 && new Set(L.map(function (e) { return e.tipo; })).size === 3 && S._core.DUR === 180);
t('stesso seme, stessa prova', JSON.stringify(P.prova([1, 2, 3])) === JSON.stringify(L));
t('escono tutte le famiglie', P.TIPI.every(function (T) { var v = {}; for (var i = 1; i < 300; i++) v[P.esercizio(T, i).fam] = 1; return Object.keys(v).length === Object.keys(P.PROVE[T]).length; }));
t('completo solo se tutto giusto e motivato', P.completo(e0, r0, si) && !P.completo(e0, r0, si.slice(1)) && !P.completo(e0, r0.slice(1), si) && !P.completo(e0, {}, si) && P.giuste(e0, r0) === r0.length && P.giuste(e0, {}) === 0);
function ok(a, s, u) { var x = P.leggi({ k: 'n', a: a, u: u }, s); return !!(x && x.ok); }
t('modi di scrivere un numero', ok(3.2e-4, '3,2·10^-4') && ok(3.2e-4, '3.2e-4') && ok(3.2e-4, '3,2 · 10⁻⁴') && ok(3.2e-4, '3,2*10^(-4)') && ok(3.2e5, '3,2 x 10^5') && ok(-12.5, '−12,5 μC', 'μC') && ok(-12.5, '-12,5 uC', 'μC') && ok(0.75, 'V = 3/4') && ok(100, '101,9') && !ok(100, '102,1') && !ok(5, '-5'));
t('vuota e illeggibile', P.leggi({ k: 'n', a: 1 }, ' ') === null && P.leggi({ k: 'n', a: 1 }, 'boh').errore && P.leggi({ k: 's', a: 0, o: ['a'] }, undefined) === null);
/* ---------- accordo con il blocco ---------- */
require('./teoria_comune.js').carica(); var F2 = globalThis.SITO.byMateria.fisica_ii, b10 = F2.blocchi.filter(function (b) { return b.id === 'b10'; })[0], un = b10.dispense[0].unita.map(function (u) { return u.id; });
t('ogni unità ha il suo allenamento e viceversa', un.every(function (u) { return S.tools.filter(function (z) { return z.units.indexOf(u) >= 0; }).length === 1; }) && S.tools.every(function (z) { return z.units.every(function (u) { return un.indexOf(u) >= 0; }); }), un);
t('le prove vere e i ripassi citati esistono', S._core.VERE.every(function (v) { return v[1].every(function (y) { return F2.blocchi.some(function (b) { return b.id === y[0] && b.voci.some(function (x) { return x.id === y[1] && x.label.indexOf(v[0]) === 0; }); }); }); }) && P.TIPI.every(function (T) { return Object.keys(P.PROVE[T]).every(function (f) { return P.TITOLI[f] && S._core.RIP[f].every(function (b) { return F2.blocchi.some(function (x) { return x.id === b; }); }); }); }));
t('il blocco dice che cosa è costruito e che il formato non è confermato', /costruiti per il sito/.test(b10.nota) && /non è un formato attuale confermato/.test(b10.nota));
K.fine();
