/* Test delle prove simulate in corso (js/core/prove.js): che cosa si legge dallo stato salvato e accordo con i simulatori delle materie. Esegui: node tests/run.js */
var fs = require('fs'), path = require('path'), P = require('../js/core/prove.js');
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || info === undefined ? '' : '  [' + JSON.stringify(info) + ']')); }
var J = JSON.stringify, MIN = 60000, ORA = 1798146000000, CHI = 'sito_uni_b7_sim', ALG = 'sito_uni_alg_b8_sim', FIS = 'sito_uni_fis_b9_sim', DIS = 'sito_uni_dis_b12_sim', AN = 'sito_uni_an_b11_sim', TE = 'sito_uni_an_b11_test';
function corso(M, ora) { return P.inCorso(function (k) { return M[k] === undefined ? null : typeof M[k] === 'string' ? M[k] : J(M[k]); }, ora || ORA); }

/* ---------- che cosa si legge ---------- */
t('nessuna prova', !corso({}).length);
var x = corso((function (o) { o[CHI] = { fase: 'test', fineT: ORA + 12 * MIN, rT: {} }; return o; })({}));
t('Chimica, parte A: ora di fine, pagina e nome', x.length === 1 && x[0].fine === ORA + 12 * MIN && x[0].h === 'm/chimica/b7/vis/sim' && x[0].parte === 'parte A', x);
var M = {}; M[CHI] = { fase: 'compito', fineT: ORA - 60 * MIN, fineC: ORA + 100 * MIN }; M[FIS] = { fase: 'prova', fine: ORA + 30 * MIN }; M[ALG] = { fase: 'esito1', fine1: ORA - 5 * MIN };
x = corso(M); t('più prove: prima quella che scade prima, in fondo quelle senza orologio', J(x.map(function (y) { return [y.m, y.fine]; })) === J([['fisica', ORA + 30 * MIN], ['chimica', ORA + 100 * MIN], ['algebra', null]]), x);
t('orologio in cima: quella che scade prima', P.conOrologio(x, ORA).m === 'fisica');
t('... scaduta da un quarto d\'ora: si passa alla prossima', P.conOrologio(x, ORA + 45 * MIN).m === 'chimica');
t('... da cinque minuti resta in vista', P.conOrologio(x, ORA + 35 * MIN).m === 'fisica');
t('nessuna con l\'orologio', P.conOrologio(corso((function (o) { o[ALG] = M[ALG]; return o; })({})), ORA) === null);
M = {}; M[DIS] = { t0: ORA - 10 * MIN, fase: 'testo' }; M[AN] = { t0: ORA - 10 * MIN, fase: 'testo' }; M[TE] = { t0: ORA - 10 * MIN, fase: 'prova' };
x = corso(M); t('Disegno 4 ore, Analisi 3 ore e 30 minuti, contati dall\'inizio', J(x.map(function (y) { return [y.m, (y.fine - ORA) / MIN]; })) === J([['analisi', 20], ['analisi', 170], ['disegno', 230]]), x);
M = {}; M[CHI] = { fase: 'fine', fineT: ORA, fineC: ORA }; M[AN] = { t0: ORA, fase: 'voto', fine: ORA }; M[FIS] = 'null'; M[ALG] = '{rovinato'; M[DIS] = { fase: 'testo' }; M[TE] = { fase: 'prova', t0: null };
t('prove finite, vuote o illeggibili non contano', !corso(M).length, corso(M));
M = {}; M[FIS] = { fase: 'prova', fine: ORA - 49 * 60 * MIN }; M[DIS] = { fase: 'controlli', t0: ORA - 60 * 60 * MIN, fine: ORA - 47 * 60 * MIN }; M[ALG] = { fase: 'esito1', fine1: ORA - 49 * 60 * MIN };
t('lasciate a metà da più di due giorni: non si ricordano più', J(corso(M).map(function (y) { return y.m; })) === '["disegno"]', corso(M));
t('orologio', J([2 * 60 * MIN + 45 * MIN + 10000, 9 * MIN + 5000, 59 * MIN + 59001, 400, 0, -5000].map(P.orologio)) === J(['2:45:10', '9:05', '1:00:00', '0:01', '0:00', '0:00']), [2 * 60 * MIN + 45 * MIN + 10000, 9 * MIN + 5000, 59 * MIN + 59001, 400, 0, -5000].map(P.orologio));
t('a parole', J([165 * MIN, 120 * MIN, 61 * MIN, 60 * MIN, 59 * MIN + 1, MIN, 1000, 0].map(P.manca)) === J(['mancano 2 ore e 45 minuti', 'mancano 2 ore', 'mancano 1 ora e 1 minuto', 'manca 1 ora', 'manca 1 ora', 'manca 1 minuto', 'manca 1 minuto', 'tempo scaduto']), [165 * MIN, 120 * MIN, 61 * MIN, 60 * MIN, 59 * MIN + 1, MIN, 1000, 0].map(P.manca));
t('pagine e blocchi dei simulatori', P.eProva('m/fisica/b9/vis/sim') && !P.eProva('m/fisica/b9/vis') && P.diProve('analisi', 'b11') && !P.diProve('analisi', 'b1') && !P.diProve('algebra', 'b9'));

/* ---------- accordo con i simulatori ---------- */
var FINITE = ['fine', 'voto'], visti = {};
/* nomi delle fasi scritti in un simulatore: fase: 'x', fase = 'x', fase = condizione ? 'x' : 'y' */
function fasi(s) { return (s.match(/\bfase(?::| =) [^;,}]*/g) || []).reduce(function (L, y) { return L.concat((y.match(/'\w+'/g) || []).map(function (z) { return z.slice(1, -1); })); }, []).filter(function (y, i, L) { return L.indexOf(y) === i; }); }
P.ELENCO.forEach(function (e) {
 var parti = e.h.split('/'), f = 'materie/' + parti[1] + '/' + parti[2] + '/simulatore.js', s = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
 t(e.m + ' ' + parti[4] + ': la chiave e lo strumento sono quelli del simulatore', s.indexOf("'" + e.k + "'") > 0 && new RegExp("id: '" + parti[4] + "'").test(s) && parti[1] === e.m, [e.k, f]);
 visti[f] = (visti[f] || []).concat(Object.keys(e.fasi));
 Object.keys(e.fasi).forEach(function (k) {
  var F = e.fasi[k], c = /return s\[c\]/.test(String(F.fine || F.dal)) ? 'campo' : 'durata';
  t(e.m + ' ' + parti[4] + ', fase ' + k + ': c\'è nel simulatore', fasi(s).indexOf(k) >= 0, fasi(s));
  if (c === 'campo') { var letto = null; (F.fine || F.dal)(new Proxy({}, { get: function (o, n) { letto = n; return 0; } })); t('... l\'ora si legge dal campo ' + letto, new RegExp('(st\\.' + letto + ' = |\\b' + letto + ': )Date\\.now\\(\\)').test(s)); }
  else { var min = F.fine({ t0: 0 }) / MIN, durate = (s.match(/DURT? = \d+/g) || []).map(function (y) { return +y.split('= ')[1]; }); t('... dura ' + min + ' minuti anche nel simulatore', durate.indexOf(min) >= 0 && /t0: Date\.now\(\)/.test(s), durate); }
 });
});
Object.keys(visti).forEach(function (f) {
 var s = fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), F = fasi(s).filter(function (y) { return FINITE.indexOf(y) < 0; });
 // "risposte" è anche la fase degli allenamenti di Analisi, che non hanno orologio né stato salvato
 t(f + ': nessuna fase dimenticata', F.every(function (y) { return visti[f].indexOf(y) >= 0; }), F);
});
var html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
t('index.html carica prove.js prima di app.js e ha il posto per l\'orologio', html.indexOf('js/core/prove.js') > 0 && html.indexOf('js/core/prove.js') < html.indexOf('js/app.js') && /<a id="si-prova"[^>]*hidden>/.test(html));
console.log(ok + ' PASS, ' + ko + ' FAIL');
process.exitCode = ko ? 1 : 0;
