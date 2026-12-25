/* Original pencil and wash artwork. Paths are in local illustration units.
   Keep the paper tooth on each sprite fixed while the actor moves. */
(() => {
  'use strict';
  const cache = new Map();
  let c, seed;
  function rand() { seed = (Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  const umber = '#78513a', dark = '#583723';
  function layer(x,y,sx,sy,angle,draw) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy); draw(); c.restore();
  }
  function wash(x,y,r,...stops) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));
    return g;
  }
  function blend(x,y,u,v,...stops) {
    const g=c.createLinearGradient(x,y,u,v);
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));
    return g;
  }
  function paint(p,fill,stroke,w) {
    if (fill) {c.fillStyle=fill; c.fill(p);}
    if (stroke) {
      c.strokeStyle=stroke; c.lineWidth=w; c.stroke(p);
      if (w>=1.2) {
        c.save(); c.translate(-.38,.48); c.lineWidth=w*.65; c.globalAlpha*=.36; c.stroke(p); c.restore();
      }
    }
  }
  function path(d,fill,stroke,w=1.65) { paint(new Path2D(d),fill,stroke,w); }
  function line(d,stroke=umber,w=1.2) { path(d,null,stroke,w); }
  function oval(x,y,a,b,fill,stroke,w=1.6,rotation=0) {
    const p=new Path2D(); p.ellipse(x,y,a,b,rotation,0,Math.PI*2); paint(p,fill,stroke,w);
  }
  function dot(x,y,r,color) {oval(x,y,r,r,color);}
  function clip(d,draw) {c.save(); c.clip(new Path2D(d)); draw(); c.restore();}
  function hatch(x,y,w,h,n,color,dx=4,dy=-5) {
    for(let i=0;i<n;i++) {
      const a=x+rand()*w, b=y+rand()*h, k=.5+rand()*.8;
      line('M'+a+' '+b+'l'+k*dx+' '+k*dy,color,.4+rand()*.8);
    }
  }
  function texture(ctx,w,h,strength) {
    const im=ctx.getImageData(0,0,w,h), data=im.data;
    let state=2032312;
    function noise() {state=(Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296-.5;}
    const coarse=Float32Array.from({length:((w>>3)+2)*((h>>3)+2)},noise);
    for(let y=0,i=0;y<h;y++) {
      let prior=0;
      for(let x=0;x<w;x++,i+=4) {
        if(data[i+3]===0) continue;
        prior=prior*.58+noise()*.63;
        const grain=(noise()+prior+coarse[(y>>3)*((w>>3)+2)+(x>>3)]*.28)*strength;
        data[i]+=grain; data[i+1]+=grain; data[i+2]+=grain;
      }
    }
    ctx.putImageData(im,0,0);
  }
  function sprite(ctx,key,x,y,s,angle,builder,flip=false,r=124) {
    if(!cache.has(key)) {
      const a=document.createElement('canvas');
      a.width=a.height=r*4;
      c=a.getContext('2d',{willReadFrequently:true}); seed=426905;
      c.scale(2,2); c.translate(r,r); c.lineCap=c.lineJoin='round';
      builder(); texture(c,a.width,a.height,22);
      cache.set(key,a);
    }
    ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
    ctx.scale(flip?-s:s,s); ctx.drawImage(cache.get(key),-r,-r,2*r,2*r); ctx.restore();
  }
  function blush(x,y) {
    layer(x,y,1,.59,0,()=>{
      dot(0,0,21,wash(0,0,21,'#eb73659e','#f5846480','#f2756200'));
      line('M-7 4l3 -8M0 6l3 -9M7 5l3 -8','#b65f498f',1.1);
    });
  }
  function eyes(fox,mood) {
    for (const side of [-1,1]) {
      const x=side*(fox?26:24)+7;
      layer(x,fox?6:5,side,1,0,()=>{
        if(mood==='hit') line('M5 -6L-4 0L5 5',dark,3.4);
        else if(mood==='happy') line('M-5 2 Q0 -7 6 1',dark,3.4);
        else if(mood==='blink') line('M-5 1Q0 4 5 0',dark,2.8);
        else {
          oval(0,0,4.65,6.55,blend(0,-4,0,6,'#3f2a20','#754630'),dark,1);
          oval(-.9,-2.7,1.5,1.85,'#fff9df');
          dot(1.8,3.2,.85,'#e6ad75');
        }
        if(mood==='aim') line('M-6 -10q4 -1 10 -5',umber,2.65);
        else if(!fox) line('M-4 -14q4 -3 8 -1','#925f39',2);
      });
    }
    blush(-33,18); blush(45,16);
    if(!fox) {
      oval(8,21,21,16,wash(6,15,24,'#fff4cf','#ffe5b5','#efc08b'),'#bd864a80',1.1);
      hatch(-7,11,29,3,10,'#ffebc7',-2,3);
    }
    path('M1 14 C-1 8 16 7 16 12 Q15 17 9 18 Q4 18 1 14Z',dark,'#513225',1.45);
    oval(6.7,11.9,2.8,1.1,'#c49a70',null,0,-.12);
    if(mood==='hit') oval(9,25,3.4,4,dark);
    else if(mood==='happy') {
      path('M1 22Q8 24 17 21Q13 38 3 27Z','#8c4938',dark,1.5);
      path('M5 27Q8 24 13 26Q10 31 5 27','#f49f8c');
    } else line('M9 17L9 21Q4 27 0 22M9 21Q14 26 18 20',dark,1.85);
  }
  function cap() {
    layer(-6,-35,1,1,-.13,()=>{
      path('M-49 6 C-45 -28 -27 -46 -4 -47 C22 -52 45 -28 49 5Z',
        wash(-12,-32,63,'#ffba68','#f38348','#ce5736'),'#974931',1.65);
      for(let j=-3;j<4;j++) {
        const x=j*12;
        line('M'+x+' -3 Q'+x+' -26 '+x*.35+' -44','#ffcca67d',1.25);
        line('M'+(x+3)+' -3 Q'+(x+3)+' -25 '+(x*.35+2)+' -44','#b8563960',1.06);
      }
      path('M-44 -16 Q-10 -31 44 -17 L46 -11 Q-6 -25 -46 -10Z','#ffe4a4');
      path('M-52 -1Q-51 -8 -44 -9C-19 -18 20 -17 46 -9 Q55 -5 53 7 Q53 13 47 12 C12 3 -16 4 -49 12 Q-55 12 -52 -1Z',
        blend(-50,0,52,0,'#d85431','#fa9458','#f7854f','#d85836'),'#904637');
      for(let i=-46;i<51;i+=6) {
        const u=i*i*.00275;
        line('M'+i+' '+(u-11)+'l-1 13','#9c492f9c',1.4);
        line('M'+(i+2)+' '+(u-10)+'l-1 10','#ffca919c',1.6);
      }
      line('M-43 -6Q-15 -14 19 -11','#ffd39c',1.65);
      path('M-20 -42 Q-27 -48 -21 -53 Q-23 -62 -15 -63 Q-10 -70 -4 -66 Q4 -69 7 -62 Q14 -59 10 -52 Q14 -46 7 -43 Q6 -37 -1 -38 Q-8 -32 -13 -38 Q-20 -36 -20 -42Z',
        wash(-10,-59,22,'#fffcdf','#fff1cc','#e6b887'),'#af7146',1.35);
      hatch(-17,-54,20,15,16,'#dd9b606e',3,-4);
    });
  }
  function bear(mood) {
    for(const i of [-1,1]) layer(50*i,-34,i,1,0,()=>{
      oval(0,0,21.5,22, wash(0,-9,31,'#efba7e','#bd7b48','#8c502d'),umber,1.95);
      oval(1,1,13,14,blend(0,-13,0,14,'#8f5134','#d89165'),'#935633',1.2);
      line('M7 -18Q17 -13 17 -4','#ffdc9b',1.8);
    });
    const face='M-59 -9 C-54 -68 42 -75 58 -19 Q64 -7 62 5 L66 4 L63 11 Q68 18 61 21 C60 39 34 47 9 47 Q-46 49 -58 29 L-65 27 L-62 22 Q-70 17 -66 13 L-62 14 L-65 6 L-61 8Z';
    path(face,wash(-12,-4,77,'#f5ca8d','#e8ad69','#c1874f','#a76841'),umber,2.05);
    clip(face,()=>{
      hatch(-68,22,131,27,170,'#824d261f',-4,-5);
      hatch(-60,-31,115,50,135,'#ffe4aa36',-2,5);
      line('M-57 -4Q-54 -23 -36 -32','#ffde978f',4);
    });
    line('M-57 6l5 -5 M-56 12l4 -4 M49 -10l4 3 M43 -10l3 3','#ac683c8f',1.4);
    cap(); eyes(false,mood);
  }
  function fox(mood) {
    const face='M-56 -8 C-65 -18 -70 -53 -64 -74 Q-61 -81 -53 -78 C-37 -73 -24 -61 -18 -46 Q-8 -49 0 -46 Q-4 -54 -1 -54 Q9 -54 13 -46 L18 -50 L18 -44 Q41 -72 56 -73 Q65 -75 65 -66 Q69 -36 57 -11 L65 3 L61 2 Q66 10 75 12 L67 17 L74 20 C60 39 30 45 6 48 Q-48 44 -73 24 L-66 22 Q-74 19 -77 14 Q-66 13 -60 5 L-65 5Z';
    path(face,wash(5,-9,84,'#ffc06f','#fa9d47','#dd6f33','#a64b2a'),'#864927',1.9);
    clip(face,()=>{
      path('M-66 -49 Q-50 -61 -30 -56 L-60 -86 L-76 -78Z M28 -55 Q50 -61 66 -43L74 -80Z','#7b472ffe');
      path('M-63 -9 Q-65 -44 -58 -64 Q-37 -57 -28 -35Z M28 -34 Q37 -53 57 -61 Q60 -37 51 -14Z',
        blend(0,-59,0,-20,'#ffca96','#f3967a','#c65f39'),'#b86239');
      path('M-55 -14Q-57 -30 -51 -44L-47 -35L-42 -40L-40 -29L-35 -33L-35 -25 M38 -26L37 -38L42 -34L49 -43L50 -27L53 -29L51 -12','#ffe6b8');
      path('M-84 9 Q-73 9 -55 4 L-57 0 C-22 0 -18 18 7 13 Q20 18 38 6 Q50 2 56 2L54 5L80 7L75 52L-74 55Z',
        wash(-15,6,75,'#fff9dd','#fff3db','#f0d1a4'));
      line('M-58 0Q-39 -2 -24 8M43 5L56 2','#d58449aa',1.2);
      hatch(-67,12,131,35,96,'#bb603023',4,-2);
      hatch(-62,-44,115,51,122,'#ffdd8c4f',5,5);
      line('M-19 -32l6 7M-12 -34l7 9M-4 -35l5 8','#cd612d',2);
      line('M-55 -5l8 -3M-58 -9l8 -3M47 -13l6 1M45 -9l8 2','#a7583477',1.4);
    });
    eyes(true,mood);
    line('M-47 19Q-59 16 -70 19 M-49 24L-65 29 M52 18L67 16 M52 22L66 26','#99583c9e',1.05);
  }

  function scarf(isFox) {
    const edge=isFox?'#326463':'#983f34', shade=isFox?'#38847f':'#b63937';
    const light=isFox?'#8ed5bc':'#ff8c70';
    const fill=blend(-40,41,33,71,shade,light,isFox?'#4fae9b':'#e65549',shade);
    // The end of the scarf flutters outward and clear of the paw.
    const end='M-24 53C-64 40 -64 78 -99 59L-107 81C-74 102 -52 68 -25 78Z';
    path(end,fill,edge,1.95);
    clip(end,()=>{
      line('M-94 60L-101 84M-86 63L-93 87','#ffe1af',4.1);
      line('M-84 77 Q-62 77 -44 63',shade,1.1);
    });
    for(let i=0;i<6;i++) line('M'+(-98-i*1.63)+' '+(60+i*4.2)+'l-7 -3',edge,2.3);
    path('M-47 33Q2 24 43 35Q57 48 45 61Q17 75 -39 64Q-45 62 -46 56Q-54 52 -47 33Z',fill,edge,1.95);
    line('M-43 51 Q-25 61 30 53 M-38 57 Q-10 64 21 58',edge+'b8',1.2);
    line('M-26 49Q9 53 42 46',light,2.5);
    line('M24 48l3 16M32 46l3 16','#ffe1af',4);
    path('M-51 47 Q-41 37 -32 47 Q-23 59 -41 65 Q-54 66 -51 47Z',fill,edge);
    line('M-48 50L-44 58M-43 48L-40 52',light,2);
  }
  function paw(isFox,angle,x,y,raised) {
    layer(x,y,1,1,angle,()=>{
      const d='M-16 6 C-21 -8 -18 -35 -3 -37 Q9 -41 15 -29 Q23 -18 15 6 Q5 24 -16 6Z';
      path(d,blend(-17,-8,17,-12,isFox?'#c66231':'#a06a43',isFox?'#ffa956':'#e8ac6d',isFox?'#d77a39':'#a76738'),umber,1.85);
      clip(d,()=>{
        if(isFox) path('M-19 -14Q0 -6 20 -16L17 -43L-15 -44Z','#784835');
        hatch(-18,-12,34,21,22,'#7e482836',-2,5);
      });
      if(raised) {
        const pad=isFox?'#e6a287':'#a16640';
        oval(0,-17,7,6,pad);
        for(let i=-1;i<2;i++) oval(i*7,-28+Math.abs(i)*3,2.5,3,pad);
      } else line('M-10 -30l3 5M-4 -32l3 4','#ffe7bf89',1.25);
    });
  }
  function animal(isFox,pose,blink) {
    const bare=pose==='scarf'||pose==='happy';
    const aim=pose==='charge'||pose==='draw';
    if(isFox) {
      path('M-29 95C-92 115 -102 80 -91 36Q-90 32 -85 38Q-76 54 -60 53Q-31 51 -29 95Z',
        blend(-83,42,-52,91,'#fff1d4','#f48839','#d46530'),umber);
      path('M-90 38Q-85 52 -66 54L-74 63L-75 59L-82 68L-84 62L-94 66Z','#fff0d5');
    }
    path('M-42 40Q-81 106 -35 105L42 105Q64 94 37 37Z',
      wash(5,65,71,isFox?'#fbb26d':'#f3bf7c',isFox?'#ea833a':'#cb884e','#985032'),umber);
    oval(5,85,34,29,'#ffeac7');
    if(bare) scarf(isFox);
    layer(0,pose==='hit'?4:0,1,1,pose==='hit'?.13:pose==='charge'?-.09:.035,()=>{
      (isFox?fox:bear)(pose==='hit'?'hit':blink?'blink':bare?'happy':aim?'aim':'idle');
    });
    if(pose==='charge') {
      paw(isFox,-.95,-34,82,false); paw(isFox,.9,40,82,false);
      snow(-45,54,27); snow(49,54,27);
    } else if(pose==='draw') {
      paw(isFox,-.46,-46,53,false); paw(isFox,.73,40,58,false); snow(73,15,26);
    } else if(bare || pose==='throw') {
      paw(isFox,-.95,-37,80,false); paw(isFox,.62,53,47,true);
    } else {
      paw(isFox,-.49,-38,65,false); paw(isFox,.34,38,64,false);
    }
  }
  function snow(x,y,r) {
    layer(x,y,r/40,r/40,0,()=>{
      const d='M-39 1Q-42 -12 -33 -22 Q-29 -33 -14 -36 Q-5 -43 9 -38 Q19 -39 28 -29 Q40 -20 39 -9 Q43 5 37 13 Q36 25 23 32 Q11 43 -3 39 Q-13 40 -25 33 Q-40 25 -39 1Z';
      path(d,wash(-12,-16,58,'#fffef7','#fffef7','#e4f3fa','#adcce0'),'#628394',2.05);
      path('M-35 14Q-20 32 -7 26 Q0 29 11 23 Q22 25 35 11 Q28 34 6 35 Q-20 39 -35 14','#9fc9e249');
      line('M-29 -16 Q-25 -29 -11 -29 M-4 -33l8 2','#fff',4.6);
      hatch(-28,-20,49,44,19,'#81aac467',-3,3);
      hatch(-19,29,35,6,12,'#6989ae59',2,-5);
      for (const p of [[20,-15,2.4],[15,-11,1.7],[-25,11,1.6],[-21,16,2],[6,17,2.7]]) dot(...p,'#a4c8d9a4');
    });
  }
  function bank() {
    path('M-110 103Q-110 93 -92 94Q-88 80 -72 85Q-60 75 -44 89 L53 87 Q63 81 74 90 Q82 86 89 92 Q106 90 110 103 Q101 111 80 109 C21 114 -96 117 -110 103Z',
      blend(0,92,0,115,'#fffefa','#f8fbfa','#c7dfe8'),'#7896a2',1.27);
    line('M-82 101q7 -4 10 -2 M62 99q4 -5 13 -3 M-23 109q25 -3 37 -1','#a1b9bf',1.3);
  }
  function wall(hp,weak) {
    const rim='#748e9c';
    const d='M-88 97L-86 70 Q-87 63 -78 63 Q-77 48 -67 46L-64 39 Q-58 32 -44 35 Q-36 30 -24 35 Q8 31 17 36 Q31 32 40 36 Q65 30 68 41L72 57 Q83 59 84 65 L86 98Q40 106 -88 97Z';
    path(d,blend(0,35,0,103,'#fffef8','#eaf4f5','#c4e0ea','#e0eef0'),rim,1.65);
    clip(d,()=>{
      path('M-75 35L-62 49L-14 50L-10 60L6 55L52 51L72 58L75 33Z','#fffff8');
      line('M-78 61Q-58 66 -40 65L-37 68L-12 66L20 68Q36 64 44 66L78 63M-47 66L-49 99M21 67L24 98M-16 66L-18 43M45 65L44 47','#97b8c7',1.8);
      line('M-81 70L-55 70M-38 71L-13 70M30 70L62 69','#fffef8',3.3);
      hatch(-84,52,166,41,95,'#6b9eb337',-4,3);
      if (hp<=3) line('M-59 34l10 11 -6 7 13 11 M61 99l-5 -12 7 -6 -8 -14',rim,1.9);
      if (hp<=2) line('M12 35L5 47L11 52L-6 67L0 73L-4 98 M11 52L26 53L33 59',rim,2.4);
      if (hp===1) line('M-33 102l9 -17 -3 -7 16 -11M36 101l7 -15 -8 -4 7 -14 M61 35l-4 9 -6 2 -7 7',rim,2);
    });
    if(weak) {
      line('M16 42L-8 67L9 68L-16 91','#fff7cf',12);
      line('M16 42L-8 67L9 68L-16 91','#b7712d',5.4);
    }
  }
  function flake(x,y,r,tint,lw=1.7) {
    for(let i=0;i<6;i++) layer(x,y,r/20,r/20,i*Math.PI/3,()=>{
      line('M0 0L0 -20M-5 -14L0 -10L5 -14',tint,lw);
    });
  }
  function mitten() {
    const edge='#426456';
    const d='M-46 39 C-51 20 -64 7 -59 -27 C-58 -59 -44 -83 -18 -82 C14 -84 21 -58 16 -30 L12 -17 Q29 -49 43 -39 Q64 -28 46 -4 C36 9 36 23 14 40Z';
    path(d,blend(-57,13,37,-9,'#396a62','#6ca08c','#89b9a0','#4b8573'),edge,2.35);
    clip(d,()=>{
      line('M-50 -36Q-35 -74 -6 -70 Q8 -67 8 -44M-48 -22Q-46 13 -33 31','#c6ddb8',1.85);
      c.setLineDash([4,5]); line('M-50 26 Q-74 -49 -29 -76 Q21 -87 9 -22','#335c4ba6',1.9); c.setLineDash([]);
      line('M15 -21 Q7 -7 16 4',edge,2.05);
      hatch(-58,-71,101,102,166,'#3058472b',2,5);
      flake(-21,-28,24,'#fff1c8',2.3);
      for(let i=-1;i<2;i++) line('M'+(-24+i*18)+' 6l5 -5 5 5 -5 5Z','#fff0b4',2.15);
    });
    path('M-49 30Q-14 35 15 26 Q23 24 26 31L31 51Q18 70 -45 64 Q-57 65 -56 53L-56 36Z',
      blend(-47,50,25,36,'#d9ae71','#fff0c5','#f4ce8b'),'#96734f',2.2);
    for(let i=-48;i<24;i+=8) {
      const j=i+48;
      line('M'+i+' '+(37-j*j*.0016)+'l4 22','#b68c55',1.65);
      line('M'+(i+2)+' '+(39-j*j*.0016)+'l4 18','#fff8dd',1.8);
    }
  }
  const art={
    animal(ctx,x,y,s,side,pose,blink=false,angle=0) {
      sprite(ctx,'pet'+side+pose+blink,x,y,s,angle,()=>animal(side===1,pose,blink),side===1);
    },
    wall(ctx,x,y,s,hp,weak) {sprite(ctx,'wall'+Math.min(hp,4)+weak,x,y,s,0,()=>wall(hp,weak));},
    bank(ctx,x,y,s) {sprite(ctx,'bank',x,y,s,0,bank);},
    ball(ctx,x,y,r,a=0) {sprite(ctx,'ball',x,y,r/40,a,()=>snow(0,0,40),false,44);},
    hand(ctx,x,y,s,side,angle=0) {sprite(ctx,'hand',x,y,s,angle,mitten,side===1,88);},
    texture
  };
  window.SnowArt=Object.freeze(art);
})();
