/* Test dei pezzi comuni dei laboratori di fisica (materie/fisica/core/lab.js): ritmo del tempo, scale, passi dei comandi, nastri dell'energia. */
var P = require('./lab_fisica_prova.js'), F = P.F, K = F._core, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-9) * Math.max(1, Math.abs(b)); }
/* qualunque durata si vede in un tempo comodo */
(function () { var male = [], T; for (T = 0.01; T < 3e4; T *= 1.13) { var r = K.ritmo(T), s = T / r; if (!(s >= 1.9 && s <= 30.1)) male.push(T.toFixed(3) + ' s → ' + s.toFixed(1)); } t('ritmo: da 10 ms a 8 ore la figura dura da 2 a 30 s', !male.length, male.slice(0, 4).join(', ')); })();
t('ritmo: tra 2 e 12 s è tempo reale', [2, 5, 12].every(function (T) { return K.ritmo(T) === 1; }) && K.ritmo(0) === 1 && K.ritmo(NaN) === 1);
t('ritmo scritto', K.testoRitmo(1) === 'tempo reale' && K.testoRitmo(0.1) === 'rallentato 10×' && K.testoRitmo(100) === 'accelerato 100×' && K.testoRitmo(0.4) === 'rallentato 2,5×', K.testoRitmo(0.4));
/* mappa: andata e ritorno, stessa scala sui due assi, tutto dentro il riquadro */
[{ a: 10, b: 20, w: 400, h: 300, x0: -1, x1: 5, y0: 0, y1: 2 }, { a: 0, b: 0, w: 390, h: 300, x0: 0, x1: 1, y0: -3, y1: 9, basso: true }, { a: 5, b: 5, w: 800, h: 100, x0: 0, x1: 2, y0: 0, y1: 2, sin: true }].forEach(function (o, i) {
 var m = F.mappa(o); t('mappa ' + (i + 1) + ': metri → figura → metri', [[o.x0, o.y0], [o.x1, o.y1], [0.3, 0.7]].every(function (p) { return vic(m.x(m.X(p[0])), p[0]) && vic(m.y(m.Y(p[1])), p[1]); }));
 t('mappa ' + (i + 1) + ': stessa scala, y verso l’alto, dentro il riquadro', m.kx === m.ky && m.Y(o.y1) < m.Y(o.y0) && m.X(o.x0) >= o.a - 1e-9 && m.X(o.x1) <= o.a + o.w + 1e-9 && m.Y(o.y1) >= o.b - 1e-9 && m.Y(o.y0) <= o.b + o.h + 1e-9);
});
(function () { var o = { a: 40, b: 14, w: 286, h: 236, x0: -2, x1: 2, y0: -5, y1: 6, uguale: false }, m = F.mappa(o); t('mappa con scale diverse: riempie il riquadro', vic(m.X(-2), 40) && vic(m.X(2), 326) && vic(m.Y(-5), 250) && vic(m.Y(6), 14)); })();
t('passo dei comandi: arrotonda e resta nei limiti', K.alPasso(0.1237, { passo: 0.05 }) === 0.1 && K.alPasso(9, { passo: 1, min: 0, max: 5 }) === 5 && K.alPasso(-9, { min: 0 }) === 0 && K.alPasso(0.30000000000000004, { passo: 0.1 }) === 0.3);
/* nastro dell'energia: i pezzi sono in fila, lunghi quanto valgono, e riempiono il nastro se la somma è il totale */
(function () { var r = K.pezziNastro([{ v: 3 }, { v: 1 }, { v: 0 }, { v: 4 }], 800, 8); t('nastro: pezzi proporzionali e in fila', vic(r[0][1], 300) && vic(r[1][0], 300) && vic(r[1][1], 100) && r[2][1] === 0 && vic(r[3][0] + r[3][1], 800)); r = K.pezziNastro([{ v: 2 }, { v: -1 }], 100, 4); t('nastro: mai lunghezze negative, il totale lascia vuoto quello che manca', vic(r[0][1], 50) && r[1][1] === 0); t('nastro vuoto', K.pezziNastro([{ v: 0 }], 100)[0][1] === 0); })();
t('numeri: i resti di arrotondamento diventano 0', F.n(1e-12) === '0' && F.n(-3e-13) === '0' && F.n(-2.5) === '−2,50');
t('decimali delle tacche', F.dp(0.5) === 1 && F.dp(0.05) === 2 && F.dp(1) === 0 && F.dp(20) === 0 && F.dp(0.001) === 3);
/* gli strumenti di tutti i blocchi aperti con la base comune hanno il loro script in index.html, dopo la base e dopo l'atlante */
(function () {
 var fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), H = fs.readFileSync(R + '/index.html', 'utf8'), base = H.indexOf('materie/fisica/core/lab.js'), male = [];
 t('index.html: la base dei laboratori viene dopo js/lab e dopo core/ui.js', base > H.indexOf('js/lab/lab.js') && base > H.indexOf('materie/fisica/core/ui.js') && H.indexOf('js/lab/lab.js') > 0);
 for (var n = 1; n <= 8; n++) fs.readdirSync(R + '/materie/fisica/b' + n).filter(function (f) { return /^lab_.*\.js$/.test(f); }).forEach(function (f) { var i = H.indexOf('materie/fisica/b' + n + '/' + f); if (i < 0 || i < base || i < H.indexOf('materie/fisica/b' + n + '/atlante.js')) male.push('b' + n + '/' + f); });
 t('index.html: ogni lab_*.js di fisica è caricato, dopo la base e dopo l’atlante del blocco', !male.length, male.join(', '));
})();
console.log('\n' + ok + ' ok, ' + ko + ' ko'); process.exit(ko ? 1 : 0);
