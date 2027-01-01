
/* Atlante visivo - Blocco 1 - Tappa A (strumenti 1 e 2). Nessuna libreria esterna, offline.
 * MODELLO FISICO: atomo idrogenoide (1 elettrone), unita atomiche, r in unita di a0 (raggio di Bohr), Z=1 salvo indicazione.
 * psi_nlm(r,th,ph) = R_nl(r) * Y_real(th,ph);   densita di probabilita = |psi|^2;   P(r) = r^2 R_nl(r)^2  (int P dr = 1).
 * Radiali esatte (Z=1, a0=1):
 *   R10=2e^-r ; R20=(1/(2sqrt2))(2-r)e^-r/2 ; R21=(1/(2sqrt6)) r e^-r/2
 *   R30=(2/(81sqrt3))(27-18r+2r^2)e^-r/3 ; R31=(8/(27sqrt6)) r(1-r/6) e^-r/3 ; R32=(4/(81sqrt30)) r^2 e^-r/3
 * Per Z generico: R_Z(r)=Z^(3/2) R(Zr)  =>  P_Z(r)=Z P(Zr).
 * Armoniche sferiche REALI (x,y,z = coseni direttori): s=1/sqrt(4pi); p=sqrt(3/4pi){x,y,z};
 *   dz2=sqrt(5/16pi)(3z^2-1); dxz=sqrt(15/4pi)xz; dyz=sqrt(15/4pi)yz; dxy=sqrt(15/4pi)xy; dx2-y2=sqrt(15/16pi)(x^2-y^2).
 * Approssimazione dichiarata: NON sono atomi polielettronici (nessuno schermo/Z_eff): in un atomo reale le nuvole sono
 * contratte/espanse e le energie dipendono anche da l. Il segno (+/-) e quello della funzione d'onda reale psi. */
(function (g) {
'use strict';
function scritte(cv) { var x = cv.getContext('2d'); return g.DISEGNI && DISEGNI.scritte ? DISEGNI.scritte(cv, x) : x; }
var PI = Math.PI, S = Math.sqrt, E = Math.exp;
var RAD = {
 '1,0': function (r) { return 2 * E(-r); },
 '2,0': function (r) { return (2 - r) * E(-r / 2) / (2 * S(2)); },
 '2,1': function (r) { return r * E(-r / 2) / (2 * S(6)); },
 '3,0': function (r) { return 2 / (81 * S(3)) * (27 - 18 * r + 2 * r * r) * E(-r / 3); },
 '3,1': function (r) { return 8 / (27 * S(6)) * r * (1 - r / 6) * E(-r / 3); },
 '3,2': function (r) { return 4 / (81 * S(30)) * r * r * E(-r / 3); }
};
var LET = ['s', 'p', 'd'];
function R(n, l, r, Z) { Z = Z || 1; return Math.pow(Z, 1.5) * RAD[n + ',' + l](Z * r); }
function P(n, l, r, Z) { var v = R(n, l, r, Z); return r * r * v * v; }
var c1 = S(1 / (4 * PI)), c3 = S(3 / (4 * PI)), c5 = S(5 / (16 * PI)), c15 = S(15 / (4 * PI)), c15b = S(15 / (16 * PI));
var ORB = [
 { id: '1s', n: 1, l: 0, lab: '1s', f: function () { return c1; }, mx: 1 / (4 * PI) },
 { id: '2s', n: 2, l: 0, lab: '2s', f: function () { return c1; }, mx: 1 / (4 * PI) },
 { id: '2px', n: 2, l: 1, lab: '2px', f: function (x) { return c3 * x; }, mx: 3 / (4 * PI) },
 { id: '2py', n: 2, l: 1, lab: '2py', f: function (x, y) { return c3 * y; }, mx: 3 / (4 * PI) },
 { id: '2pz', n: 2, l: 1, lab: '2pz', f: function (x, y, z) { return c3 * z; }, mx: 3 / (4 * PI) },
 { id: '3s', n: 3, l: 0, lab: '3s', f: function () { return c1; }, mx: 1 / (4 * PI) },
 { id: '3px', n: 3, l: 1, lab: '3px', f: function (x) { return c3 * x; }, mx: 3 / (4 * PI) },
 { id: '3py', n: 3, l: 1, lab: '3py', f: function (x, y) { return c3 * y; }, mx: 3 / (4 * PI) },
 { id: '3pz', n: 3, l: 1, lab: '3pz', f: function (x, y, z) { return c3 * z; }, mx: 3 / (4 * PI) },
 { id: '3dz2', n: 3, l: 2, lab: '3d_z\u00B2', f: function (x, y, z) { return c5 * (3 * z * z - 1); }, mx: 5 / (4 * PI) },
 { id: '3dxz', n: 3, l: 2, lab: '3d_xz', f: function (x, y, z) { return c15 * x * z; }, mx: 15 / (16 * PI) },
 { id: '3dyz', n: 3, l: 2, lab: '3d_yz', f: function (x, y, z) { return c15 * y * z; }, mx: 15 / (16 * PI) },
 { id: '3dxy', n: 3, l: 2, lab: '3d_xy', f: function (x, y) { return c15 * x * y; }, mx: 15 / (16 * PI) },
 { id: '3dx2y2', n: 3, l: 2, lab: '3d_x\u00B2\u2212y\u00B2', f: function (x, y) { return c15b * (x * x - y * y); }, mx: 15 / (16 * PI) }
];
function orb(id) { for (var i = 0; i < ORB.length; i++) if (ORB[i].id === id) return ORB[i]; }

/* tabella CDF radiale (Z=1) */
var CDF = {};
function rmaxOf(n) { return 6 * n * n + 12; }
function cdf(n, l) {
 var k = n + ',' + l; if (CDF[k]) return CDF[k];
 var N = 4000, rm = rmaxOf(n), h = rm / N, c = new Float64Array(N + 1), i, s = 0;
 for (i = 1; i <= N; i++) { s += 0.5 * h * (P(n, l, (i - 1) * h) + P(n, l, i * h)); c[i] = s; }
 for (i = 0; i <= N; i++) c[i] /= s;
 return (CDF[k] = { c: c, h: h, N: N });
}
function invCdf(t, u) {
 var c = t.c, lo = 0, hi = t.N, m;
 while (hi - lo > 1) { m = (lo + hi) >> 1; if (c[m] < u) lo = m; else hi = m; }
 var d = c[hi] - c[lo]; return (lo + (d > 0 ? (u - c[lo]) / d : 0)) * t.h;
}
function radius(n, l, q) { return invCdf(cdf(n, l), q); }
/* campionamento da |psi|^2: r da P(r) (inversione CDF), direzione per reiezione su |Y|^2 */
function sample(o, N, rng) {
 rng = rng || Math.random;
 var t = cdf(o.n, o.l), out = new Float32Array(4 * N), i = 0, r, x, y, z, ph, a, rr;
 while (i < N) {
  r = invCdf(t, rng());
  do { z = 2 * rng() - 1; ph = 2 * PI * rng(); rr = S(1 - z * z); x = rr * Math.cos(ph); y = rr * Math.sin(ph); a = o.f(x, y, z); } while (rng() * o.mx > a * a);
  out[4 * i] = r * x; out[4 * i + 1] = r * y; out[4 * i + 2] = r * z;
  out[4 * i + 3] = (a * R(o.n, o.l, r) >= 0) ? 1 : -1; i++;
 }
 return out;
}
/* nodi radiali: cambi di segno di R_nl (numerici, in a0/Z) */
function radialNodes(n, l, Z) {
 Z = Z || 1; var res = [], rm = rmaxOf(n), st = 0.001, prev = R(n, l, st), r, v, a, b, m, k;
 for (r = 2 * st; r < rm; r += st) {
  v = R(n, l, r);
  if (prev * v < 0) { a = r - st; b = r; for (k = 0; k < 60; k++) { m = (a + b) / 2; if (R(n, l, a) * R(n, l, m) <= 0) b = m; else a = m; } res.push((a + b) / 2 / Z); }
  prev = v;
 }
 return res;
}
function integrate(fn, a, b, N) { N = N || 20000; var h = (b - a) / N, s = fn(a) + fn(b), i; for (i = 1; i < N; i++) s += fn(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }
function meanR(n, l) { return integrate(function (r) { return r * P(n, l, r); }, 0, rmaxOf(n)); }
function norm(n, l) { return integrate(function (r) { return P(n, l, r); }, 0, rmaxOf(n)); }


/* ============ TAPPA B: logica (configurazioni e numeri quantici) ============ */
/* Convenzioni: ordine di Madelung (n+l crescente, a parita n minore); stato fondamentale per Z<=36 = Aufbau tranne Cr e Cu.
 * Fonte eccezioni: NIST Atomic Spectra Database, livelli fondamentali: Cr 3d5 4s1 (7S3), Cu 3d10 4s1 (2S1/2).
 * Cationi: tolti prima gli elettroni del guscio n piu alto, a pari n l piu alto (4s prima di 3d), partendo dal neutro.
 * Anioni: elettroni aggiunti nel primo sottoguscio non pieno secondo Madelung (Z invariato).
 * Elettroni di valenza (convenzione): gruppi principali = elettroni del guscio n del periodo dell'elemento neutro;
 * metalli di transizione 3d (Z 21-30) = 4s + 3d (quindi Zn = 12). Per gli ioni si contano gli stessi sottogusci. */
var ORDER = [[1,0],[2,0],[2,1],[3,0],[3,1],[4,0],[3,2],[4,1],[5,0],[4,2],[5,1]];
var LETT = 'spdfghi';
var SYM = ['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca','Sc','Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn','Ga','Ge','As','Se','Br','Kr'];
var EXC = { 24: { '3d': 5, '4s': 1 }, 29: { '3d': 10, '4s': 1 } };
var ELE = [0, 1, 1, 2, 2, 2];
var NOBLE = [[36, 'Kr', ['1s','2s','2p','3s','3p','4s','3d','4p']], [18, 'Ar', ['1s','2s','2p','3s','3p']], [10, 'Ne', ['1s','2s','2p']], [2, 'He', ['1s']]];
function skey(n, l) { return n + LETT[l]; }
function lOf(k) { return LETT.indexOf(k.charAt(k.length - 1)); }
function nOf(k) { return parseInt(k, 10); }
function cap(l) { return 2 * (2 * l + 1); }
function norb(l) { return 2 * l + 1; }
function sortedKeys(o) {
 return Object.keys(o).filter(function (k) { return o[k] > 0; }).sort(function (a, b) { return nOf(a) - nOf(b) || lOf(a) - lOf(b); });
}
function aufbau(N) {
 var occ = {}, i, k, c;
 for (i = 0; i < ORDER.length && N > 0; i++) { k = skey(ORDER[i][0], ORDER[i][1]); c = Math.min(N, cap(ORDER[i][1])); occ[k] = c; N -= c; }
 return N > 0 ? null : occ;
}
function groundNeutral(Z) { var o = aufbau(Z), k; if (EXC[Z]) for (k in EXC[Z]) o[k] = EXC[Z][k]; return o; }
function ionOcc(Z, q) {
 var o = groundNeutral(Z), ks, i, k, t, d, have, room;
 if (q > 0) {
  if (q >= Z) return null;
  ks = sortedKeys(o).reverse(); t = q;
  for (i = 0; i < ks.length && t > 0; i++) { k = ks[i]; d = Math.min(t, o[k]); o[k] -= d; t -= d; if (!o[k]) delete o[k]; }
  return o;
 }
 if (q < 0) {
  t = -q;
  for (i = 0; i < ORDER.length && t > 0; i++) { k = skey(ORDER[i][0], ORDER[i][1]); have = o[k] || 0; room = cap(ORDER[i][1]) - have; if (room > 0) { d = Math.min(room, t); o[k] = have + d; t -= d; } }
  return t > 0 ? null : o;
 }
 return o;
}
function total(o) { var s = 0, k; for (k in o) s += o[k]; return s; }
function sameOcc(a, b) { var k; for (k in a) if ((a[k] || 0) !== (b[k] || 0)) return false; for (k in b) if ((a[k] || 0) !== (b[k] || 0)) return false; return true; }
function unpairedOcc(o) { var s = 0, k, e, n; for (k in o) { e = o[k]; n = norb(lOf(k)); s += e <= n ? e : 2 * n - e; } return s; }
function cfgStr(o) { return sortedKeys(o).map(function (k) { return k + o[k]; }).join(' '); }
function abbrev(o) {
 var i, j, c, ok, rest;
 for (i = 0; i < NOBLE.length; i++) {
  c = NOBLE[i][2]; ok = true;
  for (j = 0; j < c.length; j++) if ((o[c[j]] || 0) !== cap(lOf(c[j]))) ok = false;
  if (ok) { rest = {}; for (j in o) if (c.indexOf(j) < 0) rest[j] = o[j]; return '[' + NOBLE[i][1] + ']' + (total(rest) ? ' ' + cfgStr(rest) : ''); }
 }
 return cfgStr(o);
}
function period(Z) { var o = groundNeutral(Z), k, m = 0; for (k in o) m = Math.max(m, nOf(k)); return m; }
function valence(Z, o) {
 var n, k, v = 0;
 if (Z >= 21 && Z <= 30) return (o['4s'] || 0) + (o['3d'] || 0);
 n = period(Z); for (k in o) if (nOf(k) === n) v += o[k]; return v;
}
function valText(Z, o) {
 if (Z >= 21 && Z <= 30) return 'solo 4s: ' + (o['4s'] || 0) + ' \u00B7 con i 3d: ' + valence(Z, o);
 return String(valence(Z, o));
}
function plausibleCharge(Z, q) {
 var ng = [2, 10, 18, 36], i, mx = 36;
 if (q >= 0) return Z - q >= 1;
 for (i = 0; i < ng.length; i++) if (ng[i] >= Z) { mx = ng[i]; break; }
 return Z - q <= mx;
}
function symLabel(Z, q) { return SYM[Z - 1] + (q ? (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-') : ''); }
function parseCfg(s) {
 var o = {}, t = String(s).trim().split(/\s+/), i, m, bad = false, l, n;
 for (i = 0; i < t.length; i++) {
  m = /^(\d+)([spdfghi])(\d+)$/.exec(t[i]); if (!m) return null;
  n = +m[1]; l = LETT.indexOf(m[2]); if (n < 1 || l > n - 1) bad = true;
  o[m[1] + m[2]] = (o[m[1] + m[2]] || 0) + (+m[3]);
 }
 return { occ: o, bad: bad };
}
var STATI = { 'neutro-fond': 'atomo neutro fondamentale', 'neutro-ecc': 'atomo neutro eccitato', 'ion-fond': 'ionizzato fondamentale', 'ion-ecc': 'ionizzato eccitato', 'impossibile': 'configurazione impossibile' };
function classify(Z, o) {
 var k, N = total(o), g, neutral;
 for (k in o) { if (o[k] < 0 || lOf(k) < 0 || lOf(k) > nOf(k) - 1 || o[k] > cap(lOf(k))) return 'impossibile'; }
 if (N < 1) return 'impossibile';
 neutral = N === Z; g = ionOcc(Z, Z - N);
 if (g && sameOcc(o, g)) return neutral ? 'neutro-fond' : 'ion-fond';
 return neutral ? 'neutro-ecc' : 'ion-ecc';
}
function classifyStr(Z, s) { var p = parseCfg(s); if (!p || p.bad) return 'impossibile'; return classify(Z, p.occ); }
/* caselle: 0 vuota, 1 su, 2 giu, 3 su+giu, 4 su+su, 5 giu+giu */
function occFromBoxes(b) { var o = {}, k, i, e; for (k in b) { e = 0; for (i = 0; i < b[k].length; i++) e += ELE[b[k][i]]; if (e) o[k] = e; } return o; }
function unpairedBoxes(b) { var s = 0, k, i; for (k in b) for (i = 0; i < b[k].length; i++) if (b[k][i] === 1 || b[k][i] === 2) s++; return s; }
function emptyBoxes() { var b = {}, i, l; for (i = 0; i < ORDER.length; i++) { l = ORDER[i][1]; b[skey(ORDER[i][0], l)] = new Array(norb(l)).fill(0); } return b; }
function boxesFromOcc(o) {
 var b = emptyBoxes(), k, e, n, i;
 for (k in b) { e = o[k] || 0; n = b[k].length; for (i = 0; i < n; i++) if (e > i) b[k][i] = 1; for (i = 0; i < e - n; i++) b[k][i] = 3; }
 return b;
}
function checkBoxes(Z, q, b) {
 var o = occFromBoxes(b), k, i, dbl, emp, up, dn, gu = 0, gd = 0, g;
 if (total(o) !== Z - q) return { kind: 'N', msg: 'Regola violata: numero totale di elettroni.' };
 for (k in b) for (i = 0; i < b[k].length; i++) if (b[k][i] >= 4) return { kind: 'PAULI', msg: 'Regola violata: principio di Pauli.' };
 for (k in b) {
  dbl = emp = up = dn = 0;
  for (i = 0; i < b[k].length; i++) { if (b[k][i] === 3) dbl++; else if (b[k][i] === 0) emp++; else if (b[k][i] === 1) up++; else dn++; }
  if (dbl && emp) return { kind: 'HUND', msg: 'Regola violata: regola di Hund (un orbitale \u00E8 doppio mentre un altro dello stesso sottoguscio \u00E8 vuoto).' };
  if (up && dn) return { kind: 'HUND', msg: 'Non \u00E8 lo stato fondamentale: nello stesso sottoguscio gli elettroni spaiati non hanno spin parallelo (regola di Hund). Pu\u00F2 essere uno stato eccitato.' };
  gu += up; gd += dn;
 }
 g = ionOcc(Z, q);
 if (g && sameOcc(o, g) && !(gu && gd)) return { kind: 'GROUND', msg: 'Configurazione valida: stato fondamentale.' };
 return { kind: 'EXCITED', msg: 'Configurazione valida ma stato eccitato (non \u00E8 un errore di regola).' };
}
function promote(o, rng) {
 var pairs = [], i, j, a, b, r;
 for (i = 0; i < ORDER.length; i++) { a = skey(ORDER[i][0], ORDER[i][1]); if (!o[a]) continue;
  for (j = i + 1; j < ORDER.length; j++) { b = skey(ORDER[j][0], ORDER[j][1]); if ((o[b] || 0) < cap(ORDER[j][1])) pairs.push([a, b]); } }
 if (!pairs.length) return null;
 r = pairs[Math.floor(rng() * pairs.length)]; var c = {}, k; for (k in o) c[k] = o[k];
 c[r[0]]--; if (!c[r[0]]) delete c[r[0]]; c[r[1]] = (c[r[1]] || 0) + 1; return c;
}
function genStato(rng) {
 var types = ['neutro-fond', 'neutro-ecc', 'ion-fond', 'ion-ecc', 'impossibile'], want = types[Math.floor(rng() * 5)], qs = [1, 1, 1, 2, 2, 3, -1, -1, -2], t, Z, q, occ, ks, k, str, ans, n;
 for (t = 0; t < 500; t++) {
  Z = 3 + Math.floor(rng() * 34); q = (want === 'neutro-fond' || want === 'neutro-ecc') ? 0 : qs[Math.floor(rng() * qs.length)];
  if (want === 'impossibile') q = 0;
  occ = ionOcc(Z, q); if (!occ) continue;
  if (want === 'neutro-ecc' || want === 'ion-ecc') { occ = promote(occ, rng); if (!occ) continue; }
  if (want === 'impossibile') {
   ks = sortedKeys(occ);
   if (rng() < 0.7) { k = ks[Math.floor(rng() * ks.length)]; occ[k] = cap(lOf(k)) + 1 + Math.floor(rng() * 2); }
   else { n = 1 + Math.floor(rng() * 3); occ[skey(n, n)] = 1; }
  }
  str = cfgStr(occ); ans = classifyStr(Z, str);
  if (ans === want) return { Z: Z, str: str, answer: ans };
 }
 return { Z: 11, str: '1s2 2s2 2p6 3s1', answer: 'neutro-fond' };
}
var FAV = [[24, 0], [29, 0], [26, 2], [26, 3], [25, 2], [29, 1], [30, 2], [17, -1], [8, -2]];
function genEsercizio(rng) {
 var qs = [0, 0, 0, 0, 1, 1, 2, 3, -1, -1, -2, -3], Z, q, t;
 if (rng() < 0.55) return FAV[Math.floor(rng() * FAV.length)].slice();
 for (t = 0; t < 200; t++) { Z = 1 + Math.floor(rng() * 36); q = qs[Math.floor(rng() * qs.length)]; if (ionOcc(Z, q) && plausibleCharge(Z, q)) return [Z, q]; }
 return [8, 0];
}
/* ---- numeri quantici ---- */
function parseInt0(x) { var s = String(x).trim().replace(/\u2212/g, '-'); return /^[+-]?\d+$/.test(s) ? parseInt(s, 10) : NaN; }
function parseMs(x) {
 var s = String(x).trim().replace(/\u2212/g, '-').replace('\u00BD', '1/2').replace(/\s+/g, '');
 if (s === '+1/2' || s === '1/2' || s === '0.5' || s === '+0.5' || s === '0,5' || s === '+0,5') return 0.5;
 if (s === '-1/2' || s === '-0.5' || s === '-0,5') return -0.5;
 return NaN;
}
function validateQN(n, l, ml, ms) {
 var N = parseInt0(n), L = parseInt0(l), M = parseInt0(ml), has = !(ms === undefined || ms === null || String(ms).trim() === ''), r;
 if (!(N >= 1)) return { ok: false, bad: 'n', msg: 'Non ammessa: n deve essere un intero \u2265 1.' };
 if (!(L >= 0 && L <= N - 1)) return { ok: false, bad: 'l', msg: 'Non ammessa: deve valere 0 \u2264 l \u2264 n\u22121.' };
 if (!(Math.abs(M) <= L)) return { ok: false, bad: 'ml', msg: 'Non ammessa: deve valere |ml| \u2264 l.' };
 if (has && isNaN(parseMs(ms))) return { ok: false, bad: 'ms', msg: 'Non ammessa: ms deve essere +1/2 oppure \u22121/2.' };
 r = { ok: true, bad: null, kind: has ? 'quaterna' : 'terna', n: N, l: L, ml: M, name: skey(N, L), capSub: cap(L), capShell: 2 * N * N, orbSub: norb(L) };
 r.msg = 'Ammessa: ' + (has ? 'quaterna' : 'terna orbitale') + ' = ' + r.name + '. Capienza sottoguscio ' + r.capSub + ', guscio ' + r.capShell + '.';
 return r;
}
function fmtMs(v) { return v === 0.5 ? '+1/2' : v === -0.5 ? '-1/2' : String(v); }
function genQN(type, rng) {
 var n, l, ml, ms, t, v, c, ri = function (a, b) { return a + Math.floor(rng() * (b - a + 1)); };
 if (type === 'ammessa') {
  n = ri(1, 4); l = ri(0, n - 1); ml = ri(-l, l); ms = rng() < 0.5 ? 0.5 : -0.5;
  if (rng() < 0.65) { c = ri(0, 4); if (c === 0) l = n + ri(0, 1); else if (c === 1) ml = (rng() < 0.5 ? 1 : -1) * (l + 1 + ri(0, 1)); else if (c === 2) ms = [0, 1, -1][ri(0, 2)]; else if (c === 3) n = ri(0, 1) ? 0 : n; else l = ri(-1, -1); }
  var tern = rng() < 0.3, ok = validateQN(n, l, ml, tern ? undefined : ms).ok;
  return { type: type, text: 'La ' + (tern ? 'terna' : 'quaterna') + ' (' + n + ', ' + l + ', ' + ml + (tern ? '' : ', ' + fmtMs(ms)) + ') \u00E8 ammessa?', answer: ok };
 }
 n = ri(1, 5); l = ri(0, n - 1);
 if (type === 'max') {
  if (rng() < 0.5) return { type: type, text: 'Numero massimo di elettroni nel sottoguscio ' + skey(n, l) + '?', answer: cap(l) };
  return { type: type, text: 'Numero massimo di elettroni nel guscio n = ' + n + '?', answer: 2 * n * n };
 }
 return { type: type, text: 'Quanti orbitali ha il sottoguscio ' + skey(n, l) + '?', answer: norb(l) };
}

/* ---------------- UI ---------------- */
var TOOLS = [
 { id: 'orbitali3d', title: 'Orbitali 3D', units: ['d2a-3', 'd2b-1'] },
 { id: 'radiale', title: 'Distribuzione radiale', units: ['d2b-1', 'd2b-2'] },
 { id: 'config', title: 'Configurazioni elettroniche', units: ['d2b-3', 'd2b-4', 'd2b-5'] },
 { id: 'qn', title: 'Numeri quantici', units: ['d2a-3', 'd2b-2'] },
 { id: 'tavola', title: 'Tavola periodica e tendenze', units: ['d3-1', 'd3-2', 'd3-3', 'd3-4', 'd3-5', 'd3-6'] },
 { id: 'mole', title: 'Laboratorio della mole', units: ['d1-4', 'd1-3'] }
];
var COLP = '#2f6fed', COLN = '#e5484d', CURVE = ['#2f6fed', '#e5484d', '#1f9d55', '#c77d0a', '#8e44ad', '#0aa'];
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in (attrs || {})) { if (k === 'style') e.style.cssText = attrs[k]; else if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { e.appendChild(c); }); return e;
}
function btn(txt, fn, on) {
 var b = h('button', { type: 'button', text: txt, style: 'padding:8px 12px;margin:3px;border-radius:8px;border:1px solid var(--bd,#888);cursor:pointer;font:inherit;' +
  'background:' + (on ? 'var(--ac,#2f6fed)' : 'var(--card,#fff)') + ';color:' + (on ? '#fff' : 'var(--tx,#111)') }); b.onclick = fn; return b;
}
function css(c, w, hh) { c.width = w; c.height = hh; c.style.cssText = 'width:100%;max-width:' + w + 'px;height:auto;aspect-ratio:' + w + '/' + hh + ';background:var(--card,#fff);border:1px solid var(--bd,#888);border-radius:10px;touch-action:none;display:block;margin:6px 0'; }
function fv(n) { return getComputedStyle(n).getPropertyValue('--tx').trim() || '#111'; }
function fmt(x) { return x.toFixed(2).replace('.', ','); }

function tool3d(el, opts) {
 var cur = orb('2pz'), N = 8000, yaw = 0.6, pitch = 0.4, pts, view, cv = h('canvas'), info = h('div', { style: 'color:var(--mu,#666);font-size:.9em;margin:4px 0' });
 css(cv, 520, 420); var ctx = scritte(cv), bar = h('div'), nsl = h('input', { type: 'range', min: 2000, max: 20000, step: 1000, value: N });
 function gen() { pts = sample(cur, N); view = 1.08 * radius(cur.n, cur.l, 0.995); upd(); draw(); }
 function upd() {
  var nr = cur.n - cur.l - 1;
  info.textContent = cur.lab + ': n=' + cur.n + ', l=' + cur.l + ' \u2192 nodi radiali n\u2212l\u22121 = ' + nr + ', nodi angolari l = ' + cur.l +
   '. Idrogenoide (Z=1); ' + N + ' punti campionati da |\u03C8|\u00B2 (raggio che contiene il 99,5%: ' + fmt(view / 1.08) + ' a\u2080). Blu: \u03C8>0, rosso: \u03C8<0.';
 }
 function draw() {
  var W = cv.width, H = cv.height, sc = Math.min(W, H) * 0.46 / view, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), i, x, y, z, X, Y, Z2, o;
  ctx.clearRect(0, 0, W, H);
  var P2 = [];
  for (i = 0; i < N; i++) {
   x = pts[4 * i]; y = pts[4 * i + 1]; z = pts[4 * i + 2];
   X = cy * x + sy * y; Y = -sy * x + cy * y; Z2 = z;
   P2.push([W / 2 + sc * X, H / 2 - sc * (cp * Z2 + sp * Y), pts[4 * i + 3]]);
  }
  ctx.globalAlpha = 0.55;
  for (o = 1; o >= -1; o -= 2) { ctx.fillStyle = o > 0 ? COLP : COLN; for (i = 0; i < N; i++) if (P2[i][2] === o) ctx.fillRect(P2[i][0], P2[i][1], 2, 2); }
  ctx.globalAlpha = 1; ctx.strokeStyle = ctx.fillStyle = fv(el); ctx.font = '12px sans-serif'; ctx.lineWidth = 1;
  [['x', 1, 0, 0], ['y', 0, 1, 0], ['z', 0, 0, 1]].forEach(function (a) {
   var L = view * 0.9, ax = a[1] * L, ay = a[2] * L, az = a[3] * L, Xp = cy * ax + sy * ay, Yp = -sy * ax + cy * ay;
   var px = W / 2 + sc * Xp, py = H / 2 - sc * (cp * az + sp * Yp); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(px, py); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillText(a[0], px + 3, py - 3);
  });
  var u = view > 40 ? 10 : view > 12 ? 5 : view > 6 ? 2 : 1; ctx.fillRect(14, H - 22, u * sc, 3); ctx.fillText(u + ' a\u2080', 14, H - 28);
 }
 var drag = null;
 cv.addEventListener('pointerdown', function (e) { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
 cv.addEventListener('pointermove', function (e) { if (!drag) return; yaw += (e.clientX - drag[0]) * 0.01; pitch = Math.max(-1.5, Math.min(1.5, pitch + (e.clientY - drag[1]) * 0.01)); drag = [e.clientX, e.clientY]; draw(); });
 cv.addEventListener('pointerup', function () { drag = null; });
 if (g.DISEGNI && DISEGNI.tasti) DISEGNI.tasti(cv, { nome: 'Orbitale in 3D', tasti: 'frecce: gira · 0: vista iniziale', frecce: function (dx, dy, gr) { var q = gr ? 0.5 : 0.15; yaw += dx * q; pitch = Math.max(-1.5, Math.min(1.5, pitch - dy * q)); draw(); }, iniziale: function () { yaw = 0.6; pitch = 0.4; draw(); }, dillo: function () { return 'girato di ' + Math.round(yaw * 57.3) + ' gradi, visto da ' + Math.round(pitch * 57.3) + ' gradi di altezza'; } });
 function buttons() {
  bar.innerHTML = '';
  ORB.forEach(function (o) { bar.appendChild(btn(o.lab, function () { cur = o; buttons(); gen(); }, o === cur)); });
 }
 nsl.oninput = function () { N = +nsl.value; gen(); };
 buttons(); el.appendChild(bar); el.appendChild(cv); el.appendChild(info);
 el.appendChild(h('label', { text: 'Numero di punti ', style: 'font-size:.9em;color:var(--mu,#666)' }, [nsl]));
 el.appendChild(btn('Ricampiona', gen));
 el.appendChild(h('div', { style: 'font-size:.85em;color:var(--mu,#666);margin-top:6px', text: 'Trascina per ruotare. Funzioni d\u2019onda idrogenoidi esatte, orbitali reali. Atomi polielettronici: forme angolari uguali, dimensioni e nodi radiali modificati da schermo/penetrazione.' }));
 gen();
}

function toolRad(el, opts) {
 var sel = { '2,0': 1, '2,1': 1 }, Z = 1, cv = h('canvas'), leg = h('div', { style: 'font-size:.9em;margin:4px 0' }), bar = h('div'), q = h('div', { style: 'margin-top:10px;padding:10px;border:1px solid var(--bd,#888);border-radius:10px;background:var(--card,#fff)' });
 css(cv, 560, 340); var ctx = scritte(cv), qn = 0, qa = null;
 var ALL = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2]];
 function key(a) { return a[0] + ',' + a[1]; }
 function draw() {
  var W = cv.width, H = cv.height, m = { l: 48, r: 12, t: 12, b: 34 }, list = ALL.filter(function (a) { return sel[key(a)]; }), xm = 1, ym = 0, i, k, col = fv(el);
  list.forEach(function (a) { xm = Math.max(xm, radius(a[0], a[1], 0.995) / Z); });
  list.forEach(function (a) { for (i = 0; i <= 400; i++) ym = Math.max(ym, P(a[0], a[1], xm * i / 400, Z)); });
  ym *= 1.08; if (ym === 0) ym = 1;
  function X(x) { return m.l + (W - m.l - m.r) * x / xm; } function Y(y) { return H - m.b - (H - m.t - m.b) * y / ym; }
  ctx.clearRect(0, 0, W, H); ctx.strokeStyle = ctx.fillStyle = col; ctx.font = '12px sans-serif'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(m.l, m.t); ctx.lineTo(m.l, H - m.b); ctx.lineTo(W - m.r, H - m.b); ctx.stroke();
  var st = xm > 40 ? 10 : xm > 16 ? 5 : xm > 8 ? 2 : 1;
  for (k = 0; k <= xm; k += st) { ctx.fillText(k, X(k) - 4, H - m.b + 14); }
  ctx.fillText('r (a\u2080' + (Z > 1 ? '; Z=' + Z : '') + ')', W / 2 - 20, H - 6); ctx.fillText('P(r)', 6, 16);
  list.forEach(function (a, j) {
   var c = CURVE[ALL.indexOf(a) % CURVE.length]; ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath();
   for (i = 0; i <= 600; i++) { var r = xm * i / 600, y = P(a[0], a[1], r, Z); if (i) ctx.lineTo(X(r), Y(y)); else ctx.moveTo(X(r), Y(y)); }
   ctx.stroke(); ctx.lineWidth = 1; ctx.setLineDash([5, 4]);
   radialNodes(a[0], a[1], Z).forEach(function (nd) { if (nd < xm) { ctx.beginPath(); ctx.moveTo(X(nd), Y(0)); ctx.lineTo(X(nd), Y(ym * 0.9)); ctx.stroke(); } });
   ctx.setLineDash([]);
  });
  leg.innerHTML = '';
  list.forEach(function (a) {
   var nd = radialNodes(a[0], a[1], Z), c = CURVE[ALL.indexOf(a) % CURVE.length];
   leg.appendChild(h('div', { style: 'color:' + c, text: a[0] + LET[a[1]] + ': nodi radiali ' + (a[0] - a[1] - 1) + (nd.length ? ' (r = ' + nd.map(fmt).join('; ') + ' a\u2080)' : '') + ', nodi angolari ' + a[1] + ', r\u0305 = ' + fmt(meanR(a[0], a[1]) / Z) + ' a\u2080' }));
  });
 }
 function ui() {
  bar.innerHTML = '';
  [['2s vs 2p', ['2,0', '2,1']], ['3s vs 3p vs 3d', ['3,0', '3,1', '3,2']], ['1s, 2s, 3s', ['1,0', '2,0', '3,0']]].forEach(function (p) {
   bar.appendChild(btn(p[0], function () { sel = {}; p[1].forEach(function (k) { sel[k] = 1; }); ui(); draw(); }));
  });
  bar.appendChild(h('br'));
  ALL.forEach(function (a) { bar.appendChild(btn(a[0] + LET[a[1]], function () { if (sel[key(a)]) delete sel[key(a)]; else sel[key(a)] = 1; ui(); draw(); }, sel[key(a)])); });
  bar.appendChild(h('br'));
  [1, 2, 3].forEach(function (z) { bar.appendChild(btn('Z=' + z, function () { Z = z; ui(); draw(); }, Z === z)); });
 }
 function quiz() {
  q.innerHTML = ''; var a = ALL[Math.floor(Math.random() * ALL.length)], truth = radialNodes(a[0], a[1], 1).length; qn++;
  var id = 'atlas-b1-radiale-' + qn;
  q.appendChild(h('div', { text: 'Quanti nodi radiali (r>0, r finito) ha l\u2019orbitale ' + a[0] + LET[a[1]] + '?', style: 'margin-bottom:6px' }));
  var fb = h('div', { style: 'margin-top:6px' }), done = false;
  [0, 1, 2].forEach(function (v) {
   q.appendChild(btn(String(v), function () {
    if (done) return; done = true; var ok = v === truth;
    fb.style.color = ok ? 'var(--ok,#1f9d55)' : 'var(--rv,#e5484d)'; fb.textContent = ok ? 'Giusto.' : 'Sbagliato: n\u2212l\u22121 d\u00E0 ' + truth + ' per ' + a[0] + LET[a[1]] + '.';
    if (opts && typeof opts.onResult === 'function') opts.onResult(id, ok);
   }));
  });
  q.appendChild(fb); q.appendChild(btn('Nuovo quesito', quiz));
 }
 el.appendChild(bar); el.appendChild(cv); el.appendChild(leg);
 el.appendChild(h('div', { style: 'font-size:.85em;color:var(--mu,#666)', text: 'Atomo idrogenoide: un solo elettrone, Z_eff = Z (1 salvo selezione). P(r)=r\u00B2R(r)\u00B2, area = 1. Tratteggio: nodi radiali. Z\u003E1: P_Z(r)=Z\u00B7P(Zr), nodi a r/Z.' }));
 el.appendChild(q); ui(); draw(); quiz();
}


var cfgCount = 0, qnCount = 0;
function mkSel(list, val, fn, dis) {
 var s = h('select', { style: 'padding:6px;margin:3px;border-radius:8px;border:1px solid var(--bd,#888);background:var(--card,#fff);color:var(--tx,#111);font:inherit' });
 list.forEach(function (o) { s.appendChild(h('option', { value: o[0], text: o[1] })); });
 s.value = val; s.disabled = !!dis; s.onchange = function () { fn(+s.value); }; return s;
}
var BOXTXT = ['', '\u2191', '\u2193', '\u2191\u2193', '\u2191\u2191', '\u2193\u2193'];
function toolConfig(el, opts) {
 var mode = 'free', Z = 8, q = 0, boxes = emptyBoxes(), reported = false, solShown = false, exId = null, st = null;
 var modeBar = h('div'), selBox = h('div'), info = h('div', { style: 'font-weight:600;margin:4px 0' }), rows = h('div'), act = h('div'), out = h('div', { style: 'margin:8px 0' }), prop = h('div', { style: 'margin:6px 0;font-size:.95em' }), stBox = h('div');
 function nE() { return Z - q; }
 function say(txt, color) { out.textContent = txt; out.style.color = color || 'var(--tx,#111)'; }
 function report(ok) { if (opts && typeof opts.onResult === 'function') opts.onResult(exId, ok); }
 function showProps(o, unp) {
  prop.innerHTML = '';
  [['Configurazione completa', cfgStr(o)], ['Configurazione abbreviata', abbrev(o)], ['Elettroni spaiati', unp], ['Magnetismo', unp > 0 ? 'paramagnetica' : 'diamagnetica'], ['Elettroni di valenza', valText(Z, o)]].forEach(function (p) {
   prop.appendChild(h('div', { text: p[0] + ': ' + p[1] }));
  });
  prop.appendChild(h('div', { style: 'color:var(--mu,#666);font-size:.85em', text: 'Valenza: gruppi principali = elettroni del guscio n del periodo dell\u2019elemento; metalli di transizione 3d: si indicano sia i soli 4s sia 4s + 3d (nei metalli di transizione gli (n\u22121)d possono essere inclusi).' }));
 }
 function renderRows() {
  rows.innerHTML = ''; var cnt = h('div', { style: 'color:var(--mu,#666);margin:4px 0' });
  var list = ORDER.slice(0, nE() > 36 ? 11 : 8);
  list.forEach(function (p) {
   var k = skey(p[0], p[1]), row = h('div', { style: 'display:flex;align-items:center;margin:3px 0' }); row.appendChild(h('span', { text: k, style: 'width:36px;font-weight:600' }));
   boxes[k].forEach(function (v, i) {
    var b = h('button', { type: 'button', text: BOXTXT[v] || '\u00A0', style: 'width:52px;height:40px;margin:2px;border-radius:6px;border:2px solid var(--bd,#888);background:var(--card,#fff);color:var(--tx,#111);font:inherit;font-size:1.1em;cursor:pointer' });
    b.onclick = function () { boxes[k][i] = (boxes[k][i] + 1) % 6; b.textContent = BOXTXT[boxes[k][i]] || '\u00A0'; upd(); };
    row.appendChild(b);
   });
   rows.appendChild(row);
  });
  rows.appendChild(cnt); rows._cnt = cnt; upd();
 }
 function upd() { if (rows._cnt) rows._cnt.textContent = 'Elettroni inseriti: ' + total(occFromBoxes(boxes)) + ' / ' + nE() + '  (clic sulla casella: vuota \u2192 \u2191 \u2192 \u2193 \u2192 \u2191\u2193 \u2192 \u2191\u2191 \u2192 \u2193\u2193)'; }
 function reset() { boxes = emptyBoxes(); say(''); prop.innerHTML = ''; renderRows(); }
 function renderSel() {
  selBox.innerHTML = '';
  var zl = SYM.map(function (s, i) { return [i + 1, (i + 1) + ' ' + s]; }), ql = [];
  for (var c = -3; c <= 3; c++) if (Z - c >= 1 && plausibleCharge(Z, c)) ql.push([c, c > 0 ? '+' + c : String(c)]);
  var lock = mode === 'exo';
  selBox.appendChild(h('span', { text: 'Elemento ' })); selBox.appendChild(mkSel(zl, Z, function (v) { Z = v; if (Z - q < 1 || !plausibleCharge(Z, q)) q = 0; renderSel(); reset(); }, lock));
  selBox.appendChild(h('span', { text: ' Carica ' })); selBox.appendChild(mkSel(ql, q, function (v) { q = v; renderSel(); reset(); }, lock));
  info.textContent = 'Specie: ' + symLabel(Z, q) + ' \u2014 elettroni da sistemare: ' + nE();
 }
 function verify() {
  var r = checkBoxes(Z, q, boxes), ok = r.kind === 'GROUND', o;
  say(r.msg + (r.kind === 'N' ? ' (inseriti ' + total(occFromBoxes(boxes)) + ' su ' + nE() + ')' : ''), r.kind === 'GROUND' ? 'var(--ok,#1f9d55)' : r.kind === 'EXCITED' ? 'var(--ac,#2f6fed)' : 'var(--rv,#e5484d)');
  prop.innerHTML = '';
  if (r.kind === 'GROUND' || r.kind === 'EXCITED') { o = occFromBoxes(boxes); showProps(o, unpairedBoxes(boxes)); }
  if (mode === 'exo' && !reported && !solShown) { reported = true; report(ok); }
 }
 function solution() {
  var o = ionOcc(Z, q); if (!o) { say('Nessuna configurazione disponibile.'); return; }
  solShown = true; boxes = boxesFromOcc(o); renderRows(); say('Soluzione (stato fondamentale).'); showProps(o, unpairedOcc(o));
 }
 function newEx() {
  var p = genEsercizio(Math.random); Z = p[0]; q = p[1]; reported = false; solShown = false; cfgCount++; exId = 'atlas-b1-config-' + cfgCount; renderSel(); reset();
  info.textContent = 'Esercizio: costruisci la configurazione di ' + symLabel(Z, q) + ' (' + nE() + ' elettroni).';
 }
 function newStato() {
  st = genStato(Math.random); cfgCount++; var id = 'atlas-b1-config-' + cfgCount, done = false;
  stBox.innerHTML = '';
  stBox.appendChild(h('div', { style: 'font-size:1.15em;margin:8px 0', text: 'Z = ' + st.Z + ' (' + SYM[st.Z - 1] + ')   configurazione:  ' + st.str }));
  var fb = h('div', { style: 'margin:6px 0' });
  Object.keys(STATI).forEach(function (k) {
   stBox.appendChild(btn(STATI[k], function () {
    if (done) return; done = true; var ok = k === st.answer;
    fb.style.color = ok ? 'var(--ok,#1f9d55)' : 'var(--rv,#e5484d)'; fb.textContent = ok ? 'Giusto.' : 'Sbagliato: la risposta corretta \u00E8 \u201C' + STATI[st.answer] + '\u201D.';
    if (opts && typeof opts.onResult === 'function') opts.onResult(id, ok);
   }));
  });
  stBox.appendChild(fb); stBox.appendChild(h('br')); stBox.appendChild(btn('Nuova configurazione', newStato));
 }
 function setMode(m) {
  mode = m; modeBar.innerHTML = '';
  [['free', 'Costruttore libero'], ['exo', 'Esercizio'], ['stato', 'Stato?']].forEach(function (x) { modeBar.appendChild(btn(x[1], function () { setMode(x[0]); }, x[0] === m)); });
  var build = m !== 'stato'; selBox.style.display = info.style.display = rows.style.display = act.style.display = out.style.display = prop.style.display = build ? '' : 'none'; stBox.style.display = build ? 'none' : '';
  if (m === 'exo') newEx(); else if (m === 'free') { renderSel(); reset(); } else newStato();
  act.innerHTML = ''; if (m === 'exo') act.appendChild(btn('Nuovo esercizio', newEx));
  act.appendChild(btn('Verifica', verify, true)); act.appendChild(btn('Mostra soluzione', solution)); act.appendChild(btn('Azzera', reset));
 }
 [modeBar, selBox, info, rows, act, out, prop, stBox].forEach(function (x) { el.appendChild(x); });
 el.appendChild(h('div', { style: 'font-size:.85em;color:var(--mu,#666)', text: 'Stato fondamentale: ordine di Madelung; eccezioni per Z\u226436 solo Cr e Cu (NIST ASD). Cationi: si tolgono prima gli elettroni del guscio n pi\u00F9 alto; anioni: Aufbau con Z invariato. Il verdetto di Hund vale entro il sottoguscio. La regola dei cationi \u00E8 quella del corso: per alcuni ioni reali (es. Ni+) lo stato fondamentale sperimentale pu\u00F2 differire. Anioni: solo fino alla configurazione del gas nobile successivo.' }));
 setMode('free');
}

function toolQN(el, opts) {
 var inp = {}, out = h('div', { style: 'margin:8px 0;font-weight:600' }), row = h('div'), ex = h('div', { style: 'margin-top:12px;padding:10px;border:1px solid var(--bd,#888);border-radius:10px;background:var(--card,#fff)' });
 ['n', 'l', 'ml', 'ms (opz.)'].forEach(function (p) {
  inp[p] = h('input', { type: 'text', placeholder: p, size: 7, autocapitalize: 'off', autocomplete: 'off', style: 'padding:8px;margin:3px;width:78px;border-radius:8px;border:1px solid var(--bd,#888);background:var(--card,#fff);color:var(--tx,#111);font:inherit' }); row.appendChild(inp[p]);
 });
 function check() {
  var r = validateQN(inp['n'].value, inp['l'].value, inp['ml'].value, inp['ms (opz.)'].value);
  out.style.color = r.ok ? 'var(--ok,#1f9d55)' : 'var(--rv,#e5484d)'; out.textContent = r.msg;
  if (r.ok) out.textContent += ' Orbitali nel sottoguscio: ' + r.orbSub + '.';
 }
 function randomTriple() {
  var g = genQN('ammessa', Math.random), m = /\((.*)\)/.exec(g.text)[1].split(',').map(function (x) { return x.trim(); });
  inp['n'].value = m[0]; inp['l'].value = m[1]; inp['ml'].value = m[2]; inp['ms (opz.)'].value = m[3] || ''; out.textContent = 'Decidi se \u00E8 ammessa, poi premi Verifica.'; out.style.color = 'var(--mu,#666)';
 }
 function newEx(type) {
  ex.innerHTML = ''; var g = genQN(type, Math.random), done = false; qnCount++; var id = 'atlas-b1-qn-' + qnCount, fb = h('div', { style: 'margin-top:6px' });
  function res(ok, shown) { if (done) return; done = true; fb.style.color = ok ? 'var(--ok,#1f9d55)' : 'var(--rv,#e5484d)'; fb.textContent = ok ? 'Giusto.' : 'Sbagliato: ' + shown; if (opts && typeof opts.onResult === 'function') opts.onResult(id, ok); }
  ex.appendChild(h('div', { text: g.text, style: 'margin-bottom:6px' }));
  if (type === 'ammessa') {
   ex.appendChild(btn('Ammessa', function () { res(g.answer === true, 'risposta: ' + (g.answer ? 'ammessa' : 'non ammessa')); }));
   ex.appendChild(btn('Non ammessa', function () { res(g.answer === false, 'risposta: ' + (g.answer ? 'ammessa' : 'non ammessa')); }));
  } else {
   var a = h('input', { type: 'text', inputmode: 'numeric', size: 5, style: 'padding:8px;margin:3px;width:80px;border-radius:8px;border:1px solid var(--bd,#888);background:var(--card,#fff);color:var(--tx,#111);font:inherit' });
   ex.appendChild(a); ex.appendChild(btn('Verifica', function () { res(parseInt0(a.value) === g.answer, 'risposta: ' + g.answer); }));
  }
  ex.appendChild(fb);
 }
 el.appendChild(row); el.appendChild(btn('Verifica', check, true)); el.appendChild(btn('Terna a caso', randomTriple)); el.appendChild(out);
 el.appendChild(h('div', { style: 'font-size:.85em;color:var(--mu,#666)', text: 'Vincoli: n intero \u2265 1; 0 \u2264 l \u2264 n\u22121; |ml| \u2264 l; ms = \u00B11/2. Lascia ms vuoto per una terna orbitale.' }));
 var tb = h('div', { style: 'margin-top:10px' }); el.appendChild(tb); tb.appendChild(h('span', { text: 'Esercizi: ' }));
 [['ammessa', 'Ammessa?'], ['max', 'Max elettroni'], ['orb', 'Quanti orbitali']].forEach(function (x) { tb.appendChild(btn(x[1], function () { newEx(x[0]); })); });
 el.appendChild(ex); newEx('ammessa');
}


/* ============ TAPPA C: dati, tavola periodica, mole ============ */
/* ---- DATASET (Z = 1..54; null = n.d.) ----
 * IE1 (eV): NIST Atomic Spectra Database / CRC Handbook of Chemistry and Physics, energia di prima ionizzazione dell'atomo neutro gassoso. 1 eV = 96,485 kJ/mol.
 * Elettronegatività: scala di Pauling (CRC Handbook), adimensionale. He, Ne, Ar: non definita (n.d.). Kr 3,00 e Xe 2,6 sono tabulati nel CRC.
 * Raggi atomici: UN solo tipo = raggio COVALENTE di Cordero et al., Dalton Trans. 2008, 2832 (pm, legame singolo; C sp3; Mn/Fe/Co spin basso).
 *   Gas nobili: n.d. (non formano legami covalenti in condizioni ordinarie: il raggio covalente non e confrontabile).
 * Raggi ionici: Shannon, Acta Cryst. A32 (1976) 751, raggi "effective ionic radii" in pm, numero di coordinazione 6; ECCEZIONE: N3- esiste in
 *   Shannon solo con CN 4 (146 pm). L'ordine N3- > O2- resta valido anche a CN diversi.
 * AE (eV): CRC Handbook / compilazione di letteratura (Hotop & Lineberger; Andersen et al.), energia rilasciata nell'aggiunta di un elettrone
 *   (AE>0 = anione stabile). I valori negativi o "stimati" (He, Be, N, Ne, Mg, Mn, Zn, Ar, Kr, Cd, Xe, Tc) NON sono misure: sono stime di letteratura, esclusi dai confronti.
 * Masse atomiche: pesi atomici standard IUPAC (edizione 2007-2009, come riportati nel CRC Handbook), valori convenzionali; Tc: nessun isotopo stabile, n.d. */
var NAME54 = 'Idrogeno Elio Litio Berillio Boro Carbonio Azoto Ossigeno Fluoro Neon Sodio Magnesio Alluminio Silicio Fosforo Zolfo Cloro Argon Potassio Calcio Scandio Titanio Vanadio Cromo Manganese Ferro Cobalto Nichel Rame Zinco Gallio Germanio Arsenico Selenio Bromo Kripton Rubidio Stronzio Ittrio Zirconio Niobio Molibdeno Tecnezio Rutenio Rodio Palladio Argento Cadmio Indio Stagno Antimonio Tellurio Iodio Xeno'.split(' ');
var SYM54 = SYM.concat('Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe'.split(' '));
var IE1 = [13.5984, 24.5874, 5.3917, 9.3227, 8.2980, 11.2603, 14.5341, 13.6181, 17.4228, 21.5645, 5.1391, 7.6462, 5.9858, 8.1517, 10.4867, 10.3600, 12.9676, 15.7596,
 4.3407, 6.1132, 6.5615, 6.8281, 6.7462, 6.7665, 7.4340, 7.9025, 7.8810, 7.6398, 7.7264, 9.3942, 5.9993, 7.8994, 9.7886, 9.7524, 11.8138, 13.9996,
 4.1771, 5.6949, 6.2173, 6.6339, 6.7589, 7.0924, 7.28, 7.3605, 7.4589, 8.3369, 7.5762, 8.9938, 5.7864, 7.3439, 8.6084, 9.0096, 10.4513, 12.1298];
var ENP = [2.20, null, 0.98, 1.57, 2.04, 2.55, 3.04, 3.44, 3.98, null, 0.93, 1.31, 1.61, 1.90, 2.19, 2.58, 3.16, null,
 0.82, 1.00, 1.36, 1.54, 1.63, 1.66, 1.55, 1.83, 1.88, 1.91, 1.90, 1.65, 1.81, 2.01, 2.18, 2.55, 2.96, 3.00,
 0.82, 0.95, 1.22, 1.33, 1.6, 2.16, 1.9, 2.2, 2.28, 2.20, 1.93, 1.69, 1.78, 1.96, 2.05, 2.1, 2.66, 2.6];
var RCOV = [31, null, 128, 96, 84, 76, 71, 66, 57, null, 166, 141, 121, 111, 107, 105, 102, null,
 203, 176, 170, 160, 153, 139, 139, 132, 126, 124, 132, 122, 122, 120, 119, 120, 120, null,
 220, 195, 190, 175, 164, 154, 147, 146, 142, 139, 145, 144, 142, 139, 139, 138, 139, null];
var AEV = [0.754195, -0.5, 0.618049, -0.5, 0.279723, 1.2621226, -0.07, 1.46111297, 3.4011898, -1.2, 0.547926, -0.4, 0.43283, 1.3895212, 0.746609, 2.0771042, 3.612725, -1.0,
 0.501459, 0.02455, 0.17938, 0.07554, 0.52766, 0.675928, -0.5, 0.153236, 0.662255, 1.15716, 1.23578, -0.6, 0.301166, 1.2326764, 0.804486, 2.020667, 3.363588, -1.0,
 0.485916, 0.05206, 0.31129, 0.43328, 0.9174, 0.74723, 0.55, 1.04627, 1.14289, 0.56214, 1.30447, -0.7, 0.38392, 1.11207, 1.047401, 1.970875, 3.0590465, -0.8];
var AE_EST = { 2: 1, 4: 1, 7: 1, 10: 1, 12: 1, 18: 1, 25: 1, 30: 1, 36: 1, 43: 1, 48: 1, 54: 1 };
var MASS54 = [1.00794, 4.002602, 6.941, 9.012182, 10.811, 12.0107, 14.0067, 15.9994, 18.9984032, 20.1797, 22.98976928, 24.3050, 26.9815386, 28.0855, 30.973762, 32.065, 35.453, 39.948,
 39.0983, 40.078, 44.955912, 47.867, 50.9415, 51.9961, 54.938045, 55.845, 58.933195, 58.6934, 63.546, 65.38, 69.723, 72.64, 74.92160, 78.96, 79.904, 83.798,
 85.4678, 87.62, 88.90585, 91.224, 92.90638, 95.96, null, 101.07, 102.90550, 106.42, 107.8682, 112.411, 114.818, 118.710, 121.760, 127.60, 126.90447, 131.293];
var MASS_EXTRA = { Cs: 132.9054519, Ba: 137.327, W: 183.84, Pt: 195.084, Au: 196.966569, Hg: 200.59, Tl: 204.3833, Pb: 207.2, Bi: 208.98040 };
var NA = 6.02214076e23, U_G = 1.66053906660e-24, EV_KJ = 96.485;
var EXC54 = { 41: { '4d': 4, '5s': 1 }, 42: { '4d': 5, '5s': 1 }, 44: { '4d': 7, '5s': 1 }, 45: { '4d': 8, '5s': 1 }, 46: { '4d': 10, '5s': 0 }, 47: { '4d': 10, '5s': 1 } }; /* NIST ASD ground levels */
var ISO = [
 { n: 10, ions: [['N3-', 7, -3, 146], ['O2-', 8, -2, 140], ['F-', 9, -1, 133], ['Na+', 11, 1, 102], ['Mg2+', 12, 2, 72], ['Al3+', 13, 3, 53.5]] },
 { n: 18, ions: [['S2-', 16, -2, 184], ['Cl-', 17, -1, 181], ['K+', 19, 1, 138], ['Ca2+', 20, 2, 100], ['Sc3+', 21, 3, 74.5]] },
 { n: 36, ions: [['Se2-', 34, -2, 198], ['Br-', 35, -1, 196], ['Rb+', 37, 1, 152], ['Sr2+', 38, 2, 118], ['Y3+', 39, 3, 90.0]] }
];
function periodOf(Z) { return Z <= 2 ? 1 : Z <= 10 ? 2 : Z <= 18 ? 3 : Z <= 36 ? 4 : 5; }
function groupOf(Z) {
 if (Z === 1) return 1; if (Z === 2) return 18;
 var p = periodOf(Z), k = Z - [0, 0, 2, 10, 18, 36][p];
 return p <= 3 ? (k <= 2 ? k : k + 10) : k;
}
function blockOf(Z) { var g = groupOf(Z); return g <= 2 ? 's' : g <= 12 ? 'd' : 'p'; }
function groundNeutral54(Z) {
 var o = groundNeutral(Z), k;
 if (EXC54[Z]) { for (k in EXC54[Z]) { o[k] = EXC54[Z][k]; if (!o[k]) delete o[k]; } }
 return o;
}
var PROPS = {
 raggio: { label: 'Raggio covalente', unit: 'pm', arr: RCOV, src: 'Cordero et al. 2008 (raggio covalente, legame singolo)' },
 ie: { label: 'IE1', unit: 'eV', arr: IE1, src: 'NIST ASD / CRC Handbook' },
 ae: { label: 'Affinit\u00E0 elettronica', unit: 'eV', arr: AEV, src: 'CRC Handbook / letteratura (Hotop-Lineberger, Andersen)' },
 en: { label: 'Elettronegativit\u00E0 (Pauling)', unit: '', arr: ENP, src: 'scala di Pauling, CRC Handbook' }
};
function propVal(id, Z) { var v = PROPS[id].arr[Z - 1]; if (id === 'ae' && AE_EST[Z]) return null; return v === undefined ? null : v; }
var RS = {
 ZEFF: 'Carica nucleare efficace maggiore (stesso guscio, pi\u00F9 protoni poco schermati)',
 DIST: 'Distanza media degli elettroni di valenza dal nucleo (numero di gusci)',
 PEN: 'Penetrazione e schermo: l\u2019orbitale p \u00E8 meno penetrante e pi\u00F9 schermato dell\u2019orbitale s',
 REP: 'Repulsione fra gli elettroni accoppiati nello stesso orbitale p',
 MASS: 'Massa atomica maggiore',
 NEUT: 'Numero di neutroni nel nucleo'
};
function compareInfo(prop, a, b) {
 var va, vb, pa, pb, ga, gb, rel, hi, lo, expHi, right, down, gs;
 if (a === b) return { ok: false, why: 'Scegli due elementi diversi.' };
 va = propVal(prop, a); vb = propVal(prop, b);
 if (va === null || vb === null) return { ok: false, why: 'Dato n.d. per uno dei due: escluso dal confronto.' };
 if (va === vb) return { ok: false, why: 'Valori uguali nella tabella: confronto non significativo.' };
 if (blockOf(a) === 'd' || blockOf(b) === 'd') return { ok: false, why: 'Confronti solo fra elementi dei blocchi s e p (nel blocco d gli andamenti sono irregolari).' };
 pa = periodOf(a); pb = periodOf(b); ga = groupOf(a); gb = groupOf(b);
 rel = pa === pb ? 'period' : ga === gb ? 'group' : null;
 if (!rel) return { ok: false, why: 'Scegli due elementi dello stesso periodo o dello stesso gruppo.' };
 hi = va > vb ? a : b; lo = hi === a ? b : a;
 if (rel === 'period') { right = ga > gb ? a : b; expHi = prop === 'raggio' ? (right === a ? b : a) : right; }
 else { down = pa > pb ? a : b; expHi = prop === 'raggio' ? down : (down === a ? b : a); }
 if (hi === expHi) return { ok: true, hi: hi, lo: lo, rel: rel, reason: rel === 'period' ? 'ZEFF' : 'DIST' };
 if (prop === 'ie' && rel === 'period' && pa <= 3) {
  gs = [ga, gb].sort(function (x, y) { return x - y; });
  if (gs[0] === 2 && gs[1] === 13) return { ok: true, hi: hi, lo: lo, rel: rel, reason: 'PEN' };
  if (gs[0] === 15 && gs[1] === 16) return { ok: true, hi: hi, lo: lo, rel: rel, reason: 'REP' };
 }
 return { ok: false, why: 'Eccezione non trattata in questa modalit\u00E0.' };
}
function shuffle(a, rng) { var i, j, t; a = a.slice(); for (i = a.length - 1; i > 0; i--) { j = Math.floor(rng() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function reasonOptions(correct, rng) {
 var others = shuffle(Object.keys(RS).filter(function (k) { return k !== correct; }), rng).slice(0, 3);
 return shuffle([correct].concat(others), rng).map(function (k) { return { id: k, text: RS[k] }; });
}
function randomPair(rng) {
 var props = ['ie', 'en', 'raggio'], t, p, a, b, ci;
 for (t = 0; t < 2000; t++) { p = props[Math.floor(rng() * 3)]; a = 1 + Math.floor(rng() * 54); b = 1 + Math.floor(rng() * 54); ci = compareInfo(p, a, b); if (ci.ok) return { prop: p, a: a, b: b, info: ci }; }
 return { prop: 'ie', a: 12, b: 13, info: compareInfo('ie', 12, 13) };
}
/* ---- mole ---- */
function atomicMass(sym) { var i = SYM54.indexOf(sym); if (i >= 0) return MASS54[i]; return MASS_EXTRA.hasOwnProperty(sym) ? MASS_EXTRA[sym] : undefined; }
function validSym(sym) { return SYM54.indexOf(sym) >= 0 || MASS_EXTRA.hasOwnProperty(sym); }
function parseGroup(s, nomult) {
 var stack = [{ m: {}, o: [], br: '' }], i = 0, c, m, sym, num, top, mult, d, k;
 function add(dst, src, f) { src.o.forEach(function (e) { if (!(e in dst.m)) { dst.m[e] = 0; dst.o.push(e); } dst.m[e] += src.m[e] * f; }); }
 function readNum() { var j = i; while (j < s.length && /\d/.test(s.charAt(j))) j++; if (j === i) return 1; var v = parseInt(s.slice(i, j), 10); i = j; return v; }
 while (i < s.length) {
  c = s.charAt(i);
  if (c === '(' || c === '[') { stack.push({ m: {}, o: [], br: c }); i++; }
  else if (c === ')' || c === ']') {
   if (stack.length < 2) return { error: 'Parentesi chiusa senza apertura.' };
   top = stack[stack.length - 1];
   if ((c === ')' && top.br !== '(') || (c === ']' && top.br !== '[')) return { error: 'Parentesi non corrispondenti.' };
   stack.pop(); i++; d = i; mult = readNum(); if (i > d && mult === 0) return { error: 'Un pedice non pu\u00F2 essere 0.' };
   add(stack[stack.length - 1], top, nomult ? 1 : mult);
  } else if (/[A-Z]/.test(c)) {
   sym = c; i++; if (i < s.length && /[a-z]/.test(s.charAt(i))) { sym += s.charAt(i); i++; }
   if (!validSym(sym)) return { error: 'Simbolo non valido: \u201C' + sym + '\u201D (elementi fino a Z=54, pi\u00F9 Cs, Ba, W, Pt, Au, Hg, Tl, Pb, Bi).' };
   d = i; num = readNum(); if (i > d && num === 0) return { error: 'Un pedice non pu\u00F2 essere 0.' };
   top = stack[stack.length - 1]; if (!(sym in top.m)) { top.m[sym] = 0; top.o.push(sym); } top.m[sym] += num;
  } else if (/[a-z]/.test(c)) return { error: 'Simbolo non valido: \u201C' + c + '\u201D (i simboli iniziano con la maiuscola).' };
  else if (/\d/.test(c)) return { error: 'Numero nel posto sbagliato: \u201C' + c + '\u201D (i pedici seguono un simbolo o una parentesi).' };
  else return { error: 'Carattere non valido: \u201C' + c + '\u201D.' };
 }
 if (stack.length > 1) return { error: 'Parentesi non chiusa.' };
 if (!stack[0].o.length) return { error: 'Formula vuota.' };
 return { m: stack[0].m, o: stack[0].o };
}
function parseFormula(str, nomult) {
 var s = String(str).replace(/\s+/g, '').replace(/[\u00B7\u2022*]/g, '.'), parts, i, p, m, coef, r, tot = { m: {}, o: [] }, k;
 if (!s) return { error: 'Inserisci una formula.' };
 parts = s.split('.');
 for (i = 0; i < parts.length; i++) {
  p = parts[i]; if (!p) return { error: 'Idrato mal scritto: manca la formula dopo il punto.' };
  m = /^(\d+)(.+)$/.exec(p); coef = 1; if (m) { coef = nomult ? 1 : parseInt(m[1], 10); p = m[2]; }
  r = parseGroup(p, nomult); if (r.error) return { error: r.error };
  r.o.forEach(function (e) { if (!(e in tot.m)) { tot.m[e] = 0; tot.o.push(e); } tot.m[e] += r.m[e] * coef; });
 }
 return { counts: tot.m, order: tot.o };
}
function molCalc(formula, g) {
 var pf = parseFormula(formula), M = 0, S = 0, per = [], i, e, A, n, m, nom;
 if (pf.error) return { error: pf.error };
 for (i = 0; i < pf.order.length; i++) { e = pf.order[i]; A = atomicMass(e); if (A === null || A === undefined) return { error: 'Massa atomica non disponibile per ' + e + '.' }; M += pf.counts[e] * A; S += pf.counts[e]; per.push({ sym: e, count: pf.counts[e], A: A }); }
 if (g.kind === 'mass') { m = g.value; n = m / M; }
 else if (g.kind === 'mol') { n = g.value; m = n * M; }
 else if (g.kind === 'part') { n = g.value / NA; m = n * M; }
 else { m = g.density * g.value * 1000; n = m / M; }
 per.forEach(function (x) { x.nEl = n * x.count; x.NEl = n * x.count * NA; x.massEl = n * x.count * x.A; x.pct = 100 * x.count * x.A / M; });
 return { M: M, S: S, per: per, n: n, mass: m, N: n * NA, nAtoms: n * S, NAtoms: n * S * NA, volumeL: g.kind === 'vol' ? g.value : null };
}
function roundSf(x, sf) { if (!x) return 0; var p = Math.pow(10, Math.floor(Math.log10(Math.abs(x))) - sf + 1); return Math.round(x / p) * p; }
function fmtNum(x, sf) {
 if (x === 0) return '0'; var r = Number(x.toPrecision(sf)), e = Math.floor(Math.log10(Math.abs(r)) + 1e-12);
 if (e >= 5 || e <= -4 || e >= sf) return (r / Math.pow(10, e)).toFixed(sf - 1).replace('.', ',') + '\u00B710^' + e;
 return r.toFixed(Math.max(0, sf - 1 - e)).replace('.', ',');
}
function parseNum(str) {
 var s = String(str).trim().replace(/\u2212/g, '-').replace(/\s+/g, '').replace(/,/g, '.'), m = /^([+-]?(?:\d+\.?\d*|\.\d+))(?:(?:[\u00B7x\u00D7*]10\^?|e)([+-]?\d+))?$/i.exec(s);
 if (!m) return NaN; return parseFloat(m[1]) * (m[2] ? Math.pow(10, parseInt(m[2], 10)) : 1);
}
function sigfigs(str) {
 var s = String(str).trim().replace(',', '.'), m = /^[+-]?(\d*\.?\d*)/.exec(s), d, dot;
 if (!m || !m[1]) return 3; dot = m[1].indexOf('.') >= 0; d = m[1].replace('.', '').replace(/^0+/, '');
 return Math.max(1, d.length);
}
var MOL_POOL = ['H2O', 'CO2', 'NH3', 'NaCl', 'CaCO3', 'Al2(SO4)3', 'Ca(OH)2', '(NH4)2SO4', 'Fe2(SO4)3', 'Pb(NO3)2', 'CuSO4.5H2O', 'Mg3(PO4)2', 'C6H12O6', 'C2H6O', 'H2SO4', 'KMnO4', 'NH4Cl', 'Na2CO3', 'Ca3(PO4)2', 'Fe(OH)3', 'AgNO3', 'C3H8', 'HNO3', 'O2', 'N2', 'Cl2', 'Al(NO3)3', 'K4[Fe(CN)6]', 'Na2SO4.10H2O'];
var LIQ = [['C2H6O', 0.789, 'etanolo'], ['CH4O', 0.792, 'metanolo'], ['C3H6O', 0.791, 'acetone'], ['C6H6', 0.876, 'benzene'], ['H2O', 1.00, 'acqua'], ['CCl4', 1.594, 'tetracloruro di carbonio']];
function genMole(type, rng) {
 var ri = function (a, b) { return a + Math.floor(rng() * (b - a + 1)); }, rnd = function (a, b, sf) { return roundSf(a + (b - a) * rng(), sf); };
 var f, pf, M, S, msum1, ex, els, el, val, sf, ans, text, unit, cands = [], spec, cnt, cnt1, A, lq, V, rho;
 function pick() { f = MOL_POOL[ri(0, MOL_POOL.length - 1)]; pf = parseFormula(f); M = 0; S = 0; msum1 = 0; pf.order.forEach(function (e) { M += pf.counts[e] * atomicMass(e); S += pf.counts[e]; msum1 += atomicMass(e); }); }
 var nm = function (x, s) { return fmtNum(x, s); };
 if (type === 1) {
  pick(); val = rnd(1, 300, 3); ans = val / M; unit = 'mol'; sf = 3; text = 'Quante moli sono ' + nm(val, 3) + ' g di ' + f + '?';
  spec = { type: 1, formula: f, kind: 'mass', value: val };
  cands = [{ v: val * M, msg: 'hai moltiplicato per M invece di dividere (n = m/M)' }, { v: val / msum1, msg: 'M calcolata senza i pedici (massa atomica al posto di quella molecolare)' }, { v: ans * S, msg: 'hai dato le moli di atomi invece delle moli di molecole' }];
 } else if (type === 2) {
  pick(); el = pf.order[ri(0, pf.order.length - 1)]; val = rnd(0.1, 5, 2); cnt = pf.counts[el]; cnt1 = parseFormula(f, true).counts[el];
  ans = val * cnt * NA; unit = 'atomi'; sf = 2; text = 'Quanti atomi di ' + el + ' sono contenuti in ' + nm(val, 2) + ' mol di ' + f + '?';
  spec = { type: 2, formula: f, element: el, kind: 'mol', value: val };
  cands = [{ v: val * cnt, msg: 'hai dato le moli di atomi: manca la moltiplicazione per NA' }, { v: val * NA, msg: 'hai dimenticato il numero di atomi per molecola (pedice e fattore fuori parentesi)' }, { v: val * cnt / NA, msg: 'NA al contrario (hai diviso per NA)' }, { v: val * S * NA, msg: 'hai contato gli atomi totali invece di quelli di ' + el }, { v: val * cnt1 * NA, msg: 'fattore fuori parentesi (o coefficiente dell\u2019idrato) non applicato al pedice' }];
 } else if (type === 3) {
  pick(); val = rnd(1, 200, 3); ans = val / M * NA; unit = 'molecole'; sf = 3; text = 'Quante molecole (o unit\u00E0 formula) ci sono in ' + nm(val, 3) + ' g di ' + f + '?';
  spec = { type: 3, formula: f, kind: 'mass', value: val };
  cands = [{ v: val / M, msg: 'hai dato le moli: manca la moltiplicazione per NA' }, { v: val / M / NA, msg: 'NA al contrario (hai diviso per NA)' }, { v: val / M * S * NA, msg: 'hai contato gli atomi invece delle molecole' }, { v: val / msum1 * NA, msg: 'M calcolata senza i pedici' }];
 } else if (type === 4) {
  pick(); el = pf.order[ri(0, pf.order.length - 1)]; cnt = pf.counts[el]; A = atomicMass(el); ans = 100 * cnt * A / M; unit = '%'; sf = 3; text = 'Qual \u00E8 la composizione percentuale in massa di ' + el + ' in ' + f + '?';
  spec = { type: 4, formula: f, element: el };
  cands = [{ v: ans / 100, msg: 'frazione non moltiplicata per 100' }, { v: 100 * A / M, msg: 'pedice (o fattore fuori parentesi) di ' + el + ' non applicato' }, { v: 100 * cnt * A / msum1, msg: 'M calcolata senza i pedici' }, { v: 100 * (M - cnt * A) / M, msg: 'hai calcolato la percentuale del resto del composto' }];
 } else if (type === 5) {
  if (rng() < 0.4) { el = SYM54[ri(0, 53)]; while (atomicMass(el) == null) el = SYM54[ri(0, 53)]; A = atomicMass(el); ans = A / NA; text = 'Qual \u00E8 la massa in grammi di un singolo atomo di ' + el + '?'; spec = { type: 5, formula: el }; M = A; msum1 = A; S = 1; }
  else { pick(); ans = M / NA; text = 'Qual \u00E8 la massa in grammi di una singola molecola (o unit\u00E0 formula) di ' + f + '?'; spec = { type: 5, formula: f }; }
  unit = 'g'; sf = 3;
  cands = [{ v: M, msg: 'hai dato la massa molare (g/mol): manca la divisione per NA' }, { v: M * NA, msg: 'NA al contrario (hai moltiplicato per NA)' }, { v: msum1 / NA, msg: 'massa atomica al posto di quella molecolare (pedici ignorati)' }];
 } else {
  lq = LIQ[ri(0, LIQ.length - 1)]; f = lq[0]; rho = lq[1]; V = [1.00, 0.500, 2.50, 0.250, 1.50][ri(0, 4)]; pf = parseFormula(f); M = 0; pf.order.forEach(function (e) { M += pf.counts[e] * atomicMass(e); });
  ans = rho * V * 1000 / M; unit = 'mol'; sf = 3; text = 'Quante moli sono contenute in ' + nm(V, 3) + ' L di ' + lq[2] + ' (' + f + ', \u03C1 = ' + String(rho).replace('.', ',') + ' g/cm3)?';
  spec = { type: 6, formula: f, kind: 'vol', value: V, density: rho };
  cands = [{ v: rho * V / M, msg: 'litri usati come cm3 (manca il fattore 1000)' }, { v: V * 1000 / M, msg: 'densit\u00E0 dimenticata (m = \u03C1\u00B7V)' }, { v: rho * V * 1000 * M, msg: 'moltiplicato per M invece di dividere' }, { v: rho * V * 1000 / M / 1000, msg: 'massa espressa in kg (1 g = 10^-3 kg) usata con M in g/mol' }];
 }
 return { type: type, text: text, answer: ans, sf: sf, unit: unit, spec: spec, cands: cands };
}
function checkMole(ex, txt) {
 var u = parseNum(txt), ok, c, i, hint = '', corr = fmtNum(ex.answer, ex.sf) + (ex.unit ? ' ' + ex.unit : '');
 if (isNaN(u)) return { ok: false, bad: true, msg: 'Numero non riconosciuto (esempi: 17,1  1.8e24  1,8\u00B710^24).' };
 ok = Math.abs(u - ex.answer) / Math.abs(ex.answer) <= 0.01 || Math.abs(roundSf(u, ex.sf) - roundSf(ex.answer, ex.sf)) <= 1e-9 * Math.abs(ex.answer);
 if (ok) return { ok: true, msg: 'Giusto: ' + corr + '.' };
 for (i = 0; i < ex.cands.length; i++) { c = ex.cands[i]; if (c.v && isFinite(c.v) && Math.abs(u - c.v) / Math.abs(c.v) <= 0.03) { hint = 'Possibile errore: ' + c.msg + '. '; break; } }
 if (!hint && ex.sf >= 2 && Math.abs(u - roundSf(ex.answer, 1)) <= 1e-9 * Math.abs(u) && roundSf(ex.answer, 1) !== roundSf(ex.answer, ex.sf)) hint = 'Possibile errore: arrotondato troppo (servono ' + ex.sf + ' cifre significative). ';
 return { ok: false, msg: hint + 'Valore corretto: ' + corr + '.' };
}

/* ---- UI Tappa C ---- */
var tavCount = 0, moleCount = 0;
var ARR = {
 raggio: { period: ['left', 'Z_eff cresce (stesso guscio): gli elettroni sono tirati di pi\u00F9 \u2192 raggio minore'], group: ['down', 'pi\u00F9 gusci, distanza maggiore \u2192 raggio maggiore'] },
 ie: { period: ['right', 'Z_eff cresce, distanza simile \u2192 IE1 maggiore (eccezioni: 2/13 e 15/16)'], group: ['up', 'distanza cresce, Z_eff simile \u2192 IE1 minore scendendo'] },
 en: { period: ['right', 'Z_eff cresce, distanza simile \u2192 elettronegativit\u00E0 maggiore'], group: ['up', 'distanza cresce \u2192 elettronegativit\u00E0 minore scendendo'] },
 ae: { period: ['right', 'Z_eff cresce \u2192 AE tende a crescere (andamento irregolare)'], group: ['up', 'nessun andamento regolare (distanza e repulsione si compensano)'] }
};
var GLYPH = { left: '\u2190', right: '\u2192', up: '\u2191', down: '\u2193' };
function propText(id, Z) {
 var v = PROPS[id].arr[Z - 1], u = PROPS[id].unit, t;
 if (v === null || v === undefined) return 'n.d.';
 if (id === 'ie') return fmtNum(v, 5) + ' eV = ' + fmtNum(v * EV_KJ, 4) + ' kJ/mol';
 if (id === 'ae') { t = fmtNum(Math.abs(v), 4).replace(/^/, v < 0 ? '\u2212' : '') + ' eV'; return AE_EST[Z] ? t + ' (stima di letteratura, anione non legato o non misurato: esclusa dai confronti)' : t; }
 if (id === 'raggio') return v + ' pm';
 return String(v).replace('.', ',');
}
function toolTavola(el, opts) {
 var mode = 'tavola', prop = 'blocco', selZ = null, body = h('div'), modeBar = h('div');
 function report(id, ok) { if (opts && typeof opts.onResult === 'function') opts.onResult(id, ok); }
 el.appendChild(h('div', { style: 'font-size:.85em;color:var(--mu,#666);margin-bottom:6px', text: 'Dataset: IE1 = NIST ASD/CRC (eV); elettronegativit\u00E0 = scala di Pauling (CRC); AE = CRC/letteratura (eV); raggi = covalenti di Cordero 2008 (pm) per gli atomi, ionici di Shannon 1976 (CN 6; N3-: CN 4) per gli ioni. n.d. = dato non definito o non affidabile.' }));
 el.appendChild(modeBar); el.appendChild(body);
 function setMode(m) {
  mode = m; modeBar.innerHTML = '';
  [['tavola', 'Tavola'], ['confronto', 'Confronto'], ['iso', 'Ioni isoelettronici']].forEach(function (x) { modeBar.appendChild(btn(x[1], function () { setMode(x[0]); }, x[0] === m)); });
  body.innerHTML = ''; if (m === 'tavola') viewTable(); else if (m === 'confronto') viewCmp(); else viewIso();
 }
 function viewTable() {
  var bar = h('div'), grid = h('div', { style: 'display:grid;grid-template-columns:repeat(18,38px) 34px;grid-auto-rows:42px;gap:2px;margin:6px 0' }), wrap = h('div', { style: 'overflow-x:auto' }), det = h('div', { style: 'margin:6px 0' }), lab = h('div', { style: 'font-size:.9em;margin:4px 0' });
  function draw() {
   bar.innerHTML = ''; grid.innerHTML = ''; lab.innerHTML = '';
   [['blocco', 'Blocco s/p/d'], ['raggio', 'Raggio'], ['ie', 'IE1'], ['ae', 'AE'], ['en', 'Elettroneg.']].forEach(function (x) { bar.appendChild(btn(x[1], function () { prop = x[0]; draw(); showDet(); }, prop === x[0])); });
   var mn = 1e9, mx = -1e9, Z, v;
   if (prop !== 'blocco') for (Z = 1; Z <= 54; Z++) { v = propVal(prop, Z); if (v !== null) { mn = Math.min(mn, v); mx = Math.max(mx, v); } }
   for (Z = 1; Z <= 54; Z++) (function (Z) {
    var bg, fg = '#111', sub = '', t, b = blockOf(Z), c;
    if (prop === 'blocco') { bg = b === 's' ? '#e9a23b' : b === 'p' ? '#4cb08a' : '#7aa2e8'; }
    else { v = propVal(prop, Z); if (v === null) { bg = 'var(--card,#eee)'; fg = 'var(--mu,#888)'; sub = 'n.d.'; } else { t = (v - mn) / (mx - mn); bg = 'hsl(215,70%,' + (94 - 56 * t).toFixed(0) + '%)'; fg = 94 - 56 * t < 53 ? '#fff' : '#000'; sub = prop === 'raggio' ? String(v) : prop === 'ie' ? v.toFixed(1) : prop === 'en' ? String(v) : v.toFixed(2); } }
    c = h('button', { type: 'button', style: 'grid-column:' + groupOf(Z) + ';grid-row:' + periodOf(Z) + ';padding:0;border-radius:5px;cursor:pointer;font:inherit;line-height:1.05;background:' + bg + ';color:' + fg + ';border:' + (selZ === Z ? '3px solid var(--ac,#2f6fed)' : '1px solid var(--bd,#888)') });
    c.appendChild(h('div', { text: SYM54[Z - 1], style: 'font-weight:700;font-size:.95em' })); c.appendChild(h('div', { text: sub, style: 'font-size:13px' }));
    c.onclick = function () { selZ = Z; draw(); showDet(); }; grid.appendChild(c);
   })(Z);
   var A = ARR[prop];
   if (A) {
    var pa = A.period[0], ga = A.group[0];
    var hor = h('div', { style: 'grid-column:1 / span 18;grid-row:6;display:flex;align-items:center;color:var(--ac,#2f6fed);font-size:1.4em;font-weight:700' }, [h('span', { text: pa === 'left' ? GLYPH.left : '' }), h('div', { style: 'flex:1;border-top:3px solid var(--ac,#2f6fed);margin:0 2px' }), h('span', { text: pa === 'right' ? GLYPH.right : '' })]);
    var ver = h('div', { style: 'grid-column:19;grid-row:1 / span 5;display:flex;flex-direction:column;align-items:center;color:var(--ac,#2f6fed);font-size:1.4em;font-weight:700' }, [h('span', { text: ga === 'up' ? GLYPH.up : '' }), h('div', { style: 'flex:1;border-left:3px solid var(--ac,#2f6fed);margin:2px 0' }), h('span', { text: ga === 'down' ? GLYPH.down : '' })]);
    grid.appendChild(hor); grid.appendChild(ver);
    lab.appendChild(h('div', { text: 'Lungo il periodo (' + GLYPH[pa] + '): ' + A.period[1] })); lab.appendChild(h('div', { text: 'Lungo il gruppo (' + GLYPH[ga] + '): ' + A.group[1] }));
    lab.appendChild(h('div', { style: 'color:var(--mu,#666);font-size:.9em', text: 'Ingredienti: carica nucleare efficace e distanza degli elettroni.' }));
   } else lab.appendChild(h('div', { style: 'color:var(--mu,#666)', text: 'Colori: s = arancio, p = verde, d = azzurro (He \u00E8 s per configurazione, ma sta nel gruppo 18).' }));
   if (prop === 'raggio') lab.appendChild(h('div', { style: 'color:var(--mu,#666);font-size:.85em', text: 'Raggio covalente (Cordero 2008); gas nobili n.d.; Mn, Fe, Co: spin basso.' }));
  }
  function showDet() {
   det.innerHTML = ''; if (!selZ) { det.textContent = 'Tocca un elemento.'; return; }
   var Z = selZ, o = groundNeutral54(Z);
   [SYM54[Z - 1] + ' \u2014 ' + NAME54[Z - 1] + ' (Z = ' + Z + ')', 'Periodo ' + periodOf(Z) + ', gruppo ' + groupOf(Z) + ', blocco ' + blockOf(Z), 'Configurazione: ' + cfgStr(o) + '  =  ' + abbrev(o)].forEach(function (t, i) { det.appendChild(h('div', { text: t, style: i ? '' : 'font-weight:700' })); });
   if (prop !== 'blocco') det.appendChild(h('div', { text: PROPS[prop].label + ': ' + propText(prop, Z) + '   [' + PROPS[prop].src + ']' }));
  }
  wrap.appendChild(grid); body.appendChild(bar); body.appendChild(wrap); body.appendChild(lab); body.appendChild(det); draw(); showDet();
 }
 function viewCmp() {
  var a = 12, b = 13, p = 'ie', box = h('div', { style: 'margin-top:10px;padding:10px;border:1px solid var(--bd,#888);border-radius:10px;background:var(--card,#fff)' }), msg = h('div', { style: 'margin:6px 0;color:var(--mu,#666)' });
  var zl = SYM54.map(function (s, i) { return [i + 1, (i + 1) + ' ' + s]; }), top = h('div');
  function ctrl() {
   top.innerHTML = '';
   top.appendChild(mkSel(zl, a, function (v) { a = v; }, false)); top.appendChild(mkSel(zl, b, function (v) { b = v; }, false));
   top.appendChild(mkSel([['ie', 'IE1'], ['en', 'Elettronegativit\u00E0'], ['raggio', 'Raggio covalente']], 'ie', function () { }, false));
   var ps = top.lastChild; ps.value = p; ps.onchange = function () { p = ps.value; };
   top.appendChild(btn('Chiedi', function () { ask(a, b, p); }, true)); top.appendChild(btn('Coppia casuale', function () { var r = randomPair(Math.random); a = r.a; b = r.b; p = r.prop; ctrl(); ask(a, b, p); }));
  }
  function ask(A, B, P) {
   var ci = compareInfo(P, A, B); box.innerHTML = ''; msg.textContent = '';
   if (!ci.ok) { msg.textContent = ci.why; return; }
   tavCount++; var id = 'atlas-b1-tavola-' + tavCount, v1 = null, done = false, fb = h('div', { style: 'margin-top:8px' });
   box.appendChild(h('div', { text: 'Quale ha ' + (P === 'raggio' ? 'il raggio covalente maggiore' : P === 'ie' ? 'la IE1 maggiore' : 'l\u2019elettronegativit\u00E0 maggiore') + ': ' + SYM54[A - 1] + ' o ' + SYM54[B - 1] + '?', style: 'margin-bottom:6px;font-weight:600' }));
   var r1 = h('div'), r2 = h('div');
   [A, B].forEach(function (Zx) { r1.appendChild(btn(SYM54[Zx - 1], function () {
    if (v1 !== null) return; v1 = Zx === ci.hi;
    fb.style.color = v1 ? 'var(--ok,#1f9d55)' : 'var(--rv,#e5484d)';
    fb.textContent = (v1 ? 'Giusto: ' : 'Sbagliato: ') + SYM54[ci.hi - 1] + ' = ' + propText(P, ci.hi) + ', ' + SYM54[ci.lo - 1] + ' = ' + propText(P, ci.lo) + '.';
    r2.appendChild(h('div', { text: 'Qual \u00E8 l\u2019ingrediente che decide?', style: 'margin:8px 0 4px;font-weight:600' }));
    reasonOptions(ci.reason, Math.random).forEach(function (o) { r2.appendChild(h('div', {}, [btn(o.text, function () {
     if (done) return; done = true; var rok = o.id === ci.reason, all = v1 && rok;
     fb.appendChild(h('div', { style: 'margin-top:4px;color:' + (rok ? 'var(--ok,#1f9d55)' : 'var(--rv,#e5484d)'), text: rok ? 'Motivazione giusta.' : 'Motivazione sbagliata: ' + RS[ci.reason] + '.' }));
     fb.appendChild(h('div', { style: 'margin-top:4px;font-weight:700', text: all ? 'Quesito corretto.' : 'Quesito non corretto.' })); report(id, all);
    })])); });
   })); });
   box.appendChild(r1); box.appendChild(fb); box.appendChild(r2);
  }
  function ranking(prop2, ids, asc) {
   box.innerHTML = ''; msg.textContent = '';
   var s = ids.map(function (Z) { return SYM54[Z - 1] + ' (' + propText(prop2, Z) + ')'; }).join(asc ? '  <  ' : '  >  ');
   box.appendChild(h('div', { text: PROPS[prop2].label + ': ' + s, style: 'font-weight:600' }));
   box.appendChild(h('div', { style: 'margin-top:4px;color:var(--mu,#666)', text: 'Stesso periodo \u2192 carica nucleare efficace; stesso gruppo \u2192 distanza.' }));
  }
  var ex = h('div', { style: 'margin-top:8px' });
  [['Mg/Al IE1', 12, 13, 'ie'], ['N/O IE1', 7, 8, 'ie'], ['Be/B IE1', 4, 5, 'ie'], ['P/S IE1', 15, 16, 'ie']].forEach(function (x) { ex.appendChild(btn(x[0], function () { a = x[1]; b = x[2]; p = x[3]; ctrl(); ask(a, b, p); })); });
  ex.appendChild(btn('EN: Na<Mg<Cl<F', function () { ranking('en', [11, 12, 17, 9], true); }));
  ex.appendChild(btn('Raggi: Na>Mg>Al>Cl', function () { ranking('raggio', [11, 12, 13, 17], false); }));
  body.appendChild(h('div', { style: 'font-size:.9em;color:var(--mu,#666)', text: 'Scegli due elementi s/p dello stesso periodo o gruppo e una propriet\u00E0. Il quesito vale solo se sono giuste entrambe le risposte.' }));
  ctrl(); body.appendChild(top); body.appendChild(msg); body.appendChild(h('div', { text: 'Esempi guidati:', style: 'margin-top:6px' })); body.appendChild(ex); body.appendChild(box);
 }
 function viewIso() {
  var box = h('div'), ser = ISO[0], order, shown, done;
  function start(s) {
   ser = s; shown = shuffle(s.ions, Math.random); order = []; done = false; render();
  }
  function render() {
   box.innerHTML = '';
   var bar = h('div'); ISO.forEach(function (s) { bar.appendChild(btn(s.n + ' elettroni', function () { start(s); }, s === ser)); }); box.appendChild(bar);
   box.appendChild(h('div', { style: 'margin:8px 0', text: 'Serie isoelettronica con ' + ser.n + ' elettroni: tocca gli ioni dal raggio pi\u00F9 PICCOLO al pi\u00F9 grande.' }));
   var row = h('div'); shown.forEach(function (ion) {
    var used = order.indexOf(ion) >= 0; row.appendChild(btn(ion[0] + (used ? ' (' + (order.indexOf(ion) + 1) + ')' : ''), function () { if (done || used) return; order.push(ion); if (order.length === shown.length) check(); render(); }, used));
   }); box.appendChild(row);
   var fb = h('div', { style: 'margin-top:8px' }); fb.id = 'isofb'; box.appendChild(fb);
   if (done) { fb.appendChild(h('div', { text: done.text, style: 'font-weight:700;color:' + (done.ok ? 'var(--ok,#1f9d55)' : 'var(--rv,#e5484d)') })); fb.appendChild(h('div', { text: 'Raggi ionici di Shannon: ' + ser.ions.slice().sort(function (x, y) { return x[3] - y[3]; }).map(function (i) { return i[0] + ' ' + String(i[3]).replace('.', ',') + ' pm'; }).join(' < '), style: 'font-size:.9em' })); fb.appendChild(h('div', { text: 'Stesso numero di elettroni: cambia la carica nucleare (Z), pi\u00F9 protoni contraggono la nuvola.', style: 'color:var(--mu,#666);font-size:.85em' })); }
   box.appendChild(btn('Azzera', function () { order = []; done = false; render(); })); box.appendChild(btn('Nuova serie', function () { start(ISO[Math.floor(Math.random() * ISO.length)]); }));
   if (ser.n === 10) box.appendChild(h('div', { style: 'color:var(--mu,#666);font-size:.8em;margin-top:6px', text: 'Shannon CN 6; N3-: solo CN 4 disponibile (146 pm).' }));
  }
  function check() {
   var sorted = ser.ions.slice().sort(function (x, y) { return x[3] - y[3]; }), ok = sorted.every(function (ion, i) { return ion === order[i]; });
   tavCount++; done = { ok: ok, text: ok ? 'Giusto.' : 'Sbagliato.' }; report('atlas-b1-tavola-' + tavCount, ok);
  }
  body.appendChild(box); start(ISO[0]);
 }
 setMode('tavola');
}

function toolMole(el, opts) {
 var kind = 'mass', fin = h('input', { type: 'text', value: 'Al2(SO4)3', style: 'padding:8px;margin:3px;width:170px;border-radius:8px;border:1px solid var(--bd,#888);background:var(--card,#fff);color:var(--tx,#111);font:inherit' });
 var vin = h('input', { type: 'text', placeholder: 'valore', style: 'padding:8px;margin:3px;width:110px;border-radius:8px;border:1px solid var(--bd,#888);background:var(--card,#fff);color:var(--tx,#111);font:inherit' });
 var din = h('input', { type: 'text', placeholder: '\u03C1 (g/cm3)', style: 'padding:8px;margin:3px;width:100px;border-radius:8px;border:1px solid var(--bd,#888);background:var(--card,#fff);color:var(--tx,#111);font:inherit' });
 var kbar = h('div'), out = h('div', { style: 'margin:8px 0;line-height:1.5' }), ex = h('div', { style: 'margin-top:12px;padding:10px;border:1px solid var(--bd,#888);border-radius:10px;background:var(--card,#fff)' });
 var KINDS = [['mass', 'massa (g)'], ['mol', 'moli (mol)'], ['part', 'particelle (N)'], ['vol', 'volume (L) + densit\u00E0']];
 function kb() { kbar.innerHTML = ''; KINDS.forEach(function (k) { kbar.appendChild(btn(k[1], function () { kind = k[0]; kb(); }, kind === k[0])); }); din.style.display = kind === 'vol' ? '' : 'none'; }
 function line(t, strong) { out.appendChild(h('div', { text: t, style: strong ? 'font-weight:700;margin-top:6px' : '' })); }
 function calc() {
  out.innerHTML = ''; var v = parseNum(vin.value), d = parseNum(din.value), sf = Math.min(sigfigs(vin.value), kind === 'vol' ? sigfigs(din.value) : 99);
  if (isNaN(v) || v <= 0) { line('Inserisci un valore positivo (es. 12,5  1.8e24  1,8\u00B710^24).'); return; }
  if (kind === 'vol' && (isNaN(d) || d <= 0)) { line('Inserisci la densit\u00E0 in g/cm3.'); return; }
  var r = molCalc(fin.value, { kind: kind, value: v, density: d }); if (r.error) { out.appendChild(h('div', { text: r.error, style: 'color:var(--rv,#e5484d)' })); return; }
  var f = function (x) { return fmtNum(x, sf); };
  line('Cifre significative usate: ' + sf + ' (dal dato). M usa le masse atomiche IUPAC della tabella.');
  line('1) Massa molare', true); line('M = ' + r.per.map(function (x) { return (x.count > 1 ? x.count + '\u00B7' : '') + String(x.A).replace('.', ',') + ' (' + x.sym + ')'; }).join(' + ') + ' = ' + fmtNum(r.M, 6) + ' g/mol');
  line('2) Moli di molecole / unit\u00E0 formula', true);
  if (kind === 'mass') line('n = m / M = ' + f(v) + ' g / ' + fmtNum(r.M, 5) + ' g/mol = ' + f(r.n) + ' mol');
  else if (kind === 'mol') line('n = ' + f(v) + ' mol  \u2192  m = n\u00B7M = ' + f(r.mass) + ' g');
  else if (kind === 'part') line('n = N / NA = ' + f(v) + ' / 6,02214076\u00B710^23 mol\u207B\u00B9 = ' + f(r.n) + ' mol  \u2192  m = n\u00B7M = ' + f(r.mass) + ' g');
  else line('m = \u03C1\u00B7V = ' + String(d).replace('.', ',') + ' g/cm3 \u00B7 ' + f(v * 1000) + ' cm3 = ' + f(r.mass) + ' g;  n = m/M = ' + f(r.n) + ' mol');
  line('3) Numero di molecole', true); line('N = n\u00B7NA = ' + f(r.n) + ' mol \u00B7 6,02214076\u00B710^23 mol\u207B\u00B9 = ' + f(r.N));
  line('4) Moli e numero di atomi per elemento (mol di atomi \u2260 mol di molecole)', true);
  r.per.forEach(function (x) { line(x.sym + ' (' + x.count + ' per molecola): n(' + x.sym + ') = ' + x.count + ' \u00B7 ' + f(r.n) + ' = ' + f(x.nEl) + ' mol di atomi;  N(' + x.sym + ') = ' + f(x.NEl) + ' atomi;  massa = ' + f(x.massEl) + ' g;  ' + fmtNum(x.pct, 4) + ' % in massa'); });
  line('5) Atomi totali', true); line(r.S + ' atomi per molecola:  n(atomi) = ' + f(r.nAtoms) + ' mol;  N(atomi) = ' + f(r.NAtoms));
 }
 function newEx(type) {
  ex.innerHTML = ''; var g = genMole(type, Math.random), done = false; moleCount++; var id = 'atlas-b1-mole-' + moleCount;
  var inp = h('input', { type: 'text', placeholder: 'risposta', style: 'padding:8px;margin:3px;width:150px;border-radius:8px;border:1px solid var(--bd,#888);background:var(--card,#fff);color:var(--tx,#111);font:inherit' }), fb = h('div', { style: 'margin-top:6px' });
  ex.appendChild(h('div', { text: g.text + (g.unit ? '  [' + g.unit + ']' : ''), style: 'margin-bottom:6px' })); ex.appendChild(inp);
  ex.appendChild(btn('Verifica', function () {
   if (done) return; var r = checkMole(g, inp.value); if (r.bad) { fb.style.color = 'var(--rv,#e5484d)'; fb.textContent = r.msg; return; }
   done = true; fb.style.color = r.ok ? 'var(--ok,#1f9d55)' : 'var(--rv,#e5484d)'; fb.textContent = r.msg; if (opts && typeof opts.onResult === 'function') opts.onResult(id, r.ok);
  }, true));
  ex.appendChild(fb);
 }
 kb(); el.appendChild(h('div', { style: 'font-size:.85em;color:var(--mu,#666);margin-bottom:6px', text: 'Masse atomiche: pesi atomici standard IUPAC (CRC Handbook). NA = 6,02214076\u00B710^23 mol\u207B\u00B9 (esatto). Formule: es. H2O, Al2(SO4)3, CuSO4.5H2O.' }));
 el.appendChild(fin); el.appendChild(kbar); el.appendChild(vin); el.appendChild(din); el.appendChild(btn('Calcola', calc, true)); el.appendChild(out);
 var tb = h('div', { style: 'margin-top:10px' }); tb.appendChild(h('span', { text: 'Esercizi: ' }));
 [[1, 'massa\u2192moli'], [2, 'moli\u2192atomi'], [3, 'g\u2192molecole'], [4, '% composizione'], [5, 'massa di 1 particella'], [6, 'L\u2192moli']].forEach(function (x) { tb.appendChild(btn(x[1], function () { newEx(x[0]); })); });
 el.appendChild(tb); el.appendChild(ex); newEx(1);
}

var Atlas = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var wrap = h('div', { style: 'color:var(--tx,#111);background:var(--bg,transparent);font-family:inherit' }), tabs = h('div'), body = h('div'), cur = opts.tool || TOOLS[0].id;
  function show(id) {
   cur = id; tabs.innerHTML = ''; body.innerHTML = '';
   TOOLS.forEach(function (t) { tabs.appendChild(btn(t.title, function () { show(t.id); }, t.id === id)); });
   if (id === 'orbitali3d') tool3d(body, opts); else if (id === 'radiale') toolRad(body, opts); else if (id === 'config') toolConfig(body, opts); else if (id === 'qn') toolQN(body, opts); else if (id === 'tavola') toolTavola(body, opts); else toolMole(body, opts);
  }
  wrap.appendChild(tabs); wrap.appendChild(body); el.appendChild(wrap); show(TOOLS.some(function (t) { return t.id === cur; }) ? cur : TOOLS[0].id);
 },
 _core: { plausibleCharge: plausibleCharge, valText: valText, R: R, P: P, ORB: ORB, orb: orb, sample: sample, radialNodes: radialNodes, meanR: meanR, norm: norm, radius: radius, integrate: integrate,
  groundNeutral: groundNeutral, ionOcc: ionOcc, cfgStr: cfgStr, abbrev: abbrev, unpairedOcc: unpairedOcc, valence: valence, period: period, sameOcc: sameOcc,
  parseCfg: parseCfg, classify: classify, classifyStr: classifyStr, checkBoxes: checkBoxes, boxesFromOcc: boxesFromOcc, emptyBoxes: emptyBoxes, occFromBoxes: occFromBoxes, unpairedBoxes: unpairedBoxes,
  validateQN: validateQN, genStato: genStato, genEsercizio: genEsercizio, genQN: genQN, cap: cap, norb: norb, EXC: EXC, ORDER: ORDER, SYM: SYM, symLabel: symLabel, STATI: STATI }
};
Atlas._core.C = { SYM54: SYM54, NAME54: NAME54, IE1: IE1, ENP: ENP, RCOV: RCOV, AEV: AEV, MASS54: MASS54, ISO: ISO, periodOf: periodOf, groupOf: groupOf, blockOf: blockOf, groundNeutral54: groundNeutral54,
  propVal: propVal, compareInfo: compareInfo, reasonOptions: reasonOptions, randomPair: randomPair, RS: RS, parseFormula: parseFormula, molCalc: molCalc, atomicMass: atomicMass, parseNum: parseNum,
  roundSf: roundSf, fmtNum: fmtNum, sigfigs: sigfigs, genMole: genMole, checkMole: checkMole, NA: NA, U_G: U_G };
g.AtlasB1 = Atlas;
})(typeof window !== 'undefined' ? window : globalThis);

