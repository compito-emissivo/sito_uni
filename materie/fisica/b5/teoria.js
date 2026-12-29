/* Teoria del Blocco 5 di fisica · capitolo 6 (lavoro ed energia cinetica). Fonti: lezioni del prof (libro delle lezioni, p. 127-152), appunti di
 * Edoardo p. 17-19, Tipler cap. 6. Simboli degli appunti: W per il lavoro (il libro scrive L). Testi, disegni ed esempi scritti da capo: gli esempi
 * con "numeri inventati" non vengono dalle schede. Ricalcoli in tests/teoria_fisica_b5_test.js. Il capitolo 7 è in teoria_c7.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, V = T.vet, fr = T.fr, s = T.scritta, C = T.C, G = T.grafico, L = T.linea, F = T.freccia, P = T.palla, Q = T.riq, arco = T.arco, suolo = T.suolo, cassa = T.cassa, R = Math.PI / 180;
var intg = function (a, b) { return '∫<sub>' + a + '</sub><sup>' + b + '</sup> '; };

function figProiezione() {
 var q = 40 * R, l = 96;
 return T.svg(330, 160, 'Cassa tirata da una forza inclinata: lavora solo la parte orizzontale F coseno di fi, lungo lo spostamento.', suolo(10, 320, 130) + cassa(40, 92, 56, 38) + F(96, 104, 96 + l * Math.cos(q), 104 - l * Math.sin(q), C.p) + F(96, 104, 96 + l * Math.cos(q), 104, C.d) + L(96 + l * Math.cos(q), 104 - l * Math.sin(q), 96 + l * Math.cos(q), 104, C.mu, 1) + arco(96, 104, 30, 0, 40, C.tx) + s(130, 96, 'φ', {}) + s(134, 46, 'F', { c: C.p, b: 1 }) + s(178, 108, 'F cos φ: lavora', { c: C.d }) + s(178, 62, 'F sin φ: no', {}) + F(40, 146, 230, 146, C.s) + s(240, 151, 'spostamento', { c: C.s, g: 13 }));
}
function figCammini() {
 var o = [50, 160], u = 110, p = function (x, y) { return [o[0] + u * x, o[1] - u * y]; }, B = p(1, 1);
 return T.svg(330, 190, 'Tre strade dal punto A all’origine al punto B in 1, 1: prima orizzontale poi verticale, dritta in diagonale, prima verticale poi orizzontale.', F(o[0], o[1], o[0] + 150, o[1], C.mu) + F(o[0], o[1], o[0], o[1] - 145, C.mu) + L(o[0], o[1], B[0], o[1], C.p, 0, 4) + L(B[0], o[1], B[0], B[1], C.p, 0, 4) + L(o[0], o[1], B[0], B[1], C.s, 0, 4) + L(o[0], o[1], o[0], B[1], C.d, 0, 4) + L(o[0], B[1], B[0], B[1], C.d, 0, 4) + P(o[0], o[1], 6, C.tx) + P(B[0], B[1], 6, C.tx) + s(34, 176, 'A', { b: 1 }) + s(170, 46, 'B', { b: 1 }) + s(206, 72, 'F = (2y, 0)', { b: 1 }) + s(206, 98, 'sopra: 2 J', { c: C.d }) + s(206, 120, 'diagonale: 1 J', { c: C.s }) + s(206, 142, 'sotto: 0 J', { c: C.p }) + s(204, 176, 'x', { g: 13 }) + s(34, 24, 'y', { g: 13 }));
}
function figMollaArea() {
 return G({ h: 205, sx: 44, alt: 'Forza di chi allunga la molla in funzione dell’allungamento: retta che sale. Da 0 a 10 centimetri area 1,5 joule, da 10 a 20 area 4,5 joule.', x: [0, 24, 'x (cm)'], y: [0, 72, 'kx (N)'], tx: [[10, '10'], [20, '20']], ty: [[30, '30'], [60, '60']], aree: [{ f: function (x) { return 3 * x; }, da: 0, a: 10, c: C.p }, { f: function (x) { return 3 * x; }, da: 10, a: 20, c: C.d }], curve: [{ f: function (x) { return 3 * x; }, da: 0, a: 22, c: C.tx }], testi: [[6.8, 5, '1,5 J', { a: 'middle' }], [15, 18, '4,5 J', { a: 'middle' }]] });
}
function figFrenata() {
 var b = function (y, w, t, d) { return Q(10, y, w, 26, { c: C.p, f: C.p, op: 0.3 }) + s(10, y - 7, t, {}) + s(18 + w, y + 18, d, { b: 1 }); };
 return T.svg(330, 140, 'Spazio di frenata a 50 e a 100 all’ora: 14 metri contro 56, quattro volte tanto.', b(34, 58, 'a 50 km/h', '14 m') + b(98, 232, 'a 100 km/h: il doppio', '56 m'));
}
function figPotenza() {
 return G({ h: 210, sx: 44, alt: 'Velocità nel tempo: a potenza costante sale subito e poi sempre meno, a forza costante sale in linea retta. Arrivano a 100 all’ora insieme.', x: [0, 9.5, 't (s)'], y: [0, 34, 'v (m/s)'], tx: [[7.716, '7,7']], ty: [[13.9, '14'], [27.78, '28']], curve: [{ f: function (t) { return Math.sqrt(100 * t); }, da: 0, a: 8.8, c: C.d }, { f: function (t) { return 3.6 * t; }, da: 0, a: 8.8, c: C.p, tr: 1 }], seg: [[7.716, 0, 7.716, 27.78, C.mu, 1]], testi: [[0.6, 24, 'potenza costante', { c: C.d }], [4.4, 10, 'forza costante', { c: C.p }]] });
}
function figKonig() {
 var f = function (t, a, b, alt) { var X = function (v) { return Math.abs(v) * 11; }; return T.svg(190, 150, alt, s(95, 18, t, { a: 'middle', b: 1 }) + P(40, 62, 11, C.tx) + P(120, 62, 15, C.tx) + s(40, 94, '2 kg', { a: 'middle' }) + s(120, 100, '4 kg', { a: 'middle' }) + F(40 + 12, 62, 40 + 12 + X(a) * 0.7, 62, C.p) + (b ? F(120, 40, 120 - X(b), 40, C.p) : '') + s(95, 134, b ? 'K_{rel} = 16 + 8' : 'K = 36 + 0', { a: 'middle' }) + s(58, 48, String(a), { c: C.p, b: 1 }) + (b ? s(128, 44, '−2', { c: C.p, b: 1 }) : s(142, 58, 'fermo', { g: 13 }))); };
 return [f('da terra', 6, 0, 'Da terra: il corpo da 2 chili va a 6 metri al secondo, quello da 4 è fermo.'), f('dal CM (va a 2)', 4, -2, 'Dal centro di massa: il primo va a più 4, il secondo a meno 2.')];
}
function figSalto() {
 var o = function (x, y, g) { return arco(x, y - 58, 9, 0, 360, C.tx) + L(x, y - 49, x, y - 22, C.tx, 0, 3) + L(x, y - 22, x - g, y - 10, C.tx, 0, 3) + L(x - g, y - 10, x, y, C.tx, 0, 3) + P(x, y - 28, 4, C.ok); };
 return T.svg(330, 165, 'Persona che salta: piegata, in punta di piedi, in volo. Il centro di massa sale mentre i piedi restano fermi sul pavimento.', suolo(10, 320, 140) + o(60, 140, 14) + o(160, 132, 3) + L(160, 132, 160, 140, C.tx, 0, 3) + o(262, 100, 3) + F(36, 140, 36, 84, C.p) + s(14, 78, 'N', { c: C.p, b: 1 }) + s(60, 158, 'spinge', { a: 'middle', g: 13 }) + s(160, 158, 'si stacca', { a: 'middle', g: 13 }) + s(262, 158, 'in volo', { a: 'middle', g: 13 }) + s(192, 98, 'CM', { c: C.ok, b: 1 }) + F(182, 110, 182, 76, C.ok));
}

SITO.teoria('fisica', 'b5', {
'c6': { filo: 'Fin qui per trovare una velocità passavi dall’accelerazione e poi integravi. Qui l’integrale lo fai <b>una volta per tutte</b>: esce una regola che collega forza, strada e velocità e lascia fuori il tempo. Il lavoro è quanto le forze hanno dato, l’energia cinetica è quanto il corpo ha in tasca. Simboli degli appunti: W è il lavoro (il libro scrive L). Libro, p. 127–152.' },

'c6-1': { domanda: 'Tieni una valigia ferma per dieci minuti e sei distrutto. Quanto lavoro hai fatto?', pezzi: [
 ['p', 'Zero, per la fisica. I tuoi muscoli consumano energia per restare contratti, ma alla valigia non hai <b>dato</b> niente: è ferma dov’era. Lavoro vuol dire energia passata a un corpo mentre si sposta.'],
 ['h', 'Forza costante, strada dritta'],
 ['f', 'W = ' + V('F') + ' · Δ' + V('r') + ' = F d cos φ', [['φ', 'angolo fra forza e spostamento'], ['J', 'joule: 1 N per 1 m'], ['ipotesi', 'forza costante <b>e</b> tratto rettilineo']]],
 ['fig', figProiezione(), 'Conta solo la parte di forza lungo la strada. Quella perpendicolare non dà e non toglie niente.'],
 ['tab', ['φ', 'Lavoro', 'Esempio'], [['minore di 90°', 'positivo: dà energia', 'peso in discesa'], ['90°', 'zero', 'normale su un piano fermo, tensione nel pendolo'], ['maggiore di 90°', 'negativo: toglie', 'attrito in frenata, peso in salita']]],
 ['es', 'il trolley (numeri inventati)', 'Tiri con 40 N a 50° sopra l’orizzontale, per 8 m. Lavoro tuo? E della normale?', [
  'W = 40 · 8 · cos 50° = 320 · 0,6428 = 206 J.',
  'La normale è verticale, lo spostamento orizzontale: zero.'],
  '206 J e 0.'],
 ['h', 'Il caso generale: a pezzetti'],
 ['p', 'Se la forza cambia, o la strada è curva, tagli il percorso in tratti così corti che ognuno sia dritto e con forza costante. Poi sommi.'],
 ['f', 'W = ∫<sub>γ</sub> ' + V('F') + ' · d' + V('r') + ' = ∫<sub>γ</sub> (F_x dx + F_y dy + F_z dz)', [['γ', 'la strada percorsa: in generale <b>serve saperla</b>'], ['in una dimensione', 'W = ∫ F_x dx, l’area sotto il grafico con il segno']]],
 ['p', 'Per calcolarlo davvero scegli una variabile sola che descrive la strada (x, un angolo, il tempo), scrivi tutto con quella e hai un integrale normale.'],
 ['es', 'la strada conta (numeri inventati)', 'F = (2y, 0) in newton con y in metri. Vai da (0, 0) a (1, 1) per tre strade.', [
  'Prima in orizzontale (y = 0, forza zero), poi in verticale (dx = 0): W = 0.',
  'In diagonale y = x: W = ∫ 2x dx fra 0 e 1 = 1 J.',
  'Prima in verticale (dx = 0), poi in orizzontale a y = 1: W = 2 · 1 = 2 J.'],
  'Stessi estremi, tre lavori diversi: 0, 1 e 2 J.'],
 ['fig', figCammini(), 'Stessa partenza e stesso arrivo. Per questa forza il lavoro dipende da dove passi.'],
 ['p', 'Per questo negli appunti trovi δW e non dW: il lavoro non è una proprietà del punto in cui sei, è la storia di come ci sei arrivato. Per alcune forze però la strada non conta. Sono le più comode, e danno il capitolo 7.'],
 ['h', 'I lavori che userai sempre'],
 ['tab', ['Forza', 'Lavoro', 'Dipende dalla strada?'], [['peso', '−mg (y_B − y_A)', 'no'], ['molla', '½k(x_A² − x_B²)', 'no'], ['attrito dinamico', '−μ_d N s', '<b>sì</b>: s è la strada fatta'], ['normale, vincolo fisso', '0', '–']]],
 ['p', 'Nella molla x è la <b>deformazione</b>. Vicino al riposo tira poco, lontano tira tanto: prendi l’area del triangolo, da lì il ½.'],
 ['fig', figMollaArea(), 'Molla con k = 300 N/m (numeri inventati). I secondi dieci centimetri costano il triplo dei primi.'],
 ['p', 'Controllo: ½ · 300 · 0,10² = 1,5 J; ½ · 300 · 0,20² = 6 J; la differenza è 4,5 J. Attento a <b>chi</b>: questo è il lavoro di chi allunga piano. Quello della molla è l’opposto, −4,5 J.'],
 ['h', 'L’attrito può fare lavoro positivo'],
 ['p', 'Tiri un foglio con sopra un portafogli: l’attrito spinge il portafogli in avanti, e lui si muove in avanti. Lavoro positivo (libro, p. 135). Il verso dell’attrito dipende dallo scorrimento <b>fra le superfici</b>; il lavoro dallo spostamento del corpo <b>rispetto a te</b>. È negativo per forza solo se la superficie è ferma.'],
 ['err', 'Usare F d cos φ con una forza che cambia. Moltiplicare per la molla kx · x: viene il doppio del giusto. E nell’attrito mettere lo spostamento al posto della strada: andata e ritorno, spostamento zero, ma lavoro dell’attrito no.'],
 ['ricorda', ['Definizione generale e quando si riduce a F d cos φ.', 'I tre casi del segno, con un esempio.', 'Lavoro di peso, molla, attrito, normale.', 'Da dove viene il ½ della molla.', 'Perché si scrive δW.']],
 ['prova', [
  ['La Luna gira attorno alla Terra (cerchio, circa). Lavoro della gravità in un giro?', 'Zero, e zero in ogni istante: la forza è perpendicolare alla velocità.'],
  ['Porti una cassa al secondo piano dalle scale o con una rampa lunga. Il lavoro del peso cambia?', 'No, −mgh in tutti e due i casi. Cambia quello dell’attrito, se c’è.'],
  ['Ascensore che sale: la normale su di te fa lavoro?', 'Sì, positivo: il pavimento si muove. La regola «normale = zero» vale solo se il vincolo è fermo.']]]
] },

'c6-2': { domanda: 'A 100 all’ora invece che a 50, quanto spazio in più ti serve per frenare?', pezzi: [
 ['p', 'Quattro volte tanto, non due. Raddoppi la velocità ma quadruplichi l’energia da togliere, e i freni tolgono sempre la stessa quantità per metro.'],
 ['h', 'Il teorema'],
 ['f', 'W_{tot} = ΔK = ½mv_B² − ½mv_A²', [['K = ½mv²', 'energia cinetica (J), mai negativa'], ['W_{tot}', 'lavoro di <b>tutte</b> le forze, ognuno col suo segno'], ['ipotesi', 'punto materiale, massa costante, riferimento inerziale']]],
 ['passi', 'Da dove viene', [['F_x = m ' + fr('dv', 'dt') + ' = m v ' + fr('dv', 'dx'), 'seconda legge e regola della catena'], ['F_x dx = m v dv', 'l’hai già fatto nel Blocco 3 con F(x)'], [intg('x_A', 'x_B') + 'F_x dx = ' + intg('v_A', 'v_B') + 'm v dv', 'integri'], ['W = ½mv_B² − ½mv_A²', 'in più dimensioni: ' + V('F') + ' · ' + V('v') + ' = d(½mv²)/dt, stessa conclusione']]],
 ['p', 'Quindi non è una legge nuova: è F = ma già integrata. In cambio perdi qualcosa. È un numero, non un vettore: ti dice <b>quanto</b> vai veloce, non dove. E non ti dice <b>quando</b>.'],
 ['idea', 'Se nel problema compaiono velocità e posizioni ma nessun tempo, prova prima questa strada. Se chiedono un tempo o un’accelerazione, torna a F = ma.'],
 ['h', 'Il metodo'],
 ['ul', ['Scegli lo stato iniziale e quello finale.', 'Elenca tutte le forze.', 'Lavoro di ciascuna, con il segno. Molte valgono zero.', 'Somma uguale a ΔK.']],
 ['es', 'la frenata (numeri inventati)', 'Auto a 50 km/h, ruote bloccate, μ_d = 0,7. Spazio per fermarsi? E a 100 km/h?', [
  'Peso e normale: zero. Attrito: −μ_d mg d.',
  '−μ_d mg d = 0 − ½mv², quindi d = v²/(2μ_d g). La massa sparisce.',
  '50/3,6 = 13,9 m/s: d = 13,89²/(2 · 0,7 · 9,81) = 14 m.',
  '100/3,6 = 27,8 m/s: d = 27,78²/(2 · 0,7 · 9,81) = 56 m.'],
  '14 m e 56 m, senza la strada fatta prima di toccare il freno.'],
 ['fig', figFrenata(), 'Velocità doppia, spazio quadruplo.'],
 ['es', 'lo slittino (numeri inventati)', 'Pendio di 30°, lungo 10 m, μ_d = 0,1, da fermo. Velocità in fondo?', [
  'Dislivello 10 · 0,5 = 5 m. Peso: +mg · 5.',
  'Normale mg cos 30°. Attrito: −0,1 · mg · 0,8660 · 10.',
  'Dividi per m: ½v² = 9,81 · 5 − 0,1 · 9,81 · 0,8660 · 10 = 40,6.'],
  'v = √(2 · 40,55) = 9,01 m/s. Senza attrito sarebbero 9,90.'],
 ['h', 'Quando la strada è curva'],
 ['p', 'Su una pista liscia fissa la normale non lavora mai, qualunque forma abbia: conta solo il dislivello, ½mv² = mgh. Con l’attrito invece la forma torna a contare, perché N <b>dipende dalla velocità</b> (serve anche a curvare) e quindi l’attrito cambia punto per punto. In quel caso scrivi il teorema per un pezzetto, dK = δW, e ottieni un’equazione differenziale in K.'],
 ['p', 'Se le forze sono date nel <b>tempo</b> e non lungo la strada, gira il problema: trova v integrando l’accelerazione, poi W = ΔK. Spesso è molto più corto dell’integrale del lavoro (libro, p. 142).'],
 ['p', 'L’energia cinetica dipende da chi guarda: il caffè sul tavolino del treno ha K = 0 per te e tanta per chi sta sul marciapiede. Anche il lavoro cambia, e il teorema torna lo stesso in ogni riferimento inerziale. Basta non mescolarli.'],
 ['err', 'Mettere in W_{tot} una forza sola. Se sollevi una cassa a velocità costante il <b>tuo</b> lavoro è mgh, ma ΔK = 0: manca il lavoro del peso, −mgh. Oppure scrivere ΔK come ½m(v_B − v_A)²: è la differenza dei quadrati, non il quadrato della differenza.'],
 ['ricorda', ['Enunciato con le ipotesi.', 'La dimostrazione in una dimensione, con v dv/dx.', 'Quali informazioni si perdono rispetto a F = ma.', 'Lo spazio di frenata, ricavato.', 'Che cosa fai se la forza è data in funzione del tempo.']],
 ['prova', [
  ['Un corpo fa un giro di pista a velocità costante. Lavoro totale?', 'Zero: ΔK = 0. Se c’è attrito, il motore ha dato esattamente quello che l’attrito ha tolto.'],
  ['Stesso lavoro su 1 kg e su 4 kg, da fermi. Chi va più veloce?', 'Il più leggero, del doppio: v = √(2W/m).'],
  ['Da 0 a 10 m/s e da 10 a 20 m/s: stesso lavoro?', 'No, il secondo costa il triplo: 400 − 100 contro 100.']]]
] },

'c6-3': { domanda: 'Due auto uguali con lo stesso motore a tutto gas. Perché in partenza ti schiaccia al sedile e a 130 quasi non lo senti?', pezzi: [
 ['p', 'Perché il motore dà, più o meno, la stessa <b>energia al secondo</b>. Ma a velocità alta ogni secondo fai molta più strada: la stessa energia spalmata su più metri vuol dire meno forza.'],
 ['h', 'Definizione'],
 ['f', 'P = ' + fr('δW', 'dt') + ' = ' + V('F') + ' · ' + V('v'), [['P', 'potenza (watt, W = J/s)'], ['viene da', 'δW = ' + V('F') + ' · d' + V('r') + ' diviso dt'], ['media', 'P_{med} = W/Δt']]],
 ['p', 'Al contrario, il lavoro è l’area sotto P(t): W = ∫ P dt. E per la potenza di tutte le forze vale dK/dt = P_{tot}: è il teorema dell’energia cinetica scritto istante per istante.'],
 ['p', 'Occhio alle unità: 1 kWh è un’<b>energia</b>, 1000 W per 3600 s: 1000 · 3600 = 3,6 · 10⁶ J.'],
 ['es', 'le scale (numeri inventati)', '70 kg, 3 m di dislivello in 4 s. Potenza media contro il peso?', [
  'W = 70 · 9,81 · 3 = 2060 J.',
  'P = 2060/4 = 515 W.'],
  'Mezzo kilowatt. Per pochi secondi si può, per un’ora no: un ciclista allenato sta sui 250–300 W.'],
 ['h', 'A velocità costante'],
 ['p', 'La spinta pareggia le resistenze, quindi P = F_{res} v. Se la resistenza è dell’aria, kv², la potenza cresce con il <b>cubo</b>: P = kv³.'],
 ['es', 'in autostrada (numeri inventati)', 'k = 0,40 kg/m. Potenza a 130 km/h? E velocità massima con 60 kW?', [
  '130/3,6 = 36,1 m/s. Forza: 0,40 · 36,11² = 522 N.',
  'P = 521,6 · 36,11 = 18800 W.',
  'Massima: 0,40 · v³ = 60000, quindi v³ = 150000 e v = 53,1 m/s.'],
  '18,8 kW a 130; massima 191 km/h. Per raddoppiarla servirebbero 480 kW, otto volte tanto.'],
 ['p', 'L’energia per <b>chilometro</b> invece è forza per strada, quindi va con v²: è il motivo per cui un’auto elettrica fa molta meno strada a 130 che a 100. Il libro ci costruisce sopra un problema intero (p. 147).'],
 ['p', 'In salita aggiungi il peso: P = (F_{res} + mg sin θ) v. In discesa il segno cambia, e il motore può anche non servire.'],
 ['h', 'Accelerare a potenza costante'],
 ['passi', 'Da fermo, senza resistenze', [['½mv² = P t', 'tutta l’energia del motore diventa cinetica'], ['v = √(2Pt/m)', 'cresce come la radice: veloce subito, poi sempre meno'], ['F = P/v', 'la forza cala mentre v cresce'], ['x = ' + intg('0', 't') + 'v dt′ = ' + fr('2', '3') + ' v t', 'integri √t; v è quella finale']]],
 ['es', 'da 0 a 100 (numeri inventati)', '1200 kg, 60 kW costanti alle ruote, niente aria. Tempo e strada?', [
  'K finale: ½ · 1200 · 27,78² = 463000 J.',
  't = 463000/60000 = 7,72 s.',
  'x = 2/3 · 27,78 · 7,716 = 143 m.'],
  '7,7 s e 143 m.'],
 ['fig', figPotenza(), 'Stesso tempo per arrivare a 28 m/s. A potenza costante la spinta è tutta all’inizio; la retta è come sarebbe con forza costante.'],
 ['p', 'Con v = 0 la formula F = P/v dà infinito: è il modello che si rompe. Nella realtà i primi metri sono limitati dall’attrito delle gomme, non dal motore.'],
 ['p', 'Se c’è <b>anche</b> una resistenza, scrivi m dv/dt = P/v − F_{res}(v) e separi le variabili, come nel Blocco 3. La velocità limite è quella in cui P = F_{res} v.'],
 ['err', 'Usare le formule con a costante quando è costante la potenza. Se P è costante, a cala. E confondere potenza media con istantanea: P = ' + V('F') + ' · ' + V('v') + ' vale istante per istante, con la v di <b>quell’</b>istante.'],
 ['ricorda', ['Le due scritture di P e come si passa dall’una all’altra.', 'dK/dt = P_{tot}.', 'Potenza a velocità costante, con l’aria.', 'v(t) a potenza costante e da dove esce.', 'Che cos’è un kWh.']],
 ['prova', [
  ['Un pendolo passa per il punto più basso. Potenza del peso?', 'Zero: il peso è verticale, la velocità orizzontale.'],
  ['Un corpo cade da fermo senza aria. La potenza del peso?', 'mg · v = mg · gt: cresce in proporzione al tempo.'],
  ['A potenza costante, in quanto tempo passi da 14 a 28 m/s se per arrivare a 14 hai messo 2 s?', 'Altri 6: l’energia totale è quattro volte, quindi il tempo totale è 8 s.']]]
] },

'c6-4': { domanda: 'L’asfalto spinge avanti l’auto. È l’asfalto che le dà energia?', pezzi: [
 ['p', 'No. Il punto della gomma che tocca terra è <b>fermo</b> in quell’istante, quindi la forza dell’asfalto non fa lavoro. L’energia viene dal motore. Finora non te ne accorgevi perché trattavi tutto come un punto; con i corpi veri bisogna stare attenti.'],
 ['h', 'Due bilanci diversi'],
 ['f', 'energia: W_{est} + W_{int} = ΔK<br>centro di massa: ∫ ' + V('F') + '<sub>est</sub> · d' + V('r') + '<sub>CM</sub> = Δ(½Mv_{CM}²)', [['primo', 'lavori <b>veri</b>: ogni forza per lo spostamento del <b>suo</b> punto'], ['secondo', 'F = ma del CM integrata: tutte le forze esterne per lo spostamento del CM. Il libro lo chiama pseudolavoro (p. 167)']]],
 ['tab', ['Auto che parte', 'Primo bilancio', 'Secondo bilancio'], [['attrito asfalto', '0', '+F d'], ['motore', 'tutto il lavoro', 'non compare'], ['che cosa ti dà', 'da dove viene l’energia', 'la velocità del CM']]],
 ['p', 'Sono veri tutti e due. Per la velocità spesso basta il secondo; per capire chi ha consumato energia serve il primo.'],
 ['h', 'Le forze interne si cancellano, i loro lavori no'],
 ['p', 'Sono opposte, ma i due punti possono spostarsi in modo diverso. Due carrelli spinti via da una molla: partono in versi opposti e la molla fa lavoro positivo su <b>tutti e due</b>. Il lavoro interno è zero solo se la distanza fra i punti non cambia (corpo rigido, fune ideale tesa).'],
 ['es', 'il salto (numeri inventati)', '70 kg. Spingi con N = 1400 N in media mentre il CM sale di 0,40 m, poi ti stacchi. Che altezza raggiungi dal distacco?', [
  'Secondo bilancio: (1400 − 686,7) · 0,40 = 285 J, tutta energia del CM.',
  'v = √(2 · 285,3/70) = 2,86 m/s.',
  'h = 285,3/686,7 = 0,42 m.'],
  '42 cm. Il pavimento però ha fatto lavoro zero: i piedi erano fermi. L’energia è dei muscoli.'],
 ['fig', figSalto(), 'Mentre spingi il centro di massa sale e i piedi no: per questo i due bilanci danno cose diverse.'],
 ['h', 'Il teorema di König'],
 ['f', 'K = ½Mv_{CM}² + K_{rel}', [['primo pezzo', 'come se tutta la massa stesse nel CM'], ['K_{rel}', 'energia dei moti <b>visti dal CM</b>: rotazione, allontanamento, vibrazione']]],
 ['passi', 'Perché non ci sono altri pezzi', [[V('v') + '<sub>i</sub> = ' + V('v') + '<sub>CM</sub> + ' + V('v') + '′<sub>i</sub>', 'scomponi ogni velocità'], ['v_i² = v_{CM}² + v′_i² + 2 ' + V('v') + '<sub>CM</sub> · ' + V('v') + '′<sub>i</sub>', 'quadrato di una somma'], ['Σ m_i ' + V('v') + '′<sub>i</sub> = 0', 'visto dal CM, il CM è fermo: il doppio prodotto sparisce']]],
 ['es', 'due carrelli (numeri inventati)', '2 kg a 6 m/s verso 4 kg fermi. Dividi l’energia.', [
  'K = ½ · 2 · 6² = 36 J.',
  'v_{CM} = 2 · 6/(2 + 4) = 2 m/s. ½ · 6 · 2² = 12 J.',
  'Dal CM: 6 − 2 = 4 e 0 − 2 = −2 m/s. K_{rel} = ½ · 2 · 4² + ½ · 4 · 2² = 16 + 8 = 24 J.'],
  '12 + 24 = 36. Torna.'],
 ['fig', figKonig(), 'Stesso istante, due osservatori. Dal centro di massa i due corpi si muovono in versi opposti e 2 · 4 = 4 · 2.'],
 ['idea', 'Il pezzo ½Mv_{CM}² lo possono cambiare solo le forze esterne. Tutto quello che succede dentro (urti, molle, esplosioni) può toccare solo K_{rel}. È la chiave degli urti, nel Blocco 6.'],
 ['p', 'Anche il peso si semplifica: per tutto il sistema l’energia potenziale è M g h_{CM}. Per una corda o una catena basta seguire l’altezza del centro di massa.'],
 ['err', 'Calcolare il lavoro di una forza con lo spostamento del CM e poi metterlo nel bilancio dell’energia completa. Prima domanda sempre: di quanto si è spostato <b>il punto su cui agisce</b>?'],
 ['ricorda', ['I due bilanci e che cosa contiene ciascuno.', 'Perché l’attrito statico sulle ruote non fa lavoro.', 'Perché i lavori interni non si cancellano.', 'König, con la dimostrazione.', 'Energia potenziale del peso per un corpo esteso.']],
 ['prova', [
  ['Un disco gira su se stesso con il centro fermo. K?', 'Tutta K_{rel}: v_{CM} = 0 ma ogni punto si muove.'],
  ['Due pattinatori vanno insieme alla stessa velocità, senza girare. K_{rel}?', 'Zero: visti dal CM sono fermi.'],
  ['Una bomba ferma esplode. Quanto vale ½Mv_{CM}² subito dopo?', 'Zero. Tutta l’energia dell’esplosione è K_{rel}.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
