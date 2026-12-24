/* Lab.sciame(o): particelle che si muovono in un recipiente (gas) o in un liquido, con conversioni che conservano il conto.
 * o = { specie: {nome: {m: massa molare, r: raggio}}, rnd: generatore 0..1 (facoltativo, per i test) }
 * W.p = [{sp, x, y, vx, vy, a, w, r, eta}]; W.lampi = [{x, y, t}] (dove è avvenuta una conversione).
 * Il numero di particelle lo decide chi usa lo sciame (in proporzione alle moli): qui dentro nessuna chimica, solo moto.
 * W.urto = function(p, 'sx'|'dx'|'su'|'giu', velocità contro la parete), se c'è, viene chiamata a ogni urto con le pareti.
 * In un gas la velocità media è proporzionale a √(T/M), come nella teoria cinetica. Provato in tests/lab_test.js. */
(function (g) {
'use strict';
var L = g.Lab || (typeof require !== 'undefined' ? require('./lab.js') : null);

function sciame(o) {
 var W = { p: [], lampi: [], T: 300, scala: o.scala || 95 }, rnd = o.rnd || Math.random;
 function gauss() { var u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); }
 function info(sp) { return o.specie[sp] || { m: 30, r: 8 }; }
 /* velocità tipica (unità della scena al secondo) di una specie alla temperatura T: ∝ √(T/M), 28 g/mol a 300 K = scala */
 W.vel = function (sp) { return W.scala * Math.sqrt(W.T / 300) * Math.sqrt(28 / info(sp).m); };
 function lancia(p) { var v = W.vel(p.sp) / Math.SQRT2; p.ux = gauss() * 0.8; p.uy = gauss() * 0.8; var n = Math.hypot(p.ux, p.uy); if (n < 0.35) { p.ux += 0.4; } p.vx = p.ux * v; p.vy = p.uy * v; }
 function nuova(sp, x, y) { var p = { sp: sp, x: x, y: y, a: rnd() * 6.28, w: (rnd() - 0.5) * 3, r: info(sp).r, eta: 0 }; lancia(p); return p; }
 W.nuova = nuova;
 W.svuota = function () { W.p = []; W.lampi = []; };
 W.conta = function (sp) { var n = 0; W.p.forEach(function (p) { if (p.sp === sp) n++; }); return n; };
 W.conti = function () { var c = {}; W.p.forEach(function (p) { c[p.sp] = (c[p.sp] || 0) + 1; }); return c; };
 function aCaso(B, r) { return [B.x0 + r + rnd() * Math.max(1, B.x1 - B.x0 - 2 * r), B.y0 + r + rnd() * Math.max(1, B.y1 - B.y0 - 2 * r)]; }
 W.aggiungi = function (sp, n, B, da) { for (var i = 0; i < n; i++) { var q = da ? [da[0] + (rnd() - 0.5) * (da[2] || 20), da[1] + (rnd() - 0.5) * (da[2] || 20)] : aCaso(B, info(sp).r); W.p.push(nuova(sp, q[0], q[1])); } };
 W.togli = function (sp, n) { var via = []; for (var i = W.p.length - 1; i >= 0 && via.length < n; i--) if (W.p[i].sp === sp) via.push(W.p.splice(i, 1)[0]); return via; };
 /* porta i conti a quelli voluti aggiungendo e togliendo il minimo */
 W.imposta = function (conti, B) { var c = W.conti(), k; for (k in c) if (!conti[k]) W.togli(k, c[k]); for (k in conti) { var d = conti[k] - (c[k] || 0); if (d > 0) W.aggiungi(k, d, B); else if (d < 0) W.togli(k, -d); } };
 /* sposta tutti dal riquadro A al riquadro B in proporzione (recipiente ridisegnato con altre misure) */
 W.riporta = function (A, B) { var fx = (B.x1 - B.x0) / Math.max(1e-9, A.x1 - A.x0), fy = (B.y1 - B.y0) / Math.max(1e-9, A.y1 - A.y0); W.p.forEach(function (p) { p.x = B.x0 + (p.x - A.x0) * fx; p.y = B.y0 + (p.y - A.y0) * fy; }); };
 /* una conversione: consuma {sp: n} vicini tra loro e mette {sp: n} al loro posto. Se non ci sono abbastanza particelle non fa nulla e dice false. */
 W.converti = function (da, a, B, dove) {
  var k, i, scelte = [], cx, cy, serve = [], n = 0; for (k in da) { if (W.conta(k) < da[k]) return false; for (i = 0; i < da[k]; i++) serve.push(k); }
  if (serve.length) {
   var rara = serve.slice().sort(function (p, q) { return W.conta(p) - W.conta(q); })[0], cand = W.p.filter(function (p) { return p.sp === rara; }), primo = cand[Math.floor(rnd() * cand.length)]; scelte.push(primo); serve.splice(serve.indexOf(rara), 1); cx = primo.x; cy = primo.y;
   serve.forEach(function (sp) { var b = null, bd = 1e18; W.p.forEach(function (p) { if (p.sp !== sp || scelte.indexOf(p) >= 0) return; var d = (p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy); if (d < bd) { bd = d; b = p; } }); scelte.push(b); });
   cx = cy = 0; scelte.forEach(function (p) { cx += p.x; cy += p.y; }); cx /= scelte.length; cy /= scelte.length; W.p = W.p.filter(function (p) { return scelte.indexOf(p) < 0; });
  } else { cx = dove ? dove[0] : (B.x0 + B.x1) / 2; cy = dove ? dove[1] : B.y1 - 10; }
  for (k in a) for (i = 0; i < a[k]; i++) { var an = rnd() * 6.28; W.p.push(nuova(k, cx + Math.cos(an + n * 2.1) * 12, cy + Math.sin(an + n * 2.1) * 12)); n++; }
  W.lampi.push({ x: cx, y: cy, t: 0 }); return [cx, cy];
 };
 /* dà alla specie sp esattamente l'energia della sua temperatura e toglie il moto d'insieme (per misurare la pressione dagli urti) */
 W.regola = function (sp) { var P = W.p.filter(function (p) { return p.sp === sp; }), n = P.length, mx = 0, my = 0, s = 0; if (n < 2) return; P.forEach(function (p) { mx += p.ux / n; my += p.uy / n; }); P.forEach(function (p) { p.ux -= mx; p.uy -= my; s += (p.ux * p.ux + p.uy * p.uy) / n; }); s = Math.sqrt(1.28 / s); P.forEach(function (p) { p.ux *= s; p.uy *= s; }); };
 /* avanza di dt nel riquadro B = {x0, y0, x1, y1}. modo 'gas': moto rettilineo e urti con le pareti; 'liquido': moto a scatti (browniano) */
 W.passo = function (dt, B, modo) {
  W.p.forEach(function (p) {
   var r = Math.min(p.r, (B.y1 - B.y0) / 2 - 0.5), v = W.vel(p.sp) / Math.SQRT2; p.eta += dt; p.a += p.w * dt;
   if (modo === 'liquido') { var q = Math.min(1, dt * 7); p.ux += -p.ux * q * 0.55 + gauss() * Math.sqrt(q) * 0.75; p.uy += -p.uy * q * 0.55 + gauss() * Math.sqrt(q) * 0.75; v *= 0.42; }
   p.vx = p.ux * v; p.vy = p.uy * v; p.x += p.vx * dt; p.y += p.vy * dt;
   if (p.x < B.x0 + r) { p.x = B.x0 + r; if (p.ux < 0) { p.ux = -p.ux; if (W.urto) W.urto(p, 'sx', Math.abs(p.vx)); } p.w = -p.w; } else if (p.x > B.x1 - r) { p.x = B.x1 - r; if (p.ux > 0) { p.ux = -p.ux; if (W.urto) W.urto(p, 'dx', Math.abs(p.vx)); } p.w = -p.w; }
   if (p.y < B.y0 + r) { p.y = B.y0 + r; if (p.uy < 0) { p.uy = -p.uy; if (W.urto) W.urto(p, 'su', Math.abs(p.vy)); } } else if (p.y > B.y1 - r) { p.y = B.y1 - r; if (p.uy > 0) { p.uy = -p.uy; if (W.urto) W.urto(p, 'giu', Math.abs(p.vy)); } }
  });
  W.lampi = W.lampi.filter(function (l) { l.t += dt; return l.t < 0.55; });
 };
 return W;
}

L.sciame = sciame;
if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
