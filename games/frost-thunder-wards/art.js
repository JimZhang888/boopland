/* All motifs, terrain, creatures and spell effects are drawn in local coordinates. */
window.WardArt=(()=>{
  'use strict';
  const {levels,range,locate}=WardGame,TAU=Math.PI*2;
  const ink='#654630',gold='#ecae47',pale='#fff2ce',red='#c95739',cream='#fff9df';
  const colors=['#308cc4','#589e9c','#d07625','#699947'];
  const roof=['#498abb','#69b9b0','#db873f','#8dab62'];
  const dark=['#265d88','#317673','#9e4a20','#46693b'];
  const light=['#a4dff4','#b3eee0','#ffd470','#d7e694'];
  let c;
  const use=ctx=>{c=ctx; c.lineCap=c.lineJoin='round'};
  const color=(fill,stroke,w,p)=>{
    if(fill) {c.fillStyle=fill;p?c.fill(p):c.fill()}
    if(stroke) {c.lineWidth=w;c.strokeStyle=stroke;p?c.stroke(p):c.stroke()}
  };
  function path(d,f=null,s=ink,w=1.55){color(f,s,w,new Path2D(d))}
  function oval(x,y,a,b,f,s=null,w=1.5){
    c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);color(f,s,w);
  }
  function dot(x,y,r,f,s=null,w=1.5){oval(x,y,r,r,f,s,w)}
  function box(x,y,a,b,r,f,s=null,w=1.5){
    c.beginPath(); c.roundRect(x,y,a,b,r);color(f,s,w);
  }
  function wash(y,y2,a,b){
    const g=c.createLinearGradient(0,y,0,y2);
    g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function at(x,y,z=1,r=0,a=1) { c.save();c.translate(x,y);c.scale(z,z);c.rotate(r);c.globalAlpha*=a }
  const end=()=>c.restore();
  function twins(draw){ draw(); c.save(); c.scale(-1,1); draw(); c.restore() }
  function shade(x,y,w) {
    for(let j=0;j<5;j++) oval(x-j*.65,y+j*.45,w+j*2,w*.245+j,'#7d492318');
  }
  function star(x,y,z,f=cream,s='#bd7730'){
    at(x,y,z);path('M0 -11Q1 -2 8 0Q1 1 0 11Q-2 1 -8 0Q-2 -1 0 -11Z',f,s,1.1);end();
  }
  function glyph(k,x,y,z=1,col=dark[k]){
    at(x,y,z);
    if(k===0) {
      path('M0 -16Q-2 -11 -8 -4C-18 9 -4 18 4 13Q19 7 6 -7Z',col,null);
      path('M-6 1Q-8 6 -2 9',null,cream,2.35);
    } else if(k===1) {
      for(let i=0;i<6;i++){path('M0 0V-15M-4 -12L0 -8L4 -12',null,col,2.55);c.rotate(TAU/6)}
      dot(0,0,2.6,cream);
    } else if(k===2) {
      path('M2 -16L-11 2L-2 1L-6 16L12 -5L3 -4L9 -16Z',col,col,1.4);
    } else if(k===3) {
      path('M-13 -5H2C13 -4 9 -17 2 -11M-14 1H9C17 1 15 10 10 8M-10 7H-2C6 8 3 16 -3 13',null,col,3.1);
    }
    end();
  }
  function coin(x,y,z=1) {
    at(x,y,z);dot(0,1,14,'#ca7d32',ink,1.6);
    dot(0,-1,13,wash(-13,11,'#ffe594','#edab44'),'#94592a');
    dot(0,-1,10,null,'#c38739',1.2);box(-4.6,-5.6,9.2,9.2,.7,'#ffefac','#fff0ab',2);
    box(-4,-5,8,8,.7,'#ad6827','#8f5327');box(-3,-3.6,6,6,.4,pale);
    path('M-10 -7Q-7 -12 0 -12',null,cream,1.8);end();
  }
  function heart(x,y,z=1) {
    at(x,y,z);
    path('M0 -6C-9 -21 -26 -4 0 13C26 -4 9 -21 0 -6Z',wash(-11,12,'#f79571','#ce5341'),'#8b4437',1.7);
    path('M-10 -4Q-10 -8 -6 -8',null,'#fff2c3',2.1);end();
  }
  function eaves(k,y,z) {
    at(0,y,z);
    path('M-40 -2Q-34 10 0 10Q34 10 40 -2L30 -6H-32Z','#a75732',ink,1.8);
    path('M0 -23C-11 -12 -26 -4 -40 -8Q-43 -4 -37 0Q-25 6 0 5Q25 6 37 0Q43 -4 40 -8C26 -4 11 -12 0 -23Z',wash(-20,4,light[k],roof[k]),dark[k],1.7);
    twins(()=>{
      path('M0 -22Q16 -5 39 -7M-5 -14Q-17 0 -32 -1M-3 -10L-11 2M-2 -15Q-9 -4 -21 1',null,dark[k]+'bf',1.2);
      path('M-17 -9Q-28 -4 -38 -6M-6 -12Q-12 -5 -22 -2',null,cream+'a5',1.45);
      path('M0 0C-17 0 -36 -1 -40 -7Q-41 -5 -39 -2Q-33 7 0 6',dark[k],ink,1.25);
      for(let i=0;i<5;i++) {
        const a=-4-i*7.45,b=3-(i/4)**2*4.4;
        oval(a,b,3.65,2.85,roof[k],ink,1.05);
        oval(a-.4,b-.7,1.45,.95,light[k]);
      }
      path('M-39 -6L-43 -11Q-44 -7 -40 -3Z',gold,ink,1.05);
    });
    end();
  }
  function tassel(x,y,z=1) {
    at(x,y,z);path('M0 0V10',null,ink,1.1);dot(0,9,2.8,gold,ink,1);
    path('M0 11Q-4 13 -4 23L3 24Q5 16 0 11Z',red,ink,1);
    path('M0 15L-1 22',null,'#f39955',1.4);end();
  }
  function tower(k,lv,bounce=0) {
    shade(0,29,37);
    path('M-37 20L-26 11H26L37 20V31L23 38H-24L-37 30Z','#ba9c73',ink,1.7);
    path('M-37 21L-24 27H24L37 21L26 11H-26Z','#f6dfae',ink,1.4);
    path('M-24 28V37M24 28V37M-34 24L-27 28M-33 28L-28 31M-18 31H-10M13 31H20',null,'#8d6d4c',1.2);
    box(-28,11,56,13,3,'#ca7045',ink);
    box(-29,11,58,5,2,pale,ink,1.2);
    at(0,0,1,-bounce*.04);c.scale(1,1+bounce*.06);
    box(-25,-21,50,34,2,'#873d2b',ink);
    twins(()=>{
      box(-26,-22,7,38,2,'#d6653f',ink,1.2);
      box(-27,10,9,5,1,gold,ink,1);
      path('M-24 -13V7',null,'#ffae69',1.25);
      tassel(-34,-21);
    });
    eaves(k,-25,1);
    if(lv>0) eaves(k,-39,.74);
    if(lv>1) eaves(k,-50,.53);
    at(0,-46-lv*6);
    path('M-6 4Q-5 -2 0 -13Q6 -1 6 4Z',gold,ink,1.3);
    dot(0,-4,4.35,gold,ink,1.5);dot(-1.2,-5.5,1.45,cream);end();
    path('M-16 -23H16V19L0 26L-16 19Z',wash(-24,19,cream,'#ffe6a4'),ink,1.6);
    path('M-13 -18H13V17L0 22L-13 17Z',null,colors[k],1);
    box(-19,-24,38,5,2.4,gold,ink,1.15);
    glyph(k,0,-1,.9,dark[k]);
    end();
    for(let i=0;i<=lv;i++) {
      const x=11*(i-lv/2);
      at(x,32);path('M0 -4.5L5 0L0 4.5L-5 0Z','#ffdc68',ink,1.2);end();
    }
  }
  function gate() {
    shade(0,30,41);
    box(-31,17,62,16,3,'#c4aa85',ink);box(-27,15,54,9,2,'#fae3b5',ink);
    box(-28,-24,56,42,1,'#864331',ink);
    box(-18,-20,36,37,1,'#d17745',ink);
    path('M0 -17V16M-18 5H18M-18 -9H18',null,ink,2);
    twins(()=>{
      box(-31,-24,10,45,2,'#cb5636',ink);box(-33,12,14,10,1,'#f3be66',ink);
      dot(-5,1,2.6,gold,ink,1);tassel(-39,-20,1.32);
    });
    eaves(3,-30,1.08);
    box(-15,-26,30,13,2,ink,ink);box(-14,-25,28,11,2,'#48735c',gold);
    star(0,-19,.59,gold,gold);
  }
  function spirit(kind,t=0,blink=false,rage=false) {
    const boss=kind==='b',hare=kind==='r',turtle=kind==='w',wolf=kind==='i',cat=kind==='t';
    const fur=boss?(rage?'#c3492c':'#c25f3a'):hare?'#f7dfcb':turtle?'#7eb8bf':wolf?'#a4dad9':cat?'#ac89b4':'#ed8649';
    const edge=wolf||turtle?'#395e67':cat?'#57405f':'#85452b';
    const fill=wash(-22,13,cream,fur);
    at(0,0);
    if(!turtle&&!hare) {
      path('M-13 12Q-35 14 -31 -6Q-23 0 -21 -8Q-9 -5 -13 12Z',fur,edge);
      path('M-25 9Q-32 4 -31 -6Q-27 -3 -23 -5L-24 0L-27 0Z',cream,edge,1);
    }
    if(hare) {
      dot(-19,6,6,cream,edge);
      twins(()=>{
        path('M-12 -10C-29 -41 -12 -47 -5 -13Z',cream,ink);
        path('M-12 -16Q-20 -36 -15 -32L-8 -14Z','#ea9781',null);
      });
    }
    if(turtle){
      path('M-25 6Q-26 -20 -7 -20Q10 -20 9 7Z','#417f99',edge,1.7);
      path('M-22 -8L-15 -5L-8 -10L-12 -17M-15 -5L-14 4',null,'#94cede',1.5);
    }
    twins(()=>{at(-9,14+Math.sin(t)*2);oval(0,0,6.6,4.9,fur,edge);end()});
    if(boss){
      for(let j=0;j<11;j++){
        let a=TAU*j/11;dot(22*Math.cos(a),18*Math.sin(a)-3,8,fur,edge);
      }
      twins(()=>path('M-17 -11Q-26 -20 -20 -31Q-18 -21 -7 -19Z',gold,ink));
    } else if(!turtle&&!hare) {
      twins(()=>{
        path('M-20 -1Q-25 -21 -21 -23Q-11 -22 -6 -13Z',fur,edge);
        path('M-19 -9L-20 -19L-12 -14Z','#dd8778',null);
      });
    }
    at(turtle?6:0,0,turtle?.86:1);
    path('M-21 1C-20 -15 -11 -18 0 -18C13 -18 21 -11 21 1Q23 16 1 16Q-22 17 -21 1Z',fill,edge,1.8);
    path('M-20 3Q-14 8 -8 5Q0 1 8 5Q15 8 20 2Q18 16 0 15Q-19 16 -20 3Z',cream,null);
    if(kind==='f') path('M-4 -13Q-5 -20 2 -26Q2 -21 6 -15Q1 -11 -4 -13Z',gold,edge,1.3);
    if(wolf||cat||turtle) glyph(cat?2:wolf?1:0,0,-10,.34,cat?'#7c465f':edge);
    else if(!hare) {
      path('M-4 -8Q0 -4 4 -8M-2 -5L0 -3L2 -5',null,edge,1.2);
    }
    twins(()=>{
      oval(-14,5,4.5,2.4,'#ea826780');
      if(blink) path('M-13 0L-6 3L-13 5',null,ink,1.85);
      else {oval(-8.8,0,2.55,3.55,'#492e24');dot(-9.35,-1.3,.85,'#fffce7')}
      if(boss||cat||wolf) path('M-15 -7L-7 -4',null,edge,boss?3:1.65);
      if(boss) path('M-21 -4Q-21 -18 -7 -14L-12 -10Q-8 -12 -6 -9Q-14 -11 -18 -4Z',cream,edge,1);
      path('M0 7Q-2 11 -5 8',null,edge,1.25);
    });
    oval(0,5.5,2.35,1.65,ink);
    if(blink) oval(0,9,2.3,2.8,ink);
    end();end();
  }
  function crystal(x,y,z,r=0) {
    at(x,y,z,r);
    path('M0 -12L5 -3L3 10L-5 3Z','#baf4f7','#398f9e',1.1);
    path('M0 -12L0 0L5 -3L3 10L0 0L-5 3Z','#70c7dd',null);
    path('M0 -10L-4 2',null,'#fff',1.2);end();
  }
  function frost() {
    path('M-25 6L-22 -17L-5 -27L15 -24L26 -10L22 15L9 23L-19 19Z','#b6f2ff55','#559db9',1.35);
    path('M-23 -15L-16 3L-25 7M-6 -26L-11 -19L13 -21M25 -10L17 -4L22 15M-20 18L-13 13L8 21','#faffff91','#eefeff',1.1);
    crystal(-20,9,.85,-.6);crystal(-12,15,.83,-.2);crystal(16,12,1,.57);crystal(23,14,.62,.83);
  }
  function portal(t) {
    shade(0,19,24);
    oval(0,0,27,31,'#ad88a6','#705263',1.7);
    oval(0,0,20,26,'#61475e','#f7d7a9',2.6);
    at(0,0,1,t);
    path('M0 -22Q20 -17 11 1Q7 8 0 5Q8 2 6 -7Q4 -16 -9 -14M-12 18Q-24 6 -10 -4Q-14 10 3 12L-4 15Q4 21 12 14','#bf93a3',null);
    end();
    star(-21,-19,.62);star(24,9,.48);
  }
  function seed(n){
    return ()=>{ n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296 };
  }
  function paper(ctx,w,h,noise) {
    const a=ctx.getImageData(0,0,w,h),v=a.data,random=seed(235);
    for(let i=0;i<v.length;i+=4) {
      const d=(random()+random()-1)*noise;
      for(let j=0;j<3;j++) v[i+j]+=d;
    }
    ctx.putImageData(a,0,0);
  }
  function pool(x,y,r){
    at(x,y,r/80);
    for(let j=0;j<7;j++){
      const a=j*.94;
      oval(2*Math.cos(a),2*Math.sin(a),80+j*.8,78+j,'#75b6be2c','#4f9dad36',1.6);
    }
    dot(0,0,76,'#86c9d766','#eefbe9',2);
    for(let j=-2;j<=2;j++){
      at(Math.sin(j*7)*35,25*j,.8);
      path('M-22 0Q-15 -6 -8 0Q0 6 8 0Q15 -6 22 0',null,'#f1fff6a8',2.8);end();
    }
    end();
  }
  function ground(id,scale){
    const cv=document.createElement('canvas');
    cv.width=Math.round(720*scale);cv.height=Math.round(640*scale);
    use(cv.getContext('2d'));c.scale(scale,scale);
    c.fillStyle='#fcf4e1';c.fillRect(0,0,722,642);
    const m=levels[id],rand=seed(390+id);
    for(let j=0;j<500;j++){
      at(rand()*720,rand()*640,rand()+.4,rand()*.45);
      oval(0,0,rand()*6+1,.4,'#bc935b23');end();
    }
    const roads=new Path2D();
    for(const p of m.paths) {
      roads.moveTo(p.nodes[0].x,p.nodes[0].y);
      for(const v of p.nodes)roads.lineTo(v.x,v.y);
    }
    for(const [w,h] of [[68,'#d5aa6a16'],[61,'#cfab7830'],[55,'#c59862'],[52,'#fde8c0'],[45,'#efd6ac']]){
      color(null,h,w,roads);
    }
    for(const p of m.paths){
      for(let j=4;j<p.length;j+=7){
        const v=locate(p,j),q=locate(p,j+1),r=Math.atan2(q.y-v.y,q.x-v.x);
        at(v.x,v.y,1,r);
        oval(1,rand()*40-20,rand()*4,rand()*1.8,'#b7895140');
        oval(0,rand()*40-20,rand()*5,rand()*2,'#ffefcd94');
        if(rand()<.13){
          const y=(29+rand()*5)*(rand()<.5?-1:1);
          oval(0,y,3+rand()*4,2.5,'#dec7a5','#bca586',.9);
          oval(7,y+3,2.5,1.3,'#e8d3ae','#bca586',.65);
        }
        end();
      }
    }
    for(const a of m.pools)pool(...a);
    const arrows=[];
    for(const p of m.paths){
      for(let j=90;j<p.length-60;j+=167){
        const v=locate(p,j),q=locate(p,j+1);
        if(arrows.some(a=>Math.hypot(a.x-v.x,a.y-v.y)<51))continue;
        arrows.push(v);
        at(v.x,v.y,1,Math.atan2(q.y-v.y,q.x-v.x));
        path('M-6 -9L4 0L-6 9',null,'#fff4d6',6);
        path('M-6 -9L4 0L-6 9',null,'#bf9059',3.5);end();
      }
    }
    for(const [x,y] of m.pads) {
      at(x,y);
      shade(0,10,34);
      oval(0,5,36,31,'#d1ba93','#a68862',1.6);
      oval(0,-1,36,31,'#fffae9','#a68862',1.65);
      c.setLineDash([4,5]);oval(0,-1,30,25,null,'#c6a075',1.4);c.setLineDash([]);
      path('M0 -13V11M-12 -1H12',null,'#927654',4.6);end();
    }
    paper(c,cv.width,cv.height,7);
    return cv;
  }
  function bolt(a,b,j=1){
    const rand=seed(341+j),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
    const r=new Path2D();r.moveTo(a.x,a.y);
    for(let i=1;i<7;i++){
      const f=i/7,amp=Math.min(len*.14,17)*(.48+rand()*.62)*(i%2?-1:1);
      r.lineTo(a.x+f*dx+amp*dy/len,a.y+f*dy-amp*dx/len);
    }
    r.lineTo(b.x,b.y);
    for(const [w,col] of [[15,'#ffbc4560'],[7,'#d27827'],[5,'#ffd448'],[2.4,'#fffde0']])color(null,col,w,r);
  }
  function effect(f,txt,still) {
    const {op,p,q,k,id}=f,u=f.age/f.duration;
    at(0,0,1,0,Math.min(1,(1-u)*2));
    if(op==='shot'||op==='arc'){
      if(k===2) bolt(p,q,still?0:Math.floor(u*4));
      else {
        const r=new Path2D();
        r.moveTo(p.x,p.y);r.quadraticCurveTo((p.x+q.x)/2-9,(p.y+q.y)/2-26,q.x,q.y);
        color(null,colors[k]+'aa',7,r);color(null,cream,2.8,r);
        if(k===3) glyph(3,q.x,q.y-9,1.45);
        else for(let i=0;i<3;i++){
          const a=Math.min(1,u+i*.2);
          const x=p.x+(q.x-p.x)*a,y=p.y+(q.y-p.y)*a;
          if(k===1)crystal(x,y-7,.7,a*6);
          else dot(x,y-8,3.5,light[k],dark[k],1);
        }
      }
    } else {
      at(p.x,p.y);
      if(op==='build'||op==='kill'||op==='break'||op==='ice'){
        const shatter=op==='break',chill=op==='ice';
        if(shatter && q.down && u<.44){
          at(0,0,q.type==='b'?1.52:1.06,0,1-u/.44);
          if(!q.right)c.scale(-1,1);
          spirit(q.type,0,true);frost();end();
        }
        const d=(still?18:u*40)+10;
        dot(0,0,d,null,shatter||chill?'#60c1d8':'#f4c878',3*(1-u));
        for(let i=0;i<8;i++){
          const r=i*TAU/8+.25,x=d*Math.cos(r),y=d*Math.sin(r);
          if(shatter||chill)crystal(x,y,.72,r+1.5);
          else star(x,y,.76);
        }
        if(op==='kill')coin(0,-d*.72,.68);
      }
      if(op==='hit'){
        if(k===0)oval(0,6,18+u*29,9+u*15,null,'#56acd9',3);
        else if(k===3)oval(0,8,12+u*42,6+u*15,null,'#93b977',3);
        else star(12,-3,1.65,cream,colors[k]);
      }
      if(['break','rage','leak','absorb'].includes(op)){
        c.font='bold 21px "Segoe UI",sans-serif';c.textAlign='center';
        const text=op==='leak'?'−'+k:txt(op);
        const x=Math.min(645,Math.max(75,p.x))-p.x,y=Math.max(-p.y+24,-31-(still?0:u*30));
        c.strokeStyle=cream;c.lineWidth=5;c.strokeText(text,x,y);
        c.fillStyle=op==='break'?'#90470d':'#ae3e29';c.fillText(text,x,y);
      }
      end();
    }
    end();
  }
  function enemy(e,t,blink) {
    const boss=e.type==='b',z=boss?1.52:1.06;
    at(e.x,e.y,z);shade(0,14,18);
    if(e.wet)oval(0,12,24,8,'#65ceef8f','#278abc',1.5);
    if(!e.ice)c.translate(0,Math.sin(t*11+e.uid)*1.9-2);
    c.save();if(!e.right)c.scale(-1,1);
    spirit(e.type,t*11,blink,e.rage);
    c.restore();
    if(e.ice)frost();
    end();
    const w=boss?74:40,y=e.y-(boss?56:e.type==='r'?46:35);
    box(e.x-w/2,y,w,6,3,'#81513d','#fff5d9',1.15);
    box(e.x-w/2+.5,y+.5,(w-1)*Math.min(1,e.hp/e.max),5,2,e.rage?'#e97142':'#92bf58');
    const glyphs=[];
    if(e.wet)glyphs.push(0);
    if(e.slow || e.ice)glyphs.push(1);
    glyphs.forEach((k,i)=>{
      const a=e.x+(i-(glyphs.length-1)/2)*20;
      dot(a,y-12,10,e.ice&&k===1?'#397d9a':cream,dark[k],1.2);
      glyph(k,a,y-12,.49,e.ice&&k===1?'#fff':dark[k]);
    });
  }
  function scene(canvas,txt) {
    let bg,last,scale=1,fx=[];
    const ttl={shot:.27,arc:.28,hit:.16,build:.45,ice:.35,break:.7,kill:.43,absorb:.5,leak:.85,rage:1.3};
    function emit(op,p,q,k,id) {
      if(op==='shot') p={x:p.x,y:p.y-6};
      fx.push({op,p,q,k,id,duration:ttl[op],age:0});
    }
    function draw(s,sel,armed,t,elapsed,still) {
      const w=Math.max(1,Math.round(canvas.clientWidth*Math.min(2.5,devicePixelRatio)));
      if(canvas.width!==w || !bg || s.id!==last){
        canvas.width=w;scale=w/720;
        canvas.height=Math.round(640*scale);
        last=s.id;bg=ground(s.id,scale);
      }
      use(canvas.getContext('2d'));
      c.drawImage(bg,0,0);
      c.save(); c.scale(scale,scale);
      const m=levels[s.id];
      const portals=new Set();
      for(const p of m.paths) {
        const start=p.nodes[0];
        if(portals.has(start.y)) continue;
        portals.add(start.y);at(start.x,start.y);portal(t);
        if(s.mode==='plan'){
          const unit=m.waves[s.wave].list.find(a=>a.lane===m.paths.indexOf(p));
          at(21,4,.92);spirit(unit.type,t*4);end();
        }
        end();
      }
      const exit=m.paths[0].nodes.at(-1);
      at(exit.x,exit.y,.96);gate();end();
      if(sel>=0){
        const [x,y]=m.pads[sel],a=s.towers[sel];
        const r=a?range(a):armed>=0?WardGame.wards[armed].range:148;
        const col=colors[a?a.kind:armed>=0?armed:3];
        if(a?.kind===2){c.setLineDash([4,7]);dot(x,y,r+92,null,'#549894',2.3)}
        c.setLineDash([8,6]);dot(x,y,r,col+'19',col,2);c.setLineDash([]);
      }
      if(s.towers[sel])for(const p of WardGame.sites(s,sel)){
        dot(p.x,p.y,4.2,cream,colors[s.towers[sel].kind],1.5);
      }
      m.pads.forEach(([x,y],i)=>{
        const a=s.towers[i];
        if(!a?.seal)return;
        const q=a.seal;
        c.setLineDash([4,6]);
        path('M'+x+' '+y+'L'+q.x+' '+q.y,null,dark[a.kind],2.7);
        c.setLineDash([]);
        dot(q.x,q.y,26,light[a.kind]+'c9',dark[a.kind],3);
        dot(q.x,q.y,20,cream,colors[a.kind],1.4);
        glyph(a.kind,q.x,q.y,1.22);
      });
      m.pads.forEach(([x,y],i)=>{
        const a=s.towers[i];
        const hint=!s.id&&!s.wave&&!a&&i===2;
        if(sel===i||hint||(!a&&armed>=0)||s.pulse&&a) {
          const col=s.pulse&&a?'#d36e24':hint?'#dc7b25':'#548255';
          dot(x,y,44+Math.sin(t*4)*2,col+'22',col,2.9);
          if(hint) {at(x,y-57+Math.sin(t*4)*4);path('M-11 -7L0 4L11 -7Z',gold,'#ad692e',2);end()}
        }
        if(a) {
          const hit=fx.find(f=>f.op==='shot'&&f.id===i);
          at(x,y);tower(a.kind,a.lv,!still&&hit?Math.sin(hit.age*14):0);end();
        }
      });
      if(s.mode==='plan' && !still && m.paths.length>1) {
        m.paths.forEach((p,lane)=>{
          const d=(t*166+lane*94)%p.length;
          for(let j=3;j>=0;j--){
            const v=locate(p,Math.max(0,d-10*j));
            dot(v.x,v.y,5-j,lane?'#a14f39':'#377162','#fff8df',1);
          }
        });
      }
      for(const e of s.foes) enemy(e,t,!still&&fx.some(f=>f.op==='hit'&&f.id===e.uid));
      const hasEffects=fx.length>0;
      for(const f of fx) {effect(f,txt,still);f.age+=elapsed}
      fx=fx.filter(f=>f.age<f.duration);
      end();
      return hasEffects;
    }
    return {emit,draw,clear:()=>fx=[]};
  }
  function icon(node,name){
    const z=96;node.width=node.height=z;
    use(node.getContext('2d'));at(48,48,2.88);
    if(name==='coin')coin(0,0);
    else if(name==='heart')heart(0,0);
    else if(name==='star')star(0,0,1.34,gold,ink);
    else if(typeof name==='number')glyph(name,0,0,.88);
    else {at(2,3,name==='b'?.48:name==='r'?.51:.55);spirit(name);end()}
    end();
  }
  return {icon,scene};
})();