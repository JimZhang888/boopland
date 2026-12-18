(() => {
  'use strict';
  const P=Painter, I=BooplandI18n, $=id=>document.getElementById(id), t=(k,v)=>I.t('clockwork-painter.'+k,v);
  const icons={
    levels:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    gallery:'M3 5L21 4V20L3 21ZM4 17L9 12L13 16L17 11L21 16M9 9h.1',
    help:'M9 8c1-5 9-3 6 1l-3 3v1m0 4v.1M12 2a10 10 0 1 0 .01 0',
    tip:'M9 16c0-4-4-4-4-8C5 0 19 0 19 8c0 4-4 5-4 8Zm0 3h6m-5 3h4M9 8l3 3 3-3m-3 3v4',
    save:'M12 21C8 18 2 14 2 8c0-6 7-7 10-2 3-5 10-4 10 2 0 6-6 10-10 13Z',
    undo:'M9 5L3 11l6 6M4 11h10q7 0 7 8',
    clear:'M3 6h18M9 6V3h6v3M6 7l1 14h10l1-14M10 10v7m4-7v7',
    erase:'M9 5L2 12l7 7h13V5ZM11 9l6 6m0-6-6 6',
    reset:'M5 5v14M19 5L8 12l11 7Z',
    step:'M19 5v14M5 5l11 7L5 19Z',
    play:'M6 3L20 12L6 21Z',
    pause:'M8 4V20M16 4V20',
    R:'M5 20v-5q0-8 8-8h6M14 2l6 5-6 6',
    L:'M19 20v-5q0-8-8-8H5M10 2L4 7l6 6',
    F:'M12 21V3M5 10l7-7 7 7',
    U:'M9 8l-6 9v5l5-2 6-9ZM4 16l4 3M18 12V2m-4 4 4-4 4 4',
    D:'M9 5L3 14v5l5-2 6-9ZM4 13l4 3M18 4v10m-4-4 4 4 4-4M3 22h18',
    repeat:'M3 11Q2 5 9 5h11l-3-3m3 3-3 3m4 4q1 7-6 7H4l3 3m-3-3 3-3',
    '?':'M12 2l3 7 7 .4-5 5 1.5 7-6.5-3.6-6.5 3.6 1.5-7-5-5L9 9Z',
    M:'M12 2v3m0 4v6m0 4v3M8 6L2 18H8ZM16 6l6 12h-6Z',
    S:'M3 7h17l-4-4m4 4-4 4M21 17H4l4 4m-4-4 4-4',
    end:'M19 4v16H6'
  };
  const inks={a:'#ce5144',b:'#16816d',c:'#4e59ad'};
  function shape(c,x,y,r){
    return '<g transform="translate('+x+' '+y+') scale('+r+')" fill="'+inks[c]+'" stroke="#fffcf1" stroke-width=".26">'+
      ({a:'<circle r="1"/>',b:'<path d="M0-1.3L1.3 1H-1.3Z"/>',c:'<rect x="-1" y="-1" width="2" height="2" rx=".1"/>'}[c])+'</g>';
  }
  function icon(k) {
    return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(inks[k]?shape(k,12,12,9):
      '<path d="'+icons[k]+'" fill="'+(k==='play'||k==='step'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?4:2.1)+'" stroke-linecap="round" stroke-linejoin="round"/>')+'</svg>';
  }
  function stamp(c){
    if (c===']') return icon('end');
    if (Number(c)) return '×'+c;
    return icon(c);
  }
  function name(c){return c===']'?t('end'):Number(c)?t('repeat')+' ×'+c:t(c);}
  function chip(c,i) {
    const tag=i==null?'span':'button', text=name(c);
    return '<'+tag+' class="chip '+(P.open(c)||c===']'?'group':'')+'" '+(i==null?'':'data-pos="'+i+'" ')+'title="'+text+'" aria-label="'+text+'">'+stamp(c)+'</'+tag+'>';
  }
  function button(id,k,label=''){
    const btn=$(id);
    btn.title=t(k);btn.setAttribute('aria-label',t(k));
    btn.innerHTML=icon(k)+label;
  }
  const storage='boopland-clockwork-painter-v1';
  let data={}, volatile=false;
  try{data=JSON.parse(localStorage.getItem(storage))||{};}catch{}
  if (typeof data!=='object'||Array.isArray(data)) data={};
  for(const key of ['draft','best']) if(!data[key]||typeof data[key]!=='object'||Array.isArray(data[key])) data[key]={};
  const validID=id=>Number.isInteger(id)&&id>=1&&id<=P.levels.length||id==='free'||/^\d{4}-\d\d-\d\d$/.test(id);
  const which=id=>id==='free'?P.blank():typeof id==='number'?P.levels[id-1]:P.daily(id);
  if (!Array.isArray(data.cards)) data.cards=[];
  data.cards=data.cards.filter(e=>validID(e?.id)&&P.pairs(e.code)&&P.simulate(which(e.id),e.code).ok);
  const today=()=>{let d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let id,level,code,cursor,history=[],result,step=-1,running=false,timer=0,speed=[1,2,5].includes(data.speed)?data.speed:1;
  let page='',hintN=0,info='',selected=0;
  const free=()=>id==='free', chapter=()=>typeof id==='number'?Math.floor((id-1)/10):7;
  const best=k=>Number.isInteger(data.best[k])&&data.best[k]>0?data.best[k]:0;
  const dailyID=k=>typeof k==='string'&&k!=='free';
  const title=k=>dailyID(k)?t('daily')+' · '+k.slice(5):k==='free'?t('free'):k+' · '+t(P.levels[k-1].title||'ch'+Math.floor((k-1)/10));
  const completion=()=>P.levels.filter((l,i)=>best(i+1)).length;
  function persist(){
    data.id=id;data.draft[id]=code;data.speed=speed;
    try{localStorage.setItem(storage,JSON.stringify(data));volatile=false;}
    catch{volatile=true;}
  }
  function load(k,custom){
    closePage(); stop();
    id=k;level=which(k);
    const draft=custom??data.draft[k]??level.seed;
    code=P.pairs(draft)&&(!draft.includes('S')||level.duo)?draft:level.seed;
    cursor=code.indexOf(']')>=0&&level.seed===code?code.indexOf(']'):code.length;
    step=-1;history=[];hintN=0;info='';
    refresh();persist();labels(); render();
  }
  function refresh(){result=P.simulate(level,code);}
  function stop(){running=false;clearTimeout(timer);}
  function edit(next,pos,note='',push=true) {
    stop(); step=-1;
    if(next.length>P.MAX){info='full';render();return;}
    if(push&&next!==code){
      history.push([code,cursor]);if(history.length>150)history.shift();
    }
    code=next;cursor=pos;info=note;refresh();persist();render();
  }
  function insert(c){
    let add=P.open(c)?c+']':c;
    edit(code.slice(0,cursor)+add+code.slice(cursor),cursor+1,c);
  }
  function remove(){
    if(!code)return;
    let i=cursor===code.length?cursor-1:cursor;
    if (code[cursor]===']' && cursor>0 && !P.open(code[cursor-1])) i--;
    const mate=P.pairs(code)[i];
    if (mate==null) edit(code.slice(0,i)+code.slice(i+1),i);
    else {
      let a=Math.min(mate,i), b=Math.max(mate,i);
      edit(code.slice(0,a)+code.slice(a+1,b)+code.slice(b+1),a);
    }
  }
  function seek(i){
    stop();step=-1;info=i<code.length?'insert':'';
    cursor=i;render();
  }
  function reset(){stop();step=0;info='';render();}
  function play(){
    if(!code){info='empty';render();return;}
    if(running){stop();render();return;}
    if(step<0||step>=result.trace.length-1)step=0;
    running=true;info='';render();timer=setTimeout(tick,140/speed);
  }
  function delay(){return (result.trace.length>55?220:315)/speed;}
  function tick(){
    if (!code){info='empty';render();return;}
    if (step<0||step>=result.trace.length-1)step=0;
    if(++step>=result.trace.length-1){
      step=result.trace.length-1;stop();render();
      if(result.ok){
        if (!free()&&(!best(id)||best(id)>P.cost(code)))data.best[id]=P.cost(code);
        persist(); show('won');
      }
      return;
    }
    draw();status();highlight();buttons();
    if(running)timer=setTimeout(tick,delay());
  }
  function labels(){
    for(const k of ['gallery','levels','help','undo','erase','clear','reset'])button(k,k);
    $('close').setAttribute('aria-label',t('close'));
    button('tip',free()?'save':'tip');
    button('step','step','<span>'+t('step')+'</span>');
    $('stage').textContent=title(id)+' ⌄';
    $('stage').title=t('levels');
    $('board').setAttribute('aria-label',t('canvas'));
    const ch=chapter();
    let tools=['F','L','R'];
    if(ch>=1)tools.push('repeat');
    if(ch>=2)tools.push('U','D');
    if(ch>=3)tools.push('a','b','c');
    if(ch>=4)tools.push('?');
    if(ch>=5)tools.push('M');
    if(level.duo)tools.push('S');
    $('tools').style.setProperty('--cols',tools.length<=4?tools.length:Math.ceil(tools.length/2));
    $('tools').innerHTML=tools.map(k=>'<button data-c="'+k+'" class="'+(tools.length>6?'short ':'')+
      (inks[k]?'ink':['?','M','repeat','S'].includes(k)?'block':'')+'" title="'+t(k)+'" aria-label="'+t(k)+'">'+
      icon(k)+'<span>'+t(k)+'</span></button>').join('');
  }
  function buttons(){
    for(const k of ['erase','clear','step','play'])$(k).disabled=!code.length;
    $('undo').disabled=!history.length;
    $('speed').textContent='×'+speed;
    $('speed').title=t('speed');
    $('speed').setAttribute('aria-label',t('speed')+' ×'+speed);
    button('play',running?'pause':'play','<span>'+t(running?'pause':'play')+'</span>');
    $('play').classList.toggle('cue',step<0&&result.ok&&!free());
    $('tools').firstChild.classList.toggle('cue',step<0&&id===1&&code===level.seed);
    $('counter').innerHTML=t('count',{n:P.cost(code)})+(level.ref?'<small>'+t('ref',{n:level.ref})+(best(id)?' · ★ '+best(id):'')+'</small>':'');
  }
  function highlight(){
    let pos=step>0?result.trace[step].idx:cursor;
    let buttons=$('tape').children;
    for(const el of buttons)el.classList.remove('at','active','mate');
    let el=buttons[pos];
    if(el){
      el.classList.add(step>0?'active':'at');
      let mate=P.pairs(code)[pos];
      if(mate!=null)buttons[mate].classList.add('mate');
      const area=$('tape'), r=el.getBoundingClientRect(), a=area.getBoundingClientRect();
      if(r.bottom>a.bottom-3)area.scrollTop+=r.bottom-a.bottom+6;
      else if(r.top<a.top+3)area.scrollTop+=r.top-a.top-6;
    }
  }
  function render(){
    let tape=$('tape');
    tape.innerHTML=[...code].map(chip).join('')+'<button data-pos="'+code.length+'" aria-label="'+t('append')+'" title="'+t('append')+'">＋</button>';
    let fail=result.error?result.trace.at(-1).idx:result.issue?.idx;
    if(fail>=0)tape.children[fail].classList.add('bad');
    buttons();highlight();draw();status();
  }
  function status(){
    let text='',state='';
    const last=step===result.trace.length-1 && step>0;
    const frame=result.trace[step];
    if(step>=0&&!last){
      text=step+' / '+(result.trace.length-1)+'  ·  '+(step===0?t('start'):name(code[frame.idx]))+
        (frame.pass==null?'':frame.pass?' ✓':' ×')+(frame.loop?'   ↻ '+frame.loop:'')+(level.duo?' · '+(frame.active?'B':'A'):'');
    } else if(info==='full')text=t('full');
    else if(id===1&&code===level.seed&&!last)text=t('first');
    else if(info==='insert')text=t(info);
    else if(result.reason&& !['empty','missing'].includes(result.reason)){
      let n=result.error?result.trace.at(-1).idx+1:result.issue.idx+1;
      text='× '+t(result.reason,{n});state='bad';
    } else if(result.ok&&!free()){text='✓ '+t('ready');state='good';}
    else if(last)text=t(result.reason||'save');
    else if(P.open(info)&&info!=='')text=t('group');
    else if(free())text=info==='empty'?t('empty'):info?name(info)+' · '+t('draw'):t('draw');
    else if(id===11&&code===level.seed)text=t('loopFirst');
    else if(id===41&&code===level.seed)text=t('ifFirst');
    else if(dailyID(id))text=t('tip4');
    else if(info&&'UDabcS'.includes(info)) text=name(info)+' · '+t('tip'+chapter());
    else text=t('tip'+chapter());
    $('status').className=state;
    $('status').textContent=text;
  }

  // Grid units are scaled by the SVG viewBox, including the pencil path and nib.
  function path(e,guide=false,symbol=false,animate=false) {
    const x=e.x*100,y=e.y*100,X=e.X*100,Y=e.Y*100;
    const line='M'+x+' '+y+'L'+X+' '+Y;
    let s='<path d="'+line+'" stroke="'+inks[e.c]+'" stroke-width="'+(guide?8:15)+'" stroke-linecap="round" '+
      (guide?'stroke-dasharray="9 16" opacity=".82"':'')+'>';
    if (animate&&!reduced.matches)s+='<animate attributeName="stroke-dasharray" from="0 120" to="100 0" dur="'+delay()*.8+'ms" fill="freeze"/>';
    s+='</path>';
    if(!guide)s+='<path d="M'+(x+2)+' '+(y-3)+'Q'+((x+X)/2-1)+' '+((y+Y)/2-6)+' '+(X+2)+' '+(Y-3)+'" fill="none" stroke="#fffcf1" opacity=".24" stroke-width="3"/>';
    if(symbol)s+=shape(e.c,(x+X)/2,(y+Y)/2,10);
    return s;
  }
  function framebox(l,art=false) {
    const [x,y,X,Y]=l.box, m=art?0:52;
    return [x*100-m,y*100-m-10,(X-x)*100+2*m,(Y-y)*100+2*m+10].join(' ');
  }
  function draw(){
    const board=$('board'), frame=step<0?result.trace.at(-1):result.trace[step];
    const [x,y,X,Y]=level.box;
    board.setAttribute('viewBox',framebox(level));
    let content='';
    for(let j=y;j<=Y;j++)for(let i=x;i<=X;i++)
      content+='<circle cx="'+(i*100)+'" cy="'+(j*100)+'" r="4.5" fill="#cfc8b4"/>';
    let ink=step<0?result.ink:new Map();
    if(step>=0) for(let f of result.trace.slice(1,step+1)) if(f.stroke)ink.set(f.stroke.id,f.stroke);
    let hits=0;
    if(level.target) for(let e of level.target.values()){
      if(ink.get(e.id)?.c!==e.c)content+=path(e,true,chapter()>=3);
      else hits++;
    }
    for(let e of ink.values()) {
      const wrong=level.target&&level.target.get(e.id)?.c!==e.c;
      content+=path(e,false,chapter()>=3,running&&e===frame.stroke);
      if(wrong){
        let goal=level.target.get(e.id);
        content+='<g transform="translate('+((e.x+e.X)*50)+' '+((e.y+e.Y)*50)+')"><circle r="18" fill="#fff4dc" stroke="#ac462a" stroke-width="4"/><path d="M-7-7L7 7M7-7L-7 7" stroke="#a03a2d" stroke-width="5"/>'+(goal?shape(goal.c,0,-28,12):'')+'</g>';
      }
    }
    for(const mark of level.stars){
      const [cx,cy]=mark.split(',').map(Number);
      content+='<path d="M0 -21L6 -7L21 -6L10 5L13 20L0 13L-13 20L-10 5L-21 -6L-6 -7Z" transform="translate('+cx*100+' '+cy*100+')" stroke="#9b661b" stroke-width="4" fill="#ffcf56"/>';
    }
    for (let i of [1-frame.active,frame.active]){
      let b=frame.bots[i]; if(!b)continue;
      const on=i===frame.active,c=inks[b.c];
      const previous=step>0?result.trace[step-1].bots[i]:null;
      const twin=level.duo&&frame.bots[1-i].x===b.x&&frame.bots[1-i].y===b.y;
      content+='<g transform="translate('+(b.x*100)+' '+(b.y*100)+')" opacity="'+(on?1:.62)+'">';
      if(running&&!reduced.matches&&previous&&Math.abs(b.x-previous.x)+Math.abs(b.y-previous.y)===1){
        content+='<animateTransform attributeName="transform" type="translate" from="'+previous.x*100+' '+previous.y*100+'" to="'+b.x*100+' '+b.y*100+'" dur="'+(delay()*.8)+'ms" fill="freeze"/>';
      }
      content+='<circle r="17" fill="'+(b.down?c:'#fffdf0')+'" stroke="'+(b.down?'#fffdf0':c)+'" stroke-width="4"/>';
      content+='<g transform="translate('+(twin&&!on?48:-48)+' -19) scale('+(on?1:.79)+')"><use href="#bot" color="'+c+'"/>';
      if(level.duo)content+='<circle cx="-26" cy="-55" r="18" fill="'+(on?'#3f6451':'#6e6454')+'"/><text x="-26" y="-46" text-anchor="middle" fill="white" font-size="26" font-weight="700">'+(i?'B':'A')+'</text>';
      content+='</g><path d="M20 -15L42 0L20 15Z" transform="rotate('+b.d*90+')" fill="'+c+'" stroke="#fffdf0" stroke-width="4"/></g>';
    }
    board.innerHTML=content;
    $('meter').textContent=free()?'✎ '+ink.size:'✓ '+hits+' / '+level.target.size;
  }
  function thumb(k,s) {
    const l=which(k), ink=P.simulate(l,s).ink;
    return '<svg class="thumb" viewBox="'+framebox(l,true)+'" aria-label="'+title(k)+'">'+[...ink.values()].map(e=>path(e)).join('')+'</svg>';
  }

  function closePage(){
    if($('modal').open)$('modal').close();
    page='';
  }
  function act(k,key=k,primary=false){
    return '<button class="action '+(primary?'primary':'')+'" data-act="'+k+'">'+t(key)+'</button>';
  }
  function modalBody(){
    const modal=$('modal'), body=$('body'), total=completion();
    const row=s=>'<div class="row">'+s+'</div>';
    const star=k=>best(k)?best(k)<=P.levels[k-1].ref?'★':'✓':'';
    const saved=data.cards.some(e=>e.id===id&&e.code===code);
    let html='',head=t(page);
    if(page==='levels'){
      head+=' · '+total+'/'+P.levels.length;
      html=row(act('daily')+act('free')+act('gallery'));
      html+='<p>'+t('medal')+'</p>';
      for(let ch=0;ch<8;ch++){
        html+='<h3>'+t('ch'+ch)+'</h3><div class="pages">';
        for(let j=1;j<=10;j++){
          const k=ch*10+j;
          html+='<button data-level="'+k+'" class="'+(k===id?'here ':'')+(best(k)?'done':'')+'" aria-label="'+title(k)+' '+star(k)+'">'+k+'<small>'+star(k)+'</small></button>';
        }
        html+='</div>';
      }
    } else if(page==='repeat'){
      html='<p>'+t('group')+'</p><div class="pages">'+[2,3,4,5,6,7,8,9].map(n=>'<button data-times="'+n+'">×'+n+'</button>').join('')+'</div>';
    } else if(page==='help'){
      for(const [keys,k] of [['FLR','move'],['UD','pen'],['abc','paint'],['3','loops'],['?','star'],['M','mirror'],['S','swap']])
        html+='<p class="help"><b>'+[...keys].map(c=>'<span>'+stamp(c)+' '+name(c)+'</span>').join('')+'</b><br>'+t(k)+'</p>';
      html+='<p>'+t('edit')+'</p><p>'+t('medal')+'</p><p>'+t('limit')+'</p>';
    } else if(page==='tip'){
      const src=level.src;
      html='<p>'+t('tip'+(dailyID(id)?4:chapter()))+'</p><p>'+t('sample')+' · '+hintN+' / '+src.length+'</p><div class="chips">'+[...src.slice(0,hintN)].map(c=>chip(c)).join('')+'</div>';
      if(hintN<src.length)html+=row(act('more','more',true));
      html+=row(act('help')+act('close'));
    } else if(page==='won'){
      head=free()?t('free'):total===80?t('all'):t('won');
      html=thumb(id,code)+'<div class="won">'+(!free()?(P.cost(code)<=level.ref?'★ ':'✓ ')+t('count',{n:P.cost(code)})+' · '+t('ref',{n:level.ref})+' · '+t('best',{n:best(id)}):title(id))+'</div>';
      if(!free()&&P.cost(code)>level.ref)html+='<p>'+t('medal')+'</p>';
      if(dailyID(id))html+='<p>'+t('daily')+' · '+id+'</p>';
      html+=row(act('close','editMore')+(saved?act('gallery','saved'):act('save'))+
        (!free()?act(typeof id==='number'&&id<80?'next':'levels',typeof id==='number'&&id<80?'next':'levels',true):''));
    } else if(page==='gallery'){
      if(!data.cards.length)html='<p>'+t('noArt')+'</p>';
      html+=row(act('free')+act('levels'))+'<div class="cards">'+data.cards.map((e,i)=>'<button data-card="'+i+'">'+thumb(e.id,e.code)+title(e.id)+'</button>').join('')+'</div>';
    } else if(page==='card'||page==='confirm'){
      const e=data.cards[selected];
      head=page==='card'?title(e.id):t('confirm');
      html=thumb(e.id,e.code)+'<div class="won">'+t('count',{n:P.cost(e.code)})+'</div>';
      html+=page==='card'?row(act('gallery')+act('confirm','delete')+act('restore','restore',true)):'<p>'+t('deleteCheck')+'</p>'+row(act('card','close')+act('delete'));
      if(page==='card')html+='<p>'+t('restoreNote')+'</p>';
    }
    if(volatile)html+='<p>'+t('volatile')+'</p>';
    body.innerHTML=html;
    $('head').textContent=head;
    if (!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  function show(p){
    if(running){stop();buttons();}
    page=p;modalBody();
  }
  function saveArt(){
    if(!result.ok){info='empty';status();return;}
    if(!data.cards.some(e=>e.id===id&&e.code===code))data.cards.unshift({id,code});
    persist();show('won');
  }
  $('modal').addEventListener('cancel',()=>{page='';});
  $('close').onclick=closePage;
  $('body').onclick=e=>{
    const hit=e.target.closest('button');if(!hit)return;
    const {act,level:k,times,card}=hit.dataset;
    if(k)load(+k);
    if(times){closePage();insert(times);}
    if(card!=null){selected=+card;show('card');}
    switch(act){
      case 'daily':load(today());break;
      case 'free':load('free');break;
      case 'next':load(id+1);break;
      case 'save':saveArt();break;
      case 'more':hintN=Math.min(level.src.length,hintN+3);modalBody();break;
      case 'close':closePage();break;
      case 'delete':data.cards.splice(selected,1);persist();show('gallery');break;
      case 'restore':{const e=data.cards[selected];load(e.id,e.code);break;}
      case 'gallery':case 'levels':case 'help':case 'card':case 'confirm':show(act);break;
    }
  };
  $('tools').onclick=e=>{
    let c=e.target.closest('button')?.dataset.c;
    if(!c)return;
    if(c==='repeat')show(c);else insert(c);
  };
  $('tape').onclick=e=>seek(Number(e.target.closest('button')?.dataset.pos??code.length));
  $('play').onclick=play;
  $('step').onclick=()=>{stop();tick();};
  $('speed').onclick=()=>{speed=speed===1?2:speed===2?5:1;buttons();persist();};
  $('reset').onclick=reset;
  $('erase').onclick=remove;
  $('clear').onclick=()=>edit('',0);
  $('undo').onclick=()=>{if(history.length){const [s,p]=history.pop();edit(s,p,'',false);}};
  $('tip').onclick=()=>{if(free())saveArt();else{hintN=Math.max(2,hintN);show('tip');}};
  for(let k of ['gallery','levels','help','stage'])$(k).onclick=()=>show(k==='stage'?'levels':k);
  addEventListener('keydown',e=>{
    if(page||e.ctrlKey||e.metaKey||e.altKey)return;
    const map={ArrowUp:'F',ArrowLeft:'L',ArrowRight:'R',Backspace:'erase',Delete:'erase',Escape:'reset'};
    let k=map[e.key];
    if(k){e.preventDefault();if(k.length===1)insert(k);else $(k).click();}
    else if((e.key===' '||e.key==='Enter')&&!e.target.closest('button,a')){e.preventDefault();play();}
  });
  addEventListener('boopland:languagechange',()=>{labels();render();if(page)modalBody();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();buttons();persist();}});
  addEventListener('pagehide',()=>{stop();persist();});
  addEventListener('pageshow',buttons);
  load(validID(data.id)?data.id:1);
})();
