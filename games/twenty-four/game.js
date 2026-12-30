(() => {
  'use strict';
  const E=window.TwentyFour, M=window.Practice, I=window.BooplandI18n;
  const $=id=>document.getElementById(id), t=(key,values)=>I.t('twentyFour.'+key,values);
  const dialog=$('dialog'), content=$('dialog-content');
  const ops=[...document.querySelectorAll('[data-operator]')];
  const el=(tag,text,cls='')=>{
    const node=document.createElement(tag);
    node.className=cls;
    if (text!=null) node.textContent=text;
    return node;
  };
  const button=(label,fn,cls='')=>{
    const b=el('button',label,cls);
    b.addEventListener('click',fn);
    return b;
  };
  const pad=n=>String(n).padStart(2,'0');
  const clock=ms=>pad(Math.floor(ms/60000))+':'+pad(Math.floor(ms/1000)%60);
  const nums=ns=>ns.join(' · ');
  const chapter=id=>Math.floor(id/32);
  const title=i=>t('topic'+i);
  const inRack=()=>s.mode==='rack';
  const daily=()=>s.mode==='daily';
  const finished=()=>daily()&&s.daily.results.length===5;
  const round=()=>daily()?s.daily.round:s[s.mode];
  const handId=()=>M.index.get(M.sig(round().numbers));
  const board=()=>E.replay(round().numbers,round().moves);
  const focus=id=>$(id)?.focus({preventScroll:true});
  const storage=window.BooplandProgress({
    merge(next,foreign){
      const day=next.daily?.day;
      if(!day||day===M.today()||foreign.daily?.day!==M.today())return;
      const latest=M.restore(foreign);
      if(!latest.daily)return;
      // A late finish belongs to the original series, not the new five hands.
      const result=next.records[day],old=latest.records[day];
      if(result&&(!old||old.count<result.count||old.count===result.count&&old.time>result.time))latest.records[day]=result;
      if(next.mode==='daily')Object.assign(next,latest);
      else{next.daily=latest.daily;next.records=latest.records;}
    }
  });
  let s, panel='', param={}, notice='', transient=false;
  try {s=M.restore(JSON.parse(storage.getItem(M.key)));}
  catch {s=M.restore();}

  let last=performance.now(), lastSaved=0;
  function tick(){
    const now=performance.now();
    if (!document.hidden && !dialog.open && !finished() && round().moves.length<3)
      round().elapsed+=Math.max(0,Math.round(now-last));
    last=now;
  }
  function save(checkpoint=false){
    lastSaved=performance.now();
    try {if(!checkpoint||storage.canCheckpoint?.(M.key)!==false){storage.setItem(M.key,JSON.stringify(s));transient=false;}}
    catch {transient=true;}
  }
  function updateGoal(){
    const r=round(), id=handId(), group=chapter(id);
    $('chapter').textContent=s.mode==='train'?title(group):t(s.mode);
    const penalty=M.penalty(r);
    $('goal-title').textContent=inRack()?pad(r.id+1)+'  ·  '+([...M.left(r)].map(E.symbol).join('  ')||'—'):daily()?
      (finished()?t('result'):((s.daily.results.length+1)+'/5  ·  '+clock(M.total(s.daily.results).time+r.elapsed)+(penalty?'  +'+penalty+'s':''))):
      s.mode==='train'?(group+1)+' – '+pad(id%32+1)+' / '+M.levels[group].length:
      s.mode==='review'?t('pending',{n:s.errors.length}):t('solved',{count:s.solved});
  }
  function renderCards(cards){
    const container=$('cards'), r=round();
    const old=new Map([...container.children].map(b=>[+b.dataset.card,b]));
    for (const [id,b] of old) if (!cards.some(c=>c.id===id)) b.remove();
    cards.forEach(({id,value},i)=>{
      let b=old.get(id);
      if (!b) {
        b=button('',()=>choose(id),'number-card'+(id>4?' merge':''));
        b.dataset.card=id;
      }
      // Undo may restore a lower id before an existing card.
      if (container.children[i]!==b) container.insertBefore(b,container.children[i]||null);
      const order=r.selected.indexOf(id), v=E.format(value);
      b.disabled=cards.length===1||finished();
      b.setAttribute('aria-pressed',String(order!==-1));
      b.setAttribute('aria-label',t(order<0?'card':'selectedCard',{value:v,index:i+1,order:order+1}));
      b.setAttribute('aria-keyshortcuts',String(i+1));
      const face=el('span',null,'card-value');
      if (value.d!==1) {
        face.classList.add('fraction');
        face.append(el('span',value.n),el('span',value.d));
      } else {
        face.textContent=v;
        if (v.length>=4) face.classList.add('long');
      }
      b.replaceChildren(el('span',order+1,'card-order'),face,el('span',i+1,'position'));
    });
  }
  function render(){
    const r=round(), {cards,history}=board(), selected=r.selected.map(id=>cards.find(c=>c.id===id));
    const end=cards.length===1, win=end&&E.isTwentyFour(cards[0].value);
    document.body.dataset.mood=win?'win':end?'miss':selected.length?'pick':'idle';
    document.body.dataset.timed=String(daily()&&!finished());
    for(const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed',String(s.mode===b.id));
    $('count').textContent=s.errors.length||'';
    updateGoal();
    renderCards(cards);
    $('selection').textContent=end?(E.format(cards[0].value)+(win?' = 24 ✓':' ≠ 24')):
      selected.length===2?t('selected',{first:E.operand(selected[0].value),second:E.operand(selected[1].value)}):
      selected.length?t('pickSecond',{value:E.format(selected[0].value)}):t('pickTwo');
    $('another').hidden=!win||daily()||inRack()||E.routes(E.makeCards(r.numbers)).length<2;
    $('selection').hidden=!$('another').hidden;
    $('swap').disabled=selected.length!==2||finished();
    const remaining=inRack()?M.left(r):null;
    ops.forEach(b=>{
      const spent=remaining!==null&&!remaining.includes(b.dataset.operator);
      b.disabled=$('swap').disabled||spent;
      b.classList.toggle('spent',spent);
      b.setAttribute('aria-label',t(b.dataset.i18nLabel));
      b.textContent=E.symbol(b.dataset.operator);
      if(!b.disabled){
        const v=E.calculate(selected[0].value,selected[1].value,b.dataset.operator);
        const result=v?E.format(v):'—';
        b.append(el('small',result,result.length>4?'wide':''));
        b.setAttribute('aria-label',t(b.dataset.i18nLabel)+'  '+result);
      }
    });
    $('undo').disabled=finished()||!r.moves.length;
    $('reset').disabled=finished()||(!r.moves.length&&!r.selected.length);
    $('original').textContent=t('original',{numbers:nums(r.numbers)});
    $('history').replaceChildren(...[0,1,2].map(i=>el('li',history[i]?.step.text||'· · ·',history[i]?'':'empty')));
    const kind=notice||(finished()?'result':win?'win':end?'missed':selected.length===2?'chooseOperator':
      history.length?'continue':s.mode==='train'?'lesson'+chapter(handId()):'goalShort');
    $('status').textContent=t(kind,{value:E.format(cards[0].value)});
    $('status').className=win?'success':end||notice==='zero'?'notice':'';
    const mark=s.marks[M.sig(r.numbers)];
    $('solved').textContent=inRack()?t('rack')+'  '+s.passed.length+'/'+M.racks.length:win?t('found',{n:mark?.keys.length||1}):t('solved',{count:s.solved});
    $('next').textContent=(finished()?t('result'):daily()?t('skip'):s.mode==='review'&&!s.errors.length?t('train'):t('next'))+' →';
    $('hint').disabled=finished();
    for (const b of document.querySelectorAll('button[data-i18n-label]')) b.title=t(b.dataset.i18nLabel);
    if(dialog.open) paintPanel();
  }
  function commit(msg=''){
    notice=msg;
    save();render();
  }
  function choose(id){
    const r=round();
    if(finished()||r.moves.length===3) return;
    const a=r.selected;
    r.selected=a.includes(id)?a.filter(k=>k!==id):a.length===2?[id]:[...a,id];
    commit();
  }
  function apply(op){
    const r=round();
    if(finished()||r.selected.length!==2)return;
    if(inRack()&&!M.left(r).includes(op))return;
    const [a,b]=r.selected;
    if(!E.combine(board().cards,a,b,op))return commit('zero');
    tick();
    r.moves.push([a,b,op]);
    r.selected=[];
    if(r.moves.length===3){
      const done=board();
      M.finish(s,r,done);
      if(daily() && M.won(done)){
        save();
        render();
        return open(finished()?'result':'leg',{r});
      }
    }
    commit();
    if (r.moves.length===3) focus(M.won(board())?'next':'undo');
    else $('cards').lastChild.focus({preventScroll:true});
  }
  function rewind(n){
    if(finished())return;
    tick();
    round().moves.length=n;
    round().selected=[];
    commit();
    $('cards').firstChild.focus({preventScroll:true});
  }
  function switchTo(mode,r){
    tick();
    if(dialog.open)close();
    if(r) s[mode]=r;
    s.mode=mode;
    commit();
  }
  function next(){
    switch(s.mode){
      case 'rack':return s.rack.id+1<M.racks.length?switchTo('rack',M.rackRound(s.rack.id+1)):open('rack');
      case 'free':return switchTo('free',M.fresh(E.newPuzzle(s.free.numbers)));
      case 'train':{
        const id=handId()+1;
        if(id===M.bank.length)return open('train',{group:0,page:0});
        return switchTo('train',M.fresh(M.bank[id]));
      }
      case 'review':{
        if(!s.errors.length)return switchTo('train');
        const i=s.errors.findIndex(e=>M.sig(e.numbers)===M.sig(s.review.numbers));
        return switchTo('review',M.fresh(s.errors[(i+1)%s.errors.length].numbers));
      }
      case 'daily':return open(finished()?'result':'skip');
    }
  }

  function add(...items){content.append(...items);}
  const p=(text,cls)=>add(el('p',text,cls));
  const action=(name,fn,cls='primary')=>add(button(t(name),fn,cls));
  function item(name,v){
    const line=el('div',null,'record');
    line.append(el('span',name),el('b',v));
    add(line);
  }
  function row(...children){
    const line=el('div',null,'row');
    line.append(...children);
    add(line);
  }
  function arrows(label,change){
    const arrow=dir=>{
      const b=button(dir<0?'‹':'›',()=>change(dir),'arrow');
      b.setAttribute('aria-label',t(dir<0?'prevPage':'nextPage'));
      return b;
    };
    row(arrow(-1),el('strong',label),arrow(1));
  }
  function steps(list){
    const ol=el('ol',null,'solution');
    for(const step of list) ol.append(el('li',step.text));
    add(ol);
  }
  function open(kind,values={}){
    tick();
    panel=kind;param=values;
    paintPanel();
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    focus('close-dialog');
  }
  function close(){
    dialog.close();panel='';last=performance.now();
  }
  function training(group=chapter(M.index.get(M.sig(s.train.numbers))),page=0){
    const list=M.levels[group];
    const done=list.filter(ns=>s.marks[M.sig(ns)]).length;
    arrows((group+1)+' · '+title(group)+'  '+done+'/'+list.length,dir=>open('train',{group:(group+dir+5)%5,page:0}));
    add(button('±  '+t('rack')+'   '+s.passed.length+'/'+M.racks.length,()=>open('rack'),'rack-list'));
    p(t('lesson'+group));
    const grid=el('div',null,'levels');
    list.slice(page*16,page*16+16).forEach((ns,i)=>{
      const id=M.sig(ns),mark=s.marks[id], current=id===M.sig(s.train.numbers);
      const b=button(pad(page*16+i+1)+(mark?mark.clean?' ★':' ✓':''),()=>switchTo('train',current&&s.train.moves.length<3?null:M.fresh(ns)),
        [mark?'done':'',current?'current':''].join(' '));
      b.title=nums(ns);b.setAttribute('aria-label',b.textContent+' · '+b.title);
      grid.append(b);
    });
    add(grid);
    if(list.length>16)arrows(page===0?'01 – 16':'17 – 32',()=>open('train',{group,page:1-page}));
    p(t('marks'),'note');
    if(s.mode!=='train')action('resume',()=>switchTo('train'));
  }
  function review(){
    p(t('fixRule'));
    if(!s.errors.length)return p(t('empty'),'formula');
    for(const e of s.errors) {
      const entry=button(nums(e.numbers),()=>switchTo('review',M.fresh(e.numbers)),'entry');
      entry.append(el('span','× '+e.count+'   ›'));
      const last=s.recent.find(r=>M.sig(r.numbers)===M.sig(e.numbers)&&!M.won(E.replay(r.numbers,r.moves)));
      if(!last) {add(entry);continue;}
      const list=el('div',null,'list');
      const c=E.replay(last.numbers,last.moves).cards[0];
      list.append(entry,el('span',c.expression.slice(1,-1)+' = '+E.format(c.value)+' ≠ 24','note'));
      add(list);
    }
  }
  function stats(){
    if(transient)p(t('offline'),'note');
    item(t('train'),M.bank.filter(ns=>s.marks[M.sig(ns)]).length+' / '+M.bank.length);
    item(t('solved',{count:s.solved}),t('clean',{n:s.clean}));
    item(t('streak'),s.streak+' / '+s.bestStreak);
    item(t('misses'),s.misses+' / '+s.fixed);
    p(t('marks'),'note');
    if(Object.keys(s.records).length) {
      p(t('best'),'formula');
      for(const [day,v] of Object.entries(s.records).reverse().slice(0,7))item(day,v.count+'/5  ·  '+clock(v.time));
    }
    if(s.recent.length)p(t('recent'),'formula');
    for(const r of s.recent) {
      const b=E.replay(r.numbers,r.moves);
      const entry=button((M.won(b)?'✓ ':'✕ ')+nums(r.numbers),()=>open('replay',{r}),'entry');
      entry.append(el('span',(r.assists?'✧ ':'')+clock(r.elapsed)+' ›'));
      add(entry);
    }
  }
  function replay(r){
    const b=E.replay(r.numbers,r.moves);
    p(nums(r.numbers)+'   ·   '+clock(r.elapsed),'formula');
    steps(b.history.map(h=>h.step));
    p(b.cards[0].expression.slice(1,-1)+' = '+E.format(b.cards[0].value),'formula');
    action('reset',()=>switchTo('free',M.fresh(r.numbers)));
    action('stats',()=>open('stats'),'');
  }

  function support(amount){
    const r=round();
    if(M.won(board())||finished()||r.assists>=amount)return;
    r.assists=amount;
    if(amount===2&&!inRack())M.markError(s,r);
    commit();
  }
  function showHint(){
    if(finished())return;
    const b=board();
    support(1);
    if(M.won(b))return open('hintTitle',{solved:true});
    // Walk back only as far as necessary, preserving any viable moves.
    for(let i=round().moves.length;i>=0;i--){
      const hand=E.replay(round().numbers,round().moves.slice(0,i)).cards;
      const routes=inRack()?M.rackRoutes(round(),i):E.routes(hand);
      if(!routes.length)continue;
      if(i!==round().moves.length)return open('hintTitle',{undo:i});
      const mark=s.marks[M.sig(round().numbers)];
      const unseen=routes.filter(x=>!mark?.keys.includes(x.key));
      const choices=unseen.length?unseen:routes;
      const pair=route=>route.steps.length===3 && route.steps[2].operator==='*' &&
        route.steps[1].firstId<5 && route.steps[1].secondId<5;
      const preferred=(s.mode==='train'&&chapter(handId())===1&&choices.find(pair))||choices[0];
      return open('hintTitle',{hand,route:preferred,depth:0});
    }
  }
  function hint({undo,solved,hand,route,depth}){
    if(solved)return p(t('solvedHint'));
    if(undo!==undefined){
      p(t('noPath'));
      p(t('rollback',{n:round().moves.length-undo}),'formula');
      return action('resume',()=>{close();rewind(undo);});
    }
    const first=route.steps[0];
    const move=E.combine(hand,first.firstId,first.secondId,first.operator);
    const value=id=>E.operand(hand.find(c=>c.id===id).value);
    p(t('aim',{v:E.format(move.result.value)}));
    if(depth>0)p(depth===1?value(first.firstId)+'  □  '+value(first.secondId):first.text,'formula');
    if(depth<2)action('more',()=>open('hintTitle',{...param,depth:depth+1}));
    if(depth>0)action('pickPair',()=>{
      round().selected=[first.firstId,first.secondId];
      close();commit();
    },depth===2?'primary':'');
  }
  function showAnswers(){
    support(2);
    const routes=inRack()?M.rackRoutes(round(),0):E.routes(E.makeCards(round().numbers));
    open('answer',{routes,pos:0});
  }
  function answers({routes,pos}){
    const route=routes[pos], mark=s.marks[M.sig(round().numbers)];
    if(routes.length>1)arrows((pos+1)+' / '+routes.length,dir=>open('answer',{routes,pos:(pos+dir+routes.length)%routes.length}));
    p((mark?.keys.includes(route.key)?'✓ ':'')+route.expression+' = 24','formula');
    steps(route.steps);
    p(t('distinct'),'note');
    if(!daily()&&M.won(board())&&routes.length>1)action('another',()=>{close();rewind(0);});
  }

  function dailyPanel(){
    const day=M.today();
    p(day+'  ·  5 × 24','formula');
    p(t('raceRule'));
    p(t('costs'),'note');
    const best=s.records[day];
    if(best)item(t('best'),best.count+'/5  ·  '+clock(best.time));
    if(s.daily?.results.length<5){
      add(button(t('resume')+' · '+s.daily.day+' · '+(s.daily.results.length+1)+'/5',()=>switchTo('daily'),'primary'));
    }
    if(!s.daily||s.daily.day!==day||s.daily.results.length===5)
      action('start',()=>switchTo('daily',M.series(day)));
    if(s.daily?.results.length===5)action('result',()=>open('result'),'');
  }
  function summary(){
    const {day,results}=s.daily, total=M.total(results), best=s.records[day];
    p(day+'   ·   '+total.count+'/5  ·  '+clock(total.time),'formula');
    E.daily(day,M.levels).forEach((ns,i)=>{
      const x=results[i];
      item((x.pass?'✓ ':'✕ ')+nums(ns),clock(x.time)+(x.penalty?' +'+x.penalty+'s':''));
    });
    if(best)item(t('best'),best.count+'/5 · '+clock(best.time));
    action('start',()=>switchTo('daily',M.series(M.today())));
    action('review',()=>open('review'),'');
  }
  function paintPanel(){
    dialog.dataset.panel=panel;
    $('dialog-title').textContent=t(panel);
    content.replaceChildren();
    switch(panel){
      case 'rules':
        for(const key of ['rule1','rule2','rule3','keys','marks','fixRule'])p(t(key));
        if(transient)p(t('offline'));
        break;
      case 'rack':{
        p(t('useRack'));
        const grid=el('div',null,'levels rack-grid');
        M.racks.forEach(({numbers,signs},i)=>{
          const current=s.rack.id===i;
          const b=button(pad(i+1)+(s.passed.includes(i)?' ✓':''),()=>switchTo('rack',current&&s.rack.moves.length<3?s.rack:M.rackRound(i)),
            [s.passed.includes(i)?'done':'',current?'current':''].join(' '));
          b.title=nums(numbers);
          b.append(el('small',[...signs].map(E.symbol).join(' ')));
          grid.append(b);
        });
        add(grid);
        action('train',()=>$('train').click(),'');
        break;
      }
      case 'train':training(param.group,param.page);break;
      case 'review':review();break;
      case 'stats':stats();break;
      case 'hintTitle':hint(param);break;
      case 'answer':answers(param);break;
      case 'daily':dailyPanel();break;
      case 'skip':
        p(t('costs'));
        action('resume',close);
        action('skip',()=>{
          M.recordLeg(s,false);
          close();commit();
          if(finished())open('result');
        },'');
        break;
      case 'result':summary();break;
      case 'leg':
        p(nums(param.r.numbers)+'  ·  '+clock(param.r.elapsed)+'  +'+M.penalty(param.r)+'s','formula');
        steps(E.replay(param.r.numbers,param.r.moves).history.map(h=>h.step));
        action('next',close);
        break;
      case 'replay':replay(param.r);break;
      case 'pause':
        p(t(s.mode)+' · '+clock(round().elapsed),'formula');
        action('resume',close);
        break;
    }
  }

  $('another').onclick=()=>rewind(0);
  $('swap').onclick=()=>{round().selected.reverse();commit();};
  $('undo').onclick=()=>rewind(round().moves.length-1);
  $('reset').onclick=()=>rewind(0);
  $('next').onclick=next;
  $('hint').onclick=showHint;
  $('answer').onclick=showAnswers;
  $('pause').onclick=()=>open('pause');
  $('help').onclick=()=>open('rules');
  $('tally').onclick=$('stats').onclick=()=>open('stats');
  $('train').onclick=()=>{
    const id=M.index.get(M.sig(s.train.numbers));
    open('train',{group:chapter(id),page:Math.floor(id%32/16)});
  };
  $('free').onclick=()=>switchTo('free',s.free||M.fresh(E.newPuzzle(round().numbers)));
  $('review').onclick=()=>open('review');
  $('daily').onclick=()=>open('daily');
  $('level').onclick=()=>inRack()?open('rack'):s.mode==='free'?open('stats'):$(s.mode).click();
  $('close-dialog').onclick=close;
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('click',e=>{
    const b=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))close();
  });
  for(const b of ops)b.onclick=()=>apply(b.dataset.operator);
  window.BooplandDay?.onChange(()=>{
    if(!dialog.open||panel!=='daily')return;
    const choices=()=>document.querySelectorAll('#dialog-content button');
    const focus=[...choices()].indexOf(document.activeElement);
    paintPanel();
    if(focus>=0)choices()[focus]?.focus();
  });
  window.addEventListener('boopland:languagechange',render);
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.isComposing)return;
    const k=e.key.toLowerCase();
    if(dialog.open){
      if(k==='p'&&panel==='pause'){e.preventDefault();close();}
      return;
    }
    const op=({'+':'+','-':'-','−':'-','*':'*','×':'*','x':'*','/':'/','÷':'/'})[k];
    const target=({backspace:'undo',z:'undo',r:'reset',s:'swap',h:'hint',p:'pause'})[k];
    if(op){e.preventDefault();apply(op);}
    else if(/^[1-4]$/.test(k)){e.preventDefault();$('cards').children[+k-1]?.click();}
    else if(target){e.preventDefault();$(target).click();}
    else if(k==='escape'){round().selected=[];commit();}
  });
  function suspend(){
    if(!dialog.open&&!finished()&&round().moves.length<3)open('pause');
    save(true);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else last=performance.now();});
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',()=>{last=performance.now();});
  setInterval(()=>{
    if(dialog.open||document.hidden||finished()||round().moves.length===3)return;
    tick();
    if(daily())updateGoal();
    if(performance.now()-lastSaved>5000)save(true);
  },500);
  save();
  render();
  if(finished())open('result');
  else if(daily())open('pause');
})();
