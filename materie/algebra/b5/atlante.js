/* Algebra lineare · Blocco 5 · Laboratori: Span e indipendenza (lab_span.js) e Somma e intersezione di sottospazi (lab_somma.js). Nucleo, immagine e preimmagini sta in un modulo suo, AtlasAlgB5N (lab_nucleo.js).
 * Qui stanno i conti provati dai test, in frazioni esatte (AlgCore): span, relazioni, vettori superflui, sottospazi dati da generatori o da equazioni, U + W, U ∩ W, nucleo, immagine,
 * A(Z) e A⁻¹(Y) in R³, e i generatori delle domande di prima (id e tool nascosti restano validi).
 * Esiti con opts.onResult('atlas-b5-<tool>-<n>', ok), <tool> = uno dei tool nascosti. Test: tests/atlante_algebra_b5_test.js. */
(function (g) {
'use strict';
var C = g.AlgCore || (typeof require !== 'undefined' ? require('../core/esatto.js') : null);
var V = C.V;
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function mescola(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function fq(x) { return C.str(x).replace(/-/g, '−'); }
function fv(v) { return '(' + v.map(fq).join(', ') + ')'; }
var PED = '₀₁₂₃₄₅₆₇₈₉';
function ped(n) { return String(n).split('').map(function (c) { return PED[+c]; }).join(''); }
function nomeV(i) { return 'v' + ped(i + 1); }
var ID3 = [V([1, 0, 0]), V([0, 1, 0]), V([0, 0, 1])];

/* ================= parte pura (testata) ================= */
/* lista di vettori: "1 2 3; 0 1 1" oppure una riga per vettore → {vs} o {err} */
function parseLista(txt, n) {
 n = n || 3;
 var parti = String(txt).split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(Boolean);
 if (!parti.length) return { err: 'Scrivi almeno un vettore, es. 1 2 −1 (più vettori separati da ;).' };
 if (parti.length > 6) return { err: 'Al massimo 6 vettori.' };
 var vs = [];
 for (var i = 0; i < parti.length; i++) { var v = C.parseVettore(parti[i], n); if (!v) return { err: 'Vettore ' + (i + 1) + ': servono ' + n + ' coordinate (es. 1 −2 3/4).' }; vs.push(v); }
 return { vs: vs };
}
/* equazioni di piani per l'origine: "x + 2y − 2z = 0; z = 0" oppure righe di coefficienti "1 2 -2" → {eq: normali} o {err} */
function parseEquazioni(txt) {
 var parti = String(txt).split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(Boolean);
 if (!parti.length) return { err: 'Scrivi almeno un\'equazione, es. x + 2y − 2z = 0.' };
 if (parti.length > 4) return { err: 'Al massimo 4 equazioni.' };
 var eq = [];
 for (var i = 0; i < parti.length; i++) {
  var s = parti[i], n;
  if (/[xyz]/i.test(s)) {
   var p = C.parsePiano(s.toLowerCase()); if (!p) return { err: 'Equazione ' + (i + 1) + ': non la capisco (es. x + 2y − 2z = 0).' };
   if (!C.isZ(p.d)) return { err: 'Equazione ' + (i + 1) + ': il piano non passa per l\'origine (termine noto ≠ 0), quindi non è un sottospazio. Scrivi "… = 0".' };
   n = p.n;
  } else {
   n = C.parseVettore(s, 3); if (!n) return { err: 'Equazione ' + (i + 1) + ': scrivila come x + 2y − 2z = 0 oppure come coefficienti 1 2 −2.' };
   if (C.isNull(n)) return { err: 'Equazione ' + (i + 1) + ': 0 = 0 non è un\'equazione utile.' };
  }
  eq.push(n);
 }
 return { eq: eq };
}
/* che cosa generano i vettori vs (in Rⁿ): rango, base (righe della forma ridotta, in forma intera primitiva), direzione/normale */
function spanInfo(vs, n) {
 n = n || (vs.length ? vs[0].length : 3);
 var nn = vs.filter(function (v) { return !C.isNull(v); });
 if (!nn.length) return { rank: 0, base: [], n: n };
 var R = C.rref(vs), base = R.R.slice(0, R.rank).map(C.primitivo), info = { rank: R.rank, base: base, n: n };
 if (n === 3 && R.rank === 1) info.dir = base[0];
 if (n === 3 && R.rank === 2) info.normale = C.primitivo(C.nucleo(base)[0]);
 return info;
}
/* equazioni (normali) di un sottospazio di R³ dato da una base: nucleo della matrice che ha la base come righe */
function equazioni(base) {
 if (!base.length) return ID3.slice();
 return C.nucleo(base).map(C.primitivo);
}
function daEquazioni(eq) { return spanInfo(C.nucleo(eq), 3); }
var NOMI_TIPO = ['solo l\'origine', 'una retta per l\'origine', 'un piano per l\'origine', 'tutto R³'];
function descrivi(info) {
 if (info.rank === 0) return 'solo l\'origine: {0}';
 if (info.rank === 1) {
  var s = 'la retta generata da ' + fv(info.dir);
  if (info.n === 3) { var eqs = C.cartesianeRetta(C.retta([0, 0, 0], info.dir)).map(C.strPiano); s += ' (equazioni ' + eqs.join(', ') + ')'; }
  return s;
 }
 if (info.rank === 2 && info.n === 3) return 'il piano ' + C.strPiano(C.piano(info.normale, 0));
 if (info.rank === info.n) return 'tutto R' + (info.n === 3 ? '³' : info.n === 2 ? '²' : ped(info.n));
 return 'un sottospazio generato da ' + info.base.map(fv).join(', ');
}
/* relazione non banale Σ λᵢ vᵢ = 0 (coefficienti interi primitivi) oppure null se i vettori sono indipendenti */
function relazione(vs) {
 var N = C.nucleo(C.trasposta(vs)); // colonne = vettori
 return N.length ? C.primitivo(N[0]) : null;
}
function indipendenti(vs) { return C.rank(vs) === vs.length; }
/* superflui[i] = vᵢ si può togliere senza cambiare lo span (vᵢ ∈ ⟨gli altri⟩) */
function superflui(vs) {
 var r = C.rank(vs);
 return vs.map(function (_, i) { var altri = vs.filter(function (__, j) { return j !== i; }); return altri.length ? C.rank(altri) === r : r === 0; });
}
/* w ∈ ⟨vs⟩? → {dentro, coeff (una scelta)} */
function inSpan(vs, w) {
 var s = C.risolvi(C.trasposta(vs), w);
 return s.tipo === 'nessuna' ? { dentro: false } : { dentro: true, coeff: s.x0 };
}
function combinazione(vs, lam) { var o = vs[0].map(function () { return C.ZERO; }); vs.forEach(function (v, i) { o = C.vadd(o, C.vscale(lam[i], v)); }); return o; }
/* sottospazio da una definizione {tipo: 'gen'|'eq', vs} */
function sottospazio(def) {
 if (def.tipo === 'eq') { var inf = daEquazioni(def.vs); return { info: inf, eq: equazioni(inf.base) }; }
 var info = spanInfo(def.vs, 3); return { info: info, eq: equazioni(info.base) };
}
function sommaInter(U, W) {
 var somma = spanInfo(U.info.base.concat(W.info.base).concat([V([0, 0, 0])]), 3);
 var eqs = U.eq.concat(W.eq), inter = eqs.length ? daEquazioni(eqs) : spanInfo(ID3, 3);
 return { somma: somma, inter: inter, diretta: inter.rank === 0, grassmann: U.info.rank + W.info.rank === somma.rank + inter.rank };
}
/* matrice 3×3 (righe di Q): nucleo, immagine, A(Z), A⁻¹(Y) */
function kerIm(M) { return { ker: spanInfo(C.nucleo(M), 3), im: spanInfo(C.trasposta(M), 3) }; }
function immagineDi(M, Zinfo) { return spanInfo(Zinfo.base.map(function (z) { return C.matvec(M, z); }).concat([V([0, 0, 0])]), 3); }
function preimmagine(M, Yinfo) { var righe = equazioni(Yinfo.base).map(function (n) { return C.matvec(C.trasposta(M), n); }); return daEquazioni(righe); }

/* ---------- verifiche delle risposte scritte ---------- */
function verificaRelazione(txt, vs) {
 var k = vs.length, x = C.parseVettore(txt, k);
 if (!x) return { ok: false, msg: 'Scrivi ' + k + ' coefficienti λ₁ … λ' + ped(k) + ', es. ' + (k === 3 ? '1 −2 1' : '1 1 −1 0') + '.' };
 if (C.isNull(x)) return { ok: false, msg: 'Con tutti i coefficienti nulli la relazione è banale: ne serve almeno uno ≠ 0.' };
 return { ok: C.isNull(combinazione(vs, x)) };
}
function verificaGeneratore(txt, dir) {
 var x = C.parseVettore(txt, 3); if (!x) return { ok: false, msg: 'Scrivi 3 coordinate, es. 2 −1 0.' };
 if (C.isNull(x)) return { ok: false, msg: 'Il vettore nullo non genera niente: serve un vettore non nullo.' };
 return { ok: C.proporzionali(x, dir) };
}

/* ---------- generatori di esercizi (interi piccoli) ---------- */
function rv(a, b) { return V([rnd(a, b), rnd(a, b), rnd(a, b)]); }
function piccolo(v, k) { return v.every(function (x) { return Math.abs(C.toNum(x)) <= (k || 4); }); }
/* k vettori (non nulli) di R³ con rango r, coordinate piccole */
function genVettori(k, r) {
 for (var tent = 0; tent < 5000; tent++) {
  var base = [], i; for (i = 0; i < r; i++) base.push(rv(-2, 2));
  if (C.rank(base) !== r) continue;
  var vs = base.slice();
  while (vs.length < k) { var c = base.map(function () { return pick(r === 1 ? [-2, -1, 2] : [-2, -1, 0, 1, 1, 2]); }), v = combinazione(base, c.map(C.Q)); vs.push(v); }
  vs = mescola(vs);
  if (vs.some(C.isNull) || !vs.every(function (v) { return piccolo(v); })) continue;
  if (vs.some(function (v, i2) { return vs.some(function (w, j) { return j < i2 && C.veq(v, w); }); })) continue; // niente doppioni
  if (C.rank(vs) === r) return vs;
 }
 return null;
}
function genSpan(tipo) {
 var e = { tipo: tipo }, vs, k, r;
 if (tipo === 'cosa') {
  r = pick([1, 2, 2, 3]); k = Math.max(r, pick([2, 3, 3, 4])); if (r === 1) k = pick([2, 3]);
  vs = genVettori(k, r); e.vs = vs; e.opz = NOMI_TIPO.slice(); e.ok = r; e.tool = 'sspan';
  e.testo = 'Che cosa generano questi ' + k + ' vettori? (Lo span e i dati restano coperti finché non rispondi.)';
 }
 if (tipo === 'indip') {
  k = pick([2, 3, 3, 4]); r = k === 4 ? 3 : pick([k, k - 1]); if (k === 2) r = pick([1, 2]);
  vs = genVettori(k, r); e.vs = vs; e.opz = ['Sì, sono indipendenti', 'No, sono dipendenti']; e.ok = r === k ? 0 : 1; e.tool = 'sindip';
  e.testo = 'Questi ' + k + ' vettori sono linearmente indipendenti?';
 }
 if (tipo === 'appart') {
  vs = genVettori(2, 2); var dentro = Math.random() < 0.5, w;
  for (var t2 = 0; t2 < 2000; t2++) {
   w = dentro ? combinazione(vs, [C.Q(rnd(-2, 2)), C.Q(rnd(-2, 2))]) : rv(-3, 3);
   if (C.isNull(w) || !piccolo(w, 5) || vs.some(function (v) { return C.proporzionali(v, w); })) continue;
   if (inSpan(vs, w).dentro === dentro) break;
  }
  e.vs = vs; e.w = w; e.opz = ['Sì, w ∈ ⟨v₁, v₂⟩', 'No, w ∉ ⟨v₁, v₂⟩']; e.ok = dentro ? 0 : 1; e.tool = 'sappart';
  e.testo = 'w = ' + fv(w) + ' sta nel piano generato da v₁ e v₂? (Pensa al sistema a·v₁ + b·v₂ = w.)';
 }
 if (tipo === 'relaz') {
  for (var t3 = 0; t3 < 2000; t3++) { vs = genVettori(3, 2); var rel = relazione(vs); if (rel && rel.every(function (x) { return !C.isZ(x); })) break; }
  e.vs = vs; e.forma = 'relazione'; e.tool = 'srel';
  e.testo = 'Questi 3 vettori sono dipendenti. Scrivi i coefficienti λ₁ λ₂ λ₃ (non tutti nulli) di una relazione λ₁v₁ + λ₂v₂ + λ₃v₃ = 0.';
 }
 if (tipo === 'togli') {
  // v_a, v_b generano un piano, v_c = combinazione con coefficienti non nulli di v_a, v_b, v_d fuori dal piano: solo v_d è indispensabile
  for (var t4 = 0; t4 < 5000; t4++) {
   var a = rv(-2, 2), b = rv(-2, 2); if (C.rank([a, b]) < 2) continue;
   var c = combinazione([a, b], [C.Q(pick([-1, 1, 2])), C.Q(pick([-1, 1, 2]))]), d = rv(-2, 2);
   vs = mescola([a, b, c, d]);
   if (C.rank(vs) !== 3 || vs.some(C.isNull) || !vs.every(function (v) { return piccolo(v); })) continue;
   var sup = superflui(vs); if (sup.filter(function (x) { return !x; }).length === 1) break;
  }
  e.vs = vs; e.opz = vs.map(function (_, i) { return nomeV(i); }); e.ok = superflui(vs).indexOf(false); e.tool = 'stogli';
  e.testo = 'Questi 4 vettori generano R³. Quale NON si può togliere senza cambiare lo span (cioè quale è indispensabile)?';
 }
 var sp = spanInfo(e.vs, 3), rel2 = relazione(e.vs);
 e.sol = '⟨' + e.vs.map(function (_, i) { return nomeV(i); }).join(', ') + '⟩ = ' + descrivi(sp) + '. ' + (rel2 ? 'Dipendenti: ' + strRelazione(rel2) + ' = 0.' : 'Indipendenti.');
 if (tipo === 'appart') { var ins = inSpan(e.vs, e.w); e.sol += ins.dentro ? ' w = ' + fq(ins.coeff[0]) + '·v₁ + ' + fq(ins.coeff[1]) + '·v₂.' : ' Il sistema a·v₁ + b·v₂ = w è impossibile.'; }
 if (tipo === 'togli') e.sol += ' Senza ' + nomeV(e.ok) + ' restano vettori di un solo piano; gli altri compaiono nella relazione e si possono togliere (uno alla volta).';
 return e;
}
function strRelazione(rel) {
 var s = ''; rel.forEach(function (c, i) {
  if (C.isZ(c)) return; var a = C.abs(c), seg = C.sgn(c) < 0 ? (s ? ' − ' : '−') : (s ? ' + ' : '');
  s += seg + (C.eq(a, C.ONE) ? '' : fq(a)) + nomeV(i);
 });
 return s;
}
/* sottospazio casuale di R³ di rango r (1 o 2), dato da generatori o equazioni */
function genSottospazio(r, forma) {
 for (var t = 0; t < 2000; t++) {
  var vs = genVettori(r, r); if (!vs) continue;
  var info = spanInfo(vs, 3), eq = equazioni(info.base);
  if (!eq.every(function (n) { return piccolo(n, 5); })) continue;
  if (forma === 'eq') return { tipo: 'eq', vs: eq };
  return { tipo: 'gen', vs: vs };
 }
 return null;
}
function testoDef(def) {
 if (def.tipo === 'eq') return def.vs.map(function (n) { return C.strPiano(C.piano(n, 0)); }).join('; ');
 return def.vs.map(function (v) { return C.vstr(v).replace(/[()]/g, '').replace(/,/g, '').replace(/-/g, '−'); }).join('; ');
}
function genSomma(tipo) {
 var e = { tipo: tipo };
 if (tipo === 'ker' || tipo === 'im') {
  var r = pick([1, 2, 2, 3]), M;
  for (var t = 0; t < 5000; t++) { M = [rv(-2, 2), rv(-2, 2), rv(-2, 2)]; if (C.rank(M) === r && M.some(function (riga) { return !C.isNull(riga); })) break; }
  e.M = M; e.opz = NOMI_TIPO.slice(); var KI = kerIm(M);
  e.ok = tipo === 'ker' ? KI.ker.rank : KI.im.rank; e.tool = tipo === 'ker' ? 'sker' : 'sim';
  e.testo = tipo === 'ker' ? 'Che cos\'è il nucleo Ker A = {x : ax = 0}?' : 'Che cos\'è l\'immagine Im A (lo span delle colonne di a)?';
  e.sol = 'Ker A = ' + descrivi(KI.ker) + '; Im A = ' + descrivi(KI.im) + '.';
  return e;
 }
 var U, W, S, rU, rW;
 for (var t2 = 0; t2 < 2000; t2++) {
  rU = pick([1, 2, 2]); rW = pick([1, 2, 2]);
  if (tipo === 'genint') { rU = 2; rW = 2; }
  U = genSottospazio(rU, pick(['gen', 'eq'])); W = genSottospazio(rW, pick(['gen', 'eq']));
  if (!U || !W) continue;
  S = sommaInter(sottospazio(U), sottospazio(W));
  if (tipo === 'genint' && S.inter.rank !== 1) continue;
  if (tipo === 'inter' && Math.random() < 0.6 && S.inter.rank === 0 && rU + rW < 4) continue; // non sempre {0}
  break;
 }
 e.U = U; e.W = W;
 if (tipo === 'somma') { e.opz = NOMI_TIPO.slice(); e.ok = S.somma.rank; e.tool = 'ssomma'; e.testo = 'Che cos\'è U + W?'; }
 if (tipo === 'inter') { e.opz = NOMI_TIPO.slice(); e.ok = S.inter.rank; e.tool = 'sinter'; e.testo = 'Che cos\'è U ∩ W?'; }
 if (tipo === 'diretta') { e.opz = ['Sì, è diretta (U ∩ W = {0})', 'No, non è diretta']; e.ok = S.diretta ? 0 : 1; e.tool = 'sdiretta'; e.testo = 'La somma U + W è diretta?'; }
 if (tipo === 'genint') { e.forma = 'generatore'; e.dir = S.inter.dir; e.tool = 'sinter'; e.testo = 'U e W sono due piani distinti: U ∩ W è una retta. Scrivi un vettore non nullo che la genera (va bene ogni multiplo).'; }
 e.sol = 'U + W = ' + descrivi(S.somma) + '; U ∩ W = ' + descrivi(S.inter) + '; ' + (S.diretta ? 'somma diretta.' : 'somma non diretta.');
 return e;
}

/* ================= esempi ================= */
var PRESET_SPAN = [
 ['s82b', 'Scheda 8, es. 2b: (1, 2, 3), (2, 4, 6)', ['1 2 3', '2 4 6'], null],
 ['s83', 'Scheda 8, es. 3: (0, 1, 5) ∈ ⟨X⟩?', ['1 3 -1', '2 5 0'], '0 1 5'],
 ['s86', 'Scheda 8, es. 6: quattro generatori di R³', ['1 1 1', '0 0 1', '0 1 -1', '1 1 0'], null],
 ['q16', 'Domanda breve 16: (1, 0, 1), (0, 1, 1), (1, 1, 2)', ['1 0 1', '0 1 1', '1 1 2'], null],
 ['q14', 'e₁, e₂: generano R³?', ['1 0 0', '0 1 0'], '0 0 1'],
 ['s84', 'Scheda 8, es. 4: generatori di W₂', ['0 1 1', '2 0 1'], '2 -1 0'],
 ['can', 'Base canonica e₁, e₂, e₃', ['1 0 0', '0 1 0', '0 0 1'], null],
 ['s82c', 'Scheda 8, es. 2c: tre punti del piano z = 1', ['0 0 1', '1 0 1', '0 1 1'], null]
];
var PRESET_SOMMA = [
 ['s84', 'Scheda 8, es. 4: piano xy e W₂ = ⟨(0, 1, 1), (2, 0, 1)⟩', { tipo: 'eq', t: 'z = 0' }, { tipo: 'gen', t: '0 1 1; 2 0 1' }],
 ['q10', 'Due piani distinti: z = 0 e x = 0', { tipo: 'eq', t: 'z = 0' }, { tipo: 'eq', t: 'x = 0' }],
 ['q11', 'Retta e piano che non la contiene', { tipo: 'gen', t: '1 1 1' }, { tipo: 'eq', t: 'z = 0' }],
 ['q18', 'Retta dentro un piano: asse x e z = 0', { tipo: 'gen', t: '1 0 0' }, { tipo: 'eq', t: 'z = 0' }],
 ['rr', 'Due rette distinte', { tipo: 'gen', t: '1 0 0' }, { tipo: 'gen', t: '1 1 1' }],
 ['ug', 'Lo stesso piano scritto in due modi', { tipo: 'eq', t: 'x + y - z = 0' }, { tipo: 'gen', t: '1 0 1; 0 1 1' }]
];
var PRESET_MAT = [
 ['P', 'Proiezione sul piano xy (note p. 44)', [['1', '0', '0'], ['0', '1', '0'], ['0', '0', '0']], '1 2 1', '1 1 0'],
 ['R1', 'Rango 1: righe (1, 2, 1), (2, 4, 2), (0, 0, 0)', [['1', '2', '1'], ['2', '4', '2'], ['0', '0', '0']], '', ''],
 ['Q15', 'Colonne (1, 0, 2), (0, 1, 1), (1, 1, 3)', [['1', '0', '1'], ['0', '1', '1'], ['2', '1', '3']], '', ''],
 ['C', 'Permutazione ciclica (invertibile)', [['0', '0', '1'], ['1', '0', '0'], ['0', '1', '0']], '', ''],
 ['Z', 'Matrice nulla', [['0', '0', '0'], ['0', '0', '0'], ['0', '0', '0']], '', '']
];

var TOOLS = [
 { id: 'span', title: 'Span e indipendenza', desc: 'Si trascinano i vettori e lo span cresce: retta, piano, tutto lo spazio. Coefficienti con i cursori, relazioni che si chiudono, vettori che si possono togliere, e gli esercizi della scheda 8 con Gauss animato.', largo: true, units: ['d8-4', 'd8-5', 'd8-6'] },
 { id: 'somma', title: 'Somma e intersezione di sottospazi', desc: 'Due sottospazi da scrivere o trascinare: un punto cerca U ∩ W, le copie di U riempiono U + W, e si vede perché in una somma diretta la scrittura è una sola. Scheda 8 e compitino passo per passo.', largo: true, units: ['d8-2', 'd8-3'] },
 // nascosti: servono a rimettere "da rivedere" l'argomento giusto quando una domanda è sbagliata
 { id: 'sspan', title: 'Che cosa generano', units: ['d8-4'], nascosto: true },
 { id: 'sindip', title: 'Indipendenza', units: ['d8-6'], nascosto: true },
 { id: 'sappart', title: 'Appartenenza allo span', units: ['d8-4'], nascosto: true },
 { id: 'srel', title: 'Relazione di dipendenza', units: ['d8-6'], nascosto: true },
 { id: 'stogli', title: 'Generatori indispensabili', units: ['d8-5'], nascosto: true },
 { id: 'ssomma', title: 'Somma di sottospazi', units: ['d8-2'], nascosto: true },
 { id: 'sinter', title: 'Intersezione di sottospazi', units: ['d8-3'], nascosto: true },
 { id: 'sdiretta', title: 'Somma diretta', units: ['d8-2'], nascosto: true },
 { id: 'sker', title: 'Nucleo', units: ['d8-1'], nascosto: true },
 { id: 'sim', title: 'Immagine', units: ['d8-1'], nascosto: true }
];
var nEsiti = 0;
g.AtlasAlgB5 = {
 version: '2.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  function esito(t, ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b5-' + t + '-' + (++nEsiti), ok); }
  (opts.tool ? [opts.tool] : ['span', 'somma']).forEach(function (t) { var a = document.createElement('div'); el.appendChild(a); g.ALGLAB[t].mount(a, esito, opts.dati); });
 },
 _core: { parseLista: parseLista, parseEquazioni: parseEquazioni, spanInfo: spanInfo, equazioni: equazioni, daEquazioni: daEquazioni, descrivi: descrivi, relazione: relazione,
  indipendenti: indipendenti, superflui: superflui, inSpan: inSpan, combinazione: combinazione, sottospazio: sottospazio, sommaInter: sommaInter, kerIm: kerIm,
  immagineDi: immagineDi, preimmagine: preimmagine, verificaRelazione: verificaRelazione, verificaGeneratore: verificaGeneratore, genVettori: genVettori, genSpan: genSpan,
  genSottospazio: genSottospazio, genSomma: genSomma, testoDef: testoDef, strRelazione: strRelazione, NOMI_TIPO: NOMI_TIPO, PRESET_SPAN: PRESET_SPAN, PRESET_SOMMA: PRESET_SOMMA, PRESET_MAT: PRESET_MAT, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB5;
})(typeof window !== 'undefined' ? window : globalThis);
