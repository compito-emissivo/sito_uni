/* Copertine delle materie, menu del telefono e immagini di avvio. Le curve si ricontrollano dai numeri scritti nei disegni. */
'use strict';
var fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), C = require('../js/core/copertine.js'), I = require('../strumenti/immagini.js'), no = 0, si = 0;
function ok(c, t) { if (c) si++; else { no++; console.log('NO ' + t); } }
var h = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), css = fs.readFileSync(path.join(R, 'css/app.css'), 'utf8');
var M = fs.readdirSync(path.join(R, 'materie')).filter(function (d) { return fs.existsSync(path.join(R, 'materie', d, 'materia.js')); }), col = {};
M.forEach(function (m) {
 ok(C.materie.indexOf(m) >= 0, 'copertina di ' + m); var s = C.di(m), c = C.colore(m); ok(!col[c], 'colore ripetuto ' + m); col[c] = 1;
 ok(!/NaN|undefined|Infinity/.test(s), 'numeri rotti in ' + m); ok(/aria-hidden="true"/.test(s) && /focusable="false"/.test(s), 'decorativa ' + m); ok(s.length < 14000, 'peso ' + m + ' ' + s.length);
 var L = c.split(',').map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }), l = 0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2]; ok((l + 0.05) / (0.0137 + 0.05) >= 4.5, 'contrasto ' + m);
});
ok(!/NaN|undefined/.test(C.di('materia-nuova')) && C.di('materia-nuova').length > 500, 'materia senza copertina propria');
/* algebra2: ellisse e iperbole hanno davvero i due punti segnati come fuochi */
var s = C.disegno('algebra2'), F = s.match(/<circle cx="([\d.-]+)" cy="([\d.-]+)"/g).map(function (x) { return x.match(/[\d.]+/g).map(Number); }), D = function (p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]); };
var P = s.match(/<path d="[^"]+" class="(ar|le)"/g).map(function (x) { return x.match(/[ML]([\d.-]+) ([\d.-]+)/g).map(function (z) { return z.slice(1).split(' ').map(Number); }); });
ok(P.length === 3 && P[0].every(function (p) { return Math.abs(D(p, F[0]) + D(p, F[1]) - 244) < 0.4; }), 'ellisse'); [1, 2].forEach(function (i) { ok(P[i].every(function (p) { return Math.abs(Math.abs(D(p, F[0]) - D(p, F[1])) - 124) < 0.4; }), 'iperbole ' + i); });
/* telefono */
ok(/viewport-fit=cover/.test(h), 'viewport'); ok(/#bnav\{[^}]*env\(safe-area-inset-bottom\)/.test(css), 'menu sopra la barra di iPhone');
function misura(f) { var b = fs.readFileSync(path.join(R, 'avvio', f)); return [b.readUInt32BE(16), b.readUInt32BE(20), b.length]; }
I.formati.forEach(function (f) { ok(h.indexOf(I.link(f)) >= 0, 'link di avvio ' + f); var m = misura(f[0] * f[2] + 'x' + f[1] * f[2] + '.png'); ok(m[0] === f[0] * f[2] && m[1] === f[1] * f[2] && m[2] < 80000, 'immagine di avvio ' + f + ' ' + m); });
var a = misura('anteprima.png'); ok(a[0] === 1200 && a[1] === 630 && a[2] < 600000, 'anteprima ' + a); ok(/property="og:image" content="https:\/\/[^"]+\/avvio\/anteprima\.png"/.test(h), 'og:image');
console.log('copertine: ' + si + ' controlli a posto' + (no ? ', ' + no + ' no' : '')); process.exit(no ? 1 : 0);
