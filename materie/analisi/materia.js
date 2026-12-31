/* Materia: Analisi matematica 1 (12 CFU, annuale; prof.ssa Marina Ghisi, Ing. Meccanica, Università di Pisa).
 * Fonte dei riferimenti "lez. N p. X": lezioni scritte a mano dalla prof (M26-27-LezioneNN.pdf, 1–69 al 23/12/2026).
 * I testi e gli esercizi del sito sono scritti apposta sugli stessi argomenti: non sono copiati dalle lezioni né dall'eserciziario.
 * Data del primo compitino confermata da Edoardo il 30/12/2026; il programma esatto non è ancora comunicato.
 * Calcoli: core/calc.js (AnCalc: frazioni, sviluppi di Taylor esatti, lettura di una formula); grafici: core/grafico.js (AnGraf);
 * pannelli delle domande: materie/fisica/core/ui.js (FisUI), caricato prima. */
SITO.materia({
 id: 'analisi',
 anno: 1,
 nome: 'Analisi 1',
 breve: 'Analisi',
 icona: '📈',
 esame: '2027-02-20',
 ripasso: 'Ripasso generale del 1° semestre',
 prova: '1° compitino',
 fonte: 'Blocchi sulle lezioni della prof.ssa Ghisi (1–69). "lez. N p. X" = pagina X del file della lezione N. Compitino il 20/02/2027; programma esatto non ancora comunicato.',
 etichette: {
  tipi: { u: 'Argomento', q: 'Domanda da test', p: 'Esercizio', ex: 'Compito vero' },
  dispensa: 'lezione', dispense: 'lezioni',
  perArgomenti: 'per lezione, in ordine',
  perTipo: 'per tipo: domande da test, esercizi, dimostrazioni',
  studiato: 'Hai studiato questo argomento sulle lezioni?',
  riquadri: { slide: 'Nella lezione qualcosa non torna', 'int': 'In più rispetto alle lezioni' }
 },
 timer: [['Test (regole 2024/25): 16 domande in 30 minuti', 30], ['Scritto (regole 2024/25): 4 problemi in 3 ore', 180]],
 tipi: [
  ['ra', 'Recupero attivo (a libro chiuso)'],
  ['q', 'Domande da test: vero/falso e scelta multipla'],
  ['p', 'Esercizi con lo svolgimento'],
  ['d', 'Dimostrazioni']
 ],
 piano: [
  [1, 'Logica, induzione, numeri reali (lez. 1–9)'],
  [2, 'Funzioni (lez. 3, 10–15)'],
  [3, 'Limiti di successioni (lez. 16–21)'],
  [4, 'Limiti di funzioni (lez. 22–27)'],
  [5, 'O piccolo e derivate (lez. 28–34)'],
  [6, 'Sviluppi di Taylor (lez. 35–40)'],
  [7, 'Serie (lez. 41–49)'],
  [8, 'Teoremi sulle funzioni, massimi e minimi (lez. 50–57, 66)'],
  [9, 'Studio di funzione (lez. 58–65)'],
  [10, 'Limsup e liminf (lez. 67–69)'],
  [11, 'Simulatore del compitino']
 ]
});
