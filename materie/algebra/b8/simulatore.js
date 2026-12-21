/* Algebra lineare · Blocco 8: SIMULATORE DEL PRIMO COMPITINO (window.AtlasAlgB8).
 * Formato dal compitino del 18/02/2026 (primo parziale_18_02_2026.pdf):
 *  prima parte, 40 minuti, 5 domande a risposta libera (solo la risposta nel riquadro); alla seconda parte accede solo chi
 *  risponde correttamente ad almeno 4 domande;
 *  seconda parte, 2 ore, 2 esercizi con le risposte motivate.
 * Ogni domanda è generata da una famiglia (d1–d5, e1–e2) con numeri casuali (codice = seme) oppure è quella vera del 18/02/2026
 * (codici V1, V2, V3 = le tre versioni della prima parte, con la seconda parte vera). Le risposte sono calcolate con il nucleo
 * esatto (AlgCore, razionali BigInt), con i complessi di AtlasAlgB1._core e i polinomi di AtlasAlgB2._core (B1 e B2 si caricano prima).
 * Correzione per sostanza, come deciso per la materia: MCD a meno di una costante (avviso se non è monico, il prof lo scrive
 * monico); una base vale se ha il numero giusto di vettori, indipendenti, tutti nel sottospazio; delle equazioni valgono se il
 * loro insieme di soluzioni è proprio il sottospazio richiesto.
 * Scelte del sito (il compitino non le specifica): la seconda parte non ha un voto, si contano le risposte giuste e le
 * motivazioni si confrontano con la soluzione passo passo; chi fa meno di 4 nella prima parte può continuare lo stesso, con l'avviso.
 * Stato della simulazione in localStorage ('sito_uni_alg_b8_sim'): si può ricaricare la pagina senza perderla; il timer usa
 * l'ora di fine. Storico in 'sito_uni_alg_b8_storico'.
 * Funzioni pure in _core, verificate in tests/simulatore_algebra_b8_test.js con calcoli indipendenti. */
(function (g) {
'use strict';
var C = g.AlgCore;
if (!C && typeof require !== 'undefined') { C = require('../core/esatto.js'); g.AlgCore = C; }
function B1() { if (!g.AtlasAlgB1 && typeof require !== 'undefined') require('../b1/atlante.js'); return g.AtlasAlgB1._core; }
function B2() { if (!g.AtlasAlgB2 && typeof require !== 'undefined') { B1(); require('../b2/atlante.js'); } return g.AtlasAlgB2._core; }

/* ======================= utilità ======================= */
function rng(seed) { // mulberry32
 var a = (seed >>> 0) || 1;
 return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function ri(rnd, a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function pick(rnd, arr) { return arr[Math.floor(rnd() * arr.length)]; }
function nz(rnd, a) { var x = 0; while (!x) x = ri(rnd, -a, a); return x; }
function shuffle(rnd, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function mn(s) { return String(s).replace(/-/g, '−'); }
function fq(x) { return mn(C.str(x)); }
function fv(v) { return '(' + v.map(fq).join(', ') + ')'; }
function V(a) { return C.V(a); }
function zero(n) { var o = []; for (var i = 0; i < n; i++) o.push(C.ZERO); return o; }
function maxAbs(v) { return v.reduce(function (m, x) { var a = C.toNum(C.abs(x)); return a > m ? a : m; }, 0); }
function interi(v) { return v.every(function (x) { return x.d === BigInt(1); }); }
function colonne(M) { return C.trasposta(M); }           // righe ↔ colonne
function lcmBig(a, b) { var x = a, y = b; while (y) { var t = x % y; x = y; y = t; } return a / x * b; }
/* multiplo scalare comodo: coordinate intere senza fattori comuni (come C.primitivo) */
function prim(v) { return C.primitivo(v); }
/* "dopo l'uguale": l'utente può scrivere "R = …", "d = 4", "GCD = …" */
function dopoUguale(s) { s = String(s || ''); var k = s.lastIndexOf('='); return (k >= 0 ? s.slice(k + 1) : s).trim(); }
var PED = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
function ped(n) { return String(n).split('').map(function (c) { return PED[+c]; }).join(''); }
var APX = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function Rn(n) { return 'R' + (APX[n] || '^' + n); }
function strMat(M) { return '[' + M.map(function (r) { return r.map(fq).join(' '); }).join(' | ') + ']'; }
/* combinazione lineare con nomi di variabili: [1, 0, −2] → "x − 2z" */
function strLin(c, nomi) {
 var s = '';
 c.forEach(function (x, i) {
  if (C.isZ(x)) return; var a = C.abs(x), neg = C.sgn(x) < 0;
  s += (s ? (neg ? ' − ' : ' + ') : (neg ? '−' : '')) + (C.eq(a, C.ONE) ? '' : fq(a)) + nomi[i];
 });
 return s || '0';
}
var XYZW = ['x', 'y', 'z', 'w'];
function X5(i) { return 'x' + ped(i + 1); }
var NOMI5 = [0, 1, 2, 3, 4].map(X5);

/* ======================= lettura delle risposte ======================= */
/* numero, anche "d = 4" */
function leggiNumero(txt) { return C.parseQ(dopoUguale(txt).replace(/[−–]/g, '-')); }
/* elenco di vettori: "(0, 1, 1, −1), (1, 0, 0, 0)", "{(…)}", "1 0 1 0; 0 1 0 1" (uno per riga o separati da ;), "2(1, 0, 1)" */
function leggiLista(txt, n) {
 var s = dopoUguale(String(txt || '').replace(/^\s*(risposta|base)\s*:?/i, '')).replace(/[−–]/g, '-').replace(/[{}]/g, ' ').replace(/[\[]/g, '(').replace(/[\]]/g, ')');
 if (!s.trim()) return { err: 'Scrivi i vettori, per esempio (1, 0, −1, 2) oppure 1 0 −1 2 (più vettori separati da ; o uno per riga).' };
 var parti;
 if (s.indexOf('(') >= 0) {
  var re = /([+-]?\d+(?:\.\d+)?(?:\/\d+)?\s*\*?\s*)?\([^()]*\)/g, m; parti = [];
  while ((m = re.exec(s))) parti.push(m[0]);
  if (s.replace(re, '').replace(/[\s,;e]/g, '') !== '') return { err: 'Non capisco una parte della risposta: scrivi i vettori tra parentesi, separati da virgole, per esempio (1, 0, −1, 2), (0, 1, 1, 0).' };
 } else parti = s.split(/[\n;]+/).map(function (x) { return x.trim(); }).filter(Boolean);
 if (!parti.length) return { err: 'Scrivi almeno un vettore.' };
 if (parti.length > 8) return { err: 'Troppi vettori (al massimo 8).' };
 var vs = [];
 for (var i = 0; i < parti.length; i++) { var v = C.parseVettore(parti[i], n); if (!v) return { err: 'Vettore ' + (i + 1) + ': servono ' + n + ' coordinate (numeri o frazioni).' }; vs.push(v); }
 return { vs: vs };
}
/* un'equazione lineare omogenea in x₁…xₙ: "x1 + x3 − 2x4 + x5 = 0", "x₁ = −x₅", oppure solo i coefficienti "1 0 1 −2 1" */
function leggiEquazione(txt, n) {
 var s = String(txt).replace(/[₀₁₂₃₄₅₆₇₈₉]/g, function (c) { return String(PED.indexOf(c)); }).replace(/[−–]/g, '-').replace(/[·*_\s]/g, '').toLowerCase();
 if (!s) return null;
 if (s.indexOf('x') < 0) { var r = C.parseVettore(String(txt).replace(/=\s*0\s*$/, ''), n); return r ? { c: r } : null; }
 var lati = s.split('='); if (lati.length > 2) return null; if (lati.length === 1) lati.push('0');
 function lato(t) {
  var c = zero(n + 1); if (!t) return null;
  if (/^[+-]/.test(t) === false) t = '+' + t;
  var toks = t.match(/[+-][^+-]+/g); if (!toks || toks.join('') !== t) return null;
  for (var i = 0; i < toks.length; i++) {
   var m = /^([+-])(\d+(?:\.\d+)?(?:\/\d+)?)?(?:x(\d+))?$/.exec(toks[i]); if (!m || (!m[2] && !m[3])) return null;
   var val = m[2] ? C.parseQ(m[2]) : C.ONE; if (!val) return null; if (m[1] === '-') val = C.neg(val);
   var k = m[3] ? +m[3] : 0; if (m[3] && (k < 1 || k > n)) return 'var';
   c[m[3] ? k - 1 : n] = C.add(c[m[3] ? k - 1 : n], val);
  }
  return c;
 }
 var L = lato(lati[0]), R = lato(lati[1]);
 if (L === 'var' || R === 'var') return { err: 'le variabili vanno da x₁ a x' + ped(n) };
 if (!L || !R) return null;
 var c = L.map(function (x, i) { return C.sub(x, R[i]); });
 if (!C.isZ(c[n])) return { err: 'ha un termine noto ≠ 0: un sottospazio ha solo equazioni omogenee (… = 0)' };
 return { c: c.slice(0, n) };
}
function leggiEquazioni(txt, n) {
 var parti = String(txt || '').split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(Boolean);
 if (!parti.length) return { err: 'Scrivi le equazioni, una per riga o separate da ;, per esempio x1 + x4 = 0.' };
 if (parti.length > 8) return { err: 'Troppe equazioni (al massimo 8).' };
 var eq = [];
 for (var i = 0; i < parti.length; i++) {
  var e = leggiEquazione(parti[i], n);
  if (!e) return { err: 'Equazione ' + (i + 1) + ': non la capisco. Scrivila come x1 + 2x3 − x5 = 0 (oppure i coefficienti 1 0 2 0 −1).' };
  if (e.err) return { err: 'Equazione ' + (i + 1) + ': ' + e.err + '.' };
  eq.push(e.c);
 }
 return { eq: eq };
}
/* matrice: tabella di stringhe → matrice di Q o null */
function leggiMatrice(T) {
 var M = [];
 for (var i = 0; i < T.length; i++) { M.push([]); for (var j = 0; j < T[i].length; j++) { var x = C.parseQ(String(T[i][j] || '').replace(/[−–]/g, '-').trim()); if (!x) return null; M[i].push(x); } }
 return M;
}
function meq(A, B) { return A.length === B.length && A.every(function (r, i) { return C.veq(r, B[i]); }); }

/* ======================= verifiche (per sostanza) ======================= */
/* base di un sottospazio S (dato da una sua base): numero giusto di vettori, tutti in S, indipendenti */
function verificaBase(txt, baseS, n) {
 var L = leggiLista(txt, n); if (L.err) return { ok: false, msg: L.err, formato: true };
 var vs = L.vs, d = baseS.length;
 if (d === 0) return { ok: false, msg: 'Il sottospazio è {0}: la sua base è vuota (∅).' };
 var fuori = vs.filter(function (v) { return C.rank(baseS.concat([v])) > d; });
 if (fuori.length) return { ok: false, msg: fuori.length === 1 && vs.length === 1 ? 'Il vettore non sta nel sottospazio.' : fuori.length + ' vettor' + (fuori.length === 1 ? 'e non sta' : 'i non stanno') + ' nel sottospazio.' };
 if (C.rank(vs) < vs.length) return { ok: false, msg: 'I vettori sono linearmente dipendenti (c\'è anche il vettore nullo o uno è combinazione degli altri).' };
 if (vs.length !== d) return { ok: false, msg: 'I vettori stanno nel sottospazio e sono indipendenti, ma il sottospazio ha dimensione ' + d + ': ne servono ' + d + '.' };
 return { ok: true };
}
/* equazioni cartesiane di S: le soluzioni del sistema sono esattamente S */
function verificaEquazioni(txt, baseS, n) {
 var E = leggiEquazioni(txt, n); if (E.err) return { ok: false, msg: E.err, formato: true };
 var eq = E.eq, d = baseS.length;
 var noS = eq.filter(function (c) { return baseS.some(function (v) { return !C.isZ(C.dot(c, v)); }); });
 if (noS.length) return { ok: false, msg: noS.length + ' equazion' + (noS.length === 1 ? 'e non è soddisfatta' : 'i non sono soddisfatte') + ' da tutti i vettori del sottospazio.' };
 var r = C.rank(eq.concat([zero(n)]));
 if (r !== n - d) return { ok: false, msg: 'Le equazioni sono giuste ma non bastano: le loro soluzioni formano uno spazio di dimensione ' + (n - r) + ', il sottospazio ha dimensione ' + d + '. Servono ' + (n - d) + ' equazioni indipendenti.' };
 return { ok: true };
}

/* ======================= famiglie della prima parte ======================= */
/* Ogni generatore restituisce {fam, unit, titolo, testo, campo, verifica(txt) → {ok, msg, avviso}, atteso, passi:[testo]} */
var FAM = [
 { id: 'd1', unit: 'sim-1', titolo: 'Domanda 1 · MCD di due polinomi' },
 { id: 'd2', unit: 'sim-2', titolo: 'Domanda 2 · calcolo con i complessi' },
 { id: 'd3', unit: 'sim-3', titolo: 'Domanda 3 · proiezione su una retta' },
 { id: 'd4', unit: 'sim-4', titolo: 'Domanda 4 · base delle soluzioni' },
 { id: 'd5', unit: 'sim-5', titolo: 'Domanda 5 · dimensioni' },
 { id: 'e1', unit: 'sim-6', titolo: 'Esercizio 1 · matrici di φ in basi diverse' },
 { id: 'e2', unit: 'sim-7', titolo: 'Esercizio 2 · U + W, U ∩ W, Ker e Im' }
];
var BYID = {}; FAM.forEach(function (f) { BYID[f.id] = f; });

/* ---- d1: MCD in Q[x] ----
 * fattori: interi r → (x − r); oggetto {q: c} → x² + c (c > 0, irriducibile in Q[x]) */
function fatt(f) { var P = B2(); return typeof f === 'number' ? P.poly([-f, 1]) : P.poly([f.q, 0, 1]); }
function strFatt(f) { if (typeof f === 'number') return f === 0 ? 'x' : '(x ' + (f > 0 ? '− ' + f : '+ ' + (-f)) + ')'; return '(x² + ' + f.q + ')'; }
function prodotto(fs) { var P = B2(), p = P.poly([1]); fs.forEach(function (f) { p = P.pmul(p, fatt(f)); }); return p; }
function strFattori(fs) { var a = fs.filter(function (f) { return f === 0; }), b = fs.filter(function (f) { return f !== 0; }); return (a.length ? 'x' : '') + b.map(strFatt).join(''); }
function d1Da(ff, gf) {
 var P = B2(), f = prodotto(ff), gg = prodotto(gf), m = P.pmcd(f, gg);
 var comuni = ff.filter(function (x) { return gf.some(function (y) { return JSON.stringify(x) === JSON.stringify(y); }); });
 var o = { fam: 'd1', unit: 'sim-1', titolo: BYID.d1.titolo, f: f, g: gg, ff: ff, gf: gf, campo: 'poly', etichetta: 'GCD(f(x), g(x)) =',
  testo: 'Calcolare il massimo comun divisore GCD(f(x), g(x)) in Q[x] dei polinomi f(x) = ' + P.pstr(f) + ' e g(x) = ' + P.pstr(gg) + '.',
  mcd: m, atteso: P.pstr(m) };
 o.passi = ['Fattorizza: f(x) = ' + strFattori(ff) + ', g(x) = ' + strFattori(gf) + ' (oppure algoritmo di Euclide).',
  comuni.length ? 'Fattori comuni: ' + comuni.map(function (c) { return c === 0 ? 'x' : strFatt(c); }).join(', ') + ' → GCD = ' + o.atteso + ' (monico).' : 'Nessun fattore comune → GCD = 1.',
  'Controllo con Euclide: l\'ultimo resto non nullo, diviso per il suo coefficiente direttore, è ' + o.atteso + '.'];
 o.verifica = function (txt) {
  var p = P.parsePoly(dopoUguale(txt)); if (!p) return { ok: false, msg: 'Scrivi un polinomio in x, per esempio x + 4 oppure (x − 1)(x + 2).', formato: true };
  if (!p.length) return { ok: false, msg: 'Il polinomio nullo non è il MCD.' };
  var ok = P.peq(P.pmonico(p), m);
  if (!ok) return { ok: false };
  return P.peq(p, m) ? { ok: true } : { ok: true, avviso: 'Giusto a meno di una costante: il prof scrive il MCD monico, ' + o.atteso + '.' };
 };
 return o;
}
function genD1(rnd) {
 for (var t = 0; t < 200; t++) {
  var tipo = rnd(), ff, gf;
  if (tipo < 0.4) { // come il compitino: f = x(x − a)(x + a) oppure x(x² + a²), g di secondo grado
   var a = ri(rnd, 1, 5), irr = rnd() < 0.25;
   ff = irr ? [0, { q: a * a }] : [0, a, -a];
   var c1 = rnd() < 0.75 ? pick(rnd, irr ? [ri(rnd, -5, 5)] : [a, -a]) : nz(rnd, 5), c2 = nz(rnd, 5);
   gf = [c1, c2];
  } else if (tipo < 0.8) { // tre radici e due radici, con 0, 1 o 2 in comune
   var r = shuffle(rnd, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), k = pick(rnd, [1, 1, 1, 2, 0]);
   ff = r.slice(0, 3); gf = r.slice(0, k).concat(r.slice(3, 5 - k));
  } else { // un fattore x² + c in comune
   var q = pick(rnd, [1, 2, 3, 4, 9]);
   ff = [{ q: q }, nz(rnd, 4)]; gf = [{ q: q }, nz(rnd, 4)];
   if (rnd() < 0.5) gf = [{ q: q }]; else if (gf[1] === ff[1]) continue;
  }
  // ordina in modo che f abbia grado ≥ di g e i coefficienti non esplodano
  var o = d1Da(ff, gf), f = prodotto(ff), gg = prodotto(gf);
  if (f.concat(gg).some(function (c) { return Math.abs(C.toNum(c[0])) > 60; })) continue;
  if (B2().pdeg(f) < B2().pdeg(gg)) continue;
  return o;
 }
 return d1Da([0, 4, -4], [-1, -4]);
}

/* ---- d2: complessi ---- forme con z e w */
var FORME2 = [
 { s: 'z − w⁻²', f: function (z, w, Z) { return Z.zsub(z, Z.zinv(Z.zmul(w, w))); } },
 { s: 'w⁻² − z', f: function (z, w, Z) { return Z.zsub(Z.zinv(Z.zmul(w, w)), z); } },
 { s: 'z + w⁻²', f: function (z, w, Z) { return Z.zadd(z, Z.zinv(Z.zmul(w, w))); } },
 { s: 'z · w⁻¹', f: function (z, w, Z) { return Z.zmul(z, Z.zinv(w)); } },
 { s: 'z⁻¹ + w', f: function (z, w, Z) { return Z.zadd(Z.zinv(z), w); } },
 { s: 'z² − w⁻¹', f: function (z, w, Z) { return Z.zsub(Z.zmul(z, z), Z.zinv(w)); } },
 { s: '(z + w)⁻¹', f: function (z, w, Z) { return Z.zinv(Z.zadd(z, w)); } },
 { s: 'z · w̄ − w⁻¹', f: function (z, w, Z) { return Z.zsub(Z.zmul(z, Z.zconj(w)), Z.zinv(w)); } }
];
function par(Z, z) { var s = Z.zstr(z); return /[ +]|−./.test(s) && !/^\(/.test(s) ? '(' + s + ')' : s; }
function d2Da(k, z, w) {
 var Z = B1(), F = FORME2[k], r = F.f(z, w, Z);
 var expr = F.s.replace(/w̄/g, '§').replace(/z/g, par(Z, z)).replace(/w/g, par(Z, w)).replace(/§/g, '(' + Z.zstr(Z.zconj(w)) + ')');
 var o = { fam: 'd2', unit: 'sim-2', k: k, z: z, w: w, titolo: BYID.d2.titolo, campo: 'testo', etichetta: '(a, b) =',
  testo: 'Calcolare (a, b) ∈ R² tale che a + ib = ' + expr + ' ∈ C.', val: r, atteso: '(' + fq(r[0]) + ', ' + fq(r[1]) + ')' };
 var p = [];
 if (/w⁻²/.test(F.s)) { var w2 = Z.zmul(w, w); p.push('w² = ' + par(Z, w) + '² = ' + Z.zstr(w2) + ', |w²|² = ' + fq(Z.zabs2(w2)) + '; w⁻² = (w²)‾ / |w²|² = ' + Z.zstr(Z.zinv(w2)) + '.'); }
 if (/w⁻¹/.test(F.s)) p.push('w⁻¹ = w̄ / |w|² = (' + Z.zstr(Z.zconj(w)) + ')/' + fq(Z.zabs2(w)) + ' = ' + Z.zstr(Z.zinv(w)) + '.');
 if (/z⁻¹/.test(F.s)) p.push('z⁻¹ = z̄ / |z|² = (' + Z.zstr(Z.zconj(z)) + ')/' + fq(Z.zabs2(z)) + ' = ' + Z.zstr(Z.zinv(z)) + '.');
 if (/z²/.test(F.s)) p.push('z² = ' + Z.zstr(Z.zmul(z, z)) + '.');
 if (/\(z \+ w\)/.test(F.s)) { var s = Z.zadd(z, w); p.push('z + w = ' + Z.zstr(s) + ', (z + w)⁻¹ = (' + Z.zstr(Z.zconj(s)) + ')/' + fq(Z.zabs2(s)) + '.'); }
 if (/w̄/.test(F.s)) p.push('z · w̄ = ' + Z.zstr(Z.zmul(z, Z.zconj(w))) + '.');
 p.push('Risultato: a + ib = ' + Z.zstr(r) + ', quindi (a, b) = ' + o.atteso + '.');
 o.passi = p;
 o.verifica = function (txt) {
  var v = Z.parseComplesso(dopoUguale(txt)); if (!v) return { ok: false, msg: 'Scrivi (a, b) con frazioni, per esempio (53/25, 29/25), oppure a + bi.', formato: true };
  return { ok: Z.zeq(v, r) };
 };
 return o;
}
function genD2(rnd) {
 var Z = B1();
 for (var t = 0; t < 200; t++) {
  var k = Math.floor(rnd() * FORME2.length), z = Z.Z(nz(rnd, 3), nz(rnd, 3)), w = Z.Z(nz(rnd, 3), nz(rnd, 3));
  if (Z.zeq(z, w)) continue;
  if (k === 6 && C.isZ(Z.zabs2(Z.zadd(z, w)))) continue;
  var o = d2Da(k, z, w);
  if (o.val.some(function (x) { return x.d > BigInt(100); })) continue; // denominatori da fare a mano
  return o;
 }
 return d2Da(0, Z.Z(2, 1), Z.Z(1, 2));
}

/* ---- d3: proiezione ortogonale di P su una retta per l'origine ----
 * forme della retta: 'eq' αx = βy = γz (α, β, γ ≠ 0); 'par' {t(a, b, c)}; 'piani' due equazioni */
function strEqUguali(al) { return al.map(function (a, i) { return (a === 1 ? '' : a === -1 ? '−' : mn(a)) + 'xyz'[i]; }).join(' = '); }
function d3Da(forma, dati, P) {
 var v, descr, pv = [];
 if (forma === 'eq') {
  var L = dati.reduce(function (m, a) { return lcmBig(m, BigInt(Math.abs(a))); }, BigInt(1));
  v = prim(dati.map(function (a) { return C.q(L, a); }));
  descr = 'la retta di R³ di equazioni ' + strEqUguali(dati);
  pv.push('Da ' + strEqUguali(dati) + ' = t: ' + dati.map(function (a, i) { return 'xyz'[i] + ' = t/' + mn(a); }).join(', ').replace(/\/1\b/g, '').replace(/t\/−1/g, '−t') + '; un vettore direttore è v = ' + fv(v) + ' (la retta passa per l\'origine).');
 } else if (forma === 'par') {
  v = V(dati); descr = 'la retta {t' + fv(v) + ' : t ∈ R}'; pv.push('La retta passa per l\'origine con direttore v = ' + fv(v) + '.');
 } else {
  var n1 = V(dati[0]), n2 = V(dati[1]); v = prim(C.cross(n1, n2));
  descr = 'la retta di R³ di equazioni ' + strLin(n1, ['x', 'y', 'z']) + ' = 0, ' + strLin(n2, ['x', 'y', 'z']) + ' = 0';
  pv.push('La retta passa per l\'origine; un direttore è v = n₁ × n₂ = ' + fv(v) + ' (oppure risolvi il sistema con Gauss).');
 }
 P = V(P);
 var R = C.proj(P, v), k = C.div(C.dot(P, v), C.dot(v, v));
 var o = { fam: 'd3', unit: 'sim-3', titolo: BYID.d3.titolo, forma: forma, dati: dati, P: P, v: v, campo: 'testo', etichetta: 'R =',
  testo: 'Calcolare la proiezione ortogonale R del punto P = ' + fv(P) + ' sulla ' + descr.slice(3) + '.', val: R,
  atteso: k.d === BigInt(1) ? fv(R) : fq(k) + ' ' + fv(v) + ' = ' + fv(R) };
 o.passi = pv.concat(['R = (P·v / v·v) v: P·v = ' + fq(C.dot(P, v)) + ', v·v = ' + fq(C.dot(v, v)) + ', quindi R = ' + o.atteso + '.',
  'Controllo: P − R = ' + fv(C.vsub(P, R)) + ' è ortogonale a v (prodotto scalare ' + fq(C.dot(C.vsub(P, R), v)) + ').']);
 o.verifica = function (txt) {
  var x = C.parseVettore(dopoUguale(txt), 3); if (!x) return { ok: false, msg: 'Scrivi le 3 coordinate di R, per esempio (10/9, 10/9, 5/9) oppure 5/9 (2, 2, 1).', formato: true };
  return { ok: C.veq(x, R) };
 };
 return o;
}
function genD3(rnd) {
 for (var t = 0; t < 300; t++) {
  var f = rnd(), forma = f < 0.6 ? 'eq' : f < 0.8 ? 'par' : 'piani', dati;
  if (forma === 'eq') { dati = [pick(rnd, [1, 1, 1, 2, -1, -2, 3]), pick(rnd, [1, 1, 2, -1, -2, 3]), pick(rnd, [1, 2, 2, -1, -2, 3])]; if (dati.every(function (a) { return a % 2 === 0; }) || dati.every(function (a) { return a % 3 === 0; })) continue; }
  else if (forma === 'par') dati = [ri(rnd, -2, 2), ri(rnd, -2, 2), ri(rnd, -2, 2)];
  else dati = [[ri(rnd, -2, 2), ri(rnd, -2, 2), ri(rnd, -2, 2)], [ri(rnd, -2, 2), ri(rnd, -2, 2), ri(rnd, -2, 2)]];
  if (forma === 'par' && dati.every(function (x) { return !x; })) continue;
  if (forma === 'piani' && C.isNull(C.cross(V(dati[0]), V(dati[1])))) continue;
  if (forma === 'piani' && (dati[0].filter(Boolean).length < 2 || dati[1].filter(Boolean).length < 2)) continue;
  var P = [ri(rnd, -3, 3), ri(rnd, -3, 3), ri(rnd, -3, 3)];
  var o = d3Da(forma, dati, P);
  if (C.isNull(o.val) || o.val.some(function (x) { return x.d > BigInt(30); })) continue;
  if (maxAbs(prim(o.val)) > 4 && forma === 'eq') continue;
  if (C.veq(o.val, V(P))) continue; // P già sulla retta: troppo facile
  return o;
 }
 return d3Da('eq', [1, 1, 2], [2, 0, 1]);
}

/* ---- d4: base delle soluzioni di un sistema omogeneo in R⁴ (x, y, z, w) ---- */
function strSistema(A, nomi) { return A.map(function (r) { return strLin(r, nomi) + ' = 0'; }); }
function d4Da(A) {
 A = A.map(V);
 var K = C.nucleo(A).map(prim), R = C.rref(A), libere = [0, 1, 2, 3].filter(function (j) { return R.pivots.indexOf(j) < 0; });
 var o = { fam: 'd4', unit: 'sim-4', titolo: BYID.d4.titolo, A: A, campo: 'area', etichetta: 'Risposta:',
  testo: 'Determinare una base del sottospazio di R⁴ dato dalle soluzioni del sistema', sistema: strSistema(A, XYZW), base: K,
  atteso: '{' + K.map(fv).join(', ') + '}' + (K.length === 1 ? ' (o un suo multiplo ≠ 0)' : ' (o un\'altra base dello stesso sottospazio)') };
 var rr = R.R.slice(0, R.rank);
 o.passi = ['Con Gauss il sistema diventa: ' + strSistema(rr, XYZW).join(', ') + '.',
  'Variabil' + (libere.length === 1 ? 'e libera: ' : 'i libere: ') + libere.map(function (j) { return XYZW[j]; }).join(', ') + ' → le soluzioni dipendono da ' + libere.length + ' parametr' + (libere.length === 1 ? 'o' : 'i') + ', quindi la dimensione è ' + libere.length + ' (= 4 − rango ' + R.rank + ').',
  'Dando valore 1 a una variabile libera e 0 alle altre (e togliendo i denominatori) si ottiene la base ' + o.atteso + '.'];
 o.verifica = function (txt) { return verificaBase(txt, K, 4); };
 return o;
}
function genD4(rnd) {
 for (var t = 0; t < 500; t++) {
  var m = rnd() < 0.7 ? 3 : 2, A = [];
  for (var i = 0; i < m; i++) { var r = [0, 0, 0, 0], nn = ri(rnd, 2, 3); shuffle(rnd, [0, 1, 2, 3]).slice(0, nn).forEach(function (j) { r[j] = pick(rnd, [1, 1, -1, -1, 2, -2]); }); A.push(r); }
  if (C.rank(A.map(V)) !== m) continue;
  var K = C.nucleo(A.map(V)).map(prim);
  if (K.some(function (v) { return maxAbs(v) > 4; })) continue;
  if (K.some(function (v) { return v.filter(function (x) { return !C.isZ(x); }).length < 2; })) continue; // niente vettori della base canonica
  return d4Da(A);
 }
 return d4Da([[1, 1, -1, 0], [0, 1, 0, 1], [0, 0, 1, 1]]);
}

/* ---- d5: dimensioni ----
 * modelli con risposta data da un ragionamento (formula della dimensione, Grassmann); a, b, n, m numeri */
var MOD5 = {
 // A: Rⁿ → Rᵐ non iniettiva, W con Rᵐ = W + Im(A): dim Im ≤ n − 1, quindi dim W ≥ m − (n − 1) (se n − 1 ≤ m)
 minW: { calc: function (p) { return p.m - Math.min(p.n - 1, p.m); },
  testo: function (p) { return 'Sia A : ' + Rn(p.n) + ' → ' + Rn(p.m) + ' una trasformazione lineare non iniettiva. Sia W un sottospazio di ' + Rn(p.m) + ' tale che ' + Rn(p.m) + ' = W + Im(A). Sia d la minima dimensione possibile di W. Calcolare d.'; },
  passi: function (p, d) { return ['A non è iniettiva: dim Ker(A) ≥ 1, quindi dim Im(A) = ' + p.n + ' − dim Ker(A) ≤ ' + (p.n - 1) + ' (formula della dimensione).', 'Grassmann: ' + p.m + ' = dim(W + Im A) ≤ dim W + dim Im A ≤ dim W + ' + (p.n - 1) + ', quindi dim W ≥ ' + d + '.', 'Il valore ' + d + ' si raggiunge: con dim Im(A) = ' + (p.n - 1) + ' basta per W un complementare di Im(A). Dunque d = ' + d + '.']; } },
 // A: Rⁿ → Rᵐ non suriettiva (n ≥ m): dim Im ≤ m − 1, quindi dim Ker ≥ n − m + 1
 minKer: { calc: function (p) { return p.n - (p.m - 1); },
  testo: function (p) { return 'Sia A : ' + Rn(p.n) + ' → ' + Rn(p.m) + ' una trasformazione lineare non suriettiva. Sia d la minima dimensione possibile di Ker(A). Calcolare d.'; },
  passi: function (p, d) { return ['A non è suriettiva: dim Im(A) ≤ ' + (p.m - 1) + '.', 'Formula della dimensione: dim Ker(A) = ' + p.n + ' − dim Im(A) ≥ ' + p.n + ' − ' + (p.m - 1) + ' = ' + d + '.', 'Si raggiunge con una A di rango ' + (p.m - 1) + ' (per esempio che manda i primi ' + (p.m - 1) + ' vettori della base canonica nei primi ' + (p.m - 1) + ' e gli altri in 0). d = ' + d + '.']; } },
 // U, W ⊆ Rⁿ con dim a e b: dim(U ∩ W) ≥ a + b − n
 minInter: { calc: function (p) { return Math.max(0, p.a + p.b - p.n); },
  testo: function (p) { return 'Siano U e W due sottospazi di ' + Rn(p.n) + ' con dim U = ' + p.a + ' e dim W = ' + p.b + '. Sia d la minima dimensione possibile di U ∩ W. Calcolare d.'; },
  passi: function (p, d) { return ['Grassmann: dim(U ∩ W) = dim U + dim W − dim(U + W) = ' + (p.a + p.b) + ' − dim(U + W).', 'dim(U + W) ≤ ' + p.n + ' (sta in ' + Rn(p.n) + ') e ≤ ' + (p.a + p.b) + ', quindi dim(U ∩ W) ≥ ' + d + '.', 'Si raggiunge con sottospazi coordinati: U = ⟨e₁…e' + ped(p.a) + '⟩ e W generato dagli ultimi ' + p.b + ' vettori della base canonica. d = ' + d + '.']; } },
 // massima dim di U + W
 maxSomma: { calc: function (p) { return Math.min(p.n, p.a + p.b); },
  testo: function (p) { return 'Siano U e W due sottospazi di ' + Rn(p.n) + ' con dim U = ' + p.a + ' e dim W = ' + p.b + '. Sia d la massima dimensione possibile di U + W. Calcolare d.'; },
  passi: function (p, d) { return ['dim(U + W) = ' + (p.a + p.b) + ' − dim(U ∩ W) ≤ ' + (p.a + p.b) + ' (Grassmann), e U + W ⊆ ' + Rn(p.n) + ' dà dim(U + W) ≤ ' + p.n + '.', 'Si raggiunge con sottospazi coordinati il più possibile disgiunti (primi ' + p.a + ' e ultimi ' + p.b + ' vettori della base canonica). d = ' + d + '.']; } },
 // A: Rⁿ → Rᵐ iniettiva, W con W ∩ Im(A) = {0}: max dim W = m − n
 maxW: { calc: function (p) { return p.m - p.n; },
  testo: function (p) { return 'Sia A : ' + Rn(p.n) + ' → ' + Rn(p.m) + ' una trasformazione lineare iniettiva. Sia W un sottospazio di ' + Rn(p.m) + ' tale che W ∩ Im(A) = {0}. Sia d la massima dimensione possibile di W. Calcolare d.'; },
  passi: function (p, d) { return ['A iniettiva: dim Ker(A) = 0, quindi dim Im(A) = ' + p.n + '.', 'W ∩ Im(A) = {0}: per Grassmann dim W + ' + p.n + ' = dim(W + Im A) ≤ ' + p.m + ', quindi dim W ≤ ' + d + '.', 'Si raggiunge con W complementare di Im(A). d = ' + d + '.']; } },
 // A: Rⁿ → Rᵐ con dim Ker(A) = k: dim Im(A) = n − k
 dimIm: { calc: function (p) { return p.n - p.k; },
  testo: function (p) { return 'Sia A : ' + Rn(p.n) + ' → ' + Rn(p.m) + ' una trasformazione lineare con dim Ker(A) = ' + p.k + '. Sia d la dimensione di Im(A). Calcolare d.'; },
  passi: function (p, d) { return ['Formula della dimensione: dim Ker(A) + dim Im(A) = ' + p.n + ' (dimensione dello spazio di partenza).', 'd = ' + p.n + ' − ' + p.k + ' = ' + d + ' (e ' + d + ' ≤ ' + p.m + ': è possibile).']; } }
};
function d5Da(mod, p) {
 var M = MOD5[mod], d = M.calc(p);
 var o = { fam: 'd5', unit: 'sim-5', titolo: BYID.d5.titolo, campo: 'testo', etichetta: 'd =', mod: mod, par: p, val: d, testo: M.testo(p), atteso: String(d), passi: M.passi(p, d) };
 o.verifica = function (txt) { var x = leggiNumero(txt); if (!x) return { ok: false, msg: 'Scrivi un numero intero, per esempio d = 4.', formato: true }; return { ok: C.eq(x, d) }; };
 return o;
}
function genD5(rnd) {
 for (var t = 0; t < 200; t++) {
  var mod = pick(rnd, ['minW', 'minW', 'minKer', 'minInter', 'maxSomma', 'maxW', 'dimIm']), p;
  if (mod === 'minW') p = { n: ri(rnd, 2, 6), m: ri(rnd, 5, 9) };
  else if (mod === 'minKer') p = { m: ri(rnd, 2, 5), n: ri(rnd, 4, 9) };
  else if (mod === 'minInter' || mod === 'maxSomma') p = { n: ri(rnd, 4, 9), a: ri(rnd, 2, 6), b: ri(rnd, 2, 6) };
  else if (mod === 'maxW') p = { n: ri(rnd, 2, 5), m: ri(rnd, 5, 9) };
  else p = { n: ri(rnd, 3, 8), m: ri(rnd, 3, 8), k: ri(rnd, 1, 4) };
  if (mod === 'minW' && !(p.n - 1 < p.m)) continue;
  if (mod === 'minKer' && !(p.n >= p.m)) continue;
  if ((mod === 'minInter' || mod === 'maxSomma') && (p.a >= p.n || p.b >= p.n)) continue;
  if (mod === 'minInter' && p.a + p.b <= p.n) continue; // risposta 0: troppo facile
  if (mod === 'maxW' && !(p.n < p.m)) continue;
  if (mod === 'dimIm' && !(p.k < p.n && p.n - p.k <= p.m)) continue;
  return d5Da(mod, p);
 }
 return d5Da('minW', { n: 4, m: 7 });
}

/* ======================= seconda parte ======================= */
/* ---- e1: φ: R≤2[x] → R≤2[x] data sulle immagini di 1, x, x² ----
 * A = m_B,B(φ) (colonne: coordinate delle immagini). Con M = matrice di B' (colonne: coordinate dei vettori di B' in B):
 * m_B',B(φ) (B in partenza, B' in arrivo) = M⁻¹A; m_B,B'(φ) (B' in partenza, B in arrivo) = AM; m_B',B'(φ) = M⁻¹AM; φ∘φ: A². */
function strPolyCoord(c) { var P = B2(); return P.pstr(P.poly(c)); }
function e1Da(imm, Bp, quarta) {
 imm = imm.map(V); var A = colonne(imm), Mp = Bp ? colonne(Bp.map(V)) : A, Mi = inversa(Mp); if (!Mi) throw new Error('B\' non è una base');
 var R1 = A, R2 = C.matmul(Mi, A), R3 = C.matmul(A, Mp), R4 = quarta === 'BpBp' ? C.matmul(C.matmul(Mi, A), Mp) : C.matmul(A, A);
 var nomiBp = (Bp ? Bp.map(V) : imm).map(strPolyCoord), sBp = '{' + nomiBp.join(', ') + '}';
 var o = { fam: 'e1', unit: 'sim-6', titolo: BYID.e1.titolo, A: A, M: Mp, imm: imm, Bp: Bp, quarta: quarta,
  testo: 'Si consideri lo spazio vettoriale R≤2[x] dei polinomi di grado ≤ 2 a coefficienti reali. Sia φ : R≤2[x] → R≤2[x] l\'applicazione lineare data da φ(1) = ' + strPolyCoord(imm[0]) + ', φ(x) = ' + strPolyCoord(imm[1]) + ', φ(x²) = ' + strPolyCoord(imm[2]) + '.',
  parti: [
   { k: '1', tipo: 'mat', lab: 'Qual è la matrice di φ rispetto alla base ordinata B = {1, x, x²} in partenza e in arrivo?', val: R1 },
   { k: '2', tipo: 'mat', lab: 'Qual è la matrice di φ rispetto alla base ordinata B = {1, x, x²} in partenza e alla base ordinata B′ = ' + sBp + ' in arrivo?', val: R2 },
   { k: '3', tipo: 'mat', lab: 'Qual è la matrice di φ rispetto alla base ordinata B′ = ' + sBp + ' in partenza e alla base ordinata B = {1, x, x²} in arrivo?', val: R3 },
   quarta === 'BpBp' ? { k: '4', tipo: 'mat', lab: 'Qual è la matrice di φ rispetto alla base ordinata B′ in partenza e in arrivo?', val: R4 }
    : { k: '4', tipo: 'mat', lab: 'Qual è la matrice di φ ∘ φ rispetto alla base ordinata B = {1, x, x²} in partenza e in arrivo?', val: R4 }
  ] };
 var p = ['(1) Le colonne sono le coordinate in B delle immagini: φ(1) → ' + fv(imm[0]) + ', φ(x) → ' + fv(imm[1]) + ', φ(x²) → ' + fv(imm[2]) + '. A = ' + strMat(A) + ' (righe separate da |).',
  'Matrice di B′ (colonne = coordinate dei vettori di B′ nella base B): M = ' + strMat(Mp) + '; è invertibile (B′ è una base), M⁻¹ = ' + strMat(Mi) + '.',
  '(2) Partenza B, arrivo B′: le coordinate in B′ si ottengono da quelle in B moltiplicando per M⁻¹, quindi la matrice è M⁻¹A = ' + strMat(R2) + '.' + (Bp ? '' : ' Qui B′ è fatta proprio dalle immagini φ(1), φ(x), φ(x²): la j-esima colonna è il j-esimo vettore di B′ e la matrice è l\'identità, senza conti.'),
  '(3) Partenza B′, arrivo B: si passa da coordinate in B′ a coordinate in B con M e poi si applica A: AM = ' + strMat(R3) + '.' + (Bp ? '' : ' Qui M = A, quindi AM = A².'),
  quarta === 'BpBp' ? '(4) Partenza e arrivo B′: M⁻¹AM = ' + strMat(R4) + '.' : '(4) φ ∘ φ ha matrice A·A = A² = ' + strMat(R4) + ' (prodotto riga per colonna).'];
 o.passi = p;
 o.parti.forEach(function (pt) { pt.verifica = function (T) { return verificaMatrice(T, pt.val); }; pt.atteso = strMat(pt.val); });
 return o;
}
function inversa(M) {
 var n = M.length, I = M.map(function (r, i) { return r.concat(M.map(function (_, j) { return i === j ? C.ONE : C.ZERO; })); });
 var R = C.rref(I, n); if (R.rank < n || R.pivots.some(function (p, i) { return p !== i; })) return null;
 return R.R.map(function (r) { return r.slice(n); });
}
function det3(M) { return C.sub(C.add(C.add(C.mul(M[0][0], C.sub(C.mul(M[1][1], M[2][2]), C.mul(M[1][2], M[2][1]))), C.mul(M[0][2], C.sub(C.mul(M[1][0], M[2][1]), C.mul(M[1][1], M[2][0])))), C.ZERO), C.mul(M[0][1], C.sub(C.mul(M[1][0], M[2][2]), C.mul(M[1][2], M[2][0])))); }
function verificaMatrice(T, att) {
 if (!Array.isArray(T) || T.length !== att.length || T.some(function (r) { return !Array.isArray(r) || r.length !== att[0].length; })) return { ok: false, msg: 'Riempi tutte le caselle con numeri o frazioni.', formato: true };
 var M = leggiMatrice(T); if (!M) return { ok: false, msg: 'Riempi tutte le caselle con numeri o frazioni.', formato: true };
 if (meq(M, att)) return { ok: true };
 if (meq(C.trasposta(M), att)) return { ok: false, msg: 'È la trasposta: le coordinate delle immagini vanno in colonna, non in riga.' };
 return { ok: false };
}
function genE1(rnd) {
 for (var t = 0; t < 500; t++) {
  var imm = [0, 1, 2].map(function () { var v = [0, 0, 0]; shuffle(rnd, [0, 1, 2]).slice(0, ri(rnd, 1, 2)).forEach(function (j) { v[j] = pick(rnd, [1, 1, -1, 2, -2]); }); return v; });
  var A = colonne(imm.map(V)), dA = det3(A);
  if (C.isZ(dA)) continue;
  var fuoriDiag = A.reduce(function (n, r, i) { return n + r.filter(function (x, j) { return i !== j && !C.isZ(x); }).length; }, 0);
  if (fuoriDiag < 2) continue; // quasi diagonale: troppo facile
  var Bp = null;
  if (rnd() < 0.5) { // B′ diversa dalle immagini, con det ±1 (inversa intera)
   Bp = [0, 1, 2].map(function (i) { var v = [0, 0, 0]; v[i] = 1; if (i < 2 && rnd() < 0.8) v[i + 1 + Math.floor(rnd() * (2 - i))] = pick(rnd, [1, -1, 2]); return v; });
   Bp = shuffle(rnd, Bp);
   if (C.isZ(det3(colonne(Bp.map(V))))) continue;
  } else if (C.toNum(C.abs(dA)) > 6) continue;
  var o = e1Da(imm, Bp, rnd() < 0.6 ? 'comp' : 'BpBp');
  if (o.parti.some(function (pt) { return pt.val.some(function (r) { return r.some(function (x) { return x.d > BigInt(6) || C.toNum(C.abs(x)) > 12; }); }); })) continue;
  return o;
 }
 return e1Da([[0, 1, 0], [1, -1, 2], [2, 2, 0]], null, 'comp');
}

/* ---- e2: U = soluzioni di un sistema in R⁵, W = ⟨w₁, …⟩ ----
 * (1) base di U + W; (2) equazioni cartesiane di U ∩ W; (3) esiste A: R⁵ → R⁵ con …? (sì/no, motivato) */
var DOM3 = {
 // Ker(A) = U e Im(A) ∩ W = {0}: dim Im = 5 − dim U; serve (5 − dim U) + dim W ≤ 5
 kerU_imW0: { testo: 'Esiste una trasformazione lineare A : R⁵ → R⁵ tale che Ker(A) = U e Im(A) ∩ W = {0}? Se sì, descriverne una. Se no, dimostrare che non può esistere.',
  esiste: function (d) { return 5 - d.U + d.W <= 5; },
  passi: function (d, si) { return si ? ['dim Im(A) = 5 − dim Ker(A) = ' + (5 - d.U) + ' e dim W = ' + d.W + ': ' + (5 - d.U) + ' + ' + d.W + ' ≤ 5, quindi Im(A) e W possono avere intersezione {0}.', 'Costruzione: completa una base {u₁, …} di U a una base di R⁵ con vettori c₁, … e scegli ' + (5 - d.U) + ' vettori che completano una base di W a una base di R⁵ (sono indipendenti da W). Definisci A(uᵢ) = 0 e A(cⱼ) = quei vettori: Ker(A) = U e Im(A) ∩ W = {0}.'] :
   ['dim Im(A) = 5 − dim U = ' + (5 - d.U) + ' (formula della dimensione).', 'Grassmann: dim(Im A ∩ W) = ' + (5 - d.U) + ' + ' + d.W + ' − dim(Im A + W) ≥ ' + (5 - d.U + d.W) + ' − 5 = ' + (d.W - d.U) + ' > 0: l\'intersezione non può essere {0}. Non esiste.']; } },
 // Ker(A) = W e Im(A) = U: serve dim W + dim U = 5
 kerW_imU: { testo: 'Esiste una trasformazione lineare A : R⁵ → R⁵ tale che Ker(A) = W e Im(A) = U? Se sì, descriverne una. Se no, dimostrare che non può esistere.',
  esiste: function (d) { return d.U + d.W === 5; },
  passi: function (d, si) { return si ? ['Formula della dimensione: dim Ker + dim Im = 5, e dim W + dim U = ' + d.W + ' + ' + d.U + ' = 5: le dimensioni sono compatibili.', 'Costruzione: completa una base di W a una base di R⁵ con ' + d.U + ' vettori c₁, …; poni A = 0 sui vettori di W e A(cⱼ) = uⱼ (base di U). Allora Ker(A) = W e Im(A) = U.'] :
   ['Formula della dimensione: dim Ker(A) + dim Im(A) = 5, ma dim W + dim U = ' + (d.W + d.U) + ' ≠ 5. Non esiste.']; } },
 // Ker(A) = U e Im(A) = W
 kerU_imW: { testo: 'Esiste una trasformazione lineare A : R⁵ → R⁵ tale che Ker(A) = U e Im(A) = W? Se sì, descriverne una. Se no, dimostrare che non può esistere.',
  esiste: function (d) { return d.U + d.W === 5; },
  passi: function (d, si) { return si ? ['dim U + dim W = 5: compatibile con la formula della dimensione.', 'Costruzione: completa una base di U a una base di R⁵ con ' + d.W + ' vettori c₁, …; poni A = 0 su U e A(cⱼ) = wⱼ (base di W). Allora Ker(A) = U e Im(A) = W.'] :
   ['Formula della dimensione: dim Ker(A) + dim Im(A) = 5, ma dim U + dim W = ' + (d.U + d.W) + ' ≠ 5. Non esiste.']; } },
 // Ker(A) = U + W e Im(A) ⊆ U ∩ W: serve 5 − dim(U + W) ≤ dim(U ∩ W)
 kerSomma_imInter: { testo: 'Esiste una trasformazione lineare A : R⁵ → R⁵ tale che Ker(A) = U + W e Im(A) ⊆ U ∩ W? Se sì, descriverne una. Se no, dimostrare che non può esistere.',
  esiste: function (d) { return 5 - d.S <= d.I; },
  passi: function (d, si) { return si ? ['dim Im(A) = 5 − dim(U + W) = ' + (5 - d.S) + ' e dim(U ∩ W) = ' + d.I + ' ≥ ' + (5 - d.S) + ': c\'è posto.', 'Costruzione: completa una base di U + W a una base di R⁵ con ' + (5 - d.S) + ' vettor' + (5 - d.S === 1 ? 'e' : 'i') + ' c, …; poni A = 0 su U + W e manda i vettori aggiunti in vettori indipendenti di U ∩ W. Allora Ker(A) = U + W e Im(A) ⊆ U ∩ W.'] :
   ['dim Im(A) = 5 − dim(U + W) = ' + (5 - d.S) + ' (formula della dimensione), ma Im(A) ⊆ U ∩ W che ha dimensione ' + d.I + ' < ' + (5 - d.S) + '. Non esiste.']; } }
};
function sommaInter(E, Ws) {
 var U = C.nucleo(E).map(prim), S = U.concat(Ws), Mc = colonne(S), piv = C.rref(Mc).pivots;
 var baseS = piv.map(function (j) { return S[j]; });
 var N = C.nucleo(Ws), RW = N.length ? C.rref(N) : { R: [], rank: 0 }, eqW = RW.R.slice(0, RW.rank).map(prim), I = C.nucleo(E.concat(eqW)).map(prim);
 return { U: U, baseS: baseS, piv: piv, eqW: eqW, I: I, d: { U: U.length, W: C.rank(Ws), S: baseS.length, I: I.length } };
}
function e2Da(E, Ws, dom) {
 E = E.map(V); Ws = Ws.map(V);
 var si = sommaInter(E, Ws), D = DOM3[dom], esiste = D.esiste(si.d);
 var Up = si.U.map(prim), nomiU = Up.map(function (_, i) { return 'u' + ped(i + 1); }), nomiW = Ws.map(function (_, i) { return 'w' + ped(i + 1); });
 var nomiTutti = nomiU.concat(nomiW);
 var o = { fam: 'e2', unit: 'sim-7', titolo: BYID.e2.titolo, E: E, W: Ws, info: si, dom: dom, esiste: esiste,
  testo: 'Sia U il sottospazio di R⁵ delle soluzioni del sistema', sistema: strSistema(E, NOMI5),
  testo2: 'e sia W il sottospazio di R⁵ generato dai vettori ' + Ws.map(function (w, i) { return nomiW[i] + ' = ' + fv(w); }).join(', ') + '.',
  parti: [
   { k: '1', tipo: 'base', lab: 'Determinare una base di U + W.', atteso: '{' + si.baseS.map(fv).join(', ') + '} (o un\'altra base: dimensione ' + si.d.S + ')' },
   { k: '2', tipo: 'eq', lab: 'Determinare delle equazioni (cartesiane) per U ∩ W.', atteso: si.d.I === 5 ? '' : strSistema(eqMinime(si), NOMI5).join('; ') + ' (o altre ' + (5 - si.d.I) + ' equazioni indipendenti con le stesse soluzioni)' },
   { k: '3', tipo: 'sino', lab: D.testo, atteso: esiste ? 'Sì' : 'No' }
  ] };
 o.parti[0].verifica = function (txt) { return verificaBase(txt, si.baseS, 5); };
 o.parti[1].verifica = function (txt) { return verificaEquazioni(txt, si.I, 5); };
 o.parti[2].verifica = function (x) { if (x !== 'si' && x !== 'no') return { ok: false, msg: 'Scegli Sì o No.', formato: true }; return { ok: (x === 'si') === esiste }; };
 var Uu = Up.map(function (u, i) { return nomiU[i] + ' = ' + fv(u); }).join(', ');
 o.passi = [
  '(1) Base di U con Gauss (dim U = 5 − rango = ' + si.d.U + '): ' + Uu + '. Allora U + W = ⟨' + nomiTutti.join(', ') + '⟩.',
  'Metti ' + nomiTutti.join(', ') + ' nelle colonne di una matrice e riduci con Gauss: le colonne dei pivot sono ' + si.piv.map(function (j) { return nomiTutti[j]; }).join(', ') + ', quindi una base di U + W è {' + si.piv.map(function (j) { return nomiTutti[j]; }).join(', ') + '} (dimensione ' + si.d.S + ').',
  '(2) Equazioni di W: metti ' + nomiW.join(', ') + ' e un vettore generico nelle colonne e riduci; le condizioni perché il sistema abbia soluzione sono equazioni di W, per esempio (ridotte) ' + (si.eqW.length ? strSistema(si.eqW.map(prim), NOMI5).join(', ') : 'nessuna equazione (W = R⁵)') + '.',
  'U ∩ W ha come equazioni quelle di U insieme a quelle di W. Con Gauss: dim(U ∩ W) = ' + si.d.I + (si.d.I ? ', base {' + si.I.map(prim).map(fv).join(', ') + '}' : ' (U ∩ W = {0})') + '. Bastano ' + (5 - si.d.I) + ' equazioni indipendenti, per esempio ' + strSistema(eqMinime(si), NOMI5).join('; ') + '.',
  'Controllo con Grassmann: dim U + dim W = ' + (si.d.U + si.d.W) + ' = dim(U + W) + dim(U ∩ W) = ' + si.d.S + ' + ' + si.d.I + '.'
 ].concat(D.passi(si.d, esiste).map(function (s, i) { return (i ? '' : '(3) ' + (esiste ? 'Sì. ' : 'No. ')) + s; }));
 return o;
}
/* equazioni "minime" di U ∩ W: righe indipendenti della forma ridotta del sistema completo */
function eqMinime(si) {
 var N = si.I.length ? C.nucleo(si.I) : [0, 1, 2, 3, 4].map(function (i) { var r = zero(5); r[i] = C.ONE; return r; });
 var R = C.rref(N); return R.R.slice(0, R.rank).map(prim);
}
function genE2(rnd) {
 for (var t = 0; t < 800; t++) {
  var E = [];
  for (var i = 0; i < 3; i++) { var r = [0, 0, 0, 0, 0]; shuffle(rnd, [0, 1, 2, 3, 4]).slice(0, ri(rnd, 2, 4)).forEach(function (j) { r[j] = pick(rnd, [1, 1, -1, -1, 2, -2]); }); E.push(r); }
  if (C.rank(E.map(V)) !== 3) continue;
  var U = C.nucleo(E.map(V)).map(prim);
  if (U.some(function (v) { return maxAbs(v) > 6; })) continue;
  var tipo = rnd(), Ws = [], k1 = ri(rnd, -1, 1) || 1, k2 = ri(rnd, -1, 1);
  var inU = C.vadd(C.vscale(C.q(k1), U[0]), C.vscale(C.q(k2), U[1]));
  function rnd5() { return [0, 1, 2, 3, 4].map(function () { return ri(rnd, -1, 2); }); }
  if (tipo < 0.55) Ws = [inU, V(rnd5())];
  else if (tipo < 0.75) Ws = [V(rnd5()), V(rnd5())];
  else Ws = [inU, V(rnd5()), V(rnd5())];
  Ws = shuffle(rnd, Ws.map(prim));
  if (Ws.some(function (w) { return C.isNull(w) || maxAbs(w) > 4; }) || C.rank(Ws) !== Ws.length) continue;
  var dom = pick(rnd, ['kerU_imW0', 'kerU_imW0', 'kerW_imU', 'kerU_imW', 'kerSomma_imInter']);
  var o = e2Da(E, Ws, dom), s = o.info;
  if (s.I.some(function (v) { return maxAbs(prim(v)) > 6; })) continue;
  if (eqMinime(o.info).some(function (v) { return maxAbs(v) > 6; })) continue;
  return o;
 }
 return e2Da([[1, 0, 1, -2, 1], [0, 1, -1, -1, 0], [2, 1, 0, 0, -1]], [[-1, 3, 2, 1, 1], [0, 1, 1, 0, -1]], 'kerU_imW0');
}

/* ======================= il compitino vero del 18/02/2026 ======================= */
var VERO = {
 V1: function () { var Z = B1(); return [d1Da([0, 4, -4], [-1, -4]), d2Da(0, Z.Z(2, 1), Z.Z(1, 2)), d3Da('eq', [1, 1, 2], [2, 0, 1]), d4Da([[1, 1, -1, 0], [0, 1, 0, 1], [0, 0, 1, 1]]), d5Da('minW', { n: 4, m: 7 })]; },
 V2: function () { var Z = B1(); return [d1Da([0, 4, -4], [1, 4]), d2Da(0, Z.Z(1, 2), Z.Z(1, -2)), d3Da('eq', [1, 1, 2], [2, 0, 2]), d4Da([[1, -1, -1, 0], [0, 1, 0, 1], [0, 0, 1, 1]]), d5Da('minW', { n: 3, m: 8 })]; },
 V3: function () { var Z = B1(); return [d1Da([0, { q: 16 }], [1, 4]), d2Da(1, Z.Z(1, 2), Z.Z(2, 1)), d3Da('eq', [1, 1, 2], [2, 0, -1]), d4Da([[1, 1, -1, 0], [0, 1, 0, -1], [0, 0, 1, 1]]), d5Da('minW', { n: 5, m: 7 })]; }
};
function secondaVera() {
 var e2 = e2Da([[1, 0, 1, -2, 1], [0, 1, -1, -1, 0], [2, 1, 0, 0, -1]], [[-1, 3, 2, 1, 1], [0, 1, 1, 0, -1]], 'kerU_imW0');
 e2.passi.push('Soluzione del prof: {u₁, u₂, e₁, e₂, e₃} e {w₁, w₂, e₁, e₂, e₃} sono basi di R⁵ (e₁, e₂, e₃ della base canonica); A è l\'unica trasformazione lineare con A(u₁) = A(u₂) = 0, A(e₁) = e₁, A(e₂) = e₂, A(e₃) = e₃: Ker(A) = U e Im(A) ∩ W = ⟨e₁, e₂, e₃⟩ ∩ W = {0}.');
 return [e1Da([[0, 1, 0], [1, -1, 2], [2, 2, 0]], null, 'comp'), e2];
}
/* compitino completo di un codice: numero (seme) oppure 'V1', 'V2', 'V3' */
function componi(code) {
 var c = String(code).toUpperCase();
 if (VERO[c]) return { code: c, vero: true, prima: VERO[c](), seconda: secondaVera() };
 var seed = parseInt(c, 10) || 1, rnd = rng(seed);
 var prima = [genD1(rnd), genD2(rnd), genD3(rnd), genD4(rnd), genD5(rnd)], seconda = [genE1(rnd), genE2(rnd)];
 return { code: String(seed), vero: false, prima: prima, seconda: seconda };
}
var GEN = { d1: genD1, d2: genD2, d3: genD3, d4: genD4, d5: genD5, e1: genE1, e2: genE2 };
function genera(fam, seed) { return GEN[fam](typeof seed === 'function' ? seed : rng(seed)); }
var N1 = 5, MIN1 = 4, DUR1 = 40, DUR2 = 120;
function correggiPrima(prima, risp) { return prima.map(function (q, i) { var x = risp && risp[i]; return x === undefined || String(x).trim() === '' ? { ok: false, vuota: true } : q.verifica(x); }); }
function contaGiuste(es) { return es.filter(function (e) { return e.ok; }).length; }

/* ======================= interfaccia ======================= */
function h(tag, a, kids) {
 var e = document.createElement(tag); a = a || {};
 Object.keys(a).forEach(function (k) { if (k === 'text') e.textContent = a[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]); });
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return e;
}
var CSS = '.a8{color:var(--tx)}.a8 .pan{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;margin-bottom:12px}' +
 '.a8 h3{color:var(--hd);margin:0 0 6px;font-size:16px}.a8 .nt{color:var(--mu);font-size:13px;line-height:1.45}.a8 .eb{border:1px solid var(--bd);background:#222b4d;color:var(--tx);border-radius:8px;padding:6px 10px;cursor:pointer;margin:3px 4px 3px 0;font:inherit;font-size:14px}' +
 '.a8 .eb.on{background:var(--ac);border-color:var(--ac);color:#fff}.a8 .eb.pr{border-color:var(--hd);font-weight:600}.a8 .eb:disabled{opacity:.6;cursor:default}' +
 '.a8 .tx{background:#0f1730;border:1px solid var(--bd);border-radius:8px;padding:8px 10px;margin:6px 0;font-size:15px;line-height:1.5;white-space:pre-line}' +
 '.a8 .sis{display:inline-block;border-left:2px solid var(--tx);padding:2px 10px;margin:4px 0 4px 12px;font-family:inherit;line-height:1.6}' +
 '.a8 .rq{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:6px 0}.a8 .rq .l{font-weight:600;color:var(--mu)}' +
 '.a8 input[type=text],.a8 textarea{font:inherit;font-size:15px;padding:6px 8px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);min-width:0}.a8 input[type=text]{width:min(340px,100%)}.a8 textarea{width:min(520px,100%);min-height:62px}' +
 '.a8 .mx{display:inline-grid;grid-template-columns:repeat(3,64px);gap:4px;border-left:2px solid var(--tx);border-right:2px solid var(--tx);padding:2px 6px;border-radius:4px}.a8 .mx input{width:64px;text-align:center}' +
 '.a8 .ok{color:var(--ok);font-weight:600}.a8 .no{color:var(--rv);font-weight:600}.a8 .av{color:#ffd24a}.a8 ol{margin:6px 0;padding-left:22px}.a8 li{margin:4px 0;line-height:1.45}' +
 '.a8 .clock{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;background:var(--card);border:1px solid var(--hd);border-radius:10px;padding:8px 12px;margin-bottom:10px}' +
 '.a8 .clock b{font-size:22px;font-variant-numeric:tabular-nums}.a8 .clock.poco b{color:var(--rv)}.a8 table{border-collapse:collapse;width:100%}.a8 td,.a8 th{border-bottom:1px solid var(--bd);padding:4px 6px;text-align:left;font-size:14px}' +
 '.a8 .esito{font-size:30px;font-weight:700;color:var(--hd)}.a8 .riq{border:1px solid var(--hd);border-radius:8px;padding:8px;margin-top:6px}';
function store() { try { return g.localStorage; } catch (e) { return null; } }
function leggi(k, d) { var s = store(); if (!s) return d; try { var v = JSON.parse(s.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
function scrivi(k, v) { var s = store(); if (s) try { s.setItem(k, JSON.stringify(v)); } catch (e) { /* spazio pieno: si continua */ } }
var KSIM = 'sito_uni_alg_b8_sim', KSTO = 'sito_uni_alg_b8_storico';
function mmss(ms) { var s = Math.max(0, Math.round(ms / 1000)), hh = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (hh ? hh + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(ss).padStart(2, '0'); }
function oggi() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

/* testo di una domanda (con il sistema in colonna, se c'è) */
function boxTesto(q, testo2) {
 var d = h('div', { class: 'tx' }); d.appendChild(document.createTextNode(q.testo));
 if (q.sistema) { var s = h('div', { class: 'sis' }); q.sistema.forEach(function (r) { s.appendChild(h('div', { text: r })); }); d.appendChild(h('div', {}, [s])); }
 if (testo2) d.appendChild(h('div', { text: testo2 }));
 return d;
}
/* campo di risposta libera; cb(valore) */
function campo(tipo, iniziale, cb, ph) {
 var inp = tipo === 'area' || tipo === 'base' || tipo === 'eq' ? h('textarea', { placeholder: ph || '' }) : h('input', { type: 'text', placeholder: ph || '', autocomplete: 'off', spellcheck: 'false' });
 inp.value = iniziale || ''; inp.addEventListener('input', function () { cb(inp.value); }); return inp;
}
function griglia(iniziale, cb) {
 var T = iniziale && iniziale.length === 3 ? iniziale.map(function (r) { return r.slice(); }) : [['', '', ''], ['', '', ''], ['', '', '']];
 var d = h('div', { class: 'mx' });
 T.forEach(function (r, i) { r.forEach(function (x, j) { var inp = h('input', { type: 'text', autocomplete: 'off', 'aria-label': 'riga ' + (i + 1) + ', colonna ' + (j + 1) }); inp.value = x; inp.addEventListener('input', function () { T[i][j] = inp.value; cb(T); }); d.appendChild(inp); }); });
 return d;
}
function sino(iniziale, cb) {
 var d = h('span'), bs = [['si', 'Sì'], ['no', 'No']].map(function (p) { var b = h('button', { class: 'eb' + (iniziale === p[0] ? ' on' : ''), text: p[1], onclick: function () { bs.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); cb(p[0]); } }); d.appendChild(b); return b; });
 return d;
}
var PH = { poly: 'es. x + 4', d2: 'es. (53/25, 29/25)', d3: 'es. 5/9 (2, 2, 1)', area: 'es. (0, 1, 1, −1) — più vettori separati da virgole, ; o a capo', d5: 'es. 4', base: 'es. (1, 0, 2, 0, −1), (0, 1, 1, 0, 0) …', eq: 'una per riga, es. x1 + x4 = 0' };
function phDi(q) { return q.fam === 'd1' ? PH.poly : q.fam === 'd2' ? PH.d2 : q.fam === 'd3' ? PH.d3 : q.fam === 'd4' ? PH.area : PH.d5; }
function listaPassi(passi) { var ol = h('ol'); passi.forEach(function (s) { ol.appendChild(h('li', { text: s })); }); return ol; }
function esitoTxt(e) { return e.vuota ? 'lasciata in bianco' : e.ok ? '✓ giusta' + (e.avviso ? ' · ' + e.avviso : '') : '✗ sbagliata' + (e.msg ? ': ' + e.msg : ''); }

function mount(el, opts) {
 opts = opts || {}; el.innerHTML = '';
 var root = h('div', { class: 'a8' }); root.appendChild(h('style', { text: CSS })); el.appendChild(root);
 var nav = h('div', { class: 'pan' }), corpo = h('div'), n = 0, timer = null;
 root.appendChild(nav); root.appendChild(corpo);
 function report(fam, ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b8-' + fam + '-' + (++n), ok); }
 function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
 nav.appendChild(h('h3', { text: '📝 Compitino di Algebra lineare · simulatore' }));
 nav.appendChild(h('div', { class: 'nt', text: 'Simulazione completa (prima parte 40 minuti, seconda parte 2 ore) oppure allenamento su un tipo di domanda alla volta, con numeri sempre nuovi.' }));
 var bSim = h('button', { class: 'eb', text: '⏱ Simulazione completa', onclick: function () { vai('sim'); } });
 nav.appendChild(bSim);
 var bF = {}; FAM.forEach(function (f) { bF[f.id] = h('button', { class: 'eb', text: f.titolo.replace(' · ', ': '), onclick: function () { vai(f.id); } }); nav.appendChild(bF[f.id]); });
 function vai(t) {
  stopTimer(); bSim.classList.toggle('on', t === 'sim'); FAM.forEach(function (f) { bF[f.id].classList.toggle('on', f.id === t); });
  if (t === 'sim') simulazione(); else allena(t);
 }

 /* ---------- allenamento su una famiglia ---------- */
 function allena(fam) {
  corpo.innerHTML = '';
  var q = genera(fam, 1 + Math.floor(Math.random() * 2e9)), box = h('div', { class: 'pan' }), fatto = false;
  box.appendChild(h('h3', { text: BYID[fam].titolo }));
  box.appendChild(boxTesto(q, q.testo2));
  var sol = h('div', { style: 'display:none' }, [h('div', { class: 'nt', text: 'Soluzione passo passo' }), listaPassi(q.passi)]);
  if (!q.parti) {
   var val = '', es = h('div'), inp = campo(q.campo, '', function (v) { val = v; }, phDi(q));
   box.appendChild(h('div', { class: 'rq' }, [h('span', { class: 'l', text: q.etichetta }), inp]));
   box.appendChild(h('button', { class: 'eb pr', text: 'Verifica', onclick: function () {
    var e = q.verifica(val); es.className = e.ok ? 'ok' : e.formato ? 'av' : 'no';
    es.textContent = e.ok ? '✓ Giusto' + (e.avviso ? '. ' + e.avviso : '') + ' (risposta del sito: ' + q.atteso + ')' : e.formato ? e.msg : '✗ No' + (e.msg ? ': ' + e.msg : '') + '. Riprova o guarda la soluzione.';
    if (!e.formato && !fatto) { fatto = true; report(fam, e.ok); }
   } }));
   box.appendChild(es);
  } else {
   q.parti.forEach(function (pt) {
    var v = pt.tipo === 'mat' ? null : '', es = h('div'), w;
    if (pt.tipo === 'mat') w = griglia(null, function (T) { v = T; });
    else if (pt.tipo === 'sino') w = sino(null, function (x) { v = x; });
    else w = campo(pt.tipo, '', function (x) { v = x; }, PH[pt.tipo]);
    var fp = false;
    box.appendChild(h('div', { class: 'riq' }, [h('div', { text: '(' + pt.k + ') ' + pt.lab }), w,
     h('button', { class: 'eb pr', text: 'Verifica', onclick: function () {
      var e = pt.verifica(v || ''); es.className = e.ok ? 'ok' : e.formato ? 'av' : 'no';
      es.textContent = e.ok ? '✓ Giusto' + (pt.tipo === 'sino' ? ': ora controlla la motivazione sulla soluzione.' : '') : e.formato ? e.msg : '✗ No' + (e.msg ? ': ' + e.msg : '') + '.';
      if (!e.formato && !fp) { fp = true; report(fam, e.ok); }
     } }), es]));
   });
  }
  box.appendChild(h('button', { class: 'eb', text: 'Mostra / nascondi soluzione', onclick: function () { sol.style.display = sol.style.display === 'none' ? '' : 'none'; } }));
  box.appendChild(h('button', { class: 'eb pr', text: '🎲 Nuovi numeri', onclick: function () { allena(fam); } }));
  box.appendChild(sol);
  corpo.appendChild(box);
 }

 /* ---------- simulazione ---------- */
 var st = leggi(KSIM, null), CP = null;
 function salva() { scrivi(KSIM, st); }
 function orologio(label, fine, scaduto) {
  var c = h('div', { class: 'clock' }), b = h('b');
  c.appendChild(h('span', { text: label })); c.appendChild(b);
  function tick() { if (!document.body.contains(c)) { stopTimer(); return; } var r = fine - Date.now(); b.textContent = mmss(r); c.classList.toggle('poco', r < 5 * 60000); if (r <= 0) { stopTimer(); scaduto(); } }
  stopTimer(); timer = setInterval(tick, 1000); b.textContent = mmss(fine - Date.now());
  return c;
 }
 function nuova(code) { st = { code: code, fase: 'p1', fine1: Date.now() + DUR1 * 60000, r1: {}, r2: {} }; salva(); CP = componi(code); prima(); }
 function simulazione() {
  if (st && st.code) {
   try { CP = componi(st.code); } catch (e) { st = null; }
   if (st && st.fase === 'p1') { if (Date.now() >= st.fine1) consegna1(); else prima(); return; }
   if (st && st.fase === 'p2') { if (Date.now() >= st.fine2) consegna2(); else seconda(); return; }
   if (st && st.fase === 'esito1') { esito1(); return; }
   if (st && st.fase === 'fine') { fine(); return; }
  }
  inizio();
 }
 function inizio() {
  stopTimer(); corpo.innerHTML = '';
  var p = h('div', { class: 'pan' });
  p.appendChild(h('h3', { text: '⏱ Simulazione del compitino' }));
  var ol = h('ol');
  ['Prima parte: 5 domande in 40 minuti. Si scrive solo la risposta nel riquadro, senza spiegazioni. Alla seconda parte si accede con almeno 4 risposte giuste.',
   'Seconda parte: 2 esercizi in 2 ore. All\'esame vanno motivate tutte le risposte: qui scrivi i risultati e, alla consegna, confronti il tuo svolgimento con la soluzione passo passo.',
   'Niente appunti né calcolatrice: lavora su carta, come all\'esame.'].forEach(function (s) { ol.appendChild(h('li', { text: s })); });
  p.appendChild(ol);
  p.appendChild(h('div', { class: 'nt', text: 'Correzione per sostanza: una base è giusta se genera lo stesso sottospazio (vettori giusti in numero, indipendenti, nel sottospazio), il MCD anche se moltiplicato per una costante (con l\'avviso di scriverlo monico), le equazioni se hanno le stesse soluzioni. Il formato e le domande vengono dal compitino del 18/02/2026; la seconda parte non ha un voto (il compitino non dà i punteggi).' }));
  var cod = h('input', { type: 'text', placeholder: 'casuale', style: 'width:110px' });
  p.appendChild(h('div', { class: 'rq' }, [h('span', { class: 'nt', text: 'Codice (vuoto = numeri nuovi; un numero già usato rifà lo stesso compitino):' }), cod]));
  p.appendChild(h('button', { class: 'eb pr', text: '▶ Inizia (numeri nuovi)', onclick: function () { var c = parseInt(String(cod.value).replace(/\D/g, ''), 10) || (1 + Math.floor(Math.random() * 99999)); nuova(String(c)); } }));
  ['V1', 'V2', 'V3'].forEach(function (v) { p.appendChild(h('button', { class: 'eb', text: 'Compitino vero 18/02/2026 · versione ' + v.slice(1), onclick: function () { nuova(v); } })); });
  corpo.appendChild(p);
  var sto = leggi(KSTO, []);
  if (sto.length) {
   var tb = h('table'); tb.appendChild(h('tr', {}, ['Data', 'Codice', 'Prima parte', 'Seconda parte'].map(function (x) { return h('th', { text: x }); })));
   sto.slice().reverse().forEach(function (x) { tb.appendChild(h('tr', {}, [x.d.split('-').reverse().join('/'), x.code, x.p1 + '/5' + (x.p1 >= MIN1 ? ' ✓' : ' (< 4)'), x.p2 === null ? '—' : x.p2 + '/' + x.n2].map(function (y) { return h('td', { text: String(y) }); }))); });
   corpo.appendChild(h('div', { class: 'pan' }, [h('h3', { text: 'Le tue simulazioni' }), tb]));
  }
 }
 function nomeCode() { return CP.vero ? 'compitino del 18/02/2026, versione ' + CP.code.slice(1) : 'compitino n. ' + CP.code; }
 function prima() {
  corpo.innerHTML = '';
  corpo.appendChild(orologio('Prima parte · ' + nomeCode(), st.fine1, consegna1));
  corpo.appendChild(h('div', { class: 'pan nt', text: 'Scrivi solo la risposta. Tutto resta salvato anche se ricarichi la pagina; allo scadere dei 40 minuti la prima parte viene consegnata da sola.' }));
  CP.prima.forEach(function (q, i) {
   var p = h('div', { class: 'pan' });
   p.appendChild(h('h3', { text: 'Domanda ' + (i + 1) + '.' }));
   p.appendChild(boxTesto(q));
   p.appendChild(h('div', { class: 'rq riq' }, [h('span', { class: 'l', text: q.etichetta }), campo(q.campo, st.r1[i], function (v) { st.r1[i] = v; salva(); }, phDi(q))]));
   corpo.appendChild(p);
  });
  corpo.appendChild(h('div', { class: 'pan' }, [h('button', { class: 'eb pr', text: 'Consegna la prima parte', onclick: function () { if (!g.confirm || g.confirm('Consegnare la prima parte?')) consegna1(); } })]));
  g.scrollTo && g.scrollTo(0, 0);
 }
 function consegna1() {
  stopTimer(); if (st.fase !== 'p1') return;
  var es = correggiPrima(CP.prima, st.r1);
  es.forEach(function (e, i) { report(CP.prima[i].fam, e.ok); });
  st.fase = 'esito1'; st.p1 = contaGiuste(es); salva(); esito1();
 }
 function esito1() {
  stopTimer(); corpo.innerHTML = '';
  var es = correggiPrima(CP.prima, st.r1), k = contaGiuste(es), p = h('div', { class: 'pan' });
  p.appendChild(h('h3', { text: 'Prima parte · ' + nomeCode() }));
  p.appendChild(h('div', { class: 'esito', text: k + '/5' }));
  p.appendChild(h('div', { class: k >= MIN1 ? 'ok' : 'no', text: k >= MIN1 ? 'Almeno 4 giuste: accedi alla seconda parte.' : 'Meno di 4 giuste: all\'esame non accederesti alla seconda parte. Qui puoi continuare lo stesso per allenarti.' }));
  corpo.appendChild(p);
  corpo.appendChild(correzionePrima(es));
  corpo.appendChild(h('div', { class: 'pan' }, [
   h('button', { class: 'eb pr', text: '▶ Seconda parte (2 ore)', onclick: function () { st.fase = 'p2'; st.fine2 = Date.now() + DUR2 * 60000; salva(); seconda(); } }),
   h('button', { class: 'eb', text: 'Chiudi qui (senza seconda parte)', onclick: function () { chiudi(null); } })]));
  g.scrollTo && g.scrollTo(0, 0);
 }
 function correzionePrima(es) {
  var tp = h('div', { class: 'pan' }); tp.appendChild(h('h3', { text: 'Correzione della prima parte' }));
  CP.prima.forEach(function (q, i) {
   var e = es[i], d = h('details', {});
   d.appendChild(h('summary', {}, [h('span', { class: e.ok ? 'ok' : 'no', text: e.ok ? '✓ ' : '✗ ' }), 'Domanda ' + (i + 1) + ' · ' + BYID[q.fam].titolo.split(' · ')[1]]));
   d.appendChild(boxTesto(q));
   d.appendChild(h('div', { text: 'Tua risposta: ' + (st.r1[i] && String(st.r1[i]).trim() ? st.r1[i] : '—') + ' → ' + esitoTxt(e) }));
   d.appendChild(h('div', { text: 'Risposta: ' + q.atteso }));
   d.appendChild(listaPassi(q.passi));
   if (!e.ok) d.open = true;
   tp.appendChild(d);
  });
  return tp;
 }
 function seconda() {
  corpo.innerHTML = '';
  corpo.appendChild(orologio('Seconda parte · ' + nomeCode(), st.fine2, consegna2));
  corpo.appendChild(h('div', { class: 'pan nt', text: 'All\'esame si consegna lo svolgimento motivato su fogli protocollo: fallo su carta. Qui scrivi i risultati, che il sito controlla alla consegna; poi confronta le tue motivazioni con la soluzione passo passo.' }));
  CP.seconda.forEach(function (q, i) {
   var p = h('div', { class: 'pan' });
   p.appendChild(h('h3', { text: 'Esercizio ' + (i + 1) + '.' }));
   p.appendChild(boxTesto(q, q.testo2));
   q.parti.forEach(function (pt) {
    var key = i + '-' + pt.k, w;
    if (pt.tipo === 'mat') w = griglia(st.r2[key], function (T) { st.r2[key] = T; salva(); });
    else if (pt.tipo === 'sino') w = sino(st.r2[key], function (x) { st.r2[key] = x; salva(); });
    else w = campo(pt.tipo, st.r2[key], function (x) { st.r2[key] = x; salva(); }, PH[pt.tipo]);
    p.appendChild(h('div', { class: 'riq' }, [h('div', { text: '(' + pt.k + ') ' + pt.lab }), w]));
   });
   corpo.appendChild(p);
  });
  corpo.appendChild(h('div', { class: 'pan' }, [h('button', { class: 'eb pr', text: 'Consegna la seconda parte', onclick: function () { if (!g.confirm || g.confirm('Consegnare la seconda parte?')) consegna2(); } })]));
  g.scrollTo && g.scrollTo(0, 0);
 }
 function esitiSeconda() { return CP.seconda.map(function (q, i) { return q.parti.map(function (pt) { var x = st.r2[i + '-' + pt.k]; return x === undefined || x === '' ? { ok: false, vuota: true } : pt.verifica(x); }); }); }
 function consegna2() {
  stopTimer(); if (st.fase !== 'p2') return;
  var es = esitiSeconda();
  es.forEach(function (lst, i) { report(CP.seconda[i].fam, lst.every(function (e) { return e.ok; })); });
  chiudi(es);
 }
 function chiudi(es2) {
  var sto = leggi(KSTO, []), n2 = CP.seconda.reduce(function (a, q) { return a + q.parti.length; }, 0);
  sto.push({ d: oggi(), code: CP.vero ? CP.code + ' (vero)' : CP.code, p1: st.p1, p2: es2 ? es2.reduce(function (a, l) { return a + contaGiuste(l); }, 0) : null, n2: n2 });
  scrivi(KSTO, sto.slice(-50));
  st.fase = 'fine'; st.con2 = !!es2; salva(); fine();
 }
 function fine() {
  stopTimer(); corpo.innerHTML = '';
  var es1 = correggiPrima(CP.prima, st.r1), k1 = contaGiuste(es1), top = h('div', { class: 'pan' });
  top.appendChild(h('h3', { text: 'Risultato · ' + nomeCode() }));
  top.appendChild(h('div', { text: 'Prima parte: ' + k1 + '/5 ' + (k1 >= MIN1 ? '✓ (almeno 4)' : '(meno di 4: all\'esame niente seconda parte)') }));
  var es2 = st.con2 ? esitiSeconda() : null;
  if (es2) top.appendChild(h('div', { text: 'Seconda parte: ' + es2.reduce(function (a, l) { return a + contaGiuste(l); }, 0) + ' risultati giusti su ' + es2.reduce(function (a, l) { return a + l.length; }, 0) + '. Il voto vero dipende anche dalle motivazioni: confrontale con la soluzione qui sotto.' }));
  top.appendChild(h('div', { class: 'nt', text: 'Gli errori hanno rimesso "da rivedere" gli argomenti di questo blocco (scheda Argomenti).' }));
  top.appendChild(h('button', { class: 'eb pr', text: 'Nuova simulazione', onclick: function () { st = null; scrivi(KSIM, null); inizio(); } }));
  var c = st.code; top.appendChild(h('button', { class: 'eb', text: 'Rifai lo stesso (' + (CP.vero ? 'versione ' + c.slice(1) : 'n. ' + c) + ')', onclick: function () { nuova(c); } }));
  corpo.appendChild(top);
  corpo.appendChild(correzionePrima(es1));
  CP.seconda.forEach(function (q, i) {
   var box = h('div', { class: 'pan' });
   box.appendChild(h('h3', { text: 'Esercizio ' + (i + 1) + ' · soluzione' }));
   box.appendChild(boxTesto(q, q.testo2));
   q.parti.forEach(function (pt, j) {
    var x = st.r2[i + '-' + pt.k], e = es2 ? es2[i][j] : null;
    var tua = pt.tipo === 'mat' ? (x ? '[' + x.map(function (r) { return r.join(' '); }).join(' | ') + ']' : '—') : pt.tipo === 'sino' ? (x === 'si' ? 'Sì' : x === 'no' ? 'No' : '—') : (x || '—');
    box.appendChild(h('div', { class: 'riq' }, [h('div', { text: '(' + pt.k + ') ' + pt.lab }),
     h('div', { text: 'Tua: ' + tua + (e ? ' → ' + esitoTxt(e) : '') }), h('div', { text: 'Risposta: ' + (pt.atteso || '—') + (pt.tipo === 'mat' ? ' (righe separate da |)' : '') })]));
   });
   box.appendChild(h('div', { class: 'nt', text: 'Soluzione passo passo (confronta le tue motivazioni):' }));
   box.appendChild(listaPassi(q.passi));
   corpo.appendChild(box);
  });
  g.scrollTo && g.scrollTo(0, 0);
 }
 var t0 = opts.tool && (opts.tool === 'sim' || BYID[opts.tool]) ? opts.tool : 'sim';
 vai(t0);
}

var TOOLS = [{ id: 'sim', title: 'Simulazione completa del compitino', units: [] }] // la simulazione non ha un'unità sua: gli esiti vanno alle famiglie d1…e2
.concat(FAM.map(function (f) { return { id: f.id, title: 'Allenamento: ' + f.titolo, units: [f.unit] }; }));
g.AtlasAlgB8 = { version: '1.0', tools: TOOLS, mount: mount,
 _core: { rng: rng, FAM: FAM, GEN: GEN, genera: genera, componi: componi, VERO: VERO, secondaVera: secondaVera, d1Da: d1Da, d2Da: d2Da, d3Da: d3Da, d4Da: d4Da, d5Da: d5Da, e1Da: e1Da, e2Da: e2Da, MOD5: MOD5, DOM3: DOM3, FORME2: FORME2,
  leggiLista: leggiLista, leggiEquazione: leggiEquazione, leggiEquazioni: leggiEquazioni, leggiNumero: leggiNumero, leggiMatrice: leggiMatrice, verificaBase: verificaBase, verificaEquazioni: verificaEquazioni, verificaMatrice: verificaMatrice,
  inversa: inversa, det3: det3, eqMinime: eqMinime, sommaInter: sommaInter, correggiPrima: correggiPrima, contaGiuste: contaGiuste, N1: N1, MIN1: MIN1, DUR1: DUR1, DUR2: DUR2, TOOLS: TOOLS } };
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB8;
})(typeof window !== 'undefined' ? window : globalThis);
