/* Materia: Analisi Matematica 1, secondo semestre (prof.ssa Marina Ghisi, Ing. Meccanica, Università di Pisa).
 * È separata da 'analisi' (compitino del 20/02/2027) perché la preparazione, il piano e la pagina Oggi di quel compitino restino quelli di prima.
 * I blocchi continuano la numerazione: b12 comincia dagli integrali. Fonte: lezioni 2025/26, da riallineare con il corso 2026/27:
 * per farlo basta cambiare `rif` e i nomi delle dispense, gli id non contengono il numero di lezione e non si toccano.
 * La data del secondo compitino non è ancora nota: finché manca `esame` non compaiono conto alla rovescia e piano.
 * I disegni delle pagine di teoria usano materie/analisi/core/disegni.js. */
SITO.materia({
 id: 'analisi2',
 anno: 1,
 nome: 'Analisi 1, 2° semestre',
 breve: 'Analisi 2° sem.',
 icona: '∫',
 ripasso: 'Ripasso generale del 2° semestre',
 prova: '2° compitino',
 fonte: 'Costruito sulle lezioni 2025/26 della prof.ssa Ghisi (dalla 67 in poi), da riallineare con quelle di quest\'anno. "lez. 70 p. 3" = pagina della lezione dell\'anno scorso. La data del 2° compitino non è ancora nota.',
 etichette: {
  tipi: { u: 'Argomento', q: 'Domanda breve', p: 'Esercizio' },
  dispensa: 'argomento', dispense: 'argomenti',
  perArgomenti: 'per argomento, in ordine',
  perTipo: 'per tipo: domande brevi, esercizi, dimostrazioni',
  studiato: 'Hai studiato questo argomento sulle lezioni?',
  riquadri: { slide: 'Nella lezione qualcosa non torna', 'int': 'In più rispetto alle lezioni' }
 },
 tipi: [
  ['ra', 'Recupero attivo (a libro chiuso)'],
  ['q', 'Domande brevi'],
  ['p', 'Esercizi'],
  ['d', 'Dimostrazioni']
 ],
 piano: [
  [12, 'Integrali: definizione e calcolo (lezioni 67–72 del 2025/26)'],
  [13, 'Funzioni razionali e sostituzioni (lezioni 73–79)'],
  [14, 'Integrali impropri, confronto con le serie (lezioni 79–85)'],
  [15, 'Equazioni differenziali e sistemi (lezioni 86–96)'],
  [16, 'Successioni per ricorrenza (lezioni 97–105)'],
  [17, 'Funzioni integrali (lezioni 106–108)'],
  [18, 'Studio qualitativo delle equazioni differenziali (lezioni 109–112)'],
  [19, 'Complementi e test d\'esame (lezioni 113–114, 118–120)'],
  [20, 'Simulatore del secondo compitino']
 ]
});
