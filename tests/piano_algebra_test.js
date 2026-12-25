/* Test di AlgPiano (materie/algebra/core/piano.js): camera, quadretti, rette tagliate dal bordo, griglie, angoli. Tutto rifatto con conti diretti. */
require('../js/lab/lab.js'); var S3 = require('../materie/algebra/core/spazio.js'), P = require('../materie/algebra/core/piano.js'), K = P._core;
var ok = 0, ko = 0; function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function r(a, b) { return a + Math.random() * (b - a); } function ri(a, b) { return Math.floor(r(a, b + 1)); } function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-9) * (1 + Math.abs(b)); }

(function () {
 var male = 0, fuori = 0, i; for (i = 0; i < 2000; i++) {
  var W = r(300, 1200), H = r(250, 700), E = r(1, 60), c = [r(-5, 5), r(-5, 5)], C = K.camera({ zoom: r(0.3, 4), c: c }, W, H, E), p = [r(-20, 20), r(-20, 20)], q = C.px(p), z = C.inv(q[0], q[1]), a = C.px([p[0] + 1, p[1]]), b = C.px([p[0], p[1] + 1]);
  if (!vic(z[0], p[0], 1e-7) || !vic(z[1], p[1], 1e-7)) male++; if (!(a[0] > q[0] && Math.abs(a[1] - q[1]) < 1e-9 && b[1] < q[1] && Math.abs(b[0] - q[0]) < 1e-9 && vic(a[0] - q[0], q[1] - b[1], 1e-7))) male++;
  var D = K.camera({ zoom: 1, c: c }, W, H, E); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (s) { var y = D.px([c[0] + s[0] * E, c[1] + s[1] * E]); if (y[0] < 0 || y[0] > W || y[1] < 0 || y[1] > H) fuori++; });
 }
 t('camera: px e inv sono inverse, unità uguali sui due assi, y verso l’alto', male === 0, male); t('il quadrato di mezzo lato E sta tutto nella figura', fuori === 0, fuori);
})();

(function () {
 var male = 0, i; for (i = 0; i < 3000; i++) { var k = Math.pow(10, r(-2, 3)), m = r(18, 60), q = K.quadretto(k, m), e = Math.pow(10, Math.floor(Math.log10(q) + 1e-9)), f = Math.round(q / e * 1e6) / 1e6; if ([1, 2, 5].indexOf(f) < 0 || q * k < m - 1e-6 * m) male++; var prima = f === 5 ? 2 * e : f === 2 ? e : 0.5 * e; if (prima * k >= m) male++; }
 t('quadretti: 1, 2 o 5 × 10ⁿ, il più piccolo che si legge', male === 0, male);
})();

(function () { // retta e rettangolo: si cammina sulla retta a passi piccoli
 var male = 0, viste = 0, i, j; for (i = 0; i < 700; i++) {
  var R = [r(-9, -1), r(-9, -1), r(1, 9), r(1, 9)], p = [r(-12, 12), r(-12, 12)], a = Math.random() < 0.15 ? 0 : r(0, 6.283), v = [Math.cos(a), Math.sin(a)]; if (Math.random() < 0.1) v = [0, 1]; var T = K.tagliaRetta(p, v, R), t0 = null, t1 = null;
  for (j = -4000; j <= 4000; j++) { var s = j * 0.01, x = p[0] + s * v[0], y = p[1] + s * v[1]; if (x >= R[0] && x <= R[2] && y >= R[1] && y <= R[3]) { if (t0 === null) t0 = s; t1 = s; } }
  if (T) viste++; if (!T) { if (t0 !== null && t1 - t0 > 0.02) male++; } else if (t0 === null) { if (T[1] - T[0] > 0.02) male++; } else if (Math.abs(T[0] - t0) > 0.011 || Math.abs(T[1] - t1) > 0.011) male++;
 }
 t('tratto di retta che si vede', male === 0 && viste > 200, male + ' errori, ' + viste + ' rette viste');
})();

(function () { // filari: quali rette o + iu + λw toccano il rettangolo
 var male = 0, tot = 0, i, k; for (i = 0; i < 400; i++) {
  var R = [r(-9, -1), r(-9, -1), r(1, 9), r(1, 9)], o = [r(-3, 3), r(-3, 3)], u = [ri(-4, 4), ri(-4, 4)], w = [ri(-4, 4), ri(-4, 4)]; if (Math.abs(u[0] * w[1] - u[1] * w[0]) < 1) continue; var I = K.filari(o, u, w, R, 1e4); tot++;
  for (k = -60; k <= 60; k++) { var T = K.tagliaRetta([o[0] + k * u[0], o[1] + k * u[1]], w, R), c = I.indexOf(k) >= 0; if (T && T[1] - T[0] > 1e-6 && !c) male++; if (c && !T) { /* solo se passa proprio per uno spigolo */ var n = [-w[1], w[0]], d = [[0, 1], [2, 1], [2, 3], [0, 3]].map(function (q) { return Math.abs(n[0] * (R[q[0]] - o[0] - k * u[0]) + n[1] * (R[q[1]] - o[1] - k * u[1])); }); if (Math.min.apply(null, d) > 1e-6) male++; } }
 }
 t('griglia: tutte e sole le rette che attraversano la figura', male === 0 && tot > 200, male + ' errori su ' + tot);
 t('griglia schiacciata: u e w paralleli danno una retta sola, w nullo nessuna', K.filari([0, 0], [2, 4], [1, 2], [-5, -5, 5, 5]).join() === '0' && K.filari([0, 0], [2, 4], [0, 0], [-5, -5, 5, 5]).length === 0);
 t('troppe rette: non si disegnano', K.filari([0, 0], [0.01, 0], [0, 1], [-5, -5, 5, 5], 80).length === 0);
})();

(function () {
 var male = 0, i; for (i = 0; i < 3000; i++) {
  var a = r(0, 2 * Math.PI), b = r(0, 2 * Math.PI), u = [r(0.2, 5), 0], l = u[0], m = r(0.2, 5); u = [l * Math.cos(a), l * Math.sin(a)]; var w = [m * Math.cos(b), m * Math.sin(b)], g = (b - a + 4 * Math.PI) % (2 * Math.PI), x = K.apertura(u, w, true), y = K.apertura(u, w), rr = r(0.3, 3), A = K.arco([1, -2], u, w, rr, true), n = A.punti.length, f = A.punti[n - 1], h = A.punti[0];
  if (!vic(x, g, 1e-7) || Math.abs(y) > Math.PI + 1e-9 || !vic(Math.cos(y), Math.cos(g), 1e-7) || !vic(Math.sin(y), Math.sin(g), 1e-7)) male++;
  if (!vic(h[0], 1 + rr * Math.cos(a), 1e-7) || !vic(f[0], 1 + rr * Math.cos(b), 1e-7) || !vic(f[1], -2 + rr * Math.sin(b), 1e-7) || A.punti.some(function (p) { return !vic(Math.hypot(p[0] - 1, p[1] + 2), rr, 1e-7); })) male++;
 }
 t('angoli: antiorario in [0, 2π[ e tra due vettori in [0, π] con il verso; arco dal primo al secondo', male === 0, male);
})();
t('AlgPiano usa le stesse scritte di AlgSpazio', P.scriviNum === S3.scriviNum && P.scriviNum(-1.5) === '−1,5');
t('cerchio: punti a distanza r dal centro, in senso antiorario', P.cerchio([1, 2], 3, 12).every(function (p, i, V) { var q = V[(i + 1) % 12]; return vic(Math.hypot(p[0] - 1, p[1] - 2), 3) && P.det([p[0] - 1, p[1] - 2], [q[0] - 1, q[1] - 2]) > 0; }));

/* dove due lastre si tagliano (AlgSpazio.taglio) */
(function () {
 function cas() { return [ri(-3, 3), ri(-3, 3), ri(-3, 3)]; } var male = 0, si = 0, no = 0, i, j; for (i = 0; i < 1500; i++) {
  var A = { n: cas(), d: ri(-4, 4), r: r(2, 6), centro: cas() }, B = { n: cas(), d: ri(-4, 4), r: r(2, 6), centro: cas() }; if (!S3.lun(A.n) || !S3.lun(B.n)) continue; var q = S3.taglio(A, B), v = S3.vet(A.n, B.n), TA = S3._core.telaio(A.n, A.d, A.centro), TB = S3._core.telaio(B.n, B.d, B.centro);
  function dentro(p, T, rr) { var m = S3.dif(p, T.c); return Math.abs(S3.sca(m, T.h)) <= rr + 1e-7 && Math.abs(S3.sca(m, T.g)) <= rr + 1e-7 && Math.abs(S3.sca(m, T.n)) < 1e-7; }
  if (S3.lun(v) < 1e-9) { if (q) male++; continue; }
  if (q) { si++; [0, 0.3, 0.5, 1].forEach(function (f) { var p = S3.tra(q[0], q[1], f); if (!dentro(p, TA, A.r) || !dentro(p, TB, B.r)) male++; }); var e = S3.ver(S3.dif(q[1], q[0])); [[q[0], -1], [q[1], 1]].forEach(function (z) { var p = S3.som(z[0], S3.per(e, z[1] * 0.01)); if (dentro(p, TA, A.r) && dentro(p, TB, B.r)) male++; }); }
  else { no++; for (j = 0; j < 40; j++) { /* punti a caso della lastra A: nessuno deve stare anche in B passando da una parte all'altra */ var a = r(-A.r, A.r), b = r(-A.r, A.r), p1 = S3.som(TA.c, S3.som(S3.per(TA.h, a), S3.per(TA.g, b))); if (dentro(p1, TB, B.r)) male++; } }
 }
 t('tratto comune a due lastre: sta in tutte e due e non si può allungare', male === 0 && si > 300 && no > 50, male + ' errori, ' + si + ' tagliate, ' + no + ' no');
})();
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exit(1);
