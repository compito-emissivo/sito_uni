/* Disegni da tastiera (js/core/disegni.js): parte pura, più il controllo che i laboratori dichiarino bene i pezzi cliccabili. */
const fs = require('fs'), path = require('path'), X = require('../js/core/disegni.js');
let ok = 0, ko = 0; const t = (n, c, x) => { c ? ok++ : ko++; if (!c) console.log('FAIL ' + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
const eq = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
/* generatore a parte, per non dipendere da Math.random */
let seme = 20261224; const caso = () => (seme = seme * 48271 % 2147483647) / 2147483647;

/* direzioni */
t('frecce', eq(X.direzione('ArrowRight'), [1, 0]) && eq(X.direzione('ArrowLeft'), [-1, 0]) && eq(X.direzione('ArrowUp'), [0, 1]) && eq(X.direzione('ArrowDown'), [0, -1]));
t('altri tasti', X.direzione('a') === null && X.direzione('Enter') === null);

/* sposta: resta sulla griglia, si muove sempre (se i limiti lo permettono), non supera il passo */
t('sulla griglia', eq(X.sposta([10, 10], [1, 0], 5, 1), [15, 10]) && eq(X.sposta([10, 10], [0, -1], 5, 3), [10, -5]));
t('da fuori griglia il primo passo ci porta sopra', eq(X.sposta([13, 10], [1, 0], 5, 1), [15, 10]) && eq(X.sposta([13, 10], [-1, 0], 5, 1), [10, 10]));
t('limiti', eq(X.sposta([18, 0], [1, 0], 5, 4, [0, 0, 20, 20]), [20, 0]) && eq(X.sposta([-3, 99], [0, 0], 5, 0, [0, 0, 20, 20]), [0, 20]));
let g = 0; for (let i = 0; i < 4000; i++) {
 const s = [1, 2.5, 5, 0.1][i % 4], p = [caso() * 200 - 100, caso() * 200 - 100], n = 1 + Math.floor(caso() * 5), d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(caso() * 4)], k = d[0] ? 0 : 1;
 const q = X.sposta(p, d, s, n), m = (q[k] - p[k]) * d[k], r = q[k] / s; if (m > 1e-9 && m <= n * s + 1e-6 && m > (n - 1) * s - 1e-6 && Math.abs(r - Math.round(r)) < 1e-6 && q[1 - k] === p[1 - k]) g++;
}
t('sposta, 4000 casi: verso giusto, mai più di n passi, sempre sulla griglia', g === 4000, g);

/* vicino: da ogni pezzo di una griglia 4 × 5 le frecce portano a quello accanto */
const G = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) G.push([c * 40, r * 30]);
let v = 0, tot = 0; G.forEach((p, i) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const L = G.filter(q => q !== p), k = X.vicino(p, L, d), a = G.findIndex(q => q[0] === p[0] + d[0] * 40 && q[1] === p[1] + d[1] * 30); tot++; if (a < 0 ? k < 0 || L[k][0] !== p[0] && L[k][1] !== p[1] : L[k] === G[a]) v++; }));
t('vicino su una griglia', v === tot, [v, tot]);
t('vicino: niente da quella parte', X.vicino([0, 0], [[-5, 0], [0, 9]], [1, 0]) === -1);

/* assi: per ogni vista i tre assi sono diversi e i primi due vanno davvero a destra e in alto sullo schermo */
let a = 0, casi = 0; for (let y = -3; y <= 3; y += 0.17) for (let z = -1.4; z <= 1.4; z += 0.2) {
 const r = [-Math.sin(y), Math.cos(y), 0], u = [-Math.sin(z) * Math.cos(y), -Math.sin(z) * Math.sin(y), Math.cos(z)], A = X.assi(r, u); casi++;
 if (new Set(A.map(x => x[0])).size === 3 && r[A[0][0]] * A[0][1] >= Math.SQRT1_2 - 1e-9 && u[A[1][0]] * A[1][1] > 0) a++;
}
t('assi in 3D', a === casi, [a, casi]);

/* parole */
t('numeri', X.num(-2.504) === '−2,5' && X.num(10) === '10' && X.num(1 / 3) === '0,33');
t('posto', X.posto(20, -7.5) === '20 a destra, 7,5 in basso' && X.posto(-3, 0) === '3 a sinistra, 0 in alto');

/* nei laboratori: data-premi non è mai vuoto e non sta su una cella di tabella (perderebbe il ruolo di cella: ci va un pulsante dentro) */
const file = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? file(path.join(d, f.name)) : /\.js$/.test(f.name) ? [path.join(d, f.name)] : []);
const male = file(path.join(__dirname, '../materie')).filter(f => /data-premi=""|h\('t[dh]', \{[^}]*'data-premi'|<t[dh][^>]*data-premi/.test(fs.readFileSync(f, 'utf8')));
t('data-premi usato bene', !male.length, male);
console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exit(ko ? 1 : 0);
