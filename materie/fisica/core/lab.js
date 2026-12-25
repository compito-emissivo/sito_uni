/* FisLab: base comune dei laboratori di fisica, sopra js/lab (Lab).
 *  F.monta(el, rep, dati, c)   costruisce un laboratorio intero dalla sua descrizione c (sotto): figura, tempo, comandi, valori, grafici, domande, sfide
 *  F.mappa, griglia, suolo, solido, blocco, ruota, carrucola, fune, molla, vettore, angolo, quota, nastro (energia), traccia, stato, pannello; F.occupa(S, x0, y0, x1, y1) tiene libero un riquadro dai nomi delle frecce
 * Il moto non si calcola qui: ogni laboratorio dà modello(p) e durata(p, M) puri e disegna l'istante st.t. Il cursore del tempo può
 * quindi andare avanti e indietro, e i test controllano le stesse funzioni che muovono la figura.
 *
 * c = { id (dello strumento), nome, file, intro, par: {parametri}, larga: [W, H], stretta: [W, H], riserva, quota,
 *   modello(p) → M, durata(p, M) → secondi (0 = fermo), ciclo: true (o funzione di st) se a fine corsa riparte,
 *   disegna(S, st), descrivi(S, st) → testo, maniglie(S, st, A) → [...] (con par: nome del parametro che muovono; A.man le costruisce),
 *   comandi(C, st) → elementi (C.cur, C.menu, C.scelta, C.int legati ai parametri), rifai: [parametri che cambiano l'elenco dei comandi],
 *   tengono: [parametri che cambiano solo il punto di vista: il tempo resta dov'è],
 *   vincola(p, k): aggiusta gli altri parametri dopo aver cambiato k, vedi: [[id, nome, acceso]],
 *   letture: [{id, nome, unita, t: 'avvio' | 'fine' se cambia durante il moto, false se non serve al pannello}], valori(st) → {id: testo | [testo, stato, unita]}, sempre: [id mai coperti],
 *   grandezze, dipende: altri numeri e coppia di partenza del pannello "Come dipende?" (spiegati in core/dipende.js; i numeri vanno scritti con F.n o F.dec),
 *   leggi(p, M, k) → {id: 'formula; nota'}: la formula di ogni lettura, scritta sotto la curva (core/legge.js); `sim` in C.cur se il simbolo non sta nel nome del cursore,
 *   conti(st) → [[nome, formula con i numeri]] (contiVivi: true se dipendono anche dall'istante), grafici: [{titolo, nome, x, y, alto, dati(st) → {serie, segni, x, y}, istante(st) → {punti, segni}}],
 *   domande: [[tipo, nome]], genera(tipo) → domanda, daDomanda(e, p) → p, svela(e, p) → p mostrati solo dopo la risposta (se quelli della
 *   domanda la rivelerebbero), momento(e, st) → istante in cui fermarsi dopo la risposta,
 *   sfide(A, st) → elenco di Lab.sfide, compiti: COMPITI = F.esercizi(n, 'strumento', [{id della voce, nome, par, nota, vedi: {che cosa mostrare o nascondere}}]), scritto prima di mount:
 *   dati di esercizi veri, apribili dall'indirizzo; gli id vanno anche in tools[...].compiti dell'atlante, per chi mostra la domanda }
 * st = { p, M, T, t, cop (domanda senza risposta: niente risultati nella figura), vedi, modo, ex, fissi } */
(function (g) {
'use strict';
var U = g.FisUI || (typeof require !== 'undefined' ? require('./ui.js') : null), PI = Math.PI, F = {};
/* colori fissi in tutti i laboratori: ogni freccia ha comunque il suo nome */
F.C = { peso: '#a9bbff', normale: '#4ad2ff', attrito: '#ff9a3c', tensione: '#cfa6ff', forza: '#3ccf8e', ris: '#ffffff', v: '#ffd24a', a: '#ff8fa8',
 uno: '#4dd4ff', due: '#ff8fa8', tre: '#ffd24a', quattro: '#c08bff', legno: '#d6a15a', metallo: '#a9b8de' };
F.E = { K: '#ffd24a', Kr: '#ff8fa8', U: '#9887ef', Ue: '#25b99b', Q: '#e76624', W: '#3ccf8e' };
function L() { return g.Lab; }
function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
function copia(o) { return JSON.parse(JSON.stringify(o)); }
function chiaro(c, f) { return g.Lab.ogg.chiaro(c, f); }
function scuro(c, f) { return g.Lab.ogg.scuro(c, f); }

/* ---------------------------------------------------------------- parti senza DOM (tests/lab_fisica_test.js) */
/* ritmo della riproduzione: la figura dura da 2 a 12 secondi circa qualunque sia la durata vera */
function ritmo(T) { if (!(T > 0)) return 1; if (T >= 2 && T <= 12) return 1; var v = T < 2 ? [0.5, 0.25, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001] : [2, 5, 10, 20, 50, 100, 200, 500, 1000], i; for (i = 0; i < v.length; i++) if (T < 2 ? T / v[i] >= 2 : T / v[i] <= 12) return v[i]; return v[v.length - 1]; }
function testoRitmo(r) { if (Math.abs(r - 1) < 1e-9) return 'tempo reale'; var x = r < 1 ? 1 / r : r, s = x >= 10 ? String(Math.round(x)) : String(Math.round(x * 100) / 100).replace('.', ','); return (r < 1 ? 'rallentato ' : 'accelerato ') + s + '×'; }
/* passo di tempo tra due punti della traccia: circa 14 punti in tutto */
function passoTraccia(T) { return g.Lab ? g.Lab.passoComodo(T, 14) : T / 14; }
/* metri → unità della scena. o = {a, b, w, h (riquadro), x0, x1, y0, y1 (metri, y verso l'alto), uguale: stessa scala sui due assi, basso: appoggia in fondo, sin: allinea a sinistra, kmax} */
function mappa(o) {
 var kx = o.w / (o.x1 - o.x0), ky = o.h / (o.y1 - o.y0), ox = o.a, oy = o.b + o.h;
 if (o.uguale !== false) { var k = Math.min(kx, ky, o.kmax || Infinity); ox = o.a + (o.sin ? 0 : (o.w - k * (o.x1 - o.x0)) / 2); oy = o.b + o.h - (o.basso ? 0 : (o.h - k * (o.y1 - o.y0)) / 2); kx = ky = k; }
 return { k: kx, kx: kx, ky: ky, X: function (x) { return ox + (x - o.x0) * kx; }, Y: function (y) { return oy - (y - o.y0) * ky; }, x: function (X) { return o.x0 + (X - ox) / kx; }, y: function (Y) { return o.y0 + (oy - Y) / ky; } };
}
/* arrotonda al passo del comando e resta nei limiti */
function alPasso(v, o) { var p = o.passo || 0; if (p) v = Math.round(v / p) * p; v = lim(v, o.min === undefined ? -Infinity : o.min, o.max === undefined ? Infinity : o.max); return parseFloat(v.toPrecision(9)); }
/* larghezze dei pezzi di un nastro lungo w: v ≥ 0, tot = fondo scala (di solito la somma) */
function pezziNastro(parti, w, tot) { var s = 0; parti.forEach(function (p) { s += Math.max(0, p.v); }); tot = Math.max(tot || 0, s, 1e-12); var x = 0; return parti.map(function (p) { var l = Math.max(0, p.v) / tot * w, r = [x, l]; x += l; return r; }); }

/* ---------------------------------------------------------------- disegno: tutto in unità della scena, y dei vettori verso l'alto */
F.mappa = mappa;
/* quadrettatura in metri con i numeri; o = {x0, x1, y0, y1 (riquadro in px), n, unita, numeriY, asseY: false} */
F.griglia = function (S, m, o) {
 var x = S.x, l = L(), a = o.x0 === undefined ? S.x0 : o.x0, b = o.x1 === undefined ? S.x1 : o.x1, c = o.y0 === undefined ? S.y0 : o.y0, d = o.y1 === undefined ? S.y1 : o.y1, p = l.passoComodo((b - a) / m.kx, o.n || 8), q = m.kx === m.ky ? p : l.passoComodo((d - c) / m.ky, o.ny || 5), i, nd = Math.max(0, -Math.floor(Math.log10(p) + 1e-9)), nq = Math.max(0, -Math.floor(Math.log10(q) + 1e-9));
 x.save(); x.strokeStyle = 'rgba(120,145,215,.16)'; x.lineWidth = 1; x.beginPath();
 for (i = Math.ceil(m.x(a) / p); i * p <= m.x(b); i++) { x.moveTo(m.X(i * p), c); x.lineTo(m.X(i * p), d); }
 for (i = Math.ceil(m.y(d) / q); i * q <= m.y(c); i++) { x.moveTo(a, m.Y(i * q)); x.lineTo(b, m.Y(i * q)); }
 x.stroke(); x.restore(); if (o.numeri === false) return;
 for (i = Math.ceil(m.x(a) / p); i * p <= m.x(b); i++) { var X = m.X(i * p); if (X > a + 14 && X < b - 26) S.scrivi(l.dec(i * p, nd), X, (o.yn === undefined ? d - 6 : o.yn), { d: 12, c: l.COL.mu, a: 'center' }); }
 S.scrivi(o.unita || 'm', b - 6, (o.yn === undefined ? d - 6 : o.yn), { d: 12, c: l.COL.mu, a: 'right' });
 if (o.numeriY) for (i = Math.ceil(m.y(d) / q); i * q <= m.y(c); i++) { var Y = m.Y(i * q); if (Y > c + 12 && Y < d - 16) S.scrivi(l.dec(i * q, nq), a + 5, Y, { d: 12, c: l.COL.mu, b: 'middle' }); }
};
/* terreno orizzontale in y; o = {x0, x1, h, scorre (px)} */
F.suolo = function (S, y, o) {
 o = o || {}; var x = S.x, a = o.x0 === undefined ? S.x0 : o.x0, b = o.x1 === undefined ? S.x1 : o.x1, hh = o.h || Math.max(S.y1 - y, 12), q = x.createLinearGradient(0, y, 0, y + hh), s = ((o.scorre || 0) % 18 + 18) % 18, i;
 q.addColorStop(0, '#33427a'); q.addColorStop(1, '#151e3e'); x.save(); x.beginPath(); x.rect(a, y, b - a, hh); x.clip(); x.fillStyle = q; x.fillRect(a, y, b - a, hh);
 x.strokeStyle = 'rgba(160,180,240,.22)'; x.lineWidth = 1.2; x.beginPath(); for (i = a - hh - 18 + (18 - s); i < b + 18; i += 18) { x.moveTo(i, y + hh); x.lineTo(i + Math.min(hh, 26), y + hh - Math.min(hh, 26)); x.moveTo(i, y + Math.min(hh, 26)); x.lineTo(i + Math.min(hh, 26), y); } x.stroke(); x.restore();
 S.riga(a, y, b, y, '#9db0ee', 2.2);
};
/* poligono pieno (piano inclinato, cuneo, muro) */
F.solido = function (S, P, o) {
 o = o || {}; var x = S.x, y0 = Infinity, y1 = -Infinity; P.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); var q = x.createLinearGradient(0, y0, 0, y1), c = o.col || '#4a5da3';
 q.addColorStop(0, chiaro(c, 0.12)); q.addColorStop(1, scuro(c, 0.55)); x.save(); x.beginPath(); P.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); x.fillStyle = q; if (o.alfa) x.globalAlpha = o.alfa; x.fill(); x.globalAlpha = 1; x.strokeStyle = o.bordo || 'rgba(190,205,255,.75)'; x.lineWidth = 1.8; x.stroke(); x.restore();
};
/* blocco: centro (cx, cy), lati w × h, o = {ang (rad, antiorario), col, testo, alfa} */
F.blocco = function (S, cx, cy, w, hh, o) {
 o = o || {}; var x = S.x, c = o.col || F.C.uno, q; x.save(); if (o.alfa !== undefined) x.globalAlpha *= o.alfa; x.translate(cx, cy); x.rotate(-(o.ang || 0));
 q = x.createLinearGradient(0, -hh / 2, 0, hh / 2); q.addColorStop(0, chiaro(c, 0.45)); q.addColorStop(0.16, c); q.addColorStop(1, scuro(c, 0.42)); S.tondo(-w / 2, -hh / 2, w, hh, Math.min(6, w * 0.14)); x.fillStyle = q; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 8 * S.k; x.shadowOffsetY = 3 * S.k; x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 1.2; x.stroke(); x.restore();
 if (o.testo) S.scrivi(o.testo, cx, cy, { a: 'center', b: 'middle', d: o.d || 15, p: 700, c: '#08122b', alfa: o.alfa });
};
/* cerchio semplice: riempito, bordato, tratteggiato */
F.cerchio = function (S, cx, cy, r, dentro, bordo, sp, tratto) { var x = S.x; x.save(); x.beginPath(); x.arc(cx, cy, Math.max(r, 0), 0, 7); if (dentro) { x.fillStyle = dentro; x.fill(); } if (bordo) { x.strokeStyle = bordo; x.lineWidth = sp || 1.4; if (tratto) x.setLineDash(tratto); x.stroke(); } x.restore(); };
/* numero o sigla su un corpo colorato: bollo scuro, scritta bianca */
F.bollo = function (S, cx, cy, t, d) { F.cerchio(S, cx, cy, S.dim(d || 13) * 0.82, 'rgba(8,18,43,.92)'); S.scrivi(t, cx, cy, { a: 'center', b: 'middle', d: d || 13, p: 700, c: '#ffffff' }); };
/* pallina o massa puntiforme */
F.palla = function (S, cx, cy, r, col, o) { o = o || {}; var x = S.x; x.save(); if (o.alfa !== undefined) x.globalAlpha *= o.alfa; else { x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 8 * S.k; x.shadowOffsetY = 3 * S.k; } L().ogg.sfera(x, cx, cy, r, col || F.C.uno); x.restore(); if (o.testo) S.scrivi(o.testo, cx, cy, { a: 'center', b: 'middle', d: o.d || 14, p: 700, c: '#08122b' }); };
/* corpo che rotola, girato di phi (rad, antiorario): 'cilindro' | 'sfera' | 'anello' | 'guscio' | 'disco' */
F.ruota = function (S, cx, cy, r, phi, tipo, col, o) {
 o = o || {}; var x = S.x, i, q, cavo = tipo === 'anello' || tipo === 'guscio'; col = col || F.C.tre; x.save(); if (o.alfa !== undefined) x.globalAlpha *= o.alfa; x.translate(cx, cy);
 if (tipo === 'sfera' || tipo === 'guscio') { q = x.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r); q.addColorStop(0, '#fff'); q.addColorStop(0.3, chiaro(col, 0.3)); q.addColorStop(0.8, col); q.addColorStop(1, scuro(col, 0.45)); }
 else { q = x.createLinearGradient(-r, -r, r, r); q.addColorStop(0, chiaro(col, 0.45)); q.addColorStop(1, scuro(col, 0.35)); }
 x.fillStyle = q; x.beginPath(); x.arc(0, 0, r, 0, 2 * PI); if (cavo) { x.arc(0, 0, r * (tipo === 'anello' ? 0.78 : 0.84), 0, 2 * PI, true); } x.fill(); if (tipo === 'guscio') { x.globalAlpha *= 0.28; x.beginPath(); x.arc(0, 0, r * 0.84, 0, 2 * PI); x.fill(); x.globalAlpha /= 0.28; }
 x.rotate(-phi);
 if (tipo === 'cilindro' || tipo === 'disco') { x.fillStyle = 'rgba(8,14,36,.55)'; for (i = 0; i < 2; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r * 0.9, i * PI, i * PI + PI / 2); x.closePath(); x.fill(); } }
 else if (tipo === 'sfera' || tipo === 'guscio') { x.strokeStyle = 'rgba(8,14,36,.75)'; x.lineWidth = Math.max(1.6, r * 0.12); x.beginPath(); x.ellipse(0, 0, r * 0.94, r * 0.3, 0, 0, 2 * PI); x.stroke(); x.fillStyle = '#08122b'; x.beginPath(); x.arc(r * 0.55, 0, Math.max(1.8, r * 0.13), 0, 7); x.fill(); }
 else { x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = Math.max(1.4, r * 0.06); for (i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-r * 0.78 * Math.cos(i * PI / 3), -r * 0.78 * Math.sin(i * PI / 3)); x.lineTo(r * 0.78 * Math.cos(i * PI / 3), r * 0.78 * Math.sin(i * PI / 3)); x.globalAlpha *= 0.55; x.stroke(); x.globalAlpha /= 0.55; } x.fillStyle = '#fff'; x.beginPath(); x.arc(r * 0.89, 0, Math.max(2, r * 0.1), 0, 7); x.fill(); }
 x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 1.2; x.beginPath(); x.arc(0, 0, r, 0, 2 * PI); x.stroke(); x.restore();
};
/* carrucola di raggio r girata di phi (rad, antiorario) */
F.carrucola = function (S, cx, cy, r, phi, o) {
 o = o || {}; var x = S.x, col = o.col || F.C.metallo, q = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r), i; q.addColorStop(0, chiaro(col, 0.5)); q.addColorStop(1, scuro(col, 0.45));
 x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 8 * S.k; x.shadowOffsetY = 3 * S.k; x.fillStyle = q; x.beginPath(); x.arc(cx, cy, r, 0, 2 * PI); x.fill(); x.shadowColor = 'transparent';
 x.strokeStyle = scuro(col, 0.55); x.lineWidth = Math.max(2, r * 0.13); x.beginPath(); x.arc(cx, cy, r * 0.9, 0, 2 * PI); x.stroke(); x.translate(cx, cy); x.rotate(-phi); x.fillStyle = 'rgba(8,14,36,.62)';
 if (!o.pieno) for (i = 0; i < 4; i++) { x.beginPath(); x.arc(0, 0, r * 0.74, i * PI / 2 + 0.22, (i + 1) * PI / 2 - 0.22); x.arc(0, 0, r * 0.3, (i + 1) * PI / 2 - 0.42, i * PI / 2 + 0.42, true); x.closePath(); x.fill(); }
 else { x.beginPath(); x.arc(r * 0.55, 0, r * 0.13, 0, 7); x.fill(); } x.fillStyle = '#f2f5ff'; x.beginPath(); x.arc(0, 0, r * 0.13, 0, 7); x.fill(); x.restore();
};
F.fune = function (S, P, o) { o = o || {}; var x = S.x; function giro() { x.beginPath(); P.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); if (o.dopo) o.dopo(x); x.stroke(); } x.save(); x.strokeStyle = 'rgba(20,14,4,.8)'; x.lineWidth = (o.sp || 2.6) + 2; giro(); x.strokeStyle = o.col || '#f0dcae'; x.lineWidth = o.sp || 2.6; if (o.tratto) x.setLineDash(o.tratto); giro(); x.restore(); };
/* molla a spire tra due punti; o = {n spire, r raggio} */
F.molla = function (S, x0, y0, x1, y1, o) {
 o = o || {}; var x = S.x, n = o.n || 11, r = o.r || 11, l = Math.hypot(x1 - x0, y1 - y0) || 1e-6, ux = (x1 - x0) / l, uy = (y1 - y0) / l, c = Math.min(12, l * 0.12), i, m = n * 16;
 function giro() { x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + ux * c, y0 + uy * c); for (i = 0; i <= m; i++) { var f = i / m, s = c + (l - 2 * c) * f + Math.cos(f * n * 2 * PI) * r * 0.35 - r * 0.35, w = Math.sin(f * n * 2 * PI) * r; x.lineTo(x0 + ux * s - uy * w, y0 + uy * s + ux * w); } x.lineTo(x1, y1); x.stroke(); }
 x.save(); x.lineJoin = 'round'; x.strokeStyle = 'rgba(8,12,28,.9)'; x.lineWidth = 5; giro(); x.strokeStyle = '#cfd9ff'; x.lineWidth = 2.6; giro(); x.restore();
};
/* scritte che non si coprono: S.occupati sono i riquadri già presi in questo disegno. F.occupa ne aggiunge uno; F.posto prova i centri in ordine, prende il primo libero
   e lo ricorda per nome, così la scritta non salta avanti e indietro mentre la figura si muove */
F.occupa = function (S, x0, y0, x1, y1) { (S.occupati = S.occupati || []).push([x0, y0, x1, y1]); };
F.posto = function (S, nome, w, h, centri) {
 var B = S.occupati = S.occupati || [], U = S.posti = S.posti || {}, k = U[nome] || 0, i, c;
 function libero(c, m) { return !B.some(function (b) { return c[0] - w / 2 - m < b[2] && c[0] + w / 2 + m > b[0] && c[1] - h / 2 - m < b[3] && c[1] + h / 2 + m > b[1]; }); }
 if (k && (!libero(centri[k], 0) || libero(centri[0], 5))) k = 0;
 if (!k && !libero(centri[0], 0)) for (i = 1; i < centri.length && !k; i++) if (libero(centri[i], 0)) k = i;
 U[nome] = k; c = centri[k]; F.occupa(S, c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2); return c;
};
/* freccia con il nome in punta; (dx, dy) in unità della scena con dy verso l'alto. o = {sp, tratto, d, lato: sposta il nome di lato, sempre: scrive il nome anche se è nulla} */
F.vettore = function (S, px, py, dx, dy, nome, col, o) {
 o = o || {}; var l = Math.hypot(dx, dy), d = S.dim(o.d || 14); if (l < 2) { if (nome && o.sempre) S.scrivi(nome + ' = 0', px + 10, py - 8, { d: o.d || 14, p: 700, c: col }); return; }
 var tx = px + dx, ty = py - dy, ux = dx / l, uy = dy / l; S.x.save(); S.x.shadowColor = 'rgba(5,8,20,.9)'; S.x.shadowBlur = 4 * S.k; S.freccia(px, py, tx, ty, col, o.sp || 3.4, { tratto: o.tratto, punta: o.punta }); S.x.restore();
 if (nome) {
  var w = S.largo(nome, { d: o.d || 14, p: 700 }), L = o.lato || 0, P = F.posto(S, nome, w + 6, d * 1.25, [[L, 0], [L + 0.85, 0], [L - 0.85, 0], [L, d * 1.3], [L + 1.7, 0], [L - 1.7, 0], [L + 0.85, -d * 1.4], [L - 0.85, -d * 1.4]].map(function (c) { return [lim(tx + ux * (9 + w / 2 + c[1]) - c[0] * uy * (d + w / 2), S.x0 + w / 2 + 4, S.x1 - w / 2 - 4), lim(ty - uy * (6 + d * 0.65 + c[1]) - c[0] * ux * d, S.y0 + d * 0.8, S.y1 - d * 0.7)]; }));
  S.scrivi(nome, P[0], P[1], { a: 'center', b: 'middle', d: o.d || 14, p: 700, c: col, f: 'rgba(9,13,30,.84)' });
 }
};
/* arco di un angolo tra a0 e a1 (rad, antiorario) con la scritta */
F.angolo = function (S, cx, cy, r, a0, a1, testo, o) { o = o || {}; var x = S.x, m = (a0 + a1) / 2; x.save(); x.strokeStyle = o.col || '#dfe7ff'; x.lineWidth = 1.8; x.beginPath(); x.arc(cx, cy, r, -Math.max(a0, a1), -Math.min(a0, a1)); x.stroke(); x.restore(); if (testo) S.scrivi(testo, cx + (r + (o.d || 14) * 1.2) * Math.cos(m), cy - (r + (o.d || 14) * 0.9) * Math.sin(m), { a: 'center', b: 'middle', d: 14, p: 600, c: o.col }); };
/* misura tra due punti con le stanghette; lato = spostamento perpendicolare in px */
F.quota = function (S, x0, y0, x1, y1, testo, lato, col) {
 var l = Math.hypot(x1 - x0, y1 - y0); if (l < 3) return; var ux = (x1 - x0) / l, uy = (y1 - y0) / l, a = [x0 - uy * lato, y0 + ux * lato], b = [x1 - uy * lato, y1 + ux * lato], c = col || '#b8c1e3', s = 5; S.riga(a[0], a[1], b[0], b[1], c, 1.4); [a, b].forEach(function (p) { S.riga(p[0] - uy * s, p[1] + ux * s, p[0] + uy * s, p[1] - ux * s, c, 1.4); });
 if (testo) S.scrivi(testo, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { a: 'center', b: 'middle', d: 13, p: 600, f: 'rgba(11,16,32,.9)' });
};
F.pannello = function (S, a, b, w, hh) { var x = S.x; x.save(); x.fillStyle = 'rgba(12,18,40,.82)'; S.tondo(a, b, w, hh, 10); x.fill(); x.strokeStyle = 'rgba(150,170,235,.35)'; x.lineWidth = 1; x.stroke(); x.restore(); };
/* frase sullo stato in alto a sinistra (o in o.x, o.y) */
F.stato = function (S, t, col, o) { o = o || {}; var d = S.dim(15), X = o.x === undefined ? S.x0 + 14 : o.x, Y = o.y === undefined ? S.y0 + 12 + d : o.y, w = S.largo(t, { d: 15, p: 600 }), a0 = o.a === 'right' ? X - w : o.a === 'center' ? X - w / 2 : X; F.occupa(S, a0 - 4, Y - d - 2, a0 + w + 4, Y + d * 0.4); S.scrivi(t, X, Y, { d: 15, p: 600, c: col || '#fff', f: 'rgba(12,18,40,.82)', bordo: 'rgba(150,170,235,.35)', a: o.a }); };
/* nastro dell'energia: pezzi colorati uno in fila all'altro, lunghi quanto valgono; il totale è la lunghezza intera.
 * parti = [{nome, v, col, testo}], o = {tot, titolo, h, coperto, unita: 'J'}; restituisce l'altezza occupata */
F.nastro = function (S, a, b, w, parti, o) {
 o = o || {}; var x = S.x, l = L(), hh = o.h || 20, d = S.dim(13), y = b, u = o.unita || 'J', som = parti.reduce(function (z, p) { return z + Math.abs(p.v); }, 0); if (o.titolo) { S.scrivi(o.titolo, a, y + d * 0.8, { d: 13, c: l.COL.mu }); y += d * 1.35; }
 x.save(); x.fillStyle = 'rgba(159,180,255,.13)'; S.tondo(a, y, w, hh, 5); x.fill(); x.save(); x.clip();
 if (!o.coperto) pezziNastro(parti, w, o.tot).forEach(function (r, i) { x.fillStyle = parti[i].col; x.fillRect(a + r[0], y, r[1], hh); if (parti[i].righe && r[1] > 3) { x.save(); x.beginPath(); x.rect(a + r[0], y, r[1], hh); x.clip(); x.strokeStyle = 'rgba(8,12,28,.45)'; x.lineWidth = 2; x.beginPath(); for (var q = a + r[0] - hh; q < a + r[0] + r[1]; q += 8) { x.moveTo(q, y + hh); x.lineTo(q + hh, y); } x.stroke(); x.restore(); } if (r[1] > 1 && i) S.riga(a + r[0], y, a + r[0], y + hh, 'rgba(8,12,28,.8)', 1.5); }); else S.scrivi('?', a + w / 2, y + hh / 2, { a: 'center', b: 'middle', d: 15, p: 700, c: l.COL.mu });
 x.restore(); S.tondo(a, y, w, hh, 5); x.strokeStyle = 'rgba(220,230,255,.55)'; x.lineWidth = 1.2; x.stroke(); x.restore(); y += hh + d * 1.15; var X = a;
 parti.forEach(function (p) { var t = p.nome + ' ' + (o.coperto ? '?' : (p.testo || F.n(Math.abs(p.v) < 1e-9 * som ? 0 : p.v)) + ' ' + u), lw = S.largo(t, { d: 13, p: 600 }) + 32; if (X > a && X + lw - 14 > a + w) { X = a; y += d * 1.4; } x.fillStyle = p.col; x.fillRect(X, y - d * 0.72, 11, 11 * Math.max(1, d / 13)); S.scrivi(t, X + 16, y, { d: 13, p: 600 }); X += lw; });
 return y + d * 0.4 - b;
};
/* barre orizzontali sulla stessa scala, una sotto l'altra; righe = [{nome, v, col, testo}], o = {max, h, coperto, limite: v}; restituisce l'altezza occupata */
F.barre = function (S, a, b, w, righe, o) {
 o = o || {}; var x = S.x, d = S.dim(13), y = b, hh = o.h || 12, mx = o.max || righe.reduce(function (m, r) { return Math.max(m, r.v); }, 1e-12);
 righe.forEach(function (r) {
  S.scrivi(r.nome, a, y + d * 0.8, { d: 13, c: L().COL.mu }); S.scrivi(o.coperto ? '?' : r.testo, a + w, y + d * 0.8, { a: 'right', d: 13, p: 700, c: r.col }); y += d * 1.2;
  x.save(); x.fillStyle = 'rgba(159,180,255,.13)'; S.tondo(a, y, w, hh, 4); x.fill(); if (!o.coperto) { var l = w * lim(r.v / mx, 0, 1); if (l > 0.5) { x.fillStyle = r.col; S.tondo(a, y, l, hh, 4); x.fill(); } } S.tondo(a, y, w, hh, 4); x.strokeStyle = 'rgba(220,230,255,.4)'; x.lineWidth = 1; x.stroke(); x.restore();
  if (o.limite !== undefined && !o.coperto) S.riga(a + w * lim(o.limite / mx, 0, 1), y - 3, a + w * lim(o.limite / mx, 0, 1), y + hh + 3, '#ff9a3c', 2); y += hh + d * 0.75;
 });
 return y - b;
};
/* equazione di Newton di un corpo in due righe lunghe uguali: sopra le forze a favore, sotto quelle contrarie più m·a (a righe).
 * o = {titolo, col, testo (l'equazione), dx, colDx, sopra: [{n, v, c, righe, dopo}], sotto, max, h, unita: 'N'}; restituisce l'altezza occupata */
F.bilancio = function (S, a, b, w, o) {
 var x = S.x, l = L(), d = S.dim(13), y = b, hh = o.h || 13, mx = o.max || 1e-12, u = o.unita || 'N', X = a, V = []; if (o.titolo) { S.scrivi(o.titolo, a, y + d * 0.9, { d: 14, p: 800, c: o.col }); if (o.testo) S.scrivi(o.testo, a + S.largo(o.titolo, { d: 14, p: 800 }) + 11, y + d * 0.9, { d: 14, p: 600 }); if (o.dx) S.scrivi(o.dx, a + w, y + d * 0.9, { a: 'right', d: 13, p: 700, c: o.colDx || '#c3ccec' }); y += d * 1.35; }
 [o.sopra, o.sotto].forEach(function (R) { var X = a; R.forEach(function (z) { var lw = z.v / mx * w; if (V.every(function (q) { return q.n !== z.n; })) V.push(z); if (lw < 0.4) return; x.fillStyle = z.righe ? '#ffffff' : z.c; x.fillRect(X, y, lw, hh); if (z.righe) { x.save(); x.beginPath(); x.rect(X, y, lw, hh); x.clip(); x.strokeStyle = 'rgba(8,12,28,.55)'; x.lineWidth = 2; x.beginPath(); for (var e = X - hh; e < X + lw; e += 7) { x.moveTo(e, y + hh); x.lineTo(e + hh, y); } x.stroke(); x.restore(); } S.riga(X, y, X, y + hh, '#0b1020', 1.4); X += lw; }); y += hh + 2; });
 y += d * 0.95; V.forEach(function (z) { var t = z.n + ' ' + F.n(z.v) + ' ' + u + (z.dopo || ''), lw = S.largo(t, { d: 13, p: 600 }); if (X > a && X + 14 + lw > a + w) { X = a; y += d * 1.35; } x.fillStyle = z.righe ? '#ffffff' : z.c; x.fillRect(X, y - d * 0.72, 10, 10); if (z.righe) S.riga(X, y - d * 0.72 + 10, X + 10, y - d * 0.72, '#0b1020', 2); S.scrivi(t, X + 14, y, { d: 13, p: 600 }); X += lw + 26; });
 return y - b;
};
/* punti a intervalli di tempo uguali fino all'istante t; pos(t) → [X, Y]; o = {col, r, linea: false per i soli punti, da} */
F.traccia = function (S, pos, t, dt, o) {
 o = o || {}; var x = S.x, da = o.da || 0, i, n; if (!(dt > 0) || (t - da) / dt > 400) return; x.save(); x.strokeStyle = o.col || 'rgba(255,255,255,.5)'; x.fillStyle = o.col || 'rgba(255,255,255,.7)';
 if (o.linea !== false && t > da) { n = Math.max(12, Math.min(260, Math.ceil((t - da) / dt * 14))); x.globalAlpha *= 0.55; x.lineWidth = 1.8; x.beginPath(); for (i = 0; i <= n; i++) { var p = pos(da + (t - da) * i / n); if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); } x.stroke(); x.globalAlpha /= 0.55; }
 for (i = 0; da + i * dt <= t + 1e-9; i++) { var q = pos(da + i * dt); x.beginPath(); x.arc(q[0], q[1], o.r || 3.2, 0, 7); x.fill(); } x.restore();
};
/* carrello con due ruote: x al centro, y al suolo */
F.carrello = function (S, cx, y, w, hh, o) { o = o || {}; var r = Math.min(9, hh * 0.28), x = S.x; F.blocco(S, cx, y - r - hh / 2, w, hh, { col: o.col, testo: o.testo, alfa: o.alfa }); [-1, 1].forEach(function (s) { x.save(); if (o.alfa !== undefined) x.globalAlpha *= o.alfa; x.translate(cx + s * w * 0.3, y - r); x.rotate((o.gira || 0) / r); x.fillStyle = '#1a2347'; x.strokeStyle = '#dfe7ff'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.stroke(); x.lineWidth = 1.4; x.beginPath(); x.moveTo(-r * 0.6, 0); x.lineTo(r * 0.6, 0); x.stroke(); x.restore(); }); };

/* ---------------------------------------------------------------- laboratorio intero */
var CSS = '.fl-tempo{display:flex;align-items:center;gap:8px;flex:1 1 230px;min-width:170px}.fl-tempo input{flex:1;min-width:70px}.fl-tempo output{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;min-width:62px;text-align:right}.fl-tempo small{color:var(--mu);font-size:.82rem;white-space:nowrap}' +
 '.fl-conti{display:grid;grid-template-columns:minmax(90px,auto) 1fr;gap:5px 12px;margin:0;font-size:.95rem;line-height:1.4}.fl-conti dt{color:var(--hd);font-weight:600}.fl-conti dd{margin:0;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.fl-nota{color:var(--mu);font-size:.92rem;line-height:1.45;margin:4px 0 0}' +
 '@media(max-width:700px){.fl-tempo{flex-basis:100%;order:9}.fl-conti{grid-template-columns:1fr;gap:1px}.fl-conti dd{margin-bottom:6px}}';
function stile() { var D = g.document; if (!D.getElementById('fislabcss')) { var s = D.createElement('style'); s.id = 'fislabcss'; s.textContent = CSS; D.head.appendChild(s); } }
/* esercizi che il laboratorio `tool` del blocco n apre già impostati */
F.esercizi = function (n, tool, elenco) {
 ((g['AtlasFisB' + n] || {}).tools || []).forEach(function (t) { if (t.id === tool) t.compiti = elenco.map(function (q) { return q.id; }); });
 elenco.forEach(function (q) { q.n = n; }); return elenco;
};
/* la voce del sito con quell'id e il suo blocco (null nei test, dove le pagine non ci sono) */
function voce(id) { var m = ((g.SITO || {}).byMateria || {}).fisica, r = null; ((m && m.blocchi) || []).forEach(function (b) { b.voci.forEach(function (v) { if (v.id === id) r = { v: v, b: b }; }); }); return r; }
/* dove si trova: "Domanda breve 11", "Scheda cap. 3 · es. 17 (a)", "Appello del 08/06/2023 · es. 1 (a)", cioè l'inizio dell'etichetta */
function sigla(e) { var p = String(e).split(' · '); return /^es\. /.test(p[1] || '') ? p[0] + ' · ' + p[1] : p[0]; }
function titolo(q) { var x = voce(q.id); return x ? (x.b.n === q.n ? '' : 'Blocco ' + x.b.n + ', ') + sigla(x.v.label) + ': ' + q.nome : q.nome; }
function fermo() { return !!(g.ASPETTO && g.ASPETTO.fermo && g.ASPETTO.fermo()) || L().quieto(); }

F.monta = function (el, rep, dati, c) {
 stile(); var l = L(), h = l.h, B, S, R = null, Gr = [], cur = {}, chiave = '', A = {}, mon = true, tipo = '', nDom = 0;
 var st = { p: copia(c.par), M: null, T: 0, t: 0, rit: 1, cop: false, modo: 'esplora', vedi: {}, ex: null, fissi: [], stop: null, compito: '' };
 (c.vedi || []).forEach(function (v) { st.vedi[v[0]] = v[2] !== false; });
 function modello() { var k = JSON.stringify(st.p); if (k !== chiave) { chiave = k; st.M = c.modello ? c.modello(st.p) : null; st.T = c.durata ? c.durata(st.p, st.M) || 0 : 0; st.rit = c.ritmo ? c.ritmo(st.p, st.T) : ritmo(st.T); } }
 function fisso(k) { return st.fissi.indexOf(k) >= 0; }

 /* ----- comandi legati ai parametri */
 function lega(k, o, crea) {
  var s = o.scala || 1, x = crea({ nome: o.nome, min: o.min, max: o.max, passo: o.passo, val: typeof st.p[k] === 'number' ? st.p[k] * s : st.p[k], unita: o.unita, log: o.log, cifre: o.cifre, dec: o.dec, numero: o.numero, testo: o.testo, due: o.due, minVero: o.minVero, maxVero: o.maxVero, opzioni: o.opzioni, riga: o.riga,
   onch: function (v) { st.p[k] = typeof v === 'number' ? parseFloat((v / s).toPrecision(9)) : v; cambiato(k); } });
  x.scala = s; x.o = o; x.trascina = crea === l.cursore; (cur[k] = cur[k] || []).push(x); return x.el;
 }
 var C = { cur: function (k, o) { return lega(k, o, l.cursore); }, menu: function (k, o) { return lega(k, o, l.menu); }, scelta: function (k, o) { return lega(k, o, l.scelta); }, int: function (k, o) { return lega(k, o, l.interruttore); },
  gruppo: l.gruppo, riga: function (K) { return h('div', { class: 'lb-riga' }, K); }, nota: function (t) { return h('p', { class: 'fl-nota', html: t }); }, pulsante: l.pulsante };
 function cambiato(k) { st.compito = ''; if (c.vincola) c.vincola(st.p, k); if ((c.rifai || []).indexOf(k) >= 0) comandi(); rifai((c.tengono || []).indexOf(k) >= 0); }
 function sincronizza() { for (var k in cur) cur[k].forEach(function (x) { x.metti(typeof st.p[k] === 'number' ? st.p[k] * x.scala : st.p[k]); x.attivo(!fisso(k)); }); if (mCompiti) { mCompiti.metti(st.compito); scriviNota(); } }
 var boxM, boxC = h('div', { style: 'display:contents' }), boxG = h('div', { style: 'display:contents' }), boxV = h('div', { style: 'display:contents' }), boxK, mCompiti = null, nCompiti = null, prima = null; // prima: che cosa era in vista prima di un esercizio che lo cambia
 function scriviNota() { if (!nCompiti) return; var q = (c.compiti || []).filter(function (x) { return x.id === st.compito; })[0], x = q && voce(q.id); nCompiti.innerHTML = ''; nCompiti.style.display = q ? '' : 'none'; if (!q) return; nCompiti.appendChild(h('span', { text: q.nota + ' ' })); if (x && x.v.u) nCompiti.appendChild(h('a', { href: '#m/fisica/' + x.b.id + '/disp/' + x.v.u + '/' + q.id, text: 'Vai all’esercizio' })); }
 function comandi() {
  cur = {}; boxC.innerHTML = ''; mCompiti = null; var K = [];
  if (c.compiti && c.compiti.length && st.modo === 'esplora') { mCompiti = l.menu({ nome: 'Dati di', opzioni: [['', 'valori miei']].concat(c.compiti.map(function (q) { return [q.id, titolo(q)]; })), val: st.compito, onch: function (v) { if (v) apriCompito(v); else { st.compito = ''; scriviNota(); } } }); nCompiti = h('p', { class: 'fl-nota' }); K.push(h('div', {}, [mCompiti.el, nCompiti])); scriviNota(); }
  (c.comandi ? c.comandi(C, st) : []).forEach(function (e, i) { if (!i && K.length && e && e.tagName === 'SECTION') { e.insertBefore(K[0], e.children[1] || null); K = []; } if (e) K.push(e); });
  boxV.innerHTML = ''; if (c.vedi && c.vedi.length) boxV.appendChild(l.gruppo('Mostra nella figura', [h('div', { class: 'lb-coppia' }, c.vedi.map(function (v) { return l.interruttore({ nome: v[1], val: st.vedi[v[0]], onch: function (si) { st.vedi[v[0]] = si; S.ridisegna(); } }).el; }))]));
  K.forEach(function (e) { boxC.appendChild(e); }); for (var k in cur) cur[k].forEach(function (x) { x.attivo(!fisso(k)); });
 }
 /* i comandi in vista, per il pannello "Come dipende?" (core/dipende.js) */
 function elenco() { return Object.keys(cur).map(function (k) { return { k: k, x: cur[k][0] }; }); }
 function cursori() { var K = elenco().filter(function (z) { return z.x.trascina; }); return K.filter(function (z) { return z.x.o.curva !== false; }).map(function (z) { return unisci({ k: z.k, altri: K.filter(function (w) { return w.k !== z.k; }).map(function (w) { return w.k; }) }, z.x.o); }); }
 function comandiInVista() { return elenco().map(function (z) { var o = z.x.o; return { k: z.k, nome: o.nome, dillo: function (v) { var q = (o.opzioni || []).filter(function (w) { return w[0] === v; })[0]; return q ? q[1] : typeof v === 'boolean' ? (v ? 'sì' : 'no') : o.testo ? o.testo(v * z.x.scala) : l.corto(v * z.x.scala, 4) + (o.unita ? (o.unita === '°' ? '' : ' ') + o.unita : ''); } }; }); }
 /* ----- tutto quello che dipende dai parametri; il moto torna all'inizio */
 function rifai(tieni) { modello(); if (!tieni) { st.t = 0; st.stop = null; S.partita = false; } st.t = Math.min(st.t, st.T); if (S.viva && !tieni) S.ferma(false); sincronizza(); aggiorna(true); if (!(tieni && S.viva)) S.ferma(false); }
 A.metti = function (p, o) { o = o || {}; for (var k in p) st.p[k] = p[k]; st.compito = ''; if (o.fissi) st.fissi = o.fissi; if (o.vedi) for (var v in o.vedi) st.vedi[v] = o.vedi[v]; if (o.fissi || o.vedi || c.rifai) comandi(); rifai(); if (o.t !== undefined) A.tempo(o.t); if (o.via) { if (fermo()) A.tempo(st.T); else S.avvia(); } };
 A.imposta = function (k, v) { if (fisso(k) || st.p[k] === v) return; st.p[k] = v; cambiato(k); };
 A.tempo = function (t) { if (S.viva) S.ferma(false); st.stop = null; st.t = lim(t, 0, st.T); S.partita = st.t > 0 && st.t < st.T; S.ferma(false); aggiorna(); S.ridisegna(); };
 A.st = st; A.fisso = fisso;
 /* maniglia legata a un parametro: o = {id, nome, par, x, y, verso, r, segno, muto, dentro, cursore, val(x, y, dx, dy) → valore, passo, min, max, unita, dec, scala, segnoY: −1 se in su diminuisce, segnoX} */
 A.man = function (o) {
  function vai(v) { A.imposta(o.par, alPasso(v, o)); }
  return { id: o.id || o.par, par: o.par, nome: o.nome, x: o.x, y: o.y, verso: o.verso, r: o.r, segno: o.segno, muto: o.muto, dentro: o.dentro, cursore: o.cursore, inizio: o.inizio, fine: o.fine,
   muovi: function (x, y, dx, dy) { vai(o.val(x, y, dx, dy)); }, passo: function (dx, dy, gr) { vai(st.p[o.par] + (dx * (o.segnoX || 1) - dy * (o.segnoY || 1)) * (o.passo || 1) * (gr ? 5 : 1)); },
   valore: function () { var v = st.p[o.par] * (o.scala || 1); return (o.testo ? o.testo(v) : o.dec === undefined ? l.num(v) : l.dec(v, o.dec)) + (o.unita ? (o.unita === '°' ? '' : ' ') + o.unita : ''); } };
 };

 function maniglie(S) { return st.cop ? [] : c.maniglie(S, st, A).filter(function (m) { return m && !(m.par && [].concat(m.par).every(fisso)); }); }
 /* i corpi che si prendono direttamente (senza pomello) hanno un anello tratteggiato giallo quando la figura è ferma */
 function anello(S, m) { var x = S.x; x.save(); x.strokeStyle = 'rgba(255,210,74,.85)'; x.lineWidth = 1.6; x.setLineDash([4, 4]); x.beginPath(); x.arc(m.x, m.y, (m.r || 14) - 1, 0, 7); x.stroke(); x.restore(); }

 /* ----- figura e tempo */
 var tR = null, tO = null, tS = null, tBox = null;
 S = null;
 function passo(dt) {
  var fine = st.stop !== null && st.t < st.stop - 1e-12 ? st.stop : st.T, t = st.t + dt * st.rit;
  if (t < fine) { st.t = t; aggiorna(); return; }
  if (fine === st.T && (typeof c.ciclo === 'function' ? c.ciclo(st) : c.ciclo)) { st.t = t - st.T; if (st.t > st.T) st.t = 0; aggiorna(); return; }
  st.t = fine; st.stop = null; S.partita = st.t < st.T; S.ferma(false); aggiorna(); S.descrivi();
 }
 B = l.banco(el, { intro: c.intro, modi: ['esplora'].concat(c.domande ? ['prevedi'] : [], c.sfide ? ['sfida'] : []), onModo: cambiaModo });
 S = l.scena({ nome: c.nome, file: c.file || c.id, larga: c.larga || [860, 520], stretta: c.stretta, soglia: c.soglia, riserva: c.riserva, quota: c.quota, animata: !!c.durata,
  disegna: function (S) { S.fondo(); S.occupati = []; if (S.car0 && !st.cop && !S.viva) maniglie(S).forEach(function (m) { var r = (m.r || 12) - 1; if (m.segno !== 0) F.occupa(S, m.x - r, m.y - r, m.x + r, m.y + r); }); c.disegna(S, st, A); if (c.maniglie && !st.cop && !S.viva) maniglie(S).forEach(function (m) { if (m.segno === 0 && !m.muto) anello(S, m); }); }, passo: passo, daCapo: c.durata ? function () { A.tempo(0); } : null,
  descrivi: function () { return st.cop ? 'Domanda aperta: rispondi per vedere i valori.' : (c.descrivi ? c.descrivi(st) : ''); },
  maniglie: c.maniglie ? maniglie : null,
  frecce: c.maniglie ? function (dx, dy, grande) { var m = maniglie(S)[0]; if (!m) return; S.scelta = m.id; m.passo(dx, dy, grande); m = maniglie(S)[0]; if (m && g.SITO && g.SITO.annuncia) g.SITO.annuncia(m.nome + ': ' + (m.valore ? m.valore() : '')); } : null, // frecce senza aver scelto: si muove il primo pezzo
  clic: c.clic ? function (x, y) { if (!st.cop) c.clic(x, y, S, st, A); } : null, tasti: c.tasti });
 A.S = S; var bPlay = c.durata ? S.barra.querySelector('.lb-b') : null, avvia0 = S.avvia;
 S.avvia = function () { if (st.cop || !(st.T > 0)) return; if (st.t >= st.T - 1e-9) { st.t = 0; } avvia0(); };
 if (c.durata) {
  tR = h('input', { type: 'range', min: 0, max: 1000, step: 1, value: 0, 'aria-label': 'Tempo: porta il moto avanti e indietro' }); tO = h('output', {}); tS = h('small', {}); tBox = h('div', { class: 'fl-tempo' }, [tR, tO, tS]);
  tR.oninput = function () { A.tempo(st.T * tR.value / 1000); }; S.barra.insertBefore(tBox, S.spazio); S.spazio.style.display = 'none'; Array.prototype.forEach.call(S.barra.querySelectorAll('.lb-b'), function (b) { b.addEventListener('click', function () { aggiornaTempo(); }); });
 }
 function aggiornaTempo() {
  if (!tR) return; var no = st.cop || !(st.T > 0), f = st.T > 0 ? st.t / st.T : 0; tR.disabled = no; if (bPlay) { bPlay.disabled = no; bPlay.title = st.cop ? 'Prima rispondi alla domanda' : no ? 'Con questi valori non si muove' : ''; }
  tR.value = Math.round(f * 1000); tR.style.setProperty('--p', f * 100 + '%'); var nd = st.T >= 100 ? 0 : st.T >= 10 ? 1 : st.T >= 0.5 ? 2 : 3, t = l.dec(st.t, nd) + ' s'; tO.textContent = no ? '' : t; tR.setAttribute('aria-valuetext', t); tS.textContent = st.cop ? '' : no ? 'non si muove' : testoRitmo(st.rit * S.velocita);
 }
 B.sx.appendChild(S.el); if (c.letture) { R = l.letture(c.letture); B.sx.appendChild(R.el); }
 var tK = 0, kDl = h('dl', { class: 'fl-conti' }); boxK = c.conti ? l.gruppo('I conti', [kDl]) : null; boxM = B.sotto || B.dx;
 var dip = F.dipende && c.valori && c.comandi ? F.dipende({ c: c, st: st, A: A, cursori: cursori, comandi: comandiInVista }) : null;
 B.dx.appendChild(boxC); if (dip) B.dx.appendChild(dip.el); B.dx.appendChild(boxG); if (boxK) B.dx.appendChild(boxK); B.dx.appendChild(boxV); if (c.nota) B.dx.appendChild(h('p', { class: 'fl-nota', html: c.nota }));
 function aggiorna(tutto) {
  aggiornaTempo();
  if (R) { var v = c.valori(st); c.letture.forEach(function (q) { var y = v[q.id]; if (st.cop && (c.sempre || []).indexOf(q.id) < 0) { R.metti(q.id, null); return; } if (y === undefined || y === null) { R.mostra(q.id, false); return; } R.mostra(q.id, true); if (Array.isArray(y)) R.metti(q.id, y[0], y[1], y[2]); else R.metti(q.id, y); }); }
  Gr.forEach(function (G) { if (st.cop) return; var o = tutto ? G.d.dati(st) : {}, i = G.d.istante ? G.d.istante(st) : null, k; if (tutto) G.segni = o.segni || []; if (i) for (k in i) o[k] = k === 'segni' ? G.segni.concat(i.segni) : i[k]; if (tutto || i) G.g.metti(o); });
  if (boxK && !st.cop && (tutto || (c.contiVivi && (!S.viva || Date.now() - tK > 150)))) { tK = Date.now(); kDl.innerHTML = c.conti(st).filter(Boolean).map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join(''); }
  if (tutto && dip) dip.aggiorna();
 }
 function mostra() { var d = st.cop ? 'none' : 'contents'; boxC.style.display = boxG.style.display = boxV.style.display = d; if (boxK) boxK.style.display = st.cop ? 'none' : ''; if (dip) dip.vedi(!st.cop && st.modo === 'esplora'); }

 /* ----- prevedi */
 function nuova() {
  var T = c.domande, e = c.genera(tipo || U.pick(T)[0]); nDom++; st.ex = e; st.cop = true; st.fissi = []; st.p = c.daDomanda ? c.daDomanda(e, copia(c.par)) : unisci(copia(c.par), e.par); comandi(); rifai(); mostra(); boxM.innerHTML = '';
  if (T.length > 1) boxM.appendChild(l.menu({ nome: 'Argomento', opzioni: [['', 'a caso']].concat(T), val: tipo, onch: function (v) { tipo = v; nuova(); } }).el);
  boxM.appendChild(l.domanda({ testo: e.testo, opzioni: e.opz.map(function (t, i) { return [i, t]; }), giusta: e.ok, spiega: function () { return l.esc(e.sol).replace(/\n/g, '<br>'); }, altra: nuova,
   onEsito: function (ok) { if (rep) rep(ok, e.tool || c.id); },
   dopo: function () { st.cop = false; if (c.svela) { st.p = c.svela(e, st.p) || st.p; comandi(); rifai(); } mostra(); aggiorna(true); st.stop = c.momento ? c.momento(e, st) : null; if (st.stop !== null) st.stop = lim(st.stop, 0, st.T); if (fermo()) { st.t = st.stop === null ? st.T : st.stop; aggiorna(); S.ridisegna(); } else if (st.stop === 0) S.ridisegna(); else S.avvia(); S.descrivi(); } }));
 }
 function unisci(a, b) { for (var k in b) a[k] = b[k]; return a; }
 function cambiaModo(m) {
  st.modo = m; st.cop = false; st.ex = null; st.fissi = []; boxM.innerHTML = ''; mostra();
  if (m === 'prevedi') { nuova(); return; }
  if (m === 'sfida') { var Z = l.sfide({ elenco: c.sfide(A, st), onEsito: function (i, ok) { if (rep) rep(ok, c.id); } }); boxM.appendChild(Z.el); Z.apri(0); return; }
  comandi(); rifai();
 }
 function apriCompito(id) { var q = c.compiti.filter(function (x) { return x.id === id; })[0]; if (!q) return false; st.p = unisci(copia(c.par), q.par); unisci(st.vedi, prima || {}); prima = q.vedi ? copia(st.vedi) : null; unisci(st.vedi, q.vedi || {}); st.compito = id; comandi(); rifai(); l.annuncia('Caricati i dati di ' + titolo(q)); return true; }
 A.sfida = function (p, o) { return function () { st.p = copia(c.par); A.metti(p || {}, { fissi: (o && o.fissi) || [], vedi: o && o.vedi }); }; };
 (c.grafici || []).forEach(function (d) { var G = l.grafico({ titolo: d.titolo, nome: d.nome || d.titolo, alto: d.alto, x: d.x || { nome: '', min: 0, max: 1 }, y: d.y || { nome: '' }, serie: [], tabella: d.tabella, onx: d.onx ? function (x) { d.onx(x, st, A); } : null, cifre: d.cifre, etichette: d.etichette, legenda: d.legenda }); Gr.push({ g: G, d: d, segni: [] }); (d.sotto ? B.sx : boxG).appendChild(G.el); });
 modello(); if (!(dati && c.compiti && apriCompito(dati))) { comandi(); rifai(); }
 mostra(); S.descrivi(); return { st: st, S: S, A: A, B: B };
};

/* mount di un blocco: monta lo strumento opts.tool (o tutti, uno sotto l'altro) presi da window.FisLab<n>; gli esiti portano l'id dello strumento
 * della domanda, anche nascosto, così un errore rimette "da rivedere" l'unità giusta */
F.apri = function (el, opts, n, TOOLS) {
 opts = opts || {}; el.innerHTML = ''; var LAB = g['FisLab' + n] || {}, k = 0, V = TOOLS.filter(function (t) { return !t.nascosto && LAB[t.id] && (!opts.tool || t.id === opts.tool); });
 function rep(ok, id) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b' + n + '-' + id + '-' + (++k), ok); }
 V.forEach(function (t, i) { var d = g.document.createElement('div'); if (i) d.style.marginTop = '24px'; el.appendChild(d); LAB[t.id].mount(d, rep, opts.tool ? opts.dati : undefined); });
};

F._core = { ritmo: ritmo, testoRitmo: testoRitmo, mappa: mappa, alPasso: alPasso, pezziNastro: pezziNastro, passoTraccia: passoTraccia, sigla: sigla };
F.passoTraccia = passoTraccia; F.lim = lim; F.copia = copia;
/* numeri: come Lab.num, ma i resti di arrotondamento (sotto 1e-9) diventano 0 e le metà esatte vanno in su come sulla carta (4,905 → 4,91, anche se
 * il computer tiene 4,90499999…); dp = decimali da scrivere sulle tacche di passo p */
var presi = null;
F.n = function (x, c) { if (presi) return '\u0001' + (presi.push(x) - 1) + '\u0002'; return L().num(Math.abs(x) < 1e-9 ? 0 : x * (1 + 1e-12), c); };
/* come Lab.dec, per i valori scritti a decimali fissi */
F.dec = function (x, n) { return presi ? F.n(x) : L().dec(x, n); };
/* esegue f() tenendo da parte i numeri che passerebbero da F.n e F.dec, interi: {r: quello che restituisce f, V: i numeri}; al loro posto nei testi c'è \u0001indice\u0002 */
F.interi = function (f) { var prima = presi, V = presi = [], r; try { r = f(); } finally { presi = prima; } return { r: r, V: V }; };
F.dp = function (p) { return Math.max(0, -Math.floor(Math.log10(p) + 1e-9)); };
g.FisLab = F;
if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
