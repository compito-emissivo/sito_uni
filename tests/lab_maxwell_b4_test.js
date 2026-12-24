/* Laboratorio delle velocità (B4): formule contro integrali fatti da capo, urti veri contro la curva di Maxwell, Graham rifatto a passi, domande rilette dal testo. */
'use strict';
var L = require('../js/lab/particelle.js'), B = require('../materie/chimica/b4/lab_maxwell.js')._core, Mol = require('../materie/chimica/core/molecole.js'), ok = 0, ko = 0, R = 8.314, K0 = 273.15;
function t(n, c) { if (c) ok++; else { ko++; if (ko < 40) console.log('FALLITO: ' + n); } }
function vic(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-9) * Math.abs(b) + 1e-12); }
var sem = 31; function rnd() { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; }
function n(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-')); }
function pulito(x) { return x && !/NaN|undefined|Infinity/.test(typeof x === 'string' ? x : JSON.stringify(x)); }
var F2 = {}; B.GAS.forEach(function (G) { F2[G.f] = G; vic('massa molare di ' + G.f, G.M, Mol.massa(G.id), 0.001); });

/* 1) curva di Maxwell: area 1, media e media dei quadrati con un integrale a trapezi */
[['H2', 300], ['N2', 200], ['Xe', 900], ['CO2', 450]].forEach(function (c) {
 var M = B.gas(c[0]).M, T = c[1], vm = 8 * Math.sqrt(R * T / (M / 1000)), N = 20000, a = 0, m = 0, q = 0, mx = 0, vmx = 0, oltre = {}, i; [0.5, 1, 1.5, 2.5].forEach(function (k) { oltre[k] = 0; }); var vp = Math.sqrt(2 * R * T / (M / 1000));
 for (i = 0; i <= N; i++) { var v = vm * i / N, f = B.densita(v, T, M) * vm / N; a += f; m += v * f; q += v * v * f; if (f > mx) { mx = f; vmx = v; } for (var k in oltre) if (v > k * vp) oltre[k] += f; }
 vic('area ' + c, a, 1, 1e-6); vic('media ' + c, m, B.vmed(T, M), 1e-6); vic('quadratica ' + c, Math.sqrt(q), B.vqm(T, M), 1e-6); vic('massimo ' + c, vmx, B.vpiu(T, M), 1e-3); for (k in oltre) vic('coda ' + k, B.oltre(k * vp, T, M), oltre[k], 2e-3); vic('Ec', 0.5 * M / 1000 * q / 1000, B.ecMole(T), 1e-6);
});
vic('erf(1)', B.erf(1), 0.8427007929, 1e-9); vic('erf(0,3)', B.erf(0.3), 0.3286267595, 1e-9); vic('erf(2,5)', B.erf(2.5), 0.9995930480, 1e-9);
vic('appunti: N₂ a 27 °C', B.vqm(300.15, 28.01), 517, 1e-3); vic('P4.6 H₂', B.vqm(300.15, 2.016), 1927, 1e-3); vic('P4.6 He', B.vqm(300.15, 4.003), 1367.6, 1e-3); vic('P4.9 a 100 °C', B.vqm(373.15, 16.09), 760.6, 1e-3); vic('slide 7: NH₃ e HCl', B.incontro(22.5, 17.031, 36.461), 13.4, 3e-3);

/* 2) sfere rigide: l'energia resta, si arriva a Maxwell partendo da velocità tutte uguali, i due gas si dividono l'energia */
(function () {
 var N = B.nube({ N: [240], M: [28.01], r: [4], T: 300, w: 334, h: 264, d: 60, scala: 0.27, rnd: rnd }), i, k, vm = 1500, nb = 15, H = [], c = 0; vic('energia alla partenza', N.ec(), 1, 1e-9); N.uguali(); vic('tutte uguali', N.ec(), 1, 1e-9); t('stessa velocità', N.sopra(0, B.vqm(300, 28.01) + 0.01) === 0 && N.sopra(0, B.vqm(300, 28.01) - 0.01) === 1);
 for (i = 0; i < 60 * 6; i++) N.passo(1 / 60); vic('l’energia si conserva', N.ec(), 1, 1e-9); t('si sono urtate', N.urti > 240); for (i = 0; i < nb; i++) H.push(0); for (k = 0; k < 60 * 90; k++) { N.passo(1 / 60); if (k % 6 === 0) { N.fasce(0, nb, vm).forEach(function (x, j) { H[j] += x; }); c++; } }
 var somma = 0; H.forEach(function (x, j) { var teo = B.oltre(j * vm / nb, 300, 28.01) - B.oltre((j + 1) * vm / nb, 300, 28.01); somma += x / c; t('fascia ' + j + ': ' + (x / c).toFixed(4) + ' contro ' + teo.toFixed(4), Math.abs(x / c - teo) < 0.008); }); t('quasi tutte contate', somma > 0.99);
 for (i = 0; i < N.n; i++) t('dentro la scatola', N.x[i] >= 0 && N.x[i] <= N.w && N.y[i] >= 0 && N.y[i] <= N.h && N.z[i] >= 0 && N.z[i] <= N.d); N.scalda(600); N.T = 600; vic('scaldato', N.ec(), 1, 1e-9);
 N = B.nube({ N: [130, 110], M: [2.016, 40], r: [4, 4], T: 300, w: 334, h: 264, d: 60, scala: 0.08, rnd: rnd }); N.divisa(0); t('energia quasi tutta a uno', N.ec(0) > 1.6 && N.ec(1) < 0.2); for (i = 0; i < 60 * 40; i++) N.passo(1 / 60); var a = 0, b = 0; for (i = 0; i < 60 * 120; i++) { N.passo(1 / 60); a += N.ec(0); b += N.ec(1); } a /= 7200; b /= 7200; t('energie medie uguali: ' + a.toFixed(3) + ' e ' + b.toFixed(3), Math.abs(a - 1) < 0.05 && Math.abs(b - 1) < 0.05); vic('totale', (130 * a + 110 * b) / 240, 1, 1e-6);
})();

/* 3) foro: le molecole che escono seguono la legge attesa, e il rapporto è quello delle velocità */
(function () {
 function giro(id, T) { var sp = {}; sp[id] = { m: B.gas(id).M, r: 4 }; var W = L.sciame({ specie: sp, scala: 95, rnd: rnd }), box = { x0: 0, x1: 324, y0: 0, y1: 132 }; W.T = 300; W.aggiungi(id, 3000, box); W.regola(id); W.urto = function (p, lato) { if (lato === 'dx' && Math.abs(p.y - 66) < 18) p.via = true; }; for (var i = 0; i < T * 120; i++) { W.passo(1 / 120, box, 'gas'); W.p = W.p.filter(function (p) { return !p.via; }); } return W.p.length; }
 [['He', 4], ['N2', 8], ['Xe', 12]].forEach(function (c) { var a = 3000 - giro(c[0], c[1]), b = 3000 - B.fuga(3000, c[1], 300, B.gas(c[0]).M, { scala: 95, foro: 36, w: 324 - 8, h: 132 - 8 }); t('uscite ' + c + ': ' + a + ' contro ' + b.toFixed(0), Math.abs(a / b - 1) < 0.1); });
 vic('rapporto', Math.log(B.fuga(1, 1, 300, 4.003, { scala: 95, foro: 36, w: 324, h: 132 })) / Math.log(B.fuga(1, 1, 300, 28.01, { scala: 95, foro: 36, w: 324, h: 132 })), Math.sqrt(28.01 / 4.003), 1e-9);
})();
/* gara dai due capi rifatta a passi di tempo */
[['NH3', 'HCl', 22.5], ['NH3', 'HBr', 40], ['He', 'Xe', 30]].forEach(function (c) { var va = B.vqm(300, B.gas(c[0]).M), vb = B.vqm(300, B.gas(c[1]).M), x = 0, y = c[2], dt = 1e-6; while (x < y) { x += va * dt; y -= vb * dt; } vic('incontro ' + c, B.incontro(c[2], B.gas(c[0]).M, B.gas(c[1]).M), x, 1e-3); });
B.COMPITI.forEach(function (c) { t('compito ' + c.id, pulito(c) && c.prova.length > 20 && /^(distr|gara|buco)$/.test(c.e) && B.gas(c.a)); });
vic('P4.9 massa molare', 2.016 / 0.354 / 0.354, B.COMPITI.filter(function (c) { return c.id === 'P4.9'; })[0].Mb, 1e-3);
[B.metodoDistr(B.gas('H2'), B.gas('He'), 300.15), B.metodoDistr(B.gas('N2'), null, 300.15), B.metodoBuco(B.gas('He'), B.gas('N2')), B.metodoGara({ L: 22.5, modo: 'capi' }, 17.03, 36.46, 'NH₃', 'HCl'), B.metodoGara({ L: 20, modo: 'insieme', ignoto: true }, 2.016, 16.09, 'H₂', '?'), B.metodoGara({ L: 20, modo: 'insieme' }, 28.01, 28.01, 'N₂', 'N₂')].forEach(function (l) { l.forEach(function (r) { t('passi', pulito(r)); }); });

/* 4) domande rilette dal testo */
var visti = {};
for (var i = 0; i < 9000; i++) {
 var d = B.domanda(rnd), T = d.testo, m, a, b, x; visti[d.tipo] = (visti[d.tipo] || 0) + 1; t('testi ' + d.tipo, pulito(T) && pulito(d.spiega) && pulito(d.opzioni || 'x')); t('argomento', ['mxvel', 'mxforma', 'mxec'].indexOf(d.sotto) >= 0);
 if (d.opzioni) { t('una sola giusta ' + d.tipo, d.opzioni.filter(function (o) { return o[0] === d.giusta; }).length === 1); t('opzioni diverse ' + T, d.opzioni.every(function (o, j) { return d.opzioni.every(function (p, l) { return l <= j || p[1] !== o[1]; }); })); } else t('numero', isFinite(d.numero) && d.numero > 0 && d.unita && d.etichetta);
 if (d.tipo === 'vqm') { m = /di (\S+) \(M = ([\d,]+) g\/mol\) a (\d+) °C/.exec(T); vic('M nel testo', n(m[2]), F2[m[1]].M, 1e-3); vic('vqm', d.numero, Math.sqrt(3 * R * (+m[3] + K0) / (F2[m[1]].M / 1000)), 1e-6); }
 else if (d.tipo === 'tv') { m = /di (\S+) \(M = .* vale (\d+) m\/s/.exec(T); vic('tv', Math.sqrt(3 * R * d.numero / (F2[m[1]].M / 1000)), +m[2], 1e-6); }
 else if (d.tipo === 'rapp') { m = /più veloce (\S+) \(([\d,]+) g\/mol\) di (\S+) \(([\d,]+) g\/mol\)/.exec(T); vic('rapp', d.numero, B.vqm(400, F2[m[1]].M) / B.vqm(400, F2[m[3]].M), 1e-6); t('più di uno', d.numero > 1); }
 else if (d.tipo === 'quad') { a = /raddoppiare la vel/.test(T) ? 4 : /triplicare/.test(T) ? 9 : 2; t('quad ' + T, d.giusta === String(a)); vic('verifica', a === 2 ? B.ecMole(300 * a) / B.ecMole(300) : Math.pow(B.vqm(300 * a, 28) / B.vqm(300, 28), 2), a, 1e-9); }
 else if (d.tipo === 'massa') { m = /diffonde a ([\d,]+) volte la velocità di (\S+) \(([\d,]+) g\/mol\)/.exec(T); vic('massa', d.numero, F2[m[2]].M / Math.pow(n(m[1]), 2), 1e-3); m = /Potrebbe essere (\S+)\.$/.exec(d.spiega); vic('gas proposto', F2[m[1]].M, d.numero, 0.012); }
 else if (d.tipo === 'tubo') { m = /NH₃ \(17,03 g\/mol\) e (\S+) \(([\d,]+) g\/mol\) .* lungo (\d+) cm/.exec(T); a = 1 / Math.sqrt(17.03); b = 1 / Math.sqrt(n(m[2])); vic('tubo', d.numero, m[3] * a / (a + b), 1e-6); }
 else if (d.tipo === 'lato') { t('lato', d.giusta === 'h' && B.incontro(20, 17.03, 36.46) > 10); }
 else if (d.tipo === 'formaT') { a = /Scaldi/.test(T) ? [300, 900] : [900, 300]; b = B.vpiu(a[1], 28) > B.vpiu(a[0], 28); x = B.densita(B.vpiu(a[1], 28), a[1], 28) > B.densita(B.vpiu(a[0], 28), a[0], 28); t('formaT', d.giusta === (b && !x ? 'b' : !b && x ? 'c' : '?')); }
 else if (d.tipo === 'formaM') { m = /velocità di (\S+) rispetto a quella di (\S+)\?/.exec(T); a = F2[m[1]].M; b = F2[m[2]].M; t('formaM', d.giusta === 'c' && B.vpiu(300, a) < B.vpiu(300, b) && B.densita(B.vpiu(300, a), 300, a) > B.densita(B.vpiu(300, b), 300, b)); }
 else if (d.tipo === 'ordine') t('ordine', d.giusta === 'pmq' && B.vpiu(300, 40) < B.vmed(300, 40) && B.vmed(300, 40) < B.vqm(300, 40));
 else if (d.tipo === 'ec') t('ec', d.giusta === (/uguale\?/.test(T) ? 'e' : '='));
 else if (d.tipo === 'ecn') { m = /a (\d+) K/.exec(T); vic('ecn', d.numero, 1.5 * R * m[1] / 1000, 1e-9); }
 else if (d.tipo === 'soglia') { x = B.oltre(1000, 600, 28.01) / B.oltre(1000, 300, 28.01); t('soglia', d.giusta === 'v' && x > 5); }
 else if (d.tipo === 'buco') { m = /uno di (\S+) e uno di (\S+),/.exec(T); a = Math.sqrt(F2[m[2]].M / F2[m[1]].M); b = /([\d,]+) volte/.exec(d.opzioni.filter(function (o) { return o[0] === d.giusta; })[0][1]); t('buco', d.giusta === 'a' && a > 1); vic('buco volte', n(b[1]), a, 0.006); }
 else if (d.tipo === 'unita') { m = /di (\S+) in m\/s/.exec(T); a = d.opzioni.filter(function (o) { return o[0] === d.giusta; })[0][1]; vic('unita', n(a), F2[m[1]].M / 1000, 1e-3); }
 else t('tipo sconosciuto ' + d.tipo, false);
}
t('15 tipi: ' + Object.keys(visti).length, Object.keys(visti).length === 15);
console.log(ko ? ko + ' FALLITI su ' + (ok + ko) : ok + ' test OK'); process.exit(ko ? 1 : 0);
