/* Materia: Fisica generale II (Ing. Meccanica, Università di Pisa), secondo anno. Non è il secondo semestre di Fisica generale I.
 * Programma di riferimento: Rizzo 2018/19 (pubblico, da riallineare quando si conosce quello attuale). Teoria: Tipler–Mosca, dal capitolo 21 ("T 21-3" = paragrafo).
 * D, H, condizioni al contorno e forma locale di Gauss nel Tipler non ci sono: Feynman, vol. II, cap. 4 e 10, e Zahn (MIT), par. 5-6. Testi, esempi e disegni sono scritti da capo.
 * Esercizi veri: prove di Fisica Generale II che comprendono Meccanica, 2016–2023; testi rielaborati, risultati ricalcolati da noi.
 * TUTTO in un file, come analisi_ii: domande e formule servono all'apertura e il sito ammette pochi file iniziali (tests/indice_test.js).
 * Prima la materia, poi gli attrezzi (FIS_II), poi un pezzo per blocco: FIS_II.blocco({...}) e FIS_II.formule(n, titolo, function (f, A) {...}).
 * `esame` si aggiunge solo quando esce la data. */
SITO.materia({
 id: 'fisica_ii',
 anno: 2,
 nome: 'Fisica II',
 breve: 'Fisica II',
 icona: '⚡',
 ripasso: 'Ripasso generale di Fisica II',
 prova: 'esame',
 fonte: 'Scaletta dal programma pubblico 2018/19 (vecchio: da riallineare a quello del tuo anno). Teoria sul Tipler–Mosca, dal capitolo 21 ("T 21-3" = paragrafo). Gli esami veri sono prove del 2016–2023 che comprendono Meccanica: testo rielaborato e risultati ricalcolati da noi. Data d\'esame non ancora nota.',
 etichette: {
  tipi: { u: 'Argomento', q: 'Domanda breve', p: 'Esercizio', ex: 'Esame vero' },
  dispensa: 'argomento', dispense: 'argomenti',
  perArgomenti: 'per argomento, in ordine',
  perTipo: 'per tipo: domande brevi, esercizi, domande da orale, esami veri',
  studiato: 'Hai studiato questo argomento sul libro o a lezione?',
  riquadri: { slide: 'Nella fonte qualcosa non torna', 'int': 'Non c’è nel Tipler' }
 },
 tipi: [
  ['ra', 'Recupero attivo (a libro chiuso)'],
  ['q', 'Domande brevi: concetti e conti veloci'],
  ['p', 'Esercizi'],
  ['d', 'Domande aperte da orale'],
  ['ex', 'Esami veri']
 ],
 piano: [
  [1, 'Carica, forza e campo elettrico'],
  [2, 'Flusso e legge di Gauss'],
  [3, 'Potenziale ed energia'],
  [4, 'Conduttori, condensatori, dielettrici'],
  [5, 'Corrente, resistenza e circuiti RC'],
  [6, 'Forza magnetica'],
  [7, 'Sorgenti del campo magnetico e materiali'],
  [8, 'Induzione elettromagnetica'],
  [9, 'Equazioni di Maxwell'],
  [10, 'Simulatore dello scritto']
 ]
});

(function (g) {
'use strict';
/* gli strumenti del calendario leggono solo voci e testi, senza i formulari: lì le formule si saltano */
var F0 = g.FORMULARI, conFormule = !!(F0 && F0.analisi && F0.analisi2), M = conFormule ? F0.analisi._M : String, B2 = conFormule ? F0.analisi2._A : {};
function T(s) { return s === undefined ? undefined : s.replace(/\$([^$]+)\$/g, function (_, x) { return '<span class="fx-in">' + M(x) + '</span>'; }); }
/* k, ε₀, μ₀, e, massa dell'elettrone e del protone (SI) */
var A = { num: B2.num, K: 8.988e9, E0: 8.854e-12, U0: 4e-7 * Math.PI, e: 1.602e-19, me: 9.109e-31, mp: 1.673e-27,
 n: function (k, s, nome, um, es) { return B2.txt(k, s, nome + (um ? ' (' + um + ')' : ''), es); },
 r: function (s, che, x, um) { return [s, che, x, um || '', '']; },
 pos: function (d, chi) { return chi.split(' ').map(function (k) { var x = B2.num(d, k); if (!(x > 0)) throw new Error('Distanze, raggi, masse e tempi devono essere maggiori di zero.'); return x; }); }
};
var D = {
 titolo: 'Formulario di Fisica II', cerca: 'Cerca (es. Gauss, dipolo, solenoide)',
 intro: 'Le formule del corso, blocco per blocco: quando valgono, da dove vengono, errori tipici e gli esercizi del sito che le usano. "T 21-3" è il paragrafo del Tipler–Mosca.',
 costanti: [
  [M('k = 1/(4πε_0)'), 'costante di Coulomb', '8,99·10⁹ N·m²/C²', 'T 21-3'],
  [M('ε_0'), 'costante dielettrica del vuoto', '8,85·10⁻¹² C²/(N·m²)', 'T 22-2'],
  [M('μ_0'), 'permeabilità magnetica del vuoto', '4π·10⁻⁷ T·m/A', 'T 27-1'],
  [M('e'), 'carica elementare', '1,60·10⁻¹⁹ C: il protone ha +e, l’elettrone −e', 'T 21-1'],
  [M('m_e, m_p'), 'masse di elettrone e protone', '9,11·10⁻³¹ kg e 1,67·10⁻²⁷ kg', 'T 21-3']
 ], costantiTitolo: 'Costanti', blocchi: {}, formule: [], _M: M, _A: A
};
if (conFormule) F0.fisica_ii = D;
g.FIS_II = {
 LETTERE: 'bdacdbcabcad',
 /* voci: ['Q1', unità, nome, rimando, testo, [giusta, sbagliata, sbagliata, sbagliata], spiegazione] per Q, P, ex- a scelta multipla;
  *       ['RA1', unità, nome, rimando, testo] per RA, D ed ex- aperti (risposta in b<N>/risposte.js). La lettera giusta la sceglie questo file. */
 blocco: function (o) {
  var b = 'b' + o.n, voci = [], Q = {}, X = {}, k = 0, TIPO = { RA: 'ra', Q: 'q', P: 'p', D: 'd' };
  o.voci.forEach(function (v) {
   var ex = /^ex-/.test(v[0]), id = ex ? v[0] : b + '-' + v[0], typ = ex ? 'ex' : TIPO[v[0].replace(/[\d.a-z]+$/, '')];
   voci.push({ id: id, label: (ex ? '' : v[0] + ' · ') + v[2], pg: v[3], typ: typ, u: v[1] });
   if (!v[5]) { X[id] = { t: v[4] }; return; }
   var p = 'abcd'.indexOf(g.FIS_II.LETTERE[k++ % 12]), O = v[5].slice(1); O.splice(p, 0, v[5][0]);
   Q[id] = { t: v[4], o: O.map(function (x, i) { return 'abcd'[i] + ') ' + x; }), a: p, f: v[6] };
  });
  SITO.blocco({ materia: 'fisica_ii', id: b, n: o.n, titolo: 'Blocco ' + o.n + ' – ' + o.titolo, atlante: ['AtlasFisII' + o.n], nota: o.nota, dispense: o.dispense, voci: voci, quesiti: Q, testi: X });
 },
 formule: function (n, titolo, scrivi) {
  if (!conFormule) return;
  D.blocchi[n] = titolo;
  scrivi(function (id, u, t, form, x) {
   if (D.formule.some(function (F) { return F.id === id; })) throw new Error('formula doppia: ' + id);
   D.formule.push({ id: id, b: n, u: u, t: t, f: M(form), cond: T(x.cond), nota: T(x.nota), der: T(x.der), fonte: x.fonte, aiuto: x.aiuto, v: x.v, fn: x.fn, primo: x.fn ? true : undefined, es: x.es, voci: x.voci.split(' ').map(function (w) { return /^ex-/.test(w) ? w : 'b' + n + '-' + w; }) });
  }, A);
 }
};
})(typeof window !== 'undefined' ? window : globalThis);

/* ==================== Blocco 1 · Carica, forza e campo elettrico ==================== */
FIS_II.blocco({
 n: 1, titolo: 'Carica, forza e campo elettrico',
 nota: 'Tipler, cap. 21 e par. 22-1. Ti servono i vettori e le leggi di Newton di Fisica I e gli integrali di Analisi 1. Le prove vere quasi sempre partono da qui, ma chiedono anche Gauss e potenziale (Blocchi 2 e 3).',
 dispense: [
  { id: 'e1a', nome: 'Cariche e forze', nota: 'T 21-1, 21-2, 21-3', unita: [
   { id: 'e1a-1', nome: '1 · La carica elettrica', rif: 'T 21-1, 21-2' },
   { id: 'e1a-2', nome: '2 · Legge di Coulomb', rif: 'T 21-3' },
   { id: 'e1a-3', nome: '3 · Più cariche insieme', rif: 'T 21-3' }] },
  { id: 'e1b', nome: 'Il campo elettrico', nota: 'T 21-4, 21-5, 21-6', unita: [
   { id: 'e1b-1', nome: '4 · Che cos’è il campo elettrico', rif: 'T 21-4' },
   { id: 'e1b-2', nome: '5 · Linee di forza', rif: 'T 21-5' },
   { id: 'e1b-3', nome: '6 · Una carica che si muove nel campo', rif: 'T 21-6' },
   { id: 'e1b-4', nome: '7 · Il dipolo elettrico', rif: 'T 21-4, 21-6' }] },
  { id: 'e1c', nome: 'Distribuzioni continue', nota: 'T 22-1', unita: [
   { id: 'e1c-1', nome: '8 · Sommare pezzetti: filo e sbarretta', rif: 'T 22-1' },
   { id: 'e1c-2', nome: '9 · Anello carico', rif: 'T 22-1' },
   { id: 'e1c-3', nome: '10 · Disco e piano infinito', rif: 'T 22-1' }] }],
 voci: [
  ['RA1', 'e1a-1', 'Proprietà della carica', 'T 21-1, 21-2', 'Quali sono le tre proprietà della carica elettrica che usi sempre? Che differenza c’è fra conduttore e isolante? Come carichi un conduttore per induzione, senza toccarlo con il corpo carico?'],
  ['RA2', 'e1a-2', 'Legge di Coulomb', 'T 21-3', 'Scrivi la legge di Coulomb in modulo e in forma vettoriale, spiegando ogni simbolo. Che cosa succede se scambi le due cariche? Quando puoi usarla anche per corpi che non sono puntiformi?'],
  ['RA3', 'e1a-3', 'Sovrapposizione', 'T 21-3', 'Che cosa dice il principio di sovrapposizione? Elenca i passi per trovare la forza su una carica dovuta ad altre tre nel piano.'],
  ['RA4', 'e1b-1', 'Definizione di campo', 'T 21-4', 'Come si definisce il campo elettrico? Perché la carica di prova deve essere piccola? Scrivi il campo di una carica puntiforme e di N cariche.'],
  ['RA5', 'e1b-2', 'Leggere le linee di forza', 'T 21-5', 'Che cosa ti dicono direzione, verso e fittezza delle linee di forza? Da dove partono e dove finiscono? Perché non si incrociano? Una carica lasciata libera le segue?'],
  ['RA6', 'e1b-3', 'Moto in un campo uniforme', 'T 21-6', 'Una carica entra in un campo uniforme con velocità perpendicolare al campo. Scrivi accelerazione, legge oraria e traiettoria. Con quale moto di Fisica I coincide?'],
  ['RA7', 'e1b-4', 'Dipolo', 'T 21-4, 21-6', 'Definisci il momento di dipolo, con il verso. Come decresce il campo lontano dal dipolo, e perché più in fretta di quello di una carica? Scrivi momento della forza ed energia in un campo uniforme.'],
  ['RA8', 'e1c-1', 'Metodo per distribuzioni continue', 'T 22-1', 'Che cosa sono λ, σ e ρ, con le unità? Elenca i passi per calcolare il campo di un corpo carico e spiega dove entra la simmetria.'],
  ['RA9', 'e1c-2', 'Campo sull’asse di un anello', 'T 22-1', 'Ricava il campo sull’asse di un anello carico. Quanto vale al centro e molto lontano? Dove è massimo?'],
  ['RA10', 'e1c-3', 'Dal disco al piano', 'T 22-1', 'Come ottieni il campo di un disco partendo da quello degli anelli? Che cosa resta quando il disco diventa un piano infinito? Quanto salta il campo quando attraversi la superficie?'],

  ['Q1', 'e1a-1', 'Due sfere che si toccano', 'T 21-2', 'Due sferette conduttrici uguali hanno cariche +8 nC e −2 nC. Le fai toccare e poi le separi. Ognuna ha', ['+3 nC', '+5 nC', '+6 nC', '+10 nC'], 'La carica totale si conserva: 8 − 2 = 6 nC. Le sfere sono uguali, quindi se la dividono a metà.'],
  ['Q2', 'e1a-1', 'Una carica impossibile', 'T 21-1', 'Quale di queste cariche non può avere un corpo isolato?', ['2,4·10⁻¹⁹ C', '3,2·10⁻¹⁹ C', '−1,6·10⁻¹⁹ C', '8,0·10⁻¹⁹ C'], 'La carica è un multiplo intero di e = 1,6·10⁻¹⁹ C. 2,4/1,6 = 1,5 non è intero.'],
  ['Q3', 'e1a-2', 'Raddoppiare la distanza', 'T 21-3', 'Due cariche puntiformi si respingono con forza F. Raddoppi una carica e raddoppi la distanza. La forza diventa', ['F/2', 'F', '2F', 'F/4'], 'Il prodotto delle cariche raddoppia, r² diventa 4 volte più grande: 2/4 = 1/2.'],
  ['Q4', 'e1a-2', 'Chi spinge di più', 'T 21-3', 'Una carica +Q e una carica +5Q si respingono. La forza che agisce su +Q è, in modulo,', ['uguale a quella che agisce su +5Q', '5 volte quella che agisce su +5Q', 'un quinto di quella che agisce su +5Q', '25 volte quella che agisce su +5Q'], 'È la terza legge di Newton. Nella formula compare il prodotto delle due cariche, che è lo stesso visto da una parte o dall’altra. Diverse saranno le accelerazioni, se le masse sono diverse.'],
  ['Q5', 'e1a-3', 'Una carica in mezzo', 'T 21-3', 'Fra due cariche fisse se ne mette una terza. La forza che le prime due si scambiano fra loro', ['non cambia', 'diminuisce, perché la terza fa da schermo', 'aumenta, perché c’è più carica', 'si annulla'], 'Sovrapposizione: ogni coppia interagisce come se le altre non ci fossero. Cambia la forza totale su ciascuna, non quella fra le prime due.'],
  ['Q6', 'e1b-1', 'Togliere la carica di prova', 'T 21-4', 'In un punto misuri E con una carica di prova di 1 nC. La sostituisci con una di −2 nC, che non sposta le sorgenti. Il campo in quel punto', ['resta uguale', 'raddoppia e cambia verso', 'cambia solo verso', 'raddoppia senza cambiare verso'], 'E dipende solo dalle sorgenti. A raddoppiare e cambiare verso è la forza F = qE.'],
  ['Q7', 'e1b-2', 'Linee fitte', 'T 21-5', 'In una zona del disegno le linee di forza si infittiscono. Lì', ['il campo è più intenso', 'il potenziale è sempre più alto', 'c’è per forza una carica positiva', 'il campo è uniforme'], 'La fittezza delle linee indica il modulo di E. Con linee parallele ed equidistanti il campo sarebbe uniforme.'],
  ['Q13', 'e1b-2', 'Contare le linee', 'T 21-5', 'Da una carica di +6 nC escono 24 linee di forza e 8 entrano in una seconda carica. La seconda carica vale', ['−2 nC', '−18 nC', '+2 nC', '−8 nC'], 'Il numero di linee è proporzionale alla carica: 24 linee per 6 nC sono 4 linee per nC, quindi 8 linee sono 2 nC. Le linee entrano: il segno è meno.'],
  ['Q8', 'e1b-3', 'Elettrone lasciato libero', 'T 21-6', 'Un elettrone fermo è lasciato in un campo uniforme diretto verso destra. L’elettrone', ['accelera verso sinistra', 'accelera verso destra', 'va verso sinistra a velocità costante', 'resta fermo perché il campo è uniforme'], 'F = qE con q = −e: la forza è opposta a E. È costante, quindi il moto è uniformemente accelerato.'],
  ['Q9', 'e1b-4', 'Dipolo in campo uniforme', 'T 21-6', 'Un dipolo si trova in un campo elettrico uniforme, inclinato rispetto alle linee. La forza totale e il momento delle forze sono', ['zero la forza, diverso da zero il momento', 'tutti e due zero', 'tutti e due diversi da zero', 'diversa da zero la forza, zero il momento'], 'Le due forze +qE e −qE sono opposte e si annullano, ma agiscono in punti diversi: formano una coppia che fa ruotare p verso E.'],
  ['Q10', 'e1b-4', 'Dipolo da lontano', 'T 21-4', 'Molto lontano da un dipolo ti allontani fino a raddoppiare la distanza, nella stessa direzione. Il campo diventa', ['8 volte più piccolo', '4 volte più piccolo', '2 volte più piccolo', '16 volte più piccolo'], 'Il campo del dipolo va come 1/r³, perché i contributi 1/r² delle due cariche quasi si cancellano.'],
  ['Q11', 'e1c-2', 'Centro di un anello', 'T 22-1', 'Al centro di un anello carico uniformemente il campo elettrico è', ['zero', 'kQ/R²', 'kQ/R', 'infinito'], 'Ogni pezzetto ha di fronte un pezzetto uguale che produce il campo opposto. kQ/R² sarebbe la somma dei moduli, che non ha significato.'],
  ['Q12', 'e1c-3', 'Allontanarsi da un piano', 'T 22-1', 'Il campo di un piano infinito carico uniformemente, passando da 1 cm a 2 cm di distanza,', ['non cambia', 'si dimezza', 'diventa un quarto', 'raddoppia'], 'E = σ/(2ε₀) non contiene la distanza. Vale finché la distanza è piccola rispetto alle dimensioni del piano vero.'],

  ['P1', 'e1a-2', 'Forza fra due cariche', 'T 21-3', 'Due cariche di 2,0 μC e 3,0 μC distano 30 cm. La forza che si scambiano è circa', ['0,60 N', '0,18 N', '6,0 N', '1,8 N'], 'F = 8,99·10⁹·(2,0·10⁻⁶)(3,0·10⁻⁶)/(0,30)² = 0,60 N. 0,18 N viene se dividi per r = 0,30 e sbagli una potenza di 10.'],
  ['P2', 'e1a-3', 'Dove la forza è nulla', 'T 21-3', 'Una carica +q è in x = 0 e una +4q è in x = d. In quale punto fra le due una terza carica è in equilibrio?', ['x = d/3', 'x = d/5', 'x = d/2', 'x = 2d/3'], 'Serve q/x² = 4q/(d − x)², cioè d − x = 2x. Il punto è più vicino alla carica piccola. Non conta quanto vale la terza carica.'],
  ['P3', 'e1a-3', 'Quadrato di cariche', 'T 21-3', 'Quattro cariche uguali +q sono nei vertici di un quadrato di lato a. La forza su ciascuna ha modulo', ['(√2 + 1/2)·kq²/a²', '3·kq²/a²', '(5/2)·kq²/a²', '(√2 + 1)·kq²/a²'], 'Le due vicine danno, sommate ad angolo retto, √2·kq²/a². Quella opposta dista a√2 e dà kq²/(2a²), lungo la stessa diagonale.'],
  ['P4', 'e1b-1', 'Campo di una carica', 'T 21-4', 'Il campo a 30 cm da una carica di 5,0 nC vale circa', ['500 N/C', '150 N/C', '1,5 N/C', '5,0·10³ N/C'], 'E = 8,99·10⁹·5,0·10⁻⁹/(0,30)² = 499 N/C. Con r invece di r² verrebbe 150.'],
  ['P5', 'e1b-1', 'Campo sull’asse di due cariche', 'T 21-4', 'Due cariche uguali +q sono in (−a, 0) e (a, 0). Nel punto (0, y), con y > 0, il campo è diretto lungo y e vale', ['2kqy/(y² + a²)^{3/2}', '2kq/(y² + a²)', '2kqa/(y² + a²)^{3/2}', 'kqy/(y² + a²)^{3/2}'], 'Le componenti lungo x si cancellano. Restano due componenti uguali lungo y: kq/r² per il coseno y/r, con r² = y² + a².'],
  ['P6', 'e1b-3', 'Accelerazione di un elettrone', 'T 21-6', 'Un elettrone è in un campo di 1000 N/C. La sua accelerazione è circa', ['1,8·10¹⁴ m/s²', '9,6·10¹⁰ m/s²', '1,6·10⁻¹⁶ m/s²', '9,8 m/s²'], 'a = eE/m = 1,60·10⁻¹⁹·1000/(9,11·10⁻³¹). Il peso è trascurabile: è circa 10¹³ volte più piccolo. 9,6·10¹⁰ è il valore per un protone.'],
  ['P7', 'e1b-3', 'Deviazione fra due piastre', 'T 21-6', 'Un elettrone entra a 2,0·10⁷ m/s, parallelo alle piastre, in un campo di 5,0·10³ N/C lungo 4,0 cm. All’uscita si è spostato di lato di circa', ['1,8 mm', '3,5 mm', '0,88 mm', '18 mm'], 'Il tempo è t = L/v₀ = 2,0·10⁻⁹ s, l’accelerazione 8,8·10¹⁴ m/s²: y = at²/2 = 1,8 mm. Senza il fattore 1/2 verrebbe 3,5 mm.'],
  ['P8', 'e1b-4', 'Momento massimo su un dipolo', 'T 21-6', 'Un dipolo ha cariche ±2,0 nC distanti 3,0 mm, in un campo di 5,0·10⁴ N/C. Il momento massimo delle forze è', ['3,0·10⁻⁷ N·m', '6,0·10⁻⁷ N·m', '1,5·10⁻⁷ N·m', '1,0·10⁻⁴ N·m'], 'p = qd = 6,0·10⁻¹² C·m. Il momento pE sen θ è massimo a 90°: 6,0·10⁻¹²·5,0·10⁴.'],
  ['P9', 'e1b-4', 'Capovolgere un dipolo', 'T 21-6', 'Un dipolo p è allineato con E. Il lavoro minimo che devi fare per capovolgerlo è', ['2pE', 'pE', '−2pE', '0'], 'U = −pE cos θ: passi da −pE a +pE. La differenza è il tuo lavoro, se il dipolo parte e arriva fermo.'],
  ['P10', 'e1c-1', 'Sbarretta vista di punta', 'T 22-1', 'Una sbarretta lunga L ha carica Q distribuita uniformemente. Sul suo prolungamento, a distanza d dall’estremo più vicino, il campo vale', ['kQ/(d(d + L))', 'kQ/(d + L/2)²', 'kQ/d²', 'kQ/(d + L)²'], 'E = ∫ kλ dx/x² fra d e d + L = kλ(1/d − 1/(d + L)), con λ = Q/L. Mettere tutta la carica nel centro è sbagliato: i pezzi vicini contano di più.'],
  ['P11', 'e1c-1', 'Mezza circonferenza', 'T 22-1', 'Un filo a mezza circonferenza di raggio R ha carica Q distribuita uniformemente. Il campo nel centro vale', ['2kQ/(πR²)', 'kQ/R²', 'kQ/(2R²)', '0'], 'Conta solo la componente lungo l’asse di simmetria: ∫ kλ sen θ dθ/R fra 0 e π = 2kλ/R, con λ = Q/(πR).'],
  ['P12', 'e1c-2', 'Dove il campo dell’anello è massimo', 'T 22-1', 'Il campo sull’asse di un anello di raggio R è massimo alla distanza dal centro', ['R/√2', 'R', 'R/2', '0'], 'Si annulla la derivata di z/(z² + R²)^{3/2}: R² − 2z² = 0.'],
  ['P13', 'e1c-3', 'Disco a distanza 3R/4', 'T 22-1', 'Un disco di raggio R ha densità σ. Sull’asse, a distanza 3R/4, il campo vale', ['σ/(5ε₀)', '2σ/(5ε₀)', 'σ/(2ε₀)', '3σ/(10ε₀)'], 'E = (σ/2ε₀)(1 − z/√(z² + R²)) = (σ/2ε₀)(1 − 3/5).'],
  ['P14', 'e1c-3', 'Due piani opposti', 'T 22-1', 'Due piani paralleli molto estesi hanno densità +σ e −σ. Il campo fra i due e quello all’esterno valgono', ['σ/ε₀ e 0', 'σ/(2ε₀) e 0', '0 e σ/ε₀', 'σ/ε₀ e σ/(2ε₀)'], 'Ogni piano dà σ/(2ε₀) da tutte e due le parti. Fra i piani i due campi hanno lo stesso verso, fuori hanno versi opposti.'],

  ['D1', 'e1a-1', 'Perché un corpo neutro è attirato', 'T 21-2, 21-6', 'Una bacchetta carica attira un pezzetto di carta neutro. Spiega perché, distinguendo un conduttore da un isolante, e perché l’attrazione avviene qualunque sia il segno della carica sulla bacchetta.'],
  ['D2', 'e1b-1', 'Forza a distanza o campo', 'T 21-4', 'A che cosa serve introdurre il campo elettrico, se la forza si calcola già con la legge di Coulomb? Porta almeno un argomento che la legge di Coulomb da sola non sa trattare.'],
  ['D3', 'e1b-4', 'Campo del dipolo', 'T 21-4', 'Ricava il campo di un dipolo sul suo asse e nel piano di mezzo, a grande distanza. Confronta moduli e versi.'],
  ['D4', 'e1c-2', 'Oscillare attraverso un anello', 'T 22-1', 'Una particella di massa m e carica −q (q > 0) è libera di muoversi lungo l’asse di un anello fisso di raggio R e carica +Q. Dimostra che, per piccoli spostamenti dal centro, oscilla di moto armonico e trova il periodo. Che cosa cambia se la carica è +q?'],
  ['D5', 'e1c-3', 'Controllare i casi limite', 'T 22-1', 'Per il campo sull’asse di un disco carico controlla i due casi limite: molto vicino e molto lontano. Per il secondo fai vedere come rispunta la carica puntiforme.'],
  ['ex-200217-1', 'e1c-2', '17/02/2020, es. 1.1 · Anello e carica fissa', 'esame 17/02/2020', 'Un anello isolante di raggio R ha carica Q > 0 distribuita uniformemente. Il suo centro si può muovere solo lungo l’asse z dell’anello. Nell’origine è fissata una carica puntiforme q > 0. Trova il vettore forza elettrica totale sull’anello in funzione della coordinata z del suo centro. (La seconda domanda, sulla velocità per arrivare in z = 0, è nel Blocco 3.)']
 ]
});
FIS_II.formule(1, 'Carica, forza e campo elettrico', function (f, A) {
 f('el-quanti', 'e1a-1', 'Carica quantizzata e conservata', 'q = N·e ,   q_{tot} = §t{costante}', { cond: '$N$ è un intero, positivo o negativo. La carica totale di un sistema isolato non cambia.', nota: 'Due sfere conduttrici uguali che si toccano finiscono con la stessa carica: $(q_1 + q_2)/2$.', fonte: 'T 21-1', voci: 'RA1 Q1 Q2', v: [A.n('a', 'q₁', 'carica della prima sfera', 'nC', '8'), A.n('b', 'q₂', 'carica della seconda sfera', 'nC', '−2')], fn: function (d) { var a = A.num(d, 'a'), b = A.num(d, 'b'); return [A.r('q', 'carica di ciascuna sfera dopo il contatto (sfere uguali)', (a + b) / 2, 'nC')]; }, es: { d: { a: '8', b: '-2' }, r: '3' } });
 f('el-coulomb', 'e1a-2', 'Legge di Coulomb', 'F = k·§f{|q_1 q_2|}{r^2} ,   k = §f{1}{4πε_0}', { cond: 'Cariche puntiformi, ferme, nel vuoto. $r$ è la distanza. La forza sta sulla retta che le unisce: respinge se i segni sono uguali, attrae se sono opposti.', nota: 'Errore tipico: lasciare i cm o i μC. Prima si passa a metri e coulomb.', fonte: 'T 21-3', voci: 'RA2 Q3 Q4 P1', v: [A.n('a', 'q₁', 'prima carica', 'μC', '2'), A.n('b', 'q₂', 'seconda carica', 'μC', '3'), A.n('r', 'r', 'distanza', 'cm', '30')], fn: function (d) { var a = A.num(d, 'a'), b = A.num(d, 'b'), r = A.pos(d, 'r')[0]; return [A.r('F', a * b < 0 ? 'forza, attrattiva' : 'forza, repulsiva', A.K * Math.abs(a * b) * 1e-12 / (r * r * 1e-4), 'N')]; }, es: { d: { a: '2', b: '3', r: '30' }, r: '0.599' } });
 f('el-somma', 'e1a-3', 'Sovrapposizione', 'F_0 = ∑_i F_{i0} ,   E(P) = ∑_i k·§f{q_i}{r_i^2}·û_i', { cond: 'Somma di vettori: si sommano le componenti, non i moduli. $û_i$ è il versore che va dalla carica $q_i$ al punto $P$.', nota: 'Con il versore così scelto $q_i$ si scrive con il suo segno.', fonte: 'T 21-3, 21-4', voci: 'RA3 Q5 P2 P3' });
 f('el-campo', 'e1b-1', 'Campo elettrico', 'E = §f{F}{q_0} ,   E = k·§f{|q|}{r^2} ,   F = qE', { cond: '$q_0$ è una carica di prova così piccola da non spostare le sorgenti. La seconda formula vale per una carica puntiforme.', nota: 'Il campo esce dalle cariche positive ed entra in quelle negative. Unità: N/C, uguale a V/m.', fonte: 'T 21-4', voci: 'RA4 Q6 P4 P5 D2', v: [A.n('q', 'q', 'carica', 'nC', '5'), A.n('r', 'r', 'distanza', 'cm', '30')], fn: function (d) { var q = A.num(d, 'q'), r = A.pos(d, 'r')[0]; return [A.r('E', q < 0 ? 'campo, diretto verso la carica' : 'campo, diretto via dalla carica', A.K * Math.abs(q) * 1e-9 / (r * r * 1e-4), 'N/C')]; }, es: { d: { q: '5', r: '30' }, r: '499' } });
 f('el-linee', 'e1b-2', 'Regole delle linee di forza', 'E §t{tangente alla linea} ,   §f{N_1}{N_2} = §f{|q_1|}{|q_2|}', { cond: '$N$ = numero di linee disegnate che escono dalla carica (o ci entrano).', nota: 'Partono dalle cariche positive, finiscono sulle negative o vanno all’infinito. Non si incrociano mai dove il campo è diverso da zero.', fonte: 'T 21-5', voci: 'RA5 Q7 Q13' });
 f('el-moto', 'e1b-3', 'Carica in un campo uniforme', 'a = §f{qE}{m} ,   y = §f{qE}{2m}·§f{x^2}{v_0^2}', { cond: '$E$ uniforme, $v_0$ perpendicolare a $E$, velocità molto minori di quella della luce, peso trascurabile.', nota: 'È il moto di un proiettile lanciato in orizzontale, con $qE/m$ al posto di $g$.', fonte: 'T 21-6', voci: 'RA6 Q8 P6 P7', v: [A.n('E', 'E', 'campo', 'N/C', '5000'), A.n('v', 'v₀', 'velocità', 'in 10⁶ m/s', '20'), A.n('L', 'L', 'lunghezza delle piastre', 'cm', '4')], fn: function (d) { var E = A.num(d, 'E'), v = A.pos(d, 'v L'), a = A.e * Math.abs(E) / A.me, t = v[1] * 1e-2 / (v[0] * 1e6); return [A.r('a', 'accelerazione di un elettrone', a, 'm/s²'), A.r('t', 'tempo fra le piastre', t * 1e9, 'ns'), A.r('y', 'spostamento laterale, opposto a E', a * t * t / 2 * 1e3, 'mm')]; }, es: { d: { E: '5000', v: '20', L: '4' }, r: '1.758' } });
 f('el-dipolo', 'e1b-4', 'Campo di un dipolo, lontano', 'p = q·d ,   E_{asse} = §f{2kp}{r^3} ,   E_{mezzo} = §f{kp}{r^3}', { cond: '$r$ molto maggiore di $d$. $p$ va dalla carica negativa a quella positiva.', nota: 'Sull’asse $E$ ha il verso di $p$, nel piano di mezzo il verso opposto.', fonte: 'T 21-4', voci: 'RA7 Q10 D3', v: [A.n('q', 'q', 'carica', 'nC', '2'), A.n('d', 'd', 'distanza fra le cariche', 'mm', '3'), A.n('r', 'r', 'distanza dal centro', 'cm', '10')], fn: function (d) { var q = Math.abs(A.num(d, 'q')) * 1e-9, v = A.pos(d, 'd r'), p = q * v[0] * 1e-3, r = v[1] * 1e-2; if (r < 5 * v[0] * 1e-3) throw new Error('Sei troppo vicino: la formula vale per r molto maggiore di d.'); return [A.r('p', 'momento di dipolo', p * 1e12, 'pC·m'), A.r('E', 'campo sull’asse', 2 * A.K * p / (r * r * r), 'N/C'), A.r('E', 'campo nel piano di mezzo', A.K * p / (r * r * r), 'N/C')]; }, es: { d: { q: '2', d: '3', r: '10' }, r: '107.8' } });
 f('el-dipolo-campo', 'e1b-4', 'Dipolo in un campo uniforme', 'τ = p × E ,   τ = pE·sen θ ,   U = −p·E = −pE·cos θ', { cond: '$θ$ è l’angolo fra $p$ ed $E$. L’energia è zero, per scelta, a 90°.', nota: 'Il minimo di $U$ è con $p$ parallelo a $E$: è l’equilibrio stabile. In un campo non uniforme c’è anche una forza risultante.', fonte: 'T 21-6', voci: 'RA7 Q9 P8 P9', v: [A.n('p', 'p', 'momento di dipolo', 'pC·m', '6'), A.n('E', 'E', 'campo', 'N/C', '50000'), A.n('t', 'θ', 'angolo', 'gradi', '90')], fn: function (d) { var p = A.num(d, 'p') * 1e-12, E = A.num(d, 'E'), t = A.num(d, 't') * Math.PI / 180; return [A.r('τ', 'momento delle forze', p * E * Math.sin(t) * 1e9, 'nN·m'), A.r('U', 'energia', Math.abs(Math.cos(t)) < 1e-12 ? 0 : -p * E * Math.cos(t) * 1e9, 'nJ')]; }, es: { d: { p: '6', E: '50000', t: '90' }, r: '300' } });
 f('el-continuo', 'e1c-1', 'Campo di una distribuzione continua', 'E = ∫ k·§f{dq}{r^2}·û ,   dq = λ dl = σ dA = ρ dV', { cond: '$λ$ in C/m, $σ$ in C/m², $ρ$ in C/m³. Si integra una componente alla volta.', nota: 'Prima di integrare guarda la simmetria: spesso resta una sola componente.', fonte: 'T 22-1', voci: 'RA8 P11' });
 f('el-sbarra', 'e1c-1', 'Sbarretta sul suo prolungamento', 'E = §f{kQ}{d(d + L)}', { cond: 'Carica $Q$ uniforme su una lunghezza $L$; $d$ è la distanza dall’estremo più vicino.', nota: 'Per $d$ molto maggiore di $L$ diventa $kQ/d^2$, come deve.', fonte: 'T 22-1', voci: 'P10', v: [A.n('Q', 'Q', 'carica', 'nC', '4'), A.n('L', 'L', 'lunghezza', 'cm', '20'), A.n('d', 'd', 'distanza', 'cm', '10')], fn: function (d) { var Q = A.num(d, 'Q'), v = A.pos(d, 'L d'); return [A.r('E', 'campo', A.K * Math.abs(Q) * 1e-9 / (v[1] * (v[1] + v[0]) * 1e-4), 'N/C')]; }, es: { d: { Q: '4', L: '20', d: '10' }, r: '1198.4' } });
 f('el-anello', 'e1c-2', 'Campo sull’asse di un anello', 'E_z = §f{kQz}{(z^2 + R^2)^{3/2}}', { cond: 'Carica $Q$ uniforme su un anello di raggio $R$; $z$ è la coordinata del punto sull’asse, con segno.', nota: 'Zero al centro, massimo in $z = R/√2$, come una carica puntiforme per $z$ molto maggiore di $R$.', der: 'Tutti i pezzetti sono alla stessa distanza. Le componenti perpendicolari all’asse si cancellano e resta il fattore $cos θ = z/√(z^2 + R^2)$.', fonte: 'T 22-1', voci: 'RA9 Q11 P12 D4 ex-200217-1', v: [A.n('Q', 'Q', 'carica', 'nC', '10'), A.n('R', 'R', 'raggio', 'cm', '5'), A.n('z', 'z', 'coordinata sull’asse', 'cm', '5')], fn: function (d) { var Q = A.num(d, 'Q') * 1e-9, R = A.pos(d, 'R')[0] * 1e-2, z = A.num(d, 'z') * 1e-2; return [A.r('E', 'componente del campo lungo z', A.K * Q * z / Math.pow(z * z + R * R, 1.5), 'N/C'), A.r('E', 'valore massimo sull’asse', A.K * Math.abs(Q) * 2 / (3 * Math.sqrt(3) * R * R), 'N/C')]; }, es: { d: { Q: '10', R: '5', z: '5' }, r: '12710' } });
 f('el-disco', 'e1c-3', 'Disco e piano infinito', 'E = §f{σ}{2ε_0}(1 − §f{z}{§r{z^2 + R^2}}) ,   E_{piano} = §f{σ}{2ε_0}', { cond: 'Densità $σ$ uniforme, punto sull’asse, $z > 0$. Il piano è il limite $R → ∞$, oppure $z$ molto minore di $R$.', nota: 'Attraversando la superficie la componente perpendicolare di $E$ salta di $σ/ε_0$.', der: 'Si divide il disco in anelli di raggio $r$ e carica $σ·2πr dr$ e si integra da $0$ a $R$.', fonte: 'T 22-1', voci: 'RA10 Q12 P13 P14 D5', v: [A.n('s', 'σ', 'densità di carica', 'nC/m²', '20'), A.n('R', 'R', 'raggio', 'cm', '4'), A.n('z', 'z', 'distanza sull’asse', 'cm', '3')], fn: function (d) { var s = Math.abs(A.num(d, 's')) * 1e-9, v = A.pos(d, 'R z'), p = s / 2 / A.E0; return [A.r('E', 'campo del disco', p * (1 - v[1] / Math.hypot(v[0], v[1])), 'N/C'), A.r('E', 'campo del piano infinito', p, 'N/C')]; }, es: { d: { s: '20', R: '4', z: '3' }, r: '451.77' } });
});
