/* Laboratorio delle entalpie di reazione (B5): atomi contati, somme e formazioni rifatte qui, risultati di slide e compiti, domande rilette dal testo. */
'use strict';
var B = require('../materie/chimica/b5/lab_hess.js')._core, ok = 0, ko = 0, PED = '₀₁₂₃₄₅₆₇₈₉';
function t(n, c) { if (c) ok++; else { ko++; if (ko < 40) console.log('FALLITO: ' + n); } }
function vic(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-9) * Math.abs(b) + 1e-6); }
function atomi(f) {
 f = f.replace(/\((s|l|g|aq|grafite|diamante)\)$/, ''); var i = 0;
 function num() { var s = ''; while (i < f.length && PED.indexOf(f[i]) >= 0) s += PED.indexOf(f[i++]); return s ? +s : 1; }
 function pezzo() { var o = {}, k, m, n; while (i < f.length && f[i] !== ')') { if (f[i] === '(') { i++; m = pezzo(); i++; n = num(); for (k in m) o[k] = (o[k] || 0) + m[k] * n; } else { m = /^[A-Z][a-z]?/.exec(f.slice(i)); if (!m) throw new Error('formula ' + f); i += m[0].length; o[m[0]] = (o[m[0]] || 0) + num(); } } return o; }
 return pezzo();
}
var PA = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, Mg: 24.305, Fe: 55.845, Ca: 40.078, Cl: 35.45 };
function massa(f) { var a = atomi(f), m = 0; for (var k in a) m += PA[k] * a[k]; return m; }
function pari(r) { var tot = {}, s, a, k; for (s in r) { a = atomi(s); for (k in a) tot[k] = (tot[k] || 0) + a[k] * r[s]; } return Object.keys(tot).every(function (x) { return Math.abs(tot[x]) < 1e-9; }); }
function n(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-')); }
/* legge "6 C + ½ O₂ → …" */
function leggi(T) { var o = {}; T.trim().split(' → ').forEach(function (l, v) { l.split(' + ').forEach(function (x) { var m = /^(?:(\d+)\/(\d+) |(½) |(\d+) )?(\S+)$/.exec(x.trim()); if (!m) throw new Error('non leggo ' + x); var c = m[1] ? m[1] / m[2] : m[3] ? 0.5 : m[4] ? +m[4] : 1; o[m[5]] = (o[m[5]] || 0) + (v ? c : -c); }); }); return o; }
function uguali(a, b) { var k = Object.keys(a).concat(Object.keys(b)); return k.every(function (s) { return Math.abs((a[s] || 0) - (b[s] || 0)) < 1e-9; }); }

/* 1) problemi di Hess: tutto bilanciato, la soluzione dà la reazione cercata e il numero del compito */
var ATTESI = { 'slide 23': -110.5, 'slide 22': -46.05, libro: -1268.04, 'P5.3': -47.8, 'P5.4': -671, 'P5.5': -1249.1, 'P5.12 a': 66.4, 'P5.12 b': 33.2, 'P5.12 b2': 9.2 };
B.PROBLEMI.forEach(function (p) {
 t('cercata bilanciata ' + p.id, pari(p.ob)); p.r.forEach(function (q, i) { t('carta ' + (i + 1) + ' bilanciata ' + p.id, pari(q[0])); });
 var c = B.combina(p, p.k); t('soluzione ' + p.id, c.ok && uguali(c.netta, p.ob)); vic('ΔH ' + p.id, c.dH, ATTESI[p.id]); t('scritta riletta ' + p.id, uguali(leggi(B.scritta(p.ob)), p.ob)); t('sommata riletta ' + p.id, B.scritta(c.netta) === B.scritta(p.ob));
 t('segno contrario: non va', !B.combina(p, p.k.map(function (x) { return -x; })).ok); t('nessuna carta', B.combina(p, p.k.map(function () { return 0; })).vuota);
 t('svolgimento ' + p.id, !/NaN|undefined/.test(B.metodoSomma(p, p.k).join(' ')) && B.metodoSomma(p, p.k).slice(-1)[0].indexOf(String(ATTESI[p.id]).replace('-', '−').replace('.', ',')) > 0);
 /* percorso sui livelli, anche con carte sbagliate */
 [p.k, p.r.map(function () { return 1; }), p.r.map(function (x, i) { return i % 2 ? -2 : 1.5; })].forEach(function (K) {
  var V = B.percorso(p, K), usate = K.filter(Boolean).length, z = B.combina(p, K); t('un livello per carta', V.length === usate + 1); vic('ultimo livello ' + p.id, V[V.length - 1].H, z.dH);
  t('mai quantità negative', V.every(function (q) { return Object.keys(q.c).every(function (s) { return q.c[s] > 0; }); })); var d = {}; [1, -1].forEach(function (v) { var c = V[v > 0 ? V.length - 1 : 0].c; for (var s in c) d[s] = (d[s] || 0) + v * c[s]; }); t('fine meno inizio = somma', uguali(d, z.netta));
  function conta(c) { var o = {}; for (var s in c) { var a = atomi(s); for (var k in a) o[k] = (o[k] || 0) + a[k] * c[s]; } return o; } t('atomi conservati lungo il percorso', V.every(function (q) { return uguali(conta(q.c), conta(V[0].c)); }));
  t('niente spettatori messi per sbaglio in partenza', Object.keys(V[0].c).every(function (s) { return V.some(function (q) { return !(q.c[s] > 1e-9); }); }));
 });
});
/* le combustioni del libro e quelle dei compiti sono coerenti con la strada delle formazioni */
vic('CO dalle formazioni', B.combina(B.prob('slide 23'), [1, -1]).dH, -110.5); vic('kcal → kJ', -47.8 * 4.184, -200, 0.0001);

/* 2) entalpie di formazione: bilanciate, masse molari rifatte, valori uguali a quelli del testo, ΔH rifatto */
var TAB = { 'CH₃OH(l)': -238.6, 'CO₂(g)': -393.5, 'H₂O(l)': -285.9, 'NH₃(g)': -46.19, 'NO(g)': 90.37, 'H₂O(g)': -241.8, 'H₂O₂(l)': -187.6, 'NH₄Cl(s)': -315.4, 'HCl(g)': -92.3, 'Fe₂O₃(s)': -822.2, 'CO(g)': -110.5, 'CaO(s)': -635.5, 'Ca(OH)₂(s)': -986.59 };
var RIS = { 'slide 31': -891.1, 'P5.6': -2046.15, 'P5.1': -979.6, metanolo: -726.7, ammoniaca: -904.56, h2o2: -196.6, nh4cl: 176.91, altoforno: -26.8, calce: -65.19 };
B.FORMAZIONI.forEach(function (f) {
 var r = B.mappa(f), H = 0; t('bilanciata ' + f.id, pari(r)); vic('massa molare ' + f.id, f.M, massa(f.s[0][0]), 0.0002); f.s.forEach(function (x) { H += x[1] * x[2]; if (!/^(slide 31|P5)/.test(f.id)) t('valore di tabella ' + x[0], (TAB[x[0]] || 0) === x[2]); t('zero solo agli elementi ' + x[0], (x[2] === 0) === (Object.keys(atomi(x[0])).length === 1)); });
 vic('ΔH ' + f.id, B.dHform(f).dH, H); vic('risultato atteso ' + f.id, H, RIS[f.id]); t('svolgimento ' + f.id, !/NaN|undefined/.test(B.metodoForma(f, undefined, 10).join(' ')));
 var acq = f.s.filter(function (x) { return x[1] > 0 && /^H₂O\(/.test(x[0]); })[0]; if (acq) { var d = B.dHform(f, true).dH - B.dHform(f, false).dH; vic('liquida o vapore ' + f.id, d, 44.1 * acq[1]); }
});
vic('salto liquido-vapore', B.VAP, -241.8 + 285.9);
(function () { var d = require('fs').readFileSync(__dirname + '/../materie/chimica/b5/problemi.js', 'utf8'); ['-824', '-601.2', '-103.85', '-74.9', '-1655', '-2826.7', '-326.7', '-278.9', '180.5', '-114.1', '-57.2'].forEach(function (x) { t('dato ' + x + ' nel compito', d.indexOf(x) >= 0 || d.indexOf(x.replace('-', '−').replace('.', ',')) >= 0); }); })();

/* 3) altra temperatura: reazione bilanciata, integrale di ΔCp fatto a pezzetti */
B.TEMPERATURE.forEach(function (x) {
 if (x.s) { var r = {}; x.s.forEach(function (q) { r[q[0]] = q[1]; }); t('bilanciata ' + x.id, pari(r)); t('scritta ' + x.id, uguali(leggi(x.t), r)); }
 [298.15, 398.15, 700].forEach(function (T) { var k = B.kirch(x, T), dc = x.s ? x.s.reduce(function (a, q) { return a + q[1] * q[2]; }, 0) : x.dCp, H = x.dH, N = 1000; for (var i = 0; i < N; i++) H += dc * (T - 298.15) / N / 1000; vic('Kirchhoff ' + x.id + ' ' + T, k.dH, H, 1e-8); vic('ΔCp ' + x.id, k.dCp, dc); }); t('svolgimento ' + x.id, !/NaN|undefined/.test(B.metodoT(x, 500).join(' ')));
});
vic('appunti p. 192', B.kirch(B.temp('appunti'), 398.15).dH, -95.22);

/* 4) molecole nuove della figura: composizione giusta */
(function () { global.Lab = global.Lab || require('../js/lab/lab.js'); require('../materie/chimica/core/molecole.js'); var M = globalThis.ChiMol; [['CH₃CHO', 44.053], ['C₃H₈O₃', 92.094], ['C₆H₁₂O₆', 180.156]].forEach(function (d) { vic('molecola ' + d[0], M.massa(d[0]), d[1], 0.0002); }); })();

/* 5) domande rilette dal testo */
var sem = 11, visti = {}; function rnd() { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; }
for (var k = 0; k < 9000; k++) {
 var q = B.domanda(rnd), T = q.testo, m, a, b, r, i; visti[q.tipo] = (visti[q.tipo] || 0) + 1;
 t('testi ' + q.tipo, q.spiega && !/NaN|undefined|Infinity/.test(T + q.spiega + JSON.stringify(q.opzioni || ''))); t('strumento ' + q.tipo, ['hess', 'formaz', 'kirch'].indexOf(q.sotto) >= 0); if (q.opzioni) t('una sola giusta', q.opzioni.filter(function (o) { return o[0] === q.giusta; }).length === 1 && q.opzioni.length >= 3);
 if (q.tipo === 'scala') { m = /^(.+) ha ΔH = ([+−][\d,]+) (kJ|kcal)\. Quanto vale ΔH per (.+)\?$/.exec(T); a = leggi(m[1]); b = leggi(m[4]); r = null; for (i in a) { if (r === null) r = b[i] / a[i]; t('multipla', Math.abs(b[i] - r * a[i]) < 1e-9); } vic('scala', q.numero, r * n(m[2])); t('unità', q.unita === m[3]); }
 else if (q.tipo === 'reale' || q.tipo === 'catena') {
  m = /^Dati: (.+)\. Quanto vale ΔH di (.+)\?$/.exec(T); var C = m[1].split('; ').map(function (x) { var z = /^\(\d\) (.+), ΔH[₁₂]? = ([+−][\d,]+) (kJ|kcal)$/.exec(x); return [leggi(z[1]), n(z[2])]; }), ob = leggi(m[2]), trovato = null;
  var V = [-6, -4, -3, -2, -1, -0.5, 0, 0.5, 1, 2, 3, 4, 6]; (function cerca(j, s, H) { if (trovato !== null) return; if (j === C.length) { if (uguali(s, ob)) trovato = H; return; } V.forEach(function (c) { if (trovato !== null) return; var z = {}, u; for (u in s) z[u] = s[u]; for (u in C[j][0]) z[u] = (z[u] || 0) + c * C[j][0][u]; cerca(j + 1, z, H + c * C[j][1]); }); })(0, {}, 0);
  t('combinazione trovata ' + q.tipo, trovato !== null); vic(q.tipo, q.numero, trovato);
 } else if (q.tipo === 'forma') { m = /^(.+?)\. Con ΔHf° \(kJ\/mol\): (.+), quanto vale/.exec(T); a = leggi(m[1]); b = {}; m[2].split(', ').forEach(function (x) { var z = /^(\S+) (−?[\d,]+)$/.exec(x); b[z[1]] = n(z[2]); }); r = 0; for (i in a) { t('dato presente ' + i, b[i] !== undefined || Object.keys(atomi(i)).length === 1); r += a[i] * (b[i] || 0); } vic('forma', q.numero, r); }
 else if (q.tipo === 'calore') { m = /^(.+) ha ΔH° = (−?[\d,]+) kJ\. Quanto calore (cedono|assorbono) (\d+) g di (\S+) \(M = ([\d,]+) g/.exec(T); a = leggi(m[1]); for (i in a) if (i.indexOf(m[5]) === 0 && i.replace(/\((g|l|s)\)$/, '') === m[5]) r = Math.abs(a[i]); vic('calore', q.numero, m[4] / massa(m[5]) / r * Math.abs(n(m[2])), 0.001); t('verso del calore', (n(m[2]) < 0) === (m[3] === 'cedono')); vic('M scritta', n(m[6]), massa(m[5]), 0.0004); }
 else if (q.tipo === 'incognita') { m = /^(.+) ha ΔH° = (−?[\d,]+) kJ\. .* di (\S+)\?$/.exec(T); a = leggi(m[1]); t('combustione bilanciata', pari(a)); vic('incognita', q.numero, a['CO₂(g)'] * -393.5 + a['H₂O(l)'] * -285.9 - n(m[2])); }
 else if (q.tipo === 'zero') { a = q.opzioni.filter(function (o) { return o[0] === q.giusta; })[0][1]; t('elemento nella forma stabile', ['O₂(g)', 'C(grafite)', 'H₂(g)', 'Br₂(l)', 'N₂(g)', 'Fe(s)'].indexOf(a) >= 0); t('le altre no', q.opzioni.every(function (o) { return o[0] === q.giusta || ['O₂(g)', 'C(grafite)', 'H₂(g)', 'Br₂(l)', 'N₂(g)', 'Fe(s)'].indexOf(o[1]) < 0; })); }
 else if (q.tipo === 'fase') t('fase', q.giusta === (/propano/.test(T) ? 'p' : 'l'));
 else if (q.tipo === 'kirch') { m = /= ([+−][\d,]+) kJ e ΔCp = ([+−][\d,]+) J\/K\. .* a ([\d,]+) K\?$/.exec(T); vic('kirch', q.numero, n(m[1]) + n(m[2]) * (n(m[3]) - 298.15) / 1000); }
 else if (q.tipo === 'kirsegno') t('kirsegno', q.giusta === (/maggiore/.test(T) ? 's' : 'g')); else t('tipo sconosciuto ' + q.tipo, false);
}
t('tutti i tipi escono', Object.keys(visti).length === 10);
console.log(ko ? ko + ' FALLITI su ' + (ok + ko) : ok + ' test OK'); process.exit(ko ? 1 : 0);
