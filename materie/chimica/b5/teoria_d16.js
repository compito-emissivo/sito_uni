/* Teoria del Blocco 5 · dispensa 16 (entropia ed energia libera di Gibbs), 27 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d16_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function figPalloni() {
 return [['Prima', 1], ['Dopo', 0]].map(function (z) {
  var h = s(110, 18, z[0], { a: 'middle', b: 1 }) + '<circle cx="58" cy="78" r="44" fill="none" stroke="var(--tx)" stroke-width="2"/><circle cx="162" cy="78" r="44" fill="none" stroke="var(--tx)" stroke-width="2"/>' + T.linea(102, 78, 118, 78, C.tx, 0, 3), i, a, r;
  for (i = 0; i < 16; i++) { a = i * 2.4; r = 7 + 30 * Math.sqrt((i % 8 + (z[1] ? i / 16 : 0)) / 8); h += T.palla((z[1] || i % 2 ? 58 : 162) + r * Math.cos(a), 78 + r * Math.sin(a), 4, C.p); }
  return T.svg(220, 150, z[1] ? 'Prima: tutto il gas è nel pallone di sinistra, a destra c’è il vuoto.' : 'Dopo: il gas riempie tutti e due i palloni.', h + s(110, 144, z[1] ? 'gas a sinistra, vuoto a destra' : 'gas dappertutto', { a: 'middle', g: 13, c: C.mu }));
 });
}
function figCasi() {
 var G = function (tit, alt, a, b, c, ts, dove) { return T.grafico({ w: 220, h: 170, titolo: tit, alt: alt, x: [0, 10, 'T'], y: [-6, 6, 'ΔG'], ty: [[0, '0']], tx: ts ? [[5, 'T*']] : [], curve: [{ f: function (x) { return a + b * x; }, c: c }], seg: [[0, 0, 10, 0, C.mu, 1]].concat(ts ? [[5, 0, 5, -6, C.s, 1]] : []), testi: dove }); };
 return [G('1 · ΔH < 0, ΔS > 0', 'ΔG sempre sotto lo zero.', -1.5, -0.3, C.ok, 0, [[1, 2.5, 'sempre', { c: C.ok }]]), G('2 · ΔH > 0, ΔS < 0', 'ΔG sempre sopra lo zero.', 1.5, 0.3, C.rv, 0, [[1, -3, 'mai', { c: C.rv }]]), G('3 · ΔH > 0, ΔS > 0', 'ΔG scende con T e diventa negativo oltre T*.', 4, -0.8, C.p, 1, [[6, 2, 'sì a caldo', { c: C.p }]]), G('4 · ΔH < 0, ΔS < 0', 'ΔG sale con T ed è negativo solo sotto T*.', -4, 0.8, C.d, 1, [[0.6, 2, 'sì a freddo', { c: C.d }]])];
}

SITO.teoria('chimica', 'b5', {
'd16': { filo: 'Il primo principio dice che l’energia si conserva, ma non dice <b>da che parte vanno le cose</b>. Un caffè caldo non si riscalda mai da solo, eppure i conti dell’energia tornerebbero. Qui trovi la grandezza che dà il verso, l’<b>entropia</b>, e la sua versione comoda da usare in chimica, l’<b>energia libera di Gibbs</b>.' },

'd16-1': { domanda: 'Apri il rubinetto tra un pallone pieno di gas e uno vuoto. Perché il gas non resta dov’è?', pezzi: [
 ['h', 'L’energia non basta a spiegarlo'],
 ['p', 'Il gas si spande senza che nessuno lo spinga. È un processo <b>spontaneo</b>: avviene da solo, senza aiuto dall’esterno. Ma la sua energia non è cambiata: gas ideale, stessa temperatura, ΔU = 0. Quindi il motivo non è «va dove l’energia è più bassa».'],
 ['p', 'Nemmeno il calore spiega tutto. Molti processi spontanei cedono calore, come la ruggine: 2Fe + 3/2 O₂ → Fe₂O₃. Ma il ghiaccio che si scioglie in cucina ne <b>assorbe</b>, ed è spontaneo lo stesso.'],
 ['fig', figPalloni(), 'Slide 2. Nessuno vedrà mai il gas tornare tutto a sinistra da solo.'],
 ['h', 'È questione di quanti modi ci sono'],
 ['p', 'Pensa a ogni particella come a una moneta: può stare a sinistra o a destra. Con 4 particelle le disposizioni sono 2⁴ = 16, e una sola le mette tutte a sinistra. Con 100 particelle sono 2¹⁰⁰, circa 1,27 · 10³⁰. In una mole il numero è inimmaginabile.'],
 ['p', 'Tornare tutte a sinistra non è vietato: è talmente improbabile che non succede mai. Il gas finisce sparso perché <b>quasi tutti i modi possibili</b> sono «sparso».'],
 ['p', 'L’<b>entropia S</b> misura questo: quanti modi hanno particelle ed energia di distribuirsi. Più modi, più entropia. La prof dice «disordine»: va bene come immagine, ma «quanto sono sparse materia ed energia» sbaglia di meno.'],
 ['h', 'Come si calcola'],
 ['f', 'ΔS = ' + fr('q_{rev}', 'T'), [['q_{rev}', 'calore scambiato lungo una strada <b>reversibile</b>'], ['T', 'temperatura in kelvin, costante']]],
 ['p', 'L’unità è J/K. Perché si divide per T? Pensa a uno starnuto: in biblioteca si nota, allo stadio no. Lo stesso calore dato a un corpo freddo cambia molto le cose, dato a un corpo già caldissimo le cambia poco.'],
 ['es', 'slide 4', 'Una mole di ghiaccio fonde a 0 °C assorbendo 6 · 10³ J. Quanto vale ΔS?', [
  '<b>T in kelvin.</b> 0 °C sono 273 K.',
  '<b>Formula.</b> ΔS = 6 · 10³/273 = 22 J/(mol · K).'],
  '+22 J/(mol·K). Positivo: nel liquido le molecole hanno molti più modi di mettersi.'],
 ['h', 'Tre casi da sapere'],
 ['tab', ['Processo', 'ΔS', 'Segno'], [['Gas ideale, T costante', 'nR ln(V_f/V_i)', '+ se si espande'], ['Passaggio di stato', 'ΔH/T', '+ se fonde o evapora'], ['Riscaldamento', 'C ln(T_f/T_i)', '+ se si scalda']]],
 ['p', 'Nel terzo caso C è C_p a pressione costante e C_v a volume costante. C’è il logaritmo perché T cambia mentre scaldi: ogni grado in più «vale» un po’ meno del precedente.'],
 ['h', 'Indovinare il segno senza conti'],
 ['ul', ['S(gas) ≫ S(liquido) > S(solido).', 'In una reazione conta le <b>moli di gas</b>: se aumentano ΔS > 0, se diminuiscono ΔS < 0.', 'Se le moli di gas non cambiano, ΔS è piccolo e il segno non si indovina: servono le tabelle.']],
 ['err', 'Dire «spontaneo, quindi veloce». Spontaneo vuol dire solo «può andare da solo in quel verso». Il diamante diventa grafite spontaneamente, ma in tempi lunghissimi. Sulla velocità la termodinamica non dice niente.'],
 ['ricorda', ['Che cosa vuol dire spontaneo, e che cosa non vuol dire.', 'Che cosa misura l’entropia, con parole tue.', 'La definizione di ΔS, e perché q ha scritto «rev».', 'Come indovini il segno di ΔS in una reazione.']],
 ['prova', [
  ['2NO₂(g) → N₂O₄(g): che segno ha ΔS?', 'Negativo: da due moli di gas a una.'],
  ['Il ghiaccio secco che sublima?', 'Positivo: da solido a gas.'],
  ['Una mole di gas ideale raddoppia il volume a T costante. ΔS?', 'ΔS = 8,314 · ln 2 = 5,76 J/K.']]]
] },

'd16-2': { domanda: 'Congelando, l’acqua si mette in ordine e la sua entropia cala. Allora perché d’inverno le pozze ghiacciano?', pezzi: [
 ['h', 'Stai guardando solo metà della scena'],
 ['p', 'Congelando, l’acqua <b>cede calore</b> all’aria. L’aria riceve quel calore e la <b>sua</b> entropia aumenta. Se l’aria è abbastanza fredda, quello che guadagna lei è più di quello che perde l’acqua.'],
 ['p', 'È il <b>secondo principio</b>: in un processo spontaneo aumenta l’entropia <b>totale</b>, sistema più ambiente. Il sistema da solo può anche perderne.'],
 ['f', 'ΔS_{tot} = ΔS_{sis} + ΔS_{amb}', [['ΔS_{tot} > 0', 'processo spontaneo (irreversibile)'], ['ΔS_{tot} = 0', 'processo reversibile: equilibrio'], ['ΔS_{tot} < 0', 'non spontaneo: va da solo il processo contrario']]],
 ['h', 'L’entropia dell’ambiente'],
 ['p', 'L’ambiente è enorme: gli dai calore e la sua temperatura non si sposta. Il calore che riceve è quello che il sistema cede, quindi il segno si gira. A pressione costante q = ΔH:'],
 ['f', 'ΔS_{amb} = −' + fr('ΔH_{sis}', 'T_{amb}'), [['ΔH_{sis}', 'entalpia del processo'], ['T_{amb}', 'temperatura dell’ambiente, in kelvin']]],
 ['idea', 'Una reazione esotermica aiuta la spontaneità perché <b>scalda l’ambiente</b>, e quindi ne alza l’entropia. E aiuta di più a freddo, perché si divide per T.'],
 ['es', 'la pozza a −10 °C', 'Una mole d’acqua congela con l’aria a 263,15 K. ΔH = −6007 J, ΔS_{sis} = −21,99 J/K. È spontaneo?', [
  '<b>Ambiente.</b> ΔS_{amb} = 6007/263,15 = 22,83 J/K.',
  '<b>Totale.</b> −21,99 + 22,83 = 0,84 J/K.',
  '<b>Segno.</b> Positivo: sì.'],
  'Spontaneo, per poco. A +10 °C l’ambiente guadagnerebbe solo 21,2 J/K: totale negativo, la pozza resta liquida.'],
 ['h', 'Il corpo caldo che si raffredda'],
 ['es', 'slide 24', 'Un pezzo di nichel a 100 °C finisce in acqua e ghiaccio a 0 °C. Si fondono 10 g di ghiaccio. Trova la massa del nichel e ΔS_{tot}. (Fusione 334 J/g; c_p del Ni 0,46 J/(g·K))', [
  '<b>Calore preso dal ghiaccio.</b> q = 10 · 334 = 3340 J.',
  '<b>Massa del nichel.</b> Lo stesso calore l’ha ceduto lui, scendendo di 100 K: M = 3340/(0,46 · 100) = 73 g.',
  '<b>Entropia del nichel</b> (la sua T cambia, serve il logaritmo). ΔS_{Ni} = 72,6 · 0,46 · ln(273,15/373,15) = −10,4 J/K.',
  '<b>Entropia del bagno</b> (T fissa a 0 °C). ΔS_{amb} = 3340/273,15 = 12,2 J/K.',
  '<b>Totale.</b> −10,4 + 12,2 = 1,8 J/K.'],
  'Positivo: spontaneo, com’è ovvio. La slide arrotonda a −10 + 12 = 2 J/K.'],
 ['fig', T.svg(330, 180, 'Entropia del nichel meno 10,4 joule su kelvin, del bagno più 12,2, totale più 1,8.', (function () { var R = function (x, v, n, c) { var y = v > 0 ? 86 - v * 5 : 86; return T.riq(x, y, 56, Math.abs(v) * 5, { f: c, op: 0.8, r: 0 }) + s(x + 28, v > 0 ? y - 6 : y + Math.abs(v) * 5 + 16, n, { a: 'middle', c: c, b: 1 }); }; return T.linea(14, 86, 318, 86) + R(36, -10.4, '−10,4', C.p) + R(138, 12.2, '+12,2', C.d) + R(240, 1.8, '+1,8', C.ok) + s(64, 78, 'nichel', { a: 'middle', g: 13 }) + s(166, 104, 'bagno', { a: 'middle', g: 13 }) + s(268, 104, 'totale', { a: 'middle', g: 13 }) + s(322, 174, 'J/K', { a: 'end', g: 13, c: C.mu }); })()), 'Stesso calore, 3340 J, ma chi lo riceve è più freddo di chi lo cede: guadagna più entropia di quanta l’altro ne perde.'],
 ['p', 'Ecco perché il calore va sempre dal caldo al freddo: nel verso opposto il totale verrebbe negativo.'],
 ['err', 'Dire «ΔS < 0, quindi non è spontaneo» guardando solo il sistema. Il criterio vale per ΔS <b>totale</b>. Un frigorifero, una pianta, una pozza che gela abbassano la propria entropia e la fanno salire fuori.'],
 ['err', 'Usare q/T per il nichel, che si raffredda. Quella formula vuole T costante. Se T cambia serve C ln(T_f/T_i).'],
 ['ricorda', ['Il secondo principio: di quale entropia parla.', 'La formula di ΔS_{amb} e da dove viene il meno.', 'Perché a freddo il calore ceduto conta di più.', 'Quando si usa q/T e quando il logaritmo.']],
 ['prova', [
  ['Se ΔS_{tot} di un processo è −5 J/K, che cosa succede?', 'Da solo non avviene. Avviene spontaneamente il contrario, che ha +5 J/K.'],
  ['Reazione esotermica con ΔS_{sis} > 0: serve sapere T?', 'No: tutti e due i termini sono positivi, spontanea a ogni temperatura.'],
  ['Un essere vivente costruisce molecole ordinate. Viola il secondo principio?', 'No: non è isolato. Cede calore e gas all’ambiente, la cui entropia sale di più.']]]
] },

'd16-3': { domanda: 'Lo stesso gas va dallo stesso inizio alla stessa fine, piano oppure di colpo. Che cosa cambia?', pezzi: [
 ['h', 'Due modi di arrivare allo stesso punto'],
 ['p', 'Un gas ideale si espande a temperatura costante da 10 atm a 1 atm. Puoi farlo in due modi:'],
 ['ul', ['<b>Di colpo (irreversibile)</b>: togli tutto il peso dal pistone. Fuori c’è 1 atm fin da subito, e il gas spinge contro quella.', '<b>Piano (reversibile)</b>: togli il peso un granello alla volta. Fuori la pressione è sempre appena sotto quella del gas, e il gas spinge ogni volta contro il massimo possibile.']],
 ['fig', T.grafico({ titolo: 'Il lavoro è l’area', alt: 'Pressione in funzione del volume da 12,2 a 122 litri. Sotto la curva sta il lavoro reversibile, sotto la riga a 1 atm quello irreversibile, molto più piccolo.', x: [0, 132, 'V (L)'], y: [0, 11, 'P (atm)'], tx: [[12.2, '12,2'], [122, '122']], ty: [[1, '1'], [10, '10']], aree: [{ f: function (v) { return 122 / v; }, g: function () { return 1; }, da: 12.2, a: 122, c: C.p }, { f: function () { return 1; }, g: function () { return 0; }, da: 12.2, a: 122, c: C.d }], curve: [{ f: function (v) { return 122 / v; }, da: 12.2, a: 122, c: C.p }, { f: function () { return 1; }, da: 12.2, a: 122, c: C.d }], testi: [[40, 5.6, 'reversibile: tutta l’area', { c: C.p }], [46, 3.9, 'irreversibile: solo il rosa', { c: C.d }]] }), 'La fascia rosa in basso è il lavoro di colpo. Andando piano ottieni anche tutta la parte azzurra.'],
 ['h', 'Le formule'],
 ['p', 'Di colpo la pressione esterna è costante: w = −P_{est}ΔV. Piano, invece, la pressione cambia di continuo e bisogna sommare tanti pezzettini, cioè fare un integrale.'],
 ['passi', 'Il lavoro reversibile (slide 25)', [
  ['dw = −P · dV', 'pezzettino di lavoro: P esterna e interna coincidono'],
  ['dw = −' + fr('nRT', 'V') + ' · dV', 'gas ideale'],
  ['w_{rev} = −nRT · ln' + fr('V_f', 'V_i'), 'n, R, T costanti escono dall’integrale; ∫dV/V è il logaritmo']]],
 ['p', 'T è costante e il gas è ideale, quindi ΔU = 0 in tutti e due i casi: <b>q = −w</b>. Tutto il calore che entra esce come lavoro.'],
 ['es', 'slide 27', '5 mol di gas ideale a 298 K vanno da 10 atm a 1 atm. Trova w, q, e ΔS di sistema, ambiente e totale nei due casi.', [
  '<b>Volumi.</b> V_i = 5 · 0,0821 · 298/10 = 12,2 L. Alla fine la pressione è un decimo, quindi V_f = 122 L.',
  '<b>Di colpo.</b> w = −1 · (122 − 12,2) = −109,8 L · atm; per 101,325 fanno −11,1 kJ. Quindi q = +11,1 kJ.',
  '<b>Piano.</b> w_{rev} = −5 · 8,31 · 298 · ln 10 = −28510 J, cioè −28,5 kJ. Quindi q_{rev} = +28,5 kJ.',
  '<b>Entropia del sistema.</b> ΔS_{sis} = 5 · 8,314 · ln 10 = 95,7 J/K. Vale per <b>tutti e due</b>: S è funzione di stato.',
  '<b>Ambiente, piano.</b> Ha ceduto 28,5 kJ: −95,7 J/K. Totale: 0.',
  '<b>Ambiente, di colpo.</b> Ha ceduto solo 11,1 kJ: −11,1 · 10³/298 = −37,2 J/K. Totale: 95,7 − 37,2 = 58,5 J/K.'],
  'Totale 0 se reversibile, +58,5 J/K se di colpo. Lo dice il secondo principio.'],
 ['idea', 'La differenza sta tutta nell’<b>ambiente</b>. Il gas arriva nello stesso identico stato; cambia che cosa hai lasciato fuori. Di colpo hai ricavato 11,1 kJ di lavoro invece di 28,5: hai sprecato un’occasione, e l’entropia in più è il segno dello spreco.'],
 ['h', 'La regola generale'],
 ['f', 'ΔS_{sis} ≥ ' + fr('q', 'T'), [['=', 'se il processo è reversibile'], ['>', 'se è irreversibile'], ['q', 'il calore <b>davvero</b> scambiato']]],
 ['p', 'Per questo nella definizione di entropia c’è scritto q_{rev}: se metti il calore di un processo qualunque ottieni un numero troppo piccolo.'],
 ['err', 'Calcolare ΔS_{sis} del caso irreversibile con q = 11,1 kJ. Verrebbe 37,2 J/K: sbagliato. Per il sistema inventa sempre la strada reversibile tra gli stessi due stati. Per l’ambiente invece usa il calore vero.'],
 ['err', 'Dire che la via reversibile «assorbe più lavoro». Con i segni w_{rev} = −28,5 è più piccolo di −11,1, ma vuol dire che il sistema <b>ne fa di più</b>.'],
 ['ricorda', ['Perché piano si ricava più lavoro.', 'La formula di w_{rev} e quella di w di colpo.', 'Quale ΔS è uguale nei due casi e quale cambia.', 'Perché nella definizione di ΔS c’è q_{rev}.']],
 ['prova', [
  ['E se il gas si espandesse nel vuoto, tra gli stessi due stati?', 'w = 0, quindi q = 0 e ΔS_{amb} = 0. ΔS_{sis} è sempre 95,7 J/K, e anche il totale: è lo spreco massimo.'],
  ['In compressione, conviene andare piano o di colpo?', 'Piano: spendi meno lavoro. Di colpo devi applicare subito la pressione massima.'],
  ['1 mol si espande piano da 1 a 3 L a 300 K. Quanto vale w?', 'w = −8,314 · 300 · ln 3 = −2740 J.']]]
] },

'd16-4': { domanda: 'Di H le tabelle danno solo differenze. Perché di S danno valori assoluti?', pezzi: [
 ['h', 'L’entropia ha uno zero vero'],
 ['p', 'Raffredda un cristallo perfetto fino a 0 K. Le particelle sono tutte al loro posto e ferme quanto possono. C’è <b>un modo solo</b> di essere così: niente da spargere, quindi S = 0.'],
 ['p', 'È il <b>terzo principio</b>. Partendo da lì e sommando tutto quello che serve per arrivare a 25 °C ottieni un valore <b>assoluto</b>, non una differenza. Per H uno zero del genere non esiste.'],
 ['slide', 'La slide 10 dice che l’entropia di «ogni sostanza» si annulla a 0 K. Vale per i <b>cristalli perfetti</b>: un vetro, che è congelato in disordine, a 0 K ne conserva un po’.'],
 ['fig', T.grafico({ titolo: 'Come sale S scaldando', alt: 'Entropia in funzione della temperatura: parte da zero, cresce nel solido, fa un gradino alla fusione, cresce nel liquido, fa un gradino molto più alto all’ebollizione, poi cresce nel gas.', x: [0, 10, 'T'], y: [0, 10, 'S'], tx: [[3.2, 'T_{fus}'], [6.6, 'T_{eb}']], curve: [{ f: function (x) { return 1.9 * Math.pow(x / 3.2, 0.9); }, da: 0, a: 3.2, c: C.p }, { f: function (x) { return 2.9 + 0.32 * (x - 3.2); }, da: 3.2, a: 6.6, c: C.d }, { f: function (x) { return 8 + 0.25 * (x - 6.6); }, da: 6.6, a: 10, c: C.s }], seg: [[3.2, 1.9, 3.2, 2.9, C.tx], [6.6, 3.99, 6.6, 8, C.tx]], testi: [[0.5, 2.5, 'solido', { c: C.p }], [4, 4.3, 'liquido', { c: C.d }], [7.6, 9.2, 'gas', { c: C.s }]] }), 'I gradini sono i passaggi di stato, e quello dell’ebollizione è il più alto: nel gas le particelle si spargono davvero.'],
 ['f', 'S°(298,15 K) = ∫' + fr('C_p', 'T') + ' dT + ΣΔS_{transizioni}', [['∫', 'da 0 a 298,15 K: i tratti in cui la sostanza si scalda'], ['ΣΔS_{transizioni}', 'i gradini, ognuno ΔH/T']]],
 ['p', 'La formula racconta il grafico: tratti in salita più gradini. Non dovrai mai calcolarla: trovi il risultato in tabella.'],
 ['h', 'Leggere la tabella'],
 ['p', '<b>S°</b> è l’entropia di una mole a 1 atm e, di solito, 25 °C. L’unità è J/(K · mol): <b>joule</b>, non kilojoule.'],
 ['tab', ['Sostanza', 'S°', 'Perché'], [['C grafite', '5,7', 'solido rigido, atomi leggeri'], ['CaO(s)', '38,1', 'solido ionico'], ['H₂O(l)', '70,0', 'liquido'], ['H₂O(g)', '188,8', 'la stessa molecola, ma gas'], ['H₂(g)', '130,7', 'gas, molecola minuscola'], ['CO₂(g)', '213,8', 'gas, più pesante e con più modi di muoversi']]],
 ['ul', ['<b>Fase</b>: gas molto più di liquidi, liquidi più di solidi.', '<b>Complessità</b>: a parità di fase, molecole più grandi hanno più modi di vibrare e ruotare.', '<b>Temperatura</b>: scaldando S sale sempre.']],
 ['h', 'ΔS° di una reazione'],
 ['f', 'ΔS° = Σ n · S° (prodotti) − Σ n · S° (reagenti)', [['n', 'coefficienti dell’equazione bilanciata'], ['S°', 'valori assoluti dalla tabella']]],
 ['es', 'sintesi dell’ammoniaca', 'ΔS° di N₂(g) + 3H₂(g) → 2NH₃(g). S° in J/(K·mol): N₂ 191,6; H₂ 130,7; NH₃ 192,8.', [
  '<b>Previsione.</b> Da 4 moli di gas a 2: mi aspetto un valore negativo.',
  '<b>Prodotti.</b> 2 · 192,8 = 385,6 J/K.',
  '<b>Reagenti.</b> 191,6 + 3 · 130,7 = 583,7 J/K.',
  '<b>Differenza.</b> 385,6 − 583,7 = −198,1 J/K.'],
  'ΔS° = −198,1 J/K, negativo come previsto.'],
 ['es', 'quando i gas non cambiano', 'C(grafite) + O₂(g) → CO₂(g). S°: 5,7; 205,2; 213,8.', [
  '<b>Moli di gas.</b> Una prima e una dopo: mi aspetto un numero piccolo.',
  '<b>Conto.</b> 213,8 − 5,7 − 205,2 = 2,9 J/K.'],
  'Solo +2,9 J/K: quasi niente, confrontato con i −198 di prima.'],
 ['err', 'Mettere S° = 0 per gli elementi, come si fa con ΔH°_f. Qui no: H₂ ha 130,7 e O₂ ha 205,2. Zero vale solo a 0 K. È l’errore più frequente dell’esercizio.'],
 ['int', 'Fai sempre la previsione del segno prima del conto, contando le moli di gas. Se il risultato la contraddice, quasi sempre hai saltato un coefficiente.'],
 ['ricorda', ['Il terzo principio, e per chi vale.', 'Perché S° è assoluto e H no.', 'Da che cosa dipende S°: tre cose.', 'Perché S° degli elementi non è zero.']],
 ['prova', [
  ['CaCO₃(s) → CaO(s) + CO₂(g), con S° 91,7; 38,1; 213,8. ΔS°?', '38,1 + 213,8 − 91,7 = 160,2 J/K. Positivo: nasce una mole di gas.'],
  ['Chi ha S° più alta: CH₄(g) o C₂H₆(g)?', 'C₂H₆: stessa fase, molecola più grande.'],
  ['S° può essere negativa?', 'Per una sostanza pura no: parte da zero e sale. Sono i ΔS che possono essere negativi.']]]
] },

'd16-5': { domanda: 'Una reazione cede calore ma perde entropia. Va o non va?', pezzi: [
 ['h', 'Basta guardare il sistema'],
 ['p', 'Con il secondo principio devi calcolare ogni volta anche l’ambiente. Gibbs trovò il modo di metterlo dentro una grandezza del solo sistema. Ci vogliono tre righe.'],
 ['passi', 'Da ΔS totale a ΔG (slide 12)', [
  ['ΔS_{tot} = ΔS − ' + fr('ΔH', 'T'), 'ambiente scritto con il ΔH del sistema, a P e T costanti'],
  ['−TΔS_{tot} = ΔH − TΔS', 'moltiplico tutto per −T'],
  ['ΔG = ΔH − TΔS', 'chiamo ΔG il primo membro: ΔG = −TΔS_{tot}']]],
 ['f', 'ΔG = ΔH − TΔS', [['G', 'energia libera di Gibbs, G = H − TS'], ['T', 'in kelvin, sempre positiva'], ['ΔS', 'attenzione: di solito in <b>J</b>/K, mentre ΔH è in <b>kJ</b>']]],
 ['p', 'Il meno davanti a T gira il verso: dove ΔS_{tot} sale, G <b>scende</b>.'],
 ['ul', ['ΔG < 0: spontaneo.', 'ΔG = 0: equilibrio.', 'ΔG > 0: non spontaneo; è spontaneo il contrario.']],
 ['idea', 'ΔG non è una legge nuova: è il secondo principio riscritto. Il termine ΔH racconta che cosa succede <b>all’ambiente</b>, il termine TΔS che cosa succede <b>al sistema</b>.'],
 ['h', 'I quattro casi'],
 ['p', 'La temperatura fa da <b>volume</b> per l’entropia: più è alta, più conta il termine TΔS. A freddo comanda ΔH, a caldo comanda ΔS.'],
 ['fig', figCasi(), 'Sotto la riga dello zero la reazione è spontanea. T* è la temperatura a cui ΔG si annulla.'],
 ['tab', ['ΔH', 'ΔS', 'Spontanea', 'Esempio (slide 22–23)'], [['< 0', '> 0', 'sempre', '2N₂O → 2N₂ + O₂'], ['> 0', '< 0', 'mai', '3O₂ → 2O₃'], ['> 0', '> 0', 'se T > ΔH/ΔS', '2NH₃ → N₂ + 3H₂'], ['< 0', '< 0', 'se T < ΔH/ΔS', 'H₂O(l) → H₂O(s)']]],
 ['p', 'Non impararla a memoria: se ΔH e ΔS «vogliono» la stessa cosa, T non conta. Se litigano, decide T, e la soglia si trova con ΔG = 0:'],
 ['f', 'T* = ' + fr('ΔH', 'ΔS'), [['T*', 'temperatura di inversione: lì ΔG = 0'], ['quando', 'ha senso solo se ΔH e ΔS hanno lo stesso segno']]],
 ['es', 'la domanda iniziale, con i numeri', 'Sintesi dell’ammoniaca: ΔH° = −92,1 kJ, ΔS° = −198,1 J/K. È spontanea a 25 °C, in condizioni standard? Fino a che temperatura?', [
  '<b>Stesse unità.</b> −198,1 J/K sono −0,1981 kJ/K.',
  '<b>A 298,15 K.</b> ΔG° = −92,1 + 298,15 · 0,1981 = −33,0 kJ.',
  '<b>Soglia.</b> T* = 92,1/0,1981 = 465 K.'],
  'Sì a 25 °C. Sopra 465 K circa, cioè 192 °C, ΔG° diventa positivo.'],
 ['slide', 'La slide 22 ha tre imprecisioni. La fotosintesi non è bilanciata: è 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. Parla di «due sostanze gassose», ma l’acqua è liquida: S cala perché si costruisce uno zucchero solido. E per C + O₂ → CO₂ dice che S aumenta per il gas prodotto, ma le moli di gas restano una: l’aumento è di appena 2,9 J/K.'],
 ['err', '«ΔH > 0, quindi non può avvenire da sola.» Falso: se ΔS > 0 basta scaldare. È il caso del nitrato di ammonio che si scioglie raffreddando l’acqua, e del ghiaccio in cucina.'],
 ['err', 'Scrivere −92,1 − 298 · (−198,1). Hai mescolato kJ e J e viene +58942: un numero assurdo. Porta <b>prima</b> tutto in kJ oppure tutto in J.'],
 ['err', 'Calcolare T* nei casi 1 e 2. Verrebbe una temperatura negativa in kelvin: non esiste, e infatti non c’è nessuna soglia.'],
 ['ricorda', ['Da dove viene ΔG, in tre righe.', 'I tre segni di ΔG e che cosa dicono.', 'I quattro casi, ricavati ragionando.', 'Quando esiste T* e quanto vale.']],
 ['prova', [
  ['ΔH = +50 kJ, ΔS = +100 J/K: da che temperatura è spontanea?', 'T* = 50000/100 = 500 K. Sopra i 500 K.'],
  ['ΔG < 0 ma nel becher non succede niente. Possibile?', 'Sì: ΔG dice se può andare, non a che velocità. Può essere lentissima.'],
  ['Perché ΔG vale solo a P e T costanti?', 'Perché per ricavarlo hai scritto q = ΔH (P costante) e hai usato una sola T per sistema e ambiente.']]]
] },

'd16-6': { domanda: 'A 0 °C il ghiaccio fonde o l’acqua congela?', pezzi: [
 ['h', 'Né l’uno né l’altro: sono in equilibrio'],
 ['p', 'Un bicchiere di acqua e ghiaccio a 0 °C, isolato bene, resta così per sempre. Ghiaccio e acqua hanno la stessa energia libera: passare da uno all’altra non fa né scendere né salire G. Quindi ΔG = 0.'],
 ['p', 'I passaggi di stato sono il caso più pulito per capire Gibbs: ΔH e ΔS hanno lo stesso segno, <b>litigano</b>, e la temperatura a cui pareggiano è proprio il punto di fusione o di ebollizione.'],
 ['f', 'T_{transizione} = ' + fr('ΔH', 'ΔS'), [['ΔH', 'calore di fusione o di vaporizzazione, per mole'], ['T_{transizione}', 'punto di fusione o di ebollizione, in kelvin']]],
 ['p', 'Girata, serve a trovare l’entropia: <b>ΔS = ΔH/T_{transizione}</b>.'],
 ['es', 'slide 15', 'H₂O(l) → H₂O(s) a 1 atm, ΔH = −6007 J/mol. Trova ΔS e ΔG a 0 °C, poi ΔG a −10 °C.', [
  '<b>ΔS a 273,15 K.</b> −6007/273,15 = −21,99 J/(mol · K).',
  '<b>ΔG a 273,15 K.</b> −6007 + 273,15 · 21,99 = 0 J/mol, a meno degli arrotondamenti: equilibrio.',
  '<b>Ipotesi.</b> A −10 °C tengo gli stessi ΔH e ΔS: cambiano poco.',
  '<b>ΔG a 263,15 K.</b> −6007 + 263,15 · 21,99 = −220 J/mol.'],
  'ΔG = −220 J/mol < 0: a −10 °C l’acqua congela da sola.'],
 ['slide', 'La slide dice anche che usando ΔH e ΔS veri a 263,15 K viene −213 invece di −220. L’errore è del 3%: ecco quanto costa l’approssimazione.'],
 ['p', 'A +10 °C il conto dà +220 J/mol: congelare non è spontaneo, ed è spontaneo fondere.'],
 ['h', 'Vederlo in un grafico'],
 ['p', 'Dato che G = H − TS, scaldando G <b>scende</b>, e scende tanto più ripida quanto più grande è S. Il gas ha S enorme, quindi precipita; il solido scende appena. Vince sempre la linea <b>più bassa</b>.'],
 ['fig', T.grafico({ titolo: 'Vince la linea più bassa', alt: 'Energia libera di solido, liquido e gas in funzione della temperatura. Il solido è il più basso a freddo, il liquido in mezzo, il gas a caldo. Gli incroci sono fusione ed ebollizione.', x: [0, 10, 'T'], y: [0, 10, 'G'], tx: [[3, 'T_{fus}'], [6.5, 'T_{eb}']], curve: [{ f: function (x) { return 7.1 - 0.2 * x; }, c: C.p }, { f: function (x) { return 8 - 0.5 * x; }, c: C.d }, { f: function (x) { return 4.75 - 1.5 * (x - 6.5); }, da: 3.3, a: 9.6, c: C.s }], seg: [[3, 0, 3, 6.5, C.mu, 1], [6.5, 0, 6.5, 4.75, C.mu, 1]], testi: [[8, 6.1, 'solido', { c: C.p }], [8.1, 4.35, 'liquido', { c: C.d }], [4.6, 8.6, 'gas', { c: C.s }], [0.4, 1.4, 'ghiaccio', {}], [3.7, 1.4, 'acqua', {}], [7, 0.5, 'vapore', {}]] }), 'Gli incroci sono i punti di fusione e di ebollizione: lì due stati convivono.'],
 ['es', 'stimare un punto di ebollizione', 'H₂O(l) → H₂O(g): ΔH° = 44,0 kJ/mol; S° del liquido 70,0 e del vapore 188,8 J/(K·mol). A che temperatura ΔG° = 0?', [
  '<b>ΔS°.</b> 188,8 − 70,0 = 118,8 J/(K · mol).',
  '<b>Soglia.</b> T = 44000/118,8 = 370 K, cioè 97 °C.'],
  '97 °C contro i 100 veri: solo con dati misurati a 25 °C. Niente male.'],
 ['idea', 'Vuoi capire il tuo Blocco 5 tutto insieme? Sciogliere qualcosa in acqua aumenta l’entropia del liquido, quindi <b>abbassa</b> la sua linea. L’incrocio con il gas si sposta a destra (bolle più tardi), quello con il solido a sinistra (serve più freddo per gelare). Sono le proprietà colligative della dispensa 14.'],
 ['err', 'Dire che a 100 °C e 1 atm l’ebollizione ha ΔG < 0 «perché bolle». Al punto di ebollizione <b>esatto</b> ΔG = 0. Diventa negativo appena sopra.'],
 ['err', 'Confondere ΔG = 0 con ΔH = 0 o ΔS = 0. In un passaggio di stato ΔH e ΔS sono grandi: è la loro combinazione ad annullarsi.'],
 ['int', 'Il punto di transizione dipende dalla pressione. In montagna P è più bassa, il vapore ha più spazio e quindi più entropia: l’acqua bolle prima.'],
 ['ricorda', ['Quanto vale ΔG al punto di fusione, e perché.', 'Come ricavi ΔS da ΔH in un passaggio di stato.', 'Perché la linea di G del gas scende più ripida.', 'Quale stato è stabile in un grafico G–T.']],
 ['prova', [
  ['Vaporizzazione dell’acqua a 100 °C: ΔH = 40,7 kJ/mol. ΔS?', '40700/373,15 = 109 J/(mol · K).'],
  ['Una sostanza fonde assorbendo 10 kJ/mol con ΔS = 25 J/(mol·K). A che temperatura?', '10000/25 = 400 K.'],
  ['Perché ΔS di ebollizione è molto più grande di quello di fusione?', 'Perché il salto di libertà da liquido a gas è molto più grande di quello da solido a liquido.']]]
] },

'd16-7': { domanda: 'Il calcare è una roccia tranquilla. A che temperatura del forno diventa calce?', pezzi: [
 ['h', 'Due strade per ΔG°'],
 ['p', 'Quando tutti sono in stato standard si scrive ΔG°. Puoi trovarlo in due modi, e devi capire da che cosa ti danno quale usare.'],
 ['f', 'ΔG° = Σ n · ΔG°_f (prodotti) − Σ n · ΔG°_f (reagenti)', [['ΔG°_f', 'energia libera standard di formazione: 1 mole dagli elementi nelle forme stabili. Per gli elementi è <b>zero</b>']]],
 ['f', 'ΔG°(T) = ΔH° − T · ΔS°', [['ΔH°', 'dalle ΔH°_f, in kJ'], ['ΔS°', 'dalle S°, in J/K: da convertire'], ['T', 'quella che vuoi, in kelvin']]],
 ['p', 'La prima è veloce, ma le tabelle sono a 25 °C: <b>vale solo lì</b>. Se la temperatura è un’altra serve la seconda, perché T compare in modo esplicito.'],
 ['tab', ['', 'elementi', 'unità'], [['ΔH°_f', '0', 'kJ/mol'], ['ΔG°_f', '0', 'kJ/mol'], ['S°', 'non zero', 'J/(K·mol)']]],
 ['h', 'Perché la seconda funziona a ogni T'],
 ['p', 'ΔH° e ΔS° cambiano poco con la temperatura (è Kirchhoff, dispensa 15). Li tieni fermi e lasci variare solo T. Allora ΔG° in funzione di T è una <b>retta</b>: parte da ΔH° e ha pendenza −ΔS°. È il grafico della slide 19.'],
 ['es', 'il forno da calce', 'CaCO₃(s) → CaO(s) + CO₂(g). ΔH°_f in kJ/mol: −1206,9; −635,5; −393,5. S° in J/(K·mol): 91,7; 38,1; 213,8. Trova ΔG° a 25 °C e la temperatura oltre la quale ΔG° < 0.', [
  '<b>ΔH°.</b> −635,5 − 393,5 + 1206,9 = 177,9 kJ. Endotermica.',
  '<b>ΔS°.</b> 38,1 + 213,8 − 91,7 = 160,2 J/K. Positiva: nasce un gas.',
  '<b>Che caso è?</b> ΔH > 0 e ΔS > 0: spontanea solo a caldo.',
  '<b>ΔG° a 25 °C.</b> 177,9 − 298,15 · 0,1602 = 130,1 kJ. Non spontanea: il marmo sta al sicuro.',
  '<b>Soglia.</b> T* = 177900/160,2 = 1110 K, cioè 837 °C.'],
  'Circa 1110 K. I forni da calce lavorano intorno ai 900 °C e oltre: torna.'],
 ['fig', T.grafico({ titolo: 'CaCO₃ → CaO + CO₂', alt: 'ΔG standard in funzione della temperatura: retta che parte da 177,9 chilojoule e scende, vale 130 a 298 kelvin e si annulla a 1110 kelvin.', sx: 48, x: [0, 1500, 'T (K)'], y: [-80, 200, 'ΔG° (kJ)'], tx: [[298, '298'], [1110, '1110']], ty: [[0, '0'], [130, '130'], [178, '178']], curve: [{ f: function (x) { return 177.9 - 0.1602 * x; }, c: C.p }], seg: [[0, 0, 1500, 0, C.mu, 1], [298, -80, 298, 130.1, C.s, 1], [0, 130.1, 298, 130.1, C.s, 1]], punti: [[298, 130.1, C.s], [1110, 0, C.ok]], testi: [[620, 110, 'non spontanea', {}], [900, -45, 'spontanea', { c: C.ok }]] }), 'La retta parte da ΔH° e scende con pendenza ΔS°. Dove taglia lo zero c’è la soglia.'],
 ['es', 'controllo con le ΔG°_f', 'Stessa reazione, ΔG°_f in kJ/mol: CaCO₃ −1129,1; CaO −603,3; CO₂ −394,4.', [
  '<b>Prodotti meno reagenti.</b> −603,3 − 394,4 + 1129,1 = 131,4 kJ.'],
  '131,4 contro 130,1: le due strade concordano entro l’1%. La differenza viene da tabelle con arrotondamenti e fonti diverse.'],
 ['h', 'Le parole della slide 18'],
 ['ul', ['<b>Esoergonica</b>: ΔG < 0, va verso i prodotti da sola.', '<b>Endoergonica</b>: ΔG > 0, non va da sola.', 'Non sono sinonimi di esotermica ed endotermica, che parlano di ΔH.']],
 ['p', 'Una reazione endoergonica si può comunque far avvenire <b>pagando</b>: la fotosintesi usa la luce, l’elettrolisi (dispensa 20) usa la corrente.'],
 ['int', 'ΔG° dice che cosa succede con <b>tutti</b> i reagenti e i prodotti in stato standard. Con altre concentrazioni o pressioni il valore cambia, e può cambiare segno. Il legame con l’equilibrio è nella dispensa 17: per ora ricordati che il ° non è decorativo.'],
 ['err', 'Usare ΔG°_f di tabella per una reazione a 800 K. Quei numeri sono a 25 °C: passa da ΔH° e ΔS°.'],
 ['err', 'Mettere zero alla S° degli elementi, oppure dimenticare di dividere ΔS° per 1000. Sono i due errori che rovinano questo esercizio quasi ogni volta.'],
 ['err', 'Scambiare T* per la temperatura a cui la reazione «comincia». Sotto T* un po’ di CO₂ si forma lo stesso: a T* la sua pressione di equilibrio arriva a 1 atm.'],
 ['ricorda', ['Le due strade per ΔG° e quando usi ciascuna.', 'Chi vale zero per gli elementi e chi no.', 'Che forma ha ΔG° in funzione di T, e chi è la pendenza.', 'Esoergonica e esotermica: la differenza.']],
 ['prova', [
  ['CO + ½O₂ → CO₂ con ΔG°_f −137,2 (CO) e −394,4 (CO₂). ΔG°?', '−394,4 + 137,2 = −257,2 kJ. Esoergonica.'],
  ['N₂ + 3H₂ → 2NH₃ con ΔG°_f(NH₃) = −16,4 kJ/mol. ΔG°?', '2 · (−16,4) = −32,8 kJ, in accordo con i −33,0 trovati con ΔH° e ΔS°.'],
  ['Una reazione ha ΔS° < 0. Scaldando, ΔG° sale o scende?', 'Sale: il termine −TΔS° è positivo e cresce con T.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
