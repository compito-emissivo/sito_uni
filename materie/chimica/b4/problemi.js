/* Problemi del Blocco 4 con soluzione CALCOLATA dai dati del testo (appunti p. 164–169).
 * Costanti come negli appunti: R = 0,08206 L·atm/(mol·K) = 8,314 J/(mol·K); 1 atm = 760 mmHg; T(K) = t(°C) + 273,15.
 * Masse atomiche IUPAC (H 1,008; C 12,011; N 14,007; O 15,999; F 18,998; S 32,06; Cl 35,45; Ca 40,078; He 4,0026).
 * I risultati sono confrontati con valori ricalcolati in modo indipendente in tests/compito_b4_test.js. */
(function (g) {
'use strict';
var R = 0.08206, RJ = 8.314, K0 = 273.15, kB = 1.380649e-23;
var MA = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, F: 18.998, S: 32.06, Cl: 35.45, Ca: 40.078, He: 4.0026 };
var f = function (x, n) { return g.CompitoChimica._core.fmt(x, n); };
function nGas(P, V, T) { return P * V / (R * T); }

var P = [];
P.push({ id: 'P4.1', lab: ['gas', 'P4.1'], tool: 'p41', voce: 'b4-P4.1', u: 'd11-3', titolo: 'Formula del freon', fonte: 'appello 31/01/2024, problema 3', calc: function () {
 var pc = { C: 9.92, Cl: 58.68, F: 31.4 }, n = {}, min = Infinity, k;
 for (k in pc) { n[k] = pc[k] / MA[k]; min = Math.min(min, n[k]); }
 var r = { C: Math.round(n.C / min), Cl: Math.round(n.Cl / min), F: Math.round(n.F / min) };
 var Mmin = r.C * MA.C + r.Cl * MA.Cl + r.F * MA.F, Vm = R * K0, ng = 4.63 / Vm, Mg = 25.0 / ng, fat = Math.round(Mg / Mmin);
 return { r: [
  { k: 'a', lab: 'Massa molare del gas (da PV = nRT a c.n.)', u: 'g/mol', v: Mg, tol: 0.01 },
  { k: 'b', lab: 'Formula molecolare', scelte: ['CClF', 'CCl₂F₂', 'C₂Cl₄F₄', 'CCl₃F'], v: fat === 1 && r.C === 1 && r.Cl === 2 && r.F === 2 ? 1 : -1 }],
  passi: [
   'Su 100 g: n(C) = 9,92/12,011 = ' + f(n.C) + ' mol; n(Cl) = 58,68/35,45 = ' + f(n.Cl) + ' mol; n(F) = 31,4/18,998 = ' + f(n.F) + ' mol.',
   'Divido per il più piccolo: C ' + f(n.C / min, 3) + ' : Cl ' + f(n.Cl / min, 3) + ' : F ' + f(n.F / min, 3) + ' → formula minima CCl₂F₂ (M = ' + f(Mmin) + ' g/mol).',
   'A c.n. (0 °C, 1 atm) il volume molare è RT/P = 0,08206·273,15 = ' + f(Vm) + ' L/mol, quindi n = 4,63/' + f(Vm) + ' = ' + f(ng) + ' mol.',
   'M = 25,0 g / ' + f(ng) + ' mol = ' + f(Mg) + ' g/mol ≈ ' + fat + ' × ' + f(Mmin) + ': formula molecolare = formula minima = <b>CCl₂F₂</b>.'] };
} });
P.push({ id: 'P4.2', lab: ['gas', 'P4.2'], tool: 'p42', voce: 'b4-P4.2', u: 'd11-1', titolo: 'Purezza di un solfato', fonte: 'appello 12/01/2024, problema 4', calc: function () {
 var T = 18 + K0, Pa = 720 / 760, n = nGas(Pa, 0.45, T), M = 2 * (MA.N + 4 * MA.H) + MA.S + 4 * MA.O, m = n * M, pur = m / 4.92 * 100;
 return { r: [{ k: '1', lab: 'Moli di N₂ prodotte', u: 'mol', v: n, tol: 0.01 }, { k: '2', lab: 'Purezza del (NH₄)₂SO₄', u: '% in peso', v: pur, tol: 0.01 }],
  passi: [
   'Il dicromato ossida l\'azoto ammoniacale (N −3) ad N₂ (N 0). Qualunque sia il bilanciamento completo, ogni unità (NH₄)₂SO₄ contiene 2 N e dà <b>1 N₂</b>: n(sale) = n(N₂).',
   'Conversioni: T = 18 + 273,15 = ' + f(T, 5) + ' K; P = 720/760 = ' + f(Pa) + ' atm.',
   'n(N₂) = PV/RT = ' + f(Pa) + '·0,45 / (0,08206·' + f(T, 5) + ') = ' + f(n) + ' mol.',
   'M((NH₄)₂SO₄) = ' + f(M, 5) + ' g/mol → massa pura = ' + f(m) + ' g.',
   'Purezza = ' + f(m) + '/4,92·100 = <b>' + f(pur, 3) + ' %</b>.'] };
} });
P.push({ id: 'P4.3', lab: ['gas', 'P4.3'], tool: 'p43', voce: 'b4-P4.3a', u: 'd11-1', titolo: 'Massa molare da una misura', fonte: 'costruito (appunti p. 165)', calc: function () {
 var T = 20 + K0, Pa = 740 / 760, n = nGas(Pa, 0.250, T), M = 0.612 / n, d = 0.612 / 0.250, dcn = M / (R * K0);
 return { r: [{ k: 'a', lab: 'Massa molare', u: 'g/mol', v: M, tol: 0.01 }, { k: 'b1', lab: 'Densità nel pallone', u: 'g/L', v: d, tol: 0.01 }, { k: 'b2', lab: 'Densità a c.n.', u: 'g/L', v: dcn, tol: 0.01 },
  { k: 'c', lab: 'Rispetto all\'aria (29 g/mol) nelle stesse condizioni il gas è', scelte: ['più denso', 'meno denso'], v: M > 29 ? 0 : 1 }],
  passi: [
   'V = 0,250 L; T = ' + f(T, 5) + ' K; P = 740/760 = ' + f(Pa) + ' atm.',
   'n = PV/RT = ' + f(n) + ' mol → M = 0,612/' + f(n) + ' = <b>' + f(M) + ' g/mol</b>.',
   'Densità nel pallone = m/V = 0,612/0,250 = <b>' + f(d) + ' g/L</b> (equivale a d = PM/RT).',
   'A c.n.: d = PM/RT = 1·' + f(M) + '/(0,08206·273,15) = <b>' + f(dcn) + ' g/L</b>.',
   'A pari T e P la densità è proporzionale a M: ' + f(M, 3) + ' > 29, quindi il gas è più denso dell\'aria e in un recipiente aperto tende a restare sul fondo (scende, non sfugge verso l\'alto).'] };
} });
P.push({ id: 'P4.4', lab: ['miscela', 'P4.4'], tool: 'p44', voce: 'b4-P4.4a', u: 'd11-4', titolo: 'Gas da una reazione, con limitante', fonte: 'costruito (appunti p. 166)', calc: function () {
 var M = MA.Ca + MA.C + 3 * MA.O, nCa = 5.00 / M, nH = 0.100 * 0.200, lim = nH / 2 < nCa ? 'HCl' : 'CaCO₃', nCO2 = Math.min(nCa, nH / 2), T = 25 + K0;
 var V1 = nCO2 * R * T / (745 / 760), pCO2 = 745 - 23.8, V2 = nCO2 * R * T / (pCO2 / 760);
 return { r: [{ k: 'a1', lab: 'Reagente limitante', scelte: ['CaCO₃', 'HCl'], v: lim === 'HCl' ? 1 : 0 }, { k: 'a2', lab: 'Moli di CO₂', u: 'mol', v: nCO2, tol: 0.01 },
  { k: 'b', lab: 'Volume di CO₂ secca', u: 'L', v: V1, tol: 0.01 }, { k: 'c1', lab: 'Pressione parziale di CO₂ (raccolta sull\'acqua)', u: 'mmHg', v: pCO2, tol: 0.005 }, { k: 'c2', lab: 'Volume della miscela', u: 'L', v: V2, tol: 0.01 }],
  passi: [
   'n(CaCO₃) = 5,00/' + f(M, 5) + ' = ' + f(nCa) + ' mol; n(HCl) = 0,100 L · 0,200 M = ' + f(nH) + ' mol.',
   'Servono 2 HCl per 1 CaCO₃: per consumare tutto il carbonato servirebbero ' + f(2 * nCa) + ' mol di HCl > ' + f(nH) + ': <b>HCl limitante</b>. n(CO₂) = n(HCl)/2 = <b>' + f(nCO2) + ' mol</b>.',
   'Secca: V = nRT/P = ' + f(nCO2) + '·0,08206·298,15/(745/760) = <b>' + f(V1) + ' L</b>.',
   'Sull\'acqua la pressione totale è la somma (Dalton): P(CO₂) = 745 − 23,8 = <b>' + f(pCO2) + ' mmHg</b>.',
   'Il volume della miscela è quello in cui la CO₂ ha pressione parziale ' + f(pCO2) + ' mmHg: V = nRT/P(CO₂) = <b>' + f(V2) + ' L</b> (più grande: il vapore d\'acqua "occupa" una parte della pressione).'] };
} });
P.push({ id: 'P4.5', lab: ['miscela', 'P4.5'], tool: 'p45', voce: 'b4-P4.5a', u: 'd11-3', titolo: 'Combustione del propano a T e P costanti', fonte: 'costruito (appunti p. 166)', calc: function () {
 // C3H8 + 5 O2 -> 3 CO2 + 4 H2O(l): volumi proporzionali alle moli (Avogadro)
 var Vp = 2.0, Vo = 20, servO = 5 * Vp, lim = servO <= Vo ? 'C₃H₈' : 'O₂', ext = Math.min(Vp, Vo / 5), Vco2 = 3 * ext, Vores = Vo - 5 * ext, Vp_res = Vp - ext, Vt = Vco2 + Vores + Vp_res;
 return { r: [{ k: 'a', lab: 'Reagente limitante', scelte: ['C₃H₈', 'O₂'], v: lim === 'C₃H₈' ? 0 : 1 }, { k: 'b1', lab: 'Volume finale dei gas', u: 'L', v: Vt, tol: 0.01 },
  { k: 'b2', lab: 'Frazione molare di CO₂ nella miscela finale', u: '', v: Vco2 / Vt, tol: 0.01 }, { k: 'b3', lab: 'Frazione molare di O₂', u: '', v: Vores / Vt, tol: 0.01 }],
  passi: [
   'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O(l).',
   'Nelle stesse T e P i volumi stanno come le moli (Avogadro). 2,0 L di propano richiedono 5·2,0 = ' + f(servO, 2) + ' L di O₂ < 20 L: <b>il propano è limitante</b>.',
   'Si formano 3·2,0 = ' + f(Vco2, 2) + ' L di CO₂; restano 20 − 10 = ' + f(Vores, 2) + ' L di O₂; l\'acqua è liquida e non conta come gas.',
   'Volume finale = ' + f(Vco2, 2) + ' + ' + f(Vores, 2) + ' = <b>' + f(Vt, 2) + ' L</b>; x(CO₂) = ' + f(Vco2 / Vt, 3) + ', x(O₂) = ' + f(Vores / Vt, 3) + '.',
   'c) Da PV = nRT, a T e P fissate V = (RT/P)·n: volume e moli sono proporzionali con la stessa costante per ogni gas, quindi i coefficienti valgono anche per i volumi.'] };
} });
P.push({ id: 'P4.6', lab: ['miscela', 'P4.6'], tool: 'p46', voce: 'b4-P4.6a', u: 'd11-4', titolo: 'Miscela H₂ + He: pressioni e velocità', fonte: 'costruito (appunti p. 167)', calc: function () {
 var T = 27 + K0, MH = 2 * MA.H, nH = 2.0 / MH, nHe = 8.0 / MA.He, pH = nH * R * T / 10, pHe = nHe * R * T / 10;
 var vH = Math.sqrt(3 * RJ * T / (MH / 1000)), vHe = Math.sqrt(3 * RJ * T / (MA.He / 1000)), Ec = 1.5 * kB * T;
 return { r: [{ k: 'a1', lab: 'P(H₂)', u: 'atm', v: pH, tol: 0.01 }, { k: 'a2', lab: 'P(He)', u: 'atm', v: pHe, tol: 0.01 }, { k: 'a3', lab: 'P totale', u: 'atm', v: pH + pHe, tol: 0.01 },
  { k: 'b1', lab: 'v quadratica media di H₂', u: 'm/s', v: vH, tol: 0.01 }, { k: 'b2', lab: 'v quadratica media di He', u: 'm/s', v: vHe, tol: 0.01 },
  { k: 'c', lab: 'Energia cinetica media per molecola', scelte: ['maggiore per H₂', 'uguale', 'maggiore per He'], v: 1 }],
  passi: [
   'T = 300,15 K. n(H₂) = 2,0/' + f(MH) + ' = ' + f(nH) + ' mol; n(He) = 8,0/4,0026 = ' + f(nHe) + ' mol.',
   'P(H₂) = nRT/V = ' + f(pH) + ' atm; P(He) = ' + f(pHe) + ' atm; P tot = <b>' + f(pH + pHe) + ' atm</b>.',
   'v = √(3RT/M) in SI (R = 8,314, M in kg/mol): v(H₂) = √(3·8,314·300,15/' + f(MH / 1000) + ') = <b>' + f(vH) + ' m/s</b>; v(He) = <b>' + f(vHe) + ' m/s</b>.',
   'Ec media = 3/2·kT = ' + f(Ec) + ' J per entrambi: dipende solo da T. Cambia la velocità: la molecola più leggera è più veloce.'] };
} });
P.push({ id: 'P4.7', lab: ['reale', 'P4.7'], tool: 'p47', voce: 'b4-P4.7a', u: 'd13-2', titolo: 'CO₂: gas reale e gas ideale', fonte: 'costruito (appunti p. 168)', calc: function () {
 var a = 3.59, b = 0.0427, n = 2, V = 5;
 function vdw(T) { return n * R * T / (V - n * b) - a * n * n / (V * V); }
 var pi = n * R * 300 / V, pv = vdw(300), d1 = (pv - pi) / pi * 100, pi2 = n * R * 450 / V, pv2 = vdw(450), d2 = (pv2 - pi2) / pi2 * 100;
 return { r: [{ k: 'a1', lab: 'P ideale', u: 'atm', v: pi, tol: 0.005 }, { k: 'a2', lab: 'P van der Waals', u: 'atm', v: pv, tol: 0.005 }, { k: 'b', lab: 'Differenza % (P_vdW − P_id)/P_id', u: '%', v: d1, tol: 0.03 },
  { k: 'c', lab: 'A 450 K, stesso volume, la differenza in valore assoluto', scelte: ['aumenta', 'diminuisce'], v: Math.abs(d2) < Math.abs(d1) ? 1 : 0 }],
  passi: [
   'P_id = nRT/V = 2·0,08206·300/5,00 = <b>' + f(pi) + ' atm</b>.',
   'P_vdW = nRT/(V − nb) − an²/V² = ' + f(n * R * 300 / (V - n * b)) + ' − ' + f(a * n * n / (V * V)) + ' = <b>' + f(pv) + ' atm</b>.',
   'Differenza = ' + f(d1, 3) + ' %: negativa, quindi a 300 K pesano di più le attrazioni (an²/V², riducono la pressione) del volume proprio (nb, la aumenterebbe).',
   'A 450 K: P_id = ' + f(pi2) + ' atm, P_vdW = ' + f(pv2) + ' atm, differenza ' + f(d2, 3) + ' %: <b>diminuisce</b>. Ad alta T l\'agitazione rende meno importanti le attrazioni, il gas è più vicino all\'ideale.'] };
} });
P.push({ id: 'P4.8', lab: ['vapore', 'P4.8'], tool: 'p48', voce: 'b4-P4.8a', u: 'd13-4', titolo: 'Tensione di vapore (Clausius–Clapeyron)', fonte: 'costruito (appunti p. 168)', calc: function () {
 var dH = 33000, Tb = 80 + K0, T1 = 50 + K0, P1 = 760 * Math.exp(-dH / RJ * (1 / T1 - 1 / Tb)), T2 = 1 / (1 / Tb - RJ * Math.log(300 / 760) / dH);
 return { r: [{ k: 'a', lab: 'Tensione di vapore a 50,0 °C', u: 'mmHg', v: P1, tol: 0.01 }, { k: 'b', lab: 'Temperatura a cui vale 300 mmHg', u: '°C', v: T2 - K0, tol: 0.01 }],
  passi: [
   'ln(P₂/P₁) = −(ΔH_vap/R)(1/T₂ − 1/T₁), con P₁ = 760 mmHg a T₁ = 353,15 K (ebollizione normale), ΔH in J/mol e R = 8,314.',
   'a) ln(P/760) = −(33000/8,314)(1/323,15 − 1/353,15) = ' + f(Math.log(P1 / 760)) + ' → P = <b>' + f(P1) + ' mmHg</b>.',
   'b) 1/T = 1/353,15 − (8,314/33000)·ln(300/760) → T = ' + f(T2) + ' K = <b>' + f(T2 - K0) + ' °C</b>.',
   'c) Ipotesi: ΔH_vap costante nell\'intervallo; vapore come gas ideale; volume molare del liquido trascurabile rispetto a quello del vapore.'] };
} });
P.push({ id: 'P4.9', lab: ['maxwell', 'P4.9'], tool: 'p49', voce: 'b4-P4.9a', u: 'd12-3', titolo: 'Diffusione di un gas incognito (Graham)', fonte: 'costruito (appunti p. 169)', calc: function () {
 var r = 0.354, M = 2.016 / (r * r), T = 100 + K0, v = Math.sqrt(3 * RJ * T / (M / 1000));
 return { r: [{ k: 'a', lab: 'Massa molare del gas', u: 'g/mol', v: M, tol: 0.01 }, { k: 'b', lab: 'v quadratica media a 100 °C', u: 'm/s', v: v, tol: 0.01 }],
  passi: [
   'Graham: v_X/v_H₂ = √(M_H₂/M_X) → M_X = M_H₂/(0,354)² = 2,016/' + f(r * r) + ' = <b>' + f(M) + ' g/mol</b> (circa quella del metano).',
   'v = √(3RT/M) = √(3·8,314·373,15/' + f(M / 1000) + ') = <b>' + f(v) + ' m/s</b>.',
   'c) Alla stessa T le molecole hanno la stessa Ec media ½mv²: il rapporto delle velocità dipende solo dal rapporto delle masse.'] };
} });
P.push({ id: 'P4.10', lab: ['fasi', 'P4.10'], tool: 'p410', voce: 'b4-P4.10a', u: 'd10-3', titolo: 'Diagramma P–T della CO₂', fonte: 'costruito (appunti p. 169)', calc: function () {
 return { r: [
  { k: 'a1', lab: 'CO₂ a 25 °C e 1 atm', scelte: ['solida', 'liquida', 'gassosa', 'supercritica'], v: 2 },
  { k: 'a2', lab: 'CO₂ a −80 °C e 1 atm', scelte: ['solida', 'liquida', 'gassosa'], v: 0 },
  { k: 'a3', lab: 'Riscaldando a 1 atm da −80 °C a 25 °C', scelte: ['fonde e poi bolle', 'sublima', 'resta solida'], v: 1 },
  { k: 'b', lab: 'Compressione a 25 °C da 1 a 100 atm', scelte: ['gas → liquido', 'gas → solido', 'nessuna transizione', 'gas → liquido → solido'], v: 0 },
  { k: 'c', lab: 'Compressione a 40 °C fino a 200 atm', scelte: ['si incontra la condensazione', 'nessuna transizione: diventa supercritica con continuità'], v: 1 },
  { k: 'd', lab: 'Pendenza della curva solido–liquido', scelte: ['positiva: T di fusione sale con P', 'negativa: T di fusione scende con P'], v: 0 }],
  passi: [
   'a) 1 atm è sotto la pressione del punto triplo (5,11 atm): a 1 atm il liquido non esiste. A 25 °C è gas. A −80 °C è solida (ghiaccio secco): a 1 atm sublima a −78,5 °C (dato NIST, non nel testo). Scaldando da −80 °C a 25 °C a 1 atm <b>sublima</b>.',
   'b) 25 °C < Tc = 31,0 °C: comprimendo, il gas condensa quando P raggiunge la tensione di vapore a 25 °C (circa 64 atm, dato NIST) e poi si comprime il liquido. La solidificazione a 25 °C richiederebbe migliaia di atm: fino a 100 atm solo <b>gas → liquido</b>.',
   'c) 40 °C > Tc: non si può liquefare per compressione. Oltre Pc = 72,8 atm è fluido supercritico, raggiunto senza attraversare alcuna linea: <b>nessuna transizione di fase</b>.',
   'd) Fusione: ΔH > 0; il solido è più denso, quindi ΔV = V_liq − V_sol > 0. dP/dT = ΔH/(TΔV) > 0: pendenza <b>positiva</b>, la T di fusione sale con P (al contrario dell\'acqua).'] };
} });
P.push({ id: 'Es. docente', lab: ['reale', 'slide 11'], tool: 'pdoc', voce: 'b4-u-d13-2', u: 'd13-2', titolo: 'O₂: van der Waals contro gas ideale (slide 11, file 13)', fonte: 'esercizio della slide 11 della dispensa 13 (risposte della docente: −0,16 % e −0,3 %)', testo: 'Esercizio (slide 11, dispensa 13). a) Si stabilisca la differenza percentuale tra la pressione prevista da van der Waals e quella prevista dall\'eq. dei gas ideali per una mole di O₂ contenuta in un volume di 15 L alla T = 20 °C. Per l\'O₂: a = 1,36 L²·atm·mol⁻² e b = 0,03183 L·mol⁻¹. b) Si valuti tale differenza percentuale a T = −60 °C.', calc: function () {
 function d(T) { var pi = R * T / 15, pv = R * T / (15 - 0.03183) - 1.36 / 225; return (pv - pi) / pi * 100; }
 var d1 = d(20 + K0), d2 = d(-60 + K0);
 return { r: [{ k: 'a', lab: 'Differenza % a 20 °C', u: '%', v: d1, tol: 0.05 }, { k: 'b', lab: 'Differenza % a −60 °C', u: '%', v: d2, tol: 0.05 }],
  passi: ['P_id = RT/V; P_vdW = RT/(V − b) − a/V² (n = 1).', 'a) T = 293,15 K: differenza = <b>' + f(d1, 2) + ' %</b> (docente: −0,16 %).', 'b) T = 213,15 K: differenza = <b>' + f(d2, 2) + ' %</b> (docente: −0,3 %). A T più bassa pesano di più le attrazioni.'] };
} });
g.ProblemiB4 = P;
})(typeof window !== 'undefined' ? window : globalThis);
