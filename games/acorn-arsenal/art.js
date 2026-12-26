/* Paint in local coordinates so the workshop, field guide and cover
   all use the same drawings. */
(() => {
  'use strict';
  const ink='#70462f', dark='#49322b', cream='#fff2d6';
  const colors=['#557e68','#be6848','#567e97'];
  const paths=new Map();
  let c;
  function use(ctx){c=ctx;c.lineCap='round';c.lineJoin='round'}
  function at(x,y,s=1,r=0){c.save();c.translate(x,y);c.scale(s,s);c.rotate(r)}
  function end(){c.restore()}
  function wash(x,y,w,h,...cs){
    const g=c.createLinearGradient(x,y,x+w,y+h);
    cs.forEach((color,i)=>g.addColorStop(i/(cs.length-1),color));return g
  }
  function paint(path,fill,stroke,width){
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(stroke&&width){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(path)}
  }
  function p(d,f=null,s=ink,w=2.2){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    paint(paths.get(d),f,s,w)
  }
  function line(d,s=ink,w=1.6){p(d,null,s,w)}
  function e(x,y,a,b,f,s=null,w=2,r=0){
    const d=new Path2D();d.ellipse(x,y,a,b,r,0,Math.PI*2);paint(d,f,s,w)
  }
  function rect(x,y,w,h,r,f,s=ink,b=2){
    const d=new Path2D();d.roundRect(x,y,w,h,r);paint(d,f,s,b)
  }
  function shade(x,y,a,b){
    at(x,y);c.scale(a,b);const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#76412755');g.addColorStop(.65,'#78442329');g.addColorStop(1,'#965e3300');
    e(0,0,1,1,g);end()
  }
  function text(str,x,y,size,f=dark,weight=750,max=999){
    c.fillStyle=f;c.font=weight+' '+size+'px "Trebuchet MS","Segoe UI","Microsoft YaHei",sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,max)
  }
  function pin(x,y,r=3){
    e(x,y,r,r,'#dfad63',ink,1.4);e(x-1,y-1,r*.37,r*.32,'#ffecbb')
  }
  function nut(x,y,s=1,r=0,blue=0){
    at(x,y,s,r);
    if(blue){
      p('M-15 16 Q-17 -6 0 -26 Q17 -9 15 16Z',wash(-15,0,29,6,'#52758b','#b5e8ec','#5a8eb3','#385f7d'),'#314655',2.5);
      line('M-9 -1 L-3 -15 M-8 5 L-8 7','#fffdec',2.5);
      rect(-17,9,34,11,3,'#e9ad4c','#644839',2.5);
      line('M-12 12 L5 12','#fff3be',2);
      p('M-6 4 L0 -3 6 4Z','#f9f5cf','#466477',1.2)
    }else{
      p('M-3 19 L-4 25 Q0 28 4 24 L4 18','#b37b4e',ink,2);
      p('M0 -23 C10 -22 18 -8 17 4 Q17 20 1 21 Q-18 20 -17 4 C-18 -9 -8 -22 0 -23Z',wash(-15,-14,31,27,'#ffe4a0','#dd8e3f','#96512b'),ink,2.4);
      for(let i=0;i<4;i++){
        at(0,-15+i*9,[.58,.9,1,.85][i]);
        p('M-16 -1 Q-12 10 -7 4 L-3 0 Q1 13 7 3 L9 1 Q13 6 16 0',null,'#955025',2.3);
        line('M-14 -3 L-11 0 M-5 -3 L0 2','#ffe1a0',2.1);end()
      }
    }
    end()
  }
  function squirrel(x,y,s=1,move=0,blink=false) {
    at(x,y,s);
    shade(-5,70,112,17);
    // Swept tail
    p('M-24 62 C-61 69 -89 48 -88 23 L-94 29 Q-101 17 -96 -3 L-102 2 C-112 -38 -79 -78 -48 -58 C-30 -47 -32 -22 -44 -18 C-48 -36 -70 -32 -65 -13 Q-64 -7 -50 -8 L-55 -5 Q-33 -4 -19 26Z',wash(-80,-49,27,108,'#f9be6b','#ce6837','#a94726'));
    p('M-92 29 Q-103 -22 -79 -39 Q-65 -48 -56 -41 Q-85 -40 -84 -5 L-79 -10 Q-81 12 -67 25 L-75 23 Q-65 44 -47 49 Q-79 48 -92 21Z','#ffda8f',null);
    line('M-101 -12 Q-95 -40 -78 -49 M-94 -10 Q-89 -25 -82 -31 M-78 5 Q-75 14 -66 17 M-68 32 L-61 36 M-53 -51 Q-42 -47 -42 -37','#ffdb91',2);
    line('M-59 -5 Q-36 5 -34 21 M-56 1 L-48 7 M-58 30 L-51 36 M-88 -41 L-82 -47 M-98 5 L-98 10','#9f4e2e',1.4);
    p('M-18 -6 Q-57 7 -55 47 Q-55 72 -24 70 L23 66 Q34 18 4 2Z',wash(-38,7,36,46,'#e28740','#ad4922'));
    e(4,38,24,31,'#ffde9f');
    p('M-46 55 Q-58 43 -51 30 Q-44 22 -32 29 L-23 51 Q0 51 -4 65 Q-6 72 -42 69 Q-51 68 -46 55Z','#e58a47');
    line('M-14 67 Q-17 62 -13 59 M-23 68 L-23 62 M-41 33 Q-33 36 -33 44','#a14c29');
    at(0,move*1.6);
    // Back ear, front ear and face
    p('M15 -49 C9 -63 23 -85 31 -83 Q41 -78 40 -48Z','#c56b32');
    p('M24 -55 L30 -75 Q34 -68 34 -54Z','#efb180',null);
    p('M-41 -44 C-35 -63 6 -72 29 -50 Q40 -42 43 -31 L52 -23 Q61 -15 47 -5 C40 8 9 16 -10 10 Q-40 6 -44 -9 L-49 -10 L-42 -16 L-48 -18 L-42 -23Z',wash(-10,-60,10,68,'#ffc976','#ed964a','#ca6431'));
    p('M-28 -16 L-17 -12 Q-10 -27 4 -22 Q14 -15 27 -18 Q35 -25 49 -23 L55 -18 Q51 1 20 7 Q-17 15 -34 -10 L-25 -7Z','#ffebc8',null);
    p('M-34 -36 C-46 -58 -44 -76 -34 -80 Q-21 -82 -8 -55 L-10 -42',wash(-38,-77,18,37,'#f8b35b','#dc7437'));
    p('M-33 -46 Q-41 -72 -32 -71 Q-24 -68 -18 -51Z','#f9b389','#b6643a',1.4);
    line('M-29 -43 L-24 -49 M-21 -40 L-17 -46 M-27 -27 L-20 -30 M27 -38 L31 -37 M-35 -19 L-29 -20 M-33 -24 L-28 -25','#ac592c',1.8);
    if(blink)line('M6 -28 Q11 -33 16 -28',dark,3);
    else {e(11,-28,4.6,6.1,dark);e(12,-31,1.6,1.6,'#fffced')}
    line('M5 -40 L13 -39',ink,2.2);
    e(0,-15,9,5.8,'#f29265aa',null,0,-.22);
    line('M-6 -14 L-4 -17 M-1 -13 L1 -16 M4 -14 L6 -17','#d7734d',1.3);
    e(51,-22,5.3,4.3,'#57302a',dark,1.4,-.15);
    e(52,-24,1.7,1,'#f7bf99');
    line('M46 -12 Q38 -6 33 -13 M-8 -5 L-15 -5 M-6 -1 L-11 1',ink,1.7);
    // Work cap with sewn binding
    p('M-37 -48 Q-43 -55 -39 -63 Q-19 -94 17 -76 Q30 -71 36 -59 Q18 -44 -37 -48Z',wash(-19,-82,16,34,'#a4bd85','#689276','#476d5b'),'#45533c',2.2);
    p('M-38 -50 Q1 -62 37 -61 Q60 -61 56 -55 Q53 -50 28 -47 Q-3 -47 -35 -42Z',wash(-3,-62,3,18,'#abd096','#66916c'),'#45533c',2);
    line('M-31 -50 Q5 -60 39 -59 M-14 -78 Q-28 -66 -23 -57','#c6dea1',1.4);
    c.setLineDash([2.4,2.9]);line('M-27 -47 Q6 -55 42 -55','#eff4be',1.1);c.setLineDash([]);
    e(-7,-80,5,3,'#db9844',ink,1.5);pin(-3,-63,5);
    p('M-24 6 Q-41 2 -58 10 L-49 14 L-53 22 Q-36 22 -22 11Z','#c44a34');
    p('M-35 1 Q-3 14 20 9 L17 19 Q-3 25 -30 14Z',wash(-2,4,0,16,'#f08752','#b44232'));
    line('M-21 10 Q-9 16 2 16 M-48 13 L-38 10','#fbae72',1.8);
    end();
    at(0,-move*6);
    e(44,21,11,13,'#f3a158',ink,2);
    nut(56,17,1.2,.58);
    p('M-20 23 Q-17 49 8 47 Q21 46 39 34 Q49 23 34 20 Q8 28 2 20',wash(-9,21,6,24,'#ec9a51','#c85e2b'));
    p('M23 27 Q26 14 41 11 Q51 12 46 18 Q55 24 48 29 Q43 39 29 36Z','#ffda9a',ink,2);
    line('M39 20 L46 18 M42 26 L49 24 M-11 34 L-6 37 M-12 30 L-8 33','#b36234',1.6);end();end()
  }
  function brass(x,y,w,h){
    rect(x,y,w,h,4,wash(x,y,w,0,'#bc7842','#f7d589','#eab663','#b9743c'),ink,2.4);
    line('M-13 -49 L-7 -49','#fff2bc',1.3)
  }
  function cannon(x,y,s,mod=0,recoil=0,angle=0) {
    at(x,y,s);
    shade(0,44,90,18);
    // Carved timber undercarriage
    rect(-54,5,108,39,12,wash(0,8,0,36,'#d8a160','#ac6736','#894d2a'),ink,2.8);
    for(let j=0;j<2;j++){
      at(j?40:-40,23);
      e(0,1,24,25,'#986036',ink,2.7);e(-1,-1,22,22,'#db9650',ink,2);
      e(-1,-1,16,16,'#b8743f','#76472b',1.8);
      for(let a=0;a<6;a++){
        at(-1,-1,1,a*1.047);
        line('M0 -6 V-14','#edbb6c',5);end()
      }
      pin(-1,-1,7);end()
    }
    at(0,3,1,angle);
    at(0,recoil);
    for(const dx of mod===1?[-17,17]:[0]){
      at(dx,0);if(mod===1)c.scale(.63,1);
      p('M-23 -57 Q-23 -34 -30 -19 L-31 2 Q0 18 31 2 L30 -18 Q23 -36 23 -57Z',wash(-30,0,63,5,'#48645b','#8aad87','#648f79','#345455'),'#3b4d47',2.8);
      line('M-14 -42 L-16 -29 M-20 -23 L-21 -17','#c0cd97',2.6);
      brass(-29,-57,58,15);e(0,-57,29,9,'#ebbd75',ink,2.4);e(0,-57,21,5,'#483731',ink,1.5);
      brass(-31,-20,62,10);end()
    }
    end();end();
    e(0,5,38,30,wash(-7,-25,18,56,'#a8be88','#638d70','#365957'),'#414e3b',2.8);
    line('M-29 -4 Q-24 -17 -8 -19','#d7d99c',2.2);
    e(0,5,18,18,'#e4b064',ink,2.2);
    e(0,5,14,14,'#ffde90','#ba7839',1.4);
    if(!mod)nut(0,5,.53,.38);else emblem(mod,0,5,.63);
    pin(-26,7);pin(26,7);end()
  }
  function emblem(mod,x,y,s=1){
    at(x,y,s);
    if(mod===1)p('M-8 -18 L9 -18 1 -5 15 -5 -6 19 -3 4 -15 4Z','#d9682d',ink,2.5);
    if(mod===2)nut(0,0,.74,0,1);
    if(mod===3)p('M0 -19 Q-15 -1 -13 7 C-11 22 10 22 13 7 Q14 0 0 -19Z','#7bbac5',ink,2.5);
    if(mod===4){line('M-12 0 H12 M0 -12 V12',ink,5)}
    end()
  }
  function beetle(k,x,y,s=1,t=0,ang=0) {
    const big=k==='k'||k==='q',armor=big||k==='s'||k==='h',fast=k==='f'||k==='x';
    const [lite,main,deep]=({
      a:['#ffe88b','#e5a047','#b46227'],s:['#cad8e0','#7c9eb5','#435b79'],
      h:['#e2c6de','#946891','#5f466b'],k:['#baccd7','#4d7189','#33475e'],
      q:['#eaa993','#a45154','#643b49'],f:['#cfcf90','#82a058','#516c34'],
      x:['#9ee0d4','#579d91','#38695e']
    })[k]||['#ffbd83','#e96948','#ad3e2a'];
    at(x,y,s,ang);
    shade(0,22,42,11);
    for(const sign of [-1,1]){
      at(0,0);c.scale(sign,1);
      for(let i=0;i<3;i++){
        at(17,i*11-9,1,Math.sin(t*16+i*4+sign)*.23);
        line('M0 0 Q16 -5 15 6 L18 6',dark,3.5);end()
      }
      if(fast){
        p('M16 1 C48 -23 33 -38 22 -29 Q14 -23 12 -11Z','#fcf2c5da',ink,1.7);
        line('M25 -20 L20 -11','#b6884e',1.5)
      }
      end()
    }
    e(0,-2,26,24,wash(-16,-18,24,40,lite,main,deep),dark,2.2);
    if(armor){
      p('M-27 -9 L0 -26 27 -9 21 9 0 2 -22 9Z',wash(-14,-26,18,34,lite,main,deep),dark,2);
      line('M-20 -8 L-2 -18 17 -8','#ffffff87',2);pin(-19,-5,2.8);pin(19,-5,2.8);
      if(k!=='s'){
        p('M-5 1 L-9 -17 0 -37 9 -17 5 1Z','#ffdb97',dark,2.1);
        line('M0 -28 L3 -15 -2 -8','#cf9451',1.8)
      }
    }else{
      line('M0 -25 V-1',ink,2.2);
      for(const sign of [-1,1]){
        at(0,0);c.scale(sign,1);
        e(10,-14,4,4,deep,ink,1);
        e(18,-3,3,3,deep,ink,1);end()
      }
      e(-16,-14,7,3,'#fff1beaf',null,1,-.8);
    }
    if(big){
      p('M-18 -26 L-21 -45 -9 -37 0 -51 10 -37 21 -45 17 -26Z','#f4bd4d',ink,2.2);
      pin(0,-35,3.5)
    }
    e(0,11,21,15,wash(0,-1,2,24,'#835946','#45302a'),dark,2);
    for(let dir of [-1,1]){
      at(0,0);c.scale(dir,1);
      line('M13 2 Q18 -11 27 -8',dark,2.8);e(27,-8,3,3,dark);
      e(9,10,5,6,'#fff1d2');e(8,12,2.8,4,dark);
      if(armor)line('M3 7 L14 3',dark,3);
      if(k!=='r'&&!fast)p('M8 19 Q16 19 12 30 Q21 25 18 17Z','#ffe1ac',dark,1.6);
      end()
    }
    line('M-3 19 Q0 16 3 19','#ebb790',1.5);
    end()
  }
  function grain(ctx,w,h,opacity=13) {
    let seed=2847;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const tile=document.createElement('canvas');tile.width=tile.height=233;
    const g=tile.getContext('2d'), a=g.createImageData(233,233);
    for(let i=0;i<a.data.length;i+=4){
      const v=rand();
      a.data[i]=v>.5?255:90;a.data[i+1]=v>.5?252:55;a.data[i+2]=v>.5?234:25;
      a.data[i+3]=rand()*opacity;
    }
    g.putImageData(a,0,0);ctx.save();ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,w,h);ctx.restore()
  }
  window.PineArt={use,at,end,e,p,line,rect,wash,text,shade,nut,squirrel,cannon,beetle,pin,emblem,grain,ink,dark,cream,colors}
})();
