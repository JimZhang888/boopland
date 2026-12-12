/* All measurements are in rink coordinates. The same paint routines draw the
   score portraits, the rink pieces and the little programme illustrations. */
const IceArt = (() => {
  'use strict';
  const ink='#604e40', cream='#fff8e7', foam='#fffdf1', blue='#398785', red='#cb6554';
  const coats=[
    ['#eeb36b','#b87742','#fff2d9','#4b9690','#31706e'],
    ['#adbcc1','#758895','#fff8e8','#db7761','#ab5347'],
    ['#e5bc94','#915d48','#fff1d6','#d06d55','#a14f41'],
    ['#797979','#524e50','#fff5df','#d56c57','#91483e'],
    ['#eee1c5','#645450','#fff7e3','#da735b','#9b4940']
  ];
  function seeded(seed) {
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  }
  function canvas(w,h,s,draw) {
    const a=document.createElement('canvas');
    a.width=Math.round(w*s); a.height=Math.round(h*s);
    const c=a.getContext('2d');
    c.scale(a.width/w,a.height/h); c.lineCap=c.lineJoin='round'; draw(c);
    return a;
  }
  function path(c,d,fill,stroke=ink,w=1.5) {
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
    return p;
  }
  function oval(c,x,y,a,b,f,k,w,r=0) {
    const p=new Path2D();p.ellipse(x,y,a,b,r,0,Math.PI*2);return path(c,p,f,k,w);
  }
  function line(c,d,k,w){path(c,d,null,k,w)}
  function at(c,x,y,a,s,draw) {
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);draw(c);c.restore();
  }
  function wash(c,y,z,...colors) {
    const g=c.createLinearGradient(0,y,0,z);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col)); return g;
  }
  function grain(c,strength=10) {
    const rng=seeded(516);
    const img=c.getImageData(0,0,c.canvas.width,c.canvas.height),d=img.data;
    for(let i=0;i<d.length;i+=4){
      const m=(rng()+rng()-1)*strength;
      d[i]+=m;d[i+1]+=m;d[i+2]+=m;
    }
    c.putImageData(img,0,0);
  }
  function sparkle(c,x,y,s,f=cream,k='#c09150') {
    at(c,x,y,0,s,()=>path(c,'M0 -10 Q1 -2 8 0 Q1 1 0 10 Q-2 2 -8 0 Q-1 -1 0 -10Z',f,k,1));
  }
  function fish(c,f,k,w=1) {
    path(c,'M-11 0 Q-3 -11 7 -2 L12 -6 Q10 0 12 6 L7 2 Q-3 11 -11 0Z',f,k,w);
    oval(c,-5,-1,1.1,1.2,k||ink,null);
    line(c,'M-1 -4 Q2 0 -1 4',k||ink,w*.77);
  }
  function cat(c,id,mood=0) {
    const [fur,stripe,bib,knit,dark]=coats[id];
    // Mitten tucked under a striped wool scarf.
    path(c,'M-33 47 Q-32 21 -19 16 L22 16 Q34 28 33 46 Q2 55 -33 47Z',bib);
    path(c,'M15 28 Q34 25 43 39 L38 46 Q27 38 14 42Z',knit);
    line(c,'M31 41 L36 34 M34 43 L39 36',cream,2);
    path(c,'M-32 21 Q-37 34 -28 37 Q-7 45 25 37 Q37 34 31 20Z',dark);
    path(c,'M-33 16 Q0 23 32 16 Q40 28 29 32 Q-3 42 -31 30 Q-37 28 -33 16Z',knit);
    line(c,'M-30 26 Q-1 36 30 27',cream,2.5);
    for(let i=-22;i<=24;i+=6)line(c,'M'+i+' 29 l-1 5',dark,1);
    const head=path(c,'M-37 -10 Q-43 -43 -36 -44 Q-31 -46 -16 -31 Q-6 -34 2 -33 L-2 -37 Q7 -37 13 -31 Q34 -47 36 -43 Q41 -36 37 -11 Q49 6 34 21 L38 21 Q27 33 0 32 Q-23 33 -39 20 L-35 20 Q-49 6 -37 -10Z',wash(c,-34,29,fur,fur,bib),ink,1.9);
    c.save();c.clip(head);
    path(c,'M-47 11 Q-21 9 -12 -1 Q0 -21 12 -2 Q27 12 47 9 V39 H-48Z',bib,null);
    if(id===4)path(c,'M-45 -50 L-5 -50 Q6 -20 -20 4 Q-32 10 -45 6Z','#df955c',null);
    if(id>=2)path(c,'M-6 -38 Q-7 -18 7 -5 Q23 11 41 5 L43 -44Z',stripe,null);
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      if(id<3){
        path(c,'M45 -5 Q23 -3 32 0 L43 2 M45 4 Q25 5 34 8 L44 10',stripe,null);
        path(c,'M10 -35 Q7 -12 17 -31Z',stripe,null);
      }
      path(c,'M21 -29 Q31 -39 34 -38 L33 -18Z','#edac95','#875f4b',1.1);
      line(c,'M24 -27 L30 -27 L28 -25 L34 -23',bib,2.3);
      line(c,'M14 -14 Q18 -17 22 -14',ink,1.4);
      oval(c,25,7,7,3.8,'#f090776e',null);
      line(c,'M21 8 l2 -3 M25 9 l2 -3','#c67861',1);
      if(mood>0)line(c,'M10 0 Q15 -10 21 0','#493c34',2.5);
      else if(mood<0) line(c,'M10 1 Q16 7 21 0 M14 6 L13 11','#554339',2.3);
      else {
        oval(c,15,-1,3.7,5.25,'#413836',null);
        oval(c,14,-3.2,1.35,1.6,foam,null);
        oval(c,16,1.6,.7,.8,'#c59360',null);
      }
      c.restore();
    }
    if(id<2)path(c,'M-4 -35 Q0 -9 5 -35Z',stripe,null);
    if(mood>0)path(c,'M-6 12 Q0 27 6 12Z','#d87c6e',ink,1.4);
    line(c,'M0 8 C-2 14 -8 13 -9 10 M0 8 Q6 16 9 10',ink,1.7);
    path(c,'M-3 5 Q0 3 3 5 Q2 9 0 9 Q-3 8 -3 5Z','#b57363',ink,1.25);
    c.restore();
    line(c,'M32 8 l14 -3 M31 12 l14 3 M-32 8 l-13 -4 M-32 12 l-14 3',ink,1.35);
    oval(c,-1,37,6.3,6.7,'#f7cd72',ink,1.2);
    line(c,'M-3 35 h4 M-1 40 v3',ink,1.4);
    if(mood>0){sparkle(c,-42,-25,.75,'#f5cf78');sparkle(c,42,-14,.5)}
  }
  function paw(c,id) {
    const [fur,stripe,bib,col,dark]=coats[id];
    oval(c,0,3,33,32,dark,'#564a42',1.65);
    oval(c,0,-.6,33.3,32.7,col,ink,1.6);
    oval(c,.3,-1,29.6,28.9,null,'#fff7d794',1.35);
    line(c,'M-28 -14 Q-25 -22 -16 -27 M-13 -28 L-10 -29','#fffbea',2);
    path(c,'M-23 8 Q-8 35 20 18 Q17 26 8 27 Q-20 32 -23 8','#60412834',null);
    const shape=path(c,'M-21 -6 C-24 -19 -16 -25 -10 -21 C-7 -30 2 -30 5 -24 Q14 -28 18 -16 C25 -16 28 -5 22 2 Q25 21 3 23 C-19 24 -27 9 -21 -6Z',wash(c,-15,24,foam,bib,fur),ink,1.45);
    c.save();c.clip(shape);
    path(c,'M-26 -13 Q-15 -8 -16 4 Q-9 20 4 24 H-30 M13 -25 Q15 -13 26 -8 V-27',fur,null);
    line(c,'M-22 -1 l5 3 M-23 4 l6 3',stripe,1.8);
    c.restore();
    line(c,'M-10 -21 L-9 -17 M5 -24 L5 -19 M18 -16 L16 -12','#85614c',1.1);
    for(const [x,y,a] of [[-14,-10,-.37],[-4,-16,-.09],[7,-15,.2],[16,-6,.49]]){
      oval(c,x,y,3.9,5.2,'#eea491','#965f51',1,a);
      oval(c,x-.8,y-1.5,1,1.2,'#ffdfc4',null);
    }
    path(c,'M-11 5 C-5 -5 -1 -6 3 -3 Q6 -2 11 5 C16 12 9 17 2 14 Q-1 13 -6 15 C-14 17 -17 11 -11 5Z','#ed9a87','#95614e',1.25);
    line(c,'M-9 6 L-6 2 M-10 9 L-10 10','#ffd6bb',1.7);
  }
  function puck(c) {
    oval(c,0,2,15,14,'#384450','#393535',1.5);
    for(let x=-12;x<=12;x+=3){let y=Math.sqrt(225-x*x);line(c,'M'+x+' '+(y-3)+' l.4 2.4','#798588',.9)}
    oval(c,0,-1.4,15,14,wash(c,-14,11,'#617686','#384556'),'#413d3c',1.5);
    oval(c,0,-1.4,12,11,null,'#aec8c2',.85);
    line(c,'M-13 -6 Q-11 -11 -6 -13','#e1efde',1.3);
    at(c,0,-1.5,-.25,.72,()=>fish(c,'#ffdc90','#534941',1.25));
  }
  function bumper(c) {
    oval(c,0,2,20,20,'#b67949',ink,1.2);
    oval(c,0,0,20,19,'#ffce6d',ink,1.4);
    oval(c,0,-1,15,14,'#f4ae54','#a77046',1.1);
    line(c,'M-16 -6 Q-12 -14 -6 -15',cream,2);
    sparkle(c,0,-1,1.32,foam,'#a3653f');
  }
  function cup(c) {
    path(c,'M-24 -22 H-41 Q-42 0 -21 4 M24 -22 H41 Q42 0 21 4',null,ink,8);
    line(c,'M-24 -22 H-41 Q-42 0 -21 4 M24 -22 H41 Q42 0 21 4','#f9cf73',4.5);
    path(c,'M-6 6 H6 Q1 27 19 28 V33 H-19 V28 Q-2 28 -6 6Z','#efae54');
    path(c,'M-29 -29 C-27 29 27 29 29 -29Z',wash(c,-25,10,'#f3bd5f','#ffe499','#e49c4d'),ink,2);
    path(c,'M-32 -32 Q-2 -34 32 -32 L31 -25 H-31Z','#ffdb85');
    line(c,'M-20 -20 Q-20 -13 -15 -6',cream,3.2);
    at(c,0,-9,-.3,1.15,()=>fish(c,cream,'#aa6b37',1.5));
    path(c,'M-22 32 H22 L24 42 H-24Z',blue);
    for(let x of [-10,0,10])sparkle(c,x,37,.39,cream);
    sparkle(c,-45,7,1,'#ffcf77');sparkle(c,40,-35,.8,'#ffcf77');
  }
  return {canvas,seeded,grain,at,oval,path,line,wash,sparkle,fish,cat,paw,puck,bumper,cup,cream,ink,blue,red};
})();