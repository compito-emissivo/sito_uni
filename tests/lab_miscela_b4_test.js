/* Laboratorio delle miscele (B4): Dalton, paratia, gas raccolto sull'acqua e volumi di reazione rifatti da capo; domande rilette dal testo. */
'use strict';
var L = require('../js/lab/lab.js'), B = require('../materie/chimica/b4/lab_miscela.js')._core, Mol = require('../materie/chimica/core/molecole.js'), ok = 0, ko = 0, R = 0.08206, K0 = 273.15;
function t(n, c) { if (c) ok++; else { ko++; if (ko < 40) console.log('FALLITO: ' + n); } }
function vic(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-9) * Math.abs(b) + 1e-12); }
var sem = 23; function rnd() { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; }
function n(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-')); }
function pulito(x) { return x && !/NaN|undefined|Infinity/.test(typeof x === 'string' ? x : JSON.stringify(x)); }
var F2 = {}, NOME = {}; B.GAS.forEach(function (G) { F2[G.f] = G; NOME[G.nome] = G; if (G.id !== 'C') vic('massa molare di ' + G.f, G.M, Mol.massa(G.id), 0.001); });

/* 1) Dalton */
for (var i = 0; i < 2000; i++) {
 var k = 2 + Math.floor(rnd() * 2), g = L.rimescola(B.GAS.slice(0, 8), rnd).slice(0, k), q = { V: 2 + rnd() * 48, T: 200 + rnd() * 400, comp: g.map(function (x) { return { g: x.id, n: 0.001 + rnd() * 3 }; }) }, o = B.miscela(q), sx = 0, sP = 0;
 o.c.forEach(function (c, j) { sx += c.x; sP += c.P; vic('P da solo', c.P, q.comp[j].n * R * q.T / q.V); vic('P = x·Pt', c.P, c.x * o.Pt); vic('massa', c.m, q.comp[j].n * g[j].M); }); vic('somma delle x', sx, 1); vic('somma delle P', sP, o.Pt);
 B.metodoDalton(q, i % 2 === 0).forEach(function (r) { t('passi Dalton', pulito(r)); });
}
(function () { function comp(id) { var c = B.COMPITI.filter(function (x) { return x.id === id; })[0]; return B.miscela({ V: c.V, T: c.T, comp: c.comp.map(function (x) { return { g: x[0], n: x[1] }; }) }); }
 var o = comp('esempio Dalton'); vic('esempio p. 139 totale', o.Pt, 0.611, 0.002); vic('esempio O₂', o.c[1].P, 0.122, 0.004); o = comp('Q4.13'); vic('Q4.13 totale', o.Pt, 2.5, 0.001); vic('Q4.13 O₂', o.c[1].P, 0.5, 0.001);
 o = comp('P4.6'); vic('P4.6 H₂', o.c[0].P, 2.4435, 2e-4); vic('P4.6 He', o.c[1].P, 4.9229, 2e-4); vic('P4.6 totale', o.Pt, 7.3663, 2e-4); vic('P4.6 grammi', o.c[1].m, 8); o = comp('secondo appello'); vic('CO₂ = totale meno le altre', o.c[2].P, o.Pt - o.c[0].P - o.c[1].P); o = comp('aria'); vic('aria', o.Pt, 1, 0.001); })();

/* 2) paratia: bilancio di moli rifatto con PV = nRT */
for (i = 0; i < 1000; i++) { q = { Pa: 0.2 + rnd() * 5, Va: 1 + rnd() * 29, Pb: 0.2 + rnd() * 5, Vb: 1 + rnd() * 29, T: 298.15 }; o = B.paratia(q); vic('moli', (o.na + o.nb) * R * q.T / (q.Va + q.Vb), o.P); vic('parziale a', o.na * R * q.T / o.V, o.pa); vic('somma', o.pa + o.pb, o.P); t('in mezzo', o.P >= Math.min(q.Pa, q.Pb) - 1e-9 && o.P <= Math.max(q.Pa, q.Pb) + 1e-9); B.metodoParatia(q, 'N2', 'O2').forEach(function (r) { t('passi paratia', pulito(r)); }); }

/* 3) acqua: tensione di vapore contro valori di riferimento (IAPWS) e problema 4.4 */
[[0.01, 4.585], [10, 9.21], [15, 12.79], [20, 17.55], [25, 23.78], [30, 31.85], [35, 42.22], [40, 55.39], [50, 92.65], [60, 149.62], [70, 234.04], [80, 355.65], [100, 760.7]].forEach(function (x) { vic('vapore a ' + x[0], B.pvAcqua(x[0]), x[1], 0.001); });
(function () { var o = B.acqua({ n: 0.01, t: 25, P: 745 }); vic('P4.4 b', o.Vs, 0.2496, 2e-4); vic('P4.4 c pressione', o.pg, 721.2, 1e-4); vic('P4.4 c volume', o.Vu, 0.2578, 2e-4); })();
for (i = 0; i < 1000; i++) { q = { n: 0.0005 + rnd() * 0.1, t: rnd() * 80, P: 600 + rnd() * 200 }; o = B.acqua(q); vic('gas + vapore = tutto', (q.n + o.nv) * R * o.T / o.Vu * 760, q.P, 1e-9); t('umido più grande', o.Vu > o.Vs && o.nsb > q.n); vic('stesso rapporto', o.Vu / o.Vs, q.P / o.pg); B.metodoAcqua(q).forEach(function (r) { t('passi acqua', pulito(r)); }); }

/* 4) reazioni: atomi bilanciati, conservazione degli atomi con i litri, limitante cercato per tentativi */
B.REAZ.forEach(function (r) {
 var a = {}; function somma(l, s) { (l || []).forEach(function (c) { var at = c[0] === 'C' ? { C: 1 } : Mol.conta(c[0]); for (var k in at) a[k] = (a[k] || 0) + s * c[1] * at[k]; }); } somma(r.r, 1); somma(r.s, 1); somma(r.p, -1); for (var k in a) t(r.id + ' bilanciata per ' + k, a[k] === 0);
 for (var j = 0; j < 400; j++) {
  var v = r.r.map(function () { return 0.5 + Math.floor(rnd() * 40) / 2; }), vap = rnd() < 0.5, o = B.volumi(r, v, vap), xi = 1e9; r.r.forEach(function (c, i) { xi = Math.min(xi, v[i] / c[1]); }); vic('avanzamento', o.xi, xi);
  var Vf = 0, Vi = 0; r.r.forEach(function (c, i) { Vi += v[i]; Vf += v[i] - c[1] * xi; vic('resta', o.righe[i].ora, v[i] - c[1] * xi, 1e-9); }); r.p.forEach(function (c) { if (c[0] !== 'H2O' || vap) Vf += c[1] * xi; }); vic('V finale', o.Vf, Vf, 1e-9); vic('V iniziale', o.Vi, Vi); t('limitante a zero', Math.abs(o.righe[o.lim].ora) < 1e-9); var m = B.volumi(r, v, vap, 0.5); vic('a metà strada', m.Vf, (Vi + Vf) / 2, 1e-9); vic('all’inizio', B.volumi(r, v, vap, 0).Vf, Vi); B.metodoVolumi(r, v, vap).forEach(function (x) { t('passi volumi', pulito(x)); });
 }
 t('scritta', pulito(B.scriviReaz(r, true)) && B.scriviReaz(r, false).indexOf('→') > 0);
});
(function () { var o = B.volumi(B.reaz('C3H8'), [2, 20], false); vic('P4.5 volume', o.Vf, 16); vic('P4.5 CO₂', o.righe[2].ora / o.Vf, 0.375); vic('P4.5 O₂', o.righe[1].ora / o.Vf, 0.625); o = B.volumi(B.reaz('C'), [10], false); vic('test 16/02/2024', o.Vf / o.Vi, 1); })();
for (i = 0; i < 500; i++) { q = Math.pow(10, -3 + rnd() * 4); k = B.pallina(q, 100); t('palline al massimo 100', q / k <= 100 + 1e-6 && q / k > 39); t('fondo scala', B.fondoScala(q) >= q); }
t('frazioni', B.fraz(4, 6) === '2/3' && B.fraz(6, 3) === '2' && B.fraz(7, 6) === '7/6');
B.COMPITI.forEach(function (c) { t('compito ' + c.id, pulito(c) && c.prova.length > 20 && /^(dalton|paratia|acqua|volumi)$/.test(c.e)); });

/* 5) domande rilette dal testo */
function leggi(T) { // equazione scritta nel testo → coefficienti
 var m = /((?:\d+ )?[A-Z][^→]*) → ([^.]*)\./.exec(T), l = function (s) { return s.split(' + ').map(function (z) { var u = /(?:(\d+) )?([A-Z][A-Za-z₀-₉]*)\((g|l|s)\)/.exec(z); return { c: +(u[1] || 1), f: u[2], st: u[3] }; }); }; return { r: l(m[1]).filter(function (u) { return u.st === 'g'; }), p: l(m[2]).filter(function (u) { return u.st === 'g'; }) };
}
var visti = {};
for (i = 0; i < 12000; i++) {
 var d = B.domanda(rnd), T = d.testo, m, a, b, e, x; visti[d.tipo] = (visti[d.tipo] || 0) + 1; t('testi ' + d.tipo + ' ' + T, pulito(T) && pulito(d.spiega) && pulito(d.opzioni || 'x')); t('argomento', ['gasdalton', 'gasacqua', 'gasvol'].indexOf(d.sotto) >= 0);
 if (d.opzioni) { t('una sola giusta ' + d.tipo + T, d.opzioni.filter(function (o) { return o[0] === d.giusta; }).length === 1); t('opzioni diverse', d.opzioni.every(function (o, j) { return d.opzioni.every(function (p, l) { return l <= j || p[1] !== o[1]; }); })); } else t('numero ' + d.tipo, isFinite(d.numero) && d.numero > 0 && d.unita && d.etichetta);
 if (d.tipo === 'px') { m = /contiene ([\d,]+) mol di (\S+) e ([\d,]+) mol di (\S+); la pressione totale è ([\d,]+) atm\. .* di (\S+)\?/.exec(T); t('gas chiesto', m[6] === m[4]); vic('px', d.numero, n(m[3]) / (n(m[1]) + n(m[3])) * n(m[5])); o = B.miscela({ comp: d.comp.map(function (c) { return { g: c[0], n: c[1] }; }), V: d.V, T: d.T }); vic('figura px', o.Pt, n(m[5])); vic('figura px parziale', o.c[1].P, d.numero); }
 else if (d.tipo === 'ptot') { m = /da (\d+) L a (\d+) °C ci sono ([\d,]+) mol .* e ([\d,]+) mol/.exec(T); vic('ptot', d.numero, (n(m[3]) + n(m[4])) * R * (n(m[2]) + K0) / m[1]); }
 else if (d.tipo === 'grammi') { m = /da (\d+) L a 300 K contiene (\d+) g di (\S+) \(M = ([\d,]+)\) e (\d+) g di (\S+) \(M = ([\d,]+)\)\. .* di (\S+)\?/.exec(T); k = m[8] === m[3] ? 0 : 1; t('gas chiesto', k === 0 || m[8] === m[6]); vic('M', n(m[4]), F2[m[3]].M, 1e-3); vic('grammi', d.numero, (k ? m[5] / n(m[7]) : m[2] / n(m[4])) * R * 300 / m[1], 1e-6); }
 else if (d.tipo === 'stessamassa') { m = /uguali di (\S+) e (\S+)\. Quale/.exec(T); t('stessa massa', d.giusta === (F2[m[1]].M < F2[m[2]].M ? '0' : '1')); }
 else if (d.tipo === 'aggiungi') { a = { V: 10, T: 298.15, comp: [{ g: 'N2', n: 0.3 }, { g: 'O2', n: 0.1 }] }; b = { V: 10, T: 298.15, comp: a.comp.concat([{ g: 'He', n: 0.2 }]) }; k = /frazione/.test(T) ? 'x' : 'P'; x = B.miscela(b).c[1][k] / B.miscela(a).c[1][k]; t('aggiungi ' + T, d.giusta === (Math.abs(x - 1) < 1e-9 ? '=' : x < 1 ? 'g' : 's')); }
 else if (d.tipo === 'comprimi') { a = { V: 10, T: 300, comp: [{ g: 'N2', n: 0.3 }, { g: 'O2', n: 0.1 }] }; b = { V: /Dimezzi/.test(T) ? 5 : /Raddoppi/.test(T) ? 20 : 10, T: /Scaldi/.test(T) ? 400 : 300, comp: a.comp }; x = B.miscela(b).c[1].P / B.miscela(a).c[1].P; t('comprimi ' + T, d.giusta === (x > 1 ? 'x' : 'g')); }
 else if (d.tipo === 'paratia') { m = /separa (\d+) L di (\S+) a ([\d,]+) atm da (\d+) L di (\S+) a ([\d,]+) atm.* la pressione (totale|parziale di (\S+))\?/.exec(T); a = m[1] * n(m[3]) / (+m[1] + +m[4]); b = m[4] * n(m[6]) / (+m[1] + +m[4]); vic('paratia', d.numero, m[7] === 'totale' ? a + b : a); if (m[8]) t('gas chiesto', m[8] === m[2]); }
 else if (d.tipo === 'differenza') { m = /è a (\d+) mmHg\. .* sono (\d+) e (\d+) mmHg/.exec(T); vic('differenza', d.numero, m[1] - m[2] - m[3]); }
 else if (d.tipo === 'aria') { m = /il (\d+)% .* è (\d+) mmHg/.exec(T); vic('aria', d.numero, m[1] / 100 * m[2]); }
 else if (d.tipo === 'secco') { m = /a (\d+) °C, .* è ([\d,]+) mmHg\. La pressione totale è (\d+) mmHg/.exec(T); vic('tensione nel testo', n(m[2]), B.pvAcqua(+m[1]), 0.003); vic('secco', d.numero, m[3] - n(m[2])); }
 else if (d.tipo === 'nacqua') { m = /a (\d+) °C si raccolgono (\d+) mL .* a (\d+) mmHg \(tensione di vapore dell’acqua ([\d,]+) mmHg\)/.exec(T); vic('nacqua', d.numero, (m[3] - n(m[4])) / 760 * m[2] / 1000 / (R * (+m[1] + K0))); a = B.acqua({ n: d.n, t: d.t, P: d.P }); vic('la figura mostra quel volume', a.Vu * 1000, +m[2], 0.002); t('la tolleranza distingue l’errore', Math.abs(a.nsb / d.n - 1) > d.toll); }
 else if (d.tipo === 'confronto') { if (/Scaldi/.test(T)) t('confronto', d.giusta === 'g' && B.acqua({ n: 0.01, t: 50, P: 760 }).pg < B.acqua({ n: 0.01, t: 30, P: 760 }).pg); else { a = B.acqua({ n: 0.01, t: 30, P: 760 }); t('asciugare', d.giusta === 'g' && a.Vs < a.Vu); } }
 else if (d.tipo === 'rapporto') { e = leggi(T); a = e.r.reduce(function (s, u) { return s + u.c; }, 0); b = e.p.reduce(function (s, u) { return s + u.c; }, 0); m = d.opzioni.map(function (o) { var f = o[1].split('/'); return f[0] / (f[1] || 1); }); x = d.opzioni.map(function (o) { return o[0]; }).indexOf(d.giusta); vic('rapporto ' + T, m[x], b / a); t('quattro valori diversi', m.length === 4 && m.every(function (y, j) { return j === x || Math.abs(y - b / a) > 0.02; })); }
 else if (d.tipo === 'vserve') { e = leggi(T.replace(/\. Quanti/, '. Quanti')); m = /litri di (\S+) servono per far reagire (\d+) L di (\S+),/.exec(T); a = e.r.filter(function (u) { return u.f === m[1]; })[0].c; b = e.r.filter(function (u) { return u.f === m[3]; })[0].c; vic('vserve', d.numero, m[2] * a / b); }
 else if (d.tipo === 'vlim' || d.tipo === 'vfin') { m = /(\d+) L di (\S+) e (\d+) L di (\S+) /.exec(T); e = leggi(T.slice(T.indexOf(': ') + 2)); a = m[1] / e.r[0].c; b = m[3] / e.r[1].c; t('ordine', e.r[0].f === m[2] && e.r[1].f === m[4]); if (d.tipo === 'vlim') t('vlim ' + T, d.giusta === (a < b ? '0' : '1') && a !== b); else { x = Math.min(a, b); vic('vfin ' + T, d.numero, +m[1] + +m[3] - x * (e.r[0].c + e.r[1].c) + x * e.p.reduce(function (s, u) { return s + u.c; }, 0)); } }
 else t('tipo sconosciuto ' + d.tipo, false);
}
t('16 tipi: ' + Object.keys(visti).length, Object.keys(visti).length === 16);
console.log(ko ? ko + ' FALLITI su ' + (ok + ko) : ok + ' test OK'); process.exit(ko ? 1 : 0);
