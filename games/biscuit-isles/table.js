(function() {
  'use strict';
  const {pen,mark,oval,shade,cakes,actors,arrow,badge,bind}=Pantry;
  const {cells}=Biscuit;
  const hues=['#23755e','#b45630'], lights=['#a0e1ae','#ff9070'];
  const TAU=2*Math.PI, pitch=120, edge=26;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const pos=(b,i)=>[edge+60+(i%b.w)*pitch,edge+60+Math.floor(i/b.w)*pitch];
  function pill(r) {
    const p=new Path2D();
    p.roundRect(-56,-57,112,112,r);return p;
  }
  function water(g,w,h,b) {
    const rect=new Path2D();
    rect.moveTo(62,8);
    rect.bezierCurveTo(153,-1,w*.64,15,w-63,7);
    rect.quadraticCurveTo(w-9,4,w-8,57);
    rect.bezierCurveTo(w+1,150,w-20,h*.71,w-9,h-62);
    rect.quadraticCurveTo(w-4,h-6,w-61,h-7);
    rect.bezierCurveTo(w*.63,h+1,w*.33,h-18,74,h-7);
    rect.quadraticCurveTo(3,h-4,9,h-65);
    rect.bezierCurveTo(14,h*.64,-1,h*.45,8,62);
    rect.quadraticCurveTo(8,8,62,8);
    pen(rect,shade(0,h,'#d2e7dc','#c3e2dc','#b9ddd5'),'#a4c8be',1.6);
    mark(`M25 42Q27 21 59 18L171 17 M${w-26} ${h-42}q-4 24 -58 24l-57 0`,'#fbfcdf99',2.3);
    for(let i=0;i<b.w*b.h;i++) {
      if(b.live & (1<<i))continue;
      const [x,y]=pos(b,i);
      const j=(i*17%43)-21;
      g.save();g.translate(x+j*.75,y-j*.7);g.globalAlpha=.86;
      mark('M-22 1Q-13 7 -6 0 Q1 7 8 0 Q16 6 21 2','#fbfff2',3.7);
      mark('M-11 11Q-4 15 3 10Q10 15 14 11','#84bfb2',1.7);
      if(i%2)oval(25,-12,3,3,null,'#f7ffef',2);
      g.restore();
    }
  }
  function crumble(g,b,last,t) {
    const [x,y]=pos(b,last.from), [u,v]=pos(b,last.to);
    const c=hues[last.who], dx=(u-x)/120,dy=(v-y)/120;
    const p=clamp((t-65)/387);
    g.save();g.translate(x,y);
    if(p<1){
      const image=cakes[b.chocolate & (1<<last.from)?3:last.from%3];
      for(let i=0;i<5;i++) {
        let a=i*TAU/5-.5;
        g.save();g.translate(Math.cos(a)*p*38,Math.sin(a)*p*32+p*p*30);
        g.rotate(p*(i%2?1:-1));g.scale(1-p*p,1-p*p);
        g.beginPath();g.moveTo(0,0);g.lineTo(34*Math.cos(a-.68),34*Math.sin(a-.68));
        g.lineTo(25*Math.cos(a-.39),25*Math.sin(a-.39));
        g.lineTo(94*Math.cos(a-.63),94*Math.sin(a-.63));
        g.arc(0,0,94,a-.63,a+.63);
        g.lineTo(25*Math.cos(a+.87),25*Math.sin(a+.87));
        g.lineTo(34*Math.cos(a+.58),34*Math.sin(a+.58));
        g.closePath();g.clip();g.globalAlpha=1-p*p;g.drawImage(image,-60,-60,120,120);g.restore();
      }
    }
    g.globalAlpha=clamp(p*2);
    oval(0,3,22+p*22,9+p*10,null,'#f8fff2',2);
    for(let i=0;i<11;i++) {
      const a=i*2.41,rad=(17+i*3)*(1.07-.27*p);
      const r=(3+(i%4))*(1-p*.39);
      const px=Math.sin(a)*rad,py=Math.cos(a)*rad*.72-Math.sin(p*Math.PI)*35;
      oval(px,py,r,r*.78,i%4===0?'#b87336':'#eeb96a','#aa6e37',1,a);
    }
    g.rotate(Math.atan2(dy,dx));g.setLineDash([4,10]);
    mark('M6 -1Q38 -8 69 1',c,4);g.setLineDash([]);
    mark('M61 -5L71 1L60 7',c,3);
    g.restore();
  }
  // Score both islands outwards from their respective players, in parallel.
  function countOrder(b,s) {
    if(s.reason!=='split')return [[],[]];
    return s.islands.map((bits,who)=>{
      const seen=new Set([s.pos[who]]);
      for(const i of seen) for(const u of cells(b.links[i]&bits))seen.add(u);
      return [...seen];
    });
  }
  function create(canvas,targets) {
    const g=canvas.getContext('2d');
    let w,h,back;
    function init(b) {
      w=b.w*pitch+edge*2;h=b.h*pitch+edge*2;
      canvas.width=w*2;canvas.height=h*2;
      canvas.parentNode.style.aspectRatio=w+'/'+h;
      canvas.parentNode.style.setProperty('--ratio',w/h);
      back=document.createElement('canvas');back.width=w*2;back.height=h*2;
      const ctx=back.getContext('2d');ctx.scale(2,2);ctx.lineCap=ctx.lineJoin='round';bind(ctx);
      water(ctx,w,h,b);
    }
    function buttons(b,s,label,go,preview) {
      targets.replaceChildren();
      for(const i of cells(s.moves)){
        const [x,y]=pos(b,i);
        const btn=document.createElement('button');
        btn.dataset.to=i;
        btn.style.cssText='left:'+100*(x-60)/w+'%;top:'+100*(y-60)/h+'%;width:'+12000/w+'%;height:'+12000/h+'%';
        btn.setAttribute('aria-label',label(i));
        let outside=false;
        btn.addEventListener('pointerup',event=>{
          const r=btn.getBoundingClientRect();
          outside=event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom;
          if(outside)preview(-1);
        });
        btn.addEventListener('click',e=>{if(!outside||e.detail===0)go(i);});
        btn.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview(i);});
        btn.addEventListener('focus',()=>{if(btn.matches(':focus-visible'))preview(i);});
        btn.addEventListener('pointerdown',()=>{outside=false;preview(i);});
        for(const event of ['pointercancel','pointerleave','blur'])btn.addEventListener(event,()=>preview(-1));
        targets.append(btn);
      }
    }
    function paint(b,s,last,age,order,active,hover,advice,blink) {
      bind(g);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w*2,h*2);g.drawImage(back,0,0);
      g.scale(2,2);g.lineCap=g.lineJoin='round';
      const jump=clamp(age/280), time=age-325;
      const spanned=Math.max(...order.map(a=>a.length),1);
      const interval=Math.min(125,740/spanned), totals=[0,0];
      if(last)crumble(g,b,last,age);
      for(const i of cells(s.m)) {
        const bit=(1<<i),[x,y]=pos(b,i),choc=!!(bit&b.chocolate);
        const side=s.reason==='split'&&age>=325?(s.islands[0]&bit?0:s.islands[1]&bit?1:-1):-1;
        const disowned=!!(s.stray&bit)&&age>=290;
        const legal=active && (s.moves&bit);
        const picked=legal && (hover===i||advice===i);
        const c=hues[s.turn], amount=side<0?-1:time-order[side].indexOf(i)*interval;
        if(amount>=0) totals[side]+=choc?3:1;
        g.save();g.translate(x,y-(picked?4:0));
        if(disowned)g.globalAlpha=.32;
        g.save();g.translate(-1,4);
        pen(pill(18),'#57857950',null);g.restore();
        if(legal || amount>=0)pen(pill(17),legal?c:hues[side],legal?c:hues[side],picked?7:4);
        if(amount>=0)g.translate(0,-5*Math.sin(clamp(amount/250)*Math.PI));
        g.drawImage(cakes[choc?3:i%3],-60,-60,120,120);
        if(amount>=0){
          g.globalAlpha=.56;
          pen(pill(17),lights[side],null);
          g.globalAlpha=1;
          if(!s.pos.includes(i)){
            oval(0,-2,20,20,hues[side],'#fff8da',2);
            g.font='bold 28px Georgia';g.textAlign='center';g.fillStyle='#fff8e1';g.fillText(choc?'3':'1',0,7);
          }
        }
        if(choc && (!s.pos.includes(i)||jump<.55) && amount<0)g.drawImage(badge,-60,-60,120,120);
        if(legal) {
          if(advice===i) {
            pen(pill(16),'#fff8b459','#237154',5);
            mark('M-32 -21l-9 -7 M-23 -31l-5 -10 M24 -30l5 -11 M32 -21l10 -7','#fff5cf',5);
          }
          g.translate(0,-2);
          const [u,v]=pos(b,s.pos[s.turn]);g.rotate(Math.atan2(y-v,x-u));
          if(picked)g.scale(1.29,1.29);
          if(!(b.links[s.pos[s.turn]]&bit)){
            oval(0,0,30,30,c,'#fffce6',3);
            mark('M-14 -12L-2 0 -14 12 M2 -12L14 0 2 12','#fffdeb',5);
          } else if(s.turn) {
            oval(0,0,26,26,'#ae4b26','#fffce6',2.3);
            mark('M-13 0Q1 -1 12 0 M2 -11L13 0 2 11','#fffdeb',5);
          } else arrow();
        }
        g.restore();
      }
      for(const who of last?.who===0?[1,0]:[0,1]) {
        const at=s.pos[who], [x,y]=pos(b,at), [u]=pos(b,s.pos[1-who]);
        const moving=last?.who===who && jump<1;
        const [ox,oy]=moving?pos(b,last.from):[x,y];
        const dx=x+(ox-x)*(1-jump),dy=y+(oy-y)*(1-jump);
        const face=moving&&x!==ox?Math.sign(x-ox):u===x?(who?-1:1):Math.sign(u-x);
        g.save();g.translate(dx,dy);
        oval(0,38,43,12,'#783a2460');
        const bounce=moving?Math.sin(jump*Math.PI):0;
        const leaping=moving&&!(b.links[last.from]&(1<<last.to));
        g.save();g.translate(0,-5-(leaping?65:32)*bounce);
        g.scale(face*(1+bounce*.04),1+bounce*.07);
        g.drawImage(actors[who][+(blink===who&&!moving)],-60,-60,120,120);
        g.restore();
        if(b.chocolate & (1<<at) && !moving)g.drawImage(badge,-60,22,120,120);
        if(s.reason==='blocked' && s.turn===who && age>=315) {
          oval(40,34,18,18,'#903d2b',creamColor,2);
          mark('M32 26l16 16M48 26L32 42',creamColor,4);
        }
        g.restore();
      }
      return totals;
    }
    return {init,buttons,paint};
  }
  const creamColor='#fff9de';
  window.IsleTable={create,countOrder};
})();