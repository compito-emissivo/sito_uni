/* Conti della teoria, Blocco 3, dispensa 9: equazioni ricontate atomo per atomo e carica per carica, conti rifatti. */
var P = require('./teoria_comune.js').prova('chimica','b3'), s = P.scritto;
function atomi(f) { /* "Al2(SO4)3" -> conteggi */
 var pila = [{}], re = /([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g, m, k, n, u;
 while ((m = re.exec(f))) { if (m[1]) pila[pila.length - 1][m[1]] = (pila[pila.length - 1][m[1]] || 0) + (+m[2] || 1); else if (m[3]) pila.push({}); else { u = pila.pop(); n = +m[5] || 1; for (k in u) pila[pila.length - 1][k] = (pila[pila.length - 1][k] || 0) + u[k] * n; } }
 return pila[0];
}
function lato(t) { var o = { q: 0 }; t.split(' + ').forEach(function (z) { var m = z.trim().match(/^(\d*)\s*([^^]+?)(?:\^(-?\d+))?$/), n = +m[1] || 1, a = atomi(m[2]), k; for (k in a) o[k] = (o[k] || 0) + n * a[k]; o.q += n * (+m[3] || 0); }); return JSON.stringify(Object.keys(o).sort().map(function (k) { return [k, o[k]]; })); }
['N2 + 3 H2 > 2 NH3','2 H2 + O2 > 2 H2O','Al2(SO4)3 + 3 Ca(OH)2 > 2 Al(OH)3 + 3 CaSO4','4 Al + 3 O2 > 2 Al2O3','PCl3 + 3 H2O > H3PO3 + 3 HCl','2 K2CrO4 + H2SO4 > K2Cr2O7 + H2O + K2SO4','2 NaHCO3 > Na2CO3 + CO2 + H2O',
 'Na2CO3 + Ca(OH)2 > 2 NaOH + CaCO3','2 HCl + Ca(OH)2 > CaCl2 + 2 H2O','2 Al + 3 CuSO4 > Al2(SO4)3 + 3 Cu','CuCO3 > CuO + CO2','BaCl2 + Na2SO4 > BaSO4 + 2 NaCl','Pb(NO3)2 + 2 KI > PbI2 + 2 KNO3','CaCO3 + 2 HCl > CO2 + CaCl2 + H2O','FeS + 2 HCl > FeCl2 + H2S','FeS + 2 H^1 > Fe^2 + H2S','Al2(SO4)3 > 2 Al^3 + 3 SO4^-2',
 '4 HNO3 + 3 S > 4 NO + 3 SO2 + 2 H2O','I2 + 10 HNO3 > 2 HIO3 + 10 NO2 + 4 H2O','Cl2 + 2 NaOH > NaCl + NaClO + H2O','KIO3 + 5 KI + 6 HCl > 3 I2 + 6 KCl + 3 H2O','MnO2 + 4 HCl > MnCl2 + Cl2 + 2 H2O','8 HNO3 + 3 Cu > 3 Cu(NO3)2 + 2 NO + 4 H2O',
 '3 Ag + NO3^-1 + 4 H^1 > 3 Ag^1 + NO + 2 H2O','3 Ag + 4 HNO3 > 3 AgNO3 + NO + 2 H2O','3 Cu^2 + I^-1 + 6 OH^-1 > 3 Cu + IO3^-1 + 3 H2O','MnO4^-1 + 8 H^1 + 5 Fe^2 > Mn^2 + 4 H2O + 5 Fe^3',
 '2 C6H6 + 15 O2 > 12 CO2 + 6 H2O','CH4 + 2 O2 > CO2 + 2 H2O','C3H8 + 5 O2 > 3 CO2 + 4 H2O','C12H22O11 + 12 O2 > 12 CO2 + 11 H2O','C2H6O + 3 O2 > 2 CO2 + 3 H2O','C5H12 + 8 O2 > 5 CO2 + 6 H2O'].forEach(function (e) { var z = e.split(' > '); P.t('bilanciata: ' + e, lato(z[0]) === lato(z[1])); });
P.t('una sbagliata viene scoperta', lato('H2 + O2') !== lato('H2O'));
/* semireazioni con elettroni: carica a sinistra = a destra */
P.t('semireazioni: cariche', -1-3+4===0 && -1-6===-1-6 && -1-5+8===2 && -2-6+14===6 && -1-3===-4);
s('d9-2','15,5 106 = 0,146',15.5/106,.0005); s('d9-2','0,146 · 100 = 14,6',14.6);
s('d9-2','0,100/3 = 0,0333',.1/3,.0001); s('d9-2','6,80 g',.1*2/3*102,.005); s('d9-2','1,80 g',(.2-.1*4/3)*27,.005); s('d9-2','6,12/6,80 = 0,90',6.12/6.8,.001);
s('d9-6','0,528 g',.012*44,.0005); s('d9-6','0,198 g',.011*18,.0005); s('d9-6','60/0,21 = 286',60/.21,.5); s('d9-6','6,4 · 1,04 = 6,66',6.4*1.04,.005); s('d9-6','286 · 24,1 = 6893',286*24.1,.5); s('d9-6','10,5 mol',2/.21*1.1,.05);
P.fine();
