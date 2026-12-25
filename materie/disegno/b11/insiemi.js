/* Disegno tecnico · Blocco 11: complessivi in 3D (DisInsiemi). Ogni complessivo è un elenco di pezzi già in posizione di montaggio;
 * da qui si calcolano la sezione y = 0, i filetti, il montaggio (chi blocca chi), la distinta, i particolari, il gruppo tagliato a metà per il 3D (meta)
 * e quale pezzo si vede in ogni punto della sezione (mappa, zona).
 * I gruppi riprendono i tipi delle prove in itinere e della tavola 8, con forme e misure rifatte per il sito.
 * Il gioco sopra le linguette è disegnato più grande del vero (0,8 mm invece di 0,3) perché si veda, come si fa sulla carta.
 * Misure unificate (mm): viti ISO 4017 / 4762, dadi ISO 4032, rosette ISO 7089, fori passanti ISO 273 serie media, linguette UNI 6604. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null, S = g.DisSolidi || req('../core/solidi.js'), G3 = g.DisMaglia || req('../core/maglia.js');
var X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], u = S.unione, m = S.meno, b = S.scatola, V = S._vec, RAD = Math.PI / 180;
/* d: { p passo, D1 nocciolo della madrevite, d3 nocciolo della vite, te [chiave, altezza testa], ci [diametro, altezza, chiave, profondità], dado, ro [foro, esterno, spessore], fp foro passante, lam [diametro, profondità] } */
var M = {
 5: { p: 0.8, te: [8, 3.5], ci: [8.5, 5, 4, 2.5], dado: 4.7, ro: [5.3, 10, 1], fp: 5.5 },
 6: { p: 1, te: [10, 4], ci: [10, 6, 5, 3], dado: 5.2, ro: [6.4, 12, 1.6], fp: 6.6 },
 8: { p: 1.25, te: [13, 5.3], ci: [13, 8, 6, 4], dado: 6.8, ro: [8.4, 16, 1.6], fp: 9 },
 10: { p: 1.5, te: [16, 6.4], ci: [16, 10, 8, 5], dado: 8.4, ro: [10.5, 20, 2], fp: 11 },
 12: { p: 1.75, te: [18, 7.5], ci: [18, 12, 10, 6], dado: 10.8, ro: [13, 24, 2.5], fp: 13.5 },
 16: { p: 2, te: [24, 10], ci: [24, 16, 14, 8], dado: 14.8, ro: [17, 30, 3], fp: 17.5 }
};
Object.keys(M).forEach(function (k) { var q = M[k]; q.d = +k; q.D1 = q.d - 1.0825 * q.p; q.d3 = q.d - 1.2269 * q.p; });
function cil(c, a, r, h, o) { return S.cilindro(c, a, r, h, o); }
function spost(c, a, k) { return V.mad(c, k, a); }
/* prisma esagonale con asse a: due spigoli stanno nel piano y = 0, così di fronte si vedono tre facce */
function esagono(c, a, s, h) { var e1 = Math.abs(a[2]) > 0.5 ? X : Math.abs(a[0]) > 0.5 ? Z : X, e2 = V.cross(a, e1), R = s / Math.sqrt(3), P = []; for (var i = 0; i < 6; i++) P.push([R * Math.cos(i * 60 * RAD), R * Math.sin(i * 60 * RAD)]); return S.prisma(P, { o: c, e1: e1, e2: e2, e3: a }, 0, h); }
/* vite: c = punto sotto la testa, a = verso del gambo */
function viteTE(d, L, c, a) { var q = M[d]; return u(esagono(spost(c, a, -q.te[1]), a, q.te[0], q.te[1]), cil(c, a, d / 2, L, { senzaAsse: Math.abs(c[1]) > 0.1 })); }
function viteCI(d, L, c, a) { var q = M[d]; return m(u(cil(spost(c, a, -q.ci[1]), a, q.ci[0] / 2, q.ci[1]), cil(c, a, d / 2, L)), esagono(spost(c, a, -q.ci[1] - 1), a, q.ci[2], q.ci[3] + 1)); }
function dado(d, c, a) { return m(esagono(c, a, M[d].te[0], M[d].dado), cil(spost(c, a, -1), a, d / 2, M[d].dado + 2)); }
function rosetta(d, c, a) { var r = M[d].ro; return m(cil(c, a, r[1] / 2, r[2]), cil(spost(c, a, -1), a, r[0] / 2, r[2] + 2)); }
/* foro filettato cieco: c in superficie, a verso l'interno, occ = tratto occupato dalla vite, fil = filettatura utile, tot = profondità del foro; cono a 120° */
function foroFil(d, c, a, occ, tot) { var r = M[d].D1 / 2, o = Math.abs(c[1]) > 0.1 ? { senzaAsse: true } : {}, f = [cil(spost(c, a, -1), a, r, tot + 1, o), S.cono(spost(c, a, tot), a, r, 0, r / Math.tan(60 * RAD), { senzaAsse: true })]; if (occ > 0) f.push(cil(spost(c, a, -1), a, d / 2, occ + 1, { senzaAsse: true })); return u.apply(null, f); }
function filExt(d, c, a, da, al) { return { d: d, c: c, a: a, da: da, al: al }; }
function filInt(d, c, a, al) { return { d: d, c: c, a: a, da: 0, al: al, int: true }; }

/* ================= complessivi ================= */
/* pezzo: { id, nome, q, sigla (se unificato), mat, copie: [argomenti], fa(copia, v, vuoto), fil(copia, v), intero (motivo), via: [dx, dy, dz] posizione nell'esploso, mai: [id] pezzi che, una volta
 * montati, gli chiudono la strada più in là dell'esploso, dopo: id del pezzo su cui si avvita }. v = forma sbagliata, per gli errori (CASI) e i particolari (PARTI, PARTI2);
 * vuoto = il pezzo da solo, con i fori filettati senza la vite dentro */
/* linguetta (o cava) di forma A: estremità tonde, come le lascia la fresa a bottone; x0 inizio, L lunghezza, w larghezza */
function tonda(x0, L, w, z0, h) { return u(b(x0 + w / 2, -w / 2, z0, L - w, w, h), cil([x0 + w / 2, 0, z0], Z, w / 2, h, { senzaAsse: true }), cil([x0 + L - w / 2, 0, z0], Z, w / 2, h, { senzaAsse: true })); }
function giri(r, n, da) { var o = []; for (var i = 0; i < n; i++) { var t = (da + i * 360 / n) * RAD; o.push([r * Math.cos(t), r * Math.sin(t)]); } return o; }
var CAVA = 'viti, dadi, rosette, perni, alberi e linguette restano interi';
function puleggia(rm, rf, Lm, re, xw, w) { // mozzo rm × Lm, corona re larga w che inizia a xw, gola a V, foro rf
 var c = xw + w / 2; return m(u(cil([0, 0, 0], X, rm, Lm), cil([c - 4, 0, 0], X, re - 8, 8), m(cil([xw, 0, 0], X, re, w), cil([xw - 1, 0, 0], X, re - 14, w + 2, { senzaAsse: true }))),
  m(cil([c - 6, 0, 0], X, re + 1, 12, { senzaAsse: true }), S.cono([c - 6, 0, 0], X, re, re - 9, 6, { senzaAsse: true }), S.cono([c, 0, 0], X, re - 9, re, 6, { senzaAsse: true }), cil([c - 0.5, 0, 0], X, re - 9, 1, { senzaAsse: true })), cil([-1, 0, 0], X, rf, Lm + 2)); }
var INS = [
 { id: 'puleggia', nome: 'Puleggia calettata con linguetta e dado', come: 'come l\'esercizio 3 del 2023', scopo: 'La puleggia trascina l\'albero attraverso la linguetta; spallamento, rosetta e dado la tengono ferma lungo l\'asse.',
  base: 'albero', aperti: { albero: [{ x0: 1.5, x1: 34.5, z0: 4 }] }, apre: 'alla linguetta nella sua cava',
  pezzi: [
   { id: 'albero', nome: 'Albero', mat: 'C40', intero: 'un albero pieno non si seziona per il lungo', via: [0, 0, 0],
     fa: function (k, v) { var L = v === 'corta' ? 42 : 38, s = v === 'senzaspalla' ? u(cil([-45, 0, 0], X, 11, 45 + L), cil([L, 0, 0], X, 8, 28)) : u(cil([-45, 0, 0], X, 16, 45), cil([0, 0, 0], X, 11, L), cil([L, 0, 0], X, 8, 28)); return v === 'senzacava' ? s : m(s, tonda(4, 28, 6, 7.5, 5)); }, fil: function (k, v) { return v === 'liscio' ? [] : [filExt(16, [v === 'corta' ? 42 : 38, 0, 0], X, 4, 28)]; } },
   { id: 'linguetta', nome: 'Linguetta', sigla: 'Linguetta A 6 × 6 × 28 UNI 6604', intero: 'una linguetta non si seziona per il lungo', via: [0, 0, 60], fa: function () { return tonda(4, 28, 6, 7.5, 6); } },
   { id: 'puleggia', nome: 'Puleggia', mat: 'EN-GJL-200', via: [75, 0, 0], fa: function (k, v) { var s = puleggia(22, v === 'foro16' ? 8 : 11, 40, 48, 8, 24); return v === 'senzacava' ? s : v === 'cieca' ? m(s, b(4, -3, 0, 28, 6, 14.3)) : m(s, b(-1, -3, 0, 42, 6, v === 'gioco' ? 13.5 : 14.3)); } },
   { id: 'rosetta', nome: 'Rosetta', sigla: 'Rosetta ISO 7089 - 16', intero: 'una rosetta non si seziona', via: [125, 0, 0], fa: function (k, v) { return rosetta(16, [v === 'corta' ? 42 : 40, 0, 0], X); } },
   { id: 'dado', nome: 'Dado', sigla: 'Dado ISO 4032 - M16', intero: 'un dado non si seziona', via: [150, 0, 0], fa: function (k, v) { return dado(16, [v === 'corta' ? 45 : 43, 0, 0], X); } }] },
 { id: 'piastrina', nome: 'Puleggia bloccata da piastrina e tre viti', come: 'come l\'esercizio 2 del primo esempio di prova', scopo: 'La linguetta trasmette la coppia; la piastrina, avvitata in testa all\'albero, preme sul mozzo e non sull\'albero.',
  base: 'albero', aperti: { albero: [{ x0: 1.5, x1: 29.5, z1: -5 }, { x0: 20.3, x1: 60, z0: 3.5 }] }, apre: 'alla linguetta e al foro filettato in testa',
  pezzi: [
   { id: 'albero', nome: 'Albero', mat: 'C40', intero: 'un albero pieno non si seziona per il lungo: si apre solo attorno a cava e fori', via: [0, 0, 0],
     fa: function (k, v, vuoto) { var L = v === 'corta' ? 41 : 39, s = [u(cil([-45, 0, 0], X, 20, 45), cil([0, 0, 0], X, 15, L)), tonda(4, 22, 8, -16, 5)]; if (v === 'cavasola') return m.apply(null, s); giri(9, 3, 90).forEach(function (p) { s.push(v === 'lisci' ? cil([L + 1, p[0], p[1]], [-1, 0, 0], 2.75, 16, { senzaAsse: Math.abs(p[0]) > 0.1 }) : foroFil(5, [L, p[0], p[1]], [-1, 0, 0], vuoto ? 0 : v === 'corta' ? 9 : 10, v === 'fondo' ? 10 : 15)); }); return m.apply(null, s); },
     fil: function (k, v) { return v === 'lisci' || v === 'cavasola' ? [] : giri(9, 3, 90).map(function (p) { return filInt(5, [v === 'corta' ? 41 : 39, p[0], p[1]], [-1, 0, 0], v === 'fondo' ? 10 : 12.5); }); } },
   { id: 'linguetta', nome: 'Linguetta', sigla: 'Linguetta A 8 × 7 × 22 UNI 6604', intero: 'una linguetta non si seziona per il lungo', via: [0, 0, -55], fa: function () { return tonda(4, 22, 8, -18, 7); } },
   { id: 'puleggia', nome: 'Puleggia', mat: 'EN-GJL-200', via: [70, 0, 0], fa: function (k, v) { return m(puleggia(27, 15, 40, 52, 8, 24), b(-1, -4, v === 'gioco' ? -18 : -18.8, 42, 8, 18)); } },
   { id: 'piastrina', nome: 'Piastrina', mat: 'S235', via: [115, 0, 0], fa: function (k, v) { var x = v === 'corta' ? 41 : 40; return m.apply(null, [cil([x, 0, 0], X, v === 'piccola' ? 14 : 22, 5)].concat((v === 'unforo' ? [[0, 0]] : giri(9, 3, 90)).map(function (p) { return cil([x - 1, p[0], p[1]], X, v === 'stretto' ? 2.5 : v === 'filettati' ? M[5].D1 / 2 : 2.75, 7, { senzaAsse: Math.abs(p[0]) > 0.1 }); }))); },
     fil: function (k, v) { return v === 'filettati' ? giri(9, 3, 90).map(function (p) { return filInt(5, [40, p[0], p[1]], X, 5); }) : []; } },
   { id: 'vite', nome: 'Vite a testa esagonale', sigla: 'Vite ISO 4017 - M5 × 16', intero: 'una vite non si seziona', copie: giri(9, 3, 90), via: [145, 0, 0], fa: function (p, v) { return viteTE(5, 16, [v === 'corta' ? 46 : 45, p[0], p[1]], [-1, 0, 0]); }, fil: function (p, v) { return [filExt(5, [v === 'corta' ? 46 : 45, p[0], p[1]], [-1, 0, 0], 0, 16)]; } }] },
 { id: 'cilindro', nome: 'Cilindro con coperchio e prigionieri', come: 'come l\'esercizio 3 di febbraio 2025', scopo: 'I prigionieri si avvitano nella piastra; i dadi stringono il coperchio, che chiude il cilindro nella sua sede.',
  base: 'piastra',
  pezzi: [
   { id: 'piastra', nome: 'Piastra', mat: 'S235', via: [0, 0, 0], fa: function (k, v, vuoto) { var s = [b(-50, -45, 0, 150, 90, 25)]; if (v !== 'senzasede') s.push(cil([0, 0, 20], Z, 30, 6)); if (v !== 'senzafori') [[-38, 0], [38, 0]].forEach(function (p) { s.push(v === 'lisci' ? cil([p[0], p[1], -1], Z, 3.3, 27) : foroFil(6, [p[0], p[1], 25], [0, 0, -1], vuoto ? 0 : 10, v === 'fondo' ? 10 : 16)); }); s.push(foroFil(12, [75, 0, 25], [0, 0, -1], vuoto ? 0 : 14, 20)); return m.apply(null, s); },
     fil: function (k, v) { return (v === 'lisci' || v === 'senzafori' ? [] : [filInt(6, [-38, 0, 25], [0, 0, -1], v === 'fondo' ? 10 : 13), filInt(6, [38, 0, 25], [0, 0, -1], v === 'fondo' ? 10 : 13)]).concat([filInt(12, [75, 0, 25], [0, 0, -1], 17.5)]); } },
   { id: 'cilindro', nome: 'Cilindro', mat: 'C40', via: [0, 0, 45], fa: function () { return m(cil([0, 0, 20], Z, 30, 60), cil([0, 0, 19], Z, 24, 62)); } },
   { id: 'coperchio', nome: 'Coperchio', mat: 'S235', via: [0, 0, 105], fa: function (k, v) { var r = v === 'stretto' ? 3 : v === 'filettati' ? M[6].D1 / 2 : 3.3, s = [v === 'piatto' ? b(-48, -32, 80, 96, 64, 10) : u(b(-48, -32, 80, 96, 64, 10), cil([0, 0, 76], Z, 24, 4)), cil([0, 0, 75], Z, 12, 16)]; if (v !== 'senzafori') s.push(cil([-38, 0, 79], Z, r, 12), cil([38, 0, 79], Z, r, 12)); return m.apply(null, s); }, fil: function (k, v) { return v === 'filettati' ? [filInt(6, [-38, 0, 90], [0, 0, -1], 10), filInt(6, [38, 0, 90], [0, 0, -1], 10)] : []; } },
   { id: 'prigioniero', nome: 'Vite prigioniera', sigla: 'Vite prigioniera M6 × 75', intero: 'una vite prigioniera non si seziona', copie: [-38, 38], via: [0, 0, 70], fa: function (x) { return cil([x, 0, 15], Z, 3, 85); }, fil: function (x) { return [filExt(6, [x, 0, 15], Z, 0, 10), { d: 6, c: [x, 0, 15], a: Z, da: 60, al: 85, fineda: true }]; } },
   { id: 'dado', nome: 'Dado M6', sigla: 'Dado ISO 4032 - M6', intero: 'un dado non si seziona', dopo: 'prigioniero', copie: [-38, 38], via: [0, 0, 145], fa: function (x) { return dado(6, [x, 0, 90], Z); } },
   { id: 'montante', nome: 'Montante', mat: 'C40', intero: 'un\'asta piena non si seziona per il lungo', via: [0, 0, 100], fa: function (k, v) { var s = u(cil([75, 0, 11], Z, 6, 84), cil([75, -6, 103], Y, 13, 12)); return v === 'senzaforo' ? s : m(s, cil([75, -7, 103], Y, 6, 14)); }, fil: function (k, v) { return v === 'liscio' ? [] : [{ d: 12, c: [75, 0, 11], a: Z, da: 0, al: v === 'filettocorto' ? 14 : 40 }]; } },
   { id: 'controdado', nome: 'Dado M12', sigla: 'Dado ISO 4032 - M12', intero: 'un dado non si seziona', mai: ['montante'], via: [0, 0, 30], fa: function () { return dado(12, [75, 0, 25], Z); } }] },
 { id: 'supporto', nome: 'Supporto con bronzina e coperchio', come: 'come l\'esercizio 2 del 2023', scopo: 'La bronzina è stretta tra base e coperchio; le viti mordenti si avvitano nella base.',
  base: 'base',
  pezzi: [
   { id: 'base', nome: 'Base', mat: 'EN-GJL-200', via: [0, 0, 0], fa: function (k, v, vuoto) { var s = [b(-70, -30, 0, 140, 60, 45), b(-30, -31, -1, 60, 62, 9), b(-25, -31, 40, 50, 62, 6), cil([0, -31, 40], Y, 20, 62)]; if (v !== 'senzafori') [-45, 45].forEach(function (x) { s.push(v === 'lisci' ? cil([x, 0, -1], Z, 5.5, 47) : foroFil(10, [x, 0, 45], [0, 0, -1], vuoto ? 0 : 15, v === 'fondo' ? 15 : 23)); }); return m.apply(null, s); },
     fil: function (k, v) { return v === 'lisci' || v === 'senzafori' ? [] : [-45, 45].map(function (x) { return filInt(10, [x, 0, 45], [0, 0, -1], v === 'fondo' ? 15 : 19.5); }); } },
   { id: 'bronzina', nome: 'Bronzina', mat: 'CuSn12', via: [0, -75, 20], fa: function () { return m(u(cil([0, -30, 40], Y, 20, 60), cil([0, -36, 40], Y, 26, 6)), cil([0, -37, 40], Y, 14, 68)); } },
   { id: 'coperchio', nome: 'Coperchio', mat: 'EN-GJL-200', via: [0, 0, 60], fa: function (k, v) { var r = v === 'stretto' ? 5 : v === 'filettati' ? M[10].D1 / 2 : 5.5, P = [b(-62, -30, 45, 124, 60, 20), b(-28, -30, 65, 56, 60, 10)]; if (v !== 'piatto') P.push(b(-25, -30, 40, 50, 60, 5)); P = [u.apply(null, P), cil([0, -31, 40], Y, 20, 62)]; if (v !== 'senzafori') P.push(cil([-45, 0, 44], Z, r, 22), cil([45, 0, 44], Z, r, 22)); return m.apply(null, P); }, fil: function (k, v) { return v === 'filettati' ? [-45, 45].map(function (x) { return filInt(10, [x, 0, 65], [0, 0, -1], 20); }) : []; } },
   { id: 'vite', nome: 'Vite a testa esagonale', sigla: 'Vite ISO 4017 - M10 × 35', intero: 'una vite non si seziona', copie: [-45, 45], via: [0, 0, 105], fa: function (x) { return viteTE(10, 35, [x, 0, 65], [0, 0, -1]); }, fil: function (x) { return [filExt(10, [x, 0, 65], [0, 0, -1], 0, 35)]; } }] },
 { id: 'rullo', nome: 'Rullo folle su due supporti', come: 'come la tavola 8', scopo: 'L\'asse è fermo, bloccato nei supporti dalle spine; il rullo gira sulle due boccole.',
  base: 'rullo', aperti: { asse: [{ x0: -81, x1: -67 }, { x0: 67, x1: 81 }] }, apre: 'alle due spine che lo bloccano',
  pezzi: [
   { id: 'rullo', nome: 'Rullo', mat: 'C40', via: [0, 0, 0], fa: function () { return m(u(cil([-50, 0, 60], X, 26, 100), cil([-50, 0, 60], X, 42, 12), cil([38, 0, 60], X, 42, 12)), cil([-51, 0, 60], X, 14, 102), cil([-26, 0, 60], X, 17, 52, { senzaAsse: true })); } },
   { id: 'boccola', nome: 'Boccola', mat: 'CuSn12', copie: [-1, 1], via: [50, 0, 0], specchio: true, fa: function (s) { var a = [s, 0, 0]; return m(u(cil([s * 26, 0, 60], a, 14, 24), cil([s * 50, 0, 60], a, 19, 4)), cil([s * 25, 0, 60], a, 10, 30)); } },
   { id: 'asse', nome: 'Asse', mat: 'C40', intero: 'un asse pieno non si seziona per il lungo', via: [-240, 0, 0], fa: function (k, v) { var s = cil([-90, 0, 60], X, 10, 180), r = v === 'larghi' ? 5 : 2.5, f = cil([-74, 0, 45], Z, r, 30); return v === 'senzafori' ? s : v === 'unsolo' ? m(s, f) : m(s, f, cil([74, 0, 45], Z, r, 30)); } },
   { id: 'supporto', nome: 'Supporto', mat: 'EN-GJL-200', copie: [-1, 1], via: [85, 0, 0], specchio: true, fa: function (s, v) { var a = [s, 0, 0]; function bx(x0, x1, y0, dy, z0, dz) { return b(Math.min(s * x0, s * x1), y0, z0, Math.abs(x1 - x0), dy, dz); }
     var q = [u(cil([s * 54, 0, 60], a, 19, 36), bx(56, 108, -45, 90, 0, 12), bx(56, 66, -19, 38, 12, 48)), cil([s * 53, 0, 60], a, v === 'foro28' ? 14 : 10, 38), cil([s * 94, -28, -1], Z, 5.5, 14, { senzaAsse: true }), cil([s * 94, 28, -1], Z, 5.5, 14, { senzaAsse: true })]; if (v !== 'senzafori') q.push(cil([s * 74, 0, 65], Z, 2.5, 20)); if (v !== 'senzafori' && v !== 'soprasolo') q.push(cil([s * 74, 0, 38], Z, 2.5, 15)); return m.apply(null, q); } },
   { id: 'spina', nome: 'Spina elastica', sigla: 'Spina elastica 5 × 35 ISO 13337', intero: 'una spina non si seziona per il lungo', copie: [-1, 1], via: [0, 0, 60], fa: function (s) { return cil([s * 74, 0, 42.5], Z, 2.5, 35); } }] },
 { id: 'ruota', nome: 'Ruota su forcella', come: 'come l\'esempio 3 dei compiti completi', scopo: 'Il perno è trattenuto dalla testa e dall\'anello elastico; la ruota gira sulla bronzina, con due rosette che la tengono centrata.',
  base: 'ruota',
  pezzi: [
   { id: 'forcella', nome: 'Forcella', mat: 'S235', via: [0, 0, 95], fa: function (k, v) { var i = v === 'stretta' ? 20 : 24, r = v === 'fori26' ? 13 : 9; return m(u(b(-36, -30, 100, 72, 60, 14), b(-i - 12, -20, 50, 12, 40, 50), b(i, -20, 50, 12, 40, 50), cil([-i - 12, 0, 50], X, 20, 12), cil([i, 0, 50], X, 20, 12)), cil([-37, 0, 50], X, r, v === 'unforo' ? 14 : 74), cil([0, 0, 99], Z, 8, 16)); } },
   { id: 'bronzina', nome: 'Bronzina', mat: 'CuSn12', via: [-70, 0, 0], fa: function () { return m(cil([-20, 0, 50], X, 13, 40), cil([-21, 0, 50], X, 9, 42)); } },
   { id: 'ruota', nome: 'Ruota', mat: 'EN-GJL-200', via: [0, 0, 0], fa: function (k, v) { var l = v === 'largo' ? 24 : 20; return m(u(cil([-l, 0, 50], X, 20, 2 * l), cil([-5, 0, 50], X, 36, 10), m(cil([-16, 0, 50], X, 44, 32), cil([-17, 0, 50], X, 35, 34, { senzaAsse: true }))), cil([-l - 1, 0, 50], X, v === 'foro18' ? 9 : 13, v === 'cieco' ? 31 : 2 * l + 2)); } },
   { id: 'rosetta', nome: 'Rosetta di rasamento', mat: 'CuSn12', intero: 'una rosetta non si seziona', copie: [-1, 1], via: [45, 0, 0], specchio: true, fa: function (s) { return m(cil([s * 20, 0, 50], [s, 0, 0], 17, 4), cil([s * 19, 0, 50], [s, 0, 0], 9, 6)); } },
   { id: 'perno', nome: 'Perno', mat: 'C40', intero: 'un perno non si seziona per il lungo', via: [-130, 0, 0], fa: function (k, v) { var s = v === 'senzatesta' ? cil([-36, 0, 50], X, 9, 79) : u(cil([-36, 0, 50], X, 9, v === 'corto' ? 72 : 79), cil([-42, 0, 50], X, 14, 6)); return v === 'senzagola' || v === 'corto' ? s : m(s, m(cil([36, 0, 50], X, 10, 1.2), cil([35, 0, 50], X, 8.5, 4))); } },
   { id: 'anello', nome: 'Anello elastico', sigla: 'Anello elastico 18 UNI 7435', intero: 'un anello elastico è un elemento unificato e sottile: si lascia bianco o si annerisce', elastico: true, via: [45, 0, 0], fa: function () { return m(cil([36, 0, 50], X, 12.5, 1.2), cil([35, 0, 50], X, 8.5, 4)); } }] }
];
INS.forEach(function (I) { I.pezzi.forEach(function (p) { p.copie = p.copie || [0]; p.q = p.copie.length; }); });
function trova(id) { return INS.filter(function (x) { return x.id === id; })[0]; }
function pezzo(I, id) { return I.pezzi.filter(function (p) { return p.id === id; })[0]; }
var memo = {};
/* solidi di un pezzo (uno per copia); v = variante sbagliata; vuoto = con i fori filettati senza la vite, per il disegno del pezzo da solo */
function solidi(I, p, v, vuoto) { var k = I.id + '/' + p.id + '/' + (v || '') + (vuoto ? '!' : ''); return memo[k] || (memo[k] = p.copie.map(function (c) { return p.fa(c, v, vuoto); })); }
/* spostamento nell'esploso della copia i, frazione t (1 = esploso, 0 = montato) */
function via(p, i, t) { var s = p.specchio ? p.copie[i] : 1; return V.mul(t * s, p.via); }
function trasla(s, d) { // solido spostato: stessa forma, superfici traslate; orig = pezzo di partenza e spostamento (il 3D riusa le sue facce)
 if (!d[0] && !d[1] && !d[2]) return s; var pr = (s.prim || [s]).map(function (q) { var n = Object.assign({}, q); n.sup = q.sup.map(function (F) { var f = Object.assign({}, F); delete f.e; if (f.c) f.c = V.add(f.c, d); if (f.t === 'P') f.d = f.d + V.dot(f.n, d); return f; }); n.box = q.box.map(function (B) { return V.add(B, d); }); if (n.asse) n.asse = Object.assign({}, n.asse, { c: V.add(n.asse.c, d) }); return n; });
 var o = s.orig; return { orig: o ? { s: o.s, d: V.add(o.d, d) } : { s: s, d: d }, tipo: s.tipo, prim: pr, sup: s.prim ? undefined : pr[0].sup, asse: s.prim ? undefined : pr[0].asse, box: s.box.map(function (B) { return V.add(B, d); }), dentro: function (P) { return s.dentro(V.sub(P, d)); } };
}

/* ================= sezione y = 0 ================= */
var ANG = [45, 135], FITTO = [3, 2];
/* tratteggi diversi per i pezzi tagliati che si toccano: colorazione dell'elenco con le quattro combinazioni verso/passo */
function tratteggi(I) {
 if (I._tr) return I._tr; var T = {}, C = contatti(I), O = [{ ang: 45, passo: 3 }, { ang: 135, passo: 3 }, { ang: 45, passo: 1.8 }, { ang: 135, passo: 1.8 }];
 I.pezzi.forEach(function (p) { if (p.intero && !(I.aperti && I.aperti[p.id])) return; T[p.id] = O.filter(function (o) { return !I.pezzi.some(function (q) { return T[q.id] === o && C[p.id][q.id]; }); })[0] || O[0]; }); return I._tr = T;
}
/* due pezzi si toccano nel piano di taglio (o ci passano a meno di 0,6 mm: per l'occhio sono vicini) */
function contatti(I) {
 if (I._co) return I._co; var pz = [], C = {}; I.pezzi.forEach(function (p) { C[p.id] = {}; solidi(I, p).forEach(function (s) { pz.push([p.id, s]); }); });
 function chi(x, z) { for (var k = 0; k < pz.length; k++) { var B = pz[k][1].box; if (x > B[0][0] && x < B[1][0] && z > B[0][2] && z < B[1][2] && pz[k][1].dentro([x, 1e-4, z])) return pz[k][0]; } return null; }
 var B = box(I), pr = [], x, z; for (z = B[1] + 0.27; z < B[3]; z += 0.5) { var ri = [], sin = null; for (x = B[0] + 0.27; x < B[2]; x += 0.5) { var c = chi(x, z), s = pr[ri.length]; [sin, s].forEach(function (w) { if (c && w && w !== c) C[c][w] = C[w][c] = (C[c][w] || 0) + 1; }); ri.push(c); sin = c; } pr = ri; }
 Object.keys(C).forEach(function (a) { Object.keys(C[a]).forEach(function (q) { C[a][q] = C[a][q] >= 6; }); }); return I._co = C;
}
function box(I) { var B = [1e9, 1e9, -1e9, -1e9]; I.pezzi.forEach(function (p) { solidi(I, p).forEach(function (s) { B = [Math.min(B[0], s.box[0][0]), Math.min(B[1], s.box[0][2]), Math.max(B[2], s.box[1][0]), Math.max(B[3], s.box[1][2])]; }); }); return B; }
/* rettangoli [x0, z0, x1, z1] in cui un pezzo intero è aperto da una sezione parziale */
function finestre(s, L) { return L.map(function (T) { return [T.x0, T.z0 === undefined ? s.box[0][2] - 1 : T.z0, T.x1, T.z1 === undefined ? s.box[1][2] + 1 : T.z1]; }); }
/* o: { solo: [id], err: variante per { id: nome }, tr: { id: tratteggio | null }, interi: { id: false } per tagliare anche un pezzo che andrebbe intero, senzaFil: { id: true }, copia: numero della copia da disegnare (se no tutte) } */
function sezione(I, o) {
 o = o || {}; var tr = tratteggi(I), el = [], AP = I.aperti || {}, rot = [], SEZ = { tratti: [[null, null, 0]] }, tutti = [];
 I.pezzi.forEach(function (p) {
  if (o.solo && o.solo.indexOf(p.id) < 0) return; var v = o.err && o.err[p.id], in0 = p.intero && !(o.interi && o.interi[p.id] === false);
  solidi(I, p, v, o.solo && o.solo.length === 1).forEach(function (s, i) {
   if (s.box[1][1] <= 1e-6 || (o.copia !== undefined && i !== o.copia)) return; // tutto nella metà tolta
   var h = (o.tr && o.tr[p.id]) || tr[p.id] || { ang: 45, passo: 3 }, passa = s.box[0][1] < 0; tutti.push({ p: p, s: s, intero: in0 && passa, v: v, c: p.copie[i] });
   if (AP[p.id] && in0 && passa) { // pezzo intero aperto da sezioni parziali
    var W = finestre(s, AP[p.id]), sc = W.map(function (w) { return b(w[0], -100, w[1], w[2] - w[0], 200, w[3] - w[1]); });
    el.push({ solido: m.apply(null, [s].concat(sc)), intero: true, nome: p.id }); sc.forEach(function (q, k) { el.push({ solido: S.inter(s, q), nome: p.id, tratteggio: h }); rot.push({ w: W[k], s: s, T: AP[p.id][k] }); });
    tutti[tutti.length - 1].finestre = W; return;
   }
   el.push({ solido: s, intero: in0 && passa, nome: p.id, tratteggio: h });
  });
 });
 var R = S.vista(el, 'A', { sezione: SEZ, soloVisibili: true }), st = [], gr = []; R.linee = R.linee.filter(function (l) { return Math.hypot(l.a[0] - l.b[0], l.a[1] - l.b[1]) > 0.05; }); // resti di calcolo: con le punte tonde sembrerebbero macchie
 rot.forEach(function (q) { // i bordi della rottura non sono spigoli: si tolgono e si disegna la linea fine irregolare
  var w = q.w, e = 1e-3; R.linee = R.linee.filter(function (l) { var v = Math.abs(l.a[0] - l.b[0]) < 1e-6, o = Math.abs(l.a[1] - l.b[1]) < 1e-6, x0 = Math.min(l.a[0], l.b[0]), x1 = Math.max(l.a[0], l.b[0]), z0 = Math.min(l.a[1], l.b[1]), z1 = Math.max(l.a[1], l.b[1]);
   if (v && (Math.abs(x0 - w[0]) < e || Math.abs(x0 - w[2]) < e) && z0 > w[1] - e && z1 < w[3] + e) return false; return !(o && (Math.abs(z0 - w[1]) < e || Math.abs(z0 - w[3]) < e) && x0 > w[0] - e && x1 < w[2] + e); });
  function dentro(x, z) { return q.s.dentro([x, 1e-4, z]); }
  function lato(A, B) { // bordo del rettangolo, solo dove c'è il pezzo, con piccole onde
   var L = Math.hypot(B[0] - A[0], B[1] - A[1]), N = Math.round(L / 0.05), d = [(B[0] - A[0]) / N, (B[1] - A[1]) / N], n = [-d[1] / 0.05, d[0] / 0.05], P = null, k;
   function chiudi(f) { var Q = [], K = Math.max(2, Math.round((f - P) * 0.05 / 1.6)); for (var i = 0; i <= K; i++) { var t = P + (f - P) * i / K, o = i % K ? (i % 2 ? 0.5 : -0.5) : 0; Q.push([A[0] + d[0] * t + n[0] * o, A[1] + d[1] * t + n[1] * o]); } st.push({ k: 'c', p: Q, rottura: true }); P = null; }
   for (k = 0; k <= N; k++) { var c = k < N && dentro(A[0] + d[0] * (k + 0.5), A[1] + d[1] * (k + 0.5)); if (c && P === null) P = k; if (!c && P !== null) chiudi(k); }
  }
  lato([w[0], w[1]], [w[0], w[3]]); lato([w[2], w[1]], [w[2], w[3]]); if (q.T.z0 !== undefined) lato([w[0], w[1]], [w[2], w[1]]); if (q.T.z1 !== undefined) lato([w[0], w[3]], [w[2], w[3]]);
 });
 /* filetti: linee fini dove il filetto è in vista */
 tutti.forEach(function (q) {
  if (!q.p.fil || (o.senzaFil && o.senzaFil[q.p.id])) return; q.p.fil(q.c, q.v).forEach(function (f) {
   var D = M[f.d], r = f.int ? D.d / 2 : D.d3 / 2, n = Math.abs(f.a[0]) > 0.5 ? Z : X; if (Math.abs(f.c[1]) > 0.1) return;
   function aperto(w, x, z) { return (w.finestre || []).some(function (q) { return x > q[0] && x < q[2] && z > q[1] && z < q[3]; }); }
   function visto(P) { // P nel piano y = 0: il filetto si vede se nessun altro pezzo gli sta davanti
    var x = P[0], z = P[2], y0 = f.int ? 2e-4 : -Math.sqrt(Math.max(0, D.d * D.d / 4 - r * r)) - 1e-3;
    if (f.int && q.intero && !aperto(q, x, z)) return false; if (!f.int && !q.intero) y0 = 2e-4;
    return !tutti.some(function (w) { if (w.s === q.s) return false; if (!w.intero || aperto(w, x, z)) return f.int && w.s.dentro([x, 1e-3, z]); for (var y = y0 - 0.05; y > w.s.box[0][1] - 0.1; y -= 0.5) if (w.s.dentro([x, y, z])) return true; return f.int && w.s.dentro([x, y0, z]); });
   }
   function riga(A, B, out) { var L = Math.hypot(A[0] - B[0], A[2] - B[2]), N = Math.max(2, Math.ceil(L * 4)), i0 = null; for (var i = 0; i <= N; i++) { var t = (i + 0.5) / N, ok = i < N && visto([A[0] + (B[0] - A[0]) * t, 0, A[2] + (B[2] - A[2]) * t]); if (ok && i0 === null) i0 = i; if (!ok && i0 !== null) { out.push({ k: 'l', a: [A[0] + (B[0] - A[0]) * i0 / N, A[2] + (B[2] - A[2]) * i0 / N], b: [A[0] + (B[0] - A[0]) * i / N, A[2] + (B[2] - A[2]) * i / N], pezzo: q.p.id }); i0 = null; } } }
   [-1, 1].forEach(function (s) { riga(V.mad(V.mad(f.c, f.da, f.a), s * r, n), V.mad(V.mad(f.c, f.al, f.a), s * r, n), st); });
   var fine = f.fineda ? f.da : f.al, E = V.mad(f.c, fine, f.a), tocca = f.int || f.fineda || q.s.dentro(V.mad(E, 0.05, f.a)); // riga grossa di fine filettatura utile
   if (tocca) riga(V.mad(E, -D.d / 2 + 0.01, n), V.mad(E, D.d / 2 - 0.01, n), gr); if (f.da > 0 && !f.fineda && q.s.dentro(V.mad(V.mad(f.c, f.da, f.a), -0.05, f.a))) { E = V.mad(f.c, f.da, f.a); riga(V.mad(E, -D.d / 2 + 0.01, n), V.mad(E, D.d / 2 - 0.01, n), gr); }
  });
 });
 gr.forEach(function (l) { R.linee.push({ a: l.a, b: l.b, tipo: 'v' }); }); R.fini = st; R.tutti = tutti; return R;
}
/* righe di tratteggio di un pezzo solo, com'è montato nel gruppo, con l'angolo e il passo dati. Di un pezzo che resta intero: tutto = false solo dove lo apre
 * la sezione parziale, tutto = true come se si tagliasse (l'errore da riconoscere) */
function righe(I, id, tr, tutto) { var o = { solo: [id, id], tr: {}, interi: {} }; o.tr[id] = tr; if (tutto) o.interi[id] = false; return sezione(I, o).tratteggi; }
/* parti da tratteggiare o da lasciare bianche: i pezzi e, per quelli interi aperti da una sezione parziale, anche la parte aperta (id + '*') */
function parti(I) { var o = []; I.pezzi.forEach(function (p) { o.push(p.id); if (I.aperti && I.aperti[p.id]) o.push(p.id + '*'); }); return o; }
/* coppie di parti tagliate che si toccano sul piano della sezione: [[a, b], ...] */
function tocchi(I) {
 if (I._to) return I._to; var pz = [], C = {}, B = box(I), pr = [], x, z; I.pezzi.forEach(function (p) { solidi(I, p).forEach(function (s) { if (s.box[1][1] > 1e-6) pz.push({ p: p, s: s, w: p.intero ? (I.aperti && I.aperti[p.id] ? finestre(s, I.aperti[p.id]) : []) : null }); }); });
 function chi1(x, z) { for (var k = 0; k < pz.length; k++) { var q = pz[k], A = q.s.box; if (x > A[0][0] && x < A[1][0] && z > A[0][2] && z < A[1][2] && q.s.dentro([x, 1e-4, z])) return !q.w ? q.p.id : q.w.some(function (r) { return x > r[0] && x < r[2] && z > r[1] && z < r[3]; }) ? q.p.id + '*' : null; } return null; }
 for (z = B[1] + 0.27; z < B[3]; z += 0.5) { var ri = [], sin = null; for (x = B[0] + 0.27; x < B[2]; x += 0.5) { var c = chi1(x, z), s = pr[ri.length]; [sin, s].forEach(function (w) { if (c && w && w !== c) { var n = [c, w].sort().join('|'); C[n] = (C[n] || 0) + 1; } }); ri.push(c); sin = c; } pr = ri; }
 return I._to = Object.keys(C).filter(function (n) { return C[n] >= 6; }).map(function (n) { return n.split('|'); });
}
/* quale pezzo si vede nel punto (x, z) della sezione */
function chi(R, x, z) {
 var d = Infinity, c = null; R.tutti.forEach(function (q) { var B = q.s.box; if (x < B[0][0] || x > B[1][0] || z < B[0][2] || z > B[1][2]) return; var y0 = q.intero && !(q.finestre || []).some(function (w) { return x > w[0] && x < w[2] && z > w[1] && z < w[3]; }) ? B[0][1] - 1 : 1e-4; if (!q.sup) q.sup = S.superfici(q.s); var I = S.intervalli(q.s, q.sup, [x, 0, z], Y, y0, B[1][1] + 1); if (I.length && I[0][0] < d - 1e-6) { d = I[0][0]; c = q.p.id; } }); return c;
}
/* pezzo com'è dietro il piano di taglio y = 0, per il 3D: tagliato a metà se la sezione lo taglia, intero (con la finestra della sezione parziale, se c'è)
 * se resta intero; null = copia che sta tutta nella metà tolta. Le facce tagliate hanno taglio: true. v = variante sbagliata, vuoto come in solidi */
function meta(I, p, v, vuoto) {
 var k = 'meta/' + I.id + '/' + p.id + '/' + (v || '') + (vuoto ? '!' : ''), AP = I.aperti && I.aperti[p.id]; if (memo[k]) return memo[k];
 return memo[k] = solidi(I, p, v, vuoto).map(function (s) {
  if (s.box[1][1] <= 1e-6) return null; if (!p.intero) return S.taglia(s, 'A', { tratti: [[null, null, 0]] }); if (!AP) return s;
  return m.apply(null, [s].concat(finestre(s, AP).map(function (w) { var c = b(w[0], -100, w[1], w[2] - w[0], 100, w[3] - w[1]); c.sup.forEach(function (F) { if (Math.abs(F.n[1]) > 0.5 && Math.abs(F.d) < 1e-9) F.taglio = true; }); return c; })));
 });
}
/* quale pezzo si vede in ogni punto della sezione: il gruppo tagliato a metà, guardato di fronte e dipinto con la memoria delle profondità (k punti per mm; err = varianti sbagliate).
 * Dà lo stesso risultato di chi, ma tutto insieme e in pochi millisecondi. solo = pezzi già montati */
function mappa(I, solo, k, err) {
 k = k || 4; var B = box(I), w = Math.round((B[2] - B[0]) * k) + 4, a = Math.round((B[3] - B[1]) * k) + 4, L = [], id = [], Q;
 I.pezzi.forEach(function (p) { if (!solo || solo.indexOf(p.id) >= 0) meta(I, p, err && err[p.id]).forEach(function (s) { if (s) { L.push({ solido: s }); id.push(p.id); } }); });
 Q = G3.dipingi(G3.quadro(w, a), G3.corpi(L), { l: Y, r: X, u: Z, k: k, c: [(B[0] + B[2]) / 2, 0, (B[1] + B[3]) / 2], luce: Z, controluce: Z });
 return { m: G3.mappa(Q).m, w: w, h: a, k: k, x0: (B[0] + B[2] - w / k) / 2, z1: (B[1] + B[3] + a / k) / 2, id: id };
}
function nella(M1, x, z) { var i = Math.floor((x - M1.x0) * M1.k), j = Math.floor((M1.z1 - z) * M1.k), c = i < 0 || j < 0 || i >= M1.w || j >= M1.h ? 0 : M1.m[j * M1.w + i]; return c ? M1.id[c - 1] : null; }
/* zone visibili dei pezzi come tracciati SVG (y verso il basso): { id: 'M…' }, a strisce orizzontali unite in rettangoli quando il bordo è dritto */
function zone(M1) {
 var o = {}, aperte = {}, j, i, k = M1.k; function n(x) { return Math.round(x * 100) / 100; }
 function chiudi(q, t) { var a = q.split('|'), x0 = M1.x0 + a[1] / k, x1 = M1.x0 + a[2] / k, y0 = -M1.z1 + aperte[q] / k; o[a[0]] = (o[a[0]] || '') + 'M' + n(x0) + ' ' + n(y0) + 'H' + n(x1) + 'V' + n(-M1.z1 + t / k) + 'H' + n(x0) + 'z'; }
 for (j = 0; j <= M1.h; j++) {
  var ora = {}, ini = 0, c = null; if (j < M1.h) for (i = 0; i <= M1.w; i++) { var d = i < M1.w && M1.m[j * M1.w + i] ? M1.id[M1.m[j * M1.w + i] - 1] : null; if (d !== c) { if (c) ora[c + '|' + ini + '|' + i] = 1; ini = i; c = d; } }
  Object.keys(aperte).forEach(function (q) { if (!ora[q]) { chiudi(q, j); delete aperte[q]; } }); Object.keys(ora).forEach(function (q) { if (aperte[q] === undefined) aperte[q] = j; });
 }
 return o;
}
/* punti dei numeri di posizione: per ogni pezzo il punto più interno alla sua zona visibile */
function numeri(I, R) {
 var B = box(I), ps = 1, n = Math.ceil((B[2] - B[0]) / ps), k = Math.ceil((B[3] - B[1]) / ps), G = [], out = [], i, j;
 for (j = 0; j < k; j++) for (i = 0; i < n; i++) { var gx = B[0] + (i + 0.5) * ps, gz = B[1] + (j + 0.5) * ps, gc = chi(R, gx, gz); if (gc && !pezzo(I, gc).intero && !R.tutti.some(function (q) { return q.p.id === gc && q.s.dentro([gx, 1e-3, gz]); })) gc = null; G.push(gc); }
 I.pezzi.forEach(function (p, q) { var best = null, dm = -1; for (j = 0; j < k; j++) for (i = 0; i < n; i++) { if (G[j * n + i] !== p.id) continue; var d = 0; fuori: for (d = 1; d < 12; d++) for (var a = 0; a < 8; a++) { var x = i + Math.round(d * Math.cos(a * Math.PI / 4)), y = j + Math.round(d * Math.sin(a * Math.PI / 4)); if (x < 0 || y < 0 || x >= n || y >= k || G[y * n + x] !== p.id) break fuori; } var alto = Math.abs(j - k / 2) / k + 0.3 * Math.abs(i - n / 2) / n, val = d + 2.2 * alto; if (val > dm) { dm = val; best = [B[0] + (i + 0.5) * ps, B[1] + (j + 0.5) * ps]; } } out.push({ n: q + 1, id: p.id, p: best }); });
 var c = (B[1] + B[3]) / 2, F = [out.filter(function (o) { return o.p[1] >= c; }), out.filter(function (o) { return o.p[1] < c; })]; // file sopra e sotto, da sinistra a destra: i richiami non si incrociano
 if (F[0].length > F[1].length + 3) { F[0].sort(function (a, w) { return a.p[1] - w.p[1]; }); while (F[0].length > F[1].length + 1) F[1].push(F[0].shift()); }
 F.forEach(function (f, s) { f.sort(function (a, w) { return a.p[0] - w.p[0]; }); var L = B[2] - B[0], g0 = Math.max(13, 0); f.forEach(function (o) { o.c = [o.p[0] + (o.p[0] < (B[0] + B[2]) / 2 ? -7 : 7), s ? B[1] - 14 : B[3] + 14]; }); for (var t = 0; t < 60; t++) for (i = 0; i + 1 < f.length; i++) { var e = g0 - (f[i + 1].c[0] - f[i].c[0]); if (e > 0) { f[i].c[0] -= e / 2; f[i + 1].c[0] += e / 2; } } });
 return out;
}

/* ================= montaggio: chi impedisce a chi di entrare ================= */
function punti(s, ps) { var P = [], B = s.box, x, y, z; for (x = B[0][0] + 0.21; x < B[1][0]; x += ps) for (y = B[0][1] + 0.23; y < B[1][1]; y += ps) for (z = B[0][2] + 0.19; z < B[1][2]; z += ps) if (s.dentro([x, y, z])) P.push([x, y, z]); return P; }
/* B[i][j] = true se il pezzo i, scendendo dalla sua posizione nell'esploso, urta il pezzo j già montato; T[i][j] = si toccano.
 * calcola impiega fino a un secondo per gruppo: qui c'è il risultato, una riga per pezzo nell'ordine dell'elenco; il test lo ricalcola e lo confronta */
var TAB = {
 puleggia: ['-0000 0-100 00-11 000-1 0000-', '-1101 1-100 11-10 001-1 1001-'], piastrina: ['-0000 0-100 00-10 000-1 0000-', '-1101 1-100 11-10 001-1 1001-'],
 cilindro: ['-000000 0-10000 00-0100 000-000 0000-00 00000-0 000001-', '-101011 1-10000 01-0100 100-100 0011-00 10000-1 100001-'], supporto: ['-000 0-10 00-1 000-', '-111 1-10 11-1 101-'],
 rullo: ['-0000 0-011 00-01 000-1 0000-', '-1000 1-110 01-11 011-1 0011-'], ruota: ['-00010 1-0110 00-000 100-11 0000-1 00000-', '-00111 0-1110 01-100 111-10 1101-1 10001-']
};
function blocchi(I) {
 if (I._bl) return I._bl; function leggi(t) { var o = {}; t.split(' ').forEach(function (r, i) { o[I.pezzi[i].id] = {}; I.pezzi.forEach(function (q, j) { if (i !== j) o[I.pezzi[i].id][q.id] = r.charAt(j) === '1'; }); }); return o; }
 return I._bl = { B: leggi(TAB[I.id][0]), T: leggi(TAB[I.id][1]) };
}
function calcola(I) {
 var N = I.pezzi, B = {}, T = {}, ps = 2.1;
 var PT = N.map(function (p) { return solidi(I, p).map(function (s) { var d = Math.min(s.box[1][0] - s.box[0][0], s.box[1][1] - s.box[0][1], s.box[1][2] - s.box[0][2]); return punti(s, d < 8 ? 1.1 : ps); }); });
 N.forEach(function (p, i) { B[p.id] = {}; T[p.id] = {}; N.forEach(function (q, j) {
  if (i === j) return; var urta = false, SO = solidi(I, q), L = V.len(p.via), n = Math.ceil(L / 0.9), k, a, c;
  if (!p.elastico) for (c = 0; c < PT[i].length && !urta; c++) for (k = 0; k <= n && !urta; k++) { var d = via(p, c, k / Math.max(1, n)); for (var w = 0; w < SO.length && !urta; w++) { var X = SO[w].box; if (N[i].copie.length && solidi(I, p)[c].box[1].some(function (x, t) { return x + d[t] <= X[0][t]; }) || solidi(I, p)[c].box[0].some(function (x, t) { return x + d[t] >= X[1][t]; })) continue; for (a = 0; a < PT[i][c].length; a++) { var P = PT[i][c][a], px = P[0] + d[0], py = P[1] + d[1], pz = P[2] + d[2]; if (px > X[0][0] && px < X[1][0] && py > X[0][1] && py < X[1][1] && pz > X[0][2] && pz < X[1][2] && SO[w].dentro([px, py, pz])) { urta = true; break; } } } }
  B[p.id][q.id] = urta || (p.mai || []).indexOf(q.id) >= 0; T[p.id][q.id] = N.length > 0 && tocca(solidi(I, p), SO);
 }); });
 return { B: B, T: T };
}
/* due pezzi si toccano: uscendo da uno si entra subito nell'altro (un foro con gioco non conta) */
function tocca(A, C) { return A.some(function (s) { var sup = S.superfici(s); return C.some(function (r) { if ([0, 1, 2].some(function (i) { return s.box[0][i] > r.box[1][i] + 0.3 || s.box[1][i] < r.box[0][i] - 0.3; })) return false; var B = s.box, x, y, z, e = 0.35; for (x = B[0][0] + 0.2; x < B[1][0]; x += 1.7) for (y = B[0][1] + 0.2; y < B[1][1]; y += 1.7) for (z = B[0][2] + 0.2; z < B[1][2]; z += 1.7) { if (!s.dentro([x, y, z])) continue; for (var k = 0; k < 6; k++) { var P = [x, y, z], g2 = k >> 1; for (var t = e; t < 2.1; t += e) { P[g2] = [x, y, z][g2] + (k % 2 ? t : -t); if (!s.dentro(P)) { var a = t - e, c = t, v = [x, y, z][g2]; for (var i = 0; i < 12; i++) { var q = (a + c) / 2; P[g2] = v + (k % 2 ? q : -q); if (s.dentro(P)) a = q; else c = q; } P[g2] = v + (k % 2 ? c + 0.03 : -c - 0.03); if (r.dentro(P)) return true; break; } } } } return false; }); }); }
function basso(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
/* mossa: { ok, perche } con M = elenco dei montati */
function mossa(I, mont, id) {
 var K = blocchi(I), p = pezzo(I, id), i, no = mont.filter(function (j) { return K.B[id][j]; });
 if (no.length) return { ok: false, tipo: 'bloccato', chi: no[0], perche: 'Non passa: un pezzo già montato gli chiude la strada (' + basso(pezzo(I, no[0]).nome) + ').' };
 if (p.dopo && mont.indexOf(p.dopo) < 0) return { ok: false, tipo: 'sospeso', chi: p.dopo, perche: 'Non ha ancora dove avvitarsi (' + basso(pezzo(I, p.dopo).nome) + ').' };
 if (!mont.some(function (j) { return K.T[id][j] || K.T[j][id]; })) return { ok: false, tipo: 'sospeso', perche: 'Resterebbe sospeso: non appoggia ancora su nessun pezzo montato.' };
 var dopo = I.pezzi.filter(function (q) { return q.id !== id && mont.indexOf(q.id) < 0 && K.B[q.id][id]; });
 if (dopo.length) return { ok: false, tipo: 'blocca', chi: dopo[0].id, perche: 'Troppo presto: lascerebbe chiuso fuori un pezzo che manca ancora (' + basso(dopo[0].nome) + ').' };
 return { ok: true };
}
/* un ordine di montaggio che funziona: a ogni passo un pezzo che si può montare (il primo dell'elenco, o uno a caso con rnd) */
function ordine(I, rnd) { var o = [I.base]; while (o.length < I.pezzi.length) { var L = I.pezzi.filter(function (p) { return o.indexOf(p.id) < 0 && mossa(I, o, p.id).ok; }); if (!L.length) return null; o.push(L[rnd ? Math.floor(rnd() * L.length) : 0].id); } return o; }
/* ================= errori da trovare nel disegno del complessivo ================= */
/* ogni caso: [tipo, opzioni per sezione(), spiegazione, dove: rettangoli [x0, z0, x1, z1] del punto sbagliato, quando non si ricavano dal caso (vedi luogo)] */
var FRASI = {
 intero: 'È tratteggiato un pezzo che va lasciato intero', uguale: 'Due pezzi a contatto hanno lo stesso tratteggio', filetto: 'Manca la linea fine di un filetto',
 fondo: 'Il foro filettato finisce insieme alla vite', stretto: 'Il foro passante è largo quanto la vite', gioco: 'La linguetta tocca il fondo della cava del mozzo',
 corta: 'La sede dell\'albero è più lunga del mozzo', manca: 'Manca il pezzo che blocca lungo l\'asse', nessuno: 'Nessun errore'
};
var CASI = {
 puleggia: [['intero', { interi: { dado: false } }, 'Il dado è un elemento unificato: si disegna intero.'], ['intero', { interi: { linguetta: false } }, 'La linguetta tagliata per il lungo resta bianca.'], ['gioco', { err: { puleggia: 'gioco' } }, 'La linguetta lavora sui fianchi: tra il suo dorso e il fondo della cava del mozzo ci vuole gioco.', [[0, 11, 40, 17]]], ['corta', { err: { albero: 'corta', rosetta: 'corta', dado: 'corta' } }, 'La rosetta si ferma sullo spallamento del filetto e non preme sul mozzo: la puleggia può scorrere. La sede va fatta un po\' più corta del mozzo.', [[37, 6, 46, 24], [37, -24, 46, -6]]], ['filetto', { senzaFil: { albero: true } }, 'Sull\'estremità dell\'albero mancano le due linee fini del nocciolo.']],
 piastrina: [['intero', { interi: { vite: false } }, 'La vite si disegna intera.'], ['uguale', { tr: { puleggia: { ang: 45, passo: 3 }, piastrina: { ang: 45, passo: 3 } } }, 'Mozzo e piastrina si toccano: serve un altro verso o un altro passo.'], ['fondo', { err: { albero: 'fondo' } }, 'Il foro deve proseguire oltre la vite, prima con filetto utile e poi liscio: così la vite stringe davvero.'], ['stretto', { err: { piastrina: 'stretto' } }, 'La vite passa nella piastrina con gioco: per M5 il foro è 5,5 mm.'], ['corta', { err: { albero: 'corta', piastrina: 'corta', vite: 'corta' } }, 'La piastrina appoggia in testa all\'albero e non sul mozzo, che resta libero di scorrere.', [[37, 12, 47, 29], [37, -29, 47, -12]]], ['filetto', { senzaFil: { vite: true } }, 'Sulla vite mancano le linee fini del nocciolo.']],
 cilindro: [['intero', { interi: { prigioniero: false } }, 'Le viti prigioniere si disegnano intere.'], ['uguale', { tr: { cilindro: { ang: 45, passo: 3 } } }, 'Il cilindro tocca piastra e coperchio: il suo tratteggio deve essere diverso.'], ['fondo', { err: { piastra: 'fondo' } }, 'Il foro nella piastra deve continuare oltre l\'estremità del prigioniero.'], ['stretto', { err: { coperchio: 'stretto' } }, 'Il prigioniero passa nel coperchio con gioco: per M6 il foro è 6,6 mm.'], ['filetto', { senzaFil: { prigioniero: true } }, 'Sui prigionieri mancano le linee fini del nocciolo e la riga di fine filettatura.']],
 supporto: [['intero', { interi: { vite: false } }, 'Le viti si disegnano intere.'], ['uguale', { tr: { bronzina: { ang: 45, passo: 3 } } }, 'Bronzina e base si toccano: serve un altro verso o un altro passo.'], ['fondo', { err: { base: 'fondo' } }, 'Il foro nella base deve continuare oltre l\'estremità della vite.'], ['stretto', { err: { coperchio: 'stretto' } }, 'La vite passa nel coperchio con gioco: per M10 il foro è 11 mm.'], ['filetto', { senzaFil: { vite: true } }, 'Sulle viti mancano le linee fini del nocciolo.']],
 rullo: [['intero', { interi: { asse: false } }, 'L\'asse è pieno: si lascia bianco e si apre solo attorno alle spine.'], ['uguale', { tr: { boccola: { ang: 45, passo: 3 } } }, 'La boccola tocca rullo e supporto: serve un tratteggio diverso.'], ['manca', { via: 'spina' }, 'Senza le spine niente tiene fermo l\'asse: i fori ci sono, le spine no.']],
 ruota: [['intero', { interi: { perno: false } }, 'Il perno pieno si disegna intero.'], ['uguale', { tr: { bronzina: { ang: 135, passo: 3 } } }, 'Bronzina e ruota si toccano: serve un tratteggio diverso.'], ['manca', { via: 'anello' }, 'Senza l\'anello elastico nella gola il perno può sfilarsi.']]
};
/* dove sta l'errore: { ids: pezzi (tutta la loro zona), box: [[x0, z0, x1, z1]] } */
function luogo(I, c) {
 var k = c[0], o = c[1], id = Object.keys(o.interi || o.tr || o.senzaFil || o.err || {})[0], R = { ids: [], box: (c[3] || []).slice() }, p = id && pezzo(I, id); if (c[3]) return R;
 function lungo(c0, a, da, al, r) { var A = V.mad(c0, da, a), E = V.mad(c0, al, a), w = Math.abs(a[0]) > 0.5 ? [0, r] : [r, 0]; R.box.push([Math.min(A[0], E[0]) - w[0], Math.min(A[2], E[2]) - w[1], Math.max(A[0], E[0]) + w[0], Math.max(A[2], E[2]) + w[1]]); }
 if (k === 'intero') R.ids = [id]; else if (k === 'manca') R.ids = [o.via];
 else if (k === 'uguale') { var T = Object.assign({}, tratteggi(I), o.tr), C = contatti(I); Object.keys(T).forEach(function (a) { if (Object.keys(T).some(function (q) { return q !== a && (C[a][q] || C[q][a]) && T[a].ang === T[q].ang && T[a].passo === T[q].passo; })) { if (!pezzo(I, a).intero) R.ids.push(a); else solidi(I, pezzo(I, a)).forEach(function (s) { finestre(s, I.aperti[a]).forEach(function (w) { R.box.push([Math.max(w[0], s.box[0][0]), Math.max(w[1], s.box[0][2]), Math.min(w[2], s.box[1][0]), Math.min(w[3], s.box[1][2])]); }); }); } }); }
 else if (k === 'filetto') p.copie.forEach(function (q) { p.fil(q).forEach(function (f) { if (Math.abs(f.c[1]) < 0.1) lungo(f.c, f.a, f.da, f.al, f.d / 2 + 1); }); });
 else if (k === 'fondo') p.copie.forEach(function (q) { var G0 = p.fil(q); p.fil(q, 'fondo').forEach(function (f, i) { if (Math.abs(f.c[1]) < 0.1 && f.al !== G0[i].al) lungo(f.c, f.a, f.al - 3, f.al + f.d + 2, f.d / 2 + 2); }); });
 else if (k === 'stretto') { var B = solidi(I, p)[0].box; I.pezzi.forEach(function (v) { if (v.fil && v.intero && v.id !== I.base) v.copie.forEach(function (q) { v.fil(q).forEach(function (f) { if (f.int || Math.abs(f.c[1]) > 0.1) return; var i = Math.abs(f.a[0]) > 0.5 ? 0 : 2, w = f.c[2 - i], r = f.d / 2 + 2.5; if (w < B[0][2 - i] || w > B[1][2 - i]) return; var b1 = i ? [w - r, B[0][2], w + r, B[1][2]] : [B[0][0], w - r, B[1][0], w + r]; if (!R.box.some(function (x) { return x.join() === b1.join(); })) R.box.push(b1); }); }); }); }
 return R;
}
/* il punto (x, z) sta nel luogo dell'errore? m = tolleranza in mm; M1 = mappa del disegno giusto */
function nelLuogo(R, M1, x, z, m) { for (var i = 0; i < 13; i++) { var a = i * Math.PI / 6, q = i ? [x + m * Math.cos(a), z + m * Math.sin(a)] : [x, z]; if (R.ids.indexOf(nella(M1, q[0], q[1])) >= 0) return true; } return R.box.some(function (b) { return x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m; }); }
function conErrore(I, c) { var o = Object.assign({}, c ? c[1] : {}); if (o.via) o.solo = I.pezzi.filter(function (p) { return p.id !== o.via; }).map(function (p) { return p.id; }); return sezione(I, o); }

/* ================= particolari: il disegno giusto e tre sbagliati ================= */
var PARTI = [
 ['puleggia', 'puleggia', [['senzacava', 'Manca la cava: la linguetta non avrebbe posto nel mozzo.'], ['cieca', 'La cava è chiusa alle due estremità: il mozzo non potrebbe infilarsi sulla linguetta. Nel mozzo la cava è passante.'], ['foro16', 'Il foro è da 16 mm, come il filetto: la sede dell\'albero è da 22 mm.']], 'Foro da 22 mm e cava passante, più alta della linguetta.'],
 ['piastrina', 'albero', [['cavasola', 'Mancano i fori filettati per le viti della piastrina.'], ['lisci', 'I fori sono lisci: le viti mordenti si avvitano nell\'albero, quindi servono fori filettati.'], ['fondo', 'Il filetto arriva al fondo del foro: non c\'è lo spazio per l\'uscita del maschio.']], 'Cava per la linguetta e fori filettati ciechi, con il tratto liscio in fondo.'],
 ['cilindro', 'piastra', [['senzasede', 'Manca la sede che centra il cilindro.'], ['lisci', 'Fori lisci e passanti: i prigionieri si avvitano nella piastra, quindi il foro è filettato.'], ['senzafori', 'Mancano i due fori per i prigionieri.']], 'Sede per il cilindro e fori filettati ciechi.'],
 ['cilindro', 'coperchio', [['filettati', 'I fori sono filettati: qui il prigioniero passa con gioco, lo stringe il dado.'], ['piatto', 'Manca il risalto che entra nel cilindro e centra il coperchio.'], ['senzafori', 'Mancano i fori per i prigionieri.']], 'Fori passanti lisci e risalto di centraggio.'],
 ['supporto', 'base', [['lisci', 'Fori lisci e passanti: non c\'è un dado, quindi la vite deve avvitarsi nella base.'], ['fondo', 'Il filetto arriva al fondo del foro: serve un tratto liscio in più.'], ['senzafori', 'Mancano i fori per le viti.']], 'Fori filettati ciechi, più profondi della vite.'],
 ['supporto', 'coperchio', [['filettati', 'I fori sono filettati: la vite deve passare libera nel coperchio, altrimenti non lo stringe contro la base.'], ['piatto', 'Manca il risalto che entra nella base e centra il coperchio.'], ['senzafori', 'Mancano i fori per le viti.']], 'Fori passanti lisci e risalto di centraggio.'],
 ['ruota', 'perno', [['senzagola', 'Manca la gola per l\'anello elastico.'], ['senzatesta', 'Manca la testa: da quel lato niente ferma il perno.'], ['corto', 'È corto e senza gola: l\'anello elastico non avrebbe dove stare.']], 'Testa da un lato e gola per l\'anello dall\'altro.']
];
/* altri particolari per il laboratorio. Stanno a parte perché il simulatore (b12) pesca da PARTI con il seme: allungare quell'elenco cambierebbe le prove in corso */
var PARTI2 = [
 ['puleggia', 'albero', [['senzacava', 'Manca la cava: la linguetta non avrebbe posto nell\'albero.'], ['liscio', 'Manca il filetto: il dado non avrebbe dove avvitarsi.'], ['senzaspalla', 'Manca lo spallamento: la puleggia non avrebbe contro che cosa appoggiare.']], 'Spallamento per il mozzo, cava per la linguetta e filetto M16 per il dado.'],
 ['piastrina', 'piastrina', [['filettati', 'I fori sono filettati: qui le viti passano con gioco e si avvitano nell\'albero.'], ['unforo', 'Il foro è al centro: le viti stanno attorno all\'asse, non sull\'asse.'], ['piccola', 'È da 28 mm, più piccola dell\'albero, che è da 30 mm: non arriva sul mozzo e non lo ferma.']], 'Fori passanti lisci attorno all\'asse e diametro più grande di quello dell\'albero, così preme sul mozzo.'],
 ['cilindro', 'montante', [['liscio', 'Manca il filetto: il montante si avvita nella piastra.'], ['filettocorto', 'Il filetto è lungo solo quanto la parte che entra nella piastra: il dado non avrebbe dove avvitarsi.'], ['senzaforo', 'Manca il foro in alto, che nella sezione del gruppo si vede.']], 'Filetto che esce dalla piastra, così ci sta anche il dado, e foro in alto.'],
 ['rullo', 'asse', [['senzafori', 'Mancano i fori per le spine: niente fermerebbe l\'asse.'], ['unsolo', 'C\'è un foro solo: le spine sono due, una per supporto.'], ['larghi', 'I fori sono da 10 mm: le spine sono da 5 mm e resterebbero lente.']], 'Un foro da 5 mm, da parte a parte, per ognuna delle due spine.'],
 ['rullo', 'supporto', [['senzafori', 'Manca il foro per la spina: niente fermerebbe l\'asse.'], ['soprasolo', 'Il foro della spina c\'è solo sopra: la spina attraversa tutto il mozzo del supporto.'], ['foro28', 'Il foro è da 28 mm, come quello del rullo: qui entra l\'asse, che è da 20 mm.']], 'Foro da 20 mm per l\'asse e foro da 5 mm per la spina, da parte a parte.'],
 ['ruota', 'forcella', [['unforo', 'Il foro c\'è in un braccio solo: il perno li attraversa tutti e due.'], ['stretta', 'Tra i bracci ci sono 40 mm, quanto il mozzo: le due rosette non ci starebbero.'], ['fori26', 'I fori sono da 26 mm, come la bronzina fuori: nei bracci passa il perno, che è da 18 mm.']], 'Due fori da 18 mm in linea per il perno; tra i bracci lo spazio per il mozzo e le due rosette.'],
 ['ruota', 'ruota', [['foro18', 'Il foro è da 18 mm, come il perno: qui entra la bronzina, che fuori è da 26 mm.'], ['largo', 'Il mozzo è lungo 48 mm, quanto lo spazio tra i bracci: le due rosette non ci starebbero.'], ['cieco', 'Il foro è cieco: il perno attraversa tutta la ruota.']], 'Foro passante da 26 mm per la bronzina e mozzo lungo 40 mm.']
];
/* disegno del pezzo da solo (di quelli uguali, l'ultimo); v = variante sbagliata */
function particolare(I, id, v) { var o = { solo: [id], copia: pezzo(I, id).copie.length - 1 }; if (v) { o.err = {}; o.err[id] = v; } return sezione(I, o); }
/* zone del piano di taglio in cui due pezzi diversi occupano lo stesso posto, montando le varianti err = { id: nome }: tracciato SVG, '' se non succede */
function scontri(I, err) {
 var L = [], T = '', k = 5; I.pezzi.forEach(function (p) { solidi(I, p, err && err[p.id]).forEach(function (s) { if (s.box[0][1] < 1e-4 && s.box[1][1] > 1e-4) L.push([p.id, s]); }); });
 L.forEach(function (a, i) { L.slice(i + 1).forEach(function (c) {
  if (a[0] === c[0]) return; var A = a[1].box, C = c[1].box, x0 = Math.max(A[0][0], C[0][0]), x1 = Math.min(A[1][0], C[1][0]), z0 = Math.max(A[0][2], C[0][2]), z1 = Math.min(A[1][2], C[1][2]); if (x1 - x0 < 0.1 || z1 - z0 < 0.1) return;
  var w = Math.ceil((x1 - x0) * k), h = Math.ceil((z1 - z0) * k), M1 = { m: new Uint8Array(w * h), w: w, h: h, k: k, x0: x0, z1: z1, id: ['x'] }, i1, j; for (j = 0; j < h; j++) for (i1 = 0; i1 < w; i1++) { var P = [x0 + (i1 + 0.5) / k, 1e-4, z1 - (j + 0.5) / k]; if (a[1].dentro(P) && c[1].dentro(P)) M1.m[j * w + i1] = 1; }
  T += zone(M1).x || '';
 }); }); return T;
}

g.DisInsiemi = { M: M, elenco: INS, trova: trova, pezzo: pezzo, solidi: solidi, via: via, trasla: trasla, tratteggi: tratteggi, contatti: contatti, tocchi: tocchi, parti: parti, finestre: finestre, righe: righe, box: box, sezione: sezione, chi: chi, meta: meta, mappa: mappa, nella: nella, zone: zone, numeri: numeri, blocchi: blocchi, calcola: calcola, mossa: mossa, ordine: ordine, FRASI: FRASI, CASI: CASI, conErrore: conErrore, luogo: luogo, nelLuogo: nelLuogo, PARTI: PARTI, PARTI2: PARTI2, particolare: particolare, scontri: scontri, tonda: tonda, foroFil: foroFil, viteTE: viteTE, viteCI: viteCI, dado: dado, rosetta: rosetta, filInt: filInt, filExt: filExt };
if (typeof module !== 'undefined') module.exports = g.DisInsiemi;
})(typeof window !== 'undefined' ? window : globalThis);
