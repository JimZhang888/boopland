'use strict';
(()=>{
  const {N,clamp,orders,fresh,match,stars}=Clay;
  const {painter,ware,sample,tau,rng}=StudioArt;
  const $=s=>document.querySelector(s), t=k=>BooplandI18n.t('clay-studio.'+k);
  const scene=$('#stage'), ctx=scene.getContext('2d'), art=painter(ctx);
  const dialog=$('dialog'), pages=$('#pages'), dock=$('#dock');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const symbols={
    left:'M20 12H4M11 5L4 12L11 19', down:'M5 9L12 16L19 9',
    vase:'M8 3H16Q13 8 17 10C24 15 17 20 16 21H8C5 19 1 14 7 10Q11 8 8 3ZM6 13Q12 16 18 13',
    shelf:'M2 21H22M2 11H22M5 11Q2 8 6 5V3H10V5Q13 8 10 11M14 7H21Q20 11 17 11T14 7ZM5 21L4 15H10L9 21M15 21Q12 16 16 15V13H19V15Q22 17 20 21',
    help:'M21.8 12A9.8 9.8 0 1 1 2.2 12A9.8 9.8 0 1 1 21.8 12M9 9Q9 6 12 6C16 6 16 10 13 11.5Q12 12 12 14M12 17V17.5',
    close:'M6 6L18 18M6 18L18 6', height:'M12 3V21M8 7L12 3L16 7M8 17L12 21L16 17',
    star:'M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z',
    undo:'M9 4L3 10L9 16M4 10H14Q21 10 20 20',redo:'M15 4L21 10L15 16M20 10H10Q3 10 4 20',
    reset:'M5 4V10H11M5 10A8 8 0 1 1 6 17',fine:'M3 21L5 14L16 3Q21 1 21 7L10 18ZM5 14L10 18M14 6L18 10',
    glaze:'M9 4L3 11L12 19L20 11ZM4 12H18M4 2L11 9M20 15Q16 21 20 21T20 15',
    fire:'M10 21C2 19 3 11 8 8Q7 12 10 13Q15 8 12 2C23 10 22 19 14 21Q17 18 13 15Q9 17 10 21Z',
    next:'M3 12H21M14 5L21 12L14 19',heart:'M12 21C8 17 2 13 2 8C2 2 9 1 12 6C15 1 22 2 22 8Q22 13 12 21Z',
    pen:'M9 13L18 3Q22 1 21 6L12 16ZM9 13Q5 12 5 17Q5 20 2 21Q13 22 12 16Z',check:'M4 13L10 19L21 5'
  };
  const svg=(key,fill='none')=>`<svg viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${symbols[key]}"/></svg>`;
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',svg(el.dataset.icon)));
  const el=(tag,parent,cls='')=>{const node=document.createElement(tag);parent.append(node);node.className=cls;return node};
  function button(parent,key,icon,action,cls='',label=true){
    const b=el('button',parent,cls);b.title=t(key);b.setAttribute('aria-label',t(key));
    if(icon)b.innerHTML=svg(icon);
    if(label)el('span',b).textContent=t(key);
    b.onclick=action;return b;
  }
  function toggle(b,on){b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))}
  const copy=p=>JSON.parse(JSON.stringify(p));
  const key='boopland.clay-studio.1';
  let data={current:0,drafts:{},best:{},shelf:[]};
  function valid(p){
    return p && Number.isInteger(p.id)&&p.id>=-1&&p.id<orders.length&&
      p.h>=105&&p.h<=258&&(p.id<0||p.h===orders[p.id].h)&&
      Array.isArray(p.r)&&p.r.length===N+1&&p.r.every(v=>Number.isFinite(v)&&v>=15&&v<=144)&&
      ware[p.color]&&Number.isInteger(p.motif)&&p.motif>=0&&p.motif<=6&&p.band>=.2&&p.band<=.8&&
      Array.isArray(p.lines)&&p.lines.every(l=>[3,4,5].includes(l.tint)&&[3,7].includes(l.w)&&Array.isArray(l.pts)&&l.pts.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)));
  }
  if(!window.BooplandProgress||!window.BooplandBook)return;
  let shelfEdit=false,unsaved=false;
  const book=window.BooplandBook({pages:['drafts'],records:{best:'max'},merge(next,other,before,{equal}){
    // The freeform workbench is the one non-numeric page in the order book.
    if(equal(next.drafts[-1],before.drafts?.[-1])&&valid(other.drafts?.[-1]?.p))next.drafts[-1]=other.drafts[-1];
    if(!shelfEdit&&Array.isArray(other.shelf))next.shelf=other.shelf.filter(valid).slice(0,36);
  }});
  function readBook(){
  if(unsaved)return;
  try{
    const saved=JSON.parse(book.getItem(key));
    data={current:0,drafts:{},best:{},shelf:[]};
    if(saved){
      if(saved.best)orders.forEach(({id})=>{if(Number.isInteger(saved.best[id]))data.best[id]=clamp(saved.best[id],0,100)});
      if(Array.isArray(saved.shelf))data.shelf=saved.shelf.filter(valid);
      for(const draft of Object.values(saved.drafts||{})){
        if(valid(draft.p)&&['shape','glaze','result'].includes(draft.phase))data.drafts[draft.p.id]=draft;
      }
      if(data.drafts[saved.current])data.current=saved.current;
    }
  }catch{unsaved=true;}
  }
  readBook();
  let rib=false,anchor=null,cursor=null;
  let p,phase,angle=0,fine=false,pen=false,tint=3,bold=false,drag=null,helpHand=false;
  let undo=[],redo=[],menu='',review=null,infoTimer,infoKey;
  function notice(k){
    infoKey=k;$('#notice').textContent=t(k);clearTimeout(infoTimer);
    infoTimer=setTimeout(()=>{infoKey=null;$('#notice').textContent='';},2400);
  }
  function save(){
    data.current=p.id;data.drafts[p.id]={p,phase:phase==='firing'?'glaze':phase};
    try{book.setItem(key,JSON.stringify(data));unsaved=false;}catch{unsaved=true;notice('lost')}
  }
  const name=id=>t(id===-1?'free':'o'+id);
  const complete=()=>orders.filter(o=>stars(data.best[o.id])).length;
  const rating=s=>[1,2,3].map(i=>svg('star',i<=stars(s)?'#f1b643':'#fff7e5')).join('');
  function load(id,newPiece=false,initial=false){
    if(!initial)readBook();
    const draft=newPiece?null:data.drafts[id];
    p=draft?.p||fresh(id);phase=draft?.phase||'shape';undo=[];redo=[];
    rib=false;anchor=cursor=null;
    fine=pen=false;angle=momentum=0;drag=null;flash=0;keys=-1;helpHand=!draft&&!complete()&&id===0;
    refresh();if(!initial)save();
  }
  function record(old){
    if(JSON.stringify(old)===JSON.stringify(p))return;
    undo.push(old);if(undo.length>44)undo.shift();redo=[];
    save();controls();
  }
  function change(fn){const old=copy(p);fn();record(old);refresh()}
  function step(src,dst){
    if(!src.length||drag||phase==='firing'||phase==='result')return;
    dst.push(p);p=src.pop();save();refresh();
  }
  function go(next){
    phase=next;anchor=cursor=null;pen=false;drag=null;helpHand=false;momentum=0;
    if(phase==='glaze'){angle=0;flash=0}
    if(phase==='shape')delete p.serial;
    refresh();save();
  }
  function thumb(canvas,piece){
    const c=canvas.getContext('2d');c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);
    const radius=[1,5,11,18].includes(piece.fitting??piece.id)?172:Math.max(...piece.r);
    const scale=Math.min(canvas.width/(radius*2+14),canvas.height/(piece.h+piece.r[0]*.15+piece.r[N]*.15+18));
    c.translate(canvas.width/2,canvas.height/2+(piece.h+.15*(piece.r[0]-piece.r[N])-4)*scale/2);
    c.scale(scale,scale);painter(c).pot(piece,false,0,true);
  }
  function example(id){
    if(id<0)return p;
    const e={...fresh(id),...orders[id],color:id%7,motif:1+id%6};return e;
  }
  function meter(){
    const s=match(p);
    $('#meter').hidden=s===null;
    if(s!==null){
      const txt=s+'%';
      const title=t('match')+' '+txt;
      if($('#meter').title!==title)$('#meter').title=title;
      if($('#meter strong').textContent!==txt){
        $('#meter strong').textContent=txt;
        $('#meter .stars').innerHTML=rating(s);
      }
    }
  }
  function controls(){
    const back=$('#undo'),forward=$('#redo');
    if(back)back.disabled=!undo.length;
    if(forward)forward.disabled=!redo.length;
  }
  function swatch(box,k,base,color,action,on){
    const b=button(box,k,null,action,'',false);
    el('i',b).style.background=`linear-gradient(145deg,${base} 32%,${color} 86%)`;toggle(b,on);
  }
  // Pigment names match the three brush paints in each StudioArt.ware row.
  const inks=[[0,1,2],[3,4,2],[5,1,2],[6,1,7],[8,1,9],[7,1,9],[10,1,11]];
  function palette(){
    $('#palette').hidden=phase!=='glaze';
    if(phase!=='glaze')return;
    const colors=$('#colors'),motifs=$('#motifs'),pens=$('#pens');
    colors.replaceChildren();pens.replaceChildren();motifs.replaceChildren();
    colors.hidden=pen;pens.hidden=!pen;
    ware.forEach(([base,l,d],j)=>swatch(colors,'c'+j,base,d,()=>change(()=>p.color=j),p.color===j));
    for(let j=0;j<=6;j++){
      const b=button(motifs,'m'+j,null,()=>{pen=false;change(()=>p.motif=j)},'',false);
      const cv=el('canvas',b);cv.width=108;cv.height=94;
      const c=cv.getContext('2d');c.translate(54,47);c.scale(1.4,1.4);painter(c).motif(j,ware[0]);
      toggle(b,j===p.motif&&!pen);
    }
    toggle(button(motifs,'pen','pen',()=>{pen=!pen;refresh()},'',false),pen);
    for(let j=3;j<=5;j++){
      const col=ware[p.color][j];
      swatch(pens,'ink'+inks[p.color][j-3],col,col,()=>{tint=j;refresh()},j===tint);
    }
    for(const v of [false,true]){
      const b=button(pens,v?'thick':'thin',null,()=>{bold=v;refresh()},'tool',false);
      const dot=el('div',b);dot.style.cssText='background:#4d3d30;border-radius:50%;width:'+(v?14:6)+'px;aspect-ratio:1';
      toggle(b,v===bold);
    }
  }
  function refresh(){
    const focus=document.activeElement;
    const restore=focus.matches(':focus-visible')&&focus.closest('#palette,#dock')?[focus.parentNode.id,Array.from(focus.parentNode.children).indexOf(focus)]:null;
    const shaping=phase==='shape',free=p.id<0,done=phase==='result',firing=phase==='firing';
    $('#order span').textContent=(free?'':String(p.id+1).padStart(2,'0')+' · ')+name(p.id);
    thumb($('#order canvas'),free||done?p:example(p.id));
    $('#order').title=t('orders')+' / '+t('free');
    $('#order').disabled=$('#shelf').disabled=$('#help').disabled=firing;
    $('#height').hidden=!free||!shaping;
    $('#height input').value=p.h;
    meter();palette();dock.replaceChildren();
    $('#rib').hidden=!shaping;
    $('#rib').title=t('ribTip');toggle($('#rib'),rib);
    let hint=shaping?(rib?'ribTip':free?'shape':'trace'):pen?'draw':'turn';
    const add=(key,icon,fn,style,label)=>button(dock,key,icon,fn,style,label);
    if(firing)hint='firing';
    else if(done){
      hint=free?'free':!stars(match(p))?'retry':complete()===orders.length?'all':'match';
      add('retry','undo',()=>go('shape'),'secondary');
      const kept=data.shelf.some(x=>x.serial===p.serial);
      const heart=add(kept?'saved':'save','heart',()=>{
        if(collect(p,!kept))refresh();
      },'optional');
      if(kept)heart.querySelector('svg').setAttribute('fill','#d77659');
      add(free?'again':'next','next',()=>{
        if(free)return load(-1,true);
        let id=(p.id+1)%orders.length;
        for(let i=0;i<orders.length&&stars(data.best[id])&&complete()<orders.length;i++)id=(id+1)%orders.length;
        load(id,id===p.id||data.drafts[id]?.phase==='result');
      },'primary');
    }else{
      if(!shaping)add('shape','left',()=>go('shape'),'secondary');
      add('undo','undo',()=>step(undo,redo),'',false).id='undo';
      add('redo','redo',()=>step(redo,undo),'',false).id='redo';
      if(shaping){
        add('reset','reset',()=>change(()=>{p.r=fresh(p.id).r;helpHand=false}),'',false);
        toggle(add('fine','fine',()=>{fine=!fine;refresh()},'optional'),fine);
        add('glaze','glaze',()=>go('glaze'),'primary');
      }else add('fire','fire',fire,'primary hot');
    }
    controls();
    const msg=done&&!free&&hint!=='all' ?
      (stars(match(p))?t('match')+' '+match(p)+'%  ·  '+complete()+' / '+orders.length:t('retry')+'  ·  '+match(p)+'% → 75%') :t(hint);
    $('#hint').textContent=msg;
    scene.setAttribute('aria-label',msg);
    resize();
    if(restore)$('#'+restore[0]).children[restore[1]]?.focus({preventScroll:true});
  }
  let frame=0,time=0,last=0,kiln=0,flash=0,scale=1,cx,cy,dpr,w,h,keys=-1;
  let momentum=0,entryAngle=0;
  const sheet=document.createElement('canvas');
  function paper(){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=180;
    const c=canvas.getContext('2d'),rand=rng(928);
    for(let i=0;i<7800;i++){
      c.fillStyle=i%2?'#a470413b':'#fffef39c';c.fillRect(rand()*180,rand()*180,1+rand()*1.9,rand()*2);
    }
    document.body.style.setProperty('--grain','url('+canvas.toDataURL()+')');
  }
  function resize(){
    w=scene.clientWidth;h=scene.clientHeight;
    dpr=Math.min(2.5,window.devicePixelRatio||1);
    scene.width=sheet.width=Math.round(w*dpr);
    scene.height=sheet.height=Math.round(h*dpr);
    cx=w/2;
    scale=Math.min(w/350,h/(p.h+156),2.55);
    const portrait=scale&&w/scale<470&&h/scale>p.h+245;
    cy=(h+(p.h-(portrait?109:54))*scale)/2;
    const c=sheet.getContext('2d');c.setTransform(dpr*scale,0,0,dpr*scale,cx*dpr,cy*dpr);
    if(scale){
      c.globalAlpha=clamp((w/scale-448)/178,.27,1);
      const back=painter(c);back.props(w/scale,cy/scale);
      if(portrait){c.globalAlpha=.88;back.foreground()}
    }
    render();
  }
  // Do not allow a second finger to change tools in the middle of a stroke.
  document.addEventListener('click',e=>{
    if(drag&&e.target.closest('button')){e.preventDefault();e.stopPropagation()}
  },true);
  function fire(){
    if(phase!=='glaze')return;
    entryAngle=angle;kiln=time;go('firing');last=performance.now();run();
  }
  function finish(){
    p.serial=Date.now();
    if(p.id!==-1)data.best[p.id]=Math.max(data.best[p.id]||0,match(p));
    angle=0;flash=time;
    go('result');
  }
  function flames(f){
    const heat=Math.sin(f*Math.PI);
    ctx.save();ctx.globalAlpha=heat;
    const radius=Math.min(w/(2*scale),h/(2*scale))-2;
    const center=(h/2-cy)/scale;
    const glow=ctx.createRadialGradient(0,center,15,0,center,radius);
    glow.addColorStop(0,'#ffffc3');glow.addColorStop(.55,'#ffbb58bc');glow.addColorStop(1,'#ff8a3300');
    art.oval(0,center,radius,radius,glow);
    const rand=rng(246);
    for(let i=0;i<21;i++){
      const x=(rand()-.5)*264,y=24-rand()*21,high=(30+rand()*p.h+32)*heat;
      const dx=13*Math.sin(13*time+i);
      const g=art.grad(0,y,0,y-high,['#fff6ad','#ffb136e0','#ff713069']);
      art.path(`M${x-22} ${y} C${x-55} ${y-high*.5} ${x+26+dx} ${y-high*.48} ${x+dx} ${y-high} Q${x+54} ${y+8} ${x} ${y+2}`,g);
    }
    for(let j=0;j<60;j++){
      const y=(rand()+time*.75)%1;
      art.spark((rand()-.5)*304,-y*(p.h+40),rand()*.6+.2,j%2?'#fffbd7':'#d47838');
    }
    ctx.restore();
  }
  function burst(age){
    const rand=rng(99);
    ctx.save();ctx.globalAlpha=clamp(1-age/1.7,0,1);
    for(let i=0;i<24;i++){
      const t=rand()*tau, d=62+rand()*70+age*37;
      art.spark(Math.sin(t)*d,-p.h/2+Math.cos(t)*d*(p.h/245+.25),(.45+rand()*.6)*(1+Math.sin(age*7+i)*.24),i%3?'#d29239':'#719878');
    }
    ctx.restore();
  }
  function render(){
    if(!p||!scale)return;
    ctx.resetTransform();ctx.clearRect(0,0,scene.width,scene.height);ctx.drawImage(sheet,0,0);
    ctx.setTransform(dpr*scale,0,0,dpr*scale,cx*dpr,cy*dpr);ctx.lineCap=ctx.lineJoin='round';
    const firing=phase==='firing',raw=phase==='shape',f=(time-kiln)/(reduced.matches?.4:1.75);
    art.wheel(angle);
    art.pot(p,raw,angle,false,phase==='result'||(firing&&f>=.5));
    if(raw){
      art.guide(p,drag);
      if(helpHand&&!reduced.matches){
        const i=N*clamp((time%3.6-.6)/2,0,1);
        const x=sample(orders[p.id],i),y=p.h*(i/N-1);
        ctx.save();ctx.globalAlpha=Math.min(1,Math.sin(time%3.6/3.6*Math.PI)*1.8);
        art.oval(x,y,11,11,'#fff7df95','#fffceb',1.7);art.hand(x,y,clamp((w/scale/2-134)/62,.62,1));ctx.restore();
      }
      if(rib&&(drag||cursor)){
        const end=drag?drag.prev:cursor,start=drag?drag.first:anchor,side=drag?.side||1;
        const tag=q=>art.oval(side*q.x,p.h*(q.i/N-1),5,5,'#fbe5b2','#715537',1.75);
        if(start){
          ctx.beginPath();ctx.moveTo(side*start.x,p.h*(start.i/N-1));ctx.lineTo(side*end.x,p.h*(end.i/N-1));
          ctx.lineWidth=9;ctx.strokeStyle='#865430';ctx.stroke();
          ctx.lineWidth=6;ctx.strokeStyle='#eab679';ctx.stroke();tag(start);
        }
        tag(end);
      }else if(drag||keys>=0){
        const i=drag?drag.prev.i:keys,r=sample(p,i),y=p.h*(i/N-1);
        for(const side of [-1,1]){
          art.oval(side*r,y,8,8,'#ffeed4ce','#416355',1.5);
          art.oval(side*r,y,3,3,'#426e5e');
        }
      }
    }
    if(firing)flames(clamp(f,0,1));
    if(flash&&time-flash<1.7&&!reduced.matches)burst(time-flash);
  }
  function animate(now){
    frame=0;
    const dt=Math.min(.05,(now-last)/1000);
    if(now-last>24||drag){
      time+=dt;last=now;
      if(!pen&&!reduced.matches){
        if(phase==='firing'){
          const u=clamp((time-kiln)/1.75,0,1);
          const spin=tau-(entryAngle%tau)+tau;
          angle=entryAngle+spin*u*u*(3-2*u);
        }else if(phase==='shape')angle=(angle+dt*(drag?1.34:.92))%tau;
        else if(!drag){
          angle=(angle+dt*((phase==='result'?.36:.19)+momentum))%tau;
          momentum*=Math.exp(-dt*4.2);
        }
      }
      if(phase==='firing'&&time-kiln>(reduced.matches?.4:1.75))finish();
      if((!reduced.matches&&(!drag||phase==='shape')&&!pen)||phase==='firing')render();
    }
    run();
  }
  function run(){
    if(!frame&&!document.hidden&&!dialog.open&&(!reduced.matches||phase==='firing'))frame=requestAnimationFrame(animate);
  }
  function stop(){cancelAnimationFrame(frame);frame=0}
  function point(e){
    const box=scene.getBoundingClientRect();
    const x=(e.clientX-box.left-cx)/scale,y=(e.clientY-box.top-cy)/scale;
    return {x,y,i:clamp((1+y/p.h)*N,0,N)};
  }
  function carve(pos){
    const end={i:pos.i,x:clamp(pos.x*drag.side,15,144)};
    const old=stars(match(p));
    if(rib){
      drag.first??=end;
      p.r=Clay.rib(drag.old.r,drag.first,end,fine);
    }else Clay.sculpt(p,drag.prev||end,end,fine,drag);
    drag.prev=end;meter();
    if(stars(match(p))>old&&time-flash>.42)flash=time;
  }
  function drawLine(pos){
    let rad=sample(p,pos.i),u=clamp(pos.x/rad,-.99,.99);
    const t=clamp(1+(pos.y-.15*rad*Math.sqrt(1-u*u))/p.h,.02,.99);
    rad=sample(p,t*N);u=clamp(pos.x/rad,-.995,.995);
    if(Math.abs(pos.x)>rad+8||pos.y>rad*.15+5||pos.y< -p.h){drag.line=null;return}
    if(!drag.line){
      drag.line={tint,w:bold?7:3,pts:[]};p.lines.push(drag.line);
    }
    const pts=drag.line.pts;
    const a=Math.asin(u)-angle;
    const prev=pts[pts.length-1];
    if(prev&&Math.hypot((a-prev[0])*rad,(t-prev[1])*p.h)<1.1)return;
    pts.push([+a.toFixed(4),+t.toFixed(4)]);
  }
  scene.onpointerdown=e=>{
    if(drag||phase==='firing'||e.button!==0||!scale)return;
    const pos=point(e);
    if(phase==='shape'&&(pos.y>26||pos.y< -p.h-24||Math.abs(pos.x)>163))return;
    keys=-1;anchor=cursor=null;helpHand=false;momentum=0;scene.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,start:pos,old:copy(p),angle,side:pos.x<0?-1:1,paint:pen&&pos.y<=22,x:pos.x,stamp:e.timeStamp};
    if(phase==='shape')carve(pos);
    else if(drag.paint)drawLine(pos);
    render();
  };
  scene.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const pos=point(e);
    if(phase==='shape')carve(pos);
    else if(drag.paint)drawLine(pos);
    else{
      angle=(drag.angle+(pos.x-drag.start.x)/86)%tau;
      if(!pen)momentum=clamp((pos.x-drag.x)*11.6/Math.max(e.timeStamp-drag.stamp,8),-5,5);
      drag.x=pos.x;drag.stamp=e.timeStamp;
      if(phase==='glaze'&&!pen)p.band=clamp(drag.old.band+(pos.y-drag.start.y)/p.h,.2,.8);
    }
    render();
  };
  function release(e){
    if(!drag||(e.pointerId!==undefined&&drag.id!==e.pointerId))return;
    if(e.timeStamp-drag.stamp>80)momentum=0;
    if(e.type==='pointerup'&&phase==='shape'&&rib)carve(point(e));
    const before=drag.old;
    if(rib&&phase==='shape'&&e.type!=='pointerup'){p=before;meter();}
    drag=null;record(before);render();
  }
  scene.onlostpointercapture=scene.onpointercancel=scene.onpointerup=release;
  $('#rib').onclick=()=>{
    rib=!rib;anchor=cursor=null;helpHand=false;refresh();scene.focus({preventScroll:true});
  };
  scene.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(drag)return;
    if(rib&&phase==='shape'&&(e.key===' '||e.key==='Enter'||e.key==='Escape')){
      e.preventDefault();if(e.repeat)return;
      if(e.key==='Escape')anchor=cursor=null;
      else{
        cursor??={x:p.r[N/2],i:N/2};
        if(!anchor)anchor={...cursor};
        else{change(()=>p.r=Clay.rib(p.r,anchor,cursor,fine));anchor=null;}
      }
      render();return;
    }
    if(!e.key.startsWith('Arrow')||phase==='firing')return;
    e.preventDefault();const dx=+(e.key==='ArrowRight')-+(e.key==='ArrowLeft');
    const dy=+(e.key==='ArrowDown')-+(e.key==='ArrowUp');
    if(phase==='shape'){
      if(rib){
        cursor??={x:p.r[N/2],i:N/2};
        const step=fine?1:4;
        cursor={x:clamp(cursor.x+dx*step,15,144),i:clamp(cursor.i+dy*step,0,N)};
        render();return;
      }
      helpHand=false;keys=clamp((keys<0?N/2:keys)+dy*(fine?1:4),0,N);
      const a={x:p.r[keys],i:keys};const old=copy(p);
      if(dx)Clay.sculpt(p,a,{x:a.x+dx*(fine?1:4),i:keys},fine);
      meter();record(old);
    }else{
      angle+=dx*.16;
      if(phase==='glaze'&&dy)change(()=>p.band=clamp(p.band+dy*.025,.2,.8));
    }
    render();
  };
  scene.onblur=()=>{anchor=cursor=null;keys=-1;render()};
  let previous;
  $('#height input').oninput=e=>{previous??=copy(p);p.h=Number(e.target.value);resize()};
  $('#height input').onchange=()=>{if(previous)record(previous);previous=null};
  window.addEventListener('keydown',e=>{
    if(dialog.open||!(e.ctrlKey||e.metaKey)||!['z','y'].includes(e.key.toLowerCase()))return;
    e.preventDefault();e.shiftKey||e.key.toLowerCase()==='y'?step(redo,undo):step(undo,redo);
  });
  function collect(piece,keep){
    readBook();
    const rest=data.shelf.filter(x=>x.serial!==piece.serial);
    if(keep&&rest.length>=36){notice('full');return false;}
    data.shelf=keep?[copy(piece),...rest]:rest;
    shelfEdit=true;save();shelfEdit=false;
    return true;
  }
  function open(which,piece){
    if(which==='shelf'||which==='orders')readBook();
    stop();menu=which;review=piece;
    $('#heading').textContent=which==='detail'?name(piece.id):t(which);
    pages.replaceChildren();
    if(which==='help'){
      el('p',pages).textContent=t('rib')+' · '+t('ribTip');
      for(let i=0;i<4;i++){
        const row=el('p',pages);
        row.insertAdjacentHTML('afterbegin',svg(['fine','star','pen','shelf'][i]));
        row.append('  '+t('tip'+i));
      }
    }else if(which==='detail'){
      const canvas=el('canvas',pages,'artwork');
      canvas.width=1080;canvas.height=700;
      const c=canvas.getContext('2d'),a=painter(c);
      let spin=0,grip;
      function show(){
        c.resetTransform();c.clearRect(0,0,1080,700);
        c.translate(540,350+piece.h);c.scale(2,2);
        a.oval(0,12,piece.r[N]+25,17,'#6c452822');a.pot(piece,false,spin);
      }
      show();
      canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);grip={x:e.clientX,spin}};
      canvas.onpointermove=e=>{if(grip){spin=grip.spin+(e.clientX-grip.x)/62;show()}};
      canvas.onlostpointercapture=canvas.onpointerup=()=>grip=null;
      const row=el('div',pages,'toolbar');
      if(piece.id>=0)el('b',row).textContent=match(piece)+'%';
      button(row,'back','left',()=>open('shelf'));
      const kept=data.shelf.some(x=>x.serial===piece.serial);
      const heart=button(row,kept?'saved':'save','heart',()=>{
        if(collect(piece,!kept)){refresh();open('detail',piece);}
      },kept?'active':'',false);
      if(kept)heart.querySelector('svg').setAttribute('fill','#d77659');
      button(row,'edit','pen',()=>{
        dialog.close();
        const source=copy(piece);delete source.serial;
        if(p.id!==-1)load(-1);
        const prior=copy(p);delete prior.serial;
        p={...source,fitting:source.fitting??source.id,id:-1};go('glaze');record(prior);
      },'primary');
    }else{
      const isShelf=which==='shelf';
      if(isShelf&&!data.shelf.length)el('p',pages).textContent=t('empty');
      if(!isShelf){
        const top=el('div',pages,'toolbar');
        button(top,'free','pen',()=>{dialog.close();load(-1)},'primary');
        el('strong',top).textContent=complete()+' / '+orders.length;
      }
      const grid=el('div',pages,'grid');
      (isShelf?data.shelf:orders).forEach(piece=>{
        const id=piece.id,score=isShelf?match(piece):data.best[id];
        const b=el('button',grid,!isShelf&&id===p.id?'active':'');
        const canvas=el('canvas',b);canvas.width=246;canvas.height=196;
        thumb(canvas,isShelf?piece:example(id));
        el('span',b).textContent=(isShelf?'':String(id+1).padStart(2,'0')+' · ')+name(id);
        const cap=el('small',b);
        if(id>=0){
          cap.innerHTML=rating(score);
          if(score!=null)cap.append(score+'%');
        }
        b.onclick=()=>{
          if(isShelf)open('detail',piece);
          else{
            dialog.close();load(id,data.drafts[id]?.phase==='result');
          }
        };
      });
    }
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  dialog.onclose=()=>{menu='';last=performance.now();run()};
  dialog.onclick=e=>{
    const b=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close();
  };
  $('#order').onclick=()=>open('orders');
  $('#shelf').onclick=()=>open('shelf');
  $('#help').onclick=()=>open('help');
  $('#close').onclick=()=>dialog.close();
  window.addEventListener('boopland:languagechange',()=>{refresh();if(infoKey)$('#notice').textContent=t(infoKey);if(dialog.open)open(menu,review)});
  window.addEventListener('pagehide',()=>{release({});stop()});
  window.addEventListener('pageshow',()=>{last=performance.now();run()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){release({});stop()}
    else{last=performance.now();run()}
  });
  paper();load(window.BooplandFeed?.pick(orders.length) ?? data.current,false,true);
  reduced.addEventListener('change',()=>{last=performance.now();render();run()});
  new ResizeObserver(resize).observe(scene);run();
})();
