/* Blocco 9 di Materiali strutturali. Rigidezze rifatte cercando la sezione per tentativi, leva con il bilancio del rame, tempi integrando la diffusione: nessuna funzione del sito. */
var M = require('./materiali_comune.js')(9, { unita: 7 }), v = M.voce;
function cerca(fn, y, a, b) { var su = fn(b) > fn(a), i, c; for (i = 0; i < 90; i++) { c = (a + b) / 2; if ((fn(c) < y) === su) a = c; else b = c; } return (a + b) / 2; }
/* k kg in acciaio: trova sezione (o spessore) che dà la stessa rigidezza e pesa il pezzo */
function pezzo(k, E, ro, n) { var x = cerca(function (h) { return E * Math.pow(h, n); }, 210, 0.01, 100); return k * x * ro / 7.86; }
function theta(c, a, t) { return cerca(function (x) { return x * t + (1 - x) * a; }, c, 0, 1); }
/* tempo a T2 che dà lo stesso cammino D·t */
function tempo(t, T1, T2, Q) { function D(T) { return Math.exp(-Q / (8.314 * (T + 273))); } return t * D(T1) / D(T2); }
v('P1', pezzo(10, 70, 2.7, 1), 0.01); v('P2', pezzo(10, 70, 2.7, 3), 0.015); v('P3', 100 * theta(4, 0.1, 54), 0.01); v('P4', 100 * 63.5 / 117.5, 0.01); v('P5', tempo(8, 180, 150, 130000), 0.01); v('P6', 26e9 * 0.286e-9 / 50e-9 / 1e6, 0.01); v('P7', 1.75);
M.t('P8', M.giusta('b9-P8') === '42CrMo4'); M.t('P9', M.giusta('b9-P9') === '99,60%'); M.t('Q10: snervamento', /snervamento/.test(M.giusta('b9-Q10'))); M.t('atomi di rame in CuAl₂: 33%', Math.abs(100 / 3 - 33) < 0.5);
M.scritto('m9b-1', '(7,86 · 70) = 10,31', pezzo(10, 70, 2.7, 1)); M.scritto('m9b-1', '2,70/7,86 = 4,953', pezzo(10, 70, 2.7, 3)); M.scritto('m9b-3', '(63,5 + 2 · 27,0) = 0,540', 63.5 / 117.5); M.scritto('m9b-3', '(54 − 0,1) = 0,0724', theta(4, 0.1, 54)); M.scritto('m9b-4', '0,286/50 = 148,7', 26000 * 0.286 / 50); M.scritto('m9b-4', '0,286/200 = 37,2', 26000 * 0.286 / 200); M.scritto('m9b-4', '8 · 11,6 = 92,8', tempo(8, 180, 150, 130000));
M.t('formula tempo', /92,5/.test(M.formula('nf-tempo')), M.formula('nf-tempo')); M.t('formula pannello: spessore 1,442', /1,442/.test(M.formula('nf-pannello')), M.formula('nf-pannello')); M.t('formula Orowan 200 nm', /37,18/.test(M.formula('nf-orowan', { l: 200 })), M.formula('nf-orowan', { l: 200 })); M.t('formula sigla 9SMn32: 0,32', /0,32/.test(M.formula('nf-gruppo2', { c: 9, x: 32, k: 100 })), M.formula('nf-gruppo2', { c: 9, x: 32, k: 100 }));
var FA = { cromo: 4, nichel: 4, manganese: 4, silicio: 4, molibdeno: 10, zolfo: 100 }, SI = { cromo: 'Cr', nichel: 'Ni', silicio: 'Si' }, EL = { 1: 'Al almeno 99%', 2: 'rame', 3: 'manganese', 5: 'magnesio', 6: 'magnesio e silicio', 7: 'zinco' };
function dati(t) { var q = /in (titanio|alluminio|magnesio)/.exec(t)[1]; return { titanio: [110, 4.5], alluminio: [70, 2.7], magnesio: [45, 1.74] }[q]; }
M.lab({
 legt: function (t) { var d = dati(t); return pezzo(+/pesa (\d+) kg/.exec(t)[1], d[0], d[1], 1); }, legp: function (t) { var d = dati(t); return pezzo(+/pesa (\d+) kg/.exec(t)[1], d[0], d[1], 3); },
 alct: function (t, n) { return 100 * theta(n[0], 0.1, 54); }, alcs: function (t) { return /640/.test(t) ? 'pezzo rovinato: è comparso liquido' : /350/.test(t) ? 'rame sciolto solo in parte' : /piano/.test(t) ? 'α con θ grossa e rada' : 'soluzione sovrassatura, pronta da invecchiare'; },
 invt: function (t, n) { return tempo(n[1], n[0], n[n.length - 1], 130000); }, invp: function (t) { return /salita/.test(t) ? 'zone GP coerenti' : /esattamente/.test(t) ? 'soprattutto θ″' : 'θ grande e incoerente'; }, invq: function (t, n) { return n[1] > n[0] ? 'arriva prima ed è più basso' : 'arriva dopo ed è più alto'; },
 tago: function (t) { return 26e3 * 0.286 / +/distano (\d+)/.exec(t)[1]; }, tagl: function (t, n) { return cerca(function (l) { return 26e3 * 0.286 / l; }, n[0], 1, 1e4); }, tagq: function (t) { return /aggiravano/.test(t) ? 'diminuisce' : 'aumenta'; },
 accx: function (t) { var a = /sigla \d+[A-Za-z]+(\d+), quanto (\S+)/.exec(t); return a[1] / FA[a[2]]; }, accs: function (t, n) { var e = /di (cromo|nichel|silicio)/.exec(t)[1]; return Math.round(100 * n[0]) + SI[e] + Math.round(4 * n[1]); }, accr: function (t) { var a = /S\d+([JKL])([R02])\?/.exec(t); return { J: 27, K: 40, L: 60 }[a[1]] + ' J a ' + { R: '+20', 0: '0', 2: '−20' }[a[2]] + ' °C'; },
 alls: function (t) { return EL[/alluminio (\d)/.exec(t)[1]]; }, alli: function (t) { return /lega [267]/.test(t) ? 'solubilizzazione, tempra, invecchiamento' : 'laminazione a freddo'; }, allp: function (t) { return function (z) { return Math.abs(+z.replace('%', '').replace(',', '.') - 99 - /10(\d\d)/.exec(t)[1] / 100) < 1e-9; }; }
});
M.fine();
