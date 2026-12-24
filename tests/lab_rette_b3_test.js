/* Test del laboratorio "Rette e piani" (materie/algebra/b3/lab_rette.js): posizioni, angoli, distanze e proiezioni rifatti in virgola mobile
 * con altre formule, figura controllata oggetto per oggetto, domande rilette dal testo, conti scritti ricalcolati, sfide provate. */
var T = require('../materie/algebra/b3/lab_rette.js')._core, C = AlgCore, CS = require('./conti_scritti.js'), S3 = AlgSpazio, fs = require('fs'), path = require('path');
var ok = 0, ko = 0; function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function n(v) { return v.map(C.toNum); } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function nor(a) { return Math.sqrt(dot(a, a)); }
function cro(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function men(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function piu(a, b, k) { return [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]; }
function vic(a, b, e) { return Array.isArray(a) ? a.length === b.length && a.every(function (x, i) { return Math.abs(x - b[i]) < (e || 1e-9) * (1 + Math.abs(b[i])); }) : Math.abs(a - b) < (e || 1e-9) * (1 + Math.abs(b)); }
function caso(m) { return [0, 1, 2].map(function () { return Math.floor(Math.random() * (2 * m + 1)) - m; }); } function casoNZ(m) { var v; do v = caso(m); while (!nor(v)); return v; }
function par(a, b) { return nor(cro(a, b)) < 1e-9 * (1 + nor(a) * nor(b)); } function rad(a) { return Math.sqrt(C.toNum(a.sq)); } function gr(x) { return x * 180 / Math.PI; }
function acos(x) { return Math.acos(Math.max(-1, Math.min(1, x))); }

/* ---- conti di riferimento, tutti in virgola mobile e con formule diverse da quelle del codice */
var RIF = {
 rr: function (r, s) { var x = cro(r.v, s.v), w = men(s.P, r.P), p = par(r.v, s.v), k = { ang: gr(acos(Math.abs(dot(r.v, s.v)) / nor(r.v) / nor(s.v))) }; k.d = p ? nor(cro(w, r.v)) / nor(r.v) : Math.abs(dot(w, x)) / nor(x); k.tipo = p ? (k.d < 1e-9 ? 'coincidenti' : 'parallele') : k.d < 1e-9 ? 'incidenti' : 'sghembe'; return k; },
 rp: function (r, p) { var a = dot(p.n, r.v), b = dot(p.n, r.P) - p.d; return { tipo: Math.abs(a) > 1e-9 ? 'incidente' : Math.abs(b) < 1e-9 ? 'contenuta' : 'parallela', X: Math.abs(a) > 1e-9 ? piu(r.P, r.v, -b / a) : null, d: Math.abs(a) > 1e-9 ? 0 : Math.abs(b) / nor(p.n), ang: 90 - gr(acos(Math.abs(a) / nor(p.n) / nor(r.v))) }; },
 pp: function (p, q) { var x = par(p.n, q.n), e = x ? dot(q.n, p.n) / dot(p.n, p.n) : 0; return { tipo: !x ? 'incidenti' : Math.abs(q.d - e * p.d) < 1e-9 ? 'coincidenti' : 'paralleli', d: x ? Math.abs(q.d / e - p.d) / nor(p.n) : 0, ang: gr(acos(Math.abs(dot(p.n, q.n)) / nor(p.n) / nor(q.n))) }; },
 Pr: function (P, r) { return { d: nor(cro(men(P, r.P), r.v)) / nor(r.v) }; }, Pp: function (P, p) { return { d: Math.abs(dot(p.n, P) - p.d) / nor(p.n) }; }
};
function nr(r) { return { P: n(r.P), v: n(r.v) }; } function np(p) { return { n: n(p.n), d: C.toNum(p.d) }; }
function suR(X, r) { return nor(cro(men(X, r.P), r.v)) < 1e-7 * (1 + nor(X)) * nor(r.v); } function suP(X, p) { return Math.abs(dot(p.n, X) - p.d) < 1e-7 * (1 + nor(X)) * nor(p.n); }
function rettaCaso() { return C.retta(C.V(caso(3)), C.V(casoNZ(3))); } function pianoCaso() { return C.piano(C.V(casoNZ(3)), C.Q(caso(5)[0])); }
/* configurazione a caso, con i casi speciali frequenti quanto basta */
function confCaso(c) {
 var d = { cfg: c }, z = Math.random(); if (c !== 'pp' && c !== 'Pp') d.r = rettaCaso(); if (c !== 'rr' && c !== 'Pr') d.p = pianoCaso(); if (c[0] === 'P') d.P = C.V(caso(4));
 if (c === 'rr') { d.s = rettaCaso(); if (z < 0.2) d.s = C.retta(d.s.P, C.vscale(-2, d.r.v)); else if (z < 0.3) d.s = C.retta(C.vadd(d.r.P, d.r.v), C.vscale(3, d.r.v)); else if (z < 0.6) d.s = C.retta(C.vadd(d.r.P, C.vscale('1/2', d.r.v)), d.s.v); }
 if (c === 'rp' && z < 0.4) { var N = C.nucleo([d.p.n]), v = C.vadd(N[0], C.vscale(2, N[1])); d.r = C.retta(z < 0.2 ? C.proiettaSuPiano(d.r.P, d.p) : d.r.P, C.primitivo(v)); }
 if (c === 'pp') { d.q = pianoCaso(); if (z < 0.15) d.q = C.piano(C.vscale(-2, d.p.n), C.add(d.p.d, 1)); else if (z < 0.3) d.q = C.piano(C.vscale(3, d.p.n), C.mul(3, d.p.d)); }
 if (c === 'Pr' && z < 0.1) d.P = C.vadd(d.r.P, d.r.v); if (c === 'Pp' && z < 0.1) d.P = C.proiettaSuPiano(d.P, d.p); return d;
}
function rif(d) { return d.cfg === 'rr' ? RIF.rr(nr(d.r), nr(d.s)) : d.cfg === 'rp' ? RIF.rp(nr(d.r), np(d.p)) : d.cfg === 'pp' ? RIF.pp(np(d.p), np(d.q)) : d.cfg === 'Pr' ? RIF.Pr(n(d.P), nr(d.r)) : RIF.Pp(n(d.P), np(d.p)); }

/* ---- rapporti */
['rr', 'rp', 'pp', 'Pr', 'Pp'].forEach(function (c) {
 var male = 0, casi = {}, i; for (i = 0; i < 1500; i++) {
  var d = confCaso(c), k = T.rapporto(d), R = rif(d), e = 0; casi[k.tipo] = 1; if (R.tipo && k.tipo !== R.tipo) e++; if (!vic(Math.sqrt(C.toNum(k.dist2)), R.d, 1e-7)) e++; if (k.ang && !vic(k.ang.gradi, R.ang, 1e-5)) e++;
  if (k.X && c === 'rr' && !(suR(n(k.X), nr(d.r)) && suR(n(k.X), nr(d.s)))) e++; if (k.X && c === 'rp' && (!vic(n(k.X), R.X, 1e-7) || !suR(n(k.X), nr(d.r)) || !suP(n(k.X), np(d.p)))) e++;
  if (k.retta) { var u = nr(k.retta); [0, 1, -2].forEach(function (l) { var X = piu(u.P, u.v, l); if (!suP(X, np(d.p)) || !suP(X, np(d.q))) e++; }); if (!nor(u.v)) e++; }
  if (k.piedi) { var a = n(k.piedi[0]), b = n(k.piedi[1]); if (!vic(nor(men(a, b)), R.d, 1e-7)) e++; }
  if (k.H) { var H = n(k.H); if (c === 'Pr' ? !suR(H, nr(d.r)) || Math.abs(dot(men(n(d.P), H), n(d.r.v))) > 1e-7 : !suP(H, np(d.p)) || !par(men(n(d.P), H), n(d.p.n)) && nor(men(n(d.P), H)) > 1e-7) e++; }
  (k.vera || []).forEach(function (v) { if (!nor(n(v[1]))) e++; }); if (e) male++;
 }
 t('rapporto ' + c + ': posizione, punto comune, angolo, distanza', male === 0, male + ' errori su 1500, casi: ' + Object.keys(casi).join(', '));
});

/* ---- forme: cambiando il modo di scriverlo l'oggetto resta lo stesso */
(function () {
 var male = 0, i; for (i = 0; i < 600; i++) {
  var o = Math.random() < 0.5 ? { k: 'retta', forma: 'pd', a: C.V(caso(3)), b: C.V(casoNZ(3)) } : { k: 'piano', forma: 'eq', e: pianoCaso() }, z = T.valuta(o), F = o.k === 'retta' ? ['2p', 'cart', 'pd'] : ['pn', '3p', 'eq'];
  F.forEach(function (f) { o = T.inForma(o, f); var y = T.valuta(o); if (y.err || o.forma !== f) { male++; return; } if (z.r) { var a = nr(z.r), b = nr(y.r); if (!par(a.v, b.v) || !suR(b.P, a)) male++; } else { var p = np(z.p), q = np(y.p); if (!par(p.n, q.n) || RIF.pp(p, q).tipo !== 'coincidenti') male++; } });
 }
 t('cambiare forma non cambia retta o piano', male === 0, male);
 t('errori detti a parole', /nullo/.test(T.valuta(T.R0('pd', ['1', '2', '3'], ['0', '0', '0'])).err) && /distinti/.test(T.valuta(T.R0('2p', ['1', '2', '3'], ['1', '2', '3'])).err) && /paralleli/.test(T.valuta(T.R0('cart', 'x + y = 1', '2x + 2y = 5')).err) && /allineati/.test(T.valuta(T.P0('3p', ['0', '0', '0'], ['1', '1', '1'], ['2', '2', '2'])).err) && /nulla/.test(T.valuta(T.P0('pn', ['0', '0', '0'], ['0', '0', '0'])).err));
})();

/* ---- figura */
(function () {
 var male = {}, prov = 0; function e(x) { male[x] = (male[x] || 0) + 1; }
 ['rr', 'rp', 'pp', 'Pr', 'Pp'].forEach(function (c) { for (var i = 0; i < 400; i++) {
  var d = confCaso(c), k = T.rapporto(d), R = rif(d), E = T.grandezza(d, k), F = T.figura(d, k, T.TUTTO[c], E); prov++;
  F.forEach(function (o) {
   if (o.t === 'piano') { var p = np(o.s === 'π_2' ? d.q : d.p); if (RIF.pp({ n: o.n, d: o.d }, p).tipo !== 'coincidenti') e('piano'); }
   if (o.t === 'retta' && o.s === 'r' && c !== 'pp') { if (!par(o.v, n(d.r.v)) || !suR(o.p, nr(d.r))) e('retta'); }
   if (o.t === 'angolo') { var g = gr(acos(dot(o.u, o.w) / nor(o.u) / nor(o.w))); if (!vic(g, R.ang, 1e-5)) e('angolo ' + c); if (c === 'rr' && !(par(o.u, n(d.r.v)) && par(o.w, n(d.s.v)))) e('lati'); if (c === 'rp' && (!par(o.u, n(d.r.v)) || Math.abs(dot(o.w, n(d.p.n))) > 1e-6)) e('lati rp'); if (c === 'pp' && (Math.abs(dot(o.u, n(d.p.n))) > 1e-6 || Math.abs(dot(o.w, n(d.q.n))) > 1e-6 || Math.abs(dot(o.u, n(k.retta.v))) > 1e-6)) e('lati pp'); if (!suP(o.o, c === 'rr' ? { n: cro(n(d.r.v), n(d.s.v)), d: dot(cro(n(d.r.v), n(d.s.v)), n(d.r.P)) } : np(d.p))) e('vertice'); }
   if (o.t === 'retto' && Math.abs(dot(o.u, o.w)) > 1e-6 * nor(o.u) * nor(o.w)) e('retto ' + c);
   if (o.id === 'dist') { if (!vic(nor(men(o.a, o.b)), R.d, 1e-6)) e('distanza ' + c); if (R.d > 1e-9 && !vic(CS.valore(o.s.split(/[=≈] /)[1].replace(/−/g, '-')), R.d, /≈/.test(o.s) ? 0.006 : 1e-6)) e('scritta distanza'); }
   if (o.t === 'vettore' && /^n/.test(o.s)) { var q = np(o.s === 'n_2' ? d.q : d.p); if (!par(o.v, q.n) || dot(o.v, q.n) <= 0 || !suP(o.a, q)) e('normale'); }
   if (o.t === 'vettore' && /^v/.test(o.s)) { var r = nr(o.s === 'v_s' ? d.s : d.r); if (!vic(o.v, r.v) || !suR(o.a, r)) e('direttore'); }
  });
 } });
 t('figura: piani, rette, angoli, angoli retti, distanze, normali al posto giusto', !Object.keys(male).length, prov + ' figure' + (Object.keys(male).length ? ' ' + JSON.stringify(male) : ''));
})();

/* ---- passaggi guidati */
var ATT = {
 angrr: function (d) { var a = n(d.r.v), b = n(d.s.v), c = Math.abs(dot(a, b)) / nor(a) / nor(b); return [dot(a, b), nor(a) * nor(b), c, gr(acos(c))]; },
 angpp: function (d) { var a = n(d.p.n), b = n(d.q.n), c = Math.abs(dot(a, b)) / nor(a) / nor(b); return [dot(a, b), nor(a) * nor(b), c, gr(acos(c))]; },
 angrp: function (d) { var a = n(d.r.v), b = n(d.p.n), c = Math.abs(dot(a, b)) / nor(a) / nor(b); return [dot(a, b), nor(a) * nor(b), c, 90 - gr(acos(c))]; }
};
function leggi(x) { var a = x.att; return x.forma === 'radicale' ? rad(a) : x.forma === 'vettore' || x.forma === 'direzione' ? n(a) : x.forma === 'numero' ? C.toNum(a) : x.forma === 'piano' ? np(a) : x.forma === 'retta' ? nr(a) : null; }
function datiCaso(calc) {
 var c = T.confDi(calc), d = confCaso(c), A, B, D; if (calc === 'piano3') { do { A = caso(3); B = caso(3); D = caso(3); } while (nor(cro(men(B, A), men(D, A))) < 0.5); d = { cfg: c, punti: [A, B, D].map(C.V) }; } if (calc === 'cart') { do { A = caso(4); B = caso(4); } while (!nor(men(A, B))); d = { cfg: c, punti: [A, B].map(C.V) }; } return d;
}
T.CALC.forEach(function (g) { g[2].forEach(function (x) {
 var calc = x[0], male = [], passi = 0, prov = 0, i; for (i = 0; i < 400; i++) {
  var d = datiCaso(calc), R = T.ricetta(calc, d), q = d.punti ? null : rif(d), tutto = ''; if (!R.length) male.push('vuota');
  R.forEach(function (p, j) {
   if (typeof p.r !== 'string' || !p.t || /undefined|NaN|\[object|null/.test(p.r + p.t)) male.push('testo ' + p.r); var u = CS.uguaglianze(p.r); prov += u.provate; if (u.male.length) male.push(u.male[0]); tutto += ' ' + CS.testo(p.r);
   if (!p.chiedi) return; passi++; var y = leggi(p.chiedi), et = p.chiedi.etichetta, P = d.P && n(d.P), giusto = true;
   if (ATT[calc]) giusto = vic(y, ATT[calc](d)[j], j === 3 ? 1e-5 : 1e-6);
   else if (calc === 'rr') giusto = et === 'd' ? vic(y, q.d, 1e-7) : et === 'X' ? suR(y, nr(d.r)) && suR(y, nr(d.s)) : true;
   else if (calc === 'rp') giusto = et === 'd' ? vic(y, q.d, 1e-7) : et === 'X' ? vic(y, q.X, 1e-7) : et === 'λ' ? vic(piu(n(d.r.P), n(d.r.v), y), q.X, 1e-7) : vic(y, dot(n(d.p.n), n(d.r.v)));
   else if (calc === 'pp') giusto = et === 'direttore' ? Math.abs(dot(y, n(d.p.n))) + Math.abs(dot(y, n(d.q.n))) < 1e-9 && nor(y) > 0 : suP(y, np(d.p)) && suP(y, np(d.q));
   else if (calc === 'projr') { var r = nr(d.r), l = dot(men(P, r.P), r.v) / dot(r.v, r.v); giusto = et === 'λ' ? vic(y, l) : et === 'R' ? vic(y, piu(r.P, r.v, l), 1e-7) : et === 'distanza' ? vic(y, q.d, 1e-7) : et === 'P − P₀' ? vic(y, men(P, r.P)) : /⟨/.test(et) ? vic(y, dot(men(P, r.P), r.v)) : false; }
   else if (calc === 'projp') { var w = np(d.p), sc = dot(w.n, P) - w.d, la = sc / dot(w.n, w.n); giusto = et === '⟨n, P⟩' ? vic(y, dot(w.n, P)) : et === '⟨n, P⟩ − d' ? vic(y, sc) : et === 'λ' ? vic(y, la) : et === 'H' ? vic(y, piu(P, w.n, -la), 1e-7) : vic(y, q.d, 1e-7); }
   else if (calc === 'piano3') { var Q = d.punti.map(n); giusto = p.chiedi.forma === 'piano' ? Q.every(function (X) { return suP(X, y); }) : et === 'n' ? Math.abs(dot(y, men(Q[1], Q[0]))) + Math.abs(dot(y, men(Q[2], Q[0]))) < 1e-9 && nor(y) > 0 : vic(y, men(Q[1], Q[0])); }
   else if (calc === 'pianopr') giusto = p.chiedi.forma === 'piano' ? suP(P, y) && suP(n(d.r.P), y) && suP(piu(n(d.r.P), n(d.r.v), 1), y) : et === 'v' ? par(y, n(d.r.v)) : Math.abs(dot(y, n(d.r.v))) + Math.abs(dot(y, men(P, n(d.r.P)))) < 1e-9 && nor(y) > 0;
   else if (calc === 'pianoort') giusto = p.chiedi.forma === 'piano' ? suP(P, y) && par(y.n, n(d.r.v)) : et === 'd' ? vic(y, dot(P, n(d.r.v))) : par(y, n(d.r.v));
   else if (calc === 'cart') { var A = n(d.punti[0]), B = n(d.punti[1]); giusto = p.chiedi.forma === 'retta' ? suR(A, y) && suR(B, y) : par(y, men(A, B)); }
   if (!giusto) male.push(calc + ' ' + et);
  });
  if (calc === 'rr' || calc === 'pp') { var m = /(incidenti in|sghembe\. |sghembe |coincidenti|parallele|paralleli|si tagliano)/g, L = tutto.match(m) || [], ult = (L[L.length - 1] || tutto.slice(-20)).trim(); if (calc === 'rr' && !(q.tipo === 'incidenti' ? /sono incidenti in/ : q.tipo === 'sghembe' ? /: rette sghembe/ : q.tipo === 'parallele' ? /le rette sono parallele/ : /le rette sono coincidenti/).test(tutto)) male.push('conclusione ' + q.tipo + ': ' + ult); if (calc === 'pp' && !(q.tipo === 'incidenti' ? /si tagliano in una retta/ : q.tipo === 'paralleli' ? /i piani sono paralleli/ : /i piani sono coincidenti/).test(tutto)) male.push('conclusione pp'); }
  if (calc === 'rp' && !(q.tipo === 'incidente' ? /✓/ : q.tipo === 'parallela' ? /la retta è parallela al piano/ : /la retta è contenuta nel piano/).test(tutto)) male.push('conclusione rp');
 }
 t('guidato, ' + g[1].toLowerCase() + ', ' + x[1] + ': risposte e conti scritti', !male.length && prov > 200, passi + ' risposte, ' + prov + ' uguaglianze' + (male.length ? ', ' + male.length + ' errori: ' + male.slice(0, 3).join(' | ') : ''));
}); });

/* ---- domande a caso, rilette dal testo */
function leggiPiano(s) { s = s.replace(/−/g, '-').replace(/\s/g, '').split('='); var p = { n: [0, 0, 0], d: +s[1] }, m, re = /([+-]?)(\d*)([xyz])/g; while ((m = re.exec(s[0]))) p.n['xyz'.indexOf(m[3])] += (m[1] === '-' ? -1 : 1) * (m[2] === '' ? 1 : +m[2]); return p; }
function leggiV(s) { return s.replace(/−/g, '-').replace(/[()]/g, '').split(',').map(function (x) { var f = x.trim().split('/'); return f.length > 1 ? f[0] / f[1] : +f[0]; }); }
function leggiRetta(testo, nome) { var m = new RegExp(nome + ': (?:(\\([^)]*\\)) \\+ )?[λμ](\\([^)]*\\))').exec(testo); return { P: m[1] ? leggiV(m[1]) : [0, 0, 0], v: leggiV(m[2]) }; }
T.TIPI.forEach(function (tp) {
 var male = [], N = 1200, giuste = {}, i; for (i = 0; i < N; i++) {
  var d = T.domanda(tp[0]), x = d.testo, y = d.forma ? leggi(d) : null, k, P, r, p, Q; if (/undefined|NaN/.test(x + d.spiega)) male.push('testo'); if (d.opz) { giuste[d.ok] = 1; if (d.opz.some(function (o, j) { return d.opz.indexOf(o) !== j; }) || d.ok < 0) male.push('opzioni'); }
  if (/P = \(/.test(x)) P = leggiV(/P = (\([^)]*\))/.exec(x)[1]); if (/ r: |^r: /.test(x)) r = leggiRetta(x, 'r'); if (/π: /.test(x)) p = leggiPiano(/π: ([^.]*)\./.exec(x)[1]); Q = ['A', 'B', 'C'].map(function (c) { var m = new RegExp(c + ' = (\\([^)]*\\))').exec(x); return m ? leggiV(m[1]) : null; }).filter(Boolean);
  if (tp[0] === 'pos2r') { k = RIF.rr(r, leggiRetta(x, 's')); if (d.opz[d.ok] !== k.tipo) male.push(x); } if (tp[0] === 'rp') { k = RIF.rp(r, p); if (['incidente', 'parallela', 'contenuta'][d.ok] !== k.tipo) male.push(x); if (!!d.poi !== (k.tipo === 'incidente') || d.poi && !vic(n(d.poi.att), k.X, 1e-7)) male.push('punto'); }
  if (tp[0] === 'projr' && (!suR(y, r) || Math.abs(dot(men(P, y), r.v)) > 1e-7)) male.push(x); if (tp[0] === 'projp' && (!suP(y, p) || !par(men(P, y), p.n))) male.push(x); if (tp[0] === 'distp' && !vic(y, RIF.Pp(P, p).d, 1e-7)) male.push(x);
  if (tp[0] === 'piano3' && (Q.length !== 3 || !Q.every(function (X) { return suP(X, y); }) || !nor(y.n))) male.push(x); if (tp[0] === 'cart' && (Q.length !== 2 || !suR(Q[0], y) || !suR(Q[1], y))) male.push(x);
  if (tp[0] === 'angpp') { var a = leggiPiano(/π₁: (.*?) e π₂/.exec(x)[1]), b = leggiPiano(/π₂: (.*?) \(/.exec(x)[1]); if (Math.abs(parseInt(d.opz[d.ok], 10) - RIF.pp(a, b).ang) > 1e-5) male.push(x); }
  if (!AtlasAlgB3.tools.some(function (q) { return q.id === d.tool; })) male.push('tool'); var u = CS.uguaglianze(d.spiega); if (u.male.length) male.push(u.male[0]); if (!d.spiega) male.push('spiegazione');
 }
 t('domande «' + tp[1] + '»: risposta giusta rifatta dal testo', !male.length && (!Object.keys(giuste).length || Object.keys(giuste).length > 1), N + ' provate, ' + male.length + ' errori' + (male.length ? ': ' + male.slice(0, 2).join(' | ') : ''));
});

/* ---- sfide */
T.SFIDE.forEach(function (s) {
 function prova(o) { var d = T.datiSfida(s.da), z = T.datiSfida(o), x; d.cfg = s.cfg; for (x in z) d[x] = z[x]; return s.prova(d, T.rapporto(d)); } var r0 = prova({}), r1 = prova(s.vai);
 t('sfida «' + s.nome + '»: non riesce in partenza, riesce con la soluzione', !r0[0] && r0[1].length > 5 && r1[0] === true && AtlasAlgB3.tools.some(function (q) { return q.id === s.tool; }), r0[1]);
 /* si muovono solo i pezzi annunciati */
 var fermi = []; ['r', 's', 'p', 'q'].forEach(function (x) { if (!s.vai[x]) return; ['a', 'b', 'c'].forEach(function (y) { if (s.da[x][y] && JSON.stringify(s.da[x][y].map(C.str)) !== JSON.stringify(s.vai[x][y].map(C.str)) && s.muovi.indexOf(x + '.' + y) < 0) fermi.push(x + '.' + y); }); }); t('  la soluzione si raggiunge con le maniglie', !fermi.length, s.muovi.join(' '));
});

/* ---- esercizi: stesso risultato delle risposte del sito */
var B3; globalThis.SITO = { blocco: function (b) { B3 = b; } }; eval(fs.readFileSync(path.join(__dirname, '../materie/algebra/b3/dati.js'), 'utf8'));
function giusta(id) { var q = B3.quesiti[id]; return q.o[q.a].replace(/^.\) /, ''); }
var FV = AlgBanco.fv, SP = function (R) { return C.strPiano(C.normalizzaPiano(R.trovato)); }, g1 = function (x) { return (Math.round(x * 10) / 10 + '').replace('.', ',') + '°'; };
var casi = {
 'S3.3c': function (d, k, R) { return R.piani.map(function (p) { return C.strPiano(p); }).join(' e '); }, 'S3.3d': function (d, k) { return k.tipo === 'sghembe' ? 'No' : 'Sì'; }, 'S3.4': function (d, k, R) { return SP(R); }, 'S4.1e': function (d, k, R) { return SP(R); },
 'S4.1c': function (d, k) { return 'arccos(7/√74) ≈ ' + g1(k.ang.gradi); }, 'S4.2a': function (d, k) { return 'arccos(1/√574) ≈ ' + g1(k.ang.gradi); }, 'S4.2b': function (d, k) { return 'arcsin(6/(7√14)) ≈ ' + g1(k.ang.gradi); },
 'S4.3': function (d, k) { return 'Non è contenuta; lo interseca in ' + FV(k.X); }, 'S4.4a': function (d, k) { return FV(k.H); }, C2: function (d, k) { return g1(k.ang.gradi); }, Q1: function (d, k) { return k.tipo + ' nel punto ' + FV(k.X); }, Q3: function (d, k) { return 'la retta è ' + k.tipo + ' al piano e non lo tocca'; }, Q4: function (d, k) { return C.strSqrt(k.dist2); }, Q9: function (d, k) { return k.tipo + ', a distanza ' + C.strSqrt(k.dist2); }
};
T.ESERCIZI.forEach(function (e) {
 var d = T.datiDi(e), k = T.rapporto(d), R = T.ricetta(e.calc, d), m, id = 'b3-' + e.id;
 if (casi[e.id]) t('esercizio ' + e.id + ' = risposta del sito', giusta(id) === casi[e.id](d, k, R), casi[e.id](d, k, R));
 else if ((m = /v(\d)$/.exec(e.id))) { var x = C.parseVettore(giusta('ex-P1-20260218v' + m[1] + '-3').replace('R = ', '').replace('−', '-'), 3); t('esercizio ' + e.id + ' = soluzione del compitino', C.veq(x, k.H), FV(k.H)); }
 else if (e.id === 'S3.3e') t('esercizio S3.3e: non parallele', /^No/.test(giusta(id)) && k.tipo === 'sghembe', k.tipo); else if (e.id === 'C5') t('esercizio C5: la retta (2 − t, 1, t) sta nei tre piani', /\(2 − t, 1, t\)/.test(giusta(id)) && [0, 1, -3].every(function (z) { return suR([2 - z, 1, z], nr(k.retta)); }), FV(k.retta.P) + ' + λ' + FV(k.retta.v)); else t('esercizio ' + e.id + ' ha un controllo', false);
});
t('S4.2b: la retta C sta nei due piani 4x + 3y − z = 2 e −2x + z = 3', (function () { var r = nr(T.datiDi(T.ESERCIZI.filter(function (e) { return e.id === 'S4.2b'; })[0]).r); return [0, 1, 2].every(function (l) { var X = piu(r.P, r.v, l); return vic(4 * X[0] + 3 * X[1] - X[2], 2) && vic(-2 * X[0] + X[2], 3); }); })());
t('compitino: le equazioni x = y = 2z danno il direttore (2, 2, 1)', T.ESERCIZI.filter(function (e) { return /2026/.test(e.id); }).every(function (e) { var r = nr(T.datiDi(e).r); return par(r.v, [2, 2, 1]) && nor(r.P) === 0; }));
console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exit(ko ? 1 : 0);
