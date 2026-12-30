'use strict';
(()=>{
  const $=s=>document.querySelector(s), tools=[...document.querySelectorAll('.tools button')];
  const t=(key,v)=>BooplandI18n.t('cat-portrait.'+key,v);
  const canvas=$('canvas'), paint=illustrator(canvas), foot=$('footer'), content=$('#content');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({scores:{best:'max'}});
  const key='boopland:cat-portrait:v1', albumKey=key+':prints', capacity=24;
  const fmt=i=>String(i+1).padStart(2,'0');
  const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  const exists=n=>integer(n,23);
  const unsaved=new Set();
  let damaged=false;
  function read(k,fallback) {
    let raw;
    try{raw=(window.BooplandFeed?.storage ?? (k===key?localProgress:(window.BooplandStorage??localStorage))).getItem(k)}catch{unsaved.add(k)}
    if(raw!==null&&raw!==undefined){
      try{return JSON.parse(raw)}catch{damaged=true}
    }
    return fallback;
  }
  function store(k,value) {
    try{
      const text=JSON.stringify(value);
      (window.BooplandFeed?.storage ?? (k===key?localProgress:(window.BooplandStorage??localStorage))).setItem(k,text);
      unsaved.delete(k);
      if(k===albumKey)lastPrints=text;
      return true;
    }
    catch{unsaved.add(k);return false}
  }
  const data=read(key,{level:0,best:[]});
  if(!exists(data?.level)||!Array.isArray(data?.best))damaged=true;
  const best=Studio.jobs.map((_,i)=>{
    const n=data?.best?.[i];
    if(n!==undefined&&!integer(n,3))damaged=true;
    return integer(n,3)?n:0;
  });
  // A corrupted photo can be skipped independently of the progress file.
  function checksum({src,level,score,stars,id}) {
    const s=[id,level,score,stars,src].join('|');
    let h=2166136261;
    for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
    return h>>>0;
  }
  // The album is separate from challenge progress. Refresh it before every
  // edit so a stale tab can neither remove new prints nor restore old ones.
  const album=[];
  let lastPrints;
  function syncAlbum() {
    let text;
    try{text=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(albumKey)}catch{unsaved.add(albumKey);return}
    if(text===lastPrints)return;
    lastPrints=text;
    unsaved.delete(albumKey);
    let raw;
    try{raw=text===null?[]:JSON.parse(text)}catch{damaged=true;return}
    album.length=0;
    if(Array.isArray(raw)) {
      for(const p of raw) {
        if(album.length<capacity&&exists(p?.level)&&integer(p.score,100)&&integer(p.stars,3)
          &&Number.isSafeInteger(p.id)&&!album.some(a=>a.id===p.id)&&typeof p.src==='string'
          &&p.src.length<800000&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(p.src)&&checksum(p)===p.hash)
          album.push(p);
        else damaged=true;
      }
    } else damaged=true;
  }
  syncAlbum();
  let run,frame,tick=0,then=0,raf,dialog='',result=null,selected,originFocus,flash,tip='';
  function persist(){store(key,{level:run.job.level,best})}
  function begin(level,save=true) {
    run=Studio.start(level);
    result=frame=null;tick=then=0;
    flash=null;$('#prop').replaceChildren();
    if(save)persist();
    $('#guides').replaceChildren(...run.job.cats.map(cat=>{
      const b=document.createElement('div');b.className='bubble';
      b.style.left=cat.seat[0]/9+'%';
      b.style.top=(run.job.cats.length<4? (run.job.cats.length===2?14:21) : cat.i<2?7.4:50.5)+'%';
      return b;
    }));
    hide();localize();render()
  }
  function localize() {
    $('#book span').textContent=t('job')+' '+fmt(run.job.level)+' / 24';
    $('#close').ariaLabel=t(dialog==='result'?'again':'close');
    tip='';
    if(frame)hud();
  }
  function guide(p,b){
    const {cat,status,progress}=p;
    b.style.setProperty('--bar',progress);
    if(b.dataset.state===status&&b.classList.contains('locked')===!!p.locked)return;
    b.classList.toggle('locked',!!p.locked);
    b.dataset.state=status;
    const good=status==='ready'||status==='gold';
    b.replaceChildren();
    if(good)b.textContent=(p.locked?'Ⅱ ':'')+(status==='gold'?'★':'✓');
    else {
      for(const n of cat.likes)b.append(tools[n].firstElementChild.cloneNode());
      if(cat.sleepy||cat.fast) {
        const flag=document.createElement('em');flag.textContent=cat.sleepy?'Z':'!';b.append(flag)
      }
    }
  }
  function put(el,text){if(el.textContent!==text)el.textContent=text}
  function hud() {
    const {level,time,poses,good,total,gold,count,win}=frame;
    const left=run.job.limit-time;
    put($('#time'),left.toFixed(1)+' s');
    $('.timer').classList.toggle('low',left<4);
    put($('#focused'),'✓ '+good+'/'+total);
    put($('#gold'),'★ '+gold+'/'+total);
    put($('#moves'),t('moves')+' '+count+'/'+run.job.min);
    if(flash!=null){
      const el=$('#prop');
      const prop=Studio.prop(run,flash,time-run.last[flash]);
      el.style.opacity=prop.opacity;
      el.style.left=(reduce.matches?50:prop.x/9)+'%';
      el.style.top=prop.y/6.6+'%';
      el.style.transform='translate(-50%,-50%) rotate('+(reduce.matches?0:prop.angle)+'deg)';
      if(!prop.opacity){el.replaceChildren();flash=null}
    }
    const bubbles=$('#guides').children;
    poses.forEach((p,i)=>guide(p,bubbles[i]));
    tools.forEach((b,n)=>{
      const cool=Studio.clamp(1-(time-run.last[n])/.65);
      b.style.setProperty('--cool',cool*100+'%');b.disabled=cool>0;
    });
    $('#snap').classList.toggle('go',win);
    let next=win?(gold===total?'perfect':'now'):!count?(level<12&&run.job.cats.some(c=>c.fast)?'fast':['start','slow','fast','dual'][Math.floor(level/6)]):
      !run.hold&&good?'pose':
      poses.some(p=>p.status==='idle'&&!run.cues[p.cat.i])?'match':
      poses.some(p=>p.status==='turn')?'wait':'reset';
    $('#frame').classList.toggle('canHold',!!good&&!run.hold);
    if(next!==tip){tip=next;put($('#hint'),t(next))}
  }
  function render(){
    frame=Studio.frame(run,tick);paint(frame);hud();
  }
  let idle=0;
  function wake(){
    clearTimeout(idle);
    if(!raf&&!dialog&&!document.hidden)raf=requestAnimationFrame(loop);
  }
  reduce.addEventListener('change',()=>{if(run){render();wake()}});
  function loop(now){
    raf=0;
    if(dialog||document.hidden)return;
    const dt=then?Math.min(.1,Math.max(0,(now-then)/1000)):0;
    then=now;
    if(run.count)run.time=Math.min(run.time+dt,run.job.limit);
    tick+=dt;
    if(run.count||!reduce.matches)render();
    if(run.time>=run.job.limit){shoot(true);return}
    if(run.count)wake();else if(!reduce.matches)idle=setTimeout(wake,28);
  }
  function lure(n) {
    if(dialog||!Studio.use(run,n))return;
    if(run.count===1)then=performance.now();
    wake();flash=n;
    $('#prop').replaceChildren(tools[n].firstElementChild.cloneNode());
    render();
  }
  function shoot(auto=false){
    if(dialog)return;
    // Take the exact last presented frame. No extra clock step at shutter release.
    const {level,score,stars}=frame;
    const src=canvas.toDataURL('image/webp',.81);
    const photo={src,level,score,stars,id:Date.now()};
    photo.hash=checksum(photo);
    result={...frame,auto,photo};
    best[level]=Math.max(best[level],stars);
    persist();show('result');
    if(!reduce.matches)$('article').animate([{opacity:.4,transform:'scale(.96)'},{}],{duration:180});
  }
  const saved=()=>result&&album.some(p=>p.id===result.photo.id&&p.hash===result.photo.hash);
  function savePhoto() {
    syncAlbum();
    if(saved()||album.length>=capacity){show('result');return}
    while(album.some(p=>p.id===result.photo.id))result.photo.id++;
    result.photo.hash=checksum(result.photo);
    album.unshift(result.photo);store(albumKey,album);show('result')
  }
  function hide(){
    dialog='';$('#veil').hidden=true;$('main').inert=false;
    if(overlayFocus())originFocus?.focus({preventScroll:true});
    then=0;
    wake()
  }
  function overlayFocus(){return $('#veil').contains(document.activeElement)}
  function add(parent,name,text,cls='') {
    const el=document.createElement(name);el.textContent=text;el.className=cls;parent.append(el);return el;
  }
  function button(parent,text,fn,cls=''){
    const b=add(parent,'button',text,cls);b.onclick=fn;return b;
  }
  const action=(k,fn,main=false)=>button(foot,t(k),fn,main?'primary':'');
  const para=(text,cls)=>add(content,'p',text,cls);
  function print(photo){
    const im=add(content,'img','','print');im.alt=t('job')+' '+fmt(photo.level);im.src=photo.src;
    para(fmt(photo.level)+'　·　'+photo.score+'/100　'+'★'.repeat(photo.stars)+'☆'.repeat(3-photo.stars),'badge');
  }
  function download(photo){
    const a=add(foot,'a',t('download'));a.href=photo.src;
    a.download='portrait-'+fmt(photo.level)+'-'+photo.id+'.'+photo.src.split(/[;/]/)[1]
  }
  function close(){
    if(dialog==='result'){begin(run.job.level);return}
    if(dialog==='delete'){show('photo');return}
    if(dialog==='photo'){show('album');return}
    if(result){show('result');return}
    hide();
  }
  function show(name) {
    cancelAnimationFrame(raf);raf=0;
    if(!dialog)originFocus=document.activeElement;
    if(name==='album'||name==='result')syncAlbum();
    dialog=name;
    $('main').inert=true;$('#veil').hidden=false;
    content.replaceChildren();content.className='';foot.replaceChildren();
    $('#close').ariaLabel=t(name==='result'?'again':'close');
    let title=t(name);
    const {level}=run.job;
    if(name==='result'){
      const {photo,win,auto,gold,good,total,count,poses}=result;
      title=t(win?(level===23&&best.every(Boolean)?'done':photo.stars===3?'perfect':'win'):'funny');
      print(photo);
      if(auto)para(t('auto'));
      if(!win) {
        const reasons=[...new Set(poses.map(p=>p.status).filter(s=>s!=='gold'&&s!=='ready'))];
        para(reasons.map(s=>t(s)).join(' · '),'warn');
      }
      para('✓ '+good+'/'+total+'　 ★ '+gold+'/'+total+'　 '+t('moves')+' '+count+'/'+run.job.min);
      para(t(win?'stars':'score'));
      if(album.length===capacity&&!saved())para(t('full'),'warn');
      action('again',()=>begin(level),!win);
      if(saved()||album.length===capacity)button(foot,(saved()?'✓ ':'')+t('album'),()=>show('album'));
      else action('keep',savePhoto);
      download(photo);
      if(win)action(level===23?'jobs':'next',()=>level===23?show('jobs'):begin(level+1),true);
    } else if(name==='jobs'){
      title+='　★ '+best.reduce((a,b)=>a+b,0)+'/72';
      content.className='grid';
      best.forEach((n,i)=>{
        const b=button(content,fmt(i),()=>begin(i),i===level?'current':'');
        add(b,'small','★'.repeat(n)+'☆'.repeat(3-n));
      });
    } else if(name==='album'){
      title+='　'+album.length+'/'+capacity;
      if(!album.length)para(t('empty'));
      else {
        content.className='shelf';
        for(const p of album){
          const b=button(content,'',()=>{selected=p;show('photo')});
          const im=add(b,'img','');im.alt=t('job')+' '+fmt(p.level);im.src=p.src;
          add(b,'small',fmt(p.level)+' · '+p.score+'/100');
        }
      }
    } else if(name==='photo'||name==='delete'){
      print(selected);
      if(name==='photo'){
        action('delete',()=>show('delete'));download(selected);
      }else{
        para(t('confirm'));
        action('cancel',close,true);
        action('remove',()=>{
          syncAlbum();
          const i=album.findIndex(p=>p.id===selected.id&&p.hash===selected.hash);
          if(i>=0)album.splice(i,1);
          store(albumKey,album);show('album')
        });
      }
    } else if(name==='help'){
      content.className='help';
      for(const k of ['how','times','poseHelp','slow','fast','dual','score','stars','keys'])para(t(k));
    } else if(name==='pause'){
      para(t('job')+' '+fmt(level)+'　·　'+$('#time').textContent);
      action('again',()=>begin(level))
    }
    if(!['result','delete'].includes(name))action(name==='pause'?'resume':'close',close,true);
    if(unsaved.size||damaged){
      const warn=add(foot,'small',t(unsaved.size?'offline':'damage'));
      warn.style.cssText='text-align:center;width:100%;color:#9c492b';
    }
    $('#heading').textContent=title;
    content.scrollTop=0;
    $('#close').focus({preventScroll:true})
  }
  function hold(i){
    if(!dialog&&Studio.hold(run,i,tick))render();
  }
  $('#frame').onclick=e=>{
    const rect=canvas.getBoundingClientRect(), bubble=e.target.closest('.bubble');
    if(bubble){hold([...$('#guides').children].indexOf(bubble));return}
    const x=(e.clientX-rect.left)*900/rect.width,y=(e.clientY-rect.top)*660/rect.height;
    const cat=run.job.cats.find(({seat:[cx,cy,s]})=>Math.abs(cx-x)<107*s&&y<=cy&&y>cy-240*s);
    if(cat)hold(cat.i);
  };
  tools.forEach((b,n)=>b.onclick=()=>lure(n));
  $('#snap').onclick=()=>shoot();
  $('#book').onclick=()=>show('jobs');
  $('#retry').onclick=()=>begin(run.job.level);
  $('#close').onclick=close;
  for(const id of ['help','pause','album'])$('#'+id).onclick=()=>show(id);
  addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Escape'){if(dialog)close();else show('pause');return}
    if(dialog)return;
    if(/^Key[A-E]$/.test(e.code))hold(e.code.charCodeAt(3)-65);
    if(['1','2','3'].includes(e.key)){
      lure(+e.key-1);
      if(e.target.closest?.('button,a'))$('#snap').focus({preventScroll:true});
    }
    if(e.code==='Space'&&!e.target.closest?.('button,a')){e.preventDefault();shoot()}
  });
  function pause(){if(!dialog&&run.count)show('pause');then=0}
  addEventListener('pagehide',pause);
  addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)pause();
    else if(!dialog){then=0;wake()}
  });
  addEventListener('boopland:languagechange',()=>{localize();if(dialog)show(dialog)});
  begin(window.BooplandFeed?.pick(24) ?? (exists(data?.level)?data.level:0),false);
})();
