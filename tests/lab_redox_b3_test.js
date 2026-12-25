/* Laboratorio "Bilanciare una redox" del Blocco 3: semireazioni, somme ed equazioni molecolari confrontate con quelle scritte a mano (slide 9, p. 21–41, e compiti),
 * atomi e cariche contati qui da capo, coefficienti ritrovati con l'eliminazione di Gauss, conti dei testi rifatti, domande rilette dal loro testo. */
global.window = undefined;
var C = require('../materie/chimica/b3/lab_redox.js')._core;
var ok = 0, no = 0; function t(c, m) { if (c) ok++; else { no++; if (no < 25) console.log('NO: ' + m); } } function eq(a, b, m) { t(a === b, m + ': ' + a + ' ≠ ' + b); }

/* ---------- formule lette da capo, anche con pedici e apici veri ---------- */
var GIU = '₀₁₂₃₄₅₆₇₈₉', SU = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻';
function piana(f) { return f.replace(/[₀-₉]/g, function (c) { return GIU.indexOf(c); }).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, function (s) { return '^' + s.split('').map(function (c) { return '0123456789+-'.charAt(SU.indexOf(c)); }).join(''); }); }
function conta(f) {
 f = piana(f); if (f === 'e^-') return { a: {}, q: -1 }; var q = 0, m = /\^(\d*)([+-])$/.exec(f), o = {}; if (m) { q = (m[1] ? +m[1] : 1) * (m[2] === '+' ? 1 : -1); f = f.slice(0, m.index); }
 f = f.replace(/\(([^()]+)\)(\d*)/g, function (x, d, n) { var s = ''; for (var i = 0; i < (n ? +n : 1); i++) s += d; return s; }); var re = /([A-Z][a-z]?)(\d*)/g, k; while ((k = re.exec(f))) o[k[1]] = (o[k[1]] || 0) + (k[2] ? +k[2] : 1); return { a: o, q: q };
}
/* "MnO₄⁻ + 8 H⁺ → Mn²⁺" → [[[1, 'MnO4^-'], [8, 'H^+']], [[1, 'Mn^2+']]] */
function leggi(s) { return s.replace(/<\/?b>/g, '').split(' → ').map(function (l) { return l.split(' + ').map(function (w) { var m = /^(?:(\d+) )?(\S+)$/.exec(w.trim()); return [m[1] ? +m[1] : 1, piana(m[2])]; }); }); }
function chiave(E) { return E.map(function (l) { return l.map(function (x) { return x[0] + ' ' + x[1]; }).sort().join(' + '); }).join(' → '); }
function saldo(E) { var o = { q: 0 }; E.forEach(function (l, i) { l.forEach(function (x) { var c = conta(x[1]), s = i ? -1 : 1; for (var e in c.a) o[e] = (o[e] || 0) + s * x[0] * c.a[e]; o.q += s * x[0] * c.q; }); }); return o; }
function torna(E) { var o = saldo(E); return Object.keys(o).every(function (k) { return o[k] === 0; }); }
function mcd(a, b) { return b ? mcd(b, a % b) : a; }
function minimi(E) { return E[0].concat(E[1]).reduce(function (d, x) { return mcd(d, x[0]); }, 0) === 1; }
function gauss(r, p) {
 var P = r.concat(p).map(conta), el = {}, M = [], i, j, k, n = P.length; P.forEach(function (s) { for (var e in s.a) el[e] = 1; }); Object.keys(el).concat(['q']).forEach(function (e) { M.push(P.map(function (s, i) { return (i < r.length ? 1 : -1) * (e === 'q' ? s.q : s.a[e] || 0); })); });
 var riga = 0, piv = []; for (j = 0; j < n && riga < M.length; j++) { k = riga; for (i = riga; i < M.length; i++) if (Math.abs(M[i][j]) > Math.abs(M[k][j])) k = i; if (Math.abs(M[k][j]) < 1e-9) continue; var tmp = M[k]; M[k] = M[riga]; M[riga] = tmp; var d = M[riga][j]; M[riga] = M[riga].map(function (v) { return v / d; }); for (i = 0; i < M.length; i++) if (i !== riga && M[i][j]) { var z = M[i][j]; M[i] = M[i].map(function (v, q) { return v - z * M[riga][q]; }); } piv.push(j); riga++; }
 if (piv.length !== n - 1) return null; var lib = 0; while (piv.indexOf(lib) >= 0) lib++; var x = []; x[lib] = 1; piv.forEach(function (j, i) { x[j] = -M[i][lib]; }); for (k = 1; k <= 200; k++) if (x.every(function (v) { return Math.abs(v * k - Math.round(v * k)) < 1e-6; })) break; return x.map(function (v) { return Math.round(v * k); });
}

/* ---------- 1. semireazioni scritte a mano ---------- */
var MANO = {
 'NO3^->NO': 'NO₃⁻ + 4 H⁺ + 3 e⁻ → NO + 2 H₂O', 'Ag>Ag^+': 'Ag → Ag⁺ + e⁻', 'S>SO2': 'S + 2 H₂O → SO₂ + 4 H⁺ + 4 e⁻', 'MnO4^->Mn^2+': 'MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O', 'Fe^2+>Fe^3+': 'Fe²⁺ → Fe³⁺ + e⁻', 'H2O2>O2': 'H₂O₂ → O₂ + 2 H⁺ + 2 e⁻',
 'CrO4^2->Cr^3+': 'CrO₄²⁻ + 8 H⁺ + 3 e⁻ → Cr³⁺ + 4 H₂O', 'H2C2O4>CO2': 'H₂C₂O₄ → 2 CO₂ + 2 H⁺ + 2 e⁻', 'Cr2O7^2->Cr^3+': 'Cr₂O₇²⁻ + 14 H⁺ + 6 e⁻ → 2 Cr³⁺ + 7 H₂O', 'NH4^+>N2': '2 NH₄⁺ → N₂ + 8 H⁺ + 6 e⁻',
 'MnO4^->MnO2|b': 'MnO₄⁻ + 2 H₂O + 3 e⁻ → MnO₂ + 4 OH⁻', 'I^->I2': '2 I⁻ → I₂ + 2 e⁻', 'Br2>Br^-': 'Br₂ + 2 e⁻ → 2 Br⁻', 'Br2>BrO3^-|b': 'Br₂ + 12 OH⁻ → 2 BrO₃⁻ + 6 H₂O + 10 e⁻', 'NO3^->NO|b': 'NO₃⁻ + 2 H₂O + 3 e⁻ → NO + 4 OH⁻', 'H2O2>O2|b': 'H₂O₂ + 2 OH⁻ → O₂ + 2 H₂O + 2 e⁻',
 'Cl2>Cl^-': 'Cl₂ + 2 e⁻ → 2 Cl⁻', 'Cl2>ClO3^-|b': 'Cl₂ + 12 OH⁻ → 2 ClO₃⁻ + 6 H₂O + 10 e⁻', 'Cu^2+>Cu': 'Cu²⁺ + 2 e⁻ → Cu', 'I^->IO3^-|b': 'I⁻ + 6 OH⁻ → IO₃⁻ + 3 H₂O + 6 e⁻', 'Zn>Zn^2+': 'Zn → Zn²⁺ + 2 e⁻', 'Ag^+>Ag': 'Ag⁺ + e⁻ → Ag', 'Cu>Cu^2+': 'Cu → Cu²⁺ + 2 e⁻', 'Cu^2+>Cu^+': 'Cu²⁺ + e⁻ → Cu⁺'
};
/* numeri di ossidazione dell'elemento che cambia, a mano */
var NO = { 'NO3^-': 5, NO: 2, Ag: 0, 'Ag^+': 1, S: 0, SO2: 4, 'MnO4^-': 7, 'Mn^2+': 2, MnO2: 4, 'Fe^2+': 2, 'Fe^3+': 3, H2O2: -1, O2: 0, 'CrO4^2-': 6, 'Cr^3+': 3, H2C2O4: 3, CO2: 4, 'Cr2O7^2-': 6, 'NH4^+': -3, N2: 0, 'I^-': -1, I2: 0, 'IO3^-': 5, Br2: 0, 'Br^-': -1, 'BrO3^-': 5, Cl2: 0, 'Cl^-': -1, 'ClO3^-': 5, 'Cu^2+': 2, Cu: 0, 'Cu^+': 1, Zn: 0, 'Zn^2+': 2 };
eq(C.SEMI.map(function (h) { return h.id; }).sort().join(), Object.keys(MANO).sort().join(), 'elenco delle semireazioni');
/* ogni conto scritto in un testo: "2 · 3 = 6", "−2 + 14 − 6 = +6", "m.c.m. di 6 e 5 = 30" */
function conti(T, chi) {
 T = T.replace(/<\/?b>/g, ''); t(!/undefined|NaN(?!O)|null|\[object/.test(T), chi + ' testo: ' + T); var k = 0;
 (T.match(/(?:[+−]?\d+(?: [·+−] \d+)+) = [+−]?\d+/g) || []).forEach(function (w) { var z = w.split(' = ').map(function (e) { return e.replace(/−/g, '-').replace(/·/g, '*'); }); k++; eq(eval(z[0].replace(/- -/g, '+ ')), +z[1], chi + ' conto ' + w); });
 (T.match(/m\.c\.m\. di \d+ e \d+ = \d+/g) || []).forEach(function (w) { var n = w.match(/\d+/g).map(Number); k++; eq(n[0] * n[1] / mcd(n[0], n[1]), n[2], chi + ' ' + w); }); return k;
}
var seme = 20261225; function rnd() { seme |= 0; seme = seme + 0x6D2B79F5 | 0; var x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }
function dado(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function lato2(h, s) { var l = [[s.x, h.X]], p = [[s.y, h.Y]]; [[s.q, h.z], [s.w, 'H2O'], [s.e, 'e^-']].forEach(function (k) { if (k[0] < 0) l.push([-k[0], k[1]]); else if (k[0]) p.push([k[0], k[1]]); }); return [l, p]; }
C.SEMI.forEach(function (h) {
 var E = leggi(C.scriviSemi(h)), M = leggi(MANO[h.id]); eq(chiave(E), chiave(M), h.id); t(torna(E), h.id + ' bilanciata'); t(minimi(E), h.id + ' coefficienti minimi'); eq(h.nx, NO[h.X], h.id + ' n.o. prima'); eq(h.ny, NO[h.Y], h.id + ' n.o. dopo');
 var el = E[0].filter(function (x) { return x[1] === 'e^-'; }), er = E[1].filter(function (x) { return x[1] === 'e^-'; }); eq(h.tipo, el.length ? 'riduzione' : 'ossidazione', h.id); eq(h.n, (el[0] || er[0])[0], h.id + ' elettroni'); eq(h.n, Math.abs(NO[h.X] - NO[h.Y]) * M[0].filter(function (x) { return x[1] === h.X; })[0][0] * conta(h.X).a[h.E], h.id + ' elettroni dai n.o.');
 var mt = C.metodoSemi(h); eq(mt.length, 5, h.id + ' cinque righe'); conti(mt.join(' '), h.id); eq(chiave(leggi(mt[4])), chiave(M), h.id + ' ultima riga');
 var m; if (h.sol.q) { m = /si aggiungono (\d+) (\S+) a (sinistra|destra)/.exec(mt[2]); var W = M[m[3] === 'sinistra' ? 0 : 1].filter(function (x) { return x[1] === piana(m[2]); })[0]; t(W && W[0] === +m[1], h.id + ' ' + mt[2]); eq(piana(m[2]), h.amb === 'basico' ? 'OH^-' : 'H^+', h.id + ' ambiente'); } else t(/già pari/.test(mt[2]), h.id + ' ' + mt[2]);
 if (h.sol.w) { m = /Si aggiungono (\d+) H₂O a (sinistra|destra)/.exec(mt[3]); W = M[m[2] === 'sinistra' ? 0 : 1].filter(function (x) { return x[1] === 'H2O'; })[0]; t(W && W[0] === +m[1], h.id + ' ' + mt[3]); m = /H (\d+) a sinistra e (\d+) a destra/.exec(mt[3]); var se = [M[0], M[1]].map(function (l) { return l.reduce(function (s, x) { return s + (x[1] === 'H2O' ? 0 : x[0] * (conta(x[1]).a.H || 0)); }, 0); }); eq(m[1] + ' ' + m[2], se.join(' '), h.id + ' H senza acqua'); m = /Controllo con O: .*?(\d+) a sinistra, .*?(\d+) a destra/.exec(mt[3]); if (m) eq(m[1], m[2], h.id + ' O'); }
 /* da vuota, un passo alla volta, sempre nell'ordine delle slide */
 var s = C.vuota(h), giri = 0, prima = 0; while (!C.controlla(h, s).tutto && giri < 9) { var q = C.controlla(h, s).passo; t(q > prima, h.id + ' i passi vanno avanti'); prima = q; s = C.avanza(h, s); giri++; } eq(JSON.stringify(s), JSON.stringify(h.sol), h.id + ' si arriva alla soluzione'); t(giri <= 4, h.id + ' al massimo quattro passi');
 /* stati a caso: i quattro controlli rifatti contando qui */
 for (var i = 0; i < 400; i++) {
  s = i % 9 === 0 ? { x: h.sol.x, y: h.sol.y, e: h.sol.e, q: i % 2 ? h.sol.q : dado(-14, 14), w: i % 3 ? h.sol.w : dado(-7, 7) } : { x: dado(1, 3), y: dado(1, 3), e: dado(-10, 10), q: dado(-14, 14), w: dado(-7, 7) }; var F = lato2(h, s), o = saldo(F), R = C.controlla(h, s), es = conta(h.E).a, A = s.x * conta(h.X).a[h.E] === s.y * conta(h.Y).a[h.E]; eq(JSON.stringify([C.lati(h, s).r, C.lati(h, s).p].map(function (l) { return l.map(String).sort(); })), JSON.stringify(F.map(function (l) { return l.map(String).sort(); })), h.id + ' lati');
  eq(R.atomi, A, h.id + ' atomi'); eq(R.masse, (o.O || 0) === 0 && (o.H || 0) === 0, h.id + ' masse'); eq(R.cariche, o.q === 0, h.id + ' cariche'); if (R.tutto) { t(torna(F), h.id + ' tutto a posto vuol dire bilanciata ' + JSON.stringify(s)); eq(s.e, (NO[h.Y] - NO[h.X]) * s.x * conta(h.X).a[h.E], h.id + ' elettroni'); } else t(!(torna(F) && s.e === (NO[h.Y] - NO[h.X]) * s.x * conta(h.X).a[h.E]), h.id + ' non a posto, ma bilanciata: ' + JSON.stringify(s));
  for (var k = 0; k < 6 && !C.controlla(h, s).tutto; k++) s = C.avanza(h, s); t(C.controlla(h, s).tutto && torna(lato2(h, s)), h.id + ' da uno stato qualunque si arriva in fondo');
 }
});

/* ---------- 2. somme scritte a mano ---------- */
var SOMME = {
 s24: 'NO₃⁻ + 3 Ag + 4 H⁺ → NO + 3 Ag⁺ + 2 H₂O', s33: '4 NO₃⁻ + 3 S + 4 H⁺ → 4 NO + 3 SO₂ + 2 H₂O', 'P3.10': 'MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O', 'P3.6': '2 MnO₄⁻ + 5 H₂O₂ + 6 H⁺ → 2 Mn²⁺ + 5 O₂ + 8 H₂O', 'P3.5': '2 CrO₄²⁻ + 3 H₂C₂O₄ + 10 H⁺ → 2 Cr³⁺ + 6 CO₂ + 8 H₂O',
 'P3.8a': 'Cr₂O₇²⁻ + 6 Fe²⁺ + 14 H⁺ → 2 Cr³⁺ + 6 Fe³⁺ + 7 H₂O', 'C-12012024-4': 'Cr₂O₇²⁻ + 2 NH₄⁺ + 6 H⁺ → 2 Cr³⁺ + N₂ + 7 H₂O', e3c: 'NO₃⁻ + 3 Fe²⁺ + 4 H⁺ → NO + 3 Fe³⁺ + 2 H₂O', 'P3.8b': '2 MnO₄⁻ + 6 I⁻ + 4 H₂O → 2 MnO₂ + 3 I₂ + 8 OH⁻', 'P3.8c': '3 Br₂ + 6 OH⁻ → 5 Br⁻ + BrO₃⁻ + 3 H₂O',
 e3e: '2 NO₃⁻ + 3 H₂O₂ → 2 NO + 3 O₂ + 2 OH⁻ + 2 H₂O', e3f: '3 Cl₂ + 6 OH⁻ → 5 Cl⁻ + ClO₃⁻ + 3 H₂O', s19: '3 Cu²⁺ + I⁻ + 6 OH⁻ → 3 Cu + IO₃⁻ + 3 H₂O', e3a: 'Cu²⁺ + Zn → Cu + Zn²⁺', e3b: '2 Ag⁺ + Cu → 2 Ag + Cu²⁺', e3d: '2 Cu²⁺ + 2 I⁻ → 2 Cu⁺ + I₂'
};
eq(C.COP.map(function (c) { return c.id; }).sort().join(), Object.keys(SOMME).sort().join(), 'elenco delle coppie');
C.COP.forEach(function (c) {
 var M = leggi(SOMME[c.id]), F = C.finale(c), E = [F.r, F.p], m = C.mult(c); eq(chiave(E), chiave(M), c.id); t(torna(M) && minimi(M), c.id + ' scritta a mano giusta'); eq(m.kr * c.R.n, m.ko * c.O.n, c.id + ' elettroni pari'); eq(mcd(m.kr, m.ko), 1, c.id + ' multipli minimi'); eq(c.R.tipo + c.O.tipo, 'riduzioneossidazione', c.id);
 var gr = gauss(M[0].map(function (x) { return x[1]; }), M[1].map(function (x) { return x[1]; })); if (gr) eq(gr.join(), M[0].concat(M[1]).map(function (x) { return x[0]; }).join(), c.id + ' = Gauss');
 var T = C.metodoSomma(c), J = T.join(' '), k; conti(J, c.id); t(J.indexOf('Ossidante: <b>') > 0 && J.indexOf('Riducente: <b>') > 0, c.id); eq(piana(/Ossidante: <b>([^<]+)</.exec(J)[1]), c.rid[0], c.id + ' ossidante'); eq(piana(/Riducente: <b>([^<]+)</.exec(J)[1]), c.oss[0], c.id + ' riducente');
 k = /Controllo: carica (\S+) e (\S+)\./.exec(J); eq(k[1], k[2], c.id + ' carica'); eq(+k[1].replace('−', '-'), M[0].reduce(function (s, x) { return s + x[0] * conta(x[1]).q; }, 0), c.id + ' valore della carica');
 for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) {
  var S = C.somma(c, a, b), G = [S.grezza.r, S.grezza.p], Q = [S.semplice.r, S.semplice.p], e1 = [leggi(MANO[c.R.id]), a], e2 = [leggi(MANO[c.O.id]), b], at = [{}, {}]; [e1, e2].forEach(function (z) { z[0].forEach(function (l, i) { l.forEach(function (x) { at[i][x[1]] = (at[i][x[1]] || 0) + x[0] * z[1]; }); }); });
  G.forEach(function (l, i) { eq(l.map(function (x) { return x[1] + x[0]; }).sort().join(), Object.keys(at[i]).map(function (f) { return f + at[i][f]; }).sort().join(), c.id + ' somma ' + a + ' ' + b); }); eq(S.ced, b * c.O.n, 'ceduti'); eq(S.acq, a * c.R.n, 'acquistati'); eq(S.pari, a * c.R.n === b * c.O.n, 'pari'); eq(S.minimo, a === m.kr && b === m.ko, c.id + ' minimo'); t(torna(Q), c.id + ' semplificata bilanciata'); t(Q[0].every(function (x) { return Q[1].every(function (y) { return x[1] !== y[1]; }); }), c.id + ' nessuna specie da due parti'); t(Q[0].concat(Q[1]).some(function (x) { return x[1] === 'e^-'; }) === !S.pari, c.id + ' elettroni rimasti solo se non sono pari'); if (S.pari) eq(chiave([S.fine.r, S.fine.p]), chiave(M), c.id + ' anche con multipli più grandi');
 }
 if (c.mol) { var X = leggi(C.molecolare(c)); t(torna(X), c.id + ' molecolare'); }
});
eq(chiave(leggi(C.molecolare(C.cop('s24')))), chiave(leggi('3 Ag + 4 HNO₃ → 3 AgNO₃ + NO + 2 H₂O')), 'slide 9, p. 27'); eq(chiave(leggi(C.molecolare(C.cop('s33')))), chiave(leggi('4 HNO₃ + 3 S → 4 NO + 3 SO₂ + 2 H₂O')), 'slide 9, p. 34');

/* ---------- 3. metodo diretto: coefficienti delle slide e dei compiti ---------- */
var ATT = { 'd-s': '4,3,4,3,2', 'd-i': '1,10,2,10,4', 'd-ag': '3,4,3,1,2', 'd-b': '2,10,8,2,5,6,8', 'd-c': '6,5,28,6,5,16,14', 'd-d': '3,1,6,3,1,6,3', 'd-e': '5,3,24,5,3,3,12', 'd-f': '1,6,7,3,1,1,7', 'd-g': '1,4,1,1,2', 'P3.7': '4,8,3,1,4,4', 'C-30012026-2': '3,4,1,3,4', 'd-dis': '1,2,1,1,1', 'd-sin': '1,5,6,3,6,3' };
/* chi si ossida e chi si riduce, da quale a quale numero, a mano */
var CHI = { 'd-s': 'S 0 4 N 5 2', 'd-i': 'I 0 5 N 5 4', 'd-ag': 'Ag 0 1 N 5 2', 'd-b': 'I -1 0 Mn 7 2', 'd-c': 'S -2 4 Mn 7 2', 'd-d': 'I -1 5 Cu 2 0', 'd-e': 'Al 0 3 Mn 7 2', 'd-f': 'Fe 2 3 Cr 6 3', 'd-g': 'Cl -1 0 Mn 4 2', 'P3.7': 'I -1 0 S 6 -2', 'C-30012026-2': 'Sn 0 4 N 5 2', 'd-dis': 'Cl 0 1 Cl 0 -1', 'd-sin': 'I -1 0 I 5 0' };
var ELE = { 'd-s': 12, 'd-i': 10, 'd-ag': 3, 'd-b': 10, 'd-c': 30, 'd-d': 6, 'd-e': 15, 'd-f': 6, 'd-g': 2, 'P3.7': 8, 'C-30012026-2': 12, 'd-dis': 1, 'd-sin': 5 };
eq(C.DIR.map(function (q) { return q.id; }).sort().join(), Object.keys(ATT).sort().join(), 'elenco del metodo diretto');
C.DIR.forEach(function (q) {
 var s = q.sol, c = s.c, E = leggi(C.eqDir(q, c)), g0 = gauss(q.r, q.p); eq(c.join(), ATT[q.id], q.id); t(torna(E) && minimi(E), q.id + ' bilanciata'); if (g0) eq(g0.join(), ATT[q.id], q.id + ' = Gauss'); eq([q.O.E, q.O.nx, q.O.ny, q.R.E, q.R.nx, q.R.ny].join(' '), CHI[q.id], q.id + ' chi cambia'); eq(s.m / s.div, ELE[q.id], q.id + ' elettroni passati');
 eq(s.ko * q.O.n, s.kr * q.R.n, q.id + ' pari'); eq(s.m, q.O.n * q.R.n / mcd(q.O.n, q.R.n), q.id + ' m.c.m.'); var T = C.metodoDir(q), J = T.join(' '), m; conti(J, q.id); t(T.length <= 9, q.id + ' passi non troppi: ' + T.length); eq(chiave(leggi(/<b>([^<]*→[^<]*)<\/b>/.exec(T[T.length - 1])[1])), chiave(E), q.id + ' ultima riga'); m = /Controllo con O: (\d+) e (\d+)/.exec(J); eq(m[1], m[2], q.id + ' O'); eq(+m[1], E[0].reduce(function (s, x) { return s + x[0] * (conta(x[1]).a.O || 0); }, 0), q.id + ' O contati');
 /* ogni riga "K: 12 a sinistra, quindi 6 K₂SO₄" rifatta con i coefficienti prima di dividere */
 var K = {}; q.r.concat(q.p).forEach(function (f, i) { K[f] = c[i] * s.div; }); s.passi.forEach(function (p) { var a = 0, b = 0; q.r.forEach(function (f) { a += K[f] * (conta(f).a[p.e] || 0); }); q.p.forEach(function (f) { b += K[f] * (conta(f).a[p.e] || 0); }); eq(a, b, q.id + ' ' + p.e); eq(p.k, K[p.f], q.id + ' ' + p.f); });
 T.forEach(function (r) { var m = /^<b>(\w+)<\/b>: .*, quindi (\d+) (\S+?)( \(in parte.*)?\.$/.exec(r); if (m) { eq(+m[2], K[piana(m[3])], q.id + ' ' + r); t(!!conta(m[3]).a[m[1]], q.id + ' c’è ' + m[1]); } }); m = /Coefficienti di chi cambia: (.*?)\./.exec(J)[1].split(/, | e /).forEach(function (w) { var z = w.split(' '); eq(+z[0], K[piana(z[1])], q.id + ' ' + w); });
});
C.FERME.forEach(function (q) { var E = leggi(C.eqDir(q, q.sol.c)); t(torna(E), q.id); });

/* ---------- 4. domande rilette dal testo ---------- */
/* numero di ossidazione medio trovato qui: H +1, O −2 (perossidi −1), alogeni −1 se non legati a O, gli altri per differenza */
function nox(f, el) { var c = conta(f), k = Object.keys(c.a), s = c.q, FIS = { K: 1, Na: 1, Ag: 1, Ca: 2, Ba: 2, Zn: 2, Al: 3 }; if (k.length === 1) return c.q / c.a[el]; if (piana(f) === 'H2O2') return el === 'O' ? -1 : 1; var v = { H: 1, O: -2 }; k.forEach(function (e) { if (FIS[e]) v[e] = FIS[e]; }); if (!c.a.O || /^(Mn|Fe|Cr|Cu)Cl/.test(f)) ['Cl', 'I', 'Br'].forEach(function (e) { if (c.a[e]) v[e] = -1; }); if (/NO3/.test(f)) v.N = 5; if (/SO4/.test(f)) v.S = 6; if (v[el] !== undefined) return v[el]; k.forEach(function (e) { if (e !== el) { if (v[e] === undefined) throw new Error('n.o. di ' + e + ' in ' + f); s -= v[e] * c.a[e]; } }); return s / c.a[el]; }
[['HNO3', 'N', 5], ['KMnO4', 'Mn', 7], ['K2Cr2O7', 'Cr', 6], ['H2SnO3', 'Sn', 4], ['NaClO', 'Cl', 1], ['KIO3', 'I', 5], ['K2S', 'S', -2], ['Fe2(SO4)3', 'Fe', 3], ['Cr2(SO4)3', 'Cr', 3], ['MnO4^-', 'Mn', 7], ['NH4^+', 'N', -3], ['H2C2O4', 'C', 3], ['Cu(NO3)2', 'Cu', 2], ['H2SO4', 'S', 6], ['CaCO3', 'C', 4]].forEach(function (x) { eq(nox(x[0], x[1]), x[2], 'n.o. di ' + x[1] + ' in ' + x[0]); });
/* chi cambia in un'equazione intera → [[elemento, da, a, specie, prodotto]...] */
function cambi(E) { var o = []; E[0].forEach(function (x) { Object.keys(conta(x[1]).a).forEach(function (e) { E[1].forEach(function (y) { if (e === 'O' && !(x[1] === 'H2O2' && y[1] === 'O2')) return; /* l'ossigeno cambia solo da H₂O₂ a O₂ */ if (conta(y[1]).a[e] && nox(x[1], e) !== nox(y[1], e)) o.push([e, nox(x[1], e), nox(y[1], e), x[1], y[1]]); }); }); }); return o; }
function semiDaTesto(T, z) { for (var k in MANO) { var M = leggi(MANO[k]), p = k.replace('|b', '').split('>'); if (p[0] === z[0] && p[1] === z[1] && (/OH⁻/.test(MANO[k]) === (z[2] === 'basico') || !/H₂O|H⁺/.test(MANO[k]))) return M; } return null; }
function quanti(M, f) { var o = 0; M.forEach(function (l, i) { l.forEach(function (x) { if (x[1] === f) o += (i ? 1 : -1) * x[0]; }); }); return o; }
var visti = {}, primo = {}, spec = {};
for (var i = 0; i < 13500; i++) {
 var tipo = C.TIPI[i % C.TIPI.length], q = C.domanda(rnd, tipo), T = q.testo.replace(/<\/?b>/g, ''), m, E, x, sp = [].concat(q.spiega).join(' '); visti[tipo] = (visti[tipo] || 0) + 1; eq(q.tipo, tipo, 'tipo'); t(!/undefined|NaN(?!O)|null/.test(T + sp), tipo + ': ' + T + ' | ' + sp); conti(sp, tipo);
 if (q.opzioni) {
  var V = q.opzioni.map(function (o) { return o[0]; }), g1 = V.indexOf(q.giusta); eq(V.filter(function (v, k) { return V.indexOf(v) === k; }).length, V.length, tipo + ' opzioni ripetute: ' + V.join(' | ')); t(g1 >= 0, tipo + ' la giusta c’è'); t(V.length >= 4, tipo + ' almeno quattro: ' + T); primo[tipo] = primo[tipo] || {}; primo[tipo][tipo === 'tipo' ? q.giusta : g1] = (primo[tipo][tipo === 'tipo' ? q.giusta : g1] || 0) + 1;
  /* la giusta non è l'unica che compare anche "dall'altra parte" */
  if (/^(elettroni|cariche|acqua)$/.test(tipo)) { var dop = V.filter(function (v) { return V.indexOf(/sinistra/.test(v) ? v.replace('sinistra', 'destra') : v.replace('destra', 'sinistra')) >= 0; }); eq(dop.length, 4, tipo + ' due coppie: ' + V.join(' | ')); t(dop.indexOf(q.giusta) >= 0, tipo); }
 }
 if (tipo === 'elettroni') { m = /semireazione (\S+) → (\S+?)(?:, in ambiente (acido|basico))?, con/.exec(T); E = semiDaTesto(T, [piana(m[1]), piana(m[2]), m[3]]); t(!!E, T); x = quanti(E, 'e^-'); eq(q.giusta, Math.abs(x) + ' e⁻ a ' + (x < 0 ? 'sinistra' : 'destra'), T); t(!!m[3] === /H₂O|H⁺|OH⁻/.test(sp + MANO[Object.keys(MANO).filter(function (k) { return leggi(MANO[k]).join() === E.join(); })[0]]), 'ambiente scritto se serve: ' + T); }
 if (tipo === 'cariche' || tipo === 'acqua') {
  E = leggi(/a posto: (.+? → .+?)\. /.exec(T)[1]); x = saldo(E); if (tipo === 'cariche') { m = /In ambiente (acido|basico)/.exec(T)[1]; var car = m === 'acido' ? 1 : -1, z = x.q / car, nome = m === 'acido' ? 'H⁺' : 'OH⁻'; /* z > 0: a sinistra c'è carica di quel segno in più, si aggiunge a destra */ eq(q.giusta, Math.abs(z) + ' ' + nome + ' a ' + (z > 0 ? 'destra' : 'sinistra'), T); }
  else { eq(x.q, 0, 'cariche a posto: ' + T); eq(x.H, 2 * x.O, 'manca proprio acqua: ' + T); eq(q.giusta, Math.abs(x.O) + ' H₂O a ' + (x.O > 0 ? 'destra' : 'sinistra'), T); }
 }
 if (tipo === 'mult') { m = /Riduzione: (.+?)\. Ossidazione: (.+?)\. Prima/.exec(T); var r1 = leggi(m[1]), o1 = leggi(m[2]); t(torna(r1) && torna(o1), T); x = q.opzioni.filter(function (o) { var w = /riduzione × (\d+), ossidazione × (\d+)/.exec(o[1]); return -w[1] * quanti(r1, 'e^-') === w[2] * quanti(o1, 'e^-'); }); eq(x.length, 1, 'una sola: ' + T); eq(x[0][0], q.giusta, T); m = / Così gli elettroni sono (\d+) ceduti e (\d+) /.exec(sp); eq(m[1], m[2], sp); eq(+m[1], -q.giusta.split(' ')[0] * quanti(r1, 'e^-'), sp); }
 if (tipo === 'coef') { m = /Bilancia (.+? → .+?)(?: in ambiente (acido|basico))?, con .*coefficiente di (\S+?)(?: \(che si trova (a sinistra|a destra)\))?\?/.exec(T); t(!!m, T); E = null; for (var k in SOMME) { var c = C.cop(k); if (piana(C.nomeCop(c)) === piana(m[1]) && (c.amb || undefined) === m[2]) { t(!E || chiave(E) === chiave(leggi(SOMME[k])), 'testo ambiguo: ' + T); E = leggi(SOMME[k]); } } x = quanti(E, piana(m[3])); eq(q.numero, Math.abs(x), T); if (m[4]) eq(m[4], x < 0 ? 'a sinistra' : 'a destra', T); else t(E[0].concat(E[1]).filter(function (z) { return z[1] === piana(m[3]); }).length === 1, T); eq(!!m[4], /^(H⁺|OH⁻|H₂O)$/.test(m[3]), T); }
 if (tipo === 'chi') { E = leggi(/Nella reazione (.+? → .+?) (?:l’|il )/.exec(T)[1]); t(torna(E), T); x = cambi(E); m = /l’ossidante/.test(T); x = x.filter(function (z) { return m ? z[2] < z[1] : z[2] > z[1]; }); t(x.length >= 1, T); t(x.every(function (z) { return z[3] === q.giusta; }), T + ' ' + JSON.stringify(x) + ' ' + q.giusta); }
 if (tipo === 'diretto') { m = /Bilancia (.+? → .+?) con .*coefficiente di (\S+)\?/.exec(T); E = leggi(m[1]); x = null; C.DIR.forEach(function (z) { if (chiave([z.r.map(function (f) { return [1, f]; }), z.p.map(function (f) { return [1, f]; })]) === chiave(E)) x = ATT[z.id].split(',').map(Number)[z.r.concat(z.p).indexOf(piana(m[2]))]; }); eq(q.numero, x, T); spec[x] = (spec[x] || 0) + 1; }
 if (tipo === 'quanti') { E = leggi(/Nella reazione (.+? → .+?) quanti/.exec(T)[1]); t(torna(E), T); x = cambi(E).filter(function (z) { return z[2] > z[1]; })[0]; /* elettroni ceduti = salto × atomi ossidati, contati nel prodotto */ var at1 = E[1].filter(function (z) { return z[1] === x[4]; })[0][0] * conta(x[4]).a[x[0]]; if (cambi(E).some(function (z) { return z[4] === x[4] && z[2] < z[1] && z[0] === x[0]; })) at1 = E[0].filter(function (z) { return z[1] === x[3]; })[0][0] * conta(x[3]).a[x[0]]; eq(q.numero, (x[2] - x[1]) * at1, T); t(sp.indexOf('<b>' + q.numero + ' e⁻</b>') > 0, sp); }
 if (tipo === 'tipo') { E = leggi(/ossidazione: (.+? → .+?) è$/.exec(T)[1]); t(torna(E), T); x = cambi(E); var su = x.filter(function (z) { return z[2] > z[1]; })[0], giu = x.filter(function (z) { return z[2] < z[1]; })[0]; eq(q.giusta, !x.length ? 'ferma' : su[3] === giu[3] ? 'dismutazione' : su[4] === giu[4] ? 'sinproporzionamento' : 'redox', T); if (!x.length) { m = sp.match(/\b[A-Z][a-z]? [+−]?\d\b/g); t(m && m.length >= 3, sp); m.forEach(function (w) { var z = w.split(' '), f = E[0].concat(E[1]).filter(function (y) { return conta(y[1]).a[z[0]]; }); t(f.length > 1 && f.every(function (y) { return nox(y[1], z[0]) === +z[1].replace('−', '-'); }), w + ' in ' + T); }); } }
}
C.TIPI.forEach(function (k) { t(visti[k] > 1000, k + ' visto ' + visti[k]); if (primo[k]) { var tot = 0, mx = 0; for (var z in primo[k]) { tot += primo[k][z]; mx = Math.max(mx, primo[k][z]); } t(mx / tot < 0.5, k + ': la giusta non sta sempre nello stesso posto ' + JSON.stringify(primo[k])); } });
console.log(ok + ' OK, ' + no + ' errori'); if (no) process.exit(1);
