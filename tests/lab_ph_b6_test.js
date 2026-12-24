/* Test del laboratorio del pH (b6/lab_ph.js): pH rifatto qui con un bilancio di carica scritto a parte, esempi degli appunti, compiti, domande. */
require('../materie/chimica/b6/lab_ph.js');
var P = B6LAB.ph._core, ok = 0, ko = 0, KW = 1e-14;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(n, a, b, tol) { t(n, Math.abs(a - b) <= tol, a + ' vs ' + b); }
/* ---- bilancio di carica indipendente: ogni soluto è una lista di ioni forti (carica·C) e di coppie HA/A ---- */
var KA = { 'HClO₂': 1.5e-2, 'HF': 6.8e-4, 'HCOOH': 1.8e-4, 'CH₃COOH': 1.75e-5, 'HClO': 2.3e-11 }, KB = { 'metilammina': 4.6e-4, 'NH₃': 1.75e-5, 'idrazina': 1.7e-6, 'anilina': 4.3e-10 };
function mio(L) { // L = [[tipo, C, K, nOH]]
 function f(p) { var h = Math.pow(10, -p), s = h - KW / h; L.forEach(function (x) { var c = x[1], K = x[2]; if (x[0] === 'af') s -= c; if (x[0] === 'bf') s += c * (x[3] || 1); if (x[0] === 'ad') s -= c / (1 + h / K); if (x[0] === 'sa') s += c - c / (1 + h / K); if (x[0] === 'bd') { var Ka = KW / K; s += c / (1 + Ka / h); } if (x[0] === 'sb') { var Kc = KW / K; s += c / (1 + Kc / h) - c; } }); return s; }
 var a = -2, b = 16; for (var i = 0; i < 200; i++) { var m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } return (a + b) / 2;
}
function voce(q, c) { return [q.tipo, c, q.K, q.nOH]; }
/* costanti: le stesse della slide 18 p. 10 */
P.SOL.forEach(function (q) { if (q.compito || !q.K) return; var k = q.HA ? KA[q.HA] : KB[q.id.slice(2)] || KB['NH₃']; if (Math.abs(q.K - k) > 1e-15) t('costante di ' + q.nome, false, q.K + ' ' + k); });
t('costanti uguali alla slide 18', true);
/* pH esatto di tutti i soluti da 10⁻⁹ a 1 M */
var peggio = 0; P.SOL.forEach(function (q) { for (var e = -9; e <= 0; e += 0.5) { var c = Math.pow(10, e); peggio = Math.max(peggio, Math.abs(P.pHdi(q, c) - mio([voce(q, c)]))); } }); t('pH esatto di ' + P.SOL.length + ' soluti per 19 concentrazioni', peggio < 1e-6, peggio);
/* esempi degli appunti */
function ph(id, c) { return P.pHdi(P.sol(id), c); }
vic('es. 7: HCl 10⁻⁸ M', ph('hcl', 1e-8), 6.98, 0.005); vic('HCl 10⁻⁷ M', ph('hcl', 1e-7), 6.79, 0.005); vic('HCl 10⁻⁶ M', ph('hcl', 1e-6), 5.996, 0.001);
var b8 = P.becher({ id: 'a:CH₃COOH', C: 1e-3, V: 100 }, { id: 'acqua' }, 0); vic('es. 8: pH 3,91', b8.pH, 3.91, 0.005); vic('es. 8: α 0,124', b8.alfa, 0.124, 0.0006); var b9 = P.becher({ id: 'a:CH₃COOH', C: 0.1, V: 100 }, { id: 'acqua' }, 0); vic('es. 9: pH 2,88', b9.pH, 2.88, 0.005); vic('es. 9: α 0,0132', b9.alfa, 0.0132, 0.0001);
var c10 = P.COMPITI.filter(function (c) { return c.id === 'es. 10'; })[0], b10 = P.becher(c10.a, c10.b, c10.VB); vic('es. 10: acido acetico + HCl, pH 2,72', b10.pH, 2.72, 0.005); vic('es. 10: α 9,14·10⁻³', b10.alfa, 9.14e-3, 6e-5);
vic('es. 11: NH₃ 0,10 M, pH 11,12', ph('b:NH₃', 0.1), 11.12, 0.005); vic('CH₃COONa 0,10 M, pH 8,88', ph('ch3coona', 0.1), 8.88, 0.005); vic('NaCl, pH 7', ph('nacl', 0.1), 7, 1e-6); vic('Ca(OH)₂ 0,010 M: pOH = −log 0,020', ph('caoh2', 0.01), 14 + Math.log10(0.02), 1e-4);
/* compiti in forma chiusa */
function com(id) { var c = P.COMPITI.filter(function (x) { return x.id === id; })[0]; return P.becher(c.a, c.b, c.VB); }
function q2(b, c) { return (-b + Math.sqrt(b * b - 4 * c)) / 2; }
var cs = 1.5e-4 * 60 / 150, cw = 2.2e-3 * 90 / 150, x = q2(cs + 7e-4, -7e-4 * cw); vic('P6.14', com('P6.14').pH, 14 + Math.log10(cs + x), 2e-4);
cs = 2.2e-5 * 40 / 150; cw = 0.025 * 110 / 150; x = q2(cs + 1.8e-5, -1.8e-5 * cw); vic('P6.15: pH', com('P6.15').pH, 14 + Math.log10(cs + x), 2e-4); vic('P6.15: α', com('P6.15').alfa, x / cw, 1e-5);
vic('P6.19 a', com('P6.19').pH, -Math.log10(q2(1.8e-5, -1.8e-6)), 2e-4); var c19 = P.COMPITI.filter(function (c) { return c.id === 'P6.19'; })[0], d19 = P.becher(c19.a, c19.b, 990); vic('P6.19 b: dopo 990 mL d’acqua', d19.pH, -Math.log10(q2(1.8e-5, -1.8e-8)), 2e-4); vic('P6.19 b: C = 1,00·10⁻³ M', d19.L[0][1], 1e-3, 1e-12);
vic('P6.20 a', com('P6.20a').pH, 14 + Math.log10(Math.sqrt(1e-14 / 1.8e-5 * 0.2)), 1e-3); vic('P6.20 b', com('P6.20b').pH, -Math.log10(8e-4 / 0.12), 1e-6);
/* specie: massa conservata, soluzione neutra, costanti rispettate */
function carica(n) { var m = /([²³]?)([⁺⁻])$/.exec(n); return m ? (m[2] === '⁺' ? 1 : -1) * (m[1] === '²' ? 2 : m[1] === '³' ? 3 : 1) : 0; }
var male = []; P.SOL.forEach(function (q, i) { [1e-6, 1e-3, 0.2].forEach(function (c) { P.SOL.slice(i % 5, i % 5 + 6).forEach(function (r) { var B = P.becher({ id: q.id, C: c, V: 100 }, { id: r.id, C: 0.03 }, 40), z = 0, tot = 0; B.sp.forEach(function (s) { z += carica(s.nome) * s.c; tot += Math.abs(carica(s.nome)) * s.c; }); if (Math.abs(z) > 1e-9 * tot) male.push(q.nome + '+' + r.nome + ' carica ' + z / tot); if (Math.abs(B.pH - mio(q === r ? [voce(q, (c * 100 + 0.03 * 40) / 140)] : [voce(q, c * 100 / 140), voce(r, 0.03 * 40 / 140)])) > 1e-6) male.push(q.nome + '+' + r.nome + ' pH'); }); }); });
t('miscele: soluzione neutra e pH uguale al ricalcolo', !male.length, male.slice(0, 4).join(' | '));
/* metodo del compito: dà il pH esatto (entro 0,02) quando non avverte del contrario, e il numero scritto è quello */
male = []; P.SOL.forEach(function (q) { [1, 0.3, 0.1, 0.02, 5e-3, 1e-3, 1e-4, 1e-6, 1e-8].forEach(function (c) { var m = P.metodo(q, c), e = mio([voce(q, c)]); if (m.ok && Math.abs(m.pH - e) > 0.02) male.push(q.nome + ' ' + c + ' ' + m.pH + ' ' + e); if (q.tipo !== 'sn') { var s = m.passi.filter(function (p) { return /pH = /.test(p); }).pop(), v = parseFloat(s.replace(/.*pH = (14 − pOH = )?/, '').replace(',', '.')); if (Math.abs(v - m.pH) > 0.0051) male.push('testo ' + q.nome + ' ' + s); } if (/NaN|undefined/.test(m.passi.join())) male.push('testo rotto'); }); });
t('metodo del compito contro pH esatto', !male.length, male.slice(0, 5).join(' | '));
male = []; [['hcl', 'naoh'], ['naoh', 'hno3'], ['caoh2', 'hcl'], ['hcl', 'hno3'], ['naoh', 'baoh2'], ['a:HF', 'hcl'], ['hcl', 'a:CH₃COOH'], ['b:NH₃', 'naoh'], ['caoh2', 'b:metilammina'], ['boh', 'koh']].forEach(function (c) { [[0.05, 80, 0.08, 40], [0.02, 100, 0.011, 30], [1e-3, 50, 0.2, 90]].forEach(function (n) { var a = { id: c[0], C: n[0], V: n[1] }, b = { id: c[1], C: n[2] }, m = P.metodoMiscela(a, b, n[3]), Vt = n[1] + n[3], e = mio([voce(P.sol(c[0]), n[0] * n[1] / Vt), voce(P.sol(c[1]), n[2] * n[3] / Vt)]); if (Math.abs(m.pH - e) > 0.005) male.push(c + ' ' + n + ' ' + m.pH + ' ' + e); }); });
t('metodo per le miscele contro pH esatto', !male.length, male.slice(0, 4).join(' | ')); t('acido debole + base forte: niente metodo inventato', P.metodoMiscela({ id: 'a:HF', C: 0.1, V: 100 }, { id: 'naoh', C: 0.1 }, 30).pH === null);
/* limite C = 2500·K della verifica X ≤ A/50 */
var KAc = 1.75e-5; t('50·√(K·C) = C proprio a C = 2500·K', Math.abs(50 * Math.sqrt(KAc * 2500 * KAc) / (2500 * KAc) - 1) < 1e-12 && P.metodo(P.sol('a:CH₃COOH'), 2500 * KAc * 1.001).passi.length === 3 && P.metodo(P.sol('a:CH₃COOH'), 2500 * KAc * 0.999).passi.length === 4);
/* domande "Prevedi" */
var s = 77; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; } var visti = {}; male = [];
for (var i = 0; i < 3000; i++) {
 var d = P.domanda(rnd), qa = P.sol(d.a.id), r; visti[d.tipo] = (visti[d.tipo] || 0) + 1; if (/NaN|undefined|Infinity/.test(d.testo + d.spiega)) male.push('testo rotto ' + d.testo);
 var p0 = mio([voce(qa, d.a.C)]);
 if (d.tipo === 'zona') r = p0 < 6.995 ? 'acido' : p0 > 7.005 ? 'basico' : 'neutro';
 else if (d.tipo === 'diluisci') { var dd = mio([voce(qa, d.a.C / 10)]) - p0; r = dd > 0.9 && dd < 1.1 ? 'p1' : dd > 0.4 && dd < 0.6 ? 'p5' : dd < -0.4 && dd > -0.6 ? 'm5' : dd < -0.9 && dd > -1.1 ? 'm1' : '?'; }
 else if (d.tipo === 'alfa') r = qa.tipo === 'af' ? 'ug' : 'su';
 else if (d.tipo === 'confronta') r = p0 < mio([voce(P.sol(d.altro), d.a.C)]) ? 'a' : 'b';
 else if (d.tipo === 'approx') r = d.a.C >= 2500 * qa.K ? 'si' : 'no';
 else { var e = d.tipo === 'numero' ? p0 : mio([voce(qa, d.a.C * d.a.V / (d.a.V + d.VB1)), voce(P.sol(d.b.id), d.b.C * d.VB1 / (d.a.V + d.VB1))]); if (Math.abs(e - d.numero) > 1e-6) male.push(d.testo + ' ' + d.numero + ' ' + e); var ult = d.spiega.slice(d.spiega.lastIndexOf('pH = ')).split('. ')[0].match(/\d+(,\d+)?/g).pop().replace(',', '.'); if (Math.abs(parseFloat(ult) - e) > 0.03) male.push('spiegazione diversa dal risultato: ' + d.testo + ' ' + ult + ' ' + e); continue; }
 if (r !== d.giusta) male.push(d.testo + ' → ' + d.giusta + ' ma ricalcolo ' + r); if (!d.opzioni.some(function (o) { return o[0] === d.giusta; })) male.push('opzione mancante');
}
t('3000 domande: risposta uguale al ricalcolo', !male.length, male.slice(0, 4).join(' | ') || JSON.stringify(visti)); t('tutti i tipi di domanda', Object.keys(visti).length === 7);
/* sfide: i valori suggeriti danno davvero il risultato */
vic('sfida 1: C = x + x²/Ka', ph('a:CH₃COOH', Math.pow(10, -3.5) + Math.pow(10, -7) / KAc), 3.5, 0.002); vic('sfida 1: 6,03·10⁻³ M', Math.pow(10, -3.5) + Math.pow(10, -7) / KAc, 6.03e-3, 5e-6); vic('sfida 2: 0,0581 M', ph('a:CH₃COOH', 0.0581), 3, 0.002); vic('sfida 3: 100 → 500 mL', P.becher({ id: 'hcl', C: 0.1, V: 100 }, { id: 'acqua' }, 400).pH, 1.7, 0.002); vic('sfida 5: 64 mL', P.becher({ id: 'naoh', C: 0.08, V: 40 }, { id: 'hcl', C: 0.05 }, 64).pH, 7, 0.01);
for (var u = 0, brutti = 0; u <= 140; u++) P.tinta(u / 10).forEach(function (v) { if (!(v >= 0 && v <= 255)) brutti++; }); t('colori dell’indicatore validi', !brutti);
console.log('\n' + ok + ' superati, ' + ko + ' falliti'); process.exitCode = ko ? 1 : 0;
