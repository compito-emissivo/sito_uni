/* Laboratorio "Chi finisce prima" del Blocco 3: coefficienti e masse molari scritti qui a mano, risultati della docente (esercitazione 2, slide 9),
 * reazione fatta avvenire una volta per volta finché manca qualcosa, domande rilette dal loro testo. */
global.window = undefined;
var C = require('../materie/chimica/b3/lab_limitante.js')._core;
var ok = 0, no = 0; function t(c, m) { if (c) ok++; else { no++; if (no < 25) console.log('NO: ' + m); } } function eq(a, b, m) { t(a === b, m + ': ' + a + ' ≠ ' + b); }
function vic(a, b, m, r) { t(Math.abs(a - b) <= (r || 1e-9) * Math.max(Math.abs(b), 1e-12), m + ': ' + a + ' ≠ ' + b); }
var PULITO = /undefined|NaN(?!O)|null|Infinity/;

/* ---------- formule e masse, da capo ---------- */
var GIU = '₀₁₂₃₄₅₆₇₈₉', MASSE = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.990, Mg: 24.305, Al: 26.982, Cl: 35.45, K: 39.098, Ca: 40.078, Fe: 55.845, Cu: 63.546, Ag: 107.87, I: 126.90 };
function piana(f) { return f.replace(/[₀-₉]/g, function (c) { return GIU.indexOf(c); }); }
function conta(f) { f = piana(f).replace(/\(([^()]+)\)(\d+)/g, function (x, d, n) { var s = ''; while (n--) s += d; return s; }); var o = {}, re = /([A-Z][a-z]?)(\d*)/g, k; while ((k = re.exec(f))) o[k[1]] = (o[k[1]] || 0) + (k[2] ? +k[2] : 1); return o; }
function M(f) { var c = conta(f), s = 0, e; for (e in c) s += c[e] * MASSE[e]; return s; }
/* coefficienti scritti a mano: chiave = reagenti senza numeri */
var COEF = { 'H2+O2': [2, 1, 2], 'N2+H2': [1, 3, 2], 'HCl+Ca(OH)2': [2, 1, 1, 2], 'CH4+O2': [1, 2, 1, 2], 'Al+O2': [4, 3, 2], 'Al+Cl2': [2, 3, 2], 'Mg+Fe2O3': [3, 1, 3, 2], 'Cu+AgNO3': [1, 2, 1, 2], 'NH3+NaClO': [2, 1, 1, 1, 1], 'KIO4+KI+HCl': [1, 7, 8, 8, 4, 4], 'AgNO3+NaCl': [1, 1, 1, 1], 'CaCO3': [1, 1, 1] };
function coef(r) { return COEF[r.map(piana).join('+')]; }
/* "2 Al + 3 Cl₂ → 2 AlCl₃" → {r, p, c (come scritti)} */
function leggi(s) { var L = s.split(' → ').map(function (l) { return l.split(' + ').map(function (w) { var m = /^(?:(\d+) )?(.+)$/.exec(w); return [m[1] ? +m[1] : 1, piana(m[2])]; }); }); return { r: L[0].map(function (x) { return x[1]; }), p: L[1].map(function (x) { return x[1]; }), c: L[0].concat(L[1]).map(function (x) { return x[0]; }) }; }
function n(s) { return +s.replace(',', '.'); }

/* ---------- 1. molecole: la reazione avviene davvero, una volta per volta ---------- */
eq(C.VOLTE, 8, 'otto colonne'); var visti = {};
C.MOL.forEach(function (q) {
 t(!visti[q.id], 'id ' + q.id); visti[q.id] = 1; eq(q.c.join(), coef(q.r).join(), q.id + ' coefficienti'); var nr = q.r.length; q.N.forEach(function (x, i) { t(x >= 1 && x <= 8 * q.c[i], q.id + ' sta nelle colonne'); });
 for (var a = 1; a <= 8 * q.c[0]; a++) for (var b = 1; b <= 8 * q.c[1]; b++) {
  var P = C.pacchi(q, [a, b]), R = [a, b], F = q.p.map(function () { return 0; }), volte = 0; while (R.every(function (x, i) { return x >= q.c[i]; })) { R = R.map(function (x, i) { return x - q.c[i]; }); F = F.map(function (x, i) { return x + q.c[nr + i]; }); volte++; }
  eq(P.volte, volte, q.id + ' volte ' + a + ',' + b); eq(P.av.join(), R.join(), q.id + ' avanzi ' + a + ',' + b); eq(P.pr.join(), F.join(), q.id + ' prodotti ' + a + ',' + b);
  eq(P.insieme, a * q.c[1] === b * q.c[0], q.id + ' insieme ' + a + ',' + b); if (!P.insieme) eq(P.lim.join(), a * q.c[1] < b * q.c[0] ? '0' : '1', q.id + ' limitante ' + a + ',' + b);
  if ((a * 7 + b) % 5 === 0) { var T = C.metodoPacchi(q, [a, b]).join(' '); t(!PULITO.test(T), T); if (!P.insieme) t(T.indexOf('quello di <b>' + C.scrivi({ sp: [q.r[P.lim[0]]], r: [q.r[P.lim[0]]], c: [1] }).split(' →')[0] + '</b>') > 0, T); eq(/erano di più/.test(T), !P.insieme && [a, b][P.lim[0]] > [a, b][1 - P.lim[0]], 'erano di più: ' + T); }
 }
});
/* slide 9, p. 12 e 13, quesito 3.16 */
eq(JSON.stringify([C.pacchi(C.mol('s12'), [10, 7]).pr, C.pacchi(C.mol('s12'), [10, 7]).av]), '[[10],[0,2]]', 'slide 9 p. 12'); t(C.pacchi(C.mol('s13a'), [10, 5]).insieme, 'slide 9 p. 13, 0,10 e 0,05 mol: rapporto esatto'); eq(C.pacchi(C.mol('s13b'), [15, 5]).lim.join(), '1', 'slide 9 p. 13, 0,15 e 0,05 mol'); eq(C.pacchi(C.mol('Q3.16'), [3, 6]).pr[0], 4, 'quesito 3.16');

/* ---------- 2. masse dei compiti ---------- */
function rifai(q, m, pur) { var c = coef(q.r), n = q.r.map(function (f, i) { return m[i] * (i ? 1 : pur || 1) / M(f); }), xi = Math.min.apply(null, n.map(function (x, i) { return x / c[i]; })); return { c: c, n: n, xi: xi, av: n.map(function (x, i) { return (x - xi * c[i]) * M(q.r[i]); }), pm: q.p.map(function (f, i) { return xi * c[q.r.length + i] * M(f); }) }; }
C.CASI.forEach(function (q) {
 t(!visti[q.id] || q.id === 'Q3.16', 'id ' + q.id); visti[q.id] = 1; var o = { resa: q.resa, pur: q.pur }, A = C.conto(q, q.m, o), R = rifai(q, q.m, q.pur); eq(q.c.join(), R.c.join(), q.id + ' coefficienti'); vic(A.xi, R.xi, q.id + ' xi', 2e-4); A.pm.forEach(function (x, i) { vic(x, R.pm[i], q.id + ' prodotto ' + i, 3e-4); }); A.am.forEach(function (x, i) { t(Math.abs(x - R.av[i]) < 2e-3 * q.m[i], q.id + ' avanzo ' + i); });
 vic(A.prima, A.dopo, q.id + ' la massa si conserva', 2e-4); var T = C.metodoGrammi(q, q.m, o).join(' '); t(!PULITO.test(T), T);
 /* tutti i conti scritti nei passaggi tornano */
 (T.replace(/<\/?b>/g, '').match(/[\d,]+(?: ?[\/·−] ?[\d,]+)+ = [\d,]+/g) || []).forEach(function (w) { var v = w.split(' = '), x = Function('return ' + v[0].replace(/,/g, '.').replace(/·/g, '*').replace(/−/g, '-'))(), y = n(v[1]), sot = /−/.test(v[0]); t(Math.abs(x - y) <= (sot ? 1.5e-3 * n(v[0].split(' ')[0]) : 1.2e-3 * y), q.id + ' conto "' + w + '" fa ' + x); });
 var E = C.perAvere(q, 10), D = C.conto(q, E); vic(D.teorica, 10, q.id + ' per avere 10 g', 1e-9); t(q.r.length < 2 || D.insieme, q.id + ' senza avanzi');
});
[['P3.2', 'teorica', 97.5, 0.002], ['P3.3', 'teorica', 5.33, 0.002], ['P3.4', 'teorica', 64.5, 0.002], ['g-ag', 'teorica', 0.291, 0.002], ['g-ca', 'teorica', 2600, 0.005], ['Q3.22', 'reale', 3.92, 0.002], ['P3.1', 'teorica', 11.8, 0.003], ['C-12012024-2', 'teorica', 1072, 0.001], ['C-07062024-2', 'teorica', 1119, 0.001]].forEach(function (x) { var q = C.caso(x[0]); vic(C.conto(q, q.m, { resa: q.resa, pur: q.pur })[x[1]], x[2], x[0] + ' risultato noto', x[3]); });
vic(C.conto(C.caso('P3.4'), [19, 125]).am[1], 23.4, 'P3.4: 23,4 g di AgNO₃ (esercitazione 2)', 0.003); eq(C.conto(C.caso('P3.2'), [23, 125, 28]).lim.join(), '2', 'P3.2: limitante HCl'); eq(C.conto(C.caso('C-12012024-2'), [700, 1800]).lim.join(), '0', 'compito 12/01: Mg'); eq(C.conto(C.caso('C-07062024-2'), [750, 1600]).lim.join(), '1', 'compito 07/06: Fe₂O₃');

/* ---------- 3. domande rilette dal testo ---------- */
var seme = 31122026; function rnd() { seme |= 0; seme = seme + 0x6D2B79F5 | 0; var x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }
var posti = {}, quanti = {}, trappole = 0;
for (var i = 0; i < 10500; i++) {
 var tipo = C.TIPI[i % C.TIPI.length], q = C.domanda(rnd, tipo), T = q.testo.replace(/<\/?b>/g, ''), m, e, c, x, V; eq(q.tipo, tipo, 'tipo'); quanti[tipo] = (quanti[tipo] || 0) + 1; t(!PULITO.test(T + q.spiega + JSON.stringify(q.opzioni || '')), tipo + ': ' + T + ' | ' + q.spiega);
 if (q.opzioni) { V = q.opzioni.map(function (o) { return o[0]; }); eq(V.filter(function (v, k) { return V.indexOf(v) === k; }).length, V.length, tipo + ' opzioni ripetute'); t(V.indexOf(q.giusta) >= 0, tipo + ' la giusta c’è'); posti[tipo] = posti[tipo] || {}; posti[tipo][V.indexOf(q.giusta)] = (posti[tipo][V.indexOf(q.giusta)] || 0) + 1; }
 m = /([A-Z0-9][^:.]*? → .*?)(?= \(da bil|\. |\.$|, con)/.exec(T.replace(/^.*? secondo |^Reazione completa |^Reazione |^.*?Avviene fino in fondo /, '')); t(!!m, 'equazione: ' + T); e = leggi(m[1]); c = coef(e.r); t(!!c, 'conosco ' + e.r); var bil = /da bilanciare/.test(T); t(bil ? e.c.every(function (v) { return v === 1; }) && c.some(function (v) { return v > 1; }) : e.c.join() === c.join(), 'equazione scritta giusta: ' + T); var nr = e.r.length;
 var masse = {}; ((/\(M in g\/mol: ([^)]*(?:\([^)]*\)[^)]*)*)\)$/.exec(T) || [])[1] || '').split('; ').forEach(function (w) { if (!w) return; var z = w.split(' '); masse[piana(z[0])] = n(z[1]); vic(n(z[1]), M(z[0]), 'M di ' + z[0], 0.0006); });
 if (tipo === 'molecole') {
  m = /ci sono (\d+) (\S+) e (\d+) (\S+) \(contate/.exec(T); var R = [+m[1], +m[3]], F = e.p.map(function () { return 0; }); eq(piana(m[2]), e.r[0], 'ordine'); while (R[0] >= c[0] && R[1] >= c[1]) { R = R.map(function (v, k) { return v - c[k]; }); F = F.map(function (v, k) { return v + c[nr + k]; }); }
  var leggiR = function (s) { var z = s.split(/, (?:avanzano|avanza|non avanza)/), o = {}; z.forEach(function (w, k) { w.replace(/(\d+) ([A-Z][^\s,]*)/g, function (_, a, b) { o[(k ? 'r' : 'p') + piana(b)] = +a; }); }); return o; }, giusti = {}; e.p.forEach(function (f, k) { giusti['p' + f] = F[k]; }); e.r.forEach(function (f, k) { if (R[k]) giusti['r' + f] = R[k]; });
  var chiave = function (o) { return Object.keys(o).sort().map(function (k) { return k + o[k]; }).join(); }; V = q.opzioni.filter(function (o) { return chiave(leggiR(o[1])) === chiave(giusti); }); eq(V.length, 1, 'una sola giusta: ' + T); if (V[0]) eq(V[0][0], q.giusta, T); t(q.opzioni.length >= 4, 'almeno quattro: ' + T);
 }
 if (tipo === 'aggiungi') { m = /con (\d+) mol di (\S+) e (\d+) mol di (\S+)\. Per/.exec(T); x = [+m[1] / c[0], +m[3] / c[1]]; eq(q.giusta, x[0] === x[1] ? 'insieme' : x[0] < x[1] ? e.r[0] : e.r[1], T); t(x[0] % 1 === 0 && x[1] % 1 === 0, 'moli che si possono disegnare: ' + T); }
 if (tipo === 'limite' || tipo === 'massa' || tipo === 'avanzo') {
  var dd = {}; T.split(' secondo ')[0].replace(/([\d,]+) g di (\S+?)(?=,| e | secondo|$)/g, function (_, a, b) { dd[piana(b)] = n(a); }); eq(Object.keys(dd).length, nr, 'dati: ' + T); var mol = e.r.map(function (f) { return dd[f] / masse[f]; }), v = mol.map(function (z, k) { return z / c[k]; }), xi = Math.min.apply(null, v), k0 = v.indexOf(xi);
  if (tipo === 'limite') { x = Math.max.apply(null, v) / xi - 1 < 0.006 ? 'insieme' : e.r[k0]; eq(q.giusta, x, T); if (x !== 'insieme' && Object.keys(dd).some(function (f) { return dd[f] < dd[x]; })) trappole++; }
  if (tipo === 'massa') { m = /Quanti grammi di (\S+) si ottengono/.exec(T); x = xi * c[nr + e.p.indexOf(piana(m[1]))] * masse[piana(m[1])]; vic(q.numero, x, T, 0.002); }
  if (tipo === 'avanzo') { m = /Quanti grammi di (\S+) restano/.exec(T); var j = e.r.indexOf(piana(m[1])); x = (mol[j] - xi * c[j]) * masse[e.r[j]]; vic(q.numero, x, T, 0.006); t(x > 0.1 * dd[e.r[j]], 'avanzo che si può calcolare: ' + T); }
 }
 if (tipo === 'servono') { m = /Quanti grammi di (\S+) servono per consumare del tutto ([\d,]+) g di (\S+)\?/.exec(T); x = n(m[2]) / masse[piana(m[3])] * c[e.r.indexOf(piana(m[1]))] / c[e.r.indexOf(piana(m[3]))] * masse[piana(m[1])]; vic(q.numero, x, T, 0.002); vic(n(/= <b>([\d,]+) g<\/b>/.exec(q.spiega)[1]), q.numero, 'risultato nella spiegazione: ' + q.spiega, 0.006); }
 if (tipo === 'resa') { m = /Da ([\d,]+) g di (\S+)(?: \((\S+) è in eccesso\))? si ottengono ([\d,]+) g di (\S+) secondo/.exec(T); var a = piana(m[2]), b = piana(m[5]); x = 100 * n(m[4]) / (n(m[1]) / masse[a] * c[nr + e.p.indexOf(b)] / c[e.r.indexOf(a)] * masse[b]); t(Math.abs(+q.giusta - x) < 0.9, T + ' ' + x); q.opzioni.forEach(function (o) { t(o[0] === q.giusta || Math.abs(+o[0] - x) > 5.5, 'troppo vicina: ' + o[0] + ' con ' + x); }); eq(!!m[3], nr > 1, 'eccesso'); }
}
C.TIPI.forEach(function (k) { t(quanti[k] === 1500, k + ' ' + quanti[k]); if (posti[k]) { var s = 0, mx = 0, z; for (z in posti[k]) { s += posti[k][z]; mx = Math.max(mx, posti[k][z]); } t(mx / s < 0.6, k + ': posti della giusta ' + JSON.stringify(posti[k])); } });
t(trappole > 500, 'spesso chi pesa di meno non è il limitante: ' + trappole);
console.log(ok + ' OK, ' + no + ' errori'); if (no) process.exit(1);
