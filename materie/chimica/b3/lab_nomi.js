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
 return fatto('Il nome di <b>' + B(b.f) + '</b> ' + (stk ? 'con il numero romano' : 'con i prefissi') + ' è:', w(k), d.map(w), stk ? (b.na > 1 ? b.na + 'x' : 'x') + ' = ' + b.nb * M.z + ', x = ' + sg(b.no.n) + ': <b>' + b.stock + '</b>. Il numero romano è il n.o., non il numero di atomi.' : b.nb + ' ' + M.b + ' e ' + b.na + ' ' + M.a + ': <b>' + b.pre + '</b>.', { sotto: 'nomibin', e: 'molecole', m: m, na: b.na, nb: b.nb });
}
function scegliAltro(a, r) { var l = OSSO.filter(function (x) { return x !== a.id && parenti(a).every(function (p) { return p.id !== x; }); }); return an(scegli(l, r)); }
/* ioni che si confondono con quello giusto, per famiglia */
var FALSI = { Cl: ['Cl^-', 'ClO^-', 'ClO2^-', 'ClO3^-', 'ClO4^-'], S: ['S^2-', 'SO3^2-', 'SO4^2-', 'HSO3^-', 'HSO4^-', 'S2O3^2-'], N: ['NO2^-', 'NO3^-', 'N^3-', 'NH4^+', 'CN^-'], C: ['CO3^2-', 'HCO3^-', 'CN^-', 'C2O4^2-', 'C^4-'], P: ['PO4^3-', 'PO3^-', 'HPO4^2-', 'H2PO4^-', 'P^3-'] };
var NOMIF = { Cl: ['cloruro', 'ipoclorito', 'clorito', 'clorato', 'perclorato'], S: ['solfuro', 'solfito', 'solfato', 'bisolfito', 'bisolfato'], N: ['nitrito', 'nitrato', 'nitruro', 'ammonio'], C: ['carbonato', 'bicarbonato', 'carburo', 'cianuro'], P: ['fosfato', 'fosfuro', 'idrogenofosfato', 'diidrogenofosfato'] };

//MOUNT
g.B3LAB = g.B3LAB || {};
g.B3LAB.nomi = { mount: typeof mount === 'function' ? mount : null, _core: { CAT: CAT, AN: AN, GRUPPI: GRUPPI, COMUNI: COMUNI, FAM: FAM, ORD: ORD, MOL: MOL, ORDM: ORDM, cat: cat, an: an, ione: ione, comune: comune, avvisi: avvisi, parenti: parenti, formula: formula, indici: indici, nomi: nomi, stato: stato, perIone: perIone, metodoIoni: metodoIoni, specie: specie, catena: catena, perche: perche, metodoOssi: metodoOssi, binario: binario, metodoMol: metodoMol, pref: pref, stesse: stesse, COMPITI: COMPITI, TIPI: TIPI, domanda: domanda, NESSUNA: NESSUNA } };
if (typeof module !== 'undefined') module.exports = g.B3LAB.nomi;
})(typeof window !== 'undefined' ? window : globalThis);
