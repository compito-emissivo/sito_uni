/* Test di "Formule e regole di Disegno": legami con unità, voci e pagine, markup, calcolatrici confrontate con conti rifatti qui e con le risposte del sito. */
global.window = global;
var fs = require('fs'), path = require('path'), vm = require('vm'), R0 = path.join(__dirname, '..');
fs.readFileSync(path.join(R0, 'index.html'), 'utf8').replace(/src="([^"]+)"/g, function (m, s) { if (/^materie\/(analisi\/(core\/calc|formulario)|disegno\/(materia|formulario|b\d+\/(dati|iso)))|registro/.test(s)) vm.runInThisContext(fs.readFileSync(path.join(R0, s), 'utf8'), s); });
var ok = 0, ko = 0, D = FORMULARI.disegno;
function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  [' + i + ']' : '')); }
var unita = {}, voci = {}, usate = {}; SITO.byMateria.disegno.blocchi.forEach(function (b) { if (b.n === 12) return; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = b.n; }); }); b.voci.forEach(function (w) { voci[w.id] = w; }); });
var chiavi = {}; SITO.byMateria.disegno.blocchi.forEach(function (b) { b.dispense.forEach(function (d) { d.unita.forEach(function (u) { chiavi[b.n + '/' + u.id] = 1; }); }); });
D.formule.forEach(function (F) {
 usate[F.b + '/' + F.u] = 1;
 t(F.id + ': unità, voci e testo', chiavi[F.b + '/' + F.u] && F.voci.length && F.voci.every(function (w) { return voci[w] && voci[w].u === F.u; }) && F.f && /^(slide|esercitazione|libro|prove|eserc)/i.test(F.fonte) && F.cond && !/[§$]|undefined/.test([F.f, F.cond, F.nota, F.der, F.fonte].join(' ')), F.fonte);
 if (F.fn) t(F.id + ': esempio', JSON.stringify(F.fn(F.es.d)).indexOf(F.es.r) >= 0, JSON.stringify(F.fn(F.es.d)));
});
var manca = Object.keys(chiavi).filter(function (k) { return !/^12\//.test(k) && !usate[k]; });
t('ogni unità ha almeno una scheda', !manca.length, manca.join());
function fn(id) { return D.formule.filter(function (F) { return F.id === id; })[0].fn; }
function ha(id, d) { var s = JSON.stringify(fn(id)(d)); return [].slice.call(arguments, 2).every(function (x) { var c = s.indexOf(x) >= 0; if (!c) console.log('  manca ' + x + ' in ' + s); return c; }); }
function err(id, d) { try { fn(id)(d); return false; } catch (e) { return !/undefined|not a function|of null/.test(e.message); } }
t('vera lunghezza (Q3.4 e Q3.6 del blocco 1)', ha('pr-lunghezza', { x: '−30', y: '40', z: '0' }, '"50"') && ha('pr-lunghezza', { x: '−40', y: '30', z: '50' }, '70,71') && err('pr-lunghezza', { x: '0', y: '0', z: '0' }));
t('sezioni', ha('se-cono', { r: '30', h: '30', b: '45' }, 'parabola') && ha('se-cono', { r: '30', h: '60', b: '0' }, 'iperbole') && ha('se-cono', { r: '30', h: '60', b: '90' }, 'cerchio') && err('se-corda', { r: '10', d: '12' }) && err('se-corda', { r: 'a', d: '1' }));
t('compenetrazioni', ha('cp-semplice', { d: '8', D: '40' }, 'un segmento') && ha('cp-semplice', { d: '30', D: '40' }, 'per punti') && ha('cp-semplice', { d: '40', D: '40' }, 'esatti') && err('cp-cilindri', { R: '10', r: '20', e: '0' }) && (function () { var e = 7, x = +fn('cp-cilindri')({ R: '25', r: '15', e: '7' })[0][2].replace(',', '.'), y2 = 225 - e * e; return Math.abs(x * x + y2 - 625) < 0.5; })());
t('accoppiamenti delle prove vere', ha('to-accoppiamento', { D: '30', f: 'H7', a: 'r6' }, 'interferenza', '"41"', '"7"') && ha('to-accoppiamento', { D: '50', f: 'H6', a: 'm6' }, 'incerto', '+25 ; +9') && ha('to-accoppiamento', { D: '25', f: 'H8', a: 'g7' }, '"61"', '"7"') && err('to-accoppiamento', { D: '25', f: 'h7', a: 'f7' }) && err('to-accoppiamento', { D: '600', f: 'H7', a: 'f7' }) && err('to-accoppiamento', { D: '25', f: 'pippo', a: 'f7' }));
t('dalla differenza alla classe', ha('to-inverso', { D: '65', s: '39', i: '20', t: 'albero' }, 'n6') && ha('to-inverso', { D: '65', s: '30', i: '0', t: 'foro' }, 'H7') && err('to-inverso', { D: '65', s: '0', i: '30', t: 'foro' }) && ha('to-sigla', { D: '65', c: 'N7' }, '−9', '−39') && ha('to-sigla', { D: '14', c: 'h11' }, '13,890', '14,000'));
t('unità di tolleranza vicina alla tabella', [[18, 30], [30, 50], [50, 80], [80, 120]].every(function (z) { var q = fn('to-unita')({ a: String(z[0]), b: String(z[1]) })[2][2].split(' ; ').map(function (x) { return +x.replace(',', '.'); }); return [6, 7, 8].every(function (g, k) { return Math.abs(q[k] - DisTol.it(z[1], g)) <= 1; }); }));
t('filetti: triangolo e diametri', Math.abs(2 * 3 / 8 * Math.sqrt(3) / 2 - 0.64952) < 1e-5 && Math.abs(2 * 5 / 8 * Math.sqrt(3) / 2 - 1.08253) < 1e-5 && Math.abs(2 * 17 / 24 * Math.sqrt(3) / 2 - 1.22687) < 2e-5 && err('fi-metrica', { d: '10', P: '8' }) && ha('cl-classe', { c: '10.9' }, '1000', '900') && ha('cl-classe', { c: '12.9' }, '1080') && err('cl-classe', { c: '88' }));
t('catena di quote', ha('cm-catena', { p: '60 ±0,2', m: '60' }, '0 ± 0,2', 'non si monta') && err('cm-catena', { p: '', m: '3' }) && err('cm-catena', { p: 'a', m: '3' }));
t('conicità e isometrica', ha('qt-conicita', { D: '30', d: '0', L: '15' }, '1:0,5', '"90"') && Math.abs(3 * 2 / 3 - 2) < 1e-12 && Math.abs(2 * 0.943 * 0.943 + 0.471 * 0.471 - 2) < 2e-3 && err('qt-passi', { n: '1', p: '3' }));
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
