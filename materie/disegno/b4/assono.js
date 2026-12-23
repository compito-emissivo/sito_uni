/* Disegno tecnico · Blocco 4: proiezioni assonometriche (DisAssono) e pezzi delle tavole.
 * Una proiezione è { l, r, u, scala } come le viste di DisSolidi: il punto X va in (r·X, u·X). Nelle assonometrie ortogonali r e u sono
 * perpendicolari a l; in quelle oblique no, ma l resta la direzione dello sguardo, quindi il motore calcola bene visibilità e contorni.
 * Assi del pezzo: X verso destra, Y verso il fondo, Z in alto. L'isometrica guarda da davanti a destra, la cavaliera ha Y a 45° in alto a destra. */
(function (g) {
'use strict';
var S = g.DisSolidi || (typeof require !== 'undefined' ? require('../core/solidi.js') : null), P = g.DisPezzi || (typeof require !== 'undefined' ? require('../core/pezzi.js') : null), M = S._vec, PI = Math.PI, q = Math.SQRT1_2;
function obliqua(ax, ay, az, nome) { // immagini dei tre versori
 var r = [ax[0], ay[0], az[0]], u = [ax[1], ay[1], az[1]], l = M.unit(M.cross(r, u)); if (l[1] < 0) l = M.mul(-1, l); return { l: l, r: r, u: u, nome: nome }; }
var PROI = {
 iso: Object.assign(S.isometrica(1), { nome: 'assonometria isometrica' }),
 cav: obliqua([1, 0], [0.5 * q, 0.5 * q], [0, 1], 'assonometria cavaliera (Y ridotto a metà)'),
 cavs: obliqua([1, 0], [q, q], [0, 1], 'assonometria cavaliera speciale (rapporti 1:1:1)')
};
function pr(V, X) { var k = V.scala || 1; return [k * M.dot(X, V.r), k * M.dot(X, V.u)]; }
/* rapporti di riduzione e angoli tra gli assi disegnati di un'assonometria ortogonale di sguardo l (versore) */
function rapporti(l) { return l.map(function (c) { return Math.sqrt(Math.max(0, 1 - c * c)); }); }
function angoli(V) { var a = [0, 1, 2].map(function (i) { var e = [0, 0, 0]; e[i] = 1; return pr(V, e); }); function an(p, s) { return Math.acos(Math.max(-1, Math.min(1, (p[0] * s[0] + p[1] * s[1]) / Math.hypot(p[0], p[1]) / Math.hypot(s[0], s[1])))) * 180 / PI; } return { xy: an(a[0], a[1]), yz: an(a[1], a[2]), xz: an(a[0], a[2]) }; }
/* ellisse che rappresenta un cerchio di raggio 1 perpendicolare all'asse i: semiassi e inclinazione del maggiore (gradi) */
function ellisse(V, i) { var j = (i + 1) % 3, k = (i + 2) % 3, e = [0, 0, 0], f = [0, 0, 0]; e[j] = 1; f[k] = 1; var a = pr(V, e), b = pr(V, f), t = 0.5 * Math.atan2(2 * (a[0] * b[0] + a[1] * b[1]), a[0] * a[0] + a[1] * a[1] - b[0] * b[0] - b[1] * b[1]), A = [a[0] * Math.cos(t) + b[0] * Math.sin(t), a[1] * Math.cos(t) + b[1] * Math.sin(t)], B = [-a[0] * Math.sin(t) + b[0] * Math.cos(t), -a[1] * Math.sin(t) + b[1] * Math.cos(t)]; var x = Math.hypot(A[0], A[1]), y = Math.hypot(B[0], B[1]); if (y > x) { var z = A; A = B; B = z; } var g0 = Math.atan2(A[1], A[0]) * 180 / PI; if (g0 <= -90) g0 += 180; if (g0 > 90) g0 -= 180; return { a: Math.max(x, y), b: Math.min(x, y), ang: g0 }; }
/* ovale a quattro centri nel rombo di lato D (angolo acuto 60°), con il centro in (0, 0) e la diagonale maggiore orizzontale */
function ovale(D) { var s = Math.sqrt(3); return { medi: [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(function (k) { return [k[0] * D * s / 4, k[1] * D / 4]; }), grandi: [[0, D / 2], [0, -D / 2]], piccoli: [[D * s / 6, 0], [-D * s / 6, 0]], R: D * s / 2, r: D / (2 * s), vertici: [[D * s / 2, 0], [0, D / 2], [-D * s / 2, 0], [0, -D / 2]] }; }

/* ================= specchio di un solido rispetto al piano x = W/2 (i = 0) o y = D/2 (i = 1) ================= */
function specchia(s, i, W) {
 if (s.figli) { var f = s.figli.map(function (x) { return specchia(x, i, W); }); return S[{ u: 'unione', m: 'meno', i: 'inter' }[s.tipo]].apply(null, f); }
 function m(X) { X = X.slice(); X[i] = W - X[i]; return X; } function v(a) { a = a.slice(); a[i] = -a[i]; return a; }
 var o = Object.assign({}, s); o.sup = s.sup.map(function (T) { return T.t === 'P' ? { t: 'P', n: v(T.n), d: T.d - T.n[i] * W } : Object.assign({}, T, { c: m(T.c), e: undefined }, T.a ? { a: v(T.a) } : {}); });
 o.dentro = function (X) { return s.dentro(m(X)); }; var a = m(s.box[0]), b = m(s.box[1]); o.box = [a.map(function (x, k) { return Math.min(x, b[k]); }), a.map(function (x, k) { return Math.max(x, b[k]); })]; if (s.asse) o.asse = Object.assign({}, s.asse, { c: m(s.asse.c), a: v(s.asse.a) }); return o;
}

/* ================= pezzi delle tavole ================= */
var X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], b = S.scatola, u = S.unione, me = S.meno;
function cz(x, y, z, r, h) { return S.cilindro([x, y, z], Z, r, h); }
var PEZZI = [
 { id: 'ponte', nome: 'Ponte con finestra', dim: [120, 100, 50], fonte: 'come l\'esercizio 2 delle slide 4, p. 56', dati: 'Due testate larghe 15 mm agli estremi di una lunghezza di 120 mm. Profilo delle testate, visto di fianco: base 100, fianchi verticali fino a 20, poi inclinati fino a una sommità larga 50 a quota 50, con una cava centrale 40 × 20 in basso. Le testate sono unite da due longheroni 30 × 20 (larghezza × altezza), a filo dei fianchi.',
  fa: function () { var prof = [[0, 0], [30, 0], [30, 20], [70, 20], [70, 0], [100, 0], [100, 20], [75, 50], [25, 50], [0, 20]]; return u(S.prisma(prof, 'x', 0, 15), S.prisma(prof, 'x', 105, 120), b(10, 0, 0, 100, 30, 20), b(10, 70, 0, 100, 30, 20)); } },
 { id: 'piastraasola', nome: 'Piastra con asola e sponda a L', dim: [140, 80, 45], fonte: 'come l\'esercizio 1 delle slide 4, p. 52', dati: 'Piastra 140 × 80 × 15 mm, con i due spigoli di destra smussati 20 × 20. Asola passante larga 40, centri a 50 e 90 mm da sinistra, a metà profondità. Sul lato posteriore e su quello sinistro una sponda a L spessa 12 mm e alta 30 sopra la piastra: 60 mm lungo il lato posteriore, 50 lungo quello sinistro.',
  fa: function () { return me(u(S.prisma([[0, 0], [120, 0], [140, 20], [140, 60], [120, 80], [0, 80]], 'z', 0, 15), b(0, 68, 15, 60, 12, 30), b(0, 30, 15, 12, 50, 30)), b(50, 20, -1, 40, 40, 17), cz(50, 40, -1, 20, 17), cz(90, 40, -1, 20, 17)); } },
 { id: 'mensola', nome: 'Mensola nervata (tavola 4, isometrica)', dim: [60, 90, 110], fonte: 'tavola 4, Esercitazione 4, p. 42', dati: 'Parete verticale 90 × 110 mm e base 60 × 90 mm, spesse 12. Due nervature triangolari spesse 12 a filo dei fianchi, dalla cima della parete al bordo della base. Nella parete un\'asola larga 16, al centro, con i centri a 20 e 70 mm dalla cima. Nella base due fori ⌀15 a 24 mm dal bordo libero, a 27 e 63 mm dal davanti.',
  fa: function () { var t = [[12, 12], [60, 12], [12, 110]]; return me(u(b(0, 0, 0, 12, 90, 110), b(0, 0, 0, 60, 90, 12), S.prisma(t, 'y', 0, 12), S.prisma(t, 'y', 78, 90)), b(-1, 37, 40, 14, 16, 50), S.cilindro([-1, 45, 40], X, 8, 14), S.cilindro([-1, 45, 90], X, 8, 14), cz(36, 27, -1, 7.5, 14), cz(36, 63, -1, 7.5, 14)); } },
 { id: 'boccola', nome: 'Boccola esagonale (tavola 4, cavaliera)', dim: [80 / Math.sqrt(3), 40, 80], fonte: 'tavola 4, Esercitazione 4, p. 42', dati: 'Dal basso: cilindro ⌀36 alto 25, esagono con chiave 40 alto 15 (due facce parallele al piano di fronte), cilindro ⌀30 fino all\'altezza totale di 80 mm. Foro assiale ⌀20, che nei 25 mm in basso si allarga a cono fino a ⌀30.',
  fa: function () { var L = 40 / Math.sqrt(3), E = []; for (var i = 0; i < 6; i++) E.push([L + L * Math.cos(i * PI / 3), 20 + L * Math.sin(i * PI / 3)]); return me(u(cz(L, 20, 0, 18, 26), S.prisma(E, 'z', 25, 40), cz(L, 20, 39, 15, 41)), S.cono([L, 20, 0], Z, 15, 10, 25), cz(L, 20, 24, 10, 57), S.cilindro([L, 20, -1], Z, 15, 1)); } },
 { id: 'leva', nome: 'Leva (prova 2025, cavaliera)', dim: [190, 60, 50], fonte: 'prova in itinere di febbraio 2025, esercizio 1', esame: true, dati: 'Mozzo ⌀60 alto 50 mm con foro ⌀35 e cava per linguetta larga 10, che porta la misura del foro a 40 mm. Braccio alto 20 mm, tangente al mozzo e all\'estremità R20, con interasse 140 mm. Foro ⌀20 nell\'estremità.',
  fa: function () { var c = 10 / 140, s = Math.sqrt(1 - c * c), H = [[30 + 30 * c, 30 - 30 * s], [170 + 20 * c, 30 - 20 * s], [170 + 20 * c, 30 + 20 * s], [30 + 30 * c, 30 + 30 * s]]; return me(u(S.prisma(H, 'z', 0, 20), cz(30, 30, 0, 30, 50), cz(170, 30, 0, 20, 20)), cz(30, 30, -1, 17.5, 52), b(30, 25, -1, 22.5, 10, 52), cz(170, 30, -1, 10, 22)); } }
];
PEZZI.forEach(function (p) { var c = null; Object.defineProperty(p, 'solido', { enumerable: true, get: function () { return c || (c = p.fa()); } }); });
function trova(id) { return PEZZI.filter(function (p) { return p.id === id; })[0] || P.trova(id); }

g.DisAssono = { PROI: PROI, pr: pr, obliqua: obliqua, rapporti: rapporti, angoli: angoli, ellisse: ellisse, ovale: ovale, specchia: specchia, PEZZI: PEZZI, trova: trova };
if (typeof module !== 'undefined') module.exports = g.DisAssono;
})(typeof window !== 'undefined' ? window : globalThis);
