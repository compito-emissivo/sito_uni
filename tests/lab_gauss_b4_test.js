/* Test del laboratorio "Gauss passo per passo" (materie/algebra/b4/lab_gauss.js). Conti di riferimento fatti senza AlgCore: ranghi modulo un numero
 * primo con interi veri, soluzioni e figure controllate in virgola mobile, sistemi riletti dal testo degli esercizi, scritte rilette parola per parola. */
var T = require('../materie/algebra/b4/lab_gauss.js')._core, C = AlgCore, S3 = AlgSpazio, CS = require('./conti_scritti.js'), K = AtlasAlgB4._core, fs = require('fs'), path = require('path');
var ok = 0, ko = 0; function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); } function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-8) * (1 + Math.abs(a) + Math.abs(b)); }
function n(v) { return v.map(C.toNum); } function N(M) { return M.map(n); } function dot(a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); }

/* ---- riferimento: rango modulo p = 1 000 003 (i numeri dei sistemi sono piccoli: coincide con il rango vero) */
var P = 1000003; function pot(b, e) { var r = 1; b = ((b % P) + P) % P; while (e) { if (e & 1) r = Number(BigInt(r) * BigInt(b) % BigInt(P)); b = Number(BigInt(b) * BigInt(b) % BigInt(P)); e = Math.floor(e / 2); } return r; }
function modP(x) { return Number(((x.n * BigInt(pot(Number(x.d % BigInt(P)), P - 2))) % BigInt(P) + BigInt(P)) % BigInt(P)); }
function rango(M) { M = M.map(function (r) { return r.slice(); }); var r = 0, c, i, j; for (c = 0; c < M[0].length && r < M.length; c++) { for (i = r; i < M.length && !M[i][c]; i++); if (i === M.length) continue; var z = M[i]; M[i] = M[r]; M[r] = z; var inv = BigInt(pot(z[c], P - 2)); for (i = r + 1; i < M.length; i++) if (M[i][c]) { var f = BigInt(M[i][c]) * inv % BigInt(P); for (j = c; j < z.length; j++) M[i][j] = Number(((BigInt(M[i][j]) - f * BigInt(z[j])) % BigInt(P) + BigInt(P)) % BigInt(P)); } r++; } return r; }
function ranghi(M, k) { var Q = M.map(function (r) { return r.map(modP); }); return { a: rango(Q.map(function (r) { return r.slice(0, k); })), ab: rango(Q) }; }
function risolve(M, x) { return N(M).every(function (r) { return vic(dot(r.slice(0, -1), x), r[r.length - 1], 1e-7); }); }
function omogeneo(M, v) { return N(M).every(function (r) { return Math.abs(dot(r.slice(0, -1), v)) < 1e-7 * (1 + Math.max.apply(null, v.map(Math.abs)) * 20); }); }
/* definizioni riscritte: a scalini = pivot sempre più a destra e righe nulle in fondo; ridotta = in più pivot 1 e soli nella colonna */
function primo(r, k) { for (var c = 0; c < k; c++) if (Math.abs(r[c]) > 1e-12) return c; return Infinity; }
function eScalini(F, k) { for (var i = 1; i < F.length; i++) { var a = primo(F[i - 1], k), b = primo(F[i], k); if (b !== Infinity && !(b > a)) return false; if (a === Infinity && b !== Infinity) return false; } return true; }
function eRidotta(F, k) { return eScalini(F, k) && F.every(function (r) { var c = primo(r, k); return c === Infinity || vic(r[c], 1) && F.every(function (q) { return q === r || Math.abs(q[c]) < 1e-12; }); }); }
function caso(m, k) { var M = [], i, j; for (i = 0; i < m; i++) { var r = []; for (j = 0; j <= k; j++) r.push(C.Q(Math.random() < 0.3 ? 0 : ri(-4, 4))); M.push(r); } if (m > 1 && Math.random() < 0.4) { var a = ri(-2, 2), b = ri(-2, 2), u = M[0], w = M[m > 2 ? 1 : 0]; M[m - 1] = u.map(function (x, c) { return C.add(C.mul(a, x), C.mul(b, w[c])); }); if (Math.random() < 0.4) M[m - 1][k] = C.add(M[m - 1][k], C.Q(ri(1, 3))); } return M; }
/* mossa rifatta in numeri */
function rifa(F, mv) { F = F.map(function (r) { return r.slice(); }); var k = mv.k ? C.toNum(mv.k) : 0; if (mv.op === 'scambia') { var z = F[mv.i]; F[mv.i] = F[mv.j]; F[mv.j] = z; } else F[mv.i] = F[mv.i].map(function (x, c) { return mv.op === 'scala' ? k * x : x + k * F[mv.j][c]; }); return F; }
function uguali(A, B) { return A.length === B.length && A.every(function (r, i) { return r.every(function (x, j) { return vic(x, B[i][j]); }); }); }

/* ---- l'ordine degli appunti */
(function () {
 var male = {}, tot = 0, mosse = 0, i; function e(x) { male[x] = (male[x] || 0) + 1; }
 for (i = 0; i < 2500; i++) {
  var m = ri(1, 4), k = ri(2, 5), M0 = caso(m, k), M = M0, q, g = 0, su = false, R0 = ranghi(M0, k), ultima = -1; tot++;
  while ((q = T.prossima(M, k))) {
   if (g++ > 60) { e('troppe mosse'); break; } var F = N(M), mv = q.mv;
   if (q.fase === 'giu') { if (su) e('scalini dopo la risalita'); if (q.col < ultima) e('colonna all’indietro'); ultima = q.col; if (mv.op === 'scala') e('scala mentre scende'); if (mv.op === 'scambia' && (Math.abs(F[mv.i][q.col]) > 1e-12 || Math.abs(F[mv.j][q.col]) < 1e-12)) e('scambio inutile'); if (mv.op === 'somma' && mv.i <= mv.j) e('annulla sopra'); }
   else { if (!su && !eScalini(F, k)) e('risale prima degli scalini'); su = true; if (mv.op === 'scambia') e('scambio nella risalita'); if (mv.op === 'somma' && (mv.i >= mv.j || !vic(F[mv.j][q.col], 1))) e('risalita con pivot diverso da 1'); }
   q.salta.forEach(function (c) { for (var a = q.riga; a < m; a++) if (Math.abs(F[a][c]) > 1e-12) e('colonna saltata non nulla'); });
   var M1 = K.applica(M, mv).M, F1 = N(M1); if (!uguali(F1, rifa(F, mv))) e('mossa sbagliata'); if (mv.op === 'somma' && Math.abs(F1[mv.i][q.col]) > 1e-12) e('non annulla'); if (mv.op === 'scala' && !vic(F1[mv.i][q.col], 1)) e('non fa 1'); M = M1; mosse++;
  }
  var Fz = N(M), R1 = ranghi(M, k), cz = T.conta(M, k); if (R1.a !== R0.a || R1.ab !== R0.ab) e('rango cambiato'); if (!eScalini(Fz, k)) e('fine non a scalini'); if (R0.a === R0.ab && !eRidotta(Fz, k)) e('fine non ridotta');
  if (cz.piv.length !== R0.a || cz.libere.length !== k - R0.a || (cz.male >= 0) !== (R0.ab > R0.a)) e('pivot, libere o riga 0 = c');
  var s = K.soluzioni(M0, k); if ((s.tipo === 'nessuna') !== (R0.ab > R0.a)) e('esito'); if (s.tipo !== 'nessuna' && (s.base.length !== k - R0.a || !risolve(M0, n(s.x0)) || !risolve(M, n(s.x0)) || s.base.some(function (v) { return !omogeneo(M0, n(v)) || !omogeneo(M, n(v)); }))) e('soluzioni');
 }
 t('Gauss con l’ordine degli appunti: prima gli scalini, poi la ridotta, W non cambia', !Object.keys(male).length, tot + ' sistemi, ' + mosse + ' mosse ' + JSON.stringify(male));
})();

/* ---- la mossa pronta per chi clicca un numero, la mossa scritta e l'equazione scritta */
(function () {
 var male = {}, si = 0, no = 0, i, a, c; function e(x) { male[x] = (male[x] || 0) + 1; }
 function rileggi(s) { s = s.replace(/−/g, '-'); var m = /^R_(\d) ↔ R_(\d)$/.exec(s); if (m) return { op: 'scambia', i: m[1] - 1, j: m[2] - 1 }; function num(x) { x = x.replace(/[()\s]/g, ''); return x === '' || x === '+' ? 1 : x === '-' ? -1 : eval(x); } m = /^R_(\d) ← (.*)R_(\d)$/.exec(s); var z = /^R_(\d) ([+-]) (.*)$/.exec(m[2]); return z ? { op: 'somma', i: m[1] - 1, j: m[3] - 1, k: (z[2] === '-' ? -1 : 1) * num(z[3]), u: z[1] - 1 } : { op: 'scala', i: m[1] - 1, k: num(m[2]), u: m[3] - 1 }; }
 function coeff(s, k) { var L = T.nomi(k), v = L.map(function () { return 0; }), p = s.replace(/−/g, '-').split(' = '), re = /([+-]?)\s*(?:\((-?\d+(?:\/\d+)?)\)|(\d+))?\s*(x_\d|[xyzw])/g, m; if (p[0] !== '0') while ((m = re.exec(p[0]))) v[L.indexOf(m[4])] += (m[1] === '-' ? -1 : 1) * (m[2] ? eval(m[2]) : m[3] ? +m[3] : 1); return v.concat([eval(p[1])]); }
 for (i = 0; i < 1500; i++) {
  var m = ri(2, 4), k = ri(2, 5), M = caso(m, k); if (Math.random() < 0.6) { var q = T.prossima(M, k); if (q) M = K.applica(M, q.mv).M; if ((q = T.prossima(M, k))) M = K.applica(M, q.mv).M; } a = ri(0, m - 1); c = ri(0, k); var r = T.proponi(M, k, a, c), F = N(M);
  if (r.mv) { si++; var F1 = rifa(F, r.mv), mia = primo(F[a], k) === c; if (r.mv.i !== a || c === k || Math.abs(F[a][c]) < 1e-12) e('mossa strana'); if (r.mv.op === 'somma' ? Math.abs(F1[a][c]) > 1e-9 || primo(F[r.mv.j], k) !== c : !mia || !vic(F1[a][c], 1)) e('non fa quello che promette'); for (var z = 0; z < c; z++) if (Math.abs(F[a][z]) < 1e-12 && Math.abs(F1[a][z]) > 1e-9) e('rovina uno zero'); }
  else { no++; if (c < k && Math.abs(F[a][c]) > 1e-12 && !(primo(F[a], k) === c && vic(F[a][c], 1)) && F.some(function (r2, j) { return j !== a && primo(r2, k) === c && !(primo(F[a], k) === c && j > a); })) e('mossa negata ma possibile'); }
  var mv = [{ op: 'scambia', i: 0, j: 1 }, { op: 'scala', i: 1, k: C.q(ri(1, 9) * (Math.random() < 0.5 ? -1 : 1), ri(1, 4)) }, { op: 'somma', i: 1, j: 0, k: C.q(ri(1, 9) * (Math.random() < 0.5 ? -1 : 1), ri(1, 4)) }][ri(0, 2)], L = rileggi(T.scriviMossa(mv, true)), L2 = rileggi(CS.testo(T.scriviMossa(mv)).replace(/\s+/g, ' ')); [L, L2].forEach(function (x) { if (x.op !== mv.op || x.i !== mv.i || mv.op !== 'scala' && x.j !== mv.j || mv.k && !vic(x.k, C.toNum(mv.k)) || x.u !== undefined && x.u !== mv.i) e('mossa scritta male'); });
  var et = CS.testo(T.etichetta(mv)).replace(/\s+/g, ' '), z3 = /^(.*)R_(\d)$/.exec(et); if (mv.op === 'scambia' ? et !== '' : mv.op === 'scala' ? !vic(eval(et.replace('×', '')), C.toNum(mv.k)) : !z3 || +z3[2] !== mv.j + 1 || !vic(z3[1] === '' ? 1 : z3[1] === '-' ? -1 : eval(z3[1]), C.toNum(mv.k))) e('etichetta ' + et);
  F.forEach(function (r2, j) { var v = coeff(T.equazione(M[j], k), k); if (!v.every(function (x, h) { return vic(x, r2[h]); })) e('equazione scritta male'); });
 }
 t('clic su un numero: la mossa pronta lo annulla (o porta a 1 il pivot) senza rovinare gli zeri a sinistra', !Object.keys(male).length && si > 200, si + ' mosse, ' + no + ' spiegazioni ' + JSON.stringify(male));
 t('nomi delle incognite', T.nomi(2).join() === 'x,y' && T.nomi(4).join() === 'x,y,z,w' && T.nomi(5).join() === 'x_1,x_2,x_3,x_4,x_5');
})();

/* ---- le frasi sulla figura: ogni parola controllata sui numeri */
(function () {
 var male = {}, casi = {}, i; function e(x) { male[x] = (male[x] || 0) + 1; } function parall(a, b) { return a.every(function (x, j) { return b.every(function (y, h) { return Math.abs(x * b[h] - a[h] * b[j]) < 1e-9; }); }); }
 for (i = 0; i < 3000; i++) {
  var k = ri(2, 3), m = ri(2, 3), M = caso(m, k); if (M.some(function (r) { return r.slice(0, k).every(C.isZ); })) continue; var q = Math.random() < 0.7 ? T.prossima(M, k) : null, mv = q ? q.mv : { op: 'somma', i: 0, j: 1, k: C.Q(ri(1, 3)) }, M1 = K.applica(M, mv).M, s = T.geometria(M, M1, mv, k), a = n(M[mv.i]), b = mv.j === undefined ? null : n(M[mv.j]), c = n(M1[mv.i]); casi[s.replace(/R_\d/g, 'R').slice(0, 34)] = 1;
  if ((k === 3) !== /pian/.test(s)) e('retta o piano'); if (/stess[oaie]/.test(s)) { if (mv.op === 'somma') e('stesso?'); if (mv.op === 'scala' && !parall(a, c)) e('scala'); continue; }
  if (/coincidevano/.test(s)) { if (!parall(a, b) || c.some(function (x) { return Math.abs(x) > 1e-9; })) e('coincidevano'); continue; } if (/paralleli|parallele/.test(s)) { if (!parall(a.slice(0, k), b.slice(0, k)) || parall(a, b)) e('paralleli'); continue; }
  if (!/gira intorno/.test(s) || s.indexOf('di R_' + (mv.i + 1)) < 0 || s.indexOf('con R_' + (mv.j + 1)) < 0) e('chi gira'); // la parte comune resta sulla retta (o sul piano) nuova
  var G = T.comune(a, b, k); if (G) { [0, 1, -2].forEach(function (z) { var p = k === 2 ? G.p : S3.som(G.p, S3.per(G.v, z)); [a, b, c].forEach(function (r) { if (!vic(dot(r.slice(0, k), p), r[k], 1e-7)) e('parte comune'); }); }); if (k === 3 && S3.lun(G.v) < 1e-9) e('direttore nullo'); } else if (!parall(a.slice(0, k), b.slice(0, k))) e('comune nullo');
  var Z = [0, 1, 2].slice(0, k).filter(function (j) { return Math.abs(c[j]) < 1e-12; }).map(function (j) { return 'xyz'[j]; }), nuovo = Z.some(function (x) { return Math.abs(a['xyz'.indexOf(x)]) > 1e-12; });
  if (!nuovo) { if (/finché/.test(s)) e('finché di troppo'); } else if (k === 2) { if (s.indexOf(Z[0] === 'x' ? 'orizzontale' : 'verticale') < 0) e('orizzontale o verticale'); } else { var D = /ass[ei] (.*)\.$/.exec(s); if (!D || D[1].split(/, | e /).sort().join() !== Z.sort().join()) e('assi'); }
 }
 t('frasi sulla figura: chi gira, intorno a che cosa e a che cosa diventa parallelo', !Object.keys(male).length && Object.keys(casi).length > 8, Object.keys(casi).length + ' frasi ' + JSON.stringify(male));
})();

/* ---- sistemi: gli stessi dei testi degli esercizi, con la soluzione giusta */
global.window = global; var DATI = null; (function () { var B = {}; global.SITO = { blocco: function (b) { B = b; }, risposte: function () {}, risposteProblemi: function () {} }; delete require.cache[require.resolve('../materie/algebra/b4/dati.js')]; require('../materie/algebra/b4/dati.js'); DATI = B; })();
function daTesto(s, k) { // "x₁ + 2x₂ − 5x₃ = 2" → righe di numeri
 var L = ['x', 'y', 'z', 'w'], out = []; s = s.replace(/−/g, '-').replace(/[₁₂₃₄₅]/g, function (c) { return '₁₂₃₄₅'.indexOf(c); }); var re = /((?:[+-]?\s*\d*\s*(?:x\d|[xyzw])\s*)+)=\s*(-?\d+)/g, m;
 while ((m = re.exec(s))) { var v = [], q, r2 = /([+-]?)\s*(\d*)\s*(x\d|[xyzw])/g, i; for (i = 0; i < k; i++) v.push(0); while ((q = r2.exec(m[1]))) v[q[3].length > 1 ? +q[3][1] : L.indexOf(q[3])] += (q[1] === '-' ? -1 : 1) * (q[2] === '' ? 1 : +q[2]); out.push(v.concat([+m[2]])); } return out;
}
(function () {
 var male = [], visti = 0, conti = 0, contiMale = [];
 T.SISTEMI.forEach(function (s) {
  var p = T.leggi(s), F = N(p.M), id = s.id.indexOf('ex-') === 0 ? s.id : 'b4-' + s.id.replace('-3', ''), q = DATI.quesiti[id];
  if (q) { visti++; var A = daTesto(q.t, p.n); if (s.id === 'S4.6l') A = [1, 2, 3, 4].map(function (k) { var r = []; for (var j = 1; j <= 4; j++) r.push(Math.min(j, k)); return r.concat([k]); }); if (s.id === 'C4') A = [[1, 2, 7], [0, 1, 3]]; if (s.id === 'S5.3') A = [[1, 3, 0], [3, 9, 0]]; if (s.id === 'S5.1c') A = [[1, -2, 1], [2, -1, -1], [1, 1, -2]]; if (s.id === 'S5.1c-3') A = [[1, -2, 1], [2, -1, -1], [1, 1, 3]]; if (!uguali(A, F)) male.push(s.id + ': testo diverso ' + JSON.stringify(A)); }
  var R = T.ricetta(p.M, p.n), z = K.soluzioni(p.M, p.n), rg = ranghi(p.M, p.n), M = p.M, W = null;
  R.forEach(function (e, i) {
   if (e.mv) { if (!uguali(N(e.prima), N(M)) || !uguali(N(e.M), rifa(N(M), e.mv))) male.push(s.id + ': passo ' + (i + 1) + ' non segue dal precedente'); M = e.M; }
   var u = CS.uguaglianze(e.r); conti += u.provate; u.male.forEach(function (x) { contiMale.push(s.id + ': ' + x); });
   if (/quanto vale λ/.test(e.t)) { var g1 = /annulla (?:il |l’)(−?[\d\/]+) di R_(\d).*?pivot (−?[\d\/]+) di R_(\d)/.exec(e.t), a = eval(g1[1].replace('−', '-')), b = eval(g1[3].replace('−', '-')); if (!vic(a + C.toNum(e.chiedi.att) * b, 0)) male.push(s.id + ': λ del passo ' + (i + 1)); }
   if (/variabili libere\?/.test(e.t) && (rg.a !== rg.ab || C.toNum(e.chiedi.att) !== p.n - rg.a)) male.push(s.id + ': variabili libere'); if (/0 = c/.test(e.t) && rg.a === rg.ab) male.push(s.id + ': non è impossibile'); if (/L’insieme|solo|la soluzione/.test(e.t)) W = e.r;
   if (e.chiedi && e.chiedi.forma === 'soluzione') { var pt = /p = <b>(.*?)<\/b>/.exec(e.r)[1]; if (!risolve(p.M, CS.valore(CS.testo(pt)))) male.push(s.id + ': p'); }
   if (e.chiedi && (e.chiedi.forma === 'direzione' || e.chiedi.forma === 'base')) [].concat(e.chiedi.forma === 'base' ? e.chiedi.att : [e.chiedi.att]).forEach(function (v) { if (!omogeneo(p.M, n(v)) || n(v).every(function (x) { return !x; })) male.push(s.id + ': v'); }); if (e.chiedi && e.chiedi.forma === 'base' && (e.chiedi.att.length !== p.n - rg.a || rango(e.chiedi.att.map(function (r) { return r.map(modP); })) !== p.n - rg.a)) male.push(s.id + ': generatori');
   if (e.chiedi && e.chiedi.forma === 'vettore' && !risolve(p.M, n(e.chiedi.att))) male.push(s.id + ': soluzione');
  });
  if (rg.ab === rg.a) { // l'insieme scritto alla fine: W = p + t v + s w
   var tx = CS.testo(W || '').replace(/^[^:]*: la sola soluzione è /, 'W = '), g2 = /W = (?:\{)?(.*?)(?:\}|, |\.$)/.exec(CS.testo(T.scriviW(z, p.n)) + '.'), Q = CS.testo(T.scriviW(z, p.n)).replace('W = ', '').replace(/[{}]/g, '').split(/ \+ (?=[tsuv]?\()/).map(function (y) { return [/^[tsuv]/.test(y), CS.valore(y.replace(/^[tsuv]/, ''))]; }); if (Q.some(function (y) { return !y[1] || !(y[0] ? omogeneo(p.M, y[1]) : risolve(p.M, y[1])); }) || Q.filter(function (y) { return y[0]; }).length !== p.n - rg.a) male.push(s.id + ': W scritto ' + JSON.stringify(Q)); if (z.base.length && tx.indexOf(CS.testo(T.scriviW(z, p.n))) < 0) male.push(s.id + ': W manca nell’ultimo passo');
  }
  if (rg.ab === rg.a && !eRidotta(N(M), p.n) || !eScalini(N(M), p.n)) male.push(s.id + ': la ricetta non finisce');
 });
 t('sistemi: stessi numeri degli esercizi, ogni passo e ogni risposta controllati', !male.length && visti > 20, T.SISTEMI.length + ' sistemi, ' + visti + ' con il testo ' + male.slice(0, 4).join(' | '));
 t('uguaglianze scritte nei passi guidati', !contiMale.length && conti > 60, conti + ' provate ' + contiMale.slice(0, 3).join(' | '));
 t('identificativi dei sistemi unici, apribili anche con b4-', new Set(T.SISTEMI.map(function (s) { return s.id; })).size === T.SISTEMI.length && T.sistema('b4-S4.6h').id === 'S4.6h' && T.sistema('ex-P2-20260218-2U') && !T.sistema('boh'));
 // la risposta giusta del quesito è la soluzione del laboratorio
 var q = 0, no = []; T.SISTEMI.forEach(function (s) { var d = DATI.quesiti[s.id.indexOf('ex-') === 0 ? s.id : 'b4-' + s.id]; if (!d || d.a === null || /^S5|^C4|^C3/.test(s.id)) return; var o = d.o[d.a].replace(/−/g, '-').replace(/…, 0, 1/, '0, 0, 1').replace('(0, 0, 0, 1)', '(0, 0, 0, 1)'), p = T.leggi(s), V = (o.match(/\(-?\d[^()]*\)/g) || []).map(function (x) { return CS.valore(x); }).filter(function (v) { return v && v.length === p.n; }), k = p.n - ranghi(p.M, p.n).a; if (!V.length) return; q++; if (/generat|\{\(/.test(o) && !/\+/.test(o) && !/t, /.test(o) ? !V.every(function (v) { return omogeneo(p.M, v); }) : /\+/.test(o) && !/λ/.test(o) ? !risolve(p.M, V[0]) || !omogeneo(p.M, V[1]) : /λ|µ/.test(o) ? !V.every(function (v) { return omogeneo(p.M, v); }) || V.length !== k : !risolve(p.M, V[0]) || k) no.push(s.id + ' ' + o); });
 t('la risposta giusta dei quesiti è una soluzione dello stesso sistema', !no.length && q >= 9, q + ' confrontati ' + no.join(' | '));
})();

/* ---- figura: rette e piani sono le equazioni, W sta su tutti */
(function () {
 var male = {}, i, conta = 0; function e(x) { male[x] = (male[x] || 0) + 1; }
 for (i = 0; i < 1500; i++) {
  var k = ri(2, 3), M = caso(ri(1, 4), k), s = K.soluzioni(M, k), E = T.grandezza(M, k), c = T.centroW(s, k), w = { W: 1, p: Math.random() < 0.5 ? 1 : 0, W0: Math.random() < 0.5 ? 1 : 0, t: Math.random() < 0.3 ? ri(-3, 3) : undefined }, F = N(M), O = T.figura({ righe: F, ids: F.map(function (r, j) { return j; }), n: k, E: E, c: c, s: s, w: w }); conta++;
  if (s.tipo !== 'nessuna') { if (!risolve(M, c)) e('centro fuori da W'); s.base.forEach(function (v) { if (Math.abs(dot(n(v), c)) > 1e-6 * (1 + S3.lun(n(v).concat([0]).slice(0, 3)) * 10)) e('centro non più vicino all’origine'); }); if (Math.max.apply(null, c.map(Math.abs)) > E) e('W fuori dalla figura'); } if (!(E >= 3)) e('E');
  F.forEach(function (r, j) { var a = r.slice(0, k), l = Math.sqrt(dot(a, a)), vera = l > 1e-9, o = O.filter(function (x) { return x.c === T.RIGA[j]; }); if (!vera ? o.length : o.length > 1) e('oggetti di una riga'); if (!vera || !o.length) return; o = o[0]; if (k === 3 ? o.t !== 'piano' || !o.n.every(function (x, h) { return vic(x, a[h]); }) || !vic(o.d, r[3]) : o.t !== 'retta' || !vic(dot(a, o.p), r[2]) || Math.abs(dot(a, o.v)) > 1e-9) e('equazione diversa dal disegno'); });
  var B = O.filter(function (x) { return x.c === '#ffffff' && !(x.s === 'p + tv'); }); if (s.tipo === 'nessuna' ? B.length : !B.length) e('W');
  B.forEach(function (o) { if (o.t === 'punto') { if (!risolve(M, o.p) || s.base.length) e('W punto'); } else if (o.t === 'retta') { [0, 1, -2].forEach(function (z) { if (!risolve(M, o.p.map(function (x, h) { return x + z * o.v[h]; }))) e('W retta'); }); if (s.base.length !== 1) e('W retta dim'); } else if (o.t === 'piano') { if (s.base.length !== 2 || !vic(dot(o.n, n(s.x0)), o.d, 1e-7) || s.base.some(function (v) { return Math.abs(dot(o.n, n(v))) > 1e-7; })) e('W piano'); } else if (o.t === 'tutto' ? k !== 2 || s.base.length !== 2 : o.t !== 'scritta' || s.base.length !== 3) e('W tutto'); });
  O.forEach(function (o) { if (o.s === 'p' && !risolve(M, o.v)) e('p'); if (/^v(_\d)?$/.test(o.s || '') && !omogeneo(M, o.v)) e('v'); if (o.s === 'W₀' && (o.t === 'retta' ? !omogeneo(M, o.v) || o.p.some(Boolean) : o.d !== 0)) e('W0'); if (o.s === 'p + tv' && !risolve(M, o.p)) e('p + tv'); if (o.t === 'segmento' && o.sottile) { var q = 0; F.forEach(function (r) { if ([o.a, o.b].every(function (p) { return vic(dot(r.slice(0, 3), p), r[3], 1e-6); })) q++; }); if (q < 2) e('retta comune'); } });
 }
 t('figura: ogni riga è la sua retta o il suo piano, W soddisfa tutte le equazioni', !Object.keys(male).length, conta + ' sistemi ' + JSON.stringify(male));
})();

/* ---- domande: rifatte senza guardare la risposta del laboratorio */
(function () {
 T.TIPI.forEach(function (tp) {
  var male = {}, i, ris = {}; function e(x) { male[x] = (male[x] || 0) + 1; }
  for (i = 0; i < 700; i++) {
   var d = T.domanda(tp[0]), F = N(d.M), k = d.n, r = ranghi(d.M, k), x; if (d.opz) { ris[d.ok] = 1; if (new Set(d.opz).size !== d.opz.length) e('opzioni ripetute'); if (!(d.ok >= 0 && d.ok < d.opz.length)) e('indice'); } if (!d.spiega || !d.testo || !d.tool) e('manca qualcosa'); if (!AtlasAlgB4.tools.some(function (y) { return y.id === d.tool; })) e('tool');
   var u = CS.uguaglianze(d.spiega); if (u.male.length) e('conto scritto: ' + u.male[0]);
   if (tp[0] === 'esito') x = d.ok === (r.ab > r.a ? 0 : r.a === k ? 1 : 2); if (tp[0] === 'unica') x = r.a === k && r.ab === k && risolve(d.M, n(d.att)); if (tp[0] === 'liberi') x = r.a === r.ab && C.toNum(d.att) === k - r.a; if (tp[0] === 'particolare') x = r.a === r.ab && r.a < k && AlgBanco.verifica('soluzione', n(K.soluzioni(d.M, k).x0).map(function (v, h) { return C.str(K.soluzioni(d.M, k).x0[h]); }), d.att).ok && risolve(d.M, CS.valore(CS.testo(d.sol).replace('per esempio ', '')));
   if (tp[0] === 'omogeneo') x = F.every(function (q) { return q[k] === 0; }) && r.a === k - 1 && omogeneo(d.M, n(d.att)) && omogeneo(d.M, CS.valore(CS.testo(d.sol).split(' e i ')[0]));
   if (tp[0] === 'lambda') { var g1 = /R_(\d) ← R_\d \+ λR_(\d), quale λ annulla il coefficiente di (\w)/.exec(d.testo), c = 'xyz'.indexOf(g1[3]); x = vic(F[g1[1] - 1][c] + C.toNum(d.att) * F[g1[2] - 1][c], 0) && Math.abs(F[g1[2] - 1][c]) > 1e-9; }
   if (tp[0] === 'errore') { var g2 = /fatto R_(\d) ← R_\d ([+−]) (\d*|\([\d\/]+\))R_(\d) e ha scritto per R_\d la riga \((.*)\)\. Dov/.exec(d.testo), kk = (g2[2] === '−' ? -1 : 1) * (g2[3] === '' ? 1 : eval(g2[3])), riga = g2[5].replace(/−/g, '-').split(/\s*\|\s*|\s\s+/).map(Number), giusta = F[g2[1] - 1].map(function (y, h) { return y + kk * F[g2[4] - 1][h]; }), diversi = giusta.map(function (y, h) { return vic(y, riga[h]) ? -1 : h; }).filter(function (h) { return h >= 0; }); x = riga.length === k + 1 && (diversi.length ? diversi.length === 1 && diversi[0] === d.ok : d.ok === k + 1); }
   if (tp[0] === 'forma') { x = d.ok === (eRidotta(F, k) ? 2 : eScalini(F, k) ? 1 : 0); if ((d.ok === 2) !== /è la ridotta/.test(d.spiega) || (d.ok === 0) !== /non è più a destra|sotto ci sono/.test(d.spiega)) e('spiegazione della forma'); }
   if (!x) e('risposta sbagliata');
  }
  t('domande "' + tp[1] + '": risposta rifatta dal testo e dalla matrice', !Object.keys(male).length && (!T.domanda(tp[0]).opz || Object.keys(ris).length >= 3), JSON.stringify(male) + (Object.keys(ris).length ? ' esiti ' + Object.keys(ris).join(',') : ''));
 });
})();

/* ---- sfide */
(function () {
 var male = []; T.SFIDE.forEach(function (s, i) {
  var p = K.parseSistema(s.sis), st = { M: p.M, n: p.n, storia: [] }; if (s.prova(st)[0]) male.push(i + 1 + ': già risolta'); if (!s.aiuto || !s.spiega || !AtlasAlgB4.tools.some(function (y) { return y.id === s.tool; })) male.push(i + 1 + ': manca qualcosa');
  if (s.vai) { if (s.vai.length > s.max) male.push(i + 1 + ': troppe mosse'); s.vai.forEach(function (mv) { st.M = K.applica(st.M, mv).M; st.storia.push({ mv: mv, M: st.M }); }); } else { var M = p.M.map(function (r) { return r.slice(); }); M[s.muovi][p.n] = C.Q(s.metti); st.M = M; var r = ranghi(M, p.n); if (r.a !== r.ab) male.push(i + 1 + ': non ha soluzioni'); }
  if (!s.prova(st)[0]) male.push(i + 1 + ': la soluzione mostrata non va'); if (s.vai && s.nome !== 'Smascheralo') { var f = N(st.M); if (/scalini/.test(s.testo) && !eScalini(f, p.n)) male.push(i + 1 + ': non a scalini'); if (/ridotta/.test(s.testo) && !eRidotta(f, p.n)) male.push(i + 1 + ': non ridotta'); }
 });
 // nessuna sfida si risolve con una mossa sola dove ne servono di più, provando tutte le mosse con λ intero piccolo
 function tutte(M) { var R = [], m = M.length, i, j, k; for (i = 0; i < m; i++) for (j = 0; j < m; j++) if (i !== j) { if (i < j) R.push({ op: 'scambia', i: i, j: j }); for (k = -6; k <= 6; k++) if (k) R.push({ op: 'somma', i: i, j: j, k: C.Q(k) }); } return R; }
 var s2 = T.SFIDE[1], p2 = K.parseSistema(s2.sis), corte = tutte(p2.M).filter(function (mv) { return s2.prova({ M: K.applica(p2.M, mv).M, n: 3, storia: [1] })[0]; }).length;
 t('sfide: non già risolte, "mostra" arriva alla soluzione entro le mosse permesse', !male.length, male.join(' | ')); t('"Tre mosse" non si fa con una', corte === 0, corte);
 var sm = T.SFIDE[4], pm = K.parseSistema(sm.sis), rm = ranghi(pm.M, 3); t('"Smascheralo" è impossibile e i piani a due a due si tagliano', rm.ab > rm.a && rm.a === 2);
})();

/* ---- risposta "una soluzione qualsiasi" (AlgBanco, forma soluzione) */
(function () {
 var S = K.parseSistema('1 2 -5 | 2\n2 -3 4 | 4\n4 1 -6 | 8').M, v = AlgBanco.verifica; t('forma "soluzione": vale ogni soluzione, non le altre', v('soluzione', ['2', '0', '0'], S).ok && v('soluzione', ['3', '2', '1'], S).ok && v('soluzione', '(5/2, 1, 1/2)', S).ok && !v('soluzione', ['1', '2', '1'], S).ok && v('soluzione', ['1', 'x', ''], S).msg);
})();
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exit(1);
