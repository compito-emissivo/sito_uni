/* Laboratorio "Gauss passo per passo" (Blocco 4): la matrice completa [a | b] con le righe che si muovono e, accanto, le stesse equazioni come rette
 * (2 incognite) o piani (3 incognite) che girano mentre l'insieme delle soluzioni W resta fermo.
 *  Esplora: si fanno le mosse che si vuole (clic su un numero = mossa pronta che lo annulla, λ si cambia col cursore e il piano gira).
 *  Guidato: i sistemi delle schede, degli appunti e del compitino con l'ordine degli appunti (prima gli scalini, poi la ridotta, poi W = p + W₀).
 *  Prevedi: domande a caso, con la matrice come foglio di brutta. Sfida: obiettivi da raggiungere con le mosse contate.
 * Tutto esatto con AlgCore. ALGLAB.gauss = {mount(el, esito(tool, ok), dati), _core}; parte senza DOM provata in tests/lab_gauss_b4_test.js. */
(function (g) {
'use strict';
if (!g.AtlasAlgB4 && typeof require !== 'undefined') { require('../../../js/lab/lab.js'); require('../core/esatto.js'); require('../core/spazio.js'); require('../core/piano.js'); require('../core/righe.js'); require('../core/banco.js'); require('./atlante.js'); }
var C = g.AlgCore, B = g.AlgBanco, S3 = g.AlgSpazio, K = g.AtlasAlgB4._core, L = g.Lab || {}, V = C.V, fq = B.fq, fv = B.fv, fraz = B.fraz, fvh = B.fvh, UNO = BigInt(1);
var RIGA = ['#8f80ff', '#1fc7a0', '#ff9a6b', '#4ad2ff', '#ff86b7', '#d7b45a'], BIANCO = '#ffffff', ORO = '#ffd24a', VERDE = '#5fdca0', PAR = ['t', 's', 'u', 'v'];
function num(v) { return v.map(C.toNum); }
function seq(n) { var a = [], i; for (i = 0; i < n; i++) a.push(i); return a; }

/* ---------------------------------------------------------------- scritte */
/* x, y, z fino a 3 incognite, x, y, z, w con 4 (come nel compitino), x_1, x_2... da 5 in su */
function nomi(n) { return n <= 3 ? ['x', 'y', 'z'].slice(0, n) : n === 4 ? ['x', 'y', 'z', 'w'] : seq(n).map(function (i) { return 'x_' + (i + 1); }); }
function R(i) { return 'R_' + (i + 1); }
/* coefficiente davanti a una riga: "", "2", una frazione in colonna (HTML) o "(3/2)" (testo per i disegni) */
function coef(k, piana) { var a = C.abs(k); return C.eq(a, C.ONE) ? '' : a.d === UNO ? fq(a) : piana ? '(' + fq(a) + ')' : fraz(a); }
function scriviMossa(mv, piana) {
 if (mv.op === 'scambia') return R(mv.i) + ' ↔ ' + R(mv.j);
 if (mv.op === 'scala') return R(mv.i) + ' ← ' + (C.sgn(mv.k) < 0 ? '−' : '') + coef(mv.k, piana) + R(mv.i);
 return R(mv.i) + ' ← ' + R(mv.i) + (C.sgn(mv.k) < 0 ? ' − ' : ' + ') + coef(mv.k, piana) + R(mv.j);
}
function etichetta(mv) { return mv.op === 'scambia' ? '' : mv.op === 'scala' ? '× ' + (mv.k.d === UNO && C.sgn(mv.k) > 0 ? fq(mv.k) : '(' + fraz(mv.k) + ')') : (C.sgn(mv.k) < 0 ? '−' : '') + coef(mv.k) + R(mv.j); }
function nulla(r, n) { return r.slice(0, n).every(C.isZ); }
function equazione(r, n) { return nulla(r, n) ? '0 = ' + fq(r[n]) : B.equazione(r.slice(0, n), r[n], nomi(n)); }
/* "il 2", "l'1", "l'8" */
function il(x) { var t = fq(x); return (/^(1|11|8|8\d|8\d\d)(\/|$)/.test(t) ? 'l’' : 'il ') + t; }
function elenco(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }
function tabella(M, n, segna) { return B.mat(M, { barra: n, cl: function (i, j) { var p = pivot(M[i], n); return (j < n && j === p ? 'piv' : C.isZ(M[i][j]) ? 'zero' : '') + (segna !== undefined && segna === i ? ' nuovo' : ''); } }); }

/* ---------------------------------------------------------------- mosse */
function pivot(r, n) { for (var c = 0; c < n; c++) if (!C.isZ(r[c])) return c; return -1; }
/* λ che in R_i + λR_j annulla la colonna c (null se R_j ha 0 proprio lì) */
function annulla(M, i, j, c) { return C.isZ(M[j][c]) ? null : C.neg(C.div(M[i][c], M[j][c])); }
/* mossa che serve a chi clicca il numero in riga i, colonna c: lo annulla con la riga che ha lì il pivot, o porta a 1 il pivot → {mv} o {perche} */
function proponi(M, n, i, c) {
 if (c >= n) return { perche: 'Questo è il termine noto: si muove insieme alla sua riga.' };
 if (C.isZ(M[i][c])) return { perche: 'Qui c’è già uno 0.' };
 var J = seq(M.length).filter(function (j) { return j !== i && pivot(M[j], n) === c; }), mio = pivot(M[i], n) === c;
 if (J.length && (!mio || J[0] < i)) return { mv: { op: 'somma', i: i, j: J[0], k: annulla(M, i, J[0], c) } };
 if (mio) return C.eq(M[i][c], 1) ? { perche: 'È un pivot e vale già 1: usalo per annullare gli altri numeri della sua colonna.' } : { mv: { op: 'scala', i: i, k: C.div(1, M[i][c]) } };
 return { perche: 'Nessun’altra riga ha il pivot in questa colonna: per annullare questo numero ne serve una.' };
}
/* prossima mossa con l'ordine degli appunti: prima gli scalini, dall'alto in basso; poi, se il sistema è possibile, i pivot a 1 e gli zeri sopra, dal basso in alto */
function prossima(M, n) {
 var m = M.length, r = 0, c, i, P = [], salta = [];
 for (c = 0; c < n && r < m; c++) {
  var p = -1; for (i = r; i < m && p < 0; i++) if (!C.isZ(M[i][c])) p = i; if (p < 0) { salta.push(c); continue; }
  if (p !== r) return { mv: { op: 'scambia', i: r, j: p }, fase: 'giu', col: c, riga: r, salta: salta };
  for (i = r + 1; i < m; i++) if (!C.isZ(M[i][c])) return { mv: { op: 'somma', i: i, j: r, k: annulla(M, i, r, c) }, fase: 'giu', col: c, riga: r, salta: salta };
  P.push(c); r++; salta = [];
 }
 if (conta(M, n).male >= 0) return null;
 for (r = P.length - 1; r >= 0; r--) {
  c = P[r]; if (!C.eq(M[r][c], 1)) return { mv: { op: 'scala', i: r, k: C.div(1, M[r][c]) }, fase: 'su', col: c, riga: r, salta: [] };
  for (i = r - 1; i >= 0; i--) if (!C.isZ(M[i][c])) return { mv: { op: 'somma', i: i, j: r, k: C.neg(M[i][c]) }, fase: 'su', col: c, riga: r, salta: [] };
 }
 return null;
}
/* pivot, incognite libere e riga 0 = c di una matrice a scalini */
function conta(M, n) { var P = M.map(function (r) { return pivot(r, n); }), piv = P.filter(function (p) { return p >= 0; }), male = -1; M.forEach(function (r, i) { if (male < 0 && P[i] < 0 && !C.isZ(r[n])) male = i; }); return { piv: piv, libere: seq(n).filter(function (c) { return piv.indexOf(c) < 0; }), male: male }; }
/* che cosa succede alle rette o ai piani */
function geometria(M, M1, mv, n) {
 if (n !== 2 && n !== 3) return ''; var tre = n === 3, r = M1[mv.i], Z = seq(n).filter(function (c) { return C.isZ(r[c]); }), prima = M[mv.i];
 if (mv.op === 'scambia') return tre ? 'I piani restano gli stessi: cambia solo l’ordine delle equazioni.' : 'Le rette restano le stesse: cambia solo l’ordine delle equazioni.';
 if (mv.op === 'scala') return tre ? 'Il piano è lo stesso, scritto con numeri più semplici.' : 'La retta è la stessa, scritta con numeri più semplici.';
 if (nulla(r, n)) return C.isZ(r[n]) ? (tre ? 'I due piani coincidevano' : 'Le due rette coincidevano') + ': 0 = 0 non aggiunge niente.' : (tre ? 'I due piani sono paralleli' : 'Le due rette sono parallele') + ': non hanno punti comuni.';
 var s = (tre ? 'Il piano di ' : 'La retta di ') + R(mv.i) + ' gira intorno ' + (tre ? 'alla retta comune' : 'al punto comune') + ' con ' + R(mv.j), nuovi = Z.filter(function (c) { return !C.isZ(prima[c]); });
 if (!nuovi.length) return s + '.'; var N = nomi(n); return s + ' finché è ' + (tre ? 'parallelo ' + (Z.length > 1 ? 'agli assi ' + elenco(Z.map(function (c) { return N[c]; })) : 'all’asse ' + N[Z[0]]) : Z[0] === 0 ? 'orizzontale' : 'verticale') + '.';
}

/* ---------------------------------------------------------------- soluzioni */
/* W = x0 + span(base); per i sistemi impossibili base è vuota */
function risolvi(M, n) { var s = K.soluzioni(M, n); return s.base ? s : { tipo: 'nessuna', x0: null, base: [] }; }
/* "W = (2, 0, 0) + t(1, 2, 1)" in HTML */
function scriviW(s, n) { if (s.tipo === 'nessuna') return 'W = ∅'; if (s.tipo === 'unica') return 'W = {' + fvh(s.x0) + '}'; return 'W = ' + (C.isNull(s.x0) ? '' : fvh(s.x0) + ' + ') + s.base.map(function (v, i) { return PAR[i] + fvh(v); }).join(' + '); }
function nomeW(s, n) { return K.nomeInsieme(s.tipo === 'nessuna' ? -1 : s.base.length, n); }
/* generatori senza frazioni quando si può: v = (−1/2, 1) e v = (−1, 2) danno la stessa retta */
function intero(v) { return C.primitivo(v); }

/* la ricetta: [{t: che cosa si fa, r: risultato, mv, M: matrice dopo, prima, chiedi, w: che cosa mostra la figura}] */
function ricetta(M0, n) {
 var N = nomi(n), M = M0, E = [], q, giri = 0, su = false, col = -1;
 function dopo(mv) { var x = K.applica(M, mv).M; return x; }
 function rigaDopo(M1, mv) { return '<div>' + scriviMossa(mv) + (mv.op === 'scambia' ? '' : ' &nbsp;→&nbsp; ' + B.mat([M1[mv.i]], { barra: n, cl: function (i, j) { return C.isZ(M1[mv.i][j]) ? 'zero' : j === pivot(M1[mv.i], n) ? 'piv' : ''; } })) + '</div>'; }
 while ((q = prossima(M, n)) && giri++ < 90) {
  if (q.fase === 'su' && !su) { su = true; E.push(passoConta(M, n)); }
  var mv = q.mv, x = N[q.col], M1 = dopo(mv), a, t, chiedi = null, s = '', geo = geometria(M, M1, mv, n);
  if (q.salta.length && q.col !== col) s = 'Colonna ' + elenco(q.salta.map(function (c) { return N[c]; })) + ': da ' + R(q.riga) + ' in giù ci sono solo zeri, niente pivot. ';
  if (mv.op === 'scambia') t = s + 'Colonna ' + x + ': ' + R(mv.i) + ' ha 0, non può fare da pivot. Scambia con ' + R(mv.j) + '.';
  if (mv.op === 'scala') { a = M[mv.i][q.col]; t = 'Porta a 1 il pivot ' + fq(a) + ' di ' + R(mv.i) + ': per quale λ va moltiplicata la riga?'; chiedi = { forma: 'numero', att: mv.k, etichetta: 'λ', aiuto: 'λ·' + B.par(a) + ' deve fare 1.' }; }
  if (mv.op === 'somma') { a = M[mv.i][q.col]; var p = M[mv.j][q.col]; t = s + 'Colonna ' + x + ': annulla ' + il(a) + ' di ' + R(mv.i) + (q.fase === 'su' ? ', sopra il pivot 1 di ' : ' con il pivot ' + fq(p) + ' di ') + R(mv.j) + '. In ' + R(mv.i) + ' ← ' + R(mv.i) + ' + λ' + R(mv.j) + ' quanto vale λ?'; chiedi = { forma: 'numero', att: mv.k, etichetta: 'λ', aiuto: B.par(a) + ' + λ·' + B.par(p) + ' deve fare 0.' }; }
  E.push({ t: t, r: rigaDopo(M1, mv) + (geo ? '<div class="alg-geo">' + geo + '</div>' : ''), mv: mv, prima: M, M: M1, chiedi: chiedi, w: {} }); col = q.col; M = M1;
 }
 if (!su) E.push(passoConta(M, n));
 var k = conta(M, n); if (k.male >= 0) return E; var s0 = risolvi(M0, n), lib = k.libere;
 if (!lib.length) E.push({ t: 'Ogni riga dà il valore di un’incognita: scrivi la soluzione.', r: k.piv.map(function (c, i) { return N[c] + ' = ' + fraz(M[i][n]); }).join(', ') + ': la sola soluzione è <b>' + fvh(s0.x0) + '</b>.', chiedi: { forma: 'vettore', att: s0.x0, etichetta: '(' + N.join(', ') + ')', coord: N }, M: M, w: { W: 1 } });
 else {
  E.push({ t: 'Ricava le incognite con il pivot e dai un nome alle libere.', r: k.piv.map(function (c, i) { return N[c] + ' = ' + B.comb([[M[i][n], '']].concat(lib.map(function (f) { return [C.neg(M[i][f]), N[f]]; }))); }).concat(lib.map(function (f, i) { return N[f] + ' = ' + PAR[i]; })).join(', ') + ' &nbsp;(' + (lib.length > 1 ? 'libere' : 'libera') + ')', M: M, w: {} });
  var omog = M0.every(function (r) { return C.isZ(r[n]); }), G = s0.base;
  if (!omog) E.push({ t: 'Una soluzione particolare p: metti ' + (lib.length > 1 ? 'le libere uguali' : N[lib[0]] + ' uguale') + ' a 0.', r: 'p = <b>' + fvh(s0.x0) + '</b> (va bene qualsiasi altra soluzione).', chiedi: { forma: 'soluzione', att: M0, etichetta: 'p', coord: N }, M: M, w: { p: 1 } });
  E.push({ t: (omog ? 'Genera le soluzioni: ' : 'Ora W₀, con i termini noti uguali a 0: ') + (lib.length > 1 ? 'una libera alla volta uguale a 1, le altre 0.' : N[lib[0]] + ' = 1.'), r: G.map(function (v, i) { return 'v' + (G.length > 1 ? '_' + (i + 1) : '') + ' = <b>' + fvh(v) + '</b>'; }).join(', ') + (G.some(function (v) { return v.some(function (y) { return y.d !== UNO; }); }) ? ', oppure senza frazioni ' + G.map(function (v) { return fvh(intero(v)); }).join(', ') : ''), chiedi: G.length > 1 ? { forma: 'base', att: G, etichetta: 'un vettore per riga', righe: G.length, colonne: n } : { forma: 'direzione', att: G[0], etichetta: 'v', coord: N }, M: M, w: { W0: 1 } });
  E.push({ t: 'L’insieme delle soluzioni.', r: '<b>' + scriviW(s0, n) + '</b>, ' + (n < 4 ? nomeW(s0, n) + (omog ? ' per l’origine' : '') : 'con ' + (G.length > 1 ? G.length + ' parametri' : 'un parametro')) + (omog ? '.' : ': W = p + W₀, cioè W₀ spostato di p.'), M: M, w: { W: 1 } });
 }
 E.push({ t: 'Controlla nel sistema di partenza.', r: controllo(M0, n, s0), M: M, w: {} });
 return E;
}
function passoConta(M, n) {
 var k = conta(M, n), N = nomi(n), l = k.libere.length, r;
 if (k.male >= 0) r = R(k.male) + ' dice <b>0 = ' + fq(M[k.male][n]) + '</b>, falso: il sistema è <b>impossibile</b>, W = ∅.' + (n === 3 ? ' Nessun punto sta su tutti i piani.' : n === 2 ? ' Nessun punto sta su tutte le rette.' : '');
 else r = 'Pivot su ' + elenco(k.piv.map(function (c) { return N[c]; })) + ', nessuna riga 0 = c. Incognite ' + n + ' − pivot ' + k.piv.length + ' = <b>' + l + '</b> ' + (l === 1 ? 'variabile libera (' + N[k.libere[0]] + ')' : 'variabili libere' + (l ? ' (' + elenco(k.libere.map(function (c) { return N[c]; })) + ')' : '')) + ': ' + (l ? 'infinite soluzioni' + (n < 4 ? ', ' + K.nomeInsieme(l, n) : '') : 'una sola soluzione') + '.';
 return { t: 'La matrice è <b>a scalini</b>: fermati e leggi. ' + (k.male >= 0 ? 'C’è una riga 0 = c con c ≠ 0?' : 'Quante sono le variabili libere?'), r: r, chiedi: k.male >= 0 ? null : { forma: 'numero', att: C.Q(l), etichetta: 'variabili libere', aiuto: 'incognite meno pivot.' }, M: M, w: {}, conta: true };
}
function controllo(M0, n, s) {
 var omog = M0.every(function (r) { return C.isZ(r[n]); }), o = [];
 function prova(x, noti) { return M0.map(function (r) { return B.esteso(r.slice(0, n), x) + ' = ' + fraz(noti ? r[n] : C.ZERO); }).join('<br>'); }
 if (s.tipo === 'unica' || !omog) o.push((s.tipo === 'unica' ? '' : 'p nel sistema: <br>') + prova(s.x0, true)); if (s.base.length) o.push((s.base.length > 1 ? 'I generatori' : 'v') + ' nel sistema con i termini noti 0:<br>' + s.base.map(function (v) { return prova(v, false); }).join('<br>'));
 return o.join('<br>');
}

/* ---------------------------------------------------------------- figura */
function lun(v) { return Math.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); }
/* punto di W più vicino all'origine (in numeri): lì si centrano i piani */
function centroW(s, n) {
 if (s.tipo === 'nessuna') return seq(n).map(function () { return 0; }); var p = num(s.x0), Q = [], i;
 s.base.map(num).forEach(function (v) { Q.forEach(function (q) { var k = v.reduce(function (a, x, j) { return a + x * q[j]; }, 0); v = v.map(function (x, j) { return x - k * q[j]; }); }); var l = lun(v); if (l > 1e-9) Q.push(v.map(function (x) { return x / l; })); });
 for (i = 0; i < Q.length; i++) { var k = p.reduce(function (a, x, j) { return a + x * Q[i][j]; }, 0); p = p.map(function (x, j) { return x - k * Q[i][j]; }); } return p;
}
/* mezzo lato dello spazio che fa vedere le soluzioni e i piani */
function grandezza(M, n) {
 var s = risolvi(M, n), c = centroW(s, n), m = Math.max.apply(null, c.map(Math.abs)) * 1.3; M.forEach(function (r) { var a = lun(num(r.slice(0, n))); if (a > 0) m = Math.max(m, Math.abs(C.toNum(r[n])) / a * 1.12); }); return S3.semilato(Math.max(n === 2 ? 4 : 3, Math.min(m, 400)));
}
/* d = {righe: [[numeri]], ids, n, E, c: centro dei piani, prova: {r, s}, asse: {p, v}, s: soluzioni, w: {W, p, W0, t}, nomeP: scritta del punto se non va bene quella esatta} → oggetti per AlgSpazio o AlgPiano */
function figura(d) {
 var n = d.n, tre = n === 3, O = [], lato = d.E * 0.86, c = d.c || seq(n).map(function () { return 0; }), w = d.w || {}, s = d.s;
 function lastra(r, col, nome, q, alfa) {
  var a = r.slice(0, n), l = lun(a), b = r[n]; if (l < 1e-9) return; var dist = Math.abs(a.reduce(function (z, x, j) { return z + x * c[j]; }, 0) - b) / l, via = Math.max(0, 1 - Math.max(0, dist / d.E - 1.05) / 0.5); if (via <= 0.02) return;
  if (tre) O.push({ t: 'piano', n: a, d: b, c: col, s: via > 0.6 ? nome : '', centro: c, r: lato * q, alfa: alfa * via }); else { var k = b / (l * l); O.push({ t: 'retta', p: [a[0] * k, a[1] * k], v: [-a[1] / l, a[0] / l], c: col, s: via > 0.6 ? nome : '', alfa: via < 1 ? via : undefined, tr: alfa < 0.25, sp: 3.4 }); }
 }
 d.righe.forEach(function (r, i) { lastra(r, RIGA[d.ids[i]], R(i), 1 - 0.07 * i, d.righe.length > 3 ? 0.26 : 0.32); });
 if (tre && O.length < 4) O.slice().forEach(function (a, i, T) { T.slice(i + 1).forEach(function (z) { var q = S3.taglio(a, z); if (q) O.push({ t: 'segmento', a: q[0], b: q[1], c: '#dfe6ff', sp: 1.8, sottile: true, alfa: 0.75 }); }); });
 if (d.asse) O.push(tre ? { t: 'retta', p: d.asse.p, v: d.asse.v, c: BIANCO, sp: 2.6, tr: true } : { t: 'punto', p: d.asse.p, c: BIANCO, cavo: true, r: 6 });
 if (d.prova) lastra(d.prova.r, ORO, d.prova.s, 0.8, 0.2);
 if (!s || s.tipo === 'nessuna') return O; var x0 = num(s.x0), G = s.base.map(num), zero = seq(n).map(function () { return 0; });
 if (w.W0 && G.length && !C.isNull(s.x0)) { if (G.length === 1) O.push({ t: 'retta', p: zero, v: G[0], c: VERDE, s: 'W₀', sp: 3, tr: true }); else if (tre && G.length === 2) O.push({ t: 'piano', n: S3.vet(G[0], G[1]), d: 0, c: VERDE, s: 'W₀', centro: zero, r: lato * 0.8, alfa: 0.18 }); }
 if (w.W0) G.slice(0, 2).forEach(function (v, i) { O.push({ t: 'vettore', v: v, c: VERDE, s: G.length > 1 ? 'v_' + (i + 1) : 'v' }); });
 if (w.W) {
  if (!G.length) O.push({ t: 'punto', p: x0, c: BIANCO, r: 8, forte: true, s: d.nomeP || fv(s.x0) });
  else if (G.length === 1) O.push({ t: 'retta', p: x0, v: G[0], c: BIANCO, sp: 5, s: 'W' });
  else if (G.length === 2) O.push(tre ? { t: 'piano', n: S3.vet(G[0], G[1]), d: S3.sca(S3.vet(G[0], G[1]), x0), c: BIANCO, s: 'W', centro: c, r: lato * 0.72, alfa: 0.3 } : { t: 'tutto', c: BIANCO, alfa: 0.14 });
  else O.push({ t: 'scritta', p: zero, c: BIANCO, s: 'W = tutto lo spazio' });
 }
 if (w.p && G.length) { O.push({ t: 'vettore', v: x0, c: ORO, s: 'p' }); }
 if (w.t !== undefined && G.length) { var q = x0.map(function (x, j) { return x + w.t * G[0][j]; }); O.push({ t: 'vettore', a: x0, v: G[0].map(function (x) { return x * w.t; }), c: VERDE, s: 'tv', meta: true }, { t: 'punto', p: q, c: BIANCO, s: 'p + tv', forte: true }); }
 return O;
}
/* retta (o punto) comune a due righe in numeri: {p, v}, null se sono parallele */
function comune(a, b, n) {
 if (n === 2) { var D = a[0] * b[1] - a[1] * b[0]; return Math.abs(D) < 1e-9 ? null : { p: [(a[2] * b[1] - a[1] * b[2]) / D, (a[0] * b[2] - a[2] * b[0]) / D] }; }
 var v = S3.vet(a, b), q = S3.sca(v, v); if (q < 1e-12) return null; return { p: S3.per(S3.som(S3.per(S3.vet(b, v), a[3]), S3.per(S3.vet(v, a), b[3])), 1 / q), v: v };
}

/* tre o più piani diversi paralleli alla stessa retta (un prisma): quella direzione, così si guardano quasi di taglio; se no null */
function prisma(F) {
 var N = F.map(function (r) { return S3.ver(r.slice(0, 3)); }).filter(function (a) { return lun(a) > 0; }), D = []; N.forEach(function (a) { if (!D.some(function (b) { return lun(S3.vet(a, b)) < 1e-6; })) D.push(a); }); if (D.length < 3) return null;
 var v = S3.ver(S3.vet(D[0], D[1])); return D.every(function (a) { return Math.abs(S3.sca(a, v)) < 1e-6; }) ? v : null;
}

/* ---------------------------------------------------------------- sistemi delle schede, degli appunti e del compitino */
function S(id, gr, nome, testo) { return { id: id, gr: gr, nome: nome, testo: testo }; }
var S4 = 'Scheda sett. 4, es. 6', AP = 'Appunti', CO = 'Compitino 18/02/2026', S5 = 'Scheda sett. 5';
var SISTEMI = [
 S('C1', AP, 'es. 4.9 (p. 36)', '1 1 1 | 6\n2 3 1 | 11\n1 2 3 | 14'), S('C2', AP, 'es. 4.10 (p. 36)', '1 1 1 | 2\n2 2 2 | 4\n1 -1 1 | 0'), S('C3', AP, 'es. 5.2 (p. 40)', '1 2 -5 | 2\n2 -3 4 | 4\n4 1 -6 | 8'),
 S('sc', AP, 'p. 36 · serve uno scambio', '0 1 1 | 2\n1 1 0 | 3'), S('imp', AP, 'p. 36 · sistema impossibile', '1 1 1 | 2\n2 2 2 | 5'), S('C4', AP, 'es. 5.7 (p. 44) · A(x, y) = (7, 3)', '1 2 | 7\n0 1 | 3'), S('C5', AP, 'es. 6.5 (p. 52)', '1 2 -1 | 0\n2 4 -2 | 0'), S('C6', AP, 'note di D’Adderio, es. 7.1', '1 2 -3 | 0\n2 5 2 | 0\n3 -1 -4 | 0'),
 S('S4.6a', S4, '6a · in R²', '2 1 | 0'), S('S4.6b', S4, '6b · la stessa equazione in R³', '2 1 0 | 0'), S('S4.6d', S4, '6d · in R³', '3 1 -1 | 0\n0 1 1 | 0'), S('S4.6f', S4, '6f · in R³', '1 1 -1 | 0\n1 -1 1 | 0\n1 -1 -1 | 0'), S('S4.6g', S4, '6g · 4 equazioni in R³', '3 -2 2 | 0\n2 1 -3 | 0\n5 -3 -1 | 0\n8 -5 1 | 0'),
 S('S4.6h', S4, '6h · in R²', '2 5 | -8\n3 -2 | 26'), S('S4.6i', S4, '6i · le stesse equazioni in R³', '2 5 0 | -8\n3 -2 0 | 26'), S('S4.6j', S4, '6j · in R³', '5 -3 7 | 12\n15 -9 8 | 10'), S('S4.6k', S4, '6k · 4 equazioni in R³', '1 1 1 | 0\n2 1 -1 | -3\n-1 -2 -4 | -3\n2 0 -4 | -6'), S('S4.6l', S4, '6l · con n = 4', '1 1 1 1 | 1\n1 2 2 2 | 2\n1 2 3 3 | 3\n1 2 3 4 | 4'),
 S('S5.1c', S5, 'es. 1c con λ = −2', '1 -2 | 1\n2 -1 | -1\n1 1 | -2'), S('S5.1c-3', S5, 'es. 1c con λ = 3', '1 -2 | 1\n2 -1 | -1\n1 1 | 3'), S('S5.3', S5, 'es. 3 · punti fissi: (b − I)v = 0', '1 3 | 0\n3 9 | 0'),
 S('ex-P1-20260218v1-4', CO, 'domanda 4, versione 1', '1 1 -1 0 | 0\n0 1 0 1 | 0\n0 0 1 1 | 0'), S('ex-P1-20260218v2-4', CO, 'domanda 4, versione 2', '1 -1 -1 0 | 0\n0 1 0 1 | 0\n0 0 1 1 | 0'), S('ex-P1-20260218v3-4', CO, 'domanda 4, versione 3', '1 1 -1 0 | 0\n0 1 0 -1 | 0\n0 0 1 1 | 0'), S('ex-P2-20260218-2U', CO, 'es. 2, il sottospazio U', '1 0 1 -2 1 | 0\n0 1 -1 -1 0 | 0\n2 1 0 0 -1 | 0')
];
function sistema(id) { return SISTEMI.filter(function (s) { return s.id === id || 'b4-' + s.id === id; })[0]; }
function leggi(s) { return K.parseSistema(s.testo); }

/* ---------------------------------------------------------------- domande a caso */
var TIPI = [['esito', 'quante soluzioni'], ['unica', 'trovare la soluzione'], ['lambda', 'il λ giusto'], ['errore', 'trova l’errore'], ['forma', 'a scalini o ridotta?'], ['liberi', 'variabili libere'], ['particolare', 'una soluzione particolare'], ['omogeneo', 'sistema omogeneo']];
function caso(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function uno(a) { return a[Math.floor(Math.random() * a.length)]; }
/* matrice a scalini raggiunta con l'ordine degli appunti */
function scalini(M, n) { var q, k = 0; while ((q = prossima(M, n)) && q.fase === 'giu' && k++ < 60) M = K.applica(M, q.mv).M; return M; }
function ridotta(M, n) { return C.rref(M, n).R; }
function domanda(tipo) {
 var e, d = { tipo: tipo, foglio: true }, s, i, j, c, k, r, r1, w;
 if (tipo === 'esito' || tipo === 'unica' || tipo === 'liberi' || tipo === 'particolare' || tipo === 'omogeneo') {
  e = K.genGauss(tipo); d.M = e.M; d.n = e.n; d.tool = e.tool; s = risolvi(e.M, e.n); w = scalini(e.M, e.n); var k0 = conta(w, e.n), N = nomi(e.n);
  if (tipo === 'esito') { d.testo = 'Quante soluzioni ha questo sistema? Puoi usare la matrice come foglio di brutta: la figura compare dopo la risposta.'; d.opz = ['nessuna', 'una sola', 'infinite']; d.ok = e.ok; }
  if (tipo === 'unica') { d.testo = 'Il sistema ha una sola soluzione: trovala con Gauss.'; d.forma = 'vettore'; d.att = s.x0; d.etichetta = '(' + N.join(', ') + ')'; d.coord = N; }
  if (tipo === 'liberi') { d.testo = 'Il sistema ha soluzioni. Quante sono le variabili libere?'; d.forma = 'numero'; d.att = C.Q(s.base.length); d.etichetta = 'variabili libere'; }
  if (tipo === 'particolare') { d.testo = 'Il sistema ha infinite soluzioni: scrivine una qualsiasi.'; d.forma = 'soluzione'; d.att = e.M; d.sol = 'per esempio ' + fvh(s.x0); d.etichetta = 'p'; d.coord = N; }
  if (tipo === 'omogeneo') { d.testo = 'Le soluzioni di questo sistema omogeneo sono una retta per l’origine: scrivi un suo direttore (va bene ogni multiplo).'; d.forma = 'direzione'; d.att = s.base[0]; d.sol = fvh(intero(s.base[0])) + ' e i suoi multipli'; d.etichetta = 'v'; d.coord = N; }
  d.spiega = 'A scalini: ' + tabella(w, e.n) + (k0.male >= 0 ? '<br>' + R(k0.male) + ' dice 0 = ' + fq(w[k0.male][e.n]) + ': impossibile.' : '<br>Pivot su ' + elenco(k0.piv.map(function (x) { return N[x]; })) + (k0.libere.length ? ', ' + (k0.libere.length > 1 ? 'libere ' : 'libera ') + elenco(k0.libere.map(function (x) { return N[x]; })) : ', nessuna libera') + '.<br>' + scriviW(s, e.n) + ': ' + nomeW(s, e.n) + '.'); return d;
 }
 do { s = K.genSistema(uno(['unica', 'infinite', 'nessuna']), uno([2, 3, 3])); d.M = s.M; d.n = s.n; d.tool = 'gsol'; j = caso(0, d.M.length - 1); i = caso(0, d.M.length - 1); c = pivot(d.M[j], d.n); } while (i === j || c < 0 || C.isZ(d.M[i][c]) || d.M.length < 2); N = nomi(d.n);
 if (tipo === 'lambda') { k = annulla(d.M, i, j, c); d.foglio = false; d.testo = 'Nella mossa ' + R(i) + ' ← ' + R(i) + ' + λ' + R(j) + ', quale λ annulla il coefficiente di ' + N[c] + ' in ' + R(i) + '?'; d.forma = 'numero'; d.att = k; d.etichetta = 'λ'; d.segna = { su: i, da: j }; r = K.applica(d.M, { op: 'somma', i: i, j: j, k: k }).M[i]; d.spiega = B.par(d.M[i][c]) + ' + λ·' + B.par(d.M[j][c]) + ' = 0 dà λ = ' + fraz(k) + '. ' + R(i) + ' diventa ' + B.mat([r], { barra: d.n }) + '.'; return d; }
 if (tipo === 'errore') {
  do { k = C.Q(uno([-3, -2, -1, 1, 2, 3])); r = K.applica(d.M, { op: 'somma', i: i, j: j, k: k }).M[i]; r1 = r.slice(); c = caso(0, d.n + 1); if (c > d.n) break; /* gli sbagli tipici: il segno, il termine noto lasciato com'era, λ dimenticato */ r1[c] = uno([C.sub(d.M[i][c], C.mul(k, d.M[j][c])), d.M[i][c], C.add(d.M[i][c], d.M[j][c]), C.neg(r[c])]); } while (C.eq(r1[c], r[c]) || C.isZ(k));
  var m = { op: 'somma', i: i, j: j, k: k }; d.foglio = false; d.segna = { su: i, da: j }; d.riga = r1; d.mv = m; d.testo = 'Qualcuno ha fatto ' + scriviMossa(m, true) + ' e ha scritto per ' + R(i) + ' la riga (' + r1.slice(0, d.n).map(fq).join('  ') + ' | ' + fq(r1[d.n]) + '). Dov’è l’errore?'; d.opz = N.map(function (x) { return 'nel coefficiente di ' + x; }).concat(['nel termine noto', 'non ci sono errori']); d.ok = c; d.vera = r;
  d.spiega = 'La riga giusta è ' + B.mat([r], { barra: d.n, cl: function (a, q) { return c <= d.n && q === c ? 'nuovo' : ''; } }) + (c <= d.n ? ': ' + B.par(d.M[i][c]) + ' + ' + B.par(k) + '·' + B.par(d.M[j][c]) + ' = ' + fraz(r[c]) + '.' : ': ogni numero è stato cambiato bene, termine noto compreso.'); return d;
 }
 /* forma */
 i = caso(0, 2); w = i === 0 ? d.M : i === 1 ? scalini(d.M, d.n) : ridotta(d.M, d.n); if (conta(scalini(d.M, d.n), d.n).male >= 0 && i === 2) w = scalini(d.M, d.n); d.M = w; d.foglio = false; d.tool = 'gforma'; var f = K.forma(w, d.n); if (f.contraddizioni) return domanda(tipo);
 d.testo = 'Com’è questa matrice? (Guarda solo i coefficienti, a sinistra della barra.)'; d.opz = ['non è a scalini', 'a scalini, ma non ridotta', 'a scalini ridotta']; d.ok = f.ridotta ? 2 : f.scalini ? 1 : 0; d.spiega = perche(w, d.n); return d;
}
/* perché una matrice è o non è a scalini, o ridotta (condizioni degli appunti, p. 36 e 40) */
function perche(M, n) {
 var P = M.map(function (r) { return pivot(r, n); }), i, k, u = -1, su = -1; function cond(x) { return x + 1; }
 for (i = 0; i < M.length; i++) { if (P[i] < 0) { for (k = i + 1; k < M.length; k++) if (P[k] >= 0) return R(cond(i) - 1) + ' è nulla ma sotto ci sono righe non nulle.'; continue; } if (P[i] <= u) return 'Il pivot di ' + R(i) + ' non è più a destra di quello di ' + R(su) + '.'; u = P[i]; su = i; }
 for (i = 0; i < M.length; i++) if (P[i] >= 0 && !C.eq(M[i][P[i]], 1)) return 'Ogni pivot è più a destra del precedente, ma quello di ' + R(i) + ' vale ' + fq(M[i][P[i]]) + ', non 1.';
 for (i = 0; i < M.length; i++) if (P[i] >= 0) for (k = 0; k < i; k++) if (!C.isZ(M[k][P[i]])) return 'I pivot sono 1, ma sopra quello di ' + R(i) + ' c’è un ' + fq(M[k][P[i]]) + ': nella ridotta la colonna di un pivot ha solo zeri altrove.';
 return 'Pivot uguali a 1, ognuno più a destra del precedente, e zeri in tutto il resto della loro colonna: è la ridotta.';
}

/* ---------------------------------------------------------------- sfide: prova(st) → [riuscita, che cosa manca]; vai = mosse che portano alla soluzione */
function mo(op, i, j, k) { var m = { op: op, i: i - 1 }; if (op !== 'scala') m.j = j - 1; if (op !== 'scambia') m.k = C.parseQ(String(k)); return m; }
function frazioni(M) { return M.some(function (r) { return r.some(function (x) { return x.d !== UNO; }); }); }
var SFIDE = [
 { nome: 'Lo zero al posto del pivot', testo: 'Porta la matrice <b>a scalini con una sola mossa</b>.', tool: 'gsol', sis: '0 1 1 | 2\n1 1 0 | 3', max: 1, aiuto: 'Un pivot non può essere 0: qual è la mossa che cambia l’ordine delle righe?', spiega: 'Basta R_1 ↔ R_2: ora i pivot sono sulla x e sulla y.', vai: [mo('scambia', 1, 2)], prova: function (s) { return [K.forma(s.M, s.n).scalini, 'La matrice non è ancora a scalini.']; } },
 { nome: 'Tre mosse', testo: 'Porta la matrice <b>a scalini in 3 mosse</b> al massimo.', tool: 'gsol', sis: '1 1 1 | 6\n2 3 1 | 11\n1 2 3 | 14', max: 3, aiuto: 'Prima gli zeri sotto il pivot di R_1 (due mosse), poi quello sotto il pivot di R_2.', spiega: 'È l’esempio 4.9 degli appunti: R_2 − 2R_1, R_3 − R_1, R_3 − R_2.', vai: [mo('somma', 2, 1, -2), mo('somma', 3, 1, -1), mo('somma', 3, 2, -1)], prova: function (s) { return [K.forma(s.M, s.n).scalini, 'La matrice non è ancora a scalini.']; } },
 { nome: 'Niente frazioni', testo: 'Porta la matrice alla <b>ridotta senza far mai comparire una frazione</b>.', tool: 'gsol', sis: '2 3 | 8\n1 1 | 3', max: 6, aiuto: 'Con il pivot 2 servirebbe λ = −1/2. In quale riga c’è già un 1 pronto a fare da pivot?', spiega: 'Con R_1 ↔ R_2 il pivot è 1 e i λ sono interi.', vai: [mo('scambia', 1, 2), mo('somma', 2, 1, -2), mo('somma', 1, 2, -1)], prova: function (s) { return [K.forma(s.M, s.n).ridotta && !s.storia.some(function (x) { return frazioni(x.M); }), s.storia.some(function (x) { return frazioni(x.M); }) ? 'È comparsa una frazione: ricomincia.' : 'Non è ancora la ridotta.']; } },
 { nome: 'Senza rovinare lo zero', testo: 'Con <b>una sola mossa</b> annulla il coefficiente di y in R_3, senza far tornare la x.', tool: 'gsol', sis: '1 2 1 | 4\n0 1 -1 | 1\n0 3 2 | 8', max: 1, aiuto: 'Se usi R_1 rientra anche la sua x. Quale riga ha già 0 nella colonna x?', spiega: 'R_3 ← R_3 − 3R_2: R_2 ha 0 nella colonna x, quindi quello zero non si tocca.', vai: [mo('somma', 3, 2, -3)], prova: function (s) { return [C.isZ(s.M[2][0]) && C.isZ(s.M[2][1]), C.isZ(s.M[2][0]) ? 'Il coefficiente di y in R_3 è ' + fq(s.M[2][1]) + '.' : 'In R_3 è tornata la x.']; } },
 { nome: 'Smascheralo', testo: 'Questo sistema è impossibile: fai comparire la riga <b>0 = c</b> in 2 mosse al massimo.', tool: 'gesito', sis: '1 2 -1 | 1\n1 0 1 | 2\n2 2 0 | 5', max: 2, aiuto: 'Confronta R_3 con la somma di R_1 e R_2.', spiega: 'R_3 − R_1 − R_2 dà 0 = 2: a due a due i piani si tagliano, ma le tre rette comuni sono parallele.', vai: [mo('somma', 3, 1, -1), mo('somma', 3, 2, -1)], prova: function (s) { return [K.forma(s.M, s.n).contraddizioni > 0, 'Nessuna riga dice ancora 0 = c.']; } },
 { nome: 'Rendilo possibile', testo: 'I tre piani formano un prisma. Sposta il piano di R_3 (trascinalo, o cambia il suo termine noto) finché il sistema <b>ha soluzioni</b>.', tool: 'gesito', sis: '1 1 1 | 3\n1 -1 1 | 1\n2 0 2 | 7', max: 0, muovi: 2, aiuto: 'I coefficienti di R_3 sono la somma di quelli di R_1 e R_2: e i termini noti?', spiega: 'Serve il termine noto 3 + 1 = 4: R_3 diventa R_1 + R_2 e i tre piani passano per la stessa retta.', metti: 4, prova: function (s) { return [risolvi(s.M, s.n).tipo !== 'nessuna', 'I tre piani non hanno ancora punti in comune.']; } }
];

/* ================================================================ interfaccia */
var CSS = '.alg-geo{color:var(--mu);font-size:.95rem}.alg-pal{margin:0 0 8px}.alg-tag{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:2px 0 6px;min-height:26px;padding:0;list-style:none}.alg-tag li{border:1px solid var(--bd2);border-radius:999px;padding:1px 10px;font-size:.88rem;color:var(--mu)}.alg-tag li.si{border-color:var(--ok);color:#c9f7df}.alg-tag li.no{border-color:var(--rv);color:#ffc48f}.alg-ann{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:6px 0}.alg-prv{margin:6px 0;overflow-x:auto}.alg-sto{list-style:none;margin:0;padding:0}.alg-sto li{padding:6px 0;border-top:1px solid var(--bd);overflow-x:auto}.alg-sto li:first-child{border-top:0}.alg-vuoto{color:var(--mu);text-align:center;padding:14px 10px;margin:0}';
function stile() { var D = g.document; if (D && !D.getElementById('algausscss')) { var s = D.createElement('style'); s.id = 'algausscss'; s.textContent = CSS; D.head.appendChild(s); } }

function mount(el, esito, dati) {
 B.stile(); stile(); var P2 = g.AlgPiano, h = L.h;
 var st = { M0: null, M: null, n: 3, ids: [], storia: [], modo: 'esplora', es: 'C1', k: 0, w: {}, d: null, sf: null, mossa: { op: 'somma', i: 1, j: 0, k: C.Q(-2) }, prova: false, anim: null, ultima: -1, t: null, par: false }, ric = [], quiz, sfide, tav, PS = null, E0 = 5;
 var b = L.banco(el, { intro: 'Le righe della matrice cambiano, le soluzioni no. Fai le mosse e guarda che cosa succede alle equazioni: con 3 incognite sono piani, con 2 sono rette.', modi: ['esplora', 'Guidato', 'prevedi', 'sfida'], modo: 'esplora', onModo: modo });
 var palco = h('div', { class: 'alg-pal' }), tag = h('ul', { class: 'alg-tag', 'aria-label': 'Come è la matrice' }), fig = h('div'), vuoto = h('p', { class: 'alg-vuoto' }); b.sx.appendChild(palco); b.sx.appendChild(tag); b.sx.appendChild(fig); b.sx.appendChild(vuoto);
 var posto = h('div', { style: 'display:contents' }), info = h('div'), storia = h('ol', { class: 'alg-sto' }); b.sotto.appendChild(posto);

 /* ----- figura: spazio con 3 incognite, piano con 2, niente da 4 in su ----- */
 function riserva() { return 100 + (palco.offsetHeight || 170) + (tag.offsetHeight || 30); }
 var S = { 3: S3.vista(scena('I piani del sistema', 'gauss_3d', 3)), 2: P2.vista(scena('Le rette del sistema', 'gauss_2d', 2)) };
 /* le due figure esistono sempre: quella che non serve resta nascosta e vuota */
 function scena(nome, file, n) { function se(f, no) { return function () { return st.n === n ? f() : no; }; } return { nome: nome, file: file, E: 5, oggetti: se(oggetti, []), maniglie: se(maniglie, []), descrivi: se(descrivi, ''), legenda: se(legenda, []), riserva: riserva, quota: 0.36 }; }
 fig.appendChild(S[3].el); fig.appendChild(S[2].el);
 function ora() { return S[st.n]; }
 function righe() { // righe in numeri, con quella che si sta muovendo a metà strada
  var A = st.anim, M = A ? A.da : st.M, F = M.map(num); if (A && A.mv.op === 'somma') { var k = C.toNum(A.mv.k) * A.f; F[A.mv.i] = F[A.mv.i].map(function (x, c) { return x + k * F[A.mv.j][c]; }); } return { F: F, ids: A ? A.ids : st.ids };
 }
 function mostraW() { if (coperta()) return {}; if (st.modo === 'Guidato') return st.w; if (st.modo === 'sfida') return { W: 1 }; return st.par ? { W: 1, p: 1, W0: 1, t: st.t === null ? undefined : st.t } : { W: 1 }; }
 function coperta() { return st.modo === 'prevedi' && !(st.d && st.d.chiusa); }
 function oggetti() {
  if (coperta() || !st.M) return []; var q = righe(), s = risolvi(st.M0, st.n), d = { righe: q.F, ids: q.ids, n: st.n, E: ora().E, c: centroW(s, st.n), s: s, w: mostraW() }, m = st.mossa;
  if (st.prova && !st.anim && m.op === 'somma' && m.k && m.i !== m.j && st.M[m.i] && st.M[m.j]) { var F = q.F, k = C.toNum(m.k); d.prova = { r: F[m.i].map(function (x, c) { return x + k * F[m.j][c]; }), s: scriviMossa(m, true).split('← ')[1] }; d.asse = comune(F[m.i], F[m.j], st.n); }
  if (st.anim && st.anim.mv.op === 'somma') d.asse = comune(num(st.anim.da[st.anim.mv.i]), num(st.anim.da[st.anim.mv.j]), st.n); return figura(d);
 }
 function maniglie() { // nella sfida "Rendilo possibile" si sposta il piano lungo la normale
  if (st.modo !== 'sfida' || !st.sf || st.sf.muovi === undefined || st.anim) return []; var i = st.sf.muovi, r = st.M[i], a = num(r.slice(0, st.n)), q = S3.sca(a, a), p = [0, 0, 0]; p = S3.som(p, S3.per(a, 0));
  return [{ id: 'd', nome: 'piano di R' + (i + 1), su: { p: p, v: a }, t: C.toNum(r[st.n]) / q, passo: 1 / q, da: -12 / q, a: 12 / q, valore: function () { return 'termine noto ' + fq(st.M[i][st.n]); }, metti: function (t) { termine(i, C.q(Math.round(t * q))); } }];
 }
 function legenda() { if (coperta() || !st.M) return []; var A = st.anim, M = st.M, R0 = !ora().S.stretta ? [] : M.map(function (r, i) { return nulla(r, st.n) ? null : [RIGA[st.ids[i]], st.n === 3 ? 'piano' : 'retta', R(i) + ': ' + (A && A.mv.i === i && A.mv.op !== 'scambia' ? '…' : equazione(r, st.n))]; }), w = mostraW(), s = risolvi(st.M0, st.n); if (w.W && s.tipo !== 'nessuna') R0.push([BIANCO, s.base.length === 0 ? 'punto' : s.base.length === 1 ? 'retta' : 'piano', scriviW(s, st.n)]); return R0; }
 function descrivi() { if (coperta()) return 'figura coperta fino alla risposta.'; if (!st.M) return ''; var s = risolvi(st.M0, st.n), t = st.M.map(function (r, i) { return 'R' + (i + 1) + ': ' + equazione(r, st.n); }).join('; '); return t + (mostraW().W ? '; soluzioni: ' + (s.tipo === 'nessuna' ? 'nessuna' : nomeW(s, st.n) + ', ' + K.descriviSol(s, st.n)) : '') + '.'; }

 /* ----- la matrice ----- */
 function classe(i, j) {
  var r = st.M[i], p = pivot(r, st.n), c = ''; if (p < 0) return !C.isZ(r[st.n]) ? 'male' : 'spento'; if (st.modo === 'prevedi' && st.d && !st.d.chiusa && st.d.tipo === 'forma') return '';
  if (j === p) c = 'piv'; else if (j < p) c = 'zi'; else if (j < st.n && C.isZ(r[j])) c = 'spento'; if (st.ultima && st.ultima.i === i && st.ultima.c.indexOf(j) >= 0 && c !== 'piv') c += ' nuovo'; return c;
 }
 function colori() { return st.ids.map(function (k) { return RIGA[k]; }); }
 function tavolo() {
  if (tav && tav.n === st.n && tav.libera === libera()) { tav.metti(st.M, { colori: colori() }); return; } palco.innerHTML = '';
  tav = g.AlgRighe.tavola({ M: st.M, barra: st.n, nomi: nomi(st.n), colori: colori(), scrivi: fraz, leggi: fq, classe: classe, eq: function (i) { return equazione(st.M[i], st.n); }, clic: libera() ? clic : null, sposta: libera() ? function (i, j) { fai({ op: 'scambia', i: i, j: j }); } : null, riga: function (i) { var m = st.mossa; if (i === m.j) m.j = m.i; m.i = i; prova(); } }); tav.n = st.n; tav.libera = libera(); palco.appendChild(tav.el);
 }
 /* le mosse a mano: sempre in Esplora e nelle sfide, come brutta copia nelle domande che la prevedono */
 function libera() { return st.modo === 'esplora' || st.modo === 'sfida' && !(st.sf && st.sf.max === 0) || st.modo === 'prevedi' && !!(st.d && st.d.foglio); }
 function clic(i, c) {
  tav.finisci(); var q = proponi(st.M, st.n, i, c); if (!q.mv) { avviso(q.perche); return; }
  if (st.modo === 'esplora') { st.mossa = completa(q.mv); prova(); avviso(''); } else { var k0 = st.mossa.k; st.mossa = completa(q.mv); st.mossa.k = k0; prova(); avviso(q.mv.op === 'somma' ? 'Quale λ annulla ' + fq(st.M[i][c]) + '?' : 'Quale λ porta ' + fq(st.M[i][c]) + ' a 1?'); }
 }
 /* fa una mossa: i numeri giusti ci sono subito, la figura e la matrice li raggiungono in un paio di secondi */
 function fai(mv, o) {
  o = o || {}; tav.finisci(); var q = K.applica(st.M, mv); if (q.err) { avviso(q.err.replace(/Ri/g, 'R_i')); return false; } avviso('');
  var da = st.M, idsA = st.ids.slice(), ids = idsA.slice(); if (mv.op === 'scambia') { ids[mv.i] = idsA[mv.j]; ids[mv.j] = idsA[mv.i]; }
  st.anim = { mv: mv, da: da, ids: idsA, f: 0 }; st.M = q.M; st.ids = ids; st.prova = false; st.ultima = { i: mv.i, c: seq(st.n + 1).filter(function (c) { return mv.op !== 'scambia' && !C.eq(da[mv.i][c], q.M[mv.i][c]); }) }; if (!o.muta) st.storia.push({ mv: mv, M: q.M, ids: ids }); aggiorna(true);
  tav.mossa(mv, q.M, { nome: etichetta(mv), multiplo: mv.op === 'somma' ? da[mv.j].map(function (x) { return C.mul(mv.k, x); }) : null, dur: o.dur, cambia: { colori: colori() }, su: function (f) { if (st.anim) st.anim.f = f; ridisegna(); }, fine: function () { st.anim = null; aggiorna(); if (o.fine) o.fine(); } });
  if (L.annuncia) L.annuncia(scriviMossa(mv, true).replace(/_/g, '') + '. Riga ' + (mv.i + 1) + ': ' + st.M[mv.i].slice(0, st.n).map(fq).join(', ') + ', termine noto ' + fq(st.M[mv.i][st.n])); return true;
 }
 function indietro() { tav.finisci(); if (!st.storia.length) return; st.storia.pop(); var u = st.storia[st.storia.length - 1]; st.M = u ? u.M : st.M0; st.ids = u ? u.ids : seq(st.M.length); st.ultima = null; st.prova = false; tavolo(); aggiorna(); }
 function daCapo() { tav.finisci(); st.M = st.M0; st.ids = seq(st.M.length); st.storia = []; st.ultima = null; st.prova = false; tavolo(); aggiorna(); }
 /* termine noto cambiato a mano nella sfida: è un altro sistema */
 function termine(i, x) { if (C.eq(st.M[i][st.n], x)) return; var M = st.M.map(function (r) { return r.slice(); }); M[i][st.n] = x; st.M = st.M0 = M; st.storia = []; tavolo(); aggiorna(); if (PS && PS.termine) PS.termine.metti(x); }
 function carica(M, n) { if (tav) tav.finisci(); st.M0 = st.M = M; st.n = n; st.ids = seq(M.length); st.storia = []; st.ultima = null; st.anim = null; st.prova = false; st.par = false; st.t = null; st.mossa = { op: 'somma', i: M.length > 1 ? 1 : 0, j: 0, k: C.Q(-1) }; var q = prossima(M, n); if (q && st.modo === 'esplora') st.mossa = completa(q.mv); tavolo(); }
 /* mossa con tutti i campi, anche quelli che non usa: servono ai comandi */
 function completa(m) { return { op: m.op, i: m.i, j: m.j === undefined ? (m.i ? 0 : st.M.length > 1 ? 1 : 0) : m.j, k: m.k || C.Q(-1) }; }

 /* ----- il costruttore della mossa ----- */
 var avv = h('p', { class: 'fbk', style: 'margin:4px 0 0;min-height:1.4em', 'data-annuncia': '' }), CM = null;
 function avviso(t) { avv.innerHTML = t ? '<span>' + t + '</span>' : ''; }
 function prova() { if (st.modo === 'esplora') st.prova = true; if (CM) CM.mostra(); ridisegna(); }
 function costruttore() {
  var aiuti = st.modo === 'esplora', righeO = st.M.map(function (r, i) { return [i, R(i)]; }), prv = h('div', { class: 'alg-prv' }), ann = h('div', { class: 'alg-ann' }), max = h('p', { class: 'lb-nt', style: 'margin:0' });
  var op = L.scelta({ nome: 'Mossa', opzioni: [['somma', 'R_i ← R_i + λR_j'], ['scala', 'R_i ← λR_i'], ['scambia', 'R_i ↔ R_j']], val: st.mossa.op, onch: function (v) { st.mossa.op = v; if (!st.mossa.k) st.mossa.k = C.ONE; prova(); } });
  var ri = L.scelta({ nome: 'Cambia la riga', opzioni: righeO, val: st.mossa.i, onch: function (v) { var m = st.mossa; if (+v === m.j) m.j = m.i; m.i = +v; prova(); } }), rj = L.scelta({ nome: 'con la riga', opzioni: righeO, val: st.mossa.j, onch: function (v) { var m = st.mossa; if (+v === m.i) m.i = m.j; m.j = +v; prova(); } });
  var la = B.numero({ nome: 'λ', val: st.mossa.k || C.ONE, onch: function (x) { st.mossa.k = x; prova(); } }), cu = L.cursore({ nome: 'Fai scorrere λ', min: -6, max: 6, passo: 0.5, val: C.toNum(st.mossa.k || C.ONE), testo: function (x) { return fq(C.q(Math.round(x * 2), 2)); }, onch: function (x) { st.mossa.k = C.q(Math.round(x * 2), 2); prova(); } });
  var bF = L.pulsante('Fai la mossa', function () { var m = st.mossa; fai(m.op === 'scala' ? { op: 'scala', i: m.i, k: m.k } : m.op === 'scambia' ? { op: 'scambia', i: m.i, j: m.j } : { op: 'somma', i: m.i, j: m.j, k: m.k }); }, { classe: 'pri' }), bS = L.pulsante('Suggerisci', function () { tav.finisci(); var q = prossima(st.M, st.n); if (!q) { avviso(conta(st.M, st.n).male >= 0 ? 'C’è una riga 0 = c: il sistema è impossibile, non serve andare avanti.' : 'La matrice è già ridotta.'); return; } st.mossa = completa(q.mv); prova(); avviso('Gauss farebbe ' + scriviMossa(q.mv) + '.'); }), bI = L.pulsante('Annulla', indietro), bC = L.pulsante('Da capo', daCapo);
  var el = L.gruppo('Fai una mossa', [aiuti ? h('p', { class: 'lb-nt', style: 'margin:0 0 4px', text: 'Clicca un numero della matrice: preparo la mossa che lo annulla.' }) : null, op.el, h('div', { class: 'lb-riga', style: 'gap:4px 16px' }, [ri.el, rj.el]), la.el, aiuti ? cu.el : null, ann, prv, h('div', { class: 'lb-riga' }, [bF, aiuti ? bS : null, bI, bC]), max, avv]);
  function mostra() {
   var m = st.mossa, due = st.M.length > 1; op.metti(m.op); ri.metti(m.i); rj.metti(m.j); if (m.k) { la.metti(m.k); cu.metti(Math.max(-6, Math.min(6, C.toNum(m.k)))); } rj.el.style.display = m.op === 'scala' || !due ? 'none' : ''; la.el.style.display = m.op === 'scambia' ? 'none' : ''; cu.el.style.display = m.op === 'somma' && st.n < 4 ? '' : 'none'; tav.segna(m.op === 'scala' ? { su: m.i } : { su: m.i, da: m.j });
   ann.innerHTML = ''; prv.innerHTML = ''; var mv = m.op === 'scala' ? { op: 'scala', i: m.i, k: m.k } : m.op === 'scambia' ? { op: 'scambia', i: m.i, j: m.j } : { op: 'somma', i: m.i, j: m.j, k: m.k }, q = K.applica(st.M, mv);
   if (aiuti && m.op === 'somma' && m.i !== m.j) { var N = nomi(st.n), c = seq(st.n).filter(function (x) { return !C.isZ(st.M[m.j][x]) && !C.isZ(st.M[m.i][x]); }); if (c.length) { ann.appendChild(h('span', { class: 'lb-um', text: 'Annulla la' })); c.forEach(function (x) { var k = annulla(st.M, m.i, m.j, x); ann.appendChild(L.pulsante(N[x] + ': λ = ' + fq(k), function () { st.mossa.k = k; prova(); }, { classe: C.eq(k, m.k) ? 'on' : '' })); }); } }
   bF.textContent = 'Fai la mossa'; bF.disabled = !!q.err; if (q.err) prv.appendChild(h('span', { class: 'lb-nt', text: q.err })); else if (aiuti && m.op !== 'scambia') prv.innerHTML = scriviMossa(mv).split('← ')[1] + ' = ' + B.mat([q.M[m.i]], { barra: st.n, cl: function (i, j) { return C.isZ(q.M[m.i][j]) ? 'zero' : ''; } }); else if (m.op !== 'scambia') prv.innerHTML = '<b>' + scriviMossa(mv) + '</b>';
   bI.disabled = bC.disabled = !st.storia.length; max.textContent = st.sf ? 'Mosse fatte: ' + st.storia.length + ' su ' + st.sf.max : '';
  }
  CM = { el: el, mostra: mostra }; mostra(); return el;
 }

 /* ----- il sistema: elenco e tabella da scrivere ----- */
 function editore() {
  var box = h('div'), m = st.M0.length, n = st.n;
  function ridimensiona(m1, n1) { var M = seq(m1).map(function (i) { return seq(n1 + 1).map(function (j) { var r = st.M0[i]; return r ? (j === n1 ? r[st.n] : j < st.n ? r[j] : C.ZERO) : C.ZERO; }); }); nuovo(M, n1); }
  function nuovo(M, n1) { st.es = 'mio'; carica(M, n1); pannello(); tutto(); }
  box.appendChild(h('div', { class: 'lb-riga', style: 'gap:4px 14px' }, [L.menu({ nome: 'Equazioni', opzioni: [1, 2, 3, 4, 5].map(function (x) { return [x, String(x)]; }), val: m, onch: function (v) { ridimensiona(+v, st.n); } }).el, L.menu({ nome: 'Incognite', opzioni: [2, 3, 4, 5].map(function (x) { return [x, String(x)]; }), val: n, onch: function (v) { ridimensiona(st.M0.length, +v); } }).el]));
  box.appendChild(B.matrice({ aria: 'sistema da risolvere', val: st.M0, barra: n, testa: nomi(n).map(function (x) { return x.replace('_', ''); }).concat(['=']), onch: function (M) { st.es = 'mio'; carica(M, st.n); if (menuS) menuS.metti('mio'); if (st.modo === 'Guidato') passi(); if (CM) CM.mostra(); tutto(); }, incolla: function (t) { var p = K.parseSistema(t); if (p.err || p.n < 2 || p.n > 5 || p.M.length > 5) return false; nuovo(p.M, p.n); return true; } }).el);
  return box;
 }
 var menuS = null;
 function scegli() {
  var G = []; SISTEMI.forEach(function (x) { var a = G.filter(function (y) { return y.gruppo === x.gr; })[0]; if (!a) G.push(a = { gruppo: x.gr, opzioni: [] }); a.opzioni.push([x.id, x.nome]); });
  menuS = L.menu({ nome: 'Sistema', opzioni: G.concat([['mio', 'con i miei numeri']]), val: st.es, onch: function (v) { apri(v); } }); return menuS.el;
 }
 function apri(id) { var s = sistema(id); st.es = s ? s.id : 'mio'; if (s) { var p = leggi(s); carica(p.M, p.n); } else carica(st.M0, st.n); pannello(); tutto(); inquadra(); }

 function pannello() {
  posto.innerHTML = ''; CM = null; PS = null; avviso(''); if (st.modo === 'esplora' || st.modo === 'Guidato') posto.appendChild(L.gruppo('', [scegli(), h('details', { open: st.es === 'mio' }, [h('summary', { text: 'Scrivi i tuoi numeri' }), editore()])]));
  if (st.modo === 'esplora') { posto.appendChild(costruttore()); posto.appendChild(L.gruppo('Soluzioni', [info])); posto.appendChild(L.gruppo('Tutti i passaggi', [storia], { chiuso: true })); }
  if (st.modo === 'Guidato') { posto.appendChild(L.gruppo('Come si fa', [h('div', { id: 'algg-passi' })])); passi(); }
  if (st.modo === 'prevedi') { posto.appendChild(quiz.el); if (st.d && st.d.foglio) posto.appendChild(costruttore()); }
  if (st.modo === 'sfida') { posto.appendChild(sfide.el); if (st.sf && st.sf.max) posto.appendChild(costruttore()); else if (st.sf) { PS = { termine: B.numero({ nome: 'termine noto di R_' + (st.sf.muovi + 1), val: st.M[st.sf.muovi][st.n], onch: function (x) { termine(st.sf.muovi, x); } }) }; posto.appendChild(L.gruppo('', [PS.termine.el])); } }
 }
 /* ----- guidato ----- */
 function passi() {
  var box = posto.querySelector('#algg-passi'); if (!box) return; ric = ricetta(st.M0, st.n); st.k = 0; st.w = {}; box.innerHTML = '';
  box.appendChild(B.passi({ elenco: ric, onPasso: function (k, avanti) {
   tav.finisci(); st.k = k; st.w = {}; ric.slice(0, k).forEach(function (p) { for (var c in p.w) st.w[c] = p.w[c]; }); var p = ric[k - 1], prec = k ? p.prima || p.M : st.M0, solo = avanti && p.mv && C.veq([].concat.apply([], st.M), [].concat.apply([], p.prima));
   if (solo) { fai(p.mv, { muta: true }); return; } st.M = k ? p.M : st.M0; st.ids = seq(st.M.length); ric.slice(0, k).forEach(function (x) { if (x.mv && x.mv.op === 'scambia') { var a = st.ids[x.mv.i]; st.ids[x.mv.i] = st.ids[x.mv.j]; st.ids[x.mv.j] = a; } }); st.anim = null; st.ultima = null; tavolo(); aggiorna(); if (prec && avanti && (p.w.p || p.w.W0) && ora()) inquadra();
  } }).el);
 }

 /* ----- numeri, segni, disegno ----- */
 function ridisegna() { if (ora()) ora().ridisegna(); }
 function segni() {
  tag.innerHTML = ''; if (st.modo === 'prevedi' && st.d && !st.d.chiusa) return; var f = K.forma(st.M, st.n), k = conta(st.M, st.n), N = nomi(st.n); function li(t, c) { tag.appendChild(h('li', { class: c, html: t })); }
  li((f.scalini ? '✓ ' : '') + (f.scalini ? 'a scalini' : 'non ancora a scalini'), f.scalini ? 'si' : ''); if (f.scalini) { li(f.ridotta ? '✓ ridotta' : 'non ancora ridotta', f.ridotta ? 'si' : ''); if (k.male >= 0) li('0 = ' + fq(st.M[k.male][st.n]) + ': impossibile', 'no'); else { li('pivot: ' + (k.piv.map(function (c) { return N[c]; }).join(', ') || 'nessuno')); li('libere: ' + (k.libere.map(function (c) { return N[c]; }).join(', ') || 'nessuna')); } }
 }
 var alta = 0; function aggiorna(corre) {
  segni(); var q = riserva(); if (q !== alta && ora()) { alta = q; ora().misura(); } if (CM) CM.mostra(); if (!corre && st.modo === 'esplora') { soluzioni(); passaggi(); } ridisegna();
 }
 function soluzioni() {
  var s = risolvi(st.M0, st.n), n = st.n, D = [['insieme', scriviW(s, n)], ['che cos’è', nomeW(s, n)]]; info.innerHTML = ''; if (s.base.length && !C.isNull(s.x0)) D.push(['particolare p', fvh(s.x0)], ['generatori di W₀', s.base.map(function (v) { return fvh(intero(v)); }).join(', ')]);
  info.appendChild(h('div', { html: B.dati(D) + '<p class="lb-nt">Le mosse cambiano le equazioni, non W: ' + (st.storia.length ? 'dopo ' + (st.storia.length === 1 ? 'una mossa' : st.storia.length + ' mosse') + ' è sempre lo stesso insieme.' : 'provane una e controlla.') + '</p>' }));
  if (s.base.length && n < 4) { info.appendChild(L.interruttore({ nome: C.isNull(s.x0) ? 'Fai vedere i generatori' : 'Fai vedere W = p + W₀', val: st.par, onch: function (v) { st.par = v; if (!v) st.t = null; soluzioni(); ridisegna(); if (v) inquadra(); } }).el); if (st.par && s.base.length === 1) info.appendChild(L.cursore({ nome: 't in p + tv', min: -3, max: 3, passo: 0.25, val: st.t === null ? 0 : st.t, dec: 2, onch: function (x) { st.t = x; ridisegna(); } }).el); }
 }
 function passaggi() { storia.innerHTML = ''; storia.appendChild(h('li', { html: tabella(st.M0, st.n) + ' &nbsp;sistema di partenza' })); st.storia.forEach(function (x) { storia.appendChild(h('li', { html: '<b>' + scriviMossa(x.mv) + '</b><br>' + tabella(x.M, st.n, x.mv.op === 'scambia' ? undefined : x.mv.i) })); }); }
 function tutto() {
  [2, 3].forEach(function (k) { var si = k === st.n && !coperta(); S[k].el.style.display = si ? '' : 'none'; S[k].leg.style.display = si ? '' : 'none'; }); vuoto.style.display = coperta() || st.n > 3 ? '' : 'none';
  vuoto.textContent = coperta() ? 'La figura compare dopo la risposta.' : 'Con ' + st.n + ' incognite le equazioni non si possono disegnare: contano la matrice, i pivot e le variabili libere.'; tav.segna(st.modo === 'prevedi' && st.d && st.d.segna || {}); aggiorna();
 }
 function inquadra(subito) {
  if (st.n > 3 || !st.M0) return; var n = st.n, E = grandezza(st.M0, n), s = risolvi(st.M0, n), V0 = ora(), w = mostraW(); if ((w.p || w.W0) && s.tipo !== 'nessuna') { var m = 0; s.base.concat([s.x0]).forEach(function (v) { m = Math.max(m, Math.max.apply(null, num(v).map(Math.abs))); }); E = Math.max(E, S3.semilato(m * 1.15)); }
  V0.spazio(E, null, subito); if (n === 2) return; var N = st.M0.map(function (r) { return num(r.slice(0, 3)); }).filter(function (a) { return lun(a) > 0; }), D = s.base.length === 1 ? [num(s.base[0])] : [], c = centroW(s, 3), P = [c]; if (D.length) N.push(D[0]);
  st.M0.forEach(function (r) { var a = num(r.slice(0, 3)); if (!lun(a)) return; var T0 = S3._core.telaio(a, C.toNum(r[3]), c), l = E * 0.8; [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (z) { P.push(S3.som(T0.c, S3.som(S3.per(T0.h, z[0] * l), S3.per(T0.g, z[1] * l)))); }); }); V0.inquadra(D, N, P, subito, s.tipo === 'nessuna' && prisma(st.M0.map(num)));
 }

 quiz = B.quiz({ tipi: TIPI, genera: domanda, mostra: function (d) { st.d = d; carica(d.M, d.n); if (st.modo === 'prevedi') pannello(); tutto(); inquadra(true); }, svela: function () { tav.finisci(); if (st.d.foglio) { st.storia = []; } tavolo(); tutto(); inquadra(); }, onEsito: function (d, ok) { esito(d.tool, ok); } });
 sfide = L.sfide({ onEsito: function (i, ok) { esito(SFIDE[i].tool, ok); }, elenco: SFIDE.map(function (s) {
  function mostra(k) { if (k < s.vai.length && st.sf === s) fai(s.vai[k], { dur: 1.4, fine: function () { setTimeout(function () { mostra(k + 1); }, 60); } }); }
  return { nome: s.nome, testo: s.testo, aiuto: s.aiuto, spiega: s.spiega, prepara: function () { st.sf = s; var p = K.parseSistema(s.sis); carica(p.M, p.n); if (st.modo === 'sfida') pannello(); tutto(); inquadra(); }, verifica: function () { tav.finisci(); if (s.max && st.storia.length > s.max) return { ok: false, testo: 'Hai usato ' + st.storia.length + ' mosse: il massimo è ' + s.max + '.' }; var r = s.prova(st); return { ok: r[0], testo: r[0] ? '' : r[1] }; }, mostra: function () { if (s.metti !== undefined) { termine(s.muovi, C.Q(s.metti)); return; } daCapo(); mostra(0); } };
 }) });
 function modo(m) {
  if (tav) tav.finisci(); st.modo = m; st.sf = null; st.w = {}; st.prova = false; if (m === 'prevedi') { if (!quiz.ora() || quiz.ora().chiusa) quiz.nuova(); else { st.d = quiz.ora(); carica(st.d.M, st.d.n); pannello(); tutto(); } return; } if (m === 'sfida') { sfide.apri(sfide.ora()); return; }
  apri(st.es === 'mio' && (!st.M0 || st.d && st.M0 === st.d.M) ? 'C1' : st.es);
 }
 var e0 = dati && sistema(dati); if (e0) { b.modo('Guidato', true); st.modo = 'Guidato'; } apri(e0 ? e0.id : 'C1'); inquadra(true);
 return { st: st, S: S };
}

g.ALGLAB = g.ALGLAB || {};
g.ALGLAB.gauss = { mount: mount, _core: { stile: stile, nomi: nomi, scriviMossa: scriviMossa, etichetta: etichetta, equazione: equazione, pivot: pivot, annulla: annulla, proponi: proponi, prossima: prossima, conta: conta, geometria: geometria, ricetta: ricetta, scriviW: scriviW, centroW: centroW, grandezza: grandezza, figura: figura, prisma: prisma, comune: comune, SISTEMI: SISTEMI, sistema: sistema, leggi: leggi, domanda: domanda, TIPI: TIPI, SFIDE: SFIDE, scalini: scalini, ridotta: ridotta, perche: perche, frazioni: frazioni, RIGA: RIGA } };
if (typeof module !== 'undefined') module.exports = g.ALGLAB.gauss;
})(typeof window !== 'undefined' ? window : globalThis);
