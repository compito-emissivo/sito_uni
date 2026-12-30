/* Teoria del Blocco 19 (Analisi 1, 2° semestre) · lezioni 113-114 e 118-120 della prof.ssa Ghisi, anno 2025/26: complementi e test d'esame. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function scat(x, y, w, t, c, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h || 32) + '" rx="8" fill="' + c + '" fill-opacity="0.14" stroke="' + c + '"/>' + s(x + w / 2, y + (h || 32) / 2 + 5, t, { a: 'middle', b: 1, g: 13.5 }); }
/* ∫ da 0 a x di e^{t² − x²}, con Simpson */
function dw(x) { var n = 80, h = x / n, z, i; function f(t) { return M.exp(t * t - x * x); } z = f(0) + f(x); for (i = 1; i < n; i++) z += (i % 2 ? 4 : 2) * f(i * h); return z * h / 3; }
function figRap() { return G({ h: 215, nx: 'x', alt: 'Rapporto fra primitiva e funzione: cresce per una potenza, tende a 1 per l’esponenziale, a 0 per e alla x quadro.', x: [-0.5, 8], y: [-0.25, 2.4], ty: [[1, '1']], seg: [[0, 1, 7.6, 1, C.mu, 1]], curve: [{ f: function (x) { return x / 4; }, da: 0, a: 7.6, c: C.ok }, { f: function (x) { return 1 - M.exp(-x); }, da: 0, a: 7.6, c: C.s }, { f: dw, da: 0.02, a: 7.6, c: C.d }], testi: [[4.1, 1.75, 'x³: → +∞', { c: C.ok, b: 1 }], [0.5, 1.15, 'e^{x}: → 1', { c: C.s, b: 1 }], [4.5, 0.3, 'e^{x²}: → 0', { c: C.d, b: 1 }]] }); }
function figPal() { return G({ h: 200, assi: false, alt: 'Una pallina in fondo a una buca ci torna; una pallina in cima a una collina se ne va.', x: [0, 10], y: [-0.9, 4], curve: [{ f: function (x) { return 0.55 * (x - 2.4) * (x - 2.4); }, da: 0.3, a: 4.5, c: C.ok }, { f: function (x) { return 2.4 - 0.55 * (x - 7.4) * (x - 7.4); }, da: 5.3, a: 9.5, c: C.d }], punti: [[2.4, 0.16, C.ok, 0, 6], [7.4, 2.56, C.d, 0, 6]], testi: [[1.05, 3.1, '|f′(l)| < 1', { c: C.ok, b: 1 }], [1.15, -0.7, 'l attrae', { c: C.ok, b: 1 }], [6.05, 3.4, '|f′(l)| > 1', { c: C.d, b: 1 }], [6.35, -0.7, 'l respinge', { c: C.d, b: 1 }]] }); }
function figGam() { function f(t) { return t * t * t * M.exp(-t); } return G({ h: 200, nx: 't', alt: 'L’area sotto t al cubo per e alla meno t, da 0 a infinito, vale 6.', x: [-0.6, 11.5], y: [-0.22, 1.7], tx: [[3, '3']], aree: [{ f: f, da: 0, a: 11, c: C.p }], curve: [{ f: f, da: 0, a: 11, c: C.p }], testi: [[4.9, 1.2, 'y = t³·e^{−t}', { c: C.p, b: 1 }], [2.35, 0.45, 'area = 3! = 6', { b: 1 }]] }); }
function figRad() { var P = [], n; for (n = 1; n <= 10; n++) P.push([n, n % 2 ? 1 / 3 : 1 / 2, n % 2 ? C.s : C.p]); return G({ h: 195, nx: 'n', alt: 'Le radici ennesime alternano 1/2 e 1/3: il limsup è 1/2, sotto la soglia 1.', x: [-0.7, 11.4], y: [-0.12, 1.3], ty: [[1, '1'], [0.5, '1/2'], [1 / 3, '1/3']], seg: [[0, 1, 11, 1, C.d, 1], [0, 0.5, 11, 0.5, C.p, 1]], punti: P, testi: [[1.2, 1.1, 'soglia: 1', { c: C.d, b: 1 }], [1.2, 0.66, 'limsup = 1/2: converge', { c: C.p, b: 1 }]] }); }
function figSer() { var h = scat(66, 6, 200, 'Σ x^{n} = 1/(1 − x)', C.p) + T.freccia(120, 42, 84, 66, C.s) + T.freccia(212, 42, 248, 66, C.ok) + s(20, 58, 'derivo', { c: C.s, b: 1 }) + s(258, 58, 'integro', { c: C.ok, b: 1 }) + scat(6, 70, 154, 'Σ n·x^{n−1}', C.s) + scat(172, 70, 154, 'Σ x^{n+1}/(n + 1)', C.ok) + T.freccia(83, 106, 83, 126, C.s) + T.freccia(249, 106, 249, 126, C.ok) + scat(6, 130, 154, '1/(1 − x)²', C.s) + scat(172, 130, 154, '−log(1 − x)', C.ok); return T.svg(332, 170, 'Dalla serie geometrica, derivando e integrando, si ottengono due nuove somme.', h); }
function figMed() { return G({ h: 200, nx: 'y', ny: 'm(y)', alt: 'La media di arctg su [0, y] cresce da 0 a π/2 e supera 1 fra y = 4 e y = 5.', x: [-0.8, 15], y: [-0.2, 1.95], ty: [[1, '1'], [M.PI / 2, 'π/2']], seg: [[0, M.PI / 2, 14.4, M.PI / 2, C.mu, 1], [0, 1, 14.4, 1, C.s, 1]], curve: [{ f: function (y) { return y < 1e-6 ? 0 : M.atan(y) - M.log(1 + y * y) / 2 / y; }, da: 0, a: 14.4, c: C.p }], testi: [[6.3, 0.72, 'sotto 1: x_n cala', { c: C.d, b: 1 }], [7.4, 1.38, 'sopra 1: cresce', { c: C.ok, b: 1 }]] }); }
function figTest() { return T.svg(332, 170, 'Punteggio medio: a caso su cinque opzioni meno 1,2; fra due opzioni zero; sicuro al 75 per cento più 1.', scat(6, 8, 200, 'a caso su 5 opzioni', C.d, 42) + s(220, 34, 'media −1,2', { c: C.d, b: 1 }) + scat(6, 62, 200, 'in dubbio fra 2', C.s, 42) + s(220, 88, 'media 0', { c: C.s, b: 1 }) + scat(6, 116, 200, 'sicuro al 75%', C.ok, 42) + s(220, 142, 'media +1', { c: C.ok, b: 1 })); }

SITO.teoria('analisi2', 'b19', {
'l19a': { filo: 'Tre cose che mancavano: chi corre di più fra f e la sua primitiva, quando un punto fisso <b>attira</b>, e le formule famose che spuntano negli esercizi.' },
'l19b': { filo: 'Il giro finale: serie, serie di potenze, una ricorrenza che mette insieme tutto, e come si affronta il <b>test a crocette</b>.' },

'l19a-1': { domanda: 'Se f va a +∞, la sua primitiva ci va sempre più in fretta?', pezzi: [
 ['p', 'Viene da dire di sì: x² diventa x³/3. Ma è un <b>mito</b>. Vale finché f non corre troppo. L’esponenziale è il confine: lì pareggiano. Oltre, vince f.'],
 ['tab', ['f', 'F', 'F/f a +∞'], [['x^{k}, k > 0', 'x^{k+1}/(k + 1)', '+∞'], ['e^{x}', 'e^{x} − 1', '1'], ['e^{x²}', 'nessuna formula', '0']]],
 ['fig', figRap(), 'Il rapporto F/f nei tre casi.'],
 ['es', 'il caso che stupisce (da lezione)', 'F(x) = ∫_{0}^{x} e^{t²} dt, limite di F(x)/e^{x²}.', ['Forma ∞/∞, uso Hôpital.', 'Sopra e^{x²}, sotto 2x·e^{x²}.', 'Resta 1/(2x).'], 'Tende a 0.'],
 ['p', 'Perché? L’area sotto e^{t²} è quasi tutta attaccata all’ultimo pezzettino, largo circa 1/(2x). Base minuscola: area più piccola dell’altezza.'],
 ['f', '∫_{1}^{x} e^{t²} dt  è asintotico a  e^{x²}/(2x)', [['significa', 'il rapporto fra i due tende a 1'], ['si trova', 'per parti, scrivendo e^{t²} = 2t·e^{t²}·1/(2t)']]],
 ['err', 'Usare «la primitiva è più grande» come se fosse una regola. Quando serve un confronto, fai il <b>rapporto</b> e usa Hôpital.'],
 ['ricorda', ['Potenze: vince F.', 'e^{x}: pari.', 'e^{x²}: vince f.', 'Hôpital sul rapporto.', 'L’area sta nell’ultimo pezzo.']],
 ['prova', [['f = e^{2x}: F/f tende a?', '1/2.'], ['f = √x: F/f?', '+∞.'], ['∫_{0}^{x} e^{t³} dt a che cosa somiglia?', 'A e^{x³}/(3x²).']]]
] },

'l19a-2': { domanda: 'Come capisci a colpo d’occhio se una ricorrenza finisce sul punto fisso?', pezzi: [
 ['p', 'Pensa a una pallina. In fondo a una <b>buca</b> ci torna da sola; in cima a una <b>collina</b> basta un soffio e se ne va. A dirti quale delle due è la derivata nel punto fisso.'],
 ['f', 'x_{n+1} = f(x_n),  f(l) = l,  f di classe C¹', [['|f′(l)| < 1', 'attrae: se parti abbastanza vicino, x_n → l'], ['|f′(l)| > 1', 'respinge: ci arrivi solo finendoci sopra esatto'], ['|f′(l)| = 1', 'non decide']]],
 ['fig', figPal(), 'Buca e collina.'],
 ['passi', 'Perché attrae', [['|f′| ≤ k < 1 vicino a l', 'f′ è continua'], ['|x_{n+1} − l| = |f′(ξ)|·|x_n − l|', 'Lagrange'], ['≤ k·|x_n − l|', 'a ogni passo la distanza si accorcia'], ['d_n ≤ k^{n}·d₀ → 0', 'progressione geometrica']]],
 ['p', 'Se invece |f′(l)| > 1 la stessa riga dice che la distanza <b>cresce</b> finché sei vicino. Quindi non puoi avvicinarti.'],
 ['es', 'respinge (da lezione)', 'x_{n+1} = 10/x_n², x₀ = 4.', ['Punto fisso ∛10. f′ = −20/x³, lì vale −2: respinge.', 'x_n non arriva mai esattamente lì.', 'Limite +∞? Allora x_{n+1} → 0: assurdo.', 'Limite 0? Allora x_{n+1} → +∞: assurdo.'], 'Nessun limite.'],
 ['es', 'due punti fissi (da lezione)', 'x_{n+1} = x_n², x₀ = α > 0.', ['f′(0) = 0: attrae. f′(1) = 2: respinge.'], '0 se α < 1, +∞ se α > 1, e 1 solo se α = 1.'],
 ['tab', ['con |f′(l)| = 1', 'che cosa succede'], [['1/x in 1, x₀ = 10', 'oscilla fra 10 e 1/10'], ['sen x in 0, x₀ = 1/10', 'converge a 0']]],
 ['err', 'Leggere «attrae» come «da qualunque punto». Il criterio è <b>locale</b>: dice solo che cosa succede vicino a l.'],
 ['ricorda', ['Trova l.', 'Calcola f′(l).', 'Confronta |f′(l)| con 1.', 'È locale.', 'Uguale a 1: altro metodo.']],
 ['prova', [['f(x) = cos x: il punto fisso attrae?', 'Sì: |−sen l| < 1.'], ['f(x) = 3x − 4, l = 2?', 'Respinge.'], ['f(x) = x/2 + 1/x, l = √2?', 'Attrae in fretta: f′(√2) = 0.']]]
] },

'l19a-3': { domanda: 'Quanto è grande n!, e che cosa sarebbe il fattoriale di 1/2?', pezzi: [
 ['p', 'n! lo calcoli moltiplicando, ma nei limiti serve una formula. La dà <b>Stirling</b>. E c’è un integrale, <b>Γ</b>, che vale il fattoriale sugli interi e funziona anche in mezzo.'],
 ['f', 'n!  è asintotico a  (n/e)^{n}·√(2πn)', [['significa', 'il rapporto tende a 1'], ['in più', 'n! è sempre un po’ più grande della formula']]],
 ['f', '∫_{−∞}^{+∞} e^{−x²} dx = √π', [['Gauss', 'si usa come fatto noto'], ['parente', '∫_{0}^{+∞} cos x² dx = ∫_{0}^{+∞} sen x² dx = √(π/8), di Fresnel']]],
 ['f', 'Γ(α) = ∫_{0}^{+∞} t^{α−1}·e^{−t} dt', [['α > 0', 'per convergere in 0'], ['Γ(α) = (α − 1)·Γ(α − 1)', 'per parti, α > 1'], ['Γ(n) = (n − 1)!', 'perché Γ(1) = 1']]],
 ['fig', figGam(), 'Γ(4): l’area vale 3!.'],
 ['es', 'il valore in 1/2 (da lezione)', 'Γ(1/2) = ∫_{0}^{+∞} e^{−t}/√t dt.', ['t = y²: dt/√t = 2 dy.', 'Diventa 2·∫_{0}^{+∞} e^{−y²} dy.', 'È tutto l’integrale di Gauss.'], 'Γ(1/2) = √π.'],
 ['h', 'Stirling al lavoro'],
 ['es', 'le potenze del seno (corretto da qui)', 'I_n = ∫_{0}^{π} senⁿx dx. Limite di √(2n)·I_{2n}.', ['Per parti: I_n = (n − 1)/n·I_{n−2}, con I₀ = π.', 'Quindi I_{2n} = π·(2n)!/(4^{n}·(n!)²).', 'Stirling: (2n)! è come (2n/e)^{2n}·√(4πn), (n!)² come (n/e)^{2n}·2πn.', 'Le potenze si semplificano: resta √(4πn)/(2πn) = 1/√(πn).', 'I_{2n} è come √π/√n; moltiplico per √(2n).'], 'Tende a √(2π), circa 2,507.'],
 ['slide', 'Lezione 114, p. 4–5: Stirling per (2n)! è scritto con √(2πn), ma n va sostituito con 2n <b>anche sotto radice</b>: √(4πn). Per questo lì esce √π invece di √(2π). Controllo: per n = 50, √(100)·I_{100} vale circa 2,50.'],
 ['err', 'Scrivere Γ(n) = n!. C’è uno <b>scalino</b>: Γ(5) = 4! = 24.'],
 ['ricorda', ['Stirling.', 'Gauss: √π.', 'Γ e la sua ricorrenza.', 'Γ(n) = (n − 1)!.', '(2n)!: metti 2n ovunque.']],
 ['prova', [['∫_{0}^{+∞} t⁴·e^{−t} dt?', '24.'], ['Γ(5/2)?', '(3/2)·(1/2)·√π = 3√π/4.'], ['Limite di n!/n^{n}?', '0: è come e^{−n}·√(2πn).']]]
] },

'l19b-1': { domanda: 'Che fai se il limite del rapporto o della radice non esiste?', pezzi: [
 ['p', 'Usi il <b>limsup</b>, il più alto dei valori a cui si avvicina. Per convergere conta il caso peggiore: se anche quello sta sotto 1, sei a posto.'],
 ['tab', ['a_n > 0', 'converge se', 'diverge se'], [['radice', 'limsup ⁿ√a_n < 1', '<b>limsup</b> ⁿ√a_n > 1'], ['rapporto', 'limsup a_{n+1}/a_n < 1', '<b>liminf</b> a_{n+1}/a_n > 1']]],
 ['p', 'La differenza sta nell’ultima colonna. Per la radice basta il limsup: se è > 1, infiniti termini sono > 1, quindi a_n non va a 0. Per il rapporto no: può salire tanto una volta e scendere di più quella dopo.'],
 ['es', 'il rapporto fallisce, la radice no (da lezione)', 'a_n = 1/2^{n} per n pari, 1/3^{n} per n dispari.', ['Da pari a dispari: (2/3)^{2k}·1/3 → 0.', 'Da dispari a pari: (3/2)^{2k}·3/4 → +∞.', 'limsup = +∞, liminf = 0: il rapporto non dice niente.', 'Radici: 1/2 e 1/3. limsup = 1/2 < 1.'], 'Converge, e lo vedi con la radice.'],
 ['fig', figRad(), 'Le radici saltano fra due valori: conta il più alto.'],
 ['p', 'Da qui viene il <b>raggio</b> di Σ a_n·x^{n}: R = 1/limsup ⁿ√|a_n|. Funziona sempre, anche quando il limite non c’è.'],
 ['err', 'Dire «limsup dei rapporti > 1, quindi diverge». L’esempio qui sopra ha limsup = +∞ e <b>converge</b>.'],
 ['ricorda', ['limsup < 1: converge.', 'Radice: limsup > 1 diverge.', 'Rapporto: serve il liminf.', 'Uguale a 1: niente.', 'R = 1/limsup.']],
 ['prova', [['a_n = 1/5^{n} o 1/4^{n} alternati: converge?', 'Sì, limsup = 1/4.'], ['Σ a_n·x^{n} con quegli a_n: raggio?', '4.'], ['limsup ⁿ√a_n = 1: che cosa concludi?', 'Niente.']]]
] },

'l19b-2': { domanda: 'Come sommi una serie che non è geometrica?', pezzi: [
 ['p', 'La fai <b>diventare</b> geometrica. Dentro l’intervallo di convergenza una serie di potenze si deriva e si integra come un polinomio infinito, un termine alla volta.'],
 ['f', 'f(x) = Σ_{n=0}^{+∞} a_n·x^{n}   ⇒   f′ = Σ_{n=1}^{+∞} n·a_n·x^{n−1},   ∫_{0}^{x} f = Σ_{n=0}^{+∞} a_n·x^{n+1}/(n + 1)', [['dove', '|x| < R'], ['raggio', 'non cambia; possono cambiare gli estremi']]],
 ['fig', figSer(), 'Due somme nuove, gratis, dalla geometrica.'],
 ['es', 'un n davanti (da lezione)', 'Σ_{n=1}^{+∞} n·x^{n−1}.', ['È la derivata di Σ x^{n} = 1/(1 − x).'], '1/(1 − x)², per |x| < 1.'],
 ['es', 'un n² davanti (da lezione)', 'Σ_{n=1}^{+∞} n²·x^{n}.', ['Moltiplico per x la precedente: Σ n·x^{n} = x/(1 − x)².', 'Derivo: Σ n²·x^{n−1} = (1 + x)/(1 − x)³.', 'Moltiplico ancora per x.'], 'x(1 + x)/(1 − x)³. In x = 1/2 vale 6.'],
 ['p', 'La mossa è sempre quella: <b>deriva, moltiplica per x</b>. Così sommi qualunque polinomio in n per x^{n}.'],
 ['h', 'Al contrario: sviluppi gratis'],
 ['es', 'arcotangente (da lezione)', 'Sviluppo di arctg x.', ['1/(1 + x²) = Σ (−1)^{n}·x^{2n}, geometrica in −x².', 'Integro fra 0 e x.'], 'arctg x = Σ_{n=0}^{+∞} (−1)^{n}·x^{2n+1}/(2n + 1), per |x| < 1.'],
 ['es', 'logaritmo (da lezione)', 'Sviluppo di log(1 + x).', ['1/(1 + x) = Σ (−1)^{n}·x^{n}.', 'Integro.'], 'log(1 + x) = Σ_{n=0}^{+∞} (−1)^{n}·x^{n+1}/(n + 1), per |x| < 1.'],
 ['err', 'Integrare da un punto qualsiasi. Si parte dal <b>centro</b>: 0 per Σ a_n·x^{n}, 1 per Σ a_n·(x − 1)^{n}. Così la costante è 0.'],
 ['ricorda', ['Derivo e integro termine a termine.', 'Stesso raggio.', 'n davanti: derivata.', '1/n davanti: integrale.', 'Si parte dal centro.']],
 ['prova', [['Σ_{n=1}^{+∞} n/2^{n}?', '2.'], ['Σ_{n=1}^{+∞} x^{n}/n?', '−log(1 − x).'], ['Sviluppo di 1/(1 − x)² fino a x²?', '1 + 2x + 3x² + o(x²).']]]
] },

'l19b-3': { domanda: 'Come te la cavi se la ricorrenza ha dentro sia n sia un integrale?', pezzi: [
 ['p', 'Mettendo in fila idee che hai già: rapporto, Hôpital, induzione. L’esercizio della lezione è questo, con x₁ = α > 0.'],
 ['f', 'x_{n+1} = (1/n)·∫_{0}^{n·x_n} arctg t dt = x_n·m(n·x_n)', [['m(y)', '(1/y)·∫_{0}^{y} arctg t dt: la media di arctg su [0, y]'], ['m(y) → π/2', 'per y → +∞, con Hôpital']]],
 ['fig', figMed(), 'm sotto 1: il termine cala. m sopra 1: cresce. Il confine è fra y = 4 e y = 5.'],
 ['es', 'i limiti possibili (da lezione)', 'x_n → l: quanto può valere l?', ['Se l > 0 è finito, n·x_n → +∞ e m → π/2.', 'x_{n+1}/x_n → π/2 > 1: allora x_n → +∞. Assurdo.'], 'Solo 0 e +∞.'],
 ['passi', 'Se α è piccolo tende a 0 (da lezione)', [['x_{n+1} ≤ n·x_n²/2', 'arctg t ≤ t'], ['provo x_n ≤ 1/n²', 'il passo chiede (n + 1)² ≤ 2n³: in n = 1 è falso'], ['provo x_n ≤ 1/(100·n²)', 'il passo chiede (n + 1)² ≤ 200·n³: vero sempre'], ['base: α ≤ 1/100', 'e per i carabinieri x_n → 0']]],
 ['p', 'Nota la mossa: l’induzione non passava, e invece di buttarla via l’ha <b>rinforzata</b>. Con una costante più piccola davanti, il quadrato la rimpicciolisce ancora.'],
 ['es', 'se α è grande va a +∞ (completato da qui)', 'Esiste α con x_n → +∞.', ['m(y) → π/2 > 1: scelgo k > 1 e ȳ > 0 con m(y) ≥ k per y ≥ ȳ.', 'Prendo α ≥ ȳ. Se x_n ≥ ȳ, anche n·x_n ≥ ȳ.', 'Quindi x_{n+1} ≥ k·x_n, che è ancora ≥ ȳ.', 'Per induzione x_n ≥ k^{n−1}·α.'], 'x_n → +∞.'],
 ['err', 'Scrivere l = f(l). La ricorrenza <b>non è autonoma</b>: dentro c’è n, quindi il limite si cerca con il rapporto.'],
 ['ricorda', ['Isola x_{n+1}/x_n.', 'Media dell’integranda.', 'Limiti possibili: 0 e +∞.', 'Piccolo: induzione rinforzata.', 'Grande: fattore k > 1.']],
 ['prova', [['Se la base x₁ ≤ 1/n² passa, perché serve 1/100?', 'Fallisce il passo da 1 a 2: 4 ≤ 2 è falso.'], ['Se al posto di arctg ci fosse sen²?', 'Media → 1/2 < 1: andrebbe a 0.'], ['m(y) può superare π/2?', 'No: è la media di valori < π/2.']]]
] },

'l19b-4': { domanda: 'Come si affronta il test a crocette senza buttare punti?', pezzi: [
 ['p', 'Nei due test svolti a lezione ci sono 8 vero o falso e 8 domande a cinque opzioni, in 30 minuti: meno di <b>due minuti</b> a testa. Giusta +2, sbagliata −2, in bianco 0.'],
 ['int', 'Sono test del 2011: prima dell’esame controlla che numero di domande, tempo e punteggi siano ancora questi.'],
 ['f', 'media = 2·p − 2·(1 − p) = 4·p − 2', [['p', 'probabilità di aver ragione'], ['conviene', 'se p > 1/2']]],
 ['fig', figTest(), 'Quando conviene rispondere.'],
 ['h', 'Le mosse che ricorrono'],
 ['tab', ['se vedi', 'prova subito'], [['limite, x → 0', 'termini di grado più basso'], ['limite, x → ±∞', 'limitata diviso infinito = 0'], ['serie o integrale con α', 'confronto con 1/n^{p}: p > 1'], ['«di sicuro», «allora»', 'un controesempio'], ['inf, sup, min di un insieme', 'disegna'], ['u′ = g(u), «è costante»', 'g(u₀) = 0?'], ['surgettiva da ℝ in ℝ', 'limiti a ±∞, e continuità']]],
 ['es', 'un integrale con parametro (costruito)', '∫_{1}^{+∞} (x^{α} + 2)/(x⁵ + 1) dx converge se e solo se…', ['Problemi solo a +∞.', 'Per α > 0 è come 1/x^{5−α}: serve 5 − α > 1.', 'Per α ≤ 0 è come 1/x⁵, a meno di costanti: converge.'], 'α < 4.'],
 ['p', 'Se l’integrale parte da <b>0</b>, controlla anche lì: x^{α} con α negativo può esplodere, e serve α > −1.'],
 ['es', 'un limite (costruito)', 'Limite per x → 0⁺ di (x − 3√x)/(2x + √x).', ['Vicino a 0 comanda √x, non x.', '−3√x/√x.'], '−3. A +∞ comanderebbe x: 1/2.'],
 ['es', 'un «di sicuro» (costruito)', 'Se a_n → 0 e b_n → +∞, di sicuro a_n·b_n → 0?', ['Provo a_n = 1/n, b_n = n².', 'Il prodotto è n.'], 'Falso.'],
 ['err', 'Fare tutti i conti in ordine. Prima le domande da dieci secondi, poi le altre: i punti sono <b>uguali</b>.'],
 ['ricorda', ['Rispondi se p > 1/2.', 'Prima le immediate.', 'Dominante giusto: 0 o +∞?', 'Controesempi semplici: 1/n, n, (−1)^{n}.', 'Un disegno per gli insiemi.']],
 ['prova', [['12 giuste, 2 sbagliate, 2 in bianco: punti?', '20.'], ['min{|x − 4| : x ≤ 1}?', '3.'], ['u′ = u² − u, u(0) = 1 è costante?', 'Sì.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
