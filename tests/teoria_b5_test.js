/* Test della sezione Teoria: motore (js/core/teoria.js, registro, ricerca) e contenuti della dispensa 14 (materie/chimica/b5/teoria.js).
 * Ogni numero scritto nei testi è ricalcolato qui dai dati di partenza. Esegui: node tests/run.js */
var fs = require('fs'), path = require('path'), g = globalThis; g.window = g;
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function lancia(f) { try { f(); return false; } catch (e) { return true; } }
var html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
(html.match(/<script src="[^"]+"/g) || []).map(function (s) { return s.slice(13, -1); }).filter(function (s) { return !/^js\/(app|testata|tastiera)\.js|core\/testo\.js/.test(s); }).forEach(function (s) { require('../' + s); });
var S = g.SITO, T = g.TEORIA, B = S.byMateria.chimica.blocchi.filter(function (b) { return b.id === 'b5'; })[0], K = g.TEORIA_B5, V = require('./conti_scritti.js');

/* ---- motore ---- */
t('nessun errore di coerenza', !S.controlla().length, S.controlla().join(' | '));
t('unità inesistente segnalata', (function () { B.teoria['d14-99'] = { domanda: 'x', pezzi: [['p', 'x']] }; var e = S.controlla(); delete B.teoria['d14-99']; return e.length === 1 && /d14-99/.test(e[0]); })());
t('teoria doppia, blocco sconosciuto, pezzo sconosciuto: errore', lancia(function () { S.teoria('chimica', 'b5', { 'd14-1': {} }); }) && lancia(function () { S.teoria('chimica', 'b99', {}); }) && lancia(function () { T.pezzo(['boh', 'x'], ''); }));
var n0 = S.byMateria.chimica.blocchi.reduce(function (n, b) { return n + S.vociBlocco(b).length; }, 0);
t('la teoria non crea voci da valutare', S.vociBlocco(B).every(function (v) { return v.typ === 'u' ? !/teoria/.test(v.id) : true; }) && n0 > 0);
var opz = { formule: g.FORMULARI, moduli: function () { return []; } }, senza = g.CERCA.tutto(S, opz); opz.teoria = T.parole; var con = g.CERCA.tutto(S, opz), teo = con.righe.filter(function (r) { return r.tipo === 'teo'; });
t('ricerca: una riga per pagina di teoria, le altre righe come prima', senza.righe.every(function (r) { return r.tipo !== 'teo'; }) && con.righe.length - senza.righe.length === teo.length && teo.length >= 7, teo.length);
t('ricerca: ogni indirizzo di teoria esiste', teo.every(function (r) { var p = r.h.split('/'), b = S.byMateria[p[1]].blocchi.filter(function (x) { return x.id === p[2]; })[0]; return p[3] === 'teoria' && b.teoria[p[4]].pezzi.length; }));
[['azeotropo', 'd14-3'], ['insalata', 'd14-7'], ['grado di dissociazione', 'd14-6']].forEach(function (x) { t('si trova «' + x[0] + '»', g.CERCA.cerca(con, x[0], { tipo: 'teo' }).righe.some(function (r) { return r.h.slice(-5) === x[1]; })); });

t('le frazioni hanno la linea anche senza aprire il formulario', /\.si-te \.fx-fr\{[^}]*column/.test(fs.readFileSync(path.join(__dirname, '../css/app.css'), 'utf8')));

/* ---- ogni pagina è completa ---- */
var U = B.dispense.filter(function (d) { return d.id === 'd14'; })[0].unita;
t('tutte le unità della dispensa 14 hanno la teoria', U.length === 7 && U.every(function (u) { return B.teoria[u.id]; }));
U.forEach(function (u) {
 var P = B.teoria[u.id].pezzi, tipi = P.map(function (x) { return x[0]; }), h = T.html(P, 'k');
 t(u.id + ': figura, errore tipico, riepilogo e domande', ['fig', 'err', 'ricorda', 'prova'].every(function (k) { return tipi.indexOf(k) >= 0; }));
 var pila = [], male = 0; h.replace(/<(\/?)([a-z0-9]+)((?:"[^"]*"|[^>"])*?)(\/?)>/g, function (_, chiude, nome, __, solo) { if (solo || nome === 'br') return ''; if (!chiude) pila.push(nome); else if (pila.pop() !== nome) male++; return ''; });
 t(u.id + ': etichette HTML chiuse', !male && !pila.length, pila.join(' '));
 var svg = h.match(/<svg[\s\S]*?<\/svg>/g);
 t(u.id + ': disegni descritti, larghi al più 340, scritte almeno 12', svg.every(function (x) { return /role="img" aria-label="[^"]{12,}"/.test(x) && +/viewBox="0 0 (\d+)/.exec(x)[1] <= 340 && (x.match(/font-size="([\d.]+)"/g) || []).every(function (f) { return +/[\d.]+/.exec(f)[0] >= 12; }) && !/NaN|undefined/.test(x); }), svg.length);
 t(u.id + ': niente parola di 3 lettere prima di _ (non diventerebbe un pedice)', !/[A-Za-z]{3}_[A-Za-z{]/.test(h.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '|')));
 // conti scritti per esteso: "espressione = numero" con le cifre che si leggono
 var righe = h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<span class="fx-fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, ' § ').replace(/<[^>]+>/g, '\n').replace(/−/g, '-').replace(/ ?(mol\/L|mol\/kg|g\/mol|mol|torr|atm|°C|kg|g|K|m|M)(?![\wÀ-ù′_(°])/g, ''), provati = 0, sbagli = [];
 (righe.match(/[\d][\d,. +\-·\/()]*(?:[=≃] *-?[\d][\d,. +\-·\/()]*)+/g) || []).forEach(function (r) {
  var x = r.replace(/[;,.:( ]+$/, '').split(/[=≃]/);
  if (x.length > 2 && /^\s*\d+\s*$/.test(x[0]) && x[1].indexOf('/') >= 0) x.shift(); // «P°/P − 1 = …»: il primo 1 è la coda di una formula in lettere
  for (var i = 0; i + 1 < x.length; i++) {
   var a = V.valore(x[i].replace(/(^|[^\d])\(([^()]*)$/, '$1$2')), b = V.valore(x[i + 1].replace(/[.;,\s)]+$/, '')), d = (/,(\d+)\s*$/.exec(x[i + 1].replace(/[.;,\s)]+$/, '')) || ['', ''])[1].length;
   if (typeof a !== 'number' || typeof b !== 'number') continue;
   provati++; if (Math.abs(a - b) > 0.6 * Math.pow(10, -d) + 1e-9) sbagli.push(r.trim());
  }
 });
 t(u.id + ': conti scritti rifatti', !sbagli.length, provati + ' conti' + (sbagli.length ? ', sbagliati: ' + sbagli.join(' | ') : ''));
});

/* ---- numeri ricalcolati dai dati ---- */
function scritto(u, testo, x, toll) { // il numero sta nella pagina e coincide con x fino all'ultima cifra scritta
 var h = T.parole(B.teoria[u].pezzi), v = /-?\d+(?:,\d+)?(?!.*\d)/.exec(testo.replace(/−/g, '-'))[0], d = (v.split(',')[1] || '').length, y = +v.replace(',', '.');
 t(u + ': «' + testo + '»', h.indexOf(testo) >= 0 && Math.abs(y - x) <= (toll || 0.5001 * Math.pow(10, -d)), 'ricalcolato ' + x.toPrecision(6));
}
var MA = 18.016, Rg = 0.0821;
(function () { var q = 1000 * 1.030, s = 0.305 * q, a = q - s, ns = s / 58.44, na = a / MA; scritto('d14-1', '314,15', s); scritto('d14-1', '715,85', a); scritto('d14-1', '5,376', ns); scritto('d14-1', '39,734', na); scritto('d14-1', '45,110', ns + na); scritto('d14-1', '0,119', ns / (ns + na)); scritto('d14-1', '0,881', na / (ns + na)); scritto('d14-1', '7,51', ns / a * 1000); })();
(function () { var y = function (x, pa, pb) { return x * pa / (x * pa + (1 - x) * pb); }, x = 0.5, i; t('d14-2: metà e metà → 2/3 → 4/5', Math.abs(y(0.5, 2, 1) - 2 / 3) < 1e-12 && Math.abs(y(2 / 3, 2, 1) - 0.8) < 1e-12);
 for (i = 0; i < 5; i++) x = y(x, 2, 1); scritto('d14-2', '32/33 = 0,97', x); scritto('d14-2', 'X′_B = 0,03', 1 - x); t('d14-2: la formula con 2ⁿ e i cicli uno per uno coincidono', Math.abs(K.dopo(5, 0.5) - x) < 1e-12 && Math.abs(x - 32 / 33) < 1e-12);
 t('d14-2: percentuali del disegno', [0, 1, 2, 3, 4, 5].map(function (n) { return Math.round(100 * K.dopo(n, 0.5)); }).join() === '50,67,80,89,94,97'); scritto('d14-2', 'P = 30 + 60 = 90', 0.25 * 120 + 0.75 * 80); scritto('d14-2', '30/90 = 0,333', y(0.25, 120, 80)); })();
(function () { var c = 0, i, x, r, p, m; for (i = 1; i < 50; i++) { x = i / 50; r = K.pressioni(x, 2, 1, 0); p = K.pressioni(x, 2, 1, 1.1); m = K.pressioni(x, 2, 1, -1.1); if (!(Math.abs(r.P - (1 + x)) < 1e-12 && p.A > r.A && p.B > r.B && m.A < r.A && m.B < r.B && Math.abs(p.P - p.A - p.B) < 1e-12)) c++; }
 t('d14-3: curve sopra la retta se positive, sotto se negative, uguali agli estremi', !c && [0, 1].every(function (x) { return Math.abs(K.pressioni(x, 2, 1, 1.1).P - (1 + x)) < 1e-12; }));
 // Gibbs-Duhem: x_A dln(gamma_A) + x_B dln(gamma_B) = 0, altrimenti il disegno non sarebbe una miscela possibile
 var gd = 0; for (i = 1; i < 20; i++) { x = i / 20; var lg = function (z) { var q = K.pressioni(z, 2, 1, 1.1); return [Math.log(q.A / (2 * z)), Math.log(q.B / (1 - z))]; }, u = lg(x + 1e-5), w = lg(x - 1e-5); gd = Math.max(gd, Math.abs(x * (u[0] - w[0]) + (1 - x) * (u[1] - w[1])) / 2e-5); } t('d14-3: le curve rispettano Gibbs-Duhem', gd < 1e-6, gd); })();
(function () { var na = 1000 / MA, ng = 100 / 180.16, X = na / (na + ng), P = X * 28.35; scritto('d14-4', '1000/18,016 = 55,5', na); scritto('d14-4', '100/180,16 = 0,555', ng); scritto('d14-4', '= 0,990', X); scritto('d14-4', '28,07', P); scritto('d14-4', 'ΔP = 0,28', 28.35 - P); scritto('d14-4', 'ΔP ≃ 0,284', ng * MA / 1000 * 28.35); scritto('d14-4', 'contro 0,281', 28.35 - P);
 t('d14-4: il conto sbagliato della slide si ritrova con 5,55', Math.abs(5.55 / (5.55 + 0.55) * 28.35 - 25.77) < 0.03 && Math.abs(5.55 / 6.1 - 0.909) < 1e-3);
 var n = 200 / MA, r = 4.620 / 4.512 - 1, c = n * r; scritto('d14-4', '200/18,016 = 11,10', n); scritto('d14-4', '0,02394', r); scritto('d14-4', '0,2657', c); scritto('d14-4', '58,7', 15.6 / c); scritto('d14-4', 'del 20', 100 * (r / 0.02 - 1), 0.6); })();
(function () { scritto('d14-5', 'T_cr = 0 − 1,49 = −1,49', -1.86 * 0.2 / 0.25); scritto('d14-5', '100 + 0,41 = 100,41', 100 + 0.512 * 0.8); scritto('d14-5', '6,00/0,100 = 60,0', 6 / (1.86 / 1.86 * 0.1)); scritto('d14-5', 'circa 3,6', 1.86 / 0.512);
 var k = function (Tk, dH) { return 8.314 * Tk * Tk * MA / (1000 * dH); }; scritto('d14-5', 'vengono 1,86', k(273.15, 6010)); scritto('d14-5', 'vengono 1,86 e 0,513', k(373.15, 40660)); scritto('d14-5', 'circa 0,342', 2 * 10 / 58.44); scritto('d14-5', '0,512 · 0,342 = 0,18', 0.512 * 20 / 58.44); })();
(function () { var n = 0.5 / 1.86; scritto('d14-6', '0,2688', n); scritto('d14-6', '7,86', n / 2 * 58.45); scritto('d14-6', '8,51', n / 3 * 94.94); scritto('d14-6', '9,94', n / 3 * 110.98); scritto('d14-6', '8,53', n / 3 * 95.21); scritto('d14-6', '0,205/0,186 = 1,10', 0.205 / (1.86 * 0.1));
 t('d14-6: particelle del disegno = n₀[1 + α(ν − 1)]', [[0, 1], [1, 2], [0.25, 2]].every(function (z, i) { var s = K.SOLUTI[i]; return s[3] === 4 * (1 + z[0] * (z[1] - 1)) && s[3] === s[1] + 2 * s[2]; })); })();
(function () { var p = 0.1 * Rg * 298.15; scritto('d14-7', '298,15 = 2,45', p); scritto('d14-7', '= 25', p * 10.3, 0.5); scritto('d14-7', 'appena 0,19', 1.86 * 0.1); scritto('d14-7', '9,0/58,44 = 0,154', 9 / 58.44); scritto('d14-7', '7,84', 2 * 9 / 58.44 * Rg * 310.15, 0.011); })();

console.log(ok + ' PASS, ' + ko + ' FAIL');
process.exitCode = ko ? 1 : 0;
