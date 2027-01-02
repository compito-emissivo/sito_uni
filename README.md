# Sito di studio · Ingegneria Meccanica (Pisa)

Sito personale per studiare: materiale organizzato per materia e blocco, quiz con correzione verificata, ripasso a intervalli, strumenti interattivi.
Contiene Chimica, Algebra lineare (1° e 2° semestre), Fisica generale I, Analisi 1 e Disegno tecnico; per il 2° anno ci sono Analisi II (8 blocchi, con il simulatore dello scritto) e Fisica II (10 blocchi, con il simulatore dello scritto). Blocchi e materie si aggiungono come file di contenuto, senza toccare il motore.

## Come si usa
Apri `index.html` nel browser (doppio clic: funziona anche offline, senza server).
La casella **Cerca** (tasto `/`) trova argomenti, laboratori, formule e domande, anche con un errore di battitura. Il pulsante **Aa** cambia grandezza del testo, distanza tra le righe, contrasto e animazioni. Il tasto `?` mostra tutti i tasti rapidi.
I progressi restano nel browser di quel computer. Il sito ne tiene da solo una copia al giorno (le ultime cinque) e una prima di ogni operazione che li sostituisce; ogni valutazione si può annullare (↺ accanto alla voce, o Ctrl + Z). Dalla pagina **Dati** si torna a una copia, si salva un file e si riprende da un file: quello che c'è nel file si **unisce** a quello che c'è nel browser, quindi si può studiare su due computer. Al primo avvio vengono ripresi in automatico i progressi della vecchia pagina `chimica_studio.html`, se aperta nello stesso browser; altrimenti si può importare il suo file esportato.

## Struttura
```
index.html                  elenco degli script: motore, contenuti, interfaccia
css/app.css                 stile (tema scuro, variabili --bg --card --tx --mu --ac --ok --rv --bd; testi in rem)
js/core/registro.js         SITO: registro di materie e blocchi + controlli di coerenza dei dati; ANNI: anno di corso scelto (chiave `sito_uni_anno`)
js/core/poi.js              POI: carica teoria, laboratori e risposte di un blocco quando servono (vedi "Che cosa si carica e quando")
js/indice.js, js/parole.js  generati da strumenti/indice.js: che cosa c'è nei file che si caricano dopo, parole della teoria per la ricerca
js/core/ripasso.js          RIPASSO: logica del ripasso a intervalli (funzioni pure, testate)
js/core/copie.js            COPIE: copie automatiche dei progressi (funzioni pure, testate)
js/core/cerca.js            CERCA: ricerca in tutto il sito (funzioni pure, testate)
js/core/domande.js          DOMANDE: testo di una domanda diviso in punti a) b) c) e riga che dice di che cosa parla (funzioni pure, testate)
js/core/errori.js           ERRORI: registro degli errori legato alle domande sbagliate (funzioni pure, testate)
js/core/prove.js            PROVE: prove simulate in corso, lette dallo stato dei simulatori (funzioni pure, testate)
js/core/teoria.js           TEORIA: i pezzi delle pagine di teoria (testo, formula, passaggi, figura, esempio, avviso...) (funzioni pure, testate)
js/core/mate.js             MATE: una formula scritta in una riga (da copiare) o a parole (da ascoltare); la copia dalla pagina
js/core/aspetto.js          ASPETTO: le scelte del pannello Aa
js/core/accesso.js          ACCESSO: nomi per i lettori di schermo, esiti letti ad alta voce, selezione che resta al suo posto
js/core/copertine.js        COPERTINE: il disegno di ogni materia per Home e pagine di materia
js/core/disegni.js          DISEGNI: usare i disegni dei laboratori senza mouse
js/app.js                   le pagine del sito
js/tastiera.js              TESTATA (testata, suggerimenti, pannello Aa), TASTIERA (tasti rapidi), INSTALLA (il sito come app del telefono, senza rete:
                           pagina App; vedi "App da telefono"): insieme per caricare meno file all'apertura
js/formulario.js            pagina Formule; una scheda per formula: materie/<materia>/formulario.js, più b<N>/formule.js dove i blocchi sono divisi
sw.js                      lavoro in secondo piano dell'app del telefono (generato)
materie/<materia>/materia.js        dati della materia (nome, data d'esame, tipi di voce, piano dei blocchi)
materie/<materia>/b<N>/dati.js      contenuti di un blocco
materie/<materia>/b<N>/teoria*.js   teoria spiegata del blocco (facoltativa, dopo dati.js); un file per dispensa: teoria_d<NN>.js (Fisica: per capitolo, teoria_c<N>.js)
materie/<materia>/b<N>/atlante.js   strumenti interattivi del blocco (facoltativo)
tests/                      test Node: `node tests/run.js`
avvio/                      anteprima del link e schermate di avvio per iPhone, generate da strumenti/immagini.js
strumenti/                  calendario automatico e prove nel browser (interfaccia.js, accessibilita.js)
```

## Che cosa si carica e quando
All'apertura partono solo il motore, le domande (`dati.js`), i registri delle lezioni e le formule: circa un quarto dei file. Teoria, laboratori e risposte svolte di un blocco arrivano quando si apre il blocco.
- In `index.html` ci sono sempre tutti i file, in ordine. Quelli dentro `<template data-gruppo="materia/blocco" data-serve="altri gruppi">` il browser non li scarica: li chiede `js/core/poi.js`, prima i gruppi di `data-serve`, poi i file del gruppo, uno dopo l'altro. Funziona anche da `file://`.
- Finché un blocco non è arrivato, elenchi e menu usano `js/indice.js`; la pagina di teoria o il laboratorio aperto dice "Sto aprendo", e se la rete cade compare "Riprova" sul posto.
- Dopo aver cambiato teoria, risposte o l'elenco degli strumenti: `node strumenti/indice.js` (se ci si dimentica, `tests/indice_test.js` lo dice).

## App da telefono
Il sito si installa come app (pagina **App**, `#app`) e nell'app funziona tutto anche senza rete. `sw.js` tiene sul dispositivo ogni file con la sua impronta: una versione nuova scarica solo i file cambiati, si prepara da sola e si usa dalla prossima apertura; se un file non arriva resta tutta la versione di prima. Chi apre il sito nel browser non scarica niente in più.
- `sw.js` è generato da `node strumenti/app.js` a partire da `strumenti/sw.modello.js`: va rilanciato per ultimo dopo ogni modifica a un file del sito (`tests/app_test.js` lo dice). Senza, chi usa l'app non riceve la modifica.
- `dati/calendario.js` è fuori dall'elenco: l'app lo chiede alla rete e, senza, usa l'ultimo arrivato.
- I progressi restano nel singolo dispositivo (su iPhone Safari e l'app li tengono separati): si uniscono con il file della pagina Dati.

## Formato di un blocco (`SITO.blocco({...})`)
- `materia`, `id` (es. `b1`), `n` (numero), `titolo`, `nota`, `atlante` (nome della variabile globale degli strumenti, es. `AtlasB1`).
- `dispense`: `[{id, nome, nota, unita:[{id, nome, rif}]}]`. Ogni unità è una voce tracciabile con id `<blocco>-u-<unita>`.
- `voci`: `[{id, label, pg, typ, u}]`, `typ` ∈ `ra` (recupero attivo), `q` (pretest), `p` (compito), `d` (domanda aperta), `ex` (esame reale); `u` = unità collegata.
- `quesiti`: `{id: {t, o:[opzioni], a: indice corretto | null, f: avviso | null}}`. `a:null` = correzione disattivata, `f` ne dice il motivo.
- `testi`: `{id: {t}}` per le domande aperte.

## Teoria di un blocco (`SITO.teoria(materia, blocco, {...})`)
Facoltativa: senza questo file la scheda Teoria non compare e tutto resta com'era. Per ogni unità di `dispense`: `'<unita>': {domanda, pezzi: [[tipo, ...], ...]}`; per una dispensa: `'<dispensa>': {filo}` (di che cosa parla, in poche righe). Le unità ancora senza teoria non sono un errore; un id che non esiste sì. La teoria non crea voci da valutare: "Sicura / Da rivedere" in fondo è quella dell'unità.
Tipi di pezzo (`js/core/teoria.js`): `h` titolo, `p` testo, `ul` elenco, `f` formula con i simboli, `passi` ricavo con il perché di ogni riga, `fig` figura SVG, `tab` tabella, `es` esempio con svolgimento coperto, `idea`, `err` errore tipico, `slide` errore o svista delle slide, `int` in più rispetto alle slide, `ricorda` da dire a libro chiuso, `prova` domande con risposta coperta.
Disegni (`TEORIA`, stesso file): `svg(w ≤ 340, h, descrizione, dentro)`, `scritta`, `linea`, `freccia`, `via` (curva), `arco`, `suolo`, `cassa`, `palla`, `riq`, `grafico({x, y, curve, aree, seg, punti, testi})`, `livelli` (diagrammi di energia); colori in `TEORIA.C`. Vettori: `TEORIA.vet('v')` mette la freccia sopra la lettera. I titoli dei riquadri `slide` e `int` si cambiano per materia con `etichette.riquadri` in `materia.js` (Fisica: libro delle lezioni al posto delle slide). `SITO.teoria` si può chiamare più volte per lo stesso blocco, con unità diverse. Esempio completo: `materie/chimica/b5/teoria.js`, test `tests/teoria_b5_test.js`.

## Contratto degli strumenti interattivi
`window.AtlasBn = {version, tools:[{id, title, units:[...]}], mount(el, opts), _core}`. Facoltativi in un tool: `desc` (una riga per la tessera e per la ricerca), `largo: true` (usa tutta la larghezza della finestra, fino a 1500 px; `false` = mai; se manca decide il sito: largo solo se così il laboratorio diventa più basso).
`opts.tool` apre uno strumento; `opts.dati` è la parte finale dell'indirizzo (`#m/<materia>/<blocco>/vis/<strumento>/<dati>`), per aprire un laboratorio con valori già scelti; `opts.onResult(itemId, ok)` con `itemId = "atlas-b<n>-<tool>-<k>"`: un errore rimette "da rivedere" la prima unità di `tools[].units`.

## Regole sui contenuti
La correttezza viene prima di tutto: ogni risposta è calcolata dal codice o verificata, e coperta da un test. Nel dubbio, correzione disattivata con l'avviso, mai una risposta inventata.

## Interfaccia (js/app.js, css/app.css)
- Testata su una riga: Oggi, le materie con i giorni che mancano, Ripasso, Laboratori, Formule, Altro (Punti deboli, Errori, Timer, Dati, App), Cerca, Aa. Se non ci sta, `js/tastiera.js` toglie un pezzo alla volta. Sul telefono: barra in basso con cinque voci (Oggi, Materie, Ripasso, Formule, Altro) e conto alla rovescia sotto la ricerca.
- Indirizzi: `#oggi`, `#materie`, `#laboratori[/<materia>]`, `#m/<materia>`, `#m/<materia>/<blocco>/disp[/<unità>[/<voce>]]` (Argomenti, con la voce già aperta), `/teoria[/<unità>]` (Teoria, solo nei blocchi che ce l'hanno), `/tipo` (Esercizi), `/vis` (Laboratori del blocco), `/vis/<strumento>[/<dati>]` (un laboratorio), `#formule/<materia>[/<id formula> | /b<N>]`, `#cerca/<testo>`, `#rapido`, `#punti`, `#errori`, `#timer`, `#dati`, `#app`, `#altro`. Gli indirizzi non si cambiano: sono nei segnalibri e nei testi dei blocchi.
- "Indietro" ritrova la pagina com'era: punto dello scorrimento e riquadri aperti.
- Ricerca: `js/core/cerca.js` (test `tests/cerca_test.js` e `tests/cerca_tutto_test.js`): codici (Q2.15, P1.1 c, D2.3) o parole, singolare e plurale insieme, correzione degli errori di battitura.
- Stampa: ogni pagina esce su carta bianca, senza menu (`@media print` in `css/app.css`); in Formule, "Stampa queste formule" e "Stampa tutte" preparano un foglio su due colonne (test `tests/stampa_test.js`).
- Un impegno "Teoria" in calendario ha il collegamento alla teoria della dispensa (`#m/<materia>/<blocco>/teoria/<dispensa>`: l'indice con quella sola dispensa).
- Dopo la risposta o la valutazione ogni domanda ha "Vai alla teoria" (in evidenza se non si sapeva), anche in Ripasso; dalla pagina di teoria "Torna alla domanda" riporta dove si era. Argomento = unità della domanda (`v.u`): niente da scrivere a mano, lo controlla `tests/domande_teoria_test.js`. In Ripasso una domanda aperta segnata "Da rivedere" si ferma lì, "Sicura" passa alla successiva.
- Titolo di Oggi: l'impegno principale del calendario (`PUNTI.principale`: materia con la prova più vicina, poi simulazione, teoria, esercizi, ...), con il pulsante che lo apre; senza impegni, o il giorno dell'esame, il blocco del piano.
- Pagina Oggi: prima il programma del calendario (se oggi c'è qualcosa), poi i ripassi del giorno divisi per materia, poi le materie in breve; "Mostra i piani completi" (o il pannello Aa) rimette i piani blocco per blocco sempre aperti. Con più di 12 ripassi si apre solo la prima materia, con le 8 voci più vecchie, e "Mostra le altre" fa vedere il resto; "Una alla volta" le passa tutte in Ripasso rapido.
- Elenchi di domande: sotto il nome c'è una riga che dice di che cosa parla la domanda (`DOMANDE.riga`); aperta, un problema ha un punto per riga e in risalto quello della voce. In Oggi e in Punti deboli una domanda resta al suo posto dopo la risposta, con esito e spiegazione; sparisce solo riaprendo la pagina.
- Dopo una domanda, "Prossima" (tasto `N`) chiude quella e apre la successiva dell'elenco. In un blocco, "Da fare" e "Da rivedere" tengono solo quelle voci.
- Ripasso generale (pagina di ogni materia): 20, 40 o tutte le domande della materia, quiz e aperte, una per blocco a turno. Il titolo si cambia con `ripasso` in `materia.js` (Algebra: 1° e 2° semestre).
- Errori: dopo una risposta sbagliata "Che errore era?" segna il tipo con un tocco (segni, unità, calcoli, concetto...), con una nota se serve; se quella domanda era già stata sbagliata, lo dice dopo la risposta. La pagina Errori conta i tipi più frequenti, fa rifare in Ripasso rapido le domande di un tipo e riporta a ogni domanda (test `tests/errori_test.js`).
- Formule: la ricerca trova anche senza accenti, con il nome delle lettere greche (`omega`, `delta`) e con le formule scritte di seguito (`mv2`); se non trova niente dice in quale altra materia c'è.
- Dopo la risposta, una domanda che un laboratorio sa aprire con i suoi numeri ha il pulsante "Aprilo nel laboratorio con questi numeri" (prima no: il laboratorio mostra il risultato).
- Copiare: selezionando una domanda o una formula, negli appunti restano esponenti, pedici, frazioni e radici (`10⁻⁵`, `t = √(2h/g)`), senza i colori scuri, i pulsanti e le risposte ancora chiuse (`js/core/mate.js`, test `tests/mate_test.js`).
- Laboratori: in cima quelli del blocco che si sta studiando; in una materia si salta al blocco.
- Timer: pausa, "Riprendi" anche dopo Stop, non si perde ricaricando la pagina; da un'altra scheda del browser il tempo si legge nel titolo. Sul telefono il tempo sta in una striscia sopra il menu in basso.
- Prova in corso (`js/core/prove.js`, test `tests/prove_test.js`): cominciata la simulazione di una materia, da ogni altra pagina si vede quanto manca e con un clic ci si torna; in Oggi è la prima scheda; se il tempo finisce mentre si guarda altro, lo dice.
- Rete che cade: se un file del sito non arriva, la pagina si ricarica da sola una volta, poi dice che cosa manca (controllo in testa a `index.html`; test in `strumenti/interfaccia.js`).

## Accessibilità
Obiettivo: WCAG 2.2, livelli A e AA. Tutto si usa da tastiera, ogni comando ha un nome, testi mai sotto 13 px, contrasto almeno 4,5 : 1, comandi alti almeno 32 px con il mouse e 44 px con il dito.
- `js/core/accesso.js` fa da rete di sicurezza per tutti i laboratori; quello che un laboratorio dichiara da sé vince sempre.
- Disegni senza mouse (`js/core/disegni.js`, test `tests/disegni_test.js`): gli stessi tasti dappertutto. Frecce = spostano la mira o il punto scelto, oppure girano la figura (Maiusc = passo grande); P = punto o pezzo successivo; Invio = clic, oppure prende e lascia; + − = zoom; 0 = vista iniziale; Esc = lascia. L'elenco dei tasti compare in basso quando si entra nel disegno con Tab. La rotella ingrandisce solo dopo un clic sul disegno, altrimenti scorre la pagina.
- Prima di pubblicare una modifica all'interfaccia o a un laboratorio (serve Playwright; axe-core con `npm install --prefix /tmp/axe axe-core`):
```
export NODE_PATH=/opt/node22/lib/node_modules
node strumenti/interfaccia.js                                        menu, ricerca, tastiera, Indietro, timer, telefono
node strumenti/accessibilita.js --pagine 'fisica/b2/vis' --usa       un gruppo di laboratori, anche dopo averli usati
node strumenti/accessibilita.js                                      tutto il sito (con --tel, --largo 320, --testo 150)
node strumenti/accessibilita.js --pagine 'algebra/b3/vis' --foto /tmp/foto     fotografa i laboratori e incornicia in rosso le scritte poco leggibili
```
