# Note per chi lavora su questo repository

- Lingua: italiano. Utente: Edoardo, studente di Ing. Meccanica a Pisa.
- Priorità: correttezza dei contenuti. Risposte e verdetti calcolati dal codice e verificati con test indipendenti; mai inventare dati. Nel dubbio `a:null` con avviso `f`.
- Il sito deve funzionare aperto da file (`file://`): solo `<script>` classici, niente `fetch`, niente moduli ES, niente librerie esterne o CDN.
- Nuovo blocco: crea `materie/<materia>/b<N>/dati.js` (e se serve `atlante.js`), aggiungi gli script in `index.html`, aggiungi i test.
- Nuova materia: `materie/<materia>/materia.js` + blocchi, registrati in `index.html` prima di `js/app.js`.
- Gli id delle voci non vanno rinominati: sono le chiavi dei progressi salvati (`<materia>/<id>`).
- Prima di ogni commit: `node tests/run.js` deve dare tutti OK. Gli strumenti del Blocco 1 hanno 279 test: non cambiare i test per farli passare.
- Correzioni del Blocco 1 da non perdere (vedi HANDOFF_chimica.md nel progetto): etichette ASCII nei pedici, valenza dei metalli 3d "solo 4s / con i 3d", messaggio di Hund sugli stati eccitati, anioni fino al gas nobile successivo, nota sui cationi.
