/* Test dei modelli nel tempo (b6/modelli.js) e del laboratorio dell'equilibrio (b6/lab_equilibrio.js), con conti rifatti qui senza B6CORE:
 * equilibrio per bisezione, cinetica integrata con Runge–Kutta, forme chiuse dei compiti P6.1–P6.13. */
require('../materie/chimica/b6/lab_equilibrio.js');
var M = B6MOD, E = B6LAB.equilibrio._core, ok = 0, ko = 0, R = 0.08206;
function t(n, c, info) { c ? ok++ : ko++; if (!c || info !== 'z') console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(a, b, tol) { return Math.abs(a - b) <= (tol || 1e-6) * Math.max(Math.abs(b), 1e-300); }
function chk(n, a, b, tol) { t(n, vic(a, b, tol), a + ' vs ' + b); }
/* ---- equilibrio rifatto da zero: sp = [[nome, nu, fase]], n0, V, T, K ---- */
function qp(sp, n, V, T) { var q = 1; sp.forEach(function (s, i) { if (s[2] !== 's') q *= Math.pow(n[i] * R * T / V, s[1]); }); return q; }
function mie(sp, n0, V, T, K) {
 var lo = -Infinity, hi = Infinity; sp.forEach(function (s, i) { if (s[1] < 0) hi = Math.min(hi, n0[i] / -s[1]); else lo = Math.max(lo, -n0[i] / s[1]); });
 function n(x) { return sp.map(function (s, i) { return n0[i] + s[1] * x; }); } var a = lo, b = hi, i, m;
 for (i = 0; i < 200; i++) { m = (a + b) / 2; if (qp(sp, n(m), V, T) < K) a = m; else b = m; } return { x: (a + b) / 2, n: n((a + b) / 2) };
}
/* ---- 1) traiettoria: stessa fine della bisezione, stesso percorso dell'integrazione numerica ---- */
AtlasB6._core.REAZIONI.concat(E.ALTRE).forEach(function (r) {
 var n0 = r.n0.map(function (v) { return isFinite(v) ? v : 1e6; }), rx = AtlasB6._core.rxDi(r), am = { V: r.V, T: r.T }, T = M.traiettoria(rx, r.n0, am, 7), q = mie(r.sp, n0, r.V, r.T, r.K);
 chk(r.id + ': avanzamento finale', T.X, q.x, 1e-6);
 t(r.id + ': 98% a 7 s, sempre avanti', Math.abs(T.xiA(7) / T.X - 0.98) < 0.002 && T.xi.every(function (x, i) { return !i || Math.abs(x) >= Math.abs(T.xi[i - 1]); }) && T.t.every(function (x, i) { return !i || x >= T.t[i - 1]; }));
 // RK4 su dξ/dt = vd − vi, poi si confrontano i tempi (a meno della scala)
 function v(x) { var d = 1, i = 1 / r.K; r.sp.forEach(function (s, j) { var n = n0[j] + s[1] * x; if (s[2] === 's') { if (n <= 0) { if (s[1] < 0) d = 0; else i = 0; } return; } var p = Math.max(0, n * R * r.T / r.V); if (s[1] < 0) d *= Math.pow(p, -s[1]); else i *= Math.pow(p, s[1]); }); return d - i; }
 var x = 0, tt = 0, X = T.X, meta = null, nov = null; for (var k = 0; k < 400000 && nov === null; k++) { var h = 2e-3 * Math.abs(X) / Math.max(1e-300, Math.abs(v(x))) * Math.max(0.02, 1 - x / X), k1 = v(x), k2 = v(x + h * k1 / 2), k3 = v(x + h * k2 / 2), k4 = v(x + h * k3), y = x + h * (k1 + 2 * k2 + 2 * k3 + k4) / 6; if (meta === null && y / X >= 0.5) meta = tt + h * (0.5 - x / X) / (y / X - x / X); if (y / X >= 0.9) nov = tt + h * (0.9 - x / X) / (y / X - x / X); x = y; tt += h; }
 function quando(f) { var a = 0, b = T.fine; for (var i = 0; i < 80; i++) { var m = (a + b) / 2; if (T.xiA(m) / X < f) a = m; else b = m; } return (a + b) / 2; }
 chk(r.id + ': tempo per il 90% / tempo per il 50%', quando(0.9) / quando(0.5), nov / meta, 0.01);
 var f = M.foto(rx, r.n0, T.X, am), fine = T.eq.raggiunto; t(r.id + ': alla fine diretta = inversa e Q = K', !fine || (vic(f.v.d, f.v.i, 1e-6) && vic(f.Q, r.K, 1e-6)));
});
/* ---- 2) volume soglia e P(V) ---- */
var caco3 = AtlasB6._core.REAZIONI.filter(function (r) { return r.id === 'caco3'; })[0]; chk('V* del CaCO₃ = n·RT/K', M.volumeSoglia(AtlasB6._core.rxDi(caco3), caco3.n0, caco3.T), 0.05 * R * caco3.T / 0.25);
var hs = AtlasB6._core.REAZIONI.filter(function (r) { return r.id === 'nh4hs'; })[0], n8 = [0.04, 0.02, 0.04]; chk('V* dell’NH₄HS', M.volumeSoglia(AtlasB6._core.rxDi(hs), hs.n0, hs.T), R * hs.T * Math.sqrt((hs.n0[1] + hs.n0[0]) * (hs.n0[2] + hs.n0[0]) / hs.K));
var cv = M.curvaV(AtlasB6._core.rxDi(caco3), caco3.n0, caco3.T, 2, 40, 60), Vs = 0.05 * R * caco3.T / 0.25; t('P(V) del CaCO₃: costante K fino a V*, poi nRT/V', cv.every(function (c) { return vic(c.P, c.V <= Vs ? 0.25 : 0.05 * R * caco3.T / c.V, 1e-6); }));
var hi = AtlasB6._core.REAZIONI[0]; t('senza solidi non c’è V*', M.volumeSoglia(AtlasB6._core.rxDi(hi), hi.n0, hi.T) === null);
/* pressione costante: N₂O₄, α = √(K/(K+4P)) */
var no = AtlasB6._core.REAZIONI[1], rno = AtlasB6._core.rxDi(no); [1, 0.1].forEach(function (P) { var T = M.traiettoria(rno, [0.1, 0], { T: 298.15, P: P }, 7); chk('N₂O₄ a P = ' + P + ' atm: α', T.X / 0.1, Math.sqrt(no.K / (no.K + 4 * P)), 1e-6); });
/* gas inerte */
var ri = M.conInerte(rno, 0.3), a1 = M.traiettoria(ri, [0.1, 0, 0.3], { T: 298.15, V: 2 }, 7).X, a0 = M.traiettoria(rno, [0.1, 0], { T: 298.15, V: 2 }, 7).X, a2 = M.traiettoria(ri, [0.1, 0, 0.3], { T: 298.15, P: 1 }, 7).X, a3 = M.traiettoria(rno, [0.1, 0], { T: 298.15, P: 1 }, 7).X;
t('argon a V costante: niente cambia; a P costante: più dissociazione', vic(a1, a0, 1e-9) && a2 > a3 * 1.05, a0 + ' ' + a2 + ' ' + a3);
/* ---- 3) palline e cubetti ---- */
t('scala delle palline comoda e conto vicino a 48', AtlasB6._core.REAZIONI.every(function (r) { var s = M.scalaPalline(AtlasB6._core.rxDi(r), r.n0, 48), tot = r.n0.reduce(function (a, b) { return a + (isFinite(b) ? b : 0); }, 0), m = s / Math.pow(10, Math.floor(Math.log10(s) + 1e-9)); return [1, 2, 2.5, 5].some(function (q) { return Math.abs(q - m) < 1e-6; }) && tot / s <= 48.001 && tot / s >= 19; }));
chk('cubetto con 1 ione H₃O⁺ a pH 7: lato 255 nm', M.cubetto(1e-7, 1), Math.pow(1 / (1e-7 * 6.02214e26), 1 / 3) * 1e9, 1e-5); chk('quante è l’inverso di cubetto', M.quante(0.02, M.cubetto(0.02, 37)), 37, 1e-9);
/* ---- 4) dati dei compiti: il laboratorio dà i risultati scritti in forma chiusa ---- */
function lab(id, V, n0, T) { var c = E.COMPITI.filter(function (q) { return q.id === id; })[0], r = E.reazione(c.r), K = c.K || r.K, TT = T || c.T || r.T, nn = n0 || c.n0 || r.n0, VV = V || c.V || r.V; var e = E.equilibrioDi(r, nn, VV, TT, K); e.r = r; e.n0 = nn; e.P = E.ngas(r, e.n) * R * TT / VV; e.rx = AtlasB6._core.rxDi(r, K); return e; }
var UM = { C: 12.011, H2O: 18.015, NH4NO3: 80.043, KClO3: 122.55, NH4Cl: 53.49, KCl: 74.55 };
var e = lab('P6.1'), nC = 12 / UM.C, nW = 25 / UM.H2O; // V*: tutto C consumato, K = nC²/(nW − nC)·RT/V
chk('P6.1: V* dove finisce il carbonio', M.volumeSoglia(e.rx, e.n0, e.T), nC * nC / (nW - nC) * R * e.T / e.K, 2e-3); e = lab('P6.1', 60); chk('P6.1: oltre V*, P = (nW + nC)RT/V', e.P, (nW + nC) * R * e.T / 60, 1e-3);
e = lab('P6.2'); chk('P6.2: a 10 L P = 1,48 atm', e.P, 1.48, 1e-6); e = lab('P6.2', 35); chk('P6.2: a 35 L il solido finisce', e.P, 3 * 18 / UM.NH4NO3 * R * 523.15 / 35, 1e-3); t('P6.2: solido davvero finito', !e.raggiunto && e.P < 1.48);
e = lab('P6.3'); chk('P6.3: p(O₂) = 3,52^(2/3)', e.P, Math.pow(3.52, 2 / 3)); chk('P6.3: V* = 3/2·n·RT/p', M.volumeSoglia(e.rx, e.n0, e.T), 1.5 * 12.8 / UM.KClO3 * R * 373.15 / Math.pow(3.52, 2 / 3), 1e-3);
[5, 15].forEach(function (V) { e = lab('P6.4', V); var q = mie(e.r.sp, e.n0, V, e.T, e.K); chk('P6.4: fosgene a ' + V + ' L', e.n[0], q.n[0]); });
e = lab('P6.5'); chk('P6.5: Q iniziale', E.Qdi(e.r, { n: e.n0, V: 15, T: 300, K: e.K }), 0.1 * R * 300 / 15, 1e-6); e = lab('P6.5', 1.75 * R * 300 / 0.307); chk('P6.5: al volume trovato le moli totali sono 0,650', E.ngas(e.r, e.n), 0.65, 1e-6); t('P6.5: ≈ 140 L', Math.abs(1.75 * R * 300 / 0.307 - 140.3) < 0.1);
[15, 0.75].forEach(function (V) { e = lab('P6.6', V); var z = 4.5e-2 / (0.5 * R * 673.15 / V), al = (-z + Math.sqrt(z * z + 4 * z)) / 2; chk('P6.6: α a ' + V + ' L', 1 - e.n[0] / 0.5, al, 1e-6); });
e = lab('P6.7'); t('P6.7: (n NO₂)²/(V·n N₂O₄) = 5,7·10⁻³', vic(e.n[1] * e.n[1] / (0.4 * e.n[0]), 5.7e-3, 1e-6), 1 - e.n[0] / 0.85);
e = lab('P6.8'); t('P6.8: p(NH₃)·p(H₂S) = 0,0500', vic(e.n[1] * e.n[2] * Math.pow(R * 298.15 / 4, 2), 0.05, 1e-6));
e = lab('P6.9'); chk('P6.9: partenza 780 + 290 torr', E.ngas(e.r, e.n0) * R * 650 / 10 * 760, 1070, 1e-6); chk('P6.9: Cl₂O 300 torr all’equilibrio', e.n[0] * R * 650 / 10 * 760, 300, 1e-6); chk('P6.9: O₂ 240 torr', e.n[2] * R * 650 / 10 * 760, 240, 1e-6); chk('P6.9: P finale 1310 torr', e.P * 760, 1310, 1e-6);
e = lab('P6.10b'); chk('P6.10: p(NH₃) = √K', e.n[1] * R * 548.15 / 1, Math.sqrt(1.04e-2), 1e-6); t('P6.10: 0,102 atm (docente)', Math.abs(e.P / 2 - 0.102) < 5e-4);
e = lab('P6.10a'); var m10 = mie(e.r.sp, e.n0, 10, 298.15, e.K); chk('P6.10 (2a): PCl₅', e.n[0], m10.n[0]); e = lab('P6.11'); chk('P6.11: HI = 2·√50/(2 + √50)', e.n[2], 2 * Math.sqrt(50) / (2 + Math.sqrt(50)), 1e-6);
e = lab('P6.12'); chk('P6.12: p(CO)²/p(CO₂) = 1,90', Math.pow(e.n[2] * R * 1100 / 10, 2) / (e.n[1] * R * 1100 / 10), 1.9, 1e-6);
var c13 = E.COMPITI.filter(function (q) { return q.id === 'P6.13'; })[0]; t('P6.13: parte già a pressione costante di 1 atm', c13.P === 1 && c13.r === 'n2o4');
/* ---- 5) domande "Prevedi": 3000 domande, risposta rifatta con la bisezione e con Le Châtelier ---- */
var s = 2024; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; } var visti = {}, male = [], nQ = 3000;
for (var i = 0; i < nQ; i++) {
 var d = E.domanda(rnd), sp = d.R.sp, a = d.prima, z = d.dopo, dn = 0, g, risp, big = z.n.map(function (v) { return isFinite(v) ? v : 1e6; }); sp.forEach(function (q) { if (q[2] === 'g') dn += q[1]; }); visti[d.d.tipo + '/' + d.tipo] = (visti[d.d.tipo + '/' + d.tipo] || 0) + 1;
 var q0 = qp(sp, a.n, a.V, a.T), q1 = qp(sp, z.n, z.V, z.T), eq = mie(sp, big, z.V, z.T, z.K), somma = big.reduce(function (u, v) { return u + (v < 1e5 ? v : 0); }, 0), fermo = Math.abs(eq.x) < 1e-6 * somma;
 if (!vic(q0, a.K, 1e-6) && a.raggiunto) male.push('partenza non all’equilibrio ' + d.R.id);
 if (d.tipo === 'verso') risp = fermo ? 'nessuno' : eq.x > 0 ? 'destra' : 'sinistra';
 else if (d.tipo === 'Q') risp = vic(q1, q0, 1e-6) ? 'ug' : q1 > q0 ? 'su' : 'giu';
 else if (d.tipo === 'K') risp = vic(z.K, a.K, 1e-9) ? 'ug' : z.K > a.K ? 'su' : 'giu';
 else if (d.tipo === 'altro') risp = vic(eq.n[d.specie], a.n[d.specie], 1e-6) ? 'ug' : eq.n[d.specie] > a.n[d.specie] ? 'su' : 'giu';
 else { var P0 = E.ngas(d.R, a.n) * R * a.T / a.V, P2 = E.ngas(d.R, eq.n) * R * z.T / z.V; risp = vic(P2, 2 * P0, 1e-6) ? 'dop' : vic(P2, P0, 1e-6) ? 'ug' : P2 > P0 ? 'su' : 'giu'; }
 if (risp !== d.giusta) male.push(d.R.id + ' ' + d.d.tipo + ' ' + d.tipo + ': ' + d.giusta + ' ma ricalcolo ' + risp);
 if (!d.opzioni.some(function (o) { return o[0] === d.giusta; })) male.push('risposta non tra le opzioni ' + d.tipo);
 if (/NaN|undefined|Infinity/.test(d.testo + d.spiega)) male.push('testo rotto: ' + d.testo + d.spiega);
 if (d.tipo === 'verso' && !fermo && a.raggiunto) { // regole di Le Châtelier
  if (d.d.tipo === 'aggiungi') risp = sp[d.d.i][1] < 0 ? 'destra' : 'sinistra'; if (d.d.tipo === 'togli') risp = sp[d.d.i][1] < 0 ? 'sinistra' : 'destra'; if (d.d.tipo === 'comprimi') risp = dn > 0 ? 'sinistra' : 'destra'; if (d.d.tipo === 'espandi' || d.d.tipo === 'inerteP') risp = dn > 0 ? 'destra' : 'sinistra';
  if (risp !== d.giusta) male.push('contro Le Châtelier: ' + d.testo + ' ' + d.giusta);
 }
}
t(nQ + ' domande: risposta uguale al ricalcolo', !male.length, male.slice(0, 5).join(' | ') || Object.keys(visti).length + ' tipi diversi');
t('ci sono tutti i tipi di disturbo e di domanda', ['aggiungi', 'togli', 'comprimi', 'espandi', 'catalizzatore', 'inerteV', 'inerteP', 'scalda', 'raffredda'].every(function (k) { return visti[k + '/verso']; }) && visti['aggiungi/altro'] && visti['comprimi/press'] && visti['scalda/K']);
/* ---- 6) i compiti citati esistono davvero nel sito ---- */
var testo = require('fs').readFileSync(__dirname + '/../materie/chimica/b6/dati.js', 'utf8'); t('ogni compito citato è un problema del blocco', E.COMPITI.every(function (c) { return testo.indexOf("b6-" + c.id.replace(/[ab]$/, '')) >= 0; }));
console.log('\n' + ok + ' superati, ' + ko + ' falliti'); process.exitCode = ko ? 1 : 0;
