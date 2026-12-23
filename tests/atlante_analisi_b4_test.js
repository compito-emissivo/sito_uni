/* Test dei laboratori del Blocco 4 di Analisi: i δ massimi si ricontrollano campionando la funzione, le successioni valutando f,
 * le domande della palestra con un calcolo numerico della funzione proposta riletta dal testo (AnCalc.formula). */
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js'); global.AnCalc = require('../materie/analisi/core/calc.js'); global.AnGraf = require('../materie/analisi/core/grafico.js');
var A = require('../materie/analisi/b4/atlante.js'), K = A._core, C = AnCalc, ok = 0, ko = 0, PI = Math.PI;
function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  [' + i + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-9) * Math.max(1, Math.abs(b)); }
/* ---------- ε e δ ---------- */
K.PRESET.forEach(function (P) {
 if (P.dmax && P.id !== 'segnod') [0.05, 0.3, 0.8].forEach(function (e) { if (P.L === 'inf') e *= 50; var r = P.dmax(e), s = P.p === '+inf' ? -1 : 1, dentro = P.p === '+inf' ? r + 1e-6 * Math.abs(r) + 1e-9 : r * (1 - 1e-6), fuori = P.p === '+inf' ? r - 0.02 * Math.abs(r) - 1e-6 : r * 1.02; t(P.id + ': δ massimo per ' + e, K.esce(P, P.L, e, dentro) === null && K.esce(P, P.L, e, fuori) !== null, r); });
 if (typeof P.L === 'number') t(P.id + ': per ogni ε c\'è un δ, con un altro L no', [1, 0.3, 0.1, 0.03].every(function (e) { return K.raggio(P, P.L, e) !== null; }) && (P.id === 'segnod' || K.raggio(P, P.L + 0.4, 0.1) === null));
 if (P.L === null) t(P.id + ': nessun L va bene', [-1, -0.5, 0, 0.5, 1].every(function (L) { return K.raggio(P, L, 0.4) === null; }));
});
t('x·sen(1/x): δ = ε va sempre bene', [0.5, 0.1, 0.01].every(function (e) { return K.esce(K.preset('xsen'), 0, e, e) === null && K.raggio(K.preset('xsen'), 0, e) >= e * 0.999; }));
t('sen x/x a +∞: x̄ = 1/ε va bene', [0.5, 0.1, 0.02].every(function (e) { return K.esce(K.preset('senxinf'), 0, e, 1 / e) === null; })); t('x·sen x non tende a +∞', K.raggio(K.preset('xseninf'), 'inf', 5) === null); t('x(2 + sen x): x̄ = M va bene', K.esce(K.preset('x2sen'), 'inf', 30, 30) === null);
var i, e, bene = true, info = ''; function no(s) { if (bene) { bene = false; info = s; } }
for (i = 0; i < 400; i++) { e = K.genRaggio(); var P = K.preset(e.preset), v = e.vals.map(function (r) { return K.esce(P, P.L, e.eps, r) === null; }), inf = P.p === '+inf', att = inf ? v.indexOf(true) : v.lastIndexOf(true); if (att < 0 || att !== e.ok || e.opz.length !== 4) no(e.testo + v); }
t('domande su δ: la giusta è la più grande che va bene', bene, info); bene = true;
for (i = 0; i < 400; i++) { e = K.genValore(); P = K.preset(e.preset); if (e.opz.length !== 4 || (P.L === null) !== (e.opz[e.ok] === 'non esiste')) no(e.testo); }
t('domande sul valore', bene, info); bene = true;
var viste = {}; for (i = 0; i < 600; i++) { e = K.genDef(); viste[e.p + e.v] = 1; if (e.opz.length !== 4) no(e.opz.join('|')); if (e.opz[e.ok] !== K.VALORI[e.v][0] + ' ' + K.PUNTI[e.p] + ' ⇒ ' + K.VALORI[e.v][1]) no(e.opz[e.ok]); }
t('domande sulle definizioni', bene && Object.keys(viste).length === 25, info); bene = true;
/* ---------- due successioni ---------- */
K.FAM.forEach(function (F) {
 var a = true; for (var k = 0; k < 8; k++) { for (var n = 1; n < 60; n += 7) { var x = K.termine(F, k, n), y = F.f(x), z = K.valore(F, k, n); if (!vic(y, z, 1e-9 + (Math.abs(z) > 1e3 ? 1e-7 : 0) + (F.id === 'xsen' ? 1e-9 : 0))) a = false; } var L = K.limSucc(F, k), g = K.valore(F, k, 1e9); if (isFinite(L) ? !vic(g, L, 1e-3) : !(g * L > 0 && Math.abs(g) > 100)) a = false; var T = K.termine(F, k, 1e9); if (F.s === '1/' ? T > 1e-6 : T < 1e4) a = false; }
 t(F.id + ': valori e limiti lungo le successioni', a); var S = {}; for (k = 0; k < 8; k++) S[Math.round(1e6 * Math.max(-1e3, Math.min(1e3, K.limSucc(F, k))))] = 1; t(F.id + ': esiste ⇔ stesso limite lungo tutte', (Object.keys(S).length === 1) === (F.L !== null));
});
for (i = 0; i < 600; i++) {
 e = K.genLimSucc(); if (e.opz.length !== 4) no('nlim ' + e.opz); e = K.genEsiste(); if (e.opz.length !== 4) no('nes ' + e.opz);
 e = K.genCoppia(); var F = K.fam(e.fam), buone = e.opz.filter(function (o) { return o.replace('a_n = ', '').split(', b_n = ').every(function (s) { var x = C.formula(s.replace(/2πn/g, '2π·1000')).f(0); return F.s === '1/' ? Math.abs(x) < 0.01 : x > 50; }) && (function (p) { var k = p.map(function (s) { for (var j = 0; j < 8; j++) if (K.scritta(F, j) === s) return K.limSucc(F, j); }); return k[0] !== k[1] && !(Math.abs(k[0] - k[1]) < 1e-9); })(o.replace('a_n = ', '').split(', b_n = ')); });
 if (e.opz.length !== 4 || buone.length !== 1 || buone[0] !== e.opz[e.ok]) no('ncop ' + e.fam + ' ' + e.opz.join(' | ') + ' → ' + buone);
}
t('domande sulle successioni: una sola coppia valida', bene, info); bene = true;
/* ---------- palestra ---------- */
var XS = { '0': [1e-3, -1e-3, 1e-4, -1e-4], '0+': [1e-8, 1e-12], '+inf': [1e3, 1e4, 1e5] };
function valT(s) { return s === 'non esiste' ? null : C.numero(s); }
['pnot', 'pinf', 'pfg', 'pgara', 'pradq'].forEach(function (tp) {
 bene = true; var n = 0;
 for (i = 0; i < 700; i++) {
  e = K.genPalestra(tp); var L = e.forma === 'num' ? e.atteso : valT(e.opz[e.ok]), xs = XS[e.a], y = xs.map(e.f), u = y[y.length - 1], q = C.formula(e.scritto); if (e.forma !== 'num' && e.opz.length < 4) { continue; } n++;
  if (q.errore) { no(e.scritto + ': ' + q.errore); continue; } var x0 = e.a === '+inf' ? 41.3 : 0.0613, w = q.f(x0), z = e.f(x0); if (!vic(w, z, 1e-7) && !(tp === 'pgara' && vic(w, z, 0.2))) no('testo e funzione diversi: ' + e.scritto + ' ' + w + ' ' + z);
  if (L === Infinity) { if (!(u > 100)) no(e.scritto + ' → ' + y); } else if (Math.abs(u - L) > 0.012 * Math.max(1, Math.abs(L))) { var piu = e.f(e.a === '0+' ? 1e-60 : e.a === '+inf' ? 1e9 : 1e-5); if (!(Math.abs(piu - L) < 0.012 * Math.max(1, Math.abs(L)))) no(e.scritto + ' = ' + L + ' ma ' + y + ' ' + piu); }
  if (e.opz) e.opz.forEach(function (o, k) { var v = valT(o); if (k !== e.ok && v !== null && L !== null && (v === L || Math.abs(v - L) < 1e-9 * Math.abs(L))) no('due opzioni giuste: ' + e.scritto + ' ' + e.opz.join('|')); });
  if (tp === 'pradq' || tp === 'pnot') { var r = C.limiteEsatto(q.albero, e.a); if (!r || !r.lim || C.testo(r.lim) !== e.esatto) no('valore esatto: ' + e.scritto + ' ' + e.esatto); }
 }
 t('palestra ' + tp + ': ' + n + ' domande ricontrollate', bene && n > 600, info);
});
t('ogni strumento ha un\'unità del blocco', (function () { global.SITO = undefined; require('../js/core/registro.js'); require('../materie/analisi/materia.js'); require('../materie/analisi/b4/dati.js'); var U = {}; SITO.byMateria.analisi.blocchi[0].dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); }); return A.tools.every(function (x) { return x.units.every(function (u) { return U[u]; }); }); })());
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
