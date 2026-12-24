/* Due funzioni con lo stesso nome nello stesso file: la seconda cancella la prima senza nessun errore (è successo in js/app.js).
 * Si guardano le funzioni del livello esterno di ogni file del sito, comprese quelle dentro il riquadro (function () { ... })(). Esegui: node tests/doppioni_test.js */
var fs = require('fs'), path = require('path'), ok = 0, ko = 0, R = path.join(__dirname, '..');
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info ? '  [' + info + ']' : '')); }
function file(d) { return fs.readdirSync(path.join(R, d), { withFileTypes: true }).reduce(function (L, x) { var f = d + '/' + x.name; return x.isDirectory() ? L.concat(file(f)) : /\.js$/.test(f) ? L.concat(f) : L; }, []); }
function doppi(s) { var v = {}, out = []; (s.match(/^(?:async )?function\*? ([\w$]+)/gm) || []).forEach(function (r) { var n = r.split(' ').pop(); if (v[n]) out.push(n); v[n] = 1; }); return out; }
t('il controllo vede un doppione', doppi('function a() {}\n function b() {}\nfunction b() {}\nfunction a() {}').join() === 'a');
var F = file('js').concat(file('materie')), male = F.map(function (f) { return [f, doppi(fs.readFileSync(path.join(R, f), 'utf8'))]; }).filter(function (x) { return x[1].length; });
t('nessuna funzione scritta due volte nello stesso file (' + F.length + ' file)', !male.length, male.map(function (x) { return x[0] + ': ' + x[1].join(', '); }).join(' | '));
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exitCode = 1;
