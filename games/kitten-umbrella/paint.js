// The illustrations are drawn in parts on transparent paper, in 100 units per
// rain column. Bake the coloured-pencil grain once, then animate the joints.
window.KittenPaint = (() => {
  'use strict';
  const ink = '#654936', cocoa='#513a2a', cream='#fff5da';
  let g, seed;
  function random() {
    seed = Math.imul(seed,1664525)+1013904223 >>> 0;
    return seed/4294967296;
  }
  function shape(p, fill, stroke, w) {
    if (fill) { g.fillStyle = fill; g.fill(p); }
    if (stroke) {
      g.strokeStyle = stroke; g.lineWidth=w; g.stroke(p);
      if (w>1) {
        g.save(); g.translate(random()*1.9-.95,random()*1.9-.95);
        g.globalAlpha *= .43; g.lineWidth=w*.48; g.stroke(p); g.restore();
      }
    }
  }
  function path(d,fill,stroke=ink,w=2.2) { shape(new Path2D(d),fill,stroke,w); }
  function line(d,c=ink,w=1.5) {path(d,null,c,w);}
  function oval(x,y,r,h,c,s,w=1.8,rot=0) {
    const p=new Path2D(); p.ellipse(x,y,r,h,rot,0,2*Math.PI); shape(p,c,s,w);
  }
  function shade(x,y,w,h,color) {
    g.save();g.translate(x,y);g.scale(w,h);
    const wash=g.createRadialGradient(0,0,0,0,0,1);
    wash.addColorStop(0,color);wash.addColorStop(1,color.slice(0,7)+'00');
    oval(0,0,1,1,wash);g.restore();
  }
  function wash(x,y,x2,y2,...colors){
    const v=g.createLinearGradient(x,y,x2,y2);
    colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;
  }
  function hatch(x,y,n,len,c,slant=-.6,spacing=3) {
    for(let i=0;i<n;i++){
      let u=x+i*spacing+random(),v=y+random()*4;
      line('M'+u+' '+v+'l'+(slant*len)+' '+(len*(.5+random()*.7)),c,.5+random()*.8);
    }
  }
  const tiles = new Map();
  function print(ctx,key,bounds,paint,scale=2) {
    const [x,y,w,h]=bounds;
    if (!tiles.has(key)) {
      const paper=document.createElement('canvas');paper.width=w*scale;paper.height=h*scale;
      g=paper.getContext('2d',{willReadFrequently:true});
      g.scale(scale,scale);g.translate(-x,-y);
      g.lineJoin=g.lineCap='round';seed=855;
      paint();
      const {width,height}=paper, pixels=g.getImageData(0,0,width,height), data=pixels.data;
      // Irregular fibres and larger dilute washes, stable even when moving.
      const grain=new Float32Array(width+2);
      for(let j=0,i=0;j<height;j++){
        for(let k=0;k<width;k++,i+=4){
          grain[k]=.67*grain[k+1]+(random()-.5)*19;
          if(!data[i+3]) continue;
          let d=grain[k]+(random()-.5)*25;
          if(data[i]<165&&random()<.07) d+=28;
          data[i]+=d;data[i+1]+=d;data[i+2]+=d;
        }
      }
      g.putImageData(pixels,0,0);
      // Smaller levels avoid nearest-neighbour artefacts when nine columns
      // and four tiers share a short screen on a low-DPI display.
      const levels=[paper];
      let small=paper;
      while(small.width>64){
        const next=document.createElement('canvas');
        next.width=Math.ceil(small.width/2);next.height=Math.ceil(small.height/2);
        next.getContext('2d').drawImage(small,0,0,next.width,next.height);
        levels.push(next);small=next;
      }
      tiles.set(key,levels);
      g=null;
    }
    const layers=tiles.get(key), matrix=ctx.getTransform();
    const target=Math.hypot(matrix.a,matrix.b)*w;
    let i=0;
    while(i<layers.length-1 && layers[i].width>1.75*target)i++;
    ctx.drawImage(layers[i],x,y,w,h);
  }
  const coats=[
    ['#ffe2a2','#efa05b','#bd6b37','#659b94'],
    ['#fff9e2','#f4dfb9','#927967','#da7756'],
    ['#c0c6c8','#858994','#57515a','#ebb54d'],
    ['#ffedc6','#eac594','#c68250','#7f9bab']
  ];
  function torso(kind) {
    const [light,fur,tab,band]=coats[kind];
    path('M-24 -54 C-28 -43 -40 -33 -36 -14 Q-35 -7 -29 -7 Q0 -3 27 -6 C41 -6 37 -26 28 -36 L20 -55Z',wash(0,-45,4,0,fur,light,fur));
    path('M-33 -32 Q-19 -28 -27 -27L-35 -27M-35 -23Q-24 -20 -30 -18L-36 -19M32 -31Q19 -28 26 -25L34 -26',tab,null);
    path('M-15 -42 Q-22 -17 -13 -8L12 -6Q23 -18 13 -44Z',wash(0,-35,-4,-6,'#edd1a8',cream),null);
    shade(-1,-40,45,17,'#92542272');
    for(let side of [-1,1]){
      g.save();g.scale(side,1);
      line('M9 -29 Q6 -20 9 -13 M22 -27 Q18 -19 22 -12',ink,1.5);
      path('M7 -15 Q12 -18 20 -14 C26 -11 25 -2 21 -2 Q14 0 6 -2 Q1 -4 7 -15Z',wash(14,-15,14,-2,cream,'#fffae9','#f3d1a8'),ink,2);
      line('M10 -2 l1 -4 M16 -2 q-1 -3 0 -5','#916848',1.2);
      hatch(25,-18,3,7,'#7b402b75',-.4,2); g.restore();
    }
    path('M-24 -48 Q0 -35 25 -47L23 -39Q7 -31 -2 -25Q-20 -33 -24 -42Z',band,ink,1.6);
    line('M-17 -38 L-3 -29L11 -35','#fff6d8be',1.25);
    oval(0,-30,4.7,5,'#fbc960',ink,1.6);
    line('M-3 -30Q0 -29 3 -30M0 -29v2',ink,1.1);
    oval(-1,-32,1,1,'#fffce1');
  }
  function head(kind,mood) {
    const [light,fur,tab]=coats[kind];
    const wet=mood==='wet', joyful=mood==='joy';
    const outline='M-41 -10 Q-46 -42 -40 -45 Q-35 -48 -15 -30 Q-8 -32 -3 -31 L-6 -35 L3 -31 Q10 -31 16 -29 Q34 -46 40 -44 Q44 -39 41 -11 Q46 -4 45 3 L48 6 L44 7 L47 11 L43 11 C40 25 25 31 6 32 C-15 34 -36 29 -42 15 L-46 14L-44 10L-49 9L-45 4 Q-47 -1 -41 -10Z';
    path(outline,wash(-26,-30,0,34,light,fur,light),ink,2.6);
    g.save();g.clip(new Path2D(outline));
    shade(-21,-10,38,33,'#fff3b880');
    if(kind===1||kind===3){
      path('M-48 -51L-2 -41Q-7 -17 -19 -13Q-24 -9 -24 -4Q-36 5 -50 -1Z',kind===1?'#d48b4d':tab,null);
      path('M16 -34Q13 -26 21 -21Q29 -14 30 -4Q42 4 47 -6L53 -46Z',kind===1?tab:'#72645a',null);
      line('M-17 -29Q-9 -24 -14 -13M-12 -26L-11 -21','#8547347d',1.8);
      hatch(24,-25,5,7,'#fcdba28a',.6);
    }else{
      path('M-16 -34Q-18 -24 -11 -18Q-9 -17 -9 -24L-9 -36M-5 -33Q-2 -14 1 -15Q5 -20 5 -35M10 -34Q7 -21 10 -19Q17 -22 19 -35Z',tab,null);
      line('M-15 -25l5 9M4 -25L3 -19M13 -21L10 -17',tab,1);
      for(let s of [-1,1]){
        g.save();g.scale(s,1);
        path('M43 -5 Q30 0 34 1L46 2L46 -7M46 7Q35 7 34 9Q33 10 46 14Z',tab,null);
        g.restore();
      }
    }
    path('M-42 18Q-37 13 -23 14C-6 14 -12 -6 0 -7C9 -7 9 13 23 14Q36 14 41 20L18 36L-24 39Z',wash(0,0,0,33,'#fff3cf','#fff9e8','#f7debd'),null);
    for(let s of [-1,1]){
      g.save();g.scale(s,1);
      path('M21 -25 Q33 -37 37 -38 Q39 -24 36 -14 Q30 -21 21 -25Z',wash(25,-30,33,-14,'#d67658','#f7b494','#f5dac0'),'#975c49',1.6);
      path('M33 -13L29 -22L34 -19L33 -25L37 -19L38 -23L40 -13Z',light,null);
      line('M35 -31L36 -23M30 -28L29 -27','#fff6dbab',1.25);
      shade(25,11,15,9,'#f07762b8');
      hatch(23,8,4,4,'#b9484566',-.55,2.6);
      hatch(34,13,4,7,'#8b472e70',-.8,2);
      g.restore();
    }
    if (wet) shade(1,-21,43,32,'#7195bbab');
    g.restore();line(outline,ink,1.75);
    for(let s of [-1,1]){
      g.save();g.scale(s,1);
      if(wet) line('M22 -1L12 3L22 6',cocoa,2.9);
      else if(joyful) line('M10 2Q15 -7 22 1',cocoa,3.4);
      else if(mood==='blink')line('M11 1Q17 5 22 1',cocoa,2.8);
      else {
        oval(16,0,5.3,7.2,wash(15,-6,14,7,'#32291e','#50301c','#a66733'),cocoa,1.4);
        oval(16,-1,3.4,5.2,'#39281f');
        oval(14,-3,1.9,2.1,'#fffce6');oval(18,3,1,1,'#ffe5b9');
      }
      line(wet?'M10 -12Q12 -8 18 -9':'M14 -12 Q18 -15 22 -12',cocoa,1.7);
      line('M29 10Q40 6 53 5 M30 14 Q44 14 50 18 M28 17L42 23',cocoa,1.55);
      oval(22,14,.9,.9,ink);oval(25,16,.8,.8,ink);
      g.restore();
    }
    if (joyful){
      path('M-6 13Q-3 28 4 20L7 13 Q3 16 0 11Q-3 15 -6 13Z','#9b4a33',cocoa,1.8);
      path('M-3 18Q0 15 4 18Q1 24 -3 18','#f4937e',null);
    }
    path('M-4 7Q0 5 4 7Q4 10 0 11Q-4 10 -4 7Z','#c47762',cocoa,1.6);
    line(wet?'M-5 17 Q0 13 5 17':'M0 11 Q-5 17 -9 12 M0 11 Q5 17 9 12',cocoa,1.95);
    line('M-34 -11l2 -5M-29 -15l2 -3M-38 -9l2 -4M6 -24l2 -4','#fffde5c9',1.35);
  }
  function cat(ctx,kind,time,mood,face,tail=true) {
    const t=time/710+kind*2.6;
    const [light,fur,tab]=coats[kind];
    ctx.save();ctx.scale(face,1);
    if(tail){
      ctx.save(); ctx.translate(-26,-11);ctx.rotate(.14*Math.sin(t));
      print(ctx,'tail'+kind,[-46,-49,58,63],()=>{
        const d='M0 0Q-29 4 -31 -14Q-34 -30 -25 -33';
        line(d,ink,18);line(d,fur,14);
        line('M-24 -39L-30 -26M-38 -19L-25 -19 M-30 -4L-22 -12',tab,4.2);
        line('M-36 -24L-34 -29M-31 -10L-28 -6',light,2.2);
      });ctx.restore();
    }
    print(ctx,'body'+kind,[-42,-60,84,65],()=>torso(kind));
    ctx.translate(0,-70 + Math.sin(t*1.5)*1.2+(mood==='wet'?5:0));
    ctx.rotate(.075+.038*Math.sin(t*.8));
    if(mood==='wait'&&time!==0&&(time+kind*723)%3760<128)mood='blink';
    print(ctx,'head'+kind+mood,[-57,-50,114,87],()=>head(kind,mood),3);
    if(mood==='wet'){
      drop(ctx,-27,-12,.79);drop(ctx,32,-20,.6);
      drop(ctx,-34,12,.46);
    }
    ctx.restore();
  }

  const cloth=[
    ['#fca682','#db6749','#a94633','#ffdc8e','#efae5c'],
    ['#90c8bd','#5b9f95','#326b6d','#c8e6c1','#97caba'],
    ['#b0bfd6','#7c93ba','#435883','#efe6d3','#d7cbbb'],
    ['#f1c36a','#e89942','#b86a31','#ffebaf','#ffd888']
  ];
  function canopy(index) {
    const [lit,mid,deep,a,b]=cloth[index];
    // Bent ash handle with a brass ferrule.
    const shaft='M0 -91 L1 43 C2 68 -25 68 -26 48';
    line(shaft,ink,9);line(shaft,'#bf7747',5.4);
    line('M1 10L2 44Q3 57 -8 58','#f5c976',1.8);
    path('M-4 25L5 25V33H-4Z','#d6a14e',ink,1.6);
    line('M-2 27L3 27',cream,1.6);
    oval(0,-90,4.7,6,'#b9804d',ink,2.1);
    path('M-148 0 Q-59 17 0 9 Q94 17 148 0 Q105 -47 0 -43Q-99 -44 -148 0Z',wash(-5,-20,0,13,deep,'#9b5d48'),ink,1.8);
    const dome='M-149 0 C-135 -48 -70 -83 0 -83 C77 -83 134 -47 149 0 Q116 -16 85 2 Q40 -18 0 3 Q-42 -17 -83 1 Q-118 -16 -149 0Z';
    path(dome,wash(0,-80,8,10,lit,mid,mid,deep),ink,3);
    g.save();g.clip(new Path2D(dome));
    path('M-84 3Q-75 -62 0 -83 Q-8 -59 0 5Z M86 4Q73 -68 0 -83Q122 -78 154 6Z',wash(-5,-74,6,7,'#ffedbd',a,b),ink,2.35);
    shade(-53,-53,95,47,'#fff3c577');
    shade(16,-8,100,20,'#853e302b');
    for(let i=0;i<20;i++){
      const x=random()*290-145,y=random()*62-77;
      shade(x,y,random()*65,random()*16,'#fff7e224');
    }
    line('M-130 -25 Q-106 -54 -69 -63M-63 -64L-58 -66','#ffe8b8c9',4.5);
    line('M-73 -28 Q-64 -45 -44 -57M11 -75Q49 -67 61 -43M-77 -23l-2 6','#fffbe2a6',2.6);
    hatch(-125,-12,11,14,'#8c423666',-.75);
    hatch(-77,-13,10,20,'#ae5d3559',-.4);
    hatch(58,-17,8,13,'#86292555',.4);
    hatch(112,-19,11,20,'#a85f3a55',.65);
    g.setLineDash([3,4]);
    line('M-146 -6Q-120 -21 -83 -5 Q-42 -24 0 -3Q40 -24 85 -4Q119 -21 149 -6','#7d443b99',1.55);
    g.setLineDash([]);
    // A tiny cream paw embroidered on the warm panel.
    g.save();g.translate(36,-33);g.rotate(.24);
    path('M-11 6Q0 -13 11 6Q15 16 1 12Q-14 16 -11 6Z',cream,null);
    for(let i=-1;i<=1;i++)oval(i*10,-8+5*Math.abs(i),3.6,4.8,cream,null,0,i*.4);
    g.restore();g.restore();
    line(dome,ink,2.65);
    for(const x of [-149,-83,0,85,149])oval(x,x===0?3:1,2.9,3.2,'#ca905b',ink,1.6);
  }
  function umbrella(ctx,index) {
    print(ctx,'canopy'+index,[-156,-101,312,173],()=>canopy(index));
  }
  function pot() {
    path('M-34 -42L-26 -5 Q0 3 26 -5L34 -42Z',wash(-30,-20,34,-12,'#b36440','#ed9c6a','#f5b87e','#c97448'),ink,2.5);
    path('M-31 -40 L31 -40L30 -28Q0 -22 -31 -28Z','#983c2d55',null);
    path('M-38 -47 Q-20 -51 37 -47L37 -34 Q-2 -28 -37 -34Z',wash(-35,-37,36,-37,'#c67a55','#ffcd91','#f1ad72','#ce7445'),ink,2.3);
    oval(0,-47,37.5,5.7,'#75513a',ink,1.8);
    line('M-29 -41L15 -40 M19 -40l6 -1 M18 -22l-2 10','#ffe2b4',2.1);
    line('M-24 -12Q-5 -6 23 -11','#9c522f9c',1.2);
    hatch(-23,-22,6,11,'#91443265',-.35);
    line('M0 -14 Q-11 -18 -7 -22 Q-4 -25 0 -21 Q6 -27 8 -21 Q10 -18 0 -14Z','#fff0bb',2.3);
  }
  function sprig(){
    line('M0 1Q-5 -25 3 -44','#53603e',5);
    line('M1 -1Q-4 -24 4 -42','#98ad69',1.7);
    for(const s of [-1,1]){
      g.save();g.translate(-2,s*4);g.scale(s,1);
      path('M0 -9Q6 -28 30 -23Q23 -3 0 -9Z',wash(0,-7,23,-24,'#6b8b52','#c5d277'),'#53603e',2.1);
      line('M0 -9Q12 -17 23 -20','#5f7543',1.25);g.restore();
    }
  }
  function petals(kind,mood) {
    const colors=[['#ffdf69','#e7973c'],['#ffbfa6','#e78072'],['#fffbe0','#efcf98'],['#e7cee6','#b389b0']][kind];
    for(let i=0;i<9;i++){
      g.save();g.rotate(i*2*Math.PI/9);
      path('M-8 -12C-24 -39 15 -48 10 -14Q1 6 -8 -12Z',wash(0,-35,1,-12,...colors),'#8d592c',1.7);
      line('M4 -29Q8 -28 6 -24','#fff5d4b3',2.2);
      line('M0 -16l-1 -5','#bd644989',1.25);g.restore();
    }
    oval(0,0,19,18,wash(-6,-19,3,16,'#f3b556','#bd6d3e'),ink,2.2);
    if(mood==='joy')line('M-12 -1Q-8 -8 -5 -1 M4 -1Q8 -8 12 -1',cocoa,2.2);
    else { oval(-8,-2,2,3,cocoa);oval(8,-2,2,3,cocoa); }
    line(mood==='wet'?'M-4 7Q0 1 4 7':'M-4 4Q0 10 4 4',cocoa,1.95);
    oval(-12,4,3.8,2.6,'#ffad74');oval(12,4,3.8,2.6,'#ffad74');
  }
  function flower(ctx,kind,time,mood) {
    print(ctx,'pot',[-43,-56,86,61],pot);
    ctx.save();ctx.translate(0,-47);
    ctx.rotate(.07*Math.sin(time/720+kind)+(mood==='wet'?.2:mood==='joy'?0:-.12));
    print(ctx,'stem',[-37,-50,74,55],sprig);
    ctx.translate(3,-44);
    const size=mood==='joy'?1.09:mood==='wet'?.88:.91;
    ctx.scale(size,size);ctx.rotate(mood==='wet'?.21:-.05);
    print(ctx,'flower'+kind+mood,[-42,-42,84,84],()=>petals(kind,mood),3);
    ctx.restore();
  }
  function drop(ctx,x,y,s=1,angle=0) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s,s);
    print(ctx,'drop',[-19,-25,38,47],()=>{
      path('M0 -20C-3 -12 -14 -3 -14 4C-14 22 13 22 14 5C14 -2 4 -11 0 -20Z',wash(1,-13,0,17,'#d6f1ef','#80cbde','#4297be'),'#396f89',2);
      line('M-8 3Q-8 0 -4 -5','#ffffef',3.6);oval(-6,8,1.8,1.6,'#ffffef');
      line('M5 11Q11 8 10 3','#b9e8f3',1.8);
    },4);ctx.restore();
  }
  return {cat,flower,umbrella,drop};
})();
