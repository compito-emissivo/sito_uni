/* Laboratorio delle soluzioni (Blocco 5): le quattro proprietà colligative in tre esperimenti.
 *  - "gelo": acqua pura e soluzione alla stessa temperatura, si vede il ghiaccio (o l'ebollizione) comparire a T diverse;
 *  - "vapore": due recipienti chiusi e un manometro a U, la tensione di vapore scende con la frazione molare delle particelle;
 *  - "osmosi": due soluzioni divise da una membrana semipermeabile e un pistone che spinge.
 * Formule degli appunti p. 179-184: ΔTcr = Kcr·i·m, ΔTeb = Keb·i·m, ΔP = x(particelle)·P°, π = i·c·R·T, i = 1 + α(ν − 1).
 * Ghiaccio: è acqua pura in equilibrio con la soluzione rimasta, quindi a T < Tcr resta liquida la frazione ΔTcr/|T| dell'acqua.
 * B5LAB.colligative = {mount(el, esito(ok, sotto), dati), _core}: parte senza DOM provata in tests/lab_soluzioni_b5_test.js. */
(function (g) {
'use strict';
var L = g.Lab || (typeof require !== 'undefined' ? require('../../../js/lab/lab.js') : {}), num = L.num, dec = L.dec;
var R = 0.08206, K0 = 273.15, KCR = 1.86, KEB = 0.512, MW = 18.015;

/* p = particelle in acqua: [nome, quante, carica]; per l'acido debole valgono solo per la parte dissociata */
var SOLUTI = [
 { n: 'glucosio', M: 180.16, nu: 1, p: [['glucosio', 1, 0]] }, { n: 'saccarosio', M: 342.30, nu: 1, p: [['saccarosio', 1, 0]] }, { n: 'urea', M: 60.06, nu: 1, p: [['urea', 1, 0]] }, { n: 'glicole etilenico', M: 62.07, nu: 1, p: [['glicole', 1, 0]] },
 { n: 'NaCl', M: 58.44, nu: 2, p: [['Na⁺', 1, 1], ['Cl⁻', 1, -1]] }, { n: 'KCl', M: 74.55, nu: 2, p: [['K⁺', 1, 1], ['Cl⁻', 1, -1]] }, { n: 'CaCl₂', M: 110.98, nu: 3, p: [['Ca²⁺', 1, 2], ['Cl⁻', 2, -1]] }, { n: 'MgCl₂', M: 95.21, nu: 3, p: [['Mg²⁺', 1, 2], ['Cl⁻', 2, -1]] }, { n: 'Na₂SO₄', M: 142.04, nu: 3, p: [['Na⁺', 2, 1], ['SO₄²⁻', 1, -2]] },
 { n: 'acido debole HA', M: 60.05, nu: 2, debole: true, p: [['H⁺', 1, 1], ['A⁻', 1, -1]] }, { n: 'soluto ignoto', M: 100, nu: 1, ignoto: true, p: [['molecola', 1, 0]] }
];
var COL = { 'Na⁺': '#9887ef', 'K⁺': '#9887ef', 'Ca²⁺': '#e76624', 'Mg²⁺': '#e24d8b', 'Cl⁻': '#00a888', 'SO₄²⁻': '#338ced', 'H⁺': '#eb6263', 'A⁻': '#338ced' };
function colore(n) { return COL[n] || '#d28e05'; }
/* posti sparsi in modo regolare ma senza file (successione R2), k = 0, 1, 2... → [0, 1) × [0, 1) */
function posto(k) { return [(0.5 + k * 0.7548776662466927) % 1, (0.5 + k * 0.5698402909980532) % 1]; }
function sol(n) { return SOLUTI.filter(function (s) { return s.n === n; })[0]; }
var COMPITI = [
 { id: 'slide 28', nome: 'Slide 28 · sale per scendere di 0,5 °C', e: 'gelo', s: 'NaCl', g: 7.86, acqua: 1000, T: -0.8, prova: 'Particelle che servono: 0,5/1,86 = 0,269 mol. Con NaCl si divide per 2, con MgCl₂ per 3. La slide scrive CaCl₂ nel testo ma usa la massa di MgCl₂: prova tutti e due.' },
 { id: 'P5.9', nome: 'P5.9 · antigelo al 25%', e: 'gelo', s: 'glicole etilenico', g: 25, acqua: 75, T: -14, prova: 'Su 100 g di miscela ci sono 25 g di glicole e 75 g d’acqua. A questa concentrazione la formula è solo una stima.' },
 { id: 'P5.14', nome: 'P5.14 · CaCl₂ in 200 g d’acqua', e: 'gelo', s: 'CaCl₂', g: 1, acqua: 200, T: -0.4, prova: 'Conta la molalità delle particelle: tre ioni per ogni CaCl₂. Per il punto b passa all’esperimento "Vapore".' },
 { id: 'es. HA', nome: 'Appunti p. 183 · acido debole, α = 0,10', e: 'gelo', s: 'acido debole HA', g: 12.01, acqua: 1000, alfa: 0.1, T: -0.6, prova: '0,20 mol in 1 kg: i = 1,10, a metà strada tra un non elettrolita e un elettrolita forte. Muovi α.' },
 { id: 'C 30/01/2026', nome: 'Compito 30/01/2026 · NaCl da P = 4,548 torr', e: 'vapore', s: 'NaCl', g: 5.14, acqua: 200, P0: 4.62, prova: 'Da P si risale alla massa di NaCl. Poi metti la stessa massa di CaCl₂: la pressione è più o meno ridotta?' },
 { id: 'slide 22', nome: 'Slide 22 · massa molare di un composto ignoto', e: 'vapore', s: 'soluto ignoto', g: 15.6, acqua: 200, P0: 4.62, M: 100, prova: '15,6 g in 200 g d’acqua danno P = 4,512 torr. Cambia la massa molare finché la pressione è quella misurata, poi fai il conto.' },
 { id: 'slide 14', nome: 'Slide 14 · glucosio a 28 °C', e: 'vapore', s: 'glucosio', g: 100, acqua: 1000, P0: 28.35, prova: 'Attenzione: nella slide le moli d’acqua sono 5,55, ma 1000/18,016 = 55,5. Il risultato giusto è 28,07 torr, non 25,77.' },
 { id: 'P5.14 b', nome: 'P5.14 b · CaCl₂, tensione di vapore', e: 'vapore', s: 'CaCl₂', g: 1, acqua: 200, P0: 23.8, prova: 'x(particelle) = 3n/(3n + n(acqua)).' },
 { id: 'P5.10 a', nome: 'P5.10 a · massa molare di un polimero', e: 'osmosi', d: ['soluto ignoto', 1.344e-4], t: 25, P: 0, prova: '1,00 g in 100 mL sono 10,0 g/L. π = 2,50 mmHg dà la concentrazione, e M = 10,0/c.' },
 { id: 'P5.10 b', nome: 'P5.10 b · NaCl isotonica con glucosio 0,30 M', e: 'osmosi', a: ['glucosio', 0.3], d: ['NaCl', 0.15], t: 25, P: 0, prova: 'Isotonica vuol dire stessa π: l’acqua non si sposta da nessuna parte. Cambia c di NaCl e guarda.' },
 { id: 'es. p. 184', nome: 'Appunti p. 184 · glucosio 5,0 g in 250 mL', e: 'osmosi', d: ['glucosio', 0.111], t: 25, P: 0, prova: 'c = (5,0/180,16)/0,250 = 0,111 M. Con che pressione si ferma l’acqua?' }
];

/* ---------- parte pura ---------- */
function iDi(s, a) { return s.debole ? 1 + a * (s.nu - 1) : s.nu; }
function gelo(s, gr, acqua, a) { var n = gr / s.M, m = n / (acqua / 1000), i = iDi(s, a), mp = i * m; return { n: n, m: m, i: i, mp: mp, dTc: KCR * mp, dTe: KEB * mp }; }
/* che cosa c'è nel becher tenuto alla temperatura T (°C) a 1 atm: frazione dell'acqua diventata ghiaccio, se bolle, T vera */
function fase(mp, T) {
 var Tc = -KCR * mp, Te = 100 + KEB * mp;
 if (T >= Te) return { stato: 'bolle', ghiaccio: 0, T: Te };
 if (T < Tc - 1e-12) return { stato: mp > 0 ? 'misto' : 'ghiaccio', ghiaccio: 1 - KCR * mp / -T, T: T };
 return { stato: 'liquido', ghiaccio: 0, T: T };
}
function vapore(s, gr, acqua, a, P0) { var n = gr / s.M, i = iDi(s, a), np = i * n, nw = acqua / MW, x = np / (np + nw); return { n: n, i: i, np: np, nw: nw, x: x, dP: x * P0, P: (1 - x) * P0 }; }
function pigreco(ic, t) { return ic * R * (t + K0); }
/* osmosi: o1 e o2 = concentrazioni di particelle iniziali (mol/L), volumi uguali; v = volume a destra / volume iniziale */
function spinta(o1, o2, t, v) { return pigreco(o2 / v - o1 / (2 - v), t); }
/* volume di destra quando l'acqua si ferma con la pressione P applicata a destra */
function equilibrio(o1, o2, t, P) { var a = 0.001, b = 1.999; for (var k = 0; k < 90; k++) { var m = (a + b) / 2; if (spinta(o1, o2, t, m) > P) a = m; else b = m; } return (a + b) / 2; }
function testoI(s, a) { return s.debole ? 'Acido debole: i = 1 + α(ν − 1) = 1 + ' + num(a) + '·(2 − 1) = ' + num(iDi(s, a)) + '.' : s.nu === 1 ? s.n.charAt(0).toUpperCase() + s.n.slice(1) + ' non è un elettrolita: le molecole restano intere, i = 1.' : s.n + ' è un elettrolita forte: ogni unità dà ' + s.nu + ' ioni, i = ' + s.nu + '.'; }
function metodoGelo(s, gr, acqua, a) {
 var o = gelo(s, gr, acqua, a), P = ['Moli di soluto: ' + num(gr) + '/' + dec(s.M, 2) + ' = ' + num(o.n) + ' mol in ' + num(acqua / 1000) + ' kg d’acqua, quindi m = ' + num(o.m) + ' mol/kg.', testoI(s, a) + ' Particelle: i·m = ' + num(o.mp) + ' mol/kg.', 'ΔTcr = Kcr·i·m = 1,86·' + num(o.mp) + ' = ' + num(o.dTc) + ' °C: congela a ' + num(-o.dTc) + ' °C.', 'ΔTeb = Keb·i·m = 0,512·' + num(o.mp) + ' = ' + num(o.dTe) + ' °C: bolle a ' + dec(100 + o.dTe, 2) + ' °C.'];
 P.push('All’inverso, dal ΔTcr alla massa: moli di particelle = ' + num(o.dTc) + '/1,86·' + num(acqua / 1000) + ' = ' + num(o.i * o.n) + '; diviso i fa ' + num(o.n) + ' mol, per ' + dec(s.M, 2) + ' g/mol fa ' + num(gr) + ' g.');
 if (o.mp > 1) P.push('Attenzione: la formula vale per soluzioni diluite. A ' + num(o.mp) + ' mol/kg di particelle è solo una stima.');
 return P;
}
function metodoVapore(s, gr, acqua, a, P0) {
 var o = vapore(s, gr, acqua, a, P0);
 return ['n(acqua) = ' + num(acqua) + '/18,015 = ' + num(o.nw) + ' mol; n(' + s.n + ') = ' + num(gr) + '/' + dec(s.M, 2) + ' = ' + num(o.n) + ' mol.', testoI(s, a) + ' Moli di particelle: ' + num(o.np) + '.', 'x(particelle) = ' + num(o.np) + '/(' + num(o.np) + ' + ' + num(o.nw) + ') = ' + num(o.x) + '.', 'Raoult con soluto non volatile: ΔP = x·P° = ' + num(o.x) + '·' + num(P0, 4) + ' = ' + num(o.dP) + ' mmHg, quindi P = ' + num(o.P, 4) + ' mmHg.',
  'All’inverso, da P alla massa: x = ΔP/P° = ' + num(o.x) + ', particelle = x·n(acqua)/(1 − x) = ' + num(o.np) + ' mol, diviso i fa ' + num(o.n) + ' mol. Da qui la massa (per M) oppure M (massa/moli).'];
}
function metodoOsmosi(a, ca, d, cd, t, al) {
 var i1 = a ? iDi(a, al) : 1, i2 = iDi(d, al), p1 = a ? pigreco(i1 * ca, t) : 0, p2 = pigreco(i2 * cd, t), P = [];
 if (a) P.push('A sinistra ' + a.n + ' ' + num(ca) + ' M: i·c = ' + num(i1 * ca) + ' mol/L di particelle, π = i·c·R·T = ' + num(p1) + ' atm.');
 P.push((a ? 'A destra ' : '') + d.n + ' ' + num(cd) + ' M: i = ' + num(i2) + ', T = ' + dec(t + K0, 2) + ' K, π = ' + num(i2) + '·' + num(cd) + '·0,08206·' + dec(t + K0, 2) + ' = ' + num(p2) + ' atm' + (p2 < 0.1 ? ' = ' + num(p2 * 760) + ' mmHg' : '') + '.');
 var x = p2 - p1; P.push(Math.abs(x) < 1e-9 + 0.002 * Math.max(p1, p2) ? 'Stessa π dalle due parti: soluzioni isotoniche, l’acqua non passa in nessun verso (in media).' : 'L’acqua va verso la soluzione con più particelle, cioè verso ' + (x > 0 ? 'destra' : 'sinistra') + '. ' + (x > 0 ? 'Per fermarla a destra servono ' + num(x) + ' atm.' : 'Spingere a destra la farebbe uscire ancora di più.'));
 if (d.ignoto) P.push('Per una massa molare: se nel litro ci sono 10,0 g, M = 10,0/c = 10,0/' + num(cd) + ' = ' + num(10 / cd) + ' g/mol.'); else P.push('All’inverso: c = π/(i·R·T) = ' + num(p2) + '/(' + num(i2) + '·0,08206·' + dec(t + K0, 2) + ') = ' + num(cd) + ' M.');
 return P;
}

/* domande "Prevedi": rnd() in [0, 1) */
function domanda(rnd) {
 function p(l) { return l[Math.floor(rnd() * l.length)]; }
 function diversi(l, n) { var a = l.slice(), o = []; while (o.length < n) o.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return o; }
 var N = SOLUTI.filter(function (s) { return !s.debole && !s.ignoto; }), t = p(['confronta', 'i', 'debole', 'dT', 'dT', 'massa', 'ghiaccio', 'dP', 'dP', 'stessaMassa', 'verso', 'pi', 'pi', 'isotonica', 'molalita']), s, o, a, c, W, gr, v;
 if (t === 'confronta') {
  var tre = diversi(N, 3), ms = tre.map(function () { return p([0.05, 0.1, 0.15, 0.2, 0.3]); }), eb = rnd() < 0.4, ip = tre.map(function (x, k) { return x.nu * ms[k]; }), M = Math.max.apply(null, ip), ord = ip.slice().sort(function (x, y) { return y - x; }); if (ord[0] < ord[1] * 1.15) return domanda(rnd);
  return { tipo: t, sotto: 'colcong', e: 'gelo', s: tre[ip.indexOf(M)].n, m: ms[ip.indexOf(M)], caldo: eb, secondo: ord[1], testo: 'Tre soluzioni acquose (sali completamente dissociati). Quale ' + (eb ? 'bolle alla temperatura più alta?' : 'congela alla temperatura più bassa?'), opzioni: tre.map(function (x, k) { return [String(k), x.n + ' ' + num(ms[k], 2) + ' mol/kg']; }), giusta: String(ip.indexOf(M)), spiega: 'Conta la molalità delle particelle, i·m: ' + tre.map(function (x, k) { return x.n + ' ' + x.nu + '·' + num(ms[k], 2) + ' = ' + num(ip[k], 2); }).join('; ') + '. Vince la più alta.' };
 }
 if (t === 'i') { s = p(N); return { tipo: t, sotto: 'colvh', e: 'gelo', s: s.n, m: 0.1, testo: 'Quanto vale il fattore di van ’t Hoff i di ' + s.n + ' in acqua (dissociazione completa, se è un sale)?', opzioni: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']], giusta: String(s.nu), spiega: testoI(s, 0) + ' Guarda le particelle nel becher: ' + s.p.map(function (q) { return q[1] + ' ' + q[0]; }).join(' e ') + ' per ogni unità.' }; }
 if (t === 'debole') { a = p([0.05, 0.1, 0.2, 0.25, 0.4, 0.5]); return { tipo: t, sotto: 'colvh', e: 'gelo', s: 'acido debole HA', m: 0.2, alfa: a, testo: 'Un acido debole HA ⇌ H⁺ + A⁻ è dissociato con α = ' + num(a, 2) + '. Quanto vale i?', numero: 1 + a, tollAss: 0.006, etichetta: 'i =', spiega: 'i = 1 + α(ν − 1) con ν = 2: i = 1 + ' + num(a, 2) + ' = ' + num(1 + a) + '. Sta tra 1 (non elettrolita) e 2 (elettrolita forte).' }; }
 if (t === 'dT') {
  s = p(N); gr = p([1, 2, 5, 10, 15, 20]); W = p([100, 200, 250, 500]); o = gelo(s, gr, W, 0); if (o.dTc > 6 || o.dTc < 0.1) return domanda(rnd); var ebb = rnd() < 0.3;
  return { tipo: t, sotto: 'colcong', e: 'gelo', s: s.n, g: gr, acqua: W, caldo: ebb, testo: 'Si sciolgono ' + gr + ' g di ' + s.n + ' (M = ' + dec(s.M, 2) + ' g/mol) in ' + W + ' g d’acqua. ' + (ebb ? 'Di quanto sale la temperatura di ebollizione? (Keb = 0,512 °C·kg/mol)' : 'A che temperatura congela la soluzione? (Kcr = 1,86 °C·kg/mol)'), numero: ebb ? o.dTe : -o.dTc, toll: 0.03, unita: '°C', etichetta: ebb ? 'ΔTeb =' : 'T =', spiega: metodoGelo(s, gr, W, 0).slice(0, 2).concat(metodoGelo(s, gr, W, 0)[ebb ? 3 : 2]).join(' ') };
 }
 if (t === 'massa') { s = p(N); var dT = p([0.5, 1, 1.5, 2, 3]); W = p([200, 500, 1000, 2000]); var np = dT / KCR * W / 1000; gr = np / s.nu * s.M; return { tipo: t, sotto: 'colcong', e: 'gelo', s: s.n, g: gr, acqua: W, testo: 'Quanti grammi di ' + s.n + ' (M = ' + dec(s.M, 2) + ' g/mol) servono per abbassare di ' + num(dT, 2) + ' °C il punto di congelamento di ' + W + ' g d’acqua? (Kcr = 1,86 °C·kg/mol)', numero: gr, toll: 0.03, unita: 'g', etichetta: 'massa =', spiega: 'Moli di particelle: ' + num(dT, 2) + '/1,86·' + num(W / 1000) + ' = ' + num(np) + '. ' + testoI(s, 0) + ' Moli di soluto: ' + num(np / s.nu) + ', cioè ' + num(gr) + ' g.' }; }
 if (t === 'ghiaccio') {
  v = p(['conc', 'T', 'quanto']); s = p(N); var mm = p([0.1, 0.2, 0.5]), q = gelo(s, mm * s.M, 1000, 0), k = p([2, 4]);
  if (v === 'quanto') return { tipo: t, cosa: v, sotto: 'colcong', e: 'gelo', s: s.n, m: mm, T: -q.dTc * k, testo: 'Una soluzione di ' + s.n + ' ' + num(mm, 2) + ' mol/kg comincia a congelare a ' + num(-q.dTc) + ' °C. La si porta a ' + num(-q.dTc * k) + ' °C e si aspetta l’equilibrio. Quanta della sua acqua è diventata ghiaccio?', opzioni: [['a', 'tutta'], ['b', k === 2 ? 'metà' : 'tre quarti'], ['c', k === 2 ? 'un quarto' : 'metà'], ['d', 'niente']], giusta: 'b', spiega: 'Il ghiaccio è acqua pura: il soluto resta nel liquido, che si concentra finché congela proprio a ' + num(-q.dTc * k) + ' °C. Serve una molalità ' + k + ' volte più grande, quindi resta liquido 1/' + k + ' dell’acqua.' };
  return { tipo: t, cosa: v, sotto: 'colcong', e: 'gelo', s: s.n, m: mm, T: -q.dTc * 2.5, testo: 'Si raffredda una soluzione di ' + s.n + ' e si forma del ghiaccio (acqua pura). ' + (v === 'conc' ? 'La soluzione che resta liquida…' : 'Per farne congelare altra bisogna…'), opzioni: v === 'conc' ? [['a', 'è più concentrata di prima'], ['b', 'ha la stessa concentrazione'], ['c', 'è più diluita']] : [['a', 'scendere ancora di temperatura'], ['b', 'restare alla stessa temperatura e aspettare'], ['c', 'risalire un poco']], giusta: 'a', spiega: 'Nel ghiaccio il soluto non entra: resta tutto in meno acqua. La molalità cresce e il punto di congelamento scende ancora: per questo una soluzione non congela a una temperatura sola.' };
 }
 if (t === 'dP') { s = p(N); gr = p([2, 5, 10, 15, 20, 30]); W = p([100, 200, 250, 500]); var T0 = p([[20, 17.5], [25, 23.8], [30, 31.8], [40, 55.3]]); o = vapore(s, gr, W, 0, T0[1]); if (o.x > 0.04 || o.x < 0.002) return domanda(rnd); return { tipo: t, sotto: 'colvap', e: 'vapore', s: s.n, g: gr, acqua: W, P0: T0[1], testo: 'Si sciolgono ' + gr + ' g di ' + s.n + ' (M = ' + dec(s.M, 2) + ' g/mol) in ' + W + ' g d’acqua a ' + T0[0] + ' °C, dove P°(H₂O) = ' + num(T0[1]) + ' mmHg. Di quanto si abbassa la tensione di vapore?', numero: o.dP, toll: 0.03 + o.x, unita: 'mmHg', etichetta: 'ΔP =', spiega: metodoVapore(s, gr, W, 0, T0[1]).slice(0, 4).join(' ') }; }
 if (t === 'stessaMassa') { var c2 = diversi(N, 2), r = c2.map(function (x) { return x.nu / x.M; }); if (Math.abs(r[0] / r[1] - 1) < 0.08) return domanda(rnd); return { tipo: t, sotto: 'colvap', e: 'vapore', s: c2[r[0] > r[1] ? 0 : 1].n, g: 10, acqua: 200, P0: 23.8, testo: 'In due becher con la stessa quantità d’acqua si scioglie la stessa massa di ' + c2[0].n + ' (M = ' + dec(c2[0].M, 2) + ') e di ' + c2[1].n + ' (M = ' + dec(c2[1].M, 2) + '). In quale la tensione di vapore si abbassa di più?', opzioni: [['0', c2[0].n], ['1', c2[1].n]], giusta: r[0] > r[1] ? '0' : '1', spiega: 'A parità di grammi contano le particelle per grammo, i/M: ' + c2.map(function (x, k) { return x.n + ' ' + x.nu + '/' + dec(x.M, 2) + ' = ' + num(r[k]); }).join('; ') + ' mol di particelle per grammo.' }; }
 if (t === 'verso') {
  var A = p(N), B = p(N), ca = p([0.05, 0.1, 0.15, 0.2, 0.3]), cb = p([0.05, 0.1, 0.15, 0.2, 0.3]), d = B.nu * cb - A.nu * ca; if (A === B && ca === cb) return domanda(rnd); var ug = Math.abs(d) < 1e-9; if (!ug && Math.abs(d) < 0.04) return domanda(rnd);
  return { tipo: t, sotto: 'colosm', e: 'osmosi', a: [A.n, ca], d: [B.n, cb], testo: 'Una membrana semipermeabile separa ' + A.n + ' ' + num(ca, 2) + ' M (a sinistra) da ' + B.n + ' ' + num(cb, 2) + ' M (a destra), stessa temperatura. L’acqua passa…', opzioni: [['d', 'verso destra'], ['s', 'verso sinistra'], ['n', 'da nessuna parte: sono isotoniche']], giusta: ug ? 'n' : d > 0 ? 'd' : 's', spiega: 'Particelle: a sinistra i·c = ' + A.nu + '·' + num(ca, 2) + ' = ' + num(A.nu * ca, 2) + ' M, a destra ' + B.nu + '·' + num(cb, 2) + ' = ' + num(B.nu * cb, 2) + ' M. ' + (ug ? 'Sono uguali: stessa π.' : 'L’acqua va dove le particelle sono di più.') };
 }
 if (t === 'pi') { s = p(N); c = p([0.01, 0.02, 0.05, 0.1, 0.15]); var tc = p([20, 25, 37]); v = pigreco(s.nu * c, tc); return { tipo: t, sotto: 'colosm', e: 'osmosi', d: [s.n, c], t: tc, testo: 'Qual è la pressione osmotica di una soluzione ' + num(c, 2) + ' M di ' + s.n + ' a ' + tc + ' °C?', numero: v, toll: 0.02, unita: 'atm', etichetta: 'π =', spiega: 'π = i·c·R·T = ' + s.nu + '·' + num(c, 2) + '·0,08206·' + dec(tc + K0, 2) + ' = ' + num(v) + ' atm. La temperatura va in kelvin.' }; }
 if (t === 'isotonica') { var x = diversi(N, 2); c = p([0.1, 0.12, 0.2, 0.3]); v = x[0].nu * c / x[1].nu; if (x[0].nu === x[1].nu) return domanda(rnd); return { tipo: t, sotto: 'colosm', e: 'osmosi', a: [x[0].n, c], d: [x[1].n, v], testo: 'Quale concentrazione deve avere una soluzione di ' + x[1].n + ' per essere isotonica con ' + x[0].n + ' ' + num(c, 2) + ' M (stessa temperatura)?', numero: v, toll: 0.02, unita: 'mol/L', etichetta: 'c =', spiega: 'Stessa π, quindi stesse particelle: ' + x[1].nu + '·c = ' + x[0].nu + '·' + num(c, 2) + ', c = ' + num(v) + ' M.' }; }
 s = p(N); gr = p([5, 9, 10, 18, 20, 36, 50]); W = p([200, 250, 400, 500, 800]); o = gelo(s, gr, W, 0);
 return { tipo: 'molalita', sotto: 'colcong', e: 'gelo', s: s.n, g: gr, acqua: W, testo: 'Si sciolgono ' + gr + ' g di ' + s.n + ' (M = ' + dec(s.M, 2) + ' g/mol) in ' + W + ' g d’acqua. Qual è la molalità di ' + s.n + '?', numero: o.m, toll: 0.02, unita: 'mol/kg', etichetta: 'm =', spiega: metodoGelo(s, gr, W, 0)[0] + ' Si divide per i kg di solvente, non per i litri di soluzione.' };
}

/* ---------- interfaccia ---------- */
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, Mol = g.ChiMol, C = L.COL, S, G, W = null, W2 = null, chiave = '', o = {}, geo = {};
 var st = { e: 'gelo', s: sol('NaCl'), g: 5.844, acqua: 1000, alfa: 0.1, caldo: false, T: -0.6, P0: 23.8, a: null, ca: 0, d: sol('glucosio'), cd: 0.1, t: 25, P: 0, v: 1, ga: 0, gb: 0, cop: false, unita: 0.1 / 14, f: {} };
 var B = L.banco(el, { intro: 'Che cosa cambia quando nell’acqua c’è un soluto? <b>Raffredda o scalda</b> le due soluzioni, confronta il <b>vapore</b>, spingi contro l’<b>osmosi</b>. Conta solo quante particelle ci sono.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });

 /* ----- stato ----- */
 function calcola() {
  if (st.e === 'gelo') { o = gelo(st.s, st.g, st.acqua, st.alfa); o.A = fase(0, st.T); o.B = fase(o.mp, st.T); var u = o.m / st.unita; if (o.m > 0 && (u * o.i > 60 || u < 5)) st.unita = o.m / 14; }
  else if (st.e === 'vapore') o = vapore(st.s, st.g, st.acqua, st.alfa, st.P0);
  else { o = { o1: st.a ? iDi(st.a, st.alfa) * st.ca : 0, o2: iDi(st.d, st.alfa) * st.cd }; o.p1 = pigreco(o.o1, st.t); o.p2 = pigreco(o.o2, st.t); o.netta0 = o.p2 - o.p1; o.netta = spinta(o.o1, o.o2, st.t, st.v); o.max = Math.max(o.p1, o.p2, 1e-9); }
  folla(); letture();
 }
 /* particelle da disegnare: {nome: quante}, n = unità intere */
 function particelle(s, n) { var c = {}; if (s.debole) { var d = Math.round(n * st.alfa); c.HA = Math.round(n) - d; s.p.forEach(function (p) { c[p[0]] = d * p[1]; }); } else s.p.forEach(function (p) { c[p[0]] = Math.round(n) * p[1]; }); return c; }
 function carica(n) { return /²⁺$/.test(n) ? 2 : /²⁻$/.test(n) ? -2 : /⁺$/.test(n) ? 1 : /⁻$/.test(n) ? -1 : 0; }
 function sciame(k) { var sp = {}; Object.keys(COL).concat(['glucosio', 'saccarosio', 'urea', 'glicole', 'molecola', 'HA', 'w']).forEach(function (n) { sp[n] = { m: n === 'w' ? 18 : 40, r: n === 'w' ? 6 : 8 }; }); return L.sciame({ specie: sp, scala: k }); }
 function folla() {
  if (!geo.b1) return; if (!W || chiave !== st.e) { chiave = st.e; W = sciame(st.e === 'vapore' ? 80 : 90); W2 = sciame(st.e === 'vapore' ? 80 : 90); }
  if (st.e === 'gelo') W.imposta(particelle(st.s, o.m / st.unita), geo.b1);
  else if (st.e === 'vapore') { W.imposta({ w: 44 }, geo.b1); W2.imposta({ w: Math.round(44 * (1 - o.x)) }, geo.b2); }
  else { var N = 26 / Math.max(o.o1, o.o2, 1e-30); W.imposta(st.a ? particelle(st.a, o.o1 * N / iDi(st.a, st.alfa)) : {}, geo.b1); W2.imposta(particelle(st.d, o.o2 * N / iDi(st.d, st.alfa)), geo.b2); }
 }
 function pallina(n, X, Y, r) { O.sfera(S.x, X, Y, r, colore(n)); var z = carica(n); if (z) O.segno(S, X, Y, r, z); }
 function riquadro(quale, W0, b) { var p = geo[quale]; if (p && W0 && (Math.abs(p.y0 - b.y0) + Math.abs(p.y1 - b.y1) + Math.abs(p.x0 - b.x0) + Math.abs(p.x1 - b.x1) > 0.5)) W0.riporta(p, b); var nuovo = !p; geo[quale] = b; return nuovo; }

 /* ----- figure ----- */
 function disegna(S) { S.fondo(); if (st.e === 'gelo') figGelo(S); else if (st.e === 'vapore') figVapore(S); else figOsmosi(S); }
 function figGelo(S) {
  var l = !S.stretta, A = l ? { x: 34, y: 84, w: 206, h: 236 } : { x: 14, y: 58, w: 114, h: 190 }, Bk = l ? { x: 290, y: 84, w: 206, h: 236 } : { x: 152, y: 58, w: 114, h: 190 }, f = 0.84, cop = st.cop, caldo = st.T > 50, r = l ? 8.5 : 7.5;
  [[A, 'acqua pura', st.ga, o.A], [Bk, l ? 'soluzione di ' + st.s.n : st.s.n, st.gb, o.B]].forEach(function (q, k) {
   var b = q[0], bolle = q[3].stato === 'bolle' && !(cop && k), z = O.becher(S, { x: b.x, y: b.y, w: b.w, h: b.h, f: f, col: k ? [120, 160, 235] : [96, 160, 240], alfa: 0.3, t: S.t, agita: bolle ? 0.35 : 0 }), hl = z.y1 - z.y0, gh = cop && k ? 0 : q[2] * hl;
   if (k) { var bx = { x0: z.x0 + 6, x1: z.x1 - 6, y0: z.y0 + gh + 8, y1: z.y1 - 4 }; if (bx.y1 - bx.y0 < 26) bx.y0 = bx.y1 - 26; if (riquadro('b1', W, bx)) folla(); if (W) W.p.forEach(function (p) { pallina(p.sp, p.x, p.y, r); }); }
   O.ghiaccio(S, z.x0, z.y0, z.x1 - z.x0, gh); if (bolle) { O.bolle(S, z.x0 + 6, z.y0 + 4, z.x1 - z.x0 - 12, hl - 8, 1, S.t); O.vapore(S, b.x + b.w / 2, b.y + 6, b.w * 0.8, 1, S.t); }
   O.fornello(S, b.x + b.w / 2, b.y + b.h + 2, b.w * 0.8, caldo ? 0.8 : st.T < 0 ? -0.8 : 0, S.t); S.scrivi(q[1], b.x + b.w / 2, b.y - (l ? 24 : 18), { a: 'center', d: 14, p: 700 });
   var t = cop && k ? '?' : q[3].stato === 'bolle' ? 'bolle a ' + dec(q[3].T, 2) + ' °C' : q[3].stato === 'ghiaccio' ? 'tutta ghiaccio' : q[3].stato === 'misto' ? 'ghiaccio ' + dec(q[3].ghiaccio * 100, 0) + '%' : 'liquida'; S.scrivi(t, b.x + b.w / 2, b.y + b.h + (l ? 68 : 62), { a: 'center', d: 13.5, p: 600, c: /ghiaccio/.test(t) ? '#cfeaff' : C.tx });
  });
  var zt = zona(), X = l ? 640 : 338, y0 = l ? 54 : 44, y1 = l ? 356 : 262, segni = caldo ? [{ T: 100, nome: l ? 'acqua: 100 °C' : '100', colore: '#7cc4ff' }] : [{ T: 0, nome: l ? 'acqua: 0 °C' : 'acqua', colore: '#7cc4ff' }], ts = caldo ? 100 + o.dTe : -o.dTc;
  var vicino = Math.abs(ts - segni[0].T) / (zt[1] - zt[0]) * (y1 - y0) < 17; if (vicino) segni[0].sposta = caldo ? 9 : -9; if (!cop && st.g > 0) segni.push({ T: ts, nome: l ? 'soluzione: ' + dec(ts, 2) + ' °C' : 'soluz.', colore: '#ffb46b', sposta: vicino ? (caldo ? -9 : 9) : 0 });
  geo.scala = { X: X, y0: y0, y1: y1, a: zt[0], b: zt[1], y: O.scalaT(S, X, y0, y1, zt[0], zt[1], st.T, segni) }; S.scrivi(caldo ? 'punti di ebollizione' : 'punti di congelamento', l ? X + 36 : X + 4, y0 - 24, { a: 'center', d: 12.5, c: C.mu });
  S.scrivi('T = ' + dec(st.T, 2) + ' °C', X, y1 + (l ? 54 : 50), { a: 'center', d: 14, p: 700 });
 }
 function zona() { var w = Math.max(caldo() ? 0.2 : 0.4, caldo() ? KEB * o.mp : KCR * o.mp), p = L.passoComodo(w * 2.4, 4); return caldo() ? [100 - p, 100 + Math.ceil(w * 2 / p) * p] : [-Math.ceil(w * 2.4 / p) * p, p]; }
 function caldo() { return st.caldo; }
 function barattolo(S, b, f) { // recipiente chiuso con liquido
  var x = S.x, yl = b.y + b.h * (1 - f); x.save(); S.tondo(b.x, b.y, b.w, b.h, 16); x.fillStyle = 'rgba(130,165,255,.08)'; x.fill(); x.save(); x.clip(); x.fillStyle = O.lin(x, 0, yl, 0, b.y + b.h, [[0, 'rgba(96,160,240,.30)'], [1, 'rgba(96,160,240,.52)']]); x.fillRect(b.x, yl, b.w, b.h); x.restore(); S.tondo(b.x, b.y, b.w, b.h, 16); x.strokeStyle = 'rgba(190,210,255,.8)'; x.lineWidth = 3.5; x.stroke(); S.riga(b.x + 3, yl, b.x + b.w - 3, yl, 'rgba(225,238,255,.8)', 2); S.tondo(b.x + b.w * 0.2, b.y - 13, b.w * 0.6, 14, 5); x.fillStyle = '#8c9ac6'; x.fill(); x.restore(); return yl;
 }
 function figVapore(S) {
  var l = !S.stretta, x = S.x, A = l ? { x: 26, y: 66, w: 180, h: 300 } : { x: 8, y: 54, w: 104, h: 210 }, Bk = l ? { x: 322, y: 66, w: 180, h: 300 } : { x: 186, y: 54, w: 104, h: 210 }, cop = st.cop, f = 0.36;
  var ya = barattolo(S, A, f), yb = barattolo(S, Bk, f), r = l ? 5.6 : 4.6; function bx(b, y) { return { x0: b.x + 6, x1: b.x + b.w - 6, y0: b.y + 5, y1: y - 3 }; } var n1 = riquadro('b1', W, bx(A, ya)), n2 = riquadro('b2', W2, bx(Bk, yb)); if (n1 || n2) folla();
  if (W) W.p.forEach(function (p) { Mol.disegna(S, 'H2O', p.x, p.y, p.a, r); }); if (W2 && !cop) W2.p.forEach(function (p) { Mol.disegna(S, 'H2O', p.x, p.y, p.a, r); });
  S.scrivi('acqua pura', A.x + A.w / 2, A.y - 24, { a: 'center', d: 14, p: 700 }); S.scrivi(l ? 'soluzione di ' + st.s.n : st.s.n, Bk.x + Bk.w / 2, Bk.y - 24, { a: 'center', d: 14, p: 700 });
  // particelle nel liquido della soluzione (posti fissi: qui conta la superficie)
  var N = L.limita(Math.round(o.x * 1200 / Math.max(1, o.i)), st.g > 0 ? 2 : 0, 22), k = 0, sp = particelle(st.s, N); Object.keys(sp).forEach(function (n) { for (var j = 0; j < sp[n] && k < 60; j++, k++) { var z = posto(k); pallina(n, Bk.x + 14 + z[0] * (Bk.w - 28), yb + 14 + z[1] * (Bk.h * f - 26), l ? 7 : 6); } });
  // manometro a U: il mercurio è spinto verso la soluzione
  var x0 = A.x + A.w, x1 = Bk.x, xa = x0 + (x1 - x0) * 0.27, xb = x0 + (x1 - x0) * 0.73, yt = A.y + 26, yf = A.y + A.h * 0.86, ym = (yt + yf) / 2 + 12, w = l ? 13 : 10, M = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter(function (q) { return q >= o.dP; })[0] || 1000, d = cop ? 0 : o.dP / M * (l ? 92 : 66), R0 = (xb - xa) / 2;
  x.save(); x.lineCap = 'butt'; function tubo(col, sp0) { x.strokeStyle = col; x.lineWidth = sp0; x.beginPath(); x.moveTo(x0 - 2, yt); x.lineTo(xa - 8, yt); x.quadraticCurveTo(xa, yt, xa, yt + 8); x.lineTo(xa, yf - R0); x.arc((xa + xb) / 2, yf - R0, R0, Math.PI, 0, true); x.lineTo(xb, yt + 8); x.quadraticCurveTo(xb, yt, xb + 8, yt); x.lineTo(x1 + 2, yt); x.stroke(); } tubo('rgba(190,210,255,.75)', w + 5); tubo('#101a38', w);
  x.strokeStyle = '#c3cbe0'; x.lineWidth = w - 1; x.beginPath(); x.moveTo(xa, ym + d / 2); x.lineTo(xa, yf - R0); x.arc((xa + xb) / 2, yf - R0, R0, Math.PI, 0, true); x.lineTo(xb, ym - d / 2); x.stroke(); x.restore();
  if (d > 3) { S.riga(xa - w, ym + d / 2, xb + w, ym + d / 2, '#ffd24a', 1.2, [4, 3]); S.riga(xb - w, ym - d / 2, xb + w, ym - d / 2, '#ffd24a', 1.2, [4, 3]); S.freccia((xa + xb) / 2, ym + d / 2, (xa + xb) / 2, ym - d / 2, '#ffd24a', 2); }
  S.scrivi(cop ? 'ΔP = ?' : 'ΔP = ' + num(o.dP) + ' mm', (xa + xb) / 2, A.y + A.h + 22, { a: 'center', d: 13.5, p: 700, c: C.s }); S.scrivi(l ? 'di mercurio (dislivello ingrandito)' : 'di Hg', (xa + xb) / 2, A.y + A.h + 40, { a: 'center', d: 12, c: C.mu });
  S.scrivi('P° = ' + num(st.P0, 4), A.x + A.w / 2, A.y + A.h + 22, { a: 'center', d: 13.5, p: 600 }); S.scrivi(cop ? 'P = ?' : 'P = ' + num(o.P, 4), Bk.x + Bk.w / 2, Bk.y + Bk.h + 22, { a: 'center', d: 13.5, p: 600 }); if (l) { S.scrivi('mmHg', A.x + A.w / 2, A.y + A.h + 40, { a: 'center', d: 12, c: C.mu }); S.scrivi('mmHg', Bk.x + Bk.w / 2, Bk.y + Bk.h + 40, { a: 'center', d: 12, c: C.mu }); }
  // lente: 400 posti della superficie visti dall'alto
  var q = l ? [676, 164, 116] : [354, 128, 58], n = 0, tot = 400, su = Math.round(o.x * tot), lato = 2 * q[2] / 22.6; O.lente(S, q, Bk.x + Bk.w - 14, yb, [96, 160, 240], function () {
   for (var k = 0; k < tot; k++) { var ra = Math.sqrt((k + 0.5) / tot) * (q[2] - lato * 0.5), an = k * 2.399963, X = q[0] + Math.cos(an) * ra, Y = q[1] + Math.sin(an) * ra, soluto = Math.floor((k + 1) * su / tot) > Math.floor(k * su / tot); x.beginPath(); x.arc(X, Y, lato * (soluto ? 0.62 : 0.47), 0, 7); x.fillStyle = soluto ? '#ffb02e' : 'rgba(120,180,250,.55)'; x.fill(); if (soluto) { n++; x.strokeStyle = '#1a1400'; x.lineWidth = 1; x.stroke(); } }
  }, cop);
  if (l) { S.scrivi('la superficie della soluzione dall’alto', q[0], q[1] + q[2] + 22, { a: 'center', d: 12.5, c: C.mu }); if (!cop) { S.scrivi('su 400 particelle ' + su + (su === 1 ? ' è' : ' sono') + ' di soluto', q[0], q[1] + q[2] + 42, { a: 'center', d: 13.5, p: 700 }); S.scrivi('l’acqua evapora solo dagli altri posti', q[0], q[1] + q[2] + 62, { a: 'center', d: 12.5, c: C.mu }); } }
  else if (!cop) { S.scrivi(su + ' su 400', q[0], q[1] + q[2] + 20, { a: 'center', d: 13, p: 700 }); S.scrivi('di soluto', q[0], q[1] + q[2] + 36, { a: 'center', d: 12, c: C.mu }); }
 }
 function figOsmosi(S) {
  var l = !S.stretta, x = S.x, T = l ? { x: 34, y: 60, w: 470, h: 322, h0: 160 } : { x: 8, y: 52, w: 256, h: 226, h0: 110 }, xm = T.x + T.w / 2, yb = T.y + T.h, ha = T.h0 * (2 - st.v), hb = T.h0 * st.v, cop = st.cop, r = l ? 7.5 : 6.5, Pm = scalaP();
  function acqua(a, b, hh) { x.fillStyle = O.lin(x, 0, yb - hh, 0, yb, [[0, 'rgba(96,160,240,.30)'], [1, 'rgba(96,160,240,.52)']]); x.fillRect(a, yb - hh, b - a, hh); S.riga(a, yb - hh, b, yb - hh, 'rgba(225,238,255,.85)', 2); } acqua(T.x + 2, xm - 3, ha); acqua(xm + 3, T.x + T.w - 2, hb);
  var n1 = riquadro('b1', W, { x0: T.x + 5, x1: xm - 8, y0: yb - ha + 4, y1: yb - 5 }), n2 = riquadro('b2', W2, { x0: xm + 8, x1: T.x + T.w - 5, y0: yb - hb + 4, y1: yb - 5 }); if (n1 || n2) folla(); if (W) W.p.forEach(function (p) { pallina(p.sp, p.x, p.y, r); }); if (W2) W2.p.forEach(function (p) { pallina(p.sp, p.x, p.y, r); });
  // vasca e membrana
  x.save(); x.strokeStyle = 'rgba(190,210,255,.8)'; x.lineWidth = 4; x.beginPath(); x.moveTo(T.x, T.y - 6); x.lineTo(T.x, yb); x.lineTo(T.x + T.w, yb); x.lineTo(T.x + T.w, T.y - 6); x.stroke(); x.restore(); S.riga(xm, T.y - 6, xm, yb - T.h0 * 1.75, 'rgba(190,210,255,.8)', 5); S.riga(xm, yb - T.h0 * 1.75, xm, yb, '#ffd9a0', 5, [7, 6]);
  // pistone a destra e freccia della pressione
  var yp = yb - hb - 14, xp = (xm + T.x + T.w) / 2, hp = 14 + (l ? 62 : 40) * L.limita(st.P / Pm, 0, 1); x.save(); S.tondo(xm + 5, yp, T.w / 2 - 10, 14, 4); x.fillStyle = O.lin(x, xm, 0, T.x + T.w, 0, [[0, '#56628a'], [0.5, '#cfd9f8'], [1, '#56628a']]); x.fill(); x.restore();
  geo.pist = { X: xp, y: yp, k: (l ? 62 : 40) / Pm }; S.freccia(xp, yp - hp - 8, xp, yp - 2, st.P > 0 ? '#ff8a5c' : 'rgba(200,215,255,.5)', st.P > 0 ? 6 : 3); S.scrivi('P = ' + num(st.P) + ' atm', xp + 16, yp - hp + 6, { d: 13.5, p: 700, f: 'rgba(11,16,32,.75)' });
  // flusso d'acqua attraverso la membrana
  var ne = o.netta - st.P, ra = L.limita(ne / o.max, -1, 1), fermo = Math.abs(ne) < 0.015 * o.max, yF = yb - (l ? 26 : 20), lg = (l ? 58 : 38) * Math.max(0.35, Math.abs(ra)); if (!cop) { if (!fermo) { var s = ne > 0 ? 1 : -1; [0, l ? 34 : 26].forEach(function (dy) { S.freccia(xm - s * lg / 2, yF - dy, xm + s * lg / 2, yF - dy, '#8fd0ff', 4.5); }); S.scrivi('acqua', xm, yF - (l ? 52 : 40), { a: 'center', d: 13, p: 700, f: 'rgba(11,16,32,.8)', c: '#bfe3ff' }); } else S.scrivi('flusso fermo', xm, yF - (l ? 20 : 14), { a: 'center', d: 13, p: 700, f: 'rgba(11,16,32,.85)', c: '#a9f0c9' }); }
  var ta = st.a ? st.a.n + ' ' + num(st.ca) + ' M' : 'acqua pura', td = st.d.n + ' ' + num(st.cd) + ' M'; S.scrivi(ta, (T.x + xm) / 2, yb + 24, { a: 'center', d: 13.5, p: 700 }); S.scrivi(td, xp, yb + 24, { a: 'center', d: 13.5, p: 700 }); if (l && !cop) { S.scrivi('π = ' + num(o.p1) + ' atm', (T.x + xm) / 2, yb + 44, { a: 'center', d: 13, c: C.mu }); S.scrivi('π = ' + num(o.p2) + ' atm (all’inizio)', xp, yb + 44, { a: 'center', d: 13, c: C.mu }); }
  // lente sulla membrana
  var q = l ? [668, 158, 108] : [342, 118, 66]; O.lente(S, q, xm + 1, yb - T.h0 * 0.62, [96, 160, 240], function () {
   var k, n = 7, dy = 2 * q[2] / n; for (k = 0; k < n; k++) { x.fillStyle = '#e8b87a'; S.tondo(q[0] - 7, q[1] - q[2] + k * dy + dy * 0.2, 14, dy * 0.62, 5); x.fill(); }
   var NN = 46; for (k = 0; k < NN; k++) { var z0 = posto(k), fx = ((z0[0] + S.t * 0.05 * (k % 3 - 1)) % 1 + 1) % 1, X = q[0] - q[2] + fx * 2 * q[2], Y = q[1] - q[2] + z0[1] * 2 * q[2]; if (Math.abs(X - q[0]) < 17) continue; Mol.disegna(S, 'H2O', X, Y, k + S.t, l ? 6 : 4.6); }
   var pori = 3; for (k = 0; k < pori; k++) { var dir = cop || fermo ? (k % 2 ? 1 : -1) : k === 2 && Math.abs(ra) < 0.5 ? (ne > 0 ? -1 : 1) : ne > 0 ? 1 : -1, z = (S.t * 0.6 + k / pori) % 1, Yp = q[1] - q[2] + (2 * k + 1) * dy + dy * 0.02; Mol.disegna(S, 'H2O', q[0] + dir * (z - 0.5) * 90, Yp, S.t * 2 + k, l ? 6.5 : 5); }
   function lato(s, conc, seg) { if (!s || conc <= 0) return; var c = particelle(s, Math.max(1, Math.round(conc / Math.max(o.o1, o.o2) * 7 / iDi(s, st.alfa)))), j = 0; Object.keys(c).forEach(function (nn) { for (var i = 0; i < c[nn]; i++, j++) { var z1 = posto(j + (seg > 0 ? 3 : 0)); pallina(nn, q[0] + seg * (30 + z1[0] * (q[2] - 44)) + Math.sin(S.t * 1.4 + j) * 3, q[1] + (z1[1] - 0.5) * 1.35 * q[2] + Math.cos(S.t * 1.7 + j * 2) * 3, l ? 10 : 7.5); } }); } lato(st.a, o.o1, -1); lato(st.d, o.o2, 1);
  });
  if (l) S.scrivi('la membrana lascia passare solo l’acqua', q[0], q[1] + q[2] + 22, { a: 'center', d: 12.5, c: C.mu });
  // P contro π
  var a = l ? 552 : 280, w = l ? 232 : 124, by = l ? 326 : 226, px = function (v) { return a + w * L.limita(v / Pm, 0, 1); }; x.save(); x.fillStyle = 'rgba(159,180,255,.16)'; S.tondo(a, by, w, 14, 7); x.fill(); x.fillStyle = '#ff8a5c'; S.tondo(a, by, Math.max(5, px(st.P) - a), 14, 7); x.fill(); x.restore(); if (l) S.scrivi('pressione applicata (atm)', a, by + 60, { d: 12.5, c: C.mu }); S.scrivi('0', a, by + 32, { d: 12, c: C.mu }); S.scrivi(num(Pm, 2), a + w, by + 32, { a: 'right', d: 12, c: C.mu });
  if (!cop && o.netta > 0) { var X = px(o.netta); S.riga(X, by - 9, X, by + 23, '#a9f0c9', 3); S.scrivi((st.a ? 'Δπ' : 'π') + (st.f.cela ? '' : ' = ' + num(o.netta)), L.limita(X, a + 34, a + w - 34), by - 15, { a: 'center', d: 13, p: 700, c: '#c9f7e0' }); }
 }
 function scalaP() { var m = Math.max(Math.abs(o.netta0), o.max * 0.25) * 1.7, e = Math.pow(10, Math.floor(Math.log10(m))), f = m / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; }

 S = L.scena({ nome: 'Acqua pura e soluzione a confronto', file: 'soluzioni', larga: [820, 440], stretta: [420, 344], animata: true, riserva: 78, disegna: disegna,
  descrivi: function () {
   if (st.cop) return 'Risultato coperto: rispondi alla domanda.'; if (st.e === 'gelo') return st.s.n + ' ' + num(o.m) + ' molale a ' + dec(st.T, 2) + ' gradi. L’acqua pura è ' + (o.A.stato === 'ghiaccio' ? 'ghiaccio' : o.A.stato === 'bolle' ? 'in ebollizione' : 'liquida') + ', la soluzione ' + (o.B.stato === 'misto' ? 'ha ' + dec(o.B.ghiaccio * 100, 0) + ' per cento di ghiaccio' : o.B.stato === 'bolle' ? 'bolle' : 'è liquida') + '. Congela a ' + dec(-o.dTc, 2) + ' e bolle a ' + dec(100 + o.dTe, 2) + ' gradi.';
   if (st.e === 'vapore') return 'Pressione di vapore dell’acqua ' + num(st.P0, 4) + ' millimetri di mercurio, della soluzione di ' + st.s.n + ' ' + num(o.P, 4) + '.'; return 'Osmosi: differenza di pressione osmotica ' + num(o.netta) + ' atmosfere, pressione applicata ' + num(st.P) + '. ' + (Math.abs(o.netta - st.P) < 0.015 * o.max ? 'Flusso fermo.' : 'L’acqua va verso ' + (o.netta > st.P ? 'destra' : 'sinistra') + '.');
  },
  daCapo: function () { if (B.modoOra !== 'esplora') { B.modo(B.modoOra); return; } if (st.e === 'osmosi') { st.v = 1; st.P = 0; } else if (st.e === 'gelo') { st.caldo = false; st.T = zona()[1] * 0.6; } comandi(); aggiorna(); },
  maniglie: function () {
   if (st.e === 'gelo' && geo.scala && !st.f.T) { var q = geo.scala; return [{ id: 'T', nome: 'Temperatura', x: q.X, y: q.y(st.T), r: 24, segno: 11, verso: 'y', cursore: 'ns-resize', dentro: function (X, Y) { return Math.abs(X - q.X) < 16 && Y > q.y0 - 12 && Y < q.y1 + 12; }, muovi: function (X, Y) { metteT(q.a + (q.y1 - Y) / (q.y1 - q.y0) * (q.b - q.a)); }, passo: function (dx, dy, big) { metteT(st.T + (dx - dy) * (q.b - q.a) * (big ? 0.1 : 0.01)); }, valore: function () { return dec(st.T, 2) + ' °C'; } }]; }
   if (st.e === 'osmosi' && geo.pist && !st.cop) { var p = geo.pist; return [{ id: 'P', nome: 'Pressione sul pistone', x: p.X, y: p.y - 26 - p.k * Math.min(st.P, scalaP()), r: 24, segno: 11, verso: 'y', cursore: 'ns-resize', muovi: function (X, Y, dx, dy) { metteP(st.P - dy / p.k); }, passo: function (dx, dy, big) { metteP(st.P + (dx - dy) * scalaP() * (big ? 0.1 : 0.01)); }, valore: function () { return num(st.P) + ' atm'; } }]; }
   return [];
  },
  passo: function (dt) {
   if (st.e === 'gelo') { var k = Math.min(1, dt * 2.6); st.ga += (o.A.ghiaccio - st.ga) * k; st.gb += (o.B.ghiaccio - st.gb) * k; W && W.passo(dt, geo.b1, 'liquido'); }
   else if (st.e === 'vapore') { W && W.passo(dt, geo.b1, 'gas'); W2 && W2.passo(dt, geo.b2, 'gas'); }
   else { if (!st.cop) { var F = L.limita((o.netta - st.P) / o.max, -1.5, 1.5); if (Math.abs(F) > 0.002) { st.v = L.limita(st.v + F * dt * 0.05, 0.42, 1.58); o.netta = spinta(o.o1, o.o2, st.t, st.v); st.gt = (st.gt || 0) + dt; if (st.gt > 0.2) { st.gt = 0; letture(); } } } W && W.passo(dt, geo.b1, 'liquido'); W2 && W2.passo(dt, geo.b2, 'liquido'); }
  } });
 B.sx.appendChild(S.el);
 var R1 = L.letture([{ id: 'a', nome: 'a' }, { id: 'b', nome: 'b' }, { id: 'c', nome: 'c' }, { id: 'd', nome: 'd' }, { id: 'e', nome: 'e' }, { id: 'f', nome: 'f' }]); B.sx.appendChild(R1.el);
 function letture() {
  var c = st.cop, V;
  if (st.e === 'gelo') V = [['m (mol/kg)', st.f.senza_m && c ? null : num(o.m)], ['i', c ? null : num(o.i)], ['i·m', c ? null : num(o.mp)], ['Congela a', c ? null : dec(-o.dTc, 2), '°C'], ['Bolle a', c ? null : dec(100 + o.dTe, 2), '°C'], ['Ghiaccio', c ? null : dec(o.B.ghiaccio * 100, 0), '%']];
  else if (st.e === 'vapore') V = [['n acqua (mol)', num(o.nw)], ['Particelle (mol)', c ? null : num(o.np)], ['x particelle', c ? null : num(o.x)], ['P° (mmHg)', num(st.P0, 4)], ['ΔP (mmHg)', c ? null : num(o.dP)], ['P (mmHg)', c ? null : num(o.P, 4)]];
  else V = [['i·c sinistra', c ? null : num(o.o1), 'M'], ['i·c destra', c ? null : num(o.o2), 'M'], ['Δπ adesso', c || st.f.cela ? null : num(o.netta), 'atm'], ['P applicata', num(st.P), 'atm'], ['V a destra', c ? null : dec(st.v * 100, 0), '%'], ['c destra ora', c ? null : num(st.cd / st.v), 'M']];
  'abcdef'.split('').forEach(function (k, i) { R1.nome(k, V[i][0]); R1.metti(k, V[i][1], st.e === 'osmosi' && i === 3 && !c && !st.f.cela && Math.abs(o.netta - st.P) < 0.015 * o.max ? 'ok' : '', V[i][2] || ''); });
 }

 /* ----- grafico ----- */
 G = L.grafico({ nome: 'proprietà colligative', alto: 196, x: { nome: 'm', min: 0, max: 1 }, y: { nome: 'T' }, serie: [], onx: function (v) { if (st.cop || B.modoOra !== 'esplora') return; if (st.e === 'gelo') metteG(v * st.acqua / 1000 * st.s.M); else if (st.e === 'vapore') metteG(v); } });
 var pannG = L.gruppo(null, [G.el]);
 function grafico() {
  var cop = st.cop, S3 = [[1, 'glucosio, urea', 0], [2, 'NaCl, KCl', 1], [3, 'CaCl₂, MgCl₂', 2]];
  if (st.e === 'gelo') {
   var M = Math.max(0.2, L.passoComodo(o.m * 1.7, 1)), T = st.caldo; G.metti({ x: { nome: 'molalità del soluto', unita: 'mol/kg', min: 0, max: M }, y: { nome: T ? 'T di ebollizione' : 'T di congelamento', unita: '°C', daZero: !T }, serie: S3.map(function (q) { return { id: 'i' + q[0], nome: 'i = ' + q[0] + ' (' + q[1] + ')', breve: 'i = ' + q[0], colore: L.SERIE[q[2]], punti: [[0, T ? 100 : 0], [M, T ? 100 + KEB * q[0] * M : -KCR * q[0] * M]] }; }), segni: [], punti: cop ? [] : [{ x: o.m, y: T ? 100 + o.dTe : -o.dTc, nome: st.s.n }] });
  } else if (st.e === 'vapore') {
   var gm = Math.max(5, L.passoComodo(st.g * 1.7, 1)), tre = ['glucosio', 'NaCl', 'CaCl₂'].map(sol); if (tre.indexOf(st.s) < 0) tre.push(st.s);
   G.metti({ x: { nome: 'massa di soluto in ' + num(st.acqua) + ' g d’acqua', unita: 'g', min: 0, max: gm }, y: { nome: 'P', unita: 'mmHg', daZero: false }, serie: cop ? [] : tre.map(function (s, k) { return { id: s.n, nome: s.n, breve: s.n.length < 9 ? s.n : '', colore: L.SERIE[k], f: function (v) { return vapore(s, v, st.acqua, st.alfa, st.P0).P; } }; }), segni: cop ? [] : [{ y: st.P0, nome: 'acqua pura' }], punti: cop ? [] : [{ x: st.g, y: o.P }] });
  } else {
   var cm = L.passoComodo(Math.max(st.cd, st.a ? st.ca : 0) * 1.7, 1); G.metti({ x: { nome: 'concentrazione del soluto', unita: 'mol/L', min: 0, max: cm }, y: { nome: 'π', unita: 'atm' }, serie: cop ? [] : S3.map(function (q) { return { id: 'i' + q[0], nome: 'i = ' + q[0] + ' (' + q[1] + ')', breve: 'i = ' + q[0], colore: L.SERIE[q[2]], punti: [[0, 0], [cm, pigreco(q[0] * cm, st.t)]] }; }), segni: [], punti: cop || st.f.cela ? [] : [{ x: st.cd, y: o.p2, nome: 'destra' }].concat(st.a ? [{ x: st.ca, y: o.p1, nome: 'sinistra', vuoto: true }] : []) });
  }
  if (B.modoOra === 'esplora') L.passi(metodoEl, st.e === 'gelo' ? metodoGelo(st.s, st.g, st.acqua, st.alfa) : st.e === 'vapore' ? metodoVapore(st.s, st.g, st.acqua, st.alfa, st.P0) : metodoOsmosi(st.a, st.ca, st.d, st.cd, st.t, st.alfa));
 }
 function aggiorna() { calcola(); if (L.quieto() && st.e === 'gelo') { st.ga = o.A.ghiaccio; st.gb = o.B.ghiaccio; } if (L.quieto() && st.e === 'osmosi' && !st.cop) { st.v = L.limita(equilibrio(o.o1, o.o2, st.t, st.P), 0.42, 1.58); calcola(); } grafico(); S.ridisegna(); }
 function metteT(v) { var z = zona(); st.T = L.limita(v, z[0], z[1]); if (cT) cT.metti(parseFloat(st.T.toFixed(3))); aggiorna(); S.tocca(); }
 function metteP(v) { st.P = L.limita(v, 0, scalaP()); if (cP) cP.metti(parseFloat(st.P.toPrecision(3))); aggiorna(); S.tocca(); }
 function metteG(v) { st.g = L.limita(v, 0, 400); if (cG) cG.metti(parseFloat(st.g.toPrecision(3))); limitiT(); aggiorna(); S.tocca(); }
 function limitiT() { if (st.e !== 'gelo') return; o = gelo(st.s, st.g, st.acqua, st.alfa); var z = zona(); st.T = L.limita(st.T, z[0], z[1]); if (cT) { cT.limiti(z[0], z[1]); cT.metti(parseFloat(st.T.toFixed(3))); } }

 /* ----- comandi ----- */
 var boxC = h('div', { style: 'display:contents' }), cT, cP, cG, metodoEl = h('div');
 var pE = L.scelta({ nome: 'Esperimento', riga: true, opzioni: [['gelo', 'Congela e bolle'], ['vapore', 'Vapore'], ['osmosi', 'Osmosi']], val: 'gelo', onch: function (e) { st.compito = null; vai(e, {}); } });
 function vai(e, q) {
  st.e = e; pE.metti(e); geo = {}; W = W2 = null; st.v = 1; if (q.s) st.s = sol(q.s); if (st.s.ignoto) st.s.M = q.M || 100; if (q.alfa !== undefined) st.alfa = q.alfa; if (q.acqua) st.acqua = q.acqua; if (q.m !== undefined) st.g = q.m * st.acqua / 1000 * st.s.M; if (q.g !== undefined) st.g = q.g;
  if (e === 'gelo') { st.caldo = !!q.caldo; o = gelo(st.s, st.g, st.acqua, st.alfa); st.unita = Math.max(o.m, 1e-6) / 14; var z = zona(); st.T = L.limita(q.T === undefined ? (st.caldo ? z[0] : z[1] * 0.6) : q.T, z[0], z[1]); st.ga = fase(0, st.T).ghiaccio; st.gb = fase(o.mp, st.T).ghiaccio; }
  if (e === 'vapore') st.P0 = q.P0 || 23.8;
  if (e === 'osmosi') { st.a = q.a ? sol(q.a[0]) : null; st.ca = q.a ? q.a[1] : 0.1; if (q.d) { st.d = sol(q.d[0]); st.cd = q.d[1]; } st.t = q.t || 25; st.P = q.P || 0; }
  comandi(); aggiorna();
 }
 function apri(v) { if (v.slice(0, 2) === 'c:') { var c = COMPITI.filter(function (q) { return q.id === v.slice(2); })[0]; st.compito = c; vai(c.e, c); S.tocca(); } else { st.compito = null; vai(st.e, st.e === 'osmosi' ? { d: [v.slice(2), st.cd], a: st.a ? [st.a.n, st.ca] : null, t: st.t } : { s: v.slice(2), caldo: st.caldo, T: st.T, P0: st.P0 }); } }
 function comandi() {
  boxC.innerHTML = ''; cT = cP = cG = null; var f = st.f, A = [], lista = SOLUTI.map(function (s) { return ['s:' + s.n, s.n + (s.ignoto ? '' : ' (M = ' + dec(s.M, 2) + ')')]; }), oss = st.e === 'osmosi';
  if (!f.exp) A.push(pE.el); if (!f.sol) A.push(L.menu({ nome: oss ? 'Soluto a destra' : 'Soluto', opzioni: f.liberi ? lista.slice(0, 9) : [{ gruppo: 'Libero', opzioni: lista }, { gruppo: 'Dati di un compito', opzioni: COMPITI.map(function (c) { return ['c:' + c.id, c.nome]; }) }], val: st.compito ? 'c:' + st.compito.id : 's:' + (oss ? st.d.n : st.s.n), onch: apri }).el); if (st.compito) A.push(h('p', { class: 'lb-nt', text: st.compito.prova }));
  if (!oss) {
   if (!f.g) { cG = L.cursore({ nome: 'Massa di soluto', min: 0, max: Math.max(60, st.g * 1.5), val: parseFloat(st.g.toPrecision(3)), unita: 'g', numero: true, maxVero: 400, onch: function (v) { st.g = v; limitiT(); aggiorna(); S.tocca(); } }); A.push(cG.el); }
   if (!f.acqua) A.push(L.cursore({ nome: 'Acqua', min: 50, max: 2000, passo: 5, val: st.acqua, unita: 'g', numero: true, onch: function (v) { st.acqua = v; limitiT(); aggiorna(); S.tocca(); } }).el);
   if (st.s.ignoto && !f.M) A.push(L.cursore({ nome: 'Massa molare', min: 20, max: 400, val: st.s.M, unita: 'g/mol', numero: true, onch: function (v) { st.s.M = v; limitiT(); aggiorna(); S.tocca(); } }).el);
  }
  if ((oss ? st.d.debole || (st.a && st.a.debole) : st.s.debole) && !f.alfa) A.push(L.cursore({ nome: 'Grado di dissociazione α', min: 0, max: 1, passo: 0.01, val: st.alfa, dec: 2, numero: true, onch: function (v) { st.alfa = v; limitiT(); aggiorna(); S.tocca(); } }).el);
  if (st.e === 'gelo') {
   if (!f.zona) A.push(L.scelta({ nome: 'Che cosa fai', riga: true, opzioni: [['f', 'Raffredda (vicino a 0 °C)'], ['c', 'Scalda (vicino a 100 °C)']], val: st.caldo ? 'c' : 'f', onch: function (v) { st.caldo = v === 'c'; var z = zona(); st.T = st.caldo ? z[1] : z[0]; if (cT) { cT.limiti(z[0], z[1]); cT.metti(st.T); } aggiorna(); S.tocca(); } }).el);
   var z = zona(); if (!f.T) { cT = L.cursore({ nome: 'Temperatura del bagno', min: z[0], max: z[1], val: parseFloat(st.T.toFixed(3)), unita: '°C', dec: 2, numero: true, onch: function (v) { st.T = v; aggiorna(); S.tocca(); } }); A.push(cT.el); }
  } else if (st.e === 'vapore') { if (!f.P0) A.push(L.cursore({ nome: 'P° dell’acqua', min: 4, max: 760, log: true, cifre: 4, val: st.P0, unita: 'mmHg', numero: true, minVero: 1, onch: function (v) { st.P0 = v; aggiorna(); S.tocca(); } }).el); }
  else {
   if (!f.cd) A.push(L.cursore({ nome: 'c a destra', min: 1e-5, max: 2, log: true, val: st.cd, unita: 'M', numero: true, onch: function (v) { st.cd = v; st.v = 1; st.P = Math.min(st.P, 100); aggiorna(); if (cP) cP.limiti(0, scalaP()); S.tocca(); } }).el);
   if (!f.a) A.push(L.menu({ nome: 'A sinistra', opzioni: [['', 'acqua pura']].concat(SOLUTI.filter(function (s) { return !s.ignoto; }).map(function (s) { return [s.n, s.n]; })), val: st.a ? st.a.n : '', onch: function (v) { st.a = v ? sol(v) : null; st.compito = null; st.v = 1; if (!(st.ca > 0)) st.ca = 0.1; comandi(); aggiorna(); S.tocca(); } }).el);
   if (st.a && !f.a) A.push(L.cursore({ nome: 'c a sinistra', min: 1e-5, max: 2, log: true, val: st.ca, unita: 'M', numero: true, onch: function (v) { st.ca = v; st.v = 1; aggiorna(); S.tocca(); } }).el);
   if (!f.t) A.push(L.cursore({ nome: 'Temperatura', min: 0, max: 60, passo: 1, val: st.t, unita: '°C', numero: true, onch: function (v) { st.t = v; aggiorna(); S.tocca(); } }).el);
   calcola(); if (!f.P) { cP = L.cursore({ nome: 'Pressione sul pistone', min: 0, max: scalaP(), val: st.P, unita: 'atm', numero: true, onch: function (v) { st.P = v; aggiorna(); S.tocca(); } }); A.push(cP.el); }
   if (!f.metodo) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Togli la pressione', function () { metteP(0); }), L.pulsante('Volumi come all’inizio', function () { st.v = 1; aggiorna(); })]));
  }
  boxC.appendChild(L.gruppo(null, A)); boxC.appendChild(pannG); if (f.metodo) return;
  boxC.appendChild(L.gruppo('Come si fa nel compito', [metodoEl], { chiuso: false }));
  boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: st.e === 'gelo' ? 'Le particelle nel becher sono in proporzione alle moli: un sale ne dà due o tre per unità. Il <b>ghiaccio è acqua pura</b>, quindi il soluto resta nel liquido, che si concentra e congela sempre più in basso. Il termometro è ingrandito attorno al punto che interessa.' : st.e === 'vapore' ? 'Le molecole di vapore sono in proporzione alla pressione. Il mercurio nel tubo a U è spinto dalla pressione più alta verso la più bassa: il dislivello in millimetri è proprio ΔP in mmHg. La lente mostra 400 particelle della superficie.' : 'Le particelle di soluto non attraversano la membrana, l’acqua sì, in tutti e due i versi: ne passa di più verso la soluzione più concentrata. Entrando acqua la soluzione si diluisce e la sua π scende. La velocità è solo un modello; pressioni e volumi finali sono calcolati.' }), h('p', { class: 'lb-nt', text: 'Costanti degli appunti: Kcr = 1,86 e Keb = 0,512 °C·kg/mol per l’acqua, R = 0,08206 L·atm/(mol·K). Dissociazione completa per i sali; le formule valgono per soluzioni diluite.' })], { chiuso: true }));
 }

 /* ----- modi ----- */
 function prepara(e, q, f) { return function () { st.f = f; f.exp = f.metodo = 1; st.compito = null; vai(e, q); S.fermata = false; }; }
 var SFIDE = [
  { nome: 'Sale sulla strada', testo: 'In 1 kg d’acqua sciogli abbastanza <b>NaCl</b> da portare il punto di congelamento a <b>−0,50 °C</b> (margine 0,01).', prepara: prepara('gelo', { s: 'NaCl', acqua: 1000, g: 2, T: 0 }, { sol: 1, acqua: 1, zona: 1 }), verifica: function () { return { ok: Math.abs(o.dTc - 0.5) <= 0.0101, testo: 'Con ' + num(st.g) + ' g congela a ' + dec(-o.dTc, 2) + ' °C.' }; }, aiuto: 'Parti dalle moli di particelle: 0,50/1,86. NaCl ne dà due per unità.', mostra: function () { metteG(0.5 / KCR / 2 * 58.44); metteT(-0.45); }, spiega: 'Particelle 0,50/1,86 = 0,269 mol, NaCl 0,134 mol, cioè 7,86 g (è l’esempio della slide 28).' },
  { nome: 'Il più efficace al grammo', testo: 'Hai <b>10 g</b> di soluto per 1 kg d’acqua. Scegli quello che abbassa di più il punto di congelamento.', prepara: prepara('gelo', { s: 'glucosio', acqua: 1000, g: 10 }, { g: 1, acqua: 1, zona: 1, liberi: 1 }), verifica: function () { return { ok: st.s.n === 'NaCl', testo: '10 g di ' + st.s.n + ' portano il congelamento a ' + dec(-o.dTc, 3) + ' °C.' }; }, aiuto: 'Non conta solo quanti ioni dà ogni unità: conta quante particelle ci sono in un grammo, cioè i/M.', mostra: function () { apri('s:NaCl'); }, spiega: 'Particelle per grammo: NaCl 2/58,44 = 0,0342 mol; MgCl₂ 3/95,21 = 0,0315; CaCl₂ 3/110,98 = 0,0270; KCl 0,0268. CaCl₂ dà tre ioni ma pesa quasi il doppio.' },
  { nome: 'Metà ghiaccio', testo: 'La soluzione è NaCl 0,50 mol/kg. Trova la temperatura alla quale <b>metà della sua acqua</b> è diventata ghiaccio (margine 2 punti percentuali).', prepara: prepara('gelo', { s: 'NaCl', acqua: 1000, m: 0.5 }, { sol: 1, g: 1, acqua: 1, zona: 1 }), verifica: function () { return { ok: Math.abs(o.B.ghiaccio - 0.5) <= 0.02, testo: 'A ' + dec(st.T, 2) + ' °C il ghiaccio è il ' + dec(o.B.ghiaccio * 100, 0) + '%.' }; }, aiuto: 'Se metà dell’acqua è ghiaccio, il soluto sta nell’altra metà: quanto vale la molalità?', mostra: function () { metteT(-2 * KCR); }, spiega: 'Nel liquido la molalità delle particelle raddoppia, da 1,0 a 2,0 mol/kg: congela a −1,86·2,0 = −3,72 °C.' },
  { nome: 'Compito del 30/01/2026', testo: 'In 200 g d’acqua (P° = 4,620 torr) quanto <b>NaCl</b> serve per avere <b>P = 4,548 torr</b>? (margine 3%)', prepara: prepara('vapore', { s: 'NaCl', acqua: 200, g: 1, P0: 4.62 }, { sol: 1, acqua: 1, P0: 1 }), verifica: function () { return { ok: Math.abs(o.dP / 0.072 - 1) <= 0.03, testo: 'Con ' + num(st.g) + ' g, P = ' + num(o.P, 4) + ' torr.' }; }, aiuto: 'x(particelle) = ΔP/P° = 0,072/4,620. Le moli d’acqua sono 200/18,015.', mostra: function () { metteG(5.136); }, spiega: 'x = 0,01558, particelle = 0,01558·11,10/(1 − 0,01558) = 0,1757 mol, NaCl 0,0879 mol, cioè 5,14 g. Con la stessa massa di CaCl₂ le particelle sono meno (0,139 mol): P scende di meno.' },
  { nome: 'Chi è il composto ignoto', testo: '15,6 g di un non elettrolita in 200 g d’acqua danno <b>P = 4,512 torr</b> (P° = 4,620). Trova la <b>massa molare</b> (margine 3%).', prepara: prepara('vapore', { s: 'soluto ignoto', acqua: 200, g: 15.6, P0: 4.62, M: 150 }, { sol: 1, g: 1, acqua: 1, P0: 1 }), verifica: function () { return { ok: Math.abs(st.s.M / 58.69 - 1) <= 0.03, testo: 'Con M = ' + num(st.s.M) + ' g/mol P sarebbe ' + num(o.P, 4) + ' torr.' }; }, aiuto: 'Da x = 0,108/4,620 trova le moli di soluto, poi M = 15,6/moli.', mostra: function () { st.s.M = 58.69; comandi(); aggiorna(); }, spiega: 'x = 0,02338, n = 0,02338·11,10/0,97662 = 0,2658 mol, M = 15,6/0,2658 = 58,7 g/mol (è l’esercizio della slide 22).' },
  { nome: 'Ferma l’osmosi', testo: 'A destra c’è glucosio 0,111 M a 25 °C, a sinistra acqua pura. Applica la pressione che <b>ferma il flusso</b> (margine 2%). Il valore di π è coperto.', prepara: prepara('osmosi', { d: ['glucosio', 0.111], t: 25 }, { sol: 1, cd: 1, a: 1, t: 1, cela: 1 }), verifica: function () { return { ok: Math.abs(st.P / o.netta - 1) <= 0.02, testo: st.P < o.netta ? 'L’acqua entra ancora nella soluzione.' : 'La soluzione perde acqua: è osmosi inversa.' }; }, aiuto: 'π = c·R·T con T in kelvin. Se nel frattempo è entrata acqua, la concentrazione è un po’ scesa: "Ricomincia" rimette i volumi.', mostra: function () { st.v = 1; calcola(); metteP(o.netta); }, spiega: 'π = 0,111·0,08206·298,15 = 2,72 atm: come una colonna d’acqua di 28 metri, per appena 20 g di zucchero al litro.' },
  { nome: 'Soluzione isotonica', testo: 'A sinistra glucosio 0,30 M. Scegli la concentrazione di <b>NaCl</b> a destra che <b>non fa muovere l’acqua</b> (margine 2%).', prepara: prepara('osmosi', { a: ['glucosio', 0.3], d: ['NaCl', 0.3], t: 25 }, { sol: 1, a: 1, t: 1, P: 1 }), verifica: function () { return { ok: Math.abs(st.cd / 0.15 - 1) <= 0.02, testo: 'Particelle a destra ' + num(2 * st.cd) + ' M, a sinistra 0,300 M.' }; }, aiuto: 'Conta le particelle: NaCl ne dà due.', mostra: function () { st.cd = 0.15; st.v = 1; comandi(); aggiorna(); }, spiega: '2·c = 0,30, c = 0,15 M (0,9% in peso: è la soluzione fisiologica).' }
 ];
 var modi = L.guida(B, { esito: esito, domanda: domanda, sfide: SFIDE,
  prepara: function () { st.cop = false; st.f = {}; st.compito = null; },
  esplora: function () { st.unita = 0.1 / 14; vai('gelo', { s: 'NaCl', acqua: 1000, m: 0.1, T: -0.6, alfa: 0.1 }); },
  copri: function (q) { st.cop = true; st.f = { exp: 1, metodo: 1, sol: 1, g: 1, acqua: 1, alfa: 1, zona: 1, T: 1, P0: 1, cd: 1, a: 1, t: 1, P: 1, M: 1, senza_m: q.tipo === 'molalita' }; vai(q.e, { s: q.s, m: q.m, g: q.g, acqua: q.acqua || 1000, alfa: q.alfa, caldo: q.caldo, P0: q.P0, a: q.a, d: q.d, t: q.t }); boxC.innerHTML = ''; },
  scopri: function (q) { st.cop = false; boxC.appendChild(pannG); if (st.e === 'gelo') { calcola(); st.T = q.T !== undefined ? q.T : q.caldo ? 100 + o.dTe * 0.9 : -o.dTc * (q.tipo === 'confronta' ? 0.97 : 1.3); } aggiorna(); S.fermata = false; S.tocca(); } });
 B.dx.appendChild(boxC); var c0 = dati && COMPITI.filter(function (c) { return c.id === dati; })[0]; st.f = {}; if (c0) { st.compito = c0; vai(c0.e, c0); } else vai('gelo', { s: 'NaCl', acqua: 1000, m: 0.1, T: -0.6 });
 return { S: S, st: st, B: B };
}

g.B5LAB = g.B5LAB || {};
g.B5LAB.colligative = { mount: mount, _core: { SOLUTI: SOLUTI, sol: sol, COMPITI: COMPITI, iDi: iDi, gelo: gelo, fase: fase, vapore: vapore, pigreco: pigreco, spinta: spinta, equilibrio: equilibrio, metodoGelo: metodoGelo, metodoVapore: metodoVapore, metodoOsmosi: metodoOsmosi, domanda: domanda } };
if (typeof module !== 'undefined') module.exports = g.B5LAB.colligative;
})(typeof window !== 'undefined' ? window : globalThis);
