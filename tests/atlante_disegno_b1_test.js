/* Test dei laboratori del Blocco 1 di disegno: domande con una sola risposta giusta, correzioni, esercizi risolvibili sulla griglia. */
let seme = 12345; Math.random = () => { seme = (seme * 1664525 + 1013904223) % 4294967296; return seme / 4294967296; }; // stesse prove a ogni lancio
const A = require('../materie/disegno/b1/atlante.js'), D = require('../materie/disegno/b1/monge.js'), K = A._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : JSON.stringify(i).slice(0, 400)); } }
const d = (P, Q) => Math.hypot(...P.map((x, i) => x - Q[i])), g5 = p => p.every(x => Math.abs(x / 5 - Math.round(x / 5)) < 1e-9);
/* giudizio scritto qui: che cosa è vero di un segmento */
const NOMI = { 'parallelo alla linea di terra': [1, 0, 0], 'perpendicolare al piano verticale': [0, 1, 0], 'perpendicolare al piano orizzontale': [0, 0, 1], 'parallelo al solo piano orizzontale': [1, 1, 0], 'parallelo al solo piano verticale': [1, 0, 1], 'parallelo al solo piano laterale': [0, 1, 1], 'inclinato rispetto a tutti e tre i piani': [1, 1, 1] };
const PIA = { 'inclinato rispetto a tutti e tre i piani': 'xyz', 'perpendicolare al solo piano orizzontale': 'xy', 'perpendicolare al solo piano verticale': 'xz', 'perpendicolare al solo piano laterale (parallelo alla linea di terra)': 'yz', 'proiettante in prima e in seconda proiezione': 'x', 'proiettante in prima e in terza proiezione': 'y', 'proiettante in seconda e in terza proiezione': 'z' };
const tipi = {};
['posizione', 'lunghezza', 'vera', 'distanza'].forEach(q => { for (let i = 0; i < 250; i++) {
 const e = K.genDomanda(q); tipi[e.tool] = (tipi[e.tool] || 0) + 1; if (e.opz) t(q + ' opzioni diverse', e.opz.length === 4 && new Set(e.opz).size === 4 && e.ok >= 0 && e.ok < 4, e); let v;
 if (e.tool === 'dpos') { const m = e.pt[0].map((x, j) => x === e.pt[1][j] ? 0 : 1).join(); v = o => NOMI[o].join() === m; }
 else if (e.tool === 'dpia') { const m = ['x', 'y', 'z'].filter(k => e.piano[k + '0']).join(''); v = o => PIA[o] === m; }
 else if (e.tool === 'dver') { const L = d(...e.pt), w = [1, 2, 3].filter(k => Math.abs(d(D.pr(e.pt[0], k), D.pr(e.pt[1], k)) - L) < 1e-9).map(k => ['prima', 'seconda', 'terza'][k - 1]); v = o => ['prima', 'seconda', 'terza'].every(x => o.includes(x) === w.includes(x)); }
 else if (e.tool === 'ddis') { const k = +/π_(\d)/.exec(e.testo)[1]; v = o => parseFloat(o) === e.pt[0][3 - k]; }
 if (v) t(e.tool + ' una sola giusta', e.opz.filter(v).length === 1 && v(e.opz[e.ok]), e); else t('lunghezza', Math.abs(e.atteso - d(...e.pt)) < 1e-9 && e.pt.flat().every(x => x % 5 === 0), e);
 t(e.tool + ' testo pulito', !/NaN|undefined/.test(e.testo + e.sol)); } });
t('tutti i tipi di domanda', ['dpos', 'dpia', 'dlun', 'dver', 'ddis'].every(k => tipi[k] > 20), tipi);
/* terza proiezione: la risposta esatta è accettata, una spostata di un quadretto no */
[1, 2, 3, 4].forEach(l => { for (let i = 0; i < 60; i++) { const e = K.genTerza(l), G = e.P.map(P => D.pr(P, e.manca)); t('terza: punti sulla griglia', G.every(g5) && e.P.length === l); t('terza: giusta', K.correggiTerza(e, G).every(Boolean)); const j = i % l, F = G.map((q, k) => k === j ? [q[0] + 5, q[1]] : q); t('terza: errore visto', K.correggiTerza(e, F).filter(x => !x).length === 1); if (l === 4) t('parallelogramma', e.P[0].every((x, k) => Math.abs(x + e.P[2][k] - e.P[1][k] - e.P[3][k]) < 1e-9)); } });
/* traccia che manca */
for (let i = 0; i < 400; i++) { const e = K.genTracce(), T = D.traccia(e.p, e.manca); if (!T) { t('traccia: non esiste', K.correggiTraccia(e, null) && !K.correggiTraccia(e, [[-5, -5], [-20, -5]])); continue; } t('traccia: sulla griglia', T.every(g5), T); t('traccia: giusta nei due versi', K.correggiTraccia(e, T) && K.correggiTraccia(e, T.slice().reverse())); t('traccia: "non esiste" sbagliato', !K.correggiTraccia(e, null)); t('traccia: un estremo spostato', !K.correggiTraccia(e, [T[0], [T[1][0] + (e.manca === 3 ? 5 : -5), T[1][1] + 5]]) || Math.abs(T[1][0] - T[0][0]) === Math.abs(T[1][1] - T[0][1])); t('traccia: punto doppio', !K.correggiTraccia(e, [T[0], T[0]])); }
/* ribaltamento: andata e ritorno */
for (let i = 0; i < 150; i++) { const e = K.genRibalta(), R = e.sy.map(p => D.ribaltato(e.q, ...p)), P = e.sy.map(p => D.suPiano(e.q, ...p)); t('ribalta: dentro il primo quadrante', P.every(p => p.every(x => x > -1e-9 && x <= 65)), P); t('ribalta: lati veri', e.sy.every((_, j) => { const k = (j + 1) % P.length; return Math.abs(d(P[j], P[k]) - d(R[j], R[k])) < 1e-9; })); const M = R.map(q => K.sulPianoRib(e.q, q)); t('ribalta: clic sul punto giusto', K.correggiRib(e, M).every(Boolean), [e.sy, M]); t('ribalta: distanza dalla cerniera = y', P.every((p, j) => Math.abs(d(R[j], D.pr(p, 2)) - p[1]) < 1e-9)); M[0] = [M[0][0], M[0][1] + 5]; t('ribalta: errore visto', K.correggiRib(e, M).filter(x => !x).length === 1); }
t('casi del diedro senza errori', Object.keys(K.CASI).length > 0 && !/NaN|undefined/.test(JSON.stringify(K.CASI))); t('strumenti', A.tools.every(x => x.title && x.units.every(u => /^d1-[1-6]$/.test(u))));
console.log('atlante_disegno_b1: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
