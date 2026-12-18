'use strict';
// Vector cutouts shared by the orchard and its separate lobby illustration.
function brush(ctx) {
  const ink='#795236',cream='#fff1d6';
  const g=(x,y,X,Y,a,b)=>{const s=ctx.createLinearGradient(x,y,X,Y);s.addColorStop(0,a);s.addColorStop(1,b);return s};
  function path(d,fill,stroke=ink,width=1.7){
    const p=new Path2D(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(p)}
  }
  function oval(x,y,rx,ry,color,stroke='',w=1,a=0){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,a,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();
    if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function place(x,y,s,a=0){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(a);ctx.lineJoin=ctx.lineCap='round'}
  function fox(x,y,s=1,lean=0,blink=false){
    place(x,y,s,lean);
    const fur=g(-20,-92,14,58,'#ffc87b','#df7739'),moss=g(0,0,-8,31,'#a7b88a','#638060');
    oval(-8,74,74,7,'#855d351c');oval(-3,75,59,3,'#855d3524');
    path('M-16 56 Q-87 81 -91 1 Q-94 -11 -82 -4 C-65 14 -36 -1 -18 29Z',fur);
    path('M-89 2 Q-95 -12 -82 -4 Q-73 6 -50 8 Q-67 15 -62 24 L-72 20 L-69 35 L-85 27 Q-89 17 -89 2',cream,null);
    path('M-86 6 l3 9 M-74 35 l8 9 m-1 -7 l7 5 M-56 45 l8 4',null,'#ad623d',1);
    path('M-22 45 Q-34 59 -50 57 C-64 56 -62 70 -50 73 Q-32 77 -10 61 M7 49 Q8 70 19 72 H40 Q51 65 40 60 L27 57 L28 40Z','#985537');
    path('M-13 -4 Q-44 14 -32 54 Q-19 65 25 56 Q41 42 25 -4Z',fur);
    path('M6 -2 Q-13 23 5 57 L24 55 Q37 34 25 -1',cream,null);
    path('M-18 -2 Q-49 8 -67 -7 L-60 4 L-74 9 Q-49 23 -24 9Z',moss);
    path('M-29 8 Q-47 35 -25 57 L7 60 Q3 24 23 6Z',moss,'#536146');
    path('M-31 14 Q-39 32 -33 46 L-19 43 L-17 27Z','#8da37c','#4e684c',1);
    path('M-22 12 Q-16 36 2 41 M-26 16 Q-18 38 0 45',null,'#efe2bc',1);
    oval(-1,49,2.5,2.5,'#ffd485',ink);
    path('M14 4 Q34 24 55 5 Q69 -2 71 10 Q69 24 48 30 Q29 38 13 28',fur);
    path('M50 10 Q66 -9 71 6 Q77 18 59 25 Q51 22 50 10Z','#995537');
    path('M-23 9 Q-33 6 -53 26 C-66 40 -48 48 -40 39 L-15 26 Q-6 18 -13 13',fur);
    path('M-47 20 C-74 31 -54 55 -37 36 L-40 28Z','#9e5733');
    path('M-29 9 Q-14 26 25 17 L37 4 L27 -2 L-26 -5Z',moss,'#54694d');
    ctx.save();ctx.rotate(-.12);
    path('M-38 -25 Q-57 -55 -53 -85 Q-47 -95 -8 -66 M14 -63 Q40 -99 46 -82 Q51 -61 41 -36',fur);
    path('M-39 -44 Q-49 -61 -48 -79 Q-33 -74 -19 -60Z M22 -59 Q36 -77 41 -79 L39 -47Z','#aa5942',null);
    path('M-40 -31 Q-37 -65 -12 -65 L-18 -71 Q-6 -71 4 -65 L0 -71 Q12 -69 18 -62 Q43 -58 50 -29 L60 -27 L56 -23 L65 -16 Q48 11 6 9 Q-28 10 -61 -16 L-50 -20 L-54 -27Z',fur);
    path('M-58 -16 Q-32 -29 -4 -16 Q19 -9 30 -22 Q40 -33 62 -16 Q46 9 6 8 Q-28 9 -58 -16Z',cream,null);
    path('M-48 -21 l9 -3 M-44 -16 l10 -3 M-36 -11 l9 -2 M49 -22 l7 2 M-17 -57 l5 4 M-8 -58 l4 5',null,'#bd693c',1.1);
    for(const [ex,ey] of [[-7,-31],[38,-32]]){
      if(blink)path('M'+(ex-5)+' '+ey+' q5 -6 10 0',null,'#593221',2.5);
      else {oval(ex,ey,4.2,6.4,'#493329');oval(ex+1,ey-2,1.5,1.6,'white')}
    }
    oval(-16,-20,7,3.7,'#ed927aaf');oval(46,-21,5.5,3,'#ed927aaf');
    path('M13 -20 Q19 -24 25 -20 Q26 -15 19 -14 Q14 -15 13 -20Z','#55362b','#573c30');
    path('M19 -13 q-3 8 -9 2 M19 -13 q5 8 10 1',null,'#603b28',1.6);
    path('M-11 -43 q4 -4 9 -2 M34 -45 q4 -3 8 0',null,'#b8673e',2);
    ctx.restore();ctx.restore();
  }
  function leaf(x,y,s,angle=0) {
    place(x,y,s,angle);
    path('M0 0 Q0 -13 18 -10 Q15 3 0 0Z',g(5,-12,10,3,'#b0c36d','#648755'),'#557047',1.25);
    path('M0 0 Q7 -5 13 -7',null,'#607344',.8);ctx.restore();
  }
  function fruit(x,y,k=0,s=1,a=0) {
    place(x,y,s,a);
    const palette=[['#ff997e','#cb5441','#914a37'],['#f6dc7c','#d39a3b','#986237'],['#c4a7ce','#816392','#614a60']][k];
    oval(0,20,17,2.3,'#8a634125');
    if(k===1)path('M-4 -15 C-6 -25 6 -25 6 -15 C8 -7 19 -5 19 8 C19 26 -20 25 -19 8 Q-19 -2 -12 -5 Q-7 -8 -4 -15Z',g(-7,-12,7,20,...palette),palette[2],1.35);
    else path('M0 -14 C-15 -24 -27 -7 -18 9 Q-9 25 0 18 Q11 24 18 9 C27 -7 15 -24 0 -14Z',g(-6,-15,6,17,...palette),palette[2],1.35);
    path('M-12 7 Q-6 16 0 14 M7 13 l4 -3 M12 7 l2 -3',null,palette[2]+'75',.9);
    oval(k===1?-9:-11,k===1?0:-6,2.5,5,'#fff6daaa','',1,.48);
    const yy=k===1?-20:-13;
    path('M0 '+yy+' q2 -6 -4 -12',null,ink,2.4);
    leaf(-1,yy-6,.85,.15);ctx.restore();
  }
  function wing(x,y,a=0,s=1,k=0) {
    place(x,y,s,a);
    if(k===1)ctx.scale(1.25,.77);
    if(k===2)ctx.scale(.74,1.18);
    const accent=['#45847c','#b65b43','#616a91'][k];
    path('M-23 14 Q-28 15 -27 9 Q-12 -13 -3 -17 Q1 -19 5 -16 Q17 -8 26 9 Q29 18 20 14 L1 -3Z',g(-10,-13,6,15,'#ffdc90','#cb7a39'),ink,1.8);
    path('M-22 4 l6 5 M-18 -1 l7 6 M22 4 l-6 5 M18 -1 l-7 6',null,accent,3.2);
    path('M-11 -7 L0 -15 L10 -7',null,'#fff3c1',1.8);
    oval(0,-9,2.3,2.3,accent);ctx.restore();
  }
  function trunk({x,y,r}) {
    place(x,y,r/28);
    oval(0,5,29,28,'#ab7044',ink,1.9);
    path('M-22 14 l3 11 M-7 18 l2 13 M10 20 l-1 10 M19 14 l0 10',null,ink,1.8);
    oval(0,-1,29,27,g(-24,-30,11,28,'#f6d79c','#dba368'),ink,1.7);
    for(let i=0;i<3;i++)oval(-3+i,-2+i,20-i*7,19-i*7,'transparent','#af7448',1.3,i*.4);
    path('M27 -10 l-15 7 6 1 M-20 18 l10 -10',null,ink,1.25);
    leaf(-17,-19,.96,3.95);ctx.restore();
  }
  function hive({x,y},t){
    place(x,y,1);
    oval(0,0,27,27,'#cb674515','#bc604f',1.2);
    path('M0 -16 q-3 -10 4 -16',null,ink,2);
    for(let i=-2;i<=2;i++){
      const w=19-Math.abs(i)*3;
      path('M-'+w+' '+(i*7)+' q-2 -6 '+w+' -6 q'+(w+2)+' 0 '+w+' 6 q1 6 -'+w+' 6 q-'+w+' 0 -'+w+' -6Z',g(0,i*7-4,0,i*7+5,'#ffdc77','#e2a342'),ink,1.25)
    }
    oval(1,6,5.3,6.5,'#694434');ctx.translate(-18+Math.cos(t)*5,-16+Math.sin(t)*4);
    oval(2,-5,4,6,'#fffdf3',ink,1,.7);oval(0,0,7,4.5,'#ffc85d',ink,1.4);oval(-4,0,3,4,ink);oval(2,0,1.5,4.5,ink);ctx.restore();
  }
  return {fox,fruit,leaf,wing,hive,trunk,path,oval};
}
