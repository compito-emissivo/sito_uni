/* Dati del Blocco 6 di Chimica, dagli appunti LaTeX p. 222–280 (estratti il 18/12/2026).
 * Quesiti: risposte calcolate o ragionate e verificate in tests/dati_b6_test.js (con il motore di core.js dove c'è un numero).
 * Esami reali (ex-...): voci del blocco 6 in esami_estratti.json non già presenti come Q6.x o P6.x.
 * I compiti 2024 coincidono con i problemi P6.x degli appunti; i compiti 30/01/2026 e 08/02/2023 sono voci ex-C-... */
SITO.blocco({
 "materia": "chimica",
 "id": "b6",
 "n": 6,
 "titolo": "Blocco 6 – Equilibrio chimico, equilibri ionici, solubilità, elettrochimica",
 "atlante": [
  "AtlasB6",
  "SvoltiB6"
 ],
 "nota": "Pagine = numerazione degli appunti LaTeX (p. 222–280), verificati dagli appunti stessi sulle slide 17–20 (anomalie delle slide a p. 223). Convenzione del corso: una «K» di reazione in fase gas usa le pressioni in atm. Tutti i problemi (anche i compiti d'esame) hanno lo svolgimento calcolato dal codice in Visuale › Esercizi svolti; i laboratori interattivi sono in Visuale.",
 "dispense": [
  {
   "id": "d17",
   "nome": "Dispensa 17 – Equilibrio chimico",
   "nota": "p. 224–230 · slide 17. Equazioni di p. 12 e 30–35 della slide ricostruite negli appunti (non verificate visivamente)",
   "unita": [
    {
     "id": "d17-1",
     "nome": "1 · Equilibrio dinamico e costante K (Kc, Kp, eterogenei)",
     "rif": "p. 225 · slide 3–18"
    },
    {
     "id": "d17-2",
     "nome": "2 · Quoziente Q e calcolo delle concentrazioni",
     "rif": "p. 225–228 · slide 19–20"
    },
    {
     "id": "d17-3",
     "nome": "3 · Le Châtelier: concentrazione, pressione, temperatura, catalizzatore",
     "rif": "p. 228–229 · slide 21–29"
    },
    {
     "id": "d17-4",
     "nome": "4 · ΔG° = −RT ln K, attività e van 't Hoff",
     "rif": "p. 229–230 · slide 30–38"
    }
   ]
  },
  {
   "id": "d18",
   "nome": "Dispensa 18 – Equilibri ionici",
   "nota": "p. 230–236 · slide 18. Valori della slide per HCl 10⁻⁷ e 10⁻⁸ M corretti negli appunti (p. 223)",
   "unita": [
    {
     "id": "d18-1",
     "nome": "1 · Kw, pH e definizioni di acido e base",
     "rif": "p. 230–231 · slide 2–11"
    },
    {
     "id": "d18-2",
     "nome": "2 · Acidi e basi forti (anche molto diluiti)",
     "rif": "p. 232–233 · slide 12–18"
    },
    {
     "id": "d18-3",
     "nome": "3 · Acidi e basi deboli: le due ipotesi e la verifica /50",
     "rif": "p. 233–235 · slide 19–28"
    },
    {
     "id": "d18-4",
     "nome": "4 · Idrolisi dei sali",
     "rif": "p. 235–236 · slide 28–32"
    }
   ]
  },
  {
   "id": "d19",
   "nome": "Dispensa 19 – Prodotto di solubilità",
   "nota": "p. 236–244 · slide 19",
   "unita": [
    {
     "id": "d19-1",
     "nome": "1 · Kps e solubilità molare",
     "rif": "p. 236–238 · slide 3–8"
    },
    {
     "id": "d19-2",
     "nome": "2 · Q contro Kps: precipita o no?",
     "rif": "p. 239–240 · slide 9–14"
    },
    {
     "id": "d19-3",
     "nome": "3 · Effetto dello ione comune",
     "rif": "p. 240–241 · slide 11–12"
    },
    {
     "id": "d19-4",
     "nome": "4 · Precipitazione selettiva, eccesso di reagente, temperatura",
     "rif": "p. 241–244 · slide 15–19"
    }
   ]
  },
  {
   "id": "d20",
   "nome": "Dispensa 20 – Elettrochimica",
   "nota": "p. 244–251 · slide 20. Alcuni potenziali cambiano tra tabella ed esercizi (Ni²⁺/Ni −0,28 / −0,25 V; Fe³⁺/Fe²⁺ 0,77 / 0,80 V): appunti p. 223",
   "unita": [
    {
     "id": "d20-1",
     "nome": "1 · Pila di Daniell, anodo e catodo, ponte salino, notazione",
     "rif": "p. 244–245 · slide 2–15"
    },
    {
     "id": "d20-2",
     "nome": "2 · Potenziali standard, serie elettrochimica, E°cella",
     "rif": "p. 245–247 · slide 16–30"
    },
    {
     "id": "d20-3",
     "nome": "3 · fem ed energia libera: ΔG = −nFE",
     "rif": "p. 247 · slide 31–34"
    },
    {
     "id": "d20-4",
     "nome": "4 · Equazione di Nernst e K da E°",
     "rif": "p. 248–250 · slide 35–38"
    },
    {
     "id": "d20-5",
     "nome": "5 · Carica e tempo di funzionamento (Faraday)",
     "rif": "p. 255 · integrazione degli appunti: non nelle slide lette, ma serve nei compiti"
    }
   ]
  }
 ],
 "voci": [
  {
   "id": "b6-RA1",
   "label": "Recupero attivo – domanda 1",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d17-1"
  },
  {
   "id": "b6-RA2",
   "label": "Recupero attivo – domanda 2",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d17-2"
  },
  {
   "id": "b6-RA3",
   "label": "Recupero attivo – domanda 3",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d17-2"
  },
  {
   "id": "b6-RA4",
   "label": "Recupero attivo – domanda 4",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d17-3"
  },
  {
   "id": "b6-RA5",
   "label": "Recupero attivo – domanda 5",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d17-4"
  },
  {
   "id": "b6-RA6",
   "label": "Recupero attivo – domanda 6",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d18-2"
  },
  {
   "id": "b6-RA7",
   "label": "Recupero attivo – domanda 7",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d18-3"
  },
  {
   "id": "b6-RA8",
   "label": "Recupero attivo – domanda 8",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d18-4"
  },
  {
   "id": "b6-RA9",
   "label": "Recupero attivo – domanda 9",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d18-4"
  },
  {
   "id": "b6-RA10",
   "label": "Recupero attivo – domanda 10",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d19-1"
  },
  {
   "id": "b6-RA11",
   "label": "Recupero attivo – domanda 11",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d19-2"
  },
  {
   "id": "b6-RA12",
   "label": "Recupero attivo – domanda 12",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d20-1"
  },
  {
   "id": "b6-RA13",
   "label": "Recupero attivo – domanda 13",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d20-1"
  },
  {
   "id": "b6-RA14",
   "label": "Recupero attivo – domanda 14",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d20-2"
  },
  {
   "id": "b6-RA15",
   "label": "Recupero attivo – domanda 15",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d20-3"
  },
  {
   "id": "b6-RA16",
   "label": "Recupero attivo – domanda 16",
   "pg": "p. 252 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d20-4"
  },
  {
   "id": "b6-RA17",
   "label": "Recupero attivo – domanda 17",
   "pg": "p. 253 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d19-1"
  },
  {
   "id": "b6-RA18",
   "label": "Recupero attivo – domanda 18",
   "pg": "p. 253 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d20-2"
  },
  {
   "id": "b6-RA19",
   "label": "Recupero attivo – domanda 19",
   "pg": "p. 253 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d17-4"
  },
  {
   "id": "b6-RA20",
   "label": "Recupero attivo – domanda 20",
   "pg": "p. 253 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d17-2"
  },
  {
   "id": "b6-RA21",
   "label": "Recupero attivo – domanda 21",
   "pg": "p. 253 (numero = ordine sulle pagine)",
   "typ": "ra",
   "u": "d20-3"
  },
  {
   "id": "b6-Q6.1",
   "label": "Q6.1",
   "pg": "p. 255 · tratto da appelli 12/01 e 19/07/2024",
   "typ": "q",
   "u": "d17-1"
  },
  {
   "id": "b6-Q6.2",
   "label": "Q6.2",
   "pg": "p. 255 · tratto da appello 13/09/2024",
   "typ": "q",
   "u": "d17-1"
  },
  {
   "id": "b6-Q6.3",
   "label": "Q6.3",
   "pg": "p. 256 · tratto da appello 12/01/2024",
   "typ": "q",
   "u": "d18-2"
  },
  {
   "id": "b6-Q6.4",
   "label": "Q6.4",
   "pg": "p. 256 · tratto da appelli 13/09, 28/06 e 31/01/2024",
   "typ": "q",
   "u": "d17-3"
  },
  {
   "id": "b6-Q6.5",
   "label": "Q6.5",
   "pg": "p. 256 · tratto da appelli 13/09, 28/06 e 31/01/2024",
   "typ": "q",
   "u": "d18-1"
  },
  {
   "id": "b6-Q6.6",
   "label": "Q6.6",
   "pg": "p. 257 · tratto da appello 16/11/2024",
   "typ": "q",
   "u": "d17-3"
  },
  {
   "id": "b6-Q6.7",
   "label": "Q6.7",
   "pg": "p. 257 · tratto da appello 16/11/2024",
   "typ": "q",
   "u": "d20-1"
  },
  {
   "id": "b6-Q6.8",
   "label": "Q6.8",
   "pg": "p. 257 · tratto da appello 19/07/2024",
   "typ": "q",
   "u": "d17-3"
  },
  {
   "id": "b6-Q6.9",
   "label": "Q6.9",
   "pg": "p. 258 · costruito",
   "typ": "q",
   "u": "d17-2"
  },
  {
   "id": "b6-Q6.10",
   "label": "Q6.10",
   "pg": "p. 258 · costruito",
   "typ": "q",
   "u": "d17-1"
  },
  {
   "id": "b6-Q6.11",
   "label": "Q6.11",
   "pg": "p. 258 · costruito",
   "typ": "q",
   "u": "d17-1"
  },
  {
   "id": "b6-Q6.12",
   "label": "Q6.12",
   "pg": "p. 258 · costruito",
   "typ": "q",
   "u": "d17-3"
  },
  {
   "id": "b6-Q6.13",
   "label": "Q6.13",
   "pg": "p. 259 · costruito",
   "typ": "q",
   "u": "d17-4"
  },
  {
   "id": "b6-Q6.14",
   "label": "Q6.14",
   "pg": "p. 259 · costruito",
   "typ": "q",
   "u": "d18-2"
  },
  {
   "id": "b6-Q6.15",
   "label": "Q6.15",
   "pg": "p. 259 · costruito",
   "typ": "q",
   "u": "d18-3"
  },
  {
   "id": "b6-Q6.16",
   "label": "Q6.16",
   "pg": "p. 259 · costruito",
   "typ": "q",
   "u": "d18-4"
  },
  {
   "id": "b6-Q6.17",
   "label": "Q6.17",
   "pg": "p. 260 · costruito",
   "typ": "q",
   "u": "d19-1"
  },
  {
   "id": "b6-Q6.18",
   "label": "Q6.18",
   "pg": "p. 260 · costruito",
   "typ": "q",
   "u": "d19-3"
  },
  {
   "id": "b6-Q6.19",
   "label": "Q6.19",
   "pg": "p. 260 · costruito",
   "typ": "q",
   "u": "d19-2"
  },
  {
   "id": "b6-Q6.20",
   "label": "Q6.20",
   "pg": "p. 260 · costruito",
   "typ": "q",
   "u": "d20-2"
  },
  {
   "id": "b6-Q6.21",
   "label": "Q6.21",
   "pg": "p. 261 · costruito",
   "typ": "q",
   "u": "d20-4"
  },
  {
   "id": "b6-Q6.22",
   "label": "Q6.22",
   "pg": "p. 261 · costruito",
   "typ": "q",
   "u": "d20-4"
  },
  {
   "id": "b6-Q6.23",
   "label": "Q6.23",
   "pg": "p. 261 · costruito (integrazione: Faraday)",
   "typ": "q",
   "u": "d20-5"
  },
  {
   "id": "b6-P6.1",
   "label": "P6.1",
   "pg": "p. 262 · appello 07/06/2024 n. 3",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.2a",
   "label": "P6.2 a",
   "pg": "p. 262 · appello 12/01/2024 n. 3",
   "typ": "p",
   "u": "d17-1"
  },
  {
   "id": "b6-P6.2b",
   "label": "P6.2 b",
   "pg": "p. 262 · appello 12/01/2024 n. 3",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.3",
   "label": "P6.3",
   "pg": "p. 263 · appello 13/09/2024 n. 2",
   "typ": "p",
   "u": "d17-1"
  },
  {
   "id": "b6-P6.4",
   "label": "P6.4",
   "pg": "p. 263 · appello 16/11/2024 n. 1",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.5a",
   "label": "P6.5 a",
   "pg": "p. 264 · appello 16/02/2024 n. 1",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.5b",
   "label": "P6.5 b",
   "pg": "p. 264 · appello 16/02/2024 n. 1",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.6",
   "label": "P6.6",
   "pg": "p. 264 · appello 19/07/2024 n. 1",
   "typ": "p",
   "u": "d17-3"
  },
  {
   "id": "b6-P6.7a",
   "label": "P6.7 a",
   "pg": "p. 265 · appello 28/06/2024 n. 2",
   "typ": "p",
   "u": "d17-3"
  },
  {
   "id": "b6-P6.7b",
   "label": "P6.7 b",
   "pg": "p. 265 · appello 28/06/2024 n. 2",
   "typ": "p",
   "u": "d17-3"
  },
  {
   "id": "b6-P6.8a",
   "label": "P6.8 a",
   "pg": "p. 265 · appello 28/06/2024 n. 4",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.8b",
   "label": "P6.8 b",
   "pg": "p. 265 · appello 28/06/2024 n. 4",
   "typ": "p",
   "u": "d17-1"
  },
  {
   "id": "b6-P6.8c",
   "label": "P6.8 c",
   "pg": "p. 265 · appello 28/06/2024 n. 4",
   "typ": "p",
   "u": "d17-1"
  },
  {
   "id": "b6-P6.9",
   "label": "P6.9",
   "pg": "p. 266 · appello 31/01/2024 n. 1",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.10a",
   "label": "P6.10 (2) a",
   "pg": "p. 266 · Esercitazione 4, es. 2 e 4",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.10b",
   "label": "P6.10 (2) b",
   "pg": "p. 266 · Esercitazione 4, es. 2 e 4",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.10c",
   "label": "P6.10 (2) c",
   "pg": "p. 266 · Esercitazione 4, es. 2 e 4",
   "typ": "p",
   "u": "d17-3"
  },
  {
   "id": "b6-P6.10d",
   "label": "P6.10 (4) a",
   "pg": "p. 266 · Esercitazione 4, es. 2 e 4",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.10e",
   "label": "P6.10 (4) b",
   "pg": "p. 266 · Esercitazione 4, es. 2 e 4",
   "typ": "p",
   "u": "d17-1"
  },
  {
   "id": "b6-P6.10f",
   "label": "P6.10 (4) c",
   "pg": "p. 266 · Esercitazione 4, es. 2 e 4",
   "typ": "p",
   "u": "d17-1"
  },
  {
   "id": "b6-P6.11a",
   "label": "P6.11 a",
   "pg": "p. 267 · costruito",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.11b",
   "label": "P6.11 b",
   "pg": "p. 267 · costruito",
   "typ": "p",
   "u": "d17-3"
  },
  {
   "id": "b6-P6.11c",
   "label": "P6.11 c",
   "pg": "p. 267 · costruito",
   "typ": "p",
   "u": "d17-3"
  },
  {
   "id": "b6-P6.12a",
   "label": "P6.12 a",
   "pg": "p. 268 · costruito",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.12b",
   "label": "P6.12 b",
   "pg": "p. 268 · costruito",
   "typ": "p",
   "u": "d17-3"
  },
  {
   "id": "b6-P6.12c",
   "label": "P6.12 c",
   "pg": "p. 268 · costruito",
   "typ": "p",
   "u": "d17-1"
  },
  {
   "id": "b6-P6.13a",
   "label": "P6.13 a",
   "pg": "p. 268 · costruito",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.13b",
   "label": "P6.13 b",
   "pg": "p. 268 · costruito",
   "typ": "p",
   "u": "d17-2"
  },
  {
   "id": "b6-P6.13c",
   "label": "P6.13 c",
   "pg": "p. 268 · costruito",
   "typ": "p",
   "u": "d17-3"
  },
  {
   "id": "b6-P6.14",
   "label": "P6.14",
   "pg": "p. 269 · appello 07/06/2024 n. 4",
   "typ": "p",
   "u": "d18-3"
  },
  {
   "id": "b6-P6.15",
   "label": "P6.15",
   "pg": "p. 269 · appello 13/09/2024 n. 1",
   "typ": "p",
   "u": "d18-3"
  },
  {
   "id": "b6-P6.16",
   "label": "P6.16",
   "pg": "p. 270 · appello 16/11/2024 n. 4",
   "typ": "p",
   "u": "d19-3"
  },
  {
   "id": "b6-P6.17",
   "label": "P6.17",
   "pg": "p. 270 · appello 16/02/2024 n. 2",
   "typ": "p",
   "u": "d19-4"
  },
  {
   "id": "b6-P6.18a",
   "label": "P6.18 a",
   "pg": "p. 271 · appello 19/07/2024 n. 4",
   "typ": "p",
   "u": "d19-4"
  },
  {
   "id": "b6-P6.18b",
   "label": "P6.18 b",
   "pg": "p. 271 · appello 19/07/2024 n. 4",
   "typ": "p",
   "u": "d19-4"
  },
  {
   "id": "b6-P6.19a",
   "label": "P6.19 a",
   "pg": "p. 271 · costruito",
   "typ": "p",
   "u": "d18-3"
  },
  {
   "id": "b6-P6.19b",
   "label": "P6.19 b",
   "pg": "p. 271 · costruito",
   "typ": "p",
   "u": "d18-3"
  },
  {
   "id": "b6-P6.19c",
   "label": "P6.19 c",
   "pg": "p. 271 · costruito",
   "typ": "p",
   "u": "d18-3"
  },
  {
   "id": "b6-P6.20a",
   "label": "P6.20 a",
   "pg": "p. 272 · costruito",
   "typ": "p",
   "u": "d18-4"
  },
  {
   "id": "b6-P6.20b",
   "label": "P6.20 b",
   "pg": "p. 272 · costruito",
   "typ": "p",
   "u": "d18-2"
  },
  {
   "id": "b6-P6.20c",
   "label": "P6.20 c",
   "pg": "p. 272 · costruito",
   "typ": "p",
   "u": "d18-4"
  },
  {
   "id": "b6-P6.21a",
   "label": "P6.21 a",
   "pg": "p. 272 · costruito",
   "typ": "p",
   "u": "d19-1"
  },
  {
   "id": "b6-P6.21b",
   "label": "P6.21 b",
   "pg": "p. 272 · costruito",
   "typ": "p",
   "u": "d19-3"
  },
  {
   "id": "b6-P6.21c",
   "label": "P6.21 c",
   "pg": "p. 272 · costruito",
   "typ": "p",
   "u": "d19-2"
  },
  {
   "id": "b6-P6.22a",
   "label": "P6.22 a",
   "pg": "p. 273 · costruito",
   "typ": "p",
   "u": "d19-4"
  },
  {
   "id": "b6-P6.22b",
   "label": "P6.22 b",
   "pg": "p. 273 · costruito",
   "typ": "p",
   "u": "d19-4"
  },
  {
   "id": "b6-P6.22c",
   "label": "P6.22 c",
   "pg": "p. 273 · costruito",
   "typ": "p",
   "u": "d19-4"
  },
  {
   "id": "b6-P6.23",
   "label": "P6.23",
   "pg": "p. 273 · appello 07/06/2024 n. 1",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.24",
   "label": "P6.24",
   "pg": "p. 274 · appello 12/01/2024 n. 1",
   "typ": "p",
   "u": "d20-5"
  },
  {
   "id": "b6-P6.25",
   "label": "P6.25",
   "pg": "p. 274 · appello 13/09/2024 n. 3",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.26",
   "label": "P6.26",
   "pg": "p. 275 · appello 16/11/2024 n. 3",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.27",
   "label": "P6.27",
   "pg": "p. 275 · appello 16/02/2024 n. 3",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.28a",
   "label": "P6.28 a",
   "pg": "p. 276 · appello 19/07/2024 n. 3",
   "typ": "p",
   "u": "d20-5"
  },
  {
   "id": "b6-P6.28b",
   "label": "P6.28 b",
   "pg": "p. 276 · appello 19/07/2024 n. 3",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.28c",
   "label": "P6.28 c",
   "pg": "p. 276 · appello 19/07/2024 n. 3",
   "typ": "p",
   "u": "d20-5"
  },
  {
   "id": "b6-P6.29",
   "label": "P6.29",
   "pg": "p. 276 · appello 28/06/2024 n. 1",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.30",
   "label": "P6.30",
   "pg": "p. 277 · appello 31/01/2024 n. 2",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.31a",
   "label": "P6.31 a",
   "pg": "p. 277 · costruito (con Faraday)",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.31b",
   "label": "P6.31 b",
   "pg": "p. 277 · costruito (con Faraday)",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.31c",
   "label": "P6.31 c",
   "pg": "p. 277 · costruito (con Faraday)",
   "typ": "p",
   "u": "d20-5"
  },
  {
   "id": "b6-P6.32a",
   "label": "P6.32 a",
   "pg": "p. 278 · costruito",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.32b",
   "label": "P6.32 b",
   "pg": "p. 278 · costruito",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.32c",
   "label": "P6.32 c",
   "pg": "p. 278 · costruito",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-P6.33a",
   "label": "P6.33 a",
   "pg": "p. 278 · costruito (con Faraday)",
   "typ": "p",
   "u": "d20-2"
  },
  {
   "id": "b6-P6.33b",
   "label": "P6.33 b",
   "pg": "p. 278 · costruito (con Faraday)",
   "typ": "p",
   "u": "d20-5"
  },
  {
   "id": "b6-P6.33c",
   "label": "P6.33 c",
   "pg": "p. 278 · costruito (con Faraday)",
   "typ": "p",
   "u": "d20-4"
  },
  {
   "id": "b6-D6.1",
   "label": "D6.1",
   "pg": "p. 279 · costruito",
   "typ": "d",
   "u": "d17-2"
  },
  {
   "id": "b6-D6.2",
   "label": "D6.2",
   "pg": "p. 279 · costruito",
   "typ": "d",
   "u": "d17-3"
  },
  {
   "id": "b6-D6.3",
   "label": "D6.3",
   "pg": "p. 279 · costruito",
   "typ": "d",
   "u": "d19-1"
  },
  {
   "id": "b6-D6.4",
   "label": "D6.4",
   "pg": "p. 280 · costruito",
   "typ": "d",
   "u": "d20-1"
  },
  {
   "id": "b6-D6.5",
   "label": "D6.5",
   "pg": "p. 280 · costruito",
   "typ": "d",
   "u": "d20-4"
  },
  {
   "id": "ex-T-28062024-1",
   "label": "Test 28/06/2024 n. 1",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d17-3"
  },
  {
   "id": "ex-T-31012024-1",
   "label": "Test 31/01/2024 n. 1",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d17-3"
  },
  {
   "id": "ex-T-31012024-3",
   "label": "Test 31/01/2024 n. 3",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d18-1"
  },
  {
   "id": "ex-T-07062024-3",
   "label": "Test 07/06/2024 n. 3 (anche 16/02/2024 n. 7)",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d20-1"
  },
  {
   "id": "ex-T-19072024-10",
   "label": "Test 19/07/2024 n. 10",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d20-1"
  },
  {
   "id": "ex-T-12012024A-8",
   "label": "Test A 12/01/2024 n. 8",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d18-4"
  },
  {
   "id": "ex-T-12012024C-8",
   "label": "Test C 12/01/2024 n. 8",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d20-4"
  },
  {
   "id": "ex-T-12012024D-2",
   "label": "Test D 12/01/2024 n. 2",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d18-1"
  },
  {
   "id": "ex-T-secondoappello-1",
   "label": "Test «secondo appello» (foto, data non indicata) n. 1",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d18-1"
  },
  {
   "id": "ex-T-secondoappello-2",
   "label": "Test «secondo appello» (foto, data non indicata) n. 2",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d17-3"
  },
  {
   "id": "ex-T-secondoappello-3",
   "label": "Test «secondo appello» (foto, data non indicata) n. 3",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d20-4"
  },
  {
   "id": "ex-T-secondoappello-7",
   "label": "Test «secondo appello» (foto, data non indicata) n. 7",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d20-2"
  },
  {
   "id": "ex-T-secondoappello-8",
   "label": "Test «secondo appello» (foto, data non indicata) n. 8",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d17-4"
  },
  {
   "id": "ex-T-secondoappello-9",
   "label": "Test «secondo appello» (foto, data non indicata) n. 9",
   "pg": "esame reale",
   "typ": "ex",
   "u": "d18-4"
  },
  {
   "id": "ex-C-30012026-1",
   "label": "Compito 30/01/2026 n. 1",
   "pg": "esame reale (compito)",
   "typ": "ex",
   "u": "d20-4"
  },
  {
   "id": "ex-C-30012026-3",
   "label": "Compito 30/01/2026 n. 3",
   "pg": "esame reale (compito)",
   "typ": "ex",
   "u": "d17-2"
  },
  {
   "id": "ex-C-08022023-3",
   "label": "Compito 08/02/2023 n. 3",
   "pg": "esame reale (compito)",
   "typ": "ex",
   "u": "d20-4"
  },
  {
   "id": "ex-C-08022023-4",
   "label": "Compito 08/02/2023 n. 4",
   "pg": "esame reale (compito)",
   "typ": "ex",
   "u": "d17-2"
  }
 ],
 "quesiti": {
  "b6-Q6.1": {
   "t": "La costante di equilibrio di una reazione:",
   "o": [
    "a) dipende dalle quantità iniziali delle varie specie",
    "b) coinvolge solo specie gassose",
    "c) è nulla se le specie coinvolte sono tutte solide",
    "d) dipende dalla pressione se è presente qualche specie gassosa",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 4,
   "f": null
  },
  "b6-Q6.2": {
   "t": "Il valore della costante di equilibrio Kp dipende:",
   "o": [
    "a) dalle pressioni parziali all'equilibrio dei reagenti e dei prodotti",
    "b) dalla composizione all'equilibrio del sistema",
    "c) dalla pressione totale",
    "d) dalla temperatura",
    "e) dal volume del recipiente"
   ],
   "a": 3,
   "f": null
  },
  "b6-Q6.3": {
   "t": "Il pH di una soluzione 10⁻⁷ M di HCl è:",
   "o": [
    "a) 7,00",
    "b) 6,791",
    "c) 6,699",
    "d) 6,50",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 1,
   "f": null
  },
  "b6-Q6.4": {
   "t": "Dimezzando (a T costante) il volume del recipiente in cui è presente l'equilibrio gassoso omogeneo 2 HI ⇌ H₂ + I₂:",
   "o": [
    "a) la pressione non cambia",
    "b) la composizione non cambia",
    "c) la miscela gassosa si arricchisce dei prodotti",
    "d) la miscela gassosa si arricchisce dei reagenti",
    "e) la pressione diminuisce"
   ],
   "a": 1,
   "f": null
  },
  "b6-Q6.5": {
   "t": "Sono basi, secondo Arrhenius, quei composti che:",
   "o": [
    "a) acquistano ioni OH⁻",
    "b) acquistano ioni H⁺",
    "c) sono in grado di liberare ioni OH⁻",
    "d) sono in grado di liberare ioni H⁺",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 2,
   "f": null
  },
  "b6-Q6.6": {
   "t": "Una diminuzione del volume del contenitore dove è presente l'equilibrio omogeneo gassoso A + 3 B ⇌ 2 C + 2 D:",
   "o": [
    "a) provoca lo spostamento dell'equilibrio verso i prodotti",
    "b) provoca lo spostamento dell'equilibrio verso i reagenti",
    "c) fa diminuire il valore della costante di equilibrio",
    "d) fa aumentare il valore della costante di equilibrio",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 4,
   "f": null
  },
  "b6-Q6.7": {
   "t": "Durante il funzionamento di una pila, il catodo:",
   "o": [
    "a) aumenta la propria massa",
    "b) diminuisce la propria massa",
    "c) è l'elettrodo della semicella contenente la soluzione a concentrazione maggiore",
    "d) provvede solo al passaggio di elettroni",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 0,
   "f": "Risposta attesa: a), il caso tipico (Daniell) in cui sul catodo metallico si deposita il metallo. Non vale per un catodo inerte (Pt con Fe³⁺/Fe²⁺), dove la massa non cambia; c) vale solo per le pile a concentrazione"
  },
  "b6-Q6.8": {
   "t": "Dato l'equilibrio H₂S(g) ⇌ H₂(g) + S(s), una diminuzione del volume:",
   "o": [
    "a) sposta l'equilibrio verso i reagenti",
    "b) sposta l'equilibrio verso i prodotti",
    "c) lascia l'equilibrio inalterato",
    "d) non è possibile perché il sistema è a moli costanti",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 2,
   "f": null
  },
  "b6-Q6.9": {
   "t": "Per una reazione all'equilibrio chimico, con Q < K, la reazione evolve:",
   "o": [
    "a) verso i reagenti",
    "b) verso i prodotti",
    "c) non evolve perché è all'equilibrio",
    "d) verso i prodotti solo se è esotermica",
    "e) in modo imprevedibile"
   ],
   "a": 1,
   "f": null
  },
  "b6-Q6.10": {
   "t": "Per N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g) la relazione fra Kp e Kc è:",
   "o": [
    "a) Kp = Kc",
    "b) Kp = Kc(RT)⁻²",
    "c) Kp = Kc(RT)²",
    "d) Kp = Kc(RT)⁻⁴",
    "e) Kp = Kc·RT"
   ],
   "a": 1,
   "f": null
  },
  "b6-Q6.11": {
   "t": "Per l'equilibrio eterogeneo CaCO₃(s) ⇌ CaO(s) + CO₂(g) la costante Kp è uguale a:",
   "o": [
    "a) pCO₂·pCaO/pCaCO₃",
    "b) pCO₂/pCaCO₃",
    "c) pCO₂",
    "d) 1/pCO₂",
    "e) pCO₂·mCaO"
   ],
   "a": 2,
   "f": null
  },
  "b6-Q6.12": {
   "t": "L'aggiunta di un catalizzatore a un sistema all'equilibrio:",
   "o": [
    "a) aumenta K",
    "b) diminuisce K",
    "c) sposta l'equilibrio verso i prodotti",
    "d) non modifica K né la composizione all'equilibrio",
    "e) sposta l'equilibrio verso i reagenti"
   ],
   "a": 3,
   "f": null
  },
  "b6-Q6.13": {
   "t": "Per una reazione esotermica in fase gassosa, un aumento di temperatura:",
   "o": [
    "a) aumenta K",
    "b) diminuisce K",
    "c) non cambia K",
    "d) cambia K solo se Δn ≠ 0",
    "e) non può essere previsto senza ΔS"
   ],
   "a": 1,
   "f": null
  },
  "b6-Q6.14": {
   "t": "Il pH di una soluzione 0,020 M di Ba(OH)₂ (base forte, dissociazione completa) è circa:",
   "o": [
    "a) 1,40",
    "b) 12,00",
    "c) 12,30",
    "d) 12,60",
    "e) 13,00"
   ],
   "a": 3,
   "f": null
  },
  "b6-Q6.15": {
   "t": "Un acido debole HA 0,10 M ha Ka = 1,8·10⁻⁵. Il pH è circa:",
   "o": [
    "a) 1,00",
    "b) 2,87",
    "c) 4,74",
    "d) 5,74",
    "e) 1,30"
   ],
   "a": 1,
   "f": null
  },
  "b6-Q6.16": {
   "t": "Una soluzione acquosa di acetato di sodio (CH₃COONa) è:",
   "o": [
    "a) acida, per idrolisi dello ione sodio",
    "b) neutra, perché è un sale",
    "c) basica, per idrolisi dello ione acetato",
    "d) acida, perché proviene da un acido debole",
    "e) neutra solo se concentrata"
   ],
   "a": 2,
   "f": null
  },
  "b6-Q6.17": {
   "t": "Per un sale poco solubile Mg(OH)₂ la solubilità molare s e il prodotto di solubilità Kps sono legati da:",
   "o": [
    "a) Kps = s²",
    "b) Kps = 2s²",
    "c) Kps = 4s³",
    "d) Kps = s³",
    "e) Kps = 27s⁴"
   ],
   "a": 2,
   "f": null
  },
  "b6-Q6.18": {
   "t": "La solubilità di AgCl in una soluzione 0,10 M di NaCl rispetto a quella in acqua pura è:",
   "o": [
    "a) maggiore, per effetto dello ione comune",
    "b) minore, per effetto dello ione comune",
    "c) uguale, perché Kps non dipende dalla concentrazione",
    "d) maggiore, perché aumenta la forza ionica ed AgCl diventa un elettrolita forte",
    "e) nulla"
   ],
   "a": 1,
   "f": null
  },
  "b6-Q6.19": {
   "t": "Mescolando due soluzioni si ottiene Q > Kps per un sale. Allora:",
   "o": [
    "a) non succede nulla",
    "b) il sale precipita fino a che Q = Kps",
    "c) il sale si scioglie ulteriormente",
    "d) Kps aumenta",
    "e) il sale precipita completamente"
   ],
   "a": 1,
   "f": null
  },
  "b6-Q6.20": {
   "t": "Nella pila Ni/Ni²⁺ ∥ Ag⁺/Ag (E°Ag = +0,80 V, E°Ni = −0,25 V) la f.e.m. standard vale:",
   "o": [
    "a) 0,55 V",
    "b) 1,05 V",
    "c) −1,05 V",
    "d) 0,55 V, ma con Ag anodo",
    "e) 1,35 V"
   ],
   "a": 1,
   "f": null
  },
  "b6-Q6.21": {
   "t": "Nella pila Zn/Zn²⁺ (1 M) ∥ Cu²⁺ (0,01 M)/Cu rispetto alla pila standard la f.e.m.:",
   "o": [
    "a) è maggiore",
    "b) è minore",
    "c) è uguale",
    "d) si annulla subito",
    "e) è negativa"
   ],
   "a": 1,
   "f": null
  },
  "b6-Q6.22": {
   "t": "Una pila a concentrazione è formata da due semicelle con lo stesso metallo e ioni Ag⁺ a concentrazioni 0,001 M e 0,10 M. Si può dire che:",
   "o": [
    "a) E° = 0 e E > 0; l'anodo è la semicella meno concentrata",
    "b) E° = 0 e E > 0; l'anodo è la semicella più concentrata",
    "c) E = 0 perché le semireazioni coincidono",
    "d) E° > 0 perché le concentrazioni sono diverse",
    "e) E < 0 sempre"
   ],
   "a": 0,
   "f": null
  },
  "b6-Q6.23": {
   "t": "Una corrente di 2,00 A passa per 965 s. Il numero di moli di elettroni trasferite è circa (F = 96485 C/mol):",
   "o": [
    "a) 0,0100",
    "b) 0,0200",
    "c) 0,0400",
    "d) 1,93",
    "e) 0,200"
   ],
   "a": 1,
   "f": null
  },
  "ex-T-28062024-1": {
   "t": "Dimezzando (a T costante) il volume del recipiente in cui è presente l'equilibrio gassoso omogeneo 2 HI ⇌ H₂ + I₂:",
   "o": [
    "a) la pressione non cambia",
    "b) la composizione non cambia",
    "c) il valore della costante di equilibrio aumenta",
    "d) la miscela gassosa si arricchisce dei reagenti",
    "e) la miscela gassosa si arricchisce dei prodotti"
   ],
   "a": 1,
   "f": null
  },
  "ex-T-31012024-1": {
   "t": "Dimezzando (a T costante) il volume del recipiente in cui è presente l'equilibrio gassoso omogeneo 2 HI ⇌ H₂ + I₂:",
   "o": [
    "a) la pressione non cambia",
    "b) la pressione diminuisce",
    "c) la miscela gassosa si arricchisce dei prodotti",
    "d) la miscela gassosa si arricchisce dei reagenti",
    "e) la composizione non cambia"
   ],
   "a": 4,
   "f": null
  },
  "ex-T-31012024-3": {
   "t": "Sono basi, secondo Arrhenius, quei composti che:",
   "o": [
    "a) acquistano ioni OH⁻",
    "b) acquistano ioni H⁺",
    "c) sono in grado di liberare ioni OH⁻",
    "d) sono in grado di liberare ioni H⁺",
    "e) acquistano atomi di H"
   ],
   "a": 2,
   "f": null
  },
  "ex-T-07062024-3": {
   "t": "Il ponte salino in una pila:",
   "o": [
    "a) permette il mescolamento delle soluzioni delle due semicelle",
    "b) evita il passaggio di ioni da una semicella all'altra",
    "c) aumenta il tempo di funzionamento della pila",
    "d) evita l'accumulo di cariche elettriche nelle due semicelle",
    "e) mantiene uguali le concentrazioni ioniche nelle due semicelle"
   ],
   "a": 3,
   "f": null
  },
  "ex-T-19072024-10": {
   "t": "Il ponte salino in una pila:",
   "o": [
    "a) permette il mescolamento delle soluzioni delle due semicelle",
    "b) evita il passaggio di ioni da una semicella all'altra",
    "c) permette il passaggio degli elettroni da una semicella all'altra",
    "d) evita l'accumulo di cariche elettriche nelle due semicelle",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 3,
   "f": null
  },
  "ex-T-12012024A-8": {
   "t": "Un sale AB (contenente gli ioni A⁺ e B⁻) viene sciolto in acqua ed il pH risulta 7:",
   "o": [
    "a) A⁺ proviene da un acido forte, B⁻ proviene da una base forte",
    "b) A⁺ proviene da una base forte, B⁻ proviene da un acido forte",
    "c) A⁺ proviene da una base forte, B⁻ proviene da un acido debole",
    "d) A⁺ proviene da una base debole, B⁻ proviene da un acido forte",
    "e) A⁺ proviene da una base debole, B⁻ proviene da un acido debole"
   ],
   "a": 1,
   "f": "Tra le opzioni l'unica sempre corretta è b). In casi particolari anche un sale da acido debole e base debole con Ka = Kb dà pH ≈ 7, ma non è la risposta attesa"
  },
  "ex-T-12012024C-8": {
   "t": "Quando una pila cessa di erogare corrente?",
   "o": [
    "a) quando almeno un elettrodo si è consumato",
    "b) quando la specie che si ossida si è consumata",
    "c) quando la specie che si riduce si è consumata",
    "d) quando la reazione è all'equilibrio",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 3,
   "f": null
  },
  "ex-T-12012024D-2": {
   "t": "Quali ioni si formano dalla dissociazione dell'ammoniaca in acqua?",
   "o": [
    "a) [illeggibile nella foto]",
    "b) [illeggibile nella foto]",
    "c) NH₄⁺ e OH⁻",
    "d) [illeggibile nella foto]",
    "e) nessuna delle risposte precedenti"
   ],
   "a": null,
   "f": "opzioni a), b), d) illeggibili nella foto dell'appello. Chimicamente: NH₃ + H₂O ⇌ NH₄⁺ + OH⁻, quindi c) è corretta se nessuna opzione illeggibile la ripete"
  },
  "ex-T-secondoappello-1": {
   "t": "Sono basi, secondo Arrhenius, quei composti che in soluzione acquosa:",
   "o": [
    "a) sono in grado di acquistare ioni H⁺",
    "b) sono in grado di acquistare ioni OH⁻",
    "c) sono in grado di liberare ioni OH⁻",
    "d) dissociano l'acqua in idrogeno e ossigeno",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 2,
   "f": null
  },
  "ex-T-secondoappello-2": {
   "t": "Un aumento di pressione può favorire la formazione di prodotti:",
   "o": [
    "a) solo se la reazione è omogenea gassosa",
    "b) quando le moli gassose prodotte sono minori delle moli gassose reagenti",
    "c) quando le moli gassose prodotte sono maggiori delle moli gassose reagenti",
    "d) no, perché K di equilibrio dipende solo dalla temperatura",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 1,
   "f": null
  },
  "ex-T-secondoappello-3": {
   "t": "Una pila non eroga più corrente quando ha raggiunto l'equilibrio. È possibile prevedere il valore della costante K di tale equilibrio:",
   "o": [
    "a) se sono noti i valori dei potenziali delle due semicelle",
    "b) se si individua il catodo",
    "c) dato che ΔG = 0, la K di equilibrio deve essere uguale a 1",
    "d) se si conoscono i valori dei potenziali standard di riduzione delle due semireazioni",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 3,
   "f": null
  },
  "ex-T-secondoappello-7": {
   "t": "In una pila Daniell operante in condizioni standard, quali delle seguenti affermazioni sono corrette?",
   "o": [
    "a) la fem della pila è 0,8 V",
    "b) il quoziente di reazione Q è uguale a 1",
    "c) il flusso di elettroni avviene internamente attraverso il ponte salino",
    "d) il catodo è l'elettrodo di zinco",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 1,
   "f": null
  },
  "ex-T-secondoappello-8": {
   "t": "Dato l'equilibrio 2A(g) ⇌ B(g) + C(g) con ΔH < 0, una diminuzione di temperatura:",
   "o": [
    "a) sposta l'equilibrio verso i prodotti",
    "b) sposta l'equilibrio verso i reagenti",
    "c) lascia l'equilibrio inalterato",
    "d) ha effetto sull'equilibrio solo se agiamo anche sulla pressione",
    "e) nessuna delle risposte precedenti"
   ],
   "a": 0,
   "f": null
  },
  "ex-T-secondoappello-9": {
   "t": "Una soluzione acquosa a 25 °C di cloruro di sodio (NaCl) 0,1 M presenterà:",
   "o": [
    "a) pH > 7",
    "b) pH ~ 7",
    "c) pH < 7",
    "d) pH = 0",
    "e) non è possibile rispondere"
   ],
   "a": 1,
   "f": null
  }
 },
 "testi": {
  "b6-RA1": {
   "t": "Come scrivi K per una reazione? Che cosa entra e che cosa non entra nell'espressione (solidi, solventi, gas)?"
  },
  "b6-RA2": {
   "t": "Che cosa ti dice Q rispetto a K? Descrivi i tre casi Q < K, Q = K, Q > K."
  },
  "b6-RA3": {
   "t": "Elenca i passaggi per calcolare le concentrazioni all'equilibrio e dì quando l'approssimazione «x piccolo» è lecita."
  },
  "b6-RA4": {
   "t": "Come interpreti con Q l'aggiunta di un reagente, una variazione di volume e una variazione di temperatura? Perché solo la temperatura cambia K?"
  },
  "b6-RA5": {
   "t": "Che relazione c'è tra K, ΔG° e temperatura? Come cambia K con T per una reazione esotermica?"
  },
  "b6-RA6": {
   "t": "Che relazione c'è tra pH, pOH e Kw? Perché una soluzione 10⁻⁸ M di un acido forte non ha pH 8?"
  },
  "b6-RA7": {
   "t": "Che cosa cambia nel calcolo del pH tra acido forte e acido debole, e quali ipotesi usi nel secondo caso?"
  },
  "b6-RA8": {
   "t": "Come si lega Ka di un acido a Kb della sua base coniugata?"
  },
  "b6-RA9": {
   "t": "Quando un sale dà una soluzione acida, basica o neutra? Fai un esempio per ciascun caso."
  },
  "b6-RA10": {
   "t": "Come passi da Kps alla solubilità molare per un sale di stechiometria 1:1 e per uno 1:2?"
  },
  "b6-RA11": {
   "t": "Come usi Q e Kps per prevedere una precipitazione dopo una miscelazione? Che cosa fa lo ione comune e come si ragiona sulla precipitazione selettiva?"
  },
  "b6-RA12": {
   "t": "Distingui pila ed elettrolisi, anodo e catodo. In una pila, quale polo è negativo e perché?"
  },
  "b6-RA13": {
   "t": "A che cosa serve il ponte salino? Che cosa accadrebbe senza?"
  },
  "b6-RA14": {
   "t": "Come calcoli E°cella dalla tabella dei potenziali di riduzione? Che cosa ti dice il segno?"
  },
  "b6-RA15": {
   "t": "Come si legano E, ΔG e K? Scrivi le relazioni e dì quando E = 0."
  },
  "b6-RA16": {
   "t": "Scrivi l'equazione di Nernst per una semireazione: che cosa va al numeratore, e perché i solidi non compaiono in Q?"
  },
  "b6-RA17": {
   "t": "Correggi l'errore: «Per dire quale tra due sali è più solubile basta confrontare i loro Kps.» Quando questo confronto vale e quando no?"
  },
  "b6-RA18": {
   "t": "Correggi l'errore: «Se moltiplico una semireazione per 2, devo moltiplicare per 2 anche il suo E°.» Individua l'errore e spiega perché."
  },
  "b6-RA19": {
   "t": "Dal blocco 5: come si collegano ΔG, ΔG° e Q, e che cosa significa ΔG = 0?"
  },
  "b6-RA20": {
   "t": "Dal blocco 3: in un esercizio con un equilibrio, perché il metodo «il limitante si consuma tutto» non è più applicabile e che cosa lo sostituisce?"
  },
  "b6-RA21": {
   "t": "Dal blocco 3: come ricavi il numero di elettroni n scambiati da una redox usando le semireazioni?"
  },
  "b6-P6.1": {
   "t": "Problema 6.1 – Equilibrio eterogeneo e grafico di P(V). Alla temperatura di 700 °C la K della reazione C(s) + H₂O(g) ⇌ H₂(g) + CO(g) vale 10,5. In un recipiente di volume V vengono posti 12 g di C e 25 g di acqua, e la temperatura viene portata a 700 °C. Riportare su un grafico l'andamento della pressione totale all'interno del recipiente in funzione di V. → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.2a": {
   "t": "Problema 6.2 – Nitrato di ammonio. Una quantità pari a 18 g di NH₄NO₃ solido viene introdotta in un contenitore inizialmente vuoto di volume 10 L e riscaldata fino a 250 °C. Si ha la reazione NH₄NO₃(s) ⇌ N₂O(g) + 2 H₂O(g) con una pressione finale di equilibrio di 1,48 atm. Calcolare: a) la Kp della reazione; b) la pressione totale se il volume del recipiente viene portato a 35 L, alla stessa temperatura. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.2b": {
   "t": "Problema 6.2 – Nitrato di ammonio. Una quantità pari a 18 g di NH₄NO₃ solido viene introdotta in un contenitore inizialmente vuoto di volume 10 L e riscaldata fino a 250 °C. Si ha la reazione NH₄NO₃(s) ⇌ N₂O(g) + 2 H₂O(g) con una pressione finale di equilibrio di 1,48 atm. Calcolare: a) la Kp della reazione; b) la pressione totale se il volume del recipiente viene portato a 35 L, alla stessa temperatura. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.3": {
   "t": "Problema 6.3 – Clorato di potassio. La K della reazione KClO₃(s) ⇌ KCl(s) + 3/2 O₂(g) vale 3,52 a 100 °C. In un recipiente vuoto di volume V vengono posti 12,8 g di KClO₃ e 6,45 g di KCl alla temperatura di 100 °C. Descrivere l'andamento della pressione di equilibrio e del grado di dissociazione di KClO₃ in funzione del volume. → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.4": {
   "t": "Problema 6.4 – Fosgene in fase gassosa. In un recipiente di volume 5 L vengono poste 0,10 mol di CO e 0,10 mol di Cl₂ (gassose). La K della reazione COCl₂(g) ⇌ CO(g) + Cl₂(g) vale 4,6·10⁻² alla temperatura di 395 °C. Calcolare, all'equilibrio, la composizione (in frazioni molari) della miscela gassosa e la pressione. Calcolare la pressione di equilibrio se il volume del recipiente viene portato a 15 L alla stessa temperatura. → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.5a": {
   "t": "Problema 6.5 – Pentacloruro di fosforo. La K della reazione PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) vale 0,307 alla temperatura di 300 K. In un recipiente inizialmente vuoto del volume di 15,0 L vengono poste 0,200 mol di PCl₅, 0,100 mol di PCl₃ e 0,200 mol di Cl₂. a) Si avrà consumo o formazione di PCl₅? b) Calcolare per quale volume all'equilibrio risulta presente un numero totale di moli pari a 0,650. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.5b": {
   "t": "Problema 6.5 – Pentacloruro di fosforo. La K della reazione PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) vale 0,307 alla temperatura di 300 K. In un recipiente inizialmente vuoto del volume di 15,0 L vengono poste 0,200 mol di PCl₅, 0,100 mol di PCl₃ e 0,200 mol di Cl₂. a) Si avrà consumo o formazione di PCl₅? b) Calcolare per quale volume all'equilibrio risulta presente un numero totale di moli pari a 0,650. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.6": {
   "t": "Problema 6.6 – Grado di dissociazione e volume. La K della reazione COCl₂(g) ⇌ CO(g) + Cl₂(g) vale 4,50·10⁻² alla temperatura di 400 °C. Calcolare il grado di dissociazione di COCl₂ se in un recipiente del volume di 15 L vengono introdotte 0,50 mol di COCl₂ a 400 °C. Calcolare il grado di dissociazione se il volume viene ridotto a 0,75 L. → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.7a": {
   "t": "Problema 6.7 – Tetrossido di diazoto. In un recipiente del volume di 0,4 L vengono poste 0,85 mol di N₂O₄ e 0,025 mol di NO₂. Calcolare il grado di dissociazione di N₂O₄ una volta raggiunto l'equilibrio, sapendo che la Kc della reazione N₂O₄(g) ⇌ 2 NO₂(g) vale 5,7·10⁻³. Dire come si può ottenere un grado di dissociazione pari alla metà del precedente modificando uno dei seguenti valori: a) il volume del recipiente; b) il numero di moli iniziali di NO₂. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.7b": {
   "t": "Problema 6.7 – Tetrossido di diazoto. In un recipiente del volume di 0,4 L vengono poste 0,85 mol di N₂O₄ e 0,025 mol di NO₂. Calcolare il grado di dissociazione di N₂O₄ una volta raggiunto l'equilibrio, sapendo che la Kc della reazione N₂O₄(g) ⇌ 2 NO₂(g) vale 5,7·10⁻³. Dire come si può ottenere un grado di dissociazione pari alla metà del precedente modificando uno dei seguenti valori: a) il volume del recipiente; b) il numero di moli iniziali di NO₂. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.8a": {
   "t": "Problema 6.8 – Idrogenosolfuro di ammonio. La K della reazione NH₄HS(s) ⇌ NH₃(g) + H₂S(g) vale 5·10⁻² a 25 °C. In un recipiente vuoto del volume di 4,0 L vengono introdotte 0,02 mol di NH₃, 0,04 mol di H₂S ed una certa quantità di NH₄HS solido. Calcolare: a) la composizione di equilibrio della fase gassosa; b) la minima quantità q del solido che deve essere presente affinché l'equilibrio si possa instaurare; c) il massimo volume del recipiente affinché l'equilibrio si possa instaurare a partire da una quantità di solido pari a q/2. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.8b": {
   "t": "Problema 6.8 – Idrogenosolfuro di ammonio. La K della reazione NH₄HS(s) ⇌ NH₃(g) + H₂S(g) vale 5·10⁻² a 25 °C. In un recipiente vuoto del volume di 4,0 L vengono introdotte 0,02 mol di NH₃, 0,04 mol di H₂S ed una certa quantità di NH₄HS solido. Calcolare: a) la composizione di equilibrio della fase gassosa; b) la minima quantità q del solido che deve essere presente affinché l'equilibrio si possa instaurare; c) il massimo volume del recipiente affinché l'equilibrio si possa instaurare a partire da una quantità di solido pari a q/2. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.8c": {
   "t": "Problema 6.8 – Idrogenosolfuro di ammonio. La K della reazione NH₄HS(s) ⇌ NH₃(g) + H₂S(g) vale 5·10⁻² a 25 °C. In un recipiente vuoto del volume di 4,0 L vengono introdotte 0,02 mol di NH₃, 0,04 mol di H₂S ed una certa quantità di NH₄HS solido. Calcolare: a) la composizione di equilibrio della fase gassosa; b) la minima quantità q del solido che deve essere presente affinché l'equilibrio si possa instaurare; c) il massimo volume del recipiente affinché l'equilibrio si possa instaurare a partire da una quantità di solido pari a q/2. → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.9": {
   "t": "Problema 6.9 – Ossido di dicloro. In un recipiente alla temperatura di 650 K sono presenti Cl₂O gassoso con pressione parziale pari a 780 torr e cloro gassoso con pressione parziale pari a 290 torr. A causa della reazione 2 Cl₂O(g) ⇌ 2 Cl₂(g) + O₂(g) si misura una pressione all'equilibrio di 1310 torr. Calcolare la K della reazione e determinare il grado di dissociazione di Cl₂O. → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.10a": {
   "t": "Problema 6.10 – Direzione e composizione. (2) La K della reazione PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) vale 0,307 a 25 °C. In un recipiente di volume 10,0 L, inizialmente vuoto, vengono inserite 0,20 mol di PCl₅, 0,10 mol di PCl₃ e 0,20 mol di Cl₂. a) Stabilire in quale verso evolve la reazione. b) Calcolare la composizione della miscela gassosa all'equilibrio. c) Calcolare la composizione all'equilibrio a 25 °C se il volume viene ridotto a 5,0 L. (4) Il cloruro di ammonio solido è in equilibrio con ammoniaca e acido cloridrico gassosi: NH₄Cl(s) ⇌ NH₃(g) + HCl(g), con K = 1,04·10⁻² a 275 °C. Si pongono 0,98 g di NH₄Cl solido in un contenitore chiuso da 1,00 L e si riscalda a 275 °C. a) In quale direzione procede la reazione? b) Qual è la pressione parziale di ogni gas all'equilibrio? c) Qual è la massa di NH₄Cl all'equilibrio? → Ora rispondi al punto (2) a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.10b": {
   "t": "Problema 6.10 – Direzione e composizione. (2) La K della reazione PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) vale 0,307 a 25 °C. In un recipiente di volume 10,0 L, inizialmente vuoto, vengono inserite 0,20 mol di PCl₅, 0,10 mol di PCl₃ e 0,20 mol di Cl₂. a) Stabilire in quale verso evolve la reazione. b) Calcolare la composizione della miscela gassosa all'equilibrio. c) Calcolare la composizione all'equilibrio a 25 °C se il volume viene ridotto a 5,0 L. (4) Il cloruro di ammonio solido è in equilibrio con ammoniaca e acido cloridrico gassosi: NH₄Cl(s) ⇌ NH₃(g) + HCl(g), con K = 1,04·10⁻² a 275 °C. Si pongono 0,98 g di NH₄Cl solido in un contenitore chiuso da 1,00 L e si riscalda a 275 °C. a) In quale direzione procede la reazione? b) Qual è la pressione parziale di ogni gas all'equilibrio? c) Qual è la massa di NH₄Cl all'equilibrio? → Ora rispondi al punto (2) b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.10c": {
   "t": "Problema 6.10 – Direzione e composizione. (2) La K della reazione PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) vale 0,307 a 25 °C. In un recipiente di volume 10,0 L, inizialmente vuoto, vengono inserite 0,20 mol di PCl₅, 0,10 mol di PCl₃ e 0,20 mol di Cl₂. a) Stabilire in quale verso evolve la reazione. b) Calcolare la composizione della miscela gassosa all'equilibrio. c) Calcolare la composizione all'equilibrio a 25 °C se il volume viene ridotto a 5,0 L. (4) Il cloruro di ammonio solido è in equilibrio con ammoniaca e acido cloridrico gassosi: NH₄Cl(s) ⇌ NH₃(g) + HCl(g), con K = 1,04·10⁻² a 275 °C. Si pongono 0,98 g di NH₄Cl solido in un contenitore chiuso da 1,00 L e si riscalda a 275 °C. a) In quale direzione procede la reazione? b) Qual è la pressione parziale di ogni gas all'equilibrio? c) Qual è la massa di NH₄Cl all'equilibrio? → Ora rispondi al punto (2) c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.10d": {
   "t": "Problema 6.10 – Direzione e composizione. (2) La K della reazione PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) vale 0,307 a 25 °C. In un recipiente di volume 10,0 L, inizialmente vuoto, vengono inserite 0,20 mol di PCl₅, 0,10 mol di PCl₃ e 0,20 mol di Cl₂. a) Stabilire in quale verso evolve la reazione. b) Calcolare la composizione della miscela gassosa all'equilibrio. c) Calcolare la composizione all'equilibrio a 25 °C se il volume viene ridotto a 5,0 L. (4) Il cloruro di ammonio solido è in equilibrio con ammoniaca e acido cloridrico gassosi: NH₄Cl(s) ⇌ NH₃(g) + HCl(g), con K = 1,04·10⁻² a 275 °C. Si pongono 0,98 g di NH₄Cl solido in un contenitore chiuso da 1,00 L e si riscalda a 275 °C. a) In quale direzione procede la reazione? b) Qual è la pressione parziale di ogni gas all'equilibrio? c) Qual è la massa di NH₄Cl all'equilibrio? → Ora rispondi al punto (4) a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.10e": {
   "t": "Problema 6.10 – Direzione e composizione. (2) La K della reazione PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) vale 0,307 a 25 °C. In un recipiente di volume 10,0 L, inizialmente vuoto, vengono inserite 0,20 mol di PCl₅, 0,10 mol di PCl₃ e 0,20 mol di Cl₂. a) Stabilire in quale verso evolve la reazione. b) Calcolare la composizione della miscela gassosa all'equilibrio. c) Calcolare la composizione all'equilibrio a 25 °C se il volume viene ridotto a 5,0 L. (4) Il cloruro di ammonio solido è in equilibrio con ammoniaca e acido cloridrico gassosi: NH₄Cl(s) ⇌ NH₃(g) + HCl(g), con K = 1,04·10⁻² a 275 °C. Si pongono 0,98 g di NH₄Cl solido in un contenitore chiuso da 1,00 L e si riscalda a 275 °C. a) In quale direzione procede la reazione? b) Qual è la pressione parziale di ogni gas all'equilibrio? c) Qual è la massa di NH₄Cl all'equilibrio? → Ora rispondi al punto (4) b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.10f": {
   "t": "Problema 6.10 – Direzione e composizione. (2) La K della reazione PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) vale 0,307 a 25 °C. In un recipiente di volume 10,0 L, inizialmente vuoto, vengono inserite 0,20 mol di PCl₅, 0,10 mol di PCl₃ e 0,20 mol di Cl₂. a) Stabilire in quale verso evolve la reazione. b) Calcolare la composizione della miscela gassosa all'equilibrio. c) Calcolare la composizione all'equilibrio a 25 °C se il volume viene ridotto a 5,0 L. (4) Il cloruro di ammonio solido è in equilibrio con ammoniaca e acido cloridrico gassosi: NH₄Cl(s) ⇌ NH₃(g) + HCl(g), con K = 1,04·10⁻² a 275 °C. Si pongono 0,98 g di NH₄Cl solido in un contenitore chiuso da 1,00 L e si riscalda a 275 °C. a) In quale direzione procede la reazione? b) Qual è la pressione parziale di ogni gas all'equilibrio? c) Qual è la massa di NH₄Cl all'equilibrio? → Ora rispondi al punto (4) c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.11a": {
   "t": "Problema 6.11 – Equilibrio omogeneo con aggiunta di un reagente. A 730 K la reazione H₂(g) + I₂(g) ⇌ 2 HI(g) ha Kc = 50,0. In un recipiente da 5,00 L vengono introdotte 1,00 mol di H₂ e 1,00 mol di I₂. a) Calcolare le moli di ciascuna specie all'equilibrio. b) All'equilibrio si aggiungono 0,50 mol di H₂. Calcolare la nuova composizione. c) Spiegare perché in questa reazione il volume del recipiente non modifica la composizione all'equilibrio. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.11b": {
   "t": "Problema 6.11 – Equilibrio omogeneo con aggiunta di un reagente. A 730 K la reazione H₂(g) + I₂(g) ⇌ 2 HI(g) ha Kc = 50,0. In un recipiente da 5,00 L vengono introdotte 1,00 mol di H₂ e 1,00 mol di I₂. a) Calcolare le moli di ciascuna specie all'equilibrio. b) All'equilibrio si aggiungono 0,50 mol di H₂. Calcolare la nuova composizione. c) Spiegare perché in questa reazione il volume del recipiente non modifica la composizione all'equilibrio. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.11c": {
   "t": "Problema 6.11 – Equilibrio omogeneo con aggiunta di un reagente. A 730 K la reazione H₂(g) + I₂(g) ⇌ 2 HI(g) ha Kc = 50,0. In un recipiente da 5,00 L vengono introdotte 1,00 mol di H₂ e 1,00 mol di I₂. a) Calcolare le moli di ciascuna specie all'equilibrio. b) All'equilibrio si aggiungono 0,50 mol di H₂. Calcolare la nuova composizione. c) Spiegare perché in questa reazione il volume del recipiente non modifica la composizione all'equilibrio. → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.12a": {
   "t": "Problema 6.12 – Equilibrio eterogeneo con Kp. A 1100 K la reazione C(s) + CO₂(g) ⇌ 2 CO(g) ha Kp = 1,90. In un recipiente rigido da 10,0 L, contenente carbonio solido in eccesso, vengono introdotte 0,200 mol di CO₂ a 1100 K. a) Calcolare le pressioni parziali e la pressione totale all'equilibrio. b) Il volume viene ridotto a 5,00 L a temperatura costante: calcolare Q subito dopo la compressione, dire verso dove evolve il sistema e calcolare la nuova pressione totale. c) Spiegare perché la massa di carbonio non compare nell'espressione di Kp. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.12b": {
   "t": "Problema 6.12 – Equilibrio eterogeneo con Kp. A 1100 K la reazione C(s) + CO₂(g) ⇌ 2 CO(g) ha Kp = 1,90. In un recipiente rigido da 10,0 L, contenente carbonio solido in eccesso, vengono introdotte 0,200 mol di CO₂ a 1100 K. a) Calcolare le pressioni parziali e la pressione totale all'equilibrio. b) Il volume viene ridotto a 5,00 L a temperatura costante: calcolare Q subito dopo la compressione, dire verso dove evolve il sistema e calcolare la nuova pressione totale. c) Spiegare perché la massa di carbonio non compare nell'espressione di Kp. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.12c": {
   "t": "Problema 6.12 – Equilibrio eterogeneo con Kp. A 1100 K la reazione C(s) + CO₂(g) ⇌ 2 CO(g) ha Kp = 1,90. In un recipiente rigido da 10,0 L, contenente carbonio solido in eccesso, vengono introdotte 0,200 mol di CO₂ a 1100 K. a) Calcolare le pressioni parziali e la pressione totale all'equilibrio. b) Il volume viene ridotto a 5,00 L a temperatura costante: calcolare Q subito dopo la compressione, dire verso dove evolve il sistema e calcolare la nuova pressione totale. c) Spiegare perché la massa di carbonio non compare nell'espressione di Kp. → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.13a": {
   "t": "Problema 6.13 – Grado di dissociazione e pressione. Per N₂O₄(g) ⇌ 2 NO₂(g) a 25 °C si ha Kp = 0,150. a) Calcolare il grado di dissociazione di N₂O₄ a pressione totale 1,00 atm e a 0,10 atm. b) Calcolare la pressione totale alla quale il grado di dissociazione vale 0,50. c) Commentare l'andamento in relazione al principio di Le Châtelier. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.13b": {
   "t": "Problema 6.13 – Grado di dissociazione e pressione. Per N₂O₄(g) ⇌ 2 NO₂(g) a 25 °C si ha Kp = 0,150. a) Calcolare il grado di dissociazione di N₂O₄ a pressione totale 1,00 atm e a 0,10 atm. b) Calcolare la pressione totale alla quale il grado di dissociazione vale 0,50. c) Commentare l'andamento in relazione al principio di Le Châtelier. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.13c": {
   "t": "Problema 6.13 – Grado di dissociazione e pressione. Per N₂O₄(g) ⇌ 2 NO₂(g) a 25 °C si ha Kp = 0,150. a) Calcolare il grado di dissociazione di N₂O₄ a pressione totale 1,00 atm e a 0,10 atm. b) Calcolare la pressione totale alla quale il grado di dissociazione vale 0,50. c) Commentare l'andamento in relazione al principio di Le Châtelier. → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.14": {
   "t": "Problema 6.14 – Base forte e base debole. Calcolare il pH di una soluzione ottenuta mescolando 60 mL di una soluzione 1,5·10⁻⁴ M di NaOH (base forte) con 90 mL di una soluzione 2,2·10⁻³ M di una base debole, BOH, con Kb = 7·10⁻⁴. → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.15": {
   "t": "Problema 6.15 – Ammoniaca e idrossido di sodio. A 110 mL di una soluzione 0,025 M di ammoniaca (Kb = 1,80·10⁻⁵) vengono aggiunti 40 mL di una soluzione 2,20·10⁻⁵ M di NaOH. Calcolare il pH della soluzione ed il grado di dissociazione dell'ammoniaca dopo il mescolamento. → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.16": {
   "t": "Problema 6.16 – MgF₂ con ione comune. MgF₂ è un elettrolita forte poco solubile che in acqua si scioglie secondo MgF₂(s) ⇌ Mg²⁺(aq) + 2 F⁻(aq). La solubilità in acqua è 1,17·10⁻³ mol/L. Calcolare quanti grammi di MgF₂ si possono al massimo sciogliere in 250 mL di una soluzione 0,10 M di NaF (elettrolita forte totalmente solubile). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.17": {
   "t": "Problema 6.17 – Precipitazione di CaF₂. I sali CaCl₂ e NaF sono elettroliti forti totalmente solubili. A 100 mL di una soluzione di CaCl₂ 2,40·10⁻³ M vengono aggiunti 50 mL di una soluzione 3,00·10⁻² M di NaF. Sapendo che Kps(CaF₂) = 4,00·10⁻¹¹, calcolare le concentrazioni delle varie specie ioniche presenti alla fine. → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.18a": {
   "t": "Problema 6.18 – Precipitazione selettiva. Una soluzione acquosa contiene CaCl₂ e FeCl₂ (elettroliti forti solubili) con concentrazione, rispettivamente, 2,20·10⁻⁴ M e 5,80·10⁻³ M. Viene aggiunta una quantità gradualmente crescente di Na₂CO₃. Conoscendo Kps(CaCO₃) = 5,0·10⁻⁹ e Kps(FeCO₃) = 3,1·10⁻¹¹, stabilire: a) quale composto precipita per primo; b) il rapporto [Fe²⁺]/[Ca²⁺] quando inizia a precipitare il secondo composto. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.18b": {
   "t": "Problema 6.18 – Precipitazione selettiva. Una soluzione acquosa contiene CaCl₂ e FeCl₂ (elettroliti forti solubili) con concentrazione, rispettivamente, 2,20·10⁻⁴ M e 5,80·10⁻³ M. Viene aggiunta una quantità gradualmente crescente di Na₂CO₃. Conoscendo Kps(CaCO₃) = 5,0·10⁻⁹ e Kps(FeCO₃) = 3,1·10⁻¹¹, stabilire: a) quale composto precipita per primo; b) il rapporto [Fe²⁺]/[Ca²⁺] quando inizia a precipitare il secondo composto. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.19a": {
   "t": "Problema 6.19 – Acido debole e diluizione. Una soluzione di acido acetico 0,100 M ha Ka = 1,80·10⁻⁵. a) Calcolare il pH e il grado di dissociazione, verificando con la regola X ≤ A/50 se l'approssimazione è accettabile. b) Ripetere i calcoli dopo diluizione a 1,00·10⁻³ M, controllando di nuovo l'approssimazione e, se non è valida, risolvendo l'equazione completa. c) Spiegare perché il grado di dissociazione aumenta con la diluizione. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.19b": {
   "t": "Problema 6.19 – Acido debole e diluizione. Una soluzione di acido acetico 0,100 M ha Ka = 1,80·10⁻⁵. a) Calcolare il pH e il grado di dissociazione, verificando con la regola X ≤ A/50 se l'approssimazione è accettabile. b) Ripetere i calcoli dopo diluizione a 1,00·10⁻³ M, controllando di nuovo l'approssimazione e, se non è valida, risolvendo l'equazione completa. c) Spiegare perché il grado di dissociazione aumenta con la diluizione. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.19c": {
   "t": "Problema 6.19 – Acido debole e diluizione. Una soluzione di acido acetico 0,100 M ha Ka = 1,80·10⁻⁵. a) Calcolare il pH e il grado di dissociazione, verificando con la regola X ≤ A/50 se l'approssimazione è accettabile. b) Ripetere i calcoli dopo diluizione a 1,00·10⁻³ M, controllando di nuovo l'approssimazione e, se non è valida, risolvendo l'equazione completa. c) Spiegare perché il grado di dissociazione aumenta con la diluizione. → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.20a": {
   "t": "Problema 6.20 – Idrolisi di un sale e neutralizzazione. a) Calcolare il pH di una soluzione 0,200 M di CH₃COONa (Ka dell'acido acetico = 1,80·10⁻⁵). b) Si mescolano 80 mL di HCl 0,050 M e 40 mL di NaOH 0,080 M. Calcolare il pH della soluzione risultante. c) Spiegare perché la soluzione di CH₃COONa non è neutra mentre quella di NaCl sì. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.20b": {
   "t": "Problema 6.20 – Idrolisi di un sale e neutralizzazione. a) Calcolare il pH di una soluzione 0,200 M di CH₃COONa (Ka dell'acido acetico = 1,80·10⁻⁵). b) Si mescolano 80 mL di HCl 0,050 M e 40 mL di NaOH 0,080 M. Calcolare il pH della soluzione risultante. c) Spiegare perché la soluzione di CH₃COONa non è neutra mentre quella di NaCl sì. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.20c": {
   "t": "Problema 6.20 – Idrolisi di un sale e neutralizzazione. a) Calcolare il pH di una soluzione 0,200 M di CH₃COONa (Ka dell'acido acetico = 1,80·10⁻⁵). b) Si mescolano 80 mL di HCl 0,050 M e 40 mL di NaOH 0,080 M. Calcolare il pH della soluzione risultante. c) Spiegare perché la soluzione di CH₃COONa non è neutra mentre quella di NaCl sì. → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.21a": {
   "t": "Problema 6.21 – Solubilità e precipitazione. Per Mg(OH)₂ si ha Kps = 5,6·10⁻¹². a) Calcolare la solubilità molare in acqua pura e il pH della soluzione satura. b) Calcolare la solubilità in una soluzione 0,10 M di NaOH, trascurando gli ioni OH⁻ provenienti dal solido. c) Si mescolano 50 mL di Pb(NO₃)₂ 2,0·10⁻³ M e 50 mL di NaCl 4,0·10⁻³ M; con Kps(PbCl₂) = 1,7·10⁻⁵ stabilire se si forma un precipitato. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.21b": {
   "t": "Problema 6.21 – Solubilità e precipitazione. Per Mg(OH)₂ si ha Kps = 5,6·10⁻¹². a) Calcolare la solubilità molare in acqua pura e il pH della soluzione satura. b) Calcolare la solubilità in una soluzione 0,10 M di NaOH, trascurando gli ioni OH⁻ provenienti dal solido. c) Si mescolano 50 mL di Pb(NO₃)₂ 2,0·10⁻³ M e 50 mL di NaCl 4,0·10⁻³ M; con Kps(PbCl₂) = 1,7·10⁻⁵ stabilire se si forma un precipitato. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.21c": {
   "t": "Problema 6.21 – Solubilità e precipitazione. Per Mg(OH)₂ si ha Kps = 5,6·10⁻¹². a) Calcolare la solubilità molare in acqua pura e il pH della soluzione satura. b) Calcolare la solubilità in una soluzione 0,10 M di NaOH, trascurando gli ioni OH⁻ provenienti dal solido. c) Si mescolano 50 mL di Pb(NO₃)₂ 2,0·10⁻³ M e 50 mL di NaCl 4,0·10⁻³ M; con Kps(PbCl₂) = 1,7·10⁻⁵ stabilire se si forma un precipitato. → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.22a": {
   "t": "Problema 6.22 – Precipitazione frazionata di due ioni. Una soluzione contiene Cl⁻ 0,010 M e CrO₄²⁻ 0,010 M. Si aggiunge lentamente Ag⁺ (variazione di volume trascurabile). Si ha Kps(AgCl) = 1,8·10⁻¹⁰ e Kps(Ag₂CrO₄) = 1,1·10⁻¹². a) Quale composto precipita per primo? Dare la concentrazione di Ag⁺ alla quale inizia a precipitare. b) Calcolare la concentrazione di Cl⁻ rimasta quando inizia a precipitare il secondo composto. c) Dire se la separazione è efficace. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.22b": {
   "t": "Problema 6.22 – Precipitazione frazionata di due ioni. Una soluzione contiene Cl⁻ 0,010 M e CrO₄²⁻ 0,010 M. Si aggiunge lentamente Ag⁺ (variazione di volume trascurabile). Si ha Kps(AgCl) = 1,8·10⁻¹⁰ e Kps(Ag₂CrO₄) = 1,1·10⁻¹². a) Quale composto precipita per primo? Dare la concentrazione di Ag⁺ alla quale inizia a precipitare. b) Calcolare la concentrazione di Cl⁻ rimasta quando inizia a precipitare il secondo composto. c) Dire se la separazione è efficace. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.22c": {
   "t": "Problema 6.22 – Precipitazione frazionata di due ioni. Una soluzione contiene Cl⁻ 0,010 M e CrO₄²⁻ 0,010 M. Si aggiunge lentamente Ag⁺ (variazione di volume trascurabile). Si ha Kps(AgCl) = 1,8·10⁻¹⁰ e Kps(Ag₂CrO₄) = 1,1·10⁻¹². a) Quale composto precipita per primo? Dare la concentrazione di Ag⁺ alla quale inizia a precipitare. b) Calcolare la concentrazione di Cl⁻ rimasta quando inizia a precipitare il secondo composto. c) Dire se la separazione è efficace. → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.23": {
   "t": "Problema 6.23 – Pila Co/Ni. Calcolare la f.e.m. a 25 °C della pila Co | Co²⁺ 0,20 M (V₁ = 0,5 L) ∥ Ni²⁺ 0,40 M (V₂ = 0,1 L) | Ni. Determinare inoltre le concentrazioni nelle due semicelle a pila scarica. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.24": {
   "t": "Problema 6.24 – Pila Co/Ni e tempo. Calcolare la f.e.m. a 25 °C della pila Co | Co²⁺ 0,10 M (V₁ = 1 L) ∥ Ni²⁺ 0,20 M (V₂ = 0,2 L) | Ni. Determinare per quanto tempo può funzionare erogando una corrente costante di 400 mA e determinare le concentrazioni ioniche a pila scarica. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.25": {
   "t": "Problema 6.25 – Pila con IO₃⁻/I⁻ e argento. Calcolare la f.e.m. a 25 °C della pila Pt | IO₃⁻ 4·10⁻³ M, I⁻ 0,40 M, pH = 1 (V = 1 L) ∥ Ag⁺ 0,25 M (V = 1 L) | Ag e determinare le concentrazioni delle specie ioniche presenti a pila scarica. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.26": {
   "t": "Problema 6.26 – Pila a concentrazione di rame. Calcolare la f.e.m. a 25 °C della pila Pt | Cu²⁺ 0,1 M, Cu⁺ 0,2 M (V = 1 L) ∥ Cu²⁺ 0,1 M, Cu⁺ 0,4 M (V = 1 L) | Pt e calcolare per quanto tempo può funzionare erogando una corrente costante di 500 mA. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.27": {
   "t": "Problema 6.27 – Idrogeno e acido debole contro rame. Calcolare la f.e.m. a 25 °C della pila Pt, H₂ (1 atm) | HA 2,20·10⁻³ M (V = 1 L) ∥ Cu²⁺ 0,15 M (V = 1 L) | Cu dove HA è un acido con Ka = 1,60·10⁻⁵. Calcolare inoltre il pH nella semicella di sinistra a pila scarica. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.28a": {
   "t": "Problema 6.28 – Pila Ag/Ni. La pila a 25 °C Ag | Ag⁺ 0,25 M (V = 1,0 L) ∥ Ni²⁺ 0,15 M (V = 1,0 L) | Ni ha funzionato erogando una corrente costante per 2 ore e 10 minuti e la massa del catodo è aumentata di 12,5 g. Calcolare: a) l'intensità della corrente erogata; b) la diminuzione della f.e.m.; c) la variazione di massa dell'anodo. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.28b": {
   "t": "Problema 6.28 – Pila Ag/Ni. La pila a 25 °C Ag | Ag⁺ 0,25 M (V = 1,0 L) ∥ Ni²⁺ 0,15 M (V = 1,0 L) | Ni ha funzionato erogando una corrente costante per 2 ore e 10 minuti e la massa del catodo è aumentata di 12,5 g. Calcolare: a) l'intensità della corrente erogata; b) la diminuzione della f.e.m.; c) la variazione di massa dell'anodo. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.28c": {
   "t": "Problema 6.28 – Pila Ag/Ni. La pila a 25 °C Ag | Ag⁺ 0,25 M (V = 1,0 L) ∥ Ni²⁺ 0,15 M (V = 1,0 L) | Ni ha funzionato erogando una corrente costante per 2 ore e 10 minuti e la massa del catodo è aumentata di 12,5 g. Calcolare: a) l'intensità della corrente erogata; b) la diminuzione della f.e.m.; c) la variazione di massa dell'anodo. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.29": {
   "t": "Problema 6.29 – Pila a concentrazione di solfato di rame. Calcolare la f.e.m. a 25 °C della pila Cu | CuSO₄ 0,012 M (V = 1,0 L) ∥ CuSO₄ 0,50 M (V = 0,20 L) | Cu e calcolare le concentrazioni degli ioni rame a pila scarica. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.30": {
   "t": "Problema 6.30 – Pila Fe³⁺/Fe²⁺ e Ag. Calcolare la f.e.m. a 25 °C della pila Pt | Fe²⁺ 0,25 M, Fe³⁺ 0,75 M (V = 1,0 L) ∥ Ag⁺ 0,085 M (V = 0,25 L) | Ag e calcolare le concentrazioni delle specie ioniche presenti nelle semicelle a pila scarica. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.31a": {
   "t": "Problema 6.31 – Pila Zn/Cu non standard. Si considera la pila Zn | Zn²⁺ 0,010 M (V = 1,0 L) ∥ Cu²⁺ 0,50 M (V = 0,50 L) | Cu. a) Scrivere le semireazioni, la reazione complessiva e calcolare la f.e.m. a 25 °C. b) Calcolare la costante di equilibrio della reazione complessiva e dire che cosa implica per le concentrazioni a pila scarica. c) Calcolare per quanto tempo può funzionare erogando 250 mA (supponendo gli elettrodi metallici in eccesso). [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.31b": {
   "t": "Problema 6.31 – Pila Zn/Cu non standard. Si considera la pila Zn | Zn²⁺ 0,010 M (V = 1,0 L) ∥ Cu²⁺ 0,50 M (V = 0,50 L) | Cu. a) Scrivere le semireazioni, la reazione complessiva e calcolare la f.e.m. a 25 °C. b) Calcolare la costante di equilibrio della reazione complessiva e dire che cosa implica per le concentrazioni a pila scarica. c) Calcolare per quanto tempo può funzionare erogando 250 mA (supponendo gli elettrodi metallici in eccesso). [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.31c": {
   "t": "Problema 6.31 – Pila Zn/Cu non standard. Si considera la pila Zn | Zn²⁺ 0,010 M (V = 1,0 L) ∥ Cu²⁺ 0,50 M (V = 0,50 L) | Cu. a) Scrivere le semireazioni, la reazione complessiva e calcolare la f.e.m. a 25 °C. b) Calcolare la costante di equilibrio della reazione complessiva e dire che cosa implica per le concentrazioni a pila scarica. c) Calcolare per quanto tempo può funzionare erogando 250 mA (supponendo gli elettrodi metallici in eccesso). [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.32a": {
   "t": "Problema 6.32 – Pila a concentrazione di argento. Si considera la pila Ag | Ag⁺ 0,0010 M ∥ Ag⁺ 0,10 M | Ag con V = 1,0 L in entrambe le semicelle. a) Calcolare E° e E della pila e individuare anodo e catodo. b) Dire verso quale valore tendono le concentrazioni a pila scarica. c) Spiegare perché una pila può funzionare anche con E° = 0. → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.32b": {
   "t": "Problema 6.32 – Pila a concentrazione di argento. Si considera la pila Ag | Ag⁺ 0,0010 M ∥ Ag⁺ 0,10 M | Ag con V = 1,0 L in entrambe le semicelle. a) Calcolare E° e E della pila e individuare anodo e catodo. b) Dire verso quale valore tendono le concentrazioni a pila scarica. c) Spiegare perché una pila può funzionare anche con E° = 0. → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.32c": {
   "t": "Problema 6.32 – Pila a concentrazione di argento. Si considera la pila Ag | Ag⁺ 0,0010 M ∥ Ag⁺ 0,10 M | Ag con V = 1,0 L in entrambe le semicelle. a) Calcolare E° e E della pila e individuare anodo e catodo. b) Dire verso quale valore tendono le concentrazioni a pila scarica. c) Spiegare perché una pila può funzionare anche con E° = 0. → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.33a": {
   "t": "Problema 6.33 – Pila redox con Pt. Si considera la pila Pt | Fe²⁺ 0,10 M, Fe³⁺ 0,50 M ∥ Cu²⁺ 0,20 M | Cu con V = 1,0 L in entrambe le semicelle. a) Individuare catodo e anodo con i potenziali di riduzione e calcolare la f.e.m. b) Scrivere la reazione complessiva. Dopo 30 minuti con I = 0,500 A, calcolare la massa di rame passata in soluzione e le nuove concentrazioni. c) Dire come cambia la f.e.m. dopo questo funzionamento, senza ricalcolarla. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Ora rispondi al punto a). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.33b": {
   "t": "Problema 6.33 – Pila redox con Pt. Si considera la pila Pt | Fe²⁺ 0,10 M, Fe³⁺ 0,50 M ∥ Cu²⁺ 0,20 M | Cu con V = 1,0 L in entrambe le semicelle. a) Individuare catodo e anodo con i potenziali di riduzione e calcolare la f.e.m. b) Scrivere la reazione complessiva. Dopo 30 minuti con I = 0,500 A, calcolare la massa di rame passata in soluzione e le nuove concentrazioni. c) Dire come cambia la f.e.m. dopo questo funzionamento, senza ricalcolarla. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Ora rispondi al punto b). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-P6.33c": {
   "t": "Problema 6.33 – Pila redox con Pt. Si considera la pila Pt | Fe²⁺ 0,10 M, Fe³⁺ 0,50 M ∥ Cu²⁺ 0,20 M | Cu con V = 1,0 L in entrambe le semicelle. a) Individuare catodo e anodo con i potenziali di riduzione e calcolare la f.e.m. b) Scrivere la reazione complessiva. Dopo 30 minuti con I = 0,500 A, calcolare la massa di rame passata in soluzione e le nuove concentrazioni. c) Dire come cambia la f.e.m. dopo questo funzionamento, senza ricalcolarla. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Ora rispondi al punto c). → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "b6-D6.1": {
   "t": "Perché K dipende solo dalla temperatura mentre Q dipende dalle concentrazioni del momento? Come usi il confronto fra Q e K per prevedere il verso della reazione?"
  },
  "b6-D6.2": {
   "t": "Spiega con il principio di Le Châtelier, e con Q e K, gli effetti di variazioni di concentrazione, volume e temperatura su un equilibrio gassoso. Quando una variazione di volume non ha alcun effetto?"
  },
  "b6-D6.3": {
   "t": "Che differenza c'è fra solubilità e prodotto di solubilità? Perché due sali con lo stesso Kps possono avere solubilità diversa?"
  },
  "b6-D6.4": {
   "t": "Quale ruolo ha il ponte salino in una pila? Che cosa succederebbe senza?"
  },
  "b6-D6.5": {
   "t": "Come si collega la f.e.m. di una pila alla costante di equilibrio della reazione complessiva? Perché una pila scarica ha E = 0?"
  },
  "ex-C-30012026-1": {
   "t": "Calcolare la f.e.m. a 25 °C della seguente pila e la polarità: Co | Co²⁺ 0,20 M (V₁ = 0,5 L) ∥ Ni²⁺ 0,40 M (V₂ = 0,1 L) | Ni. Determinare, inoltre, le concentrazioni nelle due semicelle a pila scarica e la carica erogata. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "ex-C-30012026-3": {
   "t": "Alla temperatura di 700 °C la K della reazione C(s) + H₂O(g) ⇌ H₂(g) + CO(g) vale 10,5. In un recipiente di volume 10 L vengono posti 1,5 mol di carbonio, 1,2 mol di acqua, 1 mol di H₂ e 1,2 mol di CO e la temperatura portata a 700 °C. Si valuti: 1) se si raggiunge l'equilibrio e la corrispondente pressione totale e composizione (% volumetriche) della miscela gassosa finale; 2) cosa accade a seguito di un aumento del volume a parità di temperatura, giustificandone la risposta. → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "ex-C-08022023-3": {
   "t": "Calcolare la f.e.m. a 25 °C della seguente pila: Pt, H₂ 1 atm | HA 0,2 M (V = 0,1 L) ∥ Fe²⁺ 0,2 M, Fe³⁺ 0,1 M (V = 1 L) | Pt, dove HA è un acido con Ka = 1,6·10⁻⁴. Calcolare inoltre il pH nella semicella di sinistra a pila scarica. [Potenziali standard usati negli appunti (p. 255): Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ (acido) +1,085 V. All'esame si usa la tabella del corso.] → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  },
  "ex-C-08022023-4": {
   "t": "Alla temperatura di 750 °C la Kp della reazione CH₄(g) + H₂O(g) ⇌ 3 H₂(g) + CO(g) vale 3,1·10³. In un recipiente inizialmente vuoto, di volume 10 L, vengono introdotte 1 mol di CH₄ e 1 mol di H₂O. Calcolare la pressione e la composizione della miscela gassosa all'equilibrio. Calcolare inoltre la composizione e la pressione all'equilibrio se il volume viene portato a 25 L alla stessa temperatura. → Lo svolgimento calcolato è in Visuale › Esercizi svolti."
  }
 }
});
