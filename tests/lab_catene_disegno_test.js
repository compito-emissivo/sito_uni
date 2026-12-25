/* Laboratorio "Catene di quote" (Blocco 11 di disegno): il valore si ricalcola con la formula scritta a mano e con le misure lette dalle scritte dello schizzo;
 * le quote non chiudono mai una catena da sole; superfici in ordine, scritte che non si coprono, nomi che indicano il pezzo giusto; diagnosi degli errori. */
const L = require('../materie/disegno/b11/lab_catene.js')._core;
let ok = 0, ko = 0; const t = (n, c, i) => { if (c) ok++; else { ko++; console.log('KO ' + n + (i === undefined ? '' : ' → ' + i)); } };
let seme = 20261225; const rnd = () => (seme = (seme * 48271) % 2147483647) / 2147483647, LARGHI = [300, 350, 420, 700, 900], num = s => +s.replace('−', '-').replace(',', '.');
/* formule scritte a mano: il segno di ogni quota della catena */
const MANO = { forcella: 'A -B -C₁ -C₂', anello: 'G -S₁ -I -S₂', vite: 'R S F -L', mozzo: 'B -S', perno: 'R -T S₁ -I₁ L -I₂ S₂ D', traversa: 'I₁ -S₁ -E₁ B -E₂ -S₂ I₂' };
/* somma con i segni delle misure (o, con tolleranze, somma senza segni) */
const somma = (id, M, tolleranze) => MANO[id].split(' ').reduce((a, x) => { const meno = x[0] === '-', m = M[meno ? x.slice(1) : x]; return a + (tolleranze ? m[1] : meno ? -m[0] : m[0]); }, 0);
const scritte = svg => { const M = {}; (svg.match(/<text[^>]*>[^<]*<\/text>/g) || []).forEach(s => { const m = />(?:[+−] )?(\S+) = ([−\d,]+) ± ([\d,]+)</.exec(s); if (m) M[m[1]] = [num(m[2]), num(m[3])]; }); return M; };

/* punto dentro un pezzo dello schizzo, in pixel e nelle altezze del caso */
function dentro(c, p, X, x, y, st) {
 const ax = q => typeof q === 'string' ? X[q] : typeof q[1] === 'number' ? X[q[0]] + q[1] * (st ? 0.75 : 1) : X[q[0]] + (X[q[1]] - X[q[0]]) * q[2];
 return (p.p || []).some(P => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [x1, y1] = [ax(P[i][0]), P[i][1]], [x2, y2] = [ax(P[j][0]), P[j][1]]; if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) d = !d; } return d; });
}
const tondo = (p, X, ky, x, y) => (p.tondi || []).some(T => Math.hypot(x - X[T[0]], y * ky) < Math.abs(X[T[2]] - X[T[1]]) - 0.5);
const PASSA = { 'perno/rosetta': 1, 'rosetta/vite': 1, 'albero/rosetta': 1, 'albero/dado': 1, 'base/vite': 1 }; // la vite nel foro filettato, gli interi visti davanti ad alberi e viti

L.CATENE.forEach(K => {
 for (let giro = 0; giro < 60; giro++) {
  const c = K.fa(rnd), N = K.id; c.id = K.id; const W = L.cammini(c), s = W[0], V = L.valore(c, s), P = L.percorso(c, s);
  /* quote senza catene chiuse: ogni nuova quota unisce due gruppi di superfici ancora separati */
  const capo = {}; const su = k => capo[k] === undefined || capo[k] === k ? k : su(capo[k]); let chiusa = false; c.quote.forEach(q => { const a = su(q[1]), b = su(q[2]); if (a === b) chiusa = true; capo[a] = b; }); t(N + ' nessuna catena chiusa tra le quote', !chiusa);
  t(N + ' una strada sola', W.length === 1 && Object.keys(s).length === MANO[N].split(' ').length);
  t(N + ' passi uno di seguito all\'altro', P[0].da === c.ris[1] && P[P.length - 1].a === c.ris[2] && P.every((p, i) => (!i || p.da === P[i - 1].a) && p.s === (c.pun[p.a] > c.pun[p.da] ? 1 : -1)));
  t(N + ' quote positive e scritte con al più tre decimali', c.quote.every(q => L.misura(c, q) > 0 && Math.abs(L.misura(c, q) - (c.pun[q[2]] - c.pun[q[1]])) < 1e-9 && q[3] > 0));
  t(N + ' ogni superficie delle quote ha un nome', c.quote.every(q => c.nomi[q[1]] && c.nomi[q[2]]) && c.nomi[c.ris[1]] && c.nomi[c.ris[2]]);
  /* valore dalle scritte del disegno, con la formula fatta a mano */
  const d = L.disegna(c, { W: 700, via: P, tutto: true }), M = scritte(d.svg); t(N + ' tutte le quote scritte sul disegno', Object.keys(M).length === c.quote.length, Object.keys(M).join());
  t(N + ' nominale', Math.abs(somma(N, M) - V.v) < 1e-9, somma(N, M) + ' / ' + V.v); t(N + ' tolleranza', Math.abs(somma(N, M, 1) - V.t) < 1e-9, V.t);
  t(N + ' formula scritta', L.formula(c, s, true).replace(/−/g, '-').replace(/,/g, '.').split(' ').reduce((a, x, i, A) => x === '+' || x === '-' ? a : a + (A[i - 1] === '-' ? -1 : 1) * +x, 0).toFixed(6) === V.v.toFixed(6));
  /* scarti a caso: il gioco preso dalle posizioni dei pezzi è quello della formula, e sta sempre tra minimo e massimo */
  let bene = true, fuori = false; for (let k = 0; k < 25; k++) { const dev = {}; let J = V.v; c.quote.forEach(q => { dev[q[0]] = (2 * rnd() - 1) * q[3]; J += (s[q[0]] || 0) * dev[q[0]]; }); const G = L.giocoCon(c, dev); if (Math.abs(G - J) > 0.0011) bene = false; if (G > V.v + V.t + 1e-6 || G < V.v - V.t - 1e-6) fuori = true; }
  t(N + ' gioco dalle posizioni', bene); t(N + ' sempre tra minimo e massimo', !fuori);
  t(N + ' estremi raggiunti', Math.abs(L.giocoCon(c, L.estremo(c, s, 1)) - V.v - V.t) < 1e-6 && Math.abs(L.giocoCon(c, L.estremo(c, s, -1)) - V.v + V.t) < 1e-6);
  const nu = L.aCaso(c, s, 200, rnd); t(N + ' gruppi a caso dentro i limiti', nu.length === 200 && nu.every(v => v > V.v - V.t - 1e-6 && v < V.v + V.t + 1e-6) && Math.max(...nu) > V.v && Math.min(...nu) < V.v);
  t(N + ' la quota cercata è positiva', V.v > 0);
  /* diagnosi: si riconosce il segno cambiato, la quota dimenticata, massimo e minimo scambiati, le tolleranze con il segno */
  const R = c.quote.filter(q => s[q[0]]), giusti = { v: V.v, M: V.v + V.t, m: V.v - V.t }; R.forEach(q => { const m = s[q[0]] * L.misura(c, q), a = L.diagnosi(c, s, 'v', { v: V.v - 2 * m }), b = L.diagnosi(c, s, 'v', { v: V.v - m }), nome = /segno di (\S+)\./.exec(a), via = /dimentichi (\S+)\./.exec(b), misu = n => { const z = c.quote.filter(x => x[0] === n)[0]; return s[n] * L.misura(c, z); };
   t(N + ' diagnosi segno', nome && Math.abs(misu(nome[1]) - m) < 0.006 || via && false || /dimentichi/.test(a) && Math.abs(misu(/dimentichi (\S+)\./.exec(a)[1]) - 2 * m) < 0.006, a); t(N + ' diagnosi quota dimenticata', via && Math.abs(misu(via[1]) - m) < 0.006 || /segno/.test(b) && Math.abs(2 * misu(/segno di (\S+)\./.exec(b)[1]) - m) < 0.006, b); });
  t(N + ' diagnosi scambio', /scambiato/.test(L.diagnosi(c, s, 'M', { v: V.v, M: V.v - V.t, m: V.v + V.t }))); const alg = R.reduce((a, q) => a + s[q[0]] * q[3], 0); if (Math.abs(Math.abs(alg) - V.t) > 0.01 && V.v) t(N + ' diagnosi tolleranze con il segno', /sommano sempre/.test(L.diagnosi(c, s, 'M', { v: V.v, M: V.v + Math.abs(alg), m: V.v - Math.abs(alg) })));
  /* figura a cinque larghezze */
  if (giro < 12) LARGHI.forEach(w => {
   const D = L.disegna(c, { W: w, via: P, tutto: true }), X = D.X, st = w < 560, nomi = Object.keys(c.pun).sort((a, b) => c.pun[a] - c.pun[b]), qui = N + ' largo ' + w + ': ';
   t(qui + 'superfici in ordine e dentro il foglio', nomi.every((n, i) => X[n] > 0 && X[n] < w && (!i || X[n] >= X[nomi[i - 1]] - 1e-9 && (c.pun[n] - c.pun[nomi[i - 1]] < 1e-9 || X[n] - X[nomi[i - 1]] > 5)))); t(qui + 'numeri', !/NaN|undefined|Infinity/.test(D.svg));
   const r = Object.keys(D.R).filter(k => k !== 'n').map(k => D.R[k]); t(qui + 'quote che non si coprono', r.every((a, i) => r.every((b, j) => i >= j || a.y !== b.y || a.i1 <= b.i0 || b.i1 <= a.i0))); t(qui + 'scritte dentro il foglio', r.every(a => a.tx - a.l / 2 >= 0 && a.tx + a.l / 2 <= w));
   t(qui + 'nomi che non si coprono', D.et.L.every((a, i) => a.x - a.l / 2 >= 0 && a.x + a.l / 2 <= w && D.et.L.every((b, j) => i >= j || a.r !== b.r || Math.abs(a.x - b.x) >= (a.l + b.l) / 2)));
   /* ogni nome indica il suo pezzo, e nessun altro disegnato sopra */
   c.pezzi.forEach((p, i) => { const e = p.et, x = X[e[0]] + (X[e[1]] - X[e[0]]) * e[2], in_ = q => dentro(c, q, X, x, e[3], st) || tondo(q, X, D.B.ky, x, e[3]); t(qui + 'nome sul pezzo: ' + p.n, in_(p) && !c.pezzi.slice(i + 1).some(in_)); });
   /* due pezzi non occupano mai lo stesso posto (tranne la vite nel filetto e gli interi visti davanti) */
   let male = null; for (let x = 3; x < w && !male; x += st ? 4 : 7) for (let y = -50; y < 60; y += 2.3) { const su2 = c.pezzi.filter(p => dentro(c, p, X, x, y, st) || tondo(p, X, D.B.ky, x, y)); if (su2.length > 1 && !(su2.length === 2 && PASSA[su2.map(p => p.n).sort().join('/')])) { male = su2.map(p => p.n).join('/') + ' in ' + x + ' ' + y; break; } } t(qui + 'pezzi separati', !male, male);
  });
 }
});
/* gioco negativo: il rosso copre proprio la zona dove due pezzi si sovrappongono */
[['forcella', [0.5, 0.5, 0, 0.5]], ['anello', [0.5, 0.5, 0]]].forEach(([id, S]) => LARGHI.forEach(w => {
 let i = 0; const c = Object.assign(L.trova(id).fa(() => S[i++ % S.length]), { id }), s = L.cammini(c)[0], V = L.valore(c, s), d = L.estremo(c, s, -1), D = L.disegna(c, { W: w, via: L.percorso(c, s), tutto: true, vis: s, solo: true, dev: d, scala: { V: V, J: L.giocoCon(c, d), nuvola: L.aCaso(c, s, 100, rnd) } });
 const y0 = (() => { const m = /<path d="M[\d.]+ ([\d.]+)L[\d.]+ [\d.]+" fill="none" stroke="#5a6480"/.exec(D.svg); return +m[1]; })(), B = [...D.svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="#c2255c"\/>/g)].map(m => m.slice(1).map(Number));
 t(id + ' ' + w + ' non si monta: minimo negativo', V.v - V.t < 0 && /non si monta/.test(D.svg)); t(id + ' ' + w + ' due zone rosse', B.length === 2 && B.every(b => b[2] > 1));
 t(id + ' ' + w + ' rosso solo dove due pezzi si coprono', B.every(b => [0.15, 0.5, 0.85].every(u => [0.15, 0.5, 0.85].every(v => c.pezzi.filter(p => dentro(c, p, D.X, b[0] + b[2] * u, (y0 - b[1] - b[3] * v) / D.B.ky, w < 560)).length === 2)))); t(id + ' ' + w + ' numeri', !/NaN|undefined/.test(D.svg));
}));
/* le domande che si aprono nel laboratorio: misure prese dal loro testo, risultato uguale alla risposta del sito */
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b11/dati.js'); require('../materie/disegno/b11/risposte.js');
const LAB = require('../materie/disegno/b11/lab_catene.js'), A = require('../materie/disegno/b11/atlante.js'), D = require('../materie/disegno/b11/insiemi.js'), b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b11');
const LETTE = { // id: [espressione sul testo, quote nell'ordine in cui compaiono i numeri (null = non è una quota)]
 'b11-P2.2': [/spessa (\d+) .* profonda (\d+) .* ⌀(\d+)\. .* lunga (\d+) entra per (\d+) mm; .* entra per (\d+) mm .* spessa (\d+)\. .* sono (\d+) mm/, ['S₁', 'T', 'R', 'L', 'I₁', 'I₂', 'S₂', 'D']],
 'b11-P2.3': [/lunga (\d+) riceve due traverse spesse (\d+), ciascuna a (\d+) mm .* per (\d+) mm per parte.* ± ([\d,]+), i 5 e i 10 mm ± ([\d,]+) e i 3 mm ± (\d+,\d+)/, ['B', 'S₁', 'E₁', 'I₁', '±B', '±S₁', '±I₁']],
 'b11-Q7.2': [/A = ([\d,]+) ± ([\d,]+), mozzo B = ([\d,]+) ± ([\d,]+), due rosette C = ([\d,]+) ± ([\d,]+)/, ['A', '±A', 'B', '±B', 'C₁', '±C₁']],
 'b11-Q7.4': [/lunga (\d+), piastra spessa (\d+), rosetta (\d+)\. Il foro cieco è profondo (\d+)/, ['L', 'S', 'R', 'F']] };
const RIS = { 'b11-P2.2': V => ['= ' + L.num(V.v) + ' mm, come nella slide'], 'b11-P2.3': V => ['= ' + L.num(V.v) + ' mm, come nella slide', 'da ' + L.num(V.v - V.t) + ' a ' + L.num(V.v + V.t) + ' mm'], 'b11-Q7.2': V => [') ' + L.num(V.v - V.t) + ' mm'], 'b11-Q7.4': V => [') ' + L.num(V.v) + ' mm'] };
t('stesso elenco di domande', Object.keys(LAB.ESERCIZI).sort().join() === Object.keys(LETTE).sort().join() && A.tools.find(x => x.id === 'catene').compiti.join() === Object.keys(LAB.ESERCIZI).join());
Object.keys(LAB.ESERCIZI).forEach(id => {
 const [caso, v] = LAB.ESERCIZI[id], c = L.trova(caso).fa(rnd, v), V = L.valore(c, L.cammini(c)[0]), T = (b.quesiti[id] || b.testi[id]).t, m = LETTE[id][0].exec(T), sua = b.quesiti[id] ? b.quesiti[id].o[b.quesiti[id].a] : b.risposte[id];
 t(id + ' testo riconosciuto', !!m, T); if (m) LETTE[id][1].forEach((n, i) => { const x = num(m[i + 1]), q = L.quota(c, n.replace('±', '')), y = n[0] === '±' ? q[3] : L.misura(c, q); t(id + ' ' + n + ' come nel testo', Math.abs(y - (n === 'R' && id === 'b11-P2.2' ? x / 2 : x)) < 1e-9, y + ' / ' + x); });
 t(id + ' risultato come nella risposta', RIS[id](V).every(x => sua.indexOf(x) >= 0), sua + ' / ' + RIS[id](V).join()); });
t('le sei tavole aprono il loro gruppo', A.tools[0].compiti.length === 6 && A.tools[0].compiti.every(x => b.testi[x.id] && b.testi[x.id].t.indexOf('"' + D.trova(x.dati).nome + '"') > 0));
t('sei casi con id e nome diversi', L.CATENE.length === 6 && new Set(L.CATENE.map(k => k.id)).size === 6 && new Set(L.CATENE.map(k => k.nome)).size === 6);
console.log('lab_catene_disegno: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
