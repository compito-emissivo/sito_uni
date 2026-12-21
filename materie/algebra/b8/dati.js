/* Algebra lineare · Blocco 8: SIMULATORE DEL PRIMO COMPITINO (22/02/2027, settimane 1–11).
 * Non è un blocco di teoria: raccoglie la simulazione completa e l'allenamento per tipo di domanda.
 * Formato del compitino del 18/02/2026 (primo parziale_18_02_2026.pdf):
 *  prima parte: 5 domande a risposta libera nel riquadro, senza spiegazioni, 40 minuti; alla seconda parte accede solo chi
 *  risponde correttamente ad almeno 4 domande. Domande: 1 MCD di polinomi in Q[x], 2 calcolo con i complessi, 3 proiezione
 *  ortogonale di un punto su una retta di R³, 4 base delle soluzioni di un sistema omogeneo in R⁴, 5 una dimensione minima.
 *  seconda parte: 2 esercizi con risposte motivate, 2 ore. Es. 1: matrici di un'applicazione lineare di R≤2[x] in basi diverse
 *  e della composizione; es. 2: base di U + W, equazioni di U ∩ W, esistenza di una trasformazione con Ker e Im assegnati.
 * Le risposte libere sono corrette per sostanza (base = stesso sottospazio, MCD a meno di una costante, equazioni = stesso
 * insieme di soluzioni) con il nucleo esatto (materie/algebra/core/esatto.js). Le motivazioni della seconda parte non si
 * possono correggere da qui: dopo la consegna si confrontano con la soluzione passo passo.
 * Le unità servono a tenere traccia degli errori: sbagliare una domanda rimette "da rivedere" l'unità del suo tipo.
 * Strumenti: AtlasAlgB8 (b8/simulatore.js). Test: tests/simulatore_algebra_b8_test.js. */
SITO.blocco({
 materia: 'algebra',
 id: 'b8',
 n: 8,
 titolo: 'Blocco 8 – Simulatore del compitino',
 atlante: ['AtlasAlgB8'],
 nota: 'Simulazione del primo compitino come quello del 18/02/2026: prima parte con 5 domande a risposta libera in 40 minuti (alla seconda parte si accede con almeno 4 risposte giuste), seconda parte con 2 esercizi motivati in 2 ore. Numeri sempre nuovi, oppure il compitino vero del 18/02/2026 (tre versioni della prima parte). Le risposte si scrivono come sul foglio e sono corrette per sostanza: una base vale se genera lo stesso sottospazio, il MCD a meno di una costante, le equazioni se hanno le stesse soluzioni. Le motivazioni della seconda parte si controllano sulla soluzione passo passo. Apri la scheda Laboratori per iniziare; c\'è anche l\'allenamento su un tipo di domanda alla volta. Gli errori fanno tornare "da rivedere" l\'argomento corrispondente qui sotto.',
 dispense: [
  { id: 'sim', nome: 'Compitino – i sette tipi di domanda', nota: 'Si aggiornano da soli quando sbagli una domanda nella simulazione o nell\'allenamento. Per ripassare la teoria, il blocco indicato.', unita: [
   { id: 'sim-1', nome: '1 · Prima parte, domanda 1: MCD di due polinomi (Blocco 2)', rif: 'p. 20–22 · compitino 18/02/2026 dom. 1' },
   { id: 'sim-2', nome: '2 · Prima parte, domanda 2: calcolo con i numeri complessi (Blocco 1)', rif: 'p. 14–16 · compitino 18/02/2026 dom. 2' },
   { id: 'sim-3', nome: '3 · Prima parte, domanda 3: proiezione ortogonale su una retta (Blocco 3)', rif: 'p. 32–33 · compitino 18/02/2026 dom. 3' },
   { id: 'sim-4', nome: '4 · Prima parte, domanda 4: base delle soluzioni di un sistema omogeneo (Blocchi 4 e 6)', rif: 'p. 51–52, 70–72 · compitino 18/02/2026 dom. 4' },
   { id: 'sim-5', nome: '5 · Prima parte, domanda 5: dimensioni (Grassmann, formula della dimensione) (Blocco 6)', rif: 'p. 77–79 · compitino 18/02/2026 dom. 5' },
   { id: 'sim-6', nome: '6 · Seconda parte, esercizio 1: matrici di un\'applicazione lineare e cambio di base (Blocco 7)', rif: 'p. 82–91 · compitino 18/02/2026 es. 1' },
   { id: 'sim-7', nome: '7 · Seconda parte, esercizio 2: U + W, U ∩ W, Ker e Im assegnati (Blocchi 5 e 6)', rif: 'p. 67–68, 77–81 · compitino 18/02/2026 es. 2' }
  ] }
 ],
 voci: [], quesiti: {}, testi: {}
});
