/* Materia: Chimica (Ing. Meccanica, Università di Pisa). Fonte di verità: 00.APPUNTI_chimica_LATEX.pdf.
 * I blocchi si aggiungono con un file dati.js per blocco (vedi materie/chimica/b1/dati.js). */
SITO.materia({
 id: 'chimica',
 anno: 1,
 nome: 'Chimica',
 esame: '2027-01-13',
 fonte: 'Appunti LaTeX (00.APPUNTI_chimica_LATEX.pdf): i numeri di pagina si riferiscono a questo file.',
 tipi: [
  ['ra', 'Recupero attivo (a libro chiuso)'],
  ['q', 'Pretest (risposta multipla, ~2 min a quesito)'],
  ['p', 'Compito (problemi)'],
  ['d', 'Domande teoriche aperte'],
  ['ex', 'Esami reali (varianti e quesiti extra)']
 ],
 // Blocchi previsti dagli appunti: quelli non ancora caricati compaiono come "in preparazione".
 piano: [
  [1, 'Generalità, struttura atomica, proprietà periodiche'],
  [2, 'Legami chimici, Lewis, VSEPR, legame di valenza'],
  [3, 'Stati di ossidazione, nomenclatura, reazioni, stechiometria'],
  [4, 'Stati di aggregazione e gas'],
  [5, 'Soluzioni, termodinamica, energia libera'],
  [6, 'Equilibrio chimico, equilibri ionici, solubilità, elettrochimica']
 ]
});
