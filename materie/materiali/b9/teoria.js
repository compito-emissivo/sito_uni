/* Teoria del Blocco 9 di Materiali strutturali · capitolo 9 del libro, leghe non ferrose e designazioni (p. 204–215). Testo e disegni scritti per questo sito. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGMAT) return;
var T = g.TEORIA, P = g.PAGMAT, C = T.C, s = T.scritta, L = T.linea, F = T.freccia, f = P.F, m = P.m;
function mez(x, y, t, o) { return s(x, y, t, Object.assign({ a: 'middle' }, o)); }
/* solubilità del rame nell'alluminio (%, °C): estremi noti, punti intermedi indicativi */
var SOL = P.tr([[0.1, 20], [0.2, 200], [0.45, 300], [1.5, 400], [2.6, 450], [4.05, 500], [5.65, 548]]);
function barre(x, y, R, k, w) { return R.map(function (r, i) { var Y = y + i * 34; return s(x, Y + 16, r[0]) + T.riq(x + 82, Y + 2, r[1] * k, 20, { c: r[2], f: r[2], op: 0.35, r: 3 }) + s(x + 90 + r[1] * k, Y + 17, r[3]); }).join(''); }
function figPesi() { return T.svg(334, 246, 'Densità e massa di un pannello di pari rigidezza per quattro metalli.', s(6, 18, 'densità (g/cm³)', { b: 1 }) + barre(6, 26, [['acciaio', 7.86, C.p, '7,86'], ['titanio', 4.5, C.rv, '4,5'], ['alluminio', 2.7, C.s, '2,7'], ['magnesio', 1.74, C.ok, '1,74']], 25) + s(6, 182, 'pannello rigido uguale (acciaio 100)', { b: 1 }) + barre(6, 190, [['alluminio', 4.95, C.s, '50']], 25) + s(6, 238, 'spessore: 44% in più', { c: C.mu })); }
function figAlbero() { function k(x, y, w, a, b, c) { return T.riq(x, y, w, 46, { c: c, f: c, op: 0.15 }) + mez(x + w / 2, y + 19, a, { b: 1, c: c }) + mez(x + w / 2, y + 37, b); } return T.svg(334, 212, 'Le leghe di alluminio divise fra trattabili, solo incrudibili e da fonderia.', k(87, 4, 160, 'alluminio', 'più elementi di lega', C.tx) + F(120, 52, 60, 80, C.mu) + F(167, 52, 167, 80, C.mu) + F(214, 52, 274, 80, C.mu) + k(4, 84, 104, 'trattabili', '2, 6, 7', C.ok) + k(115, 84, 104, 'a freddo', '1, 3, 5', C.p) + k(226, 84, 104, 'fonderia', 'Al-Si', C.s) + mez(56, 152, 'tempra e poi') + mez(56, 170, 'invecchiamento') + mez(167, 152, 'solo') + mez(167, 170, 'incrudimento') + mez(278, 152, 'riempiono bene') + mez(278, 170, 'lo stampo') + mez(56, 198, 'stato T', { c: C.ok }) + mez(167, 198, 'stato H', { c: C.p }) + mez(278, 198, 'stato F o T', { c: C.s })); }
function figAlCu() { return T.grafico({ w: 334, h: 280, sx: 44, alt: 'Diagramma alluminio-rame fino al 60% di rame.', x: [0, 60, '% di Cu'], y: [0, 720, '°C'], tx: [[5.65, '5,65'], [33, '33'], [54, '54']], ty: [[200, '200'], [400, '400'], [548, '548'], [660, '660']], curve: [{ f: P.tr([[0, 660], [12, 630], [24, 585], [33, 548]]), c: C.d, da: 0, a: 33 }, { f: P.tr([[33, 548], [45, 575], [53, 590]]), c: C.d, da: 33, a: 53 }, { f: SOL, c: C.p, da: 0.1, a: 5.65 }, { f: function (x) { return 660 - 112 * x / 5.65; }, c: C.d, da: 0, a: 5.65 }], seg: [[5.65, 548, 53, 548, C.s], [53, 0, 53, 590, C.p], [55, 0, 55, 590, C.p], [53, 590, 55, 590, C.p], [4, 0, 4, 575, C.ok, 1]], punti: [[5.65, 548, C.s], [33, 548, C.s], [4, 500, C.ok]], testi: [[27, 650, 'liquido', { b: 1, c: C.d }], [11, 575, 'L + α'], [40, 602, 'L + θ', { a: 'middle' }], [22, 300, 'α + θ', { b: 1 }], [7, 480, 'lega al 4%', { c: C.ok }], [7, 440, 'tutta α sopra 500 °C', { c: C.ok }], [51.5, 200, 'θ', { a: 'end', b: 1, c: C.p }]] }); }
function figDue() { function cer(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="2"/>'; } var h = mez(84, 18, 'raffreddata piano', { b: 1, c: C.d }) + mez(250, 18, 'temprata', { b: 1, c: C.ok }) + cer(84, 82, 52, C.mu) + cer(250, 82, 52, C.mu), i, j; [[62, 56, 9], [104, 62, 8], [82, 88, 10], [54, 98, 7], [112, 102, 9], [84, 120, 7]].forEach(function (q) { h += T.palla(q[0], q[1], q[2], C.d); }); for (i = -4; i <= 4; i++) for (j = -4; j <= 4; j++) if (i * i + j * j < 18) h += T.palla(250 + i * 11, 82 + j * 11, (i * 3 + j * 5 + 40) % 7 === 0 ? 4 : 2, (i * 3 + j * 5 + 40) % 7 === 0 ? C.d : C.mu); return T.svg(334, 178, 'A sinistra poche particelle grosse di theta, a destra atomi di rame sparsi nel reticolo.', h + mez(84, 154, 'θ grossa e rada') + mez(84, 172, 'tenera') + mez(250, 154, 'rame intrappolato') + mez(250, 172, 'sovrassatura')); }
function figCiclo() { return T.svg(334, 190, 'Temperatura nel tempo: solubilizzazione, tempra e invecchiamento.', F(40, 160, 326, 160, C.tx) + F(40, 160, 40, 12, C.tx) + s(48, 20, 'T') + mez(300, 178, 'tempo') + P.rotta([[40, 156], [74, 44], [134, 44], [144, 156], [174, 156], [192, 116], [270, 116], [290, 156]], C.p, 0, 3) + L(40, 58, 176, 58, C.mu, 1) + s(182, 62, 'curva di solubilità') + mez(104, 34, '1. circa 500 °C', { c: C.s }) + s(152, 92, '2. acqua', { c: C.d }) + mez(236, 108, '3. 130–180 °C', { c: C.ok })); }
function reticolo(ox, inc) { var h = '', i, j; for (i = 0; i < 9; i++) for (j = 0; j < 9; j++) { var x = i - 4, y = j - 4, d = Math.max(Math.abs(x), Math.abs(y)); if (inc && d <= 2) continue; var k = !inc ? (d <= 1 ? 0.86 : d === 2 ? 0.93 : 0.98) : 1; h += T.palla(ox + x * 16 * k, 88 + y * 16 * k, 4, !inc && d <= 1 ? C.d : C.p); } if (inc) { for (i = -2; i <= 2; i++) for (j = -2; j <= 2; j++) { var a = 0.5, X = i * 14, Y = j * 14; if (i * i + j * j > 6) continue; h += T.palla(ox + X * Math.cos(a) - Y * Math.sin(a), 88 + X * Math.sin(a) + Y * Math.cos(a), 4.5, C.d); } } return h; }
function figCoer() { return T.svg(334, 198, 'Particella coerente con piani continui e particella incoerente con piani interrotti.', mez(84, 14, 'coerente', { b: 1, c: C.ok }) + mez(250, 14, 'incoerente', { b: 1, c: C.d }) + reticolo(84, 0) + reticolo(250, 1) + mez(84, 174, 'piani continui') + mez(84, 192, 'e tirati') + mez(250, 174, 'altro reticolo') + mez(250, 192, 'dentro il primo')); }
var CU = P.tr([[-3, 66], [-2.2, 78], [-1.4, 97], [-0.8, 104], [-0.35, 120], [0, 126], [0.4, 121], [1, 98], [1.8, 76], [2.4, 68]]);
function figPicco() { return T.grafico({ w: 334, h: 246, sx: 40, titolo: '', alt: 'Durezza contro logaritmo del tempo di invecchiamento.', x: [-3, 2.5, 'log t'], y: [40, 145, 'HV'], tx: [[-2, '1/100'], [0, 'massimo'], [2, '100']], ty: [[60, '60'], [100, '100']], curve: [{ f: CU, c: C.p, da: -3, a: 2.4 }], seg: [[0, 40, 0, 126, C.mu, 1]], punti: [[0, 126, C.s]], testi: [[-1.75, 108, 'zone GP', { a: 'middle', c: C.ok, b: 1 }], [-0.05, 133, 'θ″', { a: 'middle', c: C.s, b: 1 }], [0.85, 116, 'θ′', { c: C.s, b: 1 }], [1.85, 84, 'θ', { c: C.d, b: 1 }], [-1.6, 62, 'tagliate', { a: 'middle' }], [1.1, 62, 'aggirate', { a: 'middle' }]] }); }
function figDisl() { function fila(y, r, d, n, c) { var h = '', i; for (i = 0; i < n; i++) h += T.palla(24 + i * d, y, r, c); return h; } var a = '', i; for (i = 0; i < 4; i++) a += 'M' + (204 + i * 32) + ' 52 q 16 34 32 0 '; return T.svg(334, 128, 'Dislocazione che taglia particelle piccole e dislocazione che si curva fra particelle grandi.', mez(82, 16, 'piccole: le taglia', { b: 1, c: C.ok }) + mez(252, 16, 'grandi: le aggira', { b: 1, c: C.d }) + '<g>' + fila(56, 4, 14, 9, C.s) + '</g>' + L(14, 56, 148, 56, C.p, 0, 2.6) + '<path d="' + 'M196 56 q 28 48 56 0 q 28 48 56 0' + '" fill="none" stroke="' + C.p + '" stroke-width="2.6"/>' + T.palla(196, 54, 10, C.s) + T.palla(252, 54, 10, C.s) + T.palla(308, 54, 10, C.s) + F(82, 66, 82, 94, C.mu) + F(224, 84, 224, 104, C.mu) + mez(82, 116, 'servono più sforzi') + mez(252, 122, 'più L, meno sforzo')); }
function figRame() { function b(y, t, a, c, d, e) { return s(6, y - 8, t, { b: 1, c: c }) + T.riq(6, y, 322 * (1 - a), 26, { c: C.d, f: C.d, op: 0.3, r: 3 }) + T.riq(6 + 322 * (1 - a), y, 322 * a, 26, { c: c, f: c, op: 0.45, r: 3 }) + s(16, y + 18, 'rame') + mez(6 + 322 * (1 - a / 2), y + 18, d) + s(6, y + 44, e, { c: C.mu }); } return T.svg(334, 200, 'Composizione tipica di un bronzo e di un ottone.', b(28, 'bronzo da cuscinetti', 0.12, C.s, 'Sn', 'striscia bene, resiste, costa') + b(126, 'ottone 70–30', 0.3, C.ok, 'zinco', 'si piega e si lavora con facilità')); }
function sigla(w, Q, alt, h) { return T.svg(334, h, alt, Q.map(function (q) { return T.riq(q[0], 8, q[1], 36, { c: q[3], f: q[3], op: 0.16 }) + mez(q[0] + q[1] / 2, 33, q[2], { b: 1, c: q[3] }) + L(q[0] + q[1] / 2, 46, q[0] + q[1] / 2, q[4] - 16, q[3], 1) + mez(q[5], q[4], q[6]) + (q[7] ? mez(q[5], q[4] + 17, q[7]) : ''); }).join('')); }
function figSig1() { return sigla(334, [[62, 50, 'S', C.p, 118, 62, 'per strutture'], [122, 80, '355', C.s, 78, 162, 'snervamento', 'minimo, MPa'], [212, 60, 'J2', C.ok, 118, 262, 'almeno 27 J', 'a −20 °C']], 'La sigla S355J2 divisa in tre parti.', 146); }
function figSig2() { return sigla(334, [[52, 60, '42', C.p, 118, 62, '42/100', '0,42% di C'], [122, 90, 'CrMo', C.s, 78, 167, 'cromo, poi', 'molibdeno'], [222, 50, '4', C.ok, 118, 262, '4/4', '1% di Cr']], 'La sigla 42CrMo4 divisa in tre parti.', 146); }
function figSig3() { return sigla(334, [[44, 46, '7', C.p, 118, 58, 'serie', 'dello zinco'], [96, 46, '0', C.mu, 78, 122, 'lega', 'originale'], [148, 60, '75', C.s, 118, 178, 'quale lega', 'della serie'], [236, 54, 'T6', C.ok, 78, 263, 'temprata e', 'invecchiata']], 'La sigla 7075-T6 divisa in quattro parti.', 146); }

g.SITO.teoria('materiali', 'b9', {
'm9b': { filo: 'L’acciaio vince quasi sempre per prezzo. Questo capitolo parla dei casi in cui perde: quando serve leggerezza, corrente elettrica, resistenza alla corrosione o al caldo. Il pezzo forte è l’indurimento per precipitazione dell’alluminio, che è già uscito in una prova. In fondo impari a leggere le sigle.' },
'm9b-1': { domanda: 'Se l’acciaio costa meno, perché gli aerei non sono di acciaio?', pezzi: [
 ['p', 'Nel 2018 il mondo ha prodotto circa 1,8 miliardi di tonnellate di acciaio. L’alluminio, che è secondo, circa un ventesimo. E l’alluminio costa 3–4 volte tanto al chilo. Quindi la domanda giusta è: quando conviene lo stesso?'],
 ['h', 'Tre classi di peso'],
 ['p', 'Le leghe senza ferro si dividono prima di tutto per densità.'],
 ['tab', ['classe', 'densità (g/cm³)', 'esempi'], [['pesanti', 'vicina al ferro, 7,86', 'rame, nichel, zinco, piombo'], ['leggere', '2–5', 'alluminio 2,7, titanio 4,5'], ['ultraleggere', '1–2', 'magnesio 1,74, berillio 1,85']]],
 ['fig', figPesi(), 'In alto le densità. In basso la massa di un pannello di alluminio rigido quanto uno di acciaio che pesa 100.'],
 ['h', 'Il confronto onesto'],
 ['p', 'L’alluminio pesa un terzo dell’acciaio. Però è anche tre volte meno rigido: E vale circa 70 GPa contro 210. Se fai un tirante di alluminio con la stessa rigidezza, la sezione deve triplicare. Il vantaggio sparisce.'],
 ['f', f('§f{m_2}{m_1} = §f{ρ_2·E_1}{ρ_1·E_2}'), [['m', 'massa del tirante'], ['ρ', 'densità'], ['E', 'modulo elastico; 1 = acciaio, 2 = alluminio']]],
 ['p', 'In **flessione** cambia tutto. La rigidezza di una lastra va con E·h³: lo spessore conta al cubo. Per compensare un E tre volte più piccolo basta il 44% di spessore in più.'],
 ['f', f('§f{m_2}{m_1} = §f{ρ_2}{ρ_1}·(§f{E_1}{E_2})^{1/3}'), [['h', 'lo spessore, che cresce di (E₁/E₂) alla un terzo']]],
 ['es', 'Tirante e pannello', 'Due pezzi di acciaio da 10 kg: un tirante e un pannello inflesso. Li rifai in alluminio con la stessa rigidezza. Quanto pesano? (E 210 e 70 GPa, ρ 7,86 e 2,70 g/cm³)', ['Tirante: 10 · (2,70 · 210)/(7,86 · 70) = 10,31 kg. Nessun guadagno.', 'Pannello, spessore: radice cubica di 3, circa 1,442 volte.', 'Massa: 10 · 1,442 · 2,70/7,86 = 4,953 kg.'], '10,3 kg il tirante, 5,0 kg il pannello'],
 ['p', 'Fusoliere, carrozzerie e telai lavorano soprattutto a flessione e instabilità. Ecco perché lì l’alluminio vince.'],
 ['idea', 'Un materiale non è “leggero” da solo. Lo è per un certo lavoro: guarda sempre che cosa deve restare uguale.'],
 ['h', 'Gli altri motivi'],
 ['ul', ['**Conducibilità.** Il rame porta la corrente molto meglio dell’acciaio.', '**Corrosione.** Alluminio e titanio si coprono da soli di un ossido che li protegge.', '**Caldo.** Le leghe di nichel reggono dove un acciaio normale si affloscia.']],
 ['err', 'Dire che l’alluminio è “meno resistente” e fermarsi lì. Le leghe migliori superano i 500 MPa, più di molti acciai da costruzione. Quello che resta basso, in ogni lega di alluminio, è il modulo elastico.'],
 ['ricorda', ['Alluminio: ρ ed E circa un terzo dell’acciaio.', 'In trazione, a pari rigidezza, nessun guadagno di peso. In flessione circa metà.', 'Le leghe non ferrose costano di più: servono per un motivo preciso.']],
 ['prova', [['Il titanio ha ρ 4,5 e E circa 110 GPa. Conviene per un tirante rigido?', 'E/ρ = 110/4,5 = 24,4. L’acciaio ha 210/7,86 = 26,7. No, per la sola rigidezza non conviene: conviene per la resistenza.'], ['In quale classe metti il magnesio?', 'Ultraleggere, 1,74 g/cm³.']]]
] },
'm9b-2': { domanda: 'Che cosa si aggiunge all’alluminio, e perché?', pezzi: [
 ['p', 'L’alluminio puro è quello della carta da cucina: non arrugginisce, conduce bene, si piega con due dita. Per farci una struttura è troppo tenero. E non si può temprare come un acciaio, perché il suo reticolo è CFC a tutte le temperature, fino alla fusione a 660 °C: non c’è nessuna martensite da ottenere.'],
 ['p', 'Restano due strade per indurirlo: deformarlo a freddo, oppure farci nascere dentro **particelle piccolissime**. Quale delle due dipende dagli elementi che aggiungi.'],
 ['fig', figAlbero(), 'Le tre famiglie. I numeri sono le serie, che ritrovi nell’unità 7.'],
 ['h', 'Un elemento, un effetto'],
 ['tab', ['elemento', 'che cosa porta'], [['rame', 'resistenza, per precipitazione'], ['silicio', 'colabilità e resistenza'], ['magnesio', 'resistenza alla corrosione, lavorabilità'], ['magnesio + silicio', 'precipita Mg₂Si: media resistenza, buoni profilati'], ['zinco', 'le resistenze più alte'], ['manganese', 'buona resistenza e buona deformabilità'], ['litio', 'meno densità'], ['stagno', 'poco attrito']]],
 ['h', 'Trattabili'],
 ['p', 'Rame, zinco e la coppia magnesio-silicio si sciolgono bene a caldo e male a freddo. È la condizione per l’**indurimento per precipitazione**, che vedi nelle prossime due unità. Ali, telai, bielle leggere: sono quasi sempre in queste leghe.'],
 ['h', 'Non trattabili'],
 ['p', 'L’alluminio puro, quello con manganese e quello con magnesio si rinforzano solo **incrudendoli**. Li lamini a freddo e le dislocazioni si moltiplicano. Lattine, pentole, scafi di barche. Un vantaggio: se li saldi non rovini un trattamento termico, perdi solo l’incrudimento vicino al cordone.'],
 ['h', 'Da fonderia'],
 ['p', 'Il silicio forma con l’alluminio un eutettico intorno al 12%, che fonde a circa 577 °C. Vicino a quella composizione la lega cola bene e si ritira poco. Per questo blocchi motore e cerchi sono Al-Si.'],
 ['es', 'Tre pezzi, tre leghe', 'Che famiglia scegli per: una scatola del cambio pressofusa, il longherone di un’ala, il serbatoio di una barca?', ['Scatola: forma complicata, fatta colando. Serve colabilità: Al-Si.', 'Longherone: serve la resistenza più alta con poco peso. Trattabile: Al-Cu o Al-Zn.', 'Serbatoio in mare: conta la corrosione, e va saldato. Al-Mg, non trattabile.'], 'Al-Si, Al-Zn o Al-Cu, Al-Mg'],
 ['err', 'Pensare che un trattamento T6 funzioni su ogni lega. Se scaldi e raffreddi in acqua una lega Al-Mg incrudita, ottieni il contrario: ricristallizza e diventa tenera.'],
 ['int', 'L’alluminio primario si ricava dalla bauxite con un’elettrolisi ad alta temperatura, e la corrente costa. Rifondere un rottame richiede circa il 5% di quell’energia: per questo l’alluminio si ricicla tanto.'],
 ['ricorda', ['Trattabili: Cu, Zn, Mg con Si. Precipitazione.', 'Non trattabili: puro, Mn, Mg. Incrudimento.', 'Fonderia: Si, che dà colabilità.']],
 ['prova', [['Perché l’alluminio non si può temprare come un acciaio?', 'Non cambia reticolo: è CFC a ogni temperatura. Niente austenite, niente martensite.'], ['Una lattina deve essere imbutita. Che lega usi?', 'Al-Mn o Al-Mg: si deformano bene e intanto si incrudiscono.'], ['Quale elemento rende l’alluminio ancora più leggero?', 'Il litio.']]]
] },
'm9b-3': { domanda: 'Come si intrappola il rame nell’alluminio?', pezzi: [
 ['p', 'Nel 1906 si notò una cosa strana. Una lega di alluminio con un po’ di rame, scaldata e raffreddata in acqua, diventava più dura **stando ferma sul tavolo**, giorno dopo giorno. Quella lega si chiamò duralluminio. Per capire perché, si parte dal diagramma.'],
 ['fig', figAlCu(), 'Diagramma Al-Cu, parte ricca di alluminio. La linea verde è una lega con il 4% di rame. Le curve fra i punti segnati sono indicative.'],
 ['h', 'La curva che conta'],
 ['p', 'Guarda il bordo azzurro a sinistra: è la **curva di solubilità**. A 548 °C l’alluminio scioglie il 5,65% di rame. A temperatura ambiente, circa lo 0,1%. È come lo zucchero nel tè: tanto a caldo, poco a freddo.'],
 ['p', 'La lega al 4% a 500 °C diventa tutta α, una fase sola. A temperatura ambiente, in equilibrio, vorrebbe essere α quasi pura più particelle di **θ**, il composto CuAl₂.'],
 ['f', f('v_θ = §f{C_0 − C_α}{C_θ − C_α}'), [['C₀', 'rame nella lega (%)'], ['C_α', 'rame che resta in α, circa 0,1%'], ['C_θ', 'rame in θ, circa 54%']]],
 ['es', 'Quanta θ in una lega al 4%', 'Lega Al con il 4,0% di Cu, raffreddata piano fino a temperatura ambiente. Quanto rame c’è in θ e quanta θ si forma?', ['In CuAl₂ ci sono un atomo di rame (63,5) e due di alluminio (27,0): 63,5/(63,5 + 2 · 27,0) = 0,540. Il 54% in peso.', 'Leva: v_θ = (4,0 − 0,1)/(54 − 0,1) = 0,0724.'], 'il 7,2% in peso è θ, il resto è α'],
 ['h', 'Due modi di scendere'],
 ['fig', figDue(), 'La stessa lega. Schema: a destra i punti grandi sono atomi di rame in mezzo all’alluminio.'],
 ['ul', ['**Piano.** Il rame ha tempo: si raduna in poche particelle grosse di θ. Sono lontane fra loro, le dislocazioni ci passano in mezzo. Lega tenera.', '**Di colpo, in acqua.** Il rame non fa in tempo a uscire. Resta sparso nell’alluminio: è una **soluzione solida sovrassatura**. Più resistente di prima, e ancora duttile.']],
 ['p', 'Il trattamento completo ha tre passi.'],
 ['fig', figCiclo(), 'Il ciclo: 1 solubilizzazione, 2 tempra, 3 invecchiamento.'],
 ['h', 'Quanto scaldare'],
 ['p', 'Abbastanza da superare la curva di solubilità, ma senza arrivare a fondere. Per la lega al 4% la finestra va da circa 500 a circa 570 °C. Nella pratica si resta nella parte bassa: se nel getto sono rimaste zone ricche di rame, a 548 °C lì l’eutettico fonde e il pezzo è da buttare.'],
 ['err', 'Credere che la tempra di soluzione sia come quella dell’acciaio. Il nome è lo stesso, il risultato no. L’acciaio temprato è durissimo e fragile e poi lo ammorbidisci un po’ col rinvenimento. L’alluminio temprato è ancora tenero, e si indurisce **dopo**.'],
 ['ricorda', ['Serve una solubilità che cala con la temperatura.', 'Solubilizzazione circa 500 °C, poi acqua: soluzione sovrassatura.', 'θ = CuAl₂, circa 54% di rame.']],
 ['prova', [['Una lega con l’8% di rame si può solubilizzare del tutto?', 'No. Supera il 5,65%: resta sempre un po’ di θ grossa.'], ['Se la solubilità non cambiasse con la temperatura, che cosa succederebbe dopo la tempra?', 'Niente: il rame starebbe bene dov’è e non precipiterebbe.']]]
] },
'm9b-4': { domanda: 'Perché la lega diventa dura, e poi torna tenera?', pezzi: [
 ['p', 'Hai una lega sovrassatura. Il rame vuole uscire dall’alluminio, ma a temperatura ambiente gli atomi si muovono pianissimo. Se la scaldi un po’, fra 130 e 180 °C, gli dai la spinta che manca. Si chiama **invecchiamento artificiale**. Se aspetti a temperatura ambiente è **naturale**.'],
 ['h', 'Quattro tappe'],
 ['p', 'Il rame non forma subito θ. Costruire un reticolo nuovo dentro un altro costa energia di superficie, quindi passa da forme intermedie, che costano meno.'],
 ['tab', ['tappa', 'che cos’è', 'legame con la matrice'], [['zone GP', 'gruppetti di atomi di rame', 'coerenti'], ['θ″', 'precipitati piccoli, tetragonali', 'coerenti, reticolo molto tirato'], ['θ′', 'precipitati più grandi', 'in parte coerenti'], ['θ', 'CuAl₂ di equilibrio', 'incoerenti']]],
 ['p', 'GP sta per Guinier-Preston, i due che le scoprirono con i raggi X. Sono così piccole che al microscopio ottico non si vedono.'],
 ['fig', figCoer(), 'Schema. A sinistra i piani di atomi attraversano la particella, a destra si interrompono.'],
 ['p', '**Coerente** vuol dire che i piani di atomi continuano dentro la particella. Ma gli atomi di rame sono più piccoli: i piani si piegano per adattarsi, e tutto il reticolo intorno resta in tensione. Una dislocazione che passa di lì trova una zona accidentata, molto più larga della particella stessa.'],
 ['h', 'La curva con il massimo'],
 ['fig', figPicco(), 'Andamento tipico. Il tempo è misurato rispetto al massimo. Durezze indicative.'],
 ['p', 'Perché sale e poi scende? Le dislocazioni hanno due modi di passare.'],
 ['fig', figDisl(), 'Taglio e aggiramento. Con particelle grandi e rade la dislocazione si incurva e passa in mezzo.'],
 ['ul', ['**Tagliare la particella.** Più è grande, più è difficile. All’inizio la durezza sale.', '**Aggirarla.** Più le particelle sono lontane, più è facile. Quando crescono si diradano, perché il rame totale è sempre quello.']],
 ['p', 'La dislocazione sceglie la via più comoda. Il massimo è nel punto in cui le due vie costano uguale: di solito con θ″ e un po’ di θ′. Dopo si parla di **sovrainvecchiamento**.'],
 ['f', f('τ ≈ §f{G·b}{L}'), [['τ', 'tensione in più per aggirare'], ['G', 'modulo di taglio, circa 26 GPa per l’alluminio'], ['b', 'vettore di Burgers, 0,286 nm'], ['L', 'distanza fra le particelle']]],
 ['p', 'Con L = 50 nm: τ ≈ 26000 · 0,286/50 = 148,7 MPa. Con L = 200 nm: 26000 · 0,286/200 = 37,2 MPa.'],
 ['h', 'Più caldo o più freddo?'],
 ['p', 'Più caldo è più veloce, ma il massimo è più basso: nascono meno particelle, e più grandi. Il tempo segue la diffusione.'],
 ['f', f('t_2 = t_1·e^{§f{Q}{R}·(§f{1}{T_2} − §f{1}{T_1})}'), [['t₁, t₂', 'tempi per arrivare allo stesso stadio'], ['Q', 'energia di attivazione della diffusione'], ['T', 'temperature in kelvin']]],
 ['es', 'Da 180 a 150 °C', 'A 180 °C il massimo arriva in 8 ore. Con Q = 130 kJ/mol, quanto serve a 150 °C?', ['T₁ = 453 K, T₂ = 423 K.', '1/423 − 1/453 = 0,00015656 (1/K).', 'Esponente: 130000 · 0,00015656/8,314 = 2,448.', 'e alla 2,448 fa circa 11,6. Tempo: 8 · 11,6 = 92,8 ore.'], 'circa 93 ore, quasi quattro giorni'],
 ['err', 'Usare un pezzo in lega 2xxx o 7xxx vicino a una fonte di calore. A 200 °C continua a invecchiare da solo: dopo un po’ ha superato il massimo e la resistenza non torna più, se non rifacendo tutto dalla solubilizzazione.'],
 ['int', 'A volte si va apposta un po’ oltre il massimo. Si perde qualche MPa, ma la lega resiste meglio alla corrosione sotto sforzo. È lo stato T7.'],
 ['ricorda', ['Zone GP → θ″ → θ′ → θ.', 'Durezza massima: θ″, in parte θ′.', 'Prima le dislocazioni tagliano, poi aggirano: τ ≈ G·b/L.', 'Più caldo: massimo prima, ma più basso.']],
 ['prova', [['La quantità di precipitato dopo il massimo cala?', 'No, resta circa la stessa. Cala il numero di particelle, e cresce la distanza.'], ['Come recuperi una lega sovrainvecchiata?', 'Rifai tutto: solubilizzazione, tempra, invecchiamento giusto.'], ['Perché i rivetti in duralluminio si tenevano in frigo dopo la tempra?', 'Per rallentare l’invecchiamento naturale: restano teneri finché non li ribatti.']]]
] },
'm9b-5': { domanda: 'Perché un rubinetto è di ottone e una bronzina di bronzo?', pezzi: [
 ['p', 'Il rame è il primo metallo che l’uomo ha usato: si trovava già puro in natura. Oggi quello puro serve per i cavi, perché conduce benissimo. Come materiale da struttura si usa in lega, e le famiglie sono due.'],
 ['fig', figRame(), 'Due composizioni tipiche, in peso.'],
 ['tab', ['', 'bronzo', 'ottone'], [['elemento', 'stagno, 2–30%', 'zinco, fino al 45%'], ['punto forte', 'poco attrito, resiste alla corrosione', 'si lavora con facilità'], ['costo', 'molto alto', 'più basso'], ['usi', 'bronzine, valvole, campane, statue', 'rubinetti, viti, bossoli, contatti']]],
 ['p', 'Il bronzo striscia bene contro l’acciaio e si consuma al posto suo: per questo i cuscinetti a strisciamento si chiamano **bronzine**. L’ottone si stampa, si trafila e si tornisce facilmente, e lo zinco costa poco.'],
 ['p', 'Se aggiungi un terzo elemento hai un bronzo **ternario** o un ottone **speciale**. Il piombo, per esempio, spezza il truciolo e aiuta la lavorazione.'],
 ['slide', 'A p. 209 il libro definisce gli ottoni come leghe Cu-Zn, ma due righe dopo scrive “ottoni binari (solo Cu-Sn)”. È un refuso: Cu-Sn è il bronzo. L’ottone binario è solo rame e zinco.'],
 ['h', 'Titanio'],
 ['p', 'Densità 4,5, resistenza da acciaio buono, corrosione quasi nulla in acqua di mare e nel corpo umano. Costa molto e si lavora male. Aerei, protesi, scambiatori.'],
 ['h', 'Magnesio'],
 ['p', 'È il metallo da struttura più leggero, 1,74 g/cm³. Si cola bene. Scatole, volanti, parti di elicotteri. Il suo reticolo è esagonale, quindi a freddo si deforma poco.'],
 ['h', 'Nichel: le superleghe'],
 ['p', 'Tengono la resistenza vicino ai 1000 °C, dove quasi tutto il resto si affloscia o brucia. Le palette delle turbine sono fatte così. Le ritrovi nel blocco sul creep: la DS CM 247 LC delle prove d’esame è una di queste.'],
 ['es', 'Quanto pesa la differenza', 'Una flangia da 500 cm³: quanto pesa in ottone (8,5 g/cm³), in titanio (4,5) e in magnesio (1,74)?', ['Ottone: 500 · 8,5/1000 = 4,25 kg.', 'Titanio: 500 · 4,5/1000 = 2,25 kg.', 'Magnesio: 500 · 1,74/1000 = 0,87 kg.'], '4,25 kg, 2,25 kg e 0,87 kg, ma con rigidezze molto diverse'],
 ['err', 'Scambiare i due nomi. Un aiuto: ottone e zinco stanno nei pezzi comuni di casa, bronzo e stagno nelle campane e nelle statue.'],
 ['ricorda', ['Bronzo = rame + stagno. Ottone = rame + zinco.', 'Bronzo per strisciare, ottone per lavorare in serie.', 'Titanio: resistente e leggero. Magnesio: leggerissimo. Nichel: per il caldo.']],
 ['prova', [['Una lega ha l’88% di rame e il 12% di stagno. Come si chiama?', 'Bronzo binario.'], ['Perché per i cavi si usa rame puro e non bronzo?', 'Ogni atomo estraneo disturba gli elettroni: la conducibilità cala molto.'], ['Quale lega per una paletta a 900 °C?', 'Una superlega di nichel.']]]
] },
'm9b-6': { domanda: 'Che cosa ti sta dicendo la sigla di un acciaio?', pezzi: [
 ['p', 'La sigla di un acciaio risponde a una di due domande: **che cosa sa fare** oppure **che cosa c’è dentro**. La norma EN 10027-1 le tiene separate in due gruppi.'],
 ['h', 'Gruppo I: che cosa sa fare'],
 ['fig', figSig1(), 'S355J2: un acciaio da carpenteria.'],
 ['p', 'La prima lettera è l’impiego. S strutture, P recipienti in pressione, L tubi, E costruzioni meccaniche, B cemento armato: dopo viene lo **snervamento minimo** in MPa. Per Y (cemento precompresso) e R (rotaie) si indica invece la rottura. Una G davanti a tutto vuol dire che è un getto.'],
 ['p', 'Dopo il numero c’è la resilienza: una lettera per l’energia, un segno per la temperatura.'],
 ['tab', ['', 'R: +20 °C', '0: 0 °C', '2: −20 °C'], [['J: 27 J', 'JR', 'J0', 'J2'], ['K: 40 J', 'KR', 'K0', 'K2'], ['L: 60 J', 'LR', 'L0', 'L2']]],
 ['slide', 'A p. 211 la tabella scrive JR sia per +20 sia per −20 °C (e lo stesso per KR e LR): le righe a −20 °C dovrebbero essere J2, K2 e L2. Nell’esempio sotto, “S 355 JR G2” è spiegato con “235 carico unitario = 355 MPa” e “−20 °C”. Quello giusto è: snervamento minimo 355 MPa e, con JR, 27 J a +20 °C.'],
 ['p', 'Questi acciai si usano di norma come arrivano, senza trattamenti termici. Al progettista importa che reggano, non la ricetta.'],
 ['h', 'Gruppo II: che cosa c’è dentro'],
 ['fig', figSig2(), '42CrMo4: il classico acciaio da bonifica.'],
 ['p', 'Qui il pezzo verrà temprato, quindi serve sapere la composizione. Prima il carbonio per 100. Poi gli elementi, dal più abbondante. Poi i loro numeri, ma moltiplicati per un fattore, così restano interi.'],
 ['tab', ['fattore', 'elementi'], [['4', 'Cr, Co, Mn, Ni, Si, W'], ['10', 'Al, Be, Cu, Mo, Nb, Pb, Ta, Ti, V, Zr'], ['100', 'Ce, N, P, S']]],
 ['f', f('%X = §f{§t{numero}}{§t{fattore}}'), [['%X', 'percentuale dell’elemento'], ['numero', 'quello scritto dopo i simboli']]],
 ['p', 'Se i numeri sono meno degli elementi, valgono per i primi. In 40NiCrMo7 il 7 è del nichel: 7/4 = 1,75%. Cromo e molibdeno ci sono, ma la quantità non è scritta.'],
 ['ul', ['**C40**: solo carbonio, 0,40%.', '**X5CrNi18–10**: la X avvisa che un elemento supera il 5%. Da qui in poi le percentuali sono vere: 0,05% di C, 18% di Cr, 10% di Ni.', '**HS 6–5–2–5**: acciaio rapido per utensili. Nell’ordine W, Mo, V, Co: 6%, 5%, 2%, 5%.']],
 ['es', 'Tre sigle dal libro (Es. p. 32–33, es. 2.1.17)', 'Leggi 48Si7, 9SMn32 e X102CrMo17.', ['48Si7: carbonio 48/100 = 0,48%, silicio 7/4 = 1,75%. Per molle.', '9SMn32: carbonio 9/100 = 0,09%, zolfo 32/100 = 0,32%. Automatico: i solfuri di manganese spezzano il truciolo.', 'X102CrMo17: carbonio 102/100 = 1,02%, cromo 17% vero. Inox martensitico, per lame.'], 'molle, viti al tornio, coltelli'],
 ['slide', 'Per 48Si7 la soluzione dell’esercizio 2.1.17 consiglia un rinvenimento a 150–200 °C. A p. 193, però, lo stesso libro mette le molle fra 400 e 500 °C. Il valore usuale per le molle è il secondo: a 200 °C l’acciaio resta troppo fragile per lavorare a fatica.'],
 ['h', 'I numeri 1.XXYY'],
 ['p', 'La EN 10027-2 dà a ogni acciaio anche un numero: 1 per acciaio, due cifre di gruppo, due progressive. X5CrNi18–10 è 1.4301. È comodo per i magazzini, ma guardandolo non capisci niente della composizione.'],
 ['err', 'Applicare il fattore 4 a una sigla con la X. In X5CrNi18–10 il cromo è il 18%, non il 4,5%.'],
 ['ricorda', ['Gruppo I: lettera, snervamento, resilienza. S355J2.', 'Gruppo II: carbonio per 100, elementi, numeri con fattore 4, 10 o 100.', 'X: percentuali vere. HS: W, Mo, V, Co.', 'JR +20 °C, J0 0 °C, J2 −20 °C, sempre 27 J.']],
 ['prova', [['Leggi S235J0.', 'Strutturale, snervamento minimo 235 MPa, 27 J a 0 °C.'], ['Acciaio con lo 0,30% di C, l’1% di Cr e un po’ di Mo: sigla?', '30CrMo4.'], ['Quanto vanadio in HS 18–0–1–10?', 'L’1%. Gli altri: W 18%, Mo 0, Co 10%.']]]
] },
'm9b-7': { domanda: 'Che cosa vuol dire 7075-T6?', pezzi: [
 ['p', 'Sui datasheet troverai spesso sigle americane. Per l’alluminio sono quelle usate da tutti.'],
 ['h', 'Acciai: la sigla AISI'],
 ['p', 'Quattro cifre. Le prime due dicono la famiglia, le ultime due il carbonio per 100. Per gli inox le cifre sono tre e il carbonio non si legge.'],
 ['tab', ['AISI', 'che cos’è', 'europeo'], [['1040', 'solo carbonio, 0,40%', 'C40'], ['4140', 'cromo e molibdeno, 0,40%', '42CrMo4, simile'], ['4340', 'nichel, cromo, molibdeno, 0,40%', '40NiCrMo7'], ['304', 'inox austenitico', 'X5CrNi18–10'], ['321', 'inox austenitico con titanio', 'X6CrNiTi18–10'], ['440C', 'inox martensitico', 'X105CrMo17']]],
 ['slide', 'A p. 213 il libro abbina AISI 4340 a “50NiCrMo7”. Le ultime due cifre dicono 0,40% di carbonio, quindi la sigla coerente è 40NiCrMo7. E nell’esercizio 2.1.17 il testo chiede “AISI 421”, ma la soluzione parla di AISI 321, l’austenitico al titanio: il testo ha un refuso.'],
 ['h', 'Alluminio: quattro cifre e un trattino'],
 ['fig', figSig3(), '7075-T6, una delle leghe più resistenti.'],
 ['p', 'La prima cifra è la **serie**, cioè l’elemento principale.'],
 ['tab', ['serie', 'elemento', 'si indurisce con'], [['1xxx', 'niente, Al almeno 99,00%', 'incrudimento'], ['2xxx', 'rame', 'precipitazione'], ['3xxx', 'manganese', 'incrudimento'], ['4xxx', 'silicio', 'di solito non si tratta'], ['5xxx', 'magnesio', 'incrudimento'], ['6xxx', 'magnesio e silicio', 'precipitazione'], ['7xxx', 'zinco', 'precipitazione'], ['8xxx', 'altri, per esempio litio', 'dipende']]],
 ['p', 'La seconda cifra è zero per la lega originale, da 1 a 9 per le sue varianti. Le ultime due indicano quale lega è. Solo nella serie 1 hanno un significato numerico: 1060 vuol dire 99,60% di alluminio.'],
 ['p', 'Le leghe da **fonderia** hanno un punto: A356.0 è Al-Si con circa il 7% di silicio e un po’ di magnesio.'],
 ['h', 'Dopo il trattino: la storia del pezzo'],
 ['ul', ['**F**: come esce dalla lavorazione, nessuna garanzia.', '**O**: ricotto, il più tenero.', '**H**: incrudito. H1 e basta, H2 poi ricotto un po’, H3 stabilizzato. La seconda cifra è quanto: 8 massimo, 4 metà, 2 un quarto.', '**W**: temprato, sta ancora invecchiando a temperatura ambiente.', '**T**: trattato e stabile, con un numero da 1 a 10.']],
 ['tab', ['stato', 'dopo la tempra'], [['T3', 'incrudito, invecchiato naturalmente'], ['T4', 'invecchiato naturalmente'], ['T6', 'invecchiato in forno, vicino al massimo'], ['T7', 'sovrainvecchiato, più stabile'], ['T8', 'incrudito, poi invecchiato in forno']]],
 ['es', 'Leggere tre leghe', 'Che cosa sono 2024-T3, 5083-H12 e 6061-T6?', ['2024-T3: serie del rame. Solubilizzata, temprata, incrudita, invecchiata a temperatura ambiente. Fusoliere.', '5083-H12: serie del magnesio, solo incrudita a un quarto. Barche.', '6061-T6: magnesio e silicio, invecchiata in forno: precipita Mg₂Si. Profilati, telai.'], 'due trattabili, una no'],
 ['err', 'Scrivere una sigla impossibile, come 5083-T6 o 3003-T6. Le serie 1, 3 e 5 non si induriscono per precipitazione: dopo il trattino ci va una H.'],
 ['int', 'Il libro chiama “ricotto” il primo passo di T1, T2, T5 e T10. Nella norma quel passo è un raffreddamento veloce direttamente dalla temperatura di lavorazione, per esempio all’uscita dall’estrusore: si salta la solubilizzazione separata.'],
 ['ricorda', ['AISI: ultime due cifre = carbonio per 100. 3xx inox austenitico.', 'Alluminio: 2 Cu, 3 Mn, 4 Si, 5 Mg, 6 Mg e Si, 7 Zn.', 'O tenero, H incrudito, T4 naturale, T6 in forno.']],
 ['prova', [['Quanto carbonio ha AISI 1020?', '0,20%.'], ['Che cosa cambia fra 6061-O e 6061-T6?', 'La composizione è la stessa. O è ricotta e tenera, T6 è temprata e invecchiata: molto più resistente.'], ['Una lega 3003 va rinforzata: H14 o T6?', 'H14. La serie 3 si rinforza solo incrudendo.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
