/* Laboratorio "Combustioni e aria" del Blocco 3: coefficienti scritti a mano, atomi e masse ricontati qui con masse atomiche riscritte,
 * esercizi della slide 9 (p. 50–52), problema 3.11 e compito 08/02/2023, svolgimenti riletti riga per riga, domande rilette dal loro testo. */
global.window = undefined;
var C = require('../materie/chimica/b3/lab_combustione.js')._core, K = global.ChimicaB3;
var ok = 0, no = 0; function t(c, m) { if (c) ok++; else { no++; if (no < 25) console.log('NO: ' + m); } } function eq(a, b, m) { t(a === b, m + ': ' + a + ' ≠ ' + b); }
function vic(a, b, m, r) { t(Math.abs(a - b) <= (r || 1e-9) * Math.max(1e-12, Math.abs(b)), m + ': ' + a + ' ≠ ' + b); }
var GIU = '₀₁₂₃₄₅₆₇₈₉'; function piana(f) { return f.replace(/[₀-₉]/g, function (c) { return GIU.indexOf(c); }); } function nudo(s) { return String(s).replace(/<\/?b>/g, ''); }
function num(s) { return +s.replace(',', '.').replace('−', '-'); }
var PM = { H: 1.008, C: 12.011, N: 14.007, O: 15.999 }; function conta(f) { var o = {}, re = /([A-Z][a-z]?)(\d*)/g, k; f = piana(f); while ((k = re.exec(f))) o[k[1]] = (o[k[1]] || 0) + (k[2] ? +k[2] : 1); return o; } function mm(f) { var c = conta(f), s = 0; for (var e in c) s += c[e] * PM[e]; return s; }
function leggi(s) { return nudo(s).replace(/\.$/, '').split(' → ').map(function (l) { return l.split(' + ').map(function (w) { var m = /^(?:([\d,]+) )?(\S+)$/.exec(w.trim()); return [m[1] ? num(m[1]) : 1, piana(m[2])]; }); }); }
function torna(E) { var o = {}; E.forEach(function (l, i) { l.forEach(function (x) { var c = conta(x[1]); for (var e in c) o[e] = (o[e] || 0) + (i ? -1 : 1) * x[0] * c[e]; }); }); return Object.keys(o).every(function (k) { return Math.abs(o[k]) < 1e-9; }); }
function mcd(a, b) { return b ? mcd(b, a % b) : a; }
var seme = 20261225; function rnd() { seme |= 0; seme = seme + 0x6D2B79F5 | 0; var x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }

/* ---------- 1. coefficienti: tabella scritta a mano (le prime quattro sono nella slide 9, p. 44, 47 e 50) ---------- */
var MANO = { H2: ['2 H₂ + O₂ → 2 H₂O', 0.5], CH4: ['CH₄ + 2 O₂ → CO₂ + 2 H₂O', 2], C3H8: ['C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O', 5], C6H6: ['2 C₆H₆ + 15 O₂ → 12 CO₂ + 6 H₂O', 7.5], C2H6: ['2 C₂H₆ + 7 O₂ → 4 CO₂ + 6 H₂O', 3.5], C4H10: ['2 C₄H₁₀ + 13 O₂ → 8 CO₂ + 10 H₂O', 6.5], C5H12: ['C₅H₁₂ + 8 O₂ → 5 CO₂ + 6 H₂O', 8], C8H18: ['2 C₈H₁₈ + 25 O₂ → 16 CO₂ + 18 H₂O', 12.5], C2H5OH: ['C₂H₅OH + 3 O₂ → 2 CO₂ + 3 H₂O', 3], C: ['C + O₂ → CO₂', 1], C12H22O11: ['C₁₂H₂₂O₁₁ + 12 O₂ → 12 CO₂ + 11 H₂O', 12] };
var NOMI = { idrogeno: 'H2', metano: 'CH4', etano: 'C2H6', propano: 'C3H8', butano: 'C4H10', pentano: 'C5H12', ottano: 'C8H18', benzene: 'C6H6', etanolo: 'C2H5OH', carbonio: 'C', saccarosio: 'C12H22O11' };
eq(C.COMB.length, 11, 'combustibili'); C.COMB.forEach(function (q) {
 var w = MANO[q.f]; eq(NOMI[q.nome], q.f, 'nome'); eq(q.O2, w[1], q.f + ' O₂'); eq(C.equaz(q), w[0], q.f); [1, 2].forEach(function (k) { t(torna(leggi(C.equaz(q, k))), q.f + ' × ' + k); }); var E = leggi(C.equaz(q)); eq(E[0].concat(E[1]).reduce(function (d, x) { return mcd(d, x[0]); }, 0), 1, q.f + ' interi più piccoli'); E[0].concat(E[1]).forEach(function (x) { t(x[0] % 1 === 0, q.f + ' interi'); }); vic(q.M, mm(q.f), q.f + ' massa');
 eq(q.ecc, undefined, 'niente'); t(C.ECC[q.stato] > 0, q.f + ' stato');
 /* a chi va l'ossigeno */
 var a = conta(q.f); [1, 2].forEach(function (nF) { var prima = null; for (var n = 0; n <= Math.ceil(nF * q.O2) + 5; n++) {
  var A = C.assegna(q, nF, n), W = nF * (a.H || 0) / 2; eq(A.C, nF * (a.C || 0), 'C'); eq(A.W, W, 'H₂O'); eq(A.suo, nF * (a.O || 0), 'O della molecola'); vic(2 * A.usati + A.suo, 2 * A.CO2 + A.H2O + (A.CO2 < A.C ? 2 * (A.usati - A.CO2) : 0), q.f + ' atomi di O'); t(A.CO2 === A.C || A.H2O === A.suo, q.f + ' prima i C'); vic(A.avanza + A.usati + 1, n + 1, 'avanza'); eq(A.ok, n === nF * q.O2, q.f + ' ok'); eq(A.manca === 0, A.CO2 === A.C && A.H2O === A.W, q.f + ' completo con ' + n); if (prima) t(A.CO2 >= prima.CO2 && A.H2O >= prima.H2O, 'cresce'); prima = A;
 } });
 var J = C.metodoConta(q).map(nudo), T = J.join(' '); t(!/undefined|NaN|null/.test(T), T); J.forEach(function (r) { if (/→/.test(r)) t(torna(leggi(r.slice(r.indexOf(': ') + 2))), r); }); t(T.indexOf('= ' + String(q.O2).replace('.', ',') + '.') > 0 || q.f === 'C', q.f + ' totale: ' + T); if (q.k > 1) t(T.indexOf(w[0]) > 0, q.f + ' raddoppiata');
});
eq(C.ECC.gas + ' ' + C.ECC.liquido + ' ' + C.ECC.solido, '0.04 0.1 0.15', 'slide 9, p. 46');

/* ---------- 2. bruciatore: atomi, masse e percentuali rifatti ---------- */
for (var i = 0; i < 6000; i++) {
 var q = C.COMB[i % 11], base = ['vol', 'mas', 'puro'][i % 3], m = Math.exp(rnd() * 8), e = i % 5 ? -0.95 + 2 * rnd() : 0, A = C.brucia(q, m, e, base), E = A.entra, U = A.esce, F = { f: q.f, O2: 'O2', N2: 'N2', CO2: 'CO2', H2O: 'H2O' }, n = m / mm(q.f), L = q.f + ' ' + base + ' ' + e; vic(A.n, n, L);
 ['C', 'H', 'O', 'N'].forEach(function (x) { var a = 0, b = 0; C.GAS.forEach(function (k) { var c = conta(F[k])[x] || 0; a += c * E.n[k]; b += c * U.n[k]; }); t(Math.abs(a - b) < 1e-9 * (a + 1e-9) + 1e-12, L + ' atomi di ' + x + ' ' + a + ' ' + b); }); vic(A.totE.g, A.totU.g, L + ' massa'); C.GAS.forEach(function (k) { vic(E.g[k] + 1, E.n[k] * mm(F[k]) + 1, L + ' g ' + k); vic(U.g[k] + 1, U.n[k] * mm(F[k]) + 1, L + ' g ' + k); t(U.n[k] >= 0, L + ' mai negativi'); });
 if (base === 'vol') vic(E.n.O2 / (E.n.O2 + E.n.N2), 0.21, L + ' 21%'); if (base === 'mas') vic(E.g.O2 / (E.g.O2 + E.g.N2), 0.232, L + ' 23,2%'); if (base === 'puro') eq(E.n.N2, 0, L); vic(E.n.O2, n * MANO[q.f][1] * (1 + e), L + ' O₂ che entra'); eq(U.n.N2, E.n.N2, L + ' azoto'); t(e > 1e-9 ? U.n.O2 > 0 && U.n.f === 0 : e < -1e-9 ? U.n.O2 === 0 && U.n.f > 0 : U.n.O2 === 0 && U.n.f === 0, L + ' che cosa resta'); vic(C.GAS.reduce(function (s, k) { return s + A.fumi[k]; }, 0), 1, L + ' fumi'); vic(A.arso, Math.min(1, 1 + e), L); vic(1 + C.eccesso(q, m, A.ariaG, base), 1 + e, L + ' eccesso'); vic(A.serveOg, n * MANO[q.f][1] * mm('O2'), L); vic(A.ariaG / (1 + e), A.serveAg, L);
}
/* problema 3.11: rifatto qui e confrontato con lo svolgimento del blocco */
var P = C.brucia(C.comb('C8H18'), 100, 0, 'mas'), nO = 100 / 114.232, Z = {}; K.risolvi('P3.11').ris.forEach(function (r) { Z[r.id] = r.v; }); vic(P.serveOg, nO * 12.5 * 31.998, 'O₂', 1e-4); vic(P.serveAg, nO * 12.5 * 31.998 / 0.232, 'aria', 1e-4); vic(P.esce.g.CO2, nO * 8 * 44.009, 'CO₂', 1e-4); vic(P.esce.g.H2O, nO * 9 * 18.015, 'H₂O', 1e-4); vic(P.serveOg, Z.b1, 'come il compito'); vic(P.serveAg, Z.b2, 'come il compito'); vic(P.esce.g.CO2, Z.b3, 'come il compito'); vic(P.esce.g.H2O, Z.b4, 'come il compito');
/* slide 9, p. 52: 0,48 kg di metano, aria al 21% in volume, risultato 6,9 m³ (viene a 20 °C e 1 atm); esercizio 4 con il 4% in più */
var V3 = C.litri(C.brucia(C.comb('CH4'), 480, 0, 'vol').aria) / 1000, V4 = C.litri(C.brucia(C.comb('CH4'), 480, 0.04, 'vol').aria) / 1000; vic(V3, 480 / 16.043 * 2 / 0.21 * 0.082057 * 293.15 / 1000, 'es. 3', 1e-4); vic(V3, 6.9, 'es. 3, slide', 0.01); vic(V4 / V3, 1.04, 'es. 4');
C.CASI.forEach(function (c) { t(!!C.comb(c.f) && c.m > 0 && C.ARIA[c.base], c.id); });

/* ogni «a · b = c» e «a / b = c» scritto negli svolgimenti deve tornare */
function conti(s, dove) { (s.match(/[\d,]+(?: [·\/] [\d,]+)+ = [\d,]+/g) || []).forEach(function (w) { var z = w.split(' = '), v = z[0].split(' ').reduce(function (r, y, j, B) { return j % 2 ? r : !j ? num(y) : B[j - 1] === '·' ? r * num(y) : r / num(y); }, 0); t(Math.abs(v / num(z[1]) - 1) < 0.011, dove + ' conto ' + w); }); }
function lingua(s, dove) { t(!/undefined|NaN|null/.test(s), dove + ': ' + s); t(!/\b(il|del) (8\d?|11|1)(,\d+)?%/.test(s), dove + ' articolo: ' + s); }
for (i = 0; i < 1500; i++) {
 q = C.COMB[i % 11]; base = ['vol', 'mas', 'puro'][i % 3]; m = Math.round(5 + rnd() * 900); e = i % 4 ? Math.round((-0.6 + 1.6 * rnd()) * 100) / 100 : 0; if (Math.abs(e) < 0.005) e = 0; A = C.brucia(q, m, e, base); var J = C.metodoAria(q, m, e, base).map(nudo), s = J.join(' '), r; conti(s, 'metodoAria'); lingua(s, 'metodoAria'); t(torna(leggi(J[0].slice(11))), J[0]);
 r = / e ([\d,]+)(?: \+ ([\d,]+) = ([\d,]+))? g\./.exec(J[J.length - 1]); t(!!r, J[J.length - 1]); vic(num(r[3] || r[1]), m * A.arso + A.serveOg * A.arso, 'conservazione', 0.002); r = /massa: ([\d,]+) \+ ([\d,]+) = ([\d,]+) g/.exec(J[J.length - 1]); vic(num(r[1]) + num(r[2]), num(r[3]), 'somma', 0.002); if (base === 'vol') { r = /<b>([\d,]+) (m³|L)<\/b>/.exec(C.metodoAria(q, m, e, base, 25)[3]); vic(num(r[1]) * (r[2] === 'L' ? 1 : 1000), A.serveA * 0.082057 * 298.15, 'volume a 25 °C', 0.006); }
}

/* ---------- 3. miscele ---------- */
var x1 = C.xDa('CH4', 'C2H6', 0.645); vic(x1, (2 - 3 * 0.645) / (1 - 0.645), 'compito 08/02/2023'); vic(x1, K.risolvi('C-08022023-1').ris[0].v, 'come il blocco'); t(Math.abs(x1 - 0.183) < 0.0005, 'x(CH₄) = 0,183');
var es2 = C.mix('es2'), xp = C.xDa('C5H12', 'C8H18', es2.r); vic(xp, 0.7, 'slide 9, es. 2: 1,4 mmol di pentano e 0,6 di ottano'); vic(1.4 * 72 + 0.6 * 114, es2.mg[2], 'massa della miscela'); vic(44 * (1.4 * 5 + 0.6 * 8), es2.mg[0], 'CO₂'); vic(18 * (1.4 * 6 + 0.6 * 9), es2.mg[1], 'H₂O'); vic(100 * xp * 72 / (xp * 72 + (1 - xp) * 114), 59.6, '59,6% di pentano', 0.001); eq(C.M12('C5H12') + ' ' + C.M12('C8H18'), '72 114', 'masse intere');
C.MIX.forEach(function (c) { for (var i = 0; i <= 200; i++) { var x = i / 200, R = C.miscela(c.a, c.b, x), a = conta(c.a), b = conta(c.b), n = [0, 0]; n[0] = x * (a.C || 0) + (1 - x) * (b.C || 0); n[1] = (x * a.H + (1 - x) * b.H) / 2; vic(R.CO2 + 1, n[0] + 1, c.id); vic(R.H2O, n[1], c.id); if (n[0] > 0) vic(C.xDa(c.a, c.b, R.r) + 1, x + 1, c.id + ' ritorno', 1e-7); vic(R.C[0] + R.C[1] + 1, R.CO2 + 1, 'parti'); vic(R.W[0] + R.W[1], R.H2O, 'parti'); vic(R.O2, R.CO2 + R.H2O / 2, c.id + ' O₂'); vic(R.xm + 1, x * mm(c.a) / (x * mm(c.a) + (1 - x) * mm(c.b)) + 1, c.id + ' in massa'); }
 var r = c.r || +C.miscela(c.a, c.b, 0.37).r.toFixed(4), T = C.metodoMix(c, r).map(nudo).join(' '); lingua(T, c.id); conti(T.replace(/([\d,]+)\/([\d,]+) = /g, '$1 / $2 = '), c.id); /* le due espressioni lineari danno proprio quel rapporto nella x trovata */
 var w = /\(([^()]+)\) \/ \(([^()]+)\) = ([\d,]+)\./.exec(T), xx = num(/x\([^)]+\) = ([\d,]+) e/.exec(T)[1]), val = function (s) { return new Function('x', 'return ' + s.replace(/,/g, '.').replace(/−/g, '-').replace(/(\d)x/g, '$1*x'))(xx); }; vic(val(w[1]) / val(w[2]), num(w[3]), c.id + ' rapporto riletto', 0.002);
 var z = /tra ([\d,]+) \(solo [^)]+\) e ([\d,]+)/.exec(T); t(num(z[1]) <= r && r <= num(z[2]), c.id + ' estremi'); });

/* ---------- 4. domande rilette dal testo ---------- */
function per(f) { return MANO[f][1]; } function lava(s) { return piana(nudo(s)); }
var visti = {}, primo = {};
for (i = 0; i < 16500; i++) {
 var tipo = C.TIPI[i % C.TIPI.length], D = C.domanda(rnd, tipo), T = nudo(D.testo), sp = [].concat(D.spiega).map(nudo).join(' '), M1, f, x; visti[tipo] = (visti[tipo] || 0) + 1; eq(D.tipo, tipo, 'tipo'); lingua(T + ' | ' + sp, tipo); conti(sp, tipo); t(['conta', 'aria', 'miscela'].indexOf(D.e) >= 0, 'esperimento');
 if (D.opzioni) { var V = D.opzioni.map(function (o) { return o[0]; }), S = D.opzioni.map(function (o) { return o[1]; }), g1 = V.indexOf(D.giusta); t(g1 >= 0 && V.length === 4, tipo + ' opzioni'); eq(S.filter(function (v, j) { return S.indexOf(v) === j; }).length, 4, tipo + ' ripetute: ' + S.join('|')); primo[tipo] = primo[tipo] || [0, 0, 0, 0]; primo[tipo][g1]++; }
 else { t(D.numero > 0 && isFinite(D.numero), tipo + ' numero ' + D.numero); }
 if (tipo === 'o2') { M1 = /una mole di (\S+), (\S+), a CO₂/.exec(T); f = NOMI[M1[1]]; eq(f, piana(M1[2]), 'nome'); x = D.opzioni.filter(function (o) { return num(/^([\d,]+) mol di O₂$/.exec(o[1])[1]) === per(f); }); eq(x.length, 1, T); eq(x[0][0], D.giusta, T); if (per(f) % 1) t(D.opzioni.filter(function (o) { return num(o[1].split(' ')[0]) % 1; }).length > 1, 'non è l’unica con la virgola'); }
 else if (tipo === 'coef') { M1 = /(?:del |dell’)(\S+), (\S+), con/.exec(T); f = NOMI[M1[1]]; eq(f, piana(M1[2]), 'nome'); t((/^[aeiou]/.test(M1[1])) === /dell’/.test(T), T); x = leggi(MANO[f][0])[0][1][0]; eq(D.numero, x, T); }
 else if (tipo === 'confronto') { x = D.opzioni.map(function (o) { return [o[0], per(piana(/, (\S+)$/.exec(o[1])[1]))]; }).sort(function (a, b) { return /più O₂/.test(T) ? b[1] - a[1] : a[1] - b[1]; }); eq(x[0][0], D.giusta, T); t(x[0][1] !== x[1][1], 'uno solo'); }
 else if (tipo === 'fumi') { M1 = /Si brucia (\S+) con (.*?)\. Quello/.exec(T); f = piana(M1[1]); e = /più del/.test(M1[2]) ? 1 : /meno del/.test(M1[2]) ? -1 : 0; A = C.brucia(C.comb(f), 50, e * num((/(\d+)%/.exec(M1[2]) || [0, '0'])[1]) / 100, /O₂ puro/.test(M1[2]) ? 'puro' : 'vol'); x = D.opzioni.filter(function (o) { return o[0] === D.giusta; })[0][1].replace('solo ', '').split(/, | e /).map(piana).sort().join(); eq(x, C.GAS.filter(function (k) { return A.esce.n[k] > 0; }).map(function (k) { return k === 'f' ? f : k; }).sort().join(), T); }
 else if (tipo === 'mix') { M1 = /miscela gassosa di (\S+) e (\S+) brucia .* CO₂ è ([\d,]+) volte .*frazione molare di (\S+)\?/.exec(T); eq(M1[1], M1[4], T); var a = conta(M1[1]), b = conta(M1[2]), r1 = num(M1[3]), R = function (x) { return (x * (a.C || 0) + (1 - x) * (b.C || 0)) / ((x * a.H + (1 - x) * b.H) / 2); }, lo = 0, hi = 1, cr = R(1) > R(0); for (var j = 0; j < 60; j++) { var mz = (lo + hi) / 2; if ((R(mz) < r1) === cr) lo = mz; else hi = mz; } vic(D.numero, lo, T, 1e-6); t(D.numero > 0.05 && D.numero < 0.95, 'x ' + D.numero); }
 else if (tipo === 'ecc') { M1 = /entrano (\d+) mol di (\S+) e ([\d,]+) mol di aria/.exec(T); x = num(M1[3]) / (+M1[1] * per(piana(M1[2])) / 0.21) - 1; vic(D.numero, 100 * x, T, 0.002); }
 else if (tipo === 'resto') { M1 = /completamente (\d+) mol di (\S+) con il (\d+)% .*moli di (\S+) escono/.exec(T); x = +M1[1] * per(piana(M1[2])); vic(D.numero, piana(M1[4]) === 'O2' ? x * M1[3] / 100 : x * (1 + M1[3] / 100) * 79 / 21, T, 1e-6); }
 else {
  M1 = /completamente ([\d,]+) (k?g) di (\S+), (\S+) \(M = ([\d,]+) g\/mol\)/.exec(T); f = NOMI[M1[3]]; eq(f, piana(M1[4]), 'nome'); vic(num(M1[5]), mm(f), 'M', 0.001); x = num(M1[1]) * (M1[2] === 'kg' ? 1000 : 1) / mm(f);
  if (tipo === 'mO2') vic(D.numero, x * per(f) * mm('O2'), T, 1e-6); else if (tipo === 'aria') { eq(D.unita, 'kg', 'unità'); vic(D.numero, x * per(f) * mm('O2') / 0.232 / 1000, T, 1e-6); } else if (tipo === 'prod') { var y = piana(/grammi di (\S+) si formano/.exec(T)[1]), cf = conta(f); vic(D.numero, x * (y === 'CO2' ? cf.C : cf.H / 2) * mm(y), T, 1e-6); }
  else { var gr = +/a (\d+) °C/.exec(T)[1], ec = /eccesso d’aria del (\d+)%/.exec(T); vic(D.numero, x * per(f) / 0.21 * (ec ? 1 + ec[1] / 100 : 1) * 0.082057 * (gr + 273.15) / 1000, T, 1e-6); if (ec) eq(+ec[1], Math.round(100 * C.ECC[C.comb(f).stato]), 'eccesso della slide'); }
 }
}
C.TIPI.forEach(function (z) { t(visti[z] === 1500, z); if (primo[z]) t(Math.max.apply(null, primo[z]) / 1500 < 0.4 && Math.min.apply(null, primo[z]) > 150, z + ': la giusta gira di posto ' + primo[z]); });
console.log(ok + ' OK, ' + no + ' errori'); if (no) process.exit(1);
