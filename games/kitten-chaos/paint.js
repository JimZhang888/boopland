const Easel = (() => {
  'use strict';
  const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
  const art=['kitten','things'].map(name=>{
    const im=new Image();im.src=name+'.webp';return im;
  });
  const ready=Promise.all(art.map(im=>im.decode()));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const paper=document.createElement('canvas');
  let c=ctx, room=-1, grain, fx=[], now=0;
  const palettes=[
    ['#fef6e6','#f6e7cc','#c87352','#efad7c'],
    ['#f8f7e7','#e6eddb','#67917f','#a6c4a4'],
    ['#fff4e4','#fae2cc','#ab6956','#e59a72'],
    ['#f5f7f2','#e2eeee','#698999','#a3c4c8']
  ];
  function stroke(line,w=1){
    if(!line)return;
    c.strokeStyle=line;c.lineWidth=w;c.stroke();
  }
  function path(str,fill,line,w){
    const p=new Path2D(str);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=w||1;c.stroke(p)}
  }
  function box(x,y,w,h,r,col,line,lw){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();stroke(line,lw)
  }
  function oval(x,y,w,h,col,line,lw){
    c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=col;c.fill();stroke(line,lw)
  }
  function wash(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function noise(){
    const tile=document.createElement('canvas');tile.width=tile.height=180;
    const b=tile.getContext('2d'), img=b.createImageData(180,180);
    let seed=739;
    for(let i=0;i<img.data.length;i+=4){
      seed=(seed*16807)%2147483647;
      img.data[i]=97;img.data[i+1]=62;img.data[i+2]=31;img.data[i+3]=seed%16;
    }
    b.putImageData(img,0,0);
    return c.createPattern(tile,'repeat');
  }
  function table(d,level){
    // Draw the supporting furniture behind the scoring plane and moving props.
    const w=d.r-d.l, height=503-d.y, ink='#b18558', light='#f6dbb2';
    const kind=level%3;
    c.save();c.translate(d.l,d.y);
    const apron=kind===0?47:kind===1?34:42;
    const wood=wash(20,apron,'#ce9c68','#f2c88d','#e5b77f');
    for(const x of [21,w-21]){
      c.save();c.translate(x,0);
      oval(0,height+3,22,4,'#ab714128');
      const tint=d.ice?'#aac3bb':light;
      if(kind===0){
        path('M-10 26Q-6 60 -10 '+(height-5)+'q8 11 19 0L11 26Z',wood,ink,1.5);
        oval(0,apron+7,12,6,tint,ink,1.2);
        box(-10,height-12,20,12,4,tint,ink,1);
      }else{
        path('M-11 23L-7 '+height+'h14l4 -'+(height-23)+'Z',wood,ink,1.4);
        path('M-5 34L-3 '+(height-6),null,light,2);
      }
      c.restore();
    }
    box(11,14,w-22,apron-12,4,wood,ink,1.6);
    if(kind===0||kind===2){
      const drawers=w>258?2:1;
      for(let i=0;i<drawers;i++){
        const width=(w-68)/drawers,left=34+i*width,x=left+width/2;
        box(left,24,width-2,apron-24,4,tintFor(d),ink,1);
        path('M'+(left+5)+' 27h'+(width-12),null,'#fff1cc',1.3);
        oval(x,(apron+25)/2,5,4.6,'#c28349','#945e37',1.3);
        oval(x-1,(apron+22)/2,2.5,1.6,'#ffe3a4');
      }
    }else{
      path('M28 36Q52 32 61 29H'+(w-61)+'Q'+(w-52)+' 32 '+(w-28)+' 36Z','#e7b27e',ink);
    }
    c.restore();
  }
  function tintFor(d){return d.ice?'#d7e6da':'#f5d19b'}
  function shelf(d){
    const {l,r,y,ice}=d,w=r-l;
    c.save();c.translate(l,y);
    const ink=ice?'#6d847f':'#916039',wood=ice?'#81b9c2':'#d89e62';
    c.shadowColor='#905a2933';c.shadowOffsetY=5;c.shadowBlur=10;
    if(y<360)for(let x of [27,w-27]){
      c.save();c.translate(x,12);
      path('M-13 4L-9 32Q-6 42 4 38C13 37 7 18 19 13L20 5Z','#dfb47c','#a07246',1.3);
      oval(0,27,4,4,'#f4d79c','#a77844',1.3);
      path('M-2 28L2 26',null,'#926338');
      c.restore();
    }
    box(-3,1,w+6,23,6,wash(0,24,'#ffedbd',wood,'#d6a575'),ink,1.8);
    c.shadowColor='transparent';
    box(-4,-5,w+8,14,6,wash(-5,14,ice?'#dbfbfb':'#fee3b7',ice?'#a6d5d6':'#efbf81'),ink,1.45);
    path('M2 5Q'+w/2+' 3 '+(w-3)+' 5',null,'#fff9d7',1.6);
    if(ice){
      for(let x=21;x<w-22;x+=75)path('M'+x+' 5l12 -8m-3 8 11 -8',null,'#fbffff',3);
    }else{
      path('M16 0Q44 2 65 0T105 -1M'+(w-128)+' 14q62 -3 73 1t46 0',null,'#a568345c',1.2);
      oval(w*.37,16,12,3,'#e4b17c','#b57b4588');
      oval(w*.37+1,16,5,1.6,'#bd834b');
    }
    for(const x of [12,w-12])oval(x,16,2.6,2.6,'#f9db9a',ink);
    c.restore()
  }
  function backdrop(s){
    const size=canvas.width, k=size/600;
    paper.width=paper.height=size;c=paper.getContext('2d');
    c.setTransform(k,0,0,k,0,0);c.lineCap='round';c.lineJoin='round';
    const [light,dark,edge,rug]=palettes[s.level%4];
    box(0,0,600,600,31,wash(0,600,light,dark));
    c.save();c.clip();
    // Baseboard and rug mark the only scoring plane.
    box(0,497,600,104,0,wash(497,103,'#d8b387','#fae2bb','#efd2a5'));
    box(0,478,600,20,0,wash(478,20,'#ffedcd','#ead1ae'),'#bd976a',1.2);
    path('M4 483H597M6 495H595',null,'#fff7e4',2);
    for(let x=44;x<600;x+=102)path('M'+x+' 499l'+(x-300)/5+' 100',null,'#c19b6888',1.2);
    for(let x=24;x<582;x+=10)path('M'+x+' 518l-4 -8m0 58 2 7',null,edge,2);
    box(16,516,568,55,23,edge,'#825039',1.6);
    box(23,522,554,42,18,rug,'#ffebbe',1.6);
    c.setLineDash([6,6]);box(29,528,542,30,14,rug,'#fff4cf',1.6);c.setLineDash([]);
    for(let x=69;x<570;x+=58)path('M'+x+' 536l9 7 -9 7 -9 -7Z',edge);
    for(const d of s.decks)if(d.y>=360)table(d,s.level);
    for(const d of s.decks){
      if(s.bots.some(b=>b.i===d.id)){
        path('M'+d.l+' '+d.y+'l16 -38h'+(d.r-d.l-32)+'l16 38Z',
          d.ice?'#c6e1dd':'#f1d3aa','#bb9368',1.3);
        c.setLineDash([5,7]);
        path('M'+(d.l+24)+' '+(d.y-26)+'h'+(d.r-d.l-48),null,'#a07855',2);
        c.setLineDash([]);
      }
      shelf(d);
    }
    c.restore();
    box(2,2,596,596,30,'#fff0','#a68257',2.4);
    box(7,7,586,586,26,'#fff0','#fff9de',2);
    c.scale(.65,.65);
    c.fillStyle=grain||=noise();c.fillRect(0,0,924,924);
    room=s.level;c=ctx;
  }
  function stamp(cat,i,x,y,size,dir=1,angle=0,h=1,anchor=0){
    const u=cat?300:200;
    c.save();c.translate(x,y-anchor);c.rotate(angle);c.scale(dir,h);
    c.drawImage(art[cat?0:1],i%3*u,Math.floor(i/3)*u,u,u,-size/2,anchor-size,size,size);
    c.restore()
  }
  function robot(s,b){
    const close=Math.abs(b.x-s.cat.x)<92 && b.i===s.cat.on;
    const y=b.y-34;
    oval(b.x,y,39,6,'#75422229');
    stamp(false,4,b.x,y+1,72);
    c.save();c.translate(b.x,y-56);c.scale(Math.sign(b.v),1);
    path('M-18 -3L-3 -2L-3 -9L14 0L-3 8L-3 3L-18 3Z',close?'#cd4a30':'#8f6551','#fff7db',1.6);
    c.restore()
  }
  function label(x,y,str,color){
    c.font='bold 30px Georgia, serif';c.textAlign='center';c.lineWidth=6;c.strokeStyle='#fff9e7';
    c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)
  }
  function cat(s,aim,t){
    const k=s.cat,j=k.jump;
    const moving=j&&!j.fall;
    const pose=s.result==='win'?5:s.result==='lost'||j?.fall?4:moving?1:k.pose>7?2:aim||k.pose>0?3:0;
    const dir=aim&&!j?(aim.x>k.x?1:-1):k.dir;
    let w=[100,129,123,108,109,99][pose];
    let x=Paws.clamp(k.x+(pose===2?dir*16:0),w/2-1,601-w/2),y=k.y;
    const tilt=moving ? dir*(j.t/j.duration-.58)*.55 : 0;
    if(!j)oval(k.x,y,40,7,'#8f451931');
    const breath=reduce.matches||pose!==0?1:1+.022*Math.sin(t*4);
    if(k.cool>0 && !j)oval(x,y-46,55,54,'#ffffff40','#6ca39d',2);
    stamp(true,pose,x,y+2,w,dir,tilt,breath,34);
    if(j?.fall)label(x,y-91,'!','#a53c2c');
  }
  function guide(s,p,t){
    const a=s.items[p.id];
    if(a.done)return;
    const danger=Paws.unsafe(s,p);
    const color=danger?'#bd492f':'#3e7969';
    if(p.trace){
      for(const [x,y,i] of p.trace)oval(x,y,i<70?4:3,i<70?4:3,color,'#fff5db',1);
      oval(p.x,p.y-5,24,7,color,'#fff6d3',2);
      if(danger){
        c.save();c.translate(p.x,p.y-20);
        oval(0,0,15,15,color,'#fff9eb',2);
        path('M-6 -6L6 6M6 -6L-6 6',null,'#fff9eb',4);c.restore();
      }
    }
    c.save();c.translate(a.x,a.y-27);c.scale(p.dir,1);
    if(p.trace){
      c.setLineDash([5,6]);oval(0,0,39,39,'#ffffff1a',color,2);c.setLineDash([]);
      const dx=p.speed*44;
      path('M0 -55h'+dx+'v-8l16 11 -16 10v-7H0Z',color,'#fffaf2',1.8);
      for(let i=0;i<5;i++)oval((i-2)*10,-73,3.8,3.8,p.speed>=[.65,.86,1,1.24,1.42][i]?color:'#fff7e7',color);
    }else{
      c.translate(0,reduce.matches?0:Math.sin(t*5)*4);
      path('M-9 -54L1 -43L10 -54',null,'#fffcf0',10);
      path('M-9 -54L1 -43L10 -54',null,color,5);
    }
    c.restore()
  }
  function spark(e){
    const t=(now-e.time)/.65;
    c.save();c.translate(e.x,e.y);c.globalAlpha=Math.max(0,1-t*t);
    if(e.type==='point'){
      label(0,-t*37,e.n>1?'×'+e.n:'+1',e.n>1?'#ab4b25':'#486c4b');
    }else if(e.type==='bump'||e.type==='miss')label(0,-22*t,e.type==='miss'?'?':e.free?'!':'−3','#af3722');
    if(t<.6&&!reduce.matches){
      for(let i=0;i<7;i++){
        c.rotate(6.283/7);
        const r=9+t*55;
        path('M'+r+' 0l10 0',null,'#fff8da',6);
        path('M'+r+' 0l10 0',null,i%2?'#c96832':'#d7a32f',3);
      }
    }
    c.restore()
  }
  function draw(s,aim,t){
    now=t;
    const w=canvas.getBoundingClientRect().width;
    const size=Math.min(1800,Math.round(w*Math.max(1.5,devicePixelRatio)));
    if(size<1)return;
    if(canvas.width!==size){canvas.width=canvas.height=size;room=-1}
    if(room!==s.level)backdrop(s);
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,size,size);c.drawImage(paper,0,0);
    c.scale(size/600,size/600);c.lineCap=c.lineJoin='round';
    for(const b of s.bots)robot(s,b);
    cat(s,aim,t);
    for(const a of s.items)if(!a.done){
      if(a.on>=0)oval(a.x,a.y,a.w+2,5,'#65301932');
      stamp(false,a.kind,a.x,a.y+1,[60,57,56,66][a.kind],1,a.angle,1,24);
    }
    if(aim)guide(s,aim,t);
    else if(!s.started&&!s.level)guide(s,Paws.aim(s,0),t);
    fx=fx.filter(e=>now-e.time<.65);
    fx.forEach(spark)
  }
  return {canvas,draw,ready,clear(){fx=[]},effect(e,free){fx.push({...e,time:now,free})}};
})();

