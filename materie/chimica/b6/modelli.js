/* Modelli in movimento del Blocco 6: che cosa succede NEL TEMPO, tutto senza DOM (provato in tests/modelli_b6_test.js).
 * La posizione dell'equilibrio, il pH, la solubilità e i potenziali vengono sempre da B6CORE: qui c'è solo il percorso per arrivarci.
 *  - traiettoria: dalla miscela iniziale all'equilibrio con velocità "azione di massa" (diretta ∝ Π p reagenti, inversa ∝ Π p prodotti / K).
 *    È un modello scelto per far vedere l'equilibrio dinamico: il tempo è in unità comode, il punto di arrivo è quello esatto.
 *  - volumeSoglia, curvaV: pressione e composizione al variare del volume (grafici chiesti nei compiti P6.1 e P6.3).
 *  - cubetto: quante particelle vere ci sono in un cubetto di soluzione (lente dei laboratori di pH e solubilità).
 *  - semicelle dei compiti e percorso di scarica della pila. */
(function (g) {
'use strict';
var C = g.B6CORE; if (!C && typeof require !== 'undefined') { require('./core.js'); C = g.B6CORE; }
var NA = 6.02214076e23;

/* ===================== equilibrio in movimento =====================
 * rx come in B6CORE; amb = {T, V} (volume fisso) oppure {T, P} (pressione totale fissa, pistone libero); ar = moli di gas inerte */
function conInerte(rx, ar) { return ar > 0 ? { sp: rx.sp.concat([{ f: 'Ar', nu: 0, ph: 'g' }]), K: rx.K } : rx; }
function conN(n0, ar) { return ar > 0 ? n0.concat([ar]) : n0; }
/* velocità diretta e inversa (stessa unità arbitraria): uguali quando Q = K */
function velocita(rx, n, amb) {
 var a = C.attivita(rx, n, amb), d = 1, i = 1;
 rx.sp.forEach(function (s, j) {
  if (s.ph === 's') { if (!(n[j] > 0)) { if (s.nu < 0) d = 0; else i = 0; } return; }
  if (s.nu < 0) d *= Math.pow(Math.max(a[j], 0), -s.nu); else if (s.nu > 0) i *= Math.pow(Math.max(a[j], 0), s.nu);
 });
 return { d: d, i: i / rx.K };
}
/* percorso dalla composizione n0 all'equilibrio. durata = secondi per fare il 98% della strada.
 * Restituisce {eq, X (avanzamento finale), t: [], xi: [], fine, xiA(t)} */
function traiettoria(rx, n0, amb, durata) {
 var eq = C.equilibrio(rx, n0, amb), X = eq.xi, somma = n0.reduce(function (s, v) { return s + (isFinite(v) ? v : 0); }, 0), T = { eq: eq, X: X, t: [0], xi: [0], fine: 0 };
 T.xiA = function (t) { var a = T.t, m, lo = 0, hi = a.length - 1; if (t >= a[hi]) return X; if (t <= 0) return 0; while (hi - lo > 1) { m = (lo + hi) >> 1; if (a[m] <= t) lo = m; else hi = m; } var f = (t - a[lo]) / (a[hi] - a[lo]); return T.xi[lo] + (T.xi[hi] - T.xi[lo]) * f; };
 if (!(Math.abs(X) > 1e-12 * Math.max(somma, 1e-12))) { T.X = X = 0; return T; }
 // ξ = X (1 − e^{−s}): in s il percorso è regolare anche vicino all'equilibrio, dt/ds = X e^{−s} / (diretta − inversa)
 var N = 360, sM = 9, ds = sM / N, t = 0, t98 = 0;
 function f(s) { var e = Math.exp(-s), v = velocita(rx, C.moliA(rx, n0, X * (1 - e)), amb), q = X * e / (v.d - v.i); return isFinite(q) && q > 0 ? q : 0; }
 var fa = f(0), k;
 for (k = 1; k <= N; k++) { var s = k * ds, fm = f(s - ds / 2), fb = f(s); t += ds / 6 * (fa + 4 * fm + fb); fa = fb; T.t.push(t); T.xi.push(X * (1 - Math.exp(-s))); if (!t98 && s >= 4) t98 = t; }
 var c = (durata || 7) / (t98 || t || 1); T.t = T.t.map(function (q) { return q * c; }); T.fine = T.t[N]; T.scalaTempo = c;
 return T;
}
/* fotografia del sistema con avanzamento xi: moli, pressioni, totale, volume, Q */
function foto(rx, n0, xi, amb) {
 var n = C.moliA(rx, n0, xi), ng = 0; rx.sp.forEach(function (s, i) { if (n[i] < 0 && n[i] > -1e-9) n[i] = 0; if (s.ph === 'g') ng += n[i]; });
 var P = amb.P !== undefined ? amb.P : ng * C.R_ATM * amb.T / amb.V, V = amb.V !== undefined ? amb.V : ng * C.R_ATM * amb.T / amb.P;
 return { n: n, p: rx.sp.map(function (s, i) { return s.ph === 'g' ? (ng > 0 ? n[i] / ng * P : 0) : null; }), ng: ng, P: P, V: V, Q: C.Q(rx, n, amb), v: velocita(rx, n, amb) };
}
/* volume oltre il quale un solido si consuma tutto e l'equilibrio non si raggiunge più (null se non capita). Forma chiusa: Q con il solido finito ∝ V^(−Δn) */
function volumeSoglia(rx, n0, T) {
 var L = C.limiti(rx, n0), i = L.hiBy, dn = C.dn(rx); if (i === null || rx.sp[i].ph !== 's' || dn <= 0 || !isFinite(L.hi)) return null;
 var n = C.moliA(rx, n0, L.hi); n[i] = 0; var q1 = C.Q(rx, n, { V: 1, T: T }); return Math.pow(q1 / rx.K, 1 / dn);
}
/* equilibrio al variare del volume: [{V, P, n, xi, raggiunto}] con N punti in progressione */
function curvaV(rx, n0, T, V0, V1, N) {
 var out = [], k, Vs = volumeSoglia(rx, n0, T), VV = []; N = N || 90;
 for (k = 0; k <= N; k++) VV.push(V0 * Math.pow(V1 / V0, k / N)); if (Vs && Vs > V0 && Vs < V1) { VV.push(Vs); VV.sort(function (a, b) { return a - b; }); }
 VV.forEach(function (V) { var e = C.equilibrio(rx, n0, { V: V, T: T }), ng = 0; rx.sp.forEach(function (s, i) { if (s.ph === 'g') ng += e.n[i]; }); out.push({ V: V, P: ng * C.R_ATM * T / V, n: e.n, xi: e.xi, raggiunto: e.raggiunto || V === Vs }); });
 return out;
}
/* moli rappresentate da una pallina: numero "comodo" che fa stare la miscela in circa max palline */
function scalaPalline(rx, n0, max) {
 var tot = 0; n0.forEach(function (v) { if (isFinite(v)) tot += v; }); var g0 = tot / (max || 100), e = Math.pow(10, Math.floor(Math.log10(g0))), f = g0 / e;
 return parseFloat(((f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e).toPrecision(2));
}
/* minimo intero che rende interi tutti i coefficienti (3/2 O2 → 2) */
function moltiplicatore(rx) { for (var m = 1; m <= 6; m++) if (rx.sp.every(function (s) { return Math.abs(s.nu * m - Math.round(s.nu * m)) < 1e-9; })) return m; return 1; }

/* ===================== lente sulle soluzioni ===================== */
/* cubetto di soluzione che contiene in media N particelle di concentrazione c (mol/L): lato in nm */
function cubetto(c, N) { return Math.pow(N / (c * NA * 1000), 1 / 3) * 1e9; }
/* quante particelle di concentrazione c stanno in un cubo di lato L nm */
function quante(c, L) { return c * 1000 * NA * Math.pow(L * 1e-9, 3); }

g.B6MOD = { NA: NA, conInerte: conInerte, conN: conN, velocita: velocita, traiettoria: traiettoria, foto: foto, volumeSoglia: volumeSoglia, curvaV: curvaV, scalaPalline: scalaPalline, moltiplicatore: moltiplicatore, cubetto: cubetto, quante: quante };
if (typeof module !== 'undefined') module.exports = g.B6MOD;
})(typeof window !== 'undefined' ? window : globalThis);
