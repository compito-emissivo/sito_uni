/* Analisi · impaginazione comune dei laboratori del 2° semestre (AnBanco): un laboratorio è una descrizione, qui si costruisce la pagina.
 * AnBanco.atlante(N, [laboratori]) → oggetto AtlasAnB<N> (tools, mount, _core). Un laboratorio:
 *  { id, title, desc, units, dati: titolo del riquadro dei valori,
 *    par: [{ id, nome, opz: [[valore, testo]], val }                          → menu
 *          { id, nome, min, max, passo, val, cifre, se(p) }]                  → cursore (min, max, val anche funzioni di p; se(p) falso = nascosto)
 *    figure: [{ titolo, vista(p), disegna(G, p, cop), segue: 1 se la vista dipende dai cursori }]                  → grafici AnGraf; cop = domanda aperta
 *              iso: 1 = stessa scala sui due assi, 2 = anche senza griglia; gira: [giro, altezza] = figura nello spazio che si gira (disegnata con AlgLab2)
 *    fisse: ['id', ...]  parametri che cambiano la vista (di norma tutti i menu)
 *    valori(p) → [[nome, valore]], tabella(p) → html, nota(p) → testo, legenda: testo sotto la figura
 *    scorri: 'id' (▶ fa andare quel cursore da un estremo all'altro),
 *    domande: [[tipo, nome, unità, genera]]  genera() → { testo, opz, ok | forma: 'num', atteso, tol, sol, p: parametri della figura, vedi: true se la figura non svela niente }
 *    casi: { 'b12-P1': {parametri} } }                                        → esercizi del sito che si aprono con i loro numeri
 * Palestra (si scrive la risposta e il sito la controlla con i numeri): { id, title, desc, units, var: 'x' | 't' | 'n', come: testo, esempi,
 *    tipi: [[tipo, nome, unità, genera]] } genera() → { testo, prova(testo) → '' oppure che cosa non va, aiuti: [...], sol }.
 * Pronte: AnBanco.leggi(testo, v), AnBanco.primitiva({f, da, a}) e AnBanco.uguale({f, da, a | punti}) che restituiscono `prova`. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var C = g.AnCalc || (typeof require !== 'undefined' ? require('./calc.js') : null);
var R = g.AnGraf || (typeof require !== 'undefined' ? require('./grafico.js') : null);
var h = U.h;
function val(x, p) { return typeof x === 'function' ? x(p) : x; }

/* ================= conti comuni ================= */
/* integrale di f su [a, b]: Gauss–Legendre a 8 punti su n pezzi (estremi mai toccati) */
var GX = [0.1834346424956498, 0.525532409916329, 0.7966664774136267, 0.9602898564975363], GW = [0.362683783378362, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
function integra(f, a, b, n) { n = n || 60; var s = 0, H = (b - a) / n / 2; for (var i = 0; i < n; i++) { var c = a + (2 * i + 1) * H; for (var k = 0; k < 4; k++) s += GW[k] * (f(c + H * GX[k]) + f(c - H * GX[k])); } return s * H; }
function deriva(f, x, H) { H = H || 1e-3 * Math.max(1, Math.abs(x)); var a = (f(x + H) - f(x - H)) / (2 * H), b = (f(x + H / 2) - f(x - H / 2)) / H; return (4 * b - a) / 3; }
/* zero di f tra a e b (segni opposti) */
function zero(f, a, b) { var fa = f(a); for (var i = 0; i < 200; i++) { var m = (a + b) / 2, y = f(m); if (y === 0) return m; if ((y > 0) === (fa > 0)) { a = m; fa = y; } else b = m; } return (a + b) / 2; }
/* Runge–Kutta 4 per sistemi: F(t, y) → y′; un passo */
function rk(F, t, y, H) { function so(a, b, k) { return a.map(function (v, i) { return v + k * b[i]; }); } var a = F(t, y), b = F(t + H / 2, so(y, a, H / 2)), c = F(t + H / 2, so(y, b, H / 2)), d = F(t + H, so(y, c, H)); return y.map(function (v, i) { return v + H / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i]); }); }
/* funzione spezzata per punti [x, y] ordinati: comoda per G.funzione */
function perPunti(P) { return function (x) { var n = P.length; if (!n || x < P[0][0] || x > P[n - 1][0]) return NaN; var a = 0, b = n - 1; while (b - a > 1) { var m = (a + b) >> 1; if (P[m][0] <= x) a = m; else b = m; } if (a === b) return P[a][1]; var k = (x - P[a][0]) / (P[b][0] - P[a][0] || 1); return P[a][1] + k * (P[b][1] - P[a][1]); }; }

/* area tra il grafico di f e l'asse x: positiva verde, negativa arancione (b < a: tutto al contrario) */
function area(G, f, a, b, alfa) {
 var s = b < a ? -1 : 1, da = Math.max(G.V[0], Math.min(a, b)), al = Math.min(G.V[1], Math.max(a, b)), A = G.px(da), B = G.px(al), y0 = G.py(0), ctx = G.ctx; if (!(al > da)) return; ctx.save(); ctx.globalAlpha = alfa || 0.3;
 for (var X = A; X < B; X += 1) { var y = f(G.ix(X + 0.5)); if (!isFinite(y)) continue; var Y = Math.max(-50, Math.min(G.H + 50, G.py(y))); ctx.fillStyle = y * s > 0 ? R.COL.ok : R.COL.no; ctx.fillRect(X, Math.min(Y, y0), Math.min(1.02, B - X), Math.abs(Y - y0)); } ctx.restore();
}
function rett(G, x1, x2, y, col, alfa) { var ctx = G.ctx, X = G.px(x1), W = G.px(x2) - X, Y = G.py(y), Z = G.py(0); ctx.save(); ctx.globalAlpha = alfa || 0.3; ctx.fillStyle = col; ctx.fillRect(X, Math.min(Y, Z), W, Math.abs(Y - Z)); ctx.globalAlpha = 0.9; ctx.strokeStyle = col; ctx.lineWidth = 1; if (W > 3) ctx.strokeRect(X, Math.min(Y, Z), W, Math.abs(Y - Z)); ctx.restore(); }

/* ================= formule scritte a mano ================= */
var NOMI = 'arctan|arcsen|arcsin|arccos|arctg|atan|asin|acos|atg|senh|sinh|cosh|tanh|tgh|sqrt|cbrt|radq|rad3|sen|sin|cos|tan|exp|log|abs|tg|ln|pi';
function leggi(testo, v) {
 var s = String(testo).replace(/\s*[+]\s*c\s*$/i, ''); if (v && v !== 'x') s = s.replace(new RegExp('(' + NOMI + ')|' + v, 'gi'), function (m, k) { return k || 'x'; });
 var q = C.formula(s); if (q.errore && v && v !== 'x') q.errore = q.errore.replace('usa x,', 'usa ' + v + ',').replace('formula in x', 'formula in ' + v); return q;
}
function vicini(a, b, e) { return Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b)); }
function punti(q, m) { if (q.punti) return q.punti; var o = [], i; for (i = 1; i <= m; i++) o.push(q.da + (q.a - q.da) * (i - 0.37) / m); return o; }
function n4(x) { return N.fmt(x, 4); }
/* la risposta F è una primitiva di q.f su ]q.da, q.a[ */
function primitiva(q) { return function (testo) {
 var F = leggi(testo, q.v); if (F.errore) return F.errore; var P = punti(q, 14), i;
 for (i = 0; i < P.length; i++) if (!isFinite(F.f(P[i]))) return 'La tua F non è definita in ' + (q.v || 'x') + ' = ' + n4(P[i]) + ': deve andare bene su tutto l\'intervallo.';
 for (i = 0; i < P.length; i++) { var d = deriva(F.f, P[i], 2e-3 * Math.min(1, q.a - q.da)), y = q.f(P[i]); if (!vicini(d, y, 1e-5)) { var k = d / y, c = P.every(function (x) { return vicini(deriva(F.f, x, 2e-3 * Math.min(1, q.a - q.da)), k * q.f(x), 1e-5); }); return c && Math.abs(k) > 1e-9 ? 'Quasi: derivando esce ' + n4(k) + ' volte la funzione di partenza. È sbagliata solo una costante moltiplicativa.' : 'Derivando la tua F, in ' + (q.v || 'x') + ' = ' + n4(P[i]) + ' esce ' + n4(d) + ', ma la funzione vale ' + n4(y) + '.'; } }
 return ''; }; }
/* la risposta coincide con q.f nei punti provati */
function uguale(q) { return function (testo) { var F = leggi(testo, q.v); if (F.errore) return F.errore; var P = punti(q, 12), i; for (i = 0; i < P.length; i++) { var y = F.f(P[i]), w = q.f(P[i]); if (!isFinite(y)) return 'La tua formula non è definita in ' + (q.v || 'x') + ' = ' + n4(P[i]) + '.'; if (!vicini(y, w, 1e-7)) return q.dice ? q.dice(P[i], y, w) : 'In ' + (q.v || 'x') + ' = ' + n4(P[i]) + ' la tua formula dà ' + n4(y) + ', ma il valore giusto è ' + n4(w) + '.'; } return ''; }; }

/* la risposta u(t) risolve il problema di Cauchy: q.u = soluzione esatta, q.dati = [[t0, u0], [t0, u′0]], q.eq(t, u, u′) = derivata più alta (per dire che cosa non torna) */
function cauchy(q) { return function (testo) {
 var F = leggi(testo, 't'); if (F.errore) return F.errore; var D = q.dati, t0 = D[0][0], y = F.f(t0); if (!isFinite(y)) return 'La tua funzione non è definita in t = ' + n4(t0) + ', dove c\'è il dato.';
 var P = punti(q, 12), giusta = P.every(function (t) { return vicini(F.f(t), q.u(t), 1e-6); }); if (giusta) return '';
 var d = function (x) { return deriva(F.f, x, 1e-3); }, d2 = function (x) { var H = 2e-3; return (-F.f(x + 2 * H) + 16 * F.f(x + H) - 30 * F.f(x) + 16 * F.f(x - H) - F.f(x - 2 * H)) / (12 * H * H); }, ris = P.every(function (t) { var a = D.length > 1 ? d2(t) : d(t), b = q.eq(t, F.f(t), d(t)); return vicini(a, b, 1e-4); });
 if (!vicini(y, D[0][1], 1e-6)) return (ris ? 'Risolve l\'equazione, ma' : 'Primo controllo:') + ' in t = ' + n4(t0) + ' vale ' + n4(y) + ' invece di ' + n4(D[0][1]) + '.';
 if (D.length > 1 && !vicini(d(t0), D[1][1], 1e-6)) return (ris ? 'Risolve l\'equazione e parte dal punto giusto, ma' : 'Primo controllo:') + ' in t = ' + n4(t0) + ' la derivata vale ' + n4(d(t0)) + ' invece di ' + n4(D[1][1]) + '.';
 var t = P[5]; return 'I dati iniziali tornano, ma l\'equazione no: in t = ' + n4(t) + ' la derivata ' + (D.length > 1 ? 'seconda ' : '') + 'della tua funzione vale ' + n4(D.length > 1 ? d2(t) : d(t)) + ', mentre l\'equazione chiede ' + n4(q.eq(t, F.f(t), d(t))) + '.'; }; }
/* ragnatela di x_{n+1} = f(x_n): scalette e spirali; da è l'altezza di partenza del primo segmento */
function ragnatela(G, f, x0, n) { var P = [[x0, 0]], x = x0, i; for (i = 0; i < n; i++) { var y = f(x); if (!isFinite(y) || Math.abs(y) > 1e9) break; P.push([x, y], [y, y]); x = y; } spezzata(G, P, { col: R.COL.x0, larg: 1.8 }); G.punto(x0, 0, { col: R.COL.ok, et: 'x₀' }); return P; }
/* punti (n, x_n) uniti da un filo */
function punti2(G, X, n0, col, et) { spezzata(G, X.map(function (y, i) { return [n0 + i, y]; }), { col: col, larg: 1, tratt: true }); X.forEach(function (y, i) { if (isFinite(y)) G.punto(n0 + i, y, { col: col, r: 4, et: et && i === X.length - 1 ? et : undefined }); }); }
/* dove va x_{n+1} = f(x_n, n): 'più', 'meno', 'due' (salta fra due valori), 'altro' oppure il numero L fra i candidati */
function destino(f, x0, L, n0) { var x = x0, a = NaN, b = NaN, i, N = 6000; for (i = 0; i < N; i++) { a = b; b = x; x = f(x, (n0 || 0) + i); if (!(Math.abs(x) < 1e7)) return x > 0 ? 'più' : x < 0 ? 'meno' : 'altro'; } for (i = 0; i < L.length; i++) if (Math.abs(x - L[i]) < 2e-3 && Math.abs(b - L[i]) < 2e-3) return L[i]; return Math.abs(x - a) < 1e-6 && Math.abs(x - b) > 1e-3 ? 'due' : 'altro'; }
/* spezzata per punti e campo di pendenze */
function spezzata(G, P, q) { q = q || {}; var ctx = G.ctx, su = false; ctx.save(); ctx.beginPath(); ctx.rect(6, 6, G.W - 12, G.H - 12); ctx.clip(); ctx.strokeStyle = q.col || '#fff'; ctx.lineWidth = q.larg || 2; ctx.lineJoin = 'round'; ctx.setLineDash(q.tratt ? [6, 5] : []); ctx.beginPath(); P.forEach(function (p) { if (!isFinite(p[0]) || !isFinite(p[1])) { su = false; return; } var X = Math.max(-3000, Math.min(6000, G.px(p[0]))), Y = Math.max(-3000, Math.min(6000, G.py(p[1]))); if (su) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); su = true; }); ctx.stroke(); ctx.restore(); }
function campo(G, m) { var ctx = G.ctx, i, j, nx = Math.max(12, Math.round(G.W / 32)), ny = Math.max(8, Math.round(G.H / 32)); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.2; for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var X = 6 + (i + 0.5) * (G.W - 12) / nx, Y = 6 + (j + 0.5) * (G.H - 12) / ny, k = m(G.ix(X), G.iy(Y)); if (k !== k) continue; var dx = 1 / (G.V[1] - G.V[0]) * (G.W - 12), dy = -Math.max(-1e6, Math.min(1e6, k)) / (G.V[3] - G.V[2]) * (G.H - 12), l = Math.hypot(dx, dy) / 9; ctx.beginPath(); ctx.moveTo(X - dx / l, Y - dy / l); ctx.lineTo(X + dx / l, Y + dy / l); ctx.stroke(); } ctx.restore(); }

/* ================= laboratorio con figura ================= */
function partenza(c, p0) {
 var p = {}; c.par.forEach(function (q) { p[q.id] = q.opz ? q.val === undefined ? q.opz[0][0] : q.val : undefined; }); var k; for (k in p0 || {}) p[k] = p0[k];
 c.par.forEach(function (q) { if (!q.opz && p[q.id] === undefined) p[q.id] = val(q.val, p); }); return stringi(c, p);
}
function stringi(c, p) { c.par.forEach(function (q) { if (q.opz) { if (!q.opz.some(function (o) { return o[0] === p[q.id]; })) p[q.id] = q.opz[0][0]; } else { var a = val(q.min, p), b = val(q.max, p); if (typeof p[q.id] !== 'number' || isNaN(p[q.id])) p[q.id] = val(q.val, p); p[q.id] = Math.max(a, Math.min(b, p[q.id])); } }); return p; }
function laboratorio(el, opts, blocco, c) {
 var st = U.nuovoStato(), p = partenza(c), cas = opts.dati && c.casi && c.casi[opts.dati]; if (cas) p = partenza(c, cas); st.caso = cas ? opts.dati : null;
 var com = h('div', {}), righe = {}, nota = h('div', { class: 'nt', style: 'color:var(--tx);font-size:14px' }), tab = h('div', {}), raf = null, ba = null, grafici = [], deCaso = h('div', {});
 function cop() { return !!(st.ex && !st.esito); }
 function comandi() {
  com.innerHTML = ''; righe = {};
  c.par.forEach(function (q) {
   if (q.se && !q.se(p)) return; var r;
   if (q.opz) { var s = U.selettore(q.opz, p[q.id], function (v) { ferma(); esci(); p[q.id] = v; q.poi && q.poi(p); c.par.forEach(function (z) { if (!z.opz && z.rifai) p[z.id] = undefined; }); stringi(c, p); comandi(); viste(); upd(); }); s.setAttribute('aria-label', q.nome); r = h('div', { class: 'riga' }, [h('label', { text: q.nome }), s]); }
   else { r = U.cursore(q.nome, val(q.min, p), val(q.max, p), q.passo || 'any', p[q.id], q.um || '', function (v) { ferma(); p[q.id] = v; stringi(c, p); disegna(); }, q.cifre || 4); r.input.setAttribute('aria-label', q.nome); }
   righe[q.id] = r; com.appendChild(r);
  });
  if (c.scorri && righe[c.scorri]) { ba = h('button', { class: 'eb', text: '▶ ' + (c.scorriTesto || 'Fallo muovere'), onclick: function () { if (raf) ferma(); else parti(); } }); com.appendChild(h('div', { class: 'riga' }, [ba])); }
 }
 function esci() { if (st.ex) st.ex = null; st.caso = null; deCaso.innerHTML = ''; }
 function ferma() { if (raf) g.cancelAnimationFrame(raf); raf = null; if (ba) ba.textContent = '▶ ' + (c.scorriTesto || 'Fallo muovere'); }
 function parti() { var q = c.par.filter(function (z) { return z.id === c.scorri; })[0], a = val(q.min, p), b = val(q.max, p), t0 = null, da = p[q.id] >= b - 1e-9 ? a : p[q.id]; ba.textContent = '⏸ Ferma'; raf = g.requestAnimationFrame(function passo(ms) { if (!raf || !el.isConnected) { raf = null; return; } if (t0 === null) t0 = ms; var v = da + (b - a) * (ms - t0) / 1000 / (c.scorriSec || 8); if (q.passo) v = a + Math.round((v - a) / q.passo) * q.passo; if (v >= b) { p[q.id] = b; ferma(); } else { p[q.id] = v; raf = g.requestAnimationFrame(passo); } righe[q.id].set(p[q.id]); disegna(); }); }
 function viste() { grafici.forEach(function (G) { G.setBase(G.c.vista(p)); }); }
 (c.figure || []).forEach(function (f, i) { var G = R.crea({ vista: f.vista(p), titolo: f.titolo, iso: f.iso, gira: f.gira, classe: f.classe || (c.figure.length > 1 ? 'basso' : 'medio'), disegna: function (G) { if (cop() && !st.ex.vedi) { G.ctx.fillStyle = 'rgba(255,255,255,0.75)'; G.ctx.font = '14px system-ui,sans-serif'; if (!i) G.ctx.fillText('La figura compare dopo la risposta', 16, 26); return; } f.disegna(G, p, cop()); } }); G.c = f; grafici.push(G); });
 var pezzi = [com]; grafici.forEach(function (G) { if (c.figure.length > 1) pezzi.push(h('div', { class: 'nt', style: 'color:var(--tx)', text: G.c.titolo })); pezzi.push(G.nodo); }); if (c.legenda) pezzi.push(h('div', { class: 'nt', text: c.legenda }));
 var UI = U.struttura(el, c.title, [deCaso].concat(pezzi), c.domande.map(function (d) { return [d[0], d[1]]; }), nuova, c.dati || 'Valori'); UI.extra.appendChild(tab); UI.extra.appendChild(nota);
 var esito = U.esitoFn('b' + blocco, st, opts);
 function disegna() { var k = cop(); grafici.forEach(function (G) { if (G.c.segue) G.setBase(G.c.vista(p)); G.aggiorna(); }); UI.dati.classList.toggle('veil', k); UI.dati.setAttribute('aria-hidden', k ? 'true' : 'false'); if (k) { UI.kv.innerHTML = '<b>Valori</b><span>coperti</span>'; tab.innerHTML = ''; nota.textContent = 'Coperto finché non rispondi.'; } else { UI.kv.innerHTML = U.kvHtml(c.valori(p)); tab.innerHTML = c.tabella ? c.tabella(p) : ''; nota.textContent = c.nota ? c.nota(p) || '' : ''; } com.style.display = k ? 'none' : ''; }
 function upd() { disegna(); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); }); }
 function nuova(tipo) { ferma(); esci(); var e = domanda(c, tipo); if (e.p) p = partenza(c, e.p); st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; comandi(); viste(); upd(); }
 if (st.caso) deCaso.appendChild(h('div', { class: 'nt', style: 'color:var(--tx);margin:0 0 6px', text: 'Impostato con i numeri dell\'esercizio ' + st.caso.replace(/^b\d+-/, '') + '. Cambia pure tutto.' }));
 comandi(); viste(); upd();
}
/* scritture superflue che escono dai numeri a caso: (3)/(…) → 3/(…), x^{1} → x, /(x) → /x */
function pulisci(s) { return s.replace(/([^}∫])\^\{1\}(?!\d)/g, '$1').replace(/(^|[^\d,.])1\/1(?![\d.,])/g, '$11').replace(/(^|[ (=])1·(?=[a-z√(])/g, '$1').replace(/(^|[}=] )\((\d+|[a-z])\)·/g, '$1$2·').replace(/(^|In |di |= )\((−?\d*(?:x²?)?(?:\^\{\d+\})?)\)\//g, '$1$2/').replace(/([^a-zà-ú)]) ?\/\(([a-z]|\d+)\)/gi, '$1/$2').replace(/([A-C)])\/\(([a-z]|\d+)\)/g, '$1/$2'); }
function domanda(c, tipo) { var d = (c.domande || c.tipi).filter(function (z) { return z[0] === tipo; })[0], e = d[3](); e.tipo = tipo; e.tool = tipo; e.testo = pulisci(e.testo); if (e.sol) e.sol = pulisci(e.sol); return e; }

/* ================= palestra ================= */
function palestra(el, opts, blocco, c) {
 U.stile(); var st = U.nuovoStato(), e = null, aiuti = 0, fatto = false;
 var testo = h('div', { style: 'font-size:18px;line-height:1.5;margin:4px 0 10px' }), inp = h('input', { type: 'text', style: 'width:100%;max-width:520px', 'aria-label': 'la tua risposta', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }), msg = h('div', { role: 'status' }), aiuto = h('div', {}), sol = h('div', {}), punti = h('span', { class: 'nt', style: 'margin-left:8px' });
 var bC = h('button', { class: 'eb prim', text: 'Controlla', onclick: controlla }), bA = h('button', { class: 'eb', text: 'Un aiuto', onclick: function () { if (aiuti < e.aiuti.length) aiuti++; mostraAiuti(); } }), bS = h('button', { class: 'eb', text: 'Mostra la soluzione', onclick: function () { chiudi(false, 'Rifalla da capo tra un po\', senza guardare.'); } });
 var tipi = h('div', { class: 'riga' });
 inp.onkeydown = function (k) { if (k.key === 'Enter') { k.preventDefault(); if (fatto) nuova(e.tipo); else controlla(); } };
 function mostraAiuti() { aiuto.innerHTML = ''; e.aiuti.slice(0, aiuti).forEach(function (a, i) { aiuto.appendChild(h('div', { class: 'nt', style: 'color:var(--tx);font-size:14px', text: (i + 1) + '. ' + a })); }); bA.disabled = fatto || aiuti >= e.aiuti.length; bA.textContent = aiuti ? 'Un altro aiuto' : 'Un aiuto'; }
 function dillo(ok, t) { msg.innerHTML = ''; msg.appendChild(h('div', { class: ok === null ? 'nt' : 'fbk ' + (ok ? 'si' : 'no'), style: ok === null ? 'color:var(--rv);font-size:14px' : '', text: t })); }
 function controlla() { if (fatto) return; if (!inp.value.trim()) { dillo(null, 'Scrivi prima la tua risposta.'); return; } var r = e.prova(inp.value), illeggibile = c.leggi !== false && leggi(inp.value, c.var).errore; if (!r) chiudi(true, 'Giusto' + (aiuti ? ', con ' + (aiuti === 1 ? 'un aiuto' : aiuti + ' aiuti') : '')); else if (illeggibile) dillo(null, r); else { st.sbagli++; dillo(false, r); } }
 function chiudi(ok, t) { fatto = true; st.punti.tot++; if (ok) st.punti.ok++; dillo(ok, t); sol.innerHTML = ''; sol.appendChild(h('div', { class: 'nt', style: 'color:var(--tx);font-size:15px', text: 'Soluzione: ' + e.sol })); sol.appendChild(h('button', { class: 'eb prim', text: 'Un altro', onclick: function () { nuova(e.tipo); } })); bC.disabled = bS.disabled = true; mostraAiuti(); punti.textContent = 'Giusti ' + st.punti.ok + ' su ' + st.punti.tot; if (typeof opts.onResult === 'function') opts.onResult('atlas-b' + blocco + '-' + e.tool + '-' + (++st.n), ok); }
 function nuova(tipo, dato) { e = dato || domanda(c, tipo); e.tipo = e.tool = tipo; aiuti = 0; fatto = false; st.sbagli = 0; testo.textContent = e.testo; inp.value = ''; msg.innerHTML = sol.innerHTML = ''; bC.disabled = bS.disabled = false; mostraAiuti(); [].forEach.call(tipi.children, function (b, i) { var on = c.tipi[i][0] === tipo; b.className = 'eb' + (on ? ' on' : ''); b.setAttribute('aria-pressed', on); }); }
 c.tipi.forEach(function (t) { tipi.appendChild(h('button', { class: 'eb', text: t[1], onclick: function () { nuova(t[0]); } })); });
 el.appendChild(h('div', { class: 'fis' }, [h('div', { class: 'grid' }, [
  h('div', { class: 'pan' }, [h('h3', { text: c.title }), tipi, testo, h('div', { class: 'riga' }, [inp]), h('div', { class: 'riga' }, [bC, bA, bS, punti]), msg, aiuto, sol]),
  h('div', { class: 'pan' }, [h('h3', { text: 'Come si scrive' }), h('div', { class: 'nt', style: 'color:var(--tx);font-size:14px', 'data-grezzo': '', text: c.come }), h('div', { class: 'nt', 'data-grezzo': '', text: 'Esempi: ' + c.esempi }), h('h3', { text: 'Come viene controllata', style: 'margin-top:14px' }), h('div', { class: 'nt', text: c.controllo })])])]));
 nuova(c.tipi[0][0]);
}

/* ================= atlante di un blocco ================= */
function atlante(n, L, altro, nome) {      // nome: solo se il blocco è di un'altra materia (AtlasAlgB9…)
 var T = L.map(function (c) { var t = { id: c.id, title: c.title, desc: c.desc, units: c.units }; if (c.casi) t.compiti = Object.keys(c.casi); return t; });
 L.forEach(function (c) { (c.domande || c.tipi || []).forEach(function (d) { T.push({ id: d[0], title: d[1], units: [d[2]], nascosto: true }); }); });
 function uno(el, opts, c) { if (c.monta) c.monta(el, opts, n); else if (c.tipi) palestra(el, opts, n, c); else laboratorio(el, opts, n, c); }
 var A = { version: '1.0', tools: T, mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var S = L.filter(function (c) { return c.id === opts.tool; }); (S.length ? S : L).forEach(function (c) { var d = h('div', {}); el.appendChild(d); uno(d, opts, c); }); }, _core: { LAB: L } }, k;
 for (k in altro || {}) A._core[k] = altro[k]; g[nome || 'AtlasAnB' + n] = A; return A;
}
/* opzioni che sono testi: la giusta e le sbagliate diverse */
function scelta(testo, giusta, sbagliate, sol, p, vedi) { var o = U.opzioni(giusta, U.mescola(sbagliate)); return { testo: testo, opz: o.opz, ok: o.ok, sol: sol, p: p, vedi: vedi }; }
function numero(testo, atteso, sol, p, tol, vedi) { return { testo: testo, forma: 'num', atteso: atteso, tol: tol || 0.01, sol: sol, p: p, vedi: vedi }; }
/* monomio e polinomio scritti bene: testoPoli([3, 0, -2]) → '3x² − 2'; coefficienti dal grado più alto */
function apice(n) { return n === 1 ? '' : '^{' + String(n).replace('-', '−') + '}'; }
function testoPoli(c, v) { v = v || 'x'; var o = '', n = c.length - 1; c.forEach(function (k, i) { if (!k) return; var g = n - i, m = Math.abs(k); o += (o ? k < 0 ? ' − ' : ' + ' : k < 0 ? '−' : '') + (m === 1 && g ? '' : N.fmt(m, 6)) + (g ? v + apice(g) : ''); }); return o || '0'; }
function coef(k, s) { return k === 1 ? s : k === -1 ? '−' + s : String(k).replace('-', '−') + s; }      // 3, 'x' → 3x; −1, 'x' → −x
function piuMeno(k, s) { return (k < 0 ? ' − ' : ' + ') + (Math.abs(k) === 1 && s ? s : String(Math.abs(k)).replace('.', ',') + (s || '')); }
var AnBanco = { ragnatela: ragnatela, serie: punti2, destino: destino, cauchy: cauchy, spezzata: spezzata, campo: campo, pulisci: pulisci, area: area, rett: rett, testoPoli: testoPoli, coef: coef, piuMeno: piuMeno, atlante: atlante, partenza: partenza, domanda: domanda, integra: integra, deriva: deriva, zero: zero, rk: rk, perPunti: perPunti, leggi: leggi, primitiva: primitiva, uguale: uguale, scelta: scelta, numero: numero, vicini: vicini };
g.AnBanco = AnBanco;
if (typeof module !== 'undefined') module.exports = AnBanco;
})(typeof window !== 'undefined' ? window : globalThis);
