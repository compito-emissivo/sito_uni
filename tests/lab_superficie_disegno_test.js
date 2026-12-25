/* Prova di "Punto su una superficie" (materie/disegno/b2/lab_superficie.js): P resta sul solido comunque lo si trascini, si vede da dove si dice, le linee
 * della costruzione passano per P e stanno sulla superficie, i conti scritti tornano, gli esercizi e i messaggi d'errore sono giusti. */
'use strict';
var L = require('../materie/disegno/b2/lab_superficie.js'), C = L._core, A = require('../materie/disegno/b2/atlante.js'), D = require('../materie/disegno/b1/monge.js'), CAT = A._core.CAT;
var ok = 0, ko = 0; function T(c, n) { if (c) ok++; else { ko++; if (ko < 30) console.log('KO ' + n); } }
function circa(a, b, t) { return Math.abs(a - b) <= (t || 1e-6); }
/* distanza con segno dalla superficie laterale nel piano orizzontale di P (0 = sulla superficie, > 0 = dentro) */
function dentro(d, P) {
 var x = P[0], y = P[1], z = P[2]; if (d.k !== 'poly') { var r = d.k === 'cil' ? d.r : d.k === 'cono' ? d.r * (1 - z / d.h) : Math.sqrt(Math.max(0, d.r * d.r - (z - d.z0) * (z - d.z0))); return r - Math.hypot(x - d.c[0], y - d.c[1]); }
 var k = d.apice ? 1 - z / d.h : 1, B = d.base.map(function (p) { return d.apice ? [d.apice[0] + k * (p[0] - d.apice[0]), d.apice[1] + k * (p[1] - d.apice[1])] : p; }), m = [0, 1].map(function (i) { return B.reduce(function (s, p) { return s + p[i]; }, 0) / B.length; });
 return Math.min.apply(null, B.map(function (p, i) { var q = B[(i + 1) % B.length], n = [q[1] - p[1], p[0] - q[0]], l = Math.hypot(n[0], n[1]), s = ((m[0] - p[0]) * n[0] + (m[1] - p[1]) * n[1]) / l, t = ((x - p[0]) * n[0] + (y - p[1]) * n[1]) / l; return s < 0 ? -t : t; }));
}
function alto(d) { return d.k === 'sfera' ? [d.z0 - d.r, d.z0 + d.r] : [0, d.h]; }
/* camminando da P verso chi guarda (asse i crescente) si esce subito dal solido? */
function libero(d, P, i) { var a = alto(d); for (var s = 0.3; s < 120; s += 0.3) { var X = P.slice(); X[i] += s; if (X[2] > a[1] || X[2] < a[0]) return true; if (dentro(d, X) > 0.02) return false; } return true; }
/* la faccia di P contiene la direzione i dello sguardo? */
function taglio(d, P, i) { return d.k === 'poly' && [0.2, -0.2].some(function (s) { var X = P.slice(); X[i] += s; return Math.abs(dentro(d, X)) < 1e-7; }); }
/* lo sguardo sfiora appena il solido in P: qui il confronto a passi non sa decidere */
function radente(d, P, i) { var m = 0; for (var s = -100; s < 100; s += 0.5) { var X = P.slice(); X[i] += s; m = Math.max(m, dentro(d, X)); } return m < 0.2 && !taglio(d, P, i); }
function conti(t) {
 var o = [], m, re = /((?:√\(|\(|[\d,]+)[\d,\s·/+−²√()]*) = ([\d,]+)( mm|\.)/g;
 while ((m = re.exec(t))) {
  var n = 0, v = [], k, i, js = m[1].replace(/([\d,]+)²/g, 'sq($1)').replace(/\d+(,\d+)?/g, function (x) { return '(' + x.replace(',', '.') + '+q[' + (n++) + '])'; }).replace(/−/g, '-').replace(/·/g, '*').replace(/√/g, 'rad'), f = Function('q', 'sq', 'rad', 'return ' + js);
  for (k = 0; k < 1 << n; k++) { var q = []; for (i = 0; i < n; i++) q.push(k >> i & 1 ? 0.005 : -0.005); v.push(f(q, function (x) { return x * x; }, function (x) { return Math.sqrt(Math.max(0, x)); })); }
  o.push([Math.min.apply(null, v) - 0.005, Math.max.apply(null, v) + 0.005, +m[2].replace(',', '.')]);
 }
 return o;
}
function num(t, re) { var m = t.match(re); return m ? +m[1].replace(',', '.') : null; }
var CIFRE = {}; Object.keys(CAT).concat(L.COMPITI).forEach(function (k) {
 var d = CAT[k] ? CAT[k][1] : C.COMPITI[k].d, a = alto(d), i, j, tot = 0;
 for (i = 0; i < 400; i++) {
  var q2 = [-Math.random() * 85, Math.random() * 90 - 5], q3 = [Math.random() * 85, Math.random() * 90 - 5], q1 = [-Math.random() * 85, -Math.random() * 85], dav = Math.random() < 0.5, P = C.daFronte(d, q2, dav), Q = C.daSinistra(d, q3, dav), R = C.daSopra(d, q1, P), Z = C.radiale(d, [Math.random() * 90, Math.random() * 90, Math.random() * 90]);
  [P, Q, R, Z].forEach(function (X, n) { T(X.every(isFinite) && circa(dentro(d, X), 0, 2e-6) && X[2] >= a[0] && X[2] <= a[1], k + ': punto fuori dalla superficie (modo ' + n + ') ' + X); });
  /* se il clic cade dentro la vista, la proiezione è proprio lì; davanti o dietro come chiesto */
  var in2 = [0.7, -0.7].every(function (e) { return [0, 1].some(function (s) { var X = C.daFronte(d, [q2[0] + e, q2[1]], !s); return circa(-X[0], q2[0] + e) && circa(X[2], q2[1]); }); }); if (in2) { T(circa(-P[0], q2[0]) && circa(P[2], q2[1]), k + ': P2 non segue il clic'); T(C.siVede(d, P, 2) === dav || C.siVede(d, P, 2) === null || Math.abs(C.gemello(d, P)[1] - P[1]) < 0.5, k + ': davanti e dietro'); }
  if (circa(Q[1], q3[0]) && circa(Q[2], q3[1])) { tot++; } if (Math.min(dentro(d, [-q1[0], -q1[1], a[0] + (d.k === 'sfera' ? d.r : 0.6)]), 1) > 0.9 && d.k !== 'cil' && (d.k !== 'poly' || d.apice) && Math.hypot(-q1[0] - (d.c || d.apice)[0], -q1[1] - (d.c || d.apice)[1]) > 1.5) T(circa(-R[0], q1[0], 1e-6) && circa(-R[1], q1[1], 1e-6), k + ': P1 non segue il clic ' + R + ' / ' + q1); if (d.k === 'cil' || (d.k === 'poly' && !d.apice)) T(circa(R[2], P[2]), k + ': trascinando in pianta cambia la quota'); if (d.k === 'sfera') T((R[2] >= d.z0) === (P[2] >= d.z0), k + ': la sfera cambia metà');
  [P, Q, R, Z].forEach(function (X) { [2, 3].forEach(function (v) { var ax = v === 2 ? 1 : 0; if (radente(d, X, ax)) return; T(C.siVede(d, X, v) === (taglio(d, X, ax) ? null : libero(d, X, ax)), k + ': si vede dalla vista ' + v + '? ' + X); }); var su = C.siVede(d, X, 1); if (d.k === 'sfera' && Math.abs(X[2] - d.z0) > 0.5) T(su === X[2] > d.z0, k + ': si vede dall\'alto'); if (d.k === 'cono' || d.apice) T(su === true, k + ': si vede dall\'alto'); if (d.k === 'cil') T(su === null, k + ': dall\'alto è di taglio'); });
  var W = C.gemello(d, P); T(circa(W[0], P[0]) && circa(W[2], P[2]) && circa(dentro(d, W), 0, 2e-6), k + ': punto gemello');
  C.metodi(d).forEach(function (m) {
   var c = C.costruzione(d, P, m), s = C.spiega(d, P, m), passa = false; c.linee.forEach(function (l) { var n = l.p.length; l.p.forEach(function (X, h) { var Y = l.p[(h + 1) % n]; if (!l.chiusa && h === n - 1) return; for (j = 0; j < 4; j++) { var F = X.map(function (x, w) { return x + (Y[w] - x) * j / 4; }); T(Math.abs(dentro(d, F)) < (m === 'fro' ? 0.7 : n > 8 ? 0.06 : 1e-6) || F[2] > a[1] - 1.5, k + ' ' + m + ': linea fuori dalla superficie ' + F + ' ' + dentro(d, F)); } var v = Y.map(function (y, w) { return y - X[w]; }), lv = Math.hypot(v[0], v[1], v[2]), t = lv ? Math.max(0, Math.min(1, v.reduce(function (r, x, w) { return r + x * (P[w] - X[w]); }, 0) / lv / lv)) : 0; if (Math.hypot(X[0] + t * v[0] - P[0], X[1] + t * v[1] - P[1], X[2] + t * v[2] - P[2]) < (n > 8 ? 0.08 : 1e-6)) passa = true; }); }); T(passa, k + ' ' + m + ': la linea non passa per P');
   s.forEach(function (t) { conti(t).forEach(function (x) { CIFRE[k + m] = (CIFRE[k + m] || 0) + 1; T(x[2] >= x[0] && x[2] <= x[1], k + ' ' + m + ': "' + t + '" dà tra ' + x[0] + ' e ' + x[1]); }); }); var y = num(s[s.length - 1], /y = ([\d,]+) mm/); T(circa(y, P[1], 0.006), k + ': y nel testo'); T(circa(num(s[s.length - 1], /quota di P_2, ([\d,]+) mm/), P[2], 0.006), k + ': quota nel testo'); var vd = C.siVede(d, P, 2); T(vd === null ? /non basta/.test(s[1]) && !/davanti|dietro/.test(s.join(' ')) : s.join(' ').indexOf(vd ? 'dietro' : 'davanti') < 0, k + ': davanti o dietro nel testo');
   if (c.G) T(circa(c.G[2], 0) && circa(dentro(d, c.G), 0, 1e-6), k + ': G fuori dalla base');
  });
 }
 T(tot > 40, k + ': punti presi da sinistra ' + tot);
});
['conocer', 'conogen', 'sferacer', 'sferafro', 'cilindrodir', 'piramide4cer'].forEach(function (k) { T(CIFRE[k] >= (k === 'piramide4cer' ? 60 : 350), 'conti letti per ' + k + ': ' + CIFRE[k]); });
/* numeri delle domande del blocco */
var q64 = C.COMPITI['b2-Q6.4'], P64 = C.daFronte(q64.d, [-q64.d.c[0] + q64.e, q64.z], true); T(circa(Math.abs(P64[1] - q64.d.c[1]), 16) && circa(Math.abs(P64[0] - q64.d.c[0]), 12) && P64[2] === 20 && q64.d.r === 30 && q64.d.h === 60, 'Q6.4'); T(/= 20 mm/.test(C.spiega(q64.d, P64, 'cer')[0]) && /= 16 mm/.test(C.spiega(q64.d, P64, 'cer')[1]), 'Q6.4, numeri nei passi');
var q63 = C.COMPITI['b2-Q6.3']; T(q63.d.r === 20 && q63.d.h === 60 && q63.z === 45 && /= 5 mm/.test(C.spiega(q63.d, C.daFronte(q63.d, [-q63.d.c[0] + q63.e, 45], true), 'cer')[0]), 'Q6.3');
/* esercizi: testo, risposte e messaggi */
var dati = { 1: 0, 2: 0, 3: 0 }, dietro = 0; for (var i = 0; i < 1500; i++) {
 var e = C.genera(), d = e.d, P = e.P, ch = C.chiede(e); dati[e.dato]++; T(circa(dentro(d, P), 0, 1e-5), 'esercizio: P sulla superficie'); T(ch.length === 2 && ch.indexOf(e.dato) < 0, 'esercizio: proiezioni chieste'); if (e.dato === 1) T(libero(d, P, 2), 'dato P1: non si vede dall\'alto'); if (e.dato === 3) T(libero(d, P, 0), 'dato P3: non si vede da sinistra'); if (e.dato === 2 && !libero(d, P, 1)) dietro++;
 var pas = C.spiega(d, P, C.metodi(d)[0], e.dato), tt = pas.join(' '); T(pas.length >= 3 && pas.length <= 4 && !/undefined|NaN/.test(tt), 'passi dell\'esercizio: ' + tt); pas.forEach(function (t) { conti(t).forEach(function (x) { T(x[2] >= x[0] && x[2] <= x[1], 'dato P' + e.dato + ': "' + t + '" dà tra ' + x[0] + ' e ' + x[1]); }); });
 T((tt.match(/[\d,]+ mm/g) || []).some(function (x) { return circa(parseFloat(x.replace(',', '.')), P[2], 0.006); }) && (e.dato === 2 || circa(num(tt, e.dato === 1 ? /y = ([\d,]+) mm\.$/ : / a y = ([\d,]+) mm da π_2/), P[1], 0.006)), 'quota e y nei passi: ' + tt);
 ch.forEach(function (v) {
  var u = D.pr(P, v), G = C.gemello(d, P); T(C.diagnosi(e, v, [u[0] + 1.6, u[1] - 1.6], 2.5) === '', 'risposta giusta rifiutata'); [[6, 0], [0, 6], [-5, 4]].forEach(function (s) { var t = C.diagnosi(e, v, [u[0] + s[0], u[1] + s[1]], 2.5); T(t.length > 10 && !/undefined|NaN/.test(t), 'risposta sbagliata accettata: ' + t); });
  if (e.dato === 2 && Math.abs(G[1] - P[1]) > 6) T(C.diagnosi(e, v, D.pr(G, v), 2.5).indexOf(libero(d, P, 1) ? 'sta dietro' : 'sta davanti') > 0, 'messaggio per il punto gemello');
 });
}
T(dati[1] > 200 && dati[2] > 500 && dati[3] > 100 && dietro > 100, 'varietà: ' + JSON.stringify(dati) + ', dietro ' + dietro);
var tool = A.tools.filter(function (t) { return t.id === 'puntosup'; })[0]; T(tool && tool.compiti === L.COMPITI && tool.largo, 'strumento nel blocco');
console.log('lab_superficie_disegno: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
