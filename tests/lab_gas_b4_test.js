/* Laboratorio dei gas ideali (B4): leggi, urti, massa molare e conversioni rifatti da capo; la pressione degli urti misurata sul moto vero; domande rilette dal testo. */
'use strict';
var L = require('../js/lab/particelle.js'), B = require('../materie/chimica/b4/lab_gas.js')._core, Mol = require('../materie/chimica/core/molecole.js'), ok = 0, ko = 0, R = 0.08206, K0 = 273.15;
function t(n, c) { if (c) ok++; else { ko++; if (ko < 40) console.log('FALLITO: ' + n); } }
function vic(n, a, b, e) { t(n + ' (' + a + ' invece di ' + b + ')', Math.abs(a - b) <= (e || 1e-9) * Math.abs(b) + 1e-12); }
var sem = 11; function rnd() { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; }
function n(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-')); }

/* 1) il pistone: resta ferma proprio la grandezza scelta e PV = nRT vale sempre */
for (var i = 0; i < 3000; i++) {
 var s = { n: 0.05 + rnd() * 2.9, V: 1 + rnd() * 39, T: 100 + rnd() * 800 }, P = s.n * R * s.T / s.V, f = 'TPV-'[Math.floor(rnd() * 4)], k = 'nVT'[Math.floor(rnd() * 3)], v = k === 'n' ? 0.05 + rnd() * 2.9 : k === 'V' ? 1 + rnd() * 39 : 100 + rnd() * 800, q = B.muovi(s, f, k, v), Q = B.pressione(q.n, q.V, q.T);
 vic('stato', Q * q.V, q.n * R * q.T); t('nella corsa', q.V >= 1 - 1e-9 && q.V <= 40 + 1e-9);
 if (f === 'T') t('T ferma', q.T === s.T); if (f === 'V') t('V fermo', q.V === s.V); if (f === 'P' && k !== 'V') vic('P ferma', Q, P, 1e-9); if (f === 'P' && k === 'V') t('niente da muovere', q.V === s.V && q.T === s.T);
 if (f === 'T' && k === 'V') vic('Boyle', P * s.V, Q * q.V); if (f === 'P' && k === 'T') vic('Charles', s.V / s.T, q.V / q.T); if (f === 'V' && k === 'T') vic('Gay-Lussac', P / s.T, Q / q.T);
}
(function () { var s = { n: 1, V: 20, T: 300 }, l = B.limitiT(s, 'P'); vic('limite in alto', B.muovi(s, 'P', 'T', l[1]).V, 40); vic('limite in basso o 100 K', l[0], 100); })();

/* 2) masse molari: come quelle calcolate dagli atomi disegnati */
B.GAS.forEach(function (G) { vic('M di ' + G.f, G.M, Mol.massa(G.id), 0.001); t('nome', G.del.indexOf(G.nome) > 0); });

/* 3) urti: flusso ¼·(N/V)·v̄ e spinta media per urto dalla teoria cinetica, rispetto al riferimento */
(function () {
 var kB = 1.380649e-23, NA = 6.02214076e23; function caso(M, nn, V, T) { var m = M / 1000 / NA, vm = Math.sqrt(8 * kB * T / Math.PI / m), flusso = nn * NA / (V / 1000) * vm / 4, P = nn * NA * kB * T / (V / 1000); return { f: flusso, s: P / flusso, P: P }; }
 var r = caso(28.01, 1, 10, 300); [['He', 1, 10, 300], ['CO2', 2, 25, 450], ['Xe', 0.5, 40, 800], ['H2', 3, 4, 120], ['N2', 1, 20, 600]].forEach(function (c) { var M = B.gas(c[0]).M, a = caso(M, c[1], c[2], c[3]), u = B.urti(M, c[1], c[2], c[3]); vic('urti al secondo ' + c, u.quanti, a.f / r.f, 1e-9); vic('spinta ' + c, u.forza, a.s / r.s, 1e-9); vic('pressione ' + c, u.P, a.P / r.P, 1e-9); });
})();
/* la pressione contata sul moto delle palline coincide con quella attesa, qualunque gas, volume e temperatura */
[['H2', 60, 380, 250, 300], ['N2', 40, 190, 250, 300], ['Xe', 80, 120, 200, 700], ['CO2', 30, 300, 250, 150]].forEach(function (c) {
 var sp = {}; sp[c[0]] = { m: B.gas(c[0]).M, r: 5 }; var W = L.sciame({ specie: sp, scala: 95, rnd: rnd }), box = { x0: 0, x1: c[2], y0: 0, y1: c[3] }, co = {}, s = 0, T = 0; co[c[0]] = c[1]; W.T = c[4]; W.imposta(co, box); W.regola(c[0]); W.urto = function (p, lato, v) { t('lato', /^(sx|dx|su|giu)$/.test(lato)); s += 2 * B.gas(c[0]).M * v; };
 for (var i = 0; i < 60 * 240; i++) { W.passo(1 / 60, box, 'gas'); T += 1 / 60; } vic('pressione dagli urti ' + c, B.daUrti(s, T, c[2] - 10, c[3] - 10, c[1], 95, c[4]), 1, 0.03);
});

/* 4) pallone: problemi degli appunti e densità in due modi */
(function () {
 var p = B.pallone(B.IGNOTI['P4.3']); vic('P4.3 massa molare', p.M, 60.48, 2e-4); vic('P4.3 densità', p.d, 2.448, 1e-9); p = B.pallone(B.IGNOTI['P4.1']); vic('P4.1 freon', p.M, 121.03, 2e-4); vic('volume molare a c.n.', p.Vm, 22.4, 0.002);
 for (var i = 0; i < 400; i++) { var q = { M: 2 + rnd() * 130, V: 100 + rnd() * 4000, t: -40 + rnd() * 200, P: 200 + rnd() * 1500 }, a = B.pallone(q); vic('d = PM/RT', a.d, q.P / 760 * q.M / (R * (q.t + K0))); vic('andata e ritorno', B.pallone({ m: a.m, V: q.V, t: q.t, P: q.P }).M, q.M); t('sale solo se più leggero dell’aria', (a.d < a.daria) === (q.M < 28.97)); }
 var o = B.pallone({ M: 28.01, V: 1000, t: 96, P: 760, fuori: 20 }); t('mongolfiera', o.d < 0.95 && o.d > 0.9); vic('aria fuori a 20 °C', o.daria, 28.97 / (R * 293.15));
})();

/* 5) conversioni */
vic('mmHg', B.inBase('P', 570, 'mmHg'), 0.75); vic('kPa', B.inBase('P', 101.325, 'kPa'), 1); vic('mL', B.inBase('V', 250, 'mL'), 0.25); vic('m³', B.inBase('V', 0.0224, 'm³'), 22.4); vic('°C', B.inBase('T', -23, '°C'), 250.15); vic('g', B.inBase('n', 8, 'g', 32), 0.25);
(function () {
 var c = B.conti({ inc: 'n', val: { P: 720, V: 0.45, T: 18 }, um: { P: 'mmHg', V: 'L', T: '°C', n: 'mol' } }); vic('P4.2 moli di azoto', c.ris, 0.017844, 1e-4); t('due conversioni da ricordare', c.err.length === 2);
 c = B.conti({ inc: 'P', val: { n: 0.1, V: 2, T: 27 }, um: { P: 'atm', V: 'L', T: '°C', n: 'mol' } }); vic('Q4.12', c.ris, 1.2315, 1e-4); vic('dimenticando i kelvin', c.err[0][1], 0.1 * R * 27 / 2);
 c = B.conti({ inc: 'n', val: { P: 570, V: 500, T: 27 }, um: { P: 'mmHg', V: 'mL', T: '°C', n: 'g' }, M: 32 }); vic('esempio p. 138', c.ris, 0.487, 0.002);
 var U = { P: ['atm', 'mmHg', 'kPa'], V: ['L', 'mL', 'm³'], n: ['mol', 'g'], T: ['K', '°C'] }, KP = { atm: 1, mmHg: 760, kPa: 101.325 }, KV = { L: 1, mL: 1000, 'm³': 0.001 };
 for (var i = 0; i < 2000; i++) {
  var x = { n: 0.01 + rnd() * 2, V: 0.1 + rnd() * 30, T: 150 + rnd() * 600 }; x.P = x.n * R * x.T / x.V; var um = {}, val = {}, inc = 'PVnT'[Math.floor(rnd() * 4)]; ['P', 'V', 'n', 'T'].forEach(function (k) { um[k] = U[k][Math.floor(rnd() * U[k].length)]; }); val = { P: x.P * KP[um.P], V: x.V * KV[um.V], n: um.n === 'g' ? x.n * 44 : x.n, T: um.T === 'K' ? x.T : x.T - K0 };
  var giusto = val[inc]; val[inc] = 0; var q = { inc: inc, val: val, um: um, M: 44 }, o = B.conti(q); vic('incognita ' + inc + ' in ' + um[inc], o.ris, giusto, 1e-9); t('ogni dimenticanza dà un numero diverso', o.err.every(function (e) { return e[0] !== inc && (Math.abs(e[1] - giusto) > 1e-6 * Math.abs(giusto) || um[e[0]] === '°C' && Math.abs(val.T + K0) < 1); }));
  t('passi', B.metodoUnita(q).every(function (r) { return r && !/NaN|undefined|Infinity/.test(r); }));
 }
})();
B.COMPITI.forEach(function (c) { t('compito ' + c.id, /^(pistone|pallone|unita)$/.test(c.e) && c.prova.length > 20); if (c.e === 'pistone') { var s = { V: c.s1.V, T: c.s1.T }; s.n = c.s1.P * s.V / (R * s.T); var q = B.muovi(s, c.fisso, 'T', c.s2.T); if (c.id === 'Q4.10') vic(c.id, B.pressione(q.n, q.V, q.T), 2.42, 0.003); if (c.id === 'Q4.11') vic(c.id, q.V / s.V, 2, 0.001); } });
['T', 'P', 'V', '-'].forEach(function (f) { B.metodoPistone({ n: 1, V: 20, T: 300 }, { n: 1, V: 10, T: f === 'T' ? 300 : 400 }, f).concat(B.metodoPistone({ n: 1, V: 20, T: 300 }, { n: 2, V: 10, T: 300 }, f)).forEach(function (r) { t('passi del pistone', r && !/NaN|undefined|Infinity/.test(r)); }); });
B.metodoPallone(B.IGNOTI['P4.3']).concat(B.metodoPallone({ M: 44.01, V: 1000, t: 0, P: 760 }, true)).forEach(function (r) { t('passi del pallone', r && !/NaN|undefined|Infinity/.test(r)); });

/* 6) domande rilette dal testo */
var visti = {}, NOME = {}; B.GAS.forEach(function (G) { NOME[G.nome] = G.M; });
for (i = 0; i < 9000; i++) {
 var q = B.domanda(rnd), T = q.testo, m, a; visti[q.tipo] = (visti[q.tipo] || 0) + 1; t('testi ' + q.tipo, q.spiega && !/NaN|undefined|Infinity/.test(T + q.spiega + JSON.stringify(q.opzioni || ''))); t('argomento ' + q.tipo, ['gasleggi', 'gaspv', 'gasmol', 'gasurti'].indexOf(q.sotto) >= 0);
 if (q.opzioni) { t('una sola giusta ' + q.tipo, q.opzioni.filter(function (o) { return o[0] === q.giusta; }).length === 1); t('opzioni diverse', q.opzioni.every(function (o, j) { return q.opzioni.every(function (p, l) { return l <= j || p[1] !== o[1]; }); })); } else t('numero', isFinite(q.numero) && q.numero > 0 && q.unita && q.etichetta);
 if (q.tipo === 'boyle') { m = /da (\d+) L a (\d+) L .* era ([\d,]+) atm/.exec(T); vic('boyle', q.numero, m[1] * n(m[3]) / m[2]); vic('figura di partenza', q.s1.P, n(m[3])); }
 else if (q.tipo === 'charles') { m = /occupa (\d+) L a ([−\d]+) °C\. Quanto occupa a (\d+) °C/.exec(T); vic('charles', q.numero, m[1] * (n(m[3]) + K0) / (n(m[2]) + K0)); }
 else if (q.tipo === 'gay') { m = /a ([\d,]+) atm e (\d+) °C\. .* a (\d+) °C/.exec(T); vic('gay', q.numero, n(m[1]) * (n(m[3]) + K0) / (n(m[2]) + K0)); }
 else if (q.tipo === 'legge') t('legge: ' + T, q.giusta === (/siringa|bagno/.test(T) ? 'T' : /pistone libero|palloncino/.test(T) ? 'P' : /bombola|gomma/.test(T) ? 'V' : '?'));
 else if (q.tipo === 'gradi') { m = /da (\d+) °C a (\d+) °C/.exec(T); a = ((n(m[2]) + K0) / (n(m[1]) + K0) - 1) * 100; t('i °C raddoppiano', m[2] === String(2 * m[1])); m = /circa (\d+)%/.exec(q.opzioni.filter(function (o) { return o[0] === q.giusta; })[0][1]); t('gradi', Math.abs(m[1] - a) <= 0.5); }
 else if (q.tipo === 'conv') { m = /di ([\d,]+) (mmHg|kPa|atm)/.exec(T); vic('conv', q.numero, m[2] === 'atm' ? n(m[1]) * 760 : n(m[1]) / (m[2] === 'mmHg' ? 760 : 101.325)); }
 else if (q.tipo === 'pvP') { m = /^([\d,]+) mol .* in (\d+) mL a (\d+) °C/.exec(T); vic('pvP', q.numero, n(m[1]) * R * (n(m[3]) + K0) / (m[2] / 1000)); }
 else if (q.tipo === 'pvN') { m = /occupa (\d+) mL a (\d+) mmHg e (\d+) °C/.exec(T); vic('pvN', q.numero, m[2] / 760 * m[1] / 1000 / (R * (n(m[3]) + K0))); }
 else if (q.tipo === 'pvV') { m = /occupano ([\d,]+) mol di gas a (\d+) mmHg e (\d+) °C/.exec(T); vic('pvV', q.numero, n(m[1]) * R * (n(m[3]) + K0) / (m[2] / 760)); }
 else if (q.tipo === 'massa') { m = /di (.+) \(M = ([\d,]+) g\/mol\) ci sono in (\d+) mL a (\d+) mmHg e (\d+) °C/.exec(T); vic('M nel testo', n(m[2]), NOME[m[1]]); vic('massa', q.numero, n(m[2]) * m[4] / 760 * m[3] / 1000 / (R * (n(m[5]) + K0))); }
 else if (q.tipo === 'molare') { m = /da (\d+) mL ci sono ([\d,]+) g di un gas a (\d+) °C e (\d+) mmHg/.exec(T); a = n(m[2]) / (m[4] / 760 * m[1] / 1000 / (R * (n(m[3]) + K0))); vic('molare', q.numero, a); t('è un gas dell’elenco', B.GAS.some(function (G) { return q.spiega.indexOf(' ' + G.f + '.') > 0 && Math.abs(G.M / a - 1) < 0.02; })); }
 else if (q.tipo === 'dens') { m = /\(M = ([\d,]+) g\/mol\) a (\d+) °C e ([\d,]+) atm/.exec(T); vic('dens', q.numero, n(m[3]) * n(m[1]) / (R * (n(m[2]) + K0))); }
 else if (q.tipo === 'cn') { if ((m = /in ([\d,]+) L a condizioni normali/.exec(T))) vic('moli a c.n.', q.numero, n(m[1]) / 22.4, 0.002); else { m = /occupano ([\d,]+) mol di gas ideale a (\d+) °C/.exec(T); t('non sono c.n.', +m[2] > 0); vic('litri fuori dalle c.n.', q.numero, n(m[1]) * R * (n(m[2]) + K0)); } }
 else if (q.tipo === 'sale') { a = q.opzioni.map(function (o) { return B.gas(o[0]).M; }); m = B.gas(q.giusta).M; if (/sale\?/.test(T)) t('uno solo sale', m < 28.97 && a.filter(function (M) { return M < 28.97; }).length === 1); else t('più denso', m === Math.max.apply(null, a)); }
 else if (q.tipo === 'urtiq') { a = { n: 1, V: 20, T: 300, M: 28.01 }; if (/Raddoppi/.test(T)) a.T = 600; else if (/Aggiungi/.test(T)) a.n = 2; else if (/carbonica/.test(T)) a.M = 44.01; else if (/elio/.test(T)) a.M = 4.003; else if (/grande la metà/.test(T)) a.V = 10; var u0 = B.urti(28.01, 1, 20, 300), u = B.urti(a.M, a.n, a.V, a.T), df = u.quanti / u0.quanti, ds = u.forza / u0.forza; t('urtiq ' + T, q.giusta === (df > 1.01 && ds > 1.01 ? 'ff' : df > 1.01 && ds > 0.99 ? 'fu' : df < 0.99 && ds > 1.01 ? 'mf' : df > 1.01 && ds < 0.99 ? 'fd' : '?')); if (/^(mf|fd)$/.test(q.giusta)) vic('stessa pressione', u.P, u0.P); }
 else t('tipo sconosciuto ' + q.tipo, false);
}
t('15 tipi di domanda: ' + Object.keys(visti).length, Object.keys(visti).length === 15);
console.log(ko ? ko + ' FALLITI su ' + (ok + ko) : ok + ' test OK'); process.exit(ko ? 1 : 0);
