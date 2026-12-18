/* Verifica indipendente degli esercizi svolti del Blocco 6 (materie/chimica/b6/svolti.js).
 * Ogni risultato è ricalcolato QUI con formule chiuse (quadratiche, relazioni lineari, Nernst scritto a mano),
 * senza usare il risolutore generale; dove esiste, si confronta con la soluzione della docente. */
require('../materie/chimica/b6/core.js'); require('../materie/chimica/b6/svolti.js');
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/chimica/materia.js'); require('../materie/chimica/b6/dati.js');
var S = SvoltiB6._core, P = {}, ok = 0, ko = 0;
S.PROB.forEach(function (p) { P[p.id] = p; });
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function r(id, k) { return P[id].ris[k].v; }
function chk(id, k, atteso, tol) { var v = r(id, k); t(id + ' · ' + P[id].ris[k].nome + ' = ' + atteso, Math.abs(v - atteso) <= (tol || 1e-4) * Math.abs(atteso), v); }
var R = 0.08206, F = 96485, N = 0.0592, lg = Math.log10;
function q2(a, b, c) { return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a); }
var M = { C: 12.011, H2O: 2 * 1.008 + 15.999, NH4NO3: 2 * 14.007 + 4 * 1.008 + 3 * 15.999, KClO3: 39.098 + 35.45 + 3 * 15.999, NH4HS: 14.007 + 5 * 1.008 + 32.06, NH4Cl: 14.007 + 4 * 1.008 + 35.45, MgF2: 24.305 + 2 * 18.998, Ag: 107.87, Ni: 58.693, Cu: 63.546 };

// P6.1
var T = 973.15, nC = 12 / M.C, nW = 25 / M.H2O, Vs = nC * nC * R * T / (10.5 * (nW - nC));
chk('P6.1', 0, Vs); chk('P6.1', 1, (nW + nC) * R * T / Vs);
t('P6.1 · continuità di P(V) in V*', Math.abs(P['P6.1'].grafico.f(Vs * (1 - 1e-9)) - P['P6.1'].grafico.f(Vs * (1 + 1e-9))) < 1e-6);
// P6.2
var Kp2 = (1.48 / 3) * Math.pow(2 * 1.48 / 3, 2); chk('P6.2', 0, Kp2); chk('P6.2', 1, 3 * (18 / M.NH4NO3) * R * 523.15 / 35);
t('P6.2 · a 35 L il solido non basta', 1.48 * 35 / (R * 523.15) / 3 > 18 / M.NH4NO3);
// P6.3
var pO2 = Math.pow(3.52, 2 / 3); chk('P6.3', 0, pO2); chk('P6.3', 1, 1.5 * 12.8 / M.KClO3 * R * 373.15 / pO2);
// P6.4: (0,1 − y)²·a = K·y con a = RT/V
function fosgene(V) { var a = R * 668.15 / V, y = (2 * 0.1 * a + 0.046 - Math.sqrt(Math.pow(2 * 0.1 * a + 0.046, 2) - 4 * a * a * 0.01)) / (2 * a); return { y: y, P: (0.2 - y) * a }; }
chk('P6.4', 0, fosgene(5).y / (0.2 - fosgene(5).y)); chk('P6.4', 1, fosgene(5).P); chk('P6.4', 2, fosgene(15).P);
// P6.5
chk('P6.5', 0, 0.1 * R * 300 / 15); chk('P6.5', 1, 1.75 * R * 300 / 0.307);
// P6.6: α²/(1−α) = K/(nRT/V)
function alfa(V) { var b = 0.045 / (0.5 * R * 673.15 / V); return q2(1, b, -b); }
chk('P6.6', 0, alfa(15)); chk('P6.6', 1, alfa(0.75));
// P6.7: residuo dell'equazione di Kc e α dimezzato
var a7 = r('P6.7', 0), x7 = a7 * 0.85;
t('P6.7 · (0,025 + 2x)²/(0,4(0,85 − x)) = 5,7e-3', Math.abs(Math.pow(0.025 + 2 * x7, 2) / (0.4 * (0.85 - x7)) - 5.7e-3) < 1e-9);
var V7 = r('P6.7', 1), x7a = a7 / 2 * 0.85, n7 = r('P6.7', 2);
t('P6.7a · al volume trovato α = α/2', Math.abs(Math.pow(0.025 + 2 * x7a, 2) / (V7 * (0.85 - x7a)) - 5.7e-3) < 1e-8, V7);
t('P6.7b · con n(NO₂) trovato α = α/2', Math.abs(Math.pow(n7 + 2 * x7a, 2) / (0.4 * (0.85 - x7a)) - 5.7e-3) < 1e-8, n7);
t('P6.7 · Le Châtelier: V più piccolo e più NO₂', V7 < 0.4 && n7 > 0.025);
// P6.8
var a8 = R * 298.15 / 4, x8 = q2(1, 0.06, 0.0008 - 0.05 / (a8 * a8));
chk('P6.8', 0, (0.02 + x8) * a8); chk('P6.8', 1, (0.04 + x8) * a8); chk('P6.8', 2, x8 * M.NH4HS, 1e-3); chk('P6.8', 3, R * 298.15 * Math.sqrt((0.02 + x8 / 2) * (0.04 + x8 / 2) / 0.05));
// P6.9
chk('P6.9', 0, Math.pow(770 / 760, 2) * (240 / 760) / Math.pow(300 / 760, 2)); chk('P6.9', 1, 480 / 780);
// P6.10 (soluzioni della docente: 0,102 atm e 0,859 g)
var a10 = R * 298.15 / 10, x10 = q2(1, 0.3 + 0.307 / a10, 0.02 - 0.307 * 0.2 / a10);
chk('P6.10', 0, 0.2 - x10);
var a5 = 2 * a10, y5 = (0.3 + 0.307 / a5 - Math.sqrt(Math.pow(0.3 + 0.307 / a5, 2) - 4 * (0.02 - 0.307 * 0.2 / a5))) / 2;
chk('P6.10', 1, 0.2 + y5);
t('P6.10 · (4b) = 0,102 atm (docente)', Math.abs(r('P6.10', 2) - 0.102) < 0.0005); t('P6.10 · (4c) = 0,859 g (docente)', Math.abs(r('P6.10', 3) - 0.859) < 0.001);
// P6.11
var x11 = Math.sqrt(50) / (2 + Math.sqrt(50)), h2 = 1 - x11 + 0.5, i2 = 1 - x11, hi = 2 * x11;
var y11 = (function () { var a = 4 - 50, b = 4 * hi + 50 * (h2 + i2), c = hi * hi - 50 * h2 * i2; var r1 = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a), r2 = (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a); return [r1, r2].filter(function (z) { return z > 0 && z < i2; })[0]; })();
chk('P6.11', 0, 2 * x11); chk('P6.11', 1, hi + 2 * y11); chk('P6.11', 2, i2 - y11);
// P6.12
var p0 = 0.2 * R * 1100 / 10, y12 = q2(4, 1.9, -1.9 * p0);
chk('P6.12', 0, p0 + y12); chk('P6.12', 1, 2 * 1.9);
var pc = 2 * (p0 - y12), pco = 4 * y12, z12 = q2(4, -(4 * pco + 1.9), pco * pco - 1.9 * pc);    // torna indietro di z: (pco − 2z)² = 1,9 (pc + z)
z12 = (4 * pco + 1.9 - Math.sqrt(Math.pow(4 * pco + 1.9, 2) - 16 * (pco * pco - 1.9 * pc))) / 8;
chk('P6.12', 2, pc + z12 + pco - 2 * z12);
// P6.13
chk('P6.13', 0, Math.sqrt(0.15 / 4.15)); chk('P6.13', 1, Math.sqrt(0.15 / 0.55)); chk('P6.13', 2, 0.1125);
// compito 30/01/2026 n. 3
var ac = R * 973.15 / 10, k = 10.5 / ac, xc = q2(1, 2.2 + k, 1.2 - 1.2 * k);
chk('C30012026-3', 0, (3.4 + xc) * ac); chk('C30012026-3', 1, (1.2 - xc) / (3.4 + xc) * 100);
// compito 08/02/2023 n. 4: x²/(1−x) = √(Kp/(27 a²))
function ref(V) { var a = R * 1023.15 / V, s = Math.sqrt(3.1e3 / (27 * a * a)), x = q2(1, s, -s); return { x: x, P: (2 + 2 * x) * a }; }
chk('C08022023-4', 0, ref(10).x); chk('C08022023-4', 1, ref(10).P); chk('C08022023-4', 2, ref(25).P);
// P6.14 e P6.15: x² + (Cs + Kb) x − Kb Cw = 0
function bmix(cs, cw, Kb) { var x = q2(1, cs + Kb, -Kb * cw); return { x: x, pH: 14 + lg(cs + x) }; }
chk('P6.14', 0, bmix(6e-5, 1.32e-3, 7e-4).pH);
var b15 = bmix(2.2e-5 * 40 / 150, 0.025 * 110 / 150, 1.8e-5); chk('P6.15', 0, b15.pH); chk('P6.15', 1, b15.x / (0.025 * 110 / 150));
// P6.16–P6.22
chk('P6.16', 0, 4 * Math.pow(1.17e-3, 3)); chk('P6.16', 1, 4 * Math.pow(1.17e-3, 3) / 0.01 * 0.25 * M.MgF2, 1e-3);
chk('P6.17', 0, 4e-11 / Math.pow(1e-2 - 3.2e-3, 2), 1e-3); chk('P6.17', 1, 1e-2 - 3.2e-3, 1e-3);
chk('P6.18', 0, 3.1e-11 / 5e-9);
chk('P6.19', 0, -lg(Math.sqrt(1.8e-6))); chk('P6.19', 1, -lg(q2(1, 1.8e-5, -1.8e-8))); chk('P6.19', 2, q2(1, 1.8e-5, -1.8e-8) / 1e-3);
chk('P6.20', 0, 14 + lg(Math.sqrt(1e-14 / 1.8e-5 * 0.2))); chk('P6.20', 1, -lg(8e-4 / 0.12));
chk('P6.21', 0, Math.pow(1.4e-12, 1 / 3)); chk('P6.21', 1, 14 + lg(2 * Math.pow(1.4e-12, 1 / 3))); chk('P6.21', 2, 5.6e-10);
chk('P6.22', 0, 1.8e-8); chk('P6.22', 1, 1.8e-10 / Math.sqrt(1.1e-10));
// pile Co/Ni: E = Ecat − Ean scritto a mano; scarica lineare
function coni(cCo, VCo, cNi, VNi) {
 var fem = (-0.25 + N / 2 * lg(cNi)) - (-0.28 + N / 2 * lg(cCo)), K = Math.pow(10, 2 * 0.03 / N);
 var z = (K * cNi * VNi / VNi - cCo * VCo / VCo) / (1 / VCo + K / VNi);
 return { fem: fem, z: z, Co: (cCo * VCo + z) / VCo, Ni: (cNi * VNi - z) / VNi };
}
var c1 = coni(0.2, 0.5, 0.4, 0.1), c2 = coni(0.1, 1, 0.2, 0.2);
chk('P6.23', 0, c1.fem); chk('P6.23', 1, c1.Co); chk('P6.23', 2, c1.Ni);
chk('C30012026-1', 1, 2 * c1.z * F);
chk('P6.24', 0, c2.fem); chk('P6.24', 1, 2 * c2.z * F / 0.4);
// P6.25: IO3⁻ limitante
var Eio = 1.085 - N / 6 * lg(0.4 / (4e-3 * 1e-6)), Eag = 0.80 + N * lg(0.25);
chk('P6.25', 0, Eio - Eag); chk('P6.25', 1, 0.25 + 6 * 4e-3); chk('P6.25', 2, 0.1 - 6 * 4e-3);
// P6.26
chk('P6.26', 0, N * lg(0.4 / 0.1) - N * lg(0.2 / 0.1)); chk('P6.26', 1, 0.025 * F / 0.5);
// P6.27 e compito 08/02/2023 n. 3
var hA = q2(1, 1.6e-5, -1.6e-5 * 2.2e-3); chk('P6.27', 0, (0.34 + N / 2 * lg(0.15)) - N * lg(hA));
t('P6.27 · pH finale ≈ −log 0,30', Math.abs(r('P6.27', 1) + lg(0.3)) < 0.001, r('P6.27', 1));
var hB = q2(1, 1.6e-4, -1.6e-4 * 0.2); chk('C08022023-3', 0, (0.77 - N * lg(2)) - N * lg(hB));
t('08/02/2023 n. 3 · pH finale ≈ 0 (H⁺ 1,0 M)', Math.abs(r('C08022023-3', 1)) < 0.001);
// P6.28
var ne = 12.5 / M.Ag, Ei = 1.05 - N / 2 * lg(0.15 / 0.0625), Ef = 1.05 - N / 2 * lg((0.15 + ne / 2) / Math.pow(0.25 - ne, 2));
chk('P6.28', 0, ne * F / 7800); chk('P6.28', 1, Ei - Ef); chk('P6.28', 2, ne / 2 * M.Ni);
// P6.29–P6.33
chk('P6.29', 0, N / 2 * lg(0.5 / 0.012)); chk('P6.29', 1, 0.112 / 1.2);
var K30 = Math.pow(10, -0.03 / N), q30 = q2(1, 0.27125 + 0.25 * K30, 0.25 * 0.02125 - 0.25 * K30 * 0.75);
chk('P6.30', 0, (0.77 - N * lg(0.25 / 0.75)) - (0.80 + N * lg(0.085))); chk('P6.30', 1, (0.02125 + q30) / 0.25);
chk('P6.31', 0, 1.10 - N / 2 * lg(0.01 / 0.5)); chk('P6.31', 1, 0.5 * F / 0.25);
chk('P6.32', 0, N * 2); chk('P6.32', 1, 0.0505);
chk('P6.33', 0, (0.77 - N * lg(0.1 / 0.5)) - (0.34 + N / 2 * lg(0.2))); chk('P6.33', 1, 900 / F / 2 * M.Cu, 1e-3);

// coerenza con i dati: ogni voce di problema/compito ha il suo svolto, e viceversa
var b6 = SITO.byMateria.chimica.blocchi.filter(function (b) { return b.id === 'b6'; })[0], ids = {};
b6.voci.forEach(function (v) { ids[v.id] = v; });
var svolte = {}; S.PROB.forEach(function (p) { p.voci.forEach(function (v) { svolte[v] = 1; if (!ids[v]) t('voce dello svolto esiste nei dati: ' + v, false); }); });
var senza = b6.voci.filter(function (v) { return (v.typ === 'p' || /^ex-C-/.test(v.id)) && !svolte[v.id]; }).map(function (v) { return v.id; });
t('ogni problema e compito d’esame del blocco ha lo svolgimento', senza.length === 0, senza.join(', '));
t('tutti i risultati sono numeri finiti', S.PROB.every(function (p) { return p.ris.every(function (x) { return isFinite(x.v); }) && p.passi.every(function (s) { return !/NaN|Infinity|undefined/.test(s); }); }));
t('lettura dei numeri: "1,5·10^-3", "1,5e-3", "0,48"', Math.abs(S.leggi('1,5·10^-3') - 1.5e-3) < 1e-15 && S.leggi('1,5e-3') === 1.5e-3 && S.leggi('0,48') === 0.48 && Math.abs(S.leggi('2,3 ·10^−4') - 2.3e-4) < 1e-15);
t('verifica: tolleranza 2% e assoluta per il pH', S.verifica({ v: 1 }, 1.019) && !S.verifica({ v: 1 }, 1.03) && S.verifica({ v: 10.85, abs: 0.02 }, 10.86) && !S.verifica({ v: 10.85, abs: 0.02 }, 10.9));

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
