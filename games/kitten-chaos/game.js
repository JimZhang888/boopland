const KittenGame = (() => {
  'use strict';
  const $=s=>document.querySelector(s), ui=BooplandI18n, t=(k,v)=>ui.t('kitten-chaos.'+k,v);
  const board=Easel.canvas, dialog=$('dialog'), article=$('article');
  const icon=(id,on=false)=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="'+id+(on?' on':'')+'"><use href="#'+id+'"/></svg>';
  const sprite=(i,cat=false)=>'<i aria-hidden="true" class="sprite thing'+i+(cat?' cat':'')+'"></i>';
  const key='boopland:kitten-chaos:1', count=Paws.plans.length;
  const valid=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
  let ephemeral=false;
  function read(){
    let raw;
    try{raw=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key)}catch{ephemeral=true}
    let o;
    try{o=JSON.parse(raw)}catch{}
    return {level:valid(o?.level,0,count-1)?o.level:0,free:o?.free===true,
      records:Paws.plans.map(([seconds],i)=>{
        const r=o?.records?.[i];
        return valid(r?.stars,1,3)&&valid(r.ticks,1,seconds*Paws.Hz)?{stars:r.stars,ticks:r.ticks}:null;
      })};
  }
  const save=read();
  function write(){
    try{
      const prior=read();
      save.records.forEach((r,i)=>{
        const p=prior.records[i];
        if(p&&(!r||p.stars>r.stars||p.stars===r.stars&&p.ticks<r.ticks))save.records[i]=p;
      });
      (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify(save));
      ephemeral=false;
    }catch{ephemeral=true}
  }
  let s=Paws.start(window.BooplandFeed?.pick(count) ?? save.level,save.free), finger, aim, sheet='', under='', helpFrom='', message='', until=0;
  let ready=false, prev=0, now=0, bank=0, lastHud='', lastPaint=-1, dirty=true;
  const number=i=>String(i+1).padStart(2,'0'), name=i=>t('names').split(',')[i];
  const rate=n=>[0,1,2].map(i=>icon('star',i<n)).join('');
  const time=ticks=>(Math.ceil(ticks*10/Paws.Hz)/10).toFixed(1)+' s';
  function announce(k,duration=1.45){message=k;until=now+duration}
  function goals(){
    return [['fall',s.score,s.items.length,s.score===s.items.length],['chain',s.best,s.chain,s.best>=s.chain],
      ['paw',s.hits,s.par,s.hits<=s.par]];
  }
  function hud(force=false){
    const text=aim&&Paws.unsafe(s,aim)?'wait':message&&now<until?message:
      s.free&&!s.started?'calm':!s.started&&!s.level?'intro':s.level>=6&&s.hits<1?'slick':
      s.level>=3&&s.hits<1?(s.free?'calm':'dodge'):'tip';
    const remain=Math.max(0,Math.ceil(Paws.remaining(s)));
    const hash=[text,remain,s.score,s.best,s.hits,s.free,s.level].join('/');
    if(!force && hash===lastHud)return;
    lastHud=hash;
    $('#rooms strong').textContent=number(s.level);
    $('#rooms span').textContent=name(s.level);
    $('#rooms').setAttribute('aria-label',t('rooms')+' · '+number(s.level)+' '+name(s.level));
    $('#timer b').textContent=s.free?'∞':'0:'+String(remain).padStart(2,'0');
    $('#timer').classList.toggle('urgent',!s.free&&remain<=5);
    $('#timer').setAttribute('aria-label',s.free?t('free'):t('timed')+' '+remain+' s');
    $('#timed').setAttribute('aria-pressed',!s.free);
    $('#free').setAttribute('aria-pressed',s.free);
    $('#hint').textContent=t(text,{n:s.best});
    $('#goals').innerHTML=goals().map(([k,a,b,met])=>{
      const result=a+(s.free&&k!=='fall'?'':'/'+b);
      return '<div class="goal '+(met?'met':'')+'" title="'+t(k)+'" aria-label="'+t(k)+' '+result+'">'+
        (s.free?'':icon('star',met))+icon(k)+'<span>'+t(k)+'</span><b>'+result+'</b></div>';
    }).join('');
    board.setAttribute('aria-label',t('board',{n:s.level+1,k:s.items.length-s.score,keys:t('keys')}));
  }
  function release(){
    if(finger && board.hasPointerCapture(finger.id))board.releasePointerCapture(finger.id);
    aim=finger=null;
    dirty=true;wake();
  }
  function reset(level=s.level,free=s.free){
    release();s=Paws.start(level,free);save.level=level;save.free=free;
    message='';bank=0;prev=0;under=helpFrom='';Easel.clear();write();show('');hud(true);
  }
  const button=(action,label=action,kind='',glyph='')=>'<button data-act="'+action+'" class="'+kind+'" aria-label="'+t(label)+'" title="'+t(label)+'">'+(glyph?icon(glyph):'')+(kind==='small'?'':t(label))+'</button>';
  const buttons=html=>'<div class="buttons">'+html+'</div>';
  const paragraph=key=>'<p>'+t(key)+'</p>';
  const row=(im,k)=>'<div class="row">'+im+'<span>'+t(k)+'</span></div>';
  function content(){
    dialog.className=sheet;
    let html='', title=sheet;
    if(sheet==='rooms'){
      const total=save.records.reduce((n,r)=>n+(r?.stars||0),0);
      html='<p>'+icon('star',true)+' '+t('badge',{n:total,max:count*3})+'</p><div class="grid">';
      save.records.forEach((r,i)=>{
        const score=r?.stars||0;
        html+='<button class="room" data-room="'+i+'" aria-current="'+(s.level===i)+'" title="'+name(i)+'" aria-label="'+number(i)+' '+name(i)+' '+t('badge',{n:score,max:3})+'"><b>'+number(i)+'</b><span>'+rate(score)+'</span></button>';
      });
      html+='</div>';
    }else if(sheet==='help'){
      html=row(sprite(2,true),'teach')+row(sprite(0),'aim')+row(sprite(2),'slick')+row(sprite(4),'dodge')+
        row(icon('star',true),'earn')+'<p class="record">'+t('keys')+'</p>'+buttons(button('close','close','primary'));
    }else if(sheet==='change'){
      html=paragraph('switch')+buttons(button('close','cancel')+button('switch',s.free?'timed':'free','primary'));
    }else{
      const won=sheet==='win',pause=sheet==='pause';
      const r=save.records[s.level],stars=Paws.stars(s);
      html='<i aria-hidden="true" class="sprite cat big thing'+(won?5:pause?0:4)+'"></i>';
      if(won&&!s.free)html+='<div class="medals" aria-label="'+t('badge',{n:stars,max:3})+'">'+rate(stars)+'</div>';
      if(!won)html+='<p>'+number(s.level)+' · '+name(s.level)+' · '+t('left',{n:s.items.length-s.score})+'</p>';
      if(won)html+='<p>'+name(s.level)+' · '+time(s.ticks+s.bumped*(s.free?0:360))+'</p>';
      html+=goals().map(([k,a,b,met])=>'<div class="line">'+(s.free?'':icon('star',met&&won))+icon(k)+t(k)+' <b>'+a+(s.free&&k!=='fall'?'':'/'+b)+'</b></div>').join('');
      if(r)html+='<div class="record">'+t('saved')+' · '+r.stars+' ★ · '+time(r.ticks)+'</div>';
      if(!pause&&!won)html+=paragraph(s.bumped?'dodge':'tip');
      if(won&&s.level===count-1)html+=buttons(button('retry')+button('next','rooms','primary'));
      else html+=buttons(button('rooms')+(pause?button('help','help','small','help'):'')+
        button('retry','retry',won||pause?'small':'primary',won||pause?'retry':'')+
        (pause?button('close','resume','primary'):won?button('next','next','primary'):''));
    }
    $('#caption').textContent=t(title);
    $('#close').hidden=!!s.result&&sheet===s.result;
    $('#close').style.display=$('#close').hidden?'none':'';
    $('#close').setAttribute('aria-label',t('close'));
    article.innerHTML=html;
    $('aside').textContent=ephemeral?t('none'):'';
  }
  function show(next){
    release();prev=0;sheet=next;
    if(!sheet){dialog.close();dirty=true;wake();return}
    content();
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    const primary=dialog.querySelector('.primary');
    (primary?.offsetWidth?primary:dialog.querySelector('[aria-current=true]')||$('#close')).focus({preventScroll:true});
  }
  function back(){
    if(sheet==='rooms'){show(under);under=''}
    else if(sheet==='help'){show(helpFrom);helpFrom=''}
    else if(!s.result)show('');else if(sheet!==s.result)show(s.result);
  }
  function rooms(){under=sheet||s.result;show('rooms')}
  function how(){helpFrom=sheet||s.result;show('help')}
  function pause(){if(!sheet&&!s.result)show('pause')}
  function mode(free){
    if(free===s.free)return;
    if(s.started&&!s.result)show('change');else reset(s.level,free)
  }
  $('#stop').onclick=pause;$('#how').onclick=how;$('#rooms').onclick=rooms;
  $('#timed').onclick=()=>mode(false);$('#free').onclick=()=>mode(true);
  $('#again').onclick=()=>reset();$('#close').onclick=back;
  dialog.oncancel=e=>{e.preventDefault();back()};
  article.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-room'))return reset(Number(b.dataset.room));
    const action=b.dataset.act;
    if(action==='rooms')rooms();
    if(action==='next')s.level===count-1?rooms():reset(s.level+1);
    if(action==='help')how();
    if(action==='close')back();
    if(action==='retry')reset();
    if(action==='switch')reset(s.level,!s.free);
  };
  function coord(e){
    const r=board.getBoundingClientRect();
    return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*600/r.height];
  }
  function point(id,dx){
    aim=Paws.aim(s,id,dx);
    if(aim)aim.trace=Paws.preview(s,aim);
    dirty=true;wake();
  }
  function command(...args){
    if(!s.started)prev=0;
    Paws.command(s,...args);wake();
  }
  board.onpointerdown=e=>{
    if(!ready||sheet||s.result||finger||!e.isPrimary||e.button!==0||s.cat.jump||s.cat.pose>15)return;
    const [x,y]=coord(e), target=Paws.select(s,x,y);
    finger={x,y,target,id:e.pointerId};board.setPointerCapture(e.pointerId);
    point(target,0);
  };
  board.onpointermove=e=>{
    if(finger?.id===e.pointerId&&finger.target>=0)point(finger.target,coord(e)[0]-finger.x)
  };
  board.onpointerup=e=>{
    if(finger?.id!==e.pointerId)return;
    const {x,y,target}=finger,[u,v]=coord(e);
    release();
    if(sheet||Math.abs(y-v)>170)return;
    const p=Paws.aim(s,target,u-x);
    if(p||target<0&&Math.hypot(u-x,v-y)<35)command(p,x,y);
    else if(target>=0)announce('again');
  };
  board.onpointercancel=board.onlostpointercapture=e=>{if(e.pointerId===finger?.id)release()};
  board.oncontextmenu=e=>e.preventDefault();
  board.onblur=()=>{if(!finger)release()};
  document.addEventListener('keydown',e=>{
    if(sheet||finger||!ready||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();pause();return}
    if(e.target!==board||s.result)return;
    const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
    const list=s.items.filter(a=>!a.done&&a.on>=0);
    if(!list.length)return;
    if(dir){
      e.preventDefault();
      if(e.shiftKey)point(aim?.id??list[0].id,dir*100);
      else{
        const i=list.findIndex(a=>a.id===aim?.id);
        point(list[i<0?0:(i+dir+list.length)%list.length].id,0);
      }
      if(aim)$('#hint').textContent=t('items').split(',')[s.items[aim.id].kind]+(aim.dir<0?' ←':' →');
    }else if(e.key==='Enter'||e.key===' '){
      e.preventDefault();if(e.repeat)return;
      if(!aim)point(list[0].id,0);
      if(aim)command(aim);
      release();hud(true);
    }
  });
  function away(){release();if(s.started)pause();prev=0}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else wake()});
  document.addEventListener('freeze',away);
  window.addEventListener('pagehide',away);
  window.addEventListener('blur',away);
  window.addEventListener('resize',()=>{release();dirty=true});
  window.addEventListener('boopland:languagechange',()=>{hud(true);if(sheet)content()});
  function finish(){
    if(s.result==='win'&&!s.free){
      const r=save.records[s.level], stars=Paws.stars(s),ticks=s.ticks+s.bumped*360;
      if(!r||r.stars<stars||r.stars===stars&&r.ticks>ticks)save.records[s.level]={stars,ticks};
      write();
    }
    release();
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let ending=0,raf=0,idle=0;
  function wake(){
    clearTimeout(idle);
    if(ready&&!raf&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  reduced.addEventListener('change',()=>{dirty=true;wake()});
  function frame(ms){
    // Some browsers suspend animation frames without a visibility event.
    if(prev&&s.started&&!s.result&&!sheet&&ms-prev>700)pause();
    const dt=prev?Math.min(.16,(ms-prev)/1000):0;
    prev=ms;
    if(!sheet){
      now+=dt;
      if(s.started&&!s.result){
        bank+=dt*Paws.Hz;
        while(bank>=1&&!s.result){
          Paws.step(s);bank--;
        }
        for(const e of s.events){
          Easel.effect(e,s.free);
          if(e.type==='point'&&e.n>=2&&e.n===s.best)announce('combo');
          if(e.type==='bump'){release();announce('hit')}
          if(e.type==='miss')announce('again');
        }
        s.events.length=0;
        if(aim&&(s.items[aim.id].done||s.items[aim.id].on!==aim.on))release();
        if(s.result){finish();ending=now+.65}
      }
      hud();
      if(s.result&&now>=ending)show(s.result);
    }
    if(dirty||!sheet&&ms-lastPaint>=(s.started?13:32)){
      Easel.draw(s,aim,now);lastPaint=ms;dirty=false;
    }
    raf=0;
    if(sheet||document.hidden)return;
    if(s.started)wake();
    else if(!reduced.matches||now<until)idle=setTimeout(wake,32);
    else prev=0;
  }
  hud(true);
  const boot=Easel.ready.then(()=>{ready=true;wake()});
  window.BooplandLoader?.waitFor(boot);
  return Object.freeze({snapshot:()=>structuredClone(s)});
})();
