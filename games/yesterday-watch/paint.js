/* Tiny illustrated clockwork. Logical board units are also the hit-test units. */
window.WatchArt = (() => {
  'use strict';
  const {LIFE,HZ,at,guns,mice,wave,keys} = Yesterday;
  const tau=Math.PI*2, brown='#684931', teal='#316573';
  let c;
  function init(ctx) { c=ctx; c.lineCap='round'; c.lineJoin='round'; }
  function draw(p,fill,line,w) {
    if(fill) { c.fillStyle=fill; c.fill(p); }
    if(line) { c.strokeStyle=line; c.lineWidth=w; c.stroke(p); }
  }
  function path(s,fill,line=brown,w=1.5) { draw(new Path2D(s),fill,line,w); }
  function stroke(s,line=brown,w=1.4) { path(s,null,line,w); }
  function oval(x,y,a,b,fill,line,w=1.5,rot=0) {
    let p=new Path2D(); p.ellipse(x,y,a,b,rot,0,tau);draw(p,fill,line,w);
  }
  function dot(x,y,r,fill,line,w=1.5) { oval(x,y,r,r,fill,line,w); }
  function grad(y,h,...cols) {
    let g=c.createLinearGradient(0,y,0,y+h);
    cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
  }
  function halo(x,y,r,color) {
    let g=c.createRadialGradient(x,y,1,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    dot(x,y,r,g);
  }
  function shade(x,y,w,h) {
    c.save();c.translate(x,y);c.scale(w/h,1);
    let g=c.createRadialGradient(0,0,0,0,0,h);
    g.addColorStop(0,'#76452359');g.addColorStop(.7,'#85542928');g.addColorStop(1,'#99603800');
    dot(0,0,h,g);c.restore();
  }
  function text(s,x,y,size,col,weight='bold') {
    c.font=weight+' '+size+'px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;
    c.fillText(s,x,y);
  }
  function star(x,y,r,fill,line) {
    c.save();c.translate(x,y);c.scale(r/10,r/10);
    path('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-2 1 -8 0 Q-1 -2 0 -10Z',fill,line||null,1.2);
    c.restore();
  }
  function face(x,y,r,time,ink=brown,echo=false) {
    c.save();c.translate(x,y);c.scale(r/20,r/20);
    dot(0,0,21,grad(-21,42,...(echo?['#dcfaff','#69afbd','#417781']:['#fff2b4','#efb457','#bd7035'])),ink,1.5);
    dot(0,0,17.2,grad(-17,34,'#efd9b2','#fff7d8','#ffefbd'),ink,1.25);
    for(let j=0;j<12;j++) {
      stroke('M0 -14.8 v'+(j%3===0?2.7:1),ink,j%3===0?1.8:1.1);
      c.rotate(tau/12);
    }
    c.save();c.rotate(time*tau);stroke('M0 2 L0 -11',ink,1.9);c.restore();
    stroke('M0 0 L-6 -5',ink,2.4);
    dot(0,0,2.2,'#d16a37',ink,1);
    stroke('M-17 -9 Q-12 -18 -2 -19','#fffada',1.7);c.restore();
  }
  function tower(x,y,n,angle=3,echo=false,time=.12,kick=0,size=1) {
    c.save();c.translate(x,y);c.scale(size,size);
    const ink=echo?teal:brown;
    const [light,mid,dark] = echo?['#c1eef0','#75bacc','#477d92']:
      [['#ffdf84','#f3a347','#b85a32'],['#ffc79b','#df7054','#ac4134'],['#e0e4fa','#9298c5','#606495']][n];
    const trims=echo?'#eafaff':'#fff0b3';
    const accent=echo?'#4e8b9f':n===2?'#558c97':'#b04530';
    const flip=Math.cos(angle)>=0?-1:1;
    shade(0,32,39,8);c.scale(flip,1);
    // Spring key, lacquered base, enamel rim.
    stroke('M16 -8 L29 -20',ink,6);
    stroke('M16 -8 L29 -20',mid,3.7);
    for(const [a,b] of [[25,-25],[34,-16]]){
      dot(a,b,6.5,grad(b-6,12,trims,mid),ink,1.4);dot(a,b,2.9,'#fff2d7',ink,1);
    }
    path('M-25 18 Q-30 4 -21 -7 Q-5 -17 19 -9 Q30 -2 26 21 L29 25 Q35 34 4 34 Q-34 34 -29 26Z',grad(-10,44,light,mid,dark),ink,2);
    path('M-27 22 Q0 29 27 22 L30 27 Q31 33 5 34 Q-25 35 -30 29Z',grad(21,13,mid,light,dark),ink,1.4);
    stroke('M-25 26 Q-7 32 24 27',trims,1.1);
    for(const a of [-22,23]) dot(a,15,2.4,trims,ink,1.2);
    // Feathers and knitted muffler.
    path('M-9 -28 Q-18 -47 -5 -39 L0 -34 Q13 -47 10 -31 L3 -26Z',mid,ink,1.65);
    path('M-23 -9 Q-24 -26 -12 -31 Q6 -39 17 -24 Q24 -14 17 -6 Q13 1 -7 0 Q-20 0 -23 -9Z',grad(-34,34,light,mid,light),ink,1.8);
    path('M-22 -13 Q-19 -20 -13 -17 Q-8 -22 -2 -15 Q8 -10 14 -9 Q12 -3 3 -3 Q-23 1 -22 -13Z','#fff0c7',null);
    path('M-22 -17 L-32 -12 Q-27 -8 -21 -10Z','#ed9938',ink,1.5);
    oval(-13,-18,2.7,3.6,ink);dot(-13.5,-19.3,.9,'white');
    oval(-6,-11,4.6,2.9,echo?'#83c7d2':'#f38d71');
    stroke('M-17 -25 Q-9 -31 0 -29 M5 -27 l4 3',trims,1.5);
    path('M10 -5 Q24 -10 33 -2 L27 1 L31 6 Q19 5 12 -1Z',accent,ink,1.4);
    path('M-23 -7 Q-5 -2 18 -9 Q21 -7 20 -3 Q10 3 -21 0 Q-25 -2 -23 -7Z',accent,ink,1.5);
    stroke('M-18 -4 Q-6 -2 5 -4',trims,.9);
    // Bell mouths and ice nozzles pivot independently of the bird.
    c.save();c.translate(-7,9);
    c.rotate(Math.atan2(-Math.sin(angle),Math.abs(Math.cos(angle))));
    c.translate(kick*4,0);
    const l=n===2?44:n===1?31:37, h=n===1?13:9;
    path('M3 -6 L-'+l+' -'+h+' V'+h+' L4 7 Z',grad(-h,h*2,light,light,mid,dark),ink,1.8);
    stroke('M-14 -4 L-'+(l-5)+' -'+(h-3),trims,1.8);
    for (const a of [l-8,l-4])stroke('M-'+a+' -'+(h-1)+' l0 '+(h*2-2),ink,1.15);
    oval(-l,0,5.3,h+1.4,light,ink,1.7);oval(-l-1,0,2.5,h-2,ink);
    c.restore();
    c.scale(flip,1);face(0,12,15.5,time,ink,echo);
    c.restore();
  }
  function mouse(x,y,kind='m',step=0,size=1,hit=false) {
    const boss=kind==='k', armor=kind==='a', fast=kind==='r';
    c.save();c.translate(x,y);size*=boss?1.36:armor?1.13:1;c.scale(size,size);
    shade(-1,19,25,5);
    c.translate(0,-Math.abs(step)*2);
    const ink='#65463b', fur=fast?'#dfa174':boss?'#81738b':'#a19185';
    const silk=boss?'#b24f45':armor?'#516778':fast?'#d27336':'#60826f';
    stroke('M-12 8 Q-29 16 -32 1 Q-33 -6 -26 -4',ink,3.4);
    stroke('M-12 8 Q-29 16 -32 1 Q-33 -6 -26 -4','#eea58d',1.9);
    oval(-8+step*6,16,6,3,'#e5ac87',ink,1.4,-.12);
    oval(8-step*5,16,6,3,'#f6c39d',ink,1.4,-.15);
    path('M-18 6 Q-18 -10 -5 -10 Q11 -8 12 7 Q9 19 -7 16 Q-18 14 -18 6Z',grad(-9,26,'#efd4b0',fur),ink,1.5);
    path('M-7 -1 Q-21 -10 -26 -4 L-21 -1 L-25 2 Q-17 5 -8 2Z',silk,ink);
    dot(11,-13,8,fur,ink);
    path('M-10 -3 Q-12 -13 1 -16 Q13 -18 19 -6 L23 -1 Q20 9 8 10 Q-7 10 -10 -3Z',grad(-15,24,hit?'#fffed5':fur,'#dfc1a5','#fff1cf'),ink,1.6);
    path('M-5 3 Q5 -5 13 0 Q18 2 22 -1 Q21 7 11 9 Q-1 10 -5 3','#fff0d5',null);
    path('M-11 0 Q-7 8 6 9 L4 13 Q-7 12 -14 4Z',silk,ink,1.3);
    stroke('M-10 4 Q-8 8 -3 9','#ffe3ac',.95);
    dot(-8,-13,9.8,grad(-23,20,'#d6bda8',fur),ink,1.6);
    dot(-8.6,-13.6,6.2,'#ecaa97','#b97767',1);
    stroke('M-12 -16 q2 -3 5 -2','#ffd3b4',1.3);
    if(hit)stroke('M9 -6 L13 -3 L9 -1',ink,1.7);
    else {oval(10,-5,2.1,2.75,'#48332c');dot(10.4,-6,.65,'white')}
    oval(22,-2,2.9,2.4,ink);
    oval(4,0,3.9,2,'#ed9b84');stroke('M17 1 l9 1 M16 3 l8 3',ink,.75);
    oval(-4+step*2,9,4,2.7,'#efbd97',ink,1.3,-.4);
    if(boss) {
      path('M-4 -16 L-8 -29 L1 -24 L5 -33 L10 -24 L18 -28 L15 -15 Q4 -19 -4 -16Z',grad(-33,18,'#fff4a9','#ed9f32'),ink,1.6);
      dot(5,-22,2.4,'#c6563a',ink,1);
    }
    if(armor){
      path('M-14 -14 Q-14 -27 -1 -27 Q13 -29 17 -15 L20 -11 Q6 -15 -14 -10Z',grad(-27,17,'#cedadd','#708587'),ink);
      stroke('M-12 -14 Q4 -19 16 -14','#454c50',1.4);dot(-7,-15,1.2,'#fbe6ab');
    }
    if(fast) {
      stroke('M-18 -6 L-25 -15 M-21 -6 L-33 -11','#b75a2d',2);
      path('M-11 -8 Q3 -16 16 -11 L17 -8 Q4 -12 -10 -4Z','#e28133',ink,1.3);
    }
    c.restore();
  }
  function house(x,y,t) {
    c.save();c.translate(x,y);
    shade(0,62,64,12);
    path('M-36 -23 L2 -59 L37 -24 L40 53 Q33 62 -39 58Z',grad(-48,110,'#deb47f','#ffe6aa','#f5cf8b'),brown,2.4);
    path('M-10 57 V29 Q0 19 11 29 L12 57Z','#946747',brown,2);
    stroke('M0 27 L0 43','#f8d684',2);dot(0,44,5,'#ebac42',brown);
    path('M-44 54 Q0 57 43 53 L46 63 Q-3 67 -48 64Z','#bb7047',brown,2);
    stroke('M1 -56 V-93',brown,3.2);
    path('M2 -94 Q14 -99 35 -85 Q19 -86 2 -76Z','#d56842',brown,1.8);
    path('M-51 -21 Q-28 -39 -8 -65 Q0 -73 9 -65 Q26 -42 52 -21 L46 -13 L0 -50 L-46 -12Z',grad(-71,56,'#8eab98','#507c72','#3e6259'),brown,2.4);
    stroke('M-40 -25 L-20 -42 M-10 -52 L0 -63 L29 -33','#bed4a4',2);
    stroke('M-32 31 h10 M26 37 h8 M20 44 h9 M-26 45 h7','#d99d66',3);
    face(0,-9,29,t);
    c.restore();
  }
  function road(r,active,echo) {
    const line=new Path2D();r.path.forEach((p,j)=>j?line.lineTo(p.x,p.y):line.moveTo(p.x,p.y));
    c.save();c.globalAlpha=active?1:.56;
    const clay=echo?'#d1ddda':'#eed6ab';
    draw(line,null,active?(echo?'#8aa7aa':'#c79866'):'#c9baa4',54);
    draw(line,null,active?clay:'#eee6d6',51);
    c.setLineDash([7,8]);draw(line,null,active?'#fff8e6ad':'#bea98e99',2);c.setLineDash([]);
    for(let d=18;d<r.length-70;d+=22){
      const a=at(r,d),b=at(r,d+1);c.save();c.translate(a.x,a.y);
      c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
      const z=Math.sin(d*3.51);
      oval(0,z*19,1.7+z,1.2,'#836c4b46');oval(5,-z*14,2.5,1.2,'#fff9e497');
      if(d%154===62) stroke('M-4 -7 L4 0 L-4 7',echo?'#73929a':'#b1885f',3);
      c.restore();
    }
    c.restore();
  }
  function flag(lane,active,echo) {
    c.save();c.translate(34,35+172*lane);
    const col=active?echo?'#487b89':'#b05a35':'#938773';
    stroke('M-18 -11 V34','#80694e',3);
    path('M-18 -15 Q-4 -19 25 -14 L19 0 L24 15 Q2 12 -18 16Z',col,'#665543',1.8);
    text('ABC'[lane],0,0,21,'#fff9e6');
    c.restore();
  }
  function base(s) {
    const active=s.events.filter(e=>e.wave===wave(s)), fresh=active.filter(e=>e.day===s.day);
    for(let j=0;j<2;j++) s.map.roads.forEach((r,i)=>{
      const on=active.some(e=>e.lane===i);
      if(j===+on) road(r,on,!fresh.some(e=>e.lane===i));
    });
    s.map.roads.forEach((r,i)=>flag(i,active.some(e=>e.lane===i),!fresh.some(e=>e.lane===i)));
  }
  function socket(p,on,hot,pulse) {
    c.save();c.translate(p.x,p.y);
    if(hot) {
      halo(0,0,55,'#f3b04090');
      c.rotate(pulse*.09);
      stroke('M-42 -11 l-6 -3 M40 -13 l6 -4 M-8 -42 l-1 -6 M14 41 l3 5','#c87725',4);
    }
    dot(0,2,32,hot?'#fbe4a5':on?'#fffae9':'#f6f0e4',hot?'#d4933b':'#c7b9a2',1.6);
    c.setLineDash([5,6]);dot(0,0,28,null,hot?'#ad5d21':on?'#9e825a':'#c5b9a4',2);
    c.setLineDash([]);
    stroke('M-10 1 h21 M0 -10 v22',hot?'#ac541f':on?'#91734b':'#c1b39e',4.5);
    c.restore();
  }
  function range(p,r,echo,hot) {
    const tone=echo?'#4a879c':hot?'#bd742b':'#b2854f';
    c.save();c.setLineDash([7,8]);dot(p.x,p.y,r,tone+'0c',tone,hot?2.5:1.7);c.restore();
  }
  function fx(f,u) {
    c.save();c.translate(f.x,f.y);
    const col=f.echo?'#4492a2':f.type===2?'#8071bd':'#e1832e';
    if (f.kind==='shot'){
      c.rotate(Math.atan2(f.ty-f.y,f.tx-f.x));
      const dx=Math.hypot(f.tx-f.x,f.ty-f.y);
      const x=35+(dx-35)*Math.min(1,u*1.6);
      stroke('M30 0 L'+x+' 0',col+'ad',3.5);
      if(u<.6)dot(x,0,6,'#fff5b0',col,2);
      else star(dx,0,14,'#fff4b4',col);
      if(f.type===1){c.globalAlpha=.35*(1-u);dot(dx,0,110*u,col,col,2)}
    } else if(f.kind==='place'){
      c.globalAlpha=1-u;dot(0,0,35+u*35,null,col,3);
    } else if(f.kind==='leak'){
      c.globalAlpha=1-u;dot(0,0,76+u*35,'#e051343d','#cc4d37',4);
    } else {
      c.globalAlpha=1-u;
      for(let j=0;j<6;j++){ c.rotate(tau/6);star(10+u*33,0,6,'#fff6bd','#b78342') }
    }
    c.restore();
  }
  // Cache the graded roads, which only change between waves or on resize.
  let paper,stamp;
  function scene(ctx,s,o) {
    const {canvas}=ctx;
    const id=[canvas.width,canvas.height,s.index,s.day,wave(s)].join('-');
    if(stamp!==id) {
      paper=document.createElement('canvas');paper.width=canvas.width;paper.height=canvas.height;
      init(paper.getContext('2d'));c.scale(canvas.width/640,canvas.height/520);base(s);stamp=id;
    }
    init(ctx);c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(paper,0,0);
    c.save();c.scale(canvas.width/640,canvas.height/520);
    const usable=keys(s)>0&&!s.result&&!o.view;
    const w=wave(s), track=s.map.layers[s.day][w][0];
    const beat=o.motion ? Math.sin(o.now/240):0;
    let best=-1;
    if(usable && s.index===0) {
      best=track.lane===0?0:2;
      if(s.tick-w*s.map.gap>45) best++;
    }
    const pick=usable?(o.hover>=0?o.hover:best):-1;
    if(pick>=0)range(s.map.pads[pick],guns[o.type].range,false,true);
    house(577,260,.1+s.tick/(HZ*16));
    s.map.pads.forEach((p,i)=>{
      if(!s.towers.some(t=>t.pad===i)) {
        socket(p,usable,i===pick,beat);
        if(usable) text(i+1,p.x+14,p.y+15,14,'#80623b');
      }
    });
    // In case of stacked recordings offset the sprites, never the simulation.
    const groups=s.map.pads.map((_,i)=>s.towers.filter(t=>t.pad===i));
    groups.forEach((g,i)=>{
      g.forEach((t,j)=>{
        const echo=t.day!==s.day;
        let x=t.x+(j-(g.length-1)/2)*39, y=t.y;
        const scale=g.length>1 ? .78 : 1.04;
        const ratio=(t.end-s.tick)/LIFE;
        const tone=echo?'#327388':'#b65829';
        if (i===o.hover && !usable) range(t,guns[t.type].range,echo,false);
        c.save();c.translate(x,y);c.scale(scale,scale);
        c.beginPath();c.arc(0,0,41,-tau/4,-tau/4+tau*ratio);c.lineWidth=4;c.strokeStyle=tone;c.stroke();
        tower(0,0,t.type,t.angle,echo,1-ratio,Math.max(0,(t.ready-s.tick-guns[t.type].wait+4)/4));
        dot(25,29,13,tone,'#fff6d8',2);text(t.day+1,25,29,17,'white');
        c.restore();
      });
      if(usable && g.length && g.every(t=>t.day!==s.day)){
        const x=s.map.pads[i].x-25,y=s.map.pads[i].y-22, hot=pick===i;
        dot(x,y,hot?19:15,hot?'#ffdb82':'#fff9e6',hot?'#b66329':'#a58c64',2.5);
        stroke('M'+(x-8)+' '+y+'h16 M'+x+' '+(y-8)+'v16','#9b552f',3.6);
      }
    });
    const until=track.offset+w*s.map.gap-s.tick;
    if(until>0) {
      const p=s.map.roads[track.lane].path[0];
      dot(p.x+51,p.y-30,19,'#fff5d9','#aa663f',2);
      text(Math.ceil(until/HZ),p.x+51,p.y-29,23,'#9b502a');
    }
    // The king's crown and health bar must stay visible in crowded waves.
    const visible=s.enemies.slice().sort((a,b)=>Number(a.kind==='k')-Number(b.kind==='k'));
    for(const e of visible) {
      const max=mice[e.kind].hp, h=e.kind==='k'?60:e.kind==='a'?40:34;
      if(e.slow>s.tick) oval(e.x,e.y+16,29,9,'#a3dcdeab','#659ea8',1.5);
      mouse(e.x,e.y,e.kind,o.motion?Math.sin(e.d*.13):0,1.17,s.tick-e.hit<=2);
      if(e.hp<max || e.kind==='k') {
        stroke('M'+(e.x-18)+' '+(e.y-h)+' h36','#7b5c4f',7);
        stroke('M'+(e.x-18)+' '+(e.y-h)+' h'+(36*e.hp/max),e.slow>s.tick?'#8ed3dd':'#f09d78',4);
      }
    }
    for (const f of s.fx) if(o.motion || f.kind==='shot' || f.kind==='leak') fx(f,(s.tick-f.born)/f.life);
    if(s.result==='won'){
      stroke('M520 200 Q505 217 508 233 M511 191 Q490 213 492 236 M626 195 Q638 210 638 222','#c68b3b',2.5);
      star(529,152,14,'#f4cc63','#ac7429');
      star(485,209,8,'#ffffcc','#ba8c39');
      star(612,317,10,'#f4cc63','#ac7429');
    }
    c.restore();
  }
  function icon(canvas,type,id) {
    canvas.width=176;canvas.height=160;init(canvas.getContext('2d'));
    if(type==='tower')tower(99,85,id,Math.PI,false,.06,0,1.8);
    if(type==='mouse')mouse(94,id==='k'?101:87,id,.6,id==='k'?2.08:2.8);
    if(type==='home'){
      c.translate(88,92);c.scale(.93,.93);house(0,0,.19);
      star(-51,-68,13,'#f8d571','#aa6e2d');star(60,-40,8,'#fff8bc','#aa6e2d');
      stroke('M-61 -31 Q-78 -10 -65 12 M-71 -42 Q-93 -12 -77 16 M62 -18 Q71 -6 64 13 M72 -25 Q85 -6 74 20','#bc7d28',3);
    }
  }
  function grain() {
    const el=document.createElement('canvas');el.width=el.height=176;
    const ctx=el.getContext('2d'), data=ctx.createImageData(176,176);
    for(let i=0;i<data.data.length;i+=4){
      data.data[i]=83;data.data[i+1]=51;data.data[i+2]=24;
      data.data[i+3]=Math.random()**3*9;
    }
    ctx.putImageData(data,0,0);
    return el.toDataURL();
  }
  return {scene,icon,grain,init,mouse,tower,house,star,path,stroke,oval,dot,shade,face};
})();
