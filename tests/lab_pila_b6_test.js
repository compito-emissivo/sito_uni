/* Laboratorio della pila (B6): Nernst, scarica, masse e reazioni rifatti qui da zero; risultati dei compiti in forma chiusa; domande a caso. */
'use strict';
var X = require('../materie/chimica/b6/lab_pila.js')._core, ok = 0, ko = 0, F = 96485, k0 = 0.0592;
function t(n, c) { if (c) ok++; else { ko++; console.log('FALLITO: ' + n); } }
function vic(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-6) * Math.max(Math.abs(b), 1e-300)); }
function ass(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= e); }
var log = Math.log10, MASSE = { Ag: 107.87, Cu: 63.546, Ni: 58.693, Co: 58.933, Fe: 55.845, Zn: 65.38, Al: 26.982 };
/* semicelle scritte a mano: E°, n, ossidati e ridotti disciolti [coefficiente] */
var T = { ag: [0.80, 1, [1], []], fe32: [0.77, 1, [1], [1]], cu: [0.34, 2, [1], []], cu21: [0.153, 1, [1], [1]], h: [0, 2, [2], []], ni: [-0.25, 2, [1], []], co: [-0.28, 2, [1], []], fe2: [-0.44, 2, [1], []], zn: [-0.76, 2, [1], []], al: [-1.66, 3, [1], []], io3: [1.085, 6, [1, 6], [1]], ha: [0, 2, [2], []] };
function E(id, c, E0) { var q = T[id], s = 0, i = 0; q[2].forEach(function (n) { s -= n * log(c[i++]); }); q[3].forEach(function (n) { s += n * log(c[i++]); }); return (E0 === undefined ? q[0] : E0) - k0 / q[1] * s; }
X.COPPIE.forEach(function (c) { var q = T[c.id]; t('coppia nota ' + c.id, !!q); t('E° e n di ' + c.id, q[0] === c.E0 && q[1] === c.n); });
function Lt(id, c, V, o) { return { id: id, c: c, V: V, E0: o && o.E0, Ka: o && o.Ka }; }

/* ---- atomi e cariche: ogni semireazione e reazione complessiva è bilanciata ---- */
var PEDICI = '₀₁₂₃₄₅₆₇₈₉';
function conta(sp) { // "IO₃⁻" → {I:1, O:3, carica:-1}
 var o = { carica: 0 }, m = /([²³]?)([⁺⁻])$/.exec(sp); if (m) { o.carica = (m[2] === '⁺' ? 1 : -1) * (m[1] === '²' ? 2 : m[1] === '³' ? 3 : 1); sp = sp.slice(0, m.index); } if (sp === 'e') return o;
 sp.replace(/([A-Z][a-z]?)([₀-₉]*)/g, function (_, e, n) { o[e] = (o[e] || 0) + (n ? parseInt(n.split('').map(function (c) { return PEDICI.indexOf(c); }).join(''), 10) : 1); return ''; }); return o;
}
function somma(lato) { var o = {}; lato.split(' + ').forEach(function (z) { z = z.replace(/ \((catodo|anodo)\)/, '').trim(); var m = /^(\d+) (.+)$/.exec(z), k = m ? +m[1] : 1, q = conta(m ? m[2] : z); for (var e in q) o[e] = (o[e] || 0) + k * q[e]; }); Object.keys(o).forEach(function (e) { if (!o[e]) delete o[e]; }); return JSON.stringify(Object.keys(o).sort().map(function (e) { return [e, o[e]]; })); }
function bilanciata(r) { var p = r.split(' → '); return p.length === 2 && somma(p[0]) === somma(p[1]); }
t('il controllo del bilancio funziona', bilanciata('2 H⁺ + 2 e⁻ → H₂') && !bilanciata('Cu²⁺ + e⁻ → Cu') && !bilanciata('Fe³⁺ + Ag → Fe²⁺ + 2 Ag⁺'));
X.COPPIE.forEach(function (a) { [false, true].forEach(function (o) { t('semireazione ' + a.id, bilanciata(X.semireazione(a.id, o))); }); X.COPPIE.forEach(function (b) { var r = X.reazione(a.id, b.id); t('reazione ' + a.id + '/' + b.id + ': ' + r.testo, bilanciata(r.testo)); t('n di ' + a.id + '/' + b.id, r.n % a.n === 0 && r.n % b.n === 0 && r.n <= a.n * b.n); }); });
t('Fe con Fe³⁺ (esempio 26)', X.reazione('fe32', 'fe2').testo === '2 Fe³⁺ + Fe → 3 Fe²⁺'); t('Daniell', X.reazione('cu', 'zn').testo === 'Cu²⁺ + Zn → Cu + Zn²⁺');

/* ---- pile a caso: potenziali, catodo, scarica per bisezione, bilanci ---- */
var seme = 11; function rnd() { seme = (seme * 16807) % 2147483647; return (seme - 1) / 2147483646; } function caso(l) { return l[Math.floor(rnd() * l.length)]; }
var IDS = ['ag', 'fe32', 'cu', 'cu21', 'h', 'ni', 'co', 'fe2', 'zn', 'al', 'io3'], provate = 0;
for (var z = 0; z < 400; z++) {
 var ia = caso(IDS), ib = caso(IDS), mk = function (id) { return Lt(id, X.ioni(id).map(function () { return parseFloat(Math.pow(10, -3 + 3 * rnd()).toPrecision(3)); }), 0.1 + rnd()); }, a = mk(ia), b = mk(ib), P = X.prepara(a, b), Ea = E(ia, a.c), Eb = E(ib, b.c); if (Math.abs(Ea - Eb) < 0.003) continue; provate++;
 ass('E sx', P.Esx, Ea, 1e-9); ass('E dx', P.Edx, Eb, 1e-9); t('catodo', P.cat === (Ea > Eb ? 'sx' : 'dx')); ass('fem', P.fem, Math.abs(Ea - Eb), 1e-9); var c = P.cat === 'sx' ? a : b, an = c === a ? b : a, ne = X.reazione(c.id, an.id).n; ass('log K', P.logK, ne * (T[c.id][0] - T[an.id][0]) / k0, 1e-6);
 /* scarica: concentrazioni come funzioni di q */
 var conc = function (l, segno, q) { var w = T[l.id], i = 0; return w[2].map(function (n) { return l.c[i++] - segno * n * q / w[1] / l.V; }).concat(w[3].map(function (n) { return l.c[i++] + segno * n * q / w[1] / l.V; })); };
 var qmax = 1e9; [[c, 1], [an, -1]].forEach(function (k) { var w = T[k[0].id], i = 0; w[2].forEach(function (n) { if (k[1] > 0) qmax = Math.min(qmax, k[0].c[i] * k[0].V * w[1] / n); i++; }); w[3].forEach(function (n) { if (k[1] < 0) qmax = Math.min(qmax, k[0].c[i] * k[0].V * w[1] / n); i++; }); });
 var lo = 0, hi = qmax, dE = function (q) { var x = conc(c, 1, q), y = conc(an, -1, q); if (Math.min.apply(null, x.concat(y)) <= 0) return -1; return E(c.id, x) - E(an.id, y); }; for (var i = 0; i < 100; i++) { var m = (lo + hi) / 2; if (dE(m) > 0) lo = m; else hi = m; }
 vic('q di scarica ' + ia + '/' + ib, P.q, lo, 1e-6);
 [0.25, 0.7].forEach(function (f) { var s = X.stato(P, f), x = conc(c, 1, f * lo), y = conc(an, -1, f * lo), sx = s.conc[P.cat], sy = s.conc[P.an]; x.forEach(function (v, j) { vic('concentrazione al catodo', sx[j], v, 1e-5); }); y.forEach(function (v, j) { vic('concentrazione all’anodo', sy[j], v, 1e-5); }); ass('E durante la scarica', s.E, dE(f * lo), 1e-4); var mc = MASSE[X.coppia(c.id).el], ma = MASSE[X.coppia(an.id).el]; vic('massa catodo', s.masse.cat, mc ? f * lo / T[c.id][1] * mc : 0, 1e-4); vic('massa anodo', -s.masse.an, ma ? f * lo / T[an.id][1] * ma : 0, 1e-4); ass('log Q da Nernst', s.logQ, ne * (P.E0 - s.E) / k0, 1e-9); });
 /* alla fine Q = K (ricalcolato dalle concentrazioni) */
 var fine = X.stato(P, 1), lq = 0; [[c, P.cat, 1], [an, P.an, -1]].forEach(function (k) { var w = T[k[0].id], v = fine.conc[k[1]], i = 0, r = ne / w[1]; w[2].forEach(function (n) { lq -= k[2] * n * r * log(v[i++]); }); w[3].forEach(function (n) { lq += k[2] * n * r * log(v[i++]); }); }); ass('Q = K a pila scarica ' + ia + '/' + ib, lq, P.logK, 1e-3 * Math.max(1, Math.abs(P.logK))); t('E finale zero', fine.E === 0);
}
t('abbastanza pile provate', provate > 300);

/* ---- compiti: risultati in forma chiusa ---- */
function C(id) { var c = X.COMPITI.filter(function (q) { return q.id === id; })[0]; return X.prepara(X.lato(c.sx), X.lato(c.dx)); }
function fin(P, l, i) { return X.stato(P, 1).conc[l][i]; }
var K = Math.pow(10, 0.06 / k0), P1 = C('P6.23'), z1 = (K * 0.04 / 0.1 - 0.1 / 0.5) / (1 / 0.5 + K / 0.1); ass('P6.23 fem', P1.fem, 0.03 - 0.0296 * log(0.2 / 0.4), 1e-9); vic('P6.23 [Co²⁺]', fin(P1, 'sx', 0), (0.1 + z1) / 0.5, 1e-6); vic('P6.23 [Ni²⁺]', fin(P1, 'dx', 0), (0.04 - z1) / 0.1, 1e-6);
var P2 = C('P6.24'), z2 = (K * 0.04 / 0.2 - 0.1) / (1 + K / 0.2); vic('P6.24 tempo', P2.q * F / 0.4, 2 * z2 * F / 0.4, 1e-6);
var P3 = C('P6.25'); ass('P6.25 fem', P3.fem, 1.085 - k0 / 6 * log(0.4 / (0.004 * 1e-6)) - 0.8 - k0 * log(0.25), 1e-9); t('P6.25 catodo a sinistra', P3.cat === 'sx'); vic('P6.25 [Ag⁺]', fin(P3, 'dx', 0), 0.25 + 0.024, 1e-4); vic('P6.25 [H⁺]', fin(P3, 'sx', 1), 0.1 - 0.024, 1e-4);
var P4 = C('P6.26'); vic('P6.26 q', P4.q, 0.02 / 0.8, 1e-6); ass('P6.26 fem', P4.fem, k0 * log(2), 1e-9); vic('P6.26 tempo', P4.q * F / 0.5, 0.025 * F / 0.5, 1e-6);
var P5 = C('P6.27'), h5 = (-1.6e-5 + Math.sqrt(1.6e-5 * 1.6e-5 + 4 * 1.6e-5 * 2.2e-3)) / 2; ass('P6.27 fem', P5.fem, 0.34 + 0.0296 * log(0.15) - k0 * log(h5), 1e-5); var hf = fin(P5, 'sx', 0), xf = 2.2e-3 * 1.6e-5 / (hf + 1.6e-5); vic('P6.27 [H⁺] finale', hf, 0.3 + xf, 1e-5);
var P6 = C('P6.28'), n6 = 12.5 / 107.87; t('P6.28 catodo a sinistra', P6.cat === 'sx'); var s6 = X.stato(P6, n6 / P6.q); vic('P6.28 massa del catodo', s6.masse.cat, 12.5, 1e-6); vic('P6.28 massa dell’anodo', s6.masse.an, -n6 / 2 * 58.693, 1e-5); vic('P6.28 corrente', n6 * F / 7800, 1.433, 1e-3); ass('P6.28 fem dopo', s6.E, 1.05 + k0 * log(0.25 - n6) - 0.0296 * log(0.15 + n6 / 2), 1e-6);
var P7 = C('P6.29'); vic('P6.29 uguali', fin(P7, 'sx', 0), 0.112 / 1.2, 1e-5); vic('P6.29 uguali a destra', fin(P7, 'dx', 0), 0.112 / 1.2, 1e-5); ass('P6.29 fem', P7.fem, 0.0296 * log(0.5 / 0.012), 1e-9);
var P8 = C('P6.30'), k8 = Math.pow(10, -0.03 / k0), b8 = 0.27125 + 0.25 * k8, c8 = 0.25 * 0.02125 - 0.25 * k8 * 0.75, q8 = (-b8 + Math.sqrt(b8 * b8 - 4 * c8)) / 2; t('P6.30 catodo Fe', P8.cat === 'sx' && P8.E0 < 0); vic('P6.30 q', P8.q, q8, 1e-6);
var P9 = C('P6.31'); ass('P6.31 fem', P9.fem, 1.1 - 0.0296 * log(0.02), 1e-9); vic('P6.31 tempo', P9.q * F / 0.25, 0.5 * F / 0.25, 1e-6); vic('P6.31 [Zn²⁺]', fin(P9, 'sx', 0), 0.26, 1e-6);
var P10 = C('P6.32'); vic('P6.32', fin(P10, 'sx', 0), 0.0505, 1e-6); ass('P6.32 fem', P10.fem, 2 * k0, 1e-9); t('P6.32 anodo diluito', P10.an === 'sx');
var P11 = C('P6.33'), s11 = X.stato(P11, 900 / F / P11.q); vic('P6.33 Cu sciolto', s11.masse.an, -900 / F / 2 * 63.546, 1e-6); ass('P6.33 fem', P11.fem, 0.77 - k0 * log(0.2) - 0.34 - 0.0296 * log(0.2), 1e-9);
var P12 = C('es. 26'); ass('esempio 26: 1,21 V', P12.fem, 1.21, 0.005); var P13 = C('08/02/2023'); t('08/02/2023: catodo Fe', P13.cat === 'dx'); t('08/02/2023: pH finale quasi 0', Math.abs(-log(fin(P13, 'sx', 0))) < 0.02);
var DA = X.prepara(Lt('zn', [1], 1), Lt('cu', [1], 1)); vic('Daniell standard', DA.fem, 1.1); ass('K della Daniell (esempio 24)', DA.logK, 37.2, 0.05); var es28 = X.prepara(Lt('zn', [1], 1), Lt('cu', [0.001], 1)); ass('esempio 28', es28.fem, 1.01, 0.002); ass('esempio 27', X.prepara(Lt('cu', [0.01], 1), Lt('cu', [1], 1)).fem, 0.059, 0.001); ass('esempio 25 b', E('ni', [0.01]), -0.31, 0.005);
var pari = X.prepara(Lt('cu', [0.3], 1), Lt('cu', [0.3], 0.5)); t('semicelle identiche: niente pila', pari.cat === null && pari.s === null && X.stato(pari, 0.5).E === 0);

/* ---- testi del metodo ---- */
X.COMPITI.forEach(function (c) { var m = X.metodo(X.prepara(X.lato(c.sx), X.lato(c.dx)), c.I || 0.5).join(' '); t('metodo di ' + c.id, !/undefined|NaN|Infinity|null/.test(m) && /Faraday/.test(m)); var u = /fem = .* = ([\d,]+) V\./.exec(m); t('fem scritta in ' + c.id, !!u && Math.abs(parseFloat(u[1].replace(',', '.')) - C(c.id).fem) < 6e-4); });
t('P6.23 dice Q = K', /cioè Q = K/.test(X.metodo(C('P6.23'), 1).join(' '))); t('P6.31 dice chi si esaurisce', /si esaurisce Cu²⁺/.test(X.metodo(C('P6.31'), 1).join(' '))); t('P6.25 dice chi si esaurisce', /si esaurisce IO₃⁻/.test(X.metodo(C('P6.25'), 1).join(' ')));
(function () { var d = require('fs').readFileSync(__dirname + '/../materie/chimica/b6/dati.js', 'utf8'); X.COMPITI.forEach(function (c) { if (c.id[0] === 'P') t('voce ' + c.id, d.indexOf('b6-' + c.id) >= 0); }); })();

/* ---- 4000 domande: risposta rifatta ---- */
var visti = {};
for (z = 0; z < 4000; z++) {
 var q = X.domanda(rnd), e1 = E(q.sx.id, q.sx.c), e2 = E(q.dx.id, q.dx.c), cat = e1 > e2 ? 'sx' : 'dx', ana = cat === 'sx' ? 'dx' : 'sx', bene = false; visti[q.tipo] = (visti[q.tipo] || 0) + 1;
 if (/undefined|NaN|Infinity/.test(q.testo + q.spiega) || Math.abs(e1 - e2) < 0.015) { t('domanda pulita: ' + q.testo + q.spiega, false); continue; } if (q.opzioni && !q.opzioni.some(function (o) { return o[0] === q.giusta; })) { t('opzioni: ' + q.testo, false); continue; }
 if (q.tipo === 'catodo' || q.tipo === 'elettroni') bene = q.giusta === cat;
 else if (q.tipo === 'massa') { var id = q[q.lato].id; bene = q.giusta === (['fe32', 'h', 'cu21'].indexOf(id) >= 0 ? 'ug' : q.lato === cat ? 'su' : 'giu'); }
 else if (q.tipo === 'ponte') bene = q.giusta === (q.K ? cat : ana);
 else if (q.tipo === 'effetto') { var c2 = { sx: q.sx.c.slice(), dx: q.dx.c.slice() }; if (!q.volume) c2[q.lato][q.ione] *= 10; var d2 = E(q.sx.id, c2.sx) - E(q.dx.id, c2.dx), d1 = e1 - e2; bene = q.volume ? q.giusta === 'ug' : d1 * d2 > 0 && q.giusta === (Math.abs(d2) > Math.abs(d1) ? 'su' : 'giu'); }
 else if (q.tipo === 'fem' || q.tipo === 'conc') bene = Math.abs(q.numero - Math.abs(e1 - e2)) < 1e-9 && (q.tipo !== 'conc' || q.sx.id === q.dx.id);
 else if (q.tipo === 'faraday') { var l2 = q.su ? cat : ana, el = X.coppia(q[l2].id).el; bene = Math.abs(q.numero / (q.I * q.min * 60 / F / T[q[l2].id][1] * MASSE[el]) - 1) < 1e-3 && q.f < 1; }
 else if (q.tipo === 'k') { var cc = q[cat].id, aa = q[ana].id; bene = Math.abs(q.numero - X.reazione(cc, aa).n * (T[cc][0] - T[aa][0]) / k0) < 1e-6; }
 else if (q.tipo === 'fine') bene = q.giusta === 'e';
 if (!bene) t('domanda ' + q.tipo + ': ' + q.testo + ' → ' + (q.giusta || q.numero), false); else ok++;
}
t('tutti i tipi di domanda', Object.keys(visti).length === 10);

/* ---- lente: gli atomi depositati corrispondono agli elettroni passati ---- */
(function () { var r0 = Math.random, s = 5; Math.random = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; [['ag', 1], ['cu', 2], ['al', 3]].forEach(function (k) { var m = X.Micro(), c = X.coppia(k[0]); m.popola([7]); for (var i = 0; i < 3000; i++) m.passo(0.02, c, [7], 1); t('depositi di ' + k[0], Math.abs(m.conta() * k[1] - 60 * 3.2) <= 3 * k[1] + 2); for (i = 0; i < 3000; i++) m.passo(0.02, c, [7], -1); t('atomi sciolti di ' + k[0], Math.abs(m.conta()) <= 3); }); Math.random = r0; })();
console.log(ok + ' superati, ' + ko + ' falliti'); process.exit(ko ? 1 : 0);
