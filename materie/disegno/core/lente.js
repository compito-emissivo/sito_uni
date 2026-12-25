/* Disegno tecnico · lente per i fogli (DisLente): ingrandisce e sposta un disegno SVG cambiando la parte di foglio che si vede (viewBox).
 *  metti(box, opz) → { zoom(f, q), sposta(dx, dy), casa(), mostra(q), ingr(), scala() }
 *  tutte(el)       mette la lente su ogni foglio (.carta) del laboratorio, anche su quelli che compaiono dopo. Restano fuori le figure piccole, quelle dentro
 *                  un pulsante e quelle con data-lente="no". Un foglio dove si disegna o si trascina qualcosa vuole la classe dis-att (mirino)
 *                  o data-lente="mano": lì, quando è ingrandito, si sposta col pulsante. data-lente="mano frecce" = anche le frecce sono del laboratorio;
 *                  data-lente="clic" = opz.clic
 *  box è il contenitore e resta lo stesso; il laboratorio può riscrivere l'SVG che c'è dentro quando vuole: la lente rimette l'ingrandimento e torna al
 *  foglio intero quando cambia il formato (un altro esercizio). I clic del laboratorio funzionano ancora se passa da getScreenCTM.
 *  Comandi: pulsanti − + e foglio intero, tasti + − 0, rotella dopo un clic sul disegno, due dita, tasto centrale o pulsante "sposta" per trascinare.
 *  opz: { max (12), centro() → punto verso cui ingrandiscono pulsanti e tasti, cambia(ingrandimento),
 *         libero: true → figura senza clic: quando è ingrandita si sposta anche trascinando, nome → descrizione se il contenitore non ne ha una,
 *         frecce: false → le frecce restano al laboratorio (se no spostano il foglio ingrandito; con la mira di DISEGNI muovono sempre la mira),
 *         clic: true → figura da guardare soltanto: un clic ingrandisce quel punto, un altro torna al foglio intero }
 * Fogli con lo stesso riquadro dentro un elemento con data-insieme: ingrandendo o spostando uno si muovono tutti, per confrontare lo stesso particolare.
 * Quando un disegno è molto ingrandito le sue linee (0,7 e 0,35 mm) crescono meno del resto: così i filetti e i giochi piccoli si aprono.
 * I punti sono nelle unità del disegno con y verso il basso, come nell'SVG. Le scritte del foglio con class="dis-nm" restano sempre alte 13 px;
 * le altre crescono con il disegno, ma sullo schermo non scendono sotto 12 px (leggibili). */
(function (g) {
'use strict';
var D = g.document;
function lim(x, a, b) { return Math.max(a, Math.min(b, x)); }
/* scritte troppo piccole ingrandite attorno al loro punto (al massimo 2,8 volte: oltre si coprirebbero, e c'è la lente) */
function leggibili(s) {
 var L = [].filter.call(s.getElementsByTagName('text'), function (t) { return !t.classList.contains('dis-nm'); });
 L.map(function (t) { // prima si misurano tutte, poi si scrivono: così la pagina si ricalcola una volta sola
  if (t._k === undefined) { t._k = 1; t._tr = t.getAttribute('transform') || ''; }
  var m = t.getScreenCTM(), f = m ? (parseFloat(t.getAttribute('font-size')) || parseFloat(g.getComputedStyle(t).fontSize)) * Math.hypot(m.a, m.b) / t._k : 0; return f > 0 && f < 11.95 ? Math.round(Math.min(2.8, 12 / f) * 100) / 100 : 1;
 }).forEach(function (k, i) {
  var t = L[i], x, y; if (k === t._k) return; t._k = k; x = parseFloat(t.getAttribute('x')) || 0; y = parseFloat(t.getAttribute('y')) || 0;
  if (k > 1) t.setAttribute('transform', (t._tr + ' translate(' + x + ' ' + y + ') scale(' + k + ') translate(' + -x + ' ' + -y + ')').trim()); else if (t._tr) t.setAttribute('transform', t._tr); else t.removeAttribute('transform');
 });
}
/* quanto disegno coprirebbe un riquadro dello schermo r = [x0, y0, x1, y1]: si guardano linee, archi e scritte, non lo sfondo né i quadretti */
function coperto(s, L) {
 var R = s.getBoundingClientRect(), o = L.map(function () { return 0; });
 function cade(q, i, peso) { var r = L[i]; if (q.x > r[0] && q.x < r[2] && q.y > r[1] && q.y < r[3]) o[i] += peso; }
 [].forEach.call(s.querySelectorAll('line,path,circle,ellipse,text,polygon,polyline,rect'), function (e) {
  if (parseFloat(e.getAttribute('stroke-opacity')) < 0.5 || e.closest('defs')) return; var b = e.getBoundingClientRect(); if (b.width > R.width * 0.9 && b.height > R.height * 0.9 && e.tagName === 'rect') return;
  var vicini = L.map(function (r, i) { return i; }).filter(function (i) { var r = L[i]; return b.right > r[0] && b.left < r[2] && b.bottom > r[1] && b.top < r[3]; }); if (!vicini.length) return;
  if (e.tagName === 'text') { vicini.forEach(function (i) { o[i] += 12; }); return; } var m = e.getScreenCTM(), n, l, k; if (!m || !e.getTotalLength) return; l = e.getTotalLength(); n = Math.min(400, Math.ceil(l * Math.hypot(m.a, m.b) / 4)) || 1;
  for (k = 0; k <= n; k++) { var q = e.getPointAtLength(l * k / n).matrixTransform(m); vicini.forEach(function (i) { cade(q, i, 1); }); }
 }); return o;
}
function metti(box, opz) {
 opz = opz || {}; box._lente = true; var T = g.DisPezzo3D, base = null, v = null, z = 1, mio = '', max = opz.max || 12, mano = false, dita = {}, presa = null, trascinato = false, B = {}, barra = null, giro = null, dove = 0, tPosto = null, mia0 = !box.hasAttribute('tabindex'), frecce = opz.libero || (mia0 && opz.frecce !== false), amici = box.closest && box.closest('[data-insieme]');
 function svg() { return box.querySelector('svg'); }
 function scala() { var s = svg(), m = s && s.getScreenCTM(); return m ? Math.hypot(m.a, m.b) : 1; }
 function punto(x, y) { var m = svg().getScreenCTM().inverse(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }
 function scrivi() { var s = svg(); if (!s || !v) return; mio = v.map(function (x) { return Math.round(x * 1e4) / 1e4; }).join(' '); if (s.getAttribute('viewBox') !== mio) s.setAttribute('viewBox', mio); }
 function dentro() { for (var i = 0; i < 2; i++) { v[i + 2] = base[i + 2] / z; v[i] = lim(v[i], base[i], base[i] + base[i + 2] - v[i + 2]); } }
 function fatto(solo) { dentro(); scrivi(); aggiorna(); misura(); if (opz.cambia) opz.cambia(z); if (amici && solo !== true) amici._lenti.forEach(function (a) { if (a.box !== box && a.box.isConnected) a.segui(base, v, z); }); }
 function segui(b, w, k) { if (!base || b.some(function (x, i) { return Math.abs(x - base[i]) > 1e-6; })) return; v = w.slice(); z = k; if (z < 1.01) mano = false; fatto(true); }
 if (amici) (amici._lenti = amici._lenti || []).push({ box: box, segui: segui });
 /* --px = quante unità del disegno vale un pixel dello schermo: serve alle scritte che non cambiano grandezza */
 function misura() { var s = svg(), k = Math.round(1e4 / scala()) / 1e4; if (!s || !(k > 0) || !isFinite(k)) return; box.style.setProperty('--px', k); box.style.setProperty('--tr', k < 0.3125 ? Math.round(1e3 * Math.pow(3.2 * k, 0.65)) / 1e3 : 1); leggibili(s); } // --tr = quanto si assottigliano le linee oltre 3,2 pixel per mm
 /* il laboratorio ha riscritto il disegno */
 function guarda() {
  var s = svg(), t = s && s.getAttribute('viewBox'), a = t && t.split(/[\s,]+/).map(Number); if (!a || a.length !== 4 || !(a[2] > 0)) return; attrezza(); if (barra) posto(); if (v && t === mio) return misura();
  if (!base || a.some(function (x, i) { return Math.abs(x - base[i]) > 1e-6; })) { base = a; v = a.slice(); z = 1; mano = false; } fatto();
 }
 function zoom(f, q, centra) {
  if (!base) return; var n = lim(z * f, 1, max), r = z / n; if (Math.abs(r - 1) < 1e-6) return; if (!q) { q = opz.centro && z < 1.01 ? opz.centro() : null; centra = !!q; q = q || [v[0] + v[2] / 2, v[1] + v[3] / 2]; }
  z = n; if (centra) { v[0] = q[0] - base[2] / z / 2; v[1] = q[1] - base[3] / z / 2; } else { v[0] = q[0] - (q[0] - v[0]) * r; v[1] = q[1] - (q[1] - v[1]) * r; } if (z < 1.01) { z = 1; mano = false; } fatto();
 }
 function sposta(dx, dy) { if (!base) return; v[0] += dx; v[1] += dy; fatto(); }
 function casa() { if (!base) return; z = 1; mano = false; fatto(); }
 /* porta il punto q nella parte visibile, con un po' di margine */
 function mostra(q) { if (!base || z < 1.01) return; var d = [0, 1].map(function (i) { var m = v[i + 2] * 0.12, a = v[i] + m, b = v[i] + v[i + 2] - m; return q[i] < a ? q[i] - a : q[i] > b ? q[i] - b : 0; }); if (d[0] || d[1]) sposta(d[0], d[1]); }
 function dillo() { if (g.DISEGNI) g.DISEGNI.leggi(z > 1.01 ? 'ingrandito ' + g.DISEGNI.num(Math.round(z * 10) / 10) + ' volte' : 'foglio intero'); }

 /* ----- pulsanti, gli stessi del pezzo in 3D ----- */
 function bott(k, nome, fai) { var b = D.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', nome); b.title = nome; b.innerHTML = T.ICO[k]; b.addEventListener('click', function (e) { e.stopPropagation(); fai(); }); B[k] = b; barra.appendChild(b); }
 function attrezza() {
  if (opz.barra === false || !box.parentNode) return; if (barra) { if (box.parentNode !== giro) avvolgi(); return; } giro = D.createElement('div'); giro.className = 'd3'; barra = D.createElement('div'); barra.className = 'd3-b';
  if (!opz.libero) bott('mano', 'Trascinando si sposta il foglio invece di disegnare', function () { mano = !mano; aggiorna(); }); bott('casa', 'Foglio intero (0)', casa); bott('meno', 'Rimpicciolisci (−)', function () { zoom(1 / 1.5); }); bott('piu', 'Ingrandisci (+)', function () { zoom(1.5); });
  avvolgi(); aggiorna(); posto();
 }
 /* i pulsanti stanno nell'angolo dove coprono meno disegno: di solito in basso a destra */
 function posto() {
  clearTimeout(tPosto); tPosto = setTimeout(function () {
   if (z > 1.01 || !box.isConnected || !svg()) return; var r = box.getBoundingClientRect(), k = barra.offsetHeight + 10, l = barra.offsetWidth + 10, A = [[1, 1], [1, 0], [0, 1], [0, 0]]; if (r.width < 10) return;
   var c = coperto(svg(), A.map(function (a) { return [a[0] ? r.right - l : r.left, a[1] ? r.bottom - k : r.top, a[0] ? r.right : r.left + l, a[1] ? r.bottom : r.top + k]; })), m = Math.min.apply(null, c), i = c[dove] <= m + 1 ? dove : c.indexOf(m);
   if (i !== dove) { dove = i; barra.classList.toggle('vi', !A[i][0]); barra.classList.toggle('su', !A[i][1]); }
  }, 150);
 }
 function avvolgi() { giro.style.flex = box.style.flex; box.parentNode.insertBefore(giro, box); giro.appendChild(box); giro.appendChild(barra); } // anche quando il laboratorio ha spostato il foglio altrove
 function aggiorna() { if (barra) pulsanti(); box.style.cursor = opz.clic ? (z > 1.01 ? 'zoom-out' : 'zoom-in') : (mano || opz.libero) && z > 1.01 ? 'grab' : ''; box.classList.toggle('dis-zz', z > 1.01); box.classList.toggle('dis-fer', !!opz.libero && z < 1.01); elenco(); }
 function pulsanti() { // a foglio intero resta solo il +, così copre meno disegno possibile
  var via = z < 1.01 && (D.activeElement === B.meno || D.activeElement === B.casa); ['meno', 'casa'].forEach(function (k) { B[k].disabled = z < 1.01; B[k].style.display = z < 1.01 ? 'none' : ''; }); if (via) B.piu.focus({ preventScroll: true }); B.piu.disabled = z > max - 0.01; if (B.mano) { B.mano.style.display = z < 1.01 ? 'none' : ''; B.mano.setAttribute('aria-pressed', mano); }
 }

 /* ----- mouse e dita: la lente prende solo i gesti suoi, gli altri arrivano al laboratorio ----- */
 function mia(e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }
 function due() { var a = Object.keys(dita).map(function (k) { return dita[k]; }); return { c: [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2], d: Math.max(20, Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1])) }; }
 function trascina(da, a) { var k = scala(); sposta((da[0] - a[0]) / k, (da[1] - a[1]) / k); }
 box.addEventListener('pointerdown', function (e) {
  if (!e.isTrusted || !base) return; var n = Object.keys(dita); if (e.pointerType !== 'touch') { dita = {}; n = []; box.focus({ preventScroll: true }); } dita[e.pointerId] = [e.clientX, e.clientY]; trascinato = false;
  if (n.length === 1) { if (!presa) svg().dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: +n[0], pointerType: 'touch' })); presa = due(); presa.due = true; return mia(e); } // con il secondo dito il primo smette di disegnare
  if (e.button === 1 || ((mano || opz.libero) && z > 1.01 && !e.button)) { presa = { p: [e.clientX, e.clientY], ferma: true }; mia(e); }
 }, true);
 box.addEventListener('pointermove', function (e) {
  if (!e.isTrusted || !dita[e.pointerId]) return; dita[e.pointerId] = [e.clientX, e.clientY]; if (!presa) return; mia(e);
  if (presa.ferma) { if (Math.hypot(e.clientX - presa.p[0], e.clientY - presa.p[1]) < 5) return; presa.ferma = false; try { box.setPointerCapture(e.pointerId); } catch (x) { /* dito già alzato */ } } trascinato = true; // un clic fermo resta un clic sul pezzo
  if (presa.due) { if (Object.keys(dita).length < 2) return; var n = due(); trascina(presa.c, n.c); zoom(n.d / presa.d, punto(n.c[0], n.c[1])); presa.c = n.c; presa.d = n.d; } else { trascina(presa.p, dita[e.pointerId]); presa.p = dita[e.pointerId]; }
 }, true);
 function su(e) { if (!e.isTrusted) return; delete dita[e.pointerId]; if (!presa) return; mia(e); if (!Object.keys(dita).length) presa = null; }
 box.addEventListener('pointerup', su, true); box.addEventListener('pointercancel', su, true);
 box.addEventListener('click', function (e) { if (e.isTrusted && trascinato) { trascinato = false; mia(e); } }, true);
 if (opz.clic) box.addEventListener('click', function (e) { if (e.isTrusted && !trascinato) lentina(punto(e.clientX, e.clientY)); });
 function lentina(q) { if (z > 1.01) casa(); else zoom(2.6, q); dillo(); }
 box.addEventListener('wheel', function (e) { if (!base || (g.DISEGNI ? !g.DISEGNI.rotella(box) && !box.contains(D.activeElement) : D.activeElement !== box)) return; e.preventDefault(); zoom(Math.exp(-lim(e.deltaY * (e.deltaMode ? 24 : 1), -240, 240) * 0.0016), punto(e.clientX, e.clientY)); }, { passive: false });
 box.addEventListener('keydown', function (e) {
  if (!base || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key, d = frecce && z > 1.01 && { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
  if (k === '+' || k === '=') zoom(1.4); else if (k === '-' || k === '−' || k === '_') zoom(1 / 1.4); else if (k === '0') casa(); else if (opz.clic && k === 'Enter' && e.target === box) lentina(); else if (d) sposta(d[0] * v[2] * (e.shiftKey ? 0.5 : 0.1), d[1] * v[3] * (e.shiftKey ? 0.5 : 0.1)); else return;
  e.preventDefault(); e.stopPropagation(); if (!d) dillo();
 });
 /* elenco dei tasti: quello che funziona adesso; un foglio con la sua mira tiene i suoi e aggiunge l'ingrandimento */
 function elenco() {
  var t = box.getAttribute('data-tasti') || '', n = mia0 ? (z > 1.01 ? (frecce ? 'frecce = spostano il foglio (Maiusc = di più) · ' : '') + '+ e − = ingrandimento · 0 = foglio intero' : (opz.clic ? 'Invio o + = ingrandisce' : '+ = ingrandisce') + ' il disegno') : t && t.indexOf('+ e −') < 0 ? t + ' · + e − = ingrandimento' : t; if (n !== t) box.setAttribute('data-tasti', n);
 }
 if (mia0) { box.tabIndex = 0; box.setAttribute('role', 'application'); if (opz.nome && !box.getAttribute('aria-label')) box.setAttribute('aria-label', opz.nome); } box.addEventListener('focus', elenco); elenco();
 T.stile(); new g.MutationObserver(guarda).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['viewBox'] }); if (g.ResizeObserver) new g.ResizeObserver(misura).observe(box); guarda();
 return { zoom: zoom, sposta: sposta, casa: casa, mostra: mostra, scala: scala, ingr: function () { return z; } };
}
/* una lente per ogni foglio del laboratorio abbastanza grande da averne bisogno */
function tutte(el) {
 function cerca() {
  [].forEach.call(el.querySelectorAll('.carta'), function (c) {
   var S = c.querySelectorAll('svg'); [].forEach.call(S, function (s) { // più disegni sullo stesso foglio: una lente ciascuno
    if (S.length > 1 && s.parentNode === c && s.getBoundingClientRect().width >= 230) { var w = D.createElement('div'); w.style.cssText = 'flex:' + (s.style.flex || '1 1 260px') + ';min-width:0'; c.insertBefore(w, s); w.appendChild(s); }
    var b = S.length > 1 ? s.parentNode : c, r, d = c.getAttribute('data-lente') || ''; if (b._lente) return; r = b.getBoundingClientRect(); if (!r.width) return;
    if (r.width < 230 || r.height < 170 || b.querySelectorAll('svg').length > 1 || b.closest('button,label,[data-premi],[data-lente="no"]')) return leggibili(s); // senza lente, ma con le scritte che si leggono
    metti(b, { libero: !c.classList.contains('dis-att') && !/mano/.test(d), frecce: !/frecce/.test(d), clic: d === 'clic', nome: b.getAttribute('aria-label') || s.getAttribute('aria-label') || 'Disegno' });
   });
  });
 }
 new g.MutationObserver(cerca).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); if (g.ResizeObserver) new g.ResizeObserver(cerca).observe(el); cerca();
}
g.DisLente = { metti: metti, tutte: tutte };
if (typeof module !== 'undefined') module.exports = g.DisLente;
})(typeof window !== 'undefined' ? window : globalThis);
