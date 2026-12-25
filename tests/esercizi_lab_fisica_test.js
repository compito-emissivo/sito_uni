/* Esercizi veri che i laboratori di fisica aprono già impostati (l'elenco COMPITI di ogni lab_*.js).
 * Per ognuno qui sotto: n = i numeri della sua nota, nell'ordine in cui compaiono, rifatti dai dati del testo; v = i valori che il laboratorio deve
 * mostrare all'istante t (se manca, alla fine del moto); r = altri numeri della risposta giusta; p = prova in più, che restituisce '' se va bene.
 * Si controlla che la nota contenga proprio quei numeri, che il laboratorio con i suoi dati dia gli stessi e che ogni numero della risposta giusta
 * scritta sul sito sia uno di quelli: chi apre un esercizio deve rivedere nella figura i numeri che ha trovato sul foglio. */
var P = require('./lab_fisica_prova.js'), ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180, q = Math.sqrt, ln = Math.log, ex = Math.exp;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function sin(a) { return Math.sin(a * RAD); } function cos(a) { return Math.cos(a * RAD); } function tan(a) { return Math.tan(a * RAD); }
function asin(x) { return Math.asin(x) / RAD; } function acos(x) { return Math.acos(x) / RAD; } function atan(x) { return Math.atan(x) / RAD; }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-3) * Math.max(1, Math.abs(b)); }

/* ---------- numeri scritti ---------- */
var UNI = 'm/s²|m/s|rad/s²|rad/s|km/h|km/s|kg·m²|kg·m/s|kg/m|kJ|kW|MW|kN|km|kg|cm|m⁻¹|s⁻¹|1/s|m|s|N|J', APICI = '⁰¹²³⁴⁵⁶⁷⁸⁹';
var NUM = '([−-]?\\d+(?:,\\d+)?(?:·10[⁻' + APICI + ']+)?)', QUANTI = new RegExp('(?:^|[^0-9A-Za-zₓᵧ₀-₉,])' + NUM + '(?:[ \\u00a0](' + UNI + ')(?![A-Za-zà-ü0-9/·²])|([°%]))?', 'g');
/* "2,06·10⁶" → {x: 2060000, e: mezza unità dell'ultima cifra scritta} */
function leggi(s) {
 var m = new RegExp(NUM).exec(String(s)); if (!m) return null; var z = m[1].split('·10'), k = z[1] ? parseInt(z[1].split('').map(function (c) { return c === '⁻' ? '-' : APICI.indexOf(c); }).join(''), 10) : 0, d = (z[0].split(',')[1] || '').length;
 return { x: parseFloat(z[0].replace('−', '-').replace(',', '.')) * Math.pow(10, k), e: 0.5 * Math.pow(10, k - d) * (1 + 1e-6) };
}
/* grandezze di un testo: i numeri con l'unità e quelli con la virgola; gli interi delle formule ("3g/2") no */
function grandezze(s) { var o = [], m; QUANTI.lastIndex = 0; while ((m = QUANTI.exec(s))) if (m[2] || m[3] || m[1].indexOf(',') >= 0) o.push(m[1]); return o; }
function scritto(s, x) { var a = leggi(s); return !!a && Math.abs(a.x - x) <= a.e; }
/* valore del laboratorio: tre cifre significative, quindi 1096,45 → 1100 */
function mostrato(s, x) { var a = leggi(Array.isArray(s) ? s[0] : s); return !!a && Math.abs(a.x - x) <= Math.max(a.e, x ? 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(x)) + 1e-9) - 2) * (1 + 1e-6) : 1e-9); }
(function () {
 var a = grandezze('Con 2 kg e √(81g/1,36) = 24,2 m/s, 3m₂, a 30° in 2,06·10⁶ kg: 5J, 14 metri, −9,81 m/s²');
 t('si leggono le grandezze e non i numeri delle formule', a.join(' ') === '2 1,36 24,2 30 2,06·10⁶ −9,81', a.join(' | '));
 t('arrotondamenti: 1096 va bene per 1096,45 e 1097 no; 1100 è 1096,45 a tre cifre', scritto('1096', 1096.45) && !scritto('1097', 1096.45) && mostrato('1100', 1096.45) && !mostrato('1090', 1096.45) && scritto('2,06·10⁶', 2057143) && !scritto('5,10', 5.106));
})();

/* ---------- attrezzi per le prove in più ---------- */
function S(X, u) { return X.core.stato(X.st.p, X.st.M, u); }
function con(X, p, f) { var a = X.st.p, r; X.st.p = Object.assign({}, a, p); X.modello(); r = f(X); X.st.p = a; X.modello(); return r; }
function letto(X, k) { var v = X.c.valori(X.st)[k], a = leggi(Array.isArray(v) ? v[0] : v); return a ? a.x : NaN; }
/* istanti a tappeto: il primo in cui f cambia segno, trovato poi per bisezione */
function quando(X, f, da) { var T = X.st.T, n = 4000, i, a = da || 0, b, m; for (i = 1; i <= n; i++) { b = (da || 0) + (T - (da || 0)) * i / n; if (f(S(X, a)) * f(S(X, b)) <= 0) { for (var j = 0; j < 60; j++) { m = (a + b) / 2; if (f(S(X, a)) * f(S(X, m)) <= 0) b = m; else a = m; } return (a + b) / 2; } a = b; } return NaN; }
function tutti(X, f, n) { for (var i = 0; i <= (n || 200); i++) { var u = X.st.T * i / (n || 200); if (!f(S(X, u), u)) return 'a t = ' + u.toFixed(4); } return ''; }
function massimo(X, f) { var m = -Infinity, i; for (i = 0; i <= 20000; i++) m = Math.max(m, f(S(X, X.st.T * i / 20000))); return m; }
function se(c, s) { return c ? '' : s || 'non torna'; }
/* Eulero rifatto qui: errore più grande su v (caduta con dv/dt = g − cv) e su x (dv/dt = −kv da v₀) */
function errV(c, d, T) { var v = 0, e = 0, i; for (i = 0; i * d <= T + 1e-9; i++) { e = Math.max(e, Math.abs(v - G / c * (1 - ex(-c * i * d)))); v += (G - c * v) * d; } return e; }
function errX(v0, k, d, T) { var v = v0, x = 0, e = 0, i; for (i = 0; i * d <= T + 1e-9; i++) { e = Math.max(e, Math.abs(x - v0 / k * (1 - ex(-k * i * d)))); x += v * d; v -= k * v * d; } return e; }
/* minimo di |a| su un arco: s = 0,8 sin 2t, R = 1 */
var ARCO = (function () { var a = 1e9, s = 0; for (var i = 0; i <= 200000; i++) { var u = i / 200000 * PI / 4, x = 0.8 * Math.sin(2 * u), v = 1.6 * Math.cos(2 * u), z = Math.hypot(v * v, 4 * x); if (z < a) { a = z; s = x; } } return { a: a, s: s }; })();
function x29(u) { return 0.1 * u * (1 - u / 10); }
var TH37 = asin(5100 * G / 57600) / 2, BE = atan(1.05 / 4.6), R45 = 20 * cos(45) * (20 * sin(45) + q(200 + 40 * G)) / G, VX = q(81 * G / 1.36), Vd = 24 / q(14 / G) / cos(atan(7 / 24)), AB = 20 / q(2), U45 = q(3000 / 0.8), T45 = ln(3) / 2 * 1000 * U45 / 3000, S45 = ln(4 / 3) / 2 * 1000 * U45 * U45 / 3000;
var FI = atan(0.5), VMI = q(0.0981 * G * tan(30 - FI)), VMA = q(0.0981 * G * tan(30 + FI)), TRENO = 2 * 1.5e6 * 360 / (625 - 100), KM = TRENO * (15625 - 1000) / 4.5e6, V87 = q(G / 2), PEN = acos(1 / q(3));
function urtoA6(m) { return 0.5 * m * 9 * Math.pow((6 - m) / (m + 2), 2); } // K finale di m che va a 3 m/s contro M = 2 kg a −3 m/s
function colpi(n) { for (var s = 0, k = 1; k <= n; k++) s += 500 / (100 - (k - 1)); return s; }
function scende(k) { return q(4 * (1 + k) / (G * 0.5)); } // 2 m su un piano di 30°

var E = {
 'b1/moto': {
  'b1-Q11': { n: [10, 2, 6, 2, 10 - 6, 4 / 4, 10 + 6, 16 / 4], v: { dx: 4, s: 16, vm: 1, rm: 4 } },
  'b1-Q12': { n: [20 / G, -G], p: function (X) { return se(vic(S(X, 20 / G).v, 0) && vic(S(X, 20 / G).a, -G)) || tutti(X, function (s) { return vic(s.a, -G); }); } },
  'b1-Q13': { n: [19.62 / G, 19.62 * 19.62 / G], v: { dx: 0, s: 39.24 }, p: function (X) { return se(vic(S(X, 2).v, 0) && vic(S(X, 2).a, -G)); } },
  'b1-Q14': { n: [5, 30 / 5, 900 / 10, 6], v: { dx: 90, s: 90 }, p: function (X) { return se(vic(S(X, 6).v, 0) && vic(S(X, 1).a, -5)); } },
  'b1-Q15': { n: [], p: function (X) { var M = X.st.M, i, s = 0, n = 4000, h = (M.t2 - M.t1) / n; for (i = 0; i < n; i++) s += S(X, M.t1 + (i + 0.5) * h).v * h; return se(vic(s, S(X, M.t2).x - S(X, M.t1).x) && mostrato(X.c.valori(X.st).dx, s) && letto(X, 's') > s + 1, 'area ' + s); } },
  'b1-Q16': { n: [1, -3, 2, 2.5], p: function (X) { return se(vic(S(X, 1).v, -3) && vic(S(X, 1).a, 2) && vic(S(X, 2.5).v, 0) && Math.abs(S(X, 1.5).v) < 3 && S(X, 3).v > 0); } },
  'b1-Q17': { n: [12 / 0.5, 10, 24 * (1 - ex(-5))], v: { dx: 24 * (1 - ex(-5)) }, p: function (X) { return tutti(X, function (s, u) { return s.v > 0 && vic(s.x, 24 * (1 - ex(-u / 2))); }); } },
  'b1-S2.4': { n: [50 * (25 + 15) / 2, 25, 1000 / 25, 40 * 3.6], r: [q(25 * 25 - 4 * 40 * 25 / 10)], v: { dx: 1000, vm: 40 }, p: function (X) { return se(vic(S(X, 12).v, 50) && vic(S(X, 1).a, 10) && vic(S(X, 24).a, -10) && vic(S(X, 5.01).a, 0) && vic(S(X, 19.99).a, 0)); } },
  'b1-S2.9a': { n: [x29(6), 6, 10, x29(20), 20], r: [24, 0, -200], p: function (X) { return se([6, 10, 20].every(function (u) { return vic(S(X, u).x, x29(u)); })); } },
  'b1-S2.9b': { n: [5 - q(15), 5 + q(15), 5 + q(35), 0.1, -0.1], p: function (X) { return se([5 - q(15), 5 + q(15), 5 + q(35)].every(function (u, i) { return vic(S(X, u).x, i === 2 ? -0.1 : 0.1); })); } },
  'b1-S2.9c': { n: [8, 100 * x29(5), 100 * (x29(5) - x29(8)), 100 * x29(8), 100 * (2 * x29(5) - x29(8))], r: [100 * x29(6)], v: { dx: 0.16, s: 0.34 } },
  'b1-L2': { n: [36 / 3.6, 90 / 3.6 - 10, 5, 15 / 5, 225 / 10], v: { dx: 22.5, s: 22.5 }, p: function (X) { return se(vic(S(X, 3).v, 0) && vic(S(X, 1).a, -5)); } }
 },
 'b1/vettori': {
  'b1-Q8': { n: [45, 45, 180, 225], v: { ts: 225, s: 3 * q(2) } },
  'b1-Q9': { n: [], p: function (X) { var a = 1e9, b = 0, i; for (i = 0; i < 360; i++) { var s = X.core.modello(Object.assign({}, X.st.p, { Bx: 5 * cos(i), By: 5 * sin(i) })).s; a = Math.min(a, s); b = Math.max(b, s); } return se(vic(a, 2) && vic(b, 8), a + ' ' + b); } },
  'b1-Q10': { n: [], v: { ar: 0, br: -1, s: 1 } }
 },
 'b1/eulero': {
  'b1-Q19': { n: [0.2, errX(10, 1, 0.2, 4), 0.1, errX(10, 1, 0.1, 4)], v: { vE: 10 * Math.pow(0.8, 20), v: 10 * ex(-4), xE: 10 * (1 - Math.pow(0.8, 20)), x: 10 * (1 - ex(-4)) }, p: function (X) { var a = X.core.erroreCon(X.st.p, 0.2), b = X.core.erroreCon(X.st.p, 0.1); return se(vic(a, errX(10, 1, 0.2, 4)) && vic(b, errX(10, 1, 0.1, 4)) && a / b > 1.9 && a / b < 2.2, a / b); } }
 },
 'b2/proiettile': {
  'b2-Q4': { n: [30, 10, 100 / (2 * G)], v: { h: 100 / (2 * G) } },
  'b2-Q5': { n: [100 / (2 * G), 400 * sin(60) / G], v: { h: 100 / (2 * G), R: 400 * sin(60) / G } },
  'b2-Q6': { n: [25, 400 * sin(50) / G, 65, 130, 50], v: { R: 400 * sin(50) / G }, p: function (X) { var a = [letto(X, 'R'), letto(X, 'h'), letto(X, 'T')]; return con(X, { th: 65 }, function () { return se(letto(X, 'R') === a[0] && letto(X, 'h') > a[1] && letto(X, 'T') > a[2] && X.st.M.colpito); }); } },
  'b2-Q7': { n: [5, 10, q(125), atan(2), (10 + q(100 + 40 * G)) / G], v: { T: (10 + q(100 + 40 * G)) / G } },
  'b2-Q8': { n: [45, R45, atan(20 / q(400 + 40 * G)), 20 / G * q(400 + 40 * G)], v: { R: R45 }, p: function (X) { var m = 0, a = 0; for (var i = 200; i <= 600; i++) { var r = X.core.modello(Object.assign({}, X.st.p, { th: i / 10 })).L.R; if (r > m) { m = r; a = i / 10; } } return se(vic(m, 20 / G * q(400 + 40 * G)) && Math.abs(a - 35.4) < 0.06, a + '° ' + m); } },
  'b2-Q9': { n: [20 * sin(40) / G, 40, 20 * cos(40)], p: function (X) { var s = S(X, 20 * sin(40) / G); return se(vic(s.vy, 0) && vic(s.vx, 20 * cos(40)) && vic(s.y, Math.pow(20 * sin(40), 2) / (2 * G))); } },
  'b2-S3.7': { n: [TH37, 480 * sin(TH37) / G, 90 - TH37, 480 * cos(TH37) / G], v: { R: 5100, T: 480 * sin(TH37) / G }, p: function (X) { return con(X, { th: 59.852 }, function () { return se(vic(X.st.T, 480 * cos(TH37) / G) && X.st.M.colpito); }); } },
  'b2-S3.20': { n: [2, 4.6, 3.05, BE, 45, 45 + BE / 2], p: function (X) { var s = S(X, X.st.T), v = q(G * (1.05 + Math.hypot(1.05, 4.6))); return se(X.st.M.colpito && vic(s.x, 4.6, 0.01) && vic(s.y, 3.05, 0.01) && X.st.p.v0 >= v && X.st.p.v0 < v + 0.01, s.x + ' ' + s.y + ' ' + v); } },
  'b2-S3.23': { n: [asin(q(8 / 9))], p: function (X) { function va(th) { return X.core.siAllontana(X.core.modello(Object.assign({}, X.st.p, { th: th })).L); } return se(va(70.4) && !va(70.7) && va(30) && !va(85)); } },
  'ex-A3-2122-1': { n: [20, 25, 400 / (2 * G) - G * 625 / 800], p: function (X) { var m = 0, i; for (i = 460; i < 850; i++) m = Math.max(m, 25 * tan(i / 10) - G * 625 / (800 * cos(i / 10) * cos(i / 10))); return se(X.st.M.colpito && vic(S(X, X.st.T).x, 25, 0.01) && Math.abs(S(X, X.st.T).y - 12.7) < 0.05 && vic(m, 400 / (2 * G) - G * 625 / 800), m); } },
  'b2-L1': { n: [atan(100 / q(1e4 + 160 * G)), 1e4 / G * q(1 + 160 * G / 1e4), 80, 1e4 / G * q(1 - 160 * G / 1e4), 1e4 / G * (q(1 + 160 * G / 1e4) - q(1 - 160 * G / 1e4))], v: { R: 1e4 / G * q(1 + 160 * G / 1e4) } },
  'b2-L2': { n: [1.9, 2.44, 2 * (2 * 1.9 - 2.44) / 2, VX], p: function (X) { var a = S(X, 9 / VX), b = S(X, 18 / VX); return se(vic(a.vx, VX) && vic(a.x, 9) && vic(a.y, 1.9) && vic(b.y, 2.44) && X.st.M.colpito, a.y + ' ' + b.y); } },
  'b2-L3': { n: [Vd], p: function (X) { var s = S(X, X.st.T); return se(vic(X.st.T, q(14 / G)) && vic(s.x, 24) && vic(s.y, 0, 0.01) && vic(s.yb, 0, 0.01) && X.st.M.colpito, s.x + ' ' + s.y + ' ' + s.yb); } }
 },
 'b2/curvo': {
  'b2-Q1': { n: [2], v: { v: 2, a: 2, rho: 2 }, p: function (X) { return tutti(X, function (s) { return vic(s.I.at, 0) && vic(s.I.an, 2) && vic(s.a[0] * s.r[0] + s.a[1] * s.r[1], -4); }); } },
  'b2-Q2': { n: [2, 2], v: { v: 2 }, p: function (X) { return tutti(X, function (s) { return vic(Math.hypot(s.r[0], s.r[1]), 2) && vic(s.I.v, 2); }); } },
  'b2-Q3': { n: [Math.hypot(3, 4), atan(4 / 3), (3 * 0 + 4 * -10) / 5, Math.abs(3 * -10 - 4 * 0) / 5], t: 0, v: { v: 5, a: 10 }, p: function (X) { return se(vic(S(X, 0).I.at, -8) && vic(S(X, 0).I.an, 6)); } },
  'b2-Q10': { n: [4, PI / 2, PI * PI / 2], v: { v: PI, a: PI * PI / 2, rho: 2 }, p: function (X) { return se(vic(S(X, 4).r[0], S(X, 0).r[0]) && vic(S(X, 4).r[1], S(X, 0).r[1])) || tutti(X, function (s) { return vic(s.I.at, 0); }); } },
  'b2-Q11': { n: [0.5 * 16, 0.5 * 2, Math.hypot(8, 1)], t: 0, v: { a: Math.hypot(8, 1), v: 2 } },
  'b2-Q12': { n: [], v: { a: 2, v: 5 + 2 * 6 }, p: function (X) { return tutti(X, function (s) { return vic(s.I.an, 0) && vic(s.I.at, 2); }); } },
  'b2-Q13': { n: [100 / G], p: function (X) { return se(vic(S(X, 20 * sin(60) / G).I.rho, 100 / G)); } },
  'b2-S3.11c': { n: [45, AB, 2 * AB / G, 45], v: { dir: -45 }, p: function (X) { return se(vic(X.st.T, 2 * AB / G) && vic(S(X, X.st.T).r[1], 0)) || tutti(X, function (s, u) { return vic(s.r[0], AB * u) && vic(s.r[1], AB * u * (1 - u * G / (2 * AB))); }); } },
  'b2-S3.13': { n: [2, 1, 90], p: function (X) { return tutti(X, function (s) { return vic(s.I.v, 2) && vic(s.v[0] * s.a[0] + s.v[1] * s.a[1], 0); }); } },
  'b2-S3.17a': { n: [1.6 * 1.6, 0.8 * 4, ARCO.a, ARCO.s], t: 0, v: { a: 2.56 }, p: function (X) { var s = S(X, PI / 4); return se(vic(s.I.at === 0 ? s.I.a : Math.abs(s.I.at), 3.2) && vic(s.I.an, 0) && vic(S(X, 0).I.at, 0)); } },
  'b2-S3.17b': { n: [ARCO.a, ARCO.s], p: function (X) { return se(vic(S(X, Math.asin(ARCO.s / 0.8) / 2).I.a, ARCO.a) && vic(-massimo(X, function (s) { return -s.I.a; }), ARCO.a)); } },
  'b2-S3.18': { n: [2, 2, 2 / 2], v: { v: 6, a: Math.hypot(1, 18) }, p: function (X) { return tutti(X, function (s, u) { var z = u * u / 2; return vic(s.I.v, q(2 * z)) && (u < 1e-9 || vic(s.I.an / s.I.at, 2 * z / 2)); }); } },
  'b2-S3.24': { n: [4 * 5 / PI], p: function (X) { var n = 20000, s = 0, i; for (i = 0; i < n; i++) s += S(X, X.st.T * (i + 0.5) / n).I.v / n; var giri = X.st.T * 5 / (2 * PI * 0.35); return se(vic(s, 20 / PI) && vic(giri, Math.round(giri)), s) || tutti(X, function (z) { return vic(Math.hypot(z.a[0], z.a[1]), 25 / 0.35); }); } }
 },
 'b2/fiume': {
  'b2-S3.3a': { n: [3 / 2, 100 / 3, 100 * q(3.25) / 1.5], v: { T: 100 / 3, s: 100 * q(3.25) / 1.5, d: 200 / 3 } },
  'b2-S3.3b': { n: [90, 90 + asin(2 / 3), 100, 100 / q(5)], v: { T: 100 / q(5), s: 100, d: 0 } },
  'b2-S3.4': { n: [100 / 1.5, 100 / 1.5, 100 / q(1.25), 100 / q(1.25) - 100 / 1.5, 100 / 1.5 / (100 / q(1.25) - 100 / 1.5)], v: { T: 100 / 1.5, d: 100 / 1.5 }, p: function (X) { return se(vic((1.5 * q(1.25) + 1.25) / 1, 100 / 1.5 / (100 / q(1.25) - 100 / 1.5))) || con(X, { phi: 90 + asin(1 / 1.5) }, function () { return se(vic(X.st.T, 100 / q(1.25)) && vic(S(X, X.st.T).x, 0)); }); } },
  'ex-A6-2223-1': { n: [acos(-3 / 5), 300 * 5 / 3, 300 / (3 * 0.8), 90, 300 / 3], v: { T: 125, s: 500, d: 400, v: 4 } }
 },
 'b3/carrucole': {
  'b3-Q3': { n: [G / 2, 3 * (G - G / 2)], v: { a1: G / 2, a2: G / 2, T: 1.5 * G } },
  'b3-S4.9': { n: [3, 11 * G / 17], v: { a1: 11 * G / 17 }, p: function (X) { var a = X.st.M.R.acc, T = 2 * (G - a.m1); return se(vic(a.m1, 11 * G / 17) && mostrato(X.c.valori(X.st).T, T), JSON.stringify(a)); } }
 },
 'b3/frenata': {
  'b3-Q14': { n: [0.1, G, 0.01, q(0.1 * G / 0.01)], v: { lim: q(0.1 * G / 0.01) } },
  'b3-Q15': { n: [500 * 10 / 100, 25, 50 * (1 - ex(-5))], v: { x: 50 * (1 - ex(-5)), v: 10 * ex(-5) } },
  'b3-S4.4a': { n: [800 / 80, Math.E, 10, 12 * ex(-1), 12 * ex(-2), 12 * ex(-3)], p: function (X) { return tutti(X, function (s, u) { return vic(s.v, 12 * ex(-u / 10)) && s.v > 0; }); } },
  'b3-S4.4b': { n: [80 / 800, 1, 10, 120], p: function (X) { return tutti(X, function (s) { return vic(s.v, 12 - 0.1 * s.x); }); } },
  'b3-S4.4c': { n: [800 * 12 / 80], v: { x: 120 * (1 - ex(-5)) } },
  'b3-S4.4d': { n: [6, 10 * ln(2), 60, 60 / (10 * ln(2))], p: function (X) { var s = S(X, 10 * ln(2)); return se(vic(s.v, 6) && vic(s.x, 60) && vic(12 / (2 * ln(2)), 60 / (10 * ln(2)))); } },
  'b3-S4.5a': { n: [1000, 3000, 0.8, U45, T45, S45], v: { lim: U45 }, p: function (X) { var s = S(X, T45); return se(vic(s.v, U45 / 2) && vic(s.x, S45), s.v + ' ' + s.x); } },
  'b3-S4.5b': { n: [1000, 3000, 0.8, U45 / 2, S45], v: { lim: U45 }, p: function (X) { return se(vic(S(X, T45).x, S45)); } },
  'b3-S4.6': { n: [500, 5, 20, 500 / (5 * 20)], p: function (X) { return se(vic(S(X, 5).v, 10)) || tutti(X, function (s, u) { return vic(s.v, 20 / (1 + 0.2 * u)); }); } },
  'b3-S4.7': { n: [10, 100 * ln(2), 100 * ln(2) * 10 / (200 * ln(2))], p: function (X) { return se(vic(S(X, 5).v, 10) && vic(S(X, 5).x, 100 * ln(2))); } }
 },
 'b3/treno': {
  'b3-S4.3': { n: [10 * 46 * 0.5 / 2, 46 * 0.5, 6, 11, 115], r: [1], v: { k: 115 }, p: function (X) { function ok() { return X.st.M.G.length === 11 && X.st.M.G.every(function (z, i) { return vic(z, 115 - 23 * i); }); } return se(ok()) || con(X, { ML: 90 }, function () { return se(ok(), 'cambia con le locomotive'); }); } }
 },
 'b4/piano': {
  'b3-Q7': { n: [30, G / 2], v: { a: -G / 2 }, p: function (X) { return con(X, { m: 7 }, function () { return se(mostrato(X.c.valori(X.st).a, -G / 2)); }); } },
  'b3-Q8': { n: [30, 5 * G * cos(30), 5 * G], v: { N: 5 * G * cos(30), f: 5 * G / 2, a: 0 } },
  'b4-Q1': { n: [0.5 * 2 * G], r: [6], v: { f: -6, a: 0, N: 2 * G }, p: function (X) { return se(con(X, { F: 9.8 }, function () { return X.st.T === 0; }) && con(X, { F: 9.9 }, function () { return X.st.T > 0; })); } },
  'b4-Q2': { n: [atan(0.4), 21], v: { a: 0 }, p: function (X) { return se(con(X, { th: 21.7 }, function () { return X.st.T === 0; }) && con(X, { th: 21.9 }, function () { return X.st.T > 0; })); } },
  'b4-Q3': { n: [30, 0.2, 30, G * (0.5 - 0.2 * cos(30))], v: { a: -G * (0.5 - 0.2 * cos(30)) } },
  'b4-Q4': { n: [30, 0.3, 30, 10 * G * (0.5 + 0.3 * cos(30)), 1, 1, 5], v: { a: 0, v: 1 }, p: function (X) { return se(vic(X.st.p.F, 10 * G * (0.5 + 0.3 * cos(30)))); } },
  'b4-Q5': { n: [20, 3 * G * sin(20), 0.5 * 3 * G * cos(20)], v: { f: 3 * G * sin(20), a: 0 } },
  'b4-S5.6': { n: [0.6, 15, 0.6 * tan(15)], t: 0, v: { a: -G * (sin(15) + 0.16 * cos(15)) }, p: function (X) { var su = 4 / (G * (sin(15) + 0.16 * cos(15))); return se(vic(S(X, su).v, 0, 0.01) && vic((X.st.T - su) / su, 2, 0.01), (X.st.T - su) / su); } },
  'b4-S5.11': { n: [30, tan(30)], p: function (X) { return se(Math.abs(S(X, 1).a) < 0.005 && vic(S(X, X.st.T).v, -1.5, 0.01)); } }
 },
 'b4/curva': {
  'b4-Q10': { n: [0.8, G, q(0.8 * G * 50)], v: { max: q(0.8 * G * 50) } },
  'b4-Q11': { n: [400 / (G * 100), atan(400 / (G * 100))], v: { id: 20 }, p: function (X) { return se(X.st.M.tiene !== false || Math.abs(X.st.M.d) >= 0) || con(X, { v: 22 }, function () { return se(X.st.M.tiene === false, 'a 22 m/s dovrebbe scivolare'); }); } },
  'b4-S5.14': { n: [54, q(0.8 * G * 50), q(0.8 * G * 54), 100 * (q(54 / 50) - 1), 100 * (54 / 50 - 1)], v: { max: q(0.8 * G * 50) }, p: function (X) { return se(50 / q(50) < 54 / q(54)) || con(X, { R: 54 }, function () { return se(mostrato(X.c.valori(X.st).max, q(0.8 * G * 54))); }); } },
  'b4-S5.16': { n: [60, 30, 9.81, VMI, VMA, VMI / 0.0981, VMA / 0.0981], v: { min: VMI, max: VMA } }
 },
 'b4/slitte': {
  'b4-Q6': { n: [0.4 * G, 0.4 * G, 4 * 0.4 * G], v: { s: 1.6 * G, a1: 0.4 * G, a2: 0.4 * G } },
  'b4-Q7': { n: [0.4 * G, 3, 0.4 * G / 3, 0.4 * G / 3, 4 * 0.4 * G / 3], v: { s: 1.6 * G / 3, a1: 0.4 * G / 3, a2: 0.4 * G / 3 } },
  'b4-S5.3a': { n: [4, 2, 0.3, 0.3 * G * 2 * 6 / 4], v: { s: 0.3 * G * 2 * 6 / 4 } },
  'b4-S5.3b': { n: [0.3 * G * 2 / 4, 20 / 2 - 0.3 * G], v: { a1: 20 / 2 - 0.3 * G, a2: 0.3 * G * 2 / 4 } },
  'b4-S5.3c': { n: [0.3 * G * 2 * 10 / 4, 3 * 0.3 * G / 2, 0.3 * G / 2], v: { a1: 3 * 0.3 * G / 2, a2: 0.3 * G / 2 }, p: function (X) { return se(vic(X.st.p.F, 0.3 * G * 2 * 10 / 4)); } }
 },
 'b4/anello': {
  'ex-A1-2526-1a': { n: [0.4, 7, q(G / 0.4), 180, acos(G / (49 * 0.4))], v: { w0: q(G / 0.4), eq: acos(G / (49 * 0.4)) } },
  'ex-A1-2526-1b': { n: [4, q(G / 0.4)], v: { w0: q(G / 0.4), eq: 0 }, p: function (X) { return se(X.st.M.A.ft(0.05) < 0) || con(X, { w: 7 }, function () { return se(X.st.M.A.ft(0.05) > 0, 'il fondo resta stabile'); }); } }
 },
 'b4/eulero': {
  'b4-Q8': { n: [0.5 / 0.2, 0.2 * G / 0.5, 0.4, 100 * (1 - ex(-1)), G / 2.5 * (1 - ex(-1))], p: function (X) { return se(vic(S(X, 0.4).ve, G / 2.5 * (1 - ex(-1)))); } },
  'b4-Q9': { n: [40, G / 1600, 20, 40 / G * Math.atanh(0.5)], p: function (X) { return se(vic(S(X, 40 / G * Math.atanh(0.5)).ve, 20)); } },
  'b4-Q17': { n: [G, 0.1, G * 0.1, 0.981, G, 0.981, 0.1, 0.981 + (G - 0.981) * 0.1, 0.2], p: function (X) { return se(vic(S(X, 0.2).vE, 0.981 + (G - 0.981) * 0.1)); } },
  'b4-Q18': { n: [0.5, errV(1, 0.5, 5), 0.25, errV(1, 0.25, 5)], v: { em: errV(1, 0.5, 5) }, p: function (X) { return se(vic(X.core.erroreMax(X.st.p, 0.25), errV(1, 0.25, 5))); } },
  'ex-A1-2122-1b': { n: [0.5], p: function (X) { return tutti(X, function (s, u) { return vic(s.ve, G / 0.5 * (1 - ex(-0.5 * u))); }); } }
 },
 'b5/energia': {
  'b5-Q14': { n: [1, 1, 1, -0.5], r: [-1, 1], p: function (X) { var U = X.st.M.Pt.U, i; for (i = -20; i <= 20; i++) if (!vic(U(i / 10), Math.pow(i / 10, 4) - 2 * i * i / 100)) return 'U(' + i / 10 + ')'; var segno = Math.sign(S(X, 0).x); return tutti(X, function (s) { return s.x * segno > 0; }); } }
 },
 'b5/pendolo': {
  'b5-Q12': { n: [60, 1.6, 100 * 1.6 * (1 - cos(60)), 0.8, q(2 * G * 0.8)], t: 0, v: { h: 0.8 }, p: function (X) { return se(vic(massimo(X, function (s) { return s.v; }), q(1.6 * G))); } },
  'b5-Q18': { n: [1, q(5 * G)], t: 0, v: { v: q(5 * G) }, p: function (X) { return tutti(X, function (s) { return s.teso; }, 2000) || se(-massimo(X, function (s) { return -s.T; }) < 0.05) || con(X, { v0: 6.9 }, function () { return se(tutti(X, function (s) { return s.teso; }, 2000) !== '', 'con meno dovrebbe staccarsi'); }); } },
  'b5-S7.1': { n: [acos(3 / 5)], p: function (X) { return se(vic(G * sin(acos(0.6)), massimo(X, function (s) { return s.v * s.v / X.st.p.L; }))); } },
  'b5-S7.2a': { n: [PEN], p: function (X) { var u = quando(X, function (s) { return Math.abs(s.th) - PEN * RAD; }), s = S(X, u), m = 0, i; for (i = 0; i <= 400; i++) m = Math.max(m, -S(X, X.st.T * i / 400 * 0.2).vy); return se(vic(s.T, q(3) * G * X.st.p.m) && vic(-s.vy, m, 2e-3), s.T + ' ' + s.vy + ' ' + m); } },
  'b5-S7.2b': { n: [PEN, q(3) * G, 1], p: function (X) { return se(X.st.p.m === 1 && vic(S(X, quando(X, function (s) { return Math.abs(s.th) - PEN * RAD; })).T, q(3) * G)); } },
  'b5-S7.2c': { n: [PEN], p: function (X) { var s = S(X, quando(X, function (z) { return z.T * Math.cos(z.th) - X.st.p.m * G; })); return se(vic(Math.abs(s.th) / RAD, PEN), s.th / RAD); } },
  'b5-S7.3': { n: [acos(2 / 3)], p: function (X) { var s = S(X, quando(X, function (z) { return z.T - 2 * X.st.p.m * G; })); return se(vic(Math.abs(s.th) / RAD, acos(2 / 3)) && vic(63 / 32 - (1 - 0.5 * 2 / 3) * 1, 63 / 32 - 2 / 3), s.th / RAD); } },
  'b5-S7.5': { n: [], t: 0, v: { v: 7.01 }, p: function (X) { var s = S(X, quando(X, function (z) { return z.y; })); return se(vic(s.T, 3 * G * X.st.p.m, 5e-3) && X.st.p.v0 >= q(5 * G) && X.st.p.v0 < q(5 * G) + 0.01, s.T); } },
  'b5-L3': { n: [2.5, acos(0.25)], p: function (X) { return se(vic(massimo(X, function (s) { return s.T; }), 2.5 * G * X.st.p.m)); } }
 },
 'b5/molla': {
  'b3-Q11': { n: [0.05, 200 * 0.05], t: 0, v: { fe: -10, x: 5 } },
  'b3-Q12': { n: [0.1, 0.5, 0.1 * q(400)], p: function (X) { return se(vic(massimo(X, function (s) { return Math.abs(s.v); }), 2) && vic(Math.abs(S(X, quando(X, function (s) { return s.x; })).v), 2)); } },
  'b5-S6.6': { n: [], v: { x: 0, v: 0 }, p: function (X) { var d = 0.2 * G / 100, m = PI / q(100), i; if (!vic(X.st.T, 6 * m)) return 'durata ' + X.st.T; for (i = 0; i <= 6; i++) if (Math.abs(Math.abs(S(X, i * m).x) - (12 - 2 * i) * d) > 1e-6) return 'ampiezza ' + i; return ''; } }
 },
 'b5/potenza': {
  'b5-Q7': { n: [0.5 * 1000 * 36 / 1000, 6, 18 / 6, 3], p: function (X) { return se(vic(S(X, 3).v, 6)); } },
  'b5-S6.7b': { n: [60, 5000], p: function (X) { return tutti(X, function (s, u) { return vic(s.v, q(60000 * u / 2500)) && vic(s.x, 2 / 3 * q(24) * Math.pow(u, 1.5)); }); } },
  'b5-S6.7c': { n: [60, 2500, 2 / 3 * q(60000 / 2500), 10, 2 / 3 * q(24) * Math.pow(10, 1.5)], p: function (X) { return se(vic(S(X, 10).x, 2 / 3 * q(24) * Math.pow(10, 1.5))); } },
  'ex-A1-2223-1a': { n: [1.5, TRENO, 25, KM / 1000, 360], p: function (X) { var s = S(X, 360); return se(vic(X.st.p.m, TRENO) && vic(s.v, 25) && vic(s.x, KM), s.v + ' ' + s.x); } },
  'ex-A1-2223-1b': { n: [180, q((100 + 625) / 2), 35 / 2], p: function (X) { return se(vic(S(X, 180).v, q(362.5))) || tutti(X, function (s, u) { return vic(s.v, q(100 + 525 * u / 360)); }); } },
  'ex-A1-2223-1c': { n: [150, 60, 25], t: 0, v: { F: 150 }, p: function (X) { return se(vic(S(X, 360).F, 60000)) || tutti(X, function (s) { return vic(s.F * s.v, 1.5e6); }); } },
  'ex-A1-2223-1d': { n: [KM / 1000, 360, 25], p: function (X) { return se(vic(S(X, 360).x, KM) && vic(S(X, 360).v, 25)); } }
 },
 'b6/urto1': {
  'b5-Q9': { n: [(4 - 1) / 3, -1 - 1, 0.5 * 2 + 0.5 * 4], v: { cm: 1 }, p: function (X) { return se(vic(S(X, 0).Krel, 3) && vic(0.5 * 2 * 4 + 0.5 - 0.5 * 3 * 1, 3)); } },
  'b6-Q8': { n: [12 / 3, 36, 0.5 * 3 * 16, 12], v: { v1: 4, v2: 4, Q: 12 } },
  'b6-Q9': { n: [-6 / 3, 12 / 3, 6, 18], v: { v1: -2, v2: 4, Q: 0 }, p: function (X) { return se(vic(S(X, 0).p1, 6) && vic(S(X, 0).K1, 18) && vic(-2 + 8, 6) && vic(0.5 * 4 + 16, 18)); } },
  'b6-Q10': { n: [5], r: [-3], v: { v1: -3, v2: 5, Q: 0 } },
  'b6-S8.7a': { n: [1, 0.75, V87], v: { v1: 0, v2: 2 * V87 }, p: function () { return se(vic(q(2 * G * (1 - 0.75)), V87)); } },
  'b6-S8.7b': { n: [1, 2 * V87, 4 * V87 * V87 / (2 * G)], v: { v2: 2 * V87 } },
  'b6-S8.7c': { n: [2 * V87, V87], v: { v1: -V87, v2: V87 } },
  'b6-S8.9': { n: [1, 0.98, q(0.98), 5 * (1 - q(0.98))], v: { v1: 5 * (1 - q(0.98)) }, p: function (X) { return se(vic((1 - 0.98) / 2, 0.01) && vic(letto(X, 'Q') / (0.5 * 0.2 * 100), 0.01)); } },
  'ex-A6-2324-1': { n: [2, 2 * (2 * q(3) - 3)], r: [2 * q(3) - 3], p: function (X) { var a = 2 * (2 * q(3) - 3), K = urtoA6(a), i; for (i = 1; i < 400; i++) if (urtoA6(i / 100) > K + 1e-9) return 'massimo a ' + i / 100; return se(vic(S(X, X.st.T).K1, urtoA6(0.928))); } }
 },
 'b6/urto2': {
  'b6-Q13': { n: [90], v: { tot: 90 }, p: function (X) { for (var c = 20; c <= 160; c += 20) if (!con(X, { chi: c }, function () { return mostrato(X.c.valori(X.st).tot, 90); })) return 'χ = ' + c; return ''; } },
  'b6-S8.11': { n: [asin(1 / 2)], v: { t1: 30 }, p: function (X) { for (var c = 5, m = 0; c < 180; c++) m = Math.max(m, atan(Math.sin(c * RAD) / (2 + Math.cos(c * RAD)))); return se(vic(m, 30), m); } },
  'b6-S8.17': { n: [30, 75 - asin(1 / 2) / 2, 90], v: { t1: 30, t2: 60, tot: 90 } }
 },
 'b6/razzo': {
  'b6-Q6': { n: [2 * ln(4)], v: { vf: 2000 * ln(4) }, p: function (X) { return con(X, { M0: 3000, q: 40 }, function () { return se(mostrato(X.c.valori(X.st).vf, 2000 * ln(4))); }); } },
  'b6-Q7': { n: [10 * 2500 / 1000], v: { S: 25000 }, p: function (X) { return con(X, { M0: 8000 }, function () { return se(mostrato(X.c.valori(X.st).S, 25000)); }); } },
  'b6-S8.14': { n: [100, 1, 500, colpi(20)], v: { vf: 500 * ln(100 / 80) }, p: function () { return se(vic(500 * ln(1.25), 112, 5e-3)); } }
 },
 'b6/corda': {
  'b6-Q15': { n: [3 * 2 * G], v: { M: 6 * G }, p: function (X) { return con(X, { L: 2.5 }, function () { return se(mostrato(X.c.valori(X.st).M, 6 * G)); }); } },
  'b6-S8.15': { n: [], v: { M: 6 * G, N: 2 * G }, p: function (X) { return se([0.1, 0.3, 0.5].every(function (u) { return vic(S(X, u).N, 3 * 2 * G * G * u * u / (2 * 1.5)); })); } }
 },
 'b7/inerzia': {
  'b7-Q4': { n: [1.2 / 2, 2 * 1.44 / 12, 2 * 0.36, 2 * 1.44 / 3], v: { c: 0.24, s: 0.72, I: 0.96 } },
  'b7-Q5': { n: [3 * 0.04 / 2, 3 * 0.04, 1.5 * 3 * 0.04], v: { c: 0.06, s: 0.12, I: 0.18 } },
  'b7-Q11': { n: [0.5, 4 * 0.25 / 2, 0.5 * 0.5 * 100], v: { I: 0.5, K: 25 } }
 },
 'b7/carrucola': {
  'b7-Q8': { n: [G / 6], v: { T1: 2 * (G + G / 6), T2: 3 * (G - G / 6) }, p: function (X) { return se(vic(3 * (G - G / 6) - 2 * (G + G / 6), 0.5 * 2 * G / 6)) || con(X, { M: 0 }, function () { var v = X.c.valori(X.st); return se(String(v.T1) === String(v.T2)); }); } },
  'b7-S9.10a': { n: [2, G / 6], v: { a: G / 6 } },
  'b7-S9.10b': { n: [2], p: function (X) { var v = X.c.valori(X.st); return se(vic(2 * (G + G / 6) / (3 * (G - G / 6)), 14 / 15) && vic(2 * (1 + 6) / (3 * (1 + 4)), 14 / 15) && vic(leggi(v.T1).x / leggi(v.T2).x, 14 / 15, 3e-3)); } },
  'b7-S9.11': { n: [2, 1, 0.3, 1, -0.3 * 2 * G * G * (2 - 0.6) / (1 + 8)], p: function (X) { return se(vic(X.st.T, 1) && vic(S(X, 1).Q, 0.3 * 2 * G * G * 1.4 / 9), X.st.T + ' ' + S(X, X.st.T).Q); } }
 },
 'b7/asta': {
  'b7-Q13': { n: [1.5 * G], t: 0, v: { al: 1.5 * G }, p: function (X) { return con(X, { m: 9 }, function () { return se(mostrato(X.c.valori(X.st).al, 1.5 * G)); }); } },
  'b7-Q14': { n: [90, q(3 * G), 1, q(3 * G)], p: function (X) { var s = S(X, X.st.M.T1); return se(vic(s.th / RAD, 90) && vic(s.w, q(3 * G)) && vic(s.vPunta, q(3 * G))); } },
  'b7-S9.19': { n: [-90 + acos(1 / 3)], p: function (X) { var i, m = 1e9, w; for (i = 0; i <= 20000; i++) { var z = S(X, X.st.M.T1 * i / 20000); if (Math.abs(z.ry) < m) { m = Math.abs(z.ry); w = z; } if (z.ry < -1e-6) return 'il perno tira in giù'; } return se(m < 2 * G * 1e-3 && vic(w.th / RAD, acos(1 / 3) - 90, 5e-3), m + ' ' + w.th / RAD); } }, // la forza verticale tocca lo zero senza cambiare verso (parte a un grado dalla verticale, quindi solo quasi)
  'ex-A2-2122-2a': { n: [2, acos(3 / 5), acos(3 / 5) - 90], p: function (X) { var s = S(X, quando(X, function (z) { return z.lungo; }, 0.01)); return se(vic(s.th / RAD, acos(3 / 5) - 90, 5e-3), s.th / RAD); } }
 },
 'b7/scala': {
  'b7-S9.20b': { n: [3 / 2], p: function (X) { return tutti(X, function (s) { return s.via || vic(Math.hypot(s.x, s.y), 1.5); }) || se(!vic(Math.hypot(S(X, X.st.T).x, S(X, X.st.T).y), 1.5, 0.05), 'dopo il distacco è ancora un arco'); } },
  'b7-S9.20d': { n: [], p: function (X) { return tutti(X, function (s) { return s.via || vic(Math.hypot(s.vx, s.vy), 0.5 * q(3 * G * 4 * (sin(75) - Math.sin(s.a)))); }); } },
  'b7-S9.20f': { n: [60, 60, asin(2 / 3 * sin(60))], v: { s: asin(2 / 3 * sin(60)) }, p: function (X) { return se(vic(S(X, X.st.M.tS).a / RAD, asin(2 / 3 * sin(60)))); } }
 },
 'b8/piano': {
  'b8-Q1': { n: [G, 0.5, 5 / 7 * G * 0.5], v: { a: 5 / 14 * G } },
  'b8-Q2': { n: [], v: { q: 100 / 3 }, p: function (X) { var M = X.st.M, i; for (i = 1; i <= 50; i++) { var s = X.core.stato(X.st.p, M, 'cilindro', M.T * i / 50); if (!vic(s.Kr / (s.Kt + s.Kr), 1 / 3)) return 'non sempre un terzo'; } return ''; } },
  'b8-Q4': { n: [30, 2 / 7 * tan(30)], v: { mu: 2 / 7 * tan(30) } },
  'b8-Q5': { n: [scende(0.4), scende(0.5), scende(1)], v: { t: scende(1) }, p: function (X) { var o = X.st.M.o; return se(vic(o.sfera.tempo, scende(0.4)) && vic(o.cilindro.tempo, scende(0.5)) && vic(o.anello.tempo, scende(1))) || con(X, { m: 5, R: 0.1 }, function () { return se(vic(X.st.M.o.sfera.tempo, scende(0.4)), 'dipende da massa e raggio'); }); } },
  'b8-Q11': { n: [30, 1, q(4 * G / 3), 1], v: { v: q(4 * G / 3) }, p: function (X) { return con(X, { th: 20, L: 1 / sin(20) }, function () { return se(mostrato(X.c.valori(X.st).v, q(4 * G / 3))); }); } },
  'b8-S9.26a': { n: [45, tan(45) / 3], v: { mu: 1 / 3 } },
  'b8-S9.26b': { n: [2, 30, 2 * G * G * 0.25 / 3, scende(0.5), 2 * G], v: { t: scende(0.5) }, p: function (X) { var M = X.st.M, i; for (i = 0; i <= 20; i++) { var u = scende(0.5) * i / 20, s = X.core.stato(X.st.p, M, 'cilindro', u); if (!vic(s.Kt + s.Kr, 2 * G * G * 0.25 / 3 * u * u)) return 'K a ' + u; } return ''; } }
 },
 'b8/biliardo': {
  'b8-Q8': { n: [6, 5 * 6 / 7, 12 / (7 * 0.2 * G)], v: { v0: 6, w0: 0, vf: 30 / 7, t: 12 / (1.4 * G) } },
  'b8-Q9': { n: [12 / (7 * 0.2 * G)], v: { t: 12 / (1.4 * G) } },
  'ex-A3-2425-1a': { n: [], v: { t: 2.7 / (14 * 0.2 * 0.17 * G), vf: 1.5 / (14 * 0.17) } },
  'ex-A3-2425-1b': { n: [171 * 0.09 / (392 * 0.2 * 0.0289 * G)], p: function (X) { return se(vic(S(X, 2.7 / (14 * 0.2 * 0.17 * G)).x, 171 * 0.09 / (392 * 0.2 * 0.0289 * G))); } },
  'ex-A3-2425-1c': { n: [1.5 / (14 * 0.17)], v: { vf: 1.5 / (14 * 0.17) }, p: function (X) { return se(vic(S(X, X.st.T).u, 0) && vic(S(X, X.st.T).v, 1.5 / (14 * 0.17))); } },
  'ex-A2-2526-2': { n: [], v: { v0: 0.3 / 0.17, vf: 9 / 7 * 0.3 / 0.17 } }
 },
 'b8/cuneo': {
  'ex-C1-2223-3': { n: [5 * G * sin(35) * cos(35) / (21 + 2 + 5 * sin(35) * sin(35))], v: { A: 5 * G * sin(35) * cos(35) / (21 + 2 + 5 * sin(35) * sin(35)) } }
 },
 'b8/cupola': {
  'b8-S9.39': { n: [acos(10 / 17), 1, 0.1, q(10 * G * 1.1 / 0.17)], v: { th: acos(10 / 17), wd: q(10 * G * 1.1 / 0.17) } }
 }
};

/* ---------- i controlli ---------- */
var V = P.voci(), visti = {}, tot = 0;
Object.keys(E).forEach(function (dove) {
 var a = dove.split('/'), X = P.apri(+a[0].slice(1), a[1]), C = X.c.compiti || [], att = E[dove], male = [], numeri = 0;
 C.forEach(function (c) {
  var e = att[c.id], x = V[c.id]; tot++; if (!e) { male.push(c.id + ': manca qui'); return; } if (!x) { male.push(c.id + ': non è nel sito'); return; } if (visti[c.id]) male.push(c.id + ' è anche in ' + visti[c.id]); visti[c.id] = dove;
  // la nota: gli stessi numeri nello stesso ordine
  var g = grandezze(c.nota); numeri += g.length; if (g.length !== e.n.length) male.push(c.id + ': nella nota ' + g.length + ' grandezze (' + g.join(' ; ') + '), qui ' + e.n.length); else g.forEach(function (s, i) { if (!scritto(s, e.n[i])) male.push(c.id + ': nella nota ' + s + ', rifatto ' + e.n[i]); });
  if (c.nota.length > 235 || c.nota.length < 20 || c.nome.length > 60 || /[.:]$/.test(c.nome)) male.push(c.id + ': nota di ' + c.nota.length + ' caratteri, nome «' + c.nome + '»');
  // il laboratorio con quei dati
  X.st.fissi = []; X.st.t = 0; X.st.p = JSON.parse(JSON.stringify(X.c.par)); for (var k in c.par) X.st.p[k] = c.par[k]; X.modello(); X.st.t = e.t === undefined ? X.st.T : e.t;
  if (e.v) { var v = X.c.valori(X.st); for (k in e.v) if (!(k in v)) male.push(c.id + ': non c’è il valore ' + k); else if (!mostrato(v[k], e.v[k])) male.push(c.id + ': il laboratorio dice ' + k + ' = ' + v[k] + ', rifatto ' + e.v[k]); numeri += Object.keys(e.v).length; }
  if (e.p) { var r = e.p(X); if (r) male.push(c.id + ': ' + r); } if (!e.p && !e.v) male.push(c.id + ': nessun confronto con il laboratorio');
  // la risposta giusta: ogni numero è uno di quelli rifatti
  if (x.q && x.q.a !== null) { var noti = e.n.concat(e.r || [], Object.keys(e.v || {}).map(function (z) { return e.v[z]; })); grandezze(x.q.o[x.q.a].replace(/^[a-e]\) /, '')).forEach(function (s) { numeri++; if (!noti.some(function (z) { return scritto(s, z); })) male.push(c.id + ': nella risposta giusta c’è ' + s); }); }
  // il rimando alla pagina dell'esercizio
  if (!x.v.u || !x.b.dispense.some(function (d) { return d.unita.some(function (z) { return z.id === x.v.u; }); })) male.push(c.id + ': unità ' + x.v.u + ' sconosciuta');
 });
 Object.keys(att).forEach(function (id) { if (!C.some(function (c) { return c.id === id; })) male.push(id + ' non è più nel laboratorio'); });
 t(dove + ': ' + C.length + ' esercizi, note, valori e risposte tornano (' + numeri + ' numeri)', !male.length, male.length ? male.join('\n     ') : undefined);
});
var fs = require('fs'), path = require('path'), tuttiLab = []; for (var b = 1; b <= 8; b++) fs.readdirSync(path.join(__dirname, '../materie/fisica/b' + b)).forEach(function (f) { var m = /^lab_(\w+)\.js$/.exec(f); if (m) tuttiLab.push('b' + b + '/' + m[1]); });
t('ci sono tutti i laboratori, ognuno con almeno un esercizio', tuttiLab.length === Object.keys(E).length && tuttiLab.every(function (d) { return E[d] && Object.keys(E[d]).length; }), tuttiLab.length + ' laboratori, ' + tot + ' esercizi');
console.log('\n' + ok + ' ok, ' + ko + ' falliti'); if (ko) process.exit(1);
