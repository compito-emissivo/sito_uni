/* Disegno tecnico · Blocco 2 · laboratorio "Vera grandezza da una vista sola" (LabVera): cilindro orizzontale tagliato da un piano A-A perpendicolare al
 * foglio (tipo tavola 2). Esplora: P scorre sulla traccia, la sua corda si legge nella sezione retta ribaltata, la figura vera cresce e la sezione gira
 * nello spazio fino al foglio; "Costruiscila tu": tre punti della figura vera da mettere.
 * e = { r, L, al, off }: cilindro di raggio r e lunghezza L con il centro in (0, 0), al = angolo del piano con l'asse, off = distanza tra la traccia e l'asse
 * della figura. Per il punto a distanza s dal centro lungo la traccia la semicorda è √(r² − (s·sen al)²). Prove: tests/lab_vera_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), T = g.DisTagli || req('./tagli.js'), D = g.DisMonge || req('../b1/monge.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var V = S._vec, h = U.h, PI = Math.PI, GR = T.GR, f1 = T.f1, VERDE = D.GIUSTO, ROSSO = T.ROSSO, BLU = T.BLU, VIOLA = '#8a2ea8', TU = 'Costruiscila tu', TOLL = T.toll();
var COMPITI = {
 'b2-Q8.2': { nome: 'Q8.2 · ⌀40, piano a 30° dall\'asse', e: { r: 20, L: 120, al: 30 * GR }, nota: 'Diametro e angolo del testo; la lunghezza, 120 mm, è scelta qui.' },
 'b2-Q8.3': { nome: 'Q8.3 · ⌀50, P a 20 mm dall\'asse', e: { r: 25, L: 120, al: 45 * GR }, v: 20, nota: 'Diametro e distanza dall\'asse del testo; l\'angolo, 45°, è scelto qui: la semicorda non dipende dall\'angolo.' },
 'b2-P1.5': { nome: 'P1.5 · la tavola a mano 5', e: { r: 25, L: 120, al: 40 * GR, off: 75 }, nota: 'Le misure della tavola a mano.' }
};

/* ================= calcoli ================= */
function semicorda(e, s) { var t = s * Math.sin(e.al); return Math.sqrt(Math.max(0, e.r * e.r - t * t)); }
function mezzo(e) { return e.r / Math.sin(e.al); } // semiasse maggiore
/* punto a distanza s dal centro lungo la traccia, sulla vista; e punto (s, y) della figura vera sul foglio */
function traccia(e, s) { return [s * Math.cos(e.al), s * Math.sin(e.al)]; }
function suVera(e, s, y) { var c = Math.cos(e.al), k = Math.sin(e.al); return [s * c - (e.off + y) * k, s * k + (e.off + y) * c]; }
function ellisseVera(e, n) { var H = mezzo(e), o = [], i; for (i = 0; i < n; i++) { var f = 2 * PI * i / n; o.push([H * Math.cos(f), e.r * Math.sin(f)]); } return o; }
/* figura vera già fatta fino a s, dal basso: [[s, y], ...] che gira attorno al vertice */
function percorsa(e, s) { var H = mezzo(e), a = Math.acos(Math.max(-1, Math.min(1, -s / H))), o = [], i; for (i = -40; i <= 40; i++) o.push([-H * Math.cos(a * i / 40), e.r * Math.sin(a * i / 40)]); return o; }
/* versori del piano nello spazio del motore: T lungo la traccia, N perpendicolare; il punto (s, y) della sezione mentre gira: t = 0 al suo posto, 1 sul foglio */
function versori(e) { var c = Math.cos(e.al), k = Math.sin(e.al); return { T: [c, 0, k], N: [-k, 0, c] }; }
function gira(e, s, y, t) { var a = versori(e), f = t * PI / 2, P = V.mad(V.mul(s, a.T), y * Math.cos(f), [0, -1, 0]); return V.mad(P, y * Math.sin(f) + e.off * t, a.N); }
/* il cilindro senza la parte che sta sopra il piano A-A */
function resto(e) { var t = S.semispazio(versori(e).N, 0); t.sup[0].taglio = true; return S.meno(S.cilindro([-e.L / 2, 0, 0], [1, 0, 0], e.r, e.L), t); }
/* distanza più piccola a cui la figura vera sta fuori dalla vista del cilindro */
function lontana(e) {
 var a = e.L / 2 + 5, b = e.r + 5, o = Object.assign({}, e), E = ellisseVera(e, 48); for (o.off = e.r + 6; o.off < 200; o.off++) if (!E.some(function (q) { var p = suVera(o, q[0], q[1]); return Math.abs(p[0]) < a && Math.abs(p[1]) < b; })) return o.off + 4; return o.off;
}
function genVista() { var e = { r: 5 * U.rnd(4, 6), L: 120, al: U.pick([40, 45, 50, 55, 60]) * GR }, k = Math.sin(e.al); e.off = lontana(e); e.st = U.mescola([0, 0.6, -0.6, 0.8, -0.8]).slice(0, 3).map(function (f) { return f * e.r / k; }); return e; }
function spiega(e, s) {
 var v = Math.abs(s * Math.sin(e.al)), w = semicorda(e, s), g0 = f1(e.al / GR);
 return ['P sta a ' + f1(v) + ' mm dall\'asse del cilindro: è l\'altezza a cui guardi il cerchio.', 'Nel cerchio della sezione retta la semicorda è √(' + f1(e.r) + '² − ' + f1(v) + '²) = ' + f1(w) + ' mm: tanto è largo il cilindro lì, da una parte e dall\'altra dell\'asse.', 'Sulla perpendicolare alla traccia per P riporta ' + f1(w) + ' mm da una parte e dall\'altra dell\'asse della figura.', 'Assi dell\'ellisse: minore ⌀ = ' + f1(2 * e.r) + ' mm, maggiore ' + f1(2 * e.r) + '/sen ' + g0 + '° = ' + f1(2 * mezzo(e)) + ' mm.'];
}

/* ================= foglio ================= */
function disegnaVista(e) { // vista di fronte con assi, traccia A-A e frecce
 var a = e.L / 2, r = e.r, t = mezzo(e) + 12, c = Math.cos(e.al), k = Math.sin(e.al), s = D.spezzata([[-a, -r], [a, -r], [a, r], [-a, r]], '#1b2233', 0.7, true) + D.seg([-a - 5, 0], [a + 5, 0], '#1b2233', 0.35, '8 1 0.5 1') + D.seg([-t * c, -t * k], [t * c, t * k], BLU, 0.35, '8 1 0.5 1');
 [-1, 1].forEach(function (q) { var A = [q * t * c, q * t * k], B = [q * (t - 6) * c, q * (t - 6) * k], Z = [A[0] - 9 * k, A[1] + 9 * c]; s += D.seg(A, B, BLU, 0.9) + D.seg(Z, A, BLU, 0.4) + '<path d="M' + A[0] + ' ' + (-A[1]) + 'L' + (A[0] - 3 * k - c) + ' ' + (-(A[1] + 3 * c - k)) + 'L' + (A[0] - 3 * k + c) + ' ' + (-(A[1] + 3 * c + k)) + 'Z" fill="' + BLU + '"/>' + D.scritta([A[0] + 2.5 * k + (q > 0 ? 1 : -3), A[1] - 4 * c], 'A', BLU, 5); }); return s;
}
function boxVista(e) { var q = ellisseVera(e, 72).map(function (p) { return suVera(e, p[0], p[1]); }), t = mezzo(e) + 14, y = t * Math.sin(e.al) + 8; return [Math.min(-e.L / 2 - 6, Math.min.apply(null, q.map(function (p) { return p[0]; })) - 4), -y, e.L / 2 + 6, Math.max(y, Math.max.apply(null, q.map(function (p) { return p[1]; })) + 4)]; }
/* la costruzione per il punto a distanza s: corda nel cerchio e perpendicolare alla traccia; con = anche la semicorda riportata */
function costruzione(e, s, con) { var p = traccia(e, s), w = semicorda(e, s), o = D.seg([-w, p[1]], [w, p[1]], VIOLA, 0.35) + D.seg([0, p[1]], [w, p[1]], ROSSO, 1) + D.seg(p, suVera(e, s, e.r + 6), VERDE, 0.3, '2 1'); if (con) o += D.seg(suVera(e, s, 0), suVera(e, s, w), ROSSO, 1) + D.seg(suVera(e, s, -w), suVera(e, s, 0), VIOLA, 0.35); return o; }

/* ================= laboratorio ================= */
function mount(el, opts) {
 var K = g.DisBanco, L = g.Lab, P3 = g.DisPezzo3D, st = { k: '', modo: 'esplora', f: 0.7, t: 0, aiuto: true, n: 0, ok: 0, tot: 0 }, e = { r: 25, L: 120, al: 45 * GR }, cur = null, presa = false, attesa = 0, solido = null, chiave = '', IDC = Object.keys(COMPITI);
 function cond(q) { q.off = q.off || lontana(q); return q; }
 D.stile(); var B = K.banco(el, { modi: ['esplora', TU], onModo: modo }), mk = L.menu({ nome: 'Misure', opzioni: [['', 'Scelte da te']].concat(IDC.map(function (i) { return [i, COMPITI[i].nome]; })), val: '', onch: scegli });
 var ca = L.cursore({ nome: 'Angolo con l\'asse', min: 30, max: 75, passo: 1, val: 45, unita: '°', testo: f1, onch: function (v) { cambia({ al: v * GR }); } }), cr = L.cursore({ nome: 'Diametro', min: 30, max: 60, passo: 2, val: 50, unita: 'mm', testo: f1, onch: function (v) { cambia({ r: v / 2 }); } });
 var nota = h('div', { class: 'nt' }), passi = h('div', {}), dom = h('div', { class: 'lb-q' }), cv = h('canvas', {}), c1 = K.corsa('Costruisci la figura', function (v) { st.f = v; presto(); }, { ms: 4200, indietro: 'Torna in basso' }), c2 = K.corsa('Gira la sezione', function (v) { st.t = v; presto(); }, { ms: 2600, indietro: 'Rimettila a posto' }), spazio = h('div', { class: 'dis-resta' }, [cv, c1, c2]);
 function assi(p) { var c = Math.cos(e.al), k = Math.sin(e.al); return [p[0] * c + p[1] * k, -p[0] * k + p[1] * c]; }
 var mira = { trascina: true, punti: function () { if (st.modo === TU) return st.fine ? [] : [traccia(e, e.st[st.j]).concat('P')]; return [traccia(e, ora()).concat('P')]; },
  muovi: function (p, dx, dy, grande) { var q = assi(p), k = grande ? 10 : 1, H = e.off + 2 * e.r, c = Math.cos(e.al), z = Math.sin(e.al), a = Math.max(-70, Math.min(70, q[0] + (dx || (presa ? dy : 0)) * k)), b = presa ? 0 : Math.max(-H, Math.min(H, q[1] + dy * k)); return [a * c - b * z, a * z + b * c]; }, dillo: function (p) { var q = assi(p); return presa || (st.modo !== TU && vicino(p, 0.5)) ? 'P a ' + f1(Math.abs(ora() * Math.sin(e.al))) + ' mm dall\'asse' : 'a ' + f1(Math.abs(q[1])) + ' mm dalla traccia, a ' + f1(Math.abs(q[0])) + ' mm dal centro'; } };
 mira.tasti = function () { return st.modo === TU ? 'P = va sul punto P · ↑ ↓ = perpendicolare alla traccia di 1 mm, ← → = lungo la traccia (Maiusc = 10) · Invio = mette il punto' : 'P = prende il punto P · frecce = lo fanno scorrere sulla traccia di 1 mm (Maiusc = 10) · Invio = lo lascia'; };
 var fo = D.foglio({ box: T.BT, nome: 'Foglio con la vista e la figura in vera grandezza', prende: function (p) { return st.modo === TU ? !st.fine : vicino(p, 9); }, giu: function (p) { if (st.modo === TU) return muovi(p); presa = vicino(p, 8); }, muovi: function (p, giu) { if (st.modo === TU) return muovi(p); if (presa && giu) return porta(assi(p)[0]); fo.el.classList.toggle('dis-presa', !giu && vicino(p, 6)); }, su: function (p) { presa = false; if (st.modo === TU) clic(p); }, via: function () { cur = null; if (st.modo === TU) foglio(); }, mira: mira }), carta = h('div', {}, [fo.el]);
 var fig = h('div', { class: 'nt', text: 'Trascina P lungo la traccia, nel 3D o sul foglio. In viola la sezione retta del cilindro: la corda in P e quella nel cerchio sono uguali, perché le generatrici sono parallele.' }), gp = L.gruppo('Come si fa nel compito', [h('div', {})], { chiuso: true });
 L.passi(gp.lastChild, ['Traccia l\'asse della figura vera, parallelo alla traccia A-A, abbastanza lontano da non finire sulla vista.', 'Ribalta sul foglio la sezione retta: un cerchio di diametro uguale al cilindro, con il centro sull\'asse.', 'Per ogni punto della traccia leggi nel cerchio la semicorda, alla stessa altezza, e riportala con il compasso.', 'I quattro punti degli assi vengono da soli: gli estremi della traccia e, a metà, il raggio.', 'Unisci i punti, metti il tratteggio e scrivi "Sez. A-A".']);
 B.sx.appendChild(K.due(spazio, carta, true)); B.sx.appendChild(fig); [dom, mk.el, nota, ca.el, cr.el, passi, gp].forEach(function (x) { B.dx.appendChild(x); });

 function ora() { return st.modo === TU ? e.st[Math.min(st.j, 2)] : (2 * st.f - 1) * mezzo(e); }
 function vicino(p, m) { return D.dist(p, traccia(e, ora())) < m; }
 function porta(s) { c1.metti((s / mezzo(e) + 1) / 2); }
 function muovi(p) { if (st.fine) return; cur = p; foglio(); }
 function presto() { if (!attesa) attesa = g.requestAnimationFrame(function () { attesa = 0; if (el.isConnected) upd(true); }); }
 function cambia(q) { e = cond({ r: q.r || e.r, L: 120, al: q.al || e.al }); st.k = ''; mk.metti(''); nota.style.display = 'none'; presto(); }
 function scegli(k) { var c = COMPITI[k]; st.k = k; if (c) { e = cond(Object.assign({}, c.e)); ca.metti(Math.round(e.al / GR)); cr.metti(2 * e.r); nota.textContent = c.nota; if (c.v) c1.metti((c.v / e.r + 1) / 2); } nota.style.display = c ? '' : 'none'; mk.metti(k); upd(); }
 function modo(m) {
  st.modo = m; var tu = m === TU; mira.trascina = !tu; [mk.el, ca.el, cr.el, passi, fig, c1].forEach(function (x) { x.style.display = tu ? 'none' : ''; }); nota.style.display = tu || !COMPITI[st.k] ? 'none' : ''; dom.style.display = tu ? '' : 'none'; spazio.classList.toggle('dis-resta', !tu); [[spazio, tu ? 1 : 0], [gp, tu ? 2 : 0], [dom, -1]].forEach(function (q) { q[0].setAttribute('data-tel', q[1]); });
  presa = false; if (tu) return nuova(); st.fine = false; e = cond(COMPITI[st.k] ? Object.assign({}, COMPITI[st.k].e) : { r: cr.val() / 2, L: 120, al: ca.val() * GR }); c2.metti(st.t); upd();
 }

 /* ----- figura nello spazio: motore, X a destra, Y verso il fondo, Z in alto; la vista di fronte sta nel piano dell'asse (y = 0) ----- */
 var tre = null;
 function assi3() { return versori(e); }
 function punto(s, y, t) { return gira(e, s, y, t); }
 function pezzo() { var k = [e.r, e.al].join(); if (k !== chiave) { chiave = k; solido = resto(e); } return solido; }
 function cerchio(x) { var o = []; for (var i = 0; i < 60; i++) o.push([x, e.r * Math.cos(i * PI / 30), e.r * Math.sin(i * PI / 30)]); return o; }
 function sopra(x, Q, s3, W, H) {
  var s = ora(), w = semicorda(e, s), p = traccia(e, s), Z = P3.scritte(x, W, H), tu = st.modo === TU, fine = !tu || st.fine; function via(L0, col, w0, o) { P3.tratto(x, Q, L0, Object.assign({ col: col, w: w0 }, o)); }
  /* parte tolta, appena accennata: il cerchio di sinistra e le due generatrici di contorno fino al piano */
  var l = Q.l, f = Math.atan2(-l[1], l[2]); x.globalAlpha = 0.5; via(cerchio(-e.L / 2), '#cdd6ee', 1.1, { chiusa: true, dietro: false }); [f, f + PI].forEach(function (a) { var y = e.r * Math.cos(a), z = e.r * Math.sin(a), x1 = z / Math.tan(e.al); via([[-e.L / 2, y, z], [x1, y, z]], '#cdd6ee', 1.1, { dietro: false }); }); x.globalAlpha = 1;
  if (!tu || !st.fine) { via(cerchio(0), '#d58bee', 2, { chiusa: true }); via([[0, -w, p[1]], [0, w, p[1]]], '#d58bee', 2.4); [w, -w].forEach(function (y) { via([[0, y, p[1]], [p[0], y, p[1]]], '#7be0a5', 1.3); }); via([[p[0], -w, p[1]], [p[0], w, p[1]]], '#ffd24a', 2.4); }
  if (!tu && st.t > 0) via([punto(s, -w, st.t), punto(s, w, st.t)], '#ffd24a', 2.2); if (fine && (st.t > 0 || tu)) via(ellisseVera(e, 60).map(function (q) { return punto(q[0], q[1], st.t); }), '#ff8a5c', 2, { chiusa: true });
  if (!tu || !st.fine) { var q0 = Q([p[0], 0, p[1]]); x.beginPath(); x.arc(q0[0], q0[1], 4, 0, 7); x.fillStyle = '#ffd24a'; x.fill(); x.lineWidth = 1.2; x.strokeStyle = '#0b1020'; x.stroke(); Z.occupa(q0, null, 2); Z.metti('P', q0, '#ffd24a', { px: 15 }); }
 }
 function veli() { var o = [], tu = st.modo === TU, b = boxVista(e); if ((!tu || st.fine) && st.t > 0) o.push({ p: ellisseVera(e, 48).map(function (q) { return punto(q[0], q[1], st.t); }), col: [255, 138, 92], a: 0.5 }, { p: [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(function (q) { return [q[0], 0, q[1]]; }), col: [200, 215, 255], a: 0.07 * st.t }); return o; }
 function maniglie() { if (st.modo === TU) return []; var p = traccia(e, ora()); return [{ n: 'Punto P', X: [p[0], 0, p[1]], retta: assi3().T, passo: 1, col: '#ffd24a', vai: function (X) { porta(V.dot(X, assi3().T)); }, dillo: f1(Math.abs(p[1])) + ' mm dall\'asse' }]; }
 function figura(veloce) { if (tre) return tre.solido(pezzo(), veloce); tre = P3.gira(cv, pezzo(), { az: 0.62, el: 0.34, nome: 'Il cilindro tagliato dal piano A-A e la sezione che gira fino al foglio', sopra: sopra, veli: veli, maniglie: maniglie, cornice: function () { var b = boxVista(e), x = e.L / 2, z = e.r, t = st.t; return [[-x, -z, b[0], b[1]], [x, -z, b[2], b[1]], [x, z, b[2], b[3]], [-x, z, b[0], b[3]]].map(function (q) { return [q[0] + (q[2] * 0.92 - q[0]) * t, 0, q[1] + (q[3] * 0.92 - q[1]) * t]; }).concat(t > 0 ? ellisseVera(e, 12).map(function (q) { return punto(q[0], q[1], t); }) : []); } }); } // si allarga mentre la sezione gira

 /* ----- foglio ----- */
 function foglio() {
  var b = boxVista(e), H = mezzo(e), tu = st.modo === TU, s0 = ora(), s = '<rect x="' + (b[0] - 50) + '" y="' + (-b[3] - 50) + '" width="' + (b[2] - b[0] + 100) + '" height="' + (b[3] - b[1] + 100) + '" fill="#f6f4ec"/>' + disegnaVista(e) + T.cerchioSvg([0, 0], e.r, VIOLA, 0.45) + D.seg(suVera(e, -H - 5, 0), suVera(e, H + 5, 0), '#5a6480', 0.3, '8 1 0.5 1');
  [-H, H].forEach(function (z) { s += D.seg(traccia(e, z), suVera(e, z, 0), D.RICH, 0.25) + D.punto(suVera(e, z, 0), '#1b2233', 1); });
  if (!tu) { var w = semicorda(e, s0), p = traccia(e, s0), Q = percorsa(e, s0).map(function (q) { return suVera(e, q[0], q[1]); }); s += (st.f > 0.999 ? D.ombraDi(Q, 3, e.al / GR + 45, VERDE) : '') + D.spezzata(ellisseVera(e, 90).map(function (q) { return suVera(e, q[0], q[1]); }), VERDE, 0.2, true, null, '1.5 1.5') + costruzione(e, s0, true) + D.spezzata(Q, VERDE, 0.9, st.f > 0.999) + [w, -w].map(function (y) { return D.punto(suVera(e, s0, y), ROSSO, 1.2); }).join('') + '<circle cx="' + p[0] + '" cy="' + -p[1] + '" r="2.4" fill="#fff" stroke="' + ROSSO + '" stroke-width="0.7"/>' + D.scritta([p[0] + 3, p[1] - 5], 'P', ROSSO, 5); }
  else {
   e.st.forEach(function (z, j) { var q = traccia(e, z), w = semicorda(e, z); if (j < st.j || st.fine) { s += D.seg(q, suVera(e, z, w), D.RICH, 0.25) + [w, -w].map(function (y) { return D.punto(suVera(e, z, y), ROSSO, 1.1); }).join(''); } else if (j === st.j) s += D.punto(q, ROSSO, 1.2) + D.scritta([q[0] + 2, q[1] - 5], 'P', ROSSO, 5) + (st.aiuto ? costruzione(e, z) : ''); });
   if (st.fine) { var P = ellisseVera(e, 90).map(function (q) { return suVera(e, q[0], q[1]); }); s += D.ombraDi(P, 3, e.al / GR + 45, VERDE) + D.spezzata(P, VERDE, 0.8, true); } if (cur && !st.fine) s += T.cerchioSvg(cur, 1.6, D.COL[1], 0.5) + D.punto(cur, D.COL[1], 0.4);
  }
  fo.disegna(s, b);
 }

 /* ----- "Costruiscila tu" ----- */
 function nuova() { e = genVista(); st.j = 0; st.err = 0; st.qui = 0; st.fine = false; st.msg = null; cur = null; c2.metti(0); upd(); }
 function clic(p) {
  if (st.fine) return; cur = null; var s = e.st[st.j], w = semicorda(e, s), a = assi(p), q = Math.min(D.dist(p, suVera(e, s, w)), D.dist(p, suVera(e, s, -w)));
  if (q <= TOLL) { st.msg = ['si', '✅ Giusto: semicorda ' + f1(w) + ' mm, e c\'è anche il simmetrico.']; avanti(); }
  else { st.err++; if (++st.qui >= 2) { st.msg = ['no', '❌ Fuori di ' + f1(q) + ' mm. La semicorda è ' + f1(w) + ' mm: il punto lo metto io.']; avanti(); } else st.msg = ['no', '❌ Fuori di ' + f1(q) + ' mm. ' + (Math.abs(a[0] - s) > TOLL ? 'Il punto deve stare sulla perpendicolare alla traccia che passa per P.' : 'La distanza dall\'asse della figura deve essere uguale alla semicorda letta nel cerchio, alla quota di P.')]; }
  upd();
 }
 function avanti() { st.qui = 0; if (++st.j < e.st.length) return; st.fine = true; st.tot++; if (!st.err) st.ok++; if (opts.onResult) opts.onResult('atlas-b2-unavista-' + (++st.n), !st.err); }
 function domanda() {
  dom.innerHTML = ''; function riga(t, k) { dom.appendChild(h('div', { class: k, text: t })); } riga('Cilindro ⌀' + f1(2 * e.r) + ' lungo ' + e.L + ' mm, piano A-A a ' + f1(e.al / GR) + '° dall\'asse. ' + (st.fine ? 'Sezione completa.' : 'Punto ' + (st.j + 1) + ' di 3: metti sulla figura vera il punto che corrisponde a P.'), 'lb-t'); if (st.msg) riga(st.msg[1], 'fbk ' + st.msg[0]);
  if (st.fine) { var H = mezzo(e); dom.appendChild(h('div', { class: 'kv', html: U.kvHtml([['Asse minore', '⌀ = ' + f1(2 * e.r) + ' mm'], ['Asse maggiore', '⌀/sen ' + f1(e.al / GR) + '° = ' + f1(2 * H) + ' mm'], ['Area', f1(PI * e.r * H) + ' mm²'], ['Errori', String(st.err)]]) })); dom.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Altro cilindro', nuova, { classe: 'pri' })])); }
  else {
   var ai = h('input', { type: 'checkbox' }); ai.checked = st.aiuto; ai.onchange = function () { st.aiuto = ai.checked; upd(); }; dom.appendChild(h('label', { class: 'nt', style: 'display:flex;gap:8px;align-items:center' }, [ai, 'Mostra la costruzione: toglila quando ti senti sicuro']));
   if (st.aiuto) { var ol = h('div', {}); L.passi(ol, ['In viola la sezione retta del cilindro, ribaltata sul foglio.', 'In rosso la semicorda alla quota di P: è metà della larghezza del cilindro lì.', 'Dalla traccia parte la perpendicolare per P, in verde. Su quella riporti la semicorda, a partire dall\'asse della figura.']); dom.appendChild(ol); }
  }
  riga('Un clic vale entro ' + f1(TOLL) + ' mm.' + (st.tot ? ' Senza errori: ' + st.ok + ' su ' + st.tot + '.' : ''), 'nt');
 }
 function upd(veloce) {
  var tu = st.modo === TU; foglio(); K.copri(spazio, tu && !st.aiuto && !st.fine ? 'La figura nello spazio torna quando rimetti la costruzione.' : null); c2.style.display = tu && !st.fine ? 'none' : ''; if (!tu || st.aiuto || st.fine) figura(veloce);
  if (tu) return domanda(); L.passi(passi, spiega(e, ora()));
 }
 cond(e); c1.metti(st.f); if (COMPITI[opts.dati]) scegli(opts.dati); else nota.style.display = 'none'; modo('esplora');
}

g.LabVera = { mount: mount, COMPITI: Object.keys(COMPITI), _core: { COMPITI: COMPITI, semicorda: semicorda, mezzo: mezzo, traccia: traccia, suVera: suVera, ellisseVera: ellisseVera, percorsa: percorsa, gira: gira, resto: resto, lontana: lontana, genVista: genVista, spiega: spiega, disegnaVista: disegnaVista, boxVista: boxVista } };
if (typeof module !== 'undefined') module.exports = g.LabVera;
})(typeof window !== 'undefined' ? window : globalThis);
