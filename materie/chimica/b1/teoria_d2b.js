/* Teoria del Blocco 1 · dispensa 2b (orbitali, configurazioni elettroniche), slide 62–112 della dispensa 2 della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d2_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

/* caselle: righe = [[nome, 'ud u u .']] ; u = freccia su, d = giù, . = casella vuota */
function caselle(alt, righe) {
 var h = '';
 righe.forEach(function (r, i) {
  var y = 10 + i * 48; h += s(6, y + 23, r[0], { b: 1, c: r[2] || C.tx });
  r[1].split(' ').forEach(function (z, k) { var x = 98 + k * 45; h += T.riq(x, y, 40, 34, { c: r[2] || C.tx }); if (/u/.test(z)) h += T.freccia(x + (z.length > 1 ? 13 : 20), y + 29, x + (z.length > 1 ? 13 : 20), y + 5, C.p); if (/d/.test(z)) h += T.freccia(x + 27, y + 5, x + 27, y + 29, C.d); });
 });
 return T.svg(330, 10 + righe.length * 48, alt, h);
}
function lobi(x, y, a) { var o = function (k, c, q) { return '<ellipse cx="' + (x + k * 26 * Math.cos(a)).toFixed(1) + '" cy="' + (y + k * 26 * Math.sin(a)).toFixed(1) + '" rx="25" ry="15" transform="rotate(' + (a * 180 / Math.PI).toFixed(0) + ' ' + (x + k * 26 * Math.cos(a)).toFixed(1) + ' ' + (y + k * 26 * Math.sin(a)).toFixed(1) + ')" fill="' + c + '" fill-opacity=".55" stroke="' + c + '"/>' + s(x + k * 30 * Math.cos(a), y + k * 30 * Math.sin(a) + 5, q, { a: 'middle', b: 1 }); }; return o(1, C.p, '+') + o(-1, C.d, '−'); }
function figForme() {
 var d = ''; [0, 1, 2, 3].forEach(function (k) { var a = Math.PI / 4 + k * Math.PI / 2, x = 80 + 27 * Math.cos(a), y = 76 + 27 * Math.sin(a), c = k % 2 ? C.d : C.p; d += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="26" ry="14" transform="rotate(' + (a * 180 / Math.PI).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="' + c + '" fill-opacity=".55" stroke="' + c + '"/>'; });
 var F = function (t, u, alt, dis) { return T.svg(160, 176, alt, dis + s(80, 146, t, { a: 'middle', b: 1 }) + s(80, 166, u, { a: 'middle', g: 13 })); };
 return [F('s: sfera', '1 orbitale', 'Orbitale s sferico', '<circle cx="80" cy="76" r="38" fill="var(--p)" fill-opacity=".55" stroke="var(--p)"/>' + s(80, 81, '+', { a: 'middle', b: 1 })),
  F('p: due lobi', '3 orientamenti', 'Orbitale p con due lobi di segno opposto e un piano nodale in mezzo', lobi(80, 76, -Math.PI / 2) + T.linea(24, 76, 136, 76, C.s, 1)),
  F('d: quattro lobi', '5 orbitali', 'Orbitale d a quadrifoglio con segni alternati', d)];
}
function figAufbau() {
 var R = [['1s'], ['2s', '2p'], ['3s', '3p', '3d'], ['4s', '4p', '4d', '4f'], ['5s', '5p', '5d', '5f'], ['6s', '6p', '6d'], ['7s', '7p']], h = '', k;
 for (k = 1; k <= 8; k++) { var alto = Math.min(k, 7), basso = Math.ceil((k + 1) / 2); if (k === 1) basso = 1; var lA = k - basso, x1 = 62 + lA * 56 + 24, y1 = 26 + (basso - 1) * 33 - 14, l2 = k - alto, x2 = 62 + l2 * 56 - 24, y2 = 26 + (alto - 1) * 33 + 14; h += T.freccia(x1, y1, x2, y2, C.s); }
 R.forEach(function (r, i) { r.forEach(function (t, l) { h += '<circle cx="' + (62 + l * 56) + '" cy="' + (26 + i * 33) + '" r="14" fill="var(--bg)" stroke="' + [C.p, C.d, C.ok, C.tx][l] + '" stroke-width="1.5"/>' + s(62 + l * 56, 31 + i * 33, t, { a: 'middle', g: 13 }); }); });
 return T.svg(330, 250, 'Schema delle diagonali: 1s; 2s; 2p 3s; 3p 4s; 3d 4p 5s; 4d 5p 6s; 4f 5d 6p 7s; 5f 6d 7p', h + s(292, 120, 'segui', { a: 'middle', g: 13, c: C.s }) + s(292, 138, 'le frecce', { a: 'middle', g: 13, c: C.s }));
}
function figBlocchi() {
 var h = '', B = function (x, y, w, z, c, t) { h += T.riq(x, y, w, z, { c: c, f: c, op: 0.25, r: 2 }) + s(x + w / 2, y + z / 2 + 5, t, { a: 'middle', b: 1 }); };
 B(12, 34, 34, 112, C.p, 's'); B(46, 82, 172, 64, C.ok, 'd'); B(218, 50, 104, 96, C.d, 'p'); B(80, 160, 210, 32, C.s, 'f');
 h += s(29, 24, '1–2', { a: 'middle', g: 13 }) + s(132, 74, '3–12', { a: 'middle', g: 13 }) + s(270, 42, '13–18', { a: 'middle', g: 13 }) + s(168, 212, 'larghezza: 2, 10, 6, 14 = i posti di s, d, p, f', { a: 'middle', g: 13 });
 return T.svg(336, 222, 'La tavola periodica divisa in blocchi: s a sinistra, d al centro, p a destra, f sotto', h);
}

SITO.teoria('chimica', 'b1', {
'd2b': { filo: 'Finora un elettrone solo. Ora ne metti dentro 11, 26, 92. Servono tre regole: <b>parti dal basso</b> (Aufbau), <b>massimo due per orbitale</b> (Pauli), <b>prima tutti separati</b> (Hund). Da queste tre righe esce la forma della tavola periodica, e dalla forma escono le proprietà della dispensa 3.' },

'd2b-1': { domanda: 'L’elettrone 1s sta più volentieri sul nucleo. Allora perché lo trovi più spesso lontano?', pezzi: [
 ['h', 'Le forme'],
 ['fig', figForme(), 'Il disegno racchiude circa il 95% della probabilità: è una convenzione, la nuvola non ha un bordo. I segni sono quelli di Ψ, non cariche.'],
 ['p', 'Ψ è il prodotto di due pezzi: Ψ = R(r) · Y(θ, φ). <b>R</b> dice quanto lontano, <b>Y</b> dice in che direzione. Gli s non hanno direzione: dipendono solo da r. I p e i d sì, e per questo i legami chimici hanno angoli precisi.'],
 ['h', 'I nodi: dove l’elettrone non sta mai'],
 ['p', 'Dove Ψ cambia segno passa per zero, e lì la probabilità è <b>nulla</b>. Come il punto fermo di una corda che vibra in due pezzi.'],
 ['f', 'nodi totali = n − 1     angolari = l     radiali = n − 1 − l', [['angolari', 'piani (o coni) che passano dal nucleo'], ['radiali', 'gusci sferici']]],
 ['tab', ['Orbitale', 'Totali', 'Angolari', 'Radiali'], [['1s', '0', '0', '0'], ['2s', '1', '0', '1'], ['2p', '1', '1', '0'], ['3s', '2', '0', '2'], ['3p', '2', '1', '1'], ['3d', '2', '2', '0']]],
 ['h', 'Densità in un punto e probabilità a una distanza'],
 ['p', 'Ecco la risposta alla domanda. Per l’1s, |Ψ|² è <b>massima sul nucleo</b>. Ma se chiedi «a che <b>distanza</b> lo trovo?» devi sommare tutti i punti a quella distanza, cioè un guscio sferico, la cui superficie è 4πr². Sul nucleo il guscio è grande zero.'],
 ['f', 'P(r) = 4πr² · |Ψ|²', [['|Ψ|²', 'quanto è fitta la nuvola <b>in un punto</b>: cala con r'], ['4πr²', '<b>quanti</b> punti ci sono a distanza r: cresce'], ['P(r)', 'il prodotto: sale e poi scende']]],
 ['idea', 'Una città: in centro la gente è fittissima, ma il centro è piccolo. Abita più gente in periferia, dove è meno fitta ma c’è molto più spazio. Il massimo è a metà strada.'],
 ['fig', T.grafico({ alt: 'Probabilità radiale: 1s ha un massimo a un raggio di Bohr; 2s un massimo piccolo vicino al nucleo, un nodo a due raggi e un massimo grande a circa cinque; 2p un massimo a quattro.', x: [0, 13, 'r / a_0'], y: [0, 0.6, 'P(r)'], tx: [[1, '1'], [2, '2'], [4, '4'], [5.24, '5,2'], [10, '10']], curve: [{ f: function (r) { return 4 * r * r * Math.exp(-2 * r); }, c: C.p }, { f: function (r) { return r * r * (2 - r) * (2 - r) * Math.exp(-r) / 8; }, c: C.s }, { f: function (r) { return Math.pow(r, 4) * Math.exp(-r) / 24; }, c: C.d, tr: 1 }], testi: [[1.7, 0.5, '1s', { c: C.p, b: 1 }], [7, 0.17, '2s', { c: C.s, b: 1 }], [2.6, 0.215, '2p', { c: C.d, b: 1 }]] }), 'Orbitali di H, calcolati. a₀ = 0,529 Å. Il massimo dell’1s cade proprio sul raggio di Bohr.'],
 ['p', 'Due cose da leggere. Primo: con <b>n</b> più grande la nuvola è più lontana, quindi l’atomo è più grande. Secondo: il 2s ha una gobbetta <b>vicinissima</b> al nucleo, il 2p no. Si dice che il 2s <b>penetra</b> di più. Tienilo a mente: tra due pagine spiega tutto.'],
 ['es', 'contare i nodi', 'Nodi del 4p?', ['<b>Totali.</b> 4 − 1 = 3.', '<b>Angolari.</b> l = 1: uno.', '<b>Radiali.</b> 3 − 1 = 2.'], 'Un piano e due sfere.'],
 ['err', 'Leggere + e − sui lobi come cariche. È il segno della funzione d’onda. Servirà per i legami (dispensa 6).'],
 ['err', 'Pensare che il 2p siano due elettroni, uno per lobo. È <b>un</b> orbitale, tutto intero.'],
 ['ricorda', ['Le forme di s, p, d e quanti sono.', 'La regola dei tre tipi di nodo.', 'Perché P(r) è zero sul nucleo anche se |Ψ|² è massima.', 'Che cosa vuol dire «penetrare».']],
 ['prova', [
  ['Quale orbitale con n = 3 non ha nodi radiali?', 'Il 3d: 3 − 1 − 2 = 0.'],
  ['2p_x e 2p_y: in che cosa sono diversi?', 'Solo nell’orientamento. Forma, energia e dimensione sono uguali.'],
  ['È più grande un 1s o un 3s?', '3s: n maggiore, nuvola più lontana.']]]
] },

'd2b-2': { domanda: 'Nell’idrogeno 2s e 2p hanno la stessa energia. Perché nel carbonio no?', pezzi: [
 ['h', 'Gli altri elettroni fanno ombra'],
 ['p', 'Con un elettrone solo c’è una sola forza: il nucleo che tira. Con tanti, ogni elettrone è anche <b>respinto</b> dagli altri. Quelli più interni si mettono in mezzo e coprono una parte della carica del nucleo, come chi ti sta davanti a un concerto. Si chiama <b>schermo</b>.'],
 ['f', 'Z_{eff} = Z − S', [['Z', 'carica vera del nucleo'], ['S', 'schermo degli altri elettroni'], ['Z_{eff}', 'la carica che quell’elettrone <b>sente</b> davvero']]],
 ['es', 'quanto sente l’ultimo elettrone del litio?', 'Dalla dispensa 3: per staccare l’elettrone 2s di Li (Z = 3) servono 5,4 eV. Con la formula di Bohr, che carica gli corrisponde?', [
  '<b>Al contrario.</b> 5,4 = 13,6 · Z_{eff}²/2², quindi Z_{eff} = 2 · √(5,4/13,6).',
  '<b>Conto.</b> 2 · √(5,4/13,6) = 1,26.'],
  'Circa 1,3 invece di 3 (è una stima). I due elettroni 1s nascondono quasi due protoni. Quasi: se lo schermo fosse perfetto verrebbe 1.'],
 ['h', 'Chi si infila sente di più'],
 ['p', 'Perché 1,26 e non 1? Perché il 2s ogni tanto si infila <b>dentro</b> l’1s, con la gobbetta che hai visto. Lì lo schermo non c’è e sente quasi tutto il nucleo. Il 2p, che la gobbetta non ce l’ha, resta fuori, è più schermato, e quindi sta <b>più in alto</b> in energia.'],
 ['f', 'penetrazione: s > p > d > f     energia: ns < np < nd < nf', [['verso opposto', 'chi penetra di più è più attratto, quindi più stabile, quindi più in <b>basso</b>']]],
 ['fig', figEnergie(), 'A sinistra l’idrogeno: conta solo n. A destra un atomo con tanti elettroni: conta anche l, e il 4s scivola sotto il 3d.'],
 ['idea', 'Il 4s ha n più grande, quindi dovrebbe stare sopra il 3d. Ma penetra tanto, e il 3d per niente. In atomi come K e Ca vince la penetrazione: <b>4s si riempie prima di 3d</b>. È l’inversione della slide 95.'],
 ['p', 'Un’ultima cosa che servirà nella dispensa 3. Gli elettroni dello <b>stesso</b> guscio si schermano poco fra loro: stanno fianco a fianco, non davanti. Quindi andando a destra in un periodo Z cresce di 1, S cresce di meno, e Z_{eff} <b>aumenta</b>.'],
 ['err', 'Dire che il 4s è sempre sotto il 3d. Vale quando li <b>riempi</b>. Una volta occupati, il 4s è il più esterno e il primo a svuotarsi (d2b-5).'],
 ['err', 'Pensare che lo schermo riduca la carica del nucleo. Il nucleo ha sempre Z protoni: cambia l’effetto su quell’elettrone.'],
 ['ricorda', ['Che cos’è lo schermo, con un paragone.', 'Perché 2s sta sotto 2p.', 'Perché 4s si riempie prima di 3d.', 'Perché Z_{eff} cresce lungo un periodo.']],
 ['prova', [
  ['Nell’idrogeno 3s e 3d hanno la stessa energia?', 'Sì: un elettrone solo, niente schermo, conta solo n.'],
  ['Chi sente più carica in Na, un 1s o il 3s?', 'L’1s: è il più interno, quasi non schermato.'],
  ['Chi è più schermato fra 4p e 4d?', '4d: penetra meno.']]]
] },

'd2b-3': { domanda: 'Sei su un autobus vuoto con file da due posti. Dove ti siedi?', pezzi: [
 ['h', 'Lo spin: il quarto numero'],
 ['p', 'Ogni elettrone si comporta come una minuscola calamita, che può puntare in due versi soltanto: su o giù. È lo <b>spin</b>, m_s = +½ o −½. Il disegno della pallina che ruota aiuta, ma non è una rotazione vera: è una proprietà dell’elettrone, come la carica.'],
 ['h', 'Le tre regole'],
 ['ul', ['<b>Aufbau</b>: si riempie dall’energia più bassa. Cioè l’acqua va prima sul fondo.', '<b>Pauli</b>: in un atomo non ci sono due elettroni con gli stessi quattro numeri. Se condividono n, l, m devono avere spin opposto: <b>due per orbitale, non di più</b>.', '<b>Hund</b>: se ci sono più orbitali con la <b>stessa energia</b>, prima uno per ciascuno, tutti con lo stesso spin; poi si accoppiano.']],
 ['idea', 'Hund è l’autobus: finché ci sono file libere ognuno si siede da solo. Ci si mette in due solo quando non c’è scelta. Il motivo è lo stesso: gli elettroni si <b>respingono</b>.'],
 ['fig', [caselle('Azoto 2p3: tre frecce in su in tre caselle diverse', [['N, 2p³', 'u u u', C.ok]]), caselle('Ossigeno 2p4: una casella con due frecce opposte e due con una sola', [['O, 2p⁴', 'ud u u', C.ok]])], 'Azoto: tre spaiati. Ossigeno: il quarto deve accoppiarsi, ne restano due spaiati.'],
 ['h', 'Quanti ce ne stanno'],
 ['tab', ['Sottolivello', 'Orbitali', 'Elettroni'], [['s', '1', '2'], ['p', '3', '6'], ['d', '5', '10'], ['f', '7', '14']]],
 ['f', 'per livello: 2n²', [['n²', 'orbitali'], ['2', 'elettroni in ciascuno: 2, 8, 18, 32']]],
 ['h', 'L’ordine'],
 ['fig', figAufbau(), 'Slide 102. Parti in alto e segui le diagonali una dopo l’altra.'],
 ['p', 'L’ordine è <b>1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s</b>. La regola dietro le diagonali: vince chi ha <b>n + l</b> più piccolo; a parità, n più piccolo. Per 4s fa 4 + 0 = 4, per 3d fa 3 + 2 = 5: prima 4s.'],
 ['es', 'quaterna di numeri', 'Scrivi i quattro numeri dell’ultimo elettrone del boro (2p¹).', [
  '<b>n = 2, l = 1</b> perché è un 2p.', '<b>m</b> può essere −1, 0 o +1: tre scelte equivalenti.', '<b>m_s</b> per convenzione +½.'],
  'Per esempio (2, 1, −1, +½). Anche (2, 1, 0, +½) è giusta.'],
 ['err', 'Applicare Hund fra orbitali con energia diversa. Il 2s si riempie con <b>due</b> elettroni prima di toccare il 2p.'],
 ['err', 'Mettere due frecce nello stesso verso in una casella. Viola Pauli.'],
 ['ricorda', ['Le tre regole, ognuna in una frase.', 'Perché Hund, in termini di forze.', 'I posti in s, p, d, f.', 'L’ordine fino al 4p senza guardare.']],
 ['prova', [
  ['Quanti spaiati ha il carbonio (2p²)?', 'Due, in due caselle diverse.'],
  ['(3, 1, 0, +½) e (3, 1, 0, −½) possono stare nello stesso atomo?', 'Sì: riempiono lo stesso orbitale con spin opposti.'],
  ['Chi viene prima, 5s o 4d?', '5s: 5 + 0 = 5 contro 4 + 2 = 6.']]]
] },

'd2b-4': { domanda: 'Perché la tavola periodica ha quella forma strana, con le torri ai lati e il buco in mezzo?', pezzi: [
 ['h', 'Perché è la mappa dei sottolivelli'],
 ['p', 'Mettendo gli elementi in fila per Z e andando a capo ogni volta che comincia un nuovo guscio, le larghezze sono obbligate: 2 posti per s, 6 per p, 10 per d, 14 per f. La tavola <b>è</b> l’Aufbau disegnato.'],
 ['fig', figBlocchi(), 'Slide 110. Sapendo questa mappa non serve la regola delle diagonali: leggi la tavola come un libro.'],
 ['ul', ['La <b>riga</b> (periodo) è l’n più grande occupato.', 'La <b>colonna</b> (gruppo) dice quanti elettroni di valenza: gruppi 1 e 2, il numero stesso; gruppi 13–18, il numero meno 10.', 'Nel blocco d la riga 4 riempie il <b>3</b>d: n − 1. Nel blocco f la riga 6 riempie il <b>4</b>f: n − 2.']],
 ['h', 'Scrivere una configurazione'],
 ['p', 'Esempio con il ferro, Z = 26. Riempi in ordine finché finisci gli elettroni: 1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁶. Controllo: la somma degli esponenti deve fare 26.'],
 ['p', 'Più corto: fino a 3p⁶ è l’argon, quindi <b>[Ar] 4s² 3d⁶</b>. Si parte sempre dal gas nobile <b>precedente</b>. Quello che resta fuori dalle parentesi è ciò che fa la chimica.'],
 ['es', 'dalla posizione alla configurazione', 'Selenio: periodo 4, gruppo 16. Configurazione?', [
  '<b>Gas nobile prima.</b> Ar (18).',
  '<b>Riga 4.</b> 4s², poi tutto il blocco d: 3d¹⁰.',
  '<b>Gruppo 16.</b> Valenza 16 − 10 = 6: due sono 4s, restano 4p⁴.',
  '<b>Controllo.</b> 18 + 2 + 10 + 4 = 34, che è Z del selenio.'],
  '[Ar] 4s² 3d¹⁰ 4p⁴.'],
 ['idea', 'Stessa colonna, stessa configurazione esterna, stessa chimica. Li, Na, K sono tutti «gas nobile + ns¹»: tutti vogliono liberarsi di quell’elettrone. Ecco perché Mendeleev, che di elettroni non sapeva niente, li aveva messi in fila.'],
 ['h', 'Le due eccezioni da sapere'],
 ['tab', ['Elemento', 'Ti aspetti', 'È'], [['Cr (24)', '[Ar] 4s² 3d⁴', '[Ar] 4s¹ 3d⁵'], ['Cu (29)', '[Ar] 4s² 3d⁹', '[Ar] 4s¹ 3d¹⁰']]],
 ['p', '4s e 3d hanno energie quasi uguali, e un sottolivello d <b>mezzo pieno</b> (5) o <b>pieno</b> (10) è un po’ più stabile. Basta un elettrone che si sposta dal 4s per arrivarci. Per questo funziona con Cr e Cu e non, per dire, con C.'],
 ['p', 'La slide 106 mette i puntini proprio dove stanno Cr e Cu, ma la 107 fa vedere lo stesso fenomeno una riga sotto: Mo è 4d⁵ 5s¹ e Ag è 4d¹⁰ 5s¹. Altre eccezioni esistono (Nb, Pd): non seguono una regola semplice, quindi tieni a mente soprattutto Cr e Cu.'],
 ['err', 'Scrivere 4d⁶ per il ferro perché sta nella riga 4. È <b>3</b>d⁶.'],
 ['err', 'Usare il gas nobile della stessa riga. Per Cl è [Ne], non [Ar].'],
 ['ricorda', ['I quattro blocchi e quanto sono larghi.', 'Come leggi periodo ed elettroni di valenza dalla posizione.', 'Forma abbreviata: quale gas nobile.', 'Cr e Cu, e perché.']],
 ['prova', [
  ['Silicio (Z = 14)?', '[Ne] 3s² 3p²: quattro elettroni di valenza.'],
  ['Chi è [Kr] 5s¹?', 'Rubidio: periodo 5, gruppo 1.'],
  ['Quanti elementi ci sono nel periodo 4? Perché?', '18: due 4s, dieci 3d, sei 4p.']]]
] },

'd2b-5': { domanda: 'Il ferro perde due elettroni. Quali?', pezzi: [
 ['h', 'Escono i più esterni, non gli ultimi arrivati'],
 ['p', 'Il ferro è [Ar] 4s² 3d⁶, e il 3d è stato riempito per ultimo. Verrebbe da togliere quelli. Invece escono i <b>4s</b>. Riempire e svuotare sono due domande diverse: per uscire conta chi sta <b>più fuori</b>, cioè chi ha <b>n più grande</b>.'],
 ['idea', 'Una stanza affollata: l’ultimo entrato può essere finito in fondo, ma il primo a uscire è chi sta vicino alla porta.'],
 ['fig', caselle('Ferro neutro: 4s pieno, 3d con sei elettroni; Fe2+: 4s vuoto, 3d con sei; Fe3+: 4s vuoto, 3d con cinque spaiati', [['Fe', 'ud u u u u', C.tx], ['Fe²⁺', 'ud u u u u', C.s], ['Fe³⁺', 'u u u u u', C.ok]]), 'Solo le caselle <b>3d</b>. Fe ha in più 4s²; nei due ioni il 4s è vuoto. Fe³⁺ ha il 3d mezzo pieno, e infatti è uno ione molto stabile.'],
 ['ul', ['<b>Cationi</b>: togli prima ns (e np), poi (n − 1)d. Fe²⁺ [Ar] 3d⁶, Fe³⁺ [Ar] 3d⁵.', '<b>Anioni</b>: aggiungi dove c’è posto. Cl⁻ è [Ne] 3s² 3p⁶.', '<b>Trucco</b>: scrivi la configurazione in ordine di n: [Ar] 3d⁶ 4s². Allora togli sempre da destra.']],
 ['h', 'Isoelettronici'],
 ['p', 'Specie diverse con lo <b>stesso numero di elettroni</b>. O²⁻, F⁻, Ne, Na⁺, Mg²⁺ ne hanno tutti 10: stessa configurazione, nuclei diversi. Gli elementi principali fanno ioni proprio per arrivare lì, al gas nobile più vicino.'],
 ['h', 'Calamite'],
 ['p', 'Ogni elettrone è una calamitina. Se è accoppiato, il compagno con spin opposto lo annulla. Se è <b>spaiato</b>, resta.'],
 ['tab', ['', 'Elettroni', 'Nel campo magnetico'], [['<b>paramagnetico</b>', 'almeno uno spaiato', 'è attratto'], ['<b>diamagnetico</b>', 'tutti accoppiati', 'è debolmente respinto']]],
 ['p', 'Il magnetismo è quindi una <b>prova sperimentale</b> delle configurazioni: misurandolo si contano gli spaiati.'],
 ['es', 'para o dia?', 'Zn²⁺ (Z = 30), Mn²⁺ (Z = 25), O (Z = 8).', [
  '<b>Zn²⁺.</b> Zn è [Ar] 4s² 3d¹⁰; tolgo i 4s: [Ar] 3d¹⁰. Tutto pieno: 0 spaiati.',
  '<b>Mn²⁺.</b> Mn è [Ar] 4s² 3d⁵; tolgo i 4s: [Ar] 3d⁵. Hund: 5 spaiati.',
  '<b>O.</b> 2p⁴: 2 spaiati.'],
  'Zn²⁺ diamagnetico; Mn²⁺ e O paramagnetici.'],
 ['err', 'Fe²⁺ = [Ar] 4s² 3d⁴. È il numero giusto di elettroni nel posto sbagliato, ed è una crocetta classica.'],
 ['err', 'Credere che «numero pari di elettroni» voglia dire diamagnetico. L’ossigeno ne ha 8 e ha due spaiati.'],
 ['ricorda', ['In che ordine escono gli elettroni e perché.', 'Fe, Fe²⁺, Fe³⁺ senza guardare.', 'Che cosa vuol dire isoelettronico, con tre esempi.', 'Paramagnetico e diamagnetico.']],
 ['prova', [
  ['Cu⁺ e Cu²⁺ (Z = 29)?', 'Cu è [Ar] 4s¹ 3d¹⁰, quindi [Ar] 3d¹⁰ e [Ar] 3d⁹.'],
  ['Quale ione del calcio è isoelettronico con l’argon?', 'Ca²⁺: 20 − 2 = 18.'],
  ['Un numero dispari di elettroni può dare una specie diamagnetica?', 'No: almeno uno resta spaiato.']]]
] },

'd2b-6': { domanda: 'Ti danno un elemento e cinque domande. Da dove parti?', pezzi: [
 ['h', 'Una scaletta che vale sempre'],
 ['ul', ['<b>Conta gli elettroni</b>: Z meno la carica.', '<b>Configurazione dell’atomo neutro</b>, anche se ti chiedono lo ione.', '<b>Ione</b>: togli da n più grande, o aggiungi.', '<b>Caselle</b> solo per l’ultimo sottolivello non pieno: gli altri sono tutti accoppiati.', '<b>Conta gli spaiati</b> e rispondi su magnetismo e numeri quantici.']],
 ['p', 'Il secondo punto è quello che si salta e che fa sbagliare. Non scrivere mai direttamente lo ione di un metallo di transizione.'],
 ['es', 'cobalto, tutto', 'Co (Z = 27): configurazione, Co³⁺, spaiati di tutti e due.', [
  '<b>Atomo.</b> 27 − 18 = 9 dopo l’argon: [Ar] 4s² 3d⁷.',
  '<b>Caselle.</b> 7 elettroni in 5 orbitali: due coppie e tre spaiati.',
  '<b>Ione.</b> Tolgo tre: prima i due 4s, poi un 3d. [Ar] 3d⁶.',
  '<b>Caselle.</b> 6 in 5: una coppia e quattro spaiati.'],
  'Co: 3 spaiati. Co³⁺ libero: 4 spaiati. Tutti e due paramagnetici.'],
 ['fig', caselle('Cobalto 3d7 con tre spaiati, cobalto tre più 3d6 con quattro spaiati', [['Co 3d⁷', 'ud ud u u u', C.s], ['Co³⁺ 3d⁶', 'ud u u u u', C.ok]]), 'Si contano a occhio. Regola: se gli elettroni d sono più di 5, gli spaiati sono 10 meno quel numero.'],
 ['es', 'trovare l’errore', 'Quale di queste è impossibile per un atomo nello stato fondamentale? a) [Ne] 3s² 3p³; b) [Ne] 3s¹ 3p²; c) [Ar] 4s² 3d¹¹.', [
  '<b>a)</b> 15 elettroni, in ordine: fosforo.',
  '<b>b)</b> 13 elettroni, ma il 3s non è pieno: è un alluminio <b>eccitato</b>. Possibile, non fondamentale.',
  '<b>c)</b> il d tiene al massimo 10: non esiste mai.'],
  'b non è fondamentale, c è proprio impossibile. «Eccitato» e «impossibile» sono risposte diverse.'],
 ['es', 'dai numeri quantici all’elemento', 'L’ultimo elettrone inserito ha n = 3, l = 2 ed è il terzo di quel sottolivello. Che elemento è?', [
  '<b>Sottolivello.</b> n = 3, l = 2: 3d. Terzo: 3d³.',
  '<b>Prima del 3d</b> c’è già il 4s²: [Ar] 4s² 3d³.',
  '<b>Conto.</b> 18 + 2 + 3 = 23.'],
  'Vanadio.'],
 ['idea', 'La somma degli esponenti deve <b>sempre</b> fare il numero di elettroni. Cinque secondi, e prende quasi tutti gli errori.'],
 ['err', 'Dimenticare il 4s² quando si parte dal 3d. È lì, è pieno, e conta.'],
 ['err', 'Con i 3d, contare gli spaiati senza disegnare. Le caselle costano dieci secondi.'],
 ['ricorda', ['La scaletta in cinque punti.', 'La differenza fra stato eccitato e configurazione impossibile.', 'Come risali dall’ultimo elettrone all’elemento.']],
 ['prova', [
  ['Spaiati in Ni²⁺ (Z = 28)?', '[Ar] 3d⁸: 10 − 8 = 2.'],
  ['1s² 2s² 2p⁵ 3s¹: che cos’è?', '10 elettroni: neon eccitato.'],
  ['Quale atomo del periodo 4 ha più elettroni spaiati?', 'Cromo: 4s¹ 3d⁵, sei.']]]
] }
});
function figEnergie() {
 var h = s(74, 18, 'idrogeno', { a: 'middle', b: 1 }) + s(248, 18, 'tanti elettroni', { a: 'middle', b: 1 }), L = function (x, y, t, c) { h += T.linea(x, y, x + 32, y, c, 0, 3) + s(x + 16, y - 6, t, { a: 'middle', g: 12.5, c: c }); };
 L(12, 210, '1s', C.p); L(12, 100, '2s', C.p); L(52, 100, '2p', C.d); L(12, 66, '3s', C.p); L(52, 66, '3p', C.d); L(92, 66, '3d', C.ok); L(12, 42, '4s', C.p);
 h += T.linea(152, 30, 152, 220, C.mu, 1); L(176, 214, '1s', C.p); L(176, 172, '2s', C.p); L(228, 152, '2p', C.d); L(176, 118, '3s', C.p); L(228, 98, '3p', C.d); L(176, 72, '4s', C.s); L(284, 58, '3d', C.ok);
 return T.svg(336, 232, 'Nell’idrogeno 2s e 2p stanno alla stessa altezza e così 3s, 3p, 3d; in un atomo con tanti elettroni si separano e il 4s è sotto il 3d', h);
}
})(typeof window !== 'undefined' ? window : globalThis);
