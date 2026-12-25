/* Test di AlgSotto (materie/algebra/core/sottospazi.js): sottospazi, combinazioni, Gauss con le lettere e disegni.
 * Tutto si rifà in virgola mobile con tests/matrici_prova.js: rango con i minori, equazioni e nomi riletti dal testo. */
var T = require('../materie/algebra/core/sottospazi.js'), C = AlgCore, B = AlgBanco, S3 = AlgSpazio, CS = require('./conti_scritti.js');
var ok = 0, ko = 0; function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var X = require('./matrici_prova.js'), ri = X.ri, uno = X.uno, vic = X.vic, vicV = X.vicV, sca = X.sca, vet = X.vet, lun = X.lun, tutti = X.tutti, rango = X.rango, trasp = X.trasp, val = X.val;
function esito(titolo, k, fa) { var r = tutti(k, fa); t(titolo, r === true, r === true ? undefined : String(r).slice(0, 300)); }
function f(v) { return v.map(C.toNum); } function seq(n) { return T.seq(n); } var rg = X.rg, stesso = X.stesso; function nullo(v) { return lun(v) < 1e-9; }
function vettore(n, m) { return seq(n).map(function () { return ri(-m, m); }); }
/* k vettori interi di Rⁿ: a caso, oppure con qualcuno che è combinazione degli altri, nullo o ripetuto */
function aCaso(n, k) { var V = seq(k).map(function () { return vettore(n, 3); }), q = Math.random(), m0 = uno([-2, -1, 1, 2]); if (k > 1 && q < 0.35) V[k - 1] = seq(n).map(function (i) { return m0 * V[0][i]; }); if (k > 2 && q > 0.5 && q < 0.8) { var a = ri(-2, 2), b = ri(-2, 2); V[k - 1] = V[0].map(function (x, i) { return a * x + b * V[1][i]; }); } if (q > 0.95) V[0] = V[0].map(function () { return 0; }); return V; }
function Qv(V) { return V.map(C.V); } function dentroF(V, w) { return rg(V.concat([w])) === rg(V); }

/* ================================ 1. sottospazi */
esito('base, equazioni, appartenenza, uguaglianza', 3000, function () {
 var n = uno([2, 3, 3, 4, 5]), V = aCaso(n, ri(1, 4)), U = T.base(Qv(V)), E = T.equazioni(U, n), w = Math.random() < 0.5 ? vettore(n, 3) : V[0].map(function (x, i) { return 2 * x - (V[1] || V[0])[i]; }), u = U.map(f);
 if (U.length !== rg(V) || !stesso(u, V)) return 'base di ' + JSON.stringify(V); if (u.some(function (v) { return v.some(function (x) { return Math.abs(x - Math.round(x)) > 1e-12; }); })) return 'base non intera'; if (E.length !== n - U.length || rg(E.map(f)) !== E.length) return 'numero di equazioni'; if (E.some(function (e) { return V.some(function (v) { return !vic(sca(f(e), v), 0); }); })) return 'equazioni di ' + JSON.stringify(V);
 if (!T.uguali(T.daEquazioni(E, n), U)) return 'daEquazioni'; if (T.dentro(U, C.V(w)) !== dentroF(V, w)) return 'dentro ' + w; var Z = aCaso(n, 2), z = T.base(Qv(Z)); return T.uguali(U, z) === stesso(V, Z) || 'uguali';
});
esito('somma e intersezione: dimensioni di Grassmann e vettori giusti', 3000, function () {
 var n = uno([2, 3, 3, 4, 5]), V = aCaso(n, ri(1, 3)), W = aCaso(n, ri(1, 3)); if (Math.random() < 0.4) W[0] = V[0]; var U = T.base(Qv(V)), Z = T.base(Qv(W)), S = T.somma(U, Z).map(f), I = T.interseca(U, Z, n).map(f), s = rg(V.concat(W));
 if (S.length !== s || !stesso(S, V.concat(W))) return 'somma'; if (I.length !== rg(V) + rg(W) - s || rg(I) !== I.length) return 'dimensione dell’intersezione ' + JSON.stringify([V, W]); return I.every(function (v) { return dentroF(V, v) && dentroF(W, v); }) || 'intersezione';
});
esito('il nome di un sottospazio, riletto, lo descrive', 3000, function () { var n = uno([2, 3, 3, 4]), V = aCaso(n, ri(1, 4)), s = T.nome(T.base(Qv(V)), n); return X.descrive(s, V, n) || s + ' per ' + JSON.stringify(V); });
var CON = [['a', 'la retta y = 2x', 'alla retta y = 2x'], ['a', 'l’asse x', 'all’asse x'], ['di', 'il piano xy', 'del piano xy'], ['su', 'la bisettrice y = x', 'sulla bisettrice y = x'], ['a', 'tutto R³', 'a tutto R³'], ['a', 'solo l’origine', 'alla sola origine'], ['a', 'il sottospazio generato da (1, 1, 0, 0)', 'al sottospazio generato da (1, 1, 0, 0)']];
t('preposizioni davanti ai nomi', CON.every(function (x) { return T.con(x[0], x[1]) === x[2]; }), CON.map(function (x) { return T.con(x[0], x[1]); }).filter(function (s, i) { return s !== CON[i][2]; }).join(' | ') || undefined);
/* coefficienti di "x + 2y − z" letti dal testo */
function coeff(s, n) { function L(i) { return val(s, { x: +(i === 0), y: +(i === 1), z: +(i === 2) }); } return seq(n).map(L); }
esito('equazioni scritte: coefficienti giusti', 1500, function () { var n = uno([2, 3]), V = aCaso(n, ri(1, 2)), E = T.scriviEq(T.base(Qv(V)), n); return E.length === n - rg(V) && E.every(function (s) { var q = /^(.*) = 0$/.exec(s), a = q && coeff(q[1], n); return a && !nullo(a) && V.every(function (v) { return vic(sca(a, v), 0); }); }) || E.join(', '); });
t('equazioni con x₁, x₂… e con altre lettere', T.eq(C.V([1, 0, -2, 1])) === 'x₁ − 2x₃ + x₄ = 0' && T.eq(C.V([1, -1, 1]), ['a', 'b', 'c']) === 'a − b + c = 0');

/* ================================ 2. risposte scritte */
/* modi diversi di scrivere lo stesso sottospazio */
function scritture(V, n) {
 var U = T.base(Qv(V)).map(f), E = T.equazioni(T.base(Qv(V)), n).map(f), L = ['x', 'y', 'z'], S = [T.nome(T.base(Qv(V)), n)], k = uno([-3, -2, 2, 5]); function lato(a, segno) { return a.map(function (x, i) { return x ? (x * segno < 0 ? '-' : '+') + Math.abs(x) + L[i] : ''; }).join('').replace(/^\+/, '') || '0'; }
 if (E.length && E.length < n) { S.push(E.map(function (a) { return lato(a.map(function (x) { return k * x; }), 1) + ' = 0'; }).join('; ')); S.push(E.map(function (a) { var j = a.findIndex(Boolean); return lato(a.map(function (x, i) { return i === j ? x : 0; }), 1) + ' = ' + lato(a.map(function (x, i) { return i === j ? 0 : x; }), -1); }).join(' e ')); }
 if (U.length && U.length < n) { S.push('⟨' + U.map(function (v) { return '(' + v.map(function (x) { return x * k; }).join(', ') + ')'; }).join(', ') + '⟩'); if (U.length === 2) S.push('<(' + U[0].map(function (x, i) { return x + U[1][i]; }).join(', ') + '), (' + U[1].join(', ') + ')>'); } if (!U.length) S.push('{0}', '0', 'origine'); if (U.length === n) S.push('R^' + n, 'R' + '⁰¹²³'[n], n === 2 ? 'tutto il piano' : 'tutto lo spazio'); return S;
}
esito('scritture diverse dello stesso sottospazio: accettate', 2500, function () { var n = uno([2, 3]), V = aCaso(n, ri(1, 3)), U = T.base(Qv(V)); return tutti(1, function () { var S = scritture(V, n), j; for (j = 0; j < S.length; j++) { var r = T.leggi(S[j], U, n); if (!r.ok) return '«' + S[j] + '» per ' + JSON.stringify(V) + (r.msg ? ': ' + r.msg : ''); } return true; }); });
esito('un sottospazio diverso: rifiutato, ma letto', 2500, function () { var n = uno([2, 3]), V = aCaso(n, ri(1, 3)), W = aCaso(n, ri(1, 3)); if (stesso(V, W)) return true; var U = T.base(Qv(V)), S = scritture(W, n), j; for (j = 0; j < S.length; j++) { var r = T.leggi(S[j], U, n); if (r.ok !== false) return '«' + S[j] + '» al posto di ' + T.nome(U, n) + (r.msg ? ' : ' + r.msg : ''); } return true; });
var asse = T.base(Qv([[0, 0, 1]])), xy = T.base(Qv([[1, 0, 0], [0, 1, 0]])); t('nomi brevi: asse z, l’asse z, piano xy, piano yx, z = 0', ['asse z', 'l’asse z', 'Asse Z', 'x = 0, y = 0', 'x = y = 0'].every(function (s) { return T.leggi(s, asse, 3).ok; }) && ['piano xy', 'il piano yx', 'z = 0', '3z=0'].every(function (s) { return T.leggi(s, xy, 3).ok; }));
var strane = ['', 'boh', 'x + = 3', '(1, 2)', 'asse w', 'piano xx', '1 = 1', '()', 'x', 'retta', 'x + 2t = 0']; t('scritture incomprensibili: un messaggio, non un errore', strane.every(function (s) { var r = T.leggi(s, xy, 3); return !!r.msg && r.ok === undefined; }), strane.filter(function (s) { return !T.leggi(s, xy, 3).msg; }).join(' | ') || undefined);
t('un’equazione con termine noto diverso da 0: lo dice', /origine/.test(T.leggi('x + y = 1', xy, 3).msg) && /origine/.test(T.leggi('y = 2x + 1', T.base(Qv([[1, 2]])), 2).msg));

/* ================================ 3. combinazioni */
esito('relazioni, coefficienti di w, vettori superflui, punto più vicino', 3000, function () {
 var n = uno([2, 3, 3, 4]), k = ri(1, 4), V = aCaso(n, k), VQ = Qv(V), R = T.relazioni(VQ), r = rg(V), w = Math.random() < 0.6 ? seq(n).map(function (i) { return V.reduce(function (s, v, j) { return s + ((j % 3) - 1) * v[i]; }, 0); }) : vettore(n, 4), q = T.inSpan(VQ, C.V(w)); function com(c) { return seq(n).map(function (i) { return V.reduce(function (s, v, j) { return s + c[j] * v[i]; }, 0); }); }
 if (R.length !== k - r || rg(R.map(f)) !== R.length || R.some(function (c) { return !nullo(com(f(c))); })) return 'relazioni di ' + JSON.stringify(V); if (R.length && !vicV(X.coefficienti(T.scriviComb(R[0]), k), f(R[0]))) return T.scriviComb(R[0]);
 if (q.dentro !== dentroF(V, w)) return 'dentro'; if (q.dentro && (!vicV(com(f(q.k)), w) || q.unico !== (r === k))) return 'coefficienti'; if (!T.superflui(VQ).every(function (s, j) { return s === (rg(V.filter(function (v, i) { return i !== j; })) === r); })) return 'superflui';
 var P = T.vicino(VQ, C.V(w)), p = f(P.p); if (!vicV(com(f(P.k)), p, 1e-7)) return 'vicino: coefficienti'; return V.every(function (v) { return Math.abs(sca(v, p.map(function (x, i) { return x - w[i]; }))) < 1e-7; }) || 'vicino: non perpendicolare';
});
esito('percorso: pezzi in fila, arrivo giusto', 500, function () { var n = uno([2, 3]), V = aCaso(n, 3), k = [ri(-6, 6) / 2, ri(-6, 6) / 2, ri(-6, 6) / 2], P = T.percorso(Qv(V), k), a = seq(n).map(function () { return 0; }), i; for (i = 0; i < 3; i++) { if (!vicV(P[i].a, a)) return 'partenza'; a = a.map(function (x, j) { return x + k[i] * V[i][j]; }); if (!vicV(P[i].b, a)) return 'arrivo'; } return true; });

/* ================================ 4. Gauss con le lettere */
function mossaF(M, mv) { var A = M.map(function (r) { return r.slice(); }), k = mv.k && C.toNum(mv.k); if (mv.op === 'scambia') { A[mv.i] = M[mv.j]; A[mv.j] = M[mv.i]; } else A[mv.i] = M[mv.i].map(function (x, c) { return mv.op === 'scala' ? k * x : x + k * M[mv.j][c]; }); return A; }
function primo(r, k) { for (var c = 0; c < k; c++) if (Math.abs(r[c]) > 1e-9) return c; return 99; }
function scalini(M, k) { var p = -1; return M.every(function (r) { var q = primo(r, k), v = q > p || q === 99; p = Math.max(p, q); return v; }); }
esito('Gauss: ogni mossa è vera, arriva a scalini e poi alla ridotta', 3000, function () {
 var n = ri(2, 4), k = ri(1, 4), V = aCaso(n, k), M = trasp(V), Z = T.gauss(M.map(C.V), k, { ridotta: true }), A = M, i, p; for (i = 0; i < Z.passi.length; i++) {
  if (i === Z.giu && !scalini(A, k)) return 'dopo giu non è a scalini'; p = Z.passi[i]; if (p.mv.i === p.mv.j || p.mv.op !== 'scambia' && C.isZ(p.mv.k)) return 'mossa non valida'; if (p.mv.op === 'somma' && !vicV(f(p.multiplo), A[p.mv.j].map(function (x) { return x * C.toNum(p.mv.k); }))) return 'multiplo'; A = mossaF(A, p.mv); if (!X.vicM(p.M.map(f), A)) return 'mossa sbagliata';
 }
 if (!scalini(A, k) || Z.giu > Z.passi.length) return 'non a scalini'; var piv = A.map(function (r) { return primo(r, k); }).filter(function (c) { return c < 99; }); if (piv.join() !== Z.piv.join() || piv.length !== rg(V)) return 'pivot'; if (!piv.every(function (c, r) { return vic(A[r][c], 1) && A.every(function (q, j) { return j === r || Math.abs(q[c]) < 1e-9; }); })) return 'non ridotta';
 return seq(k).every(function (c) { return (piv.indexOf(c) >= 0) === (rg(V.slice(0, c + 1)) > rg(V.slice(0, c))); }) || 'pivot nelle colonne sbagliate';
});
esito('Gauss con le lettere: la colonna a destra segue le righe e le righe nulle danno le equazioni', 2000, function () {
 var n = uno([2, 3, 4]), k = ri(1, 4), V = aCaso(n, k), M = T.conXYZ(Qv(V), n), Z = T.gauss(M, k, { ridotta: true }), P = T.passiXYZ(Z.passi, k), p0 = vettore(n, 5), A = trasp(V).map(function (r, i) { return r.concat([p0[i]]); }), i; function vale(l) { return sca(f(l.lin), p0); }
 for (i = 0; i < P.length; i++) { A = mossaF(A, P[i].mv); if (!P[i].M.every(function (r, a) { return vicV(f(r.slice(0, k)).concat([vale(r[k])]), A[a]); })) return 'riga sbagliata'; if (P[i].multiplo && P[i].multiplo.length !== k + 1) return 'multiplo'; }
 var D = T.condizioni(Z.M, k).map(f); return D.length === n - rg(V) && rg(D) === D.length && D.every(function (a) { return V.every(function (v) { return vic(sca(a, v), 0); }); }) || 'condizioni';
});
esito('caselle in lettere: il testo vale quanto la forma', 1500, function () { var n = uno([2, 3]), a = seq(n).map(function () { return C.q(ri(-5, 5), ri(1, 4)); }), s = CS.testo(T.casella({ lin: a })).replace(/-/g, '−'), v = coeff(s, n); return vicV(v, f(a)) || s + ' ' + f(a); });
t('caselle: numeri, scritte e lettere a, b, c', T.casella(C.Q(-3)) === '−3' && T.casella('α²') === 'α²' && /a.*b.*c/.test(T.casella({ lin: C.V([1, -1, 1]) }, ['a', 'b', 'c'])));

/* ================================ 5. disegni */
function punti(o) { return o.v || (o.a && o.b ? [o.a, o.b] : [o.p]); } function area(v, n) { var A = [0, 0, 0], i; for (i = 1; i + 1 < v.length; i++) { var a = v[i].map(function (x, j) { return x - v[0][j]; }), b = v[i + 1].map(function (x, j) { return x - v[0][j]; }); if (n === 2) { a = a.concat([0]); b = b.concat([0]); } var w = vet(a, b); A = A.map(function (x, j) { return x + w[j] / 2; }); } return lun(A); }
esito('lo span che cresce: figure dentro lo span nuovo, dentro la figura, sempre più grandi', 1500, function () {
 var n = uno([2, 3, 3]), V = aCaso(n, ri(1, 3)), v = vettore(n, 3), E = uno([3, 4, 6]), R = [-1.6 * E, -E, 1.6 * E, E], U = T.base(Qv(V)), o = { E: E, R: R, c: '#fff', s: 'U' }, u = U.map(f), nuovi = u.concat([v]), r0 = u.length, r1 = rg(nuovi), prima = -1, i;
 if (JSON.stringify(T.cresce(U, C.V(v), 0, n, o)) !== JSON.stringify(T.disegna(U, n, o))) return 'inizio'; if (JSON.stringify(T.cresce(U, C.V(v), 1, n, o)) !== JSON.stringify(T.disegna(T.base(U.concat([C.V(v)])), n, o))) return 'fine'; if (r1 === r0) return JSON.stringify(T.cresce(U, C.V(v), 0.5, n, o)) === JSON.stringify(T.disegna(U, n, o)) || 'già dentro: non deve cambiare'; if (!r0) return true;
 for (i = 1; i < 10; i++) {
  var O = T.cresce(U, C.V(v), i / 10, n, o).filter(function (x) { return x.t === 'poligono' && x.c === '#fff'; }), tot = 0, k; for (k = 0; k < O.length; k++) { if (O[k].v.some(function (p) { return p.length !== n || p.some(function (x) { return !isFinite(x); }); })) return 'numeri'; if (r1 < n && !O[k].v.every(function (p) { return dentroF(nuovi, p) || Math.abs(sca(vet(u[0], v), p)) < 1e-6 * E * lun(vet(u[0], v)); })) return 'fuori dallo span'; if (n === 2 && O[k].v.some(function (p) { return p[0] < R[0] - 1e-6 || p[0] > R[2] + 1e-6 || p[1] < R[1] - 1e-6 || p[1] > R[3] + 1e-6; })) return 'fuori dalla figura'; if (n === 3 && r1 === 3 && O[k].v.some(function (p) { return p.some(function (x) { return Math.abs(x) > E * T.LATO + 1e-6; }); })) return 'fuori dal cubo'; tot += area(O[k].v, n); }
  if (tot < prima - 1e-6) return 'si restringe'; prima = tot;
 }
 if (n === 2) return prima > 0.5 * 3.2 * E * 2 * E || 'alla fine è piccolo'; return prima > 0.4 * (r1 === 2 ? 4 : 24) * E * T.LATO * E * T.LATO || 'alla fine è piccolo: ' + prima;
});
esito('disegni di un sottospazio: retta nella direzione giusta, piano con la normale giusta', 1500, function () { var n = uno([2, 3]), V = aCaso(n, ri(1, 3)), u = T.base(Qv(V)).map(f), D = T.disegna(T.base(Qv(V)), n, { E: 4, c: '#fff' }), d = D[0]; if (!u.length) return d.t === 'punto' && nullo(d.p) || 'origine'; if (u.length === n) return n === 2 ? d.t === 'tutto' || 'tutto' : D.length === 6 && D.every(function (x) { return x.t === 'poligono'; }) || 'cubo'; if (u.length === 1) return d.t === 'retta' && dentroF(V, d.v) && nullo(d.p) || 'retta'; return d.t === 'piano' && d.d === 0 && V.every(function (v) { return vic(sca(d.n, v), 0); }) || 'piano'; });
esito('punti con λ interi: combinazioni intere, nella figura, con l’origine', 800, function () { var n = uno([2, 3]), V = aCaso(n, ri(1, 3)), E = uno([3, 5]), P = T.reticolo(Qv(V), E), D = seq(V.length).filter(function (i) { return rg(V.slice(0, i + 1)) > rg(V.slice(0, i)); }).slice(0, 2).map(function (i) { return V[i]; }); if (!D.length) return !P.length || 'nullo'; if (!P.some(nullo)) return 'manca 0'; return P.every(function (p) { if (p.some(function (x) { return Math.abs(x) > E; })) return false; for (var a = -40; a <= 40; a++) for (var b = D[1] ? -40 : 0; b <= (D[1] ? 40 : 0); b++) if (p.every(function (x, i) { return Math.abs(a * D[0][i] + (D[1] ? b * D[1][i] : 0) - x) < 1e-9; })) return true; return false; }) || 'non intero'; });
esito('ritaglio di un poligono: resta dalla parte giusta e non perde area', 1500, function () { var n = uno([2, 3]), q = n === 2 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (p) { return [p[0] * 3, p[1] * 2]; }) : T._core.lastra([ri(1, 3), ri(-3, 3), ri(-3, 3)], 3), a = seq(n).map(function () { return ri(-3, 3); }), d = ri(-4, 4), A = T._core.ritaglia(q, a, d), Z = T._core.ritaglia(q, a.map(function (x) { return -x; }), -d); if (nullo(a) || q.every(function (p) { return vic(sca(a, p), d); })) return true; if (!A.every(function (p) { return sca(a, p) <= d + 1e-7; })) return 'parte sbagliata'; return vic(area(A, n) + area(Z, n), area(q, n), 1e-7) || 'area'; });
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exit(1);
