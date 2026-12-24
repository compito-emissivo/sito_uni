/* Disegno tecnico · laboratori del Blocco 8 (slide 6, p. 67–90; slide 9): lavorazioni, quotatura funzionale e tecnologica. Cinque strumenti:
 *  tornio  – si sceglie l'ordine delle lavorazioni e il pezzo nasce, con le quote che servono all'operatore (precedenze controllate una a una)
 *  tecno   – la stessa forma quotata in quattro modi: quali misure legge direttamente chi la tornisce?
 *  fresa   – cave con fresa a disco e a candela, foro cieco con la punta a elica: geometria e quote
 *  funz    – quote funzionali, non funzionali e ausiliarie in due pezzi accoppiati
 *  quale   – famiglie di lavorazioni, prodotti tipici, rugosità, strumenti di misura
 * Verdetti sempre calcolati; prove in tests/atlante_disegno_b8_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var F = g.DisFoglio || req('../core/foglio.js'), T = g.DisTavolo || req('../core/tavolo.js'), U = g.FisUI || req('../../fisica/core/ui.js'), N = g.FisNum || req('../../fisica/core/num.js'), Q = g.DisQuote || req('../b7/quote.js');
var h = U.h, num = Q.num, O = [0, 0], INCH = F.INCH;
function V(a, b, t, col, w) { return F.linea(a, b, t || 'v', O, col, w); }
function attivo(si, a) { var b = h('button', a); b.disabled = !si; return b; }

/* ================= tornio: il pezzo nasce ================= */
/* x da 0 (mandrino) a L (faccia libera, origine delle quote); raggi in mm. Ogni operazione: { id, nome, usa (quota letta), prima: [[id, perché], ...] } */
var DT = 2, PASSO = 0.25;
function genPezzo(tipo, rnd) {
 rnd = rnd || Math.random; function r(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
 var p = { tipo: tipo, L: 5 * r(18, 22), extra: 3, r0: r(17, 20) }; p.a1 = 5 * r(9, 12); p.r1 = p.r0 - r(3, 4); p.a2 = 5 * r(4, 6); p.r2 = p.r1 - r(3, 4); p.gl = 4; p.gp = 1.5; p.sm = 2;
 if (tipo === 'foro') { p.f1 = r(4, 5); p.p1 = 5 * r(7, 8); p.f2 = p.f1 + r(2, 3); p.p2 = 5 * r(3, 4); p.r2 = p.r1; }
 if (tipo === 'filetto') { p.cb = 6; p.cx = 5 * r(1, 2) + 3; p.cl = r(8, 11); p.ch = 3; }
 p.ops = operazioni(p); return p;
}
function operazioni(p) {
 var o = [], faccia = 'la faccia spianata è il riferimento di tutte le lunghezze: va fatta per prima';
 function op(id, nome, prima) { o.push({ id: id, nome: nome, prima: prima || [] }); }
 op('spiana', 'Spianare la faccia di estremità');
 op('cil1', 'Tornire a ⌀' + 2 * p.r1 + ' per ' + p.a1 + ' mm', [['spiana', faccia]]);
 if (p.tipo !== 'foro') op('cil2', 'Tornire a ⌀' + 2 * p.r2 + ' per ' + p.a2 + ' mm', [['cil1', 'si parte dal diametro più grande: il gradino più piccolo si ricava da quello già tornito']]);
 if (p.tipo === 'filetto') {
  op('gola', 'Gola di scarico larga ' + p.gl + ' mm', [['cil2', 'la gola si scava nel tratto già portato a diametro']]);
  op('smusso', 'Smusso ' + p.sm + ' × 45°', [['cil2', 'lo smusso si fa sullo spigolo definitivo, dopo la tornitura del tratto']]);
  op('filetto', 'Filettare M' + 2 * p.r2, [['gola', 'senza gola l\'utensile per filettare non ha spazio per uscire'], ['smusso', 'lo smusso serve all\'imbocco del filetto: va fatto prima']]);
  op('cava', 'Fresare la cava con la fresa a candela', [['filetto', 'prima si finisce tutto quello che si fa al tornio, poi il pezzo passa alla fresatrice']]);
 } else if (p.tipo === 'rettifica') {
  op('gola', 'Gola di scarico per la mola', [['cil2', 'la gola si scava nel tratto già portato a diametro']]);
  op('smusso', 'Smusso ' + p.sm + ' × 45°', [['cil2', 'lo smusso si fa sullo spigolo definitivo, dopo la tornitura del tratto']]);
  op('tempra', 'Temprare', [['gola', 'da temprato il pezzo è troppo duro per l\'utensile da tornio: la gola va fatta prima'], ['smusso', 'da temprato il pezzo è troppo duro per l\'utensile da tornio: lo smusso va fatto prima']]);
  op('rettifica', 'Rettificare il tratto ⌀' + 2 * p.r2, [['tempra', 'la tempra deforma un poco il pezzo: la rettifica viene dopo e lo porta a misura']]);
 } else {
  op('smusso', 'Smusso esterno ' + p.sm + ' × 45°', [['cil1', 'lo smusso si fa sullo spigolo definitivo, dopo la tornitura del tratto']]);
  op('centro', 'Fare l\'invito con la punta a centrare', [['spiana', faccia]]);
  op('fora', 'Forare ⌀' + 2 * p.f1 + ', profondità ' + p.p1 + ' mm', [['centro', 'senza invito la punta a elica scivola e il foro esce fuori asse']]);
  op('allarga', 'Allargare a ⌀' + 2 * p.f2 + ' per ' + p.p2 + ' mm', [['fora', 'l\'utensile per interni entra solo in un foro già fatto']]);
 }
 return o;
}
/* che cosa manca per poter fare l'operazione id, dato l'elenco di quelle fatte: null se si può */
function impedimento(p, fatte, id) { var x = p.ops.filter(function (o) { return o.id === id; })[0], q = x.prima.filter(function (z) { return fatte.indexOf(z[0]) < 0; })[0]; if (q) return q[1]; if (id !== 'spiana' && fatte.indexOf('spiana') < 0) return 'la faccia spianata è il riferimento di tutte le lunghezze: va fatta per prima'; return null; }
/* tutti gli ordini ammessi, contati (per i test e per il messaggio finale) */
function ordini(p) { var ids = p.ops.map(function (o) { return o.id; }), memo = {}; function f(fatte) { var k = fatte.slice().sort().join(); if (memo[k] !== undefined) return memo[k]; if (fatte.length === ids.length) return 1; var n = 0; ids.forEach(function (i) { if (fatte.indexOf(i) < 0 && !impedimento(p, fatte, i)) n += f(fatte.concat([i])); }); return memo[k] = n; } return f([]); }
/* profilo dopo le operazioni di elenco, l'ultima eseguita per la frazione f: raggi esterni e interni cella per cella */
function profilo(p, elenco, f) {
 var n = Math.round((p.L + p.extra) / PASSO), R = [], B = [], i, soprametallo = p.tipo === 'rettifica' ? 0.3 : 0; for (i = 0; i < n; i++) { R.push(p.r0 + 1.5); B.push(0); } // barra grezza: 1,5 mm in più sul raggio
 function x(i) { return (i + 0.5) * PASSO; }
 elenco.forEach(function (id, k) {
  var q = k === elenco.length - 1 ? f : 1, tot = p.L + p.extra;
  for (i = 0; i < n; i++) { var X = x(i), da = p.L - X;
   if (id === 'spiana' && X > p.L && R[i] > (1 - q) * (p.r0 + 1.5)) R[i] = q >= 1 ? 0 : (1 - q) * (p.r0 + 1.5);
   if (id === 'cil1' && da < p.a1 * q && da > 0) R[i] = Math.min(R[i], p.r1);
   if (id === 'cil2' && da < p.a2 * q && da > 0) R[i] = Math.min(R[i], p.r2 + soprametallo);
   if (id === 'gola' && da < p.a2 && da > p.a2 - p.gl) R[i] = Math.min(R[i], p.r2 - p.gp * q);
   if (id === 'smusso' && da > 0 && da < p.sm * q) R[i] = Math.min(R[i], (p.tipo === 'foro' ? p.r1 : p.r2) - (p.sm - da) * 1);
   if (id === 'rettifica' && da > 0 && da < p.a2 * q) R[i] = Math.min(R[i], p.r2);
   if (id === 'centro' && da > 0) { if (da < 3 * q) B[i] = Math.max(B[i], 3 * q - da > 1.5 ? 1.2 : 0.8); }
   if (id === 'fora' && da > 0) { var z = p.p1 * q - da; if (z > 0) B[i] = Math.max(B[i], p.f1); else if (z > -p.f1 / Math.sqrt(3)) B[i] = Math.max(B[i], p.f1 + z * Math.sqrt(3)); }
   if (id === 'allarga' && da > 0 && da < p.p2 * q) B[i] = Math.max(B[i], p.f2);
  }
 });
 return { R: R, B: B, x: x, n: n, tot: p.L + p.extra };
}
function volume(P) { var v = 0; P.R.forEach(function (r, i) { v += Math.max(0, r * r - P.B[i] * P.B[i]); }); return Math.PI * v * PASSO; }
/* quote usate dalle operazioni fatte: [da faccia a, a faccia b (distanze dalla faccia libera), testo, lato] */
function quoteCiclo(p, fatte) {
 var q = []; function c(id, a, b, t, l) { if (fatte.indexOf(id) >= 0) q.push({ a: p.L - a, b: p.L - b, t: t || String(a - b), l: l || 'g', id: id }); }
 c('cil1', p.a1, 0); c('cil2', p.a2, 0); c('gola', p.a2, p.a2 - p.gl); c('fora', p.p1, 0, null, 's'); c('allarga', p.p2, 0, null, 's'); c('cava', p.a1, p.a1 - p.cx, null, 's'); c('cava', p.a1 - p.cx, p.a1 - p.cx - p.cl, null, 's'); return q;
}
function figTornio(p, elenco, f, quote) {
 var P = profilo(p, elenco, f), s = '', i, up = '', dn = '', last = null, ult = elenco[elenco.length - 1], Rm = p.r0 + 1.5, sez = p.tipo === 'foro', id = 'tr' + Math.random().toString(36).slice(2, 8);
 function cont(sg) { var d = '', pr = null; for (var i = 0; i < P.n; i++) { if (P.R[i] <= 0.01) break; var x0 = i * PASSO, x1 = x0 + PASSO; if (pr === null) d += 'M' + x0 + ' ' + -sg * P.R[i]; else if (P.R[i] !== pr) d += 'V' + (-sg * P.R[i]).toFixed(3); d += 'H' + x1; pr = P.R[i]; last = x1; } return { d: d, r: pr }; }
 var A = cont(1), Z = cont(-1); up = A.d + 'V0'; dn = Z.d + 'V0';
 s += '<path d="' + up + 'H0z' + dn + 'H0z" fill="' + (elenco.indexOf('tempra') >= 0 ? '#f7c9a8' : '#cfe3f7') + '"/>';
 if (sez) { s += '<clipPath id="' + id + '"><path d="' + up + 'H0z' + dn + 'H0z"/></clipPath><g clip-path="url(#' + id + ')">'; for (var c = -2 * Rm; c < last + 2 * Rm; c += 3) s += V([c, -Rm], [c + 2 * Rm, Rm], 'f'); s += '</g>'; var bi = '', k = 0; for (i = P.n - 1; i >= 0; i--) if (P.B[i] > 0) k = i; if (P.B.some(function (b) { return b > 0; })) { var top = '', bot = '', pr = null; for (i = k; i < P.n && P.R[i] > 0.01; i++) { var x0 = i * PASSO; if (pr === null) { top += 'M' + x0 + ' 0V' + -P.B[i]; bot += 'M' + x0 + ' 0V' + P.B[i]; } else if (pr !== P.B[i]) { top += 'V' + -P.B[i]; bot += 'V' + P.B[i]; if (Math.abs(pr - P.B[i]) > 0.9) bi += V([x0, -Math.max(pr, P.B[i])], [x0, Math.max(pr, P.B[i])]); } top += 'H' + (x0 + PASSO); bot += 'H' + (x0 + PASSO); pr = P.B[i]; } s += '<path d="' + top + 'V0H' + k * PASSO + 'z' + bot + 'V0H' + k * PASSO + 'z" fill="#f6f4ec"/><path d="' + top + bot + '" fill="none" stroke="' + INCH + '" stroke-width="0.7"/>' + bi; } }
 s += '<path d="' + A.d + 'V0' + Z.d + 'V0" fill="none" stroke="' + INCH + '" stroke-width="0.7" stroke-linejoin="round"/>';
 for (i = 1; i < P.n; i++) if (P.R[i] > 0.01 && Math.abs(P.R[i] - P.R[i - 1]) > 0.27) { var m = Math.max(P.R[i], P.R[i - 1]); if (!sez) s += V([i * PASSO, -m], [i * PASSO, m]); }
 if (elenco.indexOf('smusso') >= 0 && !sez && !(ult === 'smusso' && f < 1)) s += V([p.L - p.sm, -p.r2], [p.L - p.sm, p.r2]);
 if (elenco.indexOf('filetto') >= 0) { var q = ult === 'filetto' ? f : 1, xf = p.L - p.sm / 2, xe = p.L - q * (p.a2 - p.gl); if (xe < xf) [1, -1].forEach(function (k) { s += V([Math.max(xe, p.L - p.a2 + p.gl), k * (p.r2 - 1.2)], [xf, k * (p.r2 - 1.2)], 'f'); }); }
 if (elenco.indexOf('cava') >= 0) { var qc = ult === 'cava' ? f : 1, c0 = p.L - p.a1 + p.cx, c1 = c0 + p.cl * qc, rb = p.cb / 2; s += '<path d="M' + c0 + ' ' + -rb + 'H' + c1 + 'A' + rb + ' ' + rb + ' 0 0 1 ' + c1 + ' ' + rb + 'H' + c0 + 'A' + rb + ' ' + rb + ' 0 0 1 ' + c0 + ' ' + -rb + 'z" fill="#8fb4dc" stroke="' + INCH + '" stroke-width="0.7"/>' + V([c0, -rb - 2], [c0, rb + 2], 'a') + V([c1, -rb - 2], [c1, rb + 2], 'a'); }
 s += V([-9, 0], [p.L + 9, 0], 'a');
 s += '<path d="M-14 ' + -(Rm + 8) + 'H-3V' + -(Rm + 3) + 'H9V' + -Rm + 'H-3V' + Rm + 'H9V' + (Rm + 3) + 'H-3V' + (Rm + 8) + 'H-14z" fill="#3f66b8"/>'; // mandrino
 if (elenco.length && f < 1) { // utensile
  var or = '#f08c00', tx, ty, U1 = function (x, r) { return '<path d="M' + x + ' ' + r + 'l5 2v14h-5z" fill="' + or + '"/>'; };
  if (ult === 'spiana') s += U1(p.L, (1 - f) * Rm); if (ult === 'cil1') s += U1(p.L - p.a1 * f, p.r1); if (ult === 'cil2') s += U1(p.L - p.a2 * f, p.r2); if (ult === 'smusso') s += U1(p.L - p.sm * f, (sez ? p.r1 : p.r2) - 0.5);
  if (ult === 'gola') s += '<rect x="' + (p.L - p.a2) + '" y="' + (p.r2 - p.gp * f) + '" width="' + p.gl + '" height="16" fill="' + or + '"/>'; if (ult === 'filetto') s += '<path d="M' + (p.L - f * (p.a2 - p.gl)) + ' ' + (p.r2 - 1.2) + 'l2.5 4v14h-5v-14z" fill="' + or + '"/>';
  if (ult === 'rettifica') s += '<rect x="' + (p.L - p.a2 * f - 0) + '" y="' + -(p.r2 + 22) + '" width="10" height="22" fill="#b5651d"/>'; if (ult === 'cava') s += '<circle cx="' + (p.L - p.a1 + p.cx + p.cl * f) + '" cy="0" r="' + (p.cb / 2 - 0.4) + '" fill="' + or + '"/>';
  if (ult === 'centro' || ult === 'fora' || ult === 'allarga') { var rr = { centro: 1.2, fora: p.f1, allarga: p.f2 }[ult], pp = { centro: 3, fora: p.p1, allarga: p.p2 }[ult] * f; tx = p.L - pp; ty = ult === 'allarga' ? null : rr / Math.sqrt(3); s += ty !== null ? '<path d="M' + (tx - ty) + ' 0L' + tx + ' ' + -rr + 'H' + (tx + 60) + 'V' + rr + 'H' + tx + 'z" fill="' + or + '" fill-opacity="0.9"/>' : '<path d="M' + tx + ' ' + rr + 'v-4h60v3h-57z" fill="' + or + '"/>'; }
  if (ult === 'tempra') s += '<rect x="0" y="' + -Rm + '" width="' + p.L + '" height="' + 2 * Rm + '" fill="#ff5a1f" fill-opacity="' + 0.7 * Math.sin(Math.PI * f) + '"/>';
 }
 if (quote) { var g1 = quoteCiclo(p, elenco.slice(0, f < 1 ? -1 : undefined)); ['g', 's'].forEach(function (l) { var righe = []; g1.filter(function (q) { return q.l === l; }).sort(function (a, b) { return (a.b - a.a) - (b.b - b.a); }).forEach(function (q) { var y = 0; while (righe[y] && righe[y].some(function (z) { return q.a < z[1] && q.b > z[0]; })) y++; (righe[y] = righe[y] || []).push([q.a, q.b]); var k = l === 'g' ? -1 : 1, Y = k * (Rm + 6 + 8 * y), r0 = k * (sez && l === 's' ? 5 : p.r2); s += Q.lineaQuota([q.a, Y], [q.b, Y], q.t, [[[q.a, r0], [q.a, Y + 2 * k]], [[q.b, r0], [q.b, Y + 2 * k]]], O, q.id === ult ? Q.COL.sel : null); }); }); }
 return F.svg(s, [-15, -Rm - 34, p.L + 24, Rm + 24], 2);
}

/* ================= quotatura tecnologica: che cosa legge l'operatore ================= */
/* albero con collare: spallamenti 0..n; quelli a sinistra del collare si torniscono dalla faccia sinistra, gli altri dalla destra */
function percorso(quote, a, b) { var prec = {}, coda = [a]; prec[a] = -1; while (coda.length) { var x = coda.shift(); quote.forEach(function (q, i) { var y = q[0] === x ? q[1] : q[1] === x ? q[0] : null; if (y !== null && prec[y] === undefined) { prec[y] = [x, i]; coda.push(y); } }); } var o = []; for (x = b; x !== a; x = prec[x][0]) o.unshift(prec[x][1]); return o; }
var SCH = { serie: 'In serie', sinistra: 'Tutta da sinistra', destra: 'Tutta da destra', tecno: 'Da sinistra e da destra' };
function genAlbero(rnd) { rnd = rnd || Math.random; function r(a, b) { return a + Math.floor(rnd() * (b - a + 1)); } var n = r(5, 6), c = r(2, n - 3), l = [], R = [], i; for (i = 0; i < n; i++) { l.push(5 * r(2, 5)); } R[c] = 19; for (i = c - 1; i >= 0; i--) R[i] = R[i + 1] - r(3, 5); for (i = c + 1; i < n; i++) R[i] = R[i - 1] - r(3, 5); var x = [0]; l.forEach(function (v) { x.push(x[x.length - 1] + v); }); return { l: l, R: R, c: c, x: x, n: n }; }
function schemaQ(a, k) { var o = [], i; if (k === 'serie') for (i = 0; i < a.n; i++) o.push([i, i + 1]); else if (k === 'sinistra') for (i = 1; i <= a.n; i++) o.push([0, i]); else if (k === 'destra') for (i = 0; i < a.n; i++) o.push([i, a.n]); else { for (i = 1; i <= a.c; i++) o.push([0, i]); for (i = a.c + 1; i < a.n; i++) o.push([i, a.n]); o.push([0, a.n]); } return o; }
/* lavorazioni in ordine: taglio a lunghezza, gradini di destra dal più lungo, poi (pezzo girato) quelli di sinistra */
function lavori(a) { var o = [{ da: 0, a: a.n, t: 'Tagliare la barra a lunghezza' }], i; for (i = a.c + 1; i < a.n; i++) o.push({ da: i, a: a.n, t: 'Tornire ⌀' + 2 * a.R[i] + ' partendo dalla faccia destra' }); for (i = a.c; i > 0; i--) o.push({ da: 0, a: i, t: 'Girato il pezzo, tornire ⌀' + 2 * a.R[i - 1] + ' dalla faccia sinistra' }); return o; }
function leggi(a, k) { var q = schemaQ(a, k); return lavori(a).map(function (w) { var p = percorso(q, w.da, w.a); return { t: w.t, L: a.x[w.a] - a.x[w.da], quote: p.map(function (i) { return a.x[q[i][1]] - a.x[q[i][0]]; }), n: p.length, idx: p, da: w.da, a: w.a }; }); }
function calcoli(a, k) { return leggi(a, k).filter(function (z) { return z.n > 1; }).length; }
function genTecno(tipo, st) {
 var a = st.a = genAlbero(), k = Object.keys(SCH);
 if (tipo === 'scegli') { st.k = 'serie'; var op = U.opzioni(SCH.tecno, k.filter(function (z) { return z !== 'tecno'; }).map(function (z) { return SCH[z]; })); return { tool: 'tscegli', testo: 'L\'albero ha un collare: i gradini a destra si torniscono partendo dalla faccia destra, poi si gira il pezzo e si fanno quelli a sinistra. Quale quotatura dà all\'operatore tutte le lunghezze già pronte?', opz: op.opz, ok: op.ok, sol: 'Lunghezze da calcolare a mano: ' + k.map(function (z) { return SCH[z].toLowerCase() + ' ' + calcoli(a, z); }).join('; ') + '.' }; }
 st.k = U.pick(['serie', 'sinistra', 'destra']); var L = leggi(a, st.k), da = L.filter(function (z) { return z.n > 1; }), w = U.pick(da.length ? da : L);
 return { tool: 'tleggi', w: w, testo: 'Disegno quotato "' + SCH[st.k].toLowerCase() + '". Lavorazione: ' + w.t.toLowerCase() + '. Per quale lunghezza deve avanzare l\'utensile?', forma: 'num', atteso: w.L, tol: 0.002, unita: 'mm', sol: (w.n === 1 ? 'È scritta direttamente: ' : 'Va ricavata da ' + w.n + ' quote (' + w.quote.join(', ') + '): ') + w.L + ' mm. ' + (w.n > 1 ? 'Ogni quota in più aggiunge il suo errore.' : '') };
}

/* ================= fresatura e foratura ================= */
function uscita(D, p) { return Math.sqrt(p * (D - p)); } // tratto dal centro della fresa a disco al punto in cui esce dalla superficie
function vertice(d, H) { return H + d / 2 / Math.tan(Math.PI / 3); } // punta a 120°
function genFresa(tipo, st) {
 st.m = { disco: 'disco', candela: 'candela', foro: 'foro' }[tipo] || st.m;
 if (tipo === 'disco') { st.D = U.pick([40, 50, 60, 80]); st.p = U.rnd(3, 6); st.q3 = 5 * U.rnd(4, 7); var u = uscita(st.D, st.p); return { tool: 'fdisco', testo: 'Fresa a disco ⌀' + st.D + ', profondità di cava ' + st.p + ' mm, centro della fresa a ' + st.q3 + ' mm dall\'estremità dell\'albero. Quanto è lunga in tutto la cava, misurata sulla superficie?', forma: 'num', atteso: st.q3 + u, unita: 'mm', sol: 'Oltre il centro la fresa lascia un tratto curvo lungo √(p·(D − p)) = √(' + st.p + ' · ' + (st.D - st.p) + ') = ' + N.fmt(u, 4) + ' mm. In tutto ' + st.q3 + ' + ' + N.fmt(u, 4) + ' = ' + N.fmt(st.q3 + u, 4) + ' mm. Per questo si quotano il centro e il ⌀ della fresa, non la fine della curva.' }; }
 if (tipo === 'candela') { st.b = U.pick([5, 6, 8, 10]); st.q3 = U.rnd(8, 14); st.q4 = U.rnd(12, 25); st.p = 4; var tot = st.q4 + st.b, m = Math.random() < 0.5; return { tool: 'fcand', testo: 'Cava fatta con una fresa a candela ⌀' + st.b + ': primo centro a ' + st.q3 + ' mm dalla faccia, corsa tra i centri ' + st.q4 + ' mm. ' + (m ? 'Quanto è lunga in tutto la cava?' : 'A che distanza dalla faccia comincia la cava?'), forma: 'num', atteso: m ? tot : st.q3 - st.b / 2, unita: 'mm', sol: m ? 'Corsa + un raggio per parte: ' + st.q4 + ' + ' + st.b + ' = ' + tot + ' mm.' : 'Un raggio prima del primo centro: ' + st.q3 + ' − ' + num(st.b / 2) + ' = ' + num(st.q3 - st.b / 2) + ' mm.' }; }
 if (tipo === 'foro') { st.d = U.pick([6, 8, 10, 12, 16]); st.H = 5 * U.rnd(3, 6); var v = vertice(st.d, st.H); return { tool: 'fforo', testo: 'Foro cieco ⌀' + st.d + ' ↧' + st.H + ' fatto con una punta a elica (cono disegnato a 120°). A che profondità arriva il vertice?', forma: 'num', atteso: v, unita: 'mm', sol: 'Il cono aggiunge (d/2)/tan 60° = ' + N.fmt(st.d / 2 / Math.tan(Math.PI / 3), 3) + ' mm: ' + st.H + ' + ' + N.fmt(v - st.H, 3) + ' = ' + N.fmt(v, 4) + ' mm. Si quota solo la parte cilindrica.' }; }
 var C = [['una cava chiusa per linguetta, a estremità tonde, in mezzo a un albero', 'Fresa a candela'], ['una scanalatura dritta che attraversa tutto il pezzo, larga come l\'utensile', 'Fresa a disco'], ['una cava aperta all\'estremità dell\'albero, che finisce con un tratto curvo', 'Fresa a disco'], ['la sede cilindrica per la testa di una vite', 'Lamatura al trapano'], ['un foro cieco con il fondo conico', 'Punta a elica'], ['una guida a coda di rondine', 'Fresa conica'], ['un foro di precisione da rifinire dopo la punta', 'Alesatore'], ['lo scarico anulare prima di un filetto su un albero', 'Utensile per gole al tornio']], c = U.pick(C), o = U.opzioni(c[1], U.mescola(['Fresa a candela', 'Fresa a disco', 'Lamatura al trapano', 'Punta a elica', 'Fresa conica', 'Alesatore', 'Utensile per gole al tornio']).filter(function (x) { return x !== c[1] && !(c[1] === 'Fresa a disco' && /attraversa/.test(c[0]) && x === 'Fresa a candela'); }));
 return { tool: 'fquale', testo: 'Che cosa usi per fare ' + c[0] + '?', opz: o.opz, ok: o.ok, sol: c[1] + '. La forma che resta è l\'impronta dell\'utensile: da lì si capisce anche che cosa quotare.' };
}
function figFresa(st, f, cop) {
 var s = '', R = 14, W = 85, LQ = Q.lineaQuota, or = '#f08c00', p = st.p;
 if (st.m === 'foro') { var H = st.H * f, r = st.d / 2, A = 24, B = st.H + 16, c = r / Math.sqrt(3); s += '<rect x="' + -A + '" y="0" width="' + 2 * A + '" height="' + B + '" fill="#cfe3f7"/><clipPath id="ff"><rect x="' + -A + '" y="0" width="' + 2 * A + '" height="' + B + '"/></clipPath><g clip-path="url(#ff)">'; for (var i = -A - B; i < A; i += 3) s += V([i, -B], [i + B, 0], 'f'); s += '</g><path d="M' + -r + ' 0V' + H + 'L0 ' + (H + c) + 'L' + r + ' ' + H + 'V0z" fill="#f6f4ec"/>' + V([-A, 0], [-r, 0]) + V([r, 0], [A, 0]) + V([-A, 0], [-A, -B]) + V([A, 0], [A, -B]) + V([-A, -B], [A, -B]); if (H > 0) s += V([-r, 0], [-r, -H]) + V([r, 0], [r, -H]) + V([-r, -H], [0, -H - c]) + V([0, -H - c], [r, -H]) + V([-r, -H], [r, -H]); if (f < 1) s += '<path d="M' + -r + ' -30V' + H + 'L0 ' + (H + c) + 'L' + r + ' ' + H + 'V-30z" fill="' + or + '" fill-opacity="0.85"/>'; else s += LQ([-r, 8], [r, 8], '⌀' + st.d, [[[-r, 0], [-r, 10]], [[r, 0], [r, 10]]], O) + LQ([A + 9, -st.H], [A + 9, 0], '' + st.H, [[[r, -st.H], [A + 11, -st.H]], [[A, 0], [A + 11, 0]]], O) + LQ([-A - 9, -st.H - c], [-A - 9, 0], cop ? '?' : N.fmt(st.H + c, 3), [[[0, -st.H - c], [-A - 11, -st.H - c]], [[-A, 0], [-A - 11, 0]]], O, Q.COL.sel); return F.svg(s + V([0, 3], [0, -B - 3], 'a'), [-A - 14, -B - 4, A + 14, 30], 3); }
 function profAlto() { // profilo superiore con la cava
  if (st.m === 'disco') { var xc = st.q3 * f, D = st.D / 2, u = uscita(st.D, p), pts = [[0, R - p], [Math.max(0, xc), R - p]], i; if (f <= 0) return { d: V([0, R], [W, R]), fine: 0 }; var a = '', q; for (i = 0; i <= 20; i++) { q = xc + u * i / 20; pts.push([q, R - p + D - Math.sqrt(D * D - (q - xc) * (q - xc))]); } for (i = 1; i < pts.length; i++) a += V(pts[i - 1], pts[i]); return { d: a + V([xc + u, R], [W, R]) + V([0, -R], [0, R - p]) + V([0, R], [xc + u, R], 'f'), fine: xc + u, vuoto: pts.concat([[xc + u, R + 1], [0, R + 1]]) }; }
  var x0 = st.q3 - st.b / 2, x1 = st.q3 + st.q4 * f + st.b / 2; return { d: V([0, R], [x0, R]) + V([x1, R], [W, R]) + V([x0, R], [x0, R - p]) + V([x0, R - p], [x1, R - p]) + V([x1, R - p], [x1, R]) + V([0, -R], [0, R]), inizio: x0, fine: x1, vuoto: [[x0, R - p], [x1, R - p], [x1, R + 1], [x0, R + 1]] };
 }
 var P = profAlto(); s += '<rect x="0" y="' + -R + '" width="' + W + '" height="' + 2 * R + '" fill="#cfe3f7"/>'; if (P.vuoto) s += '<path d="M' + P.vuoto.map(function (q) { return q[0].toFixed(2) + ' ' + (-q[1]).toFixed(2); }).join('L') + 'z" fill="#f6f4ec"/>'; s += P.d + (f <= 0 && st.m === 'disco' ? V([0, -R], [0, R]) : '') + V([0, -R], [W, -R]) + '<path d="M' + W + ' ' + -R + 'q3 ' + R / 2 + ' 0 ' + R + 't0 ' + R + '" fill="none" stroke="' + INCH + '" stroke-width="0.35"/>' + V([-4, 0], [W + 4, 0], 'a');
 // sezione trasversale a destra
 var cx = W + 34, b = st.m === 'disco' ? 6 : st.b, hb = b / 2, ys = Math.sqrt(R * R - hb * hb), cl = 'sz'; s += '<clipPath id="' + cl + '"><circle cx="' + cx + '" cy="0" r="' + R + '"/></clipPath><circle cx="' + cx + '" cy="0" r="' + R + '" fill="#cfe3f7"/><g clip-path="url(#' + cl + ')">'; for (var j = -3 * R; j < R; j += 3) s += V([cx + j, -R], [cx + j + 2 * R, R], 'f'); s += '</g>'; if (f > 0) s += '<rect x="' + (cx - hb) + '" y="' + (-R - 1) + '" width="' + b + '" height="' + (p + 1) + '" fill="#f6f4ec"/>' + V([cx - hb, R - p], [cx + hb, R - p]) + V([cx - hb, R - p], [cx - hb, ys]) + V([cx + hb, R - p], [cx + hb, ys]); var a0 = Math.atan2(ys, hb), a1 = Math.PI - a0; s += F.arco({ c: [cx, 0], r: R, a0: f > 0 ? a1 : 0, a1: f > 0 ? a0 + 2 * Math.PI : 2 * Math.PI, intero: !(f > 0), tipo: 'v' }, O) + V([cx - R - 3, 0], [cx + R + 3, 0], 'a') + V([cx, -R - 3], [cx, R + 3], 'a');
 if (f < 1) s += st.m === 'disco' ? '<circle cx="' + st.q3 * f + '" cy="' + -(R - p + st.D / 2) + '" r="' + st.D / 2 + '" fill="' + or + '" fill-opacity="0.35" stroke="' + or + '" stroke-width="0.6" stroke-dasharray="3 1.5"/>' : '<rect x="' + (st.q3 + st.q4 * f - st.b / 2) + '" y="-44" width="' + st.b + '" height="' + (44 - R + p) + '" fill="' + or + '" fill-opacity="0.8"/>';
 else { s += LQ([cx - hb, R + 9], [cx + hb, R + 9], '' + b, [[[cx - hb, ys], [cx - hb, R + 11]], [[cx + hb, ys], [cx + hb, R + 11]]], O) + LQ([cx + R + 9, R - p], [cx + R + 9, R], '' + p, [[[cx + hb, R - p], [cx + R + 11, R - p]], [[cx, R], [cx + R + 11, R]]], O);
  if (st.m === 'disco') { var yc = R - p + st.D / 2; s += F.arco({ c: [st.q3, yc], r: st.D / 2, a0: 0, a1: 2 * Math.PI, intero: true, tipo: 'p' }, O) + V([st.q3 - 4, yc], [st.q3 + 4, yc], 'a') + V([st.q3, yc - 4], [st.q3, yc + 4], 'a') + Q.scritta([st.q3, yc + 6], '⌀' + st.D) + LQ([0, -R - 8], [st.q3, -R - 8], '' + st.q3, [[[0, -R], [0, -R - 10]], [[st.q3, R - p], [st.q3, -R - 10]]], O) + LQ([0, -R - 16], [P.fine, -R - 16], cop ? '?' : N.fmt(P.fine, 4), [[[0, -R], [0, -R - 18]], [[P.fine, R], [P.fine, -R - 18]]], O, Q.COL.sel); }
  else s += LQ([0, R + 9], [st.q3, R + 9], '' + st.q3, [[[0, R], [0, R + 11]], [[st.q3, R - p], [st.q3, R + 11]]], O) + LQ([st.q3, R + 9], [st.q3 + st.q4, R + 9], '' + st.q4, [[[st.q3 + st.q4, R - p], [st.q3 + st.q4, R + 11]]], O) + LQ([P.inizio, -R - 8], [P.fine, -R - 8], cop ? '?' : num(P.fine - P.inizio), [[[P.inizio, R - p], [P.inizio, -R - 10]], [[P.fine, R - p], [P.fine, -R - 10]]], O, Q.COL.sel); }
 return F.svg(s, [-8, -R - 22, cx + R + 16, st.m === 'disco' ? R - p + st.D + 3 : 46], 3);
}

/* ================= quote funzionali ================= */
/* pezzo = coordinate x; interfacce = coordinate che toccano o centrano l'altro pezzo. Una quota è funzionale se unisce due interfacce. */
function genFunz(rnd) {
 rnd = rnd || Math.random; function r(a, b) { return a + Math.floor(rnd() * (b - a + 1)); } var t = r(0, 2), a = 5 * r(3, 5), gg = 5 * r(5, 8), c = 5 * r(3, 5), e = 5 * r(2, 3), f = 5 * r(2, 3), o;
 if (t === 0) o = { nome: 'Guida e cursore', storia: 'Il cursore 2 scorre nella cava della base 1.', p: [{ nome: '1 · base', x: [0, a, a + gg, a + gg + c], int: [1, 2], prof: [[0, a, 26], [a, a + gg, 12], [a + gg, a + gg + c, 26]] }, { nome: '2 · cursore', x: [0, e, e + gg, 2 * e + gg], int: [1, 2], prof: [[0, e, 12, 26], [e, e + gg, 26], [e + gg, 2 * e + gg, 12, 26]] }] };
 else if (t === 1) o = { nome: 'Coperchio fissato con due viti', storia: 'Due viti passano nei fori del coperchio 2 e si avvitano nella base 1.', p: [{ nome: '1 · base', x: [0, a, a + gg, a + gg + c], int: [1, 2], assi: [1, 2], prof: [[0, a + gg + c, 22]], fori: 6 }, { nome: '2 · coperchio', x: [0, e, e + gg, e + gg + f], int: [1, 2], assi: [1, 2], prof: [[0, e + gg + f, 12]], fori: 7 }] };
 else o = { nome: 'Ruota tra spallamento e anello', storia: 'La ruota 2 sta tra lo spallamento dell\'albero 1 e l\'anello elastico, che entra nella gola.', p: [{ nome: '1 · albero', x: [0, a, a + gg, a + gg + c], int: [1, 2], rot: true, prof: [[0, a, 26], [a, a + gg, 16], [a + gg, a + gg + 3, 13], [a + gg + 3, a + gg + c, 16]] }, { nome: '2 · ruota', x: [0, e, gg], int: [0, 2], rot: true, prof: [[0, e, 28], [e, gg, 20]] }] };
 var L = 'ABCDEFGHIJ', k = 0; o.q = []; o.p.forEach(function (p, i) { var m = p.x.length - 1; for (var j = 0; j < m; j++) o.q.push({ p: i, a: j, b: j + 1, l: L[k++] }); o.q.push({ p: i, a: 0, b: m, l: L[k++] }); }); return o;
}
function funzionale(o, q) { var I = o.p[q.p].int; return I.indexOf(q.a) >= 0 && I.indexOf(q.b) >= 0; }
/* scelte: { lettera: 'F' | 'NF' | 'Aux' } → errori. In ogni pezzo la catena è chiusa: serve una e una sola quota ausiliaria, mai funzionale */
function correggiFunz(o, sc) {
 var err = []; o.q.forEach(function (q) { var F1 = funzionale(o, q); if (F1 && sc[q.l] !== 'F') err.push({ l: q.l, t: 'è funzionale: unisce due elementi che lavorano con l\'altro pezzo' + (sc[q.l] === 'Aux' ? ', quindi non si può lasciare da ricavare' : '') }); if (!F1 && sc[q.l] === 'F') err.push({ l: q.l, t: 'non è funzionale: almeno un estremo non tocca l\'altro pezzo' }); });
 o.p.forEach(function (p, i) { var n = o.q.filter(function (q) { return q.p === i && sc[q.l] === 'Aux'; }).length; if (n !== 1) err.push({ p: i, t: 'pezzo ' + p.nome + ': la catena è chiusa, serve una sola quota ausiliaria (tra parentesi), ' + (n ? 'qui sono ' + n : 'qui non c\'è') }); }); return err;
}
function figFunz(o, sc, sel) {
 var s = '', X = 0, box = [Infinity, 100]; o.p.forEach(function (p, i) {
  var W = p.x[p.x.length - 1], dy = -i * 86, id = 'fz' + i, dx = 0; function y(v) { return dy + v; }
  if (p.rot) p.prof.forEach(function (r) { [1, -1].forEach(function (k) { s += V([r[0], y(k * r[2])], [r[1], y(k * r[2])]); }); }); // pezzi di rotazione: contorno simmetrico
  if (p.rot) { var c = p.prof; s += V([0, y(-c[0][2])], [0, y(c[0][2])]); c.forEach(function (r, j) { var m = j + 1 < c.length ? Math.max(r[2], c[j + 1][2]) : r[2]; s += V([r[1], y(-m)], [r[1], y(m)]); }); s += V([-5, y(0)], [W + 5, y(0)], 'a'); }
  else { var pts = []; p.prof.forEach(function (r) { pts.push([r[0], r[2]], [r[1], r[2]]); }); for (var j = 1; j < pts.length; j++) if (pts[j][0] !== pts[j - 1][0] || pts[j][1] !== pts[j - 1][1]) s += V([pts[j - 1][0], y(pts[j - 1][1])], [pts[j][0], y(pts[j][1])]); s += V([0, y(0)], [W, y(0)]) + V([0, y(0)], [0, y(pts[0][1])]) + V([W, y(0)], [W, y(pts[pts.length - 1][1])]); }
  (p.assi || []).forEach(function (k) { var H = p.prof[0][2]; s += V([p.x[k], y(-3)], [p.x[k], y(H + 3)], 'a') + V([p.x[k] - p.fori / 2, y(0)], [p.x[k] - p.fori / 2, y(H)], 'n') + V([p.x[k] + p.fori / 2, y(0)], [p.x[k] + p.fori / 2, y(H)], 'n'); });
  s += Q.scritta([W + 6, y(8)], p.nome, false, null, 'start'); var b0 = p.rot ? -29 : 0;
  o.q.filter(function (q) { return q.p === i; }).forEach(function (q) { var tutta = q.b - q.a > 1, Y = y(b0 - (tutta ? 17 : 8)), a = p.x[q.a], b = p.x[q.b], v = sc[q.l], col = sel === q.l ? Q.COL.sel : null, t = q.l + (v ? ': ' + v : ''); s += '<g data-l="' + q.l + '" data-premi="' + t + (v ? ', ' + { F: 'funzionale', NF: 'non funzionale', Aux: 'ausiliaria' }[v] : ', da scegliere') + ', quota di ' + (b - a) + ' mm" style="cursor:pointer">' + Q.lineaQuota([a, Y], [b, Y], t, [[[a, y(b0 && !p.rot ? 0 : p.rot ? -10 : 0)], [a, Y - 2]], [[b, y(p.rot ? -10 : 0)], [b, Y - 2]]], O, col) + '<rect x="' + a + '" y="' + (-Y - 5) + '" width="' + (b - a) + '" height="8" fill="#000" fill-opacity="0"/></g>'; });
  X = Math.max(X, W); });
 return F.svg(s, [-8, -86 - (o.p[1].rot ? 50 : 22), X + 34, 32], 2);
}

/* ================= famiglie, prodotti, rugosità, strumenti ================= */
var FAM = { formatura: ['Formatura', 'realizza la coesione', ['colata', 'sinterizzazione']], deformazione: ['Deformazione', 'mantiene la coesione', ['stampaggio', 'estrusione', 'laminazione', 'trafilatura', 'imbutitura']], separazione: ['Separazione', 'diminuisce la coesione', ['taglio', 'tornitura', 'fresatura', 'foratura', 'rettifica']], giunzione: ['Giunzione', 'aumenta la coesione', ['saldatura', 'collegamento con viti', 'collegamento con chiavette']], rivestimento: ['Rivestimento', 'aumenta la coesione', ['cromatura', 'nichelatura']], modifica: ['Modifica delle proprietà', 'modifica la coesione', ['tempra', 'bonifica', 'cementazione']] };
/* campo di Ra (µm) abituale letto dalla tabella della slide 9, p. 90; la brocciatura è letta a occhio e non si usa nelle domande */
var RA = [['Tornitura', 1.6, 3.2], ['Alesatura', 0.8, 1.6], ['Brocciatura', 0.65, 1.05, 1], ['Rullatura di precisione', 0.4, 0.8], ['Rettifica', 0.4, 0.8], ['Levigatura', 0.1, 0.2], ['Superfinitura', 0.025, 0.05], ['Lucidatura', 0.025, 0.05]];
var PROD = [['lavandino di lamiera', 'Imbutitura'], ['trave a H lunga diversi metri', 'Laminazione'], ['filo metallico tirato attraverso una filiera', 'Trafilatura'], ['biella di acciaio con la bava da togliere', 'Stampaggio a caldo'], ['placchetta di widia per utensili', 'Sinterizzazione'], ['profilato di alluminio di forma complessa, spinto attraverso una matrice', 'Estrusione'], ['scatola del cambio in lega leggera, iniettata in uno stampo metallico', 'Pressofusione'], ['albero a gradini di precisione', 'Tornitura'], ['ingranaggio con la superficie dura e il cuore tenace', 'Cementazione']];
var STRU = [['Calibro a corsoio', 'decimi o ventesimi di millimetro'], ['Micrometro (Palmer)', 'centesimi di millimetro'], ['Comparatore', 'millesimi di millimetro']];
function genQuale(tipo) {
 var k, o, i; if (tipo === 'famiglia') { k = U.pick(Object.keys(FAM)); var l = U.pick(FAM[k][2]); o = U.opzioni(FAM[k][0], U.mescola(Object.keys(FAM)).map(function (x) { return FAM[x][0]; })); return { tool: 'qfam', testo: 'A quale famiglia appartiene: ' + l + '?', opz: o.opz, ok: o.ok, sol: FAM[k][0] + ': ' + FAM[k][1] + ' del materiale (slide 9, p. 2).' }; }
 if (tipo === 'prodotto') { i = U.pick(PROD); o = U.opzioni(i[1], U.mescola(PROD).map(function (x) { return x[1]; })); return { tool: 'qprod', testo: 'Con quale lavorazione nasce di solito: ' + i[0] + '?', opz: o.opz, ok: o.ok, sol: i[1] + '.' }; }
 if (tipo === 'ra') { var s = RA.filter(function (r) { return !r[3]; }), v = U.pick([0.03, 0.04, 0.15, 0.5, 0.6, 1, 1.2, 2, 2.5]), si = s.filter(function (r) { return v >= r[1] && v <= r[2]; }), no = s.filter(function (r) { return si.indexOf(r) < 0; }); k = U.pick(si); o = U.opzioni(k[0], U.mescola(no).map(function (r) { return r[0]; })); return { tool: 'qra', v: v, testo: 'Il disegno chiede Ra ' + num(v) + ' µm. Quale di queste lavorazioni dà di solito quella rugosità?', opz: o.opz, ok: o.ok, sol: k[0] + ': di solito Ra tra ' + ra(k[1]) + ' e ' + ra(k[2]) + ' µm (slide 9, p. 90).' }; }
 i = U.pick(STRU); var g1 = Math.random() < 0.5; o = U.opzioni(i[g1 ? 0 : 1], STRU.map(function (x) { return x[g1 ? 0 : 1]; }).concat(g1 ? ['Rugosimetro'] : ['metri'])); return { tool: 'qstru', testo: g1 ? 'Quale strumento legge i ' + i[1] + '?' : 'Fino a dove legge: ' + i[0].toLowerCase() + '?', opz: o.opz, ok: o.ok, sol: i[0] + ': ' + i[1] + ' (slide 9, p. 87–88). Il rugosimetro misura la rugosità, non le lunghezze.' };
}
function ra(x) { return String(x).replace('.', ','); } // 0,025 per intero
function figRa(v, cop) { var s = '', x = function (r) { return 48 + 14 * Math.log2(r / 0.025); }, tac = [0.025, 0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2]; tac.forEach(function (t) { s += V([x(t), 0], [x(t), -76], 'f', '#9aa0ad') + Q.scritta([x(t), 2], ra(t)); }); s += Q.scritta([x(0.3), 8], 'Ra abituale (µm)'); RA.forEach(function (r, i) { var y = -5 - 9 * i; s += Q.scritta([44, y - 1.5], r[0], false, null, 'end'); if (!cop) s += '<rect x="' + x(r[1]) + '" y="' + (-y - 2.5) + '" width="' + (x(r[2]) - x(r[1])) + '" height="5" rx="1" fill="' + (r[3] ? '#e9a3a3' : '#d6336c') + '"/>'; }); if (v && !cop) s += V([x(v), 0], [x(v), -76], 'v', Q.COL.sel, 0.8); return F.svg(s, [0, -78, x(3.2) + 6, 12], 2); }

/* ================= interfacce ================= */
var TIPI = [['filetto', 'Estremità filettata e cava'], ['foro', 'Estremità forata'], ['rettifica', 'Tratto temprato e rettificato']];
function toolTornio(el, opts) {
 T.stile(); var st = { tipo: 'filetto', fatte: [], err: 0, avviso: null, da: 0, n: 0, punti: { ok: 0, tot: 0 } }, fo = h('div', { class: 'carta' }), q = h('div', {}), an = U.animazione(st, function () { return st.fatte.length * DT; }, upd, { da: function () { var d = st.da; st.da = 0; return d; } });
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Il pezzo nasce dalla barra' }), fo, an, h('div', { class: 'nt', text: 'La faccia libera, a destra, è l\'origine delle lunghezze. Le quote compaiono quando l\'operatore le usa: alla fine hai la quotatura tecnologica.' })]), h('div', { class: 'pan' }, [q])])]));
 function nuovo(t) { st.tipo = t; st.p = genPezzo(t); st.fatte = []; st.err = 0; st.avviso = null; st.ord = U.mescola(st.p.ops.map(function (o) { return o.id; })); upd(); }
 function scegli(id) { var no = impedimento(st.p, st.fatte, id), nome = st.p.ops.filter(function (o) { return o.id === id; })[0].nome; if (no) { st.err++; st.avviso = { no: true, t: nome + ': non ancora, ' + no + '.' }; upd(); return; } st.avviso = { t: 'Lavorazione: ' + nome + '.' }; st.fatte.push(id); if (st.fatte.length === st.ord.length) { var ok = !st.err; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b8-tornio-' + (++st.n), ok); } upd(); st.da = (st.fatte.length - 1) * DT; an.parti(); }
 function upd() {
  var ta = an.tempo(false), k = st.fatte.length, f = 1; if (ta !== null && k) { k = Math.min(k, Math.floor(ta / DT) + 1); f = Math.min(1, ta / DT - (k - 1)); } fo.innerHTML = figTornio(st.p, st.fatte.slice(0, k), f, true); if (st.anim) return;
  q.innerHTML = ''; q.appendChild(h('h3', { text: 'Scegli l\'ordine delle lavorazioni' })); q.appendChild(h('div', { class: 'riga' }, [h('label', { text: 'Pezzo' }), U.selettore(TIPI, st.tipo, nuovo), h('button', { class: 'eb', text: '🎲 Altre misure', onclick: function () { nuovo(st.tipo); } })]));
  st.ord.forEach(function (id) { var o = st.p.ops.filter(function (x) { return x.id === id; })[0], i = st.fatte.indexOf(id), b = attivo(i < 0, { class: 'eb', style: 'display:block;width:100%;text-align:left', text: (i >= 0 ? (i + 1) + ' ✓ ' : '') + o.nome, onclick: function () { scegli(id); } }); q.appendChild(b); });
  if (st.avviso) q.appendChild(h('div', { class: st.avviso.no ? 'fbk no' : 'nt', style: st.avviso.no ? '' : 'color:var(--tx)', text: st.avviso.t }));
  if (st.fatte.length === st.ord.length) { q.appendChild(h('div', { class: 'fbk ' + (st.err ? 'no' : 'si'), text: st.err ? 'Pezzo finito, con ' + st.err + (st.err === 1 ? ' passo fuori ordine' : ' passi fuori ordine') : '✅ Ciclo giusto al primo colpo' })); q.appendChild(h('div', { class: 'nt', text: 'Per questo pezzo gli ordini accettati sono ' + ordini(st.p) + ': alcune operazioni si possono scambiare. Le quote in lunghezza partono dalla faccia spianata' + (st.p.tipo === 'filetto' ? '; quelle della cava, dallo spallamento.' : '.') + (st.p.tipo === 'rettifica' ? ' In arancio il pezzo temprato.' : '') })); q.appendChild(h('button', { class: 'eb prim', text: 'Altro pezzo', onclick: function () { nuovo(U.pick(TIPI)[0]); } })); }
  if (st.punti.tot) q.appendChild(h('div', { class: 'nt', text: 'Cicli senza errori: ' + st.punti.ok + ' su ' + st.punti.tot }));
 }
 nuovo('filetto');
}
function toolTecno(el, opts) {
 T.stile(); var st = U.nuovoStato(); st.a = genAlbero(); st.k = 'tecno'; st.w = 1; var fo = h('div', { class: 'carta' }), esito = U.esitoFn('b8', st, opts), ss = U.selettore(Object.keys(SCH).map(function (k) { return [k, SCH[k]]; }), st.k, function (v) { st.k = v; upd(); }), tab = h('div', {});
 var D = U.struttura(el, 'Stesso albero, quattro quotature', [fo, h('div', { class: 'riga' }, [h('label', { text: 'Quotatura' }), ss, h('button', { class: 'eb', text: '🎲 Altro albero', onclick: function () { if (st.ex && !st.esito) return; st.a = genAlbero(); upd(); } })]), h('div', { class: 'nt', text: 'Clicca una lavorazione nella tabella: in blu le quote che servono per farla.' })], [['scegli', 'Quale quotatura?'], ['leggi', 'Che lunghezza imposto?']], nuova, 'Che cosa legge l\'operatore'); D.root.classList.add('dis'); D.extra.appendChild(tab);
 function nuova(t) { st.ex = genTecno(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; st.w = 0; upd(); }
 function upd() {
  var a = st.a, cop = st.ex && !st.esito, qs = schemaQ(a, st.k), L = leggi(a, st.k), s = '', i, ev = L[Math.min(st.w, L.length - 1)]; if (st.ex && st.esito && st.ex.w) ev = st.ex.w; ss.value = st.k; ss.disabled = !!cop; if (cop && st.ex.tipo === 'scegli') qs = [];
  for (i = 0; i < a.n; i++) [1, -1].forEach(function (k) { s += V([a.x[i], k * a.R[i]], [a.x[i + 1], k * a.R[i]]); }); for (i = 0; i <= a.n; i++) { var r = Math.max(a.R[i - 1] || 0, a.R[i] || 0); s += V([a.x[i], -r], [a.x[i], r], 'v', !cop && ev && (i === ev.da || i === ev.a) ? Q.COL.sel : null); } s += V([-5, 0], [a.x[a.n] + 5, 0], 'a');
  var righe = []; qs.map(function (_, k) { return k; }).sort(function (x, y) { return (qs[x][1] - qs[x][0]) - (qs[y][1] - qs[y][0]); }).forEach(function (k) { var u = qs[k][0], v = qs[k][1], y = 0; while (righe[y] && righe[y].some(function (z) { return u < z[1] && v > z[0]; })) y++; (righe[y] = righe[y] || []).push([u, v]); var Y = -27 - 8 * y; function rr(j) { return -Math.min(a.R[Math.max(0, j - 1)], a.R[Math.min(a.n - 1, j)]); } s += Q.lineaQuota([a.x[u], Y], [a.x[v], Y], '' + (a.x[v] - a.x[u]), [[[a.x[u], rr(u)], [a.x[u], Y - 2]], [[a.x[v], rr(v)], [a.x[v], Y - 2]]], O, !cop && ev && ev.idx.indexOf(k) >= 0 ? Q.COL.sel : null); });
  fo.innerHTML = F.svg(s, [-6, -32 - 8 * a.n, a.x[a.n] + 6, 21], 2);
  D.kv.innerHTML = ''; tab.innerHTML = ''; if (cop) tab.appendChild(h('div', { class: 'nt', text: 'La tabella torna dopo la risposta.' })); else { L.forEach(function (z, i) { tab.appendChild(h('button', { class: 'eb' + (i === st.w ? ' on' : ''), style: 'display:block;width:100%;text-align:left', text: z.t + ': ' + (z.n === 1 ? z.L + ' (scritta sul disegno)' : z.L + ', da ricavare con ' + z.quote.join(', ')), onclick: function () { st.w = i; upd(); } })); }); var c = calcoli(a, st.k); tab.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: c ? 'Lunghezze da calcolare: ' + c + ' su ' + L.length + '. Ogni calcolo è un rischio e accumula errore.' : 'Nessuna lunghezza da calcolare: le quote seguono la lavorazione.' })); }
  U.pannelloDomanda(D.qbox, st, st.ex, esito, upd); U.piedeDomanda(D.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 upd();
}
function toolFresa(el, opts) {
 T.stile(); var st = U.nuovoStato(); Object.assign(st, { m: 'disco', D: 50, p: 5, q3: 30, b: 8, q4: 25, d: 10, H: 25 }); var fo = h('div', { class: 'carta' }), esito = U.esitoFn('b8', st, opts), an = U.animazione(st, function () { return 3; }, upd), cu = h('div', {});
 var CU = { disco: [['Diametro fresa', 40, 80, 5, 'D'], ['Profondità cava', 2, 8, 1, 'p'], ['Centro fresa', 15, 40, 1, 'q3']], candela: [['Diametro fresa', 4, 12, 1, 'b'], ['Profondità cava', 2, 8, 1, 'p'], ['Primo centro', 8, 25, 1, 'q3'], ['Corsa', 8, 40, 1, 'q4']], foro: [['Diametro punta', 4, 20, 1, 'd'], ['Profondità', 10, 40, 1, 'H']] };
 var sm = U.selettore([['disco', 'Cava con fresa a disco'], ['candela', 'Cava con fresa a candela'], ['foro', 'Foro cieco con punta a elica']], 'disco', function (v) { st.m = v; if (v === 'candela' && st.q3 > 25) st.q3 = 15; if (v === 'disco' && st.q3 < 15) st.q3 = 30; fai(); upd(); });
 var D = U.struttura(el, 'L\'impronta dell\'utensile', [h('div', { class: 'riga' }, [sm]), fo, an, cu], [['disco', 'Fresa a disco'], ['candela', 'Fresa a candela'], ['foro', 'Foro cieco'], ['quale', 'Quale utensile?']], nuova, 'Misure'); D.root.classList.add('dis');
 function fai() { cu.innerHTML = ''; CU[st.m].forEach(function (c) { var r = U.cursore(c[0], c[1], c[2], c[3], st[c[4]], 'mm', function (v) { st[c[4]] = v; upd(); }); r.input.disabled = !!(st.ex && !st.esito); cu.appendChild(r); }); sm.value = st.m; sm.disabled = !!(st.ex && !st.esito); }
 function nuova(t) { st.ex = genFresa(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; fai(); upd(); }
 function upd() {
  var cop = !!(st.ex && !st.esito && st.ex.forma), t = an.tempo(false); fo.innerHTML = figFresa(st, t === null ? 1 : t / 3, cop); if (st.anim) return; if (st.esito) fai();
  var u = uscita(st.D, st.p), K = { disco: [['Larghezza e profondità', '6 e ' + st.p + ' mm, sulla sezione'], ['Centro della fresa', st.q3 + ' mm dalla faccia, con ⌀' + st.D], ['Tratto curvo √(p·(D − p))', cop ? '?' : N.fmt(u, 4) + ' mm'], ['Lunghezza in superficie', cop ? '?' : N.fmt(st.q3 + u, 4) + ' mm']], candela: [['Larghezza = ⌀ fresa', st.b + ' mm'], ['Primo centro', st.q3 + ' mm dalla faccia'], ['Corsa tra i centri', st.q4 + ' mm'], ['Lunghezza totale', cop ? '?' : st.q4 + st.b + ' mm']], foro: [['Diametro', '⌀' + st.d], ['Profondità da quotare', st.H + ' mm (parte cilindrica)'], ['Cono a 120°', cop ? '?' : N.fmt(st.d / 2 / Math.tan(Math.PI / 3), 3) + ' mm'], ['Vertice', cop ? '?' : N.fmt(vertice(st.d, st.H), 4) + ' mm']] };
  D.kv.innerHTML = U.kvHtml(K[st.m]); U.pannelloDomanda(D.qbox, st, st.ex, esito, upd); U.piedeDomanda(D.qbox, st, nuova, function () { st.ex = null; st.esito = null; fai(); upd(); });
 }
 fai(); upd();
}
function toolFunz(el, opts) {
 T.stile(); var st = { n: 0, punti: { ok: 0, tot: 0 } }, fo = h('div', { class: 'carta' }), q = h('div', {}); el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Funzionale, non funzionale o ausiliaria?' }), fo]), h('div', { class: 'pan' }, [q])])]));
 function nuovo() { st.o = genFunz(); st.sc = {}; st.sel = 'A'; st.err = null; upd(); }
 function upd() {
  fo.innerHTML = figFunz(st.o, st.sc, st.sel); Array.prototype.forEach.call(fo.querySelectorAll('[data-l]'), function (e) { e.addEventListener('click', function () { st.sel = e.getAttribute('data-l'); upd(); }); });
  q.innerHTML = ''; q.appendChild(h('div', { style: 'font-size:16px;font-weight:700', text: st.o.nome })); q.appendChild(h('div', { style: 'margin:4px 0 8px', text: st.o.storia })); q.appendChild(h('div', { class: 'nt', text: 'F = serve all\'accoppiamento; NF = non serve; Aux = si ricava dalle altre, va tra parentesi. In ogni pezzo la catena è chiusa: scegli tu quale quota mettere tra parentesi.' }));
  st.o.q.forEach(function (z) { var bad = st.err && st.err.some(function (e) { return e.l === z.l; }); q.appendChild(h('div', { class: 'riga', style: 'margin:3px 0' }, [h('button', { class: 'eb' + (st.sel === z.l ? ' on' : ''), style: 'min-width:150px;text-align:left' + (bad ? ';border-color:var(--rv)' : ''), text: z.l + ' · ' + (st.o.p[z.p].x[z.b] - st.o.p[z.p].x[z.a]) + ' mm, pezzo ' + (z.p + 1), onclick: function () { st.sel = z.l; upd(); } })].concat(['F', 'NF', 'Aux'].map(function (k) { return h('button', { class: 'eb' + (st.sc[z.l] === k ? ' on' : ''), text: k, onclick: function () { if (st.err) return; st.sc[z.l] = k; st.sel = z.l; upd(); } }); })))); });
  if (!st.err) q.appendChild(attivo(st.o.q.every(function (z) { return st.sc[z.l]; }), { class: 'eb prim', style: 'margin-top:8px', text: 'Verifica', onclick: function () { st.err = correggiFunz(st.o, st.sc); var ok = !st.err.length; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b8-funz-' + (++st.n), ok); upd(); } }));
  else { q.appendChild(h('div', { class: 'fbk ' + (st.err.length ? 'no' : 'si'), text: st.err.length ? '❌ Da rivedere' : '✅ Tutto giusto' })); if (st.err.length) q.appendChild(h('ul', { class: 'com' }, st.err.map(function (e) { return h('li', { text: (e.l ? 'Quota ' + e.l + ' ' : '') + e.t + '.' }); }))); q.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: 'Funzionali: ' + st.o.q.filter(function (z) { return funzionale(st.o, z); }).map(function (z) { return z.l; }).join(', ') + '. Vanno sempre scritte direttamente, mai ricavate.' })); }
  q.appendChild(h('button', { class: 'eb', style: 'margin-top:8px', text: 'Altro accoppiamento', onclick: nuovo })); if (st.punti.tot) q.appendChild(h('span', { class: 'nt', style: 'margin-left:8px', text: 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot }));
 }
 nuovo();
}
function toolQuale(el, opts) {
 T.stile(); var st = U.nuovoStato(), fo = h('div', { class: 'carta' }), esito = U.esitoFn('b8', st, opts), D = U.struttura(el, 'Rugosità abituale delle lavorazioni', [fo, h('div', { class: 'nt', text: 'Valori letti dalla tabella della slide 9, p. 90. Brocciatura: lettura approssimata. L\'ultima tacca sulla slide è scritta 3, ma corrisponde a 125 µin, cioè 3,2 µm.' })], [['famiglia', 'Che famiglia è?'], ['prodotto', 'Come nasce il pezzo?'], ['ra', 'Rugosità'], ['strumento', 'Con che cosa lo misuri?']], nuova, 'Le sei famiglie'); D.root.classList.add('dis');
 function nuova(t) { st.ex = genQuale(t); st.ex.tipo = t; st.esito = null; st.scelta = undefined; upd(); }
 function upd() { var c = st.ex && !st.esito; fo.innerHTML = figRa(st.ex && st.ex.v, c && st.ex.tipo === 'ra'); D.dati.className = c && st.ex.tipo === 'famiglia' ? 'veil' : ''; D.kv.innerHTML = U.kvHtml(Object.keys(FAM).map(function (k) { return [FAM[k][0], FAM[k][1] + ': ' + FAM[k][2].join(', ')]; })); U.pannelloDomanda(D.qbox, st, st.ex, esito, upd); U.piedeDomanda(D.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); }); }
 upd();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'tornio', title: 'Tornio e fresa: il pezzo nasce', units: ['d8-2', 'd9-4'] }, { id: 'tecno', title: 'Quote che seguono la lavorazione', units: ['d8-2'] }, { id: 'funz', title: 'Quote funzionali e ausiliarie', units: ['d8-1'] }, { id: 'fresa', title: 'Cave e fori: l\'impronta dell\'utensile', units: ['d9-5'] }, { id: 'quale', title: 'Quale lavorazione, quale rugosità', units: ['d9-1', 'd9-6'] },
 { id: 'tscegli', title: 'Scelta della quotatura', units: ['d8-2'], nascosto: true }, { id: 'tleggi', title: 'Lunghezza da impostare', units: ['d8-2'], nascosto: true }, { id: 'fdisco', title: 'Fresa a disco', units: ['d9-5'], nascosto: true }, { id: 'fcand', title: 'Fresa a candela', units: ['d9-5'], nascosto: true }, { id: 'fforo', title: 'Foro cieco', units: ['d9-5'], nascosto: true }, { id: 'fquale', title: 'Scelta dell\'utensile', units: ['d9-5'], nascosto: true },
 { id: 'qfam', title: 'Famiglie di lavorazioni', units: ['d9-1'], nascosto: true }, { id: 'qprod', title: 'Prodotti tipici', units: ['d9-3'], nascosto: true }, { id: 'qra', title: 'Rugosità', units: ['d9-6'], nascosto: true }, { id: 'qstru', title: 'Strumenti di misura', units: ['d9-6'], nascosto: true }
];
var FN = { tornio: toolTornio, tecno: toolTecno, funz: toolFunz, fresa: toolFresa, quale: toolQuale };
g.AtlasDisB8 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || toolTornio)(a, opts); g.DisBanco.sistema(a); },
 _core: { genPezzo: genPezzo, impedimento: impedimento, ordini: ordini, profilo: profilo, volume: volume, quoteCiclo: quoteCiclo, figTornio: figTornio, genAlbero: genAlbero, schemaQ: schemaQ, lavori: lavori, leggi: leggi, calcoli: calcoli, genTecno: genTecno, uscita: uscita, vertice: vertice, genFresa: genFresa, figFresa: figFresa, genFunz: genFunz, funzionale: funzionale, correggiFunz: correggiFunz, figFunz: figFunz, FAM: FAM, RA: RA, PROD: PROD, STRU: STRU, genQuale: genQuale, figRa: figRa, SCH: SCH }
};
if (typeof module !== 'undefined') module.exports = g.AtlasDisB8;
})(typeof window !== 'undefined' ? window : globalThis);
