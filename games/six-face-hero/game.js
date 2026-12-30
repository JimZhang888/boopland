(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const {family,form,range,bars}=Six;
  const {icon,figure}=Sketch;
  const t=(key,n)=>BooplandI18n.t('six-face-hero.'+key,{n});
  const key='boopland.six-face-hero.v1', menu=$('menu'), board=$('board');
  const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
  const seed=()=>1+Math.floor(Math.random()*99999999);
  const button=(id,text,cls='',off=false,attrs='')=>'<button type="button" data-do="'+id+'" class="'+cls+'" '+(off?'disabled ':'')+attrs+'>'+text+'</button>';
  const labelled=(id,text,desc,cls='plain')=>button(id,text,cls,false,'aria-label="'+desc+'" title="'+desc+'"');
  const arrKeys=['attack','block','heal'];
  const marks=['⚔','⬡','♥'];
  const glyph=(i,n,pre='')=>'<b class="stat s'+i+'" title="'+t(arrKeys[i])+'">'+marks[i]+' '+pre+n+'</b>';
  const stats=(v,pre='')=>v.map((n,i)=>n?glyph(i,n,pre):'').join(' ');
  const tone=(id,inner)=>'<span class="tone f'+family(id)+'">'+inner+'</span>';
  const face=id=>tone(id,t('face'+family(id)));
  const roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X'];
  const bonus=[[0,0,0],[3,0,0],[0,4,0],[0,0,2],[7,0,0],[2,0,0],[5,0,0],[5,0,0],[7,0,0],[0,6,0],[4,4,0]];
  const relics=[[2,0,0],[0,3,0],[0,0,1],[6,0,0],[3,1,0],[2,0,2]];
  const bonusLine=(id,isRelic=false)=>{
    const m=form(id),cond=isRelic?[0,0,0,11,12,7][m]:(m>3?m:0);
    return (cond?t('cond'+cond)+' ':'')+stats((isRelic?relics:bonus)[m],'+');
  };
  const base=k=>k===2?glyph(0,3)+' '+t('drain')+' 2':stats(bars[k]);
  const caption=(id,relic=false)=>face(id)+' '+(relic?t('r'+form(id)):roman[form(id)]);
  const detail=(id,relic=false,full=false)=>{
    const k=family(id);
    return '<div class="detail"><strong>'+caption(id,relic)+'</strong> '+(!relic?base(k):'')+
      (relic||form(id)?'<div class="bonus">'+bonusLine(id,relic)+'</div>':'')+
      (full&&!relic&&[3,5].includes(k)?'<small>'+t('extra'+k)+'</small>':'')+'</div>';
  };
  const finished=()=>['win','loss'].includes(s.phase);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const bookTabs=['loadout','faces','relic','log'];
  let s=Six.create(seed()), meta={best:[0,0,0],faces:range(6),relic:[],day:0,dailyBest:0,audio:true};
  let slot=0,pocket=0,paths=false,sheet='',tab=0,choice=0,filter=0,locked=false,ac;
  const unique=arr=>Array.from(new Set(arr));
  const tabSave = window.BooplandProgress({
    merge(next, other, before) {
      const a = next.meta, b = other.meta;
      if (!b || b.best?.length !== 3 || !['best','faces','relic'].every(k =>
          Array.isArray(b[k]) && b[k].every(Number.isSafeInteger))) return;
      a.best = a.best.map((v, i) => Math.max(v, b.best[i]));
      for (const k of ['faces','relic']) a[k] = unique([...b[k], ...a[k]]);
      if (a.audio === before.meta?.audio && typeof b.audio === 'boolean') a.audio = b.audio;
      if (b.day === today() && Number.isSafeInteger(b.dailyBest)) {
        a.dailyBest = Math.max(a.day === b.day ? a.dailyBest : 0, b.dailyBest);
        a.day = b.day;
      }
      // A sound toggle or a fight left open yesterday must not replace today's run.
      const newDaily = next.s.mode === 1 && next.s.seed !== today() && other.s?.mode === 1 && other.s.seed === today();
      if ((newDaily || JSON.stringify(next.s) === JSON.stringify(before.s)) && Six.valid(other.s)) next.s = other.s;
    }
  });
  function load(){
    try {
      const saved=JSON.parse(tabSave.getItem(key));
      if(!saved)return;
      if(Six.valid(saved.s))s=saved.s;
      if(saved.meta&&Number.isSafeInteger(saved.meta.dailyBest)&&saved.meta.best?.length===3&&['best','faces','relic'].every(k=>Array.isArray(saved.meta[k])&&saved.meta[k].every(Number.isSafeInteger))){
        meta={...meta,...saved.meta};
      }
    }catch{ $('warning').hidden=false }
  }
  function save(){
    try{
      meta.faces=unique([...meta.faces,...s.deck,...s.bag]);
      meta.relic=unique([...meta.relic,...s.relics]);
      meta.best[s.mode]=Math.max(meta.best[s.mode],s.wins);
      if(s.mode===1&&today()===s.seed){
        if(meta.day!==s.seed)meta.dailyBest=0;
        meta.dailyBest=Math.max(meta.dailyBest,s.wins);
        meta.day=s.seed;
      }
      tabSave.setItem(key,JSON.stringify({s,meta}));
      $('warning').hidden=true;
    }catch{ $('warning').hidden=false }
  }
  const voices=new Set();
  function sound(type){
    if(!meta.audio||document.hidden||!window.AudioContext)return;
    try{
      ac??=new AudioContext();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      const notes=({roll:[400,550,450,720],play:[208,130],kill:[392,494,586,784],swap:[525,750],loss:[294,246,196]})[type]||[560];
      notes.forEach((hz,i)=>{
        const osc=ac.createOscillator(), gain=ac.createGain(), time=ac.currentTime+i*(type==='roll'?.033:.075);
        osc.type='triangle'; osc.frequency.value=hz;
        gain.gain.setValueAtTime(.001,time);
        gain.gain.exponentialRampToValueAtTime(.084,time+.008);
        gain.gain.exponentialRampToValueAtTime(.0001,time+(type==='roll'?.055:.2));
        osc.connect(gain); gain.connect(ac.destination);
        osc.start(time);osc.stop(time+.21);
        voices.add(osc);osc.onended=()=>voices.delete(osc);
      });
    }catch{}
  }
  function trail(){
    const a=(s.stage-1)%9;
    return '<nav>'+button('modes',t('mode'+s.mode)+' · '+s.stage+(s.mode===2?' / ∞':' / 9')+' ▾','mode')+
    '<div class="trail" aria-hidden="true">'+range(9).map(i=>'<i class="'+(i<a?'past':i===a?'here':'')+'">'+(i%3===2?'♛':'')+'</i>').join('')+'</div>'+
    button('modes',t('modes'),'plain')+'</nav>';
  }
  const intent=e=>t('intent'+e.kind)+' '+glyph(0,e.attack)+(e.guard?' '+glyph(1,e.guard):'');
  function fighter(id,hp,max){
    const foe=id>=0;
    return '<div class="fighter '+(foe?'enemy':'hero')+'"><div class="portrait">'+figure(id)+'</div>'+
      '<div class="name">'+(foe?(s.elite?'✧ ':s.stage%3===0?'♛ ':'')+t('foe'+id):t('hero'))+' <b>♥ '+hp+'/'+max+'</b></div>'+
      '<div class="meter"><div style="width:'+hp/max*100+'%"></div></div></div>';
  }
  const combo=p=>t('combo'+p.combo)+' '+(p.combo===3?glyph(1,2,'+'):glyph(0,p.combo===1?10:5,'+'));
  function fight(){
    const p=Six.forecast(s),j=Six.intent(s),n=Six.intent(s,s.turn+1);
    const dies=s.dice.map((k,i)=>{
      const id=s.deck[k];
      const desc=t('face'+family(id))+' '+roman[form(id)]+' '+t(s.held[i]?'held':'hold');
      return button('hold:'+i,'<span class="cubeWrap">'+icon(family(id),true)+'</span><span class="tag">'+caption(id)+'</span>'+
        '<span class="lock">'+(s.held[i]?'✓ ':'')+t(s.held[i]?'held':'hold')+'</span>','die'+(s.held[i]?' held':''),false,'aria-pressed="'+s.held[i]+'" aria-label="'+desc+'"');
    }).join('');
    let hint=s.rolls===0?t('empty'):s.held.every(Boolean)?t('locked'):t('hint');
    const i=s.held.lastIndexOf(true);
    if(i>=0&&s.rolls&&!s.held.every(Boolean)){
      const id=s.deck[s.dice[i]],k=family(id);
      hint=face(id)+' '+base(k)+' '+bonusLine(id)+(k===3?' +2 × '+s.dice.filter(a=>[0,2,3].includes(family(s.deck[a]))).length:k===5?' +'+Math.min(4,s.used*2)+' · ↻ +1':'');
    }
    const delta=(k,v)=>'<span>'+t(k)+' <strong>'+v+'</strong></span>';
    return '<section class="arena"><div class="intents"><b>'+t('now')+' · '+intent(j)+'</b><small>→ '+t('then')+' · '+intent(n)+'</small></div>'+
      '<div class="ring">'+fighter(-1,s.hp,s.max)+fighter(s.foe,s.enemy,s.maxEnemy)+'<div class="turn">'+t('turn',s.turn)+'</div></div>'+
      '<div class="actions">'+button('book:0',t('gear')+' · '+t('relic')+' '+s.relics.length,'plain')+
        button('book:3',t('log')+' ›','plain')+'</div></section>'+
      '<section class="tray"><div class="trayTop">'+button('rules',combo(p),'plain combo')+'<div>'+glyph(0,p.hit)+' '+glyph(1,p.block)+' '+glyph(2,p.gain)+'</div></div>'+
      '<div class="dice">'+dies+'</div><div class="hint" aria-live="polite">'+hint+'</div>'+
      '<div class="preview" aria-live="polite">'+delta('damage',p.dealt)+delta('heal','+'+p.gain)+delta('taken',p.taken?'−'+p.taken:0)+'</div>'+
      '<div class="controls">'+button('flip',t('flip'),'turnover',s.flipped||!s.rolls)+button('roll','↻ '+t('roll')+' · '+s.rolls,'roll',!s.rolls||s.held.every(Boolean))+
        button('play',p.kill?'✧ '+t('kill'):!p.left?'! '+t('danger'):t('play')+' →','main'+(!p.left?' danger':''))+'</div></section>';
  }
  function flips(){
    return '<div class="scroll"><p>'+t('flipRule')+'</p><div class="loot">'+s.dice.map((k,i)=>{
      const next=Six.previewFlip(s,i),p=Six.forecast(next),id=next.deck[next.dice[i]];
      const result=t('damage')+' '+p.dealt+' · '+t('heal')+' +'+p.gain+' · '+t('taken')+' '+(p.taken?'−'+p.taken:0);
      return button('turnover:'+i,icon(family(id),true)+'<div>'+ (i+1)+' · '+caption(s.deck[k])+' → '+caption(id)+
        '<small>'+result+'</small></div>','item');
    }).join('')+'</div></div>';
  }
  function record(p){
    if(!p)return '';
    return '<div class="record"><div><small>'+t('step',p.stage)+' · '+t('turn',p.turn)+' · '+t('intent'+p.kind)+'</small>'+
      '<div>'+p.faces.map(id=>icon(family(id))).join('')+' '+combo(p)+'</div></div>'+
      '<div>'+t('damage')+' '+p.dealt+' · '+t('taken')+' '+p.taken+'<br>'+t('heal')+' +'+p.gain+' · '+t('block')+' '+p.prevented+'</div>'+
      (p.active.length?'<small>'+p.active.map(i=>caption(i,true)).join(' · ')+'</small>':'')+'</div>';
  }
  const heading=(title,extra='')=>'<div class="heading"><h2>'+title+'</h2><b>♥ '+s.hp+'/'+s.max+'</b></div>'+extra;
  const chooseReward=()=>{
    const r=s.phase==='relic';
    return '<section class="page">'+heading(t('won')+' · '+t('step',s.stage))+
      '<div class="sum">'+t('damage')+' '+s.last.dealt+' · '+t('rest')+' ♥ +'+s.rest+'</div>'+
      '<h3>'+t(r?'get':'reward')+'</h3><div class="loot">'+s.loot.map((id,i)=>button('take:'+i,
        icon(family(id),!r)+detail(id,r,true)+'<b>›</b>','item')).join('')+'</div>'+
      button('take:-1',t('skip')+' · ♥ +'+Math.min(9,s.max-s.hp),'roll')+'</section>';
  };
  function grid(list,name,current){
    return '<div class="grid '+name+'">'+list.map((id,i)=>button(name+':'+i,icon(family(id))+'<span>'+caption(id)+'</span>',current===i?'selected':'',false,'aria-pressed="'+(i===current)+'"')).join('')+'</div>';
  }
  function forge(){
    return '<section class="page workshop">'+heading(t('forge'))+'<div class="tip">'+t('suggest')+'</div>'+
      '<div class="smallrow">'+t('gear')+button('book:0',t('relic')+' '+s.relics.length+' ›','plain')+'</div>'+
      grid(s.deck,'slot',slot)+
      (s.bag.length?'<div class="compare">'+detail(s.deck[slot])+'<b>→</b>'+detail(s.bag[pocket])+'</div>'+
      '<div class="smallrow">'+t('bag')+' · '+s.bag.length+button('swap','⇄ '+t('swap'),'swap')+'</div>'+
      grid(s.bag,'pocket',pocket):'<div class="tip">'+t('bag')+' · '+t('none')+'</div>')+
      button('paths',t('routes')+' →','main')+'</section>';
  }
  function route(){
    const stage=s.stage+1, boss=stage%3===0;
    return '<section class="page">'+heading(t('choose'))+'<h3>'+t('step',stage)+'</h3><div class="loot">'+
      range(boss?1:2).map(i=>{
        const e=Six.route(s,stage,i);
        const intentLine=intent(Six.intent(e,1));
        return button('next:'+i,figure(e.foe)+'<div><strong>'+t(boss?'boss':e.elite?'elite':'easy')+' · '+t('foe'+e.foe)+'</strong>'+
          '<div>♥ '+e.enemy+' · '+intentLine+'</div><div class="reward">'+(stage!==9||s.mode===2?t('rest')+' ♥ +'+(boss?9:i?2:4)+' · '+face(e.bias)+(boss||i?' + '+t('relic'):''):t('win'))+'</div></div>','item');
      }).join('')+'</div>'+button('edit','‹ '+t('edit'))+'</section>';
  }
  function end(){
    const keys=['wins','turns','best','blocked','healed'];
    return '<section class="page result">'+heading(t(s.phase))+'<div class="endpic">'+figure(s.hp?-1:s.foe)+'</div>'+
      '<div class="summary">'+['total','rounds','peak','block','heal'].map((k,i)=>'<span>'+t(k)+'<b>'+s[keys[i]]+'</b></span>').join('')+'</div>'+
      record(s.last)+'<div class="tip">'+(s.hp?'✧ '+t('mode'+s.mode)+' · '+t('seed')+' '+s.seed:t('lossTip'))+'</div>'+
      '<div class="actions">'+button('book:0',t('loadout'),'plain')+button('book:3',t('log'),'plain')+'</div>'+
      '<div class="controls">'+button('retry',t('again'))+button('modes',t('new'),'main')+'</div></section>';
  }
  function book(){
    let body='';
    if(!tab)body='<h3>'+t('gear')+'</h3>'+s.deck.map(id=>'<div class="item">'+icon(family(id),true)+detail(id,false,true)+'</div>').join('')+
      '<h3>'+t('relic')+'</h3>'+(s.relics.map(id=>'<div class="item">'+icon(family(id))+detail(id,true)+'</div>').join('')||t('none'));
    else if(tab===3)body=s.log.map(record).join('')||t('none');
    else {
      const r=tab===2;
      const list=meta[bookTabs[tab]];
      body='<div class="smallrow">'+list.length+' / '+(r?36:66)+'<span>✓</span></div>'+
        '<div class="filters">'+range(6).map(i=>labelled('filter:'+i,icon(i),t('face'+i),filter===i?'selected':'')).join('')+'</div>'+
        range(r?6:11).map(i=>{
          const id=i*6+filter;
          return '<div class="item">'+(list.includes(id)?'✓':'○')+detail(id,r,i===0)+'</div>';
        }).join('');
    }
    return '<div class="tabs">'+bookTabs.map((k,i)=>button('book:'+i,t(k),i===tab?'selected':'')).join('')+'</div><div class="scroll">'+body+'</div>';
  }
  const dailyInfo=()=>today()+' · '+(meta.day===today()?meta.dailyBest:0)+'/9';
  window.BooplandDay?.onChange(()=>{
    const label=document.querySelector('[data-do="choice:1"] small');
    if(label)label.textContent=dailyInfo();
  });
  function modes(){
    return '<div class="scroll"><div class="tip">'+t('seed')+' '+s.seed+' · '+t('best')+' '+meta.best[s.mode]+'</div><div class="loot">'+range(3).map(i=>
      button('choice:'+i,'<strong>'+t('mode'+i)+'</strong><small>'+(i===1?dailyInfo():i===2?'∞ · '+t('best')+' '+meta.best[2]:t('total')+' × 9')+'</small>','item')).join('')+
      '<p>'+t('help3')+'</p></div>'+button('close',t('resume'));
  }
  function rules(){
    return '<div class="scroll"><p>'+t('help1')+'</p><p>'+t('help2')+'</p><p>'+t('safe')+'</p>'+
      '<div class="legend">'+arrKeys.map((k,i)=>t(k)+' '+glyph(i,'')).join(' · ')+'</div>'+
      '<p>'+[1,2,3].map(c=>combo({combo:c})).join(' · ')+'</p>'+
      range(6).map(i=>'<div class="item">'+icon(i,true)+detail(i,false,true)+'</div>').join('')+
      '<p>F · '+t('flipRule')+'</p><p>'+t('help3')+'</p><small>1 / 2 / 3 · '+t('hold')+'　R · '+t('roll')+'　↵ · '+t('play')+'</small></div>';
  }
  function popup(){
    if(!sheet){menu.close();menu.replaceChildren();return}
    const confirm=sheet==='new';
    const contents=sheet==='flip'?flips():sheet==='book'?book():sheet==='modes'?modes():confirm?
      '<h3>'+t('mode'+choice)+'</h3><p>'+t('warn')+'</p><div class="controls">'+button('close',t('resume'))+button('accept',t('start'),'main')+'</div>':rules();
    menu.innerHTML='<div class="heading"><h2 id="sheetTitle">'+t(sheet)+'</h2>'+labelled('close','×',t('close'),'cross')+'</div>'+contents;
    if(!menu.open)menu.showModal();
  }
  function paint(){
    const before=document.activeElement?.dataset?.do;
    const keys=document.activeElement?.matches(':focus-visible');
    const pocketY=board.querySelector('.pocket')?.scrollTop||0;
    $('tools').innerHTML=labelled('sound',meta.audio?'♪':'×♪',t('sound'),'plain audio')+labelled('book:0','<svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 5Q7 3 14 7Q21 3 26 5L25 22Q19 20 14 24Q9 21 3 22ZM14 7V24M6 10L10 11M6 14L10 15M18 11L22 10M18 15L22 14"/></svg>',t('book'))+labelled('rules','?',t('rules'));
    $('tools').querySelector('[data-do="sound"]').setAttribute('aria-pressed',String(meta.audio));
    board.className=s.phase;
    board.innerHTML=trail()+'<div class="content">'+(s.phase==='battle'?fight():finished()?end():s.phase==='forge'?(paths?route():forge()):chooseReward())+'</div>';
    const pocketEl=board.querySelector('.pocket');
    if(pocketEl)pocketEl.scrollTop=pocketY;
    popup();
    if(keys&&before)document.querySelector('[data-do="'+before+'"]')?.focus({preventScroll:true});
  }
  function start(id,mode){
    s=Six.create(id,mode);
    slot=pocket=0; sheet=''; paths=false;
  }
  function act(action){
    if(action==='sound'){
      // Mute stays responsive while a turn is animating. Keep the board and focus intact.
      meta.audio=!meta.audio;
      const toggle=$('tools').querySelector('[data-do="sound"]');
      toggle.textContent=meta.audio?'♪':'×♪';
      toggle.setAttribute('aria-pressed',String(meta.audio));
      if(meta.audio)sound('sound');
      else for(const voice of voices)voice.stop();
      save();return;
    }
    if(!action||locked)return;
    const [a,num]=action.split(':'),i=Number(num);
    if(a==='roll'&&board.classList.contains('rolling')&&!reduce.matches)return;
    if(a==='flip'&&!Six.previewFlip(s,0))return;
    if(['book','rules','modes','choice','filter','close','flip'].includes(a)){
      if(a==='filter')filter=i;
      else if(a==='choice'){
        choice=i;
        if(!finished()&&(s.turns||s.used))sheet='new';
        else return act('accept');
      }else{
        if(a==='book')tab=i;
        sheet=a==='close'?'':a;
      }
      popup(); sound();return;
    }
    if(a==='accept')start(choice===1?today():seed(),choice);
    else if(a==='retry')start(s.seed,s.mode);
    else if(a==='hold'){if(!Six.hold(s,i))return}
    else if(a==='turnover'){if(!Six.flip(s,i))return;sheet='';}
    else if(a==='play'){
      if(!Six.play(s))return;
      save();
      const p=s.last;
      const cue=p.kill?'kill':!p.left?'loss':'play';
      sound(cue);
      locked=true;
      board.classList.add('striking');
      board.querySelector('.hero .portrait').insertAdjacentHTML('beforeend','<b class="float">'+(p.gain?'+'+p.gain+' ':'')+'−'+p.taken+'</b>');
      board.querySelector('.enemy .portrait').insertAdjacentHTML('beforeend','<b class="float">−'+p.dealt+'</b>');
      setTimeout(()=>{locked=false;paint()},reduce.matches?90:535);
      return;
    }else if(a==='roll'){if(!Six.reroll(s))return}
    else if(a==='take'){
      if(!Six.take(s,i))return;
      slot=pocket=0;
      if(s.bag.length){
        const fresh=family(s.bag[0]);
        const idx=s.deck.findIndex(id=>family(id)===fresh&&!form(id));
        slot=idx<0?Math.max(0,s.deck.findIndex(id=>!form(id))):idx;
      }
    }else if(a==='paths')paths=true;
    else if(a==='edit')paths=false;
    else if(a==='slot')slot=i;
    else if(a==='pocket')pocket=i;
    else if(a==='swap'){if(!Six.swap(s,slot,pocket))return}
    else if(a==='next'){if(!Six.next(s,i))return;paths=false}
    save();
    paint();
    sound(a);
    if(a==='roll'||a==='next'){
      board.classList.add('rolling');
      setTimeout(()=>board.classList.remove('rolling'),225);
    }
    if(a==='swap')board.querySelector('.slot .selected')?.classList.add('flash');
  }
  $('defs').innerHTML=Sketch.defs;
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-do]');
    if(b&&!b.disabled)act(b.dataset.do);
  });
  document.addEventListener('keydown',e=>{
    if(e.repeat||menu.open||s.phase!=='battle'||e.ctrlKey||e.altKey||e.metaKey)return;
    if(['1','2','3'].includes(e.key))act('hold:'+(Number(e.key)-1));
    if(e.key.toLowerCase()==='r')act('roll');
    if(e.key.toLowerCase()==='f')act('flip');
    if(e.key==='Enter'&&!e.target.closest('button,a'))act('play');
  });
  menu.addEventListener('cancel',()=>{sheet=''});
  menu.addEventListener('click',e=>{if(e.target===menu&&e.clientX<menu.getBoundingClientRect().left)act('close')});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)ac?.suspend().catch(()=>{})});
  addEventListener('boopland:languagechange',()=>{if(!locked)paint()});
  // Every accepted input is already saved synchronously. A stale tab must not
  // overwrite a later run in another tab when it closes.
  addEventListener('pageshow',e=>{if(e.persisted){load();paths=false;sheet='';slot=pocket=0;paint()}});
  load();
  save();
  paint();
})();
