/* Lab.dinamica(o): molecole che si attraggono e si respingono davvero (forze di Lennard-Jones, in due dimensioni), per solidi, liquidi, vapori e passaggi di stato.
 * Unità della simulazione: diametro di una molecola = 1, energia di legame di una coppia = 1, massa = 1. Origine in basso a sinistra, y verso l'alto.
 * Ogni molecola appartiene a una fase: 0 'S' (tenuta al suo posto nel reticolo), 1 'L' (attira le altre e pesa), 2 'G' (libera), 3 'C' (fluido supercritico: denso ma senza superficie).
 * QUANTE stanno in ciascuna fase lo decide chi usa il modello, con i conti veri: D.fasi({S: 10, L: 30, G: 0}); D.passo porta le molecole da una fase all'altra
 * una alla volta (evapora chi sta in superficie, condensa chi ci arriva vicino, fonde chi sta fuori). Il moto dentro ogni fase nasce dalle forze.
 *  o = {max, rnd, reticolo: 'triangolo' | 'favo' (ghiaccio: più vuoto del liquido), passo: distanza tra vicini nel solido,
 *       galleggia: il solido sta sopra il suo liquido (di partenza sì per 'favo', perché è meno denso): fonde da sotto e gela da sopra}
 *  D.lati(lx, ly): recipiente (ly può cambiare: pistone)   D.T = {S, L, G, C}: agitazione di ogni fase   D.n, D.x, D.y, D.f, D.a (angolo)
 *  D.pelo(X) = quota della superficie; D.acqua(X) = fin dove arriva il liquido (sotto il ghiaccio che galleggia); D.pieni(n) = quante molecole vicino a n riempiono strati interi
 *  D.scambi = quante al secondo evaporano e condensano anche all'equilibrio   D.conta = {ev, co}: quante l'hanno fatto finora
 * Provato in tests/lab_dinamica_test.js. */
(function (g) {
'use strict';
var L = g.Lab || (typeof require !== 'undefined' ? require('./lab.js') : null), FASI = ['S', 'L', 'G', 'C'];

function dinamica(o) {
 o = o || {}; var MAX = o.max || 140, rnd = o.rnd || Math.random, DT = 0.009, D = { n: 0, lx: 12, ly: 12, peso: 0.55, T: { S: 0.12, L: 0.44, G: 1.1, C: 0.8 }, scambi: 0, ritmo: 14, conta: { ev: 0, co: 0 }, lampi: [] };
 function A() { return new Float64Array(MAX); }
 var x = D.x = A(), y = D.y = A(), vx = D.vx = A(), vy = D.vy = A(), ax = A(), ay = A(), a = D.a = A(), w = A(), sx = A(), sy = A(), eta = D.eta = A(), f = D.f = new Uint8Array(MAX), voglio = null, resto = 0, resS = 0, giro = 0, meta = 0, cella = o.passo || (o.reticolo === 'favo' ? 1.04 : 1.12), galla = o.galleggia === undefined ? o.reticolo === 'favo' : !!o.galleggia, alza = 0, RHO = 0.74;
 function gauss() { var u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185 * rnd()); }
 function lancia(i) { var s = Math.sqrt(D.T[FASI[f[i]]]); vx[i] = gauss() * s; vy[i] = gauss() * s; w[i] = (rnd() - 0.5) * (f[i] === 0 ? 0 : f[i] === 1 ? 1.6 : 4); }

 /* posti del solido, dal fondo in su, centrati: [x, y, strato] */
 function posti(quanti) {
  var P = [], c = cella, i, j;
  if (o.reticolo === 'favo') { // ghiaccio: ogni molecola ne tocca tre e gli esagoni restano vuoti al centro
   var dx = c * Math.sqrt(3), n = Math.max(1, Math.floor((D.lx - 1) / dx)), x0 = (D.lx - n * dx) / 2 + dx / 4;
   for (j = 0; P.length < quanti + 4 * n; j++) for (var k = 0; k < 2; k++) for (i = 0; i < n; i++) P.push([x0 + i * dx + (j % 2 ? dx / 2 : 0), 0.5 + j * 1.5 * c + k * c, 2 * j + k]);
  } else { // solido compatto: ogni molecola ne tocca sei
   var m = Math.max(2, Math.floor((D.lx - 1) / c) + 1), base = (D.lx - (m - 1) * c) / 2;
   for (j = 0; P.length < quanti + 2 * m; j++) for (i = 0; i < m - j % 2; i++) P.push([base + i * c + (j % 2 ? c / 2 : 0), 0.5 + j * c * 0.866, j]);
  }
  return P;
 }
 D.posti = posti;
 D.alto = function (n) { var P = posti(n).slice(0, n), q = 0; P.forEach(function (p) { q = Math.max(q, p[1]); }); return q + 0.5; };
 D.pieni = function (circa) { var P = posti(circa * 2), n = 0, i; for (i = 1; i < P.length; i++) if (P[i][2] !== P[i - 1][2] && Math.abs(i - circa) < Math.abs(n - circa)) n = i; return n || circa; };
 /* solido che galleggia: quota dello strato più basso (senza l'innalzamento) e di quanto va alzato perché poggi sul suo liquido */
 function fondoS() { var m = 1e9, i; for (i = 0; i < D.n; i++) if (f[i] === 0 && sy[i] < m) m = sy[i]; return m; }
 function vaSu() { var c = conti(), b = fondoS(), P; if (!galla || !c.L) return 0; if (b > 1e8) { P = posti(D.n).slice(0, D.n); b = P[P.length - 1][1]; } return c.L / (RHO * (D.lx - 0.4)) - (b - 0.5) - 0.1; }
 D.lati = function (lx, ly) { D.lx = lx; D.ly = ly; for (var i = 0; i < D.n; i++) { x[i] = L.limita(x[i], 0.5, lx - 0.5); if (y[i] > ly - 0.5) { y[i] = Math.max(0.5, ly - 0.5); if (vy[i] > 0) vy[i] = -vy[i]; } } };
 function conti() { var c = { S: 0, L: 0, G: 0, C: 0 }; for (var i = 0; i < D.n; i++) c[FASI[f[i]]]++; return c; }
 D.conti = conti;

 /* mette subito c.S + c.L + c.G + c.C molecole, già sistemate */
 D.metti = function (c) {
  var nS = c.S || 0, nL = c.L || 0, nG = c.G || 0, nC = c.C || 0, i, k = 0, P = posti(nS + nL); D.n = Math.min(MAX, nS + nL + nG + nC); voglio = { S: nS, L: nL, G: nG, C: nC }; resto = 0;
  for (i = 0; i < D.n; i++) {
   f[i] = i < nS ? 0 : i < nS + nL ? 1 : i < nS + nL + nG ? 2 : 3; eta[i] = 9;
   if (f[i] < 2) { var p = P[galla && nS && nL ? (i < nS ? nL + i : i - nS) : k]; k++; sx[i] = p[0]; sy[i] = p[1]; x[i] = p[0]; y[i] = Math.min(D.ly - 0.5, p[1]); a[i] = angolo(i); }
   else { var y0 = Math.min(D.ly - 1, nS + nL ? P[Math.max(0, k - 1)][1] + 1.2 : 0.5), t = 0; do { x[i] = 0.5 + rnd() * (D.lx - 1); y[i] = y0 + rnd() * Math.max(0.1, D.ly - 0.5 - y0); } while (vicino(i, 0.95) && t++ < 40); a[i] = rnd() * 6.283; }
   lancia(i);
  }
  alza = 0; if (nL) for (i = 0; i < 260; i++) sotto(DT); // il liquido parte già disordinato
 };
 function angolo(i) { return ((i * 5) % 6) * Math.PI / 3; }
 function vicino(i, d) { for (var j = 0; j < i; j++) { var X = x[i] - x[j], Y = y[i] - y[j]; if (X * X + Y * Y < d * d) return true; } return false; }
 D.fasi = function (c, subito) { var tot = (c.S || 0) + (c.L || 0) + (c.G || 0) + (c.C || 0); if (subito || tot !== D.n) { D.metti(c); return; } voglio = { S: c.S || 0, L: c.L || 0, G: c.G || 0, C: c.C || 0 }; };
 D.arrivato = function () { var c = conti(); return !voglio || FASI.every(function (k) { return c[k] === voglio[k]; }); };

 function forze() {
  var n = D.n, i, j, tetto = galla ? fondoS() + alza + 0.3 : 1e9; for (i = 0; i < n; i++) { ax[i] = 0; ay[i] = f[i] !== 1 ? 0 : y[i] > tetto && y[i] < tetto + 1.2 ? -30 : -D.peso; }
  for (i = 0; i < n; i++) {
   var xi = x[i], yi = y[i], fi = f[i], X = 0, Y = 0;
   for (j = i + 1; j < n; j++) {
    var dx = xi - x[j]; if (dx > 2.5 || dx < -2.5) continue; var dy = yi - y[j], r2 = dx * dx + dy * dy; if (r2 > 6.25) continue;
    var fj = f[j]; if (fi === 0 && fj === 0) continue; // il reticolo è già tenuto fermo dalle molle
    var att = fi === 2 || fj === 2 ? 0 : galla && (fi === 0 || fj === 0) ? 0.35 : fi === 3 || fj === 3 ? 0.25 : 1; if (att === 0 && r2 > 1.26) continue; if (r2 < 0.72) r2 = 0.72;
    var q = 1 / r2, s = q * q * q, F = 24 * q * s * (2 * s - att), gx = F * dx, gy = F * dy; X += gx; Y += gy; ax[j] -= gx; ay[j] -= gy;
   }
   ax[i] += X; ay[i] += Y; if (fi === 0) { ax[i] += 130 * (sx[i] - xi); ay[i] += 130 * (sy[i] + alza - yi); }
  }
 }
 function sotto(dt) {
  var n = D.n, i, e = [0, 0, 0, 0], m = [0, 0, 0, 0]; if (galla) { if (giro++ % 12 === 0) meta = vaSu(); alza += L.limita(meta - alza, -1.6 * dt, 1.6 * dt); } forze();
  for (i = 0; i < n; i++) { vx[i] += ax[i] * dt; vy[i] += ay[i] * dt; var v2 = vx[i] * vx[i] + vy[i] * vy[i]; if (v2 > 49) { var z = 7 / Math.sqrt(v2); vx[i] *= z; vy[i] *= z; v2 = 49; } e[f[i]] += v2 / 2; m[f[i]]++; }
  var k = [1, 1, 1, 1]; for (i = 0; i < 4; i++) if (m[i]) k[i] = L.limita(Math.sqrt(1 + dt * 2.5 * (D.T[FASI[i]] / Math.max(1e-4, e[i] / m[i]) - 1)), 0.85, 1.15);
  for (i = 0; i < n; i++) {
   vx[i] *= k[f[i]]; vy[i] *= k[f[i]]; x[i] += vx[i] * dt; y[i] += vy[i] * dt; if (f[i] === 0) a[i] += (angolo(i) - a[i]) * dt * 3; else a[i] += w[i] * dt; eta[i] += dt;
   if (x[i] < 0.5) { x[i] = 0.5; if (vx[i] < 0) vx[i] = -vx[i]; } else if (x[i] > D.lx - 0.5) { x[i] = D.lx - 0.5; if (vx[i] > 0) vx[i] = -vx[i]; }
   if (y[i] < 0.5) { y[i] = 0.5; if (vy[i] < 0) vy[i] = -vy[i]; } else if (y[i] > D.ly - 0.5) { y[i] = D.ly - 0.5; if (vy[i] > 0) vy[i] = -vy[i]; }
   if (f[i] === 1 && rnd() < dt * 0.35) lancia(i); // urti con le pareti alla temperatura del bagno: il liquido non si blocca
  }
 }
 /* quota della superficie del liquido (o del solido) vicino a X */
 D.pelo = function (X) { var h = 0, i, k = 0, S = []; for (i = 0; i < D.n; i++) if (f[i] < 2 && (X === undefined || Math.abs(x[i] - X) < 1.6)) S.push(y[i]); S.sort(function (p, q) { return q - p; }); for (; k < S.length; k++) { h = S[k]; if (k + 1 >= S.length || S[k] - S[k + 1] < 1.3) break; } return S.length ? h + 0.5 : 0; };
 D.acqua = function (X) { var c = conti(); return !c.L ? 0 : galla && c.S ? Math.max(0.6, fondoS() + alza - 0.15) : D.pelo(X); };
 function evapora() { var b = -1, bv = -1e9, i; for (i = 0; i < D.n; i++) if (f[i] === 1) { var v = y[i] + rnd() * 1.6; if (v > bv) { bv = v; b = i; } } if (b < 0) return false; volaVia(b); D.conta.ev++; return true; }
 function volaVia(b) { if (galla && f[b] === 1) { var t = -1, i; for (i = 0; i < D.n; i++) if (f[i] === 0 && y[i] > t) t = y[i]; if (t > y[b]) y[b] = Math.min(D.ly - 0.5, t + 0.9); } f[b] = 2; eta[b] = 0; lancia(b); vy[b] = Math.abs(vy[b]) + 1.2; }
 function condensa() { var b = -1, bv = 1e9, i; for (i = 0; i < D.n; i++) if (f[i] === 2 && eta[i] > 0.6) { var v = y[i] - 0.4 * (vy[i] < 0 ? 1 : 0) + rnd() * 0.8; if (v < bv) { bv = v; b = i; } } if (b < 0) return false; f[b] = 1; eta[b] = 0; lancia(b); vy[b] = -Math.abs(vy[b]) - 0.8; D.conta.co++; return true; }
 function fonde() { var b = -1, bv = -1e9, i; for (i = 0; i < D.n; i++) if (f[i] === 0) { var v = (galla ? -1 : 1) * sy[i] * 2 + Math.abs(sx[i] - D.lx / 2) * 0.35; if (v > bv) { bv = v; b = i; } } if (b < 0) return false; f[b] = 1; eta[b] = 0; lancia(b); return true; }
 function postoLibero(da) { var P = posti(D.n), i, u = {}; for (i = 0; i < D.n; i++) if (f[i] === 0) u[sx[i].toFixed(2) + '/' + sy[i].toFixed(2)] = 1; P = P.slice(0, D.n).filter(function (p) { return !u[p[0].toFixed(2) + '/' + p[1].toFixed(2)]; }); var v = galla && da === 1 ? -1 : 1; P.sort(function (p, q) { return v * (p[2] - q[2]) || Math.abs(p[0] - D.lx / 2) - Math.abs(q[0] - D.lx / 2); }); return P[0]; }
 function gela(da) { var p = postoLibero(da), b = -1, bd = 1e9, i; if (!p) return false; for (i = 0; i < D.n; i++) if (f[i] === da) { var d = (x[i] - p[0]) * (x[i] - p[0]) + (y[i] - p[1] - alza) * (y[i] - p[1] - alza); if (d < bd) { bd = d; b = i; } } if (b < 0) return false; f[b] = 0; eta[b] = 0; sx[b] = p[0]; sy[b] = p[1]; vx[b] = vy[b] = 0; return true; }
 function sublima() { var b = -1, bv = -1e9, i; for (i = 0; i < D.n; i++) if (f[i] === 0) { var v = sy[i] + 0.2 * Math.abs(sx[i] - D.lx / 2); if (v > bv) { bv = v; b = i; } } if (b < 0) return false; volaVia(b); return true; }
 /* una molecola passa dalla fase p alla fase q */
 function cambia(p, q) {
  if (p === 0 && q === 1) return fonde(); if (p === 1 && q === 2) return evapora(); if (p === 2 && q === 1) return condensa(); if (p === 0 && q === 2) return sublima(); if (q === 0) return gela(p);
  var b = -1, i; for (i = 0; i < D.n; i++) if (f[i] === p && (b < 0 || rnd() < 0.2)) b = i; if (b < 0) return false; f[b] = q; eta[b] = 0; lancia(b); return true;
 }
 function aggiusta() { // una sola conversione verso i conti voluti
  var c = conti(), p = -1, q = -1, mp = 0, mq = 0, k; for (k = 0; k < 4; k++) { var d = c[FASI[k]] - voglio[FASI[k]]; if (d > mp) { mp = d; p = k; } if (-d > mq) { mq = -d; q = k; } } return p >= 0 && q >= 0 && cambia(p, q);
 }
 D.aggiusta = function (quante) { for (var i = 0; i < quante; i++) if (!voglio || !aggiusta()) break; };
 /* avanza di dt secondi veri */
 D.passo = function (dt) {
  if (!D.n) return; var k, passi = Math.max(1, Math.round(dt * 7 / DT)); if (voglio) { resto += dt * D.ritmo; while (resto >= 1) { resto--; if (!aggiusta()) { resto = 0; break; } } }
  if (D.scambi > 0) { resS += dt * D.scambi; while (resS >= 1) { resS--; var c = conti(); if (c.L > 1 && c.G > 0) { evapora(); condensa(); } } }
  for (k = 0; k < passi; k++) sotto(DT);
 };
 D.quieta = function (n) { for (var i = 0; i < n; i++) sotto(DT); };
 D.svuota = function () { D.n = 0; voglio = null; };
 /* disegna le molecole: q = {x0: sinistra, y0: fondo (in basso), u: quanto misura un diametro}, uno(i, X, Y, ang) */
 D.ogni = function (q, uno) { for (var i = 0; i < D.n; i++) uno(i, q.x0 + x[i] * q.u, q.y0 - y[i] * q.u, a[i]); };
 return D;
}

L.dinamica = dinamica;
if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
