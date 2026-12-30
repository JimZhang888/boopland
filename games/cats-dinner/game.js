(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const t = (key, values) => BooplandI18n.t('cats-dinner.' + key, values);
  const {rays, watchers, open, replay, solve, recovery} = DinnerPuzzle;
  const {svg, defs, icon, cat, tin} = DinnerInk;
  const feed = window.BooplandFeed, sheet = $('#sheet');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const SAVE = 'boopland-cats-dinner-v1';
  const BONUS = SAVE+'-pairs';
  const valid = (i,set) => Number.isInteger(i) && i >= 0 && i < set.length;
  const nDone = () => scores.filter(Boolean).length;
  const piece = p => $('#p' + p);
  const xy = p => [p % board.side, Math.floor(p / board.side)];
  const pause = ms => new Promise(resolve => setTimeout(resolve, motion.matches ? Math.min(ms,58) : ms));
  const books = [SAVE,BONUS].map(() => feed?.storage ?? window.BooplandProgress({
    scores: {scores:'max'}, levels:['runs']
  }));
  const storage = key => books[Number(key === BONUS)];
  function read(key) {
    try {
      const value=JSON.parse(storage(key).getItem(key));
      return value && typeof value==='object' && !Array.isArray(value) ? value : {};
    } catch {return {};}
  }
  const data=read(SAVE), bonus=read(BONUS);
  const validRoute=(l,a)=>Array.isArray(a) && a.length<=l[1].length && replay(l,a);
  function book(raw,set,pairs) {
    const scores=set.map((_,i)=>[1,2,3].includes(raw.scores?.[i]) ? raw.scores[i] : 0);
    const runs=set.map((l,i)=>{
      const r=raw.runs?.[i];
      if (!r) return null;
      const first=pairs && validRoute(l.original,r.first);
      if(pairs && r.first && (!first || first.tins.length))return null;
      const current=pairs ? (first ? l.changed : l.original) : l;
      if(!validRoute(current,r.route))return null;
      return {route:r.route,miss:!!r.miss,hint:!!r.hint,...(first?{first:r.first,firstRating:[1,2,3].includes(r.firstRating)?r.firstRating:1}:{})};
    });
    return {set,scores,runs,level:valid(raw.level,set)?raw.level:0};
  }
  const main=book(data,DinnerLevels.concat(DinnerDelivery),false), pairs=book(bonus,DinnerPairs,true);
  main.level=feed?.pick(DinnerLevels.length) ?? main.level;
  let paired=!feed && bonus.active===true;
  let {set:levels,scores,runs,level}=paired?pairs:main;
  const puzzle=()=>paired ? (run.first?levels[level].changed:levels[level].original) : levels[level];
  const intermission=()=>paired && !run.first && won();
  const afterWin=()=>intermission()?'second':nDone()===levels.length?'levelMap':'next';
  const completed=i=>runs[i] && (!paired || runs[i].first) && runs[i].route.length===(paired?levels[i].changed:levels[i])[1].length;
  let run, board, sound = data.sound !== false, audio;
  let generation = 0, busy = false, panel = '', page = 0, focusMode = false, cursor = -1;
  let selection = null, note = null, pressing = null, canceledClick = false;
  const written=new Map();
  function write(key,state,setting) {
    const json=JSON.stringify(state);
    if (json===written.get(key)) return;
    try { storage(key).setItem(key,json,setting); written.set(key,json); } catch { /* Session only. */ }
  }
  function save(setting) {
    runs[level] = run;
    (paired?pairs:main).level=level;
    if(!paired || sound!==(data.sound!==false)) {
      write(SAVE,{level:main.level,runs:main.runs,scores:main.scores,sound},setting);
      data.sound=sound;
    }
    if(paired || bonus.active) {
      write(BONUS,{level:pairs.level,runs:pairs.runs,scores:pairs.scores,active:paired});
      bonus.active=paired;
    }
  }
  const rating = () => Math.min(run.firstRating || 3,run.hint ? 1 : run.miss ? 2 : 3);
  const won = () => !board.tins.length;
  const stuck = () => !won() && solve(board) === null;
  function switchMode() {
    if(busy)return;
    closePanel();save();
    paired=!paired;
    ({set:levels,scores,runs,level}=paired?pairs:main);
    change(level);
  }

  // Short, locally synthesized sound effects. Audio never gates a move.
  function arm() {
    if (!sound || !window.AudioContext || document.hidden) return;
    try {
      audio ||= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(()=>{});
    } catch { /* Silent play */ }
  }
  function tone(a,b,time,volume=.045,delay=0,type='sine') {
    if (!sound || !audio || document.hidden) return;
    const at = audio.currentTime+delay, osc=audio.createOscillator(), gain=audio.createGain();
    osc.type=type; osc.frequency.setValueAtTime(a,at);
    osc.frequency.exponentialRampToValueAtTime(b,at+time);
    gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,at+time);
    osc.connect(gain).connect(audio.destination); osc.start(at); osc.stop(at+time+.01);
  }
  function soundLabel() {
    const el=$('#sound');
    el.innerHTML=icon(sound?'sound':'mute');
    el.setAttribute('aria-label',el.title=t(sound?'soundOff':'soundOn'));
    el.setAttribute('aria-pressed',String(sound));
  }
  $('#paints').innerHTML=defs;
  $$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  const resize = () => {
    const side=$('#stage').getBoundingClientRect();
    const size=Math.min(side.width,side.height)+'px';
    $('#game').style.setProperty('--mat',size);
    $('#mat').style.width=size;
  };
  new ResizeObserver(resize).observe($('#stage'));

  function tell(title='goal',sub='rule',tone='',n=0) {
    note=[title,sub,tone,n];
    $('#note strong').textContent=t(title,{n});
    $('#note span').textContent=t(sub);
    $('#note').dataset.tone=tone;
  }
  function status() {
    if (intermission()) tell('firstDone','moved','good');
    else if (won()) tell('win','better','good');
    else if (stuck()) tell('stuck','blocked','bad');
    else if (board.delivery?.some(p=>board.tins.includes(p))) tell('goal','homeRule');
    else if (paired) tell(run.first?'moved':'firstTable',run.first?'newOrder':'swapRule');
    else tell('goal',level===1 || level>2 && level%3===0 ? 'inspect':'rule');
  }
  function hud() {
    const all=board.cats.length,n=board.route.length;
    $('#game').classList.toggle('pairs',paired);
    $('h1').dataset.i18n=paired?'cats-dinner.swap':'cats-dinner.title';
    $('h1').textContent=t(paired?'swap':'title');
    $('#mode span').textContent=t(paired?'main':'swap');
    $('#mode').title=t(paired?'main':'swapRule')+' (C)';
    const name=paired?t('pair',{n:level+1})+' · '+(run.first?'Ⅱ':'Ⅰ'):t('level',{n:level+1});
    $('#levels span').textContent=name;
    $('#levels').setAttribute('aria-label',t('select')+' · '+name);
    $('#catch').classList.toggle('school',all>7);
    $('#catch').innerHTML=board.cats.map((_,i)=>icon('fish').replace('class="icon"', 'class="icon'+(i<n?' fed':'')+'"')).join('');
    $('#tally strong').textContent=n+' / '+all;
    $('#tally').setAttribute('aria-label',t('fed',{n,all}));
    $('#undo').disabled=n===0 || won();
    const action = won()?afterWin():'hint';
    $('#tip').innerHTML=icon(action==='levelMap'?'menu':won()?'next':'tip')+'<span>'+t(action)+'</span>';
    $('#tip').title=t(action);
    soundLabel();
  }
  function pieceText(p,food,asleep) {
    const [x,y]=xy(p);
    const special=paired && p===(run.first?levels[level].to:levels[level].from);
    if(food && board.delivery?.includes(p))return {special:false,label:'⌂',alt:t('tin',{r:y+1,c:x+1})+' · '+t('homeRule')};
    const label=special?'★':!paired && level===0 && food?t('labels')[levels[0][2].indexOf(p)]:'';
    const alt=t(food?'tin':asleep?'nap':'cat',{r:y+1,c:x+1})+(label?' '+label:'');
    return {special,label,alt};
  }
  function draw() {
    const side=board.side;
    $('#board').style.setProperty('--n',side);
    $('#tiles').innerHTML=Array.from({length:side*side},(_,i)=>{
      const [x,y]=xy(i);
      const former=paired && run.first && i===levels[level].from && !board.route.length;
      return `<div class="tile${(x+y)%2?' alt':''}${y<side-1?' x':''}${x<side-1?' y':''}">${former?'<i class="former" aria-hidden="true">☆</i>':''}</div>`;
    }).join('');
    $('#lines').setAttribute('viewBox',`0 0 ${side*100} ${side*100}`);
    $('#lines').innerHTML='';
    $('#pieces').innerHTML=[...board.cats,...board.tins].sort((a,b)=>a-b).map(p=>{
      const [x,y]=xy(p), id=board.cats.indexOf(p);
      const asleep=(board.sleeping||board.route).includes(p), food=id<0;
      const {special,label,alt}=pieceText(p,food,asleep);
      const badge=label==='⌂'?'<b class="house">⌂</b>':special?'<b class="star">★</b>':label?'<b>'+label+'</b>':'';
      return `<button id="p${p}" class="piece ${food?'tin':asleep?'sleep':'kitty'}" data-pos="${p}" style="--x:${x};--y:${y};--lag:-${(id+1)*.73}s" aria-label="${alt}">${food?tin():cat(id,asleep)}${badge}</button>`;
    }).join('');
    hud();status();
    if (focusMode && !sheet.open && !won()) focusTile(cursor);
  }
  function clear() {
    $('#lines').innerHTML='';
    $$('.count').forEach(el=>el.remove());
    $$('.piece').forEach(el=>{
      el.classList.remove('active','bad','block','target','changed');
      ['--lookX','--lookY','--ear','--tilt'].forEach(a=>el.style.removeProperty(a));
    });
    selection=null;
  }
  function look(el,x,y) {
    el.style.setProperty('--lookX',x*2.85+'px');
    el.style.setProperty('--lookY',y*2.6+'px');
    el.style.setProperty('--ear',x*20-y*7+'deg');
    el.style.setProperty('--tilt',x*6+'deg');
    el.classList.add('active');
  }
  // Rays are generated from the same first-hit data as the move, including stopped ends.
  function trace(at,fromCat,bad=false) {
    const [x,y]=xy(at),startX=x*100+50,startY=y*100+50;
    const paths=[];
    for (const r of rays(board,at)) {
      const [tx,ty]=xy(r.pos),stop=r.id!==-1;
      const len=(Math.abs(tx-x)+Math.abs(ty-y))*100+(stop?-30:44);
      if (len<=35) continue;
      const color=stop && (fromCat || !r.awake)?'#81939b':bad?'#c4563c':'#397f66';
      const endX=startX+len*r.dx,endY=startY+len*r.dy;
      const path=`M${startX+27*r.dx} ${startY+27*r.dy}L${endX} ${endY}`;
      const style=`stroke="${color}" stroke-linecap="round" fill="none"`;
      paths.push(`<path d="${path}" ${style} stroke-width="11" opacity=".15"/>
        <path d="${path}" ${style} stroke-width="3.4" stroke-dasharray="4 7"/>
        ${stop?`<path d="M${endX-7*r.dy} ${endY-7*r.dx}l${14*r.dy} ${14*r.dx}" ${style} stroke-width="4"/>`:''}`);
    }
    $('#lines').innerHTML=paths.join('');
  }
  function markTin(pos,n,previous) {
    const el=piece(pos);
    el.classList.add('target');
    el.classList.toggle('bad',n!==1);
    const badge=document.createElement('span');
    badge.className='count';
    if(previous!=null && previous!==n) {
      el.classList.add('changed');
      badge.textContent=previous+'→'+n;
    } else badge.textContent=n;
    el.append(badge);
  }
  function showChanges(before) {
    // A new watcher may replace the old one even when the count is unchanged.
    if(won() || stuck())return;
    let changed=false;
    for(const pos of board.tins) {
      const previous=watchers(before,pos), now=watchers(board,pos);
      if(previous.length===now.length && previous.every((r,i)=>r.id===now[i].id))continue;
      markTin(pos,now.length,previous.length);
      changed=true;
    }
    if(changed) tell('changed','numberRule','good');
  }
  function showTin(pos) {
    clear();
    selection=pos;
    const seen=watchers(board,pos),bad=seen.length!==1;
    markTin(pos,seen.length);
    trace(pos,false,bad);
    for(const r of rays(board,pos)) {
      if (r.awake) look(piece(r.pos),-r.dx,-r.dy);
      else if (r.id>=0) piece(r.pos).classList.add('block');
    }
    return seen;
  }
  function inspect(pos) {
    if(selection===pos) {clear();status();return;}
    clear();selection=pos;
    const el=piece(pos);
    el.classList.add('active');
    if((board.sleeping||board.route).includes(pos)) {tell('sleep','rule');tone(230,123,.23);return;}
    trace(pos,true);
    const visible=board.tins.filter(p=>watchers(board,p).some(w=>w.pos===pos));
    visible.forEach(p=>markTin(p,watchers(board,p).length));
    rays(board,pos).filter(r=>r.id>=0).forEach(r=>piece(r.pos).classList.add('block'));
    if(visible.length) {
      const [x,y]=xy(pos),[tx,ty]=xy(visible[0]);
      look(el,Math.sign(tx-x),Math.sign(ty-y));
    }
    tell('see','numberRule','good',visible.length);
    tone(520,780,.13,.025);
  }
  function animate(el,frames,ms,opts={}) {
    if (motion.matches) return;
    return el.animate(frames,{duration:ms,easing:'ease-in-out',...opts});
  }
  function rebound(tinEl,seen) {
    animate(tinEl.querySelector('svg'),[-1,1,-1,1,0].map(v=>({transform:'rotate('+v*9+'deg)'})),370);
    const spark=seen.length ? '✦' : '?';
    const p=document.createElement('span');
    p.textContent=spark;p.className=seen.length?'burst hit':'burst';
    tinEl.append(p);
    animate(p,[{transform:'scale(.6)'},{transform:'scale(1.3) translateY(-15%)'},{transform:'scale(1)'}],350);
    tone(seen.length?295:343,95,.24,.08,0,'triangle');
  }
  async function serve(pos) {
    if (busy || sheet.open || !board.tins.includes(pos)) return;
    busy=true; cursor=pos;
    const token=++generation, seen=showTin(pos), ok=seen.length===1, target=piece(pos);
    const safe=()=>token===generation;
    // Commit the logical result before animation so a reload never loses a tap.
    const next=open(board,pos);
    if(next) {
      run.route=next.route;
      if(!next.tins.length && (!paired || run.first)) scores[level]=Math.max(scores[level],rating());
    } else run.miss=true;
    save();
    tell(ok?'safe':seen.length?'many':'empty',ok?'eating':'rollback',ok?'good':'bad',seen.length);
    target.classList.add('opened');
    target.querySelector('.count')?.remove();
    tone(1750,740,.1,.045);tone(2280,1830,.15,.022,.045);
    await pause(175);if(!safe())return;
    const far=Math.max(0,...seen.map(w=>Math.hypot(xy(pos)[0]-xy(w.pos)[0],xy(pos)[1]-xy(w.pos)[1])));
    const travel=far ? 174+far*46 : 95;
    const delivery=ok&&board.delivery?.includes(pos);
    const movers=seen.map(w=>{
      const el=piece(w.pos),[x,y]=xy(w.pos),[tx,ty]=xy(pos);
      const gap=ok ? 0 : seen.length>2 ? .405 : .345;
      const dx=tx-x+w.dx*gap,dy=ty-y+w.dy*gap;
      const frame=(f,lift,s)=>({transform:`translate(${dx*f*100}%,${dy*f*100+lift}%) scale(${s})`});
      if(delivery) {
        target.classList.add('move');
        const movement=animate(target,[0,.5,1].map(f=>({
          transform:`translate(${-dx*f*100}%,${-dy*f*100+(f===.5?-9:12*f)}%) scale(${1-.36*f})`
        })),travel,{fill:'forwards'});
        return {el,movement};
      }
      el.classList.add('move'); el.classList.remove('active');
      const path=[frame(0,0,1),frame(.48,-10,1.06),frame(1,ok?-8:0,ok ? .95 : seen.length>2 ? .7 : .8)];
      const movement=animate(el,path,travel,{fill:'forwards'});
      return {el,movement};
    });
    await pause(travel);if(!safe())return;
    if (!ok) {
      movers.forEach(({el})=>el.classList.add('bump'));
      rebound(target,seen);
      await pause(225);if(!safe())return;
      movers.forEach(({movement})=>movement?.reverse());
      await pause(travel+20);if(!safe())return;
      busy=false;draw();
      showTin(pos);
      tell(seen.length?'many':'empty','rollback','bad',seen.length);
      return;
    }
    const kitty=movers[0].el;
    kitty.classList.add('eat');
    target.classList.add('lure');
    target.querySelector('b')?.remove();
    animate(target.querySelector('svg'),[
      {transform:'translateY(18%) scale(.66)'},{transform:'translateY(21%) scale(.55)'},{transform:'translateY(27%) scale(.2)',opacity:0}
    ],410,{fill:'forwards'});
    animate(kitty.querySelector('.head'),[
      {transform:'translateY(1px)'},{transform:'translateY(17px) rotate(6deg)'},{transform:'translateY(0)'}
    ],196,{iterations:2});
    tone(450,210,.11,.045);tone(490,216,.13,.04,.18);
    await pause(390);if(!safe())return;
    const before=board;
    board=next;draw();showChanges(before);
    const sleeper=piece(delivery?seen[0].pos:pos);
    animate(sleeper,[{transform:'scale(1.04,.89)'},{transform:'scale(.97,1.05)'},{transform:'none'}],265);
    tone(555,290,.28,.032,0,'triangle');
    if(won() || stuck()) {
      await pause(325);if(!safe())return;
      busy=false;
      modal(won()?'win':'stuck');
    } else busy=false;
  }
  function change(index=level,restart=false) {
    generation++;busy=false;pressing=null;
    if (sheet.open) closePanel();
    level=index;selection=null;
    run=!restart && runs[level] || {route:[],hint:false,miss:false};
    board=replay(puzzle(),run.route);
    cursor=board.tins[0];save();draw();
    if(won() || stuck()) modal(won()?'win':'stuck');
  }
  function undo(recover=false) {
    if (busy || !run.route.length || won()) return;
    const steps=recover?recovery(puzzle(),run.route).steps:1;
    closePanel();
    cursor=run.route.at(-steps);run.route=run.route.slice(0,-steps);
    run.miss=true;selection=null;
    board=replay(puzzle(),run.route);save();draw();
    if(!stuck()) {
      tell(steps===1?'undoOk':'rewound','inspect','',steps);
    }
    tone(550,245,.14);
  }
  function hint() {
    if (busy) return;
    if (won()) return advance();
    // After closing a dead-end notice players can inspect and try the remaining tins.
    // Back up to the latest solvable position before offering a hint.
    const {board:resume,solution:[p],steps}=recovery(puzzle(),run.route);
    if(steps) {
      board=resume;run.route=board.route;
      draw();
    }
    run.hint=true;save();showTin(p);
    tell(steps?'rewound':'hinted',steps?'hinted':'rule','good',steps);
    if(focusMode) focusTile(p);
    animate(piece(p).querySelector('svg'),[{transform:'none'},{transform:'scale(1.1)'},{transform:'none'}],450);
    tone(486,710,.13);
  }
  function advance() {
    if(intermission()) {
      runs[level]={first:run.route,firstRating:rating(),route:[],hint:false,miss:false};
      change(level);
      return;
    }
    if (nDone()===levels.length) return modal('map');
    let i=(level+1)%levels.length;
    if (level===levels.length-1 && nDone()<levels.length) i=scores.findIndex(n=>!n);
    change(i,completed(i));
  }

  function closePanel() {
    panel='';
    if(sheet.open) sheet.close();
    if(focusMode && !busy) focusTile(cursor);
  }
  function recap() {
    const {original,changed,from,to}=levels[level];
    function mini([side,,spots],star,order) {
      return `<div class="mini" style="--cols:${side}">${Array.from({length:side*side},(_,i)=>{
        if(!spots.includes(i))return '<i></i>';
        return `<i><em class="${i===star?'gold':''}">${order?order.indexOf(i)+1:i===star?'★':'•'}</em></i>`;
      }).join('')}</div>`;
    }
    return `<div class="recap" aria-hidden="true">${mini(original,from,run.first||run.route)}
      ${icon('next')}${mini(changed,to,run.first?run.route:null)}</div>`;
  }
  function modal(kind,keepPage=false) {
    if (busy) return;
    panel=kind;
    const title=kind==='win' ? intermission()?'firstDone':paired?'pairWin':nDone()===levels.length?'complete':'win'
      :kind==='map'?(paired?'swap':'select'):kind==='help'?'how':kind;
    const act=(id,word,primary=false)=>`<button data-act="${id}" class="action${primary?' primary':''}">${t(word)}</button>`;
    const goBack=`<a href="${BooplandI18n.withLanguage('../../games.html')}" class="back">${icon('back')}${BooplandI18n.t('common.back')}</a>`;
    const done=t(paired?'pairProgress':'progress',{n:nDone(),all:levels.length});
    let content='';
    if (kind==='help') {
      content=`<div class="rules">${[tin(),cat(0),cat(2,true),icon('heart')].map((art,i)=>'<div>'+art+'<span>'+t('help'+(i+1))+'</span></div>').join('')}</div>
        <small>⌂ ${t('homeRule')}</small><small>★ ${t('swapRule')} ${t('newOrder')}</small><small>${t('medals')}</small><small>${t('keys')}</small>
        <div class="actions">${act('map','select')}${act('close','back',true)}</div>`;
    } else if(kind==='map') {
      if(!keepPage) page=Math.floor(level/12);
      const list=Array.from({length:12},(_,i)=>{
        const n=page*12+i;
        const markers=icon('fish').repeat(scores[n]);
        return `<button data-index="${n}" aria-label="${t(paired?'pair':'level',{n:n+1})} · ${scores[n]} / 3" class="${!paired&&n>=DinnerLevels.length?'delivery ':''}${level===n?'current':''}">${n+1}<span>${markers || (runs[n]?.first?'Ⅱ':runs[n]?.route.length?'·':'')}</span></button>`;
      }).join('');
      content=`<div class="status">${done}${feed?' · '+feed.saveNote:''}</div><div class="stage-list">${list}</div>
        <div id="paging" ${paired?'hidden':''}><button data-act="less" class="circle" aria-label="${t('less')}" ${page?'':'disabled'}>${icon('prev')}</button>
        <button class="deliveryJump" data-act="delivery">${page===DinnerLevels.length/12?t('main'):'⌂ '+t('delivery')} · ${page+1}/${levels.length/12}</button>
        <button data-act="more" class="circle" aria-label="${t('more')}" ${page<levels.length/12-1?'':'disabled'}>${icon('next')}</button></div>`;
    } else if(kind==='win' && paired) {
      const more=intermission();
      content=`<p>${t(more?'swapRule':'orders')}</p>${recap()}
        ${more?'':`<div class="scores">${Array.from({length:3},(_,i)=>'<i class="'+(i<rating()?'won':'')+'">'+icon('fish')+'</i>').join('')}</div>`}
        <small>${more?t('newOrder'):t('pair',{n:level+1})+' · '+done}</small>
        <div class="actions">${act('restart','again')}${act('next',afterWin(),true)}</div>`;
    } else if(kind==='win') {
      const earned=rating();
      content=`<div class="illustration">${cat(1,true)}${cat(0,true)}<i class="heart">${icon('heart')}</i>${cat(2,true)}</div>
        <div class="scores">${Array.from({length:3},(_,i)=>'<i class="'+(i<earned?'won':'')+'">'+icon('fish')+'</i>').join('')}</div>
        <p>${t(['','helped','fair','clean'][earned])}</p>
        <small>${t('level',{n:level+1})} · ${t('count',{n:board.cats.length})} · ${done}</small>
        <div class="actions">${act('restart','again')}${act('next',afterWin(),true)}</div>`;
    } else {
      // A sleeping cat cannot move again. A cat without any aligned tin ahead is stranded.
      const lonely=board.cats.findIndex(p=>!(board.sleeping||board.route).includes(p) &&
        !board.tins.some(q=>watchers({...board,cats:board.cats.filter(x=>x===p || (board.sleeping||board.route).includes(x))},q).length));
      const {steps}=recovery(puzzle(),run.route);
      content=`<div class="illustration">${cat(Math.max(0,lonely))}</div>
        <p>${t(lonely<0?'blocked':'stranded')}</p>
        <div class="actions">${act('restart','reset')}<button class="action primary" data-act="undo">${steps===1?t('undo'):t('backSteps',{n:steps})}</button></div>`;
    }
    if(kind==='win'||kind==='map')content+=`<button class="toggle" data-act="mode">★ ${t(paired?'main':'swap')}</button>`;
    $('#card').innerHTML=`<button class="close" data-act="close" aria-label="${t('close')}">${icon('close')}</button><h2 id="dialog-title">${t(title)}</h2>${content}${goBack}`;
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;
    const initial=kind==='help'?$('#card .close'):$('#card .primary') || $('#card .current') || $('#card [data-index]');
    if(initial) highlight(initial);
  }

  $('#card').onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(button.hasAttribute('data-index')){
      const n=+button.dataset.index;
      if (level===n && !won())closePanel();
      else change(n,completed(n));
      return;
    }
    const act=button.dataset.act;
    if(act==='delivery'){
      page=page===DinnerLevels.length/12?0:DinnerLevels.length/12;
      modal('map',true);
    } else if(act==='more'||act==='less'){
      page+=act==='more'?1:-1;
      modal('map',true);
    } else if(act==='next')advance();
    else if(act==='undo')undo(true);
    else if(act==='mode')switchMode();
    else if(act==='restart')restart();
    else if(act==='map')modal('map');
    else closePanel();
  };
  sheet.oncancel=e=>{e.preventDefault();closePanel();};
  $('#levels').onclick=()=>modal('map');
  $('#help').onclick=()=>modal('help');
  $('#sound').onclick=()=>{sound=!sound;save('sound');soundLabel();if(sound){arm();tone(545,790,.13);}};
  $('#tip').onclick=hint;
  $('#undo').onclick=()=>undo();
  $('#mode').onclick=switchMode;
  function restart() {
    if(paired && run.first && !won()) {
      runs[level]={first:run.first,firstRating:run.firstRating,route:[],miss:false,hint:false};
      change(level);
    } else change(level,true);
  }
  $('#reset').onclick=restart;
  $('#board').addEventListener('pointerdown',e=>{
    if(e.isPrimary)canceledClick=false;
    const el=e.target.closest('.tin');
    if(busy||!el||!e.isPrimary||e.button!==0)return;
    pressing=e.pointerId;showTin(+el.dataset.pos);
  });
  document.addEventListener('pointercancel',e=>{
    if(pressing===e.pointerId && !busy){pressing=null;canceledClick=true;clear();status();}
  });
  document.addEventListener('pointerup',e=>{
    if(e.pointerId===pressing) {
      const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tin');
      // Touch capture can dispatch click to the starting tin after release
      // just across its edge, even when the preview was already cleared.
      if(!el || +el.dataset.pos!==selection) {canceledClick=true;clear();status();}
      pressing=null;
    }
  });
  $('#board').onclick=e=>{
    if(canceledClick && e.detail>0){canceledClick=false;return;}
    if (busy || sheet.open) return;
    const el=e.target.closest('.piece');
    if(!el) {clear();status();return;}
    const p=+el.dataset.pos;
    if(!board.tins.includes(p)) inspect(p);
    else serve(p);
  };
  document.addEventListener('pointerdown',()=>{
    arm();focusMode=false;$('.pad-focus')?.classList.remove('pad-focus');
  },true);

  function highlight(el) {
    $('.pad-focus')?.classList.remove('pad-focus');
    if(focusMode) el.classList.add('pad-focus');
    el.focus({preventScroll:true});
    if(sheet.open && focusMode) el.scrollIntoView({block:'nearest'});
  }
  function focusTile(pos) {
    const el=piece(pos)?.matches('.tin')?piece(pos):$('.tin') || $('#tip');
    cursor=Number(el.dataset.pos);highlight(el);
  }
  function move(dx,dy) {
    const current=document.activeElement;
    const pool=sheet.open?$$('#card button:enabled,#card a'):$$('#game button:enabled:not(.sleep),#game a');
    if(!pool.includes(current))return sheet.open?highlight(pool[0]):focusTile(cursor);
    const center=el=>{const rect=el.getBoundingClientRect();return [rect.x+rect.width/2,rect.y+rect.height/2]};
    const [x,y]=center(current);
    const best=pool.map(el=>{
      const [xx,yy]=center(el),ahead=(xx-x)*dx+(yy-y)*dy,cross=Math.abs((xx-x)*dy-(yy-y)*dx);
      return {el,cost:ahead>1?ahead+cross*2.1:Infinity};
    }).sort((a,b)=>a.cost-b.cost)[0];
    if (Number.isFinite(best.cost)) highlight(best.el);
    else highlight(pool[(pool.indexOf(current)+(dx+dy)+pool.length)%pool.length]);
    if(document.activeElement.matches('.tin'))cursor=+document.activeElement.dataset.pos;
  }
  function control(key) {
    arm();focusMode=true;
    if(key==='r') {restart();return;}
    if(busy)return;
    if(key==='c')return switchMode();
    if (key.startsWith('Arrow')) {
      return move((key==='ArrowRight')-(key==='ArrowLeft'),(key==='ArrowDown')-(key==='ArrowUp'));
    }
    if(key==='Enter' || key===' '){
      if(!document.activeElement.matches('button:enabled,a'))focusTile(cursor);
      document.activeElement.click();return;
    }
    if(key==='Escape' || key==='m' || key==='?'){
      if(sheet.open)closePanel();
      else if(key==='Escape' && selection!==null){clear();status();}
      else modal(key==='m'?'map':'help');
    } else if(key==='z' && (!sheet.open || panel==='stuck'))undo(panel==='stuck');
    else if(key==='h' && !sheet.open)hint();
  }
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Tab'){focusMode=true; $('.pad-focus')?.classList.remove('pad-focus');return;}
    const key=e.key.length===1?e.key.toLowerCase():e.key;
    if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter',' ','Escape','z','r','h','m','?','c'].includes(key))return;
    e.preventDefault();
    if(!e.repeat)control(key);
  });
  // Combine D-pad/left stick before edge detection, with an analog release threshold.
  const held=new Map();
  let poller;
  function poll() {
    if(document.hidden)return;
    let pads;
    try {pads=navigator.getGamepads?.();} catch {return;}
    if(!pads)return;
    let connected=false;
    for(const pad of pads) {
      if(!pad || pad.mapping!=='standard'||pad.connected===false)continue;
      connected=true;
      const last=held.get(pad.index) || new Set(), down=new Set();
      const keys=['Enter','Escape','z','h','?','r','c',null,'m','?',null,null,'ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
      keys.forEach((key,i)=>{if(key && pad.buttons[i]?.pressed)down.add(key);});
      const [x,y]=pad.axes;
      const horizontal=Math.abs(x)>Math.abs(y),value=horizontal?x:y;
      const key=horizontal?(x>0?'ArrowRight':'ArrowLeft'):(y>0?'ArrowDown':'ArrowUp');
      if(Math.abs(value)>(last.has(key) ? .36 : .64))down.add(key);
      const edge=[...down].find(k=>!last.has(k));
      held.set(pad.index,down);
      if(edge && !window.BooplandLoader && !$('#boopland-loader:not([inert])'))control(edge);
    }
    if(connected)poller=setTimeout(poll,40);
  }
  function resume() {
    clearTimeout(poller);
    if(!document.hidden && navigator.getGamepads)poller=setTimeout(poll,40);
  }
  window.addEventListener('gamepadconnected',resume);
  window.addEventListener('gamepaddisconnected',e=>held.delete(e.gamepad.index));
  document.addEventListener('visibilitychange',()=>{
    resume();
    if(document.hidden){save();audio?.suspend().catch(()=>{});}
  });
  window.addEventListener('pagehide',()=>{save();clearTimeout(poller);});
  window.addEventListener('pageshow',resume);
  window.addEventListener('boopland:languagechange',()=>{
    hud();
    // Keep the current sightlines and any feeding animation in place.
    $$('.piece').forEach(el=>{
      const {label,alt}=pieceText(+el.dataset.pos,el.classList.contains('tin'),el.classList.contains('sleep'));
      el.setAttribute('aria-label',alt);
      const tag=el.querySelector('b');
      if(tag&&label)tag.textContent=label;
    });
    tell(...note);
    if(panel)modal(panel,true);
  });
  resize();change(level);resume();
})();
