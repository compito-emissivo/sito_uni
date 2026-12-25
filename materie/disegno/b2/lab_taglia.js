/* Disegno tecnico · Blocco 2 · laboratorio "Taglia il solido" (LabTaglia): il piano di taglio si trascina nello spazio e sul foglio, la sezione si
 * vede nelle tre proiezioni e si ribalta in vera grandezza. Tre modi: Esplora, Prevedi (curva, lati, misure), Sfida.
 * Il piano è sempre { Q, al } con Q sull'asse del solido (quota) o, se è ripido, a metà altezza (distanza dall'asse): così basta un cursore per volta.
 * COMPITI = domande e tavole del blocco che si aprono con le loro misure. Prove: tests/lab_taglia_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var T = g.DisTagli || req('./tagli.js'), D = g.DisMonge || req('../b1/monge.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, PI = Math.PI, GR = T.GR, CAT = T.CAT, BT = T.BT, f1 = T.f1, sezione = T.sezione, curva = T.curva, corda = T.corda;

/* ================= posizione del piano ================= */
var RIPIDO = 75 * GR; // oltre, la quota sull'asse corre via: si dà la distanza dall'asse a metà altezza
function largo(d) { var x = d.k === 'poly' ? d.base.map(function (p) { return p[0]; }) : [d.c[0] - d.r, d.c[0] + d.r]; return [Math.min.apply(null, x), Math.max.apply(null, x)]; }
function asse(d) { var x = largo(d); return -(d.k !== 'poly' ? d.c[0] : d.apice ? d.apice[0] : (x[0] + x[1]) / 2); } // coordinata u sul foglio
function mezza(d) { return d.k === 'sfera' ? d.z0 : d.h / 2; }
/* lo stesso piano con Q nel suo punto di riferimento */
function normale(d, pl) { var a = asse(d), z = mezza(d), Q = pl.Q; return pl.al > RIPIDO ? { al: pl.al, Q: [Math.abs(pl.al - PI / 2) < 1e-9 ? Q[0] : Q[0] + (z - Q[1]) / Math.tan(pl.al), z] } : { al: pl.al, Q: [a, Q[1] + (a - Q[0]) * Math.tan(pl.al)] }; }
/* aggancio al vertice di coni e piramidi */
function scatta(d, pl) { if (d.k !== 'cono' && !d.apice) return pl; var c = Math.cos(pl.al), s = Math.sin(pl.al), w = -s * (asse(d) - pl.Q[0]) + c * (d.h - pl.Q[1]); if (Math.abs(w) > 0.7 || Math.abs(w) < 1e-9) return pl; return { al: pl.al, Q: pl.al > RIPIDO ? [pl.Q[0] - w / s, pl.Q[1]] : [pl.Q[0], pl.Q[1] + w / c] }; }
/* inclinazione in gradi, agganciata a quella delle generatrici del cono; il piano gira attorno al suo punto di riferimento */
function inclina(d, pl, gradi) { gradi = Math.max(0, Math.min(90, gradi)); if (d.k === 'cono' && Math.abs(gradi - T.angGen(d) / GR) < 0.6) gradi = T.angGen(d) / GR; var q = normale(d, pl); return scatta(d, normale(d, { Q: q.Q, al: gradi * GR })); }
function limiti(d, pl) { var r = (largo(d)[1] - largo(d)[0]) / 2; return pl.al > RIPIDO ? [-Math.ceil(r + 5), Math.ceil(r + 5)] : [-10, T.alto(d) + 20]; }
function valore(d, pl) { var q = normale(d, pl); return pl.al > RIPIDO ? q.Q[0] - asse(d) : q.Q[1]; }
function porta(d, pl, v) { var l = limiti(d, pl), q = normale(d, pl); v = Math.max(l[0], Math.min(l[1], v)); return scatta(d, pl.al > RIPIDO ? { al: pl.al, Q: [asse(d) + v, q.Q[1]] } : { al: pl.al, Q: [q.Q[0], v] }); }
function piano(d, gradi, v) { return porta(d, { Q: [asse(d), mezza(d)], al: gradi * GR }, v); }

/* posizioni pronte: [nome, inclinazione, quota o distanza] */
function rapide(d) {
 var G = d.k === 'cono' ? T.angGen(d) / GR : 0, punta = d.k === 'cono' || d.apice, z = Math.round(mezza(d)), r = (largo(d)[1] - largo(d)[0]) / 2, S = d.k === 'sfera', L = [[S ? 'orizzontale' : '⊥ all\'asse', 0, z], ['inclinato', 30, z]];
 if (d.k === 'cono') L.push(['∥ a una generatrice', G, Math.round(d.h * 0.25)], ['∥ a due generatrici', Math.round((G + 90) / 2), -Math.round(r * 0.3)]); if (punta) L.push(['per il vertice', 80, -d.h / 2 / Math.tan(80 * GR)]); L.push([S ? 'verticale' : '∥ all\'asse', 90, -Math.round(r * 0.4)]); return L;
}

/* ================= domande ================= */
var CURVE = ['cerchio', 'ellisse', 'parabola', 'ramo di iperbole', 'rettangolo (due generatrici)', 'triangolo (due generatrici)', 'ellisse tagliata da una base', 'ellisse tagliata da due basi'];
var TIPI = [['curva', 'Che curva è?'], ['lati', 'Quanti lati?'], ['misura', 'Calcola la misura']];
function domanda(t) {
 var d, pl, c, o, r, H, z, I;
 if (t === 'curva') {
  var q = U.pick(['cil0', 'cilO', 'cilE', 'cilT', 'co0', 'coE', 'coP', 'coP', 'coI', 'coI', 'coV', 'sf']), n;
  for (n = 0; n < 500; n++) {
   if (q.slice(0, 3) === 'cil') { d = { k: 'cil', c: [40, 40], r: 5 * U.rnd(4, 6), h: 65 }; pl = { cil0: { Q: [-40, U.rnd(15, 50)], al: 0 }, cilO: { Q: [-40 + U.rnd(-12, 12), 0], al: PI / 2 }, cilE: { Q: [-40, U.rnd(28, 36)], al: 5 * U.rnd(4, 9) * GR }, cilT: { Q: [-40, U.rnd(12, 55)], al: 5 * U.rnd(6, 12) * GR } }[q]; }
   else if (q === 'sf') { d = { k: 'sfera', c: [40, 40], r: 30, z0: 35 }; pl = { Q: [-40, U.rnd(20, 50)], al: 15 * U.rnd(0, 6) * GR }; if (pl.al > 1.5) pl.Q[0] = -40 + U.rnd(-15, 15); }
   else { d = { k: 'cono', c: [40, 40], r: 5 * U.rnd(4, 6), h: 70 }; var G = T.angGen(d); pl = { co0: { Q: [-40, U.rnd(15, 50)], al: 0 }, coE: { Q: [-40, U.rnd(25, 45)], al: U.rnd(15, 45) * GR }, coP: { Q: [-40 - d.r + U.rnd(6, 20), 0], al: G }, coI: { Q: [-40 - U.rnd(4, 14), 0], al: Math.random() < 0.5 ? PI / 2 : U.rnd(Math.ceil(G / GR) + 6, 86) * GR }, coV: { Q: [-40, 70], al: Math.min(PI / 2, G + U.rnd(8, 30) * GR) } }[q]; }
   c = curva(d, pl); z = { cil0: 'cerchio', cilO: 'rettangolo', cilE: 'ellisse', cilT: 'tronca', co0: 'cerchio', coE: 'ellisse', coP: 'parabola', coI: 'iperbole', coV: 'triangolo', sf: 'cerchio' }[q]; I = c && corda(d, pl); if (c && c.id === z && I[1] - I[0] > 12) break;
  }
  var nome = c.nome === 'ellisse tagliata dalla base' ? 'ellisse tagliata da una base' : c.nome; o = U.opzioni(nome, U.mescola(CURVE)); var asse = 90 - pl.al / GR;
  return { tool: 'tcur', d: d, pl: pl, testo: { cil: 'Cilindro', cono: 'Cono di raggio ' + d.r + ' e altezza ' + d.h + ' mm: le generatrici formano ' + f1(Math.atan2(d.r, d.h) / GR) + '° con l\'asse.', sfera: 'Sfera' }[d.k] + (d.k === 'cono' ? ' Il piano forma ' : d.k === 'sfera' ? ' tagliata da un piano che forma ' : ' tagliato da un piano che forma ') + f1(asse) + '° con ' + (d.k === 'sfera' ? 'la verticale' : 'l\'asse') + '. Che curva è la sezione, in vera grandezza?', opz: o.opz, ok: o.ok, sol: T.motivo(d, pl, c) };
 }
 if (t === 'lati') {
  do { d = CAT[U.pick(['prisma3', 'prisma4', 'prisma6', 'piramide3', 'piramide4', 'prisma6'])][1]; pl = { Q: [-40 + U.rnd(-12, 12), U.rnd(5, 60)], al: 5 * U.rnd(2, 15) * GR }; z = sezione(d, pl); } while (!z || D.area(z) < 200 || T.latoCorto(z) < 4 || T.vicinoVertici(d, pl)); o = U.opzioni(String(z.length), ['3', '4', '5', '6', '7', '8'].filter(function (x) { return Math.abs(+x - z.length) <= 3; }));
  var tagl = T.facceTagliate(d, pl); return { tool: 'tlat', d: d, pl: pl, conPianta: true, testo: 'Fronte e pianta del solido, con la traccia del piano. Quanti lati ha il poligono di sezione?', opz: o.opz, ok: o.ok, sol: 'Un lato per ogni faccia tagliata: il piano attraversa ' + tagl.lat + ' facce laterali' + (tagl.basi ? ' e ' + (tagl.basi === 1 ? 'una base' : 'due basi') : ' e nessuna base') + ', quindi ' + z.length + ' lati.' };
 }
 var tipo = U.pick(['cil', 'sfera', 'cono', 'semi']);
 if (tipo === 'cil') { r = 5 * U.rnd(4, 6); H = U.pick([30, 40, 45]); d = { k: 'cil', c: [40, 40], r: r, h: 70 }; pl = { Q: [-40, 35], al: H * GR }; return { tool: 'tmis', d: d, pl: pl, testo: 'Cilindro ⌀' + 2 * r + ', piano inclinato di ' + H + '° rispetto alla base. Quanto è lungo l\'asse maggiore dell\'ellisse?', forma: 'num', atteso: 2 * r / Math.cos(H * GR), unita: 'mm', sol: 'È il tratto di traccia dentro la vista di fronte: ⌀/cos α = ' + 2 * r + '/cos ' + H + '° = ' + f1(2 * r / Math.cos(H * GR)) + ' mm. L\'asse minore resta il diametro, ' + 2 * r + ' mm.' }; }
 if (tipo === 'sfera') { var k = U.pick([[25, 15, 20], [25, 7, 24], [30, 18, 24], [25, 20, 15], [30, 24, 18]]); d = { k: 'sfera', c: [40, 40], r: k[0], z0: 35 }; H = U.pick([0, 30, 45]) * GR; pl = { Q: [-40 - k[1] * Math.sin(H), 35 + k[1] * Math.cos(H)], al: H }; return { tool: 'tmis', d: d, pl: pl, testo: 'Sfera di raggio ' + k[0] + ' mm, piano a ' + k[1] + ' mm dal centro. Quanto vale il raggio del cerchio di sezione?', forma: 'num', atteso: k[2], unita: 'mm', sol: 'Raggio della sfera, distanza dal centro e raggio della sezione formano un triangolo rettangolo: √(' + k[0] + '² − ' + k[1] + '²) = ' + k[2] + ' mm.' }; }
 d = { k: 'cono', c: [40, 40], r: 30, h: 60 }; H = 10 * U.rnd(1, 4); if (tipo === 'cono') return { tool: 'tmis', d: d, pl: { Q: [-40, H], al: 0 }, testo: 'Cono di raggio 30 e altezza 60 mm, tagliato da un piano orizzontale a quota ' + H + ' mm. Quanto vale il raggio del cerchio?', forma: 'num', atteso: 30 * (1 - H / 60), unita: 'mm', sol: 'Triangoli simili: r = 30 · (60 − ' + H + ')/60 = ' + f1(30 * (1 - H / 60)) + ' mm. È la circonferenza ausiliaria del metodo dei piani paralleli.' };
 r = 30 * (1 - H / 60); z = U.pick([5, 8, 10]); if (z >= r - 2) z = 5; var w = Math.sqrt(r * r - z * z); return { tool: 'tmis', d: d, pl: { Q: [-40 - z, 0], al: PI / 2 }, testo: 'Cono di raggio 30 e altezza 60 mm, tagliato da un piano verticale a ' + z + ' mm dall\'asse. A quota ' + H + ' mm, a che distanza dall\'asse di simmetria sta il punto della curva?', forma: 'num', atteso: w, unita: 'mm', sol: 'Piano ausiliario a quota ' + H + ': circonferenza di raggio ' + f1(r) + ' mm. Il piano di taglio la incontra a √(' + f1(r) + '² − ' + z + '²) = ' + f1(w) + ' mm dall\'asse di simmetria.' };
}

/* ================= domande e tavole del blocco con le loro misure ================= */
function quadra(l, x, y) { return [[x + l / 2, y - l / 2], [x - l / 2, y - l / 2], [x - l / 2, y + l / 2], [x + l / 2, y + l / 2]]; }
function daAssi(x0, z0) { return { Q: [-x0, 0], al: Math.atan2(z0, x0) }; } // piano ⊥ π₂ che incontra gli assi x e z in x0 e z0
var TAVOLE = {
 'b2-P1.1': { d: { k: 'poly', base: [[70, 15], [20, 15], [20, 65], [70, 65]], apice: [45, 40], h: 80 }, pl: daAssi(100, 60), titolo: 'Piramide quadrata tagliata', box: [-106, -70, 72, 84] },
 'b2-P1.2': { d: { k: 'poly', base: [[60, 20], [25, 35], [40, 60]], h: 70 }, pl: daAssi(90, 60), titolo: 'Prisma triangolare con vera grandezza', box: [-112, -66, 66, 104], vera: true },
 'b2-P1.3': { d: { k: 'cono', c: [35, 40], r: 20, h: 60 }, pl: { Q: [-48, 0], al: Math.atan2(60, 20) }, titolo: 'Cono: la parabola', box: [-60, -66, 66, 66] },
 'b2-P1.4': { d: { k: 'cono', c: [60, 65], r: 50, h: 120 }, pl: { Q: [-90, 0], al: 80 * GR }, titolo: 'Cono: l\'iperbole con vera grandezza', box: [-198, -118, 118, 122], vera: true },
 'b2-P1.6': { d: { k: 'sfera', c: [45, 45], r: 30, z0: 45 }, pl: { Q: [-45 - 15 * Math.SQRT1_2, 45 + 15 * Math.SQRT1_2], al: 45 * GR }, titolo: 'Sfera tagliata a 45°', box: [-104, -80, 78, 82] }
};
function sfera(r, dist, gradi) { return { d: { k: 'sfera', c: [40, 40], r: r, z0: 35 }, pl: { Q: [-40 - dist * Math.sin(gradi * GR), 35 + dist * Math.cos(gradi * GR)], al: gradi * GR } }; }
var COMPITI = [
 ['b2-Q3.4', 'Piramide quadrata, piano a quota 60', { d: { k: 'poly', base: quadra(40, 40, 40), apice: [40, 40], h: 80 }, pl: { Q: [-40, 60], al: 0 } }, 'Lato 40 e altezza 80 mm come nel testo.'],
 ['b2-Q3.5', 'Prisma, piano a 60° dalla base', { d: { k: 'poly', base: quadra(20, 40, 40), h: 70 }, pl: { Q: [-40, 35], al: 60 * GR } }, 'Il testo dà solo l\'area della base, 400 mm²: qui è un quadrato di lato 20, alto 70 mm.'],
 ['b2-Q4.3', 'Cilindro ⌀60, piano a 60° dalla base', { d: { k: 'cil', c: [40, 40], r: 30, h: 120 }, pl: { Q: [-40, 60], al: 60 * GR } }, 'L\'altezza, 120 mm, è scelta qui: il piano non deve toccare le basi.'],
 ['b2-Q4.4', 'Cilindro, piano parallelo all\'asse', { d: { k: 'cil', c: [40, 40], r: 25, h: 65 }, pl: { Q: [-55, 32.5], al: PI / 2 } }, 'Raggio 25 e distanza 15 mm come nel testo; l\'altezza, 65 mm, è scelta qui.'],
 ['b2-Q5.2', 'Cono, piano a 30° dall\'asse', { d: { k: 'cono', c: [40, 40], r: 30, h: 40 }, pl: { Q: [-40, 12], al: 60 * GR } }, 'Raggio 30 e altezza 40 mm come nel testo; il piano passa per l\'asse a quota 12 mm, scelta qui.'],
 ['b2-Q5.3', 'Cono, piano a 45° dall\'asse', { d: { k: 'cono', c: [40, 40], r: 30, h: 30 * Math.sqrt(3) }, pl: { Q: [-40, 31], al: 45 * GR } }, 'Semiapertura di 30°: raggio 30 e altezza 52 mm, scelti qui come la quota del piano.'],
 ['b2-Q5.4', 'Cono, piano che contiene l\'asse', { d: { k: 'cono', c: [40, 40], r: 30, h: 70 }, pl: { Q: [-40, 35], al: PI / 2 } }, 'Raggio 30 e altezza 70 mm sono scelti qui.'],
 ['b2-Q6.3', 'Cono, piano ausiliario a quota 45', { d: { k: 'cono', c: [40, 40], r: 20, h: 60 }, pl: { Q: [-40, 45], al: 0 } }, 'Raggio 20 e altezza 60 mm come nel testo.'],
 ['b2-Q7.1', 'Sfera, piano a 10 mm dal centro', sfera(26, 10, 0), 'Raggio 26 e distanza 10 mm come nel testo. Il piano è orizzontale: inclinalo e il raggio non cambia.'],
 ['b2-Q7.2', 'Sfera, piano a 45°', sfera(30, 10, 45), 'Raggio 30 e distanza 10 mm sono scelti qui.'],
 ['b2-Q7.3', 'Sfera, piano a 60°', sfera(25, 15, 60), 'La sezione ha raggio 20 mm come nel testo: qui viene da una sfera di raggio 25 e un piano a 15 mm dal centro.']
].map(function (c) { return { id: c[0], nome: c[1], d: c[2].d, pl: c[2].pl, nota: c[3] }; }).concat(Object.keys(TAVOLE).map(function (id) { var t = TAVOLE[id]; return { id: id, nome: t.titolo, d: t.d, pl: t.pl, nota: 'Misure della tavola a mano ' + id.slice(-1) + '.' }; }));

/* foglio abbastanza grande per il solido d */
function riquadro(d) { var t = Object.keys(TAVOLE).filter(function (i) { return TAVOLE[i].d === d; })[0]; if (t) return TAVOLE[t].box; var x = largo(d), y = d.k === 'poly' ? Math.max.apply(null, d.base.map(function (p) { return p[1]; })) : d.c[1] + d.r; return [Math.min(BT[0], -x[1] - 18), Math.min(BT[1], -y - 9), Math.max(BT[2], y + 9), Math.max(BT[3], T.alto(d) + 12)]; }

/* ================= sfide ================= */
/* s = { d, pl }: '' quando la richiesta è soddisfatta, altrimenti che cosa manca */
function adesso(s) { var c = curva(s.d, s.pl); return c ? 'Adesso la sezione è: ' + c.nome + '.' : 'Adesso il piano non incontra il solido.'; }
function lati(n) { return function (s) { var c = curva(s.d, s.pl); return c && c.lati === n ? '' : adesso(s); }; }
function tipo(id, altro) { return function (s) { var c = curva(s.d, s.pl); return !c || c.id !== id ? adesso(s) : altro ? altro(s, c) : ''; }; }
function assi(s) { var i = T.ingombro(sezione(s.d, s.pl)); return [Math.max(i[0], i[1]), Math.min(i[0], i[1])]; }
var SFIDE = [
 { nome: 'Una parabola', k: 'cono', testo: 'Taglia il cono in modo che la sezione sia una parabola.', da: [20, 45], sol: [T.angGen(CAT.cono[1]) / GR, 15], manca: tipo('parabola'), aiuto: 'Il piano deve essere parallelo a una sola generatrice: nella vista di fronte la traccia è parallela a un lato del triangolo.', spiega: 'La traccia è parallela alla generatrice di contorno: l\'angolo del piano con l\'asse è uguale alla semiapertura del cono.' },
 { nome: 'Un\'iperbole senza piano verticale', k: 'cono', testo: 'Ottieni un ramo di iperbole con il piano inclinato, non verticale.', da: [30, 35], sol: [78, -9], manca: tipo('iperbole', function (s) { return s.pl.al > 89.5 * GR ? 'È un\'iperbole, ma il piano è verticale: inclinalo.' : ''; }), aiuto: 'Il piano deve essere più ripido delle generatrici, senza passare per il vertice.', spiega: 'Un piano più ripido delle generatrici è parallelo a due di loro: la curva ha due rami, e il cono ne taglia uno.' },
 { nome: 'Un triangolo dal cono', k: 'cono', testo: 'La sezione deve avere due lati diritti: un triangolo.', da: [35, 30], sol: [80, -35 / Math.tan(80 * GR)], manca: tipo('triangolo'), aiuto: 'I lati diritti sono generatrici: il piano deve passare per il vertice e arrivare alla base.', spiega: 'Un piano per il vertice taglia il cono lungo due generatrici; il terzo lato è la corda della base.' },
 { nome: 'Ellisse lunga 60 mm', k: 'cilindro', testo: 'Ottieni un\'ellisse intera con l\'asse maggiore di 60 mm (vale entro 1 mm).', da: [10, 30], sol: [34, 32], manca: tipo('ellisse', function (s) { var a = assi(s)[0]; return Math.abs(a - 60) <= 1 ? '' : 'È un\'ellisse intera, ma l\'asse maggiore non è 60 mm: ' + (a > 60 ? 'il piano è troppo inclinato.' : 'il piano è poco inclinato.'); }), aiuto: 'L\'asse maggiore è il tratto di traccia dentro la vista di fronte: ⌀/cos α, con ⌀ = 50 mm.', spiega: 'Da 50/cos α = 60 viene cos α = 0,833, cioè α ≈ 33,6°. L\'asse minore resta il diametro.' },
 { nome: 'Taglia tutte e due le basi', k: 'cilindro', testo: 'Con un piano inclinato ottieni un\'ellisse tagliata da tutte e due le basi.', da: [20, 32], sol: [65, 32], manca: function (s) { var c = curva(s.d, s.pl); return c && c.nome === 'ellisse tagliata da due basi' ? '' : adesso(s); }, aiuto: 'Nella vista di fronte la traccia deve uscire dai lati orizzontali del rettangolo, non da quelli verticali.', spiega: 'Serve tan α maggiore di altezza/diametro = 65/50, cioè più di 52,4°, con il piano che passa vicino al centro.' },
 { nome: 'Un rettangolo largo 40 mm', k: 'cilindro', testo: 'La sezione del cilindro deve essere un rettangolo largo 40 mm.', da: [40, 32], sol: [90, -15], manca: tipo('rettangolo', function (s) { var w = T.ingombro(sezione(s.d, s.pl))[1]; return Math.abs(w - 40) <= 0.6 ? '' : 'È un rettangolo, ma ' + (w > 40 ? 'troppo largo.' : 'troppo stretto.'); }), aiuto: 'La larghezza è la corda della base: 40 = 2 · √(25² − d²), con d = distanza del piano dall\'asse.', spiega: 'd = √(25² − 20²) = 15 mm. La corda si legge in vera lunghezza in pianta.' },
 { nome: 'Cerchio di raggio 24 mm', k: 'sfera', testo: 'Taglia la sfera di raggio 30 mm con un piano inclinato di 45° in modo che il cerchio abbia raggio 24 mm (entro mezzo millimetro).', da: [45, 40], sol: [45, 60], manca: function (s) { var c = curva(s.d, s.pl), r; if (!c) return adesso(s); if (Math.abs(s.pl.al - 45 * GR) > 0.5 * GR) return 'Il piano deve essere inclinato di 45°.'; r = assi(s)[0] / 2; return Math.abs(r - 24) <= 0.5 ? '' : 'Il cerchio è ' + (r > 24 ? 'troppo grande.' : 'troppo piccolo.'); }, aiuto: 'Raggio della sfera, distanza del piano dal centro e raggio del cerchio formano un triangolo rettangolo.', spiega: 'Distanza dal centro = √(30² − 24²) = 18 mm. Il centro è a quota 35: sull\'asse il piano passa 18/cos 45° ≈ 25,5 mm più su (o più giù).' },
 { nome: 'Un quadrato di lato 20 mm', k: 'piramide4', testo: 'La sezione della piramide deve essere un quadrato di lato 20 mm (entro mezzo millimetro).', da: [30, 30], sol: [0, 42], manca: function (s) { var z = sezione(s.d, s.pl), i; if (!z || z.length !== 4) return adesso(s); if (s.pl.al > 0.5 * GR) return 'Con il piano inclinato i lati non sono tutti uguali.'; i = T.ingombro(z)[0]; return Math.abs(i - 20) <= 0.5 ? '' : 'È un quadrato, ma ' + (i > 20 ? 'troppo grande.' : 'troppo piccolo.'); }, aiuto: 'Un piano parallelo alla base dà un quadrato simile a lei: la base ha lato 50 mm e il vertice è a quota 70.', spiega: '20/50 = (70 − z)/70, quindi z = 42 mm.' },
 { nome: 'Un triangolo dalla piramide', k: 'piramide4', testo: 'Taglia la piramide quadrata in modo che la sezione sia un triangolo.', da: [25, 40], sol: [80, -35 / Math.tan(80 * GR)], manca: lati(3), aiuto: 'Un lato per ogni faccia tagliata: passando per il vertice il piano taglia due facce laterali e la base.', spiega: 'Con il piano perpendicolare a π₂ il triangolo viene solo se il piano passa per il vertice.' },
 { nome: 'Otto lati', k: 'prisma6', testo: 'Ottieni dal prisma esagonale una sezione con il massimo numero di lati: otto.', da: [20, 30], sol: [60, 30], manca: lati(8), aiuto: 'Un lato per faccia: il piano deve attraversare le due basi e tutte e sei le facce laterali.', spiega: 'La traccia entra da una base ed esce dall\'altra, lasciando da una parte e dall\'altra facce laterali intere tagliate.' }
];

/* ================= laboratorio ================= */
function mount(el, opts) {
 var K = g.DisBanco, L = g.Lab, n = 0, st = { k: 'cono', d: CAT.cono[1], pl: piano(CAT.cono[1], 30, 35), box: BT, rib: 0, modo: 'esplora', cop: false }, presa = null, attesa = 0, guida;
 function esito(ok, sotto) { if (opts.onResult) opts.onResult('atlas-b2-' + (sotto || 'taglia') + '-' + (++n), ok); }
 function compito(id) { return COMPITI.filter(function (c) { return c.id === id; })[0]; }
 D.stile(); var B = K.banco(el, { modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { st.modo = m; guida(m); } });
 var mk = L.menu({ nome: 'Solido', opzioni: [{ gruppo: 'Solidi', opzioni: Object.keys(CAT).map(function (k) { return [k, CAT[k][0]]; }) }, { gruppo: 'Dalle domande e dalle tavole', opzioni: COMPITI.map(function (c) { return [c.id, c.id.slice(3) + ' · ' + c.nome]; }) }], val: st.k, onch: function (k) { apri(k); } });
 var cA = L.cursore({ nome: 'Inclinazione', min: 0, max: 90, passo: 1, val: 30, unita: '°', testo: f1, onch: function (v) { st.pl = inclina(st.d, st.pl, v); presto(); } }), fascia = h('div', { class: 'dis-fas' });
 var cZ = L.cursore({ nome: 'Quota sull\'asse', min: -10, max: 90, passo: 1, val: 35, unita: 'mm', testo: f1, onch: function (v) { st.pl = porta(st.d, st.pl, v); presto(); } }), cO = L.cursore({ nome: 'Distanza dall\'asse', min: -35, max: 35, passo: 1, val: 0, unita: 'mm', testo: function (v) { return f1(Math.abs(v)); }, onch: function (v) { st.pl = porta(st.d, st.pl, v); presto(); } });
 var pronte = h('div', { class: 'lb-riga dis-pron', role: 'group', 'aria-label': 'Posizioni pronte' }), nota = h('div', { class: 'nt' }), kv = h('div', { class: 'kv' }), vg = h('div', { class: 'carta dis-vg' }), dati = h('div', {}, [vg, kv]);
 var cv = h('canvas', {}), corsa = K.corsa('Ribalta la sezione', function (v) { st.rib = v; presto(); }, { indietro: 'Riportala al posto' }), spazio = h('div', { class: 'dis-resta' }, [cv, corsa]);
 var fo = D.foglio({ box: BT, nome: 'Foglio con le tre proiezioni del solido tagliato', prende: function (p) { return !!vicina(p, 9); }, giu: function (p) { presa = vicina(p, 8); if (presa) presa.d = [presa.p[0] - p[0], presa.p[1] - p[1]]; }, muovi: function (p, giu) { if (giu && presa) { presa.vai([p[0] + presa.d[0], p[1] + presa.d[1]]); return presto(); } fo.el.classList.toggle('dis-presa', !giu && !!vicina(p, 6)); }, su: function () { presa = null; }, via: function () { presa = null; }, mira: { trascina: true, passo: 1, grande: 5, dillo: function () { return presa && (presa.n.charAt(0) === 'I' ? 'inclinazione ' + f1(st.pl.al / GR) + '°' : dice()); }, punti: function () { return maniglie().map(function (q) { return [q.p[0], q.p[1], q.n]; }); } } });
 if (!g.document.getElementById('dis-tagl')) { var css = h('style', { id: 'dis-tagl' }); css.textContent = '.dis-fas{position:relative;padding:9px 0 19px;margin:-6px 0 6px;font-size:13px;line-height:18px}.dis-fas div{display:flex;height:22px;border-radius:7px;overflow:hidden}.dis-fas i{font-style:normal;font-weight:600;color:#0b1020;display:grid;place-items:center;min-width:0;overflow:hidden;white-space:nowrap}.dis-fas b{position:absolute;top:0;margin-left:-7px;border:7px solid transparent;border-top:9px solid #fff;border-bottom:0}.dis-fas u{position:absolute;top:9px;height:24px;width:3px;margin-left:-1.5px;background:#c92a2a}.dis-fas span{position:absolute;bottom:0;color:var(--mu)}.dis .dis-vg svg{max-height:170px}.dis-pron .lb-b{padding:4px 10px;min-height:34px}@media(pointer:coarse){.dis-pron .lb-b{min-height:44px}}'; g.document.head.appendChild(css); }
 var passi = h('div', {}); L.passi(passi, ['Disegna le tre proiezioni del solido intero con linee sottili e la traccia del piano nella vista di fronte.', 'Sulla traccia segna i punti della sezione: dove incontra gli spigoli, oppure qualche punto a scelta se il solido è tondo.', 'Porta ogni punto in pianta con la verticale e nella vista da sinistra con quota e profondità.', 'Unisci i punti nell\'ordine delle facce, ripassa il pezzo che resta e tratteggia a 45° la parte tagliata.', 'Vera grandezza: dai punti della traccia manda le perpendicolari e riporta le profondità.']);
 B.sx.appendChild(K.due(spazio, h('div', { class: 'dis-dopo' }, [fo.el]), true)); var guidaFig = h('div', { class: 'nt', text: 'Trascina i due cerchietti del piano, nel 3D o sul foglio: uno lo sposta, l\'altro lo inclina. In rosso la sezione, in grigio il solido intero.' }); B.sx.appendChild(guidaFig);
 [mk.el, nota, cA.el, fascia, cZ.el, cO.el, pronte].forEach(function (x) { B.dx.appendChild(x); }); var gv = L.gruppo('Vera grandezza della sezione', [dati]); var gc = L.gruppo('Come si fa nel compito', [passi], { chiuso: true }); [gv, gc].forEach(function (x) { x.style.order = 2; B.dx.appendChild(x); }); // sul telefono dopo il foglio

 /* punti da trascinare: dove sta il piano e quanto è inclinato */
 function braccio() { var p = st.pl, b = st.box, c = Math.cos(p.al), s = Math.sin(p.al); return Math.min(46, c > 1e-9 ? (-3 - p.Q[0]) / c : 1e9, s > 1e-9 ? (b[3] - 5 - p.Q[1]) / s : 1e9); }
 function capo() { var r = braccio(), p = st.pl; return [p.Q[0] + r * Math.cos(p.al), p.Q[1] + r * Math.sin(p.al)]; }
 function spostaIn(q) { st.pl = porta(st.d, st.pl, Math.round(st.pl.al > RIPIDO ? q[0] - asse(st.d) : q[1])); }
 function giraIn(q) { var p = st.pl.Q; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 4) st.pl = inclina(st.d, st.pl, Math.round(Math.atan2(q[1] - p[1], Math.max(0, q[0] - p[0])) / GR)); }
 function maniglie() { if (st.cop) return []; return [{ n: 'Posizione del piano', p: st.pl.Q.slice(), vai: spostaIn }, { n: 'Inclinazione del piano', p: capo(), vai: giraIn }]; }
 function vicina(p, m) { // un cerchietto, oppure la traccia stessa: presa in un punto qualsiasi si sposta parallela
  var k = null; maniglie().forEach(function (q) { var d = D.dist(q.p, p); if (d < m) { m = d; k = q; } }); if (k || st.cop || p[0] > 0 || p[1] < 0) return k; var a = st.pl.al, w = -Math.sin(a) * (p[0] - st.pl.Q[0]) + Math.cos(a) * (p[1] - st.pl.Q[1]); if (Math.abs(w) > 4) return null; k = maniglie()[0]; return k;
 }
 function tira() {
  if (st.cop) return []; var y = T.lato(st.d), p = st.pl, c = capo(), ripido = p.al > RIPIDO; function X(q) { return [q[0], -y, q[1]]; }
  return [{ n: 'Posizione del piano', X: X(p.Q), retta: ripido ? [1, 0, 0] : [0, 0, 1], passo: 1, col: T.TAGLIO, vai: function (Z) { spostaIn([Z[0], Z[2]]); presto(); }, dillo: dice() }, { n: 'Inclinazione del piano', X: X(c), piano: [[1, 0, 0], [0, 0, 1]], passo: 2, col: '#ffd24a', vai: function (Z) { giraIn([Z[0], Z[2]]); presto(); }, dillo: f1(p.al / GR) + '°' }];
 }
 function dice() { var v = valore(st.d, st.pl); return st.pl.al > RIPIDO ? 'a ' + f1(Math.abs(v)) + ' mm dall\'asse' : 'quota ' + f1(v) + ' mm sull\'asse'; }

 var tre = T.spazio(cv, function () {
  var d = st.d, z = sezione(d, st.pl), m = T.lato(d), sol = T.solido(d), f = st.rib * PI / 2; if (st.cop) return { solido: sol, m: m };
  var c = { solido: z ? T.tagliato(d, st.pl) : sol, m: m, pl: st.pl, via: z ? d : null, viste: st.viste, figure: [], linee: [] };
  if (z) { T.proiezioni(d, st.pl, z).forEach(function (P, i) { c.figure.push({ i: i + 1, p: P, col: '#ff7b7b', w: 2, chiusa: true, riemp: D.area(P) > 0.5 ? 'rgba(255,110,110,0.35)' : null }); }); if (st.rib > 0) { var R = z.map(function (q) { var X = D.rib(st.pl, q[0], q[1], f); return [-X[0], -X[1], X[2]]; }); c.linee.push({ p: R, chiusa: true, col: '#7be0a5', w: 2.4, riemp: 'rgba(90,220,150,0.28)' }); c.attorno = R; } else c.linee.push({ p: z.map(function (q) { return T.p3(st.pl, q); }), chiusa: true, col: '#ff6b6b', w: 2.2 }); }
  return c;
 }, { nome: 'Il solido tagliato davanti ai tre piani di proiezione', maniglie: tira });

 function presto() { if (!attesa) attesa = g.requestAnimationFrame(function () { attesa = 0; if (el.isConnected) upd(true); }); }
 function apri(k, pl) { // solido dell'elenco, compito con le sue misure, o { d, pl } di una domanda
  var c = typeof k === 'string' && compito(k); st.k = typeof k === 'string' ? k : ''; st.d = c ? c.d : st.k ? CAT[k][1] : k.d; nota.textContent = c ? c.nota : ''; nota.style.display = c ? '' : 'none'; st.pl = pl || (c ? normale(c.d, c.pl) : st.k ? piano(st.d, 30, Math.round(mezza(st.d))) : normale(k.d, k.pl)); st.box = riquadro(st.d); if (st.k) mk.metti(st.k); st.rib = 0; corsa.zero(); upd();
 }
 /* con la sezione ribaltata il foglio si allarga quanto serve */
 function allargato(z) { var b = st.box.slice(), k = st.rib; if (!k || !z) return b; z.forEach(function (q) { var p = D.ribaltato(st.pl, q[0], q[1]); b = [Math.min(b[0], p[0] - 6), b[1], b[2], Math.max(b[3], p[1] + 6)]; }); k = Math.min(1, k * 1.6); return b.map(function (v, i) { return st.box[i] + (v - st.box[i]) * k; }); }
 function foglio(z) {
  var d = st.d, b = allargato(z), s = D.sfondo(b), so = T.solido(d);
  if (st.cop) { s += g.DisFoglio.vista(g.DisSolidi.vista(so, 'A'), [0, 0], {}) + (st.cop.conPianta ? g.DisFoglio.vista(g.DisSolidi.vista(so, 'B'), [0, 0], {}) : '') + T.tracce(st.pl, b); return fo.disegna(s, b); }
  s += T.disegnaSezione(d, st.pl, b); if (z && st.rib > 0) { var f = Math.sin(st.rib * PI / 2), R = z.map(function (q) { return D.ribaltato(st.pl, q[0], q[1] * f); }); if (st.rib > 0.15) s += D.ombraDi(R, 3, 45 + st.pl.al / GR, D.GIUSTO); s += D.spezzata(R, D.GIUSTO, 0.8, true); punti(z).forEach(function (q) { s += D.seg(D.ribaltato(st.pl, q[0], 0), D.ribaltato(st.pl, q[0], q[1] * f), D.RICH, 0.25); }); }
  maniglie().forEach(function (q, i) { s += '<circle cx="' + q.p[0] + '" cy="' + -q.p[1] + '" r="2.3" fill="#fff" stroke="' + (i ? '#b84300' : T.BLU) + '" stroke-width="0.7"/>'; }); fo.disegna(s, b);
 }
 /* punti della sezione da cui partono le perpendicolari alla traccia: i vertici, o una dozzina di punti della curva */
 function punti(z) { return z.length < 13 ? z : z.filter(function (_, i) { return i % 15 === 0; }); }
 function zone() { // che curva viene a ogni inclinazione, con il segno di quella attuale
  var d = st.d, a = st.pl.al / GR, G = T.angGen(d) / GR, z = d.k === 'cono' ? [['ellisse', G, '#8fd0ff'], ['iperbole', 90 - G, '#ffbd70']] : d.k === 'cil' ? [['ellisse', 90, '#8fd0ff']] : null; fascia.style.display = z && st.modo === 'esplora' ? '' : 'none'; if (!z) return;
  var casi = d.k === 'cono' ? [[0, 'cerchio'], [G, 'parabola']] : [[0, 'cerchio'], [90, 'rettangolo']]; fascia.innerHTML = '<div>' + z.map(function (q) { return '<i style="width:' + q[1] / 0.9 + '%;background:' + q[2] + '">' + q[0] + '</i>'; }).join('') + '</div><b style="left:' + a / 0.9 + '%"></b>' + casi.map(function (q) { return '<span style="' + (q[0] === 90 ? 'right:0' : 'left:' + q[0] / 0.9 + '%') + (q[0] > 0 && q[0] < 90 ? ';transform:translateX(-50%)' : '') + '">' + q[1] + '</span>' + (q[0] > 0 && q[0] < 90 ? '<u style="left:' + q[0] / 0.9 + '%"></u>' : ''); }).join('');
  fascia.setAttribute('role', 'img'); fascia.setAttribute('aria-label', d.k === 'cono' ? 'A 0 gradi cerchio, poi ellisse, a ' + f1(G) + ' gradi parabola, oltre iperbole' : 'A 0 gradi cerchio, poi ellisse, a 90 gradi rettangolo');
 }
 function misure(z) {
  if (!z) return [['Sezione', 'il piano non incontra il solido']]; var d = st.d, c = curva(d, st.pl), i = T.ingombro(z), r = [['Curva', c.nome]]; if (c.id === 'cerchio') r.push(['Raggio', f1(i[0] / 2) + ' mm']); else if (c.id === 'ellisse') r.push(['Semiassi', f1(Math.max(i[0], i[1]) / 2) + ' e ' + f1(Math.min(i[0], i[1]) / 2) + ' mm']); else r.push(['Ingombro', f1(i[0]) + ' × ' + f1(i[1]) + ' mm']);
  r.push(['Area vera', f1(D.area(z)) + ' mm²'], ['Area in pianta', f1(D.area(T.proiezioni(d, st.pl, z)[0])) + ' mm²']); if (d.k === 'cono') r.push(['Con l\'asse', 'piano ' + f1(90 - st.pl.al / GR) + '°, generatrici ' + f1(Math.atan2(d.r, d.h) / GR) + '°']); return r;
 }
 function comandi() {
  var ripido = st.pl.al > RIPIDO, l = limiti(st.d, st.pl), c = ripido ? cO : cZ, r = c.el.querySelector('input'); cA.metti(st.pl.al / GR); r.min = l[0]; r.max = l[1]; c.metti(valore(st.d, st.pl)); cZ.el.style.display = ripido || st.modo === 'prevedi' ? 'none' : ''; cO.el.style.display = ripido && st.modo !== 'prevedi' ? '' : 'none'; zone(); if (st.pk === st.d) return; st.pk = st.d; pronte.innerHTML = '';
  rapide(st.d).forEach(function (x) { pronte.appendChild(L.pulsante(x[0], function () { st.pl = piano(st.d, x[1], x[2]); upd(); })); });
 }
 function upd(veloce) {
  var z = sezione(st.d, st.pl), S = g.DisSolidi, so = T.solido(st.d); st.viste = st.cop ? null : { 1: S.vista(so, 'B'), 2: S.vista(so, 'A'), 3: S.vista(so, 'C') };
  foglio(z); if (!st.cop) tre.aggiorna(veloce); comandi(); if (!st.cop) { vg.innerHTML = z ? T.veraFigura(z) : ''; vg.style.display = z ? '' : 'none'; } kv.innerHTML = st.modo === 'sfida' ? '' : U.kvHtml(misure(z));
  K.copri(spazio, st.cop ? 'Rispondi guardando il foglio: il solido tagliato si scopre dopo.' : null); gv.style.display = guidaFig.style.display = st.cop ? 'none' : '';
 }

 guida = K.guida(B, { tipi: TIPI, domanda: domanda, esito: esito,
  prepara: function (m) { st.cop = false; var lib = m === 'esplora'; mk.el.style.display = lib ? '' : 'none'; if (!lib) nota.style.display = 'none'; [cA.el, pronte].forEach(function (x) { x.style.display = m === 'prevedi' ? 'none' : ''; }); pronte.style.display = lib ? '' : 'none'; },
  esplora: function () { apri(st.k || 'cono', st.k ? st.pl : null); },
  copri: function (q) { st.cop = q.e; apri(q.e); }, scopri: function () { st.cop = false; upd(); },
  sfide: SFIDE.map(function (s) { return K.sfida({ nome: s.nome, testo: s.testo, da: s.da, sol: s.sol, manca: s.manca, aiuto: s.aiuto, spiega: s.spiega }, { metti: function (x) { st.d = CAT[s.k][1]; apri(s.k, piano(st.d, x[0], x[1])); }, stato: function () { return { d: st.d, pl: st.pl }; } }); }) });
 if (compito(opts.dati)) { var c = compito(opts.dati); st.k = c.id; st.pl = normale(c.d, c.pl); } else if (CAT[opts.dati]) { st.k = opts.dati; st.pl = null; } guida('esplora');
}

g.LabTaglia = { mount: mount, COMPITI: COMPITI, TAVOLE: TAVOLE, riquadro: riquadro, _core: { RIPIDO: RIPIDO, asse: asse, mezza: mezza, normale: normale, scatta: scatta, inclina: inclina, limiti: limiti, valore: valore, porta: porta, piano: piano, rapide: rapide, domanda: domanda, TIPI: TIPI, SFIDE: SFIDE } };
if (typeof module !== 'undefined') module.exports = g.LabTaglia;
})(typeof window !== 'undefined' ? window : globalThis);
