// Original pencil and wash artwork. Every motif is drawn on a 100-unit tile.
// Bake the paper grain into the paint, so it stays still while a piece moves.
window.SoapArt = (() => {
  'use strict';
  let c;
  const sprites = new Map();
  const cream='#fff9e8', ink='#754731', tau=Math.PI*2;
  function rng(seed) {
    return () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  }
  function wash(y1,y2,...stops) {
    const g=c.createLinearGradient(0,y1,0,y2);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  function stroke(path,color,width) {
    c.strokeStyle=color;
    c.lineWidth=width;
    c.stroke(path);
  }
  function shape(d,fill,line,width=1.5) {
    const path=typeof d==='string'?new Path2D(d):d;
    if(fill){ c.fillStyle=fill; c.fill(path); }
    if(line){
      stroke(path,line,width);
      if(width>1.15){
        c.save(); c.globalAlpha*=.32; c.translate(-.62,.62);
        stroke(path,line,width*.55);
        c.restore();
      }
    }
  }
  function pen(d,color,width=1) { shape(d,null,color,width); }
  function oval(x,y,rx,ry,fill,line,width,angle=0) {
    const p=new Path2D(); p.ellipse(x,y,rx,ry,angle,0,tau);
    shape(p,fill,line,width);
  }
  function shade(x,y,w,h,color='#72563a55'){
    c.save(); c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,.25,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,'#69583a00');
    oval(0,0,1,1,g); c.restore();
  }
  function sheen(d,width=1.4) { pen(d,'#fffdf1cb',width); }
  function bubble(x,y,r) {
    c.save(); c.translate(x,y); c.scale(r/10,r/10);
    oval(0,0,9.7,10,wash(-10,10,'#fffef9ef','#def8f8bb','#a6dae9da','#fff3dbde'),'#6797a1',.95);
    pen('M-8,0 Q-7,-7 0,-8 M1,8 Q7,7 8,1','#fff',1.6);
    oval(-2,-5,1.6,1.3,'#fff');
    pen('M-6,5 Q-4,8 -1,8','#fbe4e1',1.5);
    c.restore();
  }
  function foam(x,y,r) {
    oval(x,y,r,r*.95,wash(y-r,y+r,'#fffefe','#fffdf6','#c6e6e8'),'#83a7a9',.85);
    oval(x-r*.35,y-r*.4,r*.3,r*.22,'white');
  }
  function soap(mood) {
    const motion=mood==='glide', joy=mood==='joy', sad=mood==='sad';
    const edge='#a95540';
    shade(-1,30,51,10);
    shape('M-44,-10 C-43,-28 -31,-30 -13,-31 L21,-31 Q42,-31 43,-11 L44,10 C45,26 37,33 20,34 Q-8,36 -28,33 C-40,31 -45,24 -45,12Z',
      wash(5,34,'#f59a76','#f48c67','#ea795e','#d86850'),edge,1.7);
    pen('M-40,20 C-38,33 -16,31 7,31 L22,30 M28,29 Q39,27 40,20','#ffc69b',1.1);
    for(let j=0;j<8;j++)pen('M'+(-29+j*2)+' 26l-2 4','#a6493339',.65);
    for(let j=0;j<5;j++)pen('M'+(31+j*2)+' '+(26-j*1.52)+'l-1.9 3.5','#a8493345',.65);
    shape('M-44,-10 C-44,-28 -37,-34 -22,-35 Q-2,-36 23,-35 C39,-34 43,-28 43,-10 L43,3 C43,18 36,23 20,24 Q-1,25 -23,24 C-39,23 -44,17 -44,4Z',
      wash(-35,24,'#ffddae','#ffbc91','#ffae87','#ffa17e'),'#c06849',1.5);
    sheen('M-41,-11 Q-41,-31 -22,-32 Q-2,-33 20,-32 Q37,-32 39,-21',2.8);
    pen('M-35,-9 C-35,-23 -29,-26 -15,-26 L16,-26 Q35,-26 35,-10 L35,1 Q35,16 19,16 L-16,16 C-32,16 -35,13 -35,-3Z','#dc7f604f',1.2);
    pen('M-32,10 Q-30,17 -16,17 L14,17 Q29,18 33,12','#ffdaacd0',1.25);
    sheen('M30,-26 q5,2 5,8 M36,-14 l0,2',2);
    oval(-37,-10,1.8,4.2,'#ffeed5bd');
    // Cheeks, dimples and the direction of the gaze change with the slide.
    c.save(); c.translate(motion?3:0,motion?1:0);
    for (const s of [-1,1]) {
      const x=s*16;
      oval(s*22,3,7,4.4,'#ed7769b8');
      for(let i=0;i<3;i++) pen('M'+(s*22-3+i*2.8)+' 4l1 -2','#bb5546b5',.9);
      c.save();c.translate(x,-4); c.scale(s,1);
      if(joy || (motion&&s<0)) pen('M-4,1 Q0,-6 4,0',ink,2.6);
      else if(mood==='blink') pen('M-3,0 Q0,1 3,0',ink,2.2);
      else {
        oval(0,0,3.3,4.65,'#5e382a',ink,.7);
        oval(motion?s*1:-s,-1.7,1.2,1.32,cream);
        if(sad) pen('M-4,-8 L3,-6',ink,1.6);
      }
      c.restore();
    }
    if(joy||motion){
      shape('M-5,1 Q0,2 5,1 Q4,9 0,9 Q-5,9 -5,1Z','#9e4939',ink,1.6);
      shape('M-3,6 Q0,4 3,6 Q0,10 -3,6','#ffafa0');
    }else pen(sad?'M-4,5 Q0,0 4,5':'M-5,1 C-4,7 4,7 5,1',ink,2.3);
    c.restore();
    // Little foam crown.
    bubble(-27,-33,10.2); foam(-36,-27,5.9); foam(-20,-29,6.2);
    foam(-12,-26,3.7); foam(-30,-24,4.3);bubble(-8,-39,4);
    oval(28,28,1.1,1,'#ffe1bd');
  }

  function dish(){
    shade(-1,31,51,11);
    shape('M-45,-14 Q-44,-27 -27,-28 L27,-28 Q44,-27 45,-15 L46,12 Q47,33 28,34 Q0,36 -28,34 Q-47,33 -46,12Z',
      wash(-5,34,'#afd084','#96ba6f','#75a366'),'#4f784f',1.85);
    pen('M-40,23 Q-37,30 -27,30 L-2,31 M21,31 Q37,31 40,24','#d3e6a8',1.1);
    shape('M-45,-16 Q-44,-33 -27,-33 L26,-33 C40,-33 44,-29 45,-16 L46,6 Q47,24 28,24 Q-1,25 -28,24 Q-47,24 -46,6Z',
      wash(-32,26,'#f1f4d6','#c7e7a6','#c9e6a8'),'#4a7951',1.7);
    sheen('M-41,-6 L-41,-18 Q-41,-29 -25,-30 L26,-30 Q40,-30 41,-17',2.3);
    shape('M-36,-13 Q-36,-23 -25,-23 Q0,-24 25,-23 Q36,-23 36,-12 L36,4 Q36,15 25,15 L-25,15 Q-36,15 -36,4Z',
      wash(-23,14,'#7ba76b','#aece8e','#bfdd99'),'#698d56',1.25);
    for(let j=-2;j<=2;j++){
      c.save(); c.translate(j*12,-3);
      pen('M-1,-11 Q-1,0 -1,10','#dff1b6',6.3);
      pen('M0,-12 Q0,0 0,9','#567a4d',5.8);
      pen('M.8,-10 L.8,8','#6d9559',3.5);c.restore();
    }
    sheen('M-33,6 Q-32,13 -23,13 M32,-12 l0,5');
    for(let j=-1;j<=1;j++)oval(7*j,29.5,1.45,1.45,'#dcefb8','#648f53',.75);
  }
  function stain(){
    // Ragged coffee-coloured edges and transparent pools of pigment.
    const d='M-29,-5 C-37,-17 -26,-20 -20,-19 C-14,-18 -17,-31 -8,-29 C1,-28 4,-16 12,-23 C24,-31 30,-21 25,-12 C23,-8 43,-8 36,3 C32,10 23,5 26,15 C28,25 18,26 11,23 C2,20 0,34 -11,28 C-18,24 -11,17 -23,19 C-37,23 -37,14 -31,10 C-24,6 -47,3 -38,-4 Q-36,-7 -29,-5Z';
    shape(d,wash(-30,30,'#d59457','#c3824b','#bd8051','#cd9156'),'#97603b',1.25);
    shape('M-24,-8 Q-25,-16 -18,-14 C-6,-11 -12,-25 -4,-20 C8,-12 9,-19 17,-18 C25,-18 17,-6 25,-5 C39,-4 21,9 18,12 C15,21 5,11 -3,19 C-9,22 -12,13 -14,13 Q-29,9 -24,-8','#99543363');
    shape('M-20,-4 Q-15,-12 -6,-9 C7,-7 13,-18 17,-9 C21,6 2,9 -5,7 Q-22,12 -20,-4','#89472b54');
    pen('M-26,-11 q-2,-4 3,-5 M-11,-22 q2,-6 7,-1 M14,-21 Q23,-25 23,-18 M32,-4 q5,4 0,6','#f0bc7c',1.5);
    for(const [x,y,r] of [[-32,-25,3],[-22,-32,1.5],[27,28,2.2],[36,17,3.8],[-24,29,3.4],[34,-18,2],[6,-32,2.7]]){
      oval(x,y,r*1.2,r,'#c18250','#a46b3f',1,-.52);
      oval(x-.6,y-r*.34,r*.38,r*.22,'#f3c98e');
    }
    for(const [x,y,r] of [[-15,-6,3],[-9,-10,1.45],[13,8,2.2],[20,15,1.1],[-8,16,1.1]])oval(x,y,r,r*.71,'#efc388');
  }
  function puddle() {
    shape('M-31,0 C-29,-10 -11,-6 -9,-11 C-2,-20 17,-7 23,-7 Q38,-6 32,4 C32,6 47,11 34,18 C24,22 25,32 12,29 C4,27 1,36 -9,31 C-16,27 -34,32 -30,21 Q-50,14 -33,6Z',
      wash(-13,34,'#77bdcb','#9ad6e1','#77bed1'),'#46869b',1.55);
    oval(-1,11,22,9,'#64acc5','#f1fff7',1.6);
    pen('M-29,9 Q-36,18 -13,23 M20,-2 Q38,3 27,13','#ecfbf5',1.45);
    oval(-1,11,10,4,'#498ba6','#bceaf1',1.5);
    for(const s of [1,-1]){
      oval(s*22,-17,2.8,5.35,'#96d4e4','#488499',1.2,s*.6);
      oval(s*27,-27,1.6,2.2,'#83c8d6');
    }
    shape('M0,-38 C-2,-33 -15,-20 -14,-12 C-13,6 14,7 14,-12 C14,-20 3,-30 0,-38Z',
      wash(-34,0,'#f0ac63','#bd7841','#ac6235'),'#804b2f',1.65);
    pen('M-8,-11 Q-10,-15 -5,-21','#ffdd9f',2.6);
  }
  function mat(){
    shade(-2,26,45,11);
    const d='M0,-28 C14,-48 31,-33 26,-18 C44,-22 47,2 32,7 C46,23 24,36 15,26 C10,42 -11,42 -14,26 C-29,38 -45,21 -32,8 C-50,1 -39,-23 -26,-17 C-30,-36 -9,-45 0,-28Z';
    c.save();c.translate(0,3);shape(d,'#d5913d','#ad7034',1.6);c.restore();
    shape(d,wash(-32,40,'#fff1ae','#ffdb77','#f8c860'),'#b27b31',1.55);
    for(let j=0;j<7;j++) {
      const a=(j+.5)*tau/7, x=Math.sin(a)*26, y=-Math.cos(a)*25;
      oval(x,y+1,4,4,'#fff0af');oval(x,y,3.5,3.5,'#d9a34b','#c18931',1);
    }
    oval(0,0,17,16,'#fff1b9','#d3943c',1.5);
    for(const x of [-5,5]) pen('M'+x+' -6v12','#b77132',5.8);
  }
  function wall() {
    shade(-1,40,60,11);
    shape('M-45,-31 Q-45,-42 -34,-43 L33,-43 Q45,-43 45,-32 L46,33 Q46,45 34,45 L-34,45 Q-46,45 -46,32Z',
      wash(29,45,'#8ba8ac','#799497'),'#557279',1.7);
    shape('M-45,-34 Q-45,-46 -32,-46 L31,-46 Q45,-46 45,-35 L45,20 Q46,32 32,32 L-33,32 Q-46,32 -45,20Z',
      wash(-46,32,'#c2d9da','#a0bdc1','#97b6bb'),'#59757d',1.45);
    sheen('M-41,17 L-41,-33 Q-41,-42 -31,-42 L29,-42',2.1);
    pen('M40,-27 L40,17 Q40,28 31,28 L-32,28','#78989e',1.2);
    for(let i=0;i<12;i++) pen('M'+(i*6-34)+' 42l5 -7','#556b7257',1.1);
    for(const a of [-31,31])for(const b of [-32,18]){
      oval(a,b+1,3.7,3.6,'#c9dfe0');
      oval(a,b,3.3,3.4,'#859fa7','#647f85',.85);
    }
    pen('M-18,-4 l14,-16 M-9,-4 l9,-11 M-2,-4 l3,-4','#ebf8f680',2);
  }
  function star(){
    shape('M0,-42 Q5,-42 15,-16 L39,-13 Q48,-11 28,6 L22,12 Q32,43 20,37 L0,26 Q-30,45 -26,30 L-22,11 Q-54,-14 -36,-14 L-14,-16 Q-4,-43 0,-42Z',wash(-43,37,'#ffed9d','#ffd66e','#eca640'),'#b27a2f',3);
    sheen('M-29,-8 L-10,-11 L0,-31',4);
  }
  function shine(){
    shape('M0,-42 Q4,-4 32,0 Q5,3 0,42 Q-3,4 -32,0 Q-4,-4 0,-42Z','#fffced','#e8ba5d',2.7);
  }
  const motifs={soap,stain,dish,wall,puddle,mat,star,shine,bubble:()=>bubble(0,0,47)};
  function grain(ctx,amount,seed=401) {
    const {width,height}=ctx.canvas;
    const img=ctx.getImageData(0,0,width,height), p=img.data,rand=rng(seed);
    let prev=0;
    for(let i=0;i<p.length;i+=4){
      if(!p[i+3])continue;
      const a=rand()-.5, n=amount*(a+rand()-.5+prev*.43);
      p[i]+=n; p[i+1]+=n; p[i+2]+=n;
      prev=a;
    }
    ctx.putImageData(img,0,0);
  }
  function sprite(name,mood) {
    const key=name+(mood||'');
    if(!sprites.has(key)){
      const surface=document.createElement('canvas');
      surface.width=surface.height=448;
      c=surface.getContext('2d',{willReadFrequently:true});
      c.translate(224,224);c.scale(4,4);c.lineCap=c.lineJoin='round';
      motifs[name](mood);
      grain(c,17);
      sprites.set(key,surface);
    }
    return sprites.get(key);
  }
  function draw(ctx,name,x,y,size,angle=0,mood='',flip=false){
    const w=size*1.12;
    ctx.save();ctx.translate(x,y); ctx.rotate(angle);
    if(flip)ctx.scale(-1,1);
    ctx.drawImage(sprite(name,mood),-w/2,-w/2,w,w);
    ctx.restore();
  }
  function tile(ctx,s,x,y,i) {
    const r=rng(i*1023+303);
    c=ctx;c.save();c.translate(x,y);c.scale(s/100,s/100);
    const pick=['#eef5ed','#ecf4ef','#e9f3ef','#f0f6ef'][i%4];
    const a=r()*1.5, b=r()*1.2;
    const path='M-48,-40 Q-48,-48 -41,-48 Q0,'+(-48-a)+' 40,-48 Q48,-48 48,-41 L48,40 Q48,48 41,48 Q0,'+(48+b)+' -41,48 Q-48,48 -48,41Z';
    shape(path,wash(-48,48,'#f8fbf1',pick,'#dfede7'),'#96b7af',1);
    pen('M-46,-21 L-46,-40 Q-46,-46 -40,-46 L38,-46','#fffef8',2.45);
    pen('M-40,45 L40,45 Q45,45 45,39 L45,-33','#c1d9d1',2.4);
    if(r()<.58){
      c.translate(r()*13,r()*10);
      sheen('M-39,-24 l13,-14 M-31,-23 l7,-8',2.8);
    }
    c.restore();
  }
  function board(b,s,pad,ratio) {
    const surface=document.createElement('canvas');
    surface.width=Math.round((b.width*s+pad*2)*ratio);
    surface.height=Math.round((b.height*s+pad*2)*ratio);
    c=surface.getContext('2d',{willReadFrequently:true});
    c.scale(ratio,ratio); c.lineCap=c.lineJoin='round';
    const w=b.width*s,h=b.height*s;
    c.translate(pad,pad);
    const rim=(m,y,fill,color,line)=>{
      const p=new Path2D();
      p.roundRect(-m,-m+y,w+m*2,h+m*2,s*.135+m*.88);
      shape(p,fill,color,line);
    };
    rim(s*.111,s*.055,'#b4c8c0','#75918c',s*.013);
    rim(s*.115,0,wash(0,h,'#ebf6e9','#d4e8d9','#e7f0e2'),'#668e88',s*.014);
    rim(s*.09,0,null,'#fffdf5',s*.028);
    rim(s*.024,0,'#cfdfd9','#83a69e',s*.018);
    for(let y=0;y<b.height;y++) for(let x=0;x<b.width;x++){
      const i=y*b.width+x;
      tile(c,s,s*(x+.5),s*(y+.5),i*13+5);
    }
    grain(c,7);
    return surface;
  }
  function paper() {
    const p=document.createElement('canvas'); p.width=p.height=192;
    const ctx=p.getContext('2d');
    ctx.fillStyle='#f8f5eb';ctx.fillRect(0,0,192,192);grain(ctx,4.2);
    return p.toDataURL();
  }
  return {board,draw,grain,paper,rng};
})();
