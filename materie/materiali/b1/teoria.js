/* Teoria del Blocco 1 di Materiali strutturali · capitolo 2 del libro (p. 17–42) e lezioni del 10/03 e 20/04/2023. Testo e disegni scritti per questo sito. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGMAT) return;
var T = g.TEORIA, P = g.PAGMAT, C = T.C, s = T.scritta, L = T.linea, F = T.freccia, f = P.F, m = P.m, fr = T.fr;

/* curva ingegneristica tipo acciaio dolce (deformazione in %, sforzo in MPa) */
var ACC = P.tr([[0, 0], [0.15, 290], [0.6, 330], [2, 385], [5, 425], [10, 450], [15, 440], [20, 395], [24, 320]]);
function figProvino() {
 var y = 62, h = '<path d="M20,' + (y - 22) + ' h46 q8,0 12,11 h176 q4,-11 12,-11 h46 v44 h-46 q-8,0 -12,-11 h-176 q-4,11 -12,11 h-46 z" fill="' + C.p + '" fill-opacity=".18" stroke="' + C.p + '" stroke-width="2"/>';
 return T.svg(334, 150, 'Provino con le teste larghe e il tratto utile fra due tacche, tirato da due forze.', h + F(18, y, 2, y, C.d) + F(314, y, 331, y, C.d) + L(104, y - 14, 104, y + 14, C.ok, 0, 3) + L(228, y - 14, 228, y + 14, C.ok, 0, 3) + F(166, 98, 106, 98, C.ok) + F(166, 98, 226, 98, C.ok) + s(166, 118, 'l_0, tratto utile', { a: 'middle', c: C.ok, b: 1 }) + s(166, 66, 'A_0', { a: 'middle', b: 1 }) + s(166, 142, 'la testa larga serve solo a stringere', { a: 'middle', g: 13 }));
}
function figDue() {
 return [T.grafico({ w: 190, h: 170, sx: 24, alt: 'Curve forza allungamento di due provini di diametro diverso: sono diverse.', titolo: 'forza', x: [0, 26, 'Δl'], y: [0, 500, 'F'], curve: [{ f: ACC, c: C.p, a: 24 }, { f: function (x) { return ACC(x * 2) / 4; }, c: C.s, a: 12 }], testi: [[8, 315, 'grosso', { c: C.p }], [13, 90, 'sottile', { c: C.s }]] }),
  T.grafico({ w: 190, h: 170, sx: 24, alt: 'Le stesse prove in sforzo e deformazione: una curva sola.', titolo: 'sforzo', x: [0, 26, 'ε'], y: [0, 500, 'σ'], curve: [{ f: ACC, c: C.ok, a: 24 }], testi: [[6, 300, 'una curva sola', { c: C.ok }]] })];
}
function figCurva() {
 return T.grafico({ w: 334, h: 250, sx: 44, alt: 'Curva sforzo-deformazione con snervamento, massimo, strizione e rottura.', x: [0, 27, 'ε (%)'], y: [0, 520, 'σ (MPa)'], tx: [[10, 'A_u'], [24, 'A%']], ty: [[330, 'R_{p}'], [450, 'R_m']], aree: [{ f: ACC, da: 0, a: 10, c: C.ok }, { f: ACC, da: 10, a: 24, c: C.d }], seg: [[0, 450, 10, 450, C.mu, 1], [10, 0, 10, 450, C.mu, 1], [0, 330, 0.6, 330, C.mu, 1]], curve: [{ f: ACC, c: C.p, a: 24 }], punti: [[0.6, 330, C.s], [10, 450, C.s], [24, 320, C.d]], testi: [[5.2, 200, 'si allunga', { a: 'middle' }], [5.2, 165, 'tutto', { a: 'middle' }], [17, 200, 'si strozza', { a: 'middle' }], [17, 165, 'in un punto', { a: 'middle' }], [26.6, 350, 'rottura', { a: 'end', c: C.d }]] });
}
function figRp() {
 var c = P.tr([[0, 0], [0.12, 240], [0.2, 300], [0.35, 340], [0.6, 370], [1, 395]]);
 return T.grafico({ w: 334, h: 214, sx: 44, alt: 'Ingrandimento dell’inizio della curva con la parallela che parte da 0,2 per cento.', x: [0, 1, 'ε (%)'], y: [0, 430, 'σ'], tx: [[0.2, '0,2'], [0.6, '0,6']], ty: [[340, 'R_{p0,2}']], curve: [{ f: c, c: C.p }, { f: function (x) { return 2000 * (x - 0.2); }, c: C.s, da: 0.2, a: 0.4, tr: 1 }], seg: [[0, 340, 0.37, 340, C.mu, 1]], punti: [[0.371, 342, C.s]], testi: [[0.36, 170, 'parallela al tratto dritto', { c: C.s }]] });
}
function figVera() {
 return T.grafico({ w: 334, h: 236, sx: 40, alt: 'Curva reale sempre crescente sopra quella ingegneristica, che ha un massimo.', x: [0, 27, 'ε (%)'], y: [0, 640, 'σ (MPa)'], curve: [{ f: ACC, c: C.p, a: 24 }, { f: function (x) { return ACC(x) * (1 + x / 100); }, c: C.d, a: 10 }, { f: P.tr([[10, 495], [16, 545], [24, 600]]), c: C.d, da: 10, a: 24, tr: 1 }], punti: [[10, 450, C.p], [10, 495, C.d]], seg: [[10, 0, 10, 495, C.mu, 1]], testi: [[11.5, 340, 'ingegneristica', { c: C.p }], [12.5, 580, 'reale', { c: C.d, b: 1, a: 'end' }], [10.6, 60, 'strizione', {}]] });
}
function figLog() {
 var a = function (e) { return 755.6 * Math.pow(e, 0.2573); };
 return [T.grafico({ w: 190, h: 176, sx: 30, alt: 'Legge di Hollomon: curva che sale sempre meno.', titolo: 'σ e ε', x: [0, 0.27, 'ε'], y: [0, 640, 'σ'], curve: [{ f: a, c: C.p, da: 0.0005 }], punti: [[0.05, 350, C.s], [0.2, 500, C.s]] }),
  T.grafico({ w: 190, h: 176, sx: 30, alt: 'Gli stessi punti nei logaritmi stanno su una retta di pendenza n.', titolo: 'logaritmi', x: [-3.6, -1.2, 'ln ε'], y: [5.6, 6.4, 'ln σ'], curve: [{ f: function (x) { return Math.log(755.6) + 0.2573 * x; }, c: C.p }], punti: [[Math.log(0.05), Math.log(350), C.s], [Math.log(0.2), Math.log(500), C.s]], testi: [[-2.1, 5.82, 'pendenza n', { a: 'middle', c: C.s }]] })];
}
function figEnergia() {
 var d = P.tr([[0, 0], [0.8, 1100], [1.6, 1250], [3.4, 1350], [5, 1250]]), k = P.tr([[0, 0], [0.12, 220], [1, 300], [6, 400], [12, 440], [18, 420], [23, 330]]);
 return T.grafico({ w: 334, h: 226, sx: 44, alt: 'Un acciaio duro e uno dolce: il secondo ha più area sotto la curva.', x: [0, 26, 'ε (%)'], y: [0, 1500, 'σ (MPa)'], aree: [{ f: d, da: 0, a: 5, c: C.d }, { f: k, da: 0, a: 23, c: C.p }], curve: [{ f: d, c: C.d, a: 5 }, { f: k, c: C.p, a: 23 }], testi: [[5.6, 1150, 'altoresistenziale: 59 MJ/m³', { c: C.d }], [8, 560, 'dolce: 91 MJ/m³', { c: C.p }]] });
}
function figScarico() {
 var c = P.tr([[0, 0], [0.6, 900], [0.9, 1050], [1.3, 1140], [1.8, 1200], [2.4, 1230]]);
 return T.grafico({ w: 334, h: 214, sx: 44, alt: 'Scaricando da 1200 megapascal si scende lungo una parallela al tratto elastico e resta una deformazione.', x: [0, 2.5, 'ε (%)'], y: [0, 1400, 'σ (MPa)'], tx: [[1.22, 'resta'], [1.8, 'totale']], curve: [{ f: c, c: C.p }, { f: function (x) { return (x - 1.22) * 1200 / 0.58; }, c: C.s, da: 1.22, a: 1.8 }], seg: [[1.8, 0, 1.8, 1200, C.mu, 1]], punti: [[1.8, 1200, C.s], [1.22, 0, C.d]], testi: [[1.44, 600, 'scarico', { c: C.s, a: 'end' }], [1.86, 180, 'torna 0,58', {}]] });
}
function figPenetra() {
 var b = function (x, t, d, sotto) { return L(x - 48, 74, x + 48, 74, C.mu, 0, 2) + d + s(x, 20, t, { a: 'middle', b: 1 }) + T.righe(x, 106, sotto, { g: 13 }); };
 return T.svg(334, 142, 'Tre penetratori: sfera per Brinell, piramide per Vickers, cono per Rockwell.', b(58, 'Brinell', '<circle cx="58" cy="54" r="26" fill="' + C.p + '" fill-opacity=".3" stroke="' + C.p + '" stroke-width="2"/>', ['sfera', 'misuro d']) + b(167, 'Vickers', '<polygon points="137,72 197,72 167,86 " fill="' + C.s + '" fill-opacity=".4"/><polygon points="121,64 213,64 167,86" fill="' + C.s + '" fill-opacity=".3" stroke="' + C.s + '" stroke-width="2"/>' + s(167, 56, '136°', { a: 'middle' }), ['piramide', 'misuro d']) + b(276, 'Rockwell', '<polygon points="236,60 316,60 276,84" fill="' + C.d + '" fill-opacity=".3" stroke="' + C.d + '" stroke-width="2"/>' + s(276, 52, '120°', { a: 'middle' }), ['cono o sfera', 'misuro h']));
}
function figPendolo() {
 var x = 150, y = 26, r = 104, a = function (g0) { g0 *= Math.PI / 180; return [x + r * Math.sin(g0), y + r * Math.cos(g0)]; }, p = a(-66), q = a(44);
 return T.svg(334, 176, 'Pendolo che parte alto a sinistra, rompe il provino in basso e risale meno a destra.', T.arco(x, y, r, 204, 314, C.mu, 1, 1.5) + L(x, y, p[0], p[1], C.tx) + L(x, y, q[0], q[1], C.tx, 1) + T.palla(p[0], p[1], 13, C.d) + T.palla(q[0], q[1], 13, C.ok) + T.palla(x, y, 4, C.tx) + T.riq(x - 6, y + r + 2, 12, 12, { c: C.s, f: C.s }) + T.suolo(20, 300, 148) + F(28, 146, 28, p[1] + 2, C.d) + s(36, 122, 'h_1', { c: C.d, b: 1 }) + F(268, 146, 268, q[1] + 2, C.ok) + s(276, 128, 'h_2', { c: C.ok, b: 1 }) + s(x, 170, 'il provino si prende la differenza', { a: 'middle' }));
}
function figTrans() {
 var c = function (x) { return 6 + 110 / (1 + Math.exp(-(x + 10) / 14)); };
 return T.grafico({ w: 334, h: 224, sx: 40, alt: 'Energia assorbita contro temperatura: bassa a freddo, alta a caldo, con un salto in mezzo.', x: [-100, 80, 'T (°C)'], y: [0, 136, 'E (J)'], tx: [[-60, '−60'], [-10, '−10'], [40, '40']], ty: [[61, '61'], [116, '116']], curve: [{ f: c, c: C.p }], seg: [[-100, 61, -10, 61, C.mu, 1], [-10, 0, -10, 61, C.mu, 1]], punti: [[-10, 61, C.s]], testi: [[-96, 28, 'fragile', { c: C.d, b: 1 }], [46, 96, 'duttile', { c: C.ok, b: 1 }], [-4, 54, 'energia media', { c: C.s }]] });
}
function figPoisson() {
 return [T.svg(168, 170, 'Un blocco tirato in verticale si allunga e si stringe di lato.', T.riq(46, 46, 76, 76, { c: C.mu }) + T.riq(54, 32, 60, 104, { c: C.p, f: C.p, op: 0.18 }) + F(84, 30, 84, 8, C.d) + F(84, 138, 84, 160, C.d) + F(30, 84, 52, 84, C.s) + F(138, 84, 116, 84, C.s) + s(84, 88, 'trazione', { a: 'middle' })),
  T.svg(168, 170, 'Un blocco sottoposto a taglio si inclina di un angolo gamma.', '<polygon points="34,130 114,130 142,46 62,46" fill="' + C.p + '" fill-opacity=".18" stroke="' + C.p + '" stroke-width="2"/>' + L(34, 130, 34, 46, C.mu, 1) + F(66, 36, 138, 36, C.d) + F(110, 142, 38, 142, C.d) + T.arco(34, 130, 34, 72, 90, C.s) + s(20, 90, 'γ', { c: C.s, b: 1 }) + s(94, 92, 'taglio', { a: 'middle' }) + s(120, 28, 'τ', { c: C.d, b: 1 }))];
}

SITO.teoria('materiali', 'b1', {
'm2': { filo: 'Prima di scegliere un materiale bisogna sapere quanto regge. Qui trovi le tre prove che danno i numeri usati in tutto il resto del corso: la trazione dice quanto resiste e quanto si allunga, la durezza lo stima in pochi secondi, la resilienza avverte se con il freddo e gli urti può rompersi di colpo.' },

'm2-1': { domanda: 'Come faccio a confrontare due materiali se i pezzi hanno misure diverse?', pezzi: [
 ['p', 'Prendi un filo e una sbarra dello stesso acciaio. Per spezzare la sbarra serve molta più forza, ma il materiale è lo stesso: a cambiare è solo quanta sezione lavora. Per parlare del <b>materiale</b> e non del pezzo si divide la forza per l’area su cui agisce, e l’allungamento per la lunghezza di partenza.'],
 ['f', f('σ = §f{F}{A_0}    ε = §f{l − l_0}{l_0}'), [['σ', '<b>sforzo</b> ingegneristico, in MPa'], ['F', 'forza applicata, in N'], [m('A_0'), 'sezione iniziale, in mm²'], ['ε', '<b>deformazione</b> ingegneristica, senza unità'], [m('l_0'), 'tratto utile iniziale, in mm']]],
 ['p', 'Unità comode: 1 MPa = 1 N/mm². Se usi newton e millimetri lo sforzo esce già in MPa, senza conversioni.'],
 ['fig', figDue(), 'Due provini dello stesso metallo, uno di diametro doppio. In forza e allungamento sembrano materiali diversi, in sforzo e deformazione le curve coincidono.'],
 ['h', 'La prova'],
 ['p', 'Il provino viene afferrato alle due estremità e allungato <b>a velocità costante</b>. Quindi si decide l’allungamento e si misura la forza che serve: la legge una cella di carico, mentre un estensimetro segue la distanza fra due tacche. Ecco perché la curva può scendere dopo il massimo: se fosse imposta la forza, il provino si romperebbe lì.'],
 ['fig', figProvino(), 'Il provino. Le teste sono larghe e raccordate, così la rottura avviene al centro e non nelle ganasce.'],
 ['p', 'Il tratto fra le tacche è il <b>tratto utile</b>. La sua lunghezza è fissata dalle norme, perché da essa dipende l’allungamento a rottura:'],
 ['ul', ['norma europea: ' + m('l_0 ≥ 5·d_0') + ', che per una sezione qualsiasi diventa ' + m('l_0 ≥ 5,65·§r{A_0}'), 'norma americana ASTM: ' + m('l_0 ≥ 4·d_0')]],
 ['int', 'Da dove esce 5,65? Per un cerchio ' + m('A_0 = πd²/4') + ', quindi ' + m('d = 1,128·§r{A_0}') + ' e 5 · 1,128 = 5,64. È la stessa regola scritta in modo da valere anche per i provini rettangolari.'],
 ['es', 'sforzo e deformazione', 'Un provino di diametro 10 mm e tratto utile 50 mm viene tirato con 20 kN e si allunga di 0,06 mm. Trova σ ed ε.', ['Sezione: ' + m('A_0') + ' = π · 5² = 78,54 mm². Attento: 5 è il raggio.', 'Sforzo: 20000/78,54 = 254,6 MPa.', 'Deformazione: 0,06/50 = 0,0012, cioè 0,12%.'], 'σ ≈ 255 MPa, ε = 0,0012.'],
 ['p', 'Un materiale che si rompe appena finisce il tratto elastico si dice <b>fragile</b> (vetro, diamante). Uno che prima di rompersi si deforma molto si dice <b>duttile</b> (acciaio dolce, rame).'],
 ['err', 'Usare il diametro al posto del raggio nell’area. Lo sforzo viene quattro volte più piccolo e il resto dell’esercizio crolla. Controllo rapido: l’area di un cerchio è circa 0,8 · d².'],
 ['ricorda', ['Sforzo = forza su area iniziale, deformazione = allungamento su lunghezza iniziale.', 'Si impone l’allungamento e si misura la forza.', 'N e mm danno MPa.', 'Tratto utile europeo: almeno cinque diametri.', 'Fragile: si rompe in campo elastico. Duttile: prima si deforma.']],
 ['prova', [['Perché il provino ha le teste più larghe?', 'Per concentrare lo sforzo al centro: nelle teste la sezione è maggiore, lo sforzo minore, e la rottura avviene nel tratto utile.'], ['Una barra ha sezione 50 mm² e porta 10 kN. Che sforzo ha?', '10000/50 = 200 MPa.'], ['Un provino EN ha sezione 100 mm². Quanto è lungo almeno il tratto utile?', '5,65 · √100 = 56,5 mm.']]]
] },

'm2-2': { domanda: 'Quali numeri si leggono su una curva di trazione, e che cosa ti dice ciascuno?', pezzi: [
 ['p', 'La curva di un metallo duttile racconta una storia in quattro atti. All’inizio il metallo si comporta come una molla. Poi cede e comincia a deformarsi per sempre, ma diventando più forte. A un certo punto si strozza in una zona. Infine si rompe.'],
 ['fig', figCurva(), 'In verde la zona in cui tutto il provino si allunga allo stesso modo, in arancione quella in cui la deformazione si concentra nella strizione.'],
 ['h', '1 · Il tratto dritto: E'],
 ['f', f('σ = E·ε'), [['E', '<b>modulo elastico</b> o di Young, in GPa: la pendenza della retta']]],
 ['p', 'Se togli il carico il pezzo torna com’era. La pendenza misura la <b>rigidità</b>: quanto sforzo serve per una data deformazione. Dipende dalla forza dei legami fra gli atomi, quindi trattamenti termici e piccole aggiunte di lega non la cambiano quasi. Tutti gli acciai stanno intorno a 200–210 GPa. Cala invece se la temperatura sale.'],
 ['h', '2 · Lo snervamento: Rp0,2'],
 ['p', 'Il passaggio da elastico a plastico spesso è graduale, e serve una regola uguale per tutti. Si accetta una deformazione permanente piccola, lo <b>0,2%</b>: si parte da ε = 0,002, si traccia la parallela al tratto elastico e si legge dove taglia la curva.'],
 ['fig', figRp(), 'Perché proprio una parallela: scaricando si scende lungo quella retta, quindi a sforzo zero resta lo 0,2%.'],
 ['p', 'Altri metalli, come gli acciai dolci, hanno uno snervamento netto: la curva fa un picco, scende e oscilla. Si distinguono allora un carico di snervamento <b>superiore</b> e uno <b>inferiore</b>. In ogni caso è questo il numero che si usa per dimensionare un pezzo che non deve deformarsi.'],
 ['h', '3 · Il massimo: Rm'],
 ['f', f('R_m = §f{F_{max}}{A_0}'), [[m('R_m'), '<b>carico di rottura</b>, in MPa (in inglese UTS)']]],
 ['p', 'Dal cedimento in poi il metallo si <b>incrudisce</b>: per deformarlo ancora serve più sforzo. Nello stesso tempo la sezione si assottiglia. Finché vince l’incrudimento la forza sale; quando vince l’assottigliamento la forza scende. Nel punto di pareggio comincia la <b>strizione</b>: una zona si restringe e da lì in poi si allunga solo quella.'],
 ['slide', 'A p. 22 il carico di rottura è descritto come l’ordinata del punto in cui il provino si rompe. È invece l’ordinata del <b>massimo</b>, come il libro stesso scrive bene a p. 23. La rottura avviene dopo, a uno sforzo ingegneristico più basso.'],
 ['h', '4 · Quanto si è deformato: A% e Z%'],
 ['f', f('A% = §f{l_f − l_0}{l_0}·100    Z% = §f{A_0 − A_f}{A_0}·100'), [['A%', 'allungamento percentuale a rottura'], ['Z%', 'strizione percentuale'], [m('l_f'), 'lunghezza misurata riaccostando i due pezzi'], [m('A_f'), 'sezione nel punto più stretto']]],
 ['p', 'A% somma due parti: quella uniforme, proporzionale a ' + m('l_0') + ', e quella della strizione, che è lunga più o meno sempre uguale. Con un provino corto la strizione pesa di più e A% viene maggiore. È il motivo per cui il tratto utile è standardizzato.'],
 ['es', 'la prova della lezione', 'Provino 4,8 × 15,9 mm, tratto utile 75 mm. A 4740 N è lungo 75,025 mm; forza massima 31280 N a 81,000 mm; a rottura è lungo 88,725 mm e la sezione è 3,1 × 9,8 mm. Trova E, Rm, allungamento uniforme, A% e Z%.', ['Sezione: 4,8 · 15,9 = 76,32 mm².', 'Primo punto: σ = 4740/76,32 = 62,1 MPa, ε = 0,025/75 = 0,000333. E = 62,1/0,000333 = 186486 MPa, circa 186 GPa.', 'Rm = 31280/76,32 = 409,9 MPa.', 'Allungamento uniforme: 6/75 = 0,08, cioè 8%.', 'A% = 13,725/75 = 18,3%.', 'Sezione finale 3,1 · 9,8 = 30,38 mm²; Z% = (76,32 − 30,38)/76,32 = 60,2%.'], 'E ≈ 186 GPa, Rm ≈ 410 MPa, Au = 8%, A = 18,3%, Z = 60%.'],
 ['err', 'Dire che un acciaio più resistente è anche più rigido. Rm e Rp0,2 cambiano di molto con la lega e i trattamenti, E no. Per una mensola che flette troppo serve più sezione, non un acciaio migliore.'],
 ['ricorda', ['E: pendenza iniziale, rigidità, dipende dai legami.', 'Rp0,2: parallela da 0,2%, fine dell’elastico, numero di progetto.', 'Rm: forza massima su sezione iniziale; lì comincia la strizione.', 'A% e Z%: duttilità.', 'La curva scende perché la sezione si strozza, non perché il metallo si indebolisce.']],
 ['prova', [['Un pezzo deve restare elastico. Confronti lo sforzo con Rm o con Rp0,2?', 'Con Rp0,2, diviso per un coefficiente di sicurezza.'], ['Due laboratori misurano A% sullo stesso acciaio e trovano 22% e 26%. Come è possibile?', 'Hanno usato tratti utili diversi: con quello più corto la strizione pesa di più e A% cresce.'], ['Che cosa leggi se la curva sale dritta e poi si interrompe?', 'Un materiale fragile: nessuno snervamento, nessuna strizione, A% quasi zero.']]]
] },

'm2-3': { domanda: 'Se il metallo si rinforza fino alla rottura, perché la curva scende?', pezzi: [
 ['p', 'Perché continuiamo a dividere per la sezione di partenza, mentre quella vera è diventata più piccola. Se dividi la forza per la sezione del momento ottieni lo <b>sforzo reale</b>, e la curva non scende mai.'],
 ['fig', figVera(), 'La stessa prova letta nei due modi. Fino alla strizione si passa da una all’altra con una formula; dopo bisogna misurare la sezione.'],
 ['f', f('σ_v = §f{F}{A}    ε_v = ln§f{l}{l_0}'), [[m('σ_v'), 'sforzo reale (in inglese true)'], ['A', 'sezione in quel momento'], [m('ε_v'), 'deformazione reale: somma di tanti piccoli allungamenti, ciascuno diviso per la lunghezza del momento']]],
 ['h', 'Dalla curva misurata a quella reale'],
 ['passi', 'Il passaggio, usando il volume costante', [[f('A·l = A_0·l_0'), 'Deformando plasticamente il volume non cambia: chi si allunga si assottiglia.'], [f('A = §f{A_0}{1 + ε}'), 'Perché ' + m('l = l_0(1 + ε)') + '.'], [f('σ_v = §f{F}{A} = σ(1 + ε)'), 'Lo sforzo reale è un po’ più grande.'], [f('ε_v = ln(1 + ε)'), 'La deformazione reale è un po’ più piccola.']]],
 ['p', 'Tutto questo richiede che il provino si allunghi <b>in modo uniforme</b>, quindi vale solo fino al carico massimo. Nella strizione ogni punto ha la sua sezione e la formula con ε medio non dice più nulla.'],
 ['es', 'un punto della curva', 'A σ = 480 MPa ed ε = 0,12, prima della strizione, trova i valori reali.', ['σ reale = 480 · 1,12 = 537,6 MPa.', 'ε reale = ln 1,12 = 0,1133.'], '538 MPa e 0,113.'],
 ['h', 'La legge di Hollomon'],
 ['p', 'Nel tratto plastico i dati reali seguono bene una potenza:'],
 ['f', f('σ_v = K·ε_v^n'), [['K', 'sforzo reale a deformazione 1, in MPa'], ['n', '<b>coefficiente di incrudimento</b>, di solito fra 0,1 e 0,5']]],
 ['fig', figLog(), 'Con i logaritmi la potenza diventa una retta: ' + m('ln σ_v = ln K + n·ln ε_v') + '. Bastano due punti.'],
 ['p', 'n grande vuol dire che il metallo si rinforza molto mentre si deforma. Appena una zona comincia a strozzarsi diventa più forte delle vicine, che si allungano al suo posto: la strizione arriva tardi. È quello che vuoi in una lamiera da stampare.'],
 ['int', 'Dalla condizione di forza massima si ricava una regola comoda: la strizione comincia quando la deformazione reale vale proprio n. Un acciaio con n = 0,20 si allunga in modo uniforme fino a ε reale 0,20.'],
 ['es', 'trovare K e n', 'Due punti reali della curva plastica: 350 MPa a 0,05 e 500 MPa a 0,20.', ['Dividi le due equazioni, K sparisce: 500/350 = (0,20/0,05)ⁿ.', 'n = ln(500/350)/ln(0,20/0,05) = 0,257.', 'K = 500/0,20ⁿ con n = 0,257: viene 756 MPa.'], 'n ≈ 0,26, K ≈ 756 MPa.'],
 ['h', 'Usarla: la trafilatura'],
 ['p', 'Tirare un filo attraverso un foro più piccolo lo allunga e lo incrudisce. La deformazione si ricava dalle sezioni, perché il volume è costante: ' + m('ε_v = ln(A_0/A_f) = 2·ln(d_0/d_f)') + '. Lo sforzo raggiunto è il <b>nuovo snervamento</b> del filo, e per il corso la forza è quello sforzo per la sezione <b>di uscita</b>.'],
 ['es', 'dimezzare il diametro', 'Filo di raggio 3 mm, K = 600 MPa, n = 0,22, diametro dimezzato.', ['ε reale = ln 4 = 1,386.', 'σ reale = 600 · 1,386<sup>0,22</sup> ≈ 645 MPa.', 'Sezione finale: π · 1,5² = 7,07 mm².', 'F = 645 · 7,07 ≈ 4560 N.'], 'Servono circa 4,6 kN e il filo ora si snerva a 645 MPa.'],
 ['err', 'Mettere in Hollomon i valori letti sulla curva senza convertirli. La legge vale per sforzo e deformazione <b>reali</b>: con ε = 0,22 la differenza sullo sforzo è già del 22%.'],
 ['ricorda', ['Reale: diviso per la sezione del momento.', 'Fino al massimo: σ(1 + ε) e ln(1 + ε), dal volume costante.', 'Hollomon: potenza nei valori reali, retta nei logaritmi.', 'n alto: strizione tardi, buona stampabilità.', 'Trafilatura: ε dalle sezioni, forza sulla sezione di uscita.']],
 ['prova', [['ε = 0,10: di quanto lo sforzo reale supera quello ingegneristico?', 'Del 10%: σ reale = 1,10 · σ.'], ['Un filo passa da 4 mm a 2 mm di diametro. Quanto vale ε reale?', '2 · ln 2 = 1,386.'], ['Perché dopo la strizione la formula σ(1 + ε) non vale?', 'Perché la deformazione non è più uniforme: ε medio non descrive la zona che si sta strozzando.']]]
] },

'm2-4': { domanda: 'Meglio un materiale che resiste tanto o uno che si allunga tanto?', pezzi: [
 ['p', 'Dipende. Un gancio di gru o una catena devono sopportare un sovraccarico improvviso senza spezzarsi: lì conta quanta <b>energia</b> il materiale assorbe prima di rompersi. Serve sia resistenza sia allungamento, e il prodotto dei due si vede bene: è l’area sotto la curva.'],
 ['f', f('U = ∫σ dε'), [['U', 'energia assorbita per unità di volume, in MJ/m³']]],
 ['p', 'Le unità tornano da sole: 1 MPa · 1 = 1 MJ/m³, che è anche 1 mJ/mm³. Se vuoi i joule del provino moltiplichi per il suo volume ' + m('A_0·l_0') + '.'],
 ['fig', figEnergia(), 'L’altoresistenziale ha un carico di rottura triplo ma assorbe meno energia: la sua curva è alta e stretta.'],
 ['p', 'La capacità di assorbire energia fino a rottura si chiama <b>tenacità</b>. La parte elastica, che il pezzo restituisce, è solo il triangolo iniziale:'],
 ['f', f('U_{el} = §f{R_p²}{2E}'), [[m('R_p'), 'snervamento']]],
 ['es', 'quanto è piccolo il triangolo', 'Acciaio con snervamento 500 MPa, E = 207 GPa.', ['U elastica = 500²/(2 · 207000) = 0,604 MPa, cioè 0,604 MJ/m³.', 'La parte plastica dello stesso acciaio vale decine di MJ/m³.'], 'Meno dell’1% del totale: quasi tutta l’energia va in deformazione permanente.'],
 ['h', 'Il ritorno elastico'],
 ['p', 'Se carichi oltre lo snervamento e poi togli la forza, il pezzo torna indietro solo della parte elastica. Lo scarico corre <b>parallelo</b> al primo tratto, perché E non è cambiato.'],
 ['f', f('ε_{pl} = ε_{tot} − §f{σ}{E}'), [[m('ε_{pl}'), 'deformazione che resta'], ['σ', 'sforzo nel momento dello scarico']]],
 ['fig', figScarico(), 'Si parte da 1200 MPa e 1,8%. Con E = 207 GPa tornano 0,58 punti, ne restano 1,22.'],
 ['es', 'lunghezza dopo lo scarico', 'Provino lungo 500 mm portato a 1200 MPa e deformazione 0,018. Quanto misura dopo?', ['Elastica: 1200/207000 = 0,0058.', 'Plastica: 0,018 − 0,0058 = 0,0122.', 'Allungamento che resta: 500 · 0,0122 = 6,1 mm.'], '506,1 mm.'],
 ['p', 'Se lo ricarichi, risale lungo la stessa retta e si snerva solo quando ritrova la curva: ora il suo snervamento è 1200 MPa. Hai appena visto il rafforzamento per incrudimento, che tornerà nel blocco 6. Lo stesso ritorno è il motivo per cui una lamiera piegata si riapre un poco appena esce dalla pressa.'],
 ['h', 'L’effetto della temperatura'],
 ['tab', ['', 'se T sale', 'perché'], [['E', 'cala piano', 'gli atomi vibrano di più, i legami tengono meno'], ['Rp0,2 e Rm', 'calano', 'le dislocazioni si muovono più facilmente'], ['A%', 'cresce', 'il metallo scorre invece di rompersi']]],
 ['p', 'A freddo succede il contrario: più resistente, ma meno duttile. Per alcuni acciai il cambio è brusco, ed è l’argomento della resilienza.'],
 ['slide', 'Nell’esercizio 5 di p. 53 degli Esercizi il modulo dell’acciaio è scritto 207 <b>MPa</b>. Sono 207 <b>GPa</b>: con 207 MPa la parte elastica verrebbe enorme e l’esercizio non avrebbe senso.'],
 ['err', 'Scaricare in verticale, cioè dire che resta tutta la deformazione letta sotto carico. Una parte torna sempre indietro: σ/E.'],
 ['ricorda', ['Area sotto la curva: energia per unità di volume.', 'Tenace: resistente e duttile insieme.', 'Scarico parallelo al tratto elastico.', 'Resta la deformazione totale meno σ/E.', 'Più caldo: meno resistenza, più allungamento.']],
 ['prova', [['Una gomma si allunga del 600%. È più tenace di un acciaio?', 'Non per forza: i suoi sforzi sono centinaia di volte più bassi e l’area può essere minore.'], ['Un provino è scaricato a 420 MPa con ε totale 0,012 ed E = 210 GPa. Quanto resta?', '0,012 − 420/210000 = 0,012 − 0,002 = 0,010.'], ['Perché una catena si fa in acciaio tenace e non nel più duro disponibile?', 'Deve assorbire strappi: quello durissimo si romperebbe con poca energia.']]]
] },

'm2-5': { domanda: 'Come stimi la resistenza di un pezzo finito senza distruggerlo?', pezzi: [
 ['p', 'Premi una punta molto dura sulla superficie e guardi quanto affonda. La <b>durezza</b> è la resistenza della superficie a farsi penetrare. L’impronta è piccola, la prova dura pochi secondi e il pezzo si può ancora usare.'],
 ['fig', figPenetra(), 'I tre penetratori più usati. Brinell e Vickers misurano la larghezza dell’impronta, Rockwell la profondità.'],
 ['h', 'Brinell'],
 ['p', 'Si preme una sfera e si divide il carico per la superficie della <b>calotta</b> impressa.'],
 ['f', f('HB = §f{2F}{πD(D − §r{D² − d²})}'), [['F', 'carico, in <b>kg</b>'], ['D', 'diametro della sfera, in mm'], ['d', 'diametro dell’impronta, in mm']]],
 ['ul', ['Prova normale: sfera da 10 mm, 3000 kg, 15 secondi.', 'L’impronta deve stare fra 0,25 · D e 0,50 · D, altrimenti la prova non vale.', 'Con sfere diverse si tiene uguale ' + m('F/D²') + ': 30 per gli acciai, 10 per il rame e le sue leghe.', 'Oltre 450 HB la sfera d’acciaio si deforma; con quella in carburo si arriva a 600.']],
 ['p', 'L’impronta è grande e fa la media fra zone diverse: è la prova giusta per materiali disomogenei come le ghise grigie. Per gli acciai regala anche una stima del carico di rottura:'],
 ['f', f('R_m ≈ 3,45·HB'), [[m('R_m'), 'in MPa, solo per gli acciai']]],
 ['es', 'da un’impronta a Rm', 'Acciaio, sfera da 10 mm, 3000 kg, impronta da 4,0 mm.', ['Radice: √(100 − 16) = 9,165.', 'Denominatore: π · 10 · (10 − 9,165) = 26,2 mm².', 'HB = 6000/26,23 = 228,7. Con tutte le cifre fa 228,8.', 'Rm ≈ 3,45 · 229 = 790 MPa.', 'Controllo: 4,0/10 = 0,40, dentro i limiti.'], 'HB ≈ 229, Rm ≈ 790 MPa.'],
 ['h', 'Vickers'],
 ['f', f('HV = 1,854·§f{F}{d²}'), [['F', 'carico, in kg'], ['d', 'media delle due diagonali, in mm']]],
 ['p', 'Piramide di diamante a base quadrata, angolo di <b>136°</b>. L’angolo è scelto apposta: è quello delle tangenti alla sfera Brinell quando ' + m('d = 0,375·D') + ', il centro dell’intervallo valido. Così HV e HB quasi coincidono dove la Brinell funziona. Va bene per ogni durezza e, con carichi di pochi grammi, misura perfino un singolo costituente (<b>microdurezza</b>). In cambio vuole una superficie lucidata e un microscopio.'],
 ['h', 'Rockwell e Knoop'],
 ['p', 'La <b>Rockwell</b> misura la profondità. Prima un precarico di 10 kg appoggia bene la punta, poi si aggiunge il carico vero e la macchina scrive il numero. Cono di diamante da 120° per i materiali duri (HRC), sfera per i teneri (HRB). È la più veloce e la meno precisa: basta un appoggio che cede per sbagliare. La <b>Knoop</b> usa una piramide allungata, con diagonali in rapporto 7 a 1: impronta lunga e poco profonda, adatta a strati sottili e materiali fragili.'],
 ['tab', ['prova', 'punta', 'si misura', 'quando'], [['Brinell', 'sfera', 'diametro', 'pezzi grossi, ghise'], ['Vickers', 'piramide 136°', 'diagonali', 'tutto, strati, microdurezza'], ['Rockwell', 'cono o sfera', 'profondità', 'controlli rapidi in officina'], ['Knoop', 'piramide lunga', 'diagonale lunga', 'strati sottili, fragili']]],
 ['err', 'Mettere il carico in newton nelle formule di Brinell e Vickers. Sono scritte per i chilogrammi: con i newton il numero viene quasi dieci volte più grande.'],
 ['ricorda', ['Durezza: resistenza a farsi penetrare.', 'Brinell: sfera, media su un’area grande, carico in kg.', 'Vickers: piramide a 136°, vale ovunque.', 'Rockwell: profondità, veloce.', 'Acciai: Rm ≈ 3,45 volte HB.', 'Una durezza giusta non garantisce il resto: è necessaria, non sufficiente.']],
 ['prova', [['Un acciaio ha 300 HB. Quanto vale all’incirca Rm?', '3,45 · 300 = 1035 MPa.'], ['Hai una lamiera di 0,5 mm. Quale diagonale Vickers massima puoi accettare?', 'Lo spessore deve essere almeno 1,5 volte la diagonale: 0,5/1,5 = 0,33 mm.'], ['Perché non usare la Brinell su un acciaio da 700 HB?', 'La sfera si deformerebbe e la misura sarebbe falsa: serve il diamante.']]]
] },

'm2-6': { domanda: 'Perché un acciaio buono in laboratorio può spezzarsi di colpo in inverno?', pezzi: [
 ['p', 'La trazione è lenta e il provino è liscio. Nella realtà ci sono urti, spigoli e freddo, tre cose che ostacolano la deformazione plastica. La prova di <b>resilienza</b> le mette insieme apposta: un colpo solo, su un provino intagliato, alla temperatura che vuoi.'],
 ['fig', figPendolo(), 'Il pendolo di Charpy. Senza provino risalirebbe all’altezza di partenza: quello che manca se lo è preso la rottura.'],
 ['f', f('E = m·g·(h_1 − h_2)'), [['E', 'energia assorbita, in J'], ['m', 'massa del martello'], [m('h_1, h_2'), 'altezze di partenza e di risalita']]],
 ['p', 'Il martello colpisce la faccia <b>opposta</b> all’intaglio. Per i materiali ferrosi l’energia disponibile è 296 J, per gli altri 70 J; la velocità all’urto è 5 m/s, ordini di grandezza più della trazione. In fondo all’intaglio lo sforzo tira in tre direzioni insieme e lo scorrimento è bloccato: se il materiale ha una tendenza a essere fragile, qui la mostra.'],
 ['es', 'quanto è salito', 'Pendolo da 23,7 kg che parte da 1,274 m e risale a 0,80 m.', ['Dislivello: 1,274 − 0,80 = 0,474 m.', 'E = 23,7 · 9,81 · 0,474 = 110,2 J.', 'Energia disponibile: 23,7 · 9,81 · 1,274 = 296,2 J.'], 'Il provino ha assorbito 110 J su 296.'],
 ['h', 'La transizione duttile-fragile'],
 ['p', 'Ripetendo la prova a temperature diverse, molti acciai mostrano un salto: energia alta al caldo, quasi nulla al freddo.'],
 ['fig', figTrans(), 'Due livelli e una salita. A metà strada fra 6 e 116 J ci sono 61 J: la temperatura corrispondente è quella di transizione.'],
 ['p', 'Anche la superficie rotta parla. <b>Duttile</b>: opaca, grossolana, fibrosa. <b>Fragile</b>: cristallina e lucente. In mezzo si vede un nucleo lucente circondato da una corona fibrosa.'],
 ['p', 'La temperatura di transizione (in inglese DBTT) non è un punto netto ma un intervallo. Per dare un numero serve un criterio:'],
 ['ul', ['<b>50% di cristallinità</b>: metà superficie è lucente. Ormai poco usato.', '<b>Energia media</b> fra il livello alto e quello basso. È il più usato.', '<b>Energia minima richiesta</b>, per esempio 15 J alla temperatura di esercizio. Comodo nei contratti, perché si verifica subito.']],
 ['p', 'Il numero cambia anche con la prova: un intaglio più severo, un provino più grosso o un urto più veloce spostano la curva <b>verso destra</b>, cioè verso temperature più alte. Quindi va letto come un avviso, non come un valore di progetto da portare su una struttura grande.'],
 ['slide', 'A p. 38 il libro dice che nei diagrammi si mette in ascissa l’energia e in ordinata la temperatura. È il contrario: in tutte le figure la temperatura sta in <b>ascissa</b> e l’energia in ordinata.'],
 ['int', 'Non tutti i metalli hanno la transizione. La mostrano i metalli cubici a corpo centrato, come la ferrite; quelli a facce centrate, come alluminio, rame e acciai inossidabili austenitici, restano tenaci anche a temperature bassissime. Il perché è nel blocco 6. Il libro lascia l’argomento alla frattura.'],
 ['err', 'Confrontare i joule della Charpy con l’area sotto la curva di trazione. Velocità, intaglio e stato di sforzo sono diversi: un materiale può assorbire molto in trazione e pochissimo all’urto.'],
 ['ricorda', ['Charpy: energia = peso per differenza di altezza.', '296 J per i ferrosi, 5 m/s, colpo dal lato opposto all’intaglio.', 'Freddo, intaglio e velocità spingono verso il fragile.', 'Duttile fibroso, fragile lucente.', 'Tre criteri: cristallinità, energia media, soglia.', 'Usa il materiale sopra la sua transizione.']],
 ['prova', [['Un acciaio ha transizione a 5 °C. Lo useresti per un serbatoio all’aperto in montagna?', 'No: in inverno lavorerebbe nel campo fragile.'], ['La superficie di rottura è tutta lucente e piatta. Che cosa concludi?', 'Rottura fragile, energia assorbita piccola, prova sotto la transizione.'], ['Il pendolo risale quasi all’altezza di partenza. Il materiale era tenace?', 'No, ha assorbito pochissimo: era fragile.']]]
] },

'm2-7': { domanda: 'Quando tiri un pezzo, che cosa succede di lato?', pezzi: [
 ['p', 'Tira un elastico: si allunga e si assottiglia. Succede a quasi tutti i materiali, solo che nei metalli il movimento è di pochi millesimi di millimetro.'],
 ['fig', figPoisson(), 'A sinistra la trazione: più lungo e più stretto. A destra il taglio: le facce scorrono e il quadrato diventa un rombo.'],
 ['f', f('ν = −§f{ε_{lat}}{ε_{long}}'), [['ν', '<b>coefficiente di Poisson</b>, senza unità'], [m('ε_{lat}'), 'deformazione di lato, negativa se tiri'], [m('ε_{long}'), 'deformazione lungo la forza']]],
 ['p', 'Il segno meno serve solo a far venire ν positivo. Un materiale perfettamente isotropo avrebbe 0,25; i metalli reali stanno fra 0,24 e 0,35.'],
 ['passi', 'Perché ν non supera 0,5', [[f('§f{V}{V_0} = (1 + ε)(1 − νε)²'), 'Un lato si allunga, gli altri due si accorciano.'], [f('§f{ΔV}{V_0} ≈ ε(1 − 2ν)'), 'Le deformazioni elastiche sono piccole: si tengono solo i termini in ε.'], [f('1 − 2ν ≥ 0'), 'Tirando, il volume non può diminuire: quindi ν ≤ 0,5. Con 0,5 resta costante, come quasi accade nella gomma.']]],
 ['es', 'quanto si stringe una barra', 'Barra di acciaio di diametro 20 mm a 280 MPa, E = 210 GPa, ν = 0,30.', ['ε lungo la barra: 280/210000 = 0,00133.', 'ε di lato: 0,30 · 0,00133 = 0,0004, in diminuzione.', 'Diametro: 20 · 0,0004 = 0,008 mm in meno.'], 'Si stringe di 8 millesimi di millimetro.'],
 ['h', 'Il taglio'],
 ['p', 'Se le forze scorrono parallele a due facce opposte, il pezzo non si allunga: si <b>inclina</b>. Lo sforzo di taglio τ è la forza divisa per l’area della faccia su cui striscia, la deformazione è l’angolo γ in radianti.'],
 ['f', f('τ = G·γ'), [['τ', 'sforzo di taglio, in MPa'], ['γ', 'angolo di scorrimento, in radianti (il libro lo chiama θ)'], ['G', '<b>modulo di taglio</b>, in GPa']]],
 ['p', 'In un materiale isotropo i tre numeri E, ν e G non sono indipendenti. Ne bastano due:'],
 ['f', f('G = §f{E}{2(1 + ν)}'), [['G', 'vale circa 0,4 · E']]],
 ['p', 'Con ν = 0,25 esce proprio 1/(2 · 1,25) = 0,4. Per un acciaio con E = 210 GPa e ν = 0,30: G = 210/2,6 = 80,8 GPa. Questo numero servirà per le dislocazioni, che si muovono spinte dal taglio.'],
 ['err', 'Usare queste formule in campo plastico. Con la deformazione plastica il volume resta costante e il metallo si comporta come se ν fosse 0,5, qualunque sia il suo valore elastico.'],
 ['ricorda', ['Poisson: contrazione laterale su allungamento, 0,24–0,35 nei metalli.', 'Massimo 0,5: volume costante.', 'Taglio: τ = Gγ, il pezzo si inclina.', 'Isotropo: G = E/(2(1 + ν)), circa 0,4 E.']],
 ['prova', [['Un sughero ha ν quasi zero. Perché è comodo per i tappi?', 'Spinto nel collo della bottiglia non si allarga di lato, quindi entra senza incastrarsi.'], ['Per il rame E = 110 GPa e G = 41 GPa. Quanto vale ν?', '110/(2 · 41) − 1 = 0,34.'], ['Una fibra di carbonio ha moduli diversi nelle varie direzioni. Puoi usare G = E/(2(1 + ν))?', 'No: vale solo per materiali isotropi.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
