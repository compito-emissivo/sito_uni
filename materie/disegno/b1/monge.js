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
var h = U.h, M = 65, COL = { 1: '#1c62d1', 2: '#7a3ff2', 3: '#a8570a' }, GIUSTO = '#12854a', SBAGLIATO = '#d6336c', RICH = '#7fa3c7';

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
 if (!opz.nudo) { for (x = Math.ceil(b[0] / 5) * 5; x <= b[2]; x += 5) s += '<line x1="' + x + '" x2="' + x + '" y1="' + (-b[3]) + '" y2="' + (-b[1]) + '" stroke="#9db4c8" stroke-opacity="' + (x % 10 ? 0.22 : 0.42) + '" stroke-width="0.15"/>'; for (y = Math.ceil(b[1] / 5) * 5; y <= b[3]; y += 5) s += '<line y1="' + (-y) + '" y2="' + (-y) + '" x1="' + b[0] + '" x2="' + b[2] + '" stroke="#9db4c8" stroke-opacity="' + (y % 10 ? 0.22 : 0.42) + '" stroke-width="0.15"/>'; }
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
/* dati(): { punti: [{ n, P }], lati: [[i, j]], figura: [i...], piano: {x0, y0, z0}, inclinato: { q, m }, ribalta: φ, muto } */
function scena(cv, dati, m) {
 m = m || M; var st = { az: 0.55, el: 0.42, k: 0 }, presa = null, V = S._vec, att = false;
 function disegna() {
  var dpr = g.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  var x = cv.getContext('2d'), e = st.k * st.k * (3 - 2 * st.k), vi = F.sguardo(st.az * (1 - e), st.el * (1 - e)), th = e * Math.PI / 2, d = dati(), b = [1e9, 1e9, -1e9, -1e9];
  function pp(X) { return [V.dot(X, vi.r), V.dot(X, vi.u)]; }
  var L = { 1: [[0, 0, 0], [m, 0, 0], [m, m, 0], [0, m, 0]], 2: [[0, 0, 0], [m, 0, 0], [m, 0, m], [0, 0, m]], 3: [[0, 0, 0], [0, m, 0], [0, m, m], [0, 0, m]] };
  [1, 2, 3].forEach(function (i) { L[i] = L[i].map(function (P) { var X = aperto(P, i, th), q = pp(X); b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])]; return X; }); });
  var k = Math.min((W - 30) / (b[2] - b[0]), (H - 30) / (b[3] - b[1])), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
  function T(X) { var q = pp(X); return [W / 2 + (q[0] - cx) * k, H / 2 - (q[1] - cy) * k]; }
  function via(A, col, w, tr, chiusa, riemp) { x.beginPath(); A.forEach(function (X, i) { var q = T(X); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); if (chiusa) x.closePath(); if (riemp) { x.fillStyle = riemp; x.fill(); } if (col) { x.strokeStyle = col; x.lineWidth = w || 1; x.setLineDash(tr || []); x.stroke(); x.setLineDash([]); } }
  function pall(X, col, r) { var q = T(X); x.beginPath(); x.arc(q[0], q[1], r || 3.5, 0, 2 * Math.PI); x.fillStyle = col; x.fill(); }
  function scr(X, t, col, dx, dy) { var q = T(X); x.font = 'bold 14px system-ui,sans-serif'; x.fillStyle = col; var z = U.dentro(x, t, q[0] + (dx === undefined ? 6 : dx), q[1] + (dy === undefined ? -6 : dy)); U.scrivi(x, t, z[0], z[1]); }
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
  var RI = { 1: 'rgba(77,132,255,0.16)', 2: 'rgba(170,120,255,0.13)', 3: 'rgba(255,170,80,0.13)' }, CO = { 1: '#7fb0ff', 2: '#c4a1ff', 3: '#ffb766' }, svan = 1 - e;
  [2, 1, 3].forEach(function (i) { via(L[i], 'rgba(255,255,255,0.35)', 1, null, true, RI[i]); });
  scr(L[2][2], 'π_2', '#c4a1ff', 6, 18); scr(L[1][2], 'π_1', '#7fb0ff', 6, -8); scr(L[3][2], 'π_3', '#ffb766', -24, 18);
  x.globalAlpha = 0.9; via([[-m, 0, 0], [0, 0, 0]], '#fff', 2); via([[0, 0, 0], [0, 0, m]], '#fff', 1.4); x.globalAlpha = 1;
  if (d.piano) {
   if (svan > 0.02) { x.globalAlpha = svan; via(pezzoPiano(d.piano, m).map(mot), '#ff9a6b', 1.2, null, true, 'rgba(255,140,90,0.28)'); x.globalAlpha = 1; }
   [1, 2, 3].forEach(function (i) { var t = traccia(d.piano, i, m); if (!t) return; var A = t.map(function (q) { var P = i === 1 ? [-q[0], -q[1], 0] : i === 2 ? [-q[0], 0, q[1]] : [0, q[0], q[1]]; return aperto(P, i, th); }); via(A, CO[i], 3); scr(V.mul(0.5, V.add(A[0], A[1])), 't_' + i, CO[i]); });
  }
  if (d.inclinato) { var q = d.inclinato.q, a = d.inclinato.a, R = [[a[0], 0], [a[1], 0], [a[1], m], [a[0], m]], f = d.ribalta || 0; via(R.map(function (r) { return rib(q, r[0], r[1], f); }), '#ff9a6b', 1.2, null, true, 'rgba(255,140,90,0.18)'); }
  function posto(p) { return d.inclinato && d.ribalta ? rib(d.inclinato.q, p.s, p.y, d.ribalta) : mot(p.P); }
  var P = d.punti || [];
  if (d.figura) [1, 2, 3].forEach(function (i) { via(d.figura.map(function (j) { return aperto(P[j].P, i, th); }), CO[i], 2, null, true, RI[i]); });
  (d.lati || []).forEach(function (l) { [1, 2, 3].forEach(function (i) { via(l.map(function (j) { return aperto(P[j].P, i, th); }), CO[i], 2.4); }); });
  P.forEach(function (p) {
   if (svan > 0.02 && !d.muto) { x.globalAlpha = svan * 0.7; [1, 2, 3].forEach(function (i) { via([mot(p.P), aperto(p.P, i, 0)], '#fff', 1, [4, 4]); }); x.globalAlpha = 1; }
   [1, 2, 3].forEach(function (i) { var X = aperto(p.P, i, th); pall(X, CO[i]); if (!d.muto) scr(X, p.n + '_' + i, CO[i]); });
  });
  if (svan > 0.02) { x.globalAlpha = svan; if (d.figura) via(d.figura.map(function (j) { return posto(P[j]); }), '#ffd24a', 2.4, null, true, 'rgba(255,210,74,0.3)'); (d.lati || []).forEach(function (l) { via(l.map(function (j) { return mot(P[j].P); }), '#ffd24a', 3); }); P.forEach(function (p) { var X = posto(p); pall(X, '#ffd24a', 4.5); scr(X, p.n, '#ffd24a'); }); x.globalAlpha = 1; }
 }
 cv.style.cursor = 'grab'; cv.style.touchAction = 'none';
 cv.addEventListener('pointerdown', function (e) { presa = [e.clientX, e.clientY, st.az, st.el]; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* dito già alzato */ } });
 cv.addEventListener('pointermove', function (e) { if (!presa) return; st.az = Math.max(-0.3, Math.min(1.5, presa[2] + (e.clientX - presa[0]) * 0.009)); st.el = Math.max(-0.2, Math.min(1.45, presa[3] + (e.clientY - presa[1]) * 0.009)); if (!att) { att = true; g.requestAnimationFrame(function () { att = false; disegna(); }); } });
 function lascia() { presa = null; } cv.addEventListener('pointerup', lascia); cv.addEventListener('pointercancel', lascia);
 if (g.DISEGNI) g.DISEGNI.tasti(cv, { tasti: 'frecce = girano la figura (Maiusc = di più) · 0 = vista iniziale', iniziale: function () { st.az = 0.55; st.el = 0.42; disegna(); },
  frecce: function (dx, dy, grande) { var k = grande ? 0.5 : 0.15; st.az = Math.max(-0.3, Math.min(1.5, st.az + dx * k)); st.el = Math.max(-0.2, Math.min(1.45, st.el - dy * k)); disegna(); } });
 function rid() { if (!cv.isConnected) { g.removeEventListener('resize', rid); return; } disegna(); } g.addEventListener('resize', rid);
 return { disegna: disegna, apri: function (k) { st.k = k; disegna(); }, stato: st };
}
/* punto del piano inclinato mentre ruota di f attorno a t2 (f = π/2: ribaltato su π2); coordinate del motore */
function rib(q, s, y, f) { var c = Math.cos(q.al), k = Math.sin(q.al); return [q.Q[0] + s * c - y * Math.sin(f) * k, -y * Math.cos(f), q.Q[1] + s * k + y * Math.sin(f) * c]; }
/* cursore 0–1 con pulsante che lo fa scorrere da solo */
function corsa(testo, su) {
 var raf = null, v = 0, dir = 1, last = 0, r = h('input', { type: 'range', min: 0, max: 1, step: 0.01, value: 0, 'aria-label': testo }), b = h('button', { class: 'eb prim', text: '▶ ' + testo, onclick: function () { if (raf) { g.cancelAnimationFrame(raf); raf = null; return; } dir = v > 0.5 ? -1 : 1; last = 0; raf = g.requestAnimationFrame(passo); } });
 function passo(t) { raf = null; if (!r.isConnected) return; v = Math.max(0, Math.min(1, v + dir * (last ? Math.min(0.05, (t - last) / 1700) : 0))); last = t; r.value = v; su(v); if (dir > 0 ? v < 1 : v > 0) raf = g.requestAnimationFrame(passo); }
 r.oninput = function () { if (raf) g.cancelAnimationFrame(raf); raf = null; v = +r.value; su(v); };
 var riga = h('div', { class: 'riga' }, [b, r]); riga.zero = function () { if (raf) g.cancelAnimationFrame(raf); raf = null; v = 0; r.value = 0; su(0); }; return riga;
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
 suPiano: suPiano, ribaltato: ribaltato, rib: rib, area: area, campitura: campitura, seg: seg, spezzata: spezzata, punto: punto, scritta: scritta, sfondo: sfondo, richiami: richiami, nome: nome, ombraDi: ombraDi, foglio: foglio, g5: g5, aperto: aperto, scena: scena, corsa: corsa, foglioPer: foglioPer, stampa: stampa, tavole: tavole, stile: stile };
if (typeof module !== 'undefined') module.exports = g.DisMonge;
})(typeof window !== 'undefined' ? window : globalThis);
