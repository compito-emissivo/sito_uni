/* Teoria del Blocco 12 di Materiali strutturali · capitoli 12 e 13 del libro: ceramici, vetri, cementi e compositi (p. 280–320). Testo e disegni scritti per questo sito. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGMAT) return;
var T = g.TEORIA, P = g.PAGMAT, C = T.C, s = T.scritta, L = T.linea, F = T.freccia, B = T.palla, R = T.riq, f = P.F, m = P.m;
function mez(x, y, t, o) { return s(x, y, t, Object.assign({ a: 'middle' }, o)); }
function via(d, c, w, fill, op) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + c + '" stroke-width="' + (w || 2) + '"' + (fill ? ' fill-opacity="' + (op || 0.2) + '"' : '') + ' stroke-linejoin="round" stroke-linecap="round"/>'; }
function box(x, y, w, h, c, op, tr) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '" fill-opacity="' + (op === undefined ? 0.2 : op) + '" stroke="' + c + '" stroke-width="2"' + (tr ? ' stroke-dasharray="5 4"' : '') + '/>'; }
function ion(x, y, r, c, t) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="2"/>' + mez(x, y + 6, t, { b: 1 }); }

/* scorrimento di un piano: nel sale le cariche uguali finiscono di fronte */
function figScorri() {
 function k(x0, sh, tt, c) { var h = mez(x0 + 72, 20, tt, { c: c, b: 1 }), i; for (i = 0; i < 4; i++) { h += ion(x0 + 18 + i * 32 + sh, 60, 15, i % 2 ? C.p : C.d, i % 2 ? '+' : '−'); h += ion(x0 + 18 + i * 32, 94, 15, i % 2 ? C.d : C.p, i % 2 ? '−' : '+'); } return h; }
 return T.svg(334, 150, 'Se una fila di ioni scorre di un posto, le cariche uguali si trovano una sopra l’altra e si respingono.', k(0, 0, 'fermo', C.ok) + k(170, 32, 'scorso di un posto', C.d) + mez(72, 138, 'si attirano') + mez(256, 138, 'si respingono'));
}
function figCrit() {
 function k(x0, r, tt, c) { var h = mez(x0 + 52, 18, tt, { c: c, b: 1 }), d = r > 11 ? 26 + (r - 10.8) * 0.75 : 26; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { h += '<circle cx="' + (x0 + 52 + q[0] * d) + '" cy="' + (82 + q[1] * d) + '" r="26" fill="' + C.p + '" fill-opacity="0.18" stroke="' + C.p + '" stroke-width="2"/>'; }); return h + '<circle cx="' + (x0 + 52) + '" cy="82" r="' + r + '" fill="' + C.s + '"/>'; }
 return T.svg(334, 178, 'Catione troppo piccolo, giusto e più grande fra quattro anioni.', k(2, 6, 'balla', C.d) + k(112, 10.8, 'giusto', C.ok) + k(222, 16, 'va bene', C.ok) + mez(54, 166, 'non tocca') + mez(164, 166, '0,414') + mez(274, 166, 'più di 0,414'));
}
function figTetra() {
 var O = [[80, 30], [26, 126], [134, 126], [92, 98]], S = [82, 88], h = '';
 [[0, 1], [0, 2], [1, 2], [0, 3], [1, 3], [2, 3]].forEach(function (q) { h += L(O[q[0]][0], O[q[0]][1], O[q[1]][0], O[q[1]][1], C.mu, 1); });
 O.forEach(function (o) { h += L(S[0], S[1], o[0], o[1], C.p, 0, 2.5); }); O.forEach(function (o) { h += B(o[0], o[1], 11, C.d); }); h += B(S[0], S[1], 8, C.s);
 var a = T.svg(160, 178, 'Tetraedro silicato: un silicio e quattro ossigeni.', h + mez(80, 170, 'SiO₄⁴⁻'));
 var z = '', i; for (i = 0; i < 3; i++) { var x = 12 + i * 46; z += via('M' + x + ' 104 l46 0 l-23 -42 z', C.p, 2, C.p) + B(x + 23, 90, 5, C.s); } for (i = 0; i < 4; i++) z += B(12 + i * 46, 104, 8, C.d); for (i = 0; i < 3; i++) z += B(35 + i * 46, 62, 8, C.d);
 return [a, T.svg(160, 178, 'Tetraedri uniti per i vertici in una catena.', z + mez(80, 146, 'ossigeni in comune') + mez(80, 170, 'una catena'))];
}
function figSint() {
 function k(x0, r, d, coll, tt) { var h = '', i, j; for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) h += '<circle cx="' + (x0 + 50 + (i - 0.5) * d) + '" cy="' + (76 + (j - 0.5) * d) + '" r="' + r + '" fill="' + C.p + '" fill-opacity="0.35" stroke="none"/>'; if (coll) [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (q) { h += B(x0 + 50 + q[0] * d / 2, 76 + q[1] * d / 2, coll, C.s); }); return h + mez(x0 + 50, 148, tt); }
 return T.svg(334, 178, 'Granelli che si toccano, poi colli fra i granelli, poi pori piccoli e chiusi.', k(6, 21, 43, 0, 'granelli') + k(117, 21, 40, 7, 'nascono i colli') + k(228, 23, 37, 13, 'pori piccoli') + F(20, 164, 312, 164));
}
function figFless() {
 return T.svg(334, 176, 'Flessione a quattro punti: sopra compressione, sotto trazione.', box(40, 74, 254, 34, C.p) + [100, 234].map(function (x) { return F(x, 26, x, 70, C.s); }).join('') + [56, 278].map(function (x) { return via('M' + x + ' 111 l-11 19 l22 0 z', C.mu, 2, C.mu); }).join('') + mez(167, 60, 'compresso', { c: C.p }) + mez(167, 128, 'teso', { c: C.d }) + L(120, 108, 214, 108, C.d, 0, 4) + mez(167, 158, 'fra i due carichi il momento è costante'));
}
function figVT() {
 return T.grafico({ w: 334, h: 236, sx: 30, titolo: 'Vetro e cristallo', alt: 'Il cristallo ha un salto alla fusione, il vetro solo un cambio di pendenza.', x: [0, 10, 'T'], y: [0, 10, 'volume specifico'], tx: [[3.4, 'Tg'], [6.5, 'Tf']], ty: [], curve: [{ f: function (x) { return 1.2 + 0.13 * x; }, c: C.p, da: 0.4, a: 6.5 }, { f: function (x) { return 5.6 + 0.62 * (x - 6.5); }, c: C.ok, da: 6.5, a: 9.6 }, { f: function (x) { return 5.6 + 0.62 * (x - 6.5); }, c: C.s, da: 3.4, a: 6.5 }, { f: function (x) { return 3.678 + 0.16 * (x - 3.4); }, c: C.s, da: 0.4, a: 3.4 }], aree: [], seg: [[6.5, 2.045, 6.5, 5.6, C.p]], punti: [[3.4, 3.678, C.s]], testi: [[1.4, 4.1, 'vetro', C.s], [3.8, 0.8, 'cristallo', C.p], [7.2, 8.3, 'liquido', C.ok]] });
}
function figTempra() {
 var y0 = 30, H = 150, xc = 176, d = '', i; for (i = 0; i <= 40; i++) { var z = -1 + i / 20, q = 0.5 - 1.5 * z * z; d += (i ? ' L' : 'M') + (xc + 70 * q).toFixed(1) + ' ' + (y0 + H * (z + 1) / 2).toFixed(1); }
 return T.svg(334, 216, 'Nello spessore del vetro: bordi compressi, centro teso.', box(30, y0, 60, H, C.p, 0.12) + mez(60, 20, 'lastra') + L(xc, y0 - 6, xc, y0 + H + 6, C.mu) + L(xc - 80, y0, xc + 60, y0, C.mu, 1) + L(xc - 80, y0 + H, xc + 60, y0 + H, C.mu, 1) + via(d, C.s, 3) + s(238, 46, 'compresso', { c: C.p, b: 1 }) + s(238, 110, 'teso', { c: C.d, b: 1 }) + s(238, 174, 'compresso', { c: C.p, b: 1 }) + mez(xc - 60, 206, 'compressione') + mez(xc + 62, 206, 'trazione'));
}
function figCem() {
 return T.grafico({ w: 334, h: 232, sx: 44, titolo: 'Chi indurisce, e quando', alt: 'Il C3S sale nei primi giorni, il C2S lo raggiunge dopo mesi.', x: [0, 100, 'giorni'], y: [0, 80, 'MPa'], tx: [[7, '7'], [28, '28'], [100, '100']], ty: [[20, '20'], [40, '40'], [60, '60']], curve: [{ f: function (x) { return 64 * (1 - Math.exp(-x / 6)) * (0.88 + 0.12 * x / 100); }, c: C.p, da: 0, a: 100 }, { f: function (x) { return 58 * Math.pow(x, 2) / (Math.pow(x, 2) + 2000); }, c: C.s, da: 0, a: 100 }, { f: function (x) { return 9 * (1 - Math.exp(-x / 2)); }, c: C.d, da: 0, a: 100 }], aree: [], seg: [], punti: [], testi: [[44, 69, 'C₃S', C.p], [66, 28, 'C₂S', C.s], [44, 13, 'C₃A e C₄AF', C.d]] });
}
function figFam() {
 function b(x, tt, d) { return box(x, 30, 94, 74, C.p, 0.12) + d + mez(x + 47, 126, tt); }
 var a = '', i, z = ''; [[18, 48], [44, 42], [72, 54], [30, 72], [58, 78], [80, 86], [20, 92], [48, 95]].forEach(function (q) { a += B(8 + q[0], q[1], 6, C.s); }); for (i = 0; i < 5; i++) z += L(126, 41 + i * 13, 208, 41 + i * 13, C.s, 0, 4);
 var c = ''; for (i = 0; i < 4; i++) c += box(232, 30 + i * 18.5, 94, 18.5, i % 2 ? C.s : C.p, 0.3);
 return T.svg(334, 142, 'Tre famiglie: particelle, fibre, strati.', b(8, 'particelle', a) + b(120, 'fibre', z) + b(232, 'strati', c));
}
function figMolle() {
 var i, a = '', b = ''; for (i = 0; i < 6; i++) { a += box(40, 34 + i * 16, 80, i % 2 ? 9 : 7, i % 2 ? C.p : C.s, 0.35); b += box(34 + i * 16, 34, i % 2 ? 9 : 7, 88, i % 2 ? C.p : C.s, 0.35); }
 return [T.svg(160, 176, 'Carico lungo le fibre: stessa deformazione.', a + F(36, 78, 6, 78, C.tx) + F(124, 78, 154, 78, C.tx) + mez(80, 20, 'lungo le fibre', { b: 1 }) + mez(80, 150, 'stessa ε') + mez(80, 169, 'le forze si sommano')), T.svg(160, 176, 'Carico di traverso: stessa tensione.', b + F(30, 78, 4, 78, C.tx) + F(127, 78, 156, 78, C.tx) + mez(80, 20, 'di traverso', { b: 1 }) + mez(80, 150, 'stessa σ') + mez(80, 169, 'le ε si sommano'))];
}
function figEv() {
 return T.grafico({ w: 334, h: 230, sx: 44, titolo: 'I due moduli', alt: 'Il modulo parallelo è una retta, quello ortogonale resta basso fino a molte fibre.', x: [0, 1, 'v'], y: [0, 80, 'E (GPa)'], tx: [[0.3, '0,3'], [0.5, '0,5'], [1, '1']], ty: [[20, '20'], [40, '40'], [60, '60']], curve: [{ f: function (x) { return 72.4 * x + 2.8 * (1 - x); }, c: C.p, da: 0, a: 1 }, { f: function (x) { return 1 / (x / 72.4 + (1 - x) / 2.8); }, c: C.s, da: 0, a: 1 }], aree: [], seg: [[0.3, 0, 0.3, 23.68, C.mu]], punti: [[0.3, 23.68, C.p], [0.3, 3.93, C.s]], testi: [[0.18, 44, 'lungo le fibre', C.p], [0.5, 15, 'di traverso', C.s]] });
}
function figRot() {
 return T.grafico({ w: 334, h: 230, sx: 48, titolo: 'Chi si rompe per primo', alt: 'La fibra si rompe a deformazione minore, il composito cede con lei.', x: [0, 3, 'ε (%)'], y: [0, 1200, 'MPa'], tx: [[1.38, '1,38'], [2.4, '2,4']], ty: [[327, '327'], [1000, '1000']], curve: [{ f: function (x) { return 724 * x; }, c: C.s, da: 0, a: 1.381 }, { f: function (x) { return 236.8 * x; }, c: C.p, da: 0, a: 1.381 }, { f: function (x) { return 20.8 * x; }, c: C.ok, da: 0, a: 2.4 }], aree: [], seg: [[1.381, 0, 1.381, 1000, C.mu]], punti: [[1.381, 1000, C.s], [1.381, 327, C.p], [2.4, 50, C.ok]], testi: [[0.16, 760, 'fibra', C.s], [1.52, 330, 'composito', C.p], [1.9, 110, 'matrice', C.ok]] });
}
function figFib() {
 function k(x0, tt, w, sm) { var y = 118, b = x0 + (94 - w) / 2, r = Math.min(w / 2, 24), h = 62 * Math.min(1, w / 48); return via('M' + b + ' ' + y + ' L' + (b + r) + ' ' + (y - h) + ' L' + (b + w - r) + ' ' + (y - h) + ' L' + (b + w) + ' ' + y, C.p, 2.6, C.p) + L(x0, y - 62, x0 + 94, y - 62, C.d, 1) + L(x0, y, x0 + 94, y, C.mu) + box(b, 128, w, 9, C.s, 0.5) + mez(x0 + 47, 160, tt); }
 return T.svg(334, 172, 'Tensione lungo la fibra: triangolo basso, triangolo pieno, trapezio.', s(6, 28, 'in rosso: carico di rottura', { c: C.d }) + k(8, 'troppo corta', 28) + k(120, 'critica', 48) + k(232, 'lunga', 90));
}
function figTrave() {
 var arc = function (y, c, w) { return via('M30 ' + y + ' Q167 ' + (y + 34) + ' 304 ' + y, c, w); };
 return T.svg(334, 186, 'Trave appoggiata: la parte bassa è tesa e lì vanno le barre.', via('M30 50 Q167 84 304 50 L304 104 Q167 138 30 104 Z', C.mu, 2, C.mu) + arc(92, C.s, 5) + F(167, 16, 167, 62, C.tx) + [40, 294].map(function (x) { return via('M' + x + ' 110 l-10 18 l20 0 z', C.mu, 2, C.mu); }).join('') + mez(86, 48, 'compressa', { c: C.p }) + mez(167, 148, 'tesa: qui le barre di acciaio', { c: C.s, b: 1 }) + mez(167, 172, 'il calcestruzzo in basso si fessura'));
}

g.SITO.teoria('materiali', 'b12', {
'm12': { filo: 'Tazze, finestre, ponti. Tre materiali diversi con lo stesso carattere: reggono benissimo se li schiacci, male se li tiri. Tutti i trucchi del capitolo servono a non farli lavorare in trazione.' },
'm13': { filo: 'Un materiale rigido ma fragile, uno tenero ma tenace: insieme fanno quello che da soli non sanno fare. È uno dei temi più frequenti all’esame, e si risolve quasi tutto con due formule: molle in parallelo e molle in serie.' },

'm12-1': { domanda: 'Perché una tazza si rompe invece di piegarsi?', pezzi: [
 ['p', 'Un ceramico è un materiale **inorganico e non metallico**. Dentro ci sono atomi metallici e non metallici, tenuti insieme da legami ionici e covalenti. Da questi due legami viene fuori tutto il resto.'],
 ['h', 'Che carattere ha'],
 ['tab', ['Proprietà', 'Perché'], [['duro', 'legami molto forti'], ['fonde ad alta temperatura', 'legami molto forti'], ['isolante elettrico', 'nessun elettrone libero'], ['resiste agli agenti chimici', 'è già «ossidato», cioè stabile'], ['fragile', 'i piani di atomi non riescono a scorrere']]],
 ['h', 'La fragilità, vista da vicino'],
 ['p', 'Un metallo si piega perché i suoi piani scorrono: gli ioni sono tutti uguali, e un posto vale l’altro. Prova a farlo con il sale.'],
 ['fig', figScorri(), 'Azzurro positivo, rosso negativo. Basta uno scatto e le cariche uguali si trovano di fronte.'],
 ['p', 'La repulsione apre il cristallo: si spacca netto. Nei ceramici covalenti il motivo è un altro: i legami hanno una direzione precisa e per scorrere andrebbero rotti.'],
 ['h', 'Tradizionali e avanzati'],
 ['ul', ['**Tradizionali**: argilla per dare forma, silice per reggere il calore, feldspato per incollare. Mattoni, tegole, porcellana.', '**Avanzati**: composti puri o quasi. Allumina Al₂O₃, carburo di silicio SiC, nitruro di silicio Si₃N₄. Supporti dei circuiti, palette di turbina, utensili.']],
 ['h', 'Quanto è ionico un legame'],
 ['p', 'Nessun legame è tutto ionico o tutto covalente. Conta la **differenza di elettronegatività** fra i due atomi: più è grande, più un atomo si tiene gli elettroni.'],
 ['f', f('§t{ionico} = 1 − e^{−0,25·(X_A − X_B)^2}'), [[m('X_A'), 'elettronegatività del primo atomo'], [m('X_B'), 'elettronegatività del secondo']]],
 ['tab', ['Composto', 'Differenza', 'Ionico', 'Covalente'], [['MgO', '2,3', '73%', '27%'], ['Al₂O₃', '2,0', '63%', '37%'], ['SiO₂', '1,7', '51%', '49%'], ['Si₃N₄', '1,2', '30%', '70%'], ['SiC', '0,7', '11%', '89%']]],
 ['es', 'Quanto è ionico l’ossido di magnesio?', 'Magnesio 1,2 e ossigeno 3,5.', ['Differenza: 3,5 − 1,2 = 2,3.', 'Esponente: 0,25 · 2,3 · 2,3 = 1,3225.', 'Ora e elevato a −1,3225 fa 0,266.', '1 − 0,266 = 0,734.'], 'Circa 73%: quasi tutto ionico.'],
 ['idea', 'Scendendo nella tabella si passa da «mucchio di cariche» a «impalcatura di legami orientati». I covalenti, come SiC, sono i più duri.'],
 ['err', 'Dire che i ceramici sono deboli. Sono fragili. In compressione battono molti metalli. Il guaio è la trazione, che apre le crepe.'],
 ['ricorda', ['Legami ionici e covalenti, niente elettroni liberi.', 'Duri, isolanti, resistenti al calore, fragili.', 'Tradizionali: argilla, silice, feldspato. Avanzati: composti puri.', 'Più differenza di elettronegatività, più ionico.']],
 ['prova', [['Perché il rame si piega e il sale no?', 'Nel rame gli ioni sono uguali e i piani scorrono. Nel sale scorrendo si affacciano cariche uguali.'], ['Fra MgO e SiC, quale ha più carattere covalente?', 'SiC: la differenza di elettronegatività è solo 0,7.']]]
] },

'm12-2': { domanda: 'Quante arance stanno intorno a una noce?', pezzi: [
 ['p', 'Gli ioni negativi di solito sono grossi, quelli positivi piccoli. Un cristallo ionico è un mucchio di arance con le noci nei buchi. Quante arance toccano ogni noce dipende solo da **quanto è grande la noce rispetto all’arancia**.'],
 ['h', 'Le due regole'],
 ['ul', ['**Spazio**: più vicini possibile, ma il catione deve **toccare** i suoi anioni.', '**Carica**: in totale deve fare zero.']],
 ['fig', figCrit(), 'In azzurro gli anioni, in giallo il catione. A sinistra il catione non tocca nessuno: la struttura è instabile.'],
 ['p', 'Il caso di mezzo è il confine. Si chiama **rapporto critico**, e si trova con Pitagora.'],
 ['passi', 'Il rapporto critico per sei vicini', [[f('d = 2·R + 2·r'), 'sulla diagonale: mezzo anione, tutto il catione, mezzo anione'], [f('d = 2·R·√{2}'), 'la stessa diagonale è quella di un quadrato di lato 2R'], [f('§f{r}{R} = √{2} − 1 ≈ 0,414'), 'uguagliando e dividendo per 2R']]],
 ['tab', ['r/R', 'Vicini', 'Forma'], [['sotto 0,155', '2', 'in fila'], ['0,155–0,225', '3', 'triangolo'], ['0,225–0,414', '4', 'tetraedro'], ['0,414–0,732', '6', 'ottaedro'], ['0,732–1', '8', 'cubo']]],
 ['es', 'Il sale da cucina', 'Na⁺ ha raggio 0,102 nm, Cl⁻ 0,181 nm.', ['0,102/0,181 = 0,564.', 'Sta fra 0,414 e 0,732.'], 'Sei cloro intorno a ogni sodio, a forma di ottaedro.'],
 ['h', 'Il mattoncino dei silicati'],
 ['p', 'Gran parte della crosta terrestre è fatta così: un silicio piccolo in mezzo a quattro ossigeni. È un tetraedro con quattro cariche negative.'],
 ['fig', figTetra(), 'In giallo il silicio, in rosso gli ossigeni.'],
 ['p', 'Il bello è che un ossigeno può appartenere a due tetraedri. Se ne condividono qualcuno nascono coppie, anelli, catene, fogli. Se condividono **tutti e quattro** i vertici hai la silice, SiO₂. Lo stesso SiO₂ si sistema in tre modi a seconda della temperatura: quarzo, tridimite, cristobalite.'],
 ['h', 'Diamante e grafite'],
 ['tab', ['', 'Diamante', 'Grafite'], [['legami', 'quattro, in tutte le direzioni', 'tre nel foglio, deboli fra i fogli'], ['durezza', 'altissima', 'si sfalda'], ['luce', 'trasparente', 'nera'], ['corrente', 'isolante', 'conduce']]],
 ['idea', 'Stesso carbonio, due materiali opposti. Vale per tutto il corso: non conta solo quali atomi ci sono, ma come sono messi.'],
 ['err', 'Pensare che un catione più grande del valore critico non vada bene. Va bene: allontana un po’ gli anioni. Non va bene quello più **piccolo**.'],
 ['ricorda', ['Il catione deve toccare gli anioni.', 'Soglie: 0,155, 0,225, 0,414, 0,732.', 'Silicati: SiO₄⁴⁻, uniti per i vertici.', 'Tutti i vertici in comune: silice.']],
 ['prova', [['Catione 0,08 nm e anione 0,14 nm: quanti vicini?', '0,08/0,14 = 0,57: sei.'], ['Perché due tetraedri si uniscono per un vertice?', 'L’ossigeno condiviso lega due silici e così la carica si bilancia.']]]
] },

'm12-3': { domanda: 'Come si fa un pezzo con un materiale che non si può né fondere né piegare?', pezzi: [
 ['p', 'L’allumina fonde oltre i 2000 °C e non si forgia. La soluzione è vecchia di millenni: si parte dalla **polvere**, le si dà una forma e poi si cuoce.'],
 ['h', 'Le tappe'],
 ['ul', ['**Barbottina**: polvere e acqua, una crema.', '**Colata**: la versi in uno stampo di gesso, che beve l’acqua. Sulla parete si forma una crosta. Se vuoi un pezzo cavo svuoti il resto.', '**Essiccazione**: via l’acqua, piano, altrimenti si crepa.', '**200–300 °C**: bruciano i leganti organici.', '**Cottura**: per l’allumina circa 1600 °C.']],
 ['h', 'Sinterizzare non è fondere'],
 ['p', 'A 1600 °C l’allumina è ancora solida. Però gli atomi si muovono, per **diffusione**. Dove due granelli si toccano cresce un collo, come fra due gocce che si uniscono, e i vuoti si chiudono.'],
 ['fig', figSint(), 'In giallo i colli. I vuoti si riducono ma non spariscono.'],
 ['p', 'La spinta viene dalla superficie: tanti granelli piccoli ne hanno tantissima, e la natura risparmia superficie. Più tempo e più temperatura vogliono dire meno pori.'],
 ['h', 'I pori costano cari'],
 ['f', f('E = E_0·(1 − 1,9·P + 0,9·P^2)'), [[m('E_0'), 'modulo senza pori'], ['P', 'frazione di vuoto']]],
 ['f', f('σ = σ_0·e^{−n·P}'), [[m('σ_0'), 'resistenza a flessione senza pori'], ['n', 'costante del materiale']]],
 ['p', 'Il modulo cala circa del doppio della porosità. La resistenza ancora di più, perché ogni poro è anche un **intaglio** da cui parte una crepa.'],
 ['es', 'Un’allumina con il 10% di pori', 'E₀ = 380 GPa, σ₀ = 400 MPa, n = 4.', ['Fattore del modulo: 1 − 1,9 · 0,1 + 0,9 · 0,01 = 0,819.', '380 · 0,819 = 311,2 GPa.', 'e elevato a −0,4 fa 0,670.', '400 · 0,670 = 268 MPa.'], 'Rigidezza −18%, resistenza −33%.'],
 ['h', 'Perché si prova in flessione'],
 ['p', 'In trazione le ganasce stringono, e il ceramico si rompe lì. Allora si appoggia una barretta su due rulli e la si carica dall’alto con altri due.'],
 ['fig', figFless(), 'La rottura parte sempre dal lato teso.'],
 ['p', 'Il risultato si chiama **carico di rottura a flessione**. In compressione lo stesso materiale regge molto di più, perché le crepe vengono chiuse.'],
 ['err', 'Scrivere che nella sinterizzazione la polvere fonde. Il pezzo resta solido: lavora la diffusione.'],
 ['ricorda', ['Polvere, forma, essiccazione, cottura.', 'Sinterizzare: colli per diffusione, allo stato solido.', 'I pori tolgono sezione e fanno da intagli.', 'Si prova in flessione, non in trazione.']],
 ['prova', [['Come riduci la porosità senza cambiare materiale?', 'Più temperatura, più tempo, polvere più fine.'], ['Perché la resistenza cala più del modulo?', 'Il modulo sente solo il vuoto. La resistenza sente anche la crepa che parte dal poro più grande.']]]
] },

'm12-4': { domanda: 'Il vetro è un liquido o un solido?', pezzi: [
 ['p', 'È un solido, ma con la struttura di un liquido. Quando raffreddi la silice fusa, i tetraedri dovrebbero mettersi in fila. Sono legati e lenti: se non gli dai tempo restano dove sono. **Un vetro è un prodotto fuso e raffreddato fino a diventare rigido senza cristallizzare.**'],
 ['h', 'La firma nel grafico'],
 ['fig', figVT(), 'Tf è la fusione, Tg la transizione vetrosa.'],
 ['ul', ['Il **cristallo**, alla fusione, si compatta di colpo: c’è un gradino.', 'Il **vetro** no: continua a scendere e a Tg cambia pendenza. Si è bloccato.']],
 ['p', 'Tg non è un numero fisso. Se raffreddi più in fretta le molecole si bloccano prima, cioè a temperatura **più alta**.'],
 ['h', 'Chi costruisce e chi disturba'],
 ['p', 'La silice da sola fa un ottimo vetro, ma rammollisce a circa 1600 °C: carissimo da lavorare. Si aggiungono ossidi che **tagliano** la rete.'],
 ['tab', ['Vetro', 'Che cosa c’è', 'A che serve'], [['silice pura', 'solo SiO₂', 'ottiche, alte temperature'], ['sodico-calcico', '71–73% SiO₂, 12–14% Na₂O, 10–12% CaO', 'finestre, bottiglie: il 90% del totale'], ['borosilicato', 'B₂O₃ al posto di Na₂O', 'pirofile: si dilata poco'], ['al piombo', 'PbO', 'cristalli decorativi, schermi per radiazioni']]],
 ['p', 'Nel sodico-calcico il rammollimento scende da circa 1600 a circa 730 °C. SiO₂ e B₂O₃ si chiamano formatori, Na₂O e CaO modificatori.'],
 ['h', 'La viscosità decide tutto'],
 ['f', f('η = η_0·e^{§f{Q}{R·T}}'), [['η', 'viscosità (Pa·s)'], ['Q', 'energia di attivazione (J/mol)'], ['T', 'temperatura in kelvin']]],
 ['p', 'L’esponente è **positivo**: scaldando, η cala. È il contrario della diffusione. Attento alle unità: 1 poise = 0,1 Pa·s.'],
 ['tab', ['Punto', 'η in Pa·s', 'Che cosa puoi fare'], [['lavorabilità', '10³', 'soffiare, stampare'], ['rammollimento', '10⁷', 'si deforma con il suo peso'], ['ricottura', '10¹²', 'togliere le tensioni'], ['deformazione', '10^13,5', 'sotto è rigido']]],
 ['es', 'Trova Q da due temperature', '10¹² Pa·s a 550 °C e 10⁷ Pa·s a 750 °C.', ['In kelvin: 823 e 1023.', 'Il rapporto fra le viscosità è 10⁵ e il suo logaritmo naturale fa 11,513.', '1/823 − 1/1023 = 0,00023755.', '8,314 · 11,513/0,00023755 ≈ 402 900 J/mol.'], 'Q ≈ 403 kJ/mol.'],
 ['idea', 'Il vetraio usa questa curva ogni giorno. Scalda fino a 10³ e soffia. Mentre lavora il pezzo si raffredda, la viscosità sale e la forma resta.'],
 ['err', 'Segnare un salto anche per il vetro. Il vetro non ha una temperatura di fusione precisa.'],
 ['ricorda', ['Vetro: rigido ma disordinato.', 'Cristallo: gradino. Vetro: cambio di pendenza.', 'Più veloce, Tg più alta.', 'Ossidi modificatori: meno energia per lavorarlo.']],
 ['prova', [['Perché una pirofila non si rompe uscendo dal forno?', 'Il boro la fa dilatare poco: nascono poche tensioni.'], ['A che temperatura togli le tensioni interne?', 'A quella di ricottura, dove la viscosità è 10¹² Pa·s.']]]
] },

'm12-5': { domanda: 'Perché il vetro dell’auto si sbriciola invece di fare lame?', pezzi: [
 ['p', 'Perché è stato fabbricato già in tensione, apposta. Il vetro si rompe quando una crepa in superficie viene **aperta** dalla trazione. L’idea della tempra: tieni la superficie schiacciata, e la crepa resta chiusa.'],
 ['h', 'La tempra termica'],
 ['ul', ['Scaldi la lastra fin quasi al rammollimento.', 'Soffi aria fredda: la **pelle** si raffredda e diventa rigida. Il cuore è ancora molle e la segue.', 'Ora si raffredda il **cuore**. Vorrebbe accorciarsi, ma è incollato alla pelle già rigida.', 'Risultato: il cuore resta tirato, la pelle resta schiacciata.']],
 ['fig', figTempra(), 'Le due zone compresse e quella tesa si bilanciano: la lastra è ferma, quindi la forza totale è zero.'],
 ['h', 'Che cosa ci guadagni'],
 ['p', 'Quando pieghi la lastra, un lato va in trazione. Prima però devi **annullare** la compressione che c’era. Solo dopo la crepa comincia a sentire trazione.'],
 ['f', f('σ_{max} = σ_R + σ_c'), [[m('σ_R'), 'trazione che rompe il vetro normale'], [m('σ_c'), 'compressione lasciata in superficie']]],
 ['es', 'Quanto regge in più', 'Vetro ricotto: 50 MPa. Compressione in superficie: 100 MPa.', ['Prima annulli: 100 MPa.', 'Poi arrivi a rottura: 50 MPa.', '100 + 50 = 150 MPa.'], 'Tre volte tanto. Il libro parla di circa quattro volte per i vetri commerciali.'],
 ['p', 'Se però una crepa arriva al cuore teso, tutta l’energia si libera insieme e la lastra esplode in pezzetti poco taglienti. Per questo un vetro temprato si taglia **prima** della tempra.'],
 ['h', 'La tempra chimica'],
 ['p', 'Per lastre sottili l’aria non basta: pelle e cuore si raffreddano insieme. Allora si immerge il vetro in nitrato di potassio fuso per 6–10 ore, circa 50 °C sotto il punto di deformazione. Gli ioni sodio escono, entrano ioni **potassio, più grossi**. È come infilare persone robuste in una fila di sedie strette: la fila si comprime.'],
 ['tab', ['', 'Termica', 'Chimica'], [['come', 'aria fredda', 'scambio sodio-potassio'], ['strato compresso', 'spesso', 'sottile'], ['lastre', 'spesse', 'anche sottili'], ['esempi', 'finestrini, porte', 'aerei, lenti']]],
 ['idea', 'Comprimere in anticipo ciò che poi verrà tirato. Lo ritrovi nella pallinatura contro la fatica e, fra poche unità, nel cemento precompresso.'],
 ['err', 'Invertire le zone. Aiuto per ricordare: l’**ultimo** a raffreddarsi vuole accorciarsi e resta **teso**. L’ultimo è il cuore.'],
 ['ricorda', ['Fuori compresso, dentro teso.', 'Le forze nello spessore fanno zero.', 'Termica: aria. Chimica: potassio al posto del sodio.', 'Si taglia prima di temprare.']],
 ['prova', [['Perché basta un graffio profondo per farlo esplodere?', 'Il graffio supera lo strato compresso e arriva alla zona tesa.'], ['Perché il potassio e non il litio?', 'Il litio è più piccolo del sodio: la superficie andrebbe in trazione.']]]
] },

'm12-6': { domanda: 'Il cemento asciuga?', pezzi: [
 ['p', 'No. **Reagisce con l’acqua.** Indurisce anche sott’acqua, ed è per questo che ci si fanno i piloni dei ponti. Se lo lasci seccare troppo presto si ferma e viene debole.'],
 ['h', 'Cemento e calcestruzzo'],
 ['ul', ['**Cemento**: la polvere grigia.', '**Pasta**: cemento e acqua. È la colla.', '**Calcestruzzo**: pasta più sabbia e ghiaia. Le pietre sono il 60–80% del volume.']],
 ['p', 'Il cemento Portland nasce da calcare e argilla cotti a 1400–1650 °C, poi macinati. Dentro ci sono quattro composti. I chimici del cemento li abbreviano: C = CaO, S = SiO₂, A = Al₂O₃, F = Fe₂O₃.'],
 ['tab', ['Sigla', 'Nome', 'Che cosa fa'], [['C₃S', 'silicato tricalcico', 'indurisce in pochi giorni'], ['C₂S', 'silicato bicalcico', 'lento: lavora dopo la prima settimana'], ['C₃A', 'alluminato tricalcico', 'subito, con molto calore; teme i solfati'], ['C₄AF', 'allumino-ferrite', 'abbassa la temperatura di cottura']]],
 ['fig', figCem(), 'Curve indicative dei componenti puri: dopo mesi il C₂S raggiunge quasi il C₃S.'],
 ['h', 'Le due reazioni da sapere'],
 ['passi', 'Idratazione dei silicati', [['2 C₃S + 6 H₂O → C₃S₂·3H₂O + 3 Ca(OH)₂', 'veloce'], ['2 C₂S + 4 H₂O → C₃S₂·3H₂O + Ca(OH)₂', 'lenta, meno calore']]],
 ['p', 'Il prodotto, il silicato di calcio idrato, è un gel che riempie gli spazi e incolla. È stato chiesto fra gli esercizi proposti: impara i coefficienti.'],
 ['h', 'Scegliere il tipo'],
 ['tab', ['Tipo', 'Ha più', 'Quando'], [['I', 'equilibrato', 'uso normale'], ['II', 'meno C₃A', 'solfati moderati'], ['III', 'C₃S (65%)', 'fretta: casseforme via presto'], ['IV', 'C₂S (50%)', 'getti enormi: poco calore'], ['V', 'pochissimo C₃A (3%)', 'molti solfati']]],
 ['h', 'L’acqua: poca o tanta?'],
 ['p', 'L’acqua in più non reagisce: resta lì, poi evapora e lascia **pori**. Ma con poca acqua l’impasto non si lavora. Si sta fra 0,45 e 0,55 di rapporto acqua/cemento.'],
 ['tab', ['Acqua/cemento', 'Resistenza'], [['0,40', '100%'], ['0,50', '85%'], ['0,70', '60%']]],
 ['p', 'La resistenza si misura **in compressione a 28 giorni**. In trazione vale 10–15 volte meno. Da quella su cubo, R_ck, si stima il modulo.'],
 ['f', f('E_c = 5700·√{R_{ck}}'), [[m('R_{ck}'), 'resistenza caratteristica su cubo (N/mm²)'], [m('E_c'), 'modulo elastico (N/mm²)']]],
 ['es', 'Un calcestruzzo da 30', 'R_ck = 30 N/mm².', ['La radice di 30 fa 5,477.', '5700 · 5,477 = 31 219 N/mm².'], 'Circa 31 GPa: un settimo dell’acciaio.'],
 ['int', 'Nei climi freddi si aggiunge un additivo che lascia il 4–8% di bollicine. L’acqua che gela ha dove espandersi e non spacca il pezzo.'],
 ['err', 'Aggiungere acqua in cantiere perché l’impasto è duro. Diventa comodo da stendere e perde resistenza.'],
 ['ricorda', ['Indurisce reagendo, non asciugando.', 'C₃S presto, C₂S tardi, C₃A calore.', 'Più acqua, più pori, meno resistenza.', '28 giorni, in compressione.']],
 ['prova', [['Perché si bagna il calcestruzzo appena gettato?', 'Perché la reazione continua per settimane e ha bisogno d’acqua.'], ['Quale tipo per una diga?', 'Il IV: tanto C₂S, poco calore, meno fessure.']]]
] },

'm13-1': { domanda: 'Perché incollare fili fragili con una colla molle dovrebbe funzionare?', pezzi: [
 ['p', 'Un filo di vetro sottile regge più di molti acciai, ma una lastra di vetro si rompe con un colpo. La colpa è dei difetti: in un filo sottile non c’è posto per una crepa grande. Allora prendi migliaia di fili e li tieni insieme con una resina. **Se se ne rompe uno, la crepa si ferma nella resina.**'],
 ['h', 'Due ruoli'],
 ['tab', ['', 'Matrice', 'Rinforzo'], [['com’è', 'continua, avvolge tutto', 'a pezzi, dentro la matrice'], ['compito', 'tiene, protegge, passa il carico', 'porta il carico'], ['carattere', 'cedevole, tenace', 'rigido, resistente'], ['esempi', 'epossidica, poliestere, alluminio', 'vetro, carbonio, SiC']]],
 ['p', 'La superficie fra i due si chiama **interfaccia**. Se non aderisce, il carico non passa e il rinforzo è inutile.'],
 ['h', 'Le famiglie'],
 ['fig', figFam(), 'In giallo il rinforzo, in azzurro la matrice.'],
 ['ul', ['**Particelle**: il calcestruzzo, gli utensili in metallo duro. Quasi uguali in tutte le direzioni.', '**Fibre**, lunghe o corte: fortissimi in una direzione.', '**Strutturali**: laminati, cioè strati con fibre girate ad angoli diversi, e pannelli sandwich, due pelli rigide su un cuore leggero.']],
 ['p', 'Le fibre si usano anche intrecciate in tessuti: meno rigidi delle fibre dritte, ma più facili da adagiare su forme curve.'],
 ['h', 'Come si fabbricano'],
 ['tab', ['Metodo', 'In pratica', 'Per fare'], [['a mano', 'tessuto, resina, rullo, e da capo', 'barche, pezzi unici'], ['autoclave', 'sacco a vuoto, circa 190 °C e 0,7 MPa', 'pezzi da aereo'], ['avvolgimento', 'filo bagnato di resina su un mandrino', 'tubi, serbatoi'], ['pultrusione', 'fibre tirate in uno stampo caldo', 'profili, barre']]],
 ['h', 'Il punto debole: la delaminazione'],
 ['p', 'Fra uno strato e l’altro non ci sono fibre, solo resina. In compressione o a taglio gli strati si scollano, come una rivista che pieghi: le pagine scivolano. Una lastra colpita può sembrare sana fuori ed essere scollata dentro.'],
 ['idea', 'Il legno è un composito naturale: fibre di cellulosa in una colla. Prova a spaccarlo lungo la vena e poi di traverso: hai già capito la prossima unità.'],
 ['err', 'Chiamare composito qualunque miscela. In una lega gli atomi si mescolano. In un composito i due materiali restano separati e riconoscibili.'],
 ['ricorda', ['La matrice tiene, il rinforzo porta.', 'Senza adesione niente passaggio di carico.', 'Particelle, fibre, strutturali.', 'Fra gli strati c’è solo resina: delaminazione.']],
 ['prova', [['Perché si incrociano gli strati?', 'Ogni strato è forte solo lungo le fibre. Con angoli diversi copri più direzioni.'], ['Il calcestruzzo è un composito?', 'Sì: ghiaia e sabbia sono il rinforzo, la pasta di cemento la matrice.']]]
] },

'm13-2': { domanda: 'Se tiro un composito, chi fa la fatica?', pezzi: [
 ['p', 'Due molle, una dura e una molle. Se le metti **fianco a fianco** e tiri, si allungano uguali, e quasi tutta la forza la fa la dura. Se le metti **in fila**, sentono la stessa forza, e quasi tutto l’allungamento lo fa la molle. Tutto qui: il resto è algebra.'],
 ['fig', figMolle(), 'In giallo le fibre, in azzurro la matrice.'],
 ['h', 'Lungo le fibre: isodeformazione'],
 ['passi', 'Come si ricava', [[f('ε_c = ε_f = ε_m'), 'fibre e matrice sono incollate: si allungano insieme'], [f('σ_c·A_c = σ_f·A_f + σ_m·A_m'), 'le forze si sommano'], [f('σ_c = σ_f·v + σ_m·(1 − v)'), 'divido per l’area totale: le frazioni di area sono frazioni di volume'], [f('E_∥ = E_f·v + E_m·(1 − v)'), 'metto σ = E·ε e tolgo ε']]],
 ['h', 'Di traverso: isosollecitazione'],
 ['passi', 'Come si ricava', [[f('σ_c = σ_f = σ_m'), 'la stessa forza attraversa tutti gli strati'], [f('ε_c = ε_f·v + ε_m·(1 − v)'), 'gli allungamenti si sommano'], [f('§f{1}{E_⊥} = §f{v}{E_f} + §f{1 − v}{E_m}'), 'metto ε = σ/E e tolgo σ']]],
 ['p', 'Qui v è la frazione in **volume** delle fibre. La dimostrazione è stata chiesta nel 2025: devi saperla scrivere, non solo usare.'],
 ['fig', figEv(), 'Vetro in un polimero. Di traverso, metà fibre servono a poco.'],
 ['h', 'Chi porta il carico'],
 ['f', f('§f{F_f}{F} = §f{E_f·v}{E_f·v + E_m·(1 − v)}'), [[m('F_f'), 'forza nelle fibre'], ['F', 'forza totale']]],
 ['es', 'L’esercizio 4.1.4', 'Matrice 2,8 GPa, fibre di vetro 72,4 GPa, v = 0,3.', ['Lungo le fibre: 72,4 · 0,3 + 2,8 · 0,7 = 23,68 GPa.', 'Parte delle fibre: 21,72/23,68 = 0,917.', 'Di traverso: 0,3/72,4 + 0,7/2,8 = 0,2541.', '1/0,2541 = 3,935 GPa.'], '23,7 GPa lungo le fibre, 3,9 di traverso: sei volte meno. Il 30% del volume porta il 92% del carico.'],
 ['slide', 'Nel libro (Es. p. 55–56) ci sono tre sviste. «74,4» è 72,4. Il rapporto 72,4/2,8 fa 25,9 e non 28,6, quindi le fibre portano il 91,7% e non il 92,4%. La somma dei due termini fa 0,2541 e non 0,2624, quindi il modulo trasverso è 3,9 GPa e non 3,8.'],
 ['es', 'Al contrario: quante fibre servono', 'Lezione del 25 maggio: nylon 3 GPa, vetro 72,5 GPa. Le fibre devono portare il 94%.', ['Rapporto delle forze: 0,94/0,06 = 15,667.', 'Rapporto delle aree: 15,667 · 3/72,5 = 0,6483.', '0,6483/1,6483 = 0,3933.'], 'v ≈ 0,39.'],
 ['err', 'Usare la media semplice anche di traverso. Controllo veloce: E di traverso deve venire vicino a quello della **matrice**.'],
 ['ricorda', ['Lungo: stessa ε, sommo le forze, media dei moduli.', 'Traverso: stessa σ, sommo le ε, media degli inversi.', 'Il modulo lungo è sempre il maggiore.', 'Le forze vanno come E per v.']],
 ['prova', [['Raddoppi il modulo della resina. Quale dei due moduli cambia di più?', 'Quello di traverso: quasi raddoppia. L’altro si muove appena.'], ['Lamina con v = 0,35, fibre 220 GPa, matrice 4 GPa: modulo lungo le fibre?', '220 · 0,35 + 4 · 0,65 = 79,6 GPa.']]]
] },

'm13-3': { domanda: 'A quale carico si spezza, e chi si spezza per primo?', pezzi: [
 ['p', 'La domanda giusta non è «chi è più debole», ma «**chi arriva prima alla sua deformazione massima**». Fibre e matrice si allungano insieme. Le fibre sono rigide e sopportano poco allungamento: cedono loro.'],
 ['fig', figRot(), 'Esercizio 4.1.4. Quando la fibra si rompe, la matrice è ancora lontana dal suo limite.'],
 ['h', 'Il metodo in tre passi'],
 ['passi', 'Carico di rottura lungo le fibre', [[f('ε_R = §f{σ_{Rf}}{E_f}'), 'quando si rompe la fibra'], [f('σ_m′ = E_m·ε_R'), 'quanto porta la matrice in quel momento'], [f('σ_{Rc} = σ_{Rf}·v + σ_m′·(1 − v) = E_∥·ε_R'), 'sommo: le due scritture sono la stessa cosa']]],
 ['p', 'Prima di fidarti controlla che la matrice resista: ε_R deve essere minore di σ_Rm/E_m.'],
 ['es', 'La barra dell’8 giugno 2022', '300 mm², matrice 3 GPa e 76 MPa, fibre 73 GPa e 1300 MPa, v = 0,2.', ['E = 73 · 0,2 + 3 · 0,8 = 17 GPa.', 'Fibra: 1300/73000 = 0,017808.', 'Matrice da sola: 76/3000 = 0,02533. Regge più a lungo.', '17000 · 0,017808 = 302,7 MPa.', '302,7 · 300 = 90 810 N.'], '303 MPa, 91 kN, allungamento 1,78%.'],
 ['int', 'Nel testo di quella prova il modulo delle fibre è scritto 3 GPa, uguale alla matrice. È un refuso evidente: il valore tipico del vetro è 73 GPa. Se capita a te, chiedi o scrivi l’ipotesi che fai.'],
 ['h', 'La lamina del 2025'],
 ['es', 'Quanto si allunga', '300 × 250 × 5 mm, carico 67 kN lungo i 300 mm. E = 79,6 GPa.', ['Sezione: 250 · 5 = 1250 mm².', '67000/1250 = 53,6 MPa.', '53,6/79600 = 0,00067337.', '300 · 0,00067337 = 0,202 mm.', 'Limite delle fibre: 3000/220000 = 0,01364. Venti volte più in là.'], 'Si allunga di 0,2 mm e regge.'],
 ['h', 'Poche fibre: peggio di niente'],
 ['p', 'Con pochissime fibre succede una cosa strana. Si rompono subito e lasciano solo buchi. La matrice rimasta è **meno** di prima. Serve una quantità minima per guadagnarci.'],
 ['f', f('v_{min} = §f{σ_{Rm} − σ_m′}{σ_{Rf} − σ_m′}'), [[m('σ_{Rm}'), 'rottura della matrice da sola'], [m('σ_m′'), 'tensione della matrice quando cede la fibra']]],
 ['es', 'Esercizio proposto 4.2, numero 2', 'Fibre 2000 MPa a ε = 0,005. Matrice 100 MPa a ε = 0,01.', ['Modulo della matrice: 100/0,01 = 10000 MPa.', 'Quando cede la fibra la matrice porta 10000 · 0,005 = 50 MPa.', '(100 − 50)/(2000 − 50) = 0,02564.'], 'Bastano il 2,6% di fibre.'],
 ['err', 'Fare la media dei due carichi di rottura: 1000 · 0,3 + 50 · 0,7. Quando la fibra si rompe la matrice **non** è ancora a 50 MPa, è a 39.'],
 ['ricorda', ['Comanda chi ha la deformazione di rottura più piccola.', 'Rottura del composito: modulo per quella deformazione.', 'La matrice conta con la tensione che ha in quel momento.', 'Sotto la frazione minima le fibre peggiorano.']],
 ['prova', [['Fibre che si rompono a ε = 3%, matrice a 1%. Chi cede per primo?', 'La matrice: si riempie di crepe, e resta il carico alle sole fibre.'], ['Perché la deformazione a rottura non dipende da v?', 'È quella della fibra. Cambia il carico, non l’allungamento.']]]
] },

'm13-4': { domanda: 'Quanto deve essere lunga una fibra per servire a qualcosa?', pezzi: [
 ['p', 'Molti pezzi si stampano a iniezione con pezzetti di fibra dentro. Nessuno li tira per le estremità. Il carico entra dal **fianco**: la resina, tirando, striscia sulla fibra e la trascina per taglio. Come tirare una corda annegata nel fango: più è lunga, più presa ha.'],
 ['h', 'Il conto di Kelly-Tyson'],
 ['p', 'Ipotesi: il taglio τ all’interfaccia è lo stesso ovunque. Guardo mezza fibra, dall’estremità al centro.'],
 ['passi', 'La lunghezza critica', [[f('F_{§t{fianco}} = τ·2·π·r·§f{l}{2}'), 'taglio per superficie laterale di mezza fibra'], [f('F_{§t{centro}} = σ·π·r^2'), 'tensione per sezione al centro'], [f('σ_{max} = §f{τ·l}{r}'), 'uguagliando: al centro la tensione cresce con la lunghezza'], [f('l_c = §f{r·σ_{Rf}}{τ}'), 'la lunghezza per cui il centro arriva a rottura']]],
 ['p', 'Con il diametro al posto del raggio: l_c = d·σ/(2τ). Controlla sempre se il testo ti dà raggio o diametro.'],
 ['fig', figFib(), 'Tensione lungo la fibra. Agli estremi è sempre zero.'],
 ['es', 'Fibra di carbonio in epossidica', 'Diametro 10 µm, quindi r = 0,005 mm. σ = 3000 MPa, τ = 30 MPa.', ['0,005 · 3000/30 = 0,5 mm.'], 'l_c = 0,5 mm: cinquanta volte il diametro.'],
 ['h', 'Quanto rende'],
 ['p', 'Le due estremità, lunghe l_c/2 ciascuna, lavorano in media a metà.'],
 ['f', f('l > l_c:   σ_{Rc} = σ_{Rf}·v·(1 − §f{l_c}{2·l}) + σ_m′·(1 − v)'), [['v', 'frazione di fibre'], [m('σ_m′'), 'tensione della matrice']]],
 ['f', f('l < l_c:   σ_{Rc} = §f{τ·l}{2·r}·v + σ_m′·(1 − v)'), [['l', 'lunghezza della fibra']]],
 ['tab', ['l diviso l_c', 'Resa della fibra'], [['1', '50%'], ['2', '75%'], ['5', '90%'], ['10', '95%']]],
 ['p', 'Oltre 10 volte ci guadagni pochissimo: è la regola di progetto.'],
 ['h', 'E se il carico è più basso?'],
 ['p', 'Con un carico qualunque, minore di quello di rottura, la zona di estremità è più corta. Si chiama **lunghezza inefficace**: stessa formula, con la tensione che la fibra ha davvero al posto di quella di rottura. La lunghezza critica è il suo valore massimo.'],
 ['idea', 'Se la fibra è troppo corta, si sfila invece di rompersi. Per la resistenza è uno spreco, ma sfilarsi consuma energia: aiuta la tenacità.'],
 ['err', 'Pensare che fibre più grosse aiutino. Raddoppi il diametro e raddoppi anche la lunghezza critica: si usano sottili apposta.'],
 ['ricorda', ['Il carico entra dal fianco, per taglio.', 'Lunghezza critica: raggio per rottura diviso taglio.', 'Sotto: si sfila. Sopra: si rompe.', 'In progetto almeno dieci volte.']],
 ['prova', [['Migliori l’adesione e τ raddoppia. Che succede a l_c?', 'Si dimezza: bastano fibre più corte.'], ['Fibra lunga il doppio della critica: resa?', '1 − 1/4 = 0,75: il 75%.']]]
] },

'm13-5': { domanda: 'Perché nei pilastri c’è il ferro?', pezzi: [
 ['p', 'Il calcestruzzo costa poco e regge bene la compressione, ma in trazione vale 10–15 volte meno. Una trave appoggiata, sotto carico, in basso si **allunga**: senza aiuto si aprirebbe. Si annega acciaio dove c’è trazione.'],
 ['fig', figTrave(), 'La trave è disegnata molto più piegata del vero.'],
 ['p', 'Funziona per tre motivi: i due materiali aderiscono, si dilatano quasi uguale con il caldo, e il calcestruzzo è basico e protegge l’acciaio dalla ruggine.'],
 ['h', 'È un composito in isodeformazione'],
 ['p', 'Stessa deformazione, quindi stesso conto delle fibre lunghe. Qui però si usa un trucco comodo: **trasformo l’acciaio in calcestruzzo equivalente**.'],
 ['passi', 'Il coefficiente di omogeneizzazione', [[f('§f{σ_a}{E_a} = §f{σ_c}{E_c}'), 'stessa deformazione'], [f('σ_a = n·σ_c   n = §f{E_a}{E_c}'), 'l’acciaio lavora n volte di più'], [f('F = σ_c·(A_c + n·A_a)'), 'sommo le forze: ogni mm² di acciaio vale n mm² di calcestruzzo']]],
 ['p', 'La parentesi si chiama **area ideale**. Con acciaio a 206 000 N/mm² e calcestruzzo a 31 220 viene n ≈ 6,6.'],
 ['p', 'Con il passare degli anni il calcestruzzo cede piano piano sotto carico: è creep. Il suo modulo apparente scende a circa un terzo, e n sale a circa 20. La norma citata dal libro prende un valore di mezzo: **15**.'],
 ['es', 'Quante barre nella colonna', 'Esercizio 4.2, numero 1. Sezione 300 × 300 mm, E del calcestruzzo 30 000, dell’acciaio 210 000 N/mm². Barre da 20 mm. Voglio il modulo più alto del 10%.', ['210000/30000 = 7.', 'Sostituire 1 mm² di calcestruzzo con acciaio aggiunge 7 − 1 = 6 mm² equivalenti.', 'Mi serve il 10% di 90 000 mm²: 9000 mm².', '9000/6 = 1500 mm² di acciaio.', 'Una barra: 3,1416 · 10 · 10 ≈ 314 mm².', '1500/314 ≈ 4,8.'], 'Cinque barre. Si arrotonda per eccesso.'],
 ['h', 'Precompresso: giocare d’anticipo'],
 ['p', 'Tiri dei cavi di acciaio, ci getti intorno il calcestruzzo e, quando è duro, molli i cavi. Vogliono accorciarsi e **schiacciano** la trave. Quando arriva il carico, prima deve annullare quella compressione.'],
 ['ul', ['**Pre-teso**: cavi tirati prima del getto. In fabbrica.', '**Post-teso**: cavi in guaine, tirati dopo. In cantiere, per ponti lunghi.']],
 ['idea', 'È il vetro temprato in grande: compressione in anticipo dove poi arriverà la trazione.'],
 ['err', 'Sommare n · A_a all’area **totale**. Il calcestruzzo occupa la sezione meno le barre: conta n − 1 se parti dall’area lorda.'],
 ['ricorda', ['Acciaio dove c’è trazione.', 'n = modulo dell’acciaio diviso modulo del calcestruzzo.', 'Area ideale: calcestruzzo più n volte acciaio.', 'Con il tempo n cresce: la norma usa 15.']],
 ['prova', [['Colonna con 90 000 mm² di calcestruzzo netto, 1000 mm² di acciaio, n = 15: area ideale?', '90 000 + 15 · 1000 = 105 000 mm².'], ['Un balcone a sbalzo: dove metti le barre?', 'In alto: a sbalzo la parte tesa è quella superiore.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
