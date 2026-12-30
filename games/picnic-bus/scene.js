const PicnicScene = (() => {
  const {draw,place,path,line,oval,box,text,bloom,pal,bus,palettes}=PicnicArt;
  const canvas=document.querySelector('#board'), ctx=canvas.getContext('2d');
  const base=document.createElement('canvas'), bg=base.getContext('2d');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let w,h,ratio,g,l,chapter;
  const sprites=new Map();
  function grain(){
    const tile=document.createElement('canvas');tile.width=tile.height=180;
    const p=tile.getContext('2d'), d=p.createImageData(180,180);
    for(let i=0;i<d.data.length;i+=4){
      d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*100+150;
      d.data[i+3]=Math.random()*200;
    }
    p.putImageData(d,0,0);
    document.body.style.setProperty('--grain','url('+tile.toDataURL()+')');
  }
  grain();
  function geometry(){
    const split=matchMedia('(max-height:555px) and (orientation:landscape)').matches;
    const width=split?w*.49:w;
    const depth=Math.max(...l.lanes.map(a=>a.length));
    const roadTop=h*(split?.54:depth===4?.26:depth===3?.29:.335);
    const roadEnd=h*(split?.98:depth===4?.49:depth===3?.54:.61);
    const yardTop=split?0:roadEnd;
    const yardX=split?width+4:0;
    const roadH=roadEnd-roadTop;
    const bayW=Math.min(width*.93/l.bays,roadH*1.73);
    const bay=i=>({x:width/2+(i-(l.bays-1)/2)*bayW,y:roadTop+roadH*.51,bw:bayW*.89});
    const col=(w-yardX)*.96/l.lanes.length;
    const yardH=h-yardTop;
    const padding=Math.min(28,yardH*.105);
    const frontH=Math.min((yardH-padding)/(1+.74*(depth-1)),col*.66);
    const backH=Math.min((yardH-padding-frontH)/(depth-1),frontH*.86);
    const sy=yardTop+padding+(yardH-padding-frontH-(depth-1)*backH)*.38;
    const garage=(i,d=0)=>{
      const x=yardX+(w-yardX)*.5+col*(i-(l.lanes.length-1)/2);
      const y=sy+(d===0?frontH/2:frontH+backH*(d-.5));
      const bw=d?Math.min(backH*1.69,col*.77):Math.min(frontH*1.74,col*.96);
      return {x,y,bw};
    };
    const size=Math.min(roadTop*.676,width*.199);
    const step=Math.min(width*.149,size*.89);
    const visible=Math.min(9,Math.max(5,Math.floor(width*.87/step)));
    const firstX=(width-step*(visible-1))/2+step*.25;
    const ground=roadTop-Math.min(h*.028,11);
    const queue=i=>({x:firstX+step*i,y:ground,scale:size/92*(i===0?1.12:1)});
    return {split,width,depth,roadTop,roadEnd,roadH,bay,bayW,garage,queue,visible,sy,col,frontH,backH,yardX,yardTop,ground};
  }
  function tree(x,y,s,leaf){
    place(x,y,s,()=>{
      path('M-5 0L-3 -41L-17 -60L-2 -49L0 -93L5 -48L18 -60L5 -38L7 0Z','#ccab7e','#958365',1.2);
      path('M0 -58C-11 -47 -40 -51 -34 -72Q-47 -86 -29 -97C-30 -108 -21 -118 -10 -115C-2 -133 26 -126 25 -102Q43 -98 33 -76C50 -51 14 -46 0 -58Z',leaf,'#94a078',1.4);
      line('M-22 -86Q-17 -78 -13 -88M3 -100Q10 -92 13 -103M8 -67Q14 -60 19 -72 M-5 -59L-14 -66 M3 -55L12 -65','#80895e',1.3);
      oval(-23,-70,3,5,'#fff0aa',null,0,.6);oval(19,-90,3,5,'#fff0aa');
    });
  }
  function grass(x,y,s){
    place(x,y,s,()=>{
      path('M0 0Q-20 -18 -17 -8Q-11 1 0 0Q-4 -20 0 -18Q4 -19 0 0Q18 -18 16 -10Q14 -2 0 0','#b6c184','#8e9964',1);
      line('M6 -5L13 -21','#868f5a',1.2);bloom(14,-23,.81);
    });
  }
  function sign(x,y,s){
    place(x,y,s,()=>{
      oval(0,0,16,3,'#93845145');
      path('M-3 0L-4 -74L3 -74L3 0Z','#e8ba83','#766346');
      oval(0,-74,20,20,'#d67f60','#76513c',1.8);
      oval(0,-74,16,16,'#fff4da','#885939',1.2);
      box(-9,-81,18,14,3,'#f5c478','#766046',1.7);
      box(-6,-79,12,6,1,'#fffae5','#766046',1);
      for(const i of [-6,6])oval(i,-67,2,3,'#766046');
      grass(-7,2,.55);
    },-.04);
  }
  function scenery(){
    const {width:W,roadTop:T,roadEnd:E,roadH:H,ground,garage,sy,col,yardTop,yardX}=g;
    const scale=Math.min(W/500,T/150);
    const foliage=['#ccd796','#f1c7ac','#afcf9e','#e2d091','#e7b186','#b5cbbb'][chapter];
    draw(bg,()=>{
      bg.save();bg.beginPath();bg.rect(0,0,W,h);bg.clip();
      place(0,0,W/600,()=>{
        oval(410,44,Math.min(36,27*T*4/W),Math.min(27,36*W/(4*T)),'#f9d68a99');
        path('M0 106Q90 48 196 84T370 84Q473 27 600 84L600 148L0 148Z','#dae1c4','#c1c6a3',1.2);
        path('M0 86Q90 52 220 108Q367 129 480 79Q570 64 600 80L600 150L0 150Z','#cbd7af','#abb58a',1.1);
        place(0,40,1,()=>path('M156 4Q147 -6 165 -8Q174 -29 194 -10Q213 -13 213 1Q209 8 156 4M430 16Q432 4 445 6Q463 -18 480 2Q495 2 494 16Z','#fffced','#d7c7a2',1.4),0,W/(4*T));
        line('M254 37Q260 35 264 41Q265 34 271 32 M286 24Q291 22 294 28Q295 21 301 20','#9c926e',1.5);
      },0,T/150);
      tree(W*.94,T*.84,scale*.89,foliage);
      tree(W*.04,T*.84,scale*.97,foliage);
      tree(W*.84,T*.87,scale*.59,'#d0d69e');
      place(0,T*.68,W/600,()=>{
        path('M-3 6Q60 -6 179 5Q311 12 451 1Q570 -7 604 8L604 50L-3 50Z','#e5e5b7','#bfc390',1);
      },0,T/150);
      for(let i=0;i<23;i++) {
        const x=(i*137%541+24)*W/600,y=T*(.74+(i*47%13)/90);
        oval(x,y,2.8*scale,1.3*scale,i%3?'#fffadd':'#c2c985');
      }
      sign(Math.min(g.queue(0).x*.49,W*.08),ground,scale*.98);
      place(0,T,W/600,()=>{
        path('M-4 0 Q90 -4 251 0Q380 3 603 -2L603 153Q478 151 270 152Q150 154 -2 150Z','#e6dfcb','#b3aa95',1.4);
        path('M-4 -9 Q120 -12 238 -9Q399 -6 604 -11L604 3Q478 8 269 4Q108 1 -2 6Z','#f8ebcc','#a99b80',1.2);
        line('M-2 9Q106 4 276 8T602 6','#cbbfa7',1.4);
        line('M0 141Q158 145 358 142T602 143','#fff8df',3);
        for(let i=0;i<10;i++)place(17+i*61,0,1,()=>line('M0 -8L-3 4','#bfad8e',1));
      },0,H/150);
      bg.restore();
      for(let j=0;j<l.bays;j++){
        const {x,y,bw}=g.bay(j),bh=Math.min(H*.79,bw*.68);
        box(x-bw*.53,y-bh*.49,bw*1.06,bh,12,'#fbf4df75');
        bg.setLineDash([7,5]);box(x-bw*.53,y-bh*.49,bw*1.06,bh,12,null,'#a3997e',1.7);bg.setLineDash([]);
        const r=Math.min(bh*.29,24);
        oval(x,y,r,r,'#fff8e5aa','#bcb69e',1.25);text('P',x,y+1,r*1.34,'#928c78');
      }
      for(let i=0;i<l.lanes.length;i++){
        const {x}=garage(i),rw=col*.97;
        box(x-rw/2,yardTop+4,rw,h-yardTop-7,Math.min(rw*.14,20),'#f4e8c966','#d9caa7',1.15);
        if(i) {
          bg.setLineDash([4,6]);bg.beginPath();bg.moveTo(x-col/2,sy+16);bg.lineTo(x-col/2,h-16);bg.strokeStyle='#d8ccaa';bg.lineWidth=1;bg.stroke();bg.setLineDash([]);
        }
      }
      if(!g.split){
        grass(19,E-1,scale*.66);grass(w-16,E-2,scale*.55);
      }
      const fade=bg.createLinearGradient(0,0,w,0);
      fade.addColorStop(0,'#0000');fade.addColorStop(.032,'#000');fade.addColorStop(.968,'#000');fade.addColorStop(1,'#0000');
      bg.globalCompositeOperation='destination-in';bg.fillStyle=fade;bg.fillRect(0,0,w,h);
    });
  }
  function size(level,idx){
    l=level;chapter=idx>>3;
    w=canvas.clientWidth;h=canvas.clientHeight;
    ratio=Math.min(3,Math.max(1.5,window.devicePixelRatio));
    for(const el of [canvas,base]){
      el.width=Math.round(w*ratio);el.height=Math.round(h*ratio);
      el.getContext('2d').setTransform(el.width/w,0,0,el.height/h,0,0);
    }
    g=geometry();scenery();return g;
  }
  function sprite(id,x,y,bw,fn,r=0,squash=1){
    if(!sprites.has(id)){
      const tile=document.createElement('canvas');tile.width=480;tile.height=300;
      const t=tile.getContext('2d');t.scale(2.4,2.4);t.translate(2,6);
      draw(t,fn);sprites.set(id,tile);
    }
    place(x,y,bw/196,()=>ctx.drawImage(sprites.get(id),-100,-62,200,125),r,bw/196*squash);
  }
  function coach(b,x,y,bw,r=0,squash=1){
    sprite('b'+b.kind+b.cap+(b.used??'-'),x,y,bw,()=>bus(b),r,squash);
  }
  function passenger(k,x,y,s,r,pose){
    sprite('p'+k+pose,x,y-s*48,s*196,()=>place(98,104,1,()=>pal(k,pose===1?1:pose===2?-1:0,pose===3,pose===4)),r);
  }
  const lerp=(a,b,p)=>a+(b-a)*p;
  function paint(state,ev,p,mark,hover,now,shake){
    const {bay,queue,visible,garage,ground,col,frontH,sy,width}=g;
    const rest=motion.matches, t=rest?0:now*.0025, ease=p*p*(3-2*p);
    const arriving=ev?.type==='arrive',hop=ev?.type==='hop',go=ev?.type==='go';
    ctx.clearRect(0,0,w,h);ctx.drawImage(base,0,0,w,h);
    draw(ctx,()=>{
      for(let i=0;i<l.lanes.length;i++){
        const from=state.pos[i], pulling=arriving&&i===ev.lane;
        if(from===l.lanes[i].length){
          const {x,y}=garage(i);place(x,y,.8,()=>line('M-10 0L-3 8L12 -8','#a4b189',3.5));continue;
        }
        for(let j=l.lanes[i].length-1;j>=from+(pulling?1:0);j--){
          const d=j-from,a=garage(i,d),b=garage(i,Math.max(d-1,0));
          const prog=pulling?ease:0;
          let y=lerp(a.y,b.y,prog), bw=lerp(a.bw,b.bw,prog);
          const x=a.x+(shake===i?Math.sin(now*.075)*3:0);
          if(!d) {
            const focus=mark===i||hover===i;
            if(focus){
              const ww=Math.min(col*.96,bw*1.15);
              box(x-ww/2,y-frontH*.49,ww,frontH*.99,14,mark===i?'#ffe198':'#f1eccf',mark===i?'#bc7534':'#95a57a',2);
            }
            const z=Math.min(1,(sy-g.yardTop)/24);
            place(x,sy-z*7+(mark===i?Math.sin(t*3)*2:0),z,()=>{
              path('M-9 2L0 -6L9 2L4 2L4 6L-4 6L-4 2Z',mark===i?'#de7436':'#799365',mark===i?'#9b522f':'#677a50',1);
            });
            if(focus)y-=2;
          }
          ctx.globalAlpha=d ? .83+prog*.17 : 1;
          const car=l.lanes[i][j];
          coach(car,x,y,bw);
          if(bw<115){
            const cx=x+bw*.11,cy=y+bw*.067;
            ctx.globalAlpha=1;
            box(cx-9,cy-8,18,16,5,'#fff9e8','#6b543f',1);
            text(car.cap,cx,cy+1,14);
          }
          ctx.globalAlpha=1;
        }
      }
      ctx.save();ctx.beginPath();ctx.rect(0,0,width,ground+4);ctx.clip();
      for(let i=visible+(hop?1:0)-1;i>=(hop?1:0);i--){
        const k=(state.line||l.line)[state.at+i]; if(k==null)continue;
        const a=queue(i),b=queue(Math.max(0,i-1)),v=hop?ease:0;
        const x=lerp(a.x,b.x,v),s=lerp(a.scale,b.scale,v),y=a.y;
        oval(x,y,s*24,s*4,'#70583432');
        if(i===0){
          place(x,y-99*s+Math.sin(t*2)*1.8,Math.min(1,s*1.2),()=>{
            path('M-9 -7Q-11 -10 -6 -10L7 -10Q11 -10 8 -6L1 2Q0 4 -2 1Z','#d76e42','#8a5131',1.4);
          });
        }
        passenger(k,x,y-(rest?0:Math.sin(t+i*3)*1.15+(hop?Math.sin(v*Math.PI)*6:0)),s,-.025,hop?1:(t&&((t+i*1.5)%9<.26)?4:0));
      }
      ctx.restore();
      for(const b of state.parked){
        const a=bay(b.slot);
        if(go&&b.slot===ev.bus.slot)continue;
        coach(b,a.x,a.y,a.bw,0,hop&&b.slot===ev.bus.slot?1-Math.max(0,p-.8)*.23:1);
        if(a.bw<121){
          const cx=a.x+a.bw*.11,cy=a.y+a.bw*.067;
          box(cx-14,cy-8,28,16,6,'#fff9e8','#6b543f',1);
          text(b.used+'/'+b.cap,cx,cy+.5,13);
        }
      }
      if(arriving){
        const a=garage(ev.lane),b=bay(ev.bus.slot);
        const x=lerp(a.x,b.x,ease),y=lerp(a.y,b.y,ease)-Math.sin(p*Math.PI)*15;
        coach(ev.bus,x,y,lerp(a.bw,b.bw,ease),Math.sin(p*Math.PI)*.095);
      }
      if(hop){
        const a=queue(0),b=bay(ev.bus.slot),v=p;
        const x=lerp(a.x,b.x-b.bw*.16,v),y=lerp(a.y,b.y+b.bw*.05,v)-Math.sin(p*Math.PI)*g.roadH*.31;
        passenger(ev.bus.kind,x,y,a.scale*(1-.6*v*v),.2*Math.sin(v*Math.PI),v<.45?2:3);
      }
      if(go){
        const a=bay(ev.bus.slot);
        const x=a.x-(a.x+a.bw*.6)*p*p;
        for(let i=0;i<3;i++)oval(x+a.bw*(.5+i*.08),a.y+a.bw*.19-i*4,(1-p)*8,(1-p)*6,'#fff8df');
        coach(ev.bus,x,a.y+Math.sin(Math.PI*p)*a.bw*.12,a.bw,.035*Math.sin(p*Math.PI));
        if(ev.combo>1){
          ctx.globalAlpha=Math.min(1,(1-p)*4);
          const u=Math.min(.97,a.bw/125);
          place(a.x,a.y-a.bw*.24-p*13,u,()=>{
            box(-31,-14,62,29,14,'#ffe3a2','#966a42');
            bloom(-16,0,.93);text('×'+ev.combo,9,1,20);
          });ctx.globalAlpha=1;
        }
      }
    });
  }
  return {size,paint,motion};
})();
