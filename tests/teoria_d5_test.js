/* Conti della teoria, Blocco 2, dispensa 5: rifatti qui e confrontati con quello che c'è scritto nella pagina. */
var P = require('./teoria_comune.js').prova('chimica','b2'), s = P.scritto;
s('d5-7','1,08 · 3,336 · 10⁻³⁰ = 3,60',1.08*3.336,.005);
s('d5-7','= 2,83',3.60/1.27,.006);
s('d5-7','= 0,18',2.83e-20/1.602e-19,.005);
s('d5-8','= 1091',1000/.9163,.5);
/* Lewis: [disponibili, necessari, legami] ricontati da valenza e carica */
var V={H:1,B:3,C:4,N:5,O:6,F:7,S:6,Cl:7,I:7,P:5};
function L(at,q){var d=-q,n=0;at.forEach(function(a){d+=V[a];n+=a==='H'?2:8;});return [d,n,(n-d)/2].join();}
[['HCN','H C N',0,'10,18,4'],['CN-','C N',-1,'10,16,3'],['CO2','C O O',0,'16,24,4'],['SCN-','S C N',-1,'16,24,4'],['O3','O O O',0,'18,24,3'],['NO3-','N O O O',-1,'24,32,4'],['CO3 2-','C O O O',-2,'24,32,4'],['BF3','B F F F',0,'24,32,4'],['C2H4','C C H H H H',0,'12,24,6'],['N2','N N',0,'10,16,3'],['H2O','O H H',0,'8,12,2']].forEach(function(m){P.t('Lewis '+m[0]+' '+m[3],L(m[1].split(' '),m[2])===m[3]);});
/* cariche formali: valenza, punti, trattini */
[['CN- C',4,2,3,-1],['CN- N',5,2,3,0],['NCS N',5,4,2,-1],['NCS C',4,0,4,0],['NCS S',6,4,2,0],['CSN C',4,4,2,-2],['CSN S',6,0,4,2],['SNC N',5,0,4,1],['CO C',4,2,3,-1],['CO O',6,2,3,1],['O3 centro',6,2,3,1],['NO3 N',5,0,4,1],['BF3 B',3,0,3,0],['BF3 F doppio',7,4,2,1],['I3- centro',7,6,2,-1],['CrO4 Cr',6,0,6,0]].forEach(function(c){P.t('FC '+c[0],c[1]-c[2]-c[3]===c[4]);});
P.t('elettroni totali SF4 34, PCl5 40, I3- 22, SO2 18, NO2 17',6+28===34&&5+35===40&&22===3*7+1&&18===18&&5+12===17);
P.fine();
