/* Laboratorio "Sistemi con parametro" (Blocco 4): si muove k e si guardano rette e piani spostarsi; le soluzioni cambiano tipo solo in pochi valori.
 *  Esplora: k con il cursore (si aggancia ai valori speciali), "Fai scorrere k", la strada che fa la soluzione, tutti i casi.
 *  Guidato: gli esercizi della scheda 5 con Gauss sui polinomi: prima i pivot senza k; un pivot p(k) apre i casi p(k) = 0; poi ogni caso a parte.
 *  Prevedi: domande a caso. Sfida: portare k (o un numero) dove succede quello che si chiede.
 * Le caselle della matrice sono polinomi in k con coefficienti esatti. Il moltiplicatore delle mosse si chiama α, perché λ può essere il parametro.
 * ALGLAB.parametro = {mount(el, esito(tool, ok), dati), _core}; parte senza DOM provata in tests/lab_parametro_b4_test.js. */
(function (g) {
'use strict';
if ((!g.ALGLAB || !g.ALGLAB.gauss) && typeof require !== 'undefined') require('./lab_gauss.js');
var C = g.AlgCore, B = g.AlgBanco, S3 = g.AlgSpazio, K = g.AtlasAlgB4._core, G = g.ALGLAB.gauss._core, L = g.Lab || {}, fq = B.fq, fraz = B.fraz, fvh = B.fvh, UNO = BigInt(1);
var ROSA = '#ff9cc6', BIANCO = '#ffffff', PAR = ['t', 's', 'u', 'v'], TIPO = { nessuna: ['∅', 'nessuna soluzione', '#ffa75e'], unica: ['●', 'una sola soluzione', '#4fd69a'], infinite: ['∞', 'infinite soluzioni', '#5fd4ff'] };
function seq(n) { var a = [], i; for (i = 0; i < n; i++) a.push(i); return a; }
function R(i) { return 'R_' + (i + 1); }
function elenco(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }

/* ---------------------------------------------------------------- polinomi scritti bene */
function apice(e) { return e < 2 ? '' : String(e).split('').map(function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(+d); }).join(''); }
/* "k² − 1", "1 − k" (se comincia con un meno e si può evitare, si parte dal numero) */
function poli(p, s) {
 var T = []; p.forEach(function (c, e) { if (!C.isZ(c)) T.push([c, e]); }); if (!T.length) return '0'; if (!(C.sgn(T[T.length - 1][0]) < 0 && C.sgn(T[0][0]) > 0)) T.reverse();
 return T.map(function (t, i) { var a = C.abs(t[0]), n = C.sgn(t[0]) < 0, q = fq(a); if (t[1] && C.eq(a, C.ONE)) q = ''; else if (t[1] && a.d !== UNO) q = '(' + q + ')'; return (n ? (i ? ' − ' : '−') : i ? ' + ' : '') + q + (t[1] ? s + apice(t[1]) : ''); }).join('');
}
function costante(p) { return p.length < 2; }
function poliH(p, s) { return costante(p) ? fraz(p[0] || C.ZERO) : poli(p, s); }
/* radici razionali: {v: [Q] in ordine, resto: fattore senza radici razionali o null} */
function radici(p) { if (costante(p)) return { v: [], resto: null }; var r = K.radiciRazionali(p); return { v: r.radici, resto: r.resto.length > 1 ? r.resto : null }; }
/* scritto a fattori: "(1 − k)(k + 2)", "(k − 1)²" */
function fatt(p, s) {
 if (p.length < 3) return poli(p, s); var q = p, F = [], z; radici(p).v.forEach(function (r) { var f = [C.neg(C.q(r.n)), C.q(r.d)], m = 0; while (!(z = K.pdivmod(q, f)).r.length) { q = z.q; m++; } F.push([f, m]); }); if (!F.length) return poli(p, s);
 var c = q.length === 1 ? q[0] : C.ONE; if (q.length > 1 && C.sgn(q[q.length - 1]) < 0) { q = q.map(C.neg); c = C.neg(C.ONE); } if (C.sgn(c) < 0) { var i = F.map(function (f) { return f[1] % 2 && C.sgn(f[0][0]) < 0 ? 1 : 0; }).indexOf(1); if (i >= 0) { F[i][0] = F[i][0].map(C.neg); c = C.neg(c); } } var solo = C.eq(c, C.ONE) && F.length === 1 && F[0][1] === 1 && q.length === 1;
 F.sort(function (a, b) { return (C.isZ(b[0][0]) ? 1 : 0) - (C.isZ(a[0][0]) ? 1 : 0); }); var a = C.abs(c);
 return (C.sgn(c) < 0 ? '−' : '') + (C.eq(a, C.ONE) ? '' : a.d === UNO ? fq(a) : '(' + fq(a) + ')') + F.map(function (f) { return solo ? poli(f[0], s) : C.isZ(f[0][0]) && C.eq(f[0][1], C.ONE) ? s + apice(f[1]) : '(' + poli(f[0], s) + ')' + apice(f[1]); }).join('') + (q.length > 1 ? '(' + poli(q, s) + ')' : '');
}
function ev(p, x) { var y = 0, i; for (i = p.length - 1; i >= 0; i--) y = y * x + C.toNum(p[i]); return y; }
function evM(M, x) { return M.map(function (r) { return r.map(function (p) { return ev(p, x); }); }); }
function pneg(p) { return p.map(C.neg); }
/* "3", "−1/2", "0,7": con la virgola se il numero finisce entro tre cifre e non è una frazione semplice */
function dec(x) { if (x.d <= BigInt(4) || BigInt(1000) % x.d !== BigInt(0)) return fq(x); return String(Math.round(C.toNum(x) * 1000) / 1000).replace('.', ',').replace('-', '−'); }
/* equazione di una riga di numeri, con i coefficienti scritti da dec */
function equazione(r, n) {
 var N = G.nomi(n), t = ''; r.slice(0, n).forEach(function (c, j) { if (C.isZ(c)) return; var a = C.abs(c), m = C.sgn(c) < 0, q = dec(a); t += (m ? (t ? ' − ' : '−') : t ? ' + ' : '') + (C.eq(a, C.ONE) ? '' : q.indexOf('/') > 0 ? '(' + q + ')' : q) + N[j]; }); return (t || '0') + ' = ' + dec(r[n]);
}

/* ---------------------------------------------------------------- frazioni di polinomi {n, d}: servono per la formula generale delle soluzioni */
function rf(n, d) { d = d || [C.ONE]; n = K.ptrim(n); if (!n.length) return { n: [], d: [C.ONE] }; var m = K.pgcd(n, d); n = K.pdivmod(n, m).q; d = K.pdivmod(d, m).q; var l = d[d.length - 1]; return { n: n.map(function (x) { return C.div(x, l); }), d: d.map(function (x) { return C.div(x, l); }) }; }
function fsub(a, b) { return rf(K.psub(K.pmul(a.n, b.d), K.pmul(b.n, a.d)), K.pmul(a.d, b.d)); }
function fmul(a, b) { return rf(K.pmul(a.n, b.n), K.pmul(a.d, b.d)); }
function finv(a) { return rf(a.d, a.n); }
function fev(f, x) { return ev(f.n, x) / ev(f.d, x); }
/* riduzione su Q(k): vale per tutti i k tranne le radici dei denominatori. {tipo, x0: [f], base: [[f]], piv, vietati: [Q]} */
function generale(M, n) {
 var A = M.map(function (r) { return r.map(function (p) { return rf(p); }); }), m = A.length, r = 0, c, i, piv = []; function nullo(f) { return !f.n.length; }
 for (c = 0; c < n && r < m; c++) { var p = -1; for (i = r; i < m; i++) if (!nullo(A[i][c]) && (p < 0 || A[i][c].n.length + A[i][c].d.length < A[p][c].n.length + A[p][c].d.length)) p = i; if (p < 0) continue; var z = A[p]; A[p] = A[r]; A[r] = z; var v = finv(A[r][c]); A[r] = A[r].map(function (x) { return fmul(x, v); }); for (i = 0; i < m; i++) if (i !== r && !nullo(A[i][c])) { var f = A[i][c]; A[i] = A[i].map(function (x, j) { return fsub(x, fmul(f, A[r][j])); }); } piv.push(c); r++; }
 if (A.slice(r).some(function (q) { return !nullo(q[n]); })) return { tipo: 'nessuna', x0: null, base: [], piv: piv, vietati: [] };
 var O = rf([]), x0 = seq(n).map(function () { return O; }), lib = seq(n).filter(function (j) { return piv.indexOf(j) < 0; }); piv.forEach(function (j, h) { x0[j] = A[h][n]; });
 var base = lib.map(function (l) { var u = seq(n).map(function () { return O; }); u[l] = rf([C.ONE]); piv.forEach(function (j, h) { u[j] = rf(pneg(A[h][l].n), A[h][l].d); }); return u; }), V = [];
 x0.concat([].concat.apply([], base)).forEach(function (f) { radici(f.d).v.forEach(function (y) { if (!V.some(function (w) { return C.eq(w, y); })) V.push(y); }); }); V.sort(C.cmp);
 return { tipo: base.length ? 'infinite' : 'unica', x0: x0, base: base, piv: piv, vietati: V };
}
/* frazione di polinomi in HTML, con coefficienti interi sopra e sotto: "1/(k + 1)" */
function scriviF(f, s) {
 if (!f.n.length) return '0'; var q = f.n.concat(f.d), m = q.reduce(function (a, x) { return a * x.d / mcd(a, x.d); }, UNO), e = q.reduce(function (a, x) { return mcd(a, x.n * (m / x.d)); }, BigInt(0)), k = C.q(m, e); function per(p) { return p.map(function (x) { return C.mul(x, k); }); }
 function neg1(p) { return p.every(function (x) { return C.sgn(x) <= 0; }); }
 var n = per(f.n), d = per(f.d), neg = false; if (neg1(d) || !neg1(d.map(C.neg)) && !neg1(n) && !neg1(n.map(C.neg)) && C.sgn(d[d.length - 1]) < 0) { n = pneg(n); d = pneg(d); } if (d.length === 1 && C.eq(d[0], C.ONE)) return poli(n, s); if (d.length === 1 && n.length === 1) return fraz(C.div(n[0], d[0]));
 if (neg1(n)) { n = pneg(n); if (neg1(d.map(C.neg))) neg = true; else d = pneg(d); } var giu = fatt(d, s); return B.sopra(poli(n, s), giu, neg, (neg ? 'meno ' : '') + par(poli(n, s)) + ' fratto ' + par(giu));
}
function par(t) { return /[ ]/.test(t) && !/^\([^()]*\)$/.test(t) ? '(' + t + ')' : t; }
function mcd(a, b) { a = a < BigInt(0) ? -a : a; b = b < BigInt(0) ? -b : b; while (b) { var t = a % b; a = b; b = t; } return a; }
function vettoreF(v, s) { return '(' + v.map(function (f) { return scriviF(f, s); }).join(', ') + ')'; }
function scriviGen(q, s) { if (q.tipo === 'nessuna') return 'W = ∅'; if (q.tipo === 'unica') return 'W = {' + vettoreF(q.x0, s) + '}'; var z = q.x0.every(function (f) { return !f.n.length; }); return 'W = ' + (z ? '' : vettoreF(q.x0, s) + ' + ') + q.base.map(function (v, i) { return PAR[i] + vettoreF(v, s); }).join(' + '); }

/* ---------------------------------------------------------------- mosse: {op: 'scambia' | 'scala' | 'dividi' | 'somma', i, j, k: polinomio} */
function applica(M, mv) {
 var A = M.map(function (r) { return r.slice(); }); if (mv.op === 'scambia') { A[mv.i] = M[mv.j]; A[mv.j] = M[mv.i]; return A; }
 A[mv.i] = M[mv.i].map(function (p, c) { return mv.op === 'scala' ? K.pmul(mv.k, p) : mv.op === 'dividi' ? K.pdivmod(p, mv.k).q : K.padd(p, K.pmul(mv.k, M[mv.j][c])); }); return A;
}
/* segno e valore del moltiplicatore davanti a una riga: "−", "2k" (piana: testo semplice, senza frazioni in colonna) */
function molt(p, s, piana) {
 var neg = p.every(function (c) { return C.sgn(c) <= 0; }), q = neg ? pneg(p) : p, uno = q.length === 1 && C.eq(q[0], C.ONE), t = q.filter(function (c) { return !C.isZ(c); }).length > 1 ? '(' + poli(q, s) + ')' : q.length === 1 ? (q[0].d === UNO ? fq(q[0]) : piana ? '(' + fq(q[0]) + ')' : fraz(q[0])) : poli(q, s); return [neg ? '−' : '', uno ? '' : t];
}
function scriviMossa(mv, s, piana) {
 if (mv.op === 'scambia') return R(mv.i) + ' ↔ ' + R(mv.j); if (mv.op === 'dividi') return R(mv.i) + ' ← ' + (piana ? R(mv.i) + ' : (' + poli(mv.k, s) + ')' : B.sopra('1', poli(mv.k, s)) + R(mv.i)); var m = molt(mv.k, s, piana);
 return mv.op === 'scala' ? R(mv.i) + ' ← ' + m[0] + m[1] + R(mv.i) : R(mv.i) + ' ← ' + R(mv.i) + (m[0] ? ' − ' : ' + ') + m[1] + R(mv.j);
}
function etichetta(mv, s) { if (mv.op === 'scambia') return ''; if (mv.op === 'dividi') return ': (' + poli(mv.k, s) + ')'; var m = molt(mv.k, s); return mv.op === 'scala' ? '× ' + m[0] + (m[1] || '1') : m[0] + m[1] + R(mv.j); }
function pivotK(r, n) { for (var c = 0; c < n; c++) if (r[c].length) return c; return -1; }
function matK(M, n, s, riga) { return B.mat(M, { barra: n, cella: function (p) { return poliH(p, s); }, cl: function (i, j) { return (j < n && j === pivotK(M[i], n) ? 'piv' : M[i][j].length ? '' : 'zero') + (riga === i ? ' nuovo' : ''); } }); }

/* ---------------------------------------------------------------- esiti */
function risolvi(M, n) { var s = K.soluzioni(M, n); return s.base ? s : { tipo: 'nessuna', x0: null, base: [] }; }
/* valori di k scritti dallo studente, in qualunque ordine; "nessuno" per l'insieme vuoto */
function leggiValori(t, att) { return K.verificaValori(t, att); }
function leggiPoli(t, att, s) { t = String(t).trim(); if (s === 'λ' || s === 'µ') t = t.replace(/[kl]/gi, s).replace(/μ/g, 'µ'); var p = K.parsePoly(t, s); return p ? { ok: !K.psub(p, att).length } : { msg: 'Scrivi un numero o una formula con ' + s + ': 2, −' + s + ', 1 − ' + s + '.' }; }
/* "nessuna", "una", "infinite" (vanno bene anche 0, 1, ∞) */
function leggiEsito(t, tipo) { t = String(t).trim().toLowerCase(); var r = /^(0|ness|zero|imposs|∅)/.test(t) ? 'nessuna' : /^(1|una|unica|un punto)/.test(t) ? 'unica' : /^(∞|inf|tant)/.test(t) ? 'infinite' : null; return r ? { ok: r === tipo } : { msg: 'Scrivi nessuna, una oppure infinite.' }; }
function quanti(dim, n) { return n < 4 ? K.nomeInsieme(dim, n) : dim > 1 ? dim + ' parametri' : 'un parametro'; }
function nomeEsito(tipo, dim, n) { return TIPO[tipo][1] + (tipo === 'infinite' ? ' (' + quanti(dim, n) + ')' : ''); }
/* k in cui l'esito va guardato a parte: tutti quelli in cui si annulla un pivot o un termine noto di una riga 0 = c */
function unici(V) { var U = []; V.forEach(function (x) { if (!U.some(function (y) { return C.eq(x, y); })) U.push(x); }); return U.sort(C.cmp); }
/* un k qualunque fuori dai casi particolari, comodo da guardare */
function qualunque(vietati) { return [2, 3, -1, 0, 4, -2, 5, -3, 6, 7, -4, 8].map(function (x) { return C.Q(x); }).filter(function (x) { return !vietati.some(function (y) { return C.eq(x, y); }); })[0]; }

/* ---------------------------------------------------------------- ricetta: Gauss sui polinomi, con i casi */
function interi(r) { return r.every(function (p) { return p.every(function (x) { return x.d === UNO; }); }); }
/* riga che fa da pivot nella colonna c: prima un numero di un polinomio, poi il grado più basso; fra i numeri un 1, ma solo se evita delle frazioni */
function scegli(M, r, c) {
 var cand = seq(M.length).filter(function (i) { return i >= r && M[i][c].length; }); if (!cand.length) return -1; var min = Math.min.apply(null, cand.map(function (i) { return M[i][c].length; })), L1 = cand.filter(function (i) { return M[i][c].length === min; }), qui = L1[0];
 function unita(i) { return C.eq(C.abs(M[i][c][0]), C.ONE); } if (min > 1 || unita(qui) || !cand.some(function (i) { return i !== qui && M[i][c].some(function (x) { return C.div(x, M[qui][c][0]).d !== UNO; }); })) return qui;
 var u = L1.filter(function (i) { return unita(i) && (M[i].every(costante) || !M[qui].every(costante)); })[0]; return u === undefined ? qui : u;
}
/* P = {M, n, sym} → [{t, r, mv, prima, M, chiedi, k: valore di k da mostrare (Q) o 'gen', num: la figura e la matrice usano i numeri di questo k, trova: [Q] valori trovati qui, esito: Q o 'gen'}] con .casi = [Q] */
function ricetta(P) {
 var M = P.M, n = P.n, s = P.sym, N = G.nomi(n), m = M.length, E = [], r = 0, c, casi = [], resti = [], piv = [], q = generale(P.M, n);
 function k(x) { return s + ' = ' + fq(x); }
 function fai(mv, t, chiedi) { var M1 = applica(M, mv); E.push({ t: t, r: scriviMossa(mv, s) + (mv.op === 'scambia' ? '' : ' &nbsp;→&nbsp; ' + matK([M1[mv.i]], n, s)), mv: mv, prima: M, M: M1, chiedi: chiedi || null, k: 'gen' }); M = M1; }
 /* i valori che annullano p: la domanda e che cosa se ne conclude */
 function caso(p, t, dopo) {
  var z = radici(p), f = fatt(p, s), scritto = poli(p, s) + (f !== poli(p, s) ? ' = ' + f : ''); casi = unici(casi.concat(z.v)); if (z.resto) resti.push(z.resto);
  E.push({ t: t, r: scritto + ' vale 0 ' + (z.v.length ? 'solo per <b>' + z.v.map(k).join('</b> e <b>') + '</b>' + (z.resto ? ' e nelle radici non razionali' : '') : z.resto ? 'solo nelle radici non razionali' : '<b>mai</b>') + '. ' + dopo(z.v.length), M: M, k: 'gen', trova: z.v, chiedi: z.resto ? null : { forma: 'testo', att: function (x) { return leggiValori(x, z.v); }, sol: z.v.length ? z.v.map(fq).join(', ') : 'nessuno', etichetta: s, esempio: '2, −1', aiuto: 'risolvi ' + (f.indexOf('(') >= 0 ? f : poli(p, s)) + ' = 0.' } });
 }
 for (c = 0; c < n && r < m; c++) {
  var b = scegli(M, r, c), x = N[c], p, i; if (b < 0) continue;
  if (b !== r) fai({ op: 'scambia', i: r, j: b }, 'Colonna ' + x + ': ' + (!M[r][c].length ? R(r) + ' ha 0, non può fare da pivot. Scambia con ' + R(b) + '.' : !costante(M[b][c]) ? 'conviene il pivot più semplice, ' + poli(M[b][c], s) + ': scambia.' : costante(M[r][c]) ? 'in ' + R(b) + ' il pivot è ' + poli(M[b][c], s) + '. Conviene quello: scambia, così non compaiono frazioni.' : 'in ' + R(r) + ' il pivot sarebbe ' + poli(M[r][c], s) + ', in ' + R(b) + ' è un numero. Conviene il numero: scambia, così non devi distinguere casi.'));
  p = M[r][c];
  if (!costante(p)) {
   caso(p, 'Colonna ' + x + ': il pivot di ' + R(r) + ' è ' + poli(p, s) + '. Per quali ' + s + ' vale 0?', function (v) { return v ? 'Lì il pivot sparisce: ' + (v > 1 ? 'sono casi da fare a parte' : 'è un caso da fare a parte') + '. Per tutti gli altri ' + s + ' si va avanti.' : 'È sempre un pivot: si va avanti.'; });
   if (M[r].every(function (y) { return !K.pdivmod(y, p).r.length; })) { fai({ op: 'dividi', i: r, k: p }, 'Ora ' + poli(p, s) + ' ≠ 0: dividi ' + R(r) + ' per ' + poli(p, s) + ', il pivot diventa 1.'); p = M[r][c]; }
  } else if (!C.eq(p[0], C.ONE) && interi(M[r].map(function (y) { return K.pdivmod(y, p).q; })) && M.slice(r + 1).some(function (z) { return !interi([K.pdivmod(z[c], p).q]); })) {
   (function (p) { var al = [C.div(1, p[0])]; fai({ op: 'scala', i: r, k: al }, 'Colonna ' + x + ': porta a 1 il pivot ' + fq(p[0]) + ' di ' + R(r) + ', così spariscono le frazioni. Per quale α va moltiplicata la riga?', { forma: 'testo', att: function (t) { return leggiPoli(t, al, s); }, sol: fq(al[0]), etichetta: 'α', esempio: '1/2', aiuto: 'α·' + B.par(p[0]) + ' deve fare 1.' }); })(p); p = M[r][c];
  }
  for (i = r + 1; i < m; i++) if (M[i][c].length) {
   if (K.pdivmod(M[i][c], p).r.length) { var h = K.pdivmod(p, K.pgcd(p, M[i][c])).q, l = h[h.length - 1]; h = h.map(function (y) { return C.div(y, l); }); fai({ op: 'scala', i: i, k: h }, 'Per non avere frazioni moltiplica ' + R(i) + ' per ' + poli(h, s) + ': puoi, perché qui non è 0.'); }
   (function (a, al, p) { fai({ op: 'somma', i: i, j: r, k: al }, 'Colonna ' + x + ': annulla ' + poli(a, s) + ' di ' + R(i) + ' con il pivot ' + poli(p, s) + ' di ' + R(r) + '. In ' + R(i) + ' ← ' + R(i) + ' + α' + R(r) + ' quanto vale α?', { forma: 'testo', att: function (t) { return leggiPoli(t, al, s); }, sol: poli(al, s), etichetta: 'α', esempio: '1 − ' + s + (s === 'λ' || s === 'µ' ? ' (o 1 − k)' : ''), aiuto: '(' + poli(a, s) + ') + α·(' + poli(p, s) + ') deve fare 0.' }); })(M[i][c], pneg(K.pdivmod(M[i][c], p).q), p);
  }
  piv.push(c); r++;
 }
 var noti = seq(m).filter(function (i) { return i >= r && M[i][n].length; }), falsa = noti.filter(function (i) { return costante(M[i][n]); })[0];
 if (falsa === undefined) noti.forEach(function (i) { caso(M[i][n], R(i) + ' non ha più incognite: dice 0 = ' + poli(M[i][n], s) + '. Per quali ' + s + ' è vera?', function (v) { return (v ? 'Per tutti gli altri ' : 'Per ogni ') + s + ' il sistema è impossibile.'; }); });
 /* caso generale, poi i valori trovati uno per uno nel sistema di partenza */
 var tutti = casi.map(fq).join(', '), gt = q.tipo, dim = gt === 'nessuna' ? 0 : q.base.length;
 function chiedi(tipo, aiuto) { return { forma: 'testo', att: function (t) { return leggiEsito(t, tipo); }, sol: TIPO[tipo][1], etichetta: 'soluzioni', esempio: 'infinite', uguale: false, aiuto: aiuto }; }
 function libere(np, d) { return 'Incognite ' + n + ' − pivot ' + np + ' = <b>' + d + '</b> ' + (d === 1 ? 'variabile libera' : 'variabili libere') + ': '; }
 E.push({ t: tutti ? 'Caso generale, ' + s + ' ≠ ' + tutti + ': quante soluzioni?' : 'Nessun ' + s + ' da fare a parte. Quante soluzioni?', r: (falsa !== undefined ? R(falsa) + ' dice 0 = ' + fq(M[falsa][n][0]) + ', falso per ogni ' + s + ': <b>nessuna soluzione</b>.' : noti.length ? R(noti[0]) + ' dice 0 = ' + poli(M[noti[0]][n], s) + ', falso per questi ' + s + ': <b>nessuna soluzione</b>.' : (tutti ? 'Tutti i pivot sono diversi da 0. ' : '') + libere(piv.length, dim) + '<b>' + nomeEsito(gt, dim, n) + '</b>.<br>' + scriviGen(q, s)), M: M, k: 'gen', esito: 'gen', chiedi: chiedi(gt, 'conta i pivot e guarda se c’è una riga 0 = c.'), w: { W: 1 } });
 casi.forEach(function (x) {
  var Mk = K.sostituisci(P.M, x), S0 = G.scalini(Mk, n), z = risolvi(Mk, n), ct = G.conta(S0, n), dd = z.base.length;
  E.push({ t: 'Caso ' + k(x) + ': rimettilo nel sistema di partenza. Quante soluzioni?', r: B.mat(Mk, { barra: n }) + (C.veq([].concat.apply([], Mk), [].concat.apply([], S0)) ? '' : ' &nbsp;→&nbsp; ' + B.mat(S0, { barra: n, cl: function (i, j) { return j < n && j === G.pivot(S0[i], n) ? 'piv' : C.isZ(S0[i][j]) ? 'zero' : ''; } })) + '<br>' + (ct.male >= 0 ? R(ct.male) + ' dice 0 = ' + fq(S0[ct.male][n]) + ': <b>nessuna soluzione</b>.' : libere(ct.piv.length, dd) + '<b>' + nomeEsito(z.tipo, dd, n) + '</b>.<br>' + G.scriviW(z, n)), M: M, k: x, num: x, esito: x, chiedi: chiedi(z.tipo, 'sostituisci, porta a scalini e conta i pivot.'), w: { W: 1 } });
 });
 E.push({ t: 'Tutti i casi insieme.', r: tabella(P, casi, q) + (resti.length ? '<div class="alg-geo">Restano a parte le radici non razionali di ' + elenco(resti.map(function (p) { return poli(p, s) + ' = 0'; })) + '.</div>' : '') + (P.nota ? '<div>' + P.nota + '</div>' : ''), M: M, k: 'gen', w: { W: 1 } });
 E.casi = casi; E.resti = resti; E.scalini = M; return E;
}
/* tabella dei casi: prima quello generale, poi i valori a parte */
function tabella(P, casi, q) {
 var s = P.sym, n = P.n, righe = [[casi.length ? s + ' ≠ ' + casi.map(fq).join(', ') : 'ogni ' + s, q.tipo, q.base.length, scriviGen(q, s)]]; casi.forEach(function (x) { var z = risolvi(K.sostituisci(P.M, x), n); righe.push([s + ' = ' + fq(x), z.tipo, z.base.length, G.scriviW(z, n)]); });
 return '<div style="overflow-x:auto"><table class="lb-t alg-casi"><thead><tr><th scope="col">' + s + '</th><th scope="col">soluzioni</th><th scope="col">insieme</th></tr></thead><tbody>' + righe.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + segno(r[1]) + ' ' + nomeEsito(r[1], r[2], n) + '</td><td>' + r[3] + '</td></tr>'; }).join('') + '</tbody></table></div>';
}
function segno(tipo) { return '<span class="alg-es" aria-hidden="true" style="color:' + TIPO[tipo][2] + '">' + TIPO[tipo][0] + '</span>'; }
/* come stanno fra loro le rette o i piani di un sistema con i numeri (Mk esatto): una o due frasi */
function posizione(Mk, n) {
 if (n > 3) return ''; var tre = n === 3, F = [], vere = [], cl = [], NUM = ['', 'Il', 'due', 'tre', 'quattro', 'cinque'], z = risolvi(Mk, n);
 Mk.forEach(function (r, i) { if (!r.slice(0, n).every(C.isZ)) vere.push(i); else F.push(R(i) + ' dice 0 = ' + fq(r[n]) + ': ' + (C.isZ(r[n]) ? 'è sempre vera' : 'è sempre falsa')); });
 vere.forEach(function (i) { var d = cl.filter(function (x) { return C.proporzionali(Mk[x[0][0]].slice(0, n), Mk[i].slice(0, n)); })[0]; if (!d) { cl.push([[i]]); return; } var u = d.filter(function (x) { return C.proporzionali(Mk[x[0]], Mk[i]); })[0]; if (u) u.push(i); else d.push([i]); }); // direzioni → gruppi di equazioni uguali
 function tutti() { return (tre ? 'I ' : 'Le ') + NUM[vere.length] + (tre ? ' piani' : ' rette'); } function nomi(a) { return elenco(a.map(R)); } var distinti = cl.reduce(function (a, d) { return a + d.length; }, 0);
 function frasi(d) { d.forEach(function (u) { if (u.length > 1) F.push(nomi(u) + ' sono ' + (tre ? 'lo stesso piano' : 'la stessa retta')); }); if (d.length > 1) F.push(nomi(d.map(function (u) { return u[0]; })) + ' sono ' + (tre ? 'paralleli' : 'parallele') + ' e ' + (tre ? 'distinti' : 'distinte')); }
 if (vere.length === 1) F.push('Resta ' + (tre ? 'un piano solo' : 'una retta sola')); else if (cl.length === 1 && (cl[0].length === 1 || cl[0].length === vere.length)) F.push(tutti() + (cl[0].length === 1 ? ' coincidono' : tre ? ' sono paralleli e distinti' : ' sono parallele e distinte')); else if (vere.length) {
  cl.forEach(frasi); var par1 = cl.some(function (d) { return d.length > 1; }), chi = distinti === vere.length ? tutti() : tre ? 'I piani diversi' : 'Le rette diverse';
  if (z.tipo === 'nessuna' && !F.some(function (f) { return /sempre falsa/.test(f); }) && !par1) F.push(chi + ' si tagliano a due a due, ma non c’è un punto comune a ' + (tre ? 'tutti' : 'tutte')); else if (z.tipo === 'unica') F.push(chi + (distinti > 2 ? (tre ? ' passano tutti per un solo punto' : ' passano tutte per lo stesso punto') : ' si tagliano in un punto')); else if (z.tipo === 'infinite' && tre) F.push(chi + (distinti > 2 ? ' passano tutti per la stessa retta' : ' si tagliano in una retta'));
 }
 return F.join('. ') + (F.length ? '.' : '');
}

/* ---------------------------------------------------------------- figura */
/* soluzioni al valore x (numero): esatte se k è esatto, altrimenti dalla formula generale. Per disegnare i numeri veri diventano frazioni vicine */
function vicino(x) { return C.q(Math.round(x * 1e6), 1000000); }
function solF(q, x) { if (q.tipo === 'nessuna') return { tipo: 'nessuna', x0: null, base: [] }; var p = q.x0.map(function (f) { return fev(f, x); }), b = q.base.map(function (v) { return v.map(function (f) { return fev(f, x); }); }); if (!p.concat([].concat.apply([], b)).every(function (y) { return isFinite(y) && Math.abs(y) < 1e6; })) return { tipo: 'nessuna', x0: null, base: [], via: true }; return { tipo: q.tipo, x0: p.map(vicino), base: b.map(function (v) { return v.map(vicino); }) }; }
/* centro delle lastre: segue le soluzioni quando sono vicine, torna verso l'origine quando scappano */
function centro(s, n, E) { var c = G.centroW(s, n), l = Math.sqrt(c.reduce(function (a, x) { return a + x * x; }, 0)), f = l > 0.5 * E ? Math.pow(0.5 * E / l, 2) : 1; return c.map(function (x) { return x * f; }); }
/* mezzo lato: si devono vedere i casi particolari e i k lì vicino */
function grandezza(P, casi, q) { var V = casi.concat(casi.map(function (x) { return C.add(x, 1); }), [qualunque(casi)]), m = 3; V.forEach(function (x) { m = Math.max(m, Math.min(10, G.grandezza(K.sostituisci(P.M, x), P.n))); }); return S3.semilato(m); }
/* punti toccati dalla soluzione al variare di k: tratti [[punti]] che si interrompono dove la soluzione scappa */
function strada(q, a, b, lim) { var T = [], t = [], i; if (q.tipo !== 'unica') return T; for (i = 0; i <= 400; i++) { var x = a + (b - a) * i / 400, p = q.x0.map(function (f) { return fev(f, x); }); if (p.every(function (y) { return isFinite(y) && Math.abs(y) <= lim; }) && (!t.length || p.every(function (y, j) { return Math.abs(y - t[t.length - 1][j]) < lim / 2; }))) t.push(p); else { if (t.length > 1) T.push(t); t = []; } } if (t.length > 1) T.push(t); return T.filter(function (u) { return u.some(function (p) { return p.some(function (y, j) { return Math.abs(y - u[0][j]) > 1e-6; }); }); }); }

/* ---------------------------------------------------------------- sistemi */
function S(id, gr, nome, testo, k0, altro) { var s = { id: id, gr: gr, nome: nome, testo: testo, k0: k0 }; for (var a in altro || {}) s[a] = altro[a]; return s; }
var S5 = 'Scheda sett. 5, es. 1', CO = 'Costruiti per vedere i casi', MA = 'Esercizi di Maffei 24/25';
var SISTEMI = [
 S('S5.1a', S5, '1a · tre piani per l’origine', 'λ 1 1 | 0\n1 λ 1 | 0\n1 1 λ | 0', 3), S('S5.1b', S5, '1b · in R⁴', '1 1 1 1 | 0\n1 2 0 0 | 0\nλ 0 -1 -1 | 0', 1), S('S5.1c', S5, '1c · tre rette', '1 -2 | 1\n2 -1 | -1\n1 1 | λ', 1),
 S('S5.1d', S5, '1d · con due parametri: λ fissato, si muove µ', function (l) { return '3 -4 0 | 2\n4 1 0 | 9\n' + l + ' µ 0 | 1'; }, 1, { fisso: { nome: 'λ', val: 1, valori: [-2, -1, 0, 1, 2] }, nota: function (l) { return 'Con λ = ' + fq(C.Q(l)) + ' serve µ = ' + fq(C.Q(1 - 2 * l)) + ', cioè <b>2λ + µ = 1</b>: cambia λ e controlla che valga sempre.'; } }),
 S('k22', CO, 'due rette, k nei coefficienti', '1 k | 1\nk 1 | 1', 0), S('kret', CO, 'una retta che gira', '1 2 | 3\n2 k | 6', -2), S('kpar', CO, 'due piani paralleli', '1 1 1 | 1\n2 2 2 | k', -4), S('kpri', CO, 'tre piani a prisma', '1 1 1 | 3\n1 -1 1 | 1\n2 0 2 | k', 0), S('kdop', CO, 'k nei coefficienti e nei termini noti', '1 1 | 2\n1 k^2 | k+1', 0),
 S('M113', MA, 'es. 11.3, parametro c, 4 incognite', '2 -1 1 6 | 13\n1 1 5 3 | c^2+4\n0 1 3 1 | c\n1 0 2 3 | 7', 0)
];
function sistema(id) { return SISTEMI.filter(function (s) { return s.id === id || 'b4-' + s.id === id; })[0]; }
function leggi(s, l) { var f = s.fisso ? (l === undefined ? s.fisso.val : l) : null, p = K.parseSistemaK(s.fisso ? s.testo(f) : s.testo); if (s.nota) p.nota = s.nota(f); return p; }

/* ---------------------------------------------------------------- domande a caso */
var TIPI = [['kvalore', 'quante soluzioni per un k'], ['kgenerico', 'k qualunque'], ['knessuna', 'quando nessuna'], ['kinfinite', 'quando infinite'], ['kpivot', 'quando sparisce un pivot'], ['ktrappola', 'matrice già a scalini']];
function caso(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function uno(a) { return a[Math.floor(Math.random() * a.length)]; }
function domanda(tipo) {
 var e, d = { tipo: tipo }, OPZ = ['nessuna', 'una sola', 'infinite'], I = { nessuna: 0, unica: 1, infinite: 2 }, P, r, i;
 if (tipo === 'ktrappola') { // [numero, ... ; 0, p(k) | q(k)]: p si annulla in due valori, q in uno dei due, in tutti e due o in nessuno
  var a = caso(-3, 3), b; do b = caso(-3, 3); while (b === a); var p = K.pmul([C.Q(-a), C.ONE], [C.Q(-b), C.ONE]), z = uno([0, 1, 1, 2]), q = z === 0 ? [C.Q(uno([-2, -1, 1, 2, 3]))] : z === 1 ? [C.Q(-a), C.ONE] : K.pmul(p, [C.Q(uno([1, 2]))]), k0 = Math.random() < 0.8 ? uno([a, b]) : caso(-4, 4); if (Math.random() < 0.3) p = pneg(p);
  P = { M: [[[C.Q(uno([1, 1, 2]))], K.ptrim([C.Q(caso(-3, 3))]), K.ptrim([C.Q(caso(-4, 4))])], [[], p, q]], n: 2, sym: 'k' }; e = risolvi(K.sostituisci(P.M, C.Q(k0)), 2); d.P = P; d.k0 = C.Q(k0); d.tool = 'kesito'; d.opz = OPZ; d.ok = I[e.tipo];
  d.testo = 'La matrice è già a scalini. Quante soluzioni ha il sistema per k = ' + fq(d.k0) + '?'; var pv = K.peval(p, k0), qv = K.peval(q, k0);
  d.spiega = 'Per k = ' + fq(d.k0) + ' l’ultima riga diventa ' + B.mat([[C.ZERO, pv, qv]], { barra: 2 }) + ': ' + (C.isZ(pv) ? (C.isZ(qv) ? 'dice 0 = 0. Resta un pivot solo e y è libera.' : 'dice 0 = ' + fq(qv) + ', impossibile. Il pivot che sparisce non basta per avere infinite soluzioni: va guardato anche il termine noto.') : 'il pivot c’è, quindi la soluzione è una sola.'); return d;
 }
 if (tipo === 'kpivot') { do { r = K.genSistemaK(); P = r; e = ricetta({ M: r.M, n: r.n, sym: 'k' }); var R2 = unici([].concat.apply([], e.scalini.map(function (y) { var c = pivotK(y, r.n); return c < 0 ? [] : radici(y[c]).v; }))); } while (e.some(function (y) { return y.mv && y.mv.op === 'dividi'; }) || !R2.length || e.scalini.some(function (y) { var c = pivotK(y, r.n); return c >= 0 && radici(y[c]).resto; })); d.P = { M: e.scalini, n: r.n, sym: 'k' }; d.tool = 'kvalori'; d.testo = 'La matrice è già a scalini. Per quali k si annulla almeno un pivot? Scrivili tutti.'; d.forma = 'testo'; d.att = function (t) { return leggiValori(t, R2); }; d.vera = R2; d.sol = 'k = ' + R2.map(fq).join(', '); d.etichetta = 'k'; d.esempio = '2, −1'; d.k0 = qualunque(R2);
  d.spiega = e.scalini.map(function (y, j) { var c = pivotK(y, r.n); return c < 0 ? '' : 'pivot di ' + R(j) + ': ' + (costante(y[c]) ? fq(y[c][0]) + ', mai 0' : fatt(y[c], 'k') + ', vale 0 per k = ' + radici(y[c]).v.map(fq).join(', ')); }).filter(Boolean).join('<br>') + '.'; return d; }
 do e = K.genParametro(tipo); while (!e); d.P = P = { M: e.M, n: e.n, sym: 'k' }; d.tool = e.tool; r = ricetta(P); var an = K.analizzaK(P.M, P.n), piu = tabella(P, r.casi, generale(P.M, P.n));
 if (tipo === 'kvalore') { d.k0 = e.k0; d.testo = 'Quante soluzioni ha il sistema per k = ' + fq(e.k0) + '?'; d.opz = OPZ; d.ok = I[K.esitoIn(P.M, P.n, e.k0).tipo]; }
 if (tipo === 'kgenerico') { d.testo = 'Quante soluzioni ha il sistema per quasi tutti i k, cioè per tutti tranne qualche valore?'; d.opz = OPZ; d.ok = I[an.gen.tipo]; }
 if (tipo === 'knessuna' || tipo === 'kinfinite') { d.testo = 'Per quali k il sistema ' + (tipo === 'knessuna' ? 'non ha soluzioni' : 'ha infinite soluzioni') + '? Scrivili tutti.'; d.forma = 'testo'; d.vera = e.att; d.att = function (t) { return leggiValori(t, e.att); }; d.sol = 'k = ' + e.att.map(fq).join(', '); d.etichetta = 'k'; d.esempio = '2, −1'; }
 if (!d.k0) d.k0 = qualunque(r.casi); i = r.filter(function (y) { return y.mv; }).length; d.spiega = (i ? 'Con ' + (i === 1 ? 'una mossa' : i + ' mosse') + ' di Gauss: ' : 'È già a scalini: ') + matK(r.scalini, P.n, 'k') + piu; return d;
}

/* ---------------------------------------------------------------- sfide: riuscita(st) guarda k (Q) e il sistema; vai = {k} o {h} che porta alla soluzione */
function esitoK(s) { return risolvi(K.sostituisci(s.P.M, s.k), s.P.n); }
var SFIDE = [
 { nome: 'Rette parallele', testo: 'Porta k dove il sistema <b>non ha soluzioni</b>.', tool: 'kvalori', sis: '1 k | 1\nk 1 | 1', k0: 0, vai: { k: -1 }, aiuto: 'Le due rette devono essere parallele ma distinte: guarda i rapporti fra i coefficienti di x e di y.', spiega: 'Per k = −1 sono x − y = 1 e −x + y = 1: stessi coefficienti a meno del segno, termini noti incompatibili. Per k = 1, invece, coincidono.', prova: function (s) { return [esitoK(s).tipo === 'nessuna', 'Le due rette hanno ancora punti in comune.']; } },
 { nome: 'La stessa retta', testo: 'Porta k dove le soluzioni sono <b>infinite</b>.', tool: 'kvalori', sis: '1 2 | 3\n2 k | 6', k0: -2, vai: { k: 4 }, aiuto: 'La seconda equazione deve essere il doppio della prima.', spiega: '2·(x + 2y) = 2·3 è 2x + 4y = 6: serve k = 4.', prova: function (s) { return [esitoK(s).tipo === 'infinite', 'Le due rette si tagliano ancora in un punto solo.']; } },
 { nome: 'Un piano intero', testo: 'Porta λ dove le soluzioni riempiono <b>un piano</b>.', tool: 'kesito', sis: 'λ 1 1 | 0\n1 λ 1 | 0\n1 1 λ | 0', k0: 3, vai: { k: 1 }, aiuto: 'Le tre equazioni devono diventare la stessa.', spiega: 'Per λ = 1 sono tutte x + y + z = 0. Per λ = −2 le soluzioni sono solo una retta.', prova: function (s) { return [esitoK(s).base.length === 2, 'Le soluzioni non sono ancora un piano.']; } },
 { nome: 'Il punto giusto', testo: 'Porta k dove la soluzione è <b>(2, 2)</b>.', tool: 'kesito', sis: '1 k | 1\nk 1 | 1', k0: 0, vai: { k: '-1/2' }, aiuto: 'Metti x = 2 e y = 2 nella prima equazione e ricava k.', spiega: '2 + 2k = 1 dà k = −1/2, e la seconda equazione dice la stessa cosa.', prova: function (s) { var z = esitoK(s); return [z.tipo === 'unica' && C.veq(z.x0, C.V([2, 2])), z.tipo === 'unica' ? 'Ora la soluzione è ' + B.fv(z.x0) + '.' : 'Qui non c’è una soluzione sola.']; } },
 { nome: 'Impossibile solo in 3', testo: 'In R_2 il coefficiente di y è k + h. Scegli h perché il sistema sia impossibile <b>proprio per k = 3</b>.', tool: 'kvalori', h: 0, sis: function (h) { return '1 2 | 1\n2 k+(' + h + ') | 5'; }, k0: 3, vai: { h: 1 }, aiuto: 'Con k = 3 la seconda riga deve avere i coefficienti doppi della prima: 2 e 4.', spiega: 'k + h = 4 con k = 3 dà h = 1. I termini noti 1 e 5 non sono uno il doppio dell’altro, quindi le rette sono parallele e distinte.', prova: function (s) { return [risolvi(K.sostituisci(s.P.M, C.Q(3)), 2).tipo === 'nessuna', 'Per k = 3 le rette si tagliano.']; } },
 { nome: 'Salva il caso k = −1', testo: 'Per k = −1 il sistema è impossibile. Cambia h, il termine noto di R_2, in modo che lì abbia <b>infinite soluzioni</b>.', tool: 'kesito', h: 1, sis: function (h) { return '1 k | 1\nk 1 | ' + h; }, k0: -1, vai: { h: -1 }, aiuto: 'Per k = −1 i coefficienti della seconda riga sono gli opposti della prima: e il termine noto?', spiega: 'Con h = −1 la seconda equazione è −x + y = −1, cioè la prima cambiata di segno.', prova: function (s) { return [risolvi(K.sostituisci(s.P.M, C.Q(-1)), 2).tipo === 'infinite', 'Per k = −1 le due rette sono ancora parallele e distinte.']; } }
];
function sistemaSfida(s, h) { return K.parseSistemaK(typeof s.sis === 'function' ? s.sis(String(h)) : s.sis); }

/* ================================================================ interfaccia */
var CSS = '.alg-alto{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0 30px;margin:0 0 6px}.alg-alto .alg-pal{margin:0;flex:0 1 auto;min-width:0}.alg-esi{margin:0;flex:0 1 310px;min-height:4.6em;line-height:1.45;display:flex;flex-direction:column;justify-content:center}.alg-esi b{color:var(--tx)}.alg-esi .pos{color:var(--mu);font-size:.95rem}.alg-es{display:inline-grid;place-items:center;min-width:1.2em;font-weight:700}.lb table.alg-casi th,.lb table.alg-casi td{text-align:left}.alg-casi th[scope=row]{white-space:nowrap}.alg-figk{display:flex;flex-direction:column}.alg-figk>.alg-leg{order:3}.alg-figk>.alg-cmk{order:2}' +
 '.alg-k{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:2px 12px;align-items:start;margin:2px 0 0}.alg-k .cor{position:relative;padding-top:5px}.alg-k .alg-ca{margin:3px 0}.alg-k .alg-ca input{width:72px}.alg-k .alg-ca .r{flex-wrap:nowrap}.alg-k .ply{margin-top:3px}' +
 '.alg-fas{position:relative;height:42px;margin:0 10px}.alg-fas .li{position:absolute;left:0;right:0;top:10px;height:4px;border-radius:2px;background:var(--bd2)}.alg-fas .tk{position:absolute;top:23px;transform:translateX(-50%);font-size:.85rem;color:var(--mu);font-variant-numeric:tabular-nums}.alg-fas .tk::before{content:"";position:absolute;left:50%;top:-8px;height:6px;border-left:1.5px solid var(--mu)}.alg-fas .sp{position:absolute;top:0;width:24px;height:24px;margin-left:-12px;border-radius:50%;border:2.5px solid;background:#101836;display:grid;place-items:center;font-size:.95rem;font-weight:700;box-sizing:border-box;z-index:1}' +
 '.alg-chi{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:4px 0 0}.alg-gr{display:grid;gap:4px;justify-content:start}.alg-mn3{display:flex;flex-wrap:wrap;gap:0 16px}.alg-mn3 .lb-campo{flex:none}.alg-mn3 .lb-campo label{max-width:none}.alg-gr input{width:74px;padding:5px 4px;min-height:36px;text-align:center;font-size:1rem}' +
 '@media(max-width:700px){.alg-k{grid-template-columns:minmax(0,1fr) auto;gap:2px 8px}.alg-k .cor{grid-column:1/-1;grid-row:2}.alg-fas{margin:0 13px}.alg-gr input{width:60px;min-height:44px}.alg-esi{flex:1 1 100%;min-height:3em;text-align:center}}';
function stile() { var D = g.document; if (D && !D.getElementById('algparcss')) { var s = D.createElement('style'); s.id = 'algparcss'; s.textContent = CSS; D.head.appendChild(s); } }

function mount(el, esito, dati) {
 B.stile(); G.stile(); stile(); var P2 = g.AlgPiano, h = L.h;
 var st = { P: null, M: null, n: 3, s: 'k', ids: [], modo: 'esplora', es: 'S5.1a', fisso: {}, k: C.Q(3), x: 3, k0: C.Q(3), spec: [], casi: [], q: null, num: null, usati: [], visti: [], gen: false, w: {}, d: null, sf: null, h: null, vinta: false, anim: null, strada: false, da: -5, a: 5 }, ric = [], quiz, sfide, tav, CK = null, corsa = null, giro = null, attesa = 0;
 var b = L.banco(el, { intro: 'Muovi il parametro e guarda rette e piani spostarsi: quante soluzioni ci sono cambia solo in pochi valori, e Gauss dice quali.', modi: ['esplora', 'Guidato', 'prevedi', 'sfida'], modo: 'esplora', onModo: modo });
 var palco = h('div', { class: 'alg-pal' }), fig = h('div', { class: 'alg-figk' }), vuoto = h('p', { class: 'alg-vuoto' }), dice = h('p', { class: 'alg-esi' }), sotto = h('div', { class: 'alg-cmk' }), alto = h('div', { class: 'alg-alto' }, [palco, dice]); b.sx.appendChild(alto); b.sx.appendChild(fig);
 var posto = h('div', { style: 'display:contents' }), info = h('div'), casiT = h('div'); b.sotto.appendChild(posto);

 /* ----- figura: spazio con 3 incognite, piano con 2, niente con 4 ----- */
 function riserva() { return 66 + (alto.offsetHeight || 180) + (sotto.offsetHeight || 125); }
 var S = { 3: S3.vista(scena('I piani del sistema con parametro', 'parametro_3d', 3)), 2: P2.vista(scena('Le rette del sistema con parametro', 'parametro_2d', 2)) };
 function scena(nome, file, n) { function se(f, no) { return function () { return st.n === n ? f() : no; }; } return { nome: nome, file: file, E: 5, oggetti: se(oggetti, []), descrivi: se(descrivi, ''), legenda: se(legenda, []), riserva: riserva, quota: 0.36 }; }
 [S[3].el, S[2].el, vuoto, sotto].forEach(function (e) { fig.appendChild(e); });
 function ora() { return S[st.n]; }
 function coperta() { return st.modo === 'prevedi' && !(st.d && st.d.chiusa); }
 /* la matrice trasformata vale solo se le mosse fatte si potevano fare per questo k; se no si guarda il sistema di partenza */
 function valida() { return st.usati.every(function (p) { return st.k ? !C.isZ(K.peval(p, st.k)) : Math.abs(ev(p, st.x)) > 1e-9; }); }
 function righe() {
  var si = valida(), A = si ? st.anim : null, F = evM(A ? A.da : si ? st.M : st.P.M, st.x); if (A && A.mv.op === 'somma') { var k = ev(A.mv.k, st.x) * A.f; F[A.mv.i] = F[A.mv.i].map(function (x, c) { return x + k * F[A.mv.j][c]; }); } return { F: F, ids: A ? A.ids : si ? st.ids : seq(F.length) };
 }
 /* soluzioni per il k di adesso: esatte quando k è fermo */
 var memo = {}; function ade() { if (memo.P === st.P && memo.x === st.x && memo.k === st.k) return memo; var Mk = st.k ? K.sostituisci(st.P.M, st.k) : null; memo = { P: st.P, x: st.x, k: st.k, Mk: Mk, z: Mk ? risolvi(Mk, st.n) : solF(st.q, st.x) }; return memo; }
 function mostraW() { return coperta() ? {} : st.modo === 'Guidato' ? st.w : st.modo === 'sfida' && !st.vinta ? {} : { W: 1 }; }
 function oggetti() {
  if (coperta() || !st.P) return []; var q = righe(), z = ade().z, E = ora().E, w = mostraW(), O = G.figura({ righe: q.F, ids: q.ids, n: st.n, E: E, c: centro(z, st.n, E), s: z, w: w, nomeP: st.k ? undefined : '(' + (z.x0 || []).map(function (x) { return String(Math.round(C.toNum(x) * 100) / 100).replace('.', ',').replace('-', '−'); }).join('; ') + ')' });
  cammino().forEach(function (t, i) { O.push({ t: 'linea', v: t, c: ROSA, sp: 2.6, s: i ? '' : 'strada' }); }); return O;
 }
 function cammino() { return st.strada && st.modo === 'esplora' ? strada(st.q, st.da, st.a, ora().E * 1.6) : []; }
 function legenda() { if (coperta() || !st.P) return []; var q = righe(), R0 = !ora().S.stretta ? [] : q.F.map(function (r, i) { return r.slice(0, st.n).every(function (x) { return Math.abs(x) < 1e-9; }) ? null : [G.RIGA[q.ids[i]], st.n === 3 ? 'piano' : 'retta', R(i) + ': ' + eqV(r)]; }), z = ade().z; if (mostraW().W && z.tipo !== 'nessuna' && st.k) R0.push([BIANCO, z.base.length === 0 ? 'punto' : z.base.length === 1 ? 'retta' : 'piano', G.scriviW(z, st.n)]); if (cammino().length) R0.push([ROSA, 'linea', 'strada della soluzione al variare di ' + st.s]); return R0; }
 function eqV(r) { return equazione(r.map(function (x) { return C.q(Math.round(x * 1000), 1000); }), st.n); }
 function descrivi() { if (coperta()) return 'figura coperta fino alla risposta.'; if (!st.P) return ''; var q = righe(), z = ade().z; return st.s + ' = ' + scritto() + '. ' + q.F.map(function (r, i) { return 'R' + (i + 1) + ': ' + eqV(r); }).join('; ') + (mostraW().W ? '; ' + nomeEsito(z.tipo, z.base.length, st.n) : '') + '.'; }

 /* ----- la matrice ----- */
 function classe(i, j) {
  var r = st.M[i], p = pivotK(r, st.n), c = r[j].length > 1 ? 'par' : '', aperta = st.modo === 'Guidato' || st.modo === 'prevedi' && st.d && st.d.chiusa; if (!aperta) return c; if (p < 0) return (!r[st.n].length ? 'spento' : costante(r[st.n]) ? 'male' : 'nuovo') + ' ' + c;
  return c + (j === p ? ' piv' : j < p ? ' zi' : j < st.n && !r[j].length ? ' spento' : '');
 }
 function colori() { return st.ids.map(function (k) { return G.RIGA[k]; }); }
 function accanto(i) { return coperta() || !valida() || st.anim && !valida() ? '' : eqV(evM([st.M[i]], st.x)[0]); }
 function tavolo() {
  if (tav && tav.n === st.n && tav.s === st.s) { tav.metti(st.M, { colori: colori() }); return; } palco.innerHTML = '';
  tav = g.AlgRighe.tavola({ M: st.M, barra: st.n, nomi: G.nomi(st.n), colori: colori(), scrivi: function (p) { return poliH(p, st.s); }, leggi: function (p) { return poli(p, st.s); }, classe: classe, eq: accanto, clic: null, sposta: null, aria: 'Matrice completa con il parametro ' + st.s }); tav.n = st.n; tav.s = st.s; palco.appendChild(tav.el);
 }
 function fai(mv, fine) {
  tav.finisci(); var da = st.M, idsA = st.ids.slice(), ids = idsA.slice(), M1 = applica(da, mv), s = st.s; if (mv.op === 'scambia') { ids[mv.i] = idsA[mv.j]; ids[mv.j] = idsA[mv.i]; }
  st.anim = { mv: mv, da: da, ids: idsA, f: 0 }; st.M = M1; st.ids = ids;
  tav.mossa({ op: mv.op === 'dividi' ? 'scala' : mv.op, i: mv.i, j: mv.j }, M1, { nome: etichetta(mv, s), multiplo: mv.op === 'somma' ? da[mv.j].map(function (p) { return K.pmul(mv.k, p); }) : null, cambia: { colori: colori() }, su: function (f) { if (st.anim) st.anim.f = f; ridisegna(); }, fine: function () { st.anim = null; aggiorna(); if (fine) fine(); } });
  if (L.annuncia) L.annuncia(scriviMossa(mv, s, true).replace(/_/g, '') + '. Riga ' + (mv.i + 1) + ': ' + M1[mv.i].slice(0, st.n).map(function (p) { return poli(p, s); }).join(', ') + ', termine noto ' + poli(M1[mv.i][st.n], s));
 }

 /* ----- il parametro: valore esatto, cursore, fascia dei casi ----- */
 function scritto() { return st.k ? dec(st.k) : String(Math.round(st.x * 100) / 100).replace('.', ',').replace('-', '−'); }
 /* i casi che si possono già far vedere: [{k, tipo, dim}] (tipo null = trovato ma non ancora studiato) e quello generale */
 function noti() {
  if (coperta() || st.modo === 'sfida' && !st.vinta) return { spec: [], gen: null }; if (st.modo !== 'Guidato') return { spec: st.spec, gen: { tipo: st.q.tipo, dim: st.q.base.length } };
  return { spec: st.visti.map(function (v) { var z = v.fatto ? risolvi(K.sostituisci(st.P.M, v.k), st.n) : null; return { k: v.k, tipo: z ? z.tipo : null, dim: z ? z.base.length : 0 }; }), gen: st.gen ? { tipo: st.q.tipo, dim: st.q.base.length } : null };
 }
 function comando() {
  sotto.innerHTML = ''; CK = null; if (coperta()) return; var s = st.s, r = h('input', { type: 'range', min: st.da, max: st.a, step: st.a - st.da > 40 ? 0.5 : 0.1, 'aria-label': 'parametro ' + s }), er = h('p', { class: 'er' }), t = h('input', { type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'valore di ' + s + ', anche frazione' }), fas = h('div', { class: 'alg-fas', 'aria-hidden': 'true' }), chi = h('div', { class: 'alg-chi', role: 'group', 'aria-label': 'Casi' }), libero = st.modo !== 'sfida', bV = libero ? L.pulsante('', scorri, { classe: 'ply' }) : null;
  r.oninput = function () { ferma(); var x = C.q(Math.round(r.value * 10), 10), v = noti().spec.filter(function (c) { return Math.abs(C.toNum(c.k) - r.value) < 0.051; })[0]; er.textContent = ''; metti(v ? v.k : x, 'cursore'); };
  t.oninput = function () { var x = C.parseQ(t.value), va = x && B.corto(x); if (va) { ferma(); t.removeAttribute('aria-invalid'); er.textContent = ''; metti(x, 'campo'); } else t.setAttribute('aria-invalid', 'true'); };
  t.onchange = function () { if (t.getAttribute('aria-invalid')) { er.textContent = 'Scrivi un numero, anche frazione: −3/4.'; } t.removeAttribute('aria-invalid'); t.value = scritto(); };
  t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (!d) return; e.preventDefault(); ferma(); metti(C.add(st.k || C.Q(Math.round(st.x)), C.Q(d))); });
  sotto.appendChild(h('div', { class: 'alg-k' }, [h('div', { class: 'alg-ca' }, [h('div', { class: 'r' }, [h('span', { class: 'nm', style: 'color:' + ROSA + ';min-width:0', text: s + ' =' }), t]), er]), h('div', { class: 'cor' }, [r, fas]), bV])); sotto.appendChild(chi);
  function pos(x) { return (100 * (x - st.da) / (st.a - st.da)) + '%'; }
  function fascia() {
   var N = noti(), i, p = st.a - st.da > 40 ? 10 : st.a - st.da > 16 ? 2 : 1; fas.innerHTML = ''; fas.appendChild(h('span', { class: 'li', style: N.gen ? 'background:' + TIPO[N.gen.tipo][2] : null })); for (i = Math.ceil(st.da / p) * p; i <= st.a; i += p) fas.appendChild(h('span', { class: 'tk', style: 'left:' + pos(i), text: String(i).replace('-', '−') }));
   N.spec.forEach(function (c) { var x = C.toNum(c.k); if (x < st.da || x > st.a) return; fas.appendChild(h('span', { class: 'sp', style: 'left:' + pos(x) + ';border-color:' + (c.tipo ? TIPO[c.tipo][2] : BIANCO) + ';color:' + (c.tipo ? TIPO[c.tipo][2] : BIANCO), text: c.tipo ? TIPO[c.tipo][0] : '?' })); });
   chi.innerHTML = ''; CK.chip = []; function chip(k, testo, vai) { var e = h('button', { type: 'button', class: 'lb-b', html: testo, onclick: vai }); chi.appendChild(e); CK.chip.push([k, e]); } function di(c) { return c.tipo === 'infinite' ? quanti(c.dim, st.n) : TIPO[c.tipo][1]; }
   if (N.gen && (N.spec.length || st.casi.length)) chip(null, 'altri ' + s + ': ' + segno(N.gen.tipo) + ' ' + di(N.gen), function () { vai(altro()); }); N.spec.forEach(function (c) { chip(c.k, s + ' = ' + fq(c.k) + ': ' + (c.tipo ? segno(c.tipo) + ' ' + di(c) : 'da studiare'), function () { vai(c.k); }); }); chi.style.display = CK.chip.length ? '' : 'none';
  }
  CK = { chip: [], fascia: fascia, aggiorna: function () {
   if (st.x < st.da - 1e-9 || st.x > st.a + 1e-9) { st.da = Math.min(st.da, Math.floor(st.x) - 1); st.a = Math.max(st.a, Math.ceil(st.x) + 1); r.min = st.da; r.max = st.a; fascia(); }
   r.value = st.x; r.style.setProperty('--p', (100 * (st.x - st.da) / (st.a - st.da)) + '%'); var N = noti(), z = st.k && (N.gen || N.spec.length) ? ade().z : null; r.setAttribute('aria-valuetext', scritto() + (z && st.modo !== 'Guidato' ? ', ' + nomeEsito(z.tipo, z.base.length, st.n) : '')); if (g.document.activeElement !== t) t.value = scritto();
   CK.chip.forEach(function (c) { var su = st.k && (c[0] ? C.eq(c[0], st.k) : !st.casi.some(function (y) { return C.eq(y, st.k); })); c[1].classList.toggle('on', !!su); c[1].setAttribute('aria-pressed', String(!!su)); }); if (bV) bV.textContent = giro ? '⏸ Ferma' : '▶ Fai scorrere ' + s;
  } }; fascia(); CK.aggiorna();
 }
 function altro() { return st.k0 && !st.casi.some(function (y) { return C.eq(y, st.k0); }) ? st.k0 : qualunque(st.casi); }
 function metti(k) { st.k = k; st.x = C.toNum(k); parametro(); }
 function parametro() { if (CK) CK.aggiorna(); if (tav && !tav.viva()) tav.scritte(); parole(); if (st.k) soluzioni(); ridisegna(); }
 function ferma() { if (attesa) { clearTimeout(attesa); attesa = 0; } var c = corsa; corsa = null; if (giro) { giro = null; if (CK) CK.aggiorna(); } if (c && c.viva()) { c.via = true; c.finisci(); } }
 /* porta k a un altro valore passando per quelli in mezzo */
 function vai(k, dur, fine) {
  if (!giro) ferma(); var a = st.x, d = C.toNum(k) - a, io; if (Math.abs(d) < 1e-9) { metti(k); if (fine) fine(); return; }
  io = corsa = g.AlgRighe.corri(dur || Math.min(2.4, 0.7 + Math.abs(d) * 0.28), function (f) { if (io && io.via) return; st.k = null; st.x = a + d * f * f * (3 - 2 * f); parametro(); }, function () { var via = io && io.via; if (corsa === io) corsa = null; if (via) { metti(C.q(Math.round(st.x * 10), 10)); return; } metti(k); if (!giro && L.annuncia) L.annuncia(dice.textContent); if (fine) fine(); });
 }
 /* da dove si è fino in fondo, con una sosta su ogni valore speciale */
 function scorri() {
  if (giro) { ferma(); return; } ferma(); if (st.x >= st.a - 1e-6) metti(C.Q(st.da)); giro = noti().spec.map(function (c) { return c.k; }).filter(function (k) { return C.toNum(k) > st.x + 1e-9 && C.toNum(k) < st.a; }).concat([C.Q(st.a)]);
  function avanti() { attesa = 0; if (!giro) return; if (!giro.length) { giro = null; CK.aggiorna(); return; } var k = giro.shift(), d = C.toNum(k) - st.x; vai(k, Math.max(0.6, d * 0.8), function () { if (giro) attesa = setTimeout(avanti, giro.length ? 1500 : 0); }); } avanti(); if (CK) CK.aggiorna();
 }

 /* ----- le parole sotto la figura ----- */
 function parole() {
  if (coperta()) { dice.innerHTML = ''; dice.style.display = 'none'; return; } dice.style.display = ''; var a = ade(), t = '<b>' + st.s + (st.k ? ' = ' : ' ≈ ') + scritto() + '</b>', sa = mostraW().W && (st.modo !== 'Guidato' || saputo()), pos = st.k && sa ? posizione(a.Mk, st.n) : '';
  if (sa) t += ': ' + segno(a.z.tipo) + ' ' + nomeEsito(a.z.tipo, a.z.base.length, st.n); if (st.k && !valida()) pos = 'Per ' + st.s + ' = ' + fq(st.k) + ' una delle mosse fatte non è permessa (si divide per 0): qui si vede il sistema di partenza.'; else if (sa && a.z.tipo === 'unica' && st.n < 4 && G.centroW(a.z, st.n).some(function (x) { return Math.abs(x) > ora().E * 1.02; })) pos = 'La soluzione è fuori dalla figura: ' + (st.k ? B.fv(a.z.x0) : 'si allontana') + '.';
  dice.innerHTML = '<span>' + t + '</span><span class="pos">' + pos + '</span>';
 }
 /* nel guidato l'esito di un k si dice solo dopo averlo trovato */
 function saputo() { if (!st.k) return st.gen; var v = st.visti.filter(function (y) { return C.eq(y.k, st.k); })[0]; return v ? v.fatto : st.gen; }
 function soluzioni() {
  if (st.modo !== 'esplora') return; var a = ade(), z = a.z, n = st.n, s = st.s, D = [['per ' + s + ' = ' + scritto(), G.scriviW(z, n)]]; if (st.q.tipo !== 'nessuna') D.push([st.casi.length ? 'per gli altri ' + s : 'per ogni ' + s, scriviGen(st.q, s)]); info.innerHTML = B.dati(D);
  if (st.q.tipo === 'unica' && n < 4 && strada(st.q, st.da, st.a, 50).length) info.appendChild(L.interruttore({ nome: 'Strada della soluzione quando ' + s + ' cambia', val: st.strada, onch: function (v) { st.strada = v; ridisegna(); } }).el);
 }

 /* ----- il sistema ----- */
 function carica(P, k0) {
  ferma(); if (tav) tav.finisci(); st.P = P; st.M = P.M; st.n = P.n; st.s = P.sym; st.ids = seq(P.M.length); st.num = null; st.usati = []; st.visti = []; st.gen = false; st.w = {}; st.anim = null; st.q = generale(P.M, P.n); st.an = K.analizzaK(P.M, P.n); st.spec = st.an.speciali; st.casi = st.spec.map(function (c) { return c.k; });
  st.k0 = k0 || qualunque(st.casi); var X = st.casi.concat([st.k0]).map(C.toNum), a = Math.floor(Math.min.apply(null, X)) - 3, z = Math.ceil(Math.max.apply(null, X)) + 3; while (z - a < 9) { a--; if (z - a < 9) z++; } st.da = a; st.a = z; st.k = st.k0; st.x = C.toNum(st.k); tavolo();
 }
 var menuS = null, mio = null; // mio = ultimo sistema scritto a mano (o arrivato da una domanda)
 function scegliSistema() {
  var T = []; SISTEMI.forEach(function (x) { var a = T.filter(function (y) { return y.gruppo === x.gr; })[0]; if (!a) T.push(a = { gruppo: x.gr, opzioni: [] }); a.opzioni.push([x.id, x.nome]); }); menuS = L.menu({ nome: 'Sistema', opzioni: T.concat([['mio', 'con i miei numeri']]), val: st.es, onch: function (v) { apri(v); } }); return menuS.el;
 }
 function apri(id, P) { var s = P ? null : sistema(id); st.es = s ? s.id : 'mio'; if (!s) mio = P || mio || st.P; if (!s && !P) P = mio; carica(P || leggi(s, st.fisso[s.id]), s ? C.Q(s.k0) : null); pannello(); tutto(); inquadra(); }
 function fisso() { var s = sistema(st.es); if (!s || !s.fisso) return null; var v = st.fisso[s.id] === undefined ? s.fisso.val : st.fisso[s.id]; return h('div', {}, [L.scelta({ nome: 'Valore fissato di ' + s.fisso.nome, opzioni: s.fisso.valori.map(function (x) { return [x, fq(C.Q(x))]; }), val: v, onch: function (x) { st.fisso[s.id] = +x; var k = st.k0; carica(leggi(s, +x), k); if (st.modo === 'Guidato') passi(); tutto(); inquadra(); } }).el, h('p', { class: 'lb-nt', html: s.nota(v), style: 'margin:2px 0 0' })]); }
 /* caselle con polinomi nel parametro */
 function editore() {
  var box = h('div'), P = st.P, m = P.M.length, n = P.n, s = P.sym, er = h('p', { class: 'fbk no', style: 'margin:4px 0 0', 'data-annuncia': '' }), T = [], gr = h('div', { class: 'alg-gr', role: 'group', 'aria-label': 'Sistema con parametro', style: 'grid-template-columns:repeat(' + (n + 1) + ',auto)' });
  function nuovo(M, n1, s1) { apri('mio', { M: M, n: n1, sym: s1 }); } function cambia(m1, n1) { nuovo(seq(m1).map(function (i) { return seq(n1 + 1).map(function (j) { var r = P.M[i]; return r ? (j === n1 ? r[n] : j < n ? r[j] : []) : []; }); }), n1, s); }
  function leggiC(t) { t = t.replace(/μ/g, 'µ'); if (s !== 'k') t = t.replace(/k/gi, s); var p = K.parsePoly(t.toLowerCase(), s); return p && p.length < 4 && p.every(B.corto) ? p : null; }
  G.nomi(n).concat(['=']).forEach(function (x) { gr.appendChild(h('span', { class: 'lb-um', style: 'text-align:center', html: x, 'aria-hidden': 'true' })); });
  P.M.forEach(function (r, i) { T.push([]); r.forEach(function (p, j) {
   var e = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', value: poli(p, s), 'aria-label': 'riga ' + (i + 1) + ', ' + (j === n ? 'termine noto' : 'colonna ' + (j + 1)) });
   e.oninput = function () { var q = leggiC(e.value); if (!q) { e.setAttribute('aria-invalid', 'true'); er.textContent = 'Scrivi un numero o una formula con ' + s + ', al massimo di terzo grado: 1−' + s + ', ' + s + '^2, (' + s + '+1)/2.'; return; } e.removeAttribute('aria-invalid'); er.textContent = ''; var M = T.map(function (R1, a) { return R1.map(function (c, d) { return leggiC(c.value) || P.M[a][d]; }); }); P = mio = { M: M, n: n, sym: s }; st.es = 'mio'; if (menuS) menuS.metti('mio'); carica(P, st.k); if (st.modo === 'Guidato') passi(); tutto(); inquadra(); };
   T[i].push(e); gr.appendChild(e);
  }); });
  box.appendChild(h('div', { class: 'alg-mn3' }, [L.menu({ nome: 'Equazioni', opzioni: [1, 2, 3, 4].map(function (x) { return [x, String(x)]; }), val: m, onch: function (v) { cambia(+v, n); } }).el, L.menu({ nome: 'Incognite', opzioni: [2, 3, 4].map(function (x) { return [x, String(x)]; }), val: n, onch: function (v) { cambia(m, +v); } }).el, L.menu({ nome: 'Parametro', opzioni: ['k', 'λ', 'µ', 't', 'a', 'h', 'c'].map(function (x) { return [x, x]; }), val: s, onch: function (v) { nuovo(P.M, n, v); } }).el])); box.appendChild(h('div', { style: 'overflow-x:auto' }, [gr])); box.appendChild(er); return box;
 }
 function pannello() {
  posto.innerHTML = ''; if (st.modo === 'esplora' || st.modo === 'Guidato') posto.appendChild(L.gruppo('', [scegliSistema(), fisso(), h('details', { open: st.es === 'mio' }, [h('summary', { text: 'Scrivi il tuo sistema' }), editore()])]));
  if (st.modo === 'esplora') { posto.appendChild(L.gruppo('Soluzioni', [info])); posto.appendChild(L.gruppo('Tutti i casi', [casiT, h('div', { class: 'lb-riga' }, [L.pulsante('Come si trovano, con Gauss', function () { b.modo('Guidato'); })])], { chiuso: true })); }
  if (st.modo === 'Guidato') { posto.appendChild(L.gruppo('Come si fa', [h('div', { id: 'algk-passi' })])); passi(); }
  if (st.modo === 'prevedi') { posto.appendChild(quiz.el); if (st.d && st.d.chiusa) posto.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Vedi tutti i passaggi con Gauss', function () { var P = st.d.P; st.es = 'mio'; b.modo('Guidato', true); st.modo = 'Guidato'; st.d = null; apri('mio', P); })])); }
  if (st.modo === 'sfida') { posto.appendChild(sfide.el); if (st.sf && st.h) posto.appendChild(L.gruppo('', [numeroH()])); }
 }
 var CH = null; function numeroH() { var c = L.cursore({ nome: 'h', min: -6, max: 6, passo: 0.5, val: C.toNum(st.h), testo: function (x) { return dec(C.q(Math.round(x * 2), 2)); }, onch: function (x) { cambiaH(C.q(Math.round(x * 2), 2)); } }); CH = c; return c.el; }
 function cambiaH(x) { var k = st.k, a = st.da, z = st.a; st.h = x; carica(sistemaSfida(st.sf, C.str(x)), k); st.da = a; st.a = z; if (CH) CH.metti(C.toNum(x)); tutto(); }

 /* ----- guidato ----- */
 function passi() {
  var box = posto.querySelector('#algk-passi'); if (!box) return; ric = ricetta(st.P); box.innerHTML = '';
  box.appendChild(B.passi({ elenco: ric, onPasso: function (i, av) {
   var p = ric[i - 1], ids = seq(st.P.M.length), prima = st.M; tav.finisci(); st.w = {}; st.usati = []; st.visti = []; st.gen = false; st.anim = null;
   ric.slice(0, i).forEach(function (x, j) { for (var c in x.w) st.w[c] = 1; if (x.mv && x.mv.op === 'scambia') { var a = ids[x.mv.i]; ids[x.mv.i] = ids[x.mv.j]; ids[x.mv.j] = a; } if (x.mv && (x.mv.op === 'dividi' || x.mv.op === 'scala')) st.usati.push(x.mv.k); (x.trova || []).forEach(function (k) { if (!st.visti.some(function (v) { return C.eq(v.k, k); })) st.visti.push({ k: k, fatto: false }); }); if (x.esito === 'gen') st.gen = true; else if (x.esito) st.visti.forEach(function (v) { if (C.eq(v.k, x.esito)) v.fatto = true; }); }); st.visti.sort(function (x, y) { return C.cmp(x.k, y.k); });
   var M = !p ? st.P.M : p.num ? K.sostituisci(st.P.M, p.num).map(function (r) { return r.map(function (x) { return C.isZ(x) ? [] : [x]; }); }) : p.M, k = p && p.k !== 'gen' ? p.k : st.k && !ric.casi.some(function (y) { return C.eq(y, st.k); }) ? st.k : altroG(); if (p && p.num) { ids = seq(ids.length); st.usati = []; }
   if (av && p.mv && prima === p.prima) { if (C.toNum(k) !== st.x || !st.k) metti(k); fai(p.mv); } else { st.M = M; st.ids = ids; tavolo(); vai(k); } if (CK) CK.fascia(); aggiorna();
  } }).el);
 }
 function altroG() { return st.k0 && !ric.casi.some(function (y) { return C.eq(y, st.k0); }) ? st.k0 : qualunque(ric.casi); }

 /* ----- disegno ----- */
 function ridisegna() { if (ora()) ora().ridisegna(); }
 var alta = 0; function aggiorna() { parametro(); var q = riserva(); if (q !== alta && ora()) { alta = q; ora().misura(); } ridisegna(); }
 function tutto() {
  comando(); [2, 3].forEach(function (k) { var si = k === st.n && !coperta(); S[k].el.style.display = si ? '' : 'none'; S[k].leg.style.display = si ? '' : 'none'; }); vuoto.style.display = coperta() || st.n > 3 ? '' : 'none'; vuoto.textContent = coperta() ? 'La figura e il cursore compaiono dopo la risposta.' : 'Con 4 incognite le equazioni non si possono disegnare: contano i pivot e le variabili libere.';
  if (st.modo === 'esplora') casiT.innerHTML = tabella(st.P, st.casi, st.q) + (st.an.irrazionali.length ? '<p class="lb-nt">Restano a parte le radici non razionali di ' + elenco(st.an.irrazionali.map(function (p) { return poli(p, st.s) + ' = 0'; })) + '.</p>' : ''); aggiorna();
 }
 function inquadra(subito) {
  if (st.n > 3 || !st.P) return; var n = st.n, E = grandezza(st.P, st.casi, st.q), V0 = ora(); V0.spazio(E, null, subito); if (n === 2) return; var N = [], D = [], Q = [[0, 0, 0]];
  st.casi.concat([st.k0]).forEach(function (k) { var Mk = K.sostituisci(st.P.M, k), z = risolvi(Mk, n), c = centro(z, n, E); if (z.base.length === 1) D.push(z.base[0].map(C.toNum)); Mk.forEach(function (r) { var a = r.slice(0, 3).map(C.toNum), l; if (!a.some(Boolean)) return; if (!N.some(function (v) { return Math.abs(Math.abs(S3.sca(S3.ver(v), S3.ver(a))) - 1) < 1e-6; })) N.push(a); if (!C.eq(k, st.k0)) return; var T0 = S3._core.telaio(a, C.toNum(r[3]), c); l = E * 0.8; [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (y) { Q.push(S3.som(T0.c, S3.som(S3.per(T0.h, y[0] * l), S3.per(T0.g, y[1] * l)))); }); }); });
  V0.inquadra(D.slice(0, 1), N.slice(0, 5), Q, subito, st.q.tipo === 'nessuna' && G.prisma(evM(st.P.M, C.toNum(st.k0))));
 }

 quiz = B.quiz({ tipi: TIPI, genera: domanda, mostra: function (d) { st.d = d; carica(d.P, d.k0); if (st.modo === 'prevedi') pannello(); tutto(); inquadra(true); }, svela: function () { pannello(); tavolo(); tutto(); inquadra(true); }, onEsito: function (d, ok) { esito(d.tool, ok); } });
 sfide = L.sfide({ onEsito: function (i, ok) { esito(SFIDE[i].tool, ok); }, elenco: SFIDE.map(function (s) {
  return { nome: s.nome, testo: s.testo, aiuto: s.aiuto, spiega: s.spiega, prepara: function () { st.sf = s; st.vinta = false; st.h = s.h === undefined ? null : C.Q(s.h); carica(sistemaSfida(s, s.h), C.Q(s.k0)); if (st.modo === 'sfida') pannello(); tutto(); inquadra(); }, verifica: function () { if (corsa && corsa.viva()) corsa.finisci(); var r = s.prova(st); if (r[0] && !st.vinta) { st.vinta = true; tutto(); } return { ok: r[0], testo: r[0] ? '' : r[1] }; }, mostra: function () { if (s.vai.h !== undefined) cambiaH(C.Q(s.vai.h)); else vai(C.parseQ(String(s.vai.k))); } };
 }) });
 function modo(m) {
  ferma(); if (tav) tav.finisci(); st.modo = m; st.sf = null; st.vinta = false; if (m === 'prevedi') { if (!quiz.ora() || quiz.ora().chiusa) quiz.nuova(); else { st.d = quiz.ora(); carica(st.d.P, st.d.k0); pannello(); tutto(); } return; } if (m === 'sfida') { sfide.apri(sfide.ora()); return; }
  apri(st.es);
 }
 var e0 = dati && sistema(dati); if (e0) { b.modo('Guidato', true); st.modo = 'Guidato'; } apri(e0 ? e0.id : 'S5.1a'); inquadra(true);
 return { st: st, S: S };
}

g.ALGLAB = g.ALGLAB || {};
g.ALGLAB.parametro = { mount: mount, _core: { poli: poli, fatt: fatt, radici: radici, ev: ev, evM: evM, dec: dec, equazione: equazione, rf: rf, generale: generale, scriviF: scriviF, scriviGen: scriviGen, applica: applica, scriviMossa: scriviMossa, etichetta: etichetta, pivotK: pivotK, risolvi: risolvi, leggiValori: leggiValori, leggiPoli: leggiPoli, leggiEsito: leggiEsito, nomeEsito: nomeEsito, qualunque: qualunque, ricetta: ricetta, tabella: tabella, posizione: posizione, solF: solF, centro: centro, grandezza: grandezza, strada: strada, SISTEMI: SISTEMI, sistema: sistema, leggi: leggi, TIPI: TIPI, domanda: domanda, SFIDE: SFIDE, sistemaSfida: sistemaSfida, esitoK: esitoK } };
if (typeof module !== 'undefined') module.exports = g.ALGLAB.parametro;
})(typeof window !== 'undefined' ? window : globalThis);
