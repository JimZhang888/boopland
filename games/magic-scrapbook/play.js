(() => {
  'use strict';
  // The shared loader owns the retry UI if a required script failed to load.
  if(!window.BooplandI18n||typeof Scene==='undefined'||!Scene)return;
  const $=id=>document.getElementById(id),lang=window.BooplandI18n,t=(k,v)=>lang.t('magic-scrapbook.'+k,v);
  const {W,H,levels,fresh,zOrder,transform,evaluate,normalize,clamp,lo,hi,make}=Scrap;
  const free=levels.length-1, board=$('board'),ctx=board.getContext('2d'),dialog=document.querySelector('dialog');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const icons={
    back:'M20 12H4L12 4M4 12l8 8',help:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0 M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14M12 17v.2',
    album:'M12 6Q7 3 2 5v14q5-2 10 1q5-3 10-1V5q-4-2-10 1Z M12 6v14M6 8l2 .4M16 8l2-.4M6 12l2 .5',
    trim:'M4 16a3 3 0 1 0 4 4a3 3 0 1 0 -4 -4M4 4a3 3 0 1 0 4 4a3 3 0 1 0 -4 -4M8 8l13 11M8 16L21 5',
    undo:'M9 4L3 10l6 6 M3 10q21-3 17 10Q18 15 13 15',
    reset:'M4 4v6h6 M4 10a8 8 0 1 1 1 7',rotate:'M14 3q6 1 7 8l-4-3M21 11l2-5M2 13l8-6 8 10-8 6Z',
    less:'M5 12h14',more:'M5 12h14M12 5v14',add:'M3 6Q3 3 6 3H18Q21 3 21 6V14L14 21H6Q3 21 3 18Z M14 21V14H21 M7 10H14 M10.5 6.5V13.5',
    idea:'M8.5 16C8 13 5 13 5 9a7 7 0 0 1 14 0c0 4-3 4-3.5 7ZM9 19h6m-5 3h4M9 8q0-2 3-2',
    close:'M5 5l14 14M19 5L5 19', heart:'M12 21C8 17 2 13 2 8a5.5 5.5 0 0 1 10-3a5.5 5.5 0 0 1 10 3q0 6-10 13Z'
  };
  for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[el.dataset.icon]+'"/></svg>';
  const key='boopland.magic-scrapbook.v1',copy=ps=>ps.map(p=>({...p}));
  let trimming=false;
  let index=0,l,ps,undo=[],sel=-1,result,drag=null,knob=null,finished=0,pop=0,mode='',chosen,advice='',stored=true;
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    levels: ['pages'],
    merge(next, other, before) {
      const id = e => e.n === free ? 'free:' + JSON.stringify(e.ps) :
        signature(e.n,e.ps,evaluate(levels[e.n],e.ps));
      const list = entries => (Array.isArray(entries) ? entries : [])
        .filter(e => Number.isInteger(e?.n) && valid(e.n,e.ps) &&
          (e.n === free || evaluate(levels[e.n],e.ps).ok));
      const current = new Set(next.collection.map(id));
      const prior = new Set(list(before.collection).map(id));
      const kept = list(other.collection).filter(e => !prior.has(id(e)) || current.has(id(e)));
      const seen = new Set(kept.map(id));
      for (const e of next.collection) {
        const key = id(e);
        if (!seen.has(key) && !prior.has(key)) kept.push(e);
      }
      next.collection = kept.slice(-200);
    }
  });
  let pages={},collection=[],isNew=false,dirty=true,raf=0,last=0;
  function valid(n,v) {
    const q=levels[n];
    return !!q&&Array.isArray(v)&&(q.free?v.length<=24:v.length===q.items.length)&&v.every((p,i)=>
      p&&typeof p.id==='string'&&Object.hasOwn(Paper.shapes,p.id)&&(q.free||q.items[i][0]===p.id)
      &&[p.x,p.y,p.s,p.a,p.z].every(Number.isFinite)&&p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H&&p.s>=lo&&p.s<=(q.limit||hi)
      &&(p.cut===undefined||p.z&&Array.isArray(p.cut)&&p.cut.length===3&&p.cut.every(Number.isFinite)
        &&Math.abs(Math.hypot(p.cut[0],p.cut[1])-1)<.001&&p.cut[2]>=0&&p.cut[2]<=180)
      &&p.z>=0&&p.z<100000&&Math.abs(p.a)<=360&&(p.z||JSON.stringify([p.x,p.y,p.a,p.s])===JSON.stringify([q.items[i]?.[1],q.items[i]?.[2],q.items[i]?.[3]||0,1])));
  }
  try{
    const saved=JSON.parse(tabSave.getItem(key));
    if(saved?.version===1){
      for(let i=0;i<=free;i++){
        const p=saved.pages?.[i];
        if(valid(i,p?.ps))pages[i]={ps:p.ps,undo:Array.isArray(p.undo)?p.undo.filter(u=>valid(i,u)).slice(-20):[]};
      }
      if(Number.isInteger(saved.index)&&pages[saved.index])index=saved.index;
      if(Array.isArray(saved.collection))collection=saved.collection.filter(e=>Number.isInteger(e?.n)&&valid(e.n,e.ps)&&(e.n===free||evaluate(levels[e.n],e.ps).ok)).slice(-200);
    }
  }catch{/* Private storage and older saves can safely start with a new page. */}
  function save(){
    pages[index]={ps:copy(ps),undo:undo.slice(-20)};
    try{tabSave.setItem(key,JSON.stringify({version:1,index,pages,collection}));stored=true;}
    catch{stored=false}
  }
  function signature(n,p,r){
    return n+'-'+r.used.map(i=>p[i].id).sort().join(',');
  }
  function enter(n) {
    if(drag)cancel();
    index=n;l=levels[n];
    ps=copy(pages[n]?.ps||fresh(l));
    undo=pages[n]?.undo.slice()||[];
    sel=-1;advice='';pop=0;finished=0;isNew=false;
    result=evaluate(l,ps);save();update();
  }
  function record(before){
    if(JSON.stringify(ps)===JSON.stringify(before))return;
    undo.push(before);if(undo.length>40)undo.shift();
  }
  function applied(){
    result=evaluate(l,ps);advice='';isNew=false;finished=0;
    if(result.ok){
      const id=signature(index,ps,result);
      if(!collection.some(e=>e.n===index&&signature(index,e.ps,evaluate(l,e.ps))===id)){
        collection.push({n:index,ps:copy(ps)});isNew=true;
      }
      finished=performance.now();sel=-1;
    }
    save();update();
  }
  function reset(){
    // Keep reset undoable, including the last free collage.
    const before=copy(ps); ps=fresh(l);record(before);sel=-1;applied();
  }
  function update(){
    dirty=true;
    const win=result.ok;
    if(sel<0||win)trimming=false;
    $('trim').hidden=sel<0||win;
    $('trim').setAttribute('aria-pressed',trimming);
    board.classList.toggle('trimming',trimming);
    $('count').textContent=new Set(collection.filter(e=>e.n<free).map(e=>e.n)).size+'/'+free;
    $('page').textContent=l.free?'✎':String(index+1).padStart(2,'0');
    $('goal').textContent=t(l.free?'studio':'goal'+index);
    $('hint').textContent=t(win?(!stored?'volatile':isNew?'new':'win'):advice||(l.free?ps.length?'handle':'blank':sel>=0?'handle':ps.some(p=>p.z)?'adjust':'cut'));
    if(trimming)$('hint').textContent=t('howTrim');
    $('edit').hidden=win;$('success').hidden=!win;
    $('next').textContent=t(index===free-1?'album':'next');
    $('backstep').disabled=$('undo').disabled=!undo.length;$('reset').disabled=!ps.some(p=>p.z);
    $('rotate').disabled=sel<0;
    $('less').disabled=sel<0||ps[sel].s<=lo;
    $('more').disabled=sel<0||ps[sel].s>=(l.limit||hi);
    $('reset').hidden=l.free;$('palette').hidden=$('keep').hidden=!l.free;
    $('suggest').hidden=l.free;$('keep').disabled=!ps.length;
    if(dialog.open)panel(mode);
    repaint();
  }
  function findKnob(p) {
    if(!p)return null;
    const hit=transform(p),shape=Paper.shapes[p.id],theta=Scrap.rad(p.a);
    // Keep the radial control on the page even at maximum scale.
    for(const off of [-.48,.48,Math.PI+.48,Math.PI-.48,-1.57,1.57]){
      const a=theta+off,r=Math.min(147,Math.max(62,(Math.abs(off)===1.57?shape.h:shape.w)*p.s+26));
      const x=clamp(p.x+r*Math.cos(a),21,W-21),y=clamp(p.y+r*Math.sin(a),21,H-21);
      if(Math.hypot(x-p.x,y-p.y)>45&&!hit(x,y))return {x,y};
    }
    return null;
  }
  function paint(now){
    raf=0;
    if(document.hidden||dialog.open)return;
    renderScene(now)
  }
  function renderScene(now,resizing=false){
    const motion=!reduced.matches,t=motion?now:850;
    const u=motion&&finished?clamp((now-finished)/(l.banks||l.boat?1710:920),0,1):1;
    const glint=motion&&pop&&now-pop<220?Math.sin(Math.max(0,(now-pop)/220)*Math.PI):0;
    if(pop&&!glint&&now-pop>=220){dirty=true;pop=0}
    if(dirty||drag||u<1||glint||now-last>50){
      ctx.setTransform(board.width/W,0,0,board.height/H,0,0);
      knob=trimming?null:drag?(drag.type==='size'?drag.point:null):findKnob(ps[sel]);
      Scene.render(ctx,l,ps,result,{t,sel,grabbing:!!drag&&drag.type!=='trace',trace:drag?.type==='trim'?[drag.start,drag.point]:drag?.type==='trace'?drag.points:undefined,knob,u,glint});
      last=now;dirty=false;
    }
    if(!resizing&&motion&&(!l.free||u<1||pop||drag))repaint();
  }
  function repaint(){if(!raf)raf=requestAnimationFrame(paint)}
  new ResizeObserver(()=>{
    const r=board.getBoundingClientRect(),factor=clamp(devicePixelRatio,1.5,3);
    const w=Math.round(r.width*factor),h=Math.round(r.height*factor);
    if(!w||!h||board.width===w&&board.height===h)return;
    board.width=w;board.height=h;dirty=true;
    if(l)renderScene(performance.now(),true);
  }).observe(board);
  const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
  function point(e){
    const r=board.getBoundingClientRect();
    return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
  }
  function pick(q) {
    const top=zOrder(ps).reverse(),hits=ps.map(transform);
    for(const r of [0,7,16])for(const i of top){
      for(let a=0;a<6.25;a+=Math.PI/6)
        if(hits[i](q.x+r*Math.cos(a),q.y+r*Math.sin(a)))return i;
      if(dist(q,ps[i])<16)return i;
    }
    return -1;
  }
  function lift(i){
    sel=i;ps[i].z=Math.max(0,...ps.map(p=>p.z))+1;
    pop=performance.now();advice='';
  }
  function cancel(){
    if(!drag)return;
    ps=drag.before;sel=drag.previous;drag=null;result=evaluate(l,ps);update();
  }
  // Keep a completed lasso from producing a compatibility mouse tap.
  board.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  board.addEventListener('pointerdown',e=>{
    if(drag||result.ok||e.button!==0||!e.isPrimary)return;
    board.setPointerCapture(e.pointerId);
    const q=point(e),resize=sel>=0&&knob&&dist(q,knob)<26,i=resize?sel:pick(q);
    drag={id:e.pointerId,start:q,before:copy(ps),previous:sel,type:resize?'size':i<0?'trace':'move',points:[q]};
    if(trimming){drag.type='trim';drag.point=q}
    else if(i>=0)lift(i);
    result=evaluate(l,ps);dirty=true;repaint();
  });
  function move(e) {
    if(drag?.id!==e.pointerId)return;
    const q=point(e),from=drag.start;
    if(drag.type==='trim'){
      drag.point=q;
      const cut=Scrap.trim(ps[sel],from,q);
      ps[sel]={...drag.before[sel]};
      if(cut)ps[sel].cut=cut;
      result=evaluate(l,ps);dirty=true;repaint();return;
    }
    if(drag.type!=='size'&&dist(q,drag.points.at(-1))>=3)drag.points.push(q);
    if(drag.type!=='trace'){
      const p=ps[sel],b=drag.before[sel];
      if(drag.type==='size'){
        drag.point=q;
        const arg=v=>Math.atan2(v.y-b.y,v.x-b.x);
        p.a=b.a+(arg(q)-arg(from))*180/Math.PI;
        const snap=Math.round(p.a/15)*15;
        if(Math.abs(p.a-snap)<3)p.a=snap;
        p.s=b.s*dist(q,b)/Math.max(1,dist(from,b));
      }else{
        p.x=b.x+q.x-from.x;p.y=b.y+q.y-from.y;
      }
      normalize(p,l);
      result=evaluate(l,ps);
    }
    dirty=true;repaint();
  }
  board.addEventListener('pointermove',move);
  function circled(points,pieces=ps){
    if(points.length<5)return -1;
    const d=new Path2D();
    for(const q of points)d.lineTo(q.x,q.y);
    d.closePath();
    const g=document.createElement('canvas').getContext('2d');
    let best=-1,score=.41;
    for(const i of zOrder(pieces)){
      const p=pieces[i],hit=transform(p);
      let total=0,count=0;
      for(let x=0;x<W;x+=6)for(let y=0;y<H;y+=6)if(hit(x,y)){
        total++; if(g.isPointInPath(d,x,y))count++;
      }
      const rank=count/total+(g.isPointInPath(d,p.x,p.y)?.19:0);
      if(rank>=score){best=i;score=rank}
    }
    return best;
  }
  board.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    move(e);
    const {points,start,type,before}=drag,q=point(e);
    drag=null;
    if(type==='trim'){
      trimming=false;record(before);applied();return;
    }
    // Starting a loop right on the dashed rim also counts, even though
    // the rim lies inside the enlarged touch target for a normal drag.
    const rim=type==='move'&&points.length>7&&dist(q,start)<55?circled(points,before):-1;
    if(rim!==-1){
      ps=copy(before);lift(rim);
    }else if(type==='trace'){
      const i=circled(points);
      if(i>=0)lift(i);
      else if(sel>=0&&points.length<=4&&dist(start,q)<14){
        lift(sel);ps[sel].x=q.x;ps[sel].y=q.y;normalize(ps[sel],l);
      }else{
        sel=-1;advice=points.length>4?'miss':'';update();return;
      }
    }
    // Magnetic paper edge on the introductory page. A fingertip often
    // lands on the banana belly, 20 logical pixels below its pivot.
    if(l.boat&&sel>=0&&Math.abs(ps[sel].y-378)<23&&Math.abs(ps[sel].x-210)<55) {
      const p=ps[sel],snap={...p,y:378};
      if(evaluate(l,[snap]).ok)Object.assign(p,snap);
    }
    pop=performance.now();record(before);applied();
  });
  for(const event of ['pointercancel','lostpointercapture'])board.addEventListener(event,e=>{if(drag?.id===e.pointerId)cancel()});
  function tweak(f){
    if(sel<0||result.ok||drag)return;
    const before=copy(ps);f(ps[sel]);normalize(ps[sel],l);record(before);applied();
  }
  $('trim').onclick=()=>{if(!drag&&sel>=0){trimming=!trimming;update()}};
  $('rotate').onclick=()=>tweak(p=>p.a+=15);
  $('less').onclick=()=>tweak(p=>p.s-=.12);
  $('more').onclick=()=>tweak(p=>p.s+=.12);
  $('backstep').onclick=$('undo').onclick=()=>{
    cancel();if(!undo.length)return;
    ps=undo.pop();sel=-1;
    // Restore a snapshot without celebrating or collecting the same win again.
    result=evaluate(l,ps);finished=0;isNew=false;advice='';save();update();
  };
  $('reset').onclick=$('again').onclick=()=>{cancel();reset()};
  $('next').onclick=()=>index===free-1?panel('album'):enter(index+1);
  $('suggest').onclick=()=>{advice='tip'+index;update()};
  $('album').onclick=()=>panel('album');
  $('help').onclick=()=>panel('help');
  $('palette').onclick=()=>panel('add');
  $('keep').onclick=()=>{
    if(drag)return;
    if(!collection.some(e=>e.n===free&&JSON.stringify(e.ps)===JSON.stringify(ps))){
      if(collection.filter(e=>e.n===free).length>=30){panel('collection');return}
      collection.push({n:free,ps:copy(ps)});save();
    }
    advice=stored?'saved':'volatile';update();
  };
  $('close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{dirty=true;repaint()});
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
  const content=$('content');
  function el(tag,parent,text,css){
    const item=document.createElement(tag);if(text)item.textContent=text;if(css)item.className=css;
    parent.appendChild(item);return item;
  }
  function button(parent,label,fn,css='action'){
    const b=el('button',parent,label,css);b.onclick=fn;return b;
  }
  function preview(parent,n,p,width){
    const b=el('canvas',parent);b.width=width;b.height=Math.round(width*H/W);
    const g=b.getContext('2d');g.scale(width/W,width/W);
    Scene.render(g,levels[n],p,evaluate(levels[n],p),{clean:true});
  }
  function panel(k){
    cancel();mode=k;
    $('heading').textContent=t(k);content.replaceChildren();
    if(k==='help'){
      for(const id of ['how','how2','how3','howTrim'])el('p',content,t(id));
      button(content,t('album'),()=>panel('album'));
    }else if(k==='album'){
      const grid=el('div',content,'','grid');
      for(let i=0;i<free;i++){
        const saved=collection.filter(e=>e.n===i),done=saved.length>0;
        const b=button(grid,'',()=>{enter(i);dialog.close()},'thumb'+(done?' done':'')+(i===index?' current':''));
        b.setAttribute('aria-label',(i+1)+' '+t('goal'+i));
        preview(b,i,saved.at(-1)?.ps||fresh(levels[i]),166);
        el('strong',b,(i+1)+(done?' ✓':''));
      }
      const row=el('div',content,'','row');
      button(row,t('studio'),()=>{enter(free);dialog.close();if(!ps.length)panel('add')},'action primary');
      button(row,t('collection')+' · '+collection.length,()=>panel('collection'));
    }else if(k==='add'){
      const grid=el('div',content,'','grid picks');
      for(const id of Object.keys(Paper.shapes)){
        const b=button(grid,'',()=>{
          if(ps.length>=24)return;
          const before=copy(ps),p=make(id,205+Math.random()*24,210+Math.random()*40);
          ps.push(p);lift(ps.length-1);record(before);dialog.close();applied();
        },'thumb');
        b.setAttribute('aria-label',t(id));b.disabled=ps.length>=24;
        const ic=el('canvas',b);ic.width=245;ic.height=145;
        const s=Paper.shapes[id],p=make(id,122,72);p.s=Math.min(106/s.w,61/s.h,1.2);
        Paper.on(ic.getContext('2d'),()=>Scene.sticker(p,false,false,0,true));
      }
      if(ps.length>=24)el('p',content,t('full'));
      button(content,t('reset'),()=>{dialog.close();reset()}).disabled=!ps.length;
    }else if(k==='collection'){
      button(content,t('album'),()=>panel('album'));
      if(!collection.length)el('p',content,t('empty'));
      if(collection.filter(e=>e.n===free).length>=30)el('p',content,t('max'));
      const grid=el('div',content,'','grid picks');
      for(const e of collection.slice().reverse()){
        const b=button(grid,'',()=>{chosen=e;panel('view')},'thumb saved');
        preview(b,e.n,e.ps,240);el('span',b,e.n===free?'✎':String(e.n+1));
        b.setAttribute('aria-label',t('view')+' '+(collection.indexOf(e)+1));
      }
    }else if(k==='view'){
      preview(content,chosen.n,chosen.ps,764);
      const row=el('div',content,'','row');
      button(row,t('collection'),()=>panel('collection'));
      if(chosen.n===free){
        button(row,t('studio'),()=>{
          dialog.close();enter(free);
          const before=copy(ps);ps=copy(chosen.ps);record(before);applied();
        },'action primary');
        button(content,t('remove'),()=>{
          collection=collection.filter(v=>v!==chosen);save();panel('collection');
        });
      }
      else button(row,t('again'),()=>{enter(chosen.n);dialog.close();reset()},'action primary');
    }
    if(!stored)el('p',content,t('volatile'));
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  window.addEventListener('boopland:languagechange',update);
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancel();cancelAnimationFrame(raf);raf=0}
    else{dirty=true;repaint()}
  });
  window.addEventListener('pagehide',cancel);
  window.addEventListener('keydown',e=>{
    if(dialog.open||drag||e.altKey)return;
    if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();$('undo').click();return}
    if(sel<0||e.ctrlKey||e.metaKey)return;
    if(e.code==='KeyC'&&!e.repeat){$('trim').click();return}
    if(trimming&&e.key.startsWith('Arrow')){
      e.preventDefault();
      const p=ps[sel],a=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),
        b=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
      const cut=Scrap.trim(p,{x:p.x+12*a+40*b,y:p.y+12*b-40*a},{x:p.x+12*a-40*b,y:p.y+12*b+40*a});
      trimming=false;
      if(cut)tweak(p=>p.cut=cut);
      else update();
      return;
    }
    const step=e.shiftKey?12:3;
    const keys={ArrowUp:p=>p.y-=step,ArrowDown:p=>p.y+=step,ArrowLeft:p=>p.x-=step,ArrowRight:p=>p.x+=step,r:p=>p.a+=15,'+':p=>p.s+=.12,'-':p=>p.s-=.12};
    if(Object.hasOwn(keys,e.key)){e.preventDefault();tweak(keys[e.key])}
  });
  enter(window.BooplandFeed?.pick(free) ?? index);
})();
