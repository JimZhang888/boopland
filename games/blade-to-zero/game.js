(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({scores:{scores:'flags'}, levels:['games']});
  // The shared loader offers retry if a required script fails.
  if (!window.BooplandI18n || typeof Blades==='undefined' || typeof Stages==='undefined')return;
  const $ = id => document.getElementById(id);
  const t = (key, values) => BooplandI18n.t('blade-to-zero.'+key, values);
  const B = Blades, N = Stages.length/2, saveKey = 'boopland:blade-to-zero:v1';
  const all=Stages.concat(SealedStages);
  const bookLength=i=>i>=2*N?SealedStages.length:N;
  const board = $('board'), modal = document.querySelector('dialog');
  const art = ['chest','sprout','cap','bat','cub','beetle'];
  const icons = {
    back:'M20 12H4m7-7-7 7 7 7',
    help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3v.1',
    pause:'M8 5v14M16 5v14',
    on:'M3 9h4l5-4v14l-5-4H3zM15 9q3 3 0 6m3-9q6 6 0 12',
    off:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
    grid:'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
    undo:'M9 4 3 10l6 5M4 10h9q8 0 8 6t-10 4',
    retry:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
    rewind:'M4 5v14M19 5 8 12l11 7z',
    swap:'M3 8h17l-4-4M21 16H4l4 4',
    hint:'M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8zM10 21h4M10 9q.5-2 2-2',
    close:'M6 6l12 12M18 6 6 18'
  };
  const icon = name => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  function elem(tag,cl,text) {
    const el=document.createElement(tag);
    if(cl) el.className=cl;
    if(text!=null) el.textContent=text;
    return el;
  }
  function image(name,cl) {
    const el=elem('img',cl);
    el.alt=''; el.src=name+'.webp'; el.draggable=false;
    return el;
  }
  const label=(el,value)=>el.setAttribute('aria-label',value);
  let store, disk={}, muted=false, volatile=false, lastWrite;
  try {
    store=window.BooplandFeed?.storage ?? localProgress;
    disk=JSON.parse(store.getItem(saveKey)) || {};
    muted=disk.muted===true;
  } catch { disk={}; volatile=!store; }
  const scores=all.map((_,i)=>Number.isInteger(disk.scores?.[i])?disk.scores[i]&7:0);
  const games=all.map((_,i)=>{
    const g=disk.games?.[i];
    return {actions:Array.isArray(g?.actions)?g.actions.slice(0,26):[],assisted:g?.assisted===true};
  });
  const valid=i=>Number.isInteger(i)&&i>=0&&i<all.length;
  let id=window.BooplandFeed?.pick(N) ?? (valid(disk.id)?disk.id:0);
  let b,game,states,s,tiles,hero,trail,dead,advice,message,overlay,book,winTimer,context;
  const mode=i=>i<N?'story':i<2*N?'extra':'seal';
  const level=i=>t(mode(i))+' '+String(i%N+1).padStart(2,'0')+' / '+bookLength(i);
  const finished=()=>B.won(s);
  function save(setting) {
    try {
      const data=JSON.stringify({id,games,scores,muted});
      if(data!==lastWrite){store.setItem(saveKey,data,setting);lastWrite=data;volatile=false}
    }
    catch {volatile=true}
  }
  function soundButton(){
    const text=t(muted?'enable':'mute');
    $('sound').innerHTML=icon(muted?'off':'on');
    $('sound').title=text;label($('sound'),text);
  }
  // Short attack, metal and wood transients. No playback loop.
  function hit(kind){
    if(muted || document.hidden || !window.AudioContext)return;
    try {
      context ||= new AudioContext();
      if(context.state==='suspended')context.resume().catch(()=>{});
      const start=context.currentTime;
      const tone=(from,to,duration,gain,delay=0)=>{
        const o=context.createOscillator(),g=context.createGain(),time=start+delay;
        o.type='triangle';o.frequency.setValueAtTime(from,time);o.frequency.exponentialRampToValueAtTime(to,time+duration);
        g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(gain,time+.006);g.gain.exponentialRampToValueAtTime(.0001,time+duration);
        o.connect(g).connect(context.destination);o.start(time);o.stop(time+duration+.01);
      };
      if(kind==='error')tone(164,82,.15,.065);
      else if(kind==='undo')tone(410,252,.1,.045);
      else {
        tone(600,110,.09,.06);
        if(kind==='zero'||kind==='win'||kind==='swap'){
          tone(1540,1536,.33,.04);tone(2421,2416,.18,.023);
          if(kind==='win')tone(2071,2050,.55,.032,.1);
        }
      }
    } catch { /* Audio may be restricted in an embedding. */ }
  }
  function pulse(el,cls='pop'){
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function place(el,i){
    el.style.setProperty('--x',i%b.w);
    el.style.setProperty('--y',Math.floor(i/b.w));
  }
  function load(i){
    clearTimeout(winTimer); shut();
    id=i; b=B.board(all[id]); game=games[id];
    states=B.replay(b,game.actions);game.actions.length=states.length-1;
    board.replaceChildren();
    board.style.setProperty('--ratio',b.w/b.h);board.style.setProperty('--w',b.w);
    tiles=b.cells.map((v,index)=>{
      const el=elem(v==='.'?'div':'button',v==='.'?'void':'tile');
      if(v!=='.'){
        el.dataset.i=index;
        el.onclick=()=>play(index);
        if(v!=='s'){
          if(b.seals.includes(index))el.append(elem('span','seal','0'));
          el.append(image(b.mate[index]!=null?'dragon':art[b.cost[index]]),elem('b','',b.cost[index]||'0'));
        }
      }
      place(el,index); board.append(el);return el;
    });
    hero=image('hero','actor');
    trail=document.createElementNS('http://www.w3.org/2000/svg','svg');
    trail.setAttribute('viewBox','0 0 '+100*b.w+' '+100*b.h);
    trail.classList.add('trail');trail.setAttribute('aria-hidden','true');
    board.append(trail,hero);
    refresh();
    save();
    if(finished())open('win');
  }
  function path(){
    let shape='',seals='',ties='',last;
    const point=i=>[(i%b.w+.5)*100,(Math.floor(i/b.w)+.5)*100];
    states.forEach((x,i)=>{
      if(last?.pos===x.pos)return;
      let [u,v]=point(x.pos);
      shape+=(i?'L':'M')+u+' '+v;
      if(!i || last.queue.length>x.queue.length){
        seals+='<circle cx="'+u+'" cy="'+v+'" r="'+(i?9:6)+'" fill="'+(i?'#b26739':'#fff7dc')+'" stroke="#a56540" stroke-width="2.6"/>';
        if(i)seals+='<path d="M'+u+' '+(v-5)+'l3 5-3 5-3-5z" fill="#ffe7a6"/>';
      }
      last=x;
    });
    for(const [a,c] of b.links){
      if((s.used&(1<<a))&&(s.used&(1<<c)))continue;
      const [x,y]=point(a),[u,v]=point(c);
      ties+='<g transform="translate('+(x+u)/2+' '+(y+v)/2+') rotate('+(x===u?90:0)+')" stroke="#ac4832" stroke-width="2.6" fill="#ffedc8"><rect x="-10" y="-4" width="10" height="8" rx="4"/><rect x="0" y="-4" width="10" height="8" rx="4"/><path d="M-4 0h8"/></g>';
    }
    trail.innerHTML='<path d="'+shape+'" stroke="#b27c54" stroke-width="4.4" stroke-linecap="round" stroke-dasharray="5 9" fill="none"/>'+seals+ties;
    place(hero,s.pos);
    const prev=states.slice().reverse().find(x=>x.pos!==s.pos);
    hero.classList.toggle('flip',prev?prev.pos>s.pos&&prev.pos-s.pos===1:s.pos%b.w>=b.w/2);
  }
  function checkpoint(){
    // If a blade was just drawn, return to the previous draw.
    for(let k=states.length-2;k>0;k--) if(states[k].queue.length<states[k-1].queue.length)return k;
    return 0;
  }
  function diagnose(){
    if(finished())return '';
    const previous=states.at(-2);
    const drawn=previous && previous.queue.length>s.queue.length;
    // In the journey we can pinpoint a missed swap before the draw.
    // In the remix, only warn on visible failures until a hint is requested.
    const noRoute=id<N && !B.solve(b,s);
    if(noRoute && drawn && !B.reason(b,previous,B.SWAP)){
      const swapped=B.step(b,previous,B.SWAP);
      if(B.solve(b,B.step(b,swapped,s.pos)))return 'missedSwap';
    }
    if(!B.moves(b,s).length){
      if(s.must!=null)return 'pairFail';
      if(b.adjacent[s.pos].some(i=>B.reason(b,s,i)==='sealRule'))return 'sealRule';
      return b.adjacent[s.pos].some(i=>!(s.used&(1<<i)))?'short':'corner';
    }
    if(B.divided(b,s))return 'split';
    if(!noRoute)return '';
    if(game.actions.at(-1)===B.SWAP)return 'badSwap';
    return 'blocked';
  }
  function refresh(){
    message=advice=null;
    s=states.at(-1);dead=diagnose();
    render();
  }
  function render(){
    soundButton();
    const name=level(id);
    $('levels').querySelector('span').textContent=name;
    label($('levels'),t('levels')+' · '+name);
    $('count').textContent=s.left+' / '+b.count;
    label($('count').parentNode,t('remaining',{n:s.left}));
    $('loot').hidden=b.chest<0;
    $('loot').classList.toggle('found',B.treasure(b,s));
    $('loot').alt=t(B.treasure(b,s)?'got':'chest');
    $('strength').textContent=s.power;
    $('meter').style.width=s.power/s.capacity*100+'%';
    const canSwap=!B.reason(b,s,B.SWAP);
    $('queue').replaceChildren();
    s.queue.forEach((power,i)=>{
      if(i)$('queue').append(elem('em','','›'));
      $('queue').append(elem('strong',i<2&&canSwap?'first':'',power));
    });
    if(!s.queue.length)$('queue').append(elem('span','','—'));
    const swap=$('swap');
    swap.hidden=!b.exchange;
    swap.disabled=!canSwap;
    swap.classList.toggle('mark',advice?.a===B.SWAP);
    swap.querySelector('span').textContent=t(s.swapped?'spent':'swap')+(s.swapped?'':!canSwap?' —':' ×1');
    label(swap,t('swapRule'));swap.title=t('swapRule');
    const options=B.moves(b,s);
    tiles.forEach((el,i)=>{
      if(el.dataset.i==null)return;
      const past=!!(s.used&(1<<i)),here=s.pos===i,live=options.includes(i)&&!finished();
      const pair=b.mate[i]!=null;
      el.className='tile'+(here?' here':past?' past':live?' live':'')+
        (!past&&b.chest===i?' treasure':'')+(!past&&pair?' pair':'')+(advice?.a===i?' mark':'');
      for(const child of el.children)child.hidden=past;
      el.tabIndex=live?0:-1;
      const info=here?t('hero'):past?t('used'):i===b.chest?t('chest'):t(pair?'dragon':'enemy',{n:b.cost[i]});
      label(el,info+(b.seals.includes(i)&&!past?' · '+t('sealRule'):'')+' · '+(Math.floor(i/b.w)+1)+', '+(i%b.w+1)+(live?' ✓':''));
    });
    path();
    $('undo').disabled=$('rewind').disabled=states.length===1;
    $('rewind').title=t('rewindRule');
    $('hint').querySelector('span').textContent=t(dead?'rescue':'hint');
    $('hint').disabled=finished();
    $('hint').classList.toggle('rescue',!!dead);
    note();
  }
  function note(){
    let key='',values={},headline='';
    const note=$('note');
    note.className=''; note.replaceChildren();
    if(finished()){
      note.append(button(t('clear')+' ›',()=>open('win'))); return;
    }
    if(message){
      ({key,values}=message);note.className='warn';
    } else if(dead){
      key=dead;values={n:s.power};note.className='warn';
    } else if(advice){
      ({key,values,headline}=advice);
    } else if(s.must!=null)key='pair';
    else if(!game.actions.length && b.seals.length)key='sealRule';
    else if(!game.actions.length && id>=N)key='expert';
    else if(!game.actions.length)key=b.chest>=0?'chestRule':b.links.length?'pairRule':b.exchange?'swapRule':'intro';
    else if(game.actions.at(-1)===B.SWAP)key='swapped';
    else if(game.actions.at(-1)===b.chest)key='got';
    else {
      let before=states.at(-2),cost=b.cost[s.pos],zero=before.power===cost;
      headline=before.power+' − '+cost+' = '+(before.power-cost)+(zero?'  →  '+s.power:'');
      key=zero?'draw':!s.queue.length?'last':b.exchange&&!s.swapped&&s.queue.length>=2?'swapTip':'zero';
    }
    if(headline)note.append(elem('b','',headline));
    note.append(elem('span','',t(key,values)));
  }
  function play(i){
    if(finished()||overlay)return;
    const next=B.step(b,s,i);
    if(!next){
      message={key:B.reason(b,s,i),values:{n:b.cost[i],p:s.power}};
      note();pulse(tiles[i]||$('hand'),'shake');hit('error');return;
    }
    const draw=s.queue.length!==next.queue.length;
    game.actions.push(i);states.push(next);refresh();
    if(i!==B.SWAP){
      const effect=elem('span','slash',i===b.chest?'✦':'−'+b.cost[i]);
      place(effect,i);board.append(effect);setTimeout(()=>effect.remove(),445);
      pulse($('strength'));
    }
    if(i===B.SWAP||draw)pulse($('queue'));
    if(draw)pulse($('sword'));
    hit(finished()?'win':i===B.SWAP?'swap':draw||i===b.chest?'zero':'cut');
    if(finished()){
      scores[id]|=1 | (game.assisted?0:2) | (B.treasure(b,s)?4:0);
      clearTimeout(winTimer);
      winTimer=setTimeout(()=>{if(finished()&&!overlay)open('win')},470);
    }
    save();
  }
  function backTo(k,retry=false){
    clearTimeout(winTimer);shut();
    game.assisted=!retry;
    game.actions.length=k; states.length=k+1;
    refresh();save();hit('undo');
  }
  function hint(){
    if(finished())return;
    if(dead){
      let k=states.length-2;
      while(k>0&&!B.solve(b,states[k]))k--;
      backTo(k);
    }
    game.assisted=true;save();
    message=null;
    const treasurePath=b.chest>=0&&!B.treasure(b,s)&&B.solve(b,s,true);
    const route=treasurePath||B.solve(b,s);
    if(!route){dead='blocked';render();return;}
    const a=route[0];
    if(a===B.SWAP){
      advice={a,key:'hintSwap',values:{n:s.queue[1],p:s.queue[0]}};
    } else {
      const costs=[];let power=s.power;
      for(const i of route){
        if(i===B.SWAP)break;
        costs.push(b.cost[i]);power-=b.cost[i];
        if(!power)break;
      }
      const dir=a===s.pos-b.w?'↑':a===s.pos+b.w?'↓':a>s.pos?'→':'←';
      const headline=dir+'  '+s.power+' − '+costs.join(' − ')+' = '+power;
      const key=a===b.chest?'chestRule':s.must!=null?'pair':power?'beforeSwap':!treasurePath&&b.chest>=0&&!B.treasure(b,s)?'noChest':'hintZero';
      advice={a,key,headline,values:{}};
    }
    render();
  }
  function button(txt,fn,cls='action'){
    const el=elem('button',cls,txt);el.onclick=fn;return el;
  }
  function shut(){
    overlay=null;
    if(modal.open)modal.close();
  }
  function open(key){
    overlay=key;
    if(key==='levels')book=Math.floor(id/N);
    drawSheet();
    if(!modal.open)modal.showModal();
    if(key==='levels')scrollToLevel();
    else $('sheet').scrollTop=0;
    if(key==='win')bottomFocus();
  }
  function bottomFocus(){ $('bottom').querySelector('.primary')?.focus({preventScroll:true}); }
  function scrollToLevel(){
    requestAnimationFrame(()=>{
      const current=modal.querySelector('.current');
      if(current)$('sheet').scrollTop=Math.max(0,current.offsetTop-$('sheet').clientHeight/2);
    });
  }
  function drawSheet(){
    const sheet=$('sheet'),bottom=$('bottom'),key=overlay;
    sheet.replaceChildren();bottom.replaceChildren();sheet.scrollTop=0;
    $('heading').textContent=t(key==='win'?'clear':key);
    const action=(word,fn,main=false)=>bottom.append(button(t(word),fn,'action'+(main?' primary':'')));
    const status=window.BooplandFeed?.saveNote || (volatile?t('temporary'):'');
    if(key==='levels'){
      const tabs=elem('div','tabs');
      for(let n=0;n<3;n++){
        const done=scores.slice(n*N,(n+1)*N).filter(Boolean).length;
        tabs.append(button(t(mode(n*N))+'  '+done+'/'+bookLength(n*N),()=>{
          book=n;drawSheet();scrollToLevel();
        },'tab'+(n===book?' active':'')));
      }
      sheet.append(elem('small','',t('legend')));
      if(book===2)sheet.append(elem('small','',t('sealRule')));
      if(book)sheet.append(elem('small','',t('expert')));
      for(let n=0;n<bookLength(book*N)/12;n++){
        const list=elem('div','list');
        sheet.append(elem('h3','',t(book===2?'seal':'part'+n)),list);
        for(let k=0;k<12;k++){
          const i=book*N+n*12+k,score=scores[i];
          const el=button(i%N+1,()=>i===id?shut():load(i),
            'pick'+(score?' done':'')+(i===id?' current':''));
          el.dataset.stage=i;
          if(score||games[i].actions.length)el.append(elem('i','',score&2?'★':score?'✓':'•'));
          if(score&4)el.append(image('chest'));
          label(el,level(i)+(score?' · '+t('clear'):'')+(score&2?' · '+t('clean'):'')+(score&4?' · '+t('got'):''));
          list.append(el);
        }
      }
      if(status)sheet.append(elem('small','',status));
      bottom.append(tabs);
    } else if(key==='help'){
      for(const [art,key] of [['hero','moveRule'],['sword','swordRule'],['sword','sealRule'],['swap','swapRule'],['dragon','pairRule'],['chest','chestRule'],['rewind','rewindRule']]){
        const box=elem('div','rule');
        if(icons[art])box.innerHTML=icon(art);
        else box.append(image(art));
        box.append(elem('span','',t(key)));sheet.append(box);
      }
      sheet.append(elem('small','',t('legend')),elem('small','',t('keys')));
      action('resume',shut,true);
    } else if(key==='pause'){
      sheet.append(image('hero','reward'),elem('p','score',level(id)),elem('p','',t('remaining',{n:s.left})));
      if(status)sheet.append(elem('small','',status));
      action('levels',()=>open('levels'));action('resume',shut,true);
    } else if(key==='win'){
      const size=bookLength(id),start=id-id%N;
      const got=B.treasure(b,s), end=id+1===start+size;
      const bookScores=scores.slice(start,start+size);
      const done=bookScores.filter(Boolean).length;
      const chests=all.slice(start,start+size).filter(([grid])=>grid.join('').includes('t')).length;
      const record=elem('div','record');
      // Show how each actual blade was spent, including draws after a swap.
      let cuts=[];
      game.actions.forEach((a,k)=>{
        if(a===B.SWAP)return;
        cuts.push(b.cost[a]);
        if(states[k].power===b.cost[a]){
          const line=elem('div','spent');
          line.append(elem('span','',cuts.join(' + ')),elem('b','',' = '+cuts.reduce((x,y)=>x+y,0)));
          record.append(line);
          cuts=[];
        }
      });
      if(done===size)$('heading').textContent=t('bookDone');
      const grade=game.assisted?level(id):('★ '+t('clean'));
      sheet.append(image(got?'chest':'hero','reward'),elem('div','score',grade),record);
      if(b.chest>=0)sheet.append(elem('p','',t(got?'got':'missed')));
      const stats=elem('div','stats');
      stats.append(elem('span','',t(mode(id))+'  '+done+' / '+size),elem('span','','★ '+bookScores.filter(x=>x&2).length),image('chest'),elem('span','',bookScores.filter(x=>x&4).length+' / '+chests));
      sheet.append(stats);
      if(status)sheet.append(elem('small','',status));
      action('retry',()=>backTo(0,true));
      action('levels',()=>open('levels'));
      if(!end)action('next',()=>load(id+1),true);
      else if(done===N&&id<N)action('extra',()=>load(N),true);
      else if(done===size&&id<N*2)action('seal',()=>load(N*2),true);
      else if(done<size)action('next',()=>load(scores.findIndex((v,k)=>mode(k)===mode(id)&&!v)),true);
      else action('review',shut,true);
    }
  }
  $('close').onclick=shut;
  modal.addEventListener('cancel',e=>{e.preventDefault();shut()});
  for(const key of ['levels','help','pause'])$(key).onclick=()=>open(key);
  $('undo').onclick=()=>backTo(states.length-2);
  $('rewind').onclick=()=>backTo(checkpoint());
  $('retry').onclick=()=>backTo(0,true);
  $('hint').onclick=hint;
  $('swap').onclick=()=>play(B.SWAP);
  $('sound').onclick=()=>{
    muted=!muted;soundButton();save('muted');
    if(muted)context?.suspend().catch(()=>{});
    else hit('swap');
  };
  document.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if(overlay||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    const key=e.key.toLowerCase();
    const offsets={arrowup:-b.w,arrowright:1,arrowdown:b.w,arrowleft:-1};
    if(Object.hasOwn(offsets,key)){
      e.preventDefault();
      const target=s.pos+offsets[key];
      // A step beyond the top or left edge must not become the swap command (-1).
      if(target>=0&&target<b.cells.length)play(target);
    }else {
      const target={z:'undo',h:'hint',x:'swap',escape:'pause'}[key];
      if(typeof target==='string'&&!$(target).hidden){e.preventDefault();$(target).click()}
    }
  });
  window.addEventListener('boopland:languagechange',()=>{render();if(overlay)drawSheet()});
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      save();context?.suspend().catch(()=>{});
      if(!overlay&&!finished()&&game.actions.length)open('pause');
    }else if(finished()&&!overlay)open('win');
  });
  load(id);
})();
