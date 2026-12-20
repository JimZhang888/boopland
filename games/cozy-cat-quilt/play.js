(() => {
  'use strict';
  // Keep the loader's retry screen in control if an earlier download failed.
  if (!window.BooplandI18n || typeof Quilt==='undefined' || typeof BedtimeArt==='undefined' ||
      BooplandI18n.t('cozy-cat-quilt.title')==='cozy-cat-quilt.title') return;
  const $=id=>document.getElementById(id);
  const Q=Quilt, t=(key,values)=>BooplandI18n.t('cozy-cat-quilt.'+key,values);
  const bed=$('bed'), ctx=bed.getContext('2d'), modal=$('modal'), content=$('content');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland:cozy-cat-quilt:v1';
  let level, sheet, stats, grips, gesture, undo=[], pulls=0, won=false, saved=true;
  let suggestion=null, warmedAt=[];
  let page=null, frame=0, last=0, seconds=0, dirty=true, startedAt=0;
  // Fractional coordinates preserve edge cases across restarts. Album entries
  // use the same pose, pattern seed and drape as the final print.
  function pack(points){return points.flatMap(p=>[p.x,p.y]);}
  function unpack(grid) {
    if(!Array.isArray(grid)||grid.length!==Q.count*2||
       !grid.every((v,i)=>Number.isFinite(v)&&v>=(i%2?90:25)&&v<=(i%2?689:616))) return null;
    return Array.from({length:Q.count},(_,i)=>({x:grid[i*2],y:grid[i*2+1]}));
  }
  const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<1e8;
  function read(){
    try {
      const data=JSON.parse(localStorage.getItem(key));
      if(data?.v===1 && Array.isArray(data.photos)) {
        const photos=data.photos.filter(p=>valid(p?.id)&&valid(p.pulls)&&valid(p.best)&&unpack(p.grid));
        return {photos,current:data.current,frontier:valid(data.frontier)?data.frontier:0};
      }
    } catch { /* Storage is optional. */ }
    return {photos:[],frontier:0};
  }
  const book=read();
  function save(){
    try {
      const current={id:level.id,grid:pack(sheet),pulls,won};
      localStorage.setItem(key,JSON.stringify({v:1,current,photos:book.photos,frontier:book.frontier}));
      saved=true;
    } catch {saved=false;}
  }
  function check(){
    const poly=Q.outline(sheet);
    const previous=stats;
    stats=level.cats.map(c=>Q.coverage(c,poly));
    if(gesture) stats.forEach((s,i)=>{
      if(s.warm&&!previous[i].warm)warmedAt[i]=seconds;
    });
    suggestion=null;
    grips=Q.grips(level,sheet,stats);
    dirty=true;
  }
  function openNight(id,record) {
    abort();
    for(const animation of bed.getAnimations())animation.cancel();
    level=Q.level(id);sheet=unpack(record?.grid)||level.rest;
    pulls=valid(record?.pulls)?record.pulls:0;
    check();won=!!record?.won&&stats.every(s=>s.warm);
    undo=[];warmedAt=[];startedAt=seconds;
    save();label();paint();
  }
  function finish() {
    won=true;
    const id=level.id;
    book.frontier=Math.max(book.frontier,id+1);
    const prev=book.photos.find(p=>p.id===id);
    const photo=prev?.starred ? prev : {id,pulls,grid:pack(sheet)};
    photo.best=Math.min(pulls,prev?.best??Infinity);
    book.photos=book.photos.filter(p=>p.id!==id).concat(photo).sort((a,b)=>a.id-b.id);
  }
  function label() {
    const n=level.cats.length, x=stats.filter(s=>s.warm).length;
    document.querySelector('main').classList.toggle('won',won);
    $('count').textContent=t('count',{x,n});
    $('night').textContent=t('night',{n:level.id+1});
    $('hint').removeAttribute('data-release');
    $('goodnight').hidden=!won;
    $('goodnight').textContent=t('done');
    if (won) {
      const kept=book.photos.some(p=>p.id===level.id && p.starred);
      const message=!saved?'lost':kept?'retained':pulls===1?'photoOne':'photo';
      $('hint').textContent=t(message,{x:pulls});
    } else {
      $('hint').textContent=t(!level.id&&!pulls?'start':grips.length?'paw':pulls>=3?'tip':'pull');
    }
    $('undo').hidden=won;
    $('undo').disabled=!undo.length;
    $('next').hidden=!won;
    $('next').firstElementChild.textContent=t(level.id+1>=Q.nights?'extra':'next');
  }
  function hint() {
    if (gesture||won) return null;
    if(!pulls&&!level.id)return {k:Q.N,to:Q.local(level.cats[1],53,20)};
    if(seconds-startedAt<6&&!reduced.matches)return null;
    suggestion??=Q.suggest(level,sheet,stats,grips,radius())||false;
    return suggestion;
  }
  function paint(){
    const pins=gesture?gesture.fixed:grips;
    BedtimeArt.render(ctx,level,sheet,stats,pins,reduced.matches||won?0:seconds,gesture?.k,hint(),won,warmedAt);
    dirty=false;
  }
  function fit(){
    suggestion=null;
    const stage=$('stage'), size=Math.min(stage.clientWidth/640,stage.clientHeight/740);
    bed.style.width=640*size+'px';bed.style.height=740*size+'px';
    const ratio=Q.clamp(size*devicePixelRatio,1,2);
    bed.width=Math.round(640*ratio);bed.height=Math.round(740*ratio);
    ctx.setTransform(bed.width/640,0,0,bed.height/740,0,0);
    paint();
  }
  function loop(now) {
    frame=0;
    if(document.hidden||modal.open) return;
    const elapsed=now-last;
    if(dirty||elapsed>40) {
      seconds+=Math.min(elapsed,80)/1000;last=now;
      if(dirty||(!won&&!reduced.matches))paint();
    }
    if(!won&&!reduced.matches)frame=requestAnimationFrame(loop);
  }
  function invalidate(){
    dirty=true;
    if(!frame)frame=requestAnimationFrame(loop);
  }
  const radius=()=>Q.clamp(24*640/bed.clientWidth,36,63);
  function pointer(e) {
    const b=bed.getBoundingClientRect();
    return {x:(e.clientX-b.left)*640/b.width,y:(e.clientY-b.top)*740/b.height};
  }
  bed.addEventListener('pointerdown',e=>{
    if(gesture||won||modal.open||e.button!==0)return;
    const p=pointer(e);
    const grab=Q.grabAt(sheet,grips,p,radius());
    if(!grab)return;
    gesture={id:e.pointerId,...grab,p,start:sheet,moved:false};
    bed.setPointerCapture(e.pointerId);
    invalidate();
  });
  function move(e) {
    if(e.pointerId!==gesture?.id)return;
    const {k,p,start,fixed}=gesture,q=pointer(e);
    if(Q.dist(p,q)<4&&!gesture.moved)return;
    gesture.moved=true;
    const dx=Q.clamp(q.x-p.x,34-start[k].x,606-start[k].x);
    const dy=Q.clamp(q.y-p.y,102-start[k].y,679-start[k].y);
    sheet=Q.drag(level,start,k,dx,dy,fixed.map(g=>g.k));
    check();invalidate();
    const x=stats.filter(s=>s.warm).length;
    const value=t('count',{x,n:stats.length});
    if($('count').textContent!==value) {
      $('count').textContent=value;
      if(x===stats.length)$('hint').dataset.release=t('release');
      else $('hint').removeAttribute('data-release');
    }
  }
  bed.addEventListener('pointermove',move);
  bed.addEventListener('pointerup',e=>{
    if(e.pointerId!==gesture?.id)return;
    move(e);
    const {start,moved}=gesture;
    gesture=null;startedAt=seconds;
    if(moved){
      undo.push(start);
      if(undo.length>80)undo.shift();
      pulls++;
      if(stats.every(s=>s.warm))finish();
      save();
    }
    label();invalidate();
    if(won&&!reduced.matches) {
      bed.animate([
        {transform:'scale(1)',filter:'brightness(1)'},
        {transform:'scale(.99)',filter:'brightness(1.16)',offset:.24},
        {transform:'rotate(-1.6deg) scale(.93)',filter:'brightness(1)'}
      ],{duration:490,easing:'ease-out'});
    }
  });
  function abort(e) {
    if(!gesture||e?.pointerId!=null&&gesture.id!==e.pointerId)return;
    const {start,id}=gesture;warmedAt=[];
    gesture=null;sheet=start;
    if(bed.hasPointerCapture(id))bed.releasePointerCapture(id);
    check();label();invalidate();
  }
  bed.addEventListener('lostpointercapture',abort);
  bed.addEventListener('pointercancel',abort);
  bed.addEventListener('contextmenu',e=>e.preventDefault());
  $('undo').onclick=()=>{
    abort();if(won||!undo.length)return;
    sheet=undo.pop();pulls--;startedAt=seconds;
    check();label();save();invalidate();
  };
  function start(id){openNight(id);invalidate();}
  $('reset').onclick=()=>start(level.id);
  $('next').onclick=()=>start(level.id+1);
  function element(tag,text,parent=content) {
    const el=document.createElement(tag);
    if(text!=null)el.textContent=text;
    parent.appendChild(el);return el;
  }
  function action(name,callback,parent=content) {
    const b=element('button',t(name),parent);
    b.className='wide';b.onclick=callback;return b;
  }
  function print(photo,scale) {
    const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
    canvas.width=640*scale;canvas.height=740*scale;g.scale(scale,scale);
    const l=Q.level(photo.id),s=unpack(photo.grid),status=l.cats.map(()=>({warm:true}));
    BedtimeArt.render(g,l,s,status,Q.grips(l,s,status),0,null,null,true);
    return canvas;
  }
  function dialog(name,photo) {
    abort();
    page={name,photo};
    $('heading').textContent=photo?t('night',{n:photo.id+1}):t(name);
    content.replaceChildren();
    if(name==='help'){
      ['how','pull','paw','guide'].forEach((key,i)=>{
        const p=element('p');p.className='rule';
        element('b',i+1,p);p.append(t(key));
      });
      action('resume',()=>modal.close());
    } else if(photo) {
      const poster=print(photo,1.5);
      poster.id='picture';content.append(poster);
      element('p',t(photo.best===1?'bestOne':'best',{x:photo.best}));
      const buttons=element('div');buttons.id='actions';
      action('album',()=>dialog('album'),buttons);
      const heart=element('button',null,buttons);
      heart.className='round heart';
      function updateHeart(){
        heart.setAttribute('aria-pressed',String(!!photo.starred));
        heart.title=t(photo.starred?'unkeep':'keep');
        heart.setAttribute('aria-label',heart.title);
        heart.textContent=photo.starred?'♥':'♡';
      }
      updateHeart();
      heart.onclick=()=>{photo.starred=!photo.starred;updateHeart();save();label();};
      action('again',()=>{modal.close();start(photo.id);},buttons);
    } else {
      if(!book.photos.length)element('p',t('empty'));
      if(book.frontier>level.id+(won?1:0))action('resume',()=>{modal.close();start(book.frontier);});
      const grid=element('div');grid.id='photos';
      const sorted=book.photos.slice().sort((a,b)=>Number(!!b.starred)-Number(!!a.starred));
      let shown=0;
      function appendBatch(){
        for(const p of sorted.slice(shown,shown+12)) {
          const b=element('button',null,grid);
          b.setAttribute('aria-label',t('watch')+' · '+t('night',{n:p.id+1}));
          b.append(print(p,.375));element('span',(p.starred?'♥ ':'')+t('night',{n:p.id+1}),b);
          b.onclick=()=>dialog('watch',p);
        }
        shown+=12;
        if(shown<sorted.length){
          const more=action('more',()=>{more.remove();appendBatch();});
        }
      }
      appendBatch();
    }
    if(!modal.open)modal.showModal();
    content.scrollTop=0;
    $('close').focus();
  }
  $('help').onclick=()=>dialog('help');
  $('album').onclick=()=>dialog('album');
  $('close').onclick=()=>modal.close();
  modal.addEventListener('close',()=>{page=null;invalidate();});
  modal.onclick=e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))modal.close();
  };
  // Fixed paper grain is independent of the animation frames.
  const tile=document.createElement('canvas');tile.width=tile.height=180;
  const tc=tile.getContext('2d'),grain=tc.createImageData(180,180);
  let seed=139;
  for(let i=0;i<grain.data.length;i+=4) {
    seed=Math.imul(seed,48271)>>>0;
    grain.data[i]=grain.data[i+1]=grain.data[i+2]=seed%183+73;
    grain.data[i+3]=255;
  }
  tc.putImageData(grain,0,0);
  document.documentElement.style.setProperty('--texture','url('+tile.toDataURL()+')');
  openNight(valid(book.current?.id)?book.current.id:0,book.current);
  fit();invalidate();
  new ResizeObserver(()=>{abort();fit();}).observe($('stage'));
  window.addEventListener('boopland:languagechange',()=>{
    abort();label();if(modal.open&&page)dialog(page.name,page.photo);
  });
  window.addEventListener('blur',abort);
  window.addEventListener('pagehide',abort);
  window.addEventListener('pageshow',invalidate);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)abort();else invalidate();
  });
  reduced.addEventListener('change',invalidate);
})();
