/* Laboratorio "Taglia il solido" (Blocco 2 di disegno): regole delle sfide riscritte dal testo e provate su migliaia di piani; il piano non cambia quando si
 * cambia il suo punto di riferimento; esercizi collegati rifatti dai numeri delle domande; contorno della parte tolta sulla superficie e dalla parte giusta. */
const voci = []; global.SITO = { blocco: b => voci.push(b) }; require('../materie/disegno/b2/dati.js'); delete global.SITO;
const T = require('../materie/disegno/b2/tagli.js'), Lab = require('../materie/disegno/b2/lab_taglia.js'), A = require('../materie/disegno/b2/atlante.js'), L = Lab._core, D = require('../materie/disegno/b1/monge.js');
let ok = 0, ko = 0; const t = (n, c, i) => { if (c) ok++; else if (++ko < 40) console.log('KO ' + n + (i === undefined ? '' : ' → ' + JSON.stringify(i).slice(0, 300))); };
let seme = 20261225; const rnd = () => (seme = (seme * 48271) % 2147483647) / 2147483647, r = (a, b) => a + rnd() * (b - a), G = Math.PI / 180, vicino = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
const CAT = T.CAT, Z = (pl, u) => pl.Q[1] + (u - pl.Q[0]) * Math.tan(pl.al), lontano = (pl, u, z) => -Math.sin(pl.al) * (u - pl.Q[0]) + Math.cos(pl.al) * (z - pl.Q[1]);

/* sezione dei solidi tondi rifatta qui: w² = p·s² + q·s + c lungo la traccia, poi le basi */
function tonda(d, pl) {
 const c = Math.cos(pl.al), k = Math.sin(pl.al), W = s => { const u = pl.Q[0] + s * c + d.c[0], z = pl.Q[1] + s * k; if (d.k === 'sfera') return d.r ** 2 - u * u - (z - d.z0) ** 2; const ra = d.k === 'cil' ? d.r : d.r * (d.h - z) / d.h; return ra * ra - u * u; };
 const p = (W(1) + W(-1) - 2 * W(0)) / 2, q = (W(1) - W(-1)) / 2, n = W(0), dentro = s => { const z = pl.Q[1] + s * k; return W(s) >= 0 && (d.k === 'sfera' || (z >= 0 && z <= d.h)); };
 let a = null, b = null; for (let s = -200; s <= 200; s += 0.05) if (dentro(s)) { if (a === null) a = s; b = s; } if (a === null || b - a < 0.2) return null;
 const fine = (x, v) => { let i = x, o = x + v; for (let j = 0; j < 50; j++) { const m = (i + o) / 2; if (dentro(m)) i = m; else o = m; } return i; }; a = fine(a, -0.05); b = fine(b, 0.05); const semi = s => Math.sqrt(Math.max(0, W(s))); let w = 0; for (let i = 0; i <= 2000; i++) w = Math.max(w, semi(a + (b - a) * i / 2000));
 return { p, q, n, delta: q * q - 4 * p * n, lungo: b - a, largo: 2 * w, basi: [a, b].filter(s => semi(s) > 0.05).length, semi, a, b };
}
/* facce attraversate da un poliedro: un lato della sezione per faccia */
function lati(d, pl) {
 const n = d.base.length, B = d.base.map(q => lontano(pl, -q[0], 0)), S = d.apice ? [lontano(pl, -d.apice[0], d.h)] : d.base.map(q => lontano(pl, -q[0], d.h)), taglia = F => F.some(x => x > 1e-9) && F.some(x => x < -1e-9); let m = 0;
 d.base.forEach((_, i) => { const j = (i + 1) % n; if (taglia(d.apice ? [B[i], B[j], S[0]] : [B[i], B[j], S[i], S[j]])) m++; }); if (taglia(B)) m++; if (!d.apice && taglia(S)) m++; return m;
}
const tan = pl => Math.tan(pl.al), TONDI = ['cono', 'cilindro', 'sfera'];
const conica = (d, pl) => { const s = tonda(d, pl); if (!s) return ''; if (pl.al < 1e-6) return 'cerchio'; if (d.k === 'sfera') return 'cerchio'; if (d.k === 'cil') return vicino(pl.al, Math.PI / 2) ? 'rettangolo' : 'ellisse'; if (Math.abs(lontano(pl, -d.c[0], d.h)) < 1e-6) return 'triangolo'; return Math.abs(s.p) < 1e-4 ? 'parabola' : s.p > 0 ? 'iperbole' : 'ellisse'; };

/* ===== piano: punto di riferimento, inclinazione, posizione ===== */
Object.keys(CAT).forEach(k => { const d = CAT[k][1]; for (let i = 0; i < 120; i++) {
 const pl = { Q: [r(-70, -5), r(0, 75)], al: i % 10 ? r(0.02, 1.57) : i % 20 ? Math.PI / 2 : 0 }, q = L.normale(d, pl); t(k + ' stesso piano', vicino(q.al, pl.al) && vicino(lontano(pl, q.Q[0], q.Q[1]), 0, 1e-6), [pl, q]); t(k + ' riferimento', pl.al > 75 * G ? vicino(q.Q[1], L.mezza(d)) || vicino(pl.al, Math.PI / 2) : vicino(q.Q[0], L.asse(d)), q);
 const g = r(0, 90), b = L.inclina(d, pl, g), scarto = d.k === 'cono' || d.apice ? 0.75 : 1e-6; t(k + ' gira attorno al riferimento', Math.abs(lontano(b, q.Q[0], q.Q[1])) <= scarto && (vicino(b.al / G, g) || (d.k === 'cono' && vicino(b.al / G, Math.atan2(d.h, d.r) / G) && Math.abs(b.al / G - g) < 0.6)), [q, b, g]);
 const l = L.limiti(d, b), v = r(l[0], l[1]), c = L.porta(d, b, v); t(k + ' va dove si chiede', Math.abs(L.valore(d, c) - v) <= (scarto > 0.1 ? 0.75 / Math.max(0.25, Math.min(Math.cos(b.al) || 1, 1)) : 1e-6) || b.al > 75 * G && Math.abs(L.valore(d, c) - v) < 0.8, [b, v, L.valore(d, c)]);
 const e = L.porta(d, b, 1e4); t(k + ' limiti', vicino(L.valore(d, e), l[1], 1), [l, L.valore(d, e)]);
} });
/* ===== posizioni pronte: la curva è quella del nome ===== */
const NOMI = { '⊥ all\'asse': 'cerchio', orizzontale: 'cerchio', verticale: 'cerchio', '∥ a una generatrice': 'parabola', '∥ a due generatrici': 'iperbole', 'per il vertice': 'triangolo' };
Object.keys(CAT).forEach(k => L.rapide(CAT[k][1]).forEach(x => { const d = CAT[k][1], pl = L.piano(d, x[1], x[2]), c = T.curva(d, pl); t(k + ' ' + x[0] + ' incontra il solido', !!c && D.area(T.sezione(d, pl)) > 50, [pl, c]); if (!c) return; if (d.k === 'poly') { t(k + ' ' + x[0] + ' lati', c.lati === lati(d, pl), [c, lati(d, pl)]); if (x[0] === 'per il vertice') t(k + ' per il vertice', Math.abs(lontano(pl, -d.apice[0], d.h)) < 1e-6 && c.lati === 3); return; } t(k + ' ' + x[0], conica(d, pl) === c.id || c.id === 'tronca' && conica(d, pl) === 'ellisse', c); if (NOMI[x[0]]) t(k + ' nome ' + x[0], c.id === NOMI[x[0]], c); if (x[0] === '∥ all\'asse') t(k + ' ∥ all\'asse', c.id === { cil: 'rettangolo', cono: 'iperbole' }[d.k], c); }));

/* ===== sfide: la regola riscritta dal testo ===== */
const REGOLE = {
 'Una parabola': (d, pl) => conica(d, pl) === 'parabola',
 'Un\'iperbole senza piano verticale': (d, pl) => conica(d, pl) === 'iperbole' && pl.al < 89.5 * G,
 'Un triangolo dal cono': (d, pl) => conica(d, pl) === 'triangolo',
 'Ellisse lunga 60 mm': (d, pl) => { const s = tonda(d, pl); return conica(d, pl) === 'ellisse' && !s.basi && Math.abs(Math.max(s.lungo, s.largo) - 60) <= 1; },
 'Taglia tutte e due le basi': (d, pl) => conica(d, pl) === 'ellisse' && tonda(d, pl).basi === 2,
 'Un rettangolo largo 40 mm': (d, pl) => conica(d, pl) === 'rettangolo' && Math.abs(tonda(d, pl).largo - 40) <= 0.6,
 'Cerchio di raggio 24 mm': (d, pl) => { const s = tonda(d, pl); return !!s && Math.abs(pl.al / G - 45) <= 0.5 && Math.abs(s.largo / 2 - 24) <= 0.5; },
 'Un quadrato di lato 20 mm': (d, pl) => pl.al <= 0.5 * G && lati(d, pl) === 4 && Math.abs(50 * (70 - Z(pl, -40)) / 70 - 20) <= 0.5,
 'Un triangolo dalla piramide': (d, pl) => lati(d, pl) === 3,
 'Otto lati': (d, pl) => lati(d, pl) === 8
};
t('dieci sfide con la loro regola', L.SFIDE.length === 10 && L.SFIDE.every(s => REGOLE[s.nome]));
L.SFIDE.forEach(s => {
 const d = CAT[s.k][1], P = x => L.piano(d, x[0], x[1]), R = pl => REGOLE[s.nome](d, pl), M = pl => s.manca({ d, pl }); t(s.nome + ': soluzione accettata', M(P(s.sol)) === '' && R(P(s.sol)), M(P(s.sol))); t(s.nome + ': partenza rifiutata', M(P(s.da)) !== '' && !R(P(s.da)));
 t(s.nome + ': testi', [s.testo, s.aiuto, s.spiega].every(x => x && !/undefined|NaN|—/.test(x))); let si = 0; const g0 = s.sol[0], v0 = s.sol[1];
 for (let i = 0; i < 260; i++) { const pl = i % 2 ? L.inclina(d, P([Math.max(0, Math.min(90, g0 + Math.round(r(-6, 6)))), v0 + r(-4, 4)]), Math.max(0, Math.min(90, i % 4 === 1 ? g0 : g0 + r(-6, 6)))) : P([r(0, 90), r(-10, 80)]), m = M(pl), a = m === '', b = R(pl); if (b) si++; const s1 = TONDI.includes(s.k) ? tonda(d, pl) : 1; if (s1 && s1.lungo < 1) continue; t(s.nome + ': controllo come nel testo', a === b, [pl, m, b, s1 && s1.basi]); t(s.nome + ': dice che cosa manca', a || m.length > 10); }
 t(s.nome + ': riuscibile muovendo il piano', si > 0 || /parabola|vertice|triangolo|rettangolo/i.test(s.nome + s.aiuto), si);
});

/* ===== esercizi collegati, dai numeri delle domande ===== */
const Q = id => { const q = voci[0].quesiti[id]; return q.o[q.a]; }, numeri = x => (x.match(/\d+(?:,\d+)?/g) || []).map(y => +y.replace(',', '.')), C = Object.fromEntries(Lab.COMPITI.map(c => [c.id, c])), mis = c => { const i = T.ingombro(T.sezione(c.d, c.pl)); return [Math.max(...i), Math.min(...i)]; }, pianta = c => T.ingombro(T.proiezioni(c.d, c.pl, T.sezione(c.d, c.pl))[0]);
const asse = c => 90 - c.pl.al / G, semiap = c => Math.atan2(c.d.r, c.d.h) / G;
const RIFATTI = {
 'b2-Q3.4': c => vicino(mis(c)[0], numeri(Q(c.id))[0]) && vicino(mis(c)[1], 10) && c.d.h === 80 && vicino(D.area(c.d.base), 1600),
 'b2-Q3.5': c => vicino(D.area(T.sezione(c.d, c.pl)), numeri(Q(c.id))[0], 1e-6) && vicino(D.area(c.d.base), 400) && lati(c.d, c.pl) === 4 && vicino(c.pl.al, 60 * G),
 'b2-Q4.3': c => vicino(mis(c)[1], numeri(Q(c.id))[0], 0.05) && vicino(mis(c)[0], numeri(Q(c.id))[1], 1e-6) && T.curva(c.d, c.pl).id === 'ellisse',
 'b2-Q4.4': c => vicino(T.ingombro(T.sezione(c.d, c.pl))[1], numeri(Q(c.id))[0]) && c.d.r === 25 && vicino(Math.abs(c.pl.Q[0] + c.d.c[0]), 15),
 'b2-Q5.2': c => conica(c.d, c.pl) === 'iperbole' && /iperbole/.test(Q(c.id)) && c.d.r === 30 && c.d.h === 40 && vicino(asse(c), 30) && asse(c) < semiap(c),
 'b2-Q5.3': c => conica(c.d, c.pl) === 'ellisse' && !tonda(c.d, c.pl).basi && /ellisse/.test(Q(c.id)) && vicino(semiap(c), 30) && vicino(asse(c), 45),
 'b2-Q5.4': c => conica(c.d, c.pl) === 'triangolo' && /triangolo isoscele/.test(Q(c.id)) && vicino(c.pl.Q[0], -c.d.c[0]) && vicino(asse(c), 0),
 'b2-Q6.3': c => vicino(mis(c)[0] / 2, numeri(Q(c.id))[0], 0.01) && c.d.r === 20 && c.d.h === 60 && c.pl.Q[1] === 45,
 'b2-Q7.1': c => vicino(mis(c)[0] / 2, numeri(Q(c.id))[0], 0.01) && c.d.r === 26 && vicino(Math.abs(lontano(c.pl, -c.d.c[0], c.d.z0)), 10),
 'b2-Q7.2': c => vicino(c.pl.al, 45 * G) && pianta(c)[0] < pianta(c)[1] - 1 && /ellisse/.test(Q(c.id)),
 'b2-Q7.3': c => vicino(c.pl.al, 60 * G) && vicino(pianta(c)[1] / 2, numeri(Q(c.id))[0], 0.02) && vicino(pianta(c)[0] / 2, numeri(Q(c.id))[1], 0.02),
 'b2-P1.1': c => vicino(lontano(c.pl, -100, 0), 0) && vicino(lontano(c.pl, 0, 60), 0) && vicino(D.area(c.d.base), 2500) && c.d.apice.join() === '45,40' && c.d.h === 80 && c.d.base.every(p => (p[0] === 20 || p[0] === 70) && (p[1] === 15 || p[1] === 65)),
 'b2-P1.2': c => vicino(lontano(c.pl, -90, 0), 0) && vicino(lontano(c.pl, 0, 60), 0) && c.d.base.join(';') === '60,20;25,35;40,60' && c.d.h === 70,
 'b2-P1.3': c => conica(c.d, c.pl) === 'parabola' && vicino(lontano(c.pl, -48, 0), 0) && c.d.c.join() === '35,40' && c.d.r === 20 && c.d.h === 60,
 'b2-P1.4': c => conica(c.d, c.pl) === 'iperbole' && vicino(lontano(c.pl, -90, 0), 0) && vicino(asse(c), 10) && c.d.c.join() === '60,65' && c.d.r === 50 && c.d.h === 120,
 'b2-P1.6': c => vicino(c.pl.al, 45 * G) && vicino(lontano(c.pl, -45, 45), -15) && c.d.r === 30 && c.d.z0 === 45 && c.d.c.join() === '45,45'
};
t('tutti gli esercizi collegati hanno un controllo', Lab.COMPITI.every(c => RIFATTI[c.id]) && Object.keys(RIFATTI).every(id => C[id]));
Lab.COMPITI.forEach(c => { t('esercizio ' + c.id, RIFATTI[c.id](c), [c.d, c.pl]); t('esercizio ' + c.id + ' esiste', voci[0].voci.some(v => v.id === c.id)); const n = L.normale(c.d, c.pl), l = L.limiti(c.d, n), v = L.valore(c.d, n); t('esercizio ' + c.id + ' dentro i cursori', v >= l[0] && v <= l[1], [v, l]); t('esercizio ' + c.id + ' nota', c.nota && c.nome && !/NaN|undefined|—/.test(c.nota + c.nome)); });
t('strumento collegato alle domande', A.tools.find(x => x.id === 'taglia').compiti.join() === Lab.COMPITI.map(c => c.id).join());

/* ===== figura nello spazio: contorno della parte tolta (i cerchi sono spezzate di 60 tratti), tracce, piani ===== */
function fuori(d, [x, y, z]) { // distanza dal bordo del solido, coordinate del motore
 const X = -x, Y = -y; if (d.k === 'sfera') return Math.hypot(X - d.c[0], Y - d.c[1], z - d.z0) - d.r; const e = Math.hypot(X - d.c[0], Y - d.c[1]); if (d.k === 'cil') return Math.max(e - d.r, z - d.h, -z); return Math.max((e - d.r * (1 - z / d.h)), -z);
}
Object.keys(CAT).forEach(k => { const d = CAT[k][1], m = T.lato(d); t(k + ' dentro il triedro', T.alto(d) < m && (d.k === 'poly' ? d.base.every(p => p[0] < m && p[1] < m) : d.c[0] + d.r < m), m);
 for (let i = 0; i < 40; i++) {
  const pl = L.piano(d, r(0, 90), r(5, 60)), az = r(0, 6.28), el = r(-1.4, 1.4), l = [Math.sin(az) * Math.cos(el), Math.cos(az) * Math.cos(el), -Math.sin(el)], P = T.tolta(d, pl, l); P.forEach(p => p.forEach(X => { t(k + ' tolta: dalla parte giusta', lontano(pl, X[0], X[2]) > -1e-6, [pl, X]); if (TONDI.includes(k)) t(k + ' tolta: sulla superficie', Math.abs(fuori(d, X)) < d.r * (1 - Math.cos(3 * G)) + 1e-6, [X, fuori(d, X)]); }));
  const I = T.nelTriedro(pl, m); if (I) I.forEach(s => { const u = pl.Q[0] + s * Math.cos(pl.al), z = pl.Q[1] + s * Math.sin(pl.al); t(k + ' traccia nel riquadro', u <= 1e-6 && u >= -m - 1e-6 && z >= -1e-6 && z <= m + 1e-6, [u, z]); });
 } });
[1, 2, 3].forEach(i => { for (let n = 0; n < 30; n++) { const P = [r(0, 60), r(0, 60), r(0, 60)], X = T.pannello(i, D.pr(P, i)), M = D.mot(P); t('proiezione sul piano ' + i, X[i === 1 ? 2 : i === 2 ? 1 : 0] === 0 && [0, 1, 2].every(j => j === (i === 1 ? 2 : i === 2 ? 1 : 0) || vicino(X[j], M[j])), [P, X, M]); } });
console.log('lab_taglia_disegno: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
