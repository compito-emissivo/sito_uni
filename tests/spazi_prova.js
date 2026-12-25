/* Aiuto per i test dei laboratori sui sottospazi (non è un test): nuclei, sistemi, nomi, mosse di riga e testi rifatti in virgola mobile, senza AlgCore e senza AlgSotto.
 * I vettori sono elenchi di numeri; V, X = elenchi di vettori (generatori); M = righe di una matrice. */
'use strict';
var CS = require('./conti_scritti.js'), X = require('./matrici_prova.js'), ri = X.ri, vic = X.vic, vicV = X.vicV, sca = X.sca, vet = X.vet, lun = X.lun, rg = X.rg, stesso = X.stesso, trasp = X.trasp, val = X.val, vettore = X.vettore, descrive = X.descrive;
function seq(n) { var a = [], i; for (i = 0; i < n; i++) a.push(i); return a; } function zeri(n) { return seq(n).map(function () { return 0; }); } function f(v) { return v.map(AlgCore.toNum); } function nullo(v) { return lun(v) < 1e-9; }
function nudo(s) { return String(s).replace(/<[^>]*>/g, ''); } function piano(h) { return CS.testo(h).replace(/-/g, '−'); } function pulito(s) { return !/undefined|NaN|null\b|\+ −|− −|\(\)|−0(?![,\d])|Infinity|\[object/.test(nudo(s)); }
function comb(V, k, n) { return seq(V[0] ? V[0].length : n).map(function (i) { return V.reduce(function (s, v, j) { return s + k[j] * v[i]; }, 0); }); } function dentro(V, w) { return nullo(w) || rg(V.concat([w])) === rg(V); } function caso(n, m) { return seq(n).map(function () { return ri(-m, m); }); } function meno(a, b) { return a.map(function (x, i) { return x - b[i]; }); } function piu(a, b) { return a.map(function (x, i) { return x + b[i]; }); }
/* forma ridotta con il pivot più grande → {M, piv: colonna di ogni riga} */
function riduci(M, n) { M = M.map(function (r) { return r.slice(); }); var piv = [], r = 0, c, i, j; for (c = 0; c < n && r < M.length; c++) { var p = r, a, k; for (i = r; i < M.length; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; if (Math.abs(M[p][c]) < 1e-9) continue; a = M[p]; M[p] = M[r]; M[r] = a; for (i = 0; i < M.length; i++) if (i !== r) { k = M[i][c] / M[r][c]; for (j = 0; j < M[i].length; j++) M[i][j] -= k * M[r][j]; } piv.push(c); r++; } return { M: M, piv: piv }; }
/* i vettori x con Mx = 0 */
function nucleo(M, n) { var R = riduci(M, n); return seq(n).filter(function (c) { return R.piv.indexOf(c) < 0; }).map(function (l) { var x = zeri(n); x[l] = 1; R.piv.forEach(function (c, i) { x[c] = -R.M[i][l] / R.M[i][c]; }); return x; }); }
/* i numeri che scrivono w come combinazione di V (variabili libere a 0), null se non si può */
function risolve(V, w) { if (!dentro(V, w)) return null; var k = V.length, R = riduci(w.map(function (y, i) { return V.map(function (v) { return v[i]; }).concat([y]); }), k), x = zeri(k); R.piv.forEach(function (c, i) { x[c] = R.M[i][k] / R.M[i][c]; }); return x; }
/* posti dei pivot leggendo le colonne da sinistra: una colonna conta se non dipende da quelle prima */
function pivot(V) { return seq(V.length).filter(function (j) { return rg(V.slice(0, j + 1)) > rg(V.slice(0, j)); }); }
/* equazioni di ⟨V⟩ = vettori perpendicolari a tutti i generatori; con numeri interi se V è di interi */
function eqDi(V, n) { return V.length ? nucleo(V, n) : seq(n).map(function (i) { return zeri(n).map(function (x, j) { return +(i === j); }); }); }
function ortogonali(a) { return a.length === 2 ? [[-a[1], a[0]]] : a[0] ? [[a[1], -a[0], 0], [a[2], 0, -a[0]]] : a[1] ? [[1, 0, 0], [0, a[2], -a[1]]] : [[1, 0, 0], [0, 1, 0]]; }
function eqIntere(V, n) { var r = rg(V), v; if (r === n) return []; if (!r) return eqDi([], n); v = V.filter(function (x) { return !nullo(x); }); if (r === 1) return ortogonali(v[0]); return [vet(v[0], v.filter(function (x) { return rg([v[0], x]) === 2; })[0])]; }
/* "x + 2y − 2z = 0" → coefficienti e termine noto (dalla parte destra); lettere x, y, z oppure x₁, x₂, … */
function lettere(s) { return s.replace(/x([₁-₉])/g, function (_, i) { return 'abcdefghi'['₁₂₃₄₅₆₇₈₉'.indexOf(i)]; }); }
function retta(s, n, nomi) { var l = s.split('='); nomi = nomi || 'xyz'; function L(i) { var N = {}; nomi.split('').forEach(function (c, j) { N[c] = +(i === j); }); return val(l[0], N) - val(l[1], N); } var c = L(-1); return { a: seq(n).map(function (i) { return L(i) - c; }), d: -c }; }
function eqv(s, n, nomi) { return retta(s, n, nomi).a; }
function daTesto(s, n) { s = s.trim(); if (/^⟨/.test(s)) return gener(s); return nucleo(s.split(/, | e /).map(function (e) { return eqv(e, n); }), n); }
/* "(x − 2y + z, −2x)" → righe della matrice; con x₁, x₂, … va bene ogni numero di variabili */
function mappa(s, n) { if (/x[₁-₉]/.test(s)) return CS.spezza(lettere(s.trim()).replace(/^\(/, '').replace(/\)$/, '')).map(function (r) { return eqv(r + ' = 0', n, 'abcdefghi'.slice(0, n)); }); return CS.spezza(s.trim().replace(/^\(/, '').replace(/\)$/, '')).map(function (r) { var c = val(r, { x: 0, y: 0, z: 0 }); if (!vic(c, 0)) throw new Error('non è lineare: ' + s); return seq(n).map(function (i) { return val(r, { x: +(i === 0), y: +(i === 1), z: +(i === 2) }); }); }); }
/* "R_2 ← R_2 − 3R_1, R_1 ↔ R_2" applicate alle righe M */
function applica(M, s) {
 M = M.map(function (r) { return r.slice(); }); if (/nessuna mossa/.test(s)) return M; s.split(', ').forEach(function (p) {
  var q = /^R_(\d) ↔ R_(\d)$/.exec(p), a; if (q) { a = M[q[1] - 1]; M[q[1] - 1] = M[q[2] - 1]; M[q[2] - 1] = a; return; } if (q = /^R_(\d) ← (.*)R_\1$/.exec(p)) { a = q[2] === '−' ? -1 : val(q[2]); M[q[1] - 1] = M[q[1] - 1].map(function (x) { return a * x; }); return; }
  q = /^R_(\d) ← R_\1 ([+−]) (.*)R_(\d)$/.exec(p); if (!q) throw new Error('mossa ' + p); a = (q[2] === '−' ? -1 : 1) * (q[3] ? val(q[3]) : 1); M[q[1] - 1] = M[q[1] - 1].map(function (x, c) { return x + a * M[q[4] - 1][c]; });
 }); return M;
}
/* passaggi con una tabella: la prima è M, poi le mosse scritte in p.r portano da una all'altra (e dove non ce ne sono la tabella resta uguale). Le lettere dell'ultima colonna valgono L. Torna '' o l'errore; conta = {mosse} */
function tabelle(R, M, L, conta) {
 var i, p, s, A, m, t = M; function n(x) { return x && x.lin ? x.lin.reduce(function (a, c, j) { return a + AlgCore.toNum(c) * L[j]; }, 0) : AlgCore.toNum(x); }
 for (i = 0; i < R.length; i++) { p = R[i]; if (!p.tav) continue; s = piano(p.r).replace(/\n/g, ' '); A = p.tav.R.map(function (r) { return r.map(n); }); m = /((?:R_\d (?:←|↔) [^,.]*(?:, )?)+)/.exec(s); if (m) { t = applica(t, m[1].replace(/, $/, '').trim()); if (conta) conta.mosse++; if (!X.vicM(t, A, 1e-7)) return 'mosse: ' + m[1]; } else if (!X.vicM(t, A, 1e-7)) return 'tabella cambiata senza dirlo: ' + s; t = A; } return '';
}
/* il nome di p + ⟨K⟩ è giusto? "il punto (…)", "la retta x + 2y = 3", "la retta (1, 1, 0) + t(0, 0, 1)", "il piano x + y + z = 2", o il nome di un sottospazio */
function nomeAffine(s, p, K, n) {
 var q, e, r = rg(K); s = s.trim(); if (dentro(K, p)) return descrive(s, K, n); if (q = /^il punto (\(.*\))$/.exec(s)) return r === 0 && vicV(vettore(q[1]), p); if (q = /^la retta (\([^()]*\)) \+ t(\([^()]*\))$/.exec(s)) return r === 1 && stesso([vettore(q[2])], K) && dentro(K, meno(vettore(q[1]), p));
 if (!(q = /^(la retta|il piano) (.* = .*)$/.exec(s)) || (q[1] === 'la retta') !== (n === 2)) return false; e = retta(q[2], n); return r === n - 1 && !nullo(e.a) && vic(sca(e.a, p), e.d) && K.every(function (k) { return vic(sca(e.a, k), 0); });
}
function gener(s) { return (s.match(/\([^()]*\)/g) || []).map(function (v) { return vettore(v); }); }
/* "(7/5, −1/5)" con le frazioni in colonna → ['7/5', '−1/5'] */
function fratti(h) { return CS.spezza(piano(h).replace(/\(\((\S+?)\)\/\((\S+?)\)\)/g, '$1/$2').trim().replace(/^\(/, '').replace(/\)$/, '')).map(function (x) { return x.trim(); }); }
function vettH(h) { return fratti(h).map(function (x) { return val(x); }); }
function scrivi(v) { return '(' + v.join(', ').replace(/-/g, '−') + ')'; }
/* "(2, 0, 1) + t(1, 1, −1) + s(…)" → {p, D: direzioni} */
function famiglia(s) { var P = gener(s); return { p: P[0], D: P.slice(1), ok: s.replace(/\([^()]*\)/g, '#') === ['#', '# + t#', '# + t# + s#', '# + t# + s# + u#'][P.length - 1] }; }
function numeri(o, s) { if (typeof o === 'number') { if (!isFinite(o)) s.push(o); } else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { if (typeof o[k] !== 'function') numeri(o[k], s); }); return s; }
/* gli oggetti G della figura sono proprio ⟨V⟩ (o p + ⟨V⟩)? */
function disegnato(G, V, n, p) { p = p || zeri(n); var r = rg(V), a = G[0]; if (r === 0) return G.length === 1 && a.t === 'punto' && vicV(a.p, p); if (r === n) return n === 2 ? G.length === 1 && a.t === 'tutto' : G.length === 6; return G.length === 1 && (r === 1 ? a.t === 'retta' && stesso([a.v], V) && dentro(V, meno(a.p || zeri(n), p)) : a.t === 'piano' && V.every(function (v) { return vic(sca(a.n, v), 0); }) && vic(sca(a.n, p), a.d || 0)); }
function colore(O, c, no) { return O.filter(function (o) { return o.c === c && !(no && o.s && no.test(o.s)); }); }
/* i segmenti S vanno uno dopo l'altro da 0 a fine */
function catena(S, fine) { var p = zeri(fine.length); return S.every(function (s) { var si = vicV(s.a, p); p = s.b; return si; }) && vicV(p, fine); }
module.exports = { seq: seq, zeri: zeri, f: f, nullo: nullo, nudo: nudo, piano: piano, pulito: pulito, comb: comb, dentro: dentro, caso: caso, meno: meno, piu: piu, riduci: riduci, nucleo: nucleo, risolve: risolve, pivot: pivot, eqDi: eqDi, eqIntere: eqIntere, lettere: lettere, retta: retta, eqv: eqv, daTesto: daTesto, mappa: mappa, applica: applica, tabelle: tabelle, nomeAffine: nomeAffine, gener: gener, fratti: fratti, vettH: vettH, scrivi: scrivi, famiglia: famiglia, numeri: numeri, disegnato: disegnato, colore: colore, catena: catena };
