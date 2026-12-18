/* Dati del Blocco 3 di Chimica, dagli appunti LaTeX p. 92–126 (estratti il 18/12/2026), verificati sulle slide 7, 8, 9
 * e sulle esercitazioni 2 e 3 della docente. Risposte dei quesiti: calcolate/ragionate e verificate in tests/dati_b3_test.js
 * con il nucleo di calcolo (materie/chimica/b3/core.js). Gli esami reali (ex-...) sono quelli del blocco 3 in esami_estratti.json
 * non già presenti come Q3.x o P3.x. */
SITO.blocco({
 "materia": "chimica",
 "id": "b3",
 "n": 3,
 "titolo": "Blocco 3 – Stati di ossidazione, nomenclatura, reazioni, stechiometria",
 "atlante": [
  "AtlasB3"
 ],
 "nota": "Pagine = numerazione degli appunti LaTeX (p. 92–126), contenuti confrontati con le slide 7, 8, 9 e le esercitazioni 2–3. I problemi hanno la soluzione calcolata passo per passo nello strumento «Problemi del compito» (vista Visuale): dove esiste, è confrontata con quella della docente.",
 "dispense": [
  {
   "id": "d7",
   "nome": "Dispensa 7 – Stati di ossidazione",
   "nota": "p. 93–96; slide 2–14 (verificate sulle slide della docente: definizione, regole, esempi Na₂SO₄, PO₄³⁻, C₃H₈, pentani, I₃⁻)",
   "unita": [
    {
     "id": "d7-1",
     "nome": "1 · Definizione e regole del n.o.",
     "rif": "p. 93–95 · slide 2–9"
    },
    {
     "id": "d7-2",
     "nome": "2 · N.o. medio, atomi non equivalenti, n.o. e carica formale",
     "rif": "p. 95–96 · slide 10–14"
    }
   ]
  },
  {
   "id": "d8",
   "nome": "Dispensa 8 e 8 bis – Nomenclatura",
   "nota": "p. 96–100 e 108; slide 2–16 (verificate). Convenzione della docente: ossoanioni con radice-ato + n.o. (solfato(IV) = solfito, nitrato(III) = nitrito, clorato(I) = ipoclorito): è la forma dei test d'esame. Nella slide H₃O⁺ è «ione idrossonio». La 8 bis (pptx) non è stata riletta: le parti segnate [Mio] negli appunti restano da confrontare.",
   "unita": [
    {
     "id": "d8-1",
     "nome": "1 · Ioni: cationi e anioni",
     "rif": "p. 96–97 · slide 2–7"
    },
    {
     "id": "d8-2",
     "nome": "2 · Composti binari: tre sistemi di nomi",
     "rif": "p. 98 · slide 8–11"
    },
    {
     "id": "d8-3",
     "nome": "3 · Ossidi, idrossidi, acidi",
     "rif": "p. 98–99 · slide 12–14, 8 bis"
    },
    {
     "id": "d8-4",
     "nome": "4 · Sali; da nome a formula e viceversa",
     "rif": "p. 99–100 · slide 15–16"
    },
    {
     "id": "d8-5",
     "nome": "5 · Integrazioni: perossidi, ossidi di azoto, orto/piro/meta, sali basici",
     "rif": "p. 108 · 8 bis"
    }
   ]
  },
  {
   "id": "d9",
   "nome": "Dispensa 9 – Reazioni chimiche",
   "nota": "p. 101–110; slide 4–68 (verificate: limitante, redox, semireazioni, combustioni). Dalle slide: l'eccesso d'aria tipico è 4% per i combustibili gassosi, 10% per i liquidi, 15% per i solidi (pag. 46); l'aria al 21% di O₂ in volume è nell'esercizio 3 di pag. 52. Semireazioni nell'ordine della docente: atomi, elettroni, cariche (H⁺ o OH⁻), masse (H₂O).",
   "unita": [
    {
     "id": "d9-1",
     "nome": "1 · Leggere e bilanciare un'equazione",
     "rif": "p. 101–102 · slide 4–10"
    },
    {
     "id": "d9-2",
     "nome": "2 · Stechiometria, reagente limitante, resa",
     "rif": "p. 102–104 · slide 11–15"
    },
    {
     "id": "d9-3",
     "nome": "3 · Tipi di reazione e reazioni ioniche",
     "rif": "p. 104, 109 · slide 16–17, 53–68"
    },
    {
     "id": "d9-4",
     "nome": "4 · Redox: definizioni, ossidanti e riducenti, metodo diretto",
     "rif": "p. 104–105, 109 · slide 18–22, 28–41"
    },
    {
     "id": "d9-5",
     "nome": "5 · Metodo delle semireazioni",
     "rif": "p. 106 · slide 23–27, esercitazione 3"
    },
    {
     "id": "d9-6",
     "nome": "6 · Combustioni e aria",
     "rif": "p. 106–107, 109 · slide 42–52"
    }
   ]
  }
 ],
 "voci": [
  {
   "id": "b3-RA1",
   "label": "Recupero attivo – domanda 1",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d7-1"
  },
  {
   "id": "b3-RA2",
   "label": "Recupero attivo – domanda 2",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d7-2"
  },
  {
   "id": "b3-RA3",
   "label": "Recupero attivo – domanda 3",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d8-4"
  },
  {
   "id": "b3-RA4",
   "label": "Recupero attivo – domanda 4",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d9-1"
  },
  {
   "id": "b3-RA5",
   "label": "Recupero attivo – domanda 5",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d9-2"
  },
  {
   "id": "b3-RA6",
   "label": "Recupero attivo – domanda 6",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d9-4"
  },
  {
   "id": "b3-RA7",
   "label": "Recupero attivo – domanda 7",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d9-5"
  },
  {
   "id": "b3-RA8",
   "label": "Recupero attivo – domanda 8",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d9-6"
  },
  {
   "id": "b3-RA9",
   "label": "Recupero attivo – domanda 9",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d9-2"
  },
  {
   "id": "b3-RA10",
   "label": "Recupero attivo – domanda 10",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d9-2"
  },
  {
   "id": "b3-RA11",
   "label": "Recupero attivo – domanda 11",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d9-2"
  },
  {
   "id": "b3-RA12",
   "label": "Recupero attivo – domanda 12",
   "pg": "p. 111",
   "typ": "ra",
   "u": "d7-2"
  },
  {
   "id": "b3-Q3.1",
   "label": "Q3.1 · appello 12/01/2024",
   "pg": "p. 113",
   "typ": "q",
   "u": "d8-4"
  },
  {
   "id": "b3-Q3.2",
   "label": "Q3.2 · appelli 28/06 e 31/01/2024",
   "pg": "p. 113",
   "typ": "q",
   "u": "d8-4"
  },
  {
   "id": "b3-Q3.3",
   "label": "Q3.3 · appello 16/11/2024",
   "pg": "p. 113",
   "typ": "q",
   "u": "d8-4"
  },
  {
   "id": "b3-Q3.4",
   "label": "Q3.4 · appello 19/07/2024",
   "pg": "p. 114",
   "typ": "q",
   "u": "d8-4"
  },
  {
   "id": "b3-Q3.5",
   "label": "Q3.5 · appello 16/02/2024",
   "pg": "p. 114",
   "typ": "q",
   "u": "d8-4"
  },
  {
   "id": "b3-Q3.6",
   "label": "Q3.6 · appello 16/02/2024",
   "pg": "p. 114",
   "typ": "q",
   "u": "d7-1"
  },
  {
   "id": "b3-Q3.7",
   "label": "Q3.7 · appello 07/06/2024",
   "pg": "p. 114",
   "typ": "q",
   "u": "d9-4"
  },
  {
   "id": "b3-Q3.8",
   "label": "Q3.8 · appello 16/02/2024",
   "pg": "p. 115",
   "typ": "q",
   "u": "d9-1"
  },
  {
   "id": "b3-Q3.9",
   "label": "Q3.9",
   "pg": "p. 115",
   "typ": "q",
   "u": "d7-2"
  },
  {
   "id": "b3-Q3.10",
   "label": "Q3.10",
   "pg": "p. 115",
   "typ": "q",
   "u": "d7-1"
  },
  {
   "id": "b3-Q3.11",
   "label": "Q3.11",
   "pg": "p. 116",
   "typ": "q",
   "u": "d7-1"
  },
  {
   "id": "b3-Q3.12",
   "label": "Q3.12",
   "pg": "p. 116",
   "typ": "q",
   "u": "d8-4"
  },
  {
   "id": "b3-Q3.13",
   "label": "Q3.13",
   "pg": "p. 116",
   "typ": "q",
   "u": "d8-4"
  },
  {
   "id": "b3-Q3.14",
   "label": "Q3.14",
   "pg": "p. 116",
   "typ": "q",
   "u": "d8-4"
  },
  {
   "id": "b3-Q3.15",
   "label": "Q3.15",
   "pg": "p. 117",
   "typ": "q",
   "u": "d9-1"
  },
  {
   "id": "b3-Q3.16",
   "label": "Q3.16",
   "pg": "p. 117",
   "typ": "q",
   "u": "d9-2"
  },
  {
   "id": "b3-Q3.17",
   "label": "Q3.17",
   "pg": "p. 117",
   "typ": "q",
   "u": "d9-4"
  },
  {
   "id": "b3-Q3.18",
   "label": "Q3.18",
   "pg": "p. 117",
   "typ": "q",
   "u": "d9-4"
  },
  {
   "id": "b3-Q3.19",
   "label": "Q3.19",
   "pg": "p. 118",
   "typ": "q",
   "u": "d9-5"
  },
  {
   "id": "b3-Q3.20",
   "label": "Q3.20",
   "pg": "p. 118",
   "typ": "q",
   "u": "d9-6"
  },
  {
   "id": "b3-Q3.21",
   "label": "Q3.21",
   "pg": "p. 118",
   "typ": "q",
   "u": "d9-3"
  },
  {
   "id": "b3-Q3.22",
   "label": "Q3.22",
   "pg": "p. 119",
   "typ": "q",
   "u": "d9-2"
  },
  {
   "id": "b3-P3.1",
   "label": "P3.1",
   "pg": "p. 119",
   "typ": "p",
   "u": "d9-2"
  },
  {
   "id": "b3-P3.2",
   "label": "P3.2",
   "pg": "p. 120",
   "typ": "p",
   "u": "d9-2"
  },
  {
   "id": "b3-P3.3a",
   "label": "P3.3 a",
   "pg": "p. 120",
   "typ": "p",
   "u": "d9-2"
  },
  {
   "id": "b3-P3.3b",
   "label": "P3.3 b",
   "pg": "p. 120",
   "typ": "p",
   "u": "d9-2"
  },
  {
   "id": "b3-P3.4a",
   "label": "P3.4 a",
   "pg": "p. 121",
   "typ": "p",
   "u": "d9-2"
  },
  {
   "id": "b3-P3.4b",
   "label": "P3.4 b",
   "pg": "p. 121",
   "typ": "p",
   "u": "d9-2"
  },
  {
   "id": "b3-P3.5",
   "label": "P3.5",
   "pg": "p. 121",
   "typ": "p",
   "u": "d9-5"
  },
  {
   "id": "b3-P3.6",
   "label": "P3.6",
   "pg": "p. 122",
   "typ": "p",
   "u": "d9-5"
  },
  {
   "id": "b3-P3.7",
   "label": "P3.7",
   "pg": "p. 122",
   "typ": "p",
   "u": "d9-4"
  },
  {
   "id": "b3-P3.8a",
   "label": "P3.8 a",
   "pg": "p. 123",
   "typ": "p",
   "u": "d9-5"
  },
  {
   "id": "b3-P3.8b",
   "label": "P3.8 b",
   "pg": "p. 123",
   "typ": "p",
   "u": "d9-5"
  },
  {
   "id": "b3-P3.8c",
   "label": "P3.8 c",
   "pg": "p. 123",
   "typ": "p",
   "u": "d9-5"
  },
  {
   "id": "b3-P3.9a",
   "label": "P3.9 a",
   "pg": "p. 123",
   "typ": "p",
   "u": "d9-3"
  },
  {
   "id": "b3-P3.9b",
   "label": "P3.9 b",
   "pg": "p. 123",
   "typ": "p",
   "u": "d9-2"
  },
  {
   "id": "b3-P3.9c",
   "label": "P3.9 c",
   "pg": "p. 123",
   "typ": "p",
   "u": "d9-2"
  },
  {
   "id": "b3-P3.10a",
   "label": "P3.10 a",
   "pg": "p. 124",
   "typ": "p",
   "u": "d9-5"
  },
  {
   "id": "b3-P3.10b",
   "label": "P3.10 b",
   "pg": "p. 124",
   "typ": "p",
   "u": "d9-5"
  },
  {
   "id": "b3-P3.10c",
   "label": "P3.10 c",
   "pg": "p. 124",
   "typ": "p",
   "u": "d9-5"
  },
  {
   "id": "b3-P3.11a",
   "label": "P3.11 a",
   "pg": "p. 124",
   "typ": "p",
   "u": "d9-6"
  },
  {
   "id": "b3-P3.11b",
   "label": "P3.11 b",
   "pg": "p. 124",
   "typ": "p",
   "u": "d9-6"
  },
  {
   "id": "b3-P3.11c",
   "label": "P3.11 c",
   "pg": "p. 124",
   "typ": "p",
   "u": "d9-6"
  },
  {
   "id": "b3-D3.1",
   "label": "D3.1",
   "pg": "p. 125",
   "typ": "d",
   "u": "d7-2"
  },
  {
   "id": "b3-D3.2",
   "label": "D3.2",
   "pg": "p. 125",
   "typ": "d",
   "u": "d9-5"
  },
  {
   "id": "b3-D3.3",
   "label": "D3.3",
   "pg": "p. 125",
   "typ": "d",
   "u": "d9-2"
  },
  {
   "id": "b3-D3.4",
   "label": "D3.4",
   "pg": "p. 126",
   "typ": "d",
   "u": "d9-2"
  },
  {
   "id": "b3-D3.5",
   "label": "D3.5",
   "pg": "p. 126",
   "typ": "d",
   "u": "d9-5"
  },
  {
   "id": "ex-T-12012024B-2",
   "label": "Esame reale · 12/01/2024 B #2",
   "pg": "",
   "typ": "ex",
   "u": "d9-1"
  },
  {
   "id": "ex-T-12012024B-3",
   "label": "Esame reale · 12/01/2024 B #3",
   "pg": "",
   "typ": "ex",
   "u": "d9-4"
  },
  {
   "id": "ex-T-12012024B-6",
   "label": "Esame reale · 12/01/2024 B #6",
   "pg": "",
   "typ": "ex",
   "u": "d8-4"
  },
  {
   "id": "ex-T-12012024C-6",
   "label": "Esame reale · 12/01/2024 C #6",
   "pg": "",
   "typ": "ex",
   "u": "d9-4"
  },
  {
   "id": "ex-T-12012024D-5",
   "label": "Esame reale · 12/01/2024 D #5",
   "pg": "",
   "typ": "ex",
   "u": "d9-4"
  },
  {
   "id": "ex-T-12012024D-6",
   "label": "Esame reale · 12/01/2024 D #6",
   "pg": "",
   "typ": "ex",
   "u": "d8-4"
  },
  {
   "id": "ex-T-13092024-6",
   "label": "Esame reale · 13/09/2024 #6",
   "pg": "",
   "typ": "ex",
   "u": "d8-4"
  },
  {
   "id": "ex-C-07062024-2",
   "label": "Esame reale · compito 07/06/2024 #2",
   "pg": "",
   "typ": "ex",
   "u": "d9-2"
  },
  {
   "id": "ex-C-12012024-2",
   "label": "Esame reale · compito 12/01/2024 #2",
   "pg": "",
   "typ": "ex",
   "u": "d9-2"
  },
  {
   "id": "ex-C-12012024-4",
   "label": "Esame reale · compito 12/01/2024 #4",
   "pg": "",
   "typ": "ex",
   "u": "d9-5"
  },
  {
   "id": "ex-C-30012026-2",
   "label": "Esame reale · compito 30/01/2026 #2",
   "pg": "",
   "typ": "ex",
   "u": "d9-4"
  },
  {
   "id": "ex-C-08022023-1",
   "label": "Esame reale · compito 08/02/2023 #1",
   "pg": "",
   "typ": "ex",
   "u": "d9-6"
  }
 ],
 "quesiti": {
  "b3-Q3.1": {
   "t": "La formula del clorato(V) di calcio è:",
   "o": [
    "a) Ca(ClO)₅",
    "b) Ca₂ClO₅",
    "c) Ca₅(ClO)₂",
    "d) Ca(ClO₃)₂",
    "e) Ca₂(ClO)₅"
   ],
   "a": 3,
   "f": "Clorato(V) = ClO₃⁻ (Cl a +5) e Ca²⁺: due anioni per un catione."
  },
  "b3-Q3.2": {
   "t": "La formula del solfato(IV) di rame(II) è:",
   "o": [
    "a) CuSO₄",
    "b) CuSO₃",
    "c) Cu₂S",
    "d) Cu₂SO₄",
    "e) Cu₂SO₃"
   ],
   "a": 1,
   "f": "Solfato(IV) = SO₃²⁻ (solfito, S a +4) e Cu²⁺: rapporto 1:1."
  },
  "b3-Q3.3": {
   "t": "La formula del nitrato(V) di ammonio è:",
   "o": [
    "a) (NH₄)₅NO₃",
    "b) NH₄NO₃",
    "c) NH₄NO₅",
    "d) NH₃NO₃",
    "e) (NH₄)₃NO₃"
   ],
   "a": 1,
   "f": "Nitrato(V) = NO₃⁻ (N a +5), ammonio NH₄⁺: 1:1."
  },
  "b3-Q3.4": {
   "t": "La formula del nitrato(III) di ammonio è:",
   "o": [
    "a) NH₃NO₃",
    "b) (NH₃)₂NO₃",
    "c) NH₄NO₃",
    "d) (NH₄)₃NO₃",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 4,
   "f": "Nitrato(III) = NO₂⁻ (nitrito): la formula è NH₄NO₂, che non c'è tra le opzioni."
  },
  "b3-Q3.5": {
   "t": "La formula dell'idrogeno solfuro di potassio è:",
   "o": [
    "a) K₂S",
    "b) KHS",
    "c) K₂SO₄",
    "d) KHSO₄",
    "e) KH₂S"
   ],
   "a": 1,
   "f": "Idrogenosolfuro = HS⁻, con K⁺: KHS."
  },
  "b3-Q3.6": {
   "t": "Indicare quale elemento può avere numeri di ossidazione −1, 0, +1:",
   "o": [
    "a) F",
    "b) H",
    "c) Fr",
    "d) Ca",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 1,
   "f": "H: +1 nei composti con non metalli, −1 negli idruri (LiH), 0 in H₂. F ha solo −1 e 0; Fr solo 0 e +1; Ca solo 0 e +2."
  },
  "b3-Q3.7": {
   "t": "In una ossidoriduzione, si definisce ossidante la sostanza che:",
   "o": [
    "a) presenta affinità elettronica più bassa",
    "b) aumenta il suo numero di ossidazione",
    "c) cede elettroni",
    "d) aumenta di quantità",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 4,
   "f": "L'ossidante acquista elettroni e si riduce (il suo n.o. diminuisce): nessuna delle opzioni a)–d) lo dice."
  },
  "b3-Q3.8": {
   "t": "Il rapporto (a T e P costanti) tra volume gassoso finale e volume gassoso iniziale per la reazione C(s) + O₂(g) → CO₂(g) è:",
   "o": [
    "a) 0,5",
    "b) 2/3",
    "c) 1",
    "d) 2",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 2,
   "f": "Contano solo i gas: 1 mol di O₂ dà 1 mol di CO₂; C è solido. A T e P costanti V ∝ n, quindi 1."
  },
  "b3-Q3.9": {
   "t": "Il numero di ossidazione dello zolfo in Na₂S₂O₃ è:",
   "o": [
    "a) −2",
    "b) 0",
    "c) +2",
    "d) +4",
    "e) +6"
   ],
   "a": 2,
   "f": "2·(+1) + 2x + 3·(−2) = 0 → x = +2. È un n.o. medio: nel tiosolfato i due S non sono equivalenti."
  },
  "b3-Q3.10": {
   "t": "In quale dei seguenti composti il manganese ha numero di ossidazione +7?",
   "o": [
    "a) MnO₂",
    "b) K₂MnO₄",
    "c) KMnO₄",
    "d) MnSO₄",
    "e) Mn₂O₃"
   ],
   "a": 2,
   "f": "MnO₂ +4, K₂MnO₄ +6, KMnO₄ +7, MnSO₄ +2, Mn₂O₃ +3."
  },
  "b3-Q3.11": {
   "t": "Il numero di ossidazione dell'ossigeno nel perossido di idrogeno H₂O₂ è:",
   "o": [
    "a) −2",
    "b) −1",
    "c) 0",
    "d) +1",
    "e) +2"
   ],
   "a": 1,
   "f": "H vale +1 (regola prioritaria), quindi 2·(+1) + 2x = 0 → x = −1."
  },
  "b3-Q3.12": {
   "t": "Il nome corretto di Fe₂(SO₄)₃ è:",
   "o": [
    "a) solfato(IV) di ferro(II)",
    "b) solfato(VI) di ferro(III)",
    "c) solfuro di ferro(III)",
    "d) solfato(VI) di diferro",
    "e) solfito di ferro(III)"
   ],
   "a": 1,
   "f": "SO₄²⁻ = solfato(VI); 3·(−2) = −6 su 2 Fe → Fe³⁺."
  },
  "b3-Q3.13": {
   "t": "La formula del clorato(I) di sodio è:",
   "o": [
    "a) NaClO",
    "b) NaClO₂",
    "c) NaClO₃",
    "d) NaClO₄",
    "e) NaCl"
   ],
   "a": 0,
   "f": "Clorato(I) = ClO⁻ (ipoclorito, Cl a +1): NaClO."
  },
  "b3-Q3.14": {
   "t": "La formula dell'idrogenocarbonato di calcio è:",
   "o": [
    "a) CaCO₃",
    "b) CaHCO₃",
    "c) Ca(HCO₃)₂",
    "d) Ca₂(HCO₃)",
    "e) Ca(CO₃)₂"
   ],
   "a": 2,
   "f": "HCO₃⁻ ha carica −1, Ca²⁺ ne vuole due: Ca(HCO₃)₂."
  },
  "b3-Q3.15": {
   "t": "Bilanciando Al + HCl → AlCl₃ + H₂ con i più piccoli coefficienti interi, la somma di tutti i coefficienti è:",
   "o": [
    "a) 8",
    "b) 11",
    "c) 12",
    "d) 13",
    "e) 14"
   ],
   "a": 3,
   "f": "2 Al + 6 HCl → 2 AlCl₃ + 3 H₂: 2 + 6 + 2 + 3 = 13."
  },
  "b3-Q3.16": {
   "t": "Si fanno reagire 3,0 mol di N₂ con 6,0 mol di H₂ secondo N₂ + 3 H₂ → 2 NH₃. Le moli massime di NH₃ ottenibili sono:",
   "o": [
    "a) 2,0",
    "b) 4,0",
    "c) 6,0",
    "d) 9,0",
    "e) 12"
   ],
   "a": 1,
   "f": "N₂: 3,0/1 = 3,0; H₂: 6,0/3 = 2,0 → H₂ limitante; NH₃ = 6,0 × 2/3 = 4,0 mol."
  },
  "b3-Q3.17": {
   "t": "Per la reazione Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag si può dire che:",
   "o": [
    "a) Cu è l'ossidante e Ag⁺ il riducente",
    "b) Ag⁺ è l'ossidante e si riduce",
    "c) Cu²⁺ è l'ossidante",
    "d) Ag è il riducente e si ossida",
    "e) non è una reazione redox"
   ],
   "a": 1,
   "f": "Ag⁺ passa da +1 a 0: si riduce ed è l'ossidante; Cu passa da 0 a +2: si ossida ed è il riducente."
  },
  "b3-Q3.18": {
   "t": "Nella reazione 3 Cl₂ + 6 OH⁻ → 5 Cl⁻ + ClO₃⁻ + 3 H₂O il cloro:",
   "o": [
    "a) si comporta solo da ossidante",
    "b) si comporta solo da riducente",
    "c) si comporta sia da ossidante sia da riducente",
    "d) non cambia numero di ossidazione",
    "e) agisce da catalizzatore"
   ],
   "a": 2,
   "f": "Dismutazione: Cl da 0 a −1 (si riduce) e da 0 a +5 (si ossida)."
  },
  "b3-Q3.19": {
   "t": "Nella semireazione, in ambiente acido, MnO₄⁻ → Mn²⁺ gli elettroni scambiati per ione MnO₄⁻ sono:",
   "o": [
    "a) 1 ceduto",
    "b) 5 acquistati",
    "c) 5 ceduti",
    "d) 7 acquistati",
    "e) 3 acquistati"
   ],
   "a": 1,
   "f": "Mn da +7 a +2: acquista 5 e⁻. MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O."
  },
  "b3-Q3.20": {
   "t": "Per bruciare completamente una mole di propano, C₃H₈, a CO₂ e H₂O servono:",
   "o": [
    "a) 3 mol di O₂",
    "b) 4 mol di O₂",
    "c) 5 mol di O₂",
    "d) 7 mol di O₂",
    "e) 10 mol di O₂"
   ],
   "a": 2,
   "f": "x + y/4 = 3 + 8/4 = 5: C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O."
  },
  "b3-Q3.21": {
   "t": "Mescolando soluzioni acquose di BaCl₂ e di Na₂SO₄ si forma un precipitato bianco. L'equazione ionica netta è:",
   "o": [
    "a) Ba²⁺ + SO₄²⁻ → BaSO₄(s)",
    "b) BaCl₂ + Na₂SO₄ → BaSO₄(s) + 2 NaCl",
    "c) Na⁺ + Cl⁻ → NaCl(s)",
    "d) Ba²⁺ + 2 Cl⁻ → BaCl₂(s)",
    "e) 2 Na⁺ + SO₄²⁻ → Na₂SO₄(s)"
   ],
   "a": 0,
   "f": "Na⁺ e Cl⁻ sono spettatori; b) è l'equazione molecolare, non la ionica netta."
  },
  "b3-Q3.22": {
   "t": "Per riscaldamento, 10,0 g di CaCO₃ si decompongono secondo CaCO₃ → CaO + CO₂ e si ottengono 3,9 g di CaO. La resa percentuale è circa:",
   "o": [
    "a) 39%",
    "b) 56%",
    "c) 70%",
    "d) 85%",
    "e) 100%"
   ],
   "a": 2,
   "f": "CaO teorico = 10,0/100,09 × 56,08 = 5,60 g; 3,9/5,60 = 70%."
  },
  "ex-T-12012024B-2": {
   "t": "La reazione di formazione di NaCl è:",
   "o": [
    "a) NaOH + HCl → NaCl + H₂O",
    "b) Na + ½ Cl₂ → NaCl",
    "c) Na⁺ + Cl⁻ → NaCl",
    "d) Na + HCl → NaCl + ½ H₂",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 1,
   "f": "Reazione di formazione: una mole di composto dagli elementi nella loro forma stabile (Na solido, Cl₂ gas). Ritorna nella termochimica (blocco 5)."
  },
  "ex-T-12012024B-3": {
   "t": "Per ottenere H₂ si può far reagire HCl con:",
   "o": [
    "a) Ag",
    "b) Cu",
    "c) Mg",
    "d) Hg",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 2,
   "f": "Mg + 2 HCl → MgCl₂ + H₂: il magnesio è un buon riducente; Ag, Cu e Hg non riducono H⁺ (potenziali standard positivi, blocco 6)."
  },
  "ex-T-12012024B-6": {
   "t": "La formula del solfato(IV) di calcio è:",
   "o": [
    "a) CaSO₃",
    "b) Ca₂SO₃",
    "c) Ca(SO₃)₂",
    "d) CaS₂",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 0,
   "f": "Solfato(IV) = SO₃²⁻ e Ca²⁺: 1:1."
  },
  "ex-T-12012024C-6": {
   "t": "Una specie chimica è detta riducente se:",
   "o": [
    "a) ossida un'altra specie",
    "b) acquista elettroni",
    "c) acquista ioni",
    "d) cede elettroni",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 3,
   "f": "Il riducente cede elettroni (si ossida) e così riduce l'altra specie."
  },
  "ex-T-12012024D-5": {
   "t": "In una ossidoriduzione, si definisce riducente la sostanza che:",
   "o": [
    "a) presenta la più elevata affinità elettronica",
    "b) diminuisce il suo numero di ossidazione",
    "c) acquista elettroni",
    "d) diminuisce di quantità",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 4,
   "f": "Il riducente cede elettroni e AUMENTA il suo n.o.: nessuna delle a)–d). La d) vale per ogni reagente, non definisce il riducente."
  },
  "ex-T-12012024D-6": {
   "t": "La formula del solfuro di sodio è:",
   "o": [
    "a) NaS",
    "b) NaS₂",
    "c) Na₂S",
    "d) Na₂SO₄",
    "e) NaSO₄"
   ],
   "a": 2,
   "f": "Solfuro S²⁻ e Na⁺: Na₂S."
  },
  "ex-T-13092024-6": {
   "t": "La formula del solfato(IV) di rame (II) è:",
   "o": [
    "a) CuSO₄",
    "b) CuSO₃",
    "c) Cu₂S",
    "d) Cu₂SO₄",
    "e) CuS₂"
   ],
   "a": 1,
   "f": "Variante di Q3.2 (cambia l'opzione e). Solfato(IV) = SO₃²⁻, Cu²⁺: CuSO₃."
  }
 },
 "testi": {
  "b3-RA1": {
   "t": "Elenca le regole per assegnare i numeri di ossidazione, nell'ordine di priorità, e indica un'eccezione per l'idrogeno e una per l'ossigeno."
  },
  "b3-RA2": {
   "t": "Qual è la differenza tra numero di ossidazione e carica formale?"
  },
  "b3-RA3": {
   "t": "Spiega a parole come passi da \"solfato di ferro(III)\" alla formula, e in che cosa differiscono nitrato e nitrito."
  },
  "b3-RA4": {
   "t": "Che cosa rappresenta un coefficiente stechiometrico? Perché non è un rapporto tra masse?"
  },
  "b3-RA5": {
   "t": "Descrivi i passaggi per trovare il reagente limitante e la quantità di reagente in eccesso che rimane."
  },
  "b3-RA6": {
   "t": "In una reazione redox, come riconosci ossidante e riducente dai numeri di ossidazione e dal trasferimento di elettroni?"
  },
  "b3-RA7": {
   "t": "Elenca i passi principali per bilanciare una redox con le semireazioni."
  },
  "b3-RA8": {
   "t": "Come calcoli l'ossigeno necessario per bruciare completamente un idrocarburo? E come passi all'aria necessaria?"
  },
  "b3-RA9": {
   "t": "Perché non vale sempre che \"il reagente limitante si consuma del tutto\"? Distingui reazione trattata come completa ed equilibrio."
  },
  "b3-RA10": {
   "t": "Correggi l'errore: \"Dall'equazione 2 H₂ + O₂ → 2 H₂O segue che 2 g di H₂ reagiscono con 1 g di O₂.\" Individua l'errore e spiega come si ragiona correttamente."
  },
  "b3-RA11": {
   "t": "Dal blocco 1: per un composto ionico e per una molecola, che cosa significa \"formula\" e come calcoli la massa molare e le moli di una massa data?"
  },
  "b3-RA12": {
   "t": "Dal blocco 2: come usi la struttura di Lewis per capire perché in un composto un atomo ha un certo numero di ossidazione?"
  },
  "b3-P3.1": {
   "t": "Problema 3.1 – Idrazina da ammoniaca [appello 16/11/2024]. Data la reazione (da bilanciare): NH₃ + NaClO → N₂H₄ + NaCl + H₂O, calcolare i grammi di NaCl che si ottengono facendo reagire 9 g di NH₃ con 15 g di NaClO."
  },
  "b3-P3.2": {
   "t": "Problema 3.2 – Limitante in una reazione da bilanciare [Esercitazione 2]. Data la reazione (da bilanciare) KIO₄ + KI + HCl → KCl + I₂ + H₂O, calcolare quanti grammi di I₂ si ottengono da 23,0 g di KIO₄, 125 g di KI e 28,0 g di HCl."
  },
  "b3-P3.3a": {
   "t": "Problema 3.3 – Alluminio e cloro [Esercitazione 2]. Si fanno reagire 2,80 g di Al con 4,25 g di Cl₂ secondo la reazione 2 Al + 3 Cl₂ → 2 AlCl₃. a) Individuare il reagente limitante. b) Calcolare la massa di AlCl₃ ottenibile e la massa di reagente in eccesso che rimane. → Ora rispondi al punto a)."
  },
  "b3-P3.3b": {
   "t": "Problema 3.3 – Alluminio e cloro [Esercitazione 2]. Si fanno reagire 2,80 g di Al con 4,25 g di Cl₂ secondo la reazione 2 Al + 3 Cl₂ → 2 AlCl₃. a) Individuare il reagente limitante. b) Calcolare la massa di AlCl₃ ottenibile e la massa di reagente in eccesso che rimane. → Ora rispondi al punto b)."
  },
  "b3-P3.4a": {
   "t": "Problema 3.4 – Rame e nitrato d'argento [Esercitazione 2]. Calcolare la massa di reagente in eccesso se si fanno reagire 19,0 g di Cu e 125 g di AgNO₃ secondo la reazione (da bilanciare) Cu + AgNO₃ → Cu(NO₃)₂ + Ag. Calcolare inoltre la massa di Ag che si ottiene. → Ora rispondi alla prima domanda (reagente in eccesso)."
  },
  "b3-P3.4b": {
   "t": "Problema 3.4 – Rame e nitrato d'argento [Esercitazione 2]. Calcolare la massa di reagente in eccesso se si fanno reagire 19,0 g di Cu e 125 g di AgNO₃ secondo la reazione (da bilanciare) Cu + AgNO₃ → Cu(NO₃)₂ + Ag. Calcolare inoltre la massa di Ag che si ottiene. → Ora rispondi alla seconda domanda (massa di Ag)."
  },
  "b3-P3.5": {
   "t": "Problema 3.5 – Acido ossalico e cromato [Esercitazione 3, da test d'esame]. L'acido ossalico, H₂C₂O₄, reagisce con lo ione cromato secondo la reazione (da bilanciare) H₂C₂O₄ + CrO₄²⁻ → CO₂ + Cr³⁺. Sapendo che 10 mL di una soluzione di acido ossalico richiedono 40 mL di una soluzione 0,025 M di ione cromato per reagire completamente, calcolare la concentrazione della soluzione di acido ossalico."
  },
  "b3-P3.6": {
   "t": "Problema 3.6 – Permanganato e acqua ossigenata [Esercitazione 3, da test d'esame]. Il permanganato di potassio KMnO₄ in ambiente acido reagisce con il perossido di idrogeno H₂O₂ secondo la reazione redox, da bilanciare in ambiente acido, MnO₄⁻ + H₂O₂ → Mn²⁺ + O₂. Calcolare quanti grammi di KMnO₄ sono necessari per reagire completamente con 10,0 g di H₂O₂."
  },
  "b3-P3.7": {
   "t": "Problema 3.7 – Iodio da KI e acido solforico [Esercitazione 3, da test d'esame; anche compito 08/02/2023]. Calcolare la quantità in grammi di iodio che si ottiene dalla reazione (da bilanciare) H₂SO₄ + KI → K₂SO₄ + K₂S + I₂ + H₂O ponendo 120 g di KI in 250 mL di una soluzione acquosa 0,34 M di H₂SO₄."
  },
  "b3-P3.8a": {
   "t": "Problema 3.8 – Tre bilanciamenti redox [Costruito]. Bilanciare con il metodo delle semireazioni, indicando in ciascun caso ossidante, riducente e il numero di elettroni scambiati: a) in ambiente acido: Cr₂O₇²⁻ + Fe²⁺ → Cr³⁺ + Fe³⁺; b) in ambiente basico: MnO₄⁻ + I⁻ → MnO₂ + I₂; c) in ambiente basico (dismutazione): Br₂ → BrO₃⁻ + Br⁻. → Ora rispondi al punto a)."
  },
  "b3-P3.8b": {
   "t": "Problema 3.8 – Tre bilanciamenti redox [Costruito]. Bilanciare con il metodo delle semireazioni, indicando in ciascun caso ossidante, riducente e il numero di elettroni scambiati: a) in ambiente acido: Cr₂O₇²⁻ + Fe²⁺ → Cr³⁺ + Fe³⁺; b) in ambiente basico: MnO₄⁻ + I⁻ → MnO₂ + I₂; c) in ambiente basico (dismutazione): Br₂ → BrO₃⁻ + Br⁻. → Ora rispondi al punto b)."
  },
  "b3-P3.8c": {
   "t": "Problema 3.8 – Tre bilanciamenti redox [Costruito]. Bilanciare con il metodo delle semireazioni, indicando in ciascun caso ossidante, riducente e il numero di elettroni scambiati: a) in ambiente acido: Cr₂O₇²⁻ + Fe²⁺ → Cr³⁺ + Fe³⁺; b) in ambiente basico: MnO₄⁻ + I⁻ → MnO₂ + I₂; c) in ambiente basico (dismutazione): Br₂ → BrO₃⁻ + Br⁻. → Ora rispondi al punto c)."
  },
  "b3-P3.9a": {
   "t": "Problema 3.9 – Precipitazione di solfato di bario [Costruito]. Si mescolano 50,0 mL di una soluzione 0,200 M di BaCl₂ con 30,0 mL di una soluzione 0,300 M di Na₂SO₄. Si assuma che il precipitato sia l'unico prodotto di reazione e che i volumi siano additivi. a) Scrivere l'equazione molecolare e l'equazione ionica netta. b) Individuare il reagente limitante e calcolare la massa di BaSO₄ che precipita. c) Calcolare le concentrazioni molari degli ioni rimasti in soluzione, trascurando la parziale solubilità del precipitato. → Ora rispondi al punto a)."
  },
  "b3-P3.9b": {
   "t": "Problema 3.9 – Precipitazione di solfato di bario [Costruito]. Si mescolano 50,0 mL di una soluzione 0,200 M di BaCl₂ con 30,0 mL di una soluzione 0,300 M di Na₂SO₄. Si assuma che il precipitato sia l'unico prodotto di reazione e che i volumi siano additivi. a) Scrivere l'equazione molecolare e l'equazione ionica netta. b) Individuare il reagente limitante e calcolare la massa di BaSO₄ che precipita. c) Calcolare le concentrazioni molari degli ioni rimasti in soluzione, trascurando la parziale solubilità del precipitato. → Ora rispondi al punto b)."
  },
  "b3-P3.9c": {
   "t": "Problema 3.9 – Precipitazione di solfato di bario [Costruito]. Si mescolano 50,0 mL di una soluzione 0,200 M di BaCl₂ con 30,0 mL di una soluzione 0,300 M di Na₂SO₄. Si assuma che il precipitato sia l'unico prodotto di reazione e che i volumi siano additivi. a) Scrivere l'equazione molecolare e l'equazione ionica netta. b) Individuare il reagente limitante e calcolare la massa di BaSO₄ che precipita. c) Calcolare le concentrazioni molari degli ioni rimasti in soluzione, trascurando la parziale solubilità del precipitato. → Ora rispondi al punto c)."
  },
  "b3-P3.10a": {
   "t": "Problema 3.10 – Titolazione redox di ferro(II) [Costruito]. 25,0 mL di una soluzione di solfato di ferro(II) vengono titolati in ambiente acido con una soluzione 0,0200 M di KMnO₄; il punto finale si raggiunge dopo l'aggiunta di 18,4 mL. a) Scrivere la reazione ionica bilanciata fra MnO₄⁻ e Fe²⁺. b) Calcolare la molarità della soluzione di Fe²⁺. c) Calcolare la massa di FeSO₄ presente nei 25,0 mL di soluzione. → Ora rispondi al punto a)."
  },
  "b3-P3.10b": {
   "t": "Problema 3.10 – Titolazione redox di ferro(II) [Costruito]. 25,0 mL di una soluzione di solfato di ferro(II) vengono titolati in ambiente acido con una soluzione 0,0200 M di KMnO₄; il punto finale si raggiunge dopo l'aggiunta di 18,4 mL. a) Scrivere la reazione ionica bilanciata fra MnO₄⁻ e Fe²⁺. b) Calcolare la molarità della soluzione di Fe²⁺. c) Calcolare la massa di FeSO₄ presente nei 25,0 mL di soluzione. → Ora rispondi al punto b)."
  },
  "b3-P3.10c": {
   "t": "Problema 3.10 – Titolazione redox di ferro(II) [Costruito]. 25,0 mL di una soluzione di solfato di ferro(II) vengono titolati in ambiente acido con una soluzione 0,0200 M di KMnO₄; il punto finale si raggiunge dopo l'aggiunta di 18,4 mL. a) Scrivere la reazione ionica bilanciata fra MnO₄⁻ e Fe²⁺. b) Calcolare la molarità della soluzione di Fe²⁺. c) Calcolare la massa di FeSO₄ presente nei 25,0 mL di soluzione. → Ora rispondi al punto c)."
  },
  "b3-P3.11a": {
   "t": "Problema 3.11 – Combustione dell'ottano [Costruito]. La benzina è schematizzata con l'ottano, C₈H₁₈. Si bruciano completamente 100 g di ottano con aria (si assuma che l'aria contenga il 23,2% in massa di O₂). a) Bilanciare la reazione di combustione completa. b) Calcolare la massa di O₂ necessaria, la massa di aria corrispondente e le masse di CO₂ e H₂O prodotte. c) Verificare la conservazione della massa nella reazione, escludendo l'azoto dell'aria. → Ora rispondi al punto a)."
  },
  "b3-P3.11b": {
   "t": "Problema 3.11 – Combustione dell'ottano [Costruito]. La benzina è schematizzata con l'ottano, C₈H₁₈. Si bruciano completamente 100 g di ottano con aria (si assuma che l'aria contenga il 23,2% in massa di O₂). a) Bilanciare la reazione di combustione completa. b) Calcolare la massa di O₂ necessaria, la massa di aria corrispondente e le masse di CO₂ e H₂O prodotte. c) Verificare la conservazione della massa nella reazione, escludendo l'azoto dell'aria. → Ora rispondi al punto b)."
  },
  "b3-P3.11c": {
   "t": "Problema 3.11 – Combustione dell'ottano [Costruito]. La benzina è schematizzata con l'ottano, C₈H₁₈. Si bruciano completamente 100 g di ottano con aria (si assuma che l'aria contenga il 23,2% in massa di O₂). a) Bilanciare la reazione di combustione completa. b) Calcolare la massa di O₂ necessaria, la massa di aria corrispondente e le masse di CO₂ e H₂O prodotte. c) Verificare la conservazione della massa nella reazione, escludendo l'azoto dell'aria. → Ora rispondi al punto c)."
  },
  "b3-D3.1": {
   "t": "Perché il numero di ossidazione non coincide in generale con la carica reale di un atomo? Fai un esempio in cui coincidono e uno in cui non coincidono."
  },
  "b3-D3.2": {
   "t": "Spiega perché nel bilanciamento di una reazione redox non basta pareggiare gli atomi: che cosa si conserva oltre alla massa, e come lo si garantisce con il metodo delle semireazioni?"
  },
  "b3-D3.3": {
   "t": "Che cosa significa reagente limitante? Spiega perché non è necessariamente quello presente in quantità minore in grammi, e come lo individui con le moli divise per i coefficienti stechiometrici."
  },
  "b3-D3.4": {
   "t": "Descrivi la differenza fra resa teorica, resa reale e resa percentuale e indica almeno due ragioni per cui la resa reale può essere inferiore alla teorica."
  },
  "b3-D3.5": {
   "t": "Come cambia il bilanciamento di una semireazione fra ambiente acido e basico? Usa come esempio la semireazione di MnO₄⁻."
  },
  "ex-C-07062024-2": {
   "t": "Data la seguente reazione (da bilanciare): Mg(s) + Fe₂O₃(s) → MgO(s) + Fe(s), calcolare la quantità in grammi di ferro ottenibile facendo reagire 1600 g di Fe₂O₃ con 750 g di Mg. Calcolare inoltre il calore sviluppato da tale reazione sapendo che: ΔH°f(Fe₂O₃) = −824 kJ/mol, ΔH°f(MgO) = −601,2 kJ/mol. (5 punti; il calore è termochimica, blocco 5) (Soluzione calcolata: strumento «Problemi del compito», nella vista Visuale.)"
  },
  "ex-C-12012024-2": {
   "t": "Data la seguente reazione (da bilanciare): Mg(s) + Fe₂O₃(s) → MgO(s) + Fe(s), calcolare la quantità in grammi di ferro ottenibile facendo reagire 1800 g di Fe₂O₃ con 700 g di Mg. Calcolare inoltre il calore sviluppato da tale reazione sapendo che: ΔH°f(Fe₂O₃) = −824 kJ/mol, ΔH°f(MgO) = −601,2 kJ/mol. (5 punti; il calore è termochimica, blocco 5) (Soluzione calcolata: strumento «Problemi del compito», nella vista Visuale.)"
  },
  "ex-C-12012024-4": {
   "t": "Una quantità pari a 4,92 g di solfato(VI) di ammonio impuro per la presenza di sostanze inerti viene trattata con una soluzione acida di K₂Cr₂O₇. Si ottengono, fra i prodotti, 0,45 litri di azoto misurati a 18 °C e 720 torr. Calcolare il grado di purezza del solfato di ammonio, esprimendolo come percentuale in peso. (5 punti; serve anche PV = nRT, blocco 4) (Soluzione calcolata: strumento «Problemi del compito», nella vista Visuale.)"
  },
  "ex-C-30012026-2": {
   "t": "Un manufatto di stagno viene immerso in una soluzione di acido nitrico e si misura il gas svolto dalla reazione (da bilanciare): Sn(s) + HNO₃(aq) + H₂O(l) → H₂SnO₃(s) + NO(g). Sapendo che utilizzando 5 litri di tale soluzione di acido nitrico si sviluppano 25 litri di gas, misurati in condizioni standard, calcolare la molarità della soluzione di acido nitrico. (5 punti. Nota: nella foto HNO₃ è cerchiato a penna, non fa parte del testo; «condizioni standard» è ambiguo: la soluzione dà il risultato a 0 °C e a 25 °C) (Soluzione calcolata: strumento «Problemi del compito», nella vista Visuale.)"
  },
  "ex-C-08022023-1": {
   "t": "Una miscela gassosa di CH₄ e C₂H₆ viene sottoposta a completa combustione mediante aggiunta di ossigeno. Dopo la combustione si osserva che la pressione di CO₂ è 0,645 volte quella dell'acqua. Calcolare la composizione in frazioni molari della miscela iniziale dei due idrocarburi. (5 punti) (Soluzione calcolata: strumento «Problemi del compito», nella vista Visuale.)"
  }
 }
});
