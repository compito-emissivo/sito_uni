/* Teoria del Blocco 9 di Fisica II (corrente di spostamento, equazioni di Maxwell in forma integrale). Traccia: Tipler–Mosca par. 30-1, 30-2 e inizio del 30-3; per le equazioni nei materiali Feynman II, cap. 10, 18 e 36, e Zahn (MIT) par. 5-5 e 5-6.
 * Testi, esempi e figure sono nostri; figure con materie/analisi_ii/core/disegni.js. Ogni risultato è ricalcolato in tests/dati_fisica_ii_b9_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, C = T.C, D = g.DisII, M = Math, S = M.sin, K = M.cos, PI = M.PI, R3 = C.no || C.s;
function cer(x, y, r, c, w, tr, a, b) { return { p: function (t) { return [x + r * K(t), y + r * S(t)]; }, a: a || 0, b: b || 2 * PI, c: c || C.mu, w: w || 2, tr: tr }; }
function graf(o) { o.w = 335; o.h = o.h || 200; return D.piano(o); }
function rett(a, b, c, d) { return [[a, b], [c, b], [c, d], [a, d]]; }
function disc(r) { var P = [], i; for (i = 0; i < 48; i++) P.push([r * K(i * PI / 24), r * S(i * PI / 24)]); return P; }
function disco(r) { var L = [], i; for (i = 0; i < 40; i++) L.push([r * K(i * PI / 20), r * S(i * PI / 20)]); return L; }
/* condensatore visto di lato con il filo: piastre in x = a e x = b */
function piastre(a, b, h) { return [[a, -h, a, h, C.mu, 0, 6], [b, -h, b, h, C.mu, 0, 6]]; }
function figSacco() { return D.piano({ w: 335, x: [-3.6, 5.6], y: [-2.3, 2.4], assi: false, alt: 'Un filo carica un condensatore. Lo stesso cerchio attorno al filo è bordo di un disco piano, attraversato dalla corrente, e di un sacco che passa fra le armature, dove non passano cariche.', seg: piastre(1.2, 2.6, 1.3).concat([[-3.4, 0, 1.2, 0, C.s, 0, 3], [2.6, 0, 5.2, 0, C.s, 0, 3]]), curve: [{ p: function (t) { return [-1.6 + 0.3 * K(t), 1.7 * S(t)]; }, a: 0, b: 2 * PI, c: C.p, w: 4 }, { p: function (t) { return [-1.6 + 3.5 * K(t), 1.7 * S(t)]; }, a: -PI / 2, b: PI / 2, c: C.ok, w: 3, tr: 1 }], fre: [[-3.4, 0, -2.4, 0, C.s], [3.6, 0, 4.6, 0, C.s]], testi: [[-3, 0.3, 'I', { a: 'middle', b: 1, c: C.s }], [-1.6, 1.95, 'cerchio', { a: 'middle', c: C.p }], [-1.6, -2.15, 'disco: passa I', { a: 'middle' }], [2.7, -2.15, 'sacco: passa 0', { a: 'middle', c: C.ok }], [0.95, 1.05, '+', { a: 'end' }], [2.85, 1.05, '−', {}]] }); }
function figConto() { return D.piano({ w: 335, x: [-3.2, 5.6], y: [-1.9, 1.9], assi: false, alt: 'Una superficie chiusa attorno a un’armatura. Entrano cinque ampere, ne escono tre, la carica interna cresce di due coulomb al secondo e cresce il flusso del campo elettrico uscente.', zone: [{ P: disco(1.35), c: C.p, op: 0.18 }], curve: [{ p: function (t) { return [1.35 * K(t), 1.35 * S(t)]; }, a: 0, b: 2 * PI, c: C.p, w: 3 }], fre: [[-3, 0, -1.4, 0, C.s], [1.4, 0, 2.6, 0, C.s], [0.6, 1.25, 0.95, 1.8, C.ok], [-0.6, 1.25, -0.95, 1.8, C.ok], [0.6, -1.25, 0.95, -1.8, C.ok], [-0.6, -1.25, -0.95, -1.8, C.ok]], testi: [[-2.3, 0.25, '5 A', { a: 'middle', b: 1, c: C.s }], [2, 0.25, '3 A', { a: 'middle', b: 1, c: C.s }], [0, 0.2, 'Q cresce', { a: 'middle', b: 1 }], [0, -0.4, '2 C/s', { a: 'middle' }], [1.5, 1.4, 'flusso di E che cresce', { c: C.ok }]] }); }
function figTermine() { var f = [-0.95, -0.35, 0.35, 0.95].map(function (y) { return [1.35, y, 2.95, y, C.ok]; }); return D.piano({ w: 335, x: [-2.4, 6.6], y: [-2.1, 1.9], assi: false, alt: 'Nel filo passa la corrente I. Fra le armature non passano cariche ma il campo elettrico cresce, e la corrente di spostamento vale ancora I. Nel secondo filo passa di nuovo I.', seg: piastre(1.2, 3.1, 1.3).concat([[-2.2, 0, 1.2, 0, C.s, 0, 3], [3.1, 0, 6.4, 0, C.s, 0, 3]]), fre: f.concat([[-2.2, 0, -0.4, 0, C.s], [3.9, 0, 5.6, 0, C.s]]), testi: [[-0.6, 0.3, 'I', { a: 'middle', b: 1, c: C.s }], [4.9, 0.3, 'I', { a: 'middle', b: 1, c: C.s }], [2.15, 1.5, 'E cresce', { a: 'middle', b: 1, c: C.ok }], [-0.6, -1.8, 'cariche', { a: 'middle', c: C.s }], [2.15, -1.8, 'spostamento', { a: 'middle', c: C.ok }], [5, -1.8, 'cariche', { a: 'middle', c: C.s }]] }); }
function figDentro() { var z = []; [[0, 0], [0.7, 0.5], [-0.7, 0.5], [0.7, -0.6], [-0.7, -0.6], [1.3, 0], [-1.3, 0]].forEach(function (q) { z.push([q[0], q[1] - 0.1, '⊙', { a: 'middle', c: C.ok }]); }); return D.piano({ w: 335, x: [-2.8, 6.2], y: [-2.5, 2.5], assi: false, alt: 'Armature circolari viste dall’asse, con il campo elettrico uscente che cresce. Le linee del campo magnetico sono cerchi percorsi in senso antiorario, dentro e fuori.', zone: [{ P: disco(1.65), c: C.ok, op: 0.13 }], curve: [{ p: function (t) { return [1.65 * K(t), 1.65 * S(t)]; }, a: 0, b: 2 * PI, c: C.mu, w: 2 }, { p: function (t) { return [K(t), S(t)]; }, a: 0, b: 2 * PI, c: C.p, w: 3 }, { p: function (t) { return [2.25 * K(t), 2.25 * S(t)]; }, a: 0, b: 2 * PI, c: C.p, w: 3 }], fre: [[1, -0.1, 0.96, 0.32, C.p], [2.25, -0.1, 2.2, 0.4, C.p], [-2.25, 0.1, -2.2, -0.4, C.p]], testi: z.concat([[2.8, 1.5, 'E esce e cresce', { c: C.ok }], [2.8, 0.7, 'B in cerchio', { c: C.p }], [2.8, -0.4, 'dentro: come r', {}], [2.8, -1.1, 'fuori: come 1/r', {}]]) }); }
function figProfB() { return D.piano({ w: 335, x: [-0.8, 5.4], y: [-0.55, 1.6], assi: false, alt: 'Il campo magnetico fra le armature cresce in linea retta fino al bordo R, dove è massimo, poi scende come uno su r.', seg: [[0, 0, 5.2, 0, C.mu], [0, 0, 0, 1.5, C.mu], [1.6, 0, 1.6, 1.2, C.mu, 1]], curve: [{ f: function (x) { return x < 1.6 ? 0.75 * x : 1.92 / x; }, a: 0, b: 5.1, c: C.p, w: 3.5 }], punti: [[1.6, 1.2, C.ok]], testi: [[-0.12, 1.35, 'B', { a: 'end', b: 1, c: C.p }], [1.6, -0.35, 'R', { a: 'middle', b: 1 }], [5.1, -0.35, 'r', { a: 'middle', b: 1 }], [1.85, 1.3, 'massimo al bordo', { c: C.ok }]] }); }
function figQuattro() { function croce(x, y, s, c) { return [x, y, s, { a: 'middle', b: 1, c: c }]; } var fre = [], i, a; for (i = 0; i < 8; i++) { a = i * PI / 4; fre.push([1.2 + 0.35 * K(a), 1.4 + 0.35 * S(a), 1.2 + 1.05 * K(a), 1.4 + 1.05 * S(a), C.ok]); } [-0.55, 0, 0.55].forEach(function (y) { fre.push([4.1, 1.4 + y, 6.3, 1.4 + y, C.p]); }); fre.push([2.1, -1.9, 2.05, -2.25, C.ok], [6.1, -2, 6.05, -1.65, C.p]); return D.piano({ w: 335, x: [-0.3, 7], y: [-4, 3.2], assi: false, alt: 'Quattro riquadri. Le cariche fanno uscire il campo elettrico. Le linee del campo magnetico che entrano in una superficie chiusa ne escono. Un campo magnetico che cresce ha attorno un campo elettrico orario. Una corrente o un campo elettrico che cresce hanno attorno un campo magnetico antiorario.', curve: [{ p: function (t) { return [5.2 + 0.7 * K(t), 1.4 + 0.85 * S(t)]; }, a: 0, b: 2 * PI, c: C.s, w: 2.5, tr: 1 }, { p: function (t) { return [1.2 + 0.9 * K(t), -1.9 + 0.9 * S(t)]; }, a: 0, b: 2 * PI, c: C.ok, w: 3 }, { p: function (t) { return [5.2 + 0.9 * K(t), -1.9 + 0.9 * S(t)]; }, a: 0, b: 2 * PI, c: C.p, w: 3 }], fre: fre, testi: [croce(1.2, 1.28, '+', C.s), croce(1.2, -2, '⊙ B', C.p), croce(5.2, -2, '⊙ I, E', C.s), [1.2, 2.75, '1 · cariche', { a: 'middle' }], [5.2, 2.75, '2 · niente poli', { a: 'middle' }], [1.2, -0.6, '3 · B cresce', { a: 'middle' }], [5.2, -0.6, '4 · I, o E cresce', { a: 'middle' }], [1.2, -3.4, 'E orario', { a: 'middle', c: C.ok }], [5.2, -3.4, 'B antiorario', { a: 'middle', c: C.p }]] }); }
function figMateria() { return D.piano({ w: 335, x: [-0.4, 8.6], y: [-2.3, 2.2], assi: false, alt: 'Nel vuoto le equazioni contano tutte le cariche e le correnti. Nei materiali D e H contano solo quelle libere, mentre E e B restano nelle altre due.', zone: [{ P: rett(0, -0.35, 3.8, 1.5), c: C.p, op: 0.2 }, { P: rett(4.5, -0.35, 8.3, 1.5), c: C.ok, op: 0.2 }], testi: [[1.9, 1.75, 'tutte le sorgenti', { a: 'middle', b: 1, c: C.p }], [6.4, 1.75, 'solo le libere', { a: 'middle', b: 1, c: C.ok }], [1.9, 0.95, 'ε₀E  →  Q', { a: 'middle' }], [6.4, 0.95, 'D  →  Q libera', { a: 'middle' }], [1.9, 0.2, 'B/μ₀  →  I', { a: 'middle' }], [6.4, 0.2, 'H  →  I libera', { a: 'middle' }], [4.15, -1.1, 'Gauss per B e Faraday:', { a: 'middle', b: 1 }], [4.15, -1.75, 'uguali nel vuoto e nei materiali', { a: 'middle' }]] }); }
function figFronte() { var f = [], c = []; [0.4, 1.2, 2, 2.8].forEach(function (x) { f.push([x, -1.1, x, 1.1, C.ok]); c.push([x + 0.4, -0.55, '⊙', { a: 'middle', c: C.p }], [x + 0.4, 0.55, '⊙', { a: 'middle', c: C.p }]); }); return D.piano({ w: 335, x: [-0.3, 7.6], y: [-2, 2.1], assi: false, alt: 'Un fronte piano avanza verso destra. Dietro ci sono il campo elettrico verso l’alto e il campo magnetico uscente. Un rettangolo a cavallo del fronte serve per applicare Faraday.', zone: [{ P: rett(0, -1.5, 3.7, 1.5), c: C.p, op: 0.12 }], seg: [[3.7, -1.6, 3.7, 1.6, C.s, 1, 3], [2.4, -0.85, 5.3, -0.85, C.mu, 0, 2], [5.3, -0.85, 5.3, 0.85, C.mu, 0, 2], [5.3, 0.85, 2.4, 0.85, C.mu, 0, 2], [2.4, 0.85, 2.4, -0.85, C.mu, 0, 2]], fre: f.concat([[3.7, 1.25, 5.2, 1.25, C.s]]), testi: c.concat([[5.35, 1.15, 'v', { b: 1, c: C.s }], [0.4, 1.7, 'E', { a: 'middle', b: 1, c: C.ok }], [1.6, 1.7, 'B', { a: 'middle', b: 1, c: C.p }], [5.5, -0.1, 'qui: zero', {}], [2.4, -1.35, 'h', { a: 'middle' }], [3.7, -1.95, 'fronte', { a: 'middle', c: C.s }]]) }); }
function figScelta() { return D.piano({ w: 335, x: [0, 9], y: [-6.2, 2.6], assi: false, alt: 'Schema di scelta. Se il flusso di B cambia si usa Faraday. Se tutto è fermo e c’è simmetria si usano Gauss per E e Ampère per B. Senza simmetria si sommano i pezzi con Coulomb e Biot–Savart. Se E cambia fra due armature si aggiunge la corrente di spostamento.', zone: [{ P: rett(1.6, 1.2, 7.4, 2.4), c: C.p, op: 0.25 }, { P: rett(0.1, -1.4, 4.2, 0.2), c: C.s, op: 0.25 }, { P: rett(4.8, -1.4, 8.9, 0.2), c: C.ok, op: 0.25 }, { P: rett(0.1, -4, 4.2, -2.4), c: C.s, op: 0.25 }, { P: rett(4.8, -4, 8.9, -2.4), c: C.ok, op: 0.25 }], fre: [[3, 1.2, 2.2, 0.25, C.mu], [6, 1.2, 6.8, 0.25, C.mu], [2.1, -1.4, 2.1, -2.35, C.mu], [6.8, -1.4, 6.8, -2.35, C.mu]], testi: [[4.5, 1.62, 'qualcosa cambia?', { a: 'middle', b: 1 }], [2, 0.7, 'sì', { a: 'middle' }], [7, 0.7, 'no', { a: 'middle' }], [2.15, -0.45, 'flusso di B', { a: 'middle' }], [2.15, -1.05, 'Faraday', { a: 'middle', b: 1 }], [6.85, -0.45, 'simmetria', { a: 'middle' }], [6.85, -1.05, 'Gauss, Ampère', { a: 'middle', b: 1 }], [2.15, -3.05, 'flusso di E', { a: 'middle' }], [2.15, -3.65, 'aggiungi I_s', { a: 'middle', b: 1 }], [6.85, -3.05, 'niente simmetria', { a: 'middle' }], [6.85, -3.65, 'somma i pezzi', { a: 'middle', b: 1 }], [4.5, -5, 'E: Gauss o Coulomb', { a: 'middle', c: C.ok }], [4.5, -5.75, 'B: Ampère o Biot–Savart', { a: 'middle', c: C.p }]] }); }

SITO.teoria('fisica_ii', 'b9', {
'e9a': { filo: 'La legge di Ampère si contraddice appena una corrente si interrompe. Qui vedi perché, quale termine la ripara e quale campo magnetico nasce fra le armature di un condensatore.' },
'e9b': { filo: 'Le quattro equazioni che contengono tutto il corso: nel vuoto, nei materiali, nelle onde. L’ultima unità è una guida per scegliere la legge giusta davanti a un esercizio.' },

'e9a-1': { domanda: 'Un filo porta corrente a un condensatore. Attorno al filo c’è un campo magnetico. E fra le armature, dove non passa niente?', pezzi: [
 ['p', 'Finora la regola era: il campo magnetico gira attorno alle correnti. Il condensatore la mette in crisi. Fra le armature c’è il vuoto, le cariche si fermano sul metallo. Eppure sarebbe strano che il campo magnetico sparisse di colpo appena superata l’armatura.'],
 ['h', 'Ampère, con una condizione dimenticata'],
 ['p', 'Riprendi la legge di Ampère dal <a href="#m/fisica_ii/b7/teoria/e7b-1">Blocco 7</a>:'],
 ['f', '∮B·dl = μ₀I', [['∮B·dl', 'circuitazione di B lungo una linea chiusa'], ['I', 'corrente attraverso una superficie che ha quella linea come bordo'], ['μ₀', '4π · 10⁻⁷ T·m/A']]],
 ['p', 'Leggi bene la parola una. La superficie non è fissata: basta che il bordo sia quello. Con correnti stazionarie non è un problema, perché la carica che attraversa una superficie attraversa anche tutte le altre. Con il condensatore è un problema.'],
 ['fig', figSacco(), 'Stesso cerchio, due superfici. Il disco è bucato dal filo. Il sacco passa fra le armature e non è attraversato da nessuna carica.'],
 ['p', 'Con il disco la circuitazione è μ₀I. Con il sacco è zero. Ma la linea è la stessa e il campo su quella linea è uno solo. La legge si contraddice: non è un errore di conto, le manca un pezzo.'],
 ['h', 'Che cosa succede dentro'],
 ['p', 'Unisci disco e sacco. Formano una superficie chiusa con dentro l’armatura. La corrente entra dal disco e non esce dal sacco. Dove va? Si ferma sull’armatura, che si carica. È la conservazione della carica:'],
 ['f', 'I_entra − I_esce = dQ_int/dt', [['I_entra, I_esce', 'correnti che attraversano la superficie chiusa'], ['Q_int', 'carica contenuta dentro']]],
 ['p', 'In regime stazionario la carica interna non cambia e quello che entra esce. È il primo principio di Kirchhoff, che hai usato nei <a href="#m/fisica_ii/b5/teoria/e5b-3">circuiti</a> per i nodi. Per l’armatura non vale: lì la carica si accumula.'],
 ['h', 'La carica che si accumula lascia un segno'],
 ['p', 'Dalla <a href="#m/fisica_ii/b2/teoria/e2a-2">legge di Gauss</a> la carica interna è legata al flusso di E uscente: Q_int = ε₀Φ_E. Se la carica cresce, cresce anche il flusso. Derivando si ottiene:'],
 ['f', 'I_entra − I_esce = ε₀ dΦ_E/dt', [['Φ_E', 'flusso di E uscente dalla superficie chiusa, in V·m'], ['ε₀', '8,85 · 10⁻¹² F/m']]],
 ['fig', figConto(), 'Entrano 5 A ed escono 3 A. La differenza resta dentro e fa crescere il flusso di E uscente.'],
 ['p', 'Ecco l’idea che risolve tutto. Dove manca la corrente di cariche c’è un campo elettrico che cambia, e cambia proprio della quantità giusta. Nella prossima unità quel termine entra nella legge di Ampère.'],
 ['p', 'Attenzione a non esagerare: la legge di Ampère che conosci non era sbagliata. Valeva per correnti stazionarie, e in quel caso continua a valere. Qui stai uscendo dal suo campo di validità.'],
 ['es', 'Quanto cresce il flusso', 'Una pallina metallica è collegata a due fili. Da uno arrivano 5,0 A, dall’altro ne escono 3,0. Quanta carica si accumula in 1,0 ms, e di quanto cresce al secondo il flusso di E attraverso una superficie che la racchiude?', ['Corrente netta che entra: 5,0 − 3,0 = 2,0 A, cioè 2,0 C ogni secondo.', 'In 1,0 ms: 2,0 · 1,0 · 10⁻³ = 2,0 · 10⁻³ C.', 'dΦ_E/dt = 2,0/(8,85 · 10⁻¹²) = 2,26 · 10¹¹ V·m/s.'], 'Il numero è enorme perché ε₀ è minuscolo. 2 mC su una pallina sono una carica irrealistica: nella pratica dura molto meno di un millisecondo.'],
 ['err', 'Dire che la corrente attraversa il condensatore. Le cariche si fermano: su un’armatura ne arrivano, dall’altra ne partono. Nei due fili la corrente è uguale, ma nel vuoto in mezzo non passa nessuna carica.'],
 ['ricorda', ['Ampère con la sola I vale per correnti stazionarie.', 'Stesso bordo, superfici diverse: il risultato deve essere lo stesso.', 'La carica che si accumula fa crescere il flusso di E.', 'I_entra − I_esce = ε₀ dΦ_E/dt.']],
 ['prova', [['Un condensatore è carico e fermo. C’è contraddizione in Ampère?', 'No: la corrente è zero sia attraverso il disco sia attraverso il sacco.'], ['Se il sacco passa oltre la seconda armatura e taglia il secondo filo, che corrente lo attraversa?', 'I. Le due armature hanno cariche opposte e la carica totale dentro non cambia.']]]
] },

'e9a-2': { domanda: 'Maxwell aggiunse un termine alla legge di Ampère. Nessuno aveva fatto un esperimento che lo richiedesse. Come faceva a sapere quale?', pezzi: [
 ['p', 'Serviva qualcosa che valesse zero nei casi stazionari, dove Ampère funziona, e che prendesse il posto della corrente dove le cariche si fermano. Dall’unità precedente hai già il candidato: ε₀ dΦ_E/dt. Ha le unità di una corrente e compensa esattamente la carica che si accumula.'],
 ['h', 'La definizione'],
 ['f', 'I_s = ε₀ dΦ_E/dt', [['I_s', 'corrente di spostamento attraverso la superficie, in ampere'], ['Φ_E', 'flusso di E attraverso la stessa superficie'], ['ε₀', '8,85 · 10⁻¹² F/m']]],
 ['p', 'Il nome inganna. Non è uno spostamento di cariche, almeno nel vuoto. Il nome viene da un modello meccanico che Maxwell usava, come racconta <a href="https://www.feynmanlectures.caltech.edu/II_18.html" target="_blank" rel="noopener">Feynman</a> nel capitolo 18: il modello è stato buttato, l’equazione è rimasta. Tu leggila così: è quanto in fretta cambia il campo elettrico attraverso una superficie, misurato in ampere.'],
 ['h', 'La legge completa'],
 ['f', '∮B·dl = μ₀(I + I_s)', [['I', 'corrente di cariche attraverso la superficie'], ['I_s', 'corrente di spostamento attraverso la stessa superficie']]],
 ['p', 'Tutte e due le correnti vanno prese sulla stessa superficie. La superficie la scegli tu. Puoi anche spostarla: I e I_s cambiano, la loro somma no.'],
 ['fig', figTermine(), 'La somma delle due correnti non si interrompe mai. Nei fili è tutta corrente di cariche, fra le armature è tutta di spostamento.'],
 ['h', 'Il condensatore torna a posto'],
 ['p', 'Condensatore piano con armature di area A. Fra le armature il campo è quello del <a href="#m/fisica_ii/b4/teoria/e4a-2">Blocco 4</a>, E = Q/(ε₀A). Il flusso attraverso una superficie che copre tutta l’armatura è E per A:'],
 ['f', 'Φ_E = Q/ε₀   →   I_s = dQ/dt = I', [['Q', 'carica sull’armatura positiva'], ['I', 'corrente nel filo']]],
 ['p', 'Uguale alla corrente nel filo, in ogni istante. L’area si semplifica. La distanza fra le armature non compare nemmeno. Quindi con il disco trovi μ₀I, con il sacco trovi μ₀I_s, e sono lo stesso numero.'],
 ['h', 'Il verso'],
 ['p', 'Il segno segue la normale che hai scelto, come per la corrente. Se E punta lungo la normale e cresce, I_s è positiva. Se E punta lungo la normale ma diminuisce, I_s è negativa: punta contro E. Succede quando il condensatore si scarica. In quel caso anche la corrente nei fili è invertita, e i conti tornano.'],
 ['p', 'Quindi non guardare dove punta E. Guarda dove punta la sua variazione. È lo stesso ragionamento della <a href="#m/fisica_ii/b8/teoria/e8a-2">legge di Lenz</a> sul flusso di B.'],
 ['es', 'Due strade per lo stesso numero', 'Un condensatore piano ha armature di area 50 cm² distanti 2,0 mm. La tensione ai suoi capi cresce di 4,0 · 10⁹ V ogni secondo, per un tempo brevissimo. Trova la corrente di spostamento dal campo e poi controlla con la capacità.', ['dE/dt = 4,0 · 10⁹/(2,0 · 10⁻³) = 2,0 · 10¹² V/(m·s).', 'I_s = 8,85 · 10⁻¹² · 5,0 · 10⁻³ · 2,0 · 10¹² = 0,0885 A.', 'Capacità: C = 8,85 · 10⁻¹² · 5,0 · 10⁻³/(2,0 · 10⁻³) = 2,21 · 10⁻¹¹ F.', 'Corrente nel filo: C dV/dt = 2,2125 · 10⁻¹¹ · 4,0 · 10⁹ = 0,0885 A.'], 'Uguali, 89 mA. Nota quanto deve essere rapida la variazione per avere una corrente misurabile: ε₀ è piccolissimo.'],
 ['err', 'Usare la corrente nel filo e la corrente di spostamento insieme, sullo stesso pezzo. Attraverso il disco che taglia il filo c’è I e quasi niente I_s. Fra le armature c’è I_s e niente I. Sommarle dà 2I, che è sbagliato. Fissa la superficie prima di scrivere la legge.'],
 ['ricorda', ['I_s = ε₀ dΦ_E/dt, in ampere.', 'Conta la variazione di E, non il valore di E.', 'Somma I e I_s sulla stessa superficie.', 'Fra le armature intere: I_s = I.']],
 ['prova', [['E fra le armature è grandissimo e costante. I_s?', 'Zero.'], ['Il condensatore si scarica: che verso ha I_s rispetto a E?', 'Opposto, perché E diminuisce.'], ['Raddoppi la distanza fra le armature con la stessa I. I_s?', 'Non cambia: è sempre uguale a I.']]]
] },

'e9a-3': { domanda: 'Se metti una bussola piccolissima fra le armature di un condensatore che si carica, si muove?', pezzi: [
 ['p', 'In teoria sì. Fra le armature non c’è corrente di cariche, ma c’è un campo elettrico che cresce. Quindi c’è un campo magnetico. Con la legge completa lo calcoli in tre righe, come per un filo.'],
 ['h', 'La simmetria'],
 ['p', 'Prendi armature circolari di raggio R, vicine fra loro. E è uniforme e diretto lungo l’asse. Se giri tutto attorno all’asse non cambia niente, quindi B dipende solo da r. Le linee sono cerchi con il centro sull’asse, come attorno a un <a href="#m/fisica_ii/b7/teoria/e7a-2">filo</a>. Scegli come linea uno di quei cerchi: la circuitazione è 2πrB.'],
 ['fig', figDentro(), 'Guardando il condensatore dall’asse. Se E esce dal foglio e cresce, B gira in senso antiorario: pollice destro lungo la variazione di E.'],
 ['h', 'Dentro le armature'],
 ['p', 'Per r minore di R il cerchio non prende tutto il flusso. Ne prende la parte che sta nella sua area, cioè πr² su πR². Quindi la corrente di spostamento concatenata è I per r²/R²:'],
 ['f', '2πrB = μ₀I r²/R²   →   B = μ₀Ir/(2πR²)', [['I', 'corrente nel filo che carica'], ['r', 'distanza dall’asse'], ['R', 'raggio delle armature']]],
 ['p', 'Cresce in proporzione a r. Sull’asse è zero: un cerchio di raggio nullo non concatena niente.'],
 ['h', 'Fuori dalle armature'],
 ['p', 'Per r maggiore di R il cerchio prende tutto il flusso, perché oltre il bordo E è trascurabile. La corrente di spostamento concatenata è I intera:'],
 ['f', 'B = μ₀I/(2πr)', [['r', 'distanza dall’asse, maggiore di R']]],
 ['p', 'È il campo del filo, senza differenze. Chi misura B da lontano non si accorge che in quel tratto il filo manca. È la risposta alla domanda dell’unità 1.'],
 ['fig', figProfB(), 'B è massimo al bordo delle armature. È lo stesso grafico di un filo pieno di raggio R.'],
 ['h', 'Una parentela utile'],
 ['p', 'Hai già visto un grafico con questa forma: nel Blocco 8, per il <a href="#m/fisica_ii/b8/teoria/e8a-3">campo elettrico indotto</a> da un B variabile in un cilindro. Non è un caso. Faraday e il termine di Maxwell hanno la stessa struttura, con E e B scambiati. Cambia il segno: se B cresce verso di te, E indotto gira in senso orario. Se E cresce verso di te, B gira in senso antiorario.'],
 ['h', 'Che cosa stai trascurando'],
 ['p', 'Tre cose. Gli effetti di bordo, cioè il fatto che vicino al bordo E si incurva: serve d molto minore di R. La resistenza delle armature. E il campo elettrico indotto da B, che a sua volta cambia nel tempo. Quest’ultimo è piccolo finché le variazioni sono lente rispetto al tempo che la luce impiega ad attraversare le armature. All’orale dirlo fa la differenza.'],
 ['es', 'Un condensatore da laboratorio', 'Armature circolari di raggio 5,0 cm, corrente di carica 2,0 A. Trova B fra le armature a 2,0 cm dall’asse, al bordo e a 10 cm. Quanto vale dE/dt?', ['A 2,0 cm: B = 2 · 10⁻⁷ · 2,0 · 0,020/0,050² = 3,2 · 10⁻⁶ T.', 'Al bordo: B = 2 · 10⁻⁷ · 2,0/0,050 = 8,0 · 10⁻⁶ T.', 'A 10 cm: B = 2 · 10⁻⁷ · 2,0/0,10 = 4,0 · 10⁻⁶ T.', 'Area: π · 0,050² = 7,85 · 10⁻³ m².', 'dE/dt = 2,0/(8,85 · 10⁻¹² · 7,85 · 10⁻³) = 2,88 · 10¹³ V/(m·s).'], 'Al massimo 8 μT, circa sei volte meno del campo terrestre, che è attorno a 50 μT. La bussola quasi non se ne accorge. E con quel dE/dt l’aria cede dopo circa un decimo di microsecondo.'],
 ['err', 'Usare μ₀I/(2πr) anche dentro le armature. Per r piccolo darebbe un campo enorme, mentre sull’asse deve essere zero. Prima confronta r con R, poi scegli la formula.'],
 ['ricorda', ['Dentro: B = μ₀Ir/(2πR²).', 'Fuori: B = μ₀I/(2πr), come il filo.', 'Massimo al bordo, zero sull’asse.', 'Verso: pollice destro lungo la variazione di E.']],
 ['prova', [['A quale r dentro le armature B è metà del massimo?', 'A R/2, perché cresce in proporzione a r.'], ['E dove fuori è metà del massimo?', 'A 2R, perché cala come 1/r.'], ['La corrente di carica si dimezza. B?', 'Si dimezza ovunque.']]]
] },

'e9b-1': { domanda: 'Tutto il corso sta in quattro righe. Quali sono, e che cosa dice ognuna senza formule?', pezzi: [
 ['p', 'Hai già incontrato tutti i pezzi. Qui li metti insieme. Le equazioni di Maxwell non sono formule da applicare a caso: due dicono da dove escono i campi, due dicono attorno a che cosa girano.'],
 ['fig', figQuattro(), '1: Gauss per E. 2: Gauss per B. 3: Faraday. 4: Ampère–Maxwell. Nei due riquadri in basso i versi sono opposti.'],
 ['h', 'Le due sui flussi'],
 ['p', 'Valgono per ogni superficie chiusa: una scatola, una sfera, un sacchetto qualunque.'],
 ['f', '∮E·dA = Q_int/ε₀', [['∮E·dA', 'flusso di E uscente da una superficie chiusa'], ['Q_int', 'carica totale contenuta dentro, con il segno']]],
 ['p', 'Le cariche sono le sorgenti di E. Le linee escono dalle positive ed entrano nelle negative. Contano solo le cariche interne. Vale anche se le cariche si muovono.'],
 ['f', '∮B·dA = 0', [['∮B·dA', 'flusso di B uscente da una superficie chiusa']]],
 ['p', 'Le linee di B non hanno inizio né fine: quante ne entrano, tante ne escono. Se spezzi una calamita ottieni due calamite, non un nord e un sud separati. Nessuno ha mai trovato un polo isolato. Se un giorno succedesse, questa riga andrebbe cambiata.'],
 ['h', 'Le due sulle circuitazioni'],
 ['p', 'Valgono per ogni linea chiusa. I flussi si calcolano su una superficie aperta che ha quella linea come bordo.'],
 ['f', '∮E·dl = −dΦ_B/dt', [['∮E·dl', 'circuitazione di E, in volt'], ['Φ_B', 'flusso di B attraverso la superficie']]],
 ['p', 'Un B che cambia fa girare E. Qui la linea è ferma: la parte di fem dovuta a un conduttore in moto si aggiunge con la forza v × B, come nel <a href="#m/fisica_ii/b8/teoria/e8b-1">Blocco 8</a>.'],
 ['f', '∮B·dl = μ₀I + μ₀ε₀ dΦ_E/dt', [['I', 'corrente di cariche concatenata'], ['Φ_E', 'flusso di E attraverso la superficie']]],
 ['p', 'Correnti e campi elettrici che cambiano fanno girare B.'],
 ['h', 'Il legame fra linea e superficie'],
 ['p', 'Mano destra: le dita lungo il verso della linea, il pollice dà la normale. Senza questo accordo i segni non vogliono dire niente. Gli strumenti di Analisi II sono gli stessi: il <a href="#m/analisi_ii/b7/teoria/v7b-2">teorema della divergenza</a> per le prime due e il <a href="#m/analisi_ii/b7/teoria/v7c-1">teorema di Stokes</a> per le altre. Con quelli si passa dalla forma integrale a quella locale.'],
 ['h', 'E le forze?'],
 ['p', 'Le quattro equazioni dicono quali campi ci sono. Non dicono che cosa fanno. Per quello serve la forza di Lorentz, che va aggiunta:'],
 ['f', 'F = q(E + v × B)', [['q', 'carica che subisce la forza'], ['v', 'sua velocità']]],
 ['h', 'Se niente cambia'],
 ['p', 'Togli le derivate. Restano due equazioni solo per E, con circuitazione nulla, e due solo per B. Elettrostatica e magnetostatica sono due mondi separati. Appena qualcosa cambia nel tempo, si legano.'],
 ['es', 'Quattro domande, quattro righe', 'Dentro una scatola chiusa c’è una carica di 10 nC. Lì vicino un anello immaginario ha area 0,20 m². Un B uniforme perpendicolare all’anello cresce di 0,30 T al secondo. L’anello è attraversato anche da un filo con 2,0 A. Calcola i due flussi dalla scatola e le due circuitazioni sull’anello, con E costante.', ['Flusso di E: 10 · 10⁻⁹/(8,85 · 10⁻¹²) = 1130 V·m.', 'Flusso di B dalla scatola: 0, qualunque cosa ci sia dentro.', 'Circuitazione di E: −0,20 · 0,30 = −0,060 V, con la normale lungo B.', 'Circuitazione di B: 4π · 10⁻⁷ · 2,0 = 2,51 · 10⁻⁶ T·m.'], 'Il meno dice che E gira al contrario delle dita. L’anello può essere fatto di aria: le equazioni parlano dei campi, non dei fili.'],
 ['err', 'Confondere superfici chiuse e aperte. Il flusso di B da una superficie chiusa è sempre zero. Quello attraverso una spira, che è aperta, no: se fosse sempre zero non esisterebbe l’induzione.'],
 ['ricorda', ['Cariche: sorgenti di E. Di B non ce ne sono.', 'B che cambia fa girare E, con il segno meno.', 'Correnti ed E che cambia fanno girare B.', 'La forza di Lorentz va aggiunta a parte.']],
 ['prova', [['Quale equazione usi per il campo di una sfera carica?', 'Gauss per E.'], ['Quale spiega un generatore?', 'Faraday, insieme alla forza v × B sulle cariche del filo.'], ['∮E·dl è diverso da zero. Che cosa sai?', 'Che il flusso di B attraverso quella linea sta cambiando.']]]
] },

'e9b-2': { domanda: 'Dentro un pezzo di plastica o di ferro ci sono miliardi di cariche e correnti che non controlli. Devi contarle tutte?', pezzi: [
 ['p', 'Nelle equazioni dell’unità precedente Q e I sono totali: ci sono anche le cariche di polarizzazione del dielettrico e le correnti di magnetizzazione del ferro. Sono giuste ma scomode, perché quelle quantità dipendono dal campo che stai cercando. D e H servono a nasconderle.'],
 ['p', 'Il Tipler non arriva fin qui. Questa unità segue <a href="https://www.feynmanlectures.caltech.edu/II_10.html" target="_blank" rel="noopener">Feynman, capitolo 10</a> per i dielettrici e il <a href="https://www.feynmanlectures.caltech.edu/II_36.html" target="_blank" rel="noopener">capitolo 36</a> per i materiali magnetici.'],
 ['h', 'Due campi di servizio'],
 ['f', 'D = ε₀E + P ,   H = B/μ₀ − M', [['P', 'polarizzazione: dipolo elettrico per unità di volume, in C/m²'], ['M', 'magnetizzazione: momento magnetico per unità di volume, in A/m'], ['D', 'in C/m²'], ['H', 'in A/m']]],
 ['p', 'Li hai già usati: D nel <a href="#m/fisica_ii/b4/teoria/e4c-3">Blocco 4</a>, H nel <a href="#m/fisica_ii/b7/teoria/e7c-2">Blocco 7</a>. Qui entrano nelle equazioni complete.'],
 ['fig', figMateria(), 'D e H lasciano fuori le sorgenti legate al materiale. Le due equazioni senza sorgenti non hanno bisogno di modifiche.'],
 ['h', 'Le quattro righe nei materiali'],
 ['f', '∮D·dA = Q_lib ,   ∮B·dA = 0', [['Q_lib', 'carica libera interna, quella che porti tu con i fili']]],
 ['f', '∮E·dl = −dΦ_B/dt ,   ∮H·dl = I_lib + dΦ_D/dt', [['I_lib', 'corrente libera concatenata'], ['Φ_D', 'flusso di D attraverso la superficie']]],
 ['p', 'Le due con lo zero e con Faraday sono identiche a prima. Non contengono né cariche né correnti, quindi non c’è niente da dividere. Nelle altre due sono spariti ε₀ e μ₀, finiti dentro D e H.'],
 ['h', 'La corrente di spostamento cresce'],
 ['p', 'Il termine nuovo è diventato dΦ_D/dt. Dentro c’è la parte di prima, ε₀ dΦ_E/dt, più quella di P. Se la polarizzazione cambia, le cariche legate si spostano davvero di pochissimo. Questa parte è un moto di cariche vero, anche se nessuna esce dal suo atomo.'],
 ['p', 'In un condensatore con dielettrico si vede bene. Attraverso l’intera armatura dΦ_D/dt è ancora uguale alla corrente nel filo.'],
 ['h', 'Mancano le relazioni del materiale'],
 ['p', 'Le equazioni da sole non bastano: hai introdotto D e H ma non hai detto come dipendono da E e B. Lo dice il materiale. Per quelli lineari:'],
 ['f', 'D = ε₀ε_rE ,   B = μ₀μ_rH', [['ε_r', 'costante dielettrica relativa, senza unità'], ['μ_r', 'permeabilità relativa, senza unità']]],
 ['p', 'Per il ferro la seconda è solo una descrizione grossolana, perché μ_r cambia con H e c’è l’isteresi. Per un magnete permanente non vale proprio.'],
 ['h', 'Al confine fra due materiali'],
 ['p', 'Applica le quattro righe a una scatolina sottile e a un rettangolino sottile a cavallo del confine. Escono le condizioni che conosci. Senza cariche né correnti libere sul confine:'],
 ['f', 'D₁ₙ = D₂ₙ ,   B₁ₙ = B₂ₙ ,   E₁ₜ = E₂ₜ ,   H₁ₜ = H₂ₜ', [['n', 'componente perpendicolare al confine'], ['t', 'componente parallela al confine']]],
 ['p', 'I termini con le derivate non danno contributo: il rettangolino ha area che va a zero, quindi anche il suo flusso va a zero. Le condizioni valgono dunque anche con campi variabili.'],
 ['es', 'Quanto pesa il dielettrico', 'Un condensatore di area 100 cm² è riempito da un dielettrico con ε_r = 4,0. Il campo cresce di 1,0 · 10¹¹ V/m ogni secondo. Trova la corrente nei fili e dividila nella parte di vuoto e in quella di polarizzazione.', ['dD/dt = 4,0 · 8,85 · 10⁻¹² · 1,0 · 10¹¹ = 3,54 A/m².', 'Corrente nei fili: 3,54 · 0,010 = 0,0354 A.', 'Parte di vuoto: 8,85 · 10⁻¹² · 1,0 · 10¹¹ · 0,010 = 8,85 · 10⁻³ A.', 'Parte di polarizzazione: 0,0354 − 0,00885 = 0,02655 A.'], '35 mA in tutto, di cui 27 dovuti alle cariche legate che si spostano. Con ε_r = 1 resterebbero solo i 9 mA del vuoto.'],
 ['err', 'Mescolare le due scritture. Se usi D, a destra va la carica libera e basta, senza ε₀. Se usi E, va la carica totale divisa per ε₀. La forma ∮D·dA = Q/ε₀ è sbagliata anche nelle unità.'],
 ['ricorda', ['D conta la carica libera, H la corrente libera.', 'Gauss per B e Faraday non cambiano.', 'Servono le relazioni del materiale.', 'Al confine: Dₙ, Bₙ, Eₜ, Hₜ continue senza sorgenti libere.']],
 ['prova', [['Nel vuoto quanto valgono P e M?', 'Zero: D = ε₀E e H = B/μ₀, e tornano le equazioni di prima.'], ['Il dielettrico non ha cariche libere dentro. ∮D·dA su una superficie tutta interna?', 'Zero.'], ['Chi risente di una corrente di magnetizzazione, B o H?', 'La circuitazione di B. Quella di H conta solo le correnti libere.']]]
] },

'e9b-3': { domanda: 'La luce del Sole attraversa 150 milioni di chilometri di vuoto. Chi la porta, se in mezzo non c’è niente?', pezzi: [
 ['p', 'Si porta da sola. Un campo elettrico che cambia crea un campo magnetico, e un campo magnetico che cambia crea un campo elettrico. Insieme possono viaggiare senza cariche e senza correnti. È il regalo del termine di Maxwell.'],
 ['p', 'Il programma di riferimento si ferma alla forma integrale delle equazioni. Le onde qui sono un cenno, ma la domanda da dove esce c è adatta all’orale.'],
 ['h', 'Un fronte che avanza'],
 ['p', 'Immagina una parete piana che si muove lungo x con velocità v. Dietro la parete ci sono E, diretto lungo y, e B, diretto lungo z, tutti e due uniformi. Davanti non c’è ancora niente. Le equazioni lo permettono? E con quale v?'],
 ['fig', figFronte(), 'Il rettangolo sta fermo. Il fronte avanza e il campo ne riempie una parte sempre più grande.'],
 ['h', 'Faraday'],
 ['p', 'Prendi un rettangolo alto h a cavallo del fronte. In un secondo il fronte copre un’area hv in più, quindi il flusso di B cresce di Bhv. La circuitazione di E viene solo dal lato che sta dietro: i due orizzontali sono perpendicolari a E, l’altro verticale è dove il campo è zero. In modulo:'],
 ['f', 'Eh = Bhv   →   E = vB', [['h', 'altezza del rettangolo'], ['v', 'velocità del fronte']]],
 ['h', 'Ampère–Maxwell'],
 ['p', 'Ora un rettangolo uguale ma sdraiato, nel piano di x e z. Non passano correnti. Il flusso di E cresce di Ehv ogni secondo. La circuitazione di B è Bh:'],
 ['f', 'Bh = μ₀ε₀Ehv   →   B = μ₀ε₀vE', [['μ₀ε₀', 'costanti del vuoto, misurate con condensatori e fili']]],
 ['h', 'Mettile insieme'],
 ['p', 'Sostituisci la seconda nella prima: E = v · μ₀ε₀vE. Il campo si semplifica e resta una condizione sulla velocità:'],
 ['f', 'v = c = 1/√(ε₀μ₀)', [['c', 'velocità della luce nel vuoto: 3,00 · 10⁸ m/s']]],
 ['p', 'È questo che colpì Maxwell. Due costanti misurate con esperimenti di elettricità, senza nessuna luce in giro, danno la velocità della luce. La conclusione fu che la luce è un’onda elettromagnetica. Hertz produsse onde di questo tipo in laboratorio nel 1887.'],
 ['h', 'Come è fatta un’onda piana'],
 ['p', 'Dal conto escono altre tre cose. E e B sono perpendicolari fra loro e alla direzione del moto. Il verso in cui l’onda va è quello di E × B. In ogni punto e in ogni istante E = cB. Se E è una sinusoide lo è anche B, con massimi e zeri negli stessi posti: sono in fase.'],
 ['p', 'Anche l’energia è divisa a metà. Le densità ε₀E²/2 e B²/(2μ₀) sono uguali: basta mettere B = E/c.'],
 ['h', 'Senza il termine di Maxwell'],
 ['p', 'Cancella μ₀ε₀ dΦ_E/dt. La seconda condizione diventa B = 0, e allora la prima dà E = 0. Niente onda, niente luce. Il termine che nel condensatore sembrava una pezza qui è indispensabile.'],
 ['es', 'Il campo di un’onda', 'In un punto del vuoto passa un’onda piana. In un certo istante E = 300 V/m. Trova B e le due densità di energia.', ['c = 1/√(8,854 · 10⁻¹² · 1,2566 · 10⁻⁶) = 3,00 · 10⁸ m/s.', 'B = 300/(3,00 · 10⁸) = 1,00 · 10⁻⁶ T.', 'Densità elettrica: 8,85 · 10⁻¹² · 300²/2 = 3,98 · 10⁻⁷ J/m³.', 'Densità magnetica: (1,00 · 10⁻⁶)²/(2 · 4π · 10⁻⁷) = 3,98 · 10⁻⁷ J/m³.'], 'Un microtesla sembra poco accanto a 300 V/m, ma le energie sono uguali. Confrontare E e B come numeri non ha senso: hanno unità diverse.'],
 ['err', 'Pensare che E e B si alternino, uno massimo quando l’altro è zero. In un’onda piana nel vuoto sono in fase. L’alternanza c’è nel circuito LC, che è un’altra cosa.'],
 ['ricorda', ['Ognuno dei due campi, cambiando, crea l’altro.', 'c = 1/√(ε₀μ₀).', 'In un’onda piana E = cB, perpendicolari e in fase.', 'Direzione: E × B.']],
 ['prova', [['E lungo y, B lungo z. Dove va l’onda?', 'Lungo x, verso positivo.'], ['Raddoppi E in un’onda. B? E la velocità?', 'B raddoppia, la velocità resta c.'], ['Servono cariche per mantenere l’onda?', 'No. Servono solo per farla partire.']]]
] },

'e9b-4': { domanda: 'Hai davanti un esercizio d’esame. Le leggi le sai. Da quale parti?', pezzi: [
 ['p', 'È la difficoltà più comune: conosci tutte le formule e non sai quale usare. La scelta non è a intuito. Bastano tre domande, sempre nello stesso ordine: qualcosa cambia nel tempo? C’è una simmetria? Che cosa cerco, E o B?'],
 ['fig', figScelta(), 'La prima domanda è se qualcosa cambia nel tempo. A sinistra, dopo Faraday, controlla se ti serve anche il termine di Maxwell.'],
 ['h', 'Prima domanda: il tempo'],
 ['p', 'Se una spira si muove, se una corrente varia, se B cresce, il flusso di B cambia: serve Faraday. Prima trovi il flusso, poi derivi. Il campo B che metti nel flusso lo calcoli con le leggi della magnetostatica, istante per istante. Si può fare se le variazioni sono lente.'],
 ['h', 'Seconda domanda: la simmetria'],
 ['p', 'Gauss e Ampère sono sempre vere, ma servono a calcolare il campo solo se puoi portarlo fuori dall’integrale. Per Gauss vuol dire simmetria <a href="#m/fisica_ii/b2/teoria/e2a-3">sferica, cilindrica o piana</a>. Per Ampère vuol dire una linea su cui B è costante: <a href="#m/fisica_ii/b7/teoria/e7b-1">fili, solenoidi, toroidi</a>, lastre di corrente.'],
 ['p', 'Se la simmetria manca si sommano i pezzi: Coulomb per E, Biot–Savart per B. Va bene per anelli, archi, segmenti. Un oggetto complicato può essere la somma di due oggetti simmetrici: una sfera con un buco è una sfera piena più una sfera di carica opposta.'],
 ['h', 'Terza domanda: il potenziale conviene?'],
 ['p', 'Se ti chiedono un lavoro, un’energia o una velocità, spesso non serve il campo come vettore. Il potenziale è un numero e si somma senza componenti. Vale solo per E conservativo, quindi quando non c’è induzione.'],
 ['h', 'Quando ricordarsi di Maxwell'],
 ['p', 'La corrente di spostamento serve in due situazioni: fra le armature di un condensatore che si carica e nelle onde. Dentro un filo è trascurabile. Se la corrente è alternata con velocità angolare ω, dentro il conduttore E = ρJ e il rapporto fra i valori massimi è:'],
 ['f', 'I_s/I = ωε₀ρ', [['ω', 'velocità angolare della corrente alternata, in rad/s'], ['ρ', 'resistività del conduttore, in Ω·m'], ['ε₀', '8,85 · 10⁻¹² F/m']]],
 ['p', 'E un circuito intero? Lo tratti come lento se le sue dimensioni sono molto minori di c/f, con f la frequenza. È la distanza che la luce percorre in un periodo. A 50 Hz sono 6000 km: un circuito sul banco è lentissimo. A un gigahertz sono 30 cm, e i conti con Kirchhoff cominciano a non bastare.'],
 ['h', 'Il controllo finale'],
 ['p', 'Prima di consegnare: unità, un caso limite, il segno. Se r va all’infinito il campo deve calare. Se una resistenza va a zero, guarda se il risultato ha senso. Se due formule valgono dentro e fuori, sul bordo devono dare lo stesso numero, a meno che lì ci siano cariche o correnti di superficie.'],
 ['es', 'Quanto è trascurabile', 'Un filo di rame, ρ = 1,7 · 10⁻⁸ Ω·m, porta corrente alternata a 50 Hz. Confronta i massimi della corrente di spostamento e di quella di conduzione. Poi trova c/f.', ['ω = 2π · 50 = 314 rad/s.', 'I_s/I = 314 · 8,85 · 10⁻¹² · 1,7 · 10⁻⁸ = 4,72 · 10⁻¹⁷.', 'c/f = 3,00 · 10⁸/50 = 6,00 · 10⁶ m.'], 'Diciassette ordini di grandezza sotto. Per questo Ampère, per i fili, funzionava benissimo anche prima di Maxwell.'],
 ['err', 'Usare Ampère per il centro di una spira o per un pezzo di filo, perché la formula è corta. La legge è vera, ma B non è costante su nessun cerchio comodo e non lo puoi portare fuori. Lì serve Biot–Savart.'],
 ['ricorda', ['Tre domande: tempo, simmetria, che cosa cerco.', 'Flusso di B che cambia: Faraday.', 'Simmetria: Gauss per E, Ampère per B.', 'Senza simmetria: somma i pezzi.']],
 ['prova', [['Campo B sull’asse di un disco carico che ruota?', 'Biot–Savart, sommando anelli. Non c’è simmetria per Ampère.'], ['Campo E in un solenoide la cui corrente cresce?', 'Faraday, con un cerchio coassiale.'], ['Velocità di una carica dopo una differenza di potenziale nota?', 'Energia: basta il potenziale.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
