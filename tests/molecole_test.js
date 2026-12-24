/* Test delle molecole disegnate (materie/chimica/core/molecole.js): ogni figura ha gli atomi scritti nella formula, massa giusta, atomi vicini che si toccano. */
globalThis.Lab = globalThis.Lab || {}; require('../materie/chimica/core/molecole.js');
var ok = 0, ko = 0, C = ChiMol; function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
/* composizione letta dalla formula, senza usare il modulo */
function leggi(f) { var c = {}, re = /([A-Z][a-z]?)(\d*)/g, m, s = f.replace(/[+-]$/, ''); while ((m = re.exec(s))) c[m[1]] = (c[m[1]] || 0) + (m[2] ? +m[2] : 1); return c; }
var UMA = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, F: 18.998, P: 30.974, S: 32.06, Cl: 35.45, Br: 79.904, I: 126.90, Ar: 39.948, He: 4.0026, Ne: 20.18, Kr: 83.798, Xe: 131.29, B: 10.81 };
function uguali(a, b) { var k; for (k in a) if (a[k] !== b[k]) return false; for (k in b) if (a[k] !== b[k]) return false; return true; }
Object.keys(C.M).forEach(function (f) {
 var a = leggi(f), b = C.conta(f), m = 0, A = C.M[f]; for (var k in a) m += UMA[k] * a[k];
 var uniti = A.length < 2 || A.every(function (p, i) { return A.some(function (q, j) { return i !== j && Math.hypot(p[1] - q[1], p[2] - q[2]) < C.EL[p[0]][1] + C.EL[q[0]][1]; }); });
 t(f + ': atomi, massa ' + m.toFixed(2) + ', tutti attaccati', uguali(a, b) && Math.abs(C.massa(f) - m) < 0.02 && uniti, JSON.stringify(b));
});
t('nomi con i pedici', C.ascii('N₂O₄') === 'N2O4' && C.ascii('H₃O⁺') === 'H3O+' && Math.abs(C.massa('NH₃') - 17.031) < 0.01);
var P = C.posti(23, 120, 6); t('mucchietto: 23 granelli, tutti sopra il fondo e dentro la larghezza', P.length === 23 && P.every(function (p) { return p[1] <= -6 + 1e-9 && Math.abs(p[0]) <= 66; }));
t('togliendone uno sparisce solo l’ultimo', JSON.stringify(C.posti(22, 120, 6)) === JSON.stringify(P.slice(0, 22)));
console.log('\n' + ok + ' superati, ' + ko + ' falliti'); process.exitCode = ko ? 1 : 0;
