/* Fisica generale I · Che cosa è stato fatto a lezione (23/09–11/12/2026) ed esercizi nati dalle lezioni.
 * Fonte: "Meccanica. Dalle misure ai sistemi di punti", v0.2 del 15/12/2026, libro scritto da un'IA a partire da registrazioni e
 * appunti delle lezioni (https://github.com/arizzi/libro-meccanica/tree/v0.2); l'appendice B riporta il registro ufficiale.
 * Il libro non ha una licenza: qui ci sono solo date, argomenti e numeri di pagina. Testi, dati e svolgimenti degli esercizi
 * bN-L… e delle domande bN-T… sono scritti da noi, sullo stesso argomento; ogni risultato è ricalcolato in modo indipendente in
 * tests/lezioni_fisica_test.js. Da caricare dopo tutti i blocchi di fisica. */

/* ---------- Blocco 1 ---------- */
SITO.aggiungi('fisica', 'b1', {
 voci: [
  { id: 'b1-T1', label: 'Teoria dalle lezioni 1 · prodotto scalare', pg: 'libro delle lezioni p. 30', typ: 'ra', u: 'c1-3' },
  { id: 'b1-L1', label: 'Dalle lezioni 1 · diagonale e spigolo di una scatola', pg: 'libro delle lezioni p. 31', typ: 'l', u: 'c1-3' },
  { id: 'b1-L2', label: 'Dalle lezioni 2 · frenata dietro un trattore', pg: 'libro delle lezioni p. 42', typ: 'l', u: 'c2-5' },
  { id: 'b1-L3', label: 'Dalle lezioni 3 · la tegola davanti alla finestra', pg: 'libro delle lezioni p. 44', typ: 'l', u: 'c2-3' },
  { id: 'b1-L4', label: 'Dalle lezioni 4 · un treno frena, l\'altro parte', pg: 'libro delle lezioni p. 45', typ: 'l', u: 'c2-5' },
  { id: 'b1-L5', label: 'Dalle lezioni 5 · lo spazzaneve', pg: 'libro delle lezioni p. 46', typ: 'l', u: 'c2-2' },
  { id: 'b1-L6', label: 'Dalle lezioni 6 · accelerazione inversamente proporzionale a v', pg: 'libro delle lezioni p. 40', typ: 'l', u: 'c2-2' }
 ],
 quesiti: {
  'b1-L1': { t: 'Una scatola ha gli spigoli lunghi 1 m, 2 m e 2 m. Che angolo forma la diagonale interna con lo spigolo da 1 m che parte dallo stesso vertice?', o: ['a) 70,5°', 'b) 19,5°', 'c) 45,0°', 'd) 54,7°'], a: 0, f: 'Spigolo (1, 0, 0), diagonale (1, 2, 2) di modulo √(1 + 4 + 4) = 3. Il prodotto scalare vale 1 = 1·3·cos θ, quindi cos θ = 1/3 e θ = 70,5°. Per un cubo sarebbe cos θ = 1/√3, cioè 54,7°.' },
  'b1-L2': { t: 'Un\'auto a 90 km/h trova davanti a sé un trattore che va nello stesso verso a 36 km/h costanti. L\'auto frena subito a 5 m/s². Quanto deve essere, come minimo, la distanza iniziale perché non lo tocchi?', o: ['a) 45,0 m', 'b) 52,5 m', 'c) 62,5 m', 'd) 22,5 m'], a: 3, f: 'Il distacco è minimo quando le due velocità sono uguali, non quando l\'auto si ferma. Nel riferimento del trattore l\'auto arriva a 25 − 10 = 15 m/s e deve perderli tutti: d = 15²/(2·5) = 22,5 m. Con 62,5 m si sarebbe calcolato l\'arresto completo, come se il trattore fosse fermo.' },
  'b1-L3': { t: 'Una tegola si stacca da ferma dal tetto e passa davanti a una finestra alta 1,50 m in 0,150 s. A che altezza sopra il bordo superiore della finestra è il tetto?', o: ['a) 5,10 m', 'b) 4,37 m', 'c) 3,71 m', 'd) 5,87 m'], a: 1, f: 'Davanti alla finestra la velocità media è 1,50/0,150 = 10 m/s ed è la velocità a metà del tempo. Al bordo superiore v = 10 − 9,81·0,075 = 9,26 m/s, quindi h = v²/(2g) = 4,37 m. 5,87 m è la distanza dal bordo inferiore; 5,10 m si ottiene usando i 10 m/s come velocità al bordo superiore.' },
  'b1-L4': { t: 'Un treno a 24 m/s frena con decelerazione costante: da solo si fermerebbe in 480 m. A 300 m davanti a lui, sullo stesso binario, un altro treno fermo parte in quell\'istante nello stesso verso. Qual è l\'accelerazione minima del secondo treno per non essere raggiunto?', o: ['a) 0,24 m/s²', 'b) 0,36 m/s²', 'c) 0,60 m/s²', 'd) 0,96 m/s²'], a: 1, f: 'Decelerazione del primo: b = 24²/(2·480) = 0,60 m/s². La velocità relativa parte da 24 m/s e cala con accelerazione a + b: deve annullarsi entro 300 m, quindi 24²/(2(a + b)) = 300, a + b = 0,96 e a = 0,36 m/s². Nel caso limite i due grafici x(t) sono tangenti.' },
  'b1-L5': { t: 'Nevica da 2 ore con ritmo costante quando parte uno spazzaneve, la cui velocità è inversamente proporzionale allo spessore della neve. Nella prima ora percorre 8 km. Quanta strada fa nella seconda ora, se continua a nevicare?', o: ['a) 5,33 km', 'b) 6,00 km', 'c) 8,00 km', 'd) 5,68 km'], a: 3, f: 'Con t in ore dall\'inizio della nevicata, lo spessore cresce come t e v = K/t. Strada tra t₁ e t₂: K ln(t₂/t₁). Prima ora: K ln(3/2) = 8 km, quindi K = 19,7 km. Seconda ora: K ln(4/3) = 5,68 km. Non basta il rapporto delle velocità: bisogna integrare.' },
  'b1-L6': { t: 'Un punto si muove in linea retta con a = k/v, k = 20 m²/s³. A t = 0 ha velocità 10 m/s. Quanta strada percorre prima di arrivare a 20 m/s?', o: ['a) 75 m', 'b) 113 m', 'c) 117 m', 'd) 150 m'], a: 2, f: 'Da v dv = k dt: v² = v₀² + 2kt, e servono 7,5 s. Per lo spazio conviene a = v dv/dx: v² dv = k dx, quindi x = (v³ − v₀³)/(3k) = 7000/60 = 117 m. La media (10 + 20)/2 · 7,5 = 113 m è sbagliata perché l\'accelerazione non è costante.' }
 },
 testi: {
  'b1-T1': { t: 'Dai le due espressioni del prodotto scalare. Come si usano insieme per trovare un angolo, una proiezione e per riconoscere due vettori perpendicolari?' }
 },
 risposte: {
  'b1-T1': 'A·B = AB cos θ (geometrica) e A·B = A_xB_x + A_yB_y + A_zB_z (con le componenti). Il risultato è un numero, non un vettore, e non cambia se si ruotano gli assi.\nAngolo: si uguagliano le due espressioni, cos θ = (A_xB_x + A_yB_y + A_zB_z)/(AB).\nProiezione di A lungo una direzione: si prende il versore n e si calcola A·n = A cos θ, con il segno.\nVettori non nulli perpendicolari: A·B = 0.\nModulo di una somma: |A + B|² = A² + B² + 2A·B, che contiene Pitagora (A·B = 0) e il teorema del coseno.\nEsempio: (4, 3) e (3, −4) hanno prodotto 12 − 12 = 0, quindi sono perpendicolari.'
 }
});

/* ---------- Blocco 2 ---------- */
SITO.aggiungi('fisica', 'b2', {
 voci: [
  { id: 'b2-T1', label: 'Teoria dalle lezioni 1 · ascissa curvilinea', pg: 'libro delle lezioni p. 47', typ: 'ra', u: 'c3-4' },
  { id: 'b2-L1', label: 'Dalle lezioni 1 · due cannoni uguali, uno sulla scogliera', pg: 'libro delle lezioni p. 62', typ: 'l', u: 'c3-2' },
  { id: 'b2-L2', label: 'Dalle lezioni 2 · punizione tesa sopra la barriera', pg: 'libro delle lezioni p. 64', typ: 'l', u: 'c3-2' },
  { id: 'b2-L3', label: 'Dalle lezioni 3 · il dardo e la noce di cocco', pg: 'libro delle lezioni p. 66', typ: 'l', u: 'c3-2' },
  { id: 'b2-L4', label: 'Dalle lezioni 4 · lancio in alto su un vagone che frena', pg: 'libro delle lezioni p. 68', typ: 'l', u: 'c3-5' },
  { id: 'b2-L5', label: 'Dalle lezioni 5 · passaggio nel rugby', pg: 'libro delle lezioni p. 69', typ: 'l', u: 'c3-5' },
  { id: 'b2-L6', label: 'Dalle lezioni 6 · angolo tra velocità e accelerazione in curva', pg: 'libro delle lezioni p. 57', typ: 'l', u: 'c3-4' }
 ],
 quesiti: {
  'b2-L1': { t: 'Un forte in cima a una scogliera alta 80 m e una nave hanno cannoni uguali, che sparano a 100 m/s con l\'alzo che si vuole. La nave si avvicina. Quanto è larga la fascia di mare in cui il forte può già colpirla ma lei non può ancora colpire il forte? (g = 9,81 m/s², senza aria)', o: ['a) 160 m', 'b) 77 m', 'c) 320 m', 'd) 83 m'], a: 0, f: 'Gittata massima con dislivello: dall\'alto R = v₀√(v₀² + 2gh)/g = 1096 m, dal basso R′ = v₀√(v₀² − 2gh)/g = 936 m. La fascia è larga 160 m. In piano sarebbe 1019 m per tutti e due: 77 m li guadagna il forte e 83 m li perde la nave.' },
  'b2-L2': { t: 'Un pallone parte da terra a 18 m dalla porta. A metà strada deve passare ad almeno 1,90 m di altezza, e in porta ad al più 2,44 m. Qual è la massima componente orizzontale della velocità che lo permette? (senza aria)', o: ['a) 14,5 m/s', 'b) 25,5 m/s', 'c) 34,2 m/s', 'd) 24,2 m/s'], a: 3, f: 'Se la barriera si supera al tempo t, la porta si raggiunge a 2t. Con y₁ = v_y t − gt²/2 e y₂ = 2v_y t − 2gt² si ha 2y₁ − y₂ = gt², senza v_y. Il tempo è minimo quando y₁ è il più basso e y₂ il più alto: gt² = 3,80 − 2,44 = 1,36 m, t = 0,372 s, v_x = 9/0,372 = 24,2 m/s.' },
  'b2-L3': { t: 'Una noce di cocco è su un ramo a 7,0 m di altezza. Da terra, a 24 m di distanza orizzontale dal ramo, si lancia un dardo mirando dritto alla noce, che si stacca nello stesso istante. Qual è la velocità minima del dardo per colpirla prima che tocchi terra?', o: ['a) 29,6 m/s', 'b) 20,9 m/s', 'c) 20,1 m/s', 'd) 11,7 m/s'], a: 1, f: 'Dardo e noce hanno la stessa accelerazione g: rispetto alla noce il dardo va dritto, a velocità v₀, e percorre √(24² + 7²) = 25 m in t = 25/v₀. La noce tocca terra dopo √(2·7/g) = 1,19 s, quindi v₀ > 25/1,19 = 20,9 m/s. 20,1 m/s si ottiene usando solo la distanza orizzontale.' },
  'b2-L4': { t: 'Su un vagone scoperto che va a 8 m/s un passeggero lancia una pallina verso l\'alto a 6 m/s rispetto a sé. In quell\'istante il vagone comincia a frenare a 1,5 m/s². Quando la pallina torna alla quota di lancio, dove si trova rispetto alla mano? (senza aria)', o: ['a) esattamente nella mano', 'b) 1,12 m più avanti', 'c) 9,79 m più avanti', 'd) 1,12 m più indietro'], a: 1, f: 'La pallina torna alla stessa quota dopo t = 2·6/9,81 = 1,22 s e in orizzontale continua a 8 m/s. La mano, che frena, resta indietro di at²/2 = 0,75·1,50 = 1,12 m. Se il vagone andasse a velocità costante, la pallina ricadrebbe nella mano a qualunque velocità. 9,79 m è la strada fatta rispetto al suolo.' },
  'b2-L5': { t: 'Una giocatrice di rugby corre a 8 m/s e lancia il pallone a 10 m/s rispetto a sé, in modo che visto dal campo si muova esattamente di lato. La compagna lo prende 9 m più in là, di lato. Di quanto è rimasto indietro il pallone rispetto alla giocatrice che lo ha lanciato e che continua a correre? (si guarda solo il moto orizzontale)', o: ['a) 15,0 m', 'b) 7,2 m', 'c) 9,0 m', 'd) 12,0 m'], a: 3, f: 'Visto dal campo il pallone non avanza: rispetto alla giocatrice deve andare all\'indietro a 8 m/s. Resta una velocità laterale √(10² − 8²) = 6 m/s, quindi il volo dura 9/6 = 1,5 s, in cui lei avanza di 8·1,5 = 12 m.' },
  'b2-L6': { t: 'Un\'auto entra a 10 m/s in una curva a quarto di cerchio di raggio 80 m e la percorre aumentando la velocità di 1,5 m/s ogni secondo. Alla fine della curva, che angolo formano velocità e accelerazione?', o: ['a) 90,0°', 'b) 75,9°', 'c) 14,1°', 'd) 72,3°'], a: 1, f: 'Tratto percorso: s = π·80/2 = 125,7 m. v² = 10² + 2·1,5·125,7 = 477 m²/s², quindi aₙ = v²/R = 5,96 m/s², con aₜ = 1,5 m/s². tan β = aₙ/aₜ = 3,97 e β = 75,9°. Sarebbe 90° solo con velocità di modulo costante.' }
 },
 testi: {
  'b2-T1': { t: 'Che cos\'è l\'ascissa curvilinea s(t)? Che cosa dicono ds/dt e d²s/dt², e che cosa manca rispetto al vettore accelerazione?' }
 },
 risposte: {
  'b2-T1': 's è la posizione misurata lungo la traiettoria, con un\'origine e un verso scelti: come i chilometri su una strada. Per una strada nota basta un solo numero.\nds/dt è la velocità lungo la traiettoria: il suo valore assoluto è il modulo del vettore v, che è sempre tangente.\nd²s/dt² è solo la componente tangenziale aₜ dell\'accelerazione: dice quanto cambia il modulo della velocità.\nManca la parte dovuta alla direzione che cambia: aₙ = v²/ρ, verso l\'interno della curva. Quindi |a| = √(aₜ² + v⁴/ρ²).\nEsempio: in curva a 20 m/s costanti con ρ = 100 m, d²s/dt² = 0 ma |a| = 4 m/s².'
 }
});

/* ---------- Blocco 3 ---------- */
SITO.aggiungi('fisica', 'b3', {
 voci: [
  { id: 'b3-T1', label: 'Teoria dalle lezioni 1 · molle in serie e in parallelo', pg: 'libro delle lezioni p. 97', typ: 'ra', u: 'c4-3' },
  { id: 'b3-T2', label: 'Teoria dalle lezioni 2 · forze fondamentali e forze dei problemi', pg: 'libro delle lezioni p. 76', typ: 'ra', u: 'c4-3' },
  { id: 'b3-L1', label: 'Dalle lezioni 1 · blocco su un cuneo libero: accelerazione del cuneo', pg: 'libro delle lezioni p. 117', typ: 'l', u: 'c4-5' },
  { id: 'b3-L2', label: 'Dalle lezioni 2 · blocco su un cuneo libero: direzione vista da terra', pg: 'libro delle lezioni p. 121', typ: 'l', u: 'c4-5' },
  { id: 'b3-L3', label: 'Dalle lezioni 3 · due molle in serie', pg: 'libro delle lezioni p. 97', typ: 'l', u: 'c4-3' },
  { id: 'b3-L4', label: 'Dalle lezioni 4 · molla tagliata a metà', pg: 'libro delle lezioni p. 97', typ: 'l', u: 'c4-3' }
 ],
 quesiti: {
  'b3-L1': { t: 'Un blocco di massa m scivola senza attrito su un cuneo di massa M = 3m, inclinato di 30° e libero di scorrere su un piano orizzontale liscio. Quanto vale l\'accelerazione del cuneo?', o: ['a) 4,25 m/s²', 'b) 1,42 m/s²', 'c) 1,31 m/s²', 'd) 4,91 m/s²'], a: 2, f: 'Per il cuneo N sin α = MA. Per il blocco, perpendicolarmente alla faccia: N = m(g cos α − A sin α), perché il cuneo si sposta. Eliminando N: A = mg sin α cos α/(M + m sin²α) = 9,81·0,433/3,25 = 1,31 m/s². Con N = mg cos α, che vale solo per il cuneo fermo, verrebbe 1,42 m/s².' },
  'b3-L2': { t: 'Un blocco di massa m scivola su un cuneo di massa 3m, inclinato di 30° e libero di scorrere su un piano orizzontale: tutto è liscio e fermo all\'inizio. Vista da terra, la traiettoria del blocco è una retta. Che angolo forma con l\'orizzontale?', o: ['a) 37,6°', 'b) 30,0°', 'c) 23,4°', 'd) 45,0°'], a: 0, f: 'Se il blocco scende di h lungo la faccia, rispetto al cuneo si sposta in orizzontale di d = h/tan α. Il centro di massa non si muove in orizzontale: il cuneo arretra di md/(M + m) e il blocco avanza solo di Md/(M + m). Quindi tan β = (1 + m/M) tan α = (4/3)·0,577 = 0,770 e β = 37,6°, più ripido della faccia.' },
  'b3-L3': { t: 'Due molle di costanti 200 N/m e 300 N/m sono attaccate una di seguito all\'altra. Si appende una massa di 3,0 kg. Di quanto si allunga in tutto il sistema?', o: ['a) 14,7 cm', 'b) 9,8 cm', 'c) 24,5 cm', 'd) 5,9 cm'], a: 2, f: 'In serie la forza è la stessa in tutte e due (mg = 29,4 N) e si sommano gli allungamenti: 14,7 cm + 9,8 cm = 24,5 cm. La costante equivalente è k₁k₂/(k₁ + k₂) = 120 N/m, più piccola di entrambe. In parallelo sarebbe 500 N/m, cioè 5,9 cm.' },
  'b3-L4': { t: 'Una molla di costante k viene tagliata in due metà uguali, che poi si montano affiancate (in parallelo) per reggere lo stesso peso. Quanto vale la costante del nuovo sistema?', o: ['a) k/4', 'b) 2k', 'c) 4k', 'd) k'], a: 2, f: 'La molla intera è fatta di due metà in serie: 1/k = 2/k′, quindi ogni metà ha k′ = 2k. Affiancate, le costanti si sommano: 2k + 2k = 4k.' }
 },
 testi: {
  'b3-T1': { t: 'Ricava la costante equivalente di due molle in serie e di due in parallelo. In ciascun caso che cosa hanno in comune le due molle?' },
  'b3-T2': { t: 'Quali sono le quattro forze fondamentali? Da dove vengono la normale, l\'attrito, la tensione e la forza elastica?' }
 },
 risposte: {
  'b3-T1': 'Parallelo (affiancate): stesso allungamento x, le forze si sommano. F = k₁x + k₂x, quindi k = k₁ + k₂.\nSerie (una dopo l\'altra, molle senza massa): stessa forza F, gli allungamenti si sommano. x = F/k₁ + F/k₂, quindi 1/k = 1/k₁ + 1/k₂, cioè k = k₁k₂/(k₁ + k₂).\nControlli: in parallelo il sistema è più rigido di ogni molla, in serie più cedevole. Con k₁ molto più grande di k₂, in serie resta k ≈ k₂: si allunga solo la molla morbida.\nConseguenza: metà molla ha costante doppia.',
  'b3-T2': 'Fondamentali: gravitazionale, elettromagnetica, nucleare forte, nucleare debole.\nNormale, attrito, tensione e forza elastica non sono fondamentali: sono l\'effetto complessivo delle forze elettromagnetiche tra moltissimi atomi vicini. Per questo si descrivono con leggi empiriche (Hooke, f = μN), valide entro certi limiti.\nIl peso invece è la gravitazione, che agisce a distanza: nei problemi di meccanica è di solito l\'unica forza senza contatto.\nLe due forze nucleari contano solo a distanze dell\'ordine del nucleo.'
 }
});

/* ---------- Blocco 4 ---------- */
SITO.aggiungi('fisica', 'b4', {
 voci: [
  { id: 'b4-T1', label: 'Teoria dalle lezioni 1 · verso dell\'attrito e velocità relativa', pg: 'libro delle lezioni p. 99', typ: 'ra', u: 'c5-1' },
  { id: 'b4-L1', label: 'Dalle lezioni 1 · cassa su un nastro più veloce', pg: 'libro delle lezioni p. 99', typ: 'l', u: 'c5-1' }
 ],
 quesiti: {
  'b4-L1': { t: 'Una cassa scivola verso destra a 3 m/s su un nastro trasportatore che va anch\'esso verso destra, a 5 m/s (velocità rispetto al suolo). Che cosa fa l\'attrito dinamico sulla cassa?', o: ['a) la spinge verso sinistra e la frena', 'b) è nullo, perché vanno nello stesso verso', 'c) la spinge verso sinistra e la fa accelerare', 'd) la spinge verso destra e la fa accelerare'], a: 3, f: 'Il verso dell\'attrito dinamico è opposto alla velocità della cassa rispetto al nastro, non rispetto al suolo. Rispetto al nastro la cassa va a 3 − 5 = −2 m/s, cioè verso sinistra: l\'attrito è verso destra e la accelera fino a 5 m/s.' }
 },
 testi: {
  'b4-T1': { t: 'Come si stabilisce il verso dell\'attrito dinamico quando si muove anche la superficie d\'appoggio? L\'attrito può accelerare un corpo?' }
 },
 risposte: {
  'b4-T1': 'Conta la velocità del corpo rispetto alla superficie che tocca: v_rel = v_corpo − v_sup. L\'attrito dinamico ha modulo μ_dN e verso opposto a v_rel, non a v_corpo.\nQuindi può accelerare: una cassa ferma posata su un nastro in moto ha v_rel all\'indietro, e l\'attrito la spinge in avanti finché v_rel = 0. Da lì l\'attrito è statico, e nullo se il nastro ha velocità costante e orizzontale.\nPer il terzo principio il nastro riceve una forza uguale e opposta, che lo frena.\nL\'attrito statico non ha un verso fissato in partenza: è quello che serve a impedire lo strisciamento, e si ricava dalle equazioni.'
 }
});

/* ---------- Blocco 5 ---------- */
SITO.aggiungi('fisica', 'b5', {
 voci: [
  { id: 'b5-T1', label: 'Teoria dalle lezioni 1 · gradiente e superfici equipotenziali', pg: 'libro delle lezioni p. 157', typ: 'ra', u: 'c7-1' },
  { id: 'b5-T2', label: 'Teoria dalle lezioni 2 · lavoro vero e lavoro calcolato sul centro di massa', pg: 'libro delle lezioni p. 166', typ: 'ra', u: 'c6-4' },
  { id: 'b5-L1', label: 'Dalle lezioni 1 · l\'attrito che fa lavoro positivo', pg: 'libro delle lezioni p. 135', typ: 'l', u: 'c6-1' },
  { id: 'b5-L2', label: 'Dalle lezioni 2 · lavoro di una forza assegnata nel tempo', pg: 'libro delle lezioni p. 142', typ: 'l', u: 'c6-2' },
  { id: 'b5-L3', label: 'Dalle lezioni 3 · la liana che regge due volte e mezzo il peso', pg: 'libro delle lezioni p. 139', typ: 'l', u: 'c7-4' },
  { id: 'b5-L4', label: 'Dalle lezioni 4 · la molla e il blocco che deve fermarsi', pg: 'libro delle lezioni p. 144', typ: 'l', u: 'c7-2' },
  { id: 'b5-L5', label: 'Dalle lezioni 5 · autonomia di un\'auto elettrica', pg: 'libro delle lezioni p. 147', typ: 'l', u: 'c6-3' },
  { id: 'b5-L6', label: 'Dalle lezioni 6 · velocità di crociera che fa arrivare prima', pg: 'libro delle lezioni p. 150', typ: 'l', u: 'c6-3' },
  { id: 'b5-L7', label: 'Dalle lezioni 7 · dal distacco dalla cupola al suolo', pg: 'libro delle lezioni p. 159', typ: 'l', u: 'c7-4' },
  { id: 'b5-L8', label: 'Dalle lezioni 8 · forza dal gradiente in due dimensioni', pg: 'libro delle lezioni p. 157', typ: 'l', u: 'c7-1' },
  { id: 'b5-L9', label: 'Dalle lezioni 9 · trovare U da una forza nel piano', pg: 'libro delle lezioni p. 157', typ: 'l', u: 'c7-1' }
 ],
 quesiti: {
  'b5-L1': { t: 'Una cassa di 20 kg è appoggiata sul pianale di un camion che parte con accelerazione costante di 2,0 m/s². La cassa non scivola. Quanto lavoro fa l\'attrito sulla cassa, nel riferimento del suolo, nei primi 25 m?', o: ['a) 1000 J', 'b) 0 J', 'c) −1000 J', 'd) 4905 J'], a: 0, f: 'L\'unica forza orizzontale sulla cassa è l\'attrito statico, che la accelera: f = ma = 40 N, nel verso del moto. Nel riferimento del suolo il lavoro è 40·25 = 1000 J, positivo, pari all\'energia cinetica ½·20·10². Nel riferimento del camion la cassa è ferma e il lavoro dell\'attrito è zero.' },
  'b5-L2': { t: 'Un punto di massa 2 kg, fermo a t = 0, è soggetto alla sola forza F = (6t, 4), in newton con t in secondi. Quanto lavoro fa la forza nei primi 2 s?', o: ['a) 104 J', 'b) 36 J', 'c) 16 J', 'd) 52 J'], a: 3, f: 'Non serve la traiettoria: basta la velocità finale e il teorema dell\'energia cinetica. Impulso: (3·2², 4·2) = (12, 8) N·s, quindi v = (6, 4) m/s e W = ½·2·(36 + 16) = 52 J.' },
  'b5-L3': { t: 'Una persona si lancia da ferma appesa a una liana tesa, che si spezza se la tensione supera 2,5 volte il peso della persona. Qual è il massimo angolo iniziale con la verticale perché la liana regga anche nel punto più basso?', o: ['a) 75,5°', 'b) 90,0°', 'c) 60,0°', 'd) 41,4°'], a: 0, f: 'In basso v² = 2gL(1 − cos θ₀) e T = mg + mv²/L = mg(3 − 2cos θ₀), senza L. Da 3 − 2cos θ₀ = 2,5 viene cos θ₀ = 0,25 e θ₀ = 75,5°. Partendo dall\'orizzontale servirebbe una liana che regga 3mg: provarla da fermi con il solo peso non basta.' },
  'b5-L4': { t: 'Un blocco di 2,0 kg su un piano scabro (μ_s = 0,30, μ_d = 0,20) è attaccato a una molla orizzontale di costante 200 N/m. Lo si lascia da fermo con la molla allungata di x₀, abbastanza da farlo partire. Qual è il massimo x₀ per cui, alla prima inversione del moto, resta fermo?', o: ['a) 8,8 cm', 'b) 2,9 cm', 'c) 4,9 cm', 'd) 6,9 cm'], a: 3, f: 'Prima corsa, dall\'energia: ½k(x₀² − x₁²) = μ_d mg(x₀ + x₁), quindi x₁ = x₀ − 2μ_d mg/k, con la molla compressa di x₁. Resta fermo se kx₁ ≤ μ_s mg. Insieme: x₀ ≤ (μ_s + 2μ_d)mg/k = 0,70·19,62/200 = 6,9 cm. Con x₀ sotto μ_s mg/k = 2,9 cm non partirebbe nemmeno.' },
  'b5-L5': { t: 'Su un\'auto elettrica agiscono, in piano, una resistenza costante di 150 N e una resistenza dell\'aria cv² con c = 0,40 N·s²/m². La batteria dà alle ruote 50 kWh. Quanta strada fa a 108 km/h costanti?', o: ['a) 706 km', 'b) 353 km', 'c) 500 km', 'd) 1200 km'], a: 1, f: 'A velocità costante il motore spinge quanto le resistenze: F = 150 + 0,40·30² = 510 N. L\'energia è F·d, quindi d = 50·3,6·10⁶/510 = 353 km. Contando solo l\'aria verrebbero 500 km, solo la parte costante 1200 km.' },
  'b5-L6': { t: 'Su un\'auto elettrica agiscono, in piano, una resistenza costante di 150 N e una resistenza dell\'aria cv² con c = 0,40 N·s²/m². In un viaggio lungo, con tante soste, le colonnine ricaricano a 50 kW. A che velocità costante conviene guidare per rendere minimo il tempo totale, guida più ricarica? (si trascurano le perdite)', o: ['a) 143 km/h', 'b) 113 km/h', 'c) 227 km/h', 'd) 180 km/h'], a: 0, f: 'Tempo per metro: 1/v di guida più F/P = (150 + cv²)/P di ricarica. La derivata è zero quando 1/v² = 2cv/P, cioè v³ = P/(2c) = 62 500 m³/s³: v = 39,7 m/s = 143 km/h. La resistenza costante fa perdere tempo ma non sposta il minimo. È un conto di fisica: i limiti di velocità restano.' },
  'b5-L7': { t: 'Una pallina scivola da ferma, senza attrito, dalla cima di una cupola semisferica di raggio 3,0 m appoggiata a terra. A che distanza dal centro della cupola tocca terra?', o: ['a) 2,24 m', 'b) 4,24 m', 'c) 3,37 m', 'd) 3,00 m'], a: 2, f: 'Si stacca quando N = 0: mg cos θ = mv²/R con v² = 2gR(1 − cos θ), quindi cos θ = 2/3. Lì è a 2,00 m di altezza e a R sin θ = 2,24 m dal centro, con v = √(2gR/3) = 4,43 m/s inclinata di 48,2° sotto l\'orizzontale. Poi cade come un proiettile: 2,00 = 3,30t + 4,905t² dà t = 0,385 s e x = 2,24 + 2,95·0,385 = 3,37 m.' },
  'b5-L8': { t: 'L\'energia potenziale di un punto nel piano è U(x, y) = 3x² + 2xy (U in J, x e y in m). Quale forza agisce sul punto in (1 m, 2 m)?', o: ['a) (−6, −2) N', 'b) (−10, −2) N', 'c) (−2, −10) N', 'd) (10, 2) N'], a: 1, f: 'F = −∇U: si deriva rispetto a una variabile tenendo ferma l\'altra. ∂U/∂x = 6x + 2y = 10 e ∂U/∂y = 2x = 2, quindi F = (−10, −2) N. La forza è perpendicolare alla linea U = costante che passa per il punto e punta dove U diminuisce.' },
  'b5-L9': { t: 'Una forza nel piano vale F = (2xy, x²), in unità SI. Quale energia potenziale le corrisponde?', o: ['a) U = −2x²y', 'b) nessuna: non è conservativa', 'c) U = x²y', 'd) U = −x²y'], a: 3, f: 'Serve F = −∇U. Con U = −x²y: −∂U/∂x = 2xy e −∂U/∂y = x². Controllo rapido: le derivate incrociate ∂F_x/∂y = 2x e ∂F_y/∂x = 2x sono uguali, quindi la forza è conservativa.' }
 },
 testi: {
  'b5-T1': { t: 'Come si ricava la forza da U in più dimensioni? Perché è perpendicolare alle superfici equipotenziali?' },
  'b5-T2': { t: 'Che differenza c\'è tra il lavoro delle forze su un sistema e il prodotto della risultante per lo spostamento del centro di massa? Fai un esempio in cui uno è zero e l\'altro no.' }
 },
 risposte: {
  'b5-T1': 'F = −∇U, cioè F_x = −∂U/∂x, F_y = −∂U/∂y, F_z = −∂U/∂z. Nella derivata parziale si varia una sola coordinata e si tengono ferme le altre.\nPer uno spostamento qualsiasi dU = ∇U·dr. Lungo una superficie equipotenziale dU = 0, quindi ∇U (e la forza) è perpendicolare a ogni spostamento sulla superficie.\nIl gradiente punta dove U cresce più in fretta, la forza dalla parte opposta. Dove le equipotenziali sono più fitte la forza è più intensa.\nPeso: U = mgy, equipotenziali orizzontali, F = (0, −mg). Molla nel piano: U = ½k(x² + y²), equipotenziali circolari, F = −k(x, y), verso il centro.',
  'b5-T2': 'Lavoro vero: ogni forza si moltiplica per lo spostamento del punto dove è applicata. Contando anche le forze interne, la somma dà la variazione di tutta l\'energia cinetica: W_est + W_int = ΔK.\nIntegrale della risultante esterna sullo spostamento del centro di massa: dà solo ΔK_cm = Δ(½Mv_cm²). Non è un lavoro, è la seconda legge del centro di massa integrata.\nEsempio: una pattinatrice si spinge da una parete. La mano non si sposta mentre spinge, quindi la parete fa lavoro zero, ma la sua forza per lo spostamento del centro di massa vale ½Mv_cm². L\'energia viene dai muscoli, cioè dalle forze interne.\nPer un punto materiale, o un corpo rigido che trasla, le due cose coincidono.'
 }
});

/* ---------- Blocco 6 ---------- */
SITO.aggiungi('fisica', 'b6', {
 voci: [
  { id: 'b6-T1', label: 'Teoria dalle lezioni 1 · equazione generale della massa variabile', pg: 'libro delle lezioni p. 191', typ: 'ra', u: 'c8-4' },
  { id: 'b6-T2', label: 'Teoria dalle lezioni 2 · centro di massa con l\'integrale', pg: 'libro delle lezioni p. 105', typ: 'ra', u: 'c8-1' },
  { id: 'b6-L1', label: 'Dalle lezioni 1 · centro di massa di un quarto di anello', pg: 'libro delle lezioni p. 106', typ: 'l', u: 'c8-1' },
  { id: 'b6-L2', label: 'Dalle lezioni 2 · centro di massa di un quarto di disco', pg: 'libro delle lezioni p. 105', typ: 'l', u: 'c8-1' },
  { id: 'b6-L3', label: 'Dalle lezioni 3 · getto d\'acqua che rimbalza su una lastra', pg: 'libro delle lezioni p. 192', typ: 'l', u: 'c8-4' },
  { id: 'b6-L4', label: 'Dalle lezioni 4 · sabbia su un nastro trasportatore', pg: 'libro delle lezioni p. 191', typ: 'l', u: 'c8-4' }
 ],
 quesiti: {
  'b6-L1': { t: 'Un filo omogeneo è piegato a quarto di circonferenza di raggio R. A che distanza dal centro della circonferenza si trova il suo centro di massa?', o: ['a) 0,90R', 'b) 0,45R', 'c) 0,64R', 'd) 0,71R'], a: 0, f: 'Con dm = (2M/π)dθ: x_cm = (2/π)∫R cos θ dθ tra 0 e π/2 = 2R/π, e lo stesso per y_cm. La distanza è √2·2R/π = 0,90R. 0,64R è la singola coordinata, ed è anche la distanza dal centro per il semianello.' },
  'b6-L2': { t: 'Una lamina omogenea ha la forma di un quarto di disco di raggio R. A che distanza dal centro del disco si trova il suo centro di massa?', o: ['a) 0,50R', 'b) 0,90R', 'c) 0,60R', 'd) 0,42R'], a: 2, f: 'Si affetta in archi sottili di raggio r: ognuno ha massa proporzionale a r dr e centro di massa a coordinate 2r/π. x_cm = ∫(2r/π)r dr/∫r dr = (2/π)(2R/3) = 4R/(3π) = 0,42R, come nel semidisco. Lo stesso per y_cm, quindi la distanza è √2·4R/(3π) = 0,60R.' },
  'b6-L3': { t: 'Un getto d\'acqua di 3,0 kg/s colpisce perpendicolarmente una lastra ferma a 12 m/s e ne rimbalza indietro a 4,0 m/s. Che forza esercita sulla lastra?', o: ['a) 24 N', 'b) 48 N', 'c) 12 N', 'd) 36 N'], a: 1, f: 'In un secondo 3,0 kg d\'acqua passano da +12 a −4 m/s: la quantità di moto cambia di 3,0·16 = 48 kg·m/s ogni secondo, quindi la forza è 48 N. Se l\'acqua scorresse via lungo la lastra, senza rimbalzare, sarebbero 36 N.' },
  'b6-L4': { t: 'Su un nastro che va a 2,0 m/s cadono in verticale 5,0 kg di sabbia al secondo. Che potenza in più deve dare il motore per tenere costante la velocità del nastro?', o: ['a) 40 W', 'b) 5 W', 'c) 10 W', 'd) 20 W'], a: 3, f: 'La sabbia arriva con velocità orizzontale nulla: con v costante, F = (dm/dt)v = 10 N e P = Fv = 20 W. L\'energia cinetica della sabbia cresce solo di ½·5,0·2,0² = 10 W: l\'altra metà si perde nello strisciamento, finché la sabbia non prende la velocità del nastro.' }
 },
 testi: {
  'b6-T1': { t: 'Ricava l\'equazione del moto di un corpo la cui massa cambia, valida sia se la massa entra sia se esce. Ritrova il razzo e il corpo che raccoglie massa ferma.' },
  'b6-T2': { t: 'Come si calcola il centro di massa di un corpo continuo? Fallo per un semianello e, usando quel risultato, per un semidisco.' }
 },
 risposte: {
  'b6-T1': 'Al tempo t: corpo m con velocità v, più una massetta dm con velocità u (nello stesso riferimento) che sta per unirsi. Al tempo t + dt: massa m + dm con velocità v + dv.\nBilancio: (m + dm)(v + dv) − (mv + u dm) = F dt. Trascurando dm·dv:\nm dv/dt = F + (dm/dt)(u − v).\nConta la velocità relativa u − v della massa scambiata. Vale anche se la massa esce: basta dm/dt < 0, con u la velocità della massa appena uscita.\nRazzo: u − v = −w (gas all\'indietro con velocità relativa w), dm/dt < 0: la spinta è w|dm/dt|, in avanti.\nMassa raccolta da ferma: u = 0, quindi m dv/dt + v dm/dt = F, cioè d(mv)/dt = F. Senza forze esterne mv resta costante: è il caso dell\'astronave nella polvere del compitino del 13/02/2026.\nAttenzione: F = d(mv)/dt non vale sempre, ma solo quando u = 0.',
  'b6-T2': 'x_cm = (1/M)∫x dm, e lo stesso per y. Si sceglie un pezzetto dm di cui si conosce la posizione e si scrive dm con la densità. La simmetria elimina una coordinata.\nSemianello di raggio R: dm = (M/π)dθ, y = R sin θ. y_cm = (R/π)∫sin θ dθ tra 0 e π = 2R/π = 0,637R.\nSemidisco: si divide in semianelli di raggio r e spessore dr, con dm = (2M/R²)r dr e centro di massa a 2r/π. y_cm = (4/(πR²))∫r² dr tra 0 e R = 4R/(3π) = 0,424R.\nControllo: il semidisco ha massa anche vicino al centro, quindi il suo centro di massa è più basso. Per il semianello il punto cade fuori dal materiale: è normale.'
 }
});

/* ---------- Blocco 7 ---------- */
SITO.aggiungi('fisica', 'b7', {
 voci: [
  { id: 'b7-T1', label: 'Teoria dalle lezioni 1 · momento d\'inerzia del cilindro cavo', pg: 'libro delle lezioni p. 201', typ: 'ra', u: 'c9-2' },
  { id: 'b7-T2', label: 'Teoria dalle lezioni 2 · le rotazioni finite non si scambiano', pg: 'libro delle lezioni p. 198', typ: 'ra', u: 'c9-1' },
  { id: 'b7-L1', label: 'Dalle lezioni 1 · cilindro cavo a parete spessa', pg: 'libro delle lezioni p. 201', typ: 'l', u: 'c9-2' }
 ],
 quesiti: {
  'b7-L1': { t: 'Un cilindro cavo omogeneo di 4,0 kg ha raggio interno 10 cm ed esterno 20 cm. Quanto vale il suo momento d\'inerzia rispetto al proprio asse?', o: ['a) 0,08 kg·m²', 'b) 0,16 kg·m²', 'c) 0,10 kg·m²', 'd) 0,06 kg·m²'], a: 2, f: 'I = ½M(R_i² + R_e²) = ½·4,0·(0,01 + 0,04) = 0,10 kg·m². C\'è il segno più: a parità di massa, togliere materia vicino all\'asse porta la massa più lontano. Il cilindro pieno avrebbe 0,08 kg·m², l\'anello sottile 0,16 kg·m².' }
 },
 testi: {
  'b7-T1': { t: 'Ricava il momento d\'inerzia di un cilindro cavo di raggi R_i e R_e rispetto al suo asse. Che cosa succede nei due casi limite?' },
  'b7-T2': { t: 'Perché una rotazione di 90° non si può trattare come un vettore, mentre la velocità angolare sì? Fai un esempio.' }
 },
 risposte: {
  'b7-T1': 'Si divide in gusci sottili di raggio r: dm = 2πρhr dr, tutto alla stessa distanza r dall\'asse.\nI = ∫r² dm = 2πρh∫r³ dr tra R_i e R_e = (πρh/2)(R_e⁴ − R_i⁴).\nLa massa è M = πρh(R_e² − R_i²). Poiché R_e⁴ − R_i⁴ = (R_e² − R_i²)(R_e² + R_i²):\nI = ½M(R_i² + R_e²).\nCasi limite: R_i = 0 dà il cilindro pieno, ½MR²; R_i → R_e dà l\'anello sottile, MR². L\'altezza h non compare.\nErrore tipico: scrivere il segno meno. È la sottrazione corretta solo se M è la massa del cilindro pieno, prima di fare il foro.',
  'b7-T2': 'I vettori si sommano in qualunque ordine, le rotazioni finite attorno ad assi diversi no.\nEsempio: un punto in (0, 0, 1). Prima 90° attorno a x e poi 90° attorno a z: va in (0, −1, 0) e poi in (1, 0, 0). Nell\'ordine opposto: la rotazione attorno a z lo lascia dov\'è, poi quella attorno a x lo porta in (0, −1, 0). Due arrivi diversi.\nPer angoli molto piccoli la differenza tra i due ordini è del secondo ordine e si può trascurare. Per questo dθ e ω = dθ/dt si comportano come vettori, lungo l\'asse con la regola della mano destra.\nCon un asse fisso il problema non c\'è: basta l\'angolo θ con il segno.'
 }
});

/* ---------- Registro delle lezioni ----------
 * lezioni: d data, t argomenti (parole nostre), p pagina del libro, u unità del sito.
 * unita: ricavate dalle lezioni; voci: id → [data, pagina del libro] (0 = nel registro, ma non svolto nel libro).
 * nonFatti: argomenti che nel libro non compaiono; restano sul sito perché vengono dagli appunti, dalle schede o da compiti veri. */
SITO.lezioni('fisica', {
 fonte: 'Libro delle lezioni di meccanica (v0.2)',
 url: 'https://github.com/arizzi/libro-meccanica/tree/v0.2',
 nota: 'Date e argomenti dal registro delle lezioni, dal 23/09 all\'11/12/2026 (ultima lezione prima del compitino). Le lezioni del 30/10 e del 20/11 non si sono tenute. Il libro è scritto da un\'IA a partire dalle registrazioni: serve a sapere che cosa è stato fatto, non sostituisce appunti e schede.',
 lezioni: [
  { d: '2026-09-23', t: 'Introduzione: metodo sperimentale, misure e limiti della meccanica di Newton', p: 2, u: [] },
  { d: '2026-09-25', t: 'Unità SI, conversioni, cifre significative, coordinate cartesiane e polari', p: 2, u: ['c1-1', 'c1-2'] },
  { d: '2026-09-30', t: 'Ripasso di algebra, derivate e integrali; vettori, componenti e versori', p: 10, u: ['c1-1', 'c1-3'] },
  { d: '2026-10-02', t: 'Prodotto scalare; posizione, velocità e accelerazione su una retta; dall\'accelerazione al moto', p: 30, u: ['c1-3', 'c2-1', 'c2-2', 'c2-4'] },
  { d: '2026-10-07', t: 'Esercizi in una dimensione: a che dipende da v, frenate, incontri, percorso più rapido', p: 38, u: ['c2-2', 'c2-3', 'c2-5'] },
  { d: '2026-10-07', t: 'Ascissa curvilinea; velocità e accelerazione come vettori', p: 47, u: ['c3-1', 'c3-4'] },
  { d: '2026-10-14', t: 'Moto dei gravi, gittata; composizione delle velocità', p: 59, u: ['c3-2', 'c3-5'] },
  { d: '2026-10-14', t: 'Esercizi: gittata con dislivello, lanci da un treno, fiume, moto circolare con v(s), caduta viscosa', p: 56, u: ['c3-2', 'c3-3', 'c3-4', 'c3-5', 'c5-3'] },
  { d: '2026-10-16', t: 'Esercizi: tiri con ostacoli, bersaglio in caduta, curva percorsa accelerando', p: 57, u: ['c3-2', 'c3-3', 'c3-4', 'c3-6'] },
  { d: '2026-10-21', t: 'Principi di Newton, forze, corpo libero, fili e carrucole; scheda 4.9', p: 74, u: ['c4-1', 'c4-2', 'c4-3', 'c4-4', 'c4-5'] },
  { d: '2026-10-23', t: 'Scheda 4.2, 4.7, 4.12: guida raccordata, resistenza quadratica, paranco', p: 88, u: ['c4-3', 'c4-5', 'c4-6'] },
  { d: '2026-10-28', t: 'Molle in serie e in parallelo, attrito, resistenza dei fluidi, forza centripeta, riferimenti non inerziali, centro di massa', p: 97, u: ['c4-3', 'c4-6', 'c5-1', 'c5-3', 'c5-4', 'c5-5', 'c5-7', 'c8-1'] },
  { d: '2026-11-04', t: 'Scheda 5.6, 5.11, 5.16; centro di massa di un semidisco', p: 109, u: ['c5-1', 'c5-4', 'c5-5', 'c8-1'] },
  { d: '2026-11-06', t: 'Cuneo mobile, scheda 4.4 e 5.15', p: 117, u: ['c4-5', 'c4-6', 'c5-4'] },
  { d: '2026-11-11', t: 'Energia cinetica, lavoro, potenza, teorema di König', p: 127, u: ['c6-1', 'c6-2', 'c6-3', 'c6-4'] },
  { d: '2026-11-13', t: 'Esercizi: blocco con molla e attrito, viaggio in auto elettrica', p: 144, u: ['c6-3', 'c7-2'] },
  { d: '2026-11-18', t: 'Forze conservative, energia potenziale, gradiente, equilibri, giro della morte, calotta; scheda 6.2 e 7.1', p: 153, u: ['c6-1', 'c7-1', 'c7-2', 'c7-3', 'c7-4'] },
  { d: '2026-11-25', t: 'Energia dei sistemi; scheda 7.6, 6.8, 7.7, 7.10', p: 166, u: ['c6-4', 'c7-2', 'c7-4'] },
  { d: '2026-11-27', t: 'Quantità di moto, impulso, conservazione, urti in una dimensione', p: 183, u: ['c8-2', 'c8-3', 'c8-5'] },
  { d: '2026-12-02', t: 'Urti nel piano, riferimento del centro di massa, massa variabile', p: 190, u: ['c8-4', 'c8-6'] },
  { d: '2026-12-02', t: 'Scheda 8.4, 8.10, 8.15, 8.12', p: 192, u: ['c8-1', 'c8-3', 'c8-4', 'c8-6'] },
  { d: '2026-12-04', t: 'Rotazioni attorno a un asse fisso, momento d\'inerzia, Steiner, momento di una forza', p: 198, u: ['c9-1', 'c9-2', 'c9-3', 'c9-5'] },
  { d: '2026-12-09', t: 'Carrucole con massa, rotolamento senza strisciare', p: 205, u: ['c9-3', 'c9-7'] },
  { d: '2026-12-09', t: 'Scheda 9.33, 9.27, 9.50: cilindro in uno spigolo, sfera su slitta, scala a libretto', p: 208, u: ['c9-8', 'c9-9', 'c9-10'] },
  { d: '2026-12-11', t: 'Scheda 5.10, 8.8, 9.22: attrito di una fune, urti in serie, pendolo conico rigido', p: 213, u: ['c5-2', 'c8-5'] }
 ],
 voci: {
  'b1-S2.2': ['2026-10-07', 43], 'b1-S2.7': ['2026-10-14', 70], 'b2-S3.3a': ['2026-10-14', 71], 'b2-S3.3b': ['2026-10-14', 71],
  'b2-S3.18': ['2026-10-14', 56], 'b3-S4.2': ['2026-10-23', 88], 'b3-S4.4a': ['2026-11-06', 0], 'b3-S4.4b': ['2026-11-06', 0],
  'b3-S4.4c': ['2026-11-06', 0], 'b3-S4.4d': ['2026-11-06', 0], 'b3-S4.7': ['2026-10-23', 91], 'b3-S4.9': ['2026-10-21', 83],
  'b3-S4.12': ['2026-10-23', 93], 'b4-S5.6': ['2026-11-04', 109], 'b4-S5.10a': ['2026-12-11', 213], 'b4-S5.10b': ['2026-12-11', 213],
  'b4-S5.11': ['2026-11-04', 113], 'b4-S5.15': ['2026-11-06', 123], 'b4-S5.16': ['2026-11-04', 0], 'b5-S6.2': ['2026-11-18', 162],
  'b5-S6.8': ['2026-11-25', 171], 'b5-S7.1': ['2026-11-18', 164], 'b5-S7.6': ['2026-11-25', 168], 'b5-S7.7': ['2026-11-25', 174],
  'b5-S7.10': ['2026-11-25', 177], 'b6-S8.4': ['2026-12-02', 192], 'b6-S8.8': ['2026-12-11', 215], 'b6-S8.10': ['2026-12-02', 193],
  'b6-S8.12': ['2026-12-02', 195], 'b6-S8.15': ['2026-12-02', 194], 'b7-S9.22': ['2026-12-11', 216], 'b8-S9.27': ['2026-12-09', 209],
  'b8-S9.33': ['2026-12-09', 208], 'b8-S9.50': ['2026-12-09', 210], 'b1-L1': ['2026-10-02', 31], 'b1-L2': ['2026-10-07', 42],
  'b1-L3': ['2026-10-07', 44], 'b1-L4': ['2026-10-07', 45], 'b1-L5': ['2026-10-07', 46], 'b1-L6': ['2026-10-07', 40],
  'b1-T1': ['2026-10-02', 30], 'b2-L1': ['2026-10-16', 62], 'b2-L2': ['2026-10-16', 64], 'b2-L3': ['2026-10-16', 66],
  'b2-L4': ['2026-10-14', 68], 'b2-L5': ['2026-10-14', 69], 'b2-L6': ['2026-10-16', 57], 'b2-T1': ['2026-10-07', 47],
  'b3-L1': ['2026-11-06', 117], 'b3-L2': ['2026-11-06', 121], 'b3-L3': ['2026-10-28', 97], 'b3-L4': ['2026-10-28', 97],
  'b3-T1': ['2026-10-28', 97], 'b3-T2': ['2026-10-21', 76], 'b4-L1': ['2026-10-28', 99], 'b4-T1': ['2026-10-28', 99],
  'b5-L1': ['2026-11-11', 135], 'b5-L2': ['2026-11-11', 142], 'b5-L3': ['2026-11-11', 139], 'b5-L4': ['2026-11-13', 144],
  'b5-L5': ['2026-11-13', 147], 'b5-L6': ['2026-11-13', 150], 'b5-L7': ['2026-11-18', 159], 'b5-L8': ['2026-11-18', 157],
  'b5-L9': ['2026-11-18', 157], 'b5-T1': ['2026-11-18', 157], 'b5-T2': ['2026-11-25', 166], 'b6-L1': ['2026-10-28', 106],
  'b6-L2': ['2026-11-04', 105], 'b6-L3': ['2026-12-02', 192], 'b6-L4': ['2026-12-02', 191], 'b6-T1': ['2026-12-02', 191],
  'b6-T2': ['2026-10-28', 105], 'b7-L1': ['2026-12-04', 201], 'b7-T1': ['2026-12-04', 201], 'b7-T2': ['2026-12-04', 198]
 },
 avvisi: {
  'b3-S4.4a': 'data incerta: nel registro il numero 4.4 è accanto al cuneo mobile e potrebbe essere un refuso',
  'b3-S4.4b': 'data incerta: nel registro il numero 4.4 è accanto al cuneo mobile e potrebbe essere un refuso',
  'b3-S4.4c': 'data incerta: nel registro il numero 4.4 è accanto al cuneo mobile e potrebbe essere un refuso',
  'b3-S4.4d': 'data incerta: nel registro il numero 4.4 è accanto al cuneo mobile e potrebbe essere un refuso',
  'b4-S5.16': 'nel registro, ma non svolto nel libro'
 },
 nonFatti: {
  unita: ['c2-6', 'c5-6'],
  voci: ['b1-RA18', 'b1-Q19', 'b4-RA5', 'b4-Q9', 'b4-RA10', 'b4-Q11', 'b4-Q17', 'b4-Q18', 'b4-D2', 'b5-RA17', 'b5-RA18', 'b5-Q15', 'b5-Q17', 'b6-RA7', 'b6-RA10', 'b6-Q6', 'b6-Q11', 'b7-RA9', 'b7-Q9', 'b7-Q10', 'b7-D4', 'b8-RA11', 'b8-Q1', 'b8-Q4', 'b8-Q5']
 }
});
