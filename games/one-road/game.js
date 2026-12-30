(() => {
  'use strict';
  const E=OneRoad, I=BooplandI18n, A=RoadArt, $=id=>document.getElementById(id);
  const t=(key,values)=>I.t('oneRoad.'+key,values);
  const board=$('board'), dialog=$('dialog'), storage='boopland-one-road-v1';
  const themes=['meadow','creek','hill','bell','lock','pass','mill','market','summit'];
  const theme=l=>themes[Math.floor((l.id-1)/4)];
  const day=()=>{
    const d=new Date();
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  };
  const code=c=>({'-':'bridge','|':'bridge',K:'key',G:'gate',P:'parcel',N:'order'}[c]||'wind');
  const pointsFor=l=>l.special||[];
  const score=a=>E.levels.map((_,i)=>Array.isArray(a)&&[1,2,3].includes(a[i])?a[i]:0);
  const recordKey=l=>l.date||(l.schedule?'t':l.bonus?'b':'m')+l.id;
  let saved={}, writable=true;
  try { saved=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storage))||{}; } catch { saved={}; }
  if (window.BooplandFeed) saved.level = window.BooplandFeed.pick(E.levels.length);
  let index=Number.isInteger(saved.level)&&E.levels[saved.level]?saved.level:0;
  const stars=score(saved.stars), extras=score(saved.extras), timed=score(saved.timed);
  const dated=Object.fromEntries(Object.entries(saved.dated||{}).filter(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&[1,2,3].includes(v)).slice(-366));
  const records=Object.create(null);
  for(const [k,v] of Object.entries(saved.records||{})) {
    if (/^[bmt]([1-9]|[12]\d|3[0-6])$/.test(k)||k===day()) {
      const l=k===day()?E.daily(k):k[0]==='t'?E.clockwork(E.levels[+k.slice(1)-1]):k[0]==='b'?E.bonus(E.levels[+k.slice(1)-1]):E.levels[+k.slice(1)-1];
      records[k]={ path:E.restore(l,v?.path)?.path };
      const best=E.restore(l,v?.best);
      if(best?.won) records[k].best=best.path;
    }
  }
  let state, showing, gesture, modal, hint=0, message='', bad=null, player=null, timer, tab='main';
  let atlasPage=0, routeIndex=0;
  const record=()=>records[recordKey(state.level)]??={};
  const progress=()=>state.level.schedule?timed:state.level.bonus?extras:stars;
  const modeOf=l=>l.date?'daily':l.schedule?'onTime':l.bonus?'bonus':'main';
  function persist() {
    const l=state.level;
    record().path=state.path;
    try {
      const store=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage);
      if(l.date&&l.date!==day()){
        const remote=JSON.parse(store.getItem(storage));
        if(remote?.date===day()||remote?.records?.[day()]){
          if(state.won&&dated[l.date]>(remote.dated?.[l.date]||0)){
            remote.dated={...remote.dated,[l.date]:dated[l.date]};
            store.setItem(storage,JSON.stringify(remote));
          }
          return;
        }
      }
      store.setItem(storage,JSON.stringify({level:index,stars,extras,...(timed.some(Boolean)||l.schedule?{timed,onTime:!!l.schedule}:{}),dated,records,bonus:!!l.bonus,date:l.date}));
      writable=true;
    } catch { writable=false; }
  }
  function choose(i,mode,reset=false) {
    gesture=null; bad=null; hint=0; message=''; index=i;
    const l=mode==='daily'?E.daily(day()):mode==='onTime'?E.clockwork(E.levels[i]):mode==='bonus'?E.bonus(E.levels[i]):E.levels[i];
    state=E.create(l);
    if (!reset) state=E.restore(l,record().path)||state;
    if (dialog.open) dialog.close();
    showing=null;
    persist(); render();
  }
  function afterMove() {
    bad=null; message='';
    if (hint!==2 || state.won || state.path.length===1) hint=0;
    if (state.won) {
      const l=state.level, starsWon=E.stars(state);
      if (l.date) dated[l.date]=Math.max(dated[l.date]||0,starsWon);
      else progress()[index]=Math.max(progress()[index],starsWon);
      if (!record().best || record().best.length>state.path.length) record().best=state.path.slice();
      gesture=null;
    }
    persist(); render();
  }
  function applyMove(p) {
    const result=E.move(state,p);
    if (result.changed) afterMove();
    else if (!['same','done'].includes(result.reason)) {
      message=result.reason; bad=p; hint=0; render();
    }
    return result;
  }
  function undo() {
    gesture=null;
    if (E.undo(state)) afterMove();
  }
  function reset() {
    if (state.level.date) {
      state=E.create(state.level); gesture=null; afterMove();
    } else choose(index,modeOf(state.level),true);
  }
  function showHint() {
    if(state.won) return;
    gesture=null; message=''; bad=null; hint=(hint+1)%3; render();
  }

  // The paper, dots and illustrated buildings stay mounted during a stroke.
  const svg=(tag,attrs={})=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    return node;
  };
  const spacing=()=>490/(state.level.size-1);
  const pos=([x,y])=>[55+x*spacing(),55+y*spacing()];
  const points=path=>path.map(p=>pos(p).join(',')).join(' ');
  const cells=[];
  let roads=[], guide;
  function drawMap(l) {
    showing=l; cells.length=0;
    const fragment=document.createDocumentFragment();
    const lattice=svg('g',{fill:'none',stroke:'#997e53','stroke-width':2,'stroke-dasharray':'2 6','stroke-linecap':'round',opacity:'.56'});
    for(let i=0;i<l.size;i++) {
      const v=pos([i,i])[0];
      lattice.append(svg('path',{d:`M55 ${v}q244 1.5 490 0M${v} 55q-1.5 241 0 490`}));
    }
    fragment.append(lattice);
    roads=['shadow','edge','fill','stitch'].map(cls=>svg('polyline',{class:'road '+cls}));
    guide=svg('polyline',{class:'guide'});
    fragment.append(...roads,guide);
    const scale=Math.min(1.36,spacing()/83);
    for(let y=0;y<l.size;y++) for(let x=0;x<l.size;x++) {
      const p=[x,y], [a,b]=pos(p), c=E.kind(l,p);
      const n=(l.numbers||[]).findIndex(q=>E.same(q,p))+1;
      const type=E.same(l.start,p)?'start':E.same(l.finish,p)?'finish':c?code(c):l.houses.some(q=>E.same(p,q))?'house':l.obstacles.find(o=>E.same(o.position,p))?.type||'empty';
      const cell=svg('g',{transform:`translate(${a} ${b})`,'data-cell':E.key(p),role:'img'});
      const shape=svg('g',{transform:`scale(${scale})`,'aria-hidden':'true'});
      const r=type==='empty'?16:36;
      shape.innerHTML=`<circle class="ring" r="${r}"/>`+(c?A.item(c):A.base[type]||'<circle class="dot" r="6"/>')+
        (n?A.number(n):'')+((c||type==='house')?'<g class="check"><circle cx="25" cy="-21" r="13" fill="#4f7448" stroke="#fffef7" stroke-width="2"/><path d="m18-21 5 5 9-10" stroke="#fff" stroke-width="3.5" fill="none"/></g>':'')+
        '<path class="pointer" d="M-9-36Q0-34 9-36L0-23Z"/>';
      const stop=l.schedule?.find(o=>E.same(o.position,p));
      if(stop){
        shape.innerHTML=`<g class="time-stop"><circle r="31" fill="#fff1c9" stroke="#975227" stroke-width="3"/><path d="M-8-36h16m-8 0v5M-23-23l-6-6M23-23l6-6" fill="none" stroke="#975227" stroke-width="5" stroke-linecap="round"/><text y="11" text-anchor="middle" fill="#7c4025" font-size="33" font-weight="bold">${stop.step}</text></g>`;
      }
      cell.append(shape,svg('rect',{x:-spacing()/2,y:-spacing()/2,width:spacing(),height:spacing(),fill:'transparent'}));
      fragment.append(cell);
      cells.push({cell,p,n,type,c,stop});
    }
    board.replaceChildren(fragment);
  }
  function paint(s,tip) {
    const l=s.level, end=s.path.at(-1), gotKey=E.collected(s).some(o=>o.kind==='K');
    if (showing!==l) drawMap(l);
    const line=points(s.path);
    for(const node of roads) node.setAttribute('points',line);
    const path=tip?.back?s.path.slice(-tip.back-1).reverse():tip?.route.slice(s.path.length-1)||[];
    guide.setAttribute('points',points(hint===1?path.slice(0,2):path));
    guide.classList.toggle('retreat',!!tip?.back);
    for (const {cell,p,n,type,c,stop} of cells) {
      const current=E.same(p,end), visited=E.isVisited(s,p);
      const next=!visited&&Math.abs(p[0]-end[0])+Math.abs(p[1]-end[1])===1&&E.reason(s,p)==='move';
      const name=['cell',type,visited?'visited':'',next?'next':'',current&&!s.won?'current':'',
        E.same(bad,p)&&!player?'bad':'',c==='G'&&gotKey?'open':'',E.same(path[1],p)?'suggest':''].join(' ');
      if(cell.getAttribute('class')!==name) cell.setAttribute('class',name);
      const label=t('cell',{row:p[1]+1,col:p[0]+1,type:stop?t('clockHint',{count:stop.step}):(visited&&type==='empty'?t('route'):t(type))+(n?' '+n:'')+(visited?' ✓':'')});
      if(cell.getAttribute('aria-label')!==label) cell.setAttribute('aria-label',label);
    }
  }
  function marks(l) {
    const kinds=new Set(pointsFor(l).map(o=>code(o.kind)));
    if(l.numbers?.length) kinds.add('order');
    return ['order','key','wind','bridge','parcel'].filter(k=>kinds.has(k));
  }
  let legendKey='', chapterKey='';
  function legend(s) {
    const l=s.level;
    const box=$('marks');
    const tokenState=[...(l.numbers||[]),...pointsFor(l).map(o=>o.position)].map(p=>+E.isVisited(s,p)).join('');
    const id=I.language+recordKey(l)+'/'+tokenState;
    if(legendKey===id) return;
    legendKey=id;
    if(!l.special?.length&&!l.numbers?.length) {
      box.innerHTML='<span><i class="seed"></i></span><em>→</em><span><img src="./cottage.webp" alt=""></span><em>→</em><span><img src="./flag.webp" alt=""></span>';
      box.querySelectorAll('span').forEach((el,i)=>el.append(t(['start','house','finish'][i])));
      return;
    }
    const symbols=[...(l.numbers?.length?[{kind:'N',position:l.numbers.at(-1)}]:[]),...pointsFor(l)];
    const list=document.createElement('button'); list.className='tokens';
    for(const {kind,position} of symbols) {
      const el=document.createElement('i'); el.innerHTML=A.badge(kind);
      if(E.isVisited(s,position)) el.className='passed';
      list.append(el);
    }
    list.append(t('stops')+' '+symbols.filter(o=>E.isVisited(s,o.position)).length+'/'+symbols.length+'  ?');
    list.onclick=()=>openDialog('help');
    box.replaceChildren(list);
  }
  function statusText(s,tip,dead) {
    const l=s.level;
    if (player) return t(player.label)+' · '+player.step+' / '+(player.route.length-1);
    if(message) return t(message);
    if(s.won) {
      const values={count:s.path.length-1,stars:E.stars(s)};
      if(!l.date && progress().every(Boolean)) return t('complete',values);
      return t('win',values);
    }
    if(tip) return tip.back?t('retreat',{count:tip.back}):t(hint===1?'stepTip':'hintShown',{count:tip.best});
    if(dead) return t('dead');
    const stop=l.schedule?.find(o=>o.step>=s.path.length);
    if(stop)return t('clockHint',{count:stop.step});
    const pending=pointsFor(l).filter(o=>!E.isVisited(s,o.position));
    const remaining=l.numbers?.findIndex(p=>!E.isVisited(s,p));
    if(remaining>=0) return t('numberTip',{count:remaining+1});
    if(pending.length) {
      const order=['key','gate','wind','bridge','parcel'];
      const type=order.find(k=>pending.some(o=>code(o.kind)===k));
      return t(type+'Rule');
    }
    if(E.connected(s)===l.houses.length) return t('toFlag');
    return t(s.path.length<=1?'ready':'drawing');
  }
  function render() {
    const s=player?player.frame:state, l=s.level;
    const won=!player&&s.won;
    const info=!player&&!won&&!message&&(hint||s.path.length>1)?E.advice(s):null;
    const tip=hint&&!player?info:null;
    const dead=!hint&&info?.back>0;
    const title=l.date?t('daily')+' · '+l.date.slice(5):t('levelTitle',{index:String(l.id).padStart(2,'0'),name:t(theme(l))});
    $('level-title').textContent=(l.schedule?'◷ ':'')+title;
    $('levels').setAttribute('aria-label',t('levels')+' · '+title);
    $('bonus').lastElementChild.textContent=t(l.date?'main':l.bonus?'main':'bonus');
    $('bonus').title=t(l.date||l.bonus?'main':'parcelRule');
    $('bonus').setAttribute('aria-pressed',String(!!l.bonus));
    $('daily').setAttribute('aria-pressed',String(!!l.date));
    $('daily').classList.toggle('earned',!!dated[day()]);
    $('houses-count').textContent=E.connected(s)+' / '+l.houses.length;
    $('steps-count').textContent=s.path.length-1;
    $('target').textContent=l.target;
    $('target').parentElement.title=t('target',{count:l.target});
    const error=!!message||dead||!!tip?.back;
    $('status-box').className='status-box'+(won?' won':error?' error':tip?' guided':'');
    $('status').textContent=statusText(s,tip,dead);
    $('awards').innerHTML=won?A.icon('star').repeat(E.stars(s)):'';
    $('next').hidden=!won;
    $('next').firstElementChild.textContent=t(l.date?'main':index===E.levels.length-1?'levels':'next');
    $('undo').disabled=s.path.length<2;
    $('reset').disabled=s.path.length<2&&!hint&&!message;
    $('hint').disabled=won;
    $('hint').setAttribute('aria-pressed',String(!!hint));
    $('hint').lastElementChild.textContent=t(['hint','full','hideHint'][hint]);
    $('progress').textContent=l.date?l.date:t('progress',{count:progress().filter(Boolean).length,total:E.levels.length});
    $('total-stars').textContent=l.date?'★ '+(dated[l.date]||0)+' / 3':'★ '+progress().reduce((a,b)=>a+b,0)+' / 108';
    if(chapterKey!==progress().join('')) {
      chapterKey=progress().join('');
      $('chapters').innerHTML=progress().map(n=>'<i class="rank'+n+'"></i>').join('');
    }
    $('chapters').hidden=!!l.date;
    document.querySelector('.edit-tools').hidden=!!player;
    $('player').hidden=!player;
    for(const id of ['levels','bonus','daily','atlas']) $(id).disabled=!!player;
    if (player) {
      $('play').innerHTML=A.icon(timer?'pause':'play');
      $('play').setAttribute('aria-label',t(timer?'pause':'play'));
      $('seek').max=player.route.length-1; $('seek').value=player.step;
      $('prevStep').disabled=!player.step; $('nextStep').disabled=s.won;
    }
    legend(s); paint(s,tip);
  }
  function pointFromEvent(event) {
    const matrix = board.getScreenCTM();
    if (!matrix) return null;
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  }
  function cellFromPoint(p) {
    if (!p) return null;
    const x = (p.x - 55) / spacing(), y = (p.y - 55) / spacing();
    const cell = [Math.round(x), Math.round(y)];
    if (cell.some(v => v < 0 || v >= state.level.size)) return null;
    return cell;
  }
  board.addEventListener('pointerdown', event => {
    if (player || dialog.open || !event.isPrimary || event.button !== 0 || state.won) return;
    const point = pointFromEvent(event), cell = cellFromPoint(point);
    if (!cell) return;
    if(event.pointerType==='mouse') event.preventDefault();
    board.focus({preventScroll:true});
    const result = applyMove(cell);
    if ((result.changed || result.reason === 'same') && !state.won) {
      gesture = { id:event.pointerId, last:point, blocked:false };
      board.setPointerCapture(event.pointerId);
    }
  });
  board.addEventListener('pointermove', event => {
    if (!gesture || gesture.id !== event.pointerId || gesture.blocked || state.won) return;
    const point = pointFromEvent(event);
    if (!point) return;
    const previous = gesture.last, distance = Math.hypot(point.x-previous.x,point.y-previous.y);
    // Sample the whole pointer segment, so a fast swipe cannot jump an obstacle.
    const samples = Math.min(300, Math.max(1, Math.ceil(distance / (spacing() / 5))));
    for (let i=1; i<=samples && gesture && !gesture.blocked; i++) {
      const cell = cellFromPoint({x:previous.x+(point.x-previous.x)*i/samples,y:previous.y+(point.y-previous.y)*i/samples});
      if (!cell) { gesture.blocked = true; break; }
      const result = applyMove(cell);
      if (!result.changed && result.reason !== 'same' && result.reason !== 'done' && gesture) gesture.blocked = true;
    }
    if (gesture) gesture.last = point;
  });
  function endGesture(e) { if (!e?.pointerId||gesture?.id===e.pointerId) gesture = null; }
  board.addEventListener('pointerup',endGesture);
  board.addEventListener('pointercancel',endGesture);
  board.addEventListener('lostpointercapture',endGesture);
  window.addEventListener('blur',endGesture);
  document.addEventListener('visibilitychange',endGesture);
  board.addEventListener('keydown', event => {
    if (dialog.open || player || event.ctrlKey || event.metaKey || event.altKey) return;
    const directions = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
    if (directions[event.key]) {
      event.preventDefault(); const d=directions[event.key], last=state.path.at(-1); applyMove([last[0]+d[0],last[1]+d[1]]);
    } else if (event.key === 'Backspace' || event.key.toLowerCase() === 'z') { event.preventDefault(); undo(); }
    else if (event.key.toLowerCase() === 'r') { event.preventDefault(); reset(); }
    else if (event.key.toLowerCase() === 'h') { event.preventDefault(); showHint(); }
  });

  // Playback never writes to the active road or its record.
  function pausePlayer() {
    clearInterval(timer); timer=null;
    if(player) render();
  }
  function seek(step) {
    player.step=Math.max(0,Math.min(step,player.route.length-1));
    player.frame=E.restore(state.level,player.route.slice(0,player.step+1));
    if(player.frame.won) pausePlayer();
    else render();
  }
  function play() {
    if(timer) return pausePlayer();
    if(player.frame.won) seek(0);
    timer=setInterval(()=>seek(player.step+1),460); render();
  }
  function preview(route,label) {
    dialog.close();
    player={route,label,step:0,frame:E.create(state.level)};
    play(); $('play').focus({preventScroll:true});
  }
  function stop() {
    pausePlayer(); player=null; render(); board.focus({preventScroll:true});
  }
  const element=(tag,text,cls)=>{
    const el=document.createElement(tag);
    if (text!==undefined) el.textContent=text;
    if (cls) el.className=cls;
    return el;
  };
  function action(label,fn,cls) {
    const b=element('button',label,cls);
    b.onclick=fn;
    return b;
  }
  function go(i,mode) {
    choose(i,mode); board.focus({preventScroll:true});
  }
  function atlas(content) {
    const data=tab==='onTime'?timed:tab==='bonus'?extras:stars;
    const tabs=element('div',undefined,'tabs');
    for(const name of ['main','bonus','daily','onTime']) {
      const btn=action(t(name),()=>{tab=name;fillDialog();});
      btn.dataset.mode=name;
      btn.setAttribute('aria-pressed',String(tab===name)); tabs.append(btn);
    }
    content.append(tabs);
    if(tab==='daily') {
      const date=day(), l=state.level.date===date?state.level:E.daily(date);
      content.append(element('h3',date+' · '+t(theme(l))),element('p',t('dailyRule')),
        action(t('daily')+'   '+('★'.repeat(dated[date]||0)||'☆')+'  →',()=>go(index,'daily'),'primary wide'),
        element('p',t('days',{count:Object.keys(dated).length})));
      const history=element('div',undefined,'history');
      for(const date of Object.keys(dated).sort().reverse().slice(0,7))
        history.append(element('small',date+'  '+'★'.repeat(dated[date])));
      content.append(history);
    } else {
      const count=data.filter(Boolean).length;
      const note=tab==='onTime'?'clockRule':tab==='main'&&writable?'atlasNote':tab==='main'?'ready':'parcelRule';
      const summary=tab==='main' && window.BooplandFeed ? window.BooplandFeed.saveNote : t(note);
      content.append(element('p',summary+'   '+t('progress',{count,total:E.levels.length})+'   ★ '+data.reduce((a,b)=>a+b,0)+' / 108','atlas-note'));
      const pager=element('div',undefined,'pager');
      for(let page=0;page<3;page++) {
        const btn=action((page*12+1)+' – '+(page*12+12),()=>{atlasPage=page;fillDialog();});
        btn.setAttribute('aria-pressed',String(page===atlasPage)); pager.append(btn);
      }
      content.append(pager);
      for(let j=0;j<3;j++) {
        const chapter=atlasPage*3+j;
        const row=element('div',undefined,'level-grid');
        const base=chapter*4;
        content.append(element('h3',t(themes[chapter])));
        for(let i=base;i<base+4;i++) {
          const key=(tab==='onTime'?'t':tab==='bonus'?'b':'m')+(i+1);
          const b=action('',()=>go(i,tab),'level-tile');
          b.setAttribute('aria-label',t('levelLabel',{index:i+1,stars:data[i]}));
          if (key===recordKey(state.level)) b.setAttribute('aria-current','true');
          b.append(element('b',String(i+1).padStart(2,'0')),element('small','★'.repeat(data[i])+'☆'.repeat(3-data[i])));
          if(records[key]?.path?.length>1 && !E.same(records[key].path.at(-1),E.levels[i].finish)) b.classList.add('draft');
          row.append(b);
        }
        content.append(row);
      }
    }
    if(!writable) content.prepend(element('p',t('storage'),'warning'));
  }
  function replayChoices(content) {
    const l=state.level;
    const optimal=E.routes(l).filter(p=>p.length===l.target+1);
    const routes=element('div',undefined,'variants');
    const btn=action('',()=>preview(optimal[routeIndex],'optimal'),'primary');
    btn.id='optimal';
    const rotate=offset=>{routeIndex=(routeIndex+offset+optimal.length)%optimal.length;
      btn.textContent='▷  '+t('optimal')+'  '+(routeIndex+1)+' / '+optimal.length;
    };
    rotate(0);
    if (optimal.length>1) routes.append(action('‹',()=>rotate(-1)));
    routes.append(btn);
    if (optimal.length>1) routes.append(action('›',()=>rotate(1)));
    content.append(element('p',t('solutions',{count:optimal.length,steps:l.target})),routes);
    for(const [label,path] of [['mine',state.path],['best',record().best]]) {
      if (path?.length>1) content.append(action('▷  '+t(label)+' · '+(path.length-1),()=>preview(path,label),'wide '+label));
    }
    content.append(element('p',t('playRule')));
  }
  function fillDialog() {
    $('dialog-title').textContent=t(modal);
    const content=$('dialog-content'); content.replaceChildren();
    if(modal==='levels') atlas(content);
    if(modal==='replay') replayChoices(content);
    if(modal==='help') {
      content.append(element('p',t('rule1')),element('p',t('rule2')));
      content.append(element('p',t('clockRule')));
      const active=marks(state.level);
      for(const k of [...active,...['order','key','wind','bridge','parcel'].filter(x=>!active.includes(x))]) {
        const rule=element('div',undefined,'symbol-rule'+(active.includes(k)?' active':''));
        rule.innerHTML=A.badge({order:'N',key:'K',wind:'>',bridge:'-',parcel:'P'}[k]);
        if(k==='key') rule.innerHTML+=A.badge('G');
        rule.append(element('span',t(k+'Rule'))); content.append(rule);
      }
      for(const k of ['rule3','rule4','rule5']) content.append(element('p',t(k)));
    }
    if(modal==='pause') {
      content.append(element('p',$('level-title').textContent),action(t('resume'),()=>dialog.close(),'primary wide'));
      if(!writable) content.append(element('p',t('storage'),'warning'));
    }
    const back=element('a',I.t('common.back'),'dialog-back');
    back.href=I.withLanguage('../../games.html'); content.append(back);
  }
  function openDialog(k) {
    gesture=null; modal=k; routeIndex=0;
    if(player) pausePlayer();
    if(k==='levels') {
      tab=modeOf(state.level);
      atlasPage=Math.floor(index/12);
    }
    fillDialog(); dialog.showModal(); dialog.scrollTop=0;
  }
  $('pup').innerHTML=A.pup;
  for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML=A.icon(el.dataset.icon);
  for(const name of ['help','levels','pause','replay']) $(name).onclick=()=>openDialog(name);
  $('atlas').onclick=()=>openDialog('levels');
  $('daily').onclick=()=>{openDialog('levels');tab='daily';fillDialog();};
  $('bonus').onclick=()=>go(index,state.level.date||state.level.bonus?'main':'bonus');
  $('next').onclick=()=>{
    if(state.level.date) return go(index,'main');
    if(index+1===E.levels.length) return openDialog('levels');
    go(index+1,modeOf(state.level));
  };
  // Chrome can suppress the first synthetic click after a fast continuous
  // touch stroke. Commit only a short tap that also ends inside Next.
  let nextTap;
  $('next').addEventListener('touchstart',e=>{
    nextTap=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  $('next').addEventListener('touchcancel',()=>{nextTap=null;});
  $('next').addEventListener('touchend',e=>{
    const start=nextTap, end=e.changedTouches[0];
    nextTap=null;
    if(!start||!e.cancelable||e.touches.length||start.identifier!==end.identifier) return;
    if(Math.hypot(start.clientX-end.clientX,start.clientY-end.clientY)>12) return;
    if(!$('next').contains(document.elementFromPoint(end.clientX,end.clientY))) return;
    e.preventDefault();
    $('next').click();
  },{passive:false});
  $('close-dialog').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  });
  $('undo').onclick=undo; $('reset').onclick=reset; $('hint').onclick=showHint;
  $('stop').onclick=stop; $('play').onclick=play;
  $('seek').oninput=e=>{const value=e.target.valueAsNumber;pausePlayer();seek(value);};
  $('prevStep').onclick=()=>{pausePlayer();seek(player.step-1);};
  $('nextStep').onclick=()=>{pausePlayer();seek(player.step+1);};
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!dialog.open && !e.repeat) {
      e.preventDefault();
      if(player) stop(); else openDialog('pause');
    }
  });
  window.BooplandDay?.onChange(()=>{
    if(!dialog.open||modal!=='levels'||tab!=='daily')return;
    const choices=()=>document.querySelectorAll('#dialog button');
    const focus=[...choices()].indexOf(document.activeElement);
    fillDialog();
    if(focus>=0)choices()[focus]?.focus();
  });
  window.addEventListener('boopland:languagechange',()=>{render(); if(dialog.open)fillDialog();});
  window.addEventListener('resize',endGesture);
  // Each edit saves synchronously. Do not rewrite a newer tab's save on exit.
  window.addEventListener('pagehide',()=>{gesture=null; pausePlayer();});
  document.addEventListener('freeze',()=>{gesture=null; pausePlayer();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) pausePlayer();
  });
  choose(index,saved.date===day()?'daily':saved.onTime===true?'onTime':saved.bonus===true?'bonus':'main');
})();
