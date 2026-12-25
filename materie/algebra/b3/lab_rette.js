/* Laboratorio "Rette e piani" (Blocco 3): due rette, retta e piano, due piani, punto e retta, punto e piano.
 *  Esplora: ogni oggetto si scrive in tutte le forme degli appunti (cambiando forma resta lo stesso) o si trascina; le viste "in vera grandezza"
 *  mostrano angoli e distanze senza prospettiva. Guidato: gli esercizi delle schede e del compitino passo per passo. Prevedi e Sfida come negli altri.
 * Tutto esatto con AlgCore. ALGLAB.rette = {mount(el, esito(tool, ok), dati), _core}; parte senza DOM provata in tests/lab_rette_b3_test.js. */
(function (g) {
'use strict';
if (!g.AtlasAlgB3 && typeof require !== 'undefined') { require('../../../js/lab/lab.js'); require('../core/esatto.js'); require('../core/spazio.js'); require('../core/banco.js'); require('./atlante.js'); }
var C = g.AlgCore, B = g.AlgBanco, S3 = g.AlgSpazio, K = g.AtlasAlgB3._core, L = g.Lab || {}, V = C.V, fq = B.fq, fv = B.fv, fraz = B.fraz, fvh = B.fvh, rad = C.strSqrt;
var COL = { r: '#4ad2ff', s: '#ff86b7', p: '#8f80ff', q: '#1fc7a0', P: '#ffd24a', X: '#ffffff', H: '#ff9a3c' };
function num(P) { return P.map(C.toNum); }
function gradi(x) { return (Math.round(x * 10) / 10).toString().replace('.', ',') + '°'; }
function angTesto(c2, gr) { var n = C.angoloNotevole(c2, 1); return n !== null ? n + '°' : '≈ ' + gradi(gr); }

/* ---------------------------------------------------------------- oggetti: retta {k: 'retta', forma: 'pd' | '2p' | 'cart', a, b, e1, e2}, piano {k: 'piano', forma: 'eq' | 'pn' | '3p', a, b, c, e} */
var FORME = { retta: [['pd', 'punto e direttore'], ['2p', 'due punti'], ['cart', 'equazioni cartesiane']], piano: [['eq', 'equazione cartesiana'], ['pn', 'punto e normale'], ['3p', 'tre punti']] };
/* → {r} o {p}, oppure {err} */
function valuta(o) {
 if (o.k === 'retta') {
  if (o.forma === 'cart') { var r = C.rettaDaPiani(o.e1, o.e2); return r ? { r: r } : { err: 'I due piani sono paralleli o uguali: insieme non danno una retta.' }; }
  var v = o.forma === '2p' ? C.vsub(o.b, o.a) : o.b; return C.isNull(v) ? { err: o.forma === '2p' ? 'Servono due punti distinti.' : 'Il direttore non può essere nullo.' } : { r: C.retta(o.a, v) };
 }
 if (o.forma === 'eq') return { p: o.e }; if (o.forma === 'pn') return C.isNull(o.b) ? { err: 'La normale non può essere nulla.' } : { p: C.pianoPerPuntoNormale(o.a, o.b) };
 return C.isNull(C.cross(C.vsub(o.b, o.a), C.vsub(o.c, o.a))) ? { err: 'I tre punti sono allineati: di piani che li contengono ce ne sono infiniti.' } : { p: C.pianoPerTrePunti(o.a, o.b, o.c) };
}
function puntoSemplice(p) { var i, b = null; for (i = 0; i < 3; i++) if (!C.isZ(p.n[i])) { var x = [C.ZERO, C.ZERO, C.ZERO]; x[i] = C.div(p.d, p.n[i]); if (!b || x[i].d < b.d) b = { x: x, d: x[i].d }; } return b.x; }
/* stesso oggetto scritto in un'altra forma */
function inForma(o, f) {
 var z = valuta(o), n = { k: o.k, forma: f }, c; if (z.err) return null;
 if (o.k === 'retta') { n.a = z.r.P; n.b = f === '2p' ? C.vadd(z.r.P, z.r.v) : z.r.v; if (f === 'cart') { c = C.cartesianeRetta(z.r); n.e1 = c[0]; n.e2 = c[1]; } return n; }
 if (f === 'eq') { n.e = C.normalizzaPiano(z.p); return n; } n.a = o.forma === 'eq' ? puntoSemplice(z.p) : o.a; if (f === 'pn') { n.b = o.forma === '3p' ? C.primitivo(z.p.n) : C.normalizzaPiano(z.p).n; return n; }
 c = C.nucleo([z.p.n]).map(C.primitivo); n.b = C.vadd(n.a, c[0]); n.c = C.vadd(n.a, c[1]); return n;
}
function R0(f, a, b) { return f === 'cart' ? { k: 'retta', forma: f, e1: C.parsePiano(a), e2: C.parsePiano(b) } : { k: 'retta', forma: f, a: V(a), b: V(b) }; }
function P0(f, a, b, c) { return f === 'eq' ? { k: 'piano', forma: f, e: C.parsePiano(a) } : { k: 'piano', forma: f, a: V(a), b: V(b), c: c ? V(c) : null }; }

/* equazioni in HTML */
function param(r, t) { return ['x', 'y', 'z'].map(function (n, i) { return n + ' = ' + B.lin(r.P[i], r.v[i], t); }); }
function vettoriale(r, t) { return (C.isNull(r.P) ? '' : fv(r.P) + ' + ') + t + fv(r.v); }

/* ---------------------------------------------------------------- rapporto tra gli oggetti della configurazione */
var CONF = [['rr', 'Due rette'], ['rp', 'Retta e piano'], ['pp', 'Due piani'], ['Pr', 'Punto e retta'], ['Pp', 'Punto e piano']];
/* d = {cfg, r, s: rette, p, q: piani, P} → {tipo, X, retta, ang: {gradi, c2}, dist2, piedi: [da, a], vera: direzioni da cui si vede in vera grandezza} */
function rapporto(d) {
 var k = {}, x, n; if (/^P/.test(d.cfg) && !d.P) return { tipo: '' };
 if (d.cfg === 'rr') {
  x = C.posizioneRette(d.r, d.s); k.tipo = x.tipo; k.dist2 = C.dist2Rette(d.r, d.s);
  if (x.tipo === 'incidenti' || x.tipo === 'sghembe') { var a = C.angoloRette(d.r.v, d.s.v); k.ang = { gradi: a.gradi, c2: a.cos2 }; }
  if (x.tipo === 'incidenti') { k.X = x.punto; k.lam = x.lambda; k.mu = x.mu; k.vera = [['Guarda di fronte il piano delle due rette', C.cross(d.r.v, d.s.v)]]; }
  if (x.tipo === 'sghembe') { k.piedi = C.perpendicolareComune(d.r, d.s); k.vera = [['Guarda lungo r: la distanza in vera grandezza', d.r.v], ['Guarda lungo la perpendicolare comune', C.cross(d.r.v, d.s.v)]]; }
  if (x.tipo === 'parallele') { k.piedi = [d.s.P, C.proiettaSuRetta(d.s.P, d.r)]; k.vera = [['Guarda lungo le rette: la distanza in vera grandezza', d.r.v]]; }
 }
 if (d.cfg === 'rp') {
  x = C.posizioneRettaPiano(d.r, d.p); k.tipo = x.tipo; k.dist2 = x.tipo === 'parallela' ? C.dist2PuntoPiano(d.r.P, d.p) : C.ZERO; var b = C.angoloRettaPiano(d.r.v, d.p.n);
  if (x.tipo === 'incidente') { k.X = x.punto; k.lam = x.lambda; k.ang = { gradi: b.gradi, s2: b.sin2 }; k.om = C.vsub(d.r.v, C.proj(d.r.v, d.p.n)); n = C.cross(d.r.v, d.p.n); if (C.isNull(n)) n = V(C.nucleo([d.p.n])[0]); k.vera = [['Guarda il piano di taglio: l’angolo in vera grandezza', n]]; }
  else { k.vera = [['Guarda il piano di taglio', C.cross(d.r.v, d.p.n)]]; if (x.tipo === 'parallela') k.piedi = [d.r.P, C.proiettaSuPiano(d.r.P, d.p)]; }
 }
 if (d.cfg === 'pp') {
  x = C.posizionePiani(d.p, d.q); k.tipo = x.tipo; k.dist2 = C.ZERO;
  if (x.tipo === 'incidenti') { k.retta = x.retta; k.X = C.proiettaSuRetta([0, 0, 0], x.retta); var c = C.angoloPiani(d.p.n, d.q.n); k.ang = { gradi: c.gradi, c2: c.cos2 }; k.vera = [['Guarda lungo la retta comune: l’angolo in vera grandezza', x.retta.v]]; }
  if (x.tipo === 'paralleli') { k.piedi = [C.proiettaSuPiano([0, 0, 0], d.p)]; k.piedi.push(C.proiettaSuPiano(k.piedi[0], d.q)); k.dist2 = C.dist2(k.piedi[0], k.piedi[1]); k.vera = [['Guarda i piani di taglio', V(C.nucleo([d.p.n])[0])]]; }
 }
 if (d.cfg === 'Pr') { k.H = C.proiettaSuRetta(d.P, d.r); k.lam = C.div(C.dot(C.vsub(d.P, d.r.P), d.r.v), C.norm2(d.r.v)); k.dist2 = C.dist2(d.P, k.H); k.tipo = C.isZ(k.dist2) ? 'sulla retta' : 'fuori'; k.piedi = [d.P, k.H]; n = C.cross(C.vsub(d.P, d.r.P), d.r.v); k.vera = [['Guarda di fronte il piano di P e r', C.isNull(n) ? V(C.nucleo([d.r.v])[0]) : n], ['Guarda lungo r: la distanza in vera grandezza', d.r.v]]; }
 if (d.cfg === 'Pp') { k.H = C.proiettaSuPiano(d.P, d.p); k.lam = C.div(C.sub(d.p.d, C.dot(d.p.n, d.P)), C.norm2(d.p.n)); k.dist2 = C.dist2(d.P, k.H); k.tipo = C.isZ(k.dist2) ? 'sul piano' : 'fuori'; k.piedi = [d.P, k.H]; n = C.cross(d.p.n, V([0, 0, 1])); k.vera = [['Guarda il piano di taglio: la distanza in vera grandezza', C.isNull(n) ? V([1, 0, 0]) : n]]; }
 return k;
}
/* mezzo lato dello spazio: contiene punti dati, intersezione e piedi, se non sono troppo lontani */
function grandezza(d, k) {
 var A = [], m = 4, z = d.cfg; function vedi(p) { num(p).forEach(function (x) { m = Math.max(m, Math.abs(x)); }); }
 (d.punti || []).forEach(vedi); if (d.P && (z === 'Pr' || z === 'Pp')) vedi(d.P); if (d.r && z !== 'pp' && z !== 'Pp') vedi(d.r.forte ? d.r.P : d.r.P); if (z === 'rr') vedi(d.s.P);
 var base = m; [k.X, k.H].concat(k.piedi || []).forEach(function (p) { if (!p) return; var x = Math.max.apply(null, num(p).map(Math.abs)); if (x <= Math.max(3 * base, 13)) A.push(x); else k.lontano = true; });
 return S3.semilato(Math.max.apply(null, [m].concat(A)) * 0.98);
}

/* punto attorno a cui si disegnano le lastre: quello in comune o la proiezione, se sta nella figura */
function centroLastre(d, k, E) { var c = k.X ? num(k.X) : k.H ? num(k.H) : [0, 0, 0]; return Math.max.apply(null, c.map(Math.abs)) > E * 1.05 ? [0, 0, 0] : c; }
/* piani che i passaggi hanno trovato, con il punto attorno a cui si disegnano */
function piani(ric, d) { return ric.trovato ? [{ p: ric.trovato, c: COL.p, s: 'π', ce: num(d.P) }] : (ric.piani || []).map(function (p, i) { return { p: p, c: i ? COL.q : COL.p, s: 'π_' + (i + 1), ce: num(d.punti[1]) }; }); }
/* mezzo lato delle lastre: tutta la lastra resta nella figura */
function lato(E) { return E * 0.8; }

/* dove si disegna la normale di una lastra (e la maniglia che la sposta): l'angolo più lontano da punti, retta comune e altra normale */
function postoNormale(p, d, k, E, altre) {
 var T = S3._core.telaio(num(p.n), C.toNum(p.d), centroLastre(d, k, E)), l = lato(E) * 0.62, b = null, via = (altre || []).concat([k.X, k.H, d.P, d.r && d.r.P, d.r && C.vadd(d.r.P, d.r.v)].filter(Boolean).map(function (x) { return typeof x[0] === 'number' ? x : num(x); }));
 [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (z, i) { var x = S3.som(T.c, S3.som(S3.per(T.h, z[0] * l), S3.per(T.g, z[1] * l))), m = 1e9; via.forEach(function (y) { m = Math.min(m, S3.lun(S3.dif(x, y))); }); if (k.retta) { var u = S3.ver(num(k.retta.v)), w = S3.dif(x, num(k.retta.P)); m = Math.min(m, 1.3 * S3.lun(S3.vet(w, u))); } m -= i * 0.02 * E; if (!b || m > b.m) b = { m: m, x: x }; }); return b.x;
}

/* ---------------------------------------------------------------- figura: w = che cosa si vede oltre agli oggetti (numeri 0..1 per farlo crescere) */
function figura(d, k, w, E) {
 var O = [], z = d.cfg, ce = centroLastre(d, k, E), m = Math.max(0.7, E * 0.32), due = z === 'pp';
 function versore(v, l) { var x = num(v), n = S3.lun(x); return S3.per(x, Math.min(1, l / n)); }
 function piano(p, c, s, i) {
  O.push({ t: 'piano', n: num(p.n), d: C.toNum(p.d), c: c, s: s, centro: ce, r: lato(E) }); if (!w.nor) return;
  var fi = (d.norma || {})[i ? 'q' : 'p'], a = fi ? fi.a : (d.base || {})[i ? 'q' : 'p'] || postoNormale(p, d, k, E), h = S3.ver(S3.vet([0, 0, 1], num(p.n))); if (!S3.lun(h)) h = [1, 0, 0];
  O.push({ t: 'vettore', a: a, v: S3.per(fi ? fi.v : versore(p.n, m), w.nor), c: c, s: 'n' + (due ? '_' + (i + 1) : ''), id: 'n' + i }, { t: 'retto', o: a, u: S3.sca(S3.dif(ce, a), h) < 0 ? S3.per(h, -1) : h, w: num(p.n), c: c, l: E * 0.06 });
 }
 function retta(r, c, s) { O.push({ t: 'retta', p: num(r.P), v: num(r.v), c: c, s: s, ombra: w.ombra !== 0 }); if (w.dir) O.push({ t: 'punto', p: num(r.P), c: c, r: 5.5, id: 'P0' + s, s: w.nomi ? w.nomi + '_0' : null, piede: true }, { t: 'vettore', a: num(r.P), v: S3.per(num(r.v), w.dir), c: c, sp: 5.6, s: 'v' + (z === 'rr' ? '_' + s : ''), id: 'v' + s }); }
 if (d.p && (z === 'rp' || z === 'pp' || z === 'Pp') && w.p !== 0) piano(d.p, COL.p, due ? 'π_1' : 'π', 0); if (d.q && due && w.q !== 0) piano(d.q, COL.q, 'π_2', 1);
 if (d.r && (z === 'rr' || z === 'rp' || z === 'Pr') && w.r !== 0) retta(d.r, COL.r, 'r'); if (d.s && z === 'rr' && w.s !== 0) retta(d.s, COL.s, 's');
 if (d.P && (z === 'Pr' || z === 'Pp') && w.P !== 0) O.push({ t: 'punto', p: num(d.P), c: COL.P, s: 'P', piede: true, forte: true });
 (d.punti || []).forEach(function (q, i) { O.push({ t: 'punto', p: num(q), c: '#ffffff', s: 'ABC'.charAt(i), piede: true }); }); (d.segni || []).forEach(function (q) { O.push({ t: 'punto', p: q.p, c: q.c, s: q.s, r: 5.5, id: 'segno' + q.s, piede: true }); });
 if (w.lati && d.punti && d.punti.length === 2) O.push({ t: 'vettore', a: num(d.punti[1]), v: S3.per(S3.dif(num(d.punti[0]), num(d.punti[1])), w.lati), c: COL.r, s: 'v', id: 'lato0' });
 else (w.lati && d.punti || []).slice(1).forEach(function (q, i) { O.push({ t: 'vettore', a: num(d.punti[0]), v: S3.per(S3.dif(num(q), num(d.punti[0])), w.lati), c: i ? COL.s : COL.r, s: i ? 'v' : 'u', id: 'lato' + i }); });
 if (w.X && k.X && !due) O.push({ t: 'punto', p: num(k.X), c: COL.X, s: 'X', forte: true, anello: z === 'rp' ? num(d.p.n) : null });
 if (w.X && k.retta) O.push({ t: 'retta', p: num(k.retta.P), v: num(k.retta.v), c: COL.P, s: 'r', sp: 5 });
 if (w.ang && k.ang && k.X) {
  var a = null, b, o = num(k.X), rA = Math.min(E * 0.32, 2.2);
  if (z === 'rr') { a = num(d.r.v); b = num(d.s.v); } if (z === 'rp' && !C.isNull(k.om)) { a = num(d.r.v); b = num(k.om); if (a[2] < 0) { a = S3.per(a, -1); b = S3.per(b, -1); } O.push({ t: 'segmento', a: o, b: S3.som(o, S3.per(S3.ver(b), E * 0.62)), c: COL.H, tr: true, sp: 2.6 }); } if (due) { var v = num(k.retta.v); a = S3.vet(num(d.p.n), v); b = S3.vet(num(d.q.n), v); [[a, COL.p], [b, COL.q]].forEach(function (x) { O.push({ t: 'segmento', a: S3.dif(o, S3.per(S3.ver(x[0]), E * 0.55)), b: S3.som(o, S3.per(S3.ver(x[0]), E * 0.55)), c: x[1], sp: 3 }); }); }
  if (a) { if (S3.sca(a, b) < 0) b = S3.per(b, -1); if (Math.abs(k.ang.gradi - 90) < 1e-9) O.push({ t: 'retto', o: o, u: a, w: b, c: COL.H, l: E * 0.1 }); O.push({ t: 'angolo', o: o, u: a, w: b, r: rA, c: COL.H, s: angTesto(k.ang.c2 || C.sub(1, k.ang.s2), k.ang.gradi).replace('≈ ', '') }); }
  else O.push({ t: 'retto', o: o, u: num(d.r.v), w: num(C.nucleo([d.p.n])[0]), c: COL.H, l: E * 0.1 });
 }
 if (w.seg && k.piedi) { var x = num(k.piedi[0]), y = S3.tra(x, num(k.piedi[1]), w.seg), da = z === 'Pr' || z === 'Pp' ? null : COL.X; O.push({ t: 'segmento', a: x, b: y, c: COL.H, sp: 3.6, s: w.seg === 1 && w.dist && !C.isZ(k.dist2) ? B.misura('d', k.dist2) : null, id: 'dist' }); if (w.seg === 1) { O.push({ t: 'punto', p: y, c: COL.H, s: da ? null : z === 'Pr' ? 'R' : 'H', r: 6 }); if (da) O.push({ t: 'punto', p: x, c: COL.H, r: 6 }); if (!C.isZ(k.dist2)) { var g1 = S3.dif(x, y), h1 = z === 'Pr' || z === 'rr' ? num(d.r.v) : S3.vet(num((z === 'pp' ? d.q : d.p).n), S3.lun(S3.vet(num((z === 'pp' ? d.q : d.p).n), [0, 0, 1])) > 1e-9 ? [0, 0, 1] : [1, 0, 0]); O.push({ t: 'retto', o: y, u: h1, w: g1, c: COL.H, l: Math.min(E * 0.08, S3.lun(g1) * 0.5) }); if (z === 'rr' && k.tipo === 'sghembe') O.push({ t: 'retto', o: x, u: num(d.r.v), w: S3.per(g1, -1), c: COL.H, l: Math.min(E * 0.08, S3.lun(g1) * 0.5) }); } } }
 if (d.T !== undefined && d.T !== null && z === 'Pr') { var T = num(C.vadd(d.r.P, C.vscale(d.T, d.r.v))); O.push({ t: 'segmento', a: T, b: num(d.P), c: '#ffffff', sp: 2.4, id: 'T' }, { t: 'punto', p: T, c: '#ffffff', r: 6.5, s: 'T', piede: false, id: 'T' }); }
 return O;
}
var TUTTO = { rr: { X: 1, ang: 1, seg: 1, dist: 1, dir: 1 }, rp: { X: 1, ang: 1, seg: 1, dist: 1, dir: 1, nor: 1 }, pp: { X: 1, ang: 1, seg: 1, dist: 1, nor: 1 }, Pr: { seg: 1, dist: 1, dir: 1 }, Pp: { seg: 1, dist: 1, nor: 1 } };

/* ---------------------------------------------------------------- ricette: [{t, r, chiedi, vedi, guarda}] con i numeri veri */
var CALC = [
 ['rr', 'Due rette', [['rr', 'posizione reciproca'], ['angrr', 'angolo']]], ['rp', 'Retta e piano', [['rp', 'intersezione'], ['angrp', 'angolo']]], ['pp', 'Due piani', [['pp', 'retta comune'], ['angpp', 'angolo']]],
 ['Pr', 'Punto e retta', [['projr', 'proiezione e distanza'], ['pianopr', 'piano che li contiene'], ['pianoort', 'piano per P ortogonale a r']]], ['Pp', 'Punto e piano', [['projp', 'proiezione e distanza']]], ['Pp', 'Equazioni', [['piano3', 'piano per tre punti']]], ['Pr', 'Equazioni', [['cart', 'retta per due punti: parametriche e cartesiane']]]
];
function confDi(calc) { var c = ''; CALC.forEach(function (g) { g[2].forEach(function (x) { if (x[0] === calc) c = g[0]; }); }); return c; }
var NOMI = ['x', 'y', 'z'], pr = B.par;
/* radice nel denominatore: 7 se il quadrato è perfetto, altrimenti √74 */
function rq(q) { return /√/.test(rad(q)) ? B.radice(q) : rad(q); }
function quadrati(v) { return v.map(function (x) { return pr(x) + '²'; }).join(' + '); }
function normaRiga(n, v) { return '‖' + n + '‖ = √(' + quadrati(v) + ') = ' + rad(C.norm2(v)); }
/* n·(P + tv) = d scritto per esteso: 8(2 + λ) − (3 − 2λ) + 3(5 − 7λ) = 4 */
function sostituita(p, r, t) {
 var s = ''; p.n.forEach(function (c, i) { if (C.isZ(c)) return; var a = C.abs(c), neg = C.sgn(c) < 0, d = B.lin(r.P[i], r.v[i], t), solo = !/ /.test(d); s += (neg ? (s ? ' − ' : '−') : s ? ' + ' : '') + (C.eq(a, C.ONE) ? (solo && !/^−/.test(d) ? d : '(' + d + ')') : fq(a) + '(' + d + ')'); }); return s + ' = ' + fq(p.d) + (s.indexOf(t) < 0 ? ' (' + t + ' non compare)' : '');
}
function passoCoseno(R, che, nomi, a, b, seno) {
 var d = C.dot(a, b), c2 = C.cos2(a, b), f = seno ? 'sin θ' : 'cos θ', A = seno ? C.angoloRettaPiano(a, b) : C.angoloRette(a, b), no = seno ? C.angoloNotevole(C.sub(1, c2), 1) : C.angoloNotevole(c2, 1);
 R.push({ t: che, r: '⟨' + nomi[0] + ', ' + nomi[1] + '⟩ = ' + B.esteso(a, b) + ' = <b>' + fraz(d) + '</b>' + (C.isZ(d) ? '' : C.sgn(d) < 0 ? ': si prende il valore assoluto' : ''), chiedi: { forma: 'numero', att: d, etichetta: '⟨' + nomi[0] + ', ' + nomi[1] + '⟩' }, vedi: { nor: 1, dir: 1 } });
 R.push({ t: 'Norme', r: normaRiga(nomi[0], a) + '<br>' + normaRiga(nomi[1], b), chiedi: { forma: 'radicale', att: { sq: C.mul(C.norm2(a), C.norm2(b)) }, etichetta: '‖' + nomi[0] + '‖·‖' + nomi[1] + '‖' } });
 R.push({ t: (seno ? 'Seno' : 'Coseno') + ', con il valore assoluto', r: f + ' = ' + B.sopra('|⟨' + nomi[0] + ', ' + nomi[1] + '⟩|', '‖' + nomi[0] + '‖‖' + nomi[1] + '‖') + ' = ' + B.sopra(fq(C.abs(d)), rq(C.norm2(a)) + ' · ' + rq(C.norm2(b))) + ' = <b>' + rad(c2) + '</b>', chiedi: { forma: 'radicale', att: { sq: c2 }, etichetta: f } });
 R.push({ t: 'Angolo (tra 0° e 90°)', r: 'θ = ' + (seno ? 'arcsin' : 'arccos') + '(' + rad(c2) + ') <b>' + (no !== null ? '= ' + no + '°' : '≈ ' + gradi(A.gradi)) + '</b>', chiedi: no !== null ? { forma: 'numero', att: C.Q(no), etichetta: 'θ in gradi' } : null, vedi: { X: 1, ang: 1 }, vera: true });
}
function ricetta(calc, d) {
 var R = [], k = rapporto(d), r = d.r, s = d.s, p = d.p, q = d.q, P = d.P, w, x, i, j, h, n, lam;
 if (calc === 'rr') {
  var pro = C.proporzionali(r.v, s.v);
  R.push({ t: 'I direttori sono proporzionali?', r: 'v<sub>r</sub> = ' + fvh(r.v) + ', v<sub>s</sub> = ' + fvh(s.v) + ': ' + (pro ? '<b>sì</b>, quindi parallele o coincidenti' : '<b>no</b>, quindi incidenti o sghembe'), vedi: { dir: 1 } });
  if (pro) { w = C.vsub(s.P, r.P); R.push({ t: 'Un punto di s sta su r?', r: 'Q − P = ' + fvh(s.P) + ' − ' + fvh(r.P) + ' = ' + fvh(w) + ': ' + (C.proporzionali(w, r.v) ? 'è un multiplo del direttore, quindi le rette sono <b>coincidenti</b>' : 'non è un multiplo del direttore, quindi le rette sono <b>parallele</b>') }); if (k.tipo === 'parallele') R.push({ t: 'In più: distanza da un punto di s a r', r: 'd = <b>' + rad(k.dist2) + '</b> (si proietta Q su r)', chiedi: { forma: 'radicale', att: { sq: k.dist2 }, etichetta: 'd' }, vedi: { seg: 1, dist: 1 }, vera: true }); return R; }
  R.push({ t: 'Uguaglia le coordinate, con due parametri diversi', r: NOMI.map(function (e, i) { var senza = C.isZ(r.v[i]) && C.isZ(s.v[i]); return B.lin(r.P[i], r.v[i], 'λ') + ' = ' + B.lin(s.P[i], s.v[i], 'μ') + (senza ? C.eq(r.P[i], s.P[i]) ? ' (sempre vera)' : ' (mai vera)' : ''); }).join('<br>') });
  for (i = 0; i < 2; i++) for (j = i + 1; j < 3; j++) if (!n && !C.isZ(C.sub(C.mul(r.v[i], s.v[j]), C.mul(r.v[j], s.v[i])))) n = [i, j, 3 - i - j];
  x = C.risolvi([[r.v[n[0]], C.neg(s.v[n[0]])], [r.v[n[1]], C.neg(s.v[n[1]])]], [C.sub(s.P[n[0]], r.P[n[0]]), C.sub(s.P[n[1]], r.P[n[1]])]).x0; h = n[2];
  R.push({ t: 'Risolvi le equazioni di ' + NOMI[n[0]] + ' e di ' + NOMI[n[1]], r: 'λ = <b>' + fraz(x[0]) + '</b>, μ = <b>' + fraz(x[1]) + '</b>', chiedi: { forma: 'numero', att: x[0], etichetta: 'λ' } });
  var a1 = C.add(r.P[h], C.mul(x[0], r.v[h])), a2 = C.add(s.P[h], C.mul(x[1], s.v[h])), si = C.eq(a1, a2);
  R.push({ t: 'Controlla l’equazione rimasta, quella di ' + NOMI[h], r: 'a sinistra ' + fraz(a1) + ', a destra ' + fraz(a2) + ': ' + (si ? 'torna. Le rette sono <b>incidenti</b> in ' + fvh(k.X) : 'non torna. Nessun punto in comune e direttori non proporzionali: rette <b>sghembe</b>'), chiedi: si ? { forma: 'vettore', att: k.X, etichetta: 'X' } : null, vedi: { X: 1 } });
  if (!si) { n = C.cross(r.v, s.v); w = C.vsub(s.P, r.P); R.push({ t: 'In più: distanza tra le due rette', r: 'n = v<sub>r</sub> × v<sub>s</sub> = ' + fvh(n) + ', d = ' + B.sopra('|⟨Q − P, n⟩|', '‖n‖') + ' = ' + B.sopra(fq(C.abs(C.dot(w, n))), rq(C.norm2(n))) + ' = <b>' + rad(k.dist2) + '</b>', chiedi: { forma: 'radicale', att: { sq: k.dist2 }, etichetta: 'd' }, vedi: { seg: 1, dist: 1 }, vera: true }); }
 }
 if (calc === 'angrr') passoCoseno(R, 'Prodotto scalare dei direttori', ['v_r', 'v_s'], r.v, s.v);
 if (calc === 'angpp') passoCoseno(R, 'Prodotto scalare delle normali', ['n_1', 'n_2'], p.n, q.n);
 if (calc === 'angrp') passoCoseno(R, 'Prodotto scalare tra direttore e normale', ['v', 'n'], r.v, p.n, true);
 if (calc === 'rp') {
  var nP = C.dot(p.n, r.P), nv = C.dot(p.n, r.v);
  R.push({ t: 'Scrivi la retta in forma parametrica', r: param(r, 'λ').join(', '), vedi: { dir: 1 } });
  R.push({ t: 'Sostituisci x, y, z nell’equazione del piano', r: sostituita(p, r, 'λ') });
  R.push({ t: 'Raccogli: il coefficiente di λ è ⟨n, v⟩', r: (C.isZ(nv) ? fq(nP) + ' + 0λ' : B.lin(nP, nv, 'λ')) + ' = ' + fq(p.d) + (C.isZ(nv) ? ': <b>λ sparisce</b>, la retta è parallela al piano o contenuta' : ''), chiedi: { forma: 'numero', att: nv, etichetta: 'coefficiente di λ' }, vedi: { nor: 1 } });
  if (C.isZ(nv)) { R.push({ t: 'Che cosa resta?', r: fq(nP) + ' = ' + fq(p.d) + (C.eq(nP, p.d) ? ' è sempre vera: la retta è <b>contenuta</b> nel piano' : ' è falsa: la retta è <b>parallela</b> al piano e non lo tocca').replace('= ', '= ') }); if (k.tipo === 'parallela') R.push({ t: 'In più: distanza', r: 'd = ' + B.sopra('|' + fq(nP) + ' − ' + pr(p.d) + '|', rq(C.norm2(p.n))) + ' = <b>' + rad(k.dist2) + '</b>', chiedi: { forma: 'radicale', att: { sq: k.dist2 }, etichetta: 'd' }, vedi: { seg: 1, dist: 1 }, vera: true }); return R; }
  R.push({ t: 'Ricava λ', r: 'λ = ' + B.sopra(fq(p.d) + ' − ' + pr(nP), fq(nv)) + ' = <b>' + fraz(k.lam) + '</b>', chiedi: { forma: 'numero', att: k.lam, etichetta: 'λ' } });
  R.push({ t: 'Rimetti λ nelle parametriche', r: 'X = ' + fvh(r.P) + ' + ' + (C.sgn(k.lam) < 0 ? '(' + fraz(k.lam) + ')' : fraz(k.lam)) + fvh(r.v) + ' = <b>' + fvh(k.X) + '</b>', chiedi: { forma: 'vettore', att: k.X, etichetta: 'X' }, vedi: { X: 1 } });
  R.push({ t: 'Controllo: X soddisfa l’equazione del piano', r: B.esteso(p.n, k.X) + ' = ' + fraz(C.dot(p.n, k.X)) + ' ✓' });
 }
 if (calc === 'pp') {
  R.push({ t: 'Le normali sono proporzionali?', r: 'n₁ = ' + fvh(p.n) + ', n₂ = ' + fvh(q.n) + ': ' + (k.tipo === 'incidenti' ? '<b>no</b>, quindi i piani si tagliano in una retta' : '<b>sì</b>'), vedi: { nor: 1 } });
  if (k.tipo !== 'incidenti') { R.push({ t: 'Confronta i termini noti', r: k.tipo === 'coincidenti' ? 'Anche i termini noti sono nello stesso rapporto: i piani sono <b>coincidenti</b>' : 'I termini noti non sono nello stesso rapporto: i piani sono <b>paralleli</b>, a distanza ' + rad(k.dist2), vedi: { seg: 1, dist: 1 } }); return R; }
  n = C.cross(p.n, q.n); x = C.primitivo(n); R.push({ t: 'Direttore della retta: è ortogonale a tutte e due le normali', r: 'n₁ × n₂ = ' + fvh(n) + (C.veq(n, x) ? '' : ', cioè la direzione <b>' + fvh(x) + '</b>'), chiedi: { forma: 'direzione', att: n, etichetta: 'direttore' } });
  for (i = 2; i >= 0; i--) if (!C.isZ(n[i])) break; j = [0, 1, 2].filter(function (e) { return e !== i; }); w = C.risolvi([[p.n[j[0]], p.n[j[1]]], [q.n[j[0]], q.n[j[1]]]], [p.d, q.d]).x0; h = [C.ZERO, C.ZERO, C.ZERO]; h[j[0]] = w[0]; h[j[1]] = w[1];
  R.push({ t: 'Un punto: metti ' + NOMI[i] + ' = 0 e risolvi le due equazioni', r: NOMI[j[0]] + ' = ' + fraz(w[0]) + ', ' + NOMI[j[1]] + ' = ' + fraz(w[1]) + ', cioè il punto <b>' + fvh(h) + '</b>', chiedi: { forma: 'vettore', att: h, etichetta: 'punto' } });
  R.push({ t: 'Controllo: il punto sta in tutti e due i piani', r: B.esteso(p.n, h) + ' = ' + fraz(p.d) + ' ✓<br>' + B.esteso(q.n, h) + ' = ' + fraz(q.d) + ' ✓' });
  R.push({ t: 'Retta comune', r: 'r: ' + vettoriale({ P: h, v: x }, 'λ') + '<br>cioè ' + param({ P: h, v: x }, 'λ').join(', '), vedi: { X: 1 } });
 }
 if (calc === 'projr') {
  if (d.cart) R.push({ t: 'Un punto e il direttore della retta', r: d.cart, chiedi: { forma: 'direzione', att: r.v, etichetta: 'v' }, vedi: { dir: 1 } }); else R[0] = null;
  w = C.vsub(P, r.P); var wv = C.dot(w, r.v), vv = C.norm2(r.v);
  if (!C.isNull(r.P)) R.push({ t: 'Vettore dal punto P₀ della retta a P', r: 'P − P₀ = ' + fvh(P) + ' − ' + fvh(r.P) + ' = <b>' + fvh(w) + '</b>', chiedi: { forma: 'vettore', att: w, etichetta: 'P − P₀' }, vedi: { dir: 1 } }); else if (!d.cart) R.push({ t: 'La retta passa per l’origine: P₀ = 0', r: 'Si proietta direttamente P = ' + fvh(P) + ' sul direttore v = ' + fvh(r.v), vedi: { dir: 1 } });
  h = C.isNull(r.P) ? 'P' : 'P − P₀'; R.push({ t: 'Prodotti scalari con il direttore', r: '⟨' + h + ', v⟩ = ' + B.esteso(w, r.v) + ' = <b>' + fraz(wv) + '</b><br>⟨v, v⟩ = ' + quadrati(r.v) + ' = <b>' + fraz(vv) + '</b>', chiedi: { forma: 'numero', att: wv, etichetta: '⟨' + h + ', v⟩' } });
  R.push({ t: 'Coefficiente', r: 'λ = ' + B.sopra(fq(wv), fq(vv)) + (k.lam.d.toString() === C.Q(vv).n.toString() ? '' : ' = <b>' + fraz(k.lam) + '</b>'), chiedi: { forma: 'numero', att: k.lam, etichetta: 'λ' } });
  R.push({ t: 'Proiezione: R = P₀ + λv', r: 'R = ' + (C.isNull(r.P) ? '' : fvh(r.P) + ' + ') + pr2(k.lam) + fvh(r.v) + ' = <b>' + fvh(k.H) + '</b>', chiedi: { forma: 'vettore', att: k.H, etichetta: 'R' }, vedi: { seg: 1 } });
  x = C.vsub(P, k.H); R.push({ t: 'Controllo e distanza', r: 'P − R = ' + fvh(x) + ', ⟨P − R, v⟩ = ' + B.esteso(x, r.v) + ' = 0 ✓<br>distanza ‖P − R‖ = <b>' + rad(k.dist2) + '</b>', chiedi: { forma: 'radicale', att: { sq: k.dist2 }, etichetta: 'distanza' }, vedi: { dist: 1 }, vera: true });
  R = R.filter(Boolean);
 }
 if (calc === 'projp') {
  var val = C.dot(p.n, P), sc = C.sub(val, p.d), nn = C.norm2(p.n);
  R.push({ t: 'Normale del piano e valore di ax + by + cz in P', r: 'n = ' + fvh(p.n) + ', ⟨n, P⟩ = ' + B.esteso(p.n, P) + ' = <b>' + fraz(val) + '</b>', chiedi: { forma: 'numero', att: val, etichetta: '⟨n, P⟩' }, vedi: { nor: 1 } });
  R.push({ t: 'Quanto manca per stare sul piano', r: '⟨n, P⟩ − d = ' + fq(val) + ' − ' + pr(p.d) + ' = <b>' + fraz(sc) + '</b>' + (C.isZ(sc) ? ': P è già sul piano' : ''), chiedi: { forma: 'numero', att: sc, etichetta: '⟨n, P⟩ − d' } });
  R.push({ t: 'Ci si sposta lungo la normale', r: 'λ = ' + B.sopra(fq(sc), '‖n‖²') + ' = ' + B.sopra(fq(sc), fq(nn)) + (C.Q(C.div(sc, nn)).d.toString() === nn.n.toString() ? '' : ' = <b>' + fraz(C.div(sc, nn)) + '</b>') + ', H = P − λn', chiedi: { forma: 'numero', att: C.div(sc, nn), etichetta: 'λ' } });
  lam = C.div(sc, nn); R.push({ t: 'Proiezione', r: 'H = ' + fvh(P) + ' − ' + pr2(lam) + fvh(p.n) + ' = <b>' + fvh(k.H) + '</b>', chiedi: { forma: 'vettore', att: k.H, etichetta: 'H' }, vedi: { seg: 1 } });
  R.push({ t: 'Distanza', r: 'd = ' + B.sopra('|⟨n, P⟩ − d|', '‖n‖') + ' = ' + B.sopra(fq(C.abs(sc)), rq(nn)) + ' = <b>' + rad(k.dist2) + '</b> ≈ ' + L.num(Math.sqrt(C.toNum(k.dist2)), 3), chiedi: { forma: 'radicale', att: { sq: k.dist2 }, etichetta: 'distanza' }, vedi: { dist: 1 }, vera: true });
 }
 if (calc === 'piano3') {
  var Q3 = d.punti, u = C.vsub(Q3[1], Q3[0]), v = C.vsub(Q3[2], Q3[0]); n = C.cross(u, v); x = C.normalizzaPiano(C.pianoPerPuntoNormale(Q3[0], n));
  R.push({ t: 'Due direzioni nel piano', r: 'u = B − A = ' + fvh(u) + '<br>v = C − A = ' + fvh(v), chiedi: { forma: 'vettore', att: u, etichetta: 'B − A' }, vedi: { lati: 1 } });
  R.push({ t: 'Normale: prodotto vettoriale', r: 'n = u × v = <b>' + fvh(n) + '</b>' + (C.proporzionali(n, x.n) && !C.veq(n, x.n) ? ', proporzionale a ' + fvh(x.n) : ''), chiedi: { forma: 'direzione', att: n, etichetta: 'n' } });
  R.push({ t: 'Termine noto: si sostituisce A', r: '⟨' + fv(x.n) + ', A⟩ = ' + B.esteso(x.n, Q3[0]) + ' = <b>' + fraz(x.d) + '</b>, quindi π: <b>' + C.strPiano(x) + '</b>', chiedi: { forma: 'piano', att: x, etichetta: 'π' }, vedi: { p: 1, nor: 1 } });
  R.push({ t: 'Controllo con B e C', r: 'B: ' + B.esteso(x.n, Q3[1]) + ' = ' + fraz(x.d) + ' ✓<br>C: ' + B.esteso(x.n, Q3[2]) + ' = ' + fraz(x.d) + ' ✓' });
 }
 if (calc === 'pianopr') {
  w = C.vsub(P, r.P); n = C.cross(r.v, w); if (C.isNull(n)) return [{ t: 'P sta sulla retta', r: 'I piani che contengono la retta sono infiniti: serve un punto fuori.' }]; x = C.normalizzaPiano(C.pianoPerPuntoNormale(P, n));
  R.push({ t: 'Due direzioni nel piano: il direttore e P − P₀', r: (d.cart ? d.cart + '<br>' : '') + 'v = ' + fvh(r.v) + '<br>P − P₀ = ' + fvh(P) + ' − ' + fvh(r.P) + ' = ' + fvh(w), chiedi: { forma: 'direzione', att: r.v, etichetta: 'v' }, vedi: { dir: 1 } });
  R.push({ t: 'Normale: prodotto vettoriale', r: 'n = v × (P − P₀) = <b>' + fvh(n) + '</b>' + (C.veq(n, x.n) ? '' : ', proporzionale a ' + fvh(x.n)), chiedi: { forma: 'direzione', att: n, etichetta: 'n' } });
  R.push({ t: 'Termine noto: si sostituisce P', r: B.esteso(x.n, P) + ' = <b>' + fraz(x.d) + '</b>, quindi π: <b>' + C.strPiano(x) + '</b>', chiedi: { forma: 'piano', att: x, etichetta: 'π' }, vedi: { trovato: 1 } });
  R.push({ t: 'Controllo con il punto P₀ della retta', r: B.esteso(x.n, r.P) + ' = ' + fraz(C.dot(x.n, r.P)) + ' ✓' }); R.trovato = x;
 }
 if (calc === 'pianoort') {
  x = C.pianoPerPuntoNormale(P, r.v);
  R.push({ t: 'La normale del piano è il direttore della retta', r: 'n = ' + fvh(r.v), chiedi: { forma: 'direzione', att: r.v, etichetta: 'n' }, vedi: { dir: 1 } });
  R.push({ t: 'Termine noto: si sostituisce P', r: 'd = ⟨n, P⟩ = ' + B.esteso(r.v, P) + ' = <b>' + fraz(x.d) + '</b>', chiedi: { forma: 'numero', att: x.d, etichetta: 'd' } });
  R.push({ t: 'Piano', r: 'π: <b>' + B.equazione(x.n, x.d) + '</b>', chiedi: { forma: 'piano', att: x, etichetta: 'π' }, vedi: { trovato: 1 } }); R.trovato = x;
 }
 if (calc === 'cart') {
  var A = d.punti[0], D = d.punti[1], vv1 = C.vsub(A, D), pv; r = { P: D, v: vv1 }; for (pv = 0; pv < 3; pv++) if (!C.isZ(vv1[pv])) break; var al = [0, 1, 2].filter(function (e) { return e !== pv; });
  R.push({ t: 'Direttore: differenza dei due punti', r: 'v = A − B = ' + fvh(A) + ' − ' + fvh(D) + ' = <b>' + fvh(vv1) + '</b>', chiedi: { forma: 'direzione', att: vv1, etichetta: 'v' }, vedi: { lati: 1 } });
  R.push({ t: 'Equazioni parametriche, partendo da B', r: param(r, 'λ').join('<br>'), vedi: { r: 1 } });
  var eq = al.map(function (e) { var n = [C.ZERO, C.ZERO, C.ZERO]; n[pv] = vv1[e]; n[e] = C.neg(vv1[pv]); return C.piano(n, C.dot(n, D)); });
  R.push({ t: 'Elimina λ: ricavalo da ' + NOMI[pv] + ' e sostituiscilo nelle altre due', r: eq.map(function (e, i) { var c = C.strPiano(e); return 'con ' + NOMI[pv] + ' e ' + NOMI[al[i]] + ': <b>' + c + '</b>'; }).join('<br>'), chiedi: { forma: 'retta', att: C.retta(r.P, r.v), etichetta: 'cartesiane' }, vedi: { duepiani: 1 } });
  R.push({ t: 'Controllo con A', r: eq.map(function (e) { var c = C.normalizzaPiano(e); return B.esteso(c.n, A) + ' = ' + fraz(c.d) + ' ✓'; }).join('<br>') }); R.piani = eq;
 }
 return R;
}
function pr2(x) { return C.sgn(x) < 0 ? '(' + fraz(x) + ')' : C.eq(x, C.ONE) ? '' : fraz(x); }

/* ---------------------------------------------------------------- esercizi delle schede e del compitino */
var xy2z = 'x = y = 2z: con z = 1 si ha x = y = 2, quindi v = <b>(2, 2, 1)</b>; la retta passa per l’origine.';
var ESERCIZI = [
 { id: 'S3.3c', gr: 'Scheda sett. 3', nome: 'es. 3a–c · retta per (7, 4, 6) e (1, 2, 3)', calc: 'cart', punti: [['7', '4', '6'], ['1', '2', '3']], testo: 'D è la retta per A = (7, 4, 6) e B = (1, 2, 3): equazioni parametriche e cartesiane.' },
 { id: 'S3.3d', gr: 'Scheda sett. 3', nome: 'es. 3d · D è parallela alla retta per (3, −1, 7) e (1, 3, 1)?', calc: 'rr', r: R0('2p', ['1', '2', '3'], ['7', '4', '6']), s: R0('2p', ['1', '3', '1'], ['3', '-1', '7']), testo: 'r = D è la retta per (1, 2, 3) e (7, 4, 6); s passa per (1, 3, 1) e (3, −1, 7). Sono parallele?' },
 { id: 'S3.3e', gr: 'Scheda sett. 3', nome: 'es. 3e · D e la retta per (−1, 8, −2) e (7, 12, −4)', calc: 'rr', r: R0('2p', ['1', '2', '3'], ['7', '4', '6']), s: R0('2p', ['-1', '8', '-2'], ['7', '12', '-4']), testo: 'r = D è la retta per (1, 2, 3) e (7, 4, 6); s passa per (−1, 8, −2) e (7, 12, −4). Sono parallele?' },
 { id: 'S3.4', gr: 'Scheda sett. 3', nome: 'es. 4 · piano per (1, 2, 3) e la retta 2x = y = 4z', calc: 'pianopr', r: R0('pd', ['0', '0', '0'], ['2', '4', '1']), P: ['1', '2', '3'], cart: '2x = y = 4z: con z = 1 si ha x = 2, y = 4; la retta passa per l’origine.', testo: 'Piano che contiene P = (1, 2, 3) e la retta r: 2x = y = 4z.' },
 { id: 'S4.1c', gr: 'Scheda sett. 4', nome: 'es. 1c · angolo tra due rette', calc: 'angrr', r: R0('2p', ['1', '2', '3'], ['2', '-4', '3']), s: R0('2p', ['1', '2', '3'], ['0', '3', '3']), testo: 'p = (1, 2, 3), q = (2, −4, 3), r = (0, 3, 3): angolo tra la retta per p e q e la retta per p e r.' },
 { id: 'S4.1e', gr: 'Scheda sett. 4', nome: 'es. 1e · piano per q ortogonale alla retta Oq', calc: 'pianoort', r: R0('pd', ['0', '0', '0'], ['2', '-4', '3']), P: ['2', '-4', '3'], testo: 'Piano per P = q = (2, −4, 3) ortogonale alla retta r per O e q.' },
 { id: 'S4.2a', gr: 'Scheda sett. 4', nome: 'es. 2a · angolo tra i piani A e B', calc: 'angpp', p: P0('eq', '2x + y + 6z = -8'), q: P0('eq', '2x + 3y - z = -1'), testo: 'Angolo tra A: 2x + y + 6z + 8 = 0 (π₁) e B: 2x + 3y − z + 1 = 0 (π₂).' },
 { id: 'S4.2b', gr: 'Scheda sett. 4', nome: 'es. 2b · angolo tra il piano B e la retta C', calc: 'angrp', p: P0('eq', '2x + 3y - z = -1'), r: R0('pd', ['0', '5/3', '3'], ['3', '-2', '6']), testo: 'Piano B: 2x + 3y − z + 1 = 0 e retta C: 4x + 3y − z = 2, −2x + z = 3, che ha direttore (3, −2, 6).' },
 { id: 'S4.3', gr: 'Scheda sett. 4', nome: 'es. 3 · retta per (2, 3, 5), (3, 1, −2) e piano 8x − y + 3z = 4', calc: 'rp', r: R0('2p', ['2', '3', '5'], ['3', '1', '-2']), p: P0('eq', '8x - y + 3z = 4'), testo: 'La retta per (2, 3, 5) e (3, 1, −2) è contenuta nel piano 8x − y + 3z − 4 = 0? Se no, lo interseca? In che punto?' },
 { id: 'S4.4a', gr: 'Scheda sett. 4', nome: 'es. 4a–b · proiezione di (1, 2, 3) su 2x + 3y + 4z = 0', calc: 'projp', p: P0('eq', '2x + 3y + 4z = 0'), P: ['1', '2', '3'], testo: 'Proiezione ortogonale di P = (1, 2, 3) sul piano 2x + 3y + 4z = 0 e distanza.' },
 { id: 'C2', gr: 'Esercizi di controllo (p. 37)', nome: 'es. 2 · angolo tra direttore (1, 1, 1) e x + y + z = 2', calc: 'angrp', r: R0('pd', ['0', '0', '0'], ['1', '1', '1']), p: P0('eq', 'x + y + z = 2'), testo: 'Angolo tra la retta di direttore (1, 1, 1) e il piano x + y + z = 2.' },
 { id: 'C5', gr: 'Esercizi di controllo (p. 37)', nome: 'es. 5 · sistema x + y + z = 3, x − y + z = 1', calc: 'pp', p: P0('eq', 'x + y + z = 3'), q: P0('eq', 'x - y + z = 1'), testo: 'Sistema x + y + z = 3, 2x + 2y + 2z = 6, x − y + z = 1: la seconda equazione è il doppio della prima, quindi restano due piani. Qual è la retta comune?' },
 { id: 'ex-P1-20260218v1', gr: 'Compitino 18/02/2026, domanda 3', nome: 'versione 1 · P = (2, 0, 1)', calc: 'projr', r: R0('cart', 'x - y = 0', 'x - 2z = 0'), P: ['2', '0', '1'], cart: xy2z, testo: 'Proiezione ortogonale R del punto P = (2, 0, 1) sulla retta x = y = 2z.' },
 { id: 'ex-P1-20260218v2', gr: 'Compitino 18/02/2026, domanda 3', nome: 'versione 2 · P = (2, 0, 2)', calc: 'projr', r: R0('cart', 'x - y = 0', 'x - 2z = 0'), P: ['2', '0', '2'], cart: xy2z, testo: 'Proiezione ortogonale R del punto P = (2, 0, 2) sulla retta x = y = 2z.' },
 { id: 'ex-P1-20260218v3', gr: 'Compitino 18/02/2026, domanda 3', nome: 'versione 3 · P = (2, 0, −1)', calc: 'projr', r: R0('cart', 'x - y = 0', 'x - 2z = 0'), P: ['2', '0', '-1'], cart: xy2z, testo: 'Proiezione ortogonale R del punto P = (2, 0, −1) sulla retta x = y = 2z.' },
 { id: 'Q1', gr: 'Domande brevi', nome: '1 · (t, t, t) e (1, t, 1)', calc: 'rr', r: R0('pd', ['0', '0', '0'], ['1', '1', '1']), s: R0('pd', ['1', '0', '1'], ['0', '1', '0']), testo: 'Posizione delle rette r: (t, t, t) e s: (1, t, 1).' },
 { id: 'Q3', gr: 'Domande brevi', nome: '3 · piano 2x − y + z = 5 e retta (1, 0, 0) + t(1, 3, 1)', calc: 'rp', r: R0('pd', ['1', '0', '0'], ['1', '3', '1']), p: P0('eq', '2x - y + z = 5'), testo: 'Posizione della retta (1, 0, 0) + t(1, 3, 1) rispetto al piano 2x − y + z = 5.' },
 { id: 'Q4', gr: 'Domande brevi', nome: '4 · distanza di (1, 1, 1) da x + 2y + 2z = 2', calc: 'projp', p: P0('eq', 'x + 2y + 2z = 2'), P: ['1', '1', '1'], testo: 'Distanza del punto P = (1, 1, 1) dal piano x + 2y + 2z = 2.' },
 { id: 'Q9', gr: 'Domande brevi', nome: '9 · (t, 0, 0) e (0, 1, t)', calc: 'rr', r: R0('pd', ['0', '0', '0'], ['1', '0', '0']), s: R0('pd', ['0', '1', '0'], ['0', '0', '1']), testo: 'Posizione delle rette r: (t, 0, 0) e s: (0, 1, t), e distanza.' }
];
function esercizio(id) { return ESERCIZI.filter(function (e) { return e.id === id || 'b3-' + e.id === id; })[0]; }
/* dati esatti di un esercizio, pronti per ricetta() */
function datiDi(e) { return { cfg: confDi(e.calc), r: e.r ? valuta(e.r).r : null, s: e.s ? valuta(e.s).r : null, p: e.p ? valuta(e.p).p : null, q: e.q ? valuta(e.q).p : null, P: e.P ? V(e.P) : null, punti: e.punti ? e.punti.map(V) : null, cart: e.cart }; }

/* ---------------------------------------------------------------- domande a caso (generatori di AtlasAlgB3) */
var TIPI = [['pos2r', 'posizione di due rette'], ['rp', 'retta e piano'], ['projr', 'proiezione su una retta'], ['projp', 'proiezione su un piano'], ['distp', 'distanza punto–piano'], ['piano3', 'piano per tre punti'], ['cart', 'cartesiane di una retta'], ['angpp', 'angolo tra piani']];
function domanda(tipo) {
 var e = K.genRette(tipo), d = { tipo: tipo, tool: e.tool, testo: e.testo.replace(' (come nella domanda 3 del compitino)', '').replace(/'/g, '’'), coperto: e.coperto }, r = e.A && e.A.k === 'retta' ? e.A.r : null, p = e.B && e.B.k === 'piano' ? e.B.p : null, ric;
 if (tipo === 'pos2r') { d.dati = { cfg: 'rr', r: e.A.r, s: e.B.r }; d.testo = 'r: ' + vettoriale(e.A.r, 'λ') + ' e s: ' + vettoriale(e.B.r, 'μ') + '. Come sono messe le due rette?'; d.opz = e.opz; d.ok = e.ok; ric = ricetta('rr', d.dati); d.spiega = ric.filter(function (x) { return !/^In più|^Uguaglia/.test(x.t); }).map(function (x) { return x.r; }).join('<br>'); }
 if (tipo === 'rp') { d.dati = { cfg: 'rp', r: r, p: p }; d.testo = 'r: ' + vettoriale(r, 'λ') + ' e π: ' + C.strPiano(p) + '. La retta incontra il piano?'; d.opz = ['sì, in un solo punto', 'no, è parallela al piano', 'è contenuta nel piano']; d.ok = e.ok; ric = ricetta('rp', d.dati); d.spiega = ric.slice(1, 4).map(function (x) { return x.r; }).join('<br>'); if (e.ok === 0) d.poi = { testo: 'In quale punto?', forma: 'vettore', att: e.att, etichetta: 'X', prima: '⟨n, v⟩ = ' + B.esteso(p.n, r.v) + ' = ' + fraz(C.dot(p.n, r.v)) + ' ≠ 0.' }; }
 if (tipo === 'projr') { d.dati = { cfg: 'Pr', r: r, P: e.P }; d.testo = 'Proiezione ortogonale R di P = ' + fv(e.P) + ' sulla retta r: ' + vettoriale(r, 'λ') + '.'; d.forma = 'vettore'; d.att = e.att; d.etichetta = 'R'; }
 if (tipo === 'projp') { d.dati = { cfg: 'Pp', p: p, P: e.P }; d.testo = 'Proiezione ortogonale H di P = ' + fv(e.P) + ' sul piano π: ' + C.strPiano(p) + '.'; d.forma = 'vettore'; d.att = e.att; d.etichetta = 'H'; }
 if (tipo === 'distp') { d.dati = { cfg: 'Pp', p: p, P: e.P }; d.testo = 'Distanza di P = ' + fv(e.P) + ' dal piano π: ' + C.strPiano(p) + '. Puoi usare le radici.'; d.forma = 'radicale'; d.att = { sq: e.att }; d.etichetta = 'd'; }
 if (tipo === 'piano3') { d.dati = { cfg: 'Pp', p: e.att, punti: e.punti }; d.testo = 'Equazione cartesiana del piano per A = ' + fv(e.punti[0]) + ', B = ' + fv(e.punti[1]) + ', C = ' + fv(e.punti[2]) + '.'; d.forma = 'piano'; d.att = e.att; d.etichetta = 'π'; ric = ricetta('piano3', d.dati); d.spiega = ric[1].r + '<br>' + ric[2].r; }
 if (tipo === 'cart') { d.dati = { cfg: 'Pr', r: e.att, punti: e.punti }; d.testo = 'Equazioni cartesiane (due) della retta per A = ' + fv(e.punti[0]) + ' e B = ' + fv(e.punti[1]) + '.'; d.forma = 'retta'; d.att = e.att; d.etichetta = 'cartesiane'; ric = ricetta('cart', d.dati); d.spiega = ric[0].r + '<br>' + ric[2].r + '<br>Vanno bene anche altre due equazioni indipendenti della stessa retta.'; }
 if (tipo === 'angpp') { d.dati = { cfg: 'pp', p: e.A.p, q: e.B.p }; d.testo = 'Angolo tra π₁: ' + C.strPiano(e.A.p) + ' e π₂: ' + C.strPiano(e.B.p) + ' (tra 0° e 90°).'; d.opz = ['30°', '45°', '60°', '90°']; d.ok = d.opz.indexOf(e.opz[e.ok]); ric = ricetta('angpp', d.dati); d.spiega = ric[0].r + '<br>' + ric[2].r; }
 if (tipo === 'projr') { ric = ricetta('projr', d.dati); d.spiega = ric.slice(1, 4).map(function (x) { return x.r; }).join('<br>'); } if (tipo === 'projp' || tipo === 'distp') { ric = ricetta('projp', d.dati); d.spiega = ric.slice(0, 2).concat(tipo === 'distp' ? [ric[4]] : [ric[2], ric[3]]).map(function (x) { return x.r; }).join('<br>'); }
 return d;
}

/* ---------------------------------------------------------------- sfide: prova(d, k) → [riuscita, che cosa manca] */
var SFIDE = [
 { nome: 'Parallela al piano', cfg: 'rp', muovi: ['r.b'], tool: 'rint', da: { r: R0('pd', ['0', '0', '0'], ['1', '0', '1']), p: P0('eq', 'x + y + z = 3') }, vai: { r: R0('pd', ['0', '0', '0'], ['1', '-1', '0']) }, testo: 'Gira la retta r (punta del direttore v) finché è <b>parallela</b> al piano x + y + z = 3.', aiuto: 'La retta non deve incontrare il piano: serve ⟨n, v⟩ = v₁ + v₂ + v₃ = 0.', spiega: 'Per esempio v = (1, −1, 0): è ortogonale alla normale (1, 1, 1), e l’origine non sta sul piano.', prova: function (d, k) { return [k.tipo === 'parallela', '⟨n, v⟩ = ' + fq(C.dot(d.p.n, d.r.v)) + ', deve fare 0.']; } },
 { nome: 'Dentro il piano', cfg: 'rp', muovi: ['r.a', 'r.b'], tool: 'rint', da: { r: R0('pd', ['0', '0', '0'], ['1', '-1', '0']), p: P0('eq', 'x + y + z = 3') }, vai: { r: R0('pd', ['1', '1', '1'], ['1', '-1', '0']) }, testo: 'Sposta r (il punto P₀ e la punta del direttore) finché è <b>contenuta</b> nel piano x + y + z = 3.', aiuto: 'Servono due condizioni: ⟨n, v⟩ = 0 e P₀ sul piano.', spiega: 'Per esempio P₀ = (1, 1, 1) e v = (1, −1, 0): 1 + 1 + 1 = 3 e 1 − 1 + 0 = 0.', prova: function (d, k) { return [k.tipo === 'contenuta', k.tipo === 'parallela' ? 'Ora è parallela, ma P₀ non sta sul piano.' : '⟨n, v⟩ = ' + fq(C.dot(d.p.n, d.r.v)) + ': la retta attraversa il piano.']; } },
 { nome: 'Falle incontrare', cfg: 'rr', muovi: ['s.a'], tool: 'rpos', da: { r: R0('pd', ['0', '0', '0'], ['1', '1', '1']), s: R0('pd', ['2', '0', '0'], ['1', '-1', '0']) }, vai: { s: R0('pd', ['2', '0', '1'], ['1', '-1', '0']) }, testo: 'Sposta il punto P₀ di s (il direttore resta (1, −1, 0)) finché le due rette sono <b>incidenti</b>, in un punto diverso dall’origine.', aiuto: 'La retta s è orizzontale: guarda a che altezza passa e a che altezza r ha la stessa somma x + y.', spiega: 'Su s la quota è fissa e x + y è costante. Con P₀ = (2, 0, 1) si ha x + y = 2 e z = 1: r passa proprio per (1, 1, 1).', prova: function (d, k) { return [k.tipo === 'incidenti' && !C.isNull(k.X), k.tipo === 'incidenti' ? 'Si incontrano nell’origine: cercane un altro.' : 'Ora sono ' + k.tipo + ', a distanza ' + rad(k.dist2) + '.']; } },
 { nome: 'Sghembe a distanza 2', cfg: 'rr', muovi: ['s.a', 's.b'], tool: 'rpos', da: { r: R0('pd', ['0', '0', '0'], ['1', '0', '0']), s: R0('pd', ['0', '1', '0'], ['1', '0', '0']) }, vai: { s: R0('pd', ['0', '0', '2'], ['0', '1', '0']) }, testo: 'r è l’asse x. Sposta s in modo che le due rette siano <b>sghembe</b> a distanza <b>2</b>.', aiuto: 'Prova con s orizzontale: la distanza diventa la sua altezza, purché non sia parallela a r.', spiega: 'Per esempio s per (0, 0, 2) con direttore (0, 1, 0): la perpendicolare comune è l’asse z.', prova: function (d, k) { return [k.tipo === 'sghembe' && C.eq(k.dist2, 4), 'Ora sono ' + k.tipo + (k.tipo === 'incidenti' || k.tipo === 'coincidenti' ? '' : ', a distanza ' + rad(k.dist2)) + '.']; } },
 { nome: 'Il piede della perpendicolare', cfg: 'Pr', muovi: ['T'], tool: 'rproj', da: { r: R0('pd', ['0', '0', '0'], ['2', '2', '1']), P: ['4', '1', '-1'], T: '-1' }, vai: { T: '1' }, testo: 'Fai scorrere T sulla retta finché è il <b>punto più vicino a P</b>. Aiutati con la vista di fronte.', aiuto: 'Nel punto giusto il segmento TP è ortogonale alla retta: ⟨P − T, v⟩ = 0.', spiega: '⟨P, v⟩/⟨v, v⟩ = (8 + 2 − 1)/9 = 1, quindi T = v = (2, 2, 1).', prova: function (d, k) { return [C.eq(d.T, k.lam), 'La distanza TP ora è ' + rad(C.dist2(d.P, C.vadd(d.r.P, C.vscale(d.T, d.r.v)))) + ': si può fare meglio.']; } },
 { nome: 'Piano alla distanza giusta', cfg: 'Pp', muovi: ['p.d'], tool: 'rdist', da: { p: P0('eq', 'x + 2y + 2z = 0'), P: ['1', '1', '1'] }, vai: { p: P0('eq', 'x + 2y + 2z = -1') }, testo: 'Trascina il piano x + 2y + 2z = d lungo la sua normale finché dista <b>2</b> da P = (1, 1, 1).', aiuto: 'La distanza è |1 + 2 + 2 − d|/√(1 + 4 + 4) = |5 − d|/3.', spiega: '|5 − d| = 6 dà d = −1 oppure d = 11: due piani paralleli, uno per parte.', prova: function (d, k) { return [C.eq(k.dist2, 4), 'Ora la distanza è ' + rad(k.dist2) + '.']; } },
 { nome: 'Piani ortogonali', cfg: 'pp', muovi: ['q.b'], tool: 'rang', da: { p: P0('eq', 'x + y + 2z = 2'), q: P0('pn', ['0', '0', '1'], ['0', '1', '1']) }, vai: { q: P0('pn', ['0', '0', '1'], ['1', '1', '-1']) }, testo: 'Gira π₂ (punta della normale n₂) finché è <b>ortogonale</b> a π₁: x + y + 2z = 2, con tutte e tre le coordinate di n₂ diverse da 0.', aiuto: 'I piani sono ortogonali quando lo sono le normali: a + b + 2c = 0.', spiega: 'Per esempio n₂ = (1, 1, −1): 1 + 1 − 2 = 0.', prova: function (d, k) { if (d.q.n.some(C.isZ)) return [false, 'Una coordinata di n₂ è 0.']; return [C.isZ(C.dot(d.p.n, d.q.n)), '⟨n₁, n₂⟩ = ' + fq(C.dot(d.p.n, d.q.n)) + ', deve fare 0.']; } }
];
function datiSfida(o) { var d = {}; ['r', 's'].forEach(function (n) { if (o[n]) d[n] = valuta(o[n]).r; }); ['p', 'q'].forEach(function (n) { if (o[n]) d[n] = valuta(o[n]).p; }); if (o.P) d.P = V(o.P); if (o.T !== undefined) d.T = C.Q(o.T); return d; }

/* ================================================================ interfaccia */
var USA = { rr: ['r', 's'], rp: ['r', 'p'], pp: ['p', 'q'], Pr: ['P', 'r'], Pp: ['P', 'p'] };
var TIPO_TESTO = { incidenti: 'incidenti', parallele: 'parallele', sghembe: 'sghembe', coincidenti: 'coincidenti', incidente: 'la retta taglia il piano', parallela: 'la retta è parallela al piano', contenuta: 'la retta è contenuta nel piano', paralleli: 'paralleli', 'sulla retta': 'P sta sulla retta', 'sul piano': 'P sta sul piano', fuori: '' };
function mount(el, esito, dati) {
 B.stile();
 var st = { cfg: 'rp', r: R0('pd', ['1', '-1', '-1'], ['0', '1', '1']), s: R0('pd', ['0', '0', '2'], ['1', '1', '0']), p: P0('eq', 'x + y + z = 3'), q: P0('eq', 'x - y + 2z = 1'), P: V([2, 0, 3]), T: null, modo: 'esplora', es: 'mio', calc: 'rp', k: 0, f: 1, d: null, sf: null, punti: null, cart: null }, ric = [], corr = {}, rap = {}, binario = {}, quiz, sfide;
 var b = B.banco(el, { intro: 'Metti nello spazio rette, piani e punti: scrivi le equazioni o trascina. La figura mostra i punti comuni, e le viste <b>in vera grandezza</b> fanno vedere angoli e distanze senza prospettiva.', modi: ['esplora', 'Guidato', 'prevedi', 'sfida'], modo: 'esplora', onModo: modo });
 /* oggetti esatti della configurazione */
 function calcola() {
  if (st.modo === 'prevedi' && st.d) corr = st.d.dati; else { corr = { cfg: st.cfg, P: st.P, T: st.T, punti: st.punti, cart: st.cart }; ['r', 's'].forEach(function (n) { corr[n] = valuta(st[n]).r; }); ['p', 'q'].forEach(function (n) { corr[n] = valuta(st[n]).p; }); }
  if (st.modo === 'Guidato' && st.calc === 'piano3') corr.p = C.pianoPerTrePunti(st.punti[0], st.punti[1], st.punti[2]); if (st.modo === 'Guidato' && st.calc === 'cart') corr.r = C.rettaPerPunti(st.punti[1], st.punti[0]);
  if (corr.punti && (corr.cfg === 'Pp' || corr.cfg === 'Pr') && !(st.modo === 'esplora')) { corr.P0 = corr.P; if (!st.d || st.modo !== 'prevedi') corr.P = null; }
  rap = rapporto(corr); corr.norma = {}; corr.base = {}; corr.segni = []; if (st.modo === 'prevedi') return;
  USA[corr.cfg].forEach(function (n) {
   if (n !== 'p' && n !== 'q' || !corr[n]) return; var o = st[n], due = corr.cfg === 'pp' && n === 'q'; if (st.modo === 'Guidato' && st.calc === 'piano3') return;
   if (o.forma === 'pn') { corr.norma[n] = { a: num(o.a), v: num(o.b) }; corr.segni.push({ p: num(o.a), c: COL[n], s: 'Q' }); return; } if (o.forma === '3p') ['a', 'b', 'c'].forEach(function (z, i) { corr.segni.push({ p: num(o[z]), c: COL[n], s: 'ABC'.charAt(i) }); });
   /* la maniglia sta alla base della normale: mentre si trascina il suo binario resta fermo */
   var t = C.toNum(corr[n].d) / S3.sca(num(corr[n].n), num(corr[n].n)); if (!(binario[n] && S.S.scelta === n + '.d')) binario[n] = S3.dif(postoNormale(corr[n], corr, rap, S.E, due && corr.base.p ? [corr.base.p] : []), S3.per(num(corr[n].n), t));
   corr.base[n] = S3.som(binario[n], S3.per(num(corr[n].n), t));
  });
 }
 function vedi() {
  if (st.modo === 'Guidato') { var w = { p: st.calc === 'piano3' ? 0 : 1, r: st.calc === 'cart' ? 0 : 1 }; ric.slice(0, st.k).forEach(function (p, i) { for (var c in p.vedi || {}) w[c] = i === st.k - 1 ? st.f : 1; }); return w; }
  if (st.modo === 'prevedi') return st.d && st.d.chiusa ? TUTTO[corr.cfg] : { dir: corr.cfg === 'rp' || corr.cfg === 'Pr' ? 1 : 0, r: st.d && st.d.tipo === 'cart' ? 0 : 1, p: st.d && st.d.tipo === 'piano3' ? 0 : 1 };
  if (st.modo === 'sfida') return st.sf && st.sf.muovi[0] === 'T' ? { dir: 0 } : TUTTO[corr.cfg]; return TUTTO[corr.cfg];
 }
 function coperta() { return st.modo === 'prevedi' && st.d && st.d.coperto && !st.d.chiusa && st.d.tipo === 'pos2r'; }
 function oggetti() {
  if (coperta()) return []; var w = vedi(), O = figura(corr, rap, w, S.E);
  var f = w.trovato || w.duepiani; if (f) piani(ric, corr).forEach(function (x) { O.push({ t: 'piano', n: num(x.p.n), d: C.toNum(x.p.d), c: x.c, s: x.s, centro: x.ce, r: lato(S.E) * (0.35 + 0.65 * f) }); }); return O;
 }
 var S = S3.vista({ nome: 'Rette e piani nello spazio', file: 'rette_e_piani', E: 5, oggetti: oggetti, maniglie: maniglie, fine: function () { spazio(); }, descrivi: descrivi, legenda: legenda, riserva: 104, sopra: function (s) { if (coperta()) s.scrivi('La figura compare dopo la risposta: prevedi dalle equazioni', s.W / 2, s.y0 + 30, { a: 'center', d: 15, p: 600, c: '#c9d5ff', f: 'rgba(9,14,32,.8)' }); } });
 b.sx.appendChild(S.el); var postoLett = L.h('div', { class: 'alg-lett' }), lett = L.letture([{ id: 'tipo', nome: 'Posizione' }, { id: 'X', nome: 'Punto comune' }, { id: 'ang', nome: 'Angolo' }, { id: 'dist', nome: 'Distanza' }]); postoLett.appendChild(lett.el); b.sx.appendChild(postoLett);

 /* maniglie: punti e punte dei vettori che definiscono gli oggetti, nella forma scelta */
 function libero(q) { if (st.modo === 'sfida') return st.sf && st.sf.muovi.indexOf(q) >= 0; return st.modo === 'esplora' || st.modo === 'Guidato' && st.es === 'mio'; }
 /* detto a voce poco dopo lo spostamento: intanto l'oggetto può essere cambiato forma, e allora non c'è niente da dire */
 function dice(n, k, t) { return function () { var x = n ? st[n][k] : st[k]; return x === null || x === undefined ? '' : t + (Array.isArray(x) ? fv(x) : fq(x.n && x.d && Array.isArray(x.n) ? x.d : x)); }; }
 function maniglie() {
  var M = [], U = USA[corr.cfg]; if (st.modo === 'prevedi') return M;
  function inte(p) { return p.map(function (c) { return C.q(Math.round(c)); }); }
  function man(id, nome, p, metti, valore) { if (Math.max.apply(null, num(p).map(Math.abs)) > S.E * 1.6) return; M.push({ id: id, nome: nome, p: num(p), lim: S.E + 1, metti: function (x) { metti(inte(x)); }, valore: valore }); }
  if (st.modo === 'Guidato' && st.es === 'mio' && st.punti) { st.punti.forEach(function (q, i) { man('Q' + i, 'punto ' + 'ABC'.charAt(i), q, function (x) { var z = st.punti.slice(); z[i] = x; prova(function () { st.punti = z; }); }); }); return M; }
  if (U.indexOf('P') >= 0 && libero('P') && st.P) man('P', 'punto P', st.P, function (x) { st.P = x; tutto(); });
  U.forEach(function (n) {
   if (n === 'P') return; var o = st[n], ha = { r: 'r', s: 's', p: st.cfg === 'pp' ? 'π₁' : 'π', q: 'π₂' }[n];
   if (o.k === 'retta' && o.forma !== 'cart') { if (libero(n + '.a')) man(n + '.a', (o.forma === '2p' ? 'primo punto di ' : 'punto di ') + ha, o.a, function (x) { cambia(n, { a: x }); }); if (libero(n + '.b')) man(n + '.b', (o.forma === '2p' ? 'secondo punto di ' : 'punta del direttore di ') + ha, o.forma === '2p' ? o.b : C.vadd(o.a, o.b), function (x) { cambia(n, { b: o.forma === '2p' ? x : C.vsub(x, st[n].a) }); }, o.forma === '2p' ? null : dice(n, 'b', 'direttore ')); }
   if (o.k === 'piano') {
    if (o.forma === 'pn') { if (libero(n + '.a')) man(n + '.a', 'punto di ' + ha, o.a, function (x) { cambia(n, { a: x }); }); if (libero(n + '.b')) man(n + '.b', 'punta della normale di ' + ha, C.vadd(o.a, o.b), function (x) { cambia(n, { b: C.vsub(x, st[n].a) }); }, dice(n, 'b', 'normale ')); }
    if (o.forma === '3p') ['a', 'b', 'c'].forEach(function (z, i) { if (libero(n + '.' + z)) man(n + '.' + z, 'punto ' + 'ABC'.charAt(i) + ' di ' + ha, o[z], function (x) { var m = {}; m[z] = x; cambia(n, m); }); });
    if (o.forma === 'eq' && (libero(n + '.d') || st.modo !== 'sfida' && libero(n))) { var nn = C.norm2(o.e.n); M.push({ id: n + '.d', nome: 'sposta ' + ha + ' lungo la normale', su: { p: binario[n] || [0, 0, 0], v: num(o.e.n) }, t: C.toNum(C.div(o.e.d, nn)), passo: 1 / C.toNum(nn), da: -40, a: 40, valore: dice(n, 'e', 'termine noto '), metti: function (t) { cambia(n, { e: { n: o.e.n, d: C.q(Math.round(t * C.toNum(nn))) } }); } }); }
   }
  });
  if (st.T !== null && corr.cfg === 'Pr' && libero('T')) M.push({ id: 'T', nome: 'punto T sulla retta', su: { p: num(corr.r.P), v: num(corr.r.v) }, t: C.toNum(st.T), passo: 0.25, da: -4, a: 4, valore: dice(null, 'T', 'λ = '), metti: function (t) { st.T = C.q(Math.round(t * 4), 4); tutto(); } });
  return M;
 }
 /* prova un cambiamento: se l'oggetto non esiste più (direttore nullo, punti allineati) resta quello di prima */
 function cambia(n, m) { var o = {}, z; for (z in st[n]) o[z] = st[n][z]; for (z in m) o[z] = m[z]; var x = valuta(o); if (ED[n]) ED[n].errore(x.err || ''); if (x.err) return false; st[n] = o; tutto(); return true; }
 function prova(fn) { var a = st.punti; fn(); var no = st.punti.length === 3 ? C.isNull(C.cross(C.vsub(st.punti[1], st.punti[0]), C.vsub(st.punti[2], st.punti[0]))) : C.veq(st.punti[0], st.punti[1]); if (no) st.punti = a; tutto(); }

 /* ----- editor di un oggetto: forma + campi ----- */
 var ED = {};
 function editor(n) {
  var o = st[n], c = COL[n], box = L.h('div'), er = L.h('p', { class: 'fbk no', style: 'margin:0' }), nm = { r: 'r', s: 's', p: st.cfg === 'pp' ? 'π₁' : 'π', q: 'π₂' }[n], F = [];
  function campo(k, nome) { var f = B.vettore({ nome: nome, colore: c, aria: nome + ' di ' + nm, val: o[k], onch: function (x) { var m = {}; m[k] = x; cambia(n, m); spazio(); } }); F.push([k, f]); return f.el; }
  function equa(k, nome) { var f = B.piano({ nome: nome, colore: c, val: o[k], onch: function (x) { var m = {}; m[k] = x; cambia(n, m); spazio(); } }); F.push([k, f]); return f.el; }
  var forma = L.menu({ nome: nm, opzioni: FORME[o.k], val: o.forma, onch: function (f) { var x = inForma(st[n], f); if (x) st[n] = x; pannello(); tutto(); } });
  if (o.k === 'retta') { if (o.forma === 'cart') { box.appendChild(equa('e1', '1ª')); box.appendChild(equa('e2', '2ª')); } else { box.appendChild(campo('a', o.forma === '2p' ? 'A' : 'P₀')); box.appendChild(campo('b', o.forma === '2p' ? 'B' : 'v')); } }
  else { if (o.forma === 'eq') box.appendChild(equa('e', nm)); else if (o.forma === 'pn') { box.appendChild(campo('a', 'Q')); box.appendChild(campo('b', 'n')); } else ['a', 'b', 'c'].forEach(function (k, i) { box.appendChild(campo(k, 'ABC'.charAt(i))); }); }
  ED[n] = { errore: function (t) { er.textContent = t; }, mostra: function () { F.forEach(function (f) { if (st[n][f[0]]) f[1].metti(f[1].input ? C.strPiano(st[n][f[0]]) : st[n][f[0]]); }); }, attivo: function (si) { F.forEach(function (f) { f[1].attivo(si); }); forma.attivo(si); } };
  forma.el.querySelector('label').innerHTML = B.nome(nm, c) + ':'; return L.gruppo('', [forma.el, box, er]);
 }
 var cP = B.vettore({ nome: 'P', colore: COL.P, val: st.P, onch: function (x) { st.P = x; tutto(); spazio(); } });

 var posto = L.h('div', { style: 'display:contents' }), info = L.h('div'), vere = L.h('div', { class: 'lb-riga' }), note = L.h('p', { class: 'lb-nt' }), tutte = L.h('div'); b.sotto.appendChild(posto);
 var conf = L.scelta({ nome: 'Che cosa metti nello spazio', opzioni: CONF, val: st.cfg, onch: function (c) { st.cfg = c; pannello(); tutto(); spazio(); inquadra(); } });
 function oggettiGruppi() { ED = {}; return USA[st.cfg].map(function (n) { return n === 'P' ? L.gruppo('', [cP.el]) : editor(n); }); }
 function pannello() {
  posto.innerHTML = ''; ED = {};
  if (st.modo === 'esplora') { posto.appendChild(L.gruppo('', [conf.el])); oggettiGruppi().forEach(function (x) { posto.appendChild(x); }); posto.appendChild(L.gruppo('Risultato', [info, note, vere])); posto.appendChild(L.gruppo('Tutte le equazioni', [tutte], { chiuso: true })); }
  if (st.modo === 'Guidato') {
   var G = [], e = esercizio(st.es); ESERCIZI.forEach(function (x) { var a = G.filter(function (y) { return y.gruppo === x.gr; })[0]; if (!a) G.push(a = { gruppo: x.gr, opzioni: [] }); a.opzioni.push([x.id, x.nome]); });
   var mC = L.menu({ nome: 'Calcola', opzioni: CALC.map(function (g1) { return { gruppo: g1[1], opzioni: g1[2].map(function (x) { return [x[0], (x[0] === 'piano3' || x[0] === 'cart' ? '' : g1[1].toLowerCase() + ': ') + x[1]]; }) }; }), val: st.calc, onch: function (c) { scegliCalc(c); } });
   posto.appendChild(L.gruppo('', [L.menu({ nome: 'Esercizio', opzioni: [['mio', 'con i miei dati']].concat(G), val: st.es, onch: apri }).el, e ? L.h('p', { style: 'margin:6px 0 0;line-height:1.45', text: e.testo }) : mC.el]));
   if (!e) { if (st.punti) posto.appendChild(L.gruppo('Punti', st.punti.map(function (q, i) { return B.vettore({ nome: 'ABC'.charAt(i), val: q, onch: function (x) { var z = st.punti.slice(); z[i] = x; prova(function () { st.punti = z; }); spazio(); } }).el; }))); else oggettiGruppi().forEach(function (x) { posto.appendChild(x); }); }
   posto.appendChild(L.gruppo('Come si fa', [L.h('div', { id: 'algr-passi' })])); rifaiPassi();
  }
  if (st.modo === 'prevedi') posto.appendChild(quiz.el);
  if (st.modo === 'sfida') { posto.appendChild(sfide.el); posto.appendChild(L.gruppo('Risultato', [info, vere])); }
 }
 function scegliCalc(c) { st.calc = c; st.cfg = confDi(c); st.punti = c === 'piano3' ? [V([1, 0, 0]), V([0, 2, 0]), V([0, 0, 3])] : c === 'cart' ? [V([3, 2, 1]), V([1, 0, 2])] : null; st.cart = null; pannello(); tutto(); spazio(); inquadra(); }
 function rifaiPassi() {
  var box = posto.querySelector('#algr-passi'); if (!box) return; calcola(); ric = ricetta(st.calc, corr); st.k = 0; box.innerHTML = '';
  var P = B.passi({ elenco: ric, onPasso: function (k, avanti) { var p = ric[k - 1]; st.k = k; st.f = 1; tutto(true); if (avanti && p.vedi) S.anima(0.8, function (f) { st.f = Math.max(0.001, f); }, null, 'passo'); if (avanti && ric.slice(0, k).some(function (x) { return x.vedi && (x.vedi.trovato || x.vedi.duepiani || x.vedi.p); }) && !(ric.visti)) { ric.visti = true; inquadra(); } if (!avanti) ric.visti = false; if (avanti && p.vera && rap.vera && rap.vera.length) S.guarda(num(rap.vera[0][1]), { zoom: 1, c: num(rap.X || rap.H || (rap.piedi || [])[1] || V([0, 0, 0])) }); },
   chiusa: function () { return ric.some(function (p) { return p.vera; }) ? 'La figura ora è girata per vedere la misura in vera grandezza: con 3D torni alla vista normale.' : ''; } }); box.appendChild(P.el);
 }
 function apri(id) {
  var e = esercizio(id); st.es = e ? id : 'mio'; st.T = null; if (e) { st.calc = e.calc; st.cfg = confDi(e.calc); ['r', 's', 'p', 'q'].forEach(function (n) { if (e[n]) st[n] = e[n]; }); if (e.P) st.P = V(e.P); st.punti = e.punti ? e.punti.map(V) : null; st.cart = e.cart || null; } else st.cart = null;
  st.k = 0; pannello(); tutto(); spazio(); inquadra();
 }

 /* ----- numeri, legenda, descrizione ----- */
 function chiuso() { return st.modo === 'prevedi' && !(st.d && st.d.chiusa) || st.modo === 'Guidato' && st.k < ric.length; }
 function tutto(soloFigura) {
  if (st.modo === 'Guidato' && !soloFigura && st.es === 'mio') rifaiPassi(); calcola(); var k = rap, cop = chiuso(), senza = st.sf && st.sf.muovi[0] === 'T';
  for (var n in ED) { ED[n].mostra(); ED[n].attivo(st.modo !== 'sfida'); } if (st.P) cP.metti(st.P); conf.metti(st.cfg);
  var t = TIPO_TESTO[k.tipo] || '–', X = k.X && corr.cfg !== 'pp' ? fv(k.X) : k.H ? fv(k.H) : '–', punto = /^P/.test(corr.cfg), T = senza && C.vadd(corr.r.P, C.vscale(st.T, corr.r.v)); if (corr.cfg === 'pp' && k.retta) X = vettoriale(k.retta, 'λ');
  function leggi(id, nome, x) { lett.nome(id, nome); lett.metti(id, cop ? null : x); }
  postoLett.style.display = st.modo === 'Guidato' && /^piano|^cart/.test(st.calc) || corr.punti ? 'none' : '';
  if (punto && corr.P) {
   var v = corr.cfg === 'Pr' ? corr.r.v : corr.p.n; if (senza) { leggi('tipo', 'λ di T', fq(st.T)); leggi('X', 'T', fv(T)); leggi('ang', '⟨P − T, v⟩', fq(C.dot(C.vsub(corr.P, T), v))); leggi('dist', 'Distanza TP', rad(C.dist2(corr.P, T))); }
   else { leggi('tipo', corr.cfg === 'Pr' ? 'λ di R' : 'λ (P + λn = H)', fq(k.lam)); leggi('X', corr.cfg === 'Pr' ? 'Proiezione R' : 'Proiezione H', X); leggi('ang', corr.cfg === 'Pr' ? '⟨P − R, v⟩' : '⟨n, P⟩ − d', corr.cfg === 'Pr' ? '0' : fq(C.sub(C.dot(v, corr.P), corr.p.d))); leggi('dist', 'Distanza', rad(k.dist2)); }
  } else { leggi('tipo', 'Posizione', t); leggi('X', corr.cfg === 'pp' ? 'Retta comune' : 'Punto comune', X); leggi('ang', 'Angolo', k.ang ? angTesto(k.ang.c2 || C.sub(1, k.ang.s2), k.ang.gradi) : '–'); leggi('dist', 'Distanza', k.dist2 ? rad(k.dist2) : '–'); }
  if (st.modo === 'esplora' || st.modo === 'sfida') {
   var R = []; if (t !== '–' && k.tipo !== 'fuori') R.push(['posizione', t]); if (k.X && corr.cfg !== 'pp') R.push(['punto comune', fvh(k.X)]); if (k.retta) R.push(['retta comune', vettoriale(k.retta, 'λ')]); if (k.H && !senza) R.push(['proiezione di P', fvh(k.H)]);
   if (k.ang) R.push(['angolo', angTesto(k.ang.c2 || C.sub(1, k.ang.s2), k.ang.gradi) + (k.ang.c2 ? ' (cos θ = ' + rad(k.ang.c2) + ')' : ' (sin θ = ' + rad(k.ang.s2) + ')')]); if (k.dist2 && !C.isZ(k.dist2) && !senza) R.push(['distanza', rad(k.dist2) + (/√/.test(rad(k.dist2)) ? ' ≈ ' + L.num(Math.sqrt(C.toNum(k.dist2)), 3) : '')]);
   info.innerHTML = B.dati(R); note.textContent = k.lontano ? 'Il punto comune è molto lontano dall’origine: non entra nella figura.' : ''; vere.innerHTML = '';
   (k.vera || []).forEach(function (v) { vere.appendChild(L.pulsante(v[0], function () { S.guarda(num(v[1]), { zoom: 1, c: num(k.X || k.H || (k.piedi || [])[1] || V([0, 0, 0])) }); }, { titolo: 'Senza prospettiva, dalla direzione giusta: la misura si vede in vera grandezza' })); });
   tutte.innerHTML = USA[st.cfg].map(function (n) { if (n === 'P') return ''; var o = corr[n], nm = { r: 'r', s: 's', p: st.cfg === 'pp' ? 'π₁' : 'π', q: 'π₂' }[n]; if (n === 'r' || n === 's') return '<p class="lb-nt">' + B.nome(nm, COL[n]) + ': ' + vettoriale(o, 'λ') + '<br>' + param(o, 'λ').join(', ') + '<br>' + C.cartesianeRetta(o).map(C.strPiano).join(' e ') + '</p>'; return '<p class="lb-nt">' + B.nome(nm, COL[n]) + ': ' + C.strPiano(o) + ', normale ' + fv(C.normalizzaPiano(o).n) + '</p>'; }).join('');
  }
  S.ridisegna();
 }
 function legenda() {
  if (coperta()) return []; var R = [], U = USA[corr.cfg], w = vedi(), due = corr.cfg === 'pp';
  U.forEach(function (n) { if (n === 'P' && corr.P) R.push([COL.P, 'punto', 'P = ' + fv(corr.P)]); if ((n === 'r' || n === 's') && corr[n] && w.r !== 0) R.push([COL[n], 'retta', n + ': ' + vettoriale(corr[n], n === 'r' ? 'λ' : 'μ')]); if ((n === 'p' || n === 'q') && corr[n] && w[n] !== 0) R.push([COL[n], 'piano', (n === 'q' ? 'π₂' : due ? 'π₁' : 'π') + ': ' + C.strPiano(corr[n])]); });
  if (rap.retta && w.X) R.push([COL.P, 'retta', 'retta comune']); return R;
 }
 function descrivi() { if (coperta()) return 'figura coperta fino alla risposta.'; var k = rap, t = legenda().map(function (r) { return r[2]; }).join('; '); if (chiuso()) return t + '.'; if (TIPO_TESTO[k.tipo]) t += '; ' + TIPO_TESTO[k.tipo]; if (k.X && corr.cfg !== 'pp') t += ', punto comune ' + fv(k.X); if (k.H) t += '; proiezione ' + fv(k.H); if (k.ang) t += '; angolo ' + angTesto(k.ang.c2 || C.sub(1, k.ang.s2), k.ang.gradi); if (k.dist2 && !C.isZ(k.dist2)) t += '; distanza ' + rad(k.dist2); return t + '.'; }
 function spazio(subito) { S.spazio(grandezza(corr, rap), null, subito); }
 function inquadra(subito) {
  var D = [], N = [], P = [], A = []; USA[corr.cfg].forEach(function (n) { if (n === 'P') { if (corr.P) P.push(num(corr.P)); } else if (n === 'r' || n === 's') { if (corr[n]) { D.push(num(corr[n].v)); P.push(num(corr[n].P)); } } else if (corr[n]) N.push(num(corr[n].n)); });
  (corr.punti || []).forEach(function (q) { P.push(num(q)); }); if (rap.X && !rap.lontano) P.push(num(rap.X)); if (rap.piedi && !rap.lontano) { D.push(S3.dif(num(rap.piedi[0]), num(rap.piedi[1]))); P.push(num(rap.piedi[1])); } if (corr.cfg === 'rr' && !C.proporzionali(corr.r.v, corr.s.v)) N.push(num(C.cross(corr.r.v, corr.s.v))); if (rap.retta) { D.push(num(rap.retta.v)); N.push(num(rap.retta.v)); }
  /* il piano in cui si legge l'angolo o la distanza non deve stare di taglio */
  if (corr.cfg === 'rp') N.push(num(C.cross(corr.r.v, corr.p.n))); if (corr.cfg === 'Pr' && corr.P) N.push(num(C.cross(C.vsub(corr.P, corr.r.P), corr.r.v)));
  /* gli angoli delle lastre, così si vedono per intero */
  var E = S.E; function lastra(p, ce) { var T = S3._core.telaio(num(p.n), C.toNum(p.d), ce), l = lato(E) * 0.94; [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (z) { A.push(S3.som(T.c, S3.som(S3.per(T.h, z[0] * l), S3.per(T.g, z[1] * l)))); }); }
  USA[corr.cfg].forEach(function (n) { if ((n === 'p' || n === 'q') && corr[n] && vedi()[n] !== 0) lastra(corr[n], centroLastre(corr, rap, E)); }); if (vedi().trovato || vedi().duepiani) piani(ric, corr).forEach(function (x) { lastra(x.p, x.ce); N.push(num(x.p.n)); });
  S.inquadra(D, N, A.concat(P.filter(function (p) { return Math.max.apply(null, p.map(Math.abs)) <= E * 1.2; })), subito);
 }

 quiz = B.quiz({ tipi: TIPI, genera: domanda, mostra: function (d) { st.d = d; tutto(); spazio(); inquadra(); }, svela: function () { tutto(); }, onEsito: function (d, ok) { esito(d.tool, ok); } });
 sfide = L.sfide({ onEsito: function (i, ok) { esito(SFIDE[i].tool, ok); }, elenco: SFIDE.map(function (s) {
  function metti(o) { ['r', 's', 'p', 'q'].forEach(function (n) { if (o[n]) st[n] = o[n]; }); if (o.P) st.P = V(o.P); if (o.T !== undefined) st.T = C.Q(o.T); }
  return { nome: s.nome, testo: s.testo, aiuto: s.aiuto, spiega: s.spiega, prepara: function () { st.sf = s; st.cfg = s.cfg; st.T = null; st.punti = null; metti(s.da); S.attiva = s.muovi[0]; if (st.modo === 'sfida') pannello(); tutto(); spazio(); inquadra(); }, verifica: function () { var r = s.prova(corr, rap); return { ok: r[0], testo: r[0] ? '' : r[1] }; }, mostra: function () { metti(s.vai); tutto(); spazio(); } };
 }) });
 function modo(m) {
  st.modo = m; st.f = 1; st.sf = null; st.T = null; S.finisci();
  if (m === 'esplora') { st.punti = null; } if (m === 'Guidato') { if (st.es === 'mio' && (st.calc === 'piano3' || st.calc === 'cart')) { scegliCalc(st.calc); return; } if (st.es !== 'mio') { apri(st.es); return; } st.punti = null; var c = CALC.filter(function (x) { return x[0] === st.cfg; })[0]; if (confDi(st.calc) !== st.cfg) st.calc = c[2][0][0]; }
  if (m === 'prevedi') { if (!quiz.ora() || quiz.ora().chiusa) quiz.nuova(); else st.d = quiz.ora(); } if (m === 'sfida') { sfide.apri(sfide.ora()); return; }
  pannello(); tutto(); spazio(); inquadra();
 }
 var e0 = dati && esercizio(dati); if (e0) { b.modo('Guidato', true); st.modo = 'Guidato'; apri(e0.id); } else { pannello(); tutto(); spazio(true); inquadra(true); }
 return { st: st, S: S };
}

g.ALGLAB = g.ALGLAB || {};
g.ALGLAB.rette = { mount: mount, _core: { valuta: valuta, inForma: inForma, R0: R0, P0: P0, rapporto: rapporto, figura: figura, grandezza: grandezza, ricetta: ricetta, CALC: CALC, confDi: confDi, ESERCIZI: ESERCIZI, datiDi: datiDi, domanda: domanda, TIPI: TIPI, SFIDE: SFIDE, datiSfida: datiSfida, TUTTO: TUTTO, param: param, vettoriale: vettoriale, sostituita: sostituita } };
if (g.AlgLab) g.AlgLab.compiti('AtlasAlgB3', 'rette', 'b3', ESERCIZI.map(function (e) { return /^ex/.test(e.id) ? { id: e.id + '-3', apre: e.id } : e; })); // domanda 3 del compitino
if (typeof module !== 'undefined') module.exports = g.ALGLAB.rette;
})(typeof window !== 'undefined' ? window : globalThis);
