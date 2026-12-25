/* AlgSpazio: lo spazio R³ dei laboratori di algebra, disegnato sul canvas di Lab.scena (js/lab/lab.js).
 *   var V = AlgSpazio.vista({nome, E: 5, oggetti: function (V) { return [...]; }, maniglie: function (V) { return [...]; }, descrivi: function () {...}});
 *   figura.appendChild(V.el); ... V.ridisegna();
 * Ordine esatto: ogni pezzo è tagliato dai piani degli altri (albero BSP) e si disegna dal più lontano al più vicino, quindi due o tre piani
 * trasparenti si attraversano davvero e una retta passa dietro e davanti a un piano nel punto giusto. Controllato in tests/spazio_algebra_test.js.
 * Oggetti (coordinate in numeri, c = colore '#rrggbb', s = scritta):
 *   {t:'punto', p, c, s, r, piede: true | 'cammino', anello: normale, forte: true}      piede = verticale fino al pavimento, cammino = x poi y poi z
 *   {t:'vettore', a: origine, v, c, s, sp, tr: true (tratteggiato), piede, ombra}
 *   {t:'segmento', a, b, c, s, sp, tr}         {t:'retta', p, v, c, s, sp, tr, ombra}
 *   {t:'piano', n, d, c, s, centro, r, alfa}   lastra quadrata con i quadretti da una unità, centrata nel punto del piano più vicino a "centro"
 *   {t:'poligono', v: [vertici], c, alfa, s}   {t:'angolo', o, u, w, r, c, s}   {t:'retto', o, u, w, l, c}   {t:'giro', o, u, w, r, c, s}
 *   {t:'linea', v: [punti], c, sp, chiusa, sottile, alfa, s}   curva per punti      {t:'scritta', p, s, c}
 *   {t:'ellissoide', m: matrice, c, s, centro}   la sfera di raggio 1 trasformata da m      {t:'telo', o, u, w, lim, c, alfa, tr, s}   i punti o + iu + jw, |i|, |j| ≤ lim
 * V.nomi = ['1', 'x', 'x²'] cambia i nomi dei tre assi (null = x, y, z). o.lavagna(V) = matrice da scrivere in un angolo (vedi lavagna).
 * AlgSpazio.taglio(A, B): il tratto in cui due oggetti 'piano' si tagliano, [a, b].
 * Maniglie: {id, nome, p, metti(p), passo: 1, lim, alto: false}, oppure con su: {p, v} (sta su una retta: metti(t)). Si trascinano sul piano
 *   orizzontale alla loro altezza; il pomello ↕ e i tasti Pag↑ Pag↓ cambiano l'altezza. fine(id): lo spostamento è finito.
 *   Con sul: {u, w} e ab: [a, b] il punto sta sul piano ⟨u, w⟩ in au + bw e segue il puntatore sul piano: metti([a, b]).
 * Viste: V.vai(camera), V.guarda(direzione) toglie la prospettiva e mostra le misure vere, V.intera() torna alla vista di partenza. */
(function (g) {
'use strict';
var L = g.Lab || {}, PI = Math.PI;
var FONDO = [13, 19, 42], ASSI = ['#f09090', '#86d6a6', '#8fb4ff'], ORO = '#ffd24a';
var BASE = { yaw: 0.62, pitch: 0.42, zoom: 1, q: 0.2 };                  // q = E/distanza dell'occhio: 0 = senza prospettiva

/* ---------------------------------------------------------------- vettori in virgola mobile (solo per disegnare) */
function som(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function dif(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function per(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
function sca(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function vet(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function lun(a) { return Math.sqrt(sca(a, a)); }
function ver(a) { var l = lun(a); return l < 1e-12 ? [0, 0, 0] : per(a, 1 / l); }
function tra(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function limita(v, a, b) { return v < a ? a : v > b ? b : v; }

/* ---------------------------------------------------------------- colori */
var MEM = {};
function rgb(c) { if (typeof c !== 'string') return c; if (!MEM[c]) { var n = parseInt(c.slice(1), 16); MEM[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; } return MEM[c]; }
function mista(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
function css(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a === undefined ? 1 : Math.round(a * 1000) / 1000) + ')'; }

/* ---------------------------------------------------------------- camera
 * st = {yaw, pitch, zoom, q, c: punto guardato}; W, H = figura; E = mezzo lato dello spazio mostrato.
 * w va verso chi guarda, u a destra, v in alto. Un punto a distanza Z lungo w si ingrandisce di 1/(1 − qZ/E). */
function camera(st, W, H, E) {
 var cp = Math.cos(st.pitch), sp = Math.sin(st.pitch), cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), c = st.c || [0, 0, 0], q = st.q / E;
 var K = { w: [cp * cy, cp * sy, sp], u: [-sy, cy, 0], v: [-sp * cy, -sp * sy, cp], k: st.zoom * Math.min(W / 3.24, H / 2.44) / E, q: q, c: c, cx: W / 2, cy: H * 0.5, E: E };
 K.px = function (p) { var a = p[0] - c[0], b = p[1] - c[1], e = p[2] - c[2], Z = a * K.w[0] + b * K.w[1] + e * K.w[2], s = 1 / Math.max(0.12, 1 - Z * q); return [K.cx + K.k * s * (a * K.u[0] + b * K.u[1]), K.cy - K.k * s * (a * K.v[0] + b * K.v[1] + e * K.v[2]), Z, s]; };
 /* tutti i punti che cadono in (X, Y): o + Z·d, con Z la stessa profondità di px */
 K.raggio = function (X, Y) { var m = som(per(K.u, (X - K.cx) / K.k), per(K.v, (K.cy - Y) / K.k)); return { o: som(c, m), d: dif(K.w, per(m, q)) }; };
 /* da che parte del piano n·x = d sta l'occhio (senza prospettiva è infinitamente lontano) */
 K.lato = function (P) { return (sca(P.n, c) - P.d) * q + sca(P.n, K.w); };
 return K;
}

/* ---------------------------------------------------------------- tagli e ordine dal più lontano al più vicino */
function dist(P, p) { return P.n[0] * p[0] + P.n[1] * p[1] + P.n[2] * p[2] - P.d; }
/* poligono convesso tagliato da un piano → [parte davanti, parte dietro] (vuota se non c'è) */
function tagliaPoligono(v, P, eps) {
 var A = [], B = [], n = v.length, a = v[n - 1], da = dist(P, a), i;
 for (i = 0; i < n; i++) {
  var b = v[i], db = dist(P, b);
  if ((da > eps && db < -eps) || (da < -eps && db > eps)) { var m = tra(a, b, da / (da - db)); A.push(m); B.push(m); }
  if (db >= -eps) A.push(b); if (db <= eps) B.push(b);
  a = b; da = db;
 }
 return [A.length > 2 ? A : [], B.length > 2 ? B : []];
}
function copia(o, k) { var r = {}, i; for (i in o) r[i] = o[i]; for (i in k) r[i] = k[i]; return r; }
/* pol = [{v, P: {n, d}}], seg = [{a, b}], pun = [{p}] con z = profondità già calcolata da chi chiama (segmenti e punti).
 * I poligoni si usano nell'ordine dato come piani di taglio: mettere prima i più grandi. */
function ordina(pol, seg, pun, lato, eps) {
 var out = [];
 function perZ(a, b) { return a.z - b.z; }
 (function giu(pol, seg, pun) {
  if (!pol.length) { seg.concat(pun).sort(perZ).forEach(function (e) { out.push(e); }); return; }
  var P = pol[0].P, dav = [[], [], []], die = [[], [], []], su = [[pol[0]], [], []];
  pol.slice(1).forEach(function (q) {
   var a = -Infinity, b = Infinity; q.v.forEach(function (p) { var d = dist(P, p); if (d > a) a = d; if (d < b) b = d; });
   if (a <= eps && b >= -eps) su[0].push(q); else if (b >= -eps) dav[0].push(q); else if (a <= eps) die[0].push(q);
   else { var t = tagliaPoligono(q.v, P, eps); if (t[0].length) dav[0].push(copia(q, { v: t[0] })); if (t[1].length) die[0].push(copia(q, { v: t[1] })); }
  });
  seg.forEach(function (s) {
   var a = dist(P, s.a), b = dist(P, s.b);
   if (Math.abs(a) <= eps && Math.abs(b) <= eps) su[1].push(s); else if (a >= -eps && b >= -eps) dav[1].push(s); else if (a <= eps && b <= eps) die[1].push(s);
   else { var t = a / (a - b), m = tra(s.a, s.b, t), z = s.za === undefined ? s.z : s.za + (s.zb - s.za) * t, s1 = copia(s, { b: m, zb: z, z: s.za === undefined ? s.z : (s.za + z) / 2, tb: 1 }), s2 = copia(s, { a: m, za: z, z: s.zb === undefined ? s.z : (z + s.zb) / 2, ta: 1 }); (a > 0 ? dav : die)[1].push(s1); (a > 0 ? die : dav)[1].push(s2); }
  });
  pun.forEach(function (p) { var d = dist(P, p.p); (Math.abs(d) <= eps ? su : d > 0 ? dav : die)[2].push(p); });
  var qui = lato(P) >= 0; giu.apply(null, qui ? die : dav);
  su[0].sort(function (a, b) { return (a.strato || 0) - (b.strato || 0); }).forEach(function (e) { out.push(e); });
  su[1].sort(function (a, b) { return (a.strato || 0) - (b.strato || 0) || a.z - b.z; }).concat(su[2].sort(perZ)).forEach(function (e) { out.push(e); });
  giu.apply(null, qui ? dav : die);
 })(pol, seg, pun);
 return out;
}
/* parte della retta p + tv dentro la sfera di centro C e raggio R → [t0, t1] o null */
function nellaSfera(p, v, C, R) { var m = dif(p, C), a = sca(v, v), b = sca(m, v), c = sca(m, m) - R * R, D = b * b - a * c; if (a < 1e-18 || D <= 0) return null; D = Math.sqrt(D); return [(-b - D) / a, (-b + D) / a]; }
function perpendicolare(d) { return ver(vet(d, Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); }
/* piano per la lastra: centro, direzione orizzontale h, direzione di massima pendenza g */
function telaio(n, d, C) { var l = lun(n), m = per(n, 1 / l), e = d / l, h = Math.abs(m[2]) > 0.99999 ? [1, 0, 0] : ver(vet([0, 0, 1], m)), s = vet(m, h); if (s[2] < -1e-9) { h = per(h, -1); s = per(s, -1); } return { n: m, d: e, c: dif(C, per(m, sca(m, C) - e)), h: h, g: s }; }
/* arco da u a w (θ in [0, π]) attorno a o: punti e versori */
function arco(o, u, w, r, n) {
 var a = ver(u), b = ver(w), co = limita(sca(a, b), -1, 1), th = Math.acos(co), e = dif(b, per(a, co)); e = lun(e) < 1e-7 ? perpendicolare(a) : ver(e);
 n = n || Math.max(4, Math.ceil(th / 0.13)); var P = [], i; for (i = 0; i <= n; i++) { var f = th * i / n; P.push(som(o, som(per(a, r * Math.cos(f)), per(e, r * Math.sin(f))))); }
 return { punti: P, th: th, e: e, a: a, n: vet(a, e), a_th: function (f) { return som(o, som(per(a, r * Math.cos(f)), per(e, r * Math.sin(f)))); } };
}
/* tratto comune a due lastre (oggetti 'piano' con centro e r): [a, b], oppure null se sono parallele o non si toccano */
function taglio(P, Q) {
 var v = vet(P.n, Q.n), q = sca(v, v); if (q < 1e-12 * sca(P.n, P.n) * sca(Q.n, Q.n)) return null; var p = per(som(per(vet(Q.n, v), P.d), per(vet(v, P.n), Q.d)), 1 / q), t0 = -Infinity, t1 = Infinity;
 [P, Q].forEach(function (o) { var T = telaio(o.n, o.d, o.centro || [0, 0, 0]), m = dif(p, T.c); [T.h, T.g].forEach(function (e) { var a = sca(v, e), b = sca(m, e); if (Math.abs(a) < 1e-12) { if (Math.abs(b) > o.r) t1 = -Infinity; return; } var x = (-o.r - b) / a, y = (o.r - b) / a; t0 = Math.max(t0, Math.min(x, y)); t1 = Math.min(t1, Math.max(x, y)); }); });
 return t0 < t1 ? [som(p, per(v, t0)), som(p, per(v, t1))] : null;
}
/* quadretti: 1, 2, 5, 10... in modo da non averne troppi */
function quadretto(E) { var p = 1, L0 = [1, 2, 5, 10, 20, 50, 100, 200, 500], i; for (i = 0; i < L0.length; i++) { p = L0[i]; if (E / p <= 8.01) break; } return p; }
/* semilato "comodo" che contiene un valore */
function semilato(m) { var L0 = [3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200, 300, 500], i; for (i = 0; i < L0.length; i++) if (m <= L0[i] * 1.001) return L0[i]; return m; }

/* ---------------------------------------------------------------- dagli oggetti ai pezzi */
/* segmento spezzato in tratti corti, così ogni tratto ha la sua profondità, il suo spessore e la sua sfumatura */
function filo(P, A, a, b, o) {
 var l = lun(dif(b, a)); if (l < 1e-9) return; var T = [], i, n;
 if (o.tr) { var u = (o.tr === true ? 13 : o.tr) / A.cam.k; n = Math.max(1, Math.min(70, Math.round(l / u))); for (i = 0; i < n; i++) T.push([(i + 0.2) / n, (i + 0.8) / n]); }
 else { var B = [0, 1]; if (o.sfuma) [0.03, 0.06, 0.1, 0.15].forEach(function (f) { B.push(f, 1 - f); }); n = Math.max(1, Math.ceil(l / (A.E / 2.5))); for (i = 1; i < n; i++) B.push(i / n); B.sort(function (p, q) { return p - q; }); for (i = 1; i < B.length; i++) if (B[i] - B[i - 1] > 1e-6) T.push([B[i - 1], B[i]]); }
 T.forEach(function (t) { var m = (t[0] + t[1]) / 2, sf = o.sfuma ? limita(Math.min(m, 1 - m) / 0.15, 0.06, 1) : 1; P.seg.push({ a: tra(a, b, t[0]), b: tra(a, b, t[1]), c: o.c, sp: o.sp, sf: sf, alfa: o.alfa, tipo: o.tipo || 'tubo', strato: o.strato || 3 }); });
 if (o.tipo !== 'sottile') { n = Math.max(2, Math.ceil(l * A.cam.k / 16)); for (i = 0; i <= n; i++) P.ost.push(tra(a, b, i / n)); }
}
function piede(P, A, p, c, tipo) {
 var b = [p[0], p[1], 0];
 if (tipo === 'cammino') {
  var x = [p[0], 0, 0];
  [[[0, 0, 0], x, 0], [x, b, 1], [b, p, 2]].forEach(function (t) { var a = rgb(ASSI[t[2]]); if (lun(dif(t[1], t[0])) < 1e-9) return; filo(P, A, t[0], t[1], { c: a, sp: 2.6, strato: 4 }); P.eti.push({ id: 'cam' + t[2], a: [tra(t[0], t[1], 0.5)], s: ['x', 'y', 'z'][t[2]] + ' = ' + scriviNum(p[t[2]]), c: a, gap: 5, d: 13, pri: 2 }); });
 } else if (Math.abs(p[2]) > 1e-9) filo(P, A, p, b, { c: mista(c, [255, 255, 255], 0.15), sp: 1.7, tr: 10, tipo: 'sottile', alfa: 0.75 });
 if (Math.abs(p[2]) > 1e-9) P.pun.push({ p: b, tipo: 'macchia', c: c, r: 5 });
}
function scriviNum(v) { var r = Math.round(v * 100) / 100; return String(r).replace('.', ',').replace('-', '−'); }
var FAI = {
 punto: function (o, P, A) {
  var c = rgb(o.c || ORO), i; if (o.piede) piede(P, A, o.p, c, o.piede);
  if (o.anello) { var e = perpendicolare(ver(o.anello)), f = vet(ver(o.anello), e), r = 13 / A.cam.k, pr = null; for (i = 0; i <= 20; i++) { var t = i * PI / 10, q = som(o.p, som(per(e, r * Math.cos(t)), per(f, r * Math.sin(t)))); if (pr) P.seg.push({ a: pr, b: q, c: [255, 255, 255], sp: 1.6, sf: 1, tipo: 'sottile', alfa: 0.9, strato: 5 }); pr = q; } }
  P.pun.push({ p: o.p, tipo: 'sfera', c: c, r: o.r || 6.5, cavo: o.cavo, forte: o.forte });
  if (o.s) P.eti.push({ id: 'p' + (o.id || o.s), a: [o.p], s: o.s, c: c, gap: 11, pri: 0 });
 },
 vettore: function (o, P, A) {
  var a = o.a || [0, 0, 0], v = o.v, l = lun(v), b = som(a, v), c = rgb(o.c || ORO), sp = o.sp || 4.6, k = A.cam.k;
  if (o.piede) piede(P, A, b, c, o.piede);
  if (l < 1e-9) { P.pun.push({ p: a, tipo: 'sfera', c: c, r: 5 }); if (o.s) P.eti.push({ id: 'v' + (o.id || o.s), a: [a], s: o.s, c: c, gap: 11, pri: 0 }); return; }
  var h = Math.min(l * 0.5, (7 + sp * 2.1) / k), bb = tra(a, b, 1 - h / l);
  if (o.ombra && (Math.abs(b[2]) > 1e-9 || Math.abs(a[2]) > 1e-9)) filo(P, A, [a[0], a[1], 0], [b[0], b[1], 0], { c: c, sp: 2.4, tipo: 'sottile', alfa: 0.3 });
  filo(P, A, a, tra(a, b, 1 - 0.9 * h / l), { c: c, sp: sp, tr: o.tr, alfa: o.alfa });
  P.pun.push({ p: tra(a, b, 1 - h / 2 / l), tipo: 'cono', b: bb, dir: ver(v), h: h, r: h * 0.4, c: c, alfa: o.alfa });
  if (o.s) P.eti.push({ id: 'v' + (o.id || o.s), a: o.meta ? [tra(a, b, 0.55)] : [b, tra(a, b, 0.62)], s: o.s, c: c, gap: o.meta ? 8 : 12, pri: 0 });
 },
 segmento: function (o, P, A) { var c = rgb(o.c || '#eef1fb'); filo(P, A, o.a, o.b, { c: c, sp: o.sp || 3, tr: o.tr, tipo: o.sottile ? 'sottile' : 'tubo', alfa: o.alfa }); if (o.s) P.eti.push({ id: 's' + (o.id || o.s), a: [tra(o.a, o.b, 0.5), tra(o.a, o.b, 0.3), tra(o.a, o.b, 0.7)], s: o.s, c: c, gap: 7, pri: 1 }); },
 linea: function (o, P, A) { var c = rgb(o.c || '#4ad2ff'), n = o.v.length, i; for (i = o.chiusa ? 0 : 1; i < n; i++) P.seg.push({ a: o.v[(i + n - 1) % n], b: o.v[i], c: c, sp: o.sp || 2.4, sf: 1, tipo: o.sottile ? 'sottile' : 'tubo', alfa: o.alfa, strato: 3 }); if (o.s) P.eti.push({ id: 'l' + (o.id || o.s), a: [o.v[Math.floor(n * 0.12)], o.v[Math.floor(n * 0.62)]], s: o.s, c: c, gap: 8, pri: 1 }); },
 retta: function (o, P, A) {
  var T = nellaSfera(o.p, o.v, A.C, A.R), c = rgb(o.c || '#4ad2ff'); if (!T) return; var a = som(o.p, per(o.v, T[0])), b = som(o.p, per(o.v, T[1]));
  if (o.ombra) filo(P, A, [a[0], a[1], 0], [b[0], b[1], 0], { c: c, sp: 2.2, tipo: 'sottile', alfa: 0.28, sfuma: true });
  filo(P, A, a, b, { c: c, sp: o.sp || 3.8, sfuma: true, tr: o.tr });
  if (o.s) P.eti.push({ id: 'r' + (o.id || o.s), a: [tra(a, b, 0.84), tra(a, b, 0.16), tra(a, b, 0.7), tra(a, b, 0.3)], s: o.s, c: c, gap: 8, pri: 1 });
 },
 piano: function (o, P, A) {
  var T = telaio(o.n, o.d, o.centro || A.C), r = o.r || A.E, c = rgb(o.c || '#7d8cff'), v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (s) { return som(T.c, som(per(T.h, s[0] * r), per(T.g, s[1] * r))); }), pi = { n: T.n, d: T.d }, q = quadretto(r), i;
  P.pol.push({ v: v, P: pi, tipo: 'lastra', c: c, alfa: o.alfa || 0.34, src: { v: v }, area: 4 * r * r, strato: 1, taglio: true });
  for (i = -Math.floor(r / q + 1e-9); i <= r / q + 1e-9; i++) if (Math.abs(i * q) < r - 1e-6) [[T.h, T.g], [T.g, T.h]].forEach(function (d) { var m = som(T.c, per(d[0], i * q)); P.seg.push({ a: som(m, per(d[1], -r)), b: som(m, per(d[1], r)), c: c, sp: 1, sf: 1, tipo: 'sottile', alfa: 0.26, strato: 1 }); });
  for (i = 0; i < 4; i++) filo(P, A, v[i], v[(i + 1) % 4], { c: mista(c, [255, 255, 255], 0.25), sp: 1.9, tipo: 'sottile', alfa: 0.9, strato: 2 });
  // dove la lastra attraversa il pavimento: una linea chiara che la "appoggia"
  if (A.pavimento && Math.abs(T.n[2]) < 0.99999) { var z = v.map(function (p) { return p[2]; }); for (i = 0; i < 4; i++) { var j = (i + 1) % 4; if (z[i] * z[j] < 0) { var m = tra(v[i], v[j], z[i] / (z[i] - z[j])); if (P.tr) { P.seg.push({ a: P.tr, b: m, c: mista(c, [255, 255, 255], 0.4), sp: 1.4, sf: 1, tipo: 'sottile', alfa: 0.55, strato: 2 }); P.tr = null; } else P.tr = m; } } P.tr = null; }
  if (o.s) P.eti.push({ id: 'n' + (o.id || o.s), a: v.map(function (p) { return tra(p, T.c, 0.06); }), s: o.s, c: mista(c, [255, 255, 255], 0.35), gap: 6, pri: 3 });
 },
 poligono: function (o, P, A) {
  var v = o.v, c = rgb(o.c || '#7d8cff'), i, n = [0, 0, 0]; for (i = 1; i < v.length - 1; i++) n = som(n, vet(dif(v[i], v[0]), dif(v[i + 1], v[0])));
  var a = lun(n); if (a > 1e-9) { n = per(n, 1 / a); P.pol.push({ v: v, P: { n: n, d: sca(n, v[0]) }, tipo: 'lastra', c: c, alfa: o.alfa || 0.36, src: { v: v }, area: a / 2, strato: 2 }); }
  if (o.bordo !== false) for (i = 0; i < v.length; i++) filo(P, A, v[i], v[(i + 1) % v.length], { c: mista(c, [255, 255, 255], 0.2), sp: o.sp || 1.8, tipo: 'sottile', alfa: 0.85, strato: 3 });
  if (o.s) { var m = per(v.reduce(som, [0, 0, 0]), 1 / v.length); P.eti.push({ id: 'g' + (o.id || o.s), a: [m], s: o.s, c: mista(c, [255, 255, 255], 0.3), gap: 0, pri: 3, centro: true }); }
 },
 angolo: function (o, P, A) {
  var r = o.r || A.E * 0.24, a = arco(o.o, o.u, o.w, r), c = rgb(o.c || ORO), i, V = a.punti; if (a.th < 1e-4) return;
  if (a.th < PI - 1e-4) P.pol.push({ v: [o.o].concat(V), P: { n: a.n, d: sca(a.n, o.o) }, tipo: 'lastra', c: c, alfa: 0.32, src: { v: [o.o].concat(V) }, area: a.th * r * r / 2, strato: 3 });
  for (i = 1; i < V.length; i++) P.seg.push({ a: V[i - 1], b: V[i], c: c, sp: 2.4, sf: 1, tipo: 'sottile', alfa: 1, strato: 4 });
  if (o.s) { var B = arco(o.o, o.u, o.w, r * 1.02); P.eti.push({ id: 'a' + (o.id || 'ngolo'), a: [B.a_th(a.th / 2), B.a_th(a.th * 0.3), B.a_th(a.th * 0.7)], s: o.s, c: c, gap: 5, pri: 1 }); }
 },
 retto: function (o, P, A) {
  var l = o.l || A.E * 0.085, u = per(ver(o.u), l), w = per(ver(o.w), l), c = rgb(o.c || '#eef1fb'), v = [o.o, som(o.o, u), som(som(o.o, u), w), som(o.o, w)], n = ver(vet(u, w));
  P.pol.push({ v: v, P: { n: n, d: sca(n, o.o) }, tipo: 'lastra', c: c, alfa: 0.3, src: { v: v }, area: l * l, strato: 3 });
  [[1, 2], [2, 3]].forEach(function (k) { P.seg.push({ a: v[k[0]], b: v[k[1]], c: c, sp: 2, sf: 1, tipo: 'sottile', alfa: 1, strato: 4 }); });
 },
 giro: function (o, P, A) {
  var r = o.r || A.E * 0.3, a = arco(o.o, o.u, o.w, r, 22), c = rgb(o.c || ORO), V = a.punti, i, h = Math.min(13 / A.cam.k, r * a.th * 0.6), f = Math.max(0, a.th - h / r); if (a.th < 0.05) return;
  for (i = 1; i < V.length; i++) if (a.th * i / 22 <= f + 1e-9) P.seg.push({ a: V[i - 1], b: V[i], c: c, sp: 2.6, sf: 1, tipo: 'tubo', strato: 4 });
  var b = a.a_th(f), t = a.a_th(a.th), d = ver(dif(t, b)); P.pun.push({ p: tra(b, t, 0.5), tipo: 'cono', b: b, dir: d, h: h, r: h * 0.42, c: c });
  if (o.s) P.eti.push({ id: 'gi' + (o.id || ''), a: [a.a_th(a.th / 2)], s: o.s, c: c, gap: 8, pri: 2 });
 },
 /* sfera di raggio 1 trasformata dalla matrice m (sfera, ellissoide, oppure schiacciata su un piano o su una retta): facce piane ombreggiate, più decise davanti */
 ellissoide: function (o, P, A) {
  var m = o.m, C = o.centro || [0, 0, 0], c = rgb(o.c || ORO), na = 24, nb = 12, Q = [], i, j, eps = 1e-9; function T(p) { return som(C, [sca(m[0], p), sca(m[1], p), sca(m[2], p)]); }
  for (j = 0; j <= nb; j++) { Q.push([]); for (i = 0; i <= na; i++) { var b = PI * j / nb, a = 2 * PI * i / na, r = Math.sin(b); Q[j].push(T([r * Math.cos(a), r * Math.sin(a), Math.cos(b)])); } }
  for (j = 0; j < nb; j++) for (i = 0; i < na; i++) {
   var v = [Q[j][i], Q[j + 1][i], Q[j + 1][i + 1], Q[j][i + 1]]; if (!j) v.pop(); if (j === nb - 1) v.splice(2, 1);
   var n = vet(dif(v[1], v[0]), dif(v[v.length - 1], v[0])), l = lun(n); if (l < eps) continue; n = per(n, 1 / l); if (sca(n, dif(v[0], C)) < 0) n = per(n, -1);
   var F = { n: n, d: sca(n, v[0]) }, su = A.cam.lato(F) >= 0, lu = su ? 0.62 + 0.55 * Math.max(0, sca(n, A.luce)) : 0.5;
   P.pol.push({ v: v, P: F, tipo: 'lastra', c: c, src: { v: v, riemp: css(c.map(function (k) { return Math.min(255, k * lu); }), (su ? 0.34 : 0.16) * (o.alfa || 1)) }, area: l / 2, strato: 2 });
  }
  function linea(L0) { for (var k = 1; k < L0.length; k++) if (lun(dif(L0[k], L0[k - 1])) > eps) P.seg.push({ a: L0[k - 1], b: L0[k], c: mista(c, [255, 255, 255], 0.2), sp: 1.2, sf: 1, tipo: 'sottile', alfa: 0.6, strato: 3 }); }
  for (j = 2; j < nb; j += 2) linea(Q[j]); for (i = 0; i < na; i += 3) linea(Q.map(function (r) { return r[i]; }));
  if (o.s) P.eti.push({ id: 'e' + (o.id || o.s), a: [T([0, 0, 1.05]), T([0.8, 0.8, 0]), T([0, -1.05, 0])], s: o.s, c: c, gap: 8, pri: 1 });
 },
 /* pezzo di piano con le sue righe: i punti o + iu + jw con |i|, |j| ≤ lim. Se u e w sono sulla stessa retta diventa un segmento, se sono nulli un punto */
 telo: function (o, P, A) {
  var c = rgb(o.c || '#7d8cff'), l = o.lim || 3, O = o.o || [0, 0, 0], u = o.u, w = o.w, n = vet(u, w), a = lun(n), i; function T(i, j) { return som(O, som(per(u, i), per(w, j))); }
  if (a < 1e-9) { var d = lun(u) > lun(w) ? u : w, k = lun(d); if (k < 1e-9) { P.pun.push({ p: O, tipo: 'sfera', c: c, r: 7.5, forte: true }); if (o.s) P.eti.push({ id: 'te' + (o.id || o.s), a: [O], s: o.s, c: c, gap: 12, pri: 1 }); return; } k = l * (lun(u) + lun(w)) / k; filo(P, A, som(O, per(d, -k)), som(O, per(d, k)), { c: c, sp: 4.6 }); if (o.s) P.eti.push({ id: 'te' + (o.id || o.s), a: [som(O, per(d, k * 0.7)), som(O, per(d, -k * 0.7))], s: o.s, c: c, gap: 9, pri: 1 }); return; }
  var v = [T(-l, -l), T(l, -l), T(l, l), T(-l, l)]; n = per(n, 1 / a); P.pol.push({ v: v, P: { n: n, d: sca(n, O) }, tipo: 'lastra', c: c, alfa: o.alfa || 0.3, src: { v: v }, area: 4 * l * l * a, strato: 1 });
  if (!o.tr) for (i = -l + 1; i < l; i++) [[T(i, -l), T(i, l)], [T(-l, i), T(l, i)]].forEach(function (s) { filo(P, A, s[0], s[1], { c: c, sp: i ? 1.1 : 1.8, tipo: 'sottile', alfa: i ? 0.5 : 0.85, strato: 2 }); });
  for (i = 0; i < 4; i++) filo(P, A, v[i], v[(i + 1) % 4], { c: mista(c, [255, 255, 255], 0.25), sp: o.tr ? 1.4 : 2, tr: o.tr ? 8 : false, tipo: 'sottile', alfa: o.tr ? 0.7 : 0.9, strato: 2 });
  if (o.s) P.eti.push({ id: 'te' + (o.id || o.s), a: v.map(function (p) { return tra(p, O, 0.08); }), s: o.s, c: mista(c, [255, 255, 255], 0.35), gap: 6, pri: 2 });
 },
 scritta: function (o, P) { P.eti.push({ id: 't' + (o.id || o.s), a: [o.p], s: o.s, c: rgb(o.c || '#eef1fb'), gap: o.gap === undefined ? 6 : o.gap, pri: 1, d: o.d }); }
};
/* A = {cam, E, C: centro, R: raggio visibile, pavimento, assi} → {pol, seg, pun, eti, ost} con le profondità, pronti per ordina() */
function componi(O, A) {
 var P = { pol: [], seg: [], pun: [], eti: [], ost: [], assi: [] }, E = A.E;
 if (A.pavimento) { var r = E * 1.75; P.pol.push({ v: [[-r, -r, 0], [r, -r, 0], [r, r, 0], [-r, r, 0]], P: { n: [0, 0, 1], d: 0 }, tipo: 'pavimento', area: 1e12, strato: 0, r: r }); }
 if (A.assi) [0, 1, 2].forEach(function (i) {
  var e = [0, 0, 0], b = [0, 0, 0], f = [0, 0, 0], c = rgb(ASSI[i]), h = 13 / A.cam.k, la = E * (i === 2 ? 1.02 : 1.12); e[i] = 1; b[i] = -E * (i === 2 ? 0.98 : 1.06); f[i] = la - h;
  filo(P, A, b, [0, 0, 0], { c: c, sp: 1.5, tipo: 'sottile', alfa: 0.5, strato: 3 }); filo(P, A, [0, 0, 0], f, { c: c, sp: 2.1, tipo: 'sottile', alfa: 0.95, strato: 3 });
  P.pun.push({ p: per(e, la - h / 2), tipo: 'cono', b: f, dir: e, h: h, r: h * 0.36, c: c }); P.assi.push({ a: per(e, la), da: per(e, la - h), s: (A.nomi || ['x', 'y', 'z'])[i], c: c });
 });
 O.forEach(function (o) { if (o) FAI[o.t](o, P, A); });
 P.pol.sort(function (a, b) { return b.area - a.area; });
 P.seg.forEach(function (s) { s.za = sca(dif(s.a, A.cam.c), A.cam.w); s.zb = sca(dif(s.b, A.cam.c), A.cam.w); s.z = (s.za + s.zb) / 2; });
 P.pun.forEach(function (p) { p.z = sca(dif(p.p, A.cam.c), A.cam.w) + (p.tipo === 'macchia' ? 0 : E * 0.12); });
 return P;
}

/* ---------------------------------------------------------------- pennelli (x = contesto del canvas, in unità della scena) */
function nebbia(A, z, m) { return limita((0.6 * A.E - z) / (2.9 * A.E), 0, 0.6) * (m || 1); }
function traccia(x, V) { x.beginPath(); V.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); }
var PENNELLO = {
 pavimento: function (x, A, o) {
  var K = A.cam, r = o.r, O = K.px([0, 0, 0]), i, q = quadretto(A.E), b = [K.k * K.u[0], -K.k * K.v[0], K.k * K.u[1], -K.k * K.v[1]];
  // chiarore ellittico: il cerchio del pavimento visto di sbieco
  x.save(); x.transform(b[0], b[1], b[2], b[3], O[0], O[1]); var G = x.createRadialGradient(0, 0, 0, 0, 0, r); G.addColorStop(0, 'rgba(58,82,170,.34)'); G.addColorStop(0.55, 'rgba(46,66,142,.24)'); G.addColorStop(1, 'rgba(30,44,100,0)'); x.fillStyle = G; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore();
  x.save(); x.lineCap = 'butt';
  for (i = -Math.floor(r / q); i <= Math.floor(r / q); i++) {
   var t = i * q, m = Math.sqrt(Math.max(0, r * r - t * t)); if (m < q / 2) continue;
   [[[t, -m, 0], [t, m, 0]], [[-m, t, 0], [m, t, 0]]].forEach(function (s) {
    var a = K.px(s[0]), c = K.px(s[1]), g1 = x.createLinearGradient(a[0], a[1], c[0], c[1]), f0 = 0.42 * (1 - Math.pow(Math.abs(t) / r, 2)), forte = i % 5 === 0 ? 1.5 : 1, j;
    if (Math.hypot(a[0] - c[0], a[1] - c[1]) < 1) return;
    for (j = 0; j <= 4; j++) { var s1 = (j / 4 - 0.5) * 2 * m, k = (s1 * s1 + t * t) / (r * r); g1.addColorStop(j / 4, 'rgba(142,164,232,' + (Math.max(0, 1 - k) * f0 * forte + 0.001).toFixed(3) + ')'); }
    x.strokeStyle = g1; x.lineWidth = forte; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(c[0], c[1]); x.stroke();
   });
  }
  x.restore();
 },
 lastra: function (x, A, o) {
  var K = A.cam, V = o.v.map(K.px), s = o.src, i, a, b;
  if (!s.riemp) { // una sfumatura sola per tutta la lastra: i pezzi tagliati non si vedono
   var W = s.v.map(K.px), n = o.P.n, lu = 0.82 + 0.3 * Math.abs(sca(n, A.luce)); a = b = W[0]; W.forEach(function (p) { if (p[2] > a[2]) a = p; if (p[2] < b[2]) b = p; });
   var c = o.c.map(function (k) { return Math.min(255, k * lu); });
   if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 2) s.riemp = css(c, o.alfa * 0.8); else { s.riemp = x.createLinearGradient(a[0], a[1], b[0], b[1]); s.riemp.addColorStop(0, css(mista(c, [255, 255, 255], 0.08), o.alfa)); s.riemp.addColorStop(1, css(mista(c, FONDO, 0.25), o.alfa * 0.58)); }
  }
  x.fillStyle = s.riemp; traccia(x, V); x.fill();
  if (o.taglio && Math.abs(K.lato(o.P)) < 0.02) { x.strokeStyle = css(mista(o.c, [255, 255, 255], 0.15), 0.95); x.lineWidth = 3.4; x.stroke(); }
 },
 sottile: function (x, A, s) {
  var a = A.cam.px(s.a), b = A.cam.px(s.b), f = nebbia(A, s.z); x.lineCap = s.strato > 1 ? 'round' : 'butt'; x.strokeStyle = css(mista(s.c, FONDO, f), (s.alfa === undefined ? 1 : s.alfa) * s.sf * (1 - 0.35 * f)); x.lineWidth = s.sp * (a[3] + b[3]) / 2;
  x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
 },
 tubo: function (x, A, s) {
  var a = A.cam.px(s.a), b = A.cam.px(s.b), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), c = mista(s.c, FONDO, nebbia(A, s.z, 0.6)), ra = s.sp * a[3] / 2, rb = s.sp * b[3] / 2, al = s.sf * (s.alfa === undefined ? 1 : s.alfa), nx, ny;
  if (l < 0.3) { x.fillStyle = css(c, al); x.beginPath(); x.arc(b[0], b[1], rb, 0, 7); x.fill(); return; }
  nx = -dy / l; ny = dx / l; function fascia(e) { x.beginPath(); x.moveTo(a[0] + nx * (ra + e), a[1] + ny * (ra + e)); x.lineTo(b[0] + nx * (rb + e), b[1] + ny * (rb + e)); x.lineTo(b[0] - nx * (rb + e), b[1] - ny * (rb + e)); x.lineTo(a[0] - nx * (ra + e), a[1] - ny * (ra + e)); x.closePath(); x.fill(); }
  x.fillStyle = css([8, 12, 28], 0.6 * al); fascia(1.9);                                         // contorno scuro: si vede chi passa davanti
  x.fillStyle = css(c, al); fascia(0); if (al > 0.95) { if (!s.ta) { x.beginPath(); x.arc(a[0], a[1], ra, 0, 7); x.fill(); } if (!s.tb) { x.beginPath(); x.arc(b[0], b[1], rb, 0, 7); x.fill(); } }
  if (s.sp > 2.4) { var g1 = nx * -0.45 + ny * -0.9 > 0 ? 1 : -1, e = 0.36 * g1; x.strokeStyle = css(mista(c, [255, 255, 255], 0.62), 0.6 * al); x.lineWidth = Math.max(0.8, (ra + rb) * 0.24); x.lineCap = 'butt'; x.beginPath(); x.moveTo(a[0] + nx * ra * e, a[1] + ny * ra * e); x.lineTo(b[0] + nx * rb * e, b[1] + ny * rb * e); x.stroke(); }
 },
 cono: function (x, A, o) {
  var K = A.cam, e = perpendicolare(o.dir), f = vet(o.dir, e), B = [], i, T = K.px(som(o.b, per(o.dir, o.h))), c = mista(o.c, FONDO, nebbia(A, o.z, 0.6)), C = K.px(o.b), al = o.alfa === undefined ? 1 : o.alfa;
  for (i = 0; i < 20; i++) { var t = i * PI / 10; B.push(K.px(som(o.b, som(per(e, o.r * Math.cos(t)), per(f, o.r * Math.sin(t)))))); }
  var ax = T[0] - C[0], ay = T[1] - C[1], l = Math.hypot(ax, ay), H = involucro(B.concat([T])), dietro = K.lato({ n: o.dir, d: sca(o.dir, o.b) }) < 0;
  x.fillStyle = css([8, 12, 28], 0.6 * al); x.strokeStyle = css([8, 12, 28], 0.6 * al); x.lineWidth = 3; x.lineJoin = 'round'; traccia(x, H); x.stroke();
  if (l > 1) { var nx = -ay / l, ny = ax / l, m = 0; B.forEach(function (p) { m = Math.max(m, Math.abs((p[0] - C[0]) * nx + (p[1] - C[1]) * ny)); }); if (nx * -0.45 + ny * -0.9 < 0) { nx = -nx; ny = -ny; } var G = x.createLinearGradient(C[0] + nx * m, C[1] + ny * m, C[0] - nx * m, C[1] - ny * m); G.addColorStop(0, css(mista(c, [255, 255, 255], 0.3), al)); G.addColorStop(0.35, css(mista(c, [255, 255, 255], 0.12), al)); G.addColorStop(1, css(mista(c, [0, 0, 0], 0.38), al)); x.fillStyle = G; } else x.fillStyle = css(c, al);
  traccia(x, H); x.fill(); if (dietro) { x.fillStyle = css(mista(c, [0, 0, 0], 0.45), al); traccia(x, B); x.fill(); }
 },
 sfera: function (x, A, o) {
  var p = A.cam.px(o.p), r = o.r * p[3], c = mista(o.c, FONDO, nebbia(A, o.z, 0.5)); x.fillStyle = 'rgba(8,12,28,.7)'; x.beginPath(); x.arc(p[0], p[1], r + 1.8, 0, 7); x.fill();
  if (o.cavo) { x.strokeStyle = css(c); x.lineWidth = 2.4; x.fillStyle = css(FONDO, 0.9); x.beginPath(); x.arc(p[0], p[1], r - 0.8, 0, 7); x.fill(); x.stroke(); return; }
  var G = x.createRadialGradient(p[0] - r * 0.35, p[1] - r * 0.42, r * 0.08, p[0], p[1], r); G.addColorStop(0, css(mista(c, [255, 255, 255], 0.85))); G.addColorStop(0.32, css(mista(c, [255, 255, 255], 0.22))); G.addColorStop(1, css(mista(c, [0, 0, 0], 0.32))); x.fillStyle = G; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill();
 },
 macchia: function (x, A, o) { var p = A.cam.px(o.p), r = o.r * p[3], k = Math.max(0.12, Math.abs(A.cam.w[2])); x.save(); x.translate(p[0], p[1]); x.scale(1, k); x.fillStyle = 'rgba(4,7,18,.55)'; x.beginPath(); x.arc(0, 0, r * 1.7, 0, 7); x.fill(); x.fillStyle = css(o.c, 0.75); x.beginPath(); x.arc(0, 0, r * 0.75, 0, 7); x.fill(); x.restore(); }
};
/* involucro convesso (Andrew), per la sagoma del cono */
function involucro(P) {
 P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function giro(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
 function meta(Q) { var h = []; Q.forEach(function (p) { while (h.length > 1 && giro(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); }); h.pop(); return h; }
 return meta(P).concat(meta(P.slice().reverse()));
}

/* ---------------------------------------------------------------- scritte che non si coprono */
var DIR = [[1, -0.7], [-1, -0.7], [0, -1], [1, 0.3], [-1, 0.3], [0, 1], [1, 1], [-1, 1]];
function sovra(a, b) { var w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]), h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w * h : 0; }
/* E = [{id, px: ancore, w, h, gap, pri}], occ = riquadri già presi, ost = punti da non coprire, lim = [x0, y0, x1, y1], mem = posti di prima */
function disponi(E, occ, ost, lim, mem) {
 occ = occ.slice(); E.slice().sort(function (a, b) { return a.pri - b.pri; }).forEach(function (e) {
  var best = null;
  e.px.forEach(function (p, ia) { (e.centro ? [[0, 0]] : DIR).forEach(function (d, id) { [0, 12, 28].forEach(function (g1, ig) {
   var r = [p[0] + d[0] * (e.w / 2 + e.gap + g1) - e.w / 2, p[1] + d[1] * (e.h / 2 + e.gap + g1) - e.h / 2, e.w, e.h], c = ia * 9 + ig * 7 + id * 0.8, k = ia + '.' + id + '.' + ig, i;
   if (r[0] < lim[0] || r[1] < lim[1] || r[0] + r[2] > lim[2] || r[1] + r[3] > lim[3]) c += 260;
   for (i = 0; i < occ.length; i++) { var s = sovra(r, occ[i]); if (s) c += 60 + s * 0.3; }
   for (i = 0; i < ost.length; i++) if (ost[i][0] > r[0] && ost[i][0] < r[0] + r[2] && ost[i][1] > r[1] && ost[i][1] < r[1] + r[3]) c += 5;
   if (mem[e.id] === k) c -= 14;
   if (!best || c < best.c) best = { c: c, r: r, k: k };
  }); }); });
  e.r = best.r; e.costo = best.c; mem[e.id] = best.k; occ.push(best.r);
 });
 return E;
}

/* ---------------------------------------------------------------- trascinare nello spazio */
function arrotonda(v, p, lim) { return limita(Math.round(v / p) * p, -Math.floor(lim / p + 1e-9) * p, Math.floor(lim / p + 1e-9) * p); }
/* dove va il punto p (alla sua altezza) se si porta in (X, Y): piano orizzontale, o quello verticale più di fronte se si guarda di taglio */
function trascinaPunto(K, p, X, Y) {
 var r = K.raggio(X, Y), i = Math.abs(K.w[2]) > 0.26 ? 2 : Math.abs(K.w[0]) >= Math.abs(K.w[1]) ? 0 : 1, t = (p[i] - r.o[i]) / r.d[i], o = som(r.o, per(r.d, t)); o[i] = p[i]; return { p: o, fisso: i };
}
/* parametro del punto della retta p + tv più vicino al raggio per (X, Y) */
function trascinaSuRetta(K, p, v, X, Y) { var r = K.raggio(X, Y), a = sca(v, v), b = sca(v, r.d), c = sca(r.d, r.d), w = dif(p, r.o), D = a * c - b * b; return Math.abs(D) < 1e-9 * a * c ? null : (b * sca(w, r.d) - c * sca(w, v)) / D; }
/* coordinate (a, b) del punto au + bw del piano ⟨u, w⟩ che cade in (X, Y); null se il piano si vede di taglio */
function trascinaSuPiano(K, u, w, X, Y) {
 var r = K.raggio(X, Y), n = vet(u, w), c = sca(n, r.d); if (Math.abs(c) < 0.05 * lun(n) * lun(r.d)) return null; var p = som(r.o, per(r.d, -sca(n, r.o) / c)), uu = sca(u, u), uw = sca(u, w), ww = sca(w, w), D = uu * ww - uw * uw; return [(sca(p, u) * ww - sca(p, w) * uw) / D, (sca(p, w) * uu - sca(p, u) * uw) / D];
}
/* assi mossi dalle frecce: quale asse orizzontale va "a destra" e quale "in su" sullo schermo, con il segno */
function assiFrecce(K) { var d = [[K.u[0], K.v[0]], [K.u[1], K.v[1]]], i = Math.abs(d[0][0]) > Math.abs(d[1][0]) ? 0 : 1, j = 1 - i; return { destra: [i, d[i][0] >= 0 ? 1 : -1], su: [j, d[j][1] >= 0 ? 1 : -1] }; }
/* camera che guarda lungo d (il verso è quello più vicino a dove si è già) */
function versoDi(d, st) { d = ver(d); var w = [Math.cos(st.pitch) * Math.cos(st.yaw), Math.cos(st.pitch) * Math.sin(st.yaw), Math.sin(st.pitch)]; if (sca(d, w) < 0) d = per(d, -1); return { yaw: Math.hypot(d[0], d[1]) < 1e-6 ? st.yaw : Math.atan2(d[1], d[0]), pitch: Math.asin(limita(d[2], -1, 1)) }; }

/* vista da cui si legge meglio la figura: nessuna delle direzioni d di scorcio o sovrapposta a un asse o a un'altra direzione, nessuno dei piani di
 * normale n di taglio, il più vicino possibile alla vista solita */
function migliore(dir, nor, casa, lungo) {
 var D = dir.map(ver).filter(function (d) { return lun(d) > 0; }), N = nor.map(ver).filter(function (d) { return lun(d) > 0; }), b = null, i, j, AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], CO = [];
 D.forEach(function (d, k) { AX.forEach(function (a) { if (lun(vet(d, a)) > 0.02) CO.push([d, a, 0.42, 2.2]); }); D.slice(k + 1).forEach(function (a) { if (lun(vet(d, a)) > 0.02) CO.push([d, a, 0.3, 2.2]); }); });
 CO.push([AX[0], AX[2], 0.1, 1.3], [AX[1], AX[2], 0.1, 1.3]);
 for (i = 0; i < 36; i++) for (j = 0; j < (lungo ? 5 : 3); j++) {
  var y = casa.yaw + i * PI / 18, pi = [casa.pitch, 0.26, 0.66, 0.9, 1.15][j], w = [Math.cos(pi) * Math.cos(y), Math.cos(pi) * Math.sin(y), Math.sin(pi)], m = 1;
  D.forEach(function (d) { m = Math.min(m, 1.15 * Math.sqrt(Math.max(0, 1 - Math.pow(sca(d, w), 2)))); }); N.forEach(function (n) { m = Math.min(m, 1.6 * Math.abs(sca(n, w))); });
  // angolo che si vede sullo schermo tra le proiezioni: |w·(d × a)| diviso le lunghezze proiettate
  CO.forEach(function (p) { var a = Math.sqrt(Math.max(1e-9, 1 - Math.pow(sca(p[0], w), 2))), c = Math.sqrt(Math.max(1e-9, 1 - Math.pow(sca(p[1], w), 2))); m = Math.min(m, p[2] + p[3] * Math.abs(sca(w, vet(p[0], p[1]))) / a / c); });
  if (lungo) m = 1 - 1.6 * Math.abs(Math.acos(Math.min(1, Math.abs(sca(ver(lungo), w)))) - 0.4); // quasi in fila con una direzione: i piani che la contengono si vedono di taglio
  var c = Math.min(m, 0.86) - 0.16 * Math.abs(Math.atan2(Math.sin(y - casa.yaw), Math.cos(y - casa.yaw))) / PI - (j ? 0.05 : 0); if (!b || c > b.c + 1e-9) b = { c: c, yaw: Math.atan2(Math.sin(y), Math.cos(y)), pitch: pi, m: m };
 }
 return b;
}

/* punto da guardare e ingrandimento perché l'origine, le punte degli assi e i punti dati stiano nella figura, al centro */
function centra(b, punti, E, W, H, giu) {
 var st = { yaw: b.yaw, pitch: b.pitch, zoom: 1, q: BASE.q, c: [0, 0, 0] }, P = punti.concat([[0, 0, 0], [E, 0, 0], [0, E, 0], [0, 0, E], [-0.45 * E, 0, 0], [0, -0.45 * E, 0], [0, 0, -0.3 * E]]), i;
 for (i = 0; i < 4; i++) { var K = camera(st, W, H, E), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; P.forEach(function (p) { var q = K.px(p); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); st.c = som(st.c, som(per(K.u, ((x0 + x1) / 2 - K.cx) / K.k), per(K.v, (K.cy - (y0 + y1 + (giu || 0)) / 2) / K.k))); st.zoom = limita(st.zoom * Math.min((W - 90) / (x1 - x0), (H - 84 - (giu || 0)) / (y1 - y0)), 0.5, 1.7); }
 return { c: st.c, zoom: st.zoom };
}

/* ---------------------------------------------------------------- vista */
var CSS = '.alg-leg{list-style:none;margin:0;padding:0;font-size:.92rem;line-height:1.35;color:var(--tx)}.alg-leg li{display:flex;align-items:baseline;gap:8px;margin:0 0 3px}.alg-leg i{flex:none;width:18px;height:0;border-top:4px solid;border-radius:2px;transform:translateY(-4px)}.alg-leg i.pn{height:12px;border:1.5px solid;border-radius:3px;transform:translateY(1px)}.alg-leg i.pt{width:11px;height:11px;border:0;border-radius:50%;margin:0 3.5px;transform:translateY(1px)}.alg-leg i.tr{width:22px;height:3px;border:0;border-radius:0;background:repeating-linear-gradient(90deg,currentColor 0 6px,transparent 6px 9px)}.alg-leg{display:flex;flex-wrap:wrap;gap:0 18px;margin:8px 2px 0}.lb-scena>.alg-leg{display:block;margin:0;position:absolute;left:7px;top:7px;max-width:56%;padding:5px 10px 3px 7px;border-radius:9px;background:rgba(11,17,38,.72);pointer-events:none}.alg-leg:empty{display:none!important}@media(min-width:860px){.lb-scena.alg-sc{position:relative}}@media(max-width:700px){.lb-barra .alg-pc{display:none}}';
CSS += '@media(min-width:860px){.alg-leg li.alg-tel{display:none}}';
function stile() { var D = g.document; if (D && !D.getElementById('algspaziocss')) { var s = D.createElement('style'); s.id = 'algspaziocss'; s.textContent = CSS; D.head.appendChild(s); } }
function fermo() { return !!(g.ASPETTO && g.ASPETTO.fermo && g.ASPETTO.fermo()) || L.quieto(); }

/* ---------------------------------------------------------------- comune allo spazio e al piano (core/piano.js) */
/* V.anima(dur, fn(f), fine, chiave): fn riceve f da 0 a 1, subito 1 se si è chiesto meno movimento; un'animazione nuova sostituisce quella con la stessa chiave.
 * V.passo(dt) manda avanti le animazioni e dice se ce ne sono ancora */
function motore(V, scena, altro) {
 var A = []; function via(a) { A = A.filter(function (b) { return b !== a; }); }
 V.anima = function (dur, fn, fine, chiave) {
  if (chiave) V.togli(chiave); var S = scena();
  if (fermo() || !dur || !S.canvas.isConnected) { fn(1); if (fine) fine(); S.ridisegna(); return; }
  fn(0); A.push({ t: 0, dur: dur, fn: fn, fine: fine, chiave: chiave }); S.avvia();
 };
 V.togli = function (chiave) { A = A.filter(function (a) { return a.chiave !== chiave; }); };
 V.finisci = function () { var B = A; A = []; B.forEach(function (a) { a.fn(1); if (a.fine) a.fine(); }); if (!altro || !altro()) scena().ferma(false); };
 V.passo = function (dt) { if (dt) A.slice().forEach(function (a) { a.t += dt; var f = Math.min(1, a.t / a.dur); a.fn(f < 1 ? f * f * (3 - 2 * f) : 1); if (f >= 1) { via(a); if (a.fine) a.fine(); } }); return A.length > 0; };
}
/* riserva = altezza da lasciare libera sotto la figura: un numero, o una funzione se cambia (V.misura() la rilegge) */
function quota(r) { return typeof r === 'function' ? r() : r; }
/* numero o lettera di un asse, con il contorno scuro che lo stacca da quello che ha sotto. a = {d: grandezza (12), p: peso, a: 'center' | 'right', c: colore} */
function cifra(S, t, X, Y, a) { var x = S.x, d = S.dim(a.d || 12); x.save(); x.font = (a.p || 500) + ' ' + d + 'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; x.textAlign = a.a || 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = 'rgba(9,14,32,.85)'; x.strokeText(t, X, Y); x.fillStyle = a.c; x.fillText(t, X, Y); x.restore(); }
/* matrice in un angolo della figura, ogni colonna con il colore della sua freccia. T = {nome: 'dopo 2 mosse', M: [[testo]], testa: [testo], colori: [c], riga: i = quella che cambia, piv: [[i, j]]}
 * → {r: [x, y, w, h], disegna()}; niente quando la figura è troppo piccola (telefono) */
function lavagna(S, T) {
 if (!T || (S.x1 - S.x0) * S.k < 290) return null; var d = 13.5, D = S.dim(d), hr = D * 1.5, W = T.M[0].map(function (_, j) { return Math.max.apply(null, [S.largo(T.testa[j], { d: d, p: 700 }), D * 1.2].concat(T.M.map(function (r) { return S.largo(r[j], { d: d, p: 700 }); }))); }), tot = W.reduce(function (a, b) { return a + b; }, 0) + 12 * (W.length - 1);
 var w = Math.max(tot + 34, S.largo(T.nome, { d: 13, p: 600 }) + 20), h = hr * (T.M.length + 2) + 12, X = S.x1 - w - 8, Y = S.y0 + 8;
 return { r: [X, Y, w, h], disegna: function () {
  var x = S.x, y0 = Y + 5 + hr, a = X + (w - tot) / 2, X0 = []; W.reduce(function (p, l, j) { X0[j] = p + l / 2; return p + l + 12; }, a); x.save(); x.fillStyle = 'rgba(9,14,32,.86)'; x.strokeStyle = 'rgba(142,164,232,.4)'; x.lineWidth = 1; x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, 8); else x.rect(X, Y, w, h); x.fill(); x.stroke();
  if (T.riga !== undefined) { x.fillStyle = 'rgba(255,210,74,.2)'; x.fillRect(a - 10, y0 + hr * (T.riga + 1), tot + 20, hr); } (T.piv || []).forEach(function (p) { x.strokeStyle = ORO; x.lineWidth = 1.6; x.strokeRect(X0[p[1]] - W[p[1]] / 2 - 3, y0 + hr * (p[0] + 1) + 2, W[p[1]] + 6, hr - 4); });
  x.strokeStyle = 'rgba(238,241,251,.8)'; x.lineWidth = 1.5; [-1, 1].forEach(function (s) { var bx = s < 0 ? a - 11 : a + tot + 11; x.beginPath(); x.moveTo(bx - s * 4, y0 + hr + 1); x.lineTo(bx, y0 + hr + 1); x.lineTo(bx, y0 + hr * (T.M.length + 1)); x.lineTo(bx - s * 4, y0 + hr * (T.M.length + 1)); x.stroke(); }); x.restore();
  S.scrivi(T.nome, X + w / 2, Y + 5 + hr / 2, { d: 13, p: 600, a: 'center', b: 'middle', c: '#c9d2f2' }); W.forEach(function (_, j) { var c = css(mista(rgb(T.colori[j]), [255, 255, 255], 0.2)); S.scrivi(T.testa[j], X0[j], y0 + hr / 2, { d: d, p: 700, a: 'center', b: 'middle', c: c }); T.M.forEach(function (r, i) { S.scrivi(r[j], X0[j], y0 + hr * (i + 1.5), { d: d, p: 700, a: 'center', b: 'middle', c: c }); }); });
 } };
}
/* legenda: sopra la figura sul computer, sotto sul telefono. Righe [colore, forma, scritta, classe]; classe 'alg-tel' = solo sul telefono, dove non c'è la lavagna */
function faiLegenda(V, o, scena) {
 var chiave = ''; V.leg = L.h('ul', { class: 'alg-leg' });
 return function () {
  if (!o.legenda) return; var S = scena(), R = (o.legenda(V) || []).filter(Boolean), k = JSON.stringify(R) + S.stretta; if (k === chiave) return; chiave = k; V.leg.innerHTML = '';
  R.forEach(function (r) { var i = L.h('i', { 'aria-hidden': 'true', class: { piano: 'pn', punto: 'pt', tratto: 'tr' }[r[1]] }); if (r[1] === 'punto') i.style.background = r[0]; else i.style.borderColor = i.style.color = r[0]; if (r[1] === 'piano') i.style.background = r[0] + '55'; V.leg.appendChild(L.h('li', r[3] ? { class: r[3] } : {}, [i, L.h('span', { html: r[2] })])); });
  if (S.stretta) { if (V.leg.parentNode === S.el || !V.leg.parentNode) { if (S.el.parentNode) S.el.parentNode.insertBefore(V.leg, S.el.nextSibling); } } else if (V.leg.parentNode !== S.el) S.el.appendChild(V.leg);
 };
}

function vista(o) {
 stile();
 var V = { E: o.E || 5, C: o.centro || [0, 0, 0], attiva: null, st: { yaw: BASE.yaw, pitch: BASE.pitch, zoom: 1, q: BASE.q } }, casa = {}, S, cam, posti = {}, M3 = [], gira = false, bGira;
 ['yaw', 'pitch', 'zoom'].forEach(function (k) { if (o.camera && o.camera[k] !== undefined) V.st[k] = o.camera[k]; casa[k] = V.st[k]; }); V.st.c = V.C.slice(); var solita = { yaw: casa.yaw, pitch: casa.pitch };
 var ED = V.E; // semilato mostrato davvero: segue V.E con un'animazione
 function aggiorna() { cam = V.cam = camera(V.st, S.W, S.H, ED); }

 function disegna() {
  var x = S.x, i; aggiorna(); fondale(x);
  var A = { cam: cam, E: ED, C: V.C, R: ED * 1.5, nomi: V.nomi, pavimento: o.pavimento !== false, assi: o.assi !== false, luce: ver(som(som(per(cam.w, 0.6), per(cam.v, 0.7)), per(cam.u, -0.4))) };
  var P = componi(o.oggetti(V) || [], A); x.save();
  ordina(P.pol, P.seg, P.pun, cam.lato, ED * 1e-7).forEach(function (e) { PENNELLO[e.tipo](x, A, e); });
  x.restore(); if (A.assi && o.numeri !== false) numeri();
  var AS = []; P.assi.forEach(function (a) { var p = cam.px(a.a), q = cam.px(a.da), l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (l < 2) return; var X = p[0] + (p[0] - q[0]) / l * 13, Y = p[1] + (p[1] - q[1]) / l * 13, u = AS.filter(function (b) { return Math.hypot(b.X - X, b.Y - Y) < 15; })[0]; if (u) { u.s += ', ' + a.s; u.X += 8; } else AS.push({ s: a.s, X: X, Y: Y, c: a.c }); });
  AS.forEach(function (a) { cifra(S, a.s, a.X, a.Y, { d: 16, p: 700, c: css(mista(a.c, [255, 255, 255], 0.25)) }); });
  M3 = o.maniglie ? (o.maniglie(V) || []).filter(Boolean) : []; var occ = [], ost = P.ost.map(cam.px);
  P.pun.forEach(function (p) { if (p.tipo === 'sfera') { var q = cam.px(p.p); occ.push([q[0] - 8, q[1] - 8, 16, 16]); if (p.forte) { x.save(); x.strokeStyle = css(mista(p.c, [255, 255, 255], 0.3), 0.85); x.lineWidth = 1.8; x.beginPath(); x.arc(q[0], q[1], p.r * q[3] + 5, 0, 7); x.stroke(); x.restore(); } } });
  M3.forEach(function (m) { var q = cam.px(posMan(m)); if (V.attiva === m.id && haAltezza(m)) { var y = q[1] - 40; occ.push([q[0] - 12, y - 12, 24, 34]); } });
  var LA = o.lavagna ? lavagna(S, o.lavagna(V)) : null; if (LA) occ.push(LA.r);
  P.eti.forEach(function (e) { e.px = e.a.map(cam.px); var d = S.dim(e.d || 14.5); e.w = S.largo(e.s, { d: e.d || 14.5, p: 700 }) + 12; e.h = d * 1.42; });
  disponi(P.eti, occ, ost, [S.x0 + 4, S.y0 + 4, S.x1 - 4, S.y1 - 4], posti);
  P.eti.sort(function (a, b) { return b.pri - a.pri; }).forEach(function (e) { if (e.pri > 2 && e.costo > 150) return; S.scrivi(e.s, e.r[0] + 6, e.r[1] + e.h / 2, { d: e.d || 14.5, p: 700, c: css(mista(e.c, [255, 255, 255], 0.25)), b: 'middle', f: 'rgba(9,14,32,.78)' }); });
  M3.forEach(function (m) {
   var q = cam.px(posMan(m)), su = S.scelta === m.id || S.sopra === m.id || V.attiva === m.id && g.document.activeElement === S.canvas; x.save(); if (su) { x.fillStyle = 'rgba(255,210,74,.2)'; x.beginPath(); x.arc(q[0], q[1], 16, 0, 7); x.fill(); } x.strokeStyle = su ? ORO : 'rgba(255,255,255,.72)'; x.lineWidth = su ? 2.4 : 1.6; x.beginPath(); x.arc(q[0], q[1], 11.5, 0, 7); x.stroke();
   if (m.su) { var k1 = cam.px(som(posMan(m), per(ver(m.su.v), ED * 0.1))), dx = k1[0] - q[0], dy = k1[1] - q[1], l = Math.hypot(dx, dy); if (l > 3) [1, -1].forEach(function (s) { var a = dx / l * s, b = dy / l * s; x.fillStyle = su ? ORO : 'rgba(255,255,255,.85)'; x.beginPath(); x.moveTo(q[0] + a * 23, q[1] + b * 23); x.lineTo(q[0] + a * 15 - b * 5.5, q[1] + b * 15 + a * 5.5); x.lineTo(q[0] + a * 15 + b * 5.5, q[1] + b * 15 - a * 5.5); x.closePath(); x.fill(); }); }
   if (V.attiva === m.id && haAltezza(m)) { x.strokeStyle = 'rgba(255,210,74,.55)'; x.lineWidth = 1.4; x.setLineDash([3, 4]); x.beginPath(); x.moveTo(q[0], q[1] - 13); x.lineTo(q[0], q[1] - 30); x.stroke(); }
   x.restore();
  });
  if (LA) LA.disegna(); if (o.sopra) o.sopra(S, V); legenda();
 }
 function fondale(x) { var G = x.createRadialGradient(S.W / 2, S.H * 0.52, 0, S.W / 2, S.H * 0.52, S.W * 0.72); G.addColorStop(0, '#16204a'); G.addColorStop(0.6, '#0f1736'); G.addColorStop(1, '#0a1023'); x.fillStyle = G; x.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); }
 function numeri() {
  var q = quadretto(ED), n = Math.floor(ED / q + 1e-9), i, j; if (cam.k * q < 26) q *= 2;
  for (i = 0; i < 3; i++) { var a = [0, 0, 0], b = [0, 0, 0]; a[i] = 1; var p0 = cam.px([0, 0, 0]), p1 = cam.px(per(a, ED)), l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (l < 60) continue; var nx = -(p1[1] - p0[1]) / l, ny = (p1[0] - p0[0]) / l; if (ny < 0 || (Math.abs(ny) < 0.2 && nx > 0)) { nx = -nx; ny = -ny; }
   for (j = -n; j <= n; j++) { if (!j || Math.abs(j * q) > ED + 1e-9) continue; b[i] = j * q; var p = cam.px(b), f = nebbia({ E: ED }, p[2]); S.riga(p[0] - nx * 3, p[1] - ny * 3, p[0] + nx * 3, p[1] + ny * 3, css(rgb(ASSI[i]), 0.9 - f * 0.5), 1.3); cifra(S, String(j * q).replace('-', '−'), p[0] + nx * 12, p[1] + ny * 12, { c: css(mista(rgb(ASSI[i]), FONDO, f * 0.12)) }); } }
 }

 /* ----- maniglie ----- */
 function posMan(m) { return m.su ? som(m.su.p, per(m.su.v, m.t)) : m.sul ? som(per(m.sul.u, m.ab[0]), per(m.sul.w, m.ab[1])) : m.p; }
 function haAltezza(m) { return !m.su && !m.sul && m.alto !== false; }
 function scriviPunto(p) { return '(' + p.map(scriviNum).join(', ') + ')'; }
 function maniglie() {
  aggiorna(); var M = [];
  (o.maniglie ? o.maniglie(V) || [] : []).filter(Boolean).forEach(function (m) {
   var q = cam.px(posMan(m)), ps = m.passo || 1, lim = m.lim || V.E, dxy = [0, 0];
   function vai(p) { if (p.some(function (v, i) { return Math.abs(v - m.p[i]) > 1e-9; })) { m.p = p; m.metti(p); } } function fine() { if (o.fine) o.fine(m.id); }
   function vaiAB(c) { c = c.map(function (x) { return arrotonda(x, ps, lim); }); if (c[0] !== m.ab[0] || c[1] !== m.ab[1]) { m.ab = c; m.metti(c); } }
   M.push({ id: m.id, nome: m.nome, x: q[0], y: q[1], r: 17, segno: 0, valore: m.valore || function () { return m.su ? scriviNum(m.t) : scriviPunto(posMan(m)); }, inizio: function (X, Y) { V.attiva = m.id; dxy = [X - q[0], Y - q[1]]; if (o.tocco) o.tocco(m.id); }, fine: fine,
    muovi: function (X, Y) {
     X -= dxy[0]; Y -= dxy[1];
     if (m.su) { var t = trascinaSuRetta(cam, m.su.p, m.su.v, X, Y); if (t !== null) m.metti(limita(Math.round(t / ps) * ps, m.da === undefined ? -20 : m.da, m.a === undefined ? 20 : m.a)); return; }
     if (m.sul) { var ab = trascinaSuPiano(cam, m.sul.u, m.sul.w, X, Y); if (ab && ab.every(isFinite)) vaiAB(ab); return; }
     var r = trascinaPunto(cam, m.p, X, Y); if (!r.p.every(isFinite)) return; vai(r.p.map(function (v, i) { return i === r.fisso ? v : arrotonda(v, ps, lim); }));
    },
    passo: function (dx, dy, grande) {
     V.attiva = m.id; var k = ps * (grande ? 2 : 1); if (m.su) { m.metti(limita(m.t + (dx || -dy) * k, m.da === undefined ? -20 : m.da, m.a === undefined ? 20 : m.a)); return; }
     if (m.sul) { vaiAB([m.ab[0] + dx * k, m.ab[1] - dy * k]); fine(); return; } // → e ← lungo u, ↑ e ↓ lungo w
     var f = assiFrecce(cam), p = m.p.slice(), a = dx ? f.destra : f.su; p[a[0]] = arrotonda(p[a[0]] + a[1] * (dx || -dy) * k, ps, lim); vai(p); fine();
    } });
   if (haAltezza(m) && V.attiva === m.id) M.push({ id: m.id + '-z', nome: 'altezza di ' + m.nome, x: q[0], y: q[1] - 40, r: 14, segno: 10, verso: 'y', valore: function () { return 'z = ' + scriviNum(m.p[2]); }, cursore: 'ns-resize', inizio: function (X, Y) { dxy = [m.p[2], Y]; }, fine: fine,
     muovi: function (X, Y) { var c = Math.max(0.3, cam.v[2]); vai([m.p[0], m.p[1], arrotonda(dxy[0] + (dxy[1] - Y) / (cam.k * q[3] * c), ps, lim)]); },
     passo: function (dx, dy, grande) { if (dy) vai([m.p[0], m.p[1], arrotonda(m.p[2] - dy * ps * (grande ? 2 : 1), ps, lim)]); fine(); } });
  });
  return M;
 }

 /* ----- movimenti della camera e animazioni: partono solo dopo un comando ----- */
 motore(V, function () { return S; }, function () { return gira; });
 function passo(dt) {
  if (gira) { V.st.yaw += dt * 0.28; if (V.st.q < BASE.q) V.st.q = Math.min(BASE.q, V.st.q + dt * 0.4); }
  if (!V.passo(dt) && !gira) S.ferma(false);
 }
 V.vai = function (m, dur) {
  var a = { yaw: V.st.yaw, pitch: V.st.pitch, zoom: V.st.zoom, q: V.st.q, c: V.st.c.slice() }, b = { yaw: m.yaw === undefined ? a.yaw : m.yaw, pitch: m.pitch === undefined ? a.pitch : m.pitch, zoom: m.zoom || a.zoom, q: m.q === undefined ? BASE.q : m.q, c: m.c || V.C.slice() };
  b.yaw = a.yaw + Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)); if (gira) V.gira(false);
  V.anima(dur === undefined ? 0.9 : dur, function (f) { ['yaw', 'pitch', 'zoom', 'q'].forEach(function (k) { V.st[k] = a[k] + (b[k] - a[k]) * f; }); V.st.c = tra(a.c, b.c, f); }, null, 'camera');
 };
 /* guarda lungo una direzione, senza prospettiva: quello che sta su un piano perpendicolare si vede in vera grandezza */
 V.guarda = function (d, m) { m = m || {}; var b = versoDi(d, V.st); V.vai({ yaw: b.yaw, pitch: b.pitch, q: 0, zoom: m.zoom || 1.15, c: m.c }, m.dur); };
 V.intera = function (dur) { V.vai({ yaw: casa.yaw, pitch: casa.pitch, zoom: casa.zoom, c: casa.c }, dur); };
 /* sceglie la vista in cui si leggono bene le direzioni e i piani dati, la centra sui punti dati e la fa diventare quella di partenza.
    V.sotto = altezza da lasciare libera in basso nella figura */
 V.inquadra = function (dir, nor, punti, subito, lungo) { var b = migliore(dir || [], nor || [], solita, lungo), q = centra(b, punti || [], V.E, S.W, S.H, V.sotto); casa.yaw = b.yaw; casa.pitch = b.pitch; casa.zoom = q.zoom; casa.c = q.c; V.intera(subito ? 0 : 0.7); };
 /* mezzo lato e centro dello spazio mostrato */
 V.spazio = function (E, C, subito) { var a = ED, c0 = V.C, c1 = C || [0, 0, 0]; if (E === V.E && c0.join() === c1.join()) return; V.E = E; V.C = c1; var s0 = V.st.c.slice(); V.anima(subito ? 0 : 0.6, function (f) { ED = a * Math.pow(E / a, f); V.st.c = tra(s0, c1, f); }, null, 'spazio'); };
 V.gira = function (si) { gira = si; if (bGira) { bGira.classList.toggle('on', si); bGira.setAttribute('aria-pressed', String(si)); } if (si) S.avvia(); else if (!V.passo(0)) S.ferma(false); };
 function ruota(dx, dy) { V.togli('camera'); if (gira) V.gira(false); V.st.yaw -= dx; V.st.pitch = limita(V.st.pitch + dy, -1.35, 1.5533); if (V.st.q < BASE.q) V.st.q = Math.min(BASE.q, V.st.q + 0.02); }

 var legenda = faiLegenda(V, o, function () { return S; });

 S = V.S = L.scena({ nome: o.nome || 'Spazio con gli assi x, y, z', file: o.file || 'spazio', larga: o.larga || [860, 540], stretta: o.stretta || [380, 340], soglia: 560, get riserva() { return quota(o.riserva); }, quota: o.quota,
  disegna: disegna, passo: passo, descrivi: o.descrivi ? function () { return o.descrivi(V); } : null, maniglie: maniglie, sorvola: function () { if (S.sopra && S.sopra !== V.attiva && M3.some(function (m) { return m.id === S.sopra; })) V.attiva = S.sopra; },
  trascina: function (dx, dy) { ruota(dx * 0.009, dy * 0.008); }, frecce: function (dx, dy, grande) { ruota(dx * (grande ? 0.35 : 0.1), dy * (grande ? 0.3 : 0.08)); }, zoom: function (f) { V.st.zoom = limita(V.st.zoom * f, 0.4, 5); }, iniziale: function () { V.intera(); },
  tasti: (o.maniglie ? 'P sceglie il punto da muovere, frecce e Pag↑ Pag↓ lo spostano (Maiusc = passo doppio), Esc lo lascia; senza punto scelto le frecce girano la vista' : 'frecce girano la vista') + ', + e − ingrandiscono, 0 rimette la vista iniziale' });
 V.el = S.el; S.el.classList.add('alg-sc'); V.canvas = S.canvas;
 S.canvas.addEventListener('keydown', function (e) {
  var d = e.key === 'PageUp' ? 1 : e.key === 'PageDown' ? -1 : 0; if (!d || !o.maniglie) return; var id = String(S.scelta || '').replace(/-z$/, ''), m = (o.maniglie(V) || []).filter(function (q) { return q && q.id === id && haAltezza(q); })[0]; if (!m) return;
  e.preventDefault(); var ps = m.passo || 1, z = arrotonda(m.p[2] + d * ps * (e.shiftKey ? 2 : 1), ps, m.lim || V.E); if (Math.abs(z - m.p[2]) > 1e-9) m.metti([m.p[0], m.p[1], z]); if (o.fine) o.fine(m.id); if (L.annuncia) L.annuncia(m.nome + ': ' + scriviPunto([m.p[0], m.p[1], z])); S.ridisegna();
 });
 /* barra: viste pronte, zoom, giro lento */
 function bot(t, fn, a, pc) { var b = L.pulsante(t, fn, { aria: a, titolo: a, classe: pc ? 'alg-pc' : '' }); S.barra.insertBefore(b, S.spazio); return b; }
 if (o.viste !== false) {
  bot('3D', function () { V.intera(); }, '3D, vista iniziale'); bot('Dall’alto', function () { V.vai({ yaw: 0 - PI / 2, pitch: PI / 2, q: 0, zoom: 1.1 }); }, 'Dall’alto: si vede il piano xy', true); bot('Di fronte', function () { V.vai({ yaw: 0, pitch: 0, q: 0, zoom: 1.1 }); }, 'Di fronte: si guarda lungo l’asse x, piano yz', true); bot('Di lato', function () { V.vai({ yaw: -PI / 2, pitch: 0, q: 0, zoom: 1.1 }); }, 'Di lato: si guarda lungo l’asse y, piano xz', true);
  bot('−', function () { V.st.zoom = limita(V.st.zoom / 1.25, 0.4, 5); S.ridisegna(); }, 'Rimpicciolisci'); bot('+', function () { V.st.zoom = limita(V.st.zoom * 1.25, 0.4, 5); S.ridisegna(); }, 'Ingrandisci');
  bGira = bot('↻', function () { V.gira(!gira); }, 'Gira piano la figura'); bGira.setAttribute('aria-pressed', 'false');
 }
 V.barra = function (t, fn, a) { return bot(t, fn, a); };
 V.misura = function () { S.pronta = false; S.ridisegna(); }; V.ridisegna = S.ridisegna; V.px = function (p) { aggiorna(); return cam.px(p); };
 return V;
}

g.AlgSpazio = { vista: vista, quadretto: quadretto, semilato: semilato, ASSI: ASSI, som: som, dif: dif, per: per, sca: sca, vet: vet, lun: lun, ver: ver, tra: tra, taglio: taglio, scriviNum: scriviNum,
 _comune: { stile: stile, fermo: fermo, motore: motore, faiLegenda: faiLegenda, cifra: cifra, lavagna: lavagna, quota: quota, rgb: rgb, mista: mista, css: css, limita: limita },
 _core: { camera: camera, ordina: ordina, tagliaPoligono: tagliaPoligono, componi: componi, nellaSfera: nellaSfera, telaio: telaio, arco: arco, involucro: involucro, disponi: disponi, trascinaPunto: trascinaPunto, trascinaSuRetta: trascinaSuRetta, trascinaSuPiano: trascinaSuPiano, assiFrecce: assiFrecce, versoDi: versoDi, migliore: migliore, centra: centra, arrotonda: arrotonda, BASE: BASE } };
if (typeof module !== 'undefined') module.exports = g.AlgSpazio;
})(typeof window !== 'undefined' ? window : globalThis);
