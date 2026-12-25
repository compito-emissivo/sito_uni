/* Disegno tecnico · Blocco 2 · laboratorio "Solidi inclinati: tre posizioni" (LabInclinati), con il metodo delle slide 1, p. 44–46: una vista gira senza
 * deformarsi e si ricopia, l'altra si ricostruisce vertice per vertice con le linee di richiamo.
 *  Esplora            un cursore porta dalla posizione 1 alla 2 e alla 3, sul foglio e nello spazio; i due angoli si cambiano anche trascinando l'asse
 *  "Fai tu"           tre vertici da mettere nella vista che manca, poi gli spigoli nascosti
 *  "Quale pianta?"    data la vista di fronte, la pianta giusta fra quattro
 * Coordinate del motore: X a destra, Y verso il fondo, Z in alto. b = inclinazione della base attorno a un asse perpendicolare a π₂ (il solido pende verso
 * destra), c = rotazione attorno a una verticale, antioraria vista dall'alto. Prove: tests/lab_inclinati_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), F = g.DisFoglio || req('../core/foglio.js'), T = g.DisTagli || req('./tagli.js'), D = g.DisMonge || req('../b1/monge.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var V = S._vec, h = U.h, PI = Math.PI, GR = T.GR, f1 = T.f1, regolare = T.regolare, VERDE = D.GIUSTO, ROSSO = T.ROSSO, NERO = '#1b2233', TU = 'Fai tu', QP = 'Quale pianta?', PIANTA = 'pianta', FRONTE = 'fronte';
/* nome, lati della base (0 = tondo), raggio del cerchio per i vertici, altezza, giro della base in gradi, nome in minuscolo con l'articolo */
var INC = { cubo: ['Cubo', 4, 30 * Math.SQRT2 / 2, 30, 45, 'il cubo'], prisma: ['Prisma esagonale', 6, 18, 42, 30, 'il prisma'], piramide: ['Piramide quadrata', 4, 24, 50, 45, 'la piramide'], cilindro: ['Cilindro', 0, 17, 40, 0, 'il cilindro'], cono: ['Cono', 0, 20, 45, 0, 'il cono'] };
var COMPITI = {
 'b2-Q2.1': { nome: 'Q2.1 · il cubo che si inclina', t: 'cubo', b: 30, c: 0, v: 0.36, nota: 'Il testo non dà l\'angolo: 30° è scelto qui.' },
 'b2-Q2.2': { nome: 'Q2.2 · dalla posizione 2 alla 3', t: 'prisma', b: 30, c: 35, v: 1.36, nota: 'Il testo non dà misure: solido e angoli sono scelti qui.' },
 'b2-Q2.3': { nome: 'Q2.3 · cubo di lato 30, base a 30°', t: 'cubo', b: 30, c: 0, v: 1, nota: 'Lato e angolo del testo.' },
 'b2-P1.7': { nome: 'P1.7 · la tavola a mano 7', t: 'prisma', b: 30, c: 45, v: 2, nota: 'Le misure della tavola a mano.' }
};

/* ================= il solido ================= */
function giro(P, b, c) { var x = P[0] * Math.cos(b) + P[2] * Math.sin(b), z = -P[0] * Math.sin(b) + P[2] * Math.cos(b); return [x * Math.cos(c) - P[1] * Math.sin(c), x * Math.sin(c) + P[1] * Math.cos(c), z]; }
/* vertici nella posizione 1 (base su z = 0, centro nell'origine) con i loro nomi: lettere, oppure 12 punti numerati per circonferenza */
function corpo(t) {
 var q = INC[t], tondo = !q[1], n = q[1] || 12, B = regolare(n, 0, 0, q[2], tondo ? 0 : q[4] * GR), L = 'ABCDEFGHILMN', punta = t === 'piramide' || t === 'cono', P = B.map(function (p) { return [p[0], p[1], 0]; }), N = P.map(function (_, i) { return tondo ? String(i + 1) : L.charAt(i); });
 if (punta) { P.push([0, 0, q[3]]); N.push('V'); } else B.forEach(function (p, i) { P.push([p[0], p[1], q[3]]); N.push(tondo ? (i + 1) + '′' : L.charAt(n + i)); });
 return { P: P, nomi: N, n: n, H: q[3], tondo: tondo, punta: punta, spig: spigoli(n, punta) };
}
/* normali che escono dalle facce, nella posizione 1: [base, facce laterali 0…n−1, faccia di sopra]; la laterale i va dal vertice i al successivo */
function normali(q) { var o = [[0, 0, -1]], i; for (i = 0; i < q.n; i++) { var A = q.P[i], B = q.P[(i + 1) % q.n]; o.push(V.unit(V.cross(V.sub(B, A), V.sub(q.P[q.punta ? q.n : q.n + i], A)))); } o.push([0, 0, 1]); return o; }
/* spigoli: [vertice, vertice, faccia, faccia], con le facce numerate come in normali */
function spigoli(n, punta) { var o = [], i; for (i = 0; i < n; i++) { o.push([i, (i + 1) % n, 0, i + 1]); o.push([i, punta ? n : n + i, (i + n - 1) % n + 1, i + 1]); if (!punta) o.push([n + i, n + (i + 1) % n, n + 1, i + 1]); } return o; }
/* di quanto si alza perché il punto più basso tocchi π₁ */
function alza(t, b) { var q = INC[t]; return q[1] ? -Math.min.apply(null, corpo(t).P.map(function (P) { return giro(P, b, 0)[2]; })) : q[2] * Math.abs(Math.sin(b)); }
/* il solido del motore; al = true: con il centro (a metà dell'asse) sulla verticale dell'origine, se no è il centro della base a starci */
function inclinato(t, b, c, al) {
 var q = INC[t], n = q[1], r = q[2], H = q[3], M = giro([0, 0, H / 2], b, c), o = [al ? -M[0] : 0, al ? -M[1] : 0, alza(t, b)], e3 = giro([0, 0, 1], b, c); if (!n) return t === 'cilindro' ? S.cilindro(o, e3, r, H) : S.cono(o, e3, r, 0, H);
 var A = { o: o, e1: giro([1, 0, 0], b, c), e2: giro([0, 1, 0], b, c), e3: e3 }, pol = regolare(n, 0, 0, r, q[4] * GR); if (t !== 'piramide') return S.prisma(pol, A, 0, H);
 return T.piramide(pol.map(function (p) { return V.add(giro([p[0], p[1], 0], b, c), o); }), V.add(o, V.mul(H, e3)), S.prisma([[-80, -80], [80, -80], [80, 80], [-80, 80]], A, 0, H + 10));
}
/* vertici nello spazio, con il centro del solido sulla verticale dell'origine */
function posa(t, b, c) { var q = corpo(t), M = giro([0, 0, q.H / 2], b, c), z = alza(t, b); return q.P.map(function (P) { var X = giro(P, b, c); return [X[0] - M[0], X[1] - M[1], X[2] + z]; }); }
function quotaCentro(t, b) { return INC[t][3] / 2 * Math.cos(b) + alza(t, b); }
function vistaDi(t, b, c, quale) { return S.vista(inclinato(t, b, c, true), quale === PIANTA ? 'B' : 'A', { senzaAssi: true }); }
function raggio(t) { return Math.hypot(INC[t][2], INC[t][3] / 2); }

/* ================= posti sul foglio =================
 * Tre colonne, fronte sopra LT e pianta sotto: larghe quanto basta a ogni angolo, così girando il solido niente si sposta. Un punto (x, y, z) della posizione
 * k (0, 1, 2) sta in [X[k] + x, z] di fronte e in [X[k] + x, yP + y] in pianta */
function posti(t) { var R = raggio(t), w = Math.max.apply(null, corpo(t).P.map(function (P) { return Math.abs(P[0]); })), x2 = w + 9 + R; return { R: R, w: w, X: [0, x2, x2 + 2 * R + 9], yP: -(R + 7) }; }
function riquadro(t, da, a) { var p = posti(t), k = [p.w, p.R, p.R]; return [p.X[da] - k[da] - 6, p.yP - p.R - 13, p.X[a] + k[a] + 6, 2 * p.R + 6]; }
function sulFoglio(t, b, c, k, quale) { var p = posti(t); return posa(t, b, c).map(function (P) { return quale === PIANTA ? [p.X[k] + P[0], p.yP + P[1]] : [p.X[k] + P[0], P[2]]; }); }
/* v da 0 a 2: fino a 1 si costruisce la posizione 2, poi la 3. gira = quanto è già girata la vista che si ricopia, fatti = vertici già trovati nell'altra */
function fase(v, n) { var k = v > 1 ? 1 : 0, u = Math.max(0, Math.min(1, v - k)), x = Math.min(1, u / 0.3); return { k: k, gira: x * x * (3 - 2 * x), fatti: Math.max(0, Math.min(n, Math.ceil((u - 0.32) / 0.6 * n - 1e-9))), fine: u >= 0.96 }; }

/* linee di una vista già messe al loro posto sul foglio, con i nomi dei vertici alle estremità: [{ a, b, tipo, nome }] */
function linee(t, b, c, k, quale) {
 var p = posti(t), o = [p.X[k], quale === PIANTA ? p.yP : 0], W = sulFoglio(t, b, c, k, quale), N = corpo(t).nomi; function chi(q) { return W.map(function (w, i) { return D.dist(w, q) < 0.05 ? N[i] : ''; }).join(''); }
 return vistaDi(t, b, c, quale).linee.map(function (l) { var a = [l.a[0] + o[0], l.a[1] + o[1]], z = [l.b[0] + o[0], l.b[1] + o[1]]; return { a: a, b: z, tipo: l.tipo, nome: chi(a) + '–' + chi(z) }; });
}
/* spigoli disegnati a tratti in una vista, con due lettere ciascuno: le due facce danno le spalle a chi guarda e una linea continua non li copre del tutto */
function nascosti(t, b, c, quale) {
 var q = corpo(t), W = sulFoglio(t, b, c, 1, quale), L = linee(t, b, c, 1, quale).filter(function (l) { return l.tipo === 'n'; });
 if (q.tondo) return []; var su = normali(q).map(function (n) { var m = giro(n, b, c); return quale === PIANTA ? m[2] > 1e-9 : m[1] < -1e-9; }); // facce rivolte verso chi guarda
 return q.spig.filter(function (e) { if (su[e[2]] || su[e[3]]) return false; var A = W[e[0]], B = W[e[1]], u = [B[0] - A[0], B[1] - A[1]], n = Math.ceil(D.dist(A, B)), k, mm = 0; for (k = 0; k < n; k++) { var f = (k + 0.5) / n, p = [A[0] + u[0] * f, A[1] + u[1] * f]; if (L.some(function (l) { var w = [l.b[0] - l.a[0], l.b[1] - l.a[1]]; return S._geo.distSeg(p, l.a, l.b) < 0.05 && Math.abs(u[0] * w[1] - u[1] * w[0]) < 0.02 * Math.hypot(u[0], u[1]) * Math.hypot(w[0], w[1]); })) mm++; } return mm > 1; }).map(function (e) { return q.nomi[e[0]] + q.nomi[e[1]]; });
}
function elenco(L) { return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1]; }
function chiusura(t, b, c, quale) {
 var q = corpo(t), N = nascosti(t, b, c, quale); if (q.tondo) return 'Unisci i punti: ' + (q.punta ? 'la circonferenza della base diventa' : 'le due circonferenze diventano') + ' un\'ellisse' + (q.punta ? ', e dal vertice partono le due tangenti.' : ' ciascuna, con le due generatrici tangenti.');
 return 'Unisci i vertici come nella posizione 1. ' + (N.length ? (N.length > 1 ? 'Spigoli nascosti: ' : 'Spigolo nascosto: ') + elenco(N) + '.' : 'Nessuno spigolo resta nascosto.');
}
/* che cosa sta succedendo, a parole */
function racconto(t, b, c, v) {
 var q = corpo(t), f = fase(v, q.n + (q.punta ? 1 : q.n)), nome = q.nomi[Math.max(0, f.fatti - 1)], i = f.fatti - 1, o = [], gradi = f1(b / GR) + '°', cosa = q.tondo ? 'Punto ' : 'Vertice ';
 if (v <= 0) return ['Posizione 1: la base sta su π_1. La pianta è la base in vera grandezza.', 'La vista di fronte viene dalle verticali; l\'altezza è ' + f1(q.H) + ' mm.', 'Premi ▶ oppure muovi il cursore per passare alla posizione 2.'];
 if (!f.k) {
  o.push('Posizione 2: la base si inclina di ' + gradi + ' attorno a un asse perpendicolare a π_2. La vista di fronte gira senza deformarsi: la ricopi girata, con il punto più basso su LT.');
  if (f.fatti) o.push(cosa + nome + ': dalla fronte nuova scendi in verticale, dalla pianta della posizione 1 vai in orizzontale, perché la distanza da π_2 non cambia. Dove si incrociano c\'è ' + nome + '_1.'); if (f.fine) o.push(chiusura(t, b, 0, PIANTA)); return o;
 }
 o.push('Posizione 3: il solido ruota di ' + f1(Math.abs(c) / GR) + '° attorno a una verticale' + (c ? ', in senso ' + (c > 0 ? 'antiorario' : 'orario') + ' visto dall\'alto' : '') + '. Ora è la pianta che gira senza deformarsi: la ricopi girata.');
 if (f.fatti) o.push(cosa + nome + ': dalla pianta nuova sali in verticale, dalla fronte della posizione 2 vai in orizzontale, perché la quota non cambia (' + f1(posa(t, b, 0)[i][2]) + ' mm). Dove si incrociano c\'è ' + nome + '_2.'); if (f.fine) o.push(chiusura(t, b, c, FRONTE)); return o;
}
function misure(t, b, c) { var A = vistaDi(t, b, 0, FRONTE).box, B = vistaDi(t, b, c, FRONTE).box; return [['Posizione 2, di fronte', f1(A[2] - A[0]) + ' × ' + f1(A[3]) + ' mm'], ['Posizione 3, di fronte', f1(B[2] - B[0]) + ' × ' + f1(B[3]) + ' mm'], ['Punto più alto', 'quota ' + f1(B[3]) + ' mm']]; }

/* ================= "Quale pianta?" ================= */
function norma(R, f) { // vista spostata nell'origine; f = −1: specchiata
 f = f || 1; var b = R.box, x0 = f > 0 ? b[0] : -b[2], y0 = b[1]; function p(q) { return [f * q[0] - x0, q[1] - y0]; } return { linee: R.linee.map(function (l) { return { a: p(l.a), b: p(l.b), tipo: l.tipo }; }), archi: R.archi.map(function (c) { return { c: p(c.c), r: c.r, a0: f > 0 ? c.a0 : PI - c.a1, a1: f > 0 ? c.a1 : PI - c.a0, intero: c.intero, tipo: c.tipo }; }), curve: R.curve.map(function (c) { return { p: c.p.map(p), tipo: c.tipo }; }), box: [0, 0, b[2] - b[0], b[3] - b[1]] };
}
function firma(R) { return R.linee.map(function (l) { return l.tipo + [l.a, l.b].map(function (p) { return p.map(function (x) { return Math.round(x); }).join(); }).sort().join(';'); }).sort().join('|'); }
function scambia(R) { var o = norma(R), b = []; o.linee.forEach(function (l) { b.push(l.a, l.b); }); var J = T.involucro(b); function bordo(l) { return J.some(function (p, i) { var q = J[(i + 1) % J.length]; return S._geo.distSeg(l.a, p, q) < 0.05 && S._geo.distSeg(l.b, p, q) < 0.05; }); } o.linee.forEach(function (l) { if (!bordo(l)) l.tipo = l.tipo === 'v' ? 'n' : 'v'; }); return o; }
/* fig = quattro piante, la giusta è la prima; per = che cosa non va nelle altre */
function genInclinato() {
 for (;;) {
  var t = U.pick(['cubo', 'prisma', 'piramide']), b = 5 * U.rnd(4, 11) * GR, c = 5 * U.rnd(2, 8) * GR * U.pick([1, -1]), R = S.vista(inclinato(t, b, c), 'B'), F4 = [norma(R)], per = ['']; function B(b1, c1) { return S.vista(inclinato(t, b1, c1), 'B'); }
  [[scambia(R), 'ha le linee nascoste e quelle in vista scambiate'], [norma(R, -1), 'è specchiata: destra e sinistra non corrispondono alla vista di fronte'], [norma(B(PI / 2 - b, c)), 'ha la base inclinata di ' + f1(90 - b / GR) + '° invece che di ' + f1(b / GR) + '°: le larghezze non tornano'], [scambia(B(b, -c)), 'è ruotata dalla parte opposta e ha le linee scambiate'], [norma(B(b, 0)), 'non è ruotata: gli spigoli laterali sono ancora paralleli a π_2']].forEach(function (x) { if (F4.length < 4 && F4.every(function (y) { return firma(y) !== firma(x[0]); })) { F4.push(x[0]); per.push(x[1]); } });
  if (F4.length === 4) return { t: t, b: b, c: c, fig: F4, per: per };
 }
}

/* ================= "Fai tu" ================= */
/* { t, b, c, cosa: vista da costruire, st: tre vertici da mettere }: ben separati da tutti gli altri nella vista chiesta; gli spigoli nascosti non sono mai
 * coperti a metà da una linea continua */
function genera(quale) {
 for (;;) {
  var cosa = quale || U.pick([PIANTA, FRONTE]), t = U.pick(['cubo', 'prisma', 'piramide']), e = { t: t, b: 5 * U.rnd(4, 11) * GR, c: cosa === PIANTA ? 0 : 5 * U.rnd(3, 9) * GR * U.pick([1, -1]), cosa: cosa, k: cosa === PIANTA ? 1 : 2 }, W = sulFoglio(t, e.b, e.c, e.k, cosa), I = W.map(function (_, i) { return i; }).filter(function (i) { return W.every(function (w, j) { return j === i || D.dist(w, W[i]) > 5; }); });
  e.st = U.mescola(I).slice(0, 3); var L = linee(t, e.b, e.c, e.k, cosa), n = L.filter(function (l) { return l.tipo === 'n'; }), q = corpo(t), S2 = q.spig.map(function (z) { return q.nomi[z[0]] + '–' + q.nomi[z[1]]; }); if (e.st.length === 3 && n.length && L.every(function (l) { return /^.+–.+$/.test(l.nome); }) && n.every(function (l) { return S2.indexOf(l.nome) >= 0 || S2.indexOf(l.nome.split('–').reverse().join('–')) >= 0; })) return e;
 }
}
/* che errore è: p = clic, i = vertice chiesto. '' = giusto */
function diagnosi(e, i, p, toll) {
 var W = sulFoglio(e.t, e.b, e.c, e.k, e.cosa), w = W[i], N = corpo(e.t).nomi, s = D.dist(p, w), dx = Math.abs(p[0] - w[0]), dy = Math.abs(p[1] - w[1]), altro = -1, pia = e.cosa === PIANTA; if (s <= toll) return ''; W.forEach(function (q, j) { if (j !== i && D.dist(q, p) <= toll && D.dist(q, w) > toll) altro = j; });
 if (altro >= 0) return 'Lì c\'è ' + N[altro] + ', non ' + N[i] + '.'; if (dx <= toll) return 'La verticale è giusta, ' + (pia ? 'la distanza da π_2' : 'la quota') + ' no: ' + (pia ? 'prendila dalla pianta della posizione 1, in orizzontale.' : 'prendila dalla fronte della posizione 2, in orizzontale.');
 if (dy <= toll) return (pia ? 'La distanza da π_2 è giusta' : 'La quota è giusta') + ', la verticale no: deve partire da ' + N[i] + ' nella ' + (pia ? 'fronte della posizione 2.' : 'pianta della posizione 3.'); return 'Servono due linee: la verticale da ' + N[i] + ' nella ' + (pia ? 'fronte della posizione 2' : 'pianta della posizione 3') + ' e l\'orizzontale da ' + N[i] + ' nella ' + (pia ? 'pianta della posizione 1' : 'fronte della posizione 2') + '.';
}

/* ================= foglio ================= */
function posto(k, quale, t) { var p = posti(t); return [p.X[k], quale === PIANTA ? p.yP : 0]; }
function gruppi(t, W, senza) { // vertici che nella vista cadono nello stesso punto: [{ p, nomi }]
 var N = corpo(t).nomi, o = []; W.forEach(function (w, i) { if (i === senza) return; var u = o.filter(function (x) { return D.dist(x.p, w) < 0.4; })[0]; if (u) u.nomi += N[i]; else o.push({ p: w, nomi: N[i] }); }); return o;
}
/* carta che raccoglie linee, punti e nomi; i nomi si mettono alla fine, dove coprono meno */
function carta(t, box) {
 var s = '<rect x="' + (box[0] - 40) + '" y="' + (-box[3] - 40) + '" width="' + (box[2] - box[0] + 80) + '" height="' + (box[3] - box[1] + 80) + '" fill="#f6f4ec"/>' + D.seg([box[0], 0], [box[2], 0], NERO, 0.5) + D.scritta([box[2] - 6, 1.4], 'LT', '#5a6480', 4), su = '', N = [], G = [], tondo = corpo(t).tondo;
 var o = {
  seg: function (a, b, col, w, tr) { s += D.seg(a, b, col, w, tr); }, sopra: function (x) { su += x; }, segna: function (p, n, col, dim) { N.push({ p: p, t: n, col: col, dim: dim || 4.8 }); G.push([p, p]); },
  vista: function (k, b, c, quale, senza, x) { // vista intera nella colonna k, o centrata in x mentre si sposta; senza = vertice già scritto in rosso
   var p = posto(k, quale, t), dx = (x === undefined ? p[0] : x) - p[0]; s += F.vista(vistaDi(t, b, c, quale), [p[0] + dx, p[1]]); if (tondo) return; linee(t, b, c, k, quale).forEach(function (l) { G.push([[l.a[0] + dx, l.a[1]], [l.b[0] + dx, l.b[1]]]); });
   gruppi(t, sulFoglio(t, b, c, k, quale), senza).forEach(function (u) { N.push({ p: [u.p[0] + dx, u.p[1]], t: u.nomi, col: '#5a6480', dim: 4.4 }); });
  },
  colonne: function (da, a) { var p = posti(t), y = p.yP - p.R - 10, k; for (k = da; k <= a; k++) { su += D.scritta([p.X[k], y], 'posizione ' + (k + 1), NERO, 4.4, 'middle'); G.push([[p.X[k] - 12, y + 1.5], [p.X[k] + 12, y + 1.5]], [[p.X[k] - 12, y + 3], [p.X[k] + 12, y + 3]]); } },
  svg: function () { return s + su + D.etichette(N, G, box); }
 }; return o;
}
function pallino(p, col, r) { return '<circle cx="' + p[0] + '" cy="' + -p[1] + '" r="' + (r || 2.4) + '" fill="#fff" stroke="' + col + '" stroke-width="0.8"/>'; }
/* i due pallini da trascinare: l'asse nella fronte della posizione 2 e nella pianta della 3 */
function pomelli(t, b, c, v) { var p = posti(t), H = p.R + 2.5, o = []; if (v >= 0.3) o.push({ k: 'b', c: [p.X[1], quotaCentro(t, b)], p: [p.X[1] + H * Math.sin(b), quotaCentro(t, b) + H * Math.cos(b)] }); if (v >= 1.3) o.push({ k: 'c', c: [p.X[2], p.yP], p: [p.X[2] + H * Math.cos(c), p.yP + H * Math.sin(c)] }); return o; }
/* il foglio di Esplora */
function costruzione(t, b, c, v) {
 var q = corpo(t), n = q.P.length, f = fase(v, n), p = posti(t), C = carta(t, riquadro(t, 0, 2)), i = f.fatti - 1, vivo = v > 0 && !f.fine && i >= 0, A, B, W;
 var r = vivo ? i : -1;
 C.vista(0, 0, 0, FRONTE); C.vista(0, 0, 0, PIANTA, f.k ? -1 : r); if (v > 0) C.vista(1, f.k ? b : b * f.gira, 0, FRONTE, r, p.X[1] * (f.k ? 1 : f.gira)); if (v >= 1 || (!f.k && f.fine)) C.vista(1, b, 0, PIANTA); if (f.k) C.vista(2, b, c * f.gira, PIANTA, r, p.X[1] + (p.X[2] - p.X[1]) * f.gira); if (f.k && f.fine) C.vista(2, b, c, FRONTE);
 if (v > 0) {
  A = sulFoglio(t, b, f.k ? c : 0, f.k + 1, f.k ? PIANTA : FRONTE); B = f.k ? sulFoglio(t, b, 0, 1, FRONTE) : sulFoglio(t, 0, 0, 0, PIANTA); W = sulFoglio(t, b, f.k ? c : 0, f.k + 1, f.k ? FRONTE : PIANTA);
  W.forEach(function (w, j) { if (j >= f.fatti) return; var ora = vivo && j === i; C.seg(A[j], w, ora ? VERDE : D.RICH, ora ? 0.55 : 0.2); C.seg(B[j], w, ora ? VERDE : D.RICH, ora ? 0.55 : 0.2); if (!f.fine) C.sopra(D.punto(w, ora ? ROSSO : NERO, ora ? 1.3 : 0.8)); if (ora) { C.sopra(D.punto(A[j], ROSSO, 1.1) + D.punto(B[j], ROSSO, 1.1)); [A[j], B[j], w].forEach(function (x) { C.segna(x, q.nomi[j], ROSSO, 5.4); }); } });
 }
 pomelli(t, b, c, v).forEach(function (x) { var u = V.unit([x.p[0] - x.c[0], x.p[1] - x.c[1], 0]), m = INC[t][3] / 2 + 3, z = x.k === 'b' ? -m : 0; C.seg([x.c[0] + z * u[0], x.c[1] + z * u[1]], x.p, '#1c62d1', 0.3, '6 1 0.5 1'); C.sopra(pallino(x.p, '#1c62d1')); C.segna(x.p, f1(Math.abs(x.k === 'b' ? b : c) / GR) + '°', '#1c62d1', 5); });
 C.colonne(0, 2); return C.svg();
}

/* ================= laboratorio ================= */
function mount(el, opts) {
 var K = g.DisBanco, L = g.Lab, P3 = g.DisPezzo3D, st = { t: 'prisma', b: 30, c: 35, v: 1.68, k: '', modo: 'esplora', aiuto: true, n: 0, ok: 0, tot: 0, m: 0, qok: 0, qtot: 0 }, IDC = Object.keys(COMPITI), presa = '', cur = null, attesa = 0, tre = null, chiave = '', pezzo = null;
 D.stile(); var B = K.banco(el, { modi: ['esplora', TU, QP], onModo: modo }), mk = L.menu({ nome: 'Solido', opzioni: [{ gruppo: 'Solidi', opzioni: Object.keys(INC).map(function (k) { return [k, INC[k][0]]; }) }, { gruppo: 'Dalle domande', opzioni: IDC.map(function (i) { return [i, COMPITI[i].nome]; }) }], val: st.t, onch: scegli });
 var cb = L.cursore({ nome: 'Base inclinata di', min: 0, max: 90, passo: 1, val: st.b, unita: '°', testo: f1, onch: function (v) { angoli({ b: v }); } }), cc = L.cursore({ nome: 'Rotazione', min: -90, max: 90, passo: 1, val: st.c, unita: '°', testo: f1, onch: function (v) { angoli({ c: v }); } });
 var nota = h('div', { class: 'nt' }), passi = h('div', {}), tab = h('div', { class: 'kv' }), dom = h('div', { class: 'lb-q' }), cv = h('canvas', {}), vaiA = L.scelta({ nome: 'Vai alla', opzioni: [[0, 'posizione 1'], [1, 'posizione 2'], [2, 'posizione 3']], val: '', riga: true, onch: function (v) { corsa.vai(v / 2); } });
 var corsa = K.corsa('Costruisci', function (v) { st.v = 2 * v; vaiA.metti([0, 1, 2].indexOf(st.v) >= 0 ? st.v : ''); presto(); }, { ms: 14000, indietro: 'Torna indietro' }), spazio = h('div', { class: 'dis-resta' }, [cv, corsa]);
 var mira = { passo: 1, grande: 10, trascina: true, punti: function () {
   if (st.modo === TU && st.passo === 'v') { var e = st.e, i = e.st[st.j], n = corpo(e.t).nomi[i], q = dati(e, i); return [q[0].concat(n + ' nella ' + (e.cosa === PIANTA ? 'fronte della posizione 2' : 'pianta della posizione 3')), q[1].concat(n + ' nella ' + (e.cosa === PIANTA ? 'pianta della posizione 1' : 'fronte della posizione 2'))]; }
   if (st.modo === TU && st.passo === 's') return st.L.map(function (l, i) { return [(l.a[0] + l.b[0]) / 2, (l.a[1] + l.b[1]) / 2, 'spigolo ' + l.nome + (st.tr[i] ? ', a tratti' : ', continuo')]; });
   return st.modo === 'esplora' ? pomelli(st.t, st.b * GR, st.c * GR, st.v).map(function (x) { return x.p.concat(x.k === 'b' ? 'Asse nella fronte, inclinazione ' + f1(st.b) + '°' : 'Asse nella pianta, rotazione ' + f1(st.c) + '°'); }) : [];
  },
  muovi: function (p, dx, dy, grande) { var k = grande ? 10 : 1; if (st.modo !== 'esplora' || !presa) return g.DISEGNI.sposta(p, [dx, dy], 1, k, null); angoli(presa === 'b' ? { b: st.b + (dx || -dy) * k } : { c: st.c + (dy || -dx) * k }); return pomelli(st.t, st.b * GR, st.c * GR, st.v).filter(function (x) { return x.k === presa; })[0].p; },
  dillo: function (p) { return presa === 'b' ? 'base inclinata di ' + f1(st.b) + '°' : presa === 'c' ? 'rotazione ' + f1(st.c) + '°' : dove(p); },
  tasti: function () { return st.modo === TU && st.passo === 's' ? 'P = spigolo successivo · Invio = lo fa continuo o a tratti' : st.modo === TU ? 'P = va sul vertice nelle due viste date · frecce = spostano la mira di 1 mm (Maiusc = 10) · Invio = mette il punto' : 'P = prende l\'asse · frecce = girano il solido di 1° (Maiusc = 10) · Invio = lo lascia'; } };
 var fo = D.foglio({ box: T.BT, nome: 'Foglio con le posizioni del solido', prende: function (p) { return st.modo === TU ? st.passo !== 'fine' : st.modo === 'esplora' && !!vicino(p, 9); }, giu: function (p) { if (st.modo === TU) return mostra(p); if (st.modo === 'esplora') presa = vicino(p, 8); }, muovi: function (p, giu) { if (st.modo === TU) return mostra(p); if (presa && giu) return tira(p); fo.el.classList.toggle('dis-presa', st.modo === 'esplora' && !giu && !!vicino(p, 6)); }, su: function (p) { presa = ''; if (st.modo === TU) clic(p); }, via: function () { cur = null; if (st.modo === TU) foglio(); }, mira: mira }), carte = h('div', {}, [fo.el]);
 var fig = h('div', { class: 'nt', text: 'Trascina il pallino blu, sul foglio o nel 3D, per inclinare e ruotare il solido.' }), gp = L.gruppo('Come si fa nel compito', [h('div', {})], { chiuso: true });
 L.passi(gp.lastChild, ['Posizione 1: pianta e fronte, con una lettera per ogni vertice.', 'Posizione 2: ricopia la fronte girata dell\'angolo dato. Ogni vertice della pianta sta sulla verticale della fronte nuova e sull\'orizzontale della pianta vecchia.', 'Posizione 3: ricopia la pianta girata. Ogni vertice della fronte sta sulla verticale della pianta nuova e sull\'orizzontale della fronte vecchia.', 'Unisci i vertici nello stesso ordine della posizione 1: le lettere servono a questo.', 'Alla fine decidi gli spigoli nascosti: il contorno è sempre in vista; dentro, si vedono gli spigoli che toccano una faccia rivolta verso di te.']);
 B.sx.appendChild(K.due(spazio, carte, true)); B.sx.appendChild(fig); [dom, mk.el, nota, vaiA.el, cb.el, cc.el, passi, tab, gp].forEach(function (x) { B.dx.appendChild(x); });

 function presto() { if (!attesa) attesa = g.requestAnimationFrame(function () { attesa = 0; if (el.isConnected) upd(true); }); }
 function scegli(k) { var c = COMPITI[k]; st.k = c ? k : ''; if (c) { st.t = c.t; st.b = c.b; st.c = c.c; cb.metti(st.b); cc.metti(st.c); nota.textContent = c.nota; corsa.metti(c.v / 2); } else st.t = k; mk.metti(k); nota.style.display = c ? '' : 'none'; upd(); }
 function angoli(q) { if (q.b !== undefined) st.b = Math.max(0, Math.min(90, Math.round(q.b))); if (q.c !== undefined) st.c = Math.max(-90, Math.min(90, Math.round(q.c))); cb.metti(st.b); cc.metti(st.c); if (st.k) { st.k = ''; mk.metti(st.t); nota.style.display = 'none'; } presto(); }
 /* un punto del foglio a parole: colonna, vista, distanza dal suo centro e da LT */
 function dove(p) { if (st.modo === QP) return 'vista di fronte'; var e = st.modo === TU ? st.e : st, X = posti(e.t).X, k = 0; X.forEach(function (x, i) { if (Math.abs(p[0] - x) < Math.abs(p[0] - X[k])) k = i; }); var dx = p[0] - X[k]; return 'posizione ' + (k + 1) + ', ' + (p[1] >= 0 ? 'fronte: quota ' + f1(p[1]) + ' mm, ' : 'pianta: ' + f1(-p[1]) + ' mm sotto LT, ') + f1(Math.abs(dx)) + ' mm a ' + (dx < 0 ? 'sinistra' : 'destra') + ' del centro'; }
 function vicino(p, m) { var k = ''; pomelli(st.t, st.b * GR, st.c * GR, st.v).forEach(function (x) { if (D.dist(p, x.p) < m) { k = x.k; m = D.dist(p, x.p); } }); return k; }
 function tira(p) { var x = pomelli(st.t, st.b * GR, st.c * GR, st.v).filter(function (y) { return y.k === presa; })[0]; if (!x) return; var u = p[0] - x.c[0], w = p[1] - x.c[1]; if (Math.hypot(u, w) < 3) return; angoli(presa === 'b' ? { b: Math.atan2(u, w) / GR } : { c: Math.atan2(w, u) / GR }); }
 function modo(m) {
  st.modo = m; var es = m === 'esplora', tu = m === TU; mira.trascina = es; presa = ''; [mk.el, vaiA.el, cb.el, cc.el, passi, tab, fig, corsa].forEach(function (x) { x.style.display = es ? '' : 'none'; }); nota.style.display = es && st.k ? '' : 'none'; dom.style.display = es ? 'none' : ''; spazio.classList.toggle('dis-resta', es);
  [[spazio, es ? 0 : 1], [gp, es ? 0 : 2], [dom, tu ? -1 : 0]].forEach(function (q) { q[0].setAttribute('data-tel', q[1]); }); if (es) return upd(); corsa.metti(st.v / 2); if (tu) nuovo(); else altra();
 }

 /* ----- figura nello spazio: il solido tra π₁, che è il pavimento, e π₂, che è la parete dietro ----- */
 function scena() { var e = st.modo === TU ? st.e : st.modo === QP ? st.q : null; return e ? { t: e.t, b: e.b, c: e.c, v: e.cosa === PIANTA ? 1 : 2, muta: st.modo === TU && st.passo !== 'fine' ? e.cosa : '', solo: st.modo === TU && st.passo === 'v' ? e.st[st.j] : -1 } : { t: st.t, b: st.b * GR, c: st.c * GR, v: st.v, muta: '', solo: -1 }; }
 function girato(a) { var f = fase(a.v, corpo(a.t).P.length); return { f: f, b: f.k ? a.b : a.b * (a.v > 0 ? f.gira : 0), c: f.k ? a.c * f.gira : 0 }; }
 function ora3() { var a = scena(), r = girato(a), k = [a.t, r.b, r.c].join(); if (k !== chiave) { chiave = k; pezzo = inclinato(a.t, r.b, r.c, true); } return pezzo; }
 function sopra(x, Q, s3, W, H) {
  var a = scena(), r = girato(a), q = corpo(a.t), f = r.f, P = posa(a.t, r.b, r.c), R = raggio(a.t), m = R + 5, l = Q.l, dietro = { 1: l[2] < -0.02, 2: l[1] > 0.02 }, Z = P3.scritte(x, W, H), LUCE = T.LUCE, i = a.solo >= 0 ? a.solo : a.v > 0 && !f.fine ? f.fatti - 1 : -1, tutto = { 1: a.v <= 0 || f.k || f.fine, 2: a.v <= 0 || !f.k || f.fine };
  if (a.muta === PIANTA) tutto[1] = false; if (a.muta === FRONTE) tutto[2] = false; function su(j, p) { return j === 1 ? [p[0], p[1], 0] : [p[0], m, p[2]]; } function filo(A, col, w, tr, chiuso) { var u = A.map(Q); x.beginPath(); u.forEach(function (p, j) { if (j) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); if (chiuso) x.closePath(); x.strokeStyle = col; x.lineWidth = w; x.setLineDash(tr || []); x.stroke(); x.setLineDash([]); } function tondo(p, rr, col) { x.beginPath(); x.arc(p[0], p[1], rr, 0, 2 * PI); x.fillStyle = col; x.fill(); }
  if (i >= 0) { [1, 2].forEach(function (j) { if (dietro[j] && (a.solo < 0 || a.muta !== (j === 1 ? PIANTA : FRONTE))) P3.tratto(x, Q, [P[i], su(j, P[i])], { col: '#7be0a5', w: 1.6 }); }); }
  if (st.modo === 'esplora' && a.v >= 0.3 && (a.v <= 1 || a.v >= 1.3)) { var M = [0, 0, quotaCentro(a.t, r.b)]; P3.tratto(x, Q, [V.mad(M, INC[a.t][3] / 2, giro([0, 0, 1], r.b, r.c)), V.mad(M, R + 2.5, giro([0, 0, 1], r.b, r.c))], { col: '#8fb4ff', w: 1.4 }); }
  if (!q.tondo) q.spig.forEach(function (e) { Z.occupa(Q(P[e[0]]), Q(P[e[1]])); });
  P.forEach(function (X, j) { var u = Q(X), c = Q.vede(X), ora = j === i; if (q.tondo && !ora && !(q.punta && j === q.n)) return; x.globalAlpha = c || ora ? 1 : 0.5; tondo(u, ora ? 4.5 : 2.6, ora ? '#ffd24a' : '#e8ecf8'); x.globalAlpha = 1; Z.occupa(u, null, 2); });
  P.forEach(function (X, j) { var ora = j === i; if (q.tondo && !ora && !(q.punta && j === q.n)) return; Z.metti(q.nomi[j], Q(X), ora ? '#ffd24a' : Q.vede(X) ? '#e8ecf8' : '#93a0c8', { px: ora ? 17 : 14 }); });
  x.globalCompositeOperation = 'destination-over';
  [1, 2].forEach(function (j) {
   if (!dietro[j]) return; if (!tutto[j] && a.muta !== (j === 1 ? PIANTA : FRONTE)) P.forEach(function (X, k) { if (k < f.fatti) tondo(Q(su(j, X)), k === i ? 4 : 2.6, k === i ? '#ffd24a' : LUCE[j]); }); else if (i >= 0 && tutto[j]) tondo(Q(su(j, P[i])), 4, '#ffd24a');
   if (tutto[j]) T.polilinee(vistaDi(a.t, r.b, r.c, j === 1 ? PIANTA : FRONTE)).forEach(function (u) { filo(u.p.map(function (p) { return j === 1 ? [p[0], p[1], 0] : [p[0], m, p[1]]; }), LUCE[j], u.t === 'v' ? 1.6 : 1.1, u.t === 'v' ? null : [4, 3]); });
  }); x.globalCompositeOperation = 'source-over';
  if (dietro[1]) Z.metti('π_1', Q([-m * 0.9, -m * 0.86, 0]), LUCE[1], { px: 15, lontano: 0 }); if (dietro[2]) Z.metti('π_2', Q([-m * 0.9, m, 2 * R * 0.96]), LUCE[2], { px: 15, lontano: 0 });
 }
 function lastre() { var R = raggio(scena().t), m = R + 5; return [[[-m, -m, 0], [m, -m, 0], [m, m, 0], [-m, m, 0]], [[-m, m, 0], [m, m, 0], [m, m, 2 * R + 4], [-m, m, 2 * R + 4]]]; }
 function maniglie() {
  if (st.modo !== 'esplora' || st.v < 0.3 || (st.v > 1 && st.v < 1.3)) return []; var b = st.b * GR, c = st.v > 1 ? st.c * GR : 0, M = [0, 0, quotaCentro(st.t, b)], due = st.v > 1, o = { n: 'Asse del solido', X: V.mad(M, raggio(st.t) + 2.5, giro([0, 0, 1], b, c)), passo: 1, col: '#8fb4ff', dillo: 'base inclinata di ' + f1(st.b) + '°' + (due ? ', rotazione ' + f1(st.c) + '°' : ''), vai: function (X) { var d = V.sub(X, M), p = Math.hypot(d[0], d[1]); if (!due) return angoli({ b: Math.atan2(d[0], d[2]) / GR }); angoli(p > 2 && Math.abs(Math.atan2(d[1], d[0])) <= PI / 2 + 0.2 ? { b: Math.atan2(p, d[2]) / GR, c: Math.atan2(d[1], d[0]) / GR } : { b: Math.atan2(p, d[2]) / GR }); } };
  if (due) o.piano = [giro([1, 0, 0], b, c), giro([0, 1, 0], b, c)]; else o.retta = giro([1, 0, 0], b, 0); return [o];
 }
 function figura(veloce) { if (tre) return tre.solido(ora3(), veloce); tre = P3.gira(cv, ora3(), { az: 0.62, el: 0.42, nome: 'Il solido davanti ai due piani di proiezione', sopra: sopra, maniglie: maniglie, veli: function () { var l = lastre(); return [{ p: l[0], col: [120, 165, 255], a: 0.17 }, { p: l[1], col: [175, 135, 255], a: 0.14 }]; }, cornice: function () { var l = lastre(); return l[0].concat(l[1]); } }); }

 /* ----- foglio ----- */
 function dati(e, i) { return e.cosa === PIANTA ? [sulFoglio(e.t, e.b, 0, 1, FRONTE)[i], sulFoglio(e.t, 0, 0, 0, PIANTA)[i]] : [sulFoglio(e.t, e.b, e.c, 2, PIANTA)[i], sulFoglio(e.t, e.b, 0, 1, FRONTE)[i]]; }
 function foglio() {
  if (st.modo === 'esplora') return fo.disegna(costruzione(st.t, st.b * GR, st.c * GR, st.v), riquadro(st.t, 0, 2));
  if (st.modo === QP) { var R = vistaDi(st.q.t, st.q.b, st.q.c, FRONTE), x = R.box, bx = [x[0] - 14, -8, x[2] + 14, x[3] + 8]; return fo.disegna('<rect x="' + (bx[0] - 60) + '" y="' + (-bx[3] - 60) + '" width="300" height="300" fill="#f6f4ec"/>' + D.seg([bx[0] - 60, 0], [bx[2] + 60, 0], NERO, 0.5) + D.scritta([bx[0] + 1, 1.2], 'LT', '#5a6480', 3.4) + F.vista(R, [0, 0]), bx); }
  var e = st.e, q = corpo(e.t), pia = e.cosa === PIANTA, da = pia ? 0 : 1, a = pia ? 1 : 2, box = riquadro(e.t, da, a), C = carta(e.t, box), W = sulFoglio(e.t, e.b, e.c, e.k, e.cosa), i = st.passo === 'v' ? e.st[st.j] : -1;
  if (pia) { C.vista(0, 0, 0, FRONTE); C.vista(0, 0, 0, PIANTA, i); C.vista(1, e.b, 0, FRONTE, i); } else { C.vista(1, e.b, 0, FRONTE, i); C.vista(1, e.b, 0, PIANTA); C.vista(2, e.b, e.c, PIANTA, i); }
  e.st.forEach(function (n, j) { if (st.passo !== 'v' || j >= st.j) return; dati(e, n).forEach(function (p) { C.seg(p, W[n], D.RICH, 0.25); }); C.sopra(D.punto(W[n], NERO, 1.1)); C.segna(W[n], q.nomi[n], NERO); });
  if (i >= 0) { dati(e, i).forEach(function (p, j) { C.sopra(D.punto(p, ROSSO, 1.3)); C.segna(p, q.nomi[i], ROSSO, 5.4); if (st.aiuto && !j) C.seg(p, [p[0], pia ? box[1] + 8 : box[3] - 2], VERDE, 0.5); }); }
  if (st.passo === 's') { st.L.forEach(function (l, j) { C.seg(l.a, l.b, st.tr[j] ? '#1c62d1' : NERO, st.tr[j] ? 0.6 : 0.5, st.tr[j] ? '3 1.6' : null); if (st.segni && st.segni[j]) C.sopra(D.seg(l.a, l.b, D.SBAGLIATO, 1.1, st.tr[j] ? '3 1.6' : null)); }); if (cur) { var s = tocca(cur); if (s >= 0) C.sopra(D.seg(st.L[s].a, st.L[s].b, D.COL[1], 1.6)); } }
  if (st.passo === 's') W.forEach(function (w, j) { C.segna(w, q.nomi[j], '#5a6480', 4.4); }); if (st.passo === 'fine') { C.vista(e.k, e.b, e.c, e.cosa); } if (cur && st.passo === 'v') C.sopra(T.cerchioSvg(cur, 1.6, D.COL[1], 0.5) + D.punto(cur, D.COL[1], 0.4)); C.colonne(da, a); fo.disegna(C.svg(), box);
 }
 function mostra(p) { if (st.passo === 'fine') return; cur = p; foglio(); }

 /* ----- "Fai tu" ----- */
 var toll = T.toll();
 function tocca(p) { var k = -1, m = toll + 0.5; st.L.forEach(function (l, i) { var s = S._geo.distSeg(p, l.a, l.b); if (s < m) { m = s; k = i; } }); return k; }
 function nuovo() { st.e = genera(); st.passo = 'v'; st.j = 0; st.err = 0; st.qui = 0; st.msg = null; st.tr = {}; st.segni = null; st.L = linee(st.e.t, st.e.b, st.e.c, st.e.k, st.e.cosa); cur = null; upd(); }
 function clic(p) {
  cur = null; var e = st.e, N = corpo(e.t).nomi; if (st.passo === 's') { var s = tocca(p); if (s >= 0) { st.tr[s] = !st.tr[s]; st.segni = null; st.msg = null; g.SITO && g.SITO.annuncia && g.SITO.annuncia('spigolo ' + st.L[s].nome + (st.tr[s] ? ', a tratti' : ', continuo')); } return upd(); } if (st.passo !== 'v') return;
  var i = e.st[st.j], m = diagnosi(e, i, p, toll); if (!m) { st.msg = ['si', '✅ ' + N[i] + ' è al suo posto.']; poi(); } else { st.err++; if (++st.qui >= 2) { st.msg = ['no', '❌ ' + m + ' ' + N[i] + ' lo metto io.']; poi(); } else st.msg = ['no', '❌ ' + m]; } upd();
 }
 function poi() { st.qui = 0; if (++st.j < 3) return; st.passo = 's'; }
 function controlla() {
  var male = st.L.map(function (l, i) { return (l.tipo === 'n') !== !!st.tr[i]; }), n = male.filter(Boolean).length; if (n) { st.err++; if (++st.qui < 2) { st.segni = null; st.msg = ['no', '❌ ' + (n > 1 ? n + ' spigoli sono' : 'Uno spigolo è') + ' da rivedere. Uno spigolo è nascosto quando le due facce che lo formano ' + (st.e.cosa === PIANTA ? 'guardano in basso.' : 'guardano indietro.')]; return upd(); } }
  st.passo = 'fine'; st.msg = n ? ['no', '❌ Ancora ' + (n > 1 ? n + ' spigoli sbagliati' : 'uno spigolo sbagliato') + ': ecco la vista giusta.'] : ['si', '✅ ' + (st.err ? 'Vista completa.' : 'Giusto, senza errori.')]; st.tot++; if (!st.err) st.ok++; if (opts.onResult) opts.onResult('atlas-b2-inclinati-' + (++st.n), !st.err); upd();
 }
 function domanda() {
  var e = st.e, N = corpo(e.t).nomi, pia = e.cosa === PIANTA, chi = INC[e.t][0] + ', base inclinata di ' + f1(e.b / GR) + '°' + (pia ? '. ' : ' e solido ruotato di ' + f1(Math.abs(e.c) / GR) + '° in senso ' + (e.c > 0 ? 'antiorario' : 'orario') + '. '), vista = pia ? 'pianta della posizione 2' : 'vista di fronte della posizione 3'; dom.innerHTML = ''; function riga(t, k) { dom.appendChild(h('div', { class: k, text: t })); }
  riga(chi + (st.passo === 'v' ? 'Costruisci la ' + vista + ': metti il vertice ' + N[e.st[st.j]] + ' (' + (st.j + 1) + ' di 3).' : st.passo === 's' ? 'Gli altri vertici li ho messi io. Clicca gli spigoli nascosti: diventano a tratti.' : 'Ecco la ' + vista + '.'), 'lb-t'); if (st.msg) riga(st.msg[1], 'fbk ' + st.msg[0]);
  if (st.passo === 'v') { var ai = h('input', { type: 'checkbox' }); ai.checked = st.aiuto; ai.onchange = function () { st.aiuto = ai.checked; upd(); }; dom.appendChild(h('label', { class: 'nt', style: 'display:flex;gap:8px;align-items:center' }, [ai, 'Mostra la prima delle due linee e la figura nello spazio'])); riga('In rosso il vertice nelle due viste già fatte. Un clic vale entro ' + f1(toll) + ' mm.', 'nt'); }
  if (st.passo === 's') { dom.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Controlla', controlla, { classe: 'pri' })])); riga('Il contorno è sempre in vista: guarda gli spigoli interni. Un altro clic li fa tornare continui.', 'nt'); }
  if (st.passo === 'fine') { var H = nascosti(e.t, e.b, e.c, e.cosa); riga((H.length > 1 ? 'Nascosti: ' + elenco(H) + '. Stanno' : 'Nascosto: ' + elenco(H) + '. Sta') + ' tra facce rivolte ' + (pia ? 'verso il basso: dall\'alto' : 'all\'indietro: di fronte') + ' le copre il solido.', 'lb-t'); dom.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Altro solido', nuovo, { classe: 'pri' })])); }
  if (st.tot) riga('Senza errori: ' + st.ok + ' su ' + st.tot + '.', 'nt');
 }

 /* ----- "Quale pianta?" ----- */
 function altra() { st.q = genInclinato(); st.o = U.mescola([0, 1, 2, 3]); st.scelta = -1; if (tre) tre.vista(0.62, 0.42); upd(); }
 function scegliPianta(i) { if (st.scelta >= 0) return; st.scelta = i; var ok = st.o[i] === 0; st.qtot++; if (ok) st.qok++; if (opts.onResult) opts.onResult('atlas-b2-incl-' + (++st.m), ok); upd(); }
 function quale() {
  var e = st.q, fatto = st.scelta >= 0, ok = fatto && st.o[st.scelta] === 0, la = Math.max.apply(null, e.fig.map(function (f) { return Math.max(f.box[2], f.box[3]); })) / 2 + 2, giusta = st.o.indexOf(0) + 1, gr = h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px' }); dom.innerHTML = '';
  dom.appendChild(h('div', { class: 'lb-t', text: INC[e.t][0] + ', vista di fronte. Quale pianta le corrisponde?' }));
  st.o.forEach(function (k, i) { var f = e.fig[k], y = f.box, x = y[2] / 2, z = y[3] / 2, seg = !fatto ? '' : k === 0 ? ' ✓ giusta' : i === st.scelta ? ' ✗ la tua' : ''; gr.appendChild(h('button', { type: 'button', class: 'dis-op' + (fatto && k === 0 ? ' si' : fatto && i === st.scelta ? ' no' : ''), 'aria-label': 'Pianta ' + (i + 1) + seg, 'aria-disabled': fatto ? 'true' : 'false', onclick: function () { scegliPianta(i); }, html: F.svg(F.vista(f, [0, 0]), [x - la, z - la, x + la, z + la], 4, 'style="display:block;width:100%;height:auto" aria-hidden="true"') + '<span>' + (i + 1) + seg + '</span>' })); }); dom.appendChild(gr);
  if (fatto) { dom.appendChild(h('div', { class: 'fbk ' + (ok ? 'si' : 'no'), text: ok ? '✅ Giusto' : '❌ La ' + (st.scelta + 1) + ' ' + e.per[st.o[st.scelta]] + '. Quella giusta è la ' + giusta + '.' })); dom.appendChild(h('div', { class: 'nt', text: 'Per controllare: le verticali della fronte danno le larghezze; dall\'alto si vedono gli spigoli delle facce più in alto. Gira il solido nel 3D e guardalo da sopra.' })); dom.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Altro solido', altra, { classe: 'pri' })])); }
  if (st.qtot) dom.appendChild(h('div', { class: 'nt', text: 'Giuste: ' + st.qok + ' su ' + st.qtot + '.' }));
 }
 function upd(veloce) {
  var tu = st.modo === TU, es = st.modo === 'esplora', cop = tu && st.passo === 's' ? 'La figura nello spazio torna dopo il controllo degli spigoli.' : tu && st.passo === 'v' && !st.aiuto ? 'La figura nello spazio torna quando rimetti l\'aiuto.' : st.modo === QP && st.scelta < 0 ? 'La figura nello spazio si scopre dopo la risposta.' : null; foglio(); K.copri(spazio, cop); if (!cop) figura(veloce);
  if (tu) return domanda(); if (!es) return quale(); L.passi(passi, racconto(st.t, st.b * GR, st.c * GR, st.v)); tab.innerHTML = U.kvHtml(misure(st.t, st.b * GR, st.c * GR));
 }
 if (!g.document.getElementById('dis-incl')) { var css = h('style', { id: 'dis-incl' }); css.textContent = '.dis-op{padding:0;border:3px solid transparent;border-radius:10px;background:#f6f4ec;color:#1b2233;cursor:pointer;overflow:hidden;font:600 14px/1.2 system-ui,sans-serif}.dis-op span{display:block;padding:3px 6px 6px}.dis-op:hover{border-color:#6e8bff}.dis-op.si{border-color:#2fbf71}.dis-op.no{border-color:#ff6b6b}.dis-op[aria-disabled=true]{cursor:default}'; g.document.head.appendChild(css); }
 corsa.metti(st.v / 2); scegli(COMPITI[opts.dati] ? opts.dati : st.t); modo('esplora');
}

g.LabInclinati = { mount: mount, COMPITI: Object.keys(COMPITI), _core: { INC: INC, COMPITI: COMPITI, giro: giro, corpo: corpo, alza: alza, inclinato: inclinato, posa: posa, posti: posti, riquadro: riquadro, sulFoglio: sulFoglio, fase: fase, linee: linee, nascosti: nascosti, racconto: racconto, misure: misure, norma: norma, firma: firma, scambia: scambia, genInclinato: genInclinato, genera: genera, diagnosi: diagnosi, vistaDi: vistaDi, costruzione: costruzione, pomelli: pomelli, PIANTA: PIANTA, FRONTE: FRONTE } };
if (typeof module !== 'undefined') module.exports = g.LabInclinati;
})(typeof window !== 'undefined' ? window : globalThis);
