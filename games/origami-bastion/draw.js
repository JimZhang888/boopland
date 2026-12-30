/* The road is a single pre-rendered folded strip, shared with route previews. */
const Stage=(()=>{
  const {W,H,levels,stats,spot,dist}=Origami;
  const {ink,at,oval,box,line,fold,shadow,pad,figure,texture,dart}=Paper;
  const palette={C:'#cf5847',H:'#b56b32',R:'#d29828',G:'#7c9f40',B:'#3789a4',F:'#d74e29'};
  const screen=document.getElementById('battle'),ctx=screen.getContext('2d');
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  const layers=new Map();
  function strip(l){
    if(layers.has(l.id))return layers.get(l.id);
    const layer=Paper.canvas(W*3,H*3),c=layer.getContext('2d');
    ink(c,()=>{
      c.scale(3,3);
      const pts=l.line.flatMap(p=>[p.x,p.y]);
      const g=c.createLinearGradient(0,0,W,H);
      g.addColorStop(0,'#fffbeb');g.addColorStop(1,'#fbf1d8');c.fillStyle=g;c.fillRect(0,0,W,H);
      c.setLineDash([2,4]);
      for(let x=30;x<=390;x+=60)line([x,0,x,H],'#b69e7326',.75);
      for(let y=44;y<=344;y+=60)line([0,y,W,y],'#b69e7326',.75);
      c.setLineDash([]);
      c.save();c.translate(-1,3);line(pts,'#91653728',46);c.restore();
      line(pts,'#bd9265',45);line(pts,'#f5dea9',43);line(pts,'#dfb981',38);
      line(pts,'#f1ce93',36);
      const wash=c.createLinearGradient(0,0,120,320);
      wash.addColorStop(0,'#f8dfb0');wash.addColorStop(.45,'#f2cf96');wash.addColorStop(1,'#f6dca9');
      line(pts,wash,34);
      c.setLineDash([3,4]);line(pts,'#b6855070',1.25);c.setLineDash([]);
      for(let d=65;d<l.len-43;d+=93){
        const p=spot(l,d);
        at(p.x,p.y,1,()=>{
          line([-5,-6,2,0,-5,6],'#ffeed0',5);
          line([-5,-6,2,0,-5,6],'#bd834b',2.25);
        },p.angle);
      }
      let seed=789;
      for(let j=0;j<l.len*.15;j++){
        seed=seed*16807%2147483647;
        const q=spot(l,seed%l.len);
        at(q.x,q.y,1,()=>line([-2,(seed%23)-10,2,(seed%23)-12],'#9b693124',1),q.angle);
      }
      const start=l.line[0],end=l.line.at(-1);
      at(start.x,start.y,1,()=>{
        shadow(0,6,29,13);
        oval(0,0,20,16,'#cc7d50','#945c42',1.5);
        oval(0,2,17,12,'#774939','#e7a666',1.5);
        at(start.x>200?16:-16,0,1,()=>{
          line([0,1,0,-35],'#825b3d',3.5);
          fold([0,-33,27,-30,20,-22,26,-15,0,-17],'#ef8f68','#c34e3a','#995442',1);
          oval(9,-24,3.6,3.6,'#ffeabc');
          oval(0,-36,2.6,2.6,'#f6b96e','#805a37');
        },0,start.x>200);
      });
      shadow(end.x,end.y+16,34,12);figure('gate',end.x,end.y-4,68);
      texture(c,W,H,.38);
    });
    if(layers.size>=3)layers.delete(layers.keys().next().value);
    layers.set(l.id,layer);return layer;
  }
  function preview(id,canvas){
    canvas.width=336;canvas.height=310;
    const c=canvas.getContext('2d'),l=levels[id];
    c.drawImage(strip(l),0,0,336,310);
    ink(c,()=>{c.scale(.8,.8);for(const p of l.pads)pad(p.x,p.y);});
  }
  const events=[],folds=new Map();
  function fx(type,from,to,k,rad){
    const life=type==='shot'?.24:type==='pop'?.33:.52;
    events.push({type,from:{x:from.x,y:from.y},to:{x:to.x,y:to.y},k,rad,life,age:0});
  }
  function burst(e){
    const {type,from:p,to:q,k,rad}=e,t=e.age/e.life,col=palette[k]||'#c26545';
    ctx.save();
    if(type==='shot'){
      ctx.globalAlpha=1-t;
      line([p.x,p.y-8,q.x,q.y],col,1.7);
      if(!calm.matches)dart(p.x+(q.x-p.x)*t,p.y-8+(q.y-p.y+8)*t,Math.atan2(q.y-p.y+8,q.x-p.x),.68);
      if(rad)oval(q.x,q.y,rad*(.25+t*.7),rad*(.25+t*.7),col+'23',col,1.3);
    }else{
      ctx.globalAlpha=Math.min(1,2-2*t);
      if(type!=='pop'){
        const z=(rad||45)*(.35+.65*Math.sin(t*1.6));
        oval(q.x,q.y,z,z,col+'29',col,2);
        if(type==='spell'&&!calm.matches)figure(k,q.x,q.y-22*(1-t),64);
      }
      if(!calm.matches)for(let i=0;i<8;i++){
        const a=i*2.4,d=(type==='pop'?28:48)*t;
        at(q.x+Math.cos(a)*d,q.y+Math.sin(a)*d+18*t*t,1-t*.62,()=>{
          fold([-2,-6,4,2,-3,4],['#fffdcf','#e3aa53',col,'#77a390'][i%4],null,'#87522f88',.8);
        },a+4*t);
      }
    }
    ctx.restore();
  }
  function range(p,r,color='#47836b'){
    ctx.setLineDash([5,4]);oval(p.x,p.y,r,r,color+'19',color,1.6);ctx.setLineDash([]);
  }
  function drawBug(u,t){
    const size=u.boss?65:u.small?31:u.k==='a'?48:u.k==='s'?44:39;
    const x=u.x,y=u.y,flip=Math.cos(u.angle)<-.01;
    const bob=calm.matches?0:Math.sin(t*12+u.d*.08)*1.5;
    shadow(x,y+size*.23,size*.48,size*.2);
    if(u.stun>0||u.slow>0||u.burn>0){
      const cold=u.stun>0||u.slow>0;
      oval(x,y+2,size*.47,size*.37,cold?'#8dd6ee8c':'#ed8a2985',cold?'#4897be':'#cf5836',2);
    }
    figure(u.k,x,y-3+bob,size,flip,bob*.025);
    if(u.stun>0){
      for(let j=0;j<6;j++)at(x,y-3,1,()=>line([0,0,0,13],'#d9ffff',2),j*Math.PI/3);
    }
    if(u.flash>0)oval(x,y-2,size*.33,size*.32,'#fff1cd80');
    if(u.hp<u.max||u.boss||u.armor>=5){
      const w=size*.75,top=Math.max(3,y-size*.55);
      box(x-w/2-1,top-1,w+2,6,3,'#795544');
      box(x-w/2,top,w*Math.max(0,u.hp/u.max),4,2,u.boss?'#f87850':'#eea05f');
      if(u.armor>=5)at(x-w/2,top+1,1,()=>fold([-5,-4,0,-5,5,-4,4,2,0,6,-4,2],'#d5e3e7','#7e97a8','#354a5b',1));
    }
  }
  function paint(r,ui,dt=0){
    const b=r.b,l=levels[b.id],clock=ui.clock,sel=r.deck[b.hand[ui.slot]];
    const a=sel&&stats(sel);
    const idle=b.status==='ready',aim=ui.mode==='spell'&&a;
    const dpi=Math.min(3,Math.max(1.5,devicePixelRatio));
    const w=Math.round(screen.clientWidth*dpi);
    if(!w)return;
    if(screen.width!==w){screen.width=w;screen.height=Math.round(w*H/W);}
    ink(ctx,()=>{
      ctx.scale(screen.width/W,screen.height/H);
      ctx.drawImage(strip(l),0,0,W,H);
      if(idle){
        const wave=l.waves[b.w],scout=wave[0];
        const p=spot(l,12);
        drawBug({...p,k:scout,armor:0,hp:1,max:1,d:0},clock);
      }
      const hover=ui.tower??ui.hover,active=b.towers.find(t=>t.pad===hover);
      const moving=ui.mode==='refold'&&b.towers.find(t=>t.pad===ui.refold);
      if(moving){
        const origin=l.pads[moving.pad],dest=l.pads[hover];
        range(origin,stats(r.deck[moving.i]).r,'#ad4d34');
        if(dest&&origin!==dest){
          line([origin.x,origin.y,dest.x,dest.y],'#bd7036',2);
          range(dest,stats(r.deck[moving.i]).r);
          if(active)range(origin,stats(r.deck[active.i]).r);
        }
      }else if(hover!=null&&l.pads[hover]&&(active||a&&!aim)){
        range(l.pads[hover],active?stats(r.deck[active.i]).r:a.r);
      }
      l.pads.forEach((p,i)=>{
        const t=b.towers.find(t=>t.pad===i);
        const can=!!moving||!aim&&a&&b.ink>=a.fee;
        pad(p.x,p.y,!!t,can);
        if(moving)range(p,31,moving===t?'#ba442f':'#41866e');
        if(!t&&can&&i===ui.suggest){
          const rad=calm.matches?30:30+2*Math.sin(clock*4);
          ctx.setLineDash([4,3]);oval(p.x,p.y,rad,rad*.85,null,'#41866e',1.8);ctx.setLineDash([]);
        }
        if(!t)return;
        const k=r.deck[t.i][0],bob=calm.matches?0:Math.sin(clock*3+i)*1.3;
        if(t.haste>0)oval(p.x,p.y,28,17,'#ffcf4855','#df9433',2.2);
        shadow(p.x,p.y,25,9);
        const age=folds.get(i)??1;
        if(age<1){
          folds.set(i,age+dt*2.6);
          const fan=Math.sin(Math.PI*age);
          ctx.save();
          ctx.globalAlpha=1-age;
          for(let j=0;j<5;j++){
            const a=j*1.26-.26;
            at(p.x+Math.cos(a)*35*fan,p.y-14+Math.sin(a)*30*fan,1-age,()=>{
              fold([-5,0,0,-8,4,2,0,8],j%2?'#ffeda1':palette[k],null,'#8f7055',.8);
            },a+age);
          }
          ctx.restore();
          at(p.x,p.y-12-7*fan,1,()=>{
            ctx.scale(.15+.85*age+.24*fan,.45+.55*age+.32*fan);
            figure(k,0,0,66,t.aim<0);
          },-.15*fan);
        }else figure(k,p.x,p.y-12+bob-Math.max(0,t.kick)*18,66,t.aim<0);
        for(let j=0;j<t.lv;j++)at(p.x+9*(j-(t.lv-1)*.5),p.y+12,1,()=>{
          fold([-4,0,0,-4,4,0,0,4],'#f9c861',null,'#905727',1);
        });
      });
      for(const u of b.units)drawBug(u,clock);
      for(let i=events.length-1;i>=0;i--){
        const e=events[i];e.age+=dt;
        if(e.age>=e.life)events.splice(i,1);else burst(e);
      }
      if(aim){
        const target=ui.cursor||b.units.find(u=>u.boss)||b.units[0];
        if(target){
          range(target,a.rad,'#cb5340');
          for(const u of b.units)if(dist(u,target)<=a.rad)oval(u.x,u.y,23,23,null,'#dd5d3d',1.7);
        }
      }
    });
  }
  return {paint,preview,fx,calm,busy:()=>events.length>0,fold:i=>{if(!calm.matches)folds.set(i,0);},clear:()=>{events.length=0;folds.clear();}};
})();
