# Note per chi lavora su questo repository

- Lingua: italiano. Utente: studente di Ing. Meccanica a Pisa.
- Priorità: correttezza dei contenuti. Risposte e verdetti calcolati dal codice e verificati con test indipendenti; mai inventare dati. Nel dubbio `a:null` con avviso `f`.
- Il sito deve funzionare aperto da file (`file://`): solo `<script>` classici, niente `fetch`, niente moduli ES, niente librerie esterne o CDN.
- Nuovo blocco: crea `materie/<materia>/b<N>/dati.js` (e se serve `atlante.js`), aggiungi gli script in `index.html`, aggiungi i test.
- Nuova materia: `materie/<materia>/materia.js` + blocchi, registrati in `index.html` prima di `js/app.js`.
- Gli id delle voci non vanno rinominati: sono le chiavi dei progressi salvati (`<materia>/<id>`).
- Prima di ogni commit: `node tests/run.js` deve dare tutti OK. Gli strumenti del Blocco 1 hanno 279 test: non cambiare i test per farli passare.
- Correzioni del Blocco 1 da non perdere (vedi HANDOFF_chimica.md nel progetto): etichette ASCII nei pedici, valenza dei metalli 3d "solo 4s / con i 3d", messaggio di Hund sugli stati eccitati, anioni fino al gas nobile successivo, nota sui cationi.

## Lavoro in parallelo sui blocchi (più sessioni sullo stesso repo)
- Ogni sessione lavora SOLO in `materie/chimica/b<N>/` e nei propri test `tests/*_b<N>_test.js` (run.js li trova da solo: non modificarlo).
- In `index.html` ogni blocco sostituisce soltanto la propria riga segnaposto `<!-- b<N> -->` con i suoi `<script>` (prima `dati.js`, poi gli strumenti). Non toccare le altre righe.
- Non modificare `js/`, `css/`, `materia.js` né i blocchi altrui; se serve un cambiamento al motore, chiedilo invece di farlo.
- Prima di ogni push: `git pull --rebase`, poi `node tests/run.js` tutto OK.
- Prova in browser: `NODE_PATH=/opt/node22/lib/node_modules` + playwright con `executablePath: '/usr/bin/google-chrome'`, pagina `file:///.../index.html#m/chimica/b<N>/disp`; la scheda Dati mostra i controlli di coerenza.

## Formato di un blocco (vedi README.md e `materie/chimica/b2/dati.js` come esempio)
- `SITO.blocco({materia:'chimica', id:'b<N>', n:<N>, titolo, nota, atlante:['AtlasB<N>', ...], dispense, voci, quesiti, testi})`.
- Unità: id `<dispensa>-<k>` (es. `d10-2`), `rif` = "p. X · slide a–b" (pagine degli appunti LaTeX).
- Voci: `b<N>-RA<k>` recupero attivo (testo in `testi`), `b<N>-Q<N>.<m>` pretest (in `quesiti`, opzioni con prefisso "a) "), `b<N>-P<N>.<m><lettera>` un sottopunto per voce con il testo completo del problema in `testi`, `b<N>-D<N>.<m>` domande aperte, `ex-T-<data><fila>-<n>` / `ex-C-...` esami reali non già presenti come Q/P (id unici in tutta la materia).
- `quesiti[id] = {t, o, a, f}`: `a` indice della risposta giusta, `null` se incerta (allora `f` dice perché). Ogni risposta va calcolata o ragionata e coperta da un test; segnala in `f` i flag di esami_estratti.json.
- Risposte svolte: `b<N>/risposte.js` (dopo dati.js e i laboratori) chiama `SITO.risposte(materia, 'b<N>', {id: testo})`, a capo con `\n`. Per le voci in `testi` è la risposta coperta da "Mostra la risposta"; per i quesiti si aggiunge a `f`. `SITO.risposteProblemi` riusa gli svolgimenti calcolati dai laboratori. I numeri scritti vanno ricalcolati in un test (`tests/risposte_*_test.js`), che controlla anche che ogni domanda sia coperta.
- Notazione: nei testi si scrive `e^{iθ}`, `x_{k−1}`, `m_F,E(A)`, `v_med`, `e^(−kt)`; `js/core/testo.js` la mostra con pedici ed esponenti veri, anche nei laboratori (non nei `<select>`, negli SVG e nei canvas). Se una scritta deve restare grezza (esempi di cosa digitare): attributo `data-grezzo`. Due lettere attaccate dopo `_` contano come un pedice solo: `x_{t}c_t`. Test in `tests/testo_test.js`.
- `f` compare come "Spiegazione" dopo la risposta; l'opzione giusta non deve contenere la spiegazione né essere riconoscibile dalla lunghezza. Se `f` cita le lettere, ricontrollarle dopo aver mescolato le opzioni.
- Collegamento voce → unità per contenuto; problemi misti al blocco più avanzato.
- Strumenti: `window.AtlasB<N> = {version, tools:[{id,title,units}], mount(el,opts), _core}`; `opts.onResult('atlas-b<N>-<tool>-<k>', ok)`; un errore rimette "da rivedere" `units[0]` del tool. Tool con `nascosto:true` non compaiono come pulsanti (servono solo a mappare gli esiti). Stile: tema scuro con le variabili CSS (`--bg --card --tx --mu --ac --ok --rv --bd --hd`), pannelli con domande "prevedi e verifica" (dati coperti finché non si risponde), come `b1/esploratore.js` e `b2/atlante.js`.
- Nessuna libreria esterna, niente fetch: tutto deve funzionare da `file://`.
- Laboratori di fisica animati: `var an = U.animazione(st, durata, upd)` (▶, cursore del tempo, velocità) e in `upd` `an.tempo(cop)` (null = figura ferma). Il moto è una funzione pura in `_core` (`moto…`, `pos…`), controllata in `tests/animazioni_fisica_test.js`. Scritte sui canvas con `U.scrivi`/`testo` (pedici veri). In `upd` non chiamare `an` altre variabili.
- Le classi CSS dei laboratori valgono in tutta la pagina e viceversa: prima di usarne una nuova in `css/app.css` controllare che i laboratori non la usino già (`.pr` era un pulsante).

## Laboratori con la base comune (`js/lab/`)
- Modello da copiare: `materie/chimica/b6/lab_pila.js` (o `lab_kps.js`). Un laboratorio = un file `lab_<nome>.js` con parte pura in `_core` (provata in node) e `mount(el, esito(ok), dati)`; l'atlante del blocco lo chiama nel `m` del tool. `dati` = id di un compito da aprire già impostato (`App.openAtlas(materia, blocco, tool, dati)`).
- `lab.js` (Lab): `banco` (figura a sinistra, comandi a destra, modi Esplora/Prevedi/Sfida), `scena` (canvas con maniglie trascinabili, tastiera, ▶, descrizione per lettori di schermo), `cursore`, `menu`, `scelta`, `interruttore`, `pulsante`, `letture`, `gruppo`, `domanda`, `domandaNumero`, `sfide`, `num`/`dec` (numeri all'italiana). `grafico.js`: `Lab.grafico` (una sola asse y, legenda, valori con mouse e tastiera, tabella). `oggetti.js`: `Lab.ogg` (becher, cilindro, bussola Q/K, lente, barre logaritmiche...). `particelle.js`: `Lab.sciame`. `materie/chimica/core/molecole.js`: ChiMol.
- I test di node non caricano `js/lab`: nel file usare `var L = g.Lab || {}` e niente chiamate a L durante il caricamento.
- Le animazioni non partono mai da sole; `S.tocca()` le avvia solo dopo un comando dell'utente. Figura utile entro circa 640 px di altezza su PC; canvas mai sotto 12 px.
- Ogni sfida ha `verifica`, `aiuto`, `mostra` (porta davvero alla soluzione) e `spiega`; le domande "Prevedi" sono generate da `domanda(rnd)` e un test ne rifà migliaia a partire dal testo.
- Controllo nel browser (serve Playwright, non fa parte di run.js): `node strumenti/laboratori.js chimica/b6 --sec 6 --largo 1366,390` preme comandi a caso, cerca errori e testi sbagliati e verifica che ogni sfida si possa risolvere.

## Interfaccia e accessibilità (dic 2026; indirizzi e file nel README)
- Classi CSS: quelle del sito cominciano con `si-`, quelle della base dei laboratori con `lb-`. Testi in `rem`, mai sotto 13 px (`tests/aspetto_test.js` controlla `css/app.css` e il contrasto dei colori).
- Un laboratorio per pagina (`#m/<materia>/<blocco>/vis/<strumento>[/<dati>]`): `montaLab` monta solo il modulo che contiene lo strumento, in `#atlas<i>`, e passa `opts.dati`. Non riscrivere `el.className` da fuori: tanti laboratori ci mettono la loro classe.
- In un laboratorio nuovo: `<label>` o `aria-label` per ogni campo (`--nomi` elenca quelli senza), `role="img"` e `aria-label` sui disegni con dentro quello che si vede, comandi del disegno anche da tastiera con `tabindex="0"` e `data-tasti="frecce = gira · 0 = vista iniziale"`, esiti in `.fbk`/`.fb`/`[data-annuncia]` (li legge `ACCESSO`; da codice `SITO.annuncia(testo)`), niente informazione data solo dal colore, animazioni ferme all'inizio se `ASPETTO.fermo()`.
- `js/core/accesso.js` riempie i vuoti (nomi, zone che scorrono, selezione che resta al suo posto quando un pannello si riscrive): è una rete di sicurezza, non un motivo per non mettere le etichette.
- Prima di pubblicare: `node strumenti/interfaccia.js` e `node strumenti/accessibilita.js --pagine '<materia>/b<N>/vis' --usa` (anche con `--tel`); tutto il sito in un minuto circa senza `--pagine`.

## Calendario → pagina Oggi
- `dati/calendario.js` è generato da solo dal workflow GitHub Actions `.github/workflows/calendario.yml` (3 volte al giorno, prima alle 6:30/7:30 italiane): scarica il calendario dall'indirizzo segreto iCal (secret `CALENDARIO_ICAL`, mai nel repo né nei log), lancia `node strumenti/calendario.js <oggi> calendario.ics`, fa i test e committa su main solo se gli impegni cambiano. Nessuna sessione di Claude deve aggiornarlo: non modificarlo a mano. Lettore iCal in `strumenti/ics.js` (test `tests/ics_test.js`).
- Repo pubblico: passano solo gli eventi con titolo di studio (`TEORIA`, `ESERCIZI`, `RIPASSI`, `RECUPERO ATTIVO`, `REVISIONE`, `FISICA`, `ALGEBRA`, ...), solo fascia del giorno (niente orari), primo paragrafo del testo senza frasi con parole private (`PRIVATO` in strumenti/calendario.js). Il JSON grezzo del calendario non va mai committato.
- Riferimenti riconosciuti: `Q2.15`, `P1.1 c`, `P1.3 intero`, `Q2.5–Q2.9`, `D7 (p. 78)` = recupero attivo della pagina indicata, `D2.3`. Solo voci esistenti nel sito; test in `tests/calendario_test.js`.

## Registro delle lezioni (fisica)
- `materie/fisica/lezioni.js` (dopo tutti i blocchi): `SITO.lezioni(materia, {...})` dice che cosa è stato fatto in aula e quando (etichetta 🎓, filtro "Solo fatto a lezione", elenco nella pagina della materia); `SITO.aggiungi(materia, blocco, {voci, quesiti, testi, risposte})` aggiunge voci a un blocco senza toccare il suo `dati.js`. Esercizi `bN-L<k>` (tipo `l`), teoria `bN-T<k>` (tipo `ra`). Test in `tests/lezioni_fisica_test.js`.
- Il libro delle lezioni non ha una licenza: mai copiarne testi, figure o svolgimenti; solo date, argomenti e pagine.

## Analisi 1 (`materie/analisi/`)
- Blocchi 1–11 sulle lezioni della prof (vedi `materia.js`); id `b<N>-RA<k>`, `b<N>-Q<k>` (vero/falso con opzioni "a) Vero", "b) Falso", oppure scelta multipla), `b<N>-P<g><lettera>`, `b<N>-D<k>`; unità `l<lezione>-<k>`, `rif` = "lez. N p. X". Testi scritti apposta: mai copiare lezioni o eserciziario (repo pubblico).
- `core/calc.js` (AnCalc): frazioni, sviluppi di Taylor esatti, `formula(testo)`, `limiteEsatto(albero, punto)`. `core/grafico.js` (AnGraf): grafico con zoom e trascinamento, `G.funzione` regge salti e oscillazioni fitte. Pannelli delle domande: FisUI. Laboratori: `window.AtlasAnB<N>` (modello: `b4/atlante.js`).
- Formule: `b<N>/formule.js` chiama `FORMULARI.analisi.blocco(N, titolo, function (f) {...})`; in `index.html` ogni blocco ha due segnaposto, `<!-- analisi-b<N> -->` e `<!-- analisi-b<N>-formule -->`. `cond` è obbligatorio.
- Test di un blocco: `dati_analisi_b<N>_test.js` ricalcola ogni risposta senza AnCalc e controlla che coincida solo l'opzione giusta; `atlante_analisi_b<N>_test.js`; `formulario_analisi_test.js` è comune.
- Simulatore (`b11/prove.js`, AnProve): `genera(tipo, seme, famiglia)` ricostruisce sempre lo stesso problema dal seme (la prova in corso salva solo i semi: cambiare i generatori cambia le prove in corso); il test pesca dai `quesiti` dei blocchi 1–10 con `a` non nullo. Il test rilegge i testi e ricalcola tutto in virgola mobile.

## Disegno tecnico (`materie/disegno`)
- Motore comune in `core/`: `solidi.js` (DisSolidi: pezzi come unione/differenza di prismi, cilindri, coni, sfere → viste, sezioni, tratteggi, zone), `pezzi.js` (DisPezzi: catalogo e `casuale(seme, livello)`), `foglio.js` (DisFoglio: SVG in mm, posti delle viste, pezzo 3D da girare), `tavolo.js` (DisTavolo: `confronta`, `monta`, `stampa`). Usa anche `materie/fisica/core/ui.js` (FisUI), che va caricato prima.
- Assi: X destra, Y verso il fondo, Z alto; pezzi con lo spigolo in (0, 0, 0) e misure multiple di 5. Viste A–F come nella slide 5, p. 49. Mai disegnare a mano una vista: farla calcolare da `vista(...)`.
- Sezioni: un pezzo con `sez: [[xDa|null, xA|null, y], ...]` (più tratti = piani paralleli, `modo: 'semi'` = semisezione, `se()` = pezzo senza nervature) si disegna con `DisTavolo.monta(el, {sez: true, onEsito})`; `DisPezzi.sezioni` e `casualeSez(seme, livello)` danno i pezzi, `DisSolidi.taglia` il pezzo tagliato per il 3D, `DisTavolo.traccia` la traccia A–A. Complessivi in sezione: elenco di pezzi con `intero: true` per quelli che non si tagliano.
- Riferimenti: "slide N, p. X" = pagina del PDF. Sito pubblico: disegni e testi rifatti da zero, mai copiati da slide o libro.
- Evitare pezzi con tangenze esatte tra foro e cava (pareti di spessore nullo): `T.adatto(p, vista)` dice se una vista si può disegnare sul tavolo.
- Geometria descrittiva: `b1/monge.js` (DisMonge): coordinate delle slide (x da π₃, y da π₂, z da π₁), `pr(P, i)`, tracce, ribaltamento su π₂, `foglio` cliccabile, `scena` 3D con i piani che si aprono, `tavole(el, lista, testi)` per le tavole a mano con stampa 1:1 (A4 o A3 scelto da solo). Nel motore dei pezzi lo stesso punto è (−x, −y, z). Test in `tests/monge_disegno_test.js`.
- Quotatura (`b7/quote.js`, DisQuote): `prepara(pezzo)` → modello con la quotatura automatica in `soluzione` (null se il pezzo non si quota per intero), `controlla(m, quote)` → mancanti, ripetute, chiuse, nascoste, incroci, `disegno(m, quote)` → SVG. Riusarlo per i particolari dei complessivi; richiede `core/solidi.js`, `foglio.js`, `pezzi.js`.
- Complessivi (`b11/insiemi.js`, DisInsiemi): gruppi in 3D già montati, `sezione(I, {err, solo})`, `numeri(I, R)`, `mossa(I, montati, id)` (si può montare adesso? calcolato sui pezzi), `CASI` (errori da trovare), `PARTI` (particolari giusti e sbagliati). `gira3D` accetta anche un elenco `[{solido, col}]`. Ordini di montaggio e compenetrazioni sono controllati in `tests/atlante_disegno_b11_test.js`.
- Linguette (`b14/caletta.js`, DisCaletta): tabelle UNI 6604/6606/6607, `gruppo({tipo, d, Lm, b, h, L, t1, t2, D})` → albero, linguetta e mozzo nel formato di DisInsiemi; `lunga(I)` e `traversa(I)` danno le due sezioni. Le cave di forma A hanno estremità tonde (`DisInsiemi.tonda`).
- Simulatore del parziale (`b12/prove.js`, DisProve): `genera(tipo, seme, {gruppo|forma})` ricostruisce sempre lo stesso esercizio dal seme (la prova in corso salva solo i semi: cambiare i generatori cambia le prove in corso); `PIANI` = struttura delle tre prove vere, `VERE` = id delle voci `ex-` da cui si leggono testo e traccia. I controlli si mostrano solo dopo la consegna.
