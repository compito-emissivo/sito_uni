/* Algebra lineare · Blocco 6 · Laboratori (V10): Basi e coordinate; Nucleo, immagine e rango–nullità; Matrice nelle basi E, F.
 * Basi e coordinate (R² o R³): scegli i vettori della base (scrivendo le coordinate o trascinando le punte) e un vettore v; il
 * programma dice in frazioni esatte (AlgCore) se sono una base e quali sono le coordinate di v; in R² la griglia "deformata"
 * fatta di multipli interi dei vettori di base permette di leggere le coordinate a occhio, in R³ si vede il percorso
 * x₁e₁ → + x₂e₂ → + x₃e₃. Formula generale delle coordinate (le righe dell'inversa).
 * Nucleo, immagine e rango–nullità: matrice a di taglia s × t (fino a 4 × 4), A(v) = av da Rᵗ in Rˢ. Forma a scalini ridotta,
 * colonne dei pivot, base di Ker A (Gauss) e di Im A (colonne della matrice di PARTENZA nelle posizioni dei pivot), barra
 * "t = dim Ker + rango", criteri di iniettività/suriettività/isomorfismo (Prop. 10.3). Disegni: dominio con il nucleo, codominio
 * con l'immagine, e per le matrici quadrate 2 × 2 e 3 × 3 l'animazione (1 − u)I + uA della griglia o del cubo che si schiaccia.
 * Domande sul rango, sul nucleo, sull'iniettività, sulle colonne giuste e del tipo "domanda 5 del compitino" (dimensioni minime).
 * Matrice nelle basi E, F (R² → R²): la colonna j di m_F,E(A) sono le coordinate di A(eⱼ) nella base F, lette sulla griglia di F.
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b6-<tool>-<n>', ok),
 * <tool> = uno dei tool nascosti. Test: tests/atlante_algebra_b6_test.js. */
(function (g) {
'use strict';
var C = g.AlgCore || (typeof require !== 'undefined' ? require('../core/esatto.js') : null);
var V = C.V;
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function mescola(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function fq(x) { return C.str(x).replace(/-/g, '−'); }
function fv(v) { return '(' + v.map(fq).join(', ') + ')'; }
var PED = '₀₁₂₃₄₅₆₇₈₉', APICE = { 1: '', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function ped(n) { return String(n).split('').map(function (c) { return PED[+c]; }).join(''); }
function Rn(n) { return 'R' + (APICE[n] !== undefined ? APICE[n] : '^' + n); }
var VAR = ['x', 'y', 'z', 't'];

/* ================= parte pura (testata) ================= */
function leggiVett(txt, n) { return C.parseVettore(String(txt).trim(), n); }
/* lettura di una matrice scritta a righe: "1 2; 3 4" o una riga per a capo → array di righe (Q) o null */
function leggiMatrice(txt, s, t) {
 var righe = String(txt).split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(Boolean);
 if (righe.length !== s) return null;
 var M = righe.map(function (r) { return C.parseVettore(r, t); });
 return M.every(Boolean) ? M : null;
}
/* i vettori vs (n coordinate) sono una base di Rⁿ? */
function baseInfo(vs, n) {
 var r = C.rank(vs), info = { rank: r, n: n, k: vs.length, base: vs.length === n && r === n };
 if (info.base) info.motivo = vs.length + ' vettori indipendenti in ' + Rn(n) + ', che ha dimensione ' + n + ': sono una base';
 else if (vs.some(C.isNull)) info.motivo = 'c\'è il vettore nullo, quindi sono dipendenti';
 else if (vs.length < n) info.motivo = 'sono meno di ' + n + ': non possono generare ' + Rn(n);
 else if (vs.length > n) info.motivo = 'sono più di ' + n + ': sono dipendenti';
 else info.motivo = 'sono dipendenti (rango ' + r + ' < ' + n + '): generano solo ' + (r === 1 ? 'una retta' : r === 2 ? 'un piano' : 'un sottospazio di dimensione ' + r);
 return info;
}
/* coordinate di v nella base ordinata (vettori in colonna: risolvo [e₁ … eₙ] x = v); null se non è una base */
function coordinate(base, v) {
 var n = v.length; if (!baseInfo(base, n).base) return null;
 var r = C.risolvi(C.trasposta(base), v);
 return r.tipo === 'unica' ? r.x0 : null;
}
/* formula generale: coordinate di (x, y, …) = righe dell'inversa; restituisce le righe (coefficienti di x, y, z, t) */
function formulaCoordinate(base) {
 var n = base.length, cols = [];
 for (var j = 0; j < n; j++) { var e = []; for (var i = 0; i < n; i++) e.push(i === j ? C.ONE : C.ZERO); var c = coordinate(base, e); if (!c) return null; cols.push(c); }
 return cols[0].map(function (_, k) { return cols.map(function (c) { return c[k]; }); });
}
/* forma lineare leggibile: [1/2, −1/2] → "(x − y)/2" se c'è un denominatore comune, altrimenti "2x − 3y" */
function strLin(coeff, vars) {
 vars = vars || VAR;
 var den = coeff.reduce(function (d, c) { var dd = C.Q(c).d; return d * dd / gcdB(d, dd); }, BigInt(1));
 var num = coeff.map(function (c) { return C.mul(c, C.q(den)); }), s = '';
 num.forEach(function (c, i) {
  if (C.isZ(c)) return; var a = C.abs(c), seg = C.sgn(c) < 0 ? (s ? ' − ' : '−') : (s ? ' + ' : '');
  s += seg + (C.eq(a, C.ONE) ? '' : fq(a)) + vars[i];
 });
 if (!s) return '0';
 if (den === BigInt(1)) return s;
 var termini = num.filter(function (c) { return !C.isZ(c); }).length;
 return (termini > 1 ? '(' + s + ')' : s) + '/' + den.toString();
}
function gcdB(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
/* tutto quello che serve su a (s × t): forma ridotta, pivot, basi di Ker e Im, proprietà */
function infoMatrice(M) {
 var s = M.length, t = M[0].length, R = C.rref(M), r = R.rank;
 var ker = C.nucleo(M), im = R.pivots.map(function (j) { return M.map(function (riga) { return riga[j]; }); });
 return { s: s, t: t, R: R.R, pivots: R.pivots, rank: r, dimKer: t - r, ker: ker, imBase: im, iniettiva: r === t, suriettiva: r === s, iso: r === t && r === s };
}
/* m_F,E(A): colonna j = coordinate di A(eⱼ) nella base F. a = matrice di A nelle basi canoniche (s × t) */
function matriceBasi(a, E, F) {
 var t = a[0].length, s = a.length;
 if (!baseInfo(E, t).base) return { err: 'E non è una base del dominio' };
 if (!baseInfo(F, s).base) return { err: 'F non è una base del codominio' };
 var imm = E.map(function (e) { return C.matvec(a, e); }), cols = imm.map(function (w) { return coordinate(F, w); });
 return { imm: imm, cols: cols, M: cols[0].map(function (_, i) { return cols.map(function (c) { return c[i]; }); }) };
}
/* "domanda 5 del compitino": A: Rⁿ → Rᵐ con una condizione; W ⊆ Rᵐ con W + Im(A) = Rᵐ: minima dim W = m − (rango massimo).
 * cond: 'noninj' (non iniettiva: rango ≤ n − 1), 'inj' (iniettiva: rango = n, serve n ≤ m), 'rango' (rango = r), 'nonsur' (non suriettiva). */
function rangoMax(n, m, cond, r) {
 if (cond === 'noninj') return Math.min(n - 1, m);
 if (cond === 'inj') return n <= m ? n : null;
 if (cond === 'rango') return r <= Math.min(n, m) ? r : null;
 if (cond === 'nonsur') return Math.min(n, m - 1);
 return Math.min(n, m);
}
function minDimW(n, m, cond, r) { var rm = rangoMax(n, m, cond, r); return rm === null ? null : m - rm; }
/* A: Rⁿ → Rᵐ iniettiva e W ⊆ Rᵐ di dimensione k: dim(W ∩ Im A) ≥ k + n − m (Grassmann), e il minimo si raggiunge */
function minInter(n, m, k) { return n > m || k > m ? null : Math.max(0, k + n - m); }
/* verifiche delle risposte scritte */
function verificaVettore(txt, atteso) {
 var v = leggiVett(txt, atteso.length);
 if (!v) return { ok: false, msg: 'Scrivi ' + atteso.length + ' numeri (anche frazioni), es. ' + (atteso.length === 2 ? '1 −1/2' : '1 0 −2') + '.' };
 return { ok: C.veq(v, atteso) };
}
function verificaMatrice(txt, atteso) {
 var M = leggiMatrice(txt, atteso.length, atteso[0].length);
 if (!M) return { ok: false, msg: 'Scrivi la matrice a righe separate da ";", es. 1 2; 3 4.' };
 return { ok: M.every(function (r, i) { return C.veq(r, atteso[i]); }) };
}
function verificaNumero(txt, atteso) {
 var x = C.parseQ(String(txt).trim().replace(/^d\s*=\s*/i, '').replace(/[−–]/g, '-'));
 if (!x) return { ok: false, msg: 'Scrivi un numero.' };
 return { ok: C.eq(x, atteso) };
}

/* ---------- generatori di esercizi ---------- */
function rvec(n, a, b) { var o = []; for (var i = 0; i < n; i++) o.push(C.Q(rnd(a, b))); return o; }
function piccolo(v, k) { return v.every(function (x) { return Math.abs(C.toNum(x)) <= (k || 4); }); }
function combinazione(vs, c) { var o = vs[0].map(function () { return C.ZERO; }); vs.forEach(function (v, i) { o = C.vadd(o, C.vscale(c[i], v)); }); return o; }
/* base "comoda" di Rⁿ: rango n, coordinate piccole, determinante (rapporto dei volumi) piccolo così le coordinate restano semplici */
function genBase(n) {
 for (var t = 0; t < 5000; t++) {
  var vs = []; for (var i = 0; i < n; i++) vs.push(rvec(n, -2, 2));
  if (vs.some(C.isNull) || C.rank(vs) !== n) continue;
  var d = Math.abs(detF(vs)); if (d > (n === 2 ? 3 : 4)) continue;
  return vs;
 }
 return null;
}
function detF(M) { // determinante in virgola mobile, solo per scegliere esempi comodi
 var A = M.map(function (r) { return r.map(C.toNum); }), n = A.length, d = 1;
 for (var c = 0; c < n; c++) {
  var p = c; for (var i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
  if (Math.abs(A[p][c]) < 1e-12) return 0; if (p !== c) { var tmp = A[p]; A[p] = A[c]; A[c] = tmp; d = -d; }
  d *= A[c][c]; for (i = c + 1; i < n; i++) { var f = A[i][c] / A[c][c]; for (var j = c; j < n; j++) A[i][j] -= f * A[c][j]; }
 }
 return d;
}
function genCoord(tipo, n) {
 n = n || 2; var e = { tipo: tipo, dim: n }, vs, c;
 if (tipo === 'base') {
  var si = Math.random() < 0.5;
  for (var t = 0; t < 3000; t++) {
   if (si) vs = genBase(n);
   else {
    vs = genBase(n); if (!vs) continue;
    var k = rnd(0, n - 1), alt = vs.filter(function (_, i) { return i !== k; });
    vs[k] = Math.random() < 0.15 ? vs[k].map(function () { return C.ZERO; }) : combinazione(alt, alt.map(function () { return C.Q(pick([-2, -1, 1, 2])); }));
   }
   if (vs && vs.every(function (v) { return piccolo(v); }) && baseInfo(vs, n).base === si) break;
  }
  e.vs = vs; e.opz = ['Sì, sono una base di ' + Rn(n), 'No, non sono una base']; e.ok = si ? 0 : 1; e.tool = 'cbase';
  e.testo = 'Questi ' + n + ' vettori sono una base di ' + Rn(n) + '? (Le scritte e la griglia restano coperte finché non rispondi.)';
  e.sol = 'Rango ' + C.rank(vs) + ': ' + baseInfo(vs, n).motivo + '.';
  return e;
 }
 // 'coord' e 'leggi': base comoda e v con coordinate intere piccole
 for (var t2 = 0; t2 < 3000; t2++) {
  vs = genBase(n); if (!vs) continue;
  c = rvec(n, -2, 2); if (c.every(C.isZ) || (n === 2 && c.some(C.isZ) && Math.random() < 0.7)) continue;
  var v = combinazione(vs, c); if (!piccolo(v, n === 2 ? 4 : 5)) continue;
  if (tipo === 'coord' && vs.some(function (b) { return C.veq(b, v); })) continue;
  e.vs = vs; e.v = v; e.c = c; break;
 }
 e.forma = 'vettore'; e.ph = n === 2 ? 'es. 2 −1' : 'es. 1 0 −2'; e.tool = 'ccoord';
 e.testo = tipo === 'leggi' ? 'Leggi sulla griglia di e₁, e₂ le coordinate di v nella base ordinata (e₁, e₂): scrivi x₁ x₂ con v = x₁e₁ + x₂e₂.'
  : 'Calcola le coordinate di v = ' + fv(e.v) + ' nella base ordinata (' + e.vs.map(function (_, i) { return 'e' + ped(i + 1); }).join(', ') + '): scrivi ' + e.vs.map(function (_, i) { return 'x' + ped(i + 1); }).join(' ') + '.';
 e.sol = 'v = ' + e.c.map(function (x, i) { return fq(x) + '·e' + ped(i + 1); }).join(' + ').replace(/\+ −/g, '− ') + ', quindi le coordinate sono ' + fv(e.c) + '.';
 return e;
}
/* matrice s × t di rango r, interi piccoli, nessuna colonna nulla se possibile */
function genMatrice(s, t, r) {
 for (var k = 0; k < 5000; k++) {
  var B = [], Cc = [], i;
  for (i = 0; i < r; i++) B.push(rvec(t, -2, 2));
  for (i = 0; i < s; i++) Cc.push(rvec(r, -1, 1));
  var M = r === 0 ? Cc.map(function () { return rvec(t, 0, 0); }) : C.matmul(Cc, B);
  if (C.rank(M) !== r || !M.every(function (riga) { return piccolo(riga, 5); })) continue;
  if (r > 0 && M.some(function (riga) { return C.isNull(riga); }) && Math.random() < 0.8) continue;
  return M;
 }
 return null;
}
var NOMI_ISO = ['isomorfismo (iniettiva e suriettiva)', 'iniettiva ma non suriettiva', 'suriettiva ma non iniettiva', 'né iniettiva né suriettiva'];
function classeIso(I) { return I.iniettiva && I.suriettiva ? 0 : I.iniettiva ? 1 : I.suriettiva ? 2 : 3; }
function sottoinsiemi(n, k) { var out = []; (function rec(start, acc) { if (acc.length === k) { out.push(acc.slice()); return; } for (var i = start; i < n; i++) { acc.push(i); rec(i + 1, acc); acc.pop(); } })(0, []); return out; }
function nomiColonne(idx) { return 'colonne ' + idx.map(function (j) { return j + 1; }).join(', '); }
function genDim(tipo) {
 var e = { tipo: tipo }, s, t, r, M, I;
 if (tipo === 'comp5') {
  var fam = pick(['noninj', 'noninj', 'inj', 'rango', 'inter']), n, m, k, d;
  for (var q = 0; q < 500; q++) {
   n = rnd(2, 6); m = rnd(3, 9);
   if (fam === 'noninj') { d = minDimW(n, m, 'noninj'); if (n - 1 > m) continue; e.testo = 'A: ' + Rn(n) + ' → ' + Rn(m) + ' è lineare e non iniettiva. W è un sottospazio di ' + Rn(m) + ' con ' + Rn(m) + ' = W + Im(A). Qual è la minima dimensione possibile d di W?'; }
   if (fam === 'inj') { if (n > m) continue; d = minDimW(n, m, 'inj'); e.testo = 'A: ' + Rn(n) + ' → ' + Rn(m) + ' è lineare e iniettiva. W ⊆ ' + Rn(m) + ' con ' + Rn(m) + ' = W + Im(A). Minima dimensione possibile d di W?'; }
   if (fam === 'rango') { r = rnd(1, Math.min(n, m)); d = minDimW(n, m, 'rango', r); e.testo = 'A: ' + Rn(n) + ' → ' + Rn(m) + ' è lineare con dim Ker(A) = ' + (n - r) + '. W ⊆ ' + Rn(m) + ' con ' + Rn(m) + ' = W + Im(A). Minima dimensione possibile d di W?'; }
   if (fam === 'inter') { if (n > m) continue; k = rnd(1, m - 1); d = minInter(n, m, k); e.testo = 'A: ' + Rn(n) + ' → ' + Rn(m) + ' è lineare e iniettiva, W ⊆ ' + Rn(m) + ' ha dimensione ' + k + '. Qual è la minima dimensione possibile d di W ∩ Im(A)?'; }
   if (d !== null && d >= 0) break;
  }
  e.d = C.Q(d); e.forma = 'numero'; e.ph = 'es. 4'; e.tool = 'dcomp'; e.fam = fam; e.n = n; e.m = m; e.k = k; e.r = r;
  if (fam === 'inter') e.sol = 'dim Im(A) = ' + n + ' (iniettiva). Per Grassmann dim(W ∩ Im A) = ' + k + ' + ' + n + ' − dim(W + Im A) ≥ ' + k + ' + ' + n + ' − ' + m + (k + n - m <= 0 ? ', che non dà vincoli: si può avere W ∩ Im A = {0}' : '') + '. Quindi d = ' + d + '.';
  else { var rm = rangoMax(n, m, fam, r); e.sol = 'Il rango di A è al massimo ' + rm + (fam === 'noninj' ? ' (non iniettiva: dim Ker ≥ 1, quindi rango ≤ ' + n + ' − 1' + (n - 1 > m ? '' : '') + ')' : fam === 'inj' ? ' (iniettiva: rango = ' + n + ')' : ' (rango = ' + n + ' − ' + (n - r) + ')') + '. Da ' + m + ' = dim(W + Im A) ≤ dim W + rango segue dim W ≥ ' + m + ' − ' + rm + ' = ' + d + ', e un complemento di Im A di quella dimensione va bene. d = ' + d + '.'; }
  return e;
 }
 for (var tt = 0; tt < 500; tt++) {
  s = rnd(2, 4); t = rnd(2, 4); r = rnd(Math.min(1, Math.min(s, t)), Math.min(s, t));
  if (tipo === 'iso') { var cl = rnd(0, 3); if (cl === 0) { t = s; r = s; } if (cl === 1) { if (t >= s) t = s - 1; if (t < 1) continue; r = t; } if (cl === 2) { if (s >= t) s = t - 1; if (s < 1) continue; r = s; } if (cl === 3) { r = Math.min(s, t) - 1; if (r < 1) continue; } }
  if (tipo === 'colonne' && (r < 1 || r === t)) continue;
  M = genMatrice(s, t, r); if (!M) continue;
  I = infoMatrice(M);
  if (tipo === 'colonne') {
   var giusta = I.pivots, cattive = sottoinsiemi(t, r).filter(function (idx) { return C.rank(idx.map(function (j) { return M.map(function (riga) { return riga[j]; }); })) < r; });
   if (cattive.length < 2) continue;
   var scelte = mescola([giusta].concat(mescola(cattive).slice(0, 3)));
   e.opz = scelte.map(nomiColonne); e.ok = scelte.indexOf(giusta);
   e.testo = 'Quali colonne di a formano una base di Im(A)? (Una sola scelta è giusta: le altre sono dipendenti.)';
  }
  break;
 }
 e.M = M; e.I = I;
 if (tipo === 'rango') { e.opz = []; for (var i = 0; i <= Math.min(I.s, I.t); i++) e.opz.push('rango ' + i); e.ok = I.rank; e.testo = 'Qual è il rango di a (dimensione dell\'immagine)?'; }
 if (tipo === 'ker') { e.opz = []; for (i = 0; i <= I.t; i++) e.opz.push('dim Ker = ' + i); e.ok = I.dimKer; e.testo = 'A: ' + Rn(I.t) + ' → ' + Rn(I.s) + '. Quanto vale dim Ker(A)?'; }
 if (tipo === 'iso') { e.opz = NOMI_ISO.slice(); e.ok = classeIso(I); e.testo = 'A: ' + Rn(I.t) + ' → ' + Rn(I.s) + ', A(v) = av. Com\'è A?'; }
 e.tool = { rango: 'drango', ker: 'dker', iso: 'diso', colonne: 'dcol' }[tipo];
 e.sol = 'Gauss: ' + I.rank + ' pivot (colonne ' + I.pivots.map(function (j) { return j + 1; }).join(', ') + '). Rango ' + I.rank + ', dim Ker = ' + I.t + ' − ' + I.rank + ' = ' + I.dimKer + '. ' +
  (I.iso ? 'Isomorfismo.' : (I.iniettiva ? 'Iniettiva' : 'Non iniettiva (Ker ≠ {0})') + ', ' + (I.suriettiva ? 'suriettiva' : 'non suriettiva (rango ' + I.rank + ' < ' + I.s + ')') + '.') +
  ' Base di Im(A): le colonne ' + I.pivots.map(function (j) { return j + 1; }).join(', ') + ' della matrice di partenza.';
 return e;
}
function genMat(tipo) {
 var e = { tipo: tipo }, a, E, F, R;
 for (var k = 0; k < 3000; k++) {
  a = [rvec(2, -2, 3), rvec(2, -2, 3)]; if (C.rank(a) < 1) continue;
  E = Math.random() < 0.4 ? [V([1, 0]), V([0, 1])] : genBase(2); F = genBase(2);
  if (!E || !F || Math.abs(detF(F)) !== 1) continue; // F con determinante ±1: coordinate intere
  R = matriceBasi(a, E, F); if (R.err) continue;
  if (!R.M.every(function (riga) { return piccolo(riga, 6); }) || !R.imm.every(function (w) { return piccolo(w, 5); })) continue;
  break;
 }
 e.a = a; e.E = E; e.F = F; e.R = R;
 if (tipo === 'colonna') { e.j = rnd(0, 1); e.forma = 'vettore'; e.ph = 'es. 2 −1'; e.atteso = R.cols[e.j]; e.tool = 'mcol';
  e.testo = 'Scrivi la colonna ' + (e.j + 1) + ' di m_F,E(A): le coordinate di A(e' + ped(e.j + 1) + ') nella base F = (f₁, f₂).'; }
 else { e.forma = 'matrice'; e.ph = 'es. 1 2; 3 4'; e.atteso = R.M; e.tool = 'mmat'; e.testo = 'Scrivi m_F,E(A) a righe, separate da ";" (es. 1 2; 3 4).'; }
 e.sol = 'A(e₁) = ' + fv(R.imm[0]) + ' = ' + fq(R.cols[0][0]) + 'f₁ + ' + fq(R.cols[0][1]) + 'f₂; A(e₂) = ' + fv(R.imm[1]) + ' = ' + fq(R.cols[1][0]) + 'f₁ + ' + fq(R.cols[1][1]) + 'f₂. Le coordinate vanno in colonna: m_F,E(A) = ' + strMat(R.M) + '.';
 e.sol = e.sol.replace(/\+ −/g, '− ');
 return e;
}
function strMat(M) { return '[' + M.map(function (r) { return '[' + r.map(fq).join(', ') + ']'; }).join(', ') + ']'; }

/* ================= interfaccia ================= */
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
 return e;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var CSS = '.av6{color:var(--tx)}.av6 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:14px}' +
 '.av6 .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px;min-width:0}.av6 h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}' +
 '.av6 canvas{background:#0b1020;border-radius:10px;width:100%;aspect-ratio:5/4;display:block}.av6 .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.av6 .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:6px 11px;margin:2px;cursor:pointer;font:inherit;font-size:14px}.av6 .eb:hover{border-color:var(--hd,#9fb4ff)}' +
 '.av6 .eb.on{background:#33406e;border-color:var(--hd,#9fb4ff)}.av6 .eb.prim{background:var(--ac);border-color:var(--ac);color:#fff}.av6 .eb:disabled{opacity:.45;cursor:default}' +
 '.av6 .kv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:15px}.av6 .kv b{color:var(--mu);font-weight:600}' +
 '.av6 input[type=text]{font:inherit;font-size:15px;padding:6px 8px;width:120px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);min-width:0}.av6 select{font:inherit;padding:6px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);max-width:100%}' +
 '.av6 .riga{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.av6 .riga label{font-size:14px;color:var(--mu)}.av6 .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}' +
 '.av6 .fbk{font-weight:700;margin:8px 0 4px}.av6 .fbk.si{color:var(--ok)}.av6 .fbk.no{color:var(--rv)}.av6 .veil{filter:blur(7px);pointer-events:none;user-select:none}.av6 .err{color:var(--rv);font-size:13px}' +
 '.av6 table.mx{border-collapse:separate;border-spacing:0;margin:6px 0;font-size:16px}.av6 table.mx td{padding:3px 6px;text-align:center}' +
 '.av6 table.mx td.lb{border-left:2px solid var(--tx);border-top:2px solid var(--tx);border-bottom:2px solid var(--tx);padding:0;min-width:6px;width:6px}.av6 table.mx td.rb{border-right:2px solid var(--tx);border-top:2px solid var(--tx);border-bottom:2px solid var(--tx);padding:0;min-width:6px;width:6px}' +
 '.av6 table.mx td.pv{background:rgba(81,207,102,.18);border-radius:4px}.av6 table.mx td.pv1{color:#51cf66;font-weight:700}' +
 '.av6 .mxin input[type=text]{width:52px;text-align:center}.av6 .leg{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:4px}' +
 '.av6 .tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;margin:2px;border:1px solid var(--bd)}.av6 .tag.si{color:var(--ok);border-color:var(--ok)}.av6 .tag.no{color:var(--mu)}' +
 '.av6 .vrow input[type=text]{width:130px}.av6 .mxs{display:flex;flex-wrap:wrap;gap:14px;align-items:center}.av6 .mxs .cap{font-size:13px;color:var(--mu)}' +
 '.av6 .barra{display:flex;gap:3px;margin:6px 0 2px}.av6 .barra span{flex:1;text-align:center;padding:6px 0;border-radius:6px;font-size:13px;font-weight:600;color:#0b1020}' +
 '.av6 .barra .k{background:#ff6b6b}.av6 .barra .i{background:#51cf66}.av6 .barra .f{background:#33406e;color:var(--mu)}' +
 '@media (min-width:1000px){.av6 .grid{grid-template-columns:minmax(0,3fr) minmax(320px,2fr)}}';
var COLE = ['#ff9a3c', '#4dd4ff', '#c084fc'], COLF = ['#ff6b9d', '#9ae6b4'], COLV = '#ffd24a', COLK = '#ff6b6b', COLI = '#51cf66';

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
  var in1 = h('input', { type: 'text', placeholder: e.ph || '', style: 'flex:1;min-width:180px' }), msg = h('div', { class: 'err' });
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
function piedeDomanda(qbox, st, nuova, esci) {
 if (!st.ex) return;
 qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: esci }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
}
function F3(v) { var o = v.map(C.toNum); while (o.length < 3) o.push(0); return o; }
function kvHtml(r) { return r.map(function (z) { return '<b>' + esc(z[0]) + '</b><span>' + esc(z[1]) + '</span>'; }).join(''); }
function strVett(v) { return v.map(fq).join(' '); }
/* tabella HTML di una matrice; evid = indici di colonna da evidenziare, pivot = posizioni [riga, colonna] dei pivot */
function tabMat(M, evid, pivot) {
 var t = h('table', { class: 'mx' });
 M.forEach(function (riga, i) {
  var tr = h('tr', {}); if (i === 0) tr.appendChild(h('td', { class: 'lb', rowspan: M.length }));
  riga.forEach(function (x, j) { var cl = (evid && evid.indexOf(j) >= 0 ? 'pv' : '') + (pivot && pivot.some(function (p) { return p[0] === i && p[1] === j; }) ? ' pv1' : ''); tr.appendChild(h('td', { class: cl, text: fq(x) })); });
  if (i === 0) tr.appendChild(h('td', { class: 'rb', rowspan: M.length })); t.appendChild(tr);
 });
 return t;
}
/* griglia deformata del piano: rette k·b + λ·a (k intero), tagliate dalla scatola visibile */
function grigliaBase(D, vw, a, b, col) {
 var E = g.AlgVista3D._geo.estensione(vw.W.L, vw.W.zoom), nb = Math.hypot(b[0], b[1]), na = Math.hypot(a[0], a[1]);
 if (nb < 1e-9 || na < 1e-9) return;
 for (var k = -60; k <= 60; k++) {
  var P = [k * b[0], k * b[1], 0], s = g.AlgVista3D._geo.tagliaRetta(P, [a[0], a[1], 0], E);
  if (s) D.segmento(s[0], s[1], col, k === 0 ? 1.6 : 1);
 }
}

/* ======== V10a · Basi e coordinate ======== */
var PRESET_COORD = [
 ['n31', 'Note, Es. 3.1(2): base ((1, 1), (1, 0)), v = (3, 1)', 2, ['1 1', '1 0'], '3 1'],
 ['n31r', 'Stessa base in ordine opposto ((1, 0), (1, 1))', 2, ['1 0', '1 1'], '3 1'],
 ['m2315', 'Appunti, Es. 9.20: base ((−1, 1), (2, 1)), v = (1, 5)', 2, ['-1 1', '2 1'], '1 5'],
 ['e96', 'Appunti, Es. 9.6: base ((2, 0), (1, 1)), v = (3, 2)', 2, ['2 0', '1 1'], '3 2'],
 ['q1d', 'Non base: (1, 2), (2, 4)', 2, ['1 2', '2 4'], '1 3'],
 ['s92', 'Scheda 9, es. 2: (1, 1, 0), (1, −1, 0), (0, 0, 1); v = (−1, 2, 3)', 3, ['1 1 0', '1 -1 0', '0 0 1'], '-1 2 3'],
 ['s91a', 'Scheda 9, es. 1a: (1, 1, 1), (−1, 1, 0), (1, 0, −1)', 3, ['1 1 1', '-1 1 0', '1 0 -1'], '2 1 0'],
 ['s91d', 'Scheda 9, es. 1d (non base): (1, −2, −1), (1, −1, 0), (2, 0, 2)', 3, ['1 -2 -1', '1 -1 0', '2 0 2'], '1 1 1'],
 ['m61', 'Maffei 6.1: w₁, w₂, w₃ = (1, 1, 1), (1, 1, 0), (1, −1, 0)', 3, ['1 1 1', '1 1 0', '1 -1 0'], '0 2 1']
];
function toolCoordinate(el, opts) {
 var st = { dim: 2, vs: [V([1, 1]), V([1, 0])], v: V([3, 1]), griglia: true, percorso: true, ex: null, n: 0, punti: { ok: 0, tot: 0 } };
 var root = h('div', { class: 'av6' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {}), vbox = h('div', {}), ierr = h('div', { class: 'err' }), mostraBox = h('div', { class: 'riga' });
 var psel = h('select', {});
 psel.onchange = function () { var P = PRESET_COORD.filter(function (x) { return x[0] === psel.value; })[0]; if (!P) return; impostaDim(P[2]); st.vs = P[3].map(function (s) { return C.parseVettore(s, P[2]); }); st.v = C.parseVettore(P[4], P[2]); esci(); costruisci(); upd(); };
 var bDim = h('button', { class: 'eb', onclick: function () { impostaDim(st.dim === 2 ? 3 : 2); st.vs = st.dim === 2 ? [V([1, 1]), V([1, 0])] : [V([1, 1, 0]), V([1, -1, 0]), V([0, 0, 1])]; st.v = st.dim === 2 ? V([3, 1]) : V([-1, 2, 3]); esci(); costruisci(); upd(); } });
 var viste = h('span', {});
 var kv = h('div', { class: 'kv' }), tags = h('div', {}), dati = h('div', {}, [kv, tags]), qbox = h('div', { class: 'qbox' }), tipiBox = h('div', {});
 var nota = h('p', { class: 'nt' });
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Basi e coordinate · trascina le punte o scrivi le coordinate' }), cv, h('div', { class: 'riga' }, [bDim, viste]), mostraBox, nota,
  h('div', { class: 'riga' }, [psel]), vbox, ierr]);
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Dati (esatti)' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }), tipiBox, qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 var vw = g.AlgVista3D.crea(cv, { L: 4, dim: 2 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci() { st.ex = null; st.esito = null; costruisci(); upd(); }
 function impostaDim(n) { if (st.dim === n) return; st.dim = n; vw.imposta({ dim: n }); if (n === 3) vw.vista('3d'); }
 function daFloat(P) { return P.slice(0, st.dim).map(function (x) { return C.q(Math.round(x * 2), 2); }); }
 [0, 1, 2].forEach(function (i) {
  vw.maniglie.push({ get: function () { return F3(st.vs[i]); }, set: function (P) { st.vs[i] = daFloat(P); upd(true); }, fine: function () { costruisci(); upd(); }, col: COLE[i], attiva: function () { return i < st.dim && !aperta(); } });
 });
 vw.maniglie.push({ get: function () { return F3(st.v); }, set: function (P) { st.v = daFloat(P); upd(true); }, fine: function () { costruisci(); upd(); }, col: COLV, attiva: function () { return !aperta() || (st.ex && st.ex.tipo === 'base'); } });
 function costruisci() {
  psel.innerHTML = ''; psel.appendChild(h('option', { value: '', text: 'Esempi delle note, degli appunti e delle schede…' }));
  PRESET_COORD.forEach(function (x) { psel.appendChild(h('option', { value: x[0], text: x[1] })); });
  psel.disabled = aperta();
  bDim.textContent = st.dim === 2 ? 'Passa a R³' : 'Passa a R²'; bDim.disabled = aperta();
  viste.innerHTML = ''; if (st.dim === 3) [['3d', 'Vista 3D'], ['xy', 'dall\'alto'], ['xz', 'di fronte']].forEach(function (x) { viste.appendChild(h('button', { class: 'eb', text: x[1], onclick: function () { vw.vista(x[0]); } })); });
  vbox.innerHTML = '';
  st.vs.forEach(function (v, i) {
   var inp = h('input', { type: 'text', value: strVett(v) }); inp.disabled = aperta();
   inp.onchange = function () { var x = leggiVett(inp.value, st.dim); if (!x) { ierr.textContent = 'e' + ped(i + 1) + ': scrivi ' + st.dim + ' coordinate, es. ' + (st.dim === 2 ? '1 −1/2' : '1 0 −2') + '.'; return; } ierr.textContent = ''; st.vs[i] = x; upd(); };
   vbox.appendChild(h('div', { class: 'riga vrow' }, [h('label', { html: '<span class="leg" style="background:' + COLE[i] + '"></span>e' + ped(i + 1) + ' =' }), inp]));
  });
  var iv = h('input', { type: 'text', value: strVett(st.v) }); iv.disabled = aperta();
  iv.onchange = function () { var x = leggiVett(iv.value, st.dim); if (!x) { ierr.textContent = 'v: scrivi ' + st.dim + ' coordinate.'; return; } ierr.textContent = ''; st.v = x; upd(); };
  vbox.appendChild(h('div', { class: 'riga vrow' }, [h('label', { html: '<span class="leg" style="background:' + COLV + '"></span>v =' }), iv]));
  mostraBox.innerHTML = '';
  [['griglia', st.dim === 2 ? 'griglia della base' : 'scatola delle coordinate'], ['percorso', 'percorso x₁e₁ + …']].forEach(function (x) {
   mostraBox.appendChild(h('button', { class: 'eb' + (st[x[0]] ? ' on' : ''), text: x[1], onclick: function () { st[x[0]] = !st[x[0]]; costruisci(); upd(); } }));
  });
  nota.textContent = st.dim === 2 ? 'In viola la griglia fatta di multipli interi di e₁ ed e₂: ogni incrocio è un punto con coordinate intere nella base. Le coordinate di v si leggono contando i passi lungo e₁ (arancio) e poi lungo e₂ (azzurro). Se e₁, e₂ sono sulla stessa retta la griglia si schiaccia: non è una base.'
   : 'Il percorso tratteggiato va da 0 a x₁e₁, poi aggiunge x₂e₂ e x₃e₃ e arriva a v. Con la vista 3D si ruota trascinando lo sfondo. Se i tre vettori stanno in un piano non sono una base.';
  tipiBox.innerHTML = '';
  [['base', 'Sono una base?'], ['coord', 'Coordinate di v']].concat(st.dim === 2 ? [['leggi', 'Leggi sulla griglia']] : []).forEach(function (x) { tipiBox.appendChild(h('button', { class: 'eb', text: x[1], onclick: function () { nuova(x[0]); } })); });
 }
 vw.disegna(function (D) {
  var n = st.dim, vs = st.vs, info = baseInfo(vs, n), cop = aperta(), tipo = st.ex && st.ex.tipo, c = info.base ? coordinate(vs, st.v) : null;
  var mostraGriglia = st.griglia && (!cop || tipo === 'leggi'), mostraPerc = st.percorso && !cop;
  if (n === 2) {
   if (info.base && mostraGriglia) { grigliaBase(D, vw, F3(vs[0]), F3(vs[1]), 'rgba(192,132,252,0.45)'); grigliaBase(D, vw, F3(vs[1]), F3(vs[0]), 'rgba(192,132,252,0.45)'); }
   if (!info.base && !cop && info.rank === 1) { var dir = vs.filter(function (v) { return !C.isNull(v); })[0]; D.retta([0, 0, 0], F3(dir), 'rgba(255,107,107,0.8)', 'tutto sulla retta: non è una base', true); }
  } else if (!cop) {
   if (!info.base && info.rank === 2) { var nn = C.cross(vs[0], vs[1]); if (C.isNull(nn)) nn = C.cross(vs[0], vs[2]); if (C.isNull(nn)) nn = C.cross(vs[1], vs[2]); D.piano(F3(nn), 0, '#ff6b6b', 'i tre vettori stanno in un piano'); }
   if (info.base && c && st.griglia) { // parallelepipedo delle coordinate: lati x₁e₁, x₂e₂, x₃e₃
    var a = C.vscale(c[0], vs[0]), b = C.vscale(c[1], vs[1]), d = C.vscale(c[2], vs[2]), O = [V([0, 0, 0])];
    var P = [O[0], a, b, d, C.vadd(a, b), C.vadd(a, d), C.vadd(b, d), C.vadd(C.vadd(a, b), d)].map(F3);
    [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 4], [2, 6], [3, 5], [3, 6], [4, 7], [5, 7], [6, 7]].forEach(function (e2) { D.segmento(P[e2[0]], P[e2[1]], 'rgba(192,132,252,0.35)', 1); });
   }
  }
  vs.forEach(function (v, i) { if (!C.isNull(v)) D.vettore([0, 0, 0], F3(v), COLE[i], 'e' + ped(i + 1)); else D.punto([0, 0, 0], COLE[i], 'e' + ped(i + 1) + ' = 0', 5); });
  if (!(cop && tipo === 'base')) {
   D.vettore([0, 0, 0], F3(st.v), COLV, 'v', 2.2);
   if (c && mostraPerc) { var Pp = [0, 0, 0]; c.forEach(function (x, i) { var Q = F3(C.vscale(x, vs[i])), N = [Pp[0] + Q[0], Pp[1] + Q[1], Pp[2] + Q[2]]; D.segmento(Pp, N, COLE[i], 2, true); if (!C.isZ(x)) D.testo([(Pp[0] + N[0]) / 2, (Pp[1] + N[1]) / 2, (Pp[2] + N[2]) / 2], fq(x) + 'e' + ped(i + 1), COLE[i]); Pp = N; }); }
  }
 });
 function upd(soloDisegno) {
  if (!soloDisegno) {
   var n = st.dim, vs = st.vs, info = baseInfo(vs, n), r = [];
   r.push(['base di ' + Rn(n) + '?', (info.base ? 'sì: ' : 'no: ') + info.motivo]);
   if (info.base) {
    var c = coordinate(vs, st.v), fc = formulaCoordinate(vs);
    r.push(['coordinate di v', fv(c) + ', cioè v = ' + c.map(function (x, i) { return fq(x) + '·e' + ped(i + 1); }).join(' + ').replace(/\+ −/g, '− ')]);
    r.push(['formula generale', fc.map(function (riga, i) { return 'x' + ped(i + 1) + ' = ' + strLin(riga); }).join(',  ') + '  (coordinate di (' + VAR.slice(0, n).join(', ') + '))']);
    if (n === 2) r.push(['ordine opposto', 'nella base (e₂, e₁) le coordinate di v sono ' + fv([c[1], c[0]]) + ': il vettore è lo stesso, cambia la scrittura']);
    r.push(['come si calcola', 'si risolve il sistema x₁e₁ + … + x' + ped(n) + 'e' + ped(n) + ' = v (vettori della base in colonna); la soluzione è unica perché la base genera ed è indipendente (Prop. 9.9)']);
   } else r.push(['coordinate', 'non definite: servono una base (generano tutto e sono indipendenti)']);
   kv.innerHTML = kvHtml(r);
   tags.innerHTML = ''; [['genera ' + Rn(n), info.rank === n], ['indipendenti', info.rank === vs.length], ['base', info.base]].forEach(function (z) { tags.appendChild(h('span', { class: 'tag ' + (z[1] ? 'si' : 'no'), text: (z[1] ? '✓ ' : '✗ ') + z[0] })); });
   dati.classList.toggle('veil', aperta());
   pannelloDomanda(qbox, st, st.ex, esito, function () { costruisci(); upd(); }, function (e, txt) { return verificaVettore(txt, e.c); });
   if (st.ex && aperta() && st.ex.tipo === 'coord') qbox.insertBefore(h('div', { class: 'nt', style: 'margin-bottom:6px', text: 'Base: ' + st.ex.vs.map(function (v, i) { return 'e' + ped(i + 1) + ' = ' + fv(v); }).join(', ') }), qbox.firstChild.nextSibling);
   piedeDomanda(qbox, st, nuova, esci);
  }
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b6-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(tp) {
  var e = genCoord(tp, st.dim); if (!e || !e.vs) return;
  st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = '';
  st.vs = e.vs.slice(); if (e.v) st.v = e.v;
  costruisci(); upd();
 }
 costruisci(); upd();
}

/* ======== V10b · Nucleo, immagine e rango–nullità ======== */
var PRESET_DIM = [
 ['pxy', 'Note, Es. 1.1(1): proiezione sul piano xy', ['1 0 0', '0 1 0', '0 0 0']],
 ['e105', 'Appunti, Es. 10.5: R³ → R², (1 0 1; 0 1 1)', ['1 0 1', '0 1 1']],
 ['q16', 'Domanda breve 16: colonne dei pivot 1 e 3', ['1 2 1', '1 2 3', '2 4 4']],
 ['s104a', 'Scheda 10, es. 4: A', ['2 1 1', '1 -1 0']],
 ['s104c', 'Scheda 10, es. 4: C', ['2 0', '1 3', '1 0']],
 ['s104d', 'Scheda 10, es. 4: D', ['1 1', '2 2', '3 3']],
 ['s104e', 'Scheda 10, es. 4: E', ['2 1 0', '0 1 0', '1 1 0']],
 ['s104f', 'Scheda 10, es. 4: F (invertibile)', ['2 1 0', '0 1 1', '1 0 1']],
 ['s1011a', 'Scheda 10, es. 11: a (3 × 4)', ['1 0 1 1', '2 -1 3 0', '3 1 2 0']],
 ['s1011b', 'Scheda 10, es. 11: b (4 × 3)', ['1 5 7', '3 -1 2', '-5 7 3', '4 4 9']],
 ['s105a', 'Scheda 10, es. 5a: Ker ⊋ Im', ['0 0 0', '0 0 0', '1 0 0']],
 ['s105b', 'Scheda 10, es. 5b: Ker ⊊ Im', ['0 1 0', '0 0 1', '0 0 0']],
 ['rot', 'Rotazione di 90° (isomorfismo)', ['0 -1', '1 0']],
 ['zero', 'Trasformazione nulla 3 × 3', ['0 0 0', '0 0 0', '0 0 0']]
];
function toolDimensione(el, opts) {
 var st = { s: 3, t: 3, T: [['1', '0', '0', '0'], ['0', '1', '0', '0'], ['0', '0', '0', '0'], ['0', '0', '0', '0']], vista: 'trasf', u: 1, ex: null, n: 0, punti: { ok: 0, tot: 0 } };
 var root = h('div', { class: 'av6' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {}), mxin = h('div', { class: 'mxin' }), merr = h('div', { class: 'err' }), vistaBox = h('div', { class: 'riga' }), animBox = h('div', { class: 'riga' });
 var selS = h('select', {}), selT = h('select', {});
 [1, 2, 3, 4].forEach(function (k) { selS.appendChild(h('option', { value: k, text: Rn(k) })); selT.appendChild(h('option', { value: k, text: Rn(k) })); });
 selS.onchange = function () { st.s = +selS.value; esci(true); costruisci(); upd(); };
 selT.onchange = function () { st.t = +selT.value; esci(true); costruisci(); upd(); };
 var psel = h('select', {});
 psel.onchange = function () { var P = PRESET_DIM.filter(function (x) { return x[0] === psel.value; })[0]; if (!P) return; caricaRighe(P[2]); esci(true); costruisci(); upd(); };
 var sl = h('input', { type: 'range', min: 0, max: 100, value: 100, style: 'width:140px;vertical-align:middle' });
 sl.oninput = function () { st.u = +sl.value / 100; vw.ridisegna(); };
 var anim = null, bPlay = h('button', { class: 'eb', text: '▶ da I ad A', onclick: function () {
  if (anim) return; var t0 = null; st.u = 0;
  function passo(ts) { if (t0 === null) t0 = ts; var u = Math.min(1, (ts - t0) / 1800); st.u = u; sl.value = Math.round(u * 100); vw.ridisegna(); if (u < 1) anim = (g.requestAnimationFrame || setTimeout)(passo); else anim = null; }
  anim = (g.requestAnimationFrame || setTimeout)(passo);
 } });
 var kv = h('div', { class: 'kv' }), mats = h('div', { class: 'mxs' }), barre = h('div', {}), dati = h('div', {}, [barre, mats, kv]), qbox = h('div', { class: 'qbox' });
 var nota = h('p', { class: 'nt' });
 var tipi = [['rango', 'Rango?'], ['ker', 'dim Ker?'], ['iso', 'Iniettiva / suriettiva?'], ['colonne', 'Quali colonne?'], ['comp5', 'Domanda 5 del compitino']];
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Nucleo, immagine e rango–nullità · A(v) = av' }), cv, vistaBox, animBox, nota,
  h('div', { class: 'riga' }, [h('label', { text: 'da' }), selT, h('label', { text: 'a' }), selS, psel]), mxin, merr]);
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Dati (esatti)' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, tipi.map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { nuova(x[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 var vw = g.AlgVista3D.crea(cv, { L: 3 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci(silenzioso) { st.ex = null; st.esito = null; if (silenzioso !== true) { costruisci(); upd(); } }
 function caricaRighe(righe) { var M = righe.map(function (r) { return r.split(/\s+/); }); st.s = M.length; st.t = M[0].length; for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) st.T[i][j] = i < st.s && j < st.t ? M[i][j] : '0'; }
 function leggi() {
  if (st.ex && st.ex.M) return st.ex.M;
  var M = []; for (var i = 0; i < st.s; i++) { var r = []; for (var j = 0; j < st.t; j++) { var x = C.parseQ(String(st.T[i][j]).replace(/[−–]/g, '-')); if (!x) return null; r.push(x); } M.push(r); }
  return M;
 }
 function vistePossibili() { var o = []; if (st.s === st.t && st.t <= 3 && st.t >= 2) o.push(['trasf', 'Trasformazione (si schiaccia)']); if (st.t <= 3 && st.t >= 2) o.push(['dom', 'Dominio ' + Rn(st.t) + ': nucleo']); if (st.s <= 3 && st.s >= 2) o.push(['cod', 'Codominio ' + Rn(st.s) + ': immagine']); return o; }
 function costruisci() {
  selS.value = st.s; selT.value = st.t; selS.disabled = selT.disabled = psel.disabled = aperta();
  psel.innerHTML = ''; psel.appendChild(h('option', { value: '', text: 'Esempi…' })); PRESET_DIM.forEach(function (x) { psel.appendChild(h('option', { value: x[0], text: x[1] })); });
  mxin.innerHTML = ''; var t = h('table', { class: 'mx' });
  for (var i = 0; i < st.s; i++) {
   var tr = h('tr', {}); if (i === 0) tr.appendChild(h('td', { class: 'lb', rowspan: st.s }));
   for (var j = 0; j < st.t; j++) (function (i, j) { var inp = h('input', { type: 'text', value: st.ex && st.ex.M ? fq(st.ex.M[i][j]) : st.T[i][j] }); inp.disabled = aperta(); inp.onchange = function () { st.T[i][j] = inp.value.trim(); upd(); }; tr.appendChild(h('td', {}, [inp])); })(i, j);
   if (i === 0) tr.appendChild(h('td', { class: 'rb', rowspan: st.s })); t.appendChild(tr);
  }
  mxin.appendChild(h('div', { class: 'nt', text: 'Matrice a (' + st.s + ' × ' + st.t + '): A va da ' + Rn(st.t) + ' (numero di colonne) a ' + Rn(st.s) + ' (numero di righe).' })); mxin.appendChild(t);
  var vp = vistePossibili(); if (!vp.some(function (x) { return x[0] === st.vista; })) st.vista = vp.length ? vp[0][0] : '';
  vistaBox.innerHTML = ''; vp.forEach(function (x) { vistaBox.appendChild(h('button', { class: 'eb' + (st.vista === x[0] ? ' on' : ''), text: x[1], onclick: function () { st.vista = x[0]; costruisci(); vw.ridisegna(); } })); });
  var d3 = (st.vista === 'trasf' && st.t === 3) || (st.vista === 'dom' && st.t === 3) || (st.vista === 'cod' && st.s === 3);
  vw.imposta({ dim: d3 ? 3 : 2 }); if (d3) [['3d', 'Vista 3D'], ['xy', 'dall\'alto']].forEach(function (x) { vistaBox.appendChild(h('button', { class: 'eb', text: x[1], onclick: function () { vw.vista(x[0]); } })); });
  animBox.innerHTML = ''; if (st.vista === 'trasf') { animBox.appendChild(bPlay); animBox.appendChild(h('label', { text: 'u' })); animBox.appendChild(sl); }
  nota.textContent = !vp.length ? 'Con ' + Rn(4) + ' (o ' + Rn(1) + ') non si disegna: guarda le barre e i numeri a destra.'
   : st.vista === 'trasf' ? 'L\'animazione passa per (1 − u)I + uA: la griglia (o il cubo) si deforma; le frecce sono A(e₁), A(e₂)' + (st.t === 3 ? ', A(e₃)' : '') + ' (le colonne). Il nucleo (rosso) è quello che finisce in 0: se non è solo l\'origine, lo spazio si schiaccia sull\'immagine (verde).'
   : st.vista === 'dom' ? 'Nel dominio ' + Rn(st.t) + ': in rosso il nucleo, con i vettori di base dati da Gauss. dim Ker + rango = ' + st.t + '.'
   : 'Nel codominio ' + Rn(st.s) + ': in verde l\'immagine, con le colonne di a (frecce); quelle dei pivot sono più spesse e formano una base di Im(A).';
 }
 vw.disegna(function (D) {
  var M = leggi(); if (!M) return; var I = infoMatrice(M), cop = aperta();
  var Fm = M.map(function (r) { return r.map(C.toNum); });
  function disegnaSp(base, n, col, lab) {
   var r = C.rank(base.length ? base : [new Array(n).fill(C.ZERO)]);
   if (r === 0) { D.punto([0, 0, 0], col, lab + ' = {0}', 6); return; }
   if (r === 1) { D.retta([0, 0, 0], F3(base[0]), col, lab); return; }
   if (r === 2 && n === 3) { D.piano(F3(C.cross(base[0], base[1])), 0, col, lab); return; }
   if (r === n) D.schermo(12, 22, lab + ' = tutto ' + Rn(n), col);
  }
  if (st.vista === 'trasf') {
   var n = st.t, u = cop ? 0 : st.u, Ft = Fm.map(function (r, i) { return r.map(function (a, j) { return (1 - u) * (i === j ? 1 : 0) + u * a; }); });
   var im = function (p) { var q = Ft.map(function (r) { return r.reduce(function (s, a, j) { return s + a * p[j]; }, 0); }); while (q.length < 3) q.push(0); return q; };
   var k;
   if (n === 2) {
    for (k = -3; k <= 3; k++) { D.segmento(im([k, -3]), im([k, 3]), k ? 'rgba(159,180,255,0.35)' : 'rgba(159,180,255,0.7)', 1); D.segmento(im([-3, k]), im([3, k]), k ? 'rgba(159,180,255,0.35)' : 'rgba(159,180,255,0.7)', 1); }
    D.poligono([im([0, 0]), im([1, 0]), im([1, 1]), im([0, 1])], 'rgba(81,207,102,0.22)', '#51cf66');
   } else {
    var V8 = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
    [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(function (e2) { D.segmento(V8[e2[0]], V8[e2[1]], 'rgba(255,255,255,0.15)', 1); D.segmento(im(V8[e2[0]]), im(V8[e2[1]]), '#51cf66', 2); });
    for (k = -2; k <= 2; k++) { D.segmento(im([k, -2, 0]), im([k, 2, 0]), 'rgba(159,180,255,0.3)', 1); D.segmento(im([-2, k, 0]), im([2, k, 0]), 'rgba(159,180,255,0.3)', 1); }
   }
   if (!cop) { if (I.dimKer > 0 && u < 0.05) disegnaSp(I.ker, n, COLK, 'Ker A'); if (u > 0.95) { disegnaSp(I.imBase, n, COLI, 'Im A'); if (I.dimKer > 0) disegnaSp(I.ker, n, COLK, 'Ker A (va in 0)'); } }
   for (k = 0; k < n; k++) { var ek = []; for (var j = 0; j < n; j++) ek.push(j === k ? 1 : 0); D.vettore([0, 0, 0], im(ek), COLE[k], 'A(e' + ped(k + 1) + ')'); }
  }
  if (st.vista === 'dom' && !cop) {
   disegnaSp(I.ker, st.t, COLK, 'Ker A');
   I.ker.forEach(function (v, i) { D.vettore([0, 0, 0], F3(v), COLK, 'k' + ped(i + 1), 2.4); });
  }
  if (st.vista === 'cod') {
   var cols = M[0].map(function (_, j) { return M.map(function (r) { return r[j]; }); });
   if (!cop) disegnaSp(I.imBase, st.s, COLI, 'Im A');
   cols.forEach(function (c, j) { if (C.isNull(c)) return; var pv = !cop && I.pivots.indexOf(j) >= 0; D.vettore([0, 0, 0], F3(c), COLE[j % 3], 'col ' + (j + 1), pv ? 3.4 : 1.6); });
  }
 });
 function barra(n, k, cls, etich) {
  var b = h('div', { class: 'barra' }); for (var i = 0; i < n; i++) b.appendChild(h('span', { class: i < k[0] ? cls[0] : i < k[0] + k[1] ? cls[1] : cls[2], text: i < k[0] ? etich[0] : i < k[0] + k[1] ? etich[1] : etich[2] })); return b;
 }
 function upd() {
  var M = leggi(); merr.textContent = M ? '' : 'Scrivi numeri interi o frazioni (3/4) in tutte le caselle.';
  barre.innerHTML = ''; mats.innerHTML = ''; kv.innerHTML = '';
  if (M) {
   var I = infoMatrice(M), r = [];
   barre.appendChild(h('div', { class: 'nt', text: 'Dominio ' + Rn(I.t) + ': ' + I.t + ' = dim Ker (' + I.dimKer + ') + rango (' + I.rank + ')' }));
   barre.appendChild(barra(I.t, [I.dimKer, I.rank], ['k', 'i', 'f'], ['Ker', 'Im', '']));
   barre.appendChild(h('div', { class: 'nt', text: 'Codominio ' + Rn(I.s) + ': rango ' + I.rank + (I.rank < I.s ? (I.s - I.rank === 1 ? ', manca 1 direzione' : ', mancano ' + (I.s - I.rank) + ' direzioni') + ' per essere suriettiva' : ' = ' + I.s + ': suriettiva') }));
   barre.appendChild(barra(I.s, [0, I.rank], ['k', 'i', 'f'], ['', 'Im', '·']));
   var piv = I.pivots.map(function (j, i) { return [i, j]; });
   mats.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'a (colonne dei pivot in verde)' }), tabMat(M, I.pivots)]));
   mats.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'forma a scalini ridotta' }), tabMat(I.R, null, piv)]));
   r.push(['pivot', I.rank ? 'colonne ' + I.pivots.map(function (j) { return j + 1; }).join(', ') : 'nessuno (matrice nulla)']);
   r.push(['base di Ker A', I.ker.length ? '{' + I.ker.map(fv).join(', ') + '} (un vettore per ogni variabile libera), dim ' + I.dimKer : '∅: Ker A = {0}, dim 0']);
   r.push(['base di Im A', I.rank ? '{' + I.imBase.map(fv).join(', ') + '}: le colonne ' + I.pivots.map(function (j) { return j + 1; }).join(', ') + ' di a (non della forma ridotta), dim ' + I.rank : '∅: Im A = {0}']);
   r.push(['iniettiva?', I.iniettiva ? 'sì: dim Ker = 0' : 'no: dim Ker = ' + I.dimKer + ' > 0']);
   r.push(['suriettiva?', I.suriettiva ? 'sì: rango = ' + I.s + ' = dim ' + Rn(I.s) : 'no: rango ' + I.rank + ' < ' + I.s]);
   r.push(['isomorfismo?', I.iso ? 'sì (Prop. 10.3)' : I.s !== I.t ? 'no: le dimensioni ' + I.t + ' e ' + I.s + ' sono diverse' : 'no: con dimensioni uguali iniettiva ⇔ suriettiva, e qui nessuna delle due']);
   kv.innerHTML = kvHtml(r);
  }
  dati.classList.toggle('veil', aperta() || !!(st.ex && st.ex.tipo === 'comp5' && !st.esito));
  pannelloDomanda(qbox, st, st.ex, esito, function () { costruisci(); upd(); }, function (e, txt) { return verificaNumero(txt, e.d); });
  piedeDomanda(qbox, st, nuova, esci);
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b6-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(tp) {
  var e = genDim(tp); if (!e) return;
  st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = '';
  if (e.M) { st.s = e.M.length; st.t = e.M[0].length; for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) st.T[i][j] = i < st.s && j < st.t ? fq(e.M[i][j]).replace(/−/g, "-") : "0"; }
  costruisci(); upd();
 }
 caricaRighe(PRESET_DIM[0][2]); costruisci(); upd();
}

/* ======== V10c · Matrice di una trasformazione nelle basi E, F (R² → R²) ======== */
var PRESET_MAT = [
 ['e1010', 'Appunti, Es. 10.10: A(x, y) = (x + 2y, 3x − y), E = F = ((1, 0), (1, 1))', ['1 2', '3 -1'], ['1 0', '1 1'], ['1 0', '1 1']],
 ['n61', 'Note, Es. 6.1(2): rotazione di 90°, E canonica, F = ((2, 1), (1, 1))', ['0 -1', '1 0'], ['1 0', '0 1'], ['2 1', '1 1']],
 ['q21', 'Domanda breve 21: A(x, y) = (y, x), F = ((1, 1), (1, −1))', ['0 1', '1 0'], ['1 0', '0 1'], ['1 1', '1 -1']],
 ['can', 'Basi canoniche: m_F,E(A) = a (Es. 6.1(1))', ['2 1', '1 3'], ['1 0', '0 1'], ['1 0', '0 1']],
 ['id', 'A = identità, E ≠ F: le coordinate dei vettori di E in F', ['1 0', '0 1'], ['1 1', '-1 2'], ['1 0', '1 1']]
];
function toolMatrice(el, opts) {
 var st = { T: [['1', '2'], ['3', '-1']], E: [V([1, 0]), V([1, 1])], F: [V([1, 0]), V([1, 1])], griglia: true, ex: null, n: 0, punti: { ok: 0, tot: 0 } };
 var root = h('div', { class: 'av6' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {}), mxin = h('div', { class: 'mxin' }), vbox = h('div', {}), ierr = h('div', { class: 'err' });
 var psel = h('select', {});
 psel.onchange = function () { var P = PRESET_MAT.filter(function (x) { return x[0] === psel.value; })[0]; if (!P) return; st.T = P[2].map(function (r) { return r.split(/\s+/); }); st.E = P[3].map(function (s) { return C.parseVettore(s, 2); }); st.F = P[4].map(function (s) { return C.parseVettore(s, 2); }); esci(true); costruisci(); upd(); };
 var bGr = h('button', { class: 'eb on', text: 'griglia di F', onclick: function () { st.griglia = !st.griglia; bGr.classList.toggle('on', st.griglia); vw.ridisegna(); } });
 var kv = h('div', { class: 'kv' }), mats = h('div', { class: 'mxs' }), dati = h('div', {}, [mats, kv]), qbox = h('div', { class: 'qbox' });
 var tipi = [['colonna', 'Una colonna'], ['matrice', 'Tutta la matrice']];
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Matrice di A nelle basi E (partenza) e F (arrivo)' }), cv, h('div', { class: 'riga' }, [bGr]),
  h('p', { class: 'nt', text: 'Arancio e azzurro: e₁, e₂ (base E del dominio). Rosa e verde: f₁, f₂ (base F del codominio), con la loro griglia in viola. Le frecce piene bianche sono A(e₁) e A(e₂): il percorso tratteggiato lungo f₁ e poi f₂ mostra le loro coordinate in F, cioè le colonne di m_F,E(A). Trascina le punte di e₁, e₂, f₁, f₂.' }),
  h('div', { class: 'riga' }, [psel]), h('div', { class: 'nt', text: 'Matrice a di A nelle basi canoniche (A(v) = av):' }), mxin, vbox, ierr]);
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Dati (esatti)' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, tipi.map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { nuova(x[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 var vw = g.AlgVista3D.crea(cv, { L: 4, dim: 2 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci(silenzioso) { st.ex = null; st.esito = null; if (silenzioso !== true) { costruisci(); upd(); } }
 function daFloat(P) { return [P[0], P[1]].map(function (x) { return C.q(Math.round(x * 2), 2); }); }
 [['E', 0], ['E', 1], ['F', 0], ['F', 1]].forEach(function (z) {
  vw.maniglie.push({ get: function () { return F3(st[z[0]][z[1]]); }, set: function (P) { st[z[0]][z[1]] = daFloat(P); upd(true); }, fine: function () { costruisci(); upd(); }, col: z[0] === 'E' ? COLE[z[1]] : COLF[z[1]], attiva: function () { return !aperta(); } });
 });
 function leggiA() { if (st.ex) return st.ex.a; var M = []; for (var i = 0; i < 2; i++) { var r = []; for (var j = 0; j < 2; j++) { var x = C.parseQ(String(st.T[i][j]).replace(/[−–]/g, '-')); if (!x) return null; r.push(x); } M.push(r); } return M; }
 function costruisci() {
  psel.innerHTML = ''; psel.appendChild(h('option', { value: '', text: 'Esempi delle note, degli appunti e delle domande…' })); PRESET_MAT.forEach(function (x) { psel.appendChild(h('option', { value: x[0], text: x[1] })); }); psel.disabled = aperta();
  mxin.innerHTML = ''; var t = h('table', { class: 'mx' });
  for (var i = 0; i < 2; i++) { var tr = h('tr', {}); if (i === 0) tr.appendChild(h('td', { class: 'lb', rowspan: 2 })); for (var j = 0; j < 2; j++) (function (i, j) { var inp = h('input', { type: 'text', value: st.ex ? fq(st.ex.a[i][j]) : st.T[i][j] }); inp.disabled = aperta(); inp.onchange = function () { st.T[i][j] = inp.value.trim(); upd(); }; tr.appendChild(h('td', {}, [inp])); })(i, j); if (i === 0) tr.appendChild(h('td', { class: 'rb', rowspan: 2 })); t.appendChild(tr); }
  mxin.appendChild(t);
  vbox.innerHTML = '';
  [['E', 0, 'e₁'], ['E', 1, 'e₂'], ['F', 0, 'f₁'], ['F', 1, 'f₂']].forEach(function (z) {
   var inp = h('input', { type: 'text', value: strVett(st[z[0]][z[1]]) }); inp.disabled = aperta();
   inp.onchange = function () { var x = leggiVett(inp.value, 2); if (!x) { ierr.textContent = z[2] + ': scrivi 2 coordinate.'; return; } ierr.textContent = ''; st[z[0]][z[1]] = x; upd(); };
   vbox.appendChild(h('span', { class: 'riga vrow', style: 'display:inline-flex;margin-right:8px' }, [h('label', { html: '<span class="leg" style="background:' + (z[0] === 'E' ? COLE[z[1]] : COLF[z[1]]) + '"></span>' + z[2] + ' =' }), inp]));
  });
 }
 vw.disegna(function (D) {
  var a = leggiA(); if (!a) return; var cop = aperta(), R = matriceBasi(a, st.E, st.F);
  if (st.griglia && baseInfo(st.F, 2).base) { grigliaBase(D, vw, F3(st.F[0]), F3(st.F[1]), 'rgba(192,132,252,0.4)'); grigliaBase(D, vw, F3(st.F[1]), F3(st.F[0]), 'rgba(192,132,252,0.4)'); }
  st.E.forEach(function (e, i) { D.vettore([0, 0, 0], F3(e), COLE[i], 'e' + ped(i + 1), 2.2); });
  st.F.forEach(function (f, i) { D.vettore([0, 0, 0], F3(f), COLF[i], 'f' + ped(i + 1), 2.2); });
  if (R.err) return;
  R.imm.forEach(function (w, j) {
   D.vettore([0, 0, 0], F3(w), '#ffffff', 'A(e' + ped(j + 1) + ')', 3);
   if (!cop) { var c = R.cols[j], P1 = F3(C.vscale(c[0], st.F[0])); D.segmento([0, 0, 0], P1, COLF[0], 2, true); D.segmento(P1, F3(w), COLF[1], 2, true); }
  });
 });
 function upd(soloDisegno) {
  if (!soloDisegno) {
   var a = leggiA(); ierr.textContent = a ? '' : 'Scrivi numeri in tutte le caselle di a.';
   mats.innerHTML = ''; var r = [];
   if (a) {
    var R = matriceBasi(a, st.E, st.F);
    mats.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'a (basi canoniche)' }), tabMat(a)]));
    if (R.err) r.push(['attenzione', R.err + ': la matrice m_F,E(A) non è definita']);
    else {
     mats.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'm_F,E(A)' }), tabMat(R.M)]));
     R.imm.forEach(function (w, j) { r.push(['colonna ' + (j + 1), 'A(e' + ped(j + 1) + ') = A' + fv(st.E[j]) + ' = ' + fv(w) + ' = ' + (fq(R.cols[j][0]) + '·f₁ + ' + fq(R.cols[j][1]) + '·f₂').replace(/\+ −/g, '− ')]); });
     r.push(['regola', 'immagini dei vettori di E, scritte con le coordinate nella base F, messe in colonna nell\'ordine di E (taglia dim W × dim V)']);
     if (st.E.every(function (e, i) { return C.veq(e, V(i ? [0, 1] : [1, 0])); }) && st.F.every(function (f, i) { return C.veq(f, V(i ? [0, 1] : [1, 0])); })) r.push(['basi canoniche', 'm_F,E(A) = a (Es. 6.1(1) delle note)']);
    }
   }
   kv.innerHTML = kvHtml(r);
   dati.classList.toggle('veil', aperta());
   pannelloDomanda(qbox, st, st.ex, esito, function () { costruisci(); upd(); }, function (e, txt) { return e.forma === 'matrice' ? verificaMatrice(txt, e.atteso) : verificaVettore(txt, e.atteso); });
   if (st.ex && aperta()) qbox.insertBefore(h('div', { class: 'nt', style: 'margin-bottom:6px', text: 'a = ' + strMat(st.ex.a) + ' (righe); E = (' + st.ex.E.map(fv).join(', ') + '); F = (' + st.ex.F.map(fv).join(', ') + ')' }), qbox.firstChild.nextSibling);
   piedeDomanda(qbox, st, nuova, esci);
  }
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b6-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(tp) {
  var e = genMat(tp); if (!e || !e.R || e.R.err) return;
  st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = '';
  st.E = e.E.slice(); st.F = e.F.slice(); st.T = e.a.map(function (r) { return r.map(function (x) { return fq(x).replace(/−/g, '-'); }); });
  costruisci(); upd();
 }
 costruisci(); upd();
}

var TOOLS = [
 { id: 'coordinate', title: 'Basi e coordinate (griglia della base in R², percorso in R³)', units: ['d9-4', 'd9-1', 'd9-3'] },
 { id: 'dimensione', title: 'Nucleo, immagine e rango–nullità (con il cubo che si schiaccia)', units: ['d10-2', 'd10-3'] },
 { id: 'matrice', title: 'Matrice di una trasformazione nelle basi E e F', units: ['d10-5', 'd10-4'] },
 // nascosti: servono a rimettere "da rivedere" l'argomento giusto quando una domanda è sbagliata
 { id: 'cbase', title: 'È una base?', units: ['d9-1'], nascosto: true },
 { id: 'ccoord', title: 'Coordinate in una base', units: ['d9-4'], nascosto: true },
 { id: 'drango', title: 'Rango', units: ['d10-3'], nascosto: true },
 { id: 'dker', title: 'Dimensione del nucleo', units: ['d10-2'], nascosto: true },
 { id: 'diso', title: 'Iniettiva, suriettiva, isomorfismo', units: ['d10-3'], nascosto: true },
 { id: 'dcol', title: 'Base dell\'immagine con le colonne dei pivot', units: ['d10-2'], nascosto: true },
 { id: 'dcomp', title: 'Ragionamenti sulle dimensioni (domanda 5 del compitino)', units: ['d10-1'], nascosto: true },
 { id: 'mcol', title: 'Colonna della matrice nelle basi E, F', units: ['d10-5'], nascosto: true },
 { id: 'mmat', title: 'Matrice nelle basi E, F', units: ['d10-5'], nascosto: true }
];
g.AtlasAlgB6 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = { coordinate: toolCoordinate, dimensione: toolDimensione, matrice: toolMatrice }[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  ['coordinate', 'dimensione', 'matrice'].forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); ({ coordinate: toolCoordinate, dimensione: toolDimensione, matrice: toolMatrice })[k](d, opts); });
 },
 _core: { leggiVett: leggiVett, leggiMatrice: leggiMatrice, baseInfo: baseInfo, coordinate: coordinate, formulaCoordinate: formulaCoordinate, strLin: strLin, infoMatrice: infoMatrice,
  matriceBasi: matriceBasi, rangoMax: rangoMax, minDimW: minDimW, minInter: minInter, verificaVettore: verificaVettore, verificaMatrice: verificaMatrice, verificaNumero: verificaNumero,
  genBase: genBase, genCoord: genCoord, genMatrice: genMatrice, genDim: genDim, genMat: genMat, classeIso: classeIso, NOMI_ISO: NOMI_ISO, sottoinsiemi: sottoinsiemi, strMat: strMat, Rn: Rn,
  PRESET_COORD: PRESET_COORD, PRESET_DIM: PRESET_DIM, PRESET_MAT: PRESET_MAT, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB6;
})(typeof window !== 'undefined' ? window : globalThis);
