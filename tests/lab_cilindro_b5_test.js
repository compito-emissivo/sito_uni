/* Laboratorio del gas nel cilindro (B5): bilanci, integrali e formule rifatti qui da zero, risultati di slide e compiti, domande rilette dal testo. */
'use strict';
var B = require('../materie/chimica/b5/lab_cilindro.js')._core, ok = 0, ko = 0, R = 8.314;
function t(n, c) { if (c) ok++; else { ko++; if (ko < 40) console.log('FALLITO: ' + n); } }
function vic(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-9) * Math.abs(b) + 1e-9); }

/* 1) riscaldamento: energia conservata, gas ideale */
B.GAS.forEach(function (G) { [0.5, 1, 3].forEach(function (n) { [-1200, 800, 4000].forEach(function (q) { var s = B.scalda(n, G.cv, q); vic('V costante', n * G.cv * s.dTv, q); vic('P costante: q = ΔU + PΔV', n * G.cv * s.dTp + n * R * s.dTp, q); vic('ΔU a P costante', s.dUp, n * G.cv * s.dTp); vic('w', s.wp, -n * R * s.dTp); vic('ΔH a P costante', s.dHp, n * (G.cv + R) * s.dTp); vic('ΔH a V costante', s.dHv, n * (G.cv + R) * s.dTv); t('si scalda meno a P costante', Math.abs(s.dTp) < Math.abs(s.dTv)); }); }); });
/* valori di cp noti a 25 °C: He 20,8; N₂ 29,1; CO₂ 37,1 */
[['He', 20.79], ['N2', 29.12], ['CO2', 37.13]].forEach(function (d) { vic('cp ' + d[0], B.GAS.filter(function (x) { return x.id === d[0]; })[0].cv + R, d[1], 0.002); });

/* 2) espansioni: somma dei gradini fatta con volumi e pressioni, in L·atm; limite reversibile per integrazione numerica */
[[5, 298, 10, 1], [2, 300, 8, 2], [1, 400, 1, 6]].forEach(function (d) {
 var n = d[0], T = d[1], Pi = d[2], Pf = d[3], c = n * 0.08206 * T;
 [1, 2, 5, 16, 40].forEach(function (N) { var w = 0, Pv = Pi; for (var k = 1; k <= N; k++) { var P = Pi + (Pf - Pi) * k / N; w -= P * (c / P - c / Pv) * 101.325; Pv = P; } vic('lavoro a gradini ' + d + ' N ' + N, B.lavoro(n, T, Pi, Pf, N), w, 2e-4); });
 var s = 0, M = 20000, a = c / Pi, b = c / Pf; for (var j = 0; j < M; j++) { var v = a + (b - a) * (j + 0.5) / M; s -= c / v * (b - a) / M * 101.325; } vic('lavoro reversibile ' + d, B.lavoro(n, T, Pi, Pf, Infinity), s, 3e-4);
 var ant = -1e18; [1, 2, 4, 8, 16, 40].forEach(function (N) { var W = -B.lavoro(n, T, Pi, Pf, N); t('più pesi, più lavoro reso (o meno speso)', W > ant); ant = W; }); t('mai meglio del reversibile', -B.lavoro(n, T, Pi, Pf, 40) < -B.lavoro(n, T, Pi, Pf, Infinity));
 [1, 3, 10, Infinity].forEach(function (N) { var e = B.entropie(n, T, Pi, Pf, N); vic('ΔS del gas non dipende dal percorso', e.sis, n * R * Math.log(Pi / Pf)); vic('ambiente', e.amb, -e.q / T); t('secondo principio', N === Infinity ? Math.abs(e.tot) < 1e-9 : e.tot > 0); });
});
/* stato a metà strada: le quantità parziali si sommano */
(function () { var a = B.entropie(5, 298, 10, 1, 4, 2); vic('P dopo 2 pesi su 4', a.P, 5.5); vic('V', a.V, 5 * 0.08206 * 298 / 5.5); t('zero passi: niente', B.entropie(5, 298, 10, 1, 4, 0).w === 0 && B.entropie(5, 298, 10, 1, Infinity, 0).w === 0); })();
(function () { var N = B.minimoPassi(0.9, 10, 1); t('minimo di pesi', B.lavoro(1, 300, 10, 1, N) / B.lavoro(1, 300, 10, 1, Infinity) >= 0.9 && B.lavoro(1, 300, 10, 1, N - 1) / B.lavoro(1, 300, 10, 1, Infinity) < 0.9); })();

/* 3) reazioni: atomi bilanciati, Δn contato dal testo della reazione, ΔH dalle entalpie di formazione delle slide */
var HF = { 'CO': -110.5, 'CO₂': -393.5, 'NH₃': -46.19, 'HCl': -92.30, 'NO₂': 33.8, 'N₂O₄': 9.67, 'N₂O': 81.57, 'CH₄': -74.848, 'H₂O(l)': -285.9, 'CaO(s)': -635.5 }, PED = '₀₁₂₃₄₅₆₇₈₉';
function lato(s) { return s.split(' + ').map(function (x) { var m = /^(?:(\d+)\/(\d+) |(½) |(\d+) )?(.+)$/.exec(x.trim()); return { c: m[1] ? m[1] / m[2] : m[3] ? 0.5 : m[4] ? +m[4] : 1, f: m[5].replace('(grafite)', '(s)') }; }); }
function atomi(f) { var o = {}, r = /([A-Z][a-z]?)([₀-₉]*)/g, m; f = f.replace(/\((s|l|g)\)/, ''); while ((m = r.exec(f))) o[m[1]] = (o[m[1]] || 0) + (m[2] ? +m[2].split('').map(function (c) { return PED.indexOf(c); }).join('') : 1); return o; }
function gas(x) { return !/\((s|l)\)$/.test(x.f); }
B.REAZIONI.forEach(function (r) {
 var p = r.t.split(' → '), s = lato(p[0]), d = lato(p[1]), tot = {}; s.forEach(function (x) { var a = atomi(x.f); for (var k in a) tot[k] = (tot[k] || 0) + a[k] * x.c; }); d.forEach(function (x) { var a = atomi(x.f); for (var k in a) tot[k] = (tot[k] || 0) - a[k] * x.c; }); t('bilanciata ' + r.t, Object.keys(tot).every(function (k) { return Math.abs(tot[k]) < 1e-9; }));
 function n(l) { return l.filter(gas).reduce(function (a, x) { return a + x.c; }, 0); } var dn = n(d) - n(s), z = B.reazione(r, 298); vic('Δn ' + r.id, z.dn, dn); vic('ΔU ' + r.id, z.dU, r.dH - R * 298 * dn / 1000); vic('w ' + r.id, z.w, -R * 298 * dn / 1000);
 s.filter(gas).forEach(function (x) { var f = x.f.replace(/[₀-₉]/g, function (c) { return PED.indexOf(c); }); vic('molecole ' + f + ' in ' + r.id, r.da[f] / r.mol, x.c); }); d.filter(gas).forEach(function (x) { var f = x.f.replace(/[₀-₉]/g, function (c) { return PED.indexOf(c); }); vic('molecole ' + f + ' in ' + r.id, r.a[f] / r.mol, x.c); });
 var tutto = s.concat(d).every(function (x) { return HF[x.f] !== undefined || /^(N₂|H₂|O₂|Cl₂|C\(s\))$/.test(x.f); }); if (tutto) { var H = 0; d.forEach(function (x) { H += x.c * (HF[x.f] || 0); }); s.forEach(function (x) { H -= x.c * (HF[x.f] || 0); }); t('ΔH di ' + r.t + ' dalla tabella: ' + H, Math.abs(H - r.dH) < 1.6); }
});

/* 4) slide e compiti */
(function () { var a = B.entropie(5, 298, 10, 1, Infinity), b = B.entropie(5, 298, 10, 1, 1); vic('slide 27 w rev', a.w / 1000, -28.5, 0.002); vic('slide 27 ΔS', a.sis, 95.7, 0.001); vic('slide 27 w irr', b.w / 1000, -11.1, 0.006); vic('slide 27 ΔS amb', b.amb, -37.2, 0.007); vic('slide 27 ΔS tot', b.tot, 58.5, 0.005); vic('ΔU libro NH₃', B.reazione(B.rx('nh3'), 298).dU, -87.27, 0.0002); vic('P5.13 a', B.reazione(B.rx('bz'), 298).dU, -3263.3, 1e-4); vic('P5.8 c', B.reazione(B.rx('ch4'), 298).dU, -886.1, 1e-4); })();
(function () { var d = require('fs').readFileSync(__dirname + '/../materie/chimica/b5/problemi.js', 'utf8'); B.COMPITI.forEach(function (c) { if (c.id[0] === 'P') t('problema ' + c.id, d.indexOf(c.id.split(' ')[0]) >= 0); if (c.r) t('reazione di ' + c.id, !!B.rx(c.r)); }); })();

/* 5) domande rilette dal testo */
function n(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-')); }
var sem = 5, visti = {}; function rnd() { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; }
for (var k = 0; k < 8000; k++) {
 var q = B.domanda(rnd), T = q.testo, m, a, b, r; visti[q.tipo] = (visti[q.tipo] || 0) + 1;
 t('testi ' + q.tipo, q.spiega && !/NaN|undefined|Infinity/.test(T + q.spiega + JSON.stringify(q.opzioni || ''))); t('strumento ' + q.tipo, ['segni', 'cpcv', 'espans', 'dhdu'].indexOf(q.sotto) >= 0); if (q.opzioni) t('una sola giusta', q.opzioni.filter(function (o) { return o[0] === q.giusta; }).length === 1);
 if (q.tipo === 'dU') { m = /(assorbe|cede) (\d+) J di calore e (si espande compiendo|viene compresso con) (\d+) J/.exec(T); vic('dU', q.numero, (m[1] === 'assorbe' ? 1 : -1) * m[2] + (/espande/.test(m[3]) ? -1 : 1) * m[4]); }
 else if (q.tipo === 'segno') t('segno', q.giusta === (/espande|cede calore/.test(T) ? '-' : /compresso|assorbe/.test(T) ? '+' : '0'));
 else if (q.tipo === 'wPV') { m = /da (\d+) L a (\d+) L .* di ([\d,]+) atm/.exec(T); vic('wPV', q.numero, -n(m[3]) * (m[2] - m[1]) * 101.3, 0.001); }
 else if (q.tipo === 'dT') { m = /^(\d) mol .*cv = ([\d,]+) J.*ricevono (\d+) J a (\S+) costante/.exec(T); vic('dT', q.numero, m[3] / (m[1] * (n(m[2]) + (m[4] === 'pressione' ? R : 0))), 0.003); }
 else if (q.tipo === 'qserve') { m = /scaldare di (\d+) K (\d) mol .*cv = ([\d,]+) J.* a (\S+) costante/.exec(T); vic('qserve', q.numero, m[1] * m[2] * (n(m[3]) + (m[4] === 'pressione' ? R : 0)), 0.003); }
 else if (q.tipo === 'chi') t('chi', q.giusta === (/serve più calore/.test(T) ? 'P' : 'V'));
 else if (q.tipo === 'wrev') { m = /^(\d) mol .* a (\d+) K costanti passano da (\d+) a (\d+) atm/.exec(T); vic('wrev', q.numero, -m[1] * R * m[2] * Math.log(m[3] / m[4]) / 1000); }
 else if (q.tipo === 'wirr') { m = /^(\d) mol .* a (\d+) K costanti passano da (\d+) a (\d+) atm/.exec(T); a = m[1] * 0.08206 * m[2]; vic('wirr', q.numero, -m[4] * (a / m[4] - a / m[3]) * 0.101325, 0.0005); }
 else if (q.tipo === 'dSsis') { m = /^(\d) mol .* passano da (\d+) a (\d+) atm/.exec(T); vic('dSsis', q.numero, m[1] * R * Math.log(m[2] / m[3])); }
 else if (q.tipo === 'dStot') { m = /^(\d) mol .* passano da (\d+) a (\d+) atm in un colpo solo contro (\d+) atm/.exec(T); t('contro la P finale', m[3] === m[4]); vic('dStot', q.numero, m[1] * R * (Math.log(m[2] / m[3]) - (1 - m[3] / m[2]))); }
 else if (q.tipo === 'confronto') t('confronto', q.giusta === (/Il ΔS del gas/.test(T) ? '=' : /lavoro/.test(T) ? 'r' : 'i'));
 else if (/^(dn|dUr|piu)$/.test(q.tipo)) {
  r = B.REAZIONI.filter(function (x) { return T.indexOf(x.t) === 0; })[0]; m = r.t.split(' → '); a = lato(m[1]).filter(gas).reduce(function (s, x) { return s + x.c; }, 0) - lato(m[0]).filter(gas).reduce(function (s, x) { return s + x.c; }, 0);
  if (q.tipo === 'dn') vic('dn', q.numero, a); else if (q.tipo === 'dUr') { b = n(/ΔH° = (−?[\d,]+) kJ/.exec(T)[1]); vic('dUr ' + r.id, q.numero, b - a * R * 0.298, 0.0002); } else t('piu', r.dH < 0 && q.giusta === (a < 0 ? 'm' : a > 0 ? 'p' : '='));
 } else if (q.tipo === 'qV') t('qV', q.giusta === (/volume costante/.test(T) ? 'U' : 'H')); else t('tipo sconosciuto ' + q.tipo, false);
}
t('15 tipi di domanda', Object.keys(visti).length === 15);
B.GAS.forEach(function (G) { B.metodoScalda(G, 1, 900).concat(B.metodoScalda(G, 2, -900), B.metodoBilancio(100, -50), B.metodoBilancio(0, 0), B.metodoEspandi(2, 300, 1, 4)).forEach(function (r) { t('passo', r && !/NaN|undefined|Infinity/.test(r)); }); }); B.REAZIONI.forEach(function (r) { B.metodoReagisci(r).forEach(function (s) { t('passo ' + r.id, !/NaN|undefined|Infinity/.test(s)); }); });

console.log(ko ? ko + ' FALLITI su ' + (ok + ko) : ok + ' test OK'); process.exit(ko ? 1 : 0);
