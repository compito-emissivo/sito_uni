/* App da telefono: sw.js aggiornato, elenco completo, manifesto e icone a posto. */
'use strict';
var fs = require('fs'), path = require('path'), A = require('../strumenti/app.js'), R = path.join(__dirname, '..'), n = 0, ko = [];
function ok(c, m) { n++; if (!c) ko.push(m); }
var sw = fs.readFileSync(path.join(R, 'sw.js'), 'utf8'), h = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), L = A.elenco();
ok(sw === A.sw(), 'sw.js non è aggiornato: node strumenti/app.js');
ok(L.indexOf('dati/calendario.js') < 0, 'il calendario cambia da solo: non va nell\'elenco');
ok(new Set(L).size === L.length, 'file ripetuti');
L.forEach(function (f) { ok(fs.existsSync(path.join(R, f)), 'manca ' + f); });
(h.match(/<link [^>]*href="[^"]+"/g) || []).forEach(function (x) { var f = x.match(/href="([^"]+)"/)[1]; ok(/^https?:/.test(f) || L.indexOf(f) >= 0, 'fuori dall\'elenco: ' + f); });
var M = JSON.parse(fs.readFileSync(path.join(R, 'app.webmanifest'), 'utf8'));
ok(M.display === 'standalone' && M.start_url.indexOf('./') === 0 && M.scope === './', 'manifesto: indirizzi relativi e finestra propria');
M.icons.forEach(function (i) { var b = fs.readFileSync(path.join(R, i.src)); ok(b.readUInt32BE(16) + 'x' + b.readUInt32BE(20) === i.sizes, 'misura di ' + i.src); });
ok(M.icons.some(function (i) { return i.purpose === 'maskable'; }), 'serve un\'icona piena');
try { new Function(sw); ok(true); } catch (e) { ok(false, 'sw.js: ' + e.message); }
console.log((ko.length ? 'KO ' : 'OK ') + n + ' controlli'); ko.forEach(function (x) { console.log(' - ' + x); }); process.exit(ko.length ? 1 : 0);
