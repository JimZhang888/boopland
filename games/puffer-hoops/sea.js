'use strict';
const Sea = (() => {
  if(typeof Ink==='undefined'||!Ink.tools)return null;
  const canvas = document.querySelector('#sea'), c=canvas.getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const {path,stroke,oval}=Ink.tools(c);
  const paper=Ink.sheet(170,170,g=>{
    g.fillStyle='#b18e5f07'; g.fillRect(0,0,170,170);
    const rng=Ink.pencil(68);
    for (let i=0;i<2900;i++) {
      g.fillStyle=i%2?'#89572009':'#fffbe81d';
      g.fillRect(rng()*170,rng()*170,rng()*3+.4,.8);
    }
  },12);
  document.body.style.setProperty('--grain','url('+paper.toDataURL()+')');
  const texture=c.createPattern(paper,'repeat');
  let W,H,S,X,Y,speed,ratio,water;
  const yOf=v=>Y+v*S;
  function resize() {
    const rect=canvas.getBoundingClientRect();
    W=rect.width; H=rect.height;
    ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(W*ratio);
    canvas.height=Math.round(H*ratio);
    c.setTransform(ratio,0,0,ratio,0,0);
    c.lineCap=c.lineJoin='round';
    c.imageSmoothingQuality='medium';
    S=Math.min((H-Math.min(H*.09,54))/416,W/310);
    X=Math.max(81*S,W*.208);
    Y=(H-416*S)/2;
    speed=Math.max(S*61,W*.163);
    water=c.createLinearGradient(0,0,0,H);
    water.addColorStop(0,'#fff6e3');
    water.addColorStop(.12,'#e1f2e5');
    water.addColorStop(.66,'#cfe9e4');
    water.addColorStop(1,'#bfdfda');
  }
  function sea(time,travel) {
    c.fillStyle=water;c.fillRect(0,0,W,H);
    c.fillStyle=texture;c.fillRect(0,0,W,H);
    // The two ruled wave lines mark the vertical limits. No scenery behind
    // the path, so a small hoop is as distinct as a large one.
    for(const sign of [1,-1]) {
      c.save();
      if(sign<0){c.translate(0,H);c.scale(1,-1)}
      const h=Y+5*S;
      let d='M-20 '+h;
      for (let x=-20;x<W+25;x+=6) {
        const w=x/Math.max(S,.75)+time*11;
        d+=' L'+x+' '+(h+S*(Math.sin(w*.056)*2.6+Math.sin(w*.091)*1.3));
      }
      path(d+' L'+(W+30)+' -2 H-20Z',sign>0?'#fff7e4b0':'#709e9714');
      stroke(d,'#69a59a8c',1.2);
      c.translate(0,3); stroke(d,'#ffffedd4',1.2); c.restore();
    }
    for(let i=0;i<18;i++){
      const x=((i*117.2+W-travel*speed*.22)%(W+34)+W+34)%(W+34)-17;
      const y=yOf(15+(i*137.3)%388)+Math.sin(time+i)*2.4*S;
      c.globalAlpha=.45;
      if (i%3===1) {
        stroke('M'+x+' '+y+' q9 -3 19 -1m5 1h4','#72a6a28c',1.25);
      } else {
        Ink.bubble(c,x,y,(2.6+i%5)*S);
        if (i%3===0) Ink.bubble(c,x+7*S,y-11*S,2.2*S);
      }
    }
    c.globalAlpha=1;
  }
  function flag(x,y,size) {
    c.save(); c.translate(x,y); c.scale(size,size);
    stroke('M0 1L2 -27','#73523a',2.1);
    path('M2 -26 Q11 -30 22 -24 L17 -19 L20 -13 Q10 -18 1 -14 Z','#f4b94e','#92603a',1.5);
    stroke('M7 -24 L7 -19','#fff5ce',2.3); c.restore();
  }
  function draw(s,route,time,held,burst) {
    if(!W) return;
    const now=reduce.matches?0:time;
    const travel=s.tick/Tide.hz,playing=s.phase==='swim';
    const xOf=tick=>X+(tick-s.tick)*speed/Tide.hz;
    const next=route[s.passed];
    const preview=next && playing ? Tide.forecast(s,next) : null;
    const green=preview?.reaches&&preview.fits;
    sea(now,travel);
    const fishY=yOf(s.y);
    // Route guide connects successive hoop centres, while the short string
    // of solid beads below shows exactly where releasing will take the fish.
    const first={tick:0,y:278};
    const near=[];
    for(let i=Math.max(0,s.passed-2);i<route.length;i++){
      const g=route[i],prev=route[i-1]||first;
      const x=xOf(g.tick), y=yOf(g.y), q=xOf(prev.tick), py=yOf(prev.y);
      if(x>-85*S) {
        const dx=(x-q)*.42;
        c.setLineDash([4*S,6*S]);
        stroke('M'+q+' '+py+' C'+(q+dx)+' '+py+' '+(x-dx)+' '+y+' '+x+' '+y,'#558e8982',Math.max(1.3,1.7*S));
        c.setLineDash([]);
        if(x<W+80*S) near.push({x,y,g,i});
      }
      if(q>W) break;
    }
    for(const {x,y,g,i} of near) {
      const r=g.gap*S;
      const last=i<s.passed;
      c.globalAlpha=last?Math.max(.1,.5-(s.tick-g.tick)/Tide.hz*.43):1;
      if(g.end) flag(x,y-r*(g.narrow?1.23:1.11),Math.min(S,1.35));
      if(!last){
        if(g===next && green) {
          oval(x,y,r*.43,r*1.09,'#fffbd96b','#fefbea',2*S);
        }
        c.save(); c.translate(x,y);
        c.rotate(.12*Math.sin(now*3));
        Ink.star(c,0,0,Math.max(7,Math.min(14*S,g.narrow?10*S:13*S)));
        c.restore();
      }
      Ink.hoop(c,x,y,r,g.narrow,false);
      c.globalAlpha=1;
    }
    if(playing && s.echo?.length) {
      for(const dot of s.echo) {
        if(dot.tick<s.tick)continue;
        const px=xOf(dot.tick),py=yOf(dot.y);
        oval(px,py,3.2*S,3.2*S,'#fff2d4','#b4552f',1.4);
      }
    }
    if(preview) {
      let n=0;
      for(const p of preview.dots) {
        n++;
        const dx=xOf(p.tick)-X,dy=yOf(p.y)-fishY;
        if(Math.hypot(dx,dy)<(s.r+5)*S) continue;
        const size=(3.8-n*.095)*S;
        oval(X+dx,fishY+dy,size,size,green?'#288663':'#40869a','#ffffeb',1.1);
      }
      const end=preview.end, px=xOf(end.tick),py=yOf(end.y);
      if(Math.hypot(px-X,py-fishY)>s.r*S) {
        c.setLineDash([3*S,3*S]);
        oval(px,py,end.r*S,end.r*S,null,green?'#36855d':'#47869b',1.55*S);
        c.setLineDash([]);
      }
    }
    if(s.ghost&&s.ghost.tick>=s.tick-30) {
      const x=xOf(s.ghost.tick),y=yOf(s.ghost.y);
      c.setLineDash([4,4]); oval(x,y,14*S,14*S,null,'#a45239',1.8);
      c.setLineDash([]);
      stroke('M'+x+' '+(y-7*S)+'v'+(14*S)+'m'+(-6*S)+' '+(-6*S)+'l'+(6*S)+' '+(6*S)+' '+(6*S)+' '+(-6*S),'#b45b3a',2);
    }
    const angle=s.phase==='miss'?-.18:s.phase==='ready'?-.22:s.v*.00255;
    const r=s.r*S;
    const happy=burst&&time-burst.time<.3;
    if(playing||s.phase==='ready') {
      for(let j=0;j<5;j++){
        const z=(now*1.6+j*.2)%1;
        const x=X-1.5*r-z*58*S;
        const y=fishY-Math.sin(angle)*(1.5*r+z*53*S)-z*z*28*S+Math.sin(2+j*6.5+now*4)*6*S;
        Ink.bubble(c,x,y,(2+z*3.4)*S);
      }
    }
    Ink.fish(c,X,fishY,r,angle,now,s.phase==='miss'?2:happy||s.phase==='win'?1:0);
    for(const {x,y,g,i} of near) {
      c.globalAlpha=i<s.passed?Math.max(.08,1-(s.tick-g.tick)/Tide.hz*1.35):1;
      Ink.hoop(c,x,y,g.gap*S,g.narrow,true);
      c.globalAlpha=1;
    }
    if(s.phase==='miss') {
      const d=s.y<next.y?-1:1;
      const contact=yOf(next.y+d*next.gap);
      for(let j=-1;j<=1;j++){
        const a=(j*.86+Math.PI*.5)*d;
        const u=Math.cos(a)*S,v=Math.sin(a)*S;
        stroke('M'+(X+u*18)+' '+(contact+v*18)+'l'+u*11+' '+v*11,'#af4b36',3*S);
      }
    }
    if(burst&&time-burst.time<.76&&playing) {
      const p=(time-burst.time)/.76,x=xOf(burst.tick),y=yOf(burst.y);
      c.globalAlpha=Math.min(1,(1-p)*2.5);
      if(!reduce.matches) for(let j=0;j<8;j++){
        const a=j*2.4,d=(32+p*(48+j*3))*S;
        const u=x+d*Math.cos(a),v=y+d*Math.sin(a)-p*16*S;
        if(j%3===0&&burst.star) Ink.star(c,u,v,5*S);
        else Ink.bubble(c,u,v,(4+j%3)*S);
      }
      c.font='bold '+Math.max(14,18*S)+'px Georgia';
      c.textAlign='center';
      const v=y-(56+(reduce.matches?0:p*32))*S;
      c.lineWidth=4; c.strokeStyle='#fff9e6'; c.fillStyle=burst.star?'#a06126':'#347562';
      const label=burst.star?'+1':'✓';
      c.strokeText(label,x,v); c.fillText(label,x,v); c.globalAlpha=1;
    }
    return green;
  }
  function picture(win,stars) {
    const el=document.createElement('canvas');
    el.width=600;el.height=168;
    const g=el.getContext('2d');
    g.scale(2,2);g.lineCap='round';
    const {stroke}=Ink.tools(g);
    if(win){
      Ink.fish(g,80,41,31,-.14,.24,1);
      for(let i=0;i<3;i++) Ink.star(g,151+i*43,i===1?31:47,19,i<stars);
    }else{
      g.setLineDash([3,5]);
      stroke('M20 72 Q83 80 133 40 T280 38','#59998b',2);
      Ink.fish(g,78,53,23,-.25,.1);
      Ink.fish(g,171,27,14,-.1,.32);
      Ink.hoop(g,242,30,22,true,false);
      Ink.hoop(g,242,30,22,true,true);
    }
    return el;
  }
  // Time along the course, with the same vertical axis and hoop colours as
  // the playfield. The small HUD version marks the next hoop in gold.
  function profile(route,passed,hudWidth) {
    const width=hudWidth||300;
    const el=document.createElement('canvas');
    el.width=width*3;el.height=hudWidth?96:252;
    const g=el.getContext('2d');
    g.scale(3,3);g.lineJoin=g.lineCap='round';
    const {stroke,oval}=Ink.tools(g);
    const x=p=>6+(width-12)*p.tick/route.at(-1).tick;
    const y=p=>hudWidth?6+(p.y-100)*.096:8+(p.y-100)*.32;
    const points=route.map(p=>[x(p),y(p)]);
    stroke('M'+points.join(' L'),'#89a498',1.6);
    if(passed>0)stroke('M'+points.slice(0,passed).join(' L'),'#337768',2);
    route.forEach((p,i)=>{
      const [u,v]=points[i];
      if(hudWidth){
        const r=width>200?3.3:2;
        if(i===passed)oval(u,v,r+1.5,r+1.5,'#f5ad51','#976135',1.3);
        else oval(u,v,r,r,i<passed?'#337768':p.narrow?'#c76642':'#86ae9d');
      }else{
        if(p.end)stroke('M'+u+' '+(v-8)+' v-5 h4','#b7792c',1.8);
        oval(u,v,4,p.narrow?4.8:7,'#fff8e8',p.narrow?'#c65938':'#377e70',2.2);
      }
    });
    return el;
  }
  const logo=document.querySelector('#logo').getContext('2d');
  logo.imageSmoothingQuality='high';
  Ink.fish(logo,82,50,37,-.18,.36);
  Ink.star(document.querySelector('#star').getContext('2d'),27,27,22);
  new ResizeObserver(()=>{resize();canvas.dispatchEvent(new Event('resized'))}).observe(canvas);
  resize();
  return {draw,picture,profile};
})();
