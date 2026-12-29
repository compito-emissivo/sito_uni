/* Conti della teoria, Blocco 1, dispensa 3: rifatti qui e confrontati con quello che c'è scritto nella pagina. */
var P = require('./teoria_comune.js').prova('chimica','b1'), s = P.scritto;
s('d3-3','18,8/6,0 = 3,1',18.8/6,.05);
s('d3-3','120/28,4 = 4,2',120/28.4,.05);
s('d3-4','5,14 · 96,49 = 496',5.14*96.49,.5);
s('d3-4','496 − 349 = 147',147);
s('d3-5','328/96,49 = 3,40',328/96.49,.005);
s('d3-5','= 10,41',(17.42+3.40)/2,.005);
s('d3-5','= 2,85',(5.14+.55)/2,.006);
P.t('He+: 4 volte 13,6 = 54,4',Math.abs(4*13.6-54.4)<1e-9);
P.t('eccezioni di I1 nei dati',9.32>8.30&&14.53>13.62&&7.65>5.99&&10.49>10.36);
P.fine();
