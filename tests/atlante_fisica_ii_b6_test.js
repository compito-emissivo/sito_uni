/* Laboratori del blocco 6 di Fisica II: ogni domanda si rilegge dal testo e si ricalcola qui. Le traiettorie si integrano passo per passo, le forze sulle spire si sommano pezzetto per pezzetto. */
'use strict';
var K = require('./conti_fisica_ii.js'), m = K.m, M = Math, PI = M.PI, e = 1.602e-19, u = 1.6605e-27, mp = 1.673e-27, G = PI / 180;
function n(s) { return parseFloat(s.replace('−', '-').replace(',', '.')); }
function v(a, b, t) { return M.abs(a - b) <= (t || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-12); }
/* moto nel piano con B lungo z ed E lungo y; o = q/m, s = [x, y, vx, vy] */
function passo(s, o, E, B, h) { function f(z) { return [z[2], z[3], o * z[3] * B, o * (E - z[2] * B)]; } function p(k, c) { return s.map(function (t, i) { return t + c * k[i]; }); } var a = f(s), b = f(p(a, h / 2)), c = f(p(b, h / 2)), d = f(p(c, h)); return s.map(function (t, i) { return t + h * (a[i] + 2 * b[i] + 2 * c[i] + d[i]) / 6; }); }
function evolvi(s, o, E, B, T, N) { for (var i = 0; i < N; i++) s = passo(s, o, E, B, T / N); return s; }
/* ingresso perpendicolare in x > 0: esce a sinistra o oltre d. y in modulo, durata */
function attraversa(o, w, B, d) { var h = 1e-3 / o / B, s = [0, 0, w, 0], p, t = 0; do { p = s; s = passo(s, o, 0, B, h); t += h; } while (s[0] > 0 && s[0] < d); var f = s[0] <= 0 ? p[0] / (p[0] - s[0]) : (d - p[0]) / (s[0] - p[0]); return { passa: s[0] >= d, y: M.abs(p[1] + f * (s[1] - p[1])), t: t - h * (1 - f), a: M.abs(M.atan2(p[3] + f * (s[3] - p[3]), p[2] + f * (s[2] - p[2]))) / G }; }
/* velocità di soglia per attraversare: bisezione */
function soglia(o, B, d) { var a = 0.2 * o * B * d, b = 5 * o * B * d, i, h; for (i = 0; i < 22; i++) { h = (a + b) / 2; if (attraversa(o, h, B, d).passa) b = h; else a = h; } return a; }
/* forza su una linea di punti P(t) nel piano xy con B lungo z */
function linea(P, I, B, N) { var x = 0, y = 0, i, a, b, c; for (i = 0; i < N; i++) { a = P(i / N); b = P((i + 1) / N); c = B(P((i + 0.5) / N)[0]); x += I * (b[1] - a[1]) * c; y -= I * (b[0] - a[0]) * c; } return [x, y]; }
/* momento su un rettangolo a × b, normale a t gradi da B: due forze per i loro bracci */
function coppia(I, a, b, B, t) { var h = b / 2, F = I * a * B, y1 = [-M.sin(t * G) * h, M.cos(t * G) * h]; return M.abs(y1[0] * F - (-y1[0]) * F); }
function un(b) { return function () { return b; }; }
var VERSI = { destra: [1, 0], sinistra: [-1, 0], 'l’alto': [0, 1], 'il basso': [0, -1] };
var U = K.corri(6, {
 forza: function (x) { var r = m(x, /carica \+(2?)e va a (\d+)·10⁶ m\/s in un campo di (\S+) T.*angolo di (\d+)°/), w = r[2] * 1e6, B = n(r[3]); return (r[1] ? 2 : 1) * e * M.abs(w * B * M.sin(r[4] * G)) * 1e14; },
 verso: function (x) { var r = m(x, /Un (elettrone|protone) va verso (.+?)\. Il campo B (esce|entra)/), w = VERSI[r[2]], s = (r[1] === 'elettrone' ? -1 : 1) * (r[3] === 'esce' ? 1 : -1), f = [s * w[1], -s * w[0]]; return 'verso ' + Object.keys(VERSI).filter(function (k) { return VERSI[k][0] === f[0] + 0 && VERSI[k][1] === f[1] + 0; })[0]; },
 cerchio: function (x) { var r = m(x, /m = (\S+?)·10⁻²⁷ kg, carica \+(2?)e\) va a (\d+)·10⁶ m\/s.*campo di (\S+) T/), o = r[2] ? 2 * e / 6.645e-27 : e / mp, a = attraversa(o, r[3] * 1e6, n(r[4]), 1e9); return /giro/.test(x.testo) ? 2 * a.t * 1e9 : a.y / 2 * 100; },
 elica: function (x) { var r = m(x, /va a (\d+)·10⁵ m\/s.*angolo di (\d+)° con un campo di (\S+) T/), a = attraversa(e / mp, r[1] * 1e5 * M.sin(r[2] * G), n(r[3]), 1e9); return r[1] * 1e5 * M.cos(r[2] * G) * 2 * a.t * 100; },
 selettore: function (x) { var B = n(m(x, /B vale (\S+) T/)[1]), q = x.testo.match(/campo elettrico è (\S+) kV/), w = x.testo.match(/vanno a (\d+)·10⁴/); return q ? n(q[1]) * 1000 / B / 1e4 : w[1] * 1e4 * B / 1000; },
 spettro: function (x) { var r = m(x, /massa (\d+) u(?: e (\d+) u)? .*accelerati da (\d+) kV.*campo di (\d+) mT/); function y(k) { var o = e / k / 1.6605e-27; return attraversa(o, M.sqrt(2 * o * r[3] * 1000), r[4] / 1000, 1e9).y * 100; } return r[2] ? y(r[2]) - y(r[1]) : y(r[1]); },
 limite: function (x) { var r = m(x, /massa (\d+) u .*larga (\d+) cm con B = (\d+) mT/), o = e / r[1] / u, q = x.testo.match(/Vanno a (\d+) km/); return q ? attraversa(o, q[1] * 1000, r[3] / 1000, r[2] / 100).a : soglia(o, r[3] / 1000, r[2] / 100) / 1000; },
 freno: function (x) { var r = m(x, /massa (\d+) u .*velocità (\d+) km\/s arrivano su una striscia larga (\d+) cm con B = (\d+) mT/), o = e / r[1] / u, s = soglia(o, r[4] / 1000, r[3] / 100), w = r[2] * 1000, t = (r[3] / 100) / ((w + s) / 2); return (w - s) / t / o / 1000; },
 filo: function (x) { var d = x.testo.match(/dritto lungo (\d+) cm, percorso da (\d+) A, forma un angolo di (\d+)° con un campo uniforme di (\S+) T/), r, q, f; if (d) return M.abs(linea(function (t) { return [d[1] / 100 * M.sin(d[3] * G) * t, 0]; }, +d[2], un(n(d[4])), 10)[1]); r = m(x, /(semi|quarto).*raggio (\d+) cm è percorso da (\d+) A.*uniforme di (\S+) T/); q = r[1] === 'semi' ? PI : PI / 2; f = linea(function (t) { return [r[2] / 100 * M.cos(q * t), r[2] / 100 * M.sin(q * t)]; }, +r[3], un(n(r[4])), 2000); return M.sqrt(f[0] * f[0] + f[1] * f[1]); },
 momento: function (x) { var r = m(x, /di (\d+) spir[ae], lati (\d+) cm e (\d+) cm, è percorsa da (\d+) A in un campo uniforme di (\d+) mT\. (Il piano|Il momento).*angolo di (\d+)°/), t = r[6] === 'Il piano' ? 90 - r[7] : +r[7]; return r[1] * coppia(+r[4], r[2] / 100, r[3] / 100, r[5] / 1000, t) * 1000; },
 gradiente: function (x) { var r = m(x, /lato (\d+) cm.*x = (\d+) cm.*vale (\d*)·?x.*è di (\d+) A in senso (antiorario|orario)/), a = r[1] / 100, x0 = r[2] / 100, P = function (t) { t *= 4; return t < 1 ? [x0 + a * t, 0] : t < 2 ? [x0 + a, a * (t - 1)] : t < 3 ? [x0 + a * (3 - t), a] : [x0, a * (4 - t)]; }; return (r[5] === 'orario' ? -1 : 1) * linea(P, +r[4], function (z) { return (r[3] || 1) * z; }, 4000)[0]; },
 ruota: function (x) { var r = m(x, /Un (disco|anello).*raggio (\d+) cm ha carica (\d+) μC.*a (\d+) rad/), R = r[2] / 100, q = +r[3], w = +r[4]; if (/la corrente/.test(x.testo)) return q / (2 * PI / w); return r[1] === 'anello' ? q * R * (w * R) / 2 : K.quad(function (s) { return q * 2 * s / R / R * s * w * s / 2; }, 0, R, 2000); },
 hall: function (x) { var r = m(x, /spessa (\S+) mm è percorsa da (\d+) mA in un campo di (\d+) mT/), w = 0.004, V = x.testo.match(/di Hall di (\S+) mV/), k = x.testo.match(/Ci sono (\d+)·/), A = w * n(r[1]) / 1000; if (k) return r[2] / 1000 / (k[1] * 1e21 * e * A) * r[3] / 1000 * w * 1000; /* la tensione nel testo è arrotondata: n torna intero entro l'1% */ var N = r[2] / 1000 / (e * A * (n(V[1]) / 1000 / w / (r[3] / 1000))) / 1e21; return M.abs(N - M.round(N)) < 0.01 * N ? M.round(N) : N; }
}), A = U._core;

/* carica: la formula del laboratorio contro l'integrazione */
[['p', 5, 100, 0, 0.4], ['p', 5, 100, 50, 1.1], ['a', 7.5, 60, 85, 1.5], ['h', 3, 200, 40, 0.77], ['h', 10, 50, 0, 1.3]].forEach(function (z) {
 var p = { c: z[0], v: z[1], B: z[2], E: z[3] }, c = A.CHI[p.c], o = c[0] * 1.602e-19 / c[1], s = evolvi([0, 0, p.v * 1e5, 0], o, p.E * 1000, p.B / 1000, z[4] * 1e-6, 20000), q = A.moto(p, z[4]), k = z.join();
 K.t('carica ' + k, v(s[0] * 100, q.x) && M.abs(s[1] * 100 - q.y) < 1e-5 && M.abs(s[2] / 1e5 - q.vx) < 1e-6 && M.abs(s[3] / 1e5 - q.vy) < 1e-6);
 K.t('carica ' + k + ': energia', v(q.K - A.moto(p, 0).K, c[0] * p.E * q.y / 100, 1e-6) || M.abs(q.K - A.moto(p, 0).K - c[0] * p.E * q.y / 100) < 1e-6);
 K.t('carica ' + k + ': raggio e giro', v(attraversa(M.abs(o), p.v * 1e5, p.B / 1000, 1e9).y * 50, q.r) && v(attraversa(M.abs(o), p.v * 1e5, p.B / 1000, 1e9).t * 2e6, q.T) && v(q.Fm, 1.602e-19 * p.v * 1e5 * p.B / 1000 * 1e15 * M.abs(c[0]))); });
K.t('selettore dritto', M.abs(A.moto({ c: 'a', v: 5, B: 100, E: 50 }, 1.2).y) < 1e-9);
/* isotopi */
[[6, 1, 100], [22, 5, 200], [37, 10, 480]].forEach(function (z) { var o = e / z[0] / u, w = A.velo(z[0], z[1]) * 1000; K.t('isotopo ' + z.join(), v(w * w / 2 / o, z[1] * 1000) && v(attraversa(o, w, z[2] / 1000, 1e9).y * 50, A.raggio(z[0], z[1], z[2]))); });
/* striscia: frenata e poi campo, tutto integrato */
[[150, 0, 200, 10, 20], [150, 14, 200, 10, 20], [150, 13, 200, 10, 20], [80, 20, 100, 6, 40], [60, 9, 300, 12, 20], [200, 30, 60, 5, 30]].forEach(function (z) {
 var p = { v: z[0], E: z[1], B: z[2], d: z[3], m: z[4] }, o = e / p.m / u, a = o * p.E * 1000, x = -0.1, w = p.v * 1000, h = 0.1 / w / 20000, q = A.strip(p), g; while (x < 0 && w > 0) { x += w * h - a * h * h / 2; w -= a * h; }
 if (w <= 0) return K.t('striscia ' + z.join() + ' ferma', q.esito === 'fermo' && v(x * 100, q.y, 1e-3)); g = attraversa(o, w, p.B / 1000, p.d / 100);
 K.t('striscia ' + z.join(), v(w / 1000, q.v, 1e-3) && (g.passa ? q.esito === 'passa' && v(g.a, q.a / G, 2e-3) : q.esito === 'torna' && v(g.y * 50, q.r, 1e-3)) && v(soglia(o, p.B / 1000, p.d / 100) / 1000, q.lim, 1e-4)); });
/* spira: coppia dai bracci, energia dal lavoro */
[[50, 1, 6, 4, 300, 60], [1, 5, 10, 10, 500, 200], [20, 2.5, 3, 8, 150, 315]].forEach(function (z) { var p = { N: z[0], I: z[1], a: z[2], b: z[3], B: z[4], t: z[5] }, q = A.spira(p), C = function (t) { return A.spira({ N: p.N, I: p.I, a: p.a, b: p.b, B: p.B, t: t }).tau; }; K.t('spira ' + z.join(), v(M.abs(q.tau), p.N * coppia(p.I, p.a / 100, p.b / 100, p.B / 1000, p.t)) && v(q.F, p.N * M.abs(linea(function (t) { return [p.a / 100 * t, 0]; }, p.I, un(p.B / 1000), 4)[1])) && v(q.U, K.quad(C, 90, p.t, 4000) * G, 1e-5)); });
/* Hall: equilibrio delle forze sui portatori e segno */
[['e', 20, 2, 0.5, 400], ['p', 20, 2, 0.5, 400], ['e', 8, 7, 0.1, -250]].forEach(function (z) { var p = { c: z[0], I: z[1], n: z[2], s: z[3], B: z[4] }, q = A.hall(p), c = p.c === 'e' ? -1 : 1, Ey = -q.V / 1000 / 0.01, Fm = -c * q.v * p.B / 1000; K.t('Hall ' + z.join(), v(c * p.n * 1e21 * e * q.v * 0.01 * p.s / 1000, p.I / 1000) && v(c * Ey, -Fm) && (Fm < 0) === (p.B > 0) && v(M.abs(q.EH), M.abs(Ey))); });
K.fine();
