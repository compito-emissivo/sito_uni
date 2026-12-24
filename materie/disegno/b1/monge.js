/* Disegno tecnico · geometria descrittiva dei Blocchi 1 e 2 (DisMonge): proiezioni di Monge, tracce, ribaltamenti, foglio cliccabile.
 * Coordinate come nelle slide 1: x verso sinistra (distanza da π3), y verso chi guarda (distanza da π2), z verso l'alto (distanza da π1).
 * Foglio (mm, v verso l'alto, origine in O): P1 = (−x, −y), P2 = (−x, z), P3 = (y, z).
 * Nel motore dei pezzi (X a destra, Y verso il fondo, Z in alto) lo stesso punto è (−x, −y, z): così le viste A, B, C di DisSolidi
 * cadono da sole su π2, π1 e π3 senza spostarle.
 * Un piano è dato dalle intersezioni con gli assi { x0, y0, z0 }; null = l'asse non è incontrato.
 * La parte di calcolo è pura e provata in tests/monge_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), F = g.DisFoglio || req('../core/foglio.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, M = 65, COL = { 1: '#1a5dc9', 2: '#7a3ff2', 3: '#a8570a' }, GIUSTO = '#0f7040', SBAGLIATO = '#c2255c', RICH = '#7fa3c7';

/* ================= calcolo ================= */
function pr(P, i) { return i === 1 ? [-P[0], -P[1]] : i === 2 ? [-P[0], P[2]] : [P[1], P[2]]; }
function mot(P) { return [-P[0], -P[1], P[2]]; } // coordinate del motore
/* punto da due proiezioni (oggetto { 1: [u, v], 2: ..., 3: ... }) */
function daDue(q) { var x = q[1] ? -q[1][0] : -q[2][0], y = q[1] ? -q[1][1] : q[3][0], z = q[2] ? q[2][1] : q[3][1]; return [x, y, z]; }
function dist(A, B) { return Math.sqrt(A.reduce(function (s, a, i) { return s + (a - B[i]) * (a - B[i]); }, 0)); }
var POS = {
 lt: 'parallelo alla linea di terra', pv: 'perpendicolare al piano verticale', po: 'perpendicolare al piano orizzontale',
 ori: 'parallelo al solo piano orizzontale', fro: 'parallelo al solo piano verticale', pro: 'parallelo al solo piano laterale', gen: 'inclinato rispetto a tutti e tre i piani'
};
function posizione(A, B) { var d = A.map(function (a, i) { return Math.abs(a - B[i]) > 1e-9; }), k = (d[0] ? 4 : 0) + (d[1] ? 2 : 0) + (d[2] ? 1 : 0); return { 4: 'lt', 2: 'pv', 1: 'po', 6: 'ori', 5: 'fro', 3: 'pro', 7: 'gen' }[k] || null; }
/* proiezioni in cui il segmento appare in vera lunghezza */
function vere(A, B) { var o = []; if (A[2] === B[2]) o.push(1); if (A[1] === B[1]) o.push(2); if (A[0] === B[0]) o.push(3); return o; }

var PIANI = {
 xyz: 'generico', xy: 'proiettante in prima proiezione', xz: 'proiettante in seconda proiezione', yz: 'proiettante in terza proiezione',
 x: 'parallelo al piano laterale', y: 'parallelo al piano verticale', z: 'parallelo al piano orizzontale'
};
var PIANI2 = { xyz: 'inclinato rispetto a tutti e tre i piani', xy: 'perpendicolare al solo piano orizzontale', xz: 'perpendicolare al solo piano verticale', yz: 'perpendicolare al solo piano laterale (parallelo alla linea di terra)', x: 'proiettante in prima e in seconda proiezione', y: 'proiettante in prima e in terza proiezione', z: 'proiettante in seconda e in terza proiezione' };
function tipoPiano(p) { return (p.x0 ? 'x' : '') + (p.y0 ? 'y' : '') + (p.z0 ? 'z' : ''); }
/* traccia i del piano dentro il foglio: segmento [a, b] in coordinate (u, v), oppure null se non esiste */
function traccia(p, i, m) {
 m = m || M; var k = i === 1 ? ['x0', 'y0'] : i === 2 ? ['x0', 'z0'] : ['y0', 'z0'], a = p[k[0]], b = p[k[1]], su = i === 3 ? 1 : -1, sv = i === 1 ? -1 : 1;
 if (a && b) return [[su * a, 0], [0, sv * b]]; if (a) return [[su * a, 0], [su * a, sv * m]]; if (b) return [[su * m, sv * b], [0, sv * b]]; return null;
}
/* poligono del piano dentro il primo ottante, tagliato a m (coordinate x, y, z) */
function pezzoPiano(p, m) {
 var n = [p.x0, p.y0, p.z0].map(function (a) { return a ? 1 / a : 0; }), c = [[0, 0, 0], [m, 0, 0], [m, m, 0], [0, m, 0], [0, 0, m], [m, 0, m], [m, m, m], [0, m, m]], E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]], o = [];
 function f(P) { return n[0] * P[0] + n[1] * P[1] + n[2] * P[2] - 1; }
 E.forEach(function (e) { var a = c[e[0]], b = c[e[1]], fa = f(a), fb = f(b); if (Math.abs(fa - fb) < 1e-12 || fa * fb > 1e-12) return; var t = fa / (fa - fb), P = a.map(function (x, i) { return x + t * (b[i] - x); }); if (o.every(function (q) { return dist(q, P) > 1e-6; })) o.push(P); });
 return ordina(o, n);
}
/* ordina i punti di un poligono convesso piano di normale n attorno al baricentro */
function ordina(o, n) {
 if (o.length < 3) return o; var V = S._vec, c = [0, 1, 2].map(function (i) { return o.reduce(function (s, P) { return s + P[i]; }, 0) / o.length; }), e = V.base(V.unit(n));
 return o.map(function (P) { var w = V.sub(P, c); return [Math.atan2(V.dot(w, e[1]), V.dot(w, e[0])), P]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
}
/* piano perpendicolare a π2 per il punto Q = [u, z] del foglio, inclinato di al (rad) rispetto a π1, che sale verso destra.
 * s = distanza da Q lungo la traccia; y = distanza da π2. */
function suPiano(q, s, y) { return [-(q.Q[0] + s * Math.cos(q.al)), y, q.Q[1] + s * Math.sin(q.al)]; }
/* ribaltamento su π2 attorno alla traccia t2: il punto va a distanza y dalla traccia, sulla perpendicolare (dalla parte alta a sinistra) */
function ribaltato(q, s, y) { return [q.Q[0] + s * Math.cos(q.al) - y * Math.sin(q.al), q.Q[1] + s * Math.sin(q.al) + y * Math.cos(q.al)]; }
function area(p) { var a = 0; p.forEach(function (x, i) { var y = p[(i + 1) % p.length]; a += x[0] * y[1] - y[0] * x[1]; }); return Math.abs(a) / 2; }
/* tratteggio di un poligono: segmenti a passo ps, inclinati di ang gradi */
function campitura(poli, ps, ang) {
 var a = (ang === undefined ? 45 : ang) * Math.PI / 180, d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], q = poli.map(function (p) { return [p[0] * d[0] + p[1] * d[1], p[0] * n[0] + p[1] * n[1]]; }), ys = q.map(function (p) { return p[1]; }), o = [], y;
 for (y = Math.ceil(Math.min.apply(null, ys) / ps) * ps + ps * 0.013; y < Math.max.apply(null, ys); y += ps) {
  var X = []; q.forEach(function (A, i) { var B = q[(i + 1) % q.length]; if ((A[1] > y) !== (B[1] > y)) X.push(A[0] + (y - A[1]) / (B[1] - A[1]) * (B[0] - A[0])); }); X.sort(function (x, z) { return x - z; });
  for (var i = 0; i + 1 < X.length; i += 2) if (X[i + 1] - X[i] > 0.05) o.push([[X[i] * d[0] + y * n[0], X[i] * d[1] + y * n[1]], [X[i + 1] * d[0] + y * n[0], X[i + 1] * d[1] + y * n[1]]]);
 }
 return o;
}

/* ================= disegno sul foglio (SVG in mm) ================= */
function n2(x) { return Math.round(x * 1000) / 1000; }
function seg(a, b, col, w, d) { return '<line x1="' + n2(a[0]) + '" y1="' + n2(-a[1]) + '" x2="' + n2(b[0]) + '" y2="' + n2(-b[1]) + '" stroke="' + (col || F.INCH) + '" stroke-width="' + (w || 0.35) + '" stroke-linecap="round"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/>'; }
function spezzata(p, col, w, chiusa, fill, d) { return '<path d="M' + p.map(function (q) { return n2(q[0]) + ' ' + n2(-q[1]); }).join('L') + (chiusa ? 'Z' : '') + '" fill="' + (fill || 'none') + '"' + (fill ? ' fill-opacity="0.13"' : '') + ' stroke="' + (col || F.INCH) + '" stroke-width="' + (w || 0.35) + '" stroke-linejoin="round"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/>'; }
function punto(p, col, r) { return '<circle cx="' + n2(p[0]) + '" cy="' + n2(-p[1]) + '" r="' + (r || 0.9) + '" fill="' + (col || F.INCH) + '"/>'; }
/* scritta con pedici: "A_1", "t_2" */
function scritta(p, t, col, dim, anc) { var k = dim || 4; return '<text x="' + n2(p[0]) + '" y="' + n2(-p[1]) + '" font-size="' + k + '" font-family="system-ui,sans-serif" fill="' + (col || F.INCH) + '"' + (anc ? ' text-anchor="' + anc + '"' : '') + ' paint-order="stroke" stroke="#f6f4ec" stroke-width="0.7">' + U.esc(t).replace(/_(\w)/g, '<tspan font-size="' + n2(k * 0.7) + '" dy="' + n2(k * 0.25) + '">$1</tspan><tspan dy="' + n2(-k * 0.25) + '">​</tspan>') + '</text>'; }
/* foglio vuoto: quadretti da 5 mm, linea di terra, assi ribaltati, nomi dei piani */
function sfondo(b, opz) {
 opz = opz || {}; var s = opz.nudo ? '' : '<rect x="' + (b[0] - 60) + '" y="' + (-b[3] - 60) + '" width="' + (b[2] - b[0] + 120) + '" height="' + (b[3] - b[1] + 120) + '" fill="#f6f4ec"/>', x, y;
 if (!opz.nudo) { // quadretti anche oltre il riquadro: la finestra è spesso più larga del disegno
  for (x = Math.ceil(b[0] / 5) * 5 - 60; x <= b[2] + 60; x += 5) s += '<line x1="' + x + '" x2="' + x + '" y1="' + (-b[3] - 60) + '" y2="' + (60 - b[1]) + '" stroke="#9db4c8" stroke-opacity="' + (x % 10 ? 0.22 : 0.42) + '" stroke-width="0.15"/>';
  for (y = Math.ceil(b[1] / 5) * 5 - 60; y <= b[3] + 60; y += 5) s += '<line y1="' + (-y) + '" y2="' + (-y) + '" x1="' + (b[0] - 60) + '" x2="' + (b[2] + 60) + '" stroke="#9db4c8" stroke-opacity="' + (y % 10 ? 0.22 : 0.42) + '" stroke-width="0.15"/>';
 }
 if (opz.libero) return s; s += seg([b[0], 0], [b[2], 0], F.INCH, 0.5) + seg([0, b[1]], [0, b[3]], F.INCH, 0.5);
 s += scritta([b[0] + 1, b[3] - 5], 'π_2', '#5a6480', 5) + scritta([b[0] + 1, b[1] + 2.5], 'π_1', '#5a6480', 5) + scritta([b[2] - 1, b[3] - 5], 'π_3', '#5a6480', 5, 'end') + scritta([b[0] + 1, 1.3], 'LT', '#5a6480', 3.4);
 if (opz.assi !== false) s += scritta([b[0] + 1, -4.3], 'x', '#5a6480', 3.6) + scritta([b[2] - 1, -4.3], 'y', '#5a6480', 3.6, 'end') + scritta([1.2, b[3] - 4], 'z', '#5a6480', 3.6) + scritta([-1.2, b[1] + 1.5], 'y', '#5a6480', 3.6, 'end'); return s;
}
/* linee di richiamo di un punto fra le tre proiezioni (arco con centro O fra π1 e π3) */
function richiami(P, col, w) {
 col = col || RICH; w = w || 0.25; var x = P[0], y = P[1], z = P[2], s = seg([-x, z], [-x, -y], col, w) + seg([-x, z], [y, z], col, w);
 if (y > 0.01) s += seg([-x, -y], [0, -y], col, w) + '<path d="M0 ' + n2(y) + 'A' + n2(y) + ' ' + n2(y) + ' 0 0 0 ' + n2(y) + ' 0" fill="none" stroke="' + col + '" stroke-width="' + w + '"/>' + seg([y, 0], [y, z], col, w); return s;
}
/* nome accanto alla proiezione i: lontano dagli assi e dalle altre scritte */
function nome(P, i, t, col, dx) { var q = pr(P, i); return scritta([q[0] + (dx === undefined ? 1.6 : dx), q[1] + (i === 1 ? -4.4 : 1.8)], t + '_' + i, col || COL[i], 4); }
/* le stesse linee di richiamo come tratti (l'arco spezzato in sei), per sapere dove non scrivere */
function tratti(P) {
 var x = P[0], y = P[1], z = P[2], o = [[[-x, z], [-x, -y]], [[-x, z], [y, z]]], i; if (y > 0.01) { o.push([[-x, -y], [0, -y]], [[y, 0], [y, z]]); for (i = 0; i < 6; i++) o.push([i, i + 1].map(function (k) { var a = k * Math.PI / 12; return [y * Math.sin(a), -y * Math.cos(a)]; })); } return o;
}
/* pezzo del tratto [a, b] dentro il riquadro r = [x0, y0, x1, y1]: lunghezza */
function dentro(a, b, r) {
 var t0 = 0, t1 = 1, i, d, p, q, t; for (i = 0; i < 2; i++) { d = b[i] - a[i]; if (Math.abs(d) < 1e-9) { if (a[i] < r[i] || a[i] > r[i + 2]) return 0; continue; } p = (r[i] - a[i]) / d; q = (r[i + 2] - a[i]) / d; if (p > q) { t = p; p = q; q = t; } t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 >= t1) return 0; } return (t1 - t0) * dist(a, b) + 0.2;
}
/* nomi dei punti dove coprono meno linee e nessun altro nome: L = [{ p, t: 'A_1', col, dim }], S = tratti già disegnati [[a, b], ...], box = foglio */
function etichette(L, S, box) {
 var occ = L.map(function (e) { return [e.p[0] - 1.2, e.p[1] - 1.2, e.p[0] + 1.2, e.p[1] + 1.2, 30]; }), G = [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1], [1, 0], [-1, 0]];
 return L.map(function (e) {
  var k = e.dim || 4, m = /^([^_]*)_?(.*)$/.exec(e.t), w = k * (0.68 * m[1].length + 0.42 * m[2].length), su = k * 0.74, giu = m[2] ? k * 0.3 : 0, best = null, c = Infinity;
  [1.4, 3].forEach(function (d, j) { G.forEach(function (g, i) {
   var x = e.p[0] + (g[0] > 0 ? d : g[0] < 0 ? -d - w : -w / 2), y = e.p[1] + (g[1] > 0 ? d + giu : g[1] < 0 ? -d - su : (giu - su) / 2), r = [x - 0.3, y - giu - 0.2, x + w + 0.3, y + su + 0.2], q = i * 0.12 + j * 2;
   if (box) q += 20 * (Math.max(0, box[0] - r[0]) + Math.max(0, r[2] - box[2]) + Math.max(0, box[1] - r[1]) + Math.max(0, r[3] - box[3]));
   S.forEach(function (s) { q += dentro(s[0], s[1], r); }); occ.forEach(function (o) { var a = Math.min(r[2], o[2]) - Math.max(r[0], o[0]), b = Math.min(r[3], o[3]) - Math.max(r[1], o[1]); if (a > 0 && b > 0) q += a * b * o[4] + 1; });
   if (q < c - 1e-9) { c = q; best = [x, y, r]; }
  }); });
  occ.push(best[2].concat([12])); return scritta([best[0], best[1]], e.t, e.col, k);
 }).join('');
}
function ombraDi(poli, ps, ang, col) { return campitura(poli, ps || 3, ang).map(function (l) { return seg(l[0], l[1], col || F.INCH, 0.25); }).join(''); }

/* posizione sul foglio letta come proiezione: in alto a sinistra π₂ (x, z), sotto π₁ (x, y), a destra π₃ (y, z) */
function suiPiani(p) { var a = g.DISEGNI.num(Math.abs(p[0])), b = g.DISEGNI.num(Math.abs(p[1])); return p[0] <= 0 ? (p[1] >= 0 ? 'π₂: x ' + a + ', z ' + b : 'π₁: x ' + a + ', y ' + b) : p[1] >= 0 ? 'π₃: y ' + a + ', z ' + b : 'fuori dai tre piani'; }
/* foglio cliccabile: o = { box, giu(p), muovi(p, premuto), su(p), via() }, p in mm del foglio. Da tastiera c'è la mira di js/core/disegni.js:
 * mira = le sue opzioni (passo di 5 mm se manca), oppure false con altrove = i comandi che fanno la stessa cosa */
function foglio(o) {
 var box = h('div', { class: 'carta' + (o.fermo ? '' : ' dis-att') }), svg = null, premuto = false;
 function dove(e) { var m = svg.getScreenCTM(); if (!m) return null; var q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [q.x, -q.y]; }
 function collega() {
  if (o.fermo) return; svg.addEventListener('pointerdown', function (e) { if (e.button) return; e.preventDefault(); var p = dove(e); if (!p) return; try { svg.setPointerCapture(e.pointerId); } catch (x) { /* dito già alzato */ } premuto = true; if (o.giu) o.giu(p); });
  svg.addEventListener('pointermove', function (e) { var p = dove(e); if (p && o.muovi) o.muovi(p, premuto); });
  svg.addEventListener('pointerup', function (e) { if (!premuto) return; premuto = false; var p = dove(e); if (p && o.su) o.su(p); });
  svg.addEventListener('pointercancel', function () { premuto = false; if (o.via) o.via(); });
  svg.addEventListener('pointerleave', function () { if (!premuto && o.via) o.via(); });
 }
 if (!o.fermo && g.DISEGNI && o.mira !== false) { var q = o.mira || {}; q.nome = o.nome; if (!q.dillo) q.dillo = suiPiani; g.DISEGNI.mira(box, q); }
 if (o.altrove) box.setAttribute('data-altrove', o.altrove);
 return { el: box, disegna: function (corpo, b) {
  b = b || o.box; if (!svg) { box.innerHTML = F.svg(corpo, b, 2); svg = box.firstChild; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', o.nome || 'Foglio con le proiezioni'); if (o.fermo) svg.style.touchAction = 'auto'; collega(); }
  else { svg.setAttribute('viewBox', /viewBox="([^"]*)"/.exec(F.svg('', b, 2))[1]); svg.innerHTML = corpo; }
 } };
}
function g5(p) { return p.map(function (x) { return 5 * Math.round(x / 5); }); }

/* ================= scena 3D: i tre piani che si aprono sul foglio ================= */
/* punto della proiezione i sul piano aperto dell'angolo th (0 = diedro chiuso, π/2 = foglio); coordinate del motore */
function aperto(P, i, th) { var c = Math.cos(th), s = Math.sin(th); return i === 1 ? [-P[0], -P[1] * c, -P[1] * s] : i === 2 ? [-P[0], 0, P[2]] : [P[1] * s, -P[1] * c, P[2]]; }
/* dati(): { punti: [{ n, P }], lati: [[i, j]], figura: [i...], piano: {x0, y0, z0}, inclinato: { q, a }, ribalta: φ, muto (niente nomi né richiami),
 *   solo: [1, 2] proiezioni da mostrare (tutte se manca), chiuso: true = niente nello spazio, solo sui piani (esercizio ancora aperto),
 *   segni: [{ i, q: [u, v], n, col }] punti messi dall'utente sul foglio, riportati sul loro piano }
 * opz.tira() → [{ n: nome, i: 0 punto nello spazio | 1, 2, 3 proiezione | 'x', 'y', 'z' incontro del piano con l'asse, P, vai(P) }]: si trascinano nella scena.
 * Giro, ingrandimento, tasti e dita sono quelli del pezzo in 3D (core/pezzo3d.js) */
/* punto q = [u, v] del foglio, sul piano i aperto di th */
function suPianoI(e, th) { var q = e.q; return aperto(e.i === 1 ? [-q[0], -q[1], 0] : e.i === 2 ? [-q[0], 0, q[1]] : [0, q[0], q[1]], e.i, th); }
var LUCE = { 0: '#ffd24a', 1: '#8fbaff', 2: '#c9a9ff', 3: '#ffbd70' };
function scena(cv, dati, m, opz) {
 m = m || M; opz = opz || {}; var k = 0, V = S._vec, RI = { 1: 'rgba(77,132,255,0.16)', 2: 'rgba(170,120,255,0.13)', 3: 'rgba(255,170,80,0.13)' };
 function chiuso() { return 1 - k * k * (3 - 2 * k); } // 1 = diedro chiuso, 0 = foglio
 function gradi() { return (1 - chiuso()) * Math.PI / 2; }
 function piani() { var th = gradi(), L = { 1: [[0, 0, 0], [m, 0, 0], [m, m, 0], [0, m, 0]], 2: [[0, 0, 0], [m, 0, 0], [m, 0, m], [0, 0, m]], 3: [[0, 0, 0], [0, m, 0], [0, m, m], [0, 0, m]] }; [1, 2, 3].forEach(function (i) { L[i] = L[i].map(function (P) { return aperto(P, i, th); }); }); return L; }
 function disegna(x, T, st, W, H) {
  var th = gradi(), svan = chiuso(), d = dati(), L = piani(), N = g.DisPezzo3D.scritte(x, W, H), P = d.punti || [], attivo = st.man || st.su || opz.evidenzia && opz.evidenzia() || '', VI = d.solo || [1, 2, 3], spazio = svan > 0.02 && !d.chiuso; x.lineJoin = x.lineCap = 'round';
  function via(A, col, w, tr, chiusa, riemp, zitta) { var Q = A.map(T); x.beginPath(); Q.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); if (chiusa) x.closePath(); if (riemp) { x.fillStyle = riemp; x.fill(); } if (col) { x.strokeStyle = col; x.lineWidth = w || 1; x.setLineDash(tr || []); x.stroke(); x.setLineDash([]); } if (!zitta) Q.forEach(function (q, i) { if (i) N.occupa(Q[i - 1], q); else if (chiusa) N.occupa(Q[Q.length - 1], q); }); }
  function pall(X, col, r) { var q = T(X); x.beginPath(); x.arc(q[0], q[1], r || 3.5, 0, 2 * Math.PI); x.fillStyle = col; x.fill(); N.occupa(q, null, 2); }
  [2, 1, 3].forEach(function (i) { via(L[i], 'rgba(255,255,255,0.35)', 1, null, true, RI[i], true); });
  var angolo = { 1: [1, 2], 2: [2, 2], 3: [3, 2] }; [1, 2, 3].forEach(function (i) { var a = T(L[i][2]), c = [0, 1, 2, 3].reduce(function (s, n) { var q = T(L[i][n]); return [s[0] + q[0] / 4, s[1] + q[1] / 4]; }, [0, 0]), l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; angolo[i] = [a[0] + (c[0] - a[0]) / l * 22, a[1] + (c[1] - a[1]) / l * 22]; });
  via([[-m, 0, 0], [0, 0, 0]], 'rgba(255,255,255,.9)', 2); via([[0, 0, 0], [0, 0, m]], 'rgba(255,255,255,.9)', 1.4);
  if (d.piano) {
   if (spazio) { x.globalAlpha = svan; via(pezzoPiano(d.piano, m).map(mot), '#ff9a6b', 1.2, null, true, 'rgba(255,140,90,0.28)', true); x.globalAlpha = 1; }
   VI.forEach(function (i) { var t = traccia(d.piano, i, m); if (!t) return; via(t.map(function (q) { return aperto(i === 1 ? [-q[0], -q[1], 0] : i === 2 ? [-q[0], 0, q[1]] : [0, q[0], q[1]], i, th); }), LUCE[i], 3); });
  }
  if (d.inclinato) { var q = d.inclinato.q, a = d.inclinato.a, f = d.ribalta || 0; via([[a[0], 0], [a[1], 0], [a[1], m], [a[0], m]].map(function (r) { return rib(q, r[0], r[1], f); }), '#ff9a6b', 1.2, null, true, 'rgba(255,140,90,0.18)', true); }
  function posto(p) { return d.inclinato && d.ribalta ? rib(d.inclinato.q, p.s, p.y, d.ribalta) : mot(p.P); }
  // linee di richiamo sui piani: aprendo i piani diventano quelle del foglio
  if (!d.muto && !d.inclinato) P.forEach(function (p) {
   if (P.length > 2 && attivo.charAt(0) !== p.n) return; var A = p.P, R = [[1, [A[0], 0, 0]], [1, [0, A[1], 0]], [2, [A[0], 0, 0]], [2, [0, 0, A[2]]], [3, [0, A[1], 0]], [3, [0, 0, A[2]]]];
   R.forEach(function (r) { if (VI.indexOf(r[0]) >= 0) via([aperto(r[0] === 1 ? [A[0], A[1], 0] : r[0] === 2 ? [A[0], 0, A[2]] : [0, A[1], A[2]], r[0], th), aperto(r[1], r[0], th)], LUCE[r[0]], attivo.charAt(0) === p.n ? 1.6 : 0.8, null, false, null, true); });
  });
  if (d.figura) VI.forEach(function (i) { via(d.figura.map(function (j) { return aperto(P[j].P, i, th); }), LUCE[i], 2, null, true, RI[i]); });
  (d.lati || []).forEach(function (l) { VI.forEach(function (i) { via(l.map(function (j) { return aperto(P[j].P, i, th); }), LUCE[i], 2.4); }); });
  P.forEach(function (p) {
   if (spazio && !d.muto) { x.globalAlpha = svan * (attivo.charAt(0) === p.n ? 1 : 0.6); VI.forEach(function (i) { via([mot(p.P), aperto(p.P, i, 0)], '#fff', 1, [4, 4], false, null, true); }); x.globalAlpha = 1; }
   VI.forEach(function (i) { pall(aperto(p.P, i, th), LUCE[i]); });
  });
  if (spazio) { x.globalAlpha = svan; if (d.figura) via(d.figura.map(function (j) { return posto(P[j]); }), LUCE[0], 2.4, null, true, 'rgba(255,210,74,0.3)'); (d.lati || []).forEach(function (l) { via(l.map(function (j) { return mot(P[j].P); }), LUCE[0], 3); }); P.forEach(function (p) { pall(posto(p), LUCE[0], 4.5); }); x.globalAlpha = 1; }
  // i nomi per ultimi, sopra a tutto e dove c'è posto
  (d.segni || []).forEach(function (e) { pall(suPianoI(e, th), e.col, 4.5); });
  if (spazio) { x.globalAlpha = svan; P.forEach(function (p) { N.metti(p.n, T(posto(p)), LUCE[0], { px: 15 }); }); x.globalAlpha = 1; }
  if (!d.muto) P.forEach(function (p) { VI.forEach(function (i) { N.metti(p.n + '_' + i, T(aperto(p.P, i, th)), LUCE[i]); }); });
  (d.segni || []).forEach(function (e) { if (e.n) N.metti(e.n, T(suPianoI(e, th)), e.col); });
  if (d.piano) VI.forEach(function (i) { var t = traccia(d.piano, i, m); if (t) { var A = t.map(function (q) { return T(aperto(i === 1 ? [-q[0], -q[1], 0] : i === 2 ? [-q[0], 0, q[1]] : [0, q[0], q[1]], i, th)); }); N.metti('t_' + i, [(A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2], LUCE[i]); } });
  [2, 1, 3].forEach(function (i) { N.metti('π_' + i, angolo[i], LUCE[i], { px: 16, lontano: 0 }); });
 }
 /* dove sta e come si muove ogni punto che si trascina, nelle coordinate del motore */
 function maniglie() {
  var th = gradi(), c = Math.cos(th), s = Math.sin(th), o = tre && g.DisFoglio.sguardo(tre.stato.az * chiuso(), tre.stato.el * chiuso()), L = [];
  opz.tira().forEach(function (q) {
   var A = q.P, a = { n: q.n, dillo: q.dillo, passo: 5, tenue: q.tenue };
   if (q.i === 0) { if (chiuso() < 0.5) return; var l = o ? o.l.map(Math.abs) : [0, 1, 0], n = l[1] >= l[0] && l[1] >= l[2] ? 1 : l[2] >= l[0] ? 2 : 0, E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; a.X = mot(A); a.col = LUCE[0]; a.piano = E.filter(function (_, i) { return i !== n; }); a.vai = function (X) { q.vai([-X[0], -X[1], X[2]]); }; }
   else if (q.i === 1) { a.X = aperto(A, 1, th); a.col = LUCE[1]; a.piano = [[1, 0, 0], [0, c, s]]; a.vai = function (X) { q.vai([-X[0], -X[1] * c - X[2] * s, A[2]]); }; }
   else if (q.i === 2) { a.X = aperto(A, 2, th); a.col = LUCE[2]; a.piano = [[1, 0, 0], [0, 0, 1]]; a.vai = function (X) { q.vai([-X[0], A[1], X[2]]); }; }
   else if (q.i === 3) { a.X = aperto(A, 3, th); a.col = LUCE[3]; a.piano = [[s, -c, 0], [0, 0, 1]]; a.vai = function (X) { q.vai([A[0], X[0] * s - X[1] * c, X[2]]); }; }
   else { var r = q.i === 'x' ? [-1, 0, 0] : q.i === 'z' ? [0, 0, 1] : [0, -c, -s]; a.X = q.i === 'x' ? [-A[0], 0, 0] : q.i === 'z' ? [0, 0, A[2]] : aperto([0, A[1], 0], 1, th); a.col = '#ff9a6b'; a.retta = r; a.vai = function (X) { var v = V.dot(X, r); q.vai([q.i === 'x' ? v : A[0], q.i === 'y' ? v : A[1], q.i === 'z' ? v : A[2]]); }; }
   L.push(a);
  }); return L;
 }
 var tre = null; tre = g.DisPezzo3D.gira(cv, null, { az: 0.55, el: 0.42, nome: opz.nome || 'I tre piani di proiezione in 3D', nascosti: false, limiti: { az: [-0.3, 1.5], el: [-0.2, 1.45] }, occhio: function (st) { return [st.az * chiuso(), st.el * chiuso()]; }, maniglie: opz.tira ? maniglie : null, onGira: opz.onGira,
  scena: { punti: function () { var L = piani(); return L[1].concat(L[2], L[3]); }, disegna: disegna } });
 return { disegna: function () { tre.disegna(); }, apri: function (v) { k = v; tre.disegna(); }, stato: tre.stato };
}
/* punto del piano inclinato mentre ruota di f attorno a t2 (f = π/2: ribaltato su π2); coordinate del motore */
function rib(q, s, y, f) { var c = Math.cos(q.al), k = Math.sin(q.al); return [q.Q[0] + s * c - y * Math.sin(f) * k, -y * Math.cos(f), q.Q[1] + s * k + y * Math.sin(f) * c]; }
/* cursore 0–1 con pulsante che lo fa scorrere da solo */
function corsa(testo, su) {
 var raf = null, v = 0, dir = 1, last = 0, r = h('input', { type: 'range', min: 0, max: 1, step: 0.01, value: 0, 'aria-label': testo }), b = h('button', { class: 'eb prim lb-b pri', text: '▶ ' + testo, onclick: function () { if (raf) { g.cancelAnimationFrame(raf); raf = null; return; } dir = v > 0.5 ? -1 : 1; last = 0; raf = g.requestAnimationFrame(passo); } });
 function mostra() { r.value = v; r.style.setProperty('--p', v * 100 + '%'); } mostra();
 function passo(t) { raf = null; if (!r.isConnected) return; v = Math.max(0, Math.min(1, v + dir * (last ? Math.min(0.05, (t - last) / 1700) : 0))); last = t; mostra(); su(v); if (dir > 0 ? v < 1 : v > 0) raf = g.requestAnimationFrame(passo); }
 r.oninput = function () { if (raf) g.cancelAnimationFrame(raf); raf = null; v = +r.value; mostra(); su(v); };
 var riga = h('div', { class: 'riga' }, [b, r]); riga.zero = function () { if (raf) g.cancelAnimationFrame(raf); raf = null; v = 0; mostra(); su(0); }; return riga;
}

/* ================= tavole a mano: testo del blocco, soluzione calcolata, stampa in scala 1:1 ================= */
/* fogli ISO con 10 mm di margine: il più piccolo che contiene il disegno di base w e altezza a (mm), con spazio per il testo */
function foglioPer(w, a) { var f = [['A4 portrait', 190, 277], ['A4 landscape', 277, 190], ['A3 landscape', 400, 277], ['A3 portrait', 277, 400]], T = 28; for (var i = 0; i < f.length; i++) if (w <= f[i][1] && a + T <= f[i][2]) return f[i][0]; return null; }
function pedici(s) { return s.replace(/_\{(\w+)\}|_(\w)/g, '<sub>$1$2</sub>'); }
function stampa(t, testo, box) {
 var m = 4, w = box[2] - box[0] + 2 * m, a = box[3] - box[1] + 2 * m, f = foglioPer(w, a), mm = 'style="width:' + w + 'mm;height:' + a + 'mm;display:block"', win = g.open('', '_blank'); if (!win) return false;
 win.document.write('<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>' + U.esc(t.titolo) + '</title><style>@page{size:' + (f || 'A3 landscape') + ';margin:10mm}body{font:3.4mm/1.35 system-ui,sans-serif;color:#111;margin:0}section{break-after:page}section:last-child{break-after:auto}h1{font-size:4.4mm;margin:0 0 1mm}p{margin:0 0 2mm}sub{font-size:70%}@media print{button{display:none}}</style></head><body><button onclick="print()">Stampa</button>' +
  '<section><h1>' + U.esc(t.titolo) + ' – scala 1:1</h1><p>' + pedici(U.esc(testo)) + '</p>' + F.svg(t.dati(), box, m, mm) + '</section><section><h1>Soluzione – ' + U.esc(t.titolo) + '</h1><p>' + pedici(U.esc(t.numeri().map(function (x) { return x[0] + ': ' + x[1]; }).join(' · '))) + '</p>' + F.svg(t.dati() + t.soluzione(), box, m, mm) + '</section></body></html>'); win.document.close(); return true;
}
/* strumento "Tavole a mano": elenco di { id, titolo, box, dati(), soluzione(), numeri() }; testi = funzione id → testo */
function tavole(el, lista, testi) {
 stile(); var st = { i: 0, sol: false }, fo = foglio({ box: lista[0].box, fermo: true, nome: 'Tavola' }), dx = h('div', {}), msg = h('div', {});
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [fo.el]), h('div', { class: 'pan' }, [dx, msg])])]));
 function upd() {
  var t = lista[st.i], f = foglioPer(t.box[2] - t.box[0] + 8, t.box[3] - t.box[1] + 8); msg.innerHTML = ''; fo.disegna(sfondo(t.box, { assi: false, libero: t.libero }) + t.dati() + (st.sol ? t.soluzione() : ''), t.box); dx.innerHTML = '';
  dx.appendChild(h('div', { class: 'riga' }, [h('label', { text: 'Tavola' }), U.selettore(lista.map(function (x, i) { return [i, x.titolo]; }), st.i, function (v) { st.i = +v; st.sol = false; upd(); })]));
  dx.appendChild(h('div', { style: 'font-size:16px;line-height:1.5;margin:8px 0', text: testi(t.id) }));
  dx.appendChild(h('div', { class: 'riga' }, [h('button', { class: 'eb prim', text: '🖨 Stampa testo e soluzione', onclick: function () { if (!stampa(t, testi(t.id), t.box)) { msg.innerHTML = ''; msg.appendChild(h('div', { class: 'err', text: 'Il browser ha bloccato la finestra di stampa: consenti le finestre popup per questo sito.' })); } } }), h('button', { class: 'eb', text: st.sol ? 'Nascondi la soluzione' : 'Mostra la soluzione', onclick: function () { st.sol = !st.sol; upd(); } })]));
  dx.appendChild(h('div', { class: 'nt', text: 'Disegnala su un foglio ' + f.replace('portrait', 'verticale').replace('landscape', 'orizzontale') + ' in scala 1:1, con matita, squadre e compasso. In stampa la soluzione sta sulla seconda pagina: scegli 100 %, senza "adatta alla pagina".' }));
  if (st.sol) { dx.appendChild(h('h3', { text: 'Numeri di controllo', style: 'margin-top:14px' })); dx.appendChild(h('div', { class: 'kv', html: U.kvHtml(t.numeri()) })); }
 }
 upd();
}
function stile() { if (g.DisTavolo) g.DisTavolo.stile(); else U.stile(); }

g.DisMonge = { M: M, COL: COL, GIUSTO: GIUSTO, SBAGLIATO: SBAGLIATO, RICH: RICH, pr: pr, mot: mot, daDue: daDue, dist: dist, POS: POS, posizione: posizione, vere: vere, PIANI: PIANI, PIANI2: PIANI2, tipoPiano: tipoPiano, traccia: traccia, pezzoPiano: pezzoPiano, ordina: ordina,
 suPiano: suPiano, ribaltato: ribaltato, rib: rib, area: area, campitura: campitura, seg: seg, spezzata: spezzata, punto: punto, scritta: scritta, sfondo: sfondo, richiami: richiami, tratti: tratti, etichette: etichette, nome: nome, ombraDi: ombraDi, foglio: foglio, g5: g5, aperto: aperto, scena: scena, corsa: corsa, foglioPer: foglioPer, stampa: stampa, tavole: tavole, stile: stile };
if (typeof module !== 'undefined') module.exports = g.DisMonge;
})(typeof window !== 'undefined' ? window : globalThis);
