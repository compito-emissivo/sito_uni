/* Motore di calcolo del Blocco 6 di Chimica: equilibrio, pH, prodotto di solubilità, pile.
 * Funzioni pure, senza DOM: le usano gli strumenti (atlante.js) e gli esercizi svolti (svolti.js),
 * e sono verificate in tests/core_b6_test.js con formule chiuse indipendenti e con i valori degli appunti.
 * Convenzioni del corso (appunti p. 225, 231, 248, 255; slide 17, 18, 20):
 *  - K "termodinamica": gas in atm, soluti in mol/L, solidi e liquidi puri attività 1. Se il testo dice solo "K"
 *    per una reazione in fase gas, si usa la forma con le pressioni (come nella soluzione dell'Esercitazione 4, es. 2 e 4).
 *  - R = 0,08206 L·atm/(mol·K) nei calcoli con le pressioni, 8,314 J/(mol·K) con le energie; T in kelvin = °C + 273,15.
 *  - Kw = 1,0·10⁻¹⁴ a 25 °C; Nernst a 25 °C con 0,0592/n; F = 96485 C/mol.
 *  - Approssimazione X ≪ A accettabile se X ≤ A/50 (regola scritta in fondo ai compiti). */
(function (g) {
'use strict';
var R_ATM = 0.08206, R_J = 8.314, F = 96485, KW = 1e-14, NERNST = 0.0592, LN10 = Math.LN10;

/* ---------- masse molari (pesi atomici IUPAC, 4–5 cifre) ---------- */
var AW = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Na: 22.990, Mg: 24.305, P: 30.974, S: 32.06, Cl: 35.45,
 K: 39.098, Ca: 40.078, Cr: 51.996, Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Br: 79.904, Ag: 107.87,
 I: 126.90, Ba: 137.33, Pb: 207.2, Sr: 87.62, Mn: 54.938, Al: 26.982, Li: 6.94 };
/* formula ASCII con parentesi e idrati: "Ca(OH)2", "NH4NO3", "CuSO4" */
function massaMolare(f) {
 var stack = [{}], i = 0, m;
 function add(o, el, n) { o[el] = (o[el] || 0) + n; }
 while (i < f.length) {
  var ch = f.charAt(i);
  if (ch === '(') { stack.push({}); i++; continue; }
  if (ch === ')') {
   i++; m = /^\d*/.exec(f.slice(i)); var k = m[0] ? parseInt(m[0], 10) : 1; i += m[0].length;
   var top = stack.pop(); for (var e in top) add(stack[stack.length - 1], e, top[e] * k); continue;
  }
  m = /^([A-Z][a-z]?)(\d*)/.exec(f.slice(i));
  if (!m || AW[m[1]] === undefined) throw new Error('formula non riconosciuta: ' + f);
  add(stack[stack.length - 1], m[1], m[2] ? parseInt(m[2], 10) : 1); i += m[0].length;
 }
 var tot = 0, c = stack[0]; for (var el in c) tot += AW[el] * c[el];
 return tot;
}
function TK(tc) { return tc + 273.15; }

/* ---------- ricerca della radice per bisezione (funzione monotona) ---------- */
function bisect(f, lo, hi, crescente, it) {
 it = it || 300;
 for (var k = 0; k < it; k++) {
  var mid = (lo + hi) / 2, v = f(mid);
  if (mid === lo || mid === hi) break;
  if ((v < 0) === crescente) lo = mid; else hi = mid;
 }
 return (lo + hi) / 2;
}

/* =====================================================================
 * 1) EQUILIBRIO CHIMICO
 * Reazione: {sp:[{f:'PCl5', nu:-1, ph:'g'}, ...], K}. nu < 0 reagenti, nu > 0 prodotti; ph 'g' gas, 'aq' soluto, 's' solido/liquido puro.
 * Stato: {n:[moli], V: litri, T: kelvin} oppure {n, P: atm totale costante, T}. n di un solido = Infinity se "in eccesso".
 * ===================================================================== */
function attivita(rx, n, st) {
 var ngas = 0; rx.sp.forEach(function (s, i) { if (s.ph === 'g') ngas += n[i]; });
 return rx.sp.map(function (s, i) {
  if (s.ph === 's') return 1;
  if (s.ph === 'aq') return n[i] / st.V;
  return st.P !== undefined ? n[i] / ngas * st.P : n[i] * R_ATM * st.T / st.V;
 });
}
function lnQ(rx, n, st) {
 var a = attivita(rx, n, st), s = 0;
 rx.sp.forEach(function (sp, i) { if (sp.ph !== 's') s += sp.nu * Math.log(a[i]); });
 return s;
}
function Q(rx, n, st) { return Math.exp(lnQ(rx, n, st)); }
function moliA(rx, n0, xi) { return rx.sp.map(function (s, i) { return n0[i] + s.nu * xi; }); }
/* intervallo ammesso per il grado di avanzamento xi (moli di "reazione come scritta") */
function limiti(rx, n0) {
 var lo = -Infinity, hi = Infinity, loBy = null, hiBy = null;
 rx.sp.forEach(function (s, i) {
  if (n0[i] === Infinity) return;
  var b = -n0[i] / s.nu;              // valore di xi che azzera la specie
  if (s.nu > 0 && b > lo) { lo = b; loBy = i; }
  if (s.nu < 0 && b < hi) { hi = b; hiBy = i; }
 });
 return { lo: lo, hi: hi, loBy: loBy, hiBy: hiBy };
}
/* Risolve l'equilibrio. Restituisce {xi, n, a, Q0, verso ('destra'|'sinistra'|'equilibrio'), raggiunto, esaurito (indice del solido finito)} */
function equilibrio(rx, n0, st) {
 var L = limiti(rx, n0), lnK = Math.log(rx.K);
 if (!isFinite(L.lo) || !isFinite(L.hi)) throw new Error('quantità iniziali non limitate');
 var f = function (xi) { return lnQ(rx, moliA(rx, n0, xi), st) - lnK; };
 // Q iniziale: può essere 0 (nessun prodotto gassoso) o infinito (nessun reagente gassoso)
 var q0 = lnQ(rx, n0, st), verso = q0 < lnK - 1e-12 ? 'destra' : q0 > lnK + 1e-12 ? 'sinistra' : 'equilibrio';
 var span = L.hi - L.lo, eps = span * 1e-15;
 var fLo = f(L.lo + eps), fHi = f(L.hi - eps), xi, raggiunto = true, esaurito = null;
 if (fHi < 0) { xi = L.hi; raggiunto = false; esaurito = L.hiBy; }          // si consuma tutto un reagente solido prima di arrivare a K
 else if (fLo > 0) { xi = L.lo; raggiunto = false; esaurito = L.loBy; }     // si consuma tutto un prodotto solido
 else xi = bisect(f, L.lo, L.hi, true);
 var n = moliA(rx, n0, xi);
 if (!raggiunto) n[esaurito] = 0;
 return { xi: xi, n: n, a: attivita(rx, n, st), Q0: Math.exp(q0), lnQ0: q0, verso: verso, raggiunto: raggiunto, esaurito: esaurito };
}
function dn(rx) { var s = 0; rx.sp.forEach(function (x) { if (x.ph === 'g') s += x.nu; }); return s; }
function kpDaKc(Kc, dng, T) { return Kc * Math.pow(R_ATM * T, dng); }
function kcDaKp(Kp, dng, T) { return Kp / Math.pow(R_ATM * T, dng); }
/* van 't Hoff: K2 = K1 exp(-dH/R (1/T2 - 1/T1)), dH in J/mol */
function vantHoff(K1, dH, T1, T2) { return K1 * Math.exp(-dH / R_J * (1 / T2 - 1 / T1)); }
function kDaDG(dG, T) { return Math.exp(-dG / (R_J * T)); }   // dG in J/mol
function dgDaK(K, T) { return -R_J * T * Math.log(K); }

/* =====================================================================
 * 2) EQUILIBRI IONICI: pH esatto con il bilancio di carica (appunti p. 235, trattazione generale)
 * sistema = {ca: acido forte (mol/L di H+), cb: base forte (mol/L di OH-), acidi:[[C, Ka]], basi:[[C, Kb]]}
 * Un sale CH3COONa si descrive come acido debole C + base forte C (Na+ spettatore, A- = base coniugata);
 * NH4Cl come base debole C + acido forte C. Restituisce [H3O+].
 * ===================================================================== */
function carica(s, h, kw) {
 var oh = kw / h, pos = h + (s.cb || 0), neg = oh + (s.ca || 0);
 (s.acidi || []).forEach(function (a) { neg += a[0] * a[1] / (a[1] + h); });
 (s.basi || []).forEach(function (b) { pos += b[0] * b[1] / (b[1] + oh); });
 return pos - neg;
}
function hEsatto(s, kw) {
 kw = kw || KW;
 var lh = bisect(function (x) { return carica(s, Math.pow(10, x), kw); }, -16, 2, true, 200);
 return Math.pow(10, lh);
}
function pH(h) { return -Math.log10(h); }
/* Metodo d'esame (slide 18) passo per passo, con le verifiche X ≤ A/50. Restituisce {h, oh, passi, approx (true se basta la formula semplice)} */
function metodoAcidoForte(C) {
 var passi = [], h;
 if (C >= 1e-5) { h = C; passi.push('C = ' + C + ' M ≥ 10⁻⁵ M: l’H₃O⁺ dell’acqua è trascurabile, [H₃O⁺] = C'); return { h: h, approx: true, passi: passi }; }
 h = (C + Math.sqrt(C * C + 4 * KW)) / 2;
 passi.push('C < 10⁻⁵ M: va contato anche l’H₃O⁺ dell’acqua, [H₃O⁺] = (C + √(C² + 4Kw))/2');
 return { h: h, approx: false, passi: passi };
}
function metodoDebole(C, K) {      // vale per acido (K = Ka, x = [H3O+]) e base (K = Kb, x = [OH-])
 var x = Math.sqrt(K * C), ok = 50 * x <= C, passi = ['x ≈ √(K·C) = ' + num(x, 4)];
 if (ok) { passi.push('verifica: 50·x = ' + num(50 * x, 3) + ' ≤ C: approssimazione accettata'); return { x: x, approx: true, passi: passi }; }
 passi.push('verifica: 50·x = ' + num(50 * x, 3) + ' > C: approssimazione NON accettabile');
 x = (-K + Math.sqrt(K * K + 4 * K * C)) / 2;
 passi.push('equazione completa K = x²/(C − x): x = (−K + √(K² + 4KC))/2 = ' + num(x, 4));
 return { x: x, approx: false, passi: passi };
}

/* =====================================================================
 * 3) PRODOTTO DI SOLUBILITÀ: sale AxBy ⇌ x A + y B
 * ===================================================================== */
function kpsDaS(s, x, y) { return Math.pow(x * s, x) * Math.pow(y * s, y); }
function sDaKpsPura(Kps, x, y) { return Math.pow(Kps / (Math.pow(x, x) * Math.pow(y, y)), 1 / (x + y)); }
/* solubilità con ione comune (cA, cB già presenti): Kps = (x s + cA)^x (y s + cB)^y */
function sConIoni(Kps, x, y, cA, cB) {
 cA = cA || 0; cB = cB || 0;
 var f = function (ls) { var s = Math.pow(10, ls); return x * Math.log(x * s + cA) + y * Math.log(y * s + cB) - Math.log(Kps); };
 return Math.pow(10, bisect(f, -40, 3, true, 300));
}
function qIonico(cA, cB, x, y) { return Math.pow(cA, x) * Math.pow(cB, y); }
/* dopo una miscelazione con Q > Kps: moli/L precipitate p con (cA - x p)^x (cB - y p)^y = Kps */
function dopoPrecipitazione(Kps, x, y, cA, cB) {
 if (qIonico(cA, cB, x, y) <= Kps) return { p: 0, A: cA, B: cB, precipita: false };
 var pmax = Math.min(cA / x, cB / y);
 var f = function (p) { var a = cA - x * p, b = cB - y * p; return x * Math.log(a) + y * Math.log(b) - Math.log(Kps); };
 var p = bisect(f, 0, pmax, false, 400);
 return { p: p, A: cA - x * p, B: cB - y * p, precipita: true };
}
/* concentrazione di precipitante (anione B) alla quale inizia a precipitare AxBy con [A] = cA */
function sogliaPrecipitante(Kps, x, y, cA) { return Math.pow(Kps / Math.pow(cA, x), 1 / y); }

/* =====================================================================
 * 4) ELETTROCHIMICA
 * Semicella = {E0, n, V (L), sp:[{nome, nu, c (mol/L) | ph:'s' | ph:'g' con p (atm) | acido:{C, Ka}}]}
 * nu nella semireazione di RIDUZIONE: < 0 a sinistra (forma ossidata, H+...), > 0 a destra (forma ridotta).
 * Nernst (appunti p. 248): E = E0 − (0,0592/n) · Σ nu·log(attività). Per una specie "H+" con acido debole
 * ({acido:{C, Ka}}), [H+] si ricava dal pH esatto con l'H+ forte prodotto o consumato dalla pila.
 * ===================================================================== */
/* Moli di ogni specie dopo il passaggio di q moli di elettroni; segno +1 se la semicella si riduce, -1 se si ossida.
 * d = qm − q (distanza dalla carica alla quale si esaurisce la prima specie consumata): per le specie consumate
 * le moli si calcolano da d, così vicino all'esaurimento non si perdono cifre (serve quando K è enorme). */
function moliSemi(s, segno, q, d, qm) {
 return s.sp.map(function (x) {
  if (x.ph === 's' || x.ph === 'g') return null;
  var mol0 = (x.c || 0) * s.V, k = x.nu * segno / s.n;
  if (k < 0 && isFinite(qm) && d !== undefined) { var qi = mol0 * s.n / Math.abs(x.nu); return -k * ((qi - qm) + d); } // stessa espressione di qMax: per la specie che finisce qi − qm è zero esatto
  return mol0 + k * q;
 });
}
function attivitaDaMoli(s, mol) {
 return s.sp.map(function (x, i) {
  if (x.ph === 's') return 1;
  if (x.ph === 'g') return x.p;
  if (x.acido) return hEsatto({ ca: Math.max(mol[i], 0) / s.V, acidi: [[x.acido.C, x.acido.Ka]] });
  return mol[i] / s.V;
 });
}
function Eda(s, a) {
 var t = 0;
 s.sp.forEach(function (x, i) { if (x.ph !== 's') t += x.nu * Math.log10(a[i]); });
 return s.E0 - NERNST / s.n * t;
}
/* attività e potenziale di una semicella che ha ACQUISTATO dq moli di elettroni (dq < 0: li ha ceduti) */
function attivitaSemi(s, dq) { return attivitaDaMoli(s, moliSemi(s, dq >= 0 ? 1 : -1, Math.abs(dq))); }
function Esemi(s, dq) { return Eda(s, attivitaSemi(s, dq || 0)); }
/* moli di elettroni massime prima che si esaurisca una specie consumata */
function qMax(s, segno) {                // segno +1: la semicella si riduce; -1: si ossida
 var m = Infinity;
 s.sp.forEach(function (x) {
  if (x.ph === 's' || x.ph === 'g') return;
  var dir = x.nu * segno;                 // < 0: la specie viene consumata
  if (dir < 0) { var mol = (x.c || 0) * s.V; m = Math.min(m, mol * s.n / Math.abs(x.nu)); }
 });
 return m;
}
/* pila: confronta le due semicelle, individua il catodo e calcola fem, E°, K, ΔG. */
function pila(sx, dx) {
 var Es = Esemi(sx, 0), Ed = Esemi(dx, 0), cat = Es > Ed ? sx : dx, an = cat === sx ? dx : sx;
 var fem = Math.abs(Es - Ed);
 var ne = mcm(sx.n, dx.n), E0 = cat.E0 - an.E0;
 return { Esx: Es, Edx: Ed, catodo: cat === sx ? 'sinistra' : 'destra', fem: fem, E0: E0, n: ne,
  K: Math.pow(10, ne * E0 / NERNST), logK: ne * E0 / NERNST, dG0: -ne * F * E0, dG: -ne * F * fem };
}
function mcm(a, b) { var x = a, y = b; while (y) { var t = y; y = x % y; x = t; } return a * b / x; }
function concentrazioni(s, mol) { var a = attivitaDaMoli(s, mol), o = {}; s.sp.forEach(function (x, i) { if (x.ph !== 's' && x.ph !== 'g') o[x.nome] = a[i]; }); return o; }
/* stato della pila quando mancano d moli di elettroni all'esaurimento (qm = carica massima) */
function _stato(cat, an, qm, d) {
 var q = qm - d, mc = moliSemi(cat, 1, q, d, qm), ma = moliSemi(an, -1, q, d, qm);
 return { q: q, E: Eda(cat, attivitaDaMoli(cat, mc)) - Eda(an, attivitaDaMoli(an, ma)), cat: concentrazioni(cat, mc), an: concentrazioni(an, ma) };
}
/* scarica: moli di elettroni q passate finché E_catodo = E_anodo (pila scarica, Q = K) */
function scarica(sx, dx) {
 var p = pila(sx, dx), cat = p.catodo === 'sinistra' ? sx : dx, an = cat === sx ? dx : sx;
 var qm = Math.min(qMax(cat, +1), qMax(an, -1));
 if (!isFinite(qm)) throw new Error('nessuna specie si esaurisce');
 // E(d) cresce con d (più lontano dall'esaurimento = meno scarica): radice in log10(d)
 var ld = bisect(function (x) { return _stato(cat, an, qm, qm * Math.pow(10, x)).E; }, -300, 0, true, 400);
 var st = _stato(cat, an, qm, qm * Math.pow(10, ld));
 return { q: st.q, qMax: qm, carica: st.q * F, cat: st.cat, an: st.an, catodo: p.catodo, Efin: st.E };
}
/* stato a una carica q qualsiasi (0 ≤ q ≤ q di scarica): E della pila e concentrazioni */
function statoPila(sx, dx, q) {
 var p = pila(sx, dx), cat = p.catodo === 'sinistra' ? sx : dx, an = cat === sx ? dx : sx;
 var qm = Math.min(qMax(cat, +1), qMax(an, -1));
 return _stato(cat, an, qm, qm - q);
}
function tempoFaraday(qmol, I) { return qmol * F / I; }   // secondi
function moliElettroni(I, t) { return I * t / F; }

/* ---------- formattazione all'italiana ---------- */
var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
function num(x, cifre) {             // cifre significative; notazione scientifica fuori da [1e-3, 1e5)
 cifre = cifre || 3;
 if (x === 0) return '0';
 if (!isFinite(x)) return String(x);
 var ax = Math.abs(x);
 if (ax >= 1e-3 && ax < 1e5) {
  var dec = Math.max(0, cifre - 1 - Math.floor(Math.log10(ax)));
  return x.toFixed(dec).replace('.', ',').replace('-', '−');
 }
 var e = Math.floor(Math.log10(ax)), m = x / Math.pow(10, e);
 if (Math.abs(parseFloat(m.toFixed(cifre - 1))) >= 10) { e++; m /= 10; }
 return m.toFixed(cifre - 1).replace('.', ',').replace('-', '−') + '·10' + String(e).split('').map(function (c) { return SUP[c]; }).join('');
}

g.B6CORE = {
 R_ATM: R_ATM, R_J: R_J, F: F, KW: KW, NERNST: NERNST, AW: AW,
 massaMolare: massaMolare, TK: TK, bisect: bisect,
 attivita: attivita, lnQ: lnQ, Q: Q, moliA: moliA, limiti: limiti, equilibrio: equilibrio, dn: dn,
 kpDaKc: kpDaKc, kcDaKp: kcDaKp, vantHoff: vantHoff, kDaDG: kDaDG, dgDaK: dgDaK,
 carica: carica, hEsatto: hEsatto, pH: pH, metodoAcidoForte: metodoAcidoForte, metodoDebole: metodoDebole,
 kpsDaS: kpsDaS, sDaKpsPura: sDaKpsPura, sConIoni: sConIoni, qIonico: qIonico, dopoPrecipitazione: dopoPrecipitazione, sogliaPrecipitante: sogliaPrecipitante,
 Esemi: Esemi, attivitaSemi: attivitaSemi, moliSemi: moliSemi, qMax: qMax, pila: pila, scarica: scarica, statoPila: statoPila, mcm: mcm, tempoFaraday: tempoFaraday, moliElettroni: moliElettroni,
 num: num
};
})(typeof window !== 'undefined' ? window : globalThis);
