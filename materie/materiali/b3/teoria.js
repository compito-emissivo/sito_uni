/* Teoria del Blocco 3 di Materiali strutturali · capitolo 4 del libro (p. 55–75). Testo e disegni scritti per questo sito. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGMAT) return;
var T = g.TEORIA, P = g.PAGMAT, C = T.C, s = T.scritta, L = T.linea, F = T.freccia, f = P.F, m = P.m, r2 = Math.SQRT2, r3 = Math.sqrt(3);
function px(p, r, c) { return T.palla(p[0], p[1], r, c); }
var V8 = [[0, 0, 0], [0, 1, 0], [0, 0, 1], [0, 1, 1], [1, 0, 0], [1, 1, 0], [1, 0, 1], [1, 1, 1]], F6 = [[0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 1, 0.5], [1, 0.5, 0.5]];
function cella(x, y, K, tipo) { var q = P.cubo(x, y, K), h = q.spigoli; V8.slice(0, 4).forEach(function (v) { h += px(q.p.apply(0, v), 7, C.p); }); if (tipo === 'cfc') F6.forEach(function (v) { h += px(q.p.apply(0, v), 7, C.s); }); if (tipo === 'ccc') h += px(q.p(0.5, 0.5, 0.5), 8, C.d); V8.slice(4).forEach(function (v) { h += px(q.p.apply(0, v), 7, C.p); }); return { h: h, q: q }; }
function figOrdine() { var z = [[3, -4], [-5, 5], [6, 3], [-3, -6], [5, 6], [-6, 2], [2, 7], [-4, -3]]; return [T.svg(160, 140, 'Atomi in file ordinate.', s(80, 18, 'cristallino', { a: 'middle', b: 1 }) + P.atomi(30, 40, 5, 4, 25, 10, C.p) + T.riq(29.5, 39.5, 25.5, 25.5, { c: C.s })), T.svg(160, 140, 'Atomi ammassati senza ordine.', s(80, 18, 'amorfo', { a: 'middle', b: 1 }) + P.atomi(30, 40, 5, 4, 25, 9, C.d, { sposta: function (i, j) { return z[(i * 3 + j * 5) % 8]; } }))]; }
function figConta() { var a = cella(80, 128, 84, 'cfc'); return T.svg(334, 178, 'Cella cubica a facce centrate con il peso di ogni atomo.', a.h + s(186, 48, 'vertice: 1/8', { c: C.p, b: 1 }) + s(186, 70, 'in comune a 8 celle', {}) + s(186, 104, 'faccia: 1/2', { c: C.s, b: 1 }) + s(186, 126, 'in comune a 2 celle', {}) + s(186, 160, 'dentro: 1', { c: C.d, b: 1 })); }
function figCubiche() { var a = cella(52, 124, 84, 'cfc'), b = cella(52, 124, 84, 'ccc'), d = a.q.p(1, 0, 0), e = a.q.p(1, 1, 1), x = b.q.p(1, 0, 0), y = b.q.p(0, 1, 1); return [T.svg(164, 190, 'Cella CFC con la diagonale di faccia evidenziata.', s(82, 18, 'CFC', { a: 'middle', b: 1 }) + a.h + L(d[0], d[1], e[0], e[1], C.ok, 0, 4) + s(82, 182, 'contatto: √2·a = 4R', { a: 'middle', c: C.ok })), T.svg(164, 190, 'Cella CCC con la diagonale del cubo evidenziata.', s(82, 18, 'CCC', { a: 'middle', b: 1 }) + b.h + L(x[0], x[1], y[0], y[1], C.ok, 0, 4) + s(82, 182, 'contatto: √3·a = 4R', { a: 'middle', c: C.ok }))]; }
function sez(x, y, w, h, A, R) { var id = 'mz' + Math.round(x * 7 + w * 13 + h); return '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath><g clip-path="url(#' + id + ')">' + A.map(function (a) { return '<circle cx="' + (x + a[0] * w).toFixed(1) + '" cy="' + (y + a[1] * h).toFixed(1) + '" r="' + R.toFixed(1) + '" fill="' + (a[2] || C.p) + '" fill-opacity=".75"/>'; }).join('') + '</g>' + T.riq(x, y, w, h, { c: C.mu, r: 0 }); }
var V4 = [[0, 0], [1, 0], [0, 1], [1, 1]];
function figSezioni() { var a = 96, R1 = a / 2 / r2, R2 = a * r3 / 4, W = a * r2; return [T.svg(150, 160, 'Faccia della CFC: cinque cerchi, quello centrale tocca i vertici.', s(75, 18, 'faccia CFC', { a: 'middle', b: 1 }) + sez(27, 34, a, a, V4.concat([[0.5, 0.5, C.s]]), R1) + s(75, 152, 'lato a', { a: 'middle' })), T.svg(184, 160, 'Sezione diagonale della CCC: l’atomo centrale tocca i quattro vertici.', s(92, 18, 'CCC, taglio diagonale', { a: 'middle', b: 1 }) + sez(24, 34, W, a, V4.concat([[0.5, 0.5, C.d]]), R2) + s(92, 152, 'lato √2·a', { a: 'middle' }))]; }
function figPrisma() { var x = 92, R = 60, k = 0.36, lo = 150, hi = 52, i, a, h = '', P6 = [], E = function (r, an, y) { return [x + r * Math.cos(an), y + r * k * Math.sin(an)]; }; for (i = 0; i < 6; i++) { a = Math.PI / 3 * i; P6.push(a); } P6.forEach(function (q, i) { var n = P6[(i + 1) % 6], a1 = E(R, q, lo), a2 = E(R, n, lo), b1 = E(R, q, hi), b2 = E(R, n, hi), die = i > 2; h += L(a1[0], a1[1], a2[0], a2[1], C.mu, die, 1.5) + L(b1[0], b1[1], b2[0], b2[1], C.mu, 0, 1.5) + L(a1[0], a1[1], b1[0], b1[1], C.mu, i === 4 || i === 5, 1.5); }); P6.forEach(function (q) { h += px(E(R, q, lo), 7, C.p) + px(E(R, q, hi), 7, C.p); }); h += px([x, lo], 7, C.p) + px([x, hi], 7, C.p); [Math.PI / 6, Math.PI * 5 / 6, Math.PI * 1.5].forEach(function (q) { h += px(E(R / r3 * 1, q, 101), 8, C.s); }); return T.svg(334, 190, 'Prisma esagonale con due basi e tre atomi a metà altezza.', h + F(172, 101, 172, 54, C.mu) + F(172, 101, 172, 148, C.mu) + s(182, 98, 'c = 1,633·a', { b: 1 }) + s(182, 118, 'nel caso ideale', {}) + s(182, 48, 'basi: strato A', { c: C.p, b: 1 }) + s(182, 160, 'a metà: strato B', { c: C.s, b: 1 }) + s(32, 184, 'lato a = 2R', {})); }
function figPile() { var d = 26, h1 = d * r3 / 2, su = function (dx, dy, c, o) { var h = '', i, j; for (j = 0; j < 4; j++) for (i = 0; i < 5; i++) { var X = 20 + i * d + (j % 2) * d / 2 + dx, Y = 42 + j * h1 + dy; if (X < 150 && Y < 125) h += T.palla(X, Y, 12.4, c, 0, o); } return h; }; return [T.svg(160, 158, 'Terzo strato esattamente sopra il primo.', s(80, 18, 'EC: A B A', { a: 'middle', b: 1 }) + su(0, 0, C.p, 0.5) + su(d / 2, h1 / 3, C.s, 0.45) + P.atomi(20, 42, 2, 1, d, 7, C.p) + T.palla(33, 42 + h1, 7, C.p) + s(80, 150, 'terzo sul primo', { a: 'middle', c: C.p })), T.svg(160, 158, 'Terzo strato sulle buche rimaste libere.', s(80, 18, 'CFC: A B C', { a: 'middle', b: 1 }) + su(0, 0, C.p, 0.5) + su(d / 2, h1 / 3, C.s, 0.45) + [[20 + d, 42 + h1 * 2 / 3], [20 + 2 * d, 42 + h1 * 2 / 3], [33 + d, 42 + h1 * 5 / 3]].map(function (q) { return T.palla(q[0], q[1], 7, C.d); }).join('') + s(80, 150, 'terzo nelle buche C', { a: 'middle', c: C.d }))]; }
function figFerro() { return T.svg(334, 128, 'Scala di temperatura del ferro: CCC fino a 912 gradi, CFC fino a 1394, poi ancora CCC fino alla fusione.', P.casella(10, 34, 150, 44, ['ferro α', 'CCC'], C.p) + P.casella(162, 34, 92, 44, ['ferro γ', 'CFC'], C.s) + P.casella(256, 34, 68, 44, ['ferro δ', 'CCC'], C.p) + s(161, 98, '912', { a: 'middle', b: 1 }) + s(255, 98, '1394', { a: 'middle', b: 1 }) + s(330, 98, '1538', { a: 'end', b: 1 }) + F(10, 116, 210, 116, C.mu) + s(220, 121, 'T (°C)', {}) + s(161, 22, 'qui si contrae', { a: 'middle', c: C.ok })); }
function figDirezioni() { var q = P.cubo(70, 150, 104), v = function (a, b, c, k) { var o = q.p(0, 0, 0), e = q.p(a, b, c); return F(o[0], o[1], e[0], e[1], k); }, t = function (a, b, c, x, dx, dy, k) { var e = q.p(a, b, c); return s(e[0] + dx, e[1] + dy, x, { b: 1, c: k }); }; return T.svg(334, 210, 'Tre direzioni nella cella cubica: spigolo, diagonale di faccia, diagonale del cubo.', q.spigoli + v(1, 0, 0, C.p) + v(1, 1, 0, C.s) + v(1, 1, 1, C.d) + t(1, 0, 0, '[100]', -20, 20, C.p) + t(1, 1, 0, '[110]', 8, 12, C.s) + t(1, 1, 1, '[111]', 8, 2, C.d) + s(220, 60, 'spigolo: a', { c: C.p }) + s(220, 84, 'faccia: √2·a', { c: C.s }) + s(220, 108, 'cubo: √3·a', { c: C.d }) + s(190, 154, 'y', {}) + s(56, 42, 'z', {}) + s(14, 180, 'x', {})); }
function piano(q, Q, c) { return P.pol(Q.map(function (a) { return q.p.apply(0, a); }), c || C.s, 0.38); }
function figPiani() { var f1 = function (n, Q) { var q = P.cubo(38, 88, 58); return T.svg(108, 134, 'Piano ' + n + ' nella cella cubica.', q.spigoli + piano(q, Q) + s(54, 129, n, { a: 'middle', b: 1 })); }; return [f1('(100)', [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]), f1('(110)', [[1, 0, 0], [0, 1, 0], [0, 1, 1], [1, 0, 1]]), f1('(111)', [[1, 0, 0], [0, 1, 0], [0, 0, 1]])]; }
function figMiller() { var q = P.cubo(74, 150, 112), t = function (a, x, dx, dy) { var e = q.p.apply(0, a); return px(e, 5, C.d) + s(e[0] + dx, e[1] + dy, x, { b: 1, c: C.d }); }; return T.svg(334, 212, 'Piano che taglia gli assi a un mezzo, tre quarti e due terzi del lato.', q.spigoli + piano(q, [[0.5, 0, 0], [0, 0.75, 0], [0, 0, 2 / 3]]) + t([0.5, 0, 0], '1/2', -34, 4) + t([0, 0.75, 0], '3/4', -8, -10) + t([0, 0, 2 / 3], '2/3', -34, 5) + s(212, 40, 'tagli:', {}) + s(212, 58, '1/2, 3/4, 2/3', { b: 1 }) + s(212, 88, 'reciproci:', {}) + s(212, 106, '2, 4/3, 3/2', { b: 1 }) + s(212, 138, 'per 6:', {}) + s(212, 158, '(12 8 9)', { b: 1, c: C.s })); }
function figPlanari() { var a = 84, R = a * r3 / 4, W = a * r2; return [T.svg(150, 150, 'Piano (100) della CCC: solo i quattro vertici.', s(75, 18, 'CCC (100)', { a: 'middle', b: 1 }) + sez(33, 34, a, a, V4, R) + s(75, 140, '1 atomo su a²', { a: 'middle' })), T.svg(184, 150, 'Piano (110) della CCC: quattro vertici e il centro.', s(92, 18, 'CCC (110)', { a: 'middle', b: 1 }) + sez(32.6, 34, W, a, V4.concat([[0.5, 0.5, C.d]]), R) + s(92, 140, '2 atomi su √2·a²', { a: 'middle' }))]; }
function figLineari() { var r = function (y, n, passo, R, t, c) { var h = L(20, y, 314, y, C.mu, 1, 1), i; for (i = 0; i < n; i++) h += T.palla(20 + R + i * passo, y, R, c, 0, 0.8); return h + s(20, y - R - 7, t, { b: 1 }); }; return T.svg(334, 178, 'Atomi lungo due direzioni di un cristallo CFC: attaccati in [110], distanziati in [100].', r(56, 9, 30, 15, '[110]: si toccano, fattore 1', C.s) + r(130, 7, 42.4, 15, '[100]: restano spazi, fattore 0,71', C.p) + s(20, 172, 'CFC, stesso raggio', {})); }

SITO.teoria('materiali', 'b3', {
m4: { filo: 'I metalli hanno quasi tutti una di tre strutture. Impara quelle, il modo di nominare direzioni e piani, e tutto il resto del corso diventa leggibile: lo scorrimento, i difetti, la tempra.' },

'm4-1': { domanda: 'Che cosa hanno in comune un pavimento di piastrelle e un pezzo di rame?', pezzi: [
 ['p', 'Che basta conoscere <b>una piastrella</b> per conoscere tutto il pavimento. In un solido <b>cristallino</b> gli atomi sono disposti secondo un motivo che si ripete uguale in tutte le direzioni. Sono così tutti i metalli, molti ceramici e una parte dei polimeri.'],
 ['p', 'In un solido <b>amorfo</b> il motivo non c’è: gli atomi sono fermi, ma in disordine, come in un liquido fotografato. È il caso del vetro e di molti polimeri.'],
 ['fig', figOrdine(), 'A sinistra il quadratino giallo, ripetuto, ricostruisce tutto. A destra non esiste nessun pezzo che si ripeta.'],
 ['h', 'Perché vince quasi sempre l’ordine'],
 ['p', 'Mettere gli atomi in ordine costa meno energia. Però serve tempo per trovare il posto giusto. Se raffreddi un liquido molto in fretta gli atomi restano bloccati dove sono, e viene fuori un amorfo.'],
 ['h', 'La cella unitaria'],
 ['p', 'La «piastrella» in tre dimensioni è la <b>cella unitaria</b>: il parallelepipedo più comodo che, copiato lungo i suoi spigoli, riempie tutto il cristallo. Gli atomi li immagini come <b>sfere rigide</b> che si toccano. Per descrivere una cella servono tre numeri.'],
 ['ul', ['<b>Atomi per cella</b>: si contano a fette, perché molti sono in comune con le celle vicine.', '<b>Numero di coordinazione</b>: quante sfere tocca ogni sfera.', '<b>Fattore di impacchettamento</b>: quanta parte della cella è piena.']],
 ['fig', figConta(), 'Un atomo sul vertice sta in otto celle insieme: alla tua ne tocca un ottavo. Sullo spigolo conterebbe 1/4.'],
 ['f', f('§t{APF} = §f{n·§f{4}{3}·π·R³}{V_c}'), [['APF', 'fattore di impacchettamento atomico, fra 0 e 1'], ['n', 'atomi che appartengono alla cella'], [m('V_c'), 'volume della cella']]],
 ['es', 'il cubo più semplice', 'Atomi solo sui vertici, che si toccano lungo lo spigolo. Quanto è pieno il cubo?', ['Atomi: 8 · 1/8 = 1.', 'Lo spigolo contiene due raggi, quindi ' + m('a = 2R') + ' e ' + m('V_c = 8R³') + '.', 'Le sfere occupano 4 · 3,1416/3 = 4,189 volte R³.', 'Fattore: 4,189/8 = 0,524.'], 'Quasi metà del volume è vuota. Infatti nessun metallo comune sceglie questa struttura.'],
 ['err', 'Contare otto atomi perché ne vedi otto disegnati. Ogni vertice è condiviso: conta <b>1/8</b>. Otto vertici fanno un atomo solo.'],
 ['ricorda', ['Cristallino = motivo che si ripete. Amorfo = disordine congelato.', 'Raffreddamento rapido favorisce l’amorfo.', 'Dentro 1, faccia 1/2, spigolo 1/4, vertice 1/8.', 'Coordinazione = vicini a contatto. APF = quanto è piena.']],
 ['prova', [['Il vetro delle finestre è un cristallo?', 'No, è amorfo. È solido e trasparente, ma gli atomi non hanno un ordine ripetuto.'], ['Quanti atomi ha una cella con vertici e centro di due facce opposte?', '8 · 1/8 + 2 · 1/2 = 2.'], ['Perché i metalli preferiscono strutture compatte?', 'Perché il legame metallico non ha direzioni preferite: conviene avere più vicini possibile.']]]
] },

'm4-2': { domanda: 'Alluminio e ferro sono tutti e due «cubici»: che cosa cambia?', pezzi: [
 ['p', 'Cambia dove stanno gli atomi in più, oltre a quelli sui vertici. Nella <b>cubica a facce centrate</b> (CFC, in inglese FCC) ce n’è uno al centro di ogni faccia. Nella <b>cubica a corpo centrato</b> (CCC, in inglese BCC) ce n’è uno solo, al centro del cubo.'],
 ['fig', figCubiche(), 'In verde la linea lungo cui le sfere si toccano davvero. È il segreto di tutti i conti: su quella linea stanno sempre 4 raggi.'],
 ['p', 'Tagliando il cubo nel punto giusto si vede il contatto:'],
 ['fig', figSezioni(), 'Raggio, diametro, raggio: in tutto 4R. Nella CFC sulla diagonale della faccia, nella CCC sulla diagonale del cubo.'],
 ['h', 'Dal raggio al lato'],
 ['f', f('§t{CFC:} a = 2√2·R   §t{CCC:} a = §f{4R}{√3}'), [['a', 'lato della cella'], ['R', 'raggio atomico']]],
 ['tab', ['', 'CFC', 'CCC'], [['atomi per cella', '4', '2'], ['coordinazione', '12', '8'], ['si toccano su', 'diagonale di faccia', 'diagonale del cubo'], ['impacchettamento', '0,74', '0,68'], ['esempi', 'Al, Cu, Ni, Ag, Au, Pb', 'Fe α, Cr, W, Mo']]],
 ['es', 'quanto è piena la CFC', 'Calcola il fattore di impacchettamento.', ['Atomi: 8 · 1/8 + 6 · 1/2 = 4.', 'Sfere: 4 · 4,189 = 16,76 volte R³.', 'Cella: ' + m('a³ = (2√2)³·R³') + ', e (2√2)³ vale 22,63.', 'Fattore: 16,76/22,63 = 0,74.'], 'È il massimo possibile per sfere uguali: meglio di così non si può fare.'],
 ['p', 'Prova da solo con la CCC: 2 atomi, cella ' + m('(4/√3)³·R³ = 12,32·R³') + '. Trovi 8,378/12,32 = 0,68.'],
 ['idea', 'Il fattore di impacchettamento <b>non dipende dal metallo</b>. Rame e piombo hanno raggi molto diversi, ma sono pieni al 74% tutti e due. Se in un esercizio ti viene un altro numero, c’è un errore.'],
 ['slide', 'Nella tabella a p. 57 i raggi di ferro e oro non tornano: 0,1750 nm per il ferro (uguale a quello del piombo) e 0,1241 nm per l’oro. Con 0,1750 il ferro peserebbe 2,8 g/cm³ invece di 7,87. I valori giusti sono 0,1241 per il ferro e 0,1442 per l’oro. Attenzione: qualche compito sull’oro dà comunque R = 0,1241; in quel caso usa il dato del testo. Nella stessa parte (p. 58) si parla di «6 atomi angolari», ma i vertici di un cubo sono 8.'],
 ['err', 'Usare √2 per la CCC. Nella CCC gli atomi sulla faccia <b>non si toccano</b>: il contatto passa dal centro del cubo, quindi √3.'],
 ['ricorda', ['CFC: 4 atomi, 12 vicini, 0,74, contatto √2·a = 4R.', 'CCC: 2 atomi, 8 vicini, 0,68, contatto √3·a = 4R.', 'CFC: alluminio, rame, nichel. CCC: ferro freddo, cromo, tungsteno.']],
 ['prova', [['Perché la coordinazione della CCC è 8?', 'L’atomo al centro tocca gli otto vertici. Anche ogni vertice è il centro di un cubo, se sposti la cella.'], ['Con lo stesso raggio, quale cella è più grande?', 'La CFC: 2,83·R contro 2,31·R. Ma contiene il doppio degli atomi.'], ['Il fattore di impacchettamento dell’oro?', '0,74, come ogni CFC.']]]
] },

'm4-3': { domanda: 'Come impila le arance il fruttivendolo, e perché ci sono due modi giusti?', pezzi: [
 ['p', 'Il primo strato lo fa con le arance tutte attaccate, ognuna circondata da altre sei. Chiamalo strato A. Il secondo lo appoggia nelle buche, e questo è lo strato B. Al terzo strato arriva la scelta: può tornare <b>sopra il primo</b>, oppure andare nelle buche rimaste scoperte.'],
 ['fig', figPile(), 'Vista dall’alto. Azzurro il primo strato, giallo il secondo. I pallini pieni indicano dove va il terzo.'],
 ['ul', ['<b>ABAB…</b> è la struttura <b>esagonale compatta</b> (EC, in inglese HCP): magnesio, titanio, zinco, cobalto.', '<b>ABCABC…</b> è la <b>CFC</b> che già conosci, vista lungo la diagonale del cubo.']],
 ['p', 'In tutti e due i casi ogni sfera ha 12 vicini e lo spazio è pieno al 74%. Sono parenti stretti: cambia solo la regola del terzo strato.'],
 ['h', 'La cella esagonale'],
 ['fig', figPrisma(), 'I tre atomi gialli a metà altezza sono lo strato B, incastrato fra le due basi.'],
 ['p', 'Conto degli atomi: 12 vertici da 1/6, 2 centri di base da 1/2, 3 interni. Il vertice qui vale 1/6 e non 1/8, perché attorno a uno spigolo del prisma ci stanno 3 prismi e non 4.'],
 ['f', f('n = 12·§f{1}{6} + 2·§f{1}{2} + 3 = 6   §f{c}{a} = 2√(2/3) = 1,633'), [['a', 'lato dell’esagono, uguale a 2R'], ['c', 'altezza del prisma']]],
 ['es', 'da dove viene 1,633', 'Tre sfere vicine e una appoggiata sopra formano un tetraedro di lato a. Trova l’altezza della cella.', ['Il piede dell’altezza sta al centro del triangolo, a distanza ' + m('a/√3') + ' da ogni vertice.', 'Pitagora: ' + m('h² = a² − a²/3') + ', cioè due terzi di a².', 'Altezza: radice di 0,6667 = 0,8165, quindi 0,8165·a.', 'La cella è alta due strati: 2 · 0,8165 = 1,633.'], 'Zinco e cadmio hanno c/a vicino a 1,86: le loro celle sono più alte dell’ideale.'],
 ['h', 'Perché conta'],
 ['p', 'I piani compatti sono quelli che scorrono meglio. Nella EC sono paralleli alla base, il piano (0001), e hanno <b>una sola</b> orientazione. Nella CFC sono i piani {111} e ne hanno <b>quattro</b>. Per questo l’alluminio si piega facilmente in ogni direzione e lo zinco no.'],
 ['err', 'Pensare che EC sia meno compatta della CFC perché è «meno simmetrica». Il fattore di impacchettamento è identico, 0,74. È la CCC a essere meno piena.'],
 ['ricorda', ['ABAB = esagonale. ABCABC = CFC.', 'Tutte e due: 12 vicini, 0,74.', 'Prisma: 6 atomi, c/a ideale 1,633.', 'Piani compatti: (0001) nella EC, {111} nella CFC.']],
 ['prova', [['Quanti atomi nel prisma esagonale?', 'Sei: 2 dai vertici, 1 dalle basi, 3 interni.'], ['Un errore di impilamento ABCABABC che cosa crea?', 'Una striscia sottile di struttura esagonale dentro un cristallo CFC. Lo ritroverai nel blocco 4.'], ['Perché la CFC ha quattro orientazioni di piani compatti?', 'Perché ogni diagonale del cubo è perpendicolare a una famiglia di piani, e le diagonali sono quattro.']]]
] },

'm4-4': { domanda: 'Si può calcolare quanto pesa un metallo sapendo solo come sono messi gli atomi?', pezzi: [
 ['p', 'Sì, ed è un ottimo controllo. La cella è una scatoletta di volume noto con un numero noto di atomi dentro. Massa diviso volume dà la densità di tutto il pezzo, perché il pezzo è fatto di scatolette identiche.'],
 ['f', f('ρ = §f{n·M}{V_c·N_A}'), [['n', 'atomi per cella: 4 nella CFC, 2 nella CCC, 6 nel prisma EC'], ['M', 'peso atomico, g/mol'], [m('V_c'), 'volume della cella in cm³'], [m('N_A'), '6,022·10²³ atomi per mole']]],
 ['es', 'il rame (p. 61)', 'CFC, R = 0,128 nm, M = 63,5 g/mol. Trova la densità.', ['Lato: 2,828 · 0,128 = 0,362 nm.', 'Volume: 0,362³ = 0,0474 nm³.', 'In cm³: 1 nm³ vale 10⁻²¹ cm³, quindi 4,74·10⁻²³ cm³.', 'Massa: 4 · 63,5/(6,022·10²³) = 4,22·10⁻²² g.', 'Divisione: 4,22·10⁻²²/(4,74·10⁻²³) = 8,9.'], '8,9 g/cm³. Il rame vero misura 8,96: il modello a sfere funziona molto bene.'],
 ['idea', 'Se hai la densità puoi andare al contrario: provi con n = 2 e con n = 4 e vedi quale struttura dà il valore giusto. È un esercizio classico.'],
 ['h', 'Stesso atomo, strutture diverse'],
 ['p', 'Alcuni materiali cambiano struttura al variare di temperatura o pressione: si chiama <b>polimorfismo</b>, e per gli elementi puri anche <b>allotropia</b>. Il carbonio può essere grafite, diamante, fullerene o nanotubo. Ma l’esempio che conta di più in questo corso è il ferro.'],
 ['fig', figFerro(), 'Il ferro è CCC a freddo, CFC a caldo e di nuovo CCC poco prima di fondere (1394 e 1538 °C sono valori comuni, non riportati in questa pagina del libro).'],
 ['p', 'Quando passa da CCC a CFC gli stessi atomi si stringono e il pezzo si <b>contrae</b>, anche se lo stai scaldando. Raffreddando si dilata. Senza questo salto non esisterebbero né la tempra né gli acciai come li conosciamo.'],
 ['es', 'di quanto si contrae', 'Sfere rigide, stesso raggio. Confronta il volume per atomo.', ['CCC: 12,32/2 = 6,16 volte R³ per atomo.', 'CFC: 22,63/4 = 5,66 volte R³ per atomo.', 'Rapporto: 5,66/6,16 = 0,919.'], 'Contrazione dell’8%. Nella realtà è circa 1%: con 12 vicini invece di 8 gli atomi stanno un po’ più larghi. Il modello azzecca il verso, non il numero.'],
 ['err', 'Sbagliare la conversione dei volumi. Un nanometro è 10⁻⁷ cm, quindi un nanometro cubo è <b>10⁻²¹</b> cm³. Una densità di un metallo sta fra 1,7 (magnesio) e 22 g/cm³: se esci da lì ricontrolla gli esponenti.'],
 ['ricorda', ['ρ = n·M diviso (V·N).', 'un nanometro cubo sono 10⁻²¹ cm³.', 'Polimorfismo: stessa composizione, struttura diversa.', 'Ferro: CCC, a 912 °C diventa CFC e si contrae.']],
 ['prova', [['Quanti atomi usi per il magnesio?', 'Sei, se prendi il prisma esagonale intero, con volume 33,94·R³.'], ['Diamante e grafite hanno la stessa densità?', 'No: il diamante è più fitto, 3,5 contro circa 2,2 g/cm³.'], ['Raffreddando il ferro sotto 912 °C il volume…?', 'Cresce: gli atomi passano a una struttura meno compatta.']]]
] },

'm4-5': { domanda: 'Come fai a dire «lungo quella diagonale lì» senza indicarla con il dito?', pezzi: [
 ['p', 'Con tre numeri. Si mette l’origine in un vertice della cella e si usano i suoi spigoli come assi x, y, z. Le lunghezze si misurano in <b>lati di cella</b>, non in nanometri: così gli stessi numeri valgono per ogni metallo.'],
 ['h', 'Punti'],
 ['p', 'Il centro del cubo è (1/2, 1/2, 1/2), il centro della faccia in basso è (1/2, 1/2, 0). Tutto qui.'],
 ['h', 'Direzioni'],
 ['passi', 'Indici di una direzione', [[f('§t{punta} − §t{coda}'), 'Sottrai le coordinate, asse per asse.'], [f('· §t{denominatore comune}'), 'Moltiplica per togliere le frazioni, poi semplifica.'], [f('[u v w]'), 'Quadre, niente virgole. Il segno meno si scrive sopra il numero.']]],
 ['fig', figDirezioni(), 'Le tre direzioni da sapere a occhi chiusi, con la loro lunghezza dentro la cella.'],
 ['es', 'una direzione che non parte dall’origine (Es. p. 6)', 'Trova gli indici della direzione che va da (0, 1, 1) a (1, 1/2, 1).', ['Punta meno coda: 1 − 0 = 1.', 'Seconda coordinata: 1/2 − 1 = −0,5.', 'Terza: 1 − 1 = 0.', 'Per 2: la terna diventa 2, −1, 0.'], '[2 1̄ 0]. La seconda coordinata è negativa: la direzione torna indietro lungo y.'],
 ['h', 'Famiglie'],
 ['p', 'In un cubo i tre spigoli sono indistinguibili: gli atomi si ripetono allo stesso passo. Le direzioni equivalenti si raccolgono in una <b>famiglia</b>, con le parentesi angolari: ⟨100⟩ sono i 6 versi degli spigoli, ⟨110⟩ le 12 diagonali di faccia, ⟨111⟩ le 8 diagonali del cubo.'],
 ['p', 'Nel sistema <b>cubico</b> basta mescolare ordine e segni. Negli altri no: se la cella è più alta che larga, [100] e [001] hanno passi diversi e non sono equivalenti.'],
 ['h', 'I sette sistemi'],
 ['p', 'La forma della cella è fissata da tre lati e tre angoli. Le combinazioni possibili sono sette:'],
 ['tab', ['sistema', 'lati', 'angoli'], [['cubico', 'a = b = c', 'tutti 90°'], ['tetragonale', 'a = b ≠ c', 'tutti 90°'], ['ortorombico', 'tutti diversi', 'tutti 90°'], ['esagonale', 'a = b ≠ c', '90°, 90°, 120°'], ['romboedrico', 'a = b = c', 'uguali, non 90°'], ['monoclino', 'tutti diversi', 'due da 90°, uno no'], ['triclino', 'tutti diversi', 'tutti diversi']]],
 ['p', 'Tieni a mente il <b>tetragonale</b>: è il cubo stirato da un lato, ed è la forma della martensite negli acciai temprati.'],
 ['h', 'Quattro indici per l’esagono'],
 ['p', 'Nella base esagonale si usano tre assi a 120° più quello verticale, e quindi quattro indici, detti di <b>Miller-Bravais</b>. I primi tre non sono indipendenti: la loro somma è sempre zero.'],
 ['f', f('u = §f{2u′ − v′}{3}   v = §f{2v′ − u′}{3}   t = −(u + v)   w = w′'), [["u′ v′ w′", 'indici con tre assi'], ['u v t w', 'indici con quattro assi; alla fine si riducono a interi']]],
 ['p', 'Per esempio [010] dà u = −1/3, v = 2/3, t = −1/3, w = 0: moltiplicando per 3 diventa [1̄ 2 1̄ 0].'],
 ['err', 'Fare i reciproci anche per le direzioni. I reciproci servono <b>solo per i piani</b>. Per le direzioni si sottrae e basta.'],
 ['ricorda', ['Direzione: punta meno coda, interi più piccoli, parentesi quadre.', 'Meno sopra il numero = verso negativo.', '⟨ ⟩ = famiglia di direzioni equivalenti.', 'Solo nel cubico basta mescolare gli indici.', 'Esagonale: quattro indici, i primi tre sommano a zero.']],
 ['prova', [['[222] che direzione è?', 'La stessa di [111]: si riduce sempre agli interi più piccoli.'], ['Quante direzioni contiene ⟨111⟩ nel cubo?', 'Otto versi, cioè quattro rette: le diagonali del cubo.'], ['[100] e [001] sono equivalenti in una cella tetragonale?', 'No: lungo z il passo è c, diverso da a.']]]
] },

'm4-6': { domanda: 'Perché per i piani si fanno i reciproci?', pezzi: [
 ['p', 'Per evitare l’infinito. Un piano si potrebbe descrivere con i punti in cui taglia gli assi, ma se è parallelo a un asse non lo taglia mai. Il reciproco di infinito è zero: con i reciproci ogni piano ha tre numeri puliti, gli <b>indici di Miller</b>.'],
 ['passi', 'Gli indici di un piano', [[f('§t{origine}'), 'Se il piano passa per l’origine, sposta l’origine in un altro vertice, oppure prendi un piano parallelo.'], [f('§t{tagli} → §t{frazioni di lato}'), 'Leggi dove taglia x, y, z. Se è parallelo a un asse scrivi ∞.'], [f('§t{reciproci}'), 'Uno diviso ogni taglio. Da ∞ viene 0.'], [f('(h k l)'), 'Riduci a interi, senza cambiare i rapporti. Tonde, niente virgole.']]],
 ['fig', figPiani(), 'I tre piani fondamentali. (100) è una faccia, (110) taglia in diagonale ed è parallelo a z, (111) taglia i tre assi alla stessa distanza.'],
 ['es', 'un piano generico (fig. 4.12, p. 68)', 'La cella ha lato 4 e il piano taglia gli assi a 2, 3 e 8/3.', ['In frazioni di lato: 2/4 = 0,5; 3/4 = 0,75; la terza è 2/3.', 'Reciproci: 1/0,5 = 2; poi 4/3 e 3/2.', 'Il denominatore comune è 6: 2 · 6 = 12.', 'Le altre due: 4 · 6/3 = 8 e 3 · 6/2 = 9.'], 'Il piano è (12 8 9).'],
 ['fig', figMiller(), 'Lo stesso piano disegnato. L’indice più grande, 12, sta sull’asse tagliato più vicino all’origine.'],
 ['slide', 'A p. 68 il libro, per questo stesso piano, scrive h = 1/2, k = 3/4, l = 2/3 e conclude [698]. Sono le frazioni di lato, non i loro reciproci: con la regola data a p. 67 viene (12 8 9), e fra parentesi tonde, perché è un piano. La didascalia della figura 4.13 ha lo stesso problema di parentesi.'],
 ['h', 'Al contrario: disegnare dagli indici'],
 ['p', 'Fai i reciproci degli indici e ottieni i tagli. Per (2 1 0): x a 1/2, y a 1, parallelo a z. Se un indice è negativo il taglio cade fuori dalla cella: sposta l’origine nel vertice opposto lungo quell’asse e il piano torna dentro.'],
 ['h', 'Famiglie di piani'],
 ['p', 'Le graffe {111} raccolgono tutti i piani equivalenti, cioè con gli atomi disposti allo stesso modo. Nel cubo {111} contiene 8 terne di segni, che sono 4 orientazioni diverse. {100} sono le 6 facce, cioè 3 orientazioni.'],
 ['idea', 'Nel sistema <b>cubico</b> la direzione [hkl] è perpendicolare al piano (hkl). Quindi una direzione [uvw] sta dentro il piano se h·u + k·v + l·w = 0. Serve per i sistemi di scorrimento: [1̄ 0 1] sta in (111), perché −1 + 0 + 1 = 0.'],
 ['p', 'Per gli esagonali si aggiunge anche qui un quarto indice, ' + m('i = −(h + k)') + ', messo al terzo posto. Il piano di base è (0001).'],
 ['err', 'Scrivere (102) quando i tagli sono 1/2, ∞, 1. Hai saltato i reciproci, o hai scambiato gli assi. Il taglio <b>più corto</b> dà l’indice <b>più grande</b>: qui (201).'],
 ['ricorda', ['Tagli, reciproci, interi, tonde.', 'Parallelo a un asse: indice 0.', 'Passa per l’origine: sposta l’origine.', '{ } = famiglia di piani.', 'Nel cubico [hkl] è perpendicolare a (hkl).']],
 ['prova', [['Che indici ha la faccia superiore del cubo?', '(001): taglia z a 1 ed è parallela a x e y.'], ['(200) e (100) sono lo stesso piano?', 'Sono paralleli, ma (200) taglia x a metà. Quando si parla solo di orientazione si riducono allo stesso.'], ['La direzione [110] sta nel piano (110)?', 'No: nel cubo è perpendicolare. Il prodotto è 1 + 1 = 2, non zero.']]]
] },

'm4-7': { domanda: 'In quale direzione è più facile far scivolare un cristallo?', pezzi: [
 ['p', 'In quella dove gli atomi sono più fitti. Pensa a due cartoni delle uova sovrapposti: se le bozze sono vicine e basse scivolano con poco, se sono lontane e profonde si incastrano. Per saperlo prima bisogna contare quanti atomi ci sono lungo una linea e su un piano.'],
 ['h', 'Lungo una linea'],
 ['f', f('§t{DL} = §f{§t{atomi con il centro sulla direzione}}{§t{lunghezza del tratto}}'), [['DL', 'densità lineare, in nm⁻¹']]],
 ['p', 'Si prende il tratto dentro la cella. Un atomo all’estremità è in comune con il tratto dopo: vale <b>1/2</b>. Il <b>fattore di impacchettamento lineare</b> è la parte di linea coperta dalle sfere: ogni atomo ne copre 2R.'],
 ['fig', figLineari(), 'Nella CFC lungo la diagonale di faccia le sfere si toccano. Lungo lo spigolo ci sono dei vuoti.'],
 ['h', 'Su un piano'],
 ['f', f('§t{DP} = §f{§t{atomi con il centro sul piano}}{§t{area}}'), [['DP', 'densità planare, in nm⁻²']]],
 ['p', 'Stavolta un atomo in un angolo del rettangolo vale <b>1/4</b>, su un lato 1/2, dentro 1.'],
 ['fig', figPlanari(), 'Due piani dello stesso cristallo CCC. Sul (110) entra anche l’atomo al centro del cubo, e il piano è molto più pieno.'],
 ['es', 'ferro α, piani (100) e (110)', 'CCC con a = 0,2866 nm. Confronta le due densità planari.', ['Area della faccia: 0,2866² = 0,0821 nm².', 'Su (100): 1/0,0821 = 12,2 atomi per nm².', 'Rettangolo (110): 1,414 · 0,0821 = 0,1161 nm².', 'Su (110): 2/0,1161 = 17,2 atomi per nm².'], 'Il piano (110) è il più affollato della CCC, ed è lì che il ferro scorre meglio.'],
 ['h', 'Da ricordare per il blocco 6'],
 ['tab', ['struttura', 'piani più densi', 'direzioni più dense'], [['CFC', '{111}, pieni al 91%', '⟨110⟩, fattore 1'], ['CCC', '{110}, pieni all’83%', '⟨111⟩, fattore 1'], ['EC', '(0001), pieni al 91%', '⟨1 1 2̄ 0⟩, fattore 1']]],
 ['p', 'La combinazione di un piano denso e di una direzione densa che ci sta dentro si chiama <b>sistema di scorrimento</b>. La CFC ne ha 4 · 3 = 12.'],
 ['h', 'Isotropo o anisotropo'],
 ['p', 'Un cristallo singolo si comporta in modo diverso a seconda di come lo tiri: è <b>anisotropo</b>. Un pezzo normale è fatto di moltissimi grani girati a caso, le differenze si compensano e risulta <b>isotropo</b>. Se la lavorazione orienta i grani, per esempio con una laminazione, l’anisotropia ricompare.'],
 ['err', 'Mettere l’atomo al centro del cubo nella diagonale di faccia [110] della CCC. Il suo centro <b>non sta</b> su quella linea: conta solo chi ha il centro lì. In [110] la CCC ha un solo atomo.'],
 ['ricorda', ['Linea: estremi 1/2. Piano: angoli 1/4, lati 1/2.', 'Conta solo il centro dell’atomo.', 'CFC: {111} e ⟨110⟩. CCC: {110} e ⟨111⟩.', 'Si scorre dove è più denso.', 'Policristallo con grani a caso = isotropo.']],
 ['prova', [['Densità lineare di [111] nella CCC, in funzione di R?', 'Due atomi su 4R, cioè 1/(2R): le sfere si toccano.'], ['E quella di [110] nella CFC?', 'Ancora 1/(2R): è la sua direzione compatta.'], ['Perché una lamiera laminata può piegarsi meglio in un verso?', 'Perché la laminazione orienta i grani e il materiale non è più isotropo.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
