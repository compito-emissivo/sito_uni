/* Materia: Geometria e Algebra lineare, secondo semestre (192AA, prof. Michele D'Adderio, Ing. Meccanica, Università di Pisa).
 * È separata da 'algebra' (primo compitino, settimane 1–11) perché la preparazione, il piano e la pagina Oggi del compitino del
 * 22/02/2027 restino quelli di prima. I blocchi continuano la numerazione: b9 è la settimana 12.
 * Fonte: note, schede e prove 2025/26 (le settimane dalla 12 alla 20 sono di quell'anno: da riallineare con il corso 2026/27).
 * La data del secondo compitino non è ancora nota: finché manca `esame` non compaiono conto alla rovescia e piano.
 * Le pagine di teoria usano gli attrezzi di materie/algebra/core/pagine.js. */
SITO.materia({
 id: 'algebra2',
 anno: 1,
 nome: 'Algebra lineare, 2° semestre',
 breve: 'Algebra 2',
 icona: '🔷',
 ripasso: 'Ripasso generale del 2° semestre',
 prova: '2° compitino',
 fonte: 'Settimane 12–20 sul programma 2025/26, da riallineare con quello di quest\'anno. Pagine "D\'Adderio p. X" = note del prof. La data del 2° compitino non è ancora nota.',
 etichette: {
  tipi: { u: 'Argomento', q: 'Domanda breve', p: 'Esercizio', ex: 'Prova vera' },
  dispensa: 'settimana', dispense: 'settimane',
  perArgomenti: 'per settimana, in ordine',
  perTipo: 'per tipo: domande brevi, esercizi, prove vere',
  studiato: 'Hai studiato questo argomento sulle note?',
  riquadri: { slide: 'Nelle note qualcosa non torna', 'int': 'In più rispetto alle note' }
 },
 tipi: [
  ['ra', 'Recupero attivo (a libro chiuso)'],
  ['q', 'Domande brevi'],
  ['p', 'Esercizi della settimana (schede del prof)'],
  ['d', 'Dimostrazioni e domande aperte'],
  ['ex', 'Compitini ed esami veri']
 ],
 piano: [
  [9, 'Determinanti e campi (settimana 12)'],
  [10, 'Autovalori e diagonalizzazione (settimane 13–14)'],
  [11, 'Prodotti scalari e proiezioni (settimane 14–15)'],
  [12, 'Isometrie (settimana 16)'],
  [13, 'Matrici simmetriche e forme quadratiche (settimane 17–18)'],
  [14, 'Coniche e quadriche (settimane 19–20)'],
  [15, 'Simulatore del secondo compitino']
 ]
});
