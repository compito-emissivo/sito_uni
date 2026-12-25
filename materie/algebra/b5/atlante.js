/* Algebra lineare · Blocco 5 · Laboratori: Span e indipendenza (V8) e Somma e intersezione di sottospazi, con nucleo e
 * immagine (V9). Tutto in R³, con il motore comune AlgVista3D (rotazione, zoom, scatola che si allarga dezoomando).
 * Span: scegli da 1 a 4 vettori (scrivendo le coordinate, anche separate da spazi, o trascinando le punte); il programma
 * calcola in frazioni esatte (AlgCore) che cosa generano (origine, retta, piano con la sua equazione, tutto R³), se sono
 * indipendenti (con una relazione non banale se non lo sono), quali si possono togliere senza cambiare lo span, se un vettore
 * w sta nello span e con quali coefficienti; i cursori λᵢ mostrano una combinazione che resta sempre dentro lo span.
 * Somma/intersezione: due sottospazi U e W dati da generatori o da equazioni (piani per l'origine); U + W = span dell'unione
 * dei generatori, U ∩ W = soluzioni di tutte le equazioni insieme; conteggio delle direzioni (dimensione, settimana 9) che
 * verifica dim U + dim W = dim(U + W) + dim(U ∩ W). Modalità matrice: nucleo e immagine di A(x) = ax, immagine A(Z) di un
 * sottospazio e preimmagine A⁻¹(Y).
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b5-<tool>-<n>', ok),
 * <tool> = uno dei tool nascosti. Test: tests/atlante_algebra_b5_test.js. */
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

/* ================= interfaccia ================= */
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
 return e;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var CSS = '.av5{color:var(--tx)}.av5 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:14px}' +
 '.av5 .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px}.av5 h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}' +
 '.av5 canvas{background:#0b1020;border-radius:10px;width:100%;aspect-ratio:5/4;display:block}.av5 .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.av5 .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:6px 11px;margin:2px;cursor:pointer;font:inherit;font-size:14px}.av5 .eb:hover{border-color:var(--hd,#9fb4ff)}' +
 '.av5 .eb.on{background:#33406e;border-color:var(--hd,#9fb4ff)}.av5 .eb.prim{background:var(--ac);border-color:var(--ac);color:#fff}.av5 .eb:disabled{opacity:.45;cursor:default}' +
 '.av5 .kv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:15px}.av5 .kv b{color:var(--mu);font-weight:600}' +
 '.av5 input[type=text]{font:inherit;font-size:15px;padding:6px 8px;width:120px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);min-width:0}.av5 select{font:inherit;padding:6px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);max-width:100%}' +
 '.av5 .riga{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.av5 .riga label{font-size:14px;color:var(--mu)}.av5 .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}' +
 '.av5 .fbk{font-weight:700;margin:8px 0 4px}.av5 .fbk.si{color:var(--ok)}.av5 .fbk.no{color:var(--rv)}.av5 .veil{filter:blur(7px);pointer-events:none;user-select:none}.av5 .err{color:var(--rv);font-size:13px}' +
 '.av5 table.mx{border-collapse:separate;border-spacing:0;margin:8px auto;font-size:17px}.av5 table.mx td{padding:3px 4px;text-align:center}' +
 '.av5 table.mx td.lb{border-left:2px solid var(--tx);border-top:2px solid var(--tx);border-bottom:2px solid var(--tx);padding:0;min-width:6px;width:6px}.av5 table.mx td.rb{border-right:2px solid var(--tx);border-top:2px solid var(--tx);border-bottom:2px solid var(--tx);padding:0;min-width:6px;width:6px}' +
 '.av5 .mxin input[type=text]{width:58px;text-align:center}.av5 .leg{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:4px}' +
 '.av5 input[type=range]{width:120px;vertical-align:middle}.av5 .tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;margin:2px;border:1px solid var(--bd)}.av5 .tag.si{color:var(--ok);border-color:var(--ok)}.av5 .tag.no{color:var(--mu)}' +
 '.av5 .vrow input[type=text]{width:130px}.av5 .def input[type=text]{width:100%;box-sizing:border-box}' +
 '@media (min-width:1000px){.av5 .grid{grid-template-columns:minmax(0,3fr) minmax(320px,2fr)}}';
var COLR = ['#ff9a3c', '#4dd4ff', '#c084fc', '#51cf66', '#ff6b9d', '#ffd24a'];

function pannelloDomanda(qbox, st, e, onEsito, ridisegna, verifica) {
 qbox.innerHTML = '';
 if (!e) { qbox.appendChild(h('div', { class: 'nt', text: 'Scegli un tipo di domanda. Finché non rispondi, i dati restano coperti.' })); return; }
 qbox.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: e.testo }));
 function chiudi(ok) { st.esito = { ok: ok }; onEsito(ok); ridisegna(); }
 if (e.opz) {
  var r = h('div', {});
  e.opz.forEach(function (o, i) {
   var b = h('button', { class: 'eb', text: o, onclick: function () { if (st.esito) return; st.scelta = i; chiudi(i === e.ok); } });
   if (st.esito) { if (i === e.ok) b.style.cssText = 'background:var(--ok);color:#06281a;border-color:var(--ok)'; else if (i === st.scelta) b.style.cssText = 'background:var(--rv);color:#2b1400;border-color:var(--rv)'; }
   r.appendChild(b);
  });
  qbox.appendChild(r);
 }
 if (e.forma && !st.esito) {
  var in1 = h('input', { type: 'text', placeholder: e.forma === 'relazione' ? 'es. 1 −2 1' : 'es. 2 −1 0', style: 'flex:1;min-width:180px' }), msg = h('div', { class: 'err' });
  var bv = h('button', { class: 'eb prim', text: 'Verifica', onclick: function () {
   if (st.esito) return; var v = verifica(e, in1.value);
   if (v.msg && !v.ok) { msg.textContent = v.msg; return; }
   st.ultimaRisposta = in1.value; chiudi(v.ok);
  } });
  in1.onkeydown = function (ev) { if (ev.key === 'Enter') bv.onclick(); };
  qbox.appendChild(h('div', { class: 'riga' }, [in1, bv])); qbox.appendChild(msg);
 } else if (e.forma && st.ultimaRisposta) qbox.appendChild(h('div', { class: 'nt', text: 'Tua risposta: ' + st.ultimaRisposta }));
 if (st.esito) {
  qbox.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto' }));
  if (e.sol) qbox.appendChild(h('div', { class: 'nt', text: 'Soluzione: ' + e.sol }));
 } else qbox.appendChild(h('button', { class: 'eb', text: 'Mostra la soluzione', onclick: function () { if (!st.esito) { st.ultimaRisposta = ''; chiudi(false); } } }));
}
function F(v) { return v.map(C.toNum); }
function disegnaSp(D, info, col, lab, tratt) {
 if (info.rank === 0) D.punto([0, 0, 0], col, lab ? lab + ' = {0}' : '', 6);
 else if (info.rank === 1) D.retta([0, 0, 0], F(info.dir), col, lab, tratt);
 else if (info.rank === 2) D.piano(F(info.normale), 0, col, lab);
}
function strVett(v) { return v.map(fq).join(' '); }
function kvHtml(r) { return r.map(function (z) { return '<b>' + esc(z[0]) + '</b><span>' + esc(z[1]) + '</span>'; }).join(''); }

/* ======== V8 · Span e indipendenza ======== */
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
function toolSpan(el, opts) {
 var st = { vs: [V([1, 0, 1]), V([0, 1, 1])], lam: [C.ONE, C.ONE], comb: true, w: null, ex: null, n: 0, punti: { ok: 0, tot: 0 } };
 var root = h('div', { class: 'av5' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {}), vbox = h('div', {}), ierr = h('div', { class: 'err' }), sbox = h('div', {});
 var psel = h('select', {}, [h('option', { value: '', text: 'Esempi delle schede e degli appunti…' })].concat(PRESET_SPAN.map(function (x) { return h('option', { value: x[0], text: x[1] }); })));
 psel.onchange = function () { var P = PRESET_SPAN.filter(function (x) { return x[0] === psel.value; })[0]; if (!P) return; st.vs = P[2].map(function (s) { return C.parseVettore(s, 3); }); st.lam = st.vs.map(function () { return C.ONE; }); st.w = P[3] ? C.parseVettore(P[3], 3) : null; iw.value = P[3] || ''; esci(); costruisci(); upd(); };
 var bAgg = h('button', { class: 'eb', text: '+ vettore', onclick: function () { if (st.vs.length >= 4) return; st.vs.push(V([1, 1, 0])); st.lam.push(C.ONE); esci(); costruisci(); upd(); } });
 var bComb = h('button', { class: 'eb', text: 'combinazione λ₁v₁ + …', onclick: function () { st.comb = !st.comb; upd(); } });
 var iw = h('input', { type: 'text', placeholder: 'es. 0 1 5' }), werr = h('div', { class: 'err' });
 iw.onchange = function () { var s = iw.value.trim(); if (!s) { st.w = null; werr.textContent = ''; upd(); return; } var w = C.parseVettore(s, 3); if (!w) { werr.textContent = 'Scrivi 3 coordinate, es. 0 1 5.'; return; } werr.textContent = ''; st.w = w; upd(); };
 var viste = h('span', {}, [['3d', 'Vista 3D'], ['xy', 'dall\'alto'], ['xz', 'di fronte']].map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { vw.vista(x[0]); } }); }));
 var kv = h('div', { class: 'kv' }), tags = h('div', {}), dati = h('div', {}, [kv, tags]), qbox = h('div', { class: 'qbox' });
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Span e indipendenza · trascina le punte o scrivi le coordinate (anche con gli spazi)' }), cv, h('div', { class: 'riga' }, [viste]),
  h('p', { class: 'nt', text: 'Lo span ⟨v₁, …⟩ è colorato: una retta, un piano (trasparente) o tutto lo spazio. Un vettore che sta già nello span degli altri non aggiunge niente. Rotellina o due dita per lo zoom: dezoomando la scatola si allarga.' }),
  h('div', { class: 'riga' }, [psel]), vbox, h('div', { class: 'riga' }, [bAgg, bComb]), ierr, sbox,
  h('div', { class: 'riga' }, [h('label', { html: '<span class="leg" style="background:#ffffff"></span>w (facoltativo) =' }), iw]), werr]);
 var tipi = [['cosa', 'Che cosa generano?'], ['indip', 'Indipendenti?'], ['appart', 'w sta nello span?'], ['relaz', 'Scrivi una relazione'], ['togli', 'Quale è indispensabile?']];
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Dati (esatti)' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, tipi.map(function (t) { return h('button', { class: 'eb', text: t[1], onclick: function () { nuova(t[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 var vw = g.AlgVista3D.crea(cv, { L: 4 });
 function aperta() { return !!(st.ex && !st.esito); }
 function daFloat(P) { return P.map(function (x) { return C.q(Math.round(x * 2), 2); }); }
 [0, 1, 2, 3].forEach(function (i) {
  vw.maniglie.push({ get: function () { return F(st.vs[i]); }, set: function (P) { st.vs[i] = daFloat(P); upd(true); }, fine: function () { costruisci(); upd(); }, col: COLR[i], attiva: function () { return i < st.vs.length && !aperta(); } });
 });
 function esci() { st.ex = null; st.esito = null; }
 function costruisci() {
  vbox.innerHTML = ''; sbox.innerHTML = '';
  st.vs.forEach(function (v, i) {
   var inp = h('input', { type: 'text', value: strVett(v) }); inp.disabled = aperta();
   inp.onchange = function () { var x = C.parseVettore(inp.value, 3); if (!x) { ierr.textContent = nomeV(i) + ': scrivi 3 coordinate, es. 1 −2 1/2 oppure (1, −2, 1/2).'; return; } ierr.textContent = ''; st.vs[i] = x; upd(); };
   var bx = h('button', { class: 'eb', text: '×', title: 'togli ' + nomeV(i), onclick: function () { if (st.vs.length <= 1 || aperta()) return; st.vs.splice(i, 1); st.lam.splice(i, 1); costruisci(); upd(); } });
   vbox.appendChild(h('div', { class: 'riga vrow' }, [h('label', { html: '<span class="leg" style="background:' + COLR[i] + '"></span>' + nomeV(i) + ' =' }), inp, bx]));
   var sl = h('input', { type: 'range', min: -3, max: 3, step: 0.5, value: C.toNum(st.lam[i]) });
   sl.oninput = function () { st.lam[i] = C.q(Math.round(+sl.value * 2), 2); upd(); };
   sbox.appendChild(h('span', { class: 'riga', style: 'display:inline-flex;margin-right:10px' }, [h('label', { text: 'λ' + ped(i + 1) }), sl]));
  });
  bAgg.disabled = st.vs.length >= 4 || aperta();
 }
 vw.disegna(function (D) {
  var vs = st.vs, info = spanInfo(vs, 3), coperto = aperta();
  if (!coperto) disegnaSp(D, info, '#9fb4ff', '⟨' + vs.map(function (_, i) { return nomeV(i); }).join(', ') + '⟩');
  if (!coperto && info.rank === 3) D.schermo(12, 22, '⟨…⟩ = tutto R³', '#9fb4ff');
  vs.forEach(function (v, i) { D.vettore([0, 0, 0], F(v), COLR[i], nomeV(i)); });
  if (st.comb && !coperto) {
   var P = [0, 0, 0]; vs.forEach(function (v, i) { var Q2 = F(C.vscale(st.lam[i], v)), N = [P[0] + Q2[0], P[1] + Q2[1], P[2] + Q2[2]]; D.segmento(P, N, COLR[i], 1.6, true); P = N; });
   D.vettore([0, 0, 0], P, '#ffffff', 'Σλᵢvᵢ', 2.5);
  }
  var w = st.ex && st.ex.w ? st.ex.w : st.w;
  if (w) { var dentro = inSpan(vs, w).dentro; D.vettore([0, 0, 0], F(w), coperto ? '#ffffff' : dentro ? '#9ae6b4' : '#ff6b6b', 'w', 2); }
 });
 function upd(soloDisegno) {
  if (!soloDisegno) {
   var vs = st.vs, info = spanInfo(vs, 3), rel = relazione(vs), sup = superflui(vs), r = [];
   r.push(['span', '⟨' + vs.map(function (_, i) { return nomeV(i); }).join(', ') + '⟩ = ' + descrivi(info)]);
   r.push(['vettori indipendenti', vs.length + ' vettori, ' + info.rank + (info.rank === 1 ? ' direzione' : ' direzioni') + ' indipendenti (rango ' + info.rank + ')']);
   r.push(['indipendenti?', rel ? 'no: ' + strRelazione(rel) + ' = 0' : 'sì: l\'unica combinazione nulla è quella con tutti i λ = 0']);
   r.push(['si possono togliere', sup.some(Boolean) ? vs.map(function (_, i) { return sup[i] ? nomeV(i) : null; }).filter(Boolean).join(', ') + ' (uno alla volta: ognuno sta nello span degli altri)' : 'nessuno: ognuno aggiunge una direzione']);
   if (st.comb) r.push(['combinazione', vs.map(function (_, i) { return fq(st.lam[i]) + '·' + nomeV(i); }).join(' + ').replace(/\+ −/g, '− ') + ' = ' + fv(combinazione(vs, st.lam)) + ' (sta sempre nello span)']);
   var w = st.ex && st.ex.w ? st.ex.w : st.w;
   if (w) { var ins = inSpan(vs, w); r.push(['w ∈ span?', ins.dentro ? 'sì: w = ' + ins.coeff.map(function (c, i) { return fq(c) + '·' + nomeV(i); }).join(' + ').replace(/\+ −/g, '− ') + (vs.length > info.rank ? ' (una delle infinite scritture: i vettori sono dipendenti)' : '') : 'no: il sistema Σ λᵢvᵢ = w è impossibile']); }
   kv.innerHTML = kvHtml(r);
   tags.innerHTML = '';
   ['retta', 'piano', 'R³'].forEach(function (nm, k) { tags.appendChild(h('span', { class: 'tag ' + (info.rank === k + 1 ? 'si' : 'no'), text: nm })); });
   dati.classList.toggle('veil', aperta());
   psel.disabled = iw.disabled = aperta();
   pannelloDomanda(qbox, st, st.ex, esito, function () { costruisci(); upd(); }, function (e, txt) { return e.forma === 'relazione' ? verificaRelazione(txt, e.vs) : { ok: false }; });
   if (st.ex) qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: function () { esci(); costruisci(); upd(); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
  }
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b5-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(tp) {
  var e = genSpan(tp); if (!e || !e.vs) return;
  st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = '';
  st.vs = e.vs.slice(); st.lam = st.vs.map(function () { return C.ONE; }); st.w = null; iw.value = '';
  costruisci(); upd();
 }
 costruisci(); upd();
}

/* ======== V9 · Somma e intersezione, nucleo e immagine ======== */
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
function toolSomma(el, opts) {
 var st = { modo: 'sottospazi', U: { tipo: 'eq', t: 'z = 0' }, W: { tipo: 'gen', t: '0 1 1; 2 0 1' }, T: PRESET_MAT[0][2].map(function (r) { return r.slice(); }), Z: '1 2 1', Y: '1 1 0',
  mostra: { U: true, W: true, somma: true, inter: true, ker: true, im: true, Z: true, AZ: true, Y: true, AY: true }, ex: null, n: 0, punti: { ok: 0, tot: 0 } };
 var root = h('div', { class: 'av5' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {}), defBox = h('div', {}), derr = h('div', { class: 'err' }), mostraBox = h('div', { class: 'riga' });
 var bModo = h('button', { class: 'eb', onclick: function () { st.modo = st.modo === 'sottospazi' ? 'matrice' : 'sottospazi'; esci(); costruisci(); upd(); } });
 var psel = h('select', {});
 psel.onchange = function () {
  if (st.modo === 'sottospazi') { var P = PRESET_SOMMA.filter(function (x) { return x[0] === psel.value; })[0]; if (P) { st.U = { tipo: P[2].tipo, t: P[2].t }; st.W = { tipo: P[3].tipo, t: P[3].t }; } }
  else { var Q2 = PRESET_MAT.filter(function (x) { return x[0] === psel.value; })[0]; if (Q2) { st.T = Q2[2].map(function (r) { return r.slice(); }); st.Z = Q2[3]; st.Y = Q2[4]; } }
  esci(); costruisci(); upd();
 };
 var viste = h('span', {}, [['3d', 'Vista 3D'], ['xy', 'dall\'alto'], ['xz', 'di fronte']].map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { vw.vista(x[0]); } }); }));
 var kv = h('div', { class: 'kv' }), dati = h('div', {}, [kv]), qbox = h('div', { class: 'qbox' }), tipiBox = h('div', {});
 var nota = h('p', { class: 'nt' });
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Somma e intersezione di sottospazi · nucleo e immagine' }), cv, h('div', { class: 'riga' }, [viste]), mostraBox, nota,
  h('div', { class: 'riga' }, [bModo, psel]), defBox, derr]);
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Dati (esatti)' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }), tipiBox, qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 var vw = g.AlgVista3D.crea(cv, { L: 4 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci() { st.ex = null; st.esito = null; }
 var COLU = '#ff9a3c', COLW = '#4dd4ff', COLS = '#c084fc', COLI = '#ffffff', COLK = '#ff4d4d', COLIM = '#51cf66';
 function costruisci() {
  bModo.textContent = st.modo === 'sottospazi' ? 'Passa a: nucleo e immagine di una matrice' : 'Passa a: somma e intersezione di U e W';
  psel.innerHTML = ''; psel.appendChild(h('option', { value: '', text: 'Esempi…' }));
  (st.modo === 'sottospazi' ? PRESET_SOMMA : PRESET_MAT).forEach(function (x) { psel.appendChild(h('option', { value: x[0], text: x[1] })); });
  psel.disabled = aperta();
  defBox.innerHTML = '';
  if (st.modo === 'sottospazi') {
   [['U', COLU], ['W', COLW]].forEach(function (x) {
    var d = st[x[0]], sel = h('select', {}, [h('option', { value: 'gen', text: 'generato da' }), h('option', { value: 'eq', text: 'equazioni' })]);
    sel.value = d.tipo; sel.disabled = aperta();
    var inp = h('input', { type: 'text', value: d.t, placeholder: d.tipo === 'gen' ? 'es. 1 0 1; 0 1 1' : 'es. x + y − z = 0' }); inp.disabled = aperta();
    sel.onchange = function () { d.tipo = sel.value; inp.placeholder = d.tipo === 'gen' ? 'es. 1 0 1; 0 1 1' : 'es. x + y − z = 0'; upd(); };
    inp.onchange = function () { d.t = inp.value; upd(); };
    defBox.appendChild(h('div', { class: 'riga def' }, [h('label', { html: '<span class="leg" style="background:' + x[1] + '"></span>' + x[0] + ' =' }), sel]));
    defBox.appendChild(h('div', { class: 'riga def' }, [inp]));
   });
   defBox.appendChild(h('p', { class: 'nt', text: 'Generatori: vettori separati da ; (coordinate con spazi o virgole). Equazioni: piani per l\'origine separati da ;, es. x + 2y − 2z = 0; z = 0.' }));
  } else {
   var t = h('table', { class: 'mx mxin' });
   for (var i = 0; i < 3; i++) {
    var tr = h('tr', {}); if (i === 0) tr.appendChild(h('td', { class: 'lb', rowspan: 3 }));
    for (var j = 0; j < 3; j++) (function (i, j) { var inp = h('input', { type: 'text', value: st.T[i][j] }); inp.disabled = aperta(); inp.onchange = function () { st.T[i][j] = inp.value.trim(); upd(); }; tr.appendChild(h('td', {}, [inp])); })(i, j);
    if (i === 0) tr.appendChild(h('td', { class: 'rb', rowspan: 3 })); t.appendChild(tr);
   }
   var iz = h('input', { type: 'text', value: st.Z, placeholder: 'es. 1 2 1' }), iy = h('input', { type: 'text', value: st.Y, placeholder: 'es. 1 1 0' });
   iz.onchange = function () { st.Z = iz.value; upd(); }; iy.onchange = function () { st.Y = iy.value; upd(); };
   iz.disabled = iy.disabled = aperta();
   defBox.appendChild(h('div', {}, [h('div', { class: 'nt', text: 'Matrice a, con A(x) = ax da R³ in R³ (le colonne sono A(e₁), A(e₂), A(e₃)):' }), t]));
   defBox.appendChild(h('div', { class: 'riga' }, [h('label', { html: '<span class="leg" style="background:' + COLU + '"></span>Z = ⟨' }), iz, h('label', { text: '⟩ sottospazio del dominio (facoltativo)' })]));
   defBox.appendChild(h('div', { class: 'riga' }, [h('label', { html: '<span class="leg" style="background:' + COLW + '"></span>Y = ⟨' }), iy, h('label', { text: '⟩ sottospazio del codominio (facoltativo)' })]));
  }
  mostraBox.innerHTML = '';
  var nomi = st.modo === 'sottospazi' ? [['U', 'U', COLU], ['W', 'W', COLW], ['somma', 'U + W', COLS], ['inter', 'U ∩ W', COLI]] : [['ker', 'Ker A', COLK], ['im', 'Im A', COLIM], ['Z', 'Z', COLU], ['AZ', 'A(Z)', COLU], ['Y', 'Y', COLW], ['AY', 'A⁻¹(Y)', COLW]];
  nomi.forEach(function (x) { var b = h('button', { class: 'eb' + (st.mostra[x[0]] ? ' on' : ''), html: '<span class="leg" style="background:' + x[2] + '"></span>' + esc(x[1]), onclick: function () { st.mostra[x[0]] = !st.mostra[x[0]]; costruisci(); upd(); } }); mostraBox.appendChild(b); });
  nota.textContent = st.modo === 'sottospazi' ? 'U arancione, W azzurro, U + W viola, U ∩ W bianco. Quando U + W è tutto R³ lo dice la scritta in alto. Un piano è disegnato trasparente dentro la scatola.' : 'Ker A rosso (nel dominio), Im A verde (nel codominio): qui dominio e codominio sono lo stesso R³. Z e A(Z) arancioni (A(Z) tratteggiata se è una retta), Y e A⁻¹(Y) azzurri.';
  tipiBox.innerHTML = '';
  var tipi = st.modo === 'sottospazi' ? [['somma', 'Che cos\'è U + W?'], ['inter', 'Che cos\'è U ∩ W?'], ['diretta', 'Somma diretta?'], ['genint', 'Un generatore di U ∩ W']] : [['ker', 'Che cos\'è Ker A?'], ['im', 'Che cos\'è Im A?']];
  tipi.forEach(function (x) { tipiBox.appendChild(h('button', { class: 'eb', text: x[1], onclick: function () { nuova(x[0]); } })); });
 }
 function leggiDef(d) { // → {def} o {err}
  if (d.tipo === 'gen') { var p = parseLista(d.t, 3); return p.err ? p : { def: { tipo: 'gen', vs: p.vs } }; }
  var q = parseEquazioni(d.t); return q.err ? q : { def: { tipo: 'eq', vs: q.eq } };
 }
 function leggiMat() { var M = []; for (var i = 0; i < 3; i++) { var r = []; for (var j = 0; j < 3; j++) { var x = C.parseQ(String(st.T[i][j]).replace(/[−–]/g, '-')); if (!x) return null; r.push(x); } M.push(r); } return M; }
 var CALC = null;
 function calcola() {
  CALC = { err: '' };
  if (st.modo === 'sottospazi') {
   var a = st.ex ? { def: st.ex.U } : leggiDef(st.U), b = st.ex ? { def: st.ex.W } : leggiDef(st.W);
   if (a.err || b.err) { CALC.err = (a.err ? 'U: ' + a.err : '') + (a.err && b.err ? ' ' : '') + (b.err ? 'W: ' + b.err : ''); return; }
   CALC.U = sottospazio(a.def); CALC.W = sottospazio(b.def); CALC.genU = a.def.tipo === 'gen' ? a.def.vs : CALC.U.info.base; CALC.genW = b.def.tipo === 'gen' ? b.def.vs : CALC.W.info.base; CALC.S = sommaInter(CALC.U, CALC.W);
  } else {
   var M = st.ex ? st.ex.M : leggiMat(); if (!M) { CALC.err = 'Scrivi numeri interi, frazioni (3/4) o decimali in tutte le caselle.'; return; }
   CALC.M = M; CALC.KI = kerIm(M);
   if (!st.ex && String(st.Z).trim()) { var z = parseLista(st.Z, 3); if (z.err) CALC.err += 'Z: ' + z.err + ' '; else { CALC.Z = spanInfo(z.vs, 3); CALC.AZ = immagineDi(M, CALC.Z); } }
   if (!st.ex && String(st.Y).trim()) { var y = parseLista(st.Y, 3); if (y.err) CALC.err += 'Y: ' + y.err; else { CALC.Y = spanInfo(y.vs, 3); CALC.AY = preimmagine(M, CALC.Y); } }
  }
 }
 vw.disegna(function (D) {
  if (!CALC || (CALC.err && !CALC.S && !CALC.KI)) return;
  var cop = aperta(), mo = st.mostra;
  if (st.modo === 'sottospazi' && CALC.S) {
   if (mo.somma && !cop) { disegnaSp(D, CALC.S.somma, COLS, CALC.S.somma.rank === 3 ? '' : 'U + W', true); if (CALC.S.somma.rank === 3) D.schermo(12, 22, 'U + W = tutto R³', COLS); }
   if (mo.U) disegnaSp(D, CALC.U.info, COLU, 'U');
   if (mo.W) disegnaSp(D, CALC.W.info, COLW, 'W');
   if (mo.inter && !cop) { if (CALC.S.inter.rank === 1) D.retta([0, 0, 0], F(CALC.S.inter.dir), COLI, 'U ∩ W'); else if (CALC.S.inter.rank === 0) D.punto([0, 0, 0], COLI, 'U ∩ W = {0}', 6); else disegnaSp(D, CALC.S.inter, COLI, 'U ∩ W'); }
   if (mo.U && CALC.U.info.rank < 3) CALC.genU.forEach(function (v) { if (!C.isNull(v)) D.vettore([0, 0, 0], F(v), COLU, '', 2); });
   if (mo.W && CALC.W.info.rank < 3) CALC.genW.forEach(function (v) { if (!C.isNull(v)) D.vettore([0, 0, 0], F(v), COLW, '', 2); });
  }
  if (st.modo === 'matrice' && CALC.KI) {
   if (mo.ker && !cop) disegnaSp(D, CALC.KI.ker, COLK, 'Ker A');
   if (mo.im && !cop) { disegnaSp(D, CALC.KI.im, COLIM, CALC.KI.im.rank === 3 ? '' : 'Im A'); if (CALC.KI.im.rank === 3) D.schermo(12, 22, 'Im A = tutto R³', COLIM); }
   for (var j = 0; j < 3; j++) { var col = CALC.M.map(function (r) { return r[j]; }); if (!C.isNull(col)) D.vettore([0, 0, 0], F(col), COLIM, cop ? '' : 'A(e' + ped(j + 1) + ')', 2); }
   if (!cop && CALC.Z && mo.Z) disegnaSp(D, CALC.Z, COLU, 'Z');
   if (!cop && CALC.AZ && mo.AZ) disegnaSp(D, CALC.AZ, COLU, 'A(Z)', true);
   if (!cop && CALC.Y && mo.Y) disegnaSp(D, CALC.Y, COLW, 'Y');
   if (!cop && CALC.AY && mo.AY) disegnaSp(D, CALC.AY, COLW, 'A⁻¹(Y)', true);
  }
 });
 function upd() {
  calcola(); derr.textContent = CALC.err || '';
  var r = [];
  if (st.modo === 'sottospazi' && CALC.S) {
   var U = CALC.U.info, W = CALC.W.info, S = CALC.S;
   if (st.ex) r.push(['dati', 'U: ' + (st.ex.U.tipo === 'eq' ? '' : 'generato da ') + testoDef(st.ex.U) + ' · W: ' + (st.ex.W.tipo === 'eq' ? '' : 'generato da ') + testoDef(st.ex.W)]);
   r.push(['U', descrivi(U)]); r.push(['W', descrivi(W)]);
   r.push(['U + W', descrivi(S.somma) + ' (span dei generatori di U e di W insieme)']);
   r.push(['U ∩ W', descrivi(S.inter) + ' (soluzioni delle equazioni di U e di W insieme)']);
   r.push(['somma diretta?', S.diretta ? 'sì: U ∩ W = {0}, ogni vettore di U + W si scrive in un solo modo u + w' : 'no: U ∩ W ≠ {0}']);
   r.push(['direzioni', U.rank + ' (U) + ' + W.rank + ' (W) = ' + S.somma.rank + ' (U + W) + ' + S.inter.rank + ' (U ∩ W)' + (S.grassmann ? ' ✓' : ' ✗') + '. Direzioni indipendenti = dimensione (settimana 9); questa è la formula di Grassmann.']);
  }
  if (st.modo === 'matrice' && CALC.KI) {
   if (st.ex) r.push(['a', CALC.M.map(fv).join(', ') + ' (righe)']);
   r.push(['Ker A', descrivi(CALC.KI.ker) + ' (sta nel dominio: le x con ax = 0)']);
   r.push(['Im A', descrivi(CALC.KI.im) + ' (sta nel codominio: lo span delle colonne)']);
   r.push(['direzioni', CALC.KI.ker.rank + ' (Ker A) + ' + CALC.KI.im.rank + ' (Im A) = 3 (R³ di partenza): è il teorema di rango-nullità della settimana 10.']);
   if (CALC.Z) r.push(['A(Z)', 'Z = ' + descrivi(CALC.Z) + ' → A(Z) = ' + descrivi(CALC.AZ)]);
   if (CALC.Y) r.push(['A⁻¹(Y)', 'Y = ' + descrivi(CALC.Y) + ' → A⁻¹(Y) = ' + descrivi(CALC.AY) + ' (contiene sempre Ker A)']);
  }
  kv.innerHTML = kvHtml(r);
  dati.classList.toggle('veil', aperta());
  pannelloDomanda(qbox, st, st.ex, esito, function () { costruisci(); upd(); }, function (e, txt) { return e.forma === 'generatore' ? verificaGeneratore(txt, e.dir) : { ok: false }; });
  if (st.ex) qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: function () { esci(); costruisci(); upd(); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
  if (st.ex && aperta() && st.modo === 'sottospazi') qbox.insertBefore(h('div', { class: 'nt', style: 'margin-bottom:6px', text: 'U: ' + (st.ex.U.tipo === 'eq' ? '' : 'generato da ') + testoDef(st.ex.U) + '   ·   W: ' + (st.ex.W.tipo === 'eq' ? '' : 'generato da ') + testoDef(st.ex.W) }), qbox.firstChild.nextSibling);
  if (st.ex && aperta() && st.modo === 'matrice') qbox.insertBefore(h('div', { class: 'nt', style: 'margin-bottom:6px', text: 'a = matrice con righe ' + st.ex.M.map(fv).join(', ') + ' (le colonne sono le frecce verdi).' }), qbox.firstChild.nextSibling);
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b5-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(tp) {
  var e = genSomma(tp); if (!e) return;
  st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = '';
  if (e.U) { st.modo = 'sottospazi'; st.U = { tipo: e.U.tipo, t: testoDef(e.U) }; st.W = { tipo: e.W.tipo, t: testoDef(e.W) }; }
  if (e.M) { st.modo = 'matrice'; st.T = e.M.map(function (r) { return r.map(fq); }); st.Z = ''; st.Y = ''; }
  costruisci(); upd();
 }
 costruisci(); upd();
}

var TOOLS = [
 { id: 'span', title: 'Span e indipendenza', desc: 'Si trascinano i vettori e lo span cresce: retta, piano, tutto lo spazio. Coefficienti con i cursori, relazioni che si chiudono, vettori che si possono togliere, e gli esercizi della scheda 8 con Gauss animato.', largo: true, units: ['d8-4', 'd8-5', 'd8-6'] },
 { id: 'somma', title: 'Somma e intersezione di sottospazi, nucleo e immagine', units: ['d8-2', 'd8-3', 'd8-1'] },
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
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var a = h('div', {}), b = h('div', { style: 'margin-top:16px' });
  if (opts.tool === 'span') { el.appendChild(a); g.ALGLAB.span.mount(a, function (t, ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b5-' + t + '-' + (++nEsiti), ok); }, opts.dati); return; }
  if (opts.tool === 'somma') { el.appendChild(a); toolSomma(a, opts); return; }
  el.appendChild(a); el.appendChild(b); toolSpan(a, opts); toolSomma(b, opts);
 },
 _core: { parseLista: parseLista, parseEquazioni: parseEquazioni, spanInfo: spanInfo, equazioni: equazioni, daEquazioni: daEquazioni, descrivi: descrivi, relazione: relazione,
  indipendenti: indipendenti, superflui: superflui, inSpan: inSpan, combinazione: combinazione, sottospazio: sottospazio, sommaInter: sommaInter, kerIm: kerIm,
  immagineDi: immagineDi, preimmagine: preimmagine, verificaRelazione: verificaRelazione, verificaGeneratore: verificaGeneratore, genVettori: genVettori, genSpan: genSpan,
  genSottospazio: genSottospazio, genSomma: genSomma, testoDef: testoDef, strRelazione: strRelazione, NOMI_TIPO: NOMI_TIPO, PRESET_SPAN: PRESET_SPAN, PRESET_SOMMA: PRESET_SOMMA, PRESET_MAT: PRESET_MAT, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB5;
})(typeof window !== 'undefined' ? window : globalThis);
