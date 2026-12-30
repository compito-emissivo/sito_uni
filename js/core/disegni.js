/* Disegni da tastiera: gli stessi tasti per tutte le figure che si girano, si trascinano o si cliccano.
 *   frecce = muovono (Maiusc = passo grande) · P = punto successivo · Invio = clic · + e − = ingrandimento · 0 = vista iniziale · Esc = lascia
 * Tre modi, dal più semplice:
 *  - data-premi="faccia inclinata" su un pezzo cliccabile di SVG (g, path) o su un pulsante dentro una tabella: si raggiunge con Tab, si passa agli altri con le
 *    frecce (il più vicino da quella parte) o con P (il successivo), Invio o spazio lo premono. Il laboratorio resta com'è: arrivano gli eventi del mouse;
 *  - DISEGNI.mira(contenitore, {...}): una mira che si sposta con le frecce sopra un disegno SVG dove si clicca o si trascina in un punto
 *    qualsiasi. Il contenitore deve restare lo stesso, il disegno dentro può essere riscritto;
 *  - DISEGNI.tasti(elemento, {...}): frecce, zoom e altri tasti per un canvas che si disegna da solo.
 *  - DISEGNI.scritte(canvas, ctx): in un canvas di misure fisse le scritte restano leggibili anche sul telefono.
 * data-altrove="i cursori accanto" su una figura che si trascina ma ha già comandi equivalenti: lo dice ai lettori di schermo.
 * Parte pura (direzione, sposta, vicino, assi) in tests/disegni_test.js; nel browser: strumenti/accessibilita.js e strumenti/interfaccia.js. */
(function (g) {
'use strict';
var X = {}, D = g.document;

/* ---------- calcoli ---------- */
/* freccia → [dx, dy], dy = 1 verso l'alto */
X.direzione = function (tasto) { return { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[tasto] || null; };
/* sposta p di n passi s nella direzione d, restando sulla griglia (da un punto qualsiasi il primo passo porta sulla griglia) e nei limiti [x0, y0, x1, y1] */
X.sposta = function (p, d, s, n, lim) {
 return p.map(function (v, i) {
  if (d[i]) v = (d[i] > 0 ? Math.floor(v / s + 1e-6) + n : Math.ceil(v / s - 1e-6) - n) * s;
  return lim ? Math.max(lim[i], Math.min(lim[i + 2], v)) : v;
 });
};
/* elemento più vicino a p nella direzione d (sullo schermo, y verso il basso): conta di più stare sulla stessa riga; −1 se da quella parte non c'è niente */
X.vicino = function (p, L, d) {
 var k = -1, m = Infinity;
 L.forEach(function (q, i) { var a = (q[0] - p[0]) * d[0] + (q[1] - p[1]) * d[1], b = Math.abs((q[0] - p[0]) * d[1] - (q[1] - p[1]) * d[0]), c = a + 2 * b; if (a > 1 && c < m) { m = c; k = i; } });
 return k;
};
/* in 3D: asse e verso che sullo schermo vanno più a destra (r) e più in alto (u); il terzo è quello che resta → [[asse, verso] × 3] */
X.assi = function (r, u) {
 function piu(v, no) { var k = -1; [0, 1, 2].forEach(function (i) { if (i !== no && (k < 0 || Math.abs(v[i]) > Math.abs(v[k]) + 1e-9)) k = i; }); return [k, v[k] < 0 ? -1 : 1]; }
 var a = piu(r, -1), b = piu(u, a[0]); return [a, b, [3 - a[0] - b[0], 1]];
};
/* spostamento a parole: "20 a destra, 7,5 in basso" */
X.posto = function (dx, dy) { return X.num(Math.abs(dx)) + (dx < -1e-6 ? ' a sinistra, ' : ' a destra, ') + X.num(Math.abs(dy)) + (dy < -1e-6 ? ' in basso' : ' in alto'); };
X.num = function (v) { var t = String(Math.round(v * 100) / 100); return t.replace('-', '−').replace('.', ','); };

if (!D) { g.DISEGNI = X; if (typeof module !== 'undefined') module.exports = X; return; }

/* ---------- parti comuni ---------- */
var VOCE = 0;
/* si legge quando ci si ferma, non a ogni passo */
X.leggi = function (t) { clearTimeout(VOCE); VOCE = setTimeout(function () { var s = typeof t === 'function' ? t() : t; if (s && g.ACCESSO) g.ACCESSO.annuncia(s); }, 300); };
/* la rotellina ingrandisce solo dopo un clic sul disegno (o a schermo intero): altrimenti la pagina non scorrerebbe più */
X.rotella = function (e) { return D.activeElement === e || !!e.closest('.lb-pieno'); };
function tasto(e) { return e.key.length === 1 ? e.key.toLowerCase() : e.key; }
function elenco(e, t) { t = typeof t === 'function' ? t() : t; if (t && e.getAttribute('data-tasti') !== t) e.setAttribute('data-tasti', t); }
function nuovo(cl) { var d = D.createElement('div'); d.className = cl; d.hidden = true; d.setAttribute('aria-hidden', 'true'); D.body.appendChild(d); return d; }
function scorri(e) { return e.closest('.lb-pieno') || g; }
/* porta in vista un punto o un rettangolo dello schermo [x0, y0, x1, y1]; la testata fissa copre la parte alta */
function inVista(e, r) {
 var t = D.getElementById('testata'), su = 12 + (t && !e.closest('.lb-pieno') && getComputedStyle(t).position === 'sticky' ? t.offsetHeight : 0), a = D.querySelector('.si-tasti:not([hidden])'), giu = g.innerHeight - 12 - (g.TESTATA ? g.TESTATA.sotto() : 0) - (a ? a.offsetHeight + 8 : 0);
 var d = r[1] < su ? r[1] - su : r[3] > giu ? Math.min(r[3] - giu, r[1] - su) : 0; if (d) scorri(e).scrollBy(0, d); return d;
}
function manda(e, tipo, c, premuto) {
 var q = { bubbles: tipo !== 'pointerleave', cancelable: true, composed: true, view: g, clientX: c[0], clientY: c[1], button: 0, buttons: premuto ? 1 : 0 };
 if (tipo !== 'click') { q.pointerId = 1; q.pointerType = 'mouse'; q.isPrimary = true; }
 e.dispatchEvent(tipo === 'click' ? new MouseEvent(tipo, q) : new PointerEvent(tipo, q));
}

/* ---------- tasti di un canvas ---------- */
/* o = { nome, tasti: testo o funzione, frecce(dx, dy, grande), zoom(f), iniziale(), lascia(), altri: { p: fn, ' ': fn, PageUp: fn }, dillo() → testo da leggere }.
 * Una funzione che risponde false non ha usato il tasto: lo riceve la pagina. */
X.tasti = function (el, o) {
 el.tabIndex = 0; el.setAttribute('role', 'application'); if (o.nome && !el.getAttribute('aria-label')) el.setAttribute('aria-label', o.nome);
 elenco(el, o.tasti); el.addEventListener('focus', function () { elenco(el, o.tasti); });
 el.addEventListener('keydown', function (e) {
  if (e.target !== el || e.ctrlKey || e.metaKey || e.altKey) return;
  var k = tasto(e), d = X.direzione(k), f = d ? o.frecce && function () { return o.frecce(d[0], d[1], e.shiftKey); } : k === '+' || k === '=' ? o.zoom && function () { return o.zoom(1.2); } : k === '-' || k === '−' ? o.zoom && function () { return o.zoom(1 / 1.2); } : k === '0' ? o.iniziale : k === 'Escape' ? o.lascia : o.altri && o.altri[k];
  if (!f || f(e) === false) return;
  e.preventDefault(); e.stopPropagation(); elenco(el, o.tasti); if (o.dillo) X.leggi(o.dillo);
 });
};

/* canvas con misure fisse che il telefono rimpicciolisce: le scritte (ctx.font) crescono quanto serve per restare di almeno 12,5 px a schermo */
X.scritte = function (cv, ctx) {
 var P = g.CanvasRenderingContext2D && Object.getOwnPropertyDescriptor(g.CanvasRenderingContext2D.prototype, 'font'); if (!P || !P.set) return ctx;
 Object.defineProperty(ctx, 'font', { configurable: true, get: function () { return P.get.call(ctx); }, set: function (f) {
  var w = cv.clientWidth || Math.min(cv.width, g.innerWidth - 60), k = w / cv.width;
  P.set.call(ctx, String(f).replace(/([\d.]+)px/, function (t, n) { return (Math.max(+n, 12.5 / k)).toFixed(1) + 'px'; }));
 } });
 return ctx;
};

/* ---------- mira su un disegno SVG ---------- */
var MIRA = null, ATTIVA = null;
function posaMira() { if (ATTIVA) ATTIVA(); }
g.addEventListener('scroll', posaMira, true); g.addEventListener('resize', posaMira);
/* o = { nome, passo: unità del disegno per ogni freccia (numero o funzione), grande: passo con Maiusc, da() → punto di partenza, limiti() → [x0, y0, x1, y1],
 *  origine() → punto da cui si contano le coordinate, trascina: Invio prende e lascia invece di cliccare, punti() → [[x, y, nome, selettore], ...] per il
 *  tasto P (selettore, se serve, = il pezzo da cliccare anche quando lì sopra ne passa un altro),
 *  muovi(p, dx, dy, grande, dz) → punto nuovo, per chi ha una griglia sua (dz = Pag↑ e Pag↓, solo se c'è terza: true), aggancio() → punto a cui il disegno
 *  ha agganciato la mira, da cui riparte il passo dopo, esc() → che cosa fa Esc a mani vuote (false = niente), dillo(p, preso) → testo della posizione,
 *  tasti: elenco dei tasti (testo o funzione) }.
 * Coordinate con y verso l'alto, nelle unità del disegno (mm). Se si trascina, la mira resta sul punto preso anche quando quello non può andare oltre. */
X.mira = function (box, o) {
 var p = null, preso = false, quale = -1, sopra = '', via = [0, 0];
 function svg() { return box.querySelector('svg'); }
 function og() { return (o.origine && o.origine()) || [0, 0]; }
 function limiti() { var a = og(), b = svg().viewBox.baseVal; return o.limiti ? o.limiti() : [b.x - a[0], -b.y - b.height - a[1], b.x + b.width - a[0], -b.y - a[1]]; }
 function passo() { return typeof o.passo === 'function' ? o.passo() : o.passo || 5; }
 function qui() {                                          // punto dove sta la mira, sempre dentro al disegno
  var l = limiti(), s = passo(); if (!p) { p = o.da ? o.da().slice() : [(l[0] + l[2]) / 2, (l[1] + l[3]) / 2].map(function (v) { return s * Math.round(v / s); }); }
  return (p = X.sposta(p, [0, 0], s, 0, l));
 }
 function schermo(q) { var s = svg(), m = s && s.getScreenCTM(); if (!m) return null; var a = og(), x = a[0] + q[0], y = -(a[1] + q[1]); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }
 function dove() { return o.dillo ? o.dillo(p, preso) : 'x ' + X.num(p[0]) + ', y ' + X.num(p[1]); }
 function posa() {
  var c = box.isConnected && svg() && schermo(qui()); if (!c) return togli();
  MIRA.style.left = c[0] + 'px'; MIRA.style.top = c[1] + 'px'; MIRA.classList.toggle('preso', preso); MIRA.classList.toggle('sx', c[0] > g.innerWidth - 190); MIRA.setAttribute('data-dove', dove()); MIRA.hidden = false;
 }
 function togli() { if (ATTIVA === posa) { ATTIVA = null; MIRA.hidden = true; } }
 function mostra() { if (!MIRA) MIRA = nuovo('si-mira'); ATTIVA = posa; posa(); }
 /* evento nel punto della mira, sull'elemento che ci sta sotto (il disegno può essere stato riscritto dall'evento prima) */
 function evento(tipo) { var c = schermo(qui()), s = svg(); if (!c) return; var e = (sopra && s.querySelector(sopra)) || D.elementFromPoint(c[0], c[1]); manda(e && s.contains(e) ? e : s, tipo, c, preso); }
 function arriva(zitto) {
  var c = schermo(qui()), q; if (c) inVista(box, [c[0], c[1] - 30, c[0], c[1] + 30]); evento('pointermove');
  q = preso && quale >= 0 ? o.punti()[quale] : o.aggancio && o.aggancio(); if (q) p = q.slice(0, 2); mostra(); if (!zitto) X.leggi(dove);
 }
 function vicino() { var k = -1, m = Infinity; if (o.trascina && o.punti) o.punti().forEach(function (q, i) { var d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < m) { m = d; k = i; } }); return m <= (o.presa || 8) ? k : -1; }
 function prendi() { preso = true; if (quale < 0) quale = vicino(); evento('pointerdown'); X.leggi(function () { return 'preso, ' + dove(); }); }
 function lascia() { preso = false; evento('pointerup'); quale = -1; X.leggi(function () { return 'lasciato, ' + dove(); }); }
 box.tabIndex = 0; box.setAttribute('role', 'application'); if (o.nome) box.setAttribute('aria-label', o.nome);
 function tasti() {
  var t = typeof o.tasti === 'function' ? o.tasti() : o.tasti; if (t) return t;
  return 'frecce = spostano la mira di ' + X.num(passo()) + ' mm (Maiusc = ' + X.num(o.grande || 5 * passo()) + ')' + (o.punti ? ' · P = ' + (o.trascina ? 'prende il punto successivo' : 'punto successivo') : '') + ' · Invio = ' + (o.trascina ? 'prende e lascia' : 'clic');
 }
 elenco(box, tasti);
 box.addEventListener('focus', function () { elenco(box, tasti); if (svg() && (!g.ACCESSO || g.ACCESSO.daTastiera())) arriva(); });
 box.addEventListener('blur', function () { if (preso) lascia(); if (ATTIVA === posa && svg()) manda(svg(), 'pointerleave', schermo(p) || [0, 0]); togli(); });
 // col mouse la mira sparisce e riparte da lì
 box.addEventListener('pointerdown', function (e) { if (e.isTrusted) segui(e); }); box.addEventListener('pointermove', function (e) { if (e.isTrusted && Math.abs(e.clientX - via[0]) + Math.abs(e.clientY - via[1]) > 3) segui(e); });
 function segui(e) { via = [e.clientX, e.clientY]; if (preso) preso = false; togli(); var s = svg(), m = s && s.getScreenCTM(); if (!m) return; var i = m.inverse(), a = og(); p = [i.a * e.clientX + i.c * e.clientY + i.e - a[0], -(i.b * e.clientX + i.d * e.clientY + i.f) - a[1]]; quale = -1; sopra = ''; }
 box.addEventListener('keydown', function (e) {
  if (e.target !== box || e.ctrlKey || e.metaKey || e.altKey || !svg()) return;
  var k = tasto(e), d = X.direzione(k), s = passo(), L, z = o.terza && { PageUp: 1, PageDown: -1 }[k];
  if (z) { sopra = ''; p = o.muovi(qui(), 0, 0, e.shiftKey, z); arriva(); }
  else if (d) { sopra = ''; p = o.muovi ? o.muovi(qui(), d[0], d[1], e.shiftKey, 0) : X.sposta(qui(), d, s, e.shiftKey ? Math.max(1, Math.round((o.grande || 5 * s) / s)) : 1, limiti()); arriva(); }
  else if (k === 'Enter' || k === ' ') {
   if (e.repeat) { e.preventDefault(); return; } arriva(true);                                        // dopo il clic si legge la risposta del laboratorio, non di nuovo la posizione
   if (!o.trascina) { evento('pointerdown'); evento('pointerup'); evento('click'); } else if (preso) lascia(); else prendi();
   if (box.isConnected && D.activeElement === box) mostra();
  }
  else if (k === 'p' && o.punti) { L = o.punti(); if (!L.length) return; if (preso) { var c = quale; lascia(); quale = c; } quale = (quale + 1) % L.length; p = L[quale].slice(0, 2); sopra = L[quale][3] || ''; arriva(); if (o.trascina) { prendi(); mostra(); } if (L[quale][2]) X.leggi(L[quale][2] + ', ' + dove()); }
  else if (k === 'Escape' && preso) { lascia(); mostra(); }
  else if (k === 'Escape' && o.esc && o.esc() !== false) mostra();
  else return;
  e.preventDefault(); e.stopPropagation(); elenco(box, tasti);
 });
 return { aggiorna: function () { if (ATTIVA === posa) posa(); }, vai: function (q) { p = q ? q.slice() : null; quale = -1; sopra = ''; if (ATTIVA === posa) arriva(); }, azzera: function () { quale = -1; } };
};

/* ---------- pezzi cliccabili di un disegno o di una tabella ---------- */
var CORNICE = null, SU = null;
function gruppo(e) { return e.closest('[data-gruppo]') || e.ownerSVGElement || e.closest('table') || e.parentElement; }
function delGruppo(q) { return Array.prototype.filter.call(q.querySelectorAll('[data-premi]'), function (y) { return y.getClientRects().length && y.getAttribute('aria-disabled') !== 'true'; }); }
/* nome e ruolo; se nel disegno sono tanti, Tab si ferma su uno solo e agli altri si va con le frecce. La chiama ACCESSO a ogni cambiamento */
X.sistema = function (r) {
 var L = Array.prototype.slice.call(r.querySelectorAll('[data-premi]')), G = []; if (r.matches('[data-premi]')) L.push(r);
 L.forEach(function (e) {
  var t = e.getAttribute('data-premi'); if (t && e.siPremi !== t) { e.siPremi = t; e.setAttribute('aria-label', t); }
  if (e.nodeName !== 'BUTTON' && !e.getAttribute('role')) e.setAttribute('role', 'button');
  var q = gruppo(e); if (G.indexOf(q) < 0) G.push(q);
 });
 G.forEach(function (q) {
  var P = delGruppo(q), tanti = P.length > 6, uno = P.filter(function (y) { return y === D.activeElement; })[0] || P.filter(function (y) { return y.siUno; })[0] || P[0];
  if (P.length > 1) elenco(q, 'frecce = pezzo vicino · P = pezzo successivo · Invio = clic');
  if (q.nodeName === 'svg' && q.getAttribute('role') === 'img') q.setAttribute('role', 'group');          // role=img nasconderebbe i pezzi ai lettori di schermo
  P.forEach(function (y) {
   var v = !tanti || y === uno ? '0' : '-1'; if (y.getAttribute('tabindex') !== v) y.setAttribute('tabindex', v);
  });
 });
};
function centro(e) { var r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
/* un punto che sta davvero sul pezzo: il centro del rettangolo può cadere fuori (linee oblique, archi, cornici) */
function colpisce(e) {
 var r = e.getBoundingClientRect(), c = centro(e), n, i, j, q; function su(x, y) { q = D.elementFromPoint(x, y); return q && e.contains(q); }
 if (su(c[0], c[1])) return c;
 for (n = 3; n <= 9; n += 2) for (i = 1; i < 2 * n; i += 2) for (j = 1; j < 2 * n; j += 2) { var x = r.left + r.width * i / (2 * n), y = r.top + r.height * j / (2 * n); if (su(x, y)) return [x, y]; }
 return c;
}
function posaCornice() {
 if (!SU || !SU.isConnected) { SU = null; if (CORNICE) CORNICE.hidden = true; return; }
 var r = SU.getBoundingClientRect(), s = CORNICE.style; s.left = r.left - 5 + 'px'; s.top = r.top - 5 + 'px'; s.width = r.width + 10 + 'px'; s.height = r.height + 10 + 'px'; CORNICE.hidden = false;
}
D.addEventListener('focusin', function (e) {
 var t = e.target; if (!t.matches || !t.matches('[data-premi]')) { SU = null; return posaCornice(); }
 delGruppo(gruppo(t)).forEach(function (y) { y.siUno = y === t; }); X.sistema(gruppo(t));
 if (g.ACCESSO && !g.ACCESSO.daTastiera()) { SU = null; return posaCornice(); }
 if (!CORNICE) CORNICE = nuovo('si-cornice'); SU = t; var r = t.getBoundingClientRect(); inVista(t, [r.left, r.top, r.right, r.bottom]); posaCornice();
});
D.addEventListener('focusout', function () { SU = null; posaCornice(); });
g.addEventListener('scroll', function () { if (SU) posaCornice(); }, true); g.addEventListener('resize', function () { if (SU) posaCornice(); });
D.addEventListener('keydown', function (e) {
 var t = e.target; if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !t.matches || !t.matches('[data-premi]')) return;
 var k = tasto(e), d = X.direzione(k);
 if (d || k === 'p') {
  var L = delGruppo(gruppo(t)), P = L.filter(function (y) { return y !== t; }), i = d ? X.vicino(centro(t), P.map(centro), [d[0], -d[1]]) : L.indexOf(t) % P.length; if (!P.length) return;
  e.preventDefault(); if (i >= 0) P[i].focus({ preventScroll: true }); return;
 }
 if (k !== 'Enter' && k !== ' ') return;
 e.preventDefault(); if (e.repeat) return;
 var c = colpisce(t), u = g.ACCESSO && g.ACCESSO.ricorda(), su = function () { var q = D.elementFromPoint(c[0], c[1]); return t.isConnected ? (q && t.contains(q) ? q : t) : q; };
 ['pointerdown', 'pointerup', 'click'].forEach(function (n) { var x = su(); if (x) manda(x, n, c, n === 'pointerdown'); });
 if (!t.isConnected && u && D.activeElement === D.body) { X.sistema(D.getElementById('main')); g.ACCESSO.rimetti(u); }   // il disegno è stato riscritto: si resta sullo stesso pezzo
 else if (SU) posaCornice();
});
g.DISEGNI = X;
})(typeof window !== 'undefined' ? window : globalThis);
