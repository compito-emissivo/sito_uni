/* Teoria del Blocco 3 · dispensa 7 (stati di ossidazione), 14 slide della prof, con le regole della 8 bis.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d7_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C;

function mezzo(x, y, t, c, o) { return s(x, y, t, { a: 'middle', b: 1, c: c || C.tx, g: o || 17 }); }
function punti(x, y, c) { return '<circle cx="' + x + '" cy="' + (y - 5) + '" r="3.4" fill="' + c + '"/><circle cx="' + x + '" cy="' + (y + 5) + '" r="3.4" fill="' + c + '"/>'; }
function acqua(tipo) {
 var h = '';
 if (tipo) h += '<rect x="42" y="38" width="76" height="52" rx="22" fill="var(--p)" fill-opacity=".25" stroke="var(--p)" stroke-width="2"/>';
 else h += T.linea(50, 36, 50, 92, C.s, 1, 2) + T.linea(110, 36, 110, 92, C.s, 1, 2);
 h += mezzo(24, 70, 'H') + mezzo(80, 70, 'O') + mezzo(136, 70, 'H') + punti(50, 64, C.s) + punti(110, 64, C.s) + '<circle cx="75" cy="46" r="3" fill="var(--p)"/><circle cx="85" cy="46" r="3" fill="var(--p)"/><circle cx="75" cy="82" r="3" fill="var(--p)"/><circle cx="85" cy="82" r="3" fill="var(--p)"/>';
 h += mezzo(24, 26, tipo ? '+1' : '0', C.d, 15) + mezzo(80, 26, tipo ? '−2' : '0', C.p, 15) + mezzo(136, 26, tipo ? '+1' : '0', C.d, 15);
 return T.svg(160, 158, tipo ? 'Numero di ossidazione nell’acqua: tutti gli elettroni di legame vanno a O, che vale meno 2; ogni H vale più 1' : 'Carica formale nell’acqua: ogni coppia è divisa a metà, tutti zero', h + s(80, 122, tipo ? 'n.o.: tutto a O' : 'FC: a metà', { a: 'middle', b: 1 }) + s(80, 144, tipo ? 'O ne ha 8, ne aveva 6' : 'ognuno il suo', { a: 'middle', g: 13 }));
}
function catena(nn, alt, w) {
 var h = '', n = nn.length, i, x, p = 62, x0 = w / 2 - (n - 1) * p / 2;
 for (i = 0; i < n; i++) {
  x = x0 + i * p;
  if (i < n - 1) h += T.linea(x + 11, 84, x + p - 11, 84, C.tx, 0, 2);
  h += T.linea(x, 70, x, 52, C.mu, 0, 2) + T.linea(x, 98, x, 112, C.mu, 0, 2) + mezzo(x, 48, 'H', C.mu, 15) + mezzo(x, 128, 'H', C.mu, 15) + mezzo(x, 90, 'C') + mezzo(x, 24, nn[i], C.p, 16);
 }
 h += T.linea(x0 - 11, 84, x0 - 30, 84, C.mu, 0, 2) + mezzo(x0 - 40, 90, 'H', C.mu, 15) + T.linea(x + 11, 84, x + 30, 84, C.mu, 0, 2) + mezzo(x + 40, 90, 'H', C.mu, 15);
 return T.svg(w, 140, alt, h);
}

SITO.teoria('chimica', 'b3', {
'd7': { filo: 'Il <b>numero di ossidazione</b> (n.o.) è un trucco contabile: fai finta che in ogni legame il più forte si prenda <b>tutto</b>, e guardi chi ci guadagna e chi ci perde. Serve due volte: per dare i nomi (dispensa 8) e per bilanciare le redox (dispensa 9). Impararlo bene adesso fa risparmiare ore dopo.' },

'd7-1': { domanda: 'Nell’acqua nessuno è uno ione. Allora perché scriviamo H +1 e O −2?', pezzi: [
 ['h', 'Il gioco del «prende tutto il più forte»'],
 ['p', 'Nella realtà i legami dell’acqua sono condivisi. Però per tenere i conti conviene fingere: ogni coppia di legame va <b>intera</b> all’atomo più elettronegativo. Poi confronti quanti elettroni ha ora con quanti ne aveva da solo.'],
 ['f', 'n.o. = elettroni di valenza − elettroni che restano', [['positivo', 'ne ha <b>persi</b>'], ['negativo', 'ne ha <b>presi</b>'], ['fra atomi uguali', 'si divide a metà: il contributo è 0']]],
 ['fig', [acqua(0), acqua(1)], 'Stessa molecola, due contabilità. A sinistra la carica formale (dispensa 5), a destra il n.o.'],
 ['es', 'il conto della definizione', 'H₂O e BF₃, come nelle slide 3 e 4.', ['<b>O</b> in H₂O: 6 di valenza, ne restano 8. 6 − 8 = −2.', '<b>H</b>: 1 di valenza, ne restano 0. 1 − 0 = +1.', '<b>B</b> in BF₃: 3 − 0 = +3. <b>F</b>: 7 − 8 = −1.'], 'Somme: 2 − 2 = 0 e 3 − 3 = 0. Molecole neutre, conti in pari.'],
 ['idea', 'Se il composto è ionico non è più una finzione: Na⁺ in NaCl vale +1 e ha <b>davvero</b> perso un elettrone.'],
 ['h', 'Le regole, in ordine di precedenza'],
 ['p', 'Nessuno rifà il conto ogni volta. Bastano poche regole, e quando litigano <b>vince quella più in alto</b>.'],
 ['tab', ['', 'Chi', 'n.o.', 'Eccezioni'], [
  ['1', 'elemento da solo (O₂, Fe, S₈)', '0', 'nessuna'], ['2', 'ione di un solo atomo', 'la sua carica', 'nessuna'],
  ['3', 'F', '−1', 'nessuna'], ['4', 'alcalini; alcalino-terrosi', '+1; +2', 'nessuna'],
  ['5', 'H', '+1', '−1 negli idruri dei metalli (LiH, CaH₂)'], ['6', 'O', '−2', '−1 nei perossidi, −½ nei superossidi, +2 in OF₂'],
  ['7', 'Cl, Br, I', '−1', 'positivi quando sono legati a O o F']]],
 ['int', 'L’ordine numerato non è nelle slide: l’ho messo io perché risolve da solo le eccezioni. In OF₂ comanda F (regola 3), e O deve arrangiarsi con +2. In LiH comanda Li, e H resta con −1.'],
 ['p', 'Poi c’è la regola che chiude tutto:'],
 ['f', 'somma dei n.o. = carica totale', [['ogni atomo', 'si conta quante volte compare: usa gli <b>indici</b>'], ['molecola', 'la somma fa 0'], ['ione', 'la somma fa la sua carica, non 0']]],
 ['es', 'trovare l’incognita', 'Na₂SO₄, PO₄³⁻, K₂Cr₂O₇.', [
  '<b>Na₂SO₄.</b> 2(+1) + x + 4(−2) = 0, quindi x = +6.', '<b>PO₄³⁻.</b> x + 4(−2) = −3, quindi x = +5.', '<b>K₂Cr₂O₇.</b> 2(+1) + 2x + 7(−2) = 0. Allora 2x = 12, quindi x = +6.'],
  'In PO₄³⁻ a destra va −3. Nel dicromato ricordati di dividere per 2: il n.o. è <b>di un</b> atomo.'],
 ['es', 'quando la regola 6 non vale', 'O in H₂O₂ e in KO₂.', ['<b>H₂O₂.</b> 2(+1) + 2x = 0: x = −1. È un perossido, c’è un legame O–O che si divide a metà.', '<b>KO₂.</b> +1 + 2x = 0: x = −½. Superossido.'], 'Il segnale: con O a −2, i conti di H o del metallo non tornerebbero.'],
 ['h', 'Controllare se il risultato è credibile'],
 ['ul', ['Il <b>massimo</b> è il numero del gruppo: S (VI) arriva a +6, Cl (VII) a +7, Mn a +7.', 'I valori di un non metallo scendono di solito <b>di 2 in 2</b>: Cl +7, +5, +3, +1, −1.', 'Se ti viene S +8 o N +7 hai sbagliato un conto.']],
 ['err', 'Scrivere sempre «= 0». Per uno ione è la carica.'],
 ['err', 'Dare il n.o. totale invece di quello per atomo: in Cr₂O₇²⁻ non è +12.'],
 ['err', 'Scrivere +6 e 6+ come se fossero uguali. In SO₄²⁻ non c’è nessuno ione S⁶⁺: è contabilità.'],
 ['ricorda', ['La definizione, con l’acqua come esempio.', 'Le sette regole in ordine.', 'Le tre eccezioni dell’ossigeno.', 'Come controllare un risultato strano.']],
 ['prova', [
  ['Mn in MnO₄⁻?', 'x + 4(−2) = −1, quindi +7: il massimo possibile.'],
  ['N in NH₄⁺?', 'x + 4(+1) = +1, quindi −3.'],
  ['H in CaH₂?', '−1: Ca è +2 e comanda lui.'],
  ['Cl in Cl₂ e in HClO?', '0 nel primo. Nel secondo +1 + x − 2 = 0: +1.']]]
] },

'd7-2': { domanda: 'Nel propano il carbonio viene −8/3. Un terzo di elettrone?', pezzi: [
 ['h', 'È una media, come 1,24 figli a famiglia'],
 ['es', 'C₃H₈ dalla formula', 'Il conto della slide 10.', ['3x + 8(+1) = 0.', '3x = −8, quindi x = −8/3.'], 'Nessuna famiglia ha 1,24 figli e nessun carbonio vale −8/3. È la <b>media</b> fra atomi che non sono tutti uguali.'],
 ['p', 'Per sapere quanto vale <b>ciascuno</b> serve la struttura. Guarda un C alla volta: ogni legame con H gli porta un elettrone (C è più elettronegativo), ogni legame con un altro C vale 0.'],
 ['fig', catena(['−3', '−2', '−3'], 'Propano: i carboni agli estremi hanno tre H e valgono meno 3, quello centrale due H e vale meno 2', 320), 'Quanti H ha un C, tanto è negativo.'],
 ['es', 'la media torna?', 'Propano e pentano.', ['<b>Propano.</b> −3 − 2 − 3 = −8 su 3 atomi: −8/3.', '<b>Pentano in fila.</b> −3 − 2 − 2 − 2 − 3 = −12 su 5: −12/5.', '<b>Pentano a croce</b> (un C con quattro CH₃). −3 − 3 − 3 − 3 + 0 = −12: ancora −12/5.'], 'Due strutture diverse, stessa media. Il n.o. medio <b>non vede</b> la struttura.'],
 ['slide', 'La slide 12 chiama «iso-pentano» la molecola a croce. Quella è il <b>neopentano</b> (2,2-dimetilpropano). L’isopentano ha un solo ramo laterale e valori −3, −3, −3, −2, −1: somma ancora −12. Il ragionamento della slide resta giusto, è il nome che non va.'],
 ['es', 'I₃⁻, slide 13', 'Quanto vale ogni iodio?', ['<b>Media.</b> 3x = −1, quindi x = −1/3.', '<b>Struttura</b> (dispensa 5). I due esterni: 0. Quello centrale: −1.', '<b>Controllo.</b> 0 − 1 + 0 = −1.'], 'Qui le coppie sono fra atomi uguali, quindi divise a metà: il n.o. coincide con la carica formale.'],
 ['p', 'Quando usi quale? Per <b>bilanciare</b> una redox va bene anche la media: conta il totale di elettroni. Se ti chiedono il n.o. <b>di quell’atomo</b>, disegna.'],
 ['h', 'N.o. e carica formale: due bugie utili'],
 ['tab', ['', 'Carica formale', 'N.o.'], [['coppia di legame', 'divisa a metà', 'tutta al più elettronegativo'], ['finge che il legame sia', 'covalente puro', 'ionico'], ['serve per', 'scegliere la struttura di Lewis', 'nomi e redox'], ['somma', 'carica totale', 'carica totale']]],
 ['es', 'il caso che le fa litigare: CO', 'Triplo legame, un doppietto a testa.', ['<b>FC.</b> C: 4 − 2 − 3 = −1. O: 6 − 2 − 3 = +1.', '<b>N.o.</b> I 6 elettroni di legame vanno a O. C: 4 − 2 = +2. O: 6 − 8 = −2.'], 'Segni opposti sullo stesso atomo. Nessuna delle due è «la carica vera»: sono i due estremi, e la realtà sta in mezzo.'],
 ['idea', 'Affitto di una casa in due. Una contabilità dice «metà a testa», l’altra «paga tutto chi guadagna di più». I numeri sono diversi, la casa è la stessa.'],
 ['err', 'Scartare −8/3 pensando di aver sbagliato. Una frazione è lecita: vuol dire che ci sono atomi diversi fra loro.'],
 ['err', 'Contare anche i legami C–C. Atomi uguali: zero.'],
 ['err', 'Usare il n.o. per decidere quale Lewis è migliore. Per quello c’è la carica formale.'],
 ['ricorda', ['Perché può venire una frazione.', 'Come leggi il n.o. di ogni C in una catena.', 'Perché due isomeri hanno la stessa media.', 'CO: FC e n.o. a confronto.']],
 ['prova', [
  ['Etanolo CH₃–CH₂–OH: n.o. dei due C?', 'CH₃: −3. CH₂OH: due H danno −2, O gliene toglie uno, +1: −1.'],
  ['E la media dalla formula C₂H₆O?', '2x + 6 − 2 = 0, x = −2: è la media fra −3 e −1.'],
  ['N in NH₄⁺: FC e n.o.?', 'FC +1, n.o. −3.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
