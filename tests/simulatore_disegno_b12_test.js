/* Test del simulatore del parziale (Disegno, Blocco 12). I numeri dei controlli si rifanno a partire dal TESTO dell'esercizio
 * (così si verifica anche che i dati bastino) oppure per punti sul solido, senza usare le formule di prove.js. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js');
const m = '../materie/disegno/'; ['b3', 'b4', 'b6', 'b11', 'b12', 'b13'].forEach(b => { require(m + b + '/dati.js'); });
const D = require(m + 'b11/insiemi.js'); require(m + 'b11/atlante.js'); require(m + 'b13/iso.js'); require(m + 'b13/atlante.js'); require(m + 'b3/atlante.js'); require(m + 'b4/atlante.js');
['b3', 'b4', 'b6', 'b11', 'b13'].forEach(b => { require(m + b + '/risposte.js'); });
const M = require(m + 'b12/prove.js'), A = require(m + 'b12/simulatore.js'), P = require(m + 'core/pezzi.js'), S = require(m + 'core/solidi.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
const vic = (a, b, e) => Math.abs(a - b) <= e, nn = s => (s.replace(/−/g, '-').match(/-?\d+(?:,\d+)?/g) || []).map(x => +x.replace(',', '.')), q2 = Math.SQRT1_2;
const TIPI = Object.keys(M.GEN), nuovi = (tipo, n, o) => Array.from({ length: n }, (_, i) => M.genera(tipo, 1000 + i * 37, o));

/* forma comune */
TIPI.forEach(tipo => nuovi(tipo, 25).forEach(e => {
 const n = tipo + ' ' + e.seme, s = [e.titolo, e.testo, e.spiega].concat(...e.controlli.map(c => [c.d, ...(c.o || []), ...(c.per || [])])).join(' | ');
 t(n + ' completo', e.titolo && e.testo.length > 60 && e.controlli.length && e.soluzione.length && e.griglia.length >= 4 && e.spiega.length > 40);
 t(n + ' dati dell\'esercizio', e.dato.length || e.scena || tipo === 'iso');
 t(n + ' testi puliti', !/undefined|NaN|null/.test(s), s.match(/.{30}(undefined|NaN|null)/)); t(n + ' figure pulite', [...e.dato, ...e.soluzione].every(f => /^<svg/.test(f[1]) && !/NaN|undefined|Infinity/.test(f[1])));
 t(n + ' controlli', e.controlli.every(c => c.v !== undefined ? isFinite(c.v) && c.v >= 0 && c.tol >= 0 : c.ok >= 0 && c.ok < (c.o || c.fig).length && new Set(c.o || c.fig).size === (c.o || c.fig).length), JSON.stringify(e.controlli.map(c => [c.v, c.o])));
}));

/* geometria: conti rifatti dal testo e per punti sul solido */
const limite = (f, a, b) => { for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (f(c)) a = c; else b = c; } return a; };
nuovi('geometria', 14, { forma: 'piramide' }).forEach(e => {
 const [L, H, dia, lu, zc] = nn(e.testo), c = e.controlli.map(x => x.v), r = dia / 2, k = z => L / 2 * (H - z) / H, C = [L / 2, lu / 2];
 t('piramide alto/basso ' + e.seme, vic(c[0], k(zc + r), 0.02) && vic(c[1], k(zc - r), 0.02), c);
 // appena sopra il cilindro, sull'asse x: il solido è solo piramide
 t('piramide sul solido ' + e.seme, vic(limite(y => e.sol.dentro([C[0], C[1] + y, zc + r + 0.01]), 0, L), c[0], 0.05));
 // lo spigolo sta sul cilindro: distanza dall'asse uguale al raggio
 t('piramide spigolo ' + e.seme, vic(Math.hypot(k(c[2]), c[2] - zc), r, 0.02) && c[2] > zc);
 // tra le due quote il cilindro è più largo: altrimenti la domanda sugli spigoli non avrebbe senso
 t('piramide una sola uscita ' + e.seme, k(zc) < r && k(zc - r) > 0 && zc - r > 0);
});
nuovi('geometria', 14, { forma: 'cono' }).forEach(e => {
 const [base, H, dia, L, zc] = nn(e.testo), c = e.controlli.map(x => x.v), r = dia / 2, k = z => base / 2 * (H - z) / H; let mi = 1e9;
 for (let a = 0; a < 6.2832; a += 0.0005) { const z = zc + r * Math.sin(a), y = r * Math.cos(a), x2 = k(z) ** 2 - y * y; mi = Math.min(mi, Math.sqrt(x2)); }
 t('cono ' + e.seme, vic(c[0], k(zc + r), 0.02) && vic(c[1], k(zc - r), 0.02) && vic(c[2], mi, 0.02), [c, mi]); t('cono attraversato ' + e.seme, mi > 0 && zc > r && L > base);
 t('cono sul solido ' + e.seme, vic(limite(x => e.sol.dentro([L / 2 + x, base / 2, zc + r + 0.01]), 0, L / 2), c[0], 0.05));
});
nuovi('geometria', 14, { forma: 'sfera' }).forEach(e => {
 const R = +/SR(\d+)/.exec(e.testo)[1], r = +/⌀(\d+)/.exec(e.testo)[1] / 2, c = e.controlli.map(x => x.v); let zmax = 0, lo = 1e9, hi = -1e9, dist = [];
 for (let a = 0; a < 6.2832; a += 0.001) { const h = Math.sqrt(R * R - r * r), u = r * Math.cos(a), z = h * q2 + u * q2, x = -h * q2 + u * q2, y = r * Math.sin(a); if (!vic(Math.hypot(x, y, z), R, 1e-9)) dist.push(1); zmax = Math.max(zmax, z); lo = Math.min(lo, z); hi = Math.max(hi, z); }
 t('sfera ' + e.seme, !dist.length && vic(c[0], Math.sqrt(R * R - r * r), 0.02) && vic(c[1], zmax, 0.02) && vic(c[2], hi - lo, 0.02), c);
 const Z = [-q2, 0, q2]; t('sfera forata davvero ' + e.seme, !e.sol.dentro([R + Z[0] * R * 0.7, R, R * 0.7 * q2]) && e.sol.dentro([R - 1, R, R - 2]) && e.sol.dentro([3, R, 1]) );
});

/* assonometria: ingombro dai cubetti di 1 mm del solido, con le regole scritte nel testo */
nuovi('assonometria', 24).forEach(e => {
 if (!/ingombro/.test(e.testo)) { t('leva: misure nel testo', nn(e.testo).length > 5, e.testo); return; }
 const cav = /cavaliera/.test(e.testo), dim = nn(/ingombro ([^m]+) mm/.exec(e.testo)[1]), c = e.controlli.map(x => x.v), K = Math.sqrt(3) / 2;
 // isometrica: X e Y a 30° dai due lati; si vede da davanti a sinistra o da davanti a destra
 const PR = cav ? [(x, y, z) => [x + y / 2 * q2, z + y / 2 * q2]] : [(x, y, z) => [(x + y) * K, z + (y - x) / 2], (x, y, z) => [(x - y) * K, z + (x + y) / 2]];
 const es = PR.map(f => { const B = [1e9, 1e9, -1e9, -1e9]; for (let x = 0; x < dim[0]; x++) for (let y = 0; y < dim[1]; y++) for (let z = 0; z < dim[2]; z++) if (e.solido.dentro([x + 0.5, y + 0.5, z + 0.5])) for (let i = 0; i < 8; i++) { const p = f(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2)); B[0] = Math.min(B[0], p[0]); B[1] = Math.min(B[1], p[1]); B[2] = Math.max(B[2], p[0]); B[3] = Math.max(B[3], p[1]); } return [B[2] - B[0], B[3] - B[1]]; });
 t((cav ? 'cavaliera ' : 'isometrica ') + e.seme, es.some(b => vic(c[0], b[0], 1.2) && vic(c[1], b[1], 1.2)), [c, es]);
});

/* sezione: zone contate riempiendo una griglia sul piano scritto nel testo */
nuovi('sezione', 40).forEach(e => {
 if (e.titolo !== 'Pezzo con fori e cavità') { const H = +/alto (\d+)/.exec(e.testo)[1], pr = +/profondo (\d+)/.exec(e.testo)[1], R = +/Testa ⌀(\d+)/.exec(e.testo)[1] / 2, go = nn(/gola larga (.*?) mm/.exec(e.testo)[1]), w = go[0] / 2 + pr - go[1], g = e.controlli.map(c => nn(c.o[c.ok])[0]); // V di 90°: dal bordo della gola si allarga di 1 mm per parte ogni mm di altezza
  t('perno ' + e.seme, vic(g[0], H - pr, 0.06) && vic(g[1], 2 * Math.sqrt(R * R - w * w), 0.06) && /ellisse/.test(e.controlli[2].o[e.controlli[2].ok]), [g, H, pr, R]); return; }
 const c = e.pezzo, [a, , z] = c.dim, y = nn(/(?:a )([\d, e]+) mm dalla faccia/.exec(e.testo)[1]); t('piani nel testo ' + e.seme, c.sez.every(s => y.includes(s[2])));
 const N = c.modo === 'semi' ? a / 2 : 0, G = {}; let n = 0; const qui = x => (c.sez.find(s => (s[0] === null || x >= s[0]) && (s[1] === null || x <= s[1])) || c.sez[0])[2];
 const base = c.se ? c.se() : c.solido, sol = base && base.dentro ? base : c.solido; for (let x = N + 0.5; x < a; x++) for (let k = 0.5; k < z; k++) if (sol.dentro([x, qui(x), k])) G[x + '_' + k] = 0;
 Object.keys(G).forEach(k => { if (G[k]) return; n++; const L = [k]; G[k] = n; while (L.length) { const [x, w] = L.pop().split('_').map(Number); [[x + 1, w], [x - 1, w], [x, w + 1], [x, w - 1]].forEach(p => { const j = p.join('_'); if (G[j] === 0) { G[j] = n; L.push(j); } }); } });
 t('zone ' + e.seme, n === e.controlli[0].v, [n, e.controlli[0].v, c.modo, JSON.stringify(c.sez)]);
});

/* complessivi e particolari */
D.elenco.forEach(I => {
 const e = M.genera('complessivo', 5, { gruppo: I.id }), c = e.controlli.map(x => x.v), nomi = /vite|dado|albero|perno|spina|linguetta|chiavetta|montante|asse|anello|rosetta|rondella|bullone|prigionier/i;
 t(I.id + ' interi', c[0] === I.pezzi.filter(p => nomi.test(p.nome)).reduce((a, p) => a + p.q, 0), [c[0], I.pezzi.map(p => p.nome + ':' + !!p.intero)]); t(I.id + ' distinta', c[1] === new Set(I.pezzi.map(p => p.nome)).size); t(I.id + ' misure', nn(e.testo).length > 8, e.testo);
});
M.CON_PARTI.forEach(G => nuovi('particolare', 8, { gruppo: G }).forEach(e => { const c = e.controlli[0]; t('particolare ' + G, e.scena.gruppo === G && c.fig.length === 4 && /^Giusto/.test(c.per[c.ok]) && c.per.filter(x => /^Giusto/.test(x)).length === 1 && D.trova(G).pezzi.some(p => p.id === e.scena.evidenzia)); }));

/* accoppiamenti: limiti rifatti con i soli numeri del testo */
nuovi('iso', 120).forEach(e => {
 const IT = {}; e.testo.replace(/IT(\d+) = (\d+)/g, (_, n, v) => { IT[n] = +v; }); const dev = {}; e.testo.replace(/(foro|albero) ([A-Za-z])(\d*) (superiore|inferiore) ([+−]?\d+) µm/g, (_, x, l, g, q, v) => { dev[l] = [q, nn(v)[0]]; });
 const zona = (l, g) => dev[l][0] === 'superiore' ? [dev[l][1] - IT[g], dev[l][1]] : [dev[l][1], dev[l][1] + IT[g]]; let f, a, v = {};
 e.controlli.forEach(c => { v[c.d.replace('Il primo limite: g', 'G')] = c.v !== undefined ? c.v : c.o[c.ok]; });
 if (v['Quale albero scegli?']) { const alt = e.controlli[0].o.map(x => [x, dev[x[0]][1] - IT[7]]).filter(x => x[1] > 0).sort((x, y) => x[1] - y[1]); t('scelta ' + e.seme, alt[0][0] === v['Quale albero scegli?'] && alt[0][1] === v['Interferenza minima'] && alt[0][1] + IT[6] + IT[7] === v['Interferenza massima'], [alt, v]); return; }
 const w = /⌀\d+ ([A-Z])(\d+)\/([a-z])(\d+)/.exec(e.testo); f = dev[w[1]] ? zona(w[1], w[2]) : [0, IT[w[2]]]; a = dev[w[3]] ? zona(w[3], w[4]) : [-IT[w[4]], 0];
 const Gx = f[1] - a[0], Gn = f[0] - a[1], tipo = Gn >= 0 ? 'Con gioco' : Gx <= 0 ? 'Con interferenza' : 'Incerto';
 t('iso ' + e.seme, v['Che accoppiamento è?'] === tipo && (v['Gioco massimo'] === undefined || v['Gioco massimo'] === Gx) && (v['Gioco minimo'] === undefined || v['Gioco minimo'] === Gn) && (v['Interferenza massima'] === undefined || v['Interferenza massima'] === -Gn) && (v['Interferenza minima'] === undefined || v['Interferenza minima'] === -Gx), [w[0], f, a, v]);
 t('sistema ' + e.seme, !v['Quale sistema?'] || v['Quale sistema?'] === (w[1] === 'H' ? 'Foro base' : 'Albero base'));
});

/* prove intere e prove vere */
for (let i = 0; i < 60; i++) { const p = M.componi(i + 1), q = M.componi(i + 1), G = p.es.filter(x => x[2].gruppo).map(x => x[2].gruppo); t('prova ' + i, JSON.stringify(p) === JSON.stringify(q) && p.es.map(x => x[0]).join() === M.PIANI[p.piano].t.join() && new Set(G).size === 1 && G.length === 2); }
t('le tre strutture escono', new Set(Array.from({ length: 60 }, (_, i) => M.componi(i + 1).piano)).size === 3); t('ogni struttura ha complessivo e ISO', M.PIANI.every(p => p.t.includes('complessivo') && p.t.includes('iso')));
M.VERE.forEach(v => v.e.forEach(x => x[1].forEach(id => { const o = A._core.vera(id); t('prova vera ' + id, o.t.length > 40 && o.r && o.r.length > 40 && !!o.b, [o.b, o.t.length, (o.r || '').length]); })));
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b12'), un = b.dispense[0].unita.map(u => u.id); t('unità', TIPI.every(x => un.includes(M.UNIT[x])) && un.length === 6 && A.tools.every(x => x.units.every(u => un.includes(u)))); t('coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('giusto', M.giusto({ v: 12.3, tol: 0.5 }, '12,6') && !M.giusto({ v: 12.3, tol: 0.5 }, '13') && M.giusto({ v: -3, tol: 0 }, '−3') && !M.giusto({ v: 0, tol: 1 }, '') && M.giusto({ o: ['x'], ok: 0 }, 0) && !M.giusto({ o: ['x'], ok: 0 }, undefined));
/* 'cava per linguetta' nella leva da assonometria è solo una sagoma con tutte le misure date */
const pul = s => s.replace(/cava per linguetta/g, 'cava');
/* linguette fuori dal parziale: mai nelle prove generate né negli allenamenti, segnalate nelle prove vere */
const lin = /linguett|chiavett/i, haLin = G => D.trova(G).pezzi.some(p => lin.test(p.nome));
for (let i = 0; i < 300; i++) t('gruppo senza linguetta ' + i, M.componi(i + 1).es.every(x => !x[2].gruppo || !haLin(x[2].gruppo)));
for (let i = 0; i < 25; i++) { const es = M.componi(i + 1).es.map(x => M.genera(x[0], x[1], x[2])).concat(M.genera('complessivo', i + 1), M.genera('particolare', i + 1)); t('senza linguette ' + i, es.every(e => !lin.test(pul(e.testo + e.spiega + e.griglia.join() + e.titolo)) && !(e.scena && haLin(e.scena.gruppo)))); }
t('gruppi del parziale', M.NEL_PARZIALE.length === 4 && M.CON_PARTI.length === 3 && !M.NEL_PARZIALE.some(haLin)); t('gruppo con linguetta su richiesta', lin.test(M.genera('complessivo', 5, { gruppo: 'puleggia' }).griglia.join()));
t('prove vere con linguetta', [].concat(...M.VERE.map(v => [].concat(...v.e.map(x => x[1])))).filter(id => lin.test(pul(A._core.vera(id).t))).join() === M.CON_LINGUETTA.join()); t('durata', A._core.DUR === 240);
t('tempo', A._core.tempo(10800000) === '3:00:00' && A._core.tempo(61000) === '0:01:01'); t('riuscito', A._core.riuscito({ c: 2, ct: 2, g: 3, gt: 4 }) && !A._core.riuscito({ c: 1, ct: 2, g: 4, gt: 4 }) && !A._core.riuscito({ c: 2, ct: 2, g: 2, gt: 4 }));
console.log('simulatore_disegno_b12: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
