/* Formule scritte sotto le curve di "Come dipende?" (materie/fisica/core/legge.js e campo `leggi` dei laboratori).
 * 1) una formula scritta in una riga diventa il disegno giusto, con la sua lettura a parole; una scritta male viene rifiutata;
 * 2) ogni laboratorio ha la formula di ogni grandezza, tranne quelle elencate in SENZA (che spiegano perché non c'è);
 * 3) il controllo che rilegge le formule (P.formule, in lab_fisica_prova.js, chiamato per ogni laboratorio dai test dei blocchi) si accorge
 *    davvero di una formula sbagliata: qui se ne rovinano tante apposta, una per una. */
var P = require('./lab_fisica_prova.js'), F = P.F, K = F.formula, D = F.DIPENDE, ok = 0, ko = 0;
function t(nome, cond, info) { if (cond) ok++; else { ko++; console.log('KO ' + nome + (info !== undefined ? '\n     ' + info : '')); } }
function vicino(a, b) { return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)); }

/* ---------- 1) scrittura e lettura ---------- */
var V = { m: 2, g: 9.81, h: 3, L: 1.5, M: 4, m_1: 1.2, m_2: 5, v_0: 7, 'θ': 0.4, 'θ_0': 0.9, 'μ_s': 0.35, k: 0.8, t: 1.7, R: 0.6, J: 0.3, 'α': 0.7, d: 0.25 }, s = Math.sin, c = Math.cos, q = Math.sqrt;
[['m g (3 − 2 cos θ₀)', 'm g (3 − 2 cos θ₀)', 2 * 9.81 * (3 - 2 * c(0.9))],
 ['(m₂ − m₁) g/(m₁ + m₂ + M/2)', null, (5 - 1.2) * 9.81 / (1.2 + 5 + 2)],
 ['v₀²/(2 g)', null, 49 / 19.62], ['v₀² sin 2θ/g', null, 49 * s(0.8) / 9.81], ['√(2 g h |m₁ − m₂|/(m₁ + m₂))', null, q(2 * 9.81 * 3 * 3.8 / 6.2)],
 ['v₀ e^(−k t)', null, 7 * Math.exp(-0.8 * 1.7)], ['½ m v₀²', null, 49], ['⅓ √(g L sin³α)', null, q(9.81 * 1.5 * Math.pow(s(0.7), 3)) / 3], ['5 {h/R} J/(7 m)', null, 5 * 5 * 0.3 / 14],
 ['m g (1 − ¾ cos²θ₀)', null, 2 * 9.81 * (1 - 0.75 * c(0.9) * c(0.9))], ['tan θ/μ_s − 1', null, Math.tan(0.4) / 0.35 - 1], ['M/m g', null, 4 / 2 * 9.81], ['m g/(k d) h', null, 2 * 9.81 / (0.8 * 0.25) * 3], ['−g (sin θ + μ_s cos θ)', null, -9.81 * (s(0.4) + 0.35 * c(0.4))]
].forEach(function (z) { var r = P.letta(z[0])[0], v = P.conto(r, V).v[0]; t('«' + z[0] + '» si disegna e si rilegge con lo stesso valore', vicino(v, z[2]), r + ' = ' + v + ', atteso ' + z[2]); });
t('frazioni e radici diventano disegni veri', K.html('v = √(2 g h/m)') === '<i>v</i> = <span class="fl-ra"><span class="fl-rs">√</span><span class="fx-rt"><span class="fx-fr"><span>2<i>g</i><i>h</i></span><span><i>m</i></span></span></span></span>', K.html('v = √(2 g h/m)'));
t('radice, tonde e sbarre alte solo se dentro c’è una frazione', !/fl-/.test(K.html('√(5 g L) (a + b) |a − b| (a + b)²')) && K.html('(a/b − 1)² ω²').match(/fl-pa|fl-su/g).join() === 'fl-pa,fl-su' && /fl-pa fl-ba/.test(K.html('|a − b/2|')) && /fl-pa/.test(K.html('(1 − ¾ x)')) && /fl-pa/.test(K.html('(7 − 5 {h/R})')) && P.letta('(a/b − 1)²')[0] === '(a/b − 1)²', K.html('(a/b − 1)² ω²'));
t('a parole', P.letta('T = m g (3 − 2 cos θ₀)')[1] === 'T uguale a m g aperta tonda 3 meno 2 coseno di teta 0 chiusa tonda', P.letta('T = m g (3 − 2 cos θ₀)')[1]);
t('in evidenza solo il simbolo che si sta cambiando', K.html('m₁ m m_{1}/m₂', 'm₁').match(/<b class="fl-x"><i>m<\/i><sub>1<\/sub><\/b>/g).length === 2 && K.html('m₁ m m_{1}/m₂', 'm').match(/fl-x/g).length === 1 && !/fl-x/.test(K.html('m₁ m₂', 'm')) && !/fl-x/.test(K.html('m g')), K.html('m₁ m m_{1}/m₂', 'm₁'));
t('in evidenza anche dentro una nota', /finché tan <b class="fl-x">θ<\/b> ≤ μ<sub>s<\/sub>, cioè &lt; 5/.test(K.nota('finché $tan θ ≤ μ_s$, cioè < 5', 'θ').replace(/<span class="si-voce">[^<]*<\/span>|<span[^>]*>|<\/span>/g, '')), K.nota('finché $tan θ ≤ μ_s$, cioè < 5', 'θ'));
t('simboli di una formula, scritti in un modo solo', K.simboli('v₀ = √(2 g h_{max}) + v_{0} θ′').join() === 'v_0,g,h_max,θ′' && K.simboli('con $k = 1/2$ e $I = k m R²$', true).join() === 'k,I,m,R', K.simboli('v₀ = √(2 g h_{max}) + v_{0} θ′').join());
[['massa m₁', 'm₁'], ['angolo θ', 'θ'], ['attrito μ_s', 'μ_s'], ['velocità iniziale v₀, verso destra', 'v₀'], ['durata del colpo', ''], ['quota del colpo h/R', '']].forEach(function (z) { t('simbolo del cursore «' + z[0] + '»', K.simbolo({ nome: z[0] }) === z[1], K.simbolo({ nome: z[0] })); }); t('simbolo dato a mano', K.simbolo({ nome: 'quota del colpo h/R', sim: '{h/R}' }) === '{h/R}');
['a = b +', 'a = (b', 'a = §', 'sin', 'a b c)', 'a = √(b', 'a = b//c', 'a = |b', '', 'a = b ='].forEach(function (z) { var no = false; try { K.html(z); } catch (e) { no = true; } t('scritta male, rifiutata: «' + z + '»', no); });

/* quali formule si leggono sotto la curva: in ordine di x, quella di adesso segnata; se sono più di tre solo quella di adesso */
function giro(L, ora) { function r(f) { var a = f === undefined ? [NaN] : [1]; a.leggi = { y: f || '' }; return a; } return D.formule(L.map(r), r(ora), 'y', 0).map(function (z) { return z.f + (z.nota ? '[' + z.nota + ']' : '') + (z.ora ? '*' : ''); }).join(' | '); }
t('una formula sola lungo la curva', giro(['a = b; x'], 'a = b; x') === 'a = b[x]*', giro(['a = b; x'], 'a = b; x')); t('due formule in ordine di x, segnata quella di adesso con la sua nota', giro(['a = 0; fermo', 'a = 0; fermo', 'a = b; si muove', 'a = b; di più'], 'a = b; di più') === 'a = 0[fermo] | a = b[di più]*', giro(['a = 0; fermo', 'a = 0; fermo', 'a = b; si muove', 'a = b; di più'], 'a = b; di più'));
t('più di tre formule: resta quella di adesso', giro(['a = 0', 'a = 1', 'a = 2', 'a = 3'], 'a = 2') === 'a = 2*'); t('dove la grandezza non c’è non c’è neanche la formula', giro([undefined, 'a = 1'], undefined) === 'a = 1', giro([undefined, 'a = 1'], undefined));

/* ---------- 2) ci sono in ogni laboratorio ---------- */
var LAB = { 1: ['eulero', 'moto', 'vettori'], 2: ['proiettile', 'curvo', 'fiume'], 3: ['carrucole', 'frenata', 'treno'], 4: ['piano', 'curva', 'slitte', 'anello', 'eulero'], 5: ['energia', 'pendolo', 'molla', 'potenza'], 6: ['urto1', 'urto2', 'razzo', 'corda'], 7: ['inerzia', 'carrucola', 'asta', 'scala'], 8: ['piano', 'biliardo', 'cuneo', 'cupola'] };
var SENZA = { 'b1/eulero': ['ex', 'ev'], 'b1/moto': ['dx', 's', 'vm', 'rm', 'xm'], 'b4/eulero': ['em'], 'b5/energia': ['T'], 'b6/urto2': ['tot'], 'b8/cupola': ['x'] };
var OPZ = { 'b5/energia': { altri: { pozzo: [1, -1] } }, 'b8/biliardo': { extra: function (p, M) { return { h: p.hq * p.R, 'ω_0': M.B.w0 }; } }, 'b8/cuneo': { extra: function () { return { R: 0.1 }; } } };
var fs = require('fs'), path = require('path'), n, quante = 0, rotte = 0, giri = 0; for (n = 1; n <= 8; n++) fs.readdirSync(path.join(__dirname, '../materie/fisica/b' + n)).forEach(function (f) { var m = /^lab_(\w+)\.js$/.exec(f); if (m) t('b' + n + '/' + m[1] + ' è nell’elenco di questo test', LAB[n].indexOf(m[1]) >= 0); });

/* ---------- 3) una formula rovinata viene scoperta ---------- */
var GUASTI = [['un numero', /(^|[ (−])(\d+)(?![,\d}°])/, function (x, a, k) { return a + (+k + 1); }], ['un segno', /( )([+−])( )/, function (x, a, z, b) { return a + (z === '+' ? '−' : '+') + b; }], ['una funzione', /sin|cos|tan/, function (x) { return x === 'sin' ? 'cos' : 'sin'; }], ['un esponente', /²/, function () { return '³'; }], ['un fattore di meno', /(m|M|g|h|L) (?=[a-zA-Zμθα(√])/, function () { return ''; }], ['un mezzo di meno', /[½⅓⅔¼¾] /, function () { return ''; }]];
for (n in LAB) LAB[n].forEach(function (k) {
 var nome = 'b' + n + '/' + k, X = P.apri(+n, k), vera = X.c.leggi, o = OPZ[nome] || {}, muto = function () {}, T, viste = {}, bene, i; t(nome + ' ha le formule', typeof vera === 'function'); if (!vera) return;
 T = P.formule(function (d, si) { bene = si; }, X, nome, { giri: 10, extra: o.extra, altri: o.altri }); t(nome + ': formule giuste', bene); quante += Object.keys(T).length; Object.keys(T).forEach(function (z) { viste[z.slice(0, z.indexOf(': '))] = 1; });
 var S = P.cursori(X)[0], Y = D.grandezze(X.c, X.st), R = D.misura(X.c, X.st, S, X.st.p[S.k] * (S.scala || 1), Y); Y.forEach(function (y, j) { if (isFinite(R[j]) && !viste[y.id]) t(nome + ': «' + y.nome + '» non ha una formula, e lo dice', (SENZA[nome] || []).indexOf(y.id) >= 0 && /^\s*;\s*\S.{10}/.test(R.leggi[y.id] || ''), R.leggi[y.id]); });
 Object.keys(T).sort().forEach(function (z, h) { // a turno, una rottura ogni diciassette possibili: tutte insieme richiedono minuti (provate tutte una volta: 589 su 589 scoperte)
  var id = z.slice(0, z.indexOf(': ')), f = z.slice(z.indexOf(': ') + 2), a = f.indexOf(' = ') + 3; GUASTI.forEach(function (G) {
   var rotta = f.slice(0, a) + f.slice(a).replace(G[1], G[2]), preso = false, usata = false; if (rotta === f || giri++ % 17) return; rotte++;
   X.c.leggi = function (p, M, c) { var r = vera.call(X.c, p, M, c), O = {}; for (var j in r) O[j] = j === id && r[j].split(';')[0].trim() === f ? rotta + r[j].slice(r[j].split(';')[0].length) : r[j]; return O; };
   for (i = 0; i < 25 && !preso; i++) P.formule(function (d, si) { preso = !si; }, X, nome, { giri: 5, extra: o.extra, altri: o.altri }); X.c.leggi = vera; t(nome + ': si accorge di ' + G[0] + ' in «' + rotta + '» (giusta: «' + f + '»)', preso);
  }); });
});
console.log('Formule dei laboratori (fisica): ' + ok + ' OK, ' + ko + ' KO, ' + quante + ' formule rilette, ' + rotte + ' rovinate apposta'); process.exit(ko ? 1 : 0);
