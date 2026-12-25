/* Disegno tecnico · il pezzo in 3D da girare, ingrandire e spostare (DisPezzo3D), con mouse, dita o tastiera. Le facce le dipinge DisMaglia.
 *  gira(canvas, solido | [{ solido, col, nome }], opz) → { solido(s, veloce), disegna(), vista(az, el, anima), frecce(f), nascosti(sì), centro() }
 *  opz: { az, el       direzione di partenza (az > 0 = da sinistra, el > 0 = dall'alto)
 *         frecce       { A: true, ... } frecce che dicono da dove si guarda
 *         viste        'ABC' o true: pulsanti (e tasti) che girano il pezzo fino alla vista giusta. Da non mettere dove la vista è la risposta
 *         nascosti     true = parte con gli spigoli nascosti a tratti; false = senza quel pulsante
 *         nome         che cosa si vede, per chi usa un lettore di schermo
 *         barra: false nessun pulsante (figure ferme o molto piccole)
 *         sopra(x, T, st, W, H)  disegna altro sopra il pezzo: x = contesto 2D in px, T(punto dello spazio) → [px, py], T.vede(punto) = non è coperto dal pezzo,
 *                      T.l = direzione dello sguardo. Lo sfondo è trasparente: con globalCompositeOperation 'destination-over' si disegna dietro al pezzo
 *         veli(st)     → [{ p: [punti], col: [r, g, b], a: 0–1 }] piani trasparenti (poligoni convessi) che entrano davvero nel pezzo: davanti lo velano, dietro no
 *                      oppure { sfera: [centro, raggio], col, a }
 *         vetro(st)    → solido (o elenco di pezzi) che si vede in trasparenza davanti al pezzo: la parte tolta da un taglio
 *         col(corpo, faccia, f)  → [r, g, b] colore di una faccia (f.S = la sua superficie); niente = quello del pezzo
 *         cornice()    punti in più da tenere nella figura (piani, assi, punti fuori dal pezzo)
 *         onGira(st)   dopo ogni figura
 *         maniglie()   → [{ n: nome, X: punto, piano: [u, v] | retta: d (direzioni di scorrimento), vai(X), passo: 5, col, tenue }] punti da trascinare
 *                      anche in 3D; vai riceve il punto cercato e lo aggiusta (griglia, limiti); tenue = anello solo quando ci si passa sopra.
 *                      Da tastiera: P sceglie, le frecce spostano
 *         pezzi        { nome(id), clic(id | null), sopra(id | null), acceso() → id, [id] o null, vivo() → id, nomi() → sì/no }: i pezzi di un gruppo, dati come
 *                      [{ solido, col, id }], si scelgono con un clic (o P e Invio); il nome compare passandoci sopra; acceso() = pezzi in risalto; vivo() = pezzo indicato altrove, solo contornato;
 *                      nome '' = non si sceglie; nomi() = tutti i nomi sulla figura; fili() → [[X, Y], ...] assi di montaggio a tratto e punto, solo dove non coprono pezzi
 *         scena        { punti(st), disegna(x, T, st, W, H) } figura a linee al posto del pezzo (gira(canvas, null, ...)): si inquadra sempre tutta
 *         occhio(st)   → [az, el] sguardo diverso da quello dell'utente (es. mentre i piani si aprono); limiti: { az: [a, b], el: [a, b] } }
 *  foto(solido, { az, el, w, h, frecce }) → immagine su carta bianca, per la stampa
 *  tratto(x, T, punti, { col, w, chiusa, dietro })  linea nello spazio sopra il pezzo: continua dove si vede, dietro il pezzo a tratti e più chiara (dietro: false = niente)
 *  scritte(x, W, H, sotto) → { occupa(p, q), metti(testo, p, col, opz) }: nomi su una figura che non si coprono fra loro; sotto(r) = costo di quello che un nome
 *                 coprirebbe nel riquadro r = [x0, y0, x1, y1]
 * Tasti (gli stessi in tutto il sito): frecce = gira, Maiusc = passo grande, + e − = ingrandisci, 0 = vista iniziale, Esc = esci; qui anche
 * N = spigoli nascosti, M = sposta invece di girare, A…F = viste. La rotellina ingrandisce solo dopo un clic sul disegno. */
(function (g) {
'use strict';
var S = g.DisSolidi, F = g.DisFoglio, M = g.DisMaglia, V = S._vec, PI = Math.PI, D = g.document;
var GIRI = { A: [0, 0], B: [0, PI / 2], C: [PI / 2, 0], D: [-PI / 2, 0], E: [0, -PI / 2], F: [PI, 0] }, NOMI = { A: 'di fronte', B: 'dall\'alto', C: 'da sinistra', D: 'da destra', E: 'dal basso', F: 'da dietro' };
var CSS = 'svg .dis-nm{font-size:calc(var(--px,.27)*13px)}.carta svg [stroke-width="0.7"]{stroke-width:calc(var(--tr,1)*.7px)}.carta svg [stroke-width="0.35"]{stroke-width:calc(var(--tr,1)*.35px)}.d3{position:relative;min-width:0}.d3 canvas{touch-action:none;outline-offset:-3px;border-radius:10px}.d3-b{position:absolute;right:6px;bottom:6px;display:flex;gap:4px;align-items:center}.d3-b.vi{right:auto;left:6px}.d3-b.su{bottom:auto;top:6px}' +
 '.d3-b button{min-width:34px;min-height:34px;padding:0 6px;margin:0;border:1px solid var(--bd2,#3a4775);border-radius:9px;background:rgba(18,26,51,.86);color:var(--tx,#e8ecf8);font:600 15px/1 system-ui,sans-serif;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}' +
 '.d3-b button:hover{background:#2b3970}.d3-b button[aria-pressed=true]{background:#3355dd;border-color:#8fb0ff;color:#fff}.d3-b button:disabled{opacity:.45;cursor:default}.d3-b svg{width:18px;height:18px;display:block}' +
 '.d3>.dis-fer svg{touch-action:pan-y!important}.d3>.dis-zz{overflow:hidden}.d3>.dis-zz svg{touch-action:none!important}' +
 '@media(pointer:coarse){.d3-b button{min-width:44px;min-height:44px}}@media(max-width:700px){.d3 canvas{max-height:46vh}}@media print{.d3-b{display:none}}'; // sul telefono resta sempre un po' di pagina attorno, per scorrere
var ICO = {
 cubo: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6 9 2.5 15.5 6v6L9 15.5 2.5 12zM2.5 6 9 9.5 15.5 6M9 9.5v6"/><path d="M9 2.5v6M2.5 12 9 8.5l6.5 3.5" stroke-dasharray="1.8 1.8" stroke-width="1.1"/></svg>',
 casa: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9a5.5 5.5 0 1 0 1.7-4M3 2.8v3h3"/></svg>',
 piu: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 3.5v11M3.5 9h11"/></svg>', meno: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3.5 9h11"/></svg>',
 mano: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 2v14M2 9h14M7 4l2-2 2 2M7 14l2 2 2-2M4 7 2 9l2 2M14 7l2 2-2 2"/></svg>'
};
function stile() { if (D.getElementById('d3-css')) return; var s = D.createElement('style'); s.id = 'd3-css'; s.textContent = CSS; D.head.appendChild(s); }
function lim(x, a, b) { return Math.max(a, Math.min(b, x)); }
function occhio(az, el, k, c) {
 var v = F.sguardo(az, el); function verso(a, b, d) { return V.unit(V.add(V.add(V.mul(a, v.r), V.mul(b, v.u)), V.mul(d, v.l))); }
 v.k = k; v.c = c; v.luce = verso(-0.45, 0.62, -0.72); v.controluce = verso(0.75, -0.25, -0.55); return v;
}
/* pezzo, o elenco di pezzi, pronto da dipingere: facce, centro e punti estremi (con le code delle frecce) */
function prepara(q, frecce, altri) {
 var L = Array.isArray(q) ? q : [{ solido: q }], P = [].concat.apply(altri || [], L.map(function (p) { return M.sagoma(p.solido); })), a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
 P.forEach(function (X) { for (var i = 0; i < 3; i++) { a[i] = Math.min(a[i], X[i]); b[i] = Math.max(b[i], X[i]); } });
 var o = { corpi: M.corpi(q), a: a, b: b, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], dg: V.len(V.sub(b, a)), punti: P, frecce: [] };
 Object.keys(frecce || {}).forEach(function (n) { // freccia dal lato da cui si guarda, verso il centro della faccia
  if (!frecce[n]) return; var l = S.VISTE[n].l, i = Math.abs(l[0]) > 0.5 ? 0 : Math.abs(l[1]) > 0.5 ? 1 : 2, C = o.c.slice(); C[i] = l[i] > 0 ? a[i] : b[i]; o.frecce.push({ n: n, da: V.mad(C, -o.dg * 0.3, l), a: V.mad(C, -o.dg * 0.05, l) });
 });
 o.punti = P.concat(o.frecce.map(function (f) { return f.da; })); return o;
}
/* px per mm perché tutto stia nella figura guardando da v */
function entra(q, v, W, H, m) { var a = 1e-6, b = 1e-6; q.punti.forEach(function (X) { var d = V.sub(X, q.c); a = Math.max(a, Math.abs(V.dot(d, v.r))); b = Math.max(b, Math.abs(V.dot(d, v.u))); }); return Math.min((W / 2 - m) / a, (H / 2 - m) / b); }
/* linee e frecce sopra le facce già dipinte; e = px della figura per ogni punto del quadro */
function ritaglia(x, L, e) { x.beginPath(); L.forEach(function (p) { p.forEach(function (q, i) { if (i) x.lineTo(q[0] * e, q[1] * e); else x.moveTo(q[0] * e, q[1] * e); }); }); }
function sopra(x, Q, q, W, H, T, o) {
 var e = W / Q.w, R = M.linee(Q, { nascosti: o.nascosti, esatto: o.esatto }); x.lineCap = 'round'; x.lineJoin = 'round';
 if (o.nascosti) { x.strokeStyle = o.carta ? 'rgba(20,28,50,.75)' : 'rgba(242,245,255,.62)'; x.lineWidth = 1.1; x.setLineDash([5, 4]); ritaglia(x, R.n, e); x.stroke(); x.setLineDash([]); }
 x.strokeStyle = o.carta ? '#10162a' : '#f2f5ff'; x.lineWidth = o.carta ? 1.8 : 1.6; ritaglia(x, R.v, e); x.stroke();
 q.frecce.forEach(function (f) {
  var a = T(f.da), z = T(f.a), an = Math.atan2(z[1] - a[1], z[0] - a[0]), lungo = Math.hypot(z[0] - a[0], z[1] - a[1]), col = o.carta ? '#8a4b00' : '#ffd24a'; x.strokeStyle = x.fillStyle = col;
  if (lungo > 6) { x.lineWidth = 2.6; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(z[0] - 7 * Math.cos(an), z[1] - 7 * Math.sin(an)); x.stroke(); x.beginPath(); x.moveTo(z[0], z[1]); x.lineTo(z[0] - 12 * Math.cos(an - 0.42), z[1] - 12 * Math.sin(an - 0.42)); x.lineTo(z[0] - 12 * Math.cos(an + 0.42), z[1] - 12 * Math.sin(an + 0.42)); x.fill(); }
  else { x.lineWidth = 2; x.beginPath(); x.arc(z[0], z[1], 6, 0, 7); x.stroke(); x.beginPath(); x.arc(z[0], z[1], 2, 0, 7); x.fill(); } // la freccia punta verso chi guarda, o se ne va
  x.font = '700 16px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; var d = lungo > 6 ? 13 : 16, px = lim(a[0] - d * Math.cos(an), 10, W - 10), py = lim(a[1] - d * Math.sin(an), 12, H - 12); x.lineWidth = 4; x.strokeStyle = o.carta ? '#fff' : '#0b1020'; x.strokeText(f.n, px, py); x.fillText(f.n, px, py); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
 });
}
/* da dove si guarda, a parole */
function parole(az, el) {
 var a = Math.atan2(Math.sin(az), Math.cos(az)) * 180 / PI, e = el * 180 / PI, n = null; Object.keys(GIRI).forEach(function (k) { var d = Math.abs(Math.atan2(Math.sin(az - GIRI[k][0]), Math.cos(az - GIRI[k][0]))); if (Math.abs(el - GIRI[k][1]) < 0.02 && d < 0.02) n = k; });
 if (n) return 'vista ' + NOMI[n] + ' (' + n + ')'; var o = Math.abs(a) < 80 ? 'davanti' : Math.abs(a) > 100 ? 'dietro' : '', s = Math.abs(a) < 10 || Math.abs(a) > 170 ? '' : a > 0 ? 'sinistra' : 'destra';
 return 'visto da ' + (o && s ? o + ' a ' + s : o || s) + (Math.abs(e) < 3 ? ', alla stessa altezza' : ', ' + Math.round(Math.abs(e)) + ' gradi ' + (e > 0 ? 'dall\'alto' : 'dal basso'));
}
function vistaGiusta(az, el) { var n = null; Object.keys(GIRI).forEach(function (k) { if (Math.abs(el - GIRI[k][1]) < 0.02 && Math.abs(Math.sin((az - GIRI[k][0]) / 2)) < 0.01) n = k; }); return n; }

var QUADRO = null, VETRO = null; // una memoria sola per tutte le figure: ogni figura si dipinge per intero in una volta
function gira(cv, sol, opz) {
 opz = opz || {}; var az0 = opz.az === undefined ? 0.6 : opz.az, el0 = opz.el === undefined ? 0.5 : opz.el, st = { az: az0, el: el0, z: 1, cen: null, nas: !!opz.nascosti, mano: false };
 var PZ = opz.pezzi, mappa = null, frecce = opz.frecce, q = null, dato = sol, im = null, tmp = null, dita = {}, presa = null, att = false, fine = null, moto = 0, tDescr = null, passoLento = 1, box = null, B = {}, ro = null, kk = 1, TT = null, viste = opz.viste === true ? 'ABC' : opz.viste || '';
 function metti(s) { dato = s; q = null; }
 function guarda() { var a = opz.occhio ? opz.occhio(st) : [st.az, st.el]; return F.sguardo(a[0], a[1]); }
 function pezzo() { return opz.scena ? (q = inquadra()) : q || (q = prepara(dato, frecce, opz.cornice && opz.cornice())); }
 /* scena a linee: il centro è quello della figura vista adesso */
 function inquadra() {
  var o = guarda(), P = opz.scena.punti(st), b = [1e9, 1e9, -1e9, -1e9]; P.forEach(function (X) { var a = V.dot(X, o.r), c = V.dot(X, o.u); b = [Math.min(b[0], a), Math.min(b[1], c), Math.max(b[2], a), Math.max(b[3], c)]; });
  return { corpi: null, punti: P, frecce: [], c: V.add(V.mul((b[0] + b[2]) / 2, o.r), V.mul((b[1] + b[3]) / 2, o.u)), dg: Math.hypot(b[2] - b[0], b[3] - b[1]) };
 }
 function scala(W, H, p) { return Math.max(0.05, opz.scena ? entra(p, guarda(), W, H, 16) : Math.min(entra(p, F.sguardo(az0, el0), W, H, 12), entra(p, guarda(), W, H, 12))); }
 function disegna(veloce) {
  var W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; attrezza(); var t0 = g.performance ? g.performance.now() : 0, dpr = Math.min(g.devicePixelRatio || 1, 3), w = Math.round(W * dpr), h = Math.round(H * dpr);
  if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h;
  var p = pezzo(), c = st.cen || p.c, k = kk = scala(W, H, p) * st.z, x = cv.getContext('2d'), o = guarda(), Q = null; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
  function T(X) { var d = V.sub(X, c); return [W / 2 + k * V.dot(d, o.r), H / 2 - k * V.dot(d, o.u)]; }
  if (!opz.scena) {
   var e = veloce ? Math.min(1, dpr / 1.25 * passoLento) : 1, qw = Math.max(1, Math.round(w * e / (veloce ? Math.max(1, dpr / 1.5) : 1))), qh = Math.max(1, Math.round(qw * h / w)), a = opz.occhio ? opz.occhio(st) : [st.az, st.el]; o = occhio(a[0], a[1], k * qw / W, c);
   Q = QUADRO = M.quadro(qw, qh, QUADRO); M.dipingi(Q, p.corpi, o); if (!im || im.width !== qw || im.height !== qh) im = new ImageData(qw, qh); M.colora(Q, im.data, { col: opz.col }); if (opz.veli) M.veli(Q, im.data, opz.veli(st) || []); var vt = opz.vetro && opz.vetro(st), lv = null; if (vt) { M.dipingi(VETRO = M.quadro(qw, qh, VETRO), M.corpi(vt), o); M.vetro(Q, im.data, VETRO, 0.2); lv = M.linee(VETRO).v; } if (PZ) { mappa = M.mappa(Q, mappa); risalto(Q, im.data, Math.max(1, Math.round(2.5 * qw / W))); }
   if (qw === w && qh === h) x.putImageData(im, 0, 0); else { if (!tmp) tmp = D.createElement('canvas'); if (tmp.width !== qw || tmp.height !== qh) { tmp.width = qw; tmp.height = qh; } tmp.getContext('2d').putImageData(im, 0, 0); x.imageSmoothingEnabled = true; x.drawImage(tmp, 0, 0, w, h); }
  }
  x.setTransform(w / W, 0, 0, h / H, 0, 0); if (lv) { x.lineCap = x.lineJoin = 'round'; x.strokeStyle = 'rgba(214,224,250,.5)'; x.lineWidth = 1.1; ritaglia(x, lv, W / Q.w); x.stroke(); }
  if (opz.scena) opz.scena.disegna(x, T, st, W, H); else sopra(x, Q, p, W, H, T, { nascosti: st.nas, esatto: !veloce }); if (opz.sopra) { T.vede = vede(Q, T, W, H); T.l = o.l; x.lineCap = x.lineJoin = 'round'; opz.sopra(x, T, st, W, H); } TT = T; anelli(x); if (PZ) nomiPezzi(x, W, H);
  if (veloce && t0) { var dt = g.performance.now() - t0; if (dt > 30) passoLento = Math.max(0.45, passoLento * 0.8); else if (dt < 12) passoLento = Math.min(1, passoLento * 1.1); }
  aggiorna(); if (opz.onGira) opz.onGira(st); clearTimeout(tDescr); tDescr = setTimeout(descrivi, 450);
 }
 function presto() { if (att) return; att = true; g.requestAnimationFrame(function () { att = false; disegna(true); }); clearTimeout(fine); fine = setTimeout(function () { if (!presa) disegna(); }, 160); }
 function testo() { return parole(st.az, st.el) + (st.z > 1.01 ? ', ingrandito ' + String(Math.round(st.z * 10) / 10).replace('.', ',') + ' volte' : '') + (st.nas ? ', con gli spigoli nascosti a tratti' : ''); }
 function descrivi() { if (!cv.isConnected) return; var t = (opz.nome || 'Pezzo in 3D') + ', ' + testo(); if (cv.getAttribute('aria-label') !== t) cv.setAttribute('aria-label', t); }
 function dillo() { clearTimeout(st.tv); st.tv = setTimeout(function () { if (g.SITO && g.SITO.annuncia) g.SITO.annuncia(testo()); }, 700); }

 /* ----- pulsanti ----- */
 function bott(k, nome, dentro, fai) { var b = D.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', nome); b.title = nome; if (dentro.charAt(0) === '<') b.innerHTML = dentro; else b.textContent = dentro; b.addEventListener('click', function (e) { e.stopPropagation(); fai(); }); B[k] = b; return b; }
 function attrezza() {
  if (box || opz.barra === false || !cv.parentNode || cv.parentNode === D.body) return; stile(); box = D.createElement('div'); box.className = 'd3'; cv.parentNode.insertBefore(box, cv); box.appendChild(cv);
  var b = D.createElement('div'); b.className = 'd3-b';
  b.appendChild(bott('mano', 'Trascinando si sposta invece di girare (M)', ICO.mano, function () { st.mano = !st.mano; aggiorna(); }));
  if (opz.nascosti !== false) b.appendChild(bott('nas', 'Spigoli nascosti a tratti (N)', ICO.cubo, function () { st.nas = !st.nas; disegna(); }));
  b.appendChild(bott('casa', 'Vista iniziale (0)', ICO.casa, function () { casa(); })); b.appendChild(bott('meno', 'Rimpicciolisci (−)', ICO.meno, function () { zoom(1 / 1.35); })); b.appendChild(bott('piu', 'Ingrandisci (+)', ICO.piu, function () { zoom(1.35); })); box.appendChild(b);
  if (viste) { var v = D.createElement('div'); v.className = 'd3-b vi'; v.setAttribute('role', 'group'); v.setAttribute('aria-label', 'Gira fino alla vista'); viste.split('').forEach(function (n) { v.appendChild(bott('v' + n, 'Vista ' + NOMI[n] + ' (' + n + ')', n, function () { verso(GIRI[n][0], GIRI[n][1]); })); }); box.appendChild(v); }
  function specchia() { box.style.display = cv.style.display === 'none' ? 'none' : ''; box.style.visibility = cv.style.visibility; } // chi ha creato il disegno lo nasconde dal canvas: i pulsanti lo seguono
  if (g.MutationObserver) new g.MutationObserver(specchia).observe(cv, { attributes: true, attributeFilter: ['style'] }); specchia();
 }
 function aggiorna() {
  if (!box) return; B.mano.setAttribute('aria-pressed', st.mano); B.mano.hidden = st.z < 1.02; B.mano.style.display = st.z < 1.02 ? 'none' : ''; if (B.nas) B.nas.setAttribute('aria-pressed', st.nas); B.meno.disabled = st.z < 1.01; B.piu.disabled = st.z > 11.9;
  var n = vistaGiusta(st.az, st.el); viste.split('').forEach(function (v) { if (v) B['v' + v].setAttribute('aria-pressed', v === n); });
 }

 /* ----- movimenti ----- */
 function centro() { return st.cen || (st.cen = pezzo().c.slice()); }
 function sposta(dx, dy) { var o = guarda(); st.cen = V.add(centro(), V.add(V.mul(-dx / kk, o.r), V.mul(dy / kk, o.u))); var p = pezzo(), r = p.dg * 0.6, d = V.sub(st.cen, p.c), L; if (opz.scena) d = V.add(V.mul(V.dot(d, o.r), o.r), V.mul(V.dot(d, o.u), o.u)); L = V.len(d); if (L > r) st.cen = V.mad(p.c, r / L, d); }
 /* ingrandisce di f tenendo fermo il punto (x, y) della figura */
 function zoom(f, x, y) {
  var z = lim(st.z * f, 1, 12), W = cv.clientWidth, H = cv.clientHeight, r = z / st.z; if (Math.abs(r - 1) < 1e-6) return; if (x === undefined) { x = W / 2; y = H / 2; }
  var o = guarda(), a = (x - W / 2) / kk, b = (H / 2 - y) / kk; st.cen = V.add(centro(), V.add(V.mul(a * (1 - 1 / r), o.r), V.mul(b * (1 - 1 / r), o.u))); st.z = z; kk *= r; if (z < 1.01) { st.z = 1; st.cen = null; st.mano = false; } presto();
 }
 /* il pezzo ingrandito gira attorno al punto che sta al centro della figura, non attorno al suo centro */
 function perno() { if (opz.scena || st.z < 1.2 || !st.cen || !QUADRO || !QUADRO.corpi || QUADRO.corpi !== pezzo().corpi) return; var a = M.quale(QUADRO, QUADRO.w / 2, QUADRO.h / 2); if (a) { var l = QUADRO.o.l; st.cen = V.mad(st.cen, V.dot(a.X, l) - V.dot(st.cen, l), l); } }
 function giraDi(da, de) { var l = opz.limiti || {}; st.az = l.az ? lim(st.az + da, l.az[0], l.az[1]) : st.az + da; st.el = l.el ? lim(st.el + de, l.el[0], l.el[1]) : lim(st.el + de, -PI / 2, PI / 2); }
 function ferma() { return !!(g.ASPETTO && g.ASPETTO.fermo && g.ASPETTO.fermo()) || !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion:reduce)').matches); }
 function verso(az, el) {
  if (moto) g.cancelAnimationFrame(moto); moto = 0; var a0 = st.az, e0 = st.el, da = Math.atan2(Math.sin(az - a0), Math.cos(az - a0)), de = el - e0, t0 = null; if (ferma() || (Math.abs(da) < 1e-3 && Math.abs(de) < 1e-3)) { st.az = az; st.el = el; disegna(); return; }
  function passo(t) { if (!cv.isConnected) return; if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / 420), e = k * k * (3 - 2 * k); st.az = a0 + da * e; st.el = e0 + de * e; if (k < 1) { disegna(true); moto = g.requestAnimationFrame(passo); } else { moto = 0; st.az = az; st.el = el; disegna(); } } moto = g.requestAnimationFrame(passo);
 }
 function casa() { st.z = 1; st.cen = null; st.mano = false; verso(az0, el0); }

 /* ----- pezzi del gruppo da scegliere ----- */
 function idDi(c) { return Array.isArray(dato) && dato[c] ? dato[c].id : undefined; }
 function nomePezzo(id) { return id === undefined || id === null ? '' : PZ.nome ? PZ.nome(id) : String(id); }
 function risalto(Q, dati, largo) {
  var a = PZ.acceso ? PZ.acceso() : null, altrove = PZ.vivo && PZ.vivo(), v = new Uint8Array(Q.corpi.length + 1), n = 0; a = a === null || a === undefined ? [] : [].concat(a);
  Q.corpi.forEach(function (_, c) { var id = idDi(c); if (a.indexOf(id) >= 0 || (st.pz && id === st.pz) || (altrove && id === altrove)) { v[c + 1] = 1; n++; } }); if (n) M.risalta(Q, dati, mappa, v, { largo: largo, smorza: a.length ? 0.5 : 1 });
 }
 /* pezzo nel punto p (px); sullo sfondo vale il più vicino entro m px, così si prendono anche i pezzi piccoli */
 function pezzoIn(p, m) {
  if (!mappa) return null; var kx = mappa.w / cv.clientWidth, ky = mappa.h / cv.clientHeight, r, a; function uno(x, y) { var i = Math.floor(x * kx), j = Math.floor(y * ky), c = i < 0 || j < 0 || i >= mappa.w || j >= mappa.h ? 0 : mappa.m[j * mappa.w + i], id = c ? idDi(c - 1) : null; return nomePezzo(id) ? id : null; }
  var id = uno(p[0], p[1]); for (r = 2; r <= m && !id; r += 2) for (a = 0; a < 12 && !id; a++) id = uno(p[0] + r * Math.cos(a * PI / 6), p[1] + r * Math.sin(a * PI / 6)); return id;
 }
 /* pezzi che si vedono adesso, nell'ordine dell'elenco: { id, n: punti dipinti, p: il suo punto visibile più vicino al centro della sua macchia } */
 function visibili() {
  if (!mappa) return []; var L = Array.isArray(dato) ? dato : [], m = mappa.m, w = mappa.w, n = w * mappa.h, i, c, d, gr = [], di = [0], V2 = [], P = {}, kx = cv.clientWidth / w, ky = cv.clientHeight / mappa.h;
  L.forEach(function (p) { if (!P[p.id]) V2.push(P[p.id] = { id: p.id, n: 0, x: 0, y: 0, d: 1e9 }); gr.push(P[p.id]); }); gr.forEach(function (t) { di.push(V2.indexOf(t)); });
  var N = new Float64Array(V2.length), X = new Float64Array(V2.length), Y = new Float64Array(V2.length), D2 = new Float64Array(V2.length).fill(1e12), I = new Int32Array(V2.length);
  for (i = 0; i < n; i++) if (m[i]) { c = di[m[i]]; N[c]++; X[c] += i % w; Y[c] += (i / w) | 0; }
  for (c = 0; c < N.length; c++) { X[c] /= N[c] || 1; Y[c] /= N[c] || 1; }
  for (i = 0; i < n; i++) if (m[i]) { c = di[m[i]]; var dx = i % w - X[c], dy = ((i / w) | 0) - Y[c]; d = dx * dx + dy * dy; if (d < D2[c]) { D2[c] = d; I[c] = i; } }
  return V2.map(function (t, k) { return { id: t.id, n: N[k], p: [(I[k] % w + 0.5) * kx, (((I[k] / w) | 0) + 0.5) * ky] }; }).filter(function (t) { return t.n > 8 && nomePezzo(t.id); });
 }
 function nomiPezzi(x, W, H) {
  var tutti = PZ.nomi && PZ.nomi(); if (PZ.fili) fili(x, PZ.fili()); if (!tutti && !st.pz) return;
  function c(px, py) { var i = Math.floor(px * mappa.w / W), j = Math.floor(py * mappa.h / H); return i < 0 || j < 0 || i >= mappa.w || j >= mappa.h ? 0 : mappa.m[j * mappa.w + i]; }
  var b = cv.parentNode && cv.parentNode.querySelector('.d3-b'), z = b && b.offsetWidth ? [b.offsetLeft - cv.offsetLeft, b.offsetTop - cv.offsetTop] : null; // niente nomi sotto i pulsanti
  var L = visibili().filter(function (t) { return tutti || t.id === st.pz; }), s = scritte(x, W, H, function (r) { var k = z && r[2] > z[0] && r[0] < z[0] + b.offsetWidth && r[3] > z[1] && r[1] < z[1] + b.offsetHeight ? 400 : 0, i, j; for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) if (c(r[0] + (r[2] - r[0]) * i / 5, r[1] + (r[3] - r[1]) * j / 2)) k += 5; return k; });
  L.sort(function (a, b) { return (b.id === st.pz) - (a.id === st.pz) || a.n - b.n; }).forEach(function (t) { x.fillStyle = '#fff'; x.beginPath(); x.arc(t.p[0], t.p[1], 2.5, 0, 2 * PI); x.fill(); var r = Math.sqrt(t.n / PI) * cv.clientWidth / mappa.w; s.metti(nomePezzo(t.id), t.p, t.id === st.pz ? '#ffd24a' : '#fff', { px: 14, lontano: r < 30 ? r + 4 : 8 }); }); // un pezzo piccolo non va coperto dal suo nome
 }
 function fili(x, L) { // si interrompono dietro e davanti ai pezzi: così non li coprono
  x.strokeStyle = 'rgba(255,210,74,.75)'; x.lineWidth = 1.2; x.beginPath(); L.forEach(function (f) { var a = TT(f[0]), b = TT(f[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), t, giu = false, v = (b[0] - a[0] || b[1] - a[1]) < 0 ? -1 : 1; for (t = 0; t <= l; t += 1.5) { var p = [a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l], i = Math.floor(p[0] * mappa.w / cv.clientWidth), j = Math.floor(p[1] * mappa.h / cv.clientHeight), m = v * (p[0] * (b[0] - a[0]) + p[1] * (b[1] - a[1])) / l, ok = ((m = m - 24 * Math.floor(m / 24)) < 15 || (m > 18 && m < 21)) && !(i >= 0 && j >= 0 && i < mappa.w && j < mappa.h && mappa.m[j * mappa.w + i]); if (ok && giu) x.lineTo(p[0], p[1]); else if (ok) x.moveTo(p[0], p[1]); giu = ok; } }); x.stroke();
 }
 function sopraPezzo(id) { if (id === (st.pz || null)) return; st.pz = id; if (PZ.sopra) PZ.sopra(id); disegna(); }

 /* ----- punti da trascinare nello spazio ----- */
 function man() { return opz.maniglie ? opz.maniglie(st) || [] : []; }
 function vicina(p, dito) { var m = dito ? 26 : 14, k = -1; if (TT) man().forEach(function (a, i) { var q = TT(a.X), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < m) { m = d; k = i; } }); return k; }
 function nomeDi(i) { var a = man()[i]; return a ? a.n : null; }
 function anelli(x) {
  man().forEach(function (a) { var q = TT(a.X), v = a.n === st.man || a.n === st.su; if (a.tenue && !v) return; x.beginPath(); x.arc(q[0], q[1], v ? 11 : 9, 0, 2 * PI); x.lineWidth = v ? 2.6 : 1.3; x.strokeStyle = v ? '#fff' : a.col || 'rgba(255,255,255,.7)'; x.setLineDash(v ? [] : [3, 3]); x.stroke(); x.setLineDash([]); });
 }
 /* punto dello spazio che finisce in s (px) scorrendo nel piano [u, v] o lungo la retta d della maniglia; di taglio si muove solo lungo la direzione che si vede */
 function cerca(a, s) {
  var o = guarda(), z = TT(a.X), dx = (s[0] - z[0]) / kk, dy = (z[1] - s[1]) / kk; function sch(d) { return [V.dot(d, o.r), V.dot(d, o.u)]; } function lungo(d) { var p = sch(d), l = p[0] * p[0] + p[1] * p[1]; return l < 0.02 ? a.X : V.mad(a.X, (dx * p[0] + dy * p[1]) / l, d); }
  if (a.retta) return lungo(a.retta); var u = sch(a.piano[0]), v = sch(a.piano[1]), D2 = u[0] * v[1] - u[1] * v[0]; if (Math.abs(D2) < 0.12) return lungo(a.piano[Math.hypot(u[0], u[1]) > Math.hypot(v[0], v[1]) ? 0 : 1]);
  return V.mad(V.mad(a.X, (dx * v[1] - dy * v[0]) / D2, a.piano[0]), (u[0] * dy - u[1] * dx) / D2, a.piano[1]);
 }
 function trova() { return man().filter(function (a) { return a.n === st.man; })[0]; }
 /* freccia sul punto scelto: un passo lungo la direzione che sullo schermo va più da quella parte */
 function passoDi(a, dx, dy, grande) {
  var o = guarda(), L = a.retta ? [a.retta] : a.piano, k = null, m = 0.12; L.forEach(function (d) { var p = [V.dot(d, o.r), V.dot(d, o.u)], n = Math.hypot(p[0], p[1]) || 1, c = p[0] * dx + p[1] * dy, voto = Math.abs(c) / n * Math.sqrt(n); if (voto > m) { m = voto; k = c > 0 ? d : V.mul(-1, d); } });
  if (k) a.vai(V.mad(a.X, (a.passo || 5) * (grande ? 4 : 1), k)); return !!k;
 }
 function fatto() { clearTimeout(st.tv); st.tv = setTimeout(function () { var a = trova(); if (a && g.SITO && g.SITO.annuncia) g.SITO.annuncia(a.n + (a.dillo ? ': ' + a.dillo : '')); }, 400); }

 cv.style.touchAction = 'none'; cv.style.cursor = 'grab'; cv.tabIndex = 0; cv.setAttribute('role', 'application'); if (!cv.getAttribute('aria-label')) cv.setAttribute('aria-label', opz.nome || 'Pezzo in 3D');
 cv.setAttribute('data-tasti', 'frecce = gira (Maiusc = passo grande)' + (opz.maniglie ? ' · P = punto da spostare con le frecce' : PZ ? ' · P = pezzo successivo, Invio = lo scegli' : '') + ' · + e − = ingrandisci' + (viste ? ' · ' + viste.split('').join(' ') + ' = viste' : '') + (opz.nascosti !== false ? ' · N = spigoli nascosti' : '') + ' · M = le frecce spostano · 0 = vista iniziale · Esc = esci');
 function qui(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
 function due() { var a = Object.keys(dita).map(function (k) { return dita[k]; }); return { c: [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2], d: Math.max(20, Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1])) }; }
 cv.addEventListener('pointerdown', function (e) {
  if (moto) { g.cancelAnimationFrame(moto); moto = 0; } dita[e.pointerId] = qui(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* dito già alzato */ } if (e.pointerType !== 'touch') cv.focus({ preventScroll: true });
  if (Object.keys(dita).length === 2) presa = Object.assign({ due: true }, due()); else if (!e.button && !st.mano && (st.i = vicina(qui(e), e.pointerType === 'touch')) >= 0) { var m = man()[st.i], z = TT(m.X), p0 = qui(e); st.man = m.n; presa = { man: m.n, d: [p0[0] - z[0], p0[1] - z[1]] }; disegna(true); } else { st.man = null; perno(); presa = { p: qui(e), p0: PZ && !e.button ? qui(e) : null, sposta: e.button === 1 || e.button === 2 || e.shiftKey || st.mano }; } cv.style.cursor = 'grabbing'; if (e.button === 1) e.preventDefault();
 });
 cv.addEventListener('pointermove', function (e) {
  if (!presa && opz.maniglie && e.pointerType !== 'touch') { var su = nomeDi(vicina(qui(e))); if (su !== (st.su || null)) { st.su = su; cv.style.cursor = su ? 'pointer' : 'grab'; disegna(); } }
  if (!presa && PZ && e.pointerType !== 'touch') { var z = pezzoIn(qui(e), 4); cv.style.cursor = z ? 'pointer' : 'grab'; sopraPezzo(z); }
  if (!presa || !dita[e.pointerId]) return; var p = qui(e); dita[e.pointerId] = p; if (presa.p0) { if (Math.hypot(p[0] - presa.p0[0], p[1] - presa.p0[1]) < (e.pointerType === 'touch' ? 10 : 5)) return; presa.p0 = null; } // un clic fermo sceglie il pezzo
  if (presa.man) { var a = trova(); if (a) a.vai(cerca(a, [p[0] - presa.d[0], p[1] - presa.d[1]])); presto(); return; }
  if (presa.due) { if (Object.keys(dita).length < 2) return; var n = due(); sposta(n.c[0] - presa.c[0], n.c[1] - presa.c[1]); zoom(n.d / presa.d, n.c[0], n.c[1]); presa.c = n.c; presa.d = n.d; }
  else { var dx = p[0] - presa.p[0], dy = p[1] - presa.p[1]; presa.p = p; if (presa.sposta && st.z > 1.01) sposta(dx, dy); else giraDi(dx * 0.011, dy * 0.011); }
  presto();
 });
 function lascia(e) { delete dita[e.pointerId]; if (!presa) return; if (presa.man) fatto(); var scelto = presa.p0 && e.type === 'pointerup' ? presa.p0 : null; presa = null; if (scelto && PZ.clic) PZ.clic(pezzoIn(scelto, e.pointerType === 'touch' ? 16 : 5)); cv.style.cursor = 'grab'; clearTimeout(fine); fine = setTimeout(function () { disegna(); }, 30); }
 if (PZ) { cv.addEventListener('pointerleave', function () { if (!presa) sopraPezzo(null); }); cv.addEventListener('blur', function () { sopraPezzo(null); }); }
 cv.addEventListener('pointerup', lascia); cv.addEventListener('pointercancel', lascia); cv.addEventListener('contextmenu', function (e) { if (st.z > 1.01) e.preventDefault(); });
 cv.addEventListener('wheel', function (e) { if (D.activeElement !== cv) return; e.preventDefault(); var p = qui(e); zoom(Math.exp(-lim(e.deltaY * (e.deltaMode ? 24 : 1), -240, 240) * 0.0016), p[0], p[1]); }, { passive: false });
 cv.addEventListener('keydown', function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return; var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], k = e.key.length === 1 ? e.key.toUpperCase() : e.key, ok = true;
  if (k === 'P' && opz.maniglie) { var L = man(), i = L.map(function (a) { return a.n; }).indexOf(st.man); st.man = L.length ? L[(i + 1) % L.length].n : null; disegna(); fatto(); }
  else if (k === 'P' && PZ) { var O = visibili(), j = O.map(function (t) { return t.id; }).indexOf(st.pz); if (O.length) { sopraPezzo(O[(j + (e.shiftKey ? O.length - 1 : 1)) % O.length].id); if (g.SITO && g.SITO.annuncia) g.SITO.annuncia(nomePezzo(st.pz)); } }
  else if (k === 'Enter' && PZ && st.pz) { if (PZ.clic) PZ.clic(st.pz); }
  else if (k === 'Escape' && st.pz) sopraPezzo(null);
  else if (d && st.man && trova()) { if (passoDi(trova(), d[0], -d[1], e.shiftKey)) { presto(); fatto(); } }
  else if (k === 'Escape' && st.man) { st.man = null; disegna(); }
  else if (d && st.mano && st.z > 1.01) { sposta(-d[0] * (e.shiftKey ? 90 : 24), -d[1] * (e.shiftKey ? 90 : 24)); presto(); }
  else if (d) { perno(); giraDi(d[0] * (e.shiftKey ? PI / 4 : PI / 36), d[1] * (e.shiftKey ? PI / 4 : PI / 36)); presto(); dillo(); }
  else if (k === '+' || k === '=') { zoom(1.25); dillo(); } else if (k === '-' || k === '−' || k === '_') { zoom(1 / 1.25); dillo(); }
  else if (k === '0') { casa(); dillo(); } else if (k === 'N' && opz.nascosti !== false) { st.nas = !st.nas; disegna(); dillo(); } else if (k === 'M') { if (st.z < 1.02) zoom(1.5); st.mano = !st.mano; aggiorna(); if (g.SITO && g.SITO.annuncia) g.SITO.annuncia(st.mano ? 'Le frecce spostano il pezzo' : 'Le frecce girano il pezzo'); }
  else if (viste.indexOf(k) >= 0 && k.length === 1) { verso(GIRI[k][0], GIRI[k][1]); dillo(); } else if (k === 'Escape') cv.blur(); else ok = false;
  if (ok) { e.preventDefault(); e.stopPropagation(); }
 });
 function misura() { if (!cv.isConnected) { if (ro) ro.disconnect(); g.removeEventListener('resize', misura); return; } if (!presa) disegna(); }
 g.addEventListener('resize', misura); if (g.ResizeObserver) { ro = new g.ResizeObserver(misura); ro.observe(cv); }
 g.requestAnimationFrame(function () { disegna(); }); // prima figura da sola: chi crea il pezzo non deve ricordarsi di disegnarlo
 return {
  disegna: function (veloce) { disegna(veloce); }, solido: function (s, veloce) { metti(s); if (veloce) presto(); else disegna(); }, frecce: function (f) { frecce = f; q = null; },
  vista: function (az, el, anima) { az0 = az; el0 = el; st.z = 1; st.cen = null; if (anima) verso(az, el); else { st.az = az; st.el = el; disegna(); } }, nascosti: function (s) { st.nas = s; disegna(); }, stato: st, quale: function (x, y) { disegna(); return M.quale(QUADRO, x * QUADRO.w / cv.clientWidth, y * QUADRO.h / cv.clientHeight); }
 };
}
/* X non è coperto dal pezzo: si guarda la profondità dipinta nei nove punti attorno, con mezzo millimetro di tolleranza (un punto della superficie si vede) */
function vede(Q, T, W, H) {
 return function (X) {
  if (!Q) return true; var p = T(X), i = Math.floor(p[0] * Q.w / W), j = Math.floor(p[1] * Q.h / H), z = V.dot(X, Q.o.l) - 0.5, a, b;
  for (b = j - 1; b <= j + 1; b++) for (a = i - 1; a <= i + 1; a++) if (a < 0 || b < 0 || a >= Q.w || b >= Q.h || Q.id[b * Q.w + a] < 0 || Q.z[b * Q.w + a] >= z) return true; return false;
 };
}
function tratto(x, T, L, o) {
 var A = [], B = [], ora = null, giu = null, col = o.col || '#fff'; if (o.chiusa) L = L.concat([L[0]]);
 function passa(X, p) { var v = !T.vede || T.vede(X); if (ora && v === giu) ora.push(p); else { if (ora) ora.push(p); ora = [p]; (v ? A : B).push(ora); giu = v; } }
 L.forEach(function (X, i) { var q = T(X), s, n, k; if (i) { s = T(L[i - 1]); n = Math.max(1, Math.ceil(Math.hypot(q[0] - s[0], q[1] - s[1]) / 4)); for (k = 1; k <= n; k++) passa(V.mad(L[i - 1], k / n, V.sub(X, L[i - 1])), [s[0] + (q[0] - s[0]) * k / n, s[1] + (q[1] - s[1]) * k / n]); } else passa(X, q); });
 x.strokeStyle = col; x.lineWidth = o.w || 2; function segna(M) { x.beginPath(); M.forEach(function (l) { l.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); }); x.stroke(); }
 if (o.dietro !== false && B.length) { x.save(); x.globalAlpha *= 0.55; x.lineWidth *= 0.8; x.setLineDash([5, 4]); segna(B); x.restore(); } if (A.length) segna(A);
}
/* nomi su una figura: per ognuno si provano sedici posti attorno al punto e si tiene quello che copre meno (altri nomi, linee segnate con occupa, bordi) */
function scritte(x, W, H, sotto) {
 var occ = []; function costo(r) { var c = Math.max(0, 4 - r[0]) + Math.max(0, r[2] - W + 4) + Math.max(0, 4 - r[1]) + Math.max(0, r[3] - H + 4), t = c * 60; occ.forEach(function (o) { var w = Math.min(r[2], o[2]) - Math.max(r[0], o[0]), h = Math.min(r[3], o[3]) - Math.max(r[1], o[1]); if (w > 0 && h > 0) t += w * h * o[4]; }); return t + (sotto ? sotto(r) : 0); }
 return {
  /* linea da p a q (px), o punto se q manca: lì sopra non si scrive volentieri */
  occupa: function (p, q, peso) { q = q || p; var n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 7)), i; for (i = 0; i <= n; i++) { var a = p[0] + (q[0] - p[0]) * i / n, b = p[1] + (q[1] - p[1]) * i / n; occ.push([a - 3, b - 3, a + 3, b + 3, peso || 0.6]); } },
  /* opz: { px: 14, lontano: distanza dal punto, fisso: [dx, dy] posto obbligato } */
  metti: function (t, p, col, opz) {
   opz = opz || {}; var U = g.FisUI, k = opz.px || 14; x.font = (opz.peso || 700) + ' ' + k + 'px system-ui,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
   var w = U.larghezza(x, t), a = k * 0.74, b = /_/.test(t) ? k * 0.3 : k * 0.1, best = null, m = Infinity, i, L = opz.lontano || 9;
   for (i = 0; i < 32; i++) { var an = -PI / 4 + (i % 2 ? -1 : 1) * Math.ceil((i % 16) / 2) * PI / 8, R = L + (i > 15 ? 9 : 0), cx = p[0] + Math.cos(an) * (R + w / 2), cy = p[1] + Math.sin(an) * (R + (a + b) / 2), r = [cx - w / 2 - 2, cy - (a + b) / 2 - 2, cx + w / 2 + 2, cy + (a + b) / 2 + 2], c = costo(r) + (i % 16) * 0.8 + (i > 15 ? 14 : 0); if (c < m - 1e-9) { m = c; best = r; } }
   if (opz.fisso) { best = [p[0] + opz.fisso[0] - 2, p[1] + opz.fisso[1] - a - 2, p[0] + opz.fisso[0] + w + 2, p[1] + opz.fisso[1] + b + 2]; var dx = Math.max(0, 4 - best[0]) - Math.max(0, best[2] - W + 4), dy = Math.max(0, 4 - best[1]) - Math.max(0, best[3] - H + 4); best = [best[0] + dx, best[1] + dy, best[2] + dx, best[3] + dy]; }
   x.fillStyle = 'rgba(11,16,32,.72)'; x.beginPath(); if (x.roundRect) x.roundRect(best[0], best[1], best[2] - best[0], best[3] - best[1], 4); else x.rect(best[0], best[1], best[2] - best[0], best[3] - best[1]); x.fill();
   x.fillStyle = col; U.scrivi(x, t, best[0] + 2, best[1] + 2 + a); occ.push(best.concat([3])); return best;
  }
 };
}
/* figura su carta bianca, per la stampa */
function foto(sol, o) {
 var W = o.w || 900, H = o.h || 620, cv = D.createElement('canvas'), x = cv.getContext('2d'), p = prepara(sol, o.frecce), v = F.sguardo(o.az, o.el), k = entra(p, v, W, H, 14), Q = M.quadro(W, H), im = new ImageData(W, H), d = im.data, i; cv.width = W; cv.height = H;
 M.dipingi(Q, p.corpi, occhio(o.az, o.el, k, p.c)); M.colora(Q, d); for (i = 0; i < d.length; i += 4) { if (!d[i + 3]) d[i] = d[i + 1] = d[i + 2] = 255; else for (var j = 0; j < 3; j++) d[i + j] = 255 - (255 - d[i + j]) * 0.5; d[i + 3] = 255; } x.putImageData(im, 0, 0);
 sopra(x, Q, p, W, H, function (X) { var e = V.sub(X, p.c); return [W / 2 + k * V.dot(e, v.r), H / 2 - k * V.dot(e, v.u)]; }, { carta: true, nascosti: o.nascosti, esatto: true }); return cv.toDataURL('image/png');
}
g.DisPezzo3D = { gira: gira, foto: foto, tratto: tratto, scritte: scritte, parole: parole, GIRI: GIRI, NOMI: NOMI, ICO: ICO, stile: stile, _entra: entra, _prepara: prepara, _occhio: occhio };
if (typeof module !== 'undefined') module.exports = g.DisPezzo3D;
})(typeof window !== 'undefined' ? window : globalThis);
