/* Laboratorio "Bilanciare con le molecole" · Chimica, Blocco 3 (B3LAB.bilancia).
 * Tre esperimenti (slide 9 della docente, p. 2–10; appunti p. 101–102):
 *  bil   due piatti con le molecole disegnate: si cambiano i coefficienti e si contano atomi, carica e massa. Il "prossimo passo" segue
 *        l'ordine della docente (metalli, non metalli, H, O) e dove i conteggi non bastano usa gli elettroni;
 *  moli  la stessa reazione in moli, grammi e volumi di gas, in un cilindro con il pistone appoggiato su una bilancia;
 *  form  reazione di formazione: 1 mole di composto dagli elementi nella loro forma stabile, anche con coefficienti frazionari.
 * Parte pura in _core, provata in tests/lab_bilancia_b3_test.js: ogni metodo deve arrivare ai coefficienti trovati per un'altra strada. */
(function (g) {
'use strict';
var L = g.Lab || {}, K = g.ChimicaB3; if (!K && typeof require !== 'undefined') { require('./core.js'); K = g.ChimicaB3; }
var MENO = '−', B = K.bella;
function scegli(l, r) { return l[Math.floor(r() * l.length)]; }
function mischia(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
function sg(v) { return v > 0 ? '+' + v : v < 0 ? MENO + (-v) : '0'; }
/* frazioni */
function som(a, b) { return K.fr(a.n * b.d + b.n * a.d, a.d * b.d); } function per(a, k) { return K.fr(a.n * k, a.d); } function div(a, k) { return K.fr(a.n, a.d * k); }
function fra(a) { return (a.n < 0 ? MENO : '') + Math.abs(a.n) + (a.d > 1 ? '/' + a.d : ''); }
function val(a) { return a.n / a.d; }
function dec(x, n) { var s = x.toFixed(n); if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s.replace('.', ','); }

/* ================================================================ equazioni ================================================================ */
var MET = 'Li Na K Rb Cs Be Mg Ca Sr Ba Al Ti V Cr Mn Fe Co Ni Cu Zn Ag Sn Hg Pb'.split(' ');
/* 'Al + HCl > AlCl3 + H2' → {r, p, sp: tutte le specie in fila} */
function equazione(t, id, da) { var m = t.split(' > '), r = m[0].split(' + '), p = m[1].split(' + '); return { id: id, da: da || '', r: r, p: p, sp: r.concat(p) }; }
var GRUPPI = [
 ['Per cominciare', [['h2o', 'H2 + O2 > H2O', 'slide 9, p. 4'], ['nh3', 'N2 + H2 > NH3', 'slide 9, p. 5'], ['al2o3', 'Al + O2 > Al2O3', 'appunti, esempio 1'], ['Q3.15', 'Al + HCl > AlCl3 + H2', 'quesito 3.15'], ['aloh', 'Al2O3 + H2O > Al(OH)3', 'slide 9, p. 7'], ['P3.3', 'Al + Cl2 > AlCl3', 'problema 3.3']]],
 ['Slide 9, pagina 10', [['10a', 'PCl3 + H2O > H3PO3 + HCl', 'a)'], ['10b', 'Na2SO4 + BaCl2 > BaSO4 + NaCl', 'b)'], ['10c', 'Cr2(SO4)3 > Cr2O3 + SO3', 'c)'], ['10d', 'Al2(SO4)3 + Ca(OH)2 > Al(OH)3 + CaSO4', 'd)'], ['10e', 'NaHCO3 > Na2CO3 + CO2 + H2O', 'e)'], ['10f', 'K2CrO4 + H2SO4 > K2Cr2O7 + H2O + K2SO4', 'f)']]],
 ['Esercitazione 2', [['e2a', 'Al + H2O + NaOH > NaAlO2 + H2'], ['e2b', 'H3PO4 + CuO > Cu3(PO4)2 + H2O'], ['e2c', 'Ca^2+ + HPO4^2- + NH3 > Ca3(PO4)2 + NH4^+']]],
 ['Con gli ioni: conta anche la carica', [['Q3.17', 'Cu + Ag^+ > Cu^2+ + Ag', 'quesito 3.17'], ['alh', 'Al + H^+ > Al^3+ + H2'], ['cufe', 'Cu + Fe^3+ > Cu^2+ + Fe^2+'], ['co3', 'CO3^2- + H^+ > CO2 + H2O'], ['feoh', 'Fe^3+ + OH^- > Fe(OH)3'], ['cro4', 'CrO4^2- + H^+ > Cr2O7^2- + H2O']]],
 ['Combustioni', [['ch4', 'CH4 + O2 > CO2 + H2O', 'slide 9, p. 49'], ['Q3.20', 'C3H8 + O2 > CO2 + H2O', 'quesito 3.20'], ['c6h6', 'C6H6 + O2 > CO2 + H2O', 'slide 9, p. 50'], ['c2h6o', 'C2H6O + O2 > CO2 + H2O', 'etanolo'], ['P3.11', 'C8H18 + O2 > CO2 + H2O', 'problema 3.11'], ['c5h12o', 'C5H12O + O2 > CO2 + H2O', 'slide 9, p. 68']]],
 ['Redox: servono anche gli elettroni', [['41a', 'HNO3 + S > NO + SO2 + H2O', 'slide 9, p. 41 a)'], ['41b', 'KMnO4 + KI + H2SO4 > MnSO4 + I2 + K2SO4 + H2O', 'p. 41 b)'], ['41c', 'KMnO4 + K2S + HCl > MnCl2 + SO2 + KCl + H2O', 'p. 41 c)'], ['41d', 'Cu(NO3)2 + KI + KOH > Cu + KIO3 + KNO3 + H2O', 'p. 41 d)'], ['41e', 'Al + KMnO4 + HCl > AlCl3 + MnCl2 + KCl + H2O', 'p. 41 e)'], ['41f', 'K2Cr2O7 + FeSO4 + H2SO4 > Fe2(SO4)3 + K2SO4 + Cr2(SO4)3 + H2O', 'p. 41 f)'], ['41g', 'MnO2 + HCl > MnCl2 + Cl2 + H2O', 'p. 41 g)'], ['i2', 'I2 + HNO3 > HIO3 + NO2 + H2O', 'slide 9, p. 35'], ['ag', 'Ag + HNO3 > AgNO3 + NO + H2O', 'slide 9, p. 24'], ['feno3', 'Fe(NO3)2 + HNO3 > Fe(NO3)3 + NO + H2O', 'esercitazione 3'], ['cui', 'CuSO4 + KI > CuI + I2 + K2SO4', 'esercitazione 3']]],
 ['Dai problemi e dai compiti', [['P3.1', 'NH3 + NaClO > N2H4 + NaCl + H2O', 'problema 3.1'], ['P3.2', 'KIO4 + KI + HCl > KCl + I2 + H2O', 'problema 3.2'], ['P3.4', 'Cu + AgNO3 > Cu(NO3)2 + Ag', 'problema 3.4'], ['P3.7', 'H2SO4 + KI > K2SO4 + K2S + I2 + H2O', 'problema 3.7'], ['mg', 'Mg + Fe2O3 > MgO + Fe', 'compiti 2024'], ['sn', 'Sn + HNO3 + H2O > H2SnO3 + NO', 'compito 30/01/2026']]]
].map(function (x) { return { g: x[0], l: x[1].map(function (y) { return equazione(y[1], y[0], y[2]); }) }; });
var EQ = GRUPPI.reduce(function (s, x) { return s.concat(x.l); }, []);
function trova(id) { return EQ.filter(function (q) { return q.id === id; })[0]; }
/* ordine della docente (slide 9, p. 9): prima i metalli, poi i non metalli, poi H e O; la carica per ultima */
function posto(e) { return e === 'carica' ? 4 : e === 'O' ? 3 : e === 'H' ? 2 : MET.indexOf(e) >= 0 ? 0 : 1; }
/* righe della tabella: per ogni elemento quanti atomi porta ogni specie */
function righe(q) {
 if (q.M) return q.M; var P = q.sp.map(K.parse), el = [], M;
 P.forEach(function (s) { Object.keys(s.atomi).forEach(function (e) { if (el.indexOf(e) < 0) el.push(e); }); }); if (P.some(function (s) { return s.q; })) el.push('carica');
 M = el.map(function (e, i) { return { el: e, i: i, a: P.map(function (s) { return e === 'carica' ? s.q : s.atomi[e] || 0; }) }; }); M.sort(function (a, b) { return posto(a.el) - posto(b.el) || a.i - b.i; });
 return q.M = M;
}
function soluzione(q) { if (!q.sol) q.sol = K.bilancia(q.r, q.p); return q.sol; }
/* quello che si vede sui piatti con i coefficienti c (frazioni o null = ancora da trovare) */
function stato(q, c) {
 var nr = q.r.length, R = righe(q).map(function (m) { var s = 0, d = 0; m.a.forEach(function (a, i) { if (!c[i]) return; if (i < nr) s += a * val(c[i]); else d += a * val(c[i]); }); return { el: m.el, sx: s, dx: d, ok: Math.abs(s - d) < 1e-9 }; }), ms = 0, md = 0, G = 0, D = 1;
 q.sp.forEach(function (f, i) { if (!c[i]) return; var m = K.massaMolare(f) * val(c[i]); if (i < nr) ms += m; else md += m; G = G ? K.gcd(G, c[i].n) : c[i].n; D = K.lcm(D, c[i].d); });
 var tutti = c.every(Boolean), bil = tutti && R.every(function (x) { return x.ok; });
 return { righe: R, ms: ms, md: md, tutti: tutti, bil: bil, volte: D > 1 ? 1 : G, frazioni: D, minima: bil && D === 1 && G === 1 };
}
/* atomi che cambiano n.o.: per ogni specie "che dice quanti" (tutti i suoi atomi sono cambiati) da, a, elettroni per formula (d < 0 acquistati) */
function cambi(q) {
 var V = q.sp.map(function (f) { return K.noSpecie(f); }), nr = q.r.length, out = [], el = righe(q).map(function (m) { return m.el; }).filter(function (e) { return e !== 'carica'; });
 if (V.some(function (v) { return !v.ok; })) return null;
 el.forEach(function (e) {
  var S = {}, D = {}, F = {}; q.sp.forEach(function (f, i) { var v = V[i].val[e]; if (!v) return; var k = K.fstr(v), T = i < nr ? S : D; F[k] = v; (T[k] = T[k] || []).push(i); });
  var com = Object.keys(S).filter(function (k) { return D[k]; }), sx = Object.keys(S).filter(function (k) { return !D[k]; }), dx = Object.keys(D).filter(function (k) { return !S[k]; });
  function agg(I, da, a) { I.forEach(function (i) { var n = K.parse(q.sp[i]).atomi[e], d = K.fr((F[a].n * F[da].d - F[da].n * F[a].d) * n, F[a].d * F[da].d); out.push({ el: e, i: i, da: F[da], a: F[a], n: n, d: val(d) }); }); }
  if (!sx.length && !dx.length) return;
  if (sx.length && dx.length === 1 && !com.length) sx.forEach(function (k) { agg(S[k], k, dx[0]); });
  else if (sx.length === 1 && dx.length > 1 && !com.length) dx.forEach(function (k) { agg(D[k], sx[0], k); });
  else if (!sx.length && com.length === 1) dx.forEach(function (k) { agg(D[k], com[0], k); });
  else if (!dx.length && com.length === 1) sx.forEach(function (k) { agg(S[k], k, com[0]); });
  else if (sx.length === 1) agg(S[sx[0]], sx[0], dx[0]);
 });
 return out;
}
function redox(q) { var c = cambi(q); return !!c && c.length > 0; }

/* un elemento alla volta: si calcola la specie che manca finché in una riga ne manca una sola */
function propaga(q, c, passi, usate) {
 var M = righe(q), nr = q.r.length, giro = true;
 while (giro) {
  giro = false;
  for (var j = 0; j < M.length && !giro; j++) {
   var m = M[j], ig = [], noti = []; m.a.forEach(function (a, i) { if (!a) return; if (c[i]) noti.push(i); else ig.push(i); });
   if (ig.length !== 1 || !noti.length) continue;
   var u = ig[0], s = { n: 0, d: 1 }, t = { n: 0, d: 1 }; noti.forEach(function (i) { var v = per(c[i], m.a[i]); if ((i < nr) === (u < nr)) t = som(t, v); else s = som(s, v); });
   var serve = som(s, per(t, -1)), x = div(serve, m.a[u]); if (val(x) <= 0) return false;
   var prima = c.slice(); c[u] = x; usate[m.el] = 1; giro = true; passi.push({ tipo: 'el', el: m.el, u: u, noti: noti, prima: prima, altra: s, stessa: t, serve: serve, n: m.a[u], x: x, c: c.slice() });
  }
 }
 return c.every(Boolean);
}
/* i passi per arrivare ai coefficienti: {ok, passi: [{tipo, c, ...}], elettroni}. Parte dalla specie con cui escono meno frazioni e, a parità, dalla più complicata */
function metodo(q) {
 if (q.met) return q.met; var n = q.sp.length, best = null, vuoto = q.sp.map(function () { return null; });
 function peso(i) { var a = K.parse(q.sp[i]).atomi, k = Object.keys(a); return k.length * 100 + k.reduce(function (s, e) { return s + a[e]; }, 0); }
 function chiudi(c, P, us, el) {
  var D = 1, G = 0; c.forEach(function (x) { D = K.lcm(D, x.d); }); if (D > 1) { c = c.map(function (x) { return per(x, D); }); P.push({ tipo: 'per', k: D, c: c }); }
  c.forEach(function (x) { G = G ? K.gcd(G, x.n) : x.n; }); if (G > 1) { c = c.map(function (x) { return div(x, G); }); P.push({ tipo: 'diviso', k: G, c: c }); }
  var s = stato(q, c); P.push({ tipo: 'fine', c: c, resto: s.righe.filter(function (r) { return !us[r.el]; }) }); return { ok: s.minima, passi: P, elettroni: !!el, mult: D };
 }
 var W = q.sp.map(function (f, i) { return peso(i); }), pMax = Math.max.apply(null, W), sola = pMax >= 200 && W.filter(function (w) { return w === pMax; }).length === 1;
 for (var i = 0; i < n; i++) {
  var c = vuoto.slice(), us = {}, P; c[i] = K.fr(1); P = [{ tipo: 'primo', u: i, c: c.slice(), grande: sola && W[i] === pMax }]; if (!propaga(q, c, P, us)) continue;
  var R = chiudi(c, P, us); if (!R.ok) continue; R.peso = W[i]; if (!best || R.mult < best.mult || (R.mult === best.mult && R.peso > best.peso)) best = R;
 }
 if (!best) { var E = cambi(q) || [], rd = E.filter(function (e) { return e.d < 0; }), ox = E.filter(function (e) { return e.d > 0; });
  if (rd.length === 1 && ox.length === 1) { var m = K.lcm(-rd[0].d, ox[0].d), c2 = vuoto.slice(), us2 = {}, P2; c2[rd[0].i] = K.fr(m / -rd[0].d); c2[ox[0].i] = K.fr(m / ox[0].d); P2 = [{ tipo: 'e', rid: rd[0], oss: ox[0], m: m, c: c2.slice() }]; if (propaga(q, c2, P2, us2)) best = chiudi(c2, P2, us2, true); } }
 return q.met = best || { ok: false, passi: [] };
}
/* '2·3 + 1' = atomi (o carica) portati dalle specie I con i coefficienti c */
function conta(q, c, I, el) { var M = righe(q).filter(function (m) { return m.el === el; })[0], car = el === 'carica'; return I.map(function (i) { var k = fra(c[i]), a = car ? (I.length > 1 || k !== '1' ? '(' + sg(M.a[i]) + ')' : sg(M.a[i])) : String(M.a[i]); return k === '1' ? a : !car && a === '1' ? k : k + '·' + a; }).join(' + '); }
function testoPasso(q, s) {
 var nr = q.r.length, F = q.sp.map(B), lato = function (i) { return i < nr ? 'a sinistra' : 'a destra'; };
 if (s.tipo === 'primo') return 'Parto da <b>' + F[s.u] + '</b> con coefficiente 1: ' + (s.grande ? 'è la formula più complicata.' : metodo(q).mult === 1 ? 'così non escono frazioni.' : 'da qui si trova sempre un elemento con una sola incognita.');
 if (s.tipo === 'e') return 'Con gli atomi soltanto ci si blocca, quindi uso gli <b>elettroni</b>. ' + [[s.rid, 'acquistat'], [s.oss, 'cedut']].map(function (z) { var n = Math.abs(z[0].d); return z[0].el + ' passa da ' + K.fstr(z[0].da) + ' a ' + K.fstr(z[0].a) + ': ' + n + ' e⁻ ' + z[1] + (n === 1 ? 'o' : 'i') + ' per ogni ' + F[z[0].i]; }).join('. ') + '. Il m.c.m. è ' + s.m + ': <b>' + fra(s.c[s.rid.i]) + '</b> ' + F[s.rid.i] + ' e <b>' + fra(s.c[s.oss.i]) + '</b> ' + F[s.oss.i] + '.';
 if (s.tipo === 'per') return 'Via le frazioni: moltiplico tutto per ' + s.k + '.';
 if (s.tipo === 'diviso') return 'I coefficienti si dividono tutti per ' + s.k + ': li riduco.';
 if (s.tipo === 'fine') return (s.resto.length ? 'Controllo con quello che non ho usato: ' + s.resto.map(function (r) { return r.el + ' ' + (r.el === 'carica' ? sg(r.sx) + ' e ' + sg(r.dx) : r.sx + ' e ' + r.dx); }).join(', ') + '. ' : '') + 'Bilanciata: <b>' + scrivi(q, s.c) + '</b>.';
 var op = s.noti.filter(function (i) { return (i < nr) !== (s.u < nr); }), st = s.noti.filter(function (i) { return (i < nr) === (s.u < nr); }), car = s.el === 'carica', w = function (I, tot) { var e = conta(q, s.prima, I, s.el), z = car ? sg(val(tot)) : fra(tot); return e === z ? z : e + ' = ' + z; }, a = [], uno = car ? 0 : s.n === 1;
 if (op.length) a.push(lato(op[0]) + ' ' + w(op, s.altra)); if (st.length) a.push(lato(st[0]) + ' già ' + w(st, s.stessa));
 return '<b>' + (car ? 'Carica' : s.el) + '</b>: ' + a.join(', ') + (op.length && st.length ? ', manca' + (val(s.serve) === 1 ? ' ' : 'no ') + (car ? sg(val(s.serve)) : fra(s.serve)) : '') + (uno ? ', quindi ' : '. ' + F[s.u] + (car ? ' porta ' + sg(s.n) : ' ne ha ' + s.n) + ': ') + '<b>' + fra(s.x) + '</b> ' + F[s.u] + '.';
}
/* equazione scritta con i coefficienti dati; null → "?" */
function scrivi(q, c, punto) { var nr = q.r.length, w = q.sp.map(function (f, i) { var k = c[i]; return (!k ? (punto || '?') + ' ' : k.n === 1 && k.d === 1 ? '' : fra(k) + ' ') + B(f); }); return w.slice(0, nr).join(' + ') + ' → ' + w.slice(nr).join(' + '); }
function interi(l) { return l.map(function (x) { return K.fr(x); }); }
/* equazione scritta a mano: "Fe + O2 -> Fe2O3", con gli ioni come Cu^2+; restituisce l'equazione oppure {errore} */
var GIU = '₀₁₂₃₄₅₆₇₈₉', SU = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻', PIANO = '0123456789+-';
function leggi(t) {
 t = String(t).replace(/[₀-₉]/g, function (c) { return GIU.indexOf(c); }).replace(/[⁰¹²³⁴-⁹⁺⁻]+/g, function (s) { return '^' + s.split('').map(function (c) { return PIANO.charAt(SU.indexOf(c)); }).join(''); }).replace(/[−–]/g, '-').replace(/⟶|⇌|<->|=>|->|=/g, '→').replace(/\((s|l|g|aq)\)/gi, '');
 var m = t.split('→'); if (m.length !== 2 || !m[0].trim() || !m[1].trim()) return { errore: 'Scrivi reagenti = prodotti, per esempio Fe + O2 = Fe2O3.' };
 var X = m.map(function (s) { return s.replace(/\^\{?(\d*)([+-])\}?/g, function (z, a, b) { return '~' + a + (b === '+' ? 'p' : 'm'); }).split('+').map(function (f) { return f.trim().replace(/^\d+(\/\d+)?\s*/, '').replace(/~(\d*)([pm])/, function (z, a, b) { return '^' + (a === '1' ? '' : a) + (b === 'p' ? '+' : '-'); }); }); });
 if (X[0].concat(X[1]).some(function (f) { return !f; })) return { errore: 'C’è un + di troppo: tra un + e l’altro ci vuole una formula.' };
 if (X[0].length > 4 || X[1].length > 4) return { errore: 'Al massimo 4 sostanze per parte.' };
 var q = { id: 'tua', da: 'scritta da te', r: X[0], p: X[1], sp: X[0].concat(X[1]) }, M, solo;
 try { M = righe(q); } catch (e) { return { errore: 'Formula non valida: ' + e.message + '. Maiuscole e minuscole contano, gli ioni si scrivono Cu^2+.' }; }
 solo = M.filter(function (r) { return r.el !== 'carica' && (!r.a.slice(0, q.r.length).some(Boolean) || !r.a.slice(q.r.length).some(Boolean)); }).map(function (r) { return r.el; }); if (solo.length) return { errore: solo.join(', ') + (solo.length > 1 ? ' stanno' : ' sta') + ' da una parte sola: gli atomi non spariscono, manca una sostanza.' };
 var b = soluzione(q); if (!b.ok) return { errore: 'Non si può bilanciare in un modo solo: ' + b.motivo + '.' };
 if (Math.max.apply(null, b.c) > 40) return { errore: 'I coefficienti arrivano a ' + Math.max.apply(null, b.c) + ': troppe molecole da disegnare.' };
 return q;
}

/* ================================================================ moli, grammi, volumi ================================================================ */
var REA = [
 ['Q3.8', 'C.s + O2.g > CO2.g', 'quesito 3.8'], ['v-nh3', 'N2.g + H2.g > NH3.g', 'slide 9, p. 5'], ['v-h2o', 'H2.g + O2.g > H2O.g', 'acqua che resta vapore'], ['v-h2ol', 'H2.g + O2.g > H2O.l', 'acqua che condensa'], ['v-co', 'C.s + O2.g > CO.g'], ['v-ch4', 'CH4.g + O2.g > CO2.g + H2O.l', 'acqua che condensa'], ['v-ch4v', 'CH4.g + O2.g > CO2.g + H2O.g', 'acqua che resta vapore'],
 ['v-c3h8', 'C3H8.g + O2.g > CO2.g + H2O.l', 'acqua che condensa'], ['v-hcl', 'H2.g + Cl2.g > HCl.g'], ['v-no2', 'N2O4.g > NO2.g'], ['v-so3', 'SO2.g + O2.g > SO3.g'], ['v-fe', 'Fe2O3.s + CO.g > Fe.s + CO2.g'], ['v-mg', 'Mg.s + O2.g > MgO.s'], ['v-caco3', 'CaCO3.s > CaO.s + CO2.g'], ['v-kclo3', 'KClO3.s > KCl.s + O2.g']
].map(function (x) {
 var fasi = [], q = equazione(x[1].replace(/\.([slg])/g, function (m, f) { fasi.push(f); return ''; }), x[0], x[2]), b = K.bilancia(q.r, q.p), nr = q.r.length, ni = 0, nf = 0; q.fasi = fasi; q.c = b.c;
 fasi.forEach(function (f, i) { if (f === 'g') { if (i < nr) ni += b.c[i]; else nf += b.c[i]; } }); q.ni = ni; q.nf = nf; q.rap = ni && nf ? K.fr(nf, ni) : null; return q;
});
function rea(id) { return REA.filter(function (q) { return q.id === id; })[0]; }
var FASE = { s: '(s)', l: '(l)', g: '(g)' };
function conFasi(q, nudi) { var nr = q.r.length, w = q.sp.map(function (f, i) { return (nudi || q.c[i] === 1 ? '' : q.c[i] + ' ') + B(f) + FASE[q.fasi[i]]; }); return w.slice(0, nr).join(' + ') + ' → ' + w.slice(nr).join(' + '); }
/* dopo k eventi su N: moli di ogni specie, moli di gas, massa totale */
function dopo(q, N, k) { var nr = q.r.length, n = q.c.map(function (c, i) { return i < nr ? c * (N - k) : c * k; }), gas = 0, m = 0, tot = 0; n.forEach(function (x, i) { tot += x; m += x * K.massaMolare(q.sp[i]); if (q.fasi[i] === 'g') gas += x; }); return { n: n, gas: gas, tot: tot, m: m }; }
/* rapporti scritti come nel compito: 0,5 · 2/3 · 1 · 1,5 */
function rapporto(f) { var d = f.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 ? dec(val(f), 3) : fra(f); }
function metodoGas(q) {
 var nr = q.r.length, G = function (a, b) { var w = [], s = 0; for (var i = a; i < b; i++) if (q.fasi[i] === 'g') { w.push(q.c[i] + ' ' + B(q.sp[i])); s += q.c[i]; } return w.length ? w.join(' + ') + (w.length > 1 ? ' = ' + s : '') : 'niente'; }, fuori = q.sp.filter(function (f, i) { return q.fasi[i] !== 'g'; }).map(B);
 var R = ['Prima si bilancia: ' + conFasi(q) + '.', 'Si contano solo i <b>gas</b>' + (fuori.length ? ' (' + fuori.join(', ') + ' non ' + (fuori.length > 1 ? 'occupano' : 'occupa') + ' quasi volume)' : '') + ': prima ' + G(0, nr) + ', dopo ' + G(nr, q.sp.length) + '.'];
 R.push(q.rap ? 'A T e P costanti il volume è proporzionale alle moli di gas: V finale / V iniziale = ' + q.nf + '/' + q.ni + (rapporto(q.rap) === q.nf + '/' + q.ni ? '' : ' = <b>' + rapporto(q.rap) + '</b>') + '.' : q.ni ? 'Alla fine non c’è più gas: il volume va a zero.' : 'All’inizio non c’è gas: il rapporto non si può fare, il volume cresce da zero.');
 var ms = [], md = [], s = 0; q.sp.forEach(function (f, i) { var m = q.c[i] * K.massaMolare(f); if (i < nr) { ms.push(dec(m, 1)); s += m; } else md.push(dec(m, 1)); }); R.push('In grammi, per una mole di reazione: ' + ms.join(' + ') + ' prima e ' + md.join(' + ') + ' dopo. In tutto ' + dec(s, 1) + ' g, sempre: <b>la massa non cambia</b>, le moli possono cambiare.'); return R;
}

/* ================================================================ reazione di formazione ================================================================ */
/* forma stabile a 25 °C e 1 bar, e quelle sbagliate che si vedono nei compiti */
var FORME = { H: [['H2', 'g'], ['H', 'g'], ['H^+', 'aq']], O: [['O2', 'g'], ['O', 'g'], ['O3', 'g'], ['O^2-', 'aq']], N: [['N2', 'g'], ['N', 'g'], ['NH3', 'g']], Cl: [['Cl2', 'g'], ['Cl', 'g'], ['Cl^-', 'aq']], C: [['C', 's'], ['CO2', 'g'], ['CO', 'g']], S: [['S', 's'], ['SO2', 'g']], Na: [['Na', 's'], ['Na^+', 'aq']], K: [['K', 's'], ['K^+', 'aq']], Ca: [['Ca', 's'], ['Ca^2+', 'aq']], Mg: [['Mg', 's'], ['Mg^2+', 'aq']], Fe: [['Fe', 's'], ['Fe^3+', 'aq']], Ag: [['Ag', 's'], ['Ag^+', 'aq']], Al: [['Al', 's'], ['Al^3+', 'aq']] };
/* f = composto, dopo: reazioni bilanciate che danno lo stesso composto ma non sono "la formazione" */
var FORM = [
 ['NaCl', 'cloruro di sodio', ['NaOH + HCl > NaCl + H2O', 'Na^+ + Cl^- > NaCl', 'Na + HCl > NaCl + 1/2 H2', '2 Na + Cl2 > 2 NaCl']], ['H2O', 'acqua', ['H^+ + OH^- > H2O', '2 H + O > H2O', '2 H2 + O2 > 2 H2O']], ['NH3', 'ammoniaca', ['N + 3 H > NH3', 'N2 + 3 H2 > 2 NH3', 'NH4^+ + OH^- > NH3 + H2O']],
 ['CO2', 'diossido di carbonio', ['CO + 1/2 O2 > CO2', 'C + 2 O > CO2', 'CaCO3 > CO2 + CaO']], ['CH4', 'metano', ['C + 4 H > CH4', 'CO + 3 H2 > CH4 + H2O', 'CO2 + 4 H2 > CH4 + 2 H2O']], ['HCl', 'cloruro di idrogeno', ['H + Cl > HCl', 'H^+ + Cl^- > HCl', 'H2 + Cl2 > 2 HCl']], ['CaCO3', 'carbonato di calcio', ['CaO + CO2 > CaCO3', 'Ca^2+ + CO3^2- > CaCO3', 'Ca(OH)2 + CO2 > CaCO3 + H2O']],
 ['MgO', 'ossido di magnesio', ['Mg + O > MgO', '2 Mg + O2 > 2 MgO', 'MgCO3 > MgO + CO2']], ['Fe2O3', 'ossido di ferro(III)', ['4 Fe + 3 O2 > 2 Fe2O3', '2 Fe + 3 O > Fe2O3', '2 Fe(OH)3 > Fe2O3 + 3 H2O']], ['Al2O3', 'ossido di alluminio', ['4 Al + 3 O2 > 2 Al2O3', '2 Al + 3 O > Al2O3', '2 Al(OH)3 > Al2O3 + 3 H2O']], ['H2SO4', 'acido solforico', ['SO3 + H2O > H2SO4', '2 H^+ + SO4^2- > H2SO4', 'H2S + 2 O2 > H2SO4']], ['NaOH', 'idrossido di sodio', ['Na + H2O > NaOH + 1/2 H2', 'Na^+ + OH^- > NaOH', 'Na2O + H2O > 2 NaOH']],
 ['C2H6O', 'etanolo', ['C2H4 + H2O > C2H6O', '2 C + 6 H + O > C2H6O', '2 CO + 4 H2 > C2H6O + H2O']], ['KNO3', 'nitrato di potassio', ['KOH + HNO3 > KNO3 + H2O', 'K^+ + NO3^- > KNO3', 'K + N + 3 O > KNO3']], ['AgCl', 'cloruro di argento', ['Ag^+ + Cl^- > AgCl', 'Ag + Cl > AgCl', 'AgNO3 + NaCl > AgCl + NaNO3']]
].map(function (x) {
 var el = Object.keys(K.parse(x[0]).atomi), r = el.map(function (e) { return FORME[e][0][0]; }), at = K.parse(x[0]).atomi; el.sort(function (a, b) { return posto(a) - posto(b); }); r = el.map(function (e) { return FORME[e][0][0]; });
 return { id: 'f-' + x[0], f: x[0], nome: x[1], el: el, r: r, c: el.map(function (e, i) { return K.fr(at[e], K.parse(r[i]).atomi[e]); }), altre: x[2] };
});
function form(id) { return FORM.filter(function (q) { return q.id === id; })[0]; }
/* '2 H2 + 1/2 O2 > ...' → {sp, c, nr} */
function leggiCoef(t) { var c = [], m = t.split(' > ').map(function (s) { return s.split(' + ').map(function (w) { var z = /^(?:(\d+)(?:\/(\d+))? )?(.+)$/.exec(w); c.push(K.fr(z[1] ? +z[1] : 1, z[2] ? +z[2] : 1)); return z[3]; }); }); return { r: m[0], p: m[1], sp: m[0].concat(m[1]), c: c }; }
function mezzi(f) { return f.d === 2 && f.n === 1 ? '½' : fra(f); }
function scriviF(q, c) { var nr = q.r.length, w = q.sp.map(function (f, i) { return (c[i].n === 1 && c[i].d === 1 ? '' : mezzi(c[i]) + ' ') + B(f); }); return w.slice(0, nr).join(' + ') + ' → ' + w.slice(nr).join(' + '); }
function formazione(F) { return scriviF({ r: F.r, sp: F.r.concat([F.f]) }, F.c.concat([K.fr(1)])); }
/* che cosa non va in una proposta: scelte = forma scelta per ogni elemento, c = coefficienti (frazioni) dei reagenti, k = coefficiente del prodotto */
function giudizioForm(F, scelte, c) {
 for (var i = 0; i < F.el.length; i++) if (scelte[i] !== F.r[i]) { var s = scelte[i], x = K.parse(s), n = Object.keys(x.atomi).length; return { ok: false, i: i, testo: n > 1 ? B(s) + ' è un composto: si parte solo dagli elementi.' : x.q ? B(s) + ' è uno ione: si parte dall’elemento, ' + B(F.r[i]) + '.' : 'La forma stabile di ' + F.el[i] + ' è ' + B(F.r[i]) + ', non ' + B(s) + '.' }; }
 for (i = 0; i < F.el.length; i++) if (val(c[i]) !== val(F.c[i])) return { ok: false, i: i, testo: F.el[i] + ' non torna: in ' + B(F.f) + ' ce n’è ' + K.parse(F.f).atomi[F.el[i]] + '.' };
 return { ok: true, testo: 'È la reazione di formazione: ' + formazione(F) + '.' };
}
function metodoForm(F) {
 var at = K.parse(F.f).atomi, dop = F.c.some(function (c) { return c.d > 1; });
 return ['A destra una cosa sola: <b>1 mole di ' + B(F.f) + '</b>. Il coefficiente resta 1.', 'A sinistra solo <b>elementi</b>, nella forma in cui si trovano a 25 °C e 1 bar: ' + F.el.map(function (e, i) { return e + ' è ' + B(F.r[i]) + ' ' + FORME[e][0][1].replace(/^/, '(') + ')'; }).join(', ') + '.',
  'Si bilanciano gli elementi: ' + F.el.map(function (e, i) { return e + ' ' + at[e] + ' → ' + mezzi(F.c[i]) + ' ' + B(F.r[i]); }).join(', ') + '.' + (dop ? ' Le frazioni qui restano: moltiplicando per 2 si formerebbero 2 moli.' : ''), 'Quindi <b>' + formazione(F) + '</b>. Il suo ΔH è l’entalpia di formazione (blocco 5).'];
}
/* ================================================================ domande ================================================================ */
var NESSUNA = 'nessuna delle risposte precedenti';
/* coppie metallo/ione in ordine di potenziale: il primo riduce tutti quelli che vengono dopo */
var COPPIE = [['Mg', 2], ['Al', 3], ['Zn', 2], ['Fe', 2], ['Ni', 2], ['Sn', 2], ['Pb', 2], ['Cu', 2], ['Ag', 1]];
function ione(m, n) { return m + '^' + (n > 1 ? n : '') + '+'; }
/* massa molare come nei testi: un decimale, due sotto 10 (2,02 per H₂) */
function fM(m) { return dec(m, m < 10 ? 2 : 1); }
var TIPI = ['somma', 'coef', 'carica', 'moli', 'grammi', 'gas', 'form'];
function nudo(q) { return scrivi(q, interi(q.sp.map(function () { return 1; }))); }
function piccola(q, mx) { var c = soluzione(q).c; return Math.max.apply(null, c) <= mx && Math.max.apply(null, c) > 1; }
function pescaEq(r, mx) { var redoxG = r() < 0.2, l = GRUPPI.filter(function (x) { return /^Redox/.test(x.g) === redoxG; }).reduce(function (s, x) { return s.concat(x.l); }, []).filter(function (q) { return piccola(q, mx); }); return scegli(l, r); }
function comeSiArriva(q) { return metodo(q).passi.map(function (s) { return testoPasso(q, s); }).join(' '); }
/* cinque numeri crescenti: quello giusto e gli errori tipici, senza che il giusto stia sempre nello stesso posto */
function cinque(ok, err, r) {
 var u = err.filter(function (v, i) { return v > 0 && v !== ok && err.indexOf(v) === i; }), n = Math.min(Math.floor(r() * 5), ok - 1);
 function lato(quanti, verso) { var z = mischia(u.filter(function (v) { return (v - ok) * verso > 0; }), r).slice(0, quanti); for (var k = 1; z.length < quanti; k++) if (z.indexOf(ok + verso * k) < 0) z.push(ok + verso * k); return z; }
 return [ok].concat(lato(n, -1), lato(4 - n, 1)).sort(function (a, b) { return a - b; }).map(function (v) { return [String(v), String(v)]; });
}
var PESI = [['al2o3', 0, 1], ['h2o', 0, 1], ['nh3', 1, 0], ['P3.3', 0, 1], ['ch4', 0, 1], ['Q3.20', 0, 1], ['mg', 0, 1], ['P3.4', 0, 1], ['aloh', 0, 1], ['c2h6o', 0, 1], ['nh3', 0, 1], ['10b', 0, 1]];
function massa1(f) { var m = K.massaMolare(f); return +m.toFixed(m < 10 ? 2 : 1); }
function domanda(r, t) {
 t = t || scegli(TIPI, r); var q, c, i, j, ok, O, S;
 if (t === 'somma') {
  q = pescaEq(r, 16); c = soluzione(q).c; S = c.reduce(function (a, b) { return a + b; }, 0); var uni = c.filter(function (x) { return x === 1; }).length;
  return { tipo: t, e: 'bil', q: q, testo: 'Bilanciando <b>' + nudo(q) + '</b> con i più piccoli coefficienti interi, la somma di tutti i coefficienti è:', giusta: String(S), opzioni: cinque(S, [S - uni, S + 1, S - 1, S + 2, S - 2, S - Math.max.apply(null, c), S + 3], r), spiega: comeSiArriva(q) + ' Somma: ' + c.join(' + ') + ' = <b>' + S + '</b>' + (uni ? ' (gli 1 non si scrivono, ma si contano)' : '') + '.' };
 }
 if (t === 'coef') {
  q = pescaEq(r, 24); c = soluzione(q).c; do { i = Math.floor(r() * c.length); } while (c[i] === 1 && r() < 0.8);
  return { tipo: t, e: 'bil', q: q, i: i, testo: 'Bilancia <b>' + nudo(q) + '</b> con i più piccoli coefficienti interi. Che coefficiente ha <b>' + B(q.sp[i]) + '</b>' + (i < q.r.length ? ' tra i reagenti' : ' tra i prodotti') + '?', giusta: String(c[i]), opzioni: cinque(c[i], c.concat([c[i] + 1, c[i] - 1, c[i] * 2, c[i] + 2]), r), spiega: comeSiArriva(q) };
 }
 if (t === 'carica') {
  do { i = Math.floor(r() * COPPIE.length); j = Math.floor(r() * COPPIE.length); } while (i >= j || COPPIE[i][1] === COPPIE[j][1]);
  var X = COPPIE[i], Y = COPPIE[j], m = K.lcm(X[1], Y[1]), a = m / X[1], b = m / Y[1]; q = equazione(X[0] + ' + ' + ione(Y[0], Y[1]) + ' > ' + ione(X[0], X[1]) + ' + ' + Y[0], 'ioni', ''); ok = scrivi(q, interi([a, b, a, b]));
  O = [[1, 1, 1, 1], [b, a, b, a], a === 1 ? [a, b, a, 1] : [1, b, 1, b], a === 1 ? [1, 1, 1, b] : [a, 1, a, 1]].map(function (z) { return scrivi(q, interi(z)); }).filter(function (s, k, l) { return s !== ok && l.indexOf(s) === k; });
  return { tipo: t, e: 'bil', q: q, testo: 'Quale di queste equazioni è <b>bilanciata</b>?', giusta: ok, opzioni: mischia([ok].concat(O), r).map(function (s) { return [s, s]; }), spiega: 'Con tutti 1 gli atomi tornano, ma la carica no: ' + sg(Y[1]) + ' a sinistra e ' + sg(X[1]) + ' a destra. ' + X[0] + ' cede ' + X[1] + ' e⁻ e ogni ' + B(ione(Y[0], Y[1])) + ' ne prende ' + Y[1] + ': per pareggiarli servono ' + a + ' ' + X[0] + ' e ' + b + ' ' + B(ione(Y[0], Y[1])) + '. Quindi <b>' + ok + '</b>, con carica ' + sg(b * Y[1]) + ' e ' + sg(a * X[1]) + '.' };
 }
 if (t === 'moli') {
  q = pescaEq(r, 10); c = soluzione(q).c; do { i = Math.floor(r() * c.length); j = Math.floor(r() * c.length); } while (i === j || c[i] === c[j] || q.sp[i] === q.sp[j]);
  var n = scegli([0.2, 0.3, 0.4, 0.5, 0.6, 1.5, 2, 3, 4, 5, 6], r), x = n * c[j] / c[i], nr = q.r.length, si = i < nr, sj = j < nr;
  return { tipo: t, e: 'bil', q: q, i: i, j: j, n: n, testo: '<b>' + nudo(q) + '</b> (da bilanciare). ' + (sj ? 'Quante moli di <b>' + B(q.sp[j]) + '</b> ' + (si ? 'reagiscono con' : 'servono per avere') : 'Quante moli di <b>' + B(q.sp[j]) + '</b> si formano ' + (si ? 'da' : 'insieme a')) + ' <b>' + dec(n, 2) + ' mol di ' + B(q.sp[i]) + '</b>?', numero: x, toll: 0.012, unita: 'mol', etichetta: 'Moli', spiega: 'Bilanciata: ' + scrivi(q, interi(c)) + '. Le moli stanno come i coefficienti: ' + dec(n, 2) + ' · ' + c[j] + '/' + c[i] + ' = <b>' + dec(x, 3) + ' mol</b> di ' + B(q.sp[j]) + '.' };
 }
 if (t === 'grammi') {
  var z = scegli(PESI, r); q = trova(z[0]); c = soluzione(q).c; i = z[1]; j = z[2]; if (r() < 0.4) { i = z[2]; j = z[1]; }
  var MA = massa1(q.sp[i]), MB = massa1(q.sp[j]), nA = scegli([0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5, 1, 1.5, 2], r) * c[i], mA = +(nA * MA).toPrecision(3), f3 = function (v) { return dec(+v.toPrecision(3), 3); }; nA = mA / MA; var mB = nA * c[j] / c[i] * MB; ok = f3(mB); O = [];
  [mA * c[j] / c[i], nA * c[i] / c[j] * MB, nA * MB, mA, mA * c[i] / c[j], mB * 2, mB / 2, mB * 1.5].forEach(function (v) { var s = f3(v); if (O.length < 4 && Math.abs(v / mB - 1) > 0.05 && O.every(function (w) { return Math.abs(+w.replace(',', '.') / v - 1) > 0.05; })) O.push(s); });
  return { tipo: t, e: 'bil', q: q, i: i, j: j, mA: mA, testo: '<b>' + nudo(q) + '</b> (da bilanciare). Quanti grammi di <b>' + B(q.sp[j]) + '</b> reagiscono con <b>' + f3(mA) + ' g di ' + B(q.sp[i]) + '</b>? (M in g/mol: ' + B(q.sp[i]) + ' ' + fM(MA) + '; ' + B(q.sp[j]) + ' ' + fM(MB) + ')', giusta: ok, opzioni: [ok].concat(O).sort(function (a, b) { return +a.replace(',', '.') - +b.replace(',', '.'); }).map(function (s) { return [s, s + ' g']; }), spiega: 'Bilanciata: ' + scrivi(q, interi(c)) + '. I coefficienti contano le <b>moli</b>, non i grammi: ' + f3(mA) + '/' + fM(MA) + ' = ' + f3(nA) + ' mol di ' + B(q.sp[i]) + ', quindi ' + f3(nA) + ' · ' + c[j] + '/' + c[i] + ' = ' + f3(nA * c[j] / c[i]) + ' mol di ' + B(q.sp[j]) + ', cioè <b>' + ok + ' g</b>.' };
 }
 if (t === 'gas') {
  q = scegli(REA.filter(function (x) { return x.rap; }), r); ok = rapporto(q.rap); var tutte = q.c.reduce(function (a, b, k) { a[k < q.r.length ? 0 : 1] += b; return a; }, [0, 0]);
  O = [K.fr(tutte[1], tutte[0]), K.fr(q.ni, q.nf)].concat(mischia([[1, 2], [2, 3], [1, 1], [2, 1], [3, 2], [1, 3], [3, 4], [3, 1], [4, 3]], r).map(function (z) { return K.fr(z[0], z[1]); })).map(rapporto).filter(function (s, k, l) { return s !== ok && l.indexOf(s) === k; });
  var via = r() < 0.15, V = (via ? O.slice(0, 4) : [ok].concat(O.slice(0, 3))), num = function (s) { var p = s.replace(',', '.').split('/'); return p.length > 1 ? p[0] / p[1] : +s.replace(',', '.'); }; V.sort(function (a, b) { return num(a) - num(b); });
  return { tipo: t, e: 'moli', q: q, testo: 'A T e P costanti, il rapporto tra <b>volume gassoso finale e volume gassoso iniziale</b> per la reazione ' + conFasi(q, true) + (q.c.some(function (v) { return v > 1; }) ? ' (da bilanciare)' : '') + ' è:', giusta: via ? '0' : ok, opzioni: V.map(function (s) { return [s, s]; }).concat([['0', NESSUNA]]), spiega: metodoGas(q).slice(0, 3).join(' ') };
 }
 var F = scegli(FORM, r), alt = F.altre.map(leggiCoef), g1 = formazione(F), senza = r() < 0.17, U = alt.map(function (z) { return scriviF(z, z.c); }); U = mischia(senza ? U : U.concat([g1]), r);
 return { tipo: 'form', e: 'form', F: F, testo: 'La reazione di <b>formazione</b> di <b>' + B(F.f) + '</b> (' + F.nome + ') è:', giusta: senza ? '0' : g1, opzioni: U.map(function (s) { return [s, s]; }).concat([['0', NESSUNA]]), spiega: 'Si forma <b>1 mole</b> di ' + B(F.f) + ' dagli <b>elementi</b> nella loro forma stabile, ' + F.r.map(function (s, k) { return B(s) + '(' + FORME[F.el[k]][0][1] + ')'; }).join(' e ').replace(/ e (?=.* e )/g, ', ') + ': <b>' + g1 + '</b>. ' + motivi(F, alt) };
}
/* perché le altre reazioni non sono "la formazione" */
function motivo(F, z) { var pr = z.sp.indexOf(F.f, z.r.length), at = function (f) { return K.parse(f); }; if (val(z.c[pr]) !== 1) return 'fa 2 moli'; if (z.r.some(function (f) { return Object.keys(at(f).atomi).length > 1 && !at(f).q; })) return 'parte da un composto'; if (z.r.some(function (f) { return at(f).q; })) return 'parte da ioni'; return 'usa atomi isolati'; }
function motivi(F, alt) { var c = {}; alt.forEach(function (z) { var m = motivo(F, z); c[m] = (c[m] || 0) + 1; }); var w = Object.keys(c).map(function (m) { return c[m] === 1 ? 'una ' + m : 'due ' + m.replace('parte', 'partono').replace('fa ', 'fanno ').replace('usa', 'usano'); }); return 'Delle altre, ' + w.slice(0, -1).join(', ') + (w.length > 1 ? ' e ' : '') + w[w.length - 1] + '.'; }
/* ================================================================ parte con il DOM ================================================================ */
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, Mol = g.ChiMol, C = L.COL, S, geo = {}, cont = [], cur = {}, SCURO = '#0b1020', CP = '#ffb066', CM = '#7cc8ff', CG = C.s, CO = '#ff9a3c', C1 = '#3ccf8e', CH = '#cdd7f6';
 var st = { e: 'bil', q: EQ[0], c: [], passo: 0, f: 1, d: 0, r0: 0, n0: null, acc: 0, tr: -1, R: rea('Q3.8'), N: 2, k: 0, corre: false, t: 0, F: form('f-NaCl'), sc: [], cop: false, tipo: '', fz: {} };
 var Bn = L.banco(el, { intro: 'I coefficienti dicono <b>quante</b> particelle servono, mai quanti grammi. Mettili finché gli atomi (e la carica) sono uguali sui due piatti, poi guarda che cosa diventano in moli, grammi e volumi.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });
 function fig(f) { return String(f).replace(/\^(\d*)([+-])$/, function (m, a, b) { return '^{' + a + (b === '+' ? '+' : MENO) + '}'; }).replace(/([A-Za-z)])(\d+)/g, '$1_{$2}'); }
 function entra(t, w, a, min) { var d = a.d, b = {}, k; while (d > (min || 12) && S.largo(t, { d: d, p: a.p }) > w) d -= 0.5; for (k in a) b[k] = a[k]; b.d = d; return b; }
 function chiaro(c) { var p = O.parti(c); return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] > 124; }
 function palla(e, X, Y, R, sigla) { var x = S.x, c = Mol.colore(e); O.sfera(x, X, Y, R, c); x.strokeStyle = 'rgba(6,10,24,.6)'; x.lineWidth = 1; x.beginPath(); x.arc(X, Y, R, 0, 7); x.stroke(); if (sigla) S.scrivi(e, X, Y + 0.5, { a: 'center', b: 'middle', d: Math.max(12, R * 1.05), p: 700, c: chiaro(c) ? '#0a1024' : '#fff' }); }
 function numero(x) { for (var d = 1; d <= 12; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-6) return fra(K.fr(Math.round(x * d), d)); return dec(x, 2); }
 /* equazione al centro, coefficienti in giallo; su due righe se non ci sta. Restituisce quante righe ha usato */
 function equa(q, c, cx, y, w, d, fasi) {
  var nr = q.r.length, P = [], due, i; q.sp.forEach(function (f, i) { if (i) P.push([i === nr ? ' → ' : ' + ', C.mu, i === nr]); var k = c[i]; if (!k) P.push(['? ', CG]); else if (k.n !== 1 || k.d !== 1) P.push([(k.d === 2 && k.n === 1 ? '½' : fra(k)) + ' ', CG]); P.push([fig(f) + (fasi ? FASE[fasi[i]] : ''), C.tx]); });
  function largo(Z) { return Z.reduce(function (s, p) { return s + S.largo(p[0], { d: d, p: 700 }); }, 0); } while (d > (S.stretta ? 14 : 13.5) && largo(P) > w) d -= 0.5;
  due = largo(P) > w; var R = [P]; if (due) { P.forEach(function (p, j) { if (p[2]) i = j; }); R = [P.slice(0, i + 1), P.slice(i + 1)]; } R.forEach(function (Z, j) { while (d > 12 && largo(Z) > w) d -= 0.5; var X = cx - largo(Z) / 2; Z.forEach(function (p) { S.scrivi(p[0], X, y + j * S.dim(d) * 1.3, { d: d, p: 700, c: p[1] }); X += S.largo(p[0], { d: d, p: 700 }); }); }); return R.length;
 }
 function disegna(S) { S.fondo(); if (st.e === 'moli') figMoli(S); else figPiatti(S); }

 /* ----- due piatti: molecole sopra, atomi contati sotto ----- */
 function problema() { return st.e === 'form' ? qForm() : st.q; }
 function qForm() { if (!st.qf) st.qf = { id: 'form', r: st.sc, p: [st.F.f], sp: st.sc.concat([st.F.f]) }; return st.qf; }
 function inclina(s) { if (!s.tutti) return 0; var r = (s.ms - s.md) / Math.max(s.ms, s.md, 1e-9); return Math.abs(r) < 1e-6 ? 0 : (r > 0 ? 1 : -1) * (3 + 8 * Math.min(1, Math.abs(r) * 1.6)); }
 function quante(c) { return c ? Math.ceil(val(c) - 1e-9) : 1; }
 function figPiatti(S) {
  var l = !S.stretta, x = S.x, cop = st.cop, q = problema(), c = cop ? q.sp.map(function () { return null; }) : st.c, nr = q.r.length, mx = Math.max(nr, q.p.length, 2), s = stato(q, c), dd = cop ? 0 : st.d, fo = st.e === 'form', pari = s.bil;
  var G = l ? { eq: 28, yB: 52, yP: 80, hP: 186, X: [16, 426], w: 378, cx: 410, yS: 293, yA: 304, hA: 130, mezzo: 390 } : { eq: 18, yB: 50, yP: 66, hP: 178, X: [5, 214], w: 201, cx: 210, yS: 274, yA: 283, hA: 118, mezzo: 204 };
  var muta = cop && fo; if (muta) S.scrivi('? → ' + fig(st.F.f), G.cx, G.eq, { a: 'center', d: l ? 23 : 17, p: 700 }); else equa(q, c, G.cx, G.eq, l ? 780 : 408, l ? 23 : 17); geo.G = G; geo.man = [];
  /* asta, perno, tiranti */
  var X = G.X.map(function (a) { return a + G.w / 2; }), cA = pari ? C1 : '#aebbe6'; S.riga(G.cx, G.yB, G.cx, G.yP + G.hP + 12, 'rgba(150,170,225,.4)', l ? 7 : 4);
  [0, 1].forEach(function (k) { var dy = k ? -dd : dd, a = G.X[k]; [[a + 16], [a + G.w - 16]].forEach(function (z) { S.riga(X[k], G.yB + dy * 0.6, z[0], G.yP + dy, 'rgba(174,187,230,.45)', 1.4); }); });
  S.riga(X[0], G.yB + dd * 0.6, X[1], G.yB - dd * 0.6, cA, l ? 6 : 4); x.save(); x.fillStyle = cA; x.strokeStyle = SCURO; x.lineWidth = 2; x.beginPath(); x.arc(G.cx, G.yB, l ? 9 : 6, 0, 7); x.fill(); x.stroke(); x.restore();
  /* scala uguale per tutte le molecole, così gli atomi si confrontano */
  var rh = Math.min(l ? 64 : 58, (G.hP - (l ? 30 : 24)) / mx), xm = l ? 146 : 6, wm = G.w - xm - (l ? 40 : 34), hm = l ? rh - 7 : rh - 20, r = l ? 15 : 11.5;
  q.sp.forEach(function (f, i) { var n = quante(c[i]), m = Mol.misura(f), b = 0, z, per1; for (z = 1; z <= 3; z++) { per1 = Math.ceil(n / z); b = Math.max(b, Math.min((wm / per1 - 2) / (2 * m[0]), (hm / z - 1) / (2 * m[1]))); if (per1 === 1) break; } r = Math.min(r, b); }); if (st.r0 && st.f < 1) r = st.r0 + (r - st.r0) * st.f; geo.r = r;
  [q.r, q.p].forEach(function (Z, k) {
   var dy = k ? -dd : dd, x0 = G.X[k], y0 = G.yP + dy, su = (G.hP - (l ? 26 : 20) - rh * Z.length) / 2; x.save(); x.fillStyle = 'rgba(24,34,70,.92)'; x.strokeStyle = pari ? 'rgba(60,207,142,.75)' : 'rgba(150,170,225,.55)'; x.lineWidth = 1.6; S.tondo(x0, y0, G.w, G.hP, 12); x.fill(); x.stroke(); x.fillStyle = pari ? C1 : '#8fa0d6'; S.tondo(x0 + 8, y0 + G.hP - 3, G.w - 16, 6, 3); x.fill(); x.restore();
   if (muta && !k) { S.paragrafo('quali elementi, in che forma e quanti?', x0 + G.w / 2, y0 + G.hP / 2 - 14, G.w - 40, { a: 'center', d: l ? 19 : 15, p: 700, c: CG }); return; }
   Z.forEach(function (f, j) {
    var i = k * nr + j, cc = c[i], Y = y0 + su + j * rh, yc = l ? Y + rh / 2 : Y + 18 + (rh - 20) / 2, n = quante(cc), m = Mol.misura(f), pw = 2 * m[0] * r + 2, cap = Math.max(1, Math.floor((wm + 1) / pw)), nl = Math.ceil(n / cap), ph = 2 * m[1] * r + 1, tc = cc ? (cc.d === 2 && cc.n === 1 ? '½' : fra(cc)) : '?', TF = fig(f), z, wt = 0;
    if (j) S.riga(x0 + 10, Y, x0 + G.w - 10, Y, 'rgba(150,170,225,.2)', 1);
    if (l) { S.scrivi(tc, x0 + 50, yc, { a: 'right', b: 'middle', d: Math.min(26, rh * 0.62), p: 700, c: CG }); S.scrivi(TF, x0 + 57, yc, entra(TF, 86, { b: 'middle', d: 17, p: 700 })); }
    else { var w1 = S.largo(tc + ' ', { d: 15, p: 700 }); S.scrivi(tc, x0 + 8, Y + 15, { d: 15, p: 700, c: CG }); wt = w1 + 8 + S.scrivi(TF, x0 + 8 + w1, Y + 15, entra(TF, G.w - 50 - w1, { d: 15, p: 700 })); }
    for (z = 0; z < n; z++) { var ri = Math.floor(z / cap), co = z % cap, nuova = st.n0 && z >= st.n0[i], parte = cc && z === n - 1 && cc.d > 1; x.save(); x.globalAlpha = !cc ? (cop ? 0.9 : 0.25) : (parte ? 0.45 : 1) * (nuova ? Math.max(0.04, st.f) : 1); Mol.unita(S, f, x0 + xm + (co + 0.5) * pw, yc + (ri - (nl - 1) / 2) * ph - (nuova ? (1 - st.f) * 14 : 0), r); x.restore(); }
    if (!cop && !(fo && k)) geo.man.push({ i: i, x: x0 + Math.min(G.w - (l ? 18 : 15), Math.max(wt + 16, xm + Math.min(n, cap) * pw + (l ? 22 : 18))) + (st.tr === i ? st.acc * 0.45 : 0), y: l ? yc : Y + rh / 2 + 2 }); if (fo && k && !cop) S.scrivi('fisso', x0 + G.w - 10, l ? yc : Y + 15, { a: 'right', b: l ? 'middle' : undefined, d: 13, c: C.mu });
   });
   if (!cop) { var tm = (l ? (k ? 'massa dei prodotti ' : 'massa dei reagenti ') : 'massa ') + L.dec(k ? s.md : s.ms, 1) + ' g'; S.scrivi(tm, x0 + G.w / 2, y0 + G.hP - 9, { a: 'center', d: 13, p: 600, c: pari ? C1 : CH }); }
  });
  if (cop) { S.scrivi(l ? 'Risolvila sul foglio, poi rispondi: qui compare la soluzione.' : 'Risolvila sul foglio, poi rispondi.', G.cx, G.yA + G.hA / 2, { a: 'center', d: l ? 17 : 14.5, p: 600, c: CH }); return; }
  var a = avviso(q, s); S.scrivi(a[0], G.cx, G.yS, entra(a[0], G.mezzo * 2 - 10, { a: 'center', d: l ? 16 : 14, p: 700, c: a[1] })); abaco(S, s, G);
 }
 function avviso(q, s) {
  if (st.e === 'form') { var j = giudizioForm(st.F, st.sc, st.c); return [j.ok ? 'È la reazione di formazione di ' + B(st.F.f) + ' ✓' : j.testo, j.ok ? C1 : CO]; }
  if (!s.tutti) return ['restano da trovare ' + q.sp.filter(function (f, i) { return !st.c[i]; }).map(B).join(', '), CG];
  if (s.minima) return [S.stretta ? 'Bilanciata ✓' : 'Bilanciata ✓ atomi' + (s.righe.some(function (r) { return r.el === 'carica'; }) ? ', carica' : '') + ' e massa uguali', C1];
  if (s.bil) return [s.frazioni > 1 ? 'Torna con le frazioni: moltiplica tutto per ' + s.frazioni : 'Torna, ma tutti i coefficienti si dividono per ' + s.volte, CG];
  var no = s.righe.filter(function (r) { return !r.ok; }).map(function (r) { return r.el; }); if (no.length === 1 && no[0] === 'carica') return ['Gli atomi tornano, la carica no', CO]; return ['Non ' + (no.length > 1 ? 'tornano: ' : 'torna: ') + no.join(', '), CO];
 }
 /* atomi uno per uno, specchiati: a sinistra i reagenti, a destra i prodotti; tratteggiati quelli che mancano */
 function abaco(S, s, G) {
  var l = !S.stretta, x = S.x, R = s.righe, rh = Math.min(l ? 28 : 24, G.hA / R.length), y0 = G.yA + (G.hA - rh * R.length) / 2, xn = l ? 54 : 41, xb = l ? 76 : 58, fine = G.mezzo - (l ? 24 : 18), av = fine - xb;
  R.forEach(function (w, j) {
   var yc = y0 + (j + 0.5) * rh, car = w.el === 'carica', mx = Math.max(Math.abs(w.sx), Math.abs(w.dx), 1), p = Math.min(rh - 3, av / Math.ceil(mx)), barra = p * S.k < 6.5, col = w.ok ? C1 : CO, R0 = p / 2 - 0.6;
   x.save(); x.fillStyle = w.ok ? 'rgba(60,207,142,.13)' : 'rgba(255,154,60,.1)'; S.tondo(G.cx - G.mezzo, yc - rh / 2 + 1, G.mezzo * 2, rh - 2, 7); x.fill(); x.restore();
   if (car) S.scrivi('carica', G.cx, yc, { a: 'center', b: 'middle', d: 13, p: 700 }); else { var cc = Mol.colore(w.el), wp = Math.max(rh + 4, S.largo(w.el, { d: 13, p: 700 }) + 13); x.save(); x.fillStyle = cc; S.tondo(G.cx - wp / 2, yc - rh / 2 + 2, wp, rh - 4, (rh - 4) / 2); x.fill(); x.restore(); S.scrivi(w.el, G.cx, yc + 0.5, { a: 'center', b: 'middle', d: 13, p: 700, c: chiaro(cc) ? '#0a1024' : '#fff' }); }
   [[w.sx, -1], [w.dx, 1]].forEach(function (z) {
    var v = z[0], n = Math.abs(v), v1 = z[1], al = Math.abs(v1 < 0 ? w.dx : w.sx), i, X; S.scrivi(car ? (v % 1 ? (v > 0 ? '+' : MENO) + numero(n) : sg(Math.round(v))) : numero(v), G.cx + v1 * (car ? xn + (l ? 0 : 4) : xn), yc, { a: 'center', b: 'middle', d: l ? 15 : 13.5, p: 700, c: col });
    if (barra) { x.save(); x.fillStyle = car ? (v < 0 ? CM : CP) : Mol.colore(w.el); S.tondo(v1 > 0 ? G.cx + xb : G.cx - xb - n * p, yc - rh * 0.3, Math.max(1, n * p), rh * 0.6, 4); x.fill(); x.restore(); }
    else for (i = 0; i < n - 1e-9; i++) { X = G.cx + v1 * (xb + (i + 0.5) * p); x.save(); if (n - i < 0.999) x.globalAlpha = 0.45; if (car) { x.fillStyle = v < 0 ? CM : CP; x.beginPath(); x.arc(X, yc, R0, 0, 7); x.fill(); if (R0 > 6) O.segno(S, X, yc, R0, v < 0 ? -1 : 1, '#0a1024'); } else palla(w.el, X, yc, R0); x.restore(); }
    if (!barra && !w.ok && al > n && (!car || w.sx * w.dx >= 0)) { x.save(); x.strokeStyle = CO; x.setLineDash([3, 3]); x.lineWidth = 1.3; for (i = Math.ceil(n - 1e-9); i < al - 1e-9; i++) { x.beginPath(); x.arc(G.cx + v1 * (xb + (i + 0.5) * p), yc, Math.max(1.5, R0 - 0.8), 0, 7); x.stroke(); } x.restore(); }
   });
   S.scrivi(w.ok ? '✓' : '≠', G.cx + G.mezzo - (l ? 12 : 9), yc, { a: 'center', b: 'middle', d: 14, p: 700, c: col });
  });
 }

 /* ----- la stessa reazione in moli, grammi, volumi ----- */
 function caso(j, s) { var v = Math.sin(j * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }
 function tri(u) { u = ((u % 2) + 2) % 2; return u < 1 ? u : 2 - u; }
 function recipiente(S, G, q, k, cop) {
  var x = S.x, l = !S.stretta, N = st.N, nr = q.r.length, ke = Math.floor(k + 0.5 + 1e-9), D = dopo(q, N, ke), gas = q.ni * (N - k) + q.nf * k, vm = Math.max(q.ni, q.nf) * N, r = l ? 8.5 : 6.2, i, j, basso = [], gg = [], t = st.t, liq = false;
  q.sp.forEach(function (f, i) { for (j = 0; j < D.n[i] - 1e-9; j++) { if (q.fasi[i] === 'g') gg.push([f, i, j]); else { basso.push([f, i]); if (q.fasi[i] === 'l') liq = true; } } });
  /* solidi e liquidi in file sul fondo */
  var X = G.x + 6, righeB = [], riga = [], hr = 0, hs = 0; basso.forEach(function (b) { var m = Mol.misura(b[0]), w = 2 * m[0] * r + 2; if (X + w > G.x + G.w - 4 && riga.length) { righeB.push([riga, hr]); hs += hr; riga = []; hr = 0; X = G.x + 6; } riga.push([b[0], X + w / 2, m[1]]); X += w; hr = Math.max(hr, 2 * m[1] * r + 2); }); if (riga.length) { righeB.push([riga, hr]); hs += hr; }
  var f = cop ? 0.5 : Math.max((hs + 6) / G.h, 0.9 * gas / vm, 0.05), p = Math.max(1, Math.ceil(vm / 5)), T = []; if (!cop) for (i = p; i <= vm; i += p) T.push([0.9 * i / vm, String(i), true]);
  var z = O.cilindro(S, { x: G.x, y: G.y, w: G.w, h: G.h, f: f, asta: l ? 34 : 22, tetto: l ? 44 : 34, tacche: T }); if (!cop) S.scrivi(l ? 'mol di gas' : 'mol', G.x + G.w + (l ? 6 : 4), G.y + G.h * 0.1 - (l ? 14 : 12), { d: 12, c: C.mu });
  if (cop) { S.scrivi('?', G.x + G.w / 2, G.y + G.h * 0.76, { a: 'center', b: 'middle', d: l ? 60 : 40, p: 700, c: CG }); return z; }
  if (liq) { x.save(); x.fillStyle = 'rgba(80,150,240,.34)'; x.fillRect(G.x + 2, G.y + G.h - hs - 1, G.w - 4, hs); x.restore(); }
  var yy = G.y + G.h - 1; righeB.forEach(function (R) { R[0].forEach(function (u) { Mol.unita(S, u[0], u[1], yy - R[1] / 2, r); }); yy -= R[1]; });
  var y0 = z.y0 + 3, y1 = G.y + G.h - hs - 3; gg.forEach(function (u) { var m = Mol.misura(u[0]), R = Math.max(m[0], m[1]) * r, id = u[1] * 37 + u[2] * 3 + 1, v = Math.sqrt(28 / K.massaMolare(u[0])), H = Math.max(0, y1 - y0 - 2 * R), W = G.w - 8 - 2 * R; Mol.unita(S, u[0], G.x + 4 + R + tri(caso(id, 1) * 2 + t * v * (0.16 + 0.2 * caso(id, 2)) * (caso(id, 5) > 0.5 ? 1 : -1)) * W, Math.min(y0 + R, y1 - R) + tri(caso(id, 3) * 2 + t * v * (0.2 + 0.22 * caso(id, 4))) * H, r, caso(id, 6) * 6 + t * (caso(id, 7) - 0.5) * 2); });
  for (i = 0; i < N; i++) { var a = (k - i - 0.5) / 0.42; if (a > 0 && a < 1) { x.save(); x.strokeStyle = 'rgba(255,240,170,' + (1 - a) + ')'; x.lineWidth = 3; x.beginPath(); x.arc(G.x + G.w * (0.25 + 0.5 * caso(i, 9)), (y0 + y1) / 2, 8 + 34 * a, 0, 7); x.stroke(); x.restore(); } }
  return z;
 }
 function figMoli(S) {
  var l = !S.stretta, x = S.x, cop = st.cop, q = st.R, N = st.N, k = st.k, ke = Math.floor(k + 0.5 + 1e-9), nr = q.r.length, P = dopo(q, N, 0), A = dopo(q, N, ke), U = dopo(q, N, N), G = l ? { x: 34, y: 92, w: 236, h: 236 } : { x: 10, y: 92, w: 120, h: 150 }, xs = G.x + G.w / 2, ys = G.y + G.h + 8;
  equa(q, cop ? q.c.map(function () { return null; }) : interi(q.c), l ? 560 : 210, l ? 30 : 20, l ? 500 : 408, l ? 21 : 16, q.fasi);
  if (l) S.scrivi('pistone libero, T e P costanti', xs, 26, { a: 'center', d: 13.5, c: CH });
  recipiente(S, G, q, k, cop);
  /* bilancia da laboratorio sotto il cilindro */
  x.save(); x.fillStyle = O.lin(x, 0, ys - 4, 0, ys + 6, [[0, '#dfe7ff'], [1, '#7583ad']]); S.tondo(G.x - (l ? 12 : 6), ys - 4, G.w + (l ? 24 : 12), 8, 4); x.fill(); x.fillStyle = O.lin(x, 0, ys + 4, 0, ys + (l ? 66 : 50), [[0, '#45527f'], [1, '#232d55']]); S.tondo(G.x + (l ? 14 : 3), ys + 5, G.w - (l ? 28 : 6), l ? 60 : 44, 10); x.fill(); x.restore();
  O.display(S, xs - (l ? 70 : 50), ys + (l ? 13 : 9), l ? 140 : 100, l ? 44 : 34, cop ? '?' : L.dec(A.m, 1), 'g', {});
  if (cop) { S.paragrafo('Quanto spazio occupa il gas alla fine, rispetto all’inizio? Risolvi sul foglio, poi la reazione parte.', l ? 350 : 178, l ? 180 : 110, l ? 430 : 230, { d: l ? 19 : 15, p: 600, c: CH }); return; }
  /* moli e grammi di ogni specie */
  var x0 = l ? 352 : 184, xb = l ? 468 : 184, wb = l ? 170 : 100, dy = l ? 40 : 37, yR = l ? 66 : 50, mx = Math.max.apply(null, P.n.concat(U.n)), SER = L.SERIE;
  q.sp.forEach(function (f, i) {
   var y = yR + i * dy, n = A.n[i], meta = i < nr ? P.n[i] : U.n[i], TF = fig(f), wn = l ? 96 : 60; if (l) { S.scrivi(TF, x0, y + 13, entra(TF, wn, { d: 16, p: 700 })); } else S.scrivi(TF, x0, y + 10, entra(TF, 74, { d: 14, p: 700 }));
   var yb = l ? y : y + 15, hb = l ? 18 : 11; x.save(); x.fillStyle = 'rgba(159,180,255,.12)'; S.tondo(xb, yb, wb, hb, 5); x.fill(); if (n > 0) { x.fillStyle = SER[i]; S.tondo(xb, yb, Math.max(4, wb * n / mx), hb, 5); x.fill(); } x.restore(); S.riga(xb + wb * meta / mx, yb - 3, xb + wb * meta / mx, yb + hb + 3, '#fff', 2, [3, 3]);
   if (l) { S.scrivi(numero(n) + ' mol', xb + wb + 12, y + 14, { d: 15, p: 700 }); S.scrivi(L.dec(n * K.massaMolare(f), 1) + ' g', 806, y + 14, { a: 'right', d: 15, c: CH }); } else { S.scrivi(numero(n) + ' mol', 414, y + 10, { a: 'right', d: 13.5, p: 700 }); S.scrivi(L.dec(n * K.massaMolare(f), 1) + ' g', 414, y + 26, { a: 'right', d: 13, c: CH }); }
  });
  /* quante volte è avvenuta: si trascina */
  var yt = l ? 254 : 220, xa = l ? 362 : 196, xz = l ? 790 : 402, i; geo.tr = { x: xa, w: xz - xa, y: yt }; S.scrivi((l ? 'la reazione è avvenuta ' : 'avvenuta ') + ke + (ke === 1 ? ' volta' : ' volte') + ' su ' + N, (xa + xz) / 2, yt - (l ? 17 : 15), { a: 'center', d: l ? 14 : 13, p: 600, c: CH }); S.riga(xa, yt, xz, yt, 'rgba(159,180,255,.4)', 5); S.riga(xa, yt, xa + (xz - xa) * k / N, yt, CG, 5); for (i = 0; i <= N; i++) S.riga(xa + (xz - xa) * i / N, yt - 7, xa + (xz - xa) * i / N, yt + 7, 'rgba(230,236,255,.75)', 2);
  /* che cosa si conserva */
  var gk = q.ni * (N - ke) + q.nf * ke, V = [['massa', P.m, A.m, L.dec(P.m, 1), L.dec(A.m, 1) + ' g'], ['moli in tutto', P.tot, A.tot, numero(P.tot), numero(A.tot) + ' mol'], ['volume del gas', q.ni * N, gk, q.ni ? 'V' : '0', q.ni ? (gk === q.ni * N ? 'V' : gk ? rapporto(K.fr(gk, q.ni * N)) + ' V' : '0') : gk ? 'V' : '0']], y1 = l ? 300 : 306, dz = l ? 46 : 33, xw = l ? 468 : 116, ww = l ? 170 : 130;
  if (l) { S.scrivi('prima', 706, 284, { a: 'right', d: 13, c: C.mu }); S.scrivi('adesso', 806, 284, { a: 'right', d: 13, c: C.mu }); } else { S.scrivi('prima', 316, 296, { a: 'right', d: 12.5, c: C.mu }); S.scrivi('adesso', 414, 296, { a: 'right', d: 12.5, c: C.mu }); }
  V.forEach(function (v, j) {
   var y = y1 + j * dz, m = Math.max(v[1], v[2], j === 1 ? U.tot : j === 2 ? q.nf * N : 0, 1e-9), ug = Math.abs(v[1] - v[2]) < 1e-6 * m, col = ug ? C1 : CO; S.scrivi(v[0], l ? 352 : 8, y + (l ? 15 : 14), { d: l ? 15 : 13.5, p: 600 }); x.save(); x.fillStyle = 'rgba(170,186,235,.55)'; S.tondo(xw, y, Math.max(2, ww * v[1] / m), l ? 9 : 8, 3); x.fill(); x.fillStyle = col; S.tondo(xw, y + (l ? 12 : 10), Math.max(2, ww * v[2] / m), l ? 9 : 8, 3); x.fill(); x.restore();
   S.scrivi(v[3], l ? 706 : 316, y + (l ? 15 : 14), { a: 'right', d: l ? 15 : 13.5, c: CH }); S.scrivi((ug ? '= ' : '≠ ') + v[4], l ? 806 : 414, y + (l ? 15 : 14), { a: 'right', d: l ? 15 : 13.5, p: 700, c: col });
  });
 }

 S = L.scena({ nome: 'Bilanciare con le molecole', file: 'bilanciamento', larga: [820, 440], stretta: [420, 404], riserva: 78, animata: true, quota: 0.5, disegna: disegna,
  passo: function (dt) { st.t += dt; if (st.corre) { st.k = Math.min(st.N, st.k + dt / 1.3); if (st.k >= st.N) { st.corre = false; segnaK(); } else if (Math.floor(st.k + 0.5) !== st.kv) { segnaK(); } } },
  daCapo: function () { st.k = 0; st.corre = true; segnaK(); },
  descrivi: function () {
   if (st.cop) return 'Risposta coperta: rispondi alla domanda.';
   if (st.e === 'moli') { var q = st.R, A = dopo(q, st.N, Math.round(st.k)); return conFasi(q) + '. Avvenuta ' + Math.round(st.k) + ' volte su ' + st.N + ': ' + q.sp.map(function (f, i) { return numero(A.n[i]) + ' mol di ' + B(f); }).join(', ') + '. Gas ' + numero(A.gas) + ' mol, massa ' + L.dec(A.m, 1) + ' g.'; }
   var p = problema(), s = stato(p, st.c); return scrivi(p, st.c) + '. ' + s.righe.map(function (r) { return r.el + ' ' + numero(r.sx) + ' a sinistra e ' + numero(r.dx) + ' a destra'; }).join(', ') + '. ' + (s.minima ? 'Bilanciata.' : s.bil ? 'Bilanciata, ma non con i coefficienti più piccoli.' : 'Non bilanciata.');
  },
  maniglie: function () {
   if (st.cop) return []; if (st.e === 'moli') { var T = geo.tr; return T ? [{ id: 'k', nome: 'Volte che è avvenuta', x: T.x + T.w * st.k / st.N, y: T.y, verso: 'x', cursore: 'ew-resize', muovi: function (X) { st.corre = false; st.k = L.limita((X - T.x) / T.w * st.N, 0, st.N); segnaK(); }, fine: function () { vaiK(Math.round(st.k)); }, passo: function (dx, dy, b) { vaiK(L.limita(Math.round(st.k) + (dx - dy) * (b ? st.N : 1), 0, st.N)); }, valore: function () { return Math.round(st.k) + ' su ' + st.N; } }] : []; }
   var q = problema(), P = S.stretta ? 20 : 26, u = st.e === 'form' ? 0.5 : 1; return (geo.man || []).map(function (m) { return { id: 'c' + m.i, nome: 'Coefficiente di ' + B(q.sp[m.i]) + (m.i < q.r.length ? ' (reagenti)' : ' (prodotti)'), x: m.x, y: m.y, r: S.stretta ? 10 : 11, segno: S.stretta ? 9 : 11, verso: 'x', cursore: 'ew-resize', inizio: function () { st.tr = m.i; st.acc = 0; }, muovi: function (X, Y, dx) { st.acc += dx; while (Math.abs(st.acc) >= P) { var z = st.acc > 0 ? 1 : -1; st.acc -= z * P; quanti(m.i, valC(m.i) + z * u); } }, fine: function () { st.tr = -1; st.acc = 0; }, passo: function (dx, dy, b) { quanti(m.i, valC(m.i) + (dx - dy) * u * (b ? 3 : 1)); }, valore: function () { return st.c[m.i] ? fra(st.c[m.i]) : 'da trovare'; } }; });
  } });
 Bn.sx.appendChild(S.el);
 var R1 = L.letture('abcd'.split('').map(function (k) { return { id: k, nome: k }; })); Bn.sx.appendChild(R1.el);
 function valC(i) { return st.c[i] ? val(st.c[i]) : 0; }
 function letture() {
  var c = st.cop, V;
  if (st.e === 'moli') { var q = st.R, N = st.N, k = Math.round(st.k), A = dopo(q, N, k); V = [['Gas all’inizio', c ? null : numero(q.ni * N), 'mol'], ['Gas adesso', c ? null : numero(A.gas), 'mol'], ['V finale / V iniziale', c ? null : q.rap ? rapporto(q.rap) : '–', ''], ['Massa totale', c ? null : L.dec(A.m, 1), 'g']]; }
  else { var p = problema(), s = stato(p, st.c), ok = s.righe.filter(function (r) { return r.ok; }).length; V = [[s.righe.some(function (r) { return r.el === 'carica'; }) ? 'Righe che tornano' : 'Elementi che tornano', c ? null : ok + ' su ' + s.righe.length, ''], ['Massa a sinistra', c ? null : L.dec(s.ms, 1), 'g'], ['Massa a destra', c ? null : L.dec(s.md, 1), 'g'], st.e === 'form' ? ['Elementi nella forma giusta', c ? null : st.sc.filter(function (f, i) { return f === st.F.r[i]; }).length + ' su ' + st.sc.length, ''] : ['Somma dei coefficienti', c ? null : s.tutti ? numero(st.c.reduce(function (a, b) { return a + val(b); }, 0)) : '–', '']]; }
  'abcd'.split('').forEach(function (k, i) { R1.nome(k, V[i][0]); R1.metti(k, V[i][1], '', V[i][2]); });
 }
 var metodoEl = h('div'), bPasso = null;
 var REGOLA = ['Conta gli atomi di ogni elemento a sinistra e a destra.', 'Metti 1 davanti a una formula e pareggia <b>un elemento alla volta</b>: prima i metalli, poi i non metalli, H e O per ultimi.', 'Se esce una frazione va bene: alla fine moltiplichi tutto.', 'Ricontrolla ogni riga, anche la <b>carica</b> se ci sono ioni. Gli indici non si toccano mai: cambierebbero la sostanza.'];
 function metodoOra() {
  if (st.e === 'moli') return L.passi(metodoEl, metodoGas(st.R)); if (st.e === 'form') return L.passi(metodoEl, metodoForm(st.F));
  var m = metodo(st.q); L.passi(metodoEl, st.passo ? m.passi.slice(0, st.passo).map(function (s) { return testoPasso(st.q, s); }) : REGOLA);
  if (bPasso) { var fine = st.passo >= m.passi.length; bPasso.textContent = fine ? 'Rifai i passi' : st.passo ? 'Prossimo passo (' + (st.passo + 1) + ' di ' + m.passi.length + ')' : 'Fammi vedere un passo alla volta'; }
 }
 function aggiorna() { letture(); if (!st.cop) metodoOra(); S.ridisegna(); }
 /* cambio di coefficienti: la bilancia si inclina e le molecole nuove scendono al loro posto */
 function muovi(prima) { var d0 = st.d, d1 = inclina(stato(problema(), st.c)); st.r0 = geo.r || 0; st.n0 = prima.map(function (c) { return c ? quante(c) : 0; }); st.f = 0; S.scivola(340, function (f) { st.f = f; st.d = d0 + (d1 - d0) * f; }, function () { st.n0 = null; st.r0 = 0; }); }
 function segnaC() { cont.forEach(function (k, i) { if (k) k.metti(st.c[i] ? val(st.c[i]) : null); }); }
 function quanti(i, v) { var mx = st.e === 'form' ? 9 : 30, mn = st.e === 'form' ? 0.5 : 1; v = L.limita(v, mn, mx); if (st.c[i] && val(st.c[i]) === v) return; var p = st.c.slice(); st.c = st.c.map(function (c, j) { return j === i ? K.fr(Math.round(v * 2), 2) : c || K.fr(1); }); st.passo = 0; segnaC(); aggiorna(); muovi(p); }
 function mettiC(c, passo) { var p = st.c.slice(); st.c = c.slice(); st.passo = passo || 0; segnaC(); aggiorna(); muovi(p); }
 function risolvi() { mettiC(interi(soluzione(st.q).c)); }
 function prossimo() { var m = metodo(st.q); if (st.passo >= m.passi.length) st.passo = 0; mettiC(m.passi[st.passo].c, st.passo + 1); L.annuncia(testoPasso(st.q, m.passi[st.passo - 1]).replace(/<[^>]+>/g, '')); }
 function segnaK() { st.kv = Math.floor(st.k + 0.5); if (cur.k) cur.k.metti(Math.round(st.k)); letture(); }
 function vaiK(k) { st.corre = false; var a = st.k; if (a === k) return; S.scivola(420 * Math.min(2, Math.abs(k - a)), function (f) { st.k = a + (k - a) * f; }, segnaK); if (cur.k) cur.k.metti(k); }

 /* ----- comandi ----- */
 var boxC = h('div', { style: 'display:contents' }), pE = L.scelta({ nome: 'Che cosa guardi', riga: true, opzioni: [['bil', 'Bilancia'], ['moli', 'Moli, grammi, volumi'], ['form', 'Formazione']], val: 'bil', onch: function (e) { vai(e, {}); } });
 function uni(n) { var o = []; while (n--) o.push(K.fr(1)); return o; }
 function vai(e, q) {
  S.scivola();
  st.e = e; pE.metti(e); geo = {}; st.f = 1; st.n0 = null; st.r0 = 0; st.passo = 0; st.tr = -1; st.corre = false; st.qf = null; S.animabile(e === 'moli' && !st.cop);
  if (e === 'bil') { st.q = q.q || trova(q.id || 'Q3.15'); st.c = q.c || uni(st.q.sp.length); st.d = inclina(stato(st.q, st.c)); }
  if (e === 'moli') { st.R = q.R || rea(q.id || 'v-nh3'); st.N = q.N || 2; st.k = q.k || 0; }
  if (e === 'form') { st.F = q.F || form(q.id || 'f-NaCl'); st.sc = q.sc || st.F.el.map(function (x) { return (FORME[x].filter(function (z) { var p = K.parse(z[0]); return !p.q && Object.keys(p.atomi).length === 1; })[1] || FORME[x][0])[0]; }); st.c = q.c || uni(st.F.el.length + 1); st.d = inclina(stato(qForm(), st.c)); }
  comandi(); aggiorna();
 }
 function nomeEq(q) { return nudo(q) + (q.da ? '  (' + q.da + ')' : ''); }
 function contatori(q, mezzo) {
  cont = []; var nr = q.r.length, col = [h('div'), h('div')]; q.sp.forEach(function (f, i) { var des = i >= nr; if (!i || i === nr) col[+des].appendChild(h('p', { class: 'lb-nt', style: 'margin:0 0 2px', text: des ? 'Prodotti' : 'Reagenti' })); if (des && mezzo) { col[1].appendChild(h('p', { style: 'margin:8px 0;font-weight:600', text: '1 ' + B(f) + ', fisso' })); cont.push(null); return; } var k = L.contatore({ nome: B(f), aria: 'Coefficiente di ' + B(f) + (des ? ' nei prodotti' : ' nei reagenti'), min: mezzo ? 0.5 : 1, max: mezzo ? 9 : 30, passo: mezzo ? 0.5 : 1, val: st.c[i] ? val(st.c[i]) : null, testo: numero, onch: function (v) { quanti(i, v); } }); cont.push(k); col[+des].appendChild(k.el); }); return h('div', { class: 'lb-due' }, col);
 }
 function comandi() {
  boxC.innerHTML = ''; cur = {}; cont = []; bPasso = null; var f = st.fz, A = [], TT = 'Come si fa nel compito'; if (!f.exp) A.push(pE.el);
  if (st.e === 'bil') {
   if (!f.eq) {
    var tuo = h('input', { type: 'text', id: L.nuovoId(), placeholder: 'Fe + O2 = Fe2O3', autocomplete: 'off', spellcheck: 'false', style: 'flex:1;min-width:0' }), err = h('p', { class: 'lb-nt', role: 'status', style: 'margin:0' });
    var carica = function () { var q = leggi(tuo.value); if (q.errore) { err.textContent = q.errore; return; } vai('bil', { q: q }); };
    tuo.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); carica(); } }; var fuori = EQ.indexOf(st.q) < 0;
    A.push(L.menu({ nome: 'Equazione', opzioni: (fuori ? [['tua', nudo(st.q)]] : []).concat(GRUPPI.map(function (G) { return { gruppo: G.g, opzioni: G.l.map(function (q) { return [q.id, nomeEq(q)]; }) }; })), val: st.q.id, onch: function (v) { if (trova(v)) vai('bil', { id: v }); } }).el);
    A.push(h('div', { class: 'lb-campo' }, [h('label', { for: tuo.id, text: 'Scrivi la tua' }), tuo, L.pulsante('Carica', carica)]), err);
   }
   A.push(contatori(st.q)); if (!f.auto) { bPasso = L.pulsante('', prossimo, { classe: 'pri' }); A.push(h('div', { class: 'lb-riga' }, [bPasso, L.pulsante('Tutti 1', function () { mettiC(uni(st.q.sp.length)); }), f.eq ? null : L.pulsante('Un’altra', function () { var q; do { q = scegli(EQ, Math.random); } while (q === st.q); vai('bil', { q: q }); })])); }
  }
  if (st.e === 'moli') {
   if (!f.rea) A.push(L.menu({ nome: 'Reazione', opzioni: REA.map(function (q) { return [q.id, conFasi(q, true) + (q.da ? '  (' + q.da + ')' : '')]; }), val: st.R.id, onch: function (v) { vai('moli', { id: v, N: st.N }); } }).el);
   A.push(L.cursore({ nome: 'Quante volte può avvenire', min: 1, max: 4, passo: 1, val: st.N, testo: String, onch: function (v) { st.N = v; st.k = Math.min(Math.round(st.k), v); st.corre = false; cur.k.limiti(0, v); cur.k.metti(st.k); aggiorna(); } }).el); cur.k = L.cursore({ nome: 'Volte che è avvenuta', min: 0, max: st.N, passo: 1, val: Math.round(st.k), testo: String, onch: function (v) { vaiK(v); } }); A.push(cur.k.el);
   A.push(h('p', { class: 'lb-nt', text: 'Una volta = tante moli quanti sono i coefficienti. Ogni molecola disegnata vale 1 mol.' }));
  }
  if (st.e === 'form') {
   if (!f.form) A.push(L.menu({ nome: 'Composto', opzioni: FORM.map(function (F) { return [F.id, B(F.f) + ' ' + F.nome]; }), val: st.F.id, onch: function (v) { vai('form', { id: v }); } }).el);
   st.F.el.forEach(function (e, i) { A.push(L.scelta({ nome: K.NOME_EL[e] ? K.NOME_EL[e].charAt(0).toUpperCase() + K.NOME_EL[e].slice(1) + ', in che forma?' : e, opzioni: FORME[e].map(function (z) { return [z[0], B(z[0]) + (z[1] === 'aq' ? '' : '(' + z[1] + ')')]; }), val: st.sc[i], onch: function (v) { st.sc[i] = v; st.qf = null; comandi(); aggiorna(); muovi(st.c); } }).el); });
   A.push(contatori(qForm(), true)); if (!f.auto) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Mostra la soluzione', mostraForm, { classe: 'pri' })]));
  }
  if (A.length) boxC.appendChild(L.gruppo(null, A)); if (f.metodo) return; boxC.appendChild(L.gruppo(TT, [metodoEl], st.e === 'form' ? { chiuso: true } : {}));
  boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: {
   bil: 'Sui piatti ci sono le molecole che hai messo; sotto, gli stessi atomi contati <b>uno per uno</b>, a sinistra i reagenti e a destra i prodotti. I cerchi tratteggiati sono gli atomi che mancano. L’asta sta in piano solo quando le <b>masse</b> sono uguali, ma con gli ioni non basta: deve tornare anche la <b>carica</b>. I disegni servono a contare: un sale vero è un cristallo, non una molecola.',
   moli: 'Il recipiente ha il pistone libero, quindi il gas si prende il volume che gli serve: a T e P costanti il volume è proporzionale alle <b>moli di gas</b>, solidi e liquidi non contano. La bilancia sotto segna sempre la <b>stessa massa</b>.',
   form: 'La reazione di formazione è una definizione precisa: <b>1 mole</b> di composto, dagli <b>elementi</b>, ognuno nella forma in cui si trova a 25 °C e 1 bar. Per questo si accettano le frazioni.' }[st.e] })], { chiuso: true }));
 }
 function mostraForm() { st.sc = st.F.r.slice(); st.qf = null; st.c = uni(st.F.el.length + 1); comandi(); mettiC(st.F.c.concat([K.fr(1)])); }

 /* ----- modi ----- */
 function prepara(e, q, f) { return function () { st.fz = f; f.exp = 1; f.metodo = 1; vai(e, q); }; }
 function bilancio(bene) { return function () { var s = stato(st.q, st.c); return { ok: s.minima, testo: s.minima ? bene : avviso(st.q, s)[0] + '.' }; }; }
 var SFIDE = [
  { nome: 'Alluminio e acido', testo: 'Bilancia <b>Al + HCl → AlCl₃ + H₂</b> (quesito 3.15).', prepara: prepara('bil', { id: 'Q3.15' }, { eq: 1, auto: 1 }), verifica: bilancio('Somma dei coefficienti 13, la risposta del quesito.'), aiuto: 'Prima Al, poi Cl, H per ultimo. Se esce 3/2, raddoppia tutto.', mostra: risolvi, spiega: 'Cl arriva a gruppi di 3 e H se ne va a gruppi di 2: servono 6 HCl.' },
  { nome: 'Gli atomi non bastano', testo: 'Con <b>Cu + Ag⁺ → Cu²⁺ + Ag</b> gli atomi tornano già. Bilanciala davvero.', prepara: prepara('bil', { id: 'Q3.17' }, { eq: 1, auto: 1 }), verifica: bilancio('Carica +2 da tutte e due le parti.'), aiuto: 'Guarda la riga della carica: +1 a sinistra e +2 a destra.', mostra: risolvi, spiega: 'Cu perde 2 elettroni e ogni Ag⁺ ne prende 1: Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag.' },
  { nome: 'Doppio scambio', testo: 'Bilancia <b>Al₂(SO₄)₃ + Ca(OH)₂ → Al(OH)₃ + CaSO₄</b> (slide 9, p. 10).', prepara: prepara('bil', { id: '10d' }, { eq: 1, auto: 1 }), verifica: bilancio('Bilanciata.'), aiuto: 'Parti dalla formula più grande e tratta SO₄ e OH come pezzi interi.', mostra: risolvi, spiega: '1 Al₂(SO₄)₃ porta 2 Al e 3 SO₄, quindi 2 Al(OH)₃ e 3 CaSO₄; per il calcio servono 3 Ca(OH)₂.' },
  { nome: 'Quando esce una frazione', testo: 'Bilancia la combustione del <b>benzene</b> con i coefficienti interi più piccoli (slide 9, p. 50).', prepara: prepara('bil', { id: 'c6h6' }, { eq: 1, auto: 1 }), verifica: bilancio('2, 15, 12 e 6.'), aiuto: 'Con 1 C₆H₆ escono 6 CO₂ e 3 H₂O, cioè 15 O: ma O₂ ne porta 2 per volta.', mostra: risolvi, spiega: 'Con 1 benzene servono 15/2 O₂: si raddoppia tutto, 2 C₆H₆ + 15 O₂ → 12 CO₂ + 6 H₂O.' },
  { nome: 'Dal compito', testo: 'Bilancia la reazione dell’<b>idrazina</b>: NH₃ + NaClO → N₂H₄ + NaCl + H₂O (problema 3.1).', prepara: prepara('bil', { id: 'P3.1' }, { eq: 1, auto: 1 }), verifica: bilancio('Adesso si può passare alle moli.'), aiuto: 'Na, Cl e O sono già a posto: guarda N.', mostra: risolvi, spiega: 'N₂H₄ ha 2 N, quindi 2 NH₃; gli H sono 6 = 4 + 2.' },
  { nome: 'Volume dimezzato', testo: 'Trova una reazione che, a T e P costanti, porta il gas a <b>metà del volume</b>, e falla avvenire tutta.', prepara: prepara('moli', { id: 'Q3.8', N: 2 }, {}), verifica: function () { var q = st.R, v = q.rap ? val(q.rap) : null, fatta = Math.round(st.k) === st.N; return { ok: v === 0.5 && fatta, testo: v === null ? 'Qui il gas c’è solo da una parte.' : v !== 0.5 ? 'Qui il volume finale è ' + rapporto(q.rap) + ' volte quello iniziale.' : !fatta ? 'È la reazione giusta: adesso falla avvenire fino in fondo.' : 'Da ' + q.ni + ' a ' + q.nf + ' mol di gas per volta.' }; }, aiuto: 'Conta solo i gas: ne deve restare la metà.', mostra: function () { vai('moli', { id: 'v-nh3', N: 2 }); vaiK(2); }, spiega: 'N₂ + 3 H₂ → 2 NH₃: 4 mol di gas diventano 2. La massa intanto non cambia.' },
  { nome: 'Formazione dell’ammoniaca', testo: 'Scrivi la <b>reazione di formazione</b> di NH₃.', prepara: prepara('form', { id: 'f-NH3' }, { form: 1, auto: 1 }), verifica: function () { var j = giudizioForm(st.F, st.sc, st.c); return { ok: j.ok, testo: j.testo }; }, aiuto: 'Una sola mole di NH₃: gli elementi sono N₂ e H₂, quindi servono frazioni.', mostra: mostraForm, spiega: '½ N₂ + 3/2 H₂ → NH₃. Con N₂ + 3 H₂ → 2 NH₃ se ne formano 2 moli: è bilanciata, ma non è la reazione di formazione.' },
  { nome: 'Servono gli elettroni', testo: 'Bilancia <b>Ag + HNO₃ → AgNO₃ + NO + H₂O</b> (slide 9, p. 24).', prepara: prepara('bil', { id: 'ag' }, { eq: 1, auto: 1 }), verifica: bilancio('3 elettroni ceduti e 3 acquistati.'), aiuto: 'N passa da +5 a +2 e prende 3 elettroni, ogni Ag ne cede 1: 3 Ag per ogni NO. Poi conta tutti gli N.', mostra: risolvi, spiega: 'Un HNO₃ diventa NO e altri 3 restano come nitrato con l’argento: in tutto 4 HNO₃.' }
 ];
 var modi = L.guida(Bn, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = false; st.fz = {}; st.tipo = ''; }, esplora: function () { vai('bil', { id: 'Q3.15' }); },
  copri: function (q) { st.cop = true; st.tipo = q.tipo; st.fz = { exp: 1, metodo: 1 }; vai(q.e, { q: q.q, R: q.q, F: q.F, N: 2, sc: q.F ? q.F.r.slice() : null }); boxC.innerHTML = ''; S.ridisegna(); },
  scopri: function (q) { st.cop = false; if (q.e === 'moli') { S.animabile(true); aggiorna(); vaiK(st.N); } else if (q.e === 'form') mettiC(st.F.c.concat([K.fr(1)])); else risolvi(); } });
 Bn.dx.appendChild(boxC); if (dati && trova(dati)) vai('bil', { id: dati }); else if (dati && rea(dati)) vai('moli', { id: dati }); else if (dati && form(dati)) vai('form', { id: dati }); else vai('bil', { id: 'Q3.15' });
 return { S: S, st: st, B: Bn };
}
g.B3LAB = g.B3LAB || {};
g.B3LAB.bilancia = { mount: mount, _core: { GRUPPI: GRUPPI, EQ: EQ, trova: trova, equazione: equazione, righe: righe, soluzione: soluzione, stato: stato, cambi: cambi, redox: redox, metodo: metodo, testoPasso: testoPasso, scrivi: scrivi, interi: interi, leggi: leggi, REA: REA, rea: rea, conFasi: conFasi, dopo: dopo, rapporto: rapporto, metodoGas: metodoGas, FORME: FORME, FORM: FORM, form: form, leggiCoef: leggiCoef, formazione: formazione, giudizioForm: giudizioForm, metodoForm: metodoForm, TIPI: TIPI, domanda: domanda, NESSUNA: NESSUNA, COPPIE: COPPIE, motivo: motivo } };
if (typeof module !== 'undefined') module.exports = g.B3LAB.bilancia;
})(typeof window !== 'undefined' ? window : globalThis);
