/* Materia: Geometria e Algebra lineare (192AA, prof. Michele D'Adderio, Ing. Meccanica, Università di Pisa).
 * Fonte dei riferimenti "p. X": appunti di Edoardo (00.APPUNTI_algebra lineare_1_11_LATEX.pdf), che seguono ordine e notazione
 * delle note di D'Adderio; le note del prof servono a controllare definizioni e convenzioni.
 * Calcoli: nucleo esatto in materie/algebra/core/esatto.js (frazioni con BigInt); disegni: core/vista3d.js. */
SITO.materia({
 id: 'algebra',
 anno: 1,
 nome: 'Algebra lineare',
 breve: 'Algebra', // barra in basso sul telefono
 icona: '🧮',
 esame: '2027-02-22',
 ripasso: 'Ripasso generale del 1° semestre',
 prova: '1° compitino', // nome mostrato nel conto alla rovescia
 fonte: 'Primo compitino il 22/02/2027 (settimane 1–11). Pagine "p. X" = appunti LaTeX di Edoardo (settimane 1–11); "D\'Adderio p. X" = note del prof.',
 // parole dell'interfaccia adattate ad algebra (scelte da Edoardo il 20/12/2026); chimica usa quelle predefinite di js/app.js
 etichette: {
  tipi: { u: 'Argomento', q: 'Compitino (1ª parte)', p: 'Esercizio', ex: 'Compitino vero' },
  dispensa: 'settimana', dispense: 'settimane',
  perArgomenti: 'per settimana, in ordine',
  perTipo: 'per tipo: compitino (1ª parte), esercizi, compitini veri',
  studiato: 'Hai studiato questo argomento sugli appunti?',
  riquadri: { slide: 'Nelle note qualcosa non torna', 'int': 'In più rispetto alle note' }
 },
 timer: [['Prima parte del compitino: 5 domande in 40 minuti', 40]],
 tipi: [
  ['ra', 'Recupero attivo (a libro chiuso)'],
  ['q', 'Compitino (1ª parte): domande brevi'],
  ['p', 'Esercizi della settimana (schede del prof) ed esercizi degli appunti'],
  ['d', 'Dimostrazioni e domande aperte'],
  ['ex', 'Compitini ed esami veri']
 ],
 // Blocchi del primo compitino, nell'ordine delle settimane: quelli non ancora caricati compaiono come "in preparazione".
 piano: [
  [1, 'Funzioni e numeri complessi (settimana 1)'],
  [2, 'Polinomi: Euclide, MCD, radici (settimana 2)'],
  [3, 'Vettori, rette e piani in R³ (settimane 3–4)'],
  [4, 'Sistemi lineari e matrici (settimane 4–6)'],
  [5, 'Spazi e sottospazi vettoriali (settimane 7–8)'],
  [6, 'Basi e dimensione (settimane 9–10)'],
  [7, 'Matrici di trasformazioni e cambio di base (settimana 11)'],
  [8, 'Simulatore del compitino']
 ]
});
