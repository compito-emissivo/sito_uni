/* Disegno tecnico · foglio e pezzo in 3D (DisFoglio): dalle viste calcolate (DisSolidi) al disegno SVG in millimetri, con i tipi di
 * linea UNI EN ISO 128-2 (01.2 continua grossa, 02.1 a tratti fine, 04.1 mista fine, 01.1 continua fine); disposizione delle viste
 * secondo il metodo del primo diedro (o del terzo); pezzo in 3D da girare col dito o col mouse, ombreggiato, con le linee nascoste tolte. */
(function (g) {
'use strict';
var S = g.DisSolidi || (typeof require !== 'undefined' ? require('./solidi.js') : null), V = S._vec;
var GAP = 20, INCH = '#1b2233';
/* larghezza (mm) e tratto (mm) di ogni tipo di linea: gruppo 0,7 – 0,35; tratti 12d/3d, tratto lungo 24d, punto 0,5d */
var STILE = {
 v: { w: 0.7, d: '' }, n: { w: 0.35, d: '3 1.05' }, a: { w: 0.35, d: '8 1.05 0.3 1.05' }, f: { w: 0.35, d: '' }, g: { w: 0.7, d: '8 1.5 0.5 1.5' }, p: { w: 0.35, d: '8 1.05 0.3 1.05 0.3 1.05' }
};
function n2(x) { return Math.round(x * 1000) / 1000; }
function att(t, col, w) { var s = STILE[t]; return ' fill="none" stroke="' + (col || INCH) + '" stroke-width="' + (w || s.w) + '" stroke-linecap="' + (t === 'v' ? 'round' : 'butt') + '"' + (s.d ? ' stroke-dasharray="' + s.d + '"' : ''); }
/* ogni disegno è in mm con l'asse y verso l'alto: qui si ribalta */
function linea(a, b, t, o, col, w) { return '<line x1="' + n2(o[0] + a[0]) + '" y1="' + n2(-(o[1] + a[1])) + '" x2="' + n2(o[0] + b[0]) + '" y2="' + n2(-(o[1] + b[1])) + '"' + att(t, col, w) + '/>'; }
function arco(c, o, col, w) {
 if (c.intero || c.a1 - c.a0 > 2 * Math.PI - 1e-3) return '<circle cx="' + n2(o[0] + c.c[0]) + '" cy="' + n2(-(o[1] + c.c[1])) + '" r="' + n2(c.r) + '"' + att(c.tipo, col, w) + '/>';
 function p(t) { return n2(o[0] + c.c[0] + c.r * Math.cos(t)) + ' ' + n2(-(o[1] + c.c[1] + c.r * Math.sin(t))); }
 return '<path d="M' + p(c.a0) + 'A' + n2(c.r) + ' ' + n2(c.r) + ' 0 ' + (c.a1 - c.a0 > Math.PI ? 1 : 0) + ' 0 ' + p(c.a1) + '"' + att(c.tipo, col, w) + '/>';
}
function curva(c, o, col, w) { return '<path d="M' + c.p.map(function (p) { return n2(o[0] + p[0]) + ' ' + n2(-(o[1] + p[1])); }).join('L') + '"' + att(c.tipo, col, w) + '/>'; }
/* disegno di una vista calcolata, spostata di o; opz: {assi, nascoste, col} */
function vista(R, o, opz) {
 opz = opz || {}; var s = '', ord = { a: 0, n: 1, v: 2 };
 if (R.tratteggi) R.tratteggi.forEach(function (h) { s += linea(h.a, h.b, 'f', o, opz.col); });
 var E = (opz.assi === false ? [] : R.assi || []).concat(R.linee).map(function (l) { return [ord[l.tipo], linea(l.a, l.b, l.tipo, o, opz.col), l.tipo]; })
  .concat(R.archi.map(function (c) { return [ord[c.tipo], arco(c, o, opz.col), c.tipo]; }), R.curve.map(function (c) { return [ord[c.tipo], curva(c, o, opz.col), c.tipo]; }));
 E.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (e) { if (e[2] !== 'n' || opz.nascoste !== false) s += e[1]; }); return s;
}
/* posto dell'origine di ogni vista sul foglio: A in (0, 0). dim = [larghezza X, profondità Y, altezza Z]; pezzo con lo spigolo in (0, 0, 0).
 * Primo diedro (europeo): B sotto, E sopra, C (da sinistra) a destra, D (da destra) a sinistra, F all'estrema destra. Terzo diedro: scambiate. */
function posti(dim, metodo, gap) {
 var W = dim[0], D = dim[1], H = dim[2], G = gap || GAP, e = metodo !== 'III';
 return { A: [0, 0], B: [0, e ? -G - D : H + G], E: [0, e ? H + G + D : -G], C: [e ? W + G + D : -G, 0], D: [e ? -G - D : W + G, 0], F: [e ? W + G + D + G + W : W + G + D + G + W, 0] };
}
/* rettangolo occupato dalla vista v, in coordinate del foglio [x0, y0, x1, y1] */
function campo(dim, v, o) { var W = dim[0], D = dim[1], H = dim[2]; return { A: [0, 0, W, H], B: [0, 0, W, D], C: [-D, 0, 0, H], D: [0, 0, D, H], E: [0, -D, W, 0], F: [-W, 0, 0, H] }[v].map(function (x, i) { return x + o[i % 2]; }); }
function svg(corpo, box, m, extra) { m = m === undefined ? 8 : m; var w = box[2] - box[0] + 2 * m, h = box[3] - box[1] + 2 * m; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [n2(box[0] - m), n2(-box[3] - m), n2(w), n2(h)].join(' ') + '" ' + (extra || '') + '>' + corpo + '</svg>'; }
/* simbolo grafico del metodo (UNI EN ISO 5456-2): tronco di cono e cerchi; primo diedro: tronco a sinistra dei cerchi; terzo diedro: tronco a destra; la base minore è sempre a sinistra */
function simbolo(metodo) {
 var e = metodo !== 'III', xc = e ? 0 : 19, o = e ? 24 : 6, q = [0, 0], a = 2.5, b = 5;
 var s = linea([xc, -a], [xc, a], 'v', q) + linea([xc + 10, -b], [xc + 10, b], 'v', q) + linea([xc, -a], [xc + 10, -b], 'v', q) + linea([xc, a], [xc + 10, b], 'v', q) + arco({ c: [o, 0], r: 5, tipo: 'v', intero: true }, q) + arco({ c: [o, 0], r: 2.5, tipo: 'v', intero: true }, q) + linea([-3, 0], [32, 0], 'a', q) + linea([o, -7], [o, 7], 'a', q);
 return svg(s, [-3, -7, 32, 7], 1);
}

/* ================= pezzo in 3D ================= */
function sguardo(az, el) { var l = [Math.sin(az) * Math.cos(el), Math.cos(az) * Math.cos(el), -Math.sin(el)], r = V.unit(V.cross(l, [0, 0, 1])); return { l: l, r: r, u: V.cross(r, l) }; }
var LUCE = V.unit([-0.45, -0.75, 0.9]);
/* colore della faccia colpita dal raggio che passa per il punto p del piano di vista: null se non colpisce nulla */
function colpito(sup, sol, vi, p) {
 var O = V.mad(V.add(V.mul(p[0], vi.r), V.mul(p[1], vi.u)), -400, vi.l), ts = [], i, tmp;
 for (i = 0; i < sup.length; i++) { tmp = []; S._radici(sup[i], O, vi.l, tmp); tmp.forEach(function (t) { if (t > 0) ts.push([t, sup[i]]); }); }
 ts.sort(function (a, b) { return a[0] - b[0]; });
 for (i = 0; i + 1 < ts.length; i++) if (ts[i + 1][0] - ts[i][0] > 1e-6 && sol.dentro(V.mad(O, (ts[i][0] + ts[i + 1][0]) / 2, vi.l))) { var X = V.mad(O, ts[i][0], vi.l), n = S._geo.normale(ts[i][1], X); if (!n) return null; if (V.dot(n, vi.l) > 0) n = V.mul(-1, n); return { X: X, n: n, S: ts[i][1] }; }
 return null;
}
/* crea(canvas, solido, {az, el, frecce: {A: true, ...}, onGira}) → { solido(s), disegna(), vista(az, el) } */
/* più pezzi insieme: [{ solido, col: [r, g, b] }]; il primo colpito dallo sguardo */
function insieme(sol) {
 var P = sol.map(function (q) { return { sup: S.superfici(q.solido), sol: q.solido, col: q.col }; }), b = sol.reduce(function (a, q) { var k = q.solido.box; return [k[0].map(function (x, i) { return Math.min(a[0][i], x); }), k[1].map(function (x, i) { return Math.max(a[1][i], x); })]; }, [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]]);
 return { box: b, pezzi: P, elenco: sol.map(function (q) { return { solido: q.solido }; }) };
}
function finestre(I, vi) { I.pezzi.forEach(function (q) { var w = [1e9, 1e9, -1e9, -1e9]; for (var i = 0; i < 8; i++) { var X = [q.sol.box[i & 1][0], q.sol.box[i >> 1 & 1][1], q.sol.box[i >> 2 & 1][2]], a = V.dot(X, vi.r), z = V.dot(X, vi.u); w = [Math.min(w[0], a), Math.min(w[1], z), Math.max(w[2], a), Math.max(w[3], z)]; } q.w = w; }); }
function colpitoInsieme(I, vi, p) { var m = null, d = Infinity; I.pezzi.forEach(function (q) { if (p[0] < q.w[0] || p[0] > q.w[2] || p[1] < q.w[1] || p[1] > q.w[3]) return; var c = colpito(q.sup, q.sol, vi, p); if (c) { var t = V.dot(c.X, vi.l); if (t < d) { d = t; m = c; m.col = q.col; } } }); return m; }
function gira3D(cv, sol, opz) {
 opz = opz || {}; var st = { az: opz.az === undefined ? 0.6 : opz.az, el: opz.el === undefined ? 0.5 : opz.el, sol: null, sup: null, ins: null }, presa = null, fine = null;
 function metti(q) { if (Array.isArray(q)) { st.ins = insieme(q); st.sol = st.ins; } else { st.ins = null; st.sol = q; } st.sup = null; }
 metti(sol);
 function ombre(W, H, k, c, vi, passo) {
  var w = Math.ceil(W / passo), h = Math.ceil(H / passo), im = document.createElement('canvas'); im.width = w; im.height = h; var x = im.getContext('2d'), D = x.createImageData(w, h);
  for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { var pt = [((i + 0.5) * passo - W / 2) / k + c[0], (H / 2 - (j + 0.5) * passo) / k + c[1]], q = st.ins ? colpitoInsieme(st.ins, vi, pt) : colpito(st.sup, st.sol, vi, pt); if (!q) continue; var m = 0.38 + 0.62 * Math.max(0, V.dot(q.n, LUCE)), z = 4 * (j * w + i), col = q.S.taglio ? [255, 150, 90] : q.col || [126, 160, 235]; D.data[z] = col[0] * m; D.data[z + 1] = col[1] * m; D.data[z + 2] = col[2] * m; D.data[z + 3] = 255; }
  x.putImageData(D, 0, 0); return im;
 }
 function disegna(veloce) {
  var dpr = g.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; if (cv.width !== Math.round(W * dpr)) cv.width = Math.round(W * dpr); if (cv.height !== Math.round(H * dpr)) cv.height = Math.round(H * dpr);
  var x = cv.getContext('2d'), vi = sguardo(st.az, st.el), b = st.sol.box, C = [0, 1, 2].map(function (i) { return (b[0][i] + b[1][i]) / 2; }), dg = V.len(V.sub(b[1], b[0])), k = Math.min(W, H * 1.15) / (dg * (opz.frecce ? 1.35 : 1.08)), c = [V.dot(C, vi.r), V.dot(C, vi.u)];
  if (st.ins) finestre(st.ins, vi); else if (!st.sup) st.sup = S.superfici(st.sol);
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.imageSmoothingEnabled = true; var ps = veloce ? 4 : 2, im = ombre(W, H, k, c, vi, ps); x.drawImage(im, 0, 0, im.width * ps, im.height * ps);
  function P(p) { return [W / 2 + (p[0] - c[0]) * k, H / 2 - (p[1] - c[1]) * k]; } function T(X) { return P([V.dot(X, vi.r), V.dot(X, vi.u)]); }
  if (st.ins && veloce) return; // con molti pezzi gli spigoli si ricalcolano solo da fermi
  var R = S.vista(st.ins ? st.ins.elenco : st.sol, vi, { soloVisibili: true, senzaAssi: true }); x.strokeStyle = '#f2f5ff'; x.lineWidth = 1.6; x.lineCap = 'round'; x.beginPath();
  R.linee.forEach(function (l) { var a = P(l.a), z = P(l.b); x.moveTo(a[0], a[1]); x.lineTo(z[0], z[1]); });
  R.curve.forEach(function (q) { q.p.forEach(function (p, i) { var a = P(p); if (i) x.lineTo(a[0], a[1]); else x.moveTo(a[0], a[1]); }); });
  R.archi.forEach(function (q) { var a = P(q.c); x.moveTo(a[0] + q.r * k * Math.cos(q.a0), a[1] - q.r * k * Math.sin(q.a0)); x.arc(a[0], a[1], q.r * k, -q.a0, -q.a1, true); }); x.stroke();
  if (opz.frecce) Object.keys(opz.frecce).forEach(function (n) { // freccia che indica da dove si guarda
   var lv = S.VISTE[n].l, i = Math.abs(lv[0]) > 0.5 ? 0 : Math.abs(lv[1]) > 0.5 ? 1 : 2, F = C.slice(); F[i] = lv[i] > 0 ? b[0][i] : b[1][i]; var a = T(V.mad(F, -dg * 0.3, lv)), z = T(V.mad(F, -dg * 0.05, lv)), an = Math.atan2(z[1] - a[1], z[0] - a[0]);
   x.strokeStyle = x.fillStyle = '#ffd24a'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(z[0], z[1]); x.stroke(); x.beginPath(); x.moveTo(z[0], z[1]); x.lineTo(z[0] - 11 * Math.cos(an - 0.42), z[1] - 11 * Math.sin(an - 0.42)); x.lineTo(z[0] - 11 * Math.cos(an + 0.42), z[1] - 11 * Math.sin(an + 0.42)); x.fill();
   x.font = 'bold 15px system-ui,sans-serif'; x.fillText(n, Math.max(4, Math.min(W - 14, a[0] - 14 * Math.cos(an) - 5)), Math.max(14, Math.min(H - 4, a[1] - 14 * Math.sin(an) + 5)));
  });
 }
 cv.style.touchAction = 'none'; cv.style.cursor = 'grab'; var att = false;
 cv.addEventListener('pointerdown', function (e) { presa = [e.clientX, e.clientY, st.az, st.el]; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* dito già alzato */ } });
 cv.addEventListener('pointermove', function (e) { if (!presa) return; st.az = presa[2] + (e.clientX - presa[0]) * 0.011; st.el = Math.max(-1.5, Math.min(1.5, presa[3] + (e.clientY - presa[1]) * 0.011)); if (!att) { att = true; g.requestAnimationFrame(function () { att = false; disegna(true); }); } });
 function lascia() { if (!presa) return; presa = null; clearTimeout(fine); fine = setTimeout(function () { disegna(); }, 60); } cv.addEventListener('pointerup', lascia); cv.addEventListener('pointercancel', lascia);
 function rid() { if (!cv.isConnected) { g.removeEventListener('resize', rid); return; } disegna(); } g.addEventListener('resize', rid);
 g.requestAnimationFrame(function () { disegna(); }); // prima figura da sola: chi crea il pezzo non deve ricordarsi di disegnarlo
 return { disegna: disegna, solido: function (s, veloce) { metti(s); disegna(veloce); }, vista: function (az, el) { st.az = az; st.el = el; disegna(); }, frecce: function (f) { opz.frecce = f; } };
}

g.DisFoglio = { GAP: GAP, STILE: STILE, INCH: INCH, linea: linea, arco: arco, curva: curva, vista: vista, posti: posti, campo: campo, svg: svg, simbolo: simbolo, sguardo: sguardo, colpito: colpito, gira3D: gira3D };
if (typeof module !== 'undefined') module.exports = g.DisFoglio;
})(typeof window !== 'undefined' ? window : globalThis);
