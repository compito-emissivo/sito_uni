/* Disegno tecnico · quotatura calcolata (DisQuote): da un pezzo in 3D (DisSolidi) ricava che cosa va quotato e controlla le quote messe.
 * Un pezzo è descritto da incognite: le coordinate X, Y, Z di facce e assi, più i raggi di fori e cilindri. Ogni quota è un'equazione lineare
 * (differenza tra due coordinate, oppure un raggio); i raccordi tangenti a due facce sono vincoli già scritti nel disegno. Allora:
 *  - il pezzo è definito se il rango del sistema è uguale al numero di incognite (mancano altrimenti le quote delle incognite libere);
 *  - una quota che dipende dalle altre è di troppo: ripetuta se dice la stessa cosa di un'altra, altrimenti chiude una catena.
 * Riferimenti (slide 6): p. 8 incroci, p. 13 linee coincidenti, p. 19 spigoli nascosti, p. 21 quote ripetute, p. 83–84 fori dall'asse.
 * modello(p, {viste, sezione}) → viste con riferimenti; controlla(m, quote); risolvi(m) quota il pezzo in parallelo; disegno(m, quote).
 * Quota lineare: { v, a, b, p, aux } con a, b indici in vista.rif e p posizione della linea di misura; circolare: { v, c, ang } con c indice in vista.cer. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), F = g.DisFoglio || req('../core/foglio.js'), P = g.DisPezzi || req('../core/pezzi.js');
var ASSI = { A: ['X', 'Z', 1], B: ['X', 'Y', 1], C: ['Y', 'Z', -1] }, GAP = 52, E = 1e-3, PI = Math.PI;
function q2(x) { x = Math.round(x * 100) / 100; return x === 0 ? 0 : x; }
function num(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
function chiave(as, v) { return as + ':' + q2(v); }
function rg(ax, r) { return 'R' + ax + ':' + q2(r); } // raggio r di fori o cilindri con asse ax: uguali tra loro = una quota sola

/* ================= rango ================= */
function base() { // base a scala: aggiungi(riga) → true se la riga è indipendente
 var B = [];
 function riduci(r) { r = Object.assign({}, r); B.forEach(function (b) { var k = r[b.p]; if (k) for (var i in b.r) { r[i] = (r[i] || 0) - k * b.r[i]; if (Math.abs(r[i]) < 1e-9) delete r[i]; } }); return r; }
 return { n: function () { return B.length; }, riduci: riduci, aggiungi: function (r) { r = riduci(r); var p = null, i; for (i in r) if (Math.abs(r[i]) > 1e-9 && (p === null || Math.abs(r[i]) > Math.abs(r[p]))) p = i; if (p === null) return false; var k = r[p], n = {}; for (i in r) n[i] = r[i] / k; B.forEach(function (b) { var c = b.r[p]; if (c) for (var j in n) { b.r[j] = (b.r[j] || 0) - c * n[j]; if (Math.abs(b.r[j]) < 1e-9) delete b.r[j]; } }); B.push({ p: p, r: n }); return true; } };
}

/* ================= modello ================= */
function modello(p, opz) {
 opz = opz || {}; var sol = p.solido, viste = opz.viste || ['A', 'B', 'C'], cil = S.superfici ? (sol.prim || [sol]).filter(function (q) { return q.asse && q.sup[0].t === 'C'; }) : [], piani = S.superfici(sol).filter(function (s) { return s.t === 'P'; });
 var inc = {}, vincoli = [], gruppi = {}, problemi = [], pos = F.posti(p.dim, 'I', opz.gap || GAP), I3 = { X: 0, Y: 1, Z: 2 };
 function faccia(as, v) { var i = I3[as]; return piani.some(function (s) { return Math.abs(Math.abs(s.n[i]) - 1) < 1e-9 && Math.abs(s.d * (s.n[i] > 0 ? 1 : -1) - v) < E; }); }
 function leggi(v, R) {
  var A = ASSI[v], rif = [], cer = [], obl = [], quale = ['X', 'Y', 'Z'].filter(function (a) { return a !== A[0] && a !== A[1]; })[0], iq = I3[quale];
  function mod(d, x) { return d ? x : A[2] * x; }
  R.linee.concat(R.assi || []).forEach(function (l) {
   var dx = Math.abs(l.a[0] - l.b[0]), dy = Math.abs(l.a[1] - l.b[1]); if (dx > E && dy > E) { obl.push(l); return; }
   var d = dx > E ? 1 : 0, as = A[d], val = q2(mod(d, l.a[d])), e = { d: d, q: l.a[d], seg: [Math.min(l.a[1 - d], l.b[1 - d]), Math.max(l.a[1 - d], l.b[1 - d])], tipo: l.tipo, as: as, val: val }, lungo = A[1 - d];
   if (l.tipo !== 'a' && !faccia(as, val)) cil.some(function (c) { var i = I3[as], j = I3[lungo]; if (Math.abs(Math.abs(c.asse.a[j]) - 1) > 1e-9 || Math.abs(Math.abs(c.asse.c[i] - val) - c.asse.r) > E) return false; var z0 = c.asse.c[j], z1 = z0 + c.asse.a[j] * c.asse.h, s = e.seg.map(function (x) { return mod(1 - d, x); }), m = (s[0] + s[1]) / 2; if (m < Math.min(z0, z1) - E || m > Math.max(z0, z1) + E) return false; e.gen = { c: q2(c.asse.c[i]), s: val > c.asse.c[i] ? 1 : -1, r: q2(c.asse.r), k: rg(lungo, c.asse.r) }; return true; });
   e.eq = {}; if (e.gen) { e.eq[chiave(as, e.gen.c)] = 1; e.eq[e.gen.k] = e.gen.s; } else e.eq[chiave(as, val)] = 1;
   rif.push(e);
  });
  R.archi.forEach(function (c) { var k = rg(quale, c.r); cer.push({ c: c.c, r: c.r, a0: c.a0, a1: c.a1, intero: c.intero, tipo: c.tipo, k: k, X: [mod(0, c.c[0]), c.c[1]] }); });
  return { v: v, R: R, rif: rif, cer: cer, obl: obl, as: A, quale: quale };
 }
 // incognite e vincoli: dalle tre viste intere, qualunque siano quelle disegnate
 var intere = ['A', 'B', 'C'].map(function (v) { return leggi(v, S.vista(sol, v)); }), vertici = {};
 intere.forEach(function (L) { L.obl.forEach(function (l) { [l.a, l.b].forEach(function (p) { [0, 1].forEach(function (d) { vertici[chiave(L.as[d], d ? p[1] : L.as[2] * p[0])] = 1; }); }); }); });
 intere.forEach(function (L) {
  var A = L.as; if (L.R.curve.length) problemi.push('curve');
  L.rif.forEach(function (e) { if (e.gen) { inc[e.gen.k] = e.gen.r; inc[chiave(e.as, e.gen.c)] = e.gen.c; return; } inc[chiave(e.as, e.val)] = e.val; if (e.tipo !== 'a' && !faccia(e.as, e.val) && !vertici[chiave(e.as, e.val)]) problemi.push('spigolo ' + chiave(e.as, e.val)); });
  L.obl.forEach(function (l) { [l.a, l.b].forEach(function (p) { [0, 1].forEach(function (d) { var x = d ? p[1] : A[2] * p[0]; if (inc[chiave(A[d], x)] === undefined) inc[chiave(A[d], x)] = q2(x); }); }); });
  L.cer.forEach(function (c) {
   inc[c.k] = q2(c.r); var G = gruppi[c.k] = gruppi[c.k] || { r: q2(c.r), centri: [], intero: false }, t = q2(c.X[0]) + ';' + q2(c.X[1]); if (G.centri.indexOf(t) < 0) G.centri.push(t); if (c.intero) G.intero = true;
   if (!c.intero) [c.a0, c.a1].forEach(function (a) { // raccordo tangente a una faccia: la coordinata della faccia è centro ± raggio
    var u = [Math.cos(a), Math.sin(a)], d = Math.abs(u[0]) > 0.999 ? 0 : Math.abs(u[1]) > 0.999 ? 1 : -1; if (d < 0) return; var T = [c.c[0] + c.r * u[0], c.c[1] + c.r * u[1]], x = d ? T[1] : A[2] * T[0], s = d ? Math.round(u[1]) : A[2] * Math.round(u[0]);
    if (!L.rif.some(function (e) { return !e.gen && e.tipo !== 'a' && e.d === d && Math.abs(e.q - T[d]) < E && e.seg.some(function (z) { return Math.abs(z - T[1 - d]) < E; }); })) return;
    var r = {}; r[chiave(A[d], x)] = 1; r[chiave(A[d], d ? c.c[1] : A[2] * c.c[0])] = -1; r[c.k] = -s; if (Object.keys(r).length === 3) vincoli.push(r); });
  });
 });
 // origini: una coordinata per asse
 var orig = {}; Object.keys(inc).forEach(function (k) { if (k[0] !== 'R' && (orig[k[0]] === undefined || inc[k] < orig[k[0]])) orig[k[0]] = inc[k]; });
 var sez = opz.sezione, V = viste.map(function (v) {
  var o = {}; if (sez && sez.v === v) { o.sezione = { tratti: [[null, null, sez.prof]] }; } var R = S.vista(sol, v, o); if (o.sezione) { R.linee = R.linee.filter(function (l) { return l.tipo === 'v'; }); R.archi = R.archi.filter(function (l) { return l.tipo === 'v'; }); }
  var L = leggi(v, R); L.o = pos[v]; L.sezione = !!o.sezione; L.b = F.campo(p.dim, v, [0, 0]); return L; });
 return { p: p, viste: V, inc: inc, vincoli: vincoli, gruppi: gruppi, orig: orig, sezione: sez, problemi: problemi, n: Object.keys(inc).length };
}
function vista(m, v) { return m.viste.filter(function (x) { return x.v === v; })[0]; }

/* ================= quote ================= */
function equazione(m, t) {
 var L = vista(m, t.v), r = {}, k; if (t.c !== undefined) { r[L.cer[t.c].k] = 1; return r; }
 var a = L.rif[t.a].eq, b = L.rif[t.b].eq; for (k in b) r[k] = b[k]; for (k in a) { r[k] = (r[k] || 0) - a[k]; if (!r[k]) delete r[k]; } return r;
}
function tipoLin(L, t) { var a = L.rif[t.a], b = L.rif[t.b]; return a.gen && b.gen && a.gen.k === b.gen.k && a.gen.c === b.gen.c && a.gen.s !== b.gen.s ? 'dia' : 'lin'; }
function testo(m, t) {
 var L = vista(m, t.v), s; if (t.c !== undefined) { var c = L.cer[t.c], n = m.gruppi[c.k].centri.length; s = (n > 1 && !m.ripeti ? n + '× ' : '') + (c.intero ? '⌀' + num(2 * c.r) : 'R' + num(c.r)); }
 else s = (tipoLin(L, t) === 'dia' ? '⌀' : '') + num(Math.abs(L.rif[t.a].q - L.rif[t.b].q)); return t.aux ? '(' + s + ')' : s;
}
/* geometria della quota lineare: segmenti di riferimento e linea di misura, nelle coordinate della vista */
function geo(m, t) {
 var L = vista(m, t.v), a = L.rif[t.a], b = L.rif[t.b], d = a.d; if (a.q > b.q) { var z = a; a = b; b = z; }
 function pt(q, s) { return d ? [s, q] : [q, s]; }
 function rif(e) { if (t.p >= e.seg[0] - E && t.p <= e.seg[1] + E) return null; var da = t.p < e.seg[0] ? e.seg[0] : e.seg[1], s = t.p < da ? -1 : 1; return [pt(e.q, da), pt(e.q, t.p + 2 * s)]; }
 return { d: d, mis: [pt(a.q, t.p), pt(b.q, t.p)], rif: [rif(a), rif(b)].filter(Boolean), q: [a.q, b.q], p: t.p };
}
function taglia(s, z) { // segmenti perpendicolari che si incrociano davvero (non agli estremi)
 function or(x) { return Math.abs(x[0][1] - x[1][1]) < E; } if (or(s) === or(z)) return false; var o = or(s) ? s : z, v = or(s) ? z : s, x = v[0][0], y = o[0][1], e = 0.3;
 return x > Math.min(o[0][0], o[1][0]) + e && x < Math.max(o[0][0], o[1][0]) - e && y > Math.min(v[0][1], v[1][1]) + e && y < Math.max(v[0][1], v[1][1]) - e;
}
function controlla(m, Q) {
 var B = base(), o = { mancanti: [], ripetute: [], chiuse: [], nascoste: [], incroci: [], coincidenti: [], strette: [], fori: [] }, viste = [], eq, i, j;
 Object.keys(m.orig).forEach(function (a) { eq = {}; eq[chiave(a, m.orig[a])] = 1; B.aggiungi(eq); }); m.vincoli.forEach(function (r) { B.aggiungi(r); });
 function firma(r) { var k = Object.keys(r).sort(), s = r[k[0]] < 0 ? -1 : 1; return k.map(function (x) { return x + '*' + s * r[x]; }).join('|'); }
 Q.forEach(function (t, i) { if (t.aux) { viste.push(null); return; } eq = equazione(m, t); var f = firma(eq); if (!B.aggiungi(eq)) { if (viste.indexOf(f) >= 0) o.ripetute.push(i); else o.chiuse.push(i); } viste.push(f); });
 Object.keys(m.inc).forEach(function (k) { var r = {}; r[k] = 1; r = B.riduci(r); if (Object.keys(r).length) o.mancanti.push(k); }); o.quante = m.n - B.n();
 var G = Q.map(function (t) { return t.c !== undefined ? null : geo(m, t); });
 Q.forEach(function (t, i) {
  var L = vista(m, t.v); if (t.c !== undefined) { if (L.cer[t.c].tipo === 'n') o.nascoste.push(i); return; } var a = L.rif[t.a], b = L.rif[t.b], x = G[i];
  if (a.tipo === 'n' || b.tipo === 'n') o.nascoste.push(i); if (tipoLin(L, t) === 'lin' && (a.gen || b.gen) && !t.aux) o.fori.push(i);
  if (L.rif.some(function (e) { return e.d !== x.d && Math.abs(e.q - t.p) < 0.6 && Math.min(e.seg[1], x.q[1]) - Math.max(e.seg[0], x.q[0]) > -12; })) o.coincidenti.push(i);
  else { var w = L.b[x.d ? 0 : 1], z = L.b[x.d ? 2 : 3]; if ((t.p < w && w - t.p < 5) || (t.p > z && t.p - z < 5)) o.strette.push(i); }
 });
 for (i = 0; i < Q.length; i++) for (j = i + 1; j < Q.length; j++) { if (!G[i] || !G[j] || Q[i].v !== Q[j].v) continue; var x = G[i], y = G[j];
  if (x.d === y.d) { var s = Math.min(x.q[1], y.q[1]) - Math.max(x.q[0], y.q[0]), dp = Math.abs(x.p - y.p); if (s > 0.3 && dp < 0.6) o.incroci.push([i, j]); else if (s > 0.3 && dp < 5) o.strette.push(j); }
  if (taglia(x.mis, y.mis) || y.rif.some(function (r) { return taglia(x.mis, r); }) || x.rif.some(function (r) { return taglia(y.mis, r); })) { if (!o.incroci.some(function (k) { return k[0] === i && k[1] === j; })) o.incroci.push([i, j]); } }
 o.ok = !o.quante && !o.ripetute.length && !o.chiuse.length && !o.nascoste.length && !o.incroci.length && !o.coincidenti.length && !o.fori.length && !o.strette.length; return o;
}
/* nome leggibile di un'incognita */
var DIR = { X: 'in larghezza', Y: 'in profondità', Z: 'in altezza' };
function nome(m, k) { var v = m.inc[k]; return k[0] === 'R' ? 'il ' + (m.gruppi[k] && !m.gruppi[k].intero ? 'raggio R' + num(v) : 'diametro ⌀' + num(2 * v)) : 'la posizione ' + DIR[k[0]] + ' a ' + num(v - m.orig[k[0]]) + ' mm dall\'origine'; }
function commenti(m, o) {
 var f = []; function n(x, u, t) { return x === 1 ? u : t.replace('#', x); }
 if (o.quante) f.push(n(o.quante, 'Manca una quota', 'Mancano # quote') + ': non si ricava ' + o.mancanti.slice(0, 3).map(function (k) { return nome(m, k); }).join(', né ') + (o.mancanti.length > 3 ? ' (e altro)' : '') + '.');
 if (o.ripetute.length) f.push(n(o.ripetute.length, 'Una quota è ripetuta', '# quote sono ripetute') + ': ogni dimensione si quota una volta sola in tutto il disegno (slide 6, p. 21).');
 if (o.chiuse.length) f.push(n(o.chiuse.length, 'Una quota chiude', '# quote chiudono') + ' una catena: si ricava già dalle altre. Toglila o mettila tra parentesi come ausiliaria.');
 if (o.nascoste.length) f.push(n(o.nascoste.length, 'Una quota parte', '# quote partono') + ' da una linea nascosta: si quota dove l\'elemento è in vista o in sezione (p. 19).');
 if (o.fori.length) f.push(n(o.fori.length, 'Una quota parte', '# quote partono') + ' dal bordo di un foro o di un cilindro: la posizione si dà con l\'asse (p. 83–84).');
 if (o.incroci.length) f.push('Ci sono linee di misura che si incrociano o si sovrappongono: le quote più corte vanno vicino al contorno, le più lunghe fuori (p. 8).');
 if (o.coincidenti.length) f.push('Una linea di misura coincide con un asse, con un contorno o con il suo prolungamento (p. 13).');
 if (o.strette.length) f.push('Linee di misura troppo vicine tra loro o al pezzo: lascia almeno 5 mm (sul sito le righe sono ogni 8 mm).');
 return f;
}

/* ================= quotatura automatica in parallelo ================= */
function risolvi(m) {
 var Q = [], B = base(), riga = {}, r;
 Object.keys(m.orig).forEach(function (a) { r = {}; r[chiave(a, m.orig[a])] = 1; B.aggiungi(r); }); m.vincoli.forEach(function (r) { B.aggiungi(r); });
 function prova(t) { if (!B.aggiungi(equazione(m, t))) return false; Q.push(t); return true; }
 function buono(e) { return e.tipo !== 'n'; }
 var ang = {};
 // 1. coordinate: per ogni vista e direzione, tutte dalla stessa origine
 function campi() { var c = []; m.viste.forEach(function (L) { [0, 1].forEach(function (d) { var u = []; L.rif.forEach(function (e, i) { if (e.d === d && buono(e) && !e.gen) { var z = u.filter(function (x) { return Math.abs(L.rif[x].q - e.q) < E; })[0]; if (z === undefined) u.push(i); else if (L.rif[z].tipo === 'a' && e.tipo !== 'a') u[u.indexOf(z)] = i; } }); if (u.length > 1) c.push({ L: L, d: d, u: u }); }); }); return c.sort(function (a, b) { return b.u.length - a.u.length; }); }
 function lato(L, d, i, j) { var a = L.rif[i], b = L.rif[j], c = L.b, k = d ? 0 : 1, m0 = (c[k] + c[k + 2]) / 2, x = (a.seg[0] + a.seg[1] + b.seg[0] + b.seg[1]) / 4; return d ? (L.v === 'C' ? 1 : x > m0 + 1 ? 1 : -1) : -1; }
 var lin = [];
 campi().forEach(function (K) {
  var L = K.L, noto = function (i) { var e = { }; e[Object.keys(L.rif[i].eq)[0]] = 1; return !Object.keys(B.riduci(e)).length; }, u = K.u.slice().sort(function (a, b) { return L.rif[a].q - L.rif[b].q; }), o = u.filter(noto), org = o.length ? (o.indexOf(u[0]) >= 0 ? u[0] : o.indexOf(u[u.length - 1]) >= 0 ? u[u.length - 1] : o[0]) : u[0];
  u.filter(function (i) { return i !== org; }).forEach(function (i) { var t = { v: L.v, a: org, b: i, p: 0 }; if (prova(t)) lin.push(t); });
 });
 // 2. diametri e raggi: sul cerchio se è in vista e intero, altrimenti tra le due generatrici
 Object.keys(m.gruppi).concat(Object.keys(m.inc).filter(function (k) { return k[0] === 'R' && !m.gruppi[k]; })).forEach(function (k) {
  var fatto = false, scelte = [];
  m.viste.forEach(function (L) { L.rif.forEach(function (a, i) { if (!a.gen || a.gen.k !== k || a.gen.s > 0 || !buono(a)) return; L.rif.forEach(function (b, j) { if (b.gen && b.gen.k === k && b.gen.c === a.gen.c && b.gen.s > 0 && buono(b) && Math.min(a.seg[1], b.seg[1]) > Math.max(a.seg[0], b.seg[0])) scelte.push({ v: L.v, a: i, b: j, p: 0 }); }); }); });
  var cer = []; m.viste.forEach(function (L) { L.cer.forEach(function (c, i) { if (c.k === k && c.tipo === 'v') cer.push({ v: L.v, c: i, intero: c.intero }); }); }); cer.sort(function (a, b) { return b.intero - a.intero; });
  var usa = cer.length && (cer[0].intero || !scelte.length) ? [cer[0]] : scelte.slice(0, 1).concat(cer);
  usa.some(function (t) { if (t.c !== undefined) { ang[t.v] = (ang[t.v] || 0) + 1; t = { v: t.v, c: t.c, ang: [45, 135, 60, 120, 30, 150][(ang[t.v] - 1) % 6] }; var c = vista(m, t.v).cer[t.c]; if (!c.intero) t.ang = (c.a0 + c.a1) / 2 * 180 / PI; } if (prova(t)) { fatto = true; if (t.c === undefined) lin.push(t); } return fatto; });
 });
 // 3. righe: le più corte vicino al contorno
 function lung(t) { var L = vista(m, t.v); return Math.abs(L.rif[t.a].q - L.rif[t.b].q); }
 lin.sort(function (a, b) { return lung(a) - lung(b); }).forEach(function (t) { var L = vista(m, t.v), d = L.rif[t.a].d, s = lato(L, d, t.a, t.b), k = t.v + d + s; riga[k] = (riga[k] || 0) + 1; var c = L.b; t.p = s < 0 ? c[d ? 0 : 1] - 8 * riga[k] : c[d ? 2 : 3] + 8 * riga[k]; });
 return Q;
}
/* il modello si può quotare tutto con linee in vista? se serve si taglia la vista di fronte con un piano per un asse */
function prepara(p) {
 var prove = [{ }], ys = []; (p.solido.prim || []).forEach(function (q) { if (q.asse && Math.abs(q.asse.a[1]) < 0.5 && ys.indexOf(q.asse.c[1]) < 0) ys.push(q.asse.c[1]); }); ys.forEach(function (y) { prove.push({ sezione: { v: 'A', prof: y } }); });
 if (p.viste) prove = [{ viste: p.viste, sezione: p.taglio !== undefined ? { v: 'A', prof: p.taglio } : undefined }];
 for (var i = 0; i < prove.length; i++) { var m = modello(p, prove[i]); if (m.problemi.length) return null; var Q = risolvi(m), c = controlla(m, Q); if (c.ok) { m.soluzione = Q; return m; } }
 return null;
}

/* ================= pezzi di tornio inventati: albero a gradini, bussola ================= */
function tornito(seme, tipo) {
 var R = P.caso(seme * 131 + (tipo === 'bussola' ? 7 : 3)), i, x = 0, d5 = function (a, z) { return a + 5 * Math.floor(R() * ((z - a) / 5 + 1)); };
 if (tipo === 'bussola') { // esterno a due diametri, foro passante e allargatura
  var L = d5(45, 70), r1 = d5(25, 35), r2 = d5(15, r1 - 5), l1 = d5(10, 20), f = 5 * Math.floor((r2 - 5) / 5), F1 = Math.max(5, f), pr = d5(10, L - l1 - 15), F0 = Math.max(4, F1 - 5 + (F1 <= 5 ? 0 : 0)); if (F0 >= F1) F0 = F1 - 1; var c = r1;
  return { id: 'bussola-' + seme, nome: 'Bussola flangiata n. ' + seme, liv: 2, dim: [L, 2 * c, 2 * c], viste: ['A'], taglio: c, solido: S.meno(S.unione(S.cilindro([0, c, c], [1, 0, 0], r1, l1), S.cilindro([l1, c, c], [1, 0, 0], r2, L - l1)), S.cilindro([-1, c, c], [1, 0, 0], F0, L + 2), S.cilindro([L - pr, c, c], [1, 0, 0], F1, pr + 1)) };
 }
 var n = 3 + Math.floor(R() * 2), c0 = 1 + Math.floor(R() * (n - 2)), D = [], l = [], rr; for (i = 0; i < n; i++) { l.push(d5(10, 30)); D[i] = 0; } D[c0] = d5(20, 25); for (i = c0 - 1; i >= 0; i--) D[i] = Math.max(6, D[i + 1] - (2 + Math.floor(R() * 4))); for (i = c0 + 1; i < n; i++) { rr = D[i - 1] - (2 + Math.floor(R() * 4)); while (D.indexOf(rr) >= 0) rr--; D[i] = Math.max(4, rr); }
 var M = D[c0], pez = l.map(function (h, i) { var s = S.cilindro([x, M, M], [1, 0, 0], D[i], h); x += h; return s; });
 return { id: 'albero-' + seme, nome: 'Albero a gradini n. ' + seme, liv: 1, dim: [x, 2 * M, 2 * M], viste: ['A'], solido: S.unione.apply(null, pez), gradini: l, raggi: D };
}

/* ================= disegno ================= */
var COL = { ok: '#0f7040', no: '#c2255c', sel: '#1c62d1' };
function freccia(p, dir, col) { var c = Math.cos(dir), s = Math.sin(dir), L = 3, w = 0.8; function q(a, b) { return (p[0] - a * c - b * s).toFixed(2) + ' ' + (-(p[1] - a * s + b * c)).toFixed(2); } return '<path d="M' + p[0].toFixed(2) + ' ' + (-p[1]).toFixed(2) + 'L' + q(L, w) + 'L' + q(L, -w) + 'z" fill="' + (col || F.INCH) + '"/>'; }
function scritta(p, t, rot, col, anc) { return '<text transform="translate(' + p[0].toFixed(2) + ' ' + (-p[1]).toFixed(2) + ')' + (rot ? ' rotate(-90)' : '') + '" font-size="3.5" font-family="system-ui,sans-serif" text-anchor="' + (anc || 'middle') + '" fill="' + (col || F.INCH) + '" stroke="#f6f4ec" stroke-width="0.9" paint-order="stroke">' + t + '</text>'; }
/* linea di misura generica tra due punti allineati a, b (già alla posizione della linea), testo sopra; ext = segmenti di riferimento */
function lineaQuota(a, b, txt, ext, o, col) {
 var s = '', ve = Math.abs(a[0] - b[0]) < E, l = Math.hypot(a[0] - b[0], a[1] - b[1]), A = [a[0] + o[0], a[1] + o[1]], B = [b[0] + o[0], b[1] + o[1]], an = Math.atan2(B[1] - A[1], B[0] - A[0]);
 (ext || []).forEach(function (e) { s += F.linea(e[0], e[1], 'f', o, col); });
 if (l >= 9) s += F.linea(A, B, 'f', [0, 0], col) + freccia(A, an + PI, col) + freccia(B, an, col);
 else { var u = [Math.cos(an) * 6, Math.sin(an) * 6]; s += F.linea([A[0] - u[0], A[1] - u[1]], [B[0] + u[0], B[1] + u[1]], 'f', [0, 0], col) + freccia(A, an, col) + freccia(B, an + PI, col); }
 var larg = txt.length * 2, M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (l < larg + 1) M = ve ? [M[0], Math.max(A[1], B[1]) + 2 + larg / 2] : [Math.max(A[0], B[0]) + 2 + larg / 2, M[1]];
 return s + scritta(ve ? [M[0] - 1.4, M[1]] : [M[0], M[1] + 1.4], txt, ve, col);
}
function segnoQuota(m, t, col) {
 var L = vista(m, t.v), o = L.o, tx = testo(m, t); if (t.c === undefined) { var x = geo(m, t); return lineaQuota(x.mis[0], x.mis[1], tx, x.rif, o, col); }
 var c = L.cer[t.c], a = (t.ang || 45) * PI / 180, u = [Math.cos(a), Math.sin(a)], T = [o[0] + c.c[0] + c.r * u[0], o[1] + c.c[1] + c.r * u[1]], K = [T[0] + 9 * u[0], T[1] + 9 * u[1]], s = u[0] < 0 ? -1 : 1, w = tx.length * 2 + 1;
 return F.linea(T, K, 'f', [0, 0], col) + F.linea(K, [K[0] + s * w, K[1]], 'f', [0, 0], col) + freccia(T, a + PI, col) + scritta([K[0] + s * w / 2, K[1] + 1], tx, false, col);
}
/* disegno intero; opz: { col: {indice: colore}, sfondo } */
/* altezza della scritta A-A: sopra la vista e sopra le sue quote */
function sopra(L, Q) { return Q.reduce(function (y, t) { return t.v === L.v && t.c === undefined && L.rif[t.a].d === 0 ? Math.max(y, t.p + 6) : y; }, L.b[3] + 6); }
function disegno(m, Q, opz) {
 opz = opz || {}; var s = '';
 m.viste.forEach(function (L) { s += F.vista(L.R, L.o); var w = (L.b[0] + L.b[2]) / 2 + L.o[0]; if (L.sezione && m.viste.length > 1) s += scritta([w, sopra(L, Q) + L.o[1]], 'A-A', false); });
 var B = m.sezione && vista(m, 'B'); if (B) [[B.b[0] - 4, -1], [B.b[2] + 4, 1]].forEach(function (z) { var y = m.sezione.prof, x = z[0]; s += F.linea([x - 2 * z[1], y], [x + 6 * z[1], y], 'g', B.o) + F.linea([x + 6 * z[1], y - 8], [x + 6 * z[1], y], 'v', B.o) + freccia([B.o[0] + x + 6 * z[1], B.o[1] + y], PI / 2) + scritta([B.o[0] + x + 9 * z[1], B.o[1] + y - 7], 'A', false); });
 (Q || []).forEach(function (t, i) { s += (opz.gruppo ? '<g data-q="' + i + '">' : '') + segnoQuota(m, t, opz.col && opz.col[i]) + (opz.gruppo ? '</g>' : ''); }); return s;
}

/* riquadro che contiene anche le quote: di tutte le viste oppure della sola vista v; marg = margine minimo attorno al pezzo */
function ingombro(m, Q, v, marg) {
 var b = [Infinity, Infinity, -Infinity, -Infinity]; m.viste.forEach(function (L) {
  if (v && L.v !== v) return; var c = [L.b[0] - marg, L.b[1] - marg, L.b[2] + marg, Math.max(L.b[3] + marg, L.sezione ? sopra(L, Q) + 6 : -Infinity)];
  Q.forEach(function (t) { if (t.v !== L.v || t.c !== undefined) return; var x = L.rif[t.a].d ? 0 : 1; c[x] = Math.min(c[x], t.p - 7); c[x + 2] = Math.max(c[x + 2], t.p + 7); });
  b = [Math.min(b[0], L.o[0] + c[0]), Math.min(b[1], L.o[1] + c[1]), Math.max(b[2], L.o[0] + c[2]), Math.max(b[3], L.o[1] + c[3])]; });
 return b;
}

g.DisQuote = { ingombro: ingombro, modello: modello, vista: vista, equazione: equazione, testo: testo, tipoLin: tipoLin, geo: geo, controlla: controlla, commenti: commenti, nome: nome, risolvi: risolvi, prepara: prepara, tornito: tornito, disegno: disegno, segnoQuota: segnoQuota, lineaQuota: lineaQuota, freccia: freccia, scritta: scritta, num: num, COL: COL, _base: base };
if (typeof module !== 'undefined') module.exports = g.DisQuote;
})(typeof window !== 'undefined' ? window : globalThis);
