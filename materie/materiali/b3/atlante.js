/* Laboratori del Blocco 3 di Materiali strutturali (cristalli): celle da girare, impilamento, densità, direzioni e piani, addensamento.
 * Test: tests/materiali_b3_test.js. */
(function (g) {
'use strict';
var L = g.MatLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null); if (!L) return;
var w = L.w, K = L.COL, num = L.num, sce = L.sce, caso = L.caso, pick = L.pick, r2 = Math.SQRT2, r3 = Math.sqrt(3), PI = Math.PI;
var VI = K.x0, GR = '#aab4cf';

/* proiezione dopo aver girato di `gi` gradi attorno a z e inclinato lo sguardo */
function proietta(gi, inc) { var a = gi * PI / 180, b = (inc === undefined ? 18 : inc) * PI / 180; return function (p) { var x = p[0] * Math.cos(a) - p[1] * Math.sin(a), y = p[0] * Math.sin(a) + p[1] * Math.cos(a); return [x, p[2] * Math.cos(b) + y * Math.sin(b), -y * Math.cos(b) + p[2] * Math.sin(b)]; }; }   /* terzo numero: più grande = più vicino a chi guarda */
var V8 = []; [0, 1].forEach(function (a) { [0, 1].forEach(function (b) { [0, 1].forEach(function (c) { V8.push([a, b, c]); }); }); });
var SP = []; V8.forEach(function (p, i) { V8.forEach(function (q, j) { if (j > i && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) === 1) SP.push([p, q]); }); });
var F6 = [[0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5]];
var ST = {
 CS: { nome: 'cubica semplice', n: 1, cn: 6, a: 2, at: V8.map(function (v) { return [v, K.f]; }) },
 CCC: { nome: 'cubica a corpo centrato', n: 2, cn: 8, a: 4 / r3, at: V8.map(function (v) { return [v, K.f]; }).concat([[[0.5, 0.5, 0.5], VI]]) },
 CFC: { nome: 'cubica a facce centrate', n: 4, cn: 12, a: 2 * r2, at: V8.map(function (v) { return [v, K.f]; }).concat(F6.map(function (v) { return [v, K.g]; })) },
 EC: { nome: 'esagonale compatta', n: 6, cn: 12 }
};
function prisma() { var A = [], S = [], i, k, a, c = 1.633, P = [[], []]; for (k = 0; k < 2; k++) { for (i = 0; i < 6; i++) { a = PI / 3 * i; P[k].push([Math.cos(a), Math.sin(a), k * c]); A.push([P[k][i], K.f]); } A.push([[0, 0, k * c], K.f]); for (i = 0; i < 6; i++) S.push([P[k][i], P[k][(i + 1) % 6]]); } for (i = 0; i < 6; i++) S.push([P[0][i], P[1][i]]); for (i = 0; i < 3; i++) { a = PI / 6 + 2 * PI / 3 * i; A.push([[Math.cos(a) / r3, Math.sin(a) / r3, c / 2], K.g]); } return { at: A, sp: S }; }
function apf(t) { if (t === 'EC') return 6 * 4 / 3 * PI / (24 * r2); var s = ST[t]; return s.n * 4 / 3 * PI / Math.pow(s.a, 3); }
var tipi = [['CFC', 'CFC (facce centrate)'], ['CCC', 'CCC (corpo centrato)'], ['EC', 'EC (esagonale)'], ['CS', 'cubica semplice']];
var CEL = {
 id: 'cella', title: 'Gira la cella', units: ['m4-1', 'm4-2', 'm4-3'], dati: 'La cella',
 desc: 'Gira ogni struttura e gonfia le sfere finché si toccano. Con le sfere piccole capisci le posizioni, con quelle vere capisci dove c’è contatto.',
 par: [{ id: 't', nome: 'struttura', opz: tipi }, { id: 'gi', nome: 'rotazione (gradi)', min: 0, max: 360, passo: 2, val: 24 }, { id: 'q', nome: 'grandezza sfere (% del vero)', min: 20, max: 100, passo: 5, val: 40 }], scorri: 'gi', scorriTesto: 'Gira',
 figure: [{ titolo: 'cella unitaria', iso: 2, vista: function (p) { return p.t === 'EC' ? [-1.7, 1.7, -0.95, 2.5] : [-1.1, 1.1, -0.65, 1.65]; }, disegna: function (G, p, cop) {
  if (cop) return; var e = p.t === 'EC', z = e ? prisma() : { at: ST[p.t].at, sp: SP }, P = proietta(p.gi), c = function (v) { return P(e ? v : [v[0] - 0.5, v[1] - 0.5, v[2]]); }, R = (e ? 0.5 : 1 / ST[p.t].a) * p.q / 100, ogg = [];
  z.sp.forEach(function (s) { var a = c(s[0]), b = c(s[1]); [0, 1, 2, 3, 4, 5].forEach(function (i) { var u = i / 6, v = (i + 1) / 6, f = function (t) { return [0, 1, 2].map(function (j) { return a[j] + (b[j] - a[j]) * t; }); }, m = f(u), n = f(v); ogg.push({ z: (m[2] + n[2]) / 2, d: function () { G.segmento(m[0], m[1], n[0], n[1], { col: GR, larg: 1.6 }); } }); }); });
  z.at.forEach(function (a) { var v = c(a[0]); ogg.push({ z: v[2], d: function () { L.cerchio(G, v[0], v[1], R, { fill: a[1], col: '#10152a', larg: 1.2 }); } }); });
  ogg.sort(function (a, b) { return a.z - b.z; }).forEach(function (o) { o.d(); }); } }],
 legenda: 'Azzurro: vertici. Giallo: centri di faccia, oppure strato intermedio nella esagonale. Viola: centro del cubo.',
 valori: function (p) { var s = ST[p.t]; return [['struttura', s.nome], ['atomi per cella', String(s.n)], ['numero di coordinazione', String(s.cn)], ['lato', p.t === 'EC' ? 'a = 2R, c = 3,27·R' : 'a = ' + w(s.a, 4) + '·R'], ['fattore di impacchettamento', w(apf(p.t), 3)]]; },
 nota: function (p) { return { CFC: 'Con le sfere al 100% guarda una faccia: il centro tocca i quattro vertici.', CCC: 'I vertici non si toccano fra loro: li tiene lontani l’atomo al centro.', EC: 'I tre atomi gialli stanno nelle buche della base.', CS: 'Quasi metà vuota: per questo i metalli la evitano.' }[p.t]; },
 casi: { 'b3-Q3': { t: 'CCC', q: 100, gi: 45 }, 'b3-Q4': { t: 'CFC', q: 100, gi: 0 }, 'b3-P1': { t: 'CFC', q: 100, gi: 0 }, 'b3-Q6': { t: 'EC', q: 60, gi: 20 } },
 domande: [
  ['latocella', 'Dal raggio al lato', 'm4-2', function () { var t = pick(['CFC', 'CCC']), R = caso(0.12, 0.18, 0.001); return num('Un metallo ' + t + ' ha raggio atomico ' + w(R) + ' nm. Quanto misura il lato della cella, in nm?', ST[t].a * R, t === 'CFC' ? 'a = 2√2·R = 2,828 · ' + w(R) + ' = ' + w(ST[t].a * R) + ' nm.' : 'a = 4R/√3 = 2,309 · ' + w(R) + ' = ' + w(ST[t].a * R) + ' nm.', null, 0.008); }],
  ['raggio', 'Dal lato al raggio', 'm4-2', function () { var t = pick(['CFC', 'CCC']), a = caso(0.28, 0.5, 0.002); return num('Un metallo ' + t + ' ha lato di cella ' + w(a) + ' nm. Quanto vale il raggio atomico, in nm?', a / ST[t].a, (t === 'CFC' ? 'R = √2·a/4' : 'R = √3·a/4') + ' = ' + w(a / ST[t].a) + ' nm.', null, 0.008); }],
  ['conta', 'Conta gli atomi', 'm4-1', function () { var i = pick([0, 1, 2]), f = pick([0, 2, 4, 6]), s = pick([0, 0, 4, 12]); return num('Una cella a forma di cubo ha 8 atomi sui vertici, ' + f + ' al centro delle facce, ' + s + ' a metà degli spigoli e ' + i + ' all’interno. Quanti atomi le appartengono?', 1 + f / 2 + s / 4 + i, '8/8 + ' + f + '/2 + ' + s + '/4 + ' + i + ' = ' + (1 + f / 2 + s / 4 + i) + '.', null, 0.001); }],
  ['strutt', 'Che struttura è?', 'm4-2', function () { var z = pick([['alluminio', 'CFC'], ['rame', 'CFC'], ['nichel', 'CFC'], ['ferro a 20 °C', 'CCC'], ['ferro a 1000 °C', 'CFC'], ['tungsteno', 'CCC'], ['cromo', 'CCC'], ['magnesio', 'EC'], ['zinco', 'EC'], ['titanio a 20 °C', 'EC']]); return sce('Quale struttura cristallina ha questo metallo: ' + z[0] + '?', z[1], ['CFC', 'CCC', 'EC', 'cubica semplice'].filter(function (x) { return x !== z[1]; }), 'CFC: Al, Cu, Ni, Au e ferro sopra 912 °C. CCC: ferro freddo, Cr, W. EC: Mg, Zn, Ti.'); }]]
};

/* ---------- impilamento ---------- */
var PIL = {
 id: 'pile', title: 'Impila gli strati', units: ['m4-3'], dati: 'La pila',
 desc: 'Appoggia uno strato alla volta e guarda dall’alto. Tutto si decide al terzo.',
 par: [{ id: 's', nome: 'sequenza', opz: [['ABC', 'ABCABC'], ['AB', 'ABABAB']] }, { id: 'n', nome: 'strati appoggiati', min: 1, max: 6, passo: 1, val: 3 }], scorri: 'n', scorriTesto: 'Appoggia',
 figure: [{ titolo: 'vista dall’alto', iso: 2, vista: function () { return [-0.7, 6.2, -0.7, 4.6]; }, disegna: function (G, p, cop) { if (cop) return; var k, i, j, c = [K.f, K.g, VI], h = r3 / 2; for (k = 0; k < p.n; k++) { var t = p.s === 'AB' ? k % 2 : k % 3, dx = t / 2, dy = t * h / 3; if (t === 2) { dx = 0; dy = 2 * h / 3; } for (j = 0; j < 5; j++) for (i = 0; i < 6; i++) L.cerchio(G, i + (j % 2) / 2 + dx, j * h + dy, k === p.n - 1 ? 0.42 : 0.5, { fill: c[t], alfa: k === p.n - 1 ? 0.75 : 0.3, col: '#10152a' }); } } },
  { titolo: 'la pila vista di lato', iso: 2, vista: function () { return [-1.3, 6.2, -0.8, 5]; }, disegna: function (G, p, cop) { if (cop) return; for (var k = 0; k < p.n; k++) { var t = p.s === 'AB' ? k % 2 : k % 3; for (var i = 0; i < 6; i++) L.cerchio(G, i + t / 3, k * 0.816, 0.46, { fill: [K.f, K.g, VI][t], col: '#10152a' }); G.testo('ABC'[t], -0.95, k * 0.816 - 0.1, [K.f, K.g, VI][t]); } } }],
 legenda: 'Azzurro A, giallo B, viola C. La vista di lato è uno schema: lo spostamento di ogni strato è disegnato nello stesso verso.',
 valori: function (p) { var s = 'ABC'.slice(0, p.s.length); return [['strati', Array.apply(null, Array(p.n)).map(function (x, i) { return s[i % s.length]; }).join(' ')], ['struttura', p.n < 3 ? 'non si può ancora dire' : p.s === 'AB' ? 'esagonale compatta' : 'CFC'], ['si ripete ogni', p.s.length + ' strati'], ['altezza di uno strato', '0,816 diametri']]; },
 nota: function (p) { return p.n < 3 ? 'Con due strati le due strutture sono identiche.' : p.s === 'AB' ? 'Dall’alto restano canali vuoti: le buche C non si riempiono mai.' : 'Ora anche le buche C sono coperte: dall’alto non si vede più attraverso.'; },
 casi: { 'b3-Q5': { s: 'ABC', n: 3 } },
 domande: [
  ['impila', 'Riconosci la sequenza', 'm4-3', function () { var c = pick(['ABAB', 'BCBC', 'ACAC', 'ABCABC', 'BCABCA', 'CABCAB']), g = c.length === 4 ? 'esagonale compatta' : 'cubica a facce centrate'; return sce('I piani compatti sono impilati nell’ordine ' + c + '. Che struttura è?', g, ['esagonale compatta', 'cubica a facce centrate', 'cubica a corpo centrato'].filter(function (x) { return x !== g; }), 'Se il terzo strato torna sul primo è esagonale, se occupa la terza posizione è CFC.'); }],
  ['altezza', 'Altezza della cella', 'm4-3', function () { var R = caso(0.12, 0.17, 0.001); return num('Una struttura esagonale compatta ideale ha raggio atomico ' + w(R) + ' nm. Quanto vale l’altezza c della cella, in nm?', 1.632993 * 2 * R, 'c = 1,633 · 2R = 1,633 · ' + w(2 * R) + ' = ' + w(1.632993 * 2 * R) + ' nm.', null, 0.008); }]]
};

/* ---------- densità ---------- */
var ME = [['Cu', 'rame', 'CFC', 0.1278, 63.55, 8.96], ['Al', 'alluminio', 'CFC', 0.1431, 26.98, 2.70], ['Ni', 'nichel', 'CFC', 0.1246, 58.69, 8.91], ['Au', 'oro', 'CFC', 0.1442, 197.0, 19.3], ['Pb', 'piombo', 'CFC', 0.1750, 207.2, 11.3], ['Fe', 'ferro α', 'CCC', 0.1241, 55.85, 7.87], ['Cr', 'cromo', 'CCC', 0.1249, 52.0, 7.19], ['W', 'tungsteno', 'CCC', 0.1371, 183.8, 19.3], ['Mg', 'magnesio', 'EC', 0.160, 24.31, 1.74], ['Ti', 'titanio α', 'EC', 0.1445, 47.87, 4.51]];
function met(k) { return ME.filter(function (m) { return m[0] === k; })[0]; }
function vol(t, R) { return t === 'EC' ? 24 * r2 * R * R * R : Math.pow(ST[t].a * R, 3); }
function rho(t, R, M) { return ST[t].n * M / vol(t, R) / 602.2; }
var DEN = {
 id: 'densita', title: 'Dal raggio alla bilancia', units: ['m4-4'], dati: 'La densità',
 desc: 'Scegli un metallo e una struttura. Solo con la struttura giusta la densità calcolata coincide con quella misurata.',
 par: [{ id: 'm', nome: 'metallo', opz: ME.map(function (m) { return [m[0], m[1]]; }) }, { id: 't', nome: 'struttura ipotizzata', opz: tipi }],
 figure: [{ titolo: 'densità in g/cm³', vista: function (p) { var d = met(p.m)[5]; return [-0.3, 5.2, -0.12 * d, 1.45 * d]; }, disegna: function (G, p, cop) { if (cop) return; var m = met(p.m); tipi.forEach(function (t, i) { var r = rho(t[0], m[3], m[4]), si = t[0] === p.t; L.scatola(G, i * 1.25, 0, i * 1.25 + 0.8, r, { fill: si ? K.f : GR, alfa: si ? 0.42 : 0.25, col: si ? K.f : GR }); G.testo(t[0], i * 1.25 + 0.2, 0.05 * m[5], si ? '#ffffff' : GR); }); G.segmento(-0.3, m[5], 5.2, m[5], { col: K.g, tratt: true, larg: 2.5 }); G.testo('misurata', 3.9, m[5] * 1.03, K.g); } }],
 valori: function (p) { var m = met(p.m), V = vol(p.t, m[3]), r = rho(p.t, m[3], m[4]); return [['raggio', w(m[3]) + ' nm'], ['peso atomico', w(m[4]) + ' g/mol'], ['atomi per cella', String(ST[p.t].n)], ['volume della cella', w(V, 3) + ' nm³'], ['densità calcolata', w(r, 3) + ' g/cm³'], ['densità misurata', w(m[5], 3) + ' g/cm³'], ['struttura vera', m[2]]]; },
 nota: function (p) { var m = met(p.m); return m[2] === p.t ? 'I due valori combaciano: la struttura è questa.' : (m[2] === 'EC' || m[2] === 'CFC') && (p.t === 'EC' || p.t === 'CFC') ? 'CFC ed EC danno la stessa densità: sono compatte uguale. Per distinguerle servono i raggi X.' : 'Non combacia: gli atomi non sono messi così.'; },
 casi: { 'b3-P2': { m: 'Cu', t: 'CFC' }, 'b3-P3': { m: 'Cr', t: 'CCC' }, 'b3-P4': { m: 'Mg', t: 'EC' } },
 domande: [
  ['densteo', 'Calcola la densità', 'm4-4', function () { var m = pick(ME); return num('Un metallo ha struttura ' + m[2] + ', raggio atomico ' + w(m[3]) + ' nm e peso atomico ' + w(m[4]) + ' g/mol. Quanto vale la densità teorica, in g/cm³?', rho(m[2], m[3], m[4]), 'Atomi per cella ' + ST[m[2]].n + ', volume ' + w(vol(m[2], m[3])) + ' nm³ = ' + w(vol(m[2], m[3]) * 1e-21) + ' cm³. Risultato ' + w(rho(m[2], m[3], m[4])) + ' g/cm³ (' + m[1] + ').', null, 0.015); }],
  ['quale', 'Quale struttura?', 'm4-4', function () { var t = pick(['CFC', 'CCC']), a = caso(0.3, 0.42, 0.005), M = caso(40, 200, 5), d = ST[t].n * M / Math.pow(a, 3) / 602.2; return sce('Un metallo cubico ha a = ' + w(a) + ' nm, M = ' + M + ' g/mol e densità ' + w(d, 3) + ' g/cm³. La struttura è', t === 'CFC' ? 'CFC, con 4 atomi per cella' : 'CCC, con 2 atomi per cella', [t === 'CFC' ? 'CCC, con 2 atomi per cella' : 'CFC, con 4 atomi per cella', 'cubica semplice, con 1 atomo per cella'], 'n = ρ·V·Nₐ/M = ' + w(d * Math.pow(a, 3) * 602.2 / M, 3) + '.'); }]]
};

/* ---------- direzioni e piani ---------- */
function mcd(a, b) { return b ? mcd(b, a % b) : Math.abs(a); }
function ridotti(v) { var q = mcd(mcd(v[0], v[1]), v[2]) || 1; return v.map(function (x) { return x / q; }); }
function scr(v) { return v.map(function (x) { return x < 0 ? Math.abs(x) + '\u0304' : String(x); }).join(' '); }
/* poligono comune fra il cubo unitario e il piano hx+ky+lz = d (origine spostata se un indice è negativo) */
function taglio(h) { var d = 1, P = [], c, u; h.forEach(function (x) { if (x < 0) d += x; }); SP.forEach(function (s) { var f = function (p) { return h[0] * p[0] + h[1] * p[1] + h[2] * p[2] - d; }, a = f(s[0]), b = f(s[1]), t, q; if (a === b || a * b > 0) return; t = a / (a - b); q = [0, 1, 2].map(function (i) { return s[0][i] + (s[1][i] - s[0][i]) * t; }); if (!P.some(function (z) { return Math.abs(z[0] - q[0]) + Math.abs(z[1] - q[1]) + Math.abs(z[2] - q[2]) < 1e-6; })) P.push(q); }); c = [0, 1, 2].map(function (i) { return P.reduce(function (s, p) { return s + p[i]; }, 0) / P.length; }); u = Math.abs(h[2]) > 0 ? [0, 1] : Math.abs(h[1]) > 0 ? [0, 2] : [1, 2]; return P.sort(function (a, b) { return Math.atan2(a[u[1]] - c[u[1]], a[u[0]] - c[u[0]]) - Math.atan2(b[u[1]] - c[u[1]], b[u[0]] - c[u[0]]); }); }
var ind = [-3, -2, -1, 0, 1, 2, 3];
function cubo(G, P, gi) { SP.forEach(function (s) { var a = P(s[0]), b = P(s[1]); G.segmento(a[0], a[1], b[0], b[1], { col: GR, larg: 1.5 }); }); [['x', [1.32, 0, 0]], ['y', [0, 1.32, 0]], ['z', [0, 0, 1.28]]].forEach(function (q) { var o = P([0, 0, 0]), e = P(q[1]); L.freccia(G, o[0], o[1], e[0], e[1], { col: '#7f8bb0', larg: 1.3 }); G.testo(q[0], e[0], e[1], GR); }); }
function parI() { return ['h', 'k', 'l'].map(function (k) { return { id: k, nome: 'indice ' + k, min: -3, max: 3, passo: 1, val: 1 }; }); }
function centrato(gi) { var P = proietta(gi, 20); return function (v) { return P([v[0] - 0.5, v[1] - 0.5, v[2]]); }; }
var MIL = {
 id: 'miller', title: 'Piani e direzioni nel cubo', units: ['m4-5', 'm4-6'], dati: 'Gli indici',
 desc: 'Scegli tre indici: vedi insieme il piano (hkl) e la direzione [hkl]. Nel cubo sono sempre perpendicolari.',
 par: parI().concat([{ id: 'gi', nome: 'rotazione (gradi)', min: 0, max: 360, passo: 2, val: 250 }]), scorri: 'gi', scorriTesto: 'Gira',
 figure: [{ titolo: 'piano in giallo, direzione in viola', iso: 2, vista: function () { return [-1.2, 1.2, -0.75, 1.65]; }, disegna: function (G, p, cop) { var P = centrato(p.gi), h = [p.h, p.k, p.l]; cubo(G, P); if (cop || !(p.h || p.k || p.l)) return; L.poli(G, taglio(ridotti(h)).map(function (v) { return P(v); }), { fill: K.g, col: K.g, alfa: 0.4 }); var m = Math.max(Math.abs(p.h), Math.abs(p.k), Math.abs(p.l)), o = h.map(function (x) { return x < 0 ? 1 : 0; }), a = P(o), b = P(o.map(function (x, i) { return x + h[i] / m; })); L.freccia(G, a[0], a[1], b[0], b[1], { col: VI, larg: 3 }); } }],
 legenda: 'Con un indice negativo l’origine si sposta nel vertice opposto lungo quell’asse, così piano e freccia restano nella cella.',
 valori: function (p) { var h = [p.h, p.k, p.l], q; if (!(p.h || p.k || p.l)) return [['indici', 'tutti zero: non è un piano']]; q = ridotti(h); return [['indici ridotti', '(' + scr(q) + ') e [' + scr(q) + ']'], ['tagli sugli assi', q.map(function (x) { return x ? (x < 0 ? '−' : '') + (Math.abs(x) === 1 ? '1' : '1/' + Math.abs(x)) : '∞'; }).join(', ')], ['parallelo a', ['x', 'y', 'z'].filter(function (a, i) { return !q[i]; }).join(' e ') || 'nessun asse'], ['famiglia', '{' + q.map(Math.abs).sort(function (a, b) { return b - a; }).join(' ') + '}']]; },
 nota: function (p) { var h = [p.h, p.k, p.l], q = ridotti(h); if (!(p.h || p.k || p.l)) return 'Serve almeno un indice diverso da zero.'; return String(q) !== String(h) ? 'Gli indici avevano un divisore comune: il disegno usa quelli ridotti.' : q.filter(function (x) { return !x; }).length === 2 ? 'Due zeri: è una faccia del cubo.' : 'L’indice più grande in valore assoluto indica l’asse tagliato più vicino all’origine.'; },
 casi: { 'b3-P5': { h: 2, k: 1, l: -2 }, 'b3-P6': { h: 2, k: 0, l: 1 }, 'b3-Q9': { h: 1, k: 1, l: 0 }, 'b3-Q10': { h: 1, k: 1, l: 1 } },
 domande: [
  ['pianotagli', 'Dai tagli agli indici', 'm4-6', function () { var q, t; do { q = [caso(0, 3), caso(0, 3), caso(0, 3)]; } while (mcd(mcd(q[0], q[1]), q[2]) !== 1 || q[0] === q[1] && q[1] === q[2] || Math.max.apply(0, q) < 2); t = q.map(function (x) { return x ? (x === 1 ? '1' : '1/' + x) : '∞'; }); var g = '(' + q.join(' ') + ')', S = [[q[0], q[2], q[1]], [q[1], q[0], q[2]], [q[2], q[1], q[0]], [q[1], q[2], q[0]], [q[2], q[0], q[1]], q.map(function (x) { return x + 1; })].map(function (x) { return '(' + x.join(' ') + ')'; }).filter(function (x, i, A) { return x !== g && A.indexOf(x) === i; }).slice(0, 3); return sce('Un piano taglia x a ' + t[0] + ', y a ' + t[1] + ' e z a ' + t[2] + ' (in lati di cella). Quali sono i suoi indici?', g, S, 'I reciproci dei tagli sono ' + q.join(', ') + '. Da ∞ viene 0.'); }],
  ['dirpunti', 'Da due punti alla direzione', 'm4-5', function () { var F = [0, 0.5, 1], a, b, d, q; do { a = [pick(F), pick(F), pick(F)]; b = [pick(F), pick(F), pick(F)]; d = b.map(function (x, i) { return 2 * (x - a[i]); }); } while (!d.some(function (x) { return x; })); q = ridotti(d); var z = function (x) { return x === 0.5 ? '1/2' : String(x); }, k = function (v) { return '[' + scr(v) + ']'; }, g = k(q), S = [q.map(function (x) { return -x; }), [q[2], q[1], q[0]], q.map(Math.abs), [q[1], q[0], q[2]], [q[0], -q[1], q[2]], [q[0] + 1, q[1], q[2]], [q[0], q[1], q[2] + 1]].map(k).filter(function (x, i, A) { return x !== g && A.indexOf(x) === i && x !== '[0 0 0]'; }).slice(0, 3); return sce('Una direzione va da (' + a.map(z).join(', ') + ') a (' + b.map(z).join(', ') + '). Quali sono i suoi indici?', g, S, 'Punta meno coda: ' + b.map(function (x, i) { return w(x - a[i]); }).join(', ') + '. Ridotta agli interi più piccoli: ' + g + '.'); }],
  ['sta', 'Sta nel piano?', 'm4-6', function () { var h = pick([[1, 1, 1], [1, 1, 0], [1, 0, 0], [2, 1, 1], [1, 1, 2]]), u, s; do { u = [caso(-1, 1), caso(-1, 1), caso(-1, 1)]; } while (!u.some(function (x) { return x; })); s = h[0] * u[0] + h[1] * u[1] + h[2] * u[2]; return sce('Cristallo cubico. La direzione [' + scr(u) + '] sta nel piano (' + h.join(' ') + ')?', s ? 'no' : 'sì', [s ? 'sì' : 'no'], 'h·u + k·v + l·w = ' + w(s) + ': ' + (s ? 'non è zero, quindi esce dal piano.' : 'zero, quindi la direzione giace nel piano.')); }]]
};

/* ---------- addensamento su un piano ---------- */
function rete(t, f) { var a = ST[t].a; return f === '100' ? { b: a, h: a, q: t === 'CFC' ? [[0.5, 0.5]] : [], n: t === 'CFC' ? 2 : 1 } : f === '110' ? { b: a * r2, h: a, q: t === 'CFC' ? [[0.5, 0], [0.5, 1]] : [[0.5, 0.5]], n: 2 } : { b: a * r2, h: a * r2 * r3, q: t === 'CFC' ? [[0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75], [0.5, 0.5]] : [[0.5, 0.5]], n: t === 'CFC' ? 8 : 2 }; }
function dplan(t, f, R) { var q = rete(t, f); return q.n / (q.b * q.h * R * R); }
function dlin(t, u, a) { return { CFC: { 100: 1, 110: 2, 111: 1 }, CCC: { 100: 1, 110: 1, 111: 2 } }[t][u] / (a * Math.sqrt({ 100: 1, 110: 2, 111: 3 }[u])); }
var ADD = {
 id: 'addensamento', title: 'Quanto è pieno un piano', units: ['m4-7'], dati: 'Il piano',
 desc: 'Il rettangolo giallo è il pezzetto di piano da contare. Dentro si vede quali atomi entrano e di quanto.',
 par: [{ id: 't', nome: 'struttura', opz: [['CFC', 'CFC'], ['CCC', 'CCC']] }, { id: 'f', nome: 'piano', opz: [['100', '(100)'], ['110', '(110)'], ['111', '(111)']] }, { id: 'R', nome: 'raggio atomico (nm)', min: 0.12, max: 0.18, passo: 0.001, val: 0.124 }],
 figure: [{ titolo: 'atomi sul piano, visti di fronte', iso: 1, vista: function (p) { var q = rete(p.t, p.f); return [-1.3, q.b + 1.3, -1.3, q.h + 1.3]; }, disegna: function (G, p, cop) { if (cop) return; var q = rete(p.t, p.f), P = [[0, 0]].concat(q.q), i, j, v = {}; for (i = -1; i <= 2; i++) for (j = -1; j <= 2; j++) P.forEach(function (z) { var x = (i + z[0]) * q.b, y = (j + z[1]) * q.h, k = x.toFixed(2) + '/' + y.toFixed(2); if (v[k]) return; v[k] = 1; var d = x > -0.01 && x < q.b + 0.01 && y > -0.01 && y < q.h + 0.01; L.cerchio(G, x, y, 1, { fill: d ? K.f : GR, alfa: d ? 0.7 : 0.18, col: '#10152a' }); }); L.scatola(G, 0, 0, q.b, q.h, { col: K.g }); } }],
 legenda: 'Misure del disegno in raggi atomici.',
 valori: function (p) { var a = ST[p.t].a * p.R; return [['lato della cella', w(a) + ' nm'], ['atomi nel rettangolo', String(rete(p.t, p.f).n)], ['densità planare', w(dplan(p.t, p.f, p.R), 3) + ' nm⁻²'], ['piano coperto', w(100 * PI * p.R * p.R * dplan(p.t, p.f, p.R), 3) + '%'], ['densità lineare [100]', w(dlin(p.t, 100, a), 3) + ' nm⁻¹'], ['densità lineare [110]', w(dlin(p.t, 110, a), 3) + ' nm⁻¹'], ['densità lineare [111]', w(dlin(p.t, 111, a), 3) + ' nm⁻¹']]; },
 nota: function (p) { return p.t === 'CFC' && p.f === '111' ? 'Il massimo possibile, 91%: ogni atomo ne tocca sei. Qui scorre la CFC.' : p.t === 'CCC' && p.f === '110' ? 'Il più pieno della CCC, 83%. Qui scorre il ferro.' : 'Non è il piano più denso di questa struttura. Prova gli altri.'; },
 casi: { 'b3-P9': { t: 'CCC', f: '110', R: 0.124 }, 'ex-21cov-c': { t: 'CCC', f: '100', R: 0.14 }, 'b3-P8': { t: 'CFC', f: '100', R: 0.125 } },
 domande: [
  ['denlin', 'Densità lineare', 'm4-7', function () { var t = pick(['CFC', 'CCC']), u = pick([100, 110, 111]), a = caso(0.28, 0.42, 0.002); return num('Metallo ' + t + ' con lato di cella ' + w(a) + ' nm. Quanto vale la densità lineare nella direzione [' + u + '], in nm⁻¹?', dlin(t, u, a), 'Tratto lungo ' + w(a * Math.sqrt({ 100: 1, 110: 2, 111: 3 }[u])) + ' nm con ' + w(dlin(t, u, 1) * Math.sqrt({ 100: 1, 110: 2, 111: 3 }[u])) + ' atomi: ' + w(dlin(t, u, a)) + ' nm⁻¹.', null, 0.01); }],
  ['denpla', 'Densità planare', 'm4-7', function () { var t = pick(['CFC', 'CCC']), f = pick(['100', '110', '111']), R = caso(0.12, 0.175, 0.001); return num('Metallo ' + t + ' con raggio atomico ' + w(R) + ' nm. Quanto vale la densità planare del piano (' + f + '), in nm⁻²?', dplan(t, f, R), 'Lato ' + w(ST[t].a * R) + ' nm. Nel rettangolo ci sono ' + rete(t, f).n + ' atomi su ' + w(rete(t, f).b * rete(t, f).h * R * R) + ' nm²: ' + w(dplan(t, f, R)) + ' nm⁻².', null, 0.012); }],
  ['compatta', 'La direzione compatta', 'm4-7', function () { var z = pick([['CFC', 'la direzione più densa', '[110]', ['[100]', '[111]']], ['CCC', 'la direzione più densa', '[111]', ['[100]', '[110]']], ['CFC', 'il piano più denso', '(111)', ['(100)', '(110)']], ['CCC', 'il piano più denso', '(110)', ['(100)', '(111)']]]); return sce('In una struttura ' + z[0] + ', qual è ' + z[1] + '?', z[2], z[3], 'CFC: piani {111} e direzioni ⟨110⟩. CCC: piani {110} e direzioni ⟨111⟩.'); }]]
};
L.atlante(3, [CEL, PIL, DEN, MIL, ADD]);
})(typeof window !== 'undefined' ? window : globalThis);
