/* Laboratorio "Numeri di ossidazione" (Chimica, Blocco 3).
 *  coppie  struttura di Lewis: si decide a chi vanno gli elettroni di legame.
 *          Tutti al più elettronegativo = numero di ossidazione, uno per atomo = carica formale.
 *  somma   scala a gradini: i n.o. di tutti gli atomi, sommati, devono arrivare alla carica della specie.
 *  scala   le specie di un elemento in ordine di n.o.: salire = ossidarsi (elettroni ceduti), scendere = ridursi.
 * B3LAB.nox = {mount(el, esito(ok, sotto), dati), _core}: parte senza DOM provata in tests/lab_nox_b3_test.js. */
(function (g) {
'use strict';
var L = g.Lab || {}, K = g.ChimicaB3;
if (!K && typeof require !== 'undefined') { require('./core.js'); K = g.ChimicaB3; }
var MENO = '−';
/* elettroni di valenza ed elettronegatività di Pauling (CRC Handbook, le stesse del Blocco 2; sulle slide sono arrotondate: O 3,5 e F 4) */
var EL = { H: [1, 2.20], Be: [2, 1.57], B: [3, 2.04], C: [4, 2.55], N: [5, 3.04], O: [6, 3.44], F: [7, 3.98], S: [6, 2.58], Cl: [7, 3.16], I: [7, 2.66] };
var NOMI = { H: 'idrogeno', Be: 'berillio', B: 'boro', C: 'carbonio', N: 'azoto', O: 'ossigeno', F: 'fluoro', S: 'zolfo', Cl: 'cloro', I: 'iodio', Mn: 'manganese', Cr: 'cromo', Fe: 'ferro', Cu: 'rame', P: 'fosforo', Na: 'sodio', K: 'potassio', Mg: 'magnesio', Ca: 'calcio', Sn: 'stagno', Li: 'litio' };
function ilDi(e) { return (/^[aeiou]/.test(NOMI[e]) ? 'dell’' : NOMI[e] === 'zolfo' ? 'dello ' : 'del ') + NOMI[e]; }
function il(e) { return (/^[aeiou]/.test(NOMI[e]) ? 'l’' : NOMI[e] === 'zolfo' ? 'lo ' : 'il ') + NOMI[e]; }

/* ---------------- strutture di Lewis ----------------
 * a = atomi [elemento, x, y, doppietti liberi], b = legami [i, j, coppie]; chi = atomi su cui fare domande [indice, come si chiama].
 * Con più strutture possibili si usa quella con le cariche formali più piccole, come nel Blocco 2. Le coordinate servono solo al disegno. */
function H(x, y) { return ['H', x, y, 0]; }
var STR = [
 { f: 'HF', nome: 'acido fluoridrico', gr: 0, a: [H(-0.6, 0), ['F', 0.6, 0, 3]], b: [[0, 1, 1]], chi: [[1, 'del fluoro'], [0, 'dell’idrogeno']] },
 { f: 'H2O', nome: 'acqua', gr: 0, a: [['O', 0, -0.25, 2], H(-0.95, 0.5), H(0.95, 0.5)], b: [[0, 1, 1], [0, 2, 1]], chi: [[0, 'dell’ossigeno']] },
 { f: 'NH3', nome: 'ammoniaca', gr: 0, a: [['N', 0, 0, 1], H(-1, 0), H(1, 0), H(0, 1)], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], chi: [[0, 'dell’azoto']] },
 { f: 'CH4', nome: 'metano', gr: 0, a: [['C', 0, 0, 0], H(0, -1), H(1, 0), H(0, 1), H(-1, 0)], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], chi: [[0, 'del carbonio']] },
 { f: 'BF3', nome: 'trifluoruro di boro', gr: 0, a: [['B', 0, 0.1, 0], ['F', 0, -0.95, 3], ['F', -0.91, 0.62, 3], ['F', 0.91, 0.62, 3]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], chi: [[0, 'del boro']] },
 { f: 'BeH2', nome: 'idruro di berillio', gr: 0, a: [['Be', 0, 0, 0], H(-1, 0), H(1, 0)], b: [[0, 1, 1], [0, 2, 1]], chi: [[1, 'dell’idrogeno'], [0, 'del berillio']], nota: 'Qui l’idrogeno è il più elettronegativo: le coppie vanno a lui e vale −1, come in tutti gli idruri dei metalli.' },
 { f: 'N2H4', nome: 'idrazina', gr: 0, a: [['N', -0.55, 0, 1], ['N', 0.55, 0, 1], H(-1.55, 0), H(-0.55, 1), H(1.55, 0), H(0.55, 1)], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]], chi: [[0, 'di un azoto']], nota: 'Tra i due azoti non vince nessuno: la coppia si divide, un elettrone per uno.' },
 { f: 'CO', nome: 'monossido di carbonio', gr: 1, a: [['C', -0.7, 0, 1], ['O', 0.7, 0, 1]], b: [[0, 1, 3]], chi: [[0, 'del carbonio'], [1, 'dell’ossigeno']], nota: 'Il caso in cui le due cariche si contraddicono: la carica formale di C è −1, il suo numero di ossidazione +2.' },
 { f: 'CO2', nome: 'diossido di carbonio', gr: 1, a: [['C', 0, 0, 0], ['O', -1.1, 0, 2], ['O', 1.1, 0, 2]], b: [[0, 1, 2], [0, 2, 2]], chi: [[0, 'del carbonio']] },
 { f: 'H2O2', nome: 'acqua ossigenata', gr: 1, a: [['O', -0.52, 0, 2], ['O', 0.52, 0, 2], H(-1.5, 0), H(1.5, 0)], b: [[0, 1, 1], [0, 2, 1], [1, 3, 1]], chi: [[0, 'di un ossigeno']], nota: 'La coppia O–O si divide a metà: ogni ossigeno guadagna un solo elettrone, quello dell’idrogeno, e vale −1 (perossidi).' },
 { f: 'OF2', nome: 'difluoruro di ossigeno', gr: 1, a: [['O', 0, -0.2, 2], ['F', -0.85, 0.42, 3], ['F', 0.85, 0.42, 3]], b: [[0, 1, 1], [0, 2, 1]], chi: [[0, 'dell’ossigeno']], nota: 'Solo il fluoro batte l’ossigeno: qui O perde due elettroni e vale +2.' },
 { f: 'SO2', nome: 'diossido di zolfo', gr: 1, a: [['S', 0, -0.2, 1], ['O', -0.9, 0.45, 2], ['O', 0.9, 0.45, 2]], b: [[0, 1, 2], [0, 2, 2]], chi: [[0, 'dello zolfo']] },
 { f: 'HClO', nome: 'acido ipocloroso', gr: 1, a: [H(-1.05, 0), ['O', 0, 0, 2], ['Cl', 1.1, 0, 3]], b: [[0, 1, 1], [1, 2, 1]], chi: [[2, 'del cloro'], [1, 'dell’ossigeno']] },
 { f: 'H3O^+', nome: 'ione idronio', gr: 2, a: [['O', 0, 0, 1], H(-1, 0), H(1, 0), H(0, 1)], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], chi: [[0, 'dell’ossigeno']] },
 { f: 'NH4^+', nome: 'ione ammonio', gr: 2, a: [['N', 0, 0, 0], H(0, -1), H(1, 0), H(0, 1), H(-1, 0)], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], chi: [[0, 'dell’azoto']], nota: 'Carica formale +1, numero di ossidazione −3: la carica dello ione non sta davvero tutta su N.' },
 { f: 'CN^-', nome: 'ione cianuro', gr: 2, a: [['C', -0.7, 0, 1], ['N', 0.7, 0, 1]], b: [[0, 1, 3]], chi: [[0, 'del carbonio'], [1, 'dell’azoto']] },
 { f: 'NO3^-', nome: 'ione nitrato', gr: 2, a: [['N', 0, 0.1, 0], ['O', 0, -1, 2], ['O', -0.95, 0.65, 3], ['O', 0.95, 0.65, 3]], b: [[0, 1, 2], [0, 2, 1], [0, 3, 1]], chi: [[0, 'dell’azoto']], nota: 'Una delle tre strutture di risonanza. Il n.o. di N è +5 in tutte e tre.' },
 { f: 'SO4^2-', nome: 'ione solfato', gr: 2, a: [['S', 0, 0, 0], ['O', 0, -1.1, 2], ['O', 1.1, 0, 3], ['O', 0, 1.1, 2], ['O', -1.1, 0, 3]], b: [[0, 1, 2], [0, 2, 1], [0, 3, 2], [0, 4, 1]], chi: [[0, 'dello zolfo']], nota: 'Con quattro legami semplici cambierebbero le cariche formali, ma non il numero di ossidazione: +6 comunque.' },
 { f: 'ClO4^-', nome: 'ione perclorato', gr: 2, a: [['Cl', 0, 0, 0], ['O', 0, -1.1, 2], ['O', 1.1, 0, 2], ['O', 0, 1.1, 3], ['O', -1.1, 0, 2]], b: [[0, 1, 2], [0, 2, 2], [0, 3, 1], [0, 4, 2]], chi: [[0, 'del cloro']] },
 { f: 'S2O3^2-', nome: 'ione tiosolfato', gr: 2, a: [['S', 0, 0, 0], ['S', 0, -1.15, 3], ['O', 1.1, 0, 2], ['O', 0, 1.1, 3], ['O', -1.1, 0, 2]], b: [[0, 1, 1], [0, 2, 2], [0, 3, 1], [0, 4, 2]], chi: [[0, 'dello zolfo al centro'], [1, 'dello zolfo in alto']], nota: 'I due zolfi non sono uguali: +5 al centro e −1 fuori. La media è +2, quella che si trova con la somma.' },
 { f: 'I3^-', nome: 'ione triioduro', gr: 2, a: [['I', -1.15, 0, 3], ['I', 0, 0, 3], ['I', 1.15, 0, 3]], b: [[0, 1, 1], [1, 2, 1]], chi: [[1, 'dello iodio centrale'], [0, 'di uno iodio esterno']], nota: 'Atomi uguali: le coppie si dividono sempre, quindi n.o. e carica formale coincidono. La media è −1/3.' },
 { f: 'C2H6', nome: 'etano', gr: 3, a: [['C', -0.55, 0, 0], ['C', 0.55, 0, 0], H(-0.55, -1), H(-1.55, 0), H(-0.55, 1), H(0.55, -1), H(1.55, 0), H(0.55, 1)], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]], chi: [[0, 'di un carbonio']] },
 { f: 'C3H8', nome: 'propano', gr: 3, a: [['C', -1.1, 0, 0], ['C', 0, 0, 0], ['C', 1.1, 0, 0], H(-1.1, -1), H(-2.1, 0), H(-1.1, 1), H(0, -1), H(0, 1), H(1.1, -1), H(2.1, 0), H(1.1, 1)], b: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1], [2, 8, 1], [2, 9, 1], [2, 10, 1]], chi: [[1, 'del carbonio centrale'], [0, 'di un carbonio all’estremità']], nota: 'Le coppie C–C si dividono a metà: conta solo quanti H ha ogni carbonio. Media (−3 −2 −3)/3 = −8/3.' },
 { f: 'C5H12', id: 'npentano', nome: 'n-pentano', gr: 3, a: (function () { var A = [], i; for (i = -2; i < 3; i++) A.push(['C', i * 1.08, 0, 0]); for (i = -2; i < 3; i++) A.push(H(i * 1.08, -1), H(i * 1.08, 1)); A.push(H(-3.16, 0), H(3.16, 0)); return A; })(), b: (function () { var B = [], i; for (i = 0; i < 4; i++) B.push([i, i + 1, 1]); for (i = 0; i < 5; i++) B.push([i, 5 + 2 * i, 1], [i, 6 + 2 * i, 1]); B.push([0, 15, 1], [4, 16, 1]); return B; })(), chi: [[2, 'del carbonio al centro della catena'], [0, 'del carbonio in fondo alla catena']] },
 { f: 'C5H12', id: 'neopentano', nome: 'neopentano, C(CH₃)₄', gr: 3, a: (function () { var A = [['C', 0, 0, 0]], d = [[0, -1], [1, 0], [0, 1], [-1, 0]]; d.forEach(function (v) { A.push(['C', v[0] * 1.45, v[1] * 1.45, 0]); }); d.forEach(function (v) { A.push(H(v[0] * 2.4, v[1] * 2.4), H(v[0] * 1.45 + v[1], v[1] * 1.45 + v[0]), H(v[0] * 1.45 - v[1], v[1] * 1.45 - v[0])); }); return A; })(), b: (function () { var B = [], i; for (i = 1; i < 5; i++) B.push([0, i, 1], [i, 2 + 3 * i, 1], [i, 3 + 3 * i, 1], [i, 4 + 3 * i, 1]); return B; })(), chi: [[0, 'del carbonio centrale'], [1, 'di un carbonio dei gruppi CH₃']], nota: 'Il carbonio centrale è legato solo ad altri C: vale 0. La media è la stessa del n-pentano, −12/5 (sulla slide è chiamato «iso-pentano»).' },
 { f: 'CH3OH', id: 'CH3OH', nome: 'metanolo', gr: 3, a: [['C', -0.55, 0, 0], ['O', 0.55, 0, 2], H(-0.55, -1), H(-1.55, 0), H(-0.55, 1), H(1.55, 0)], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1]], chi: [[0, 'del carbonio']] },
 { f: 'CH2O', nome: 'formaldeide', gr: 3, a: [['C', 0, 0, 0], ['O', 1.15, 0, 2], H(-0.65, -0.8), H(-0.65, 0.8)], b: [[0, 1, 2], [0, 2, 1], [0, 3, 1]], chi: [[0, 'del carbonio']], nota: 'Due elettroni guadagnati dagli H e due persi verso O: il conto fa 0, anche se C è in un composto.' },
 { f: 'HCOOH', id: 'HCOOH', nome: 'acido formico', gr: 3, a: [['C', 0, 0, 0], H(-1, 0), ['O', 0.62, -0.88, 2], ['O', 0.62, 0.88, 2], H(1.62, 0.88)], b: [[0, 1, 1], [0, 2, 2], [0, 3, 1], [3, 4, 1]], chi: [[0, 'del carbonio']] },
 { f: 'C2H5OH', id: 'C2H5OH', nome: 'etanolo', gr: 3, a: [['C', -1.1, 0, 0], ['C', 0, 0, 0], ['O', 1.1, 0, 2], H(-1.1, -1), H(-2.1, 0), H(-1.1, 1), H(0, -1), H(0, 1), H(2.1, 0)], b: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1], [2, 8, 1]], chi: [[1, 'del carbonio legato a O'], [0, 'del carbonio del CH₃']] },
 { f: 'CH3COOH', id: 'CH3COOH', nome: 'acido acetico', gr: 3, a: [['C', -1.1, 0, 0], ['C', 0, 0, 0], ['O', 0.62, -0.88, 2], ['O', 0.62, 0.88, 2], H(-1.1, -1), H(-2.1, 0), H(-1.1, 1), H(1.62, 0.88)], b: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1], [3, 7, 1]], chi: [[1, 'del carbonio legato ai due O'], [0, 'del carbonio del CH₃']], nota: 'I due carboni valgono −3 e +3: la media è 0, ma nessuno dei due vale 0.' }
];
STR.forEach(function (s) { s.id = s.id || s.f.replace(/\^.*/, function (c) { return c; }); s.q = K.parse(s.f).q; });
var GRUPPI = ['Un atomo al centro', 'Con l’ossigeno', 'Ioni', 'Catene di carbonio'];
function str(id) { return STR.filter(function (s) { return s.id === id; })[0]; }
function atomi(s) { var c = {}; s.a.forEach(function (a) { c[a[0]] = (c[a[0]] || 0) + 1; }); return c; }
/* a chi va un legame per il numero di ossidazione: 'i', 'j' (tutto al più elettronegativo) oppure 'd' (atomi uguali: un elettrone per uno) */
function regola(s, b) { var x = EL[s.a[b[0]][0]][1], y = EL[s.a[b[1]][0]][1]; return x > y ? 'i' : y > x ? 'j' : 'd'; }
function noxDi(s) { return s.b.map(function (b) { return regola(s, b); }); }
function formaliDi(s) { return s.b.map(function () { return 'd'; }); }
/* elettroni che restano all'atomo i con le coppie assegnate in v ('s' = ancora in comune); null se un suo legame è ancora in comune */
function restano(s, v, i) {
 var e = 2 * s.a[i][3], k = 0, b; for (; k < s.b.length; k++) { b = s.b[k]; if (b[0] !== i && b[1] !== i) continue; if (v[k] === 's') return null; e += v[k] === 'd' ? b[2] : (v[k] === 'i') === (b[0] === i) ? 2 * b[2] : 0; } return e;
}
function carica(s, v, i) { var e = restano(s, v, i); return e === null ? null : EL[s.a[i][0]][0] - e; }
/* che cosa rappresentano le coppie messe così: 's' ancora in comune, 'no' n.o., 'fc' cariche formali, 'due' le due cose insieme, 'mano' né l'uno né l'altro */
function tipo(s, v) { if (v.indexOf('s') >= 0) return 's'; var a = v.join() === noxDi(s).join(), b = v.join() === formaliDi(s).join(); return a && b ? 'due' : a ? 'no' : b ? 'fc' : 'mano'; }
/* media dei n.o. di un elemento nella struttura, come frazione */
function medio(s, e) { var v = noxDi(s), n = 0, t = 0; s.a.forEach(function (a, i) { if (a[0] === e) { n++; t += carica(s, v, i); } }); return K.fr(t, n); }

/* numeri con il segno: +3, −2, 0; frazioni −8/3 */
function sg(x) { return (x > 0 ? '+' : x < 0 ? MENO : '') + Math.abs(x); }
function sf(f) { return (f.n > 0 ? '+' : f.n < 0 ? MENO : '') + Math.abs(f.n) + (f.d === 1 ? '' : '/' + f.d); }
function par(f) { return '(' + sf(f) + ')'; }

/* ---------------- somma dei n.o. ---------------- */
/* specie proposte: [formula, elemento cercato se non è quello che resta] */
var SPECIE = [
 { g: 'Si comincia da qui', l: ['H2O', 'NH3', 'CO2', 'H2SO4', 'HNO3', 'HNO2', 'KClO3', 'HClO4', 'NaClO', 'KMnO4', 'K2MnO4', 'MnO2', 'K2Cr2O7', 'Na2SO4', 'H3PO4', 'H2C2O4'] },
 { g: 'Ioni', l: ['SO4^2-', 'SO3^2-', 'NO3^-', 'NO2^-', 'NH4^+', 'PO4^3-', 'CO3^2-', 'ClO^-', 'MnO4^-', 'CrO4^2-', 'Cr2O7^2-', 'P2O7^4-', 'IO3^-'] },
 { g: 'Eccezioni di H e O', l: ['H2O2', 'Na2O2', 'KO2', 'OF2', 'LiH', 'CaH2'] },
 { g: 'Numeri medi', l: ['C2H6', 'C3H8', 'C5H12', 'Na2S2O3', 'Fe3O4', 'I3^-'] },
 { g: 'Sali con lo ione da riconoscere', l: ['FeSO4', 'Fe2(SO4)3', 'Cu(NO3)2', 'Cr2(SO4)3', 'NH4NO3', '(NH4)2SO4'] }
];
/* scritta dall'utente → formula per il motore: "SO₄²⁻", "so4^2-" no, "SO4 2-", "SO4(2-)" → "SO4^2-" */
function leggiFormula(t) {
 var s = String(t || '').trim().replace(/[₀-₉]/g, function (c) { return '₀₁₂₃₄₅₆₇₈₉'.indexOf(c); }).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, function (q) { return '^' + q.split('').map(function (c) { var i = '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); return i >= 0 ? i : c === '⁺' ? '+' : '-'; }).join(''); }).replace(/[−–]/g, '-').replace(/\^\{([^}]*)\}/, '^$1');
 s = s.replace(/\((\d*[+-])\)$/, '^$1').replace(/^(\S+)\s+(\d*[+-])$/, '$1^$2').replace(/\s+/g, '').replace(/\^([+-])(\d+)$/, '^$2$1').replace(/_/g, '');
 if (/[^\^\d][+-]$/.test(s)) s = s.replace(/([+-])$/, '^$1'); // Na+ → Na^+
 if (!s) return { ok: false, motivo: 'Scrivi una formula, per esempio K2Cr2O7.' };
 if (/^[^\^]*\d[+-]$/.test(s)) return { ok: false, motivo: 'Per gli ioni metti il segno ^ prima della carica: ' + s.replace(/(\d*)([+-])$/, function (m, a, b) { return (a.length > 1 ? a.slice(0, -1) + '^' + a.slice(-1) : a === '4' && b === '+' ? '4^' : '^' + a) + b; }) + '.' };
 try { var p = K.parse(s), n = 0, e; for (e in p.atomi) n += p.atomi[e]; if (!n) return { ok: false, motivo: 'Qui serve una specie con degli atomi.' }; if (n > 40) return { ok: false, motivo: 'È troppo grande per la figura: provane una con meno di 40 atomi.' }; if (/[*·]/.test(s)) return { ok: false, motivo: 'Scrivi il sale senza l’acqua: l’acqua ha già somma zero.' }; return { ok: true, f: s, q: p.q, n: n }; } catch (x) { return { ok: false, motivo: 'Non riconosco questa formula: ' + x.message + '. Le maiuscole contano: Co è cobalto, CO monossido di carbonio.' }; }
}
/* conto completo: gruppi in ordine (i valori noti prima, l'incognita in fondo) con le frazioni di ChimicaB3 */
function conto(f) {
 var r = K.noSpecie(f), p = K.parse(f); if (!r.ok) return { ok: false, f: f, q: p.q, motivo: r.motivo || 'la somma non torna con le regole' };
 var el = r.ordine.slice(), x = r.incognita || (el.length === 1 ? el[0] : null), ione = r.ione && !r.parti ? r.ione : null;
 if (!x && ione) { var a = K.parse(ione).atomi; x = Object.keys(a).filter(function (e) { return e !== 'O' && e !== 'H' && el.indexOf(e) >= 0; })[0]; }
 if (!x) x = r.parti ? 'N' : el[0];
 var G = el.filter(function (e) { return e !== x; }).concat([x]).map(function (e) { return { el: e, n: p.atomi[e], v: r.val[e], regola: r.regola[e] }; });
 return { ok: true, f: f, q: p.q, gruppi: G, x: x, ione: ione, parti: r.parti || null, elemento: el.length === 1 && !p.q, medio: r.val[x].d !== 1 || !!r.medio };
}
/* quando il valore è una media: che cosa c'è dietro */
var NOTE = {
 C3H8: 'È una <b>media</b>: i due C in fondo valgono −3, quello centrale −2.', C5H12: 'È una <b>media</b>: nel n-pentano i C valgono −3, −2, −2, −2, −3; nel neopentano quello centrale 0 e gli altri −3.', Na2S2O3: 'È una <b>media</b>: i due S non sono uguali, uno vale +5 e l’altro −1.',
 Fe3O4: 'È una <b>media</b>: dentro ci sono un Fe²⁺ e due Fe³⁺, (2 + 3 + 3) : 3.', KO2: 'È una <b>media</b>: lo ione superossido O₂⁻ ha una sola carica negativa per due ossigeni.', 'I3^-': 'È una <b>media</b>: con la struttura di Lewis lo iodio centrale vale −1 e i due esterni 0.'
};
function somma(G) { var s = K.fr(0); G.forEach(function (k) { s = K.fr(s.n * k.v.d + k.v.n * k.n * s.d, s.d * k.v.d); }); return s; }
/* svolgimento scritto come sul quaderno */
function metodoSomma(c) {
 if (!c.ok) return ['Le regole non bastano: ' + c.motivo + '.'];
 if (c.elemento) return ['È un <b>elemento</b>, non un composto: tutti i legami sono tra atomi uguali, le coppie si dividono a metà e il n.o. è <b>0</b>.'];
 var G = c.gruppi, X = G[G.length - 1], noti = G.slice(0, -1), R = [];
 if (c.parti) return c.parti.map(function (p) { return 'Nello ione ' + K.bella(p.ione) + ' l’azoto vale ' + (p.val.N ? '<b>' + sf(p.val.N) + '</b>' : 'niente: non c’è') + '.'; }).filter(function (t) { return t.indexOf('niente') < 0; }).concat(['È un sale di ammonio: prima si separano gli ioni, poi si fa il conto su ognuno.' + (c.medio && X.v.d === 1 && c.parti.every(function (p) { return p.val.N; }) ? ' La media sui due N è ' + sf(X.v) + '.' : '')]);
 if (!noti.length) return ['Un solo elemento con carica ' + sg(c.q) + ': ' + (X.n === 1 ? 'il n.o. è la carica, <b>' + sf(X.v) + '</b>.' : 'la carica si divide su ' + X.n + ' atomi, <b>' + sf(X.v) + '</b> in media.')].concat(NOTE[c.f] ? [NOTE[c.f]] : []);
 if (c.ione) R.push('Si riconosce lo ione ' + K.bella(c.ione) + ': la sua carica dice quanto vale il metallo, ' + noti[0].el + ' = ' + sf(noti.filter(function (k) { return k.el !== 'O' && k.el !== 'H'; })[0].v) + '.');
 R.push('Valori che si sanno già: ' + noti.map(function (k) { return k.el + ' ' + sf(k.v); }).join(', ') + '.');
 var s0 = somma(noti); R.push('La somma deve fare ' + (c.q ? 'la carica, ' + sg(c.q) : 'zero') + ': ' + G.map(function (k) { return (k.n > 1 ? k.n + '·' : '') + (k === X ? 'x' : par(k.v)); }).join(' + ') + ' = ' + sg(c.q) + '.');
 var xx = X.n > 1 ? X.n + 'x' : 'x', tot = c.q - s0.n; R.push('Cioè ' + (s0.n ? sg(s0.n) + ' + ' : '') + xx + ' = ' + sg(c.q) + ', quindi ' + (X.n > 1 ? xx + ' = ' + sg(tot) + ' e x = ' + sg(tot) + ' : ' + X.n + ' = ' : 'x = ') + '<b>' + sf(X.v) + '</b>.');
 if (NOTE[c.f]) R.push(NOTE[c.f]); else if (X.v.d !== 1) R.push('Non è intero perché è una <b>media</b> su ' + X.n + ' atomi.');
 return R;
}

/* ---------------- scala dei n.o. ----------------
 * gr = numero di elettroni di valenza (gruppo): è il n.o. massimo; min = gruppo − 8 per i non metalli. */
var SCALA = {
 N: { gr: 5, sp: [['NH3', 'ammoniaca'], ['N2H4', 'idrazina'], ['N2', 'azoto'], ['N2O', 'ossido di diazoto'], ['NO', 'monossido di azoto'], ['HNO2', 'acido nitroso'], ['NO2', 'diossido di azoto'], ['HNO3', 'acido nitrico']] },
 S: { gr: 6, sp: [['H2S', 'acido solfidrico'], ['S', 'zolfo'], ['S2O3^2-', 'tiosolfato (media)'], ['SO2', 'diossido di zolfo'], ['H2SO4', 'acido solforico']] },
 Cl: { gr: 7, sp: [['Cl^-', 'cloruro'], ['Cl2', 'cloro'], ['ClO^-', 'ipoclorito'], ['ClO2^-', 'clorito'], ['ClO3^-', 'clorato'], ['ClO4^-', 'perclorato']] },
 C: { gr: 4, sp: [['CH4', 'metano'], ['C2H6', 'etano'], ['CH3OH', 'metanolo'], ['C', 'grafite'], ['CO', 'monossido di carbonio'], ['H2C2O4', 'acido ossalico'], ['CO2', 'diossido di carbonio']] },
 I: { gr: 7, sp: [['I^-', 'ioduro'], ['I2', 'iodio'], ['IO3^-', 'iodato'], ['IO4^-', 'periodato']] },
 Mn: { gr: 7, met: true, sp: [['Mn', 'manganese'], ['Mn^2+', 'ione manganese(II)'], ['Mn2O3', 'ossido di manganese(III)'], ['MnO2', 'diossido di manganese'], ['MnO4^2-', 'manganato'], ['MnO4^-', 'permanganato']] },
 Cr: { gr: 6, met: true, sp: [['Cr', 'cromo'], ['Cr^2+', 'ione cromo(II)'], ['Cr^3+', 'ione cromo(III)'], ['Cr2O7^2-', 'dicromato']] },
 Fe: { gr: 3, met: true, comune: true, sp: [['Fe', 'ferro'], ['Fe^2+', 'ione ferro(II)'], ['Fe^3+', 'ione ferro(III)']] },
 O: { gr: 2, comune: true, sp: [['H2O', 'acqua'], ['H2O2', 'acqua ossigenata'], ['O2', 'ossigeno'], ['OF2', 'difluoruro di ossigeno']] }
};
var ORD = ['N', 'S', 'Cl', 'C', 'I', 'Mn', 'Cr', 'Fe', 'O'];
ORD.forEach(function (e) { var s = SCALA[e]; s.sp = s.sp.map(function (p) { var v = K.noSpecie(p[0]).val[e]; return { f: p[0], nome: p[1], v: v.n / v.d, n: K.parse(p[0]).atomi[e] }; }); s.max = s.sp[s.sp.length - 1].v; s.min = s.sp[0].v; });
/* che cosa può fare una specie rispetto al suo elemento: 'oss' solo ossidante, 'rid' solo riducente, 'due' tutte e due */
function ruolo(e, v) { var s = SCALA[e]; return v === s.max ? 'oss' : v === s.min ? 'rid' : 'due'; }
function passaggio(e, a, b) { var A = SCALA[e].sp[a], B = SCALA[e].sp[b], d = B.v - A.v, n = mcm(A.n, B.n); return { da: A, a: B, d: d, ossida: d > 0, per: Math.abs(d), atomi: n, tot: Math.abs(d) * n }; }
function mcm(a, b) { var x = a, y = b, t; while (y) { t = x % y; x = y; y = t; } return a * b / x; }
/* la semireazione in ambiente acido, se si può scrivere solo con H⁺ e H₂O */
function semi(e, a, b) { var P = passaggio(e, a, b); if (!P.d) return null; try { var r = K.semireazione(P.da.f, P.a.f, 'acido'); return r && r.ok && r.E === e ? K.bellaEq(r) : null; } catch (x) { return null; } }
function metodoScala(e, a, b) {
 var P = passaggio(e, a, b), A = P.da, B = P.a; if (!P.d) return ['Scegli due specie diverse: partenza e arrivo.'];
 var R = ['Il n.o. ' + ilDi(e) + ' passa da ' + sg(A.v) + ' (' + K.bella(A.f) + ') a ' + sg(B.v) + ' (' + K.bella(B.f) + ').', P.ossida ? 'Il n.o. <b>sale</b>: ogni atomo <b>cede ' + P.per + ' e⁻</b>, cioè si <b>ossida</b>. ' + K.bella(A.f) + ' fa da <b>riducente</b>.' : 'Il n.o. <b>scende</b>: ogni atomo <b>acquista ' + P.per + ' e⁻</b>, cioè si <b>riduce</b>. ' + K.bella(A.f) + ' fa da <b>ossidante</b>.'];
 if (P.atomi > 1) R.push('Nella semireazione gli atomi di ' + e + ' sono almeno ' + P.atomi + ': ' + P.atomi + '·' + P.per + ' = <b>' + P.tot + ' e⁻</b> in tutto.'); var s = semi(e, a, b); if (s) R.push('Semireazione in ambiente acido: ' + s + '.'); return R;
}

/* ---------------- dati dei compiti ---------------- */
var COMPITI = [
 { id: 'Q3.9', nome: 'Quesito 3.9: S in Na₂S₂O₃', e: 'somma', f: 'Na2S2O3', prova: 'Attento: gli zolfi sono due, quindi alla fine si divide per 2.' },
 { id: 'Q3.10', nome: 'Quesito 3.10: Mn in KMnO₄', e: 'somma', f: 'KMnO4', prova: 'Trascina l’ultimo gradino fino a tornare a zero.' },
 { id: 'Q3.11', nome: 'Quesito 3.11: O in H₂O₂', e: 'coppie', s: 'H2O2', prova: 'Prova a dare le coppie: tra i due ossigeni non vince nessuno.' },
 { id: 'RA2', nome: 'Domanda 2: n.o. e carica formale di CO', e: 'coppie', s: 'CO', prova: 'Passa da «un elettrone per uno» a «tutto al più elettronegativo» e guarda che cosa cambia.' },
 { id: 'slide 11', nome: 'Slide 7, p. 11: il propano', e: 'coppie', s: 'C3H8', prova: 'Il carbonio centrale ha un H in meno: il suo n.o. è diverso.' },
 { id: 'P3.10', nome: 'Problema 3.10: permanganato e ferro', e: 'scala', el: 'Mn', a: 5, b: 1, prova: 'Quanti elettroni prende ogni permanganato?' },
 { id: 'P3.5', nome: 'Problema 3.5: acido ossalico', e: 'scala', el: 'C', a: 5, b: 6, prova: 'Conta gli elettroni di tutta la molecola: i carboni sono due.' }
];

/* ---------------- domande ----------------
 * t testo, o opzioni [[valore, testo]], v valore giusto, sp spiegazione; sotto = strumento nascosto a cui va l'esito; e, s/f/el… = come mostrare la figura dopo la risposta */
function scegli(l, rnd) { return l[Math.floor(rnd() * l.length)]; }
function opzioni(giusta, altre, rnd, n) { var V = [giusta]; altre.forEach(function (x) { if (V.length < (n || 4) && V.indexOf(x) < 0) V.push(x); }); return L.rimescola ? L.rimescola(V, rnd) : V.slice().sort(function () { return rnd() - 0.5; }); }
var TIPI = {
 coppieNo: function (r) {
  var s = scegli(STR, r), q = scegli(s.chi, r), i = q[0], v = carica(s, noxDi(s), i), fc = carica(s, formaliDi(s), i), z = s.a[i][0];
  var P = opzioni(v, [fc, -v, v > 0 ? v - 1 : v + 1, v > 0 ? v - 2 : v + 2, v + 1, v - 1, v + 3], r);
  return { sotto: medio(s, z).d !== 1 || new Set2(s, z) > 1 ? 'noxmedio' : 'nox', e: 'coppie', s: s.id, dopo: 'no', t: 'Struttura di Lewis: ' + K.bella(s.f) + ' (' + s.nome + '). Dai le coppie di ogni legame all’atomo più elettronegativo: qual è il numero di ossidazione ' + q[1] + '?', o: P.map(function (x) { return [x, sg(x)]; }), v: v, sp: spiegaAtomo(s, noxDi(s), i) + (fc !== v ? ' La sua carica formale invece è ' + sg(fc) + '.' : '') };
 },
 coppieFc: function (r) {
  var s, q, i, v, no; do { s = scegli(STR, r); q = scegli(s.chi, r); i = q[0]; v = carica(s, formaliDi(s), i); no = carica(s, noxDi(s), i); } while (v === no || (v === 0 && r() < 0.6));
  return { sotto: 'noxmedio', e: 'coppie', s: s.id, dopo: 'fc', t: 'Struttura di Lewis: ' + K.bella(s.f) + ' (' + s.nome + '). Dividi a metà ogni legame: qual è la carica formale ' + q[1] + '?', o: opzioni(v, [no, -v, v + 1, v - 1, v + 2, v - 2], r).map(function (x) { return [x, sg(x)]; }), v: v, sp: spiegaAtomo(s, formaliDi(s), i) + ' Il numero di ossidazione invece è ' + sg(no) + '.' };
 },
 somma: function (r) {
  var c, X, i; do { c = conto(scegli(scegli(SPECIE, r).l, r)); } while (!c.ok || c.parti || c.elemento); X = c.gruppi[c.gruppi.length - 1]; var v = X.v, noti = somma(c.gruppi.slice(0, -1)), A = [];
  if (X.n > 1) A.push(K.fr(c.q - noti.n)); if (c.q) A.push(K.fr(-noti.n, X.n)); A.push(K.fr(-v.n, v.d), K.fr(v.n - 1, v.d), K.fr(v.n + 1, v.d), K.fr(v.n + 2, v.d), K.fr(v.n - 2, v.d)); var P = opzioni(sf(v), A.map(sf), r);
  return { sotto: v.d !== 1 || X.el === 'C' || X.el === 'I' ? 'noxmedio' : 'nox', e: 'somma', f: c.f, t: 'Qual è il numero di ossidazione ' + ilDi(X.el) + ' in ' + K.bella(c.f) + (v.d !== 1 ? ' (valore medio)' : '') + '?', o: P.map(function (x) { return [x, x]; }), v: sf(v), sp: metodoSomma(c).join(' ') };
 },
 quale: function (r) { // in quale specie l'elemento ha un certo n.o.
  var e = scegli(['N', 'S', 'Cl', 'C', 'Mn', 'Cr'], r), S = SCALA[e].sp.filter(function (x) { return x.v === Math.floor(x.v); }), k = scegli(S, r);
  return { sotto: 'nox', e: 'scala', el: e, a: SCALA[e].sp.indexOf(k), b: SCALA[e].sp.indexOf(k), t: 'In quale di queste specie ' + il(e) + ' ha numero di ossidazione ' + sg(k.v) + '?', o: opzioni(k.f, rimescola(S, r).map(function (x) { return x.f; }), r).map(function (x) { return [x, K.bella(x)]; }), v: k.f, sp: S.map(function (x) { return K.bella(x.f) + ' ' + sg(x.v); }).join(', ') + '.' };
 },
 passa: function (r) {
  var e = scegli(ORD, r), n = SCALA[e].sp.length, a = Math.floor(r() * n), b; do { b = Math.floor(r() * n); } while (b === a); var P = passaggio(e, a, b), k = P.per, f = function (oss, m) { return (oss ? 'ne cede ' : 'ne acquista ') + num1(m) + (oss ? ': si ossida' : ': si riduce'); };
  var s2 = Math.abs(P.da.v + P.a.v), alt = s2 && s2 !== k ? s2 : k + 1; return { sotto: 'noscala', e: 'scala', el: e, a: a, b: b, t: 'Da ' + K.bella(P.da.f) + ' a ' + K.bella(P.a.f) + ': che cosa fa ogni atomo di ' + NOMI[e] + ' con gli elettroni?', o: opzioni(f(P.ossida, k), [f(!P.ossida, k), f(P.ossida, alt), f(!P.ossida, alt)], r).map(function (x) { return [x, x]; }), v: f(P.ossida, k), sp: metodoScala(e, a, b).slice(0, 2).join(' ') };
 },
 solo: function (r) {
  var e = scegli(['N', 'S', 'Cl', 'C', 'I', 'Mn', 'Cr'], r), S = SCALA[e], oss = r() < 0.5, k = oss ? S.sp[S.sp.length - 1] : S.sp[0], M = rimescola(S.sp.filter(function (x) { return x !== k; }), r); if (S.met && !oss) { oss = true; k = S.sp[S.sp.length - 1]; M = rimescola(S.sp.slice(0, -1), r); }
  return { sotto: 'noscala', e: 'scala', el: e, a: S.sp.indexOf(k), b: S.sp.indexOf(k), t: 'Guarda solo ' + il(e) + ': quale di queste specie può fare soltanto da ' + (oss ? 'ossidante' : 'riducente') + '?', o: opzioni(k.f, M.map(function (x) { return x.f; }), r).map(function (x) { return [x, K.bella(x)]; }), v: k.f, sp: 'In ' + K.bella(k.f) + ' ' + il(e) + ' vale ' + sg(k.v) + ', il ' + (oss ? 'massimo: ha già messo in gioco tutti gli elettroni di valenza e può solo riprenderne.' : 'minimo: ha il guscio pieno e può solo cederne.') };
 },
 tot: function (r) {
  var L0 = [['Cr', 3, 2], ['C', 5, 6], ['Cl', 1, 0], ['Cl', 1, 4], ['I', 1, 2], ['I', 1, 0], ['S', 2, 4], ['S', 2, 1], ['N', 2, 0], ['N', 2, 4], ['O', 1, 2], ['O', 1, 0], ['Mn', 2, 1], ['C', 1, 6]], k = scegli(L0, r), P = passaggio(k[0], k[1], k[2]), m = P.atomi / P.a.n, f = function (x) { return String(x); };
  return { sotto: 'noscala', e: 'scala', el: k[0], a: k[1], b: k[2], t: 'Quanti elettroni ' + (P.ossida ? 'cede' : 'acquista') + ' in tutto ' + (P.atomi / P.da.n > 1 ? 'un gruppo di ' + P.atomi / P.da.n + ' ' : 'una unità di ') + K.bella(P.da.f) + ' diventando ' + (m > 1 ? m + ' ' : '') + K.bella(P.a.f) + '?', o: opzioni(f(P.tot), [P.per, P.tot * 2, P.tot + 1, P.tot + 2, P.tot + 4].map(f), r).map(function (x) { return [x, x + ' e⁻']; }), v: f(P.tot), sp: 'Ogni atomo di ' + k[0] + ' passa da ' + sg(P.da.v) + ' a ' + sg(P.a.v) + ': ' + P.per + ' e⁻. Gli atomi sono ' + P.atomi + ', quindi ' + P.atomi + '·' + P.per + ' = ' + P.tot + ' e⁻.' };
 },
 chi: function (r) { // a chi va la coppia
  var s, b, x, y; do { s = scegli(STR, r); b = scegli(s.b, r); x = s.a[b[0]][0]; y = s.a[b[1]][0]; } while (x === 'H' && y === 'H'); var c = regola(s, b), O = [['1', 'tutta a ' + x], ['2', 'tutta a ' + y], ['d', 'un elettrone a ciascuno']]; if (x === y) O = [['1', 'tutta a quello di sinistra'], ['2', 'tutta a quello con più doppietti'], ['d', 'un elettrone a ciascuno']];
  return { sotto: 'nox', e: 'coppie', s: s.id, dopo: 'no', t: 'Per il numero di ossidazione, a chi si assegna una coppia del legame ' + x + '–' + y + ' in ' + K.bella(s.f) + '?', o: O, v: c === 'i' ? '1' : c === 'j' ? '2' : 'd', sp: x === y ? 'Due atomi uguali tirano allo stesso modo: la coppia si divide.' : 'Elettronegatività: ' + x + ' ' + virg(EL[x][1]) + ', ' + y + ' ' + virg(EL[y][1]) + '. Vince ' + (c === 'i' ? x : y) + '.' };
 }
};
function rimescola(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
function Set2(s, z) { var v = noxDi(s), k = {}, n = 0; s.a.forEach(function (a, i) { var c = carica(s, v, i); if (a[0] === z && !k[c]) { k[c] = 1; n++; } }); this.n = n; }
Set2.prototype.valueOf = function () { return this.n; };
function virg(x) { return x.toFixed(2).replace('.', ','); }
function num1(n) { return n === 1 ? 'uno' : String(n); }
function spiegaAtomo(s, v, i) { var z = s.a[i][0], V = EL[z][0], e = restano(s, v, i); return z + ' ha ' + V + ' elettron' + (V === 1 ? 'e' : 'i') + ' di valenza e gliene rest' + (e === 1 ? 'a 1' : 'ano ' + e) + ': ' + V + ' ' + MENO + ' ' + e + ' = <b>' + sg(V - e) + '</b>.'; }
var PESI = ['coppieNo', 'coppieNo', 'somma', 'somma', 'somma', 'coppieFc', 'quale', 'passa', 'passa', 'solo', 'tot', 'chi'];
function domanda(rnd, t) { rnd = rnd || Math.random; t = t || scegli(PESI, rnd); var q = TIPI[t](rnd); q.tipo = t; q.testo = q.t; q.opzioni = q.o; q.giusta = q.v; q.spiega = q.sp; return q; }
/* ================================================================ parte con il DOM ================================================================ */
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, Mol = g.ChiMol, C = L.COL, S, geo = {}, cur = {}, SCURO = '#0b1020', FO = 'rgba(11,16,32,.82)', CG = C.s, CP = '#ffb066', CM = '#7cc8ff', CZ = '#cfd8f5', CO = '#ff9a3c', CR = '#4ea1ff', C1 = '#3ccf8e';
 var st = { e: 'coppie', s: str('H2O'), v: [], pa: [], pb: [], presa: -1, f: 'K2Cr2O7', c: conto('K2Cr2O7'), X: 0, el: 'N', a: 0, b: 7, compito: null, cop: false, fz: {} };
 var B = L.banco(el, { intro: 'Il <b>numero di ossidazione</b> dice quanti elettroni ha perso o guadagnato un atomo se ogni coppia va <b>tutta</b> al più elettronegativo. Spostale tu, poi fai il conto con la somma e la scala.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });
 function colV(v) { return v > 0 ? CP : v < 0 ? CM : CZ; }
 function colEl(e) { return Mol.colore ? Mol.colore(e) : '#9fb4ff'; }
 function chiaro(c) { var p = O.parti(c); return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] > 124; }
 function pastiglia(t, x, y, d, col, o) { o = o || {}; var w = S.largo(t, { d: d, p: 700 }) + d * 0.9, hh = S.dim(d) * 1.45, q = S.x; q.save(); q.fillStyle = o.f || SCURO; q.strokeStyle = col; q.lineWidth = o.w || 1.8; S.tondo(x - w / 2, y - hh / 2, w, hh, hh / 2); q.fill(); q.stroke(); q.restore(); S.scrivi(t, x, y, { a: 'center', b: 'middle', d: d, p: 700, c: o.c || col }); return [w, hh]; }
 function disegna(S) { S.fondo(); ({ coppie: figCoppie, somma: figSomma, scala: figScala })[st.e](S); }

 /* ----- coppie di elettroni ----- */
 function versi(s, i) { return s.b.map(function (b) { return b[0] === i ? b[1] : b[1] === i ? b[0] : -1; }).filter(function (j) { return j >= 0; }).map(function (j) { return Math.atan2(s.a[j][2] - s.a[i][2], s.a[j][1] - s.a[i][1]); }); }
 function dist(a, b) { var d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }
 /* direzione più libera attorno a un atomo, un po' meglio se in alto */
 function libera(occ, alto) { var best = -Math.PI / 2, bv = -1, k, a, m; for (k = 0; k < 72; k++) { a = -Math.PI / 2 + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * Math.PI / 36; m = occ.reduce(function (z, o) { return Math.min(z, dist(a, o)); }, Math.PI); m -= dist(a, alto === undefined ? -Math.PI / 2 : alto) * 0.02; if (m > bv + 1e-6) { bv = m; best = a; } } return best; }
 /* doppietti liberi: a turno negli spazi più larghi tra i legami, a distanze uguali */
 function doppietti(s, i) {
  var occ = versi(s, i).sort(function (a, b) { return a - b; }), n = s.a[i][3], G = occ.map(function (a, k) { var b = occ[(k + 1) % occ.length]; return { a: a, g: occ.length === 1 ? 2 * Math.PI : (b - a + 4 * Math.PI) % (2 * Math.PI), n: 0 }; }), D = [], k, j;
  for (k = 0; k < n; k++) { var m = G[0]; G.forEach(function (q) { if (q.g / (q.n + 1) > m.g / (m.n + 1) + 1e-6 || (Math.abs(q.g / (q.n + 1) - m.g / (m.n + 1)) < 1e-6 && Math.sin(q.a + q.g / 2) < Math.sin(m.a + m.g / 2) - 1e-6)) m = q; }); m.n++; }
  G.forEach(function (q) { for (j = 1; j <= q.n; j++) D.push(q.a + q.g * j / (q.n + 1)); }); return { d: D, occ: occ.concat(D) };
 }
 function figCoppie(S) {
  var l = !S.stretta, s = st.s, x = S.x, cop = st.cop, X = s.a.map(function (a) { return a[1]; }), Y = s.a.map(function (a) { return a[2]; }), x0 = Math.min.apply(null, X), x1 = Math.max.apply(null, X), y0 = Math.min.apply(null, Y), y1 = Math.max.apply(null, Y), W = l ? 820 : 420, A = l ? { a: 40, b: 74, w: 740, h: 316 } : { a: 12, b: 62, w: 396, h: 244 };
  var u = Math.min(A.w / (x1 - x0 + 1.35), A.h / (y1 - y0 + 1.1), l ? 150 : 104), cx = W / 2 - (x0 + x1) / 2 * u, cy = A.b + A.h / 2 - (y0 + y1) / 2 * u, dr = L.limita(u * 0.043, 3, 5.4); geo.u = u; geo.leg = [];
  function R(e) { return u * (e === 'H' ? 0.225 : 0.285); } function px(i) { return cx + s.a[i][1] * u; } function py(i) { return cy + s.a[i][2] * u; }
  var nome = K.bella(s.f) + ', ' + s.nome, tp = tipo(s, st.v), tt = cop ? '' : { s: 'coppie in comune', no: 'ogni coppia al più elettronegativo: numeri di ossidazione', fc: 'un elettrone per uno: cariche formali', due: 'atomi uguali: n.o. e carica formale coincidono', mano: 'coppie date a mano: né n.o. né carica formale' }[tp];
  if (!l) tt = cop ? '' : { s: 'coppie in comune', no: 'numeri di ossidazione', fc: 'cariche formali', due: 'n.o. = carica formale', mano: 'né n.o. né carica formale' }[tp];
  S.scrivi(nome, l ? 24 : 12, l ? 32 : 24, { d: l ? 18 : 15, p: 700 }); if (tt) S.scrivi(tt, l ? 24 : 12, l ? 55 : 44, { d: l ? 14.5 : 13, p: 600, c: tp === 'mano' ? CO : tp === 's' ? C.mu : C1 });
  // parentesi quadre degli ioni
  if (s.q) { var bx0 = cx + (x0 - 0.62) * u, bx1 = cx + (x1 + 0.62) * u, by0 = cy + (y0 - 0.5) * u, by1 = cy + (y1 + 0.5) * u; bx0 = Math.max(10, bx0); bx1 = Math.min(W - 34, bx1); x.save(); x.strokeStyle = 'rgba(220,228,255,.75)'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx0 + 10, by0); x.lineTo(bx0, by0); x.lineTo(bx0, by1); x.lineTo(bx0 + 10, by1); x.moveTo(bx1 - 10, by0); x.lineTo(bx1, by0); x.lineTo(bx1, by1); x.lineTo(bx1 - 10, by1); x.stroke(); x.restore(); S.scrivi((Math.abs(s.q) > 1 ? Math.abs(s.q) : '') + (s.q > 0 ? '+' : MENO), bx1 + 6, by0 + 10, { d: l ? 20 : 16, p: 700 }); }
  // legami e aloni
  s.b.forEach(function (b) { S.riga(px(b[0]), py(b[0]), px(b[1]), py(b[1]), 'rgba(170,186,235,.22)', 2 + b[2] * dr * 2.6); });
  s.a.forEach(function (a, i) { var c = cop ? null : carica(s, st.v, i); if (c === null) return; var rr = R(a[0]) + 4 * dr + 7; x.save(); x.beginPath(); x.arc(px(i), py(i), rr, 0, 7); x.fillStyle = c > 0 ? 'rgba(255,154,60,.13)' : c < 0 ? 'rgba(78,161,255,.17)' : 'rgba(200,212,255,.07)'; x.fill(); x.strokeStyle = c > 0 ? 'rgba(255,176,102,.5)' : c < 0 ? 'rgba(124,200,255,.55)' : 'rgba(200,212,255,.25)'; x.lineWidth = 1.2; x.setLineDash([4, 4]); x.stroke(); x.restore(); });
  // atomi
  s.a.forEach(function (a, i) { var r = R(a[0]), c = colEl(a[0]); O.sfera(x, px(i), py(i), r, c); x.strokeStyle = 'rgba(6,10,24,.6)'; x.lineWidth = 1.2; x.beginPath(); x.arc(px(i), py(i), r, 0, 7); x.stroke(); var ch = chiaro(c); S.scrivi(a[0], px(i), py(i) + 0.5, { a: 'center', b: 'middle', d: Math.max(12, r * 0.95), p: 700, c: ch ? '#0a1024' : '#fff', o: ch ? null : 'rgba(8,14,34,.85)' }); });
  function elettrone(X, Y, col) { x.beginPath(); x.arc(X, Y, dr, 0, 7); x.fillStyle = col; x.fill(); x.strokeStyle = 'rgba(6,10,24,.85)'; x.lineWidth = 1; x.stroke(); }
  // doppietti liberi e posto delle cariche
  geo.et = []; s.a.forEach(function (a, i) { var D = doppietti(s, i), r = R(a[0]) + dr + 3.4; D.d.forEach(function (t) { var X = px(i) + Math.cos(t) * r, Y = py(i) + Math.sin(t) * r, nx = -Math.sin(t) * (dr + 1), ny = Math.cos(t) * (dr + 1); elettrone(X + nx, Y + ny, '#c7d3ff'); elettrone(X - nx, Y - ny, '#c7d3ff'); }); geo.et[i] = libera(D.occ, Math.abs(a[2]) < 0.3 || a[2] < 0 ? -Math.PI / 2 : Math.PI / 2); });
  // coppie di legame
  s.b.forEach(function (b, k) {
   var ax = px(b[1]) - px(b[0]), ay = py(b[1]) - py(b[0]), d = Math.hypot(ax, ay), ri = R(s.a[b[0]][0]), rj = R(s.a[b[1]][0]); ax /= d; ay /= d; var F = (d - ri - rj) / 2, mx = px(b[0]) + ax * (ri + F), my = py(b[0]) + ay * (ri + F), hh = Math.max(3, F - 2 * dr - 3.4), pa = st.pa[k], pb = st.pb[k], se = (dr + 1.1) * (1 - Math.min(1, Math.abs(pa - pb) / 2)), n; geo.leg[k] = { mx: mx, my: my, ax: ax, ay: ay, h: hh, F: F, x: mx + ax * hh * (pa + pb) / 2, y: my + ay * hh * (pa + pb) / 2 };
   var acc = S.sopra === 'b' + k || st.presa === k; for (n = 0; n < b[2]; n++) { var of = (n - (b[2] - 1) / 2) * (2 * dr + 4.6), ox = mx - ay * of, oy = my + ax * of; if (acc) { x.save(); x.strokeStyle = 'rgba(255,210,74,.55)'; x.lineWidth = 2 * dr + 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(ox + ax * (hh * pa - se), oy + ay * (hh * pa - se)); x.lineTo(ox + ax * (hh * pb + se), oy + ay * (hh * pb + se)); x.stroke(); x.restore(); } elettrone(ox + ax * (hh * pa - se), oy + ay * (hh * pa - se), CG); elettrone(ox + ax * (hh * pb + se), oy + ay * (hh * pb + se), CG); }
  });
  // cariche
  if (!cop) s.a.forEach(function (a, i) { var c = carica(s, st.v, i); if (c === null || (a[0] === 'H' && u * S.k < 58)) return; var t = geo.et[i], r = R(a[0]) + (l ? 11 : 9), d = l ? (a[0] === 'H' ? 14 : 17) : a[0] === 'H' ? 12 : 14; pastiglia(sg(c), px(i) + Math.cos(t) * r, py(i) + Math.sin(t) * r, d, colV(c)); });
  if (cop) S.scrivi('giallo: elettroni di legame', l ? 24 : 12, l ? 55 : 44, { d: 13, c: C.mu });
  var yb = l ? 424 : 332; if (!cop && st.v.length) { if (tp === 's' && !st.fz.zitto) S.scrivi(l ? 'trascina una coppia gialla verso un atomo, oppure usa i pulsanti' : 'trascina le coppie gialle', W / 2, yb, { a: 'center', d: 13, c: C.mu }); else if (s.nota && l && B.modoOra === 'esplora' && (tp === 'no' || tp === 'due')) { var dn = 13.5; while (dn > 12.2 && S.largo(s.nota, { d: dn }) > 790) dn -= 0.3; S.scrivi(s.nota, W / 2, yb, { a: 'center', d: dn, c: '#dbe3ff' }); } }
 }

 /* ----- somma dei n.o. ----- */
 function pezziF(f) { var P = [], s = K.parse(f).f.replace(/\^(\d*)([+-])$/, function (m, a, b) { P.car = (a || '') + (b === '+' ? '+' : MENO); return ''; }), m, re = /([A-Z][a-z]?)|(\d+)|([()\[\]])/g; while ((m = re.exec(s))) P.push(m[1] ? { t: m[1], el: m[1] } : m[2] ? { t: '_{' + m[2] + '}' } : { t: m[3] }); if (P.car) P.push({ t: '^{' + P.car + '}' }); return P; }
 function valX() { var G = st.c.gruppi, X = G[G.length - 1]; return K.fr(st.X, X.n); }
 function figSomma(S) {
  var l = !S.stretta, x = S.x, cop = st.cop, W = l ? 820 : 420, c = st.c, P = pezziF(c.f), d = l ? 38 : 27, w = 0, G = c.gruppi, I = c.ok ? G[G.length - 1] : null, vX = c.ok ? valX() : null, sp = l ? 5 : 3;
  /* sopra ogni simbolo il suo n.o.: i blocchi simbolo + pedice si allargano quanto serve perché le scritte non si tocchino */
  P.forEach(function (p, i) { p.w = S.largo(p.t, { d: d, p: 700 }); if (!p.el || !c.ok) return; var u = p.el === I.el, v = G.filter(function (k) { return k.el === p.el; })[0].v; p.n = '(' + (u ? cop ? 'x' : c.parti && c.parti.every(function (z) { return z.val.N; }) ? '?' : sf(vX) : sf(v)) + ')'; p.c = u ? CG : colV(v.n); p.ln = S.largo(p.n, { d: l ? 16 : 13, p: 700 }); });
  P.forEach(function (p, i) { p.x = w; w += p.w; var q = P[i + 1]; if (q && q.el) { w += sp; if (q.n) for (var j = i; j >= 0; j--) if (P[j].n) { w = Math.max(w, P[j].x + P[j].w / 2 + P[j].ln / 2 + (l ? 10 : 6) + q.ln / 2 - q.w / 2); break; } } });
  var X0 = W / 2 - w / 2, y = l ? 78 : 62; P.forEach(function (p) { if (p.n) S.scrivi(p.n, X0 + p.x + p.w / 2, y - (l ? 40 : 30), { a: 'center', d: l ? 16 : 13, p: 700, c: p.c }); S.scrivi(p.t, X0 + p.x, y, { d: d, p: 700, c: I && p.el === I.el ? '#fff' : '#dfe6ff' }); });
  if (!c.ok) { S.paragrafo('Con le sole regole non si riesce: ' + c.motivo + '.', l ? 120 : 20, l ? 170 : 130, l ? 580 : 380, { d: 15 }); return; }
  var noti = somma(G.slice(0, -1)).n, tot = noti + st.X, giusta = tot === c.q;
  // gradini
  var A = l ? { a: 76, b: 116, w: 720, h: 252 } : { a: 40, b: 86, w: 372, h: 196 }, nT = G.reduce(function (z, k) { return z + k.n; }, 0), gap = l ? 34 : 14, bw = Math.min(l ? 46 : 30, (A.w - gap * (G.length + 1) - (l ? 120 : 70)) / nT), s0 = 0, lo = Math.min(0, c.q), hi = Math.max(0, c.q); G.forEach(function (k) { s0 += k.n * k.v.n / k.v.d; lo = Math.min(lo, s0); hi = Math.max(hi, s0); }); lo -= 3; hi += 3; geo.lo = Math.round(lo); geo.hi = Math.round(hi);
  function Y(v) { return A.b + A.h * (hi - v) / (hi - lo); } geo.A = A; geo.noti = noti; var ps = hi - lo > 26 ? 5 : hi - lo > 13 ? 2 : 1, v0; for (v0 = Math.ceil(lo / ps) * ps; v0 <= hi; v0 += ps) { S.riga(A.a, Y(v0), A.a + A.w, Y(v0), v0 ? 'rgba(159,180,255,.1)' : 'rgba(214,226,255,.65)', v0 ? 1 : 1.6); if (Math.abs(Y(v0) - Y(c.q)) > 12 || v0 === c.q) S.scrivi(sg(v0), A.a - 8, Y(v0), { a: 'right', b: 'middle', d: 12, c: v0 === c.q ? C1 : C.mu, p: v0 === c.q ? 700 : 400 }); }
  S.riga(A.a, Y(c.q), A.a + A.w, Y(c.q), C1, 2.2, [7, 5]); var tq = c.q ? 'arrivo: carica ' + sg(c.q) : 'arrivo: 0'; S.scrivi(tq, A.a + A.w, Y(c.q) + (c.q > 0 || (c.q === 0 && tot > 0) ? 17 : -8), { a: 'right', d: 13, p: 700, c: C1, f: FO });
  var s1 = 0; X0 = A.a + gap; G.forEach(function (k) {
   var u = k === I, v = u ? st.X / k.n : k.v.n / k.v.d, col = colEl(k.el), wg = bw * k.n, i, xi = X0; if (u && cop) { S.scrivi('?', X0 + wg / 2, Y(s1) + (k.v.n > 0 ? -1 : 1) * 34, { a: 'center', b: 'middle', d: 34, p: 700, c: CG }); S.riga(X0, Y(s1), X0 + wg, Y(s1), CG, 2, [4, 4]); }
   else for (i = 0; i < k.n; i++) { var ya = Y(s1), yb = Y(s1 + v); x.save(); x.fillStyle = col; x.globalAlpha = 0.92; S.tondo(xi + 1.2, Math.min(ya, yb), bw - 2.4, Math.max(1.5, Math.abs(yb - ya)), 4); x.fill(); x.globalAlpha = 1; x.strokeStyle = u ? CG : 'rgba(6,10,24,.7)'; x.lineWidth = u ? 2 : 1; x.stroke(); x.restore(); if (bw > 21 && Math.abs(yb - ya) > 17) S.scrivi(sf(u ? vX : k.v), xi + bw / 2, (ya + yb) / 2, { a: 'center', b: 'middle', d: Math.min(13.5, bw * 0.5), p: 700, c: chiaro(col) ? '#0a1024' : '#fff', o: chiaro(col) ? null : 'rgba(8,14,34,.85)' }); s1 += v; xi += bw; if (i < k.n - 1) S.riga(xi - 3, Y(s1), xi + 3, Y(s1), 'rgba(230,236,255,.5)', 1); }
   if (u) { geo.p = [X0 + wg - bw / 2, Y(cop ? s1 : s1)]; geo.fx = X0 + wg; } var yt = A.b + A.h + (l ? 22 : 19); S.scrivi((k.n > 1 ? k.n + ' ' : '') + k.el, X0 + wg / 2, yt, { a: 'center', d: l ? 15 : 13.5, p: 700, c: u ? CG : C.tx }); var tl = u && cop ? (k.n > 1 ? 'x ciascuno' : 'x') : (u ? sf(vX) : sf(k.v)) + (k.n > 1 ? l || wg > 60 ? ' ciascuno' : ' l’uno' : ''); S.scrivi(tl, X0 + wg / 2, yt + (l ? 19 : 17), { a: 'center', d: l ? 13 : 12, c: C.mu }); if (!u || !cop) S.riga(X0 + wg, Y(s1), X0 + wg + gap, Y(s1), 'rgba(230,236,255,.4)', 1, [3, 3]); X0 += wg + gap;
  });
  if (!cop) { var yf = Y(tot), xe = Math.min(geo.fx + (l ? 40 : 16), A.a + A.w - 20); if (!giusta) { S.freccia(xe, yf, xe, Y(c.q), CO, 2.4); var tm = 'manca' + (Math.abs(c.q - tot) === 1 ? ' ' : 'no ') + sg(c.q - tot); if (l) S.scrivi(tm, xe + 12, (yf + Y(c.q)) / 2, { b: 'middle', d: 14, p: 700, c: CO, f: FO }); } var tb = giusta ? 'la somma torna: x = ' + sf(vX) : l ? 'somma ' + sg(tot) + ', deve fare ' + sg(c.q) : 'somma ' + sg(tot) + ': ' + tm; S.scrivi(tb, W / 2, l ? 432 : 338, { a: 'center', d: l ? 15 : 13.5, p: 700, c: giusta ? C1 : CO }); }
 }

 /* ----- scala dei n.o. ----- */
 function figScala(S) {
  var l = !S.stretta, x = S.x, cop = st.cop, E = SCALA[st.el], q = l ? { b: 58, h: 326, xl: 44, a: 66, w: 372, ph: 32 } : { b: 40, h: 258, xl: 28, a: 40, w: 208, ph: 27 }; if (E.max - E.min > 7.5 && l) q.ph = 31; geo.q = q;
  function Y(v) { return q.b + q.h * (E.max - v) / (E.max - E.min); } geo.Y = Y; S.scrivi(l ? 'Numero di ossidazione ' + ilDi(st.el) : 'n.o. ' + ilDi(st.el), l ? 20 : 8, l ? 28 : 18, { d: l ? 16 : 14, p: 700 });
  var P = passaggio(st.el, st.a, st.b), A = P.da, D = P.a;
  /* a risposta coperta l'ordine sarebbe già la soluzione: si mettono in ordine alfabetico, a distanze uguali */
  var alf = E.sp.map(function (z) { return z.nome; }).sort(); geo.pil = E.sp.map(function (s, i) {
   var y = cop ? q.b + q.h * alf.indexOf(s.nome) / (alf.length - 1) : Y(s.v), da = i === st.a, a = i === st.b, on = !cop && (da || a); S.scrivi(cop ? '?' : sg(s.v), q.xl, y, { a: 'right', b: 'middle', d: l ? 16 : 14, p: 700, c: cop ? C.mu : colV(s.v) });
   x.save(); x.fillStyle = on ? (da ? 'rgba(255,210,74,.16)' : 'rgba(60,207,142,.16)') : 'rgba(255,255,255,.055)'; x.strokeStyle = on ? (da ? CG : C1) : 'rgba(170,186,235,.4)'; x.lineWidth = on ? 2.2 : 1; S.tondo(q.a, y - q.ph / 2, q.w, q.ph, 9); x.fill(); x.stroke(); x.restore();
   var wf = S.scrivi(K.bella(s.f), q.a + 12, y, { b: 'middle', d: l ? 16 : 14, p: 700 }); if (l) S.scrivi(s.nome, q.a + 106, y, { b: 'middle', d: 13.5, c: '#cdd7f6' }); else { var tn = s.nome.replace('monossido di carbonio', 'monossido').replace('diossido di carbonio', 'diossido').replace('monossido di azoto', 'monossido').replace('diossido di azoto', 'diossido').replace(/ossido di manganese\(III\)|diossido di manganese/, 'ossido').replace(/ione .*\((I+)\)/, 'ione $1').replace('difluoruro di ossigeno', 'difluoruro').replace('acqua ossigenata', 'perossido').replace('ossido di diazoto', 'ossido').replace('tiosolfato (media)', 'tiosolfato').replace('diossido di zolfo', 'diossido'); S.scrivi(tn, q.a + 92, y, { b: 'middle', d: 12.5, c: '#cdd7f6' }); }
   if (l && !cop) { var ru = ruolo(st.el, s.v); if (ru !== 'due') S.scrivi(ru === 'oss' ? 'può solo scendere' : 'può solo salire', q.a + q.w - 10, y, { a: 'right', b: 'middle', d: 12.5, p: 600, c: ru === 'oss' ? CM : CP }); }
   return { i: i, y: y };
  });
  if (cop) { S.scrivi('?', l ? 600 : 330, q.b + q.h / 2, { a: 'center', b: 'middle', d: 54, p: 700, c: C.mu }); return; }
  var xa = l ? 484 : 280, ya = Y(A.v), yb = Y(D.v), col = P.ossida ? CO : CR; geo.xa = xa; geo.pa = [xa, ya]; geo.pb = [xa, yb]; S.riga(q.a + q.w, ya, xa, ya, 'rgba(255,210,74,.6)', 1.4, [4, 4]); S.riga(q.a + q.w, yb, xa, yb, 'rgba(60,207,142,.7)', 1.4, [4, 4]);
  if (P.d) {
   S.freccia(xa, ya + (yb > ya ? 13 : -13), xa, yb + (yb > ya ? -12 : 12), col, l ? 7 : 5, { punta: l ? 22 : 17 }); var i, n = P.per, ym = (ya + yb) / 2, sp = Math.min(l ? 26 : 21, Math.max(q.h * 0.62, Math.abs(yb - ya)) / n), re = l ? 10 : 8, y0 = L.limita(ym - (n - 1) * sp / 2, q.b, q.b + q.h - (n - 1) * sp), corsa = l ? 76 : 54;
   for (i = 0; i < n; i++) { var f = S.viva ? (S.t * 0.42 + i / n * 0.35) % 1 : 0.55, tr = P.ossida ? f : 1 - f, xe = xa + (l ? 26 : 20) + tr * corsa, al = S.viva ? Math.min(1, Math.min(f, 1 - f) * 7) : 1, ye = y0 + i * sp; if (n * sp > Math.abs(yb - ya)) ye = ym + (ye - ym); x.save(); x.globalAlpha = al; x.fillStyle = '#4a7dff'; x.strokeStyle = '#dfe8ff'; x.lineWidth = 1.2; x.beginPath(); x.arc(xe, ye, re, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(xe - re * 0.5, ye); x.lineTo(xe + re * 0.5, ye); x.stroke(); x.restore(); }
   var tx = l ? 612 : 280; if (l) { S.scrivi(P.ossida ? 'ossidazione' : 'riduzione', tx, ym - 34, { d: 20, p: 700, c: col === CR ? '#8ec2ff' : CO }); S.scrivi('ogni ' + st.el + ' ' + (P.ossida ? 'cede ' : 'acquista ') + P.per + ' e⁻', tx, ym - 8, { d: 16, p: 700 }); S.scrivi(P.atomi > 1 ? P.atomi + ' atomi: ' + P.tot + ' e⁻ in tutto' : 'n.o. da ' + sg(A.v) + ' a ' + sg(D.v), tx, ym + 16, { d: 14, c: '#cdd7f6' }); S.scrivi(K.bella(A.f) + ' è il ' + (P.ossida ? 'riducente' : 'ossidante'), tx, ym + 40, { d: 14, p: 600, c: '#dfe6ff' }); }
   else S.scrivi((P.ossida ? 'si ossida: cede ' : 'si riduce: prende ') + P.per + ' e⁻' + (P.atomi > 1 ? ' per atomo, ' + P.tot + ' in tutto' : ''), 210, 332, { a: 'center', d: 14, p: 700, c: P.ossida ? CO : '#8ec2ff' });
  } else if (B.modoOra === 'esplora') S.scrivi(l ? 'trascina la partenza e l’arrivo' : 'trascina', xa + 24, ya, { b: 'middle', d: 13, c: C.mu });
  var se = l ? semi(st.el, st.a, st.b) : null; if (se) { var ds = 14; while (ds > 12.2 && S.largo(se, { d: ds, p: 600 }) > 790) ds -= 0.4; S.scrivi(se, 410, 428, { a: 'center', d: ds, p: 600, c: '#dfe6ff' }); }
  [[xa, ya, CG, 'da'], [xa, yb, C1, 'a']].forEach(function (p) { x.save(); x.fillStyle = p[2]; x.strokeStyle = SCURO; x.lineWidth = 2; x.beginPath(); x.arc(p[0], p[1], l ? 13 : 12, 0, 7); x.fill(); x.stroke(); x.restore(); S.scrivi(p[3], p[0], p[1], { a: 'center', b: 'middle', d: 12.5, p: 700, c: SCURO }); });
 }

 S = L.scena({ nome: 'Numeri di ossidazione', file: 'numeri-di-ossidazione', larga: [820, 440], stretta: [420, 344], animata: true, riserva: 78, disegna: disegna,
  descrivi: function () {
   if (st.cop) return 'Risultato coperto: rispondi alla domanda.';
   if (st.e === 'coppie') { var s = st.s, t = tipo(s, st.v); return K.bella(s.f) + ', ' + s.nome + ': ' + (t === 's' ? 'coppie di legame in comune, ' + s.b.map(function (b) { return s.a[b[0]][0] + '–' + s.a[b[1]][0] + (b[2] > 1 ? (b[2] === 2 ? ' doppio' : ' triplo') : ''); }).join(', ') + '.' : { no: 'numeri di ossidazione: ', fc: 'cariche formali: ', due: 'numeri di ossidazione e cariche formali: ', mano: 'cariche con le coppie date a mano: ' }[t] + righe().map(function (r) { return r.el + (r.n > 1 ? ' (' + r.n + ' atomi)' : '') + ' ' + sg(r.c); }).join(', ') + '.'); }
   if (st.e === 'somma') { if (!st.c.ok) return 'Con le sole regole non si trova.'; var G = st.c.gruppi; return K.bella(st.f) + ': ' + G.map(function (k, i) { return k.n + ' ' + k.el + ' da ' + sf(i === G.length - 1 ? valX() : k.v); }).join(', ') + '. Somma ' + sg(geoSomma()) + ', deve fare ' + sg(st.c.q) + '.'; }
   var P = passaggio(st.el, st.a, st.b); return 'Scala dei numeri di ossidazione ' + ilDi(st.el) + '. Da ' + K.bella(P.da.f) + ', ' + sg(P.da.v) + ', a ' + K.bella(P.a.f) + ', ' + sg(P.a.v) + (P.d ? ': ' + (P.ossida ? 'si ossida e cede ' : 'si riduce e acquista ') + P.per + ' elettroni per atomo.' : '.');
  },
  maniglie: function () {
   if (st.cop) return []; var M = [], f = st.fz;
   if (st.e === 'coppie' && geo.leg) st.s.b.forEach(function (b, k) { var z = geo.leg[k]; if (!z) return; M.push({ id: 'b' + k, nome: 'Coppia ' + st.s.a[b[0]][0] + '–' + st.s.a[b[1]][0], x: z.x, y: z.y, r: 15, segno: 0, cursore: 'grab', dentro: function (X, Y) { var t = (X - z.mx) * z.ax + (Y - z.my) * z.ay, n = Math.abs(-(X - z.mx) * z.ay + (Y - z.my) * z.ax); return Math.abs(t) < z.F + 2 && n < 9 + b[2] * 6; },
    muovi: function (X, Y) { st.presa = k; st.pa[k] = st.pb[k] = L.limita(((X - z.mx) * z.ax + (Y - z.my) * z.ay) / z.h, -1, 1); }, fine: function () { if (st.presa !== k) return; st.presa = -1; var t = st.pa[k]; dai(k, t < -0.34 ? 'i' : t > 0.34 ? 'j' : 'd'); },
    passo: function (dx, dy) { var p = dx * z.ax + dy * z.ay, v = ['i', 'd', 'j'], i = st.v[k] === 's' ? 1 : v.indexOf(st.v[k]); if (Math.abs(p) < 0.1) p = dx - dy; dai(k, v[L.limita(i + (p > 0 ? 1 : -1), 0, 2)]); }, valore: function () { if (st.s.b[k] !== b) return ''; return { s: 'in comune', i: 'tutta a ' + st.s.a[b[0]][0], j: 'tutta a ' + st.s.a[b[1]][0], d: 'un elettrone per uno' }[st.v[k]]; } }); });
   if (st.e === 'somma' && st.c.ok && geo.p && !f.X) M.push({ id: 'X', nome: 'x', x: geo.p[0], y: geo.p[1], r: 24, segno: 9, verso: 'y', cursore: 'ns-resize', muovi: function (X, Y) { var A = geo.A; mettiX(Math.round(geo.hi - (Y - A.b) / A.h * (geo.hi - geo.lo)) - geo.noti); }, passo: function (dx, dy, big) { mettiX(st.X + (dx - dy) * (big ? 4 : 1)); }, valore: function () { return sf(valX()); } });
   if (st.e === 'scala' && geo.pa) { var vic = function (Y) { var b = 0, d = 1e9; geo.pil.forEach(function (p) { var e = Math.abs(p.y - Y); if (e < d) { d = e; b = p.i; } }); return b; }, n = SCALA[st.el].sp.length; [['a', 'Arrivo', geo.pb], ['da', 'Partenza', geo.pa]].forEach(function (k) { if (f[k[0]]) return; var prop = k[0] === 'da' ? 'a' : 'b'; M.push({ id: k[0], nome: k[1], x: k[2][0], y: k[2][1], r: 20, segno: 0, verso: 'y', cursore: 'ns-resize', muovi: function (X, Y) { mettiS(prop, vic(Y)); }, passo: function (dx, dy) { mettiS(prop, L.limita(st[prop] + (dx - dy > 0 ? 1 : -1), 0, n - 1)); }, valore: function () { var z = SCALA[st.el].sp[st[prop]]; return z ? K.bella(z.f) : ''; } }); }); if (st.a === st.b) M.reverse(); }
   return M;
  },
  clic: function (X, Y) { if (st.cop || st.e !== 'scala' || st.fz.a || !geo.pil) return; geo.pil.forEach(function (p) { if (X > geo.q.a && X < geo.q.a + geo.q.w && Math.abs(Y - p.y) < geo.q.ph / 2) mettiS('b', p.i); }); },
  daCapo: function () { if (B.modoOra !== 'esplora') { B.modo(B.modoOra); return; } vai(st.e, { s: st.s.id, f: st.f, el: st.el }); },
  passo: function () {} });
 B.sx.appendChild(S.el);
 var R1 = L.letture('abcd'.split('').map(function (k) { return { id: k, nome: k }; })); B.sx.appendChild(R1.el);
 function geoSomma() { var G = st.c.gruppi; return somma(G.slice(0, -1)).n + st.X; }
 function righe() { var s = st.s, R = [], k = {}; s.a.forEach(function (a, i) { var c = carica(s, st.v, i), e = restano(s, st.v, i), id = a[0] + '/' + e; if (k[id]) { k[id].n++; return; } k[id] = { el: a[0], n: 1, V: EL[a[0]][0], chi: EL[a[0]][1], e: e, c: c }; R.push(k[id]); }); return R; }
 function letture() {
  var c = st.cop, V;
  if (st.e === 'coppie') { var s = st.s, t = tipo(s, st.v), som = 0, ok = t !== 's', el = Object.keys(atomi(s)).filter(function (e) { return e !== 'H' && atomi(s)[e] > 1 && e !== 'O' && e !== 'F'; })[0]; s.a.forEach(function (a, i) { som += carica(s, st.v, i) || 0; }); V = [['Elettroni di valenza', String(s.a.reduce(function (z, a) { return z + EL[a[0]][0]; }, 0) - s.q), ''], ['Somma delle cariche', c || !ok ? null : sg(som), ''], ['Carica della specie', sg(s.q), ''], el ? ['N.o. medio di ' + el, c ? null : sf(medio(s, el)), ''] : null].filter(Boolean); }
  if (st.e === 'somma') { if (!st.c.ok) V = [['Carica', sg(st.c.q), '']]; else { var G = st.c.gruppi, I = G[G.length - 1]; V = [['Somma di quelli noti', c ? null : sg(somma(G.slice(0, -1)).n), ''], ['x = n.o. di ' + I.el, c ? null : sf(valX()), ''], ['Somma di tutti', c ? null : sg(geoSomma()), ''], ['Deve fare', sg(st.c.q), '']]; } }
  if (st.e === 'scala') { var P = passaggio(st.el, st.a, st.b); V = [['Partenza', c ? null : sg(P.da.v), ''], ['Arrivo', c ? null : sg(P.a.v), ''], [c ? 'Elettroni per atomo' : P.ossida ? 'Ceduti per atomo' : 'Acquistati per atomo', c ? null : String(P.per), 'e⁻'], [c ? 'In tutto' : 'In tutto (' + P.atomi + ' ' + st.el + ')', c ? null : String(P.tot), 'e⁻']]; }
  'abcd'.split('').forEach(function (k, i) { if (!V[i]) { R1.mostra(k, false); return; } R1.mostra(k, true); R1.nome(k, V[i][0]); R1.metti(k, V[i][1], '', V[i][2]); });
 }
 var tabEl = h('div'), metodoEl = h('div');
 function tabella() {
  if (st.e !== 'coppie') return; tabEl.innerHTML = ''; var t = tipo(st.s, st.v), T = h('table', { class: 'lb-t' }), R = righe(), nm = { s: 'Carica', no: 'N.o.', fc: 'Carica formale', due: 'N.o. e carica formale', mano: 'Carica' }[t];
  T.appendChild(h('caption', { class: 'lb-nt', style: 'text-align:left;caption-side:top', text: t === 's' ? 'Assegna le coppie per riempire la tabella.' : 'Carica = elettroni di valenza − elettroni che gli restano' })); T.appendChild(h('thead', {}, [h('tr', {}, ['Atomo', 'χ', 'Di valenza', 'Gli restano', nm].map(function (x) { return h('th', { scope: 'col', text: x }); }))]));
  T.appendChild(h('tbody', {}, R.map(function (r) { return h('tr', {}, [h('th', { scope: 'row', text: r.el + (r.n > 1 ? ' (' + r.n + ')' : '') }), h('td', { text: virg(r.chi) }), h('td', { text: String(r.V) }), h('td', { text: r.e === null ? '?' : String(r.e) }), h('td', { html: r.c === null ? '?' : '<b>' + sg(r.c) + '</b>' })]); }))); tabEl.appendChild(T);
 }
 function metodo() {
  var M; if (st.e === 'coppie') { var s = st.s, t = tipo(s, st.v), q = s.chi[0], i = q[0]; M = ['Scrivi la struttura di Lewis e conta gli elettroni di valenza di ogni atomo.', t === 'fc' ? 'Per la <b>carica formale</b> ogni legame si divide a metà.' : 'Per il <b>numero di ossidazione</b> ogni coppia di legame va tutta all’atomo più elettronegativo; tra atomi uguali si divide.', spiegaAtomo(s, t === 'fc' ? formaliDi(s) : noxDi(s), i), 'Controllo: la somma di tutti gli atomi deve dare la carica, ' + sg(s.q) + '.']; if (s.nota) M.push(s.nota); }
  if (st.e === 'somma') M = metodoSomma(st.c); if (st.e === 'scala') M = metodoScala(st.el, st.a, st.b); L.passi(metodoEl, M);
 }
 function aggiorna() { letture(); if (!st.cop) { tabella(); if (B.modoOra === 'esplora') metodo(); } S.ridisegna(); }
 var DOVE = { s: [0, 0], i: [-1, -1], j: [1, 1], d: [-1, 1] };
 function subito() { st.pa = st.v.map(function (v) { return DOVE[v][0]; }); st.pb = st.v.map(function (v) { return DOVE[v][1]; }); }
 function muovi() { var a = st.pa.slice(), b = st.pb.slice(), s = st.s; S.scivola(550, function (f) { if (st.s !== s || st.e !== 'coppie') return; st.v.forEach(function (v, k) { if (st.presa === k) return; st.pa[k] = a[k] + (DOVE[v][0] - a[k]) * f; st.pb[k] = b[k] + (DOVE[v][1] - b[k]) * f; }); }); }
 function dai(k, v) { st.v[k] = v; st.compito = null; if (cur.m) cur.m.metti({ s: 's', no: 'no', due: 'no', fc: 'fc', mano: '' }[tipo(st.s, st.v)]); aggiorna(); muovi(); }
 function dai2(m) { st.v = m === 'no' ? noxDi(st.s) : m === 'fc' ? formaliDi(st.s) : st.s.b.map(function () { return 's'; }); if (cur.m) cur.m.metti(m); aggiorna(); muovi(); }
 function mettiX(v) { st.libero = true; st.X = L.limita(v, geo.lo - geo.noti, geo.hi - geo.noti); if (cur.X) cur.X.metti(st.X); aggiorna(); }
 function mettiS(p, i) { if (st[p] === i) return; st[p] = i; st.compito = null; if (cur.a) { cur.a.metti(String(st.a)); cur.b.metti(String(st.b)); } aggiorna(); S.tocca(); }

 /* ----- comandi ----- */
 var boxC = h('div', { style: 'display:contents' }), pE = L.scelta({ nome: 'Che cosa guardi', riga: true, opzioni: [['coppie', 'Elettroni'], ['somma', 'Somma'], ['scala', 'Scala']], val: 'coppie', onch: function (e) { st.compito = null; vai(e, {}); } });
 function vai(e, q) {
  S.scivola();
  st.e = e; pE.metti(e); geo = {}; st.presa = -1; S.velocita = 1;
  if (e === 'coppie') { st.s = str(q.s || 'H2O'); st.v = st.s.b.map(function () { return 's'; }); if (q.dopo) st.v = q.dopo === 'fc' ? formaliDi(st.s) : noxDi(st.s); subito(); }
  if (e === 'somma') { st.f = q.f || 'K2Cr2O7'; st.c = conto(st.f); st.X = 0; st.libero = true; if (st.c.ok) { var G = st.c.gruppi, s0 = 0, lo = Math.min(0, st.c.q), hi = Math.max(0, st.c.q); G.forEach(function (k) { s0 += k.n * k.v.n / k.v.d; lo = Math.min(lo, s0); hi = Math.max(hi, s0); }); geo.lo = Math.round(lo - 3); geo.hi = Math.round(hi + 3); geo.noti = somma(G.slice(0, -1)).n; if (q.fatto || st.c.parti || st.c.elemento) st.X = Math.round(G[G.length - 1].v.n / G[G.length - 1].v.d * G[G.length - 1].n); } }
  if (e === 'scala') { st.el = q.el || 'N'; var n = SCALA[st.el].sp.length; st.a = q.a === undefined ? 0 : q.a; st.b = q.b === undefined ? n - 1 : q.b; }
  S.animabile(e === 'scala' && !st.cop); comandi(); aggiorna();
 }
 function apri(v) { var c = COMPITI.filter(function (q) { return q.id === v; })[0]; if (!c) return; vai(c.e, c); st.compito = c; comandi(); if (c.e === 'scala') S.tocca(); }
 var avviso = h('p', { class: 'lb-nt', role: 'status' });
 function comandi() {
  boxC.innerHTML = ''; cur = {}; var f = st.fz, A = [], lista = COMPITI.filter(function (c) { return c.e === st.e; }); if (!f.exp) A.push(pE.el); avviso.textContent = '';
  if (!f.exp && lista.length) { A.push(L.menu({ nome: 'Dati di un compito', opzioni: [['', 'nessuno']].concat(lista.map(function (c) { return [c.id, c.nome]; })), val: st.compito ? st.compito.id : '', onch: function (v) { if (v) apri(v); else { st.compito = null; vai(st.e, {}); } } }).el); if (st.compito) A.push(h('p', { class: 'lb-nt', text: st.compito.prova })); }
  if (st.e === 'coppie') {
   if (!f.s) A.push(L.menu({ nome: 'Specie', opzioni: GRUPPI.map(function (t, j) { return { gruppo: t, opzioni: STR.filter(function (s) { return s.gr === j; }).map(function (s) { return [s.id, K.bella(s.f) + ' (' + s.nome + ')']; }) }; }), val: st.s.id, onch: function (v) { st.compito = null; vai('coppie', { s: v }); } }).el);
   if (!f.auto) { cur.m = L.scelta({ nome: 'A chi vanno le coppie', opzioni: [['s', 'in comune'], ['fc', 'un elettrone per uno'], ['no', 'tutto al più elettronegativo']], val: { s: 's', no: 'no', due: 'no', fc: 'fc', mano: '' }[tipo(st.s, st.v)], onch: function (v) { dai2(v); } }); A.push(cur.m.el); }
  }
  if (st.e === 'somma') {
   if (!f.f) {
    A.push(L.menu({ nome: 'Specie', opzioni: [{ gruppo: 'Scritta da te', opzioni: [['', K.bella(st.f)]] }].concat(SPECIE.map(function (G) { return { gruppo: G.g, opzioni: G.l.map(function (x) { return [x, K.bella(x)]; }) }; })), val: SPECIE.some(function (G) { return G.l.indexOf(st.f) >= 0; }) ? st.f : '', onch: function (v) { if (v) { st.compito = null; vai('somma', { f: v }); } } }).el);
    var id = 'nx' + Math.floor(Math.random() * 1e6), cam = h('input', { type: 'text', id: id, class: 'lb-num', style: 'width:132px;text-align:left', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'es. SO4^2-' }), leggi = function () { var r = leggiFormula(cam.value); if (!r.ok) { avviso.textContent = r.motivo; return; } st.compito = null; vai('somma', { f: r.f }); }; cam.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); leggi(); } };
    A.push(h('div', { class: 'lb-riga' }, [h('label', { for: id, text: 'Oppure scrivila tu' }), cam, L.pulsante('Vai', leggi, { aria: 'Usa la formula scritta' })])); A.push(avviso);
   }
   if (st.c.ok && !f.X && !st.c.elemento) { var G = st.c.gruppi, I = G[G.length - 1]; cur.X = L.cursore({ nome: (I.n > 1 ? I.n + 'x' : 'x') + ', gradino di ' + I.el, min: geo.lo - geo.noti, max: geo.hi - geo.noti, passo: 1, val: st.X, testo: function (v) { return sg(v) + (I.n > 1 ? ' (x = ' + sf(K.fr(v, I.n)) + ')' : ''); }, onch: function (v) { mettiX(v); } }); A.push(cur.X.el); if (!f.auto) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Fai tornare la somma', function () { mettiX(st.c.q - geo.noti); }, { classe: 'pri' }), L.pulsante('Riparti da x = 0', function () { mettiX(0); })])); }
  }
  if (st.e === 'scala') {
   if (!f.el) A.push(L.menu({ nome: 'Elemento', opzioni: ORD.map(function (e) { return [e, NOMI[e]]; }), val: st.el, onch: function (v) { st.compito = null; vai('scala', { el: v }); S.tocca(); } }).el);
   var op = SCALA[st.el].sp.map(function (s, i) { return [String(i), K.bella(s.f) + ' (' + sg(s.v) + ')']; }); if (!f.da) { cur.a = L.menu({ nome: 'Partenza', opzioni: op, val: String(st.a), onch: function (v) { mettiS('a', +v); } }); A.push(cur.a.el); } if (!f.a) { cur.b = L.menu({ nome: 'Arrivo', opzioni: op, val: String(st.b), onch: function (v) { mettiS('b', +v); } }); A.push(cur.b.el); } if (!cur.a || !cur.b) { cur.a = cur.a || { metti: function () {} }; cur.b = cur.b || { metti: function () {} }; }
   if (!f.auto) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Inverti il verso', function () { var t = st.a; st.a = st.b; st.b = t; cur.a.metti(String(st.a)); cur.b.metti(String(st.b)); st.compito = null; aggiorna(); S.tocca(); }, { classe: 'pri' })]));
  }
  if (A.length) boxC.appendChild(L.gruppo(null, A)); if (st.e === 'coppie' && !f.tab) boxC.appendChild(L.gruppo('Il conto di ogni atomo', [tabEl])); if (f.metodo) return; boxC.appendChild(L.gruppo('Come si fa nel compito', [metodoEl], { chiuso: false }));
  boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: {
   coppie: 'Palline <b>gialle</b> = elettroni di legame, <b>azzurre</b> = doppietti liberi. Il numero accanto all’atomo è la sua carica con le coppie messe così: <b>elettroni di valenza meno elettroni che gli restano</b>. Il numero di ossidazione è un conto, non una carica vera: solo negli ioni di un atomo solo le due cose coincidono. La figura è piatta: le forme vere sono nel Blocco 2.',
   somma: 'Si parte da 0 e ogni atomo fa un gradino: in su se il suo n.o. è positivo, in giù se è negativo. L’ultimo gradino, quello <b>giallo</b>, è l’incognita: deve portarti sulla linea verde, cioè sulla <b>carica</b> della specie. Se gli atomi cercati sono più di uno il gradino si divide in parti uguali: per questo escono valori medi come −8/3.',
   scala: 'In alto il n.o. massimo, uguale agli elettroni di valenza (il numero del gruppo): da lì si può solo scendere, quindi la specie fa <b>solo da ossidante</b>. In basso il minimo, con il guscio pieno: si può solo salire, <b>solo riducente</b>. Quelle in mezzo fanno tutte e due le cose e possono anche <b>disproporzionarsi</b>.' + (SCALA[st.el].comune ? ' Per ' + (st.el === 'Fe' ? 'il ferro sono segnati solo i valori comuni.' : 'l’ossigeno la regola del gruppo non vale: +2 si vede solo con il fluoro.') : '') }[st.e] })], { chiuso: true }));
 }

 /* ----- modi ----- */
 function prepara(e, q, f) { return function () { st.fz = f; f.exp = f.metodo = 1; st.compito = null; vai(e, q); }; }
 function dimmi() { return st.s.a.map(function (a, i) { return carica(st.s, st.v, i); }); }
 var SFIDE = [
  { nome: 'Due ossigeni alla pari', testo: 'Nell’<b>acqua ossigenata</b> trascina <b>ogni coppia</b> dove va messa per avere i <b>numeri di ossidazione</b>.', prepara: prepara('coppie', { s: 'H2O2' }, { s: 1, auto: 1, tab: 1 }), verifica: function () { var t = tipo(st.s, st.v); return { ok: t === 'no', testo: t === 's' ? 'Ci sono ancora coppie in comune.' : t === 'no' ? 'O −1, H +1.' : 'Guarda bene il legame O–O e chi tira di più tra O e H.' }; }, aiuto: 'O batte H: le coppie O–H vanno a O. Tra due O nessuno vince: lascia la coppia a metà.', mostra: function () { dai2('no'); }, spiega: 'Ogni O ha 7 elettroni invece di 6: vale −1. È quello che succede in tutti i perossidi.' },
  { nome: 'Il monossido che inganna', testo: 'In <b>CO</b> sistema le coppie in modo da leggere le <b>cariche formali</b> (C −1, O +1).', prepara: prepara('coppie', { s: 'CO' }, { s: 1, auto: 1, tab: 1 }), verifica: function () { var t = tipo(st.s, st.v), c = dimmi(); return { ok: t === 'fc', testo: t === 's' ? 'Le coppie sono ancora in comune.' : 'Adesso C ' + sg(c[0]) + ' e O ' + sg(c[1]) + '.' }; }, aiuto: 'Per la carica formale le coppie si dividono: un elettrone per uno. Lascia le coppie al centro.', mostra: function () { dai2('fc'); }, spiega: 'Tre coppie divise: a C restano 5 elettroni (4 − 5 = −1), a O altri 5 (6 − 5 = +1). Con il numero di ossidazione i segni si rovesciano: C +2, O −2.' },
  { nome: 'Carbonio a zero', testo: 'Trova un <b>composto</b> in cui <b>un carbonio</b> ha numero di ossidazione <b>0</b> e fai vedere i numeri di ossidazione.', prepara: prepara('coppie', { s: 'CH4' }, {}), verifica: function () { var t = tipo(st.s, st.v), c = dimmi(), v = st.s.a.some(function (a, i) { return a[0] === 'C' && c[i] === 0; }); return { ok: v && (t === 'no' || t === 'due'), testo: t !== 'no' && t !== 'due' ? 'Prima dai ogni coppia al più elettronegativo.' : v ? K.bella(st.s.f) + ': eccolo.' : 'Qui i carboni valgono ' + st.s.a.map(function (a, i) { return a[0] === 'C' ? sg(c[i]) : ''; }).filter(Boolean).join(', ') + '.' }; }, aiuto: 'Gli H danno elettroni al carbonio, gli O glieli tolgono: cerca un pareggio. Oppure un C legato solo ad altri C.', mostra: function () { vai('coppie', { s: 'CH2O' }); dai2('no'); }, spiega: 'Nella formaldeide due H danno 2 elettroni e un O ne toglie 2. Nel neopentano il carbonio centrale ha intorno solo carboni.' },
  { nome: 'Dicromato', testo: 'Trascina l’ultimo gradino di <b>Cr₂O₇²⁻</b> finché la somma torna.', prepara: prepara('somma', { f: 'Cr2O7^2-' }, { f: 1, auto: 1 }), verifica: function () { var t = geoSomma(); return { ok: t === st.c.q, testo: 'La somma è ' + sg(t) + ', deve fare ' + sg(st.c.q) + '.' }; }, aiuto: 'Sette O fanno −14 e bisogna arrivare a −2, non a zero.', mostra: function () { mettiX(12); }, spiega: '−14 + 2x = −2: 2x = +12, x = +6. Chi dimentica la carica dello ione trova +7.' },
  { nome: 'Un numero con la frazione', testo: 'Il <b>propano</b> è C₃H₈. Trova il n.o. <b>medio</b> del carbonio.', prepara: prepara('somma', { f: 'C3H8' }, { f: 1, auto: 1 }), verifica: function () { var t = geoSomma(); return { ok: t === 0, testo: 'Con x = ' + sf(valX()) + ' la somma è ' + sg(t) + '.' }; }, aiuto: 'Otto H fanno +8: i tre carboni insieme devono fare −8.', mostra: function () { mettiX(-8); }, spiega: 'x = −8/3. Nessun carbonio vale davvero −8/3: sono −3, −2 e −3.' },
  { nome: 'Otto elettroni', testo: 'Fai <b>cedere 8 elettroni</b> a un atomo di <b>carbonio</b>.', prepara: prepara('scala', { el: 'C', a: 3, b: 4 }, { el: 1, auto: 1 }), verifica: function () { var P = passaggio(st.el, st.a, st.b); return { ok: P.d === 8, testo: P.d > 0 ? 'Ne cede ' + P.d + '.' : P.d < 0 ? 'Così ne acquista ' + P.per + '.' : 'Partenza e arrivo sono uguali.' }; }, aiuto: 'Serve il salto più grande possibile, dal basso verso l’alto.', mostra: function () { mettiS('a', 0); mettiS('b', 6); }, spiega: 'Da CH₄ (−4) a CO₂ (+4): è quello che succede quando brucia il metano.' },
  { nome: 'Solo ossidante', testo: 'Metti la <b>partenza</b> sulla specie del <b>manganese</b> che può fare <b>solo da ossidante</b>, e falla arrivare a <b>Mn²⁺</b>.', prepara: prepara('scala', { el: 'Mn', a: 3, b: 0 }, { el: 1, auto: 1 }), verifica: function () { var P = passaggio(st.el, st.a, st.b); return { ok: P.da.f === 'MnO4^-' && P.a.f === 'Mn^2+', testo: K.bella(P.da.f) + ' → ' + K.bella(P.a.f) + ': n.o. da ' + sg(P.da.v) + ' a ' + sg(P.a.v) + '.' }; }, aiuto: 'Il manganese ha 7 elettroni di valenza: cerca il gradino più alto.', mostra: function () { mettiS('a', 5); mettiS('b', 1); }, spiega: 'MnO₄⁻ ha Mn +7: non può salire oltre. Arrivando a Mn²⁺ acquista 5 elettroni, come nel problema 3.6.' },
  { nome: 'Sei in tutto', testo: 'Con il <b>cromo</b>: parti dal <b>dicromato</b> e scegli l’arrivo in modo che una unità di Cr₂O₇²⁻ prenda <b>6 elettroni in tutto</b>.', prepara: prepara('scala', { el: 'Cr', a: 3, b: 0 }, { el: 1, da: 1, auto: 1 }), verifica: function () { var P = passaggio(st.el, st.a, st.b); return { ok: P.tot === 6 && !P.ossida, testo: P.per + ' per atomo, ' + P.tot + ' in tutto.' }; }, aiuto: 'I cromi sono due: 6 in tutto vuol dire 3 per ciascuno.', mostra: function () { mettiS('b', 2); }, spiega: 'Cr₂O₇²⁻ + 14 H⁺ + 6 e⁻ → 2 Cr³⁺ + 7 H₂O: è la semireazione dei problemi con il dicromato.' }
 ];
 var modi = L.guida(B, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = false; st.fz = {}; st.compito = null; }, esplora: function () { vai('coppie', {}); },
  copri: function (q) { st.cop = true; st.fz = { exp: 1, metodo: 1 }; vai(q.e, { s: q.s, f: q.f, el: q.el, a: q.a, b: q.b }); boxC.innerHTML = ''; S.ridisegna(); },
  scopri: function (q) { st.cop = false; S.animabile(st.e === 'scala'); if (st.e === 'coppie') { boxC.appendChild(L.gruppo('Il conto di ogni atomo', [tabEl])); dai2(q.dopo || 'no'); } if (st.e === 'somma' && st.c.ok) { mettiX(st.c.q - geo.noti); } if (st.e === 'scala') { if (q.tipo === 'solo') st.b = st.a ? st.a - 1 : 1; aggiorna(); S.fermata = false; S.tocca(); } } });
 B.dx.appendChild(boxC); if (dati && COMPITI.some(function (c) { return c.id === dati; })) apri(dati); else vai('coppie', {});
 return { S: S, st: st, B: B };
}
g.B3LAB = g.B3LAB || {};
g.B3LAB.nox = { mount: mount, _core: { EL: EL, STR: STR, str: str, atomi: atomi, regola: regola, noxDi: noxDi, formaliDi: formaliDi, restano: restano, carica: carica, tipo: tipo, medio: medio, SPECIE: SPECIE, leggiFormula: leggiFormula, conto: conto, somma: somma, metodoSomma: metodoSomma, SCALA: SCALA, ORD: ORD, ruolo: ruolo, passaggio: passaggio, semi: semi, metodoScala: metodoScala, COMPITI: COMPITI, TIPI: TIPI, domanda: domanda, sg: sg, sf: sf } };
if (typeof module !== 'undefined') module.exports = g.B3LAB.nox;
})(typeof window !== 'undefined' ? window : globalThis);
