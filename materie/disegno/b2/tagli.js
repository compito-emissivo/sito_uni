/* Disegno tecnico · solidi tagliati da un piano perpendicolare a π₂ (DisTagli), per i laboratori del Blocco 2: calcolo esatto delle sezioni, disegno
 * sul foglio di Monge e figura nello spazio.
 *  solido(d), tagliato(d, pl)   pezzi per il motore; d = descrizione del solido (sotto), pl = piano { Q: [u, z], al }
 *  sezione(d, pl)               poligono [[s, y], ...] sul piano: s lungo la traccia da Q, y = distanza da π₂; null = il piano non lo incontra
 *  curva(d, pl)                 che curva è: { id, nome, lati }
 *  disegnaSezione(...)          le tre viste con la sezione e le tracce (SVG)
 *  spazio(cv, dati, opz)        il solido davanti ai tre piani di proiezione, con velo del piano di taglio, linee e punti (vedi più sotto)
 * Coordinate delle slide: x a sinistra, y verso chi guarda, z in alto. Prove: tests/atlante_disegno_b2_test.js e tests/lab_taglia_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), F = g.DisFoglio || req('../core/foglio.js'), D = g.DisMonge || req('../b1/monge.js'), U = g.FisUI || req('../../fisica/core/ui.js'), N = g.FisNum || req('../../fisica/core/num.js');
var V = S._vec, PI = Math.PI, GR = PI / 180, ROSSO = '#c92a2a', BLU = '#1c62d1';
function f1(x) { var a = Math.abs(x), k = a >= 999.95 ? 1 : a >= 99.995 ? 10 : 100; return N.fmt(Math.round(x * k + 1e-9) / k, 6); } // due decimali, meno per i numeri grandi

/* ================= solidi =================
 * { k: 'poly', base: [[x, y], ...], apice: [x, y] | null, h } con la base su π1; { k: 'cil' | 'cono', c: [x, y], r, h }; { k: 'sfera', c: [x, y], r, z0 } */
function regolare(n, cx, cy, r, a0) { return Array.from({ length: n }, function (_, i) { var a = (a0 || 0) + i * 2 * PI / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }); }
function vertici(d) { var b = d.base.map(function (p) { return [p[0], p[1], 0]; }); return b.concat(d.apice ? [[d.apice[0], d.apice[1], d.h]] : d.base.map(function (p) { return [p[0], p[1], d.h]; })); }
function spigoli(d) { var n = d.base.length, E = []; for (var i = 0; i < n; i++) { E.push([i, (i + 1) % n]); if (d.apice) E.push([i, n]); else E.push([n + i, n + (i + 1) % n], [i, n + i]); } return E; }
/* piramide con la base di vertici P (motore, piano qualunque) e vertice W: prisma largo ∩ semispazi delle facce */
function piramide(P, W, contenitore) {
 var c = V.mul(1 / (P.length + 1), P.reduce(V.add, W)), o = S.inter.apply(null, [contenitore].concat(P.map(function (A, i) { var n = V.unit(V.cross(V.sub(P[(i + 1) % P.length], A), V.sub(W, A))); if (V.dot(n, V.sub(c, A)) < 0) n = V.mul(-1, n); return S.semispazio(n, V.dot(n, A)); })));
 o.box = [Math.min, Math.max].map(function (f) { return [0, 1, 2].map(function (i) { return f.apply(null, P.concat([W]).map(function (X) { return X[i]; })); }); }); return o; // misure vere al posto di quelle del contenitore: servono a inquadrarla
}
function solido(d) {
 if (d.k === 'cil') return S.cilindro([-d.c[0], -d.c[1], 0], [0, 0, 1], d.r, d.h); if (d.k === 'cono') return S.cono([-d.c[0], -d.c[1], 0], [0, 0, 1], d.r, 0, d.h);
 if (d.k === 'sfera') return S.sfera([-d.c[0], -d.c[1], d.z0], d.r); var b = d.base.map(function (p) { return [-p[0], -p[1]]; }); if (!d.apice) return S.prisma(b, 'z', 0, d.h);
 var m = [0, 1].map(function (i) { return b.reduce(function (s, p) { return s + p[i]; }, 0) / b.length; }), R = 2 * Math.max.apply(null, b.map(function (p) { return Math.hypot(p[0] - m[0], p[1] - m[1]); })) + 20;
 return piramide(b.map(function (p) { return [p[0], p[1], 0]; }), [-d.apice[0], -d.apice[1], d.h], S.scatola(m[0] - R, m[1] - R, 0, 2 * R, 2 * R, d.h + 10));
}
/* solido senza la parte sopra il piano (con α = 90°: senza la parte a sinistra); liscio = faccia tagliata senza tratteggio */
function tagliato(d, pl, liscio) { var n = [-Math.sin(pl.al), 0, Math.cos(pl.al)], t = S.semispazio(n, n[0] * pl.Q[0] + n[2] * pl.Q[1]); if (!liscio) t.sup[0].taglio = true; return S.meno(solido(d), t); }
/* quadrato della semilarghezza (lungo y) del solido di rotazione nel punto (u, z) della vista di fronte */
function semi2(d, u, z) { var e = u + d.c[0], r = d.k === 'cil' ? d.r : d.k === 'cono' ? d.r * (1 - z / d.h) : 0; return d.k === 'sfera' ? d.r * d.r - e * e - (z - d.z0) * (z - d.z0) : r * r - e * e; }
function raggio(d, z) { return d.k === 'cil' ? d.r : d.k === 'cono' ? d.r * (1 - z / d.h) : Math.sqrt(Math.max(0, d.r * d.r - (z - d.z0) * (z - d.z0))); }
/* tratto [s0, s1] della traccia dentro il contorno della vista di fronte (solidi di rotazione) */
function corda(d, pl) {
 var c = Math.cos(pl.al), k = Math.sin(pl.al), e = pl.Q[0] + d.c[0], z = pl.Q[1], a = -1e9, b = 1e9;
 if (d.k === 'sfera') { var m = -(e * c + (z - d.z0) * k), q = d.r * d.r - (e * e + (z - d.z0) * (z - d.z0) - m * m); return q > 1e-6 ? [m - Math.sqrt(q), m + Math.sqrt(q)] : null; }
 function sotto(A, B) { if (Math.abs(A) < 1e-12) { if (B < -1e-9) b = -1e9; return; } if (A > 0) b = Math.min(b, B / A); else a = Math.max(a, B / A); } // A·s ≤ B
 sotto(-k, z); if (d.k === 'cil') { sotto(k, d.h - z); sotto(c, d.r - e); sotto(-c, d.r + e); } else { var t = d.r / d.h; sotto(c + t * k, d.r - e - t * z); sotto(-c + t * k, d.r + e - t * z); }
 return b - a > 1e-6 ? [a, b] : null;
}
/* contorno convesso di punti [s, y] (senza doppioni né punti allineati) */
function involucro(p) {
 p = p.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
 function meta(q) { var o = []; q.forEach(function (x) { if (o.length && Math.hypot(x[0] - o[o.length - 1][0], x[1] - o[o.length - 1][1]) < 1e-6) return; while (o.length > 1 && cr(o[o.length - 2], o[o.length - 1], x) < 1e-6) o.pop(); o.push(x); }); o.pop(); return o; } return meta(p).concat(meta(p.slice().reverse()));
}
/* sezione: poligono di punti [s, y] sul piano (s lungo la traccia da Q, y = distanza da π2), oppure null */
function sezione(d, pl) {
 if (d.k === 'poly') {
  var W = vertici(d), o = [], c = Math.cos(pl.al), k = Math.sin(pl.al), q = W.map(function (P) { var u = -P[0] - pl.Q[0], z = P[2] - pl.Q[1]; return [u * c + z * k, P[1], -u * k + z * c]; });
  spigoli(d).forEach(function (e) { var a = q[e[0]], b = q[e[1]]; if (Math.abs(a[2]) < 1e-9) o.push([a[0], a[1]]); if (Math.abs(b[2]) < 1e-9) o.push([b[0], b[1]]); if (a[2] * b[2] < -1e-15) { var t = a[2] / (a[2] - b[2]); o.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } }); o = o.length > 2 ? involucro(o) : []; return o.length > 2 ? o : null;
 }
 var I = corda(d, pl); if (!I) return null; var su = [], giu = [], n = 90, i, m = (I[0] + I[1]) / 2, H = (I[1] - I[0]) / 2;
 for (i = 0; i <= n; i++) { var s = m - H * Math.cos(PI * i / n), w = Math.sqrt(Math.max(0, semi2(d, pl.Q[0] + s * Math.cos(pl.al), pl.Q[1] + s * Math.sin(pl.al)))); su.push([s, d.c[1] + w]); if (w > 1e-4) giu.push([s, d.c[1] - w]); } return su.concat(giu.reverse());
}
/* angolo delle generatrici del cono con la base */
function angGen(d) { return Math.atan2(d.h, d.r); }
/* tipo di curva, calcolato dall'inclinazione e da dove il piano esce dal solido */
function curva(d, pl) {
 if (d.k === 'poly') { var z = sezione(d, pl); return z ? { id: 'poligono', lati: z.length, nome: 'poligono di ' + z.length + ' lati' } : null; }
 var I = corda(d, pl), al = pl.al, e = 1e-6; if (!I) return null; if (d.k === 'sfera') return { id: 'cerchio', nome: 'cerchio' };
 var tronchi = I.filter(function (s) { return semi2(d, pl.Q[0] + s * Math.cos(al), pl.Q[1] + s * Math.sin(al)) > 0.01; }).length;
 if (al < e) return { id: 'cerchio', nome: 'cerchio' };
 if (d.k === 'cil') return Math.abs(al - PI / 2) < e ? { id: 'rettangolo', nome: 'rettangolo (due generatrici)' } : tronchi ? { id: 'tronca', nome: 'ellisse tagliata da ' + (tronchi === 1 ? 'una base' : 'due basi') } : { id: 'ellisse', nome: 'ellisse' };
 var w = -Math.sin(al) * (-d.c[0] - pl.Q[0]) + Math.cos(al) * (d.h - pl.Q[1]), G = angGen(d); if (Math.abs(w) < 1e-6) return { id: 'triangolo', nome: 'triangolo (due generatrici)' };
 if (Math.abs(al - G) < 1e-4) return { id: 'parabola', nome: 'parabola' }; if (al > G) return { id: 'iperbole', nome: 'ramo di iperbole' }; return tronchi ? { id: 'tronca', nome: 'ellisse tagliata dalla base' } : { id: 'ellisse', nome: 'ellisse' };
}
function p3(pl, q) { return D.suPiano(pl, q[0], q[1]); }
/* punto della superficie visto da davanti (y massima) o dall'alto (z massima); null fuori dal solido */
function fronte(d, u, z) { var s = solido(d), I = S.intervalli(s, S.superfici(s), [u, -300, z], [0, 1, 0], 0, 600); return I.length ? [-u, 300 - I[0][0], z] : null; }
function sopra(d, x, y) { var s = solido(d), I = S.intervalli(s, S.superfici(s), [-x, -y, 300], [0, 0, -1], 0, 600); return I.length ? [x, y, 300 - I[0][0]] : null; }

/* ================= disegno ================= */
function tre(sol, opz) { return ['A', 'B', 'C'].map(function (v) { return F.vista(sopraLT(S.vista(sol, v), v), [0, 0], opz); }).join(''); }
/* tutti i solidi poggiano su π1: la curva campionata non deve sporgere sotto la linea di terra */
function sopraLT(R, v) { if (v !== 'B') R.curve = R.curve.map(function (c) { return { p: c.p.filter(function (p) { return p[1] > -1e-3; }), tipo: c.tipo }; }).filter(function (c) { return c.p.length > 1; }); return R; }
/* tracce del piano perpendicolare a π2 dentro il riquadro b */
function tracce(pl, b, col) {
 col = col || BLU; var c = Math.cos(pl.al), k = Math.sin(pl.al), s = '', a = -1e9, z = 1e9; function lim(A, lo, hi, o) { if (Math.abs(A) < 1e-9) return; var x = (lo - o) / A, y = (hi - o) / A; a = Math.max(a, Math.min(x, y)); z = Math.min(z, Math.max(x, y)); } lim(c, b[0] + 2, 0, pl.Q[0]); lim(k, 0, b[3] - 2, pl.Q[1]);
 if (z <= a) return ''; var A = [pl.Q[0] + a * c, pl.Q[1] + a * k], B = [pl.Q[0] + z * c, pl.Q[1] + z * k]; s += D.seg(A, B, col, 0.5) + (pl.al < 0.9 ? D.scritta([A[0] + 1, A[1] + 5 * Math.tan(pl.al) + 1.5], 't_2', col) : D.scritta([A[0] - 1.5, A[1] + 3], 't_2', col, 4, 'end')); if (A[1] < 0.01) s += D.seg(A, [A[0], b[1] + 2], col, 0.5) + D.scritta([A[0] + 1.5, b[1] + (A[0] < b[0] + 10 ? 12 : 4)], 't_1', col); if (B[0] > -0.01) s += D.seg(B, [b[2] - 2, B[1]], col, 0.5) + D.scritta([b[2] - (B[1] > b[3] - 12 ? 22 : 9), B[1] + 1.5], 't_3', col); return s;
}
function proiezioni(d, pl, z) { var P = z.map(function (q) { return p3(pl, q); }); return [1, 2, 3].map(function (i) { return P.map(function (p) { return D.pr(p, i); }); }); }
function disegnaSezione(d, pl, b, opz) {
 opz = opz || {}; var s = tre(solido(d), { col: '#a9b0bf', nascoste: false }), z = sezione(d, pl); if (z) { s += tre(tagliato(d, pl), {}); var P = proiezioni(d, pl, z); [0, 2].forEach(function (i) { if (D.area(P[i]) < 0.5) { s += D.spezzata(P[i], ROSSO, 0.9, true); return; } s += D.ombraDi(P[i], 3, 45, ROSSO) + D.spezzata(P[i], ROSSO, 0.8, true); }); s += D.spezzata(P[1], ROSSO, 0.9, true); }
 return s + tracce(pl, b) + (opz.vera && z ? veraSulFoglio(pl, z, opz.nomi) : '');
}
/* vera grandezza come nelle slide: ribaltamento su π2 attorno a t2 */
function veraSulFoglio(pl, z, scelti) {
 var R = z.map(function (q) { return D.ribaltato(pl, q[0], q[1]); }), s = D.ombraDi(R, 3, 45 + pl.al / GR, D.GIUSTO) + D.spezzata(R, D.GIUSTO, 0.8, true); (scelti || z).forEach(function (q) { s += D.seg(D.ribaltato(pl, q[0], 0), D.ribaltato(pl, q[0], q[1]), D.RICH, 0.2); }); return s;
}
/* figura in vera grandezza da sola, con la traccia in orizzontale */
function veraFigura(z) { var a = z.map(function (q) { return q[0]; }), b = z.map(function (q) { return q[1]; }), s0 = Math.min.apply(null, a), s1 = Math.max.apply(null, a), y0 = Math.min.apply(null, b), y1 = Math.max.apply(null, b), m = 48, P = z.map(function (q) { return [q[0] - (s0 + s1) / 2, q[1] - (y0 + y1) / 2]; }), k = Math.max(m, (s1 - s0) / 2 + 4), j = Math.max(34, (y1 - y0) / 2 + 4); return F.svg('<rect x="-200" y="-200" width="400" height="400" fill="#f6f4ec"/>' + D.ombraDi(P, 3, 45, D.GIUSTO) + D.spezzata(P, D.GIUSTO, 0.8, true) + D.seg([-k, 0], [k, 0], '#5a6480', 0.3, '8 1 0.5 1'), [-k, -j, k, j], 1, 'style="display:block;width:100%"'); }
function ingombro(z) { var a = z.map(function (q) { return q[0]; }), b = z.map(function (q) { return q[1]; }); return [Math.max.apply(null, a) - Math.min.apply(null, a), Math.max.apply(null, b) - Math.min.apply(null, b)]; }

function cerchioSvg(c, r, col, w, d) { return '<circle cx="' + c[0] + '" cy="' + (-c[1]) + '" r="' + Math.max(0, r) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 0.35) + '"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/>'; }
function punto2(d, pl, s) { var u = pl.Q[0] + s * Math.cos(pl.al), z = pl.Q[1] + s * Math.sin(pl.al); return { s: s, x: -u, z: z, w: Math.sqrt(Math.max(0, semi2(d, u, z))) }; }
function latoCorto(z) { return Math.min.apply(null, z.map(function (p, i) { return D.dist(p, z[(i + 1) % z.length]); })); }
function vicinoVertici(d, pl) { return vertici(d).some(function (P) { return Math.abs(-Math.sin(pl.al) * (-P[0] - pl.Q[0]) + Math.cos(pl.al) * (P[2] - pl.Q[1])) < 2.5; }); }
function facceTagliate(d, pl) { // quante facce hanno vertici da tutte e due le parti del piano
 var W = vertici(d).map(function (P) { return -Math.sin(pl.al) * (-P[0] - pl.Q[0]) + Math.cos(pl.al) * (P[2] - pl.Q[1]); }), n = d.base.length, lat = 0, basi = 0, i; function tag(I) { return I.some(function (j) { return W[j] > 0; }) && I.some(function (j) { return W[j] < 0; }); } var B = []; for (i = 0; i < n; i++) { B.push(i); if (tag(d.apice ? [i, (i + 1) % n, n] : [i, (i + 1) % n, n + i, n + (i + 1) % n])) lat++; } if (tag(B)) basi++; if (!d.apice && tag(B.map(function (j) { return j + n; }))) basi++; return { lat: lat, basi: basi };
}
function motivo(d, pl, c) {
 if (d.k === 'sfera') return 'Ogni piano che taglia una sfera dà un cerchio. Nelle proiezioni su piani inclinati rispetto al taglio il cerchio appare come ellisse.';
 if (d.k === 'cil') return { cerchio: 'Piano perpendicolare all\'asse: cerchio uguale alla base.', rettangolo: 'Piano parallelo all\'asse: taglia il cilindro lungo due generatrici.', ellisse: 'Piano inclinato che incontra tutte le generatrici: ellisse intera.', tronca: 'Il piano è inclinato, quindi la curva è un\'ellisse, ma esce da una base (o da tutte e due): lì la sezione si chiude con un segmento.' }[c.id];
 var G = f1(Math.atan2(d.r, d.h) / GR), a = f1(90 - pl.al / GR); return { cerchio: 'Piano perpendicolare all\'asse: cerchio.', triangolo: 'Il piano passa per il vertice: taglia il cono lungo due generatrici.', ellisse: 'L\'angolo del piano con l\'asse (' + a + '°) è maggiore della semiapertura (' + G + '°): il piano incontra tutte le generatrici, quindi ellisse.', parabola: 'L\'angolo del piano con l\'asse è uguale alla semiapertura (' + G + '°): il piano è parallelo a una generatrice, quindi parabola.', iperbole: 'L\'angolo del piano con l\'asse (' + a + '°) è minore della semiapertura (' + G + '°): il piano è parallelo a due generatrici, quindi iperbole.', tronca: 'È un\'ellisse che esce dalla base.' }[c.id];
}

/* solidi pronti e riquadro del foglio */
var CAT = {
 prisma3: ['Prisma triangolare', { k: 'poly', base: [[60, 25], [20, 30], [35, 62]], h: 60 }], prisma4: ['Prisma quadrato', { k: 'poly', base: [[60, 20], [20, 20], [20, 60], [60, 60]], h: 60 }], prisma6: ['Prisma esagonale', { k: 'poly', base: regolare(6, 40, 40, 25), h: 60 }],
 piramide3: ['Piramide triangolare', { k: 'poly', base: [[65, 30], [15, 25], [35, 66]], apice: [38, 40], h: 70 }], piramide4: ['Piramide quadrata', { k: 'poly', base: [[65, 15], [15, 15], [15, 65], [65, 65]], apice: [40, 40], h: 70 }],
 cilindro: ['Cilindro', { k: 'cil', c: [40, 40], r: 25, h: 65 }], cono: ['Cono', { k: 'cono', c: [40, 40], r: 30, h: 70 }], sfera: ['Sfera', { k: 'sfera', c: [40, 40], r: 30, z0: 35 }]
};
var BT = [-88, -74, 74, 82];

/* ================= figura nello spazio =================
 * Il solido davanti ai tre piani di proiezione, con quello che serve a leggere il foglio. dati() → {
 *  solido    pezzo da dipingere (intero o tagliato)
 *  m         lato dei piani di proiezione, mm (lato(d) lo sceglie)
 *  viste     { 1: R, 2: R, 3: R } viste del motore da disegnare sui piani; se manca, i piani restano vuoti
 *  pl        piano di taglio: velo azzurro dentro il triedro, con le sue tracce
 *  via       solido intero di cui si vede, chiara, la parte tolta dal piano pl (o dal piano viaPl)
 *  veli      [{ p: [P, ...], col: '#rrggbb', a }] altri piani trasparenti (poligoni convessi), con il bordo dello stesso colore
 *  linee     [{ p: [P, ...], col, w, chiusa, dietro, riemp }] nello spazio
 *  figure    [{ i: piano, p: [[u, v], ...], col, w, chiusa, riemp, tratti }] sui piani, nelle coordinate del foglio
 *  punti     [{ P, n: nome, col, r, su: piani su cui si vede la proiezione con la linea che ci arriva }]
 *  attorno   punti in più da tenere nella figura }
 * opz: { nome, maniglie, onGira, az, el }. → { aggiorna(veloce), stato } */
var LUCE = { 1: '#8fbaff', 2: '#c9a9ff', 3: '#ffbd70' }, FONDO = { 1: 'rgba(77,132,255,0.17)', 2: 'rgba(170,120,255,0.14)', 3: 'rgba(255,170,80,0.13)' }, TAGLIO = '#8fd0ff';
function pannello(i, q) { return i === 1 ? [q[0], q[1], 0] : i === 2 ? [q[0], 0, q[1]] : [0, -q[0], q[1]]; } // dal foglio ai piani, coordinate del motore
function alto(d) { return d.k === 'sfera' ? d.z0 + d.r : d.h; }
function lato(d) { var B = d.k === 'poly' ? d.base : [[d.c[0] + d.r, d.c[1] + d.r]]; return Math.ceil((Math.max.apply(null, B.map(function (p) { return Math.max(p[0], p[1]); }).concat(alto(d))) + 8) / 5) * 5; }
/* tratto della traccia [s0, s1] nel quadrato [0, m] × [0, m] di π₂; null se non lo attraversa */
function nelTriedro(pl, m) {
 var a = -1e9, z = 1e9; function lim(A, lo, hi, o) { if (Math.abs(A) < 1e-9) { if (o < lo - 1e-9 || o > hi + 1e-9) z = -1e9; return; } var x = (lo - o) / A, y = (hi - o) / A; a = Math.max(a, Math.min(x, y)); z = Math.min(z, Math.max(x, y)); } lim(Math.cos(pl.al), -m, 0, pl.Q[0]); lim(Math.sin(pl.al), 0, m, pl.Q[1]); return z > a + 1e-6 ? [a, z] : null;
}
/* spigoli e contorno apparente della parte tolta dal piano, guardando nella direzione l (coordinate del motore) */
function tolta(d, pl, l) {
 var n = [-Math.sin(pl.al), 0, Math.cos(pl.al)], q = n[0] * pl.Q[0] + n[2] * pl.Q[1], L = [], o = [], c = d.c && [-d.c[0], -d.c[1], 0]; function giro(C, e1, e2, r) { var p = []; for (var i = 0; i <= 60; i++) { var a = i * PI / 30; p.push(V.mad(V.mad(C, r * Math.cos(a), e1), r * Math.sin(a), e2)); } return p; }
 if (d.k === 'poly') { var W = vertici(d).map(D.mot); L = spigoli(d).map(function (e) { return [W[e[0]], W[e[1]]]; }); }
 else if (d.k === 'sfera') { var e = V.base(V.unit(l)); L = [giro([c[0], c[1], d.z0], e[0], e[1], d.r)]; }
 else {
  L = [giro(c, [1, 0, 0], [0, 1, 0], d.r)]; if (d.k === 'cil') L.push(giro([c[0], c[1], d.h], [1, 0, 0], [0, 1, 0], d.r)); var A = l[0] * d.h, B = l[1] * d.h, C = d.k === 'cono' ? -l[2] * d.r : 0, R = Math.hypot(A, B);
  if (R > Math.abs(C) + 1e-9) [1, -1].forEach(function (k) { var f = Math.atan2(B, A) + k * Math.acos(C / R), P = [c[0] + d.r * Math.cos(f), c[1] + d.r * Math.sin(f), 0]; L.push([P, d.k === 'cono' ? [c[0], c[1], d.h] : [P[0], P[1], d.h]]); });
 }
 L.forEach(function (p) { var ora = null; p.forEach(function (X, i) { var f = V.dot(n, X) - q; if (i) { var Y = p[i - 1], g0 = V.dot(n, Y) - q; if (f * g0 < 0) { var Z = V.mad(Y, g0 / (g0 - f), V.sub(X, Y)); if (f > 0) { ora = [Z]; o.push(ora); } else { ora.push(Z); ora = null; } } } if (f > 1e-9) { if (!ora) { ora = []; o.push(ora); } ora.push(X); } else if (f < -1e-9) ora = null; }); });
 return o.filter(function (p) { return p.length > 1; });
}
function spazio(cv, dati, opz) {
 opz = opz || {}; var P3 = g.DisPezzo3D, d = dati(), tre;
 function rgb(c) { return [1, 3, 5].map(function (i) { return parseInt(c.slice(i, i + 2), 16); }); }
 /* piani trasparenti nelle coordinate del motore: quello di taglio e gli altri */
 function piani() {
  var I = d.pl && nelTriedro(d.pl, d.m), o = I ? [{ p: [[I[0], 0], [I[1], 0], [I[1], d.m], [I[0], d.m]].map(function (q) { return D.mot(p3(d.pl, q)); }), col: [110, 180, 255], a: 0.24, orlo: TAGLIO }] : [];
  return o.concat((d.veli || []).map(function (v) { return { p: v.p.map(D.mot), col: rgb(v.col), a: v.a || 0.22, orlo: v.col }; }));
 }
 function angoli(m) { return [[0, 0, 0], [-m, 0, 0], [-m, -m, 0], [0, -m, 0], [0, 0, m], [-m, 0, m], [0, -m, m]]; }
 function sopra(x, T, st, W, H) {
  var m = d.m, l = T.l, dietro = { 1: l[2] < -0.02, 2: l[1] > 0.02, 3: l[0] > 0.02 }, Z = P3.scritte(x, W, H), pl = d.pl, I = pl && nelTriedro(pl, m);
  function via(A, col, w, o) { o = o || {}; var Q = A.map(T); x.beginPath(); Q.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); if (o.chiusa) x.closePath(); if (o.riemp) { x.fillStyle = o.riemp; x.fill(); } if (col) { x.strokeStyle = col; x.lineWidth = w || 1; x.setLineDash(o.tratti || []); x.stroke(); x.setLineDash([]); } if (o.occupa) Q.forEach(function (q, i) { if (i) Z.occupa(Q[i - 1], q); }); }
  /* davanti: parte tolta, bordi dei piani, linee, punti e nomi */
  if (d.via) { x.globalAlpha = 0.5; tolta(d.via, d.viaPl || pl, l).forEach(function (p) { P3.tratto(x, T, p, { col: '#cdd6ee', w: 1.1, dietro: false }); }); x.globalAlpha = 1; } piani().forEach(function (v) { P3.tratto(x, T, v.p, { col: v.orlo, w: 1.4, chiusa: true, dietro: false }); });
  (d.linee || []).forEach(function (q) { var A = q.p.map(D.mot); if (q.riemp) via(A, null, 0, { chiusa: true, riemp: q.riemp }); P3.tratto(x, T, A, q); A.forEach(function (X, i) { if (i) Z.occupa(T(A[i - 1]), T(X)); }); });
  (d.punti || []).forEach(function (p) { (p.su || []).forEach(function (i) { if (dietro[i]) P3.tratto(x, T, [D.mot(p.P), pannello(i, D.pr(p.P, i))], { col: 'rgba(255,255,255,.75)', w: 1.1 }); }); });
  (d.punti || []).forEach(function (p) { var X = D.mot(p.P), q = T(X), c = T.vede(X); x.beginPath(); x.arc(q[0], q[1], p.r || 4, 0, 2 * PI); x.fillStyle = p.col || '#ffd24a'; x.globalAlpha = c ? 1 : 0.6; x.fill(); x.globalAlpha = 1; x.lineWidth = 1.2; x.strokeStyle = '#0b1020'; x.stroke(); Z.occupa(q, null, 2); });
  (d.punti || []).forEach(function (p) { (p.su || []).forEach(function (i) { if (!dietro[i]) return; var q = T(pannello(i, D.pr(p.P, i))); x.beginPath(); x.arc(q[0], q[1], 3.4, 0, 2 * PI); x.fillStyle = LUCE[i]; x.fill(); if (p.n) Z.metti(p.n + '_' + i, q, LUCE[i]); }); if (p.n) Z.metti(p.n, T(D.mot(p.P)), p.col || '#ffd24a', { px: 15 }); });
  /* dietro al pezzo: ogni cosa finisce sotto a quello che c'è già, quindi prima le più vicine */
  x.globalCompositeOperation = 'destination-over';
  (d.figure || []).forEach(function (f) { if (dietro[f.i]) via(f.p.map(function (q) { return pannello(f.i, q); }), f.col, f.w, f); });
  if (I && pl) { [[2, [I[0], 0], [I[1], 0]], pl.Q[1] + I[0] * Math.sin(pl.al) < 0.01 && [1, [I[0], 0], [I[0], m]], Math.abs(pl.Q[0] + I[1] * Math.cos(pl.al)) < 0.01 && [3, [I[1], 0], [I[1], m]]].forEach(function (t) { if (t && dietro[t[0]]) via([D.mot(p3(pl, t[1])), D.mot(p3(pl, t[2]))], TAGLIO, 2.6); }); }
  [1, 2, 3].forEach(function (i) {
   var R = d.viste && d.viste[i], c = { 1: [[0, 0], [-m, 0], [-m, -m], [0, -m]], 2: [[0, 0], [-m, 0], [-m, m], [0, m]], 3: [[0, 0], [m, 0], [m, m], [0, m]] }[i].map(function (q) { return pannello(i, q); });
   if (dietro[i] && R) polilinee(R).forEach(function (q) { via(q.p.map(function (p) { return pannello(i, p); }), LUCE[i], q.t === 'v' ? 1.5 : 1, { tratti: q.t === 'v' ? null : [4, 3] }); });
   via(c, dietro[i] ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.16)', 1, { chiusa: true, riemp: dietro[i] && FONDO[i] });
  });
  x.globalCompositeOperation = 'source-over'; var mezzo = T([-m / 2, -m / 2, m / 2]);
  [1, 2, 3].forEach(function (i) { // nome del piano vicino a un suo angolo, lontano dai pulsanti in basso a destra
   if (!dietro[i]) return; var A = { 1: [[-m, -m], [-m, 0], [0, -m]], 2: [[-m, m], [-m, 0]], 3: [[m, m], [m, 0]] }[i].map(function (q) { var p = T(pannello(i, q)), k = Math.hypot(mezzo[0] - p[0], mezzo[1] - p[1]) || 1; return [p[0] + (mezzo[0] - p[0]) / k * 20, p[1] + (mezzo[1] - p[1]) / k * 20]; });
   Z.metti('π_' + i, A.filter(function (q) { return q[0] < W - 215 || q[1] < H - 72; })[0] || A[0], LUCE[i], { px: 15, lontano: 0 });
  });
 }
 tre = P3.gira(cv, d.solido, { az: opz.az === undefined ? 0.62 : opz.az, el: opz.el === undefined ? 0.4 : opz.el, nome: opz.nome || 'Il solido davanti ai tre piani di proiezione', sopra: sopra, veli: piani, cornice: function () { return angoli(d.m).concat((d.attorno || []).map(D.mot)); }, maniglie: opz.maniglie, onGira: opz.onGira });
 return { aggiorna: function (veloce) { d = dati(); tre.solido(d.solido, veloce); }, stato: tre.stato };
}
/* linee di una vista del motore come spezzate: [{ t: 'v' | 'n', p: [[u, v], ...] }], senza assi */
function polilinee(R) {
 var o = R.linee.filter(function (q) { return q.tipo !== 'a'; }).map(function (q) { return { t: q.tipo, p: [q.a, q.b] }; }); R.archi.forEach(function (c) { if (c.tipo === 'a') return; var a0 = c.intero ? 0 : c.a0, a1 = c.intero ? 2 * PI : c.a1, n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.12)), p = [], i; for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; p.push([c.c[0] + c.r * Math.cos(a), c.c[1] + c.r * Math.sin(a)]); } o.push({ t: c.tipo, p: p }); });
 return o.concat(R.curve.filter(function (c) { return c.tipo !== 'a'; }).map(function (c) { return { t: c.tipo, p: c.p }; }));
}

/* di quanti mm può sbagliare un clic: qualcosa in più con il dito */
function toll() { return g.matchMedia && g.matchMedia('(pointer: coarse)').matches ? 3.5 : 2.5; }
g.DisTagli = { toll: toll, GR: GR, ROSSO: ROSSO, BLU: BLU, CAT: CAT, BT: BT, LUCE: LUCE, TAGLIO: TAGLIO, f1: f1, regolare: regolare, vertici: vertici, spigoli: spigoli, piramide: piramide, solido: solido, tagliato: tagliato, semi2: semi2, raggio: raggio, corda: corda, involucro: involucro, sezione: sezione, angGen: angGen, curva: curva, p3: p3, fronte: fronte, sopra: sopra, tre: tre, tracce: tracce, proiezioni: proiezioni, disegnaSezione: disegnaSezione, veraSulFoglio: veraSulFoglio, veraFigura: veraFigura, ingombro: ingombro, cerchioSvg: cerchioSvg, punto2: punto2, latoCorto: latoCorto, vicinoVertici: vicinoVertici, facceTagliate: facceTagliate, motivo: motivo, pannello: pannello, alto: alto, lato: lato, nelTriedro: nelTriedro, tolta: tolta, spazio: spazio, polilinee: polilinee };
if (typeof module !== 'undefined') module.exports = g.DisTagli;
})(typeof window !== 'undefined' ? window : globalThis);
