/* Blocco 11 di Materiali strutturali. Medie contando le catene, gomma derivando l'energia di deformazione, creep e rilassamento integrando a passi le equazioni, cercate per tentativi: nessuna funzione del sito. */
var M = require('./materiali_comune.js')(11, { unita: 9 }), v = M.voce;
function vic(a, b, t) { return Math.abs(a - b) <= t * Math.abs(b); }
function cerca(fn, y, a, b) { var su = fn(b) > fn(a), i, c; for (i = 0; i < 100; i++) { c = (a + b) / 2; if ((fn(c) < y) === su) a = c; else b = c; } return (a + b) / 2; }
/* medie: ogni catena estratta conta uno; per la ponderale ogni grammo conta uno */
function medie(P) { var n = 0, g = 0, z = 0; P.forEach(function (p) { n += p[0]; g += p[0] * p[1]; }); P.forEach(function (p) { z += p[0] * p[1] / g * p[1]; }); return [g / n, z]; }
/* gomma: W = G/2 (λx² + λy² + λz² − 3), tensione = dW/dλ, modulo = dσ/dλ, con differenze finite */
function W(G, l) { var t = 1 / Math.sqrt(l); return G / 2 * (l * l + t * t + t * t - 3); }
function sig(G, l) { var h = 1e-4; return (W(G, l + h) - W(G, l - h)) / (2 * h); }
function mod(G, l) { var h = 1e-3; return (W(G, l + h) - 2 * W(G, l) + W(G, l - h)) / (h * h); }
/* equazioni dei modelli a passi (punto medio) */
function passi(y, t, fn) { var n = 4000, h = t / n, i; for (i = 0; i < n; i++) y += h * fn(y + h / 2 * fn(y)); return y; }
function kelvin(s, E, tau, t) { return passi(0, t, function (e) { return (s / E - e) / tau; }); }
function maxwell(F, l, t) { return passi(F, t, function (s) { return -s / l; }); }
function rilass(a, b, t) { return cerca(function (l) { return maxwell(a, l, t); }, b, t / 10, t * 200); }
var PE = medie([[4000, 2500], [8000, 7500], [7000, 12500], [2000, 17500]]), LA = rilass(86.5, 84.9, 6), mont = cerca(function (F) { return maxwell(F, LA, 52); }, 130, 100, 400);
v('P1', 369 + 369 - 721); v('P2', 5000); v('P3', PE[0]); v('P4', PE[1]); v('P5', cerca(function (T) { return (380.6 - T) * 1000; }, 71870, 0, 380), 0.002); v('P6', 100 * cerca(function (x) { return x + (1 - x) * 0.85; }, 0.955, 0, 1)); v('P7', sig(0.5, 2)); v('P8', 10 * 333 / 293); v('P9', 8 / 2 / 2); v('P10', 0.5);
v('P11', LA, 0.005); v('P12', mont, 0.005); v('P13', 100 * kelvin(10, 1000, 100, 100)); v('P14', 0.4);
M.scritto('m11-3', '192500/21 = 9167', PE[0]); M.t('M_w nella teoria', vic(11331, PE[1], 1e-4)); M.t('totale sbagliato delle slide', Math.round(192500 / 19) === 10132 || Math.floor(192500 / 19) === 10131);
M.scritto('m11-6', '0,5 · 1,75 = 0,875', sig(0.5, 2)); M.scritto('m11-6', '3 · 0,5 = 1,5', mod(0.5, 1)); M.scritto('m11-9', '130 · 1,176 = 152,9', mont, 0.003);
M.t('fascia: 12,2 MPa', vic(12.2, mont / (Math.PI * 4), 0.005)); M.t('il numero del libro nasce dal prodotto per e', vic(10.35 * Math.E, 28.13, 0.002) && vic(10.35 * Math.exp(52 / 341), 12.05, 0.002)); M.t('in un anno la gomma perde il 15%', vic(1 - maxwell(1, LA, 52), 0.15, 0.01));
M.t('frazione in massa 0,733', vic(0.7 * 1 / 0.955, 0.733, 0.001));
function F(id, d, k) { return M.numeri(M.formula(id, d).split(' ; ')[k || 0])[0]; }
M.t('formule: medie', F('po-medie') === 9167 && F('po-medie', {}, 1) === 11331, M.formula('po-medie'));
M.t('formule: una classe sola, medie uguali', F('po-medie', { b: 0, c: 0, e: 0 }) === 2500 && F('po-medie', { b: 0, c: 0, e: 0 }, 1) === 2500);
[0.5, 1.3, 3].forEach(function (l) { M.t('formula gomma λ = ' + l, vic(F('po-gomma', { g: 0.8, l: l, T: 20 }), sig(0.8, l), 0.003), M.formula('po-gomma', { g: 0.8, l: l }) + ' / ' + sig(0.8, l)); M.t('formula modulo ε = ' + (l - 1), vic(F('po-modulo', { g: 0.8, e: Math.round(10 * (l - 1)) / 10 }), mod(0.8, l), 0.003), M.formula('po-modulo', { g: 0.8, e: l - 1 })); });
M.t('formula gomma: più calda, più forza', vic(F('po-gomma', { T: 60 }), 0.875 * 333 / 293, 0.002)); M.t('modulo iniziale 3G', F('po-modulo') === 1.5); M.t('tensione vera', F('po-gomma', {}, 1) === 1.75);
M.t('formula Kelvin', vic(F('po-kelvin', { t: 230 }), 100 * kelvin(10, 1000, 100, 230), 0.002)); M.t('formula Maxwell', vic(F('po-maxwell'), LA, 0.003) && vic(F('po-maxwell', {}, 1), mont, 0.002)); M.t('formula densità in massa', vic(F('po-cristallo', {}, 1), 73.3, 0.002)); M.t('formula cura', F('po-cura', { b: 90 }) === 1); M.t('formula stiro', F('po-stiro') === 0.5 && F('po-stiro', {}, 1) === 100);
/* laboratori: la fisica dei modelli va nel verso giusto */
var A = globalThis.AtlasMatB11._core.LAB, P0 = globalThis.AnBanco; function val(id, p, k) { var l = A.filter(function (x) { return x.id === id; })[0]; return l.valori(P0.partenza(l, p)).filter(function (r) { return r[0] === k; })[0][1]; }
function N(s) { return M.numeri(s)[0]; }
M.t('laboratorio pesi', N(val('pesi', {}, 'rapporto')) === 1.24, val('pesi', {}, 'rapporto')); M.t('laboratorio gomma', vic(N(val('gomma', { l: 3, T: 60 }, 'tensione')), sig(0.5 * 333 / 293, 3), 0.005) && vic(N(val('gomma', { l: 3 }, 'modulo tangente')), mod(0.5, 3), 0.005));
M.t('cristallinità: più veloce, meno cristalli', [-1.5, 0, 0.5, 1, 2].map(function (x) { return N(val('cristallinita', { v: x }, 'parte cristallina')); }).every(function (x, i, a) { return !i || x <= a[i - 1]; }) && N(val('cristallinita', { v: 2 }, 'parte cristallina')) === 0 && N(val('cristallinita', { v: -1.5 }, 'parte cristallina')) === 60, [-1.5, 0, 0.5, 1, 2].map(function (x) { return val('cristallinita', { v: x }, 'parte cristallina'); }).join());
M.t('resina: spessa brucia, sottile no', val('resina', { T: 80, s: 40 }, 'esito') === 'decomposta' && val('resina', { T: 80, s: 2 }, 'esito') === 'pezzo buono' && val('resina', { T: 20, s: 2 }, 'esito') === 'ancora liquida', [val('resina', { T: 80, s: 40 }, 'esito'), val('resina', { T: 80, s: 2 }, 'esito'), val('resina', { T: 20, s: 2 }, 'esito')].join());
M.t('tempo: Kelvin e Maxwell', N(val('tempo', {}, 'deformazione')) === 63.2 && N(val('tempo', { k: 'maxwell' }, 'forza rimasta')) === 36.8);
function qn(t, r) { return parseFloat(r.exec(t)[1].replace(',', '.')); }
M.lab({
 pesn: function (t) { var q = /Hai (\d)000 catene da (\d+) g\/mol e (\d)000 catene da (\d+)/.exec(t); return medie([[+q[1], +q[2]], [+q[3], +q[4]]])[0]; }, pesw: function (t) { var q = /Hai (\d)000 catene da (\d+) g\/mol e (\d)000 catene da (\d+)/.exec(t); return medie([[+q[1], +q[2]], [+q[3], +q[4]]])[1]; }, pesg: function (t) { return qn(t, /medio (\d+)/) / qn(t, /pesa (\d+)/); },
 vetm: function (t) { var q = /T_g = (\d+) − (\d+)\/M_w.*M_w = (\d+)/.exec(t); return q[1] - q[2] / q[3]; }, vets: function (t) { return /olicarb|−100/.test(t) ? 'vetroso e rigido' : /130/.test(t) ? 'molle, non regge' : /Nylon/.test(t) ? 'tenace, i cristalli reggono' : 'elastico'; }, vetf: function (t) { return /scorre/.test(t) ? 'termoplastico' : /500/.test(t) ? 'elastomero' : 'termoindurente'; },
 crix: function (t) { var d = qn(t, /densità ([\d,]+)/), c = qn(t, /Cristallo ([\d,]+)/), a = qn(t, /amorfo ([\d,]+)/); return 100 * cerca(function (x) { return x * c + (1 - x) * a; }, d, 0, 1); }, crid: function (t) { var x = qn(t, /al (\d+)%/); return (x * 1 + (100 - x) * 0.85) / 100; }, crir: function (t) { return /3 secondi/.test(t) ? 'amorfo e trasparente' : /lastra/.test(t) ? 'diventa opaco: cristallizza' : 'opaco, con sferuliti grandi'; },
 goms: function (t) { return sig(qn(t, /G = ([\d,]+) MPa/), qn(t, /λ = ([\d,]+\d|\d)/)); }, gome: function (t) { return mod(qn(t, /G = ([\d,]+) MPa/), 1 + qn(t, /ε = ([\d,]*\d)/)); }, gomt: function (t) { var q = /tira (\d+) N a (\d+) °C.*tira a (\d+)/.exec(t); return q[1] / (+q[2] + 273) * (+q[3] + 273); },
 resv: function (t) { var q = /a (\d+) °C dura (\d+) ore.*dura a (\d+)/.exec(t), h = +q[2], T; for (T = +q[1]; T < +q[3]; T += 10) h /= 2; return h; }, resm: function (t) { return /più caldo/.test(t) ? 'uno a molecola corta' : /meno fragile/.test(t) ? 'uno a molecola lunga' : /unghia/.test(t) ? 'la gelazione' : 'si è vetrificata'; },
 stis: function (t) { return qn(t, /da (\d+) mm²/) / qn(t, /fino a (\d+)/); }, stiv: function (t) { return qn(t, /è (\d+) MPa/) * qn(t, /lungo (\d+)/); }, stif: function (t) { return /2%/.test(t) ? 'amorfo sotto la transizione vetrosa' : /piatto/.test(t) ? 'semicristallino sopra la transizione vetrosa' : 'elastomero'; },
 teml: function (t) { return rilass(qn(t, /tesa a (\d+)/), qn(t, /tira ([\d,]+) N/), qn(t, /dopo (\d+)/)); }, temf: function (t) { var l = qn(t, /rilassamento (\d+)/), s = qn(t, /Dopo (\d+)/), y = qn(t, /ancora (\d+)/); return y / maxwell(1, l, s); }, temk: function (t) { return 100 * kelvin(qn(t, /tensione (\d+)/), 1000 * qn(t, /E = ([\d,]+) GPa/), qn(t, /τ = (\d+)/), qn(t, /dopo (\d+)/)); }
});
M.fine();
