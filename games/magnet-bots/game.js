(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const E=MagnetRail, levels=MagnetLevels.concat(MagnetDelay), art=MagnetBoard(document.querySelector('canvas'));
  const t=(name,n)=>BooplandI18n.t('mb.'+name,{n});
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other){
      if(!Array.isArray(other.records))return;
      for(let i=0;i<levels.length;i++){
        const path=other.records[i],out=valid(levels[i],path);
        if(out?.end!=='win')continue;
        const own=next.records[i];
        if(!own||out.flips<own.filter(v=>v>=0).length)next.records[i]=path;
      }
    }
  });
  const dialog=document.querySelector('dialog'),key='boopland:magnet-bots:1';
  const icons={
    back:'M21 12H3m8-8-8 8 8 8',help:'M8 8a4 4 0 1 1 6 3.5q-2 1-2 3m0 4h.1 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
    pause:'M6 4h3v16H6zM15 4h3v16h-3z',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    medal:'M5 12 3 21l5-2 3 3 1-7 2 7 3-3 4 2-2-9M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0M14 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    star:'M12 2l3.2 6.3 7 1-5.1 5 1.2 7L12 18l-6.3 3.3 1.2-7-5.1-5 7-1z',
    glide:'M4 5l7 7-7 7m9-14 7 7-7 7',undo:'M9 4 2 10l7 6M3 10h11q7 0 7 9',
    reset:'M4 3v6h6M4 9a9 9 0 1 1 0 7',eye:'M1 12q11-16 22 0-11 16-22 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    hint:'M9 18c0-4-5-4-4-10a7 7 0 0 1 14 0c1 6-4 6-4 10zM10 22h4M10 10l2 2 2-2m-2 2v5',
    close:'M5 5l14 14M5 19 19 5'
  };
  function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';}
  document.querySelectorAll('[data-icon]').forEach(z=>z.innerHTML=icon(z.dataset.icon));
  let level=0,l,state,path=[],records=[],buttons=[],mode='',preview=false,peek=null,cue=null;
  let running=false,ticks=0,stamp=0,acc=0,clock=0,lastDraw=-1,loaded=false,pops=[],hit=false;
  const valid=(l,p)=>Array.isArray(p)&&p.length<=l.limit&&E.replay(l,p);
  const unlocked=i=>i===0||i===MagnetLevels.length||!!records[i]||!!records[i-1];
  function load() {
    try {
      const data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key));
      if (!data||!Array.isArray(data.records)) return;
      for (let i=0;i<levels.length;i++) {
        const rec=data.records[i];
        if (valid(levels[i],rec)?.end==='win') records[i]=rec;
      }
      if(Number.isInteger(data.level)&&data.level>=0&&unlocked(data.level)&&data.level<levels.length){
        level=data.level;
        if(valid(levels[level],data.path)) path=data.path;
      }
    } catch {}
  }
  function save(){
    try {(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify({level,path,records}));} catch {}
  }
  function gold(i){return records[i]?.filter(x=>x>=0).length===levels[i].par;}
  function result(){
    if(state.end==='win' && (!records[level] || state.flips<records[level].filter(x=>x>=0).length)) records[level]=path.slice();
    save();
    update();
    if (state.end) popup(state.end);
  }
  function close(){
    mode='';dialog.close();stamp=0;
    if (loaded) update();
  }
  function reset(i=level,p=[]){
    if(dialog.open)close();
    level=i;l=levels[i];path=p.slice();state=E.replay(l,path);
    running=false;acc=0;stamp=0;peek=null;cue=null;pops=[];hit=false;
    buttons=l.m.map((_,j)=>{
      const b=document.createElement('button');
      b.className='magnet';b.dataset.action=j;b.onclick=()=>choose(j);
      return b;
    });
    $('switches').replaceChildren(...buttons);
    resize();result();
  }
  function resize(){
    if (!loaded) return;
    art.resize(l,buttons);paint();
  }
  function paint(){art.draw(state,clock,running,peek,pops);lastDraw=clock;}
  function guide(){
    if(cue==='undo')return t('noWay');
    if(cue!==null)return cue===-1?t('coasting'):t('flipHint',cue+1);
    if(peek)return (peek.failed?t(peek.failed)+' · ':peek.hit?t('blocked')+' ':'')+t('confirm');
    if(preview)return t('see');
    if(l.delay&&(!path.length||running))return t('delay');
    if(hit)return t('blocked');
    if(!level)return t(path.length?'coasting':'start');
    if(level===1)return t(path.length?'coasting':'front');
    if(l.stars.some((s,i)=>s<state.s && !(state.stars&1<<i)))return t('behind');
    if(l.gates.length && !path.length)return t('gate');
    if(level===2||level===5)return t('momentum');
    if(level===3||level===6)return t('award');
    return t(path.length?'goal':'rule');
  }
  function update(){
    $('number').textContent=(l.delay?'½ · ':'')+t('level',level+1);
    $('charge').textContent=l.limit-path.length;
    $('cells').innerHTML=Array.from({length:l.limit},(_,i)=>'<i class="'+(i<l.limit-path.length?(l.limit-path.length===1?'live low':'live'):'')+'"></i>').join('');
    $('score').textContent=state.flips+'/'+l.par;
    $('medal').title=t('award');
    $('count').textContent=state.stars.toString(2).replaceAll('0','').length+'/'+l.stars.length;
    $('message').textContent=guide();
    const locked=running||!!state.end;
    buttons.forEach((b,i)=>{
      const label=(i+1)+' · '+t(state.mask&1<<i?'push':'pull');
      b.title=label;b.setAttribute('aria-label',label);
      b.classList.toggle('cue',cue===i||(!level&&!path.length&&cue===null&&!peek));
      b.disabled=locked;
    });
    $('coast').disabled=$('eye').disabled=$('hint').disabled=locked;
    $('coast').classList.toggle('cue',cue===-1||(!level&&path.length===1&&cue===null&&!peek&&!locked));
    $('undo').classList.toggle('cue',cue==='undo');
    $('undo').disabled=!path.length;
    $('hint').setAttribute('aria-pressed',cue!==null);
    $('eye').setAttribute('aria-pressed',preview);
    document.querySelectorAll('[data-i18n-label]').forEach(b=>b.title=b.getAttribute('aria-label'));
    paint();wake();
  }
  function choose(i) {
    if(!loaded||mode||running||state.end||i>=buttons.length)return;
    if(preview && peek?.i!==i) {
      const b={...state};
      const trace=[state.s];
      for(let n=0;n<E.PULSE&&!b.end;n++) {
        if(n===(l.delay||0))E.begin(b,i);
        E.step(l,b);trace.push(b.s);
      }
      peek={i,s:b.s,trace,mask:b.mask,time:b.time,hit:b.hits>state.hits,failed:b.end!=='win'&&b.end};
      cue=null;update();return;
    }
    peek=null;cue=null;hit=false;
    path.push(i);if(!l.delay)E.begin(state,i);running=true;ticks=0;stamp=0;acc=0;save();update();
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0,idle=0;
  function wake(){
    clearTimeout(idle);
    if(loaded&&!raf&&!mode&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  reduced.addEventListener('change',()=>{if(loaded){paint();wake()}});
  function frame(now) {
    raf=0;
    if(mode||document.hidden||!loaded)return;
    const dt=stamp?Math.min(.08,(now-stamp)/1000):0;
    stamp=now;clock+=dt;
    if(running){
      acc+=dt*E.HZ;
      while(acc>=1&&running){
        const star=state.stars, hits=state.hits;
        if(l.delay&&ticks===l.delay){E.begin(state,path.at(-1));update()}
        E.step(l,state);acc--;ticks++;
        if(hits!==state.hits)hit=true;
        if(star!==state.stars) {
          l.stars.forEach((_,i)=>{if((star^state.stars)&1<<i)pops[i]=clock;});
          update();
        }
        if(ticks===E.PULSE||state.end){running=false;result();}
      }
      paint();
    } else if(!reduced.matches&&clock-lastDraw>=1/24) paint();
    if(running)wake();
    else if(!mode&&!reduced.matches)idle=setTimeout(wake,41);
  }
  function undo(){if(path.length)reset(level,path.slice(0,-1));}
  function hint(){
    if(running||state.end)return;
    peek=null;
    if(cue!==null) cue=null;
    else cue=E.solve(l,state)?.[0]??'undo';
    update();
  }
  function popup(name) {
    mode=name;stamp=0;
    const content=$('content'),actions=$('actions'),win=name==='win',over=win||name==='miss'||name==='empty';
    $('heading').textContent=t(win&&records.filter(Boolean).length===levels.length&&level===levels.length-1?'all':name);
    content.replaceChildren();actions.replaceChildren();
    $('close').hidden=over;
    function el(parent,tag,txt,cls) {
      const z=document.createElement(tag);z.textContent=txt;z.className=cls||'';parent.append(z);return z;
    }
    function picture(k,parent=content){const img=el(parent,'img','');img.alt='';img.src='assets/'+k+'.webp';}
    function action(label,handler,primary=false){
      const b=el(actions,'button',t(label),primary?'primary':'');b.dataset.id=label;b.onclick=handler;
    }
    function record(k,msg){
      const z=el(content,'div','','record');z.innerHTML=icon(k);el(z,'span',msg);
    }
    if(name==='help'){
      for(const [key,txt] of [['bot','rule'],['push','momentum'],['pull','coasting'],['dock','gate']]){
        const row=el(content,'div','','pair');picture(key,row);el(row,'span',t(txt));
      }
      el(content,'p',t('delay'));el(content,'p',t('see'));el(content,'p',t('award'));action('resume',close,true);
    } else if(name==='map'){
      record('medal',t('gold')+' · '+records.filter((_,i)=>gold(i)).length+'/'+levels.length);
      const grid=el(content,'div','');grid.id='grid';
      levels.forEach((_,i)=>{
        if(i===MagnetLevels.length)el(grid,'strong',t('relay')).style.gridColumn='1/-1';
        const status=gold(i)?'gold':records[i]?'done':!window.BooplandFeed && !unlocked(i)?'locked':'';
        const b=el(grid,'button',i+1,status);
        b.disabled=!window.BooplandFeed && !unlocked(i);
        if(i===level)b.setAttribute('aria-current','true');
        b.setAttribute('aria-label',t('level',i+1)+(status?' · '+t(status):''));
        b.onclick=()=>{if(i===level&&!state.end)close();else reset(i);};
      });
      if(state.end)action('retry',()=>reset());
    } else if(over){
      picture(win?'dock':'bot');
      record('star',t('level',level+1)+' · '+$('count').textContent);
      if(win){
        record('medal',(state.flips===l.par?t('gold'):t('flips'))+' · '+$('score').textContent);
        action('retry',()=>reset());
        if(level+1<levels.length)action('next',()=>reset(level+1),true);
        else action('map',()=>popup('map'),true);
      }else{
        el(content,'p',t(name==='miss'?'behind':hit?'blocked':'goal'));
        action('undo',undo);action('retry',()=>reset(),true);
      }
    } else {
      picture('bot');record('grid',t('level',level+1));action('retry',()=>reset());action('resume',close,true);
    }
    if(!dialog.open) dialog.showModal();
    dialog.querySelector('.reading').scrollTop=0;
    if(name==='map') $('grid').querySelector('[aria-current]').scrollIntoView({block:'nearest'});
    else (name==='help'?$('close'):actions.querySelector('.primary'))?.focus({preventScroll:true});
  }
  $('close').onclick=()=>state.end?popup(state.end):close();
  dialog.oncancel=e=>{e.preventDefault();if(!state.end)close();else if(mode==='map')popup(state.end);};
  $('eye').onclick=()=>{preview=!preview;peek=null;cue=null;update();};
  $('again').onclick=()=>reset();$('coast').onclick=()=>choose(-1);
  $('undo').onclick=undo;$('hint').onclick=hint;
  for(const name of ['map','help','pause'])$(name).onclick=()=>popup(name);
  document.addEventListener('keydown',e=>{
    if(!loaded||mode||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.key.toLowerCase();
    if(/^[1-4]$/.test(k)) choose(Number(k)-1);
    else if(k==='escape'){e.preventDefault();popup('pause')}
    else if(k==='z')undo();
    else if(k==='r')reset();
    else if(k==='h')hint();
    else if(k==='0')choose(-1);
  });
  function suspend(){
    stamp=0;
    if(loaded&&!mode)popup('pause');
  }
  window.addEventListener('blur',()=>{if(running)suspend()});
  document.addEventListener('freeze',suspend);
  document.addEventListener('visibilitychange',()=>{
    stamp=0;
    if(document.hidden)suspend();else wake();
  });
  window.addEventListener('boopland:languagechange',()=>{if(loaded){update();if(mode)popup(mode);}});
  new ResizeObserver(resize).observe(document.querySelector('canvas'));
  window.addEventListener('resize',resize);
  const ready=art.ready.then(()=>{
    load();loaded=true;
    const first=window.BooplandFeed?.pick(levels.length) ?? level;
    reset(first,first===level?path:[]);
  });
  window.BooplandLoader?.waitFor(ready);
})();
