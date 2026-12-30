/* Analisi · Blocco 4 · Laboratori sui limiti di funzioni (lezioni 22–27).
 * (1) epsilon: ε e δ sul grafico. Si fissa ε (o M), si cerca δ (o x̄) e il grafico dice quali punti della striscia escono dalla banda;
 * (2) succ: due successioni a_n, b_n con lo stesso limite x₀ e valori di f che vanno a limiti diversi: il limite non esiste;
 * (3) palestra: limiti da calcolare (notevoli, f^g, infiniti a confronto, radici) con numeri sempre nuovi, più il controllo di un
 *     limite scritto dallo studente (tabella di valori, grafico e, dove possibile, valore esatto con gli sviluppi: AnCalc.limiteEsatto).
 * I δ massimi sono formule esatte; i test li ricontrollano campionando la funzione, e ricontrollano ogni domanda generata con un calcolo a parte. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var C = g.AnCalc || (typeof require !== 'undefined' ? require('../core/calc.js') : null);
var R = g.AnGraf || (typeof require !== 'undefined' ? require('../core/grafico.js') : null);
var PI = Math.PI, sin = Math.sin, cos = Math.cos, COL = R.COL, f3 = function (x) { return N.fmt(x, 3); }, f4 = function (x) { return N.fmt(x, 4); };

/* ================= 1 · ε e δ ================= */
/* p: punto ('x0' dai due lati, 'x0+' da destra, '+inf'); L: numero, 'inf' (+∞) oppure null (non esiste); dmax(ε o M) = δ più grande che va bene
 * (per x → +∞: x̄ più piccolo); nd = true se la funzione non è definita in x₀ */
var PRESET = [
 { id: 'quad', nome: 'x², x → 1', testo: 'x²', f: function (x) { return x * x; }, p: 'x0', x0: 1, L: 1, dmax: function (e) { return Math.sqrt(1 + e) - 1; }, vista: [-0.6, 2.6, -0.8, 3.4], nota: 'A destra di 1 la parabola è più ripida: è il lato destro a decidere δ = √(1 + ε) − 1.' },
 { id: 'senx', nome: 'sen x / x, x → 0', testo: 'sen(x)/x', f: function (x) { return x === 0 ? NaN : sin(x) / x; }, nd: true, p: 'x0', x0: 0, L: 1, vista: [-7, 7, -0.6, 1.6], nota: 'In 0 la funzione non è definita, ma il limite c\'è lo stesso: vale 1.' },
 { id: 'buco', nome: '3x − 1 con un valore sbagliato in 2', testo: '3x − 1 per x ≠ 2, f(2) = 1', f: function (x) { return x === 2 ? 1 : 3 * x - 1; }, f0: 1, p: 'x0', x0: 2, L: 5, dmax: function (e) { return e / 3; }, vista: [-1, 5, -2, 11], nota: 'f(2) = 1 non conta niente: nella definizione si toglie x = x₀. Il limite è 5, quindi f non è continua in 2.' },
 { id: 'xsen', nome: 'x·sen(1/x), x → 0', testo: 'x·sen(1/x)', f: function (x) { return x === 0 ? NaN : x * sin(1 / x); }, nd: true, p: 'x0', x0: 0, L: 0, vista: [-0.6, 0.6, -0.6, 0.6], nota: 'Oscilla infinite volte, ma |x sen(1/x)| ≤ |x|: δ = ε va sempre bene (carabinieri).' },
 { id: 'radice', nome: '√x, x → 0', testo: '√x', f: function (x) { return x < 0 ? NaN : Math.sqrt(x); }, p: 'x0', x0: 0, L: 0, dmax: function (e) { return e * e; }, vista: [-0.6, 2.4, -0.4, 1.6], nota: 'Contano solo gli x del dominio [0, +∞[. Vicino a 0 il grafico è verticale: serve δ = ε², molto più piccolo di ε.' },
 { id: 'segno', nome: 'x/|x|, x → 0', testo: 'x/|x|', f: function (x) { return x === 0 ? NaN : x / Math.abs(x); }, nd: true, p: 'x0', x0: 0, L: null, vista: [-2, 2, -2, 2], nota: 'Con ε < 1 nessuna banda contiene insieme −1 e 1: qualunque L tu scelga, δ non si trova.' },
 { id: 'segnod', nome: 'x/|x|, x → 0⁺ (solo da destra)', testo: 'x/|x|', f: function (x) { return x === 0 ? NaN : x / Math.abs(x); }, nd: true, p: 'x0+', x0: 0, L: 1, dmax: function () { return Infinity; }, vista: [-2, 2, -2, 2], nota: 'Guardando solo x > 0 la funzione vale sempre 1: il limite destro esiste anche se il limite non esiste.' },
 { id: 'cos1x', nome: 'cos(1/x), x → 0', testo: 'cos(1/x)', f: function (x) { return x === 0 ? NaN : cos(1 / x); }, nd: true, p: 'x0', x0: 0, L: null, vista: [-0.5, 0.5, -1.8, 1.8], nota: 'In ogni striscia attorno a 0 ci sono punti in cui f vale 1 e punti in cui vale −1. Vedi il laboratorio "Il limite non esiste".' },
 { id: 'inv2', nome: '1/x², x → 0 (limite +∞)', testo: '1/x²', f: function (x) { return x === 0 ? NaN : 1 / (x * x); }, nd: true, p: 'x0', x0: 0, L: 'inf', dmax: function (M) { return 1 / Math.sqrt(M); }, vista: [-2.5, 2.5, -2, 14], nota: 'Al posto di ε c\'è M: fissato M serve δ con f(x) ≥ M. Qui δ = 1/√M.' },
 { id: 'atan', nome: 'arctg x, x → +∞', testo: 'arctg x', f: Math.atan, p: '+inf', L: PI / 2, dmax: function (e) { return Math.tan(PI / 2 - e); }, vista: [-3, 25, -0.8, 2.4], nota: 'Il limite π/2 non viene mai raggiunto: f(x) < π/2 sempre, quindi il limite è (π/2)⁻.' },
 { id: 'senxinf', nome: 'sen x / x, x → +∞', testo: 'sen(x)/x', f: function (x) { return x === 0 ? NaN : sin(x) / x; }, nd: true, p: '+inf', x0: 0, L: 0, vista: [-2, 40, -0.6, 1.4], nota: 'La stessa formula, un altro punto: per x → 0 il limite è 1, per x → +∞ è 0. Dopo x̄ = 1/ε si è sicuri.' },
 { id: 'x2sen', nome: 'x(2 + sen x), x → +∞ (limite +∞)', testo: 'x(2 + sen x)', f: function (x) { return x * (2 + sin(x)); }, p: '+inf', L: 'inf', vista: [-3, 25, -8, 60], nota: 'Non è crescente, ma x(2 + sen x) ≥ x: con x̄ = M si è sicuri (confronto a 2).' },
 { id: 'xseninf', nome: 'x·sen x, x → +∞', testo: 'x·sen x', f: function (x) { return x * sin(x); }, p: '+inf', L: null, vista: [-3, 45, -45, 45], nota: 'Supera ogni M, ma poi torna sempre a 0 e scende sotto −M: non tende a +∞, il limite non esiste.' }
];
function preset(id) { return PRESET.filter(function (p) { return p.id === id; })[0]; }
function dentro(P, L, e, y) { return L === 'inf' ? y >= e : L === '-inf' ? y <= -e : Math.abs(y - L) <= e + 1e-12; }
/* cerca un x della striscia (nel dominio, x ≠ x₀) che esce dalla banda; null se non ne trova */
function esce(P, L, e, r) {
 var best = null, i, x, y, f = P.f;
 function prova(x) { if (best !== null) return; y = f(x); if (y === y && !dentro(P, L, e, y)) best = x; }
 if (P.p === '+inf') { prova(r); for (i = 1; i <= 6000; i++) prova(r + i * 0.0217); for (i = 1; i <= 3000; i++) prova((Math.abs(r) + 100) * Math.pow(1.006, i)); return best; }
 var lati = P.p === 'x0+' ? [1] : P.p === 'x0-' ? [-1] : [1, -1];
 lati.forEach(function (s) { prova(P.x0 + s * r); for (i = 1; i <= 4000; i++) prova(P.x0 + s * r * i / 4001); for (i = 1; i <= 4000; i++) prova(P.x0 + s * r * Math.pow(0.9965, i)); });
 return best;
}
/* più grande δ (o più piccolo x̄) che va bene: formula esatta, altrimenti ricerca numerica; null se non esiste */
function raggio(P, L, e) {
 if (L === P.L && P.dmax) return P.dmax(e); var lo, hi, m, k;
 if (P.p === '+inf') { hi = 1e4; if (esce(P, L, e, hi) !== null) return null; lo = -50; if (esce(P, L, e, lo) === null) return lo; for (k = 0; k < 40; k++) { m = (lo + hi) / 2; if (esce(P, L, e, m) === null) hi = m; else lo = m; } return hi; }
 lo = 1e-6; if (esce(P, L, e, lo) !== null) return null; hi = 50; if (esce(P, L, e, hi) === null) return Infinity; for (k = 0; k < 40; k++) { m = Math.sqrt(lo * hi); if (esce(P, L, e, m) === null) lo = m; else hi = m; } return lo;
}
function dirL(L) { if (L === null) return 'non esiste'; if (L === 'inf') return '+∞'; if (L === '-inf') return '−∞'; if (Math.abs(L - PI / 2) < 1e-12) return 'π/2'; return f3(L); }
function dirP(P) { return P.p === '+inf' ? 'x → +∞' : 'x → ' + f3(P.x0) + (P.p === 'x0+' ? '⁺' : P.p === 'x0-' ? '⁻' : ''); }

/* definizioni: tutte le combinazioni punto × valore */
var PUNTI = { '+∞': '∃x̄ : ∀x ∈ D, x ≥ x̄', '−∞': '∃x̄ : ∀x ∈ D, x ≤ x̄', 'x₀': '∃δ > 0 : ∀x ∈ D, x₀ − δ ≤ x ≤ x₀ + δ, x ≠ x₀', 'x₀⁺': '∃δ > 0 : ∀x ∈ D, x₀ < x ≤ x₀ + δ', 'x₀⁻': '∃δ > 0 : ∀x ∈ D, x₀ − δ ≤ x < x₀' };
var VALORI = { '+∞': ['∀M > 0', 'f(x) ≥ M'], '−∞': ['∀M > 0', 'f(x) ≤ −M'], 'L': ['∀ε > 0', 'L − ε ≤ f(x) ≤ L + ε'], 'L⁺': ['∀ε > 0', 'L < f(x) ≤ L + ε'], 'L⁻': ['∀ε > 0', 'L − ε ≤ f(x) < L'] };
function definizione(p, v, scambiata) { var a = PUNTI[p], w = VALORI[v], i = a.indexOf(':'); return scambiata ? a.slice(0, i).trim() + ' : ' + w[0] + ',' + a.slice(i + 1) + ' ⇒ ' + w[1] : w[0] + ' ' + a + ' ⇒ ' + w[1]; }
function genDef() {
 var P = Object.keys(PUNTI), V = Object.keys(VALORI), p = U.pick(P), v = U.pick(V), giusta = definizione(p, v);
 var d = [definizione(U.pick(P.filter(function (x) { return x !== p; })), v), definizione(p, U.pick(V.filter(function (x) { return x !== v; }))), definizione(p, v, true)], o = U.opzioni(giusta, d);
 return { tipo: 'def', tool: 'edef', opz: o.opz, ok: o.ok, p: p, v: v, testo: 'Quale scrittura è la definizione di lim_{x→' + p + '} f(x) = ' + v + '?', sol: giusta + '. Prima si fissa quanto vicino vuoi stare al valore (' + VALORI[v][0] + '), poi si trova quanto vicino al punto devi andare: se l\'ordine è scambiato la frase dice un\'altra cosa.' };
}
function genRaggio() {
 var P = U.pick(PRESET.filter(function (p) { return p.dmax && p.id !== 'segnod'; })), e = P.L === 'inf' ? U.pick([4, 9, 16, 25, 100]) : U.pick(P.id === 'atan' ? [0.1, 0.2, 0.25, 0.5] : [0.1, 0.2, 0.3, 0.5, 0.6, 0.75]), r = P.dmax(e), inf = P.p === '+inf';
 var vals = inf ? [r * 0.45, r * 0.8, r * 1.03, r * 2.2] : [r * 0.35, r * 0.96, r * 1.35, r * 2.5], ok = 2 - (inf ? 0 : 1), testi = vals.map(function (v) { return (inf ? 'x̄ = ' : 'δ = ') + f3(v); }), ord = testi.slice(), giusta = testi[ok];
 return { tipo: 'raggio', tool: 'edelta', preset: P.id, eps: e, vals: vals, opz: ord, ok: ord.indexOf(giusta), giusto: vals[ok],
  testo: 'f(x) = ' + P.testo + ', ' + dirP(P) + ', limite ' + dirL(P.L) + '. Fissato ' + (P.L === 'inf' ? 'M' : 'ε') + ' = ' + f3(e) + ', qual è ' + (inf ? 'il più piccolo x̄' : 'il più grande δ') + ' tra questi che va bene?',
  sol: 'Si risolve ' + (P.L === 'inf' ? 'f(x) ≥ M' : '|f(x) − L| ≤ ε') + ': serve ' + (inf ? 'x̄ ≥ ' : 'δ ≤ ') + f4(r) + '. ' + P.nota };
}
function genValore() {
 var P = U.pick(PRESET), giusta = P.L === null ? 'non esiste' : dirL(P.L), d = U.mescola(['0', '1', '+∞', 'non esiste', '5', 'π/2', '−1']), f0 = P.f0 !== undefined ? [f3(P.f0)] : [];
 var o = U.opzioni(giusta, f0.concat(giusta === 'non esiste' ? [] : ['non esiste']).concat(d));
 return { tipo: 'valore', tool: 'evalore', preset: P.id, opz: o.opz, ok: o.ok, testo: 'f(x) = ' + P.testo + '. Quanto vale il limite per ' + dirP(P) + '?', sol: P.nota };
}

/* ================= 2 · due successioni ================= */
/* s: forma delle successioni ('1/': 1/(2πn + φ) → 0; '': 2πn + φ → +∞; '√': √(2πn + φ) → +∞); v(x, c, s) = valore di f sapendo cos e sen
 * dell'angolo; lim(c, s) = limite di f(a_n); L = limite di f, null se non esiste */
var FAM = [
 { id: 'cos1x', testo: 'cos(1/x)', s: '1/', f: function (x) { return cos(1 / x); }, v: function (x, c) { return c; }, lim: function (c) { return c; }, L: null, vista: [-0.05, 0.42, -1.5, 1.5] },
 { id: 'sen1x', testo: 'sen(1/x)', s: '1/', f: function (x) { return sin(1 / x); }, v: function (x, c, s) { return s; }, lim: function (c, s) { return s; }, L: null, vista: [-0.05, 0.42, -1.5, 1.5] },
 { id: 'coscos', testo: 'cos x·cos(1/x)', s: '1/', f: function (x) { return cos(x) * cos(1 / x); }, v: function (x, c) { return cos(x) * c; }, lim: function (c) { return c; }, L: null, vista: [-0.05, 0.42, -1.5, 1.5] },
 { id: 'cossen', testo: 'cos x·sen(1/x)', s: '1/', f: function (x) { return cos(x) * sin(1 / x); }, v: function (x, c, s) { return cos(x) * s; }, lim: function (c, s) { return s; }, L: null, vista: [-0.05, 0.42, -1.5, 1.5] },
 { id: 'sencos', testo: 'sen x·cos(1/x)', s: '1/', f: function (x) { return sin(x) * cos(1 / x); }, v: function (x, c) { return sin(x) * c; }, lim: function () { return 0; }, L: 0, vista: [-0.05, 0.42, -0.4, 0.4], perche: '|sen x·cos(1/x)| ≤ |sen x| → 0' },
 { id: 'cos', testo: 'cos x', s: '', f: cos, v: function (x, c) { return c; }, lim: function (c) { return c; }, L: null, vista: [-2, 60, -1.6, 1.6] },
 { id: 'xsen', testo: 'x·sen x', s: '', f: function (x) { return x * sin(x); }, v: function (x, c, s) { return x * s; }, lim: function (c, s) { return s > 0 ? Infinity : s < 0 ? -Infinity : 0; }, L: null, vista: [-2, 60, -60, 60] },
 { id: 'senx', testo: 'sen x / x', s: '', f: function (x) { return sin(x) / x; }, v: function (x, c, s) { return s / x; }, lim: function () { return 0; }, L: 0, vista: [-2, 60, -0.4, 1.2], perche: '|sen x / x| ≤ 1/|x| → 0' },
 { id: 'x2sen', testo: 'x(2 + sen x)', s: '', f: function (x) { return x * (2 + sin(x)); }, v: function (x, c, s) { return x * (2 + s); }, lim: function () { return Infinity; }, L: Infinity, vista: [-2, 60, -10, 180], perche: 'x(2 + sen x) ≥ x → +∞' },
 { id: 'potq', testo: '(1 + cos x²)^(1/(3 + sen x²))', s: '√', f: function (x) { return Math.pow(1 + cos(x * x), 1 / (3 + sin(x * x))); }, v: function (x, c, s) { return Math.pow(1 + c, 1 / (3 + s)); }, lim: function (c, s) { return Math.pow(1 + c, 1 / (3 + s)); }, L: null, vista: [-0.5, 12, -0.4, 1.8] },
 { id: 'potx', testo: '(2 + cos x²)^x', s: '√', f: function (x) { return Math.pow(2 + cos(x * x), x); }, v: function (x, c) { return Math.pow(2 + c, x); }, lim: function (c) { return c === -1 ? 1 : Infinity; }, L: null, vista: [-0.5, 8, -2, 40] }
];
function fam(id) { return FAM.filter(function (F) { return F.id === id; })[0]; }
var R2 = Math.SQRT1_2, CS = [[1, 0], [R2, R2], [0, 1], [-R2, R2], [-1, 0], [-R2, -R2], [0, -1], [R2, -R2]], FI = ['', ' + π/4', ' + π/2', ' + 3π/4', ' + π', ' + 5π/4', ' + 3π/2', ' + 7π/4'];
function termine(F, k, n) { var a = 2 * PI * n + k * PI / 4; return F.s === '1/' ? 1 / a : F.s === '√' ? Math.sqrt(a) : a; }
function valore(F, k, n) { return F.v(termine(F, k, n), CS[k][0], CS[k][1]); }
function limSucc(F, k) { return F.lim(CS[k][0], CS[k][1]); }
function scritta(F, k, meno) { var a = '2πn' + FI[k]; return (meno ? '−' : '') + (F.s === '1/' ? '1/(' + a + ')' : F.s === '√' ? '√(' + a + ')' : meno ? '(' + a + ')' : a); }
function dirV(x) { var T = [[0, '0'], [1, '1'], [-1, '−1'], [R2, '√2/2'], [-R2, '−√2/2']]; for (var i = 0; i < T.length; i++) if (Math.abs(x - T[i][0]) < 1e-12) return T[i][1]; return x === Infinity ? '+∞' : x === -Infinity ? '−∞' : f3(x); }
function diversi(a, b) { return a !== b && !(Math.abs(a - b) < 1e-9); }
function versoP(F) { return F.s === '1/' ? 'x → 0' : 'x → +∞'; }
function genLimSucc() {
 var F = U.pick(FAM), k = U.rnd(0, 7), v = limSucc(F, k), o = U.opzioni(dirV(v), U.mescola(['0', '1', '−1', '√2/2', '−√2/2', '+∞', '−∞']));
 return { tipo: 'nlim', tool: 'nlim', fam: F.id, ka: k, kb: k, opz: o.opz, ok: o.ok, testo: 'f(x) = ' + F.testo + ' e a_n = ' + scritta(F, k) + '. A che cosa tende f(a_n)?', sol: 'L\'angolo vale 2πn' + FI[k] + ': coseno ' + dirV(CS[k][0]) + ', seno ' + dirV(CS[k][1]) + ' per ogni n. Quindi f(a_n) → ' + dirV(v) + '.' };
}
function genCoppia() {
 var F = U.pick(FAM.filter(function (x) { return x.L === null; })), tutte = [], uguali = [], i, j;
 for (i = 0; i < 8; i++) for (j = i + 1; j < 8; j++) (diversi(limSucc(F, i), limSucc(F, j)) ? tutte : uguali).push([i, j]);
 var b = U.pick(tutte), giusta = 'a_n = ' + scritta(F, b[0]) + ', b_n = ' + scritta(F, b[1]), d = [];
 U.mescola(uguali).slice(0, 2).forEach(function (q) { d.push('a_n = ' + scritta(F, q[0]) + ', b_n = ' + scritta(F, q[1])); });
 var G = { s: F.s === '1/' ? '' : F.s }; // successioni che non vanno verso x₀
 var q2 = U.pick(tutte); d.unshift(F.s === '1/' ? 'a_n = ' + scritta(G, q2[0]) + ', b_n = ' + scritta(G, q2[1]) : 'a_n = ' + scritta(F, q2[0], true) + ', b_n = ' + scritta(F, q2[1], true));
 if (d.length < 3) { q2 = U.pick(tutte); d.push(F.s === '1/' ? 'a_n = ' + scritta(F, q2[0]) + ', b_n = ' + scritta(G, q2[1]) : 'a_n = ' + scritta(F, q2[0]) + ', b_n = ' + scritta(F, q2[1], true)); }
 var o = U.opzioni(giusta, d);
 return { tipo: 'ncop', tool: 'ncop', fam: F.id, coppia: b, opz: o.opz, ok: o.ok, ka: b[0], kb: b[1], testo: 'Quale coppia di successioni dimostra che il limite di ' + F.testo + ' per ' + versoP(F) + ' non esiste?',
  sol: 'Servono due cose: a_n e b_n vanno tutte e due ' + (F.s === '1/' ? 'a 0' : 'a +∞') + ', e f(a_n), f(b_n) vanno a limiti diversi. Qui f(a_n) → ' + dirV(limSucc(F, b[0])) + ' e f(b_n) → ' + dirV(limSucc(F, b[1])) + '.' };
}
function genEsiste() {
 var F = U.pick(U.rnd(0, 1) ? FAM.filter(function (x) { return x.L !== null; }) : FAM), giusta = F.L === null ? 'non esiste' : dirV(F.L), o = U.opzioni(giusta, giusta === 'non esiste' ? ['0', '1', '+∞'] : ['non esiste'].concat(U.mescola(['0', '1', '+∞', '−1'])));
 return { tipo: 'nes', tool: 'nes', fam: F.id, ka: 0, kb: 4, opz: o.opz, ok: o.ok, testo: 'Quanto vale il limite di ' + F.testo + ' per ' + versoP(F) + '?', sol: F.L === null ? 'Non esiste: per esempio ' + coppiaTesto(F) + '.' : F.perche + ': il limite è ' + dirV(F.L) + '.' };
}
function coppiaTesto(F) { for (var i = 0; i < 8; i++) for (var j = i + 1; j < 8; j++) if (diversi(limSucc(F, i), limSucc(F, j))) return 'con a_n = ' + scritta(F, i) + ' si ha f(a_n) → ' + dirV(limSucc(F, i)) + ', con b_n = ' + scritta(F, j) + ' si ha f(b_n) → ' + dirV(limSucc(F, j)); }

/* ================= 3 · palestra ================= */
var OGG = { // funzioni che in 0 si comportano come a·x: nome → [scrittura, funzione]
 sen: function (a) { return ['sen(' + ax(a) + ')', function (x) { return sin(a * x); }]; }, tg: function (a) { return ['tg(' + ax(a) + ')', function (x) { return Math.tan(a * x); }]; }, arctg: function (a) { return ['arctg(' + ax(a) + ')', function (x) { return Math.atan(a * x); }]; },
 log: function (a) { return ['log(1 + ' + ax(a) + ')', function (x) { return Math.log1p(a * x); }]; }, exp: function (a) { return ['(e^(' + ax(a) + ') − 1)', function (x) { return Math.expm1(a * x); }]; }, arcsen: function (a) { return ['arcsen(' + ax(a) + ')', function (x) { return Math.asin(a * x); }]; }
};
function ax(a, v) { return (a === 1 ? '' : a === -1 ? '−' : C.testo(a)) + (v || 'x'); }
function fraz(p, q) { return C.testo(C.F(p, q)); }
function num(e, p, q) { e.forma = 'num'; e.atteso = p / q; e.tol = 0.005; e.esatto = fraz(p, q); return e; }
function scelte(e, giusta, distr) { var o = U.opzioni(giusta, U.mescola(distr)); e.opz = o.opz; e.ok = o.ok; e.esatto = giusta; return e; }
function genPalestra(tipo) {
 var a = U.rnd(1, 7), b, c, k = Object.keys(OGG), e = { tipo: tipo, tool: tipo }, A, B; do { b = U.rnd(2, 8); } while (b === a);
 if (tipo === 'pnot') {
  var m = U.rnd(0, 3);
  if (m === 0) { A = OGG[U.pick(k)](a); B = OGG[U.pick(k)](b); e.a = '0'; e.scritto = A[0] + '/' + B[0]; e.f = function (x) { return A[1](x) / B[1](x); }; e.sol = 'Numeratore ~ ' + ax(a) + ', denominatore ~ ' + ax(b) + ': si moltiplica e divide per ' + ax(a) + ' e ' + ax(b) + ' e restano i limiti notevoli, che valgono 1. Limite ' + fraz(a, b) + '.'; return num(e, a, b); }
  if (m === 1) { B = OGG[U.pick(k)](b); e.a = '0'; e.scritto = '(1 − cos(' + ax(a) + '))/(x·' + B[0] + ')'; e.f = function (x) { return 2 * Math.pow(sin(a * x / 2), 2) / (x * B[1](x)); }; e.sol = '1 − cos(' + ax(a) + ') ~ ' + (a === 1 ? 'x²' : a * a + 'x²') + '/2 e ' + B[0] + ' ~ ' + ax(b) + ': limite ' + fraz(a * a, 2 * b) + '. L\'errore tipico è scordare il quadrato di ' + a + ' o l\'1/2.'; return num(e, a * a, 2 * b); }
  if (m === 2) { A = OGG[U.pick(k)](a); c = U.rnd(2, 5); e.a = '0'; e.scritto = '(' + A[0] + ' + x²)/(' + ax(b) + ' − ' + 'x^' + c + ')'; e.f = function (x) { return (A[1](x) + x * x) / (b * x - Math.pow(x, c)); }; e.sol = 'Si raccoglie x sopra e sotto. Per x → 0 conta chi va a zero più lentamente, cioè la x di grado 1: ' + ax(a) + '/' + ax(b) + ' → ' + fraz(a, b) + '.'; return num(e, a, b); }
  c = U.rnd(1, 6); e.a = '0'; e.scritto = '(e^(' + ax(a) + ') − cos(' + ax(c) + '))/(' + ax(b) + ')'; e.f = function (x) { return (Math.expm1(a * x) + 2 * Math.pow(sin(c * x / 2), 2)) / (b * x); }; e.sol = 'Si aggiunge e si toglie 1: (e^(' + ax(a) + ') − 1)/(' + ax(b) + ') → ' + fraz(a, b) + ', mentre (1 − cos(' + ax(c) + '))/(' + ax(b) + ') → 0 perché è dell\'ordine di x².'; return num(e, a, b);
 }
 if (tipo === 'pinf') { // gli stessi oggetti in 0 e all'infinito
  m = U.rnd(0, 3);
  if (m === 0) { e.a = '+inf'; e.scritto = 'sen(' + ax(a) + ')/(' + ax(b) + ')'; e.f = function (x) { return sin(a * x) / (b * x); }; e.sol = '|sen(' + ax(a) + ')| ≤ 1, quindi il quoziente sta tra −1/(' + ax(b) + ') e 1/(' + ax(b) + '): tende a 0. Il limite notevole ' + fraz(a, b) + ' vale solo per x → 0.'; return scelte(e, '0', [fraz(a, b), 'non esiste', '1', '+∞']); }
  if (m === 1) { A = OGG[U.pick(k)](1)[0].replace('x', a + '/x'); var A1 = A, fn = { sen: sin, tg: Math.tan, 'arctg': Math.atan, log: Math.log1p, '(e^': Math.expm1, arcsen: Math.asin }; var kk = Object.keys(fn).filter(function (z) { return A1.indexOf(z + '(') === 0; })[0]; e.a = '+inf'; e.scritto = ax(b) + '·' + A1; e.f = function (x) { return b * x * fn[kk](a / x); }; e.sol = 'Si pone y = ' + a + '/x: per x → +∞ y → 0⁺ e ' + ax(b) + ' = ' + a * b + '/y. Resta ' + a * b + ' per un limite notevole che vale 1.'; return scelte(e, String(a * b), ['0', fraz(b, a), '+∞', String(b), String(a)]); }
  if (m === 2) { e.a = '+inf'; e.scritto = 'x²·(1 − cos(' + a + '/x))'; e.f = function (x) { return x * x * 2 * Math.pow(sin(a / x / 2), 2); }; e.sol = 'y = ' + a + '/x → 0: x² = ' + a * a + '/y² e (1 − cos y)/y² → 1/2. Limite ' + fraz(a * a, 2) + '.'; return scelte(e, fraz(a * a, 2), ['0', '+∞', String(a * a), fraz(a, 2), 'non esiste']); }
  e.a = '0'; e.scritto = 'x·sen(' + a + '/x)'; e.f = function (x) { return x * sin(a / x); }; e.sol = 'Per x → 0 l\'argomento ' + a + '/x va all\'infinito: niente limite notevole. |x·sen(' + a + '/x)| ≤ |x| → 0.'; return scelte(e, '0', [String(a), '1', 'non esiste', fraz(1, a)]);
 }
 if (tipo === 'pfg') {
  a = U.rnd(1, 4); do { b = U.rnd(2, 5); } while (b === a);
  m = U.rnd(0, 3); var s = U.pick([1, -1]), es = function (p, q) { var r = C.F(p, q); return C.nullo(r) ? '1' : C.uguali(r, 1) ? 'e' : 'e^(' + C.testo(r) + ')'; };
  if (m === 0) { e.a = '0'; e.scritto = '(1 ' + (s > 0 ? '+ ' : '− ') + ax(a) + ')^(' + b + '/x)'; e.f = function (x) { return Math.exp(b / x * Math.log1p(s * a * x)); }; e.val = s * a * b; e.sol = '= e^((' + b + '/x)·log(1 ' + (s > 0 ? '+ ' : '− ') + ax(a) + ')) e l\'esponente tende a ' + b + '·(' + C.testo(s * a) + ') = ' + C.testo(s * a * b) + '.'; return scelte(e, es(s * a * b, 1), ['1', '+∞', es(s * a, b), es(-s * a * b, 1), es(s * b, a), es(s * (a + b), 1)]); }
  if (m === 1) { e.a = '+inf'; e.scritto = '(1 ' + (s > 0 ? '+ ' : '− ') + a + '/x)^(' + ax(b) + ')'; e.f = function (x) { return Math.exp(b * x * Math.log1p(s * a / x)); }; e.val = s * a * b; e.sol = '= e^(' + ax(b) + '·log(1 ' + (s > 0 ? '+ ' : '− ') + a + '/x)): con y = 1/x l\'esponente tende a ' + C.testo(s * a * b) + '.'; return scelte(e, es(s * a * b, 1), ['1', '+∞', '0', es(s * a, b), es(-s * a * b, 1)]); }
  if (m === 2) { e.a = '0'; e.scritto = '(cos(' + ax(a) + '))^(1/(' + ax(b) + '²))'; e.f = function (x) { return Math.exp(Math.log(cos(a * x)) / (b * x * x)); }; e.val = -a * a / 2 / b; e.sol = 'log(cos(' + ax(a) + ')) ~ cos(' + ax(a) + ') − 1 ~ −' + (a === 1 ? 'x²' : a * a + 'x²') + '/2, diviso per ' + ax(b) + '²: l\'esponente tende a ' + fraz(-a * a, 2 * b) + '.'; return scelte(e, es(-a * a, 2 * b), ['1', '0', es(a * a, 2 * b), es(-a, 2 * b), es(-a * a, b)]); }
  e.a = '0+'; e.scritto = '(' + ax(a) + ')^(' + ax(b) + ')'; e.f = function (x) { return Math.exp(b * x * Math.log(a * x)); }; e.val = 0; e.sol = '= e^(' + ax(b) + '·log(' + ax(a) + ')) e x·log x → 0 per x → 0⁺: il limite è e⁰ = 1.'; return scelte(e, '1', ['0', 'e', '+∞', 'e^(' + b + ')']);
 }
 if (tipo === 'pgara') { // infiniti a confronto, x → +∞
  m = U.rnd(0, 4); c = U.rnd(2, 5); var bb = U.rnd(2, 9), aa; do { aa = U.rnd(2, 9); } while (aa === bb); e.a = '+inf';
  if (m === 0) { e.scritto = 'log(1 + ' + 'x^' + bb + ')/x'; e.f = function (x) { return bb * Math.log(x) / x; }; e.sol = 'L\'argomento cresce come una potenza: log(1 + x^' + bb + ') si comporta come ' + bb + '·log x, e log x/x → 0.'; return scelte(e, '0', [String(bb), '+∞', '1', 'log ' + bb]); }
  if (m === 1) { e.scritto = 'log(1 + ' + bb + '^x)/x'; e.f = function (x) { return Math.log(bb) + Math.log1p(Math.pow(bb, -x)) / x; }; e.sol = 'L\'argomento è un esponenziale: si raccoglie ' + bb + '^x e resta (x·log ' + bb + ')/x. Attenzione allo slogan "la potenza batte il logaritmo": vale quando dentro il log c\'è una potenza.'; return scelte(e, 'log ' + bb, ['0', '+∞', String(bb), '1']); }
  if (m === 2) { e.scritto = '(' + aa + '^x + x^' + (bb * 5) + ')/(' + bb + '^x − x)'; e.f = function (x) { return (Math.pow(aa / bb, x) + Math.pow(x, bb * 5) * Math.pow(bb, -x)) / (1 - x * Math.pow(bb, -x)); }; e.sol = 'Gli esponenziali battono le potenze: resta (' + aa + '/' + bb + ')^x, che tende a ' + (aa > bb ? '+∞' : '0') + '.'; return scelte(e, aa > bb ? '+∞' : '0', ['0', '+∞', '1', fraz(aa, bb)]); }
  if (m === 3) { e.scritto = '(' + aa + 'x^' + c + ' + 2^(−x))/(' + bb + 'x^' + c + ' + x·log x)'; e.f = function (x) { return (aa + Math.pow(2, -x) * Math.pow(x, -c)) / (bb + Math.log(x) * Math.pow(x, 1 - c)); }; e.sol = 'Si raccoglie x^' + c + ' sopra e sotto: 2^(−x) → 0 e x·log x è più piccolo di x^' + c + '. Limite ' + fraz(aa, bb) + '.'; return scelte(e, fraz(aa, bb), ['0', '+∞', '1', fraz(bb, aa)]); }
  e.a = '0+'; e.scritto = 'x^(1/' + c + ')·log(' + ax(bb) + ')'; e.f = function (x) { return Math.pow(x, 1 / c) * Math.log(bb * x); }; e.sol = 'Con y = x^(1/' + c + ') diventa ' + c + '·y·log y (più un termine che va a 0): x^b·log x → 0 per ogni b > 0.'; return scelte(e, '0', ['−∞', 'log ' + bb, '1', '+∞']);
 }
 // pradq: differenze di radici, x → +∞
 m = U.rnd(0, 2); a = U.rnd(-8, 8); do { b = U.rnd(-8, 8); } while (b === a); c = U.rnd(1, 9); e.a = '+inf';
 function pol(p, q) { return 'x²' + (p ? (p > 0 ? ' + ' : ' − ') + ax(Math.abs(p)) : '') + (q ? (q > 0 ? ' + ' : ' − ') + Math.abs(q) : ''); }
 if (m === 0) { e.scritto = '√(' + pol(a, c) + ') − √(' + pol(b, 0) + ')'; e.f = function (x) { return ((a - b) * x + c) / (Math.sqrt(x * x + a * x + c) + Math.sqrt(x * x + b * x)); }; e.sol = 'Si razionalizza: ' + '(' + ax(a - b) + ' + ' + c + ')/(somma delle radici). La somma delle radici è ~ 2x, quindi il limite è ' + fraz(a - b, 2) + '.'; return num(e, a - b, 2); }
 if (m === 1) { if (!a) a = 3; e.scritto = '√(' + pol(a, 0) + ') − x'; e.f = function (x) { return a * x / (Math.sqrt(x * x + a * x) + x); }; e.sol = 'Razionalizzando: ' + ax(a) + '/(√(' + pol(a, 0) + ') + x) → ' + fraz(a, 2) + '. "√(x² + …) ~ x quindi 0" è il limite metà per volta.'; return num(e, a, 2); }
 a = Math.abs(a) || 2; e.scritto = '∛(x³ + ' + ax(a, 'x²') + ') − x'; e.f = function (x) { var A = Math.cbrt(x * x * x + a * x * x); return a * x * x / (A * A + A * x + x * x); }; e.sol = 'Si usa A − B = (A³ − B³)/(A² + AB + B²): ' + ax(a, 'x²') + ' diviso per qualcosa di ~ 3x². Limite ' + fraz(a, 3) + '.'; return num(e, a, 3);
}
var PUN = { '0': 'x → 0', '0+': 'x → 0⁺', '0-': 'x → 0⁻', '+inf': 'x → +∞', '-inf': 'x → −∞' };
/* valori di avvicinamento */
function avvicina(a, x0) { x0 = x0 || 0; return a === '+inf' ? [10, 100, 1000, 1e4, 1e5] : a === '-inf' ? [-10, -100, -1000, -1e4, -1e5] : a === '0-' ? [-0.1, -0.01, -0.001, -1e-4] .map(function (h) { return x0 + h; }) : a === '0+' ? [0.1, 0.01, 0.001, 1e-4].map(function (h) { return x0 + h; }) : [-0.1, 0.1, -0.01, 0.01, -0.001, 0.001].map(function (h) { return x0 + h; }); }

/* ================= interfaccia ================= */
var h = U.h;
/* cursore in scala logaritmica */
function cursLog(et, min, max, val, onch) { var lo = Math.log10(min), hi = Math.log10(max), out = h('output', {}), r = h('input', { type: 'range', min: lo, max: hi, step: 'any', value: Math.log10(val) }), lab = h('label', { text: et }); function m() { out.textContent = f3(Math.pow(10, +r.value)); } r.oninput = function () { m(); onch(Math.pow(10, +r.value)); }; m(); var d = h('div', { class: 'riga cur' }, [lab, r, out]); d.set = function (v) { r.value = Math.log10(v); m(); }; d.nome = function (s) { lab.textContent = s; }; return d; }
function azzera(st, e) { st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; }
function buona(gen) { for (var i = 0; i < 60; i++) { var e = gen(); if (e.forma === 'num' || e.opz.length === 4) return e; } return e; }

function toolEpsilon(el, opts) {
 var st = U.nuovoStato(); st.id = 'quad'; st.e = 0.5; st.d = 0.5; st.L = 1; st.pers = null;
 function P() { return st.pers || preset(st.id); }
 var sel = U.selettore(PRESET.map(function (p) { return [p.id, p.nome]; }).concat([['mia', 'scrivo io la funzione…']]), st.id, function (v) { if (v === 'mia') { mia.style.display = ''; return; } st.ex = null; scegli(v); upd(); });
 var fi = h('input', { type: 'text', placeholder: 'es. (1 − cos x)/x²', style: 'width:180px' }), xi = h('input', { type: 'text', value: '0', style: 'width:70px', 'aria-label': 'punto x₀' }), li = h('input', { type: 'text', value: '1/2', style: 'width:70px', 'aria-label': 'limite L' }), er = h('div', { class: 'err' });
 var mia = h('div', { style: 'display:none', 'data-grezzo': '' }, [h('div', { class: 'riga' }, [h('label', { text: 'f(x) =' }), fi]), h('div', { class: 'riga' }, [h('span', { text: 'x →' }), xi, h('span', { text: 'L =' }), li, h('button', { class: 'eb prim', text: 'Usa', onclick: function () {
  var q = C.formula(fi.value), x = C.numero(xi.value), L = C.numero(li.value); if (q.errore) { er.textContent = q.errore; return; } if (x === null || L === null) { er.textContent = 'x₀ e L: un numero, +∞ oppure −∞ (scrivi "inf" o "-inf").'; return; } if (x === -Infinity) { er.textContent = 'Per x → −∞ sostituisci x con −x e usa x → +∞.'; return; }
  er.textContent = ''; st.ex = null; st.pers = { id: 'mia', testo: fi.value, f: q.f, p: x === Infinity ? '+inf' : 'x0', x0: isFinite(x) ? x : 0, L: L === Infinity ? 'inf' : L === -Infinity ? '-inf' : L, nota: 'Funzione scritta da te: il controllo è numerico (migliaia di punti della striscia), non è una dimostrazione.' };
  st.L = st.pers.L; st.e = typeof st.L === 'string' ? 10 : 0.5; st.d = x === Infinity ? 5 : 0.5; ce.set(st.e); var y = typeof st.L === 'string' ? 0 : st.L; G.setBase(x === Infinity ? [-3, 40, y - 3, y + 3] : [x - 3, x + 3, y - 3, y + 3]); prepara(); upd();
 } })]), er, h('div', { class: 'nt', text: 'Si possono usare sen, cos, tg, arctg, log (naturale), e^x, √, ∛, |x|, potenze.' })]);
 var ce = cursLog('ε', 0.01, 3, st.e, function (v) { st.e = v; libera(); }), cd = cursLog('δ', 0.001, 5, st.d, function (v) { st.d = v; libera(); }), cx = U.cursore('x̄', 0, 60, 0.1, 5, '', function (v) { st.d = v; libera(); });
 var cL = U.cursore('candidato L', -2, 6, 0.05, 1, '', function (v) { st.L = v; libera(); }), tutto = h('button', { class: 'eb', text: 'Mostrami il δ più grande', onclick: function () { var r = raggio(P(), st.L, st.e); if (r === null) st.msg = 'Con questi valori ' + (P().p === '+inf' ? 'nessun x̄' : 'nessun δ') + ' va bene' + (P().L === null ? ': e infatti il limite non esiste.' : ': ' + dirL(st.L) + ' non è il limite.'); else { st.d = r === Infinity ? 5 : r; prepara(); st.msg = r === Infinity ? 'Va bene qualunque δ.' : ''; } upd(); } });
 function libera() { st.msg = ''; upd(); }
 function scegli(id) { var p = preset(id); st.pers = null; st.id = id; sel.value = id; mia.style.display = 'none'; st.L = p.L === null ? 0 : p.L; st.e = p.L === 'inf' ? 5 : 0.5; st.d = p.p === '+inf' ? 5 : 0.5; ce.set(st.e); G.setBase(p.vista); st.msg = ''; prepara(); }
 function prepara() { var p = P(), inf = p.p === '+inf', num_ = typeof st.L === 'number'; cd.style.display = inf ? 'none' : ''; cx.style.display = inf ? '' : 'none'; cL.style.display = num_ ? '' : 'none'; if (num_) cL.set(st.L); if (inf) cx.set(st.d); else cd.set(Math.max(0.001, Math.min(5, st.d))); tutto.textContent = inf ? 'Mostrami l\'x̄ più piccolo' : 'Mostrami il δ più grande'; ce.nome(num_ ? 'ε' : 'M'); ce.firstChild.nextSibling.min = num_ ? -2 : 0; ce.firstChild.nextSibling.max = num_ ? Math.log10(3) : 2; ce.set(st.e); }
 var G = R.crea({ vista: preset('quad').vista, titolo: 'grafico della funzione con la banda ε e la striscia δ', sfondo: function (G) {
  var p = P(), cop = !!(st.ex && !st.esito); if (cop && st.ex.tipo !== 'raggio') return; var V = G.V;
  if (st.L === 'inf') G.fasciaY(st.e, V[3]); else if (st.L === '-inf') G.fasciaY(V[2], -st.e); else G.fasciaY(st.L - st.e, st.L + st.e);
  if (cop) return; if (p.p === '+inf') G.fasciaX(st.d, V[1]); else G.fasciaX(p.p === 'x0+' ? p.x0 : p.x0 - st.d, p.x0 + st.d);
 }, disegna: function (G) {
  var p = P(), cop = !!(st.ex && !st.esito), inf = p.p === '+inf'; G.funzione(p.f, { col: COL.f });
  function sta(x) { return inf ? x >= st.d : (x !== p.x0 && x <= p.x0 + st.d && x >= (p.p === 'x0+' ? p.x0 : p.x0 - st.d)); }
  if (!cop) { G.funzione(function (x) { var y = p.f(x); return sta(x) && dentro(p, st.L, st.e, y) ? y : NaN; }, { col: COL.ok, larg: 3.4 }); G.funzione(function (x) { var y = p.f(x); return sta(x) && !dentro(p, st.L, st.e, y) ? y : NaN; }, { col: COL.no, larg: 3.4 }); }
  if (!cop || st.ex.tipo === 'raggio') { if (typeof st.L === 'number') G.oriz(st.L, { col: COL.ok, et: 'L' }); else G.oriz(st.L === 'inf' ? st.e : -st.e, { col: COL.ok, et: 'M' }); }
  if (!inf) { if (Math.abs(p.x0) > 1e-9) G.vert(p.x0, { col: COL.x0, et: 'x₀' }); if (p.f0 !== undefined) { if (typeof p.L === 'number') G.punto(p.x0, p.L, { vuoto: true, col: COL.f }); G.punto(p.x0, p.f0, { col: COL.f, et: 'f(x₀)' }); } else if (p.nd && typeof p.L === 'number' && (!cop || st.ex.tipo === 'raggio')) G.punto(p.x0, p.L, { vuoto: true, col: COL.f }); } else if (!cop) G.vert(st.d, { col: COL.x0, et: 'x̄' });
  if (!cop && st.fuori !== null) G.punto(st.fuori, p.f(st.fuori), { col: COL.no, r: 6 });
 } });
 var UI = U.struttura(el, 'ε e δ sul grafico', [h('div', { class: 'riga' }, [h('label', { text: 'funzione' }), sel]), mia, G.nodo, ce, cd, cx, cL, tutto, h('div', { class: 'nt', html: 'Tu ricevi ε (la banda verde attorno a L) e devi trovare δ (la striscia viola attorno a x₀). <span class="leg" style="background:' + COL.ok + '"></span>punti della striscia dentro la banda · <span class="leg" style="background:' + COL.no + '"></span>punti che escono' })],
  [['valore', 'Quanto vale il limite?'], ['raggio', 'Quale δ basta?'], ['def', 'Scegli la definizione']], nuova, 'Che cosa succede');
 var esito = U.esitoFn('b4', st, opts);
 function upd() {
  var p = P(), cop = !!(st.ex && !st.esito), inf = p.p === '+inf'; st.fuori = esce(p, st.L, st.e, st.d); G.aggiorna();
  var ok = st.fuori === null, s = typeof st.L === 'number' ? '|f(x) − L| ≤ ' + f3(st.e) : st.L === 'inf' ? 'f(x) ≥ ' + f3(st.e) : 'f(x) ≤ −' + f3(st.e);
  UI.kv.innerHTML = U.kvHtml([['funzione', p.testo + ', ' + dirP(p)], ['richiesta', s + ' per ogni x ' + (inf ? '≥ ' + f3(st.d) : 'della striscia, x ≠ x₀')], [inf ? 'x̄ scelto' : 'δ scelto', f3(st.d) + (ok ? ': va bene' : ': non basta, per x = ' + f4(st.fuori) + ' si ha f(x) = ' + f4(p.f(st.fuori)))], ['limite', p.id === 'mia' ? 'lo decidi tu: prova con ε sempre più piccolo' : dirL(p.L)]]);
  UI.extra.innerHTML = ''; UI.extra.appendChild(h('div', { class: 'fbk ' + (ok ? 'si' : 'no'), text: ok ? '✅ Questo ' + (inf ? 'x̄' : 'δ') + ' va bene per ' + (typeof st.L === 'number' ? 'ε' : 'M') + ' = ' + f3(st.e) + ': ora rimpicciolisci ε' .replace('rimpicciolisci ε', typeof st.L === 'number' ? 'rimpicciolisci ε' : 'aumenta M') : '❌ Qualche punto esce dalla banda: ' + (inf ? 'aumenta x̄' : 'riduci δ') })); if (st.msg) UI.extra.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: st.msg })); UI.extra.appendChild(h('div', { class: 'nt', text: p.nota }));
  cL.style.display = typeof st.L === 'number' && !(cop && st.ex.tipo === 'valore') ? '' : 'none'; // il cursore di L svelerebbe la risposta
  UI.dati.classList.toggle('veil', cop && st.ex.tipo !== 'def');
  U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { var e = buona(tp === 'def' ? genDef : tp === 'raggio' ? genRaggio : genValore); azzera(st, e); if (e.preset) scegli(e.preset); if (e.eps) { st.e = e.eps; ce.set(e.eps); } upd(); }
 scegli('quad'); upd();
}

function toolSucc(el, opts) {
 var st = U.nuovoStato(); st.id = 'cos1x'; st.ka = 0; st.kb = 4; st.n = 0; st.nn = 8;
 function F() { return fam(st.id); }
 var sel = U.selettore(FAM.map(function (f) { return [f.id, f.testo + ', ' + versoP(f)]; }), st.id, function (v) { st.id = v; st.ex = null; G.setBase(F().vista); etichette(); upd(); });
 var sa = h('div', {}), sb = h('div', {}), cn = U.cursore('termini disegnati', 1, 40, 1, st.nn, '', function (v) { st.nn = v; upd(); });
 function etichette() { sa.innerHTML = ''; sb.innerHTML = ''; [[sa, 'ka', 'a_n =', COL.g], [sb, 'kb', 'b_n =', COL.extra]].forEach(function (q) { var s = U.selettore(FI.map(function (_, k) { return [k, scritta(F(), k)]; }), st[q[1]], function (v) { st[q[1]] = +v; upd(); }); q[0].appendChild(h('div', { class: 'riga' }, [h('span', { class: 'leg', style: 'background:' + q[3] }), h('label', { style: 'min-width:50px', text: q[2] }), s])); }); }
 var G = R.crea({ vista: fam('cos1x').vista, titolo: 'grafico della funzione con i punti delle due successioni', disegna: function (G) {
  var f = F(), cop = !!(st.ex && !st.esito); G.funzione(f.f, { col: COL.f, larg: 1.5, alfa: 0.75 }); if (cop && st.ex.tipo !== 'nlim') return;
  [['ka', COL.g], ['kb', COL.extra]].forEach(function (q) { var L = limSucc(f, st[q[0]]); if (!cop && isFinite(L)) G.oriz(L, { col: q[1] }); for (var n = 1; n <= st.nn; n++) { var x = termine(f, st[q[0]], n); G.segmento(x, 0, x, cop ? 0 : valore(f, st[q[0]], n), { col: q[1], larg: 1 }); G.punto(x, cop ? 0 : valore(f, st[q[0]], n), { col: q[1], r: 4 }); } });
 } });
 var tab = h('div', {}), UI = U.struttura(el, 'Il limite non esiste: due successioni', [h('div', { class: 'riga' }, [h('label', { text: 'funzione' }), sel]), G.nodo, sa, sb, cn, h('div', { class: 'nt', text: 'Ogni punto è (a_n, f(a_n)). Ingrandisci vicino al punto limite: le due file di punti si avvicinano a x₀ ma restano ad altezze diverse.' })],
  [['nlim', 'A che cosa tende f(a_n)?'], ['ncop', 'Quale coppia dimostra?'], ['nes', 'Il limite esiste?']], nuova, 'Le due successioni'); UI.extra.appendChild(tab);
 var esito = U.esitoFn('b4', st, opts);
 function upd() {
  var f = F(), cop = !!(st.ex && !st.esito), la = limSucc(f, st.ka), lb = limSucc(f, st.kb); G.aggiorna();
  tab.innerHTML = '<table style="width:100%;font-size:14px;border-collapse:collapse;margin-top:8px"><tr style="color:var(--mu);text-align:left"><th>n</th><th>a_n</th><th>f(a_n)</th><th>b_n</th><th>f(b_n)</th></tr>' + [1, 2, 5, 20, 100, 1000].map(function (n) { return '<tr><td>' + n + '</td><td>' + f3(termine(f, st.ka, n)) + '</td><td>' + f3(valore(f, st.ka, n)) + '</td><td>' + f3(termine(f, st.kb, n)) + '</td><td>' + f3(valore(f, st.kb, n)) + '</td></tr>'; }).join('') + '</table>';
  var d = diversi(la, lb); UI.kv.innerHTML = U.kvHtml([['f(a_n) →', dirV(la)], ['f(b_n) →', dirV(lb)], ['conclusione', d ? 'limiti diversi: il limite di f per ' + versoP(f) + ' non esiste' : 'stesso limite: non dimostra niente. Anche duemila successioni che danno lo stesso valore non bastano' + (f.L === null ? ' (qui infatti il limite non esiste: cerca una coppia migliore).' : ': qui il limite esiste davvero, ma si dimostra con ' + f.perche + '.')]]);
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { var e = buona(tp === 'nlim' ? genLimSucc : tp === 'ncop' ? genCoppia : genEsiste); azzera(st, e); st.id = e.fam; sel.value = e.fam; st.ka = e.ka; st.kb = e.kb; G.setBase(F().vista); etichette(); upd(); }
 etichette(); upd();
}

function toolPalestra(el, opts) {
 var st = U.nuovoStato(); st.mio = null;
 var fi = h('input', { type: 'text', value: '(1 − cos(3x))/(x·sen x)', style: 'width:100%;max-width:340px', 'aria-label': 'funzione' }), er = h('div', { class: 'err' }), xi = h('input', { type: 'text', value: '1', style: 'width:70px', 'aria-label': 'x₀' }), ps = U.selettore([['0', 'x → 0'], ['0+', 'x → 0⁺'], ['0-', 'x → 0⁻'], ['+inf', 'x → +∞'], ['-inf', 'x → −∞'], ['x0', 'x → x₀']], '0', function (v) { xi.style.display = v === 'x0' ? '' : 'none'; }); ps.setAttribute('aria-label', 'dove tende x'); xi.style.display = 'none';
 function calcola() {
  var q = C.formula(fi.value); if (q.errore) { er.textContent = q.errore; return; } var x0 = 0, a = ps.value, p = a; if (a === 'x0') { x0 = C.numero(xi.value); if (x0 === null || !isFinite(x0)) { er.textContent = 'Scrivi il punto x₀ (un numero).'; return; } var r = C.formula(xi.value), z = r.albero && C.razionale(r.albero); p = z || null; a = '0'; }
  er.textContent = ''; st.ex = null; st.mio = { f: q.f, a: a, x0: x0, scritto: fi.value, lim: p === null ? null : C.limiteEsatto(q.albero, p) }; vista(); upd();
 }
 fi.onkeydown = function (ev) { if (ev.key === 'Enter') calcola(); };
 var G = R.crea({ vista: [-2, 2, -2, 6], classe: 'medio', titolo: 'grafico vicino al punto', disegna: function (G) { var q = st.ex || st.mio, cop = !!(st.ex && !st.esito); if (!q) return; if (cop) { G.ctx.fillStyle = 'rgba(255,255,255,0.7)'; G.ctx.font = '14px system-ui,sans-serif'; G.ctx.fillText('Il grafico compare dopo la risposta', 16, 26); return; } G.funzione(q.f, { col: COL.f }); var L = limNum(q); if (L !== null && isFinite(L)) G.oriz(L, { col: COL.ok, et: 'limite' }); if (q.a !== '+inf' && q.a !== '-inf' && q.x0) G.vert(q.x0, { col: COL.x0, et: 'x₀' }); } });
 function limNum(q) { if (q.lim !== undefined) return q.lim && q.lim.lim ? C.num(q.lim.lim) : null; if (q.forma === 'num') return q.atteso; if (q.val !== undefined) return Math.exp(q.val); return q.esatto === 'non esiste' ? null : q.esatto === '+∞' ? Infinity : q.esatto === '−∞' ? -Infinity : C.numero(q.esatto); }
 function vista() { var q = st.ex || st.mio, x0 = q.x0 || 0, L = limNum(q), pt = q.a === '+inf' ? [0, 40] : q.a === '-inf' ? [-40, 0] : q.a === '0+' ? [x0 - 0.3, x0 + 2] : [x0 - 1.5, x0 + 1.5], y = L !== null && isFinite(L) ? L : 0, r = Math.max(2, Math.abs(y) * 0.8); G.setBase([pt[0], pt[1], y - r, y + r]); }
 var tab = h('div', {}), UI = U.struttura(el, 'Palestra dei limiti', [h('div', { class: 'nt', style: 'margin-bottom:6px', text: 'Controlla un tuo limite (anche un esercizio delle lezioni): scrivi la funzione e il punto.' }), h('div', { 'data-grezzo': '' }, [h('div', { class: 'riga' }, [fi]), h('div', { class: 'riga' }, [ps, xi, h('button', { class: 'eb prim', text: 'Calcola', onclick: calcola })]), er]), G.nodo],
  [['pnot', 'Limiti notevoli in 0'], ['pinf', 'In 0 o all\'infinito?'], ['pfg', 'Forme f^g'], ['pgara', 'Infiniti a confronto'], ['pradq', 'Differenze di radici']], nuova, 'Tabella dei valori'); UI.extra.appendChild(tab);
 var esito = U.esitoFn('b4', st, opts);
 function upd() {
  var q = st.ex || st.mio, cop = !!(st.ex && !st.esito); G.aggiorna();
  if (q) { UI.kv.innerHTML = U.kvHtml([['f(x)', q.scritto], ['limite', q.lim !== undefined ? (q.lim === null ? 'gli sviluppi non bastano: guarda la tabella e il grafico' : q.lim.lim ? C.testo(q.lim.lim) + ' (valore esatto, con gli sviluppi)' : q.lim.no ? 'non esiste: +∞ da un lato e −∞ dall\'altro' : q.lim.inf > 0 ? '+∞' : '−∞') : q.esatto]]);
   tab.innerHTML = '<table style="width:100%;font-size:14px;border-collapse:collapse;margin-top:8px"><tr style="color:var(--mu);text-align:left"><th>x</th><th>f(x)</th></tr>' + avvicina(q.a, q.x0).map(function (x) { var y = q.f(x); return '<tr><td>' + N.fmt(x, 6) + '</td><td>' + (y === y ? N.fmt(y, 6) : 'non definita') + '</td></tr>'; }).join('') + '</table><div class="nt">La tabella suggerisce, non dimostra: con x molto piccolo o molto grande anche gli arrotondamenti del computer possono ingannare.</div>'; }
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); calcola(); });
 }
 function nuova(tp) { var e = buona(function () { return genPalestra(tp); }); e.testo = 'Calcola il limite per ' + PUN[e.a] + ' di ' + e.scritto; azzera(st, e); vista(); upd(); }
 calcola();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'epsilon', title: 'ε e δ sul grafico', units: ['l22-3', 'l22-1', 'l22-2', 'l23-1', 'l23-2'] },
 { id: 'succ', title: 'Il limite non esiste: due successioni', units: ['l26-2', 'l26-1', 'l27-2', 'l25-3'] },
 { id: 'palestra', title: 'Palestra dei limiti', units: ['l24-1', 'l24-2', 'l24-3', 'l25-2', 'l27-1', 'l27-3', 'l23-3'] },
 { id: 'evalore', title: 'Leggere il limite dal grafico', units: ['l23-1'], nascosto: true }, { id: 'edelta', title: 'Trovare δ', units: ['l22-3'], nascosto: true }, { id: 'edef', title: 'Definizioni di limite', units: ['l22-1'], nascosto: true },
 { id: 'nlim', title: 'Limite lungo una successione', units: ['l25-3'], nascosto: true }, { id: 'ncop', title: 'Coppia di successioni', units: ['l26-2'], nascosto: true }, { id: 'nes', title: 'Esiste o non esiste', units: ['l26-3'], nascosto: true },
 { id: 'pnot', title: 'Limiti notevoli', units: ['l24-1'], nascosto: true }, { id: 'pinf', title: 'Notevoli in 0 e all\'infinito', units: ['l24-3'], nascosto: true }, { id: 'pfg', title: 'Forme f^g', units: ['l27-1'], nascosto: true }, { id: 'pgara', title: 'Infiniti a confronto', units: ['l25-2'], nascosto: true }, { id: 'pradq', title: 'Differenze di radici', units: ['l27-3'], nascosto: true }
];
var FN = { epsilon: toolEpsilon, succ: toolSucc, palestra: toolPalestra };
g.AtlasAnB4 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var fn = FN[opts.tool]; if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; } Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); }); },
 _core: { PRESET: PRESET, preset: preset, dentro: dentro, esce: esce, raggio: raggio, definizione: definizione, PUNTI: PUNTI, VALORI: VALORI, genDef: genDef, genRaggio: genRaggio, genValore: genValore, FAM: FAM, fam: fam, termine: termine, valore: valore, limSucc: limSucc, scritta: scritta, genLimSucc: genLimSucc, genCoppia: genCoppia, genEsiste: genEsiste, genPalestra: genPalestra, avvicina: avvicina, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAnB4;
})(typeof window !== 'undefined' ? window : globalThis);
