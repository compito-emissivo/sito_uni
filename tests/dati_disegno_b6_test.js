/* Test dei dati del Blocco 6 di disegno: coerenza, numeri delle tavole ricalcolati contando i punti dentro il pezzo, prova vera (perno con intaglio) ricalcolata a mano. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b6/dati.js'); require('../materie/disegno/b6/risposte.js');
const S = require('../materie/disegno/core/solidi.js'), P = require('../materie/disegno/core/pezzi.js'), T = require('../materie/disegno/core/tavolo.js'), A = require('../materie/disegno/b6/atlante.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b6'), Q = b.quesiti, RI = b.risposte || {}, qs = Object.values(Q);
t('controlli di coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('opzioni con prefisso e diverse', qs.every(q => q.o.length === 4 && q.o.every((o, i) => o.startsWith('abcd'[i] + ') ')) && new Set(q.o.map(o => o.slice(3))).size === 4));
t('voci con testo o quesito', b.voci.every(v => v.typ === 'q' ? !!Q[v.id] : !!b.testi[v.id]));
t('risposte e spiegazioni', Object.keys(b.testi).every(k => RI[k]) && qs.every(q => q.f));
t('ogni unità ha recupero attivo e quiz', b.dispense[0].unita.every(u => ['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y))));
t('unità dei laboratori', A.tools.every(x => x.units.every(u => b.dispense[0].unita.some(y => y.id === u))));
const lunghe = qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length; t('lunghezza della giusta', lunghe < qs.length * 0.4, lunghe);
t('posizione della giusta', [0, 1, 2, 3].every(i => qs.filter(q => q.a === i).length >= qs.length / 8));
/* pagine citate dentro le slide */
t('pagine', b.voci.every(v => !/^p\. /.test(v.pg) || v.pg.match(/\d+/g).every(n => +n >= 36 && +n <= 117)));
/* tavole a mano: l'area tagliata si ricalcola con punti a passo 0,25 mm sul solido */
b.voci.filter(v => /^b6-P1/.test(v.id)).forEach(v => {
 const p = P.sezioni.find(x => x.nome === v.label.split(' – ')[1]); t(v.id + ' pezzo', !!p); const tx = b.testi[v.id].t, r = RI[v.id];
 t(v.id + ' misure', tx.includes(p.dim.join(' × ') + ' mm') && tx.includes('livello ' + p.liv) && r.includes('larga ' + p.dim[0] + ' mm e alta ' + p.dim[2] + ' mm'));
 const s = p.senzaNervature || p.solido; let n = 0; for (let x = 0.125; x < p.dim[0]; x += 0.25) for (let z = 0.125; z < p.dim[2]; z += 0.25) { const q = p.sez.find(k => (k[0] === null || x > k[0]) && (k[1] === null || x < k[1])); if (q && s.dentro([x, q[2] + 1e-4, z])) n++; }
 const m = /(\d+) zon[ae], in tutto (\d+) mm²/.exec(r); t(v.id + ' area', m && Math.abs(+m[2] - n / 16) <= 0.01 * n / 16 + 2, [m && m[2], n / 16]); t(v.id + ' zone', m && +m[1] === T.sezione(p).zone.length);
});
/* prova vera, formule scritte qui */
const r = RI['ex-DIS-A-3'], c = x => (Math.round(x * 100) / 100).toString().replace('.', ','), k = x => Math.sqrt(18 * 18 - x * x);
t('perno: numeri', [70 - 13 + ' mm', c(k(1.5)) + ' mm', c(k(13)) + ' mm', c(Math.round(20 * k(13)) / 10) + ' mm', '= 26 mm'].every(x => r.includes(x)), [c(k(1.5)), c(k(13)), c(2 * k(13))]);
const V = A._core.perno(A._core.VERA), R = S.vista(V.solido, 'C', { sezione: { tratti: [[null, null, 0]] } }), O = (z, l) => R.linee.some(q => q.tipo === 'v' && Math.abs(q.a[1] - z) < 1e-3 && Math.abs(q.b[1] - z) < 1e-3 && Math.abs(Math.abs(q.a[0] - q.b[0]) - l) < 2e-3);
t('perno: righe', O(70, 2 * k(13)) && O(58.5, 2 * k(1.5)) && O(57, 36));
const ar = R.zone.reduce((a, z) => a + z.area, 0); t('perno: area', Math.abs(ar - (36 * 11 + 22 * 44.5 + (22 + 19) / 2 * 1.5)) < 0.5, ar);
t('perno: lati sull\'ellisse', R.curve.length === 2 && R.curve.every(q => q.p.every(w => Math.abs(Math.abs(w[0]) - k(w[1] - 57)) < 0.02)), R.curve[0] && R.curve[0].p[3]);
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 60; i++) { const v = i ? A._core.varPerno(rnd) : A._core.VERA, p = A._core.perno(v), d = A._core.domandePerno(p); t('variante ' + i, v.h < v.H - v.prof && v.d < v.D && p.mezzaV < v.D / 2 && d.every(x => new Set(x.o).size === 4), JSON.stringify(v)); const w = v.g / 2 + v.prof - v.hg; t('riga ' + i, Math.abs(p.riga - 2 * Math.sqrt(v.D * v.D / 4 - w * w)) < 1e-9 && !p.solido.dentro([0, 0, p.fondo + 0.01]) && p.solido.dentro([0, 0, p.fondo - 0.01])); }
console.log('dati_disegno_b6: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
