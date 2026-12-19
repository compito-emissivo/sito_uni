/* Test dei laboratori del Blocco 5 di Algebra (materie/algebra/b5/atlante.js).
 * Span: rango, equazione del piano, relazione di dipendenza, vettori superflui e appartenenza confrontati con un'eliminazione
 * in virgola mobile e con controlli diretti (la normale è ortogonale a tutti i vettori, la relazione dà davvero 0, togliere un
 * vettore "superfluo" non cambia il rango). Somma/intersezione: U + W e U ∩ W confrontati con calcoli indipendenti (rango
 * dell'unione; vettori dell'intersezione controllati sulle equazioni di entrambi; Grassmann). Nucleo, immagine, A(Z), A⁻¹(Y)
 * controllati per sostituzione. Gli esercizi generati hanno davvero la risposta dichiarata. */
var C = require('../materie/algebra/core/esatto.js');
global.AlgCore = C;
var A = require('../materie/algebra/b5/atlante.js')._core, V = C.V, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var N = 150;
function rangoF(M) {
 M = M.map(function (r) { return r.map(function (x) { return typeof x === 'number' ? x : C.toNum(x); }); }); if (!M.length) return 0;
 var m = M.length, n = M[0].length, r = 0;
 for (var c = 0; c < n && r < m; c++) {
  var p = r; for (var i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
  if (Math.abs(M[p][c]) < 1e-9) continue; var tmp = M[p]; M[p] = M[r]; M[r] = tmp;
  for (i = r + 1; i < m; i++) { var f = M[i][c] / M[r][c]; for (var j = c; j < n; j++) M[i][j] -= f * M[r][j]; } r++;
 }
 return r;
}
function rv(a, b) { return V([0, 1, 2].map(function () { return a + Math.floor(Math.random() * (b - a + 1)); })); }
function ort(n, v) { return C.isZ(C.dot(n, v)); }
function stessoSp(a, b) { var ra = rangoF(a), rb = rangoF(b); return ra === rb && rangoF(a.concat(b)) === ra; }

/* --- lettura --- */
var p = A.parseLista('1 2 3; (0, −1, 1/2)\n2,4,6');
t('parseLista: spazi, virgole, parentesi, meno tipografico, frazioni', p.vs && p.vs.length === 3 && C.eq(p.vs[1][2], C.q(1, 2)) && C.eq(p.vs[1][1], -1));
t('parseLista: errore con coordinate sbagliate', !!A.parseLista('1 2').err && !!A.parseLista('').err);
var e = A.parseEquazioni('x + 2y − 2z = 0; z = 0');
t('parseEquazioni: due piani per l\'origine', e.eq && C.veq(e.eq[0], V([1, 2, -2])) && C.veq(e.eq[1], V([0, 0, 1])));
t('parseEquazioni: coefficienti "1 2 -2" = x + 2y − 2z = 0', C.veq(A.parseEquazioni('1 2 -2').eq[0], V([1, 2, -2])));
t('parseEquazioni: rifiuta un piano che non passa per l\'origine e 0 = 0', /origine/.test(A.parseEquazioni('x + y = 1').err || '') && !!A.parseEquazioni('0 0 0').err);

/* --- spanInfo, relazione, superflui, inSpan su casi noti --- */
var s = A.spanInfo([V([1, 2, 3]), V([2, 4, 6])]);
t('span di (1,2,3), (2,4,6): retta generata da (1,2,3)', s.rank === 1 && C.veq(s.dir, V([1, 2, 3])) && /retta generata da \(1, 2, 3\)/.test(A.descrivi(s)));
s = A.spanInfo([V([0, 1, 1]), V([2, 0, 1])]);
t('span di (0,1,1), (2,0,1): piano x + 2y − 2z = 0', s.rank === 2 && A.descrivi(s) === 'il piano x + 2y − 2z = 0', A.descrivi(s));
t('span del solo vettore nullo e di e₁, e₂, e₃', A.spanInfo([V([0, 0, 0])]).rank === 0 && A.descrivi(A.spanInfo([V([1, 0, 0]), V([0, 1, 0]), V([0, 0, 1])])) === 'tutto R³');
var X6 = [[1, 1, 1], [0, 0, 1], [0, 1, -1], [1, 1, 0]].map(V);
t('scheda 8 es. 6: superflui = tutti tranne (0, 1, −1)', JSON.stringify(A.superflui(X6)) === '[true,true,false,true]');
var rel = A.relazione(X6);
t('scheda 8 es. 6: la relazione trovata dà 0 e non usa (0, 1, −1)', C.isNull(A.combinazione(X6, rel)) && C.isZ(rel[2]) && !C.isNull(rel));
t('scheda 8 es. 3: (0, 1, 5) ∉ ⟨(1, 3, −1), (2, 5, 0)⟩', A.inSpan([V([1, 3, -1]), V([2, 5, 0])], V([0, 1, 5])).dentro === false);
var ins = A.inSpan([V([1, 3, -1]), V([2, 5, 0])], V([3, 8, -1]));
t('appartenenza: (3, 8, −1) = 1·v₁ + 1·v₂', ins.dentro && C.veq(A.combinazione([V([1, 3, -1]), V([2, 5, 0])], ins.coeff), V([3, 8, -1])));
t('strRelazione', A.strRelazione([C.Q(1), C.Q(-2), C.Q(0), C.Q(1)]) === 'v₁ − 2v₂ + v₄');

/* --- proprietà su vettori casuali --- */
(function () {
 var okR = true, okN = true, okRel = true, okSup = true, okIn = true, okEq = true;
 for (var i = 0; i < N; i++) {
  var k = 1 + Math.floor(Math.random() * 4), vs = []; for (var j = 0; j < k; j++) vs.push(rv(-3, 3));
  if (Math.random() < 0.4 && k > 1) vs[k - 1] = C.vadd(vs[0], C.vscale(2, vs[1 % k])); // forza dipendenze
  var info = A.spanInfo(vs), rf = rangoF(vs);
  okR = okR && info.rank === rf;
  if (info.rank === 2) okN = okN && !C.isNull(info.normale) && vs.every(function (v) { return ort(info.normale, v); });
  if (info.rank === 1) okN = okN && vs.every(function (v) { return C.proporzionali(v, info.dir); });
  var r = A.relazione(vs);
  okRel = okRel && (r === null ? rf === k : !C.isNull(r) && C.isNull(A.combinazione(vs, r)));
  var sup = A.superflui(vs);
  sup.forEach(function (sv, idx) { var altri = vs.filter(function (_, j2) { return j2 !== idx; }); okSup = okSup && sv === (rangoF(altri) === rf); });
  var w = rv(-4, 4), d = A.inSpan(vs, w);
  okIn = okIn && d.dentro === (rangoF(vs.concat([w])) === rf) && (!d.dentro || C.veq(A.combinazione(vs, d.coeff), w));
  var eq = A.equazioni(info.base); okEq = okEq && eq.length === 3 - info.rank && eq.every(function (n) { return vs.every(function (v) { return ort(n, v); }); });
 }
 t('rango esatto = rango in virgola mobile (' + N + ' liste casuali)', okR);
 t('normale ortogonale a tutti i vettori / direzione proporzionale a tutti', okN);
 t('relazione: null ⇔ indipendenti; altrimenti non banale e Σλᵢvᵢ = 0', okRel);
 t('superflui[i] ⇔ togliendo vᵢ il rango non cambia', okSup);
 t('inSpan ⇔ rango non cresce aggiungendo w; i coefficienti ricostruiscono w', okIn);
 t('equazioni: 3 − rango equazioni, tutte soddisfatte dai vettori', okEq);
})();

/* --- somma e intersezione --- */
(function () {
 var Pz = A.sottospazio({ tipo: 'eq', vs: [V([0, 0, 1])] }), W2 = A.sottospazio({ tipo: 'gen', vs: [V([0, 1, 1]), V([2, 0, 1])] }), S = A.sommaInter(Pz, W2);
 t('scheda 8 es. 4: W₁ + W₂ = R³, W₁ ∩ W₂ = ⟨(2, −1, 0)⟩, non diretta', S.somma.rank === 3 && S.inter.rank === 1 && C.proporzionali(S.inter.dir, V([2, -1, 0])) && !S.diretta && S.grassmann);
 var L = A.sottospazio({ tipo: 'gen', vs: [V([1, 1, 1])] }), S2 = A.sommaInter(L, Pz);
 t('retta (1,1,1) e piano z = 0: somma R³, intersezione {0}, diretta', S2.somma.rank === 3 && S2.inter.rank === 0 && S2.diretta);
 var Ug = A.sottospazio({ tipo: 'eq', vs: [V([1, 1, -1])] }), Wg = A.sottospazio({ tipo: 'gen', vs: [V([1, 0, 1]), V([0, 1, 1])] }), S3 = A.sommaInter(Ug, Wg);
 t('lo stesso piano scritto in due modi: U + W = U ∩ W = il piano', S3.somma.rank === 2 && S3.inter.rank === 2 && C.proporzionali(S3.somma.normale, V([1, 1, -1])) && C.proporzionali(S3.inter.normale, V([1, 1, -1])));
 var okS = true, okI = true, okG = true;
 for (var i = 0; i < N; i++) {
  var du = { tipo: Math.random() < 0.5 ? 'gen' : 'eq', vs: [] }, dw = { tipo: Math.random() < 0.5 ? 'gen' : 'eq', vs: [] }, j;
  for (j = 0; j < 1 + Math.floor(Math.random() * 2); j++) du.vs.push(rv(-2, 2));
  for (j = 0; j < 1 + Math.floor(Math.random() * 2); j++) dw.vs.push(rv(-2, 2));
  if (du.tipo === 'eq' && du.vs.every(C.isNull)) du.vs[0] = V([1, 0, 0]);
  if (dw.tipo === 'eq' && dw.vs.every(C.isNull)) dw.vs[0] = V([0, 1, 0]);
  du.vs = du.vs.filter(function (v) { return du.tipo === 'gen' || !C.isNull(v); }); dw.vs = dw.vs.filter(function (v) { return dw.tipo === 'gen' || !C.isNull(v); });
  var U = A.sottospazio(du), W = A.sottospazio(dw), SS = A.sommaInter(U, W);
  // generatori indipendenti dalle definizioni: per 'gen' i vettori stessi, per 'eq' un nucleo in virgola mobile controllato
  var genU = U.info.base, genW = W.info.base;
  var soddisfaDef = function (def, v) { return def.tipo === 'eq' ? def.vs.every(function (n) { return ort(n, v); }) : rangoF(def.vs.concat([v])) === rangoF(def.vs); };
  okS = okS && genU.every(function (v) { return soddisfaDef(du, v); }) && genW.every(function (v) { return soddisfaDef(dw, v); });
  okS = okS && SS.somma.rank === rangoF(genU.concat(genW));
  okS = okS && (du.tipo === 'gen' ? U.info.rank === rangoF(du.vs) : U.info.rank === 3 - rangoF(du.vs));
  var Ib = SS.inter.base; okI = okI && Ib.every(function (v) { return soddisfaDef(du, v) && soddisfaDef(dw, v); });
  okG = okG && SS.grassmann && U.info.rank + W.info.rank === SS.somma.rank + SS.inter.rank && SS.diretta === (SS.inter.rank === 0);
 }
 t('U, W rispettano le definizioni; rango di U + W = rango dell\'unione dei generatori (' + N + ' coppie)', okS);
 t('i vettori di U ∩ W soddisfano entrambe le definizioni', okI);
 t('Grassmann (con i ranghi calcolati) e diretta ⇔ intersezione {0}', okG);
})();

/* --- nucleo, immagine, A(Z), A⁻¹(Y) --- */
(function () {
 var P = C.M([[1, 0, 0], [0, 1, 0], [0, 0, 0]]), KI = A.kerIm(P);
 t('proiezione: Ker = asse z, Im = piano z = 0', KI.ker.rank === 1 && C.proporzionali(KI.ker.dir, V([0, 0, 1])) && KI.im.rank === 2 && C.proporzionali(KI.im.normale, V([0, 0, 1])));
 var Z = A.spanInfo([V([1, 2, 1])]), AZ = A.immagineDi(P, Z);
 t('appunti 8.1.3: P(Z) = ⟨(1, 2, 0)⟩', AZ.rank === 1 && C.proporzionali(AZ.dir, V([1, 2, 0])));
 var Y = A.spanInfo([V([1, -1, 0])]), AY = A.preimmagine(P, Y);
 t('appunti 8.1.3: P⁻¹(⟨(1, −1, 0)⟩) = piano x + y = 0', AY.rank === 2 && C.proporzionali(AY.normale, V([1, 1, 0])));
 var okK = true, okZ = true, okY = true;
 for (var i = 0; i < N; i++) {
  var M = [rv(-2, 2), rv(-2, 2), rv(-2, 2)]; if (Math.random() < 0.4) M[2] = C.vadd(M[0], M[1]);
  var ki = A.kerIm(M), rf = rangoF(M);
  okK = okK && ki.im.rank === rf && ki.ker.rank === 3 - rf && ki.ker.base.every(function (v) { return C.isNull(C.matvec(M, v)); });
  var cols = C.trasposta(M); okK = okK && stessoSp(ki.im.base.map(function (v) { return v.map(C.toNum); }).concat([[0, 0, 0]]), cols.map(function (v) { return v.map(C.toNum); }).concat([[0, 0, 0]]));
  var z = [rv(-2, 2)]; if (Math.random() < 0.5) z.push(rv(-2, 2));
  var zi = A.spanInfo(z), az = A.immagineDi(M, zi);
  okZ = okZ && az.rank === rangoF(z.map(function (v) { return C.matvec(M, v); })) && z.every(function (v) { var w = C.matvec(M, v); return C.isNull(w) || rangoF(az.base.concat([w])) === az.rank; });
  var y = [rv(-2, 2)], yi = A.spanInfo(y), ay = A.preimmagine(M, yi);
  // ogni vettore della base di A⁻¹(Y) va in Y; Ker A ⊆ A⁻¹(Y); un vettore casuale va in Y ⇔ sta in A⁻¹(Y)
  okY = okY && ay.base.every(function (v) { var w = C.matvec(M, v); return rangoF(y.concat([w])) === rangoF(y); });
  okY = okY && ki.ker.base.every(function (v) { return ay.rank === 0 ? false : rangoF(ay.base.concat([v])) === ay.rank; });
  var x = rv(-3, 3), w2 = C.matvec(M, x), vaInY = rangoF(y.concat([w2])) === rangoF(y), staInPre = ay.rank > 0 && rangoF(ay.base.concat([x])) === ay.rank || C.isNull(x);
  okY = okY && vaInY === staInPre;
 }
 t('Ker: rango 3 − rango(a), vettori con ax = 0; Im = span delle colonne (' + N + ' matrici)', okK);
 t('A(Z): rango giusto e contiene le immagini dei generatori', okZ);
 t('A⁻¹(Y): la base va in Y, contiene Ker A, e x ∈ A⁻¹(Y) ⇔ ax ∈ Y', okY);
})();

/* --- verifiche delle risposte scritte --- */
(function () {
 var vs = [V([1, 0, 1]), V([0, 1, 1]), V([1, 1, 2])];
 t('verificaRelazione: 1 1 −1 giusta, anche 2 2 −2 e (−1, −1, 1)', A.verificaRelazione('1 1 -1', vs).ok && A.verificaRelazione('2 2 −2', vs).ok && A.verificaRelazione('(-1, -1, 1)', vs).ok);
 t('verificaRelazione: 0 0 0 chiede un coefficiente non nullo; 1 1 1 sbagliata', !A.verificaRelazione('0 0 0', vs).ok && !!A.verificaRelazione('0 0 0', vs).msg && !A.verificaRelazione('1 1 1', vs).ok && !A.verificaRelazione('1 1 1', vs).msg);
 t('verificaGeneratore: multipli giusti, vettore nullo rifiutato', A.verificaGeneratore('4 -2 0', V([2, -1, 0])).ok && A.verificaGeneratore('-2 1 0', V([2, -1, 0])).ok && !A.verificaGeneratore('2 1 0', V([2, -1, 0])).ok && !!A.verificaGeneratore('0 0 0', V([2, -1, 0])).msg);
})();

/* --- esercizi generati: la risposta dichiarata è quella vera --- */
(function () {
 var okc = true, oki = true, oka = true, okr = true, okt = true, info = '';
 for (var i = 0; i < 60; i++) {
  var e = A.genSpan('cosa'); okc = okc && e.vs && e.ok === rangoF(e.vs) && e.vs.every(function (v) { return !C.isNull(v); });
  e = A.genSpan('indip'); oki = oki && (e.ok === 0) === (rangoF(e.vs) === e.vs.length);
  e = A.genSpan('appart'); var dentro = rangoF(e.vs.concat([e.w])) === rangoF(e.vs); oka = oka && rangoF(e.vs) === 2 && (e.ok === 0) === dentro;
  e = A.genSpan('relaz'); var r = A.relazione(e.vs); okr = okr && rangoF(e.vs) < 3 && r && A.verificaRelazione(r.map(C.str).join(' '), e.vs).ok;
  e = A.genSpan('togli'); var ind = e.vs.map(function (_, j) { return rangoF(e.vs.filter(function (__, k) { return k !== j; })) < 3; });
  okt = okt && rangoF(e.vs) === 3 && ind.filter(Boolean).length === 1 && ind[e.ok];
  if (!okt && !info) info = JSON.stringify(e.vs.map(function (v) { return v.map(C.toNum); }));
 }
 t('genSpan "che cosa generano": risposta = rango', okc);
 t('genSpan "indipendenti?"', oki);
 t('genSpan "w nello span?" (piano e w controllato con il rango)', oka);
 t('genSpan "relazione": la relazione del programma è accettata dalla correzione', okr);
 t('genSpan "indispensabile": esattamente un vettore fa calare il rango se tolto, ed è quello giusto', okt, info);
 var oks = true, oki2 = true, okd = true, okg = true, okk = true, oki3 = true;
 function gen(def) { return def.tipo === 'gen' ? def.vs : C.nucleo(def.vs); }
 for (i = 0; i < 60; i++) {
  e = A.genSomma('somma'); var gu = gen(e.U), gw = gen(e.W); oks = oks && e.ok === rangoF(gu.concat(gw));
  e = A.genSomma('inter'); gu = gen(e.U); gw = gen(e.W); var ru = rangoF(gu), rw = rangoF(gw), rs = rangoF(gu.concat(gw)); oki2 = oki2 && e.ok === ru + rw - rs;
  e = A.genSomma('diretta'); gu = gen(e.U); gw = gen(e.W); okd = okd && (e.ok === 0) === (rangoF(gu) + rangoF(gw) === rangoF(gu.concat(gw)));
  e = A.genSomma('genint'); gu = gen(e.U); gw = gen(e.W);
  okg = okg && rangoF(gu) === 2 && rangoF(gw) === 2 && rangoF(gu.concat(gw)) === 3 && rangoF(gu.concat([e.dir])) === 2 && rangoF(gw.concat([e.dir])) === 2 && !C.isNull(e.dir);
  e = A.genSomma('ker'); okk = okk && e.ok === 3 - rangoF(e.M);
  e = A.genSomma('im'); oki3 = oki3 && e.ok === rangoF(e.M);
 }
 t('genSomma "U + W": risposta = rango dell\'unione', oks);
 t('genSomma "U ∩ W": risposta = rango U + rango W − rango somma (controllo indipendente con Grassmann)', oki2);
 t('genSomma "diretta?"', okd);
 t('genSomma "generatore di U ∩ W": il vettore sta in entrambi i piani', okg);
 t('genSomma "Ker A" e "Im A"', okk && oki3);
 var tdef = A.testoDef({ tipo: 'eq', vs: [V([1, 2, -2])] });
 t('testoDef rilegge: equazioni e generatori tornano gli stessi', tdef === 'x + 2y − 2z = 0' && C.veq(A.parseEquazioni(tdef).eq[0], V([1, 2, -2])) && C.veq(A.parseLista(A.testoDef({ tipo: 'gen', vs: [V([1, -2, 0])] })).vs[0], V([1, -2, 0])), tdef);
})();

/* --- contratto --- */
var Atl = require('../materie/algebra/b5/atlante.js');
t('contratto: tool visibili span e somma, nascosti con unità del blocco', Atl.tools.filter(function (x) { return !x.nascosto; }).map(function (x) { return x.id; }).join() === 'span,somma' && Atl.tools.every(function (x) { return x.units.every(function (u) { return /^d[78]-\d$/.test(u); }); }) && typeof Atl.mount === 'function');
t('preset: tutti si leggono', A.PRESET_SPAN.every(function (x) { return x[2].every(function (s) { return !!C.parseVettore(s, 3); }) && (!x[3] || !!C.parseVettore(x[3], 3)); }) &&
 A.PRESET_SOMMA.every(function (x) { return [x[2], x[3]].every(function (d) { return d.tipo === 'gen' ? !A.parseLista(d.t).err : !A.parseEquazioni(d.t).err; }); }));

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
