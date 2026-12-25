/* Fa girare un laboratorio di fisica (materie/fisica/bN/lab_<nome>.js) senza pagina: prende la descrizione che il laboratorio passa a
 * FisLab.monta e la usa con uno stato e un foglio finti. Non è un test da solo: lo usano tests/lab_fisica_b<N>_test.js.
 *   var P = require('./lab_fisica_prova.js'), X = P.apri(5, 'pendolo');   X = {c, st, A, S(stretta), core}
 *   P.controlli(t, 5, 'pendolo')   controlli uguali per tutti: numeri finiti, disegni senza NaN, maniglie nei limiti, domande, sfide, esercizi veri, pannello "Come dipende?" */
var path = require('path'), R = path.join(__dirname, '..');
global.FisNum = require(R + '/materie/fisica/core/num.js'); global.FisUI = require(R + '/materie/fisica/core/ui.js');
require(R + '/js/lab/lab.js'); require(R + '/js/lab/grafico.js'); require(R + '/js/lab/oggetti.js'); var MATE = require(R + '/js/core/mate.js');
var F = require(R + '/materie/fisica/core/dipende.js'), DI = F.DIPENDE, seme = 20270212, BRUTTO = /NaN|undefined|\bnull\b|Infinity|\[object|·10⁻[¹²³][⁰¹²³⁴⁵⁶⁷⁸⁹]|(^|[^\d,])−0(,0+)?(?![\d,])/; // anche i resti di arrotondamento (1,3·10⁻¹⁵) e i "meno zero"
function caso() { seme = (seme * 16807) % 2147483647; return seme / 2147483647; }
function copia(o) { return JSON.parse(JSON.stringify(o)); }

/* contesto 2D finto: ogni coordinata e ogni raggio devono essere numeri veri */
function contesto(err) {
 var stato = { globalAlpha: 1 }, fn = {};
 return new Proxy(stato, {
  get: function (o, k) {
   if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return function () { for (var i = 0; i < arguments.length; i++) if (!isFinite(arguments[i])) err.push(String(k) + ' ' + arguments[i]); return { addColorStop: function () {} }; };
   if (k === 'measureText') return function (t) { return { width: String(t).length * 7 }; };
   if (k in o) return o[k];
   if (k === 'canvas') return { width: 860, height: 520 };
   return fn[k] = fn[k] || function () { for (var i = 0; i < arguments.length; i++) if (typeof arguments[i] === 'number' ? !isFinite(arguments[i]) : arguments[i] === undefined || arguments[i] === null) err.push(String(k) + '(' + Array.prototype.join.call(arguments, ', ') + ')'); if ((k === 'arc' && !(arguments[2] >= 0)) || (k === 'ellipse' && !(arguments[2] >= 0 && arguments[3] >= 0))) err.push(String(k) + ' raggio ' + arguments[2]); };
  },
  set: function (o, k, v) { if (typeof v === 'number' && !isFinite(v)) err.push(String(k) + ' = ' + v); o[k] = v; return true; }
 });
}
/* scena finta con gli stessi metodi di Lab.scena; scritte raccoglie tutto quello che si legge nella figura */
function scena(c, stretta) {
 var d = stretta ? c.stretta || c.larga : c.larga || [860, 520], err = [], x = contesto(err), S = { x: x, W: d[0], H: d[1], k: 1, x0: 0, x1: d[0], y0: 0, y1: d[1], stretta: !!(stretta && c.stretta), viva: false, velocita: 1, t: 0, car: 1, scritte: [], err: err, COL: g_().COL };
 function num() { for (var i = 0; i < arguments.length; i++) if (typeof arguments[i] !== 'number' || !isFinite(arguments[i])) { err.push('coordinate ' + Array.prototype.join.call(arguments, ', ')); return; } }
 S.dim = function (q) { return Math.max(q || 14, 12); }; S.largo = function (t, a) { return String(t).length * S.dim((a || {}).d) * 0.52; };
 S.scrivi = function (t, a, b) { num(a, b); t = String(t); S.scritte.push(t); if (BRUTTO.test(t.replace('∞', ''))) err.push('scritta «' + t + '»'); };
 S.tondo = function (a, b, w, h, r) { num(a, b, w, h, r); }; S.riga = function (a, b, e, f) { num(a, b, e, f); }; S.freccia = function (a, b, e, f) { num(a, b, e, f); }; S.presa = function (a, b) { num(a, b); }; S.fondo = function () {};
 S.paragrafo = function (t, a, b) { S.scrivi(t, a, b); return 1; };
 S.ridisegna = S.descrivi = S.avvia = S.ferma = S.tocca = function () {}; return S;
}
function g_() { return global.Lab; }

/* elementi finti restituiti dai comandi: servono a ricavare gli estremi di ogni parametro */
function comandiFinti(campi) {
 function reg(tipo) { return function (k, o) { campi[k] = { tipo: tipo, o: o }; return { tagName: 'DIV', chiave: k }; }; }
 function scatola() { return { tagName: 'SECTION' }; }
 return { cur: reg('cur'), menu: reg('menu'), scelta: reg('scelta'), int: reg('int'), gruppo: scatola, riga: scatola, nota: function (h) { campi.__note = (campi.__note || '') + h; return { tagName: 'P' }; }, pulsante: function (t, f) { (campi.__puls = campi.__puls || []).push([t, f]); return { tagName: 'BUTTON' }; } };
}

function apri(n, tool) {
 require(R + '/materie/fisica/b' + n + '/atlante.js'); // prima dell'atlante il laboratorio non saprebbe dove scrivere i suoi esercizi, come nella pagina
 var preso = null, vero = F.monta; F.monta = function (el, rep, dati, c) { preso = c; return {}; };
 var m = require(R + '/materie/fisica/b' + n + '/lab_' + tool + '.js'); m.mount({}, null); F.monta = vero;
 var c = preso, st = { p: copia(c.par), M: null, T: 0, t: 0, rit: 1, cop: false, modo: 'esplora', vedi: {}, ex: null, fissi: [], stop: null, compito: '' }, A = { st: st, avviato: false }, X = { c: c, st: st, A: A, core: m._core, campi: {} };
 (c.vedi || []).forEach(function (v) { st.vedi[v[0]] = v[2] !== false; });
 X.modello = function () { st.M = c.modello ? c.modello(st.p) : null; st.T = c.durata ? c.durata(st.p, st.M) || 0 : 0; X.campi = {}; if (c.comandi) c.comandi(comandiFinti(X.campi), st); };
 A.fisso = function (k) { return st.fissi.indexOf(k) >= 0; };
 A.metti = function (p, o) { o = o || {}; for (var k in p) st.p[k] = p[k]; if (o.fissi) st.fissi = o.fissi; if (o.vedi) for (var v in o.vedi) st.vedi[v] = o.vedi[v]; st.t = 0; X.modello(); if (o.t !== undefined) st.t = o.t; if (o.via) A.avviato = true; };
 A.imposta = function (k, v) { if (A.fisso(k) || st.p[k] === v) return; st.p[k] = v; if (c.vincola) c.vincola(st.p, k); st.t = 0; X.modello(); };
 A.tempo = function (t) { st.t = Math.max(0, Math.min(st.T, t)); };
 A.sfida = function (p, o) { return function () { st.p = copia(c.par); st.fissi = []; A.metti(p || {}, { fissi: (o && o.fissi) || [], vedi: o && o.vedi }); }; };
 A.man = function (o) { function vai(v) { A.imposta(o.par, F._core.alPasso(v, o)); } return { id: o.id || o.par, par: o.par, nome: o.nome, x: o.x, y: o.y, r: o.r, segno: o.segno, inizio: o.inizio, fine: o.fine, min: o.min, max: o.max, muovi: function (x, y, dx, dy) { vai(o.val(x, y, dx, dy)); }, passo: function (dx, dy, gr) { vai(st.p[o.par] + (dx * (o.segnoX || 1) - dy * (o.segnoY || 1)) * (o.passo || 1) * (gr ? 5 : 1)); },
  valore: function () { var v = st.p[o.par] * (o.scala || 1); return (o.testo ? o.testo(v) : o.dec === undefined ? g_().num(v) : g_().dec(v, o.dec)) + (o.unita ? (o.unita === '°' ? '' : ' ') + o.unita : ''); } }; };
 A.S = X.S = function (stretta) { return scena(c, stretta); };
 X.modello(); return X;
}

/* parametri a caso dentro gli estremi dei comandi, con gli stessi arrotondamenti */
function aCaso(X) {
 var K = Object.keys(X.campi).filter(function (k) { return k.indexOf('__'); }), i, n = 1 + Math.floor(caso() * K.length);
 for (i = 0; i < n; i++) {
  var k = K[Math.floor(caso() * K.length)], q = X.campi[k]; if (!q) continue; var o = q.o, s = o.scala || 1, v;
  if (q.tipo === 'cur') { v = o.log ? o.min * Math.pow(o.max / o.min, caso()) : o.min + (o.max - o.min) * caso(); if (caso() < 0.12) v = caso() < 0.5 ? o.min : o.max; if (o.passo) v = Math.round(v / o.passo) * o.passo; v = parseFloat((v / s).toPrecision(9)); }
  else if (q.tipo === 'int') v = caso() < 0.5; else v = o.opzioni[Math.floor(caso() * o.opzioni.length)][0];
  X.A.imposta(k, v);
 }
}
/* tutto quello che si legge o si disegna in questo istante; restituisce l'elenco dei problemi */
function guarda(X, stretta) {
 var c = X.c, st = X.st, S = X.S(stretta), out = [];
 try {
  c.disegna(S, st, X.A); S.err.slice(0, 2).forEach(function (e) { out.push('disegno: ' + e); });
  if (c.maniglie && !st.cop) c.maniglie(S, st, X.A).filter(Boolean).forEach(function (m) { if (!m.nome || !isFinite(m.x) || !isFinite(m.y) || BRUTTO.test(m.valore())) out.push('maniglia ' + m.id + ' ' + m.x + ' ' + m.y + ' ' + m.valore()); });
  if (st.cop) return out;
  if (c.valori) { var v = c.valori(st); c.letture.forEach(function (q) { var y = v[q.id]; if (y === undefined) out.push('manca il valore ' + q.id); else if (y !== null && BRUTTO.test(String(y))) out.push(q.id + ' = ' + y); }); }
  if (c.conti) c.conti(st).filter(Boolean).forEach(function (r) { if (!r[0] || !r[1] || BRUTTO.test(r.join(' '))) out.push('conti: ' + r.join(' | ')); });
  if (c.descrivi) { var d = c.descrivi(st); if (!d || BRUTTO.test(d)) out.push('descrizione: ' + d); }
  (c.grafici || []).forEach(function (G) {
   var o = G.dati(st), i = G.istante ? G.istante(st) : {}, x = o.x || G.x, y = o.y || G.y, buoni = 0, tot = 0; if (!x || !y || !x.nome || !y.nome) out.push('grafico senza assi: ' + G.titolo);
   if (x && (!isFinite(x.min) || !isFinite(x.max) || !(x.max > x.min))) out.push('grafico ' + G.titolo + ': asse x da ' + x.min + ' a ' + x.max); if (y && ((y.min !== undefined && !isFinite(y.min)) || (y.max !== undefined && !isFinite(y.max)))) out.push('grafico ' + G.titolo + ': asse y');
   o.serie.forEach(function (s) { if (!s.id || !s.nome || !s.colore) out.push('serie senza nome in ' + G.titolo); if (s.tratto !== undefined && !Array.isArray(s.tratto)) out.push('tratto della serie ' + s.id + ' non è un elenco'); if (s.punti) s.punti.forEach(function (p) { tot++; if (isFinite(p[0]) && isFinite(p[1])) buoni++; else if (p[1] !== null && p[1] === undefined) out.push('punto ' + p); }); else for (var j = 0; j <= 30; j++) { var u = s.f(x.min + (x.max - x.min) * j / 30); tot++; if (u !== null && isFinite(u)) buoni++; else if (u === undefined) out.push('serie ' + s.id + ' indefinita'); } });
   if (tot && !buoni) out.push('grafico vuoto: ' + G.titolo); (i.punti || []).forEach(function (p) { if (!isFinite(p.x) || !isFinite(p.y)) out.push('grafico ' + G.titolo + ': punto ' + p.x + ', ' + p.y); }); (o.segni || []).concat(i.segni || []).forEach(function (s) { if (!isFinite(s.x === undefined ? s.y : s.x)) out.push('grafico ' + G.titolo + ': segno ' + JSON.stringify(s)); });
  });
 } catch (e) { out.push(e.message + ' ' + String(e.stack).split('\n')[1].trim()); }
 return out;
}
function dove(X) { return JSON.stringify(X.st.p) + ' t = ' + X.st.t; }
/* voci di fisica per id, con il quesito: dati.js di tutti i blocchi e lezioni.js */
var VOCI = null;
function voci() {
 if (VOCI) return VOCI; var vecchio = global.SITO, B = {}; VOCI = {};
 global.SITO = { materia: function () {}, risposte: function () {}, risposteProblemi: function () {}, lezioni: function () {}, blocco: function (b) { B[b.id] = b; metti(b, b); }, aggiungi: function (m, b, x) { metti(B[b], x); } };
 function metti(b, x) { (x.voci || []).forEach(function (v) { VOCI[v.id] = { v: v, b: b, q: (x.quesiti || {})[v.id] || null }; }); }
 for (var i = 1; i <= 8; i++) { delete require.cache[require.resolve(R + '/materie/fisica/b' + i + '/dati.js')]; require(R + '/materie/fisica/b' + i + '/dati.js'); }
 delete require.cache[require.resolve(R + '/materie/fisica/lezioni.js')]; require(R + '/materie/fisica/lezioni.js'); global.SITO = vecchio; return VOCI;
}
/* parametri che nessun comando potrebbe dare: numeri oltre gli estremi, scelte che non ci sono */
function fuori(X) {
 return Object.keys(X.campi).filter(function (k) { return k.indexOf('__'); }).map(function (k) {
  var q = X.campi[k], o = q.o, v = X.st.p[k]; if (q.tipo === 'int') return typeof v === 'boolean' ? '' : k + ' non è sì/no';
  if (q.tipo !== 'cur') return o.opzioni.some(function (z) { return z[0] === v; }) ? '' : k + ' = ' + v + ' non è tra le scelte';
  v *= o.scala || 1; var a = o.minVero === undefined ? o.min : o.minVero, b = o.maxVero === undefined ? o.max : o.maxVero, e = 1e-6 * Math.max(1, Math.abs(b)); return v >= a - e && v <= b + e ? '' : k + ' = ' + v + ' fuori da ' + a + '…' + b;
 }).filter(Boolean);
}

/* ---------- pannello "Come dipende?" ---------- */
/* i cursori che il pannello mostra, come li prepara F.monta */
function cursori(X) { var K = Object.keys(X.campi).filter(function (k) { return X.campi[k].tipo === 'cur'; }); return K.filter(function (k) { return X.campi[k].o.curva !== false; }).map(function (k) { var o = X.campi[k].o, z = { k: k, altri: K.filter(function (j) { return j !== k; }) }; for (var j in o) z[j] = o[j]; return z; }); }
/* la legge r (DI.andamento) è vera anche in x, valore y? restituisce '' o che cosa non va; f = la grandezza, M = valore più grande della curva, amp = quanto varia */
function vera(r, f, xs, M, amp) {
 var V = xs.map(function (x) { return [x, f(x)]; }).filter(function (p) { return isFinite(p[1]) && (r.soli || []).indexOf(p[0]) < 0; }).sort(function (a, b) { return a[0] - b[0]; }), e = 1e-4 * amp + 1e-9 * M, i, j;
 function cresce(L, v) { for (var i = 1; i < L.length; i++) if (v * (L[i][1] - L[i - 1][1]) < -e) return 'non è monotona tra ' + L[i - 1] + ' e ' + L[i]; return ''; }
 for (i = 0; i < V.length; i++) {
  var x = V[i][0], y = V[i][1], a = r.tipo === 'zero' ? 0 : r.tipo === 'costante' || r.tipo === 'quasi' ? r.y : r.tipo === 'potenza' ? r.k * Math.pow(r.mod ? Math.abs(x) : x, r.e) : r.tipo === 'retta' ? r.a * x + r.b : null;
  if (a !== null && Math.abs(y - a) > (r.tipo === 'quasi' ? 2.1e-3 : 2e-5) * M) return 'in ' + x + ' vale ' + y + ' e non ' + a;
 }
 if (r.tipo === 'sempre') { if (cresce(V, r.v)) return cresce(V, r.v); if (r.neg && V.some(function (p) { return p[1] > e; })) return 'non è sempre negativa'; if (r.c) for (i = 1; i < V.length - 1; i++) { var p = V[i - 1], q = V[i], s = V[i + 1], corda = p[1] + (s[1] - p[1]) * (q[0] - p[0]) / (s[0] - p[0]); if (r.c * (corda - q[1]) < -1e-3 * amp) return 'non piega sempre dalla stessa parte in ' + q; } }
 if (r.tipo === 'tratti') for (j = 0; j < r.p.length; j++) {
  var da = j ? r.b[j - 1].x : -Infinity, fino = j < r.b.length ? r.b[j].x : Infinity, L = V.filter(function (p) { return p[0] > da && p[0] < fino; }), w = r.p[j]; if (w.v === 0) { for (i = 0; i < L.length; i++) if (Math.abs(L[i][1] - w.y) > 3e-3 * amp) return 'in ' + L[i] + ' non resta ' + w.y; } else if (cresce(L, w.v)) return cresce(L, w.v);
  [r.b[j - 1], r.b[j]].forEach(function (b, k) { if (b && b.tipo === 'punta' && w.v) L.forEach(function (p) { if ((k ? w.v : -w.v) * (p[1] - b.y) > 2e-4 * amp) i = p; }); }); if (Array.isArray(i)) return 'in ' + i + ' supera il massimo (o il minimo)';
 }
 return '';
}
/* ogni cursore con ogni grandezza, partendo da valori a caso: i numeri sono quelli delle letture, le leggi valgono anche fuori dai punti usati per trovarle, la risposta alla domanda è quella giusta */
function dipende(t, X, nome, o) {
 var c = X.c, st = X.st, A = X.A, bad = [], tipi = {}, n = 0, giro, t0 = Date.now(); function segna(e) { if (bad.length < 6 && e) bad.push(e + '  ' + dove(X)); }
 for (giro = 0; giro < ((o || {}).giri || 12) && (giro < 2 || Date.now() - t0 < ((o || {}).ms || 900)); giro++) {
  st.p = copia(c.par); st.fissi = []; st.t = 0; X.modello(); if (giro) aCaso(X); var S = cursori(X), Y = DI.grandezze(c, st); if (!S.length || !Y.length) { segna('niente da scegliere'); break; }
  // le letture segnate come fisse non cambiano durante il moto; quelle in vista hanno un nome e, se serve, l'istante
  var v0 = JSON.stringify(c.valori(st)); A.tempo(st.T * caso()); var v1 = c.valori(st); A.tempo(0); v0 = JSON.parse(v0); Y.forEach(function (y) { if (!y.num && !DI.istante(y, st.p) && JSON.stringify(v0[y.id]) !== JSON.stringify(v1[y.id])) segna('«' + y.nome + '» cambia nel tempo e non lo dice'); });
  S.forEach(function (s) {
   var x0 = st.p[s.k] * (s.scala || 1), I = DI.intervallo(s, x0), xs = DI.ascisse(s, I, 120), T = xs.map(function (x) { return DI.misura(c, st, s, x, Y); }), ora = DI.misura(c, st, s, x0, Y), caso8 = []; if (!s.intero) for (var i = 0; i < 8; i++) caso8.push(I.a + (I.b - I.a) * caso());
   if (!(I.b > I.a) || x0 > I.b + 1e-9 * Math.abs(I.b) || I.da > I.a) segna(s.nome + ': intervallo ' + JSON.stringify(I));
   Y.forEach(function (y, j) {
    n++; var L = T.map(function (r) { return r[j]; }), f = function (x) { return DI.misura(c, st, s, x, [y])[0]; }, r = DI.andamento(xs.map(function (x, i) { return [x, L[i]]; }), f, s.intero), Q = L.filter(isFinite), chi = s.nome + ' → ' + y.nome;
    // il valore di adesso è quello scritto nella lettura
    if (!y.num) { A.tempo(DI.istante(y, st.p) === 'fine' ? st.T : 0); var w = c.valori(st)[y.id], tx = String(Array.isArray(w) ? w[0] : w), g = F.interi(function () { return c.valori(st)[y.id]; }), num = DI.numero(g.r, g.V); A.tempo(0); if (isFinite(ora[j]) !== isFinite(num) || (isFinite(num) && Math.abs(num - ora[j]) > 1e-9 * Math.max(1, Math.abs(num)))) segna(chi + ': ' + ora[j] + ' ma la lettura è «' + tx + '»'); }
    if (!r) return; tipi[r.tipo] = (tipi[r.tipo] || 0) + 1; var M = Math.max.apply(null, Q.map(Math.abs)), e = vera(r, f, s.intero ? xs : caso8.concat(x0), M, Math.max.apply(null, Q) - Math.min.apply(null, Q)); if (e) segna(chi + ' [' + r.tipo + ']: ' + e);
    var testo = DI.frase(r, s, y, r.manca ? DI.motivo(c, st, s, xs[L.findIndex(function (z) { return !isFinite(z); })], y) : undefined).replace(/<[^>]+>/g, ''); if (BRUTTO.test(testo) || /– /.test(testo)) segna(chi + ': ' + testo);
    var li = DI.linea(xs.map(function (x, i) { return [x, L[i]]; }), r, f, s.intero), as = DI.asse(li, [ora[j]]); for (i = 1; i < li.length; i++) if (li[i][0] < li[i - 1][0]) segna(chi + ': punti del grafico non in ordine'); if (!(as[1] > as[0]) || as[0] > 0 || as[1] < 0 || (isFinite(ora[j]) && (ora[j] < as[0] || ora[j] > as[1]))) segna(chi + ': asse ' + as);
    // la domanda: il cursore raddoppia davvero, i valori sono quelli della curva, la risposta giusta è quella del rapporto
    var q = DI.chiedi(c, st, s, y); if (!q) return; var rr = f(q.x2) / f(q.x1), k = Math.abs(rr - 1) < 5e-4 ? 3 : Math.abs(rr - 0.5) < 2.5e-4 ? 1 : Math.abs(rr - 2) < 1e-3 ? 5 : rr < 0.5 ? 0 : rr < 1 ? 2 : rr < 2 ? 4 : 6; if (Math.abs(q.x2 / q.x1 - 2) > 1e-6 || q.x1 < I.a - 1e-9 || q.x2 > I.b + 1e-9 || k !== q.i || q.vanno.indexOf(k) < 0 || q.vanno.length > 2) segna(chi + ': da ' + q.x1 + ' a ' + q.x2 + ' il rapporto è ' + rr + ', risposta ' + DI.SCALA[q.i]);
    if (c.leggi && r.tipo !== 'vario') { var LF = DI.formule(T, ora, y.id, j), sy = F.formula.nome(F.formula.simbolo(s)); if (LF.length && T.every(function (z) { return !isFinite(z[j]) || (z.leggi || {})[y.id]; }) && !T.some(function (z) { return isFinite(z[j]) && (/^\s*;/.test(z.leggi[y.id]) || F.formula.simboli(z.leggi[y.id].split(';')[0]).concat(F.formula.simboli(z.leggi[y.id].split(';').slice(1).join(';'), true)).indexOf(sy) >= 0); }) && !/zero|costante|quasi/.test(r.tipo)) segna(chi + ': cambia, ma nella formula «' + LF[0].f + '» ' + sy + ' non c’è'); }
    if (r.tipo === 'costante' && k !== 3) segna(chi + ': costante ma ×' + rr); if (r.tipo === 'potenza' && Math.abs(rr / Math.pow(2, r.e) - 1) > 1e-4) segna(chi + ': potenza ' + r.e + ' ma ×' + rr);
   });
  });
 }
 st.p = copia(c.par); st.t = 0; X.modello(); var S0 = cursori(X), Y0 = DI.grandezze(c, st); if (c.dipende) c.dipende.forEach(function (d) { if (d.length !== 2) segna('coppia ' + d); });
 t(nome + ': «Come dipende?» apre con una coppia che c’è', !c.dipende || c.dipende.some(function (d) { return S0.some(function (s) { return s.k === d[0]; }) && Y0.some(function (y) { return y.id === d[1]; }); }), JSON.stringify(c.dipende));
 t(nome + ': «Come dipende?», ' + n + ' curve: valori delle letture, leggi vere anche in punti a caso, domande con la risposta giusta', !bad.length, bad.join('\n     ')); return { n: n, tipi: tipi };
}

/* ---------- le formule scritte sotto le curve (campo `leggi` dei laboratori) ---------- */
/* Si rileggono come si copiano dalla pagina, in una riga ("v = √(2gL(1 − cos θ₀))", MATE.riga), e si rifanno i conti con un lettore scritto apposta: quello di core/legge.js non c'entra */
var SI = { cm: 0.01, mm: 0.001, t: 1000, '%': 0.01, '°': Math.PI / 180, kN: 1000, mJ: 0.001 }, SOPRA = '⁰¹²³⁴⁵⁶⁷⁸⁹', SOTTO = '₀₁₂₃₄₅₆₇₈₉', PICCOLE = { 'ₓ': 'x', 'ₐ': 'a', 'ₑ': 'e', 'ₙ': 'n', 'ₜ': 't', 'ₛ': 's', 'ₘ': 'm', 'ᵤ': 'u' };
var SIMBOLO = /^(Δ?[A-Za-zα-ωΑ-Ω])(′*)(?:([₀-₉ₐₑₓₘₙₛₜᵤ]+)|_[({]([^)}]*)[)}]|_([A-Za-z0-9α-ωΑ-Ω]+))?(′*)/;
/* nome unico di un simbolo: 'v₀', 'v_0' e 'v_{0}' → 'v_0', con gli apici in fondo */
function unico(m) { var p = m[3] ? m[3].split('').map(function (c) { return PICCOLE[c] || SOTTO.indexOf(c); }).join('') : m[4] || m[5] || ''; return m[1] + (p ? '_' + p : '') + m[2] + m[6]; }
/* calcola una scritta con i valori V: '2 = 2' → {v: [2, 2], o: ['=']} */
function conto(t, V) {
 var i = 0, dentro = 0; t = t.replace(/\u00a0/g, ' ');
 function resto() { return t.slice(i); } function vuoto() { while (t[i] === ' ') i++; } function no(che) { throw new Error('«' + t + '»: ' + che + ' in «' + resto().slice(0, 12) + '»'); }
 function preso(re) { var m = re.exec(resto()); if (m) i += m[0].length; return m; } function chiude(c) { vuoto(); if (t[i] !== c) no('manca ' + c); i++; }
 function esponenti(x) { for (var m; ;) { if ((m = preso(/^[⁰¹²³⁴-⁹]+/))) x = Math.pow(x, +m[0].split('').map(function (c) { return SOPRA.indexOf(c); }).join('')); else if (t[i] === 'ⁿ') { i++; x = Math.pow(x, V.n); } else if (t[i] === '°') { i++; x *= Math.PI / 180; } else if (t[i] === '^') { i++; if (t[i] !== '(') no('esponente'); i++; m = somma(); chiude(')'); x = Math.pow(x, m); } else return x; } }
 function nome() { var m = preso(SIMBOLO), n; if (!m) no('non è un simbolo'); n = unico(m); if (!(n in V)) throw new Error('«' + t + '»: ' + n + ' non ha un valore'); return V[n]; }
 function semplice() { var m = preso(/^\d+(?:,\d+)?/); return m ? +m[0].replace(',', '.') : nome(); }
 function fattore() {
  vuoto(); var m, x, e;
  if ((m = preso(/^(sin|cos|tan|ln)(?![a-z])/))) { e = preso(/^[⁰¹²³⁴-⁹]+/); vuoto(); if (t[i] === '(') { i++; x = somma(); chiude(')'); } else { x = 1; do x *= semplice(); while (t[i] && /[\dA-Za-zα-ωΑ-Ω]/.test(t[i])); } x = { sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log }[m[1]](x); return e ? Math.pow(x, SOPRA.indexOf(e[0])) : x; }
  if (!('e' in V) && (m = preso(/^e(⁻?)([⁰¹²³⁴-⁹]+)/))) return Math.exp((m[1] ? -1 : 1) * +m[2].split('').map(function (c) { return SOPRA.indexOf(c); }).join('')); // e⁻⁵
  if (preso(/^e\^\(/)) { x = somma(); chiude(')'); return Math.exp(x); }
  if (t[i] === '√') { i++; if (t[i] !== '(') return Math.sqrt(semplice()); i++; x = somma(); chiude(')'); return Math.sqrt(x); }
  if (t[i] === '(') { i++; x = somma(); chiude(')'); return esponenti(x); }
  if (t[i] === '|') { i++; dentro++; x = somma(); dentro--; chiude('|'); return esponenti(Math.abs(x)); }
  return esponenti(semplice());
 }
 function prodotto() { var x = fattore(); for (;;) { vuoto(); var c = t[i]; if (c === '·') { i++; x *= fattore(); } else if (c === '/') { i++; x /= fattore(); } else if (c && (/[\dA-Za-zα-ωΑ-Ω(√]/.test(c) || (c === '|' && !dentro))) x *= fattore(); else return x; } }
 function somma() { vuoto(); var s = 1, x; if (t[i] === '−') { s = -1; i++; } x = s * prodotto(); for (;;) { vuoto(); if (t[i] === '+') { i++; x += prodotto(); } else if (t[i] === '−') { i++; x -= prodotto(); } else return x; } }
 var r = { v: [somma()], o: [] }; for (vuoto(); i < t.length; vuoto()) { if (!/[=≤≥<>]/.test(t[i])) no('non capisco'); r.o.push(t[i++]); r.v.push(somma()); } return r;
}
/* quello che si legge di una formula: [scritta in una riga, a parole] */
function letta(f) { var h = F.formula.html(f); return [MATE.riga(h), MATE.voce(h, 'fisica')]; }
function vicini(a, b) { return Math.abs(a - b) <= 2e-6 * Math.max(Math.abs(a), Math.abs(b)) + 2e-6; }
/* le condizioni scritte nella nota ("$tan θ ≤ μ_s$"), e i valori che la nota dà a simboli nuovi (messi in W). solo: vera, ma da sola non basta a dire quando si usa la formula
 * (dopo "perché", o se dice soltanto quanto vale un'altra lettura); V = valori dei cursori */
function noteDi(nota, W, V) {
 var C = [], Z = nota.split('$'); Z.forEach(function (z, i) {
  if (!(i % 2)) return; var r = letta(z)[0], m = SIMBOLO.exec(r), n; if (m && m[0] === r) return; n = m && r.slice(m[0].length, m[0].length + 3) === ' = ' ? unico(m) : ''; if (n && !(n in W)) { W[n] = conto(r.slice(m[0].length + 3), W).v[0]; return; }
  var q = conto(r, W); q.o.forEach(function (o, k) { var a = q.v[k], b = q.v[k + 1], u = vicini(a, b); C.push({ t: z, si: u || (/[≤<]/.test(o) ? a < b : /[≥>]/.test(o) ? a > b : false), pari: u && o !== '=', solo: /perché\s*$/.test(Z[i - 1]) || (o === '=' && !(n in V)) }); });
 }); return C;
}
/* tutte le formule con il cursore s nel punto x: [{y, f: formula, nota, r: riga, i: dove finisce il primo membro, val: lettura, V: valori dei cursori, G: altre letture, x}]; segna(errore) */
function formuleIn(X, s, x, Y, extra, segna) {
 var c = X.c, R = DI.misura(c, X.st, s, x, Y), p = copia(X.st.p), V = { g: 9.81, π: Math.PI }, G = {}, D = [], k, M, noti; if (!R.leggi) return D; p[s.k] = x / (s.scala || 1);
 for (k in X.campi) if (X.campi[k].tipo === 'cur') { var o = X.campi[k].o, n = F.formula.simbolo(o), m = n && SIMBOLO.exec(n); if (!n) { if (o.curva !== false) segna('il cursore «' + o.nome + '» non ha un simbolo'); continue; } if (n[0] !== '{') { if (unico(m) in V) segna('due cursori con il simbolo ' + n); V[unico(m)] = p[k] * (o.scala || 1) * (SI[o.unita || o.um] || 1); } }
 M = c.modello ? c.modello(p) : null; noti = DI.grandezze(c, { p: p, M: M, T: c.durata ? c.durata(p, M) || 0 : 0, t: 0, cop: false, vedi: X.st.vedi, modo: 'esplora', fissi: [] }).concat(c.letture); for (k in R.leggi) if (!noti.some(function (y) { return y.id === k; })) segna('formula di una grandezza che non c’è: ' + k);
 if (extra) extra = extra(p, M); for (k in extra || {}) V[k] = extra[k];
 Y.forEach(function (y, j) {
  var t = R.leggi[y.id]; if (!t || !isFinite(R[j]) || /^\s*;/.test(t)) return; var f = t.split(';')[0].trim(), nota = t.split(';').slice(1).join(';').trim(), L = letta(f), i = L[0].indexOf(' = '), m = SIMBOLO.exec(L[0]), val = R[j] * (SI[y.unita || y.um] || 1); if (i < 0) { segna('«' + f + '» non dice quanto vale'); return; }
  if (/[^a-zàèéìòùA-Z0-9 ,.]/.test(L[1])) segna('a parole: ' + L[1]); if (m && m[0].length === i) { if (unico(m) in V) segna('«' + f + '»: ' + m[0] + ' è anche un cursore'); G[unico(m)] = val; } D.push({ y: y, f: f, nota: nota, r: L[0], i: i, val: val, V: V, G: G, x: x });
 });
 return D;
}
/* la formula d, con i valori del punto q: {b: valori del secondo membro, C: condizioni della nota} */
function applica(d, q) {
 var W = {}, k, C, m = SIMBOLO.exec(d.r); for (k in q.G) W[k] = q.G[k]; for (k in q.V) W[k] = q.V[k]; C = noteDi(d.nota, W, q.V); if (m && m[0].length === d.i) delete W[unico(m)]; return { b: conto(d.r.slice(d.i + 3), W).v, C: C };
}
/* il secondo membro vale quanto la lettura? Se a sinistra c'è "tan θ" si confronta la tangente dell'angolo letto (anche vicino a 90°) */
function torna(d, b) { var fn = /^(sin|cos|tan) /.exec(d.r); return fn && fn[1] === 'tan' ? Math.abs(Math.sin(d.val - Math.atan(b))) < 2e-6 : vicini(fn ? Math[fn[1]](d.val) : d.val, b); }
/* le formule di un laboratorio, con valori a caso e lungo ogni cursore: stessi numeri delle letture, condizioni vere dove la formula si usa e false dove se ne usa un'altra, simboli che ci sono.
 * o = {giri, extra(p, M) → altri valori, altri: {parametro che nessun comando muove: [valori]}} */
function formule(t, X, nome, o) {
 var c = X.c, st = X.st, bad = [], tutte = {}, prove = 0, giro, i; o = o || {}; function segna(e) { if (bad.length < 8 && bad.every(function (z) { return z.slice(0, 40) !== e.slice(0, 40); })) bad.push(e + '  ' + JSON.stringify(st.p)); }
 for (giro = 0; giro < (o.giri || 50); giro++) {
  st.p = copia(c.par); st.fissi = []; st.t = 0; X.modello(); if (giro) aCaso(X); if (giro % 3 === 2) aCaso(X); for (i in o.altri || {}) st.p[i] = o.altri[i][Math.floor(caso() * o.altri[i].length)]; X.modello(); var S = cursori(X), Y = DI.grandezze(c, st);
  S.forEach(function (s) {
   var x0 = st.p[s.k] * (s.scala || 1), I = DI.intervallo(s, x0), P = [x0, I.a, I.b], lungo = {}, D = []; for (var n = 0; n < 5; n++) { var z = I.a + (I.b - I.a) * caso(); P.push(s.intero ? Math.round(z) : z); }
   P.forEach(function (x) { prove++; try { formuleIn(X, s, x, Y, o.extra, segna).forEach(function (d) {
    var q = applica(d, d), qui = ' [' + s.nome + ' = ' + x + ']'; tutte[d.y.id + ': ' + d.f] = 1; q.b.forEach(function (b) { if (!torna(d, b)) segna('«' + d.f + '» dà ' + b + ' ma «' + d.y.nome + '» è ' + d.val + qui); }); q.C.forEach(function (e) { if (!e.si) segna('«' + d.f + '» usata dove non è vero che ' + e.t + qui); });
    D.push(d); (lungo[d.y.id] = lungo[d.y.id] || {})[d.f] = d;
   }); } catch (e) { segna(e.message); } });
   // lungo la stessa curva una formula con le sue condizioni non deve sembrare buona dove ne vale un'altra
   D.forEach(function (d) { for (var f in lungo[d.y.id]) if (f !== d.f) { var h = lungo[d.y.id][f], q = applica(h, d); if (q.C.some(function (e) { return !e.solo; }) && q.C.every(function (e) { return e.si && !e.pari; }) && !torna({ r: h.r, val: d.val }, q.b[0])) segna('«' + f + '» sembra valere (' + h.nota + ') ma qui c’è «' + d.f + '» [' + s.nome + ' = ' + d.x + ']'); } });
  });
 }
 st.p = copia(c.par); st.t = 0; X.modello(); t(nome + ': ' + Object.keys(tutte).length + ' formule scritte sotto le curve, rilette in ' + prove + ' punti: danno i numeri delle letture', !bad.length && Object.keys(tutte).length > 0, bad.join('\n     ')); return tutte;
}

/* controlli comuni; o = {giri, domande, extra: valori di simboli che non sono né cursori né letture (formule)} */
function controlli(t, n, tool, o) {
 o = o || {}; var X = apri(n, tool), c = X.c, st = X.st, A = X.A, nome = 'b' + n + '/' + tool, bad = [], i, j, T = require(R + '/materie/fisica/b' + n + '/atlante.js').tools, me = T.filter(function (z) { return z.id === tool; })[0];
 function segna(L) { L.forEach(function (e) { if (bad.length < 6) bad.push(e + '  ' + dove(X)); }); }
 t(nome + ': strumento registrato, largo e con una descrizione', me && me.largo === true && me.desc && me.desc.length > 30 && c.id === tool, me && me.desc);
 t(nome + ': ha figura, introduzione, valori, conti, almeno 3 sfide e una vista per il telefono', !!(c.disegna && c.intro && c.nome && c.letture && c.conti && c.sfide && c.stretta && c.sfide(A, st).length >= 3));
 t(nome + ': ogni comando muove un parametro che esiste', Object.keys(X.campi).every(function (k) { return k.indexOf('__') === 0 || k in c.par; }), Object.keys(X.campi).filter(function (k) { return k.indexOf('__') && !(k in c.par); }).join(' '));
 for (i = 0; i < (o.giri || 250); i++) { aCaso(X); if (!isFinite(st.T) || st.T < 0) segna(['durata ' + st.T]); for (j = 0; j < 3; j++) { A.tempo(st.T * (j === 2 ? 1 : j ? caso() : 0)); segna(guarda(X, i % 3 === 0)); } (c.vedi || []).forEach(function (v) { if (caso() < 0.15) st.vedi[v[0]] = !st.vedi[v[0]]; }); if (caso() < 0.05) { st.p = copia(c.par); st.t = 0; X.modello(); } }
 t(nome + ': numeri finiti in figura, valori, conti e grafici con comandi a caso', !bad.length, bad.join('\n     ')); bad = [];
 if (c.maniglie) { // trascinamenti e frecce a caso: mai fuori dagli estremi, mai NaN
  st.p = copia(c.par); st.fissi = []; st.t = 0; X.modello(); var nomi = {};
  for (i = 0; i < 400; i++) {
   var S = X.S(i % 3 === 0); try { c.disegna(S, st, A); var H = c.maniglie(S, st, A).filter(Boolean); if (H.length) { var m = H[Math.floor(caso() * H.length)]; nomi[m.id] = 1; if (m.inizio) m.inizio(m.x, m.y); if (caso() < 0.6) { var dx = (caso() - 0.5) * 300, dy = (caso() - 0.5) * 300; m.muovi(m.x + dx, m.y + dy, dx, -dy); } else m.passo([1, -1, 0, 0][i % 4], [0, 0, 1, -1][i % 4], caso() < 0.3); if (m.fine) m.fine(); } } catch (e) { segna([e.message + ' ' + String(e.stack).split('\n')[1].trim()]); }
   Object.keys(X.campi).forEach(function (k) { var q = X.campi[k]; if (q.tipo === 'cur') { var v = st.p[k] * (q.o.scala || 1), e = 1e-6 * Math.max(1, Math.abs(q.o.max)); if (!(v >= (q.o.minVero === undefined ? q.o.min : q.o.minVero) - e && v <= (q.o.maxVero === undefined ? q.o.max : q.o.maxVero) + e)) segna([k + ' = ' + v + ' fuori da ' + q.o.min + '…' + q.o.max]); } });
   if (caso() < 0.3) A.tempo(st.T * caso()); segna(guarda(X, i % 3 === 0)); if (i % 40 === 39) { st.p = copia(c.par); st.t = 0; X.modello(); aCaso(X); }
  }
  t(nome + ': maniglie (' + Object.keys(nomi).join(', ') + ') sempre nei limiti', !bad.length && Object.keys(nomi).length > 0, bad.join('\n     ')); bad = [];
 }
 if (c.domande) { // le figure delle domande si aprono con i dati della domanda e nascondono i risultati
  c.domande.forEach(function (d) {
   for (i = 0; i < (o.domande || 60); i++) { var e = c.genera(d[0]); if (e.opz.length < 2 || e.opz.some(function (z, k) { return !z || e.opz.indexOf(z) !== k; })) segna(['opzioni ' + e.opz.join(' | ')]); if (!T.some(function (z) { return z.id === (e.tool || tool); })) segna(['strumento ' + e.tool]);
    st.fissi = []; st.p = copia(c.par); if (c.daDomanda) st.p = c.daDomanda(e, st.p); else for (var k in e.par) st.p[k] = e.par[k]; for (k in st.p) if (!(k in c.par)) segna(['parametro sconosciuto ' + k]); st.t = 0; st.ex = e; st.cop = true; X.modello(); var S2 = X.S(false), V; c.disegna(S2, st, A); segna(S2.err.slice(0, 1)); segna(guarda(X, true));
    var giusta = String(e.opz[e.ok]).replace(/[^0-9,·⁻⁰¹²³⁴⁵⁶⁷⁸⁹−]/g, ''); if (giusta.length >= 4 && S2.scritte.some(function (z) { return z.replace(/[^0-9,·⁻⁰¹²³⁴⁵⁶⁷⁸⁹−]/g, ' ').split(/\s+/).indexOf(giusta) >= 0; }) && e.testo.indexOf(giusta) < 0) segna(['la figura mostra già la risposta «' + e.opz[e.ok] + '»']);
    st.cop = false; var mo = c.momento ? c.momento(e, st) : null; if (mo !== null && mo !== undefined && !(isFinite(mo) && mo >= -1e-9)) segna(['momento ' + mo]); A.tempo(mo === null || mo === undefined ? st.T : mo); segna(guarda(X, false)); st.ex = null; }
   t(nome + ': domande «' + d[1] + '» con la loro figura', !bad.length, bad.join('\n     ')); bad = [];
  });
 }
 c.sfide(A, st).forEach(function (z, k) {
  z.prepara(); st.t = 0; var prima = z.verifica(), fissi = {}; st.fissi.forEach(function (f) { fissi[f] = st.p[f]; }); segna(guarda(X, false)); var testoPrima = prima.testo || ''; A.avviato = false; z.mostra(); var via = A.avviato; if (via) A.tempo(st.T); var dopo = z.verifica(); segna(guarda(X, true));
  for (var f in fissi) if (fissi[f] !== st.p[f]) segna(['mostra cambia il parametro bloccato ' + f]);
  t(nome + ': sfida ' + (k + 1) + ' «' + z.nome + '» parte da risolvere e «Mostrami come» la risolve', !prima.ok && dopo.ok && !bad.length && !!z.aiuto && !!z.spiega && !!z.testo && !BRUTTO.test([testoPrima, dopo.testo, z.spiega, z.aiuto].join(' ')), 'prima: ' + testoPrima + ' dopo: ' + (dopo.testo || '') + ' ' + bad.join(' ')); bad = [];
 });
 if (c.compiti) { var V = voci(), noti = {}; c.compiti.forEach(function (q) {
   st.fissi = []; st.p = copia(c.par); for (var k in q.par) { if (!(k in c.par)) segna(['parametro ' + k]); st.p[k] = q.par[k]; } for (k in q.vedi || {}) if (!(c.vedi || []).some(function (v) { return v[0] === k; })) segna(['non si può mostrare ' + k]); st.t = 0; X.modello(); segna(fuori(X)); segna(guarda(X, false)); A.tempo(st.T); segna(guarda(X, true)); if (noti[q.id]) segna(['due volte ' + q.id]); noti[q.id] = 1;
   t(nome + ': i dati di «' + q.nome + '» (' + q.id + ') si aprono, stanno nei comandi e l’esercizio esiste', !bad.length && !!V[q.id], bad.join(' ')); bad = []; });
  t(nome + ': l’atlante del blocco conosce gli stessi esercizi', JSON.stringify(me.compiti) === JSON.stringify(c.compiti.map(function (q) { return q.id; })), JSON.stringify(me.compiti)); }
 if (c.comandi && c.valori) { dipende(t, X, nome); if (c.leggi) formule(t, X, nome, { extra: o.extra, altri: o.altri }); }
 return X;
}
module.exports = { apri: apri, controlli: controlli, caso: caso, F: F, guarda: guarda, cursori: cursori, dipende: dipende, formule: formule, conto: conto, letta: letta, scena: scena, voci: voci, fuori: fuori };
