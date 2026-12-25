/* Prova di "Vera grandezza da una vista sola" (materie/disegno/b2/lab_vera.js): semicorde, figura vera, sezione che gira nello spazio e misure prese dai
 * testi delle domande. Cilindro e piano sono riscritti da capo: Y² + Z² = r² e la traccia per il centro, inclinata di al. */
'use strict';
var L = require('../materie/disegno/b2/lab_vera.js'), C = L._core, S = require('../materie/disegno/core/solidi.js'), SITO = {}, fs = require('fs'), path = require('path');
var ok = 0, ko = 0; function T(c, n) { if (c) ok++; else { ko++; if (ko < 25) console.log('KO ' + n); } }
function circa(a, b, t) { return Math.abs(a - b) <= (t || 1e-9); }
function dist(a, b) { return Math.sqrt(a.reduce(function (s, x, i) { return s + (x - b[i]) * (x - b[i]); }, 0)); }
function num(t) { return +t.replace(',', '.'); }
function scritto(t, v) { return circa(num(t), v, Math.abs(v) < 100 ? 0.0052 : 0.052); } // nei testi due decimali, uno solo da 100 in su
/* mezza larghezza del cilindro alla quota z, per bisezione sull'appartenenza al cilindro */
function larga(r, z) { var a = 0, b = r + 1, i; if (z * z > r * r) return 0; for (i = 0; i < 60; i++) { var m = (a + b) / 2; if (m * m + z * z <= r * r) a = m; else b = m; } return a; }

var GR = Math.PI / 180, casi = Object.keys(C.COMPITI).map(function (k) { var e = Object.assign({}, C.COMPITI[k].e); e.off = e.off || C.lontana(e); return [k, e]; }), i;
for (i = 0; i < 300; i++) casi.push(['generato', C.genVista()]);
for (i = 0; i < 150; i++) { var q = { r: 15 + Math.floor(Math.random() * 16), L: 120, al: (30 + Math.floor(Math.random() * 46)) * GR }; q.off = C.lontana(q); casi.push(['cursori', q]); }
casi.forEach(function (x) {
 var nome = x[0], e = x[1], c = Math.cos(e.al), k = Math.sin(e.al), H = C.mezzo(e), b = C.boxVista(e); T(circa(H * k, e.r), nome + ': semiasse maggiore');
 [-1, -0.83, -0.4, 0, 0.25, 0.6, 0.97, 1].forEach(function (f) {
  var s = f * H, w = C.semicorda(e, s), p = C.traccia(e, s), z = p[1]; T(circa(p[0] * k, p[1] * c) && circa(Math.hypot(p[0], p[1]), Math.abs(s)), nome + ': P fuori dalla traccia'); T(circa(w, larga(e.r, Math.min(e.r, Math.abs(z)) * (z < 0 ? -1 : 1)), 1e-4), nome + ': semicorda a ' + z);
  /* figura sul foglio: la corda è perpendicolare alla traccia, il suo centro a distanza off, ed è lunga come nello spazio */
  var A = C.suVera(e, s, w), B = C.suVera(e, s, -w), M = C.suVera(e, s, 0); T(circa(dist(A, B), 2 * w) && circa(dist(M, p), e.off) && circa((M[0] - p[0]) * c + (M[1] - p[1]) * k, 0, 1e-9) && circa((A[0] - B[0]) * c + (A[1] - B[1]) * k, 0, 1e-9), nome + ': corda riportata male');
  /* la parte già fatta va dal vertice fino alla corda e non oltre */
  var Q = C.percorsa(e, s); T(circa(dist(Q[0], [s, w]), 0, 1e-6) || circa(dist(Q[0], [s, -w]), 0, 1e-6), nome + ': la figura fatta non arriva alla corda'); T(circa(dist(Q[Q.length - 1], [s, -Q[0][1]]), 0, 1e-6) && circa(Q[40][0], -H, 1e-9), nome + ': figura fatta non simmetrica'); T(Q.every(function (y) { return y[0] <= s + 1e-9 && circa((y[0] * k) * (y[0] * k) + y[1] * y[1], e.r * e.r, 1e-6); }), nome + ': figura fatta fuori dall\'ellisse');
  /* la sezione che gira: al suo posto sta sul cilindro e sul piano, le distanze non cambiano mai, alla fine sta sul foglio dove la si disegna */
  var P0 = C.gira(e, s, w, 0); T(circa(P0[1] * P0[1] + P0[2] * P0[2], e.r * e.r, 1e-6) && circa(P0[0] * k, P0[2] * c), nome + ': sezione nello spazio fuori posto');
  [0, 0.3, 0.5, 0.8, 1].forEach(function (t) { T(circa(dist(C.gira(e, s, w, t), C.gira(e, 0.3 * H, -w, t)), Math.hypot(s - 0.3 * H, 2 * w), 1e-9), nome + ': girando si deforma'); }); var P1 = C.gira(e, s, w, 1); T(circa(P1[1], 0) && circa(P1[0], A[0]) && circa(P1[2], A[1]), nome + ': la sezione girata non combacia con il foglio');
 });
 /* la figura vera sta fuori dalla vista e dentro il foglio */
 var E = C.ellisseVera(e, 180).map(function (y) { return C.suVera(e, y[0], y[1]); }); T(E.every(function (p) { return Math.abs(p[0]) > e.L / 2 || Math.abs(p[1]) > e.r; }), nome + ': figura vera sopra la vista (r ' + e.r + ', al ' + e.al / GR + ', off ' + e.off + ')'); T(E.every(function (p) { return p[0] > b[0] && p[0] < b[2] && p[1] > b[1] && p[1] < b[3]; }), nome + ': figura vera fuori dal foglio');
 /* i passi scritti: distanza, semicorda e assi */
 [0.1, 0.6, -0.8, 0.93].forEach(function (f) { var s = f * H, z = Math.abs(s * k), t = C.spiega(e, s), a = t[0].match(/sta a ([\d,]+) mm/), m = t[1].match(/√\(([\d,]+)² − ([\d,]+)²\) = ([\d,]+) mm/), n = t[2].match(/riporta ([\d,]+) mm/), u = t[3].match(/⌀ = ([\d,]+) mm, maggiore ([\d,]+)\/sen ([\d,]+)° = ([\d,]+) mm/); T(a && circa(num(a[1]), z, 0.0051), nome + ': ' + t[0]); T(m && num(m[1]) === e.r && circa(num(m[2]), z, 0.0051) && circa(num(m[3]), larga(e.r, z), 0.0052) && n && n[1] === m[3], nome + ': ' + t[1]); T(u && num(u[1]) === 2 * e.r && num(u[2]) === 2 * e.r && circa(num(u[3]) * GR, e.al, 1e-4) && scritto(u[4], 2 * e.r / Math.sin(num(u[3]) * GR)), nome + ': ' + t[3]); });
 if (nome === 'generato') { T(e.st.length === 3 && new Set(e.st).size === 3 && e.st.every(function (s) { return Math.abs(s) < H - 1; }), 'punti da mettere'); e.st.forEach(function (s) { T(circa(C.semicorda(e, s) * 2, Math.round(C.semicorda(e, s) * 2), 1e-6), 'semicorda non comoda'); }); }
});

/* il pezzo tagliato del 3D: resta quello che sta sotto la traccia, e visto lungo la normale al piano il taglio ha gli assi giusti */
casi.slice(0, 3).concat(casi.slice(10, 16)).forEach(function (x) {
 var e = x[1], c = Math.cos(e.al), k = Math.sin(e.al), v = S.vista(C.resto(e), { l: [k, 0, -c], r: [c, 0, k], u: [0, -1, 0] }, { soloVisibili: true }), P = []; v.curve.concat(v.archi || []).forEach(function (q) { (q.p || []).forEach(function (p) { P.push(p); }); });
 var su = P.filter(function (p) { return circa(Math.pow(p[0] * k, 2) + p[1] * p[1], e.r * e.r, 0.2); }); T(su.length > 20, x[0] + ': contorno del taglio non trovato (' + P.length + ' punti)'); T(circa(Math.max.apply(null, su.map(function (p) { return Math.abs(p[0]); })), C.mezzo(e), 0.3) && circa(Math.max.apply(null, su.map(function (p) { return Math.abs(p[1]); })), e.r, 0.1), x[0] + ': assi del taglio nel 3D');
});

/* le misure dei compiti sono quelle dei testi */
var testo = fs.readFileSync(path.join(__dirname, '../materie/disegno/b2/dati.js'), 'utf8'), ris = fs.readFileSync(path.join(__dirname, '../materie/disegno/b2/risposte.js'), 'utf8'), K = C.COMPITI; function riga(t, id) { return t.split('\n').filter(function (r) { return r.indexOf("'" + id + "':") >= 0; })[0] || ''; }
var a = riga(testo, 'b2-Q8.2').match(/⌀(\d+), piano A-A a (\d+)°.*\/sen 30° = (\d+) mm/), b = riga(testo, 'b2-Q8.3').match(/⌀(\d+) visto di lato.*è a (\d+) mm dall.*= (\d+) mm/), d = riga(testo, 'b2-P1.5').match(/⌀(\d+) lungo (\d+) mm.*forma (\d+)°/), f = riga(ris, 'b2-P1.5').match(/Asse maggiore 50\/sen 40° = ([\d,]+) mm.*a (\d+) mm dall.*la semicorda è (\d+) mm, a (\d+) mm è (\d+) mm/);
T(a && 2 * K['b2-Q8.2'].e.r === +a[1] && circa(K['b2-Q8.2'].e.al, a[2] * GR) && circa(2 * C.mezzo(K['b2-Q8.2'].e), +a[3], 1e-9), 'Q8.2'); T(b && 2 * K['b2-Q8.3'].e.r === +b[1] && K['b2-Q8.3'].v === +b[2] && circa(C.semicorda(K['b2-Q8.3'].e, b[2] / Math.sin(K['b2-Q8.3'].e.al)), +b[3]), 'Q8.3');
T(d && 2 * K['b2-P1.5'].e.r === +d[1] && K['b2-P1.5'].e.L === +d[2] && circa(K['b2-P1.5'].e.al, d[3] * GR), 'P1.5'); T(f && circa(2 * C.mezzo(K['b2-P1.5'].e), num(f[1]), 0.0051) && circa(C.semicorda(K['b2-P1.5'].e, f[2] / Math.sin(40 * GR)), +f[3]) && circa(C.semicorda(K['b2-P1.5'].e, f[4] / Math.sin(40 * GR)), +f[5]), 'risposta P1.5');
console.log('lab_vera_disegno: ' + ok + ' OK, ' + ko + ' KO'); if (ko) process.exit(1);
