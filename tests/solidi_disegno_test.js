/* Test del motore dei pezzi (DisSolidi). Il controllo è indipendente dal motore: usa soltanto la funzione "dentro il materiale".
 * Per ogni punto del foglio si percorre il pezzo a piccoli passi lungo lo sguardo e si annotano le entrate e le uscite dal materiale:
 *  - sulla faccia più vicina deve esserci uno spigolo in vista dove (e solo dove) la profondità salta o cambia pendenza;
 *  - una linea qualunque (in vista o nascosta) deve esserci dove (e solo dove) cambia uno degli altri passaggi.
 * In più: viste scritte a mano, regola delle viste opposte, area delle zone tratteggiate, generatore di pezzi. */
const S = require('../materie/disegno/core/solidi.js'), P = require('../materie/disegno/core/pezzi.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : JSON.stringify(i)); } }
const V = S._vec, near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);

/* ---- strumento indipendente: passaggi lungo il raggio, trovati a passi e poi per bisezione ---- */
function passaggi(sol, v, p, L, h) {
 const O = V.add(V.mul(p[0], v.r), V.mul(p[1], v.u)), f = s => sol.dentro(V.mad(O, s, v.l)), out = []; let a = -L, fa = f(a);
 for (let s = -L + h; s <= L; s += h) { const fb = f(s); if (fb !== fa) { let x = s - h, y = s; for (let i = 0; i < 26; i++) { const m = (x + y) / 2; if (f(m) === fa) x = m; else y = m; } out.push((x + y) / 2); } fa = fb; }
 return out;
}
function distLinee(R, p, tipi) {
 let d = Infinity; const D = S._geo.distSeg;
 R.linee.forEach(l => { if (tipi.includes(l.tipo)) d = Math.min(d, D(p, l.a, l.b)); });
 R.curve.forEach(c => { if (tipi.includes(c.tipo)) for (let i = 0; i + 1 < c.p.length; i++) d = Math.min(d, D(p, c.p[i], c.p[i + 1])); });
 R.archi.forEach(c => { if (!tipi.includes(c.tipo)) return; let a = Math.atan2(p[1] - c.c[1], p[0] - c.c[0]); while (a < c.a0) a += 2 * Math.PI; if (a <= c.a1) d = Math.min(d, Math.abs(Math.hypot(p[0] - c.c[0], p[1] - c.c[1]) - c.r)); [c.a0, c.a1].forEach(q => { d = Math.min(d, Math.hypot(p[0] - c.c[0] - c.r * Math.cos(q), p[1] - c.c[1] - c.r * Math.sin(q))); }); });
 return d;
}
/* la struttura dei passaggi è liscia attorno a p nella direzione d? */
function liscia(sol, v, p, d, h, soloPrimo, soglia) {
 const [a, b, c] = [-1, 0, 1].map(k => passaggi(sol, v, [p[0] + k * h * d[0], p[1] + k * h * d[1]], 130, soglia ? 0.15 : 0.3));
 if (soloPrimo) { if (!a.length && !b.length && !c.length) return true; if (!a.length || !b.length || !c.length) return false; return Math.abs(a[0] + c[0] - 2 * b[0]) < (soglia || 0.12); }
 if (a.length !== b.length || b.length !== c.length) return false;
 return b.every((x, i) => Math.abs(a[i] + c[i] - 2 * x) < (soglia || 0.12));
}
const R0 = P.caso(12345);
const curviNomi = {}; // superfici curve vicino al contorno apparente: la profondità è molto curva, i punti si prendono un po' più lontani
function controlla(nome, sol, vista, n, opz) {
 const v = typeof vista === 'string' ? S.VISTE[vista] : vista, R = S.vista(sol, vista, opz), k = v.scala || 1, b = R.box, err = [];
 let fatti = 0;
 for (let i = 0; i < n * 6 && fatti < n; i++) {
  const p = [b[0] - 2 + R0() * (b[2] - b[0] + 4), b[1] - 2 + R0() * (b[3] - b[1] + 4)], q = [p[0] / k, p[1] / k], th = R0() * 6.28, d = [Math.cos(th), Math.sin(th)];
  const dv = distLinee(R, p, 'v'), dt = Math.min(dv, distLinee(R, p, 'n')); if (dv < (nome in curviNomi ? 2.4 : 1.6)) continue; fatti++;
  if (!liscia(sol, v, q, d, 0.3, true)) err.push(['manca una linea in vista', p]);
  if (dt >= 1.6 && !liscia(sol, v, q, d, 0.3, false)) err.push(['manca una linea', p]);
 }
 // sulle linee trovate: di traverso la struttura non deve essere liscia
 R.linee.concat(...R.curve.map(c => c.p.slice(1).map((q, i) => ({ a: c.p[i], b: q, tipo: c.tipo })).filter((_, i) => i % 9 === 4))).forEach(l => {
  const L = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]); if (L < 0.2) return; const d = [-(l.b[1] - l.a[1]) / L, (l.b[0] - l.a[0]) / L];
  // due punti per linea: in un punto isolato (l'asse di un foro) due pareti possono combaciare; 0,07 mm di lato per non stare sul piano di giunzione tra due parti
  const esiti = [0.47, 0.21].map(f => { const m = [l.a[0] + f * (l.b[0] - l.a[0]) + 0.07 * d[0], l.a[1] + f * (l.b[1] - l.a[1]) + 0.07 * d[1]], q = [m[0] / k, m[1] / k], primo = !liscia(sol, v, q, d, 0.3, true, 0.015); return { primo: primo, tutti: primo || !liscia(sol, v, q, d, 0.3, false, 0.015), netto: !liscia(sol, v, q, d, 0.3, true), vicino: distLinee(R, m, 'v') <= 0.8 }; });
  if (l.tipo === 'v' && !esiti.some(e => e.primo)) err.push(['linea in vista di troppo', l]); if (l.tipo === 'n' && !esiti.some(e => e.tutti)) err.push(['linea nascosta di troppo', l]); if (l.tipo === 'n' && esiti.every(e => e.netto && !e.vicino)) err.push(['dovrebbe essere in vista', l]);
 });
 R.archi.forEach(c => { const a = c.a0 + (c.a1 - c.a0) * 0.37, d = [Math.cos(a), Math.sin(a)], q = [(c.c[0] + c.r * d[0]) / k, (c.c[1] + c.r * d[1]) / k], primo = !liscia(sol, v, q, d, 0.3, true); if ((c.tipo === 'v') !== primo) err.push(['arco', c]); if (c.tipo === 'n' && liscia(sol, v, q, d, 0.3, false)) err.push(['arco di troppo', c]); });
 t(nome + ' · punti provati', fatti >= n * 0.5, fatti); t(nome, !err.length, err.slice(0, 3)); return R;
}

/* 1. tutti i pezzi del catalogo, sei viste e due assonometrie */
P.tutti.forEach(p => { 'ABCDEF'.split('').forEach(v => controlla(p.id + ' ' + v, p.solido, v, 60)); [0, 2].forEach(k => controlla(p.id + ' iso' + k, p.solido, S.isometrica(k), 60)); });
/* 2. superfici curve: compenetrazioni, coni, sfere, piani inclinati */
const cil = S.cilindro, curvi = {
 compenetrazione: S.unione(cil([0, 0, 0], [0, 0, 1], 20, 60), cil([0, 0, 30], [1, 0, 0], 12, 40)),
 uguali: S.unione(cil([0, 0, 0], [0, 0, 1], 20, 60), cil([0, 0, 30], [1, 0, 0], 20, 40)),
 sferaforata: S.meno(S.inter(S.sfera([0, 0, 0], 40), S.scatola(-41, -41, 0, 82, 82, 41)), cil([-50, 0, 15], [1, 0, 0], 10, 100)),
 conoforato: S.meno(S.cono([0, 0, 0], [0, 0, 1], 30, 0, 70), cil([-50, 0, 20], [1, 0, 0], 8, 100)),
 cilindrotagliato: S.meno(cil([0, 0, 0], [0, 0, 1], 25, 90), S.semispazio([-Math.sin(0.7), 0, Math.cos(0.7)], 45)),
 conotagliato: S.meno(S.cono([0, 0, 0], [0, 0, 1], 30, 10, 60), S.semispazio([1, 0, 0], 15)),
 tronco: S.unione(S.cono([0, 0, 0], [1, 0, 0], 20, 10, 30), cil([30, 0, 0], [1, 0, 0], 10, 20)),
 obliquo: S.meno(S.scatola(-30, -30, 0, 60, 60, 40), cil([-60, 0, -20], [1, 0, 0.8], 8, 160)),
 piramide: S.meno(S.scatola(-25, -25, 0, 50, 50, 90), S.semispazio([90, 0, 25], 2250), S.semispazio([-90, 0, 25], 2250), S.semispazio([0, 90, 25], 2250), S.semispazio([0, -90, 25], 2250))
};
Object.keys(curvi).forEach(k => { ['A', 'B', 'C', 'iso'].forEach(v => { curviNomi[k + ' ' + v] = 1; }); ['A', 'B', 'C'].forEach(v => controlla(k + ' ' + v, curvi[k], v, 80)); controlla(k + ' iso', curvi[k], S.isometrica(0), 60); });
/* 3. pezzi generati: 25 semi per livello */
for (let liv = 1; liv <= 3; liv++) for (let s = 1; s <= 25; s++) { const p = P.casuale(s, liv); ['A', 'B', 'C'].forEach(v => controlla(p.id + ' ' + v, p.solido, v, 25)); }

/* 4. vista scritta a mano: squadra a L 50×30×40 con spalla 20 e base 15 */
const L = S.vista(P.trova('elle').solido, 'A'), haL = (R, x0, y0, x1, y1, tp) => R.linee.some(l => l.tipo === tp && ((near(l.a[0], x0, 1e-3) && near(l.a[1], y0, 1e-3) && near(l.b[0], x1, 1e-3) && near(l.b[1], y1, 1e-3)) || (near(l.b[0], x0, 1e-3) && near(l.b[1], y0, 1e-3) && near(l.a[0], x1, 1e-3) && near(l.a[1], y1, 1e-3))));
[[0, 0, 50, 0], [50, 0, 50, 15], [20, 15, 50, 15], [20, 15, 20, 40], [0, 40, 20, 40], [0, 0, 0, 40]].forEach(q => t('L di fronte ' + q, haL(L, ...q, 'v'))); t('L: sei linee', L.linee.length === 6 && !L.archi.length);
const Ld = S.vista(P.trova('elle').solido, 'C'); t('L da sinistra: spigolo del gradino nascosto', haL(Ld, -30, 15, 0, 15, 'n') && Ld.linee.length === 5);
t('L da destra: spigolo del gradino in vista', haL(S.vista(P.trova('elle').solido, 'D'), 0, 15, 30, 15, 'v'));
/* piastra: due cerchi in vista dall'alto, quattro generatrici nascoste di fronte */
const Pb = S.vista(P.trova('piastra').solido, 'B'), Pa = S.vista(P.trova('piastra').solido, 'A');
t('piastra dall\'alto: cerchi', Pb.archi.length === 2 && Pb.archi.every(a => a.intero && a.tipo === 'v') && Pb.archi.some(a => near(a.r, 10) && near(a.c[0], 20)));
t('piastra di fronte: generatrici nascoste', [10, 30, 45, 55].every(x => haL(Pa, x, 0, x, 15, 'n')) && Pa.linee.length === 8);
/* cilindri uguali che si incontrano: due rette a 45° */
const U = S.vista(curvi.uguali, 'A'); t('cilindri uguali: rette a 45°', U.curve.length === 0 && U.linee.filter(l => near(Math.abs(l.b[1] - l.a[1]), Math.abs(l.b[0] - l.a[0]), 1e-2)).length === 2);
/* viste opposte: stesso contorno, sagoma specchiata */
P.tutti.forEach(p => [['A', 'F'], ['C', 'D'], ['B', 'E']].forEach(q => { const a = S.vista(p.solido, q[0]).box, z = S.vista(p.solido, q[1]).box; t(p.id + ' viste opposte ' + q, near(a[2] - a[0], z[2] - z[0], 1e-3) && near(a[3] - a[1], z[3] - z[1], 1e-3)); }));
/* corrispondenza tra viste: larghezze A = B, altezze A = C, profondità B = C; e misure dichiarate */
P.tutti.concat([1, 2, 3].map(l => P.casuale(7, l))).forEach(p => { const a = S.vista(p.solido, 'A').box, d = S.vista(p.solido, 'B').box, c = S.vista(p.solido, 'C').box; t(p.id + ' misure', near(a[2] - a[0], d[2] - d[0], 1e-3) && near(a[3] - a[1], c[3] - c[1], 1e-3) && near(d[3] - d[1], c[2] - c[0], 1e-3) && near(a[2] - a[0], p.dim[0], 1e-3) && near(d[3] - d[1], p.dim[1], 1e-3) && near(a[3] - a[1], p.dim[2], 1e-3), [a, d, p.dim]); });

/* 5. sezioni: il pezzo tagliato davvero deve dare le stesse linee; area delle zone = area misurata a punti */
P.tutti.forEach(p => {
 const y = Math.round(p.dim[1] / 2), sez = S.vista(p.solido, 'A', { sezione: { tratti: [[null, null, y]] }, senzaAssi: true }), vero = S.vista(S.meno(p.solido, S.scatola(-500, -500, -500, 1000, 500 + y, 1000)), 'A', { senzaAssi: true });
 const f = R => R.linee.map(l => [l.tipo, l.a, l.b].join()).sort().join('|'); t(p.id + ' sezione = pezzo tagliato', f(sez) === f(vero));
 let n = 0, N = 0; for (let x = 0.31; x < p.dim[0]; x += 0.5) for (let z = 0.17; z < p.dim[2]; z += 0.5) { N++; if (p.solido.dentro([x, y + 1e-4, z])) n++; }
 const ar = sez.zone.reduce((s, z) => s + z.area, 0); t(p.id + ' area della sezione', Math.abs(ar - n * 0.25) < 0.03 * n * 0.25 + 6, [ar, n * 0.25]);
 sez.tratteggi.forEach(h => { const m = [(h.a[0] + h.b[0]) / 2, (h.a[1] + h.b[1]) / 2]; if (!p.solido.dentro([m[0], y + 1e-4, m[1]])) t(p.id + ' tratteggio fuori dal materiale', false, m); });
});
/* due piani paralleli: la faccia del gradino non dà righe */
const pp = S.meno(S.scatola(0, 0, 0, 80, 40, 20), cil([20, 10, -1], [0, 0, 1], 5, 22), cil([60, 30, -1], [0, 0, 1], 5, 22)), pr = S.vista(pp, 'A', { sezione: { tratti: [[null, 40, 10], [40, null, 30]] } });
t('piani paralleli: niente riga nel cambio di piano', !pr.linee.some(l => near(l.a[0], 40, 0.01) && near(l.b[0], 40, 0.01))); t('piani paralleli: tutti e due i fori in vista', [15, 25, 55, 65].every(x => haL(pr, x, 0, x, 20, 'v'))); t('piani paralleli: tre zone', pr.zone.length === 3, pr.zone.length);
/* cono tagliato da un piano obliquo: la curva finisce sulla base, non un po' oltre */
[[45.54, 0.9487, 0.3162], [45, 0.8, 0.6], [40, 0.9, Math.sqrt(1 - 0.81)], [46, 0.96, 0.28]].forEach(function (q) {
 const n = [-q[1], 0, q[2]], s = S.meno(S.cono([-35, -40, 0], [0, 0, 1], 20, 0, 60), S.semispazio(n, q[0]));
 ['A', 'C'].forEach(v => { const R = S.vista(s, v), z = [].concat(...R.curve.map(c => c.p.map(p => p[1])), ...R.linee.map(l => [l.a[1], l.b[1]])); t('cono obliquo ' + q[0] + ' ' + v, Math.min(...z) > -1e-3 && Math.min(...z) < 1e-3, Math.min(...z)); });
});
console.log('solidi_disegno: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
