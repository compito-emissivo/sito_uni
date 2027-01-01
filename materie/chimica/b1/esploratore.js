/* Esploratore dell'atomo · Chimica, Blocco 1. Ispirato alla bozza struttura_atomica.html dello studente.
 * Un solo stato (elemento, carica, orbitale scelto) guida tutti i pannelli: tavola, dati e caselle, nuvole per sottoguscio,
 * orbitale 3D, distribuzione radiale, energia dei sottogusci, domande "prevedi e verifica".
 * TUTTA la chimica (configurazioni, ioni, valenza, spaiati, periodo/gruppo/blocco, orbitali idrogenoidi) viene da
 * AtlasB1._core, verificato dai 279 test. Qui c'è di nuovo solo:
 *  - zeffSlater: carica nucleare efficace con le regole di Slater (testata in tests/esploratore_b1_test.js);
 *  - nuvole radiali idrogenoidi con Z_eff (APPROSSIMAZIONE dichiarata: Slater usa anche n* per n >= 4, qui no);
 *  - generatore di domande, con risposte calcolate dalle funzioni del core.
 * Contratto: window.EsploratoreB1 = {version, tools, mount(el, opts), _core}; opts.onResult("atlas-b1-<tool>-<n>", ok). */
(function (g) {
'use strict';
function scritte(cv) { var x = cv.getContext('2d'); return g.DISEGNI && DISEGNI.scritte ? DISEGNI.scritte(cv, x) : x; }
var A = g.AtlasB1;
if (!A && typeof require !== 'undefined') { require('./atlante.js'); A = g.AtlasB1; }
var C = A._core, D = C.C, LETT = 'spdf';
var COL = ['#ffd24a', '#4ad2ff', '#ff8fa8'];
var ZMAX = 54, ZION = 36; // ioni solo fino a Kr: convenzioni del corso (handoff, par. 6)

/* ---------- funzioni pure ---------- */
function nOf(k) { return parseInt(k, 10); }
function lOf(k) { return LETT.indexOf(k.charAt(k.length - 1)); }
function occOf(Z, q) { return q ? C.ionOcc(Z, q) : D.groundNeutral54(Z); }
function keys(o) { return Object.keys(o).filter(function (k) { return o[k] > 0; }).sort(function (a, b) { return nOf(a) - nOf(b) || lOf(a) - lOf(b); }); }
function chargeOk(Z, q) { return q === 0 || (Z <= ZION && C.plausibleCharge(Z, q)); }
/* gruppo di Slater: (ns,np) -> n ; (nd) -> n + 0.5 ; (nf) -> n + 0.7 */
function sgroup(n, l) { return l <= 1 ? n : n + (l === 2 ? 0.5 : 0.7); }
/* Z_eff di Slater per un elettrone nel sottoguscio (n,l) della configurazione occ */
function zeffSlater(Z, occ, n, l) {
 var me = sgroup(n, l), s = 0, k, e, gk, nk;
 for (k in occ) {
  e = occ[k]; if (!e) continue; nk = nOf(k); gk = sgroup(nk, lOf(k));
  if (gk > me) continue;
  if (gk === me) { e -= (nk === n && lOf(k) === l) ? 1 : 0; s += e * (n === 1 ? 0.30 : 0.35); continue; }
  if (l >= 2) s += e;               // elettroni d/f: tutti i gruppi interni schermano 1,00
  else s += e * (nk === n - 1 ? 0.85 : 1.00); // elettroni s/p: guscio n-1 0,85; n-2 e oltre 1,00
 }
 return Z - s;
}
/* radiale idrogenoide generale (non normalizzata), Z_eff: R ~ rho^l e^{-rho/2} L_{n-l-1}^{2l+1}(rho), rho = 2 Z r / n */
function lag(k, a, x) { if (k === 0) return 1; var l0 = 1, l1 = 1 + a - x, j, l2; for (j = 2; j <= k; j++) { l2 = ((2 * j - 1 + a - x) * l1 - (j - 1 + a) * l0) / j; l0 = l1; l1 = l2; } return l1; }
function Rgen(n, l, r, z) { var p = 2 * z * r / n; return Math.pow(p, l) * Math.exp(-p / 2) * lag(n - l - 1, 2 * l + 1, p); }
function meanRHyd(n, l, z) { return (3 * n * n - l * (l + 1)) / (2 * z); } // <r> idrogenoide esatto, in a0
/* CDF radiale numerica per campionare le nuvole e verificare <r> */
function radialTable(n, l, z) {
 var rmax = (2 * n * n + 6 * n + 6) / z, M = 800, c = [0], tot = 0, mean = 0, k, r, R, p;
 for (k = 1; k <= M; k++) { r = k / M * rmax; R = Rgen(n, l, r, z); p = r * r * R * R; tot += p; mean += p * r; c.push(tot); }
 return { c: c, tot: tot, mean: mean / tot, rmax: rmax, M: M };
}
/* elettroni di valenza mostrati: convenzione del corso (valText) per Z <= 36; per i 4d (39-48) stessa forma con 5s/4d */
function valTesto(Z, occ, q) {
 if (q) return 'per gli ioni non si usa: guarda il guscio più esterno';
 if (Z >= 39 && Z <= 48) return 'solo 5s: ' + (occ['5s'] || 0) + ' · con i 4d: ' + ((occ['5s'] || 0) + (occ['4d'] || 0));
 return C.valText(Z, occ);
}
/* ultimo sottoguscio riempito seguendo l'Aufbau (ordine n+l) nell'atomo neutro senza eccezioni */
function ultimoAufbau(Z) { var o = C.groundNeutral(Z), last = null; C.ORDER.forEach(function (p) { var k = p[0] + LETT[p[1]]; if (o[k]) last = k; }); return last; }
function ESEZ(Z) { return !!(C.EXC[Z] || (Z > 36)); }
var SUP = { '0': '\u2070', '1': '\u00B9', '2': '\u00B2', '3': '\u00B3', '4': '\u2074', '5': '\u2075', '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079' };
function supS(s) { return String(s).replace(/\d/g, function (d) { return SUP[d]; }); }
function cfgPretty(s) { return s.replace(/(\d[spdf])(\d+)/g, function (m, a, b) { return a + supS(b); }); }
function nome(Z) { return D.NAME54 ? D.NAME54[Z - 1] : D.SYM54[Z - 1]; }
function lab(Z, q) { return D.SYM54[Z - 1] + (q ? supS(Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '\u207A' : '\u207B') : ''); }

/* ---------- domande "prevedi e verifica" ----------
 * Ogni tipo ha l'unità degli appunti a cui tornare se si sbaglia (tools[].units). */
var QTYPES = [
 { id: 'espspaiati', title: 'Elettroni spaiati', units: ['d2b-3'] },
 { id: 'espvalenza', title: 'Elettroni di valenza', units: ['d2b-4'] },
 { id: 'espultimo', title: 'Ultimo sottoguscio (Aufbau)', units: ['d2b-4'] },
 { id: 'espione', title: 'Spaiati negli ioni', units: ['d2b-5'] },
 { id: 'espblocco', title: 'Periodo e blocco', units: ['d3-1'] },
 { id: 'espnodi', title: 'Nodi degli orbitali', units: ['d2b-1'] }
];
function opzNum(v, rng, lo) { var s = {}, out = [v]; s[v] = 1; var tries = 0; while (out.length < 4 && tries++ < 100) { var x = Math.max(lo || 0, v + Math.floor(rng() * 7) - 3); if (!s[x]) { s[x] = 1; out.push(x); } } return out.sort(function (a, b) { return a - b; }).map(String); }
/* genera una domanda per l'elemento Z (o per un elemento a caso se Z non è adatto al tipo) */
function domanda(tipo, Z, rng) {
 rng = rng || Math.random;
 var ri = function (a, b) { return a + Math.floor(rng() * (b - a + 1)); }, o, v, q, k, z = Z;
 if (tipo === 'espspaiati') {
  o = D.groundNeutral54(z); v = C.unpairedOcc(o);
  return { tipo: tipo, Z: z, q: 0, testo: 'Quanti elettroni spaiati ha ' + nome(z) + ' (' + D.SYM54[z - 1] + ', Z = ' + z + ') nello stato fondamentale?', opz: opzNum(v, rng), ok: String(v), spiega: 'Configurazione ' + cfgPretty(C.cfgStr(o)) + ': regola di Hund, un elettrone per orbitale prima di appaiare.' };
 }
 if (tipo === 'espvalenza') {
  if ((z >= 21 && z <= 30) || z > 36) z = [3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 19, 20, 31, 32, 33, 34, 35][ri(0, 20)];
  o = C.groundNeutral(z); v = C.valence(z, o);
  return { tipo: tipo, Z: z, q: 0, testo: 'Quanti elettroni di valenza ha ' + nome(z) + ' (Z = ' + z + ')?', opz: opzNum(v, rng, 1), ok: String(v), spiega: 'Elettroni nel guscio più esterno (n = ' + C.period(z) + '): ' + cfgPretty(C.abbrev(o)) + '.' };
 }
 if (tipo === 'espultimo') {
  if (ESEZ(z) || z < 3) do { z = ri(3, 36); } while (ESEZ(z));
  v = ultimoAufbau(z);
  var cand = {}; cand[v] = 1; var opz = [v];
  C.ORDER.forEach(function (p) { var kk = p[0] + LETT[p[1]]; if (opz.length < 4 && !cand[kk] && Math.abs(C.ORDER.map(function (x) { return x[0] + LETT[x[1]]; }).indexOf(kk) - C.ORDER.map(function (x) { return x[0] + LETT[x[1]]; }).indexOf(v)) <= 2) { cand[kk] = 1; opz.push(kk); } });
  return { tipo: tipo, Z: z, q: 0, testo: 'Riempiendo secondo l\'Aufbau, in quale sottoguscio va l\'ultimo elettrone di ' + nome(z) + ' (Z = ' + z + ')?', opz: opz.sort(), ok: v, spiega: 'Ordine n + l: 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p. ' + nome(z) + ': ' + cfgPretty(C.cfgStr(C.groundNeutral(z))) + '.' };
 }
 if (tipo === 'espione') {
  var ioni = [[26, 2], [26, 3], [25, 2], [24, 3], [29, 1], [29, 2], [27, 2], [28, 2], [30, 2], [22, 2], [23, 3], [21, 3], [8, -2], [7, -3], [16, -2], [17, -1], [11, 1], [20, 2]];
  k = ioni[ri(0, ioni.length - 1)]; z = k[0]; q = k[1]; o = C.ionOcc(z, q); v = C.unpairedOcc(o);
  return { tipo: tipo, Z: z, q: q, testo: 'Quanti elettroni spaiati ha lo ione ' + lab(z, q) + ' (Z = ' + z + ')?', opz: opzNum(v, rng), ok: String(v), spiega: lab(z, q) + ': ' + cfgPretty(C.abbrev(o)) + (q > 0 && z >= 21 && z <= 30 ? '. Nei cationi dei metalli di transizione si tolgono prima gli elettroni 4s.' : '.') };
 }
 if (tipo === 'espblocco') {
  if (z === 2) z = ri(3, 54); // He: blocco s per configurazione ma gruppo 18, ambiguo: escluso
  var per = D.periodOf(z), bl = D.blockOf(z);
  return { tipo: tipo, Z: z, q: 0, testo: 'In quale periodo e blocco si trova ' + nome(z) + ' (Z = ' + z + ')?', opz: [per + ', ' + bl, per + ', ' + (bl === 's' ? 'p' : 's'), (per === 1 ? 2 : per - 1) + ', ' + bl, (per >= 5 ? 4 : per + 1) + ', ' + (bl === 'd' ? 'p' : 'd')].filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(), ok: per + ', ' + bl, spiega: 'Periodo = guscio più esterno occupato; blocco = sottoguscio in riempimento. ' + cfgPretty(C.abbrev(D.groundNeutral54(z))) + '.' };
 }
 // espnodi
 var orbs = C.ORB, ob = orbs[ri(0, orbs.length - 1)], nr = ob.n - ob.l - 1, sceltaAng = rng() < 0.4;
 v = sceltaAng ? ob.l : nr;
 return { tipo: 'espnodi', Z: z, q: 0, orb: ob.id, testo: 'Quanti nodi ' + (sceltaAng ? 'angolari' : 'radiali') + ' ha l\'orbitale ' + ob.lab.replace('_', '') + '?', opz: opzNum(v, rng), ok: String(v), spiega: 'Nodi radiali = n − l − 1 = ' + nr + '; nodi angolari = l = ' + ob.l + '; totali = n − 1 = ' + (ob.n - 1) + '.' };
}

/* ---------- interfaccia ---------- */
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
 return e;
}
var CSS = '.esp{color:var(--tx)}.esp .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(330px,100%),1fr));gap:14px;margin-top:14px}' +
 '.esp .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px}.esp h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}' +
 '.esp #ept{display:grid;grid-template-columns:repeat(18,minmax(32px,1fr));gap:3px;overflow-x:auto;padding:4px}.esp .c{min-height:44px;line-height:1.15;border-radius:6px;font-size:13px;cursor:pointer;display:flex;flex-direction:column;justify-content:center;align-items:center;color:#111;font-weight:700;min-width:0;border:0;padding:0}' +
 '.esp .c small{font-size:13px;letter-spacing:-.04em;font-weight:400}.esp .c.cur{outline:3px solid #fff;outline-offset:1px}.esp .c:hover{filter:brightness(1.1)}' +
 '.esp canvas{background:#0b1020;border-radius:10px;width:100%;display:block;touch-action:none}.esp .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.esp .big{font-size:28px;font-weight:800}.esp .kv{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:10px 0;font-size:15px}.esp .kv b{color:var(--mu);font-weight:600}' +
 '.esp .sub{display:flex;align-items:center;margin:3px 0}.esp .sub b{width:40px}.esp .box{width:30px;height:30px;border:1.5px solid #7f8ab5;margin-right:3px;text-align:center;line-height:27px;font-size:16px;border-radius:6px;cursor:pointer;background:transparent;color:var(--tx);padding:0}' +
 '.esp .box.sel{border-color:#ff9a3c;background:#2a3358}.esp .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:6px 11px;margin:2px;cursor:pointer;font:inherit;font-size:14px}' +
 '.esp .eb.on{background:#ff9a3c;color:#111;border-color:#ff9a3c}.esp .eb.pr{background:var(--ac);border-color:var(--ac);color:#fff}.esp input[type=range]{width:100%;accent-color:var(--ac)}' +
 '.esp .veil{filter:blur(7px);user-select:none;pointer-events:none}.esp .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}' +
 '.esp .fbk{font-weight:700;margin:8px 0 4px}.esp .fbk.si{color:var(--ok)}.esp .fbk.no{color:var(--rv)}.esp .dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin:0 4px 0 8px}';

function mount(el, opts) {
 opts = opts || {};
 var st = { Z: 8, q: 0, orb: '2pz', selSub: null, prev: true, svelato: false, dom: null, n: 0, punti: { ok: 0, tot: 0 } };
 var raf = null, ang = { ry: 0.6, rx: 0.35, auto: true }, pts = null, cloud = { key: '', subs: [] };
 el.innerHTML = '';
 var root = h('div', { class: 'esp' });
 root.appendChild(h('style', { text: CSS }));

 /* pannello 1: tavola */
 var pt = h('div', { id: 'ept' });
 var p1 = h('div', { class: 'pan' }, [h('h3', { text: '1 · Tavola periodica · scegli un elemento' }), pt,
  h('p', { class: 'nt', html: '<span class="dot" style="background:' + COL[0] + '"></span>blocco s<span class="dot" style="background:' + COL[1] + '"></span>blocco p<span class="dot" style="background:' + COL[2] + '"></span>blocco d (He è 1s² ma sta nel gruppo 18) · Periodo = guscio più esterno occupato; per s e p il gruppo dice gli elettroni di valenza.' })]);
 var cells = {};
 (function () {
  var m = {}, z, r, c;
  for (z = 1; z <= ZMAX; z++) m[D.periodOf(z) + ',' + D.groupOf(z)] = z;
  for (r = 1; r <= 5; r++) for (c = 1; c <= 18; c++) {
   z = m[r + ',' + c];
   if (!z) { pt.appendChild(h('div')); continue; }
   (function (zz) {
    var b = h('button', { class: 'c', title: nome(zz), html: D.SYM54[zz - 1] + '<small>' + zz + '</small>', onclick: function () { scegli(zz, 0); } });
    b.style.background = COL[zz === 2 ? 0 : 'spd'.indexOf(D.blockOf(zz))]; // He: configurazione 1s², colore s anche se sta nel gruppo 18
    cells[zz] = b; pt.appendChild(b);
   })(z);
  }
 })();
 root.appendChild(p1);

 /* pannello prevedi */
 var qbox = h('div', { class: 'qbox' });
 var prevBtn = h('button', { class: 'eb', onclick: function () { st.prev = !st.prev; st.svelato = !st.prev; nuovaDomanda(); upd(); } });
 var p0 = h('div', { class: 'pan', style: 'margin-top:14px' }, [h('h3', { text: '★ Prevedi e verifica' }),
  h('div', { class: 'nt', text: 'Prima rispondi, poi guarda i pannelli: è il modo più veloce per capire se hai capito. Se sbagli, l\'argomento torna "da rivedere" nel ripasso.' }), prevBtn, qbox]);

 /* pannello dati */
 var elT = h('span', { class: 'big' }), nmT = h('span', { style: 'color:var(--mu);margin-left:8px' });
 var zr = h('input', { type: 'range', min: 1, max: ZMAX, value: st.Z, oninput: function () { scegli(+zr.value, st.q); } });
 var qr = h('input', { type: 'range', min: -3, max: 3, value: 0, oninput: function () { scegli(st.Z, +qr.value); } });
 var qv = h('b'), qmsg = h('div', { class: 'nt' });
 var kv = h('div', { class: 'kv' }), boxes = h('div');
 var datiCorpo = h('div', {}, [kv, boxes, h('p', { class: 'nt', text: 'Tocca una casella per vedere l\'orbitale in 3D (n ≤ 3). Regole: Aufbau, Pauli, Hund. Eccezioni per gli atomi neutri: Cr, Cu e (Z > 36) Nb, Mo, Ru, Rh, Pd, Ag (dati NIST). Nei cationi si tolgono prima gli elettroni del guscio n più alto.' })]);
 var p3 = h('div', { class: 'pan' }, [h('h3', { text: '2 · Dati e riempimento' }), h('div', {}, [elT, nmT]), zr,
  h('div', { style: 'margin-top:6px' }, [h('span', { text: 'Carica: ' }), qv]), qr, qmsg,
  h('div', {}, [h('button', { class: 'eb', text: '− Z', onclick: function () { scegli(Math.max(1, st.Z - 1), 0); } }), h('button', { class: 'eb', text: '+ Z', onclick: function () { scegli(Math.min(ZMAX, st.Z + 1), 0); } }),
   h('button', { class: 'eb pr', text: '▶ Riempi da zero', onclick: riempi })]), datiCorpo]);

 /* pannello nuvole */
 var cv = h('canvas', { width: 560, height: 560 }), leg = h('div', { class: 'nt', style: 'text-align:center' });
 var p2 = h('div', { class: 'pan' }, [h('h3', { text: '3 · Nuvole elettroniche per sottoguscio' }), cv, leg,
  h('p', { class: 'nt', text: 'Tocca un anello per evidenziare un sottoguscio. Ogni punto = una posizione possibile di un elettrone (sezione piana). Anello tratteggiato = raggio medio ⟨r⟩. Scala √r per vedere insieme nucleo e gusci esterni. Approssimazione: funzioni idrogenoidi con Z_eff di Slater; i valori sono indicativi.' })]);

 /* pannello orbitale 3D */
 var osel = h('div'), o3 = h('canvas', { width: 520, height: 420 });
 var p4 = h('div', { class: 'pan' }, [h('h3', { text: '4 · Orbitale in 3D · trascina per ruotare, doppio clic = pausa' }), osel, o3,
  h('p', { class: 'nt', html: '<span class="dot" style="background:#4ad2ff"></span>fase + <span class="dot" style="background:#ff6b8b"></span>fase −. Punti campionati con densità |ψ|² (atomo idrogenoide, Z = 1): è una nuvola di probabilità, non un\'orbita.' })]);

 /* pannello radiale + energia */
 var rd = h('canvas', { width: 520, height: 240 }), rinfo = h('p', { class: 'nt' }), en = h('canvas', { width: 520, height: 300 });
 var p5 = h('div', { class: 'pan' }, [h('h3', { text: '5 · Distribuzione radiale e nodi' }), rd, rinfo, h('h3', { text: '6 · Energia dei sottogusci', style: 'margin-top:12px' }), en,
  h('p', { class: 'nt', text: 'Schema qualitativo nell\'ordine di riempimento (regola n + l): le distanze tra i livelli non sono in scala.' })]);

 root.appendChild(p0);
 root.appendChild(h('div', { class: 'grid' }, [p3, p2]));
 root.appendChild(h('div', { class: 'grid' }, [p4, p5]));
 el.appendChild(root);

 /* ---- logica ---- */
 function scegli(Z, q) {
  st.Z = Z; zr.value = Z;
  if (!chargeOk(Z, q)) { qmsg.textContent = Z > ZION ? 'Ioni disponibili fino a Z = 36 (convenzioni del corso).' : 'Carica non plausibile per questo elemento (anioni fino al gas nobile successivo).'; q = 0; } else qmsg.textContent = '';
  st.q = q; qr.value = q;
  if (st.prev && st.dom && (st.dom.Z !== Z || st.dom.q !== q)) { st.svelato = false; nuovaDomanda(Z); }
  upd();
 }
 function riempi() {
  var z = 1; st.prev = false; st.svelato = true; clearInterval(st.timer);
  scegli(1, 0);
  st.timer = setInterval(function () { if (!document.body.contains(root) || z >= 36) { clearInterval(st.timer); return; } z++; scegli(z, 0); }, 650);
 }
 function nuovaDomanda(Z) {
  var tipi = ['espspaiati', 'espvalenza', 'espultimo', 'espblocco', 'espione', 'espnodi'];
  var t = tipi[Math.floor(Math.random() * tipi.length)];
  st.dom = domanda(t, Z || st.Z); st.risp = null;
  if (st.dom.Z !== st.Z || st.dom.q !== st.q) { st.Z = st.dom.Z; st.q = st.dom.q; zr.value = st.Z; qr.value = st.q; }
  if (st.dom.orb) st.orb = st.dom.orb, pts = null;
  st.svelato = !st.prev;
 }
 function rispondi(o) {
  var d = st.dom; if (st.risp !== null) return;
  st.risp = o; var ok = o === d.ok; st.punti.tot++; if (ok) st.punti.ok++;
  st.svelato = true;
  if (typeof opts.onResult === 'function') opts.onResult('atlas-b1-' + d.tipo + '-' + (++st.n), ok);
  upd();
 }
 function drawQ() {
  prevBtn.textContent = st.prev ? 'Modalità prevedi: attiva (i dati restano coperti finché non rispondi)' : 'Modalità prevedi: spenta (dati sempre visibili)';
  qbox.innerHTML = '';
  if (!st.prev) { qbox.appendChild(h('div', { class: 'nt', text: 'Attiva la modalità prevedi per ricevere domande sull\'elemento che scegli.' })); return; }
  var d = st.dom; if (!d) { nuovaDomanda(); d = st.dom; }
  qbox.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: d.testo }));
  d.opz.forEach(function (o) {
   var b = h('button', { class: 'eb', text: o, onclick: function () { rispondi(o); } });
   if (st.risp !== null) { if (o === d.ok) b.style.cssText = 'background:var(--ok);color:#06281a;border-color:var(--ok)'; else if (o === st.risp) b.style.cssText = 'background:var(--rv);color:#2b1400;border-color:var(--rv)'; }
   qbox.appendChild(b);
  });
  if (st.risp !== null) {
   var ok = st.risp === d.ok;
   qbox.appendChild(h('div', { class: 'fbk ' + (ok ? 'si' : 'no'), text: ok ? '✅ Giusto' : '❌ No: la risposta è ' + d.ok }));
   qbox.appendChild(h('div', { class: 'nt', text: d.spiega }));
  }
  qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb pr', text: 'Nuova domanda', onclick: function () { nuovaDomanda(); upd(); } }),
   st.risp === null ? h('button', { class: 'eb', text: 'Mostra i dati senza rispondere', onclick: function () { st.svelato = true; upd(); } }) : null,
   h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
 }
 function upd() {
  var Z = st.Z, q = st.q, occ = occOf(Z, q), ks = keys(occ), ne = Z - q;
  Object.keys(cells).forEach(function (z) { cells[z].classList.toggle('cur', +z === Z); });
  elT.textContent = lab(Z, q) + '  (Z = ' + Z + ', ' + ne + ' e⁻)'; nmT.textContent = nome(Z);
  qv.textContent = (q > 0 ? '+' : '') + q;
  var sh = {}; ks.forEach(function (k) { sh[nOf(k)] = (sh[nOf(k)] || 0) + occ[k]; });
  var righe = [['Configurazione', cfgPretty(C.cfgStr(occ))], ['Abbreviata', cfgPretty(C.abbrev(occ))],
   ['Per guscio', Object.keys(sh).map(function (n) { return 'n=' + n + ': ' + sh[n] + '/' + 2 * n * n; }).join(' · ')],
   ['Periodo · gruppo · blocco', D.periodOf(Z) + ' · ' + D.groupOf(Z) + ' · ' + D.blockOf(Z)],
   ['Elettroni di valenza', valTesto(Z, occ, q)], ['Elettroni spaiati', String(C.unpairedOcc(occ)) + (C.unpairedOcc(occ) ? ' (paramagnetico)' : ' (diamagnetico)')]];
  if (!q && !ESEZ(Z)) righe.push(['Ultimo e⁻ (Aufbau) in', ultimoAufbau(Z)]);
  kv.innerHTML = righe.map(function (r) { return '<b>' + r[0] + '</b><span>' + r[1] + '</span>'; }).join('');
  boxes.innerHTML = '';
  ks.forEach(function (k) {
   var l = lOf(k), m = 2 * l + 1, e = occ[k], row = h('div', { class: 'sub' }, [h('b', { text: k, style: 'color:' + COL[l] })]), i;
   for (i = 0; i < m; i++) (function (i) {
    var up = e > i, dn = e > m + i, id = orbId(nOf(k), l, i);
    row.appendChild(h('button', { class: 'box' + (id && id === st.orb ? ' sel' : ''), text: (up ? '↑' : '') + (dn ? '↓' : ''), title: id ? 'Mostra ' + id : 'Forma 3D solo per n ≤ 3', onclick: function () { if (id) { st.orb = id; pts = null; upd(); } } }));
   })(i);
   boxes.appendChild(row);
  });
  var vel = st.prev && !st.svelato;
  [datiCorpo, cv, leg].forEach(function (x) { x.classList.toggle('veil', vel); });
  drawQ(); drawCloud(); buildSel(); drawRad(); drawEnergy();
 }
 function orbId(n, l, i) { if (n > 3) return null; var ids = C.ORB.filter(function (o) { return o.n === n && o.l === l; }); return ids[i] ? ids[i].id : null; }

 /* nuvole per sottoguscio */
 function buildCloud() {
  var key = st.Z + ',' + st.q; if (cloud.key === key) return;
  var occ = occOf(st.Z, st.q), subs = [];
  keys(occ).forEach(function (k) {
   var n = nOf(k), l = lOf(k), ze = zeffSlater(st.Z, occ, n, l), t = radialTable(n, l, ze), p = [], i, u, lo, hi, mid;
   for (i = 0; i < occ[k] * 110; i++) { u = Math.random() * t.tot; lo = 0; hi = t.M; while (hi - lo > 1) { mid = (lo + hi) >> 1; if (t.c[mid] < u) lo = mid; else hi = mid; } p.push([hi / t.M * t.rmax, Math.random() * 2 * Math.PI]); }
   subs.push({ k: k, n: n, l: l, e: occ[k], ze: ze, mean: meanRHyd(n, l, ze), pts: p });
  });
  cloud = { key: key, subs: subs };
 }
 function rpx(r, rm) { return 250 * Math.sqrt(Math.min(r / rm, 1.12)); }
 function drawCloud() {
  buildCloud();
  var g2 = scritte(cv), S = cloud.subs, cx = 280, cy = 280; g2.clearRect(0, 0, 560, 560);
  if (!S.length) { leg.textContent = ''; return; }
  var rm = Math.max.apply(null, S.map(function (s) { return s.mean; })) * 1.8;
  S.forEach(function (s) {
   var on = !st.selSub || st.selSub === s.k, d = rpx(s.mean, rm);
   g2.strokeStyle = COL[s.l]; g2.globalAlpha = on ? 0.6 : 0.12; g2.setLineDash([4, 5]); g2.beginPath(); g2.arc(cx, cy, d, 0, 7); g2.stroke(); g2.setLineDash([]);
   g2.fillStyle = COL[s.l]; g2.globalAlpha = on ? 0.55 : 0.07;
   s.pts.forEach(function (p) { var r = rpx(p[0], rm); g2.fillRect(cx + r * Math.cos(p[1]), cy + r * Math.sin(p[1]), 2, 2); });
   g2.globalAlpha = 1; g2.fillStyle = on ? COL[s.l] : '#667'; g2.font = '14px sans-serif'; g2.fillText(s.k, cx + d * 0.71 + 4, cy - d * 0.71);
  });
  g2.fillStyle = '#ff9a3c'; g2.beginPath(); g2.arc(cx, cy, 5, 0, 7); g2.fill(); g2.fillStyle = '#e8ecf8'; g2.font = '16px sans-serif'; g2.lineWidth = 4; g2.lineJoin = 'round'; g2.strokeStyle = '#0b1020'; g2.strokeText('+' + st.Z, cx + 8, cy + 4); g2.fillText('+' + st.Z, cx + 8, cy + 4);
  var s = S.filter(function (x) { return x.k === st.selSub; })[0];
  leg.innerHTML = s ? '<b>' + s.k + '</b>: ' + s.e + ' e⁻ · Z_eff (Slater) ≈ ' + s.ze.toFixed(2) + ' · ⟨r⟩ ≈ ' + s.mean.toFixed(2) + ' a₀'
   : S.map(function (x) { return '<span style="color:' + COL[x.l] + '">' + x.k + supS(x.e) + '</span>'; }).join(' · ');
 }
 cv.onclick = function (e) {
  var b = cv.getBoundingClientRect(), x = (e.clientX - b.left) * 560 / b.width - 280, y = (e.clientY - b.top) * 560 / b.height - 280, d = Math.hypot(x, y);
  var S = cloud.subs; if (!S.length) return;
  var rm = Math.max.apply(null, S.map(function (s) { return s.mean; })) * 1.8, best = null, bd = 1e9;
  S.forEach(function (s) { var dd = Math.abs(rpx(s.mean, rm) - d); if (dd < bd) { bd = dd; best = s.k; } });
  st.selSub = st.selSub === best ? null : best; drawCloud();
 };
 function passaSub(v) { var L = [null].concat(cloud.subs.map(function (x) { return x.k; })), i = L.indexOf(st.selSub === undefined ? null : st.selSub); st.selSub = L[(Math.max(0, i) + v + L.length) % L.length]; drawCloud(); }
 if (g.DISEGNI && DISEGNI.tasti) DISEGNI.tasti(cv, { nome: 'Nuvole elettroniche per sottoguscio', tasti: 'frecce: sottoguscio dopo o prima · 0: tutti', frecce: function (dx, dy) { passaSub(dx || dy); }, iniziale: function () { st.selSub = null; drawCloud(); }, dillo: function () { return st.selSub ? 'sottoguscio ' + st.selSub : 'tutti i sottogusci'; } });

 /* orbitale 3D (campionamento del core) */
 function buildSel() {
  osel.innerHTML = '';
  C.ORB.forEach(function (o) { osel.appendChild(h('button', { class: 'eb' + (o.id === st.orb ? ' on' : ''), text: o.lab.replace('_', ''), onclick: function () { st.orb = o.id; pts = null; upd(); } })); });
 }
 function draw3() {
  var o = C.orb(st.orb); if (!pts) pts = C.sample(o, 4500);
  var ext = [0, 7, 18, 34][o.n], g3 = scritte(o3); g3.clearRect(0, 0, 520, 420);
  if (ang.auto) ang.ry += 0.008;
  var sc = 185 / ext, cyy = Math.cos(ang.ry), syy = Math.sin(ang.ry), cxx = Math.cos(ang.rx), sxx = Math.sin(ang.rx);
  function pr(x, y, z) { var X = x * cyy + z * syy, Z2 = -x * syy + z * cyy, Y = y * cxx - Z2 * sxx; Z2 = y * sxx + Z2 * cxx; return [260 + X * sc, 210 - Y * sc, Z2]; }
  // assi: x, y orizzontali, z verticale (come negli appunti)
  [['x', '#f66', [1, 0, 0]], ['y', '#6f6', [0, 0, 1]], ['z', '#69f', [0, 1, 0]]].forEach(function (a) {
   var p0 = pr(0, 0, 0), p1 = pr(a[2][0] * ext * 0.9, a[2][1] * ext * 0.9, a[2][2] * ext * 0.9);
   g3.strokeStyle = a[1]; g3.lineWidth = 1; g3.beginPath(); g3.moveTo(p0[0], p0[1]); g3.lineTo(p1[0], p1[1]); g3.stroke(); g3.fillStyle = a[1]; g3.font = '14px sans-serif'; g3.fillText(a[0], p1[0] + 3, p1[1]);
  });
  var arr = [], i;
  for (i = 0; i < pts.length / 4; i++) arr.push([pr(pts[4 * i], pts[4 * i + 2], pts[4 * i + 1]), pts[4 * i + 3]]);
  arr.sort(function (a, b) { return a[0][2] - b[0][2]; });
  arr.forEach(function (a) { g3.fillStyle = a[1] > 0 ? 'rgba(74,210,255,0.55)' : 'rgba(255,107,139,0.55)'; g3.fillRect(a[0][0] - 1.2, a[0][1] - 1.2, 2.4, 2.4); });
  g3.fillStyle = '#ff9a3c'; var c0 = pr(0, 0, 0); g3.beginPath(); g3.arc(c0[0], c0[1], 3, 0, 7); g3.fill();
 }
 var drag = false, lx = 0, ly = 0;
 o3.onpointerdown = function (e) { drag = true; ang.auto = false; lx = e.clientX; ly = e.clientY; o3.setPointerCapture(e.pointerId); };
 o3.onpointermove = function (e) { if (!drag) return; ang.ry += (e.clientX - lx) * 0.01; ang.rx += (e.clientY - ly) * 0.01; lx = e.clientX; ly = e.clientY; };
 o3.onpointerup = o3.onpointercancel = function () { drag = false; };
 o3.ondblclick = function () { ang.auto = !ang.auto; };
 if (g.DISEGNI && DISEGNI.tasti) {
  DISEGNI.tasti(o3, { nome: 'Orbitale in 3D', tasti: 'frecce: gira · spazio: ferma o fa ripartire · 0: vista iniziale', frecce: function (dx, dy, gr) { var q = gr ? 0.5 : 0.15; ang.auto = false; ang.ry += dx * q; ang.rx -= dy * q; }, iniziale: function () { ang.auto = false; ang.ry = 0.6; ang.rx = 0.35; }, altri: { ' ': function () { ang.auto = !ang.auto; } }, dillo: function () { return ang.auto ? 'gira da solo' : 'fermo'; } });
 }

 /* radiale dell'orbitale scelto (core: P, radialNodes) */
 function drawRad() {
  var o = C.orb(st.orb), g4 = scritte(rd), ext = [0, 8, 20, 34][o.n], M = 300, P = [], pm = 0, k, v, nodes = C.radialNodes(o.n, o.l);
  g4.clearRect(0, 0, 520, 240);
  for (k = 0; k <= M; k++) { v = C.P(o.n, o.l, k / M * ext); P.push(v); pm = Math.max(pm, v); }
  g4.strokeStyle = '#556'; g4.beginPath(); g4.moveTo(30, 210); g4.lineTo(505, 210); g4.stroke();
  g4.strokeStyle = COL[o.l]; g4.lineWidth = 2; g4.beginPath();
  P.forEach(function (p, i) { var X = 30 + i / M * 470, Y = 210 - p / pm * 180; if (i) g4.lineTo(X, Y); else g4.moveTo(X, Y); }); g4.stroke(); g4.lineWidth = 1;
  g4.strokeStyle = '#ff9a3c'; g4.setLineDash([4, 4]);
  nodes.forEach(function (r) { var X = 30 + r / ext * 470; g4.beginPath(); g4.moveTo(X, 25); g4.lineTo(X, 210); g4.stroke(); }); g4.setLineDash([]);
  g4.fillStyle = '#889'; g4.font = '14px sans-serif'; g4.fillText('P(r) = r²R(r)²', 34, 18); g4.fillText('r (a₀) → ' + ext, 430, 230); g4.fillText('orbitale ' + o.lab.replace('_', ''), 220, 18);
  var vel = st.prev && !st.svelato && st.dom && st.dom.tipo === 'espnodi';
  rinfo.innerHTML = vel ? 'Rispondi alla domanda per vedere il conteggio dei nodi.' : '<b>' + o.lab.replace('_', '') + '</b>: nodi radiali = n − l − 1 = ' + (o.n - o.l - 1) + (nodes.length ? ' (a r ≈ ' + nodes.map(function (x) { return x.toFixed(2); }).join(', ') + ' a₀)' : '') + ' · angolari = l = ' + o.l + ' · totali = n − 1 = ' + (o.n - 1) + '. ⟨r⟩ = ' + C.meanR(o.n, o.l).toFixed(1) + ' a₀ (Z = 1).';
  rd.classList.toggle('veil', vel);
 }
 /* energia: ordine di riempimento con frecce dalla configurazione attuale */
 function drawEnergy() {
  var g5 = scritte(en), occ = occOf(st.Z, st.q), vel = st.prev && !st.svelato; g5.clearRect(0, 0, 520, 300);
  C.ORDER.forEach(function (p, i) {
   var n = p[0], l = p[1], k = n + LETT[l], y = 285 - i * 25, m = 2 * l + 1, e = occ[k] || 0, j, bx;
   g5.fillStyle = '#889'; g5.font = '14px sans-serif'; g5.fillText(k, 6, y + 4);
   for (j = 0; j < m; j++) {
    bx = 48 + j * 38; g5.strokeStyle = COL[l]; g5.lineWidth = 2; g5.beginPath(); g5.moveTo(bx, y); g5.lineTo(bx + 30, y); g5.stroke();
    if (vel) continue;
    g5.fillStyle = COL[l]; g5.font = '15px sans-serif'; if (e > j) g5.fillText('↑', bx + 5, y - 3); if (e > m + j) g5.fillText('↓', bx + 16, y - 3);
   }
  });
  g5.fillStyle = '#889'; g5.font = '14px sans-serif'; g5.fillText('energia ↑ (ordine n + l)', 330, 18);
 }
 (function loop() { if (!document.body.contains(root)) { raf = null; return; } draw3(); raf = requestAnimationFrame(loop); })();
 nuovaDomanda(st.Z); upd();
}

var Esp = {
 version: '1.0',
 tools: [{ id: 'esploratore', title: 'Esploratore dell\'atomo', units: ['d2b-4', 'd2b-3', 'd2b-5', 'd2a-3', 'd2b-1'] }].concat(QTYPES.map(function (t) { return { id: t.id, title: t.title, units: t.units, nascosto: true }; })),
 mount: mount,
 _core: { zeffSlater: zeffSlater, radialTable: radialTable, meanRHyd: meanRHyd, Rgen: Rgen, domanda: domanda, QTYPES: QTYPES, valTesto: valTesto, ultimoAufbau: ultimoAufbau, chargeOk: chargeOk, occOf: occOf, cfgPretty: cfgPretty }
};
g.EsploratoreB1 = Esp;
})(typeof window !== 'undefined' ? window : globalThis);
