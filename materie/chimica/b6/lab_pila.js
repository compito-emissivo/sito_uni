/* Laboratorio della pila (Blocco 6): due semicelle con ponte salino, voltmetro sempre collegato e un circuito da chiudere.
 *  - due lenti mostrano che cosa succede sulla superficie degli elettrodi (atomi che diventano ioni, ioni che si depositano);
 *  - scala dei potenziali con la serie elettrochimica: la fem è la distanza tra le due semicelle, e si annulla a pila scarica;
 *  - grafici dei potenziali, delle concentrazioni e retta di Nernst; tempo, carica e masse con Faraday.
 * I numeri vengono da B6CORE (Nernst, pila, scarica); le lenti sono uno schema: contano gli elettroni giusti, non la velocità vera.
 * B6LAB.pila = {mount(el, esito(ok), dati), _core}: parte senza DOM provata in tests/lab_pila_b6_test.js. */
(function (g) {
'use strict';
var C = g.B6CORE;
if (!g.AtlasB6 && typeof require !== 'undefined') { require('./modelli.js'); C = g.B6CORE; require('./atlante.js'); require('../../../js/lab/lab.js'); }
var L = g.Lab || {}, num = L.num, F = C.F, N0 = C.NERNST;

/* ---------- semicelle ---------- sp = [nome, coefficiente nella riduzione (< 0 a sinistra), concentrazione | 's' | 'g' | 'acido'] */
var COPPIE = g.AtlasB6._core.COPPIE.concat([
 { id: 'io3', nome: 'IO₃⁻/I⁻ (Pt, in acido)', E0: 1.085, n: 6, el: 'Pt', acqua: 3, sp: [['IO₃⁻', -1, 0.004], ['H⁺', -6, 0.1], ['I⁻', 1, 0.4]] },
 { id: 'ha', nome: 'H⁺/H₂ con acido debole (Pt)', E0: 0, n: 2, el: 'Pt', sp: [['H⁺', -2, 'acido'], ['H₂', 1, 'g']], nota: 'L’H⁺ viene da un acido debole HA: [H⁺] si calcola con Ka.' }
]);
function coppia(id) { return COPPIE.filter(function (c) { return c.id === id; })[0]; }
var COMPITI = [
 { id: 'P6.31', nome: 'P6.31 · Zn/Cu non standard', sx: ['zn', [0.01], 1], dx: ['cu', [0.5], 0.5], I: 0.25, prova: 'K è enorme: guarda dove si ferma la reazione e quanto dura la pila a 250 mA.' },
 { id: 'P6.23', nome: 'P6.23 · Co/Ni (07/06/2024 e 30/01/2026)', sx: ['co', [0.2], 0.5], dx: ['ni', [0.4], 0.1], prova: 'E° è piccolo (0,03 V), quindi K vale circa 10: a pila scarica resta parecchio Ni²⁺.' },
 { id: 'P6.24', nome: 'P6.24 · Co/Ni e tempo (12/01/2024)', sx: ['co', [0.1], 1], dx: ['ni', [0.2], 0.2], I: 0.4, prova: 'Prima si trova quanti elettroni passano fino a Q = K, poi il tempo con Faraday.' },
 { id: 'P6.25', nome: 'P6.25 · IO₃⁻/I⁻ e Ag (13/09/2024)', sx: ['io3', [0.004, 0.1, 0.4], 1], dx: ['ag', [0.25], 1], prova: 'Contano anche i 6 H⁺ nel logaritmo. Chi si esaurisce per primo?' },
 { id: 'P6.26', nome: 'P6.26 · Cu²⁺/Cu⁺ a concentrazione (16/11/2024)', sx: ['cu21', [0.1, 0.2], 1], dx: ['cu21', [0.1, 0.4], 1], I: 0.5, prova: 'Stessa coppia, E° = 0: comanda il rapporto [Cu⁺]/[Cu²⁺].' },
 { id: 'P6.27', nome: 'P6.27 · H₂ con acido debole e Cu (16/02/2024)', sx: ['ha', [2.2e-3], 1, { Ka: 1.6e-5 }], dx: ['cu', [0.15], 1], prova: 'Prima il pH dell’acido debole, poi Nernst. Durante la scarica a sinistra si forma H⁺ forte.' },
 { id: 'P6.28', nome: 'P6.28 · Ag/Ni e Faraday (19/07/2024)', sx: ['ag', [0.25], 1], dx: ['ni', [0.15], 1], I: 1.433, prova: 'Attenzione: il catodo è scritto a sinistra. Ferma la scarica quando il catodo è aumentato di 12,5 g.' },
 { id: 'P6.29', nome: 'P6.29 · CuSO₄ a concentrazione (28/06/2024)', sx: ['cu', [0.012], 1], dx: ['cu', [0.5], 0.2], prova: 'Si scarica quando le due concentrazioni diventano uguali: i volumi però sono diversi.' },
 { id: 'P6.30', nome: 'P6.30 · Fe³⁺/Fe²⁺ e Ag (31/01/2024)', sx: ['fe32', [0.75, 0.25], 1], dx: ['ag', [0.085], 0.25], prova: 'E° sarebbe negativo per questo verso: sono le concentrazioni a decidere chi è il catodo.' },
 { id: 'P6.32', nome: 'P6.32 · Ag a concentrazione', sx: ['ag', [0.001], 1], dx: ['ag', [0.1], 1], prova: 'E° = 0 ma la pila funziona: la semicella diluita si arricchisce, quella concentrata si impoverisce.' },
 { id: 'P6.33', nome: 'P6.33 · Fe³⁺/Fe²⁺ e Cu', sx: ['fe32', [0.5, 0.1], 1], dx: ['cu', [0.2], 1], I: 0.5, prova: 'Qui il rame è l’anodo e si consuma. Guarda le masse dopo 30 minuti a 0,500 A.' },
 { id: '08/02/2023', nome: 'Compito 08/02/2023 · H₂ e Fe³⁺/Fe²⁺', sx: ['ha', [0.2], 0.1, { Ka: 1.6e-4 }], dx: ['fe32', [0.1, 0.2], 1], prova: 'In 0,1 L si formano 0,1 mol di H⁺: il pH finale è quasi zero.' },
 { id: 'es. 26', nome: 'Esempio 26 · Fe | Fe²⁺ ‖ Fe²⁺, Fe³⁺ | Pt', sx: ['fe2', [0.1], 1], dx: ['fe32', [0.05, 0.5], 1, { E0: 0.8 }], prova: 'Nel testo dell’esempio E°(Fe³⁺/Fe²⁺) = 0,80 V. Lo ione Fe²⁺ compare in tutte e due le semicelle.' }
];

/* ---------- parte pura ---------- lato = {id, c: [concentrazioni degli ioni, nell'ordine di sp], V (L), E0 (se il testo ne dà un altro), Ka} */
function lato(a) { var o = a[3] || {}; return { id: a[0], c: a[1].slice(), V: a[2], E0: o.E0, Ka: o.Ka }; }
function ioni(id) { return coppia(id).sp.filter(function (s) { return s[2] !== 's' && s[2] !== 'g'; }); }
function E0di(l) { return l.E0 === undefined || l.E0 === null ? coppia(l.id).E0 : l.E0; }
function cella(l) {
 var c = coppia(l.id), i = 0; return { E0: E0di(l), n: c.n, V: l.V, sp: c.sp.map(function (s) {
  if (s[2] === 's') return { nome: s[0], nu: s[1], ph: 's' }; if (s[2] === 'g') return { nome: s[0], nu: s[1], ph: 'g', p: 1 }; if (s[2] === 'acido') return { nome: s[0], nu: s[1], c: 0, acido: { C: l.c[i++], Ka: l.Ka || 1.8e-5 } }; return { nome: s[0], nu: s[1], c: l.c[i++] };
 }) };
}
/* concentrazioni libere all'inizio, nell'ordine degli ioni (per l'acido debole è l'H⁺ calcolato) */
function libere(l) { var c = coppia(l.id); return c.sp[0][2] === 'acido' ? [C.hEsatto({ acidi: [[l.c[0], l.Ka || 1.8e-5]] })] : l.c.slice(); }
function potenziale(l, conc) { var c = coppia(l.id), t = 0; ioni(l.id).forEach(function (s, i) { t += s[1] * Math.log10(conc[i]); }); return E0di(l) - N0 / c.n * t; }
/* tutto quello che serve per disegnare la pila dopo la frazione f (0…1) della scarica */
function prepara(sx, dx) {
 var A = cella(sx), B = cella(dx), Es = potenziale(sx, libere(sx)), Ed = potenziale(dx, libere(dx)), p = C.pila(A, B), s = null, ferma = Math.abs(Es - Ed) < 1e-9, cat = p.catodo === 'sinistra' ? 'sx' : 'dx', lc = cat === 'sx' ? sx : dx, la = cat === 'sx' ? dx : sx;
 if (!ferma && !(lc.id === 'ha')) try { s = C.scarica(A, B); } catch (e) { s = null; }
 return { sx: sx, dx: dx, A: A, B: B, Esx: Es, Edx: Ed, fem: Math.abs(Es - Ed), E0: E0di(lc) - E0di(la), n: p.n, logK: p.n * (E0di(lc) - E0di(la)) / N0, cat: ferma ? null : cat, an: ferma ? null : cat === 'sx' ? 'dx' : 'sx', lc: lc, la: la, s: s, q: s ? s.q : 0 };
}
function stato(P, f) {
 var o = { q: P.q * f, conc: {} }, t; if (!P.s || f <= 0) { o.conc.sx = libere(P.sx); o.conc.dx = libere(P.dx); } else { t = f >= 1 ? P.s : C.statoPila(P.A, P.B, P.s.q * f); [[P.cat, t.cat], [P.an, t.an]].forEach(function (k) { o.conc[k[0]] = ioni(P[k[0]].id).map(function (s) { return k[1][s[0]]; }); }); }
 o.Esx = potenziale(P.sx, o.conc.sx); o.Edx = potenziale(P.dx, o.conc.dx); o.E = f >= 1 && P.s ? 0 : Math.abs(o.Esx - o.Edx); o.logQ = P.n * (P.E0 - o.E) / N0; o.masse = P.cat ? { cat: massa(P.lc.id, o.q), an: -massa(P.la.id, o.q) } : { cat: 0, an: 0 }; return o;
}
function massa(id, q) { var c = coppia(id); return c.sp.some(function (s) { return s[2] === 's'; }) ? q / c.n * C.AW[c.el] : 0; }
/* chi finisce prima: moli di ogni ione consumato e moli di elettroni che può scambiare */
function limitante(P) { var R = []; [[P.lc, 1], [P.la, -1]].forEach(function (k) { var c = coppia(k[0].id); if (c.id === 'ha') return; ioni(c.id).forEach(function (s, i) { if (s[1] * k[1] < 0) R.push({ nome: s[0], mol: k[0].c[i] * k[0].V, q: k[0].c[i] * k[0].V * c.n / Math.abs(s[1]) }); }); }); return R.sort(function (a, b) { return a.q - b.q; }); }

/* ---------- reazioni scritte ---------- */
function co(k) { return k === 1 ? '' : k + ' '; }
function semireazione(id, ossida) { // riduzione, oppure la stessa rovesciata
 var c = coppia(id), a = c.sp.filter(function (s) { return s[1] < 0; }).map(function (s) { return co(-s[1]) + s[0]; }).concat(ossida ? [] : [co(c.n) + 'e⁻']), b = c.sp.filter(function (s) { return s[1] > 0; }).map(function (s) { return co(s[1]) + s[0]; }); if (c.acqua) b.push(co(c.acqua) + 'H₂O'); if (ossida) a.push(co(c.n) + 'e⁻'); return ossida ? b.join(' + ') + ' → ' + a.join(' + ') : a.join(' + ') + ' → ' + b.join(' + ');
}
function mcm(a, b) { var x = a, y = b; while (y) { var t = y; y = x % y; x = t; } return a * b / x; }
/* reazione complessiva: elenchi [coefficiente, specie, 'c'atodo | 'a'nodo] e testo */
function reazione(cat, an) {
 var a = coppia(cat), b = coppia(an), n = mcm(a.n, b.n), ka = n / a.n, kb = n / b.n, R = [], P = [];
 a.sp.forEach(function (s) { (s[1] < 0 ? R : P).push([Math.abs(s[1]) * ka, s[0], 'c']); }); b.sp.forEach(function (s) { (s[1] < 0 ? P : R).push([Math.abs(s[1]) * kb, s[0], 'a']); }); if (a.acqua) P.push([a.acqua * ka, 'H₂O', '']); if (b.acqua) R.push([b.acqua * kb, 'H₂O', '']);
 function nomi(L1) { return L1.map(function (x) { return x[1]; }); } function lista(L1, L2) { var U = []; L1.forEach(function (x) { var dopp = nomi(L2).indexOf(x[1]) >= 0, y = U.filter(function (z) { return z[1] === x[1]; })[0]; if (y && !dopp) y[0] += x[0]; else U.push([x[0], x[1], dopp ? (x[2] === 'c' ? ' (catodo)' : ' (anodo)') : '']); }); return U.map(function (x) { return co(x[0]) + x[1] + x[2]; }).join(' + '); }
 return { n: n, R: R, P: P, testo: lista(R, P) + ' → ' + lista(P, R) };
}
function potenza(k) { return k === 1 ? '' : ['', '', '²', '³', '⁴', '⁵', '⁶'][k]; }
function nernst(l) { // E = E° − (0,0592/n)·log(ridotto/ossidato) con i numeri
 var c = coppia(l.id), v = libere(l), su = [], giu = [], i = 0; ioni(l.id).forEach(function (s, j) { var t = num(v[j]), e = potenza(Math.abs(s[1])); (s[1] > 0 ? su : giu).push(e ? '(' + t + ')' + e : t); }); i = giu.length > 1 ? '(' + giu.join('·') + ')' : giu[0];
 return 'E = ' + volt(E0di(l)) + ' − (0,0592/' + c.n + ')·log(' + (su.length ? su.join('·') : '1') + ' / ' + i + ') = ' + volt(potenziale(l, v), 3);
}
function volt(v, d) { return L.dec(v, d === undefined ? (Math.abs(v * 100 - Math.round(v * 100)) > 1e-6 ? 3 : 2) : d) + ' V'; }
function durata(s) { return s < 120 ? num(s) + ' s' : s < 7200 ? num(s / 60) + ' min' : s < 172800 ? num(s / 3600) + ' h' : num(s / 86400) + ' giorni'; }
function nomeCella(P) { function m(l) { return ioni(l.id).map(function (s, i) { return (coppia(l.id).sp[0][2] === 'acido' ? 'HA ' : s[0] + ' ') + num(l.c[i]) + ' M'; }).join(', '); } function el(l) { return coppia(l.id).el + (/H₂/.test(coppia(l.id).nome) ? ', H₂' : ''); } if (!P.cat) return ''; return '(−) ' + el(P.la) + ' | ' + m(P.la) + ' ‖ ' + m(P.lc) + ' | ' + el(P.lc) + ' (+)'; }
/* andamento di una specie con q: "(0,040 − q/2)/0,10" */
function conQ(l, segno) { var c = coppia(l.id); if (c.id === 'ha') return []; return ioni(l.id).map(function (s, i) { var k = Math.abs(s[1]) / c.n, q = k === 1 ? 'q' : Math.abs(1 / k - Math.round(1 / k)) < 1e-9 ? 'q/' + Math.round(1 / k) : num(k) + 'q'; return '[' + s[0] + '] = (' + num(l.c[i] * l.V) + (s[1] * segno < 0 ? ' − ' : ' + ') + q + ')/' + num(l.V); }); }
function metodo(P, I) {
 var sx = coppia(P.sx.id), dx = coppia(P.dx.id), T = [];
 [['Sinistra', P.sx], ['Destra', P.dx]].forEach(function (k) { if (k[1].id === 'ha') T.push(k[0] + ', prima il pH: HA ' + num(k[1].c[0]) + ' M con Ka = ' + num(k[1].Ka) + ' dà [H⁺] = ' + num(libere(k[1])[0]) + ' M.'); T.push(k[0] + ': ' + semireazione(k[1].id) + ', ' + nernst(k[1]) + '.'); });
 if (!P.cat) return T.concat(['I due potenziali sono uguali: E = 0, la pila non funziona.']); var c = coppia(P.lc.id), a = coppia(P.la.id), r = reazione(P.lc.id, P.la.id);
 T.push('Il potenziale più alto è il catodo (+): ' + (P.cat === 'sx' ? 'sinistra' : 'destra') + ', ' + c.el + '. fem = ' + volt(P.cat === 'sx' ? P.Esx : P.Edx, 3) + ' − (' + volt(P.cat === 'sx' ? P.Edx : P.Esx, 3) + ') = ' + volt(P.fem, 3) + '.');
 T.push('Reazione: ' + r.testo + ', con n = ' + r.n + '. E° = ' + volt(P.E0) + ', log K = n·E°/0,0592 = ' + num(P.logK) + (Math.abs(P.logK) < 15 ? ', K = ' + num(Math.pow(10, P.logK)) : '') + '.'); if (!P.s) return T.concat(['La scarica non è calcolata: qui l’acido debole farebbe da ossidante.']);
 var li = limitante(P), f = stato(P, 1), fin = [['sx', P.sx], ['dx', P.dx]].map(function (k) { return ioni(k[1].id).map(function (s, i) { return '[' + s[0] + '] = ' + num(f.conc[k[0]][i]) + ' M'; }).join(', '); });
 if (P.logK > 4 && P.q / li[0].q > 0.98) T.push('K è molto grande: la reazione va avanti finché si esaurisce ' + li[0].nome + ' (' + num(li[0].mol) + ' mol, cioè ' + num(li[0].q) + ' mol di e⁻).'); else T.push('A pila scarica E = 0, cioè Q = K. Con q moli di elettroni passati: ' + conQ(P.lc, 1).concat(conQ(P.la, -1)).join(', ') + '. Si trova q = ' + num(P.q) + ' mol.');
 T.push('Alla fine, a sinistra ' + fin[0] + '; a destra ' + fin[1] + '.'); T.push('Faraday: carica = ' + num(P.q) + '·96485 = ' + num(P.q * F) + ' C. A ' + num(I) + ' A costanti dura t = carica/I = ' + num(P.q * F / I) + ' s, cioè ' + durata(P.q * F / I) + '.'); return T;
}

/* ---------- domande "Prevedi" ---------- rnd() in [0, 1) */
function domanda(rnd) {
 function p(l) { return l[Math.floor(rnd() * l.length)]; } var MET = ['ag', 'cu', 'ni', 'co', 'fe2', 'zn', 'al'], TUTTE = MET.concat(['fe32', 'h']), CONC = [1, 0.5, 0.2, 0.1, 0.05, 0.01, 0.001];
 var t = p(['catodo', 'catodo', 'elettroni', 'massa', 'ponte', 'effetto', 'effetto', 'fem', 'fem', 'conc', 'faraday', 'fine', 'k']), a = p(TUTTE), b = p(TUTTE), sx, dx, P, r, q; function nuovo(id) { return { id: id, c: ioni(id).map(function () { return p(CONC); }), V: p([0.1, 0.2, 0.5, 1]) }; }
 if (t === 'conc') a = b = p(['ag', 'cu', 'ni', 'zn']); if (t === 'faraday') { b = p(MET); a = p(MET); } sx = nuovo(a); dx = nuovo(b); if (t === 'k') { sx.c = sx.c.map(function () { return 1; }); dx.c = dx.c.map(function () { return 1; }); } P = prepara(sx, dx);
 if (P.fem < 0.02 || (a === b && t !== 'conc')) return domanda(rnd); var N = { sx: 'quella di sinistra', dx: 'quella di destra' }, cc = coppia(P.lc.id), ca = coppia(P.la.id), spE = 'E sinistra = ' + volt(P.Esx, 3) + ', E destra = ' + volt(P.Edx, 3) + ': il catodo è ' + (P.cat === 'sx' ? 'a sinistra' : 'a destra') + ' (potenziale più alto).', o = { tipo: t, sx: sx, dx: dx };
 var di = 'Pila ' + nomeSxDx(P) + '. ', E0s = 'E° = ' + volt(E0di(sx)) + ' a sinistra e ' + volt(E0di(dx)) + ' a destra. ';
 if (t === 'catodo') { o.testo = di + E0s + 'Quale semicella è il catodo (+)?'; o.opzioni = [['sx', N.sx], ['dx', N.dx]]; o.giusta = P.cat; o.spiega = spE + (P.E0 < 0 ? ' Con i soli E° si sbaglierebbe: qui decidono le concentrazioni.' : ''); return o; }
 if (t === 'elettroni') { o.testo = di + E0s + 'Chiudendo il circuito, nel filo gli elettroni vanno…'; o.opzioni = [['dx', 'da sinistra verso destra'], ['sx', 'da destra verso sinistra']]; o.giusta = P.cat; o.spiega = spE + ' Gli elettroni partono dall’anodo (−), dove avviene l’ossidazione, e arrivano al catodo (+).'; return o; }
 if (t === 'massa') { q = p(['sx', 'dx']); r = coppia(q === 'sx' ? a : b); o.lato = q; o.testo = di + E0s + 'Mentre la pila lavora, la massa dell’elettrodo di ' + r.el + ' (a ' + (q === 'sx' ? 'sinistra' : 'destra') + ')…'; o.opzioni = [['su', 'aumenta'], ['giu', 'diminuisce'], ['ug', 'resta uguale']]; o.giusta = r.el === 'Pt' ? 'ug' : q === P.cat ? 'su' : 'giu'; o.spiega = r.el === 'Pt' ? 'Il platino è inerte: fa solo passare gli elettroni.' : spE + ' ' + (q === P.cat ? 'Al catodo ' + semireazione(r.id) + ': il metallo si deposita.' : 'All’anodo ' + semireazione(r.id, true) + ': il metallo si scioglie.'); return o; }
 if (t === 'ponte') { var K1 = rnd() < 0.5; o.K = K1; o.testo = di + E0s + 'Nel ponte salino (KNO₃) gli ioni ' + (K1 ? 'K⁺' : 'NO₃⁻') + ' vanno verso…'; o.opzioni = [['sx', 'la semicella di sinistra'], ['dx', 'la semicella di destra']]; o.giusta = K1 ? P.cat : P.an; o.spiega = spE + ' Al catodo si consumano cariche positive, quindi arrivano cationi; all’anodo se ne formano, quindi arrivano anioni. Così le soluzioni restano neutre.'; return o; }
 if (t === 'effetto') {
  q = p(['sx', 'dx']); var l = q === 'sx' ? sx : dx, i = Math.floor(rnd() * l.c.length), s = ioni(l.id)[i], vol = rnd() < 0.18, l2 = { id: l.id, c: l.c.slice(), V: vol ? l.V * 2 : l.V }; if (!vol) l2.c[i] *= 10; var P2 = q === 'sx' ? prepara(l2, dx) : prepara(sx, l2); if (P2.cat !== P.cat) return domanda(rnd); o.lato = q; o.ione = i; o.volume = vol;
  o.testo = di + E0s + (vol ? 'Se nella semicella di ' + (q === 'sx' ? 'sinistra' : 'destra') + ' si raddoppia il volume (stesse concentrazioni), la fem iniziale…' : 'Se nella semicella di ' + (q === 'sx' ? 'sinistra' : 'destra') + ' [' + s[0] + '] diventa 10 volte più grande, la fem…'); o.opzioni = [['su', 'aumenta'], ['giu', 'diminuisce'], ['ug', 'resta uguale']]; o.giusta = Math.abs(P2.fem - P.fem) < 1e-9 ? 'ug' : P2.fem > P.fem ? 'su' : 'giu';
  o.spiega = vol ? 'Nernst contiene le concentrazioni, non i volumi: cambia solo quanto dura la pila.' : 'La fem passa da ' + volt(P.fem, 3) + ' a ' + volt(P2.fem, 3) + '. ' + s[0] + ' è ' + (s[1] < 0 ? 'la forma ossidata: il potenziale della sua semicella sale' : 'la forma ridotta: il potenziale della sua semicella scende') + ', e quella semicella è ' + (q === P.cat ? 'il catodo' : 'l’anodo') + '.'; return o;
 }
 if (t === 'fem' || t === 'conc') { if (a === 'h' || b === 'h') o.testo = di + E0s + 'H₂ a 1 atm. Calcola la fem a 25 °C.'; else o.testo = di + (t === 'conc' ? '' : E0s) + 'Calcola la fem a 25 °C.'; o.numero = P.fem; o.tollAss = 0.006; o.unita = 'V'; o.etichetta = 'fem ='; o.spiega = 'Sinistra: ' + nernst(sx) + '. Destra: ' + nernst(dx) + '. fem = ' + volt(P.fem, 3) + '.'; return o; }
 if (t === 'faraday') {
  var I = p([0.1, 0.25, 0.5, 1, 2]), min = p([10, 20, 30, 60, 90]), n = I * min * 60 / F; if (!P.s || n > P.q * 0.9) return domanda(rnd); var su = rnd() < 0.5, id = su ? P.lc.id : P.la.id, m = massa(id, n); if (m < 0.02) return domanda(rnd); o.I = I; o.min = min; o.su = su;
  o.testo = di + E0s + 'Eroga ' + num(I) + ' A costanti per ' + min + ' minuti. Di quanti grammi ' + (su ? 'aumenta il catodo' : 'diminuisce l’anodo') + '? (massa molare di ' + coppia(id).el + ' ' + num(C.AW[coppia(id).el], 5) + ' g/mol)'; o.numero = m; o.toll = 0.03; o.unita = 'g'; o.etichetta = 'massa ='; o.f = n / P.q; o.spiega = 'Moli di elettroni: ' + num(I) + '·' + min * 60 + '/96485 = ' + num(n) + '. ' + semireazione(id, !su) + ': ' + num(n) + '/' + coppia(id).n + ' = ' + num(n / coppia(id).n) + ' mol, cioè ' + num(m) + ' g.'; return o;
 }
 if (t === 'k') { o.testo = 'Reazione ' + reazione(P.lc.id, P.la.id).testo + ', E° = ' + volt(P.E0) + ' con n = ' + P.n + '. Quanto vale log K a 25 °C?'; o.numero = P.logK; o.toll = 0.02; o.etichetta = 'log K ='; o.spiega = 'A pila scarica E = 0, quindi log K = n·E°/0,0592 = ' + P.n + '·' + L.dec(P.E0, 2) + '/0,0592 = ' + num(P.logK) + '.'; return o; }
 if (!P.s) return domanda(rnd); o.testo = di + E0s + 'La pila lavora finché è scarica. Che cosa vale alla fine?'; o.opzioni = [['e', 'E = 0 e Q = K'], ['s', 'E = E°, perché Q = 1'], ['z', 'tutti gli ioni sono a concentrazione zero'], ['u', 'le concentrazioni degli ioni sono tutte uguali']]; o.giusta = 'e'; o.spiega = 'La pila si ferma quando i due potenziali diventano uguali: la reazione è arrivata all’equilibrio, con log Q = log K = ' + num(P.logK) + '.'; return o;
}
function nomeSxDx(P) { function m(l) { return ioni(l.id).map(function (s, i) { return s[0] + ' ' + num(l.c[i]) + ' M'; }).join(', '); } function el(l) { return coppia(l.id).el + (l.id === 'h' || l.id === 'ha' ? ', H₂' : ''); } return el(P.sx) + ' | ' + m(P.sx) + ' ‖ ' + m(P.dx) + ' | ' + el(P.dx); }

/* ---------- lente sull'elettrodo ---------- u = distanza dalla superficie verso la soluzione, v = altezza; raggio della lente = 80 */
var D = 16, RIGHE = 11, PASSO = 14;
function Micro() {
 var p = [], e = [], h = [], ris = [], off = 0, credito = 0, tempo = 0, lampi = [], eventi = [], conto = 0, i; for (i = 0; i < RIGHE; i++) { h.push(0); ris.push(0); }
 function vj(j) { return (j - (RIGHE - 1) / 2) * PASSO; } function sf(j) { return j % 2 ? D * 0.3 : 0; } function caso(a, b) { return a + Math.random() * (b - a); }
 function dentro(q, m) { return (q.u - 26) * (q.u - 26) + q.v * q.v < (80 + (m || 0)) * (80 + (m || 0)); }
 function riga(max) { var S = [], b = max ? -1e9 : 1e9, j; for (j = 1; j < RIGHE - 1; j++) { var y = h[j] + ris[j]; if (max ? y > b : y < b) { b = y; S = [j]; } else if (y === b) S.push(j); } return S[Math.floor(Math.random() * S.length)]; }
 function nuova(k, bordo) { var a = caso(-1.1, 1.1), q = { k: k, u: bordo ? 26 + 84 * Math.cos(a) : caso(18, 92), v: bordo ? 84 * Math.sin(a) : caso(-66, 66), a: caso(-20, 20), b: caso(-20, 20) }; if (bordo) q.a = -25; if (!bordo && !dentro(q, -8)) return nuova(k, bordo); p.push(q); return q; }
 function elettroni(n, j, verso) { for (var m = 0; m < n; m++) e.push({ j: j, t: -0.12 * m, v: verso, s: (m % 3 - 1) * 9 }); }
 /* ox, red = indici degli ioni che si scambiano (red = -1 metallo, -2 gas) */
 function evento(c, verso) {
  var ox = 0, red = c.sp[1][2] === 's' ? -1 : c.sp[1][2] === 'g' ? -2 : c.id === 'io3' ? 2 : 1, j, q;
  function prendi(k) { var L1 = p.filter(function (z) { return z.k === k && !z.va; }).sort(function (a, b) { return a.u - b.u; }); return L1[0] || nuova(k, true); }
  if (verso > 0) { j = riga(false); if (red === -1) ris[j]++; elettroni(c.n, j, 1); if (red === -2) { q = [prendi(ox), null]; q[0].va = 1; q[1] = prendi(ox); q[1].va = 1; } else { q = [prendi(ox)]; q[0].va = 1; } eventi.push({ j: j, t: 0, q: q, red: red, verso: 1 }); }
  else if (red === -1) { j = riga(true); h[j]--; conto--; q = { k: ox, u: (h[j] + 0.5) * D - off + sf(j), v: vj(j), a: 46, b: caso(-14, 14) }; p.push(q); elettroni(c.n, j, -1); lampi.push({ u: q.u, v: q.v, t: 0 }); }
  else { j = riga(false); if (red === -2) q = { k: -2, u: 30, v: 78, a: 0, b: 0, va: 1 }, p.push(q); else { q = prendi(red); q.va = 1; } eventi.push({ j: j, t: 0, q: [q], red: red, verso: -1, n: c.n }); }
 }
 return {
  svuota: function () { p = []; e = []; eventi = []; lampi = []; off = 0; credito = 0; h = h.map(function () { return 0; }); ris = ris.map(function () { return 0; }); },
  popola: function (quanti) { quanti.forEach(function (n, k) { for (var m = p.filter(function (z) { return z.k === k; }).length; m < n; m++) nuova(k); }); }, conta: function () { return conto; },
  passo: function (dt, c, quanti, verso) {
   tempo += dt; if (verso) { credito += dt * 3.2; if (credito >= c.n) { credito -= c.n; evento(c, verso); } }
   eventi = eventi.filter(function (w) {
    w.t += dt / 0.75; var a = Math.min(1, w.t); w.q.forEach(function (z, m) { var tu = w.red === -1 ? (h[w.j] + 0.5) * D - off + sf(w.j) : 9 - off * 0 + sf(w.j), tv = vj(w.j) + (w.q.length > 1 ? (m ? 9 : -9) : 0); if (z.u0 === undefined) { z.u0 = z.u; z.v0 = z.v; } z.u = z.u0 + (tu - z.u0) * a * a; z.v = z.v0 + (tv - z.v0) * a; }); if (w.t < 1) return true;
    var z = w.q[0]; lampi.push({ u: z.u, v: z.v, t: 0 }); if (w.verso > 0) { if (w.red === -1) { h[w.j]++; ris[w.j]--; conto++; p.splice(p.indexOf(z), 1); } else if (w.red === -2) { w.q.forEach(function (y) { p.splice(p.indexOf(y), 1); }); p.push({ k: -2, u: z.u + 6, v: vj(w.j), a: 6, b: -34 }); } else { z.k = w.red; z.va = 0; z.u0 = undefined; z.a = 42; z.b = caso(-14, 14); } }
    else { elettroni(w.n, w.j, -1); if (w.red === -2) { p.splice(p.indexOf(z), 1); [-9, 9].forEach(function (d) { p.push({ k: 0, u: z.u, v: z.v + d, a: 40, b: d * 2 }); }); } else { z.k = 0; z.va = 0; z.u0 = undefined; z.a = 42; z.b = caso(-14, 14); } } return false;
   });
   p = p.filter(function (z) { if (z.va) return true; z.u += z.a * dt; z.v += z.b * dt; if (z.k === -2) return dentro(z, 12); z.a += caso(-90, 90) * dt; z.b += caso(-90, 90) * dt; var s = Math.hypot(z.a, z.b); if (s > 34) { z.a *= 1 - 1.6 * dt; z.b *= 1 - 1.6 * dt; } if (z.u < 14) { z.u = 14; z.a = Math.abs(z.a); } if (!dentro(z, -7) && !z.esce) { var r = Math.hypot(z.u - 26, z.v), nx = (z.u - 26) / r, ny = z.v / r, vn = z.a * nx + z.b * ny; if (vn > 0) { z.a -= 1.9 * vn * nx; z.b -= 1.9 * vn * ny; } } return dentro(z, 14); });
   quanti.forEach(function (n, k) { var Z = p.filter(function (z) { return z.k === k && !z.va && !z.esce; }); if (Z.length < n && Math.random() < dt * 5) nuova(k, true); else if (Z.length > n && Math.random() < dt * 5) { Z.sort(function (a, b) { return b.u - a.u; }); Z[0].esce = 1; Z[0].a = 45; } });
   e = e.filter(function (z) { z.t += dt / 0.7; return z.t < 1; }); lampi = lampi.filter(function (z) { z.t += dt; return z.t < 0.5; }); var m = 0; h.forEach(function (y) { m += y; }); m /= RIGHE; off += (m * D - off) * Math.min(1, dt * 1.6); if (Math.min.apply(null, h) >= 1) { h = h.map(function (y) { return y - 1; }); off -= D; } if (Math.max.apply(null, h) <= -1) { h = h.map(function (y) { return y + 1; }); off += D; }
  },
  /* dir = +1 elettrodo a sinistra della lente; col = colore del metallo; ione(k, x, y, r) disegna una specie */
  disegna: function (S, q, dir, col, ione) {
   var O = L.ogg, k = q[2] / 80, x = S.x, X = function (u) { return q[0] + dir * (u - 26) * k; }, Y = function (v) { return q[1] + v * k; }, j, m; x.save(); x.fillStyle = O.scuro(col, 0.72); var a = X(-90), b = X(-D * 1.5 - off); x.fillRect(Math.min(a, b), q[1] - q[2], Math.abs(b - a), 2 * q[2]); x.restore();
   for (j = 0; j < RIGHE; j++) for (m = 5; m >= 0; m--) { var u = (h[j] - m - 0.5) * D - off + sf(j); if (u > -74 && u < 60) O.sfera(x, X(u), Y(vj(j)), 8.4 * k, col); }
   p.forEach(function (z) { ione(z.k, X(z.u), Y(z.v), 8.6 * k); }); e.forEach(function (z) { if (z.t < 0) return; var u0 = -66, u1 = 2, f = z.v > 0 ? z.t : 1 - z.t; pallina(S, X(u0 + (u1 - u0) * f), Y(vj(z.j) + z.s * (1 - f)), 4.6 * k); });
   lampi.forEach(function (w) { var f = w.t / 0.5; x.strokeStyle = 'rgba(255,240,170,' + (1 - f) + ')'; x.lineWidth = 2; x.beginPath(); x.arc(X(w.u), Y(w.v), (6 + 13 * f) * k, 0, 7); x.stroke(); });
  }
 };
}
function pallina(S, X, Y, r) { var x = S.x; x.save(); x.fillStyle = '#ffd24a'; x.strokeStyle = '#3a2c00'; x.lineWidth = 1; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(X - r * 0.5, Y); x.lineTo(X + r * 0.5, Y); x.lineWidth = Math.max(1.2, r * 0.3); x.stroke(); x.restore(); }

/* ---------- interfaccia ---------- */
var METALLO = { Ag: '#d3daea', Cu: '#d9824a', Ni: '#c5c39b', Co: '#93a4cf', Fe: '#9a9ba6', Zn: '#a7bcdc', Al: '#cdd6e4', Pt: '#dedacb' };
var IONE = { 'Ag⁺': '#9887ef', 'Cu²⁺': '#338ced', 'Cu⁺': '#d28e05', 'Fe³⁺': '#d28e05', 'Fe²⁺': '#0aac23', 'Ni²⁺': '#0aac23', 'Co²⁺': '#e24d8b', 'Zn²⁺': '#5f9fb8', 'Al³⁺': '#7f8fd0', 'H⁺': '#eb6263', 'I⁻': '#e24d8b', 'IO₃⁻': '#9887ef' };
var TINTE = { 'Cu²⁺': [40, 120, 255, 0.35], 'Ni²⁺': [60, 200, 110, 0.35], 'Co²⁺': [235, 90, 140, 0.35], 'Fe²⁺': [130, 215, 150, 0.6], 'Fe³⁺': [240, 170, 40, 0.25] };
var PIU = '#e76624', MENO = '#338ced', NOMI = [['al', 'Al'], ['zn', 'Zn'], ['fe2', 'Fe'], ['ni', 'Co, Ni'], ['h', 'H₂'], ['cu21', 'Cu⁺'], ['cu', 'Cu'], ['ag', 'Fe²⁺, Ag'], ['io3', 'I⁻']];
function carica(n) { var m = /([²³]?)([⁺⁻])$/.exec(n); return (m[2] === '⁺' ? 1 : -1) * (m[1] === '²' ? 2 : m[1] === '³' ? 3 : 1); }
function quanti(c) { return c > 1e-6 ? L.limita(Math.round(9 + 2 * Math.log10(c)), 1, 10) : 0; }

function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, S, G, geo = {}, Z = { sx: Micro(), dx: Micro() }, P, ora;
 var st = { sx: lato(['zn', [1], 1]), dx: lato(['cu', [1], 1]), f: 0, I: 0.5, chiuso: false, gelo: false, mod: 'sx', graf: 'pot', compito: null, lam: 0 };
 var B = L.banco(el, { intro: 'Scegli due semicelle, leggi la <b>fem</b> e poi <b>chiudi il circuito</b>: gli elettroni passano nel filo, gli ioni nel ponte salino, e la pila si scarica.', modi: ['esplora', 'prevedi', 'sfida'], onModo: cambiaModo });
 function calcola(nuova) { if (nuova) { P = prepara(st.sx, st.dx); st.f = 0; ['sx', 'dx'].forEach(function (l) { Z[l].svuota(); }); if (!P.s) st.chiuso = false; } ora = stato(P, st.f); if (nuova) ['sx', 'dx'].forEach(function (l) { Z[l].popola(ora.conc[l].map(quanti)); }); letture(); }
 function scorre() { return st.chiuso && P.s && st.f < 1 && !st.gelo; }

 /* ----- figura ----- */
 function filo(S, pts, col, w) { var x = S.x; x.save(); x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke(); x.restore(); }
 function lungo(pts, s) { for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= d) return [a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d]; s -= d; } return pts[pts.length - 1]; }
 function misura(pts) { var t = 0; for (var i = 1; i < pts.length; i++) t += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return t; }
 function tinta(l) { var t = [96, 150, 235, 0.24]; ioni(st[l].id).forEach(function (s, i) { var q = TINTE[s[0]]; if (q) { var f = 1 - Math.exp(-ora.conc[l][i] / q[3]); t = [0, 1, 2].map(function (j) { return t[j] + (q[j] - t[j]) * f; }).concat([t[3] + 0.3 * f]); } }); return t; }
 function disegna(S) {
  var w = !S.stretta, x = S.x, G0 = w ? { b: { sx: 26, dx: 598 }, y: 146, w: 196, h: 190, e: { sx: 90, dx: 730 }, ey: 100, eh: 214, yw: 26, yv: 76, disp: [336, 52, 148, 50], tubo: [186, 634, 122, 300], lenti: { sx: [318, 236, 82], dx: [502, 236, 82] }, sw: 236, lam: 584 } : { b: { sx: 8, dx: 262 }, y: 112, w: 150, h: 128, e: { sx: 44, dx: 376 }, ey: 80, eh: 144, yw: 18, yv: 58, disp: [146, 38, 128, 42], tubo: [134, 286, 98, 212], lenti: { sx: [110, 366, 66], dx: [310, 366, 66] }, sw: 104, lam: 318 };
  geo = G0; S.fondo(); var liv = {}, vq = !st.gelo && P.cat, dir = { sx: 1, dx: -1 };
  // becher ed elettrodi
  ['sx', 'dx'].forEach(function (l) {
   var c = coppia(st[l].id), X = geo.b[l], f = 0.4 + 0.5 * Math.sqrt(st[l].V / 1.2), t = tinta(l), dm = l === P.cat ? ora.masse.cat : l === P.an ? ora.masse.an : 0, mx = P.s ? Math.max(massa(P.lc.id, P.q), massa(P.la.id, P.q), 1e-9) : 1, ew = (w ? 30 : 22) + (st.gelo ? 0 : dm / mx * (w ? 12 : 8)), ex = geo.e[l];
   var b = O.becher(S, { x: X, y: geo.y, w: geo.w, h: geo.h, f: f, col: t.slice(0, 3).map(Math.round), alfa: t[3], t: S.t }); liv[l] = b.y0; var col = METALLO[c.el]; x.save(); x.fillStyle = O.lin(x, ex - ew / 2, 0, ex + ew / 2, 0, [[0, O.chiaro(col, 0.35)], [0.35, col], [1, O.scuro(col, 0.4)]]); S.tondo(ex - ew / 2, geo.ey, ew, geo.eh, 4); x.fill(); x.strokeStyle = 'rgba(10,14,30,.6)'; x.lineWidth = 1; x.stroke();
   x.beginPath(); x.rect(X + 3, b.y0, geo.w - 6, geo.y + geo.h - b.y0); x.clip(); x.fillStyle = O.rgba(t.slice(0, 3).map(Math.round), 0.28); x.fillRect(ex - ew / 2, b.y0, ew, geo.eh); x.restore(); S.scrivi(c.el, ex, geo.ey + (w ? 24 : 20), { a: 'center', d: w ? 15 : 13, p: 700, c: '#fff', o: 'rgba(8,14,34,.9)' });
   if (/H₂/.test(c.nome)) for (var i = 0; i < 7; i++) { var yy = geo.ey + geo.eh - ((i * 37 + S.t * 32) % Math.max(20, geo.ey + geo.eh - b.y0 - 6)); x.strokeStyle = 'rgba(230,240,255,.65)'; x.lineWidth = 1.2; x.beginPath(); x.arc(ex + dir[l] * -1 * (ew / 2 + 7 + (i * 5) % 9), yy, 2.5 + i % 3, 0, 7); x.stroke(); }
   if (B.modoOra === 'esplora' && st.mod === l) { x.save(); x.strokeStyle = L.COL.s; x.lineWidth = 1.5; x.setLineDash([5, 5]); S.tondo(X - 12, geo.y - 12, geo.w + 24, geo.h + 20, 14); x.stroke(); x.restore(); }
  });
  // ponte salino con i suoi ioni
  var T = geo.tubo, tubo = [[T[0], T[3]], [T[0], T[2]], [T[1], T[2]], [T[1], T[3]]], lt = misura(tubo), lw = w ? 22 : 18; filo(S, tubo, 'rgba(200,215,250,.55)', lw); filo(S, tubo, '#26325c', lw - 5); var va = scorre() ? (P.cat === 'dx' ? 1 : -1) : 0; st.pt = st.pt || 0;
  for (var j = 0; j < (w ? 16 : 9); j++) { var kat = j % 2 === 0, s0 = ((j + 0.5) * lt / (w ? 16 : 9) + (kat ? 1 : -1) * st.pt) % lt; if (s0 < 0) s0 += lt; var pp = lungo(tubo, s0); O.sfera(x, pp[0], pp[1], w ? 6.5 : 6, kat ? '#b388ff' : '#7f93c8'); O.segno(S, pp[0], pp[1], w ? 6.5 : 6, kat ? 1 : -1); }
  S.scrivi(w ? 'ponte salino: K⁺ e NO₃⁻' : 'ponte salino', (T[0] + T[1]) / 2, T[2] + (w ? 25 : 26), { a: 'center', d: 12, c: L.COL.mu });
  // circuito: elettrodo, interruttore, lampada, elettrodo; voltmetro in parallelo
  var xs = geo.e.sx, xd = geo.e.dx, yw = geo.yw, ys = geo.sw, chi = st.chiuso, cir = [[xs, geo.ey], [xs, yw], [xd, yw], [xd, geo.ey]], gr = '#93a3d0'; filo(S, [[xs, geo.yv], [geo.disp[0], geo.yv]], '#5d6a94', 2); filo(S, [[geo.disp[0] + geo.disp[2], geo.yv], [xd, geo.yv]], '#5d6a94', 2);
  filo(S, [[xs, geo.ey + 2], [xs, yw], [ys - 17, yw]], gr, 3.5); filo(S, [[ys + 17, yw], [xd, yw], [xd, geo.ey + 2]], gr, 3.5); filo(S, chi ? [[ys - 17, yw], [ys + 17, yw]] : [[ys - 17, yw], [ys + 11, yw - 17]], L.COL.s, 4.5); [ys - 17, ys + 17].forEach(function (a) { x.fillStyle = '#fff'; x.beginPath(); x.arc(a, yw, 4, 0, 7); x.fill(); });
  S.scrivi(chi ? 'chiuso' : 'interruttore', ys, yw + (w ? 24 : 21), { a: 'center', d: 12, c: L.COL.mu });
  if (scorre()) { var lc = misura(cir), vv = P.an === 'sx' ? 1 : -1, ne = w ? 22 : 13; for (j = 0; j < ne; j++) { var se = (j * lc / ne + vv * st.pe) % lc; if (se < 0) se += lc; var pe = lungo(cir, se); if (Math.abs(pe[0] - geo.lam) > 17 || pe[1] > yw + 2) pallina(S, pe[0], pe[1], w ? 5 : 4.5); } }
  var luce = scorre() ? L.limita(ora.E / 1.6, 0.12, 1) : 0, xl = geo.lam; st.lam += (luce - st.lam) * 0.15; if (st.lam > 0.01) { var al = x.createRadialGradient(xl, yw, 4, xl, yw, 46); al.addColorStop(0, 'rgba(255,225,120,' + 0.85 * st.lam + ')'); al.addColorStop(1, 'rgba(255,210,90,0)'); x.fillStyle = al; x.beginPath(); x.arc(xl, yw, 46, 0, 7); x.fill(); } x.save(); x.fillStyle = st.lam > 0.02 ? O.rgba([255, 232, 150], 0.35 + 0.6 * st.lam) : '#2a355f'; x.strokeStyle = '#dfe7ff'; x.lineWidth = 2; x.beginPath(); x.arc(xl, yw, 14, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(xl - 9, yw - 9); x.lineTo(xl + 9, yw + 9); x.moveTo(xl + 9, yw - 9); x.lineTo(xl - 9, yw + 9); x.lineWidth = 1.6; x.stroke(); x.restore();
  O.display(S, geo.disp[0], geo.disp[1], geo.disp[2], geo.disp[3], st.gelo || st.cela === 'E' ? '?' : L.dec(ora.E, 3), 'V');
  // poli
  if (vq) ['sx', 'dx'].forEach(function (l) { var c = l === P.cat, X = geo.e[l] + dir[l] * (w ? -36 : -24), Y = geo.ey + (w ? 14 : 12); x.save(); x.fillStyle = c ? PIU : MENO; x.beginPath(); x.arc(X, Y, w ? 13 : 11, 0, 7); x.fill(); x.restore(); O.segno(S, X, Y, w ? 13 : 11, c ? 1 : -1); S.scrivi(c ? 'catodo' : 'anodo', w ? geo.e[l] + dir[l] * 22 : geo.e[l] + dir[l] * 15, Y + 1, { a: l === 'sx' ? 'left' : 'right', b: 'middle', d: 13, p: 700 }); });
  // lenti
  ['sx', 'dx'].forEach(function (l) {
   var c = coppia(st[l].id), q = geo.lenti[l], I0 = ioni(st[l].id), t = tinta(l), ex = geo.e[l] + dir[l] * (w ? 16 : 12), ey = Math.max(liv[l] + 16, geo.y + geo.h * 0.72);
   O.lente(S, q, ex, ey, t.slice(0, 3).map(Math.round), function () { Z[l].disegna(S, q, dir[l], METALLO[c.el], function (k, X, Y, r) { if (k === -2) { O.sfera(x, X - r * 0.45, Y, r * 0.62, '#eef2ff'); O.sfera(x, X + r * 0.45, Y, r * 0.62, '#eef2ff'); } else { O.sfera(x, X, Y, I0[k][0] === 'H⁺' ? r * 0.85 : r, IONE[I0[k][0]] || '#8391b8'); O.segno(S, X, Y, r, carica(I0[k][0])); } }); }, false);
   var ru = !vq ? '' : l === P.cat ? 'riduzione: prende e⁻' : 'ossidazione: cede e⁻'; if (ru) S.scrivi(ru, q[0], q[1] + q[2] + 19, { a: 'center', d: 13, p: 600, c: l === P.cat ? '#ffb38a' : '#a9cdff' });
   var xb = geo.b[l] + geo.w / 2, yb = geo.y + geo.h + (w ? 22 : 20), se2 = semireazione(st[l].id, vq && l === P.an), cc = I0.map(function (s, i) { return s[0] + ' ' + num(ora.conc[l][i]); }).join(' · ') + ' M'; if (!w && st[l].id === 'io3') se2 = vq && l === P.an ? 'I⁻ → IO₃⁻ + 6 e⁻' : 'IO₃⁻ + 6 e⁻ → I⁻'; var ma = w ? 236 : 198, mz = S.largo(se2, { d: 13.5, p: 700 });
   S.scrivi(se2, l === 'sx' ? Math.max(xb, mz / 2 + 6) : Math.min(xb, S.W - 6 - mz / 2), yb, { a: 'center', d: 13.5, p: 700 }); var mc = S.largo(cc, { d: 12.5 }); S.scrivi(cc, l === 'sx' ? Math.max(xb, mc / 2 + 6) : Math.min(xb, S.W - 6 - mc / 2), yb + (w ? 18 : 17), { a: 'center', d: 12.5, c: L.COL.mu });
  });
  if (w) scala(S, 34, 421, 752); if (P.s && st.f >= 1 && !st.gelo) S.scrivi('pila scarica: Q = K', w ? 410 : 210, w ? 344 : 284, { a: 'center', d: 14, p: 700, c: L.COL.s, f: 'rgba(8,12,28,.85)' });
 }
 /* scala dei potenziali: sotto la serie elettrochimica, sopra le due semicelle; la fem è la distanza */
 function scala(S, a, b, w) {
  var x = S.x, lo = -1.75, hi = 1.25; function X(v) { return a + w * L.limita((v - lo) / (hi - lo), 0, 1); } S.riga(a, b, a + w, b, 'rgba(200,215,255,.55)', 2); for (var v = -1.5; v <= 1.01; v += 0.5) { S.riga(X(v), b - 4, X(v), b + 4, 'rgba(200,215,255,.55)', 1.5); }
  NOMI.forEach(function (n) { var e = coppia(n[0]).E0, q = X(n[0] === 'ag' ? 0.785 : n[0] === 'ni' ? -0.265 : e); S.riga(q, b, q, b + 8, '#7f8fc0', 1.5); S.scrivi(n[1], q, b + 22, { a: 'center', d: 12, c: L.COL.mu }); }); S.scrivi('E (V)', a + w + 6, b + 22, { a: 'right', d: 12, c: L.COL.mu });
  if (st.gelo || st.cela === 'E') { S.scrivi('potenziali nascosti', a + w / 2, b - 16, { a: 'center', d: 13, c: L.COL.mu }); return; }
  var c = P.cat === 'sx' || !P.cat ? ora.Esx : ora.Edx, n1 = P.cat === 'sx' || !P.cat ? ora.Edx : ora.Esx, q1 = X(n1), q2 = X(c); if (q2 - q1 > 2) { x.save(); x.fillStyle = 'rgba(255,210,74,.35)'; x.fillRect(q1, b - 7, q2 - q1, 7); x.restore(); }
  [[q1, MENO, n1, P.la], [q2, PIU, c, P.lc]].forEach(function (k, i) { x.save(); x.fillStyle = k[1]; x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(k[0], b - 1); x.lineTo(k[0] - 7, b - 14); x.lineTo(k[0] + 7, b - 14); x.closePath(); x.fill(); x.stroke(); x.restore(); S.scrivi(volt(k[2], 3), k[0] + (i ? 11 : -11), b - 12, { a: i ? 'left' : 'right', d: 12.5, p: 600 }); }); if (q2 - q1 > 78) S.scrivi('fem ' + volt(ora.E, 3), (q1 + q2) / 2, b - 13, { a: 'center', d: 13, p: 700, c: L.COL.s });
 }
 S = L.scena({ nome: 'Pila: due semicelle collegate da un ponte salino e da un filo', file: 'pila', larga: [820, 452], stretta: [420, 456], animata: true, riserva: 78, quota: 0.5, disegna: disegna,
  descrivi: function () { var t = nomeSxDx(P) + '. '; if (st.gelo) return t + 'Potenziali nascosti.'; return t + (P.cat ? 'Catodo a ' + (P.cat === 'sx' ? 'sinistra' : 'destra') + ', tensione ' + num(ora.E) + ' volt. ' : 'Tensione zero. ') + (st.chiuso ? 'Circuito chiuso, scarica al ' + Math.round(st.f * 100) + ' per cento.' : 'Circuito aperto.'); },
  daCapo: function () { if (B.modoOra !== 'esplora') { B.modo(B.modoOra); return; } st.chiuso = false; calcola(true); comandi(); grafico(); },
  altrove: 'interruttore e semicelle si scelgono con i pulsanti accanto alla figura',
  clic: function (X, Y) { if (Math.abs(X - geo.sw) < 40 && Y < geo.yw + 34) { chiudi(!st.chiuso); return; } if (B.modoOra !== 'esplora') return; ['sx', 'dx'].forEach(function (l) { if (X > geo.b[l] - 14 && X < geo.b[l] + geo.w + 14 && Y > geo.ey && Y < geo.y + geo.h + 40 && st.mod !== l) { st.mod = l; comandi(); } }); },
  passo: function (dt) { var c = scorre(); st.pe = (st.pe || 0) + (c ? dt * 62 : 0); st.pt = (st.pt || 0) + (c ? dt * 26 * (P.cat === 'dx' ? 1 : -1) : 0); if (c && !st.fermaScarica) { st.f = Math.min(1, st.f + dt / 16); if (st.verso !== undefined && st.verso !== null && st.f >= st.verso) { st.f = st.verso; st.verso = null; st.fermaScarica = true; } calcola(); if (cF) cF.metti(st.f * 100); st.gt = (st.gt || 0) + dt; if (st.gt > 0.12 || st.f >= 1) { st.gt = 0; grafico(true); } if (st.f >= 1 || st.fermaScarica) grafico(); } ['sx', 'dx'].forEach(function (l) { Z[l].passo(dt, coppia(st[l].id), ora.conc[l].map(quanti), c ? (l === P.cat ? 1 : -1) : 0); }); } });
 B.sx.appendChild(S.el);
 var R1 = L.letture([{ id: 'e', nome: 'fem' }, { id: 'e0', nome: 'E° della pila' }, { id: 'k', nome: 'log K' }, { id: 'q', nome: 'e⁻ (mol)' }, { id: 't', nome: 'Tempo' }, { id: 'c', nome: 'Catodo', unita: 'g' }, { id: 'a', nome: 'Anodo', unita: 'g' }]); B.sx.appendChild(R1.el);
 function letture() {
  var gl = st.gelo, n = !P.cat, ce = st.cela; function sg(v) { return Math.abs(v) < 1e-12 ? '0' : (v > 0 ? '+' : '−') + num(Math.abs(v)); } R1.metti('e', gl || ce === 'E' ? null : L.dec(ora.E, 3), '', 'V'); R1.metti('e0', gl || ce === 'E' ? null : L.dec(n ? 0 : P.E0, 3), '', 'V'); R1.metti('k', gl || ce === 'E' ? null : n ? '0' : num(P.logK)); R1.metti('q', gl ? null : num(ora.q)); R1.metti('t', gl || ce === 't' ? null : ora.q ? durata(ora.q * F / st.I) : '0 s');
  R1.nome('c', n || gl ? 'Catodo' : 'Catodo (' + coppia(P.lc.id).el + ')'); R1.nome('a', n || gl ? 'Anodo' : 'Anodo (' + coppia(P.la.id).el + ')'); R1.metti('c', gl || ce === 'm' ? null : sg(ora.masse.cat)); R1.metti('a', gl || ce === 'm' ? null : sg(ora.masse.an));
 }

 /* ----- azioni ----- */
 function chiudi(si) { if (si && !P.s) { L.annuncia('Non c’è scarica da mostrare'); return; } if (B.modoOra === 'prevedi' && st.gelo) return; st.chiuso = si; st.fermaScarica = false; st.verso = null; if (si && st.f >= 1) { st.f = 0; calcola(); } if (bC) segna(); if (si) { S.fermata = false; if (L.quieto()) { st.f = 1; calcola(); if (cF) cF.metti(100); grafico(); S.ridisegna(); } else S.avvia(); } else S.ridisegna(); }
 function scaricaA(f) { st.f = L.limita(f, 0, 1); st.fermaScarica = true; calcola(); grafico(true); S.tocca(); }
 function apri(v) { if (v === 'daniell') { st.compito = null; st.sx = lato(['zn', [1], 1]); st.dx = lato(['cu', [1], 1]); } else { var c = COMPITI.filter(function (q) { return q.id === v; })[0]; st.compito = c; st.sx = lato(c.sx); st.dx = lato(c.dx); if (c.I) st.I = c.I; } st.chiuso = false; calcola(true); comandi(); grafico(); S.ridisegna(); }

 /* ----- grafico ----- */
 G = L.grafico({ nome: 'pila', alto: 196, x: { nome: 'e⁻ passati', unita: 'mol', min: 0, max: 1 }, y: { nome: 'E', unita: 'V' }, serie: [], onx: function (v) { if (!P.s || st.gelo || B.modoOra === 'prevedi') return; if (st.graf !== 'ner') { scaricaA(v / P.q); if (cF) cF.metti(st.f * 100); } } });
 var gScelta = L.scelta({ nome: 'Grafico', riga: true, opzioni: [['pot', 'Potenziali'], ['con', 'Concentrazioni'], ['ner', 'Nernst']], val: 'pot', onch: function (v) { st.graf = v; grafico(); } }), nota = h('p', { class: 'lb-nt' }), pannG = L.gruppo(null, [gScelta.el, G.el, nota]), metodoEl = h('div');
 function campioni() { var Q = [0], i; for (i = 1; i <= 50; i++) Q.push(i / 51); for (i = 0; i <= 36; i++) Q.push(1 - Math.pow(10, -1.8 - i * 0.3)); return Q.concat([1]).sort(function (a, b) { return a - b; }); }
 function grafico(soloPunto) {
  var gl = st.gelo || st.cela === 'E'; if (gl || !P.cat) { G.metti({ serie: [], punti: [], segni: [] }); nota.textContent = gl ? '' : 'Potenziali uguali: E = 0.'; }
  else if (st.graf === 'ner') {
   var lk = P.logK, l0 = stato(P, 0).logQ, a = Math.floor(Math.min(l0, 0, lk) - 1), b = Math.ceil(Math.max(lk, 0, l0) + 1), k = N0 / P.n; if (b - a > 14) a -= 1, b += 1; G.metti({ x: { nome: 'log Q', unita: '', min: a, max: b, log: false }, y: { nome: 'fem', unita: 'V', log: false, min: undefined, max: undefined }, serie: [{ id: 'e', nome: 'E = E° − (0,0592/n)·log Q', colore: L.SERIE[0], tratto: [], punti: [[a, P.E0 - k * a], [b, P.E0 - k * b]] }], segni: [{ x: lk, nome: 'log K' }, { y: 0, nome: '' }], punti: [{ x: ora.logQ, y: ora.E, nome: 'adesso' }] }); nota.textContent = 'Mentre la pila si scarica Q cresce e il punto scende lungo la retta, fino a E = 0 quando Q = K.';
  } else if (!P.s) { G.metti({ serie: [], punti: [], segni: [] }); nota.textContent = 'Scarica non calcolata per questa coppia.'; }
  else {
   if (!soloPunto || st.gq !== P) { st.gq = P; st.camp = campioni().map(function (f) { return stato(P, f); }); } var T = st.camp, cs = P.cat === 'sx', X = { nome: 'e⁻ passati', unita: 'mol', min: 0, max: P.q, log: false };
   if (st.graf === 'pot') { G.metti({ x: X, y: { nome: 'potenziale', unita: 'V', log: false, min: undefined, max: undefined }, serie: [{ id: 'c', nome: 'catodo (+)', breve: '', colore: PIU, tratto: [], punti: T.map(function (o) { return [o.q, cs ? o.Esx : o.Edx]; }) }, { id: 'a', nome: 'anodo (−)', breve: '', colore: MENO, tratto: [7, 4], punti: T.map(function (o) { return [o.q, cs ? o.Edx : o.Esx]; }) }], segni: [], punti: [{ x: ora.q, y: cs ? ora.Esx : ora.Edx, colore: PIU }, { x: ora.q, y: cs ? ora.Edx : ora.Esx, colore: MENO }] }); nota.textContent = 'La fem è la distanza tra le due curve: quando si toccano la pila è scarica.'; }
   else { var se = [], pu = []; ['sx', 'dx'].forEach(function (l) { ioni(st[l].id).forEach(function (s, i) { var j = se.length, c1 = L.SERIE[j]; se.push({ id: l + i, nome: s[0] + (l === 'sx' ? ' a sinistra' : ' a destra'), breve: '', colore: c1, tratto: l === 'dx' ? [7, 4] : [], punti: T.map(function (o) { return [o.q, o.conc[l][i]]; }) }); pu.push({ x: ora.q, y: ora.conc[l][i], colore: c1 }); }); }); G.metti({ x: X, y: { nome: 'concentrazione', unita: 'mol/L', log: false, min: 0, max: undefined }, serie: se, segni: [], punti: pu }); nota.textContent = ''; }
  }
  if (!soloPunto) metodoEl.innerHTML = gl ? '' : '<ol class="lb-passi">' + metodo(P, st.I).map(function (p) { return '<li>' + L.esc(p) + '</li>'; }).join('') + '</ol>';
 }

 /* ----- comandi ----- */
 var boxM = B.sotto, boxC = h('div', { style: 'display:contents' }), cF = null, bC = null, pannM = L.gruppo('Come si fa nel compito', [metodoEl], { chiuso: false });
 function segna() { bC.textContent = st.chiuso ? 'Apri il circuito' : 'Chiudi il circuito'; bC.classList.toggle('pri', !st.chiuso); }
 function cambiaCella(l) { st.chiuso = false; if (bC) segna(); calcola(true); if (cF) cF.metti(0); grafico(); S.tocca(); }
 function comandi() {
  boxC.innerHTML = ''; var f = st.fissi || {}, A = [], l = st.mod, s = st[l], c = coppia(s.id); cF = bC = null;
  if (f.testo) A.push(h('p', { class: 'lb-nt', html: f.testo }));
  if (!f.preset) A.push(L.menu({ nome: 'Pila', opzioni: [{ gruppo: 'Libera', opzioni: [['daniell', 'Daniell: Zn e Cu, 1 M'], ['mia', st.compito ? 'la tua pila' : 'pila scelta da te']] }, { gruppo: 'Dati di un compito', opzioni: COMPITI.map(function (q) { return [q.id, q.nome]; }) }], val: st.compito ? st.compito.id : s.id === undefined ? 'mia' : daniell() ? 'daniell' : 'mia', onch: function (v) { if (v !== 'mia') apri(v); } }).el); if (st.compito && !f.preset) A.push(h('p', { class: 'lb-nt', text: st.compito.prova }));
  if (!f.lato) A.push(L.scelta({ nome: 'Semicella da cambiare', riga: true, opzioni: [['sx', 'Sinistra'], ['dx', 'Destra']], val: l, onch: function (v) { st.mod = v; comandi(); S.ridisegna(); } }).el);
  if (!f.coppia) A.push(L.menu({ nome: 'Coppia', opzioni: COPPIE.filter(function (q) { return q.id !== 'ha' || s.id === 'ha'; }).map(function (q) { return [q.id, q.nome + ', E° ' + volt(q.id === s.id ? E0di(s) : q.E0)]; }), val: s.id, onch: function (v) { st.compito = null; st[l] = { id: v, c: ioni(v).map(function (i) { return f.unM ? 1 : typeof i[2] === 'number' ? i[2] : 0.1; }), V: s.V }; cambiaCella(l); comandi(); } }).el);
  if (c.nota && !f.coppia) A.push(h('p', { class: 'lb-nt', text: c.nota }));
  if (!f.conc) ioni(s.id).forEach(function (i, j) { if (f.solo && f.solo !== l + j) return; A.push(L.cursore({ nome: s.id === 'ha' ? 'HA' : '[' + i[0] + ']', min: 1e-5, max: 2, val: s.c[j], unita: 'M', log: true, numero: true, onch: function (v) { s.c[j] = v; cambiaCella(l); } }).el); });
  if (!f.V) A.push(L.cursore({ nome: 'Volume', min: 0.05, max: 1.2, passo: 0.01, val: s.V, unita: 'L', numero: true, onch: function (v) { s.V = v; cambiaCella(l); } }).el); boxC.appendChild(L.gruppo(null, A));
  if (!f.circuito) { bC = L.pulsante('', function () { chiudi(!st.chiuso); }, { classe: 'pri' }); segna(); cF = L.cursore({ nome: 'Scarica', min: 0, max: 100, passo: 0.1, val: st.f * 100, unita: '%', testo: function (v) { return L.dec(v, v < 10 && v > 0 ? 1 : 0); }, onch: function (v) { scaricaA(v / 100); } }); var kI = L.cursore({ nome: 'Corrente', min: 0.01, max: 10, val: st.I, unita: 'A', log: true, numero: true, onch: function (v) { st.I = v; letture(); grafico(); S.ridisegna(); } }); boxC.appendChild(L.gruppo(null, [h('div', { class: 'lb-riga' }, [bC, P.s ? null : h('span', { class: 'lb-nt', text: P.cat ? 'Scarica non calcolata per questa coppia.' : 'E = 0: non passa corrente.' })]), f.scarica ? null : cF.el, f.I ? null : kI.el])); }
  if (!f.grafico) boxC.appendChild(pannG); if (!f.metodo) { boxC.appendChild(pannM); boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: 'Le <b>lenti</b> mostrano la superficie degli elettrodi: gli elettroni (gialli) sono quelli giusti per ogni ione, ma l’acqua e gli ioni spettatori non sono disegnati e la velocità non è quella vera. Il <b>voltmetro</b> resta sempre collegato. La <b>scala</b> in basso confronta le due semicelle con la serie elettrochimica.' }), h('p', { class: 'lb-nt', text: 'Potenziali standard di riduzione a 25 °C, gas a 1 atm, elettrodi metallici in eccesso. ' + nomeCella(P) })], { chiuso: true })); }
 }
 function daniell() { return st.sx.id === 'zn' && st.dx.id === 'cu' && st.sx.c[0] === 1 && st.dx.c[0] === 1 && st.sx.V === 1 && st.dx.V === 1; }

 /* ----- prevedi ----- */
 function nuovaDomanda() {
  var q = domanda(Math.random); boxM.innerHTML = ''; st.compito = null; st.fissi = {}; st.cela = null; st.chiuso = false; st.sx = q.sx; st.dx = q.dx; st.gelo = true; calcola(true); boxC.innerHTML = ''; cF = bC = null; S.ridisegna();
  var o = { testo: q.testo, onEsito: esito, altra: nuovaDomanda, spiega: L.esc(q.spiega), dopo: function () { st.gelo = false; calcola(); boxC.appendChild(pannG); st.gq = null; grafico(); if (P.s && q.tipo !== 'effetto' && q.tipo !== 'fem' && q.tipo !== 'conc') { chiudi(true); if (q.tipo === 'faraday') { if (L.quieto()) scaricaA(q.f); else st.verso = q.f; } } else S.ridisegna(); } };
  if (q.numero !== undefined) { o.giusta = q.numero; o.toll = q.toll; o.tollAss = q.tollAss; o.unita = q.unita; o.etichetta = q.etichetta; boxM.appendChild(L.domandaNumero(o)); } else { o.opzioni = q.opzioni; o.giusta = q.giusta; boxM.appendChild(L.domanda(o)); }
 }
 /* ----- sfide ----- */
 function pronta(sx, dx, mod, fissi, cela, I) { return function () { st.fissi = fissi; fissi.metodo = 1; fissi.preset = 1; st.cela = cela || null; st.gelo = false; st.compito = null; st.chiuso = false; st.sx = lato(sx); st.dx = lato(dx); st.mod = mod; if (I) st.I = I; calcola(true); st.gq = null; comandi(); grafico(); S.fermata = false; S.ridisegna(); }; }
 function metti(l, id, c) { st[l] = { id: id || st[l].id, c: c, V: st[l].V }; st.mod = l; calcola(true); comandi(); grafico(); S.tocca(); }
 var SFIDE = [
  { nome: 'Almeno 1,5 volt', testo: 'Tutte le soluzioni sono 1 M. Scegli le due coppie in modo che la pila dia <b>almeno 1,5 V</b>, senza usare l’alluminio.', prepara: pronta(['zn', [1], 1], ['cu', [1], 1], 'dx', { conc: 1, V: 1, circuito: 1, grafico: 1, unM: 1 }), verifica: function () { var al = st.sx.id === 'al' || st.dx.id === 'al', uno = st.sx.c.concat(st.dx.c).every(function (v) { return Math.abs(v - 1) < 1e-9; }); return { ok: ora.E >= 1.5 && !al && uno, testo: al ? 'Senza alluminio!' : 'Adesso la fem è ' + volt(ora.E, 2) + '.' }; }, aiuto: 'La fem standard è la distanza sulla scala dei potenziali: ti servono una coppia molto in alto e una molto in basso.', mostra: function () { metti('dx', 'ag', [1]); }, spiega: 'Zn e Ag: 0,80 − (−0,76) = 1,56 V.' },
  { nome: 'Scambia i poli', testo: 'Adesso l’argento è l’anodo. Cambiando solo <b>[Ag⁺]</b>, fallo diventare il <b>catodo</b>.', prepara: pronta(['fe32', [0.1, 0.1], 1], ['ag', [0.01], 1], 'dx', { lato: 1, coppia: 1, V: 1, circuito: 1 }, null), verifica: function () { return { ok: P.cat === 'dx', testo: 'E(Fe³⁺/Fe²⁺) = ' + volt(ora.Esx, 3) + ', E(Ag⁺/Ag) = ' + volt(ora.Edx, 3) + '.' }; }, aiuto: 'Con [Fe³⁺] = [Fe²⁺] il primo potenziale è 0,77 V. Quale [Ag⁺] porta 0,80 + 0,0592·log[Ag⁺] sopra 0,77?', mostra: function () { metti('dx', null, [0.5]); }, spiega: 'Serve log[Ag⁺] > −0,03/0,0592, cioè [Ag⁺] > 0,31 M.' },
  { nome: 'Fem zero, pila mai usata', testo: 'Con <b>[Co²⁺] = 1,0 M</b>, scegli [Ni²⁺] in modo che la fem sia <b>zero</b> (al massimo 1 mV).', prepara: pronta(['co', [1], 1], ['ni', [1], 1], 'dx', { lato: 1, coppia: 1, V: 1, circuito: 1 }), verifica: function () { return { ok: P.fem <= 0.001, testo: 'La fem è ' + num(P.fem * 1000) + ' mV.' }; }, aiuto: 'Fem zero vuol dire Q = K. Quanto vale K se E° = 0,03 V e n = 2?', mostra: function () { metti('dx', null, [Math.pow(10, -0.03 / 0.0296)]); }, spiega: 'K = 10^(2·0,03/0,0592) = 10,3 = [Co²⁺]/[Ni²⁺], quindi [Ni²⁺] = 0,097 M.' },
  { nome: 'Due elettrodi uguali', testo: 'Due barrette di rame. A destra [Cu²⁺] = 1,0 M: scegli quella di sinistra per avere una fem di <b>59 mV</b> (tolleranza 2 mV).', prepara: pronta(['cu', [1], 1], ['cu', [1], 1], 'sx', { lato: 1, coppia: 1, V: 1, circuito: 1 }), verifica: function () { return { ok: Math.abs(P.fem - 0.0592) <= 0.002, testo: 'La fem è ' + num(P.fem * 1000) + ' mV.' }; }, aiuto: 'Per il rame n = 2: ogni fattore 10 tra le concentrazioni vale 29,6 mV.', mostra: function () { metti('sx', null, [0.01]); }, spiega: '0,0296·log(1,0/0,010) = 0,059 V: servono due decadi.' },
  { nome: 'Cinque grammi di rame', testo: 'Pila Daniell con [Cu²⁺] = 1 M in 1 L. Usa il cursore della scarica e fermati quando sul catodo si sono depositati <b>5,00 g di rame</b> (errore massimo 2%).', prepara: pronta(['zn', [1], 1], ['cu', [1], 1], 'dx', { lato: 1, coppia: 1, conc: 1, V: 1, I: 1 }, 'm'), verifica: function () { var m = ora.masse.cat; return { ok: Math.abs(m / 5 - 1) <= 0.02, testo: 'Sono passate ' + num(ora.q) + ' mol di elettroni, cioè ' + num(m) + ' g di rame.' }; }, aiuto: 'Moli di rame = 5,00/63,55; per ognuna servono 2 elettroni. Guarda il riquadro "e⁻ (mol)".', mostra: function () { scaricaA(5 / 63.546 * 2 / P.q); if (cF) cF.metti(st.f * 100); }, spiega: '5,00/63,55 = 0,0787 mol di Cu, quindi 0,157 mol di e⁻.' },
  { nome: 'Un’ora esatta', testo: 'Pila Zn | Zn²⁺ 1,0 M ‖ Cu²⁺ 0,10 M (0,50 L) | Cu. Scegli la <b>corrente</b> che la scarica del tutto in <b>1 ora</b> (errore massimo 3%).', prepara: pronta(['zn', [1], 1], ['cu', [0.1], 0.5], 'dx', { lato: 1, coppia: 1, conc: 1, V: 1, scarica: 1 }, 't', 0.1), verifica: function () { var t = P.q * F / st.I; return { ok: Math.abs(t / 3600 - 1) <= 0.03, testo: 'A ' + num(st.I) + ' A durerebbe ' + durata(t) + '.' }; }, aiuto: 'K è enorme: si consuma tutto il Cu²⁺. Quante moli di elettroni sono? Poi I = carica/tempo.', mostra: function () { st.I = 0.1 * F / 3600; comandi(); letture(); S.ridisegna(); }, spiega: 'Cu²⁺: 0,050 mol, cioè 0,10 mol di e⁻ = 9650 C; in 3600 s servono 2,68 A.' }
 ];
 function cambiaModo(m) { boxM.innerHTML = ''; st.gelo = false; st.fissi = null; st.cela = null; st.chiuso = false; st.verso = null; st.gq = null; if (m === 'prevedi') { nuovaDomanda(); return; } if (m === 'sfida') { var sf = L.sfide({ elenco: SFIDE, onEsito: function (i, ok) { if (ok) esito(true); } }); boxM.appendChild(sf.el); sf.apri(0); return; } st.I = 0.5; apri('daniell'); }
 B.dx.appendChild(boxC); calcola(true); if (dati && COMPITI.some(function (c) { return c.id === dati; })) apri(dati); else apri('daniell');
 return { S: S, st: st, B: B };
}

g.B6LAB = g.B6LAB || {};
g.B6LAB.pila = { mount: mount, _core: { COPPIE: COPPIE, COMPITI: COMPITI, coppia: coppia, lato: lato, ioni: ioni, prepara: prepara, stato: stato, potenziale: potenziale, libere: libere, massa: massa, limitante: limitante, reazione: reazione, semireazione: semireazione, nernst: nernst, metodo: metodo, domanda: domanda, durata: durata, nomeCella: nomeCella, Micro: Micro } };
if (typeof module !== 'undefined') module.exports = g.B6LAB.pila;
})(typeof window !== 'undefined' ? window : globalThis);
