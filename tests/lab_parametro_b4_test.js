/* Test del laboratorio "Sistemi con parametro" (materie/algebra/b4/lab_parametro.js). Riferimenti senza AlgCore e senza i conti dell'atlante: le scritte con k sono
 * rilette da un lettore di formule scritto qui, i ranghi si calcolano modulo un numero primo per tanti valori di k, le frasi sulla figura si controllano sui numeri. */
var T = require('../materie/algebra/b4/lab_parametro.js')._core, C = AlgCore, CS = require('./conti_scritti.js'), G = ALGLAB.gauss._core;
var ok = 0, ko = 0; function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); } function uno(a) { return a[ri(0, a.length - 1)]; } function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-8) * (1 + Math.abs(a) + Math.abs(b)); }
function n(x) { return Number(x.n) / Number(x.d); } function vuoto(o) { return !Object.keys(o).length; }

/* ---- lettore di formule nel parametro: somme, prodotti anche sottintesi, frazioni, esponenti in apice */
function leggi(s, sym, k) {
 s = s.replace(/−/g, '-').replace(/\s+/g, '').replace(/µ/g, 'k').split(sym === 'µ' ? 'k' : sym).join('k'); var i = 0, AP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
 function somma() { var g = 1, v; if (s[i] === '-' || s[i] === '+') g = s[i++] === '-' ? -1 : 1; v = g * prodotto(); while (s[i] === '+' || s[i] === '-') { g = s[i++] === '-' ? -1 : 1; v += g * prodotto(); } return v; }
 function prodotto() { var v = potenza(); while (i < s.length && /[·*/(\dk]/.test(s[i])) { if (s[i] === '/') { i++; v /= potenza(); } else { if (/[·*]/.test(s[i])) i++; v *= potenza(); } } return v; }
 function potenza() { var v = atomo(), e = ''; while (i < s.length && AP.indexOf(s[i]) >= 0) e += AP.indexOf(s[i++]); return e ? Math.pow(v, +e) : v; }
 function atomo() { var m; if (s[i] === '(') { i++; var v = somma(); if (s[i++] !== ')') throw new Error('parentesi: ' + s); return v; } if (s[i] === 'k') { i++; return k; } m = /^\d+(,\d+)?/.exec(s.slice(i)); if (!m) throw new Error('non capisco «' + s + '» al posto ' + i); i += m[0].length; return parseFloat(m[0].replace(',', '.')); }
 var r = somma(); if (i !== s.length) throw new Error('resta «' + s.slice(i) + '» in «' + s + '»'); return r;
}
function vettori(s, sym, k) { return s.split(/(?=[tsuv]\()/).map(function (x) { return x.replace(/^\s*[tsuv]?/, '').replace(/\s*\+\s*$/, '').trim(); }).filter(Boolean).map(function (x) { return CS.spezza(x.replace(/^\(/, '').replace(/\)$/, '')).map(function (y) { return leggi(y, sym, k); }); }); }
function orner(p, k) { return p.reduce(function (a, c, e) { return a + n(c) * Math.pow(k, e); }, 0); } // valore di un polinomio

/* ---- ranghi modulo p, con k razionale */
var P = 1000003; function pot(b, e) { var r = BigInt(1), q = BigInt(P); b = ((BigInt(b) % q) + q) % q; while (e) { if (e & 1) r = r * b % q; b = b * b % q; e = Math.floor(e / 2); } return Number(r); }
function modQ(a, b) { return Number(((BigInt(a) * BigInt(pot(Number(BigInt(b) % BigInt(P)), P - 2))) % BigInt(P) + BigInt(P)) % BigInt(P)); }
function rango(M) { M = M.map(function (r) { return r.slice(); }); var r = 0, c, i; for (c = 0; c < M[0].length && r < M.length; c++) { for (i = r; i < M.length && !M[i][c]; i++); if (i === M.length) continue; var z = M[i]; M[i] = M[r]; M[r] = z; var inv = pot(z[c], P - 2); for (i = r + 1; i < M.length; i++) if (M[i][c]) { var f = BigInt(M[i][c]) * BigInt(inv) % BigInt(P); M[i] = M[i].map(function (x, j) { return Number(((BigInt(x) - f * BigInt(z[j])) % BigInt(P) + BigInt(P)) % BigInt(P)); }); } r++; } return r; }
function inK(M, a, b) { var x = modQ(a, b); return M.map(function (r) { return r.map(function (p) { var v = BigInt(0), i; for (i = p.length - 1; i >= 0; i--) v = (v * BigInt(x) + BigInt(modQ(p[i].n, p[i].d))) % BigInt(P); return Number(v); }); }); }
function esito(M, m, a, b) { var Q = inK(M, a, b), ra = rango(Q.map(function (r) { return r.slice(0, m); })), rb = rango(Q); return rb > ra ? 'nessuna' : ra === m ? 'unica' : 'infinite ' + (m - ra); }
function detto(tipo, dim) { return tipo === 'infinite' ? 'infinite ' + dim : tipo; }
/* valori di k da provare: interi e frazioni piccole, più due "a caso" che nessun sistema costruito qui può avere come casi speciali */
var KK = razionali(1, 6), KL = KK.concat(razionali(7, 30)); function razionali(da, fino) { var a, b, r = []; for (b = da; b <= fino; b++) for (a = -14 * b; a <= 14 * b; a++) if (mcd(Math.abs(a), b) === 1) r.push([a, b]); return r; } function mcd(a, b) { return b ? mcd(b, a % b) : a; } var GEN = [[7919, 101], [-6007, 97]];
function generico(M, m) { var a = esito(M, m, GEN[0][0], GEN[0][1]), b = esito(M, m, GEN[1][0], GEN[1][1]); return a === b ? a : null; }
/* i k piccoli in cui l'esito non è quello generico */
function speciali(M, m) { var g = generico(M, m); return KK.filter(function (k) { return esito(M, m, k[0], k[1]) !== g; }); }
function stessiK(V, L) { return V.length === L.length && L.every(function (k) { return V.some(function (v) { return Number(v.n) * k[1] === k[0] * Number(v.d); }); }); }

function polinomio(g, m) { var p = [], i; for (i = 0; i <= g; i++) p.push(C.q(ri(-m, m), Math.random() < 0.2 ? ri(2, 4) : 1)); while (p.length && C.isZ(p[p.length - 1])) p.pop(); return p; }
/* sistemi a caso: k in poche caselle, qualche volta righe costruite per avere casi speciali */
function sistema(m, k) {
 var M = [], i, j; for (i = 0; i < m; i++) { var r = []; for (j = 0; j <= k; j++) r.push(polinomio(Math.random() < 0.25 ? 1 : 0, 3)); M.push(r); }
 if (m > 1 && Math.random() < 0.5) { var a = C.Q(ri(-2, 2)), b = ri(0, m - 2); M[m - 1] = M[b].map(function (p, c) { var q = p.map(function (x) { return C.mul(a, x); }); if (Math.random() < 0.3) q = AtlasAlgB4._core.padd(q, [C.Q(-ri(-3, 3)), C.ONE]); return AtlasAlgB4._core.ptrim(q); }); } return M;
}

/* ---- 1. polinomi, fattori e frazioni scritti: riletti e ricalcolati */
(function () {
 var male = {}, i, tot = 0, brutti = /\+ −|− −|− \+|[^\d]1k|^1k|\(\)|NaN|undefined|null|\(−/; function e(x, s) { male[x] = (male[x] || 0) + 1; if (male[x] < 3) console.log('   ', x, s); }
 for (i = 0; i < 4000; i++) {
  var p = Math.random() < 0.5 ? polinomio(ri(0, 4), 5) : [[ri(-4, 4), 1], [ri(-4, 4), 1], [ri(-3, 3), 2]].slice(0, ri(1, 3)).reduce(function (a, r) { return AtlasAlgB4._core.pmul(a, [C.Q(-r[0]), C.Q(r[1])]); }, [C.Q(uno([1, -1, 2, -3]))]), s = uno(['k', 'λ', 'µ']), k = ri(-50, 50) / 7, a = T.poli(p, s), b = T.fatt(p, s); tot++;
  if (!vic(leggi(a, s, k), orner(p, k), 1e-9)) e('polinomio', a); if (!vic(leggi(b, s, k), orner(p, k), 1e-9)) e('fattori', a + ' = ' + b); if (brutti.test(a.replace(/^−/, ''))) e('scrittura', a); if (/\(−/.test(b) || brutti.test(b.replace(/^−/, ''))) e('scrittura dei fattori', a + ' = ' + b);
  var z = T.radici(p).v, R0 = KK.filter(function (q) { return p.length > 1 && Math.abs(orner(p, q[0] / q[1])) < 1e-9; }); if (!R0.every(function (q) { return z.some(function (v) { return vic(n(v), q[0] / q[1]); }); }) || !z.every(function (v) { return Math.abs(orner(p, n(v))) < 1e-6; })) e('radici', a);
  var q = polinomio(ri(0, 2), 4), f; if (!q.length) continue; f = T.rf(p, q); if (Math.abs(orner(q, k)) < 1e-3) continue; var h = T.scriviF(f, s), v = leggi(CS.testo(h), s, k); if (!vic(v, orner(p, k) / orner(q, k), 1e-7)) e('frazione', a + ' / ' + T.poli(q, s) + ' = ' + CS.testo(h)); if (/−\(\(-/.test(CS.testo(h))) e('doppio meno', CS.testo(h));
 }
 t('polinomi, fattori, radici e frazioni di polinomi scritti giusti', vuoto(male), tot + ' casi ' + JSON.stringify(male));
 t('i fattori mettono il segno dove si legge meglio', T.fatt([C.Q(2), C.Q(-1), C.Q(-1)], 'λ') === '(λ + 2)(1 − λ)' && T.fatt([C.Q(1), C.ZERO, C.Q(-1)], 'k') === '(k + 1)(1 − k)' && T.poli([C.Q(1), C.Q(-1)], 'k') === '1 − k' && T.poli([C.Q(-1), C.Q(-2)], 'k') === '−2k − 1' && T.dec(C.q(7, 10)) === '0,7' && T.dec(C.q(-1, 2)) === '−1/2' && T.dec(C.q(1, 3)) === '1/3', T.fatt([C.Q(2), C.Q(-1), C.Q(-1)], 'λ'));
})();

/* ---- 2. formula generale delle soluzioni: vale per ogni k che non annulla un denominatore */
(function () {
 var male = {}, i, tot = 0, prove = 0, ti = {}; function e(x, s) { male[x] = (male[x] || 0) + 1; if (male[x] < 3) console.log('   ', x, s); }
 for (i = 0; i < 900; i++) {
  var k = ri(2, 4), M = sistema(ri(1, 4), k), q = T.generale(M, k), g = generico(M, k); if (!g) continue; tot++; ti[g] = (ti[g] || 0) + 1; if (detto(q.tipo, q.base.length) !== g) e('tipo generico', g + ' e non ' + detto(q.tipo, q.base.length)); if (q.tipo === 'nessuna') continue;
  [ri(-40, 40) / 7, ri(-40, 40) / 11 + 0.013].forEach(function (x) {
   if (q.vietati.some(function (v) { return Math.abs(n(v) - x) < 0.02; })) return; prove++; var F = M.map(function (r) { return r.map(function (p) { return orner(p, x); }); }), S = T.solF(q, x); if (!S.x0) return; var x0 = q.x0.map(function (f) { return orner(f.n, x) / orner(f.d, x); }), B = q.base.map(function (v) { return v.map(function (f) { return orner(f.n, x) / orner(f.d, x); }); }), gr = 1 + Math.max.apply(null, x0.concat([].concat.apply([], B)).map(Math.abs));
   if (!F.every(function (r) { return Math.abs(x0.reduce(function (a, y, j) { return a + y * r[j]; }, 0) - r[k]) < 1e-7 * gr * 20; })) e('particolare', T.scriviGen(q, 'k')); if (B.some(function (v) { return !F.every(function (r) { return Math.abs(v.reduce(function (a, y, j) { return a + y * r[j]; }, 0)) < 1e-7 * gr * 20; }); })) e('omogeneo', T.scriviGen(q, 'k'));
   if (S.x0.some(function (y, j) { return Math.abs(n(y) - x0[j]) > 1e-6; })) e('figura', x); var W = CS.testo(T.scriviGen(q, 'k')).replace(/^W = \{?/, '').replace(/\}$/, ''), V = vettori(W, 'k', x), att = (q.x0.every(function (f) { return !f.n.length; }) && B.length ? [] : [x0]).concat(B); if (V.length !== att.length || !V.every(function (v, a) { return v.every(function (y, j) { return vic(y, att[a][j], 1e-6); }); })) e('W scritto', W);
  });
 }
 t('formula generale W(k): tipo, soluzione particolare, generatori e scrittura', vuoto(male) && ti.unica > 50 && ti.nessuna > 50, tot + ' sistemi, ' + prove + ' prove ' + JSON.stringify(ti) + ' ' + JSON.stringify(male));
})();

/* ---- 3. la ricetta: ogni mossa rifatta, casi completi, esiti e tabella */
function controllaRicetta(p, e) {
 var r = T.ricetta(p), m = p.n, s = p.sym, M = p.M, finti = 0, visti = [], X = [ri(-30, 30) / 7 + 0.0123, 2.37], gen = generico(p.M, m), i;
 function F(A, x) { return A.map(function (q) { return q.map(function (y) { return orner(y, x); }); }); } function dentro(v, L) { return L.some(function (y) { return C.eq(y, v); }); }
 r.forEach(function (x, a) {
  if (/undefined|NaN|\bnull\b/.test(x.t + x.r)) e('testo', x.t + x.r);
  if (x.mv) {
   var mv = x.mv; if (x.prima !== M) e('passo staccato', a); X.forEach(function (k) {
    var A = F(x.prima, k), B = F(x.M, k), h = mv.k ? orner(mv.k, k) : 0, Z = A.map(function (q) { return q.slice(); }); if (mv.op === 'scambia') { Z[mv.i] = A[mv.j]; Z[mv.j] = A[mv.i]; } else Z[mv.i] = A[mv.i].map(function (y, c) { return mv.op === 'scala' ? h * y : mv.op === 'dividi' ? y / h : y + h * A[mv.j][c]; });
    if (!Z.every(function (q, c) { return q.every(function (y, d) { return vic(y, B[c][d], 1e-7); }); })) e('mossa', x.t);
    if (mv.op !== 'scambia') { var tx = CS.testo(T.scriviMossa(mv, s)).replace(/\s+/g, ' '), tp = T.scriviMossa(mv, s, true).replace(/−/g, '-'), re = mv.op === 'somma' ? /^R_(\d) ← R_\d ([+-]) (.*)R_(\d)$/ : mv.op === 'scala' ? /^R_(\d) ← (.*)R_\d$/ : null; [tx, tp].forEach(function (y) { if (!re) return; var g = re.exec(y); if (!g || +g[1] !== mv.i + 1 || mv.op === 'somma' && +g[4] !== mv.j + 1) { e('mossa scritta', y); return; } var c = mv.op === 'somma' ? g[3] : g[2], v = (mv.op === 'somma' && g[2] === '-' ? -1 : 1) * (c === '' ? 1 : c === '-' ? -1 : leggi(c, s, k)); if (!vic(v, h, 1e-7)) e('mossa scritta', y + ' vale ' + v + ' e non ' + h); }); if (mv.op === 'dividi' && !vic(1 / leggi(/← (.*)R_\d$/.exec(tx)[1], s, k), h, 1e-7)) e('divisione scritta', tx); }
   });
   if (mv.op === 'dividi' || mv.op === 'scala') { if (!T.radici(mv.k).v.every(function (v) { return dentro(v, visti); })) e('si moltiplica per qualcosa che può valere 0', T.poli(mv.k, s)); if (T.radici(mv.k).resto && !r.resti.length) e('radici non razionali taciute', T.poli(mv.k, s)); }
   M = x.M;
  } else if (!x.num && x.M !== M) e('matrice cambiata senza mossa', x.t);
  if (x.trova) x.trova.forEach(function (v) { if (!dentro(v, visti)) visti.push(v); });
  if (x.chiedi) { var c = x.chiedi, giusta = c.att(CS.testo(c.sol)); if (!giusta.ok) e('la risposta scritta non è accettata', x.t + ' ' + c.sol); if (c.etichetta === 'α' && c.att('4321/7').ok) e('accetta un α sbagliato', x.t); if (c.etichetta === s && c.att('4321/7').ok) e('accetta un valore sbagliato', x.t); if (c.etichetta === 'soluzioni' && ['nessuna', 'una', 'infinite'].filter(function (y) { return c.att(y).ok; }).length !== 1) e('esiti accettati', x.t); }
  if (x.esito) { var g = x.esito === 'gen' ? gen : esito(p.M, m, Number(x.esito.n), Number(x.esito.d)), b = /<b>([^<]*soluzion[^<]*)<\/b>/.exec(x.r)[1], voluto = g === 'nessuna' ? 'nessuna soluzione' : g === 'unica' ? 'una sola soluzione' : 'infinite soluzioni (' + (m > 3 ? { 1: 'un parametro', 2: '2 parametri', 3: '3 parametri', 4: '4 parametri' }[g.slice(9)] : { 1: 'una retta', 2: m === 2 ? 'tutto il piano' : 'un piano', 3: 'tutto lo spazio' }[g.slice(9)]) + ')'; if (b !== voluto) e('esito', b + ' e non ' + voluto + ' (' + x.t + ')'); var l = /Incognite (\d) − pivot (\d) = <b>(\d)<\/b>/.exec(x.r); if (l && (+l[1] !== m || l[1] - l[2] !== +l[3] || g !== (l[3] === '0' ? 'unica' : 'infinite ' + l[3]))) e('variabili libere', x.r); }
 });
 if (!r.resti.length) { var SP = speciali(p.M, m); SP.forEach(function (k) { if (!r.casi.some(function (v) { return Number(v.n) * k[1] === k[0] * Number(v.d); })) e('caso dimenticato', k.join('/') + ' in ' + T.tabella(p, r.casi, T.generale(p.M, m)).slice(0, 0)); }); }
 var fine = F(r.scalini, 7919 / 101), u = -1, giu = false; fine.forEach(function (q) { var c = 0; while (c < m && Math.abs(q[c]) < 1e-9) c++; if (c === m) giu = true; else { if (giu || c <= u) e('la fine non è a scalini', ''); u = c; } });
 /* tabella: una riga per caso, con l'insieme giusto */
 var righe = r[r.length - 1].r.split('<tr>').slice(2).map(function (x) { return x.split(/<\/t[hd]>/).slice(0, 3).map(function (y) { return CS.testo(y); }); }); if (righe.length !== r.casi.length + 1) e('righe della tabella', righe.length);
 righe.forEach(function (x, a) { var k = a ? r.casi[a - 1] : null, g = a ? esito(p.M, m, Number(k.n), Number(k.d)) : gen, w = x[2]; if (a ? !vic(leggi(x[0].split('=')[1], s, 0), n(k)) : r.casi.length ? !r.casi.every(function (v) { return x[0].split('≠')[1].split(',').some(function (y) { return vic(leggi(y, s, 0), n(v)); }); }) : x[0] !== 'ogni ' + s) e('prima colonna', x[0]); if ((w.trim() === 'W = ∅') !== (g === 'nessuna') || (/^W = \{/.test(w.trim())) !== (g === 'unica')) e('insieme', w + ' con ' + g); if (g === 'nessuna') return;
  var kk = a ? n(k) : 7919 / 101, V = vettori(w.trim().replace(/^W = \{?/, '').replace(/\}$/, ''), s, kk), A = F(p.M, kk), par = g === 'unica' ? 0 : +g.slice(9), part = V.length > par ? V.shift() : null; if (V.length !== par || !A.every(function (q) { var b = part ? part.reduce(function (z, y, j) { return z + y * q[j]; }, 0) : 0; return Math.abs(b - q[m]) < 1e-6 * (1 + Math.abs(q[m])) * 50 && V.every(function (v) { return Math.abs(v.reduce(function (z, y, j) { return z + y * q[j]; }, 0)) < 1e-6 * 100; }); })) e('insieme scritto', w + ' per ' + kk); });
 return r;
}
(function () {
 var male = {}, tot = 0, passi = 0, i, ops = {}; function e(x, s) { male[x] = (male[x] || 0) + 1; if (male[x] < 3) console.log('   ', x, s); }
 T.SISTEMI.forEach(function (s) { (s.fisso ? s.fisso.valori : [0]).forEach(function (l) { var r = controllaRicetta(T.leggi(s, s.fisso ? l : undefined), e); tot++; passi += r.length; }); }); t('sistemi guidati: mosse, casi, esiti e tabella', vuoto(male) && tot === 14, tot + ' sistemi, ' + passi + ' passi ' + JSON.stringify(male));
 male = {}; tot = passi = 0; for (i = 0; i < 700; i++) { var k = ri(2, 4), M = sistema(ri(1, 4), k); if (!generico(M, k)) continue; var r = controllaRicetta({ M: M, n: k, sym: 'k' }, e); tot++; passi += r.length; r.forEach(function (x) { if (x.mv) ops[x.mv.op] = (ops[x.mv.op] || 0) + 1; }); }
 t('sistemi a caso: mosse, casi, esiti e tabella', vuoto(male) && ops.scambia > 20 && ops.scala > 10 && ops.dividi > 20, tot + ' sistemi, ' + passi + ' passi ' + JSON.stringify(ops) + ' ' + JSON.stringify(male));
})();

/* ---- 4. esercizi della scheda 5 e di Maffei: risultati ricavati a mano */
(function () {
 function casi(id, l) { var p = T.leggi(T.sistema(id), l), r = T.ricetta(p); return r.casi.map(function (v) { return C.str(v) + ' ' + esito(p.M, p.n, Number(v.n), Number(v.d)); }).join(', ') + ' | ' + generico(p.M, p.n); }
 t('1a: una sola soluzione tranne λ = 1 (piano) e λ = −2 (retta)', casi('S5.1a') === '-2 infinite 1, 1 infinite 2 | unica', casi('S5.1a')); t('1b: una retta, due parametri per λ = −1/2', casi('S5.1b') === '-1/2 infinite 2 | infinite 1', casi('S5.1b')); t('1c: soluzioni solo per λ = −2', casi('S5.1c') === '-2 unica | nessuna', casi('S5.1c'));
 var d = [-2, -1, 0, 1, 2].every(function (l) { return casi('S5.1d', l) === (1 - 2 * l) + ' infinite 1 | nessuna'; }); t('1d: soluzioni solo se 2λ + µ = 1, per ogni λ proposto', d); t('Maffei 11.3: soluzioni solo per c = ±2', casi('M113') === '-2 infinite 1, 2 infinite 1 | nessuna', casi('M113'));
 t('esercizi aperti dal loro indirizzo, tutti con un testo leggibile', ['b4-S5.1a', 'S5.1d', 'k22', 'b4-M113'].every(function (x) { return !!T.sistema(x); }) && T.SISTEMI.every(function (s) { var p = T.leggi(s); return !p.err && p.M.length < 5; }) && !T.sistema('boh'));
 var DATI = []; global.SITO = { blocco: function (b) { DATI.push(b); } }; try { require('../materie/algebra/b4/dati.js'); } catch (er) { DATI = null; } var V = DATI && DATI[0] && (DATI[0].voci || []).map(function (v) { return Array.isArray(v) ? v[0] : v.id; }); t('gli esercizi hanno gli id del blocco', !!V && ['S5.1a', 'S5.1b', 'S5.1c', 'S5.1d'].every(function (x) { return V.indexOf('b4-' + x) >= 0; }), V && V.length);
})();

/* ---- 5. le frasi sulla posizione di rette e piani */
(function () {
 var male = {}, viste = {}, tot = 0, i; function e(x, s) { male[x] = (male[x] || 0) + 1; if (male[x] < 4) console.log('   ', x, s); }
 function para(a, b, m) { var x, y; for (x = 0; x < m; x++) for (y = 0; y < x; y++) if (Math.abs(a[x] * b[y] - a[y] * b[x]) > 1e-9) return false; return true; }
 for (i = 0; i < 6000; i++) {
  var k = ri(2, 3), m = ri(1, 4), M = [], j, c; for (j = 0; j < m; j++) { var r = []; for (c = 0; c <= k; c++) r.push(ri(-2, 2)); if (j && Math.random() < 0.35) { var u = uno(M), h = uno([1, -1, 2, -2]); r = u.map(function (x) { return h * x; }); if (Math.random() < 0.5) r[k] += ri(1, 3); } else if (j > 1 && Math.random() < 0.4) { r = M[0].map(function (x, q) { return x + M[1][q]; }); if (Math.random() < 0.5) r[k] += 1; } M.push(r); }
  var tx = T.posizione(M.map(function (r) { return r.map(function (x) { return C.Q(x); }); }), k), Q = M.map(function (r) { return r.map(function (x) { return C.Q(x); }); }), g = esito(Q.map(function (r) { return r.map(function (x) { return [x]; }); }), k, 1, 1), vere = seq(m).filter(function (a) { return M[a].slice(0, k).some(Boolean); }), F = tx.split(/\.(?: |$)/).filter(Boolean); tot++;
  function seq(a) { var o = []; for (var b = 0; b < a; b++) o.push(b); return o; } function chi(s) { return (s.match(/R_\d/g) || []).map(function (x) { return +x[2] - 1; }); } function stesse(L) { return L.every(function (a) { return para(M[a], M[L[0]], k + 1); }); } function verso(L) { return L.every(function (a) { return para(M[a], M[L[0]], k); }); } function diverse(L) { return L.every(function (a, x) { return L.slice(x + 1).every(function (b) { return !para(M[a], M[b], k + 1); }); }); }
  var NUM = { Il: 1, due: 2, tre: 3, quattro: 4 }, spiegata = false;
  F.forEach(function (f) {
   var L = chi(f), q = /^(?:I|Le) (due|tre|quattro) (piani|rette) (.*)$/.exec(f), resto = q ? q[3] : f, z = /^(?:I piani diversi|Le rette diverse) (.*)$/.exec(f); if (z) resto = z[1]; if (/pian/.test(f) && k === 2 || /rett[ae] (sola|diverse|si|sono|pass|coin)/.test(f) && k === 3) e('rette o piani', tx); if (q && NUM[q[1]] !== vere.length) e('quanti sono', tx); viste[resto.replace(/R_\d(, R_\d)*( e R_\d)?/, 'R').replace(/0 = \S+:/, '0 = c:')] = 1;
   if (/dice 0 = /.test(f)) { if (M[L[0]].slice(0, k).some(Boolean) || (/falsa/.test(f) !== (M[L[0]][k] !== 0))) e('riga nulla', tx); if (/falsa/.test(f)) spiegata = 'nessuna'; }
   else if (/la stessa retta$|lo stesso piano$/.test(f) && L.length) { if (!stesse(L)) e('non sono la stessa', tx); }
   else if (/parallel[ie] e distint[ie]$/.test(f)) { var K1 = L.length ? L : vere; if (!verso(K1) || !diverse(K1)) e('non sono paralleli e distinti', tx); spiegata = 'nessuna'; }
   else if (/coincidono$/.test(f)) { if (!stesse(vere)) e('non coincidono', tx); }
   else if (/^Resta/.test(f)) { if (vere.length !== 1) e('resta', tx); }
   else if (/non c’è un punto comune/.test(f)) { if (g !== 'nessuna' || vere.some(function (a, x) { return vere.slice(x + 1).some(function (b) { return para(M[a], M[b], k) && !para(M[a], M[b], k + 1); }); })) e('punto comune', tx); spiegata = 'nessuna'; }
   else if (/un solo punto$|lo stesso punto$|in un punto$/.test(f)) { if (g !== 'unica') e('un punto', tx + ' ma ' + g); spiegata = 'unica'; }
   else if (/stessa retta$|in una retta$/.test(f)) { if (g !== 'infinite 1' || k !== 3) e('una retta', tx + ' ma ' + g); }
   else e('frase sconosciuta', f);
   if (q && !/coincid|parallel/.test(f) && !diverse(vere)) e('tutti diversi?', tx);
  });
  if (g === 'nessuna' && spiegata !== 'nessuna' || g === 'unica' && spiegata !== 'unica' || g.indexOf('infinite') === 0 && spiegata) e('l’esito non si capisce', tx + ' | ' + g + ' ' + JSON.stringify(M));
 }
 t('come stanno rette e piani: ogni frase è vera e spiega l’esito', vuoto(male) && Object.keys(viste).length > 12, tot + ' sistemi, ' + Object.keys(viste).length + ' frasi diverse ' + JSON.stringify(male));
})();

/* ---- 6. domande a caso: risposta rifatta dal testo e dalla matrice */
(function () {
 var male = {}, conta = {}, k; function e(x, s) { male[x] = (male[x] || 0) + 1; if (male[x] < 4) console.log('   ', x, s); }
 T.TIPI.forEach(function (q) {
  for (var i = 0; i < 350; i++) {
   var d = T.domanda(q[0]), M = d.P.M, m = d.P.n, g = generico(M, m), sp; conta[q[0]] = (conta[q[0]] || 0) + 1; if (/undefined|NaN|\bnull\b/.test(d.testo + d.spiega + (d.opz || [d.sol]).join())) e('testo', d.testo + d.spiega); if (!d.tool || !d.k0) e('campi', q[0]);
   if (d.opz) {
    var x = /per k = (−?\d+(?:\/\d+)?)\?/.exec(d.testo), v = x ? x[1].replace('−', '-').split('/').map(Number) : null, z = v ? esito(M, m, v[0], v[1] || 1) : g; if (['nessuna', 'una sola', 'infinite'][['nessuna', 'unica', 'infinite'].indexOf(z.split(' ')[0])] !== d.opz[d.ok]) e('opzione ' + q[0], d.testo + ' ' + z); if (v && !vic(n(d.k0), v[0] / (v[1] || 1))) e('figura per un altro k', d.testo); conta[q[0] + ':' + d.opz[d.ok]] = (conta[q[0] + ':' + d.opz[d.ok]] || 0) + 1;
   } else {
    if (q[0] === 'kpivot') { var u = -1; sp = KL.filter(function (h) { return M.some(function (r) { var c = 0; while (c < m && !r[c].length) c++; return c < m && Math.abs(orner(r[c], h[0] / h[1])) < 1e-9; }); }); M.forEach(function (r) { var c = 0; while (c < m && !r[c].length) c++; if (c < m && c <= u) e('non è a scalini', d.testo); if (c < m) u = c; }); }
    else sp = KK.filter(function (h) { return esito(M, m, h[0], h[1]).split(' ')[0] === (q[0] === 'knessuna' ? 'nessuna' : 'infinite'); });
    if (!stessiK(d.vera, sp) || !sp.length) e('valori ' + q[0], d.sol + ' e non ' + sp.join(' ')); var giusta = sp.map(function (h) { return h.join('/'); }).reverse().join('; '); if (!d.att(giusta).ok || !d.att(d.sol.replace('k = ', '')).ok) e('non accetta la risposta giusta', giusta); if (d.att('99').ok || d.att(giusta + ', 99').ok || sp.length > 1 && d.att(giusta.split('; ')[0]).ok) e('accetta una risposta sbagliata', giusta); if (d.att('boh').ok || !d.att('boh').msg) e('testo senza senso', q[0]);
   }
  }
 });
 t('domande a caso: risposte ricalcolate, una sola giusta', vuoto(male) && ['kvalore', 'ktrappola'].every(function (q) { return ['nessuna', 'una sola', 'infinite'].every(function (o) { return conta[q + ':' + o] > 15; }); }), JSON.stringify(conta).replace(/"/g, '') + ' ' + JSON.stringify(male));
})();

/* ---- 7. risposte scritte dallo studente */
(function () {
 var L = T.leggiPoli, P1 = [C.ONE, C.Q(-1)], E = T.leggiEsito, V = T.leggiValori, due = [C.Q(-2), C.ONE];
 t('α come formula: 1 − λ in tutte le scritture', L('1-λ', P1, 'λ').ok && L('−λ+1', P1, 'λ').ok && L('1-k', P1, 'λ').ok && L(' 1 - l ', P1, 'λ').ok && L('-(λ-1)', P1, 'λ').ok && !L('λ-1', P1, 'λ').ok && !L('1', P1, 'λ').ok && !!L('ciao', P1, 'λ').msg && !!L('', P1, 'λ').msg && L('-4/3', [C.q(-4, 3)], 'µ').ok && L('-(μ+4/3)', [C.q(-4, 3), C.Q(-1)], 'µ').ok);
 t('α con le potenze scritte in alto, come le scrive il laboratorio', L('45/8 − (69/4)k + (27/2)k² − (9/4)k³ − (1/2)k⁴', [C.q(45, 8), C.q(-69, 4), C.q(27, 2), C.q(-9, 4), C.q(-1, 2)], 'k').ok && L('k⁵', [C.ZERO, C.ZERO, C.ZERO, C.ZERO, C.ZERO, C.ONE], 'k').ok && L('k^5', [C.ZERO, C.ZERO, C.ZERO, C.ZERO, C.ZERO, C.ONE], 'k').ok && !L('k⁴', [C.ZERO, C.ZERO, C.ZERO, C.ONE], 'k').ok);
 t('esito a parole', E('nessuna', 'nessuna').ok && E('0', 'nessuna').ok && E('una', 'unica').ok && E('Una sola', 'unica').ok && E('1', 'unica').ok && E('infinite', 'infinite').ok && E('∞', 'infinite').ok && !E('una', 'infinite').ok && !!E('mah', 'unica').msg);
 t('valori in qualunque ordine, "nessuno" per l’insieme vuoto', V('1, -2', due).ok && V('−2; 1', due).ok && V('-2 e 1', due).ok && !V('1', due).ok && !V('1, 2', due).ok && V('nessuno', []).ok && !V('nessuno', due).ok && !!V('x', due).msg);
})();

/* ---- 8. sfide */
(function () {
 var male = []; T.SFIDE.forEach(function (s, i) {
  var h = s.h, p = T.sistemaSfida(s, h), st = { P: p, k: C.Q(s.k0) }, st2; if (p.err) { male.push('sistema ' + i); return; } if (s.prova(st)[0]) male.push('già risolta ' + s.nome); st2 = s.vai.h !== undefined ? { P: T.sistemaSfida(s, s.vai.h), k: C.Q(s.k0) } : { P: p, k: C.parseQ(String(s.vai.k)) }; if (!s.prova(st2)[0]) male.push('la soluzione non riesce ' + s.nome); if (!s.aiuto || !s.spiega || !s.tool || !s.prova(st)[1]) male.push('testi ' + s.nome);
  /* quante soluzioni ha la sfida fra i valori che si possono scegliere (decimi, oppure mezzi per h) */
  var z = 0, x; if (s.vai.h !== undefined) for (x = -12; x <= 12; x++) z += s.prova({ P: T.sistemaSfida(s, C.str(C.q(x, 2))), k: C.Q(s.k0) })[0] ? 1 : 0; else for (x = -80; x <= 80; x++) z += s.prova({ P: p, k: C.q(x, 10) })[0] ? 1 : 0; if (z !== 1) male.push(s.nome + ': ' + z + ' valori vanno bene');
 });
 var M = T.sistemaSfida(T.SFIDE[3]).M, a = esito(M, 2, -1, 2), b = [0, 1].every(function (i) { return vic(2 * orner(M[i][0], -0.5) + 2 * orner(M[i][1], -0.5), orner(M[i][2], -0.5)); }); t('sfide: partono non risolte, la soluzione mostrata riesce ed è una sola', !male.length && T.SFIDE.length === 6, male.join('; ')); t('sfida del punto (2, 2): k = −1/2 verifica le due equazioni', a === 'unica' && b);
 var g = T.SFIDE.map(function (s) { var p = T.sistemaSfida(s, s.vai.h !== undefined ? s.vai.h : s.h), k = s.vai.h !== undefined ? [s.nome === 'Impossibile solo in 3' ? 3 : -1, 1] : String(s.vai.k).split('/').map(Number); return esito(p.M, p.n, k[0], k[1] || 1); }).join(', '); t('sfide: esiti nel punto d’arrivo', g === 'nessuna, infinite 1, infinite 2, unica, nessuna, infinite 1', g);
})();

/* ---- 9. figura: equazioni scritte, centro delle lastre, strada della soluzione, riquadro */
(function () {
 var male = {}, i, tot = 0; function e(x, s) { male[x] = (male[x] || 0) + 1; if (male[x] < 3) console.log('   ', x, s); }
 for (i = 0; i < 1500; i++) { var k = ri(2, 4), r = [], j, N = G.nomi(k); for (j = 0; j <= k; j++) r.push(Math.random() < 0.2 ? C.ZERO : C.q(ri(-60, 60), uno([1, 1, 2, 3, 10, 100]))); var s = T.equazione(r, k), p = s.split(' = '), x = N.map(function () { return ri(-9, 9); }), v = p[0]; N.forEach(function (c, a) { v = v.split(c).join('(' + x[a] + ')').replace(/\((-\d)/g, '((0$1)').replace('((0' + x[a] + '))', '((0' + x[a] + '))'); }); tot++;
  var val = leggi(v.replace(/\(\(0-(\d+)\)\)/g, '(0-$1)').replace(/\(\(0-(\d+)\)/g, '(0-$1)'), 'k', 0), att = r.slice(0, k).reduce(function (a, c, h) { return a + n(c) * x[h]; }, 0); if (!vic(val, att, 1e-9) || !vic(leggi(p[1], 'k', 0), n(r[k]), 1e-9)) e('equazione', s + ' con ' + x + ': ' + val + ' e non ' + att); if (/undefined|NaN|\+ −|(^|[^\d,])1[xyzw]/.test(s)) e('scrittura', s); }
 t('equazioni accanto alle righe, con i decimali', vuoto(male), tot + ' ' + JSON.stringify(male)); male = {};
 T.SISTEMI.forEach(function (s) {
  var p = T.leggi(s), q = T.generale(p.M, p.n), casi = T.ricetta(p).casi, E; if (p.n > 3) return; E = T.grandezza(p, casi, q); if (!(E >= 2 && E < 20)) e('riquadro', s.id + ' ' + E); if (E >= 2) casi.concat([C.Q(s.k0)]).forEach(function (k) { var M = p.M.map(function (r) { return r.map(function (y) { return C.Q(0) && C.q(Math.round(orner(y, n(k)) * 1e6), 1000000); }); }), z = T.risolvi(M, p.n), c = T.centro(z, p.n, E); if (c.some(function (y) { return Math.abs(y) > E; })) e('centro fuori', s.id); if (z.tipo === 'unica' && z.x0.some(function (y) { return Math.abs(n(y)) > E; })) e('la soluzione resta fuori', s.id + ' ' + C.str(k)); });
  var W = T.strada(q, -6, 6, E * 1.6); W.forEach(function (tr) { tr.forEach(function (pt, a) { if (a % 25) return; /* il punto risolve il sistema per qualche k: lo si cerca */ var ok1 = false, x; for (x = -6; x <= 6 && !ok1; x += 12 / 400) ok1 = p.M.every(function (r) { return Math.abs(r.slice(0, p.n).reduce(function (h, y, b) { return h + orner(y, x) * pt[b]; }, 0) - orner(r[p.n], x)) < 1e-6 * E * 10; }); if (!ok1) e('strada', s.id + ' ' + pt); }); });
  if ((s.id === 'k22' || s.id === 'kdop') !== (W.length > 0)) e('chi ha una strada', s.id + ' ' + W.length);
 });
 t('riquadro, centro dei piani e strada della soluzione', vuoto(male), JSON.stringify(male));
 var lontano = T.centro({ tipo: 'unica', x0: [C.Q(1000), C.Q(1000)], base: [] }, 2, 5); t('quando la soluzione scappa i piani restano nella figura', lontano.every(function (x) { return Math.abs(x) < 1; }), lontano.join());
})();

console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exit(1);
