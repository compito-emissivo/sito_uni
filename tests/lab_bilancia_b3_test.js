/* Laboratorio "Bilanciare con le molecole" del Blocco 3: coefficienti ritrovati con un'eliminazione di Gauss scritta qui (senza ChimicaB3),
 * passi del metodo ricontrollati uno per uno, volumi di gas e reazioni di formazione contro tabelle scritte a mano, domande rilette dal loro testo. */
global.window = undefined;
var C = require('../materie/chimica/b3/lab_bilancia.js')._core;
var ok = 0, no = 0; function t(c, m) { if (c) ok++; else { no++; if (no < 25) console.log('NO: ' + m); } } function eq(a, b, m) { t(a === b, m + ': ' + a + ' ≠ ' + b); }
function vic(a, b, m, r) { t(Math.abs(a - b) <= (r || 1e-9) * Math.max(1, Math.abs(b)), m + ': ' + a + ' ≠ ' + b); }

/* ---------- formule lette da capo, anche con pedici e apici veri ---------- */
var GIU = '₀₁₂₃₄₅₆₇₈₉', SU = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻';
function piana(f) { return f.replace(/[₀-₉]/g, function (c) { return GIU.indexOf(c); }).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, function (s) { return '^' + s.split('').map(function (c) { return '0123456789+-'.charAt(SU.indexOf(c)); }).join(''); }); }
function conta(f) { f = piana(f); var q = 0, m = /\^(\d*)([+-])$/.exec(f), o = {}; if (m) { q = (m[1] ? +m[1] : 1) * (m[2] === '+' ? 1 : -1); f = f.slice(0, m.index); }
 f = f.replace(/\(([^()]+)\)(\d*)/g, function (x, d, n) { var s = ''; for (var i = 0; i < (n ? +n : 1); i++) s += d; return s; }); var re = /([A-Z][a-z]?)(\d*)/g, k; while ((k = re.exec(f))) o[k[1]] = (o[k[1]] || 0) + (k[2] ? +k[2] : 1); return { a: o, q: q }; }
var MASSE = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.99, Mg: 24.305, Al: 26.982, P: 30.974, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078, Cr: 51.996, Mn: 54.938, Fe: 55.845, Ni: 58.693, Cu: 63.546, Zn: 65.38, Ag: 107.87, Sn: 118.71, I: 126.9, Ba: 137.33, Pb: 207.2 };
function mm(f) { var c = conta(f).a, s = 0, e; for (e in c) s += c[e] * MASSE[e]; return s; }
/* coefficienti: riduzione a scala con numeri in virgola mobile, poi si cerca il più piccolo multiplo intero */
function gauss(r, p) {
 var sp = r.concat(p), P = sp.map(conta), el = {}, M = [], i, j, k, n = sp.length; P.forEach(function (s) { for (var e in s.a) el[e] = 1; }); Object.keys(el).concat(['q']).forEach(function (e) { M.push(P.map(function (s, i) { return (i < r.length ? 1 : -1) * (e === 'q' ? s.q : s.a[e] || 0); })); });
 var riga = 0, piv = []; for (j = 0; j < n && riga < M.length; j++) { k = riga; for (i = riga; i < M.length; i++) if (Math.abs(M[i][j]) > Math.abs(M[k][j])) k = i; if (Math.abs(M[k][j]) < 1e-9) continue; var tmp = M[k]; M[k] = M[riga]; M[riga] = tmp; var d = M[riga][j]; M[riga] = M[riga].map(function (v) { return v / d; }); for (i = 0; i < M.length; i++) if (i !== riga) { var f = M[i][j]; M[i] = M[i].map(function (v, z) { return v - f * M[riga][z]; }); } piv.push(j); riga++; }
 if (piv.length !== n - 1) return null; var lib = 0; while (piv.indexOf(lib) >= 0) lib++; var x = []; x[lib] = 1; piv.forEach(function (j, i) { x[j] = -M[i][lib]; });
 for (k = 1; k <= 200; k++) if (x.every(function (v) { return Math.abs(v * k - Math.round(v * k)) < 1e-6; })) break; x = x.map(function (v) { return Math.round(v * k); }); return x.every(function (v) { return v > 0; }) ? x : null;
}
function mcd(a, b) { return b ? mcd(b, a % b) : a; }
/* bilanciata? sp con coefficienti numerici */
function torna(r, p) { var o = { q: 0 }; [[r, 1], [p, -1]].forEach(function (z) { z[0].forEach(function (x) { var c = conta(x[1]); for (var e in c.a) o[e] = (o[e] || 0) + z[1] * x[0] * c.a[e]; o.q += z[1] * x[0] * c.q; }); }); return Object.keys(o).every(function (e) { return Math.abs(o[e]) < 1e-9; }); }
/* "2 Al + ½ O₂ → ..." → [[coef, formula]...] */
function leggiEq(s) { return s.split(' → ').map(function (l) { return l.split(' + ').map(function (w) { var m = /^(?:(½|\d+(?:\/\d+)?) )?(.+)$/.exec(w), k = m[1]; return [!k ? 1 : k === '½' ? 0.5 : k.indexOf('/') > 0 ? k.split('/')[0] / k.split('/')[1] : +k, m[2]]; }); }); }
function val(x) { return x.n / x.d; }

/* ---------- 1. equazioni, soluzioni e metodo passo per passo ---------- */
eq(C.EQ.length, 44, 'equazioni'); var id = {}; C.EQ.concat(C.REA, C.FORM).forEach(function (q) { t(!id[q.id], 'id ripetuto ' + q.id); id[q.id] = 1; });
var ORD = function (e) { return e === 'carica' ? 4 : e === 'O' ? 3 : e === 'H' ? 2 : /^(Na|K|Mg|Ca|Ba|Al|Cr|Mn|Fe|Cu|Ag|Sn)$/.test(e) ? 0 : 1; };
function porta(q, e, i) { var c = conta(q.sp[i]); return e === 'carica' ? c.q : c.a[e] || 0; }
C.EQ.forEach(function (q) {
 var g0 = gauss(q.r, q.p), s = C.soluzione(q), m = C.metodo(q), nr = q.r.length, tutti = C.righe(q).map(function (r) { return r.el; }); t(!!g0, q.id + ' ha una soluzione sola'); eq(s.c.join(), g0.join(), q.id + ' coefficienti'); t(m.ok, q.id + ' il metodo arriva in fondo');
 var fine = m.passi[m.passi.length - 1]; eq(fine.tipo, 'fine', q.id); eq(fine.c.map(val).join(), g0.join(), q.id + ' metodo = Gauss'); for (var i = 1; i < tutti.length; i++) t(ORD(tutti[i - 1]) <= ORD(tutti[i]), q.id + ' ordine della docente');
 t(m.passi.length <= 10, q.id + ' passi non troppi'); var c = q.sp.map(function () { return null; });
 m.passi.forEach(function (p, k) {
  var T = C.testoPasso(q, p), z; t(!/undefined|NaN(?!O)|null|\?/.test(T), q.id + ' testo: ' + T); (T.replace(/<\/?b>/g, '').match(/[\d\/·+()− ]+ = [+−]?[\d\/]+/g) || []).forEach(function (w) { var v = w.split(' = ').map(function (e) { return Function('return ' + e.replace(/−/g, '-').replace(/·/g, '*').replace(/^[^\d(+-]+/, ''))(); }); vic(v[0], v[1], q.id + ' conto "' + w + '"'); });
  if (p.tipo === 'el') {
   /* prima di questo passo l'elemento aveva una sola incognita, e nessuno prima di lui (nell'ordine) era pronto */
   var pronto = function (e) { var ig = 0, noti = 0; q.sp.forEach(function (f, i) { if (porta(q, e, i)) { if (c[i]) noti++; else ig++; } }); return ig === 1 && noti > 0; }; eq(tutti.filter(pronto)[0], p.el, q.id + ' passo ' + k); t(!c[p.u], q.id + ' trova una specie nuova');
   c = p.c; var a = 0, b = 0; q.sp.forEach(function (f, i) { var n = porta(q, p.el, i); if (!n) return; t(!!c[i], q.id + ' tutto noto per ' + p.el); if (i < nr) a += n * val(c[i]); else b += n * val(c[i]); }); vic(a, b, q.id + ' ' + p.el + ' pareggiato'); z = /<b>([\d\/]+)<\/b> ([^<]+)\.$/.exec(T); t(z && z[2] === C.scrivi({ r: [q.sp[p.u]], sp: [q.sp[p.u]] }, C.interi([1])).split(' → ')[0], q.id + ' nomina la specie: ' + T); vic(eval(z[1]), val(c[p.u]), q.id + ' coefficiente nel testo');
  } else if (p.tipo === 'e') { eq(p.c.filter(Boolean).length, 2, q.id + ' elettroni'); vic(val(p.c[p.rid.i]) * -p.rid.d, val(p.c[p.oss.i]) * p.oss.d, q.id + ' ceduti = acquistati'); c = p.c; } else c = p.c;
 });
 var S = C.stato(q, C.interi(g0)); t(S.bil && S.minima && S.volte === 1, q.id + ' stato bilanciato'); vic(S.ms, S.md, q.id + ' masse', 1e-9); vic(S.ms, q.r.reduce(function (s, f, i) { return s + g0[i] * mm(f); }, 0), q.id + ' massa', 1e-6);
 S = C.stato(q, C.interi(g0.map(function (v) { return 2 * v; }))); t(S.bil && !S.minima && S.volte === 2, q.id + ' doppio'); if (g0.some(function (v) { return v > 1; })) t(!C.stato(q, C.interi(g0.map(function () { return 1; }))).bil, q.id + ' tutti 1 non basta');
});
/* risultati scritti sulle slide 9 (p. 9, 10, 41, 50, 51) e negli esercizi */
var ATT = { '10a': '1,3,1,3', '10b': '1,1,1,2', '10c': '1,1,3', '10d': '1,3,2,3', '10e': '2,1,1,1', '10f': '2,1,1,1,1', ch4: '1,2,1,2', c6h6: '2,15,12,6', '41a': '4,3,4,3,2', ag: '3,4,3,1,2', i2: '1,10,2,10,4', 'Q3.15': '2,6,2,3', 'P3.3': '2,3,2', 'P3.1': '2,1,1,1,1', 'P3.4': '1,2,1,2', mg: '3,1,3,2', 'Q3.17': '1,2,1,2', 'Q3.20': '1,5,3,4' };
Object.keys(ATT).forEach(function (k) { eq(C.soluzione(C.trova(k)).c.join(), ATT[k], 'slide ' + k); });
/* gli atomi tornano ma la carica no */
var ag = C.stato(C.trova('Q3.17'), C.interi([1, 1, 1, 1])); eq(ag.righe.filter(function (r) { return !r.ok; }).map(function (r) { return r.el; }).join(), 'carica', 'Cu + Ag⁺ con tutti 1'); vic(ag.ms, ag.md, 'masse uguali anche se la carica no', 1e-9);
/* chi cambia n.o.: elettroni per formula scritti a mano */
[['41b', 'KMnO4', -5, 'KI', 1], ['41f', 'K2Cr2O7', -6, 'FeSO4', 1], ['i2', 'HNO3', -1, 'I2', 10], ['ag', 'NO', -3, 'Ag', 1], ['feno3', 'NO', -3, 'Fe(NO3)2', 1], ['sn', 'HNO3', -3, 'Sn', 4], ['41g', 'MnO2', -2, 'Cl2', 2]].forEach(function (x) { var q = C.trova(x[0]), c = C.cambi(q), f = function (n) { return c.filter(function (z) { return q.sp[z.i] === n; })[0]; }; t(f(x[1]) && f(x[1]).d === x[2], x[0] + ' acquistati da ' + x[1]); t(f(x[3]) && f(x[3]).d === x[4], x[0] + ' ceduti da ' + x[3]); });
['10a', '10b', '10c', '10d', '10e', '10f', 'aloh', 'e2b', 'e2c', 'co3', 'feoh', 'cro4'].forEach(function (k) { t(!C.redox(C.trova(k)), k + ' non è redox'); }); ['h2o', 'Q3.15', 'e2a', 'Q3.17', 'ch4', 'P3.1', 'mg'].forEach(function (k) { t(C.redox(C.trova(k)), k + ' è redox'); });
/* equazioni scritte a mano */
[['Fe + O2 -> Fe2O3', '4,3,2'], ['2 H2(g) + O2(g) = 2 H2O(l)', '2,1,2'], ['CrO₄²⁻ + H⁺ → Cr₂O₇²⁻ + H₂O', '2,2,1,1'], ['Cu^2+ + Zn = Cu + Zn^2+', '1,1,1,1'], ['Al+HCl=AlCl3+H2', '2,6,2,3'], ['MnO4^- + Fe^2+ + H^+ → Mn^2+ + Fe^3+ + H2O', '1,5,8,1,5,4'], ['Ca(OH)2 + H3PO4 = Ca3(PO4)2 + H2O', '3,2,1,6']].forEach(function (x) { var q = C.leggi(x[0]); t(!q.errore && C.soluzione(q).c.join() === x[1], x[0] + ' → ' + (q.errore || C.soluzione(q).c)); });
[['Fe + O2', 'reagenti'], ['H2 + O2 = H2O + Na', 'una parte sola'], ['fe + O2 = FeO', 'non valida'], ['Fe + + O2 = FeO', 'di troppo'], ['H2O2 + KMnO4 = MnO2 + O2 + KOH + H2O', 'modo solo'], ['Xx + O2 = XxO2', 'non valida'], ['= H2O', 'reagenti']].forEach(function (x) { var q = C.leggi(x[0]); t(q.errore && q.errore.indexOf(x[1]) >= 0, x[0] + ': ' + q.errore); });

/* ---------- 2. moli, grammi, volumi: gas prima e dopo contati a mano ---------- */
var GAS = { 'Q3.8': [1, 1, '1'], 'v-nh3': [4, 2, '0,5'], 'v-h2o': [3, 2, '2/3'], 'v-h2ol': [3, 0, null], 'v-co': [1, 2, '2'], 'v-ch4': [3, 1, '1/3'], 'v-ch4v': [3, 3, '1'], 'v-c3h8': [6, 3, '0,5'], 'v-hcl': [2, 2, '1'], 'v-no2': [1, 2, '2'], 'v-so3': [3, 2, '2/3'], 'v-fe': [3, 3, '1'], 'v-mg': [1, 0, null], 'v-caco3': [0, 1, null], 'v-kclo3': [0, 3, null] };
eq(C.REA.length, Object.keys(GAS).length, 'reazioni con le fasi');
C.REA.forEach(function (q) {
 var g0 = gauss(q.r, q.p), G = GAS[q.id]; eq(q.c.join(), g0.join(), q.id); eq(q.ni, G[0], q.id + ' gas prima'); eq(q.nf, G[1], q.id + ' gas dopo'); eq(q.rap ? C.rapporto(q.rap) : null, G[2], q.id + ' rapporto');
 for (var N = 1; N <= 4; N++) for (var k = 0; k <= N; k++) { var D = C.dopo(q, N, k), D0 = C.dopo(q, N, 0); vic(D.m, D0.m, q.id + ' massa costante', 1e-9); eq(D.gas, G[0] * (N - k) + G[1] * k, q.id + ' gas dopo ' + k); D.n.forEach(function (n, i) { eq(n, i < q.r.length ? g0[i] * (N - k) : g0[i] * k, q.id + ' moli'); }); }
 var T = C.metodoGas(q).join(' '); t(!/undefined|NaN|null/.test(T), T); if (G[2]) t(T.indexOf('= <b>' + G[2] + '</b>') > 0 || T.indexOf('= ' + G[2] + '.') > 0, q.id + ' ' + T); t(C.conFasi(q).split(' → ').length === 2 && /\((s|l|g)\)/.test(C.conFasi(q)), q.id);
});

/* ---------- 3. reazioni di formazione ---------- */
var STABILE = { H: 'H2', O: 'O2', N: 'N2', Cl: 'Cl2', C: 'C', S: 'S', Na: 'Na', K: 'K', Ca: 'Ca', Mg: 'Mg', Fe: 'Fe', Ag: 'Ag', Al: 'Al' };
function eFormazione(e, f) { return e[1].length === 1 && e[1][0][0] === 1 && piana(e[1][0][1]) === f && torna(e[0], e[1]) && e[0].every(function (x) { var c = conta(x[1]), k = Object.keys(c.a); return k.length === 1 && !c.q && piana(x[1]) === STABILE[k[0]]; }); }
C.FORM.forEach(function (F) {
 var e = leggiEq(C.formazione(F)); t(eFormazione(e, F.f), F.f + ': ' + C.formazione(F)); t(F.altre.length >= 3, F.f + ' altre'); t(C.giudizioForm(F, F.r, F.c).ok, F.f + ' giudizio giusto');
 F.altre.forEach(function (a) { var z = C.leggiCoef(a), r = z.r.map(function (f, i) { return [val(z.c[i]), f]; }), p = z.p.map(function (f, i) { return [val(z.c[z.r.length + i]), f]; }); t(torna(r, p), F.f + ' bilanciata: ' + a); t(!eFormazione([r, p], F.f), F.f + ' non è la formazione: ' + a);
  var m = C.motivo(F, z), pr = p.filter(function (x) { return x[1] === F.f; })[0], comp = r.some(function (x) { var c = conta(x[1]); return Object.keys(c.a).length > 1 && !c.q; }), ioni = r.some(function (x) { return conta(x[1]).q; }); eq(m, pr[0] !== 1 ? 'fa 2 moli' : comp ? 'parte da un composto' : ioni ? 'parte da ioni' : 'usa atomi isolati', F.f + ' motivo di ' + a); });
 F.el.forEach(function (el, i) { eq(C.FORME[el][0][0], STABILE[el], el + ' forma stabile'); C.FORME[el].slice(1).forEach(function (z) { var sc = F.r.slice(); sc[i] = z[0]; var j = C.giudizioForm(F, sc, F.c); t(!j.ok && j.i === i, F.f + ' con ' + z[0]); }); var c = F.c.slice(); c[i] = { n: F.c[i].n + F.c[i].d, d: F.c[i].d }; t(!C.giudizioForm(F, F.r, c).ok, F.f + ' con un ' + el + ' in più'); });
 t(!/undefined|NaN(?!O)|null/.test(C.metodoForm(F).join(' ')), F.f + ' metodo');
});

/* ---------- 4. domande rilette dal testo ---------- */
var seme = 20261225; function rnd() { seme |= 0; seme = seme + 0x6D2B79F5 | 0; var x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }
function n(s) { return s.indexOf('/') > 0 ? s.split('/')[0] / s.split('/')[1] : +s.replace(',', '.'); }
var visti = {}, primo = {};
for (var i = 0; i < 9000; i++) {
 var tipo = C.TIPI[i % C.TIPI.length], q = C.domanda(rnd, tipo), T = q.testo.replace(/<\/?b>/g, ''), m, e, c, x; visti[tipo] = (visti[tipo] || 0) + 1; eq(q.tipo, tipo, 'tipo'); t(!/undefined|NaN(?!O)|null/.test(T + q.spiega), tipo + ': ' + T + ' | ' + q.spiega);
 if (q.opzioni) { var V = q.opzioni.map(function (o) { return o[0]; }); eq(V.filter(function (v, k) { return V.indexOf(v) === k; }).length, V.length, tipo + ' opzioni ripetute: ' + V.join(' | ')); var g1 = V.indexOf(q.giusta); t(g1 >= 0, tipo + ' la giusta c’è'); t(V.length >= 4, tipo + ' almeno quattro'); primo[tipo] = primo[tipo] || {}; primo[tipo][g1] = (primo[tipo][g1] || 0) + 1; }
 if (tipo === 'somma' || tipo === 'coef' || tipo === 'moli' || tipo === 'grammi') { m = /(?:Bilanciando |Bilancia |^)([^:.]*? → .*?)(?: con i più| \(da bil)/.exec(T); t(!!m, 'equazione in: ' + T); e = leggiEq(m[1]); c = gauss(e[0].map(function (z) { return z[1]; }), e[1].map(function (z) { return z[1]; })); var sp = e[0].concat(e[1]).map(function (z) { return z[1]; }); }
 if (tipo === 'somma') eq(+q.giusta, c.reduce(function (a, b) { return a + b; }, 0), T);
 if (tipo === 'coef') { m = /Che coefficiente ha (.+?) tra i (reagenti|prodotti)/.exec(T); x = (m[2] === 'reagenti' ? sp.slice(0, e[0].length) : sp.slice(e[0].length)).indexOf(m[1]); eq(+q.giusta, c[x + (m[2] === 'reagenti' ? 0 : e[0].length)], T); }
 if (tipo === 'moli') { m = /Quante moli di (\S+) .*? ([\d,]+) mol di (\S+)\?/.exec(T); vic(q.numero, n(m[2]) * c[sp.indexOf(m[1])] / c[sp.indexOf(m[3])], T); t(/reagiscono con/.test(T) === (sp.indexOf(m[1]) < e[0].length && sp.indexOf(m[3]) < e[0].length), 'verbo: ' + T); }
 if (tipo === 'grammi') { m = /grammi di (\S+) reagiscono con ([\d,]+) g di (\S+)\? \(M in g\/mol: (\S+) ([\d,]+); (\S+) ([\d,]+)\)/.exec(T); t(!!m && m[4] === m[3] && m[6] === m[1], T); vic(n(m[5]), mm(m[3]), 'M di ' + m[3], 0.004); vic(n(m[7]), mm(m[1]), 'M di ' + m[1], 0.02); x = n(m[2]) / n(m[5]) * c[sp.indexOf(m[1])] / c[sp.indexOf(m[3])] * n(m[7]); vic(n(q.giusta), x, T, 0.006); q.opzioni.forEach(function (o) { if (o[0] !== q.giusta) t(Math.abs(n(o[0]) / x - 1) > 0.03, 'distrattore troppo vicino: ' + T + ' ' + o[0]); }); }
 if (tipo === 'carica') { var bil = q.opzioni.filter(function (o) { var z = leggiEq(o[1]); return torna(z[0], z[1]); }); eq(bil.length, 1, 'una sola bilanciata'); eq(bil[0][0], q.giusta, 'è quella giusta'); }
 if (tipo === 'gas') { m = /per la reazione (.+?)(?: \(da bilanciare\))? è:/.exec(T); e = m[1].split(' → ').map(function (l) { return l.split(' + ').map(function (w) { return [w.slice(0, -3), w.slice(-2, -1)]; }); }); c = gauss(e[0].map(function (z) { return z[0]; }), e[1].map(function (z) { return z[0]; })); var a = 0, b = 0; e[0].forEach(function (z, k) { if (z[1] === 'g') a += c[k]; }); e[1].forEach(function (z, k) { if (z[1] === 'g') b += c[k + e[0].length]; }); x = q.opzioni.filter(function (o) { return o[0] !== '0' && Math.abs(n(o[0]) - b / a) < 1e-9; }); if (q.giusta === '0') eq(x.length, 0, 'nessuna: ' + T); else { eq(x.length, 1, T); eq(x[0][0], q.giusta, T); } eq(/da bilanciare/.test(T), c.some(function (v) { return v > 1; }), 'da bilanciare'); }
 if (tipo === 'form') { m = /di (\S+) \(/.exec(T.replace('di formazione ', '')); x = q.opzioni.filter(function (o) { return o[0] !== '0' && eFormazione(leggiEq(o[1]), piana(m[1])); }); if (q.giusta === '0') eq(x.length, 0, 'nessuna: ' + T); else { eq(x.length, 1, T); eq(x[0][0], q.giusta, T); } eq(q.opzioni[q.opzioni.length - 1][1], C.NESSUNA, 'ultima'); }
}
C.TIPI.forEach(function (k) { t(visti[k] > 1000, k + ' visto ' + visti[k]); if (primo[k]) { var tot = 0, mx = 0; for (var z in primo[k]) { tot += primo[k][z]; mx = Math.max(mx, primo[k][z]); } t(mx / tot < 0.5, k + ': la giusta non sta sempre nello stesso posto ' + JSON.stringify(primo[k])); } });
console.log(ok + ' OK, ' + no + ' errori'); if (no) process.exit(1);
