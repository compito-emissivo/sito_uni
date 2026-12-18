/* Chimica · Blocco 7: SIMULATORE D'ESAME ed ESERCIZI CON DATI SEMPRE NUOVI.
 * Non è un blocco di teoria: raccoglie gli strumenti per allenarsi sull'esame completo.
 * Formato dell'esame (slide 1 della prof, "Modalità di verifica finale", p. 4): esame scritto in due parti,
 *  A) test a risposta multipla, 10 domande, fino a 10 punti, 20 minuti, punteggio minimo 6;
 *  B) 4 esercizi da 5 punti ciascuno; voto finale = somma dei voti delle due parti arrotondata per eccesso.
 * Le unità servono a tenere traccia degli errori: un errore nel test della simulazione rimette "da rivedere"
 * l'unità del blocco da cui viene la domanda (sim-1 … sim-6); un errore in un esercizio quella della sua famiglia (gen-1 … gen-8).
 * Strumenti: SimEsameB7 e EserciziB7 (b7/simulatore.js), problemi da b7/generatori.js. */
(function () {
var m = SITO.byMateria.chimica;
// voce nel piano della materia (così compare nella pagina di Chimica) senza modificare materia.js
if (m.piano && !m.piano.some(function (p) { return p[0] === 7; })) m.piano.push([7, 'Simulatore d\'esame ed esercizi con dati sempre nuovi']);
SITO.blocco({
 materia: 'chimica', id: 'b7', n: 7,
 titolo: 'Blocco 7 · Simulatore d\'esame ed esercizi con dati nuovi',
 nota: 'Compito completo come quello della prof (test di 10 domande in 20 minuti + 4 esercizi da 5 punti, voto in trentesimi) ed esercizi d\'esame con numeri sempre diversi. Apri la scheda "Visuale" per iniziare. Gli errori fanno tornare "da rivedere" l\'argomento corrispondente qui sotto.',
 atlante: ['SimEsameB7', 'EserciziB7'],
 dispense: [
  { id: 'sim', nome: 'Simulazione d\'esame – errori nel test per blocco', nota: 'Si aggiornano da soli quando sbagli una domanda del test in una simulazione.', unita: [
   { id: 'sim-1', nome: 'Test: struttura atomica e proprietà periodiche (Blocco 1)', rif: 'simulatore' },
   { id: 'sim-2', nome: 'Test: legami, Lewis, VSEPR (Blocco 2)', rif: 'simulatore' },
   { id: 'sim-3', nome: 'Test: n.o., nomenclatura, reazioni (Blocco 3)', rif: 'simulatore' },
   { id: 'sim-4', nome: 'Test: stati di aggregazione e gas (Blocco 4)', rif: 'simulatore' },
   { id: 'sim-5', nome: 'Test: soluzioni e termodinamica (Blocco 5)', rif: 'simulatore' },
   { id: 'sim-6', nome: 'Test: equilibri, pH, solubilità, pile (Blocco 6)', rif: 'simulatore' }
  ] },
  { id: 'gen', nome: 'Esercizi d\'esame con dati sempre nuovi', nota: 'Stesso testo dei compiti della prof, numeri diversi a ogni prova; soluzione calcolata dal codice.', unita: [
   { id: 'gen-1', nome: 'Pila con due metalli: f.e.m., polarità, pila scarica, carica e tempo', rif: 'come P6.23–P6.24 · appelli 07/06/2024, 12/01/2024, 30/01/2026' },
   { id: 'gen-2', nome: 'Pila a concentrazione', rif: 'come P6.29 · appello 28/06/2024' },
   { id: 'gen-3', nome: 'pH di base forte + base debole e grado di dissociazione', rif: 'come P6.14–P6.15 · appelli 07/06/2024, 13/09/2024' },
   { id: 'gen-4', nome: 'Equilibrio gassoso: grado di dissociazione e pressione', rif: 'come P6.4–P6.6 · appelli 16/11/2024, 19/07/2024, 16/02/2024' },
   { id: 'gen-5', nome: 'Solubilità con ione comune', rif: 'come P6.16 · appello 16/11/2024' },
   { id: 'gen-6', nome: 'Reagente limitante e calore di reazione (Mg + Fe₂O₃)', rif: 'come P5.1–P5.2 · appelli 07/06/2024, 12/01/2024' },
   { id: 'gen-7', nome: 'Legge di Hess ed entalpie di combustione', rif: 'come P5.4 e P5.6 · appelli 28/06/2024, 16/02/2024' },
   { id: 'gen-8', nome: 'Tensione di vapore di una soluzione (Raoult)', rif: 'appello 30/01/2026' }
  ] }
 ],
 voci: [], quesiti: {}, testi: {}
});
})();
