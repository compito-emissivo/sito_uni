/* Teoria del Blocco 2 · dispensa 6 (legame di valenza e ibridazione), 39 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d6_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

/* righe di caselle: [etichetta, [[nome, 'ud u u .', colore]]] */
function cas(alt, R) {
 var h = '', y = 26, i, x;
 R.forEach(function (r) {
  h += s(8, y, r[0], { b: 1, g: 13.5 }); x = 8;
  r[1].forEach(function (o) {
   var q = o[1].split(' ');
   q.forEach(function (e) {
    h += '<rect x="' + x + '" y="' + (y + 10) + '" width="28" height="30" rx="4" fill="' + o[2] + '" fill-opacity=".2" stroke="' + o[2] + '"/>';
    if (e.indexOf('u') >= 0) h += s(x + (e === 'ud' ? 9 : 14), y + 31, '↑', { a: 'middle', g: 17, b: 1 });
    if (e.indexOf('d') >= 0) h += s(x + 19, y + 31, '↓', { a: 'middle', g: 17, b: 1 });
    x += 30;
   });
   h += s(x - 15 * q.length - 1, y + 57, o[0], { a: 'middle', g: 13 }); x += 14;
  });
  y += 88;
 });
 return T.svg(336, y - 16, alt, h);
}
function lobo(x, y, q, l, w, c, op) { return '<ellipse cx="' + (x + l * Math.cos(-q * Math.PI / 180)).toFixed(1) + '" cy="' + (y + l * Math.sin(-q * Math.PI / 180)).toFixed(1) + '" rx="' + l + '" ry="' + w + '" transform="rotate(' + (-q) + ' ' + (x + l * Math.cos(-q * Math.PI / 180)).toFixed(1) + ' ' + (y + l * Math.sin(-q * Math.PI / 180)).toFixed(1) + ')" fill="' + c + '" fill-opacity="' + (op || 0.4) + '" stroke="' + c + '"/>'; }
function nome(a, b) { return s(80, 144, a, { a: 'middle', b: 1 }) + (b ? s(80, 163, b, { a: 'middle', g: 13 }) : ''); }
function ibrido(t, u, L, P) {
 var h = '';
 (P || []).forEach(function (q) { h += lobo(80, 66, q, 24, 9, C.d, 0.3); });
 L.forEach(function (q) { h += lobo(80, 66, q, 24, 11, C.p, 0.45); });
 return T.svg(160, 172, 'Orbitali ibridi ' + t + ', angolo ' + u, h + T.palla(80, 66, 4, C.tx) + nome(t, u));
}
function anello(tipo) {
 var h = '', k, a, b, P = [];
 for (k = 0; k < 6; k++) P.push([80 + 42 * Math.sin(k * Math.PI / 3), 66 - 42 * Math.cos(k * Math.PI / 3)]);
 for (k = 0; k < 6; k++) {
  a = P[k]; b = P[(k + 1) % 6]; h += T.linea(+a[0].toFixed(1), +a[1].toFixed(1), +b[0].toFixed(1), +b[1].toFixed(1), C.tx, 0, 2.4);
  if (tipo < 2 && k % 2 === tipo) { var f = 0.82, m = function (p) { return [80 + (p[0] - 80) * f, 66 + (p[1] - 66) * f]; }, c = m(a), d = m(b); h += T.linea(+c[0].toFixed(1), +c[1].toFixed(1), +d[0].toFixed(1), +d[1].toFixed(1), C.d, 0, 2.4); }
 }
 if (tipo === 2) h += '<circle cx="80" cy="66" r="25" fill="var(--d)" fill-opacity=".2" stroke="var(--d)" stroke-width="2.4"/>';
 return T.svg(160, 172, ['Prima forma del benzene, tre doppi alternati', 'Seconda forma, i doppi negli altri tre posti', 'Benzene reale: sei legami uguali e un anello di elettroni'][tipo], h + nome(['forma A', 'forma B', 'quello vero'][tipo], ['', '', '6 legami da 139 pm'][tipo]));
}
function strati() {
 var h = '', r, k;
 for (r = 0; r < 3; r++) { var y = 30 + r * 40; h += '<path d="M14 ' + (y + 10) + 'L34 ' + (y - 10) + 'L146 ' + (y - 10) + 'L126 ' + (y + 10) + 'Z" fill="var(--p)" fill-opacity=".25" stroke="var(--p)" stroke-width="2"/>'; for (k = 0; k < 4; k++) h += T.palla(38 + k * 28, y, 3.5, C.tx); if (r < 2) h += T.linea(80, y + 12, 80, y + 28, C.s, 1, 2); }
 return T.svg(160, 172, 'Grafite: strati piani separati', h + nome('grafite', 'strati a 3,40 Å'));
}
function dia() {
 var h = '', P = [[80, 60], [80, 18], [36, 82], [98, 104], [126, 70]];
 P.slice(1).forEach(function (p) { h += T.linea(80, 60, p[0], p[1], C.p, 0, 3); });
 [[80, 18, 58, 8], [80, 18, 102, 8], [36, 82, 16, 70], [36, 82, 34, 108], [98, 104, 78, 118], [98, 104, 120, 118], [126, 70, 148, 58], [126, 70, 146, 88]].forEach(function (l) { h += T.linea(l[0], l[1], l[2], l[3], C.p, 1, 2); });
 P.forEach(function (p) { h += T.palla(p[0], p[1], 6, C.tx); });
 return T.svg(160, 172, 'Diamante: ogni carbonio ne lega quattro a tetraedro, in tutte le direzioni', h + nome('diamante', '4 legami da 1,54 Å'));
}

SITO.teoria('chimica', 'b2', {
'd6': { filo: 'Lewis dice <b>quanti</b> legami, VSEPR dice che <b>forma</b>. Nessuno dei due dice <b>con quali orbitali</b>. Qui ci provi: prima va tutto bene (H₂, HF), poi il carbonio rovina il gioco, e per salvarlo si <b>mescolano</b> gli orbitali. È l’ibridazione.' },

'd6-1': { domanda: 'Un legame, in pratica, che cosa è? Dove stanno i due elettroni?', pezzi: [
 ['h', 'Due nuvole che si sovrappongono'],
 ['p', 'Ogni atomo arriva con un orbitale in cui c’è <b>un solo</b> elettrone. I due orbitali si sovrappongono, e nella zona comune ci stanno i due elettroni, con <b>spin opposti</b> (Pauli). Lì sono attirati da entrambi i nuclei. Questo è il <b>legame di valenza</b> (VB).'],
 ['idea', 'Regola pratica: un elettrone <b>spaiato</b>, un legame. Come una mano libera: chi ha due mani occupate non ne stringe altre.'],
 ['p', 'Più la sovrapposizione è grande, più il legame è forte. Per questo gli orbitali si dispongono in modo da <b>puntarsi addosso</b>: il legame ha una direzione.'],
 ['tab', ['Molecola', 'Che cosa si sovrappone'], [['H₂', '1s con 1s'], ['F₂', '2p_z con 2p_z, di punta'], ['HF', '1s di H con 2p_z di F']]],
 ['h', 'Sigma e pi greco'],
 ['ul', ['<b>σ (sigma)</b>: sovrapposizione <b>di punta</b>, sulla linea fra i nuclei. Forte.', '<b>π (pi greco)</b>: due orbitali p <b>affiancati</b>, si toccano di lato, sopra e sotto la linea. Più debole.']],
 ['fig', [T.svg(160, 172, 'Legame sigma: due orbitali di punta, sovrapposti sulla linea dei nuclei', lobo(18, 66, 0, 34, 14, C.p) + lobo(142, 66, 180, 34, 14, C.p) + T.palla(26, 66, 4, C.tx) + T.palla(134, 66, 4, C.tx) + nome('σ', 'di punta')), T.svg(160, 172, 'Legame pi greco: due orbitali p paralleli, sovrapposti sopra e sotto', [56, 104].map(function (x) { return lobo(x, 66, 90, 27, 17, C.d) + lobo(x, 66, 270, 27, 17, C.d); }).join('') + T.linea(22, 66, 138, 66, C.mu, 1) + '<ellipse cx="80" cy="38" rx="34" ry="8" fill="var(--s)" fill-opacity=".3" stroke="var(--s)"/><ellipse cx="80" cy="94" rx="34" ry="8" fill="var(--s)" fill-opacity=".3" stroke="var(--s)"/>' + T.palla(56, 66, 4, C.tx) + T.palla(104, 66, 4, C.tx) + nome('π', 'di fianco'))], 'σ: come toccarsi con la punta delle dita. π: come due libri accostati, si toccano sopra e sotto.'],
 ['ul', ['Singolo: 1 σ.', 'Doppio: 1 σ + 1 π.', 'Triplo: 1 σ + 2 π.']],
 ['p', 'Fra due atomi c’è <b>un solo</b> σ, perché di linea che li unisce ce n’è una. Tutto il resto deve essere π. Ora sai anche perché C=C non vale due C–C: il secondo legame è di tipo più debole.'],
 ['es', 'quanto vale un π', 'Dalla dispensa 5: C–C 348, C=C 615, C≡C 812 kJ/mol. Stima il contributo di ciascun π.', ['<b>Primo π.</b> 615 − 348 = 267.', '<b>Secondo π.</b> 812 − 615 = 197.'], 'Meno dei 348 del σ. È una stima, perché cambia anche la distanza, ma l’idea è giusta.'],
 ['es', 'N₂', 'N è 2s² 2p³: tre elettroni spaiati in p_x, p_y, p_z.', ['<b>Di punta.</b> I due p_z si guardano: 1 σ.', '<b>Di fianco.</b> p_x con p_x, p_y con p_y: 2 π.', '<b>Avanza</b> il 2s²: un doppietto per N.'], 'Triplo legame e un doppietto a testa, identico a Lewis.'],
 ['err', 'Dire che un doppio legame è «due π» o «due σ». Il primo è sempre σ.'],
 ['err', 'Pensare che π siano due legami, uno sopra e uno sotto. Sono due lobi dello <b>stesso</b> legame.'],
 ['ricorda', ['Che cos’è un legame nella teoria VB.', 'La differenza fra σ e π, disegnata.', 'Quanti σ e π in singolo, doppio, triplo.', 'N₂ dagli orbitali.']],
 ['prova', [
  ['HCN: quanti σ e quanti π?', 'H–C 1 σ; C≡N 1 σ e 2 π. Totale 2 σ, 2 π.'],
  ['Perché He₂ non si forma?', 'He è 1s²: nessun elettrone spaiato.'],
  ['Un orbitale s può fare un π?', 'No: è una sfera, non ha lobi laterali.']]]
] },

'd6-2': { domanda: 'Il carbonio ha due elettroni spaiati. Allora perché fa quattro legami?', pezzi: [
 ['h', 'La regola messa alla prova'],
 ['p', 'Un elettrone spaiato, un legame. Bene. Guarda gli elettroni di valenza e conta.'],
 ['fig', cas('Caselle di valenza di Be, B e C: zero, uno e due elettroni spaiati', [['Be: 0 spaiati', [['2s', 'ud', C.p], ['2p', '. . .', C.d]]], ['B: 1 spaiato', [['2s', 'ud', C.p], ['2p', 'u . .', C.d]]], ['C: 2 spaiati', [['2s', 'ud', C.p], ['2p', 'u u .', C.d]]]]), 'Azzurro 2s, rosa 2p. Secondo la regola: nessun legame, uno, due.'],
 ['tab', ['Atomo', 'Legami previsti', 'Legami veri', 'Esempio'], [['Be', '0', '<b>2</b>', 'BeH₂'], ['B', '1', '<b>3</b>', 'BH₃'], ['C', '2', '<b>4</b>', 'CH₄']]],
 ['p', 'Tre errori su tre. E non è solo il <b>numero</b>.'],
 ['h', 'Sbaglia anche gli angoli'],
 ['p', 'N ha tre spaiati e fa tre legami, O ne ha due e ne fa due: qui il numero torna. Ma gli orbitali p sono <b>perpendicolari</b> fra loro, quindi gli angoli dovrebbero essere di 90°.'],
 ['es', 'prevedere e confrontare', 'NH₃ e H₂O con orbitali p puri.', ['<b>Previsto.</b> 90° in tutte e due.', '<b>NH₃.</b> Misurato 107,5° (valore della slide 10): scarto 107,5 − 90 = 17,5°.', '<b>H₂O.</b> Misurato 104,5°: scarto 104,5 − 90 = 14,5°.'], 'Troppo per essere un dettaglio. E sono valori vicini a 109,5°, l’angolo del tetraedro: è l’indizio che serve.'],
 ['p', 'Il colpo di grazia è il metano. Anche dandogli quattro elettroni spaiati, uno starebbe in 2s (senza direzione) e tre in 2p (a 90°). Dovresti avere un legame <b>diverso</b> dagli altri. Invece sono quattro, identici, a 109,5°.'],
 ['idea', 'Quando una teoria sbaglia non sempre si butta: si guarda <b>quale ipotesi</b> era di troppo. Qui è questa: che un atomo legato usi gli stessi orbitali di quando è solo.'],
 ['p', 'Restano quindi due guasti da riparare, uno per volta:'],
 ['ul', ['il <b>numero</b> di legami: ci pensa la <b>promozione</b>;', 'gli <b>angoli</b> e i legami tutti uguali: ci pensa l’<b>ibridazione</b>.']],
 ['h', 'Quando invece gli orbitali puri vanno bene'],
 ['p', 'Scendendo nel gruppo gli angoli tornano vicini a 90°: PH₃ 93,5°, AsH₃ 91,8°, SbH₃ 91,7°. Per questi l’ibridazione <b>non serve</b>: bastano i p. L’atomo è grande, gli H sono lontani fra loro e si danno poco fastidio.'],
 ['int', 'Per NH₃ hai ora incontrato 107,5° qui, 107,3° e 106,7° nella dispensa 5. Sono misure e arrotondamenti dello stesso angolo: «circa 107°».'],
 ['err', 'Dire che la teoria VB è sbagliata. È incompleta: per H₂, HF, N₂, PH₃ funziona così com’è.'],
 ['err', 'Dimenticare che il 2s² del carbonio è una coppia: gli spaiati sono due, non quattro.'],
 ['ricorda', ['Previsti e veri per Be, B, C.', 'Perché gli orbitali p darebbero 90°.', 'Perché quattro legami uguali in CH₄ sono un problema.', 'Quale rimedio per quale guasto.']],
 ['prova', [
  ['Ossigeno: quanti legami prevede la regola?', 'Due: 2p⁴ ha due spaiati. Numero giusto, angolo sbagliato.'],
  ['H₂S ha un angolo di circa 92°. Serve ibridare S?', 'No: è quasi 90°, bastano i p.'],
  ['Il fluoro dà problemi?', 'No: uno spaiato, un legame, e con un solo legame non ci sono angoli.']]]
] },

'd6-3': { domanda: 'Spendere energia per guadagnarne: conviene davvero al carbonio?', pezzi: [
 ['h', 'Primo rimedio: la promozione'],
 ['p', 'Il carbonio prende un elettrone dalla coppia 2s² e lo <b>sposta</b> nel 2p vuoto. Costa energia. Però gli spaiati passano da due a quattro, e quindi i legami da due a quattro. Ogni legame rende centinaia di kJ/mol: l’investimento si ripaga.'],
 ['idea', 'Paghi il biglietto del treno per andare a un lavoro che ti rende dieci volte tanto. Se il lavoro non ci fosse, non partiresti: un atomo di C isolato <b>non</b> si promuove.'],
 ['fig', cas('Carbonio: fondamentale, promosso, ibridato sp3', [['1. fondamentale: 2 spaiati', [['2s', 'ud', C.p], ['2p', 'u u .', C.d]]], ['2. promosso: 4 spaiati', [['2s', 'u', C.p], ['2p', 'u u u', C.d]]], ['3. ibridato: 4 uguali', [['sp³', 'u u u u', C.s]]]]), 'La promozione sistema il numero. L’ibridazione sistema forma e uguaglianza.'],
 ['tab', ['Atomo', 'Fondamentale', 'Promosso', 'Spaiati'], [['Be', '2s²', '2s¹ 2p¹', '2'], ['B', '2s² 2p¹', '2s¹ 2p²', '3'], ['C', '2s² 2p²', '2s¹ 2p³', '4']]],
 ['p', 'N, O, F non hanno bisogno di promozione: non c’è un 2p vuoto dove mettere l’elettrone.'],
 ['es', 'il conto conviene?', 'Quanto rendono i due legami C–H in più del metano, a 414 kJ/mol l’uno (dispensa 5)?', ['<b>Senza promozione.</b> 2 · 414 = 828 kJ/mol.', '<b>Con promozione.</b> 4 · 414 = 1656 kJ/mol.', '<b>Guadagno.</b> 1656 − 828 = 828 kJ/mol.'], 'La promozione costa meno di così, circa la metà (valore generale, non delle slide). Conviene.'],
 ['h', 'Secondo rimedio: l’ibridazione'],
 ['p', 'Ora hai un s e tre p, ancora diversi. Ma gli orbitali sono funzioni d’onda, e le onde si <b>sommano</b>. Mescolando un s e tre p ottieni quattro orbitali nuovi, <b>identici</b>, che puntano ai vertici di un tetraedro.'],
 ['p', 'Come i colori: un barattolo di bianco e tre di rosso, mescolati, fanno <b>quattro</b> barattoli dello stesso rosa. Non spariscono barattoli e non ne nascono.'],
 ['f', 'orbitali ibridi = orbitali mescolati', [['sp', 's + p: due ibridi'], ['sp²', 's + p + p: tre ibridi'], ['sp³', 's + p + p + p: quattro ibridi'], ['l’esponente', 'dice <b>quanti p</b> hai usato, non quanti elettroni']]],
 ['p', 'La forma: un ibrido ha un lobo grande da una parte e uno piccolissimo dall’altra. Tutto sbilanciato verso il vicino: si sovrappone meglio, e il legame è più forte.'],
 ['p', 'Attenzione all’ordine logico: la forma della molecola la <b>conosci già</b> (VSEPR o misura). L’ibridazione la <b>descrive</b> con gli orbitali, non la causa.'],
 ['int', 'Promozione e ibridazione sono passaggi di un ragionamento, non un film di quello che l’atomo fa davvero. Nessuno ha mai visto un C «promosso» in attesa di legarsi.'],
 ['err', 'Leggere sp³ come «s con un elettrone e p con tre elettroni». L’esponente qui conta orbitali.'],
 ['err', 'Ibridare l’idrogeno. Ha solo 1s: non c’è niente da mescolare.'],
 ['ricorda', ['Che cosa risolve la promozione e che cosa l’ibridazione.', 'Perché promuovere conviene.', 'Le configurazioni promosse di Be, B, C.', 'Che cosa vuol dire l’esponente in sp².']],
 ['prova', [
  ['Mescoli un s e due p. Quanti ibridi e quanti p restano?', 'Tre ibridi sp², un p puro.'],
  ['L’azoto si promuove?', 'No: tutti i 2p hanno già un elettrone. Però si ibrida (NH₃, sp³).'],
  ['Silicio, 3s² 3p²: legami in SiH₄?', 'Quattro, sp³, come il carbonio.']]]
] },

'd6-4': { domanda: 'Quale ibrido usa un atomo? Si può sapere in dieci secondi?', pezzi: [
 ['h', 'Sì: è il numero sterico'],
 ['p', 'Gli ibridi servono per i legami <b>σ</b> e per i <b>doppietti solitari</b>. Cioè esattamente quello che contava SN. Conta SN, e hai il numero di ibridi.'],
 ['tab', ['SN', 'Ibrido', 'Angolo', 'p puri rimasti', 'Esempio'], [['2', 'sp', '180°', '2', 'BeH₂, BeCl₂'], ['3', 'sp²', '120°', '1', 'BH₃, BF₃'], ['4', 'sp³', '109,5°', '0', 'CH₄, NH₄⁺'], ['5', 'sp³d', '90° e 120°', '', 'PCl₅'], ['6', 'sp³d²', '90°', '', 'SF₆']]],
 ['fig', [ibrido('sp', '180°', [0, 180], [90, 270]), ibrido('sp²', '120°', [90, 210, 330]), ibrido('sp³', '109,5° nello spazio', [90, 200, 290, 345])], 'Azzurro: ibridi. Rosa: uno dei due p rimasti puri (l’altro esce dal foglio). In sp² il p puro è perpendicolare al foglio.'],
 ['h', 'I tre fondamentali'],
 ['ul', ['<b>BeH₂</b>: due ibridi sp opposti, ognuno con l’1s di un H. Lineare, legami da 1,33 Å.', '<b>BH₃</b>: tre sp² nel piano a 120°, legami da 1,19 Å. Resta un p <b>vuoto</b>.', '<b>CH₄</b>: quattro sp³ a tetraedro, legami da 1,09 Å.']],
 ['p', 'Nota i p rimasti <b>puri</b>: sembrano un avanzo, ma sono quelli che faranno i legami <b>π</b> nella prossima unità.'],
 ['h', 'I doppietti occupano un ibrido'],
 ['p', 'In NH₃ l’azoto ha SN 4: sp³, con tre ibridi per gli H e uno pieno del suo doppietto. In H₂O sono due e due. Ecco spiegati gli angoli vicini a 109,5° e non a 90°.'],
 ['fig', cas('Azoto e ossigeno con quattro ibridi sp3', [['N in NH₃: 1 doppietto, 3 legami', [['sp³', 'ud u u u', C.s]]], ['O in H₂O: 2 doppietti, 2 legami', [['sp³', 'ud ud u u', C.s]]]]), 'Caselle piene: doppietti. Mezze piene: pronte per un H.'],
 ['h', 'Oltre quattro: entra anche un d'],
 ['p', 'P e S sono nel terzo periodo e hanno i 3d vuoti. Nel modello delle slide 33–39 un elettrone sale in un 3d e si ibrida anche quello.'],
 ['tab', ['Molecola', 'SN', 'Ibrido', 'Forma', 'Angoli misurati'], [['PCl₃', '4', 'sp³', 'piramide', '100°'], ['PCl₅', '5', 'sp³d', 'bipiramide', '120° e 90°'], ['SF₂', '4', 'sp³', 'angolare', '98°'], ['SF₄', '5', 'sp³d', 'altalena', '102° e 173°'], ['ClF₃', '5', 'sp³d', 'a T', '87,5°'], ['SF₆', '6', 'sp³d²', 'ottaedro', '90°']]],
 ['es', 'P e S promossi', 'Verifica che gli spaiati bastino.', ['<b>PCl₅.</b> P promosso 3s¹ 3p³ 3d¹: 1 + 3 + 1 = 5 spaiati, 5 legami.', '<b>SF₆.</b> S promosso 3s¹ 3p³ 3d²: 1 + 3 + 2 = 6 spaiati, 6 legami.', '<b>SF₄.</b> S 3s² 3p³ 3d¹: 3 + 1 = 4 spaiati e un doppietto.'], 'Il doppietto di SF₄ è il 3s²: SN = 4 + 1 = 5.'],
 ['int', 'Che i 3d partecipino davvero così è messo in dubbio dai calcoli moderni. Per il corso il modello è quello della prof: usa sp³d e sp³d².'],
 ['es', 'dall’inizio alla fine', 'Ibridazione di S in SO₂ e di Xe in XeF₄.', ['<b>SO₂.</b> Lewis: un doppietto su S, 2 atomi. SN = 2 + 1 = 3: sp².', '<b>XeF₄.</b> 8 + 4 · 7 = 36 elettroni; 4 legami e 12 doppietti sui F usano 8 + 24 = 32; ne avanzano 4, due doppietti. SN = 4 + 2 = 6: sp³d².'], 'Sempre lo stesso percorso: Lewis, SN, ibrido.'],
 ['err', 'Contare i legami invece dei σ. In CO₂ il C ha 4 legami ma SN 2: <b>sp</b>, non sp³.'],
 ['err', 'Dimenticare i doppietti: N in NH₃ non è sp².'],
 ['err', 'Usare i d per atomi del secondo periodo. Non esistono orbitali 2d.'],
 ['ricorda', ['La tabella da SN a ibrido.', 'Quanti p puri restano in sp e sp².', 'Perché NH₃ e H₂O sono sp³.', 'Le configurazioni promosse di P e S.']],
 ['prova', [
  ['C in CO₃²⁻?', 'SN 3: sp².'],
  ['O in H₃O⁺?', '3 legami e un doppietto: SN 4, sp³.'],
  ['I in I₃⁻?', '2 atomi e 3 doppietti: SN 5, sp³d.']]]
] },

'd6-5': { domanda: 'Perché puoi far girare un C–C come un’elica e un C=C no?', pezzi: [
 ['h', 'Tre carboni, tre ibridi'],
 ['tab', ['', 'Etano C₂H₆', 'Etilene C₂H₄', 'Acetilene C₂H₂'], [['SN di C', '4', '3', '2'], ['ibrido', 'sp³', 'sp²', 'sp'], ['fra i C', '1 σ', '1 σ + 1 π', '1 σ + 2 π'], ['angoli', '109,5°', '120°', '180°'], ['C–C (pm)', '154', '134', '120'], ['forma', 'due tetraedri', 'piana', 'lineare']]],
 ['slide', 'La slide 23 si intitola «Etilene», ma formula (C₂H₆) e ibridazione (sp³) sono dell’<b>etano</b>. L’etilene, C₂H₄, è quello dopo.'],
 ['h', 'Etilene, passo per passo'],
 ['ul', ['Ogni C è sp²: tre ibridi in piano, un p puro perpendicolare.', 'Un ibrido va all’altro C: <b>σ</b>. Gli altri due agli H: 4 σ.', 'Restano due p, uno per C, <b>paralleli</b>: si affiancano e fanno il <b>π</b>.']],
 ['fig', T.svg(336, 186, 'Etilene: scheletro sigma nel piano, due orbitali p perpendicolari che formano il legame pi greco sopra e sotto', T.linea(120, 92, 216, 92, C.p, 0, 4) + T.linea(120, 92, 62, 66, C.p, 0, 4) + T.linea(120, 92, 62, 122, C.p, 0, 4) + T.linea(216, 92, 274, 66, C.p, 0, 4) + T.linea(216, 92, 274, 122, C.p, 0, 4) + [120, 216].map(function (x) { return lobo(x, 92, 90, 32, 15, C.d) + lobo(x, 92, 270, 32, 15, C.d); }).join('') + T.linea(134, 50, 202, 50, C.d, 1, 2) + T.linea(134, 134, 202, 134, C.d, 1, 2) + T.palla(120, 92, 11, C.mu, 'C', 0.9) + T.palla(216, 92, 11, C.mu, 'C', 0.9) + [[54, 62], [54, 128], [282, 62], [282, 128]].map(function (q) { return s(q[0], q[1] + 5, 'H', { a: 'middle', b: 1 }); }).join('') + s(168, 40, 'π', { a: 'middle', b: 1, c: C.d }) + s(168, 84, 'σ', { a: 'middle', b: 1, c: C.p }) + s(168, 180, 'il tratteggio unisce i due p affiancati', { a: 'middle', g: 13 })), 'Azzurro: i cinque σ. Rosa: i due p che, di fianco, fanno un solo π.'],
 ['h', 'La rotazione'],
 ['p', 'Il σ sta sull’asse: se ruoti un C, la sovrapposizione non cambia. È un perno. Il π invece vuole i due p <b>paralleli</b>: girando di 90° non si toccano più, cioè il legame si <b>rompe</b>. Costerebbe circa 267 kJ/mol: a temperatura ambiente non succede. Quindi <b>C–C gira, C=C è bloccato</b>, e la molecola resta piana.'],
 ['idea', 'Due cartoncini uniti da un chiodo: girano. Aggiungi un secondo punto di colla di fianco: non girano più.'],
 ['p', 'Lo stesso vale con altri atomi. In <b>CH₂O</b> (formaldeide) C è sp², H–C–H 116° e H–C–O 122°: il doppio legame, più ingombrante, spinge un po’.'],
 ['es', 'conta σ e π', 'Acrilonitrile, CH₂=CH–C≡N (slide 28).', ['<b>σ.</b> 3 C–H, 1 C=C, 1 C–C, 1 C≡N: 3 + 1 + 1 + 1 = 6.', '<b>π.</b> 1 da C=C, 2 da C≡N: 1 + 2 = 3.', '<b>Ibridi.</b> I primi due C: SN 3, sp². Il terzo: SN 2, sp. N: un σ e un doppietto, SN 2, sp.'], '6 σ e 3 π. Un σ per ogni coppia di atomi legati, senza eccezioni.'],
 ['es', 'un controllo veloce', 'L’angolo dell’etilene e la somma attorno al C.', ['Tre direzioni in piano: 3 · 120 = 360°.', 'Con i dati di CH₂O: 116 + 122 + 122 = 360°.'], 'Se la somma fa 360° l’atomo è <b>piano</b>. In CH₄ o NH₃ non succede.'],
 ['err', 'Dire che nell’etilene il legame doppio usa due ibridi. Uno è fra ibridi (σ), l’altro fra p <b>puri</b> (π).'],
 ['err', 'Dimenticare i C–H quando conti i σ.'],
 ['ricorda', ['La tabella etano, etilene, acetilene.', 'Come nasce il π dell’etilene.', 'Perché C=C non ruota.', 'σ e π dell’acrilonitrile.']],
 ['prova', [
  ['CO₂: σ, π e ibrido di C?', '2 σ, 2 π, sp. I due π stanno su piani perpendicolari.'],
  ['Propene, CH₃–CH=CH₂: quanti σ?', '6 C–H e 2 fra carboni: 8 σ, 1 π.'],
  ['L’acetilene è bloccato alla rotazione?', 'La domanda perde senso: è lineare, girarla sull’asse non cambia la forma.']]]
] },

'd6-6': { domanda: 'Il benzene ha tre doppi legami. Perché misurandoli non li trovi?', pezzi: [
 ['h', 'L’indizio'],
 ['p', 'C₆H₆: sei carboni in anello, un H ciascuno. Lewis dice: tre singoli e tre doppi alternati. Allora l’esagono dovrebbe essere irregolare, con lati da 154 e da 134 pm. Invece è <b>perfetto</b>: sei lati da <b>139 pm</b>.'],
 ['fig', [anello(0), anello(1), anello(2)], 'A e B sono le due forme di risonanza. Il cerchio dice che i sei elettroni π sono di tutti.'],
 ['h', 'Costruirlo con gli orbitali'],
 ['ul', ['Ogni C lega 2 C e 1 H, niente doppietti: SN 3, <b>sp²</b>. Angoli 120°: proprio quelli dell’esagono, nessuno sforzo.', 'Gli ibridi fanno lo scheletro σ, tutto in piano.', 'A ogni C resta un <b>p puro</b>, perpendicolare all’anello, con un elettrone. Sono sei, tutti paralleli.']],
 ['p', 'Ora la domanda chiave: il p di un C con quale vicino si affianca? A destra o a sinistra? <b>Con tutti e due</b>. E così via per tutto il giro. Non si formano tre coppie: si forma una <b>ciambella</b> sopra e una sotto l’anello, dove i sei elettroni girano liberi. <b>Delocalizzati</b>.'],
 ['idea', 'Sei persone sedute in cerchio, tutte pronte a dare la mano. Possono fare tre coppie, oppure un girotondo. Il benzene fa il girotondo.'],
 ['es', 'ordine di legame', 'Quanti legami ha in media ogni lato?', ['<b>σ.</b> Sei, uno per lato.', '<b>π.</b> 6 elettroni, cioè 3 coppie su 6 lati: 3/6 = 0,5.', '<b>Ordine.</b> 1 + 0,5 = 1,5.', '<b>Confronto.</b> Media fra 154 e 134: (154 + 134)/2 = 144 pm.'], '139 è fra i due, e perfino un po’ più corto della media: la delocalizzazione rinforza.'],
 ['es', 'contare i legami', 'Tutti i σ e i π della molecola.', ['<b>σ.</b> 6 C–C e 6 C–H: 6 + 6 = 12.', '<b>π.</b> 3 coppie.', '<b>Controllo.</b> Elettroni: 2 · 12 + 2 · 3 = 30. Valenza: 6 · 4 + 6 · 1 = 30.'], 'Tornano.'],
 ['p', 'È la risonanza della dispensa 5, vista da dentro. Lì dicevi «due forme insieme» perché i trattini non bastavano. Qui vedi <b>perché</b> non bastano: un trattino sta fra due atomi, ma questi elettroni stanno su sei.'],
 ['p', 'Conseguenza: elettroni spalmati, energia più bassa. Il benzene è molto più <b>stabile</b> di come sarebbe con tre doppi legami veri, e reagisce malvolentieri dove quelli reagirebbero.'],
 ['err', 'Dire che i doppi legami «saltano» da un posto all’altro. Non ci sono doppi legami che saltano: ci sono sei legami uguali.'],
 ['err', 'Disegnare un C con cinque legami. Conta sempre: 2 C, 1 H, un doppio. Fa quattro.'],
 ['ricorda', ['La misura che smentisce Lewis.', 'Che ibrido ha C e che fine fa il p.', 'Che cosa vuol dire delocalizzato.', 'Il conto dell’ordine 1,5.']],
 ['prova', [
  ['Il benzene è piano?', 'Sì: tutti i C sono sp² e i p devono stare paralleli.'],
  ['E il cicloesano, C₆H₁₂?', 'No: ogni C è sp³, solo legami singoli.'],
  ['È polare?', 'No: simmetrico, i dipoli C–H si annullano.']]]
] },

'd6-7': { domanda: 'La mina della matita e il diamante sono lo stesso elemento. Che cosa cambia?', pezzi: [
 ['h', 'Solo l’ibridazione'],
 ['p', 'Carbonio puro in tutti e due. Se ogni C è <b>sp²</b> viene un foglio nero e scivoloso. Se è <b>sp³</b> viene il materiale più duro che si trova in natura. Forme diverse dello stesso elemento si chiamano <b>allotropi</b>.'],
 ['fig', [strati(), dia()], 'A sinistra i legami forti stanno dentro i fogli. A destra vanno in tutte le direzioni.'],
 ['tab', ['', 'Grafite', 'Diamante'], [['ibrido', 'sp²', 'sp³'], ['vicini', '3, in piano', '4, a tetraedro'], ['C–C', '1,42 Å', '1,54 Å'], ['p puri', 'sì, delocalizzati', 'no'], ['conduce', '<b>sì</b>, lungo gli strati', 'no'], ['meccanica', 'si sfalda, lubrifica', 'durissimo']]],
 ['h', 'Grafite: benzene all’infinito'],
 ['p', 'Tanti esagoni attaccati, come un pavimento. Ogni C ha il suo p puro, e la ciambella del benzene diventa una nuvola che copre <b>tutto il foglio</b>. Gli elettroni si spostano liberamente lì dentro: conduce, un po’ come un metallo.'],
 ['p', 'Fra un foglio e l’altro invece ci sono <b>3,40 Å</b>, più del doppio di un legame. Troppo per un legame covalente: ci sono solo forze deboli (London). Gli strati scivolano, e quando scrivi li lasci sulla carta.'],
 ['es', 'quanto sono lontani', 'Confronta le distanze.', [fr('3,40', '1,42') + ' = 2,39.'], 'La distanza fra gli strati è 2,4 volte il legame dentro lo strato. Un numero così grande dice da solo che lì non c’è un legame vero.'],
 ['h', 'Diamante: una molecola gigante'],
 ['p', 'Quattro legami σ per ogni C, in ogni direzione, senza strati e senza punti deboli. Per inciderlo devi rompere legami covalenti veri. E gli elettroni sono <b>tutti impegnati</b> nei σ: nessuno è libero, quindi non conduce.'],
 ['es', 'quanti legami per atomo', 'Ogni C ha 4 legami, ma ogni legame è di due atomi.', ['Per atomo: 4/2 = 2 legami.', 'Per una mole, con 348 kJ/mol a legame: 2 · 348 = 696 kJ.'], 'Circa 700 kJ per smontare 12 g di diamante. L’acqua evapora con circa 41 kJ/mol: ecco la differenza fra rompere legami e separare molecole.'],
 ['idea', 'È la conclusione del blocco. Lo stesso atomo, con due ibridi diversi, dà due mondi. Le <b>proprietà</b> non vengono dall’elemento, vengono da <b>come è legato</b>.'],
 ['p', 'Un’ultima sorpresa: il legame della grafite (1,42) è più <b>corto</b> di quello del diamante (1,54), perché oltre al σ ha una parte di π. Il singolo legame è più forte, ma il materiale è più tenero: contano le direzioni <b>scoperte</b>.'],
 ['err', '«La grafite è tenera perché ha legami C–C deboli». Sono fortissimi: deboli sono le forze <b>fra</b> gli strati.'],
 ['err', 'Dire che la grafite conduce in ogni direzione allo stesso modo. Lungo i fogli bene, attraverso molto meno.'],
 ['ricorda', ['I due ibridi e le due geometrie.', 'Perché la grafite conduce e il diamante no.', 'Perché la matita scrive.', 'Le tre distanze: 1,42, 1,54, 3,40 Å.']],
 ['prova', [
  ['Il diamante è un solido molecolare?', 'No: è un’unica rete covalente, non ci sono molecole separate.'],
  ['Un solo foglio di grafite conduce?', 'Sì, la nuvola π sta nel foglio. È il grafene.'],
  ['Il silicio ha la struttura del diamante. Che ibrido usa?', 'sp³.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
