'use strict';
// Each moving piece is painted once, in local coordinates, on a separate
// transparent sheet. The cover can use the very same drawings at print size.
const Ink = (() => {
  const tau = Math.PI*2, brown='#744632';
  function pencil(seed) {
    return () => (seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  }
  function sheet(w,h,paint,texture=13) {
    const el = document.createElement('canvas');
    el.width = w; el.height = h;
    const c=el.getContext('2d',{willReadFrequently:true});
    c.lineJoin=c.lineCap='round';
    paint(c);
    const pixels = c.getImageData(0,0,w,h), a=pixels.data, rng=pencil(2984);
    // Fibres in the pencil, stronger in the coloured washes than on blank paper.
    let fibre=0;
    for (let i=0;i<a.length;i+=4) if(a[i+3]) {
      fibre = fibre*.78+(rng()-.5)*.48;
      const d=(rng()+rng()-1+fibre)*texture;
      for (let j=i;j<i+3;j++) a[j]+=d;
    }
    c.putImageData(pixels,0,0);
    return el;
  }
  function tools(c) {
    function path(d,fill,line,width=2) {
      const p=typeof d==='string'?new Path2D(d):d;
      if(fill) { c.fillStyle=fill; c.fill(p); }
      if(line) { c.strokeStyle=line; c.lineWidth=width; c.stroke(p); }
      return p;
    }
    function oval(x,y,w,h,fill,line,width=2,angle=0) {
      const p=new Path2D();
      p.ellipse(x,y,w,h,angle,0,tau);
      return path(p,fill,line,width);
    }
    function gradient(x,y,a,b,...stops) {
      const g=c.createLinearGradient(x,y,a,b);
      stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
      return g;
    }
    const stroke=(d,l,w)=>path(d,null,l,w);
    return {path,stroke,oval,gradient};
  }
  function fin(c) {
    const {path,stroke,gradient}=tools(c);
    path('M7 -9 C-12 -11 -39 -40 -53 -39 Q-66 -39 -62 -24 Q-76 -19 -71 -5 Q-78 8 -69 17 Q-72 33 -59 32 Q-56 44 -43 38 C-25 27 -11 11 6 10Z',gradient(-46,-40,-39,38,'#ffd477','#f69244','#de6942'),brown,2.8);
    stroke('M-59 -26 Q-37 -14 -21 -9 M-65 -6 Q-42 -5 -25 -2 M-64 14 L-22 5 M-55 30 Q-39 20 -28 14','#b96038',2.6);
    stroke('M-57 -30 Q-51 -33 -39 -24 M-67 -15 L-47 -10 M-67 4 L-50 4 M-62 23 L-50 18','#ffe1a499',3.3);
    stroke('M-48 36 Q-37 30 -33 25 M-58 30 Q-49 25 -43 22 M-64 27 L-56 23','#96462b88',1);
  }
  function body(c,expression) {
    const {path,stroke,oval,gradient}=tools(c);
    const rng=pencil(811);
    // Dorsal and anal fins.
    path('M-68 -48 C-96 -75 -82 -97 -75 -92 Q-74 -105 -55 -97 Q-41 -104 -26 -73Z',gradient(-63,-102,-43,-64,'#ffda80','#ed8443'),brown,2.6);
    stroke('M-75 -90 L-63 -69 M-58 -92 L-56 -79','#b8683a',2.4);
    path('M-71 46 Q-88 78 -71 82 Q-62 93 -48 77 L-42 65Z','#f9b961',brown,2.5);
    stroke('M-70 74 L-60 59 M-61 76 L-56 67','#ad653b');
    for (const [x,y,angle,l] of [[-92,-31,-1.1,17],[-30,-92,-.4,21],[7,-98,.08,20],[42,-89,.5,17],[72,-67,.84,14],[-94,28,-2,18],[-64,72,-2.42,17],[-28,92,-2.76,19],[11,96,3.05,16],[51,83,2.63,14]]) {
      c.save(); c.translate(x,y); c.rotate(angle);
      path('M-11 6 Q-4 -'+(l+9)+' 0 -'+l+' Q4 -'+l+' 11 5Z',y>0?'#ffebc4':'#ffbc52',brown,2.6);
      stroke('M-7 0 L-2 -9','#fff4be',2.8); c.restore();
    }
    const silhouette=path('M-97 11 C-103 -25 -83 -71 -48 -87 C-14 -107 37 -104 68 -73 Q99 -43 98 -3 C99 52 55 98 3 99 C-45 102 -91 65 -97 11Z',
        gradient(-53,-86,7,83,'#ffe593','#ffbc49','#f58b36','#e4773f'));
    c.save(); c.clip(silhouette);
    for(let i=0;i<120;i++) {
      const x=rng()*210-105,y=rng()*195-100;
      oval(x,y,6+rng()*17,3+rng()*5,i%2?'#ac4f2b09':'#fff5d812',null,0,-.42);
    }
    path('M-111 5 Q-60 27 -19 24 C18 20 26 -4 51 -4 Q79 -3 107 16 L113 110 L-108 112Z',
      gradient(24,19,7,101,'#fff8de','#fff0cb','#edc28c'),'#ce7e42',1.8);
    stroke('M-89 21 C-64 94 28 118 76 50','#dfaa774f',8);
    stroke('M-80 -45 Q-54 -94 -4 -92 M6 -91 Q30 -90 48 -77','#fff0b8b5',5);
    stroke('M-93 -9 Q-92 -35 -72 -59 M-88 -12 Q-85 -38 -65 -60 M-92 18 Q-89 34 -77 49 M-86 23 L-77 43 M-56 69 Q-39 82 -17 86 M14 93 Q40 89 58 71','#a861357c',1.5);
    for(const [x,y,r] of [[-72,-40,9],[-51,-64,7],[-44,-29,6],[-22,-63,11],[9,-74,6],[-6,-37,5],[-77,-12,4],[-59,-48,3],[-38,-78,3],[1,-55,3],[33,-75,3]]) {
      oval(x,y,r,r*.87,gradient(x,y-r,x,y+r,'#9c522e','#c77336'),'#95542f',1.2,-.42);
      if(r>6) stroke('M'+(x-4)+' '+y+' q1 -4 5 -4','#ffe19d73',1.7);
    }
    for (const [x,y,r] of [[-54,43,8],[-27,69,8],[4,48,7],[24,73,7],[52,52,6],[-18,41,4]]) {
      c.save(); c.translate(x,y); c.rotate(-.13+x*.01);
      path('M-'+r+' 0 Q-2 9 0 '+r+' Q4 6 '+r+' -2','#fff8d5','#cf8951',1.8); c.restore();
    }
    for(let i=0;i<34;i++) {
      const x=rng()*142-81,y=rng()*7+70-.008*x*x;
      stroke('M'+x+' '+y+' l-4 6','#ca834131',1.2);
    }
    c.restore();
    path(silhouette,null,brown,3.2);
    stroke('M-94 25 Q-85 63 -45 86 M12 -101 Q48 -98 68 -76 M92 -39 Q100 -26 101 -2','#92603da8',1.1);
    const blush=c.createRadialGradient(40,13,4,40,13,22);
    blush.addColorStop(0,'#f78062dd'); blush.addColorStop(1,'#f7835f00');
    oval(40,14,24,13,blush);
    stroke('M33 19 l4 -7 M41 19 l4 -7 M49 18 l3 -6','#ce6749',1.6);
    if(expression==='happy') {
      stroke('M35 -18 Q46 -43 60 -19','#513629',6);
    } else if(expression==='ouch') {
      stroke('M35 -37 L60 -22 L34 -14','#5a3728',6);
    } else {
      oval(50,-27,17,20,'#ffefcb','#824e2c',2.7);
      oval(54,-26,13.8,17.3,gradient(48,-29,53,-10,'#362e26','#895122'));
      oval(58,-34,4.8,5.3,'#fffbee');
      oval(50,-20,2.2,2.4,'#f8dda3');
      stroke('M33 -53 Q41 -60 49 -56','#754529',3.6);
    }
    stroke('M83 -12 q4 -4 6 -1','#86552d',3);
    // Pursed coral lips, the cheek crease and gills.
    path('M89 6 Q107 -6 110 6 Q111 12 103 15 C112 22 100 30 89 22 Q82 16 89 6',gradient(99,4,93,24,'#ffcb80','#f3895e'),brown,2.7);
    stroke('M91 14 Q98 16 104 14 M89 15 Q78 15 74 9',brown,2.4);
    stroke('M12 -23 Q20 -11 15 -1 M7 -18 L10 -7','#b46436',2.5);
  }
  function wing(c) {
    const {path,stroke,gradient}=tools(c);
    path('M-1 -6 C-15 -32 -49 -22 -43 -12 Q-56 -5 -45 5 Q-51 16 -35 18 Q-9 22 -1 5Z','#b05f3842');
    path('M0 -8 C-15 -34 -46 -28 -44 -16 Q-56 -10 -47 -1 Q-52 10 -39 11 Q-34 21 -12 10 Q2 5 0 -8Z',gradient(-11,-23,-17,15,'#ffdc84','#fa9945','#e87437'),brown,2.8);
    stroke('M-40 -14 Q-23 -13 -12 -5 M-41 1 Q-23 -3 -14 -1 M-34 10 L-20 4','#b96537',2.2);
    stroke('M-38 -20 Q-26 -25 -11 -13 M-45 -7 L-36 -8','#ffe8a5',2.5);
  }
  function ring(c,narrow,near) {
    const {path,stroke,gradient}=tools(c);
    const edge=narrow?'#8a4834':'#3c6560';
    const colors=narrow?['#ee7945','#ff9965','#d85934']:['#5fb6a6','#8ed4b6','#349486'];
    // Parametric halves of the same hoop, with canvas bindings crossing
    // the inner and outer edges at different angles.
    const lip=narrow?30:17, rx=narrow?48:34;
    function point(t,depth) {
      return [(rx+lip*depth*.87)*Math.sin(t),-(100+lip*depth)*Math.cos(t)];
    }
    function line(from,to,d,drift=0) {
      const pts=[];
      for(let i=0;i<=48;i++) {
        const t=from+(to-from)*i/48;
        const [x,y]=point(t,d);
        pts.push([x+drift*Math.sin(t*9),y+drift*Math.sin(t*13)]);
      }
      return pts;
    }
    function ribbon(a,b,lo,hi,fill,outline,width=1,slant=0) {
      const pts=line(a,b,lo,.39).concat(line(b+slant,a+slant,hi,.45));
      return path('M'+pts.join(' L')+' Z',fill,outline,width);
    }
    c.save();
    if(!near) c.scale(-1,1);
    const start=near?-.22:.18,end=Math.PI-start;
    ribbon(start,end,0,1,gradient(0,-109,10,105,...colors),edge,narrow?4.8:2.9);
    for(const [a,b] of [[.36,.69],[1.37,1.77],[2.46,2.79]]) {
      ribbon(a,b,0,1,gradient(23,-90,70,75,'#fff2cf','#fff9e3','#f4deaf'),edge,narrow?2.7:1.55,.035);
      ribbon(a+.04,a+.09,0,1,'#c997654d',null,1,.035);
    }
    ribbon(start,end,.02,.23,'#64422138');
    ribbon(start,end,.63,.8,'#fffade6b');
    for (const a of [.24,.92,1.04,1.93,2.15,2.88]) {
      stroke('M'+line(a,a+.094,.67).join(' L'),'#fff4cbb5',narrow?3.1:1.7);
    }
    for (const a of [.77,.84,1.21,1.28,2.24,2.31]) {
      stroke('M'+point(a,.14)+' L'+point(a+.05,.43),edge+'91',narrow?1.6:1);
    }
    if(near) {
      for(const sign of [-1,1]) {
        c.save(); c.scale(1,sign);
        // Knotted cloth at the two contact points.
        const w=lip*.57;
        path('M-'+w+' -100 q-4 -'+lip*.5+' 0 -'+lip+' h'+(2*w)+' q4 '+lip*.5+' 0 '+lip+'Z',
          gradient(0,-100-lip,0,-100,'#fff2b9','#ffbd58','#e49343'),edge,narrow?3.5:2.2);
        stroke('M0 -102 v-'+(lip-5),'#fff1c8',lip*.16);
        c.restore();
      }
    }
    c.restore();
  }
  function sprite(w,h,x,y,scale,fn,texture) {
    return sheet(w*scale,h*scale,c=>{
      c.scale(scale,scale); c.translate(x,y); fn(c);
    },texture);
  }
  const tail=sprite(90,100,78,50,2,fin,26);
  const side=sprite(65,60,55,30,2,wing,26);
  const faces=['normal','happy','ouch'].map(e=>sprite(242,250,121,125,2,c=>body(c,e),28));
  const rings=[0,1,2,3].map(i=>sprite(180,280,90,140,2,c=>ring(c,i>1,i%2),28));
  function fish(c,x,y,r,angle,time,face=0) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(r/100,r/100);
    const beat=Math.sin(time*12);
    c.save(); c.translate(-89,0); c.rotate(beat*.21);
    c.drawImage(tail,-78,-50,90,100);
    c.restore();
    c.drawImage(faces[face],-121,-125,242,250);
    c.translate(-16,6); c.rotate(.08-beat*.34);
    c.drawImage(side,-55,-30,65,60);
    c.restore();
  }
  function hoop(c,x,y,r,narrow,near) {
    c.save(); c.translate(x,y); c.scale(r/100,r/100);
    c.drawImage(rings[2*Number(narrow)+Number(near)],-90,-140,180,280);
    c.restore();
  }
  function star(c,x,y,r,on=true) {
    c.save(); c.translate(x,y); c.scale(r/10,r/10);
    const {path,gradient,stroke}=tools(c);
    path('M-2 -8 Q0 -14 2 -8 L4 -4 L9 -3 Q13 -2 9 2 L6 5 L6.8 9 Q7.5 13 3 10 L0 8 L-5 10 Q-8 11 -7 7 L-6 4 L-10 0 Q-13 -3 -8 -4 L-4 -4Z',on?gradient(0,-9,0,9,'#fff193','#ffc553','#efa34b'):'#eee2ce',on?'#ab6835':'#bfaf97',1.6);
    stroke('M-6 -1 L-2 -2 L0 -6','#fff9dc',2);
    c.restore();
  }
  function bubble(c,x,y,r) {
    const {oval,stroke}=tools(c);
    oval(x,y,r,r*.96,'#f8fffa63','#579d9a99',r*.11);
    stroke('M'+(x-r*.69)+' '+y+' q'+r*.05+' -'+r*.49+' '+r*.5+' -'+r*.64,'#fffff5eb',r*.26);
    stroke('M'+(x+r*.2)+' '+(y+r*.76)+' q'+r*.4+' -'+r*.1+' '+r*.5+' -'+r*.44,'#70b6b994',r*.14);
  }
  return {fish,hoop,star,bubble,sheet,pencil,tools};
})();
