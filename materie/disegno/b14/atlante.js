/* Disegno tecnico · laboratori del Blocco 14: linguette e chiavette. Quattro strumenti:
 *  scegli    – dal diametro dell'albero alle dimensioni di linguetta e cave, leggendo la tabella
 *  vista     – riconosci la cava: quale vista corrisponde a quella lavorazione?
 *  confronta – linguetta, linguetta a disco e chiavette: dove si toccano, dove resta gioco, come passa il momento
 *  errore    – caccia all'errore in un collegamento con linguetta
 * Tabelle e solidi in caletta.js; prove in tests/atlante_disegno_b14_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), F = g.DisFoglio || req('../core/foglio.js'), T = g.DisTavolo || req('../core/tavolo.js'), C = g.DisCaletta || req('./caletta.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h; function num(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
function disegno(R) { return (R.fini || []).map(function (l) { return l.k === 'l' ? F.linea(l.a, l.b, 'f', [0, 0]) : F.curva({ p: l.p, tipo: 'f' }, [0, 0]); }).join('') + F.vista(R, [0, 0]); }
function esitoDi(tool, st, opts) { var f = U.esitoFn('b14', st, opts); return function (ok) { st.ex = st.ex || {}; st.ex.tool = tool; f(ok); }; }
function griglia(a, b2) { return h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, a), h('div', { class: 'pan' }, b2)])]); }
function punti(st) { return h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' }); }
function mescola(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/* quota verticale o orizzontale (misure in mm sul foglio), con linee di riferimento dal punto a e dal punto b alla posizione p */
function quota(a, b2, p, vert, t) {
 function L(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + (-y1) + 'L' + x2 + ' ' + (-y2) + '" stroke="#1b2233" stroke-width=".18" fill="none"/>'; } function fr(x, y, dx, dy) { return '<path d="M' + x + ' ' + (-y) + 'l' + (dx * 2.2 - dy * 0.5) + ' ' + (-dy * 2.2 - dx * 0.5) + 'l' + (dy) + ' ' + (dx) + 'z" fill="#1b2233"/>'; }
 var s = '', lo = Math.min(vert ? a[1] : a[0], vert ? b2[1] : b2[0]), hi = Math.max(vert ? a[1] : a[0], vert ? b2[1] : b2[0]), fuori = hi - lo < 6, e = p > (vert ? a[0] : a[1]) ? 1 : -1;
 if (vert) { s += L(a[0], a[1], p + e, a[1]) + L(b2[0], b2[1], p + e, b2[1]) + (fuori ? L(p, lo - 5, p, hi + 5) + fr(p, lo, 0, -1) + fr(p, hi, 0, 1) : L(p, lo, p, hi) + fr(p, lo, 0, 1) + fr(p, hi, 0, -1)); var ty = fuori ? hi + 6.5 : (lo + hi) / 2; s += '<text transform="translate(' + (p - 0.9) + ' ' + (-ty) + ') rotate(-90)" font-size="4" stroke="#f6f4ec" stroke-width="1.2" paint-order="stroke" text-anchor="' + (fuori ? 'start' : 'middle') + '" font-family="system-ui,sans-serif" fill="#1b2233">' + t + '</text>'; }
 else { s += L(a[0], a[1], a[0], p + e) + L(b2[0], b2[1], b2[0], p + e) + (fuori ? L(lo - 5, p, hi + 5, p) + fr(lo, p, -1, 0) + fr(hi, p, 1, 0) : L(lo, p, hi, p) + fr(lo, p, 1, 0) + fr(hi, p, -1, 0)); s += '<text x="' + (fuori ? hi + 6 : (lo + hi) / 2) + '" y="' + (-p - 0.9) + '" font-size="4" stroke="#f6f4ec" stroke-width="1.2" paint-order="stroke" text-anchor="' + (fuori ? 'start' : 'middle') + '" font-family="system-ui,sans-serif" fill="#1b2233">' + t + '</text>'; }
 return s;
}
function carte(figure) { return figure.map(function (f) { return '<div style="flex:1 1 220px;min-width:0"><div style="color:#1b2233;font-size:13px;padding:8px 10px 0">' + f[0] + '</div>' + f[1] + '</div>'; }).join(''); }
function carta() { return h('div', { class: 'carta', style: 'display:flex;flex-wrap:wrap;align-items:center' }); }
function sv(d, B, st) { return F.svg(d, B, 4, 'style="display:block;width:100%;max-height:' + (st || '320px') + '"'); }

/* ================= scegli ================= */
function genScegli(rnd, forma) {
 rnd = rnd || Math.random; var f = forma || (rnd() < 0.65 ? 'A' : 'disco'), d, q, Lm, L = null;
 do { d = f === 'A' ? 12 + Math.floor(rnd() * 47) : 12 + Math.floor(rnd() * 26); } while (d % 5 && d % 2);
 q = f === 'A' ? C.linguetta(d) : C.disco(d); Lm = 5 * Math.round((1.2 + 0.7 * rnd()) * d / 5); if (f === 'disco') Lm = Math.max(Lm, Math.ceil((q.D + 8) / 5) * 5); if (f === 'A') L = C.lunghezza(q, Lm, 2);
 return { f: f, d: d, Lm: Lm, q: q, L: L, t1: q.t1, mz: Math.round((d + q.t2) * 10) / 10, gioco: Math.round((q.t1 + q.t2 - q.h) * 100) / 100 };
}
function sigla(e) { return e.f === 'A' ? 'Linguetta A ' + e.q.b + ' × ' + e.q.h + ' × ' + e.L + ' UNI 6604' : 'Linguetta ' + e.q.b + ' × ' + num(e.q.h) + ' UNI 6606'; }
function gruppoDi(e) { return C.gruppo({ tipo: e.f, d: e.d, Lm: e.Lm, b: e.q.b, h: e.q.h, L: e.L, D: e.q.D, t1: e.q.t1, t2: e.q.t2 }); }
function figScegli(e) {
 var I = gruppoDi(e), p = I.p, r = p.d / 2, w = p.b / 2, a = C.traversa(I, { solo: ['albero'] }), m = C.traversa(I, { solo: ['mozzo'] }), L = C.lunga(I), yb = Math.sqrt(r * r - w * w);
 var qa = quota([0, r], [w, r - p.t1], r + 7, true, num(p.t1)) + quota([-w, yb], [w, yb], r + 6, false, String(p.b)) + quota([-r, 0], [r, 0], -r - 7, false, '⌀' + p.d);
 var qm = quota([w, r + p.t2], [0, -r], p.R + 7, true, num(e.mz)) + quota([-w, r + p.t2], [w, r + p.t2], p.R + 5, false, String(p.b));
 return [['Collegamento montato', sv(disegno(L), L.box)], ['Albero, sezione', sv(disegno(a) + qa, [a.box[0] - 4, a.box[1] - 11, a.box[2] + 10, a.box[3] + 11])], ['Mozzo, sezione', sv(disegno(m) + qm, [m.box[0] - 3, m.box[1] - 3, m.box[2] + 10, m.box[3] + 10])]];
}
function tabella(f, min, max) {
 var A = f === 'A', R = A ? C.LING : C.DISCO; return h('div', { style: 'overflow-x:auto' }, [h('table', { style: 'border-collapse:collapse;font-size:14px;width:100%' }, [h('tr', {}, (A ? ['d oltre', 'fino a', 'b × h', 'L', 't₁ albero', 't₂ mozzo'] : ['d oltre', 'fino a', 'b × h₁', 'D', 't₁ albero', 't₂ mozzo']).map(function (x) { return h('th', { style: 'text-align:left;padding:3px 6px;border-bottom:1px solid var(--bd)', text: x }); }))].concat(R.filter(function (r) { return r[1] >= min && r[0] <= max; }).map(function (r) { return h('tr', {}, (A ? [r[0], r[1], r[2] + ' × ' + r[3], r[4] + '–' + r[5], num(r[6]), num(r[7])] : [r[0], r[1], r[2] + ' × ' + num(r[3]), r[4], num(r[5]), num(r[6])]).map(function (x) { return h('td', { style: 'padding:3px 6px', text: String(x) }); })); })))]);
}
function toolScegli(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = esitoDi('scegli', st, opts), fo = carta(), q = h('div', {}), tb = h('div', {}), e, val;
 el.appendChild(griglia([h('h3', { text: 'Tabella' }), tb, h('h3', { text: 'Disegno', style: 'margin-top:14px' }), fo], [q]));
 function nuova() { e = genScegli(); st.ex = e; st.esito = null; val = {}; tb.innerHTML = ''; tb.appendChild(tabella(e.f, 10, 65)); tb.appendChild(h('div', { class: 'nt', text: (e.f === 'A' ? 'UNI 6604, dal libro tab. 10.2b. Lunghezze: ' + C.LUNGHE.filter(function (x) { return x <= 160; }).join(', ') + ' mm.' : 'UNI 6606 serie 1, dal libro tab. 10.3b. D è il diametro del disco.') + ' "Oltre 22 fino a 30" comprende il 30 e non il 22.' })); fo.innerHTML = '<div style="color:#5a6480;padding:16px;font-size:15px">Compare dopo la verifica: prova a farlo prima su carta.</div>'; upd(); }
 function campo(k, nome) { var i = h('input', { type: 'text', inputmode: 'decimal', style: 'width:90px', 'aria-label': nome }); i.value = val[k] || ''; if (st.esito) { i.disabled = true; i.style.borderColor = st.esito[k] ? 'var(--ok)' : 'var(--rv)'; } i.addEventListener('input', function () { val[k] = i.value; }); return h('div', { class: 'riga' }, [h('label', { text: nome, style: 'min-width:190px' }), i, h('span', { class: 'nt', text: st.esito && !st.esito[k] ? ' era ' + num(k === 'L' ? e.L : k === 't1' ? e.t1 : k === 'mz' ? e.mz : e.gioco) : ' mm' })]); }
 function upd() {
  q.innerHTML = ''; q.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: e.f === 'A' ? 'Albero ⌀' + e.d + ', mozzo lungo ' + e.Lm + ' mm, linguetta di forma A. Prendi la più lunga che lascia almeno 2 mm per parte.' : 'Albero ⌀' + e.d + ', mozzo lungo ' + e.Lm + ' mm, linguetta a disco che trasmette momento (serie 1).' }));
  var o = (e.f === 'A' ? C.LING : C.DISCO).filter(function (r) { return r[1] >= 10 && r[0] <= 65; }).map(function (r) { var s = r[2] + ' × ' + num(r[3]); return [s, s]; }), s = U.selettore([['', '—']].concat(o), val.s || '', function (v) { val.s = v; }); if (st.esito) { s.disabled = true; s.style.borderColor = st.esito.s ? 'var(--ok)' : 'var(--rv)'; }
  q.appendChild(h('div', { class: 'riga' }, [h('label', { text: 'Sezione b × h', style: 'min-width:190px' }), s, h('span', { class: 'nt', text: st.esito && !st.esito.s ? ' era ' + e.q.b + ' × ' + num(e.q.h) : '' })])); if (e.f === 'A') q.appendChild(campo('L', 'Lunghezza L')); q.appendChild(campo('t1', 'Profondità sull\'albero')); q.appendChild(campo('mz', 'Quota sul mozzo, d + t₂')); q.appendChild(campo('gioco', 'Gioco sopra la linguetta'));
  if (!st.esito) q.appendChild(h('button', { class: 'eb prim', text: 'Verifica', onclick: function () { var K = (e.f === 'A' ? ['L'] : []).concat(['t1', 'mz', 'gioco']), n = {}; if (!val.s || K.some(function (k) { n[k] = parseFloat(String(val[k] || '').replace(',', '.')); return isNaN(n[k]); })) { if (!q.querySelector('.fbk')) q.appendChild(h('div', { class: 'fbk no', text: 'Completa tutti i campi.' })); return; } st.esito = { s: val.s === e.q.b + ' × ' + num(e.q.h) }; K.forEach(function (k) { st.esito[k] = Math.abs(n[k] - (k === 'L' ? e.L : e[k])) < 0.011; }); st.esito.ok = Object.keys(st.esito).every(function (k) { return st.esito[k]; }); esito(st.esito.ok); fo.innerHTML = carte(figScegli(e)); upd(); } }));
  else { q.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Controlla i valori in arancio' })); q.appendChild(h('div', { style: 'margin:6px 0', text: 'Si scrive: ' + sigla(e) + '. Sul mozzo ' + e.d + ' + ' + num(e.q.t2) + ' = ' + num(e.mz) + ' mm. Il gioco è t₁ + t₂ − h = ' + num(e.q.t1) + ' + ' + num(e.q.t2) + ' − ' + num(e.q.h) + ' = ' + num(e.gioco) + ' mm.' })); }
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb' + (st.esito ? ' prim' : ''), text: 'Altro albero', onclick: nuova }), punti(st)]));
 }
 nuova();
}

/* ================= riconosci la cava ================= */
var PAR = { d: 40, Lm: 60, fine: 58, b: 12, h: 8, t1: 5, t2: 3.8, L: 24 }, PAD = { d: 30, Lm: 60, fine: 58, b: 8, h: 11, D: 28, t1: 8, t2: 3.8 };
var CAVE = { A: { n: 'linguetta di forma A', p: 'La fresa a bottone gira attorno a un asse perpendicolare all\'albero: lascia estremità tonde viste dall\'alto e pareti dritte in sezione.' }, B: { n: 'linguetta di forma B, fatta con fresa a disco', p: 'La fresa a disco entra ed esce lungo un arco: in sezione le estremità salgono curve, dall\'alto la cava sembra quasi un rettangolo.' }, disco: { n: 'linguetta a disco', p: 'La fresa entra soltanto in profondità: in sezione il fondo è un unico arco.' }, aperta: { n: 'linguetta diritta, aperta verso l\'estremità dell\'albero', p: 'La fresa a disco esce dalla testa dell\'albero: da una parte resta l\'arco, dall\'altra la cava è aperta.' } };
function parCava(t) { return C.completa(Object.assign({ tipo: t }, t === 'disco' ? PAD : PAR, t === 'aperta' ? { x0: 24 } : {})); }
function figCava(t, v) { // v: 'alto' vista dall'alto dell'albero, 'lungo' albero con sezione parziale
 if (v === 'alto') return S.vista(C.albero(t, parCava(t)), 'B', { soloVisibili: true }); var p = parCava(t), I = C.gruppo(p); if (t === 'aperta') I.aperti = { albero: [{ x0: p.x0 - 14, x1: p.fine + 1, z0: p.d / 2 - p.t1 - 3.5 }] }; return C.lunga(I, { solo: ['albero'] });
}
var MOZ = { giusto: { n: 'Cava passante: il mozzo si infila sulla linguetta già montata.' }, cieca: { n: 'Cava chiusa: la linguetta, già nell\'albero, non può entrare.', p: { cavaMozzo: 'cieca' } }, niente: { n: 'Manca la cava: la linguetta batte contro la faccia del mozzo.', p: { cavaMozzo: 'niente' } }, bassa: { n: 'Cava poco profonda: la linguetta sporge 3 mm dall\'albero e non ci sta.', p: { t2: 1.2 } } };
function figMozzo(k) { var p = C.completa(Object.assign({ tipo: 'A', R: 34 }, PAR, MOZ[k].p)), I = C.gruppo(p); I.p.R = 34; return C.lunga(I, { solo: ['mozzo'] }); }
function genVista(rnd) {
 rnd = rnd || Math.random; if (rnd() < 0.2) { var m = mescola(Object.keys(MOZ), rnd); return { t: 'Linguetta 12 × 8 su albero ⌀40, cava dell\'albero profonda 5 mm. Quale mozzo si può montare?', fig: m.map(figMozzo), ok: m.indexOf('giusto'), per: m.map(function (k) { return MOZ[k].n; }), chi: 'mozzo' }; }
 var K = Object.keys(CAVE), t = K[Math.floor(rnd() * 4)], v = rnd() < 0.5 ? 'alto' : 'lungo', o = mescola(K, rnd); return { t: (v === 'alto' ? 'Quale vista dall\'alto' : 'Quale vista di fronte, con sezione parziale,') + ' mostra la cava per ' + CAVE[t].n + '?', fig: o.map(function (k) { return figCava(k, v); }), ok: o.indexOf(t), per: o.map(function (k) { return 'Cava per ' + CAVE[k].n + '. ' + (k === t ? CAVE[k].p : ''); }), chi: t + v };
}
function toolVista(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = esitoDi('vista', st, opts), fo = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px' }), q = h('div', { style: 'font-size:16px;margin-bottom:10px' }), pie = h('div', {}), ult = '';
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'pan' }, [q, fo, pie])]));
 function nuova() { var e; do { e = genVista(); } while (e.chi === ult); ult = e.chi; st.ex = e; st.esito = null; upd(); }
 function upd() {
  var e = st.ex; q.textContent = e.t; fo.innerHTML = ''; pie.innerHTML = ''; var B = e.fig.reduce(function (a, R) { return [Math.min(a[0], R.box[0]), Math.min(a[1], R.box[1]), Math.max(a[2], R.box[2]), Math.max(a[3], R.box[3])]; }, [1e9, 1e9, -1e9, -1e9]);
  e.fig.forEach(function (R, i) { fo.appendChild(h('button', { class: 'carta', 'aria-label': 'disegno ' + (i + 1), style: 'padding:0;border:3px solid ' + (st.esito ? (i === e.ok ? 'var(--ok)' : i === st.scelta ? 'var(--rv)' : 'transparent') : 'transparent') + ';cursor:pointer;border-radius:10px;font:inherit;text-align:left', html: sv(disegno(R), B, '230px') + (st.esito ? '<div style="color:#1b2233;font-size:13px;padding:0 10px 10px">' + U.esc(e.per[i]) + '</div>' : ''), onclick: function () { if (st.esito) return; st.scelta = i; st.esito = { ok: i === e.ok }; esito(i === e.ok); upd(); } })); });
  if (st.esito) pie.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è quello' })); pie.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: nuova }), punti(st)]));
 }
 nuova();
}

/* ================= confronta ================= */
var COP = { d: 40, Lm: 56, b: 12, h: 8, L: 32, t1: 5 };
var TIPI = {
 linguetta: { n: 'Linguetta', p: { tipo: 'A', t2: 3.9 }, gioco: 'sopra', tocca: 'i fianchi', passa: 'pressione sui fianchi', centro: true, albero: 'Cava fresata, chiusa', nota: 'Facce parallele. Preme con i fianchi ed è sollecitata a taglio. Albero e mozzo restano ben centrati e il mozzo può scorrere lungo l\'asse: serve un bloccaggio.' },
 disco: { n: 'Linguetta a disco', p: { tipo: 'disco', d: 30, b: 8, h: 11, D: 28, t1: 8, t2: 3.9 }, gioco: 'sopra', tocca: 'i fianchi', passa: 'pressione sui fianchi', centro: true, albero: 'Cava ad arco, profonda', nota: 'Lavora come la linguetta normale. La cava costa poco ma indebolisce l\'albero. La linguetta si orienta da sola: è comoda sulle estremità coniche.' },
 chiavetta: { n: 'Chiavetta incassata', p: { tipo: 'B', L: 20, t2: 3, largh: 10.8 }, gioco: 'ai fianchi', tocca: 'le facce sopra e sotto', passa: 'attrito', centro: false, albero: 'Cava fresata, chiusa', nota: 'È un cuneo con inclinazione dell\'1%, forzato tra albero e mozzo. Trasmette per attrito e blocca anche lungo l\'asse, ma sposta il mozzo dal centro.' },
 ribassata: { n: 'Chiavetta ribassata', p: { tipo: 'spianatura', t2: 7, largh: 10.8 }, gioco: 'ai fianchi', tocca: 'le facce sopra e sotto', passa: 'attrito', centro: false, albero: 'Solo una spianatura', nota: 'Costa meno della incassata, ma con urti e vibrazioni si allenta più facilmente: si trasmette circa metà del momento che regge l\'albero.' },
 concava: { n: 'Chiavetta ribassata concava', p: { tipo: 'niente', h: 6, t2: 6, largh: 10.8 }, gioco: 'ai fianchi', tocca: 'le facce sopra e sotto', passa: 'attrito', centro: false, albero: 'Nessuna lavorazione', nota: 'La faccia sotto segue il cilindro dell\'albero. È la più economica, e trasmette circa un quarto del momento che regge l\'albero.' }
};
function figTipo(k) { var I = C.gruppo(Object.assign({}, COP, TIPI[k].p)), L = C.lunga(I), R = C.traversa(I); return [['Sezione per l\'asse', sv(disegno(L), L.box, '300px'), L], ['Sezione trasversale', sv(disegno(R), R.box, '300px'), R]]; }
function genConfronta(rnd) {
 rnd = rnd || Math.random; var K = Object.keys(TIPI), k = K[Math.floor(rnd() * K.length)], t = TIPI[k], q = Math.floor(rnd() * 4), o, g2;
 if (q === 0) { g2 = t.n; o = [g2].concat(mescola(K.filter(function (x) { return x !== k; }), rnd).slice(0, 3).map(function (x) { return TIPI[x].n; })); }
 if (q === 1) { g2 = t.gioco === 'sopra' ? 'Sopra, tra linguetta e mozzo' : 'Ai due fianchi'; o = ['Sopra, tra linguetta e mozzo', 'Ai due fianchi', 'Sotto, tra albero e chiave', 'Da nessuna parte']; }
 if (q === 2) { g2 = t.passa === 'attrito' ? 'Con l\'attrito delle facce sopra e sotto' : 'Con la pressione sui fianchi'; o = ['Con l\'attrito delle facce sopra e sotto', 'Con la pressione sui fianchi', 'Con l\'attrito tra albero e foro, senza chiave', 'Con la pressione sulle due estremità']; }
 if (q === 3) { g2 = t.albero; o = ['Cava fresata, chiusa', 'Cava ad arco, profonda', 'Solo una spianatura', 'Nessuna lavorazione']; }
 o = mescola(o, rnd); return { k: k, t: ['Che tipo di collegamento è?', 'Dove resta il gioco?', 'Come passa il momento torcente?', 'Che lavorazione serve sull\'albero?'][q], o: o, ok: o.indexOf(g2), per: t.n + '. ' + t.nota };
}
function toolConfronta(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = esitoDi('confronta', st, opts), fo = carta(), q = h('div', {}), scelto = 'linguetta';
 el.appendChild(griglia([fo, h('div', { class: 'nt', text: 'I giochi sono disegnati più grandi del vero.' })], [q]));
 function upd() {
  var e = st.ex && st.ex.k ? st.ex : null; q.innerHTML = ''; fo.innerHTML = carte(figTipo(e ? e.k : scelto));
  if (!e) { q.appendChild(h('h3', { text: 'Scegli il collegamento' })); Object.keys(TIPI).forEach(function (k) { q.appendChild(h('button', { class: 'eb' + (k === scelto ? ' on' : ''), text: TIPI[k].n, onclick: function () { scelto = k; upd(); } })); }); var t = TIPI[scelto]; q.appendChild(h('ul', { class: 'com', style: 'margin-top:10px' }, ['Si toccano ' + t.tocca + '.', 'Il gioco resta ' + t.gioco + '.', 'Il momento passa per ' + t.passa + '.', 'Sull\'albero: ' + t.albero.charAt(0).toLowerCase() + t.albero.slice(1) + '.'].map(function (x) { return h('li', { text: x }); }))); q.appendChild(h('div', { style: 'margin:8px 0', text: t.nota })); }
  else { q.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: e.t })); e.o.forEach(function (x, i) { q.appendChild(h('button', { class: 'eb', style: 'display:block;width:100%;text-align:left;margin:4px 0' + (st.esito ? (i === e.ok ? ';border-color:var(--ok)' : i === st.scelta ? ';border-color:var(--rv)' : '') : ''), text: x, onclick: function () { if (st.esito) return; st.scelta = i; st.esito = { ok: i === e.ok }; esito(i === e.ok); upd(); } })); }); if (st.esito) { q.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Era: ' + e.o[e.ok] })); q.appendChild(h('div', { style: 'margin:6px 0', text: e.per })); } }
  q.appendChild(h('div', { style: 'margin-top:10px' }, [h('button', { class: 'eb prim', text: e ? 'Altra domanda' : '★ Mettiti alla prova', onclick: function () { st.ex = genConfronta(); st.esito = null; st.scelta = undefined; upd(); } }), e ? h('button', { class: 'eb', text: 'Torna al confronto', onclick: function () { scelto = e.k; st.ex = null; upd(); } }) : null, punti(st)].filter(Boolean)));
 }
 upd();
}

/* ================= caccia all'errore ================= */
var BASE = { tipo: 'A', d: 40, Lm: 56, b: 12, h: 8, L: 36, t1: 5, t2: 3.9 };
var ERR = {
 gioco: ['La linguetta tocca il fondo della cava del mozzo', 'Sopra la linguetta deve restare gioco: lavora sui fianchi. Così il mozzo si forzerebbe come con una chiavetta e perderebbe il centraggio.', { p: { t2: 3 } }],
 tratt: ['La linguetta è tratteggiata nella sezione per l\'asse', 'Tagliata per il lungo la linguetta resta bianca. Si tratteggia solo nella sezione trasversale.', { l: { interi: { linguetta: false } } }],
 albero: ['L\'albero è sezionato per tutta la lunghezza', 'Un albero pieno non si seziona per il lungo: si apre solo la zona della cava, con una sezione parziale.', { p: { senzaFinestra: true }, l: { interi: { albero: false } } }],
 cieca: ['La cava del mozzo è chiusa', 'La linguetta si monta prima nell\'albero: il mozzo deve poterci scorrere sopra, quindi la sua cava va da parte a parte.', { p: { cavaMozzo: 'cieca' } }],
 fianchi: ['C\'è gioco ai fianchi della linguetta', 'La linguetta trasmette il momento con i fianchi: devono toccare le pareti delle cave. Il gioco ai fianchi è delle chiavette.', { p: { largh: 10.6 } }],
 fondo: ['La linguetta non appoggia sul fondo della cava dell\'albero', 'La linguetta sta sul fondo della cava dell\'albero; il gioco va tutto sopra.', { p: { alza: 0.9 } }],
 bianca: ['Nella sezione trasversale la linguetta non è tratteggiata', 'Tagliata di traverso la linguetta si tratteggia, come l\'albero. Resta bianca solo quando è tagliata per il lungo.', { t: { interi: { linguetta: true } } }],
 uguale: ['Albero e mozzo hanno lo stesso tratteggio', 'Pezzi diversi a contatto vanno distinti con un altro verso o un altro passo.', { l: { tr: { mozzo: C.TR.albero } }, t: { tr: { mozzo: C.TR.albero } } }],
 nessuno: ['Nessun errore', 'Il disegno è corretto: gioco sopra la linguetta, fianchi a contatto, linguetta bianca per il lungo e tratteggiata di traverso.', {}]
};
function figErrore(k) { var o = ERR[k][2], I = C.gruppo(Object.assign({}, BASE, o.p)), L = C.lunga(I, o.l), R = C.traversa(I, o.t); return [['Sezione per l\'asse', sv(disegno(L), L.box, '330px')], ['Sezione trasversale', sv(disegno(R), R.box, '330px')]]; }
function genErrore(rnd, k) { rnd = rnd || Math.random; var K = Object.keys(ERR); k = k || K[Math.floor(rnd() * K.length)]; var o = mescola([k].concat(mescola(K.filter(function (x) { return x !== k; }), rnd).slice(0, 3)), rnd); return { k: k, o: o, ok: o.indexOf(k) }; }
function toolErrore(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = esitoDi('errore', st, opts), fo = carta(), fo2 = carta(), q = h('div', {}), ult = ''; fo2.style.marginTop = '10px'; el.appendChild(griglia([fo, h('div', { class: 'nt', text: 'I giochi giusti sono disegnati più grandi del vero.' }), fo2], [q]));
 function nuova() { var e; do { e = genErrore(); } while (e.k === ult); ult = e.k; st.ex = e; st.esito = null; fo.innerHTML = carte(figErrore(e.k)); fo2.style.display = 'none'; upd(); }
 function upd() {
  var e = st.ex; q.innerHTML = ''; q.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: 'Collegamento con linguetta di forma A. Che cosa non va?' })); e.o.forEach(function (k, i) { q.appendChild(h('button', { class: 'eb', style: 'display:block;width:100%;text-align:left;margin:4px 0' + (st.esito ? (i === e.ok ? ';border-color:var(--ok)' : i === st.scelta ? ';border-color:var(--rv)' : '') : ''), text: ERR[k][0], onclick: function () { if (st.esito) return; st.scelta = i; st.esito = { ok: i === e.ok }; esito(i === e.ok); if (e.k !== 'nessuno') { fo2.innerHTML = '<div style="flex:1 0 100%;color:#1b2233;font-size:14px;padding:8px 10px 0">Disegno corretto</div>' + carte(figErrore('nessuno')); fo2.style.display = 'flex'; } upd(); } })); });
  if (st.esito) { q.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Era: ' + ERR[e.k][0].charAt(0).toLowerCase() + ERR[e.k][0].slice(1) })); q.appendChild(h('div', { style: 'margin:6px 0', text: ERR[e.k][1] })); } q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altro disegno', onclick: nuova }), punti(st)]));
 }
 nuova();
}

var TOOLS = [{ id: 'scegli', title: 'Scegli linguetta e cave', units: ['d14-3', 'd14-2'] }, { id: 'vista', title: 'Riconosci la cava', units: ['d14-4', 'd14-2'] }, { id: 'confronta', title: 'Linguetta o chiavetta?', units: ['d14-1', 'd14-5'] }, { id: 'errore', title: 'Caccia all\'errore nel collegamento', units: ['d14-4', 'd14-1'] }];
var FN = { scegli: toolScegli, vista: toolVista, confronta: toolConfronta, errore: toolErrore };
g.AtlasDisB14 = { version: '1.0', tools: TOOLS, mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || toolScegli)(a, opts); g.DisBanco.sistema(a); },
 _core: { genScegli: genScegli, sigla: sigla, gruppoDi: gruppoDi, figScegli: figScegli, CAVE: CAVE, figCava: figCava, parCava: parCava, MOZ: MOZ, figMozzo: figMozzo, genVista: genVista, TIPI: TIPI, COP: COP, figTipo: figTipo, genConfronta: genConfronta, ERR: ERR, BASE: BASE, figErrore: figErrore, genErrore: genErrore, disegno: disegno } };
if (typeof module !== 'undefined') module.exports = g.AtlasDisB14;
})(typeof window !== 'undefined' ? window : globalThis);
