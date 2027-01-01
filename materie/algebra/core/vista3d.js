/* Algebra lineare · motore di disegno 2D/3D su canvas, comune ai laboratori della materia (nessuna libreria).
 * Coordinate matematiche: z verso l'alto. Visuale: rotazione trascinando lo sfondo, rotellina o pizzico per lo zoom,
 * "maniglie" trascinabili sui punti (si muovono nel piano parallelo allo schermo, con aggancio alla griglia).
 * Da tastiera (js/core/disegni.js): P sceglie la maniglia, le frecce la spostano lungo l'asse che sullo schermo va da quella parte, Pag↑ Pag↓ lungo il terzo;
 * senza maniglia scelta girano la vista. Una maniglia può avere nome (letto ai lettori di schermo) e passo (delle frecce).
 * Gli oggetti si disegnano dentro una scatola [−E, E]³: le rette e i piani vengono tagliati sui bordi della scatola.
 * E = L a zoom normale; dezoomando la scatola si allarga (estensione(L, zoom)), così griglia, assi, rette e piani riempiono ancora
 * il disegno e le maniglie si possono portare più lontano (vettori più lunghi).
 * I numeri qui sono in virgola mobile SOLO per disegnare: i risultati mostrati all'utente vengono da AlgCore (esatto).
 * API: window.AlgVista3D.crea(canvas, opzioni) → vista con .disegna(fn), .maniglie, .vista(nome), .ridisegna().
 *      AlgVista3D._geo: funzioni pure di taglio (testate in tests/vista3d_algebra_test.js). */
(function (g) {
'use strict';
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function addv(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function mulv(k, a) { return [k * a[0], k * a[1], k * a[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function len(a) { return Math.sqrt(dot(a, a)); }

/* retta P + t·v tagliata dalla scatola [−L, L]³ → [A, B] oppure null */
/* semiampiezza della scatola visibile: a zoom < 1 cresce come L/zoom (arrotondata all'intero sopra) */
function estensione(L, zoom) { return zoom < 1 ? Math.max(L, Math.ceil(L / zoom - 1e-9)) : L; }
/* passo di numeri e griglia: circa 6–12 tacche numerate per semiasse */
function passo(E) { return E <= 6 ? 1 : E <= 12 ? 2 : E <= 30 ? 5 : 10; }

function tagliaRetta(P, v, L) {
 var t0 = -Infinity, t1 = Infinity;
 for (var i = 0; i < 3; i++) {
  if (Math.abs(v[i]) < 1e-12) { if (P[i] < -L - 1e-9 || P[i] > L + 1e-9) return null; continue; }
  var a = (-L - P[i]) / v[i], b = (L - P[i]) / v[i]; if (a > b) { var t = a; a = b; b = t; }
  t0 = Math.max(t0, a); t1 = Math.min(t1, b);
 }
 if (t0 > t1) return null;
 return [addv(P, mulv(t0, v)), addv(P, mulv(t1, v))];
}
/* piano n·X = d tagliato dalla scatola → poligono convesso (vertici in ordine) oppure [] */
function tagliaPiano(n, d, L) {
 var V = [], k, c = [-L, L], pts = [];
 for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) for (k = 0; k < 2; k++) V.push([c[a], c[b], c[k]]);
 var E = [];
 for (var i = 0; i < 8; i++) for (var j = i + 1; j < 8; j++) { var df = sub(V[i], V[j]); if ((df[0] !== 0) + (df[1] !== 0) + (df[2] !== 0) === 1) E.push([V[i], V[j]]); }
 E.forEach(function (e) {
  var fa = dot(n, e[0]) - d, fb = dot(n, e[1]) - d;
  if (Math.abs(fa) < 1e-12 && Math.abs(fb) < 1e-12) { pts.push(e[0], e[1]); return; }
  if (fa * fb > 0) return;
  var t = fa / (fa - fb); pts.push(addv(e[0], mulv(t, sub(e[1], e[0]))));
 });
 // togli i doppioni
 var u = []; pts.forEach(function (p) { if (!u.some(function (q) { return len(sub(p, q)) < 1e-9; })) u.push(p); });
 if (u.length < 3) return [];
 var ctr = u.reduce(function (s, p) { return addv(s, mulv(1 / u.length, p)); }, [0, 0, 0]);
 var nn = mulv(1 / len(n), n), e1 = sub(u[0], ctr); e1 = mulv(1 / (len(e1) || 1), e1); var e2 = cross(nn, e1);
 return u.sort(function (p, q) { var a1 = Math.atan2(dot(sub(p, ctr), e2), dot(sub(p, ctr), e1)), a2 = Math.atan2(dot(sub(q, ctr), e2), dot(sub(q, ctr), e1)); return a1 - a2; });
}

/* posto per una scritta larga w (alta 14) vicino al punto p: il primo degli 8 che non copre le scritte già messe e sta nel disegno */
function postoLibero(p, w, occ, W, H, da) {
 var O = [[8, -8], [8, 18], [-8 - w, -8], [-8 - w, 18], [-w / 2, -14], [-w / 2, 25], [8, -25], [8, 35]], primo = null;
 for (var j = 0; j <= O.length; j++) {
  var i = j === 0 ? da : j - 1, x = p[0] + O[i][0], y = p[1] + O[i][1], r = [x - 1, y - 12, x + w + 1, y + 3], q = { i: i, x: x, y: y, r: r };
  if (!primo) primo = q;
  if (r[0] >= 0 && r[1] >= 0 && r[2] <= W && r[3] <= H && !occ.some(function (o) { return r[0] < o[2] && o[0] < r[2] && r[1] < o[3] && o[1] < r[3]; })) return q;
 }
 return primo;
}

var COL = { x: '#ff6b6b', y: '#51cf66', z: '#4dabf7', griglia: 'rgba(159,180,255,0.10)', assi: 'rgba(220,228,255,0.55)', testo: '#dfe6ff' };

function crea(cv, opt) {
 opt = opt || {};
 var W = { L: opt.L || 5, dim: opt.dim || 3, yaw: opt.yaw !== undefined ? opt.yaw : 0.55, pitch: opt.pitch !== undefined ? opt.pitch : 0.42, zoom: 1, zmin: opt.zmin || 0.2, griglia: opt.griglia !== false, scatto: opt.scatto || 0.5 };
 var ctx = cv.getContext('2d'), fn = null, maniglie = [], cam = {}, dpr = 1, Wpx = 0, Hpx = 0;
 function camera() {
  var cy = Math.cos(W.yaw), sy = Math.sin(W.yaw), cp = Math.cos(W.pitch), sp = Math.sin(W.pitch);
  if (W.dim === 2) { cam.r = [1, 0, 0]; cam.u = [0, 1, 0]; cam.f = [0, 0, 1]; }
  else { cam.f = [cp * cy, cp * sy, sp]; cam.r = [-sy, cy, 0]; cam.u = [-sp * cy, -sp * sy, cp]; }
  cam.s = Math.min(Wpx, Hpx) / (2.0 * W.L * (W.dim === 2 ? 1.08 : 1.3)) * W.zoom;
  cam.E = estensione(W.L, W.zoom); cam.p = passo(cam.E);
  cam.D = cam.E * 6;
 }
 function pr(P) { // → [x, y, profondità, fattore]
  var z = dot(P, cam.f), f = W.dim === 2 ? 1 : cam.D / (cam.D - z);
  return [Wpx / 2 + cam.s * f * dot(P, cam.r), Hpx / 2 - cam.s * f * dot(P, cam.u), z, f];
 }
 function dimensiona() {
  dpr = g.devicePixelRatio || 1; var w = cv.clientWidth || cv.width, h = cv.clientHeight || Math.round(w * (opt.rapporto || 0.8));
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  Wpx = w; Hpx = h;
 }
 var items;
 /* primitive per la funzione di disegno: ogni primitiva va in coda con una profondità; si disegna dal fondo */
 var D = {
  punto: function (P, col, lab, r) { var p = pr(P); items.push({ z: p[2] + 0.02, f: function () { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], (r || 5) * Math.sqrt(p[3]), 0, 7); ctx.fill(); ctx.strokeStyle = '#0b1020'; ctx.lineWidth = 1.5; ctx.stroke(); if (lab) testo(p, lab, col); } }); },
  segmento: function (A, B, col, larg, tratt) { var a = pr(A), b = pr(B); items.push({ z: (a[2] + b[2]) / 2, f: function () { ctx.strokeStyle = col; ctx.lineWidth = larg || 2; ctx.setLineDash(tratt ? [6, 5] : []); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]); } }); },
  vettore: function (A, B, col, lab, larg) {
   var a = pr(A), b = pr(B);
   items.push({ z: (a[2] + b[2]) / 2 + 0.01, f: function () {
    var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = larg || 3; ctx.lineCap = 'round';
    if (l < 1) return; var ux = dx / l, uy = dy / l, h = Math.min(14, l * 0.4);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] - ux * h * 0.8, b[1] - uy * h * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - ux * h - uy * h * 0.45, b[1] - uy * h + ux * h * 0.45); ctx.lineTo(b[0] - ux * h + uy * h * 0.45, b[1] - uy * h - ux * h * 0.45); ctx.closePath(); ctx.fill();
    if (lab) testo(b, lab, col);
   } });
  },
  retta: function (P, v, col, lab, tratt) { var s = tagliaRetta(P, v, cam.E); if (!s) return; D.segmento(s[0], s[1], col, 2.5, tratt); if (lab) { var p = pr(s[1]); items.push({ z: 99, f: function () { testo(p, lab, col); } }); } },
  poligono: function (pts, fill, bordo, opz) {
   if (pts.length < 3) return; var P = pts.map(pr), z = P.reduce(function (s, p) { return s + p[2]; }, 0) / P.length;
   items.push({ z: (opz && opz.sotto ? -1000 : 0) + z - 0.05, f: function () { ctx.fillStyle = fill; ctx.beginPath(); P.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill(); if (bordo) { ctx.strokeStyle = bordo; ctx.lineWidth = 1.2; ctx.stroke(); } } });
  },
  piano: function (n, d, col, lab) {
   var P = tagliaPiano(n, d, cam.E); if (!P.length) return;
   D.poligono(P, alfa(col, 0.2), alfa(col, 0.7), { sotto: true }); // i piani (trasparenti) sotto a tutto: rette e punti restano leggibili
   if (lab) { var c = pr(P.reduce(function (s, p) { return addv(s, mulv(1 / P.length, p)); }, [0, 0, 0])); items.push({ z: 99, f: function () { testo(c, lab, col); } }); }
  },
  angoloRetto: function (V0, a, b, col) { // piccolo quadratino in V0 tra le direzioni a e b
   var k = W.L * 0.06, ua = mulv(k / (len(a) || 1), a), ub = mulv(k / (len(b) || 1), b);
   D.segmento(addv(V0, ua), addv(addv(V0, ua), ub), col, 1.5); D.segmento(addv(V0, ub), addv(addv(V0, ua), ub), col, 1.5);
  },
  testo: function (P, t, col) { var p = pr(P); items.push({ z: 100, f: function () { testo(p, t, col); } }); },
  schermo: function (x, y, t, col) { occupati.push([x, y - 12, x + 7 * String(t).length, y + 4]); items.push({ z: 101, f: function () { ctx.fillStyle = col || COL.testo; ctx.font = '13px system-ui,sans-serif'; ctx.fillText(t, x, y); } }); }
 };
 function alfa(c, a) { if (c[0] !== '#') return c; var n = parseInt(c.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
 /* scritte: ognuna prende il primo posto libero attorno al suo punto; si riparte dal posto dell'ultima volta, così non saltellano girando la vista */
 var occupati = [], posti = {};
 function testo(p, t, col) {
  ctx.font = 'bold 14px system-ui,sans-serif'; t = String(t); var w = ctx.measureText(t).width || 8 * t.length, k = t + '|' + col, P = postoLibero(p, w, occupati, Wpx, Hpx, posti[k] || 0); posti[k] = P.i; occupati.push(P.r);
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(11,16,32,0.9)'; ctx.strokeText(t, P.x, P.y); ctx.fillStyle = col || COL.testo; ctx.fillText(t, P.x, P.y);
 }
 function sfondo() {
  var L = cam.E, ps = cam.p, i;
  if (W.griglia) for (i = -L; i <= L; i++) if (i % ps === 0 || i === L || i === -L) { // griglia sul piano z = 0 (un passo ogni ps)
   D.segmento([i, -L, 0], [i, L, 0], COL.griglia, 1); D.segmento([-L, i, 0], [L, i, 0], COL.griglia, 1);
  }
  var ax = W.dim === 2 ? [['x', [1, 0, 0]], ['y', [0, 1, 0]]] : [['x', [1, 0, 0]], ['y', [0, 1, 0]], ['z', [0, 0, 1]]];
  ax.forEach(function (a) {
   D.segmento(mulv(-L, a[1]), mulv(L, a[1]), COL.assi, 1.3);
   var tip = pr(mulv(L * 1.06, a[1])); occupati.push([tip[0] - 5, tip[1] - 8, tip[0] + 6, tip[1] + 8]); items.push({ z: 100, f: function () { ctx.fillStyle = COL[a[0]]; ctx.font = 'bold 15px system-ui,sans-serif'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(11,16,32,0.9)'; ctx.strokeText(a[0], tip[0] - 4, tip[1] + 5); ctx.fillText(a[0], tip[0] - 4, tip[1] + 5); } });
   for (var k = -L; k <= L; k++) if (k && k % ps === 0) { var p = pr(mulv(k, a[1])); (function (p, k) { items.push({ z: p[2], f: function () { ctx.fillStyle = 'rgba(220,228,255,0.6)'; ctx.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3); if (k === L || k === -L) return; if (ps > 1 || Math.abs(k) % (L > 6 ? 2 : 1) === 0 && a[0] !== 'z' || a[0] === 'z' && k % 2 === 0) { var n = String(k).replace('-', '−'); ctx.font = '12px system-ui,sans-serif'; ctx.strokeStyle = 'rgba(11,16,32,0.8)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeText(n, p[0] + 3, p[1] + 13); ctx.fillStyle = 'rgba(220,228,255,0.8)'; ctx.fillText(n, p[0] + 3, p[1] + 13); } } }); })(p, k); }
  });
 }
 var pending = false;
 function ridisegna() { if (pending) return; pending = true; (g.requestAnimationFrame || setTimeout)(function () { pending = false; disegnaOra(); }); }
 function disegnaOra() {
  dimensiona(); camera();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, Wpx, Hpx);
  items = []; occupati = []; sfondo(); if (fn) fn(D, vista);
  maniglie.forEach(function (m) { if (m.attiva && !m.attiva()) return; var p = pr(m.get()); occupati.push([p[0] - 7, p[1] - 7, p[0] + 7, p[1] + 7]); items.push({ z: 102, f: function () { ctx.strokeStyle = m.col || '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 10, 0, 7); ctx.stroke(); if (m !== scelta) return; ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(p[0], p[1], 15, 0, 7); ctx.stroke(); ctx.setLineDash([]); } }); });
  items.sort(function (a, b) { return a.z - b.z; }).forEach(function (it) { it.f(); });
 }
 /* interazione */
 var drag = null;
 function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
 function trova(p) { var best = null, bd = 18; maniglie.forEach(function (m) { if (m.attiva && !m.attiva()) return; var q = pr(m.get()), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = m; } }); return best; }
 var punti = {};
 function dita() { cv.style.touchAction = W.dim === 3 ? 'none' : 'pan-y'; }                      // un piano fermo lascia scorrere la pagina col dito, tranne che da una maniglia
 cv.addEventListener('touchstart', function (e) { if (e.cancelable && (W.dim === 3 || e.touches.length > 1 || trova(pos(e.touches[0])))) e.preventDefault(); }, { passive: false });
 cv.addEventListener('pointerdown', function (e) {
  lascia(); punti[e.pointerId] = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* dito già alzato */ }
  var m = trova(pos(e));
  drag = m ? { m: m, start: pos(e), P0: m.get().slice() } : { ruota: true, last: pos(e) };
  if (Object.keys(punti).length === 2) drag = { pizzico: true, d0: dist2p(), z0: W.zoom };
 });
 function dist2p() { var k = Object.keys(punti), a = punti[k[0]], b = punti[k[1]]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }
 cv.addEventListener('pointermove', function (e) {
  if (!drag) { cv.style.cursor = trova(pos(e)) ? 'grab' : (W.dim === 3 ? 'move' : 'default'); return; }
  punti[e.pointerId] = pos(e); var p = pos(e);
  if (drag.pizzico) { if (Object.keys(punti).length === 2) { W.zoom = Math.max(W.zmin, Math.min(3, drag.z0 * dist2p() / drag.d0)); ridisegna(); } return; }
  if (drag.m) {
   var dx = (p[0] - drag.start[0]) / cam.s, dy = (p[1] - drag.start[1]) / cam.s;
   var Q = addv(drag.P0, addv(mulv(dx, cam.r), mulv(-dy, cam.u))), sc = drag.m.scatto || W.scatto;
   Q = Q.map(function (x) { return Math.max(-cam.E, Math.min(cam.E, Math.round(x / sc) * sc)); });
   if (W.dim === 2) Q[2] = 0;
   drag.m.set(Q); ridisegna(); return;
  }
  if (drag.ruota && W.dim === 3) { W.yaw -= (p[0] - drag.last[0]) * 0.008; W.pitch = Math.max(-1.5, Math.min(1.5, W.pitch + (p[1] - drag.last[1]) * 0.008)); drag.last = p; ridisegna(); }
 });
 function fine(e) { delete punti[e.pointerId]; if (drag && drag.m && drag.m.fine) drag.m.fine(); drag = null; }
 cv.addEventListener('pointerup', fine); cv.addEventListener('pointercancel', fine);
 function ingrandisci(f) { W.zoom = Math.max(W.zmin, Math.min(3, W.zoom * f)); ridisegna(); }
 cv.addEventListener('wheel', function (e) { if (g.DISEGNI && !e.ctrlKey && !g.DISEGNI.rotella(cv)) return; e.preventDefault(); ingrandisci(e.deltaY < 0 ? 1.1 : 1 / 1.1); }, { passive: false });
 /* tastiera */
 var scelta = null, chiude = 0, INIZIO = { yaw: W.yaw, pitch: W.pitch, zoom: 1 };
 function libere() { return maniglie.filter(function (m) { return !m.attiva || m.attiva(); }); }
 function chiudi() { clearTimeout(chiude); if (chiude && scelta && scelta.fine) scelta.fine(); chiude = 0; }
 function lascia() { if (!scelta) return false; chiudi(); scelta = null; ridisegna(); }
 /* la maniglia può essere obbligata su certi punti (angoli notevoli, vettore mai nullo): se non si muove, si prova un passo più lungo */
 function muovi(a, tanto) {
  var m = scelta, P0 = m.get().slice(), s = (m.passo || Math.max(m.scatto || W.scatto, 0.1)) * (tanto ? 4 : 1), sc = m.scatto || W.scatto, k = 1, Q, P;
  do { Q = P0.slice(); Q[a[0]] = Math.max(-cam.E, Math.min(cam.E, Math.round((P0[a[0]] + a[1] * k * s) / sc) * sc)); m.set(Q); P = m.get(); k *= 2; } while (k < 65 && len(sub(P, P0)) < 1e-9);
  clearTimeout(chiude); chiude = setTimeout(chiudi, 250); ridisegna();
 }
 function asse(quale, verso, tanto) {
  if (!scelta || libere().indexOf(scelta) < 0) { scelta = null; if (W.dim === 3 || !libere().length) return false; scelta = libere()[0]; }
  if (quale === 2 && W.dim === 2) return false; camera(); var a = g.DISEGNI.assi(cam.r, cam.u)[quale]; muovi([a[0], a[1] * verso], tanto);
 }
 function racconta() {
  if (!scelta) return W.dim === 3 ? 'vista girata di ' + Math.round(W.yaw * 180 / Math.PI) + '° attorno a z, da ' + Math.round(W.pitch * 180 / Math.PI) + '° di altezza' : '';
  return (scelta.nome || 'punto ' + (libere().indexOf(scelta) + 1) + ' di ' + libere().length) + ': (' + scelta.get().slice(0, W.dim).map(g.DISEGNI.num).join('; ') + ')';
 }
 if (g.DISEGNI) {
  g.DISEGNI.tasti(cv, {
   tasti: function () { var n = libere().length; return (n ? 'P = sceglie un punto · ' : '') + (scelta || W.dim === 2 ? (n ? 'frecce = lo spostano' + (W.dim === 3 ? ', Pag↑ Pag↓ sul terzo asse' : '') + ' (Maiusc = passo grande) · ' : '') : 'frecce = girano la vista · ') + '+ − = zoom · 0 = vista iniziale' + (scelta ? ' · Esc = lascia il punto' : ''); },
   frecce: function (dx, dy, tanto) { if (asse(dx ? 0 : 1, dx || dy, tanto) !== false) return; if (W.dim !== 3) return false; var p = (tanto ? 20 : 5) * Math.PI / 180; W.yaw -= dx * p; W.pitch = Math.max(-1.5, Math.min(1.5, W.pitch - dy * p)); ridisegna(); },
   altri: { p: function () { var L = libere(); if (!L.length) return false; chiudi(); scelta = L[(L.indexOf(scelta) + 1) % L.length]; ridisegna(); }, PageUp: function (e) { return asse(2, 1, e.shiftKey); }, PageDown: function (e) { return asse(2, -1, e.shiftKey); } },
   zoom: ingrandisci, iniziale: function () { for (var k in INIZIO) W[k] = INIZIO[k]; ridisegna(); }, lascia: lascia, dillo: racconta
  });
  cv.addEventListener('blur', lascia);
 }
 if (g.addEventListener) g.addEventListener('resize', ridisegna);

 var VISTE = { '3d': [0.55, 0.42], xy: [-Math.PI / 2, Math.PI / 2 - 1e-3], xz: [-Math.PI / 2, 0], yz: [0, 0] };
 var vista = {
  W: W, maniglie: maniglie, pr: function (P) { camera(); return pr(P); },
  disegna: function (f) { fn = f; ridisegna(); return vista; },
  ridisegna: ridisegna,
  vista: function (nome) { var v = VISTE[nome]; if (v) { W.yaw = v[0]; W.pitch = v[1]; W.zoom = 1; ridisegna(); } },
  imposta: function (o) { for (var k in o) W[k] = o[k]; dita(); ridisegna(); }
 };
 dita(); ridisegna();
 return vista;
}

g.AlgVista3D = { crea: crea, _geo: { tagliaRetta: tagliaRetta, tagliaPiano: tagliaPiano, cross: cross, dot: dot, estensione: estensione, passo: passo, postoLibero: postoLibero } };
if (typeof module !== 'undefined') module.exports = g.AlgVista3D;
})(typeof window !== 'undefined' ? window : globalThis);
