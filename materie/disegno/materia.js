/* Materia: Disegno tecnico industriale (Ing. Meccanica, Università di Pisa, A.A. 2026/27).
 * Fonti: slide del corso DTI_MEC_1–10, esercitazioni con le tavole 2–10, prove in itinere e compiti degli anni passati, libro
 * Barone–Paoli–Razionale–Beretta. Testi e disegni del sito sono rifatti da zero; "slide 5, p. 27" = pagina del PDF.
 * 1° parziale a mano: 26/02/2027, slide 1–10, tolleranze comprese; circa 4 ore, tabelle fornite, linguette escluse (Edoardo, 23–24/12/2026).
 * Motore comune in materie/disegno/core: solidi.js (pezzi 3D → viste e sezioni calcolate), pezzi.js (catalogo e generatore),
 * foglio.js (disegno SVG, viste sul foglio, pezzo da girare), tavolo.js (Tavolo da disegno). Interfaccia: materie/fisica/core/ui.js. */
SITO.materia({
 id: 'disegno',
 anno: 1,
 nome: 'Disegno tecnico',
 breve: 'Disegno',
 icona: '📏',
 esame: '2027-02-26',
 prova: '1° parziale',
 fonte: 'Primo parziale a mano il 26/02/2027: slide 1–10, tolleranze comprese, linguette escluse. Dura circa 4 ore e le tabelle necessarie le danno con la prova. "Slide N, p. X" = pagina del PDF. I laboratori controllano disegni fatti sullo schermo; per la mano ci sono le tavole da stampare in scala 1:1 con la soluzione a parte.',
 etichette: {
  tipi: { u: 'Argomento', q: 'Domanda breve', p: 'Tavola a mano', ex: 'Prova vera' },
  dispensa: 'slide', dispense: 'slide',
  perArgomenti: 'per argomento, nell\'ordine delle slide',
  perTipo: 'per tipo: recupero attivo, domande brevi, tavole a mano, prove vere',
  studiato: 'Hai studiato questo argomento sulle slide?'
 },
 timer: [['Una tavola a mano', 60], ['Vista mancante a mano', 20]],
 tipi: [
  ['ra', 'Recupero attivo (a libro chiuso)'],
  ['q', 'Domande brevi: norme, linee, viste'],
  ['p', 'Tavole a mano (carta, matita e squadre)'],
  ['d', 'Domande aperte'],
  ['ex', 'Prove in itinere e compiti veri']
 ],
 // Nell'ordine delle slide, simulatore per ultimo: i blocchi non ancora caricati compaiono come "in preparazione".
 piano: [
  [1, 'Punto, retta, piano, vera grandezza (slide 1)'],
  [2, 'Solidi e sezioni (slide 1–2)'],
  [3, 'Compenetrazioni (slide 3)'],
  [4, 'Assonometrie (slide 4)'],
  [5, 'Norme, tipi di linea e viste (slide 5)'],
  [6, 'Sezioni e tratteggio (slide 5)'],
  [7, 'Quotatura (slide 6)'],
  [8, 'Lavorazioni e quotatura funzionale (slide 6 e 9)'],
  [9, 'Filettature (slide 7)'],
  [10, 'Collegamenti filettati (slide 8)'],
  [11, 'Complessivi e particolari'],
  [12, 'Simulatore del parziale'],
  [13, 'Tolleranze e accoppiamenti (slide 10)'],
  [14, 'Linguette e chiavette (extra, fuori dal parziale)']
 ]
});
