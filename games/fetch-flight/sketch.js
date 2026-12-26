/* Original pencil shapes. Local origin is between the feet, at ground level. */
window.FetchSketch = function(c) {
  'use strict';
  const {sin,cos,PI}=Math, tau=2*PI, cache=new Map();
  c.lineCap=c.lineJoin='round';
  const ink='#77492e', white='#fff8df', dark='#4c3427';
  function grad(x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  }
  function paint(p,fill,line,w){
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
  }
  function path(d,fill,line=ink,w=1.55) {
    let p=cache.get(d);
    if(!p){p=new Path2D(d);if(cache.size<240)cache.set(d,p)}
    paint(p,fill,line,w);
  }
  const pen=(d,line,w=1)=>path(d,null,line,w);
  function oval(x,y,w,h,col,line,l=1.5,rot=0) {
    const p=new Path2D();p.ellipse(x,y,w,h,rot,0,tau);paint(p,col,line,l);
  }
  function local(x,y,r=0,s=1,sy=s) {
    c.save(); c.translate(x,y);c.rotate(r);c.scale(s,sy);
  }
  function paw(x,y,s=1,col='#9a6d42',r=0) {
    local(x,y,r,s);
    path('M-8 6 C-9 2 -5 0 -3 -3 Q0 -6 3 -3 C6 1 10 3 8 7 Q6 10 1 8 Q-7 10 -8 6Z',col,null);
    for(let n=0;n<4;n++)oval((n-1.5)*5.7,n===0||n===3?-3:-8,2.25,3.25,col,null,0,(n-1.5)*.3);
    c.restore();
  }
  function leg(back,far,angle,extend,fur) {
    const foot=far?'#ebcca4':grad(-6,12,8,38,white,'#fffae6','#e9c49c');
    local(back?-26:10,back?-36:-39,angle,far?.9:1,extend);
    path(back?'M-16 -5 Q-20 7 -8 18 L-8 28 C-9 38 -3 40 7 39 Q14 39 13 33 Q12 29 5 28 L5 19 Q15 10 11 -3':
      'M-10 -4 C-8 6 -6 22 -6 31 Q-5 41 5 40 C10 41 20 40 15 32 Q12 28 7 29 Q10 14 10 -3',foot,'#8b5736',1.5);
    if(back)path('M-15 -7 Q-21 8 -8 20 L-6 16 L-2 20 L1 16 L5 18 Q17 6 9 -7Z',fur,null);
    pen(back?'M4 38 Q3 34 1 34 M9 38 Q9 35 7 34':'M6 39 Q6 35 3 34 M12 39 Q12 36 10 35','#ac7754',1);
    c.restore();
  }
  function dog(t,{run=0,leap=0,face=0,held=false,second=false,sad=false,phase=0}={}) {
    const flap=sin(phase), kick=cos(phase), wag=sin(t*9);
    const fur=second?grad(-20,-62,-20,-14,'#807267','#66534b','#4d413c'):grad(-20,-61,-20,-19,'#ffce7d','#ed9a4f','#c56e3c');
    const patch=second?'#67514b':'#c26934';
    const scarf=second?'#8b637d':'#537e64',light=second?'#dda4a7':'#a6c88b';
    const shade='#a0643b',edge='#84502d';
    local(0,-(2+3*flap)*run,-leap*.125+run*.032*kick);
    // Tail and far pair
    local(-39,-39, .34*wag+.23*run+.27*leap-(sad?.9:0));
    path('M3 -7 C-14 -9 -23 -31 -26 -27 Q-34 -22 -27 -9 C-23 0 -13 6 0 6',fur,edge);
    path('M-26 -6 Q-35 -17 -28 -28 Q-26 -32 -20 -22 L-15 -16 L-20 -16 L-18 -12 L-24 -14Z',white,null);
    pen('M-27 -8 Q-34 -20 -28 -28 Q-25 -31 -20 -22 M-29 -13 l-1 -5 M-14 -5 l4 1 M-17 -7 l3 1 M-21 -20 l3 4',shade,1.1);
    c.restore();
    leg(true,true,-.16+.87*run*kick+.94*leap,1,fur);
    leg(false,true,-.46-.78*run*flap-1.01*leap,.94,fur);
    // Saddle, folded chest and rear thigh
    path('M-42 -30 C-47 -46 -34 -57 -18 -57 Q-1 -56 9 -71 L34 -58 Q37 -35 24 -24 Q16 -13 9 -15 Q-12 -10 -23 -17 Q-40 -16 -42 -30',grad(0,-54,4,-14,'#fffdf0','#fff4da','#e8b88c'),edge);
    path('M-41 -28 C-49 -46 -34 -58 -18 -57 Q-3 -56 6 -67 C-2 -50 -9 -50 -12 -39 Q-16 -24 -25 -26 L-31 -23Z',fur,null);
    pen('M-42 -32 Q-46 -54 -23 -57 M-40 -47 l4 -3 M-37 -47 l3 -2 M-16 -24 l4 -3 M-15 -21 l3 -2',shade,1.2);
    leg(true,false,.12-.97*run*kick+1.22*leap,1,fur);
    leg(false,false,.05+.88*run*flap-1.16*leap,1,fur);
    path('M-42 -39 C-39 -57 -13 -48 -14 -34 L-17 -30 L-36 -29Z',fur,null);
    pen('M-35 -43 q5 -5 10 -3 M-33 -40 l3 -2 M-37 -31 l2 2 M-32 -34 l4 -2 M-35 -36 l3 -1 M-15 -36 q1 7 -3 10','#b5724385',1.1);
    // Knotted kerchief catches the air
    local(-1,-55,.32*wag-.18+run*.39+leap*.43);
    path('M2 0 C-13 -2 -18 17 -39 12 Q-30 25 -17 21 C-8 19 -7 8 4 7Z',grad(-1,1,-31,23,scarf,light),'#665539',1.3);
    pen('M-6 5 Q-19 20 -32 16','#fcf6ce',1.1);
    c.restore();
    path('M-2 -66 Q6 -54 34 -56 Q31 -38 20 -33 Q13 -33 4 -43 Q-4 -54 -2 -66Z',grad(7,-61,23,-31,scarf,scarf,light),'#655337',1.4);
    pen('M4 -50 Q20 -27 29 -48','#f7eac8',.95);
    oval(21,-42,3,3.8,'#f4bc53','#855b30',.9);
    // Face turns up to watch the disc, ears lag behind the stride
    local(20,-77+1.4*sin(t*3)*(1-run),-.15+face+.045*flap*run+(sad?.36:0));
    path('M13 -26 C35 -35 42 -12 35 0 Q21 -2 13 -26Z',patch,edge);
    path('M-28 6 Q-32 -29 -7 -32 Q-12 -38 -2 -34 Q2 -40 10 -33 C26 -32 31 -15 32 -6 C54 -5 50 15 32 18 C25 32 -12 28 -23 19 Q-31 17 -28 6Z',grad(0,-34,9,22,'#fffde9','#fff8e6','#f3d2ad'),edge,1.75);
    path('M-27 7 Q-32 -29 -6 -32 L-8 -35 L-1 -33 Q2 -39 9 -32 Q16 -23 20 -9 Q21 3 9 5 C-5 8 -9 24 -23 17Z',second?grad(0,-34,10,8,'#635853','#473e3c','#8b6960'):grad(0,-35,7,13,'#ffcb79','#ed9b4d','#d2763b'),null);
    path('M15 -30 Q29 -24 31 -7 Q26 -5 23 -12Z',second?'#6b5140':'#eda256',null);
    pen('M-21 -24 Q-14 -31 -6 -32 M2 -35 Q6 -38 10 -33 M16 -29 Q22 -25 23 -21','#af6b38',1);
    pen('M-14 -22 l5 -3 M-16 -18 l5 -3 M-8 -24 l3 -2 M2 -29 l3 3 M6 -27 l3 4 M-10 10 l3 -2 M-6 7 l2 -1 M-18 -4 l3 1 M-21 -1 l4 1 M-21 4 l3 1','#ffdc95',1.4);
    if(!held) {
      path('M20 10 Q33 12 41 5 Q43 20 34 22 Q25 23 20 10Z','#6e3930',dark,1.25);
      path('M28 19 Q33 12 39 14 C46 23 35 29 28 19Z','#ee8e7a','#8f4635',1);
      pen('M35 16 l1 3','#b75147',1);
    }
    path('M16 5 Q26 -8 41 -5 Q48 -3 45 5 Q35 15 23 12Z',grad(25,-5,33,13,'#fffdf0','#fff6e1','#f3d6b4'),null);
    pen('M16 9 Q27 19 42 7 M40 8 l-1 -7',dark,1.35);
    path('M36 -6 Q46 -11 49 -5 Q49 0 43 3 Q40 5 36 0 Q33 -3 36 -6Z',grad(41,-7,43,3,'#60443a','#362a27'),dark,1);
    oval(40,-4,2.6,1.2,'#fff7ddbd',null,0,-.3);
    for(let i=0;i<3;i++)oval(24+i*3,5+(i%2)*2,.7,.7,'#ae7c50');
    oval(5,6,7,3.7,'#fd947594');
    pen('M0 5 l-1 3 M4 4 l-1 3 M8 4 l-1 3','#d87255',.95);
    if(held||(!run&&!leap&&t%4.3>4.14))pen('M2 -4 Q8 -13 14 -5',dark,2.7);
    else {
      oval(9,-7,5.4,7.6,'#fff7da');
      oval(10,-8,4.85,6.96,grad(8,-15,9,-1,'#332b24','#5d3826'),dark,1);
      oval(11,-11,1.9,2.2,'#fffbe4');
      oval(8,-5,1,.9,'#f7ba67');
    }
    pen(sad?'M2 -15 q4 1 8 -4':'M1 -17 q4 -4 8 -2',dark,1.65);
    // Floppy ear
    local(-16,-19,.22+.42*run+.84*leap+.25*flap*run);
    path('M2 -2 C-11 -12 -22 5 -26 16 Q-33 27 -25 37 Q-21 42 -15 39 C-5 42 5 31 4 16 Q5 1 2 -2Z',
      second?grad(-19,-2,2,32,'#817069','#524946','#443c39'):grad(-24,2,4,35,'#e49a53','#c77037','#96462d'),edge,1.7);
    pen('M-19 7 Q-24 14 -24 20 M-18 12 Q-22 20 -20 25 M-13 4 l-4 6 M-22 29 q1 5 4 6 M-9 33 l3 -4 M-9 29 l4 -7 M-13 31 q-3 -4 -2 -9 M-21 4 l5 -4','#fbbb7685',1.25);
    pen('M-15 38 q10 -2 13 -12 M-4 28 q4 -5 4 -10 M-26 25 q0 6 4 9','#6f392b99',1.3);
    c.restore();c.restore();c.restore();
  }
  function disc(x,y,r,spin,s=1){
    local(x,y,r,s);
    path('M-37 0 C-32 -16 32 -16 38 0 L38 5 C33 18 -35 17 -38 5Z',
      grad(0,-12,0,14,'#ffc78a','#ef7241','#b74328'), '#8d3d27',1.8);
    oval(0,-1,37,9,grad(-18,-12,-13,6,'#ffd385','#ff9a59','#ed653c'),'#9f4625',1.3);
    oval(0,-2,27,5.9,'#ffce78','#fff0b2',1.55);
    oval(0,-2,21,4.2,'#ec673a','#c3572e',.85);
    for(let j=0;j<3;j++){
      const turn=spin+j*tau/3;
      oval(30*cos(turn),-1+6*sin(turn),3.8,1.17,'#fff6c9');
      if(sin(turn)>.04) oval(36*cos(turn),4+6*sin(turn),4*sin(turn),1.55,'#fff3be');
    }
    pen('M-34 0 Q-31 -6 -16 -8 M-33 5 Q-25 10 -10 10','#fff6c9',1.75);
    c.restore();
  }
  function star(x,y,s,r=0) {
    local(x,y,r,s);
    path('M-5 -13 Q-1 -23 3 -17 L8 -8 L17 -7 Q24 -6 19 0 L13 6 L14 16 Q13 22 7 18 L0 14 L-10 19 Q-16 20 -14 12 L-13 5 L-20 -2 Q-24 -8 -15 -8 L-7 -9Z',grad(-8,-17,5,18,'#fff49f','#ffcf4e','#f3922d'),'#b57025',1.65);
    path('M-13 -5 L-4 -6 L1 -15 L1 -1 L-11 10 L-8 3Z','#fff3a3ad',null);
    pen('M-14 -5 L-4 -6 L0 -14 M-10 14 l6 -3','#fffde3',2.25);
    pen('M8 14 l3 -3 M5 13 l5 -5 M14 0 l2 -2','#e89031',1.2);
    c.restore();
  }
  function spark(x,y,size,col='#e49735'){
    local(x,y,0,size);
    path('M-5 0 Q0 -1 0 -8 Q1 0 5 0 Q0 1 0 8 Q0 0 -5 0',col,null);
    c.restore();
  }
  return {dog,disc,star,spark,paw,grad,path,pen,oval,local};
};
