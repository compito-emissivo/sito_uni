/* FisLab.dipende: il pannello "Come dipende?" dei laboratori di fisica. Si sceglie un comando e una grandezza, si prova a dire per quanto si
 * moltiplica la grandezza quando il comando raddoppia, poi si vede la curva intera con la sua legge (proporzionale, con la radice, non cambia...).
 * Qui non c'è nessuna formula di fisica: i numeri vengono da modello(p) e valori(st) del laboratorio, gli stessi della figura, presi prima di essere
 * arrotondati (F.interi). Il laboratorio dice soltanto:
 *   nei cursori (C.cur)   intero: true se valgono solo i numeri interi, curva: false per lasciarlo fuori, um: unità dell'asse se la scrive `testo`,
 *                         una: come si chiama una unità in più ("vagone") quando il cursore conta delle cose
 *   nelle letture         t: 'avvio' | 'fine' se il valore cambia durante il moto (quale istante conta), t: false per lasciarla fuori, anche t(p);
 *                         um: unità, se non è in `unita`
 *   grandezze: [{id, nome, unita, num(st)}]   altri numeri da poter scegliere, che non stanno tra le letture (NaN dove non ci sono)
 *   dipende: [['m', 'a'], ...]                comando e grandezza con cui si apre: la prima coppia che c'è
 * Le risposte date qui non toccano i progressi. Le leggi trovate sono controllate in tests/dipende_fisica_test.js e in lab_fisica_prova.js. */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('./lab.js') : null), EPS = 1e-6, indovina = true;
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
 return Y.map(function (y) {
  var x, w = istante(y, p), R; if (y.num) x = y.num(z); else { if (w === false) return NaN; w = w === 'fine' ? z.T : 0; R = V[w] = V[w] || adesso(w); x = numero(R.r[y.id], R.V); }
  return typeof x !== 'number' ? NaN : Math.abs(x) < 1e-9 ? 0 : x; // i resti di arrotondamento diventano 0 come in F.n
 });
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
function intervallo(s, x0) { var a = s.min, b = s.max; if (s.log) b = Math.min(b, tondo(4 * Math.max(x0, a))); return { a: a, b: b, da: a > 0 && a <= 0.3 * b ? 0 : a }; }
function ascisse(s, I, n) { var L = [], i; if (s.intero) for (i = Math.ceil(I.a - 1e-9); i <= I.b + 1e-9; i++) L.push(i); else for (i = 0; i <= n; i++) L.push(parseFloat((I.a + (I.b - I.a) * i / n).toPrecision(12))); return L; }
/* [da, a]: un raddoppio che il cursore può fare. Si parte dal valore di adesso; se il doppio non ci sta, ci si arriva; da zero si prende un valore di mezzo */
function raddoppio(s, x0, I) {
 function passo(v) { return s.intero ? Math.round(v) : s.passo ? parseFloat((Math.round(v / s.passo) * s.passo).toPrecision(9)) : parseFloat(v.toPrecision(2)); }
 var L = [x0, passo(x0 / 2), passo(I.b / 4), passo(I.a / 4), I.a, passo(I.b / 2)], i, e = 1e-9 * (I.b - I.a); for (i = 0; i < L.length; i++) if (Math.abs(L[i]) > e && L[i] >= I.a - e && L[i] <= I.b + e && 2 * L[i] >= I.a - e && 2 * L[i] <= I.b + e) return [L[i], parseFloat((2 * L[i]).toPrecision(9))]; return null;
}
/* per quanto si moltiplica da y1 a y2: {r, i: posto nella SCALA, vanno: risposte accettate (vicino a un confine valgono tutte e due)}; null se il rapporto non dice niente */
function classe(y1, y2) {
 if (!isFinite(y1) || !isFinite(y2) || y1 * y2 <= 0) return null; var r = y2 / y1, C = [0.5, 1, 2], i, k; for (k = 0; k < 3; k++) if (Math.abs(r / C[k] - 1) < 1e-5) return { r: C[k], i: 2 * k + 1, vanno: [2 * k + 1] };
 i = r < 0.5 ? 0 : r < 1 ? 2 : r < 2 ? 4 : 6; return { r: r, i: i, vanno: [i].concat(C.map(function (c, k) { return Math.abs(r / c - 1) < 0.02 ? 2 * k + 1 : -1; }).filter(function (k) { return k >= 0; })) };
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
   var q = [1e-2, 1e-3, 1e-4].map(function (d) { return Math.max.apply(null, [f(x - d * largo), f(x + d * largo)].filter(isFinite).map(function (v) { return A.v * v; })); }); // se avvicinandosi non smette di salire non è un massimo: va all'infinito
   B[i] = q[2] > q[1] && q[2] - q[1] > 0.6 * (q[1] - q[0]) ? { x: x, tipo: 'infinito' } : { x: x, y: nullo(y), tipo: 'punta' };
  } else { // fine o inizio di un tratto fermo
   x = A.v ? Q[C.da][0] : Q[A.a][0]; X = A.v ? Q[C.da - 1][0] : Q[A.a + 1][0]; y = A.v ? C.y : A.y; if (!intero) { for (k = 0; k < 30; k++) { var m = (x + X) / 2, w = f(m); if (Math.abs(w - y) <= e) x = m; else X = m; } x = pulito((x + X) / 2, 1e-5, function (z) { return Math.abs(f(z) - y) <= e; }); } B[i] = { x: x, tipo: 'piega' };
  }
 }
 return { p: P.map(function (p) { return { v: p.v, y: p.y }; }), b: B };
}
/* che legge è, dai punti P = [[x, y], ...] a passi uguali (y = NaN dove non c'è); f(x) serve solo a precisare dove cambia. Si dice una legge solo se vale in tutti i punti */
function andamento(P, f, intero) {
 var Q = P.filter(function (p) { return isFinite(p[1]); }), n = Q.length, mi = Infinity, ma = -Infinity, M, amp, i, r = { manca: P.length - n }; if (n < 3) return null;
 function con(o) { for (var k in o) r[k] = o[k]; return r; }
 Q.forEach(function (p) { mi = Math.min(mi, p[1]); ma = Math.max(ma, p[1]); }); M = Math.max(Math.abs(mi), Math.abs(ma)); amp = ma - mi;
 if (M === 0) return con({ tipo: 'zero' }); if (amp <= EPS * M) return con({ tipo: 'costante', y: (mi + ma) / 2 }); if (amp <= 2e-3 * M) return con({ tipo: 'quasi', y: (mi + ma) / 2 });
 // potenze: y / x^e uguale dappertutto; mod = vale con |x|
 for (i = 0; i < ESP.length * 2; i++) {
  var e = ESP[i % ESP.length], mod = i >= ESP.length, k0 = null; if (mod && !(Q[0][0] < 0)) break;
  if (Q.every(function (p) { if (p[0] === 0) return e > 0 && Math.abs(p[1]) <= EPS * M; if (p[0] < 0 && e % 1 && !mod) return false; var k = p[1] / Math.pow(mod ? Math.abs(p[0]) : p[0], e); if (k0 === null) { k0 = k; return k !== 0; } return Math.abs(k / k0 - 1) <= EPS * 10; }) && k0) return con({ tipo: 'potenza', e: e, k: k0, mod: mod });
 }
 var a = (Q[n - 1][1] - Q[0][1]) / (Q[n - 1][0] - Q[0][0]), b = Q[0][1] - a * Q[0][0]; if (Q.every(function (p) { return Math.abs(p[1] - a * p[0] - b) <= EPS * 10 * amp; })) return con({ tipo: 'retta', a: a, b: b });
 // un buco in mezzo (più di un punto) spezza la curva: niente frase
 for (var i0 = 0; !isFinite(P[i0][1]); i0++); for (var i1 = P.length - 1; !isFinite(P[i1][1]); i1--); if (i1 - i0 + 1 - n > 1) return con({ tipo: 'vario' });
 var T = tratti(Q, f, amp, intero); if (!T) return con({ tipo: 'vario' }); if (T.p.length === 1) return con({ tipo: 'sempre', v: T.p[0].v, c: piega(Q) }); return con({ tipo: 'tratti', p: T.p, b: T.b });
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
 if (r.tipo === 'zero') t = 'Con questi valori è sempre zero.'; else if (r.tipo === 'costante') t = 'Non dipende da ' + X + ': resta ' + V(r.y) + '.'; else if (r.tipo === 'quasi') t = 'Quasi non dipende da ' + X + ': in tutto cambia meno dello 0,2%.';
 else if (r.tipo === 'potenza') { t = LEGGI[r.e][0] + X + LEGGI[r.e][1]; if (r.mod) t += ' Il segno non conta.'; }
 else if (r.tipo === 'retta') { uno = !(s.unita || s.um) && !s.intero && s.max - s.min <= 3 ? 0.1 : 1; t = 'È una retta, non una proporzione: ' + (s.testo ? 'non' : 'ogni ' + (uno === 1 ? s.una || GRANDI[s.unita] || s.unita || 'unità' : '0,1') + ' in più ' + (r.a > 0 ? 'aggiunge ' : 'toglie ') + V(Math.abs(r.a) * uno) + ', ma la retta non') + ' passa per lo zero.'; }
 else if (r.tipo === 'sempre') t = (r.v > 0 ? 'Cresce' : 'Cala') + (r.c ? (r.v * r.c > 0 ? ', e sempre più in fretta.' : ', ma sempre più piano.') : ' sempre, ma non in proporzione.');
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

F.DIPENDE = { SCALA: SCALA, numero: numero, grandezze: grandezze, misura: misura, motivo: motivo, cima: cima, tondo: tondo, intervallo: intervallo, ascisse: ascisse, raddoppio: raddoppio, classe: classe, andamento: andamento, frase: frase, nomeDi: nomeDi, piano: piano, istante: istante };
if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
