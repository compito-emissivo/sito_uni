/* Fisica II · Blocco 10 · Problemi del simulatore (window.FisIIProve). Sono tutti costruiti per il sito, sugli argomenti delle prove di Meccanica 2016–2023: nessun testo viene da una prova vera.
 * esercizio(tipo, seme, famiglia) = { tipo, fam, titolo, testo, domande }. Una domanda è { d, k, a, m, s }:
 * k = 'n' numero nell'unità scritta nella domanda (a = valore, m = come si scrive), 's' scelta tra le voci o (a = indice); s = svolgimento, prima la formula con le lettere e poi i numeri.
 * Dal seme si ricostruisce sempre lo stesso problema: la prova in corso salva solo i semi (cambiare i generatori cambia le prove in corso).
 * leggi(q, testo) → { ok, v, mostra } oppure { errore }. tests/simulatore_fisica_ii_b10_test.js rilegge i testi e rifà i conti per via numerica: una famiglia nuova vuole il suo controllo. */
(function (g) {
'use strict';
var M = Math, PI = M.PI, E0 = 8.854e-12, U0 = 4e-7 * PI, KE = 1 / (4 * PI * E0), QE = 1.602e-19, TOL = 0.02;
function calc() { if (!g.AnCalc && typeof require !== 'undefined') g.AnCalc = require('../../analisi/core/calc.js'); return g.AnCalc; }
function rng(seed) { var a = (Number(seed) >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = M.imul(t ^ (t >>> 15), t | 1); t ^= t + M.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function ri(r, a, b) { return a + M.floor(r() * (b - a + 1)); }
function pick(r, L) { return L[M.floor(r() * L.length)]; }
function mescola(r, L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = M.floor(r() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x; } return L; }
/* ---------- scrittura ---------- */
var ALTI = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/* tre cifre significative, con la virgola; fuori da 0,001–99999 in notazione scientifica */
function f3(x) {
 if (!x) return '0'; var a = M.abs(x), e = M.floor(M.log10(a) + 1e-9), s;
 if (e < -3 || e > 4) { s = (a / M.pow(10, e)).toFixed(2); if (s === '10.00') { s = '1.00'; e++; } s += ' · 10' + String(e).split('').map(function (c) { return ALTI[c]; }).join(''); }
 else s = e >= 2 ? String(M.round(a / M.pow(10, e - 2)) * M.pow(10, e - 2)) : a.toFixed(2 - e);
 return (x < 0 ? '−' : '') + s.replace('.', ',');
}
function dc(x) { return String(M.round(x * 1000) / 1000).replace('.', ',').replace('-', '−'); }
/* N(domanda, valore, unità, svolgimento): lo svolgimento finisce con il risultato */
function N(d, a, u, s) { return { d: d, k: 'n', a: a, u: u, m: f3(a) + (u ? ' ' + u : ''), s: s + ' = ' + f3(a) + (u ? ' ' + u : '') + '.' }; }
function O(r, d, giusta, altre, s) { var o = mescola(r, [giusta].concat(altre)); return { d: d, k: 's', o: o, a: o.indexOf(giusta), m: giusta, s: s }; }

var PROVE = {
/* ================= 1 · elettrostatica, conduttori, dielettrici ================= */
elettro: {
 guscio: function (r) {
  var a = ri(r, 2, 5), b = a + ri(r, 2, 4), c = b + ri(r, 1, 4), Q = ri(r, 2, 15), x = pick(r, [0.5, 0.6, 0.8]) * a, y = c + ri(r, 2, 9), q = Q * 1e-9, m = 0.01;
  return { testo: 'Una sfera isolante di raggio a = ' + a + ' cm ha una carica Q = ' + Q + ' nC distribuita in modo uniforme nel volume. È al centro di un guscio conduttore scarico, di raggio interno b = ' + b + ' cm ed esterno c = ' + c + ' cm. Fra sfera e guscio c\'è il vuoto. Il potenziale è zero all\'infinito.', domande: [
   N('Quanto vale il modulo del campo a distanza r = ' + dc(x) + ' cm dal centro, in kV/m?', KE * q * x / (a * a * a) / m / m / 1000, 'kV/m', 'Gauss su una sfera di raggio r dentro la carica: E = Qr/(4πε₀a³)'),
   N('Quanto vale la densità di carica sulla faccia interna del guscio, in nC/m²?', -Q / (4 * PI * b * b * 1e-4), 'nC/m²', 'Nel metallo E = 0, quindi sulla faccia interna c\'è −Q: σ_b = −Q/(4πb²)'),
   N('Quanto vale il potenziale del guscio, in volt?', KE * q / (c * m), 'V', 'Fuori il campo è quello di una carica Q nel centro: V = Q/(4πε₀c)'),
   N('Quanto vale il potenziale al centro della sfera, in volt?', KE * q / m * (1 / c + 1 / a - 1 / b + 0.5 / a), 'V', 'Si somma l\'integrale di E dal centro all\'infinito, saltando il metallo dove E = 0. V(0) = Q/(4πε₀) · [1/(2a) + 1/a − 1/b + 1/c]'),
   O(r, 'Ora il guscio viene collegato a terra. Il campo a ' + y + ' cm dal centro', 'diventa zero', ['non cambia', 'raddoppia', 'si dimezza'], 'Il guscio a terra ha potenziale zero, come l\'infinito: fuori il campo è nullo. La carica Q della faccia esterna va a terra, quella interna −Q resta.')
  ] };
 },
 cilindro: function (r) {
  var a = ri(r, 1, 4), R = a + ri(r, 1, 4), b = R + ri(r, 1, 4), e = pick(r, [2, 2.5, 3, 4, 5]), V = ri(r, 2, 20) * 50, S = M.log(R / a) / e + M.log(b / R), l = 2 * PI * E0 * V / S;
  return { testo: 'Un condensatore è formato da due cilindri conduttori coassiali, molto lunghi, di raggi a = ' + a + ' mm e b = ' + b + ' mm. Un dielettrico con costante ε_r = ' + dc(e) + ' riempie lo spazio da r = a fino a r = R = ' + R + ' mm; da R a b c\'è il vuoto. Il cilindro interno è a potenziale V = ' + V + ' V rispetto a quello esterno.', domande: [
   N('Quanto vale la carica per unità di lunghezza sul cilindro interno, in nC/m?', l * 1e9, 'nC/m', 'D = λ/(2πr) in tutti e due gli strati. Integrando E: V = λ/(2πε₀) · [ln(R/a)/ε_r + ln(b/R)], quindi λ = 2πε₀V/[ln(R/a)/ε_r + ln(b/R)]'),
   N('Quanto vale il campo elettrico massimo nel dielettrico, in kV/m?', l / (2 * PI * E0 * e * a * 1e-3) / 1000, 'kV/m', 'Il campo cala come 1/r, quindi è massimo in r = a: E = λ/(2πε₀ε_r a)'),
   N('Quanto vale la densità di carica di polarizzazione sulla faccia del dielettrico in r = R, in nC/m²?', l * (1 - 1 / e) / (2 * PI * R * 1e-3) * 1e9, 'nC/m²', 'P = D(1 − 1/ε_r) e lì la normale uscente dal dielettrico va verso l\'esterno: σ_P = (1 − 1/ε_r)λ/(2πR)'),
   N('Quanto vale l\'energia elettrostatica per unità di lunghezza, in μJ/m?', l * V / 2 * 1e6, 'μJ/m', 'U/L = λV/2'),
   O(r, 'Attraversando la superficie r = R, dal dielettrico al vuoto, che cosa resta uguale?', 'La componente radiale di D', ['La componente radiale di E', 'La polarizzazione P', 'La densità di energia'], 'In r = R non ci sono cariche libere: la componente normale di D è continua. E invece salta, da D/(ε₀ε_r) a D/ε₀.')
  ] };
 },
 lastra: function (r) {
  var A = ri(r, 2, 12) * 50, s = ri(r, 1, 4), d = s + ri(r, 1, 5), e = ri(r, 2, 6), V = ri(r, 2, 15) * 20, C0 = E0 * A * 1e-4 / (d * 1e-3), C = E0 * A * 1e-4 / ((d - s + s / e) * 1e-3), Q = C0 * V;
  return { testo: 'Un condensatore piano ha armature di area A = ' + A + ' cm² distanti d = ' + d + ' mm, nel vuoto. Si carica a V₀ = ' + V + ' V e poi si stacca dal generatore. Dopo si inserisce, parallela alle armature, una lastra di dielettrico della stessa area, spessa s = ' + s + ' mm e con ε_r = ' + e + '. Trascura gli effetti di bordo.', domande: [
   N('Quanto vale la carica sulle armature, in nC?', Q * 1e9, 'nC', 'Q = ε₀AV₀/d'),
   N('Quanto vale la capacità con la lastra dentro, in pF?', C * 1e12, 'pF', 'Due strati in serie: C = ε₀A/(d − s + s/ε_r)'),
   N('Quanto vale la nuova differenza di potenziale, in volt?', Q / C, 'V', 'Il condensatore è isolato, la carica non cambia: V = Q/C = V₀(d − s + s/ε_r)/d'),
   N('Quanto lavoro fa chi inserisce la lastra, lentamente, in μJ? Metti il segno.', (Q * Q / 2 / C - Q * Q / 2 / C0) * 1e6, 'μJ', 'Lentamente e senza attriti il lavoro esterno è la variazione di energia: L = Q²/(2C) − Q²/(2C₀)'),
   O(r, 'La lastra, quando è entrata a metà, viene', 'attirata dentro', ['spinta fuori', 'lasciata ferma', 'spinta verso l\'armatura positiva'], 'A carica costante l\'energia Q²/(2C) cala se C cresce: la forza elettrica tira la lastra verso l\'interno, e chi la tiene deve frenarla.')
  ] };
 },
 lineare: function (r) {
  var R = ri(r, 4, 12), z = ri(r, 2, 20), x = R / 2, y = R + ri(r, 2, 8), al = z * 1e-6 / (R * 0.01), Q = PI * z * 1e-6 * M.pow(R * 0.01, 3), VR = KE * Q / (R * 0.01), Vc = VR + al * M.pow(R * 0.01, 3) / (12 * E0), v = M.sqrt(2 * QE * Vc / 1.673e-27);
  return { testo: 'Una sfera isolante di raggio R = ' + R + ' cm ha densità di carica ρ(r) = ρ₀r/R, con ρ₀ = ' + z + ' μC/m³. Il resto dello spazio è vuoto, e il potenziale è zero all\'infinito. Un protone ha massa 1,673 · 10⁻²⁷ kg e carica 1,602 · 10⁻¹⁹ C.', domande: [
   N('Quanto vale la carica totale, in nC?', Q * 1e9, 'nC', 'Q = ∫_{0}^{R} ρ · 4πr² dr = πρ₀R³'),
   N('Quanto vale il campo a distanza R/2 dal centro, in kV/m?', al * M.pow(x * 0.01, 2) / 4 / E0 / 1000, 'kV/m', 'La carica interna è πρ₀r⁴/R. Per Gauss E = ρ₀r²/(4ε₀R), con r = R/2'),
   N('Quanto vale il campo a ' + y + ' cm dal centro, in kV/m?', KE * Q / M.pow(y * 0.01, 2) / 1000, 'kV/m', 'Fuori conta solo la carica totale: E = Q/(4πε₀r²)'),
   N('Quanto vale il potenziale al centro, in volt?', Vc, 'V', 'V(0) = Q/(4πε₀R) + ∫_{0}^{R} ρ₀r²/(4ε₀R) dr = ρ₀R²/(4ε₀) + ρ₀R²/(12ε₀) = ρ₀R²/(3ε₀)'),
   N('Un protone parte da fermo dal centro e può attraversare la sfera senza urti. Con che velocità arriva molto lontano, in km/s?', v / 1000, 'km/s', 'Conservazione dell\'energia: v = √(2eV(0)/m)')
  ] };
 }
},
/* ================= 2 · corrente e campo magnetico ================= */
correnti: {
 coassiale: function (r) {
  var a = ri(r, 1, 3), b = a + ri(r, 2, 5), c = b + ri(r, 1, 3), I = ri(r, 2, 40), y = (a + b) / 2, z = (b + c) / 2, k = U0 * I / 2 / PI * 1e3;
  return { testo: 'Un cavo coassiale molto lungo ha un filo pieno di raggio a = ' + a + ' mm, percorso da una corrente I = ' + I + ' A distribuita in modo uniforme. La corrente torna indietro, sempre uniforme, in un tubo conduttore di raggi b = ' + b + ' mm e c = ' + c + ' mm. Fra i due c\'è il vuoto, e per i metalli μ_r = 1.', domande: [
   N('Quanto vale B a distanza a/2 dall\'asse, in mT?', k * (a / 2) / (a * a) * 1e3, 'mT', 'Ampère su una circonferenza di raggio r = a/2, che contiene I · r²/a²: B = μ₀Ir/(2πa²)'),
   N('Quanto vale B a ' + dc(y) + ' mm dall\'asse, in mT?', k / y * 1e3, 'mT', 'Fra i conduttori la corrente concatenata è I: B = μ₀I/(2πr)'),
   N('Quanto vale B a ' + dc(z) + ' mm dall\'asse, in mT?', k / z * (c * c - z * z) / (c * c - b * b) * 1e3, 'mT', 'Dentro il tubo si toglie la parte di ritorno già concatenata: B = μ₀I/(2πr) · (c² − r²)/(c² − b²)'),
   N('Quanto vale l\'energia magnetica nello spazio vuoto fra i conduttori, per metro di cavo, in μJ/m?', U0 * I * I / 4 / PI * M.log(b / a) * 1e6, 'μJ/m', 'Si integra B²/(2μ₀) su gusci di volume 2πr dr per metro: U/L = μ₀I²/(4π) · ln(b/a)'),
   O(r, 'Fuori dal cavo, per r > c, il campo magnetico', 'è zero', ['cala come 1/r', 'cala come 1/r²', 'è uniforme'], 'La corrente concatenata è I − I = 0 e c\'è simmetria attorno all\'asse: la circuitazione nulla dà B = 0.')
  ] };
 },
 resistivo: function (r) {
  var a = ri(r, 1, 4), R = a + ri(r, 1, 4), b = R + ri(r, 1, 4), L = ri(r, 2, 10) * 10, p = ri(r, 1, 9), q = ri(r, 1, 9); if (q === p) q = p + 1;
  var V = ri(r, 2, 24), Z = (p * M.log(R / a) + q * M.log(b / R)) / (2 * PI * L * 0.01), I = V / Z, J = I / (2 * PI * R * 0.01 * L * 0.01);
  return { testo: 'Fra due cilindri coassiali di ottimo conduttore, di raggi a = ' + a + ' cm e b = ' + b + ' cm e lunghi L = ' + L + ' cm, ci sono due strati di materiale poco conduttore. Da a fino a R = ' + R + ' cm la resistività è ρ₁ = ' + p + ' Ω·m, da R a b è ρ₂ = ' + q + ' Ω·m. In tutti e due la costante dielettrica è ε₀. Fra il cilindro interno e quello esterno c\'è una tensione V = ' + V + ' V, positiva all\'interno. La corrente è radiale e costante; trascura gli effetti di bordo.', domande: [
   N('Quanto vale la resistenza fra i due cilindri, in ohm?', Z, 'Ω', 'Gusci in serie, ognuno con ρ dr/(2πrL): R_{tot} = [ρ₁ ln(R/a) + ρ₂ ln(b/R)]/(2πL)'),
   N('Quanto vale la densità di corrente in r = R, in A/m²?', J, 'A/m²', 'La corrente I = V/R_{tot} attraversa la superficie 2πRL: J = I/(2πRL)'),
   N('Quanto vale la densità di carica sulla superficie r = R, in pC/m²? Metti il segno.', E0 * (q - p) * J * 1e12, 'pC/m²', 'J è continua, E = ρJ no. Per Gauss σ = ε₀(E₂ − E₁) = ε₀(ρ₂ − ρ₁)J'),
   N('Quanta potenza si dissipa nello strato interno, in watt?', p * M.log(R / a) / (2 * PI * L * 0.01) * I * I, 'W', 'P₁ = I² · ρ₁ ln(R/a)/(2πL)'),
   O(r, 'Se raddoppi la tensione, la potenza totale', 'diventa quattro volte più grande', ['raddoppia', 'non cambia', 'diventa otto volte più grande'], 'La resistenza non cambia e P = V²/R_{tot}.')
  ] };
 },
 corona: function (r) {
  var a = ri(r, 2, 6), b = a + ri(r, 2, 6), s = ri(r, 1, 20), w = ri(r, 1, 12) * 50, B = ri(r, 1, 9) / 10, m = 0.01, S = s * 1e-6, mu = PI * S * w * (M.pow(b * m, 4) - M.pow(a * m, 4)) / 4;
  return { testo: 'Una corona circolare isolante, di raggio interno a = ' + a + ' cm ed esterno b = ' + b + ' cm, ha densità di carica superficiale uniforme σ = ' + s + ' μC/m². Ruota attorno al suo asse con velocità angolare costante ω = ' + w + ' rad/s, in verso antiorario vista da sopra.', domande: [
   N('Quanto vale la carica totale, in nC?', S * PI * (b * b - a * a) * 1e-4 * 1e9, 'nC', 'Q = σπ(b² − a²)'),
   N('Quanto vale la corrente totale che gira, in μA?', S * w * (b * b - a * a) * 1e-4 / 2 * 1e6, 'μA', 'Un anello largo dr porta dI = σωr dr. Sommando: I = σω(b² − a²)/2'),
   N('Quanto vale il campo magnetico nel centro, in pT?', U0 * S * w * (b - a) * m / 2 * 1e12, 'pT', 'Ogni anello dà dB = μ₀dI/(2r) = μ₀σω dr/2. Sommando: B = μ₀σω(b − a)/2'),
   N('Quanto vale il momento magnetico, in nA·m²?', mu * 1e9, 'nA·m²', 'dm = πr² dI, quindi m = πσω(b⁴ − a⁴)/4'),
   N('Un campo esterno uniforme di ' + dc(B) + ' T forma un angolo di 30° con l\'asse. Quanto vale il momento della forza sulla corona, in nN·m?', mu * B * 0.5 * 1e9, 'nN·m', '|M| = mB sen 30°'),
   O(r, 'Il campo magnetico nel centro, prodotto dalla corona, punta', 'verso l\'alto', ['verso il basso', 'verso il bordo della corona', 'nel verso della rotazione'], 'La carica è positiva e gira in senso antiorario vista da sopra: con la mano destra il pollice punta verso l\'alto.')
  ] };
 },
 spira: function (r) {
  var d = ri(r, 1, 6), a = ri(r, 4, 15), h = ri(r, 5, 30), I = ri(r, 2, 50), J = ri(r, 1, 15), k = U0 / 2 / PI, F1 = k * I * J * h / d, F2 = k * I * J * h / (d + a), Fl = k * I * h * 0.01 * M.log((d + a) / d);
  return { testo: 'Un filo rettilineo molto lungo porta una corrente I₁ = ' + I + ' A. Nello stesso piano c\'è una spira rettangolare rigida, con due lati lunghi h = ' + h + ' cm paralleli al filo e gli altri due lunghi a = ' + a + ' cm. Il lato più vicino dista d = ' + d + ' cm dal filo, ed è percorso dalla corrente della spira I₂ = ' + J + ' A nello stesso verso di I₁. Le due correnti sono tenute costanti.', domande: [
   N('Quanto vale la forza sul lato più vicino al filo, in μN?', F1 * 1e6, 'μN', 'Lì B = μ₀I₁/(2πd), quindi F = I₂hB = μ₀I₁I₂h/(2πd)'),
   N('Quanto vale la forza totale sulla spira, in modulo, in μN?', (F1 - F2) * 1e6, 'μN', 'I due lati perpendicolari al filo si compensano, gli altri due hanno forze opposte: F = μ₀I₁I₂h/(2π) · [1/d − 1/(d + a)]'),
   O(r, 'La forza totale sulla spira', 'la avvicina al filo', ['la allontana dal filo', 'è parallela al filo', 'è perpendicolare al piano'], 'Il lato vicino ha corrente nello stesso verso del filo: è attratto. Il lato lontano è respinto, ma più debolmente.'),
   N('Quanto vale, in modulo, il flusso del campo del filo attraverso la spira, in nWb?', Fl * 1e9, 'nWb', 'Si sommano strisce di area h dr: Φ = μ₀I₁h/(2π) · ln((d + a)/d)'),
   N('Quanto lavoro serve dall\'esterno per portare la spira molto lontano, senza ruotarla, in nJ?', J * Fl * 1e9, 'nJ', 'A correnti costanti il lavoro della forza magnetica è I₂ΔΦ, negativo perché il flusso concatenato va a zero. Quello esterno è l\'opposto: L = I₂Φ')
  ] };
 },
 traferro: function (r) {
  var n = ri(r, 4, 12) * 50, I = ri(r, 1, 4) / 2, R = ri(r, 8, 20), t = ri(r, 1, 6), k = ri(r, 2, 20) * 100, S = ri(r, 2, 12), l = 2 * PI * R * 0.01 - t * 1e-3, B = U0 * n * I / (l / k + t * 1e-3);
  return { testo: 'Un nucleo di ferro a forma di toro ha raggio medio R = ' + R + ' cm, sezione S = ' + S + ' cm² e permeabilità relativa μ_r = ' + k + ', che consideriamo costante. Un taglio sottile lascia un traferro di vuoto largo t = ' + t + ' mm. Attorno al nucleo ci sono N = ' + n + ' spire percorse da I = ' + dc(I) + ' A. Trascura il flusso disperso: B ha la stessa intensità nel ferro e nel traferro.', domande: [
   N('Quanto vale B, in mT?', B * 1e3, 'mT', 'Ampère per H lungo la linea media: H_{fe}(2πR − t) + H_{t}t = NI, con H_{fe} = B/(μ₀μ_r) e H_{t} = B/μ₀. Quindi B = μ₀NI/[(2πR − t)/μ_r + t]'),
   N('Quanto vale H nel ferro, in A/m?', B / U0 / k, 'A/m', 'H_{fe} = B/(μ₀μ_r)'),
   N('Quanto vale H nel traferro, in kA/m?', B / U0 / 1000, 'kA/m', 'H_{t} = B/μ₀'),
   N('Quanto vale il coefficiente di autoinduzione, in mH?', n * B * S * 1e-4 / I * 1e3, 'mH', 'L = NBS/I = μ₀N²S/[(2πR − t)/μ_r + t]'),
   O(r, 'Al passaggio fra ferro e traferro, che cosa è continuo?', 'La componente normale di B', ['La componente normale di H', 'La magnetizzazione M', 'Il modulo di H'], 'Gauss per B dà la continuità della componente normale di B. H invece nel traferro è μ_r volte più grande che nel ferro.')
  ] };
 }
},
/* ================= 3 · induzione, circuiti, Maxwell ================= */
induzione: {
 barretta: function (r) {
  var l = ri(r, 3, 10) * 10, B = ri(r, 4, 12) / 10, R = ri(r, 1, 10) / 10, m = ri(r, 2, 10) * 10, v = ri(r, 2, 12), k = M.pow(B * l * 0.01, 2) / R, T = m * 1e-3 / k, t = ri(r, 1, 6) / 4 * T, tt = t < 0.1 ? M.max(1, M.round(t * 1e3)) / 1e3 : t < 10 ? M.round(t * 100) / 100 : M.round(t), vt = v * M.exp(-tt / T);
  return { testo: 'Una barretta conduttrice di massa m = ' + m + ' g scivola senza attrito su due binari orizzontali paralleli, distanti l = ' + l + ' cm. I binari sono chiusi a sinistra da una resistenza R = ' + dc(R) + ' Ω; il resto del circuito non ha resistenza né induttanza. Un campo uniforme B = ' + dc(B) + ' T è verticale e punta verso l\'alto. Per t = 0 la barretta si muove verso destra con v₀ = ' + v + ' m/s, e poi nessuno la spinge.', domande: [
   N('Quanto vale la fem indotta per t = 0, in volt?', B * l * 0.01 * v, 'V', 'Il flusso cambia di Blv₀ al secondo: |ε| = Blv₀'),
   O(r, 'Visto da sopra, in che verso gira la corrente?', 'Orario', ['Antiorario', 'Non c\'è corrente', 'Alterna i due versi'], 'Il flusso verso l\'alto aumenta. Per Lenz la corrente crea un campo verso il basso dentro il circuito: vista da sopra è oraria.'),
   N('Quanto vale la forza magnetica sulla barretta per t = 0, in modulo, in newton?', k * v, 'N', 'I = Blv₀/R e F = IlB = B²l²v₀/R, contraria al moto'),
   N('Quanto vale la velocità per t = ' + dc(tt * 1000) + ' ms, in m/s?', vt, 'm/s', 'm dv/dt = −B²l²v/R. Quindi v = v₀e^{−t/τ}, con τ = mR/(B²l²) = ' + f3(T * 1000) + ' ms. v'),
   N('Quanto spazio fa la barretta prima di fermarsi, in metri?', v * T, 'm', 'x = ∫ v dt = v₀τ = mRv₀/(B²l²)'),
   N('Quanta energia si dissipa in tutto nella resistenza, in joule?', m * 1e-3 * v * v / 2, 'J', 'Tutta l\'energia cinetica diventa calore: E = mv₀²/2')
  ] };
 },
 rampa: function (r) {
  var a = ri(r, 4, 20), d = ri(r, 1, 8), b = ri(r, 2, 50) * 10, R = ri(r, 1, 20) / 10, L = ri(r, 1, 10) / 10, Mm = U0 / 2 / PI * a * 0.01 * M.log((a + d) / d), e = Mm * b, T = L * 1e-6 / (R * 1e-3), t = pick(r, [0.5, 1, 2]) * T, tm = +(t * 1e3).toPrecision(2);
  return { testo: 'Un filo rettilineo molto lungo porta una corrente che cresce nel tempo, I(t) = βt con β = ' + b + ' A/s. Nello stesso piano c\'è una spira quadrata ferma di lato a = ' + a + ' cm, con due lati paralleli al filo; il più vicino dista d = ' + d + ' cm. La spira ha resistenza R = ' + dc(R) + ' mΩ e induttanza L = ' + dc(L) + ' μH. Per t = 0 non c\'è corrente nella spira.', domande: [
   N('Quanto vale il coefficiente di mutua induzione, in nH?', Mm * 1e9, 'nH', 'Φ = ∫ μ₀I/(2πr) · a dr da d a d + a, e M = Φ/I = μ₀a/(2π) · ln((d + a)/d)'),
   N('Quanto vale la fem indotta dal filo, in modulo, in μV?', e * 1e6, 'μV', '|ε| = M dI/dt = Mβ'),
   O(r, 'Sul lato più vicino al filo la corrente indotta va', 'in verso opposto a quella del filo', ['nello stesso verso di quella del filo', 'prima in un verso e poi nell\'altro', 'in nessun verso: è zero'], 'Il flusso del filo cresce e la spira si oppone. Il suo campo interno deve essere contrario a quello del filo: sul lato vicino la corrente è opposta, e la spira è respinta.'),
   N('A che valore tende la corrente nella spira, in mA?', e / (R * 1e-3) * 1e3, 'mA', 'A regime l\'induttanza non conta più: I_∞ = Mβ/R'),
   N('Quanto vale la corrente nella spira per t = ' + dc(tm) + ' ms, in mA?', e / (R * 1e-3) * (1 - M.exp(-tm * 1e-3 / T)) * 1e3, 'mA', 'Mβ = Ri + L di/dt, quindi i = (Mβ/R)(1 − e^{−t/τ}) con τ = L/R = ' + f3(T * 1e3) + ' ms. i')
  ] };
 },
 solenoide: function (r) {
  var n = ri(r, 4, 20) * 100, R = ri(r, 2, 6), I = ri(r, 1, 12), T = ri(r, 1, 20) * 5, N2 = ri(r, 1, 10) * 5, c = R + ri(r, 2, 6), Z = ri(r, 1, 20), x = R / 2, S = PI * R * R * 1e-4, B = U0 * n * I, dB = B / (T * 1e-3);
  return { testo: 'Un solenoide molto lungo, con n = ' + n + ' spire al metro e raggio R = ' + R + ' cm, porta una corrente che si spegne come I(t) = I₀e^{−t/τ}, con I₀ = ' + I + ' A e τ = ' + T + ' ms. Attorno, coassiale, c\'è una bobina di N = ' + N2 + ' spire di raggio c = ' + c + ' cm e resistenza ' + Z + ' Ω. Trascura l\'induttanza della bobina.', domande: [
   N('Quanto vale B dentro il solenoide per t = 0, in mT?', B * 1e3, 'mT', 'B = μ₀nI₀'),
   N('Quanto vale la fem nella bobina per t = 0, in mV?', N2 * S * dB * 1e3, 'mV', 'Il campo occupa solo la sezione πR², non πc². |ε| = Nμ₀nπR²I₀/τ'),
   N('Quanto vale il campo elettrico indotto a distanza R/2 dall\'asse per t = 0, in mV/m?', x * 0.01 / 2 * dB * 1e3, 'mV/m', 'Su una circonferenza di raggio r < R: 2πrE = πr²|dB/dt|, quindi E = rμ₀nI₀/(2τ), con r = R/2'),
   N('Quanta carica attraversa in tutto un punto della bobina, in μC?', N2 * S * B / Z * 1e6, 'μC', 'q = ∫ i dt = |ΔΦ|/R_{b} = Nμ₀nI₀πR²/R_{b}'),
   O(r, 'La corrente nella bobina gira', 'nello stesso verso di quella del solenoide', ['nel verso opposto a quella del solenoide', 'prima in un verso e poi nell\'altro', 'in nessun verso, perché fuori dal solenoide B = 0'], 'Il flusso cala, e per Lenz la bobina cerca di mantenerlo: la sua corrente gira come quella del solenoide. Il fatto che B sia zero sul filo della bobina non conta: conta il flusso.')
  ] };
 },
 rl: function (r) {
  var n = ri(r, 4, 20) * 50, S = ri(r, 2, 20), l = ri(r, 2, 8) * 10, V = ri(r, 3, 24), R1 = ri(r, 1, 12), R2 = R1 * ri(r, 2, 8), L = U0 * n * n * S * 1e-4 / (l * 0.01), T = L / R1, t = +(pick(r, [0.5, 1, 1.5]) * T * 1e6).toPrecision(2), I0 = V / R1;
  return { testo: 'Una bobina lunga l = ' + l + ' cm, con N = ' + n + ' spire e sezione S = ' + S + ' cm², si può trattare come un solenoide ideale. Per t = 0 si collega a un generatore di fem V = ' + V + ' V, in serie con una resistenza R₁ = ' + R1 + ' Ω. Quando la corrente è ormai a regime si stacca il generatore e, nello stesso istante, la bobina resta chiusa su una sola resistenza R₂ = ' + R2 + ' Ω.', domande: [
   N('Quanto vale l\'induttanza della bobina, in mH?', L * 1e3, 'mH', 'L = μ₀N²S/l'),
   N('Quanto vale la corrente per t = ' + dc(t) + ' μs, in ampere?', I0 * (1 - M.exp(-t * 1e-6 / T)), 'A', 'I = (V/R₁)(1 − e^{−t/τ}), con τ = L/R₁ = ' + f3(T * 1e6) + ' μs. I'),
   N('Quanto vale l\'energia nella bobina a regime, in mJ?', L * I0 * I0 / 2 * 1e3, 'mJ', 'U = LI²/2, con I = V/R₁'),
   N('Subito dopo aver staccato il generatore, quanto vale la tensione su R₂, in volt?', R2 * I0, 'V', 'La corrente nella bobina non può saltare: per un istante vale ancora V/R₁. Su R₂ c\'è VR₂/R₁'),
   O(r, 'Quanta energia si dissipa in R₂ dopo il distacco?', 'Tutta quella che c\'era nella bobina', ['La metà di quella che c\'era nella bobina', 'Dipende dal valore di R₂', 'Nessuna, perché il generatore non c\'è più'], 'L\'unico elemento che dissipa è R₂. Il suo valore cambia la durata, non l\'energia totale.')
  ] };
 },
 spostamento: function (r) {
  var a = ri(r, 4, 15), d = ri(r, 1, 5), V = ri(r, 2, 30) * 10, R = ri(r, 1, 20), S = PI * a * a * 1e-4, C = E0 * S / (d * 1e-3), T = R * 1e3 * C, t = pick(r, [0.5, 1, 2]) * T, tn = +(t * 1e9).toPrecision(2), I0 = V / (R * 1e3), I = I0 * M.exp(-tn * 1e-9 / T), x = a / 2;
  return { testo: 'Un condensatore ha armature circolari di raggio a = ' + a + ' cm distanti d = ' + d + ' mm, nel vuoto. Da scarico si collega, per t = 0, a un generatore di fem V = ' + V + ' V in serie con una resistenza R = ' + R + ' kΩ. Il campo fra le armature è uniforme e il circuito è lento: puoi usare le leggi dei circuiti.', domande: [
   N('Quanto vale la costante di tempo, in ns?', T * 1e9, 'ns', 'C = ε₀πa²/d e τ = RC'),
   N('Quanto vale la corrente di spostamento totale fra le armature per t = ' + dc(tn) + ' ns, in mA?', I * 1e3, 'mA', 'È uguale alla corrente nel filo: I_s = (V/R)e^{−t/τ}'),
   N('Nello stesso istante, quanto vale B fra le armature a distanza a/2 dall\'asse, in nT?', U0 * I * x * 0.01 / (2 * PI * a * a * 1e-4) * 1e9, 'nT', 'Dentro la circonferenza passa solo la frazione r²/a²: B = μ₀I_s r/(2πa²), con r = a/2'),
   N('Quanto vale il campo elettrico fra le armature quando la corrente si è ridotta a metà, in kV/m?', V / 2 / d, 'kV/m', 'Se la corrente è metà, metà di V sta ancora sulla resistenza e metà sul condensatore: E = V/(2d)'),
   O(r, 'Quando il condensatore è carico, il campo magnetico fra le armature', 'è zero', ['è massimo sul bordo e zero al centro', 'è uniforme', 'ha il valore che aveva all\'inizio'], 'E non cambia più, quindi la corrente di spostamento è zero, e nel filo non passa corrente.')
  ] };
 }
}
};

var TIPI = Object.keys(PROVE), NOMI = { elettro: 'Elettrostatica', correnti: 'Correnti e campo magnetico', induzione: 'Induzione ed equazioni di Maxwell' };
var TITOLI = { guscio: 'Sfera carica e guscio conduttore', cilindro: 'Condensatore cilindrico a due strati', lastra: 'Lastra in un condensatore isolato', lineare: 'Sfera con densità variabile', coassiale: 'Cavo coassiale', resistivo: 'Due materiali fra cilindri', corona: 'Corona carica che ruota', spira: 'Filo e spira rettangolare', traferro: 'Nucleo con traferro', barretta: 'Barretta frenata dal campo', rampa: 'Spira vicino a un filo con corrente crescente', solenoide: 'Solenoide che si spegne', rl: 'Bobina che si carica e si scarica', spostamento: 'Condensatore che si carica' };
function esercizio(tipo, seme, fam) { var r = rng(seme), F = Object.keys(PROVE[tipo]), k = pick(r, F), f = fam || k, e = PROVE[tipo][f](r); e.tipo = tipo; e.fam = f; e.titolo = TITOLI[f]; return e; }
function prova(semi) { return TIPI.map(function (t, i) { return esercizio(t, semi[i]); }); }

/* ================= lettura delle risposte ================= */
var BASSI = {}; Object.keys(ALTI).forEach(function (k) { BASSI[ALTI[k]] = k; });
/* toglie l'unità in fondo e capisce 1,2e-3, 1,2·10^-3, 1,2 x 10⁻³ */
function pulisci(s, u) {
 s = String(s).slice(String(s).lastIndexOf('=') + 1).replace(/[−–]/g, '-').trim(); if (u) { var nu = u.replace(/−/g, '-'); [nu, nu.replace('μ', 'µ'), nu.replace('μ', 'u')].some(function (z) { if (s.length > z.length && s.slice(-z.length) === z) { s = s.slice(0, -z.length).trim(); return true; } return false; }); }
 return s.replace(/10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/, function (_, e) { return '10^' + e.split('').map(function (c) { return BASSI[c]; }).join(''); });
}
function numero(s) {
 var x = s.match(/^([-+]?\d+(?:[.,]\d+)?)\s*(?:e|(?:[·*x×]\s*)10\s*\^\s*\(?)\s*([-+]?\d+)\)?$/i); if (x) return parseFloat(x[1].replace(',', '.') + 'e' + x[2]);
 return s ? calc().numero(s) : null;
}
function leggi(q, s) {
 if (q.k === 's') return typeof s === 'number' ? { v: s, ok: s === q.a, mostra: q.o[s] } : null;
 var t = String(s === undefined || s === null ? '' : s).trim(), x; if (!t) return null;
 x = numero(pulisci(t, q.u)); if (x === null || !isFinite(x)) return { errore: 'Non leggo il numero. Esempi: 12,5 oppure 3,2·10^-4. L\'unità è già nella domanda.' };
 return { v: x, ok: M.abs(x - q.a) <= TOL * M.abs(q.a), mostra: f3(x) + (q.u ? ' ' + q.u : ''), segno: M.abs(x + q.a) <= TOL * M.abs(q.a) };
}
/* un esercizio è completo se ogni risposta è giusta e sul foglio è ricavata con le lettere */
function completo(e, r, gi) { return e.domande.every(function (q, i) { var x = leggi(q, r[i]); return !!(x && x.ok && gi[i]); }); }
function giuste(e, r) { return e.domande.filter(function (q, i) { var x = leggi(q, r[i]); return !!(x && x.ok); }).length; }

g.FisIIProve = { TIPI: TIPI, NOMI: NOMI, TITOLI: TITOLI, PROVE: PROVE, TOL: TOL, rng: rng, f3: f3, esercizio: esercizio, prova: prova, leggi: leggi, completo: completo, giuste: giuste };
if (typeof module !== 'undefined') module.exports = g.FisIIProve;
})(typeof window !== 'undefined' ? window : globalThis);
