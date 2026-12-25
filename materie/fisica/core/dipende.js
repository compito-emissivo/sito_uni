/* FisLab.dipende: il pannello "Come dipende?" dei laboratori di fisica. Si sceglie un comando e una grandezza, si prova a dire per quanto si
 * moltiplica la grandezza quando il comando raddoppia, poi si vede la curva intera con la sua legge (proporzionale, con la radice, non cambia...).
 * Qui non c'è nessuna formula di fisica: i numeri vengono da modello(p) e valori(st) del laboratorio, gli stessi della figura, presi prima di essere
 * arrotondati (F.interi), e le formule scritte sotto la curva le dà il laboratorio. Il laboratorio dice soltanto:
 *   nei cursori (C.cur)   intero: true se valgono solo i numeri interi, curva: false per lasciarlo fuori, um: unità dell'asse se la scrive `testo`,
 *                         una: come si chiama una unità in più ("vagone") quando il cursore conta delle cose
 *   nelle letture         t: 'avvio' | 'fine' se il valore cambia durante il moto (quale istante conta), t: false per lasciarla fuori, anche t(p);
 *                         um: unità, se non è in `unita`
 *   grandezze: [{id, nome, unita, num(st)}]   altri numeri da poter scegliere, che non stanno tra le letture (NaN dove non ci sono)
 *   dipende: [['m', 'a'], ...]                comando e grandezza con cui si apre: la prima coppia che c'è
 *   leggi: function (p, M, k) → {id: 'formula; nota'}   la formula di ogni grandezza con questi valori ('' o niente se non ce n'è una), quando si cambia il
 *                         cursore k; si scrive come spiegato in core/legge.js, e '; nota' da sola dice perché non c'è. Nella nota le formule stanno tra $...$: $k = 2/5$ dà il valore di un simbolo che non è
 *                         un cursore, $tan θ ≤ μ$ dice quando vale. Il simbolo di un cursore è quello del suo nome ("massa m₁"), se no `sim` in C.cur
 * Le risposte date qui non toccano i progressi. Le leggi trovate sono controllate in tests/dipende_fisica_test.js e in lab_fisica_prova.js. */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('./legge.js') : null), EPS = 1e-6, indovina = true;
var SCALA = ['meno di ½', '½', 'tra ½ e 1', '1, resta uguale', 'tra 1 e 2', '2', 'più di 2'], ESP = [1, 2, 3, -1, -2, -3, 0.5, -0.5, 1.5, -1.5];
var GRANDI = { kg: 'kg', m: 'metro', cm: 'centimetro', mm: 'millimetro', t: 'tonnellata', s: 'secondo', '°': 'grado', N: 'newton', '%': 'punto percentuale' };

/* ---------------------------------------------------------------- parti senza DOM */
/* il numero di una lettura: y come lo restituisce valori(st), V = numeri presi da F.interi; un testo ("nessun urto") non ha numero */
function numero(y, V) { var t = String(Array.isArray(y) ? y[0] : y), m = /\u0001(\d+)\u0002/.exec(t), v; if (m) v = V[+m[1]]; else { m = /^[−-]?\d+(?:,\d+)?/.exec(t); v = m ? parseFloat(m[0].replace('−', '-').replace(',', '.')) : NaN; } return v; }
function istante(y, p) { return typeof y.t === 'function' ? y.t(p) : y.t; }
/* le letture in vista (senza quelle con t: false) e le altre grandezze del laboratorio */
function grandezze(c, st) { var v = c.valori(st); return c.letture.filter(function (y) { return istante(y, st.p) !== false && v[y.id] !== null && v[y.id] !== undefined; }).concat(typeof c.grandezze === 'function' ? c.grandezze(st) : c.grandezze || []); }
/* le grandezze Y quando il cursore s vale v (nelle sue unità) e tutto il resto sta fermo; NaN dove non ci sono */
function misura(c, st, s, v, Y) {
 var p = F.copia(st.p), q, M, z, V = {}; p[s.k] = v / (s.scala || 1);
 if (c.vincola) { q = F.copia(p); c.vincola(p, s.k); if ([s.k].concat(s.altri || []).some(function (j) { return p[j] !== q[j]; })) return Y.map(function () { return NaN; }); } // servirebbe muovere anche un altro comando
 M = c.modello ? c.modello(p) : null; z = { p: p, M: M, T: c.durata ? c.durata(p, M) || 0 : 0, t: 0, cop: false, vedi: st.vedi, modo: 'esplora', fissi: [] };
 function adesso(t) { z.t = t; return F.interi(function () { return c.valori(z); }); }
 var N = Y.map(function (y) {
  var x, w = istante(y, p), R; if (y.num) x = y.num(z); else { if (w === false) return NaN; w = w === 'fine' ? z.T : 0; R = V[w] = V[w] || adesso(w); x = numero(R.r[y.id], R.V); }
  return typeof x !== 'number' ? NaN : Math.abs(x) < 1e-9 ? 0 : x; // i resti di arrotondamento diventano 0 come in F.n
 });
 N.leggi = c.leggi ? c.leggi(p, M, s.k) : null; return N;
}
/* le formule della grandezza `id` (posto j) lungo la curva, in ordine di x: T = quello che misura() dà nei punti, ora = quello che dà adesso.
 * [{f: formula, nota, ora: vale adesso}]; se cambiano troppe volte resta solo quella di adesso */
function formule(T, ora, id, j) {
 var L = [], qui = testo(ora); function testo(r) { return r && r.leggi && isFinite(r[j]) && r.leggi[id] || ''; } function f(t) { return t.split(';')[0].trim(); }
 T.map(testo).concat(qui).forEach(function (t) { if (t && !L.some(function (z) { return z.f === f(t); })) L.push({ f: f(t), nota: t.split(';').slice(1).join(';').trim(), ora: false }); });
 L.forEach(function (z) { if (qui && z.f === f(qui)) { z.ora = true; z.nota = qui.split(';').slice(1).join(';').trim(); } }); return L.length > 3 ? L.filter(function (z) { return z.ora; }) : L;
}
/* perché con s = v la grandezza non c'è: 'altro' = andrebbe mosso anche un altro comando, il testo della lettura ("nessun urto") o '' */
function motivo(c, st, s, v, y) {
 var p = F.copia(st.p), q, M, t; p[s.k] = v / (s.scala || 1); if (c.vincola) { q = F.copia(p); c.vincola(p, s.k); if ([s.k].concat(s.altri || []).some(function (j) { return p[j] !== q[j]; })) return 'altro'; }
 if (y.num) return ''; M = c.modello ? c.modello(p) : null; t = c.valori({ p: p, M: M, T: c.durata ? c.durata(p, M) || 0 : 0, t: 0, cop: false, vedi: st.vedi, modo: 'esplora', fissi: [] })[y.id]; t = String(Array.isArray(t) ? t[0] : t); return /[a-z]{3}/.test(t) && !/^(null|undefined)$/.test(t) ? t : '';
}
/* dove f è più grande tra a e b (sezione aurea) */
function cima(f, a, b) { var r = (Math.sqrt(5) - 1) / 2, c = b - r * (b - a), d = a + r * (b - a), fc = f(c), fd = f(d), i; for (i = 0; i < 30; i++) if (fc >= fd) { b = d; d = c; fd = fc; c = b - r * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + r * (b - a); fd = f(d); } return (a + b) / 2; }
/* numero comodo non più piccolo di v */
function tondo(v) { var e = Math.pow(10, Math.floor(Math.log10(v) + 1e-9)), f = v / e, L = [1, 1.5, 2, 3, 4, 5, 6, 8, 10], i; for (i = 0; i < L.length; i++) if (f <= L[i] * (1 + 1e-9)) return parseFloat((L[i] * e).toPrecision(6)); return 10 * e; }
/* tratto del cursore da disegnare. I cursori logaritmici coprono migliaia di volte: se ne prende la parte intorno al valore di adesso, così una
 * proporzione si vede come una retta. da = inizio dell'asse (lo zero, se è vicino) */
function intervallo(s, x0) { var a = Math.min(s.min, x0), b = Math.max(s.max, x0); if (s.log) b = Math.min(b, tondo(4 * Math.max(x0, a))); return { a: a, b: b, da: a > 0 && a <= 0.3 * b ? 0 : a }; }
function ascisse(s, I, n) { var L = [], i; if (s.intero) for (i = Math.ceil(I.a - 1e-9); i <= I.b + 1e-9; i++) L.push(i); else for (i = 0; i <= n; i++) L.push(parseFloat((I.a + (I.b - I.a) * i / n).toPrecision(12))); return L; }
/* [da, a]: un raddoppio che il cursore può fare. Si parte dal valore di adesso; se il doppio non ci sta, ci si arriva; da zero si prende un valore di mezzo */
function raddoppio(s, x0, I) {
 function passo(v) { return s.intero ? Math.round(v) : s.passo ? parseFloat((Math.round(v / s.passo) * s.passo).toPrecision(9)) : parseFloat(v.toPrecision(2)); }
 var L = [x0, passo(x0 / 2), passo(I.b / 4), passo(I.a / 4), I.a, passo(I.b / 2)], i, e = 1e-9 * (I.b - I.a); for (i = 0; i < L.length; i++) if (Math.abs(L[i]) > e && L[i] >= I.a - e && L[i] <= I.b + e && 2 * L[i] >= I.a - e && 2 * L[i] <= I.b + e) return [L[i], parseFloat((2 * L[i]).toPrecision(9))]; return null;
}
/* per quanto si moltiplica da y1 a y2: {r, i: posto nella SCALA (½, 1 e 2 se lo sono con tre cifre), vanno: risposte accettate (vicino a un confine valgono tutte e due)}; null se il rapporto non dice niente */
function classe(y1, y2) {
 if (!isFinite(y1) || !isFinite(y2) || y1 * y2 <= 0) return null; var r = y2 / y1, C = [0.5, 1, 2], i, k; for (k = 0; k < 3; k++) if (Math.abs(r / C[k] - 1) < 5e-4) return { r: C[k], i: 2 * k + 1, vanno: [2 * k + 1] };
 i = r < 0.5 ? 0 : r < 1 ? 2 : r < 2 ? 4 : 6; return { r: r, i: i, vanno: [i].concat(C.map(function (c, k) { return Math.abs(r / c - 1) < 0.02 ? 2 * k + 1 : -1; }).filter(function (k) { return k >= 0; })) };
}
/* "porti s da x1 a x2: per quanto si moltiplica y?", partendo dai valori di adesso; null se non c'è niente da chiedere */
function chiedi(c, st, s, y) {
 var x0 = st.p[s.k] * (s.scala || 1), r = raddoppio(s, x0, intervallo(s, x0)), a, b, k; if (!r) return null;
 a = misura(c, st, s, r[0], [y])[0]; b = misura(c, st, s, r[1], [y])[0]; k = classe(a, b); return k && { x1: r[0], x2: r[1], y1: a, y2: b, r: k.r, i: k.i, vanno: k.vanno };
}
/* pendenza dei punti Q: 1 cresce sempre (curva verso l'alto), -1 cala sempre, 0 né l'uno né l'altro o quasi dritta */
function piega(Q) { var P = [], i, mx = 0, piu = 0, meno = 0; for (i = 1; i < Q.length; i++) { P.push((Q[i][1] - Q[i - 1][1]) / (Q[i][0] - Q[i - 1][0])); mx = Math.max(mx, Math.abs(P[i - 1])); } for (i = 1; i < P.length; i++) { var k = P[i] - P[i - 1]; if (k > 1e-4 * mx) piu++; else if (k < -1e-4 * mx) meno++; } return Math.abs(P[P.length - 1] - P[0]) < 0.05 * mx ? 0 : piu && !meno ? 1 : meno && !piu ? -1 : 0; }
/* divide la curva in tratti che crescono (v = 1), calano (-1) o restano fermi (0) e trova dove si passa dall'uno all'altro:
 * {p: [{v, y: valore se è fermo}], b: [{x, tipo: 'salto' (da y0 a y1) | 'punta' (massimo o minimo y) | 'infinito' | 'piega'}]}; null se non si capisce */
function tratti(Q, f, amp, intero) {
 var n = Q.length, largo = Q[n - 1][0] - Q[0][0], e = EPS * amp, D = [], P = [], B = [], i, ora = null, y; for (i = 0; i < n - 1; i++) D.push(Q[i + 1][1] - Q[i][1]);
 // un punto trovato per tentativi è giusto solo fino a un certo punto: se un numero "comodo" (poche cifre) lì accanto va altrettanto bene, è quello
 function pulito(x, vicino, buono) { var L = Math.abs(x) < vicino * largo ? [0] : [], k; for (k = 2; k < 7; k++) L.push(parseFloat(x.toPrecision(k))); for (k = 0; k < L.length; k++) if (Math.abs(L[k] - x) <= vicino * largo && (!buono || buono(L[k]))) return L[k]; return x; }
 function nullo(y) { return Math.abs(y) < 2e-4 * amp ? 0 : y; }
 function salto(a, b) { // si dimezza dalla parte dove il valore cambia di più: se la differenza non si riduce è un salto vero
  var xa = a[0], ya = a[1], xb = b[0], yb = b[1], d = Math.abs(yb - ya), k; for (k = 0; k < 30; k++) { var m = (xa + xb) / 2, y = f(m); if (!isFinite(y)) return null; if (Math.abs(y - ya) > Math.abs(yb - y)) { xb = m; yb = y; } else { xa = m; ya = y; } if (Math.abs(yb - ya) < d / 2) return null; } return { x: pulito((xa + xb) / 2, 1e-7), tipo: 'salto', y0: nullo(ya), y1: nullo(yb) };
 }
 function chiudi() { if (ora) P.push(ora); ora = null; }
 for (i = 0; i < n - 1; i++) {
  var a = Math.abs(D[i]), vic = Math.min(i ? Math.abs(D[i - 1]) : Infinity, i < n - 2 ? Math.abs(D[i + 1]) : Infinity), S = !intero && a > 0.01 * amp && a > 3 * vic ? salto(Q[i], Q[i + 1]) : null, v = D[i] > e ? 1 : D[i] < -e ? -1 : 0;
  if (S) { chiudi(); if (!P.length && !i) continue; if (B.length === P.length) { B[B.length - 1].y1 = S.y1; B[B.length - 1].x = Q[i][0]; } else B.push(S); continue; } // un punto isolato (v₀ = 0 esatto) o il primo punto non fanno un tratto
  if (ora && ora.v !== v) { chiudi(); B.push(null); } if (!ora) ora = { v: v, da: i }; ora.a = i + 1;
 }
 chiudi(); if (B.length === P.length) B.pop();
 // un tratto fermo di uno o due passi è la cima (o un flesso), non un tratto
 for (i = 1; i < P.length - 1; i++) if (P[i].v === 0 && P[i].a - P[i].da <= 2 && !B[i - 1] && !B[i]) { P[i - 1].a = P[i].a; P.splice(i, 1); B.splice(i, 1); if (P[i].v === P[i - 1].v) { P[i - 1].a = P[i].a; P.splice(i, 1); B.splice(i - 1, 1); } i--; }
 if (!P.length || P.length > 3 || P.some(function (p) { return p.a - p.da < 2 && n > 12; })) return null;
 P.forEach(function (p) { if (p.v === 0) p.y = Q[p.da][1]; });
 for (i = 0; i < B.length; i++) if (!B[i]) {
  var A = P[i], C = P[i + 1], j, x, X, k;
  if (A.v && C.v) { // massimo o minimo: il punto più alto (o più basso) lì intorno, poi si affina
   for (j = Math.max(A.a - 3, 1), k = j; k <= Math.min(C.da + 3, n - 2); k++) if (A.v * Q[k][1] > A.v * Q[j][1]) j = k; if (intero) { B[i] = { x: Q[j][0], y: Q[j][1], tipo: 'punta' }; continue; }
   x = cima(function (x) { var v = f(x); return isFinite(v) ? A.v * v : -Infinity; }, Q[j - 1][0], Q[j + 1][0]); y = f(x);
   x = pulito(x, 1e-4, function (z) { var v = f(z); return !isFinite(v) || A.v * v >= A.v * y; }); y = f(x); if (!isFinite(y)) y = f(x + 1e-7 * largo);
   // se avvicinandosi non smette di salire non è un massimo: va all'infinito (proprio lì il valore può mancare)
   var q = [1e-2, 1e-3, 1e-4].map(function (d) { return Math.max.apply(null, [f(x - d * largo), f(x + d * largo)].filter(isFinite).map(function (v) { return A.v * v; })); }).filter(isFinite), u = q.length - 1;
   B[i] = Math.abs(y) === Infinity || (u === 2 && q[2] > q[1] && q[2] - q[1] > 0.6 * (q[1] - q[0])) || (u === 1 && !isFinite(y) && q[1] - q[0] > 0.5 * Math.abs(q[0])) ? { x: x, tipo: 'infinito' } : { x: x, y: nullo(isFinite(y) ? y : A.v * q[u]), tipo: 'punta' };
  } else { // fine o inizio di un tratto fermo
   x = A.v ? Q[C.da][0] : Q[A.a][0]; X = A.v ? Q[C.da - 1][0] : Q[A.a + 1][0]; y = A.v ? C.y : A.y; if (!intero) { for (k = 0; k < 30; k++) { var m = (x + X) / 2, w = f(m); if (Math.abs(w - y) <= e) x = m; else X = m; } x = pulito((x + X) / 2, 1e-5, function (z) { return Math.abs(f(z) - y) <= e; }); } B[i] = { x: x, tipo: 'piega' };
  }
 }
 return { p: P.map(function (p) { return { v: p.v, y: p.y }; }), b: B, da: P[0].da, a: P[P.length - 1].a };
}
/* che legge è, dai punti P = [[x, y], ...] a passi uguali (y = NaN dove non c'è); f(x) serve solo a precisare dove cambia. Si dice una legge solo se vale in tutti i punti */
function andamento(P, f, intero) {
 var Q = P.filter(function (p) { return isFinite(p[1]); }), n = Q.length, mi = Infinity, ma = -Infinity, M, amp, i, r = { manca: P.length - n }; if (n < 3) return null;
 function con(o) { for (var k in o) r[k] = o[k]; return r; }
 // la legge deve valere anche lontano dai punti già visti: una curva a denti fitti può passare per tutti e 120
 function tiene(y) { return intero || [0.1372, 0.3911, 0.5279, 0.7643, 0.9186].every(function (u) { var x = Q[0][0] + u * (Q[n - 1][0] - Q[0][0]), v = f(x); return !isFinite(v) || Math.abs(v - y(x)) <= 1.5e-5 * M; }); }
 Q.forEach(function (p) { mi = Math.min(mi, p[1]); ma = Math.max(ma, p[1]); }); M = Math.max(Math.abs(mi), Math.abs(ma)); amp = ma - mi;
 if (M === 0) return con({ tipo: 'zero' }); if (amp <= EPS * M && tiene(function () { return mi; })) return con({ tipo: 'costante', y: (mi + ma) / 2 }); if (amp <= 2e-3 * M) return con({ tipo: 'quasi', y: (mi + ma) / 2 });
 // potenze: y / x^e uguale dappertutto; mod = vale con |x|
 for (i = 0; i < ESP.length * 2; i++) {
  var e = ESP[i % ESP.length], mod = i >= ESP.length, k0 = null; if (mod && !(Q[0][0] < 0)) break;
  if (Q.every(function (p) { if (p[0] === 0) return e > 0 && Math.abs(p[1]) <= EPS * M; if (p[0] < 0 && e % 1 && !mod) return false; var k = p[1] / Math.pow(mod ? Math.abs(p[0]) : p[0], e); if (k0 === null) { k0 = k; return k !== 0; } return Math.abs(k / k0 - 1) <= EPS * 10; }) && k0 && tiene(function (x) { return k0 * Math.pow(mod ? Math.abs(x) : x, e); })) return con({ tipo: 'potenza', e: e, k: k0, mod: mod });
 }
 var a = (Q[n - 1][1] - Q[0][1]) / (Q[n - 1][0] - Q[0][0]), b = Q[0][1] - a * Q[0][0]; if (Q.every(function (p) { return Math.abs(p[1] - a * p[0] - b) <= EPS * 10 * amp; }) && tiene(function (x) { return a * x + b; })) return con({ tipo: 'retta', a: a, b: b });
 // un buco in mezzo (più di un punto) spezza la curva: niente frase
 for (var i0 = 0; !isFinite(P[i0][1]); i0++); for (var i1 = P.length - 1; !isFinite(P[i1][1]); i1--); if (i1 - i0 + 1 - n > 1) return con({ tipo: 'vario' });
 var T = tratti(Q, f, amp, intero); if (!T) return con({ tipo: 'vario' });
 r.soli = Q.slice(0, T.da).concat(Q.slice(T.a + 1)).map(function (p) { return p[0]; }); // primo o ultimo punto staccato dagli altri da un salto (un angolo che da 360° torna a 0°)
 return T.p.length > 1 ? con({ tipo: 'tratti', p: T.p, b: T.b }) : T.p[0].v ? con({ tipo: 'sempre', v: T.p[0].v, c: piega(Q.slice(T.da, T.a + 1)), neg: ma <= 0 }) : con({ tipo: 'costante', y: T.p[0].y });
}

/* ----- testi */
function esc(t) { return g.Lab.esc(t); }
function conUnita(v, u) { return F.n(v) + (u ? (u === '°' ? '' : ' ') + u : ''); }
function scrivi(s, v, senza) { return s.testo ? s.testo(v) : g.Lab.corto(v, 4) + (s.unita && !senza ? (s.unita === '°' ? '' : ' ') + s.unita : ''); }
/* "accelerazione", "strada fatta, alla fine", "attrito, alla partenza" */
function nomeDi(y, p) { return y.nome + ({ fine: ', alla fine', avvio: ', alla partenza' }[istante(y, p)] || ''); }
/* nei menu non ci sono pedici veri: "A_{y}" → "Ay", "attrito μ_s" → "attrito μs" */
function piano(t) { return String(t).replace(/_\{([^}]*)\}/g, '$1').replace(/_/g, ''); }
function unita(y) { return y.unita || y.um || ''; }
var LEGGI = { 1: ['È proporzionale a ', ': il doppio dà il doppio.'], 2: ['È proporzionale al quadrato di ', ': col doppio diventa 4 volte tanto.'], 3: ['È proporzionale al cubo di ', ': col doppio diventa 8 volte tanto.'],
 0.5: ['È proporzionale alla radice di ', ': col doppio diventa √2 = 1,41 volte tanto, per raddoppiare serve 4 volte tanto.'], 1.5: ['È proporzionale a ', ' elevato a 3/2: col doppio diventa 2,83 volte tanto.'],
 '-1': ['È inversamente proporzionale a ', ': col doppio si dimezza.'], '-2': ['È inversamente proporzionale al quadrato di ', ': col doppio diventa un quarto.'], '-3': ['È inversamente proporzionale al cubo di ', ': col doppio diventa un ottavo.'],
 '-0.5': ['È inversamente proporzionale alla radice di ', ': col doppio diventa 1/√2 = 0,707 volte.'], '-1.5': ['È inversamente proporzionale a ', ' elevato a 3/2: col doppio diventa 0,354 volte.'] };
/* la legge in parole; r = andamento, s = cursore, y = lettura, perche = motivo() se la curva non c'è dappertutto */
function frase(r, s, y, perche) {
 var X = '<b>«' + esc(s.nome) + '»</b>', u = unita(y), t, uno; if (!r) return ''; function V(v) { return conUnita(v, u); } function x(v, i) { return (i ? '' : X + ' = ') + (s.testo ? s.testo(v) : conUnita(v, s.unita)); }
 if (r.tipo === 'zero') t = 'Con questi valori è sempre zero.'; else if (r.tipo === 'costante') t = 'Non dipende da ' + X + ': resta ' + V(r.y) + ((r.soli || []).length ? ', tranne quando vale proprio ' + r.soli.map(function (v) { return s.testo ? s.testo(v) : conUnita(v, s.unita); }).join(' o ') : '') + '.'; else if (r.tipo === 'quasi') t = 'Quasi non dipende da ' + X + ': in tutto cambia meno dello 0,2%.';
 else if (r.tipo === 'potenza') { t = LEGGI[r.e][0] + X + LEGGI[r.e][1]; if (r.mod) t += ' Il segno non conta.'; }
 else if (r.tipo === 'retta') { uno = !(s.unita || s.um) && !s.intero && s.max - s.min <= 3 ? 0.1 : 1; t = 'È una retta, non una proporzione: ' + (s.testo ? 'non' : 'ogni ' + (uno === 1 ? s.una || GRANDI[s.unita] || s.unita || 'unità' : '0,1') + ' in più ' + (r.a > 0 ? 'aggiunge ' : 'toglie ') + V(Math.abs(r.a) * uno) + ', ma la retta non') + ' passa per lo zero.'; }
 else if (r.tipo === 'sempre') t = (r.v > 0 ? 'Cresce' : 'Cala') + (r.c ? (r.v * r.c > 0 ? ', e sempre più in fretta.' : ', ma sempre più piano.') : ' sempre, ma non in proporzione.') + (r.neg ? ' I valori sono negativi: in valore assoluto ' + (r.v > 0 ? 'cala.' : 'cresce.') : '');
 else if (r.tipo === 'tratti') {
  t = r.p[0].v ? (r.p[0].v > 0 ? 'Cresce' : 'Cala') : 'Resta ' + V(r.p[0].y);
  r.b.forEach(function (b, i) {
   var A = r.p[i], C = r.p[i + 1], poi = C.v > 0 ? 'cresce' : 'cala'; t += ' fino a ' + x(b.x, i);
   if (b.tipo === 'salto') t += (A.v ? ', dove arriva a ' + V(b.y0) : '') + ', poi salta a ' + V(b.y1) + (C.v ? ' e da lì ' + poi : ' e ci resta'); else if (b.tipo === 'infinito') t += ', dove ' + (A.v > 0 ? 'cresce' : 'cala') + ' senza limite, poi ' + poi;
   else if (b.tipo === 'punta') t += ', dove arriva al ' + (A.v > 0 ? 'massimo' : 'minimo') + ' di ' + V(b.y) + ', poi ' + poi; else t += ', poi ' + (C.v ? poi : 'resta ' + V(C.y));
  }); t += '.';
 } else t = 'Non c’è una regola sola: guarda la curva.';
 return t + (r.manca && perche !== undefined ? perche === 'altro' ? ' La curva si ferma dove bisognerebbe muovere anche un altro comando.' : perche ? ' Dove la curva manca, al posto del numero c’è scritto «' + esc(perche) + '».' : ' Dove la curva manca, quel valore non c’è.' : '');
}

/* "passa da 3,00 N a 6,00 N: raddoppia"; q = chiedi() */
function esito(q, y) { var u = unita(y); if (q.i === 3) return 'Resta ' + conUnita(q.y1, u) + '.'; return 'Passa da ' + conUnita(q.y1, u) + ' a ' + conUnita(q.y2, u) + ': ' + (q.i === 1 ? 'si dimezza' : q.i === 5 ? 'raddoppia' : 'si moltiplica per ' + F.n(q.r)) + '.'; }

/* ----- per il grafico */
/* i punti della curva con i salti staccati, le cime e gli angoli al loro posto; A = andamento, f = la grandezza */
function linea(P, A, f, intero) {
 var L = P.slice(), largo = P[P.length - 1][0] - P[0][0]; ((A || {}).soli || []).forEach(function (x) { var i = 0; while (L[i][0] < x) i++; L.splice(x === P[0][0] ? i + 1 : i, 0, [x, NaN]); }); if (!A || A.tipo !== 'tratti') return L;
 A.b.forEach(function (b, j) {
  var i = 0, k, N = b.tipo === 'salto' ? [[b.x, b.y0], [b.x, NaN], [b.x, b.y1]] : [[b.x, b.tipo === 'punta' ? b.y : b.tipo === 'infinito' ? NaN : A.p[j].v ? A.p[j + 1].y : A.p[j].y]]; while (i < L.length && L[i][0] < b.x) i++; k = i < L.length && L[i][0] === b.x ? 1 : 0;
  // vicino al punto la curva può essere ripidissima: qualche punto in più, tra quello prima e quello dopo
  if (!intero) for (var d = 1e-4 * largo; d < 5e-3 * largo; d *= 3) { if (i && b.x - d > L[i - 1][0]) N.unshift([b.x - d, f(b.x - d)]); if (i + k < L.length && b.x + d < L[i + k][0]) N.push([b.x + d, f(b.x + d)]); }
  L.splice.apply(L, [i, k].concat(N));
 });
 return L;
}
/* estremi dell'asse y: lo zero c'è sempre, così si vede se una cosa raddoppia davvero; una curva che scappa lontano si taglia, ma i valori V restano dentro */
function asse(P, V) {
 var Q = P.map(function (p) { return p[1]; }).filter(isFinite).sort(function (a, b) { return a - b; }), n = Q.length, a = Q[0], b = Q[n - 1], q1 = Q[Math.floor(n * 0.1)], q9 = Q[Math.ceil(n * 0.9) - 1], d = q9 - q1; if (!n) return [0, 1];
 if (d > 0 && b - q9 > 4 * d) b = q9 + 1.5 * d; if (d > 0 && q1 - a > 4 * d) a = q1 - 1.5 * d; V.filter(isFinite).concat(0).forEach(function (v) { a = Math.min(a, v); b = Math.max(b, v); }); if (a === b) b = 1; d = (b - a) * 0.08; return [a < 0 ? a - d : 0, b > 0 ? b + d : 0];
}

F.DIPENDE = { SCALA: SCALA, numero: numero, grandezze: grandezze, misura: misura, formule: formule, motivo: motivo, cima: cima, tondo: tondo, intervallo: intervallo, ascisse: ascisse, raddoppio: raddoppio, classe: classe, chiedi: chiedi, andamento: andamento, frase: frase, esito: esito, linea: linea, asse: asse, nomeDi: nomeDi, piano: piano, istante: istante };

/* ---------------------------------------------------------------- il pannello: o = {c, st, A, cursori() → [{k, nome, min, max, ...}] in vista, comandi() → [{k, nome, dillo(valore)}]} */
var CSS = '.fl-dip>.lb-campo label{min-width:4.6em}.fl-scala{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.fl-scala .lb-op{padding:7px 12px;min-height:40px}.fl-legge{margin:8px 2px 0;line-height:1.45}.fl-dip .fl-nota{margin-left:2px}.fl-eq{margin:9px 2px 0;line-height:1.7;overflow-x:auto;overflow-y:hidden}.fl-eq .fl-fo{font-size:1.2rem}.fl-fo{font-family:"Cambria Math","STIX Two Math","Latin Modern Math",Georgia,serif;font-size:1.05rem}.fl-fo .fx-fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 2px;line-height:1.3}.fl-fo .fx-fr>span:first-child{border-bottom:1px solid currentColor;padding:0 3px}.fl-fo .fx-fr>span:last-child{padding:2px 3px 0}.fl-fo .fx-rt{border-top:1px solid currentColor;padding:0 2px}.fl-ra,.fl-pa{display:inline-flex;margin:1px 1px 1px 2px}.fl-ra>.fx-rt,.fl-pd{align-self:baseline;line-height:1.3}.fl-fo .fx-fr,.fl-fo .fx-rt,.fl-pa{white-space:nowrap}.fl-rs,.fl-p1,.fl-p2{position:relative;-webkit-text-fill-color:transparent;overflow:hidden;line-height:1}.fl-rs{width:.62em}.fl-rs::before{content:"";position:absolute;inset:0;background:currentColor;clip-path:polygon(0 63%,24% 55%,50% 86%,90% 0,100% 0,100% 1px,57% 100%,45% 100%,18% 64%,3% 68%)}.fl-ra>.fx-rt{padding:1px 3px 0 1px}.fl-p1,.fl-p2{width:.34em}.fl-p1::before,.fl-p2::before{content:"";position:absolute;top:2%;bottom:2%;left:25%;right:-60%;border-left:1.6px solid currentColor;border-radius:100% 0 0 100%/50% 0 0 50%}.fl-p2::before{left:-60%;right:25%;border-left:0;border-right:1.6px solid currentColor;border-radius:0 100% 100% 0/0 50% 50% 0}.fl-ba>.fl-p1::before,.fl-ba>.fl-p2::before{border-radius:0}.fl-su{vertical-align:1em}.fl-x{color:#ffd24a;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;text-decoration-skip-ink:none}.fl-ora{margin-left:10px;padding:1px 9px;border-radius:99px;background:#ffd24a;color:#10183a;font-size:.82rem;font-weight:700;white-space:nowrap}.fl-curva{margin-top:10px;transition:opacity .15s}.fl-curva.att{opacity:.5}.fl-curva .lb-gr{padding-left:4px}.fl-dip .lb-q{scroll-margin:90px 0}.fl-dip .dom:focus{outline:none}@media(max-width:700px){.fl-scala .lb-op{min-height:44px}}@media(max-width:859px){.lb.fl-aperta .lb-scena{position:relative}}@media(prefers-reduced-motion:reduce){.fl-curva{transition:none}}@media(forced-colors:active){.fl-rs::before{background:CanvasText;forced-color-adjust:none}}';
F.dipende = function (o) {
 var l = g.Lab, h = l.h, D = g.document, c = o.c, st = o.st, S = [], Y = [], s = null, y = null, I = null, X = [], T = [], q = null, visto = false, scelta = null, pronto = false, tenuta = null, costo = 0.5, giro = 0, attesa = 0, chiave = '', altri = '', menuOra = '', dalGrafico = false, disegnata = [], G = null, fatte = [], conto = [0, 0];
 if (!D.getElementById('fldipcss')) { var css = D.createElement('style'); css.id = 'fldipcss'; css.textContent = CSS; D.head.appendChild(css); }
 var mS = l.menu({ nome: 'Cambio', opzioni: [], onch: function (k) { if (pronti()) scegli(k, y.id); } }), mY = l.menu({ nome: 'e guardo', opzioni: [], onch: function (id) { if (pronti()) scegli(s.k, id); } });
 var dom = h('p', { class: 'dom', tabindex: '-1', 'data-annuncia': '' }), scala = h('div', { class: 'fl-scala', role: 'group', 'aria-label': 'Per quanto si moltiplica' }), es = h('div', { class: 'fbk' }), bMostra = l.pulsante('Mostra la curva', function () { if (!pronti()) return; visto = true; q = null; aspetto(); mostra(true); });
 var box = h('div', { class: 'lb-q', style: 'margin-top:8px' }, [dom, scala, bMostra, es]), perche = h('p', { class: 'fl-nota' }), legge = h('p', { class: 'fl-legge' }), form = h('div'), detto = h('div', {}, [legge, form]), piede = h('p', { class: 'fl-nota' }), curva = h('div', { class: 'fl-curva' }, [h('p', { class: 'fl-nota', text: 'Calcolo la curva…' })]), bAltra = l.pulsante('Un’altra domanda →', aCaso, { classe: 'pri' }), bTieni = l.pulsante('Tieni questa curva', tieni);
 var sotto = h('div', { class: 'lb-riga' }, [bAltra, bTieni]), int = l.interruttore({ nome: 'Prima fammi indovinare', val: indovina, onch: function (si) { indovina = si; if (pronti() && si !== !visto) nuova(); } });
 var el = l.gruppo('Come dipende? Indovina, poi guarda la curva', [mS.el, mY.el, perche, box, curva, sotto, int.el], { chiuso: true }); el.classList.add('fl-dip');

 function trova(L, dove, che) { return L.filter(function (z) { return z[dove] === che; })[0] || null; }
 function ora(z) { return st.p[z.k] * (z.scala || 1); }
 function f(x) { return misura(c, st, s, x, [y])[0]; }
 function piene() { return Y.filter(function (z, j) { return !pronto || T.some(function (r) { return isFinite(r[j]); }); }); } // le grandezze che con questo cursore hanno almeno un valore
 function elenchi() { var a = S.map(function (z) { return [z.k, piano(z.nome)]; }), b = piene().map(function (z) { return [z.id, piano(nomeDi(z, st.p))]; }), t = JSON.stringify([a, b, s.k, y.id]); if (t !== menuOra) { menuOra = t; mS.opzioni(a, s.k); mY.opzioni(b, y.id); } }
 function scrivi1(e, t) { if (e.scritto === t) return false; e.scritto = t; e.innerHTML = t; return true; } // riscritto solo se cambia, così non viene riletto a ogni passo di un cursore
 function leggi() { S = o.cursori(); Y = grandezze(c, st); }
 function pronti() { if (!s || !y) { leggi(); if (S.length && Y.length) parti(); } return !!(s && y); } // il pannello si è appena aperto e non ha ancora scelto con che cosa cominciare
 function scegli(k, id) { var a = trova(S, 'k', k) || S[0], b = trova(Y, 'id', id) || Y[0]; if (!s || !y || a.k !== s.k || b.id !== y.id) tenuta = null; if (!s || a.k !== s.k) I = null; s = a; y = b; nuova(); }
 /* la coppia con cui si apre: la prima di c.dipende che c'è */
 function parti() { var L = (c.dipende || []).filter(function (d) { return trova(S, 'k', d[0]) && trova(Y, 'id', d[1]); })[0] || [S[0].k, Y[0].id]; scegli(L[0], L[1]); }
 function nuova() { q = indovina ? chiedi(c, st, s, y) : null; visto = !q; scelta = null; es.className = 'fbk'; es.innerHTML = ''; aspetto(); if (!menuOra) elenchi(); calcola(true); }

 /* ----- la domanda */
 function aspetto() {
  box.style.display = q ? '' : 'none'; bMostra.style.display = visto ? 'none' : ''; curva.style.display = visto ? '' : 'none'; bTieni.style.display = visto ? '' : 'none'; perche.style.display = visto && !q && indovina && scelta === null && !chiedi(c, st, s, y) ? '' : 'none';
  perche.textContent = 'Qui raddoppiare non dice niente (il valore è zero, cambia segno o il cursore non ci arriva): guarda direttamente la curva.'; if (!q) return;
  scrivi1(dom, 'Porti «' + esc(s.nome) + '» da ' + scrivi(s, q.x1) + ' a ' + scrivi(s, q.x2) + ' senza toccare il resto. Per quanto si moltiplica «' + esc(nomeDi(y, st.p)) + '»?'); if (visto) return;
  scala.innerHTML = ''; SCALA.forEach(function (t, i) { scala.appendChild(h('button', { type: 'button', class: 'lb-op', text: t, onclick: function () { rispondi(i); } })); });
 }
 function rispondi(i) {
  var ok = q.vanno.indexOf(i) >= 0; scelta = i; visto = true; conto[1]++; if (ok) conto[0]++; fatte.push(s.k + '/' + y.id);
  Array.prototype.forEach.call(scala.children, function (b, j) { b.disabled = true; if (q.vanno.indexOf(j) >= 0) { b.classList.add('si'); b.textContent = '✓ ' + SCALA[j]; } else if (j === i) { b.classList.add('no'); b.textContent = '✗ ' + SCALA[j]; } });
  es.className = 'fbk ' + (ok ? 'si' : 'no'); es.appendChild(h('b', { class: 'e', text: ok ? '✅ Giusto' : '❌ No: ' + SCALA[q.i] })); es.appendChild(h('span', { text: esito(q, y) + (conto[1] > 1 ? ' Finora ' + conto[0] + ' su ' + conto[1] + '.' : '') })); aspetto(); mostra(true);
 }
 /* una coppia a caso tra quelle con una risposta, tutte le risposte con la stessa probabilità, prima quelle non ancora viste */
 function aCaso() {
  if (!pronti()) return; var L = [], M, K = []; S.forEach(function (z) { var x0 = ora(z), r = raddoppio(z, x0, intervallo(z, x0)), a = r && misura(c, st, z, r[0], Y), b = r && misura(c, st, z, r[1], Y); if (r) Y.forEach(function (w, j) { var k = classe(a[j], b[j]); if (k && !(z.k === s.k && w.id === y.id)) L.push({ k: z.k, id: w.id, i: k.i }); }); });
  M = L.filter(function (z) { return fatte.indexOf(z.k + '/' + z.id) < 0; }); if (!M.length) { fatte = []; M = L; } if (!M.length) { nuova(); return; }
  M.forEach(function (z) { if (K.indexOf(z.i) < 0) K.push(z.i); }); var i = K[Math.floor(Math.random() * K.length)]; M = M.filter(function (z) { return z.i === i; }); i = M[Math.floor(Math.random() * M.length)]; indovina = true; int.metti(true); scegli(i.k, i.id); dom.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest' });
 }

 /* ----- la curva: i valori si calcolano a pezzi di pochi millisecondi (i modelli più lenti ci mettono mezzo secondo) */
 function calcola(leggila) {
  var x0 = ora(s), p = F.copia(st.p), k, mio, xs, t = [], i = 0; if (!I || (!dalGrafico && (x0 > I.b || (s.log && (x0 > 0.95 * I.b && I.b < s.max || x0 < I.b / 15))))) I = intervallo(s, x0); // trascinando sul grafico l'asse sta fermo
  delete p[s.k]; altri = JSON.stringify([s.k, p, Y.map(function (z) { return z.id; })]); k = altri + JSON.stringify(I); if (k === chiave) { if (pronto) mostra(leggila); return; }
  chiave = k; pronto = false; clearTimeout(attesa); mio = ++giro; xs = ascisse(s, I, costo > 1 ? 60 : 120);
  function pezzo() {
   if (mio !== giro || !el.isConnected) return; var t0 = Date.now(), n = i; while (i < xs.length && Date.now() - t0 < 14) t.push(misura(c, st, s, xs[i++], Y)); costo = (Date.now() - t0) / Math.max(1, i - n);
   if (i < xs.length) { curva.classList.add('att'); attesa = setTimeout(pezzo, 0); return; }
   X = xs; T = t; pronto = true; curva.classList.remove('att'); var L = piene(); if (L.length && L.indexOf(y) < 0) { scegli(s.k, L[0].id); return; } elenchi(); mostra(leggila);
  }
  pezzo();
 }
 /* le curve tenute portano il nome di quello che è cambiato da allora */
 function nomeTenuta() { var L = o.comandi().filter(function (z) { return z.k !== s.k && JSON.stringify(tenuta.p[z.k]) !== JSON.stringify(st.p[z.k]); }).map(function (z) { return z.nome + ' = ' + z.dillo(tenuta.p[z.k]); }); return L.length ? 'con ' + L.slice(0, 2).join(', ') + (L.length > 2 ? '…' : '') : 'tenuta'; }
 function tieni() { if (tenuta) tenuta = null; else if (pronto) tenuta = { P: disegnata, p: F.copia(st.p) }; mostra(); }
 function mostra(leggila) {
  if (!visto || !pronto) return; var j = Y.indexOf(trova(Y, 'id', y.id)), P = X.map(function (x, i) { return [x, T[i][j]]; }), A = andamento(P, f, s.intero), i = A && A.manca ? P.findIndex(function (p) { return !isFinite(p[1]); }) : -1;
  if (leggila) detto.setAttribute('data-annuncia', ''); else detto.removeAttribute('data-annuncia'); scrivi1(legge, A ? frase(A, s, y, i >= 0 ? motivo(c, st, s, X[i], y) : undefined) : 'Con questi valori «' + esc(nomeDi(y, st.p)) + '» non c’è quasi mai: cambia comando o grandezza.'); var altra = scrivi1(form, inFormule(j));
  disegnata = linea(P, A, f, s.intero);
  if (!G) { G = l.grafico({ nome: '', alto: 200, x: { nome: '', min: 0, max: 1 }, y: { nome: '' }, serie: [], onx: sposta }); curva.innerHTML = ''; curva.appendChild(G.el); curva.appendChild(detto); curva.appendChild(piede); }
  piede.textContent = 'Il pallino giallo è adesso: trascinalo, oppure muovi un altro comando e guarda come cambia la curva.' + (form.querySelector('.fl-x') ? ' Nella formula è in giallo e sottolineato quello che stai cambiando.' : '');
  G.canvas.setAttribute('aria-label', 'Grafico: ' + nomeDi(y, st.p) + ' al variare di ' + s.nome); G.lim = asse(disegnata, [f(ora(s))].concat(q ? [q.y1, q.y2] : [])); bTieni.textContent = tenuta ? 'Togli la curva tenuta' : 'Tieni questa curva';
  G.metti({ x: { nome: s.nome, unita: s.unita || s.um || '', min: I.da, max: I.b }, y: { nome: nomeDi(y, st.p), unita: unita(y), min: G.lim[0], max: G.lim[1] }, lettura0: ora(s), serie: (tenuta ? [{ id: 'prima', nome: nomeTenuta(), colore: l.COL.mu, tratto: [7, 5], punti: tenuta.P }] : []).concat([{ id: 'ora', nome: tenuta ? 'adesso' : nomeDi(y, st.p), colore: l.SERIE[0], tratto: [], largo: 2.8, punti: disegnata }]), punti: punti() }); if (altra) strette();
 }
 /* una formula più larga del pannello (telefoni piccoli, caratteri ingranditi) si rimpicciolisce un po'; se non basta, la riga scorre */
 function strette() { Array.prototype.forEach.call(form.querySelectorAll('.fl-eq'), function (e) { var k = e.clientWidth / e.scrollWidth; if (k > 0 && k < 1) e.firstChild.style.fontSize = Math.max(1, 1.2 * k - 0.01).toFixed(3) + 'rem'; }); }
 /* le formule della curva, una per riga, con in evidenza il simbolo del cursore */
 function inFormule(j) {
  var K = F.formula, L = formule(T, misura(c, st, s, ora(s), Y), y.id, j), x = K.simbolo(s), n = x && K.nome(x), manca = n && L.length && !L.some(function (z) { return !z.f || K.simboli(z.f).concat(K.simboli(z.nota, true)).indexOf(n) >= 0; });
  var tag = '<span class="fl-ora">adesso</span>'; return L.map(function (z) { return (!z.f ? '' : '<p class="fl-eq"><span class="fl-fo">' + K.parla(K.html(z.f, x)) + '</span>' + (z.ora && L.length > 1 ? tag : '') + '</p>') + (z.nota ? '<p class="fl-nota">' + K.nota(z.nota, x) + (!z.f && z.ora && L.length > 1 ? tag : '') + '</p>' : ''); }).join('') + (manca ? '<p class="fl-nota">Qui «' + esc(s.nome) + '» non c’è.</p>' : '');
 }
 function punti() { return (s.intero ? X.map(function (x, i) { return { x: x, y: T[i][Y.indexOf(trova(Y, 'id', y.id))], colore: l.SERIE[0] }; }) : []).concat(q ? [{ x: q.x1, y: q.y1, vuoto: true, nome: conUnita(q.y1, unita(y)) }, { x: q.x2, y: q.y2, vuoto: true, nome: conUnita(q.y2, unita(y)) }] : [], [{ x: ora(s), y: f(ora(s)), colore: l.COL.s }]); }
 function sposta(x) { var v = F._core.alPasso(x, { passo: s.intero ? 1 : s.log ? 0 : s.passo, min: s.min, max: s.max }); if (s.log) v = parseFloat(v.toPrecision(s.cifre || 3)); dalGrafico = true; o.A.imposta(s.k, parseFloat((v / (s.scala || 1)).toPrecision(9))); dalGrafico = false; }

 /* ----- da chiamare quando cambiano i parametri */
 function aggiorna() {
  if (!el.open || el.style.display === 'none') return; var a0 = altri, k0 = chiave, a = s, b = y; leggi(); if (!S.length || !Y.length) return;
  s = a && trova(S, 'k', a.k); y = b && trova(Y, 'id', b.id); if (!s || !y) { s = y = null; parti(); return; }
  calcola(); if (altri === a0) { if (visto && pronto && chiave === k0) G.metti({ punti: punti() }); return; }
  // sono cambiati gli altri parametri: i numeri della domanda non sono più quelli
  if (visto) { if (q) { q = null; scelta = -1; aspetto(); mostra(); } } else { q = chiedi(c, st, s, y); visto = !q; aspetto(); if (visto) mostra(); }
 }
 /* si vede solo quando si esplora. Sul telefono, col pannello aperto, la figura non resta attaccata in alto: servirebbe lo schermo intero */
 function vedi(si) { el.style.display = si ? '' : 'none'; var b = el.closest('.lb'); if (b) b.classList.toggle('fl-aperta', si && el.open); }
 el.addEventListener('toggle', function () { vedi(el.style.display !== 'none'); aggiorna(); });
 return { el: el, aggiorna: aggiorna, vedi: vedi };
};
if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
