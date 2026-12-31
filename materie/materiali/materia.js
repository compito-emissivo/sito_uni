/* Materia: Materiali strutturali (539II, 6 CFU, titolare Renzo Valentini, docente Giuseppe Macoretta, Ing. Meccanica, Università di Pisa).
 * Secondo semestre: lezioni dal 01/03 al 29/05/2027. I blocchi seguono i capitoli del libro ufficiale, "Elementi di scienza e tecnologia
 * dei materiali strutturali per l'ingegneria". La copia che abbiamo è l'edizione 2021 di Colla e Valentini; quella indicata oggi dal corso è
 * firmata Colla, Macoretta, Monelli, Valentini: capitoli e pagine possono essere cambiati.
 * Niente è copiato dal libro: qui ci sono spiegazioni riscritte con il rimando alla pagina. `esame` si aggiunge quando esce la data. */
SITO.materia({
 id: 'materiali',
 anno: 1,
 nome: 'Materiali strutturali',
 breve: 'Materiali',
 icona: '🔩',
 ripasso: 'Ripasso generale di Materiali',
 prova: 'esame',
 fonte: 'Libro ufficiale: Colla, Valentini, "Elementi di scienza e tecnologia dei materiali strutturali", edizione 2021 (il corso indica ora l\'edizione firmata anche da Macoretta e Monelli: le pagine possono cambiare). "Es." = Esercizi e complementi, 2019. Lezioni da marzo a maggio 2027; data d\'esame non ancora nota.',
 etichette: {
  tipi: { u: 'Argomento', q: 'Domanda breve', p: 'Esercizio', ex: 'Esame vero' },
  dispensa: 'capitolo', dispense: 'capitoli',
  perArgomenti: 'per capitolo del libro, in ordine',
  perTipo: 'per tipo: domande brevi, esercizi, esami veri',
  studiato: 'Hai studiato questo argomento sul libro?',
  riquadri: { slide: 'Nel materiale del corso qualcosa non torna', 'int': 'In più rispetto al libro' }
 },
 tipi: [
  ['ra', 'Recupero attivo (a libro chiuso)'],
  ['q', 'Domande brevi'],
  ['p', 'Esercizi (libro ed esercitazioni, dati cambiati)'],
  ['d', 'Domande aperte da scritto e orale'],
  ['ex', 'Esami veri']
 ],
 piano: [
  [1, 'Prove meccaniche'],
  [2, 'Atomi e legami'],
  [3, 'Strutture cristalline'],
  [4, 'Difetti e dislocazioni'],
  [5, 'Diffusione'],
  [6, 'Deformazione plastica e rafforzamento'],
  [7, 'Diagrammi di stato e solidificazione'],
  [8, 'Acciai e ghise'],
  [9, 'Leghe non ferrose e designazioni'],
  [10, 'Danneggiamento e rottura'],
  [11, 'Polimeri'],
  [12, 'Ceramici, vetri, cementi e compositi'],
  [13, 'Corrosione e protezione'],
  [14, 'Simulatore dello scritto']
 ]
});

/* I dati dei blocchi stanno in dati_1.js … dati_3.js (più blocchi per file: così l'apertura del sito resta leggera), in una forma breve:
 *   MATERIALI.blocco({ n, titolo, nota, dispense, voci: [
 *     ['Q1', unità, nome, rimando, testo, [giusta, sbagliata, sbagliata, sbagliata], spiegazione],   Q, P, ex-: a scelta multipla
 *     ['RA1', unità, nome, rimando, testo] ] })                                                      RA, D: aperte, con la risposta in b<N>/risposte.js
 * La giusta si scrive sempre per prima: la lettera la sceglie questo file, sempre la stessa per la stessa voce. */
(typeof window !== 'undefined' ? window : globalThis).MATERIALI = {
 LETTERE: 'bdacadcbdbca',
 blocco: function (o) {
  var b = 'b' + o.n, voci = [], Q = {}, X = {}, k = 0, TIPO = { RA: 'ra', Q: 'q', P: 'p', D: 'd' };
  o.voci.forEach(function (v) {
   var ex = /^ex-/.test(v[0]), id = ex ? v[0] : b + '-' + v[0], typ = ex ? 'ex' : TIPO[v[0].replace(/[\d.a-z]+$/, '')];
   voci.push({ id: id, label: (ex ? '' : v[0] + ' · ') + v[2], pg: v[3], typ: typ, u: v[1] });
   if (!v[5]) { X[id] = { t: v[4] }; return; }
   var p = 'abcd'.indexOf(MATERIALI.LETTERE[k++ % 12]), O = v[5].slice(1); O.splice(p, 0, v[5][0]);
   Q[id] = { t: v[4], o: O.map(function (x, i) { return 'abcd'[i] + ') ' + x; }), a: p, f: v[6] };
  });
  SITO.blocco({ materia: 'materiali', id: b, n: o.n, titolo: 'Blocco ' + o.n + ' – ' + o.titolo, atlante: ['AtlasMatB' + o.n], nota: o.nota, dispense: o.dispense, voci: voci, quesiti: Q, testi: X });
 }
};
