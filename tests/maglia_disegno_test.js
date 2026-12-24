/* Prova del pezzo in 3D (materie/disegno/core/maglia.js): la figura dipinta è confrontata punto per punto con il raggio esatto sul solido
 * (DisFoglio.colpito) e le linee con le viste esatte di DisSolidi, per pezzi fissi, a caso, tagliati e per i gruppi del Blocco 11. */
'use strict';
var R = '../materie/disegno/core/', S = global.DisSolidi = require(R + 'solidi.js'), F = global.DisFoglio = require(R + 'foglio.js'), P = global.DisPezzi = require(R + 'pezzi.js'), M = require(R + 'maglia.js'), D = require('../materie/disegno/b11/insiemi.js'), V = S._vec;
var ok = 0, ko = 0; function T(c, n) { if (c) ok++; else { ko++; if (ko < 25) console.log('KO ' + n); } }
var seme = 20261224; function rnd() { seme = (seme * 1103515245 + 12345) % 2147483648; return seme / 2147483648; }
var W = 360, H = 300, Q = M.quadro(W, H);
function elenco(q) { return Array.isArray(q) ? q : [{ solido: q }]; }
function occhio(sol, az, el, z) {
 var b = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]], v = F.sguardo(az, el); elenco(sol).forEach(function (q) { for (var i = 0; i < 3; i++) { b[0][i] = Math.min(b[0][i], q.solido.box[0][i]); b[1][i] = Math.max(b[1][i], q.solido.box[1][i]); } });
 return { l: v.l, r: v.r, u: v.u, k: Math.min(W, H) / V.len(V.sub(b[1], b[0])) * 0.95 * (z || 1), c: V.mul(0.5, V.add(b[0], b[1])), luce: v.u, controluce: v.r };
}
/* direzioni dello sguardo: le sei viste coincidono con quelle di DisSolidi, e la terna è sempre destrorsa */
var GIRI = { A: [0, 0], B: [0, Math.PI / 2], C: [Math.PI / 2, 0], D: [-Math.PI / 2, 0], E: [0, -Math.PI / 2], F: [Math.PI, 0] };
Object.keys(GIRI).forEach(function (n) { var v = F.sguardo(GIRI[n][0], GIRI[n][1]); ['l', 'r', 'u'].forEach(function (k) { T(V.len(V.sub(v[k], S.VISTE[n][k])) < 1e-12, 'sguardo della vista ' + n + ' (' + k + ')'); }); });

/* 1 · facce: dove 25 raggi vicini (entro un punto e mezzo) colpiscono la stessa superficie, il punto dipinto deve essere quello */
var INTORNO = [[0, 0]]; [0.45, 0.95, 1.4].forEach(function (r) { for (var i = 0; i < 8; i++) INTORNO.push([r * Math.cos(i * Math.PI / 4 + r), r * Math.sin(i * Math.PI / 4 + r)]); });
function facce(id, sol, az, el, z) {
 var o = occhio(sol, az, el, z), L = elenco(sol).map(function (q) { return { s: q.solido, sup: S.superfici(q.solido) }; }), k, n = 0, diversi = 0; M.dipingi(Q, M.corpi(sol), o);
 function raggio(x, y) { var p = [(x - W / 2) / o.k + V.dot(o.c, o.r), (H / 2 - y) / o.k + V.dot(o.c, o.u)], m = null, d = 1e9; L.forEach(function (q, i) { var c = F.colpito(q.sup, q.s, o, p); if (c && V.dot(c.X, o.l) < d) { d = V.dot(c.X, o.l); m = { c: c, i: i, d: d }; } }); return m; }
 for (k = 0; k < 90; k++) {
  var i = Math.floor(rnd() * W), j = Math.floor(rnd() * H), e = INTORNO.map(function (d) { return raggio(i + 0.5 + d[0], j + 0.5 + d[1]); }), a = e[0];
  if (!e.every(function (x) { return a ? x && x.c.S === a.c.S && x.i === a.i : !x; })) continue; n++;
  var w = M.quale(Q, i + 0.5, j + 0.5), tol = a && (a.c.S.t === 'P' ? 0.003 : 0.06 + 0.8 / o.k * Math.sqrt(1 / Math.pow(V.dot(a.c.n, o.l), 2) - 1));
  if (a ? !(w && w.corpo === a.i && Math.abs(M._dist(a.c.S, elenco(sol)[a.i].solido.orig ? V.add(w.X, [0, 0, 0]) : w.X)) < 0.05 + tol && Math.abs(V.dot(w.X, o.l) - a.d) < tol) : w) diversi++;
 }
 T(diversi === 0, 'facce di ' + id + ' az ' + az.toFixed(2) + ' el ' + el.toFixed(2) + ': ' + diversi + ' punti diversi su ' + n); return n;
}
/* 2 · linee: ogni punto di uno spigolo esatto in vista sta su una linea disegnata, e il contrario */
function pezzetti(L) { var o = []; L.forEach(function (p) { for (var i = 0; i + 1 < p.length; i++) o.push([p[i], p[i + 1]]); }); return o; }
function vicino(p, L, t) { return L.some(function (s) { var a = s[0], b = s[1]; return p[0] > Math.min(a[0], b[0]) - t && p[0] < Math.max(a[0], b[0]) + t && p[1] > Math.min(a[1], b[1]) - t && p[1] < Math.max(a[1], b[1]) + t && S._geo.distSeg(p, a, b) < t; }); }
function campioni(L) { var o = []; L.forEach(function (s) { var n = Math.max(1, Math.round(Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]) / 3)); for (var i = 0; i < n; i++) { var t = (i + 0.5) / n; o.push([s[0][0] + t * (s[1][0] - s[0][0]), s[0][1] + t * (s[1][1] - s[0][1])]); } }); return o; }
function linee(id, sol, az, el, esatto) {
 var o = occhio(sol, az, el), C = o.c, E = [], G = S.vista(elenco(sol).map(function (q) { return { solido: q.solido }; }), F.sguardo(az, el), { senzaAssi: true, soloVisibili: true }); M.dipingi(Q, M.corpi(sol), o); var N = pezzetti(M.linee(Q, { nascosti: true, esatto: esatto }).v);
 function pt(p) { return [W / 2 + (p[0] - V.dot(C, o.r)) * o.k, H / 2 - (p[1] - V.dot(C, o.u)) * o.k]; }
 G.linee.forEach(function (l) { E.push([pt(l.a), pt(l.b)]); }); G.curve.forEach(function (c) { E = E.concat(pezzetti([c.p.map(pt)])); }); G.archi.forEach(function (c) { var p = [], i, t; for (i = 0; i <= 60; i++) { t = c.a0 + (c.a1 - c.a0) * i / 60; p.push(pt([c.c[0] + c.r * Math.cos(t), c.c[1] + c.r * Math.sin(t)])); } E = E.concat(pezzetti([p])); });
 var manca = campioni(E).filter(function (p) { return !vicino(p, N, 1.4); }).length, troppo = campioni(N).filter(function (p) { return !vicino(p, E, 1.4); }).length;
 T(manca === 0 && troppo === 0, 'linee di ' + id + ' az ' + az.toFixed(2) + ' el ' + el.toFixed(2) + (esatto ? ' ferma' : ' in movimento') + ': mancano ' + manca + ', di troppo ' + troppo);
}
function gira() { return [rnd() * 6.28 - 3.14, (rnd() - 0.4) * 2.4]; }
var n = 0, tutti = P.tutti.concat(P.sezioni).map(function (p) { return [p.id, p.solido]; }), k;
for (k = 1; k <= 12; k++) { var p = P.casuale(k, 1 + k % 3), z = P.casualeSez(k, 1 + k % 3); tutti.push(['caso ' + k, p.solido], ['sezione ' + k, z.solido], ['taglio ' + k, S.taglia(z.solido, 'A', { tratti: z.sez })]); }
tutti.forEach(function (q, i) { var a = gira(), b = gira(); n += facce(q[0], q[1], a[0], a[1]); n += facce(q[0] + ' ingrandito', q[1], b[0], b[1], 2.5); if (q[0].indexOf('taglio')) linee(q[0], q[1], a[0], a[1], i % 2 === 0); });
/* viste esatte: qui molte facce sono di taglio */
P.tutti.slice(0, 21).forEach(function (q, i) { var v = GIRI['ABCDEF'.charAt(i % 6)]; n += facce(q.id, q.solido, v[0], v[1]); linee(q.id, q.solido, v[0], v[1], true); });
/* gruppi del Blocco 11, montati ed esplosi: il pezzo spostato riusa le facce di quello di partenza */
D.elenco.forEach(function (I) { [0, 1].forEach(function (t) { var q = []; I.pezzi.forEach(function (p) { D.solidi(I, p).forEach(function (s, k) { q.push({ solido: D.trasla(s, D.via(p, k, t)) }); }); }); var a = gira(); n += facce(I.id, q, a[0], a[1]); }); I.pezzi.forEach(function (p, i) { var a = gira(); linee(I.id + '/' + p.id, D.solidi(I, p)[0], a[0], a[1], i % 2 === 0); }); });
T(n > 5000, 'punti confrontati: ' + n);
/* 3 · maglia: ogni faccia guarda fuori, i vertici stanno sulla loro superficie, i pezzi spostati non ricalcolano niente */
tutti.forEach(function (q) {
 var m = M.maglia(q[1]), male = 0; m.facce.forEach(function (f) { for (var t = f.da; t < f.a; t++) { var X = [0, 1, 2].map(function (i) { var v = m.T[3 * t + i]; return [m.P[3 * v], m.P[3 * v + 1], m.P[3 * v + 2]]; }), nn = V.cross(V.sub(X[1], X[0]), V.sub(X[2], X[0])), c = V.mul(1 / 3, V.add(X[0], V.add(X[1], X[2]))), w = S._geo.normale(f.S, c); X.forEach(function (x) { if (Math.abs(M._dist(f.S, x)) > 1e-6) male++; }); if (V.len(nn) > 1e-9 && w && V.dot(nn, w) * f.verso < 0) male++; } });
 T(male === 0, 'maglia di ' + q[0] + ': ' + male); T(M.maglia(q[1]) === m, 'maglia ricalcolata: ' + q[0]);
});
var s0 = P.tutti[8].solido, m1 = M.corpi([{ solido: D.trasla(s0, [10, 0, 5]) }])[0]; T(m1.m === M.maglia(s0) && m1.d[0] === 10 && m1.d[2] === 5, 'pezzo spostato'); var m2 = M.corpi([{ solido: D.trasla(D.trasla(s0, [10, 0, 5]), [1, 2, 3]) }])[0]; T(m2.m === m1.m && m2.d.join() === '11,2,8', 'pezzo spostato due volte');
/* 4 · colori: il fondo resta trasparente, le facce no; le facce di taglio hanno il tratteggio */
var o4 = occhio(tutti[0][1], -0.6, 0.5), d4 = new Uint8ClampedArray(4 * W * H), i4, piene = 0; M.dipingi(Q, M.corpi(tutti[0][1]), o4); M.colora(Q, d4); for (i4 = 0; i4 < W * H; i4++) { if ((Q.id[i4] >= 0) !== (d4[4 * i4 + 3] === 255)) break; if (Q.id[i4] >= 0) piene++; } T(i4 === W * H && piene > 1000, 'trasparenza del fondo');
var tg = S.taglia(P.sezioni[0].solido, 'A', { tratti: P.sezioni[0].sez }), chiari = {}; M.dipingi(Q, M.corpi(tg), occhio(tg, 0, 0)); M.colora(Q, d4); for (i4 = 0; i4 < W * H; i4++) if (Q.id[i4] >= 0 && M.quale(Q, i4 % W, Math.floor(i4 / W)).S.taglio) chiari[d4[4 * i4]] = (chiari[d4[4 * i4]] || 0) + 1; T(Object.keys(chiari).length > 3, 'tratteggio sulle facce tagliate');
/* 5 · punti estremi: contengono tutto il pezzo, e quello tagliato ha gli stessi di quello intero */
P.tutti.concat(P.sezioni).forEach(function (p) { var L = M.sagoma(p.solido), m = M.maglia(p.solido), a = gira(), v = F.sguardo(a[0], a[1]); [v.r, v.u].forEach(function (d) { var x = Math.max.apply(null, L.map(function (X) { return V.dot(X, d); })), y = -1e9; for (var i = 0; i < m.P.length; i += 3) y = Math.max(y, m.P[i] * d[0] + m.P[i + 1] * d[1] + m.P[i + 2] * d[2]); T(x > y - 0.6, 'sagoma di ' + p.id); }); });
T(M.sagoma(tg).length === M.sagoma(P.sezioni[0].solido).length, 'sagoma del pezzo tagliato');
console.log('maglia_disegno: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
