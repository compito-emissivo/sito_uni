/* Teoria del Blocco 5 di Materiali strutturali · capitolo 6 del libro (p. 105–117). Testo e disegni scritti per questo sito. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGMAT) return;
var T = g.TEORIA, P = g.PAGMAT, C = T.C, s = T.scritta, L = T.linea, F = T.freccia, f = P.F, m = P.m;
function mez(x, y, t, o) { return s(x, y, t, Object.assign({ a: 'middle' }, o)); }
function erf(x) { var n = 200, h = x / n, S = 0, i; for (i = 0; i <= n; i++) S += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.exp(-i * i * h * h); return S * h / 3 * 2 / Math.sqrt(Math.PI); }
function Dg(t) { return 0.23e-4 * Math.exp(-137850 / 8.314 / t); }
function Da(t) { return 0.011e-4 * Math.exp(-87570 / 8.314 / t); }

function figDue() { return [T.svg(160, 170, 'Un atomo salta nel posto vuoto accanto.', mez(80, 18, 'per vacanze', { b: 1 }) + P.atomi(24, 42, 5, 4, 28, 11, C.p, { salta: function (i, j) { return i === 2 && j === 1; }, col: function (i, j) { return i === 1 && j === 1 ? C.s : 0; } }) + '<circle cx="80" cy="70" r="11" fill="none" stroke="' + C.d + '" stroke-width="2" stroke-dasharray="4 3"/>' + F(54, 70, 78, 70, C.d) + mez(80, 162, 'serve un vuoto vicino', {})), T.svg(160, 170, 'Un atomo piccolo passa da un buco al vicino.', mez(80, 18, 'interstiziale', { b: 1 }) + P.atomi(24, 42, 5, 4, 28, 11, C.p) + T.palla(66, 84, 5, C.s) + F(72, 84, 90, 84, C.d) + '<circle cx="94" cy="84" r="5" fill="none" stroke="' + C.d + '" stroke-width="2"/>' + mez(80, 162, 'buchi liberi ovunque', {}))]; }
function figGiro() { var Q = [[60, 120]], D = [[1, 0], [0, -1], [1, 0], [0, -1], [-1, 0], [0, -1], [1, 0], [1, 0], [0, 1], [1, 0], [0, -1], [0, -1], [1, 0], [0, 1], [1, 0], [1, 0]], i; D.forEach(function (d) { var u = Q[Q.length - 1]; Q.push([u[0] + 22 * d[0], u[1] + 22 * d[1]]); }); var z = Q[Q.length - 1]; return T.svg(334, 160, 'Cammino a zig zag con la distanza netta in linea retta.', P.rotta(Q, C.p, 0, 2) + Q.slice(1, -1).map(function (q) { return T.palla(q[0], q[1], 3, C.p); }).join('') + F(60, 120, z[0] - 4, z[1] + 2, C.s) + T.palla(60, 120, 6, C.ok) + T.palla(z[0], z[1], 6, C.d) + s(22, 146, 'partenza', { c: C.ok }) + s(z[0] + 12, z[1] + 5, 'arrivo', { c: C.d }) + s(150, 146, '16 salti, poca strada', { c: C.s })); }
function figConta() { return T.svg(334, 176, 'Cento atomi a sinistra e sessanta a destra: metà di ciascun gruppo attraversa la linea.', L(150, 24, 150, 150, C.tx, 1) + P.atomi(20, 40, 5, 4, 24, 7, C.p) + P.atomi(176, 40, 3, 4, 24, 7, C.p) + F(122, 128, 178, 128, C.ok) + s(184, 133, '50 vanno a destra', { c: C.ok }) + F(178, 150, 122, 150, C.d) + s(184, 155, '30 a sinistra', { c: C.d }) + mez(68, 20, '100 atomi', { b: 1 }) + mez(200, 20, '60 atomi', { b: 1 }) + s(250, 72, 'netto: 20', {}) + s(250, 90, 'a destra', { c: C.s })); }
function figMembrana() { return T.svg(334, 190, 'La concentrazione scende in linea retta attraverso la lamina.', T.riq(110, 26, 110, 124, { c: C.mu, f: C.mu, op: 0.15 }) + L(30, 44, 110, 44, C.p, 0, 3) + L(110, 44, 220, 122, C.s, 0, 3) + L(220, 122, 310, 122, C.p, 0, 3) + s(34, 36, 'C₁ alta', { c: C.p }) + s(236, 114, 'C₂ bassa', { c: C.p }) + F(126, 136, 204, 136, C.d) + mez(165, 128, 'J', { b: 1, c: C.d }) + F(140, 164, 112, 164, C.tx) + F(190, 164, 218, 164, C.tx) + mez(165, 169, 'Δx', {}) + s(30, 82, 'idrogeno', {}) + s(250, 60, 'aria', {})); }
function figBarriera() { return T.grafico({ w: 334, h: 190, sx: 30, alt: 'Due valli separate da una collina alta Q.', x: [0, 2, 'posizione dell’atomo'], y: [0, 1.6, 'E'], tx: [[0.5, 'qui'], [1.5, 'accanto']], ty: [], curve: [{ f: function (x) { return 0.65 - 0.45 * Math.cos(2 * Math.PI * (x - 1)) * (x > 0.5 && x < 1.5 ? -1 : -1); }, c: C.p }], seg: [[0.5, 0.2, 1, 0.2, C.mu, 1], [1, 0.2, 1, 1.1, C.s]], punti: [[0.5, 0.2, C.d]], testi: [[1.05, 0.5, 'Q', { c: C.s, b: 1 }], [0.6, 1.3, 'la collina da scavalcare', {}]] }); }
function figArr() { var X = function (t) { return 1e4 / t; }; return T.grafico({ w: 334, h: 236, sx: 46, alt: 'Due rette con pendenze diverse, separate da un gradino a 911 gradi.', x: [7, 13, '10 000/T (1/K)'], y: [-13, -9, 'log D'], tx: [[8, '8'], [10, '10'], [12, '12']], ty: [[-12, '−12'], [-10, '−10']], curve: [{ f: function (x) { return Math.log(Dg(1e4 / x)) / Math.LN10; }, c: C.p, da: 7, a: X(1184) }, { f: function (x) { return Math.log(Da(1e4 / x)) / Math.LN10; }, c: C.s, da: X(1184), a: 13 }], seg: [[X(1184), -13, X(1184), -9.4, C.mu, 1]], testi: [[7.15, -11.7, 'CFC', { c: C.p, b: 1 }], [10.3, -9.8, 'CCC', { c: C.s, b: 1 }], [8.6, -12.6, '911 °C', {}], [8.35, -9.45, 'caldo', { a: 'end' }], [12.9, -9.25, 'freddo', { a: 'end' }]] }); }
function figFetta() { return T.svg(334, 150, 'In una fetta entra più materia di quanta ne esce.', T.riq(130, 30, 60, 84, { c: C.s, f: C.s, op: 0.2 }) + F(46, 58, 126, 58, C.p) + F(46, 74, 126, 74, C.p) + F(46, 90, 126, 90, C.p) + F(194, 74, 254, 74, C.d) + s(40, 44, 'entra tanto', { c: C.p }) + s(204, 60, 'esce poco', { c: C.d }) + mez(160, 78, 'C sale', { b: 1 }) + mez(160, 136, 'spessore dx', {})); }
function figProfili() { var c = function (Dt) { return function (x) { return 0.8 - 0.65 * erf(x / 2 / Math.sqrt(Dt)); }; }; return T.grafico({ w: 334, h: 226, sx: 46, alt: 'Tre profili di concentrazione che scendono dalla superficie e avanzano nel tempo.', x: [0, 4, 'profondità (mm)'], y: [0, 1, '% C'], tx: [[1, '1'], [2, '2'], [3, '3']], ty: [[0.15, '0,15'], [0.8, '0,80']], curve: [{ f: c(0.06), c: C.ok }, { f: c(0.24), c: C.p }, { f: c(0.96), c: C.s }], seg: [[0, 0.15, 4, 0.15, C.mu, 1]], testi: [[0.47, 0.27, '1 h', { c: C.ok }], [0.95, 0.27, '4 h', { c: C.p }], [1.8, 0.3, '16 h', { c: C.s }], [1.3, 0.9, 'la superficie resta a 0,80', {}], [2.4, 0.06, 'all’inizio 0,15', {}]] }); }
function figErf() { return T.grafico({ w: 334, h: 206, sx: 42, alt: 'La funzione erf parte da zero e si schiaccia su uno.', x: [0, 2.4, 'z'], y: [0, 1.15, 'erf z'], tx: [[0.5, '0,5'], [1, '1'], [2, '2']], ty: [[0.52, '0,52'], [0.843, '0,84'], [1, '']], curve: [{ f: erf, c: C.p }], seg: [[0, 1, 2.4, 1, C.mu, 1], [0, 0.5205, 0.5, 0.5205, C.s, 1], [0.5, 0, 0.5, 0.5205, C.s, 1], [0, 0.8427, 1, 0.8427, C.s, 1], [1, 0, 1, 0.8427, C.s, 1]], punti: [[0.5, 0.5205, C.s], [1, 0.8427, C.s]], testi: [[1.2, 0.6, 'fino a 0,5 è quasi', {}], [1.2, 0.48, 'una retta', {}]] }); }
function figDente() { return T.svg(334, 176, 'Sezione di un pezzo con uno strato esterno ricco di carbonio.', '<rect x="24" y="24" width="150" height="128" rx="22" fill="' + C.s + '" fill-opacity="0.75"/><rect x="42" y="42" width="114" height="92" rx="12" fill="' + C.p + '" fill-opacity="0.95"/>' + mez(99, 84, 'cuore', { b: 1, c: '#111' }) + mez(99, 104, 'tenace', { c: '#111' }) + L(166, 60, 194, 60, C.s) + s(198, 58, 'strato duro', { b: 1, c: C.s }) + s(198, 76, 'circa 1 mm', { c: C.s }) + s(198, 94, '% C alta', { c: C.s }) + s(198, 128, 'dentro la % C', { c: C.p }) + s(198, 146, 'non cambia', { c: C.p })); }
function figTempi() { return T.grafico({ w: 334, h: 206, sx: 46, alt: 'Il tempo di trattamento crolla quando la temperatura sale.', x: [850, 1050, 'T (°C)'], y: [0, 52, 'ore'], tx: [[900, '900'], [960, '960'], [1020, '1020']], ty: [[12.4, '12'], [24.7, '25']], curve: [{ f: function (t) { return Math.pow(0.0015 / 2 / 0.6148, 2) / Dg(t + 273) / 3600; }, c: C.p }], seg: [[850, 24.7, 900, 24.7, C.s, 1], [900, 0, 900, 24.7, C.s, 1], [850, 12.4, 960, 12.4, C.s, 1], [960, 0, 960, 12.4, C.s, 1]], punti: [[900, 24.74, C.s], [960, 12.35, C.s]], testi: [[925, 36, '+60 gradi: metà tempo', { c: C.s }]] }); }

g.SITO.teoria('materiali', 'b5', {
'm6': { filo: 'Anche in un metallo solido gli atomi si spostano. Prima vedi come saltano, poi quanta materia passa (prima legge), quanto conta la temperatura, come cambia il profilo nel tempo (seconda legge). Alla fine metti tutto insieme per calcolare una cementazione: è l’esercizio d’esame.' },

'm6-1': { domanda: 'Come fa un atomo a viaggiare dentro un solido?', pezzi: [
 ['p', 'Una goccia d’inchiostro nell’acqua si allarga da sola. In un metallo succede la stessa cosa, solo molto più piano: gli atomi vibrano sul posto e ogni tanto uno riesce a <b>saltare</b> accanto. Questo rimescolamento si chiama <b>diffusione</b>.'],
 ['h', 'I due modi di saltare'],
 ['fig', figDue(), 'A sinistra l’atomo giallo entra nella vacanza. A destra un atomo piccolo cambia buco.'],
 ['tab', ['', 'per vacanze', 'interstiziale'], [['chi', 'atomi del reticolo e sostituzionali', 'atomi piccoli: H, C, N, B'], ['che cosa serve', 'una vacanza proprio lì accanto', 'quasi niente: i buchi vicini sono liberi'], ['velocità', 'bassa', 'alta']]],
 ['p', 'Per vacanze bisogna essere fortunati due volte: il posto accanto deve essere vuoto, e l’atomo deve avere abbastanza energia per passare. All’interstiziale basta la seconda. Per questo il carbonio nel ferro è molto più rapido del cromo.'],
 ['idea', 'Quando un atomo va a destra, la vacanza va a sinistra. È come in un parcheggio pieno: le auto si spostano di un posto e sembra che si muova il posto vuoto.'],
 ['p', 'Si muovono anche gli atomi di un metallo puro: si chiama <b>autodiffusione</b>. Non si vede a occhio perché sono tutti uguali, ma si misura mettendo in superficie degli isotopi.'],
 ['h', 'Tanti salti, poca strada'],
 ['p', 'Ogni salto ha una direzione a caso. Se fai cento passi tirando a sorte la direzione, non arrivi a cento passi dal via: quasi tutti si cancellano.'],
 ['fig', figGiro(), 'La linea azzurra è la strada fatta, la freccia gialla quella che conta.'],
 ['f', f('x_{rms} = a·√N'), [['x_rms', 'distanza tipica dal punto di partenza'], ['a', 'lunghezza di un salto, circa il passo del reticolo'], ['N', 'numero di salti']]],
 ['es', 'diecimila salti', 'Ogni salto è lungo 0,3 nm. Quanto si allontana l’atomo in 10 000 salti?', ['√10000 = 100.', '0,3 · 100 = 30 nm.', 'La strada totale invece è 0,3 · 10000 = 3000 nm.'], '30 nm: cento volte meno della strada percorsa.'],
 ['p', 'I salti crescono in proporzione al tempo, quindi la distanza cresce con la <b>radice del tempo</b>. Per arrivare due volte più lontano serve un tempo quattro volte più lungo. Questa regola torna in tutto il blocco.'],
 ['err', 'Moltiplicare il numero di salti per la loro lunghezza e chiamarla distanza. Quella è la strada percorsa.'],
 ['ricorda', ['Diffusione = salti attivati dal calore.', 'Vacanze: lenta. Interstiziale: veloce.', 'Distanza tipica = a·√N, cioè va con √t.']],
 ['prova', [['Perché l’interstiziale è più veloce?', 'Non deve aspettare una vacanza: i buchi vicini sono quasi sempre liberi.'], ['Da dove passa il rame che si mescola con il nichel?', 'Per vacanze: i due atomi hanno quasi la stessa taglia, quindi sono sostituzionali.'], ['Vuoi una distanza tripla: quanto tempo in più?', 'Nove volte, perché la distanza va con la radice del tempo.']]]
] },

'm6-2': { domanda: 'Se ogni atomo salta a caso, perché la materia va da una parte sola?', pezzi: [
 ['p', 'Pensa a due stanze comunicanti: 100 persone a sinistra, 60 a destra. Ognuna, a caso, resta o cambia stanza. Nessuno le spinge, eppure dopo un po’ sono pari.'],
 ['fig', figConta(), 'Metà di ogni gruppo attraversa la linea. Il conto finale è 20 verso destra.'],
 ['idea', 'Non c’è una forza sul singolo atomo. Il flusso nasce solo perché da una parte ce ne sono di più.'],
 ['h', 'La prima legge di Fick'],
 ['f', f('J = −D·§f{dC}{dx}'), [['J', 'flusso: quanta materia passa in 1 m² ogni secondo, kg/(m²·s) o mol/(m²·s)'], ['D', 'coefficiente di diffusione, m²/s: quanto è rapida quella coppia di materiali'], ['dC/dx', 'gradiente: di quanto cambia la concentrazione per ogni metro']]],
 ['p', 'Il <b>segno meno</b> dice che si va in discesa. Se C cala verso destra, dC/dx è negativo e J viene positivo, cioè verso destra.'],
 ['passi', 'Da dove viene', [[f('J_{→} = §f{1}{2}·C_1·§f{l}{τ}'), 'da sinistra: metà degli atomi che stanno a meno di un salto l, in un tempo τ'], [f('J_{←} = §f{1}{2}·C_2·§f{l}{τ}'), 'da destra, stesso ragionamento'], [f('J = §f{l}{2τ}·(C_1 − C_2)'), 'faccio la differenza'], [f('C_1 − C_2 = −l·§f{dC}{dx}'), 'le due zone distano circa un salto'], [f('J = −§f{l²}{2τ}·§f{dC}{dx}'), 'quello davanti è D: salti lunghi e frequenti, D grande']]],
 ['h', 'Il caso facile: la membrana'],
 ['p', 'Una lamina separa l’idrogeno dall’aria. Dopo un po’ la situazione non cambia più: si dice <b>regime stazionario</b>. Tanta materia entra, tanta ne esce, e il flusso è lo stesso in ogni sezione. Allora la pendenza è costante, cioè il profilo è una <b>retta</b>.'],
 ['fig', figMembrana(), 'Profilo in una membrana a regime. A metà spessore la concentrazione è la media delle due.'],
 ['f', f('J = D·§f{C_1 − C_2}{Δx}'), [['Δx', 'spessore della lamina in metri']]],
 ['es', 'idrogeno attraverso Pd-Cu', 'Lamina di 3 mm, D = 4,0·10⁻⁸ m²/s, C₁ = 2,4 e C₂ = 0,6 kg/m³. Area 500 cm². Quanto idrogeno passa?', ['Pendenza: (2,4 − 0,6)/0,003 = 600 (in kg/m³ per metro).', 'Flusso: 4,0·10⁻⁸ · 600 = 2,4·10⁻⁵ kg/(m²·s).', 'Area: 500 cm² sono 0,05 m², quindi 2,4·10⁻⁵ · 0,05 = 1,2·10⁻⁶ kg/s.'], 'Circa 1,2 milligrammi al secondo.'],
 ['err', 'Lasciare lo spessore in millimetri. Con D in m²/s e C in kg/m³ tutto va in metri. E il flusso è per metro quadro: per il totale moltiplica per l’area.'],
 ['ricorda', ['J = −D · dC/dx, si va verso il meno concentrato.', 'Regime stazionario: profilo rettilineo.', 'Totale al secondo = J per area.']],
 ['prova', [['Se la lamina è spessa il doppio, il flusso?', 'Si dimezza: la stessa differenza è distribuita sul doppio dello spessore.'], ['Quando il flusso è zero?', 'Quando la concentrazione è uniforme: gli atomi saltano ancora, ma tanti di qua quanti di là.'], ['Che unità ha D?', 'm²/s (a volte cm²/s: per passare a m²/s dividi per diecimila).']]]
] },

'm6-3': { domanda: 'Perché bastano poche decine di gradi per raddoppiare la velocità?', pezzi: [
 ['p', 'Per cambiare posto un atomo deve infilarsi fra i vicini e allargarli. È una collina da scavalcare. L’energia media a temperatura ambiente è circa 0,026 eV, la collina è alta circa 1 eV: ci riescono solo pochissimi, in un colpo fortunato.'],
 ['fig', figBarriera(), 'Fra un posto e l’altro c’è una barriera alta Q, l’energia di attivazione.'],
 ['f', f('D = D_0·exp(−§f{Q}{R·T})'), [['D₀', 'costante della coppia di materiali, m²/s'], ['Q', 'energia di attivazione, J/mol'], ['R', '8,314 J/(mol·K)'], ['T', 'temperatura assoluta in kelvin']]],
 ['p', 'È la stessa forma delle vacanze, e non è un caso. Nella diffusione per vacanze Q contiene due pezzi: quanto costa creare la vacanza e quanto costa il salto.'],
 ['p', 'Metalli che fondono a temperatura alta hanno legami forti, quindi anche Q alta. Alla stessa temperatura diffondono meno.'],
 ['h', 'La retta di Arrhenius'],
 ['p', 'Prendi il logaritmo e l’esponenziale diventa una retta:'],
 ['f', f('ln D = ln D_0 − §f{Q}{R}·§f{1}{T}'), [['pendenza', '−Q/R: più ripida, più sensibile alla temperatura'], ['intercetta', 'ln D₀']]],
 ['fig', figArr(), 'Carbonio nel ferro. A destra il freddo, a sinistra il caldo: attento, l’asse va al contrario.'],
 ['tab', ['diffusione', 'D₀ (m²/s)', 'Q (J/mol)'], [['C nel ferro CCC (sotto 911 °C)', '0,011·10⁻⁴', '87 570'], ['C nel ferro CFC (sopra 911 °C)', '0,23·10⁻⁴', '137 850']]],
 ['p', 'A 911 °C il ferro cambia struttura e la retta si spezza. Nel CFC, più compatto, D scende da circa 1,5·10⁻¹⁰ a 1,9·10⁻¹¹ m²/s: quasi dieci volte meno, alla stessa temperatura.'],
 ['h', 'Trovare Q da due misure'],
 ['passi', 'Due equazioni, due incognite', [[f('ln D_1 = ln D_0 − §f{Q}{R·T_1}'), 'prima misura'], [f('ln D_2 = ln D_0 − §f{Q}{R·T_2}'), 'seconda misura'], [f('ln§f{D_2}{D_1} = §f{Q}{R}·(§f{1}{T_1} − §f{1}{T_2})'), 'sottraggo: D₀ sparisce'], [f('Q = §f{R·ln(D_2/D_1)}{1/T_1 − 1/T_2}'), 'poi D₀ si trova da una delle due']]],
 ['es', 'D a metà strada', 'Lega Pd-Cu, idrogeno: D = 2,8·10⁻⁸ m²/s a 350 °C e 5,6·10⁻⁸ a 400 °C. Quanto vale Q?', ['In kelvin: 623 e 673.', 'ln(5,6/2,8) = 0,693.', '1/623 − 1/673 = 1,1925·10⁻⁴.', 'Q = 8,314 · 0,693/(1,1925·10⁻⁴) = 48 315 J/mol.'], 'Circa 48,3 kJ/mol. A 375 °C D non è la media (4,2) ma 4,0·10⁻⁸ m²/s.'],
 ['err', 'Usare i gradi Celsius. Dentro l’esponenziale l’errore è enorme: a 950 °C il carbonio nell’austenite risulterebbe 50 volte più lento.'],
 ['ricorda', ['D = D₀ · exp(−Q/RT), T in kelvin.', 'ln D contro 1/T è una retta di pendenza −Q/R.', 'A 911 °C, nel CFC, il carbonio è circa 8 volte più lento.', 'R = 8,314 se Q è in joule.']],
 ['prova', [['Due sostanze, una con Q doppia. Quale guadagna di più scaldando?', 'Quella con Q più alta: la sua retta è più ripida.'], ['Perché nel CCC il carbonio è più rapido?', 'La struttura è meno compatta: i passaggi fra un buco e l’altro sono più facili.'], ['Che cosa significa D₀?', 'Il valore a cui tende D per temperatura infinita. È un numero di calcolo: il metallo fonderebbe molto prima.']]]
] },

'm6-4': { domanda: 'Quanto carbonio c’è a un millimetro dalla superficie dopo dieci ore?', pezzi: [
 ['p', 'La membrana a regime è il caso tranquillo. Di solito però la concentrazione cambia, sia da punto a punto sia nel tempo. È come il freddo che entra in un arrosto congelato, al contrario: prima la crosta, poi il cuore.'],
 ['h', 'La seconda legge'],
 ['fig', figFetta(), 'Se nella fetta entra più di quanto esce, la concentrazione lì sale.'],
 ['passi', 'Dal bilancio alla legge', [[f('dC·dx = (J_1 − J_2)·dt'), 'quello che si accumula = quello che entra meno quello che esce'], [f('§f{∂C}{∂t} = −§f{∂J}{∂x}'), 'divido per dt e dx'], [f('§f{∂C}{∂t} = D·§f{∂²C}{∂x²}'), 'metto dentro la prima legge, con D costante']]],
 ['idea', 'La derivata seconda misura la curvatura. Dove il profilo è una conca, C sale; dove è una gobba, C scende. La diffusione spiana tutto. Se il profilo è dritto, non cambia più niente: è il regime della membrana.'],
 ['h', 'La soluzione che serve all’esame'],
 ['p', 'Un pezzo molto spesso parte tutto a C₀. Dal tempo zero la superficie viene tenuta a C_s.'],
 ['f', f('C(x,t) = C_s − (C_s − C_0)·erf(z)   z = §f{x}{2·√{D·t}}'), [['C_s', 'concentrazione tenuta in superficie'], ['C₀', 'concentrazione di partenza'], ['x', 'profondità'], ['z', 'numero senza unità: profondità confrontata con la strada fatta dagli atomi']]],
 ['fig', figProfili(), 'Lo stesso acciaio dopo 1, 4 e 16 ore. Ogni volta il tempo quadruplica, la profondità raddoppia.'],
 ['p', 'La <b>erf</b> è una funzione tabulata, come il seno. Vale 0 in superficie e tende a 1 lontano.'],
 ['fig', figErf(), 'Due valori da ricordare per i controlli a mente: erf(0,5) è circa 0,52 ed erf(1) circa 0,84.'],
 ['tab', ['z', 'erf z', 'z', 'erf z'], [['0,30', '0,3286', '0,70', '0,6778'], ['0,40', '0,4284', '0,80', '0,7421'], ['0,50', '0,5205', '0,90', '0,7969'], ['0,55', '0,5633', '1,00', '0,8427'], ['0,60', '0,6039', '1,20', '0,9103'], ['0,65', '0,6420', '1,40', '0,9523']]],
 ['es', 'azoto nel ferro', 'Superficie allo 0,10%, C₀ = 0, D = 2,5·10⁻¹¹ m²/s. Quanto azoto a 1 mm dopo 10 h?', ['t = 10 · 3600 = 36000 s.', '√(2,5·10⁻¹¹ · 36000) = 9,487·10⁻⁴ m.', 'z = 0,001/(2 · 9,487·10⁻⁴) = 0,527.', 'Fra 0,50 e 0,55: erf = 0,5205 + (0,027/0,05) · 0,0428 = 0,5436.', 'C = 0,10 − 0,10 · 0,5436 = 0,0456.'], '0,046% di azoto. Il controllo: è meno di 0,10 e più di zero.'],
 ['h', 'Quando un pezzo è abbastanza spesso'],
 ['p', 'La formula immagina un pezzo senza fondo. Va bene finché gli atomi non arrivano dall’altra parte: lo spessore deve essere molto maggiore di ' + m('√{D·t}') + '. Nell’esempio la lunghezza è circa 1 mm, quindi un pezzo di 20 mm è al sicuro.'],
 ['err', 'Scordare il 2 davanti alla radice, oppure scrivere C = C_s · erf z. In superficie la concentrazione deve venire C_s: se metti x = 0 e non torna, la formula è sbagliata.'],
 ['ricorda', ['Seconda legge: la concentrazione cambia dove il profilo è curvo.', 'C = C_s − (C_s − C₀) · erf(x/(2√(Dt))).', 'x = 0 dà C_s, x grande dà C₀.', 'Stesso z, stessa concentrazione.']],
 ['prova', [['A che profondità C è a metà fra C_s e C₀?', 'Dove erf z = 0,5, cioè z circa 0,48: quindi x è circa √(Dt).'], ['Dopo 4 volte il tempo, dove trovo la stessa concentrazione?', 'A profondità doppia: z deve restare uguale.'], ['E se il pezzo perde carbonio in superficie?', 'La formula è la stessa, con C_s più piccolo di C₀: è la decarburazione.']]]
] },

'm6-5': { domanda: 'Quante ore deve restare nel forno un ingranaggio?', pezzi: [
 ['p', 'Il dente di un ingranaggio ha due bisogni opposti: fuori duro per non consumarsi, dentro tenace per non spezzarsi. Con poco carbonio è tenace, con tanto è duro. La soluzione è metterne tanto solo fuori: è la <b>cementazione</b>.'],
 ['fig', figDente(), 'Solo lo strato esterno si arricchisce. Poi la tempra lo rende durissimo.'],
 ['p', 'Il pezzo sta per ore in un ambiente ricco di carbonio, a circa 900 °C o più, quando il ferro è <b>austenite</b>. Nella ferrite il carbonio corre di più, ma non c’è posto: al massimo lo 0,02% contro circa il 2% dell’austenite.'],
 ['h', 'La ricetta in quattro passi'],
 ['passi', 'Trovare il tempo', [[f('D = D_0·exp(−§f{Q}{R·T})'), 'il coefficiente alla temperatura del forno, in kelvin'], [f('erf(z) = §f{C_s − C}{C_s − C_0}'), 'la soluzione di prima, girata'], [f('z §t{ dalla tabella}'), 'cerco i due valori che stringono erf e interpolo'], [f('t = §f{1}{D}·(§f{x}{2z})²'), 'ricavo il tempo da z = x/(2√(Dt))']]],
 ['es', 'il classico', 'T = 900 °C, C₀ = 0,15%, C_s = 0,80%. Vuoi 0,40% a 1,5 mm. Quanto tempo?', ['D = 0,23·10⁻⁴ · exp(−137850/(8,314 · 1173)) = 1,67·10⁻¹¹ m²/s.', '(0,80 − 0,40)/(0,80 − 0,15) = 0,6154.', 'Fra 0,60 e 0,65: z = 0,60 + 0,05 · (0,6154 − 0,6039)/(0,6420 − 0,6039) = 0,6151.', 'x/2z = 0,0015/(2 · 0,6151) = 1,2193·10⁻³ m.', 't = (1,2193·10⁻³)²/(1,67·10⁻¹¹) = 89 000 s circa.'], 'Circa 25 ore.'],
 ['h', 'E se voglio metà tempo?'],
 ['p', 'Le concentrazioni e la profondità restano uguali, quindi z è lo stesso e il prodotto <b>D · t non cambia</b>. Metà tempo significa D doppio.'],
 ['f', f('§f{1}{T_2} = §f{1}{T_1} − §f{R}{Q}·ln§f{t_1}{t_2}'), [['T₁, t₁', 'temperatura e tempo di partenza'], ['T₂, t₂', 'quelli nuovi']]],
 ['es', 'da 900 °C a…', 'Q = 137850 J/mol, tempo dimezzato.', ['8,314 · 0,6931/137850 = 4,180·10⁻⁵.', '1/1173 − 4,180·10⁻⁵ = 8,107·10⁻⁴.', '1/(8,107·10⁻⁴) = 1233,5 K, meno 273.'], 'Circa 960 °C: 60 gradi in più, metà del tempo.'],
 ['fig', figTempi(), 'Stesso strato, temperature diverse. Salendo si guadagna sempre meno.'],
 ['p', 'Allora perché non farla a 1100 °C? Perché a caldo i grani crescono, e l’acciaio perde resistenza e tenacità. Ogni ora risparmiata si paga.'],
 ['h', 'Le tre scorciatoie d’esame'],
 ['ul', ['Stessa concentrazione, profondità diversa: ' + m('t_2 = t_1·(x_2/x_1)²') + '.', 'Stesso istante, profondità diversa: z cresce come x, poi rileggi erf.', 'Stesso risultato, temperatura diversa: D · t resta uguale.']],
 ['slide', 'Nell’esempio di p. 116 il libro usa D = 2·10⁻¹¹ m²/s a 900 °C, un arrotondamento per eccesso. Con i dati di p. 111 viene 1,67·10⁻¹¹, e il tempo passa da 11 a circa 13 ore. All’esame calcola D con la formula.'],
 ['err', 'Mescolare le unità. Se D₀ è 0,23 cm²/s, la profondità va in centimetri. Se è 0,23·10⁻⁴ m²/s, in metri. Il risultato è in secondi: per le ore dividi per 3600.'],
 ['ricorda', ['D, poi erf z, poi z, poi t.', 'Nel rapporto le percentuali restano percentuali.', 'Stesso risultato: D · t costante.', 'Profondità doppia: tempo quadruplo.']],
 ['prova', [['Vuoi più carbonio alla stessa profondità: il tempo sale o scende?', 'Sale. C più vicino a C_s dà un erf z più piccolo, quindi z più piccolo e t più grande.'], ['Perché il cuore del pezzo resta tenace?', 'In quelle ore il carbonio avanza di circa un millimetro: al centro non arriva.'], ['Come controlli il risultato a mente?', 'Calcola √(Dt): deve venire dello stesso ordine della profondità cercata.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
