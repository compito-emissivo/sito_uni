/* Fisica · Blocco 9: SIMULATORE DEL PRIMO COMPITINO (12/02/2027, Tipler cap. 1–9 senza il momento angolare).
 * Non è un blocco di teoria: raccoglie la simulazione completa e l'allenamento per tipo di esercizio.
 * Formato dei compitini veri (Compitino1-2223, -2425, -2526): 3 esercizi aperti in 3 ore, 30 punti (8 + 10 + 12 o simili),
 * risultati quasi sempre in forma letterale. Qui gli esercizi nuovi hanno numeri (codice = seme) e risposte numeriche
 * controllate all'1%; i tre compitini veri si rifanno con le loro risposte a scelta, prese dai blocchi 1–8.
 * Le unità servono a tenere traccia degli errori: sbagliare un esercizio rimette "da rivedere" l'unità del suo tipo.
 * Strumenti: AtlasFisB9 (b9/simulatore.js). Test: tests/simulatore_fisica_b9_test.js. */
SITO.blocco({
 materia: 'fisica',
 id: 'b9',
 n: 9,
 titolo: 'Blocco 9 – Simulatore del 1° compitino',
 atlante: ['AtlasFisB9'],
 nota: 'Simulazione del 1° compitino (3 esercizi in 3 ore, 30 punti) con numeri sempre nuovi, sul modello dei compitini veri 2022/23–2025/26; oppure i tre compitini veri, con le risposte a scelta dei blocchi precedenti. Qui i risultati si scrivono come numeri (tolleranza 1%); all\'esame servono la formula e lo svolgimento: confrontalo con la soluzione passo passo.',
 dispense: [
  { id: 'sim', nome: 'Compitino – i nove tipi di esercizio', nota: 'Si aggiornano da soli quando sbagli un esercizio nella simulazione o nell\'allenamento. Per ripassare la teoria, il blocco indicato.', unita: [
   { id: 'sim-1', nome: '1 · Due corpi che si scontrano: leggi orarie in 3D (Blocco 2)', rif: 'p. 8–10 · compitino 22/02/2025 es. 1' },
   { id: 'sim-2', nome: '2 · Frenata con forza costante e forza ∝ v (Blocco 1)', rif: 'p. 6–7 · p. 12 · compitino 27/01/2023 es. 1' },
   { id: 'sim-3', nome: '3 · Guida curva con attrito, senza gravità (Blocco 5)', rif: 'p. 14–15 · compitino 13/02/2026 es. 1' },
   { id: 'sim-4', nome: '4 · Carrelli e palla: lancio, urto elastico, presa (Blocco 6)', rif: 'p. 23–24 · compitino 22/02/2025 es. 2' },
   { id: 'sim-5', nome: '5 · Giro della morte con la corda e attrito sul supporto (Blocco 5)', rif: 'p. 15 · p. 20–21 · compitino 13/02/2026 es. 2' },
   { id: 'sim-6', nome: '6 · Massa variabile: astronave nella polvere (Blocco 6)', rif: 'p. 23 · compitino 13/02/2026 es. 3' },
   { id: 'sim-7', nome: '7 · Carrucola con massa e resistenza −kv (Blocco 7)', rif: 'p. 26 · p. 14–15 · compitino 22/02/2025 es. 3' },
   { id: 'sim-8', nome: '8 · Sfera che rotola su un cuneo libero (Blocco 8)', rif: 'p. 26 · compitino 27/01/2023 es. 3' },
   { id: 'sim-9', nome: '9 · Palla da biliardo: striscia, poi rotola (Blocco 8)', rif: 'p. 26 · 3° appello 2024/25 es. 1' }
  ] }
 ],
 voci: [], quesiti: {}, testi: {}
});
