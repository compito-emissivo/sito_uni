/* Laboratorio "Chi cede elettroni a chi" del Blocco 3: scala dei potenziali riscritta a mano (slide 20, p. 25 e 32), reazioni previste e bilanciate qui da capo,
 * ordine in cui passano gli elettroni, titolazioni rifatte con i coefficienti dell'equazione invece che con gli elettroni, domande rilette dal loro testo. */
global.window = undefined;
var C = require('../materie/chimica/b3/lab_elettroni.js')._core;
var ok = 0, no = 0; function t(c, m) { if (c) ok++; else { no++; if (no < 25) console.log('NO: ' + m); } } function eq(a, b, m) { t(a === b, m + ': ' + a + ' ≠ ' + b); }
function vic(a, b, m, r) { t(Math.abs(a - b) <= (r || 1e-9) * Math.max(1e-12, Math.abs(b)), m + ': ' + a + ' ≠ ' + b); }
var GIU = '₀₁₂₃₄₅₆₇₈₉', SU = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻';
function piana(f) { return f.replace(/[₀-₉]/g, function (c) { return GIU.indexOf(c); }).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, function (s) { return '^' + s.split('').map(function (c) { return '0123456789+-'.charAt(SU.indexOf(c)); }).join(''); }); }
function conta(f) {
 f = piana(f); if (f === 'e^-') return { a: {}, q: -1 }; var q = 0, m = /\^(\d*)([+-])$/.exec(f), o = {}; if (m) { q = (m[1] ? +m[1] : 1) * (m[2] === '+' ? 1 : -1); f = f.slice(0, m.index); }
 f = f.replace(/\(([^()]+)\)(\d*)/g, function (x, d, n) { var s = ''; for (var i = 0; i < (n ? +n : 1); i++) s += d; return s; }); var re = /([A-Z][a-z]?)(\d*)/g, k; while ((k = re.exec(f))) o[k[1]] = (o[k[1]] || 0) + (k[2] ? +k[2] : 1); return { a: o, q: q };
}
function leggi(s) { return s.replace(/<\/?b>/g, '').split(' → ').map(function (l) { return l.split(' + ').map(function (w) { var m = /^(?:(\d+) )?(\S+)$/.exec(w.trim()); return [m[1] ? +m[1] : 1, piana(m[2])]; }); }); }
function torna(E) { var o = { q: 0 }; E.forEach(function (l, i) { l.forEach(function (x) { var c = conta(x[1]), s = i ? -1 : 1; for (var e in c.a) o[e] = (o[e] || 0) + s * x[0] * c.a[e]; o.q += s * x[0] * c.q; }); }); return Object.keys(o).every(function (k) { return o[k] === 0; }); }
function mcd(a, b) { return b ? mcd(b, a % b) : a; }
function minimi(E) { return E[0].concat(E[1]).reduce(function (d, x) { return mcd(d, x[0]); }, 0) === 1; }
var PM = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, S: 32.06, Cl: 35.45, K: 39.098, Cr: 51.996, Mn: 54.938, Fe: 55.845 }; function mm(f) { var c = conta(f).a, s = 0; for (var e in c) s += c[e] * PM[e]; return s; }
function num(s) { return +s.replace(',', '.').replace('−', '-'); }

/* ---------- 1. scala dei potenziali ---------- */
var E0 = { Au: 1.69, Hg: 0.85, Ag: 0.80, Cu: 0.34, H2: 0, Ni: -0.28, Fe: -0.44, Zn: -0.76, Al: -1.66, Mg: -2.37 }, Z = { Au: 1, Hg: 2, Ag: 1, Cu: 2, H2: 1, Ni: 2, Fe: 2, Zn: 2, Al: 3, Mg: 2 };
eq(C.SCALA.map(function (z) { return z.m; }).join(), Object.keys(E0).join(), 'ordine della scala'); C.SCALA.forEach(function (z, i) { eq(z.E, E0[z.m], z.m); eq(z.n, Z[z.m], z.m + ' carica'); eq(conta(z.ione).q, Z[z.m], z.m + ' ione'); if (i) t(z.E < C.SCALA[i - 1].E, 'dall’alto in basso'); });
/* gli stessi numeri del blocco 6, tranne il nichel: qui il valore della tabella della slide, là quello degli esercizi */
var B6 = { ag: 'Ag', cu: 'Cu', h: 'H2', fe2: 'Fe', zn: 'Zn', al: 'Al' }, src = require('fs').readFileSync(__dirname + '/../materie/chimica/b6/atlante.js', 'utf8'); Object.keys(B6).forEach(function (k) { var m = new RegExp("id: '" + k + "'.*?E0: (-?[\\d.]+)").exec(src); eq(+m[1], E0[B6[k]], 'blocco 6, ' + k); });

/* ---------- 2. che cosa succede: previsto qui con una tabella scritta a mano ---------- */
var SCIOGLIE = { HCl: 'Ni Fe Zn Al Mg', AgNO3: 'Cu Ni Fe Zn Al Mg', CuSO4: 'Ni Fe Zn Al Mg', FeSO4: 'Zn Al Mg', ZnSO4: 'Al Mg' };
var MANO = { 'Mg HCl': 'Mg + 2 HCl → MgCl₂ + H₂', 'Al HCl': '2 Al + 6 HCl → 2 AlCl₃ + 3 H₂', 'Zn CuSO4': 'Zn + CuSO₄ → ZnSO₄ + Cu', 'Cu AgNO3': 'Cu + 2 AgNO₃ → Cu(NO₃)₂ + 2 Ag', 'Al CuSO4': '2 Al + 3 CuSO₄ → Al₂(SO₄)₃ + 3 Cu', 'Al AgNO3': 'Al + 3 AgNO₃ → Al(NO₃)₃ + 3 Ag', 'Fe HCl': 'Fe + 2 HCl → FeCl₂ + H₂' };
var coppie = 0;
C.METALLI.forEach(function (m) { C.SOL.forEach(function (s) {
 var c = m.m + ' ' + s.f, qui = C.permesse(m.m).indexOf(s) >= 0; eq(qui, c !== 'Hg AgNO3', c + ' presente'); if (!qui) return; coppie++; var P = C.coppia(m.m, s.f), si = SCIOGLIE[s.f].split(' ').indexOf(m.m) >= 0; eq(P.succede, si, c); eq(P.stesso, s.f.indexOf(m.m) === 0, c + ' stesso elemento'); var T = C.metodoMet(P).join(' ') + C.perche(P) + C.cosa(P) + C.nota(P); t(!/undefined|NaN(?!O)|null/.test(T), c + ' testo ' + T);
 if (!si) { t(/non succede niente|non cambia niente/.test(C.perche(P)), c); eq(C.turni(P, 12).length, 0, c + ' niente turni'); if (!P.stesso) t(C.perche(P).indexOf('più in basso') > 0, c + ' ' + C.perche(P)); return; }
 t(C.perche(P).indexOf('più in alto') > 0, c); var E = leggi(C.scrivi(P)), X = leggi(C.scrivi(P.mol)); t(torna(E) && minimi(E), c + ' ionica ' + C.scrivi(P)); t(torna(X) && minimi(X), c + ' intera ' + C.scrivi(P.mol)); if (MANO[c]) eq(C.scrivi(P.mol), MANO[c], c); var ox = leggi(C.semiOx(P)), ri = leggi(C.semiRid(P)); t(torna(ox) && torna(ri), c + ' semireazioni');
 var eo = ox[1].filter(function (x) { return x[1] === 'e^-'; })[0][0], er = ri[0].filter(function (x) { return x[1] === 'e^-'; })[0][0]; eq(P.a * eo, P.d * er, c + ' elettroni pari'); eq(P.a * eo, P.e, c); eq(eo, Z[m.m], c + ' elettroni per atomo');
 /* turni: gli elettroni presi sono sempre già stati ceduti, alla fine i conti sono pari */
 var L = C.turni(P, 12), ced = 0, pre = 0, ione = conta(s.ione).q; L.forEach(function (x) { if (x === 'esce') ced += eo; else pre += ione; t(pre <= ced, c + ' elettroni presi prima di esserci'); t(ced - pre <= 4, c + ' pochi elettroni in attesa'); }); eq(ced, 12, c + ' ceduti'); eq(pre, 12, c + ' presi');
 eq(P.sale.replace(/\d/g, '').indexOf(m.m), 0, c + ' sale'); eq(conta(P.sale).q, 0, c); vic(conta(P.sale).a[m.m] * Z[m.m], (s.f === 'HCl' ? conta(P.sale).a.Cl : s.f === 'AgNO3' ? conta(P.sale).a.N : 2 * conta(P.sale).a.S), c + ' cariche del sale ' + P.sale);
}); });
eq(coppie, 44, 'coppie');

/* ---------- 3. titolazioni: rifatte con i coefficienti dell'equazione scritta a mano ---------- */
var EQ = { 'P3.10': 'MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O', h2o2: '2 MnO₄⁻ + 5 H₂O₂ + 6 H⁺ → 2 Mn²⁺ + 5 O₂ + 8 H₂O', ossal: '2 MnO₄⁻ + 5 H₂C₂O₄ + 6 H⁺ → 2 Mn²⁺ + 10 CO₂ + 8 H₂O', 'P3.5': '2 CrO₄²⁻ + 3 H₂C₂O₄ + 10 H⁺ → 2 Cr³⁺ + 6 CO₂ + 8 H₂O', bicr: 'Cr₂O₇²⁻ + 6 Fe²⁺ + 14 H⁺ → 2 Cr³⁺ + 6 Fe³⁺ + 7 H₂O' };
eq(C.TIT.map(function (q) { return q.id; }).sort().join(), Object.keys(EQ).sort().join(), 'elenco titolazioni');
function k(E, f) { var x = E[0].concat(E[1]).filter(function (y) { return y[1] === f; })[0]; return x[0]; }
var seme = 20261226; function rnd() { seme |= 0; seme = seme + 0x6D2B79F5 | 0; var x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }
C.TIT.forEach(function (q) {
 var E = leggi(EQ[q.id]), a = k(E, q.ox[0]), b = k(E, q.rid[0]), pa = k(E, q.ox[1]), pb = k(E, q.rid[1]); t(torna(E), q.id); eq(C.equaz(q).split(' → ').map(function (l) { return l.split(' + ').sort().join(); }).join('>'), EQ[q.id].split(' → ').map(function (l) { return l.split(' + ').sort().join(); }).join('>'), q.id + ' equazione'); eq(q.eo * a, q.er * b, q.id + ' elettroni pari'); eq(q.co + ' ' + q.cr, a + ' ' + b, q.id + ' coefficienti');
 for (var i = 0; i < 400; i++) {
  var o = i ? { Ca: 0.01 + rnd() * 0.2, Va: 5 + rnd() * 45, Cb: 0.005 + rnd() * 0.045 } : { Ca: q.Ca, Va: q.Va, Cb: q.Cb }, V = i % 7 ? rnd() * 50 : C.titola(q, 0, o).Vf, S = C.titola(q, V, o), nA = o.Ca * o.Va, nB = o.Cb * V, xi = Math.min(nA / b, nB / a);
  vic(S.Vf, nA / b * a / o.Cb, q.id + ' volume al punto finale'); t(Math.abs(S.restaA - (nA - b * xi)) < 1e-9 * nA + 1e-12, q.id + ' resta'); t(Math.abs(S.restaB - (nB - a * xi)) < 1e-9 * nB + 1e-12, q.id + ' in più'); vic(S.pA, pb * xi, q.id + ' prodotto', 1e-8); vic(S.pB, pa * xi, q.id + ' prodotto 2', 1e-8); vic(S.cB * (o.Va + V) + 1, S.restaB + 1, q.id + ' concentrazione'); eq(S.fine, V >= S.Vf - 1e-9, q.id); if (i % 7 === 0) t(S.restaA === 0 && S.restaB < 1e-12, q.id + ' al punto finale non resta niente');
 }
 /* svolgimento: ogni riga riletta e rifatta */
 var T = C.metodoTit(q), J = T.join(' ').replace(/<\/?b>/g, ''); t(!/undefined|NaN(?!O)|null/.test(J), J); eq(T.length, 7, q.id + ' sette righe'); var m = /= ([\d,]+) mol\/L · ([\d,]+) mL = ([\d,]+) mmol/.exec(J); vic(num(m[1]) * num(m[2]), num(m[3]), q.id + ' n', 0.006); var n1 = num(m[3]); m = /mmol\. n\((\S+)\) = ([\d,]+) · (\d)(?: \/ (\d))? = ([\d,]+) mmol/.exec(J); eq(piana(m[1]), q.rid[0], q.id); vic(num(m[2]) * m[3] / (m[4] || 1), num(m[5]), q.id + ' moli', 0.006); vic(num(m[5]), n1 * b / a, q.id + ' rapporto', 0.006); var n2 = num(m[5]);
 m = /C\(\S+\) = ([\d,]+) mmol \/ ([\d,]+) mL = ([\d,]+) mol\/L/.exec(J); vic(n2 / num(m[2]), num(m[3]), q.id + ' C', 0.006); m = /· 10⁻³ mol · ([\d,]+) g\/mol = ([\d,]+) g di (\S+)\./.exec(J); vic(num(m[1]), mm(m[3]), q.id + ' M', 0.001); vic(num(m[2]), n2 * mm(m[3]) / 1000, q.id + ' g', 0.006);
});
vic(C.titola(C.tit('P3.10'), 18.4).Vf, 18.4, 'P3.10'); vic(C.titola(C.tit('P3.5'), 40).Vf, 40, 'P3.5'); eq(C.tit('P3.10').Ca, 0.0736, 'P3.10 b'); eq(C.tit('P3.5').Ca, 0.15, 'P3.5');

/* ---------- 4. domande rilette dal testo ---------- */
var NOMI = { rame: 'Cu', argento: 'Ag', mercurio: 'Hg', oro: 'Au', magnesio: 'Mg', alluminio: 'Al', zinco: 'Zn', ferro: 'Fe', nichel: 'Ni' }, FA = { ossidante: ['acquista elettroni', 'diminuisce il suo numero di ossidazione', 'si riduce', 'ossida l’altra specie'], riducente: ['cede elettroni', 'aumenta il suo numero di ossidazione', 'si ossida', 'riduce l’altra specie'] };
var visti = {}, primo = {}, nes = {};
for (var i = 0; i < 13500; i++) {
 var tipo = C.TIPI[i % C.TIPI.length], q = C.domanda(rnd, tipo), T = q.testo.replace(/<\/?b>/g, ''), sp = [].concat(q.spiega).join(' '), m, x, E; visti[tipo] = (visti[tipo] || 0) + 1; eq(q.tipo, tipo, 'tipo'); t(!/undefined|NaN(?!O)|null/.test(T + sp), tipo + ': ' + T + ' | ' + sp);
 (sp.replace(/<\/?b>/g, '').match(/[\d,]+(?: [·\/] [\d,]+)+ = [\d,]+/g) || []).forEach(function (w) { var z = w.split(' = '), v = z[0].split(' ').reduce(function (s, y, j, A) { return j % 2 ? s : !j ? num(y) : A[j - 1] === '·' ? s * num(y) : s / num(y); }, 0); t(Math.abs(v / num(z[1]) - 1) < 0.011, tipo + ' conto ' + w); });
 if (q.opzioni) { var V = q.opzioni.map(function (o) { return o[0]; }), g1 = V.indexOf(q.giusta); eq(V.filter(function (v, j) { return V.indexOf(v) === j; }).length, V.length, tipo + ' opzioni ripetute'); t(g1 >= 0 && V.length >= 4, tipo + ' opzioni'); primo[tipo] = primo[tipo] || {}; primo[tipo][g1] = (primo[tipo][g1] || 0) + 1; if (q.giusta === '0') nes[tipo] = (nes[tipo] || 0) + 1; }
 if (tipo === 'h2') { var resta = /resta com’è/.test(T); x = q.opzioni.filter(function (o) { var w = /\((\S+)\)/.exec(o[1]); if (!w) return false; eq(NOMI[w[1]], o[0], 'nome'); var si = SCIOGLIE.HCl.split(' ').indexOf(o[0]) >= 0; return resta ? !si : si; }); if (q.giusta === '0') eq(x.length, 0, T); else { eq(x.length, 1, T); eq(x[0][0], q.giusta, T); } eq(q.opzioni.length, 5, T); eq(q.opzioni[4][0], '0', 'nessuno per ultimo'); }
 if (tipo === 'succede') { m = /(?:lamina|goccia) di (\S+) in (\S+) 1 mol/.exec(T); var a = NOMI[m[1]], s = piana(m[2]), si = SCIOGLIE[s].split(' ').indexOf(a) >= 0; x = q.opzioni.filter(function (o) { return o[0] === q.giusta; })[0][1]; if (!si) eq(x, 'non succede niente', T); else eq(x, a + ' si scioglie e ' + (s === 'HCl' ? 'si libera H₂' : 'si deposita ' + s.slice(0, 2)), T); eq(q.opzioni.filter(function (o) { return o[1] === x; }).length, 1, 'una sola'); }
 if (tipo === 'chi') { E = leggi(/reazione (.+? → .+?) (?:l’|il )/.exec(T)[1]); t(torna(E), T); var ox = /l’ossidante/.test(T), io = E[0].filter(function (y) { return ox === !!conta(y[1]).q; })[0][1]; x = q.opzioni.filter(function (o) { var w = /^(\S+), perché (cede|acquista)/.exec(o[1]); return piana(w[1]) === io && w[2] === (ox ? 'acquista' : 'cede'); }); eq(x.length, 1, T); eq(x[0][0], q.giusta, T); }
 if (tipo === 'def') { m = /(?:l’|il )(ossidante|riducente) è/.exec(T); t(!!m && !/l’riducente|il ossidante/.test(T), T); x = q.opzioni.filter(function (o) { return FA[m[1]].indexOf(o[1]) >= 0; }); if (q.giusta === '0') eq(x.length, 0, T); else { eq(x.length, 1, T); eq(x[0][0], q.giusta, T); } }
 if (tipo === 'moli') { m = /moli di (\S+) servono per (?:liberare|depositare) ([\d,]+) mol di (\S+) da (\S+)\?/.exec(T); a = NOMI[m[1]]; var c = C.scrivi(C.coppia(a, piana(m[4]))); E = leggi(c); t(torna(E), c); vic(q.numero, num(m[2]) * k(E, a) / k(E, piana(m[3])), T); }
 if (tipo === 'rapporto') { m = /^(\S+) diventa (\S+) e (\S+) diventa (\S+) .*Quante moli di (\S+) reagiscono con 1 mol di (\S+)\?/.exec(T); E = null; Object.keys(EQ).forEach(function (z) { var e = leggi(EQ[z]), f = e[0].concat(e[1]).map(function (y) { return y[1]; }); if ([m[1], m[2], m[3], m[4]].every(function (y) { return f.indexOf(piana(y)) >= 0; })) E = e; }); t(!!E, T); vic(q.numero, k(E, piana(m[5])) / k(E, piana(m[6])), T); }
 if (tipo === 'conc' || tipo === 'massa') { m = /^([\d,]+) mL di (\S+) si titolano .* con (\S+) ([\d,]+) mol\/L: .* dopo ([\d,]+) mL/.exec(T); var qq = C.TIT.filter(function (z) { return z.sr === piana(m[2]) && z.so === piana(m[3]); })[0]; E = leggi(EQ[qq.id]); x = num(m[4]) * num(m[5]) * k(E, qq.rid[0]) / k(E, qq.ox[0]); if (tipo === 'conc') vic(q.numero, x / num(m[1]), T, 0.002); else { vic(q.numero, x * mm(m[2]) / 1000, T, 0.002); vic(num(/M = ([\d,]+) g/.exec(T)[1]), mm(m[2]), T, 0.001); } }
 if (tipo === 'dopo') { m = /^A ([\d,]+) mL di (\S+) ([\d,]+) mol\/L si aggiungono, in ambiente acido, ([\d,]+) mL di (\S+) ([\d,]+) mol\/L/.exec(T); qq = C.TIT.filter(function (z) { return z.sr === piana(m[2]) && z.so === piana(m[5]); })[0]; E = leggi(EQ[qq.id]); x = num(m[4]) * num(m[6]) / k(E, qq.ox[0]) / (num(m[1]) * num(m[3]) / k(E, qq.rid[0])); eq(q.giusta, Math.abs(x - 1) < 0.004 ? 'giusto' : x < 1 ? 'prima' : 'troppo', T + ' rapporto ' + x); t(Math.abs(x - 1) < 1e-6 || Math.abs(x - 1) > 0.08, 'caso ambiguo: ' + T + ' ' + x); var io = q.opzioni.map(function (o) { return o[0] + ' ' + piana(o[1]); }).join('|'); t(io.indexOf('prima c’è ancora ' + qq.rid[0] + ', ' + qq.ox[0] + ' è finito') >= 0 && io.indexOf('troppo c’è ancora ' + qq.ox[0] + ', ' + qq.rid[0] + ' è finito') >= 0, 'opzioni: ' + io); }
}
C.TIPI.forEach(function (z) { t(visti[z] > 1000, z + ' visto ' + visti[z]); if (primo[z] && z !== 'dopo') { var tot = 0, mx = 0; for (var y in primo[z]) { tot += primo[z][y]; mx = Math.max(mx, primo[z][y]); } t(mx / tot < 0.5, z + ': la giusta non sta sempre nello stesso posto ' + JSON.stringify(primo[z])); } });
t(nes.h2 > 150 && nes.h2 < 450 && nes.def > 200 && nes.def < 550, 'ogni tanto la risposta è nessuna: ' + JSON.stringify(nes));
console.log(ok + ' OK, ' + no + ' errori'); if (no) process.exit(1);
