'use strict';
Studio.accessories=function(s){
  const {p,e,at,line,pair,repeat,star,bead,bow,daisy,rose,gold,white}=Studio.paint;
  const colors=['#fff5dd','#dc7585','#ffdc79','#8dafe0','#8e5b86','#7fb494'];
  const gem=(x,y,i,r=4)=>e(x,y,r,r*1.22,colors[i],gold,1.2)+e(x-1,y-2,r*.36,r*.39,white);
  const ear=s.ear<0?'':pair(bead(48,150,2.7)+[line('M48 152v13',gold,1.5)+bead(48,167,4.5),
    rose(48,154,7,'#ee93a2'),star(48,159,10,gold),line('M48 151v22',gold,1)+gem(48,171,3,5),
    e(49,162,7,11,'none',gold,2),gem(48,155,5,4)][s.ear]);
  const n=s.neck;
  const neck=n<0?'':n===0?pair(repeat(10,j=>bead(26*Math.sin(j*.17),207+20*Math.cos(j*.17),2.43)))+bead(0,232,4):
    n===4?line('M-18 196Q0 200 18 196','#342330',7)+gem(0,200,1):
    pair(line('M24 207Q20 227 0 238',gold,1.7))+(n===2?star(0,239,11,gold):gem(0,239,n,5));
  const glasses=s.glasses<0?'':pair(line('M2 131H7M40 128L49 126','#70452f',1.4)+
    (s.glasses%2?p('M5 128Q18 123 43 124Q41 150 14 143Q6 141 5 128',s.glasses===1?'#ffffff42':'#4d3034dd','#522f3d',1.7):
      e(23,132,17,15,s.glasses===0?'#ffffff33':'#382439dc',s.glasses===0?gold:'#4f3035',1.7))+
    line('M17 128L12 133',white,2,.7))+line('M-5 131H5','#623944',1);
  const wrist=s.wrist<0?'':at([repeat(6,j=>bead(j*3.8-10,0,2.6)),line('M-10 0H10',gold,5),
    line('M-10 0H10','#753933',5)+bead(0,0,6),bow(0,0,.45,'#d95366')][s.wrist],-124,463,1,16);
  const pin=s.pin<0?'':at([rose(0,0,10,'#bc334a'),bow(0,0,.53,'#322b35'),star(0,0,12,gold),daisy(0,0,10)][s.pin],-40,285);
  return {ear,neck,glasses,wrist,pin};
};
