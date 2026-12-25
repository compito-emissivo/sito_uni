/* Disegno tecnico · Blocco 2 · laboratorio "Punto su una superficie" (LabSuperficie). Esplora: P scorre sul solido, trascinandolo nello spazio o in una
 * delle tre proiezioni, con la costruzione che lo lega alle altre due; "Trovalo tu": data una proiezione si mettono le altre due.
 * piatto(d, z) = sezione orizzontale del solido; daFronte, daSinistra, daSopra, radiale = punto della superficie da una sua proiezione o da un punto
 * vicino; metodi(d), costruzione(d, P, met) e spiega(d, P, met) = le linee e i passi con i numeri; genera() = esercizio; diagnosi(e, i, q) = che errore è.
 * P è sempre sulla superficie laterale. Prove: tests/lab_superficie_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), T = g.DisTagli || req('./tagli.js'), D = g.DisMonge || req('../b1/monge.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var V = S._vec, h = U.h, GR = T.GR, f1 = T.f1, CAT = T.CAT, VERDE = D.GIUSTO, CHIARO = '#7be0a5', ROSSO = T.ROSSO, TU = 'Trovalo tu';
var COMPITI = { 'b2-Q6.3': { nome: 'Q6.3 · Cono, circonferenza a quota 45', d: { k: 'cono', c: [40, 40], r: 20, h: 60 }, z: 45, e: 3, met: 'cer', nota: 'Raggio 20, altezza 60 e quota 45 mm come nel testo; la posizione di P sulla circonferenza è scelta qui.' }, 'b2-Q6.4': { nome: 'Q6.4 · Cono, punto a quota 20', d: { k: 'cono', c: [40, 40], r: 30, h: 60 }, z: 20, e: 12, met: 'cer', nota: 'Raggio 30, altezza 60, quota 20 e 12 mm dall\'asse come nel testo.' } };

/* ================= calcoli ================= */
function limiti(d) { return d.k === 'sfera' ? [d.z0 - d.r, d.z0 + d.r] : [0, d.h]; }
function piatto(d, z) { if (d.k !== 'poly') return { c: d.c, r: T.raggio(d, z) }; var k = d.apice ? 1 - z / d.h : 1; return { p: d.base.map(function (p) { return d.apice ? [d.apice[0] + k * (p[0] - d.apice[0]), d.apice[1] + k * (p[1] - d.apice[1])] : p; }) }; }
/* punti del contorno q con la coordinata i uguale a v: [minimo, massimo] dell'altra coordinata */
function corda(q, i, v) {
 if (q.c) { var e = v - q.c[i], w = q.r * q.r - e * e; return w < -1e-9 ? null : [q.c[1 - i] - Math.sqrt(Math.max(0, w)), q.c[1 - i] + Math.sqrt(Math.max(0, w))]; }
 var o = []; q.p.forEach(function (a, k) { var b = q.p[(k + 1) % q.p.length]; if ((a[i] - v) * (b[i] - v) > 1e-12) return; if (Math.abs(a[i] - b[i]) < 1e-9) { o.push(a[1 - i], b[1 - i]); return; } o.push(a[1 - i] + (v - a[i]) / (b[i] - a[i]) * (b[1 - i] - a[1 - i])); }); return o.length ? [Math.min.apply(null, o), Math.max.apply(null, o)] : null;
}
function ampiezza(q, i) { if (q.c) return [q.c[i] - q.r, q.c[i] + q.r]; var L = q.p.map(function (p) { return p[i]; }); return [Math.min.apply(null, L), Math.max.apply(null, L)]; }
function tra(x, a, b) { return a > b ? (a + b) / 2 : Math.max(a, Math.min(b, x)); }
function quota(d, z) { var l = limiti(d); var s = d.k === 'sfera' ? 0.02 : d.k === 'cil' || (d.k === 'poly' && !d.apice) ? 0 : 0.5; return tra(z, l[0] + (d.k === 'sfera' ? s : 0), l[1] - s); }
/* q sul foglio nella vista di fronte; davanti = si prende il punto rivolto verso chi guarda, se no l'altro */
function daFronte(d, q, davanti) { var z = quota(d, q[1]), p = piatto(d, z), a = ampiezza(p, 0), x = tra(-q[0], a[0], a[1]), c = corda(p, 0, x); return [x, c[davanti ? 1 : 0], z]; }
/* q nella vista da sinistra; sinistra = il punto dalla parte da cui si guarda */
function daSinistra(d, q, sinistra) { var z = quota(d, q[1]), p = piatto(d, z), a = ampiezza(p, 1), y = tra(q[0], a[0], a[1]), c = corda(p, 1, y); return [c[sinistra ? 1 : 0], y, z]; }
function centro(q) { if (q.c) return q.c; return [0, 1].map(function (i) { return q.p.reduce(function (s, p) { return s + p[i]; }, 0) / q.p.length; }); }
/* punto del contorno q nella direzione che va dal suo centro a X */
function bordo(q, X) {
 var c = centro(q), v = [X[0] - c[0], X[1] - c[1]], l = Math.hypot(v[0], v[1]), t = 1e9; if (l < 1e-6) { v = [0, 1]; l = 1; } if (q.c) return [c[0] + v[0] / l * q.r, c[1] + v[1] / l * q.r];
 q.p.forEach(function (a, k) { var b = q.p[(k + 1) % q.p.length], n = [b[1] - a[1], a[0] - b[0]], u = v[0] * n[0] + v[1] * n[1], w = (a[0] - c[0]) * n[0] + (a[1] - c[1]) * n[1]; if (Math.abs(u) > 1e-9 && w / u > 0) t = Math.min(t, w / u); }); return [c[0] + t * v[0], c[1] + t * v[1]];
}
function radiale(d, X) { var z = quota(d, X[2]), b = bordo(piatto(d, z), X); return [b[0], b[1], z]; }
/* q in pianta; dove la superficie è verticale P resta alla sua quota e scorre sul contorno, sulla sfera resta nella metà in cui era */
function daSopra(d, q, P) {
 var X = [-q[0], -q[1]], k; if (d.k === 'cil' || (d.k === 'poly' && !d.apice)) return radiale(d, [X[0], X[1], P[2]]);
 if (d.k === 'sfera') { var e = Math.hypot(X[0] - d.c[0], X[1] - d.c[1]), m = d.r - 0.02, su = P[2] >= d.z0 ? 1 : -1; if (e > m) { X = [0, 1].map(function (i) { return d.c[i] + (X[i] - d.c[i]) * m / e; }); e = m; } return radiale(d, [X[0], X[1], d.z0 + su * Math.sqrt(d.r * d.r - e * e)]); }
 if (d.k === 'cono') k = Math.hypot(X[0] - d.c[0], X[1] - d.c[1]) / d.r; else k = d.base.reduce(function (m, a, i) { var b = d.base[(i + 1) % d.base.length], n = [b[1] - a[1], a[0] - b[0]], w = (a[0] - d.apice[0]) * n[0] + (a[1] - d.apice[1]) * n[1]; return Math.abs(w) < 1e-9 ? m : Math.max(m, ((X[0] - d.apice[0]) * n[0] + (X[1] - d.apice[1]) * n[1]) / w); }, 0);
 var z = quota(d, d.h * (1 - Math.min(1, k))), A = d.k === 'cono' ? d.c : d.apice, t = (1 - z / d.h) / Math.max(1e-9, k); return k < 1e-6 ? radiale(d, [A[0], A[1] + 1, z]) : [A[0] + t * (X[0] - A[0]), A[1] + t * (X[1] - A[1]), z];
}
/* si vede? 1 = dall'alto, 2 = di fronte, 3 = da sinistra; null = lì la superficie è vista di taglio */
function siVede(d, P, i) {
 var p = piatto(d, P[2]), e = 1e-3; if (i === 1) return d.k === 'sfera' ? P[2] > d.z0 - e : d.k === 'cono' || d.apice ? true : null;
 var j = i === 2 ? 0 : 1; if (p.p && p.p.some(function (a, k) { var b = p.p[(k + 1) % p.p.length]; return Math.abs(a[j] - b[j]) < 1e-6 && S._geo.distSeg(P, a, b) < 1e-6; })) return null; var c = corda(p, j, P[j]); return !!c && P[i === 2 ? 1 : 0] > c[1] - e;
}
/* l'altro punto della superficie con la stessa proiezione di fronte */
function gemello(d, P) { var c = corda(piatto(d, P[2]), 0, P[0]); return [P[0], Math.abs(P[1] - c[1]) < Math.abs(P[1] - c[0]) ? c[0] : c[1], P[2]]; }
var METODI = { gen: 'Generatrice', ret: 'Retta per il vertice', cer: 'Piano orizzontale', fro: 'Piano frontale', dir: 'Contorno della base' };
function metodi(d) { return d.k === 'cono' ? ['gen', 'cer'] : d.k === 'sfera' ? ['cer', 'fro'] : d.apice ? ['ret', 'cer'] : ['dir']; }
/* linee della costruzione nello spazio: { linee: [[P, ...]], punti: [[nome, P]], velo: piano } */
function costruzione(d, P, met) {
 var o = { linee: [], punti: [], velo: null }, i, L = []; function giro(f) { for (i = 0; i < 72; i++) L.push(f(i * 5 * GR)); o.linee.push({ p: L, chiusa: true }); }
 if (met === 'gen' || met === 'ret') { var W = d.k === 'cono' ? [d.c[0], d.c[1], d.h] : [d.apice[0], d.apice[1], d.h], t = d.h / (d.h - P[2]), G = [W[0] + t * (P[0] - W[0]), W[1] + t * (P[1] - W[1]), 0]; o.linee.push({ p: [W, G] }); o.punti.push(['V', W], ['G', G]); o.G = G; o.V = W; }
 else if (met === 'cer') { var q = piatto(d, P[2]); if (q.c) giro(function (a) { return [q.c[0] + q.r * Math.cos(a), q.c[1] + q.r * Math.sin(a), P[2]]; }); else o.linee.push({ p: q.p.map(function (p) { return [p[0], p[1], P[2]]; }), chiusa: true }); o.velo = 'z'; }
 else if (met === 'fro') { var r = Math.sqrt(Math.max(0, d.r * d.r - Math.pow(P[1] - d.c[1], 2))); giro(function (a) { return [d.c[0] + r * Math.cos(a), P[1], d.z0 + r * Math.sin(a)]; }); o.r = r; o.velo = 'y'; }
 else o.linee.push({ p: [[P[0], P[1], 0], [P[0], P[1], d.h]] });
 return o;
}
/* i passi, partendo da P2 e sapendo se P sta davanti o dietro (dato = 1 o 3: partendo da P1 o da P3) */
function spiega(d, P, met, dato) {
 if (dato === 1) return spiegaDa1(d, P, met); if (dato === 3) return spiegaDa3(d, P, met);
 var dav = siVede(d, P, 2), dove = dav ? 'davanti' : 'dietro', z = P[2], q = piatto(d, z), asse = d.c || d.apice || centro({ p: d.base }), e = Math.abs(P[0] - asse[0]), w = Math.abs(P[1] - asse[1]), o = [], c = costruzione(d, P, met);
 var fine = 'P_3 ha la quota di P_2, ' + f1(z) + ' mm, e la distanza da π_2 letta in pianta: y = ' + f1(P[1]) + ' mm.';
 if (siVede(d, P, 2) === null) return ['P sta su una faccia perpendicolare a π_2: di fronte la faccia si riduce a un segmento, e tutti i suoi punti a quella quota hanno la stessa P_2.', 'Quindi P_2 da sola non basta: serve anche un\'altra proiezione.', fine];
 if (met === 'gen') return ['La generatrice V_{2}P_2 arriva alla base in G_2, a ' + f1(e) + ' · ' + f1(d.h) + '/(' + f1(d.h) + ' − ' + f1(z) + ') = ' + f1(Math.abs(c.G[0] - d.c[0])) + ' mm dall\'asse.', 'G_1 sta sulla circonferenza di base, sotto G_2, ' + dove + '.', 'P_1 è dove V_{1}G_1 incontra la verticale di P_2.', fine];
 if (met === 'ret') return ['La retta V_{2}P_2 sta su una faccia e arriva alla base in G_2: x = ' + f1(c.G[0]) + ' mm.', 'G_1 sta su un lato della base, sotto G_2, ' + dove + '.', 'P_1 è dove V_{1}G_1 incontra la verticale di P_2.', fine];
 if (met === 'dir') return ['La superficie laterale è verticale: in pianta si riduce al contorno della base.', 'P_1 sta sul contorno, sotto P_2, ' + dove + (d.k === 'cil' ? ': a √(' + f1(d.r) + '² − ' + f1(e) + '²) = ' + f1(w) + ' mm dall\'asse orizzontale.' : '.'), fine];
 if (met === 'fro') return ['Il piano parallelo a π_2 per P taglia la sfera in una circonferenza: di fronte ha il raggio C_{2}P_2, ' + f1(c.r) + ' mm.', 'Da sopra è un segmento a √(' + f1(d.r) + '² − ' + f1(c.r) + '²) = ' + f1(w) + ' mm dal centro, ' + dove + ': P_1 sta lì, sotto P_2.', fine];
 if (q.p) return ['Il piano orizzontale a quota ' + f1(z) + ' mm taglia la piramide in un poligono simile alla base, nel rapporto (' + f1(d.h) + ' − ' + f1(z) + ')/' + f1(d.h) + ' = ' + f1((d.h - z) / d.h) + '.', 'In pianta il poligono è in vera grandezza: P_1 sta sul suo contorno, sotto P_2, ' + dove + '.', fine];
 return ['Il piano orizzontale a quota ' + f1(z) + ' mm taglia ' + (d.k === 'cono' ? 'il cono' : 'la sfera') + ' in una circonferenza di raggio ' + (d.k === 'cono' ? f1(d.r) + ' · (' + f1(d.h) + ' − ' + f1(z) + ')/' + f1(d.h) : '√(' + f1(d.r) + '² − ' + f1(Math.abs(z - d.z0)) + '²)') + ' = ' + f1(q.r) + ' mm.', 'In pianta P_1 sta su quella circonferenza, sotto P_2, ' + dove + ': a √(' + f1(q.r) + '² − ' + f1(e) + '²) = ' + f1(w) + ' mm dall\'asse orizzontale.', fine];
}

/* gli stessi passi quando è data P1, con P in vista dall'alto: qui si cerca la quota */
function spiegaDa1(d, P, met) {
 var z = P[2], ult = ['P_2 sta sulla verticale di P_1, a quota ' + f1(z) + ' mm.', 'P_3 ha la quota di P_2 e la distanza da π_2 letta in pianta: y = ' + f1(P[1]) + ' mm.']; if (met === 'gen' || met === 'ret') return ['In pianta la retta V_{1}P_1 arriva ' + (met === 'gen' ? 'alla circonferenza' : 'a un lato') + ' di base in G_1; G_2 sta sulla linea di terra, sopra G_1.', 'P_2 è dove V_{2}G_2 incontra la verticale di P_1: quota ' + f1(z) + ' mm.', ult[1]];
 var q = piatto(d, z), e = Math.abs(P[0] - d.c[0]), w = Math.abs(P[1] - d.c[1]), inizio = 'P_1 sta a √(' + f1(e) + '² + ' + f1(w) + '²) = ' + f1(q.r) + ' mm dal centro: è il raggio della circonferenza orizzontale che passa per P.';
 return [inizio, 'La circonferenza sta sopra il centro di √(' + f1(d.r) + '² − ' + f1(q.r) + '²) = ' + f1(z - d.z0) + ' mm: di fronte è un segmento a quota ' + f1(z) + ' mm.'].concat(ult);
}
/* e quando è data P3, con P in vista da sinistra */
function spiegaDa3(d, P, met) {
 var z = P[2], y = 'y = ' + f1(P[1]) + ' mm', q = piatto(d, z), ult = 'P_2 ha la quota di P_3, ' + f1(z) + ' mm, e sta sulla verticale di P_1.';
 if (met === 'dir') return ['La superficie laterale è verticale: in pianta si riduce al contorno della base.', 'P_1 sta sul contorno, a ' + y + ' da π_2 come P_3, dalla parte sinistra.', ult];
 if (met === 'cer') return ['Il piano orizzontale a quota ' + f1(z) + ' mm taglia la sfera in una circonferenza di raggio √(' + f1(d.r) + '² − ' + f1(Math.abs(z - d.z0)) + '²) = ' + f1(q.r) + ' mm.', 'In pianta P_1 sta su quella circonferenza, a ' + y + ' da π_2 come P_3, dalla parte sinistra.', ult];
 var G = costruzione(d, P, met).G; return ['La retta V_{3}P_3 arriva alla base in G_3: y = ' + f1(G[1]) + ' mm.', 'G_1 sta ' + (met === 'gen' ? 'sulla circonferenza' : 'su un lato') + ' di base, alla stessa y, dalla parte sinistra; P_1 è sulla retta V_{1}G_1, a ' + y + ' da π_2.', ult];
}

/* ================= esercizio ================= */
/* punto in vista nella proiezione data, lontano dai contorni di quella vista e con le altre proiezioni diverse dall'asse */
function genPunto() {
 for (;;) {
  var k = U.pick(['prisma3', 'prisma6', 'piramide3', 'piramide4', 'cilindro', 'cono', 'cono', 'sfera', 'sfera']), d = CAT[k][1], alto = Math.random() < 0.5 && ['piramide3', 'piramide4', 'cono', 'sfera'].indexOf(k) >= 0, a = 5 * U.rnd(2, 14), b = 5 * U.rnd(1, 13), P, m = 4, viz;
  if (alto) { viz = [[m, 0], [-m, 0], [0, m], [0, -m]].every(function (v) { return T.sopra(d, a + v[0], b + v[1]); }); P = viz && T.sopra(d, a, b); } else { viz = [[m, 0], [-m, 0], [0, m], [0, -m]].every(function (v) { return b + v[1] > 0 && T.fronte(d, -a + v[0], b + v[1]); }); P = viz && T.fronte(d, -a, b); }
  if (P && Math.abs(P[1] - 40) > 3) return { k: k, d: d, P: P, dato: alto ? 1 : 2 };
 }
}
/* come sopra, ma a volte P sta dietro o è dato da sinistra */
function genera() {
 var e = genPunto(), c = Math.random(), Q; if (e.dato === 1 || c < 0.45) return e;
 if (c < 0.75) { Q = gemello(e.d, e.P); if (Math.abs(Q[1] - e.P[1]) > 12) e.P = Q; return e; }
 for (var i = 0; i < 60; i++) { var z = 5 * U.rnd(1, 13), y = 5 * U.rnd(2, 14), p, ok; if (z >= limiti(e.d)[1] - 5 || z <= limiti(e.d)[0] + 4) continue; p = piatto(e.d, z); ok = [y - 4, y, y + 4].every(function (v) { return corda(p, 1, v); }) && corda(p, 1, y)[1] - corda(p, 1, y)[0] > 8; if (ok) { Q = daSinistra(e.d, [y, z], true); if (Math.abs(Q[1] - 40) > 3) { e.P = Q; e.dato = 3; return e; } } } return e;
}
function chiede(e) { return [1, 2, 3].filter(function (i) { return i !== e.dato; }); }
/* perché la proiezione i messa in q è sbagliata */
function diagnosi(e, i, q, toll) {
 var d = e.d, P = e.P, G = gemello(d, P), v = D.pr(P, i), c = corda(piatto(d, P[2]), 1, P[1]), L = [Math.abs(P[0] - c[1]) < Math.abs(P[0] - c[0]) ? c[0] : c[1], P[1], P[2]], dav = P[1] > G[1]; if (D.dist(q, v) <= toll) return '';
 if (e.dato !== 3 && i !== 2 && D.dist(q, D.pr(G, i)) <= toll) return e.dato === 1 ? 'P_' + i + ' è a rovescio: ' + (i === 3 ? 'da sinistra, quello che sta davanti va a destra.' : '') : 'P_' + i + ' è quella di un punto che sta ' + (dav ? 'dietro' : 'davanti') + '.';
 if (e.dato === 3 && D.dist(q, D.pr(L, i)) <= toll) return 'P_' + i + ' è quella di un punto che sta a destra: da sinistra non si vedrebbe.';
 if (i === 3 && Math.abs(q[1] - v[1]) <= toll && Math.abs(q[0] - (2 * (d.c || d.apice || centro({ p: d.base }))[1] - P[1])) <= toll) return 'P_3 è a rovescio: da sinistra, quello che sta davanti va a destra.';
 if (i !== 3 && e.dato !== 3 && Math.abs(q[0] - v[0]) > toll) return 'P_' + i + ' deve stare sulla verticale di P_' + e.dato + '.'; if (i === 3 && e.dato === 2 && Math.abs(q[1] - v[1]) > toll) return 'P_3 deve avere la quota di P_2.'; if (i === 2 && e.dato === 3 && Math.abs(q[1] - v[1]) > toll) return 'P_2 deve avere la quota di P_3.';
 return { 1: 'P_1 è fuori di ' + f1(D.dist(q, v)) + ' mm: controlla la distanza dall\'asse.', 2: 'P_2 è fuori di ' + f1(D.dist(q, v)) + ' mm: controlla la quota.', 3: 'P_3 è fuori di ' + f1(D.dist(q, v)) + ' mm: quota di P_2 e distanza da π_2 di P_1.' }[i];
}

/* ================= disegno sul foglio ================= */
function linee(c, b) { return c.linee.map(function (l) { return [1, 2, 3].map(function (i) { return D.spezzata(l.p.map(function (P) { return D.pr(P, i); }), VERDE, 0.45, l.chiusa); }).join(''); }).join('') + c.punti.map(function (q) { return [1, 2].map(function (i) { var p = D.pr(q[1], i); return D.punto(p, VERDE, 0.7) + (i === 2 || q[0] === 'G' ? D.scritta([p[0] + 1.6, p[1] + (q[0] === 'G' ? (i === 2 ? 1.4 : -4) : 1)], q[0] + '_' + i, VERDE) : ''); }).join(''); }).join(''); }

/* ================= laboratorio ================= */
function mount(el, opts) {
 var K = g.DisBanco, L = g.Lab, st = { k: 'cono', met: 'cer', modo: 'esplora', n: 0, ok: 0, tot: 0, e: null }, d, P, viste, cur = null, tira = 0, attesa = 0, metEl;
 var toll = g.matchMedia && g.matchMedia('(pointer: coarse)').matches ? 3.5 : 2.5, NOMI = Object.keys(CAT).map(function (k) { return [k, CAT[k][0]]; }), IDC = Object.keys(COMPITI);
 D.stile(); var B = K.banco(el, { modi: ['esplora', TU], onModo: modo }), mk = L.menu({ nome: 'Solido', opzioni: [{ gruppo: 'Solidi', opzioni: NOMI }, { gruppo: 'Dalle domande', opzioni: IDC.map(function (i) { return [i, COMPITI[i].nome]; }) }], val: st.k, onch: function (k) { solido(k); upd(); } });
 var metB = h('div', {}), lato = L.scelta({ nome: 'P sta', opzioni: [['1', 'davanti'], ['0', 'dietro']], val: '1', onch: function (v) { if ((v === '1') === (siVede(d, P, 2) === false)) P = gemello(d, P); upd(); } }), vede = h('div', { class: 'nt', style: 'margin:0 0 10px' }), nota = h('div', { class: 'nt' }), passi = h('div', {});
 var cv = h('canvas', {}), spazio = h('div', { class: 'dis-resta' }, [cv]);
 var fo = D.foglio({ box: T.BT, nome: 'Foglio con le tre proiezioni di P', prende: function (p) { return st.modo === TU ? !st.esito : quale(p, 9) > 0; }, giu: function (p) { if (st.modo === TU) return mostra(p); tira = quale(p, 8); }, muovi: function (p, giu) { if (st.modo === TU) return mostra(p); if (tira && giu) return porta(tira, p); fo.el.classList.toggle('dis-presa', !giu && quale(p, 6) > 0); }, su: function (p) { tira = 0; if (st.modo === TU) metti(p); }, via: function () { cur = null; if (st.modo === TU) foglio(); }, mira: { passo: 1, grande: 10, punti: function () { if (st.modo === TU) { var a = D.pr(st.e.P, st.e.dato); return [[a[0], a[1], 'P' + '₁₂₃'.charAt(st.e.dato - 1) + ' data']]; } return [2, 1, 3].map(function (i) { var q = D.pr(P, i); return [q[0], q[1], 'P' + '₁₂₃'.charAt(i - 1)]; }); }, trascina: true } });
 var mira = fo.mira, carta = h('div', {}, [fo.el]), dom = h('div', { class: 'lb-q' }), fig = h('div', { class: 'nt', text: 'Trascina P nel 3D o in una delle tre proiezioni. P′ è l\'altro punto con la stessa P_2.' }), gp = L.gruppo('Come si fa nel compito', [], { chiuso: true }), guidaEl = h('div', {}); gp.appendChild(guidaEl);
 L.passi(guidaEl, ['Guarda che superficie è: se è verticale, in pianta si riduce al contorno e P_1 sta lì.', 'Se no fai passare per P una linea facile da disegnare: una generatrice, una retta per il vertice o una circonferenza orizzontale.', 'Disegna quella linea in pianta e scendi con la verticale da P_2.', 'P_3 viene sempre dalle altre due: quota da P_2, distanza da π_2 da P_1.', 'Decidi se P sta davanti o dietro prima di segnarlo: con la stessa P_2 i punti sono due.']);
 B.sx.appendChild(K.due(spazio, carta, true)); B.sx.appendChild(fig); [dom, mk.el, metB, lato.el, vede, nota, passi, gp].forEach(function (x) { B.dx.appendChild(x); });

 function solido(k) {
  st.k = k; var c = COMPITI[k], M; d = c ? c.d : CAT[k][1]; viste = { 1: S.vista(T.solido(d), 'B'), 2: S.vista(T.solido(d), 'A'), 3: S.vista(T.solido(d), 'C') }; M = metodi(d); st.met = c ? c.met : M.indexOf(st.met) >= 0 ? st.met : M[M.length - 1];
  P = c ? daFronte(d, [-d.c[0] + c.e, c.z], true) : daFronte(d, [-((d.c || centro({ p: d.base }))[0]) + 10, limiti(d)[0] + 0.42 * (limiti(d)[1] - limiti(d)[0])], true); mk.metti(k); nota.textContent = c ? c.nota : ''; nota.style.display = c ? '' : 'none';
  metB.innerHTML = ''; if (M.length > 1) { metEl = L.scelta({ nome: 'Costruzione', opzioni: M.map(function (m) { return [m, METODI[m]]; }), val: st.met, onch: function (v) { st.met = v; upd(); } }); metB.appendChild(metEl.el); }
 }
 function quale(p, m) { var b = 0, k = m; [2, 1, 3].forEach(function (i) { var s = D.dist(p, D.pr(P, i)); if (s < k) { k = s; b = i; } }); return b; }
 function porta(i, p) { P = i === 2 ? daFronte(d, p, siVede(d, P, 2) !== false) : i === 3 ? daSinistra(d, p, siVede(d, P, 3) !== false) : daSopra(d, p, P); presto(); }
 function presto() { if (!attesa) attesa = g.requestAnimationFrame(function () { attesa = 0; if (el.isConnected) upd(true); }); }
 function modo(m) {
  st.modo = m; var tu = m === TU; [mk.el, metB, lato.el, vede, passi, fig].forEach(function (x) { x.style.display = tu ? 'none' : ''; }); nota.style.display = tu || !COMPITI[st.k] ? 'none' : ''; dom.style.display = tu ? '' : 'none'; spazio.classList.toggle('dis-resta', !tu); [[spazio, tu ? 1 : 0], [gp, tu ? 2 : 0], [dom, -1]].forEach(function (q) { q[0].setAttribute('data-tel', q[1]); });
  if (tu) nuovo(); else { solido(COMPITI[st.k] || CAT[st.k] ? st.k : 'cono'); upd(); }
 }

 /* ----- figura nello spazio ----- */
 var tre = null;
 function dati() {
  var e = st.modo === TU ? st.e : null, X = e ? e.P : P, m = T.lato(d), met = e ? metodi(d)[0] : st.met, c = costruzione(d, X, met), o = { solido: T.solido(d), m: m, viste: viste, linee: [], figure: [], punti: [{ P: X, n: 'P', su: [1, 2, 3] }], veli: [] }, G = gemello(d, X);
  c.linee.forEach(function (l) { o.linee.push({ p: l.p, chiusa: l.chiusa, col: CHIARO, w: 2.2 }); [1, 2, 3].forEach(function (i) { o.figure.push({ i: i, p: l.p.map(function (Y) { return D.pr(Y, i); }), chiusa: l.chiusa, col: CHIARO, w: 1.4 }); }); }); c.punti.forEach(function (q) { if (q[0] === 'G') o.punti.push({ P: q[1], n: 'G', col: CHIARO, r: 3 }); });
  if (c.velo === 'z') o.veli.push({ p: [[0, 0, X[2]], [m, 0, X[2]], [m, m, X[2]], [0, m, X[2]]], col: CHIARO, a: 0.14 }); if (c.velo === 'y') o.veli.push({ p: [[0, X[1], 0], [m, X[1], 0], [m, X[1], m], [0, X[1], m]], col: CHIARO, a: 0.14 });
  if (!e && Math.abs(G[1] - X[1]) > 4) o.punti.push({ P: G, n: 'P′', col: '#a9b8de', r: 3 }); return o;
 }
 function maniglie() {
  if (st.modo === TU) return []; var q = piatto(d, P[2]), a, b = radiale(d, [P[0], P[1], P[2] + 1]), u; if (q.c) { a = [-(P[1] - q.c[1]), P[0] - q.c[0], 0]; } else { var k = 0, v = 1e9; q.p.forEach(function (A, i) { var z = S._geo.distSeg(P, A, q.p[(i + 1) % q.p.length]); if (z < v) { v = z; k = i; } }); a = q.p[k]; b = radiale(d, [P[0], P[1], P[2] + 1]); a = [q.p[(k + 1) % q.p.length][0] - a[0], q.p[(k + 1) % q.p.length][1] - a[1], 0]; }
  u = [b[0] - P[0], b[1] - P[1], b[2] - P[2]]; if (V.len(u) < 1e-6) u = [0, 0, 1]; if (V.len(a) < 1e-6) a = [1, 0, 0]; return [{ n: 'Punto P', X: D.mot(P), piano: [V.unit([-a[0], -a[1], 0]), V.unit([-u[0], -u[1], u[2]])], passo: 2, col: '#ffd24a', vai: function (Z) { P = radiale(d, [-Z[0], -Z[1], Z[2]]); presto(); }, dillo: 'x ' + f1(P[0]) + ', y ' + f1(P[1]) + ', z ' + f1(P[2]) + ' mm' }];
 }

 /* ----- foglio ----- */
 function anello(i) { var q = D.pr(P, i); return '<circle cx="' + q[0] + '" cy="' + -q[1] + '" r="2.2" fill="#fff" stroke="' + ROSSO + '" stroke-width="0.7"/>' + D.scritta([q[0] + 2.8, q[1] + (i === 1 ? -4.5 : 2)], 'P_' + i, ROSSO); }
 function foglio() {
  var b = T.BT, tu = st.modo === TU, e = st.e, s = D.sfondo(b) + T.tre(T.solido(d), {}), X = tu ? e.P : P; if (!tu) { fo.disegna(s + linee(costruzione(d, P, st.met), b) + D.richiami(P, VERDE, 0.25) + [1, 2, 3].map(anello).join(''), b); return; }
  if (st.esito || st.aiuto) s += linee(costruzione(d, X, metodi(d)[0]), b); if (st.esito) s += D.richiami(X, VERDE, 0.3); var a = D.pr(X, e.dato); s += D.punto(a, ROSSO, 1.3) + D.scritta([a[0] + 1.9, a[1] + 1.6], 'P_' + e.dato, ROSSO);
  chiede(e).forEach(function (i) { var m = st.m[i], c = st.esito ? (st.esito.v[i] ? VERDE : D.SBAGLIATO) : D.COL[i], v = D.pr(X, i); if (m) s += D.punto(m, c, 1.3) + D.scritta([m[0] + 1.9, m[1] + 1.6], 'P_' + i, c); if (st.esito && st.esito.v[i] === false) s += D.punto(v, VERDE, 1.3) + D.scritta([v[0] - 1.9, v[1] + 1.6], 'P_' + i, VERDE, 4, 'end'); });
  if (cur && !st.esito) s += D.seg([cur[0], b[1]], [cur[0], b[3]], D.COL[1], 0.15) + D.seg([b[0], cur[1]], [b[2], cur[1]], D.COL[1], 0.15) + T.cerchioSvg(cur, 1.5, D.COL[1], 0.4); fo.disegna(s, b);
 }

 /* ----- "Trovalo tu" ----- */
 function mostra(p) { if (st.esito) return; cur = p; foglio(); }
 function nuovo() { st.e = genera(); d = st.e.d; viste = { 1: S.vista(T.solido(d), 'B'), 2: S.vista(T.solido(d), 'A'), 3: S.vista(T.solido(d), 'C') }; st.m = {}; st.sel = chiede(st.e)[0]; st.esito = null; st.aiuto = false; cur = null; upd(); }
 function metti(p) { if (st.esito) return; st.m[st.sel] = p; var r = chiede(st.e).filter(function (i) { return !st.m[i]; }); if (r.length) st.sel = r[0]; cur = null; upd(); }
 function verifica() { var v = {}, ok = true, L0 = []; chiede(st.e).forEach(function (i) { var t = diagnosi(st.e, i, st.m[i], toll); v[i] = !t; if (t) { ok = false; L0.push(t); } }); st.esito = { ok: ok, v: v, perche: L0 }; st.tot++; if (ok) st.ok++; if (opts.onResult) opts.onResult('atlas-b2-puntosup-' + (++st.n), ok); upd(); K.inVista(dom, 60); }
 function domanda() {
  var e = st.e, ch = chiede(e), dove = e.dato === 1 ? 'si vede dall\'alto' : e.dato === 3 ? 'si vede da sinistra' : siVede(d, e.P, 2) ? 'sta davanti: di fronte si vede' : 'sta dietro: di fronte non si vede'; dom.innerHTML = ''; function riga(t, k) { dom.appendChild(h('div', { class: k, text: t })); }
  riga(CAT[e.k][0] + '. P è sulla superficie' + (d.k === 'sfera' ? '' : ' laterale') + ' e ' + dove + '. Data P_' + e.dato + ', metti P_' + ch[0] + ' e P_' + ch[1] + '.', 'lb-t');
  if (!st.esito) {
   dom.appendChild(h('div', { class: 'lb-riga', role: 'group', 'aria-label': 'Proiezione da mettere' }, ch.map(function (i) { return L.pulsante('P_' + i + (st.m[i] ? ' ✓' : ''), function () { st.sel = i; upd(); }, { premuto: st.sel === i, classe: st.sel === i ? 'on' : '' }); })));
   var v = L.pulsante('Verifica', verifica, { classe: 'pri' }); v.disabled = !ch.every(function (i) { return st.m[i]; }); dom.appendChild(h('div', { class: 'lb-riga' }, [v, st.aiuto ? null : L.pulsante('Suggerimento', function () { st.aiuto = true; upd(); })])); if (st.aiuto) riga(spiega(d, e.P, metodi(d)[0], e.dato)[0].replace(/, a [^,]* = [\d,]+ mm dall'asse|: [xy] = [\d,]+ mm/, '') + ' La linea è già in verde sul foglio.', 'nt'); riga('Clicca il foglio: un clic vale entro ' + f1(toll) + ' mm, un altro sposta il punto scelto.', 'nt');
  } else { riga(st.esito.ok ? '✅ Giusto' : '❌ ' + st.esito.perche.join(' '), 'fbk ' + (st.esito.ok ? 'si' : 'no')); var o = h('div', {}); L.passi(o, spiega(d, e.P, metodi(d)[0], e.dato)); dom.appendChild(o); dom.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Altro punto', nuovo, { classe: 'pri' })])); }
  if (st.tot) riga('Giusti: ' + st.ok + ' su ' + st.tot + '.', 'nt');
 }
 function upd(veloce) {
  var tu = st.modo === TU; foglio(); K.copri(spazio, tu && !st.esito ? 'La figura nello spazio si scopre dopo la verifica.' : null); if (!tu || st.esito) { if (tre) tre.aggiorna(veloce); else tre = T.spazio(cv, dati, { nome: 'Il solido con il punto P e la sua costruzione', maniglie: maniglie }); }
  if (tu) return domanda(); lato.metti(siVede(d, P, 2) === false ? '0' : '1'); L.passi(passi, spiega(d, P, st.met)); vede.textContent = 'Si vede: ' + [[2, 'di fronte'], [1, 'dall\'alto'], [3, 'da sinistra']].map(function (q) { var v = siVede(d, P, q[0]); return q[1] + (v === null ? ' di taglio' : v ? ' sì' : ' no'); }).join(', ') + '.';
 }
 solido(COMPITI[opts.dati] ? opts.dati : 'cono'); modo('esplora');
}

g.LabSuperficie = { mount: mount, COMPITI: Object.keys(COMPITI), _core: { COMPITI: COMPITI, piatto: piatto, corda: corda, daFronte: daFronte, daSinistra: daSinistra, daSopra: daSopra, radiale: radiale, siVede: siVede, gemello: gemello, metodi: metodi, costruzione: costruzione, spiega: spiega, genPunto: genPunto, genera: genera, chiede: chiede, diagnosi: diagnosi, limiti: limiti } };
if (typeof module !== 'undefined') module.exports = g.LabSuperficie;
})(typeof window !== 'undefined' ? window : globalThis);
