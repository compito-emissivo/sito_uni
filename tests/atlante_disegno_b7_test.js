/* Test dei laboratori del Blocco 7 di disegno: la quotatura automatica è completa e senza doppioni (rango ricalcolato qui), gli errori inseriti sono
   proprio quelli dichiarati, catene di quote ed errori accumulati, simboli e formule. */
const Q = require('../materie/disegno/b7/quote.js'), A = require('../materie/disegno/b7/atlante.js'), P = require('../materie/disegno/core/pezzi.js'), K = A._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : JSON.stringify(i).slice(0, 300)); } }
/* rango con eliminazione di Gauss su matrice piena: indipendente dalla base a scala di DisQuote */
function rango(righe, chiavi) { const M = righe.map(r => chiavi.map(k => r[k] || 0)); let n = 0; for (let c = 0; c < chiavi.length && n < M.length; c++) { let p = n; for (let i = n; i < M.length; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; if (Math.abs(M[p][c]) < 1e-9) continue; [M[n], M[p]] = [M[p], M[n]]; for (let i = n + 1; i < M.length; i++) { const f = M[i][c] / M[n][c]; for (let j = c; j < chiavi.length; j++) M[i][j] -= f * M[n][j]; } n++; } return n; }
const chiavi = m => Object.keys(m.inc), fisse = m => Object.keys(m.orig).map(a => ({ [Object.keys(m.inc).find(k => k[0] === a && Math.abs(m.inc[k] - m.orig[a]) < 1e-9)]: 1 })).concat(m.vincoli);
const righe = (m, q) => fisse(m).concat(q.filter(x => !x.aux).map(x => Q.equazione(m, x)));
function esamina(p) {
 const m = Q.prepara(p); if (!m) return null; const s = m.soluzione, k = chiavi(m), n = rango(righe(m, s), k), f = rango(fisse(m), k);
 t(p.id + ' completa', n === k.length, [n, k.length]); t(p.id + ' nessuna quota di troppo', s.length === n - f, [s.length, n - f]);
 t(p.id + ' ogni quota serve', s.every((_, i) => rango(righe(m, s.filter((_, j) => j !== i)), k) === n - 1));
 const c = Q.controlla(m, s); t(p.id + ' disegno senza difetti', c.ok, c);
 /* il testo della quota è la misura vera del pezzo, letta sulle incognite */
 s.forEach(q => { const e = Q.equazione(m, q), v = Math.abs(Object.keys(e).reduce((a, x) => a + e[x] * m.inc[x], 0)), txt = Q.testo(m, q), n1 = parseFloat(txt.replace(/^\d+× /, '').replace(/[⌀R]/g, '').replace(',', '.')); t(p.id + ' valore ' + txt, Math.abs(n1 - (q.c !== undefined && txt.includes('⌀') ? 2 * v : v)) < 0.011, [v, e]); });
 return m;
}
[1, 2, 3].forEach(l => K.LISTA[l].forEach(id => t(id + ' si quota', !!esamina(K.trova(id)))));
[1, 2, 3, 4, 5, 6].forEach(i => { t('albero ' + i, !!esamina(Q.tornito(i, 'albero'))); t('bussola ' + i, !!esamina(Q.tornito(i, 'bussola'))); });
let buoni = 0; for (let s = 1; s <= 20; s++) [1, 2, 3].forEach(l => { if (esamina(P.casuale(s, l))) buoni++; }); t('la maggior parte dei pezzi a caso si quota', buoni > 40, buoni);
/* contati a mano */
t('elle: 5 quote', Q.prepara(P.trova('elle')).soluzione.length === 5); { const d = P.trova('elle').dim, m = Q.prepara(P.trova('elle')); t('elle: ingombri presenti', d.every(x => m.soluzione.some(q => Q.testo(m, q) === String(x)))); }
/* quota ausiliaria: non conta */
{ const m = Q.prepara(P.trova('gradini')), s = m.soluzione, L = m.viste[0], i = s.findIndex(q => q.v === L.v); t('ripetuta', Q.controlla(m, s.concat([{ ...s[i], p: s[i].p + 40 }])).ripetute.length === 1); t('ausiliaria ammessa', Q.controlla(m, s.concat([{ ...s[i], p: s[i].p + 200, aux: true }])).ripetute.length === 0); t('testo ausiliaria', Q.testo(m, { ...s[i], aux: true })[0] === '('); t('senza quote mancano tutte', Q.controlla(m, []).quante === s.length); }
/* errori inseriti */
let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647, conta = {}, CAMPO = { ripetuta: 'ripetute', chiusa: 'chiuse', nascosta: 'nascoste', incrocio: 'incroci', coincide: 'coincidenti', foro: 'fori' };
for (let l = 1; l <= 3; l++) for (let i = 0; i < 12; i++) { const m = K.nuovoPezzo(l, rnd), k = chiavi(m); Object.keys(K.ERR).forEach(e => { const g = K.guasta(m, e, rnd); if (!g) return; conta[e] = (conta[e] || 0) + 1; const c = Q.controlla(m, g.quote), n = rango(righe(m, g.quote), k), usate = g.quote.length;
 if (e === 'nessuno') t('nessun errore', c.ok); else { t(e + ': ok falso', !c.ok); t(e + ': solo quello', Object.keys(CAMPO).every(x => (c[CAMPO[x]].length > 0) === (x === e)) && (c.quante > 0) === (e === 'manca'), c); }
 if (e === 'manca') t('manca: rango', n === k.length - 1); else t(e + ': rango pieno', n === k.length); if (e === 'ripetuta' || e === 'chiusa') t(e + ': una di troppo', usate === m.soluzione.length + 1); }); }
t('tutti gli errori compaiono', Object.keys(K.ERR).every(e => conta[e] >= 4), conta);
/* catene */
const num = s => parseFloat(String(s).replace(',', '.')); function perc(q, a, b) { let d = { [a]: 0 }, f = [a]; while (f.length) { const x = f.shift(); q.forEach(e => { const y = e[0] === x ? e[1] : e[1] === x ? e[0] : null; if (y !== null && d[y] === undefined) { d[y] = d[x] + 1; f.push(y); } }); } return d[b]; }
Object.keys(K.SCH).forEach(s => [3, 4, 5, 6].forEach(n => { const q = K.schema(s, n); t('schema ' + s + ' completo e aperto', q.length === n && Array.from({ length: n + 1 }, (_, i) => perc(q, 0, i)).every(x => x !== undefined)); }));
for (let i = 0; i < 150; i++) { const st = { l: [20, 35, 15, 25].map(x => x + 5 * (i % 4)) }, x = st.l.reduce((a, v) => a.concat(a[a.length - 1] + v), [0]); ['ricava', 'errore', 'scelta', 'gioco'].forEach(tp => { const e = K.genCatena(tp, st);
 if (e.tool === 'cricava') t('ricava', e.atteso === x[st.j] - x[st.i]); if (e.tool === 'cerrore') t('errore', Math.abs(e.atteso - perc(K.schema(st.s, 4), st.i, st.j) * st.t) < 1e-9);
 if (e.tool === 'cscelta') { const l = Object.keys(K.SCH).map(s => [perc(K.schema(s, 4), st.i, st.j), K.SCH[s]]).sort((a, b) => a[0] - b[0]); t('scelta', e.opz[e.ok] === l[0][1] && l[1][0] > l[0][0] && new Set(e.opz).size === 4, [l, e.opz]); }
 if (e.tool === 'cgioco') { const M = st.mont, r = [], v = s => M.p.map(p => p + s * M.t).reduce((a, b) => a + b), g = { nominale: M.L - v(0), massimo: M.L + M.tl - v(-1), minimo: M.L - M.tl - v(1) }; t('gioco', Math.abs(e.atteso - g[/gioco (\w+)/.exec(e.testo)[1]]) < 1e-6, [e, g]); } }); }
/* simboli e formule: rifatti dal testo della domanda */
const visti = {}; for (let i = 0; i < 500; i++) ['simbolo', 'foro', 'ripetuti', 'smusso', 'conico', 'inclinazione'].forEach(tp => { const e = K.genSimboli(tp), n = (e.testo.match(/\d+(,\d+)?/g) || []).map(num); visti[e.tool] = 1; if (e.opz) t(tp + ' opzioni', e.opz.length === 4 && new Set(e.opz).size === 4 && e.ok >= 0);
 if (e.tool === 'srip') { if (e.opz) t('passi', e.opz[e.ok] === (n[0] - 1) + '× ' + n[1] + ' (=' + (n[0] - 1) * n[1] + ')', e); else t('passi', e.atteso === (n[0] - 1) * n[1], e); }
 if (e.tool === 'ssmu') t('smusso', Math.abs(e.atteso - (n[0] - 2 * n[1] * Math.tan(n[2] * Math.PI / 180))) < 1e-6, e);
 if (e.tool === 'scon') t('cono', /conicità/.test(e.testo) ? Math.abs((n[0] - e.atteso) / n[1] - 1 / n[3]) < 1e-9 : Math.abs((n[0] - n[1]) / n[2] - 2 * Math.tan(e.atteso / 2 * Math.PI / 180)) < 1e-9, e);
 if (e.tool === 'sinc') t('inclinazione', Math.abs((n[1] - n[2]) / n[0] * 100 - e.atteso) < 1e-6, e);
 if (e.tool === 'sforo') { const f = e.fig, v = s => String(s).replace('.', ','); t('foro', e.opz[e.ok] === (f.t === 'cieco' ? '⌀' + f.d + ' ↧' + f.L : '⌀' + f.d + ' con ⌴⌀' + f.D + ' ↧' + v(f.p)) && (f.t === 'cieco' || f.D > f.d), e); } t('figura senza NaN', !/NaN|undefined/.test(e.fig ? K.figSimboli(e.fig, true) : '')); });
t('tutti i tipi di simboli', ['ssimb', 'sforo', 'srip', 'ssmu', 'scon', 'sinc'].every(x => visti[x]), visti);
t('strumenti: nome e unità', A.tools.every(x => x.title && x.units.every(u => /^d6-[1-6]$/.test(u))));
console.log('atlante_disegno_b7: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
