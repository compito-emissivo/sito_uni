/* Materia: Fisica generale I (011BB, 12 CFU, annuale; prof. Giuseppe Triggiani, Ing. Meccanica, Università di Pisa).
 * Il prof segue il Tipler–Mosca (non alla lettera). Fonte dei riferimenti "p. X": appunti LaTeX di Edoardo
 * (00.APPUNTI_fisica_LATEX.pdf, capitoli 1–9 del Tipler). Esercizi: schede del prof per capitolo (testi + risultati), soluzioni
 * scritte a mano dal prof per alcuni esercizi, compiti e compitini con svolgimento (2008/09–2025/26).
 * 1° compitino: venerdì 12/02/2027 (capitoli 1–9, senza il momento angolare del cap. 10: confermato da Edoardo il 21/12/2026).
 * Calcoli: materie/fisica/core/num.js (FisNum: integrazione numerica, zeri, formattazione); laboratori: core/ui.js (FisUI). */
SITO.materia({
 id: 'fisica',
 anno: 1,
 nome: 'Fisica generale I',
 breve: 'Fisica',
 icona: '🍎',
 esame: '2027-02-12',
 prova: '1° compitino',
 fonte: 'Primo compitino il 12/02/2027, ore 9:30 (capitoli 1–9 del Tipler, senza momento angolare): 3 esercizi in 3 ore, 30 punti. Pagine "p. X" = appunti LaTeX di Edoardo; "scheda cap. N" = esercizi del prof con i suoi risultati.',
 etichette: {
  tipi: { u: 'Argomento', q: 'Domanda breve', p: 'Esercizio della scheda', l: 'Esercizio dalle lezioni', ex: 'Compito vero' },
  dispensa: 'capitolo', dispense: 'capitoli',
  perArgomenti: 'per capitolo, in ordine',
  perTipo: 'per tipo: domande brevi, esercizi delle schede, compiti veri',
  studiato: 'Hai studiato questo argomento sugli appunti?',
  riquadri: { slide: 'Nel libro delle lezioni qualcosa non torna', 'int': 'In più' }
 },
 timer: [['Compitino: 3 esercizi in 3 ore', 180], ['Un esercizio di compito', 60]],
 tipi: [
  ['ra', 'Recupero attivo (a libro chiuso)'],
  ['q', 'Domande brevi: concetti e conti veloci'],
  ['p', 'Esercizi delle schede del prof (risultati del prof, ricontrollati dal codice)'],
  ['l', 'Esercizi dalle lezioni (stessi temi svolti in aula, testi e numeri nostri)'],
  ['d', 'Dimostrazioni e domande aperte (orale)'],
  ['ex', 'Compiti e compitini veri']
 ],
 // Blocchi del primo compitino, nell'ordine dei capitoli: quelli non ancora caricati compaiono come "in preparazione".
 piano: [
  [1, 'Misure, vettori e moto rettilineo (cap. 1–2)'],
  [2, 'Moto nel piano e nello spazio (cap. 3)'],
  [3, 'Leggi di Newton (cap. 4)'],
  [4, 'Attrito, resistenza del mezzo, moto circolare (cap. 5)'],
  [5, 'Lavoro ed energia (cap. 6–7)'],
  [6, 'Quantità di moto e urti (cap. 8)'],
  [7, 'Corpo rigido (cap. 9)']
 ]
});
