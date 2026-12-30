function makeField(canvas,model) {
  'use strict';
  const M=Meadow,A=Sketch;
  const {group,path,line,oval,circle,glint}=A;
  const ctx=canvas.getContext('2d');
  const base=document.createElement('canvas'),paper=base.getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const colors={bow:'#6b8c50',wax:'#be8928',lure:'#bb5a73',cone:'#578487'};
  let cached='',sx,sy,size,age=0,mood='',react=0,fxs=[],hover=-1;
  function resize(){
    const {width,height}=canvas.getBoundingClientRect();
    const dpi=Math.min(devicePixelRatio||1,2.5);
    const w=Math.round(width*dpi),h=Math.round(height*dpi);
    if(canvas.width!==w||canvas.height!==h){
      base.width=canvas.width=w;base.height=canvas.height=h;cached='';
    }
    sx=w/600;sy=h/500;size=Math.min(sx*1.12,sy*1.14);
  }
  function local(e){
    const box=canvas.getBoundingClientRect();
    return {x:(e.clientX-box.left)/box.width*600,y:(e.clientY-box.top)/box.height*500};
  }
  function nearest(e){
    const {s}=model(),p=local(e);
    let best=0,index=-1;
    M.level(s).pads.forEach(({x,y},i)=>{
      const dy=y-p.y;
      const d=Math.hypot(x-p.x,(s.placed[i]?dy-Math.max(6,Math.min(dy,39)):dy-9)*sy/sx);
      if(d<Math.max(42,22*600/canvas.clientWidth)&&(!best||d<best)){best=d;index=i}
    });
    return index;
  }
  function ant(e){
    const {s}=model(),p=local(e);
    let radius=Math.max(32*size,22*600*sx/canvas.clientWidth),id=null;
    for(const u of s.units){
      const d=Math.hypot((p.x-u.x)*sx,(p.y-u.y)*sy+10*size);
      if(d<radius){radius=d;id=u.id}
    }
    return id;
  }
  function road(track,mode){
    const blue=mode===0,on=mode>=0;
    const palette=blue?['#96b4b2','#d1e2dc','#e4eee3','#508081']:
      on?['#dfac69','#f8d699','#ffe9ba','#bd6930']:['#d2c5ac','#eee4cf','#f4ebd7','#b5a487'];
    paper.save();
    paper.scale(sx,sy);
    paper.beginPath();
    paper.moveTo(track.edges[0].from.x,track.edges[0].from.y);
    for(const {from} of track.edges)paper.lineTo(from.x,from.y);
    const end=M.point(track,track.length);paper.lineTo(end.x,end.y);
    for(const [width,color] of [[53,'#a1814810'],[48,palette[0]],[45,palette[1]],[37,palette[2]]]){
      paper.strokeStyle=color;paper.lineWidth=width;paper.stroke();
    }
    paper.globalAlpha=.65;
    paper.lineWidth=2;paper.strokeStyle=palette[0];paper.setLineDash([2,9]);paper.stroke();paper.setLineDash([]);
    for(let n=48;n<track.length-38;n+=15.6){
      const p=M.point(track,n);
      const off=Math.sin(n*.81)*17;
      oval(p.x-p.dy*off,p.y+p.dx*off,1.2+(n%1),1,palette[0]);
    }
    if(on){
      paper.globalAlpha=.92;
      for(let n=81;n<track.length-66;n+=100){
        const p=M.point(track,n);
        group(p.x,p.y,1,()=>line('M-4 -7 L4 0 -4 7',palette[3],4),Math.atan2(p.dy,p.dx));
      }
    }
    paper.restore();
  }
  function drawBase(s){
    const l=M.level(s),w=M.wave(s);
    A.use(paper);
    paper.clearRect(0,0,base.width,base.height);
    l.paths.forEach((p,i)=>{if(i&&!w.lanes.includes(i))road(p,-1)});
    road(l.paths[0],0);
    for(const i of w.lanes)road(l.paths[i],i);
    const nest=M.point(l.paths[0],0);
    group(nest.x*sx,nest.y*sy,size,A.burrow);
    for(const p of l.pads)group(p.x*sx,p.y*sy,size*.91,()=>A.stump(false));
  }
  function radius(p,r,color,faint=false){
    oval(p.x*sx,p.y*sy,r*sx,r*sy,color+(faint?'13':'20'));
    ctx.setLineDash([size*6,size*5]);
    oval(p.x*sx,p.y*sy,r*sx,r*sy,null,color+(faint?'70':'c4'),size*(faint?1.2:1.8));
    ctx.setLineDash([]);
  }
  function effect(type,u,p,strong){
    if(type==='end'||type==='wave')return;
    if(['stop','save','lost','take'].includes(type)){
      mood=type==='lost'?'sad':type==='take'?'aim':'yay';react=.55;
    }
    if(reduce.matches&&type==='hit')return;
    const ttl=({hit:.15,bow:.18,lure:.28,cone:.35,block:.36,take:.5,paw:.57,lost:.85,save:.78,relay:.6})[type]||.43;
    fxs.push({type,ttl,time:0,x:u?.x||0,y:u?.y||0,from:p,strong,value:u?.kind==='queen'?3:1});
  }
  function drawFX(f,end){
    const {type,x,y,from,strong,ttl,value}=f,k=f.time/ttl;
    ctx.save();
    ctx.globalAlpha=Math.min(1,(1-k)*2);
    if(type==='paw'){
      group(canvas.width*.5,canvas.height*.5,size,()=>{
        circle(0,0,40+k*360,null,'#c08250',6*(1-k));
        group(0,0,2.5,A.paw);
      });
    }else if(from){
      const a=Math.min(1,k*1.54);
      group((from.x+(x-from.x)*a)*sx,(from.y-36+(y-from.y+26)*a)*sy-(type==='cone'?Math.sin(a*Math.PI)*55*size:0),size,()=>{
        if(type==='bow'){
          if(a<1){
            line('M-28 0 h35','#a46c35',3);line('M-28 -4 l8 4 -8 4','#cf6248',3);
            path('M8 0 L-2 -5 -2 5Z',strong?'#e9932d':'#67928d','#69513b',1);
          }else glint(0,0,strong?1.6:.8);
        }else if(type==='cone'){
          if(a<1)circle(0,0,7,'#ae6736','#6d4732',1.5);
          else circle(0,0,76*(k-.64)/.36,'#d78d372b','#ae713f',2.3);
        }else circle(0,0,6,'#f69b9f','#af4953',2);
      },Math.atan2(y-from.y+26,x-from.x));
    }else if(type==='save'){
      const a=reduce.matches?0:k*k;
      group((x+(end.x-x)*a)*sx,(y-24+(end.y-y)*a)*sy-size*74*Math.sin(k*3),size,()=>{
        group(0,0,.55,A.jar,-.32+k*.5);glint(-16,-5,.8);
      });
    }else group(x*sx,(y-12)*sy,size,()=>{
      if(type==='lost'){
        circle(0,-31*k,19,'#b65640','#fff9df',2);
        ctx.fillStyle='#fffdf4';ctx.textAlign='center';ctx.font='bold 20px sans-serif';ctx.fillText('−'+value,0,7-31*k);
      }else if(type==='relay'){
        group(0,-36-30*Math.sin(k*3),.66,A.jar);
        group(20*k,0,.68,()=>A.ant('relay'),0,-1);
      }else if(type==='block'){
        path('M0 -22 L17 -16 Q17 3 0 12 Q-17 3 -17 -16Z','#a3c5cf','#547278',2);glint(0,-6);
      }else{
        const n=type==='hit'?3:7;
        for(let i=0;i<n;i++){
          const a=i*6.28/n,r=(type==='take'?18:10)+k*28;
          group(Math.cos(a)*r,Math.sin(a)*r,1,()=>line('M0 0 l6 0',i%2?'#fffbe7':'#e6a03a',3),a);
        }
      }
    });
    ctx.restore();
  }
  function unit(u,time){
    const big=u.kind==='queen',r=big?1.24:u.kind==='guard' ? .92 : .8;
    const move=reduce.matches||u.freeze>0?0:Math.sin(u.d/4.5);
    group(sx*u.x,sy*u.y,size,()=>{
      A.shadow(22*r,5);
      if(u.slow)oval(0,3,27*r,8*r,'#ffbe42a0','#b88632',1.2);
      if(u.passed)group(0,-11,1,()=>line('M-22 -6 h-16 M-20 0 h-24 M-25 6 h-9','#cc6c49',2.2),0,u.dx<0?-1:1);
      group(0,-10+move*1.3,r,()=>A.ant(u.kind,u.back,u.d/4.5,!!u.bait,u.shield),0,u.dx<0?-1:1);
      if(u.freeze>0){
        for(let i=0;i<3;i++)glint((i-1)*11,-45+Math.sin(i+time*9)*3,.8);
      }
      if(u.hit>0)glint(2,-7,1.5);
      if(u.hp<u.max||big){
        const w=big?55:32,y=big?-70:u.back||u.bait?-48:-39;
        const barY=Math.max(y,-u.y*sy/size+6);
        lineBar(w,barY,u.hp/u.max,big?'#a55a82':'#c9704b');
        if(big&&u.back){
          const bx=u.x>520?-31:31;
          circle(bx,-43,15,'#a46378', '#fff4cd',1.8);
          ctx.fillStyle='#fff8de';ctx.font='bold 16px sans-serif';ctx.textAlign='center';
          ctx.fillText('×3',bx,-38);
        }
      }
    });
  }
  function lineBar(w,y,t,color){
    ctx.lineWidth=6;ctx.strokeStyle='#fff9eb';
    ctx.beginPath();ctx.moveTo(-w/2,y);ctx.lineTo(w/2,y);ctx.stroke();
    ctx.strokeStyle='#c5b6a4';ctx.lineWidth=4;ctx.stroke();
    ctx.beginPath();ctx.moveTo(-w/2,y);ctx.lineTo(-w/2+w*t,y);ctx.strokeStyle=color;ctx.stroke();
  }
  function draw(dt=0){
    if(!canvas.width||!canvas.height)return;
    const {s,selected,type}=model(),l=M.level(s),w=M.wave(s);
    const key=s.id+'-'+s.wave;
    if(key!==cached){drawBase(s);cached=key}
    A.use(ctx);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(base,0,0);
    age+=dt;react-=dt;
    const end=M.point(l.paths[0],Infinity);
    s.placed.forEach((t,i)=>{if(t?.type==='wax')radius(l.pads[i],M.towers.wax.range[t.rank],colors.wax,true)});
    const active=selected!==-1?selected:hover;
    if(active>=0&&l.pads[active]){
      const aim=s.placed[active],k=aim?.type||type;
      if(k)radius(l.pads[active],M.towers[k].range[aim?.rank||0],colors[k]);
    }
    group(end.x*sx,end.y*sy,Math.min(size*.96,(600-end.x-2)*sx/64),()=>A.pantry(react>0?mood:'watch'));
    for(const i of w.lanes)if(w.ants.some(a=>a.lane===i&&a.kind==='relay')&&
        (s.phase!=='run'||s.units.some(u=>u.lane===i&&u.kind==='relay'&&!u.passed)||w.ants.slice(s.issued).some(a=>a.kind==='relay'&&a.lane===i))){
      const p=M.point(l.paths[i],l.paths[i].length*.5);
      group(p.x*sx,p.y*sy,size,()=>{
        line('M-4 5 v-34','#815037',2);
        path('M-4 -29 l22 6 -22 7Z','#76ae93','#59745e',1.7);
        line('M-1 -24 l4 2 -4 2','#fffde2',1.5);
      });
    }
    l.pads.forEach((p,i)=>{
      const t=s.placed[i],focus=i===selected;
      group(p.x*sx,p.y*sy,size*.91,()=>{
        if(focus||i===hover||type&&!t){
          oval(0,-9,40,28,'#fff4b058',focus?'#b66435':'#638459',focus?4:2.5);
        }
        if(!t){
          A.stump(true);
          if(focus)circle(0,-13,21,null,'#c27839',3);
        }else{
          const since=(M.towers[t.type].delay?.[t.rank]||0)-t.cd;
          const recoil=reduce.matches||t.cd<=0?0:Math.max(0,1-since/.22);
          group(0,-7,p.y<72 ? .69 : .91,()=>A.tower(t.type,t.face,!recoil,t.pitch,5*recoil));
          if(t.rank>0){
            for(let k=0;k<=t.rank;k++)circle((k-t.rank/2)*10,5,4.2,'#ffdc68','#815333',1.5);
          }
          if(['bow','cone'].includes(t.type)){
            circle(24,-7,11,'#fff7df',t.hold?'#bd6f2e':'#577d73',1.5);
            if(t.hold)group(24,-7,.34,A.jar);
            else group(24,-7,1,()=>line('M-6 -2 h12 l-3 -3 M6 3 h-12 l3 3','#577d73',1.8));
            if(t.idle>1.7&&t.type==='bow')glint(16*t.face,-53,1.1);
          }
        }
      });
    });
    s.units.slice().sort((a,b)=>a.y-b.y).forEach(u=>unit(u,age));
    const marked=s.units.find(u=>u.id===s.focus);
    if(marked)group(sx*marked.x,sy*marked.y-12*size,size,()=>{
      const r=marked.kind==='queen'?42:32;
      circle(0,0,r,null,'#fffbdf',6);
      circle(0,0,r,null,'#b9472e',3);
      for(let i=0;i<4;i++)group(0,0,1,()=>path('M-6 -'+(r+9)+' l6 13 6 -13Z','#be462d','#ffedb8',2),i*Math.PI/2);
    });
    fxs=fxs.filter(f=>{f.time+=dt;return f.time<f.ttl});
    for(const f of fxs)drawFX(f,end);
  }
  return {draw,resize,nearest,ant,effect,busy:()=>fxs.length||react>0,clear(){fxs=[];react=0;hover=-1},hover(i){hover=i;draw()}};
}

