/* Test dell'Esploratore dell'atomo (Blocco 1). Valori di Slater da tabelle standard (es. Atkins, Housecroft). */
require('../materie/chimica/b1/atlante.js'); require('../materie/chimica/b1/esploratore.js');
var E = EsploratoreB1._core, C = AtlasB1._core, D = C.C, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function near(a, b, e) { return Math.abs(a - b) <= (e || 1e-9); }
var Zs = function (Z, k) { var o = D.groundNeutral54(Z); return E.zeffSlater(Z, o, parseInt(k, 10), 'spdf'.indexOf(k.slice(-1))); };
[[1, '1s', 1.00], [2, '1s', 1.70], [6, '2p', 3.25], [7, '2p', 3.90], [8, '2p', 4.55], [9, '2p', 5.20], [3, '2s', 1.30], [11, '3s', 2.20],
 [17, '3p', 6.10], [19, '4s', 2.20], [20, '4s', 2.85], [26, '3d', 6.25], [26, '4s', 3.75], [30, '3d', 8.85], [30, '4s', 4.35], [35, '4p', 7.60], [6, '1s', 5.70]]
 .forEach(function (x) { var v = Zs(x[0], x[1]); t('Z_eff Slater ' + D.SYM54[x[0] - 1] + ' ' + x[1] + ' = ' + x[2], near(v, x[2], 1e-9), v.toFixed(4)); });
// ione: Fe3+ 3d5 -> 26 - (4*0.35 + 18) = 6.60
var fe3 = C.ionOcc(26, 3); t('Z_eff Slater Fe3+ 3d = 6.60', near(E.zeffSlater(26, fe3, 3, 2), 6.6), E.zeffSlater(26, fe3, 3, 2));
// radiale generale: <r> numerico = formula idrogenoide; nodi = n-l-1
[[1, 0], [2, 0], [2, 1], [3, 0], [3, 2], [4, 0], [4, 1], [5, 0], [5, 1], [4, 2]].forEach(function (p) {
 [1, 2.2, 5.7].forEach(function (z) {
  var tb = E.radialTable(p[0], p[1], z), exp = E.meanRHyd(p[0], p[1], z);
  t('<r> ' + p[0] + 'spd'[p[1]] + ' Z=' + z + ' numerico = (3n²-l(l+1))/2Z', Math.abs(tb.mean - exp) / exp < 2e-3, tb.mean.toFixed(4) + ' vs ' + exp.toFixed(4));
 });
 var s = 0, prev = E.Rgen(p[0], p[1], 1e-6, 1), r, v;
 for (r = 0.01; r < 80; r += 0.01) { v = E.Rgen(p[0], p[1], r, 1); if (v * prev < 0) s++; prev = v; }
 t('nodi radiali ' + p[0] + 'spd'[p[1]] + ' = ' + (p[0] - p[1] - 1), s === p[0] - p[1] - 1, s);
});
// coerenza con le radiali esatte del core (Z=1): stessa forma a meno della normalizzazione
[[2, 0], [3, 1], [3, 2]].forEach(function (p) {
 var r1 = 1.3, r2 = 4.7, a = E.Rgen(p[0], p[1], r1, 1) / C.R(p[0], p[1], r1), b = E.Rgen(p[0], p[1], r2, 1) / C.R(p[0], p[1], r2);
 t('Rgen ∝ R esatta ' + p[0] + 'spd'[p[1]], near(a / b, 1, 1e-9), (a / b).toFixed(12));
});
// cariche ammesse
t('ioni oltre Kr non ammessi', !E.chargeOk(40, 2) && E.chargeOk(40, 0));
t('O2- ammesso, O3- no', E.chargeOk(8, -2) && !E.chargeOk(8, -3));
t('Fe3+ ammesso', E.chargeOk(26, 3));
// ultimo sottoguscio Aufbau
t('ultimo Aufbau: K 4s, Sc 3d, Ga 4p, O 2p', E.ultimoAufbau(19) === '4s' && E.ultimoAufbau(21) === '3d' && E.ultimoAufbau(31) === '4p' && E.ultimoAufbau(8) === '2p');
t('valenza 4d: Ag "solo 5s: 1 · con i 4d: 11"', E.valTesto(47, D.groundNeutral54(47), 0) === 'solo 5s: 1 · con i 4d: 11');
// domande: 3000 estrazioni, risposta presente tra le opzioni, opzioni distinte, risposta = ricalcolo indipendente
var seed = 12345, rng = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
var bad = [], cnt = {};
for (var i = 0; i < 3000; i++) {
 var tipo = E.QTYPES[i % E.QTYPES.length].id, Z = 1 + Math.floor(rng() * 54), d = E.domanda(tipo, Z, rng), exp;
 cnt[tipo] = (cnt[tipo] || 0) + 1;
 if (d.opz.indexOf(d.ok) < 0) bad.push(tipo + ' risposta non tra le opzioni Z=' + d.Z);
 if (d.opz.length < 3 || d.opz.some(function (x, j) { return d.opz.indexOf(x) !== j; })) bad.push(tipo + ' opzioni ' + d.opz.join('/'));
 if (tipo === 'espspaiati') exp = String(C.unpairedOcc(D.groundNeutral54(d.Z)));
 else if (tipo === 'espvalenza') { if ((d.Z >= 21 && d.Z <= 30) || d.Z > 36) bad.push('valenza su metallo di transizione o Z>36: ' + d.Z); exp = String(C.valence(d.Z, C.groundNeutral(d.Z))); }
 else if (tipo === 'espultimo') { if (C.EXC[d.Z] || d.Z > 36) bad.push('ultimo su eccezione ' + d.Z); exp = E.ultimoAufbau(d.Z); }
 else if (tipo === 'espione') exp = String(C.unpairedOcc(C.ionOcc(d.Z, d.q)));
 else if (tipo === 'espblocco') { if (d.Z === 2) bad.push('domanda di blocco su He'); exp = D.periodOf(d.Z) + ', ' + D.blockOf(d.Z); }
 else { var o = C.orb(d.orb); exp = /angolari/.test(d.testo) ? String(o.l) : String(o.n - o.l - 1); }
 if (exp !== d.ok) bad.push(tipo + ' Z=' + d.Z + ' atteso ' + exp + ' dato ' + d.ok);
}
t('3000 domande: risposta corretta e opzioni valide', bad.length === 0, bad.slice(0, 5).join(' | '));
t('tutti i 6 tipi generati', Object.keys(cnt).length === 6);
// valori noti
t('Fe2+ 4 spaiati, Fe3+ 5, Cu+ 0, Cr3+ 3, Mn2+ 5', C.unpairedOcc(C.ionOcc(26, 2)) === 4 && C.unpairedOcc(C.ionOcc(26, 3)) === 5 && C.unpairedOcc(C.ionOcc(29, 1)) === 0 && C.unpairedOcc(C.ionOcc(24, 3)) === 3 && C.unpairedOcc(C.ionOcc(25, 2)) === 5);
t('tools: ogni unità esiste nel Blocco 1', (function () {
 global.SITO = undefined; require('../js/core/registro.js'); require('../materie/chimica/materia.js'); require('../materie/chimica/b1/dati.js');
 var u = {}; SITO.byMateria.chimica.blocchi[0].dispense.forEach(function (d) { d.unita.forEach(function (x) { u[x.id] = 1; }); });
 return EsploratoreB1.tools.concat(AtlasB1.tools).every(function (tl) { return tl.units.every(function (x) { return u[x]; }); });
})());
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exitCode = 1;
