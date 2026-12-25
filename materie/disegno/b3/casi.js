/* Disegno tecnico · Blocco 3: catalogo delle compenetrazioni (DisCasi) e metodi per trovarne i punti.
 * Ogni caso: { id, nome, dim [X, Y, Z], solido (DisSolidi, spigolo dell'ingombro in (0, 0, 0)) oppure viste {A, B, C} calcolate qui,
 *   metodi: { piani | frontali | sfere | generatrici }, chiave: vista in cui si riporta la curva, fonte, dati,
 *   due: [primo solido, secondo] = che solidi sono e con che misure, per i conti a parole (incontro.js) }.
 * Ogni metodo: { par: [min, max, passo], nome, etichetta, leggi: vista in cui il punto si legge, riporta: vista in cui si riporta,
 *   punti(k) → [[X, Y, Z], ...], ausiliari(k) → { A: [...], B: [...], C: [...] } elementi di costruzione (coordinate della vista) }.
 * I punti sono calcolati con la geometria del metodo (sezioni piane, cerchi sulle sfere, generatrici), non con il motore delle viste:
 * tests/atlante_disegno_b3_test.js controlla che stiano su entrambe le superfici e sulle linee disegnate dal motore. */
(function (g) {
'use strict';
var S = g.DisSolidi || (typeof require !== 'undefined' ? require('../core/solidi.js') : null);
var X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], PI = Math.PI;
/* coordinate sul foglio di ogni vista */
function pr(v, P) { return v === 'A' ? [P[0], P[2]] : v === 'B' ? [P[0], P[1]] : [-P[1], P[2]]; }

/* ---- figure in un piano ausiliario: { c, r } circonferenza oppure { s: [[p, q], ...] } segmenti ---- */
function striscia(asse, lo, hi, a, b) { return { s: [lo, hi].map(function (v) { return asse === 'x' ? [[v, a], [v, b]] : [[a, v], [b, v]]; }) }; }
function poligono(P) { return { s: P.map(function (p, i) { return [p, P[(i + 1) % P.length]]; }) }; }
function cs(C, s) { // circonferenza ∩ segmento
 var d = [s[1][0] - s[0][0], s[1][1] - s[0][1]], f = [s[0][0] - C.c[0], s[0][1] - C.c[1]], a = d[0] * d[0] + d[1] * d[1], b = f[0] * d[0] + f[1] * d[1], q = b * b - a * (f[0] * f[0] + f[1] * f[1] - C.r * C.r);
 if (q < -1e-7 * a || a < 1e-12) return []; q = Math.sqrt(Math.max(0, q)); return [(-b - q) / a, (-b + q) / a].filter(function (t) { return t > -1e-7 && t < 1 + 1e-7; }).map(function (t) { return [s[0][0] + t * d[0], s[0][1] + t * d[1]]; });
}
function ss(s, t) { var a = [s[1][0] - s[0][0], s[1][1] - s[0][1]], b = [t[1][0] - t[0][0], t[1][1] - t[0][1]], w = [t[0][0] - s[0][0], t[0][1] - s[0][1]], D = a[0] * b[1] - a[1] * b[0]; if (Math.abs(D) < 1e-9) return []; var u = (w[0] * b[1] - w[1] * b[0]) / D, v = (w[0] * a[1] - w[1] * a[0]) / D; return u > -1e-7 && u < 1 + 1e-7 && v > -1e-7 && v < 1 + 1e-7 ? [[s[0][0] + u * a[0], s[0][1] + u * a[1]]] : []; }
function unici(P) { var o = []; P.forEach(function (p) { if (!o.some(function (q) { return p.every(function (x, i) { return Math.abs(x - q[i]) < 1e-3; }); })) o.push(p); }); return o; }
function incrocia(A, B) { var o = []; if (!A || !B) return o; if (A.c) B.s.forEach(function (s) { o = o.concat(cs(A, s)); }); else if (B.c) return incrocia(B, A); else A.s.forEach(function (s) { B.s.forEach(function (t) { o = o.concat(ss(s, t)); }); }); return unici(o); }

/* ---- piani orizzontali z = k: sez(k) → [figura del primo solido, figura del secondo] ---- */
function pianiZ(dim, par, sez, riporta, leggi) {
 return { nome: 'Piani paralleli', etichetta: 'Quota del piano', par: par, leggi: leggi || 'B', riporta: riporta || 'A', sez: sez,
  punti: function (k) { var s = sez(k); return incrocia(s[0], s[1]).map(function (p) { return [p[0], p[1], k]; }); },
  ausiliari: function (k) { var s = sez(k), o = { A: [{ s: [-6, k, dim[0] + 6, k], traccia: true }], B: [], C: [{ s: [-dim[1] - 6, k, 6, k], traccia: true }] }; s.forEach(function (f) { if (!f) return; if (f.c) o.B.push({ c: f.c, r: f.r }); else f.s.forEach(function (t) { o.B.push({ s: [t[0][0], t[0][1], t[1][0], t[1][1]] }); }); }); return o; } };
}
/* ---- sfere con centro O nell'incontro degli assi: ogni solido { a: asse nel piano (x, z), r0, m, segni } ha raggio r0 − m·h alla distanza h da O ---- */
function sfere(dim, O, s1, s2, par, tieni) {
 function quote(s, R) { // h con h² + (r0 − m h)² = R²
  var A = 1 + s.m * s.m, B = -s.r0 * s.m, C = s.r0 * s.r0 - R * R, d = B * B - A * C; if (d < -1e-9) return []; d = Math.sqrt(Math.max(0, d)); return (d < 1e-9 ? [-B / A] : [(-B - d) / A, (-B + d) / A]).filter(function (h) { return h >= s.h[0] - 1e-9 && h <= s.h[1] + 1e-9 && s.r0 - s.m * h >= 0; }); }
 return { nome: 'Sfere ausiliarie', etichetta: 'Raggio della sfera', par: par, leggi: 'A', riporta: 'B', O: O,
  punti: function (R) {
   var o = []; quote(s1, R).forEach(function (h1) { quote(s2, R).forEach(function (h2) {
    var D = s1.a[0] * s2.a[1] - s1.a[1] * s2.a[0], x = (h1 * s2.a[1] - h2 * s1.a[1]) / D, z = (s1.a[0] * h2 - s2.a[0] * h1) / D, y2 = R * R - x * x - z * z; if (y2 < -1e-6) return; var y = Math.sqrt(Math.max(0, y2)); [y, -y].forEach(function (v) { var P = [O[0] + x, O[1] + v, O[2] + z]; if (!tieni || tieni(P)) o.push(P); }); }); });
   return unici(o); },
  ausiliari: function (R) {
   var o = { A: [{ c: [O[0], O[2]], r: R, sfera: true }], B: [{ c: [O[0], O[1]], r: R, sfera: true }], C: [] };
   [s1, s2].forEach(function (s) { quote(s, R).forEach(function (h) { var r = s.r0 - s.m * h, c = [O[0] + h * s.a[0], O[2] + h * s.a[1]], n = [-s.a[1], s.a[0]]; o.A.push({ s: [c[0] - r * n[0], c[1] - r * n[1], c[0] + r * n[0], c[1] + r * n[1]] }); if (Math.abs(s.a[0]) < 1e-9) o.B.push({ c: [O[0], O[1]], r: r }); }); });
   return o; } };
}
/* ---- generatrici di un cono di vertice V e centro di base C, raggio r: altro(P) = 0 sulla superficie del secondo solido ---- */
function generatrici(V, C, r, altro, leggi, riporta, par, tieni) {
 function base(t) { t *= PI / 180; return [C[0] + r * Math.cos(t), C[1] - r * Math.sin(t), C[2]]; }
 function su(P, u) { return [0, 1, 2].map(function (i) { return P[i] + u * (V[i] - P[i]); }); }
 return { nome: 'Generatrici del cono', etichetta: 'Angolo in pianta', par: par, leggi: leggi, riporta: riporta, unita: '°',
  punti: function (t) { var P = base(t), o = [], n = 400, a = altro(su(P, 0)), i; if (Math.abs(a) < 1e-9) o.push(P); for (i = 1; i <= n; i++) { var b = altro(su(P, i / n)); if (a * b <= 0 && a !== b) { var lo = (i - 1) / n, hi = i / n, s = a; for (var j = 0; j < 60; j++) { var m = (lo + hi) / 2, f = altro(su(P, m)); if ((f < 0) === (s < 0)) lo = m; else hi = m; } var Q = su(P, (lo + hi) / 2); if (!tieni || tieni(Q)) o.push(Q); } a = b; } return unici(o); },
  ausiliari: function (t) { var P = base(t), o = {}; ['A', 'B', 'C'].forEach(function (v) { var a = pr(v, P), b = pr(v, V); o[v] = [{ s: [a[0], a[1], b[0], b[1]] }]; }); return o; } };
}

/* ================= i casi ================= */
function esagono(cx, cy, l) { var o = []; for (var i = 0; i < 6; i++) o.push([cx + l * Math.cos(i * PI / 3), cy + l * Math.sin(i * PI / 3)]); return o; }
function w(r, d) { return Math.sqrt(Math.max(0, r * r - d * d)); }
var DZ = [0, 1], DX = [1, 0];
/* cono (base sul piano, centro (cx, cy), raggio rb, altezza h) con cilindro orizzontale lungo X, stesso piano degli assi */
function conoCil(o) {
 var cx = o.L / 2, cy = Math.max(o.rb, o.r), dim = [o.L, 2 * cy, o.h], rz = function (z) { return o.rb * (1 - z / o.h); };
 var sol = S.unione(S.cono([cx, cy, 0], Z, o.rb, 0, o.h), S.cilindro([0, cy, o.z], X, o.r, o.L));
 var lim = Math.max(o.r, (rz(o.z)) * o.h / Math.hypot(o.h, o.rb));
 return Object.assign({ dim: dim, solido: sol, chiave: 'A', due: [{ k: 'cono', art: 'il cono', c: [cx, cy], r: o.rb, h: o.h, z0: 0 }, { k: 'co', art: 'il cilindro', asse: 'x', m: cy, z: o.z, r: o.r }], metodi: {
  piani: pianiZ(dim, [o.z - o.r, o.z + o.r, 1], function (k) { return [{ c: [cx, cy], r: rz(k) }, striscia('y', cy - w(o.r, k - o.z), cy + w(o.r, k - o.z), 0, o.L)]; }),
  sfere: sfere(dim, [cx, cy, o.z], { a: DZ, r0: rz(o.z), m: o.rb / o.h, h: [-o.z, o.h - o.z] }, { a: DX, r0: o.r, m: 0, h: [-o.L / 2, o.L / 2] }, [Math.ceil(lim * 2) / 2, Math.floor(o.Rmax * 2) / 2, 0.5]),
  generatrici: generatrici([cx, cy, o.h], [cx, cy, 0], o.rb, function (P) { return Math.hypot(P[1] - cy, P[2] - o.z) - o.r; }, 'C', 'A', o.gen || [0, 90, 5]) } }, o.info);
}
function raggioMax(r, d) { return Math.hypot(r, d); }

var CASI = [
 (function () { // prisma triangolare orizzontale (asse Y) e prisma verticale a base quadrata ruotata di 45°
  var dim = [60, 90, 70], cx = 35, cy = 45, a = 25, tri = [[0, 35], [45, 10], [45, 60]], q = [[cx - a, cy], [cx, cy - a], [cx + a, cy], [cx, cy + a]];
  return { id: 'prismi', nome: 'Due prismi', dim: dim, chiave: 'C', fonte: 'come nelle slide 3, p. 8–11', dati: 'Prisma verticale a base quadrata (diagonale 50 mm, spigoli verso chi guarda) alto 70 mm; prisma triangolare orizzontale lungo 90 mm.',
   due: [{ k: 'pv', art: 'il prisma verticale', c: [cx, cy], a: a }, { k: 'tri', art: 'il prisma triangolare' }],
   solido: S.unione(S.prisma(q, 'z', 0, 70), S.prisma(tri, 'y', 0, 90)),
   metodi: { piani: pianiZ(dim, [10, 60, 1], function (k) { return [poligono(q), striscia('x', Math.abs(k - 35) * 1.8, 45, 0, 90)]; }, 'C') } };
 })(),
 (function () { // prisma verticale a base quadrata ruotata e cilindro orizzontale (asse Y)
  var dim = [60, 90, 70], cx = 30, cy = 45, a = 30, q = [[cx - a, cy], [cx, cy - a], [cx + a, cy], [cx, cy + a]], r = 20, zc = 40;
  return { id: 'prismacil', nome: 'Prisma e cilindro', dim: dim, chiave: 'C', fonte: 'come nelle slide 3, p. 15–18', dati: 'Prisma verticale a base quadrata (diagonale 60 mm) alto 70 mm; cilindro orizzontale ⌀40 lungo 90 mm, asse a 40 mm dalla base.',
   due: [{ k: 'pv', art: 'il prisma', c: [cx, cy], a: a }, { k: 'co', art: 'il cilindro', asse: 'y', m: cx, z: zc, r: r }],
   solido: S.unione(S.prisma(q, 'z', 0, 70), S.cilindro([cx, 0, zc], Y, r, 90)),
   metodi: { piani: pianiZ(dim, [20, 60, 1], function (k) { return [poligono(q), striscia('x', cx - w(r, k - zc), cx + w(r, k - zc), 0, 90)]; }, 'C') } };
 })(),
 (function () { // prova in itinere febbraio 2025, esercizio 2: piramide a base quadrata 50, alta 90, cilindro ⌀36 lungo 60 con asse a 40 mm dalla base
  var dim = [50, 60, 90], cx = 25, cy = 30, r = 18, zc = 40; function a(z) { return 25 * (1 - z / 90); }
  var pir = S.inter(S.scatola(0, 5, 0, 50, 50, 90), semi([1, 0]), semi([-1, 0]), semi([0, 1]), semi([0, -1]));
  function semi(d) { var n = [-d[0], -d[1], -25 / 90]; return S.semispazio(n, n[0] * cx + n[1] * cy + n[2] * 90); }
  return { id: 'piramide', nome: 'Piramide e cilindro (prova 2025)', dim: dim, chiave: 'C', fonte: 'prova in itinere di febbraio 2025, esercizio 2', esame: true, dati: 'Piramide retta a base quadrata di lato 50 mm, alta 90 mm; cilindro ⌀36 lungo 60 mm, asse orizzontale a 40 mm dalla base, centrato sulla piramide.',
   due: [{ k: 'pir', art: 'la piramide', c: [cx, cy], l: 50, h: 90 }, { k: 'co', art: 'il cilindro', asse: 'y', m: cx, z: zc, r: r }],
   solido: S.unione(pir, S.cilindro([cx, 0, zc], Y, r, 60)),
   metodi: { piani: pianiZ(dim, [22, 58, 1], function (k) { return [poligono([[cx - a(k), cy - a(k)], [cx + a(k), cy - a(k)], [cx + a(k), cy + a(k)], [cx - a(k), cy + a(k)]]), striscia('x', cx - w(r, k - zc), cx + w(r, k - zc), 0, 60)]; }, 'C') } };
 })(),
 (function () { // matita (Esercitazione 4): prisma esagonale di lato 30 alto 50, cono raggio 30 con base a quota 30, alto 80
  var h3 = 30 * Math.sqrt(3) / 2, dim = [60, 2 * h3, 110], cx = 30, cy = h3, E = esagono(cx, cy, 30), rz = function (z) { return 30 * (110 - z) / 80; };
  return { id: 'matita', nome: 'Matita: cono e prisma esagonale', dim: dim, chiave: 'A', fonte: 'come nell\'Esercitazione 4, p. 17–27', dati: 'Prisma esagonale di lato 30 mm; cono di raggio 30 mm con la base a quota 30 e il vertice a quota 110.',
   due: [{ k: 'esa', art: 'il prisma esagonale', c: [cx, cy], l: 30, ap: h3 }, { k: 'cono', art: 'il cono', c: [cx, cy], r: 30, h: 80, z0: 30 }],
   solido: S.inter(S.prisma(E, 'z', 0, 120), S.unione(S.cono([cx, cy, 30], Z, 30, 0, 80), S.cilindro([cx, cy, 0], Z, 45, 30, { asse: null }))),
   metodi: { piani: pianiZ(dim, [30, 40.5, 0.5], function (k) { return [{ c: [cx, cy], r: rz(k) }, poligono(E)]; }),
    generatrici: generatrici([cx, cy, 110], [cx, cy, 30], 30, function (P) { var m = -1e9; for (var i = 0; i < 6; i++) { var t = PI / 6 + i * PI / 3; m = Math.max(m, (P[0] - cx) * Math.cos(t) + (P[1] - cy) * Math.sin(t) - h3); } return m; }, 'B', 'A', [0, 180, 5]) } };
 })(),
 (function () { // testa esagonale smussata: prisma con chiave 46, cono di smusso con semiapertura 60° (faccia superiore a quota 30)
  var ch = 23, l = ch * 2 / Math.sqrt(3), dim = [2 * l, 46, 30], cx = l, cy = ch, E = esagono(cx, cy, l), t30 = Math.tan(PI / 6), z0 = 30 + (ch - 1) * t30; // sul cono r = (z0 − z)/tan 30°; a quota 30 r = 22
  return { id: 'dado', nome: 'Testa di vite smussata', dim: dim, chiave: 'A', fonte: 'come nelle slide 3, p. 20 e nell\'Esercitazione 4, p. 28–30', dati: 'Prisma esagonale con chiave 46 mm, alto 30 mm; smusso conico a 30° che sulla faccia superiore lascia un cerchio ⌀44.',
   due: [{ k: 'esa', art: 'il prisma esagonale', c: [cx, cy], l: l, ap: ch }, { k: 'smu', art: 'il cono dello smusso', c: [cx, cy], r: ch - 1, z: 30 }],
   solido: S.inter(S.prisma(E, 'z', 0, 30), S.cono([cx, cy, z0 - 50], Z, 50 / t30, 0, 50, { asse: { c: [cx, cy, 0], a: Z, h: 30, r: l } })),
   metodi: { piani: pianiZ(dim, [30 + (ch - 1 - l) * t30, 30 - t30, 0.1], function (k) { return [{ c: [cx, cy], r: (z0 - k) / t30 }, poligono(E)]; }) } };
 })(),
 Object.assign({ id: 'conocil', nome: 'Cono e cilindro (il cilindro lo attraversa)' }, conoCil({ L: 80, rb: 30, h: 90, r: 20, z: 35, Rmax: raggioMax(20, 25), gen: [0, 90, 5], info: { fonte: 'come nell\'Esercitazione 3, p. 2–16', dati: 'Cono con base ⌀60, alto 90 mm; cilindro orizzontale ⌀40 lungo 80 mm, asse a 35 mm dalla base e incidente con quello del cono.' } })),
 Object.assign({ id: 'conopiccolo', nome: 'Cono e cilindro piccolo' }, conoCil({ L: 100, rb: 40, h: 70, r: 14, z: 25, Rmax: raggioMax(14, 40 * (1 - 11 / 70)), gen: [0, 30, 2], info: { fonte: 'come nelle slide 3, p. 33–35', dati: 'Cono con base ⌀80, alto 70 mm; cilindro orizzontale ⌀28 lungo 100 mm, asse a 25 mm dalla base e incidente con quello del cono.' } })),
 (function () { // cilindri ad assi incidenti
  var dim = [90, 50, 70], R = 25, r = 15, zc = 35;
  return { id: 'cilindri', nome: 'Due cilindri, assi incidenti', dim: dim, chiave: 'A', fonte: 'come nelle slide 3, p. 21–28', dati: 'Cilindro verticale ⌀50 alto 70 mm; cilindro orizzontale ⌀30 lungo 90 mm; assi perpendicolari e incidenti a 35 mm dalla base.',
   due: [{ k: 'cv', art: 'il cilindro verticale', c: [45, 25], r: R }, { k: 'co', art: 'il cilindro orizzontale', asse: 'x', m: 25, z: zc, r: r }],
   solido: S.unione(S.cilindro([45, 25, 0], Z, R, 70), S.cilindro([0, 25, zc], X, r, 90)),
   metodi: { piani: pianiZ(dim, [20, 50, 1], function (k) { return [{ c: [45, 25], r: R }, striscia('y', 25 - w(r, k - zc), 25 + w(r, k - zc), 0, 90)]; }),
    sfere: sfere(dim, [45, 25, zc], { a: DZ, r0: R, m: 0, h: [-35, 35] }, { a: DX, r0: r, m: 0, h: [-45, 45] }, [25, 29, 0.5]) } };
 })(),
 (function () { // cilindri ad assi sghembi
  var dim = [90, 50, 70], R = 25, r = 12, zc = 35, ye = 12;
  return { id: 'sghembi', nome: 'Due cilindri, assi sghembi', dim: dim, chiave: 'A', fonte: 'come nelle slide 3, p. 22–23', dati: 'Cilindro verticale ⌀50 alto 70 mm; cilindro orizzontale ⌀24 lungo 90 mm, asse a 35 mm dalla base e spostato di 13 mm verso chi guarda rispetto all\'asse verticale.',
   due: [{ k: 'cv', art: 'il cilindro verticale', c: [45, 25], r: R }, { k: 'co', art: 'il cilindro orizzontale', asse: 'x', m: ye, z: zc, r: r }],
   solido: S.unione(S.cilindro([45, 25, 0], Z, R, 70), S.cilindro([0, ye, zc], X, r, 90)),
   metodi: { piani: pianiZ(dim, [23, 47, 1], function (k) { return [{ c: [45, 25], r: R }, striscia('y', ye - w(r, k - zc), ye + w(r, k - zc), 0, 90)]; }) } };
 })(),
 (function () { // Tavola 3: semicono forato da un cilindro inclinato di 30°
  var dim = [30, 60, 70], c = Math.cos(PI / 6), s = 0.5, P0 = [0, 30, 25], r = 12.5;
  return { id: 'semicono', nome: 'Semicono forato a 30° (tavola 3)', dim: dim, chiave: 'C', fonte: 'tavola 3, Esercitazione 3, p. 20', foro: true, dati: 'Metà destra di un cono con base ⌀60, alto 70 mm, tagliato dal piano dell\'asse; foro passante ⌀25 con asse inclinato di 30° sull\'orizzontale, che passa per il punto dell\'asse a 25 mm dalla base.',
   due: [{ k: 'cono', art: 'il cono', c: [0, 30], r: 30, h: 70, z0: 0 }, { k: 'foro', art: 'il foro', r: r }],
   solido: S.meno(S.inter(S.cono([0, 30, 0], Z, 30, 0, 70), S.scatola(0, -5, -5, 40, 70, 80)), S.cilindro([-20 * c, 30, 25 - 20 * s], [c, 0, s], r, 80, { asse: { c: [-8 * c, 30, 25 - 8 * s], a: [c, 0, s], h: 36, r: r } })),
   metodi: { sfere: Object.assign(sfere(dim, P0, { a: DZ, r0: 45 * 3 / 7, m: 3 / 7, h: [-25, 45] }, { a: [c, s], r0: r, m: 0, h: [0, 60] }, [17.75, 23, 0.25], function (P) { return P[0] >= -1e-6; }), { riporta: 'C' }) } };
 })(),
 (function () { // prova in itinere 2023, esercizio 1: quarto di sfera SR55, foro ⌀50 a 45° per il centro
  var R = 55, r = 25, dim = [55, 110, 55], q = Math.SQRT1_2;
  return { id: 'sfera', nome: 'Quarto di sfera forato (prova 2023)', dim: dim, chiave: 'C', fonte: 'prova in itinere 2023, esercizio 1', esame: true, foro: true, dati: 'Quarto di sfera SR55 (faccia piana verticale a destra, faccia piana orizzontale sotto); foro passante ⌀50 con asse a 45° che passa per il centro della sfera.',
   due: [{ k: 'sfe', art: 'la sfera', y: 55, r: R }, { k: 'foro', art: 'il foro', y: 55, r: r }],
   solido: S.meno(S.inter(S.sfera([55, 55, 0], R), S.scatola(-5, -5, 0, 60, 120, 60)), S.cilindro([55 + 40 * q, 55, -40 * q], [-q, 0, q], r, 120, { asse: { c: [55 + 8 * q, 55, -8 * q], a: [-q, 0, q], h: 70, r: r } })),
   metodi: { frontali: { nome: 'Piani paralleli al frontale', etichetta: 'Distanza dal davanti', par: [30, 80, 1], leggi: 'A', riporta: 'C', sez: function (k) {
      var d = w(r, k - 55), C = { c: [55, 0], r: w(R, k - 55) }, L = [1, -1].map(function (s) { var p = [55 + s * d * q, s * d * q]; return [p, [p[0] - 80 * q, p[1] + 80 * q]]; }); return [C, { s: L }, { s: [[[55, 0], [55, C.r]], [[55 - C.r, 0], [55, 0]]] }]; },
     punti: function (k) { var s = this.sez(k), box = function (p) { return p[0] <= 55 + 1e-6 && p[1] >= -1e-6; }; return unici(incrocia(s[0], s[1]).concat(incrocia(s[1], s[2])).filter(box)).map(function (p) { return [p[0], k, p[1]]; }); },
     ausiliari: function (k) { var s = this.sez(k), o = { A: [{ c: s[0].c, r: s[0].r }], B: [{ s: [-6, k, 61, k], traccia: true }], C: [{ s: [-k, -6, -k, 61], traccia: true }] }; s[1].s.forEach(function (t) { o.A.push({ s: [t[0][0], t[0][1], t[1][0], t[1][1]] }); }); return o; } } } };
 })(),
 (function () { // raccordo tra base rettangolare e cilindro: 90 × 50 × 15, ⌀40, R25; il motore non ha il toro, quindi le viste si calcolano qui
  var dim = [90, 50, 60], rho = function (z) { return z <= 15 ? 45 : z >= 40 ? 20 : 45 - w(25, z - 40); }, xs = w(45, 25), curva = [], i;
  for (i = -60; i <= 60; i++) { var x = xs * i / 60, ro = Math.hypot(x, 25), z = 40 - w(25, 45 - ro); curva.push([45 + x, z]); }
  function l(a, b, c, d, t) { return { a: [a, b], b: [c, d], tipo: t || 'v' }; }
  var a45 = Math.acos(20 / 25); // sul fianco il raccordo comincia a quota 25: (45 − 25)/25
  var V = {
   A: { linee: [l(0, 0, 90, 0), l(0, 0, 0, 15), l(90, 0, 90, 15), l(0, 15, 45 - xs, 15), l(45 + xs, 15, 90, 15), l(25, 40, 25, 60), l(65, 40, 65, 60), l(25, 60, 65, 60)], archi: [{ c: [0, 40], r: 25, a0: -PI / 2, a1: 0, tipo: 'v' }, { c: [90, 40], r: 25, a0: PI, a1: 1.5 * PI, tipo: 'v' }], curve: [{ p: curva, tipo: 'v' }], assi: [l(45, -3, 45, 63, 'a')] },
   B: { linee: [l(0, 0, 90, 0), l(90, 0, 90, 50), l(90, 50, 0, 50), l(0, 50, 0, 0)], archi: [{ c: [45, 25], r: 20, a0: 0, a1: 2 * PI, intero: true, tipo: 'v' }], curve: [], assi: [l(22, 25, 68, 25, 'a'), l(45, 2, 45, 48, 'a')] },
   C: { linee: [l(-50, 0, 0, 0), l(-50, 0, -50, 25), l(0, 0, 0, 25), l(-50, 15, 0, 15), l(-45, 40, -45, 60), l(-5, 40, -5, 60), l(-45, 60, -5, 60)], archi: [{ c: [-70, 40], r: 25, a0: -a45, a1: 0, tipo: 'v' }, { c: [20, 40], r: 25, a0: PI, a1: PI + a45, tipo: 'v' }], curve: [], assi: [l(-25, -3, -25, 63, 'a')] }
  };
  V.A.box = [0, 0, 90, 60]; V.B.box = [0, 0, 90, 50]; V.C.box = [-50, 0, 0, 60];
  return { id: 'raccordo', nome: 'Raccordo tra base e cilindro', dim: dim, chiave: 'A', fonte: 'come nell\'Esercitazione 4, p. 2–16', viste: V, rho: rho, due: [{ k: 'fac', art: 'la base', c: [45, 25], d: 25 }, { k: 'rac', art: 'il raccordo', c: [45, 25], r: 25, R: 45, z: 40 }], dati: 'Base 90 × 50 × 15 mm; cilindro ⌀40 al centro, altezza totale 60 mm; raccordo R25 tra la base e il cilindro.',
   metodi: { piani: pianiZ(dim, [15, 25, 0.5], function (k) { return [{ c: [45, 25], r: rho(k) }, { s: [[[0, 0], [90, 0]], [[0, 50], [90, 50]]] }]; }) } };
 })()
];
/* punti notevoli: metodo, valore del parametro, perché conta. I valori vengono dalle misure del caso */
function zero(f, a, b) { var s = f(a); for (var i = 0; i < 60; i++) { var m = (a + b) / 2; if ((f(m) < 0) === (s < 0)) a = m; else b = m; } return (a + b) / 2; }
function spig(z) { return 25 * (1 - z / 90) - w(18, z - 40); }
var NOTEVOLI = {
 prismi: [['piani', 35 - 25 / 1.8 * 1.4, 'spigolo del prisma verticale rivolto verso chi guarda'], ['piani', 35 + 10 / 1.8, 'spigolo sinistro del prisma verticale: vertice della spezzata'], ['piani', 35 - 10 / 1.8, 'spigolo sinistro, vertice in basso'], ['piani', 35 + 25 / 1.8 * 1.4, 'spigolo verso chi guarda, in alto']],
 prismacil: [['piani', 20, 'generatrice più bassa del cilindro: qui tocca gli spigoli del prisma'], ['piani', 40, 'piano dell\'asse: punti più interni della curva'], ['piani', 60, 'generatrice più alta']],
 piramide: [['piani', 58, 'generatrice più alta del cilindro'], ['piani', zero(spig, 45, 58), 'spigoli della piramide, in alto'], ['piani', zero(spig, 22, 40), 'spigoli della piramide, in basso'], ['piani', 22, 'generatrice più bassa']],
 matita: [['piani', 30, 'spigoli del prisma: punti più bassi'], ['piani', 110 - 80 * Math.sqrt(3) / 2, 'cerchio tangente ai lati dell\'esagono: punti più alti']],
 dado: [['piani', 30 + (22 - 46 / Math.sqrt(3)) * Math.tan(PI / 6), 'spigoli del prisma: punti più bassi'], ['piani', 30 - Math.tan(PI / 6), 'cerchio tangente ai lati dell\'esagono: punti più alti']],
 conocil: [['piani', 55, 'generatrice più alta del cilindro'], ['piani', 15, 'generatrice più bassa del cilindro'], ['sfere', 20, 'sfera limite inferiore, tangente al cilindro: vertici delle due curve']],
 conopiccolo: [['piani', 39, 'generatrice più alta del cilindro'], ['piani', 11, 'generatrice più bassa del cilindro'], ['sfere', 40 * 45 / Math.hypot(70, 40), 'sfera limite inferiore, tangente al cono: punti più vicini all\'asse del cono']],
 cilindri: [['piani', 50, 'generatrice più alta del cilindro orizzontale'], ['piani', 35, 'piano dell\'asse: punti più interni della curva'], ['sfere', 25, 'sfera limite inferiore, tangente al cilindro grande'], ['piani', 20, 'generatrice più bassa']],
 sghembi: [['piani', 47, 'generatrice più alta del cilindro orizzontale'], ['piani', 35, 'piano dell\'asse: qui i due cilindri sono tangenti'], ['piani', 23, 'generatrice più bassa']],
 semicono: [['sfere', 45 * 3 / Math.hypot(7, 3), 'sfera limite inferiore, tangente al cono']],
 sfera: [['frontali', 30, 'generatrice del foro più vicina a chi guarda'], ['frontali', 55, 'piano dell\'asse: punto più alto e punto più basso'], ['frontali', 80, 'generatrice del foro più lontana']],
 raccordo: [['piani', 15, 'fine del raccordo sulla base: punti estremi'], ['piani', 25, 'cerchio tangente alla faccia: punto più alto']]
};
CASI.forEach(function (c) { c.notevoli = NOTEVOLI[c.id]; });
var memo = {};
function vista(c, v) { if (c.viste) return c.viste[v]; var k = c.id + v; return memo[k] || (memo[k] = S.vista(c.solido, v)); }
function trova(id) { return CASI.filter(function (c) { return c.id === id; })[0]; }
/* metodo che descrive tutta la curva e i suoi punti fitti */
function principale(c) { return c.metodi.piani || c.metodi.frontali || c.metodi.sfere; }
function fitti(c, n) { var m = principale(c), o = []; n = n || 300; for (var i = 0; i <= n; i++) o = o.concat(m.punti(m.par[0] + (m.par[1] - m.par[0]) * i / n)); return o; }
/* la linea retta l della vista v appartiene alla curva d'intersezione? (cinque punti della linea tutti vicini a punti della curva) */
function diCurva(c, v, l, F) { F = F || fitti(c, 600).map(function (P) { return pr(v, P); }); return [0.1, 0.3, 0.5, 0.7, 0.9].every(function (t) { var p = [l.a[0] + t * (l.b[0] - l.a[0]), l.a[1] + t * (l.b[1] - l.a[1])]; return F.some(function (q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.25; }); }); }

/* ================= casi con misure sempre nuove (per il Tavolo da disegno) ================= */
/* cilindro verticale (raggio R, alto H) e cilindro orizzontale lungo X (raggio r, lungo L, asse a quota z, spostato di e verso chi guarda) */
function cilCil(o) {
 var cx = o.L / 2, cy = Math.max(o.R, o.e + o.r), ye = cy - o.e, dim = [o.L, cy + Math.max(o.R, o.r - o.e), o.H];
 return { id: ['cc', o.R, o.r, o.L, o.H, o.z, o.e].join('-'), nome: o.e ? 'Due cilindri, assi sghembi' : 'Due cilindri, assi incidenti', dim: dim, chiave: 'A', fonte: 'misure a caso',
  dati: 'Cilindro verticale ⌀' + 2 * o.R + ' alto ' + o.H + ' mm; cilindro orizzontale ⌀' + 2 * o.r + ' lungo ' + o.L + ' mm, asse a ' + o.z + ' mm dalla base' + (o.e ? ' e spostato di ' + o.e + ' mm verso chi guarda rispetto all\'asse verticale.' : ', incidente con quello verticale.'),
  due: [{ k: 'cv', art: 'il cilindro verticale', c: [cx, cy], r: o.R }, { k: 'co', art: 'il cilindro orizzontale', asse: 'x', m: ye, z: o.z, r: o.r }],
  solido: S.unione(S.cilindro([cx, cy, 0], Z, o.R, o.H), S.cilindro([0, ye, o.z], X, o.r, o.L)),
  metodi: { piani: pianiZ(dim, [o.z - o.r, o.z + o.r, 1], function (k) { return [{ c: [cx, cy], r: o.R }, striscia('y', ye - w(o.r, k - o.z), ye + w(o.r, k - o.z), 0, o.L)]; }) } };
}
/* prisma verticale a base quadrata girata di 45° (mezza diagonale a, alto H) e cilindro lungo Y (raggio r, lungo L, asse a quota z) */
function prismaCil(o) {
 var cx = o.a, cy = o.L / 2, q = [[0, cy], [cx, cy - o.a], [2 * o.a, cy], [cx, cy + o.a]], dim = [2 * o.a, o.L, o.H];
 return { id: ['pc', o.a, o.r, o.L, o.H, o.z].join('-'), nome: 'Prisma e cilindro', dim: dim, chiave: 'C', fonte: 'misure a caso', dati: 'Prisma verticale a base quadrata (diagonale ' + 2 * o.a + ' mm, uno spigolo verso chi guarda) alto ' + o.H + ' mm; cilindro orizzontale ⌀' + 2 * o.r + ' lungo ' + o.L + ' mm, asse a ' + o.z + ' mm dalla base.',
  due: [{ k: 'pv', art: 'il prisma', c: [cx, cy], a: o.a }, { k: 'co', art: 'il cilindro', asse: 'y', m: cx, z: o.z, r: o.r }],
  solido: S.unione(S.prisma(q, 'z', 0, o.H), S.cilindro([cx, 0, o.z], Y, o.r, o.L)),
  metodi: { piani: pianiZ(dim, [o.z - o.r, o.z + o.r, 1], function (k) { return [poligono(q), striscia('x', cx - w(o.r, k - o.z), cx + w(o.r, k - o.z), 0, o.L)]; }, 'C') } };
}
/* livello 1: prisma o cilindri incidenti; 2: cono o cilindri sghembi; 3: cilindri che si mordono solo in parte, cono con cilindro grande. cas() dà numeri fra 0 e 1 */
function genera(liv, cas) {
 cas = cas || Math.random; function r(a, b, p) { p = p || 1; return p * (a + Math.floor(cas() * (b - a + 1))); }
 var R, q, z, H, L, a; if (liv === 1 && cas() < 0.4) { a = r(5, 7, 5); q = r(2, Math.floor(a * 0.7 / 5), 5); H = r(12, 16, 5); return prismaCil({ a: a, r: q, L: 2 * a + r(3, 6, 10), H: H, z: r(Math.ceil((q + 10) / 5), Math.floor((H - q - 10) / 5), 5) }); }
 if (liv === 2 && cas() < 0.55) { // cono e cilindro: il cilindro esce dai fianchi del cono, sotto la punta
  do { R = r(6, 9, 5); H = r(12, 18, 5); q = r(2, 4, 5); z = r(4, 9, 5); } while (z - q < 5 || R * (1 - (z + q) / H) < 4 || q > R * (1 - z / H) * 0.95); L = 2 * R + r(2, 4, 10);
  return Object.assign({ id: ['co', R, H, q, L, z].join('-'), nome: 'Cono e cilindro' }, conoCil({ L: L, rb: R, h: H, r: q, z: z, Rmax: Math.hypot(q, R), info: { fonte: 'misure a caso', dati: 'Cono con base ⌀' + 2 * R + ', alto ' + H + ' mm; cilindro orizzontale ⌀' + 2 * q + ' lungo ' + L + ' mm, asse a ' + z + ' mm dalla base e incidente con quello del cono.' } }));
 }
 R = r(4, 6, 5); q = liv === 3 ? r(3, Math.floor(R / 5), 5) : r(2, Math.floor((R - 5) / 5), 5); H = 2 * q + r(5, 8, 5); L = 2 * R + r(3, 5, 10); z = q + 5 * Math.round((H - 2 * q) / 10);
 return cilCil({ R: R, r: q, L: L, H: H, z: z, e: liv === 1 ? 0 : liv === 2 ? 5 * Math.max(1, Math.floor((R - q) / 5) - (cas() < 0.5 ? 1 : 0)) : R - q + 5 }); // livello 3: e > R − r, resta una curva sola
}

g.DisCasi = { CASI: CASI, genera: genera, cilCil: cilCil, prismaCil: prismaCil, trova: trova, vista: vista, pr: pr, principale: principale, fitti: fitti, diCurva: diCurva, incrocia: incrocia, w: w };
if (typeof module !== 'undefined') module.exports = g.DisCasi;
})(typeof window !== 'undefined' ? window : globalThis);
