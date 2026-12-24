/* Laboratorio dell'energia libera (B5): atomi contati, ΔS e ΔG confrontati con le tabelle, punto d'arrivo ritrovato minimizzando G, domande rilette dal testo. */
'use strict';
var B = require('../materie/chimica/b5/lab_gibbs.js')._core, ok = 0, ko = 0, R = 8.314, PED = '₀₁₂₃₄₅₆₇₈₉';
function t(n, c) { if (c) ok++; else { ko++; if (ko < 40) console.log('FALLITO: ' + n); } }
function vic(n, a, b, e, ass) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-9) * Math.abs(b) + (ass || 1e-6)); }
function atomi(f) { var c = /⁺$/.test(f.replace(/\(\w+\)$/, '')) ? 1 : /⁻$/.test(f.replace(/\(\w+\)$/, '')) ? -1 : 0, o = { carica: c }, m, r = /([A-Z][a-z]?)([₀-₉]*)/g; f = f.replace(/\((s|l|g|aq|grafite|diamante)\)$/, ''); while ((m = r.exec(f))) o[m[1]] = (o[m[1]] || 0) + (m[2] ? +m[2].split('').map(function (x) { return PED.indexOf(x); }).join('') : 1); return o; }
function pari(s) { var tot = {}; s.forEach(function (q) { var a = atomi(q[0]); for (var k in a) tot[k] = (tot[k] || 0) + a[k] * q[1]; }); return Object.keys(tot).every(function (k) { return tot[k] === 0; }); }
function n(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-')); }
function leggi(T) { var o = []; T.trim().split(' → ').forEach(function (l, v) { l.split(' + ').forEach(function (x) { var m = /^(?:(\d+) )?(\S+)$/.exec(x.trim()); o.push([m[2], (v ? 1 : -1) * (m[1] ? +m[1] : 1)]); }); }); return o; }
/* tabelle della slide 16 riscritte a parte (S° p. 11, ΔGf° p. 21) */
var S = { 'H₂(g)': 130.7, 'N₂(g)': 191.6, 'O₂(g)': 205.2, 'O₃(g)': 238.9, 'I₂(s)': 116.1, 'H₂O(g)': 188.8, 'H₂O(l)': 70.0, 'H₂O₂(l)': 109.6, 'CO(g)': 197.7, 'CO₂(g)': 213.8, 'NH₃(g)': 192.8, 'NO(g)': 210.8, 'NO₂(g)': 240.1, 'N₂O₄(g)': 304.3, 'SO₂(g)': 248.2, 'SO₃(g)': 256.8, 'HI(g)': 206.6, 'C(grafite)': 5.7, 'C(diamante)': 2.4, 'Fe(s)': 27.3, 'Fe₂O₃(s)': 87.4, 'CaO(s)': 38.1, 'CaCO₃(s)': 91.7, 'CH₄(g)': 186.3, 'C₂H₆(g)': 229.6, 'C₂H₄(g)': 219.6, 'C₆H₆(l)': 173.3, 'CH₃OH(l)': 126.8, 'NaCl(s)': 72.1, 'Al(s)': 28.3, 'Cl₂(g)': 223.1, 'Br₂(l)': 152.2, 'S(s)': 32.1, 'MgO(s)': 27.0, 'N₂O(g)': 219.9, 'C₆H₁₂O₆(s)': 212 };
var G = { 'H₂O(g)': -228.6, 'H₂O(l)': -237.1, 'H₂O₂(l)': -120.4, 'O₃(g)': 163.2, 'CO(g)': -137.2, 'CO₂(g)': -394.4, 'NO(g)': 86.5, 'NO₂(g)': 51.3, 'N₂O₄(g)': 97.9, 'NH₃(g)': -16.4, 'SO₂(g)': -300.1, 'SO₃(g)': -371.1, 'HI(g)': 1.7, 'C(diamante)': 2.9, 'CaO(s)': -603.3, 'CaCO₃(s)': -1129.1, 'Fe₂O₃(s)': -742.2, 'CH₄(g)': -50.3, 'C₂H₆(g)': -31.9, 'C₂H₄(g)': 68.4 }, EL = ['H₂(g)', 'N₂(g)', 'O₂(g)', 'I₂(s)', 'C(grafite)', 'Fe(s)']; EL.forEach(function (e) { G[e] = 0; });
function som(s, tab) { return s.reduce(function (a, q) { return a + q[1] * tab[q[0]]; }, 0); }
Object.keys(B.S0).forEach(function (k) { t('S° ' + k, B.S0[k] === S[k]); }); Object.keys(B.GF).forEach(function (k) { t('ΔGf° ' + k, B.GF[k] === G[k]); });

/* 1) processi: bilanciati, ΔS e ΔG d'accordo con le tabelle */
B.PROCESSI.forEach(function (p) {
 t('bilanciato ' + p.id, pari(p.s)); if (p.s.every(function (q) { return S[q[0]] !== undefined; }) && p.id !== 'congela') vic('ΔS ' + p.id, p.dS, som(p.s, S), 0.004, 0.06);
 if (p.s.every(function (q) { return G[q[0]] !== undefined; })) vic('ΔG a 298 K contro le ΔGf° ' + p.id, p.dH - 0.29815 * p.dS, som(p.s, G), 0.004, 1.2);
 var i = B.inverti(p); t('inverso', pari(i.s) && i.dH === -p.dH && i.dS === -p.dS && B.scritta(B.inverti(i).s) === B.scritta(p.s) && p.inv === undefined); t('scritta riletta ' + p.id, JSON.stringify(leggi(B.scritta(p.s)).map(String).sort()) === JSON.stringify(p.s.map(String).sort()));
 [p.T[0], p.T0, (p.T[0] + p.T[1]) / 2, p.T[1]].forEach(function (T) {
  [p, i].forEach(function (z) {
   var g = z.dH - T * z.dS / 1000, a = B.arrivo(z, T); vic('ΔG', B.dG(z.dH, z.dS, T), g); var u = B.universo(z.dH, z.dS, T); vic('ΔG = −TΔS_tot', -T * u.tot / 1000, g, 1e-9); vic('ambiente', u.amb, -z.dH * 1000 / T);
   var gas = z.s.filter(function (q) { return /\(g\)$/.test(q[0]); });
   if (gas.length < 2) { t('fasi pure: tutto o niente ' + p.id + ' ' + T, a === null ? Math.abs(g) < 0.002 * Math.abs(z.dH) : a === (g < 0 ? 1 : 0)); return; }
   // energia libera della miscela (in unità RT): minimo cercato per confronto
   function GG(x) { var tot = 0, e = x * g * 1000 / (R * T); var N = gas.map(function (q) { var v = q[1] < 0 ? -q[1] * (1 - x) : q[1] * x; tot += v; return v; }); N.forEach(function (v) { if (v > 0) e += v * Math.log(v / tot); }); return e; }
   var lo = 0, hi = 1, f = (Math.sqrt(5) - 1) / 2; for (var k = 0; k < 90; k++) { var c = hi - f * (hi - lo), d = lo + f * (hi - lo); if (GG(c) < GG(d)) hi = d; else lo = c; } vic('minimo di G ' + p.id + ' ' + Math.round(T), a, (lo + hi) / 2, 0, 1e-4);
  }); });
 t('svolgimenti ' + p.id, !/NaN|undefined|Infinity/.test(B.metodoG(p, p.T0).concat(B.metodoU(p, p.T0)).join(' ')));
});
vic('P5.15 inversione', B.Tinv(178.3, 160.5), 1110.9, 1e-4); vic('P5.16 inversione', B.Tinv(-92.2, -198.7), 464, 1e-3); vic('acqua a −10 °C', B.dG(-6.007, -21.99, 263.15) * 1000, -220, 0.002); vic('NH₄NO₃ a 25 °C', B.dG(28.05, 108.72, 298), -4.35, 0.001);
t('casi del corso', B.caso(-393.5, 2.9) === 'sempre' && B.caso(2802.5, -259.6) === 'mai' && B.caso(28.05, 108.72) === 'alta' && B.caso(-43.9, -118.8) === 'bassa'); t('niente inversione', B.Tinv(-10, 5) === null && B.Tinv(10, -5) === null && B.Tinv(5, 0) === null);

/* 2) reazioni delle tabelle */
B.REAZIONI.forEach(function (r) { t('bilanciata ' + r.id, pari(r.s)); vic('ΔS° ' + r.id, B.somme(r.s, B.S0).d, som(r.s, S)); vic('ΔG° ' + r.id, B.somme(r.s, B.GF).d, som(r.s, G)); vic('Δn gas', B.dnGas(r.s), r.s.reduce(function (a, q) { return a + (/\(g\)$/.test(q[0]) ? q[1] : 0); }, 0)); t('testi ' + r.id, !/NaN|undefined/.test(B.metodoS(r).join(' '))); });
t('sfida: il ΔS° più negativo', B.REAZIONI.slice().sort(function (a, b) { return som(a.s, S) - som(b.s, S); })[0].id === 'metano');
B.LIQUIDI.forEach(function (l) { vic('Trouton o quasi ' + l[0], 1000 * l[1] / l[2], 92, 0.21); });

/* 3) domande rilette dal testo */
var sem = 23, visti = {}; function rnd() { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; }
for (var k = 0; k < 9000; k++) {
 var q = B.domanda(rnd), T = q.testo, m, a, b, r, i; visti[q.tipo] = (visti[q.tipo] || 0) + 1;
 t('testi ' + q.tipo, q.spiega && !/NaN|undefined|Infinity/.test(T + q.spiega + JSON.stringify(q.opzioni || ''))); t('strumento ' + q.tipo, ['gcasi', 'gcalc', 'transiz', 'univ', 'entr'].indexOf(q.sotto) >= 0); if (q.opzioni) t('una sola giusta', q.opzioni.filter(function (o) { return o[0] === q.giusta; }).length === 1);
 if (q.tipo === 'caso') { a = /ΔH° < 0/.test(T); b = /ΔS° > 0/.test(T); t('caso', q.giusta === (a && b ? 'sempre' : a ? 'bassa' : b ? 'alta' : 'mai')); }
 else if (q.tipo === 'versoT' || q.tipo === 'dG' || q.tipo === 'Tinv') { m = /ΔH° = ([+−][\d,]+) kJ/.exec(T); a = n(m[1]); b = n(/ΔS° = ([+−][\d,]+) J/.exec(T)[1]); if (q.tipo === 'Tinv') { vic('Tinv', q.numero, 1000 * a / b); t('esiste', q.numero > 0); } else { r = +/ (\d+) K/.exec(T)[1]; i = a - r * b / 1000; if (q.tipo === 'dG') vic('dG', q.numero, i); else t('versoT', q.giusta === (Math.abs(i) < 1e-6 ? 'e' : i < 0 ? 's' : 'n') && (Math.abs(i) < 1e-6 || Math.abs(i) > 5)); } }
 else if (q.tipo === 'dGf' || q.tipo === 'dS0') { m = /^(.+?)\. Con [^:]+: (.+)\. Quanto vale/.exec(T); a = {}; m[2].split(', ').forEach(function (x) { var z = /^(\S+) (−?[\d,]+)$/.exec(x); a[z[1]] = n(z[2]); }); r = leggi(m[1]); r.forEach(function (x) { if (q.tipo === 'dS0' || EL.indexOf(x[0]) < 0) t('dato ' + x[0], a[x[0]] !== undefined); }); vic(q.tipo, q.numero, r.reduce(function (s, x) { return s + x[1] * (a[x[0]] || 0); }, 0)); }
 else if (q.tipo === 'segnoS') { r = leggi(/segno ha ΔS° di (.+)\?$/.exec(T)[1]); i = r.reduce(function (s, x) { return s + (/\(g\)$/.test(x[0]) ? x[1] : 0); }, 0); t('segnoS', q.giusta === (i > 0 ? 'p' : i < 0 ? 'm' : 'z')); b = som(r, S); t('la regola funziona ' + T, i ? b * i > 0 && Math.abs(b) > 80 : Math.abs(b) < 26); }
 else if (q.tipo === 'maxS') { a = q.opzioni.slice().sort(function (x, y) { return S[y[1]] - S[x[1]]; }); t('maxS', (/alta\?/.test(T) ? a[0] : a[2])[0] === q.giusta && S[a[0][1]] - S[a[1][1]] > 15 && S[a[1][1]] - S[a[2][1]] > 15); }
 else if (q.tipo === 'Teb') { a = n(/evaporazione è ([\d,]+) kJ/.exec(T)[1]); b = n(/ΔS° è ([\d,]+) J/.exec(T)[1]); vic('Teb', q.numero, 1000 * a / b); }
 else if (q.tipo === 'dSvap') { a = n(/bolle a (−?[\d,]+) °C/.exec(T)[1]) + 273.15; b = n(/evaporazione ([\d,]+) kJ/.exec(T)[1]); vic('dSvap', q.numero, 1000 * b / a, 0.0004); }
 else if (q.tipo === 'gela') { a = n(/^A (−?\d+) °C/.exec(T)[1]); b = /fonde/.test(T); t('gela', q.giusta === (a === 0 ? 'z' : (a < 0) === !b ? 'm' : 'p')); }
 else if (q.tipo === 'dSamb') { m = / a (\d+) K ha ΔH = ([+−][\d,]+) kJ/.exec(T); vic('dSamb', q.numero, -1000 * n(m[2]) / m[1]); }
 else if (q.tipo === 'dStot') { m = /^A (\d+) K .* ΔH = ([+−][\d,]+) kJ e ΔS del sistema = ([+−][\d,]+) J/.exec(T); vic('dStot', q.numero, n(m[3]) - 1000 * n(m[2]) / m[1]); }
 else if (q.tipo === 'vero') t('vero', q.giusta === (/assorbe calore può/.test(T) ? 'v' : 'f')); else t('tipo sconosciuto ' + q.tipo, false);
}
t('tutti i tipi escono', Object.keys(visti).length === 14);
console.log(ko ? ko + ' FALLITI su ' + (ok + ko) : ok + ' test OK'); process.exit(ko ? 1 : 0);
