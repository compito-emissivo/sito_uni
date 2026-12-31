/* Materia: Analisi Matematica II (Ing. Meccanica, Università di Pisa), secondo anno. Non è 'analisi2', che è il secondo semestre di Analisi 1.
 * Ordine e notazione: appunti "Teoria Analisi 2 2025-26" (corso di Giovanni Alberti, 46 pagine); integrazione: "Appunti Analisi 2 (LM)", 22 pagine.
 * Dagli appunti vengono la scaletta e i simboli: spiegazioni, esempi e disegni sono scritti da capo. "p. 12" = pagina degli appunti 2025/26.
 * TUTTO in un file: domande e formule di ogni blocco servono all'apertura, e il sito ammette pochi file iniziali (tests/indice_test.js).
 * Prima la materia, poi gli attrezzi (AN_II), poi un pezzo per blocco: AN_II.blocco({...}) e AN_II.formule(n, titolo, function (f, A) {...}).
 * `esame` si aggiunge solo quando esce la data: finché manca non ci sono conto alla rovescia né piano. */
SITO.materia({
 id: 'analisi_ii',
 anno: 2,
 nome: 'Analisi II',
 breve: 'Analisi II',
 icona: '∇',
 ripasso: 'Ripasso generale di Analisi II',
 prova: 'esame',
 fonte: 'Costruito sugli appunti del corso 2025/26 del prof. Alberti ("p. 12" = pagina degli appunti), integrati con una seconda raccolta ("LM p. 5"). Gli esami veri sono prove del 2017/18 e del 2023: servono per gli argomenti, il formato di oggi è diverso. Data d\'esame non ancora nota.',
 etichette: {
  tipi: { u: 'Argomento', q: 'Domanda breve', p: 'Esercizio', ex: 'Esame vero' },
  dispensa: 'argomento', dispense: 'argomenti',
  perArgomenti: 'per argomento, in ordine',
  perTipo: 'per tipo: domande brevi, esercizi, domande da orale, esami veri',
  studiato: 'Hai studiato questo argomento sulle lezioni?',
  riquadri: { slide: 'Negli appunti qualcosa non torna', 'int': 'In più rispetto alle lezioni' }
 },
 tipi: [
  ['ra', 'Recupero attivo (a libro chiuso)'],
  ['q', 'Domande brevi (come la prima parte dello scritto)'],
  ['p', 'Esercizi'],
  ['d', 'Domande aperte da orale'],
  ['ex', 'Esami veri']
 ],
 piano: [
  [1, 'Leggi orarie e curve'],
  [2, 'Calcolo differenziale in più variabili'],
  [3, 'Massimi e minimi'],
  [4, 'Funzioni vettoriali e cambi di coordinate'],
  [5, 'Integrali multipli'],
  [6, 'Campi conservativi'],
  [7, 'Superfici, flussi, divergenza e Stokes'],
  [8, 'Simulatore dello scritto']
 ]
});

(function (g) {
'use strict';
/* gli strumenti del calendario leggono solo voci e testi, senza i formulari: lì le formule si saltano */
var F0 = g.FORMULARI, conFormule = !!(F0 && F0.analisi && F0.analisi2), M = conFormule ? F0.analisi._M : String, B2 = conFormule ? F0.analisi2._A : {};
function T(s) { return s === undefined ? undefined : s.replace(/\$([^$]+)\$/g, function (_, x) { return '<span class="fx-in">' + M(x) + '</span>'; }); }
/* formula di più variabili scritta a mano → funzione; nomi = ['x', 'y'] …: ogni variabile diventa un numero tra parentesi prima di leggere */
function piu(s, nomi) {
 s = String(s); var prova = function (P) { var r = s; nomi.forEach(function (n, i) { r = r.replace(new RegExp('(^|[^a-zà-ú])' + n + '(?![a-zà-ú])', 'gi'), function (_, a) { return a + '(' + String(P[i]).replace('-', '−').replace(/e([+-]?\d+)$/, '·10^($1)') + ')'; }).replace(/\)\(/g, ')·('); }); var q = g.AnCalc.formula(r); if (q.errore) throw new Error('Non leggo «' + s + '»: usa ' + nomi.join(', ') + ', · per il prodotto, ^ per le potenze.'); return q.f(0); };
 prova(nomi.map(function (_, i) { return 0.37 + 0.21 * i; })); return function () { return prova([].slice.call(arguments)); };
}
var A = { txt: B2.txt, num: B2.num, fun: B2.fun, area: B2.area, piu: piu,
 der: function (f, i, P, h) { h = h || 1e-4 * Math.max(1, Math.abs(P[i])); var a = P.slice(), b = P.slice(); a[i] += h; b[i] -= h; return (f.apply(null, a) - f.apply(null, b)) / 2 / h; },
 der2: function (f, i, j, P, h) { h = h || 1e-3 * Math.max(1, Math.abs(P[i]), Math.abs(P[j])); var v = function (a, b) { var q = P.slice(); q[i] += a * h; q[j] += b * h; return f.apply(null, q); }; return i === j ? (v(1, 0) - 2 * v(0, 0) + v(-1, 0)) / h / h : (v(1, 1) - v(1, -1) - v(-1, 1) + v(-1, -1)) / 4 / h / h; },
 r: function (s, che, x, um) { return [s, che, Math.abs(x) < 1e-9 ? 0 : x, um || '', '']; }
};
var D = {
 titolo: 'Formulario di Analisi II', cerca: 'Cerca (es. gradiente, Stokes, sferiche)',
 intro: 'Le formule del corso, blocco per blocco: quando valgono, da dove vengono, errori tipici e gli esercizi del sito che le usano. Le pagine sono degli appunti 2025/26; log è il logaritmo naturale.',
 costanti: [
  [M('P(t), v, a'), 'legge oraria, velocità, accelerazione', 'I vettori hanno la freccia negli appunti: qui sono in chiaro', 'p. 2 (25-26)'],
  [M('∇f, ∇^2f'), 'gradiente e matrice Hessiana', '∇²f qui è una matrice, non il laplaciano, che si scrive Δf', 'p. 9–10 (25-26)'],
  [M('dλ, dσ'), 'pezzetto di lunghezza, pezzetto di area', 'Servono per integrare su una curva e su una superficie', 'p. 3, 32 (25-26)'],
  [M('V §t{con} F = ∇V'), 'potenziale del campo F', 'In Fisica c\'è un meno in più: F = −∇U. Qui il meno non c\'è', 'p. 38 (25-26)'],
  [M('ν, n, τ'), 'normale uscente, normale scelta, versore tangente', 'Sono sempre vettori lunghi 1', 'p. 37–40 (25-26)']
 ], costantiTitolo: 'Notazioni', blocchi: {}, formule: [], _M: M, _A: A
};
if (conFormule) F0.analisi_ii = D;
g.AN_II = {
 LETTERE: 'cabdbdacadcb',
 /* voci: ['Q1', unità, nome, rimando, testo, [giusta, sbagliata, sbagliata, sbagliata], spiegazione] per Q, P, ex- a scelta multipla;
  *       ['RA1', unità, nome, rimando, testo] per RA, D ed ex- aperti (risposta in b<N>/risposte.js). La lettera giusta la sceglie questo file. */
 blocco: function (o) {
  var b = 'b' + o.n, voci = [], Q = {}, X = {}, k = 0, TIPO = { RA: 'ra', Q: 'q', P: 'p', D: 'd' };
  o.voci.forEach(function (v) {
   var ex = /^ex-/.test(v[0]), id = ex ? v[0] : b + '-' + v[0], typ = ex ? 'ex' : TIPO[v[0].replace(/[\d.a-z]+$/, '')];
   voci.push({ id: id, label: (ex ? '' : v[0] + ' · ') + v[2], pg: v[3], typ: typ, u: v[1] });
   if (!v[5]) { X[id] = { t: v[4] }; return; }
   var p = 'abcd'.indexOf(g.AN_II.LETTERE[k++ % 12]), O = v[5].slice(1); O.splice(p, 0, v[5][0]);
   Q[id] = { t: v[4], o: O.map(function (x, i) { return 'abcd'[i] + ') ' + x; }), a: p, f: v[6] };
  });
  SITO.blocco({ materia: 'analisi_ii', id: b, n: o.n, titolo: 'Blocco ' + o.n + ' – ' + o.titolo, atlante: ['AtlasAnII' + o.n], nota: o.nota, dispense: o.dispense, voci: voci, quesiti: Q, testi: X });
 },
 formule: function (n, titolo, scrivi) {
  if (!conFormule) return;
  D.blocchi[n] = titolo;
  scrivi(function (id, u, t, form, x) {
   if (D.formule.some(function (F) { return F.id === id; })) throw new Error('formula doppia: ' + id);
   D.formule.push({ id: id, b: n, u: u, t: t, f: M(form), cond: T(x.cond), nota: T(x.nota), der: T(x.der), fonte: x.fonte + ' (25-26)', aiuto: x.aiuto, v: x.v, fn: x.fn, primo: x.fn ? true : undefined, es: x.es, voci: x.voci.split(' ').map(function (w) { return /^ex-/.test(w) ? w : 'b' + n + '-' + w; }) });
  }, A);
 }
};
})(typeof window !== 'undefined' ? window : globalThis);

/* ==================== Blocco 1 · Leggi orarie e curve ==================== */
AN_II.blocco({
 n: 1, titolo: 'Leggi orarie e curve',
 nota: 'Appunti 2025/26, p. 2–4 e 36–37. Prima di cominciare ti servono derivate e integrali di Analisi 1 (primo anno) e la cinematica di Fisica.',
 dispense: [
  { id: 'v1a', nome: 'Muoversi su una curva', nota: 'p. 2–3', unita: [
   { id: 'v1a-1', nome: '1 · Leggi orarie e curve', rif: 'p. 2' },
   { id: 'v1a-2', nome: '2 · Velocità, tangente, accelerazione', rif: 'p. 2' },
   { id: 'v1a-3', nome: '3 · Quanto è lunga una curva', rif: 'p. 3' },
   { id: 'v1a-4', nome: '4 · Curvatura e accelerazione normale', rif: 'p. 2–3' }] },
  { id: 'v1b', nome: 'Integrare lungo una curva', nota: 'p. 3–4, 36–37', unita: [
   { id: 'v1b-1', nome: '5 · Integrale di una funzione su una curva', rif: 'p. 3–4' },
   { id: 'v1b-2', nome: '6 · Media, massa, baricentro', rif: 'p. 4, 35' },
   { id: 'v1b-3', nome: '7 · Il lavoro di un campo', rif: 'p. 36–37' }] }],
 voci: [
  ['RA1', 'v1a-1', 'Legge oraria e curva', 'p. 2', 'Che differenza c’è fra una legge oraria e una curva? Fai un esempio di due leggi orarie diverse sulla stessa curva. Quando una parametrizzazione si dice regolare, chiusa, semplice?'],
  ['RA2', 'v1a-2', 'Velocità e tangente', 'p. 2', 'Come si calcolano velocità e accelerazione? Perché la velocità è tangente alla curva? Scrivi la retta tangente in forma parametrica e in forma cartesiana.'],
  ['RA3', 'v1a-3', 'La formula della lunghezza', 'p. 3', 'Spiega da dove viene la formula della lunghezza di una curva e quando distanza percorsa e lunghezza non coincidono. Che cosa diventa per il grafico di una funzione?'],
  ['RA4', 'v1a-4', 'La curvatura', 'p. 2–3', 'Che cosa misura la curvatura e quanto vale su una circonferenza di raggio R? Come si calcola con una parametrizzazione qualunque? In quali due pezzi si divide l’accelerazione?'],
  ['RA5', 'v1b-1', 'Integrale su una curva', 'p. 3–4', 'Che cosa vuol dire integrare una funzione f lungo una curva C? Scrivi la formula di calcolo e spiega perché il risultato non dipende dalla parametrizzazione né dal verso.'],
  ['RA6', 'v1b-2', 'Filo pesante', 'p. 4, 35', 'Un filo ha la forma di una curva C e densità lineare μ. Come si calcolano massa e baricentro? Il baricentro sta per forza sul filo?'],
  ['RA7', 'v1b-3', 'Il lavoro', 'p. 36–37', 'Scrivi le due forme dell’integrale che dà il lavoro di un campo F lungo una curva orientata. Che cosa succede se inverti il verso? E se il campo è ovunque perpendicolare alla curva?'],

  ['Q1', 'v1a-1', 'Due orologi, una curva', 'p. 2', 'P₁(t) = (cos t, sen t) con 0 ≤ t ≤ 2π e P₂(t) = (cos 2t, sen 2t) con 0 ≤ t ≤ π. Le due leggi orarie', ['percorrono la stessa curva, la seconda con velocità doppia', 'percorrono la stessa curva con la stessa velocità', 'percorrono due circonferenze di raggio diverso', 'percorrono la stessa curva in versi opposti'], 'Tutte e due fanno un giro della circonferenza di raggio 1. Il modulo della velocità è 1 nella prima e 2 nella seconda.'],
  ['Q2', 'v1a-1', 'Regolare o no', 'p. 2', 'La parametrizzazione P(t) = (t³, t²), con −1 ≤ t ≤ 1,', ['non è regolare, perché in t = 0 la velocità è nulla', 'è regolare, perché x e y sono polinomi', 'non è regolare, perché passa due volte per l’origine', 'è regolare, perché è iniettiva'], 'v(t) = (3t², 2t) si annulla in t = 0: lì la curva ha una cuspide, cioè una punta. Derivabile e iniettiva non bastano.'],
  ['Q3', 'v1a-2', 'Velocità di modulo costante', 'p. 2', 'Un punto si muove con |v(t)| costante. Allora l’accelerazione', ['è in ogni istante ortogonale alla velocità, oppure nulla', 'è nulla in ogni istante', 'è in ogni istante parallela alla velocità', 'ha modulo costante'], 'Derivando |v|² = v·v = costante si ottiene 2 a·v = 0. In curva la direzione cambia, quindi l’accelerazione non è nulla.'],
  ['Q4', 'v1a-3', 'Due giri', 'p. 3', 'Per P(t) = (cos t, sen t), con 0 ≤ t ≤ 4π, distanza percorsa e lunghezza della curva valgono', ['4π e 2π', '2π e 4π', '4π e 4π', '2π e 2π'], 'La distanza conta tutti e due i giri. La curva come insieme di punti è una circonferenza sola, lunga 2π.'],
  ['Q5', 'v1a-4', 'Curvatura di una circonferenza', 'p. 2', 'La curvatura di una circonferenza di raggio 4 vale', ['1/4', '4', '1/16', '2π/4'], 'La curvatura è 1/R: più il raggio è grande, meno la curva piega.'],
  ['Q6', 'v1b-1', 'Cambiare parametro', 'p. 4', 'Sulla stessa curva C cambio la parametrizzazione e la percorro al contrario. L’integrale ∫_{C} f dλ', ['non cambia', 'cambia segno', 'si moltiplica per la nuova velocità', 'cambia, ma solo se f non è costante'], 'dλ è una lunghezza: è sempre positiva e non sa da che parte vai. A cambiare segno è il lavoro.'],
  ['Q7', 'v1b-1', 'Integrare 1', 'p. 4', '∫_{C} 1 dλ è', ['la lunghezza di C', 'l’area racchiusa da C', 'sempre 1', 'la distanza fra gli estremi di C'], 'Sommo tutti i pezzetti di lunghezza: ottengo la lunghezza intera.'],
  ['Q8', 'v1b-3', 'Verso opposto', 'p. 37', 'Il lavoro di F lungo C, percorsa da A a B, vale 7. Lungo la stessa curva percorsa da B ad A vale', ['−7', '7', '1/7', 'dipende da F'], 'Girando il verso il versore τ diventa −τ, quindi F·τ cambia segno in ogni punto.'],
  ['Q9', 'v1b-3', 'Campo perpendicolare', 'p. 36', 'Il lavoro di F(x, y) = (x, y) lungo la circonferenza x² + y² = 9, percorsa in senso antiorario, vale', ['0', '9', '18π', '6π'], 'In ogni punto F è diretto come il raggio, quindi è perpendicolare alla tangente: F·τ = 0.'],

  ['P1', 'v1a-2', 'Modulo della velocità', 'p. 2', 'P(t) = (t², t³). Quanto vale |v| per t = 1?', ['√13', '5', '√5', '13'], 'v(t) = (2t, 3t²), quindi v(1) = (2, 3) e |v(1)| = √(4 + 9).'],
  ['P2', 'v1a-2', 'Retta tangente', 'p. 2', 'La retta tangente alla curva P(t) = (t², t³ − t) nel punto con t = 2 è', ['11x − 4y = 20', '4x − 11y = −50', '11x + 4y = 68', '4x + 11y = 82'], 'P(2) = (4, 6) e v(2) = (4, 11). La retta è 11(x − 4) − 4(y − 6) = 0.'],
  ['P3', 'v1a-3', 'Lunghezza di un grafico', 'p. 3', 'Il grafico di g(x) = (2/3)·x^{3/2}, con 0 ≤ x ≤ 3, è lungo', ['14/3', '16/3', '7', '2√3'], 'g′(x) = √x, quindi L = ∫_{0}^{3} √(1 + x) dx = (2/3)·(8 − 1).'],
  ['P4', 'v1a-3', 'Un giro di elica', 'p. 3', 'P(t) = (3 cos t, 3 sen t, 4t), con 0 ≤ t ≤ 2π. La lunghezza è', ['10π', '6π', '14π', '25π'], '|v|² = 9 sen² t + 9 cos² t + 16 = 25: velocità 5 per un tempo 2π.'],
  ['P5', 'v1a-3', 'Un quarto di astroide', 'p. 3', 'P(t) = (cos³ t, sen³ t), con 0 ≤ t ≤ π/2. La lunghezza è', ['3/2', '1', '3', '3/4'], '|v| = 3 sen t cos t sull’intervallo, e l’integrale è [3 sen² t / 2] fra 0 e π/2.'],
  ['P6', 'v1a-4', 'Curvatura di una parabola', 'p. 2', 'La curvatura della parabola y = x² nel vertice vale', ['2', '1', '1/2', '0'], 'Per un grafico è |g″|/(1 + g′²)^{3/2}. In x = 0: g′ = 0, g″ = 2. Il cerchio che la approssima ha raggio 1/2.'],
  ['P7', 'v1a-4', 'Curvatura di un’elica', 'p. 2–3', 'La curvatura dell’elica P(t) = (3 cos t, 3 sen t, 4t) vale', ['3/25', '1/3', '1/5', '4/25'], '|v| = 5 è costante, quindi la curvatura è |a|/|v|² = 3/25: meno di quella della circonferenza di raggio 3, perché salendo si piega meno.'],
  ['P8', 'v1b-1', 'Integrale su una circonferenza', 'p. 4', 'C è la circonferenza x² + y² = 4. ∫_{C} x² dλ vale', ['8π', '4π', '2π', '16π'], 'Per simmetria ∫ x² = ∫ y², e la somma è ∫ 4 dλ = 4 · 4π = 16π. La metà è 8π.'],
  ['P9', 'v1b-1', 'Integrale su un segmento', 'p. 4', 'C è il segmento da (0, 0) a (3, 4). ∫_{C} (x + y) dλ vale', ['35/2', '7/2', '7', '35'], 'P(t) = (3t, 4t) con 0 ≤ t ≤ 1, |v| = 5: ∫_{0}^{1} 7t · 5 dt.'],
  ['P10', 'v1b-2', 'Baricentro di un filo', 'p. 4, 35', 'Un filo omogeneo ha la forma della semicirconferenza x² + y² = 1, y ≥ 0. L’altezza del baricentro è', ['2/π', '1/2', '4/(3π)', '0'], '∫ y dλ = ∫_{0}^{π} sen t dt = 2, diviso la lunghezza π. Il valore 4/(3π) è del semidisco pieno.'],
  ['P14', 'v1b-2', 'Filo a L', 'p. 35', 'Un filo omogeneo è fatto dai segmenti da (0, 0) a (6, 0) e da (0, 0) a (0, 2). La coordinata x del baricentro è', ['9/4', '3', '3/2', '2'], 'Il pezzo orizzontale è lungo 6 e ha baricentro in x = 3, l’altro è lungo 2 e ha x = 0: (6 · 3 + 2 · 0)/8.'],
  ['P11', 'v1b-3', 'Lavoro lungo una parabola', 'p. 37', 'F(x, y) = (y, 2x). Il lavoro lungo y = x² da (0, 0) a (1, 1) vale', ['5/3', '3/2', '1', '7/3'], 'P(t) = (t, t²), v = (1, 2t): ∫_{0}^{1} (t² · 1 + 2t · 2t) dt = ∫ 5t² dt. Lungo il segmento verrebbe 3/2: il cammino conta.'],
  ['P12', 'v1b-3', 'Lavoro lungo una circonferenza', 'p. 37', 'F(x, y) = (y, −x). Il lavoro lungo la circonferenza di raggio 1, percorsa una volta in senso antiorario, vale', ['−2π', '2π', '0', '−π'], 'P(t) = (cos t, sen t), v = (−sen t, cos t): F·v = −sen² t − cos² t = −1, per un tempo 2π.'],
  ['P13', 'v1b-3', 'Lavoro nello spazio', 'p. 37', 'F(x, y, z) = (0, 0, −5). Il lavoro lungo un’elica che va da (3, 0, 0) a (3, 0, 8) vale', ['−40', '40', '0', 'dipende dal numero di giri'], 'Solo lo spostamento verticale conta: F·v = −5 z′, quindi il lavoro è −5 · 8. È il lavoro del peso.'],

  ['D1', 'v1a-2', 'Perché a è ortogonale a v', 'p. 2', 'Dimostra che se |v(t)| è costante allora a(t) è ortogonale a v(t). Vale anche il viceversa?'],
  ['D2', 'v1b-1', 'Il parametro non conta', 'p. 4', 'Dimostra che ∫_{C} f dλ non cambia se si passa da una parametrizzazione regolare P(t) a un’altra Q(s) = P(h(s)), con h derivabile e h′ > 0. Che cosa cambia nella dimostrazione se h′ < 0?'],

  ['ex-17c2-3', 'v1a-2', 'Compitino 2017/18, tangente e punto doppio', '2° compitino 2017/18, es. 3', 'Una curva del piano è data da P(t) = (t³ − 7t, t² − 3t + 2) con 0 ≤ t ≤ 3. (a) Trova la retta tangente nel punto con t = 1, in forma parametrica e cartesiana. (b) La curva è chiusa? È semplice? (c) Fanne uno schizzo indicando il verso.']
 ]
});
AN_II.formule(1, 'Leggi orarie e curve', function (f, A) {
 f('cu-param', 'v1a-1', 'Parametrizzazioni da sapere', 'A + t(B − A) ,   (a + r·cos t, b + r·sen t) ,   (t, g(t))', { cond: 'Nell’ordine: segmento da $A$ a $B$ con $0 ≤ t ≤ 1$; circonferenza di centro $(a, b)$ e raggio $r$ con $0 ≤ t ≤ 2π$; grafico di $g$.', nota: 'Per un’ellisse di semiassi $a$ e $b$: $(a·cos t, b·sen t)$. Per invertire il verso si cambia $t$ in $−t$.', fonte: 'p. 2', voci: 'RA1 Q1 Q2' });
 f('cu-tangente', 'v1a-2', 'Velocità e retta tangente', 'v(t) = P′(t) = (x′(t), y′(t)) ,   R(s) = P(t_0) + s·v(t_0)', { cond: '$P$ derivabile e $v(t_0) ≠ 0$.', nota: 'In forma cartesiana, nel piano: $y′(t_0)·(x − x_0) − x′(t_0)·(y − y_0) = 0$.', fonte: 'p. 2', voci: 'RA2 P1 P2 ex-17c2-3', v: [A.txt('x', 'x(t)', 'prima coordinata', 't²'), A.txt('y', 'y(t)', 'seconda coordinata', 't³ − t'), A.txt('t', 't₀', 'istante', '2')], fn: function (d) { var x = A.fun(d, 'x'), y = A.fun(d, 'y'), t = A.num(d, 't'), D = function (h) { return (h(t + 1e-5) - h(t - 1e-5)) / 2e-5; }, a = D(x), b = D(y); return [A.r('x₀', 'punto, prima coordinata', x(t)), A.r('y₀', 'punto, seconda coordinata', y(t)), A.r('x′', 'velocità, prima componente', a), A.r('y′', 'velocità, seconda componente', b), A.r('|v|', 'modulo della velocità', Math.hypot(a, b))]; }, es: { d: { x: 't²', y: 't³ − t', t: '2' }, r: '4' } });
 f('cu-lunghezza', 'v1a-3', 'Lunghezza di una curva', 'L = ∫_{t_0}^{t_1} |v(t)| dt', { cond: 'La parametrizzazione passa una volta sola per ogni punto, tranne al più un numero finito di punti.', nota: 'Se ripassi sui tuoi passi, l’integrale dà la distanza percorsa, che è maggiore della lunghezza.', der: 'In un tempo piccolo $dt$ il punto fa un trattino lungo $|v|·dt$; la lunghezza è la somma dei trattini.', fonte: 'p. 3', voci: 'RA3 Q4 P4 P5', v: [A.txt('x', 'x(t)', 'prima coordinata', 't²'), A.txt('y', 'y(t)', 'seconda coordinata', 't³'), A.txt('a', 't₀', 'inizio', '0'), A.txt('b', 't₁', 'fine', '1')], fn: function (d) { var x = A.fun(d, 'x'), y = A.fun(d, 'y'), a = A.num(d, 'a'), b = A.num(d, 'b'), D = function (h, t) { return (h(t + 1e-5) - h(t - 1e-5)) / 2e-5; }; return [A.r('L', 'distanza percorsa', A.area(function (t) { return Math.hypot(D(x, t), D(y, t)); }, a, b, 800))]; }, es: { d: { x: 't²', y: 't³', a: '0', b: '1' }, r: '1.4397' } });
 f('cu-grafico', 'v1a-3', 'Lunghezza di un grafico', 'L = ∫_a^b §r{1 + g′(x)^2} dx', { cond: 'Curva $y = g(x)$ con $a ≤ x ≤ b$ e $g$ derivabile con continuità.', der: 'Si usa $P(t) = (t, g(t))$: la velocità è $(1, g′(t))$.', fonte: 'p. 3', voci: 'RA3 P3', v: [A.txt('g', 'g(x)', 'funzione', '2/3·x^(3/2)'), A.txt('a', 'a', 'inizio', '0'), A.txt('b', 'b', 'fine', '3')], fn: function (d) { var h = A.fun(d, 'g'), a = A.num(d, 'a'), b = A.num(d, 'b'); return [A.r('L', 'lunghezza', A.area(function (x) { var e = Math.min(1e-5, (x - a) / 2, (b - x) / 2); return Math.hypot(1, (h(x + e) - h(x - e)) / 2 / e); }, a, b, 800))]; }, es: { d: { g: '2/3·x^(3/2)', a: '0', b: '3' }, r: '4.66666' } });
 f('cu-curvatura', 'v1a-4', 'Curvatura', 'κ = §f{1}{R} = §f{|v × a|}{|v|^3} ,   §t{per un grafico } κ = §f{|g″|}{(1 + g′^2)^{3/2}}', { cond: '$v ≠ 0$. Nel piano $|v × a| = |x′y″ − y′x″|$.', nota: 'Se $|v| = 1$ in ogni istante, la curvatura è semplicemente $|a|$.', fonte: 'p. 2–3', voci: 'RA4 Q5 P6 P7', v: [A.txt('x', 'x(t)', 'prima coordinata', 't'), A.txt('y', 'y(t)', 'seconda coordinata', 't²'), A.txt('t', 't₀', 'istante', '0')], fn: function (d) { var x = A.fun(d, 'x'), y = A.fun(d, 'y'), t = A.num(d, 't'), e = 1e-3, D = function (h) { return (h(t + e) - h(t - e)) / 2 / e; }, E = function (h) { return (h(t + e) - 2 * h(t) + h(t - e)) / e / e; }, k = Math.abs(D(x) * E(y) - D(y) * E(x)) / Math.pow(Math.hypot(D(x), D(y)), 3); if (!isFinite(k)) throw new Error('In quel punto la velocità è nulla: la formula non vale.'); return [A.r('κ', 'curvatura', k)].concat(k > 1e-7 ? [A.r('R', 'raggio del cerchio osculatore', 1 / k)] : []); }, es: { d: { x: 't', y: 't²', t: '0' }, r: '2' } });
 f('cu-acc', 'v1a-4', 'Accelerazione tangenziale e normale', 'a = a_t·τ + a_n·N ,   a_t = §f{a·v}{|v|} = §f{d|v|}{dt} ,   a_n = κ|v|^2', { cond: '$τ = v/|v|$ e $N$ versore ortogonale a $τ$, dalla parte verso cui la curva piega.', nota: 'È la stessa scomposizione di Fisica: $a_n = v^2/R$.', fonte: 'p. 2–3', voci: 'RA4 Q3 D1' });
 f('cu-integrale', 'v1b-1', 'Integrale su una curva', '∫_C f dλ = ∫_{t_0}^{t_1} f(P(t))·|v(t)| dt', { cond: '$P$ percorre $C$ una volta sola. Il risultato non dipende dalla parametrizzazione né dal verso.', nota: 'Errore tipico: dimenticare $|v(t)|$.', fonte: 'p. 4', voci: 'RA5 Q6 Q7 P8 P9 D2' });
 f('cu-baricentro', 'v1b-2', 'Massa e baricentro di un filo', 'm = ∫_C μ dλ ,   x_G = §f{1}{m}∫_C x·μ dλ ,   y_G = §f{1}{m}∫_C y·μ dλ', { cond: '$μ$ = densità lineare (massa per unità di lunghezza). Se è costante si semplifica: resta la media di $x$ e di $y$ sulla curva.', fonte: 'p. 4, 35', voci: 'RA6 P10 P14' });
 f('cu-lavoro', 'v1b-3', 'Lavoro di un campo', 'L = ∫_C F·τ dλ = ∫_{t_0}^{t_1} F(P(t))·v(t) dt', { cond: 'Curva orientata: $P$ la percorre nel verso di $τ$. Con il verso opposto il lavoro cambia segno.', nota: 'Qui $|v|$ non si vede più: si semplifica con quello di $τ = v/|v|$.', fonte: 'p. 36–37', voci: 'RA7 Q8 Q9 P11 P12 P13' });
});

/* ==================== Blocco 2 · Calcolo differenziale in più variabili ==================== */
AN_II.blocco({
 n: 2, titolo: 'Calcolo differenziale in più variabili',
 nota: 'Appunti 2025/26, p. 5–12. Ti servono derivate, o piccolo e sviluppi di Taylor in una variabile, prodotti scalari e piani nello spazio.',
 dispense: [
  { id: 'v2a', nome: 'Funzioni di più variabili', nota: 'p. 5–6, 10', unita: [
   { id: 'v2a-1', nome: '1 · Grafici e curve di livello', rif: 'p. 5, 9–10' },
   { id: 'v2a-2', nome: '2 · Limiti e continuità', rif: 'p. 5–6' }] },
  { id: 'v2b', nome: 'Le derivate prime', nota: 'p. 8–12', unita: [
   { id: 'v2b-1', nome: '3 · Derivate parziali e gradiente', rif: 'p. 8' },
   { id: 'v2b-2', nome: '4 · Differenziabilità e piano tangente', rif: 'p. 9–11' },
   { id: 'v2b-3', nome: '5 · Derivata direzionale, gradiente e curve di livello', rif: 'p. 10–12' }] },
  { id: 'v2c', nome: 'Le derivate seconde', nota: 'p. 12', unita: [
   { id: 'v2c-1', nome: '6 · Derivate miste e matrice Hessiana', rif: 'p. 12' },
   { id: 'v2c-2', nome: '7 · Lo sviluppo di Taylor', rif: 'p. 12' }] }],
 voci: [
  ['RA1', 'v2a-1', 'Curve di livello', 'p. 10', 'Che cos’è la curva di livello C_{m} di una funzione f(x, y)? Che differenza c’è fra la curva di livello e il grafico? Come riconosci da una mappa di livelli dove la superficie è più ripida?'],
  ['RA2', 'v2a-2', 'Limiti in due variabili', 'p. 6', 'Che cosa vuol dire che f(x, y) tende a L per (x, y) che tende a un punto? Come dimostri che un limite non esiste? E come dimostri che esiste?'],
  ['RA3', 'v2b-1', 'Derivate parziali e gradiente', 'p. 8', 'Definisci la derivata parziale rispetto a x con il limite del rapporto incrementale. Come si calcola in pratica? Che cos’è il gradiente?'],
  ['RA4', 'v2b-2', 'Differenziabilità', 'p. 9–10', 'Scrivi lo sviluppo di ordine 1 di f vicino a un punto. Che cosa garantisce che valga (teorema del differenziale totale)? Scrivi l’equazione del piano tangente al grafico e un vettore normale.'],
  ['RA5', 'v2b-3', 'Che cosa dice il gradiente', 'p. 10–12', 'Come si calcola la derivata di f in una direzione v? In quale direzione f cresce di più, e quanto? Che rapporto c’è fra gradiente e curve di livello?'],
  ['RA6', 'v2c-1', 'Hessiana e Schwarz', 'p. 12', 'Che cos’è la matrice Hessiana di f(x, y)? Che cosa dice il teorema di Schwarz e quale ipotesi richiede?'],
  ['RA7', 'v2c-2', 'Taylor di ordine 2', 'p. 12', 'Scrivi lo sviluppo di Taylor di ordine 2 di f(x, y) in un punto e spiega ogni termine. Quando conviene usare gli sviluppi noti in una variabile?'],

  ['Q1', 'v2a-1', 'Insieme di definizione', 'p. 5', 'L’insieme di definizione di f(x, y) = √(4 − x² − y²) + log y è', ['la metà superiore del disco di raggio 2, senza il diametro', 'il disco di raggio 2, senza l’asse x', 'la metà superiore del disco di raggio 2, senza il bordo', 'il semipiano y > 0, senza il disco di raggio 2'], 'Servono x² + y² ≤ 4 e y > 0 insieme. Il bordo circolare è compreso, il diametro no.'],
  ['Q2', 'v2a-1', 'Forma di un livello', 'p. 10', 'La curva di livello 4 di f(x, y) = x² + 4y² è', ['un’ellisse di semiassi 2 e 1', 'un’ellisse di semiassi 4 e 1', 'una circonferenza di raggio 2', 'un paraboloide'], 'x² + 4y² = 4 diventa x²/4 + y² = 1. Il paraboloide è il grafico, non la curva di livello.'],
  ['Q3', 'v2a-2', 'Tutte le rette non bastano', 'p. 6', 'Lungo ogni retta che passa per l’origine f(x, y) tende a 0. Allora il limite di f nell’origine', ['se esiste vale 0, ma potrebbe non esistere', 'esiste e vale 0', 'non esiste', 'esiste, ma può essere diverso da 0'], 'Ci si può avvicinare anche lungo curve. x²y/(x⁴ + y²) tende a 0 lungo ogni retta, ma vale 1/2 su tutta la parabola y = x².'],
  ['Q4', 'v2b-1', 'Come si deriva', 'p. 8', 'Per calcolare la derivata parziale di f(x, y) rispetto a x', ['si tratta y come una costante', 'si pone y = 0 e si deriva', 'si deriva rispetto a x e a y, poi si somma', 'si sostituisce y con x'], 'y resta un parametro qualunque. Porre y = 0 prima di derivare dà il risultato solo sull’asse x.'],
  ['Q5', 'v2b-2', 'Parziali e continuità', 'p. 9', 'In un punto esistono tutte e due le derivate parziali di f. Allora in quel punto f', ['può anche non essere continua', 'è continua ma forse non differenziabile', 'è differenziabile', 'ha il piano tangente'], 'Le parziali guardano solo due direzioni. Serve di più: per esempio che esistano e siano continue in un intorno del punto.'],
  ['Q6', 'v2b-3', 'Gradiente e livelli', 'p. 10', 'In un punto in cui ∇f ≠ 0, il gradiente è', ['ortogonale alla curva di livello che passa di lì', 'tangente alla curva di livello che passa di lì', 'ortogonale al grafico di f nello spazio', 'diretto verso il massimo assoluto di f'], 'Lungo il livello f non cambia, quindi il gradiente non ha componente in quella direzione. Al grafico è ortogonale (−∇f, 1), che ha tre componenti.'],
  ['Q7', 'v2c-1', 'Teorema di Schwarz', 'p. 12', 'Le due derivate miste di f in un punto sono uguali se', ['esistono in un intorno del punto e lì sono continue', 'esistono nel punto', 'f è continua nel punto', 'il gradiente si annulla nel punto'], 'Con le funzioni scritte con formule elementari l’ipotesi è quasi sempre vera, ma l’esistenza da sola non basta.'],
  ['Q8', 'v2c-2', 'Quanto si sbaglia', 'p. 12', 'Lo sviluppo di ordine 2 di f con spostamento (h, k) ha un errore', ['o(h² + k²)', 'o(h + k)', 'uguale a zero', 'o(√(h² + k²)), non meglio'], 'L’errore è trascurabile rispetto al quadrato della distanza. Quello di ordine 1 è o(√(h² + k²)).'],

  ['P1', 'v2a-1', 'Il livello di un punto', 'p. 10', 'f(x, y) = xy. La curva di livello che passa per (1, 2) incontra la retta x = 4 nel punto di ordinata', ['1/2', '2', '8', '1/4'], 'f(1, 2) = 2, quindi la curva è xy = 2: con x = 4 viene y = 1/2.'],
  ['P2', 'v2a-2', 'Due strade', 'p. 6', 'Per (x, y) → (0, 0) la funzione xy/(x² + y²)', ['non ha limite', 'tende a 0', 'tende a 1/2', 'tende a +∞'], 'Sull’asse x vale 0, sulla retta y = x vale 1/2. Due strade, due valori: il limite non esiste.'],
  ['P3', 'v2a-2', 'Coordinate polari', 'p. 6', 'Per (x, y) → (0, 0) la funzione x²y/(x² + y²)', ['tende a 0', 'non ha limite', 'tende a 1', 'tende a 1/2'], 'Con x = ρ cos θ e y = ρ sen θ diventa ρ cos² θ sen θ, che in modulo è al più ρ, qualunque sia θ.'],
  ['P4', 'v2a-2', 'Un limite noto', 'p. 6', 'Il limite per (x, y) → (0, 0) di (1 − cos √(x² + y²))/(x² + y²) è', ['1/2', '1', '0', '2'], 'Con ρ = √(x² + y²) è il limite noto di (1 − cos ρ)/ρ².'],
  ['P5', 'v2a-2', 'Limite all’infinito', 'p. 6', 'Per |(x, y)| → +∞ la funzione x² + y² − xy', ['tende a +∞', 'non ha limite', 'tende a 0', 'tende a −∞'], '|xy| ≤ (x² + y²)/2, quindi f ≥ (x² + y²)/2, che tende a +∞.'],
  ['P6', 'v2b-1', 'Una derivata parziale', 'p. 8', 'f(x, y) = x²y + sen(xy). La derivata parziale rispetto a y nel punto (1, 0) vale', ['2', '1', '0', '3'], '∂f/∂y = x² + x cos(xy): in (1, 0) è 1 + 1.'],
  ['P7', 'v2b-1', 'Un gradiente', 'p. 8', 'f(x, y) = x·e^{y} + y². Il gradiente nel punto (2, 0) è', ['(1, 2)', '(2, 1)', '(1, 0)', '(2, 2)'], '∇f = (e^{y}, x·e^{y} + 2y): in (2, 0) è (1, 2).'],
  ['P8', 'v2b-1', 'Tre variabili', 'p. 8', 'f(x, y, z) = xy²z³. La derivata parziale rispetto a z nel punto (1, 2, 1) vale', ['12', '4', '6', '3'], '∂f/∂z = 3xy²z²: 3 · 1 · 4 · 1.'],
  ['P9', 'v2b-2', 'Piano tangente', 'p. 9–10', 'Il piano tangente al grafico di f(x, y) = x² + y² nel punto con x = 1 e y = 2 è', ['z = 2x + 4y − 5', 'z = 2x + 4y', 'z = 2x + 4y + 5', 'z = 4x + 2y − 3'], 'f(1, 2) = 5 e ∇f(1, 2) = (2, 4): z = 5 + 2(x − 1) + 4(y − 2).'],
  ['P10', 'v2b-2', 'Stima senza calcolatrice', 'p. 9', 'Lo sviluppo di ordine 1 di √(x² + y²) in (3, 4) dà, nel punto (3,02; 3,99), il valore', ['5,004', '5,02', '4,996', '5,01'], '∇f(3, 4) = (3/5, 4/5): 5 + 0,6 · 0,02 − 0,8 · 0,01.'],
  ['P11', 'v2b-2', 'Vettore normale', 'p. 10–11', 'Un vettore normale al grafico di f(x, y) = xy nel punto (2, 3, 6) è', ['(−3, −2, 1)', '(−2, −3, 1)', '(3, 2, 1)', '(3, 2, 6)'], 'Il vettore è (−∂f/∂x, −∂f/∂y, 1) con ∇f(2, 3) = (3, 2).'],
  ['P12', 'v2b-3', 'Derivata direzionale', 'p. 12', 'f(x, y) = x² − xy. La derivata in (2, 1) lungo v = (3/5, 4/5) vale', ['1/5', '17/5', '1', '−1/5'], '∇f = (2x − y, −x) = (3, −2) e il prodotto scalare con v è 9/5 − 8/5.'],
  ['P13', 'v2b-3', 'Tangente a un livello', 'p. 11', 'La retta tangente alla curva x² + xy + y² = 7 nel punto (1, 2) è', ['4x + 5y = 14', '5x + 4y = 13', '5x − 4y = −3', '4x − 5y = −6'], 'La curva è un livello: la normale è ∇f = (2x + y, x + 2y) = (4, 5).'],
  ['P14', 'v2b-3', 'Pendenza massima', 'p. 10', 'f(x, y) = x²y. Nel punto (1, 2) la massima derivata direzionale lungo un versore vale', ['√17', '5', '4', '√5'], 'È il modulo del gradiente: ∇f = (2xy, x²) = (4, 1).'],
  ['P15', 'v2b-3', 'Superficie implicita', 'p. 11', 'Il piano tangente alla sfera x² + y² + z² = 14 nel punto (1, 2, 3) è', ['x + 2y + 3z = 14', 'x + 2y + 3z = 0', '2x + 4y + 6z = 14', '3x + 2y + z = 10'], 'La normale è il gradiente di x² + y² + z², cioè (2, 4, 6), parallelo a (1, 2, 3).'],
  ['P16', 'v2c-1', 'Derivata mista', 'p. 12', 'f(x, y) = x³y². La derivata mista ∂²f/∂x∂y nel punto (1, 1) vale', ['6', '5', '2', '3'], 'Prima x: 3x²y². Poi y: 6x²y.'],
  ['P17', 'v2c-1', 'Una matrice Hessiana', 'p. 12', 'La matrice Hessiana di f(x, y) = e^{xy} nell’origine ha righe', ['(0, 1) e (1, 0)', '(1, 0) e (0, 1)', '(0, 0) e (0, 0)', '(1, 1) e (1, 1)'], 'e^{xy} = 1 + xy + …: il termine xy viene dalle due derivate miste, che valgono 1.'],
  ['P18', 'v2c-2', 'Prodotto di sviluppi', 'p. 12', 'Lo sviluppo di ordine 2 di e^{x}·cos y nell’origine è', ['1 + x + x²/2 − y²/2', '1 + x + x²/2 + y²/2', '1 + x − xy + y²/2', '1 + x + x² − y²'], 'Si moltiplicano 1 + x + x²/2 e 1 − y²/2, tenendo solo i termini fino al grado 2.'],
  ['P19', 'v2c-2', 'Funzione composta', 'p. 12', 'Nello sviluppo di ordine 2 di log(1 + x + 2y) nell’origine il coefficiente di xy è', ['−2', '2', '−1', '0'], 'log(1 + t) = t − t²/2 + …, con t = x + 2y: −(x + 2y)²/2 contiene −2xy.'],
  ['P20', 'v2c-2', 'Fuori dall’origine', 'p. 12', 'f(x, y) = x²y. Con x = 1 + h e y = 1 + k la parte di grado 2 dello sviluppo in (1, 1) è', ['h² + 2hk', '2h² + 2hk', 'h² + hk', 'h² + 2hk + k²'], '(1 + h)²(1 + k) = 1 + 2h + k + h² + 2hk + h²k. Il termine h²k ha grado 3.'],

  ['D1', 'v2b-2', 'Differenziabile, quindi continua', 'p. 9, 12', 'Usando lo sviluppo di ordine 1, dimostra che se f è differenziabile in un punto allora in quel punto è continua e ha derivata in ogni direzione v, uguale a ∇f·v.'],
  ['D2', 'v2b-3', 'Il gradiente è ortogonale ai livelli', 'p. 10', 'Dimostra che il gradiente è ortogonale alla curva di livello. Dimostra anche che, fra i versori, quello di ∇f dà la derivata direzionale più grande.'],
  ['D3', 'v2b-2', 'Un controesempio', 'p. 9', 'Considera f(x, y) = xy/(x² + y²) fuori dall’origine e f(0, 0) = 0. Mostra che nell’origine esistono le due derivate parziali ma f non è continua. Quale ipotesi del teorema del differenziale totale viene a mancare?'],

  ['ex-23-1', 'v2a-2', 'Appello 2023, limite con un parametro', '1° appello 2023, es. 1', 'Nel primo quadrante, x ≥ 0 e y ≥ 0, considera f(x, y) = x² + y^{α} − xy², con α > 0. Per quali α esiste il limite di f per |(x, y)| → +∞? Quando esiste, quanto vale?'],
  ['ex-17c1-1', 'v2a-2', 'Compitino 2017/18, limiti all’infinito', '1° compitino 2017/18, es. 1', 'f(x, y, z) = (x + y + z)·arctg(yz). Studia il limite per |(x, y, z)| → +∞: (a) in tutto lo spazio; (b) restando nell’insieme A dei punti con x ≥ 1 e 0 ≤ y ≤ z ≤ 1/x.']
 ]
});
AN_II.formule(2, 'Calcolo differenziale in più variabili', function (f, A) {
 var F = [A.txt('f', 'f(x, y)', 'funzione', 'x²·y + y²'), A.txt('x', 'x₀', 'prima coordinata', '1'), A.txt('y', 'y₀', 'seconda coordinata', '2')], P = function (d) { return [A.num(d, 'x'), A.num(d, 'y')]; };
 f('de-livello', 'v2a-1', 'Curva di livello', 'C_m = {(x, y) : f(x, y) = m}', { cond: '$m$ è un numero fissato: è la quota del taglio orizzontale.', nota: 'Il grafico sta nello spazio, la curva di livello nel piano $xy$. Livelli fitti: superficie ripida.', fonte: 'p. 10', voci: 'RA1 Q2 P1' });
 f('de-limite', 'v2a-2', 'Limite con le coordinate polari', '|f(ρ·cos θ, ρ·sen θ) − L| ≤ g(ρ) → 0', { cond: 'La maggiorazione $g(ρ)$ non deve contenere $θ$. Per $ρ → 0$ dà il limite nell’origine, per $ρ → +∞$ quello all’infinito.', nota: 'Per dire che il limite non esiste bastano due strade con valori diversi. Per dire che esiste nessun numero di strade basta.', fonte: 'p. 6', voci: 'RA2 Q3 P2 P3 P4 P5 ex-23-1' });
 f('de-gradiente', 'v2b-1', 'Gradiente', '∇f = (§f{∂f}{∂x}, §f{∂f}{∂y})', { cond: 'Ogni derivata parziale si calcola trattando le altre variabili come costanti.', fonte: 'p. 8', voci: 'RA3 Q4 P6 P7 P8', v: F, fn: function (d) { var g = A.piu(d.f, ['x', 'y']), p = P(d); return [A.r('∂f/∂x', 'derivata rispetto a x', A.der(g, 0, p)), A.r('∂f/∂y', 'derivata rispetto a y', A.der(g, 1, p))]; }, es: { d: { f: 'x²·y + y²', x: '1', y: '2' }, r: '"∂f/∂y","derivata rispetto a y",4.99999' } });
 f('de-tangente', 'v2b-2', 'Piano tangente al grafico', 'z = f(x_0, y_0) + ∇f(x_0, y_0)·(x − x_0, y − y_0)', { cond: '$f$ differenziabile nel punto: basta che le derivate parziali esistano e siano continue in un intorno.', nota: 'Un vettore normale è $(−∇f, 1)$. L’errore del piano è $o(|(h, k)|)$.', der: 'È lo sviluppo di Taylor di ordine 1.', fonte: 'p. 9–10', voci: 'RA4 Q5 P9 P10 P11 D1', v: F, fn: function (d) { var g = A.piu(d.f, ['x', 'y']), p = P(d), a = A.der(g, 0, p), b = A.der(g, 1, p); return [A.r('a', 'coefficiente di x', a), A.r('b', 'coefficiente di y', b), A.r('c', 'termine noto in z = ax + by + c', g(p[0], p[1]) - a * p[0] - b * p[1])]; }, es: { d: { f: 'x² + y²', x: '1', y: '2' }, r: 'z = ax + by + c",-4.99999' } });
 f('de-direzione', 'v2b-3', 'Derivata direzionale', 'D_v f = ∇f·v ,   |D_v f| ≤ |∇f|§t{ se }|v| = 1', { cond: '$f$ differenziabile. Per leggere una pendenza $v$ deve avere modulo 1.', nota: '$∇f$ è ortogonale alla curva di livello e indica la direzione di massima crescita.', fonte: 'p. 10–12', voci: 'RA5 Q6 P12 P13 P14 P15 D2', v: F.concat([A.txt('u', 'v₁', 'direzione, prima componente', '3/5'), A.txt('w', 'v₂', 'direzione, seconda componente', '4/5')]), fn: function (d) { var g = A.piu(d.f, ['x', 'y']), p = P(d), a = A.der(g, 0, p), b = A.der(g, 1, p); return [A.r('Dᵥf', 'derivata lungo v', a * A.num(d, 'u') + b * A.num(d, 'w')), A.r('|∇f|', 'massima pendenza', Math.hypot(a, b))]; }, es: { d: { f: 'x² − x·y', x: '2', y: '1', u: '3/5', w: '4/5' }, r: '"derivata lungo v",0.19999' } });
 f('de-hessiana', 'v2c-1', 'Matrice Hessiana', '∇^2f = [[∂^2f/∂x^2, ∂^2f/∂x∂y], [∂^2f/∂y∂x, ∂^2f/∂y^2]]', { cond: 'È simmetrica se le derivate seconde sono continue (Schwarz).', nota: 'Negli appunti $∇^2f$ è questa matrice. In altri libri lo stesso simbolo indica il laplaciano.', fonte: 'p. 12', voci: 'RA6 Q7 P16 P17', v: F, fn: function (d) { var g = A.piu(d.f, ['x', 'y']), p = P(d); return [A.r('∂²f/∂x²', 'due volte x', A.der2(g, 0, 0, p)), A.r('∂²f/∂x∂y', 'derivata mista', A.der2(g, 0, 1, p)), A.r('∂²f/∂y²', 'due volte y', A.der2(g, 1, 1, p))]; }, es: { d: { f: 'x³·y²', x: '1', y: '1' }, r: '"derivata mista",6' } });
 f('de-taylor', 'v2c-2', 'Taylor di ordine 2', 'f(x_0 + h, y_0 + k) = f + ∇f·(h, k) + §f{1}{2}(f_xx·h^2 + 2f_xy·hk + f_yy·k^2) + o(h^2 + k^2)', { cond: 'Tutte le derivate sono calcolate in $(x_0, y_0)$. Servono derivate seconde continue vicino al punto.', nota: 'Il termine misto compare due volte: è da lì che viene il 2.', fonte: 'p. 12', voci: 'RA7 Q8 P18 P19 P20' });
});

/* ==================== Blocco 3 · Massimi e minimi ==================== */
AN_II.blocco({
 n: 3, titolo: 'Massimi e minimi',
 nota: 'Appunti 2025/26, p. 16–21. Ti servono gradiente, curve di livello e matrice Hessiana del Blocco 2, e gli autovalori di una matrice simmetrica.',
 dispense: [
  { id: 'v3a', nome: 'Massimi e minimi locali', nota: 'p. 16–17', unita: [
   { id: 'v3a-1', nome: '1 · Punti critici', rif: 'p. 16' },
   { id: 'v3a-2', nome: '2 · Massimo, minimo o sella', rif: 'p. 16–17' }] },
  { id: 'v3b', nome: 'Esistono davvero?', nota: 'p. 18–21', unita: [
   { id: 'v3b-1', nome: '3 · Weierstrass e il comportamento lontano', rif: 'p. 18–21' }] },
  { id: 'v3c', nome: 'Massimi e minimi vincolati', nota: 'p. 18–20', unita: [
   { id: 'v3c-1', nome: '4 · Un vincolo: parametrizzare o Lagrange', rif: 'p. 18–19' },
   { id: 'v3c-2', nome: '5 · Due vincoli insieme', rif: 'p. 20' }] },
  { id: 'v3d', nome: 'Estremi assoluti su un dominio', nota: 'p. 20–21', unita: [
   { id: 'v3d-1', nome: '6 · Interno, bordo, spigoli', rif: 'p. 20–21' }] }],
 voci: [
  ['RA1', 'v3a-1', 'Punti critici', 'p. 16', 'Che cosa vuol dire che un punto è di minimo locale? Quali ipotesi servono per concludere che lì il gradiente è zero? Il viceversa vale?'],
  ['RA2', 'v3a-2', 'Hessiana e autovalori', 'p. 16–17', 'In un punto critico interno, che cosa dicono gli autovalori λ_{m} e λ_{M} della matrice Hessiana? In quali casi non basta guardarli?'],
  ['RA3', 'v3b-1', 'Quando massimo e minimo esistono', 'p. 19–21', 'Enuncia il teorema di Weierstrass. Che cosa vuol dire chiuso e limitato? Che cosa puoi dire se l’insieme è tutto il piano e f tende a +∞ lontano?'],
  ['RA4', 'v3c-1', 'Moltiplicatore di Lagrange', 'p. 18–19', 'Cerchi i massimi e i minimi di f sulla curva g(x, y) = c. Quale condizione imponi? Quali punti vanno controllati a parte? Perché di solito ∇f non è zero?'],
  ['RA5', 'v3c-2', 'Più vincoli', 'p. 20', 'Scrivi la condizione di Lagrange con due vincoli nello spazio. Quale ipotesi serve sui gradienti dei vincoli? Che cosa vuol dire in termini di vettori tangenti?'],
  ['RA6', 'v3d-1', 'La procedura completa', 'p. 20–21', 'Elenca i passi per trovare massimo e minimo assoluti di f su un dominio chiuso e limitato. Perché non serve classificare i punti trovati?'],

  ['Q1', 'v3a-1', 'Condizione necessaria', 'p. 16', 'f ha un massimo locale in un punto interno al dominio e lì esiste il gradiente. Allora in quel punto', ['∇f = 0', '∇f punta verso l’alto', 'la matrice Hessiana è zero', 'f ha anche il massimo assoluto'], 'Se una derivata parziale non fosse zero, muovendoti in quella direzione, in uno dei due versi, f crescerebbe.'],
  ['Q2', 'v3a-1', 'Il viceversa', 'p. 16', 'Sai solo che ∇f(P) = 0, con P interno. Il punto P', ['può essere massimo, minimo o nessuno dei due', 'è un massimo oppure un minimo locale', 'è un punto di sella', 'è un minimo locale'], 'Gradiente nullo vuol dire piano tangente orizzontale. Per xy nell’origine succede, ma è una sella.'],
  ['Q3', 'v3a-2', 'Autovalori discordi', 'p. 16', 'In un punto critico la matrice Hessiana ha autovalori −1 e 5. Il punto è', ['un punto di sella', 'un minimo locale', 'un massimo locale', 'non classificabile con questi dati'], 'In una direzione f curva in giù, in un’altra curva in su.'],
  ['Q4', 'v3a-2', 'Un autovalore nullo', 'p. 16', 'In un punto critico la matrice Hessiana ha autovalori 0 e 3. Allora il punto', ['non è un massimo locale; può essere un minimo oppure no', 'è un minimo locale, perché nessun autovalore è negativo', 'è un punto di sella, perché un autovalore è nullo', 'può essere un massimo, un minimo oppure una sella'], 'L’autovalore 3 dà una direzione in cui si sale, quindi il massimo è escluso. Nell’altra direzione decidono i termini successivi: x² + y⁴ ha un minimo, x² − y⁴ no.'],
  ['Q5', 'v3b-1', 'Chiuso e limitato', 'p. 20–21', 'Quale di questi insiemi del piano è chiuso e limitato?', ['x² + 4y² ≤ 4', 'x² + y² < 1', 'xy = 1', 'y ≥ x²'], 'Il primo contiene il bordo e sta in un disco di raggio 2. Al secondo manca il bordo, gli altri due arrivano lontano quanto vuoi.'],
  ['Q6', 'v3b-1', 'Senza bordo', 'p. 21', 'f è continua su tutto il piano e tende a +∞ per |(x, y)| → +∞. Allora f', ['ha minimo ma non massimo', 'ha massimo ma non minimo', 'ha sia massimo sia minimo', 'può non avere né massimo né minimo'], 'Lontano i valori sono enormi, quindi basta cercare il minimo in un disco. Il massimo non c’è perché f supera ogni numero.'],
  ['Q7', 'v3c-1', 'Che cosa dice Lagrange', 'p. 18', 'P è un massimo di f sulla curva g(x, y) = c e ∇g(P) ≠ 0. Allora in P', ['∇f è parallelo a ∇g', '∇f è zero', '∇f è tangente alla curva', '∇f è ortogonale a ∇g'], 'Lungo la curva f non può crescere: ∇f non ha componente tangente, quindi sta sulla normale, come ∇g. Può anche essere zero, ma non è obbligatorio.'],
  ['Q8', 'v3c-2', 'Due vincoli', 'p. 20', 'Nello spazio cerchi i massimi di f con i vincoli g₁ = c₁ e g₂ = c₂. La condizione è', ['∇f è una combinazione di ∇g₁ e ∇g₂', '∇f è parallelo sia a ∇g₁ sia a ∇g₂', '∇f è ortogonale a ∇g₁ e a ∇g₂', '∇f è la somma di ∇g₁ e ∇g₂'], 'Vale se ∇g₁ e ∇g₂ non sono paralleli. I coefficienti λ₁ e λ₂ sono due numeri qualsiasi.'],
  ['Q9', 'v3d-1', 'Un massimo sul bordo', 'p. 20', 'Il massimo assoluto di f su un disco chiuso sta sul bordo. In quel punto', ['∇f può essere diverso da zero', '∇f è zero', 'la matrice Hessiana è definita negativa', 'f non è derivabile'], 'La condizione ∇f = 0 vale solo nei punti interni. Sul bordo f potrebbe crescere ancora uscendo dal dominio.'],

  ['P1', 'v3a-1', 'Un punto critico', 'p. 16', 'Il punto critico di f(x, y) = x² + xy + y² − 3x è', ['(2, −1)', '(1, 1)', '(3/2, 0)', '(−2, 1)'], '2x + y = 3 e x + 2y = 0: dalla seconda x = −2y, quindi −3y = 3.'],
  ['P2', 'v3a-1', 'Quanti punti critici', 'p. 16', 'Quanti punti critici ha f(x, y) = xy(3 − x − y)?', ['4', '1', '3', '2'], '∇f = (y(3 − 2x − y), x(3 − x − 2y)). Vengono (0, 0), (3, 0), (0, 3) e (1, 1).'],
  ['P3', 'v3a-2', 'Una forma quadratica', 'p. 17', 'Per f(x, y) = x² + 3xy + y² l’origine è', ['un punto di sella', 'un minimo locale', 'un massimo locale', 'un minimo assoluto'], 'La Hessiana ha righe (2, 3) e (3, 2), con autovalori −1 e 5. Infatti sulla retta y = −x vale −x².'],
  ['P4', 'v3a-2', 'Una cubica', 'p. 16', 'Per f(x, y) = x³ − 3x + y² il punto (−1, 0) è', ['un punto di sella', 'un massimo locale', 'un minimo locale', 'un punto non critico'], 'La Hessiana è diagonale con elementi 6x = −6 e 2.'],
  ['P5', 'v3a-2', 'Con un parametro', 'p. 17', 'L’origine è un minimo locale di f(x, y) = x² + kxy + y² con Hessiana definita positiva quando', ['−2 < k < 2', 'k > 0', 'k < 2', '−1 < k < 1'], 'Gli autovalori sono 2 − k e 2 + k: sono positivi entrambi solo per |k| < 2.'],
  ['P6', 'v3a-2', 'Il valore minimo', 'p. 16', 'f(x, y) = x⁴ + y⁴ − 4xy ha un minimo locale in (1, 1). Il valore è', ['−2', '−4', '0', '2'], '1 + 1 − 4 = −2. La Hessiana in (1, 1) ha autovalori 8 e 16.'],
  ['P7', 'v3a-2', 'Quando la Hessiana non basta', 'p. 16', 'Per f(x, y) = x² − y⁴ l’origine è', ['un punto di sella', 'un minimo locale', 'un massimo locale', 'un punto in cui il gradiente non è zero'], 'Gli autovalori sono 2 e 0, quindi si guarda la funzione: sull’asse x è positiva, sull’asse y è negativa.'],
  ['P8', 'v3b-1', 'Minimo su tutto il piano', 'p. 21', 'Il minimo di f(x, y) = x² + y² − 2x + 4y su tutto il piano vale', ['−5', '5', '0', '−3'], 'f = (x − 1)² + (y + 2)² − 5. Esiste perché f → +∞ lontano.'],
  ['P9', 'v3b-1', 'Estremo inferiore non raggiunto', 'p. 21', 'Su tutto il piano f(x, y) = 1/(1 + x² + y²)', ['ha massimo 1 e non ha minimo', 'ha massimo 1 e minimo 0', 'non ha massimo e ha minimo 0', 'non ha né massimo né minimo'], 'Il massimo è in (0, 0). I valori si avvicinano a 0 quanto vuoi, ma non lo raggiungono mai.'],
  ['P10', 'v3c-1', 'Lineare su una circonferenza', 'p. 18', 'Il massimo di x + 2y sulla circonferenza x² + y² = 5 vale', ['5', '3', '√5', '10'], 'Il gradiente (1, 2) deve essere parallelo a (x, y): i punti sono ±(1, 2).'],
  ['P11', 'v3c-1', 'Distanza da una retta', 'p. 18', 'Il minimo di x² + y² sulla retta 3x + 4y = 10 vale', ['4', '2', '10', '100/7'], '(2x, 2y) parallelo a (3, 4): x = 3k, y = 4k con 25k = 10. Viene (6/5, 8/5), a distanza 2 dall’origine.'],
  ['P12', 'v3c-1', 'Prodotto su un’ellisse', 'p. 18', 'Il massimo di xy sull’ellisse x² + 4y² = 8 vale', ['2', '4', '1', '√2'], 'Dalle condizioni y = 2λx e x = 8λy si ricava x² = 4y², quindi 8y² = 8 e il punto è (2, 1).'],
  ['P13', 'v3c-1', 'Sostituire il vincolo', 'p. 18', 'Il massimo di x² + y sulla circonferenza x² + y² = 1 vale', ['5/4', '1', '2', '3/2'], 'Sulla curva x² = 1 − y²: resta 1 − y² + y con −1 ≤ y ≤ 1, massimo per y = 1/2.'],
  ['P14', 'v3c-1', 'Tre variabili', 'p. 19', 'Il massimo di x + 2y + 2z sulla sfera x² + y² + z² = 9 vale', ['9', '5', '27', '3'], '(1, 2, 2) ha modulo 3. Il punto è (1, 2, 2) stesso, e il valore è 1 + 4 + 4.'],
  ['P15', 'v3c-1', 'La scatola migliore', 'p. 19', 'Una scatola chiusa a forma di parallelepipedo ha superficie totale 24 m². Il volume massimo, in m³, è', ['8', '4', '16', '24'], 'Dal sistema di Lagrange i tre lati sono uguali: 6a² = 24, quindi a = 2.'],
  ['P16', 'v3c-2', 'Cilindro e piano', 'p. 20', 'Il massimo di z sull’insieme x² + y² = 1, x + y + z = 1 vale', ['1 + √2', '1', '2', '3'], 'z = 1 − x − y e x + y ha minimo −√2 sulla circonferenza.'],
  ['P17', 'v3c-2', 'Il punto più vicino', 'p. 20', 'Il minimo di x² + y² + z² sulla retta x + y + z = 3, x − z = 2 vale', ['5', '3', '9', '4'], 'Con x = z + 2 e y = 1 − 2z viene 6z² + 5: il punto è (2, 1, 0).'],
  ['P18', 'v3d-1', 'Massimo su un disco', 'p. 20', 'Il massimo di x² + y² − 2x sul disco x² + y² ≤ 4 vale', ['8', '4', '0', '−1'], 'L’unico punto critico interno è (1, 0), con valore −1. Sul bordo f = 4 − 2x, massimo in (−2, 0).'],
  ['P19', 'v3d-1', 'Prodotto su un triangolo', 'p. 20', 'Il massimo di xy sul triangolo x ≥ 0, y ≥ 0, x + y ≤ 4 vale', ['4', '2', '16', '8'], 'Sui due lati sugli assi vale 0. Su x + y = 4 è x(4 − x), massimo in (2, 2). Dentro il gradiente non si annulla.'],
  ['P20', 'v3d-1', 'Massimo su un quadrato', 'p. 20', 'Il massimo di x² + y² − x − y sul quadrato 0 ≤ x ≤ 2, 0 ≤ y ≤ 2 vale', ['4', '2', '−1/2', '8'], 'Le due variabili sono separate: t² − t su [0, 2] arriva al più a 2, per t = 2. Il massimo è nel vertice (2, 2).'],
  ['P21', 'v3d-1', 'Bordo curvo', 'p. 20', 'Il massimo di x − y sull’insieme x² ≤ y ≤ 4 vale', ['1/4', '−2', '0', '1/2'], 'Dentro il gradiente è (1, −1), mai zero. Sulla parabola x − x² è massima per x = 1/2; ai vertici viene −2 e −6.'],

  ['D1', 'v3a-1', 'Perché il gradiente si annulla', 'p. 16', 'Dimostra che in un punto di massimo o minimo locale interno, se il gradiente esiste, è zero. Dove usi l’ipotesi che il punto è interno?'],
  ['D2', 'v3c-1', 'Perché vale la condizione di Lagrange', 'p. 18', 'Dimostra nel piano che in un massimo di f sulla curva g(x, y) = c, con ∇g ≠ 0, i gradienti di f e g sono paralleli. Mostra con un esempio che cosa può succedere se ∇g = 0.'],
  ['D3', 'v3b-1', 'Weierstrass su tutto il piano', 'p. 21', 'Dimostra che una funzione continua su tutto il piano che tende a +∞ per |(x, y)| → +∞ ha minimo. Vale anche per un insieme chiuso e illimitato?'],

  ['ex-17c1-2', 'v3a-2', 'Compitino 2017/18, punti stazionari', '1° compitino 2017/18', 'f(x, y) = −x⁴ − y⁴ + y². Trova i punti critici e stabilisci per ciascuno se è di massimo locale, di minimo locale o di sella.'],
  ['ex-17c1-3', 'v3d-1', 'Compitino 2017/18, una calotta', '1° compitino 2017/18', 'Trova massimo e minimo di x + y + z sull’insieme dei punti con x² + y² − z = 8 e z ≤ 0.'],
  ['ex-17a1-1', 'v3c-1', 'Appello 2017, vincolo illimitato', 'Appello 2017', 'Studia estremo inferiore e superiore di x² + 2y² + z² sull’insieme x² + y² + x²z² = 1, e di’ se sono minimo e massimo.'],
  ['ex-18a2-1', 'v3d-1', 'Appello 2018, un modulo', 'Appello 2018', 'Trova massimo e minimo di |x − y²| sull’insieme x² + y⁴ ≤ 4 e i punti in cui sono raggiunti.'],
  ['ex-18a2-2', 'v3a-2', 'Appello 2018, tre punti critici', 'Appello 2018', 'f(x, y) = x² − xy² + arctg(y⁴). Trova e classifica i punti critici, poi calcola estremo inferiore e superiore di f sul piano.'],
  ['ex-18a3-1', 'v3c-2', 'Appello 2018, due vincoli', 'Appello 2018', 'Trova massimo e minimo di x − y + z sull’insieme xy + z = 1, x² + y² = 1.'],
  ['ex-23-2', 'v3d-1', 'Appello 2023, dominio nello spazio', '1° appello 2023, es. 2', 'Trova massimo e minimo di x − 2y + z sull’insieme x² + y + z² ≤ 1, y ≥ 0.'],
  ['ex-sd-1', 'v3d-1', 'Compitino senza anno, dominio illimitato', '1° compitino, anno non indicato', 'Studia estremo inferiore e superiore di x² + y² − 4xy sull’insieme 0 ≤ xy ≤ 1, y ≥ 1, e di’ se sono raggiunti.'],
  ['ex-sd-2', 'v3a-2', 'Compitino senza anno, due punti critici', '1° compitino, anno non indicato', 'f(x, y) = x³ − y³ + 3x²y². Trova e classifica i punti critici. Quanto valgono estremo inferiore e superiore sul piano?']
 ]
});
AN_II.formule(3, 'Massimi e minimi', function (f, A) {
 f('mm-critico', 'v3a-1', 'Punto critico', '∇f(x_0, y_0) = 0', { cond: 'È necessario se il punto è interno, è di massimo o minimo locale e il gradiente esiste. Non è sufficiente.', nota: 'Sul bordo del dominio questa condizione non vale.', fonte: 'p. 16', voci: 'RA1 Q1 Q2 P1 P2 D1' });
 f('mm-autovalori', 'v3a-2', 'Autovalori della matrice Hessiana', 'λ_{m,M} = §f{a + c}{2} ∓ §r{(§f{a − c}{2})^2 + b^2}', { cond: 'In un punto critico interno, con $a = f_xx$, $b = f_xy$, $c = f_yy$. Tutti e due positivi: minimo. Tutti e due negativi: massimo. Segni opposti: sella.', nota: 'Se uno è zero e l’altro no, uno dei due tra massimo e minimo è escluso e il resto si decide guardando $f$.', der: 'Il prodotto $λ_m λ_M$ è $ac − b^2$, la somma è $a + c$.', fonte: 'p. 16–17', voci: 'RA2 Q3 Q4 P3 P4 P5 P6 P7 ex-17c1-2 ex-18a2-2 ex-sd-2', v: [A.txt('a', 'f_xx', 'derivata seconda in x', '12'), A.txt('b', 'f_xy', 'derivata mista', '−4'), A.txt('c', 'f_yy', 'derivata seconda in y', '12')], fn: function (d) { var a = A.num(d, 'a'), b = A.num(d, 'b'), c = A.num(d, 'c'), m = (a + c) / 2, r = Math.hypot((a - c) / 2, b); return [A.r('λ_m', 'autovalore minore', m - r), A.r('λ_M', 'autovalore maggiore', m + r)]; }, es: { d: { a: '12', b: '−4', c: '12' }, r: '"autovalore minore",8' } });
 f('mm-esistenza', 'v3b-1', 'Quando esistono', 'f §t{ continua, } X §t{ chiuso e limitato} ⇒ §t{ massimo e minimo esistono}', { cond: 'È il teorema di Weierstrass. Se $X$ è chiuso ma non limitato e $f → +∞$ lontano, esiste il minimo. Se $f → −∞$, esiste il massimo.', nota: 'Se lontano $f → 0$, esiste il massimo quando $f$ è positiva in almeno un punto.', fonte: 'p. 19–21', voci: 'RA3 Q5 Q6 P8 P9 D3 ex-sd-1' });
 f('mm-lagrange', 'v3c-1', 'Moltiplicatore di Lagrange', '∇f = λ∇g ,   g(x, y) = c', { cond: 'Per un massimo o minimo di $f$ sulla curva $g = c$, se $∇g ≠ 0$ in quel punto. Con $n$ variabili è identica.', nota: 'Controlla a parte i punti del vincolo con $∇g = 0$ e gli eventuali estremi della curva.', der: 'Lungo la curva $∇f·v = 0$ e $∇g·v = 0$: i due gradienti stanno sulla stessa normale.', fonte: 'p. 18–19', voci: 'RA4 Q7 P10 P11 P12 P13 P14 P15 D2 ex-17a1-1' });
 f('mm-duevincoli', 'v3c-2', 'Lagrange con due vincoli', '∇f = λ_1∇g_1 + λ_2∇g_2 ,   g_1 = c_1 ,   g_2 = c_2', { cond: '$∇g_1$ e $∇g_2$ linearmente indipendenti nel punto.', nota: 'Nello spazio equivale a dire che il determinante con righe $∇f$, $∇g_1$, $∇g_2$ è zero.', fonte: 'p. 20', voci: 'RA5 Q8 P16 P17 ex-18a3-1' });
 f('mm-dominio', 'v3d-1', 'Estremi assoluti su un dominio', '§t{candidati: } ∇f = 0 §t{ dentro} ,   ∇f = λ∇g §t{ sul bordo} ,   §t{vertici e spigoli}', { cond: 'Dominio chiuso e limitato, $f$ continua: massimo e minimo esistono e sono tra i candidati. Basta confrontare i valori.', nota: 'Scarta i candidati che cadono fuori dal dominio. Aggiungi i punti in cui $f$ non è derivabile.', fonte: 'p. 20–21', voci: 'RA6 Q9 P18 P19 P20 P21 ex-17c1-3 ex-18a2-1 ex-23-2' });
});
