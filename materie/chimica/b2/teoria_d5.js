/* Teoria del Blocco 2 · dispensa 5 (Lewis, VSEPR, polarità, legami secondari), 69 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d5_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

/* mol: atomi [x, y, simbolo, [gradi dei doppietti], carica formale]; legami [i, j, ordine | 'c' cuneo | 't' tratteggio | 'p' parziale] ; gradi: 0 a destra, 90 in alto */
function mol(w, h, alt, A, L, extra) {
 var o = '';
 L.forEach(function (l) {
  var a = A[l[0]], b = A[l[1]], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy), u = dx / d, v = dy / d, r = 13, x1 = a[0] + u * r, y1 = a[1] + v * r, x2 = b[0] - u * r, y2 = b[1] - v * r, k, n;
  var li = function (q, tr) { o += T.linea(+(x1 - v * q).toFixed(1), +(y1 + u * q).toFixed(1), +(x2 - v * q).toFixed(1), +(y2 + u * q).toFixed(1), C.tx, tr, 2); };
  if (l[2] === 'c') o += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + (x2 - v * 6).toFixed(1) + ' ' + (y2 + u * 6).toFixed(1) + 'L' + (x2 + v * 6).toFixed(1) + ' ' + (y2 - u * 6).toFixed(1) + 'Z" fill="' + C.tx + '"/>';
  else if (l[2] === 't') for (k = 1, n = 6; k <= n; k++) { var X = x1 + (x2 - x1) * k / n, Y = y1 + (y2 - y1) * k / n, q = k; o += T.linea(+(X - v * q).toFixed(1), +(Y + u * q).toFixed(1), +(X + v * q).toFixed(1), +(Y - u * q).toFixed(1), C.tx, 0, 1.6); }
  else if (l[2] === 'p') { li(-3); li(3, 1); }
  else if (l[2] === 2) { li(-3); li(3); }
  else if (l[2] === 3) { li(-5); li(0); li(5); }
  else li(0);
 });
 A.forEach(function (a) {
  (a[3] || []).forEach(function (q) { var t = -q * Math.PI / 180, x = a[0] + 16 * Math.cos(t), y = a[1] + 16 * Math.sin(t), p = Math.sin(t) * 3.4, m = -Math.cos(t) * 3.4; o += '<circle cx="' + (x + p).toFixed(1) + '" cy="' + (y + m).toFixed(1) + '" r="2" fill="' + C.s + '"/><circle cx="' + (x - p).toFixed(1) + '" cy="' + (y - m).toFixed(1) + '" r="2" fill="' + C.s + '"/>'; });
  o += s(a[0], a[1] + 6, a[2], { a: 'middle', b: 1, g: 16, c: C.tx });
  if (a[4]) o += s(a[0] + (a[5] || 14), a[1] - (a[6] || 12), a[4], { b: 1, g: 13, c: a[4].charAt(0) === '+' ? C.d : C.p, a: 'middle' });
 });
 return T.svg(w, h, alt, o + (extra || ''));
}
function sotto(t, u) { return s(80, 144, t, { a: 'middle', b: 1 }) + (u ? s(80, 163, u, { a: 'middle', g: 13 }) : ''); }
function nube(x, y, q) { var t = -q * Math.PI / 180, X = x + 26 * Math.cos(t), Y = y + 26 * Math.sin(t); return '<ellipse cx="' + X.toFixed(1) + '" cy="' + Y.toFixed(1) + '" rx="17" ry="10" transform="rotate(' + (-q) + ' ' + X.toFixed(1) + ' ' + Y.toFixed(1) + ')" fill="var(--s)" fill-opacity=".35" stroke="var(--s)"/>'; }

SITO.teoria('chimica', 'b2', {
'd5': { filo: 'È una catena, e ogni anello serve al successivo: <b>elettroni → Lewis → forma → polarità → forze fra molecole → punto di ebollizione</b>. Se sbagli il primo conto crolla tutto. Se lo fai bene, da una formula come NH₃ arrivi a dire perché è solubile in acqua.' },

'd5-1': { domanda: 'Perché due atomi legati si fermano a una distanza precisa, né più vicini né più lontani?', pezzi: [
 ['h', 'Un compromesso'],
 ['p', 'Avvicina due atomi di H. Da lontano, niente. Poi ognuno dei nuclei comincia ad attirare anche l’elettrone dell’altro, e l’energia <b>scende</b>. Se li spingi troppo, i due nuclei si respingono e l’energia <b>schizza su</b>. In mezzo c’è un punto comodo: il fondo della buca.'],
 ['fig', T.grafico({ alt: 'Energia di due atomi di idrogeno in funzione della distanza: scende fino a un minimo di meno 435 kJ/mol a 74 picometri, poi risale a zero.', x: [30, 330, 'distanza (pm)'], y: [-500, 260, 'E (kJ/mol)'], tx: [[74, '74']], ty: [[0, '0'], [-435, '−435']], curve: [{ f: function (r) { var q = 1 - Math.exp(-0.0194 * (r - 74)); return 435 * (q * q - 1); }, c: C.p, da: 47, a: 328 }], seg: [[30, 0, 328, 0, C.mu, 1], [74, -435, 74, 0, C.s, 1]], punti: [[74, -435, C.s]], testi: [[84, -110, 'energia', { c: C.s }], [84, -170, 'di legame', { c: C.s }], [150, 60, 'atomi separati: 0', {}]] }), 'H₂, dati della slide 6. Dove sta il fondo: <b>lunghezza</b> di legame. Quanto è profondo: <b>energia</b> di legame.'],
 ['ul', ['<b>Lunghezza di legame</b>: distanza fra i due nuclei al minimo di energia. In pm o Å: 100 pm sono 1 Å.', '<b>Energia di legame</b>: quello che devi <b>dare</b> per separare i due atomi. Sempre positiva.', '<b>Ordine di legame</b>: quante coppie sono condivise. Singolo 1, doppio 2, triplo 3.']],
 ['h', 'Più colla, più vicini'],
 ['p', 'Ogni coppia condivisa è altra carica negativa fra i due nuclei. Più colla, quindi i nuclei si avvicinano <b>e</b> serve più energia per staccarli.'],
 ['tab', ['Legame', 'Ordine', 'Lunghezza (pm)', 'Energia (kJ/mol)'], [['C–C', '1', '154', '348'], ['C=C', '2', '134', '615'], ['C≡C', '3', '120', '812']]],
 ['p', 'Occhio: il doppio non vale due singoli. 2 · 348 = 696, ma C=C ne ha 615. La seconda coppia tiene meno della prima, e il perché arriva nella dispensa 6 (legame π).'],
 ['slide', 'Le slide 5 e 6 danno energie <b>diverse</b> per gli stessi legami: C=C 615 e 522, C≡C 812 e 961. Nella tabella della 5 ci sono valori medi, mentre quelli della 6 non dicono da dove vengono. L’andamento è lo stesso, ma in un esercizio usa il dato del testo.'],
 ['h', 'Conta anche la taglia'],
 ['p', 'Atomi più grandi hanno nuclei più lontani, quindi legami più lunghi e di solito più deboli: Cl–Cl 199 pm e 242 kJ/mol, Br–Br 228 e 192, I–I 267 e 150.'],
 ['es', 'un’eccezione da spiegare', 'F–F è più corto di Cl–Cl (142 contro 199 pm) ma più <b>debole</b> (155 contro 242). Perché?', [
  '<b>Atteso.</b> Corto, quindi forte.', '<b>Ma</b> i due F sono minuscoli e pieni di doppietti: a quella distanza i doppietti si respingono.'],
  'La stessa folla che faceva perdere al fluoro la gara dell’affinità elettronica (dispensa 3).'],
 ['idea', 'La regola «più corto uguale più forte» vale bene fra gli <b>stessi</b> elementi con ordine diverso. Fra elementi diversi è una tendenza.'],
 ['err', 'Dire che rompere un legame libera energia. Romperlo <b>costa</b>, formarlo rende.'],
 ['err', 'Confrontare C=C con N–N e concludere dall’ordine. Cambiano anche gli atomi.'],
 ['ricorda', ['Il disegno della buca e che cosa si legge.', 'Le tre definizioni.', 'Come cambiano lunghezza ed energia con l’ordine.', 'Perché F–F è debole.']],
 ['prova', [
  ['Il più corto fra N–N, N=N, N≡N?', 'N≡N: 110 pm contro 124 e 147.'],
  ['Perché N₂ è così poco reattivo?', 'Il triplo legame costa 942 kJ/mol.'],
  ['H–F o H–I: quale è più forte?', 'H–F, 564 contro 297: F è molto più piccolo e il legame è più polare.']]]
] },

'd5-2': { domanda: 'Come fai a sapere, senza tirare a indovinare, che in HCN c’è un triplo legame?', pezzi: [
 ['h', 'Il principio: arrivare a otto'],
 ['p', 'Gli atomi stanno bene con il guscio esterno pieno, come i gas nobili: <b>otto</b> elettroni, <b>due</b> per H. Se non ne hanno abbastanza li <b>condividono</b>, e un elettrone condiviso conta per <b>tutti e due</b>. La struttura di Lewis disegna chi condivide che cosa.'],
 ['h', 'Il trucco del conto'],
 ['p', 'Quanti elettroni servirebbero se nessuno condividesse? E quanti ne hai? La <b>differenza</b> è per forza quella condivisa, perché è l’unica contata due volte.'],
 ['f', 'elettroni di legame = necessari − disponibili', [['disponibili', 'somma degli elettroni di valenza, <b>corretta con la carica</b>'], ['necessari', '8 per ogni atomo, 2 per ogni H'], [': 2', 'numero di legami']]],
 ['idea', 'Dieci persone, sette ombrelli. Per coprire tutti, tre ombrelli vanno condivisi. Non serve sapere chi: il numero viene dal conto.'],
 ['h', 'La procedura della prof'],
 ['ul', ['<b>Scheletro.</b> Al centro chi ha la ionizzazione più bassa, cioè di solito il meno elettronegativo. H e F <b>sempre</b> ai bordi.', '<b>Disponibili.</b> Anione: <b>aggiungi</b>. Catione: <b>togli</b>.', '<b>Necessari</b>, poi sottrai: elettroni di legame.', '<b>Un legame</b> per ogni coppia di atomi vicini. Se ne avanzano, <b>doppi o tripli</b> (C, N, O, a volte S).', '<b>Il resto</b>: disponibili meno quelli di legame. Diventano doppietti solitari, fino all’ottetto.']],
 ['es', 'HCN', 'Struttura dell’acido cianidrico.', [
  '<b>Scheletro.</b> H–C–N.', '<b>Disponibili.</b> 1 + 4 + 5 = 10.', '<b>Necessari.</b> 2 + 8 + 8 = 18.', '<b>Di legame.</b> 18 − 10 = 8, cioè 4 legami.', '<b>Sistemarli.</b> H ne regge uno solo. Gli altri 3 vanno fra C e N: triplo.', '<b>Avanzano</b> 10 − 8 = 2: un doppietto, su N (C è già a otto).'],
  'H–C≡N. Il triplo non l’hai scelto: l’ha deciso il conto.'],
 ['fig', [mol(160, 172, 'HCN: H legato a C, C triplo N, un doppietto su N', [[26, 70, 'H'], [74, 70, 'C'], [126, 70, 'N', [0]]], [[0, 1, 1], [1, 2, 3]], sotto('HCN', '4 legami, 1 doppietto')), mol(160, 172, 'CO2: O doppio C doppio O, due doppietti su ogni O', [[26, 70, 'O', [135, 225]], [80, 70, 'C'], [134, 70, 'O', [45, -45]]], [[0, 1, 2], [1, 2, 2]], sotto('CO₂', '4 legami, 4 doppietti')), mol(160, 172, 'Ammoniaca: N legato a tre H con un doppietto', [[80, 60, 'N', [90]], [30, 76, 'H'], [80, 112, 'H'], [130, 76, 'H']], [[0, 1, 1], [0, 2, 1], [0, 3, 1]], sotto('NH₃', '3 legami, 1 doppietto'))], 'In giallo i doppietti solitari. Conta gli elettroni attorno a ogni atomo: fanno 8 (2 per H).'],
 ['es', 'con la carica: CN⁻', 'Ione cianuro.', [
  '<b>Disponibili.</b> 4 + 5 + 1 = 10. L’1 è la carica.', '<b>Necessari.</b> 8 + 8 = 16.', '<b>Di legame.</b> 16 − 10 = 6: 3 legami, un triplo.', '<b>Avanzano</b> 10 − 6 = 4: un doppietto a testa.'],
  '[C≡N]⁻ con le parentesi e la carica fuori: vanno scritte.'],
 ['es', 'CO₂', 'Anidride carbonica.', ['<b>Disponibili.</b> 4 + 2 · 6 = 16.', '<b>Necessari.</b> 3 · 8 = 24.', '<b>Di legame.</b> 24 − 16 = 8: 4 legami, su due posti: due doppi.', '<b>Avanzano</b> 16 − 8 = 8: 4 doppietti, due per O.'], 'O=C=O.'],
 ['p', 'Controllo finale, sempre: gli elettroni <b>disegnati</b> (2 per linea, 2 per doppietto) devono essere quelli <b>disponibili</b>. Per CO₂: 4 · 2 + 4 · 2 = 16. Torna.'],
 ['err', 'Dimenticare la carica, o cambiarle segno. Carica negativa vuol dire elettroni <b>in più</b>.'],
 ['err', 'Mettere H al centro. Regge un solo legame.'],
 ['err', 'Aggiungere elettroni perché «manca un doppietto». Il numero è fissato: se non basta, servono doppi legami.'],
 ['ricorda', ['Perché necessari meno disponibili dà gli elettroni di legame.', 'I passi in ordine.', 'HCN rifatto da zero.', 'Il controllo finale.']],
 ['prova', [
  ['N₂?', 'Disponibili 10, necessari 16: 3 legami. N≡N, un doppietto a testa.'],
  ['H₂O: quanti doppietti su O?', 'Disponibili 8, necessari 12: 2 legami. Avanzano 4 elettroni: due doppietti.'],
  ['C₂H₄: dove va il doppio?', 'Disponibili 12, necessari 24: 6 legami. Quattro con gli H, due fra i C.']]]
] },

'd5-3': { domanda: 'Hai due strutture con l’ottetto giusto. Quale è quella vera?', pezzi: [
 ['h', 'Un bilancio per ogni atomo'],
 ['p', 'Immagina di dividere una cena: ognuno conta quello che ha messo lui e metà di quello condiviso, e lo confronta con quello che aveva portato. Se ha meno di prima è in credito, se ha di più è in debito. La <b>carica formale</b> fa questo con gli elettroni.'],
 ['f', 'FC = V − L − ' + fr('B', '2'), [['V', 'elettroni di valenza dell’atomo <b>da solo</b>'], ['L', 'elettroni nei suoi doppietti solitari (elettroni, non coppie)'], ['B', 'elettroni dei suoi legami: la metà è sua'], ['trucco', 'B/2 è il <b>numero di trattini</b>. Quindi FC = valenza − punti − trattini']]],
 ['ul', ['La <b>somma</b> delle FC è la carica totale: 0 se neutra. Se non torna, hai sbagliato qualcosa.', 'Vince la struttura con FC <b>piccole</b>: zero è l’ideale, poi ±1.', 'Se una carica negativa deve esserci, sta sull’atomo <b>più elettronegativo</b>.']],
 ['es', 'CN⁻ (slide 15)', 'Triplo legame, un doppietto a testa.', ['<b>C.</b> 4 − 2 − 3 = −1.', '<b>N.</b> 5 − 2 − 3 = 0.', '<b>Somma.</b> −1 + 0 = −1: è la carica dello ione.'], 'Il −1 cade sul carbonio, che è il meno elettronegativo. Qui non c’è scelta: con l’ottetto la struttura è una sola.'],
 ['h', 'Il caso che la prof usa per convincerti: SCN⁻'],
 ['p', 'Le ionizzazioni sono S 1000, C 1090, N 1400 kJ/mol: secondo la regola al centro dovrebbe andare S. Proviamo tutte e tre, con due doppi legami.'],
 ['tab', ['Struttura', 'FC in ordine', 'Giudizio'], [['N=C=S', '−1, 0, 0', '<b>la migliore</b>: il −1 è su N'], ['C=S=N', '−2, +2, −1', 'pessima'], ['S=N=C', '0, +1, −2', 'brutta']]],
 ['fig', [mol(160, 172, 'N doppio C doppio S con carica formale meno uno su N', [[28, 70, 'N', [135, 225], '−1', 0, 26], [80, 70, 'C'], [132, 70, 'S', [45, -45]]], [[0, 1, 2], [1, 2, 2]], sotto('C al centro', '−1, 0, 0')), mol(160, 172, 'C doppio S doppio N con cariche meno due, più due, meno uno', [[28, 70, 'C', [135, 225], '−2', 0, 26], [80, 70, 'S', [], '+2', 0, 20], [132, 70, 'N', [45, -45], '−1', 0, 26]], [[0, 1, 2], [1, 2, 2]], sotto('S al centro', '−2, +2, −1'))], 'Stessi elettroni, ottetto perfetto in tutte e due. La differenza la vedi solo con le cariche formali.'],
 ['es', 'i tre conti della struttura giusta', 'N con 2 doppietti e 2 trattini; C con 4 trattini; S con 2 doppietti e 2 trattini.', ['<b>N.</b> 5 − 4 − 2 = −1.', '<b>C.</b> 4 − 0 − 4 = 0.', '<b>S.</b> 6 − 4 − 2 = 0.'], 'Somma −1. L’energia di ionizzazione suggerisce lo scheletro, le cariche formali decidono.'],
 ['idea', 'A occhio, senza conti: ogni atomo ha un numero di legami «normale» (C 4, N 3, O 2, alogeni 1). Uno in più: +1. Uno in meno, con ottetto: −1. N con 4 legami è +1, O con uno solo è −1.'],
 ['h', 'Non è una carica vera'],
 ['p', 'La carica formale finge che ogni legame sia diviso <b>a metà</b>. Il numero di ossidazione (dispensa 7) finge il contrario: tutto al più elettronegativo. La verità sta in mezzo. Sono due strumenti di contabilità, con scopi diversi.'],
 ['err', 'Contare i doppietti invece degli elettroni in L. Due doppietti: L = 4.'],
 ['err', 'Usare B intero. Ci va la metà.'],
 ['err', 'Confondere FC e numero di ossidazione. In CO₂ il C ha FC 0 e n.o. +4.'],
 ['ricorda', ['La formula, e la versione con punti e trattini.', 'I tre criteri per scegliere.', 'Perché in SCN⁻ al centro va C.', 'La differenza dal numero di ossidazione.']],
 ['prova', [
  ['FC di N in NH₄⁺?', '5 − 0 − 4 = +1.'],
  ['CO, triplo legame e un doppietto a testa: FC?', 'C: 4 − 2 − 3 = −1. O: 6 − 2 − 3 = +1. Somma 0.'],
  ['La somma ti viene +1 in una molecola neutra. Che fai?', 'Riconti gli elettroni disegnati: ne manca uno o c’è un errore in una FC.']]]
] },

'd5-4': { domanda: 'L’ozono ha un legame singolo e uno doppio. Allora perché sono lunghi uguali?', pezzi: [
 ['h', 'Il disegno non basta'],
 ['es', 'O₃ secondo Lewis', 'Tre ossigeni in fila.', ['<b>Disponibili.</b> 3 · 6 = 18.', '<b>Necessari.</b> 3 · 8 = 24.', '<b>Di legame.</b> 24 − 18 = 6: 3 legami su due posti.'], 'Uno singolo e uno doppio. Ma il doppio va a destra o a sinistra?'],
 ['p', 'Nessun motivo per preferire un lato. E la misura dice che i due legami sono <b>identici</b>, 1,28 Å: più corti di un singolo (1,49, in H₂O₂) e più lunghi di un doppio (1,21, in O₂).'],
 ['fig', [mol(160, 172, 'Ozono, forma A: doppio a sinistra', [[28, 88, 'O', [150, 240]], [80, 58, 'O', [90], '+1', 24, 6], [132, 88, 'O', [60, -30, -110], '−1', 0, 26]], [[0, 1, 2], [1, 2, 1]], sotto('forma A')), mol(160, 172, 'Ozono, forma B: doppio a destra', [[28, 88, 'O', [120, 210, 290], '−1', 0, 26], [80, 58, 'O', [90], '+1', 24, 6], [132, 88, 'O', [30, -60]]], [[0, 1, 1], [1, 2, 2]], sotto('forma B')), mol(160, 172, 'Ozono reale: due legami uguali, a metà fra singolo e doppio', [[28, 88, 'O'], [80, 58, 'O'], [132, 88, 'O']], [[0, 1, 'p'], [1, 2, 'p']], sotto('quello vero', '1,28 Å e 1,28 Å'))], 'A e B sono due disegni imperfetti della <b>stessa</b> molecola. Il terzo è l’ibrido di risonanza.'],
 ['idea', 'Il mulo è figlio di un cavallo e di un’asina. Non è che al mattino è cavallo e alla sera asino: è <b>sempre</b> un mulo. L’ozono non salta fra A e B. È una cosa sola, che con i trattini non sappiamo disegnare.'],
 ['p', 'La coppia «mobile» in realtà è spalmata su tutti e due i legami: elettroni <b>delocalizzati</b>. La freccia a due punte ↔ vuol dire «queste forme insieme», non è una reazione.'],
 ['h', 'Quando c’è risonanza'],
 ['ul', ['Gli <b>atomi restano fermi</b>: cambiano solo doppi legami e doppietti.', 'Il doppio può stare in più posti <b>equivalenti</b>.', 'Tutte le forme hanno lo stesso numero di elettroni.']],
 ['f', 'ordine medio = ' + fr('legami totali', 'posti'), [['O₃', '3 legami su 2 posti: 1,5'], ['NO₃⁻', '4 legami su 3 posti: 1,33']]],
 ['es', 'ione nitrato', 'Quante forme e che lunghezza ti aspetti per NO₃⁻?', [
  '<b>Disponibili.</b> 5 + 3 · 6 + 1 = 24.', '<b>Necessari.</b> 4 · 8 = 32.', '<b>Di legame.</b> 32 − 24 = 8: 4 legami su 3 posti, un doppio.', '<b>Forme.</b> Il doppio può stare su tre ossigeni: tre forme.', '<b>Ordine.</b> 4/3 = 1,33.', '<b>FC.</b> N: 5 − 0 − 4 = +1; O doppio: 0; O singoli: −1 ciascuno. Somma 1 − 2 = −1.'],
  'Tre legami uguali, più vicini al singolo (1,43 Å) che al doppio (1,18)? La misura è 1,24 Å, intermedia: con la risonanza il legame è più corto della media aritmetica.'],
 ['p', 'La delocalizzazione <b>stabilizza</b>: spalmare gli elettroni abbassa l’energia. È il motivo per cui il benzene (dispensa 6) è così tranquillo.'],
 ['err', 'Dire che la molecola «oscilla» o «passa» da una forma all’altra. La slide 18 lo scrive in grande: NON oscilla.'],
 ['err', 'Spostare un atomo e chiamarlo risonanza. HCN e HNC sono due molecole diverse.'],
 ['ricorda', ['La prova sperimentale con l’ozono.', 'Che cos’è l’ibrido, con un paragone.', 'Come riconosci se c’è risonanza.', 'Ordine medio in O₃ e NO₃⁻.']],
 ['prova', [
  ['CO₃²⁻: quante forme?', 'Tre: 24 elettroni disponibili, un doppio su tre posti. Ordine 1,33.'],
  ['CO₂ ha risonanza?', 'La struttura O=C=O basta da sola: è simmetrica e tutte le FC sono zero.'],
  ['Il legame più corto fra O₂, O₃, H₂O₂?', 'O₂: ordine 2, poi 1,5, poi 1.']]]
] },

'd5-5': { domanda: 'Lo zolfo in SF₆ ha dodici elettroni attorno. Non era vietato?', pezzi: [
 ['h', 'L’ottetto è una buona abitudine, non una legge'],
 ['p', 'Funziona circa nove volte su dieci. I casi in cui no sono tre, e si riconoscono in anticipo.'],
 ['h', 'Caso 1: elettroni dispari'],
 ['p', 'Se il totale è dispari, uno resta per forza <b>spaiato</b>. Si chiama <b>radicale</b>. CH₃ ha 7 elettroni ed è reattivissimo. NO ne ha 11 ed è abbastanza stabile: le FC dicono che lo spaiato sta meglio su N (0 e 0) che su O (−1 e +1).'],
 ['p', 'Caso speciale: <b>O₂</b>. Il conto dà 12, pari, e un bel doppio legame con tutto accoppiato. Eppure l’ossigeno liquido è attirato da una calamita: è <b>paramagnetico</b>, quindi ha elettroni spaiati. Qui Lewis fallisce e basta. Serve la teoria degli orbitali molecolari.'],
 ['h', 'Caso 2: meno di otto'],
 ['p', 'Be e B hanno pochi elettroni e si accontentano. BF₃: 24 disponibili, 32 necessari, 4 legami. Verrebbe un B=F.'],
 ['es', 'quale BF₃?', 'Con un doppio legame, oppure con tre singoli e 6 elettroni su B?', [
  '<b>Col doppio.</b> B: 3 − 0 − 4 = −1. F doppio: 7 − 4 − 2 = +1. Il fluoro positivo: assurdo.', '<b>Tre singoli.</b> B: 3 − 0 − 3 = 0. F: 7 − 6 − 1 = 0.'],
  'Tre singoli. L’esperimento conferma: legami uguali, lunghi come un singolo. Le cariche formali hanno battuto l’ottetto.'],
 ['slide', 'Slide 23, punto 7: «24 − 8 = 16 elettroni spaiati». Sono elettroni <b>solitari</b>, cioè 8 doppietti: in BF₃ di spaiato non c’è niente.'],
 ['h', 'Caso 3: più di otto'],
 ['p', 'Dal <b>terzo periodo</b> in giù (P, S, Cl, Cr, I…) l’atomo centrale è grande e può ospitare più di quattro coppie. C, N, O, F <b>mai</b>: nel secondo periodo c’è posto solo per otto.'],
 ['p', 'Te ne accorgi perché il conto non torna: gli elettroni di legame sono <b>meno</b> di quelli che servono. Allora cambia procedura.'],
 ['ul', ['Disegna un legame per <b>ogni</b> atomo attorno al centro.', 'Metti l’ottetto agli atomi <b>esterni</b>.', 'Quello che avanza va <b>sull’atomo centrale</b>.', 'Se il centro ha FC alta, prova qualche doppio legame.']],
 ['es', 'PCl₅ e I₃⁻', 'Dove finiscono gli elettroni?', [
  '<b>PCl₅.</b> Disponibili 5 + 5 · 7 = 40. Cinque legami usano 10; restano 30, tutti sui Cl. P ha 10 elettroni.', '<b>I₃⁻.</b> Disponibili 3 · 7 + 1 = 22. Due legami usano 4; restano 18.', '<b>Agli esterni</b> 6 a testa: 12. Avanzano 18 − 12 = 6: tre doppietti sullo I centrale.'],
  'Lo iodio centrale ha 10 elettroni e FC 7 − 6 − 2 = −1.'],
 ['fig', [mol(160, 172, 'BF3: boro con tre legami singoli e sei elettroni', [[80, 68, 'B'], [80, 22, 'F'], [36, 100, 'F'], [124, 100, 'F']], [[0, 1, 1], [0, 2, 1], [0, 3, 1]], sotto('BF₃', '6 attorno a B')), mol(160, 172, 'SF6: zolfo con sei legami, dodici elettroni', [[80, 66, 'S'], [80, 18, 'F'], [80, 114, 'F'], [32, 44, 'F'], [32, 90, 'F'], [128, 44, 'F'], [128, 90, 'F']], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1]], sotto('SF₆', '12 attorno a S')), mol(160, 172, 'Ione triioduro: iodio centrale con tre doppietti e due legami', [[24, 66, 'I'], [80, 66, 'I', [125, 55, 270]], [136, 66, 'I']], [[0, 1, 1], [1, 2, 1]], sotto('I₃⁻', '10 attorno al centrale'))], 'Doppietti disegnati solo dove servono: su F e sugli I esterni ce ne sono tre per atomo.'],
 ['es', 'cromato, slide 27–28', 'CrO₄²⁻: tutti singoli o con dei doppi?', ['<b>Tutti singoli.</b> Cr: 6 − 0 − 4 = +2. Quattro O a −1.', '<b>Due doppi.</b> Cr: 6 − 0 − 6 = 0. Due O a 0, due a −1.'], 'Meglio la seconda. E il doppio può stare in posti diversi: risonanza, legami tutti uguali e intermedi, come si misura.'],
 ['p', 'Stesso discorso per SOCl₂: con S=O tutte le FC sono zero.'],
 ['int', 'La slide 24 attribuisce lo spazio in più agli orbitali <b>d</b> vuoti. Nei testi recenti questa spiegazione è discussa, ma il conteggio non cambia. All’esame usa quella della prof.'],
 ['err', 'Dare cinque legami a N o C. Mai.'],
 ['err', 'Espandere quando non serve: prima il conto normale, poi l’eccezione.'],
 ['ricorda', ['I tre casi e come li riconosci prima di disegnare.', 'Perché BF₃ non ha un doppio legame.', 'La procedura per il guscio espanso.', 'Che cosa non torna in O₂.']],
 ['prova', [
  ['SF₄: doppietti sullo zolfo?', 'Disponibili 34; 4 legami 8, F 24: avanzano 2. Un doppietto.'],
  ['PCl₅ esiste, NCl₅ no. Perché?', 'N è del secondo periodo: non supera l’ottetto.'],
  ['NO₂ è un radicale?', 'Sì: 5 + 12 = 17 elettroni, dispari.']]]
] },

'd5-6': { domanda: 'L’acqua è piegata e l’anidride carbonica è dritta. Chi l’ha deciso?', pezzi: [
 ['h', 'I palloncini'],
 ['p', 'Lega insieme quattro palloncini per il nodo. Si dispongono da soli il più lontano possibile, a tetraedro, senza che tu li sistemi. Le coppie di elettroni fanno lo stesso, perché si <b>respingono</b>. Questa è tutta la teoria <b>VSEPR</b>.'],
 ['f', 'SN = atomi legati + doppietti solitari', [['SN', 'numero sterico dell’<b>atomo centrale</b>'], ['atomi legati', 'un doppio o un triplo legame conta <b>uno</b>: punta in una sola direzione']]],
 ['fig', [
  mol(160, 172, 'SN 2: lineare, 180 gradi', [[26, 68, 'X'], [80, 68, 'A'], [134, 68, 'X']], [[0, 1, 1], [1, 2, 1]], sotto('SN 2: lineare', '180°')),
  mol(160, 172, 'SN 3: triangolare, 120 gradi', [[80, 66, 'A'], [80, 18, 'X'], [36, 98, 'X'], [124, 98, 'X']], [[0, 1, 1], [0, 2, 1], [0, 3, 1]], sotto('SN 3: trigonale', '120°')),
  mol(160, 172, 'SN 4: tetraedro, 109,5 gradi', [[80, 62, 'A'], [80, 16, 'X'], [32, 84, 'X'], [104, 112, 'X'], [128, 72, 'X']], [[0, 1, 1], [0, 2, 1], [0, 3, 'c'], [0, 4, 't']], sotto('SN 4: tetraedro', '109,5°')),
  mol(160, 172, 'SN 5: bipiramide trigonale, 90 e 120 gradi', [[80, 66, 'A'], [80, 16, 'X'], [80, 116, 'X'], [30, 66, 'X'], [122, 94, 'X'], [122, 42, 'X']], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 'c'], [0, 5, 't']], sotto('SN 5: bipiramide', '90° e 120°')),
  mol(160, 172, 'SN 6: ottaedro, 90 gradi', [[80, 66, 'A'], [80, 16, 'X'], [80, 116, 'X'], [36, 90, 'X'], [124, 90, 'X'], [36, 42, 'X'], [124, 42, 'X']], [[0, 1, 1], [0, 2, 1], [0, 3, 'c'], [0, 4, 'c'], [0, 5, 't'], [0, 6, 't']], sotto('SN 6: ottaedro', '90°'))],
  'Cuneo pieno: viene verso di te. Tratteggiato: va indietro. Linea: nel foglio.'],
 ['h', 'Due nomi diversi, da non confondere'],
 ['p', 'I doppietti <b>occupano posto</b> ma quando descrivi la forma <b>non li nomini</b>. Come un tavolo da quattro con due sedie vuote: il tavolo è da quattro, ma le persone sono due. L’acqua ha SN 4, disposizione tetraedrica, forma <b>angolare</b>.'],
 ['tab', ['SN', 'Doppietti', 'Forma della molecola', 'Esempio'], [
  ['3', '0', 'trigonale planare', 'BF₃'], ['3', '1', 'angolare', 'SO₂, O₃'],
  ['4', '0', 'tetraedrica', 'CH₄'], ['4', '1', 'piramide trigonale', 'NH₃'], ['4', '2', 'angolare', 'H₂O'],
  ['5', '0', 'bipiramide trigonale', 'PCl₅'], ['5', '1', 'altalena', 'SF₄'], ['5', '2', 'a T', 'ClF₃'], ['5', '3', 'lineare', 'I₃⁻, XeF₂'],
  ['6', '0', 'ottaedrica', 'SF₆'], ['6', '1', 'piramide quadrata', 'BrF₅'], ['6', '2', 'planare quadrata', 'IF₄⁻, XeF₄']]],
 ['h', 'I doppietti sono ingombranti'],
 ['p', 'Una coppia di legame è tirata da due nuclei, quindi è stretta. Un doppietto solitario è tirato da uno solo e si allarga. Quindi spinge di più: <b>solitario–solitario > solitario–legame > legame–legame</b>, e gli angoli fra i legami si <b>chiudono</b>.'],
 ['fig', [mol(160, 172, 'Metano, 109,5 gradi', [[80, 62, 'C'], [80, 16, 'H'], [34, 86, 'H'], [100, 110, 'H'], [128, 74, 'H']], [[0, 1, 1], [0, 2, 1], [0, 3, 'c'], [0, 4, 't']], sotto('CH₄', '109,5°')), mol(160, 172, 'Ammoniaca, 107,3 gradi, un doppietto', [[80, 62, 'N', [90]], [36, 90, 'H'], [92, 112, 'H'], [128, 82, 'H']], [[0, 1, 1], [0, 2, 'c'], [0, 3, 't']], nube(80, 60, 90) + sotto('NH₃', '107,3°')), mol(160, 172, 'Acqua, 104,5 gradi, due doppietti', [[80, 62, 'O', [130, 50]], [44, 102, 'H'], [116, 102, 'H']], [[0, 1, 1], [0, 2, 1]], nube(80, 60, 130) + nube(80, 60, 50) + sotto('H₂O', '104,5°'))], 'Tutte e tre SN 4. Ogni doppietto (giallo) schiaccia un po’ i legami.'],
 ['p', 'Con SN 5 i posti non sono uguali. Un doppietto va sull’<b>equatore</b>, dove ha solo 2 vicini a 90°; in cima ne avrebbe 3. Con SN 6 due doppietti si mettono ai lati <b>opposti</b>.'],
 ['p', 'Due finezze. Scendendo in un gruppo l’angolo cala ancora (PH₃ 93,5°). E un legame doppio, con più elettroni, spinge più di un singolo: in SOCl₂ l’angolo O–S–Cl è 107,4°, Cl–S–Cl solo 96,5°.'],
 ['slide', 'Per NH₃ le slide usano due valori, 107,3° (slide 46) e 106,7° (slide 47). Sono misure diverse della stessa cosa: scrivi «circa 107°».'],
 ['es', 'tutta la catena', 'Forma di SF₄ e di SO₂.', [
  '<b>SF₄.</b> 34 elettroni: 4 legami, un doppietto su S. SN = 4 + 1 = 5.', '<b>Forma.</b> Bipiramide meno un posto equatoriale: altalena.', '<b>SO₂.</b> 18 elettroni: un doppietto su S, 2 atomi. SN = 2 + 1 = 3.', '<b>Forma.</b> Angolare, poco meno di 120°.'],
  'Se salti Lewis e conti solo gli atomi, sbagli tutti e due.'],
 ['p', 'Con più centri (etanolo, per dire) si guarda un atomo alla volta. Con la risonanza, una forma qualunque: danno tutte lo stesso SN.'],
 ['err', 'Contare un doppio legame come due. In CO₂ SN è 2, non 4.'],
 ['err', 'Contare i doppietti degli atomi <b>esterni</b>. Solo quelli del centro.'],
 ['err', 'Rispondere «tetraedrica» per l’acqua.'],
 ['ricorda', ['Il principio in una frase.', 'Le cinque disposizioni con gli angoli.', 'Che forma resta togliendo uno o due doppietti da SN 4, 5, 6.', 'Perché 109,5, 107,3, 104,5.']],
 ['prova', [
  ['NO₃⁻?', 'SN 3 senza doppietti su N: trigonale planare, 120°.'],
  ['NH₄⁺ e NH₃: chi ha l’angolo più grande?', 'NH₄⁺: niente doppietti, 109,5°.'],
  ['XeF₂ ha SN 5. Perché è lineare?', 'Tre doppietti sull’equatore, i due F in cima e in fondo.']]]
] },

'd5-7': { domanda: 'CO₂ ha due legami polari. Perché la molecola non lo è?', pezzi: [
 ['h', 'Il tiro alla fune'],
 ['p', 'Ogni legame polare è qualcuno che tira una fune verso il lato negativo. Se due tirano in versi <b>opposti</b> con la stessa forza, il nodo non si muove. Se tirano tutti e due in avanti, si muove eccome. La polarità della molecola è la <b>somma delle frecce</b>.'],
 ['f', 'μ = Q · r', [['μ', 'momento di dipolo'], ['Q', 'la carica parziale δ, in C'], ['r', 'distanza fra le due cariche, in m'], ['debye', '1 D vale 3,336 · 10⁻³⁰ C·m']]],
 ['p', 'Nelle slide la freccia punta verso il <b>negativo</b>, con una crocetta sul lato positivo.'],
 ['fig', [mol(160, 172, 'CO2: due frecce uguali e opposte, somma zero', [[26, 80, 'O'], [80, 80, 'C'], [134, 80, 'O']], [[0, 1, 2], [1, 2, 2]], T.freccia(70, 52, 24, 52, C.p) + T.freccia(90, 52, 136, 52, C.p) + sotto('CO₂', 'somma zero')), mol(160, 172, 'Acqua: due frecce verso O che si sommano in una freccia verso l’alto', [[80, 72, 'O'], [40, 112, 'H'], [120, 112, 'H']], [[0, 1, 1], [0, 2, 1]], T.freccia(24, 98, 56, 66, C.p) + T.freccia(136, 98, 104, 66, C.p) + T.freccia(80, 50, 80, 12, C.d) + s(90, 26, 'totale', { c: C.d, g: 13 }) + sotto('H₂O', 'si sommano'))], 'Azzurro: un legame. Rosa: il totale. Conta la <b>forma</b>, non solo i legami.'],
 ['h', 'Le regole, che sono sempre la stessa'],
 ['ul', ['<b>Nessun doppietto sul centro e atomi esterni tutti uguali</b>: simmetria perfetta, <b>apolare</b>. CO₂, BF₃, CCl₄, PCl₅, SF₆.', '<b>Atomi esterni diversi</b>: di solito <b>polare</b>. CHCl₃, SCO.', '<b>Doppietti sul centro</b>: di solito <b>polare</b>. H₂O, NH₃, SO₂, SF₄.']],
 ['int', '«Di solito» perché ci sono due eccezioni: le forme <b>lineare con tre doppietti</b> (XeF₂) e <b>planare quadrata</b> (XeF₄). I doppietti ci sono, ma stanno in posizioni opposte e si annullano: apolari. Nelle slide non sono discusse.'],
 ['h', 'La scaletta'],
 ['ul', ['Lewis.', 'SN e forma.', 'Legami polari? Se tutti puri, stop: apolare.', 'Le frecce si annullano? Guarda la simmetria.']],
 ['es', 'tre casi in fila', 'BF₃, NF₃, CHCl₃.', [
  '<b>BF₃.</b> SN 3, nessun doppietto, tre F uguali a 120°: si annullano. Apolare.', '<b>NF₃.</b> SN 4 con un doppietto: piramide. I tre F tirano tutti dalla stessa parte. Polare.', '<b>CHCl₃.</b> Tetraedro, ma con un H al posto di un Cl. Polare.'],
  'BF₃ e NF₃ hanno la stessa formula «uno a tre» e risultato opposto. Decide il doppietto.'],
 ['es', 'quanta carica c’è in HCl?', 'μ = 1,08 D e distanza 127 pm (dati di tabella, non delle slide). Quale frazione di elettrone si è spostata?', [
  '<b>In SI.</b> 1,08 · 3,336 · 10⁻³⁰ = 3,60 · 10⁻³⁰ C·m.', '<b>Carica.</b> ' + fr('3,60 · 10⁻³⁰', '1,27 · 10⁻¹⁰') + ' = 2,83 · 10⁻²⁰ C.', '<b>Frazione.</b> ' + fr('2,83 · 10⁻²⁰', '1,602 · 10⁻¹⁹') + ' = 0,18.'],
  'Il 18% di un elettrone. Ecco che cosa vuol dire «parziale».'],
 ['h', 'A che serve saperlo'],
 ['p', 'Molecole polari si attraggono fra loro, più con meno: bollono più in alto e si sciolgono nei solventi polari. Un filo d’acqua si piega vicino a una penna strofinata, uno di esano no: è la foto della slide 60.'],
 ['err', '«Ha legami polari, quindi è polare». È l’errore classico: CO₂, CCl₄, SF₆.'],
 ['err', 'Disegnare CHCl₃ in piano, con Cl opposto a Cl, e concludere che si annulla. È un tetraedro.'],
 ['ricorda', ['Il paragone del tiro alla fune.', 'I quattro passi.', 'Tre molecole apolari con legami polari.', 'Le due eccezioni con i doppietti.']],
 ['prova', [
  ['CH₂Cl₂ è polare?', 'Sì: tetraedro con atomi diversi, qualunque disposizione.'],
  ['SCO è lineare come CO₂. Perché è polare?', 'I due legami tirano con forza diversa.'],
  ['O₃ è fatto di atomi uguali. Può essere polare?', 'Sì, un poco: è angolare e con cariche formali, quindi gli elettroni non sono distribuiti in modo simmetrico.']]]
] },

'd5-8': { domanda: 'L’acqua pesa 18 e bolle a 100 °C. L’ossigeno pesa 32 e bolle a −183. Come mai?', pezzi: [
 ['h', 'Le forze fra una molecola e l’altra'],
 ['p', 'Quando l’acqua bolle le molecole <b>non si rompono</b>: si separano l’una dall’altra. Il punto di ebollizione non misura quindi i legami <b>dentro</b>, ma le attrazioni <b>fra</b> le molecole. Sono deboli e reversibili, ma decidono se una cosa è gas, liquida o solida.'],
 ['tab', ['Forza (slide 63)', 'kJ/mol', 'Chi la fa'], [['<b>London</b>: dipolo istantaneo–indotto', '0,05–10', '<b>tutti</b>'], ['<b>Debye</b>: dipolo–dipolo indotto', '2–10', 'polare con apolare'], ['<b>dipolo–dipolo</b>', '5–25', 'polare con polare'], ['<b>legame a idrogeno</b>', '10–40', 'H su N, O, F'], ['<b>ione–dipolo</b>', '40–600', 'sale in acqua']]],
 ['p', 'Per confronto, un legame covalente vale 150–950 kJ/mol. Ma le fasce si <b>sovrappongono</b>: l’ordine è una tendenza, non una legge.'],
 ['int', 'La slide 63 chiama «forza di van der Waals» solo la dipolo–dipolo. In molti libri il nome indica <b>tutte</b> le prime tre insieme (e la dipolo–dipolo si chiama di Keesom). Se la domanda è ambigua, specifica.'],
 ['h', 'London: la forza di chi non ha niente'],
 ['p', 'Una molecola apolare è simmetrica <b>in media</b>. In un dato istante però gli elettroni possono trovarsi un po’ di più da una parte: un dipolo che dura un attimo, che ne provoca uno nel vicino. Come una spinta sull’autobus affollato: uno si sbilancia e sbilancia l’altro.'],
 ['p', 'Più elettroni e più volume, più la nuvola è deformabile: <b>polarizzabile</b>. Ecco perché gli alogeni passano da gas a solido.'],
 ['fig', T.grafico({ alt: 'Temperature di ebollizione degli alogeni: F2 meno 188, Cl2 meno 34, Br2 59, I2 184 gradi; la temperatura ambiente passa fra Cl2 e Br2.', x: [0.5, 4.8, ''], y: [-220, 230, 'T di ebollizione (°C)'], tx: [[1, 'F₂'], [2, 'Cl₂'], [3, 'Br₂'], [4, 'I₂']], ty: [[-188, '−188'], [-34, '−34'], [59, '59'], [184, '184']], seg: [[0.5, 25, 4.6, 25, C.s, 1], [1, -188, 2, -34, C.p], [2, -34, 3, 59, C.p], [3, 59, 4, 184, C.p]], punti: [[1, -188, C.p], [2, -34, C.p], [3, 59, C.p], [4, 184, C.p]], testi: [[0.6, 40, 'ambiente', { c: C.s }], [2.3, -120, 'più elettroni,', {}], [2.3, -160, 'più London', {}]] }), 'Slide 65 (valori di tabella). Tutte apolari: qui agisce solo London.'],
 ['h', 'Legame a idrogeno: il caso speciale'],
 ['p', 'H ha un solo elettrone. Se è legato a N, O o F, glielo tirano via quasi del tutto e resta un protone <b>quasi nudo</b>, piccolissimo. Può avvicinarsi moltissimo al doppietto di un’altra molecola.'],
 ['f', 'X–H ··· Y', [['X', 'N, O, F: tira l’elettrone di H'], ['Y', 'N, O, F con un <b>doppietto</b> libero'], ['···', 'fra molecole: circa 10 volte più debole di O–H']]],
 ['p', 'La slide 66 aggiunge Cl all’elenco. Ha l’elettronegatività giusta ma è grande, e il legame che fa è molto debole: negli esercizi lavora con N, O, F.'],
 ['fig', T.svg(336, 176, 'Due molecole d’acqua: l’H di una punta verso il doppietto dell’O dell’altra; linea tratteggiata del legame a idrogeno', T.linea(70, 82, 40, 120, C.tx, 0, 3) + T.linea(80, 80, 132, 80, C.tx, 0, 3) + T.linea(146, 80, 214, 80, C.s, 1, 3) + T.linea(240, 72, 272, 40, C.tx, 0, 3) + T.linea(240, 88, 272, 120, C.tx, 0, 3) + T.palla(72, 80, 20, C.d, 'O', 0.5) + T.palla(36, 126, 12, C.mu, 'H', 0.5) + T.palla(136, 80, 12, C.mu, 'H', 0.5) + T.palla(236, 80, 20, C.d, 'O', 0.5) + T.palla(278, 34, 12, C.mu, 'H', 0.5) + T.palla(278, 126, 12, C.mu, 'H', 0.5) + s(180, 68, '···', { a: 'middle', b: 1, c: C.s }) + s(136, 58, 'δ+', { a: 'middle', c: C.p }) + s(226, 52, 'δ−', { a: 'middle', c: C.d }) + s(168, 164, 'tratteggiato: legame a idrogeno', { a: 'middle', g: 13 })), 'I legami O–H (linee piene) sono covalenti. Quello a idrogeno è fra una molecola e l’altra.'],
 ['ul', ['<b>Acqua a 100 °C.</b> H₂S, più pesante, bolle a −60: non fa legami a idrogeno.', '<b>Il ghiaccio galleggia.</b> Ogni molecola ne lega quattro a tetraedro, con molto vuoto: 0,9163 g/cm³ contro 1.', '<b>Alcol e ammoniaca in acqua.</b> Si legano all’acqua come se fossero acqua.', '<b>DNA, cellulosa, proteine</b>: tenuti in forma così.']],
 ['es', 'quanto si gonfia il ghiaccio', 'Un litro d’acqua (1000 g) congela. Che volume occupa?', ['<b>Volume.</b> ' + fr('1000', '0,9163') + ' = 1091 cm³.'], 'Il 9% in più: la bottiglia in freezer si rompe.'],
 ['p', '<b>Ione–dipolo</b>: è come l’acqua smonta il sale. Circonda Na⁺ con gli O e Cl⁻ con gli H. La somma di tante attrazioni paga il reticolo.'],
 ['h', 'Confrontare due sostanze'],
 ['ul', ['<b>H su N, O, F?</b> Di solito vince.', '<b>Polare?</b> A massa simile, vince la polare.', '<b>Massa molto diversa?</b> London può ribaltare tutto.']],
 ['es', 'stessa formula, vita diversa', 'Etanolo CH₃CH₂OH e dimetiletere CH₃OCH₃ sono tutti e due C₂H₆O. Chi bolle più in alto?', ['<b>London.</b> Uguale: stessi elettroni.', '<b>Dipolo.</b> Polari tutti e due.', '<b>Idrogeno.</b> Etanolo ha O–H; l’etere ha solo C–H.'], 'L’etanolo: 78 °C contro −24 (valori di tabella). Tutta la differenza è un H attaccato al posto giusto.'],
 ['err', 'Dire che CH₄ fa legami a idrogeno perché ha H. Deve essere legato a N, O o F.'],
 ['err', 'Dire che bollendo si rompono i legami O–H.'],
 ['err', 'Scrivere «solo dipolo–dipolo» per una molecola polare. London c’è <b>sempre</b>.'],
 ['ricorda', ['Le cinque forze in ordine, con chi le fa.', 'Come nasce la forza di London.', 'Le due condizioni del legame a idrogeno.', 'Perché il ghiaccio galleggia.']],
 ['prova', [
  ['Che forze agiscono in HCl liquido?', 'London e dipolo–dipolo.'],
  ['Bolle più in alto CH₄ o SiH₄?', 'SiH₄: apolari tutti e due, ma ha più elettroni.'],
  ['CCl₄ è apolare e bolle a 77 °C, HCl è polare e bolle a −85. Contraddizione?', 'No: CCl₄ ha molti più elettroni, London qui vince.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
