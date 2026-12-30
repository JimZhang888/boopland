(() => {
  'use strict';
  const E=Origami,{levels,routes,stats}=E;
  const $=s=>document.querySelector(s),panel=$('#panel');
  const tr=(k,v)=>BooplandI18n.t('origami-bastion.'+k,v);
  const icons={
    back:'M20 12H4m7-7-7 7 7 7',
    map:'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3z M8 3v15m8-12v15',
    on:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 5q6 7 0 14',
    off:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m-6 0 6-6',
    help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0 M9 9c0-4 6-4 6-1s-3 2-3 5m0 3.5v.5',
    ink:'M12 2C9 8 4 12 5 16a7.3 7.3 0 0 0 14 0C20 12 15 7 12 2Z M8 15q0 3 3 4',
    heart:'M12 21 3.6 12C-1 6 7 0 12 7 17 0 25 6 20.4 12Z',
    deck:'M9 6h11v15H9z M6 17 3 5l11-3 1 2m-3 9 2.5-3 2.5 3-2.5 3z',
    swap:'M2 8h18l-5-5m7 13H4l5 5',
    build:'M4 21h16M7 21v-7h10v7m-5-4v4M3 14l5-5h8l5 5Zm2-6 7-6 7 6z',
    spell:'M14 2 4 14h7l-1 8 10-12h-7Z',
    play:'M6 4v16l13-8z',pause:'M6 4h3v16H6zM15 4h3v16h-3z',
    more:'m9 5 7 7-7 7',
    check:'M3 11l6 6L21 5'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  document.body.style.setProperty('--grain','url('+(()=>{const s=Paper.canvas(170);Paper.texture(s.getContext('2d'),170,170,.67);return s.toDataURL();})()+')');
  function figures(el){
    el.querySelectorAll('canvas[data-figure]').forEach(c=>{
      if(c.width===220)return;
      c.width=c.height=220;
      c.getContext('2d').drawImage(Paper.sprite(c.dataset.figure),0,0,220,220);
    });
    el.querySelectorAll('canvas[data-preview]').forEach(c=>Stage.preview(+c.dataset.preview,c));
  }
  const fig=(k,cl='')=>'<canvas class="'+cl+'" data-figure="'+k+'" aria-hidden="true"></canvas>';
  const attr=(key,value)=>' '+key+'="'+value+'"';
  const button=(act,text,cl='',disabled=false)=>'<button data-do="'+act+'" class="'+cl+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
  const mark=card=>card[1]==='g'?'✦':card[1]==='w'?'↗':'';
  const name=card=>tr(card[0])+mark(card);
  const key='boopland.origami-bastion.v1',feed=window.BooplandFeed;
  const start=feed?.pick(levels.length)??0;
  let r,speed=1,muted=false,expert=false,savable=true,audio;
  let previous=null;
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  const cleared=h=>Number.isInteger(h?.id)&&levels[h.id]&&count(h.life)&&h.life>0&&h.life<=6&&
    count(h.kills)&&count(h.casts);
  function playable(game){
    const b=game.b,l=levels[b?.id];
    const card=i=>count(i)&&!!game.deck[i];
    return Number.isInteger(b?.id)&&l&&Number.isInteger(b.w)&&l.waves[b.w]&&
      ['ready','active','lost','won'].includes(b.status)&&
      [b.life,b.ink,b.time,b.kills,b.casts,b.regen].every(count)&&b.life<=6&&
      (b.status!=='active'||[b.cursor,b.tick,b.spawn].every(count))&&
      Array.isArray(b.hand)&&b.hand.length===4&&b.hand.every(i=>i===null||card(i))&&
      Array.isArray(b.draw)&&b.draw.every(card)&&Array.isArray(b.spent)&&b.spent.every(card)&&
      Array.isArray(b.towers)&&b.towers.every(t=>t&&card(t.i)&&count(t.pad)&&l.pads[t.pad]&&
        [1,2,3].includes(t.lv)&&[t.cd,t.haste,t.aim,t.kick].every(Number.isFinite))&&
      Array.isArray(b.units)&&b.units.every(u=>u&&Object.hasOwn(E.bugs,u.k)&&
        [u.x,u.y,u.d,u.hp,u.max,u.v,u.armor,u.hit,u.stun,u.slow,u.heat,u.burn].every(Number.isFinite));
  }
  function load(raw){
    const data=JSON.parse(raw),game=data?.r;
    if(!game||typeof game!=='object'||Array.isArray(game))return false;
    const b=game.b,history=Array.isArray(game.history)?game.history.filter(cleared):[];
    const id=Number.isInteger(b?.id)&&levels[b.id]?b.id:history.at(-1)?.id;
    if(id==null)return false;
    const deckOK=Array.isArray(game.deck)&&game.deck.length>=6&&
      game.deck.every(c=>typeof c==='string'&&/^[CHBRFG][gw]?$/.test(c));
    game.history=history;
    if(!count(game.seed))game.seed=0;
    if(![0,1,2].includes(game.bonus))game.bonus=0;
    if(!count(game.losses))game.losses=0;
    const won=history.find(h=>h.id===id);
    if(!deckOK||!playable(game)){
      // Keep completed chapters if a card or a frame of the current wave is damaged.
      if(!deckOK)game.deck=E.run(id,!!game.hard,game.seed).deck;
      const step=game.step;
      E.enter(game,id);
      if(won){
        Object.assign(game.b,won,{status:'won',w:levels[id].waves.length-1});
        game.step=step;
      }
    }
    if(game.b.status==='won'){
      if(!won&&cleared(game.b)){
        const {id,life,kills,casts,aid}=game.b;
        history.push({id,life,kills,casts,aid});
      }
      if(id===9)game.step='end';
      else if(!['draft','route','shop'].includes(game.step))game.step='route';
      if(game.step==='shop'&&![1,2].includes(game.work))game.step='route';
    }else game.step='battle';
    r=game;muted=!!data.muted;expert=!!data.expert;speed=[1,2,3].includes(data.speed)?data.speed:1;
    return true;
  }
  const storage=()=>feed?.storage??window.BooplandStorage??localStorage;
  try{
    previous=storage().getItem(key);
    load(previous);
  }catch{savable=false;}
  if(!r)r=E.run(start);
  function save(){
    try{
      // Never overwrite a newer tab from a suspended or back-cached page.
      const next=JSON.stringify({r,speed,muted,expert});
      if(next===previous||storage().getItem(key)!==previous)return;
      storage().setItem(key,next);
      previous=next;
      savable=true;
    }catch{savable=false;}
  }
  // Sound effects only. Never start or resume audio until a gesture.
  let lastShot=0;
  function sound(type){
    if(muted||document.hidden||!audio||audio.state!=='running')return;
    const t=audio.currentTime;
    if(type==='shot'&&t-lastShot<.13)return;
    if(type==='shot')lastShot=t;
    const [f,g,d,v]=({shot:[710,180,.055,.025],leak:[168,58,.23,.14],spell:[350,930,.2,.07],build:[190,480,.13,.11],win:[420,855,.28,.09],phase:[140,90,.24,.11]})[type]||[440,260,.06,.055];
    const o=audio.createOscillator(),a=audio.createGain();
    o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(g,t+d);
    a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(a);a.connect(audio.destination);o.start(t);o.stop(t+d+.01);
  }
  function unlock(){
    if(!muted)try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
  }
  function fx(...args){Stage.fx(...args);if(args[0]!=='pop')sound(args[0]);}
  const ui={slot:0,refold:null,mode:'build',cursor:null,hover:null,suggest:null,tower:null,clock:0};
  let paused=r.b.status==='active',notice='',noticeTimer=0,stack=[],pick=0,review=0,inspect=0;
  const chapter=()=>levels[r.b.id].chapter;
  const sel=()=>r.deck[r.b.hand[ui.slot]];
  const current=()=>stack.at(-1)||(r.step==='battle'?(r.b.status==='lost'?'lost':null):r.step);
  const busy=()=>!!current();
  const playing=()=>!paused&&!busy()&&ui.mode==='build'&&r.b.status==='active';
  const stopAim=()=>{ui.mode='build';ui.cursor=null;ui.refold=null;};
  function choose(slot){
    stopAim();
    ui.slot=slot>=0?slot:Math.max(0,r.b.hand.findIndex(i=>i!=null));
    notice='';
  }
  function begin(){
    stack=[];paused=false;Stage.clear();choose(-1);ui.hover=null;ui.tower=null;
    inspect=pick=review=0;
  }
  function warn(k){
    notice=k;hint();clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>{if(notice){notice='';hint();}},2450);
  }
  function hint(){
    const b=r.b;
    const msg=notice||(
      ui.mode==='refold'?'moveTo':
      !sel()?'out':
      ui.mode==='spell'?(sel()[0]==='H'?'aimH':'aim'):
      paused?'pauseTip':
      !b.towers.length?(b.id===0&&sel()[0]==='C'?'first':'place'):
      b.status==='ready'?(b.w?'ready':'go'):
      (b.units.some(u=>u.armor>=5)&&b.hand.some(i=>r.deck[i]?.[0]==='H')&&b.id===0)?'armortip':'live');
    const el=$('#hint');el.classList.toggle('warn',!!notice||ui.mode!=='build');
    if(el.textContent!==tr(msg))el.textContent=tr(msg);
  }
  function encounter(){
    const b=r.b,l=levels[b.id],el=$('#forecast');
    const wave=l.waves[b.w].replaceAll('.','');
    const boss=b.units.find(u=>u.boss);
    const token=[BooplandI18n.language,b.id,b.w,boss?.k].join('-');
    if(el.dataset.token!==token){
      el.dataset.token=token;
      const kinds=[...new Set(wave)];
      const list=kinds.map(k=>'<span aria-label="'+tr(k)+'">'+fig(k)+'×'+(wave.split(k).length-1)+'</span>').join('');
      const bossBar=boss?fig(boss.k)+'<b>'+tr(boss.k)+'</b><i id="bossBar"></i><span id="bossHP"></span>':'';
      el.innerHTML=(bossBar||tr('foes')+list)+icon('more');
      figures(el);
    }
    if(boss){
      const hp=Math.ceil(boss.hp);
      if($('#bossHP').dataset.hp!==String(hp)){
        $('#bossHP').textContent=hp+' / '+boss.max;
        $('#bossHP').dataset.hp=hp;
        $('#bossBar').style.setProperty('--hp',hp*100/boss.max+'%');
      }
    }
  }
  function meta(){
    const b=r.b;
    encounter();
    if($('#life b').textContent!=b.life)$('#life b').textContent=b.life;
    if($('#ink b').textContent!=b.ink)$('#ink b').textContent=b.ink;
    $('#fill').style.setProperty('--pct',(b.ink===9?100:b.regen*100/135)+'%');
  }
  function card(i,j){
    if(i==null)return '<button disabled class="card empty">'+icon('deck')+'</button>';
    const card=r.deck[i],{k,fee,cast}=stats(card);
    return '<button class="card" data-k="'+k+'" data-do="card-'+j+'" aria-pressed="'+(j===ui.slot)+'"'+
      attr('aria-label',name(card)+' · '+tr('build')+' '+fee+' · '+tr('spell')+' '+cast)+'>'+
      fig(k)+'<strong>'+tr(k)+'</strong><div class="fees"><span>'+icon('build')+fee+'</span><i>'+icon('spell')+cast+'</i></div><em>'+mark(card)+'</em></button>';
  }
  function populate(){
    const b=r.b,l=levels[b.id],ready=b.status==='ready';
    $('#stage').innerHTML='<span>'+(r.hard?'✦':'')+(chapter()+1)+'/7</span> '+tr('l'+b.id);
    $('#wave').textContent=tr('wave')+' '+(b.w+1)+'/'+l.waves.length;
    meta();

    $('#hand').innerHTML=b.hand.map(card).join('');
    const a=sel()?stats(sel()):null;
    $('#modes').innerHTML=['build','spell'].map((m,i)=>{
      const desc=a?tr((i?'s':'t')+a.k)+' '+(i?a.sp+(a.k==='R'?tr('second'):''):a.p):'—';
      return '<button data-do="'+m+'" aria-pressed="'+(ui.mode===m)+'"'+(!a?' disabled':'')+'><span>'+icon(m)+tr(m)+' '+(a?i?a.cast:a.fee:'')+'</span><small>'+desc+'</small></button>';
    }).join('');
    $('#deck').innerHTML=icon('deck')+r.deck.length;
    $('#swap').innerHTML=icon('swap')+(b.draw.length?b.swaps:0);
    $('#swap').disabled=!a||!b.swaps||!b.draw.length;
    $('#swap').ariaLabel=tr('swap');
    $('#speed').textContent=speed+'×';
    $('#start').classList.toggle('running',playing());
    $('#start').innerHTML=icon(playing()?'pause':'play')+tr(ui.mode!=='build'?'cancel':ready?'launch':paused?'resume':'pause');
    const soundKey=muted?'sound':'mute';
    $('#sound').innerHTML=icon(muted?'off':'on');$('#sound').ariaLabel=$('#sound').title=tr(soundKey);
    ui.suggest=!b.towers.length&&b.id===0?1:null;
    $('#pads').classList.toggle('aim',ui.mode==='spell');
    $('#pads').inert=ui.mode==='spell';
    $('#battle').classList.toggle('aiming',ui.mode==='spell');
    const pads=l.pads.map((p,i)=>{
      const t=b.towers.find(t=>t.pad===i);
      return '<button data-do="pad-'+i+'" aria-label="'+(t?name(r.deck[t.i]):tr('pad',{n:i+1}))+'" style="left:'+100*p.x/E.W+'%;top:'+100*p.y/E.H+'%"></button>';
    }).join('');
    if($('#pads').dataset.last!==pads){$('#pads').dataset.last=pads;$('#pads').innerHTML=pads;}
    figures($('#shell'));hint();
  }
  const txt=s=>'<p>'+s+'</p>',h2=s=>'<h2 id="heading">'+s+'</h2>';
  const full=(act,label,main=false,disabled=false)=>button(act,tr(label),'full'+(main?' primary':''),disabled);
  const row=(...list)=>'<div class="row">'+list.join('')+'</div>';
  const summary=list=>'<div class="summary">'+list.map(([k,n])=>'<span><b>'+n+'</b>'+tr(k)+'</span>').join('')+'</div>';
  const info=(k,heading,s)=>'<div class="info">'+fig(k)+'<div><b>'+heading+'</b>'+txt(s)+'</div></div>';
  const star=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const stars=life=>life===6?3:life>=3?2:1;
  const track=()=>'<div class="track">'+routes.map((ids,j)=>{
    const done=r.history.some(a=>ids.includes(a.id));
    return '<i class="'+(done?'passed':j===chapter()?'here':'')+'">'+(done?icon('check'):j+1)+'</i>';
  }).join('')+'</div>';
  function historyRows(){
    if(!r.history.length)return '';
    return '<ol class="chapters">'+r.history.map(h=>
      '<li><b>'+(levels[h.id].chapter+1)+'</b><span>'+tr('l'+h.id)+'</span><strong>'+star(stars(h.life))+'</strong></li>'
    ).join('')+'</ol>';
  }
  function explain(card){
    const a=stats(card);
    return info(a.k,name(card)+' · '+tr('range')+' '+a.r,
      tr('t'+a.k)+' '+a.p+' / '+a.cd+tr('second')+' · '+tr('s'+a.k)+' '+a.sp+(a.k==='R'?tr('second'):''));
  }
  function enemies(n){
    const b=r.b,wave=levels[b.id].waves[n].replaceAll('.','');
    return [...new Set(wave)].map(k=>{
      const u=E.enemy(b,k);
      return info(k,tr(k)+' ×'+(wave.split(k).length-1),tr('hp')+' '+u.max+' · '+tr('armor')+' '+u.armor+' · ♥ −'+u.hit+'<br>'+tr('e'+k));
    }).join('');
  }
  function tiles(type,i){
    return '<div class="tiles">'+r.deck.map((c,j)=>{
      const b=r.b;
      const state=b.hand.includes(j)?'hand':b.draw.includes(j)?'reserve':b.spent.includes(j)?'used':'build';
      return button(type+'-'+j,fig(c[0])+'<b>'+name(c)+'</b>'+(type==='look'?tr(state):''),i===j?'marked':'');
    }).join('')+'</div>';
  }
  function dossier(){
    const b=r.b,l=levels[b.id],part=current();
    const target=b.towers.find(t=>t.pad===ui.tower);
    const note=feed?.saveNote||tr(savable?'saved':'nosave');
    switch(part){
      case 'map':
        return h2(tr('map'))+track()+txt(note)+
          (r.hard?txt(tr('hard')):'')+
          historyRows()+
          (r.step==='battle'?info('gate',tr('l'+b.id),tr('wave')+' '+(b.w+1)+'/'+l.waves.length+' · '+tr('deck')+' '+r.deck.length):'')+
          (r.step==='battle'?full('ask','retry'):'')+full('fresh','again')+(expert?full('hard','hard'):'')+full('close','resume',true);
      case 'ask':case 'fresh':case 'hard':
        return h2(tr(part==='ask'?'retry':part==='hard'?'hard':'again'))+txt(tr(part==='ask'?'confirm':'reset'))+
          row(button('close',tr('cancel')),button('reset',tr(part==='ask'?'retry':'again'),'primary'));
      case 'help':
        return h2(tr('help'))+'<div class="text">'+['rule1','rule2','rule3','refoldRule','keys'].map(k=>txt(tr(k))).join('')+'</div>'+
          '<div class="legend">'+icon('ink')+tr('ink')+icon('deck')+tr('deck')+icon('swap')+tr('swap')+'</div>'+
          Object.keys(E.bugs).map(k=>info(k,tr(k),tr('e'+k))).join('')+full('close','close',true);
      case 'deck':
        return h2(tr('deck')+' · '+r.deck.length)+explain(r.deck[inspect])+tiles('look',inspect)+
          (b.draw.length?txt(tr('reserve')+' → '+b.draw.map(i=>name(r.deck[i])).join(' · ')):'')+
          txt(tr('rule2'))+full('close','close',true);
      case 'forecast':
        return h2(tr('foes'))+row(...l.waves.map((_,i)=>button('view-'+i,''+(i+1),review===i?'marked':'')))+
          txt(tr('wave')+' '+(review+1)+' / '+l.waves.length)+enemies(review)+full('close','close',true);
      case 'tower':{
        const t=target,card=r.deck[t.i],a=stats(card,t.lv),next=stats(card,t.lv+1);
        return h2(name(card)+' · '+'◆'.repeat(t.lv))+fig(a.k,'hero')+
          summary([['hit',a.p],['range',a.r],['second',a.cd]])+
          row(...['front','strong'].map((k,i)=>button('priority-'+i,tr(k),Number(t.strong)===i?'marked':'')))+
          (t.lv<3?button('upgrade',tr('upgrade')+' '+a.p+' → '+next.p+' · '+icon('ink')+(2+t.lv),'full primary',b.ink<2+t.lv):'')+
          button('refold',tr('refold')+' · '+tr('swap')+' −1','full',b.swaps!==1)+
          (b.status==='ready'?button('recall',tr('recall')+' · +'+(b.w?1:a.fee+[0,0,3,7][t.lv])+icon('ink'),'full',!E.canRecall(r,t)):'')+
          full('close','close');
      }
      case 'lost':
        return h2(tr('lose'))+fig(l.waves[b.w].split('').find(k=>'kqx'.includes(k))||'a','hero')+
          summary([['wave',b.w+1],['slain',b.kills],['spell',b.casts]])+
          txt(tr(l.waves[b.w].includes('a')?'ea':l.waves[b.w].includes('f')?'ef':'em'))+
          full('retry','retry',true)+full('aid','aid')+full('fresh','again');
      case 'draft':
        return h2(tr('l'+b.id)+' · '+tr('wins'))+'<div class="stars">'+star(stars(b.life))+'</div>'+
          summary([['life',b.life+'/6'],['slain',b.kills],['spell',b.casts]])+
          '<b>'+tr('draft')+'</b><div class="choices">'+E.offers(r).map(k=>{const a=stats(k);
            return button('draft-'+k,fig(k)+'<b>'+tr(k)+'</b><i>'+icon('build')+a.fee+'</i>'+tr('t'+k)+' '+a.p+'<i class="red">'+icon('spell')+a.cast+'</i>'+tr('s'+k)+' '+a.sp+(k==='R'?tr('second'):''));
          }).join('')+'</div>'+full('skip','skip');
      case 'shop':{
        const c=r.deck[pick],done=c.length>1;
        return h2(tr('shop')+' ×'+r.work)+tiles('select',pick)+explain(c)+
          full('mod-g','gold',true,done)+full('mod-w','wind',false,done)+full('mod-cut','cut',false,!E.canCut(r.deck,pick))+
          txt(tr('protect'))+full('leave','next');
      }
      case 'route':
        return h2(tr('route'))+track()+'<div class="choices">'+routes[chapter()+1].map(id=>{
          const z=levels[id],army=[...new Set(z.waves.join('').replaceAll('.',''))];
          const foes='<span class="army">'+army.map(k=>fig(k)).join('')+'</span>';
          return button('route-'+id,'<canvas data-preview="'+id+'"></canvas><b>'+tr('l'+id)+'</b>'+tr('wave')+' ×'+z.waves.length+foes+
            '<span class="'+(z.bonus?'red':'')+'">'+tr(z.bonus?'bonus':'normal')+'</span>'+icon('more'));
        }).join('')+'</div>';
      case 'end':
        return h2(tr('finish'))+fig('C','hero')+summary([['count',r.history.length],['slain',r.history.reduce((n,h)=>n+h.kills,0)],['spell',r.history.reduce((n,h)=>n+h.casts,0)]])+
          historyRows()+full('new','again',true)+full('expert','hard');
    }
  }
  function modal(resetScroll=true){
    const name=current();
    $('#veil').hidden=!name;
    $('main').inert=!!name;
    document.body.dataset.state=name||r.b.status;
    if(!name){panel.innerHTML='';return;}
    const scroll=panel.scrollTop;
    panel.innerHTML=(stack.length?'<button aria-label="'+tr('close')+'" class="close" data-do="close">×</button>':'')+dossier();
    figures(panel);panel.focus({preventScroll:true});panel.scrollTop=resetScroll?0:scroll;
  }
  function refresh(scroll=true){
    populate();modal(scroll);Stage.paint(r,ui);save();wake();
  }
  function open(what){
    if(what==='forecast')review=r.b.w;
    if(what==='deck')inspect=r.b.hand[ui.slot]??0;
    if(what==='help'||what==='map'){
      if(current()===what){close();return;}
      if(stack.at(-1)==='help'||stack.at(-1)==='map')stack.pop();
    }
    stack.push(what);last=0;modal();
  }
  function close(){
    if(stack.pop()==='tower'){ui.tower=null;ui.hover=null;}
    refresh();
  }

  function cast(p){
    const b=r.b;
    if(E.cast(r,ui.slot,p,fx))choose(b.hand[ui.slot]!=null?ui.slot:-1);
    else return warn(sel()?.[0]==='R'?'haste':'miss');
    refresh();
  }
  function action(token){
    const [act,arg]=token.split('-'),n=+arg,b=r.b;
    unlock();
    notice='';
    switch(act){
      case 'map':case 'help':case 'ask':case 'fresh':case 'hard':case 'deck':case 'forecast':return open(act);
      case 'close':return close();
      case 'sound':muted=!muted;unlock();break;
      case 'speed':speed=speed%3+1;break;
      case 'card':choose(n);break;
      case 'build':stopAim();if(!b.towers.length&&sel()?.[0]!=='C')warn('place');break;
      case 'spell':
        if(ui.mode==='spell'){stopAim();break;}
        if(ui.mode==='refold'){stopAim();refresh();}
        if(b.status!=='active')return warn('wait');
        if(!sel())return;
        if(stats(sel()).cast>b.ink)return warn('noInk');
        if(sel()[0]==='R')return cast({x:E.W/2,y:E.H/2});
        ui.mode='spell';ui.cursor=null;ui.hover=null;break;
      case 'swap':
        if(E.swap(b,ui.slot))choose(ui.slot);
        break;
      case 'start':
        if(ui.mode!=='build'){stopAim();break;}
        if(b.status==='ready'){
          if(!E.launch(b))return warn('place');
          paused=false;
        }else if(b.status==='active')paused=!paused;
        break;
      case 'refold':
        if(current()!=='tower'||b.swaps!==1)return;
        ui.mode='refold';ui.refold=ui.tower;return close();
      case 'pad':{
        if(ui.mode==='spell')return;
        if(ui.mode==='refold'){
          if(E.refold(b,ui.refold,n)){
            Stage.fold(n);
            if(b.towers.some(t=>t.pad===ui.refold))Stage.fold(ui.refold);
            sound('build');
          }
          stopAim();ui.hover=null;break;
        }
        const t=b.towers.find(t=>t.pad===n);
        if(t){ui.tower=n;return open('tower');}
        if(!sel())return warn('out');
        if(!E.build(r,ui.slot,n))return warn('noInk');
        Stage.fold(n);sound('build');choose(b.hand[ui.slot]!=null?ui.slot:-1);ui.hover=null;
        break;
      }
      case 'look':inspect=n;break;
      case 'view':review=n;break;
      case 'priority':b.towers.find(t=>t.pad===ui.tower).strong=!!n;break;
      case 'upgrade':case 'recall':{
        const t=b.towers.find(t=>t.pad===ui.tower);
        if(act==='upgrade')E.upgrade(b,t);
        else {E.recall(r,t);choose(b.hand.indexOf(t.i));}
        if(act==='upgrade')Stage.fold(t.pad);
        sound('build');return close();
      }
      case 'reset':case 'retry':case 'aid':case 'new':case 'expert':{
        if(act==='retry'||act==='aid'||current()==='ask')E.enter(r,b.id,act==='aid');
        else r=E.run(0,act==='expert'||current()==='hard');
        begin();break;
      }
      case 'draft':case 'skip':
        E.draft(r,arg);pick=Math.max(0,r.deck.findIndex(c=>c.length===1));break;
      case 'mod':
        E.modify(r,pick,arg);pick=Math.max(0,r.deck.findIndex(c=>c.length===1));break;
      case 'select':pick=n;break;
      case 'leave':r.step='route';break;
      case 'route':E.enter(r,n);begin();break;
      default:return;
    }
    if(!['sound','pad'].includes(act))sound('tap');
    refresh(!['select','view','priority','look','sound'].includes(act));
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-do]');
    if(btn&&!btn.disabled)action(btn.dataset.do);
    if(e.target===$('#veil')&&stack.length)close();
  });
  const screen=$('#battle');
  function point(e){
    const rect=screen.getBoundingClientRect();
    return {x:(e.clientX-rect.left)*E.W/rect.width,y:(e.clientY-rect.top)*E.H/rect.height};
  }
  screen.addEventListener('click',e=>{if(ui.mode==='spell'&&!busy())cast(point(e));});
  screen.addEventListener('pointermove',e=>{if(ui.mode==='spell'&&!busy()){ui.cursor=point(e);wake();}});
  $('#pads').addEventListener('pointerover',e=>{
    if(e.target.dataset.do&&!busy()){ui.hover=Number(e.target.dataset.do.split('-')[1]);wake();}
  });
  $('#pads').addEventListener('pointerout',()=>{ui.hover=null;wake()});
  $('#pads').addEventListener('focusin',e=>{if(e.target.dataset.do){ui.hover=Number(e.target.dataset.do.split('-')[1]);wake();}});
  $('#pads').addEventListener('focusout',()=>{ui.hover=null;wake()});
  document.addEventListener('keydown',e=>{
    if(e.key===' '&&e.target.closest?.('a,button'))return;
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(e.key==='Escape'){
      if(stack.length)close();
      else if(!busy()&&(ui.mode!=='build'||r.b.status==='active'))action('start');
      return;
    }
    if(busy())return;
    const k=e.key.toLowerCase();
    let op={' ':'start',s:'spell',b:'build',x:'swap',d:'deck'}[k];
    if(/^[1-4]$/.test(k)&&r.b.hand[+k-1]!=null)op='card-'+(+k-1);
    if(op){e.preventDefault();action(op);}
  });
  function layout(){
    const el=$('#table'),w=Math.min(el.clientWidth,el.clientHeight*E.W/E.H);
    Object.assign($('#sheet').style,{width:w+'px',height:w*E.H/E.W+'px'});
    Stage.paint(r,ui);
  }
  new ResizeObserver(layout).observe($('#table'));
  window.addEventListener('boopland:languagechange',()=>refresh(false));
  let last=0,acc=0,id=0,paintAt=0,idleTimer=0;
  function wake(){
    if(id||document.hidden||busy())return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    id=requestAnimationFrame(advance);
  }
  Stage.calm.addEventListener('change',wake);
  function advance(now){
    id=0;
    if(document.hidden||busy()){last=0;return;}
    const elapsed=last?Math.min(.1,(now-last)/1000):0;last=now;
    const b=r.b;
    if(playing()){
      acc+=elapsed*speed;
      while(acc>=E.DT&&b.status==='active'){
        E.step(r,fx);acc-=E.DT;
        if(b.time%60===0&&b.status==='active')save();
      }
      if(b.status!=='active'){
        if(b.status==='won'){
          E.settle(r);
          if(r.step==='end')expert=true;
          sound('win');
        }else if(b.status==='ready')sound('build');
        acc=0;choose(-1);refresh();return;
      }
      meta();hint();
    }
    if(!paused&&ui.mode==='build')ui.clock+=elapsed;
    Stage.paint(r,ui,Math.min(.08,(now-paintAt)/1000));paintAt=now;
    if(playing())wake();
    else if(Stage.busy()||(!Stage.calm.matches&&!paused&&ui.mode==='build'))idleTimer=setTimeout(wake,29);
    else last=0;
  }
  function suspend(){
    if(r.b.status==='active'){paused=true;stopAim();}
    save();cancelAnimationFrame(id);clearTimeout(idleTimer);id=0;last=0;
    if(audio?.state==='running')audio.suspend().catch(()=>{});
  }
  function sync(){
    if(feed)return;
    try{
      const raw=storage().getItem(key);
      if(raw===previous||!load(raw))return;
      previous=raw;
    }catch{return;}
    begin();paused=r.b.status==='active';refresh();
  }
  window.addEventListener('storage',e=>{if(e.key===key&&!document.hidden)sync();});
  function resume(){
    if(document.hidden)return;
    sync();
    last=0;refresh(false);layout();
  }
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
  window.addEventListener('blur',suspend);
  window.addEventListener('focus',resume);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',e=>{if(e.persisted)resume();});
  choose(-1);resume();
})();
