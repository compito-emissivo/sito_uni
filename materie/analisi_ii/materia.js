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

/* ==================== Blocco 4 · Funzioni vettoriali e cambi di coordinate ==================== */
AN_II.blocco({
 n: 4, titolo: 'Funzioni vettoriali e cambi di coordinate',
 nota: 'Appunti 2025/26, p. 13–15, e programma del corso per gli operatori nelle altre coordinate. Ti servono derivate parziali, gradiente e Hessiana del Blocco 2, prodotto di matrici e prodotto vettoriale.',
 dispense: [
  { id: 'v4a', nome: 'La matrice delle derivate', nota: 'p. 13', unita: [
   { id: 'v4a-1', nome: '1 · Una funzione con più uscite', rif: 'p. 13' },
   { id: 'v4a-2', nome: '2 · Comporre vuol dire moltiplicare matrici', rif: 'p. 13' }] },
  { id: 'v4b', nome: 'Divergenza, rotore, laplaciano', nota: 'p. 14–15', unita: [
   { id: 'v4b-1', nome: '3 · Divergenza', rif: 'p. 14–15' },
   { id: 'v4b-2', nome: '4 · Rotore', rif: 'p. 14–15' },
   { id: 'v4b-3', nome: '5 · Laplaciano', rif: 'p. 14' }] },
  { id: 'v4c', nome: 'Altre coordinate', nota: 'programma', unita: [
   { id: 'v4c-1', nome: '6 · Coordinate polari', rif: 'programma' },
   { id: 'v4c-2', nome: '7 · Coordinate cilindriche e sferiche', rif: 'programma' }] }],
 voci: [
  ['RA1', 'v4a-1', 'La matrice ∇F', 'p. 13', 'Che cosa sono righe e colonne della matrice ∇F per F da ℝⁿ a ℝᵐ? Scrivi lo sviluppo di ordine 1 e spiega le dimensioni di ogni termine.'],
  ['RA2', 'v4a-2', 'Funzione composta', 'p. 13', 'Scrivi la regola per la matrice delle derivate di G∘F. In quale punto si calcola ciascuna matrice, e perché l’ordine non si può scambiare?'],
  ['RA3', 'v4b-1', 'Divergenza', 'p. 14–15', 'Definisci div F. Che tipo di oggetto è, che cosa misura e perché non dipende dagli assi scelti?'],
  ['RA4', 'v4b-2', 'Rotore', 'p. 14–15', 'Scrivi rot F nello spazio e nel piano. Che cosa misura? Quanto vale il rotore di un gradiente?'],
  ['RA5', 'v4b-3', 'Laplaciano', 'p. 14', 'Definisci Δf in due modi. Che cosa confronta il laplaciano? Quando una funzione si dice armonica?'],
  ['RA6', 'v4c-1', 'Gradiente e laplaciano in polari', 'programma', 'Scrivi i vettori e_{ρ} ed e_{θ}, il gradiente e il laplaciano in coordinate polari. Da dove viene il fattore 1/ρ?'],
  ['RA7', 'v4c-2', 'Cilindriche e sferiche', 'programma', 'Scrivi x, y, z in coordinate cilindriche e sferiche, dicendo da dove si misurano gli angoli. Quanto vale il determinante della matrice delle derivate nei due casi?'],

  ['Q1', 'v4a-1', 'Le dimensioni', 'p. 13', 'F porta punti dello spazio in vettori del piano. La sua matrice ∇F ha', ['2 righe e 3 colonne', '3 righe e 2 colonne', '3 righe e 3 colonne', '2 righe e 2 colonne'], 'Una riga per ogni componente in uscita, una colonna per ogni variabile in entrata.'],
  ['Q2', 'v4a-1', 'Che cosa c’è in una riga', 'p. 13', 'La riga i della matrice ∇F contiene', ['il gradiente della componente F_{i}', 'le derivate di tutte le componenti rispetto a x_{i}', 'le derivate seconde di F_{i}', 'le componenti di F calcolate nel punto'], 'Le derivate di tutte le componenti rispetto a x_{i} stanno invece nella colonna i.'],
  ['Q3', 'v4a-2', 'L’ordine giusto', 'p. 13', 'F va da ℝ² a ℝ³ e G va da ℝ³ a ℝ². La matrice delle derivate di G∘F in x è', ['∇G(F(x)) · ∇F(x)', '∇F(x) · ∇G(F(x))', '∇G(x) · ∇F(x)', '∇G(∇F(x))'], 'La funzione che agisce per prima sta a destra. ∇G va calcolata nel punto in cui F ti ha portato.'],
  ['Q4', 'v4b-1', 'Che cos’è', 'p. 14', 'La divergenza di un campo di vettori F è', ['una funzione a valori reali', 'un altro campo di vettori', 'una matrice quadrata', 'un vettore ortogonale a F'], 'È la traccia di ∇F: un numero in ogni punto.'],
  ['Q5', 'v4b-1', 'Che cosa dice il segno', 'p. 14', 'In un punto div F > 0. Da un cerchietto abbastanza piccolo attorno a quel punto', ['esce più flusso di quanto ne entra', 'F punta sempre verso l’esterno', 'F gira in senso antiorario', 'il modulo di F cresce in ogni direzione'], 'La divergenza è un bilancio fra uscita ed entrata. F può anche attraversare il cerchietto tutto nello stesso verso.'],
  ['Q6', 'v4b-2', 'Rotore di un gradiente', 'p. 14', 'F = ∇f, con f di classe C² nello spazio. Allora', ['rot F = 0 in ogni punto', 'div F = 0 in ogni punto', 'F è costante', 'rot F = f'], 'Ogni componente del rotore è la differenza di due derivate miste di f, che per Schwarz sono uguali.'],
  ['Q7', 'v4b-3', 'Una scrittura senza senso', 'p. 14', 'f è una funzione e F un campo di vettori nello spazio. Quale scrittura non ha senso?', ['rot(div F)', 'div(rot F)', 'rot(∇f)', '∇(div F)'], 'div F è una funzione, e il rotore si calcola solo su un campo di vettori.'],
  ['Q8', 'v4c-1', 'La componente lungo θ', 'programma', 'In coordinate polari la componente di ∇f lungo e_{θ} è', ['(1/ρ)·∂f/∂θ', '∂f/∂θ', 'ρ·∂f/∂θ', '(1/ρ²)·∂f/∂θ'], 'Se θ cresce di dθ il punto si sposta di ρ·dθ. La pendenza è variazione diviso spostamento vero.'],
  ['Q9', 'v4c-2', 'Un angolo bloccato', 'programma', 'In coordinate sferiche, con φ misurato dal semiasse z positivo, l’equazione φ = π/2 descrive', ['il piano xy', 'l’asse z', 'il piano yz', 'un cono di apertura π/2'], 'A 90 gradi dall’asse z sei alla quota z = ρ cos φ = 0.'],

  ['P1', 'v4a-1', 'Il determinante', 'p. 13', 'F(x, y) = (x²y, x + y³). Il determinante di ∇F nel punto (1, 2) vale', ['47', '49', '48', '16'], '∇F ha righe (2xy, x²) e (1, 3y²): in (1, 2) sono (4, 1) e (1, 12), quindi 48 − 1.'],
  ['P2', 'v4a-1', 'Un valore vicino', 'p. 13', 'F(1, 1) = (2, 3) e ∇F(1, 1) = [[1, 2], [0, −1]]. L’approssimazione di ordine 1 di F(1,1; 0,9) è', ['(1,9; 3,1)', '(2,1; 2,9)', '(2,3; 3,1)', '(1,9; 2,9)'], 'Lo spostamento è (0,1; −0,1). La matrice lo porta in (0,1 − 0,2; 0,1) = (−0,1; 0,1).'],
  ['P3', 'v4a-2', 'Derivata di una composta', 'p. 13', 'g(x, y) = f(x² − y², xy) e ∇f(0, 1) = (3, −1). Allora ∂g/∂x in (1, 1) vale', ['5', '7', '−7', '2'], 'In (1, 1) l’argomento di f è (0, 1). Moltiplico 3 per 2x = 2 e −1 per y = 1: 6 − 1.'],
  ['P4', 'v4a-2', 'La funzione inversa', 'p. 13', '∇F(P) = [[2, 1], [1, 1]] e F è invertibile vicino a P, con inversa derivabile. La matrice delle derivate dell’inversa in F(P) è', ['[[1, −1], [−1, 2]]', '[[1/2, 1], [1, 1]]', '[[1, 1], [1, 2]]', '[[2, −1], [−1, 1]]'], 'Componendo F e la sua inversa si ottiene l’identità, quindi le due matrici sono inverse. Il determinante è 1.'],
  ['P5', 'v4b-1', 'Un conto diretto', 'p. 14', 'La divergenza di F = (x²y, y²z, z²x) in (1, 2, 3) vale', ['22', '11', '12', '18'], '2xy + 2yz + 2zx = 4 + 12 + 6.'],
  ['P6', 'v4b-1', 'Divergenza nulla', 'p. 14', 'F = (ax² + y, 3xy) ha divergenza nulla in tutto il piano per a uguale a', ['−3/2', '3/2', '−3', '0'], 'div F = 2ax + 3x deve essere zero per ogni x.'],
  ['P7', 'v4b-2', 'Rotore nel piano', 'p. 15', 'Il rotore di F = (−y³, x³) in (1, 2) vale', ['15', '9', '−9', '0'], 'D₁F₂ − D₂F₁ = 3x² + 3y² = 3 + 12.'],
  ['P8', 'v4b-2', 'Rotore nello spazio', 'p. 14', 'Il rotore di F = (yz, 2xz, 3xy) è', ['(x, −2y, z)', '(x, 2y, z)', '(−x, 2y, −z)', '(5x, 4y, 3z)'], 'Le componenti sono 3x − 2x, y − 3y, 2z − z.'],
  ['P9', 'v4b-3', 'Laplaciano', 'p. 14', 'Il laplaciano di x³y + y² in (1, 2) vale', ['14', '12', '8', '2'], 'Derivate seconde pure: 6xy e 2. In (1, 2) danno 12 + 2.'],
  ['P10', 'v4b-3', 'Funzione armonica', 'p. 14', 'ax² + y² − 3z² è armonica per a uguale a', ['2', '−2', '3', '1'], 'Il laplaciano è 2a + 2 − 6 e deve essere zero.'],
  ['P11', 'v4c-1', 'Modulo del gradiente', 'programma', 'In coordinate polari f = ρ² sen(2θ). Nei punti con ρ = 3 il modulo di ∇f vale', ['6', '9', '3', '18'], 'Le componenti sono 2ρ sen(2θ) e 2ρ cos(2θ): il modulo è 2ρ per ogni θ.'],
  ['P12', 'v4c-1', 'Laplaciano radiale nel piano', 'programma', 'Nel piano il laplaciano di ρ³ è', ['9ρ', '6ρ', '12ρ', '3ρ²'], 'f″ + f′/ρ = 6ρ + 3ρ. Con la sola derivata seconda manca un pezzo.'],
  ['P13', 'v4c-1', 'Derivata rispetto a θ', 'programma', 'Nel punto (0, 2) il gradiente è ∇f = (2, 1). In quel punto ∂f/∂θ vale', ['−4', '4', '−2', '2'], '∂f/∂θ = −y·∂f/∂x + x·∂f/∂y = −2·2 + 0.'],
  ['P14', 'v4c-2', 'Da cartesiane a sferiche', 'programma', 'Il punto (1, 1, √2) ha coordinate sferiche', ['ρ = 2, θ = π/4, φ = π/4', 'ρ = 2, θ = π/4, φ = π/3', 'ρ = √2, θ = π/4, φ = π/4', 'ρ = 4, θ = π/4, φ = π/6'], 'ρ² = 1 + 1 + 2 = 4, cos φ = √2/2, e x = y > 0 dà θ = π/4.'],
  ['P15', 'v4c-2', 'Laplaciano radiale nello spazio', 'programma', 'Nello spazio, con ρ distanza dall’origine, il laplaciano di ρ⁴ è', ['20ρ²', '12ρ²', '16ρ²', '4ρ²'], 'f″ + 2f′/ρ = 12ρ² + 8ρ². Nel piano sarebbe 16ρ².'],
  ['P16', 'v4c-2', 'Il determinante delle sferiche', 'programma', 'In coordinate sferiche, con ρ = 2 e φ = π/6, il modulo del determinante della matrice delle derivate vale', ['2', '4', '1', '2√3'], 'È ρ² sen φ = 4 · 1/2.'],
  ['P17', 'v4b-2', 'Una giostra', 'p. 14', 'Una giostra ruota a 3 rad/s: la velocità dei suoi punti è v = (−3y, 3x, 0). Il modulo di rot v, in 1/s, vale', ['6', '3', '9', '0'], 'La terza componente è 3 − (−3). In un moto rigido il rotore è il doppio della velocità angolare.'],

  ['D1', 'v4b-2', 'Due identità', 'p. 14', 'Dimostra che, per funzioni e campi di classe C², rot(∇f) = 0 e div(rot F) = 0. Quale teorema usi?'],
  ['D2', 'v4c-1', 'Laplaciano in polari', 'programma', 'Ricava la formula del laplaciano in coordinate polari partendo dalla divergenza del gradiente. Verificala su f = x² + y².'],
  ['D3', 'v4b-1', 'Un campo radiale a divergenza nulla', 'p. 14', 'Nello spazio, fuori dall’origine, F(P) = |P|^{a}·P. Calcola div F e trova l’esponente a per cui è zero. A quale legge fisica corrisponde?']
 ]
});
AN_II.formule(4, 'Funzioni vettoriali e cambi di coordinate', function (f, A) {
 var XY = [A.txt('x', 'x₀', 'prima coordinata', '1'), A.txt('y', 'y₀', 'seconda coordinata', '2')], XYZ = XY.concat([A.txt('z', 'z₀', 'terza coordinata', '3')]), PQ = [A.txt('P', 'P(x, y)', 'prima componente', 'x²·y'), A.txt('Q', 'Q(x, y)', 'seconda componente', 'x + y³')], TRE = [A.txt('P', 'F₁', 'prima componente', 'x²·y'), A.txt('Q', 'F₂', 'seconda componente', 'y²·z'), A.txt('R', 'F₃', 'terza componente', 'z²·x')];
 function due(d) { var n = ['x', 'y'], p = [A.num(d, 'x'), A.num(d, 'y')], P = A.piu(d.P, n), Q = A.piu(d.Q, n); return [A.der(P, 0, p), A.der(P, 1, p), A.der(Q, 0, p), A.der(Q, 1, p)]; }
 function tre(d) { var n = ['x', 'y', 'z'], p = [A.num(d, 'x'), A.num(d, 'y'), A.num(d, 'z')], F = [d.P, d.Q, d.R].map(function (s) { return A.piu(s, n); }); return function (i, j) { return A.der(F[i], j, p); }; }
 f('fv-matrice', 'v4a-1', 'Sviluppo di ordine 1', 'F(x_0 + h) = F(x_0) + ∇F(x_0)·h + o(|h|)', { cond: '$F$ di classe C¹ vicino al punto, scritta in colonna. La riga $i$ di $∇F$ è il gradiente di $F_i$.', nota: 'Righe quante le uscite, colonne quante le variabili. Con due variabili e due uscite, $|det ∇F|$ dice di quanto si ingrandisce una piccola area.', fonte: 'p. 13', voci: 'RA1 Q1 Q2 P1 P2', v: PQ.concat(XY), fn: function (d) { var m = due(d); return [A.r('D₁P', 'riga 1, colonna 1', m[0]), A.r('D₂P', 'riga 1, colonna 2', m[1]), A.r('D₁Q', 'riga 2, colonna 1', m[2]), A.r('D₂Q', 'riga 2, colonna 2', m[3]), A.r('det', 'determinante', m[0] * m[3] - m[1] * m[2])]; }, es: { d: { P: 'x²·y', Q: 'x + y³', x: '1', y: '2' }, r: '"determinante",47' } });
 f('fv-composta', 'v4a-2', 'Funzione composta', '∇(G∘F)(x) = ∇G(F(x))·∇F(x)', { cond: '$F$ e $G$ di classe C¹. L’arrivo di $F$ sta nel dominio di $G$.', nota: 'Prodotto righe per colonne, nell’ordine scritto. Se $G$ è l’inversa di $F$, la sua matrice è l’inversa di $∇F$.', der: 'Si sostituisce lo sviluppo di ordine 1 di $F$ in quello di $G$.', fonte: 'p. 13', voci: 'RA2 Q3 P3 P4' });
 f('fv-divergenza', 'v4b-1', 'Divergenza', 'div F = D_1 F_1 + D_2 F_2 + D_3 F_3 = tr(∇F)', { cond: 'Campo con tante componenti quante sono le variabili. Nel piano mancano i termini con indice 3.', nota: 'È una funzione, non un vettore.', fonte: 'p. 14–15', voci: 'RA3 Q4 Q5 P5 P6 D3', v: TRE.concat(XYZ), fn: function (d) { var D = tre(d); return [A.r('div F', 'divergenza nel punto', D(0, 0) + D(1, 1) + D(2, 2))]; }, es: { d: { P: 'x²·y', Q: 'y²·z', R: 'z²·x', x: '1', y: '2', z: '3' }, r: '"divergenza nel punto",2' } });
 f('fv-rotore', 'v4b-2', 'Rotore', 'rot F = (D_2 F_3 − D_3 F_2 , D_3 F_1 − D_1 F_3 , D_1 F_2 − D_2 F_1)', { cond: 'Campo nello spazio. Nel piano si tiene solo il numero $D_1 F_2 − D_2 F_1$.', nota: 'Il rotore di un gradiente è zero, la divergenza di un rotore è zero (funzioni di classe C²).', fonte: 'p. 14–15', voci: 'RA4 Q6 P7 P8 P17 D1', v: TRE.concat(XYZ), fn: function (d) { var D = tre(d); return [A.r('R₁', 'prima componente', D(2, 1) - D(1, 2)), A.r('R₂', 'seconda componente', D(0, 2) - D(2, 0)), A.r('R₃', 'terza componente', D(1, 0) - D(0, 1))]; }, es: { d: { P: 'y·z', Q: '2·x·z', R: '3·x·y', x: '1', y: '2', z: '3' }, r: '"seconda componente",-' } });
 f('fv-laplaciano', 'v4b-3', 'Laplaciano', 'Δf = div(∇f) = D_1^2 f + D_2^2 f + D_3^2 f', { cond: '$f$ con derivate seconde. È la traccia della matrice Hessiana $∇²f$.', nota: 'Se $Δf = 0$ la funzione si dice armonica.', fonte: 'p. 14', voci: 'RA5 Q7 P9 P10', v: [A.txt('f', 'f(x, y)', 'funzione', 'x³·y + y²')].concat(XY), fn: function (d) { var g = A.piu(d.f, ['x', 'y']), p = [A.num(d, 'x'), A.num(d, 'y')]; return [A.r('Δf', 'laplaciano nel punto', A.der2(g, 0, 0, p) + A.der2(g, 1, 1, p))]; }, es: { d: { f: 'x³·y + y²', x: '1', y: '2' }, r: '"laplaciano nel punto",1' } });
 f('fv-polari', 'v4c-1', 'Gradiente in coordinate polari', '∇f = §f{∂f}{∂ρ} e_ρ + §f{1}{ρ} §f{∂f}{∂θ} e_θ', { cond: '$x = ρ cos θ$, $y = ρ sen θ$, con $ρ > 0$. I due vettori sono $e_ρ = (cos θ, sen θ)$ ed $e_θ = (−sen θ, cos θ)$.', nota: 'I due vettori cambiano da punto a punto. Il determinante del cambio è $ρ$.', der: 'Un aumento $dθ$ sposta il punto di $ρ dθ$: la pendenza è $∂f/∂θ$ diviso $ρ$.', fonte: 'programma', voci: 'RA6 Q8 P11 P13' });
 f('fv-lappolari', 'v4c-1', 'Laplaciano in coordinate polari', 'Δf = §f{∂^2 f}{∂ρ^2} + §f{1}{ρ} §f{∂f}{∂ρ} + §f{1}{ρ^2} §f{∂^2 f}{∂θ^2}', { cond: '$ρ > 0$, $f$ di classe C². In coordinate cilindriche si aggiunge $∂²f/∂z²$.', nota: 'Se $f$ dipende solo da $ρ$ restano i primi due termini.', fonte: 'programma', voci: 'RA6 P12 D2' });
 f('fv-sferiche', 'v4c-2', 'Coordinate sferiche', 'x = ρ sen φ cos θ ,   y = ρ sen φ sen θ ,   z = ρ cos φ', { cond: '$ρ ≥ 0$ distanza dall’origine, $0 ≤ φ ≤ π$ dal semiasse $z$ positivo, $0 ≤ θ < 2π$ attorno all’asse.', nota: 'Il modulo del determinante è $ρ² sen φ$. Nelle cilindriche è $ρ$, ma lì $ρ$ è la distanza dall’asse $z$. Altri libri scambiano i nomi dei due angoli.', fonte: 'programma', voci: 'RA7 Q9 P14 P16', v: [A.txt('x', 'x', 'prima coordinata', '1'), A.txt('y', 'y', 'seconda coordinata', '1'), A.txt('z', 'z', 'terza coordinata', '√2')], fn: function (d) { var x = A.num(d, 'x'), y = A.num(d, 'y'), z = A.num(d, 'z'), r = Math.hypot(x, y, z), t = Math.atan2(y, x), F = Math.atan2(Math.hypot(x, y), z); return [A.r('ρ', 'distanza dall’origine', r), A.r('θ', 'angolo attorno all’asse z', t < 0 ? t + 2 * Math.PI : t, 'rad'), A.r('φ', 'angolo dall’asse z', F, 'rad'), A.r('ρ² sen φ', 'modulo del determinante', r * r * Math.sin(F))]; }, es: { d: { x: '1', y: '1', z: '√2' }, r: '"modulo del determinante",2.828' } });
 f('fv-lapradiale', 'v4c-2', 'Laplaciano di una funzione radiale nello spazio', 'Δf = f″(ρ) + §f{2}{ρ} f′(ρ)', { cond: '$f$ dipende solo da $ρ$, distanza dall’origine, con $ρ > 0$.', nota: 'Nel piano il 2 diventa 1. La funzione $1/ρ$ è armonica nello spazio, $log ρ$ nel piano.', der: 'È $(1/ρ²)$ per la derivata di $ρ² f′$: il flusso di $∇f$ attraverso sfere vicine.', fonte: 'programma', voci: 'RA7 P15' });
});

/* ==================== Blocco 5 · Integrali multipli ==================== */
AN_II.blocco({
 n: 5, titolo: 'Integrali multipli',
 nota: 'Appunti 2025/26, p. 22–31, 35 e 45–46; la derivazione sotto il segno di integrale viene dal programma. Ti servono gli integrali in una variabile di Analisi 1, la matrice delle derivate del Blocco 4 e, per Gauss-Green, il lavoro del Blocco 1.',
 dispense: [
  { id: 'v5a', nome: 'Calcolare per fette', nota: 'p. 22–27', unita: [
   { id: 'v5a-1', nome: '1 · Che cosa misura un integrale doppio', rif: 'p. 22, 25–27' },
   { id: 'v5a-2', nome: '2 · Fubini e descrizione del dominio', rif: 'p. 25–26' },
   { id: 'v5a-3', nome: '3 · Volumi per sezioni e solidi di rotazione', rif: 'p. 22–24' }] },
  { id: 'v5b', nome: 'Cambiare variabili', nota: 'p. 27–31', unita: [
   { id: 'v5b-1', nome: '4 · La formula e i cambi lineari', rif: 'p. 27–29, 31' },
   { id: 'v5b-2', nome: '5 · Integrali in coordinate polari', rif: 'p. 29, 31' },
   { id: 'v5b-3', nome: '6 · Integrali tripli', rif: 'p. 29–30' }] },
  { id: 'v5c', nome: 'Usare gli integrali', nota: 'p. 27, 35, 45–46', unita: [
   { id: 'v5c-1', nome: '7 · Massa e baricentro', rif: 'p. 27, 35' },
   { id: 'v5c-2', nome: '8 · Derivare sotto il segno di integrale', rif: 'programma' },
   { id: 'v5c-3', nome: '9 · Gauss-Green: dal bordo all’area', rif: 'p. 45–46' }] }],
 voci: [
  ['RA1', 'v5a-1', 'Significato dell’integrale', 'p. 25–27', 'Che cosa rappresenta l’integrale di f su un dominio D del piano, se f cambia segno? Descrivi anche la somma approssimata che gli si avvicina.'],
  ['RA2', 'v5a-2', 'Teorema di Fubini', 'p. 25–26', 'Scrivi i due ordini di integrazione per un dominio D. Da che cosa possono dipendere gli estremi interni? E quelli esterni?'],
  ['RA3', 'v5a-3', 'Sezioni, dischi e gusci', 'p. 23–24', 'Scrivi la formula del volume per sezioni e le due formule per i solidi di rotazione, attorno all’asse x e attorno all’asse y. Da dove viene ciascuna?'],
  ['RA4', 'v5b-1', 'Cambio di variabile', 'p. 27–28', 'Scrivi la formula del cambio di variabile in due dimensioni. Che cos’è J, perché c’è il valore assoluto e quali condizioni deve avere g?'],
  ['RA5', 'v5b-2', 'Da dxdy a coordinate polari', 'p. 29', 'Che cosa diventa dxdy in coordinate polari, e perché? Quali indizi nel dominio e nella funzione suggeriscono il cambio?'],
  ['RA6', 'v5b-3', 'Integrali tripli', 'p. 29–30', 'Descrivi tre modi di calcolare un integrale triplo: per fili, per fette e in coordinate sferiche. Quando conviene ciascuno?'],
  ['RA7', 'v5c-1', 'Massa e baricentro', 'p. 27, 35', 'Scrivi massa e baricentro di un corpo con densità variabile. Che cosa succede con densità costante, e come aiutano le simmetrie?'],
  ['RA8', 'v5c-2', 'Derivare un integrale con parametro', 'programma', 'Scrivi la derivata di g(t) = ∫_{a}^{b} f(t, x) dx e la versione con gli estremi che dipendono da t. Quali ipotesi bastano?'],
  ['RA9', 'v5c-3', 'Gauss-Green', 'p. 45–46', 'Enuncia il teorema di Gauss-Green e di’ come va orientato il bordo. Come lo usi per calcolare un’area?'],

  ['Q1', 'v5a-1', 'Integrare 1', 'p. 25', 'L’integrale della funzione costante 1 su un dominio D del piano dà', ['l’area di D', 'il perimetro di D', 'sempre 1', 'il baricentro di D'], 'È il volume di un cilindro di base D e altezza 1, che ha lo stesso numero dell’area di D.'],
  ['Q2', 'v5a-1', 'Una simmetria', 'p. 25', 'D è simmetrico rispetto all’asse y e f(−x, y) = −f(x, y). L’integrale di f su D', ['è zero', 'è il doppio di quello su metà dominio', 'è positivo', 'dipende dall’area di D'], 'I contributi di (x, y) e (−x, y) sono opposti e si cancellano.'],
  ['Q3', 'v5a-2', 'Gli estremi', 'p. 25–26', 'Integri prima in y e poi in x. Gli estremi dell’integrale interno', ['possono dipendere da x', 'possono dipendere da y', 'devono essere numeri', 'sono gli stessi di quello esterno'], 'Fissato x, la fetta va da un bordo all’altro. Gli estremi esterni invece devono essere numeri, se no il risultato conterrebbe ancora una variabile.'],
  ['Q4', 'v5a-3', 'Attorno all’asse y', 'p. 24', 'La regione 0 ≤ y ≤ f(x), 0 ≤ a ≤ x ≤ b ruota attorno all’asse y. Il volume è', ['∫_{a}^{b} 2πx·f(x) dx', '∫_{a}^{b} π·f(x)² dx', '∫_{a}^{b} 2π·f(x) dx', '∫_{a}^{b} πx²·f(x) dx'], 'Ogni striscia verticale descrive un guscio cilindrico di raggio x, altezza f(x) e spessore dx.'],
  ['Q5', 'v5b-1', 'Il segno del determinante', 'p. 27', 'Nella formula del cambio di variabile, se det ∇g = −3 in ogni punto, il fattore da scrivere è', ['3', '−3', '1/3', '−1/3'], 'Serve un ingrandimento di area, che è positivo: J = |det ∇g|. Il segno dice solo che la figura è ribaltata.'],
  ['Q6', 'v5b-2', 'Il fattore che manca', 'p. 29', 'In coordinate polari dxdy diventa', ['ρ dρ dθ', 'dρ dθ', 'ρ² dρ dθ', '(1/ρ) dρ dθ'], 'La celletta ha lati dρ e ρ dθ.'],
  ['Q7', 'v5b-3', 'In coordinate sferiche', 'p. 30', 'Con φ misurato dall’asse z, dxdydz diventa', ['ρ² sen φ dρ dφ dθ', 'ρ sen φ dρ dφ dθ', 'ρ² cos φ dρ dφ dθ', 'ρ² sen θ dρ dφ dθ'], 'I tre spostamenti sono dρ, ρ dφ e ρ sen φ dθ.'],
  ['Q8', 'v5c-1', 'Dove sta il baricentro', 'p. 35', 'Il baricentro di un corpo omogeneo', ['può stare fuori dal corpo', 'sta sempre dentro il corpo', 'sta sempre sul bordo', 'esiste solo se il corpo è simmetrico'], 'In una corona circolare il baricentro è il centro del foro. Sta sempre dentro solo se il corpo è convesso.'],
  ['Q9', 'v5c-2', 'Estremi fissi', 'programma', 'f è di classe C¹ e g(t) = ∫_{0}^{1} f(t, x) dx. Allora g′(t) è', ['∫_{0}^{1} ∂f/∂t (t, x) dx', 'f(t, 1) − f(t, 0)', '∫_{0}^{1} ∂f/∂x (t, x) dx', 'f(t, t)'], 'La derivata rispetto a t entra nell’integrale. L’opzione con f(t, 1) − f(t, 0) è invece l’integrale di ∂f/∂x.'],
  ['Q10', 'v5c-3', 'Il verso del bordo', 'p. 45', 'Percorri il bordo di D in senso orario invece che antiorario. Il lavoro di F lungo il bordo', ['cambia segno', 'non cambia', 'raddoppia', 'diventa zero'], 'Il versore tangente diventa l’opposto. Gauss-Green nella forma solita richiede il verso antiorario.'],

  ['P1', 'v5a-1', 'Un tappo piatto', 'p. 25', 'L’integrale di f(x, y) = 3 sul disco x² + y² ≤ 4 vale', ['12π', '6π', '4π', '36π'], 'Altezza 3 per area 4π.'],
  ['P2', 'v5a-1', 'Usare la simmetria', 'p. 25', 'L’integrale di x³ + 2 sul disco x² + y² ≤ 1 vale', ['2π', 'π', '2', '0'], 'x³ è dispari in x e il disco è simmetrico: contributo zero. Resta 2 per l’area π.'],
  ['P3', 'v5a-2', 'Sotto una parabola', 'p. 25', 'L’integrale di xy sull’insieme 0 ≤ x ≤ 1, 0 ≤ y ≤ x² vale', ['1/12', '1/6', '1/10', '1/4'], 'Interno: x·x⁴/2. Poi ∫_{0}^{1} x⁵/2 dx = 1/12.'],
  ['P4', 'v5a-2', 'Scambiare l’ordine', 'p. 26', '∫_{0}^{1} (∫_{x}^{1} f(x, y) dy) dx è uguale a', ['∫_{0}^{1} (∫_{0}^{y} f(x, y) dx) dy', '∫_{0}^{1} (∫_{y}^{1} f(x, y) dx) dy', '∫_{x}^{1} (∫_{0}^{1} f(x, y) dx) dy', '∫_{0}^{1} (∫_{0}^{x} f(x, y) dx) dy'], 'Il dominio è 0 ≤ x ≤ y ≤ 1. Fissato y, x va da 0 a y.'],
  ['P5', 'v5a-2', 'Un ordine impossibile', 'p. 26', '∫_{0}^{1} (∫_{x}^{1} e^{y²} dy) dx vale', ['(e − 1)/2', 'e − 1', 'e/2', '(e + 1)/2'], 'La primitiva di e^{y²} non si scrive. Scambiando l’ordine viene ∫_{0}^{1} y·e^{y²} dy.'],
  ['P6', 'v5a-2', 'Su un triangolo', 'p. 26', 'L’integrale di y sul triangolo di vertici (0, 0), (2, 0), (0, 1) vale', ['1/3', '1/2', '1/6', '2/3'], 'Fissato y, x va da 0 a 2 − 2y: ∫_{0}^{1} y(2 − 2y) dy = 1 − 2/3.'],
  ['P7', 'v5a-2', 'Variabili separate', 'p. 25', 'L’integrale di x·sen y sul rettangolo 0 ≤ x ≤ 2, 0 ≤ y ≤ π vale', ['4', '2', '0', '2π'], 'Il dominio è un rettangolo e la funzione è un prodotto: 2 · 2.'],
  ['P8', 'v5a-3', 'Rotazione attorno all’asse x', 'p. 24', 'La regione 0 ≤ y ≤ √x, 0 ≤ x ≤ 4 ruota attorno all’asse x. Il volume è', ['8π', '16π', '16π/3', '4π'], 'π∫_{0}^{4} x dx = 8π.'],
  ['P9', 'v5a-3', 'Rotazione attorno all’asse y', 'p. 24', 'La regione 0 ≤ y ≤ x − x², 0 ≤ x ≤ 1 ruota attorno all’asse y. Il volume è', ['π/6', 'π/30', 'π/12', 'π/3'], '2π∫_{0}^{1} x(x − x²) dx = 2π(1/3 − 1/4). Con π∫f² avresti ruotato attorno all’asse x.'],
  ['P10', 'v5a-3', 'Sezioni quadrate', 'p. 23', 'Un solido ha per base il disco x² + y² ≤ 1. Ogni sezione perpendicolare all’asse x è un quadrato con un lato sulla base. Il volume è', ['16/3', '4/3', '8/3', '4π/3'], 'Il lato è 2√(1 − x²), l’area 4(1 − x²). Integro da −1 a 1: 4 · 4/3.'],
  ['P11', 'v5b-1', 'Il fattore di area', 'p. 27', 'x = 2u + v, y = u − v. Allora dxdy è uguale a', ['3 dudv', 'dudv', '−3 dudv', '(1/3) dudv'], 'det = 2·(−1) − 1·1 = −3, e si prende il valore assoluto.'],
  ['P12', 'v5b-1', 'Area di un’ellisse', 'p. 31', 'L’area della regione x²/9 + y²/4 ≤ 1 è', ['6π', '36π', '13π', '5π'], 'Con x = 3u, y = 2v diventa il disco unitario, e J = 6.'],
  ['P13', 'v5b-1', 'Variabili ruotate', 'p. 29', 'L’integrale di (x + y)² sull’insieme |x + y| ≤ 1, |x − y| ≤ 1 vale', ['2/3', '4/3', '1/3', '8/3'], 'Con s = x + y, d = x − y si ha J = 1/2: (1/2)·(2/3)·2.'],
  ['P14', 'v5b-2', 'Una corona', 'p. 29', 'L’integrale di x² + y² sulla corona 1 ≤ x² + y² ≤ 4 vale', ['15π/2', '14π/3', '15π', '3π'], '2π∫_{1}^{2} ρ²·ρ dρ = 2π·15/4. Dimenticando il fattore ρ verrebbe 14π/3.'],
  ['P15', 'v5b-2', 'Un disco spostato', 'p. 31', 'In coordinate polari il disco x² + y² ≤ 2x è', ['|θ| ≤ π/2, 0 ≤ ρ ≤ 2 cos θ', '0 ≤ θ ≤ 2π, 0 ≤ ρ ≤ 2', '0 ≤ θ ≤ π, 0 ≤ ρ ≤ 2 sen θ', '|θ| ≤ π/2, 0 ≤ ρ ≤ cos θ'], 'ρ² ≤ 2ρ cos θ diventa ρ ≤ 2 cos θ, che chiede cos θ ≥ 0.'],
  ['P16', 'v5b-2', 'Mezzo disco', 'p. 29', 'L’integrale di y sul mezzo disco x² + y² ≤ 9, y ≥ 0 vale', ['18', '9', '27', '9π/2'], '∫_{0}^{π} sen θ dθ · ∫_{0}^{3} ρ² dρ = 2 · 9.'],
  ['P17', 'v5b-3', 'Dentro un paraboloide', 'p. 29', 'Il volume della regione x² + y² ≤ z ≤ 4 è', ['8π', '16π', '32π/3', '4π'], 'Per fette: area πz, e π∫_{0}^{4} z dz = 8π. Per fili: ∫(4 − ρ²) dxdy dà lo stesso.'],
  ['P18', 'v5b-3', 'Mezza palla', 'p. 30', 'L’integrale di z sull’insieme x² + y² + z² ≤ 4, z ≥ 0 vale', ['4π', '8π', '2π', '16π/3'], 'La fetta a quota z ha area π(4 − z²): π∫_{0}^{2} z(4 − z²) dz = π(8 − 4).'],
  ['P19', 'v5b-3', 'Uno spicchio di palla', 'p. 30', 'Il volume della parte di palla unitaria con φ ≤ π/4 è', ['(2 − √2)π/3', '√2·π/3', 'π/3', '(2 + √2)π/3'], '2π · (1/3) · (1 − cos(π/4)) = (2π/3)(1 − √2/2).'],
  ['P20', 'v5c-1', 'Una piastra più pesante sul bordo', 'p. 27', 'Un disco di raggio 2 m ha densità superficiale 1 + r in kg/m², dove r è la distanza dal centro in metri. La massa in kg è', ['28π/3', '4π', '12π', '8π'], '2π∫_{0}^{2} (1 + r)·r dr = 2π(2 + 8/3).'],
  ['P21', 'v5c-1', 'Baricentro di un triangolo', 'p. 35', 'Il baricentro del triangolo omogeneo di vertici (0, 0), (3, 0), (0, 6) è', ['(1, 2)', '(3/2, 3)', '(1, 3)', '(3/4, 3/2)'], 'Per un triangolo è la media dei vertici. Con l’integrale: x_{G} = (1/9)∫ x dxdy = 9/9.'],
  ['P22', 'v5c-1', 'Baricentro di mezza palla', 'p. 35', 'Mezza palla omogenea di raggio 8 cm appoggia sulla faccia piana. Il baricentro è a un’altezza, in cm, di', ['3', '4', '8/3', '2'], 'z_{G} = (πR⁴/4)/(2πR³/3) = 3R/8.'],
  ['P23', 'v5c-2', 'Un esponenziale con parametro', 'programma', 'g(t) = ∫_{0}^{1} e^{tx²} dx. Allora g′(0) vale', ['1/3', '1', '0', '1/2'], 'g′(t) = ∫_{0}^{1} x²·e^{tx²} dx, che per t = 0 è ∫_{0}^{1} x² dx.'],
  ['P24', 'v5c-2', 'Si muove anche l’estremo', 'programma', 'g(t) = ∫_{0}^{t} (tx + x²) dx. Allora g′(2) vale', ['10', '8', '2', '6'], 'Dall’estremo viene t·t + t² = 8. Da dentro viene ∫_{0}^{2} x dx = 2. Si sommano.'],
  ['P25', 'v5c-3', 'Lavoro di una rotazione', 'p. 45', 'Il lavoro di F = (−y, x) lungo la circonferenza x² + y² = 4, in senso antiorario, vale', ['8π', '4π', '0', '−8π'], 'rot F = 2, quindi 2 per l’area 4π.'],
  ['P26', 'v5c-3', 'Bordo di mezzo disco', 'p. 45', 'Il lavoro di F = (y², 3xy) lungo il bordo di x² + y² ≤ 1, y ≥ 0, in senso antiorario, vale', ['2/3', '10/3', '0', '4/3'], 'rot F = 3y − 2y = y, e l’integrale di y sul mezzo disco è 2 · 1/3.'],
  ['P27', 'v5c-3', 'Area dell’astroide', 'p. 46', 'L’area racchiusa dalla curva (cos³ t, sen³ t), 0 ≤ t ≤ 2π, è', ['3π/8', '3π/4', 'π/2', '3π/16'], 'Area = (1/2)∫(x y′ − y x′) dt = (3/2)∫ sen² t cos² t dt = (3/2)·(π/4).'],

  ['D1', 'v5b-3', 'La palla in due modi', 'p. 30', 'Calcola il volume della palla di raggio R per fette orizzontali e in coordinate sferiche. Poi spiega perché la derivata del volume rispetto a R è l’area della sfera.'],
  ['D2', 'v5c-1', 'Volume e baricentro', 'p. 24, 35', 'Una regione D del semipiano y > 0 ruota attorno all’asse x. Dimostra che il volume è l’area di D per la lunghezza della circonferenza descritta dal suo baricentro. Usalo per il volume di un toro.'],
  ['D3', 'v5c-3', 'Metà di Gauss-Green', 'p. 45', 'D è la regione a ≤ x ≤ b, h(x) ≤ y ≤ k(x). Dimostra che ∫_{D} −∂F₁/∂y dxdy è il lavoro del campo (F₁, 0) lungo il bordo percorso in senso antiorario.'],

  ['ex-sd-3', 'v5a-2', 'Compitino senza anno, un modulo', 'Compitino, anno non indicato', 'Calcola l’integrale di |y − sen x| sul rettangolo 0 ≤ x ≤ π, 0 ≤ y ≤ 2.'],
  ['ex-17a1-2', 'v5a-3', 'Appello 2017, triangolo che ruota', 'Appello 2017', 'Il triangolo di vertici (0, 1), (0, 2), (2, 3) ruota di un giro attorno all’asse x. Calcola il volume del solido e il suo baricentro.'],
  ['ex-17c2-2', 'v5a-3', 'Compitino 2017/18, modulo sulla palla', '2° compitino 2017/18', 'Calcola l’integrale di |z − 1| sulla palla x² + y² + z² ≤ 4.'],
  ['ex-17a1-3', 'v5b-2', 'Appello 2017, sotto un piano', 'Appello 2017', 'La superficie formata dai punti (u sen t, u cos t, u + u²), con 0 ≤ u ≤ 1, e il piano z = 2 delimitano un solido. Calcola il volume.'],
  ['ex-18a2-3', 'v5b-2', 'Appello 2018, disco spostato', 'Appello 2018', 'Sull’insieme x² + y² − 4y ≤ 0 calcola gli integrali di x e di √(x² + y²).'],
  ['ex-17c2-1', 'v5b-2', 'Compitino 2017/18, una cardioide', '2° compitino 2017/18', 'Sull’insieme x² + y² − y ≤ √(x² + y²) calcola gli integrali di y e di x.'],
  ['ex-18a3-2', 'v5b-3', 'Appello 2018, palla senza cilindro', 'Appello 2018', 'Calcola l’integrale di |z| sull’insieme x² + y² + z² ≤ 4, x² + y² ≥ 1.'],
  ['ex-23-3', 'v5b-3', 'Appello 2023, tre disuguaglianze', '1° appello 2023, es. 3', 'V è l’insieme 0 ≤ x − y ≤ 1, z² ≤ x + y ≤ z. (a) V è limitato? (b) Calcola l’integrale di x su V.'],
  ['ex-18a2-4', 'v5c-3', 'Appello 2018, una curva e una retta', 'Appello 2018', 'P(t) = (t − t², t² − 2t³), con 0 ≤ t ≤ 3/2. (a) La curva è semplice? (b) In quali punti incontra la retta y = 6x? (c) Calcola l’area racchiusa fra la curva e la retta.'],
  ['ex-17c3-1', 'v5c-3', 'Compitino 2017/18, area sotto una curva', '3° compitino 2017/18', 'Calcola l’area della regione delimitata dalla curva (cos t, t² − 1), 0 ≤ t ≤ 1, dalla retta x = cos 1 e dalla retta y = −1.']
 ]
});
AN_II.formule(5, 'Integrali multipli', function (f, A) {
 function simp(h, a, b, n) { n = n || 200; var s = h(a) + h(b), i, d = (b - a) / n; for (i = 1; i < n; i++) s += h(a + i * d) * (i % 2 ? 4 : 2); return s * d / 3; }
 var AB = [A.txt('a', 'a', 'estremo sinistro', '0'), A.txt('b', 'b', 'estremo destro', '1')], FX = function (v) { return A.txt('f', 'f(x)', 'funzione', v); };
 function somma(d, w) { var h = A.piu(d.f, ['x', 'y']), g = A.fun(d, 'g'), k = A.fun(d, 'k'); return simp(function (x) { return simp(function (y) { return h(x, y) * (w ? w(x, y) : 1); }, g(x), k(x), 40); }, A.num(d, 'a'), A.num(d, 'b'), 40); }
 var NORM = [A.txt('f', 'f(x, y)', 'funzione', 'x·y')].concat(AB, [A.txt('g', 'g(x)', 'bordo sotto', '0'), A.txt('k', 'k(x)', 'bordo sopra', 'x²')]);
 f('im-area', 'v5a-1', 'Area e valore medio', 'area(D) = ∫_D 1 dx dy ,   media = §f{1}{area(D)} ∫_D f dx dy', { cond: '$D$ limitato, $f$ continua.', nota: 'Se $D$ è simmetrico rispetto a un asse e $f$ è dispari nella variabile che cambia segno, l’integrale è zero.', fonte: 'p. 25–27', voci: 'RA1 Q1 Q2 P1 P2' });
 f('im-fubini', 'v5a-2', 'Teorema di Fubini', '∫_{D} f dx dy = ∫_{a}^{b} ( ∫_{g(x)}^{k(x)} f(x, y) dy ) dx', { cond: '$f$ continua su $D$: $a ≤ x ≤ b$, $g(x) ≤ y ≤ k(x)$. Con i ruoli scambiati vale lo stesso.', nota: 'Gli estremi interni possono dipendere dalla variabile esterna, quelli esterni sono numeri. Su un rettangolo $∫ p(x) q(y) = ∫ p · ∫ q$.', fonte: 'p. 25–26', voci: 'RA2 Q3 P3 P4 P5 P6 P7 ex-sd-3', v: NORM, fn: function (d) { return [A.r('∫ f', 'integrale sul dominio', somma(d))]; }, es: { d: { f: 'x·y', a: '0', b: '1', g: '0', k: 'x²' }, r: '"integrale sul dominio",0.0833' } });
 f('im-sezioni', 'v5a-3', 'Volume per sezioni', 'vol(V) = ∫_{a}^{b} area(V_x) dx', { cond: '$V_x$ è la sezione di $V$ con il piano perpendicolare all’asse nel punto $x$.', nota: 'L’asse si sceglie: conviene quello che dà sezioni di cui conosci l’area. Per integrare $h$ che dipende solo da $x$ si scrive $h(x)$ per l’area.', der: 'Somma di tanti cilindri sottili di base $V_x$.', fonte: 'p. 23', voci: 'RA3 P10 P17 P18 ex-17c2-2' });
 f('im-rotazione', 'v5a-3', 'Rotazione attorno all’asse x', 'vol = ∫_{a}^{b} π·f(x)^2 dx', { cond: '$f ≥ 0$, regione fra il grafico e l’asse $x$.', nota: 'Con due grafici si sottraggono i quadrati: $f^2 − g^2$, non $(f − g)^2$.', der: 'La sezione è un disco di raggio $f(x)$.', fonte: 'p. 24', voci: 'RA3 P8 ex-17a1-2', v: [FX('√x'), A.txt('a', 'a', 'estremo sinistro', '0'), A.txt('b', 'b', 'estremo destro', '4')], fn: function (d) { var h = A.fun(d, 'f'); return [A.r('vol', 'volume', simp(function (x) { return Math.PI * h(x) * h(x); }, A.num(d, 'a'), A.num(d, 'b')))]; }, es: { d: { f: '√x', a: '0', b: '4' }, r: '"volume",25.13' } });
 f('im-gusci', 'v5a-3', 'Rotazione attorno all’asse y', 'vol = ∫_{a}^{b} 2π·x·f(x) dx', { cond: '$0 ≤ a < b$, $f ≥ 0$.', nota: '$x$ è il raggio del guscio, $f(x)$ la sua altezza.', der: 'Un guscio aperto e steso è un foglio lungo $2πx$, alto $f(x)$, spesso $dx$.', fonte: 'p. 24', voci: 'RA3 Q4 P9', v: [FX('x − x²')].concat(AB), fn: function (d) { var h = A.fun(d, 'f'); return [A.r('vol', 'volume', simp(function (x) { return 2 * Math.PI * x * h(x); }, A.num(d, 'a'), A.num(d, 'b')))]; }, es: { d: { f: 'x − x²', a: '0', b: '1' }, r: '"volume",0.523' } });
 f('im-cambio', 'v5b-1', 'Cambio di variabile', '∫_{D} f(x, y) dx dy = ∫_{D′} f(g(t, u)) J(t, u) dt du ,   J = |det ∇g|', { cond: '$g$ di classe C¹, porta $D′$ su $D$ in modo biunivoco, tranne al più sul bordo.', nota: 'Se conosci solo il cambio inverso, il suo fattore è $1/J$. Per l’ellisse $x = au$, $y = bv$ si ha $J = ab$.', fonte: 'p. 27–28', voci: 'RA4 Q5 P11 P12 P13 ex-23-3' });
 f('im-polari', 'v5b-2', 'Coordinate polari', 'dx dy = ρ dρ dθ', { cond: '$x = ρ cos θ$, $y = ρ sen θ$. In coordinate cilindriche $dx dy dz = ρ dρ dθ dz$.', nota: 'Per un dominio con centro in $(a, b)$ usa $x = a + ρ cos θ$, $y = b + ρ sen θ$: il fattore è lo stesso.', der: 'La celletta ha lati $dρ$ e $ρ dθ$.', fonte: 'p. 29–30', voci: 'RA5 Q6 P14 P15 P16 ex-17a1-3 ex-18a2-3 ex-17c2-1' });
 f('im-sferiche', 'v5b-3', 'Coordinate sferiche', 'dx dy dz = ρ^2 sen φ dρ dφ dθ', { cond: '$φ$ dal semiasse $z$ positivo, $0 ≤ φ ≤ π$; $0 ≤ θ ≤ 2π$.', nota: 'Conviene se compaiono $x^2 + y^2 + z^2$ e coni con vertice nell’origine.', fonte: 'p. 30', voci: 'RA6 Q7 P19 D1' });
 f('im-fili', 'v5b-3', 'Integrale triplo per fili', '∫_{V} f dx dy dz = ∫_{D} ( ∫_{g(x, y)}^{k(x, y)} f dz ) dx dy', { cond: '$D$ è la proiezione di $V$ sul piano $xy$; su ogni punto di $D$ il filo va da $g$ a $k$.', nota: 'Con $f = 1$: volume = integrale della lunghezza dei fili.', fonte: 'p. 29', voci: 'RA6 P17 ex-18a3-2' });
 f('im-baricentro', 'v5c-1', 'Massa e baricentro', 'm = ∫_{D} ρ dx dy ,   x_G = §f{1}{m} ∫_{D} x·ρ dx dy', { cond: '$ρ$ è la densità. Le altre coordinate si calcolano allo stesso modo. Nello spazio si usa l’integrale triplo.', nota: 'Densità costante: al posto di $m$ c’è l’area, o il volume. Ogni asse di simmetria contiene il baricentro.', fonte: 'p. 27, 35', voci: 'RA7 Q8 P20 P21 P22 D2', v: [A.txt('f', 'ρ(x, y)', 'densità', '1')].concat([A.txt('a', 'a', 'estremo sinistro', '0'), A.txt('b', 'b', 'estremo destro', '3'), A.txt('g', 'g(x)', 'bordo sotto', '0'), A.txt('k', 'k(x)', 'bordo sopra', '6 − 2x')]), fn: function (d) { var m = somma(d), x = somma(d, function (a) { return a; }), y = somma(d, function (a, b) { return b; }); if (!(m > 0)) throw new Error('La massa deve essere positiva: controlla densità ed estremi.'); return [A.r('m', 'massa', m), A.r('x_{G}', 'prima coordinata', x / m), A.r('y_{G}', 'seconda coordinata', y / m)]; }, es: { d: { f: '1', a: '0', b: '3', g: '0', k: '6 − 2x' }, r: '"massa",' } });
 f('im-derivazione', 'v5c-2', 'Derivare sotto il segno di integrale', '§f{d}{dt} ∫_{a(t)}^{b(t)} f(t, x) dx = f(t, b)·b′ − f(t, a)·a′ + ∫_{a(t)}^{b(t)} §f{∂f}{∂t} dx', { cond: '$f$ e $∂f/∂t$ continue, $a$ e $b$ derivabili, intervallo limitato.', nota: 'Con estremi fissi resta solo l’ultimo termine.', der: 'Funzione composta: $t$ agisce attraverso l’estremo alto, quello basso e la funzione.', fonte: 'programma', voci: 'RA8 Q9 P23 P24' });
 f('im-gaussgreen', 'v5c-3', 'Gauss-Green', '∫_{∂D} F·τ dλ = ∫_{D} ( §f{∂F_2}{∂x} − §f{∂F_1}{∂y} ) dx dy', { cond: '$F$ di classe C¹ su tutto $D$, bordo percorso in senso antiorario. Se $D$ ha buchi, i bordi interni si percorrono in senso orario.', nota: 'Con $F = (−y/2, x/2)$ il rotore è 1 e il lavoro dà l’area: $§f{1}{2} ∫ (x y′ − y x′) dt$.', fonte: 'p. 45–46', voci: 'RA9 Q10 P25 P26 P27 D3 ex-18a2-4 ex-17c3-1' });
});

/* ==================== Blocco 6 · Campi conservativi ==================== */
AN_II.blocco({
 n: 6, titolo: 'Campi conservativi',
 nota: 'Appunti 2025/26, p. 36–39. Gli appunti danno teoremi e metodo ma pochi esempi: quelli di questo blocco, compreso il campo con il dominio bucato, sono costruiti da noi. Ti servono il lavoro (Blocco 1), il gradiente (Blocco 2), il rotore (Blocco 4) e Gauss-Green (Blocco 5).',
 dispense: [
  { id: 'v6a', nome: 'Lavoro e potenziale', nota: 'p. 36–38', unita: [
   { id: 'v6a-1', nome: '1 · Quando la strada non conta', rif: 'p. 36–37' },
   { id: 'v6a-2', nome: '2 · Il potenziale', rif: 'p. 36–38' }] },
  { id: 'v6b', nome: 'Riconoscerlo e trovarlo', nota: 'p. 38–39', unita: [
   { id: 'v6b-1', nome: '3 · Il controllo con il rotore', rif: 'p. 38' },
   { id: 'v6b-2', nome: '4 · Costruire un potenziale', rif: 'p. 39' }] },
  { id: 'v6c', nome: 'Il dominio conta', nota: 'p. 38', unita: [
   { id: 'v6c-1', nome: '5 · Domini con un buco', rif: 'p. 38' },
   { id: 'v6c-2', nome: '6 · Calcolare il lavoro con meno fatica', rif: 'p. 36–39' }] }],
 voci: [
  ['RA1', 'v6a-1', 'Campo conservativo', 'p. 37', 'Scrivi la definizione di campo conservativo e la versione equivalente con le curve chiuse. Perché le due dicono la stessa cosa?'],
  ['RA2', 'v6a-2', 'Potenziale e lavoro', 'p. 36–37', 'Che cos’è un potenziale V di F? Scrivi il lavoro di F da A a B usando V. Quanti potenziali ci sono, e che cosa cambia rispetto alla convenzione di Fisica?'],
  ['RA3', 'v6b-1', 'La condizione sulle derivate', 'p. 38', 'Quale condizione sulle derivate deve soddisfare un campo che ha un potenziale, in due e in tre dimensioni? Da quale teorema viene?'],
  ['RA4', 'v6b-2', 'Il metodo', 'p. 39', 'Descrivi i passi per trovare un potenziale di F = (F₁, F₂). Che cosa sostituisce la costante di integrazione, e perché?'],
  ['RA5', 'v6c-1', 'L’ipotesi sul dominio', 'p. 38', 'Rotore zero: quando basta per avere un potenziale? Scrivi l’ipotesi sul dominio e fai un esempio, nel piano e nello spazio, in cui manca.'],
  ['RA6', 'v6c-2', 'Scegliere la strada', 'p. 36–39', 'Devi calcolare il lavoro di un campo lungo una curva complicata. Elenca le strade possibili, in ordine, e quando si può usare ciascuna.'],

  ['Q1', 'v6a-1', 'Curve chiuse', 'p. 37', 'Il lavoro di F è zero su ogni curva chiusa di D. Allora il lavoro da A a B', ['dipende solo da A e da B', 'è zero per ogni A e B', 'dipende dalla lunghezza del cammino', 'è lo stesso da A a B e da B ad A'], 'Vai per una strada e torna per l’altra: il totale è zero, quindi le due strade danno lo stesso lavoro.'],
  ['Q2', 'v6a-2', 'Quanti potenziali', 'p. 37', 'D è fatto di un pezzo solo. Due potenziali dello stesso campo su D differiscono per', ['una costante', 'una funzione di x', 'il segno', 'un fattore'], 'La differenza ha gradiente zero in tutto D, quindi non cambia da punto a punto.'],
  ['Q3', 'v6a-2', 'Dal potenziale al lavoro', 'p. 36', 'Se F = ∇V, il lavoro di F lungo una curva da A a B è', ['V(B) − V(A)', 'V(A) − V(B)', 'V(A) + V(B)', 'V(B)·|B − A|'], 'Lungo la curva F·v è la derivata di V(P(t)). In Fisica compare il segno opposto perché si usa U = −V.'],
  ['Q4', 'v6b-1', 'Che cosa dice il rotore', 'p. 38', 'rot F = 0 in tutto D. Questa condizione è', ['necessaria, ma non sempre sufficiente, per avere un potenziale', 'sufficiente, ma non necessaria', 'necessaria e sufficiente per qualsiasi D', 'senza legame con il potenziale'], 'Un gradiente ha sempre rotore zero. Il viceversa dipende dalla forma di D.'],
  ['Q5', 'v6b-1', 'Trova l’intruso', 'p. 38', 'Quale di questi campi su tutto il piano non è conservativo?', ['(−y, x)', '(y, x)', '(x, y)', '(2xy, x²)'], '∂F₂/∂x − ∂F₁/∂y vale 2 per il primo e 0 per gli altri.'],
  ['Q6', 'v6b-2', 'La costante che non è costante', 'p. 39', 'Integri ∂V/∂x = F₁ rispetto a x. Al risultato devi aggiungere', ['una funzione della sola y', 'una costante numerica', 'una funzione della sola x', 'niente'], 'Derivando rispetto a x, tutto ciò che contiene solo y sparisce.'],
  ['Q7', 'v6c-1', 'Quale dominio va bene', 'p. 38', 'Su quale di questi domini un campo C¹ con rotore zero ha sicuramente un potenziale?', ['il piano senza la semiretta y = 0, x ≤ 0', 'il piano senza l’origine', 'la corona 1 < x² + y² < 4', 'il piano senza un disco'], 'Con la semiretta tagliata nessuna curva può girare intorno al buco. Negli altri tre casi sì.'],
  ['Q8', 'v6c-1', 'Un buco nello spazio', 'p. 38', 'F è C¹ con rotore zero su tutto lo spazio tranne un punto. Allora F', ['ha un potenziale', 'non ha un potenziale', 'ha un potenziale solo se è costante', 'può averlo o no'], 'Nello spazio una curva chiusa è sempre il bordo di una superficie che evita quel punto. Se mancasse un’intera retta, invece, non basterebbe.'],
  ['Q9', 'v6c-2', 'Due giri intorno al buco', 'p. 38', 'F ha rotore zero sul piano senza l’origine. I lavori lungo x² + y² = 1 e x² + y² = 9, tutti e due in senso antiorario,', ['sono uguali', 'sono tutti e due zero', 'stanno in rapporto 1 a 3', 'stanno in rapporto 1 a 9'], 'Nella corona fra le due il campo è C¹ e il rotore è zero: Gauss-Green dà differenza nulla.'],

  ['P1', 'v6a-1', 'Un campo facile', 'p. 37', 'Il lavoro di F = (2x, 3) lungo una curva qualsiasi da (0, 1) a (2, 5) vale', ['16', '12', '4', 'dipende dalla curva'], 'F₁ dx dà x² fra 0 e 2, cioè 4. F₂ dy dà 3·4 = 12.'],
  ['P2', 'v6a-1', 'Due strade a confronto', 'p. 37', 'F = (y, 0) va da (0, 0) a (1, 1) prima lungo y = x, poi lungo y = x². Il primo lavoro meno il secondo vale', ['1/6', '0', '1/2', '1/3'], '1/2 − 1/3. È diverso da zero: il campo non è conservativo.'],
  ['P3', 'v6a-2', 'Lavoro con il potenziale', 'p. 36', 'F = ∇V con V(x, y, z) = x²y + z³. Il lavoro da (1, 0, 1) a (2, 3, −1) vale', ['10', '12', '−10', '11'], 'V arrivo = 12 − 1 = 11, V partenza = 0 + 1 = 1.'],
  ['P4', 'v6a-2', 'Una molla in due direzioni', 'p. 36', 'Su un punto agisce la forza F = (−2x, −4y), in newton con x e y in metri. Il lavoro da (1, 1) all’origine, in joule, è', ['3', '−3', '6', '0'], 'V = −x² − 2y²: 0 − (−3) = 3. La forza tira verso l’origine, quindi il lavoro è positivo.'],
  ['P5', 'v6b-1', 'Un parametro', 'p. 38', 'F = (3x²y + ay², x³ + 4xy) ha un potenziale su tutto il piano per a uguale a', ['2', '4', '1', '−2'], '3x² + 2ay deve essere uguale a 3x² + 4y.'],
  ['P6', 'v6b-1', 'Un parametro nello spazio', 'p. 38', 'F = (2xy + z, x² + bz, x + 3y) ha un potenziale su tutto lo spazio per b uguale a', ['3', '1', '0', '−3'], '∂F₂/∂z = b deve essere uguale a ∂F₃/∂y = 3. Le altre due condizioni sono già vere.'],
  ['P7', 'v6b-2', 'Trovare V', 'p. 39', 'Un potenziale di F = (2xy + 3, x² − 2y) è', ['x²y + 3x − y²', 'x²y + 3x − 2y', 'x²y + 3x + y²', '2x²y + 3x − y²'], 'Deriva le proposte: solo la prima dà tutte e due le componenti.'],
  ['P8', 'v6b-2', 'Fissare la costante', 'p. 39', 'V è il potenziale di F = (y cos(xy) + 1, x cos(xy)) con V(0, 0) = 0. Allora V(1, π/2) vale', ['2', '1', 'π/2', '1 + π/2'], 'V = sen(xy) + x: 1 + 1.'],
  ['P9', 'v6b-2', 'Tre componenti', 'p. 39', 'Un potenziale di F = (yz, xz + 1, xy + 2z) è', ['xyz + y + z²', 'xyz + x + z²', 'xyz + y + 2z', '3xyz + y + z²'], 'Attenzione all’ultima: sommare le tre primitive conta xyz tre volte.'],
  ['P10', 'v6b-2', 'Lungo una curva', 'p. 36, 39', 'Il lavoro di F = (2xy², 2x²y + eʸ) lungo P(t) = (1 + t, t²), 0 ≤ t ≤ 1, vale', ['3 + e', '4 + e', '3', 'e − 1'], 'V = x²y² + eʸ. Arrivo (2, 1): 4 + e. Partenza (1, 0): 1.'],
  ['P11', 'v6c-1', 'Il vortice, due giri', 'p. 38', 'Il lavoro di F = (−y, x)/(x² + y²) lungo la circonferenza x² + y² = 25, percorsa due volte in senso antiorario, vale', ['4π', '0', '20π', '2π'], 'Misura l’angolo percorso: 2π per giro, con qualsiasi raggio.'],
  ['P12', 'v6c-1', 'Il vortice, visto da fuori', 'p. 38', 'Il lavoro di F = (−y, x)/(x² + y²) lungo (x − 3)² + y² = 1, in senso antiorario, vale', ['0', '2π', '−2π', '2π/3'], 'Dentro quel disco il campo è C¹ e ha rotore zero: l’origine è fuori.'],
  ['P13', 'v6c-1', 'Buco sì, potenziale sì', 'p. 38', 'F = (x, y)/(x² + y²) sul piano senza l’origine', ['ha potenziale (1/2)·log(x² + y²)', 'non ha potenziale, perché il dominio ha un buco', 'ha potenziale 1/(x² + y²)', 'ha rotore diverso da zero'], 'Con un buco il teorema tace, ma il potenziale può esistere lo stesso: basta trovarlo.'],
  ['P14', 'v6c-2', 'Un arco in senso orario', 'p. 36, 38', 'F = (−y, x)/(x² + y²). Il lavoro da (1, 0) a (0, 1) lungo la circonferenza unitaria, in senso orario, vale', ['−3π/2', 'π/2', '3π/2', '−π/2'], 'L’angolo va da 0 a −3π/2.'],
  ['P15', 'v6c-2', 'Separare la parte facile', 'p. 36–39', 'Il lavoro di F = (2x − y, x + 2y) lungo x² + y² = 1, in senso antiorario, vale', ['2π', '0', 'π', '4π'], '(2x, 2y) è un gradiente e su una curva chiusa dà zero. Resta (−y, x).'],
  ['P16', 'v6c-2', 'Cambiare la curva', 'p. 38', 'F ha rotore zero sul piano senza l’origine. Lungo x² + y² = 1, in senso antiorario, il lavoro è 3. Lungo x²/16 + y²/9 = 1, in senso orario, è', ['−3', '3', '0', '−36'], 'Le due curve girano una volta intorno al buco: stesso valore a parità di verso. Il verso opposto cambia segno.'],

  ['D1', 'v6a-2', 'Conservativo vuol dire gradiente', 'p. 37–38', 'Dimostra che un campo continuo su un aperto connesso è conservativo se e solo se ha un potenziale.'],
  ['D2', 'v6c-1', 'Il controesempio', 'p. 38', 'Mostra che F = (−y, x)/(x² + y²) ha rotore zero ma non ha un potenziale sul piano senza l’origine. Quale ipotesi del teorema manca? Su quale dominio più piccolo il potenziale esiste?'],
  ['D3', 'v6b-2', 'Forze centrali', 'p. 36–39', 'Una forza ha la forma F(P) = h(r)·P/r, con r = |P|, sullo spazio senza l’origine. Dimostra che è conservativa e trova il potenziale per h(r) = −k/r².'],

  ['ex-18a3-4', 'v6c-2', 'Appello 2018, una forma con parametro', 'Appello 2018', 'Per α reale considera F(x, y, z) = (e^{αxy}(xy + y² + 1), e^{αxy}(x² + xy + 1), 1). Calcola il lavoro di F lungo P(t) = (cos³ t, sen t, cos t), 0 ≤ t ≤ π, per α = 1 e per α = 0. Nel testo d’esame il campo è scritto come forma differenziale.']
 ]
});
AN_II.formule(6, 'Campi conservativi', function (f, A) {
 function simp(h, a, b) { var n = 400, s = h(a) + h(b), i, d = (b - a) / n; for (i = 1; i < n; i++) s += h(a + i * d) * (i % 2 ? 4 : 2); return s * d / 3; }
 var XY = ['x', 'y'], PQ = [A.txt('x0', 'x_{A}', 'partenza, prima coordinata', '1'), A.txt('y0', 'y_{A}', 'partenza, seconda coordinata', '0'), A.txt('x1', 'x_{B}', 'arrivo, prima coordinata', '2'), A.txt('y1', 'y_{B}', 'arrivo, seconda coordinata', '1')];
 f('cp-conservativo', 'v6a-1', 'Campo conservativo', '∫_{C} F·τ dλ = 0 §t{ per ogni curva chiusa } C §t{ in } D', { cond: 'Equivale a dire che il lavoro da $A$ a $B$ non dipende dal cammino dentro $D$.', nota: 'Per smentirlo basta una curva chiusa con lavoro diverso da zero. Per dimostrarlo serve un potenziale o un teorema.', fonte: 'p. 37', voci: 'RA1 Q1 P1 P2' });
 f('cp-potenziale', 'v6a-2', 'Lavoro con il potenziale', 'F = ∇V   ⇒   ∫_{C} F·τ dλ = V(B) − V(A)', { cond: '$C$ va da $A$ a $B$ restando nel dominio di $V$.', nota: 'In Fisica si usa l’energia potenziale $U = −V$: il lavoro diventa $U(A) − U(B)$. $V$ è definito a meno di una costante.', der: '$F(P(t))·v(t)$ è la derivata di $V(P(t))$.', fonte: 'p. 36–37', voci: 'RA2 Q2 Q3 P3 P4 P10 D1' });
 f('cp-rotore', 'v6b-1', 'Condizione necessaria', '§f{∂F_i}{∂x_j} = §f{∂F_j}{∂x_i} §t{ per ogni } i ≠ j ,   §t{cioè } rot F = 0', { cond: '$F$ di classe C¹ con un potenziale.', nota: 'Nel piano è una sola uguaglianza, nello spazio sono tre. Se fallisce anche in un solo punto, il potenziale non c’è.', der: 'Teorema di Schwarz applicato a $V$.', fonte: 'p. 38', voci: 'RA3 Q4 Q5 P5 P6' });
 f('cp-costruzione', 'v6b-2', 'Potenziale lungo una spezzata', 'V(x, y) = ∫_{0}^{x} F_1(s, 0) ds + ∫_{0}^{y} F_2(x, s) ds', { cond: 'Rotore zero su un dominio adatto che contiene la spezzata da $(0, 0)$ a $(x, 0)$ a $(x, y)$.', nota: 'È il potenziale con $V(0, 0) = 0$. Il metodo a mano equivalente: integra $F_1$ in $x$, aggiungi $c(y)$ e trovala con $∂V/∂y = F_2$.', fonte: 'p. 37, 39', voci: 'RA4 Q6 P7 P8 P9 D3', v: [A.txt('f', 'F₁(x, y)', 'prima componente', '2x·y + 3'), A.txt('h', 'F₂(x, y)', 'seconda componente', 'x² − 2y'), A.txt('x', 'x', 'prima coordinata', '1'), A.txt('y', 'y', 'seconda coordinata', '2')], fn: function (d) { var F = A.piu(d.f, XY), H = A.piu(d.h, XY), x = A.num(d, 'x'), y = A.num(d, 'y'); [[0.31, 0.47], [x || 0.2, y || 0.6], [-0.53, 0.29]].forEach(function (p) { if (Math.abs(A.der(H, 0, p) - A.der(F, 1, p)) > 1e-4) throw new Error('Il rotore non è zero: questo campo non ha un potenziale.'); }); return [A.r('V', 'potenziale con V(0, 0) = 0', simp(function (s) { return F(s, 0); }, 0, x) + simp(function (s) { return H(x, s); }, 0, y))]; }, es: { d: { f: '2x·y + 3', h: 'x² − 2y', x: '1', y: '2' }, r: '"potenziale con V(0, 0) = 0",' } });
 f('cp-dominio', 'v6c-1', 'Quando il rotore zero basta', 'rot F = 0 §t{ in } D   ⇒   F = ∇V §t{ in } D', { cond: 'Ogni curva chiusa in $D$ è il bordo di una superficie tutta contenuta in $D$.', nota: 'Va bene: piano, disco, quadrato, piano senza una semiretta, spazio senza un punto. Non garantito: corona, piano senza un punto, spazio senza una retta.', der: 'Stokes, o Gauss-Green nel piano: il lavoro sul bordo è il flusso del rotore, cioè zero.', fonte: 'p. 38', voci: 'RA5 Q7 Q8 P12 P13 D2' });
 f('cp-vortice', 'v6c-1', 'Il vortice', 'F = §f{(−y, x)}{x^2 + y^2} ,   ∫_{C} F·τ dλ = Δθ', { cond: '$C$ non passa per l’origine. $Δθ$ è l’angolo percorso visto dall’origine, contato con il segno e con i giri.', nota: 'Curva chiusa che gira $n$ volte in senso antiorario: $2πn$. Se non gira intorno all’origine: 0.', fonte: 'esempio nostro, teoria a p. 38', voci: 'P11 P12 P14 D2' });
 f('cp-differenza', 'v6c-2', 'Lavoro da V, due punti', 'L = V(x_B, y_B) − V(x_A, y_A)', { cond: 'Prima controlla che $V$ sia davvero un potenziale e che la curva resti nel dominio.', nota: 'Se il campo è un gradiente più un resto, usa questa per il gradiente e calcola solo il lavoro del resto.', fonte: 'p. 36', voci: 'RA6 Q9 P15 P16 ex-18a3-4', v: [A.txt('f', 'V(x, y)', 'potenziale', 'x²y²')].concat(PQ), fn: function (d) { var V = A.piu(d.f, XY); return [A.r('L', 'lavoro', V(A.num(d, 'x1'), A.num(d, 'y1')) - V(A.num(d, 'x0'), A.num(d, 'y0')))]; }, es: { d: { f: 'x²y²', x0: '1', y0: '0', x1: '2', y1: '1' }, r: '"lavoro",4' } });
});

/* ==================== Blocco 7 · Superfici, flussi, divergenza e Stokes ==================== */
AN_II.blocco({
 n: 7, titolo: 'Superfici, flussi, divergenza e Stokes',
 nota: 'Appunti 2025/26, p. 32–34 e 40–46. Teoremi e notazione sono quelli degli appunti; quasi tutti gli esempi numerici sono aggiunti da noi. Ti servono il piano tangente (Blocco 2), divergenza e rotore (Blocco 4), gli integrali doppi e tripli (Blocco 5) e il lavoro (Blocchi 1 e 6).',
 dispense: [
  { id: 'v7a', nome: 'Superfici', nota: 'p. 32–34', unita: [
   { id: 'v7a-1', nome: '1 · Descrivere una superficie', rif: 'p. 32–33' },
   { id: 'v7a-2', nome: '2 · Vettori tangenti, normale, piano tangente', rif: 'p. 33–34' },
   { id: 'v7a-3', nome: '3 · Area di una superficie', rif: 'p. 32–34' },
   { id: 'v7a-4', nome: '4 · Integrali di superficie', rif: 'p. 33–34' }] },
  { id: 'v7b', nome: 'Flusso e divergenza', nota: 'p. 40–44', unita: [
   { id: 'v7b-1', nome: '5 · Flusso attraverso una superficie', rif: 'p. 40–41' },
   { id: 'v7b-2', nome: '6 · Teorema della divergenza', rif: 'p. 41–42' },
   { id: 'v7b-3', nome: '7 · Quando c’è una sorgente in un punto', rif: 'p. 42–44' }] },
  { id: 'v7c', nome: 'Teorema di Stokes', nota: 'p. 44–46', unita: [
   { id: 'v7c-1', nome: '8 · Stokes: dal bordo alla superficie', rif: 'p. 44–46' },
   { id: 'v7c-2', nome: '9 · Cambiare superficie e scegliere il metodo', rif: 'p. 41–46' }] }],
 voci: [
  ['RA1', 'v7a-1', 'Grafico e parametrizzazione', 'p. 32–33', 'In quali modi puoi descrivere una superficie? Quali condizioni si chiedono a una parametrizzazione Φ(t, u)? Scrivi quelle di un grafico, di un cilindro e di una sfera.'],
  ['RA2', 'v7a-2', 'Vettori tangenti e normale', 'p. 33–34', 'Che cosa sono v_{t} e v_{u}? Come trovi con loro un vettore normale e il piano tangente? Che cosa va storto se sono paralleli?'],
  ['RA3', 'v7a-3', 'Formula dell’area', 'p. 32–34', 'Scrivi la formula dell’area per una superficie parametrizzata e per un grafico. Perché compare la lunghezza del prodotto vettoriale?'],
  ['RA4', 'v7a-4', 'Integrale di superficie', 'p. 33–34', 'Che cosa misura ∫_{S} f dσ? Come lo calcoli con una parametrizzazione? Quanto vale dσ su una sfera di raggio R?'],
  ['RA5', 'v7b-1', 'Flusso', 'p. 40–41', 'Che cosa vuol dire orientare una superficie? Scrivi la definizione di flusso e le due formule per calcolarlo. Che cosa misura se F è la velocità di un liquido?'],
  ['RA6', 'v7b-2', 'Teorema della divergenza', 'p. 41–42', 'Enuncia il teorema della divergenza nello spazio e nel piano, con tutte le ipotesi. Come va orientato il bordo?'],
  ['RA7', 'v7b-3', 'Una sorgente dentro il dominio', 'p. 42–43', 'Il campo gravitazionale di una massa puntiforme ha divergenza zero. Perché il flusso uscente da una superficie che la racchiude non è zero? Quanto vale?'],
  ['RA8', 'v7c-1', 'Teorema di Stokes', 'p. 44', 'Enuncia il teorema di Stokes. Come si scelgono insieme il verso del bordo e la normale? In che senso Gauss-Green è un suo caso particolare?'],
  ['RA9', 'v7c-2', 'Scegliere il teorema', 'p. 41–46', 'Devi calcolare un flusso. Elenca le strade possibili e gli indizi che ti fanno scegliere: definizione, divergenza, superficie da chiudere, Stokes.'],

  ['Q1', 'v7a-1', 'Riconoscere la figura', 'p. 33', 'Φ(t, u) = (cos t, sen t, u), con 0 ≤ t ≤ 2π e 0 ≤ u ≤ 3, descrive', ['la superficie laterale di un cilindro', 'un cilindro con i due tappi', 'la superficie laterale di un cono', 'una curva a elica'], 'x² + y² = 1 a ogni quota. Per i tappi servirebbero punti con x² + y² < 1.'],
  ['Q2', 'v7a-2', 'Il prodotto vettoriale', 'p. 33–34', 'Nei punti in cui non si annulla, v_{t} × v_{u} è un vettore', ['perpendicolare alla superficie', 'tangente alla superficie', 'sempre di lunghezza 1', 'sempre rivolto verso l’alto'], 'v_{t} e v_{u} stanno nel piano tangente. Il loro prodotto vettoriale è perpendicolare a tutti e due.'],
  ['Q3', 'v7a-3', 'Il fattore di un grafico', 'p. 33', 'Per la superficie z = g(x, y), dσ è uguale a', ['√(1 + |∇g|²) dxdy', '√(1 + |∇g|) dxdy', '(1 + |∇g|²) dxdy', '|∇g| dxdy'], 'Con g costante deve venire dxdy, l’area del pavimento.'],
  ['Q4', 'v7a-3', 'Confronto con l’ombra', 'p. 33', 'S è il grafico di una funzione sopra un dominio D. L’area di S', ['è almeno quella di D', 'è uguale a quella di D', 'è al massimo quella di D', 'è l’integrale di g su D'], 'Il fattore √(1 + |∇g|²) non è mai minore di 1. L’integrale di g è un volume.'],
  ['Q5', 'v7b-1', 'Cambiare orientazione', 'p. 40', 'Sostituisci n con −n in ogni punto di S. Allora', ['il flusso cambia segno, l’area no', 'cambiano segno tutti e due', 'non cambia nessuno dei due', 'l’area cambia segno, il flusso no'], 'La normale compare nel flusso ma non nell’area.'],
  ['Q6', 'v7b-1', 'Campo che striscia', 'p. 40', 'In ogni punto di S il campo F è tangente alla superficie. Il flusso di F attraverso S', ['è zero', 'è l’area di S', 'è massimo', 'dipende da come scegli n'], 'F·n = 0 ovunque: il liquido scorre lungo S e non la attraversa.'],
  ['Q7', 'v7b-2', 'Le ipotesi', 'p. 41', 'Per scrivere il flusso uscente come ∫_{D} div F, il campo F deve essere di classe C¹', ['su tutto D, bordo compreso', 'solo sul bordo di D', 'solo nei punti interni in cui div F = 0', 'su tutto lo spazio'], 'L’integrale di destra guarda tutti i punti di D: ne basta uno in cui F non esiste per bloccare il teorema.'],
  ['Q8', 'v7b-3', 'Massa fuori dalla superficie', 'p. 43', 'Una massa puntiforme sta fuori da una superficie chiusa. Il flusso uscente del suo campo gravitazionale è', ['zero', 'negativo', 'positivo', 'diverso da zero, di segno variabile'], 'Dentro il campo è C¹ e ha divergenza zero. Quanto entra da una parte esce dall’altra.'],
  ['Q9', 'v7c-1', 'Il verso del bordo', 'p. 44', 'S è un disco nel piano z = 0 con normale (0, 0, 1). Guardando dall’alto, per Stokes il bordo si percorre', ['in senso antiorario', 'in senso orario', 'in un verso qualsiasi', 'metà in un verso e metà nell’altro'], 'Chi cammina sul bordo con la testa verso n deve avere S alla sua sinistra.'],
  ['Q10', 'v7c-2', 'Stesso bordo', 'p. 44', 'Due superfici hanno lo stesso bordo, orientato nello stesso modo. F è C¹ su tutto lo spazio. I flussi di rot F', ['sono uguali', 'sono opposti', 'stanno fra loro come le aree', 'sono tutti e due zero'], 'Per Stokes sono uguali allo stesso lavoro lungo il bordo.'],
  ['Q11', 'v7c-2', 'Superficie senza bordo', 'p. 41, 44', 'F è C¹ su tutto lo spazio. Il flusso di rot F attraverso una sfera intera è', ['zero', 'il volume della palla', 'l’area della sfera', 'il doppio del flusso su mezza sfera'], 'Una superficie chiusa non ha bordo. Oppure: div(rot F) = 0 e si usa il teorema della divergenza.'],

  ['P1', 'v7a-1', 'Dai parametri all’equazione', 'p. 33', 'I punti Φ(ρ, θ) = (ρ cos θ, ρ sen θ, 3 − ρ²) stanno sulla superficie', ['z = 3 − x² − y²', 'z = 3 − √(x² + y²)', 'x² + y² + z² = 3', 'z = 3 + x² + y²'], 'x² + y² = ρ².'],
  ['P2', 'v7a-2', 'Un vettore normale', 'p. 33–34', 'Φ(t, u) = (t, u, tu). Nel punto con t = 1 e u = 2 il vettore v_{t} × v_{u} è', ['(−2, −1, 1)', '(2, 1, 1)', '(−1, −2, 1)', '(1, 2, 2)'], 'v_{t} = (1, 0, 2), v_{u} = (0, 1, 1).'],
  ['P3', 'v7a-2', 'Piano tangente', 'p. 33', 'Il piano tangente a Φ(t, u) = (t + u, t − u, tu) nel punto con t = 2 e u = 1 è', ['3x − y − 2z = 4', '3x − y − 2z = 0', '3x + y − 2z = 6', 'x + y + 2z = 8'], 'Punto (3, 1, 2), v_{t} = (1, 1, 1), v_{u} = (1, −1, 2), prodotto vettoriale (3, −1, −2).'],
  ['P4', 'v7a-3', 'Un tetto inclinato', 'p. 33', 'L’area della parte del piano z = 2x + 2y sopra il rettangolo 0 ≤ x ≤ 3, 0 ≤ y ≤ 2 è', ['18', '6', '54', '30'], 'Il fattore è costante: √(1 + 4 + 4) = 3. Area 3 · 6.'],
  ['P5', 'v7a-3', 'Un paraboloide', 'p. 33', 'L’area della superficie z = x² + y² con x² + y² ≤ 2 è', ['13π/3', '2π', '26π/3', '9π/2'], '∫_{0}^{√2} 2πρ√(1 + 4ρ²) dρ = (π/6)·(27 − 1).'],
  ['P6', 'v7a-3', 'Un cono', 'p. 33', 'L’area della superficie laterale z = √(x² + y²), 0 ≤ z ≤ 3, è', ['9√2·π', '9π', '18π', '3√2·π'], '|∇g| = 1, quindi il fattore è √2. Il pavimento è un disco di area 9π.'],
  ['P7', 'v7a-3', 'Superficie di rotazione', 'p. 34', 'La curva y = √x, 0 ≤ x ≤ 6, ruota attorno all’asse x. L’area della superficie, senza tappi, è', ['62π/3', '18π', '31π/3', '125π/6'], '2π ∫_{0}^{6} √(x + 1/4) dx = (4π/3)·(125/8 − 1/8).'],
  ['P8', 'v7a-4', 'Su una semisfera', 'p. 34', 'L’integrale di z sulla semisfera x² + y² + z² = 4, z ≥ 0 vale', ['8π', '4π', '16π/3', '8π/3'], 'z = 2 cos φ e dσ = 4 sen φ dφdθ: 2π · 8 · 1/2.'],
  ['P9', 'v7a-4', 'Su un cilindro', 'p. 34', 'L’integrale di x² + y² sulla superficie laterale x² + y² = 4, 0 ≤ z ≤ 3 vale', ['48π', '24π', '12π', '32π'], 'Sulla superficie la funzione vale 4. L’area è 2π · 2 · 3 = 12π.'],
  ['P10', 'v7a-4', 'Simmetria sulla sfera', 'p. 34', 'L’integrale di x² sulla sfera x² + y² + z² = 1 vale', ['4π/3', '4π', '2π/3', '4π/5'], 'Per simmetria x², y² e z² danno lo stesso integrale, e la loro somma è 1: un terzo di 4π.'],
  ['P11', 'v7b-1', 'Attraverso un disco', 'p. 40', 'Il flusso di F = (x, y, 3) attraverso il disco x² + y² ≤ 4, z = 1, con normale verso l’alto, vale', ['12π', '4π', '16π', '6π'], 'F·n = 3, costante. Area 4π.'],
  ['P12', 'v7b-1', 'Attraverso un paraboloide', 'p. 40', 'Il flusso di F = (x, y, z) attraverso z = x² + y², x² + y² ≤ 1, con normale verso l’alto, vale', ['−π/2', 'π/2', '3π/2', '−π'], '(x, y, x² + y²)·(−2x, −2y, 1) = −(x² + y²). L’integrale di ρ³ su un giro è π/2.'],
  ['P13', 'v7b-1', 'Attraverso un tubo', 'p. 40', 'Il flusso di F = (x, y, z) attraverso la superficie laterale x² + y² = 4, 0 ≤ z ≤ 3, con normale verso l’esterno, vale', ['24π', '12π', '36π', '48π'], 'n = (x, y, 0)/2, quindi F·n = 4/2 = 2. Area 12π. La componente z non attraversa la parete.'],
  ['P14', 'v7b-2', 'Uscita da un cubo', 'p. 41', 'Il flusso di F = (2x, y², z) uscente dal cubo 0 ≤ x, y, z ≤ 1 vale', ['4', '3', '5', '2'], 'div F = 2 + 2y + 1. L’integrale sul cubo è 3 + 1.'],
  ['P15', 'v7b-2', 'Uscita da una palla', 'p. 41', 'Il flusso di F = (x³, y³, z³) uscente dalla sfera x² + y² + z² = 1 vale', ['12π/5', '4π', '4π/5', '3π'], 'div F = 3ρ². L’integrale è 3 · 4π · 1/5. Dentro la palla ρ² non vale 1.'],
  ['P16', 'v7b-2', 'La versione nel piano', 'p. 41', 'Nel piano, il flusso di F = (x + y², 3y) uscente dal disco x² + y² ≤ 4 vale', ['16π', '8π', '4π', '12π'], 'div F = 4, area 4π.'],
  ['P17', 'v7b-2', 'Chiudere la superficie', 'p. 41', 'Il flusso di F = (x, y, 1) attraverso la semisfera x² + y² + z² = 1, z ≥ 0, con normale verso l’alto, vale', ['7π/3', '4π/3', 'π/3', '2π'], 'Con la base il flusso uscente è 2 · 2π/3 = 4π/3. Dalla base esce −π, quindi dalla semisfera 4π/3 + π.'],
  ['P18', 'v7b-3', 'Sorgente in un cubo', 'p. 42–43', 'P = (x, y, z) e F = P/|P|³. Il flusso uscente dal cubo |x| ≤ 1, |y| ≤ 1, |z| ≤ 1 vale', ['4π', '0', '24', '6'], 'La divergenza è zero fuori dall’origine. Il flusso è lo stesso di una sferetta di raggio r: (1/r²)·4πr².'],
  ['P19', 'v7b-3', 'Quali masse contano', 'p. 43', 'Una massa 2m sta in (1, 0, 0) e una massa 5m in (0, 3, 0). Il flusso del campo gravitazionale uscente dalla sfera di raggio 2 centrata nell’origine è', ['−8πGm', '−28πGm', '−20πGm', '8πGm'], 'Conta solo la massa interna, 2m. Il segno meno dice che il campo entra.'],
  ['P20', 'v7c-1', 'Lavoro sul bordo di una cupola', 'p. 44', 'S è la semisfera x² + y² + z² = 4, z ≥ 0, con normale verso l’alto. Il lavoro di F = (−y, x, z²) lungo il bordo orientato come vuole Stokes vale', ['8π', '−8π', '4π', '16π'], 'Il bordo è x² + y² = 4 in senso antiorario. Sul disco piano rot F·n = 2, area 4π.'],
  ['P21', 'v7c-1', 'Un triangolo nello spazio', 'p. 44', 'Il lavoro di F = (z, x, y) lungo il triangolo (1, 0, 0) → (0, 1, 0) → (0, 0, 1) → (1, 0, 0) vale', ['3/2', '√3/2', '1/2', '3'], 'rot F = (1, 1, 1). Il vettore area del triangolo è (1/2)·(1, 1, 1).'],
  ['P22', 'v7c-2', 'Una superficie complicata', 'p. 44', 'S è il grafico di z = (9 − x² − y²)·e^{xy} sopra il disco x² + y² ≤ 9, con normale verso l’alto. Il flusso del rotore di F = (−y, x, xyz) attraverso S vale', ['18π', '9π', '0', '36π'], 'Il bordo è la circonferenza di raggio 3 nel piano z = 0. Uso il disco: rot F·n = 2 e area 9π.'],
  ['P23', 'v7c-2', 'Flusso di un rotore', 'p. 44', 'Il flusso di rot F, con F = (z, x, y), attraverso z = 1 − x² − y², z ≥ 0, con normale verso l’alto, vale', ['π', '3π', '0', '√3·π'], 'rot F = (1, 1, 1). Sul disco di base resta la terza componente: 1 per π.'],

  ['D1', 'v7a-3', 'Area di rotazione', 'p. 34', 'Dimostra la formula dell’area della superficie ottenuta ruotando il grafico di f, a ≤ x ≤ b, attorno all’asse x. Usala per l’area della sfera.'],
  ['D2', 'v7b-3', 'Il flusso della gravità', 'p. 42–43', 'Dimostra che il flusso del campo gravitazionale uscente da una superficie chiusa è −4πG per la massa contenuta. Tratta prima una massa sola, fuori e poi dentro.'],
  ['D3', 'v7c-1', 'Dalla divergenza a Stokes nel piano', 'p. 45', 'Ricava Gauss-Green dal teorema della divergenza nel piano. Poi spiega come si arriva a Stokes per una superficie fatta di triangoli.'],

  ['ex-17c3-2', 'v7c-2', 'Compitino 2017/18, flusso di un rotore', '3° compitino 2017/18, es. 2', 'S è l’insieme 4x² + y²e^{z} + z² = 1, y ≥ 0, orientato in modo che in (0, 0, 1) la normale sia (0, 0, 1). Calcola il flusso attraverso S del rotore di F = (sen y, xe^{z}, xz²).'],
  ['ex-23-4', 'v7c-2', 'Appello 2023, un tappo in x = 2', '1° appello 2023, es. 4', 'S è l’insieme x² + x²y² + y² + z² = 7, x ≤ 2, orientato in modo che in (1, 1, 2) la normale punti verso le x decrescenti. Calcola il flusso attraverso S del rotore di F = (y² + 2xz, y, −z² + y).']
 ]
});
AN_II.formule(7, 'Superfici, flussi, divergenza e Stokes', function (f, A) {
 function simp(h, a, b, n) { n = n || 200; var s = h(a) + h(b), i, d = (b - a) / n; for (i = 1; i < n; i++) s += h(a + i * d) * (i % 2 ? 4 : 2); return s * d / 3; }
 function cr(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
 var XY = ['x', 'y'], TU = ['t', 'u'], RET = [A.txt('a', 'a', 'x da', '0'), A.txt('b', 'b', 'x fino a', '1'), A.txt('c', 'c', 'y da', '0'), A.txt('d', 'd', 'y fino a', '1')];
 function rett(d, h) { var c = A.num(d, 'c'), e = A.num(d, 'd'); return simp(function (x) { return simp(function (y) { return h(x, y); }, c, e, 16); }, A.num(d, "a"), A.num(d, "b"), 16); }
 f('su-param', 'v7a-1', 'Parametrizzazioni da ricordare', '§t{grafico } (x, y, g(x, y)) ,   §t{cilindro } (R cos u, R sen u, z) ,   §t{sfera } (R sen t cos u, R sen t sen u, R cos t)', { cond: '$R > 0$. Per la sfera $0 ≤ t ≤ π$ dall’asse $z$, $0 ≤ u ≤ 2π$.', nota: 'Servono due parametri. $Φ$ deve essere iniettiva, tranne al più sul bordo del dominio, e di classe C¹.', fonte: 'p. 32–34', voci: 'RA1 Q1 P1' });
 f('su-normale', 'v7a-2', 'Vettore normale', 'v_t × v_u = §f{∂Φ}{∂t} × §f{∂Φ}{∂u} ,   n = §f{v_t × v_u}{|v_t × v_u|}', { cond: '$v_t$ e $v_u$ non paralleli nel punto.', nota: 'Piano tangente: $(v_t × v_u)·(P − P_0) = 0$. Per un grafico $v_x × v_y = (−∇g, 1)$.', der: '$v_t$ e $v_u$ sono le velocità delle due curve che ottieni muovendo un parametro alla volta.', fonte: 'p. 33–34', voci: 'RA2 Q2 P2 P3', v: [A.txt('x', 'x(t, u)', 'prima coordinata', 't + u'), A.txt('y', 'y(t, u)', 'seconda coordinata', 't − u'), A.txt('z', 'z(t, u)', 'terza coordinata', 't·u'), A.txt('t', 't', 'primo parametro', '2'), A.txt('u', 'u', 'secondo parametro', '1')], fn: function (d) { var F = ['x', 'y', 'z'].map(function (k) { return A.piu(d[k], TU); }), P = [A.num(d, 't'), A.num(d, 'u')], a = F.map(function (h) { return A.der(h, 0, P); }), b = F.map(function (h) { return A.der(h, 1, P); }), w = cr(a, b); return w.map(function (z, i) { return A.r('N_' + 'xyz'[i], 'componente ' + 'xyz'[i], z); }).concat([A.r('|N|', 'lunghezza', Math.hypot(w[0], w[1], w[2]))]); }, es: { d: { x: 't + u', y: 't − u', z: 't·u', t: '2', u: '1' }, r: '"componente x",2.99999' } });
 f('su-area', 'v7a-3', 'Area di una superficie', '§t{area}(S) = ∫_{D} |v_t × v_u| dtdu ,   §t{grafico: } ∫_{D} √{1 + |∇g|^2} dxdy', { cond: '$Φ$ iniettiva all’interno di $D$. Il calcolo qui sotto vale per un grafico sopra un rettangolo.', nota: 'Il fattore di un grafico è almeno 1: l’area è almeno quella del pavimento $D$.', der: '$|v_t × v_u| dtdu$ è l’area del parallelogramma che approssima un pezzetto di $S$.', fonte: 'p. 33–34', voci: 'RA3 Q3 Q4 P4 P5 P6', v: [A.txt('g', 'g(x, y)', 'quota', '2x + 2y')].concat(RET), fn: function (d) { var G = A.piu(d.g, XY); return [A.r('area', 'area', rett(d, function (x, y) { var a = A.der(G, 0, [x, y]), b = A.der(G, 1, [x, y]); return Math.sqrt(1 + a * a + b * b); }))]; }, es: { d: { g: '2x + 2y', a: '0', b: '3', c: '0', d: '2' }, r: '"area",17.99999' } });
 f('su-rotazione', 'v7a-3', 'Area di rotazione attorno all’asse x', '§t{area} = 2π ∫_{a}^{b} |f(x)| √{1 + f′(x)^2} dx', { cond: '$f$ di classe C¹. I tappi non sono compresi.', nota: 'È una circonferenza lunga $2π|f|$ per un pezzetto di curva lungo $√{1 + f′^2} dx$.', fonte: 'p. 34', voci: 'P7 D1', v: [A.txt('f', 'f(x)', 'raggio', '3x/4'), A.txt('a', 'a', 'x da', '0'), A.txt('b', 'b', 'x fino a', '4')], fn: function (d) { var F = A.piu(d.f, ['x']); return [A.r('area', 'area', 2 * Math.PI * simp(function (x) { var k = A.der(F, 0, [x]); return Math.abs(F(x)) * Math.sqrt(1 + k * k); }, A.num(d, 'a'), A.num(d, "b"), 80))]; }, es: { d: { f: '3x/4', a: '0', b: '4' }, r: '"area",47.1' } });
 f('su-integrale', 'v7a-4', 'Integrale di superficie', '∫_{S} f dσ = ∫_{D} f(Φ(t, u)) |v_t × v_u| dtdu', { cond: '$f$ continua su $S$.', nota: 'Sfera di raggio $R$: $dσ = R^2 sen t dtdu$. Cilindro: $dσ = R dudz$. Se $f$ è una densità in kg/m², viene la massa.', fonte: 'p. 33–34', voci: 'RA4 P8 P9 P10' });
 f('fl-flusso', 'v7b-1', 'Flusso', '∫_{S} F·n dσ = ∫_{D} F(Φ(t, u))·(v_t × v_u) dtdu ,   §t{grafico: } ∫_{D} F·(−∇g, 1) dxdy', { cond: '$S$ orientata. La seconda formula usa la normale verso l’alto e $F$ calcolato in $(x, y, g(x, y))$.', nota: 'Se $v_t × v_u$ punta dalla parte sbagliata, cambia segno. Il calcolo qui sotto vale per un grafico sopra un rettangolo.', der: '$n$ e $dσ$ contengono la stessa lunghezza, una volta sotto e una sopra: si semplifica.', fonte: 'p. 40', voci: 'RA5 Q5 Q6 P11 P12 P13', v: [A.txt('p', 'F₁(x, y, z)', 'prima componente', 'x'), A.txt('q', 'F₂(x, y, z)', 'seconda componente', 'y'), A.txt('r', 'F₃(x, y, z)', 'terza componente', 'z'), A.txt('g', 'g(x, y)', 'quota', 'x + y')].concat(RET), fn: function (d) { var F = ['p', 'q', 'r'].map(function (k) { return A.piu(d[k], ['x', 'y', 'z']); }), G = A.piu(d.g, XY); return [A.r('Φ', 'flusso verso l’alto', rett(d, function (x, y) { var z = G(x, y); return -F[0](x, y, z) * A.der(G, 0, [x, y]) - F[1](x, y, z) * A.der(G, 1, [x, y]) + F[2](x, y, z); }))]; }, es: { d: { p: '1', q: '2', r: 'z', g: 'x + y', a: '0', b: '1', c: '0', d: '1' }, r: '"flusso verso l’alto",-1.99999' } });
 f('fl-divergenza', 'v7b-2', 'Teorema della divergenza', '∫_{∂D} F·n dσ = ∫_{D} div F dxdydz ,   §t{nel piano } ∫_{∂D} F·n dλ = ∫_{D} div F dxdy', { cond: '$D$ limitato con bordo regolare a pezzi, $n$ verso l’esterno, $F$ di classe C¹ su tutto $D$, bordo compreso.', nota: 'Se la superficie è aperta, chiudila con un tappo comodo e sottrai il flusso del tappo.', fonte: 'p. 41–42', voci: 'RA6 Q7 P14 P15 P16 P17' });
 f('fl-gauss', 'v7b-3', 'Flusso della gravità', 'F = −Gm §f{P − P_0}{|P − P_0|^3}   ⇒   ∫_{∂D} F·n dσ = −4πG·m_{§t{int}}', { cond: 'Nessuna massa sul bordo. $m_{int}$ è la massa contenuta in $D$.', nota: 'Con densità $ρ$: $div F = −4πGρ$. Fuori dalle masse la divergenza è zero.', der: 'Togli una palla attorno alla massa: nel resto vale il teorema della divergenza, e sulla palla il campo è costante in modulo.', fonte: 'p. 42–44', voci: 'RA7 Q8 P18 P19 D2' });
 f('st-stokes', 'v7c-1', 'Teorema di Stokes', '∫_{∂S} F·τ dλ = ∫_{S} rot F·n dσ', { cond: '$F$ di classe C¹ su $S$. $τ$ e $n$ legati da $ν × τ = n$, con $ν$ tangente a $S$, perpendicolare al bordo e rivolto all’esterno.', nota: 'Con la testa verso $n$, percorri il bordo tenendo $S$ a sinistra. Nel piano diventa Gauss-Green.', fonte: 'p. 44', voci: 'RA8 Q9 P20 P21 D3' });
 f('st-superficie', 'v7c-2', 'Cambiare superficie', '∂S_1 = ∂S_2   ⇒   ∫_{S_1} rot F·n dσ = ∫_{S_2} rot F·n dσ', { cond: '$F$ di classe C¹ su tutte e due le superfici, bordo con lo stesso verso.', nota: 'Se $S$ è chiusa il flusso di $rot F$ è zero. Vale per i rotori: per un campo qualsiasi il flusso dipende dalla superficie.', fonte: 'p. 44', voci: 'RA9 Q10 Q11 P22 P23 ex-17c3-2 ex-23-4' });
});

/* ==================== Blocco 8 · Simulatore dello scritto ====================
 * Formato dal programma 2025/26. Nessuna voce propria: gli esiti vanno alle unità qui sotto. Problemi in b8/prove.js, prove in b8/simulatore.js. */
SITO.blocco({
 materia: 'analisi_ii', id: 'b8', n: 8, titolo: 'Blocco 8 – Simulatore dello scritto', atlante: ['AtlasAnII8'],
 nota: 'Durata, numero di domande e soglie sono quelle del programma 2025/26. I testi invece sono inventati per il sito: non abbiamo prove di quell\'anno, quindi difficoltà e argomenti di ogni domanda sono una nostra stima. Le regole del tuo anno vanno controllate sul programma nuovo.',
 dispense: [
  { id: 'sim', nome: 'Le parti dello scritto', nota: 'Si aggiornano da soli dopo ogni prova o allenamento.', unita: [
   { id: 'sim-1', nome: '1 · Prima parte: domande brevi', rif: '8 domande in 1 ora, blocchi 1–7' },
   { id: 'sim-2', nome: '2 · Esercizi su massimi e minimi', rif: 'seconda parte, blocchi 2–3' },
   { id: 'sim-3', nome: '3 · Esercizi su integrali, volumi, baricentri', rif: 'seconda parte, blocco 5' },
   { id: 'sim-4', nome: '4 · Esercizi su campi e lavoro', rif: 'seconda parte, blocchi 1 e 6' },
   { id: 'sim-5', nome: '5 · Esercizi su superfici, divergenza, Stokes', rif: 'seconda parte, blocchi 4 e 7' }
  ] }
 ],
 voci: [], quesiti: {}, testi: {}
});
