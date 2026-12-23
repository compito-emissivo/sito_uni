/* Test dei laboratori del Blocco 9 di Analisi. I dati del catalogo si ricontrollano sulla funzione riletta dal testo (AnCalc.formula):
 * segno, monotonia e convessità campionando ogni intervallo, limiti e asintoti con punti sempre più vicini, numero di soluzioni contando
 * i cambi di segno su una griglia fitta, costanti di Lipschitz con i rapporti incrementali. */
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js'); global.AnCalc = require('../materie/analisi/core/calc.js'); global.AnGraf = require('../materie/analisi/core/grafico.js');
var A = require('../materie/analisi/b9/atlante.js'), K = A._core, C = AnCalc, ok = 0, ko = 0, INF = Infinity;
function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  [' + i + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-9) * Math.max(1, Math.abs(b)); }
function valT(s) { return s === '+∞' ? INF : s === '−∞' ? -INF : C.numero(s); }
/* punti interni di ]a, b[ (anche illimitato), fitti vicino agli estremi */
function dentro(a, b) { var o = [], i; if (a === -INF && b === INF) { for (i = 1; i < 400; i++) o.push(-9 + 18 * i / 400 + 1e-4); return o; } if (a === -INF) { for (i = 1; i < 200; i++) o.push(b - 8 * (200 - i) / 200); return o; } if (b === INF) { for (i = 1; i < 200; i++) o.push(a + 8 * i / 200); return o; } for (i = 1; i < 200; i++) o.push(a + (b - a) * i / 200); return o; }
var bene = true, info = ''; function no(s) { if (bene) { bene = false; info = s; } } function fine(n) { t(n, bene, bene ? undefined : info); bene = true; info = ''; }

K.CAT.forEach(function (F) {
 var q = C.formula(F.testo), f = q.f, P = function (T) { return K.pezzi(F, T); };
 if (q.errore) { t(F.id + ': testo leggibile', false, q.errore); return; }
 var g = function (x) { return F.da && x <= F.da.v ? NaN : f(x); };
 for (var x = -4.03; x < 5; x += 0.17) { var y1 = f(x), y2 = F.f(x); if (y1 === y1 !== (y2 === y2) || y1 === y1 && !vic(y1, y2, 1e-9)) no('testo e funzione diversi in ' + x); }
 // scritture dei numeri
 [F.segno, F.mono, F.conv].forEach(function (T) { if (T) T[0].forEach(function (n) { if (!vic(valT(n.t), n.v, 1e-12)) no('nodo ' + n.t); }); if (T && T[1].length !== T[0].length + 1) no('lunghezza'); });
 Object.keys(F.val).forEach(function (k) { var v = F.val[k], n = F.mono[0].filter(function (z) { return z.t === k; })[0]; if (!n || !vic(valT(v.t), v.v, 1e-12) || !vic(f(n.v), v.v, 1e-9)) no('valore in ' + k); });
 // dominio: definita dappertutto tranne i buchi e, se c'è, x ≤ da
 for (x = -6; x <= 6; x += 0.5) { var def = isFinite(f(x)), att = F.buchi.indexOf(x) < 0 && !(F.da && x <= F.da.v); if (def !== att) no('dominio in ' + x); }
 var D = F.dom === 'tutto ℝ' ? !F.buchi.length && !F.da : F.da ? F.dom === 'x > 0' : F.dom === F.buchi.map(function (b) { return 'x ≠ ' + String(b).replace('-', '−'); }).join(' e '); if (!D) no('dominio scritto: ' + F.dom);
 // simmetria
 var pari = true, disp = true; for (x = 0.131; x < 4; x += 0.29) { if (!vic(f(-x), f(x))) pari = false; if (!vic(f(-x), -f(x))) disp = false; } if (F.sim !== (pari ? 'pari' : disp ? 'dispari' : 'nessuna')) no('simmetria');
 fine(F.id + ': testo, dominio, simmetria, valori');
 // segni
 if (F.segno) { P(F.segno).forEach(function (z) { dentro(z[0].v, z[1].v).forEach(function (x) { if ((g(x) > 0) !== (z[2] === '+')) no('segno in ' + x); }); }); F.segno[0].forEach(function (n) { if (F.buchi.indexOf(n.v) < 0 && Math.abs(f(n.v)) > 1e-12) no('zero ' + n.t); }); }
 P(F.mono).forEach(function (z) { var L = dentro(z[0].v, z[1].v); for (var i = 1; i < L.length; i++) { var d = g(L[i]) - g(L[i - 1]); if (!(z[2] === '+' ? d > 0 : d < 0)) no('monotonia in ' + L[i]); } });
 P(F.conv).forEach(function (z) { var L = dentro(z[0].v, z[1].v); for (var i = 2; i < L.length; i++) { var a = L[i - 2], b = L[i], m = (a + b) / 2, d = (g(a) + g(b)) / 2 - g(m); if (Math.abs(d) < 1e-15 + 1e-14 * Math.abs(g(m))) continue; if ((d > 0) !== (z[2] === '+')) no('convessità in ' + m + ' ' + d); } });
 fine(F.id + ': segno, monotonia, convessità');
 // derivate scritte
 var d1 = C.formula(F.d1), d2 = C.formula(F.d2.replace('^{3/2}', '^(3/2)')); if (d1.errore || d2.errore) no(d1.errore || d2.errore); else [-2.3, -0.7, -0.4, 0.3, 0.8, 1.7, 3.1].forEach(function (x) { if (F.da && x < 0) return; var h = 1e-5, a = (f(x + h) - f(x - h)) / (2 * h), H = 1e-4, b = (f(x + H) - 2 * f(x) + f(x - H)) / (H * H); if (!vic(d1.f(x), a, 1e-5)) no('f′ in ' + x); if (!vic(d2.f(x), b, 1e-3)) no('f″ in ' + x + ' ' + d2.f(x) + ' ' + b); });
 fine(F.id + ': f′ e f″ scritte');
 // limiti: uno per ogni estremo del dominio, nell'ordine
 var est = (F.da ? [[F.da.v, 1]] : [[-INF]]); F.buchi.forEach(function (b) { est.push([b, -1], [b, 1]); }); est.push([INF]); if (est.length !== F.lim.length || est.some(function (e, i) { return e[0] !== F.lim[i].x.v || e[1] !== F.lim[i].lato; })) no('estremi');
 F.lim.forEach(function (l) { var xs = l.lato ? [1e-2, 1e-3, 1e-5].map(function (h) { return l.x.v + l.lato * h; }) : [30, 100, 300].map(function (z) { return z * (l.x.v > 0 ? 1 : -1); }), y = xs.map(function (x) { return F.f(x); }), u = y[2]; if (isFinite(l.L.v) ? Math.abs(u - l.L.v) > 0.03 || Math.abs(u - l.L.v) > Math.abs(y[0] - l.L.v) + 1e-12 : !(u * l.L.v > 0 && Math.abs(u) > 5 && Math.abs(u) > Math.abs(y[0]))) no('limite ' + K.dirL(l) + ' ' + y); });
 // asintoti: verticali = buchi/estremi con limite infinito, tutti; obliqui/orizzontali = f(x)/x e f(x) − mx
 var vert = {}; F.lim.forEach(function (l) { if (l.lato && !isFinite(l.L.v)) vert[l.x.v] = 1; }); if (Object.keys(vert).sort().join() !== F.asi.filter(function (a) { return a.v; }).map(function (a) { return String(a.v.v); }).sort().join()) no('verticali');
 ['+', '-'].forEach(function (s) { if (F.da && s === '-') return; var k = s === '+' ? 1 : -1, a = F.asi.filter(function (z) { return !z.v && (z.lato === s || z.lato === '±'); }), X = [1e3, 1e5, 1e6].map(function (z) { return z * k; }), m = X.map(function (x) { return F.f(x) / x; }); if (a.length > 1) no('due asintoti dallo stesso lato');
  if (a.length) { var r = X.map(function (x) { return Math.abs(F.f(x) - a[0].m * x - a[0].q); }); if (!(r[1] < 1e-3)) no('asintoto ' + a[0].t + ' ' + r); }
  else { var mm = Math.round(m[2] * 1e3) / 1e3, e = X.map(function (x) { return Math.abs(F.f(x) - mm * x); }); if (isFinite(e[2]) && isFinite(e[0]) && Math.abs(e[2] - e[0]) < 0.5) no('manca un asintoto a ' + s); } });
 F.asi.forEach(function (a) { if (a.v) return; var w = C.formula(a.t.replace('y = ', '')); [-2, 3.3].forEach(function (x) { if (!vic(w.f(x), a.m * x + a.q, 1e-12)) no('retta ' + a.t); }); });
 if (F.asiNo.length !== 3 || F.asiNo.indexOf(K.dirA(F)) >= 0) no('asintoti sbagliati');
 fine(F.id + ': limiti e asintoti');
 // estremi: assoluti o locali, confronto con molti valori
 var Y = [], ex = K.estremi(F); [-1, 1].forEach(function (s) { for (var i = -400; i < 500; i++) { var x = s * Math.pow(1.03, i), y = F.f(x); if (y === y) Y.push(y); } }); F.lim.forEach(function (l) { Y.push(l.L.v); });
 ex.forEach(function (e) { var v = F.f(e.x.v), s = e.tipo === 'massimo' ? 1 : -1; if (!(s * F.f(e.x.v + 1e-3) < s * v && s * F.f(e.x.v - 1e-3) < s * v)) no('non è ' + e.tipo + ' ' + e.x.t); if (e.ass !== Y.every(function (y) { return s * y <= s * v + 1e-9; })) no('assoluto? ' + e.x.t); });
 K.flessi(F).forEach(function (n) { if (!isFinite(F.f(n.v))) no('flesso fuori dal dominio'); });
 // domande dei passi
 K.passiDi(F).forEach(function (p) { for (var i = 0; i < 25; i++) { var e = K.dom(F, p); if (e.opz.length !== 4 || e.opz.filter(function (o, k) { return e.opz.indexOf(o) === k; }).length !== 4 || !(e.ok >= 0) || /undefined|NaN/.test(e.testo + e.sol + e.opz.join())) no(p + ': ' + e.opz.join(' | ')); } });
 fine(F.id + ': massimi, minimi, flessi e domande');
});
/* le opzioni sbagliate sulla monotonia sono davvero false: si rileggono gli intervalli e si controllano sulla funzione */
function vera(F, s, su) { // descrizione "cresce in ]a, b[ e in ...; decresce in ...": ogni intervallo deve stare nel dominio con il segno detto
 var tutto = s.split('; ').every(function (z) { var cr = z.indexOf(su) === 0; return (z.match(/\][^\[]+\[/g) || []).every(function (I) { var e = I.slice(1, -1).split(', ').map(valT); if (F.buchi.some(function (b) { return b > e[0] && b < e[1]; })) return false; var L = dentro(e[0], e[1]); for (var i = 1; i < L.length; i++) if (F.f(L[i]) > F.f(L[i - 1]) !== cr) return false; return true; }); }); return tutto;
}
K.CAT.forEach(function (F) { for (var i = 0; i < 20; i++) { var e = K.dom(F, 'mon'); e.opz.forEach(function (o, k) { if (vera(F, o, 'cresce') !== (k === e.ok)) no(F.id + ': ' + o); }); } }); fine('monotonia: una sola opzione vera');

/* ---------- quante soluzioni ---------- */
/* conteggio indipendente: cambi di segno di F(x) − λ su una griglia fitta, senza attraversare i buchi */
function conta(f, buchi, da, lam) {
 var X = [], i, n = 0; for (i = 0; i <= 60000; i++) X.push(-30 + 60 * (i + 0.31) / 60000); for (i = 0; i < 4000; i++) { var z = Math.pow(10, -9 + 8.9 * i / 4000); buchi.concat(da === null ? [] : [da]).forEach(function (b) { X.push(b + z, b - z); }); } for (i = 1; i < 800; i++) X.push(30 * Math.pow(1.02, i), -30 * Math.pow(1.02, i));
 if (da !== null) X = X.filter(function (x) { return x > da; }); X.sort(function (a, b) { return a - b; }); var p = null, px; X.forEach(function (x) { var y = f(x) - lam; if (!isFinite(y)) { if (y !== y) p = null; else { if (p !== null && p * y < 0 && !buchi.some(function (b) { return b > px && b < x; })) n++; p = y > 0 ? 1 : -1; px = x; } return; } if (p !== null && p * y < 0 && !buchi.some(function (b) { return b > px && b < x; })) n++; if (y !== 0) { p = y; px = x; } }); return n;
}
K.EQ.forEach(function (q) {
 var F = K.fEq(q), L = K.casi(F), z = q.F ? K.cat(q.F) : null, C0 = K.critici(F);
 L.forEach(function (r) {
  var n;
  if (!r.punto) { n = q.fissato ? 1 + conta(q.G(r.camp), [], 1e-9, 0) : conta(z.f, z.buchi, z.da ? 0 : null, r.camp); if (n !== r.n) no(r.t + ': ' + r.n + ' ma si contano ' + n); }
  else if (!q.fissato) { // nel valore critico: soluzioni = tangenze (estremi con quel valore) + incontri veri; si contano poco sopra e poco sotto
   var e = 1e-4, a = conta(z.f, z.buchi, z.da ? 0 : null, r.punto.v - e), b = conta(z.f, z.buchi, z.da ? 0 : null, r.punto.v + e), T = z.mono[0].filter(function (m) { return z.buchi.indexOf(m.v) < 0 && Math.abs(z.f(m.v) - r.punto.v) < 1e-9; }), su = T.filter(function (m) { return z.f(m.v + 1e-3) > z.f(m.v); }).length, giu = T.length - su, lim = z.lim.filter(function (l) { return l.L.v === r.punto.v; }), ls = 0, lg = 0;
   lim.forEach(function (l) { var x = l.lato ? l.x.v + l.lato * 0.01 : l.x.v > 0 ? 5 : -5; if (z.f(x) > r.punto.v) ls++; else lg++; }); // rami che si avvicinano da sopra o da sotto senza arrivarci
   if (b - 2 * su - ls !== a - 2 * giu - lg || b - 2 * su - ls + T.length !== r.n) no(r.t + ': ' + [r.n, a, b, su, giu, ls, lg]); }
  var S = K.soluzioni(q, r.camp); if (S.length !== r.n || S.some(function (x) { return Math.abs(q.fissato ? q.G(r.camp)(x) : z.f(x) - r.camp) > 1e-6 * Math.max(1, Math.abs(r.camp)); })) no('soluzioni disegnate ' + r.t + ' ' + S);
 });
 // la forma di partenza ha le stesse soluzioni
 if (q.g) [0.3, -0.4, 5].forEach(function (l) { K.soluzioni(q, l).forEach(function (x) { if (!vic(q.g(x), q.retta(l)(x), 1e-6)) no('forma di partenza, λ = ' + l + ', x = ' + x); }); });
 var pz = q.orig.split(', con')[0].split(' = '), l0 = 0.23, S0 = K.soluzioni(q, l0); S0.forEach(function (x) { var u = pz.map(function (s) { return C.formula(s.replace(/λ/g, '(' + l0 + ')')).f(x); }); if (Math.abs(u[0] - u[1]) > 1e-6) no('equazione scritta: ' + u); });
 fine(q.orig + ': tabella dei casi');
});
t('log(1 + x) = x: g decrescente, solo x = 0', (function () { for (var x = 0.001; x < 50; x *= 1.1) if (Math.log1p(x) >= x) return false; return K.quante(K.eq('e15'), 1) === 1 && K.quante(K.eq('e15'), 0) === 1; })());
/* un insieme di λ scritto a parole → funzione */
function leggi(s) { return function (l) { if (s === 'nessun λ') return false; if (s === 'ogni λ') return true; return s.split(' oppure ').some(function (z) { var P = z.split(/ (<|≤|=|>|≥) /), i, b = true; for (i = 0; i + 2 < P.length; i += 2) { var a = P[i] === 'λ' ? l : valT(P[i]), c = P[i + 2] === 'λ' ? l : valT(P[i + 2]), o = P[i + 1], u = Math.abs(a - c) < 1e-9; b = b && (o === '=' ? u : o === '≤' ? u || a < c : o === '≥' ? u || a > c : !u && (o === '<' ? a < c : a > c)); } return b; }); }; }
var i, e; for (i = 0; i < 800; i++) { e = K.genLam(); var q = K.eq(e.eq), R = K.casi(K.fEq(q)), veri = e.opz.filter(function (o) { return R.every(function (r) { return leggi(o)(r.camp) === (r.n === e.num); }); }); if (e.opz.length !== 4 || veri.length !== 1 || veri[0] !== e.opz[e.ok]) no(e.testo + ' ' + e.opz.join(' | ') + ' → ' + veri); }
fine('per quali λ: una sola opzione giusta');
for (i = 0; i < 400; i++) { e = K.genN(); if (K.quante(K.fEq(K.eq(e.eq)), e.lam) !== e.ok || /undefined|NaN/.test(e.testo + e.sol)) no(e.testo); } fine('quante soluzioni: risposta');
for (i = 0; i < 400; i++) { e = K.genIsola(); var qq = K.eq(e.eq), l1 = 0.21, S1 = K.soluzioni(qq, l1); if (!S1.length) { l1 = 5; S1 = K.soluzioni(qq, l1); } var g1 = e.opz.filter(function (o) { return S1.every(function (x) { return Math.abs(C.formula(o).f(x) - l1) < 1e-6; }); }); if (!S1.length || e.opz.length !== 4 || g1.length !== 1 || g1[0] !== e.opz[e.ok]) no(e.testo + ' ' + e.opz + ' → ' + g1); } fine('quale funzione: una sola opzione isola λ');

/* ---------- corde ---------- */
K.CORDE.forEach(function (c) {
 var a = Math.max(c.a.v, -40), b = Math.min(c.b.v, 40), sup = 0, sopra = 0, sotto = 0, pari = 0, k, x, y; if (c.apA) a += 1e-7;
 for (k = 0; k < 4000; k++) { x = a + (b - a) * k / 4000; y = x + 1e-6; sup = Math.max(sup, Math.abs(K.pend(c, x, Math.min(y, b)))); } if (isFinite(c.b.v)) sup = Math.max(sup, Math.abs(K.pend(c, b - 1e-6, b))); [1e-9, 1e-7, 1e-5].forEach(function (z) { sup = Math.max(sup, Math.abs(K.pend(c, a + z, a + 2 * z))); });
 if (isFinite(c.L.v) ? !(sup <= c.L.v * (1 + 1e-4) && sup >= c.L.v * (1 - 2e-3)) : !(sup > 25)) no('L = ' + c.L.t + ' ma sup ' + sup); if (isFinite(c.L.v) && !vic(valT(c.L.t), c.L.v)) no('scrittura di L');
 var A = Math.max(a, -4), B = Math.min(b, 5); for (k = 0; k < 3000; k++) { x = A + (B - A) * ((k * 0.618034) % 1); y = A + (B - A) * ((k * 0.414214 + 0.1) % 1); if (Math.abs(x - y) < 0.05) continue; var m = (x + y) / 2, d = (c.f(x) + c.f(y)) / 2 - c.f(m); if (Math.abs(d) < 1e-12) pari++; else if (d > 0) sopra++; else sotto++; }
 var tipo = sopra && sotto ? 'n' : sopra ? (pari ? 'd' : '+') : sotto ? '-' : '0'; if (tipo !== c.conv) no('convessità ' + tipo + ' ' + [sopra, sotto, pari]);
 fine(c.testo + ' in [' + c.a.t + ', ' + c.b.t + ']: costante e convessità');
});
for (i = 0; i < 400; i++) { e = K.genLip(); if (e.opz.length !== 4) no(e.opz.join('|')); var vv = e.opz.map(function (o) { return /costante/.test(o) ? valT(o.split('costante ')[1]) : null; }); if (vv.some(function (v, k) { return v !== null && !(v > 0) || vv.some(function (w, j) { return j > k && v === w; }); })) no(e.opz.join('|')); var c = K.corda(e.corda); if (e.opz[e.ok] !== (isFinite(c.L.v) ? 'sì, con costante ' + c.L.t : 'no')) no('giusta'); e = K.genConv(); if (e.opz.length !== 4) no(e.opz.join('|')); e = K.genPend(); c = K.corda(e.corda); if (!vic(e.atteso, (c.f(e.xy[1]) - c.f(e.xy[0])) / (e.xy[1] - e.xy[0]))) no(e.testo); }
fine('domande sulle corde');
/* ---------- funzione scritta dallo studente ---------- */
(function () { var r = K.esplora(C.formula('(x^2 − 3)/(x − 2)').f, -6, 6); t('esplora (x² − 3)/(x − 2)', r.zeri.length === 2 && vic(r.zeri[1], Math.sqrt(3), 1e-4) && r.max.length === 1 && vic(r.max[0], 1, 1e-3) && r.min.length === 1 && vic(r.min[0], 3, 1e-3) && r.flessi.length === 0, JSON.stringify(r));
 r = K.esplora(C.formula('x − 2 sen x').f, -8, 8); t('esplora x − 2 sen x', r.zeri.length === 3 && r.max.length === 3 && r.min.length === 3 && r.flessi.length === 5, JSON.stringify(r)); r = K.esplora(C.formula('1/x').f, -3, 3); t('esplora 1/x: niente zeri finti', !r.zeri.length && !r.max.length && !r.min.length && !r.flessi.length, JSON.stringify(r)); })();
t('ogni strumento ha un\'unità del blocco', (function () { global.SITO = undefined; require('../js/core/registro.js'); require('../materie/analisi/materia.js'); require('../materie/analisi/b9/dati.js'); var U = {}; SITO.byMateria.analisi.blocchi[0].dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); }); return A.tools.every(function (x) { return x.units.every(function (u) { return U[u]; }); }); })());
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
