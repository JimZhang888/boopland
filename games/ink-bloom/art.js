'use strict';
const Art = (() => {
  const TAU = Math.PI*2;
  const ink = '#594937';
  const palettes = [
    ['#ef8578','#c95454','#ffc1a2','#ffd76f','#ffe9de'],
    ['#ffcf61','#e69933','#ffed9d','#805137','#fff1c8'],
    ['#85bce2','#527cad','#c6e6fc','#fff7d6','#dceefa'],
    ['#b8a0dc','#8264b5','#f7dafa','#ffca7c','#ede3f8'],
    ['#76c3a4','#399576','#c9efac','#ffefa6','#d9f4df']
  ];
  function random(seed) {
    return () => (seed = seed * 16807 % 2147483647) / 2147483647;
  }
  function shape(g, path, fill, line=ink, width=1) {
    if (typeof path==='string') path=new Path2D(path);
    if(fill){g.fillStyle=fill;g.fill(path)}
    if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(path)}
  }
  function oval(g,x,y,a,b,fill,line=null,width=1,angle=0) {
    const path=new Path2D();
    path.ellipse(x,y,a,b,angle,0,TAU);
    shape(g,path,fill,line,width);
  }
  function at(g,x,y,scale,angle,paint) {
    g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
    paint(g);g.restore();
  }
  function star(g,x,y,r,fill='#ffda69',line=ink) {
    const path=new Path2D();
    for(let j=0;j<10;j++) {
      const angle=TAU*j/10-1.61, radius=r*(j%2?.53:1);
      path.lineTo(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius);
    }
    path.closePath();shape(g,path,fill,line,r*.115);
  }
  function leaf(g,light=false) {
    shape(g,'M0 0 Q-16 -9 -4 -27 Q0 -31 1 -37 Q20 -15 0 0Z',light?'#bed08b':'#96b580','#616544',1.18);
    shape(g,'M0 1 Q4 -16 0 -29 M1 -8 L-5 -17 M1 -14 L7 -21',null,'#6f8056',.94);
    shape(g,'M-7 -15 Q-7 -21 -3 -24',null,'#fffbca99',1.6);
  }
  const petals = [
    'M-3 2 C-8 -7 -28 -12 -23 -28 C-21 -36 -16 -39 -9 -40 Q-3 -45 5 -42 C16 -44 25 -31 21 -21 Q17 -8 3 2Z',
    'M-2 0 C-6 -10 -15 -36 -5 -41 Q2 -46 7 -39 C14 -32 7 -11 2 0Z',
    'M0 1 C-17 0 -31 -19 -26 -31 Q-21 -43 -9 -41 Q-2 -40 1 -34 C8 -47 27 -40 26 -27 Q25 -9 0 1Z',
    'M0 1 C-16 -9 -18 -24 -9 -34 Q-2 -42 0 -47 C5 -39 18 -32 14 -20 Q12 -6 0 1Z',
    'M0 3 Q-9 0 -19 -8 C-45 -28 -15 -52 0 -33 C14 -51 43 -26 22 -10 Q12 -2 0 3Z'
  ];
  function flower(g,k,variant=0) {
    const rand=random(9183+variant*4375+k*70), [base,shade,light,core]=palettes[k];
    const count=[5,10,4,6,3][k], radius=[11,15,10,9,8][k];
    g.lineJoin=g.lineCap='round';
    oval(g,0,4,36,36,'#64411c16');
    const drawOrder=Array.from({length:count},(_,i)=>i).sort((a,b)=>a%2-b%2);
    for (const j of drawOrder) {
      at(g,0,0,.97+.07*rand(),j*TAU/count+(rand()-.5)*.12+(k===2?.79:0),()=>{
        const path=new Path2D(petals[k]);
        shape(g,path,base,'#5e473b',1.25);
        g.save();g.clip(path);
        shape(g,'M-30 -31 Q6 -8 36 -34 L40 8 H-35Z',shade+'87',null);
        shape(g,'M-32 -24 C-19 -50 4 -27 27 -40 L27 -50 H-34Z',light+'b8',null);
        const a=k===1?4:k===3?7:13;
        shape(g,`M0 -7 Q-1 -17 ${-a} -27 M2 -8 Q3 -17 ${a} -23 M0 -13 L0 -29`,null,shade+'bc',.96);
        oval(g,-a,-32,2,4,'#fff9cb8a',null,0,.6);
        for(let n=0;n<12;n++) oval(g,(rand()-.5)*33,-rand()*37,.35+rand()*.7,.85,rand()<.5?shade+'81':'#fffbea74');
        g.restore();
      });
    }
    oval(g,0,1.6,radius+1,radius,shade+'aa');
    oval(g,0,0,radius,radius*.97,core,ink,1.28);
    for(let i=0;i<8;i++) {
      const ang=TAU*i/8;
      const x=Math.cos(ang)*radius,y=Math.sin(ang)*radius;
      oval(g,x*.66,y*.66,1.25,1.35,k===1?'#f1b969':'#a46c3c');
      if(k===0||k===2) oval(g,x*1.36,y*1.36,1.28,1.4,'#694738');
    }
    oval(g,-2,-2,2.5,1.8,'#fff4beab');
    oval(g,2,2,1.35,1.45,ink);
  }
  function bee(g) {
    g.lineJoin=g.lineCap='round';
    shape(g,'M-11 0 L-23 0 L-14 6 M8 -3 Q12 -18 21 -16 M11 -2 Q19 -15 25 -10 M-4 10 l-3 6 M4 10 l1 6',null,ink,1.65);
    oval(g,21,-16,1.8,1.7,ink);oval(g,25,-10,1.8,1.8,ink);
    oval(g,-2,2,16,11,'#ffca55',ink,1.7);
    shape(g,'M-9 -8 Q-15 1 -9 12 L-4 13 Q-8 2 -3 -9Z M0 -9 Q-5 1 1 13 L6 11 Q2 1 6 -8Z','#625040',null);
    oval(g,12,2,9,9,'#665344',ink,1.5);
    oval(g,15,0,1.7,2,'#fff6dc');oval(g,15,5,2.6,1.4,'#f8a381');
    shape(g,'M-4 -6 C-23 0 -30 -16 -20 -18 C-12 -20 -7 -12 -4 -6Z M-4 -6 C-18 -18 -9 -31 -1 -24 Q5 -17 -4 -6Z','#fffef1f2',ink,1.44);
    shape(g,'M-4 -6 L-17 -13 M-4 -6 L-5 -19',null,'#a7bfc0',1.2);
  }
  function stamp(g,k) {
    g.lineJoin=g.lineCap='round';
    oval(g,0,6,43,42,'#89613b25');
    oval(g,0,3,43,42,'#d9b38a',ink,1.5);
    shape(g,'M-24 36 l2 4 M-19 39 l2 4 M-11 40 l1 4 M7 41 l0 3 M13 39 l-1 4 M23 36 l-2 3',null,'#94754e',1.1);
    oval(g,0,-2,43,42,'#fff9e9',ink,1.55);
    oval(g,.5,-2,38,37,palettes[k][4],palettes[k][1],1.35);
    at(g,0,-2,.74,-.09,g=>flower(g,k));
  }
  function paper() {
    const c=document.createElement('canvas'), n=c.width=c.height=220;
    const g=c.getContext('2d'), d=g.createImageData(n,n), rand=random(362);
    for(let i=0;i<d.data.length;i+=4) {
      const color=rand()>.54?255:60;
      d.data.set([color,color-9,color-20,Math.floor(rand()*14)],i);
    }
    g.putImageData(d,0,0);
    for(let i=0;i<80;i++) oval(g,rand()*n,rand()*n,.4,rand()*4,'#6b4b2a10',null,0,rand()*TAU);
    return c.toDataURL();
  }
  return {ink,random,palettes,shape,oval,at,star,leaf,flower,bee,stamp,paper};
})();
