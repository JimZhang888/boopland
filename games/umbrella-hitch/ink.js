/* Illustrations are inked once on transparent paper. All anchors are on
   the ground unless the drawing is used as a small icon. */
window.RainInk = (() => {
  'use strict';
  const ink='#654a3a', soft='#987358', dark='#4e4135';
  const fabrics=[
    ['#ffb39a','#ee8265','#cc5e48','#f59b7c','#b55038'],
    ['#acdce3','#70afc2','#4f90a5','#93c9d2','#39748b'],
    ['#ffe4a2','#f5bf59','#db8e3b','#ffcf78','#a96b2b'],
    ['#c2ddae','#86b791','#639379','#a8c997','#577f61'],
    ['#e1c4de','#b397c2','#947ea6','#c9a8c9','#76648b']
  ];
  let c;
  function path(d,fill,stroke=ink,w=1.8){
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke&&w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  const line=(d,s=ink,w=1.5)=>path(d,null,s,w);
  function oval(x,y,a,b,f,s=null,w=1.5,rot=0){
    const p=new Path2D();p.ellipse(x,y,a,b,rot,0,Math.PI*2);path(p,f,s,w);
  }
  function shade(x,y,u,v,...stops){
    const g=c.createLinearGradient(x,y,u,v);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
  }
  const sprites={};
  function stamp(name,w,h,x,y,draw,scale=2){
    const canvas=document.createElement('canvas');
    canvas.width=w*scale; canvas.height=h*scale;
    c=canvas.getContext('2d',{willReadFrequently:true});
    c.scale(scale,scale);c.translate(x,y);
    c.lineJoin='round'; c.lineCap='round';draw();
    // Stable flecks in the pigment, even when the sprite is moving.
    let seed=617;
    const data=c.getImageData(0,0,canvas.width,canvas.height), b=data.data;
    for(let i=0;i<b.length;i+=4)if(b[i+3]){
      seed=seed*16807%2147483647;
      const strength=(seed/2147483647-.5)*19;
      b[i]+=strength;b[i+1]+=strength;b[i+2]+=strength;
    }
    c.putImageData(data,0,0);
    sprites[name]={canvas,w,h,x,y};
  }
  function paint(ctx,name,x,y,k=1,flip=false,v=1,angle=0){
    const p=sprites[name];ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.scale(flip?-k:k,k*v);ctx.drawImage(p.canvas,-p.x,-p.y,p.w,p.h);ctx.restore();
  }
  function canopy(i){
    const [light,mid,shadow,satin,seam]=fabrics[i];
    path('M-2 -25 Q-2 -35 1 -35 Q3 -35 3 -24','#956749');
    line('M0 4 L1 52 Q1 63 10 61 Q16 60 16 53',ink,5.3);
    line('M0 4 L1 52 Q1 63 10 61 Q16 60 16 53','#d79a60',2.2);
    line('M1 27 L1 45','#ffdda1',1);
    path('M-76 28 Q-57 17 -43 21 L-18 25 Q0 16 20 25 L47 23 Q63 20 76 28 Q62 9 3 10 Q-62 6 -76 28Z',shadow);
    const outline='M-76 28 C-69 -9 -38 -29 1 -29 C38 -29 70 -8 76 28 Q62 18 47 28 Q32 17 17 27 Q0 17 -17 27 Q-34 17 -47 28 Q-63 18 -76 28Z';
    path(outline,shade(-2,-31,0,29,light,mid,shadow),ink,2.3);
    path('M1 -29 Q-38 -27 -47 28 Q-34 17 -17 27 Q-15 -10 1 -29Z',shade(0,-29,0,30,'#fff2cc',light,satin),seam,1.2);
    path('M1 -29 Q39 -25 47 28 Q32 17 17 27 Q16 -13 1 -29Z',shade(0,-30,0,30,light,satin,mid),seam,1.3);
    line('M-75 22 Q-63 13 -47 22 Q-34 12 -17 21 Q1 11 17 21 Q33 12 47 22 Q61 13 75 22','#fff7ddae',1.4);
    c.setLineDash([2.3,3]);line('M-47 18 Q-33 8 -17 17 M17 17 Q33 8 46 18',seam,.9);c.setLineDash([]);
    line('M-69 8 Q-57 -12 -36 -18 M-58 -4 l5 -5 M-12 -1 Q-10 -11 -4 -18', '#fff7d9ac',2.4);
    line('M55 -2 Q66 9 70 18 M49 -5 Q55 -1 58 5 M33 -8 L38 1 M-30 6 L-33 13',seam,.9);
    line(outline,ink,2.1);
    for (let x of [-76,-47,-17,17,47,76])oval(x,28,1.7,2.1,'#c48952',ink,1);
    oval(1,-29,5.5,2.3,'#b17848',ink,1.4);
    line('M-2 -29 L1 -30','#ffdb94',1.2);
  }
  function mouse(jump,blink){
    // Feet, long tapering tail, trailing scarf, body and near ear.
    path('M-23 -18 C-55 -12 -54 -36 -72 -26 Q-78 -22 -75 -17 Q-75 -25 -65 -24 C-55 -20 -51 -6 -25 -11Z','#e7a097','#87594a',1.4);
    line('M-34 -14 Q-45 -13 -54 -21','#ffd1b7',1.2);
    path(jump?'M-16 -13Q-34 -7 -37 -15Q-42 -19 -46 -17Q-51 -7 -34 -5Q-26 -1 -13 -4Z':'M-18 -16 Q-27 -13 -28 -4 Q-27 1 -17 0 Q-9 1 -14 -4 L-19 -6 L-11 -12Z','#ffe1c1');
    path('M2 -28 Q-33 -42 -37 -20 C-42 -3 -22 -3 -10 -4 Q10 -3 17 -18L13 -33Z',shade(-18,-34,-20,-4,'#deb182','#ac7754','#f8dfbe'),ink,2.2);
    path('M-31 -22 Q-33 -14 -25 -10 Q-8 -4 2 -15 L8 -10 Q-8 -2 -26 -7 Q-42 -10 -31 -22','#f9e3c3',null);
    line('M-31 -22l5 -4 M-34 -19l4 -3 M-20 -24l3 -3 M-21 -20l5 -4 M-12 -24l3 -3','#996748',1.3);
    path(jump?'M-5 -12 Q5 -3 13 -6 Q24 -11 23 -3 Q18 4 5 1 Q-3 0 -10 -5':'M-6 -12 Q6 -6 9 -7 Q17 -7 14 -1 Q13 2 1 1 Q-9 -1 -10 -6', '#ffe6ca');
    path('M-5 -31 Q-14 -46 -33 -41 Q-49 -37 -51 -44 Q-49 -32 -44 -31 L-48 -27 Q-28 -26 -23 -32 Q-12 -30 -6 -26Z',shade(-35,-44,-34,-26,'#ff9e70','#d65037'),'#874235',1.8);
    line('M-43 -36 Q-36 -35 -30 -37 M-39 -30l8 -2','#ffd494',1.4);
    path('M-7 -40 Q-21 -30 -1 -16 Q11 -12 19 -23L10 -29Z','#dd6245','#8f4533',1.7);
    line('M-9 -33 Q-10 -24 5 -20','#ffb375',2);
    path('M16 -46 C13 -62 22 -70 33 -65 Q47 -60 37 -43Z','#c99067',ink,2);
    oval(29,-54,7,8,'#f6b8a3');
    path('M-9 -42 Q-4 -58 14 -56 Q32 -56 39 -40 Q42 -34 49 -34 C53 -22 35 -15 21 -15 Q-10 -13 -9 -42Z',shade(7,-57,11,-19,'#e6b582','#d09d72','#f3c79b'),ink,2.2);
    path('M47 -33 Q35 -38 26 -29 Q20 -23 -3 -30 Q1 -18 17 -16 Q42 -14 48 -29Z','#fff2da',null);
    line('M4 -52 Q10 -59 6 -60 Q19 -59 22 -54','#906043',1.3);
    path('M-1 -30 C-21 -24 -33 -41 -25 -57 C-17 -73 7 -67 9 -49 Q10 -41 5 -37',shade(-20,-65,-10,-31,'#ebbf92','#c88e64'),ink,2.1);
    oval(-10,-48,12.6,13.8,shade(-11,-64,-9,-33,'#ce8275','#f7baa8','#ffdfba'),'#ae6951',1.1,-.34);
    line('M-21 -54 Q-15 -63 -7 -60 M-5 -38l4 -3 M-9 -38l4 -4','#ffddbe',1.5);
    line('M13 -52l4 -1 M16 -49l4 -2 M8 -37l4 -2','#aa7452',1.3);
    oval(15,-31,7.5,3.6,'#ea9279b8');
    line('M11 -30l2 -3 M15 -30l2 -3','#ffe4b7',1);
    if(blink)line('M20 -39 Q24 -36 28 -40',dark,2);
    else {oval(24,-39,3.7,4.9,'#473429');oval(25,-41,1.35,1.5,'#fff7e5')}
    line('M31 -28 Q34 -24 37 -29 M43 -27l9 2 M42 -25l7 4',ink,1.3);
    oval(48,-33,4,3.4,'#7b4936','#533327',1.4,-.2);oval(49,-34,1.4,1,'#ffdfa7');
    path(jump?'M6 -18 Q10 -26 24 -17 Q32 -22 36 -17 Q41 -11 32 -9 Q10 -7 6 -13':'M5 -20 Q8 -14 14 -13 Q21 -19 25 -14 Q32 -9 22 -7 Q9 -4 3 -14', '#ffe6c8',ink,1.7);
    line(jump?'M35 -15l-3 1 M36 -12l-3 1':'M24 -12l-3 1 M25 -9l-3 1','#b5755c',1);
  }
  function cheese(){
    path('M-37 -4 L-37 -40 L6 -60 Q33 -56 39 -34 L39 -8 Q18 4 -37 -4Z',shade(-34,-53,0,-3,'#ffeb97','#ffce51','#efa23c'),'#975b2e',2.3);
    path('M-37 -40 L5 -61 Q14 -60 19 -56 Q14 -46 29 -49 Q38 -42 39 -34 Q-1 -29 -37 -40Z','#ffe891','#98572a',2.1);
    path('M29 -34 Q35 -34 39 -34 L39 -7 Q35 -4 28 -4Z','#d89132',null);
    line('M-33 -38 Q-5 -30 31 -32 M-29 -42 L5 -57','#fff5bc',2.4);
    for(let [x,y,r] of [[-21,-24,6],[10,-13,7],[21,-25,3],[-8,-11,3],[-1,-44,6],[13,-40,2]]){
      oval(x,y,r,y<-35?r*.5:r,'#d98934','#ffde75',1.7);
      line('M'+(x-r*.7)+' '+y+'q1 -'+r*.8+' '+r+' -'+r*.65,'#b8782b',1.2);
    }
  }
  function biscuit(){
    const d='M-4 -21 Q0 -28 5 -21 L11 -11 L21 -9 Q30 -7 23 1 L16 9 L17 19 Q17 27 8 22 L0 18 L-10 23 Q-18 26 -17 17 L-16 8 L-23 0 Q-29 -7 -21 -9 L-10 -11 Z';
    path(d,'#e39a3b','#a05d2d',2.1);c.translate(0,-3);
    path(d,shade(0,-20,2,16,'#fff0a0','#ffce66','#f9b545'),'#a46029',1.8);
    c.scale(.79,.79);c.setLineDash([2,4]);line(d,'#cb7a28',2);c.setLineDash([]);
    oval(-5,-4,2.7,3.4,ink);oval(6,-4,2.7,3.4,ink);
    line('M-3 3 Q0 8 4 3',ink,1.8);
  }
  function awning(){
    path('M-44 -2 L-43 -43 L42 -43 L43 -2 Z','#e5af77');
    path('M-36 -2 L-36 -25 Q-35 -54 0 -49 Q36 -49 35 -21 L35 -2 Z','#856550');
    path('M-13 -3 v-15 q10 -18 25 -9 v24','#574a3e',null);
    for(let j=0;j<6;j++){
      let x=-51+17*j,u=-39+13*j;
      path('M'+x+' -46 L'+u+' -72 h13 L'+(x+17)+' -46 v6 q-7 12 -17 0Z',j%2?'#fff0ce':'#cf7156',ink,1.6);
      line('M'+(x+2)+' -46h14',j%2?'#cbb891':'#9b5840',1.2);
    }
    line('M-46 -2h93','#845433',3);
    line('M-46 -4h92','#eab578',2);
  }
  function prepare(){
    for(let i=0;i<fabrics.length;i++)stamp('u'+i,164,106,82,38,()=>canopy(i));
    for(let i=0;i<3;i++)stamp('m'+i,140,78,81,72,()=>mouse(i===1,i===2),3);
    stamp('cheese',88,76,44,68,cheese,3);
    stamp('cookie',60,62,30,31,biscuit,3);
    stamp('shop',114,86,57,79,awning);
  }
  return {prepare,paint,fabrics};
})();
