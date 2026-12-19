# Sito di studio · Ingegneria Meccanica (Pisa)

Sito personale per studiare: materiale organizzato per materia e blocco, quiz con correzione verificata, ripasso a intervalli, strumenti interattivi.
Per ora contiene **Chimica, Blocco 1** (esame 13/01/2027). Gli altri blocchi e le altre materie si aggiungono come file di contenuto, senza toccare il motore.

## Come si usa
Apri `index.html` nel browser (doppio clic: funziona anche offline, senza server).
I progressi restano nel browser di quel computer: dalla scheda **Dati** puoi esportarli in un file e reimportarli. Al primo avvio vengono ripresi in automatico i progressi della vecchia pagina `chimica_studio.html`, se aperta nello stesso browser; altrimenti si può importare il suo file esportato.

## Struttura
```
index.html                  elenco degli script: motore, contenuti, interfaccia
css/app.css                 stile (variabili --bg --card --tx --mu --ac --ok --rv --bd, tema chiaro/scuro)
js/core/registro.js         SITO: registro di materie e blocchi + controlli di coerenza dei dati
js/core/ripasso.js          RIPASSO: logica del ripasso a intervalli (funzioni pure, testate)
js/app.js                   interfaccia (viste Oggi, Materia, Blocco, Errori, Timer, Dati)
materie/<materia>/materia.js        dati della materia (nome, data d'esame, tipi di voce, piano dei blocchi)
materie/<materia>/b<N>/dati.js      contenuti di un blocco
materie/<materia>/b<N>/atlante.js   strumenti interattivi del blocco (facoltativo)
tests/                      test Node: `node tests/run.js`
```

## Formato di un blocco (`SITO.blocco({...})`)
- `materia`, `id` (es. `b1`), `n` (numero), `titolo`, `nota`, `atlante` (nome della variabile globale degli strumenti, es. `AtlasB1`).
- `dispense`: `[{id, nome, nota, unita:[{id, nome, rif}]}]`. Ogni unità è una voce tracciabile con id `<blocco>-u-<unita>`.
- `voci`: `[{id, label, pg, typ, u}]`, `typ` ∈ `ra` (recupero attivo), `q` (pretest), `p` (compito), `d` (domanda aperta), `ex` (esame reale); `u` = unità collegata.
- `quesiti`: `{id: {t, o:[opzioni], a: indice corretto | null, f: avviso | null}}`. `a:null` = correzione disattivata, `f` ne dice il motivo.
- `testi`: `{id: {t}}` per le domande aperte.

## Contratto degli strumenti interattivi
`window.AtlasBn = {version, tools:[{id, title, units:[...]}], mount(el, opts), _core}`.
`opts.tool` apre uno strumento; `opts.onResult(itemId, ok)` con `itemId = "atlas-b<n>-<tool>-<k>"`: un errore rimette "da rivedere" la prima unità di `tools[].units`.

## Regole sui contenuti
La correttezza viene prima di tutto: ogni risposta è calcolata dal codice o verificata, e coperta da un test. Nel dubbio, correzione disattivata con l'avviso, mai una risposta inventata.

## Interfaccia (js/app.js, css/app.css)
- Menu: Oggi, materie, Ripasso rapido, Formule; il resto (Punti deboli, Errori, Timer, Dati) sta in "Altro" (sul telefono barra in basso, pagina `#altro`).
- Pagina di un blocco: schede Argomenti (`#m/<materia>/<blocco>/disp`, con `/disp/<unità>` apre e mostra un argomento), Esercizi (`/tipo`), Laboratori (`/vis`). Gli indirizzi sono quelli di prima: i testi dei blocchi che citano "Per tipo" o "Visuale" restano validi.
- Ricerca: `js/core/cerca.js` (test `tests/cerca_test.js`), pagina `#cerca/<testo>`: codici (Q2.15, P1.1 c, D2.3) o parole.
