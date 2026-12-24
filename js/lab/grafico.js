/* Lab.grafico(o): grafico cartesiano da leggere col mouse, col dito o con le frecce, con tabella dei valori.
 * o = { titolo, nome (per i lettori di schermo), alto: 190,
 *       x: {nome, unita, min, max, log}, y: {nome, unita, min, max, log, daZero: true} (min e max mancanti: calcolati dai dati),
 *       serie: [{id, nome, breve, colore, tratto, punti: [[x, y], ...] | f: function (x), largo, fioca, muta, area: 0..1 (riempie fino all'asse, solo con punti)}],
 *       segni: [{x | y, nome, colore}] rette di riferimento, fasce: [{x0, x1, nome, colore}], punti: [{x, y, nome, colore, vuoto}],
 *       cifre: 3, onx(x) clic o trascinamento sul grafico }
 * G = { el, metti(o2) cambia solo i campi dati e ridisegna, leggi(x) mette il punto di lettura, valore(id, x) }.
 * Colori delle serie: Lab.SERIE in ordine fisso; ogni serie ha anche un tratteggio diverso, così non conta solo il colore. */
(function (g) {
'use strict';
var L = g.Lab || (typeof require !== 'undefined' ? require('./lab.js') : null), D = g.document;

/* ---------- parti senza DOM (provate in tests/lab_test.js) ---------- */
/* tacche di un asse: {v: valori, t: testi, fattore: esponente raccolto (0 = nessuno)} */
function tacche(a, b, n, log) {
 var v = [], t = [], i;
 if (log) {
  var e0 = Math.ceil(Math.log10(a) - 1e-9), e1 = Math.floor(Math.log10(b) + 1e-9), pd = Math.max(1, Math.ceil((e1 - e0 + 1) / Math.max(2, n)));
  if (e1 - e0 < 1) { [1, 2, 5].forEach(function (m) { for (var e = Math.floor(Math.log10(a)); e <= Math.ceil(Math.log10(b)); e++) { var q = m * Math.pow(10, e); if (q >= a * (1 - 1e-9) && q <= b * (1 + 1e-9)) v.push(q); } }); v.sort(function (p, q) { return p - q; }); return { v: v, t: v.map(function (q) { return L.num(q, 1); }), fattore: 0 }; }
  for (i = e0; i <= e1; i += pd) { v.push(Math.pow(10, i)); t.push(i === 0 ? '1' : i === 1 ? '10' : '10' + L._core.esponente(i)); }
  return { v: v, t: t, fattore: 0 };
 }
 var p = L.passoComodo(b - a, n), M = Math.max(Math.abs(a), Math.abs(b)), f = M >= 1e5 || (M > 0 && M < 1e-2) ? Math.floor(Math.log10(M) + 1e-9) : 0, ps = p / Math.pow(10, f), nd = Math.max(0, -Math.floor(Math.log10(ps) + 1e-9));
 for (i = Math.ceil(a / p - 1e-9); i * p <= b + p * 1e-9; i++) { v.push(i * p); t.push(L.dec(i * ps, nd)); }
 return { v: v, t: t, fattore: f };
}
/* valore di una serie in x: funzione, oppure interpolazione lineare tra i punti (NaN fuori) */
function valore(s, X) {
 if (s.f) return s.f(X);
 var P = s.punti; if (!P || !P.length || X < P[0][0] - 1e-12 || X > P[P.length - 1][0] + 1e-12) return NaN;
 var a = 0, b = P.length - 1; while (b - a > 1) { var m = (a + b) >> 1; if (P[m][0] <= X) a = m; else b = m; }
 if (a === b || P[b][0] === P[a][0]) return P[a][1];
 var q = Math.max(0, Math.min(1, (X - P[a][0]) / (P[b][0] - P[a][0]))); return P[a][1] + (P[b][1] - P[a][1]) * q;
}
/* estremi dell'asse y dai dati visibili tra x0 e x1 */
function estremi(serie, x0, x1, logx, y) {
 var a = Infinity, b = -Infinity;
 function vedi(v) { if (!isFinite(v) || (y.log && v <= 0)) return; if (v < a) a = v; if (v > b) b = v; }
 serie.forEach(function (s) { if (s.nascosta) return; if (s.f) { for (var i = 0; i <= 120; i++) vedi(s.f(logx ? x0 * Math.pow(x1 / x0, i / 120) : x0 + (x1 - x0) * i / 120)); } else (s.punti || []).forEach(function (p) { if (p[0] >= x0 && p[0] <= x1) vedi(p[1]); }); });
 if (a > b) { a = y.log ? 0.1 : 0; b = 1; }
 if (y.log) { a = Math.pow(10, Math.floor(Math.log10(a) + 1e-9)); b = Math.pow(10, Math.ceil(Math.log10(b) - 1e-9)); if (a === b) b *= 10; }
 else { if (y.daZero !== false && a > 0) a = 0; if (y.daZero !== false && b < 0) b = 0; if (a === b) { b += Math.abs(b) || 1; } var d = (b - a) * 0.06; if (b !== 0) b += d; if (a !== 0) a -= d; }
 return [y.min === undefined ? a : y.min, y.max === undefined ? b : y.max];
}

/* ---------- grafico ---------- */
function grafico(o) {
 L.stile(); var h = L.h, C = L.COL;
 var cv = h('canvas', { tabindex: '0', role: 'slider', 'aria-label': 'Grafico: ' + (o.nome || o.titolo || ''), 'data-tasti': 'frecce sinistra e destra leggono i valori lungo il grafico (Maiusc = passo grande)' }), leg = h('div', { class: 'lb-leg' }), tab = h('details', {}, [h('summary', { text: 'Valori in tabella' })]), corpoT = h('div', { style: 'overflow-x:auto;max-width:100%', tabindex: '-1' }), el = h('div', { class: 'lb-gr' }, [o.titolo ? h('div', { class: 'tit', text: o.titolo }) : null, leg, cv, o.tabella === false ? null : tab]);
 tab.appendChild(corpoT); var x = cv.getContext('2d'), dpr = 1, W = 0, H = 0, F = 13, att = 0, xr = null, tasto = false, R = null, chiaveL = '';
 function colore(s, i) { return s.colore || L.SERIE[i % L.SERIE.length]; }
 function tratto(s, i) { return s.tratto || L.TRATTI[i % L.TRATTI.length]; }
 function visibili() { return (o.serie || []).filter(function (s) { return !s.nascosta; }); }
 function chiedi() { if (!att) att = g.requestAnimationFrame(function () { att = 0; if (cv.isConnected) disegna(); }); }
 function fonte(p, d) { x.font = (p || 400) + ' ' + (d || F) + 'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; }
 /* scritte con pedici ed esponenti veri ("P_A", "x^{2}"), con l'allineamento e il carattere correnti */
 function pz(t) { return L._core && L._core.pezzi ? L._core.pezzi(t) : [{ t: String(t), l: 0 }]; }
 function piccolo(f) { return f.replace(/([\d.]+)px/, function (m, n) { return n * 0.74 + 'px'; }); }
 function lar(t) { var P = pz(t), f = x.font, w = 0; P.forEach(function (q) { x.font = q.l ? piccolo(f) : f; w += x.measureText(q.t).width; }); x.font = f; return w; }
 function txt(t, X, Y) {
  var P = pz(t); if (P.length < 2 && !(P[0] && P[0].l)) { x.fillText(t, X, Y); return; } var f = x.font, al = x.textAlign, w = lar(t), d = parseFloat(/([\d.]+)px/.exec(f)[1]), a = al === 'right' ? X - w : al === 'center' ? X - w / 2 : X; x.textAlign = 'left';
  P.forEach(function (q) { x.font = q.l ? piccolo(f) : f; x.fillText(q.t, a, Y + (q.l < 0 ? d * 0.24 : q.l > 0 ? -d * 0.38 : 0)); a += x.measureText(q.t).width; }); x.font = f; x.textAlign = al;
 }
 function misura() {
  W = cv.clientWidth; if (!W) return false; H = o.alto || 190; var car = Math.max(1, Math.min(1.35, parseFloat(getComputedStyle(D.documentElement).fontSize) / 16 || 1)); F = 12.5 * car; H = Math.round(H * (1 + (car - 1) * 0.6));
  dpr = Math.min(g.devicePixelRatio || 1, 3); if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px'; } return true;
 }
 function titoloAsse(a, f) { return a.nome + (a.unita || f ? ' (' + (f ? '10' + L._core.esponente(f) + (a.unita ? ' ' : '') : '') + (a.unita || '') + ')' : ''); }
 function legenda() {
  var S = visibili().filter(function (s) { return !s.muta; }), k = S.map(function (s) { return s.nome + colore(s, o.serie.indexOf(s)); }).join('|'); if (k === chiaveL) return; chiaveL = k; leg.innerHTML = '';
  if (S.length < 2 && !o.legenda) return;
  S.forEach(function (s) { var i = o.serie.indexOf(s), tr = tratto(s, i); leg.appendChild(h('span', { html: '<svg width="24" height="8" aria-hidden="true"><line x1="1" y1="4" x2="23" y2="4" stroke="' + colore(s, i) + '" stroke-width="3" ' + (tr.length ? 'stroke-dasharray="' + tr.join(' ') + '"' : '') + '/></svg>' + L.esc(s.nome) })); });
 }
 function disegna() {
  if (!misura()) return; legenda();
  var X = o.x, Y = o.y || {}, S = visibili(), ys = estremi(S, X.min, X.max, X.log, Y), y0 = ys[0], y1 = ys[1], alt = H - F * 4.4, ty = tacche(y0, y1, Math.max(2, Math.floor(alt / (F * 2.4))), Y.log), tx, i;
  fonte(); var mL = 10; ty.t.forEach(function (t) { mL = Math.max(mL, x.measureText(t).width); }); mL += 12;
  var mR = 14; if (o.etichette !== false) S.forEach(function (s) { if (s.breve) mR = Math.max(mR, lar(s.breve) + 14); });
  var mT = F * (/_/.test(Y.nome || '') ? 1.95 : 1.7), mB = F * 2.75, w = W - mL - mR, hh = H - mT - mB; tx = tacche(X.min, X.max, Math.max(2, Math.floor(w / (F * 5))), X.log);
  function px(v) { return mL + w * (X.log ? Math.log(v / X.min) / Math.log(X.max / X.min) : (v - X.min) / (X.max - X.min)); }
  function py(v) { return mT + hh * (1 - (Y.log ? Math.log(Math.max(v, 1e-300) / y0) / Math.log(y1 / y0) : (v - y0) / (y1 - y0))); }
  function daPx(p) { var q = Math.max(0, Math.min(1, (p - mL) / w)); return X.log ? X.min * Math.pow(X.max / X.min, q) : X.min + (X.max - X.min) * q; }
  R = { px: px, py: py, daPx: daPx, mL: mL, w: w, mT: mT, hh: hh };
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = 'round'; x.lineJoin = 'round';
  (o.fasce || []).forEach(function (f) { var a = px(Math.max(f.x0, X.min)), b = px(Math.min(f.x1, X.max)); if (b <= a) return; x.fillStyle = f.colore || 'rgba(159,180,255,.12)'; x.fillRect(a, mT, b - a, hh); });
  x.lineWidth = 1; x.strokeStyle = C.griglia; x.fillStyle = C.mu; fonte(); x.textAlign = 'right'; x.textBaseline = 'middle';
  ty.v.forEach(function (v, j) { var p = Math.round(py(v)) + 0.5; x.beginPath(); x.moveTo(mL, p); x.lineTo(mL + w, p); x.stroke(); x.fillText(ty.t[j], mL - 7, p); });
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; var ult = -99;
  tx.v.forEach(function (v, j) { var p = Math.round(px(v)) + 0.5, lw = x.measureText(tx.t[j]).width; x.beginPath(); x.moveTo(p, mT); x.lineTo(p, mT + hh); x.stroke(); if (p - lw / 2 > ult + 6) { x.fillText(tx.t[j], Math.max(mL + lw / 2 - 6, Math.min(W - lw / 2 - 2, p)), mT + hh + F * 1.15); ult = p + lw / 2; } });
  x.strokeStyle = C.bordo; x.beginPath(); x.moveTo(mL + 0.5, mT); x.lineTo(mL + 0.5, mT + hh + 0.5); x.lineTo(mL + w, mT + hh + 0.5); x.stroke();
  x.fillStyle = C.mu; x.textAlign = 'left'; txt(titoloAsse(Y, ty.fattore), 3, F * 1.05); x.textAlign = 'right'; txt(titoloAsse(X, tx.fattore), W - 4, H - 4);
  // rette di riferimento
  (o.segni || []).forEach(function (s) {
   x.save(); x.strokeStyle = s.colore || C.mu; x.lineWidth = 1.5; x.setLineDash([6, 4]); x.beginPath(); fonte(400, F * 0.96); x.fillStyle = C.tx;
   if (s.x !== undefined) { if (s.x < X.min || s.x > X.max) { x.restore(); return; } var p = px(s.x); x.moveTo(p, mT); x.lineTo(p, mT + hh); x.stroke(); if (s.nome) { var lw = lar(s.nome), dx = p + lw + 10 > mL + w; var yt = mT + F * (s.basso ? 2.6 : 1.1); x.setLineDash([]); x.fillStyle = 'rgba(11,16,32,.85)'; x.fillRect(dx ? p - lw - 8 : p + 3, yt - F, lw + 5, F * 1.32); x.fillStyle = C.tx; x.textAlign = dx ? 'right' : 'left'; txt(s.nome, p + (dx ? -5 : 5), yt); } }
   else { if (s.y < y0 || s.y > y1) { x.restore(); return; } var q = py(s.y); x.moveTo(mL, q); x.lineTo(mL + w, q); x.stroke(); if (s.nome) { x.textAlign = s.aSinistra ? 'left' : 'right'; txt(s.nome, s.aSinistra ? mL + 6 : mL + w - 4, q - 5 < mT + F ? q + F * 1.1 : q - 5); } }
   x.restore();
  });
  x.save(); x.beginPath(); x.rect(mL - 1, mT - 3, w + 3, hh + 6); x.clip();
  S.forEach(function (s) {
   var k = o.serie.indexOf(s), aperto = false; x.save(); x.strokeStyle = colore(s, k); x.lineWidth = s.largo || 2.2; if (s.fioca) x.globalAlpha = 0.45; x.setLineDash(tratto(s, k)); x.beginPath();
   function va(a, b) { if (!isFinite(b) || (Y.log && b <= 0)) { aperto = false; return; } var P = px(a), Q = Math.max(mT - 400, Math.min(mT + hh + 400, py(b))); if (aperto) x.lineTo(P, Q); else { x.moveTo(P, Q); aperto = true; } }
   if (s.area && s.punti && s.punti.length > 1) { x.save(); x.globalAlpha = s.area; x.fillStyle = colore(s, k); x.beginPath(); s.punti.forEach(function (p, j) { x[j ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); x.lineTo(px(s.punti[s.punti.length - 1][0]), py(Y.log ? y0 : Math.max(y0, 0))); x.lineTo(px(s.punti[0][0]), py(Y.log ? y0 : Math.max(y0, 0))); x.closePath(); x.fill(); x.restore(); x.beginPath(); }
   if (s.f) { for (i = 0; i <= w; i += 2) { var a = daPx(mL + i); va(a, s.f(a)); } va(X.max, s.f(X.max)); } else (s.punti || []).forEach(function (p) { va(p[0], p[1]); });
   x.stroke(); x.restore();
  });
  x.restore();
  // nomi delle fasce, sopra le linee e lontani dalle rette verticali
  (o.fasce || []).forEach(function (f) { if (!f.nome) return; var a = px(Math.max(f.x0, X.min)), b = px(Math.min(f.x1, X.max)); fonte(400, F * 0.96); x.setLineDash([]); var lw = lar(f.nome), pr = (o.segni || []).reduce(function (m, q) { return q.x !== undefined && q.nome && Math.abs(px(q.x) - a) < 4 ? lar(q.nome) + 12 : m; }, 0); if (lw > b - a - pr - 6) return; var c = Math.max((a + b) / 2, a + pr + lw / 2); x.fillStyle = 'rgba(11,16,32,.72)'; x.fillRect(c - lw / 2 - 4, mT + 2, lw + 8, F * 1.35); x.fillStyle = C.mu; x.textAlign = 'center'; txt(f.nome, c, mT + F * 1.15); });
  // nomi in fondo alle linee, solo se non si toccano
  if (o.etichette !== false) { var E = []; S.forEach(function (s) { if (!s.breve) return; var fx = s.punti && s.punti.length ? Math.min(X.max, s.punti[s.punti.length - 1][0]) : X.max, v = valore(s, fx); if (isFinite(v) && v >= y0 && v <= y1 && px(fx) > mL + 10) E.push({ s: s, x: px(fx), y: py(v) }); }); E.sort(function (a, b) { return a.y - b.y; }); fonte(600); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = C.tx; E.forEach(function (e, j) { if ((j && e.y - E[j - 1].y < F) || (j < E.length - 1 && E[j + 1].y - e.y < F)) return; txt(e.s.breve, e.x + 7, e.y); }); x.textBaseline = 'alphabetic'; }
  (o.punti || []).forEach(function (p) {
   if (!isFinite(p.x) || !isFinite(p.y)) return; var a = Math.max(mL, Math.min(mL + w, px(p.x))), b = Math.max(mT, Math.min(mT + hh, py(p.y))); x.beginPath(); x.arc(a, b, 6, 0, 7); x.fillStyle = C.fondo; x.fill(); x.beginPath(); x.arc(a, b, p.vuoto ? 4.2 : 4.6, 0, 7); if (p.vuoto) { x.strokeStyle = p.colore || C.s; x.lineWidth = 2; x.stroke(); } else { x.fillStyle = p.colore || C.s; x.fill(); }
   if (p.nome) { fonte(600); var lw = lar(p.nome), dx = a + lw + 14 > W; x.textAlign = dx ? 'right' : 'left'; x.fillStyle = 'rgba(11,16,32,.8)'; x.fillRect(dx ? a - lw - 12 : a + 8, b - F * 1.5, lw + 4, F * 1.25); x.fillStyle = C.tx; txt(p.nome, a + (dx ? -10 : 10), b - F * 0.5); }
  });
  if (xr !== null) lettura(S, px, py, y0, y1, mL, mT, w, hh);
 }
 function righeA(X) { return visibili().filter(function (s) { return !s.muta; }).map(function (s) { return [s, valore(s, X)]; }).filter(function (r) { return isFinite(r[1]); }); }
 function lettura(S, px, py, y0, y1, mL, mT, w, hh) {
  var a = px(xr), Rr = righeA(xr), tt = [[null, o.x.nome + ' = ' + L.num(xr, o.cifreX || 3) + (o.x.unita ? ' ' + o.x.unita : '')]].concat(Rr.map(function (r) { return [r[0], L.num(r[1], o.cifre || 3) + (o.y.unita ? ' ' + o.y.unita : ''), r[0].breve || r[0].nome]; }));
  x.save(); x.strokeStyle = C.s; x.lineWidth = 1; x.beginPath(); x.moveTo(a, mT); x.lineTo(a, mT + hh); x.stroke();
  Rr.forEach(function (r) { var b = py(r[1]); if (b < mT - 1 || b > mT + hh + 1) return; x.beginPath(); x.arc(a, b, 5.5, 0, 7); x.fillStyle = C.fondo; x.fill(); x.beginPath(); x.arc(a, b, 4, 0, 7); x.fillStyle = colore(r[0], o.serie.indexOf(r[0])); x.fill(); });
  fonte(600); var bw = 0; tt.forEach(function (t) { bw = Math.max(bw, lar(t[1]) + (t[2] ? lar('  ' + t[2]) + 20 : 0)); }); bw += 18; var bh = tt.length * F * 1.45 + 10, bx = a + 12 + bw > W ? a - 12 - bw : a + 12; bx = Math.max(2, bx); var by = Math.max(2, Math.min(mT + 4, H - bh - 2));
  x.fillStyle = 'rgba(18,26,51,.96)'; x.strokeStyle = C.bordo; x.beginPath(); x.rect(bx, by, bw, bh); x.fill(); x.stroke(); x.textAlign = 'left'; x.textBaseline = 'middle';
  tt.forEach(function (t, j) { var yy = by + 5 + F * 1.45 * (j + 0.5); if (t[0]) { var k = o.serie.indexOf(t[0]); x.save(); x.strokeStyle = colore(t[0], k); x.lineWidth = 3; x.setLineDash(tratto(t[0], k)); x.beginPath(); x.moveTo(bx + 8, yy); x.lineTo(bx + 24, yy); x.stroke(); x.restore(); } fonte(700); x.fillStyle = C.tx; txt(t[1], bx + (t[0] ? 30 : 9), yy); if (t[2]) { var q = lar(t[1]); fonte(400); x.fillStyle = C.mu; txt(t[2], bx + 36 + q, yy); } });
  x.restore();
 }
 function aria() { var X = o.x, lg = function (v) { return X.log ? Math.log10(v) : v; }; cv.setAttribute('aria-valuemin', 0); cv.setAttribute('aria-valuemax', 100); if (xr === null) { cv.setAttribute('aria-valuenow', 0); cv.setAttribute('aria-valuetext', 'premi le frecce per leggere i valori'); return; } cv.setAttribute('aria-valuenow', Math.round(L.limita((lg(xr) - lg(X.min)) / (lg(X.max) - lg(X.min)) * 100, 0, 100)) || 0); cv.setAttribute('aria-valuetext', X.nome + ' ' + L.num(xr) + ' ' + (X.unita || '') + ': ' + righeA(xr).map(function (r) { return r[0].nome + ' ' + L.num(r[1], o.cifre || 3) + ' ' + (o.y.unita || ''); }).join(', ')); }
 function posX(e) { var r = cv.getBoundingClientRect(); return e.clientX - r.left; }
 var giu = false;
 cv.addEventListener('pointermove', function (e) { if (!R) return; var p = posX(e); if (!giu && (p < R.mL - 8 || p > R.mL + R.w + 8)) { if (xr !== null && !tasto) { xr = null; chiedi(); } return; } tasto = false; xr = R.daPx(p); if (giu && o.onx) o.onx(xr); chiedi(); });
 cv.addEventListener('pointerdown', function (e) { if (!R) return; giu = true; xr = R.daPx(posX(e)); if (o.onx) { o.onx(xr); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* puntatore già perso */ } } chiedi(); });
 ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { giu = false; }); });
 cv.addEventListener('pointerleave', function () { if (!tasto && !giu) { xr = null; chiedi(); } });
 cv.addEventListener('blur', function () { tasto = false; xr = null; aria(); chiedi(); });
 cv.addEventListener('keydown', function (e) {
  var d = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 }[e.key], X = o.x, u; if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (d === undefined && e.key !== 'Home' && e.key !== 'End') return; e.preventDefault(); tasto = true;
  u = xr === null ? (o.lettura0 !== undefined ? o.lettura0 : X.log ? Math.sqrt(X.min * X.max) : (X.min + X.max) / 2) : xr;
  var q = X.log ? Math.log(u / X.min) / Math.log(X.max / X.min) : (u - X.min) / (X.max - X.min); if (xr !== null) q += (d || 0) * (e.shiftKey ? 0.1 : 0.02); if (e.key === 'Home') q = 0; if (e.key === 'End') q = 1; q = Math.max(0, Math.min(1, q));
  xr = X.log ? X.min * Math.pow(X.max / X.min, q) : X.min + (X.max - X.min) * q; if (o.onx) o.onx(xr); aria(); chiedi();
 });
 function tabella() {
  if (!tab.open) return; var X = o.x, S = visibili().filter(function (s) { return !s.muta; }), V = tacche(X.min, X.max, 8, X.log).v; if (V[0] > X.min) V.unshift(X.min); if (V[V.length - 1] < X.max * (1 - 1e-9)) V.push(X.max);
  corpoT.innerHTML = '<table class="lb-t"><thead><tr><th>' + L.esc(X.nome + (X.unita ? ' (' + X.unita + ')' : '')) + '</th>' + S.map(function (s) { return '<th>' + L.esc(s.nome) + '</th>'; }).join('') + '</tr></thead><tbody>' + V.map(function (v) { return '<tr><th scope="row">' + L.num(v) + '</th>' + S.map(function (s) { return '<td>' + L.num(valore(s, v), o.cifre || 3) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
 }
 tab.addEventListener('toggle', tabella);
 var tT = null;
 var G = { el: el, canvas: cv,
  metti: function (n) { for (var k in n) o[k] = n[k]; chiedi(); aria(); if (tab.open) { clearTimeout(tT); tT = setTimeout(tabella, 250); } },
  ridisegna: chiedi, leggi: function (v) { xr = v; chiedi(); aria(); }, valore: function (id, X) { return valore(o.serie.filter(function (s) { return s.id === id; })[0], X); } };
 var RO = g.ResizeObserver ? new ResizeObserver(chiedi) : null; if (RO) RO.observe(el); else g.requestAnimationFrame(chiedi);
 aria(); return G;
}

L.grafico = grafico; L._core.tacche = tacche; L._core.valore = valore; L._core.estremi = estremi;
if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
