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
