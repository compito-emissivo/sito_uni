/* Laboratorio dei passaggi di stato (Blocco 4).
 *  - "mappa": il diagramma P–T di acqua e CO₂ con un punto da trascinare e, accanto, le molecole che cambiano stato (Lab.dinamica);
 *  - "calore": la curva di riscaldamento a 1 atm: dove il calore scalda e dove stacca le molecole a temperatura ferma;
 *  - "clap": la pendenza della linea solido–liquido dai segni di ΔH e ΔV, con una pressa.
 * Curve dell'acqua: Wagner e Pruss (1993) e IAPWS (2011) per vapore, ghiaccio e fusione; CO₂: Span e Wagner (1996). A 1 atm danno 0,00 °C, 99,97 °C e −78,5 °C.
 * Calori latenti e capacità termiche: CRC e CoolProp (acqua, metano, CO₂); capacità dei solidi arrotondate. Volumi molari e ΔH di fusione: appunti p. 132 (acqua), CRC (gli altri).
 * Le molecole sono 64 e grandi: contano le fasi, non le distanze. Il volume del vapore non è in scala (a 1 atm e 100 °C è 1600 volte quello dell'acqua).
 * B4LAB.fasi = {mount(el, esito(ok, sotto), dati), _core}: parte senza DOM provata in tests/lab_fasi_b4_test.js. */
(function (g) {
'use strict';
var L = g.Lab || (typeof require !== 'undefined' ? require('../../../js/lab/lab.js') : {}), num = L.num, dec = L.dec, corto = L.corto, R = 0.08206, K0 = 273.15, ATM = 101325;

/* ---------- diagrammi P–T ---------- */
var SOST = {
 H2O: { id: 'H2O', f: 'H₂O', nome: 'acqua', dell: 'dell’acqua', Tt: 273.16, Pt: 611.657 / ATM, Tc: 647.096, Pc: 22.064e6 / ATM, Vl: 0.018, T0: 153.15, T1: 753.15, P0: 1e-4, P1: 2000, ret: 'favo', solido: 'ghiaccio' },
 CO2: { id: 'CO2', f: 'CO₂', nome: 'anidride carbonica', dell: 'della CO₂', Tt: 216.592, Pt: 0.51795e6 / ATM, Tc: 304.1282, Pc: 7.3773e6 / ATM, Vl: 0.0374, T0: 153.15, T1: 363.15, P0: 0.1, P1: 1000, ret: 'triangolo', solido: 'ghiaccio secco' }
};
/* tensione di vapore del liquido (atm), da Tt a Tc */
function pVap(S, T) {
 var q = 1 - T / S.Tc; if (q <= 0) return S.Pc;
 if (S.id === 'H2O') return S.Pc * Math.exp(S.Tc / T * (-7.85951783 * q + 1.84408259 * Math.pow(q, 1.5) - 11.7866497 * Math.pow(q, 3) + 22.6807411 * Math.pow(q, 3.5) - 15.9618719 * Math.pow(q, 4) + 1.80122502 * Math.pow(q, 7.5)));
 return S.Pc * Math.exp(S.Tc / T * (-7.0602087 * q + 1.9391218 * Math.pow(q, 1.5) - 1.6463597 * q * q - 3.2995634 * Math.pow(q, 4)));
}
/* tensione di vapore del solido (atm), sotto Tt */
function pSub(S, T) {
 var x = T / S.Tt; if (S.id === 'H2O') return S.Pt * Math.exp((-21.2144006 * Math.pow(x, 0.00333333333) + 27.3203819 * Math.pow(x, 1.20666667) - 6.1059813 * Math.pow(x, 1.70333333)) / x);
 var q = 1 - x; return S.Pt * Math.exp((-14.740846 * q + 2.4327015 * Math.pow(q, 1.9) - 5.3061778 * Math.pow(q, 2.9)) / x);
}
/* pressione a cui il solido fonde a T (acqua: T < Tt; CO₂: T > Tt) */
function pFus(S, T) {
 var x = T / S.Tt; if (S.id === 'H2O') return S.Pt * (1 + 1195393.37 * (1 - Math.pow(x, 3)) + 80818.3159 * (1 - Math.pow(x, 25.75)) + 3338.2686 * (1 - Math.pow(x, 103.75)));
 return S.Pt * (1 + 1955.539 * (x - 1) + 2055.4593 * (x - 1) * (x - 1));
}
/* inverse, per bisezione: temperatura di ebollizione, di sublimazione, di fusione alla pressione P */
function inverti(f, a, b, P, giu) { for (var i = 0, m; i < 60; i++) { m = (a + b) / 2; if ((f(m) < P) !== !!giu) a = m; else b = m; } return (a + b) / 2; }
function tVap(S, P) { return P < S.Pt || P > S.Pc ? NaN : inverti(function (T) { return pVap(S, T); }, S.Tt, S.Tc, P); }
function tSub(S, P) { return P > S.Pt ? NaN : inverti(function (T) { return pSub(S, T); }, 100, S.Tt, P); }
function tFus(S, P) { return P < S.Pt ? NaN : S.id === 'H2O' ? inverti(function (T) { return pFus(S, T); }, 251.165, S.Tt, P, true) : inverti(function (T) { return pFus(S, T); }, S.Tt, 400, P); }
/* zona del diagramma: confronta P con le tre linee */
function fase(S, T, P) {
 if (T < S.Tt) return P < pSub(S, T) ? 'gas' : S.id === 'H2O' && T > 251.165 && P > pFus(S, T) ? 'liquido' : 'solido'; if (S.id !== 'H2O' && P > pFus(S, T)) return 'solido';
 return T >= S.Tc ? (P >= S.Pc ? 'supercritico' : 'gas') : P > pVap(S, T) ? 'liquido' : 'gas';
}
/* linea su cui cade il punto (entro 0,15 K): 'triplo' | 'critico' | 'fus' | 'vap' | 'sub' | null. Sulle linee le fasi stanno insieme */
var SULLA = { triplo: ['solido', 'liquido', 'gas'], critico: ['supercritico'], fus: ['solido', 'liquido'], vap: ['liquido', 'gas'], sub: ['solido', 'gas'] };
function sopra(S, T, P) {
 function v(x) { return Math.abs(T - x) < 0.15; } if (Math.abs(T - S.Tt) < 0.2 && Math.abs(Math.log(P / S.Pt)) < 0.03) return 'triplo'; if (Math.abs(T - S.Tc) < 0.3 && Math.abs(Math.log(P / S.Pc)) < 0.02) return 'critico'; if (P < S.Pt) return v(tSub(S, P)) ? 'sub' : null; return v(tFus(S, P)) ? 'fus' : P < S.Pc && v(tVap(S, P)) ? 'vap' : null;
}
/* nome per lo studente: sotto Tc il gas è un vapore */
function nomeFase(S, T, f) { return f === 'supercritico' ? 'fluido supercritico' : f === 'gas' && T < S.Tc ? 'vapore' : f; }
var PASSI = { 'solido>liquido': ['fusione', 1], 'liquido>solido': ['solidificazione', -1], 'liquido>gas': ['vaporizzazione', 1], 'gas>liquido': ['condensazione', -1], 'solido>gas': ['sublimazione', 1], 'gas>solido': ['brinamento', -1] };
/* passaggi incontrati andando dritti (in T e ln P) da a = [T, P] a b: [{da, a, nome, segno (0 = nessuna linea), T, P}] */
function percorso(S, a, b, N) {
 N = N || 400; var R = [], k, i, pr = fase(S, a[0], a[1]), l = Math.log(b[1] / a[1]); function q(x) { return [a[0] + (b[0] - a[0]) * x, a[1] * Math.exp(l * x)]; }
 for (k = 1; k <= N; k++) { var s = q(k / N), f = fase(S, s[0], s[1]); if (f === pr) continue; var u = (k - 1) / N, v = k / N; for (i = 0; i < 40; i++) { var m = (u + v) / 2, z = q(m); if (fase(S, z[0], z[1]) === pr) u = m; else v = m; } z = q(v); var n = PASSI[pr + '>' + f]; R.push({ da: pr, a: f, nome: n ? n[0] : 'nessuna linea', segno: n ? n[1] : 0, T: z[0], P: z[1] }); pr = f; }
 return R;
}
function racconta(R) { var l = R.filter(function (r) { return r.segno; }); return l.length ? l.map(function (r) { return r.nome; }).join(', poi ') : 'nessun passaggio di stato'; }
/* punti di una linea del diagramma: 'sub' | 'vap' | 'fus' */
function linea(S, quale) {
 var P = [], i, T, a, b; if (quale === 'vap') { a = S.Tt; b = S.Tc; } else if (quale === 'sub') { a = Math.max(S.T0, tSub(S, S.P0)); b = S.Tt; } else { a = S.Tt; b = tFus(S, S.P1); }
 for (i = 0; i <= 80; i++) { T = a + (b - a) * i / 80; P.push([T, quale === 'vap' ? pVap(S, T) : quale === 'sub' ? pSub(S, T) : pFus(S, T)]); } return P;
}

/* ---------- curva di riscaldamento di 1 mol a 1 atm: tratti {da: fase, T0, T1, c (J/mol K)} e soste {L (kJ/mol)} ---------- */
var CALDO = {
 H2O: { id: 'H2O', f: 'H₂O', nome: 'acqua', M: 18.02, ret: 'favo', tr: [{ f: 'S', T0: 253.15, T1: 273.15, c: 37.7 }, { da: 'S', a: 'L', T: 273.15, L: 6.01, nome: 'fusione', ind: 'solidificazione' }, { f: 'L', T0: 273.15, T1: 373.12, c: 75.5 }, { da: 'L', a: 'G', T: 373.12, L: 40.65, nome: 'vaporizzazione', ind: 'condensazione' }, { f: 'G', T0: 373.12, T1: 413.15, c: 36.5 }] },
 CH4: { id: 'CH4', f: 'CH₄', nome: 'metano', M: 16.04, ret: 'triangolo', tr: [{ f: 'S', T0: 75.15, T1: 90.7, c: 43 }, { da: 'S', a: 'L', T: 90.7, L: 0.94, nome: 'fusione', ind: 'solidificazione' }, { f: 'L', T0: 90.7, T1: 111.67, c: 54.8 }, { da: 'L', a: 'G', T: 111.67, L: 8.2, nome: 'vaporizzazione', ind: 'condensazione' }, { f: 'G', T0: 111.67, T1: 160, c: 34.4 }] },
 CO2: { id: 'CO2', f: 'CO₂', nome: 'CO₂', M: 44.01, ret: 'triangolo', tr: [{ f: 'S', T0: 160, T1: 194.69, c: 52 }, { da: 'S', a: 'G', T: 194.69, L: 25.2, nome: 'sublimazione', ind: 'brinamento' }, { f: 'G', T0: 194.69, T1: 260, c: 34.5 }] }
};
Object.keys(CALDO).forEach(function (k) { var q = 0; CALDO[k].tr.forEach(function (t) { t.q0 = q; t.dq = t.L || t.c * (t.T1 - t.T0) / 1000; q += t.dq; t.q1 = q; }); CALDO[k].Q = q; });
/* stato dopo aver dato Q kJ alla mole: {T, fr: {S, L, G}, t: tratto, scalda, stacca (kJ usati finora)} */
function scalda(C, Q) {
 Q = L.limita(Q, 0, C.Q); var i, t, o = { scalda: 0, stacca: 0, fr: { S: 0, L: 0, G: 0 } }; for (i = 0; i < C.tr.length; i++) { t = C.tr[i]; var d = L.limita(Q - t.q0, 0, t.dq); if (t.L) o.stacca += d; else o.scalda += d; if (Q <= t.q1 || i === C.tr.length - 1) { var k = d / t.dq; o.t = t; o.k = k; if (t.L) { o.T = t.T; o.fr[t.da] = 1 - k; o.fr[t.a] = k; } else { o.T = t.T0 + (t.T1 - t.T0) * k; o.fr[t.f] = 1; } return o; } }
}
function curva(C) { var P = [[0, C.tr[0].T0]]; C.tr.forEach(function (t) { P.push([t.q1, t.L ? t.T : t.T1]); }); return P; }

/* ---------- Clapeyron: T di fusione (K), ΔH (kJ/mol) e volumi molari (cm³/mol) a 1 atm ---------- */
var CLAP = [
 { id: 'H2O', f: 'H₂O', nome: 'acqua', T: 273.15, dH: 6.01, Vs: 19.6, Vl: 18, mol: 'H2O' },
 { id: 'CO2', f: 'CO₂', nome: 'CO₂', T: 216.6, dH: 9.02, Vs: 29.1, Vl: 37.4, mol: 'CO2' },
 { id: 'C6H6', f: 'C₆H₆', nome: 'benzene', T: 278.7, dH: 9.87, Vs: 77.1, Vl: 87.4, mol: 'C6H6' },
 { id: 'Ga', f: 'Ga', nome: 'gallio', T: 302.9, dH: 5.59, Vs: 11.8, Vl: 11.44 },
 { id: 'mia', f: '?', nome: 'inventata', T: 300, dH: 8, Vs: 30, Vl: 34 }
];
function clap(id) { return CLAP.filter(function (c) { return c.id === id; })[0]; }
/* dP/dT in atm/K */
function pendenza(dH, T, dV) { return dH * 1000 / (T * dV * 1e-6) / ATM; }
function tFusione(c, P) { return c.T + (P - (c.P0 || 1)) / pendenza(c.dH, c.T, c.Vl - c.Vs); }
function statoClap(c, T, P) { return T < tFusione(c, P) ? 'solido' : 'liquido'; }
/* pezzo di diagramma da mostrare: T attorno a T di fusione, P da 0 a PM */
function finestra(c) { var p = Math.abs(pendenza(c.dH, c.T, c.Vl - c.Vs)), PM = 1000, d = PM / p, s = c.Vl > c.Vs ? 1 : -1, m = Math.max(0.8, d * 0.45); return s > 0 ? { T0: c.T - m, T1: c.T + d + m, PM: PM } : { T0: c.T - d - m, T1: c.T + m, PM: PM }; }

var COMPITI = [
 { id: 'P4.10', nome: 'P4.10 · CO₂ da 1 a 100 atm a 25 °C', e: 'mappa', s: 'CO2', T: 298.15, P: 1, va: [298.15, 100], prova: 'Premi «Comprimi»: a 25 °C, sotto Tc, condensa a circa 64 atm. Prova anche a 1 atm da −80 a 25 °C: sublima.' },
 { id: 'P4.10 c', nome: 'P4.10 c · lo stesso a 40 °C', e: 'mappa', s: 'CO2', T: 313.15, P: 1, va: [313.15, 200], prova: 'Sopra Tc nessuna linea da attraversare: diventa supercritica con continuità.' },
 { id: 'slide 9', nome: 'Slide 9 · CO₂ che toglie la caffeina', e: 'mappa', s: 'CO2', T: 363.15, P: 160, prova: 'A 90 °C e 160 atm è supercritica: penetra nei chicchi come un gas e scioglie come un liquido. Abbassando P torna gas e lascia la caffeina.' },
 { id: 'esempio ghiaccio', nome: 'Appunti p. 132 · pendenza per il ghiaccio', e: 'clap', s: 'H2O', T: 270.15, P: 1, prova: 'ΔH = 6,01 kJ/mol e ΔV = −1,6 cm³/mol: circa −136 atm per ogni grado.' }
];
function gradi(T, d) { return dec(T - K0, d || 0) + ' °C'; }
function atm(P) { return corto(P, P >= 100 ? 0 : P >= 10 ? 1 : P >= 1 ? 2 : P >= 0.1 ? 3 : P >= 0.001 ? 4 : 5) + ' atm'; }

/* svolgimenti */
function metodoMappa(S, T, P) {
 var f = fase(S, T, P), F = ['Punto triplo ' + S.dell + ': ' + dec(S.Tt - K0, S.id === 'H2O' ? 2 : 1) + ' °C e ' + atm(S.Pt) + '. Punto critico: ' + gradi(S.Tc) + ' e ' + atm(S.Pc) + '.'];
 if (P < S.Pt) F.push(atm(P) + ' è sotto la pressione del punto triplo: a questa pressione il liquido non esiste, c’è solo la sublimazione, a ' + gradi(tSub(S, P)) + '.'); else if (P > S.Pc) F.push('P è sopra quella critica: scaldando non si incontra l’ebollizione. Fonde a ' + gradi(tFus(S, P)) + '.'); else F.push('A ' + atm(P) + ' fonde a ' + gradi(tFus(S, P)) + ' e bolle a ' + gradi(tVap(S, P)) + '.');
 var su = sopra(S, T, P); F.push('A ' + gradi(T) + (su === 'critico' ? ' è nel punto critico: liquido e gas diventano la stessa cosa.' : su === 'triplo' ? ' è nel punto triplo: solido, liquido e gas stanno insieme.' : su ? ' è proprio sulla linea: ' + SULLA[su].join(' e ') + ' stanno insieme.' : ' è quindi: ' + nomeFase(S, T, f) + '.'), 'Per un passaggio: spostati in orizzontale (P costante) o in verticale (T costante) e conta le linee che attraversi.', 'Verso il gas assorbe calore (ΔH > 0), verso il solido lo cede (ΔH < 0).'); return F;
}
function metodoCalore(C) { return ['Tratti in salita: q = n·c·ΔT, il calore aumenta l’agitazione (Ec) e la temperatura sale.'].concat(C.tr.filter(function (t) { return t.L; }).map(function (t) { return 'Tratto piatto a ' + gradi(t.T) + ': ' + t.nome + ', servono ' + corto(t.L) + ' kJ per ogni mole. T ferma.'; }), ['Nel tratto piatto il calore serve a vincere le attrazioni: cresce Ep, non Ec.', 'Da ' + gradi(C.tr[0].T0) + ' a ' + gradi(C.tr[C.tr.length - 1].T1) + ' per 1 mol (' + num(C.M) + ' g) servono ' + num(C.Q) + ' kJ. Raffreddando escono tutti, con il segno meno.']); }
function metodoClap(c, verso) {
 var s = verso < 0 ? -1 : 1, dH = s * c.dH, dV = s * (c.Vl - c.Vs), p = pendenza(c.dH, c.T, c.Vl - c.Vs); return ['Scegli il verso: ' + (s > 0 ? 'fusione, dal solido al liquido.' : 'solidificazione, dal liquido al solido.'), 'ΔH = ' + (dH > 0 ? '+' : '−') + num(Math.abs(dH)) + ' kJ/mol: ' + (dH > 0 ? 'assorbe' : 'cede') + ' calore.', 'ΔV = V finale − V iniziale = ' + (s > 0 ? num(c.Vl) + ' − ' + num(c.Vs) : num(c.Vs) + ' − ' + num(c.Vl)) + ' = ' + (dV > 0 ? '+' : '−') + num(Math.abs(dV)) + ' cm³/mol = ' + (dV > 0 ? '' : '−') + num(Math.abs(dV)) + '·10⁻⁶ m³/mol.',
  'dP/dT = ΔH/(T·ΔV) = ' + (dH > 0 ? '' : '−') + num(Math.abs(dH) * 1000, 3) + '/(' + num(c.T) + '·' + (dV > 0 ? '' : '(−') + num(Math.abs(dV)) + '·10⁻⁶' + (dV > 0 ? '' : ')') + ') = ' + (p > 0 ? '+' : '−') + num(Math.abs(p) * ATM / 1e6) + '·10⁶ Pa/K = ' + (p > 0 ? '+' : '−') + num(Math.abs(p)) + ' atm/K.', p > 0 ? 'Pendenza positiva: salendo di pressione la temperatura di fusione sale.' : 'Pendenza negativa: salendo di pressione la temperatura di fusione scende.', 'Il verso opposto cambia tutti e due i segni: il rapporto resta uguale.'];
}

/* domande "Prevedi" */
function domanda(rnd) {
 function p(l) { return l[Math.floor(rnd() * l.length)]; } function fra(a, b) { return a + (b - a) * rnd(); }
 var S, T, P, q, k, a, b, c, l, t = p(['stato', 'stato', 'strada', 'strada', 'strada', 'triplo', 'critico', 'bolle', 'calore', 'segno', 'opposto', 'pausa', 'quanto', 'quanto', 'ecep', 'ecep', 'perche', 'fisica', 'pendenza', 'pendenza', 'sale', 'conto', 'verso']);
 if (t === 'stato') {
  S = p([SOST.H2O, SOST.CO2]); for (k = 0; k < 400; k++) { T = K0 + Math.round(fra(S.T0 - K0 + 10, S.T1 - K0 - 10) / 5) * 5; P = p(S.id === 'H2O' ? [0.001, 0.01, 0.1, 0.5, 1, 2, 10, 50, 300, 600] : [0.5, 1, 2, 10, 20, 40, 60, 100, 200]); q = fase(S, T, P); if ([[T + 6, P], [T - 6, P], [T, P * 1.35], [T, P / 1.35]].every(function (u) { return fase(S, u[0], u[1]) === q; })) break; } if (k === 400) return domanda(rnd);
  return { tipo: t, sotto: 'fstato', e: 'mappa', s: S.id, T: T, P: P, testo: S.f + ' a ' + gradi(T) + ' e ' + atm(P) + ': guardando il diagramma, in che stato è?', opzioni: [['solido', 'solido'], ['liquido', 'liquido'], ['gas', 'gas (vapore)'], ['supercritico', 'fluido supercritico']], giusta: q, spiega: q === 'supercritico' ? 'T è sopra ' + gradi(S.Tc) + ' e P sopra ' + atm(S.Pc) + ': oltre il punto critico liquido e gas non si distinguono.' : P < S.Pt ? 'La pressione è sotto quella del punto triplo (' + atm(S.Pt) + '): niente liquido. Il solido sublima a ' + gradi(tSub(S, P)) + '.' : 'A ' + atm(P) + (P < S.Pc ? ' fonde a ' + gradi(tFus(S, P)) + ' e bolle a ' + gradi(tVap(S, P)) + '.' : ' fonde a ' + gradi(tFus(S, P)) + ' e non bolle: sei sopra la pressione critica.') };
 }
 if (t === 'strada') {
  c = p([['H2O', -30, 0.001, 30, 0.001], ['H2O', -30, 1, 150, 1], ['H2O', 80, 1, -20, 1], ['H2O', 150, 1, 20, 1], ['H2O', 20, 1, 20, 0.001], ['H2O', -20, 1, -20, 0.0005], ['H2O', 400, 1, 400, 600], ['H2O', 90, 0.1, 90, 5], ['CO2', -100, 1, 20, 1], ['CO2', 20, 1, -100, 1], ['CO2', 20, 1, 20, 100], ['CO2', -40, 1, -40, 100], ['CO2', 50, 1, 50, 200], ['CO2', -80, 30, 60, 30], ['CO2', -20, 80, -20, 2], ['CO2', -70, 1, -70, 100], ['H2O', -10, 1, -10, 1800], ['H2O', -10, 1800, -10, 1]]); S = SOST[c[0]]; a = [c[1] + K0, c[2]]; b = [c[3] + K0, c[4]]; q = percorso(S, a, b); k = racconta(q); var tutte = ['nessun passaggio di stato', 'fusione, poi vaporizzazione', 'sublimazione', 'condensazione', 'brinamento', 'solidificazione', 'vaporizzazione', 'fusione', 'condensazione, poi solidificazione'];
  return { tipo: t, sotto: 'fpercorso', e: 'mappa', s: S.id, T: a[0], P: a[1], dopo: b, testo: S.f + ': da ' + dec(c[1], 0) + ' °C e ' + atm(c[2]) + ' a ' + dec(c[3], 0) + ' °C e ' + atm(c[4]) + (c[1] === c[3] ? ', a temperatura costante' : ', a pressione costante') + '. Quali passaggi incontri?', opzioni: L.rimescola([k].concat(L.rimescola(tutte.filter(function (x) { return x !== k; }), rnd).slice(0, 3)), rnd).map(function (x) { return [x, x]; }), giusta: k, spiega: q.filter(function (r) { return r.segno; }).length ? 'Linee attraversate: ' + q.filter(function (r) { return r.segno; }).map(function (r) { return r.nome + ' a ' + gradi(r.T) + ' e ' + atm(r.P); }).join('; ') + '.' : 'Sei sopra la temperatura critica: comprimendo non si incontra nessuna linea, il gas diventa supercritico con continuità.' };
 }
 if (t === 'triplo') return { tipo: t, sotto: 'fstato', e: 'mappa', s: 'CO2', T: 216.592, P: 5.112, nudo: 1, testo: 'Che cosa succede nel punto triplo?', opzioni: L.rimescola([['3', 'coesistono solido, liquido e gas'], ['c', 'liquido e gas non si distinguono più'], ['1', 'il liquido bolle a 1 atm'], ['s', 'il solido fonde a qualsiasi pressione']], rnd), giusta: '3', spiega: 'Le tre linee si incontrano lì: una sola T e una sola P in cui le tre fasi stanno in equilibrio. Per la CO₂ −56,6 °C e 5,11 atm, per l’acqua 0,01 °C e 0,006 atm.' };
 if (t === 'critico') return { tipo: t, sotto: 'fstato', e: 'mappa', s: 'CO2', T: 304.13, P: 72.8, nudo: 1, testo: 'Che cosa succede oltre il punto critico?', opzioni: L.rimescola([['c', 'liquido e gas non si distinguono più'], ['3', 'coesistono solido, liquido e gas'], ['g', 'resta soltanto un gas ideale'], ['f', 'il liquido solidifica']], rnd), giusta: 'c', spiega: 'La linea liquido–gas finisce lì. Oltre c’è il fluido supercritico: densità simile a un liquido, viscosità simile a un gas.' };
 if (t === 'bolle') { k = p([0, 1]); return { tipo: t, sotto: 'fpercorso', e: 'mappa', s: k ? 'CO2' : 'H2O', T: k ? 180 : 263.15, P: k ? 1 : 0.003, dopo: k ? [280, 1] : [303.15, 0.003], testo: (k ? 'Il ghiaccio secco (CO₂ solida) a 1 atm' : 'Il ghiaccio a 0,003 atm') + ' viene scaldato. Perché non diventa liquido?', opzioni: L.rimescola([['t', 'P è sotto quella del punto triplo'], ['c', 'P è sotto quella critica'], ['f', 'le sue molecole sono apolari'], ['v', 'si scalda troppo in fretta']], rnd), giusta: 't', spiega: 'Il liquido esiste solo sopra la pressione del punto triplo, ' + (k ? '5,11 atm per la CO₂' : '0,006 atm per l’acqua') + '. Sotto, il solido passa direttamente a gas: sublima.' }; }
 if (t === 'calore') { l = [['fusione', 1], ['vaporizzazione', 1], ['sublimazione', 1], ['solidificazione', -1], ['condensazione', -1], ['brinamento', -1]]; k = p([1, -1]); a = L.rimescola(l.filter(function (x) { return x[1] === k; }), rnd)[0]; b = L.rimescola(l.filter(function (x) { return x[1] === -k; }), rnd).slice(0, 3); return { tipo: t, sotto: 'fcalore', e: 'calore', s: 'H2O', Q: 3, testo: 'Quale di questi passaggi ' + (k > 0 ? 'assorbe' : 'cede') + ' calore?', opzioni: L.rimescola([a].concat(b), rnd).map(function (x) { return [x[0], x[0]]; }), giusta: a[0], spiega: k > 0 ? 'Verso il gas bisogna vincere le attrazioni tra le molecole: serve energia, ΔH > 0.' : 'Verso il solido le molecole si riavvicinano e l’energia esce come calore: ΔH < 0.' }; }
 if (t === 'segno') { a = p([['brinamento', 'dal gas al solido', -1], ['condensazione', 'dal gas al liquido', -1], ['sublimazione', 'dal solido al gas', 1], ['fusione', 'dal solido al liquido', 1], ['solidificazione', 'dal liquido al solido', -1]]); return { tipo: t, sotto: 'fcalore', e: 'calore', s: 'H2O', Q: 3, testo: 'Che segno ha ΔH nel passaggio di ' + a[0] + '?', opzioni: [['+', 'positivo: assorbe calore'], ['-', 'negativo: cede calore'], ['0', 'zero: la temperatura non cambia']], giusta: a[2] > 0 ? '+' : '-', spiega: 'Si va ' + a[1] + ': ' + (a[2] > 0 ? 'le attrazioni vanno vinte, serve calore.' : 'le attrazioni si riformano e l’energia esce come calore.') + ' La temperatura resta ferma, ma il calore passa lo stesso.' }; }
 if (t === 'opposto') { a = p([['vaporizzazione dell’acqua', 'condensazione del vapore', 40.7], ['fusione del ghiaccio', 'solidificazione dell’acqua', 6.01], ['sublimazione della CO₂', 'brinamento della CO₂', 25.2]]); return { tipo: t, sotto: 'fcalore', e: 'calore', s: 'H2O', Q: 20, testo: 'Per la ' + a[0] + ' ΔH = +' + num(a[2]) + ' kJ/mol. Quanto vale ΔH per ' + (/^bri/.test(a[1]) ? 'il ' : 'la ') + a[1] + '?', opzioni: L.rimescola([['m', '−' + num(a[2]) + ' kJ/mol'], ['p', '+' + num(a[2]) + ' kJ/mol'], ['0', '0 kJ/mol'], ['d', '−' + num(a[2] / 2) + ' kJ/mol']], rnd), giusta: 'm', spiega: 'È lo stesso passaggio al contrario: stesso valore, segno cambiato.' }; }
 if (t === 'pausa') { k = p([0, 1]); return { tipo: t, sotto: k ? 'fener' : 'fcalore', e: 'calore', s: 'H2O', Q: 3.8, dopo: 6.5, testo: k ? 'Il ghiaccio sta fondendo a 1 atm e tu continui a dare calore. A che cosa serve quel calore?' : 'Il ghiaccio sta fondendo a 1 atm e tu continui a dare calore. La temperatura…', opzioni: k ? L.rimescola([['p', 'a vincere le attrazioni: cresce Ep'], ['c', 'ad agitare di più le molecole: cresce Ec'], ['l', 'a rompere i legami O–H'], ['n', 'a niente, viene disperso']], rnd) : [['=', 'resta ferma finché c’è ghiaccio'], ['s', 'sale, ma più lentamente'], ['g', 'scende, perché il ghiaccio è freddo']], giusta: k ? 'p' : '=', spiega: 'Durante il passaggio T resta a 0 °C, quindi Ec media non cambia. L’energia va a staccare le molecole dal reticolo, senza toccare i legami dentro la molecola.' }; }
 if (t === 'quanto') { c = p([['H2O', 'fondere', 'di ghiaccio a 0 °C', 6.01, 18.02], ['H2O', 'far evaporare', 'di acqua a 100 °C', 40.65, 18.02], ['CO2', 'far sublimare', 'di ghiaccio secco a −78,5 °C', 25.2, 44.01]]); k = p(c[0] === 'CO2' ? [22, 44, 88, 100, 220] : [9, 18, 36, 50, 90, 250]); return { tipo: t, sotto: 'fcalore', e: 'calore', s: c[0], Q: c[1] === 'far evaporare' ? 20 : c[0] === 'CO2' ? 10 : 3, testo: 'Quanto calore serve per ' + c[1] + ' ' + k + ' g ' + c[2] + '? (ΔH = ' + num(c[3], 4) + ' kJ/mol, M = ' + num(c[4], 4) + ' g/mol)', numero: k / c[4] * c[3], toll: 0.01, unita: 'kJ', etichetta: 'q =', spiega: 'n = ' + k + '/' + num(c[4], 4) + ' = ' + num(k / c[4]) + ' mol; q = ' + num(k / c[4]) + '·' + num(c[3], 4) + ' = ' + num(k / c[4] * c[3]) + ' kJ, a temperatura ferma.' }; }
 if (t === 'ecep') { a = p([['solido', 'Ec è molto più piccola di |Ep|', 'le molecole restano ai loro posti e vibrano: forma e volume propri'], ['gas', 'Ec è molto più grande di |Ep|', 'le attrazioni non bastano a tenerle insieme: né forma né volume propri'], ['liquido', 'Ec e |Ep| sono confrontabili', 'le molecole restano vicine ma scorrono: volume proprio, forma no']]); k = p([0, 1]); l = [['solido', 'solido'], ['liquido', 'liquido'], ['gas', 'gas'], ['nessuno', 'dipende solo dalla massa']]; return { tipo: t, sotto: 'fener', e: 'calore', s: 'H2O', Q: { solido: 0.4, liquido: 9, gas: 56 }[a[0]], nudo: k, testo: k ? a[1].replace(/^Ec/, 'In una sostanza Ec') + '. In che stato è?' : 'Come sono Ec ed |Ep| in un ' + a[0] + '?', opzioni: k ? l : [['solido', 'Ec è molto più piccola di |Ep|'], ['liquido', 'Ec e |Ep| sono confrontabili'], ['gas', 'Ec è molto più grande di |Ep|']], giusta: a[0], spiega: 'Slide 5: nel ' + a[0] + ' ' + a[1].toLowerCase().replace('ec ', 'Ec ').replace('|ep|', '|Ep|') + ', quindi ' + a[2] + '.' }; }
 if (t === 'perche') return { tipo: t, sotto: 'fener', e: 'calore', s: 'CH4', Q: 5, testo: 'Acqua (18 g/mol) e metano (16 g/mol) hanno masse simili, ma a 25 °C una è liquida e l’altro è gas. Perché?', opzioni: L.rimescola([['h', 'l’acqua ha i legami a idrogeno'], ['m', 'l’acqua ha una massa più grande'], ['c', 'i legami C–H sono più deboli degli O–H'], ['n', 'il metano ha più atomi']], rnd), giusta: 'h', spiega: 'Contano le attrazioni tra una molecola e l’altra, non i legami dentro la molecola: legame a idrogeno per l’acqua, solo London per il metano. Per questo l’acqua bolle a 100 °C e il metano a −161 °C.' };
 if (t === 'fisica') { a = p([['L’acqua che bolle', 0], ['Il ghiaccio secco che sublima', 0], ['L’elettrolisi dell’acqua', 1], ['La brina che si forma di notte', 0], ['Il metano che brucia', 1]]); return { tipo: t, sotto: 'fcalore', e: 'calore', s: 'H2O', Q: 25, testo: a[0] + ': è una trasformazione fisica o chimica?', opzioni: [['f', 'fisica: le molecole restano le stesse'], ['c', 'chimica: le molecole cambiano']], giusta: a[1] ? 'c' : 'f', spiega: a[1] ? 'Si rompono i legami dentro le molecole e se ne formano di nuove.' : 'Si vincono o si riformano solo le attrazioni tra molecole: la composizione non cambia.' }; }
 if (t === 'pendenza') { k = p([1, -1]); a = p([0, 1]); return { tipo: t, sotto: 'fclap', e: 'clap', s: k > 0 ? 'C6H6' : 'H2O', testo: a ? 'Per la fusione di una sostanza ΔH > 0 e ΔV ' + (k > 0 ? '> 0' : '< 0') + '. Che pendenza ha la linea solido–liquido nel diagramma P–T?' : 'Il solido di una sostanza è ' + (k > 0 ? 'più' : 'meno') + ' denso del suo liquido. Che pendenza ha la linea solido–liquido nel diagramma P–T?', opzioni: [['+', 'positiva'], ['-', 'negativa'], ['v', 'sempre verticale'], ['n', 'non si può dire senza T']], giusta: k > 0 ? '+' : '-', spiega: 'dP/dT = ΔH/(T·ΔV), con T sempre positiva. ' + (k > 0 ? 'Fondendo il volume aumenta: +/+ = +.' : 'Fondendo il volume diminuisce: +/− = −. È il caso dell’acqua.') }; }
 if (t === 'sale') { c = p([clap('H2O'), clap('C6H6'), clap('Ga'), clap('CO2')]); k = c.Vl > c.Vs; return { tipo: t, sotto: 'fclap', e: 'clap', s: c.id, testo: 'Volumi molari ' + { H2O: 'dell’acqua', C6H6: 'del benzene', Ga: 'del gallio', CO2: 'della CO₂' }[c.id] + ': solido ' + num(c.Vs) + ', liquido ' + num(c.Vl) + ' cm³/mol. Se aumenti la pressione, la temperatura di fusione…', opzioni: [['s', 'sale'], ['g', 'scende'], ['=', 'non cambia']], giusta: k ? 's' : 'g', spiega: 'La pressione favorisce la fase che occupa meno spazio, qui il ' + (k ? 'solido: per fonderlo serve più caldo.' : 'liquido: fonde già a temperatura più bassa.') + ' Pendenza ' + (k ? '+' : '−') + num(Math.abs(pendenza(c.dH, c.T, c.Vl - c.Vs))) + ' atm/K.' }; }
 if (t === 'conto') { a = p([5, 6, 8, 10, 12]); b = p([2, 3, 4, 5, 8]) * p([1, 1, -1]); T = p([200, 250, 300, 400]); q = pendenza(a, T, b); return { tipo: t, sotto: 'fclap', e: 'clap', s: 'mia', c: { T: T, dH: a, Vs: 30, Vl: 30 + b }, testo: 'Fusione a ' + T + ' K con ΔH = ' + a + ',0 kJ/mol e ΔV = ' + (b > 0 ? '+' : '−') + Math.abs(b) + ',0 cm³/mol. Quanto vale dP/dT in atm/K? (1 atm = 101325 Pa, attento al segno)', numero: q, toll: 0.015, unita: 'atm/K', etichetta: 'dP/dT =', spiega: a + '000/(' + T + '·(' + (b > 0 ? '' : '−') + Math.abs(b) + '·10⁻⁶)) = ' + (q > 0 ? '' : '−') + num(Math.abs(q) * ATM / 1e6) + '·10⁶ Pa/K, cioè ' + (q > 0 ? '' : '−') + num(Math.abs(q)) + ' atm/K.' }; }
 return { tipo: 'verso', sotto: 'fclap', e: 'clap', s: 'H2O', testo: 'Per l’acqua la fusione ha ΔH > 0 e ΔV < 0. Se usi il passaggio inverso, la solidificazione, la pendenza dP/dT…', opzioni: [['=', 'resta negativa: cambiano tutti e due i segni'], ['+', 'diventa positiva: cambia il segno di ΔH'], ['0', 'diventa zero: i due effetti si annullano']], giusta: '=', spiega: 'La linea nel diagramma è una sola. Solidificando ΔH < 0 e ΔV > 0: il rapporto resta negativo.' };
}
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, Mol = g.ChiMol, C = L.COL, S, G, geo = {}, cur = {}, SCURO = '#0b1020', FO = 'rgba(11,16,32,.82)', CG = C.s, CS = L.SERIE[1], CP = L.SERIE[0], TINTA = { solido: '190,215,255', liquido: '51,140,237', gas: '231,102,36', supercritico: '152,135,239' };
 var st = { e: 'mappa', s: SOST.H2O, T: 298.15, P: 1, tr: [], pas: [], va: null, liq: false, c: CALDO.H2O, Q: 0, meta: null, k: clap('H2O'), verso: 1, cop: false, f: {} };
 var B = L.banco(el, { intro: 'Sposta il punto sul diagramma e guarda le molecole <b>fondere, bollire, sublimare</b>. Poi segui il calore: ora fa salire la temperatura, ora serve solo a staccare le molecole.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });
 function dis(id) { return { H2O: 1, CO2: 1, CH4: 1, C6H6: 1 }[id]; }

 /* ----- molecole: N nel cilindro q.c, diametro q.u; ret = reticolo del solido ----- */
 function sim(id, ret, q) {
  var lx = (q.c.w - 4) / q.u, chi = [id, ret, q.u, q.c.w].join(), D = geo.D; if (!D || geo.chi !== chi) { D = geo.D = L.dinamica({ max: 100, reticolo: ret }); D.lati(lx, q.c.h / q.u); geo.N = D.pieni(q.l ? 64 : 36); geo.chi = chi; geo.ly = 0; }
  var c = conti(geo.N); if (!D.n) { var tot = c.S + c.L + c.G; if (c.C) { D.metti({ G: geo.N }); D.fasi(c); D.aggiusta(geo.N); } else D.metti(c); geo.ly = alta(D, q); D.lati(lx, geo.ly); if (tot && c.G) D.metti(c); } else D.fasi(c); return D;
 }
 function parti(N, f) { var c = { S: 0, L: 0, G: 0, C: 0 }, K = Object.keys(f), n = 0, m = K[0]; K.forEach(function (k) { c[k] = Math.round(f[k] * N); n += c[k]; if (f[k] > f[m]) m = k; }); c[m] += N - n; return c; }
 var SIG = { solido: 'S', liquido: 'L', gas: 'G', supercritico: 'C' };
 function conti(N) {
  var f = {}; if (st.e === 'calore') { var o = scalda(st.c, st.Q); return parti(N, o.fr); } if (st.e === 'clap') { var k = st.k, d = st.T - tFusione(k, st.P); if (Math.abs(d) < geo.tol) return parti(N, { S: 0.5, L: 0.5 }); f[d < 0 ? 'S' : 'L'] = 1; return parti(N, f); }
  var su = st.sosta ? null : sopra(st.s, st.T, st.P); if (su && !st.va) { SULLA[su].forEach(function (p) { f[SIG[p]] = 1 / SULLA[su].length; }); return parti(N, f); } f[SIG[st.sosta ? st.sosta.a : fase(st.s, st.T, st.P)]] = 1; return parti(N, f);
 }
 /* altezza del pistone (diametri): somma dei posti occupati dalle fasi; per il gas cresce con il logaritmo del volume molare vero */
 function alta(D, q) {
  var c = D.conti(), N = D.n || 1, HM = q.c.h / q.u, hS = D.alto(N) + 0.25, hL = N / 0.74 / D.lx + 0.5, T = st.e === 'calore' ? scalda(st.c, st.Q).T : st.T, P = st.e === 'mappa' ? st.P : 1, V = st.e === 'mappa' ? st.s.Vl : 0.03, r = Math.max(2.5, R * T / P / V), hG = hL + (HM - hL) * Math.pow(Math.min(1, Math.log10(r) / 7), 0.6); return L.limita((c.S * hS + c.L * hL + (c.G + c.C) * hG) / N, 2.2, HM);
 }
 function agita(D) {
  var f = st.e === 'mappa' ? st.T / st.s.Tt : st.e === 'calore' ? scalda(st.c, st.Q).T / st.c.tr[0].T1 : st.T / st.k.T; D.T.S = 0.03 + 0.11 * L.limita((f - 0.7) / 0.3, 0, 1.2); D.T.L = 0.4 + 0.16 * L.limita((f - 1) / 0.5, 0, 1); D.T.G = 0.9 * f; D.T.C = 0.8 * Math.min(1.4, f / 1.6);
 }
 /* superficie del liquido, lisciata */
 function pelo(D) { var P = [], i, k, a, n; for (i = 0; i <= 40; i++) P.push(D.acqua(D.lx * i / 40)); return P.map(function (v, i) { a = n = 0; for (k = Math.max(0, i - 5); k <= Math.min(40, i + 5); k++) { a += P[k]; n++; } return a / n; }); }
 function pallina(id, X, Y, an, u) { if (dis(id)) Mol.disegna(S, id, X, Y, an, u * 0.47 / Mol.info(id).r); else O.sfera(S.x, X, Y, u * 0.44, id === 'Ga' ? '#aabed7' : '#78c8aa'); }
 function vaso(id, ret, q, f) {
  var x = S.x, c = q.c, u = q.u, i, j; if (st.cop && !(f && f.mostra)) { O.cilindro(S, { x: c.x, y: c.y, w: c.w, h: c.h, f: 0.55, asta: q.l ? 26 : 18, tetto: 12 }); S.scrivi('?', c.x + c.w / 2, c.y + c.h * 0.74, { a: 'center', b: 'middle', d: 44, p: 700, c: C.mu }); return; }
  var D = sim(id, ret, q), z, n, X0 = c.x + 2, Y0 = c.y + c.h, P = [], col = 'rgba(80,150,240,.3)'; agita(D); geo.tetto = alta(D, q); z = O.cilindro(S, { x: c.x, y: c.y, w: c.w, h: c.h, f: D.ly * u / c.h, asta: q.l ? 26 : 18, tetto: 12 }); geo.z = z; n = D.conti();
  x.save(); if (n.C) { x.fillStyle = 'rgba(152,135,239,' + (0.1 + 0.22 * n.C / D.n).toFixed(2) + ')'; x.fillRect(X0, z.y0, c.w - 4, z.y1 - z.y0 - 1); } if (n.L) { x.fillStyle = col; x.beginPath(); x.moveTo(X0, Y0 - 1); pelo(D).forEach(function (v, i) { x.lineTo(X0 + D.lx * i / 40 * u, Math.max(z.y0, Y0 - v * u)); }); x.lineTo(X0 + c.w - 4, Y0 - 1); x.closePath(); x.fill(); } x.restore();
  D.ogni({ x0: X0, y0: Y0, u: u }, function (i, X, Y, an) { P[i] = [X, Y, an]; });
  if (id === 'H2O' && n.S) { x.save(); x.strokeStyle = 'rgba(160,205,255,.6)'; x.lineWidth = 1.3; x.setLineDash([3, 3]); x.beginPath(); for (i = 0; i < D.n; i++) if (D.f[i] === 0) for (j = i + 1; j < D.n; j++) if (D.f[j] === 0) { var dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1]; if (dx * dx + dy * dy < 1.5 * u * u) { x.moveTo(P[i][0], P[i][1]); x.lineTo(P[j][0], P[j][1]); } } x.stroke(); x.restore(); }
  P.forEach(function (p) { pallina(id, p[0], p[1], p[2], u); });
 }
 /* assi: X lineare, Y data */
 function assi(q, tx, X, ty, Y, nx, ny) {
  tx.forEach(function (t) { S.riga(X(t[0]), q.b, X(t[0]), q.b + q.h, 'rgba(159,180,255,.12)', 1); S.riga(X(t[0]), q.b + q.h, X(t[0]), q.b + q.h + 5, 'rgba(214,226,255,.6)', 1.2); S.scrivi(t[1], X(t[0]), q.b + q.h + 18, { a: 'center', d: 12, c: C.mu }); }); ty.forEach(function (t) { S.riga(q.a, Y(t[0]), q.a + q.w, Y(t[0]), 'rgba(159,180,255,.12)', 1); S.scrivi(t[1], q.a - 7, Y(t[0]), { a: 'right', b: 'middle', d: 12, c: C.mu }); });
  S.riga(q.a, q.b, q.a, q.b + q.h, 'rgba(214,226,255,.7)', 1.5); S.riga(q.a, q.b + q.h, q.a + q.w, q.b + q.h, 'rgba(214,226,255,.7)', 1.5); S.scrivi(ny, q.a - 7, q.b - 12, { a: 'right', d: 12.5, p: 600 }); S.scrivi(nx, q.a + q.w, q.b + q.h + (q.l ? 36 : 34), { a: 'right', d: 12.5, p: 600 });
 }
 function linee(P, X, Y, col, w, tr) { var x = S.x; x.save(); x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; if (tr) x.setLineDash(tr); x.beginPath(); P.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); }); x.stroke(); x.restore(); }
 function area(P, col) { var x = S.x; x.save(); x.fillStyle = col; x.beginPath(); P.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.closePath(); x.fill(); x.restore(); }
 function punto(X, Y, r, col) { var x = S.x; x.save(); x.fillStyle = col || CG; x.strokeStyle = SCURO; x.lineWidth = 2; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.stroke(); x.restore(); }
 function quadro() { var l = !S.stretta; return l ? { l: l, a: 380, b: 40, w: 416, h: 338, c: { x: 34, y: 52, w: 214, h: 286 }, u: 15 } : { l: l, a: 176, b: 34, w: 234, h: 238, c: { x: 10, y: 40, w: 104, h: 196 }, u: 11 }; }

 /* ----- figure ----- */
 function disegna(S) { S.fondo(); ({ mappa: figMappa, calore: figCalore, clap: figClap })[st.e](S); }
 function termo(q, f, T) { if (q.l) O.termometro(S, 292, 70, 250, f, st.cop ? '' : gradi(T)); }

 function figMappa(S) {
  var q = quadro(), l = q.l, A = st.s, cop = st.cop, f = fase(A, st.T, st.P), su = sopra(A, st.T, st.P), i; function X(T) { return q.a + (T - A.T0) / (A.T1 - A.T0) * q.w; } function Y(P) { return q.b + q.h * (1 - Math.log(P / A.P0) / Math.log(A.P1 / A.P0)); } geo.q = q; geo.X = X; geo.Y = Y;
  if (!geo.lin || geo.lin.id !== A.id) geo.lin = { id: A.id, sub: linea(A, 'sub'), vap: linea(A, 'vap'), fus: linea(A, 'fus') }; var N = geo.lin;
  vaso(A.id, A.ret, q); termo(q, (st.T - A.T0) / (A.T1 - A.T0), st.T); var cx = q.c.x + q.c.w / 2, yb = q.c.y + q.c.h; O.fornello(S, cx, yb + 4, q.c.w * 0.8, cop ? 0 : caldo(), S.t);
  if (!cop) { var nf = su && !st.va ? { triplo: 'tutte e tre le fasi', critico: 'punto critico', fus: 'solido e liquido', vap: 'liquido e vapore', sub: 'solido e vapore' }[su] : nomeFase(A, st.T, st.sosta ? st.sosta.a : f); S.scrivi(l ? nf : nf.replace('fluido ', ''), cx, yb + (l ? 66 : 64), { a: 'center', d: l ? 16 : 14, p: 700, c: CG }); if (l) S.scrivi(gradi(st.T) + ', ' + atm(st.P), cx, yb + 84, { a: 'center', d: 13, c: C.mu }); }
  // zone
  function p(L0) { return L0.map(function (u) { return [X(u[0]), Y(u[1])]; }); } var top = q.b, bot = q.b + q.h, dx = q.a + q.w, tc = [X(A.Tc), Y(A.Pc)];
  if (!cop) {
   var S0 = [[X(A.T0), bot]].concat(p(N.sub), p(N.fus), [[X(A.T0), top]]), T0 = X(N.fus[80][0]); S.x.save(); S.x.beginPath(); S.x.rect(q.a, q.b, q.w, q.h); S.x.clip(); area(S0, 'rgba(' + TINTA.solido + ',.2)'); area(p(N.fus).concat([[tc[0], top], tc], p(N.vap).reverse()), 'rgba(' + TINTA.liquido + ',.34)'); area([tc, [tc[0], top], [dx, top], [dx, tc[1]]], 'rgba(' + TINTA.supercritico + ',.32)'); area(p(N.sub).concat(p(N.vap), [[dx, tc[1]], [dx, bot]]), 'rgba(' + TINTA.gas + ',.15)'); S.x.restore(); geo.T0 = T0;
  }
  var dec10 = [], tx = [], k; for (k = Math.round(Math.log10(A.P0)); k <= Math.log10(A.P1) + 1e-9; k++) dec10.push([Math.pow(10, k), corto(Math.pow(10, k), 4)]); for (k = Math.ceil((A.T0 - K0) / 10) * 10; k + K0 <= A.T1; k += 10) if (k % (A.id === 'H2O' ? 100 : 50) === 0) tx.push([k + K0, dec(k, 0)]); assi(q, tx, X, dec10, Y, 'T (°C)', l ? 'P (atm)' : 'atm');
  S.riga(q.a, Y(1), dx, Y(1), 'rgba(255,255,255,.55)', 1.4, [5, 5]); S.riga(tc[0], tc[1], tc[0], top, 'rgba(200,190,255,.7)', 1.4, [3, 4]); S.riga(tc[0], tc[1], dx, tc[1], 'rgba(200,190,255,.7)', 1.4, [3, 4]);
  ['sub', 'vap', 'fus'].forEach(function (k) { linee(N[k], X, Y, '#eaf0ff', l ? 2.8 : 2.4); }); if (st.tr.length > 1) linee(st.tr, X, Y, 'rgba(60,207,142,.95)', 3);
  punto(X(A.Tt), Y(A.Pt), l ? 5 : 4.5, '#fff'); punto(tc[0], tc[1], l ? 5 : 4.5, '#fff');
  if (!cop) {
   var n = { d: l ? 14 : 13, p: 700, c: '#eef3ff', f: l ? undefined : FO }, acq = A.id === 'H2O', t2 = { d: 12, c: '#dbe4ff', f: FO };
   if (acq) { S.scrivi('solido', X(A.T0) + (l ? 20 : 3), Y(30), n); S.scrivi('liquido', X(l ? 415 : 322), Y(l ? 45 : 40), n); S.scrivi('vapore', X(l ? 480 : 440), Y(l ? 0.05 : 0.03), n); if (l) { S.scrivi('gas', X(690), Y(8), { d: 14, p: 700, a: 'center', c: '#eef3ff' }); S.scrivi('fluido', X(700), Y(900), { d: 12.5, p: 700, a: 'center', c: '#eef3ff' }); S.scrivi('supercritico', X(700), Y(400), { d: 12.5, p: 700, a: 'center', c: '#eef3ff' }); } else S.scrivi('supercritico', dx - 2, Y(900), { d: 12, p: 700, a: 'right', c: '#eef3ff', f: FO }); }
   else { S.scrivi('solido', X(172), Y(12), n); S.scrivi('liquido', X(l ? 246 : 234), Y(l ? 150 : 200), n); S.scrivi('vapore', X(l ? 262 : 250), Y(l ? 4 : 1.6), n); S.scrivi('gas', X(l ? 334 : 334), Y(12), { d: n.d, p: 700, a: 'center', c: '#eef3ff', f: n.f }); if (l) S.scrivi('fluido', X(334), Y(420), { d: 13, p: 700, a: 'center', c: '#eef3ff' }); S.scrivi('supercritico', l ? X(334) : dx - 2, Y(l ? 280 : 420), { d: l ? 13 : 12, p: 700, a: l ? 'center' : 'right', c: '#eef3ff', f: l ? undefined : FO }); }
   S.scrivi(l ? 'punto triplo' : 'triplo', X(A.Tt) + 9, Y(A.Pt) + (l ? 17 : 16), t2); S.scrivi(l ? 'punto critico' : 'critico', tc[0] + (l ? -10 : 7), tc[1] + (l ? -9 : 17), { d: 12, c: '#dbe4ff', f: FO, a: l ? 'right' : 'left' });
   if (l) [1 < A.Pt ? [tSub(A, 1), 0] : [tFus(A, 1), 1], 1 < A.Pt ? null : [tVap(A, 1), 2]].forEach(function (t) { if (!t) return; punto(X(t[0]), Y(1), 4, '#3ccf8e'); S.scrivi(gradi(t[0], t[1] ? 0 : 1), X(t[0]) + 7, Y(1) + 16, { d: 12, c: '#c9f7e0', f: FO }); });
   if (st.msg) S.scrivi(st.msg.nome + (l ? ' a ' + gradi(st.msg.T) + ' e ' + atm(st.msg.P) : '') + (st.msg.segno > 0 ? ': assorbe calore' : ': cede calore'), dx, q.b - 14, { a: 'right', d: 13, p: 700, c: st.msg.segno > 0 ? '#ffb088' : '#9fd0ff' });
  }
  var x1 = X(st.T), y1 = Y(st.P); if (st.B) { var x2 = X(st.B[0]), y2 = Y(st.B[1]); S.freccia(x1, y1, x2, y2, CG, 2.2); punto(x2, y2, 6, '#fff'); S.scrivi('A', x1 + (x2 < x1 ? 12 : -12), y1 + (y2 > y1 ? -10 : 20), { a: 'center', d: 14, p: 700, c: CG, o: SCURO }); S.scrivi('B', x2 + (x2 > x1 ? 12 : -12), y2 + (y2 >= y1 ? 20 : -10), { a: 'center', d: 14, p: 700, o: SCURO }); }
  punto(x1, y1, l ? 8 : 7); geo.p = [x1, y1]; if (!st.B && !(cop && st.nudo)) { var t = gradi(st.T) + ', ' + atm(st.P), w = S.largo(t, { d: 13, p: 700 }), des = x1 + 14 + w < dx; S.scrivi(t, x1 + (des ? 13 : -13), y1 + (y1 < q.b + 22 ? 20 : -10), { a: des ? 'left' : 'right', d: 13, p: 700, c: CG, f: FO }); }
 }
 /* fiamma > 0, ghiaccio < 0: segue il verso del calore */
 function caldo() { if (st.sosta) return st.sosta.segno; if (st.e === 'calore') return st.meta === null ? 0 : st.meta > st.Q ? 1 : -1; if (!st.va) return 0; var t = st.va[0]; return Math.abs(t.T - st.T) < 0.01 ? 0 : t.T > st.T ? 0.8 : -0.8; }

 function figCalore(S) {
  var q = quadro(), l = q.l, A = st.c, cop = st.cop, o = scalda(A, st.Q), T0 = A.tr[0].T0, T1 = A.tr[A.tr.length - 1].T1; q.h = l ? 236 : 172; vaso(A.id, A.ret, q, { mostra: !st.nudo }); var cx = q.c.x + q.c.w / 2, yb = q.c.y + q.c.h; termo(q, (o.T - T0) / (T1 - T0), o.T); O.fornello(S, cx, yb + 4, q.c.w * 0.8, caldo(), S.t);
  function X(Q) { return q.a + Q / A.Q * q.w; } function Y(T) { return q.b + q.h * (1 - (T - (T0 - (T1 - T0) * 0.17)) / ((T1 - T0) * 1.25)); } geo.q = q; geo.X = X; geo.Y = Y;
  if (cop) { S.scrivi('1 mol di ' + A.f, cx, yb + (l ? 66 : 64), { a: 'center', d: 14, p: 700 }); S.scrivi('?', q.a + q.w / 2, q.b + q.h / 2 + 20, { a: 'center', b: 'middle', d: 48, p: 700, c: C.mu }); return; }
  var F = o.fr, M = ['S', 'L', 'G'].filter(function (k) { return F[k] > 0.004; }), nm = { S: 'solido', L: 'liquido', G: 'vapore' }; S.scrivi(M.map(function (k) { return (M.length > 1 ? dec(F[k] * 100, 0) + '% ' : '') + nm[k]; }).join(l ? ' e ' : ', '), l ? cx : 8, yb + (l ? 66 : 64), { a: l ? 'center' : 'left', d: l ? 15 : 14, p: 700, c: CG }); S.scrivi(o.t.L ? 'T ferma: il calore stacca le molecole' : 'il calore le fa agitare di più', l ? cx : 8, yb + (l ? 85 : 84), { a: l ? 'center' : 'left', d: 13, c: C.mu });
  // curva
  var tx = [], ty = [], p = L.passoComodo(A.Q, l ? 6 : 4), k, d = L.passoComodo(T1 - T0, 5); for (k = 0; k * p <= A.Q + 1e-9; k++) tx.push([k * p, corto(k * p)]); for (k = Math.ceil((T0 - K0) / d); k * d + K0 <= T1 + 1e-9; k++) ty.push([k * d + K0, dec(k * d, 0)]); assi(q, tx, X, ty, Y, l ? 'calore dato a 1 mol (kJ)' : 'calore (kJ)', l ? 'T (°C)' : '°C'); linee(curva(A), X, Y, 'rgba(234,240,255,.55)', 2.4, [6, 5]); var fatta = curva(A).filter(function (v) { return v[0] < st.Q; }); fatta.push([st.Q, o.T]); linee(fatta, X, Y, '#eaf0ff', 3.4);
  A.tr.forEach(function (t) { if (!t.L) return; var xm = X((t.q0 + t.q1) / 2), larga = X(t.q1) - X(t.q0), y = Y(t.T), nome = t.nome, wl = S.largo(nome, { d: 13, p: 700 }); if (larga > wl) S.scrivi(nome + (l && larga > wl + 60 ? ' a ' + gradi(t.T, t.T < 200 ? 1 : 0) : ''), xm, y - 11, { a: 'center', d: 13, p: 700, c: '#9fd0ff', f: FO }); else if (Math.abs(X(st.Q) - xm) > larga / 2 + 4 && (X(st.Q) < xm || X(st.Q) - xm > 130 || Y(o.T) < y - 40)) S.scrivi(nome, X(t.q1) + (l ? 12 : 10), y + (l ? 5 : 16), { d: 13, p: 700, c: '#9fd0ff', f: FO }); });
  // righello del calore, allineato alla curva
  var yr = q.b + q.h + (l ? 54 : 48), hr = l ? 20 : 15, x = S.x; A.tr.forEach(function (t) { var a = X(t.q0), b = X(t.q1), c = X(Math.min(t.q1, Math.max(t.q0, st.Q))), col = t.L ? CP : CS; x.save(); x.globalAlpha = 0.28; x.fillStyle = col; x.fillRect(a + 1, yr, b - a - 2, hr); x.globalAlpha = 1; if (c > a + 1) x.fillRect(a + 1, yr, Math.min(c, b - 1) - a - 1, hr); x.restore(); if (t.L && b - a > 70) S.scrivi(corto(t.L) + ' kJ', (a + b) / 2, yr + hr / 2 + 0.5, { a: 'center', b: 'middle', d: 12.5, p: 700, c: '#fff', o: SCURO }); });
  var yl = yr + hr + (l ? 22 : 20), w2 = l ? 212 : 0; [[CS, l ? 'per scaldare: ' : 'scaldare ', o.scalda], [CP, l ? 'per staccare le molecole: ' : 'staccare ', o.stacca]].forEach(function (t, i) { var a = q.a + i * (l ? 178 : 120); x.save(); x.fillStyle = t[0]; x.fillRect(a, yl - 10, 12, 12); x.restore(); S.scrivi(t[1] + (l ? num(t[2]) : corto(t[2], 1)) + ' kJ', a + 17, yl, { d: l ? 13 : 12.5, p: 600 }); });
  var X1 = X(st.Q), Y1 = Y(o.T); S.riga(X1, Y1, X1, yr + hr, 'rgba(255,211,90,.6)', 1.3, [4, 4]); punto(X1, Y1, l ? 8 : 7); geo.p = [X1, Y1]; var tt = (o.t.L ? o.t.nome : num(st.Q) + ' kJ') + ', ' + gradi(o.T), wt = S.largo(tt, { d: 13, p: 700 }), de = X1 + 14 + wt < q.a + q.w; S.scrivi(tt, X1 + (de ? 13 : -13), Y1 + (de ? 21 : -12), { a: de ? 'left' : 'right', d: 13, p: 700, c: CG, f: FO });
 }

 function figClap(S) {
  var q = quadro(), l = q.l, k = st.k, cop = st.cop, W = finestra(k), dV = k.Vl - k.Vs, p = pendenza(k.dH, k.T, dV), i, x = S.x, tf = tFusione(k, st.P); if (l) { q.h = 236; q.c = { x: 34, y: 96, w: 214, h: 244 }; } else { q.h = 150; q.c = { x: 10, y: 62, w: 104, h: 122 }; } geo.tol = (W.T1 - W.T0) / 300;
  vaso(k.id, dV > 0 ? 'triangolo' : 'favo', q); var cx = q.c.x + q.c.w / 2, yb = q.c.y + q.c.h, zy = geo.z && !cop ? geo.z.py : q.c.y;
  if (!cop) { var n = l ? 5 : 3, lu = 8 + 26 * st.P / W.PM; if (st.P > 5) for (i = 0; i < n; i++) { var xa = q.c.x + q.c.w * (i + 0.5) / n; if (Math.abs(xa - cx) < 36) xa = cx + (xa < cx ? -46 : xa > cx ? 46 : 0); if (Math.abs(xa - cx) < 40 && xa !== cx) continue; if (xa === cx) continue; S.freccia(xa, geo.z.y0 - 20 - lu, xa, geo.z.y0 - 18, '#ff8f7a', 3); } S.scrivi(atm(st.P), l ? cx : q.c.x, l ? 30 : 22, { a: l ? 'center' : 'left', d: l ? 16 : 14, p: 700, c: '#ffb4a6' }); }
  var d = st.T - tf, s = Math.abs(d) < geo.tol ? 'solido e liquido' : d < 0 ? 'solido' : 'liquido'; if (!cop) { S.scrivi((k.id === 'mia' ? 'sostanza inventata' : k.nome) + (l ? ': ' + s : ''), l ? cx : 10, yb + (l ? 26 : 20), { a: l ? 'center' : 'left', d: l ? 15 : 13, p: 700, c: l ? CG : C.tx }); if (!l) S.scrivi(s, 10, yb + 37, { d: 13, p: 700, c: CG }); }
  function X(T) { return q.a + (T - W.T0) / (W.T1 - W.T0) * q.w; } function Y(P) { return q.b + q.h * (1 - P / W.PM); } geo.q = q; geo.X = X; geo.Y = Y; geo.W = W;
  if (cop) { S.scrivi('?', q.a + q.w / 2, q.b + q.h / 2, { a: 'center', b: 'middle', d: 48, p: 700, c: C.mu }); return; }
  var tx = [], ty = [], pt = L.passoComodo(W.T1 - W.T0, l ? 7 : 4), nd = pt < 1 ? 1 : 0, v; for (v = Math.ceil((W.T0 - K0) / pt); v * pt + K0 <= W.T1; v++) tx.push([v * pt + K0, dec(v * pt, nd)]); for (v = 0; v <= 1000; v += l ? 200 : 250) ty.push([v, String(v)]);
  var a = [X(tFusione(k, 0)), q.b + q.h], b = [X(tFusione(k, W.PM)), q.b]; area([[q.a, q.b + q.h], a, b, [q.a, q.b]], 'rgba(' + TINTA.solido + ',.2)'); area([a, [q.a + q.w, q.b + q.h], [q.a + q.w, q.b], b], 'rgba(' + TINTA.liquido + ',.34)'); assi(q, tx, X, ty, Y, 'T (°C)', l ? 'P (atm)' : 'atm'); S.riga(a[0], a[1], b[0], b[1], '#eaf0ff', 3);
  S.scrivi('solido', q.a + 10, q.b + q.h * 0.5, { d: 14, p: 700, c: '#eef3ff' }); S.scrivi('liquido', q.a + q.w - 10, q.b + q.h * 0.5, { a: 'right', d: 14, p: 700, c: '#eef3ff' });
  // gradino: ΔT e ΔP
  if (Math.abs(dV) > 0.05) { var dT = L.passoComodo(W.PM * 0.34 / Math.abs(p), 1), dP = dT * Math.abs(p), P0 = W.PM * 0.42, xa1 = X(tFusione(k, P0)), xb1 = X(tFusione(k, P0 + dP)), ya1 = Y(P0), yb1 = Y(P0 + dP); S.riga(xa1, ya1, xb1, ya1, '#3ccf8e', 2.4); S.riga(xb1, ya1, xb1, yb1, '#3ccf8e', 2.4); if (l) { S.scrivi(corto(dT) + ' °C', (xa1 + xb1) / 2, ya1 + 17, { a: 'center', d: 13, p: 700, c: '#c9f7e0', f: FO }); S.scrivi(num(dP) + ' atm', xb1 + (p > 0 ? 9 : -9), (ya1 + yb1) / 2, { a: p > 0 ? 'left' : 'right', b: 'middle', d: 13, p: 700, c: '#c9f7e0', f: FO }); } }
  // volumi e segni
  var y0 = q.b + q.h + (l ? 50 : 46), xv = l ? q.a : 10, ww = l ? q.w - 190 : 190, mx = Math.max(k.Vs, k.Vl), xb = l ? xv + 58 : 66; [['solido', k.Vs, TINTA.solido], ['liquido', k.Vl, TINTA.liquido]].forEach(function (t, i) { var y = y0 + i * (l ? 24 : 22), w = t[1] / mx * (ww - 0); S.scrivi(t[0], xb - 8, y + 8, { a: 'right', b: 'middle', d: 13 }); x.save(); x.fillStyle = 'rgba(' + t[2] + ',.85)'; S.tondo(xb, y, w, 16, 4); x.fill(); x.restore(); S.scrivi(num(t[1]) + ' cm³/mol', xb + ww + 10, y + 8, { b: 'middle', d: 13, p: 600 }); });
  var vv = st.verso, sH = vv > 0 ? '> 0' : '< 0', sV = dV * vv > 0 ? '> 0' : '< 0'; S.scrivi((vv > 0 ? 'fusione' : l ? 'solidificazione' : 'solidif.') + ': ΔH ' + sH + ', ΔV ' + (Math.abs(dV) < 0.05 ? '= 0' : sV) + (l ? ', pendenza ' : ': ') + (Math.abs(dV) < 0.05 ? 'verticale' : (p > 0 ? '+' : '−') + num(Math.abs(p)) + ' atm/K'), l ? q.a + q.w : 10, y0 + (l ? 66 : 62), { a: l ? 'right' : 'left', d: l ? 14 : 13, p: 700, c: CG });
  var X1 = X(st.T), Y1 = Y(st.P); punto(X1, Y1, l ? 8 : 7); geo.p = [X1, Y1]; var tt = gradi(st.T, nd || 1) + ', ' + atm(st.P), wt = S.largo(tt, { d: 13, p: 700 }), de = X1 + 14 + wt < q.a + q.w; S.scrivi(tt, X1 + (de ? 13 : -13), Y1 + (Y1 < q.b + 22 ? 20 : -10), { a: de ? 'left' : 'right', d: 13, p: 700, c: CG, f: FO });
 }

 S = L.scena({ nome: 'Passaggi di stato', file: 'passaggi-di-stato', larga: [820, 440], stretta: [420, 344], animata: true, riserva: 78, disegna: disegna,
  descrivi: function () {
   if (st.cop) return 'Risultato coperto: rispondi alla domanda.'; if (st.e === 'calore') { var o = scalda(st.c, st.Q); return 'Una mole di ' + st.c.nome + ' dopo ' + num(st.Q) + ' kilojoule: ' + gradi(o.T) + ', ' + ['S', 'L', 'G'].filter(function (k) { return o.fr[k] > 0.004; }).map(function (k) { return dec(o.fr[k] * 100, 0) + ' per cento ' + { S: 'solido', L: 'liquido', G: 'vapore' }[k]; }).join(', ') + '.'; }
   if (st.e === 'clap') return st.k.nome + ' a ' + gradi(st.T, 1) + ' e ' + atm(st.P) + ': ' + statoClap(st.k, st.T, st.P) + '. A questa pressione fonde a ' + gradi(tFusione(st.k, st.P), 1) + '.';
   var su = sopra(st.s, st.T, st.P); return st.s.f + ' a ' + gradi(st.T) + ' e ' + atm(st.P) + ': ' + (su === 'critico' ? 'punto critico' : su ? 'sul confine, stanno insieme ' + SULLA[su].join(', ') : nomeFase(st.s, st.T, fase(st.s, st.T, st.P))) + '.' + (st.msg ? ' Ultimo passaggio: ' + st.msg.nome + '.' : '');
  },
  maniglie: function () {
   if (st.cop || !geo.p) return []; var f = st.f, q = geo.q;
   if (st.e === 'mappa') return [{ id: 'p', nome: 'Punto del diagramma', x: geo.p[0], y: geo.p[1], r: 24, segno: 0, cursore: 'move', muovi: function (X, Y) { var A = st.s, T = A.T0 + (X - q.a) / q.w * (A.T1 - A.T0), P = A.P0 * Math.pow(A.P1 / A.P0, 1 - (Y - q.b) / q.h); if (!f.T && !f.P && Math.abs(X - geo.X(A.Tt)) < 6 && Math.abs(Y - geo.Y(A.Pt)) < 6) { T = A.Tt; P = A.Pt; } st.va = st.sosta = null; mettiTP(f.T ? st.T : T, f.P ? st.P : P); }, passo: function (dx, dy, big) { st.va = st.sosta = null; mettiTP(f.T ? st.T : st.T + dx * (big ? 10 : 1), f.P ? st.P : st.P * Math.pow(10, -dy * (big ? 0.25 : 0.03))); }, valore: function () { return st.e === 'mappa' ? gradi(st.T) + ', ' + atm(st.P) + ', ' + nomeFase(st.s, st.T, fase(st.s, st.T, st.P)) : ''; } }];
   if (st.e === 'calore') return [{ id: 'q', nome: 'Calore dato', x: geo.p[0], y: geo.p[1], r: 24, segno: 0, verso: 'x', cursore: 'ew-resize', muovi: function (X) { st.meta = null; mettiQ((X - q.a) / q.w * st.c.Q); }, passo: function (dx, dy, big) { st.meta = null; mettiQ(st.Q + (dx - dy) * st.c.Q * (big ? 0.05 : 0.005)); }, valore: function () { return st.e === 'calore' ? num(st.Q) + ' kJ, ' + gradi(scalda(st.c, st.Q).T) : ''; } }];
   return [{ id: 'c', nome: 'Punto del diagramma', x: geo.p[0], y: geo.p[1], r: 24, segno: 0, cursore: 'move', muovi: function (X, Y) { var W = geo.W; st.preme = null; mettiC(f.T ? st.T : W.T0 + (X - q.a) / q.w * (W.T1 - W.T0), W.PM * (1 - (Y - q.b) / q.h)); }, passo: function (dx, dy, big) { var W = geo.W; st.preme = null; mettiC(f.T ? st.T : st.T + dx * (W.T1 - W.T0) * (big ? 0.05 : 0.008), st.P - dy * (big ? 50 : 5)); }, valore: function () { return st.e === 'clap' ? gradi(st.T, 1) + ', ' + atm(st.P) + ', ' + statoClap(st.k, st.T, st.P) : ''; } }];
  },
  daCapo: function () { if (B.modoOra !== 'esplora') { B.modo(B.modoOra); return; } vai(st.e, st.e === 'mappa' ? { s: st.s.id } : { s: st.e === 'calore' ? st.c.id : st.k.id }); },
  passo: function (dt) {
   if (st.va) cammina(dt); if (st.meta !== null && st.e === 'calore') { var v = st.c.Q / 10 * dt * (st.svelto || 1), d = st.meta - st.Q; if (Math.abs(d) <= v) { mettiQ(st.meta, true); st.meta = null; fine(); } else mettiQ(st.Q + (d > 0 ? v : -v), true); }
   if (st.preme && st.e === 'clap') { var w = 260 * dt, e = st.preme.P - st.P; if (Math.abs(e) <= w) { mettiC(st.T, st.preme.P, true); st.preme = null; fine(); } else mettiC(st.T, st.P + (e > 0 ? w : -w), true); }
   if ((st.meta !== null || st.preme) && st.e !== 'mappa') { geo.gt = (geo.gt || 0) + dt; if (geo.gt > 0.3) { geo.gt = 0; grafico(); } }
   var D = geo.D; if (!D || !D.n || st.cop && (st.e !== 'calore' || st.nudo)) return; var t = geo.tetto || geo.ly, a = geo.ly || t; geo.ly = a + L.limita(t - a, -dt * 9, dt * 9); D.lati(D.lx, geo.ly); D.ritmo = st.svelto > 1 ? 60 : 26; D.passo(Math.min(dt, 0.03));
  } });
 B.sx.appendChild(S.el);
 var R1 = L.letture('abcde'.split('').map(function (k) { return { id: k, nome: k }; })); B.sx.appendChild(R1.el);
 function letture() {
  var c = st.cop, V;
  if (st.e === 'mappa') { var A = st.s, su = sopra(A, st.T, st.P); V = [['Temperatura', dec(st.T - K0, 0), '°C'], ['Pressione', atm(st.P).replace(' atm', ''), 'atm'], ['Stato', c ? null : su && !st.va ? (su === 'critico' ? 'punto critico' : 'sul confine') : nomeFase(A, st.T, fase(A, st.T, st.P)), '']]; if (st.P < A.Pt) V.push(['A ' + atm(st.P) + ' sublima a', c ? null : dec(tSub(A, st.P) - K0, 0), '°C']); else { V.push(['A ' + atm(st.P) + ' fonde a', c ? null : dec(tFus(A, st.P) - K0, 0), '°C']); if (st.P < A.Pc) V.push(['A ' + atm(st.P) + ' bolle a', c ? null : dec(tVap(A, st.P) - K0, 0), '°C']); } }
  if (st.e === 'calore') { var o = scalda(st.c, st.Q); V = [['Calore dato', num(st.Q), 'kJ'], ['Temperatura', c ? null : dec(o.T - K0, 0), '°C'], ['Per scaldare', c ? null : num(o.scalda), 'kJ'], ['Per staccare', c ? null : num(o.stacca), 'kJ']]; }
  if (st.e === 'clap') { var k = st.k, dV = (k.Vl - k.Vs) * st.verso, p = pendenza(k.dH, k.T, k.Vl - k.Vs), z = Math.abs(dV) < 0.05; V = [['ΔH ' + (st.verso > 0 ? 'fusione' : 'solidif.'), c ? null : L.conSegno(k.dH * st.verso), 'kJ/mol'], ['ΔV', c ? null : L.conSegno(dV), 'cm³/mol'], ['Pendenza dP/dT', c ? null : z ? 'verticale' : (p > 0 ? '+' : '−') + num(Math.abs(p)), z ? '' : 'atm/K'], ['Fonde a ' + dec(st.P, 0) + ' atm a', c ? null : dec(tFusione(k, st.P) - K0, 1), '°C']]; }
  'abcde'.split('').forEach(function (k, i) { if (!V[i]) { R1.mostra(k, false); return; } R1.mostra(k, true); R1.nome(k, V[i][0]); R1.metti(k, V[i][1], '', V[i][2]); });
 }

 /* ----- grafico ----- */
 G = L.grafico({ nome: 'grafico dei passaggi di stato', alto: 220, x: { nome: 'x', min: 0, max: 1 }, y: { nome: 'y' }, serie: [] });
 var pannG = L.gruppo(null, [G.el]), metodoEl = h('div'), passEl = h('div'), pannP = L.gruppo('Passaggi di stato incontrati', [passEl]);
 function grafico() {
  var cop = st.cop; pannG.style.display = st.e === 'mappa' ? 'none' : ''; pannP.style.display = st.e === 'mappa' ? '' : 'none';
  if (st.e === 'calore') { var o = scalda(st.c, st.Q); G.metti({ x: { nome: 'calore dato a 1 mol', unita: 'kJ', min: 0, max: 60 }, y: { nome: 'T', unita: '°C', min: -220, max: 160 }, serie: cop ? [] : ['H2O', 'CH4', 'CO2'].map(function (id, i) { var A = CALDO[id]; return { id: id, nome: A.f, breve: A.f, colore: L.SERIE[i], punti: curva(A).map(function (p) { return [p[0], p[1] - K0]; }), largo: id === st.c.id ? 3.4 : undefined, fioca: id !== st.c.id }; }), punti: cop ? [] : [{ x: st.Q, y: o.T - K0 }] }); }
  if (st.e === 'clap') { var W = CLAP.filter(function (c) { return c.id !== 'mia'; }).concat(st.k.id === 'mia' ? [st.k] : []); G.metti({ x: { nome: 'P', unita: 'atm', min: 0, max: 1000 }, y: { nome: 'spostamento di T fusione', unita: '°C' }, serie: cop ? [] : W.map(function (c, i) { return { id: c.id, nome: c.nome, breve: c.f === '?' ? 'tua' : c.f, colore: L.SERIE[i], punti: [[1, 0], [1000, tFusione(c, 1000) - c.T]], largo: c.id === st.k.id ? 3.4 : undefined, fioca: c.id !== st.k.id }; }), segni: [{ y: 0, nome: '' }], punti: cop ? [] : [{ x: st.P, y: tFusione(st.k, st.P) - st.k.T }] }); }
  if (st.e === 'mappa') { if (st.pas.length) L.passi(passEl, st.pas.map(function (r) { return r.nome.charAt(0).toUpperCase() + r.nome.slice(1) + ' (' + r.da + ' → ' + r.a + ') a ' + gradi(r.T) + ' e ' + atm(r.P) + ': ' + (r.segno > 0 ? 'assorbe calore, ΔH > 0.' : 'cede calore, ΔH < 0.'); })); else passEl.innerHTML = '<p class="lb-nt">Nessuno, per ora. Trascina il punto oltre una linea.</p>'; }
  if (B.modoOra === 'esplora') L.passi(metodoEl, st.e === 'mappa' ? metodoMappa(st.s, st.T, st.P) : st.e === 'calore' ? metodoCalore(st.c) : Math.abs(st.k.Vl - st.k.Vs) < 0.05 ? ['ΔV = 0: il denominatore si annulla e la linea è verticale. Premere non sposta la temperatura di fusione.'] : metodoClap(st.k, st.verso));
 }
 function fine() { grafico(); letture(); S.ridisegna(); }
 function aggiorna() { letture(); grafico(); S.ridisegna(); }

 /* ----- mappa: spostarsi ----- */
 function segna(r) { if (!r.segno) return; st.pas.push(r); if (st.pas.length > 6) st.pas.shift(); st.msg = r; if (r.a === 'liquido') st.liq = true; }
 function mettiTP(T, P, muta) {
  var A = st.s; T = L.limita(T, A.T0, A.T1); P = L.limita(P, A.P0, A.P1); if (!muta) percorso(A, [st.T, st.P], [T, P], 80).forEach(segna); st.T = T; st.P = P; st.compito = null; if (fase(A, T, P) === 'liquido') st.liq = true; var u = st.tr[st.tr.length - 1]; if (!u || Math.abs(geo.X ? geo.X(u[0]) - geo.X(T) : 9) + Math.abs(geo.Y ? geo.Y(u[1]) - geo.Y(P) : 9) > 2) { st.tr.push([T, P]); if (st.tr.length > 900) st.tr.shift(); }
  if (cur.T) cur.T.metti(T - K0); if (cur.P) cur.P.metti(P); if (muta) { letture(); return; } aggiorna(); S.tocca();
 }
 /* strada dritta a tappe: si ferma su ogni linea finché tutte le molecole sono passate */
 function percorri(T, P, dopo) {
  var A = st.s, da = [st.T, st.P], a, V = []; [[T, P]].concat(dopo || []).forEach(function (m) { a = [L.limita(m[0], A.T0, A.T1), L.limita(m[1], A.P0, A.P1)]; percorso(A, da, a).forEach(function (r) { V.push({ T: r.T, P: r.P, r: r }); }); V.push({ T: a[0], P: a[1] }); da = a; }); st.sosta = null; st.compito = null;
  if (L.quieto()) { V.forEach(function (t) { mettiTP(t.T, t.P, true); st.tr.push([t.T, t.P]); if (t.r) segna(t.r); }); st.va = null; fine(); return; } st.va = V; S.fermata = false; S.tocca();
 }
 function cammina(dt) {
  var A = st.s, t = st.va[0]; if (st.sosta) { st.attesa += dt; if (geo.D && geo.D.arrivato() && st.attesa > 0.5 || st.attesa > 6) { st.sosta = null; st.va.shift(); } else return; t = st.va[0]; if (!t) { st.va = null; fine(); return; } }
  dt *= st.svelto || 1; var dT = t.T - st.T, dl = Math.log(t.P / st.P), k = Math.min(1, dt * (A.T1 - A.T0) / 9 / Math.max(1e-9, Math.abs(dT)), dt * Math.log(A.P1 / A.P0) / 8 / Math.max(1e-9, Math.abs(dl))); if (!isFinite(k)) k = 1;
  if (k < 1) { mettiTP(st.T + dT * k, st.P * Math.exp(dl * k), true); return; } mettiTP(t.T, t.P, true); if (t.r && t.r.segno) { segna(t.r); st.sosta = t.r; st.attesa = 0; grafico(); return; } st.va.shift(); if (!st.va.length) { st.va = null; fine(); }
 }
 function mettiQ(Q, muta) { st.Q = L.limita(Q, 0, st.c.Q); if (cur.Q) cur.Q.metti(st.Q); if (muta) { letture(); S.ridisegna(); return; } aggiorna(); S.tocca(); }
 function versoQ(Q) { if (L.quieto()) { mettiQ(Q); return; } st.meta = L.limita(Q, 0, st.c.Q); S.fermata = false; S.tocca(); }
 function mettiC(T, P, muta) { var W = finestra(st.k); st.T = L.limita(T, W.T0, W.T1); st.P = L.limita(P, 0, W.PM); if (cur.T) cur.T.metti(st.T - K0); if (cur.P) cur.P.metti(st.P); if (muta) { letture(); return; } aggiorna(); S.tocca(); }
 function premi(P) { if (L.quieto()) { mettiC(st.T, P); return; } st.preme = { P: P }; S.fermata = false; S.tocca(); }

 /* ----- comandi ----- */
 var boxC = h('div', { style: 'display:contents' }), pE = L.scelta({ nome: 'Esperimento', riga: true, opzioni: [['mappa', 'Diagramma'], ['calore', 'Riscaldamento'], ['clap', 'Clapeyron']], val: 'mappa', onch: function (e) { st.compito = null; vai(e, {}); } });
 function vai(e, q) {
  st.e = e; pE.metti(e); geo = {}; st.va = st.sosta = st.meta = st.preme = st.msg = st.B = null; st.svelto = 1; st.tr = []; st.pas = []; st.liq = false; st.nudo = q.nudo;
  if (e === 'mappa') { st.s = SOST[q.s || 'H2O']; st.T = q.T || 298.15; st.P = q.P || 1; st.tr = [[st.T, st.P]]; st.liq = fase(st.s, st.T, st.P) === 'liquido'; }
  if (e === 'calore') { st.c = CALDO[q.s || 'H2O']; st.Q = q.Q || 0; }
  if (e === 'clap') { var k = clap(q.s || 'H2O'); st.k = {}; Object.keys(k).forEach(function (u) { st.k[u] = k[u]; }); if (q.c) Object.keys(q.c).forEach(function (u) { st.k[u] = q.c[u]; }); st.verso = q.verso || 1; var W = finestra(st.k), d = (W.T1 - W.T0) * 0.2; st.P = q.P || 1; st.T = q.T || (st.k.Vl > st.k.Vs ? st.k.T + d : st.k.T - d); st.T = L.limita(st.T, W.T0, W.T1); }
  comandi(); aggiorna();
 }
 function apri(v) { var c = COMPITI.filter(function (q) { return q.id === v; })[0]; if (!c) return; st.compito = null; vai(c.e, c); st.compito = c; comandi(); S.tocca(); }
 function comandi() {
  boxC.innerHTML = ''; cur = {}; var f = st.f, A = [], lista = COMPITI.filter(function (c) { return c.e === st.e; }); if (!f.exp) A.push(pE.el);
  if (!f.exp && lista.length) { A.push(L.menu({ nome: 'Dati di un compito', opzioni: [['', 'nessuno']].concat(lista.map(function (c) { return [c.id, c.nome]; })), val: st.compito ? st.compito.id : '', onch: function (v) { if (v) apri(v); else { st.compito = null; vai(st.e, {}); } } }).el); if (st.compito) A.push(h('p', { class: 'lb-nt', text: st.compito.prova })); }
  if (st.e === 'mappa') {
   var Z = st.s; if (!f.s) A.push(L.scelta({ nome: 'Sostanza', opzioni: [['H2O', 'acqua'], ['CO2', 'CO₂']], val: Z.id, onch: function (v) { st.compito = null; vai('mappa', { s: v }); S.tocca(); } }).el);
   if (!f.T) { cur.T = L.cursore({ nome: 'Temperatura', min: Z.T0 - K0, max: Z.T1 - K0, passo: 1, val: st.T - K0, unita: '°C', numero: true, testo: function (v) { return dec(v, 0); }, onch: function (v) { st.va = st.sosta = null; mettiTP(v + K0, st.P); } }); A.push(cur.T.el); }
   if (!f.P) { cur.P = L.cursore({ nome: 'Pressione', min: Z.P0, max: Z.P1, log: true, val: st.P, unita: 'atm', numero: true, testo: function (v) { return atm(v).replace(' atm', ''); }, onch: function (v) { st.va = st.sosta = null; mettiTP(st.T, v); } }); A.push(cur.P.el); }
   var b = []; if (!f.T) b.push(L.pulsante('Scalda', function () { percorri(st.s.T1 - 4, st.P); }, { classe: 'pri', titolo: 'a pressione costante' }), L.pulsante('Raffredda', function () { percorri(st.s.T0 + 4, st.P); }, { titolo: 'a pressione costante' })); if (!f.P) b.push(L.pulsante('Comprimi', function () { percorri(st.T, st.s.P1 * 0.9); }, { classe: 'pri', titolo: 'a temperatura costante' }), L.pulsante('Decomprimi', function () { percorri(st.T, st.s.P0 * 1.1); }, { titolo: 'a temperatura costante' })); if (b.length) A.push(h('div', { class: 'lb-riga' }, b));
   if (!f.exp) A.push(h('div', { class: 'lb-riga' }, [['25 °C e 1 atm', function () { return [298.15, 1]; }], ['Punto triplo', function () { return [st.s.Tt, st.s.Pt]; }], ['Punto critico', function () { return [st.s.Tc, st.s.Pc]; }]].map(function (p) { return L.pulsante(p[0], function () { var z = p[1]; vai('mappa', { s: st.s.id, T: z()[0], P: z()[1] }); S.tocca(); }); }))); else if (f.riparti) A.push(L.pulsante('Riparti', function () { f.riparti(); }));
  }
  if (st.e === 'calore') {
   if (!f.s) A.push(L.scelta({ nome: 'Una mole di', opzioni: ['H2O', 'CH4', 'CO2'].map(function (id) { return [id, CALDO[id].nome]; }), val: st.c.id, onch: function (v) { vai('calore', { s: v }); S.tocca(); } }).el);
   cur.Q = L.cursore({ nome: 'Calore dato', min: 0, max: st.c.Q, passo: 0.01, val: st.Q, unita: 'kJ', numero: true, testo: function (v) { return num(v); }, onch: function (v) { st.meta = null; mettiQ(v); } }); A.push(cur.Q.el, h('div', { class: 'lb-riga' }, [L.pulsante('Scalda', function () { versoQ(st.c.Q); }, { classe: 'pri' }), L.pulsante('Raffredda', function () { versoQ(0); }), L.pulsante('Ferma il calore', function () { st.meta = null; fine(); })]));
  }
  if (st.e === 'clap') {
   if (!f.s) A.push(L.menu({ nome: 'Sostanza', opzioni: CLAP.map(function (c) { return [c.id, c.nome + (c.id === 'mia' ? ' (scegli tu)' : '')]; }), val: st.k.id, onch: function (v) { st.compito = null; vai('clap', { s: v, verso: st.verso }); S.tocca(); } }).el);
   if (st.k.id === 'mia' && !f.dati) { [['dH', 'ΔH di fusione', 1, 20, 'kJ/mol'], ['Vs', 'Volume del solido', 15, 60, 'cm³/mol'], ['Vl', 'Volume del liquido', 15, 60, 'cm³/mol']].forEach(function (p) { A.push(L.cursore({ nome: p[1], min: p[2], max: p[3], passo: 0.1, val: st.k[p[0]], unita: p[4], numero: true, testo: function (v) { return dec(v, 1); }, onch: function (v) { st.k[p[0]] = v; geo.D = null; var W = finestra(st.k); if (cur.T) cur.T.limiti(W.T0 - K0, W.T1 - K0); mettiC(st.T, st.P); } }).el); }); }
   var W = finestra(st.k); if (!f.T) { cur.T = L.cursore({ nome: 'Temperatura', min: W.T0 - K0, max: W.T1 - K0, passo: 0.1, val: st.T - K0, unita: '°C', numero: true, testo: function (v) { return dec(v, 1); }, onch: function (v) { st.preme = null; mettiC(v + K0, st.P); } }); A.push(cur.T.el); } cur.P = L.cursore({ nome: 'Pressione', min: 0, max: W.PM, passo: 1, val: st.P, unita: 'atm', numero: true, testo: function (v) { return dec(v, 0); }, onch: function (v) { st.preme = null; mettiC(st.T, v); } }); A.push(cur.P.el, h('div', { class: 'lb-riga' }, [L.pulsante('Premi', function () { premi(1000); }, { classe: 'pri' }), L.pulsante('Lascia andare', function () { premi(1); })]));
   if (!f.exp) A.push(L.scelta({ nome: 'Segni per', opzioni: [['1', 'fusione'], ['-1', 'solidificazione']], val: String(st.verso), onch: function (v) { st.verso = +v; aggiorna(); } }).el);
  }
  if (A.length) boxC.appendChild(L.gruppo(null, A)); boxC.appendChild(pannP); boxC.appendChild(pannG); if (f.metodo) return; boxC.appendChild(L.gruppo('Come si fa nel compito', [metodoEl], { chiuso: false }));
  boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: {
   mappa: 'Ogni zona è uno stato, ogni linea un confine dove due stati stanno insieme, il punto triplo l’unico in cui stanno insieme tutti e tre. La riga tratteggiata è 1 atm, la strada che fai è verde. La pressione è in scala logaritmica: ogni tacca vale 10 volte la precedente. Le linee vengono dai valori misurati. Il volume del vapore <b>non è in scala</b>: a 100 °C e 1 atm è 1600 volte quello dell’acqua.',
   calore: 'La curva è per 1 mol a 1 atm, il righello sotto è lo stesso calore diviso in due: <b>arancione</b> per scaldare, <b>azzurro</b> per staccare le molecole. Dove la curva è piatta le molecole non si agitano di più: cambia solo quanto sono legate (cresce Ep). Nel grafico in basso l’acqua chiede molto più calore del metano, che ha quasi la stessa massa: i legami a idrogeno sono forti.',
   clap: 'A sinistra della linea c’è il solido, a destra il liquido. Il gradino verde dice di quante atmosfere devi salire per spostare la fusione di quei gradi. Premere aiuta la fase che occupa <b>meno posto</b>: per l’acqua il liquido, per quasi tutte le altre sostanze il solido. La linea è presa dritta, come nella formula. Nelle molecole la differenza di volume è esagerata: i valori veri sono nelle barre.' }[st.e] })], { chiuso: true }));
 }

 /* ----- modi ----- */
 function prepara(e, q, f) { return function () { st.f = f; f.exp = f.metodo = 1; st.compito = null; vai(e, q); S.fermata = false; }; }
 function rip(e, q, f) { var p = prepara(e, q, f); f.riparti = p; return p; }
 var SFIDE = [
  { nome: 'CO₂ liquida senza gelo', testo: 'Porta la <b>CO₂</b> allo stato <b>liquido</b> sopra 0 °C.', prepara: prepara('mappa', { s: 'CO2', T: 293.15, P: 1 }, { s: 1 }), verifica: function () { var a = fase(st.s, st.T, st.P); return { ok: a === 'liquido' && st.T > K0 && !st.va, testo: 'Adesso: ' + nomeFase(st.s, st.T, a) + ' a ' + gradi(st.T) + ' e ' + atm(st.P) + '.' }; }, aiuto: 'Devi stare tra il punto triplo e il punto critico, sopra la linea liquido–vapore.', mostra: function () { percorri(293.15, 75); }, spiega: 'A 20 °C bastano 57 atm: per questo dentro un estintore la CO₂ è liquida. Sopra 31 °C non ci riesci a nessuna pressione.' },
  { nome: 'Il ghiaccio secco', testo: 'CO₂ a <b>1 atm</b>: trova una temperatura a cui è <b>solida</b>.', prepara: prepara('mappa', { s: 'CO2', T: 293.15, P: 1 }, { s: 1, P: 1 }), verifica: function () { var a = fase(st.s, st.T, st.P); return { ok: a === 'solido' && !st.va, testo: 'A ' + gradi(st.T) + ' è ' + nomeFase(st.s, st.T, a) + '.' }; }, aiuto: 'Muoviti in orizzontale sulla riga di 1 atm fino a tagliare la linea solido–vapore.', mostra: function () { percorri(183.15, 1); }, spiega: 'Sotto −78,5 °C. Dal vapore si passa subito al solido (brinamento): il liquido chiede almeno 5,11 atm.' },
  { nome: 'Bollire a 50 °C', testo: '<b>Acqua a 50 °C</b>: a quale pressione bolle? (margine 3%)', prepara: prepara('mappa', { s: 'H2O', T: 323.15, P: 1 }, { s: 1, T: 1 }), verifica: function () { var p = pVap(st.s, 323.15); return { ok: Math.abs(st.P / p - 1) <= 0.03, testo: 'Con ' + atm(st.P) + ' l’acqua ' + (st.P > p ? 'a 50 °C è ancora tutta liquida.' : 'a 50 °C è già tutta vapore.') }; }, aiuto: 'Abbassa la pressione fino alla linea liquido–vapore: la riga «bolle a» sotto la figura ti dice quanto manca.', mostra: function () { percorri(323.15, pVap(st.s, 323.15)); }, spiega: 'A 0,122 atm (93 mmHg), la tensione di vapore dell’acqua a 50 °C. Togliendo aria con una pompa l’acqua bolle da tiepida.' },
  { nome: 'Asciugare senza sciogliere', testo: 'Parti dal <b>ghiaccio a −20 °C e 1 atm</b> e arriva al <b>vapore sopra 10 °C</b> senza che compaia mai il liquido.', prepara: rip('mappa', { s: 'H2O', T: 253.15, P: 1 }, { s: 1 }), verifica: function () { var a = fase(st.s, st.T, st.P); return { ok: a === 'gas' && st.T > K0 + 10 && !st.liq && !st.va, testo: st.liq ? 'Per strada è comparso il liquido. Premi «Riparti».' : 'Adesso: ' + nomeFase(st.s, st.T, a) + ' a ' + gradi(st.T) + '.' }; }, aiuto: 'Prima scendi sotto la pressione del punto triplo, poi scalda.', mostra: function () { vai('mappa', { s: 'H2O', T: 253.15, P: 1 }); st.svelto = 2; percorri(253.15, 0.003, [[303.15, 0.003]]); }, spiega: 'Sotto 0,006 atm il ghiaccio sublima. È la liofilizzazione: si toglie l’acqua a cibi e farmaci congelati senza scioglierli.' },
  { nome: 'Togliere la caffeina', testo: 'Porta la CO₂ da 25 °C e 1 atm a <b>fluido supercritico</b> senza farla mai diventare liquida.', prepara: rip('mappa', { s: 'CO2', T: 298.15, P: 1 }, { s: 1 }), verifica: function () { var a = fase(st.s, st.T, st.P); return { ok: a === 'supercritico' && !st.liq && !st.va, testo: st.liq ? 'Hai attraversato il liquido. Premi «Riparti».' : 'Adesso: ' + nomeFase(st.s, st.T, a) + '.' }; }, aiuto: 'Scalda prima oltre 31 °C, poi comprimi oltre 73 atm.', mostra: function () { vai('mappa', { s: 'CO2', T: 298.15, P: 1 }); st.svelto = 2; percorri(361, 1, [[361, 160]]); }, spiega: 'Passando sopra il punto critico non si attraversa nessuna linea. A 90 °C e 160 atm la CO₂ toglie la caffeina dai chicchi, poi si abbassa P e torna gas.' },
  { nome: 'Metà ghiaccio, metà acqua', testo: 'Una mole di ghiaccio a −20 °C: dai il calore giusto per averne <b>metà fusa</b> (tra 45 e 55%).', prepara: prepara('calore', { s: 'H2O', Q: 0 }, { s: 1 }), verifica: function () { var o = scalda(st.c, st.Q); return { ok: o.fr.S > 0 && o.fr.L >= 0.45 && o.fr.L <= 0.55 && st.meta === null, testo: 'Con ' + num(st.Q) + ' kJ: ' + dec(o.fr.L * 100, 0) + '% liquido, ' + gradi(o.T) + '.' }; }, aiuto: 'Prima scaldi fino a 0 °C (0,75 kJ), poi serve metà di 6,01 kJ.', mostra: function () { st.svelto = 0.5; versoQ(0.754 + 3.005); }, spiega: '0,75 + 3,0 = 3,76 kJ. Il termometro segna 0 °C, come all’inizio della fusione: tutto il calore è andato a staccare le molecole dal reticolo.' },
  { nome: 'Appena tutto vapore', testo: 'Quanti kJ servono per portare 1 mol di ghiaccio da −20 °C a <b>tutto vapore a 100 °C</b>, senza darne di più? (margine 0,5 kJ)', prepara: prepara('calore', { s: 'H2O', Q: 0 }, { s: 1 }), verifica: function () { var q = CALDO.H2O.tr[3].q1; return { ok: Math.abs(st.Q - q) <= 0.5 && st.meta === null, testo: 'Hai dato ' + num(st.Q) + ' kJ: ' + (st.Q < q - 0.5 ? 'c’è ancora liquido.' : st.Q > q + 0.5 ? 'il vapore si sta già scaldando.' : 'ci sei.') }; }, aiuto: 'Somma quattro pezzi: scaldare il ghiaccio, fonderlo, scaldare l’acqua, vaporizzarla.', mostra: function () { versoQ(CALDO.H2O.tr[3].q1); }, spiega: '0,75 + 6,01 + 7,55 + 40,65 = 55,0 kJ. Quasi tre quarti servono solo a vaporizzare: ogni molecola deve staccarsi da tutte le altre.' },
  { nome: 'Sciogliere premendo', testo: 'Ghiaccio a <b>−3 °C</b>. Fallo sciogliere <b>senza scaldarlo</b>.', prepara: prepara('clap', { s: 'H2O', T: 270.15, P: 1 }, { s: 1, T: 1 }), verifica: function () { return { ok: statoClap(st.k, st.T, st.P) === 'liquido' && !st.preme, testo: 'A −3 °C e ' + atm(st.P) + ' è ' + statoClap(st.k, st.T, st.P) + '.' }; }, aiuto: 'La pendenza è circa −136 atm per ogni grado: per 3 gradi servono 3 volte tanto.', mostra: function () { premi(440); }, spiega: 'Servono circa 400 atm (con la curva vera 388). Il liquido occupa meno posto del ghiaccio, quindi premere lo favorisce.' },
  { nome: 'Costruisci la pendenza', testo: 'Sostanza inventata che fonde a 300 K. Scegli ΔH e i volumi in modo che la linea salga di <b>50 atm per kelvin</b> (tra 48 e 52).', prepara: prepara('clap', { s: 'mia', c: { dH: 8, Vs: 30, Vl: 34 } }, { s: 1, T: 1 }), verifica: function () { var p = pendenza(st.k.dH, st.k.T, st.k.Vl - st.k.Vs); return { ok: p >= 48 && p <= 52, testo: isFinite(p) ? 'Adesso la pendenza è ' + (p > 0 ? '+' : '−') + num(Math.abs(p)) + ' atm/K.' : 'Adesso la linea è verticale.' }; }, aiuto: 'dP/dT = ΔH/(T·ΔV): con ΔH = 8 kJ/mol serve ΔV = 8000/(300·50·101325) = 5,26·10⁻⁶ m³.', mostra: function () { st.k.dH = 8; st.k.Vs = 30; st.k.Vl = 35.3; geo.D = null; comandi(); mettiC(st.T, st.P); }, spiega: 'Con ΔV = +5,3 cm³/mol la pendenza è 49,7 atm/K. Più i due volumi si somigliano, più la linea diventa ripida.' }
 ];
 var modi = L.guida(B, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = false; st.f = {}; st.compito = null; st.va = st.sosta = st.meta = st.preme = null; }, esplora: function () { vai('mappa', {}); },
  copri: function (q) { st.cop = true; st.f = { exp: 1, metodo: 1 }; vai(q.e, q); st.B = q.e === 'mappa' && q.dopo || null; boxC.innerHTML = ''; S.ridisegna(); },
  scopri: function (q) { st.cop = false; st.B = null; boxC.appendChild(pannP); boxC.appendChild(pannG); aggiorna(); S.fermata = false; if (q.e === 'mappa' && q.dopo) percorri(q.dopo[0], q.dopo[1]); else if (q.e === 'calore' && q.dopo) versoQ(q.dopo); else if (q.e === 'clap' && q.s !== 'mia') premi(1000); else S.tocca(); } });
 B.dx.appendChild(boxC); if (dati && COMPITI.some(function (c) { return c.id === dati; })) apri(dati); else vai('mappa', {});
 return { S: S, st: st, B: B };
}
g.B4LAB = g.B4LAB || {};
g.B4LAB.fasi = { mount: mount, _core: { SOST: SOST, pVap: pVap, pSub: pSub, pFus: pFus, tVap: tVap, tSub: tSub, tFus: tFus, fase: fase, sopra: sopra, nomeFase: nomeFase, percorso: percorso, racconta: racconta, linea: linea, CALDO: CALDO, scalda: scalda, curva: curva, CLAP: CLAP, clap: clap, pendenza: pendenza, tFusione: tFusione, statoClap: statoClap, finestra: finestra, COMPITI: COMPITI, metodoMappa: metodoMappa, metodoCalore: metodoCalore, metodoClap: metodoClap, domanda: domanda } };
if (typeof module !== 'undefined') module.exports = g.B4LAB.fasi;
})(typeof window !== 'undefined' ? window : globalThis);
