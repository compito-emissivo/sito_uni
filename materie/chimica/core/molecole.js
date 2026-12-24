/* ChiMol: molecole, ioni e granelli di solido da disegnare nei laboratori di chimica (modelli a sfere piene, forme vere in proiezione).
 *  ChiMol.disegna(S, 'NO2', x, y, angolo, r)   r = raggio di un atomo "medio" in unità della scena
 *  ChiMol.massa('NO2'), ChiMol.info('NO2') → {m, r: raggio d'ingombro in unità di r}
 *  ChiMol.ione(S, 'Ag', '+', x, y, r)          pallina con scritta (soluzioni)
 *  ChiMol.granelli(S, n, colore, x, y, w)      mucchietto di solido (n granelli)
 * I nomi si possono scrivere anche con i pedici ('N₂O₄'). Le composizioni sono controllate in tests/molecole_test.js. */
(function (g) {
'use strict';
var EL = { H: ['#eef2ff', 0.62, 1.008], C: ['#7c86a3', 0.92, 12.011], N: ['#4a7dff', 0.9, 14.007], O: ['#ff5148', 0.88, 15.999], F: ['#8fe36b', 0.82, 18.998], Na: ['#b388ff', 1.0, 22.990], Mg: ['#8ff0b4', 1.0, 24.305], Al: ['#c3cbe0', 1.05, 26.982], P: ['#ff9a3c', 1.1, 30.974], S: ['#ffd93b', 1.08, 32.06], Cl: ['#39d353', 1.08, 35.45], K: ['#9a6bf0', 1.2, 39.098], Ca: ['#66d98f', 1.15, 40.078], Fe: ['#e0713a', 1.1, 55.845], Co: ['#ea7fb0', 1.1, 58.933], Ni: ['#58c46b', 1.1, 58.693], Cu: ['#d9824a', 1.1, 63.546], Zn: ['#9fb0d4', 1.1, 65.38], Br: ['#c4583a', 1.2, 79.904], Ag: ['#d3daea', 1.15, 107.87], I: ['#a45cf0', 1.35, 126.90], Ba: ['#37c492', 1.25, 137.33], Pb: ['#8391b8', 1.25, 207.2], Ar: ['#7fe3e8', 1.15, 39.948], He: ['#d9fbff', 0.7, 4.0026], Ne: ['#ffb3c7', 0.85, 20.180], Xe: ['#5fb7d6', 1.3, 131.29], Kr: ['#a7d8e8', 1.2, 83.798], Cr: ['#8aa0e8', 1.1, 51.996], Mn: ['#c07ee6', 1.1, 54.938], Li: ['#d77bff', 0.95, 6.94], Si: ['#d6b98c', 1.1, 28.085], B: ['#ffb5a0', 0.9, 10.81] };
/* atomi in ordine di disegno (dal fondo): [elemento, x, y] in unità di r */
var M = {
 H2: [['H', -0.45, 0], ['H', 0.45, 0]], He: [['He', 0, 0]], Ar: [['Ar', 0, 0]], Ne: [['Ne', 0, 0]], Kr: [['Kr', 0, 0]], Xe: [['Xe', 0, 0]],
 N2: [['N', -0.62, 0], ['N', 0.62, 0]], O2: [['O', -0.62, 0], ['O', 0.62, 0]], F2: [['F', -0.62, 0], ['F', 0.62, 0]], Cl2: [['Cl', -0.85, 0], ['Cl', 0.85, 0]], Br2: [['Br', -0.95, 0], ['Br', 0.95, 0]], I2: [['I', -1.05, 0], ['I', 1.05, 0]],
 HF: [['F', -0.2, 0], ['H', 0.72, 0]], HCl: [['Cl', -0.2, 0], ['H', 0.95, 0]], HBr: [['Br', -0.2, 0], ['H', 1.05, 0]], HI: [['I', -0.2, 0], ['H', 1.2, 0]], CO: [['C', -0.62, 0], ['O', 0.6, 0]], NO: [['N', -0.6, 0], ['O', 0.6, 0]],
 CO2: [['O', -1.2, 0], ['O', 1.2, 0], ['C', 0, 0]], N2O: [['N', -1.18, 0], ['O', 1.18, 0], ['N', 0, 0]], CS2: [['S', -1.4, 0], ['S', 1.4, 0], ['C', 0, 0]], HCN: [['H', -1.15, 0], ['N', 1.15, 0], ['C', 0, 0]],
 H2O: [['O', 0, -0.12], ['H', -0.74, 0.46], ['H', 0.74, 0.46]], H2S: [['S', 0, -0.15], ['H', -0.92, 0.62], ['H', 0.92, 0.62]], NO2: [['O', -1.1, 0.36], ['O', 1.1, 0.36], ['N', 0, -0.16]], SO2: [['O', -1.12, 0.52], ['O', 1.12, 0.52], ['S', 0, -0.2]], O3: [['O', -1.05, 0.46], ['O', 1.05, 0.46], ['O', 0, -0.2]], Cl2O: [['Cl', -1.12, 0.46], ['Cl', 1.12, 0.46], ['O', 0, -0.36]], OF2: [['F', -1.0, 0.46], ['F', 1.0, 0.46], ['O', 0, -0.22]],
 NH3: [['H', 0.05, -0.78], ['N', 0, 0], ['H', -0.82, 0.42], ['H', 0.82, 0.42]], PH3: [['H', 0.05, -0.95], ['P', 0, 0], ['H', -0.98, 0.5], ['H', 0.98, 0.5]], PCl3: [['Cl', 0, -1.18], ['P', 0, 0], ['Cl', -1.2, 0.62], ['Cl', 1.2, 0.62]], SO3: [['O', 0, -1.2], ['O', -1.06, 0.6], ['O', 1.06, 0.6], ['S', 0, 0]], BF3: [['F', 0, -1.15], ['F', -1.0, 0.58], ['F', 1.0, 0.58], ['B', 0, 0]], COCl2: [['O', 0, -1.15], ['Cl', -1.2, 0.68], ['Cl', 1.2, 0.68], ['C', 0, 0]],
 PCl5: [['Cl', 1.2, -0.62], ['Cl', 0, -1.62], ['Cl', 0, 1.62], ['P', 0, 0], ['Cl', 1.05, 0.85], ['Cl', -1.6, 0.05]],
 N2O4: [['O', -1.32, -0.98], ['O', -1.32, 0.98], ['O', 1.32, -0.98], ['O', 1.32, 0.98], ['N', -0.66, 0], ['N', 0.66, 0]],
 CH4: [['H', 0, -0.95], ['H', 0.92, 0.3], ['C', 0, 0], ['H', -0.92, 0.36], ['H', 0.2, 0.86]], CCl4: [['Cl', 0, -1.3], ['Cl', 1.22, 0.42], ['C', 0, 0], ['Cl', -1.22, 0.5], ['Cl', 0.22, 1.12]],
 C2H4: [['H', -1.25, -0.85], ['H', 1.25, -0.85], ['C', -0.62, 0], ['C', 0.62, 0], ['H', -1.25, 0.85], ['H', 1.25, 0.85]], C2H2: [['H', -1.7, 0], ['H', 1.7, 0], ['C', -0.58, 0], ['C', 0.58, 0]], C2H6: [['H', -1.35, -0.8], ['H', 1.35, -0.8], ['C', -0.68, 0], ['C', 0.68, 0], ['H', -1.55, 0.35], ['H', 1.55, 0.35], ['H', -0.75, 0.95], ['H', 0.75, 0.95]],
 C3H8: [['H', -2.1, -0.5], ['H', 2.1, -0.5], ['H', 0, -1.15], ['C', -1.2, 0.22], ['C', 1.2, 0.22], ['C', 0, -0.32], ['H', -1.5, 1.1], ['H', 1.5, 1.1], ['H', -2.0, 0.5], ['H', 2.0, 0.5], ['H', 0.1, 0.55]], C4H10: [['H', -2.7, -0.4], ['H', 2.7, 0.4], ['C', -1.8, 0.25], ['C', -0.6, -0.3], ['C', 0.6, 0.3], ['C', 1.8, -0.25], ['H', -1.9, 1.15], ['H', -2.5, 0.65], ['H', -0.7, -1.2], ['H', -0.35, 0.5], ['H', 0.35, -0.5], ['H', 0.7, 1.2], ['H', 1.9, -1.15], ['H', 2.5, -0.65]],
 H2O2: [['O', -0.6, 0], ['O', 0.6, 0], ['H', -1.05, -0.72], ['H', 1.05, 0.72]], HNO3: [['O', -1.05, -0.62], ['O', 1.05, -0.62], ['O', 0, 1.15], ['N', 0, 0], ['H', 0.8, 1.45]], H2SO4: [['O', 0, -1.25], ['O', 0.4, 1.2], ['S', 0, 0], ['O', -1.22, 0.25], ['O', 1.22, 0.1], ['H', -1.75, -0.35], ['H', 1.8, 0.65]], CH3OH: [['H', -1.1, -0.7], ['H', -1.35, 0.35], ['C', -0.6, 0], ['O', 0.62, 0], ['H', -0.55, 0.9], ['H', 1.15, -0.62]], C2H5OH: [['H', -1.9, -0.55], ['H', -0.1, -1.1], ['C', -1.1, 0.1], ['C', 0, -0.35], ['O', 1.1, 0.2], ['H', -1.35, 1.0], ['H', -1.75, 0.5], ['H', 0.1, 0.55], ['H', 1.75, -0.35]], C6H6: null,
 C3H6O: [['H', -2.0, -0.2], ['H', 2.0, -0.2], ['O', 0, -1.35], ['C', 0, -0.2], ['C', -1.25, 0.45], ['C', 1.25, 0.45], ['H', -1.95, 1.05], ['H', 1.95, 1.05], ['H', -0.95, 1.35], ['H', 0.95, 1.35]], C4H10O: [['H', -3.15, -0.15], ['H', 3.15, -0.15], ['C', -2.3, 0.3], ['C', 2.3, 0.3], ['C', -1.15, -0.4], ['C', 1.15, -0.4], ['O', 0, 0.35], ['H', -2.6, 1.2], ['H', 2.6, 1.2], ['H', -1.75, 0.95], ['H', 1.75, 0.95], ['H', -1.45, -1.3], ['H', 1.45, -1.3], ['H', -0.75, -1.15], ['H', 0.75, -1.15]],
 CH3CHO: [['H', -1.55, -0.62], ['H', -1.55, 0.72], ['C', -0.85, 0.05], ['C', 0.45, -0.35], ['O', 1.45, 0.4], ['H', 0.6, -1.3], ['H', -0.7, 0.92]], C3H8O3: [['H', -2.0, -0.62], ['H', 2.0, -0.62], ['H', -0.35, -1.2], ['C', -1.2, 0.1], ['C', 1.2, 0.1], ['C', 0, -0.4], ['O', -1.55, 1.3], ['O', 1.55, 1.3], ['O', 0.45, -1.62], ['H', -0.6, 0.75], ['H', 0.6, 0.75], ['H', -2.35, 1.5], ['H', 2.35, 1.5], ['H', 1.2, -1.85]], C6H12O6: null,
 'H3O+': [['H', 0.02, -0.8], ['O', 0, 0], ['H', -0.78, 0.42], ['H', 0.78, 0.42]], 'OH-': [['O', -0.15, 0], ['H', 0.72, 0]], 'NO3-': [['O', 0, -1.15], ['O', -1.0, 0.58], ['O', 1.0, 0.58], ['N', 0, 0]], 'NH4+': [['H', 0, -0.9], ['H', 0.86, 0.3], ['N', 0, 0], ['H', -0.86, 0.34], ['H', 0.18, 0.82]]
};
(function () { var A = []; for (var i = 0; i < 6; i++) { var a = Math.PI / 3 * i + Math.PI / 6; A.push(['H', Math.cos(a) * 2.05, Math.sin(a) * 2.05]); } for (i = 0; i < 6; i++) { a = Math.PI / 3 * i + Math.PI / 6; A.push(['C', Math.cos(a) * 1.18, Math.sin(a) * 1.18]); } M.C6H6 = A;
 // glucosio, forma ad anello: un O e cinque C nell'anello, quattro OH, un CH₂OH e gli altri H verso l'interno
 var B = [], F = [], C6; for (i = 0; i < 6; i++) { a = Math.PI / 3 * i - Math.PI / 6; var c = Math.cos(a), s = Math.sin(a); F.push([i ? 'C' : 'O', c * 1.5, s * 1.5]); if (!i) continue; if (i === 5) { C6 = [c * 2.7, s * 2.7]; B.push(['H', C6[0] - 0.85, C6[1] - 0.35], ['H', C6[0] + 0.1, C6[1] - 0.95], ['C', C6[0], C6[1]], ['O', C6[0] + 1.15, C6[1] - 0.2], ['H', C6[0] + 1.9, C6[1] + 0.2]); } else { B.push(['O', c * 2.75, s * 2.75], ['H', c * 3.45 - s * 0.4, s * 3.45 + c * 0.4]); } F.push(['H', c * 0.78, s * 0.78]); }
 M.C6H12O6 = B.concat(F); })();
var PED = '₀₁₂₃₄₅₆₇₈₉';
function ascii(f) { return String(f).replace(/[₀-₉]/g, function (c) { return PED.indexOf(c); }).replace(/⁺/g, '+').replace(/⁻/g, '-'); }
function conta(f) { var c = {}; (M[ascii(f)] || []).forEach(function (a) { c[a[0]] = (c[a[0]] || 0) + 1; }); return c; }
function massa(f) { var c = conta(f), m = 0; for (var k in c) m += EL[k][2] * c[k]; return m; }
function info(f) { var A = M[ascii(f)], r = 0; if (!A) return null; A.forEach(function (a) { r = Math.max(r, Math.hypot(a[1], a[2]) + EL[a[0]][1]); }); return { m: massa(f), r: r }; }
/* le molecole si disegnano una volta su un canvas a parte e poi si copiano: così ne girano centinaia senza rallentare */
var cache = {};
function figura(f, r, dens) {
 var k = f + '|' + Math.round(r * dens * 4); if (cache[k]) return cache[k];
 var A = M[f], R = info(f).r * r + 1.5, c = g.document.createElement('canvas'), n = Math.ceil(2 * R * dens); c.width = c.height = n; var x = c.getContext('2d'); x.setTransform(dens, 0, 0, dens, n / 2, n / 2);
 A.forEach(function (a) { var ra = EL[a[0]][1] * r; g.Lab.ogg.sfera(x, a[1] * r, a[2] * r, ra, EL[a[0]][0]); x.strokeStyle = 'rgba(6,10,24,.45)'; x.lineWidth = Math.max(0.6, r * 0.07); x.beginPath(); x.arc(a[1] * r, a[2] * r, ra, 0, 7); x.stroke(); });
 cache[k] = { c: c, l: n / dens }; return cache[k];
}
function densita(S) { var t = S.x.getTransform ? S.x.getTransform() : { a: 2 }; return Math.max(1, Math.hypot(t.a, t.b || 0)); }
function disegna(S, f, x, y, ang, r) {
 f = ascii(f); if (!M[f]) { g.Lab.ogg.sfera(S.x, x, y, r, '#9fb4ff'); return; }
 var F = figura(f, r, S.k * Math.min(g.devicePixelRatio || 1, 3)), c = S.x; c.save(); c.translate(x, y); if (ang) c.rotate(ang); c.drawImage(F.c, -F.l / 2, -F.l / 2, F.l, F.l); c.restore();
}
function ione(S, simbolo, carica, x, y, r, col) {
 var c = col || (EL[simbolo] ? EL[simbolo][0] : '#9fb4ff'), p = g.Lab.ogg.parti(c), lum = (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]); g.Lab.ogg.sfera(S.x, x, y, r, c); S.x.strokeStyle = 'rgba(6,10,24,.5)'; S.x.lineWidth = 1; S.x.beginPath(); S.x.arc(x, y, r, 0, 7); S.x.stroke();
 if (r * S.k >= 8.5) S.scrivi(simbolo + (carica ? '^{' + carica + '}' : ''), x, y, { a: 'center', b: 'middle', d: Math.min(r * 0.82, 14), p: 700, c: lum > 124 ? '#0a1024' : '#fff', o: lum > 124 ? null : 'rgba(8,14,34,.85)' });
}
/* mucchietto di n granelli dentro la larghezza w, base in y: cresce come un cono finché tocca le pareti, poi sale. L'ordine dei posti è fisso, così togliendone uno sparisce solo l'ultimo */
var POSTI = {};
function posti(n, w, r) {
 var passo = r * 1.72, max = Math.max(1, Math.floor(w / passo)), k = max + '/' + r, P = POSTI[k];
 if (!P) { P = []; for (var i = 0; i < 40; i++) for (var j = 0; j < max; j++) { var c = j - (max - 1) / 2; P.push([c * passo + (i % 2 ? passo * 0.12 : 0), -r - i * passo * 0.88, i + 0.42 * Math.abs(c) + 0.001 * j]); } P.sort(function (a, b) { return a[2] - b[2]; }); POSTI[k] = P; }
 return P.slice(0, n);
}
function granelli(S, n, col, x, y, w, r) { r = r || 6; var P = posti(n, w, r); P.forEach(function (p, i) { var c = S.x; c.save(); c.translate(x + p[0], y + p[1]); c.rotate(((i * 37) % 11) / 11 * 0.9); c.fillStyle = col; c.strokeStyle = 'rgba(6,10,24,.55)'; c.lineWidth = 1; S.tondo(-r, -r, 2 * r, 2 * r, r * 0.45); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-r * 0.6, -r * 0.65, r * 0.7, r * 0.35); c.restore(); }); return P; }
/* solidi e metalli senza molecole: si disegnano come granelli del loro colore */
var SOLIDI = { C: '#5d657f', Fe: '#8d96ad', Mg: '#c6cfe0', Al: '#c3cbe0', Zn: '#a7b4cf', S: '#ffd93b', P4: '#ffb070', Fe2O3: '#b8533a', MgO: '#eef2ff', Al2O3: '#e4e9f7', CaO: '#e9ecf4', 'Ca(OH)2': '#dfe6ee', CaCO3: '#d9d3c4', NH4Cl: '#e8edff', NH4NO3: '#eef1ff', NaCl: '#f1f4ff', KCl: '#e9e4ff', X: '#338ced', Y: '#e76624', Z: '#00a888' };
/* mezza larghezza e mezza altezza della figura, in unità di r */
var ING = {};
function ingombro(f) { if (!ING[f]) { var A = M[f] || [['', 0, 0]], a = 0, b = 0; A.forEach(function (q) { var e = q[0] ? EL[q[0]][1] : 1; a = Math.max(a, Math.abs(q[1]) + e); b = Math.max(b, Math.abs(q[2]) + e); }); ING[f] = [a, b]; } return ING[f]; }
function voce(f) { f = ascii(f).replace(/\((g|l|s|aq)\)$/, ''); return f; }
/* molecole appoggiate in fila su una linea: comp = [[formula, quante]], al centro in x, base in y, larghezza w, raggio r. Una frazione è una molecola sbiadita con la sua parte piena.
 * o = {max: quante al più, alfa, h: altezza libera}. Restituisce l'altezza occupata */
function fila(S, comp, x, y, w, r, o) {
 o = o || {}; var L = [], tot = 0; comp.forEach(function (q) { tot += Math.ceil(Math.abs(q[1]) - 1e-9); }); var f0 = Math.min(1, (o.max || 24) / Math.max(1, tot));
 comp.forEach(function (q) { var f = voce(q[0]), n = Math.abs(q[1]), i = ingombro(f), m = f0 < 1 ? Math.max(1, Math.round(n * f0)) : n; for (var k = 0; k < Math.ceil(m - 1e-9); k++) L.push({ f: f, p: Math.min(1, m - k), R: i[0] * r, A: i[1] * r }); });
 var R0 = [], R = null; L.forEach(function (q) { if (!R || R.w + 2 * q.R + 3 > w) { R = { w: 0, h: 0, L: [] }; R0.push(R); } R.w += 2 * q.R + 3; R.h = Math.max(R.h, 2 * q.A); R.L.push(q); });
 var H = R0.reduce(function (a, q) { return a + q.h + 3; }, 0); if (o.h && H > o.h && r > 2.2) return fila(S, comp, x, y, w, r * 0.86, o);
 var c = S.x, yy = y, a0 = c.globalAlpha * (o.alfa == null ? 1 : o.alfa);
 R0.forEach(function (q) { var xx = x - q.w / 2; q.L.forEach(function (m) { var X = xx + m.R + 1.5, Y = yy - q.h / 2; xx += 2 * m.R + 3; c.save(); c.globalAlpha = a0;
  function una() { if (info(m.f)) disegna(S, m.f, X, Y, 0, r); else { c.translate(X, Y); c.fillStyle = SOLIDI[m.f] || '#aeb9d6'; c.strokeStyle = 'rgba(6,10,24,.55)'; c.lineWidth = 1; S.tondo(-r, -r, 2 * r, 2 * r, r * 0.45); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-r * 0.6, -r * 0.65, r * 0.7, r * 0.3); } }
  if (m.p < 0.999) { c.save(); c.globalAlpha = a0 * 0.28; una(); c.restore(); c.beginPath(); c.rect(X - m.R - 1, Y - m.R - 1, (2 * m.R + 2) * m.p, 2 * m.R + 2); c.clip(); } una(); c.restore(); }); yy -= q.h + 3; });
 return H;
}
/* legenda: molecola e nome in fila. voci = [[formula, scritta]]; o = {x, y, w} */
g.ChiMol = { EL: EL, M: M, ascii: ascii, conta: conta, massa: massa, info: info, disegna: disegna, ione: ione, granelli: granelli, posti: posti, fila: fila, SOLIDI: SOLIDI, densita: densita, colore: function (e) { return EL[e] ? EL[e][0] : '#9fb4ff'; } };
if (typeof module !== 'undefined') module.exports = g.ChiMol;
})(typeof window !== 'undefined' ? window : globalThis);
