/* Test del pannello Aa (js/core/aspetto.js) e delle regole di leggibilità di css/app.css. Esegui: node tests/run.js */
var A = require('../js/core/aspetto.js'), fs = require('fs'), path = require('path');
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var J = JSON.stringify, base = { testo: 100, righe: false, contrasto: false, fermo: false, tasti: true, piani: false };

/* ---- scelte salvate ---- */
t('senza scelte: valori di partenza', [null, undefined, 3, 'x', [], {}].every(function (x) { return J(A.pulisci(x)) === J(base); }));
t('scelte valide tenute', J(A.pulisci({ testo: 125, contrasto: true, tasti: false })) === J({ testo: 125, righe: false, contrasto: true, fermo: false, tasti: false, piani: false }));
t('valori sbagliati scartati uno per uno', J(A.pulisci({ testo: 137, righe: 'si', fermo: 1, contrasto: true, altro: 5 })) === J({ testo: 100, righe: false, contrasto: true, fermo: false, tasti: true, piani: false }));
t('testo scritto come stringa: valore di partenza', A.pulisci({ testo: '125' }).testo === 100);
t('la grandezza sale e scende di un passo', A.scala(100, 1) === 112 && A.scala(112, 1) === 125 && A.scala(100, -1) === 90);
t('non esce dall\'elenco', A.scala(150, 1) === 150 && A.scala(90, -1) === 90);
t('le grandezze vanno in ordine e comprendono il 100%', A.TESTO.indexOf(100) >= 0 && A.TESTO.every(function (x, i) { return !i || x > A.TESTO[i - 1]; }), A.TESTO.join(' '));
A.set('testo', 125); t('set e get (anche senza localStorage)', A.get('testo') === 125 && A.get().tasti === true);
A.set('testo', 999); t('set di un valore non valido: valore di partenza', A.get('testo') === 100);
A.set('contrasto', true); A.azzera(); t('azzera', J(A.get()) === J(base));

/* ---- grandezze scritte in px dai laboratori ---- */
var c = function (px) { return 'calc(' + px + '*var(--si-scala,1))'; };
[['font-size:13px', 'font-size:' + c('13px')], ['.a{font-size: 12.5px;color:red}', '.a{font-size: ' + c('12.5px') + ';color:red}'], ['font:600 13px/1.4 system-ui', 'font:600 ' + c('13px') + '/1.4 system-ui'], ['font:italic bold 14px serif', 'font:italic bold ' + c('14px') + ' serif'],
 ['.a{font-size:13px}.b{font-size:15px}', '.a{font-size:' + c('13px') + '}.b{font-size:' + c('15px') + '}'],
 ['font-size:1.1em', 'font-size:1.1em'], ['font-size:.9rem', 'font-size:.9rem'], ['line-height:13px;width:20px', 'line-height:13px;width:20px'], ['font:inherit', 'font:inherit'], ['font-size:' + c('13px'), 'font-size:' + c('13px')]
].forEach(function (x) { t('scalaCss: ' + x[0].slice(0, 44), A.scalaCss(x[0]) === x[1], A.scalaCss(x[0]).slice(0, 80)); });
t('scalaCss due volte = una volta', A.scalaCss(A.scalaCss('p{font-size:13px;font:700 12px x}')) === A.scalaCss('p{font-size:13px;font:700 12px x}'));

/* ---- css/app.css: testo che si può ingrandire, mai sotto 13 px ---- */
var css = fs.readFileSync(path.join(__dirname, '../css/app.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
var px = css.match(/font(?:-size)?\s*:[^;}]*?\d+px/g) || [];
t('nessuna grandezza del testo in px (non seguirebbe la scelta di chi legge)', !px.length, px.slice(0, 3).join(' | '));
var rem = (css.match(/font(?:-size)?\s*:[^;}]*?(\d*\.?\d+)rem/g) || []).map(function (x) { return +/(\d*\.?\d+)rem/.exec(x)[1]; });
t('nessun testo sotto 13 px (0,8125 rem)', rem.length > 40 && Math.min.apply(null, rem) >= 0.8125, 'minimo ' + Math.min.apply(null, rem) * 16 + ' px su ' + rem.length + ' regole');

/* ---- contrasto dei colori (formula WCAG ricalcolata qui): 4,5 : 1 per il testo, 7 : 1 con "contrasto più forte" ---- */
function blocchi(sel) { var o = {}, r = new RegExp(sel.replace(/[[\]]/g, '\\$&') + '\\{([^}]*)\\}', 'g'), m; while ((m = r.exec(css))) m[1].split(';').forEach(function (d) { var x = /^\s*--(\w+)\s*:\s*(#[0-9a-f]{3,6})\s*$/i.exec(d); if (x) o[x[1]] = x[2]; }); return o; }
function lum(h) { h = h.length === 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h; var v = [1, 3, 5].map(function (i) { var s = parseInt(h.substr(i, 2), 16) / 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
function K(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
t('formula del contrasto: bianco su nero = 21, #767676 su bianco ≈ 4,54', Math.abs(K('#fff', '#000') - 21) < 1e-9 && Math.abs(K('#767676', '#ffffff') - 4.54) < 0.01);
var N = blocchi(':root'), F = {}, forte = blocchi('html[data-contrasto]'); Object.keys(N).forEach(function (k) { F[k] = forte[k] || N[k]; });
[['colori normali', N, 4.5, ['#222b4d', '#1f2846', '#0f1730']], ['contrasto più forte', F, 7, ['#10162b']]].forEach(function (x) {
 var min = 99, chi = ''; ['tx', 'mu', 'hd', 's', 'ok', 'rv'].forEach(function (k) { [x[1].bg, x[1].card].concat(x[3]).forEach(function (f) { var r = K(x[1][k], f); if (r < min) { min = r; chi = '--' + k + ' su ' + f; } }); });
 t(x[0] + ': ogni testo su ogni sfondo almeno ' + x[2] + ' : 1', min >= x[2], 'minimo ' + min.toFixed(2) + ', ' + chi);
});
t('bianco sul pulsante attivo almeno 4,5 : 1', K('#ffffff', N.ac) >= 4.5, K('#ffffff', N.ac).toFixed(2));
[['.b.ok.on', '#06281a', 'ok'], ['.b.rv.on', '#2b1400', 'rv']].forEach(function (x) { t('testo scuro sul pulsante ' + x[0], css.indexOf(x[1]) > 0 && K(x[1], N[x[2]]) >= 4.5, K(x[1], N[x[2]]).toFixed(2)); });

/* ---- pagina ---- */
var html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
t('aspetto.js in <head>: la pagina nasce già con le scelte', html.indexOf('js/core/aspetto.js') > 0 && html.indexOf('js/core/aspetto.js') < html.indexOf('</head>'));
t('lingua della pagina e ingrandimento con le dita non bloccato', /<html lang="it"/.test(html) && !/user-scalable\s*=\s*no|maximum-scale/.test(html));

console.log(ok + ' PASS, ' + ko + ' FAIL');
process.exitCode = ko ? 1 : 0;
