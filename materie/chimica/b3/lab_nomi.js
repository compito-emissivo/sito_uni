/* Laboratorio "Nomi e formule" · Chimica, Blocco 3 (B3LAB.nomi).
 * Tre esperimenti, con le regole delle slide 8 della docente (p. 3–16):
 *  ioni      cationi e anioni sono mattoncini alti quanto la loro carica: il composto è neutro quando le due colonne sono alte uguali;
 *  ossigeni  ogni O in più alza di 2 il n.o. dell'atomo centrale (e cambia il nome), ogni H⁺ cambia solo la carica;
 *  molecole  i prefissi contano gli atomi, il numero romano è il numero di ossidazione.
 * Nomi: doc = forma dei compiti, radice-ato + n.o. (solfato(IV)); trad = tradizionale (solfito); pre = con i prefissi.
 * Parte pura in _core, provata in tests/lab_nomi_b3_test.js con tabelle scritte a mano. */
(function (g) {
'use strict';
var L = g.Lab || {}, K = g.ChimicaB3; if (!K && typeof require !== 'undefined') { require('./core.js'); K = g.ChimicaB3; }
var ROM = K.ROM, MENO = '−', PREF = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'esa', 'epta', 'octa', 'nona', 'deca'];
function sg(v) { return v > 0 ? '+' + v : v < 0 ? MENO + (-v) : '0'; }
function scegli(l, r) { return l[Math.floor(r() * l.length)]; }
function mischia(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
/* prefisso + parola: mono, tetra, penta… perdono la vocale davanti a "ossido" (monossido, pentossido), come nelle slide */
function pref(n, w, mono) { var p = n === 1 ? (mono ? 'mono' : '') : PREF[n] || n + '-'; if (/[ao]$/.test(p) && /^o/.test(w)) p = p.slice(0, -1); return p + w; }

/* ================================================================ ioni ================================================================ */
var CAT = K.CATIONI.concat([{ f: 'Mn', q: 2, n: 'manganese', t: 'manganoso', piu: true }]).map(function (c) { return { id: c.f + (c.piu || K.multiValente(c) ? c.q : ''), f: c.f, q: c.q, n: c.n, t: c.t, poli: !!c.poli, piu: !!c.piu || K.multiValente(c) }; });
/* gli anioni della slide 7, più quelli della slide 5 e del foglio 8 bis; no = n.o. dell'atomo centrale, r = radice */
var ALTRI = [
 { f: 'N', q: -3, s: 'nitruro', t: 'nitruro' }, { f: 'H', q: -1, s: 'idruro', t: 'idruro' }, { f: 'O2', q: -2, s: 'perossido', t: 'perossido', poli: true },
 { f: 'HPO4', q: -2, s: 'idrogenofosfato(V)', t: 'idrogenofosfato', i: 'idrogenotetraossofosfato(V)', poli: true }, { f: 'H2PO4', q: -1, s: 'diidrogenofosfato(V)', t: 'diidrogenofosfato', i: 'diidrogenotetraossofosfato(V)', poli: true }
];
var CON_NO = { MnO4: ['manganato(VII)', 'tetraossomanganato(VII)'], CrO4: ['cromato(VI)', 'tetraossocromato(VI)'], Cr2O7: ['dicromato(VI)', 'eptaossodicromato(VI)'] };
var AN = K.ANIONI.concat(ALTRI).map(function (a) { var z = CON_NO[a.f], s = a.s || z[0], m = /\((\w+)\)$/.exec(s), h = /^H(\d?)(?=[A-Z])/.exec(a.f); return { id: a.f, f: a.f, q: a.q, doc: s, trad: a.t, pre: a.i || (z && z[1]) || null, poli: !!a.poli, no: m ? ROM.indexOf(m[1]) : null, r: m ? s.replace(/^(di)?(idrogeno)?/, function (x, d, i) { return i ? '' : x; }).replace(/ato\(.*$/, '') : null, h: h ? +(h[1] || 1) : 0 }; });
var GRUPPI = [['Un atomo solo (-uro, ossido)', 'F Cl Br I S N H O'], ['Con l’ossigeno (-ato, -ito)', 'CO3 NO2 NO3 SO3 SO4 PO4 ClO ClO2 ClO3 ClO4'], ['Con ancora qualche H', 'HCO3 HSO3 HSO4 HPO4 H2PO4 HS'], ['Da sapere a memoria', 'OH CN O2 CrO4 Cr2O7 MnO4']].map(function (g) { return { g: g[0], l: g[1].split(' ') }; });
/* chi si confonde con chi: stesso elemento */
var PARENTI = { S: 'S SO3 SO4 HS HSO3 HSO4', N: 'N NO2 NO3', Cl: 'Cl ClO ClO2 ClO3 ClO4', C: 'CO3 HCO3 CN', P: 'PO4 HPO4 H2PO4', O: 'O OH O2', Cr: 'CrO4 Cr2O7' };
function cat(id) { return CAT.filter(function (c) { return c.id === id; })[0]; }
function an(id) { return AN.filter(function (a) { return a.id === id; })[0]; }
function parenti(a) { var k, l = []; for (k in PARENTI) if (PARENTI[k].split(' ').indexOf(a.id) >= 0) l = PARENTI[k].split(' '); return l.filter(function (x) { return x !== a.id; }).map(an); }
function altriStati(c) { return CAT.filter(function (x) { return x.f === c.f && x.q !== c.q; }); }
function car(q) { return '^' + (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-'); }
function ione(x) { return x.f + car(x.q); } // Fe^3+, SO4^2-
/* Na⁺ con Cl⁻… sali e composti comuni: solo questi finiscono nelle domande. Le altre coppie si possono provare, con un avviso */
var COMUNI = { F: 'Na K Li Ag NH4 Mg Ca Ba Zn Al Fe2 Fe3 Cu2 Pb2 Sn2 Sn4 Co2 Cr3', Cl: 'Na K Li Ag NH4 Mg Ca Ba Zn Al Fe2 Fe3 Cu1 Cu2 Pb2 Sn2 Sn4 Co2 Cr2 Cr3 Mn2', Br: 'Na K Li Ag NH4 Mg Ca Ba Zn Al Fe2 Fe3 Cu1 Cu2 Pb2 Sn2 Sn4 Co2 Cr3', I: 'Na K Li Ag NH4 Mg Ca Ba Zn Al Fe2 Cu1 Pb2 Sn2 Sn4 Co2',
 S: 'Na K Li Ag NH4 Mg Ca Ba Zn Al Fe2 Cu1 Cu2 Pb2 Sn2 Sn4 Co2 Cr3 Mn2', N: 'Li Mg Ca Ba Al', H: 'Li Na K Mg Ca Ba', O: 'Na K Li Ag Mg Ca Ba Zn Al Fe2 Fe3 Cu1 Cu2 Pb2 Pb4 Sn2 Sn4 Co2 Co3 Cr3 Mn2', O2: 'Li Na K Mg Ca Ba', OH: 'Na K Li Mg Ca Ba Zn Al Fe2 Fe3 Cu2 Pb2 Sn2 Co2 Cr3 Mn2', CN: 'Na K Ag Zn Cu1', HS: 'Na K NH4',
 CO3: 'Na K Li Ag NH4 Mg Ca Ba Zn Fe2 Cu2 Pb2 Co2 Mn2', HCO3: 'Na K NH4 Ca Mg', NO2: 'Na K Li Ag NH4 Ba Ca', NO3: 'Na K Li Ag NH4 Mg Ca Ba Zn Al Fe2 Fe3 Cu2 Pb2 Co2 Cr3 Mn2', SO3: 'Na K NH4 Mg Ca Ba Zn Ag Pb2 Cu2', HSO3: 'Na K NH4 Ca', SO4: 'Na K Li Ag NH4 Mg Ca Ba Zn Al Fe2 Fe3 Cu2 Pb2 Sn2 Co2 Cr2 Cr3 Mn2', HSO4: 'Na K NH4',
 PO4: 'Na K Li Ag NH4 Mg Ca Ba Zn Al Fe2 Fe3 Cu2 Pb2 Co2 Cr3', HPO4: 'Na K NH4 Mg Ca', H2PO4: 'Na K NH4 Ca', ClO: 'Na K Li Ca', ClO2: 'Na K', ClO3: 'Na K Ba Ca Ag Mg', ClO4: 'Na K Li NH4 Mg Ba Ag Ca', MnO4: 'Na K Ba Ca', CrO4: 'Na K Ba Ca Pb2 Ag NH4 Zn', Cr2O7: 'Na K NH4 Ag' };
function comune(c, a) { return COMUNI[a.id].split(' ').indexOf(c.id) >= 0; }
function indici(c, a) { return K.indici(c, a); }
function pezzo(x, n) { return n === 1 ? x.f : (x.poli ? '(' + x.f + ')' : x.f) + n; }
function formula(c, a, nc, na) { var k = nc ? [nc, na] : indici(c, a); return pezzo(c, k[0]) + pezzo(a, k[1]); }
function nomeCat(c) { return c.piu ? c.n + '(' + ROM[c.q] + ')' : c.n; }
/* i nomi del sale; pre c'è per i composti binari e per gli ossoanioni (slide 9 e 16) */
function nomi(c, a) {
 var k = indici(c, a), bin = !a.poli && !c.poli, o = { doc: a.doc + ' di ' + nomeCat(c), trad: c.t ? a.trad + ' ' + c.t : a.trad + ' di ' + c.n, pre: null };
 if (bin) o.pre = pref(k[1], a.trad, c.piu) + ' di ' + pref(k[0], c.n); else if (a.pre) o.pre = a.pre + ' di ' + pref(k[0], c.n);
 return o;
}
/* che cosa manca alle due colonne: d = cariche + meno cariche − */
function stato(c, a, nc, na) { var k = indici(c, a), p = c.q * nc, m = -a.q * na; return { p: p, m: m, d: p - m, neutro: p === m, volte: p === m ? nc / k[0] : 0, k: k, f: formula(c, a, nc, na) }; }
function avvisi(c, a) {
 if (comune(c, a)) return ''; var u = { O2: 'I perossidi li formano i metalli dei gruppi 1 e 2 (e l’idrogeno, in H₂O₂).', H: 'Gli idruri ionici li formano i metalli dei gruppi 1 e 2.', N: 'Pochi metalli danno un nitruro semplice come questo.' }[a.id]; if (u) return u;
 if (c.id === 'NH4' && a.id === 'OH') return 'NH₄OH sta nelle slide, ma in acqua è quasi tutto NH₃ + H₂O.'; if (c.id === 'NH4' && a.id === 'O') return 'Sulla carta torna, ma questo composto non esiste: lo ione ossido strappa H⁺ all’ammonio.';
 return 'Sulla carta torna e il nome si fa allo stesso modo, ma è un composto raro o instabile.';
}
/* dal nome allo ione: la carica della famiglia si sa a memoria, gli ossigeni si contano */
function perIone(a) {
 var b = K.bella(ione(a)); if (a.no === null) return a.id === 'O2' ? 'Perossido = O₂²⁻: i due O restano legati e valgono −1 ciascuno.' : a.poli ? cap(a.doc) + ' = ' + b + ', da sapere a memoria.' : cap(a.doc) + ' = ' + b + ': un atomo solo, ' + (a.id === 'O' ? 'è l’eccezione che non finisce in -uro.' : 'per questo finisce in -uro.');
 if (/^(CrO4|Cr2O7|MnO4)$/.test(a.id)) return cap(a.trad) + ' = ' + b + ', da sapere a memoria (' + (a.id === 'MnO4' ? 'Mn' : 'Cr') + ' ' + sg(a.no) + ').';
 var f = FAM[Object.keys(FAM).filter(function (e) { return a.f.replace(/^H\d?/, '').indexOf(e) === 0 && (e !== 'C' || a.f.indexOf('Cl') < 0); })[0]], n = (a.no + f.q) / 2, t = cap(f.r + 'ato(' + ROM[a.no] + ')') + ': ' + f.el + ' vale ' + sg(a.no) + '. Questa famiglia ha carica ' + sg(-f.q) + ', quindi gli O sono (' + a.no + ' + ' + f.q + ') / 2 = <b>' + n + '</b>: ' + K.bella(f.el + 'O' + (n > 1 ? n : '') + car(-f.q));
 return t + (a.h ? '; con ' + (a.h > 1 ? a.h : 'un') + ' H⁺ diventa ' + b + '.' : '.');
}
function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function metodoIoni(c, a) {
 var k = indici(c, a), m = K.lcm(c.q, -a.q), N = nomi(c, a), B = K.bella, r = [perIone(a), cap(nomeCat(c)) + ' = ' + B(ione(c)) + (c.piu ? ': per il metallo il numero romano è la carica.' : c.poli ? ': il catione poliatomico da sapere.' : ': ha una carica sola, quindi niente numero romano.')];
 r.push(k[0] === 1 && k[1] === 1 ? 'Le cariche sono uguali e opposte: basta <b>uno</b> ione per parte.' : 'Il minimo comune multiplo di ' + c.q + ' e ' + -a.q + ' è ' + m + ': servono ' + m + '/' + c.q + ' = <b>' + k[0] + '</b> ' + B(ione(c)) + ' e ' + m + '/' + -a.q + ' = <b>' + k[1] + '</b> ' + B(ione(a)) + '.');
 r.push('Formula: <b>' + B(formula(c, a)) + '</b>' + ((k[1] > 1 && a.poli) || (k[0] > 1 && c.poli) ? ', con le parentesi perché lo ione di più atomi è preso più volte' : '') + '. Nome: ' + N.doc + (N.trad !== N.doc ? ' (' + N.trad + ')' : '') + '.');
 return r;
}

/* ================================================================ ossigeni e desinenze ================================================================ */
/* q = carica (senza segno) dell'anione; righe = [ossigeni, nome tradizionale, aggettivo dell'acido, anidride]; val = elettroni di valenza (n.o. massimo) */
var FAM = {
 Cl: { el: 'Cl', nome: 'cloro', q: 1, r: 'clor', val: 7, righe: [[0, 'cloruro', 'cloridrico'], [1, 'ipoclorito', 'ipocloroso', 'Cl2O'], [2, 'clorito', 'cloroso', 'Cl2O3'], [3, 'clorato', 'clorico', 'Cl2O5'], [4, 'perclorato', 'perclorico', 'Cl2O7']] },
 S: { el: 'S', nome: 'zolfo', q: 2, r: 'solf', val: 6, righe: [[0, 'solfuro', 'solfidrico'], [3, 'solfito', 'solforoso', 'SO2'], [4, 'solfato', 'solforico', 'SO3']] },
 N: { el: 'N', nome: 'azoto', q: 1, r: 'nitr', val: 5, righe: [[2, 'nitrito', 'nitroso', 'N2O3'], [3, 'nitrato', 'nitrico', 'N2O5']] },
 C: { el: 'C', nome: 'carbonio', q: 2, r: 'carbon', val: 4, righe: [[3, 'carbonato', 'carbonico', 'CO2']] },
 P: { el: 'P', nome: 'fosforo', q: 3, r: 'fosf', val: 5, righe: [[4, 'fosfato', 'fosforico', 'P2O5']] }
};
var ORD = ['Cl', 'S', 'N', 'C', 'P'];
function riga(el, o) { return FAM[el].righe.filter(function (r) { return r[0] === o; })[0]; }
/* specie(el, ossigeni, H⁺ aggiunti) → {f, q, no, doc, trad, acido} oppure null se la coppia non è tra gli ioni da sapere */
function specie(el, o, h) {
 var F = FAM[el], r = riga(el, o); if (!r || h < 0 || h > F.q) return null;
 var q = h - F.q, no = 2 * o - F.q, corpo = (h ? 'H' + (h > 1 ? h : '') : '') + el + (o ? 'O' + (o > 1 ? o : '') : ''), id = ['', 'idrogeno', 'diidrogeno'][h] || '', base = o ? F.r + 'ato(' + ROM[no] + ')' : F.r + 'uro', S = { el: el, o: o, h: h, f: corpo + (q ? car(q) : ''), corpo: corpo, q: q, no: no, acido: !q };
 if (q) { S.doc = id + base; S.trad = h === 0 ? r[1] : o === 0 || F.q === 3 ? id + r[1] : 'bi' + r[1]; }
 else { S.doc = base + ' di ' + (o || h === 1 ? 'idrogeno' : 'diidrogeno'); S.trad = 'acido ' + (el === 'P' ? '(orto)' : '') + r[2]; }
 S.agg = r[2]; S.anione = r[1]; S.anidride = r[3] || null; return S;
}
function femm(agg) { return agg.replace(/o$/, 'a'); }
/* anidride + acqua → acido, con i coefficienti trovati da ChimicaB3 */
function catena(el, o) { var S = specie(el, o, FAM[el].q); if (!S.anidride) return null; var b = K.bilancia([S.anidride, 'H2O'], [S.corpo]); return { an: S.anidride, eq: K.bellaEq(b), nome: 'anidride ' + femm(S.agg), acido: S.trad, anione: S.anione }; }
/* perché non si può andare oltre: il n.o. non supera gli elettroni di valenza */
function perche(el, o) {
 var F = FAM[el], no = 2 * o - F.q, f = K.bella(el + (o ? 'O' + (o > 1 ? o : '') : '') + car(-F.q));
 if (no > F.val) return f + ' avrebbe ' + el + ' ' + sg(no) + ', ma ' + (el === 'S' ? 'lo ' : 'l’'.slice(0, /^[aeiou]/.test(F.nome) ? 2 : 0) || 'il ') + F.nome + ' ha solo ' + F.val + ' elettroni di valenza: ci si ferma a ' + sg(F.val) + '.';
 return f + ' non è uno ione che si incontra: ' + (el === 'S' ? 'lo ' : /^[aeiou]/.test(F.nome) ? 'l’' : 'il ') + F.nome + ' passa ad altri valori.';
}
function metodoOssi(S) {
 var F = FAM[S.el], r = [], A = specie(S.el, S.o, 0), H = S.h ? ' + ' + (S.h > 1 ? S.h + '·' : '') + '(+1)' : '';
 r.push('Conta: ' + (S.o ? (S.o > 1 ? S.o + '·' : '') + '(−2) + ' : '') + 'x' + H + ' = ' + sg(S.q) + ', quindi ' + S.el + ' vale <b>' + sg(S.no) + '</b>.');
 r.push(S.o ? 'Forma dei compiti: radice + -ato + il numero romano: <b>' + A.doc + '</b>.' : 'Nessun ossigeno: il nome finisce in <b>-uro</b> e non serve il numero romano.');
 if (S.o) r.push('Tradizionale: ' + (F.righe.filter(function (z) { return z[0]; }).length === 1 ? 'c’è un solo valore comune, -ato' : S.el === 'Cl' ? 'dal meno ossigenato al più ossigenato ipo-…-ito, -ito, -ato, per-…-ato' : 'con meno O -ito, con più O -ato') + ': <b>' + A.trad + '</b>.');
 r.push(S.h === 0 ? 'Aggiungi un H⁺ alla volta: la carica sale di 1, il numero di ossidazione di ' + S.el + ' <b>non cambia</b>.' : S.q ? 'Con ' + (S.h > 1 ? S.h : 'un') + ' H⁺ il nome prende davanti ' + (S.h > 1 ? 'di' : '') + 'idrogeno-: <b>' + S.doc + '</b>' + (S.trad !== S.doc && S.trad.indexOf('bi') === 0 ? ' (' + S.trad + ')' : '') + '.' : 'Con tutti gli H⁺ la carica è 0 ed è un acido: ' + (S.o ? '-ito diventa -oso, -ato diventa -ico' : '-uro diventa -idrico') + ', <b>' + S.trad + '</b>.');
 return r;
}

/* ================================================================ molecole: prefissi e numero romano ================================================================ */
/* z = carica di riferimento del secondo elemento; c = [quanti del primo, quanti del secondo, nome tradizionale o '', nota] */
var MOL = {
 NO: { a: 'N', b: 'O', z: 2, val: 5, nome: 'azoto e ossigeno', c: [[2, 1, 'protossido di azoto'], [1, 1, 'ossido nitrico'], [2, 3, 'anidride nitrosa'], [1, 2, 'ipoazotide'], [2, 4, 'ipoazotide (dimero)', 'È NO₂ in coppia: stesso numero romano, nomi con i prefissi diversi.'], [2, 5, 'anidride nitrica']] },
 CO: { a: 'C', b: 'O', z: 2, val: 4, nome: 'carbonio e ossigeno', c: [[1, 1, 'ossido di carbonio'], [1, 2, 'anidride carbonica']] },
 SO: { a: 'S', b: 'O', z: 2, val: 6, nome: 'zolfo e ossigeno', c: [[1, 2, 'anidride solforosa'], [1, 3, 'anidride solforica']] },
 ClO: { a: 'Cl', b: 'O', z: 2, val: 7, nome: 'cloro e ossigeno', c: [[2, 1, 'anidride ipoclorosa'], [2, 3, 'anidride clorosa'], [1, 2, 'biossido di cloro'], [2, 5, 'anidride clorica', 'Sta nelle tabelle per il nome: nessuno l’ha mai isolata.'], [2, 7, 'anidride perclorica']] },
 PO: { a: 'P', b: 'O', z: 2, val: 5, nome: 'fosforo e ossigeno', c: [[2, 3, 'anidride fosforosa', 'La molecola vera è il doppio, P₄O₆: si scrive la formula minima.'], [2, 5, 'anidride fosforica', 'La molecola vera è il doppio, P₄O₁₀: si scrive la formula minima.']] },
 PCl: { a: 'P', b: 'Cl', z: 1, val: 5, nome: 'fosforo e cloro', c: [[1, 3, ''], [1, 5, '']] },
 SF: { a: 'S', b: 'F', z: 1, val: 6, nome: 'zolfo e fluoro', c: [[1, 4, ''], [1, 6, '']] },
 CCl: { a: 'C', b: 'Cl', z: 1, val: 4, nome: 'carbonio e cloro', c: [[1, 4, '']] }
};
var ORDM = ['NO', 'CO', 'SO', 'ClO', 'PO', 'PCl', 'SF', 'CCl'], URO = { O: 'ossido', Cl: 'cloruro', F: 'fluoruro' };
function sigla(a, na, b, nb) { return a + (na > 1 ? na : '') + b + (nb > 1 ? nb : ''); }
function binario(m, na, nb) {
 var M = MOL[m], c = M.c.filter(function (x) { return x[0] === na && x[1] === nb; })[0], no = K.fr(M.z * nb, na), A = K.NOME_EL[M.a], B = URO[M.b], r = { m: m, na: na, nb: nb, f: sigla(M.a, na, M.b, nb), no: no, a: M.a, b: M.b, esiste: !!c, trad: c ? c[2] : '', nota: c ? c[3] || '' : '' };
 r.pre = pref(nb, B, true) + ' di ' + pref(na, A); r.pezzi = [pref(nb, B, true).slice(0, -B.length), B, pref(na, A).slice(0, -A.length), A]; r.stock = no.d === 1 ? B + ' di ' + A + '(' + (ROM[no.n] || no.n) + ')' : null;
 if (!c) r.perche = no.n / no.d > M.val ? M.a + ' sarebbe ' + K.fstr(no) + ', ma ha solo ' + M.val + ' elettroni di valenza: impossibile.' : no.d !== 1 ? 'Il n.o. verrebbe ' + K.fstr(no) + ', non intero: non è tra i composti da sapere.' : 'Il conto torna, ma non è tra i composti che si incontrano.';
 return r;
}
function metodoMol(b) {
 var M = MOL[b.m], r = ['Si nomina per primo l’elemento <b>più elettronegativo</b>, che è il secondo della formula: ' + URO[b.b] + ' di ' + K.NOME_EL[b.a] + '.'];
 r.push('Con i <b>prefissi</b> si contano gli atomi: ' + b.nb + ' ' + b.b + ' e ' + b.na + ' ' + b.a + ', <b>' + b.pre + '</b>.');
 r.push('Con il <b>numero romano</b> serve il n.o. di ' + b.a + ': ' + (b.na > 1 ? b.na + 'x' : 'x') + ' + ' + (b.nb > 1 ? b.nb + '·' : '') + '(−' + M.z + ') = 0, x = ' + K.fstr(b.no) + (b.stock ? ', <b>' + b.stock + '</b>.' : '.'));
 if (b.trad) r.push('Tradizionale: ' + b.trad + '.'); if (b.nota) r.push(b.nota); if (!b.esiste) r.push(b.perche); return r;
}

/* ================================================================ compiti e domande ================================================================ */
var NESSUNA = 'nessuna delle risposte precedenti';
var COMPITI = [
 { id: 'Q3.1', c: 'Ca', a: 'ClO3', nome: 'Q3.1, clorato(V) di calcio' }, { id: 'Q3.2', c: 'Cu2', a: 'SO3', nome: 'Q3.2, solfato(IV) di rame(II)' }, { id: 'Q3.3', c: 'NH4', a: 'NO3', nome: 'Q3.3, nitrato(V) di ammonio' }, { id: 'Q3.4', c: 'NH4', a: 'NO2', nome: 'Q3.4, nitrato(III) di ammonio' },
 { id: 'Q3.5', c: 'K', a: 'HS', nome: 'Q3.5, idrogenosolfuro di potassio' }, { id: 'Q3.12', c: 'Fe3', a: 'SO4', nome: 'Q3.12, solfato(VI) di ferro(III)' }, { id: 'Q3.13', c: 'Na', a: 'ClO', nome: 'Q3.13, clorato(I) di sodio' }, { id: 'Q3.14', c: 'Ca', a: 'HCO3', nome: 'Q3.14, idrogenocarbonato di calcio' },
 { id: 'T12a', c: 'Ca', a: 'SO3', nome: 'Compito 12/01/2024 B, solfato(IV) di calcio' }, { id: 'T12d', c: 'Na', a: 'S', nome: 'Compito 12/01/2024 D, solfuro di sodio' }
].map(function (q) { q.e = 'ioni'; q.ob = q.nome.replace(/^.*?, /, ''); return q; });

/* stessa composizione anche se scritta con altri numeri? (Fe2(SO3)2 e FeSO3 non sono due risposte diverse) */
function stesse(x, y) { function n(f) { var a = K.parse(f).atomi, G = 0, k; for (k in a) G = K.gcd(G, a[k]); var o = {}; Object.keys(a).sort().forEach(function (e) { o[e] = a[e] / G; }); return JSON.stringify(o) + (K.parse(f).q || ''); } return n(x) === n(y); }
function unaSola(giusta, dis, n, uguali) { var v = [giusta], i; for (i = 0; i < dis.length && v.length < n + 1; i++) if (dis[i] && !v.some(function (x) { return uguali(x, dis[i]); })) v.push(dis[i]); return v.slice(1); }
var OSSO = 'CO3 NO2 NO3 SO3 SO4 PO4 ClO ClO2 ClO3 ClO4'.split(' ');
function pesca(r) { var x = r(), l = x < 0.5 ? OSSO : x < 0.64 ? ['HCO3', 'HSO3', 'HSO4', 'HPO4', 'H2PO4', 'HS'] : x < 0.88 ? ['F', 'Cl', 'Br', 'I', 'S', 'O', 'OH', 'CN'] : ['N', 'H', 'O2', 'CrO4', 'Cr2O7', 'MnO4'], a = an(scegli(l, r)); return [cat(scegli(COMUNI[a.id].split(' '), r)), a]; }
function sotto(a) { return a.id === 'OH' ? 'nomiacidi' : a.id === 'O2' ? 'nomiextra' : a.poli ? 'nomi' : 'nomibin'; }
function stile(r, N) { return N.doc === N.trad || r() < 0.65 ? 'doc' : 'trad'; }
/* formule sbagliate che escono davvero: anione parente, carica del metallo, indici, numero romano messo come indice */
function sbagliate(c, a, r) {
 var k = indici(c, a), par = mischia(parenti(a), r).map(function (x) { return formula(c, x); }), alt = mischia(altriStati(c), r).map(function (x) { return formula(x, a); }), I = [[1, 1], [k[1], k[0]], [-a.q, c.q], [1, 2], [2, 1], [1, 3], [2, 3], [3, 1], [3, 2]].map(function (z) { return formula(c, a, z[0], z[1]); }), rom = [];
 if (a.no && a.no !== k[1]) { var corto = { f: a.f.replace(/^(H\d?)?([A-Z][a-z]?)O\d?$/, '$1$2O'), poli: true }; rom.push(pezzo(c, 1) + pezzo(corto, a.no)); }
 if (c.id === 'NH4') rom.push('NH3' + pezzo(a, 1)); if (c.piu && c.q !== k[0]) rom.push(formula(c, a, c.q, 1));
 return mischia(par.slice(0, 2).concat(alt.slice(0, 1), rom.slice(0, 1), I.slice(0, 2)), r).concat(par.slice(2), alt.slice(1), I);
}
var TIPI = ['nf', 'fn', 'ind', 'met', 'osf', 'osn', 'aci', 'ani', 'prf', 'prn', 'nf', 'fn'];
function domanda(r, t) {
 t = t || scegli(TIPI, r); var B = K.bella, z, c, a, N, s, q, k, d, o, l;
 function fatto(testo, giusta, altre, spiega, piu, fisse) { var O = [giusta].concat(altre), q = { tipo: t, testo: testo, opzioni: (fisse ? O.slice().sort(fisse) : mischia(O, r)).map(function (x) { return [x[0], x[1]]; }), giusta: giusta[0], spiega: spiega }; if (piu) for (var i in piu) q[i] = piu[i]; return q; }
 function f(x) { return [x, B(x)]; } function w(x) { return [x, x]; }
 if (t === 'nf') {
  do { z = pesca(r); c = z[0]; a = z[1]; N = nomi(c, a); s = stile(r, N); k = formula(c, a); d = unaSola(k, sbagliate(c, a, r), 4, stesse); } while (d.length < 4);
  var p = r(), via = p < 0.13, con = p < 0.4; o = via ? d : [k].concat(con ? d.slice(0, 3) : d); o = mischia(o, r).map(f); if (con || via) o.push(['0', NESSUNA]);
  return { tipo: t, sotto: sotto(a), e: 'ioni', c: c.id, a: a.id, testo: 'La formula del composto <b>' + N[s] + '</b> è:', opzioni: o, giusta: via ? '0' : k, spiega: B(ione(c)) + ' e ' + B(ione(a)) + ': ' + (indici(c, a).join('') === '11' ? 'uno per parte' : 'ne servono ' + indici(c, a)[0] + ' e ' + indici(c, a)[1]) + ', <b>' + B(k) + '</b>' + (via ? ', che tra le risposte non c’è' : '') + '.' + (a.no !== null && a.h === 0 ? (s === 'trad' ? ' ' + cap(a.trad) + ' = ' + a.doc + ': ' : ' Il numero romano di ' + a.doc + ' è il n.o. di ') + a.f.match(/^[A-Z][a-z]?/)[0] + (s === 'trad' ? ' ' + sg(a.no) + '.' : ', non un indice.') : '') };
 }
 if (t === 'fn') {
  do { z = pesca(r); c = z[0]; a = z[1]; N = nomi(c, a); s = stile(r, N); k = N[s]; l = []; mischia(parenti(a), r).forEach(function (x) { l.push(nomi(c, x)[s]); }); d = altriStati(c).map(function (x) { return nomi(x, a)[s]; }); o = indici(c, a);
   if (s === 'doc' && a.no !== null && !a.h) o.forEach(function (n) { if (n !== a.no && a.r) d.push(a.r + 'ato(' + ROM[n] + ') di ' + nomeCat(c)); }); if (c.piu && s === 'doc') [o[0], o[1], -a.q].forEach(function (n) { if (n !== c.q) d.push(a.doc + ' di ' + c.n + '(' + ROM[n] + ')'); });
   d = unaSola(k, l.slice(0, 2).concat(mischia(d, r).slice(0, 2), l.slice(2), d, [nomi(c, scegliAltro(a, r))[s]]), 4, function (x, y) { return x === y; }); } while (d.length < 3);
  return fatto('Il nome corretto di <b>' + B(formula(c, a)) + '</b> è:', w(k), d.map(w), cap(perIone(a)) + ' ' + (o[1] > 1 ? o[1] + ' anioni fanno ' : 'L’anione fa ') + sg(o[1] * a.q) + (o[0] > 1 ? ', divise tra ' + o[0] + ' ' + (c.poli ? 'cationi' : c.f) + ': ' : ': ') + B(ione(c)) + ', <b>' + N.doc + '</b>' + (N.trad !== N.doc ? ', cioè ' + N.trad : '') + '.', { sotto: sotto(a), e: 'ioni', c: c.id, a: a.id });
 }
 if (t === 'ind') {
  do { z = pesca(r); c = z[0]; a = z[1]; k = indici(c, a); } while (k[0] * k[1] === 1);
  l = [[k[1], k[0]], [1, 1], [c.q, -a.q], [2, 1], [1, 2], [3, 1], [1, 3], [3, 2], [2, 3]]; d = unaSola(k, l.slice(0, 3).concat(mischia(l.slice(3), r)), 3, function (x, y) { return x[0] * y[1] === x[1] * y[0]; });
  function due(n) { return [n.join(':'), n[0] + ' ' + B(ione(c)) + ' e ' + n[1] + ' ' + B(ione(a))]; }
  return fatto('Per fare un composto neutro con <b>' + B(ione(c)) + '</b> e <b>' + B(ione(a)) + '</b> servono, come minimo:', due(k), d.map(due), 'Cariche: ' + k[0] + '·(+' + c.q + ') = +' + k[0] * c.q + ' e ' + k[1] + '·(−' + -a.q + ') = −' + k[1] * -a.q + ', somma 0. Formula: <b>' + B(formula(c, a)) + '</b>.', { sotto: sotto(a), e: 'ioni', c: c.id, a: a.id });
 }
 if (t === 'met') {
  do { z = pesca(r); c = z[0]; a = z[1]; } while (!c.piu); k = indici(c, a); d = unaSola(c.q, altriStati(c).map(function (x) { return x.q; }).concat([k[1], k[0], k[0] * c.q, 1, 2, 3, 4]), 3, function (x, y) { return x === y; });
  return fatto('In <b>' + B(formula(c, a)) + '</b> che carica ha ogni ione di <b>' + c.n + '</b>?', [String(c.q), sg(c.q)], d.map(function (x) { return [String(x), sg(x)]; }), (k[1] > 1 ? k[1] + ' ' : '') + B(ione(a)) + ' port' + (k[1] > 1 ? 'ano' : 'a') + ' ' + sg(k[1] * a.q) + (k[0] > 1 ? '. Divise tra ' + k[0] + ' ' + c.f + ' fanno <b>' : ', quindi ' + c.f + ' è <b>') + sg(c.q) + '</b>: ' + nomi(c, a).doc + '.', { sotto: sotto(a), e: 'ioni', c: c.id, a: a.id }, function (x, y) { return x[0] - y[0]; });
 }
 if (t === 'osf' || t === 'osn' || t === 'aci' || t === 'ani') {
  var el = scegli(t === 'ani' ? ['Cl', 'S', 'N', 'N', 'Cl', 'S'] : t === 'aci' ? ['Cl', 'Cl', 'S', 'S', 'N', 'N', 'C'] : ['Cl', 'Cl', 'S', 'S', 'N', 'N', 'C', 'P'], r), F = FAM[el], R = scegli(t === 'ani' ? F.righe.filter(function (x) { return x[0]; }) : F.righe, r), S = specie(el, R[0], 0), A = specie(el, R[0], F.q);
  if (t === 'osf') { s = r() < 0.6 ? 'doc' : 'trad'; d = unaSola(S.f, mischia(FALSI[el], r), 4, function (x, y) { return x === y; }); return fatto('Quale di questi è lo ione <b>' + S[s] + '</b>?', f(S.f), d.map(f), S.o ? 'Con carica ' + sg(S.q) + ' e ' + el + ' ' + sg(S.no) + ' gli ossigeni sono (' + S.no + ' + ' + F.q + ') / 2 = ' + S.o + ': <b>' + B(S.f) + '</b>' + (S.doc !== S.trad ? ', ' + S.doc + ' o ' + S.trad : '') + '.' : 'Finisce in -uro: niente ossigeni, <b>' + B(S.f) + '</b>.', { sotto: 'nomioni', e: 'ossigeni', el: el, o: S.o, h: 0 }); }
  if (t === 'osn') { if (!S.o) { R = F.righe[1]; S = specie(el, R[0], 0); } s = r() < 0.5; l = NOMIF[el].filter(function (x) { return x !== S.trad; }); return s ? fatto('Lo ione <b>' + S.doc + '</b>, con il nome tradizionale, si chiama:', w(S.trad), mischia(l, r).slice(0, 4).map(w), 'Il numero romano dice ' + el + ' ' + sg(S.no) + ': ' + B(S.f) + ', <b>' + S.trad + '</b>.', { sotto: 'nomioni', e: 'ossigeni', el: el, o: S.o, h: 0 })
   : fatto('Lo ione <b>' + S.trad + '</b>, scritto come nei compiti, è:', w(S.doc), unaSola(S.doc, mischia([1, 2, 3, 4, 5, 6, 7], r).map(function (n) { return F.r + 'ato(' + ROM[n] + ')'; }), 3, function (x, y) { return x === y; }).map(w), B(S.f) + ': x ' + (S.o > 1 ? '+ ' + S.o + '·(−2)' : '− 2') + ' = ' + sg(S.q) + ', x = ' + sg(S.no) + '. Quindi <b>' + S.doc + '</b>.', { sotto: 'nomioni', e: 'ossigeni', el: el, o: S.o, h: 0 }); }
  if (t === 'aci') { l = []; ORD.forEach(function (e) { FAM[e].righe.forEach(function (x) { if (x[0] !== S.o || e !== el) l.push([e === el ? 0 : 1, x[2]]); }); }); l = mischia(l, r).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); return fatto('Lo ione <b>' + S.trad + '</b> viene dall’acido:', w(A.agg), l.slice(0, 4).map(w), (S.o ? /ito$/.test(S.trad) ? '-ito viene da -oso' : '-ato viene da -ico' : '-uro viene da -idrico') + ': togliendo ' + (F.q > 1 ? F.q + ' H⁺' : 'H⁺') + ' a ' + B(A.f) + ', <b>acido ' + A.agg + '</b>, resta ' + B(S.f) + '.', { sotto: 'nomiacidi', e: 'ossigeni', el: el, o: S.o, h: F.q }); }
  l = MOL[el + 'O'].c.map(function (x) { return sigla(el, x[0], 'O', x[1]); }).filter(function (x) { return x !== A.anidride && x !== 'N2O4'; }); if (el === 'S') l = l.concat(['SO', 'S2O3', 'H2S']);
  k = catena(el, S.o); return fatto('Quale ossido è l’anidride dell’<b>acido ' + A.agg + '</b>?', f(A.anidride), mischia(l, r).slice(0, 4).map(f), 'Nell’acido ' + B(A.f) + ' ' + el + ' vale ' + sg(A.no) + ' e con l’acqua il n.o. non cambia: serve l’ossido con ' + el + ' ' + sg(A.no) + ', <b>' + B(A.anidride) + '</b>. ' + k.eq + '.', { sotto: 'nomiacidi', e: 'ossigeni', el: el, o: S.o, h: F.q });
 }
 /* prf: dal nome alla formula; prn: dalla formula al nome */
 var m = scegli(['NO', 'NO', 'NO', 'ClO', 'ClO', 'SO', 'CO', 'PO', 'PCl', 'SF'], r), M = MOL[m], C = scegli(M.c, r), b = binario(m, C[0], C[1]), stk = r() < 0.5; if (b.f === 'N2O4' || b.f === 'P2O3' && stk) stk = false;
 if (t === 'prf') {
  l = [sigla(M.a, C[1], M.b, C[0]), sigla(M.a, 1, M.b, b.no.n), sigla(M.a, b.no.n, M.b, M.z), sigla(M.a, 1, M.b, C[1]), sigla(M.a, 2, M.b, C[0])].concat(M.c.map(function (x) { return sigla(M.a, x[0], M.b, x[1]); }), [1, 2, 3, 4, 5].map(function (n) { return sigla(M.a, 1, M.b, n); }));
  d = unaSola(b.f, mischia(l, r), 4, function (x, y) { return x === y || (stk && stesse(x, y)); });
  return fatto('La formula del composto <b>' + (stk ? b.stock : b.pre) + '</b> è:', f(b.f), d.map(f), stk ? 'Il numero romano è il n.o. di ' + M.a + ', ' + sg(b.no.n) + ': per pareggiare servono ' + b.nb + ' ' + M.b + ' ogni ' + (b.na > 1 ? b.na + ' ' : '') + M.a + ', <b>' + B(b.f) + '</b>.' : 'I prefissi contano gli atomi: ' + b.nb + ' ' + M.b + ' e ' + b.na + ' ' + M.a + ', <b>' + B(b.f) + '</b>.', { sotto: 'nomibin', e: 'molecole', m: m, na: b.na, nb: b.nb });
 }
 s = stk ? 'stock' : 'pre'; k = b[s]; if (stk) l = [1, 2, 3, 4, 5, 6, 7].filter(function (n) { return n !== b.no.n; }).map(function (n) { return URO[M.b] + ' di ' + K.NOME_EL[M.a] + '(' + ROM[n] + ')'; }); else l = [[C[1], C[0]], [1, C[1]], [2, C[1]], [1, 1], [2, 1], [1, 2], [1, 3], [2, 3], [2, 5], [1, 4]].map(function (x) { return pref(x[1], URO[M.b], true) + ' di ' + pref(x[0], K.NOME_EL[M.a]); });
 d = unaSola(k, mischia(l, r), 4, function (x, y) { return x === y; });
 return fatto('Il nome di <b>' + B(b.f) + '</b> ' + (stk ? 'con il numero romano' : 'con i prefissi') + ' è:', w(k), d.map(w), stk ? (b.na > 1 ? b.na + 'x = ' + b.nb * M.z + ', x = ' : 'x = ' + (b.nb > 1 ? b.nb + '·' + M.z + ' = ' : '')) + sg(b.no.n) + ': <b>' + b.stock + '</b>. Il numero romano è il n.o., non il numero di atomi.' : b.nb + ' ' + M.b + ' e ' + b.na + ' ' + M.a + ': <b>' + b.pre + '</b>.', { sotto: 'nomibin', e: 'molecole', m: m, na: b.na, nb: b.nb });
}
function scegliAltro(a, r) { var l = OSSO.filter(function (x) { return x !== a.id && parenti(a).every(function (p) { return p.id !== x; }); }); return an(scegli(l, r)); }
/* ioni che si confondono con quello giusto, per famiglia */
var FALSI = { Cl: ['Cl^-', 'ClO^-', 'ClO2^-', 'ClO3^-', 'ClO4^-'], S: ['S^2-', 'SO3^2-', 'SO4^2-', 'HSO3^-', 'HSO4^-', 'S2O3^2-'], N: ['NO2^-', 'NO3^-', 'N^3-', 'NH4^+', 'CN^-'], C: ['CO3^2-', 'HCO3^-', 'CN^-', 'C2O4^2-', 'C^4-'], P: ['PO4^3-', 'PO3^-', 'HPO4^2-', 'H2PO4^-', 'P^3-'] };
var NOMIF = { Cl: ['cloruro', 'ipoclorito', 'clorito', 'clorato', 'perclorato'], S: ['solfuro', 'solfito', 'solfato', 'bisolfito', 'bisolfato'], N: ['nitrito', 'nitrato', 'nitruro', 'ammonio'], C: ['carbonato', 'bicarbonato', 'carburo', 'cianuro'], P: ['fosfato', 'fosfuro', 'idrogenofosfato', 'diidrogenofosfato'] };

/* ================================================================ parte con il DOM ================================================================ */
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, Mol = g.ChiMol, C = L.COL, S, geo = {}, cur = {}, SCURO = '#0b1020', CP = '#ffb066', CM = '#7cc8ff', CG = C.s, CO = '#ff9a3c', C1 = '#3ccf8e', CH = '#cdd7f6', B = K.bella;
 var st = { e: 'ioni', c: cat('Fe3'), a: an('SO4'), nc: 1, na: 1, mx: 4, entra: null, f: 1, el: 'Cl', o: 3, h: 0, m: 'NO', x: 2, y: 5, compito: null, ob: null, cop: false, tipo: '', nome: '', fz: {}, tr: null, msg: '', tiro: false };
 var Bn = L.banco(el, { intro: 'Dal nome alla formula e ritorno. Gli <b>ioni</b> si incastrano finché le cariche pareggiano; gli <b>ossigeni</b> decidono il numero romano e la desinenza; nelle <b>molecole</b> i prefissi contano gli atomi.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });
 /* 'Fe2(SO4)3' → testo con i pedici per la figura */
 function fig(f) { return String(f).replace(/\^(\d*)([+-])$/, function (m, a, b) { return '^{' + a + (b === '+' ? '+' : MENO) + '}'; }).replace(/([A-Za-z)])(\d+)/g, '$1_{$2}'); }
 function entra(t, w, a, min) { var d = a.d, b = {}, k; while (d > (min || 12) && S.largo(t, { d: d, p: a.p }) > w) d -= 0.5; for (k in a) b[k] = a[k]; b.d = d; return b; }
 function chiaro(c) { var p = O.parti(c); return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] > 124; }
 function pastiglia(t, x, y, d, col, o) { o = o || {}; var w = S.largo(t, { d: d, p: 700 }) + d * 0.9, hh = S.dim(d) * 1.45, q = S.x; q.save(); q.fillStyle = o.f || SCURO; q.strokeStyle = col; q.lineWidth = 1.8; S.tondo(x - w / 2, y - hh / 2, w, hh, hh / 2); q.fill(); q.stroke(); q.restore(); S.scrivi(t, x, y, { a: 'center', b: 'middle', d: d, p: 700, c: o.c || col }); return w; }
 function palla(e, X, Y, R, senza) { var x = S.x, c = Mol.colore(e), ch = chiaro(c); O.sfera(x, X, Y, R, c); x.strokeStyle = 'rgba(6,10,24,.6)'; x.lineWidth = 1.2; x.beginPath(); x.arc(X, Y, R, 0, 7); x.stroke(); if (!senza) S.scrivi(e, X, Y + 0.5, { a: 'center', b: 'middle', d: Math.max(12, R * 0.9), p: 700, c: ch ? '#0a1024' : '#fff', o: ch ? null : 'rgba(8,14,34,.85)' }); }
 /* modello grande, con la sigla su ogni atomo; se le palline sono troppo piccole le sigle si tolgono */
 function grande(f, cx, cy, w, hh, rmax) { var A = Mol.modello(f), m = Mol.misura(f), r = Math.min(w / (2 * m[0]), hh / (2 * m[1]), rmax); A.forEach(function (a) { var R = Mol.EL[a[0]][1] * r; palla(a[0], cx + a[1] * r, cy + a[2] * r, R, R * S.k < 8.5); }); return { w: m[0] * r, h: m[1] * r, r: r }; }
 function quadre(cx, cy, w, hh, q, d) { var x = S.x, a = cx - w, b = cx + w, t = cy - hh, u = cy + hh; x.save(); x.strokeStyle = 'rgba(220,228,255,.75)'; x.lineWidth = 2; x.beginPath(); x.moveTo(a + 9, t); x.lineTo(a, t); x.lineTo(a, u); x.lineTo(a + 9, u); x.moveTo(b - 9, t); x.lineTo(b, t); x.lineTo(b, u); x.lineTo(b - 9, u); x.stroke(); x.restore(); S.scrivi((Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : MENO), b + 6, t + 9, { d: d, p: 700 }); }
 function righeN(t, x, y, w, a) { return S.paragrafo(t, x, y, w, a); }
 function disegna(S) { S.fondo(); ({ ioni: figIoni, ossigeni: figOssi, molecole: figMol })[st.e](S); }

 /* ----- ioni a incastro ----- */
 function massimo() { return Math.max(st.nc * st.c.q, -st.na * st.a.q, 3); }
 function mattone(S, x0, yb, w, q, u, tipo, col, alfa) {
  var x = S.x, y0 = yb - q * u + 1.2, y1 = yb - 1.2, th = Math.min(11, u * 0.27), td = Math.min(12, u * 0.28), j, X = tipo === 'c' ? x0 + w : x0, gr = x.createLinearGradient(x0, 0, x0 + w, 0);
  function dente(yc, s) { x.lineTo(X, yc - s * th); x.bezierCurveTo(X + td * 1.34, yc - s * th, X + td * 1.34, yc + s * th, X, yc + s * th); }
  x.save(); x.globalAlpha = alfa; x.beginPath(); if (tipo === 'c') { x.moveTo(x0 + 7, y0); x.lineTo(x0 + w, y0); for (j = q - 1; j >= 0; j--) dente(yb - (j + 0.5) * u, 1); x.lineTo(x0 + w, y1); x.lineTo(x0 + 7, y1); x.arcTo(x0, y1, x0, y1 - 7, 7); x.lineTo(x0, y0 + 7); x.arcTo(x0, y0, x0 + 7, y0, 7); }
  else { x.moveTo(x0, y0); x.lineTo(x0 + w - 7, y0); x.arcTo(x0 + w, y0, x0 + w, y0 + 7, 7); x.lineTo(x0 + w, y1 - 7); x.arcTo(x0 + w, y1, x0 + w - 7, y1, 7); x.lineTo(x0, y1); for (j = 0; j < q; j++) dente(yb - (j + 0.5) * u, -1); }
  x.closePath(); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); x.fillStyle = gr; x.fill(); x.strokeStyle = col[2]; x.lineWidth = 1.6; x.stroke();
  if (u * S.k > 27) for (j = 0; j < q; j++) S.scrivi(tipo === 'c' ? '+' : MENO, X + (tipo === 'c' ? td * 0.42 : td + 7), yb - (j + 0.5) * u, { a: 'center', b: 'middle', d: 13, p: 700, c: '#fff' }); x.restore();
 }
 function colonna(S, Q, ion, n, tipo, u) {
  var l = !S.stretta, q = Math.abs(ion.q), x0 = tipo === 'c' ? Q.cx : Q.ax, f = ione(ion), T = fig(f), H = q * u, m = Mol.misura(f), i, col = tipo === 'c' ? ['#6d4018', '#8c5524', CP] : ['#1d4673', '#2a5f96', CM], dx = tipo === 'a' ? (l ? 12 : 9) : 0;
  for (i = 0; i < n; i++) {
   var nuovo = st.entra && st.entra[0] === tipo && i >= st.entra[1], yb = Q.b - i * H - (nuovo ? (1 - st.f) * 46 : 0), al = nuovo ? Math.max(0.05, st.f) : 1, yc = yb - H / 2, wm = l ? 54 : 32, r = Math.min(wm / (2 * m[0]), (H - 9) / (2 * m[1]), (l ? 12 : 9) * (ion.poli ? 1 : 1.5)); mattone(S, x0, yb, Q.w, q, u, tipo, col, al); S.x.save(); S.x.globalAlpha = al;
   if (l || H > 21) { var sopra = !l && H > 48 && S.largo(T, { d: 13, p: 700 }) > 40; if (sopra) { r = Math.min(56 / (2 * m[0]), (H - 26) / (2 * m[1]), 9); Mol.unita(S, f, x0 + dx / 2 + Q.w / 2, yc - 9, r); S.scrivi(T, x0 + dx / 2 + Q.w / 2, yb - 9, { a: 'center', d: 13, p: 700, c: '#fff' }); } else { var lu = !l && S.largo(T, { d: 14, p: 700 }) > 42; Mol.unita(S, f, x0 + dx + (l ? 40 : lu ? 18 : 22), yc, r); var av = Q.w - dx - (l ? 80 : lu ? 36 : 44); S.scrivi(T, x0 + dx + (l ? 74 : lu ? 35 : 42), yc, entra(T, av, { b: 'middle', d: l ? 18 : 14, p: 700, c: '#fff' })); } }
   else S.scrivi(T, x0 + dx / 2 + Q.w / 2, yc, { a: 'center', b: 'middle', d: 12.5, p: 700, c: '#fff' });
   S.x.restore();
  }
 }
 function figIoni(S) {
  var l = !S.stretta, x = S.x, cop = st.cop, c = st.c, a = st.a, Q = l ? { b: 370, t: 66, cx: 34, ax: 196, w: 162, px: 392, pw: 412, um: 56 } : { b: 288, t: 46, cx: 6, ax: 104, w: 98, px: 212, pw: 202, um: 42 }, s = stato(c, a, st.nc, st.na), u = Math.min(Q.um, (Q.b - Q.t) / st.mx), xm = Q.px + Q.pw / 2; geo.Q = Q; geo.u = u;
  S.scrivi(l ? 'cariche positive' : '+', Q.cx + Q.w / 2, l ? 32 : 22, { a: 'center', d: l ? 14 : 18, p: 700, c: CP }); S.scrivi(l ? 'cariche negative' : MENO, Q.ax + Q.w / 2, l ? 32 : 22, { a: 'center', d: l ? 14 : 18, p: 700, c: CM });
  S.riga(Q.cx - 6, Q.b + 1, Q.ax + Q.w + 6, Q.b + 1, 'rgba(214,226,255,.55)', 2);
  if (cop && st.tipo !== 'ind') { [Q.cx, Q.ax].forEach(function (X, i) { x.save(); x.strokeStyle = i ? CM : CP; x.globalAlpha = 0.7; x.setLineDash([6, 6]); x.lineWidth = 1.6; S.tondo(X + 5, Q.b - (l ? 210 : 160), Q.w - 10, l ? 206 : 156, 8); x.stroke(); x.restore(); S.scrivi('?', X + Q.w / 2, Q.b - (l ? 106 : 82), { a: 'center', b: 'middle', d: l ? 46 : 34, p: 700, c: i ? CM : CP }); }); }
  else { colonna(S, Q, a, cop ? 1 : st.na, 'a', u); colonna(S, Q, c, cop ? 1 : st.nc, 'c', u); }
  if (cop) { /* si vede solo quello che è scritto nella domanda */
   if (st.tipo === 'nf') { S.scrivi('formula?', xm, l ? 262 : 200, { a: 'center', d: l ? 24 : 17, p: 700, c: CG }); righeN(st.nome, xm, l ? 180 : 116, l ? 380 : 194, { a: 'center', d: l ? 23 : 15.5, p: 700 }); }
   else if (st.tipo === 'ind') S.scrivi('quanti per parte?', xm, l ? 190 : 140, entra('quanti per parte?', Q.pw - 8, { a: 'center', d: l ? 24 : 17, p: 700, c: CG }));
   else { var F0 = fig(formula(c, a)); S.scrivi(F0, xm, l ? 92 : 58, entra(F0, Q.pw - 10, { a: 'center', d: l ? 42 : 26, p: 700 }, 14)); grande(formula(c, a), xm, l ? 196 : 122, Q.pw - 30, l ? 140 : 84, l ? 26 : 16); S.scrivi(st.tipo === 'met' ? 'carica del metallo?' : 'nome?', xm, l ? 320 : 200, { a: 'center', d: l ? 22 : 16, p: 700, c: CG }); } return;
  }
  /* quello che manca, in alto sulla colonna più bassa */
  var yp = Q.b - s.p * u, ym = Q.b - s.m * u, lib = Math.min(yp, ym); if (!s.neutro) { var piu = s.d > 0, X = piu ? Q.ax : Q.cx, y0 = Math.min(yp, ym), y1 = Math.max(yp, ym), n = Math.abs(s.d); x.save(); x.strokeStyle = CO; x.setLineDash([6, 5]); x.lineWidth = 1.8; S.tondo(X + (piu ? 14 : 3), y0 + 3, Q.w - 17, y1 - y0 - 6, 6); x.stroke(); x.restore(); var tm = l ? (n > 1 ? 'mancano ' + n + ' cariche ' : 'manca una carica ') + (piu ? MENO : '+') : 'manca ' + (piu ? MENO : '+') + n; if ((y1 - y0) > 40) S.scrivi(tm, X + Q.w / 2 + (piu ? 6 : 0), (y0 + y1) / 2 + (l ? 4 : 3), { a: 'center', b: 'middle', d: l ? 14 : 13, p: 700, c: CO }); }
  else { S.riga(Q.cx - 6, lib, Q.ax + Q.w + 6, lib, C1, 3); }
  S.scrivi(l ? st.nc + ' × (+' + c.q + ') = +' + s.p : '+' + s.p, Q.cx + Q.w / 2, Q.b + (l ? 24 : 20), { a: 'center', d: l ? 15 : 15, p: 700, c: CP }); S.scrivi(l ? st.na + ' × (' + sg(a.q) + ') = ' + MENO + s.m : MENO + s.m, Q.ax + Q.w / 2, Q.b + (l ? 24 : 20), { a: 'center', d: l ? 15 : 15, p: 700, c: CM });
  S.scrivi(s.neutro ? 'pareggiano: è neutro' : 'non pareggiano', Q.ax, Q.b + (l ? 50 : 40), { a: 'center', d: l ? 15 : 13.5, p: 700, c: s.neutro ? C1 : CO });
  /* formula, modello, nomi */
  var F = fig(s.f), pari = s.neutro && s.volte === 1, N = nomi(c, a), y = l ? 88 : 58; if (st.ob) S.scrivi((l ? 'Obiettivo: ' : '') + st.ob + (centro() ? ' ✓' : ''), xm, l ? 32 : 22, entra((l ? 'Obiettivo: ' : '') + st.ob + ' ✓', Q.pw - 4, { a: 'center', d: l ? 15 : 13, p: 700, c: centro() ? C1 : CG }));
  S.scrivi(F, xm, y, entra(F, Q.pw - 10, { a: 'center', d: l ? 42 : 26, p: 700, c: pari ? '#fff' : '#a3aed2' }, 14)); grande(s.f, xm, l ? 188 : 118, Q.pw - 26, l ? 142 : 84, l ? 24 : 15); y = l ? 300 : 186;
  if (!s.neutro) { S.scrivi('carica totale ' + sg(s.d), xm, y, { a: 'center', d: l ? 20 : 16, p: 700, c: CO }); righeN(l ? 'Una formula si scrive solo quando le due colonne sono alte uguali.' : 'Servono colonne alte uguali.', l ? Q.px + 34 : Q.px + 4, y + (l ? 28 : 24), l ? 350 : 194, { d: l ? 14.5 : 13, c: CH }); return; }
  if (!pari) { S.scrivi('si semplifica per ' + s.volte, xm, y, { a: 'center', d: l ? 20 : 16, p: 700, c: CO }); var F2 = 'la formula è ' + fig(formula(c, a)); S.scrivi(F2, xm, y + (l ? 28 : 24), entra(F2, Q.pw - 6, { a: 'center', d: l ? 17 : 14, c: CH, p: 600 })); return; }
  if (st.ob && !centro()) { S.scrivi('neutro, ma non è l’obiettivo', xm, y, entra('neutro, ma non è l’obiettivo', Q.pw - 6, { a: 'center', d: l ? 17 : 14, p: 700, c: CO })); y += l ? 28 : 22; }
  if (l) { S.scrivi(N.doc, xm, y, entra(N.doc, Q.pw - 6, { a: 'center', d: 21, p: 700 })); y += 26; if (N.trad !== N.doc) { S.scrivi(N.trad, xm, y, entra(N.trad, Q.pw - 6, { a: 'center', d: 16, c: CH })); y += 23; } if (N.pre && N.pre !== N.doc) { S.scrivi(N.pre, xm, y, entra(N.pre, Q.pw - 6, { a: 'center', d: 14, c: CH })); y += 22; } }
  else { y += 19 * righeN(N.doc, Q.px + 6, y, 194, { d: 15, p: 700 }) + 4; if (N.trad !== N.doc) y += 17 * righeN(N.trad, Q.px + 6, y, 194, { d: 13.5, c: CH }) + 4; if (N.pre && N.pre !== N.doc && y < 300) y += 16 * righeN(N.pre, Q.px + 6, y, 194, { d: 12.5, c: CH }); }
  var av = avvisi(c, a); if (av && l && y < 396) righeN(av, Q.px + 24, y + 8, 370, { d: 13, c: CO });
 }
 function centro() { return st.compito ? st.c.id === st.compito.c && st.a.id === st.compito.a && stato(st.c, st.a, st.nc, st.na).volte === 1 : false; }

 /* ----- ossigeni e desinenze ----- */
 var DES = { Cl: { 0: '-uro', 1: 'ipo-…-ito', 2: '-ito', 3: '-ato', 4: 'per-…-ato' }, S: { 0: '-uro', 3: '-ito', 4: '-ato' }, N: { 2: '-ito', 3: '-ato' }, C: { 3: '-ato' }, P: { 4: '-ato' } };
 function dueRighe(t) { var m = /^(d?i?idrogeno)(.+)$/.exec(t) || /^(acido) (.+)$/.exec(t); return m ? [m[1] + (m[1] === 'acido' ? '' : '-'), m[2]] : [t]; }
 function colNo(v) { return v > 0 ? CP : v < 0 ? CM : CH; }
 function figOssi(S) {
  var l = !S.stretta, x = S.x, cop = st.cop, F = FAM[st.el], sp = specie(st.el, st.o, st.h), R = F.righe.slice().reverse(), nR = R.length, nC = F.q + 1, G = l ? { x: 330, y: 74, w: 478, hd: 104, a: 296, mr: 66, t: 58 } : { x: 132, y: 70, w: 284, hd: st.el === 'Cl' ? 78 : 52, a: 216, mr: 52, t: 56 }, hr = Math.min(G.mr, G.a / nR), y0 = G.y + (G.a - hr * nR) * (l ? 0.3 : 0.2), cw = (G.w - G.hd) / nC; geo.G = { x: G.x + G.hd, y: y0, w: cw, h: hr, R: R, n: nC };
  if (cop) { S.scrivi('?', l ? 410 : 210, l ? 150 : 120, { a: 'center', b: 'middle', d: l ? 120 : 84, p: 700, c: CG }); righeN(st.nome, l ? 410 : 210, l ? 300 : 230, l ? 640 : 390, { a: 'center', d: l ? 28 : 21, p: 700 }); return; } // la tabella sarebbe già la risposta
  /* mappa: in su più O, a destra più H⁺ */
  if (l) { S.scrivi('in su: più ossigeni, sale il n.o. di ' + st.el + ' e cambia la desinenza', G.x, 24, { d: 13.5, c: CH }); S.scrivi('a destra: un H⁺ alla volta, cambia solo la carica', G.x, 43, { d: 13.5, c: CH }); }
  var i, j; for (j = 0; j < nC; j++) { var X = G.x + G.hd + (j + 0.5) * cw, q = j - F.q; S.scrivi(l ? (j && cw > 112 ? '+ ' + (j > 1 ? j + ' ' : '') + 'H⁺, ' : '') + 'carica ' + sg(q) : sg(q), X, y0 - 9, { a: 'center', d: l ? 12.5 : 13, p: 700, c: q ? CM : C1 }); }
  if (!l) S.scrivi('carica', G.x + G.hd - 4, y0 - 9, { a: 'right', d: 12, c: CH });
  for (i = 0; i < nR; i++) {
   var o = R[i][0], no = 2 * o - F.q, Y = y0 + i * hr; S.scrivi(st.el + ' ' + sg(no), G.x + 4, Y + hr / 2 - (l ? 3 : 2), { d: l ? 16 : 13.5, p: 700, c: colNo(no) }); S.scrivi(DES[st.el][o], G.x + 4, Y + hr / 2 + (l ? 16 : 13), { d: l ? 13.5 : 12, c: CH });
   for (j = 0; j < nC; j++) {
    var s = specie(st.el, o, j), qui = o === st.o && j === st.h, xa = G.x + G.hd + j * cw; x.save(); x.fillStyle = qui ? 'rgba(255,210,74,.16)' : 'rgba(255,255,255,.05)'; x.strokeStyle = qui ? CG : 'rgba(170,186,235,.38)'; x.lineWidth = qui ? 2.4 : 1; S.tondo(xa + 3, Y + 3, cw - 6, hr - 6, 8); x.fill(); x.stroke(); x.restore();
    var tf = fig(s.f), nm = s.acido ? s.trad : s.doc, dn = 12.5, due = l && hr > 60 && S.largo(nm, { d: dn }) > cw - 12, Z = l ? (due ? dueRighe(nm) : [nm]) : []; S.scrivi(tf, xa + cw / 2, l ? Y + (due ? hr / 2 - 9 : hr / 2 - 2) : Y + hr / 2 + 5, entra(tf, cw - 10, { a: 'center', d: l ? 18 : 15, p: 700 })); Z.forEach(function (z, k) { S.scrivi(z, xa + cw / 2, Y + hr / 2 + (due ? 8 : 16) + k * 14.5, entra(z, cw - 8, { a: 'center', d: dn, c: qui ? '#fff' : CH })); });
   }
  }
  /* lo ione in grande e la riserva di O e H⁺ */
  var cx = l ? 160 : 60, cy = l ? 168 : 128, Zw = l ? 220 : 90, Zh = l ? 190 : 104; geo.cen = [cx, cy, l ? 130 : 66];
  var M = grande(sp.f, cx, cy, Zw, Zh, l ? 46 : 27); if (sp.q) quadre(cx, cy, M.w + (l ? 13 : 7), M.h + (l ? 11 : 7), sp.q, l ? 20 : 14); if (l) pastiglia('n.o. di ' + st.el + ' = ' + sg(sp.no), cx, 36, 15, colNo(sp.no));
  if (l) { S.scrivi(sp.doc, cx, 312, entra(sp.doc, 306, { a: 'center', d: 20, p: 700 })); if (sp.trad !== sp.doc) S.scrivi(sp.trad, cx, 338, { a: 'center', d: 16, c: CH }); } else { S.scrivi(sp.doc, 210, 20, entra(sp.doc, 400, { a: 'center', d: 17, p: 700 })); if (sp.trad !== sp.doc) S.scrivi(sp.trad, 210, 40, { a: 'center', d: 13.5, c: CH }); }
  var ro = l ? [84, 390] : [36, 230], rh = l ? [236, 390] : [98, 230]; geo.ro = ro; geo.rh = rh; if (!st.fz.map) { S.scrivi(l ? 'trascinali nello ione' : 'trascina', (ro[0] + rh[0]) / 2, l ? 432 : 268, { a: 'center', d: l ? 13 : 12.5, c: C.mu });
   [['O', ro, l ? 19 : 14], ['H', rh, l ? 15 : 11.5]].forEach(function (k) { var P = st.tr && st.tr.k === k[0] ? [st.tr.x, st.tr.y] : k[1]; if (S.sopra === k[0]) { x.save(); x.fillStyle = 'rgba(255,210,74,.25)'; x.beginPath(); x.arc(P[0], P[1], k[2] + 8, 0, 7); x.fill(); x.restore(); } palla(k[0], P[0], P[1], k[2]); if (k[0] === 'H') S.scrivi('+', P[0] + k[2] + 1, P[1] - k[2] + 3, { d: 14, p: 700 }); }); }
  /* anidride → acido → anione, oppure perché non si può */
  var yb = l ? 402 : 306, xa2 = l ? G.x + 4 : 8, wb = l ? 470 : 404, k = catena(st.el, st.o); if (st.msg) { righeN(st.msg, xa2, yb, wb, { d: l ? 14 : 13, p: 600, c: CO }); return; }
  if (k) { S.scrivi(k.eq, xa2, yb, { d: l ? 17 : 14.5, p: 700 }); var tk = k.nome + ' → ' + k.acido + ' → ' + k.anione; S.scrivi(tk, xa2, yb + (l ? 24 : 21), entra(tk, wb, { d: l ? 14.5 : 13, c: CH })); } else { S.scrivi('senza ossigeno: ' + specie(st.el, 0, F.q).trad + ' → ' + F.righe[0][1], xa2, yb, { d: l ? 15.5 : 13.5, p: 600, c: CH }); }
 }

 /* ----- molecole: prefissi e numero romano ----- */
 function figMol(S) {
  var l = !S.stretta, x = S.x, cop = st.cop, M = MOL[st.m], b = binario(st.m, st.x, st.y), sc = cop && st.tipo === 'prf', G = l ? { x: 402, y: 84, p: 57 } : { x: 212, y: 46, p: 29 }, i, j, CA = CP, CB = '#ff8a80'; geo.M = G; if (st.m !== 'NO' && st.m.indexOf('O') < 0) CB = '#8fe388';
  /* griglia degli atomi */
  S.scrivi('quanti ' + M.b, G.x, G.y - (l ? 30 : 24), { d: l ? 14 : 12.5, p: 700, c: CB }); S.scrivi(l ? 'quanti ' + M.a : M.a, G.x - (l ? 12 : 8), G.y + G.p + 5, { a: 'right', d: l ? 14 : 13, p: 700, c: CA });
  for (j = 1; j <= 7; j++) S.scrivi(String(j), G.x + (j - 0.5) * G.p, G.y - 6, { a: 'center', d: 13, p: 700, c: CB });
  for (i = 1; i <= 2; i++) { if (l) S.scrivi(String(i), G.x - 4, G.y + (i - 0.5) * G.p - (i === 1 ? 8 : -8), { a: 'right', b: 'middle', d: 13, p: 700, c: CA }); for (j = 1; j <= 7; j++) {
   var z = binario(st.m, i, j), X = G.x + (j - 1) * G.p, Y = G.y + (i - 1) * G.p, qui = !cop && i === st.x && j === st.y, no = z.no.n / z.no.d > M.val; x.save(); x.fillStyle = qui ? 'rgba(255,210,74,.2)' : z.esiste && !cop ? 'rgba(60,207,142,.17)' : no && !cop ? 'rgba(226,77,79,.1)' : 'rgba(255,255,255,.04)'; x.strokeStyle = qui ? CG : z.esiste && !cop ? 'rgba(60,207,142,.8)' : 'rgba(170,186,235,.25)'; x.lineWidth = qui ? 2.6 : 1; S.tondo(X + 2, Y + 2, G.p - 4, G.p - 4, 6); x.fill(); x.stroke(); x.restore();
   if (cop) continue; if (z.esiste) { if (l) { var tz = fig(z.f); S.scrivi(tz, X + G.p / 2, Y + G.p / 2, entra(tz, G.p - 8, { a: 'center', b: 'middle', d: 15, p: 700 })); } else S.scrivi('✓', X + G.p / 2, Y + G.p / 2, { a: 'center', b: 'middle', d: 13, p: 700, c: C1 }); } } }
  /* scala del n.o. con il limite degli elettroni di valenza */
  var q = l ? { x: 410, y: 262, w: 384 } : { x: 212, y: 140, w: 200 }, mx = 8, v = b.no.n / b.no.d; function PX(n) { return q.x + q.w * n / mx; } S.scrivi('n.o. di ' + M.a, q.x - (l ? 8 : 0), q.y - (l ? 26 : 16), { d: l ? 14 : 12.5, p: 700, c: CH }); S.riga(PX(0), q.y, PX(M.val), q.y, 'rgba(60,207,142,.85)', 5); S.riga(PX(M.val), q.y, PX(mx), q.y, 'rgba(226,77,79,.7)', 5);
  for (i = 0; i <= mx; i++) { S.riga(PX(i), q.y - 5, PX(i), q.y + 5, 'rgba(230,236,255,.6)', 1.2); if (l || i % 2 === (M.val % 2)) S.scrivi(sg(i), PX(i), q.y + (l ? 22 : 19), { a: 'center', d: 12.5, c: i === M.val ? C1 : C.mu, p: i === M.val ? 700 : 400 }); } if (l) S.scrivi(M.val + ' elettroni di valenza: oltre ' + sg(M.val) + ' non si va', q.x + q.w, q.y - 26, { a: 'right', d: 12.5, c: C.mu });
  if (l) M.c.forEach(function (c) { var z = binario(st.m, c[0], c[1]), n0 = z.no.n / z.no.d, sopra = M.c.filter(function (d) { return d !== c && binario(st.m, d[0], d[1]).no.n === z.no.n && M.c.indexOf(d) < M.c.indexOf(c); }).length, qui = c[0] === st.x && c[1] === st.y; if (cop) return; S.riga(PX(n0), q.y + 28, PX(n0), q.y + 34, 'rgba(60,207,142,.7)', 1.4); S.scrivi(fig(z.f), PX(n0), q.y + 49 + sopra * 19, { a: 'center', d: 14, p: qui ? 700 : 600, c: qui ? CG : C1 }); });
  if (!cop) { var vx = PX(Math.min(v, mx)); x.save(); x.fillStyle = v > M.val ? CO : CG; x.strokeStyle = SCURO; x.lineWidth = 2; x.beginPath(); x.arc(vx, q.y, l ? 10 : 8, 0, 7); x.fill(); x.stroke(); x.restore(); if (v > mx) S.scrivi(K.fstr(b.no), vx - 14, q.y + (l ? 40 : 32), { a: 'center', d: 13, p: 700, c: CO }); }
  /* molecola e nome a pezzi */
  var cx = l ? 172 : 100, cy = l ? 132 : 92; if (sc) { S.scrivi('?', cx, cy, { a: 'center', b: 'middle', d: l ? 90 : 60, p: 700, c: CG }); righeN(st.nome, l ? 172 : 210, l ? 290 : 218, l ? 330 : 400, { a: 'center', d: l ? 22 : 17, p: 700 }); return; }
  S.scrivi(fig(b.f), l ? 24 : 10, l ? 38 : 26, { d: l ? 30 : 20, p: 700 }); grande(b.f, cx, cy + (l ? 12 : 10), l ? 270 : 170, l ? 170 : 116, l ? 42 : 24); if (cop) { S.scrivi('nome?', l ? 172 : 210, l ? 310 : 230, { a: 'center', d: l ? 26 : 20, p: 700, c: CG }); return; }
  var P = [[b.pezzi[0], CG, b.nb], [b.pezzi[1], CB], [' di ', C.tx], [b.pezzi[2], CG, b.na], [b.pezzi[3], CA]], y = l ? 288 : 206, dd = l ? 25 : 18, W = 0; while (dd > 13 && S.largo(b.pre, { d: dd, p: 700 }) > (l ? 370 : 400)) dd -= 0.5; P.forEach(function (p) { W += S.largo(p[0], { d: dd, p: 700 }); }); var X0 = l ? 24 : 210 - W / 2;
  P.forEach(function (p) { var w = S.largo(p[0], { d: dd, p: 700 }); S.scrivi(p[0], X0, y, { d: dd, p: 700, c: p[1] }); if (p[2] && p[0]) { S.riga(X0 + 1, y + 8, X0 + w - 1, y + 8, CG, 2); S.scrivi('= ' + p[2], X0 + w / 2, y + 25, { a: 'center', d: l ? 14 : 13, p: 700, c: CG }); } X0 += w; });
  y += l ? 62 : 46; var ax = l ? 24 : 210, aa = l ? 'left' : 'center'; if (b.stock) { S.scrivi(b.stock, ax, y, { a: aa, d: l ? 20 : 16, p: 700 }); y += l ? 22 : 18; S.scrivi('(' + (ROM[b.no.n] || b.no.n) + ') = n.o. di ' + M.a + ', ' + K.fstr(b.no) + (b.no.n === b.nb && b.na === 1 && M.z === 1 ? ', qui uguale agli atomi di ' + M.b : ''), ax, y, { a: aa, d: l ? 14 : 13, c: CH }); y += l ? 26 : 20; } else { S.scrivi('n.o. medio ' + K.fstr(b.no) + ': niente numero romano', ax, y, { a: aa, d: l ? 15 : 13.5, c: CH }); y += l ? 26 : 20; }
  if (b.trad) S.scrivi('tradizionale: ' + b.trad, ax, y, { a: aa, d: l ? 15 : 13.5, c: CH });
  var nt = b.esiste ? b.nota : b.perche; if (nt && l) righeN(nt, 402, 366, 396, { d: 14, p: 600, c: b.esiste ? CH : CO }); else righeN(nt, 10, 300, 400, { d: 13, p: 600, c: b.esiste ? CH : CO });
 }

 S = L.scena({ nome: 'Nomi e formule', file: 'nomi-e-formule', larga: [820, 440], stretta: [420, 344], riserva: 78, disegna: disegna,
  descrivi: function () {
   if (st.cop) return 'Risposta coperta: rispondi alla domanda.';
   if (st.e === 'ioni') { var s = stato(st.c, st.a, st.nc, st.na); return st.nc + ' ' + B(ione(st.c)) + ' e ' + st.na + ' ' + B(ione(st.a)) + ': cariche ' + sg(s.p) + ' e ' + sg(-s.m) + ', ' + (s.neutro ? 'neutro' + (s.volte > 1 ? ', si semplifica per ' + s.volte : ': ' + B(s.f) + ', ' + nomi(st.c, st.a).doc) : 'totale ' + sg(s.d)) + '.'; }
   if (st.e === 'ossigeni') { var p = specie(st.el, st.o, st.h); return B(p.f) + ', ' + p.doc + (p.trad !== p.doc ? ', ' + p.trad : '') + '. ' + st.el + ' ' + sg(p.no) + ', carica ' + sg(p.q) + '.' + (st.msg ? ' ' + st.msg : ''); }
   var b = binario(st.m, st.x, st.y); return B(b.f) + ', ' + b.pre + '. N.o. di ' + b.a + ' ' + K.fstr(b.no) + (b.esiste ? '.' : '. ' + b.perche);
  },
  maniglie: function () {
   if (st.cop) return []; var M = [], f = st.fz;
   if (st.e === 'ioni' && geo.Q) [['nc', 'Colonna dei cationi', 'c'], ['na', 'Colonna degli anioni', 'a']].forEach(function (k) {
    var ion = st[k[2]], q = Math.abs(ion.q), Q = geo.Q; M.push({ id: k[0], nome: k[1], x: (k[2] === 'c' ? Q.cx : Q.ax) + Q.w / 2, y: Q.b - st[k[0]] * q * geo.u - 1, r: S.stretta ? 11 : 12, verso: 'y', cursore: 'ns-resize', muovi: function (X, Y) { st.tiro = true; quanti(k[0], Math.round((Q.b - Y) / (q * geo.u))); }, fine: function () { st.tiro = false; scala(); }, passo: function (dx, dy) { quanti(k[0], st[k[0]] + (dx - dy > 0 ? 1 : -1)); }, valore: function () { return st[k[0]] + ' ' + B(ione(ion)); } }); });
   if (st.e === 'ossigeni' && geo.G) {
    var G = geo.G, r = 0; G.R.forEach(function (z, i) { if (z[0] === st.o) r = i; }); M.push({ id: 'cella', nome: 'Casella nella tabella', x: G.x + (st.h + 0.5) * G.w, y: G.y + (r + 0.5) * G.h, segno: 0, dentro: function (X, Y) { return X > G.x + st.h * G.w && X < G.x + (st.h + 1) * G.w && Y > G.y + r * G.h && Y < G.y + (r + 1) * G.h; }, cursore: 'grab', muovi: function (X, Y) { vaiOssi(G.R[L.limita(Math.floor((Y - G.y) / G.h), 0, G.R.length - 1)][0], L.limita(Math.floor((X - G.x) / G.w), 0, G.n - 1)); }, passo: function (dx, dy) { if (dy) piuO(dy < 0 ? 1 : -1); else piuH(dx > 0 ? 1 : -1); }, valore: function () { var s = specie(st.el, st.o, st.h); return B(s.f) + ', ' + s.doc; } });
    if (!f.map) [['O', 'Ossigeno da aggiungere', geo.ro, piuO], ['H', 'H⁺ da aggiungere', geo.rh, piuH]].forEach(function (k) { if (!k[2]) return; var P = st.tr && st.tr.k === k[0] ? [st.tr.x, st.tr.y] : k[2]; M.push({ id: k[0], nome: k[1], x: P[0], y: P[1], r: S.stretta ? 17 : 22, segno: 0, cursore: 'grab', muovi: function (X, Y) { st.tr = { k: k[0], x: X, y: Y }; }, fine: function () { if (!st.tr) return; var d = Math.hypot(st.tr.x - geo.cen[0], st.tr.y - geo.cen[1]) < geo.cen[2]; st.tr = null; if (d) k[3](1); else S.ridisegna(); }, passo: function (dx, dy) { k[3](dx - dy > 0 ? 1 : -1); }, valore: function () { return k[0] === 'O' ? st.o + ' ossigeni' : st.h + ' H⁺'; } }); });
   }
   if (st.e === 'molecole' && geo.M) { var A = geo.M; M.push({ id: 'punto', nome: 'Casella degli atomi', x: A.x + (st.y - 0.5) * A.p, y: A.y + (st.x - 0.5) * A.p, segno: 0, cursore: 'grab', dentro: function (X, Y) { return X > A.x + (st.y - 1) * A.p && X < A.x + st.y * A.p && Y > A.y + (st.x - 1) * A.p && Y < A.y + st.x * A.p; }, muovi: function (X, Y) { vaiMol(L.limita(Math.floor((Y - A.y) / A.p) + 1, 1, 2), L.limita(Math.floor((X - A.x) / A.p) + 1, 1, 7)); }, passo: function (dx, dy) { vaiMol(L.limita(st.x + dy, 1, 2), L.limita(st.y + dx, 1, 7)); }, valore: function () { return B(binario(st.m, st.x, st.y).f); } }); }
   return M;
  },
  clic: function (X, Y) {
   if (st.cop) return; if (st.e === 'ossigeni' && geo.G) { var G = geo.G, i = Math.floor((Y - G.y) / G.h), j = Math.floor((X - G.x) / G.w); if (i >= 0 && i < G.R.length && j >= 0 && j < G.n) vaiOssi(G.R[i][0], j); }
   if (st.e === 'molecole' && geo.M) { var A = geo.M, a = Math.floor((Y - A.y) / A.p) + 1, b = Math.floor((X - A.x) / A.p) + 1; if (a >= 1 && a <= 2 && b >= 1 && b <= 7) vaiMol(a, b); }
  } });
 Bn.sx.appendChild(S.el);
 var R1 = L.letture('abcd'.split('').map(function (k) { return { id: k, nome: k }; })); Bn.sx.appendChild(R1.el);
 function letture() {
  var c = st.cop, V;
  if (st.e === 'ioni') { var s = stato(st.c, st.a, st.nc, st.na); V = [['Cariche positive', c ? null : sg(s.p), ''], ['Cariche negative', c ? null : sg(-s.m), ''], ['Somma', c ? null : sg(s.d), ''], [s.neutro ? 'Massa di una formula' : 'Massa', c || !s.neutro ? null : L.corto(K.massaMolare(s.f), 1), 'u']]; if (!c && !s.neutro) V[3] = null; }
  if (st.e === 'ossigeni') { var p = specie(st.el, st.o, st.h); V = [['N.o. di ' + st.el, c ? null : sg(p.no), ''], ['Ossigeni', c ? null : String(p.o), ''], ['H⁺ aggiunti', c ? null : String(p.h), ''], ['Carica', c ? null : sg(p.q), '']]; }
  if (st.e === 'molecole') { var b = binario(st.m, st.x, st.y); V = [['Atomi di ' + b.a, c ? null : String(b.na), ''], ['Atomi di ' + b.b, c ? null : String(b.nb), ''], ['N.o. di ' + b.a, c ? null : K.fstr(b.no), ''], ['Massa molare', c ? null : L.corto(K.massaMolare(b.f), 1), 'g/mol']]; }
  'abcd'.split('').forEach(function (k, i) { if (!V[i]) { R1.mostra(k, false); return; } R1.mostra(k, true); R1.nome(k, V[i][0]); R1.metti(k, V[i][1], '', V[i][2]); });
 }
 var tabEl = h('div'), metodoEl = h('div');
 function tabella() {
  var R = []; if (st.e === 'ioni') { var N = nomi(st.c, st.a); R = [['Formula', B(formula(st.c, st.a))], ['Nei compiti', N.doc], ['Tradizionale', N.trad], ['Con i prefissi', N.pre || 'non si usa']]; }
  if (st.e === 'ossigeni') { var s = specie(st.el, st.o, st.h), k = catena(st.el, st.o); R = [['Formula', B(s.f)], ['Nei compiti', s.doc], [s.acido ? 'Acido' : 'Tradizionale', s.trad], k ? ['Anidride', B(k.an) + ', ' + k.nome] : null].filter(Boolean); }
  if (st.e === 'molecole') { var b = binario(st.m, st.x, st.y); R = [['Formula', B(b.f)], ['Con i prefissi', b.pre], ['Con il n.o.', b.stock || 'no, il n.o. non è intero'], ['Tradizionale', b.trad || 'non si usa']]; }
  tabEl.innerHTML = ''; tabEl.appendChild(h('table', { class: 'lb-t' }, [h('tbody', {}, R.map(function (r) { return h('tr', {}, [h('th', { scope: 'row', text: r[0] }), h('td', { style: 'text-align:left', text: r[1] })]); }))]));
 }
 function metodo() { L.passi(metodoEl, st.e === 'ioni' ? metodoIoni(st.compito ? cat(st.compito.c) : st.c, st.compito ? an(st.compito.a) : st.a) : st.e === 'ossigeni' ? metodoOssi(specie(st.el, st.o, st.h)).concat(st.el === 'P' ? ['Con meno acqua il fosforo dà altri due acidi: HPO₃ metafosforico e H₄P₂O₇ pirofosforico, sempre con P +5.'] : []) : metodoMol(binario(st.m, st.x, st.y))); }
 function aggiorna() { letture(); if (!st.cop) { tabella(); if (Bn.modoOra === 'esplora') metodo(); } S.ridisegna(); }
 /* il lato alto fino a cui si disegna segue le colonne con calma, e i mattoni nuovi scendono al loro posto */
 function scala() { if (st.tiro) return; var a = st.mx, b = massimo(); S.scivola(380, function (f) { st.mx = a + (b - a) * f; st.f = f; }, function () { st.entra = null; }); }
 function quanti(k, n) { n = L.limita(n, 1, 6); if (n === st[k]) return; if (n > st[k]) { st.entra = [k === 'nc' ? 'c' : 'a', st[k]]; } st[k] = n; if (cur[k]) cur[k].metti(n); if (st.tiro) { st.f = 1; st.entra = null; } aggiorna(); scala(); }
 function scegliIone(k, x) { st[k] = x; st.nc = st.na = 1; if (!st.fz.ob && st.compito && !st.ob) st.compito = null; st.entra = null; comandi(); aggiorna(); scala(); }
 function neutralizza() { var k = indici(st.c, st.a); st.entra = ['c', Math.min(st.nc, k[0])]; st.nc = k[0]; st.na = k[1]; if (cur.nc) { cur.nc.metti(st.nc); cur.na.metti(st.na); } aggiorna(); scala(); }
 function rigaI(o) { return FAM[st.el].righe.map(function (r) { return r[0]; }).indexOf(o); }
 function segnaO() { if (cur.o) { cur.o.metti(rigaI(st.o)); cur.h.metti(st.h); } }
 function vaiOssi(o, hh) { if (o === st.o && hh === st.h && !st.msg) return; st.o = o; st.h = hh; st.msg = ''; segnaO(); aggiorna(); }
 function piuO(d) { var R = FAM[st.el].righe, i = rigaI(st.o) + d; if (i < 0 || i >= R.length) { st.msg = st.o + d < 0 ? 'Non ci sono più ossigeni da togliere.' : perche(st.el, st.o + d); L.annuncia(st.msg); aggiorna(); return; } var salto = Math.abs(R[i][0] - st.o) > 1; vaiOssi(R[i][0], st.h); if (salto) { st.msg = 'Con 1 o 2 ossigeni lo zolfo non dà uno ione che si incontra: si ' + (d > 0 ? 'passa a 3.' : 'torna al solfuro.'); aggiorna(); } }
 function piuH(d) { var n = st.h + d; if (n < 0 || n > FAM[st.el].q) { st.msg = n < 0 ? 'Non ci sono H⁺ da togliere.' : 'La carica è già 0: è un acido, altri H⁺ non ne prende.'; L.annuncia(st.msg); aggiorna(); return; } vaiOssi(st.o, n); }
 function vaiMol(a, b) { if (a === st.x && b === st.y) return; st.x = a; st.y = b; if (cur.x) { cur.x.metti(a); cur.y.metti(b); } aggiorna(); }

 /* ----- comandi ----- */
 var boxC = h('div', { style: 'display:contents' }), pE = L.scelta({ nome: 'Che cosa costruisci', riga: true, opzioni: [['ioni', 'Ioni'], ['ossigeni', 'Ossigeni'], ['molecole', 'Molecole']], val: 'ioni', onch: function (e) { st.compito = null; vai(e, {}); } });
 function vai(e, q) {
  S.scivola();
  st.e = e; pE.metti(e); geo = {}; st.tr = null; st.msg = ''; st.entra = null; st.tiro = false; st.f = 1; st.ob = q.ob || null;
  if (e === 'ioni') { st.c = cat(q.c || 'Fe3'); st.a = an(q.a || 'SO4'); st.nc = q.nc || 1; st.na = q.na || 1; st.mx = massimo(); }
  if (e === 'ossigeni') { st.el = q.el || 'Cl'; var R = FAM[st.el].righe; st.o = q.o === undefined ? R[R.length > 3 ? 3 : R.length - 1][0] : q.o; st.h = q.h || 0; }
  if (e === 'molecole') { st.m = q.m || 'NO'; var c = MOL[st.m].c, z = c[c.length - 1]; st.x = q.na || z[0]; st.y = q.nb || z[1]; }
  comandi(); aggiorna();
 }
 /* il compito non parte già risolto: ci sono gli ioni della stessa famiglia, uno per parte, e il nome da raggiungere */
 function apri(id) { var c = COMPITI.filter(function (q) { return q.id === id; })[0]; if (!c) return; var a = an(c.a), P = parenti(a), A = c.a === 'HCO3' ? 'CO3' : c.a === 'ClO3' ? 'ClO' : c.a === 'SO3' ? 'SO4' : c.a === 'NO2' ? 'NO3' : P.length ? P[0].id : c.a, alt = altriStati(cat(c.c)); st.compito = c; vai('ioni', { c: alt.length ? alt[0].id : c.c, a: A, ob: c.ob }); st.compito = c; comandi(); aggiorna(); }
 function vociCat() { var X = function (l) { return l.map(function (c) { return [c.id, B(ione(c)) + ' ' + nomeCat(c)]; }); }; return [{ gruppo: 'Una carica sola', opzioni: X(CAT.filter(function (c) { return !c.piu; })) }, { gruppo: 'Più cariche: serve il numero romano', opzioni: X(CAT.filter(function (c) { return c.piu; })) }]; }
 function vociAn() { return GRUPPI.map(function (G) { return { gruppo: G.g, opzioni: G.l.map(function (i) { var a = an(i); return [i, B(ione(a)) + ' ' + a.doc]; }) }; }); }
 function comandi() {
  boxC.innerHTML = ''; cur = {}; var f = st.fz, A = []; if (!f.exp) A.push(pE.el);
  if (st.e === 'ioni') {
   if (!f.exp) { A.push(L.menu({ nome: 'Dai compiti', opzioni: [['', 'nessuno']].concat(COMPITI.map(function (c) { return [c.id, c.nome]; })), val: st.compito ? st.compito.id : '', onch: function (v) { if (v) apri(v); else { st.compito = null; vai('ioni', {}); } } }).el); if (st.ob) A.push(h('p', { class: 'lb-nt', text: 'Scegli gli ioni giusti e pareggia le due colonne: quando il nome in alto è verde ci sei.' })); }
   if (!f.c) A.push(L.menu({ nome: 'Catione', opzioni: vociCat(), val: st.c.id, onch: function (v) { scegliIone('c', cat(v)); } }).el); cur.nc = L.cursore({ nome: 'Quanti ' + B(ione(st.c)), min: 1, max: 6, passo: 1, val: st.nc, testo: String, onch: function (v) { quanti('nc', v); } }); A.push(cur.nc.el);
   if (!f.a) A.push(L.menu({ nome: 'Anione', opzioni: vociAn(), val: st.a.id, onch: function (v) { scegliIone('a', an(v)); } }).el); cur.na = L.cursore({ nome: 'Quanti ' + B(ione(st.a)), min: 1, max: 6, passo: 1, val: st.na, testo: String, onch: function (v) { quanti('na', v); } }); A.push(cur.na.el);
   if (!f.auto) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Pareggia le cariche', neutralizza, { classe: 'pri' }), L.pulsante('Un altro sale', function () { var z; do { z = pesca(Math.random); } while (z[0].id === st.c.id || z[1].id === st.a.id); st.compito = null; vai('ioni', { c: z[0].id, a: z[1].id }); })]));
  }
  if (st.e === 'ossigeni') {
   var F = FAM[st.el]; if (!f.el) A.push(L.menu({ nome: 'Atomo centrale', opzioni: ORD.map(function (e) { return [e, FAM[e].nome]; }), val: st.el, onch: function (v) { vai('ossigeni', { el: v }); } }).el);
   cur.o = L.cursore({ nome: 'Ossigeni', min: 0, max: Math.max(1, F.righe.length - 1), passo: 1, val: rigaI(st.o), testo: function (i) { var r = F.righe[Math.min(i, F.righe.length - 1)]; return String(r[0]); }, onch: function (i) { if (F.righe[i]) vaiOssi(F.righe[i][0], st.h); else piuO(1); } }); if (F.righe.length > 1) A.push(cur.o.el); cur.h = L.cursore({ nome: 'H⁺ aggiunti', min: 0, max: F.q, passo: 1, val: st.h, testo: String, onch: function (v) { vaiOssi(st.o, v); } }); A.push(cur.h.el);
   if (!f.auto) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Un O in più', function () { piuO(1); }), L.pulsante('Un O in meno', function () { piuO(-1); })]));
  }
  if (st.e === 'molecole') {
   var M = MOL[st.m]; if (!f.m) A.push(L.menu({ nome: 'Elementi', opzioni: ORDM.map(function (m) { return [m, MOL[m].nome]; }), val: st.m, onch: function (v) { vai('molecole', { m: v }); } }).el);
   cur.x = L.cursore({ nome: 'Atomi di ' + M.a, min: 1, max: 2, passo: 1, val: st.x, testo: String, onch: function (v) { vaiMol(v, st.y); } }); cur.y = L.cursore({ nome: 'Atomi di ' + M.b, min: 1, max: 7, passo: 1, val: st.y, testo: String, onch: function (v) { vaiMol(st.x, v); } }); A.push(cur.x.el, cur.y.el);
   if (!f.auto) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Il prossimo che esiste', function () { var c = M.c, i = -1; c.forEach(function (z, k) { if (z[0] === st.x && z[1] === st.y) i = k; }); var z = c[(i + 1) % c.length]; if (c.length < 2) return vaiMol(z[0], z[1]); vaiMol(z[0], z[1]); }, { classe: 'pri' })]));
  }
  if (A.length) boxC.appendChild(L.gruppo(null, A)); if (f.metodo) return; if (!st.ob) boxC.appendChild(L.gruppo(st.e === 'ioni' ? 'Il composto neutro' : 'Tutti i nomi', [tabEl])); boxC.appendChild(L.gruppo('Come si fa nel compito', [metodoEl], { chiuso: !!st.ob }));
  boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: {
   ioni: 'Ogni mattone è uno ione ed è alto quanto la sua <b>carica</b>: ogni dente è un +, ogni incavo un −. Il composto esiste solo quando le due colonne sono <b>alte uguali</b>. Gli indici della formula sono i mattoni che hai usato, ridotti ai più piccoli. Il disegno accanto serve a contare gli atomi: in un sale vero gli ioni stanno in un cristallo, non in una molecola.',
   ossigeni: 'La tabella ha due direzioni che non si mischiano mai. In <b>verticale</b> cambiano gli ossigeni e con loro il numero di ossidazione, quindi il numero romano e la desinenza. In <b>orizzontale</b> si aggiungono H⁺: la carica sale di 1 per volta e, quando arriva a 0, lo ione è diventato un acido. Sotto c’è l’<b>anidride</b>, cioè l’acido senza l’acqua.',
   molecole: 'Il nome colorato è fatto a pezzi: quello che è sottolineato <b>conta gli atomi</b>. Il numero romano invece è il <b>numero di ossidazione</b> del primo elemento e si legge sulla scala. Le caselle verdi sono i composti da sapere; quelle rosse vorrebbero più elettroni di quelli che l’atomo ha.' }[st.e] })], { chiuso: true }));
 }

 /* ----- modi ----- */
 function prepara(e, q, f) { return function () { st.fz = f; f.exp = f.metodo = 1; st.compito = null; vai(e, q); }; }
 function ioniGiusti(c, a, bene) { return function () { var s = stato(st.c, st.a, st.nc, st.na), g1 = st.c.id === c && st.a.id === a; return { ok: g1 && s.volte === 1, testo: st.c.id !== c ? 'Il catione che serve non è ' + B(ione(st.c)) + '.' : st.a.id !== a ? B(ione(st.a)) + ' è ' + (st.a.doc) + ': cerca un altro anione.' : !s.neutro ? 'Ioni giusti, ma la carica totale è ' + sg(s.d) + '.' : s.volte > 1 ? 'Neutro, però si può semplificare per ' + s.volte + '.' : bene }; }; }
 function metti(c, a) { return function () { st.c = cat(c); st.a = an(a); st.nc = st.na = 1; comandi(); neutralizza(); }; }
 function ossiGiusto(el, o, hh) { return function () { var s = specie(st.el, st.o, st.h); return { ok: st.o === o && st.h === hh, testo: 'Hai ' + B(s.f) + ', ' + s.doc + (s.trad !== s.doc ? ' (' + s.trad + ')' : '') + '.' }; }; }
 var SFIDE = [
  { nome: 'Solfato di ferro(III)', testo: 'Costruisci il <b>solfato(VI) di ferro(III)</b>: scegli gli ioni e pareggia le colonne.', prepara: prepara('ioni', { c: 'Fe2', a: 'SO3' }, { auto: 1 }), verifica: ioniGiusti('Fe3', 'SO4', 'Fe₂(SO₄)₃.'), aiuto: 'Per il ferro il numero romano è la carica. Per lo zolfo è il n.o.: (6 + 2) / 2 = 4 ossigeni.', mostra: metti('Fe3', 'SO4'), spiega: 'Due Fe³⁺ fanno +6 e tre SO₄²⁻ fanno −6: Fe₂(SO₄)₃. Le parentesi dicono che il 3 vale per tutto lo ione.' },
  { nome: 'Il numero romano non è un indice', testo: 'Costruisci il <b>clorato(V) di calcio</b> (quesito 3.1).', prepara: prepara('ioni', { c: 'Ca', a: 'ClO' }, { auto: 1, c: 1 }), verifica: ioniGiusti('Ca', 'ClO3', 'Ca(ClO₃)₂.'), aiuto: 'V è il n.o. del cloro, non il numero di ClO. Gli O sono (5 + 1) / 2.', mostra: metti('Ca', 'ClO3'), spiega: 'ClO₃⁻ ha carica −1, quindi ne servono due per Ca²⁺: Ca(ClO₃)₂. L’opzione Ca(ClO)₅ usa il V come indice: è il tranello del compito.' },
  { nome: 'Con un H dentro', testo: 'Costruisci l’<b>idrogenocarbonato di calcio</b> (quesito 3.14).', prepara: prepara('ioni', { c: 'Ca', a: 'CO3' }, { auto: 1, c: 1 }), verifica: ioniGiusti('Ca', 'HCO3', 'Ca(HCO₃)₂.'), aiuto: 'Il carbonato è CO₃²⁻: con un H⁺ in più la carica sale di 1.', mostra: metti('Ca', 'HCO3'), spiega: 'HCO₃⁻ vale −1: ne servono due, Ca(HCO₃)₂. È il bicarbonato sciolto nell’acqua dura.' },
  { nome: 'Tre contro due', testo: 'Trova un composto neutro con <b>3 cationi e 2 anioni</b>.', prepara: prepara('ioni', { c: 'Na', a: 'Cl' }, { auto: 1 }), verifica: function () { var s = stato(st.c, st.a, st.nc, st.na); return { ok: st.nc === 3 && st.na === 2 && s.volte === 1, testo: s.neutro ? 'Neutro, con ' + st.nc + ' e ' + st.na + '.' : 'La carica totale è ' + sg(s.d) + '.' }; }, aiuto: 'Gli indici si incrociano: servono un catione con carica 2 e un anione con carica 3.', mostra: metti('Ca', 'PO4'), spiega: '3·(+2) = +6 e 2·(−3) = −6: Ca₃(PO₄)₂, il fosfato di calcio delle ossa. Vanno bene anche altri metalli +2, o il nitruro.' },
  { nome: 'Perossido', testo: 'Costruisci il <b>perossido di sodio</b>.', prepara: prepara('ioni', { c: 'Na', a: 'O' }, { auto: 1, c: 1 }), verifica: ioniGiusti('Na', 'O2', 'Na₂O₂.'), aiuto: 'Nel perossido i due ossigeni restano legati: lo ione è O₂²⁻.', mostra: metti('Na', 'O2'), spiega: 'Na₂O₂ non si semplifica in NaO: l’indice 2 degli ossigeni fa parte dello ione O₂²⁻.' },
  { nome: 'Sette', testo: 'Porta il <b>cloro a +7</b> e fai l’<b>acido</b>.', prepara: prepara('ossigeni', { el: 'Cl', o: 0 }, { el: 1 }), verifica: ossiGiusto('Cl', 4, 1), aiuto: 'Ogni ossigeno alza il n.o. di 2: da −1 quanti ne servono? Poi porta la carica a 0.', mostra: function () { vaiOssi(4, 1); }, spiega: 'Con 4 O il cloro arriva a −1 + 8 = +7: clorato(VII), cioè perclorato. Con H⁺ è HClO₄, acido perclorico.' },
  { nome: 'Dal solfito al suo acido', testo: 'Costruisci l’<b>acido solforoso</b>.', prepara: prepara('ossigeni', { el: 'S', o: 4 }, { el: 1 }), verifica: ossiGiusto('S', 3, 2), aiuto: '-oso è l’acido con meno ossigeni e servono tutti gli H⁺ per arrivare a carica 0.', mostra: function () { vaiOssi(3, 2); }, spiega: 'H₂SO₃: S vale +4, il suo anione è il solfito, solfato(IV). L’anidride è SO₂.' },
  { nome: 'Due nomi, stesso numero romano', testo: 'Parti da <b>NO₂</b>: trova <b>un altro</b> ossido dell’azoto che è <b>ossido di azoto(IV)</b>.', prepara: prepara('molecole', { m: 'NO', na: 1, nb: 2 }, { m: 1, auto: 1 }), verifica: function () { var b = binario(st.m, st.x, st.y); return { ok: b.f === 'N2O4', testo: B(b.f) + ': n.o. ' + K.fstr(b.no) + '.' }; }, aiuto: 'Il rapporto tra O e N deve restare lo stesso.', mostra: function () { vaiMol(2, 4); }, spiega: 'N₂O₄ è il doppio di NO₂: con il numero romano hanno lo stesso nome, con i prefissi no (tetrossido di diazoto, diossido di azoto).' }
 ];
 var modi = L.guida(Bn, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = false; st.fz = {}; st.compito = null; st.tipo = ''; }, esplora: function () { vai('ioni', {}); },
  copri: function (q) { st.cop = true; st.tipo = q.tipo; st.fz = { exp: 1, metodo: 1 }; var m = /<b>(.*?)<\/b>/.exec(q.testo); st.nome = m ? m[1] : ''; vai(q.e, { c: q.c, a: q.a, el: q.el, o: q.o, h: q.h, m: q.m, na: q.na, nb: q.nb }); boxC.innerHTML = ''; S.ridisegna(); },
  scopri: function (q) { st.cop = false; boxC.appendChild(L.gruppo('Tutti i nomi', [tabEl])); if (st.e === 'ioni') neutralizza(); else aggiorna(); } });
 Bn.dx.appendChild(boxC); if (dati && COMPITI.some(function (c) { return c.id === dati; })) apri(dati); else vai('ioni', {});
 return { S: S, st: st, B: Bn };
}
g.B3LAB = g.B3LAB || {};
g.B3LAB.nomi = { mount: mount, _core: { CAT: CAT, AN: AN, GRUPPI: GRUPPI, COMUNI: COMUNI, FAM: FAM, ORD: ORD, MOL: MOL, ORDM: ORDM, cat: cat, an: an, ione: ione, comune: comune, avvisi: avvisi, parenti: parenti, formula: formula, indici: indici, nomi: nomi, stato: stato, perIone: perIone, metodoIoni: metodoIoni, specie: specie, catena: catena, perche: perche, metodoOssi: metodoOssi, binario: binario, metodoMol: metodoMol, pref: pref, stesse: stesse, COMPITI: COMPITI, TIPI: TIPI, domanda: domanda, NESSUNA: NESSUNA } };
if (typeof module !== 'undefined') module.exports = g.B3LAB.nomi;
})(typeof window !== 'undefined' ? window : globalThis);
