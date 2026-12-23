/* Disegno tecnico · Tavolo da disegno (DisTavolo): date alcune viste, si disegna quella che manca sul foglio a quadretti da 5 mm
 * scegliendo il tipo di linea; il codice confronta il disegno con la vista calcolata dal pezzo in 3D (DisSolidi).
 * confronta(attesa, disegno, opz) → { ok, giuste, mancanti, sbagliate, troppo, assi } (funzione pura, provata in tests/tavolo_disegno_test.js):
 *  - il confronto è fatto retta per retta e cerchio per cerchio: non conta in quanti pezzi si traccia una linea né l'ordine;
 *  - una linea in vista copre quella nascosta e l'asse che le stanno sotto (ordine di prevalenza, UNI EN ISO 128-2);
 *  - gli assi possono sporgere quanto si vuole (fino a 12 mm); un asse in più è accettato se è un asse di simmetria della vista.
 * Elementi disegnati: { k: 'l', t: 'v' | 'n' | 'a', a: [x, y], b: [x, y] } oppure { k: 'c', t, c: [x, y], r, a0, a1 } (cerchio intero: a1 − a0 = 2π). */
(function (g) {
'use strict';
var S = g.DisSolidi || (typeof require !== 'undefined' ? require('./solidi.js') : null), F = g.DisFoglio || (typeof require !== 'undefined' ? require('./foglio.js') : null), P = g.DisPezzi || (typeof require !== 'undefined' ? require('./pezzi.js') : null);
var U = g.FisUI, T2 = 2 * Math.PI, unisci = S._geo.unisci, togli = S._geo.togli;
function interseca(A, B) { return togli(A, togli(A, B)); }
function allarga(A, d) { return unisci(A.map(function (x) { return [x[0] - d, x[1] + d]; })); }
function filtra(A, m) { return A.filter(function (x) { return x[1] - x[0] > m; }); }

/* ---- supporti comuni: rette e circonferenze ---- */
function raccogli(attesa, dis) {
 var R = [], C = [];
 function retta(a, b) {
  var dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy); if (m < 1e-6) return null; dx /= m; dy /= m; if (dx < -1e-9 || (Math.abs(dx) <= 1e-9 && dy < 0)) { dx = -dx; dy = -dy; }
  for (var i = 0; i < R.length; i++) { var q = R[i]; if (Math.abs(q.dx * dy - q.dy * dx) < 1e-3 && Math.abs(a[0] * q.dy - a[1] * q.dx - q.off) < 0.02 && Math.abs(b[0] * q.dy - b[1] * q.dx - q.off) < 0.02) return q; }
  q = { retta: true, dx: dx, dy: dy, off: a[0] * dy - a[1] * dx, E: { v: [], n: [], a: [] }, U: { v: [], n: [], a: [] }, min: 0.6 }; R.push(q); return q;
 }
 function cerchio(c, r) { for (var i = 0; i < C.length; i++) if (Math.hypot(C[i].c[0] - c[0], C[i].c[1] - c[1]) < 0.02 && Math.abs(C[i].r - r) < 0.02) return C[i]; var q = { c: c, r: r, E: { v: [], n: [], a: [] }, U: { v: [], n: [], a: [] }, min: 0.6 / r }; C.push(q); return q; }
 function mettiR(chi, t, a, b) { var q = retta(a, b); if (!q) return; var s = a[0] * q.dx + a[1] * q.dy, z = b[0] * q.dx + b[1] * q.dy; q[chi][t].push([Math.min(s, z), Math.max(s, z)]); }
 function mettiC(chi, t, c, r, a0, a1) { var q = cerchio(c, r), d = Math.min(T2, a1 - a0), a = ((a0 % T2) + T2) % T2; if (a > T2 - 1e-6) a = 0; if (a + d > T2 + 1e-9) q[chi][t].push([a, T2], [0, a + d - T2]); else q[chi][t].push([a, a + d]); }
 attesa.linee.forEach(function (l) { mettiR('E', l.tipo, l.a, l.b); }); attesa.archi.forEach(function (c) { mettiC('E', c.tipo, c.c, c.r, c.a0, c.a1); });
 (attesa.assi || []).forEach(function (l) { mettiR('E', 'a', l.a, l.b); });
 dis.forEach(function (e) { if (e.k === 'l') mettiR('U', e.t, e.a, e.b); else mettiC('U', e.t, e.c, e.r, e.a0, e.a1); });
 R.concat(C).forEach(function (q) { ['E', 'U'].forEach(function (k) { ['v', 'n', 'a'].forEach(function (t) { q[k][t] = unisci(q[k][t]); }); }); });
 return R.concat(C);
}
/* tratto [s, z] del supporto q come elemento da disegnare */
function pezzo(q, I, t) {
 if (!q.retta) return { k: 'c', t: t, tipo: t, c: q.c, r: q.r, a0: I[0], a1: I[1], intero: I[1] - I[0] > T2 - 1e-3 };
 function p(s) { return [s * q.dx + q.off * q.dy, s * q.dy - q.off * q.dx]; } return { k: 'l', t: t, tipo: t, a: p(I[0]), b: p(I[1]) };
}
/* la retta q è un asse di simmetria della vista? (si specchiano i punti medi e gli estremi delle linee attese) */
function simmetria(q, attesa) {
 function sp(p) { var d = p[0] * q.dy - p[1] * q.dx - q.off; return [p[0] - 2 * d * q.dy, p[1] + 2 * d * q.dx]; }
 function su(p, tipo) { return attesa.linee.some(function (l) { return l.tipo === tipo && S._geo.distSeg(p, l.a, l.b) < 0.05; }); }
 return attesa.linee.every(function (l) { return su(sp(l.a), l.tipo) && su(sp(l.b), l.tipo) && su(sp([(l.a[0] + l.b[0]) / 2, (l.a[1] + l.b[1]) / 2]), l.tipo); }) &&
  attesa.archi.every(function (c) { var z = sp(c.c); return attesa.archi.some(function (d) { return d.tipo === c.tipo && Math.abs(d.r - c.r) < 0.02 && Math.hypot(d.c[0] - z[0], d.c[1] - z[1]) < 0.05; }); });
}
function confronta(attesa, dis, opz) {
 opz = opz || {}; var o = { giuste: [], mancanti: [], sbagliate: [], troppo: [], assi: { giusti: 0, mancanti: [], troppo: [] } };
 function agg(lista, q, I, t, extra) { filtra(I, q.min).forEach(function (x) { var e = pezzo(q, x, t); for (var k in extra || {}) e[k] = extra[k]; lista.push(e); }); }
 raccogli(attesa, dis).forEach(function (q) {
  var Ev = q.E.v, En = togli(q.E.n, Ev), pieno = unisci(Ev.concat(En)), Uv = q.U.v, Un = togli(q.U.n, Uv), Ua = togli(togli(q.U.a, Uv), Un);
  agg(o.giuste, q, interseca(Ev, Uv), 'v'); agg(o.giuste, q, interseca(En, Un), 'n');
  // linee attese tracciate con un altro tipo
  agg(o.sbagliate, q, interseca(Ev, Un), 'v', { usata: 'n' }); agg(o.sbagliate, q, interseca(En, Uv), 'n', { usata: 'v' });
  var Ev2 = togli(togli(Ev, Uv), Un), En2 = togli(togli(En, Un), Uv); // qui non c'è né grossa né a tratti: se c'è solo un asse la linea manca comunque
  agg(o.mancanti, q, Ev2, 'v'); agg(o.mancanti, q, En2, 'n');
  // un giro in più di 0,6 mm oltre gli spigoli è già scartato da agg
  var largo = q.retta ? allarga(q.E.a, 9) : [];
  agg(o.troppo, q, togli(Uv, pieno), 'v'); agg(o.troppo, q, togli(Un, pieno), 'n');
  if (q.retta && opz.assi !== false) {
   var nudo = filtra(q.E.a.map(function (x) { return [x[0] + 3, x[1] - 3]; }), 0.1); nudo = togli(nudo, pieno); var m = filtra(togli(nudo, Ua), 1.2);
   if (m.length) m.forEach(function (x) { o.assi.mancanti.push(pezzo(q, x, 'a')); }); else if (nudo.length) o.assi.giusti++;
  }
  if (filtra(Ua, 0.6).length) { var fuori = filtra(togli(togli(Ua, largo), pieno), 0.6); if (fuori.length && !(q.retta && (q.E.a.length ? false : simmetria(q, attesa)))) fuori.forEach(function (x) { o.assi.troppo.push(pezzo(q, x, 'a')); }); }
 });
 o.ok = !o.mancanti.length && !o.sbagliate.length && !o.troppo.length && !o.assi.troppo.length && (opz.assi === false || !o.assi.mancanti.length);
 return o;
}
function conta(n, uno, tanti) { return n === 1 ? '1 ' + uno : n + ' ' + tanti; }
/* frasi di commento, dal più importante */
function commenti(c) {
 var f = [], mv = c.mancanti.filter(function (e) { return e.t === 'v'; }).length, mn = c.mancanti.length - mv, sn = c.sbagliate.filter(function (e) { return e.t === 'n'; }).length, sv = c.sbagliate.length - sn;
 if (mv) f.push((mv === 1 ? 'Manca ' : 'Mancano ') + conta(mv, 'tratto in vista', 'tratti in vista') + '.');
 if (mn) f.push((mn === 1 ? 'Manca ' : 'Mancano ') + conta(mn, 'tratto nascosto', 'tratti nascosti') + ': fori, cave e spigoli coperti dal materiale si disegnano a tratti.');
 if (sn) f.push(conta(sn, 'tratto è disegnato', 'tratti sono disegnati') + ' in vista, ma da questa parte il materiale ' + (sn === 1 ? 'lo' : 'li') + ' copre: serve la linea a tratti (02.1).');
 if (sv) f.push(conta(sv, 'tratto è disegnato', 'tratti sono disegnati') + ' a tratti, ma da questa parte si ' + (sv === 1 ? 'vede' : 'vedono') + ': serve la continua grossa (01.2).');
 if (c.troppo.length) f.push(conta(c.troppo.length, 'tratto non corrisponde', 'tratti non corrispondono') + ' a nessuno spigolo e a nessun contorno.');
 if (c.assi.mancanti.length) f.push((c.assi.mancanti.length === 1 ? 'Manca ' : 'Mancano ') + conta(c.assi.mancanti.length, 'asse', 'assi') + ' (linea mista fine 04.1) di fori o parti cilindriche.');
 if (c.assi.troppo.length) f.push(conta(c.assi.troppo.length, 'asse non corrisponde', 'assi non corrispondono') + ' a nessun foro, cilindro o simmetria.');
 return f;
}
/* elementi della soluzione, da disegnare o da usare nei test */
function soluzione(R) { return R.linee.map(function (l) { return { k: 'l', t: l.tipo, a: l.a, b: l.b }; }).concat(R.archi.map(function (c) { return { k: 'c', t: c.tipo, c: c.c, r: c.r, a0: c.a0, a1: c.a1 }; }), (R.assi || []).map(function (l) { return { k: 'l', t: 'a', a: l.a, b: l.b }; })); }
/* disegno di un elemento */
function segno(e, o, col, w) { return e.k === 'l' ? F.linea(e.a, e.b, e.t, o, col, w) : F.arco({ c: e.c, r: e.r, a0: e.a0, a1: e.a1, tipo: e.t, intero: e.a1 - e.a0 > T2 - 1e-3 }, o, col, w); }
/* disegnabile sul tavolo: niente curve (ellissi, compenetrazioni) nella vista richiesta e tutti gli estremi sulla griglia da 5 mm */
function g5(x) { return Math.abs(x - 5 * Math.round(x / 5)) < 0.02; }
function adatto(p, v) {
 var R = S.vista(p.solido, v); return !R.curve.length && R.linee.every(function (l) { return l.a.concat(l.b).every(g5); }) &&
  R.archi.every(function (c) { return g5(c.r) && g5(c.c[0]) && g5(c.c[1]) && [c.a0, c.a1].every(function (a) { a /= Math.PI / 12; return Math.abs(a - Math.round(a)) < 0.05; }); });
}

/* ---- foglio con le viste date; manca = vista da disegnare ---- */
function foglio(p, viste, manca, opz) {
 opz = opz || {}; var pos = F.posti(p.dim), s = '', box = [Infinity, Infinity, -Infinity, -Infinity];
 viste.forEach(function (v) { var c = F.campo(p.dim, v, pos[v]); box = [Math.min(box[0], c[0]), Math.min(box[1], c[1]), Math.max(box[2], c[2]), Math.max(box[3], c[3])]; if (v !== manca) s += F.vista(S.vista(p.solido, v), pos[v], opz); });
 return { svg: s, box: box, pos: pos };
}
/* stampa: tavola in scala 1:1 con lo spazio vuoto, soluzione sulla seconda pagina */
function stampa(p, viste, manca) {
 var A = foglio(p, viste, manca), B = foglio(p, viste, null), m = 12, w = A.box[2] - A.box[0] + 2 * m, h = A.box[3] - A.box[1] + 2 * m, c = F.campo(p.dim, manca, A.pos[manca]), mm = 'style="width:' + w + 'mm;height:' + h + 'mm"';
 var spazio = '<text x="' + (c[0]) + '" y="' + (-c[3] - 3) + '" font-size="4" fill="#555">' + 'disegna qui</text>';
 var win = g.open('', '_blank'); if (!win) return false;
 win.document.write('<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>Tavola – ' + U.esc(p.nome) + '</title><style>@page{size:A4 landscape;margin:10mm}body{font:4mm/1.4 system-ui,sans-serif;color:#111;margin:0}section{break-after:page}section:last-child{break-after:auto}h1{font-size:5mm;margin:0 0 2mm}li{list-style:"☐ "}@media print{button{display:none}}</style></head><body><button onclick="print()">Stampa</button>' +
  '<section><h1>' + U.esc(p.nome) + ' – scala 1:1</h1><div>Disegna la ' + S.VISTE[manca].nome + ' con il metodo del primo diedro, linee nascoste e assi compresi. Stampa al 100 % (senza "adatta alla pagina").</div>' + F.svg(A.svg + spazio, A.box, m, mm) + '</section><section><h1>Soluzione – ' + U.esc(p.nome) + '</h1>' + F.svg(B.svg, B.box, m, mm) +
  '<ul><li>La vista è allineata alle altre (stesse altezze, larghezze, profondità)</li><li>Contorni e spigoli in vista con la linea grossa</li><li>Spigoli nascosti a tratti</li><li>Assi di fori e cilindri, sporgenti di qualche millimetro</li><li>Nessuna linea dove due facce sono complanari o raccordate</li></ul></section></body></html>'); win.document.close(); return true;
}

/* ================= interfaccia ================= */
var CSS = '.dis .carta{background:#f6f4ec;border-radius:10px;overflow:hidden}.dis .carta svg{display:block;width:100%;max-height:74vh;touch-action:none;user-select:none;-webkit-user-select:none}.dis .carta.dis-att svg{cursor:crosshair}' +
 '.dis .barra{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 8px}.dis .barra .eb{margin:0;display:inline-flex;align-items:center;gap:7px}.dis .barra svg{width:34px;height:8px;display:block}.dis canvas.tred{aspect-ratio:4/3;background:#0b1020}' +
 '.dis ul.com{margin:6px 0;padding-left:18px;font-size:15px;line-height:1.45}.dis .leg2{font-size:13px;color:var(--mu);display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:6px}.dis .leg2 i{display:inline-block;width:16px;height:3px;vertical-align:middle;margin-right:5px}';
function stile() { U.stile(); if (!document.getElementById('dis-css')) { var s = U.h('style', { id: 'dis-css' }); s.textContent = CSS; document.head.appendChild(s); } }
var ICO = { v: '<line x1="1" y1="4" x2="33" y2="4" stroke="currentColor" stroke-width="3"/>', n: '<line x1="1" y1="4" x2="33" y2="4" stroke="currentColor" stroke-width="1.6" stroke-dasharray="6 3"/>', a: '<line x1="1" y1="4" x2="33" y2="4" stroke="currentColor" stroke-width="1.4" stroke-dasharray="11 3 2 3"/>' };
var NOMEL = { v: 'In vista', n: 'Nascosta', a: 'Asse' }, ROSSO = '#d6336c', VERDE = '#12854a', ARANCIO = '#e8590c', BLU = '#1c62d1';

/* monta(el, { pezzi(liv) → elenco, onEsito(ok), sezione? }) */
function monta(el, opz) {
 stile(); var h = U.h, st = { liv: 1, manca: 'C', p: null, dis: [], att: null, R: null, t: 'v', f: 'l', ini: null, cur: null, prec: null, somma: 0, esito: null, sol: false, primo: true, aiuto: false, assi: true, punti: { ok: 0, tot: 0 } };
 var carta = h('div', { class: 'carta dis-att' }), com = h('div', {}), barra = h('div', { class: 'barra' }), nota = h('div', { class: 'nt' }), cv = h('canvas', { class: 'tred' }), box3 = h('div', { style: 'display:none' }, [cv, h('div', { class: 'nt', text: 'Trascina per girare il pezzo.' })]), tre = null;
 var selP = h('select', { onchange: function () { nuovo(P.trova(selP.value)); } });
 function ammessi(l) { return opz.pezzi ? opz.pezzi(l) : P.tutti.filter(function (p) { return p.liv === l; }); }
 function riempi() { selP.innerHTML = ''; ammessi(st.liv).forEach(function (p) { if (adatto(p, st.manca)) selP.appendChild(h('option', { value: p.id, text: p.nome })); }); if (st.p && !selP.querySelector('option[value="' + st.p.id + '"]')) selP.appendChild(h('option', { value: st.p.id, text: st.p.nome })); if (st.p) selP.value = st.p.id; }
 function caso() { for (var i = 0; i < 60; i++) { var p = P.casuale(1 + Math.floor(Math.random() * 9999), st.liv); if (adatto(p, st.manca)) return p; } return P.tutti[0]; }
 function nuovo(p) { st.p = p; st.R = S.vista(p.solido, st.manca); st.dis = []; st.ini = null; st.esito = null; st.sol = false; st.primo = true; st.aiuto = false; box3.style.display = 'none'; b3.textContent = '🧊 Mostra il pezzo in 3D'; riempi(); com.innerHTML = ''; aggiorna(); }

 /* barra degli strumenti */
 function bt(testo, on, f, ico, tit) { var b = h('button', { class: 'eb' + (on ? ' on' : ''), title: tit || '', onclick: f }); if (ico) b.innerHTML = '<svg viewBox="0 0 34 8">' + ico + '</svg>'; b.appendChild(document.createTextNode(testo)); return b; }
 function faiBarra() {
  barra.innerHTML = '';
  ['v', 'n', 'a'].forEach(function (t, i) { barra.appendChild(bt(NOMEL[t], st.t === t && st.f !== 'x', function () { st.t = t; if (st.f === 'x') st.f = 'l'; st.ini = null; faiBarra(); disegna(); }, ICO[t], 'tasto ' + (i + 1))); });
  barra.appendChild(h('span', { style: 'width:10px' }));
  [['l', '╱ Retta', 'tasto R'], ['c', '○ Cerchio', 'tasto C'], ['ar', '◠ Arco', 'tasto O'], ['x', '⌫ Gomma', 'tasto G']].forEach(function (x) { barra.appendChild(bt(x[1], st.f === x[0], function () { st.f = x[0]; st.ini = null; faiBarra(); disegna(); }, null, x[2])); });
  barra.appendChild(h('span', { style: 'width:10px' }));
  barra.appendChild(bt('↶ Annulla', false, annulla, null, 'Ctrl+Z')); barra.appendChild(bt('Pulisci', false, function () { if (st.dis.length) { st.dis = []; st.ini = null; st.esito = null; com.innerHTML = ''; disegna(); } }));
  var N = { l: 'Clicca il primo e il secondo punto: la linea continua dal punto raggiunto finché non riclicchi lo stesso punto o premi Esc. Puoi anche trascinare.', c: 'Clicca il centro, poi un punto della circonferenza.', ar: 'Clicca il centro, poi l\'inizio e la fine dell\'arco, girando nel verso voluto.', x: 'Clicca la linea da cancellare.' }; nota.textContent = N[st.f];
 }
 function annulla() { if (st.ini) st.ini = null; else st.dis.pop(); st.esito = null; disegna(); }

 /* foglio */
 var svg = null, base = '', geo = null;
 function aggiorna() {
  var viste = ['A', 'B', 'C']; geo = foglio(st.p, viste, st.manca); var b = geo.box, c = F.campo(st.p.dim, st.manca, geo.pos[st.manca]), s = '<rect x="-500" y="-500" width="1200" height="1200" fill="#f6f4ec"/>', x, y, M = 12;
  geo.campo = [c[0] - 10, c[1] - 10, c[2] + 10, c[3] + 10];
  for (x = Math.ceil((b[0] - M) / 5) * 5; x <= b[2] + M; x += 5) s += '<line x1="' + x + '" x2="' + x + '" y1="' + (-b[3] - M) + '" y2="' + (-b[1] + M) + '" stroke="#9db4c8" stroke-opacity="' + (x % 10 ? 0.22 : 0.42) + '" stroke-width="0.15"/>';
  for (y = Math.ceil((b[1] - M) / 5) * 5; y <= b[3] + M; y += 5) s += '<line y1="' + (-y) + '" y2="' + (-y) + '" x1="' + (b[0] - M) + '" x2="' + (b[2] + M) + '" stroke="#9db4c8" stroke-opacity="' + (y % 10 ? 0.22 : 0.42) + '" stroke-width="0.15"/>';
  s += '<rect x="' + geo.campo[0] + '" y="' + (-geo.campo[3]) + '" width="' + (geo.campo[2] - geo.campo[0]) + '" height="' + (geo.campo[3] - geo.campo[1]) + '" fill="#1c62d1" fill-opacity="0.05" stroke="#1c62d1" stroke-opacity="0.35" stroke-width="0.25" stroke-dasharray="2 1.5"/>';
  viste.forEach(function (v) { var q = F.campo(st.p.dim, v, geo.pos[v]); s += '<text x="' + (v === st.manca ? geo.campo[0] + 1.5 : q[0]) + '" y="' + (v === st.manca ? -geo.campo[1] - 1.5 : -q[1] + 7.5) + '" font-size="3.6" font-family="system-ui,sans-serif" fill="' + (v === st.manca ? BLU : '#66708a') + '">' + (v === st.manca ? 'disegna qui' : S.VISTE[v].nome) + '</text>'; });
  base = s + geo.svg; disegna(); if (tre && box3.style.display !== 'none') tre.solido(st.p.solido);
 }
 function disegna() {
  var o = geo.pos[st.manca], b = geo.box, s = base, M = 12, c = st.esito;
  st.dis.forEach(function (e) { s += segno(e, o, st.sol ? '#9aa0ad' : null); });
  if (st.sol) s += F.vista(st.R, o, { col: VERDE, assi: st.assi });
  if (c && !st.sol) { c.giuste.forEach(function (e) { s += segno(e, o, VERDE); }); c.sbagliate.forEach(function (e) { s += segno({ k: e.k, t: e.usata, a: e.a, b: e.b, c: e.c, r: e.r, a0: e.a0, a1: e.a1 }, o, ARANCIO); }); c.troppo.concat(c.assi.troppo).forEach(function (e) { s += segno(e, o, ROSSO); }); }
  if (st.cur) s += richiami(st.cur);
  var an = anteprima(); if (an) s += segno(an, o, BLU);
  if (st.ini) s += '<circle cx="' + (o[0] + st.ini[0]) + '" cy="' + (-o[1] - st.ini[1]) + '" r="1" fill="' + BLU + '"/>';
  if (st.cur && st.f !== 'x') s += '<circle cx="' + (o[0] + st.cur[0]) + '" cy="' + (-o[1] - st.cur[1]) + '" r="1.1" fill="none" stroke="' + BLU + '" stroke-width="0.4"/>';
  if (!svg) { carta.innerHTML = F.svg(s, b, M); svg = carta.firstChild; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Foglio da disegno'); collega(); } else { var vb = F.svg('', b, M); svg.setAttribute('viewBox', /viewBox="([^"]*)"/.exec(vb)[1]); svg.innerHTML = s; }
 }
 /* linee di richiamo dal punto della vista mancante alle altre due (primo diedro; tra B e C si passa dalla retta a 45°) */
 function richiami(p) {
  var X, Y, Z, D = st.p.dim[1], H = st.p.dim[2], q = geo.pos, s = '', at = '" stroke="' + BLU + '" stroke-width="0.25" stroke-dasharray="1 1" stroke-opacity="0.8"/>';
  function l(x0, y0, x1, y1) { s += '<line x1="' + x0 + '" y1="' + (-y0) + '" x2="' + x1 + '" y2="' + (-y1) + at; }
  var gx = q.C[0], gy = q.B[1]; // foglio: B = (X, gy + Y), C = (gx − Y, Z); passaggio B–C: x − gx = −Y e y − gy = Y
  if (st.manca === 'C') { Y = -p[0]; Z = p[1]; l(gx - Y, Z, 0, Z); l(gx - Y, Z, gx - Y, gy + Y); l(gx - Y, gy + Y, 0, gy + Y); }
  if (st.manca === 'B') { X = p[0]; Y = p[1]; l(X, gy + Y, X, H); l(X, gy + Y, gx - Y, gy + Y); l(gx - Y, gy + Y, gx - Y, H); }
  if (st.manca === 'A') { X = p[0]; Z = p[1]; l(X, Z, X, gy); l(X, Z, gx, Z); }
  if (st.manca !== 'A') s += '<line x1="' + gx + '" y1="' + (-gy) + '" x2="' + (gx - D) + '" y2="' + (-gy - D) + at; return s;
 }
 function anteprima() {
  if (!st.ini || !st.cur || st.f === 'x') return null; var a = st.ini, b = st.cur, r;
  if (st.f === 'l') return a[0] === b[0] && a[1] === b[1] ? null : { k: 'l', t: st.t, a: a, b: b };
  if (st.f === 'c') { r = raggio(a, st.libero || b); return r ? { k: 'c', t: st.t, c: a, r: r, a0: 0, a1: T2 } : null; }
  if (!st.prec) { r = raggio(a, st.libero || b); return r ? { k: 'c', t: 'a', c: a, r: r, a0: 0, a1: T2 } : null; }
  var s = Math.round(st.somma / (Math.PI / 12)) * Math.PI / 12; if (Math.abs(s) < 0.1) return null; s = Math.max(-T2, Math.min(T2, s)); return { k: 'c', t: st.t, c: a, r: st.prec.r, a0: s > 0 ? st.prec.a : st.prec.a + s, a1: s > 0 ? st.prec.a + s : st.prec.a };
 }
 function raggio(c, p) { return 5 * Math.round(Math.hypot(p[0] - c[0], p[1] - c[1]) / 5); }
 function dove(e) { var m = svg.getScreenCTM(); if (!m) return null; var q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), o = geo.pos[st.manca]; return [q.x - o[0], -q.y - o[1]]; }
 function griglia(p) { return [5 * Math.round(p[0] / 5), 5 * Math.round(p[1] / 5)]; }
 function vicinoA(p) { var m = 3, k = -1; st.dis.forEach(function (e, i) { var d = e.k === 'l' ? S._geo.distSeg(p, e.a, e.b) : Math.abs(Math.hypot(p[0] - e.c[0], p[1] - e.c[1]) - e.r); if (d < m) { m = d; k = i; } }); return k; }
 function metti(e) { if (e) { st.dis.push(e); st.esito = null; } }
 function collega() {
  var giu = null;
  svg.addEventListener('pointerdown', function (e) {
   if (e.button) return; e.preventDefault(); var p = dove(e); if (!p) return; if (st.sol) return; try { svg.setPointerCapture(e.pointerId); } catch (x) { /* niente */ }
   st.libero = p; st.cur = griglia(p); giu = st.cur; if (st.esito) { st.esito = null; com.innerHTML = ''; }
   if (st.f === 'x') { var k = vicinoA(p); if (k >= 0) st.dis.splice(k, 1); giu = null; disegna(); return; }
   if (!st.ini) { st.ini = st.cur; st.appena = true; st.prec = null; } else st.appena = false; disegna();
  });
  svg.addEventListener('pointermove', function (e) {
   var p = dove(e); if (!p) return; st.libero = p; st.cur = griglia(p);
   if (st.f === 'ar' && st.prec && st.ini) { var a = Math.atan2(p[1] - st.ini[1], p[0] - st.ini[0]), d = a - st.ang; while (d > Math.PI) d -= T2; while (d < -Math.PI) d += T2; st.somma += d; st.ang = a; }
   if (!st.sol) disegna();
  });
  svg.addEventListener('pointerup', function (e) {
   if (!giu || st.sol) return; var p = dove(e); st.libero = p; st.cur = griglia(p); var mosso = giu[0] !== st.cur[0] || giu[1] !== st.cur[1]; giu = null; var fresco = st.appena;
   if (fresco && !mosso) { disegna(); return; } // primo clic: aspetta il secondo
   var an = anteprima();
   if (st.f === 'l') { if (!an) st.ini = null; else { metti(an); st.ini = fresco ? null : st.cur; } }
   else if (st.f === 'c') { metti(an); st.ini = null; }
   else if (!st.prec) { var r = raggio(st.ini, p); if (r) { var q = Math.atan2(p[1] - st.ini[1], p[0] - st.ini[0]); st.prec = { r: r, a: Math.round(q / (Math.PI / 12)) * Math.PI / 12 }; st.somma = 0; st.ang = st.prec.a; } }
   else { metti(an); st.ini = null; st.prec = null; }
   st.appena = false; disegna();
  });
  svg.addEventListener('pointerleave', function () { if (!giu) { st.cur = null; if (!st.sol) disegna(); } });
  svg.addEventListener('contextmenu', function (e) { e.preventDefault(); st.ini = null; st.prec = null; disegna(); });
 }
 function tasti(e) {
  if (!root.isConnected) { document.removeEventListener('keydown', tasti); return; } var q = e.target && e.target.tagName; if (q === 'INPUT' || q === 'TEXTAREA' || q === 'SELECT') return;
  if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); annulla(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
  var k = { 1: ['t', 'v'], 2: ['t', 'n'], 3: ['t', 'a'], r: ['f', 'l'], c: ['f', 'c'], o: ['f', 'ar'], g: ['f', 'x'] }[e.key.toLowerCase()];
  if (e.key === 'Escape') { st.ini = null; st.prec = null; disegna(); } else if (k) { st[k[0]] = k[1]; if (k[0] === 't' && st.f === 'x') st.f = 'l'; st.ini = null; faiBarra(); disegna(); }
 }

 function verifica() {
  st.ini = null; if (!st.dis.length) { com.innerHTML = ''; com.appendChild(h('div', { class: 'nt', text: 'Il campo azzurro è ancora vuoto: disegna la vista, poi verifica.' })); disegna(); return; }
  var c = confronta(st.R, st.dis, { assi: st.assi }); st.esito = c; com.innerHTML = '';
  if (st.primo) { st.punti.tot++; if (c.ok) st.punti.ok++; if (opz.onEsito) opz.onEsito(c.ok); st.primo = false; }
  com.appendChild(h('div', { class: 'fbk ' + (c.ok ? 'si' : 'no'), text: c.ok ? '✅ Vista giusta' + (st.aiuto ? ' (con l\'aiuto del 3D)' : '') : '❌ Non ancora' }));
  if (!c.ok) { com.appendChild(h('ul', { class: 'com' }, commenti(c).map(function (x) { return h('li', { text: x }); }))); com.appendChild(h('div', { class: 'leg2', html: [[VERDE, 'giusto'], [ARANCIO, 'tipo di linea sbagliato'], [ROSSO, 'di troppo']].map(function (x) { return '<span><i style="background:' + x[0] + '"></i>' + x[1] + '</span>'; }).join('') })); com.appendChild(h('div', { class: 'nt', text: 'Correggi e verifica di nuovo: conta il primo tentativo.' })); }
  com.appendChild(h('div', { class: 'nt', text: 'Giuste al primo tentativo: ' + st.punti.ok + ' su ' + st.punti.tot })); disegna();
 }
 function mostraSol() {
  if (st.primo) { st.punti.tot++; if (opz.onEsito) opz.onEsito(false); st.primo = false; } st.sol = !st.sol; st.ini = null; st.esito = null; com.innerHTML = '';
  if (st.sol) com.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: 'In verde la vista calcolata dal pezzo; in grigio il tuo disegno. Ripremi "Soluzione" per tornare a disegnare.' })); disegna();
 }
 var b3 = h('button', { class: 'eb', onclick: function () { var on = box3.style.display === 'none'; box3.style.display = on ? '' : 'none'; b3.textContent = on ? 'Nascondi il pezzo in 3D' : '🧊 Mostra il pezzo in 3D'; if (on) { if (st.primo) st.aiuto = true; if (!tre) tre = F.gira3D(cv, st.p.solido, { az: 0.6, el: 0.5 }); else tre.solido(st.p.solido); tre.disegna(); } } });
 var assi = h('input', { type: 'checkbox' }); assi.checked = true; assi.onchange = function () { st.assi = assi.checked; st.esito = null; disegna(); };
 var stp = h('button', { class: 'eb', text: '🖨 Stampa la tavola', onclick: function () { if (!stampa(st.p, ['A', 'B', 'C'], st.manca)) { com.innerHTML = ''; com.appendChild(h('div', { class: 'err', text: 'Il browser ha bloccato la finestra di stampa: consenti le finestre popup per questo sito.' })); } } });
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Esercizio' }),
  h('div', { class: 'riga' }, [h('label', { text: 'Livello' }), U.selettore([[1, '1 · solo facce piane'], [2, '2 · fori e raccordi'], [3, '3 · difficile']], 1, function (v) { st.liv = +v; st.p = null; riempi(); nuovo(P.trova(selP.value)); })]),
  h('div', { class: 'riga' }, [h('label', { text: 'Vista da disegnare' }), U.selettore([['C', 'da sinistra'], ['B', 'dall\'alto'], ['A', 'di fronte']], 'C', function (v) { st.manca = v; if (!adatto(st.p, v)) st.p = null; riempi(); nuovo(st.p || P.trova(selP.value)); })]),
  h('div', { class: 'riga' }, [h('label', { text: 'Pezzo' }), selP]),
  h('div', { class: 'riga' }, [h('button', { class: 'eb prim', text: '🎲 Pezzo sempre nuovo', onclick: function () { nuovo(caso()); } }), b3]),
  h('label', { class: 'nt', style: 'display:flex;gap:8px;align-items:center;margin:8px 0' }, [assi, 'Controlla anche gli assi']), box3,
  h('div', { class: 'riga', style: 'margin-top:12px' }, [h('button', { class: 'eb prim', text: 'Verifica', onclick: verifica }), h('button', { class: 'eb', text: 'Soluzione', onclick: mostraSol }), stp]), com]);
 var root = h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [barra, carta, nota]), right])]); el.appendChild(root); document.addEventListener('keydown', tasti);
 faiBarra(); riempi(); nuovo(P.trova(selP.value)); return { stato: st, root: root, nuovo: nuovo, verifica: verifica };
}

g.DisTavolo = { confronta: confronta, commenti: commenti, soluzione: soluzione, adatto: adatto, segno: segno, foglio: foglio, stampa: stampa, stile: stile, monta: monta };
if (typeof module !== 'undefined') module.exports = g.DisTavolo;
})(typeof window !== 'undefined' ? window : globalThis);
