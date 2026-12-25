/* Disegno tecnico · Tavolo da disegno (DisTavolo): date alcune viste, si disegna quella che manca con riga, compasso e curve per punti, scegliendo il
 * tipo di linea; il codice confronta il disegno con la vista calcolata dal pezzo in 3D (DisSolidi).
 * confronta(attesa, disegno, opz) → { ok, giuste, mancanti, sbagliate, troppo, assi } (funzione pura, provata in tests/tavolo_disegno_test.js):
 *  - il confronto è fatto retta per retta e cerchio per cerchio: non conta in quanti pezzi si traccia una linea né l'ordine;
 *  - una linea in vista copre quella nascosta e l'asse che le stanno sotto (ordine di prevalenza, UNI EN ISO 128-2);
 *  - gli assi possono sporgere quanto si vuole (fino a 12 mm); un asse in più è accettato se è un asse di simmetria della vista;
 *  - le curve (ellissi, compenetrazioni) si confrontano per distanza, fino a 1 mm (DisCurve): il risultato porta anche lo scarto;
 *  - opz.mano: riga e compasso entro mezzo millimetro dalla linea giusta valgono come giusti (estremi fuori dalla griglia); attesa.anche = linee già
 *    stampate sul foglio, che si possono ripassare ma non sono richieste.
 * Elementi disegnati: { k: 'l', t: 'v' | 'n' | 'a' | 'f', a: [x, y], b: [x, y] }, { k: 'c', t, c: [x, y], r, a0, a1 } (cerchio intero: a1 − a0 = 2π),
 * { k: 's', t, P: punti segnati, ch: chiusa, L: spezzata fitta }. Le linee di costruzione (t: 'f') non si giudicano. */
(function (g) {
'use strict';
var S = g.DisSolidi || (typeof require !== 'undefined' ? require('./solidi.js') : null), F = g.DisFoglio || (typeof require !== 'undefined' ? require('./foglio.js') : null), P = g.DisPezzi || (typeof require !== 'undefined' ? require('./pezzi.js') : null);
var K = g.DisCurve || (typeof require !== 'undefined' ? require('./curve.js') : null), A = g.DisAgganci || (typeof require !== 'undefined' ? require('./agganci.js') : null), U = g.FisUI, T2 = 2 * Math.PI, unisci = S._geo.unisci, togli = S._geo.togli;
function interseca(A, B) { return togli(A, togli(A, B)); }
function allarga(A, d) { return unisci(A.map(function (x) { return [x[0] - d, x[1] + d]; })); }
function filtra(A, m) { return A.filter(function (x) { return x[1] - x[0] > m; }); }

/* ---- supporti comuni: rette e circonferenze ---- */
function raccogli(attesa, dis) {
 var R = [], C = [];
 function retta(a, b) {
  var dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy); if (m < 1e-6) return null; dx /= m; dy /= m; if (dx < -1e-9 || (Math.abs(dx) <= 1e-9 && dy < 0)) { dx = -dx; dy = -dy; }
  for (var i = 0; i < R.length; i++) { var q = R[i]; if (Math.abs(q.dx * dy - q.dy * dx) < 1e-3 && Math.abs(a[0] * q.dy - a[1] * q.dx - q.off) < 0.02 && Math.abs(b[0] * q.dy - b[1] * q.dx - q.off) < 0.02) return q; }
  q = { retta: true, dx: dx, dy: dy, off: a[0] * dy - a[1] * dx, E: { v: [], n: [], a: [], x: [] }, U: { v: [], n: [], a: [], x: [] }, min: 0.6 }; R.push(q); return q;
 }
 function cerchio(c, r) { for (var i = 0; i < C.length; i++) if (Math.hypot(C[i].c[0] - c[0], C[i].c[1] - c[1]) < 0.02 && Math.abs(C[i].r - r) < 0.02) return C[i]; var q = { c: c, r: r, E: { v: [], n: [], a: [], x: [] }, U: { v: [], n: [], a: [], x: [] }, min: 0.6 / r }; C.push(q); return q; }
 function mettiR(chi, t, a, b) { var q = retta(a, b); if (!q) return; var s = a[0] * q.dx + a[1] * q.dy, z = b[0] * q.dx + b[1] * q.dy; q[chi][t].push([Math.min(s, z), Math.max(s, z)]); }
 function mettiC(chi, t, c, r, a0, a1) { var q = cerchio(c, r), d = Math.min(T2, a1 - a0), a = ((a0 % T2) + T2) % T2; if (a > T2 - 1e-6) a = 0; if (a + d > T2 + 1e-9) q[chi][t].push([a, T2], [0, a + d - T2]); else q[chi][t].push([a, a + d]); }
 attesa.linee.forEach(function (l) { mettiR('E', l.tipo, l.a, l.b); }); attesa.archi.forEach(function (c) { mettiC('E', c.tipo, c.c, c.r, c.a0, c.a1); });
 (attesa.assi || []).forEach(function (l) { mettiR('E', 'a', l.a, l.b); });
 if (attesa.anche) { attesa.anche.linee.concat(attesa.anche.assi || []).forEach(function (l) { mettiR('E', 'x', l.a, l.b); }); attesa.anche.archi.forEach(function (c) { mettiC('E', 'x', c.c, c.r, c.a0, c.a1); }); }
 dis.forEach(function (e) { if (e.k === 'l') mettiR('U', e.t, e.a, e.b); else mettiC('U', e.t, e.c, e.r, e.a0, e.a1); });
 R.concat(C).forEach(function (q) { ['E', 'U'].forEach(function (k) { ['v', 'n', 'a', 'x'].forEach(function (t) { q[k][t] = unisci(q[k][t]); }); }); });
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
/* riga e compasso a mano: una linea che sta entro mezzo millimetro da quella giusta si porta sopra; quelle già esatte non cambiano */
function raddrizza(attesa, dis) {
 var M = 0.6, Q = [attesa, attesa.anche].filter(Boolean), R = [].concat.apply([], Q.map(function (q) { return q.linee.concat(q.assi || []); })), C = [].concat.apply([], Q.map(function (q) { return q.archi; }));
 return dis.map(function (e) {
  var k = null, m = M;
  if (e.k === 'c') { C.forEach(function (c) { var d = Math.max(Math.hypot(c.c[0] - e.c[0], c.c[1] - e.c[1]), Math.abs(c.r - e.r)); if (d < m) { m = d; k = c; } }); return k && m > 1e-3 ? { k: 'c', t: e.t, c: k.c, r: k.r, a0: e.a0, a1: e.a1 } : e; }
  if (e.k !== 'l') return e; var l = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]); if (l < 1e-6) return e;
  R.forEach(function (r) { var dx = r.b[0] - r.a[0], dy = r.b[1] - r.a[1], n = Math.hypot(dx, dy); if (n < 1e-6 || Math.abs(dx * (e.b[1] - e.a[1]) - dy * (e.b[0] - e.a[0])) > 0.05 * n * l) return; var d = Math.max.apply(null, [e.a, e.b].map(function (p) { return Math.abs((p[0] - r.a[0]) * dy - (p[1] - r.a[1]) * dx) / n; })); if (d < m) { m = d; k = r; } });
  if (!k || m < 1e-3) return e; var ux = (k.b[0] - k.a[0]), uy = (k.b[1] - k.a[1]), n = ux * ux + uy * uy;
  function su(p) { var s = ((p[0] - k.a[0]) * ux + (p[1] - k.a[1]) * uy) / n; return [k.a[0] + s * ux, k.a[1] + s * uy]; } return { k: 'l', t: e.t, a: su(e.a), b: su(e.b) };
 });
}
/* una linea come spezzata, per confrontarla con le curve */
function spezzata(e) { if (e.p) return e.p; if (e.k === 'l' || !e.c) return [e.a, e.b]; var o = [], n = Math.max(8, Math.ceil((e.a1 - e.a0) / 0.06)); for (var i = 0; i <= n; i++) { var t = e.a0 + (e.a1 - e.a0) * i / n; o.push([e.c[0] + e.r * Math.cos(t), e.c[1] + e.r * Math.sin(t)]); } return o; }
/* curve disegnate contro curve attese; una curva può anche ripassare rette e archi, già fatti o no */
function confrontaCurve(o, attesa, mie) {
 var L = attesa.curve.map(function (c) { return { p: c.p, tipo: c.tipo }; }), anche = attesa.anche;
 o.giuste.concat(o.sbagliate).forEach(function (e) { L.push({ p: spezzata(e), tipo: e.t, fatta: true }); }); o.mancanti.forEach(function (e) { L.push({ p: spezzata(e), tipo: e.t, da: e.k }); });
 if (anche) anche.linee.concat(anche.archi).forEach(function (e) { L.push({ p: spezzata(e), tipo: e.tipo, fatta: true }); });
 var q = K.confronta(L, mie.map(function (e) { return { p: e.L || K.liscia(e.P, e.ch), t: e.t }; }));
 // riga o compasso usati dove la linea è una curva
 o.troppo.forEach(function (e) { e.curva = attesa.curve.some(function (c) { return spezzata(e).every(function (p) { return K.lontano(p, c.p) < 1.2; }); }); });
 o.giuste = o.giuste.concat(q.giuste); o.sbagliate = o.sbagliate.concat(q.sbagliate); o.troppo = o.troppo.concat(q.troppo); o.mancanti = q.mancanti; if (mie.length) o.scarto = q.scarto;
}
function confronta(attesa, dis, opz) {
 opz = opz || {}; dis = dis.filter(function (e) { return e.t !== 'f'; }); var mie = dis.filter(function (e) { return e.k === 's'; }); dis = dis.filter(function (e) { return e.k !== 's'; }); if (opz.mano) dis = raddrizza(attesa, dis);
 var o = { giuste: [], mancanti: [], sbagliate: [], troppo: [], assi: { giusti: 0, mancanti: [], troppo: [] } };
 function agg(lista, q, I, t, extra) { filtra(I, q.min).forEach(function (x) { var e = pezzo(q, x, t); for (var k in extra || {}) e[k] = extra[k]; lista.push(e); }); }
 raccogli(attesa, dis).forEach(function (q) {
  var Ev = q.E.v, En = togli(q.E.n, Ev), pieno = unisci(Ev.concat(En, q.E.x)), Uv = q.U.v, Un = togli(q.U.n, Uv), Ua = togli(togli(q.U.a, Uv), Un);
  agg(o.giuste, q, interseca(Ev, Uv), 'v'); agg(o.giuste, q, interseca(En, Un), 'n');
  // linee attese tracciate con un altro tipo
  agg(o.sbagliate, q, interseca(Ev, Un), 'v', { usata: 'n' }); agg(o.sbagliate, q, interseca(En, Uv), 'n', { usata: 'v' });
  var Ev2 = togli(togli(Ev, Uv), Un), En2 = togli(togli(En, Un), Uv); // qui non c'è né grossa né a tratti: se c'è solo un asse la linea manca comunque
  agg(o.mancanti, q, Ev2, 'v'); agg(o.mancanti, q, En2, 'n');
  // un giro in più di 0,6 mm oltre gli spigoli è già scartato da agg
  var largo = q.retta ? allarga(q.E.a.concat(q.E.x), 9) : [];
  agg(o.troppo, q, togli(Uv, pieno), 'v'); agg(o.troppo, q, togli(Un, pieno), 'n');
  if (q.retta && opz.assi !== false) {
   var nudo = filtra(q.E.a.map(function (x) { return [x[0] + 3, x[1] - 3]; }), 0.1); nudo = togli(nudo, pieno); var m = filtra(togli(nudo, Ua), 1.2);
   if (m.length) m.forEach(function (x) { o.assi.mancanti.push(pezzo(q, x, 'a')); }); else if (nudo.length) o.assi.giusti++;
  }
  if (filtra(Ua, 0.6).length) { var fuori = filtra(togli(togli(Ua, largo), pieno), 0.6); if (fuori.length && !(q.retta && (q.E.a.length ? false : simmetria(q, attesa.anche || attesa)))) fuori.forEach(function (x) { o.assi.troppo.push(pezzo(q, x, 'a')); }); }
 });
 if (mie.length || (attesa.curve || []).length) confrontaCurve(o, attesa.curve ? attesa : Object.assign({}, attesa, { curve: [] }), mie);
 o.ok = !o.mancanti.length && !o.sbagliate.length && !o.troppo.length && !o.assi.troppo.length && (opz.assi === false || !o.assi.mancanti.length);
 return o;
}
/* ---- sezioni: vista attesa, zone da tratteggiare, campitura fatta dall'utente ---- */
function sezione(p) { return p._sezA || (p._sezA = sezioneNuova(p)); } // ogni pezzo la calcola una volta sola
function sezioneNuova(p) { // le linee nascoste non si disegnano: restano a parte in nascoste, per non segnarle come errore grave
 var R = S.vista([{ solido: p.solido, nervature: !!p.senzaNervature, senzaNervature: p.senzaNervature }], 'A', { sezione: { tratti: p.sez } }); R.nascoste = R.linee.filter(function (l) { return l.tipo === 'n'; }).map(function (l) { return { k: 'l', a: l.a, b: l.b }; }).concat(R.archi.filter(function (c) { return c.tipo === 'n'; }).map(function (c) { return { k: 'c', c: c.c, r: c.r, a0: c.a0, a1: c.a1 }; }), R.curve.filter(function (c) { return c.tipo === 'n'; }).map(function (c) { return { k: 's', p: c.p }; }));
 ['linee', 'archi', 'curve'].forEach(function (k) { R[k] = R[k].filter(function (e) { return e.tipo === 'v'; }); }); return R;
}
/* quadretti da 0,5 mm: centro (x0 + (i + 0,5)/2, y0 + (j + 0,5)/2) */
function maschera(p) {
 if (p._masc) return p._masc;
 var b = [-10, -10, p.dim[0] + 10, p.dim[2] + 10], n = 2 * (b[2] - b[0]), m = 2 * (b[3] - b[1]), M = new Uint8Array(n * m), s = p.senzaNervature || p.solido;
 for (var j = 0; j < m; j++) for (var i = 0; i < n; i++) { var x = b[0] + (i + 0.5) / 2, z = b[1] + (j + 0.5) / 2; for (var k = 0; k < p.sez.length; k++) { var t = p.sez[k]; if ((t[0] === null || x > t[0]) && (t[1] === null || x < t[1]) && s.dentro([x, t[2] + 1e-4, z])) M[j * n + i] = 1; } }
 return p._masc = { b: b, n: n, m: m, M: M };
}
/* zona chiusa dalle linee grosse attorno al punto q: riempimento a quadretti; null se la zona non è chiusa */
function riempi(p, dis, q, dentroAssi) {
 var b = [-10, -10, p.dim[0] + 10, p.dim[2] + 10], n = 2 * (b[2] - b[0]), m = 2 * (b[3] - b[1]), O = new Uint8Array(n * m), V = new Uint8Array(n * m); // muri a destra (O) e sopra (V) di ogni quadretto
 function muro(A, i, j) { if (i >= 0 && i < n && j >= 0 && j < m) A[j * n + i] = 1; }
 function passa(x, y, inOriz) { // la linea attraversa la riga (o colonna) dei centri in (x, y)
  var u = (x - b[0]) * 2 - 0.5, w = (y - b[1]) * 2 - 0.5; if (inOriz) muro(O, Math.floor(u), Math.round(w)); else muro(V, Math.round(u), Math.floor(w));
 }
 var muri = []; dis.forEach(function (e) { if (e.k !== 's') { muri.push(e); return; } var L = e.L || K.liscia(e.P, e.ch); for (var i = 1; i < L.length; i++) muri.push({ k: 'l', t: e.t, a: L[i - 1], b: L[i] }); });
 muri.forEach(function (e) {
  if (e.t !== 'v' && !(dentroAssi && e.t === 'a')) return; var i, j, x, y;
  if (e.k === 'l') {
   for (j = 0; j < m; j++) { y = b[1] + (j + 0.5) / 2; if ((e.a[1] - y) * (e.b[1] - y) < 0) passa(e.a[0] + (e.b[0] - e.a[0]) * (y - e.a[1]) / (e.b[1] - e.a[1]), y, true); }
   for (i = 0; i < n; i++) { x = b[0] + (i + 0.5) / 2; if ((e.a[0] - x) * (e.b[0] - x) < 0) passa(x, e.a[1] + (e.b[1] - e.a[1]) * (x - e.a[0]) / (e.b[0] - e.a[0]), false); }
  } else if (e.k === 'c') {
   var su = function (px, py) { var a = Math.atan2(py - e.c[1], px - e.c[0]); while (a < e.a0 - 1e-9) a += T2; return a <= e.a1 + 1e-9; };
   for (j = 0; j < m; j++) { y = b[1] + (j + 0.5) / 2; var d = e.r * e.r - (y - e.c[1]) * (y - e.c[1]); if (d > 0) [-1, 1].forEach(function (s) { x = e.c[0] + s * Math.sqrt(d); if (su(x, y)) passa(x, y, true); }); }
   for (i = 0; i < n; i++) { x = b[0] + (i + 0.5) / 2; d = e.r * e.r - (x - e.c[0]) * (x - e.c[0]); if (d > 0) [-1, 1].forEach(function (s) { y = e.c[1] + s * Math.sqrt(d); if (su(x, y)) passa(x, y, false); }); }
  }
 });
 var i0 = Math.floor((q[0] - b[0]) * 2), j0 = Math.floor((q[1] - b[1]) * 2); if (i0 < 0 || j0 < 0 || i0 >= n || j0 >= m) return null;
 var M = new Uint8Array(n * m), pila = [j0 * n + i0]; M[pila[0]] = 1;
 while (pila.length) {
  var k = pila.pop(), i = k % n, j = (k - i) / n; if (!i || !j || i === n - 1 || j === m - 1) return null;
  if (!O[k] && !M[k + 1]) { M[k + 1] = 1; pila.push(k + 1); } if (!O[k - 1] && !M[k - 1]) { M[k - 1] = 1; pila.push(k - 1); }
  if (!V[k] && !M[k + n]) { M[k + n] = 1; pila.push(k + n); } if (!V[k - n] && !M[k - n]) { M[k - n] = 1; pila.push(k - n); }
 }
 return { b: b, n: n, m: m, M: M };
}
/* righe a 45° (o −45°) dentro una maschera, distanti circa 3 mm */
function righeCampo(Z, verso) {
 var o = [], v = verso || 1, s, i, j, ini; for (s = -Z.m; s < Z.n + Z.m; s += 8) { ini = null; for (j = 0; j <= Z.m; j++) { i = v > 0 ? s + j : s - j + Z.m; var d = j < Z.m && i >= 0 && i < Z.n && Z.M[j * Z.n + i]; if (d && ini === null) ini = j; if (!d && ini !== null) { var x = function (jj) { return Z.b[0] + (v > 0 ? s + jj : s + Z.m - jj + 1) / 2; }; o.push([[x(ini), Z.b[1] + ini / 2], [x(j), Z.b[1] + j / 2]]); ini = null; } } } return o;
}
/* confronto delle campiture: aree (mm²) da tratteggiare e non tratteggiate, e tratteggiate per errore */
function confrontaCampi(p, zone) { var A = maschera(p), mn = 0, tr = 0, tot = 0; for (var k = 0; k < A.M.length; k++) { var u = zone.some(function (z) { return z.M[k]; }); if (A.M[k]) { tot++; if (!u) mn++; } else if (u) tr++; } return { manca: mn / 4, troppo: tr / 4, area: tot / 4, ok: mn < 12 && tr < 12 }; }
/* confronto completo di una sezione disegnata: linee e assi, campiture { k: 'h', p: [x, y] }, linee nascoste inutili */
function confrontaSezione(p, dis, opz) {
 var R = sezione(p), linee = dis.filter(function (e) { return e.k !== 'h'; }), nas = [], att = { linee: R.nascoste.filter(function (e) { return e.k === 'l'; }).map(function (e) { return { a: e.a, b: e.b, tipo: 'n' }; }), archi: R.nascoste.filter(function (e) { return e.k === 'c'; }).map(function (c) { return { c: c.c, r: c.r, a0: c.a0, a1: c.a1, tipo: 'n' }; }), curve: R.nascoste.filter(function (e) { return e.k === 's'; }).map(function (e) { return { p: e.p, tipo: 'n' }; }) };
 linee = linee.filter(function (e) { if (e.t !== 'n') return true; var q = confronta(att, [e], { assi: false }); if (q.troppo.length) return true; nas.push(e); return false; });
 var c = confronta(R, linee, opz), z = dis.filter(function (e) { return e.k === 'h'; }).map(function (e) { return riempi(p, linee, e.p, p.modo === 'semi'); }).filter(Boolean);
 c.campi = confrontaCampi(p, z); c.nascoste = nas.length; c.ok = c.ok && c.campi.ok; return c;
}
function mm(x) { return (Math.round(x * 10) / 10).toFixed(1).replace('.', ',') + ' mm'; }
function conta(n, uno, tanti) { return n === 1 ? '1 ' + uno : n + ' ' + tanti; }
/* frasi di commento, dal più importante */
function commenti(c) {
 var f = [], mv = c.mancanti.filter(function (e) { return e.t === 'v'; }).length, mn = c.mancanti.length - mv, sn = c.sbagliate.filter(function (e) { return e.t === 'n'; }).length, sv = c.sbagliate.length - sn;
 if (mv) f.push((mv === 1 ? 'Manca ' : 'Mancano ') + conta(mv, 'tratto in vista', 'tratti in vista') + '.');
 if (mn) f.push((mn === 1 ? 'Manca ' : 'Mancano ') + conta(mn, 'tratto nascosto', 'tratti nascosti') + ': fori, cave e spigoli coperti dal materiale si disegnano a tratti.');
 if (sn) f.push(conta(sn, 'tratto è disegnato', 'tratti sono disegnati') + ' in vista, ma da questa parte il materiale ' + (sn === 1 ? 'lo' : 'li') + ' copre: serve la linea a tratti (02.1).');
 if (sv) f.push(conta(sv, 'tratto è disegnato', 'tratti sono disegnati') + ' a tratti, ma da questa parte si ' + (sv === 1 ? 'vede' : 'vedono') + ': serve la continua grossa (01.2).');
 var dritte = c.troppo.filter(function (e) { return e.curva; }).length, curve = c.troppo.filter(function (e) { return e.k === 's'; }), altri = c.troppo.length - dritte - curve.length, via = c.scarto && c.scarto.max > K.TOL;
 if (altri) f.push(conta(altri, 'tratto non corrisponde', 'tratti non corrispondono') + ' a nessuno spigolo e a nessun contorno.');
 if (dritte) f.push(conta(dritte, 'tratto è fatto', 'tratti sono fatti') + ' con riga o compasso dove la linea è una curva: usa lo strumento Curva e falla passare per i punti trovati.');
 if (curve.length) f.push(via && c.scarto.max < 7.9 ? 'La curva si allontana fino a ' + mm(c.scarto.max) + ' da quella vera, dove vedi il cerchio: controlla i punti lì vicino o aggiungine altri.' : conta(curve.length, 'tratto di curva non corrisponde', 'tratti di curva non corrispondono') + ' a nessuno spigolo e a nessun contorno.');
 if (c.assi.mancanti.length) f.push((c.assi.mancanti.length === 1 ? 'Manca ' : 'Mancano ') + conta(c.assi.mancanti.length, 'asse', 'assi') + ' (linea mista fine 04.1) di fori o parti cilindriche.');
 if (c.assi.troppo.length) f.push(conta(c.assi.troppo.length, 'asse non corrisponde', 'assi non corrispondono') + ' a nessun foro, cilindro o simmetria.');
 if (c.campi && c.campi.manca >= 3) f.push('Manca il tratteggio su una parte tagliata dal piano (' + Math.round(c.campi.manca) + ' mm²).');
 if (c.campi && c.campi.troppo >= 3) f.push('Hai tratteggiato qualcosa che il piano non taglia, oppure una nervatura tagliata per il lungo: i vuoti e le nervature restano bianchi.');
 if (c.nascoste) f.push('Le linee nascoste in una sezione di regola si evitano: qui non servono.');
 return f;
}
/* elementi della soluzione, da disegnare o da usare nei test */
function soluzione(R) { return R.linee.map(function (l) { return { k: 'l', t: l.tipo, a: l.a, b: l.b }; }).concat(R.archi.map(function (c) { return { k: 'c', t: c.tipo, c: c.c, r: c.r, a0: c.a0, a1: c.a1 }; }), (R.assi || []).map(function (l) { return { k: 'l', t: 'a', a: l.a, b: l.b }; }), (R.curve || []).map(function (c) { return { k: 's', t: c.tipo, P: c.p, L: c.p }; })); }
/* disegno di un elemento */
function segno(e, o, col, w) { return e.k === 's' ? F.curva({ p: e.L || e.p, tipo: e.t }, o, col, w) : e.k === 'l' ? F.linea(e.a, e.b, e.t, o, col, w) : F.arco({ c: e.c, r: e.r, a0: e.a0, a1: e.a1, tipo: e.t, intero: e.a1 - e.a0 > T2 - 1e-3 }, o, col, w); }
/* disegnabile sul tavolo: niente curve (ellissi, compenetrazioni) nella vista richiesta e tutti gli estremi sulla griglia da 5 mm */
function g5(x) { return Math.abs(x - 5 * Math.round(x / 5)) < 0.02; }
function adatto(p, v) { return griglia5(S.vista(p.solido, v)); }
function adattoSez(p) { return griglia5(sezione(p)); }
/* con curve per punti e agganci si può disegnare qualsiasi vista; quelle non adatte alla sola griglia hanno curve o estremi da costruire */
function vistaDi(p, v) { if (p.vista) return p.vista(v); var M = p._viste || (p._viste = {}); return M[v] || (M[v] = S.vista(p.solido, v)); }
function griglia5(R) {
 return !R.curve.length && R.linee.every(function (l) { return l.a.concat(l.b).every(g5); }) &&
  R.archi.every(function (c) { return g5(c.r) && g5(c.c[0]) && g5(c.c[1]) && [c.a0, c.a1].every(function (a) { a /= Math.PI / 12; return Math.abs(a - Math.round(a)) < 0.05; }); });
}

/* ---- foglio con le viste date; manca = vista da disegnare ---- */
function foglio(p, viste, manca, opz) {
 opz = opz || {}; var pos = F.posti(p.dim), s = '', box = [Infinity, Infinity, -Infinity, -Infinity];
 viste.forEach(function (v) { var c = F.campo(p.dim, v, pos[v]); box = [Math.min(box[0], c[0]), Math.min(box[1], c[1]), Math.max(box[2], c[2]), Math.max(box[3], c[3])]; if (p.fine) s += F.vista(p.fine(v), pos[v]); if (v !== manca) s += F.vista(v === 'A' && p.sez ? sezione(p) : opz.data ? opz.data(v) : vistaDi(p, v), pos[v], opz); });
 if (p.sez) { var tr = traccia(p, pos.B); s += tr.svg; box = [Math.min(box[0], -13), box[1], Math.max(box[2], p.dim[0] + 13), box[3] + 4]; }
 return { svg: s, box: box, pos: pos };
}
/* traccia A–A sulla vista dall'alto: tratti grossi agli estremi e ai cambi di piano, mista fine in mezzo, frecce nel verso dello sguardo */
function traccia(p, o) {
 var W = p.dim[0], Z = p.sez, s = '', L = F.linea, x0 = Z[0][0] === null ? -9 : Z[0][0], fine = Z[Z.length - 1], x1 = fine[1] === null ? W + 9 : fine[1];
 // la punta tocca la traccia arrivando dalla parte tolta (slide 5, p. 76): il verso è quello in cui si guarda
 function fr(x, y, sin) { s += L([x, y - 10], [x, y - 3], 'v', o) + '<path d="M' + (o[0] + x) + ' ' + (-(o[1] + y)) + 'l-1.3 4h2.6z" fill="' + F.INCH + '"/><text x="' + (o[0] + x + (sin ? -5.5 : 2)) + '" y="' + (-(o[1] + y - 9.5)) + '" font-size="5" font-family="system-ui,sans-serif" fill="' + F.INCH + '">A</text>'; }
 Z.forEach(function (t, i) { var a = i ? t[0] : x0, b = i < Z.length - 1 ? t[1] : x1, y = t[2]; s += L([a, y], [b, y], 'a', o); if (i) { var y0 = Z[i - 1][2], k = y > y0 ? 1 : -1; s += L([a, y0], [a, y], 'a', o) + L([a - 3, y0], [a, y0], 'v', o) + L([a, y0], [a, y0 + 3 * k], 'v', o) + L([a, y - 3 * k], [a, y], 'v', o) + L([a, y], [a + 3, y], 'v', o); } });
 if (Z[0][0] === null) { s += L([x0, Z[0][2]], [-2, Z[0][2]], 'v', o); fr(x0, Z[0][2], true); } else { s += L([x0 + 1.5, Z[0][2]], [x0 + 5, Z[0][2]], 'v', o); fr(x0 + 1.5, Z[0][2], true); } // semisezione: il tratto grosso si ferma prima dell'asse (p. 85)
 s += L([W + 2, fine[2]], [x1, fine[2]], 'v', o); fr(x1, fine[2]); return { svg: s };
}
/* stampa: tavola in scala 1:1 con lo spazio vuoto, soluzione sulla seconda pagina; resto = parte già disegnata della vista da completare con la curva */
function stampa(p, viste, manca, data, resto) {
 var X = foglio(p, viste, manca, { data: data }), B = foglio(p, viste, null), m = 12, w = X.box[2] - X.box[0] + 2 * m, h = X.box[3] - X.box[1] + 2 * m, c = F.campo(p.dim, manca, X.pos[manca]), mm = 'style="width:' + w + 'mm;height:' + h + 'mm"', cosa = p.sez ? 'sezione A–A (al posto della vista di fronte)' : S.VISTE[manca].nome;
 var spazio = '<text x="' + (c[0]) + '" y="' + (-c[3] - 3) + '" font-size="4" fill="#555">' + (resto ? 'completa qui' : 'disegna qui') + '</text>' + (resto ? F.vista(resto, X.pos[manca]) : '');
 var win = g.open('', '_blank'); if (!win) return false;
 win.document.write('<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>Tavola – ' + U.esc(p.nome) + '</title><style>@page{size:A4 landscape;margin:10mm}body{font:4mm/1.4 system-ui,sans-serif;color:#111;margin:0}section{break-after:page}section:last-child{break-after:auto}h1{font-size:5mm;margin:0 0 2mm}li{list-style:"☐ "}@media print{button{display:none}}</style></head><body><button onclick="print()">Stampa</button>' +
  '<section><h1>' + U.esc(p.nome) + ' – scala 1:1</h1><div>' + (p.dati ? U.esc(p.dati) + '<br>' : '') + (resto ? (p.consegna || 'Trova la curva di compenetrazione punto per punto') + ' e completa la ' + cosa + ', parti nascoste comprese' : 'Disegna la ' + cosa + ' con il metodo del primo diedro, ' + (p.sez ? 'tratteggio e assi compresi, senza linee nascoste' : 'linee nascoste e assi compresi')) + '. Stampa al 100 % (senza "adatta alla pagina").</div>' + F.svg(X.svg + spazio, X.box, m, mm) + '</section><section><h1>Soluzione – ' + U.esc(p.nome) + '</h1>' + F.svg(B.svg, B.box, m, mm) +
  '<ul>' + (p.dati ? '<li>I punti estremi (sui contorni e sugli assi) sono esatti, gli altri entro 1 mm</li>' + (p.che ? '<li>Le curve sono lisce, i lati sono dritti</li>' : '<li>La curva è liscia e cambia da grossa a tratti dove passa dietro</li>') : '') + '<li>La vista è allineata alle altre (stesse altezze, larghezze, profondità)</li><li>Contorni e spigoli in vista con la linea grossa</li>' + (p.sez ? '<li>Tratteggio a 45° solo sul materiale tagliato, tutto uguale; nervature bianche</li><li>Spigoli in vista dietro il piano</li><li>Nessuna linea nascosta</li>' : '<li>Spigoli nascosti a tratti</li>') + '<li>Assi di fori e cilindri, sporgenti di qualche millimetro</li><li>Nessuna linea dove due facce sono complanari o raccordate</li></ul></section></body></html>'); win.document.close(); return true;
}

/* ================= interfaccia ================= */
var CSS = '.dis .carta{background:#f6f4ec;border-radius:10px;overflow:hidden}.dis .carta svg{display:block;width:100%;max-height:74vh;touch-action:manipulation;user-select:none;-webkit-user-select:none}.dis .carta.dis-att svg{cursor:crosshair;touch-action:none}' +
 '.dis .barra{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 8px}.dis .barra .eb{margin:0;display:inline-flex;align-items:center;gap:7px}.dis .barra svg{width:34px;height:8px;display:block}.dis .barra .dis-sp{width:8px}.dis canvas.tred{aspect-ratio:4/3;background:#0b1020}' +
 // sul PC gli strumenti stanno in colonna accanto al foglio, che così si vede intero senza scorrere
 '.dis-bg{display:contents}@media (min-width:901px) and (pointer:fine){.dis-tav .barra .eb{min-height:32px;padding:4px 9px}}@media (min-width:1000px){.dis.dis-tav .grid{grid-template-columns:minmax(0,1fr) minmax(300px,26%)}.dis-tav .dis-fo{display:grid;grid-template-columns:148px minmax(0,1fr);gap:12px;align-items:start}.dis-tav .barra{display:block;margin:0}.dis-tav .dis-bg{display:flex;flex-wrap:wrap;gap:3px;margin:0 0 9px}.dis-tav .dis-bg .eb{flex:1 1 100%;justify-content:flex-start}.dis-tav .dis-bg.pic .eb{flex:1 1 0;justify-content:center}.dis-tav .barra .dis-sp{display:none}.dis-tav .carta svg{max-height:max(400px,calc(100vh - 262px))}.lb-pieno .dis-tav .carta svg{max-height:max(400px,calc(100vh - 170px))}}' +
 '.dis .dis-stato{min-height:1.5em;font-size:14px;color:var(--tx);font-variant-numeric:tabular-nums}' +
 '.dis ul.com{margin:6px 0;padding-left:18px;font-size:15px;line-height:1.45}.dis .leg2{font-size:13px;color:var(--mu);display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:6px}.dis .leg2 i{display:inline-block;width:16px;height:3px;vertical-align:middle;margin-right:5px}';
function stile() { U.stile(); if (!document.getElementById('dis-css')) { var s = U.h('style', { id: 'dis-css' }); s.textContent = CSS; document.head.appendChild(s); } }
var ICO = { v: '<line x1="1" y1="4" x2="33" y2="4" stroke="currentColor" stroke-width="3"/>', n: '<line x1="1" y1="4" x2="33" y2="4" stroke="currentColor" stroke-width="1.6" stroke-dasharray="6 3"/>', a: '<line x1="1" y1="4" x2="33" y2="4" stroke="currentColor" stroke-width="1.4" stroke-dasharray="11 3 2 3"/>', f: '<line x1="1" y1="4" x2="33" y2="4" stroke="#8fb4ff" stroke-width="1"/>' };
var NOMEL = { v: 'In vista', n: 'Nascosta', a: 'Asse', f: 'Costruzione' }, ROSSO = '#c2255c', VERDE = '#0f7040', ARANCIO = '#e8590c', BLU = '#1c62d1', COSTR = '#5b7fc4';
var NOTE = {
 l: 'Clicca il primo e il secondo punto: la linea continua dal punto raggiunto finché non riclicchi lo stesso punto o premi Esc. Puoi anche trascinare.', c: 'Clicca il centro, poi un punto della circonferenza.',
 ar: 'Clicca il centro, poi l\'inizio e la fine dell\'arco, girando nel verso voluto.', s: 'Clicca i punti trovati, uno dopo l\'altro: la curva ci passa in mezzo. Per finirla riclicca l\'ultimo punto, premi Esc o usa il tasto destro; per chiuderla clicca il primo. Dove la linea fa uno spigolo, finiscila e riparti dallo stesso punto. Un punto già messo si trascina; se trascini la curva ne nasce uno nuovo.',
 ri: 'Clicca un punto di una vista: partono le linee di richiamo verso la vista da disegnare. Tra vista dall\'alto e vista da sinistra girano sulla retta a 45°.'
};
function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

/* posizione a parole di un punto del foglio, per chi muove la mira da tastiera: "vista di fronte: 20 da sinistra, 15 dal basso" */
function leggiPunto(q, dim, pos, viste) {
 var n = g.DISEGNI.num, c, v = (viste || ['A', 'B', 'C']).filter(function (k) { c = F.campo(dim, k, pos[k]); return q[0] > c[0] - 6 && q[0] < c[2] + 6 && q[1] > c[1] - 6 && q[1] < c[3] + 6; })[0];
 if (!v) return 'fuori dalle viste'; c = F.campo(dim, v, pos[v]); return S.VISTE[v].nome + ': ' + n(q[0] - c[0]) + ' da sinistra, ' + n(q[1] - c[1]) + ' dal basso';
}
function virg(x) { return String(Math.round(x * 10) / 10).replace('-', '−').replace('.', ','); }
/* linee di richiamo da un punto q del foglio (vista A, B o C) verso le viste indicate: { da: vista del punto, linee: [[a, b], ...] }. Tra B e C si gira sulla retta a 45° */
function richiamo(q, dim, pos, manca) {
 var W = dim[0], D = dim[1], H = dim[2], x = q[0], y = q[1], gx = pos.C[0], gy = pos.B[1], e = 7, L = [], v = ['A', 'B', 'C'].filter(function (k) { var c = F.campo(dim, k, pos[k]); return x > c[0] - 9 && x < c[2] + 9 && y > c[1] - 9 && y < c[3] + 9; })[0];
 function l(x0, y0, x1, y1) { if (Math.hypot(x1 - x0, y1 - y0) > 0.01) L.push([[x0, y0], [x1, y1]]); }
 if (v) (v === manca ? ['A', 'B', 'C'].filter(function (k) { return k !== v; }) : [manca]).forEach(function (w) {
  if (v === 'A') { if (w === 'B') l(x, y, x, gy - e); else l(x, y, gx + e, y); }
  else if (w === 'A') { if (v === 'B') l(x, y, x, H + e); else l(x, y, -e, y); }
  else if (v === 'B') { var a = gx - (y - gy); l(x, y, a, y); l(a, y, a, H + e); } else { var b = gy + (gx - x); l(x, y, x, b); l(x, b, -e, b); }
 });
 return { da: v || null, linee: L };
}
/* linee di una vista calcolata come elementi a cui agganciarsi, spostate di d */
function elementi(R, d) {
 function p(q) { return [q[0] + d[0], q[1] + d[1]]; }
 return R.linee.concat(R.assi || []).map(function (l) { return { k: 'l', a: p(l.a), b: p(l.b) }; }).concat(R.archi.map(function (c) { return { k: 'c', c: p(c.c), r: c.r, a0: c.a0, a1: c.a1 }; }), (R.curve || []).map(function (c) { return { k: 's', L: c.p.map(p) }; }));
}

/* monta(el, { onEsito(ok), dati: id del pezzo da aprire
 *   sez: true → sezioni; pezzi(liv) → elenco di pezzi da usare al posto del catalogo
 *   casi: { livelli: [[n, testo], ...], elenco: [...], caso(liv) } → compenetrazioni: ogni caso ha { id, nome, liv, dim, solido, chiave: vista di partenza,
 *     viste: ['A', ...] da poter chiedere, vista(v), parti(v) → { curva, resto } }; si può disegnare solo la curva e avere le viste date senza curva.
 *     nuda: true = all'inizio le altre viste sono senza curva. Facoltativi nel caso: fine(v) = linee sottili da avere già sul foglio, dato(v) = che cosa si vede
 *     finché la curva manca (se no tutto resto), che (nome di quello che si cerca, se no 'la curva'), consegna (per la stampa) }) */
function monta(el, opz) {
 stile(); var h = U.h, casi = opz.casi, st = { liv: 1, manca: opz.sez ? 'A' : 'C', p: null, dis: [], prima: [], dopo: [], R: null, t: 'v', f: casi ? 's' : 'l', passo: 5, agg: true, ini: null, cur: null, tipo: 'griglia', prec: null, somma: 0, P: [], presa: null, esito: null, sol: false, primo: true, aiuto: false, assi: true, solo: true, nuda: !!(casi && casi.nuda), dove: -1, punti: { ok: 0, tot: 0 } };
 var carta = h('div', { class: 'carta dis-att' }), com = h('div', {}), barra = h('div', { class: 'barra' }), nota = h('div', { class: 'nt' }), stato = h('div', { class: 'nt dis-stato', 'aria-hidden': 'true' }), cv = h('canvas', { class: 'tred' }), box3 = h('div', { style: 'display:none' }, [cv, h('div', { class: 'nt', text: 'Trascina per girare il pezzo; con i pulsanti lo ingrandisci e vedi gli spigoli nascosti.' })]), tre = null, lente = null;
 var selP = h('select', { 'aria-label': casi ? 'Solidi' : 'Pezzo', onchange: function () { nuovo(trova(selP.value)); } }), selV = h('select', { 'aria-label': 'Vista da disegnare', onchange: function () { st.manca = selV.value; if (!casi && st.p && !va(st.p)) st.p = null; elenco(); nuovo(st.p || trova(selP.value)); } });
 function trova(id) { if (st.p && st.p.id === id) return st.p; return casi ? casi.elenco.filter(function (p) { return p.id === id; })[0] : P.trova(id); }
 function va(p) { return opz.sez ? adattoSez(p) : true; }
 function sulleRighe(p) { return opz.sez || casi || adatto(p, st.manca); } // se no ha curve o estremi fuori dalla griglia: si dice nel menu
 function ammessi(l) { return casi ? casi.elenco.filter(function (p) { return p.liv === l; }) : opz.sez ? P.sezioni.filter(function (p) { return p.liv === l; }) : opz.pezzi ? opz.pezzi(l) : P.tutti.filter(function (p) { return p.liv === l; }); }
 function voce(p) { return h('option', { value: p.id, text: p.nome + (sulleRighe(p) ? '' : ' (con curve)') }); }
 function elenco() { selP.innerHTML = ''; ammessi(st.liv).forEach(function (p) { if (va(p)) selP.appendChild(voce(p)); }); if (st.p && !selP.querySelector('option[value="' + st.p.id + '"]')) selP.appendChild(voce(st.p)); if (st.p) selP.value = st.p.id; }
 function menuViste(p) { var L = casi ? p.viste : ['C', 'B', 'A']; if (L.indexOf(st.manca) < 0) st.manca = p.chiave || L[0]; selV.innerHTML = ''; L.forEach(function (v) { selV.appendChild(h('option', { value: v, text: { A: 'di fronte', B: 'dall\'alto', C: 'da sinistra' }[v] })); }); selV.value = st.manca; }
 function caso() { if (casi) return casi.caso(st.liv); for (var i = 0; i < 60; i++) { var q = 1 + Math.floor(Math.random() * 9999), p = opz.sez ? P.casualeSez(q, st.liv) : P.casuale(q, st.liv); if (opz.sez ? adattoSez(p) : adatto(p, st.manca)) return p; } return opz.sez ? P.sezioni[0] : P.tutti[0]; }
 function daSolo() { return casi && st.solo; }
 function dato(p, v) { return p.dato ? p.dato(v) : p.parti(v).resto; }
 function che() { return casi && casi.elenco[0].che || 'la curva'; }
 function nuovo(p) {
  st.p = p; if (casi && p.chiave && (!st.ult || st.ult !== p.id)) st.manca = p.chiave; st.ult = p.id; if (!opz.sez) menuViste(p);
  st.R = opz.sez ? sezione(p) : daSolo() ? Object.assign({ anche: p.parti(st.manca).resto }, p.parti(st.manca).curva) : vistaDi(p, st.manca);
  if (casi && (st.f === 's' || st.f === 'l')) { st.f = st.R.curve.length ? 's' : 'l'; if (barra.firstChild) faiBarra(); }
  st.dis = []; st.prima = []; st.dopo = []; st.ini = null; st.prec = null; st.P = []; st.presa = null; st.esito = null; st.sol = false; st.primo = true; st.aiuto = false; st.PD = null; st.dove = -1; st.cur = null; box3.style.display = 'none'; b3.textContent = '🧊 Mostra il pezzo in 3D'; elenco(); com.innerHTML = ''; if (dati) dati.textContent = p.dati ? p.dati + (p.fonte ? ' (' + p.fonte + ')' : '') : ''; b3.style.display = p.solido ? '' : 'none'; aggiorna();
 }

 /* ----- barra degli strumenti ----- */
 function bt(testo, on, f, ico, tit) { var b = h('button', { class: 'eb' + (on ? ' on' : ''), title: tit || '', onclick: f }); if (on !== null) b.setAttribute('aria-pressed', !!on); if (ico) b.innerHTML = '<svg viewBox="0 0 34 8" aria-hidden="true">' + ico + '</svg>'; b.appendChild(document.createTextNode(testo)); return b; }
 function scegli(k, v) { st[k] = v; if (k === 't' && (st.f === 'x' || st.f === 'h' || st.f === 'ri')) st.f = 'l'; if (st.f === 's' && st.t === 'a') { if (k === 't') st.f = 'l'; else st.t = 'v'; } if (st.P.length > 2) fine(); st.P = []; st.ini = null; st.prec = null; faiBarra(); disegna(); }
 function faiBarra() {
  var G = null, gruppo = function (nome, cl) { if (G) barra.appendChild(h('span', { class: 'dis-sp' })); barra.appendChild(G = h('div', { class: 'dis-bg' + (cl ? ' ' + cl : ''), role: 'group', 'aria-label': nome })); }, nudi = { x: 1, h: 1, ri: 1 }; barra.innerHTML = ''; gruppo('Tipo di linea');
  ['v', 'n', 'a', 'f'].forEach(function (t, i) { G.appendChild(bt(NOMEL[t], st.t === t && !nudi[st.f], function () { scegli('t', t); }, ICO[t], 'tasto ' + (i + 1) + (t === 'f' ? ': linee fini per la costruzione, non contano nella verifica' : ''))); }); gruppo('Strumento');
  [['l', '╱ Retta', 'tasto R'], ['c', '○ Cerchio', 'tasto C'], ['ar', '◠ Arco', 'tasto O'], ['s', '∿ Curva', 'tasto V'], ['ri', '⌐ Richiamo', 'tasto H'], ['x', '⌫ Gomma', 'tasto G']].concat(opz.sez ? [['h', '▨ Tratteggio', 'tasto T']] : []).forEach(function (x) { G.appendChild(bt(x[1], st.f === x[0], function () { scegli('f', x[0]); }, null, x[2])); }); gruppo('Modifica', 'pic');
  var B = [bt('↶', null, annulla, null, 'Annulla (Ctrl+Z)'), bt('↷', null, ripeti, null, 'Ripeti (Ctrl+Y)'), bt('Pulisci', null, function () { if (st.dis.length || st.P.length) { st.P = []; st.ini = null; cambia([]); com.innerHTML = ''; disegna(); } })]; B[0].disabled = !st.prima.length && !st.ini && !st.P.length; B[1].disabled = !st.dopo.length; B[0].setAttribute('aria-label', 'Annulla'); B[1].setAttribute('aria-label', 'Ripeti'); B.forEach(function (b) { G.appendChild(b); }); st.bAn = B[0]; st.bRi = B[1]; gruppo('Griglia e agganci');
  G.appendChild(bt('Passo ' + st.passo + ' mm', null, function () { st.passo = st.passo === 5 ? 1 : 5; faiBarra(); disegna(); }, null, 'tasto M: griglia da 5 o da 1 mm')); G.appendChild(bt('Agganci', st.agg, function () { st.agg = !st.agg; faiBarra(); }, null, 'tasto Q: il puntatore si attacca a estremi, centri e incroci'));
  nota.textContent = NOTE[st.f] || (st.f === 'x' ? 'Clicca la linea da cancellare' + (opz.sez ? ' (o una zona tratteggiata).' : '.') : 'Clicca dentro una zona chiusa da linee grosse: diventa tratteggiata. Un altro clic la libera.');
 }
 function pulsanti() { if (st.bAn) { st.bAn.disabled = !st.prima.length && !st.ini && !st.P.length; st.bRi.disabled = !st.dopo.length; } }
 /* ogni modifica passa da qui: così si annulla e si ripete tutto, gomma e pulizia comprese */
 function cambia(d) { st.prima.push(st.dis); st.dopo = []; st.dis = d; st.esito = null; st.PD = null; pulsanti(); }
 function annulla() { if (st.P.length) st.P.pop(); else if (st.ini) { st.ini = null; st.prec = null; } else if (st.prima.length) { st.dopo.push(st.dis); st.dis = st.prima.pop(); st.PD = null; } st.esito = null; pulsanti(); disegna(); }
 function ripeti() { if (!st.dopo.length) return; st.prima.push(st.dis); st.dis = st.dopo.pop(); st.PD = null; st.esito = null; pulsanti(); disegna(); }

 /* ----- foglio ----- */
 var svg = null, base = '', geo = null, viva = null;
 /* da tastiera: la mira di js/core/disegni.js fa clic sul foglio; per cancellare e tratteggiare serve un passo più fitto */
 if (g.DISEGNI) g.DISEGNI.mira(carta, {
  nome: 'Foglio da disegno', passo: function () { return st.f === 'x' || st.f === 'h' ? 2.5 : st.f === 's' ? 1 : st.passo; }, origine: function () { return geo.pos[st.manca]; },
  limiti: function () { var o = geo.pos[st.manca], c = st.f === 'ri' || st.t === 'f' ? geo.tutto : geo.campo; return [c[0] - o[0], c[1] - o[1], c[2] - o[0], c[3] - o[1]]; }, da: function () { return st.manca === 'C' ? [-st.p.dim[1], 0] : [0, 0]; },
  aggancio: function () { return st.f === 'x' || st.f === 'h' ? null : st.cur; }, dillo: function (p) { return leggi(p) + (st.tipo !== 'griglia' && st.cur && dist(p, st.cur) < 0.01 ? ', ' + A.NOMI[st.tipo] : ''); }, esc: function () { st.esc = ferma(); return st.esc && !st.topo; }, // con il mouse in mano la mira non deve comparire
  punti: function () { var o = geo.pos[st.manca], c = geo.campo, L = []; if (st.f === 'ri') return st.PN.filter(function (x) { return x.tipo !== 'quarto'; }).map(function (x) { return [x.p[0], x.p[1], A.NOMI[x.tipo]]; }); st.dis.forEach(function (e) { if (e.k === 's') e.P.forEach(function (p) { L.push([p[0], p[1], 'punto di una curva']); }); }); return L.concat(propri().filter(function (x) { return x.tipo !== 'quarto' && x.p[0] + o[0] > c[0] && x.p[0] + o[0] < c[2] && x.p[1] + o[1] > c[1] && x.p[1] + o[1] < c[3]; }).map(function (x) { return [x.p[0], x.p[1], x.tipo === 'estremo' ? 'estremo di una linea' : A.NOMI[x.tipo]]; })); },
  tasti: function () { return 'frecce = spostano la mira (Maiusc = di più) · Invio = clic · P = punti già disegnati · R retta, C cerchio, O arco, V curva, H richiamo, G gomma' + (opz.sez ? ', T tratteggio' : '') + ' · 1, 2, 3, 4 tipo di linea · M passo · Esc = finisce la linea o la curva · Ctrl + Z annulla · + e − ingrandiscono'; }
 });
 function rett(x0, y0, x1, y1, passo, op) { var s = '', x, y; for (x = Math.ceil(x0 / passo) * passo; x <= x1; x += passo) if (passo > 1 || x % 5) s += 'M' + x + ' ' + (-y1) + 'V' + (-y0); for (y = Math.ceil(y0 / passo) * passo; y <= y1; y += passo) if (passo > 1 || y % 5) s += 'M' + x0 + ' ' + (-y) + 'H' + x1; return '<path d="' + s + '" stroke="#9db4c8" stroke-opacity="' + op + '" stroke-width="' + (passo > 1 ? 0.15 : 0.06) + '" fill="none"/>'; }
 function aggiorna() {
  var viste = ['A', 'B', 'C'], p = st.p, o; geo = foglio(p, viste, st.manca, { data: casi ? function (v) { return st.nuda ? dato(p, v) : vistaDi(p, v); } : null }); o = geo.pos[st.manca]; var b = geo.box, c = F.campo(p.dim, st.manca, o), s = '<rect x="-500" y="-500" width="1200" height="1200" fill="#f6f4ec"/>', M = 12;
  geo.campo = [c[0] - 10, c[1] - 10, c[2] + 10, c[3] + 10]; geo.tutto = [b[0] - M, b[1] - M, b[2] + M, b[3] + M];
  var Q = [b[0] - 180, b[1] - 60, b[2] + 180, b[3] + 60]; function quadri(passo, op) { return rett(Q[0], Q[1], Q[2], Q[3], passo, op); } // la carta è quadrettata fino ai bordi, anche se il foglio è più largo del disegno
  s += '<g class="dis-mm" style="display:none">' + quadri(1, 0.5) + '</g>' + quadri(5, 0.3) + quadri(10, 0.3);
  s += '<rect x="' + geo.campo[0] + '" y="' + (-geo.campo[3]) + '" width="' + (geo.campo[2] - geo.campo[0]) + '" height="' + (geo.campo[3] - geo.campo[1]) + '" fill="#1c62d1" fill-opacity="0.05" stroke="#1c62d1" stroke-opacity="0.35" stroke-width="0.25" stroke-dasharray="2 1.5"/>';
  viste.forEach(function (v) { var q = F.campo(p.dim, v, geo.pos[v]); s += '<text class="dis-nm" x="' + (v === st.manca ? geo.campo[0] + 1.5 : q[0]) + '" y="' + (v === st.manca ? -geo.campo[1] - 1.5 : -q[1] + 7.5) + '" font-size="3.6" font-family="system-ui,sans-serif" fill="' + (v === st.manca ? BLU : '#5a6480') + '">' + (v === st.manca ? 'disegna qui' + (opz.sez ? ' la sezione A–A' : daSolo() ? ' ' + che() : '') : S.VISTE[v].nome) + '</text>'; });
  // a che cosa ci si aggancia: le viste date, la parte già stampata di quella da completare e la retta a 45°, in coordinate della vista da disegnare
  st.E = []; viste.forEach(function (v) { if (v !== st.manca) st.E = st.E.concat(elementi(v === 'A' && p.sez ? sezione(p) : casi && st.nuda ? dato(p, v) : vistaDi(p, v), [geo.pos[v][0] - o[0], geo.pos[v][1] - o[1]])); if (p.fine) st.E = st.E.concat(elementi(p.fine(v), [geo.pos[v][0] - o[0], geo.pos[v][1] - o[1]])); });
  if (st.R.anche) { var gia = dato(p, st.manca); st.E = st.E.concat(elementi(gia, [0, 0])); s += F.vista(gia, o); }
  if (st.manca !== 'A') { var gx = geo.pos.C[0], gy = geo.pos.B[1], D = p.dim[1]; s += F.linea([gx, gy], [gx - D, gy + D], 'f', [0, 0], '#9aa6bd', 0.25); st.E.push({ k: 'l', a: [gx - o[0], gy - o[1]], b: [gx - D - o[0], gy + D - o[1]] }); }
  st.PN = A.punti(st.E, []); base = s + geo.svg + '<g class="dis-viva"></g>'; viva = null; disegna(); if (tre && p.solido && box3.style.display !== 'none') tre.solido(p.solido);
 }
 function millimetri() { var q = svg && svg.querySelector('.dis-mm'); if (q) q.style.display = lente && lente.scala() > 5.5 ? '' : 'none'; }
 /* punti notevoli di quello che ha disegnato l'utente, anche dove incrocia le viste date */
 function propri(senza) { if (st.PD && senza === undefined) return st.PD; var L = A.punti(st.dis.filter(function (e, i) { return e.k !== 'h' && i !== senza; }), st.E); if (senza === undefined) st.PD = L; return L; }
 function vivi() { return st.tmp || st.dis; }
 function cerchietto(q, o, r, col, pieno) { return '<circle cx="' + (o[0] + q[0]) + '" cy="' + (-o[1] - q[1]) + '" r="' + r + '" fill="' + (pieno || 'none') + '" stroke="' + col + '" stroke-width="' + r * 0.36 + '"/>'; }
 function disegna() {
  var o = geo.pos[st.manca], s = '', c = st.esito, k = lente ? lente.ingr() : 1, u = 1 / Math.sqrt(k), L = vivi();
  if (opz.sez && !st.sol) campi().forEach(function (z) { righeCampo(z).forEach(function (r) { s += F.linea(r[0], r[1], 'f', o); }); });
  L.forEach(function (e) { if (e.t === 'f') s += segno(e, o, COSTR, 0.22); }); L.forEach(function (e) { if (e.k !== 'h' && e.t !== 'f') s += segno(e, o, st.sol ? '#9aa0ad' : null); });
  if (daSolo() && st.p.dato && (st.sol || (c && c.ok))) s += F.vista(st.p.parti(st.manca).resto, o, { assi: false }); // trovata la sezione, il resto del pezzo si ripassa
  if (st.sol) s += F.vista(st.R, o, { col: VERDE, assi: st.assi });
  if (c && !st.sol) {
   c.giuste.forEach(function (e) { s += segno(e, o, VERDE); }); c.sbagliate.forEach(function (e) { s += segno(Object.assign({}, e, { t: e.usata }), o, ARANCIO); }); c.troppo.concat(c.assi.troppo).forEach(function (e) { s += segno(e, o, ROSSO); });
   if (c.scarto && c.scarto.max > K.TOL && c.scarto.dove) s += cerchietto(c.scarto.dove, o, Math.max(3, c.scarto.max + 1), ROSSO);
   if (st.dove >= 0) { var m = zone(c)[st.dove]; s += '<circle cx="' + (o[0] + m.c[0]) + '" cy="' + (-o[1] - m.c[1]) + '" r="' + m.r + '" fill="' + ARANCIO + '" fill-opacity="0.14" stroke="' + ARANCIO + '" stroke-width="0.6" stroke-dasharray="2 1.4"/>'; }
  }
  if (st.f === 's' && !st.sol) L.forEach(function (e) { if (e.k === 's') e.P.forEach(function (p) { s += cerchietto(p, o, 0.9 * u, BLU, '#fff'); }); });
  if (st.cur && !st.sol && st.f !== 'x' && st.f !== 'h') { var ri = richiamo([st.cur[0] + o[0], st.cur[1] + o[1]], st.p.dim, geo.pos, st.manca); ri.linee.forEach(function (l) { s += '<line x1="' + l[0][0] + '" y1="' + (-l[0][1]) + '" x2="' + l[1][0] + '" y2="' + (-l[1][1]) + '" stroke="' + BLU + '" stroke-width="' + (st.f === 'ri' ? 0.35 : 0.22) + '" stroke-dasharray="1 1" stroke-opacity="0.85"/>'; }); }
  var an = anteprima(); if (an) s += segno(an, o, BLU); st.P.forEach(function (p) { s += cerchietto(p, o, 0.9 * u, BLU, '#fff'); });
  if (st.ini) s += '<circle cx="' + (o[0] + st.ini[0]) + '" cy="' + (-o[1] - st.ini[1]) + '" r="' + u + '" fill="' + BLU + '"/>';
  if (st.cur && !st.sol && st.f !== 'x' && st.f !== 'h') { var x = o[0] + st.cur[0], y = -o[1] - st.cur[1], r = 1.2 * u; if (st.tipo === 'griglia') s += cerchietto(st.cur, o, r, BLU); else s += '<rect x="' + (x - r) + '" y="' + (y - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" fill="none" stroke="' + ROSSO + '" stroke-width="' + 0.4 * u + '"/><text x="' + (x + 2 * u) + '" y="' + (y - 2 * u) + '" class="dis-nm" font-size="' + 3.2 * u + '" font-family="system-ui,sans-serif" fill="' + ROSSO + '" stroke="#f6f4ec" stroke-width="' + 0.8 * u + '" paint-order="stroke">' + A.NOMI[st.tipo] + '</text>'; }
  if (!svg) { carta.innerHTML = F.svg(base, geo.box, 12); svg = carta.firstChild; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Foglio da disegno'); collega(); viva = null; if (g.DisLente) lente = g.DisLente.metti(carta, { centro: function () { var c = geo.campo; return st.cur ? [o0()[0] + st.cur[0], -o0()[1] - st.cur[1]] : [(c[0] + c[2]) / 2, -(c[1] + c[3]) / 2]; }, cambia: function () { millimetri(); if (viva) disegna(); } }); }
  else if (!viva) { svg.setAttribute('viewBox', /viewBox="([^"]*)"/.exec(F.svg('', geo.box, 12))[1]); svg.innerHTML = base; millimetri(); }
  viva = svg.querySelector('.dis-viva'); viva.innerHTML = s; scriviStato(an);
 }
 function o0() { return geo.pos[st.manca]; }
 /* coordinate del pezzo lette sul foglio: x, y, z secondo la vista in cui cade il punto */
 function leggi(q) {
  var o = o0(), x = q[0] + o[0], y = q[1] + o[1], v = [st.manca, 'A', 'B', 'C'].filter(function (k) { var c = F.campo(st.p.dim, k, geo.pos[k]); return x > c[0] - 10.1 && x < c[2] + 10.1 && y > c[1] - 10.1 && y < c[3] + 10.1; })[0]; if (!v) return 'fuori dalle viste';
  x -= geo.pos[v][0]; y -= geo.pos[v][1]; return (v === st.manca ? '' : S.VISTE[v].nome + ': ') + (v === 'A' ? 'x ' + virg(x) + ', z ' + virg(y) : v === 'B' ? 'x ' + virg(x) + ', y ' + virg(y) : 'y ' + virg(-x) + ', z ' + virg(y));
 }
 function scriviStato(an) {
  var t = ''; if (st.cur && !st.sol && st.f !== 'x' && st.f !== 'h') {
   t = leggi(st.cur) + (st.tipo !== 'griglia' ? ' · ' + A.NOMI[st.tipo] : ''); if (an && an.k === 'l') { var a = Math.atan2(an.b[1] - an.a[1], an.b[0] - an.a[0]) * 180 / Math.PI; t += ' · lunga ' + virg(dist(an.a, an.b)) + ' mm, ' + virg((a + 360) % 180) + '°'; }
   else if (an && an.k === 'c') t += ' · raggio ' + virg(an.r) + ' mm'; else if (st.P.length) t += ' · ' + conta(st.P.length, 'punto', 'punti');
  } stato.textContent = t || '\u00a0';
 }
 /* zone tratteggiate dall'utente, ricalcolate dalle linee che ci sono adesso */
 function campi() { return st.dis.filter(function (e) { return e.k === 'h'; }).map(function (e) { return riempi(st.p, st.dis, e.p, st.p.modo === 'semi'); }).filter(Boolean); }
 /* dove manca qualcosa: un cerchio attorno al tratto, senza disegnarlo */
 function zone(c) { return c.mancanti.concat(c.assi.mancanti).map(function (e) { var p = spezzata(e), i = p.length >> 1, m = p.length === 2 ? [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2] : p[i], r = 0; p.forEach(function (q) { r = Math.max(r, dist(q, m)); }); return { c: m, r: Math.max(4, Math.min(16, r + 2)) }; }); }

 /* ----- punto sotto il puntatore: griglia, punti notevoli, linee ----- */
 function griglia(p, s) { return [s * Math.round(p[0] / s), s * Math.round(p[1] / s)]; }
 function punta(p, da, senza) {
  var curva = st.f === 's', s = curva ? 0.5 : st.passo, q = griglia(p, s), n, px = lente ? lente.scala() : 4, r = Math.max(0.3, Math.min(2.6, 10 / px)), r1 = curva ? Math.max(0.3, Math.min(1.4, 5 / px)) : r, ult = curva ? st.P[st.P.length - 1] : st.ini; st.libero = p; st.cur = q; st.tipo = 'griglia';
  // vicino all'ultimo punto messo ma non proprio sopra si sta segnando il punto dopo, non finendo la linea
  var oltre = ult && dist(p, ult) > Math.min(r1, 5 / px) && dist(q, ult) > 0.01;
  if (st.agg) {
   // una curva si segna a un millimetro: la tirano da lontano solo gli incroci con le linee di costruzione, che sono i punti cercati apposta
   n = A.vicino(st.PN.concat(propri(senza)).filter(function (x) { return (x.fine || !curva || dist(x.p, p) < r1) && !(oltre && dist(x.p, ult) < 0.01); }), p, r);
   if (st.P.length > 1) [ult, st.P[0]].forEach(function (w) { if (dist(w, p) < r1 && !(oltre && w === ult) && !(n && dist(n.p, p) < dist(w, p) - 1e-9)) n = { p: w, tipo: 'estremo' }; });
   if (n && !(s < 5 || dist(n.p, p) <= 1.4 * dist(q, p) + 0.3)) n = null; if (!n && st.f === 'ri') n = A.piede(st.E.concat(st.dis.filter(function (e) { return e.k !== 'h'; })), p, r); if (n) { st.cur = n.p.slice(); st.tipo = n.tipo; return; }
  }
  if (da) for (var i = 0; i < 2; i++) if (Math.abs(q[i] - da[i]) <= s / 2 + 1e-9) q[i] = da[i]; // si resta in orizzontale o in verticale anche partendo da un punto fuori dalla griglia
 }
 function anteprima() {
  if (st.f === 's') { if (!st.P.length || !st.cur) return st.P.length > 1 ? { k: 's', t: st.t, L: K.liscia(st.P) } : null; var u = st.P[st.P.length - 1], ch = st.P.length > 2 && dist(st.P[0], st.cur) < 0.01, Q = ch || dist(u, st.cur) < 0.01 ? st.P : st.P.concat([st.cur]); return Q.length > 1 ? { k: 's', t: st.t, L: K.liscia(Q, ch) } : null; }
  if (!st.ini || !st.cur || st.f === 'x' || st.f === 'h') return null; var a = st.ini, b = st.cur, r;
  if (st.f === 'l') return dist(a, b) < 0.01 ? null : { k: 'l', t: st.t, a: a, b: b };
  if (st.f === 'c') { r = raggio(a); return r ? { k: 'c', t: st.t, c: a, r: r, a0: 0, a1: T2 } : null; }
  if (!st.prec) { r = raggio(a); return r ? { k: 'c', t: 'a', c: a, r: r, a0: 0, a1: T2 } : null; }
  var s = st.somma, e; if (st.tipo !== 'griglia') { e = Math.atan2(b[1] - a[1], b[0] - a[0]) - st.prec.a; while (e - s > Math.PI) e -= T2; while (e - s < -Math.PI) e += T2; s = e; } else s = Math.round(s / (Math.PI / 12)) * Math.PI / 12;
  if (Math.abs(s) < 0.05) return null; s = Math.max(-T2, Math.min(T2, s)); return { k: 'c', t: st.t, c: a, r: st.prec.r, a0: s > 0 ? st.prec.a : st.prec.a + s, a1: s > 0 ? st.prec.a + s : st.prec.a };
 }
 /* con un aggancio il raggio è esatto, se no è un multiplo del passo */
 function raggio(c) { return st.tipo !== 'griglia' ? dist(st.cur, c) : st.passo * Math.round(dist(st.libero || st.cur, c) / st.passo); }
 function dove(e) { var m = svg.getScreenCTM(); if (!m) return null; var q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), o = o0(); return [q.x - o[0], -q.y - o[1]]; }
 function vicinoA(p) { var m = Math.max(1, Math.min(3, 11 / (lente ? lente.scala() : 4))), k = -1; st.dis.forEach(function (e, i) { if (e.k === 'h') return; var d = e.k === 'l' ? S._geo.distSeg(p, e.a, e.b) : e.k === 's' ? K.lontano(p, e.L) : Math.abs(dist(p, e.c) - e.r); if (d < m) { m = d; k = i; } }); return k; }
 function metti(e) { if (e) cambia(st.dis.concat([e])); }
 function avvisa(t) { com.innerHTML = ''; com.appendChild(h('div', { class: 'err', text: t })); }

 /* ----- curve per punti ----- */
 function curvaDi(P, ch, t) { return { k: 's', t: t, P: P, ch: !!ch, L: K.liscia(P, ch) }; }
 function fine(ch) { if (st.P.length < 3) { avvisa('Per una curva servono almeno tre punti.'); return false; } metti(curvaDi(st.P, ch, st.t)); st.P = []; return true; }
 /* punto di una curva già fatta sotto p, oppure la curva stessa (allora ne nasce uno nuovo in mezzo) */
 function afferra(p) {
  var r = Math.max(0.6, Math.min(2.4, 9 / (lente ? lente.scala() : 4))), o = null, m = r; st.dis.forEach(function (e, i) { if (e.k === 's') e.P.forEach(function (q, j) { var d = dist(p, q); if (d < m) { m = d; o = { i: i, j: j }; } }); }); if (o) return o;
  st.dis.forEach(function (e, i) { if (e.k !== 's' || K.lontano(p, e.L) > r / 2) return; var k = 0, w = Infinity; e.L.forEach(function (q, n) { var d = dist(p, q); if (d < w) { w = d; k = n; } }); var j = e.P.filter(function (q) { var a = 0, b = Infinity; e.L.forEach(function (z, n) { var d = dist(q, z); if (d < b) { b = d; a = n; } }); return a < k; }).length; o = { i: i, j: Math.max(1, j), nuovo: true }; }); return o;
 }
 function tira(q) { var a = st.presa, e = st.dis[a.i], N = e.P.slice(); if (a.nuovo) N.splice(a.j, 0, q); else N[a.j] = q; return st.dis.map(function (x, i) { return i === a.i ? curvaDi(N, e.ch, e.t) : x; }); }
 function giuCurva(p) {
  var P = st.P, q = st.cur; if (!P.length) { st.presa = afferra(p); if (st.presa) { st.presa.p = p; disegna(); return; } }
  if (P.length && dist(P[P.length - 1], q) < 0.01) { fine(); disegna(); return; } if (P.length > 2 && dist(P[0], q) < 0.01) { fine(true); disegna(); return; }
  P.push(q); com.innerHTML = ''; pulsanti(); disegna();
 }
 /* Esc e tasto destro: la curva con almeno tre punti resta, la linea si stacca */
 function ferma() { var c = st.ini || st.P.length || st.presa; if (st.P.length > 2) fine(); st.P = []; st.ini = null; st.prec = null; st.presa = null; st.tmp = null; pulsanti(); disegna(); return !!c; }

 /* ----- mouse, dita e tasti ----- */
 function giu(p) {
  if (st.sol) return; if (st.esito) { st.esito = null; st.dove = -1; com.innerHTML = ''; } st.vecchio = { dis: st.dis, ini: st.ini, P: st.P.slice(), prec: st.prec, n: st.prima.length };
  if (st.f === 'h' || (st.f === 'x' && vicinoA(p) < 0 && opz.sez)) {
   var W = riempi(st.p, st.dis, p, st.p.modo === 'semi'), tolto = false, D = st.dis; com.innerHTML = '';
   if (W) D = D.filter(function (e) { if (e.k !== 'h') return true; var i = Math.floor((e.p[0] - W.b[0]) * 2), j = Math.floor((e.p[1] - W.b[1]) * 2), d = W.M[j * W.n + i]; if (d) tolto = true; return !d; });
   if (st.f === 'h' && !tolto) { if (W) D = D.concat([{ k: 'h', p: p }]); else avvisa('Questa zona non è chiusa: controlla che le linee grosse si tocchino agli estremi.'); } if (D.length !== st.dis.length) cambia(D); disegna(); return;
  }
  if (st.f === 'x') { var k = vicinoA(p); if (k >= 0) cambia(st.dis.filter(function (_, i) { return i !== k; })); disegna(); return; }
  punta(p, st.f === 'l' ? st.ini : null);
  if (st.f === 'ri') { var o = o0(), R = richiamo([st.cur[0] + o[0], st.cur[1] + o[1]], st.p.dim, geo.pos, st.manca).linee; if (R.length) { com.innerHTML = ''; cambia(st.dis.concat(R.map(function (l) { return { k: 'l', t: 'f', a: [l[0][0] - o[0], l[0][1] - o[1]], b: [l[1][0] - o[0], l[1][1] - o[1]] }; }))); } else avvisa('Il richiamo parte da un punto di una vista: clicca un estremo, un incrocio o un centro.'); disegna(); return; }
  if (st.f === 's') { giuCurva(p); return; }
  st.giu = st.cur; if (!st.ini) { st.ini = st.cur; st.appena = true; st.prec = null; } else st.appena = false; pulsanti(); disegna();
 }
 function muovi(p) {
  var a = st.presa; punta(p, st.f === 'l' ? st.ini : null, a ? a.i : undefined);
  if (a) { if (dist(p, a.p) * (lente ? lente.scala() : 4) > 4) a.mosso = true; if (a.mosso) st.tmp = tira(st.cur); }
  if (st.f === 'ar' && st.prec && st.ini) { var w = Math.atan2(p[1] - st.ini[1], p[0] - st.ini[0]), d = w - st.ang; while (d > Math.PI) d -= T2; while (d < -Math.PI) d += T2; st.somma += d; st.ang = w; }
  if (!st.sol) disegna();
 }
 function su(p) {
  if (st.sol) return; var a = st.presa; if (a) { st.presa = null; st.tmp = null; punta(p, null, a.i); if (a.mosso) { st.presa = a; var D = tira(st.cur); st.presa = null; cambia(D); } else st.P = [st.cur]; pulsanti(); disegna(); return; }
  if (!st.giu) return; punta(p, st.f === 'l' ? st.ini : null); var mosso = dist(st.giu, st.cur) > 0.01, fresco = st.appena; st.giu = null; if (fresco && !mosso) { disegna(); return; } // primo clic: aspetta il secondo
  var an = anteprima();
  if (st.f === 'l') { if (!an) st.ini = null; else { metti(an); st.ini = fresco ? null : st.cur; } } else if (st.f === 'c') { metti(an); st.ini = null; }
  else if (!st.prec) { var r = raggio(st.ini); if (r) { var q = st.tipo !== 'griglia' ? st.cur : p, t = Math.atan2(q[1] - st.ini[1], q[0] - st.ini[0]); st.prec = { r: r, a: st.tipo !== 'griglia' ? t : Math.round(t / (Math.PI / 12)) * Math.PI / 12 }; st.somma = 0; st.ang = st.prec.a; } } else { metti(an); st.ini = null; st.prec = null; }
  st.appena = false; pulsanti(); disegna();
 }
 function collega() {
  svg.addEventListener('pointerdown', function (e) { if (e.button) return; e.preventDefault(); st.topo = e.isTrusted; var p = dove(e); if (!p) return; if (!st.sol) try { svg.setPointerCapture(e.pointerId); } catch (x) { /* evento da tastiera o dito già alzato */ } giu(p); if (!e.isTrusted) segui(); });
  svg.addEventListener('pointermove', function (e) { st.topo = e.isTrusted; var p = dove(e); if (!p) return; muovi(p); if (!e.isTrusted) segui(); });
  svg.addEventListener('pointerup', function (e) { var p = dove(e); if (p) su(p); });
  // secondo dito: era un ingrandimento, si torna a com'era prima di appoggiare il primo
  svg.addEventListener('pointercancel', function () { var v = st.vecchio; st.presa = null; st.tmp = null; st.giu = null; if (v) { if (st.prima.length > v.n) { st.dis = st.prima.pop(); st.PD = null; } st.ini = v.ini; st.P = v.P; st.prec = v.prec; st.vecchio = null; } st.cur = null; pulsanti(); disegna(); });
  svg.addEventListener('pointerleave', function () { if (!st.giu && !st.presa) { st.cur = null; if (!st.sol) disegna(); } }); svg.addEventListener('contextmenu', function (e) { e.preventDefault(); ferma(); });
 }
 function segui() { if (lente && st.cur) lente.mostra([o0()[0] + st.cur[0], -o0()[1] - st.cur[1]]); }
 function tasti(e) {
  if (!root.isConnected) { document.removeEventListener('keydown', tasti); return; } var q = e.target && e.target.tagName; if (q === 'INPUT' || q === 'TEXTAREA' || q === 'SELECT') return; var c = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && (c === 'z' || c === 'y')) { e.preventDefault(); if (c === 'y' || e.shiftKey) ripeti(); else annulla(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
  var k = { 1: ['t', 'v'], 2: ['t', 'n'], 3: ['t', 'a'], 4: ['t', 'f'], r: ['f', 'l'], c: ['f', 'c'], o: ['f', 'ar'], v: ['f', 's'], h: ['f', 'ri'], g: ['f', 'x'], t: opz.sez ? ['f', 'h'] : null }[c];
  if (e.key === 'Escape') ferma(); else if (k) scegli(k[0], k[1]); else if (c === 'm') { st.passo = st.passo === 5 ? 1 : 5; faiBarra(); disegna(); if (g.DISEGNI) g.DISEGNI.leggi('passo ' + st.passo + ' millimetri'); } else if (c === 'q') { st.agg = !st.agg; faiBarra(); if (g.DISEGNI) g.DISEGNI.leggi(st.agg ? 'agganci attivi' : 'agganci spenti'); }
 }

 /* ----- verifica ----- */
 function verifica() {
  if (st.P.length > 2) fine(); st.P = []; st.ini = null; st.dove = -1; if (!st.dis.some(function (e) { return e.t !== 'f'; })) { com.innerHTML = ''; com.appendChild(h('div', { class: 'nt', text: 'Il campo azzurro è ancora vuoto: disegna ' + (daSolo() ? che() : 'la vista') + ', poi verifica.' + (st.dis.length ? ' Le linee di costruzione non contano.' : '') })); disegna(); return; }
  var c = opz.sez ? confrontaSezione(st.p, st.dis, { assi: st.assi, mano: true }) : confronta(st.R, st.dis, { assi: st.assi && !daSolo(), mano: true }); st.esito = c; com.innerHTML = '';
  if (st.primo) { st.punti.tot++; if (c.ok) st.punti.ok++; if (opz.onEsito) opz.onEsito(c.ok); st.primo = false; }
  com.appendChild(h('div', { class: 'fbk ' + (c.ok ? 'si' : 'no'), text: c.ok ? '✅ ' + (opz.sez ? 'Sezione' : daSolo() ? che().charAt(3).toUpperCase() + che().slice(4) : 'Vista') + ' giusta' + (st.aiuto ? ' (con l\'aiuto del 3D)' : '') : '❌ Non ancora' }));
  if (c.scarto && c.scarto.max < 7.9 && (c.ok || c.scarto.max <= K.TOL)) com.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: 'Curva: al massimo ' + mm(c.scarto.max) + ' da quella vera, in media ' + mm(c.scarto.medio) + '. Fino a 1 mm va bene.' }));
  if (c.ok && c.nascoste) com.appendChild(h('div', { class: 'nt', text: commenti(c)[0] }));
  if (!c.ok) {
   com.appendChild(h('ul', { class: 'com' }, commenti(c).map(function (x) { return h('li', { text: x }); }))); var Z = zone(c); if (Z.length) com.appendChild(h('button', { class: 'eb', text: '🔎 Dove manca qualcosa?', title: 'Segna una zona alla volta', onclick: function () { st.dove = (st.dove + 1) % Z.length; disegna(); if (g.DISEGNI) g.DISEGNI.leggi('Manca qualcosa vicino a ' + leggi(Z[st.dove].c)); } }));
   com.appendChild(h('div', { class: 'leg2', html: [[VERDE, 'giusto'], [ARANCIO, 'tipo di linea sbagliato'], [ROSSO, 'di troppo']].map(function (x) { return '<span><i style="background:' + x[0] + '"></i>' + x[1] + '</span>'; }).join('') })); com.appendChild(h('div', { class: 'nt', text: 'Correggi e verifica di nuovo: conta il primo tentativo.' }));
  }
  com.appendChild(h('div', { class: 'nt', text: 'Giuste al primo tentativo: ' + st.punti.ok + ' su ' + st.punti.tot })); disegna();
 }
 function mostraSol() {
  if (st.primo) { st.punti.tot++; if (opz.onEsito) opz.onEsito(false); st.primo = false; } st.sol = !st.sol; st.ini = null; st.P = []; st.esito = null; com.innerHTML = '';
  if (st.sol) com.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: 'In verde la vista calcolata dal pezzo; in grigio il tuo disegno. Ripremi "Soluzione" per tornare a disegnare.' })); disegna();
 }
 var b3 = h('button', { class: 'eb', onclick: function () { var on = box3.style.display === 'none'; box3.style.display = on ? '' : 'none'; b3.textContent = on ? 'Nascondi il pezzo in 3D' : '🧊 Mostra il pezzo in 3D'; if (on) { if (st.primo) st.aiuto = true; if (!tre) tre = F.gira3D(cv, st.p.solido, { az: 0.6, el: 0.5, nome: 'Pezzo in 3D' }); else tre.solido(st.p.solido); tre.disegna(); } } });
 var assi = h('input', { type: 'checkbox' }); assi.checked = true; assi.onchange = function () { st.assi = assi.checked; st.esito = null; disegna(); };
 var stp = h('button', { class: 'eb', text: '🖨 Stampa la tavola', onclick: function () { if (!stampa(st.p, ['A', 'B', 'C'], st.manca, casi && st.nuda ? function (v) { return dato(st.p, v); } : null, daSolo() ? dato(st.p, st.manca) : null)) avvisa('Il browser ha bloccato la finestra di stampa: consenti le finestre popup per questo sito.'); } });
 var dati = casi ? h('div', { class: 'nt', style: 'color:var(--tx)' }) : null, LIV = casi ? casi.livelli : opz.sez ? [[1, '1 · un piano, fori semplici'], [2, '2 · fori, gole, piani paralleli'], [3, '3 · semisezioni e nervature']] : [[1, '1 · solo facce piane'], [2, '2 · fori e raccordi'], [3, '3 · difficile']];
 function rigaS(nome, s) { s.setAttribute('aria-label', nome); return h('div', { class: 'riga' }, [h('label', { text: nome }), s]); }
 var selL = U.selettore(LIV, 1, function (v) { st.liv = +v; st.p = null; elenco(); nuovo(trova(selP.value)); });
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Esercizio' }), rigaS('Livello', selL), rigaS(casi ? 'Solidi' : 'Pezzo', selP), dati,
  opz.sez ? h('div', { class: 'nt', style: 'margin:0 0 6px', text: 'La sezione A–A prende il posto della vista di fronte.' }) : rigaS('Vista da disegnare', selV),
  casi ? rigaS('Che cosa disegni', U.selettore([['curva', 'solo ' + che()], ['tutto', 'tutta la vista']], 'curva', function (v) { st.solo = v === 'curva'; assiL.style.display = st.solo ? 'none' : 'flex'; nuovo(st.p); })) : null, casi ? rigaS('Nelle altre viste', U.selettore([['si', che() + ' c\'è già'], ['no', che() + ' manca']], st.nuda ? 'no' : 'si', function (v) { st.nuda = v === 'no'; nuovo(st.p); })) : null,
  h('div', { class: 'riga' }, [h('button', { class: 'eb', text: casi ? '🎲 Altre misure' : '🎲 Pezzo sempre nuovo', onclick: function () { nuovo(caso()); } }), stp]), null]);
 var assiL = h('label', { class: 'nt', style: 'display:' + (casi ? 'none' : 'flex') + ';gap:8px;align-items:center;margin:8px 0' }, [assi, 'Controlla anche gli assi']);
 [assiL, h('div', { class: 'riga', style: 'margin-top:10px' }, [h('button', { class: 'eb prim', text: 'Verifica', onclick: verifica }), h('button', { class: 'eb', text: 'Soluzione', onclick: mostraSol }), b3]), com, box3].forEach(function (x) { right.appendChild(x); });
 var root = h('div', { class: 'fis dis dis-tav' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('div', { class: 'dis-fo' }, [barra, h('div', { style: 'min-width:0' }, [carta, stato, nota])])]), right])]); el.appendChild(root); document.addEventListener('keydown', tasti);
 // Esc finisce la curva e non esce dallo schermo intero: ci esce solo a mani vuote (dove il browser lo permette; se no c'è il tasto destro)
 root.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (ferma() || st.esc) { st.esc = false; e.preventDefault(); } else if (document.fullscreenElement && st.lucchetto) document.exitFullscreen(); });
 document.addEventListener('fullscreenchange', lucchetto);
 function lucchetto() { var K = g.navigator.keyboard; if (!root.isConnected) return document.removeEventListener('fullscreenchange', lucchetto); if (!K || !K.lock) return; st.lucchetto = !!document.fullscreenElement && !!root.closest('.lb-pieno'); if (st.lucchetto) K.lock(['Escape']).catch(function () { st.lucchetto = false; }); else K.unlock(); }
 var primoP = opz.dati && trova(opz.dati); if (primoP && primoP.liv) { st.liv = primoP.liv; selL.value = primoP.liv; } faiBarra(); elenco(); nuovo(primoP || trova(selP.value)); return { stato: st, root: root, nuovo: nuovo, verifica: verifica, lente: function () { return lente; } };
}

g.DisTavolo = { confronta: confronta, commenti: commenti, soluzione: soluzione, adatto: adatto, adattoSez: adattoSez, sezione: sezione, maschera: maschera, riempi: riempi, righeCampo: righeCampo, confrontaSezione: confrontaSezione, traccia: traccia, segno: segno, foglio: foglio, stampa: stampa, stile: stile, leggiPunto: leggiPunto, richiamo: richiamo, elementi: elementi, monta: monta };
if (typeof module !== 'undefined') module.exports = g.DisTavolo;
})(typeof window !== 'undefined' ? window : globalThis);
