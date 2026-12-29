(() => {
  'use strict';
  const {levels, stamp, choices, solve, patterns, bit, has, count, cells, inside, packs, personal, scramble} = PaperPuzzle;
  const $ = id => document.getElementById(id);
  const t = (key,v) => BooplandI18n.t('paperRoll.'+key,v);
  const hex = m => m.toString(16);
  const mask = s => BigInt('0x'+s);
  const valid = s => typeof s==='string' && /^[a-f0-9]{1,9}$/.test(s);
  const key='boopland-paper-art-v1';
  const node = (tag,cl='',text='') => {
    const el=document.createElement(tag);
    el.className=cl;
    el.textContent=text;
    return el;
  };
  function art(src) {
    const img=node('img');
    img.alt='';
    img.src=src+'.webp';
    return img;
  }
  function button(id,fn,cl='',label=t(id)) {
    const b=node('button',cl,label);
    b.type='button';
    b.title=label;
    b.setAttribute('aria-label',label);
    b.dataset.action=id;
    b.onclick=fn;
    return b;
  }
  const icons={
    undo:'M9 4L3 10l6 6M4 10h10c8 0 8 10 0 10h-3',
    redo:'M15 4l6 6-6 6M20 10H10c-8 0-8 10 0 10h3',
    retry:'M4 10a8.25 8.25 0 1 1 0 5M3 4v7h7',
    draw:'M4 20l1-5L17 3q2-1 4 3L9 19zM6 15l3 3M14 6l4 4',
    select:'M4 8V4h4m8 0h4v4m0 8v4h-4M8 20H4v-4m0-4h.1M12 4h.1M20 12h.1M12 20h.1',
    fill:'M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 5 8-5M12 12v9M8 5l8 4v5',
    erase:'M3 14L14 3l7 7-10 10H9zM8 9l7 7m-5 4h11',
    flip:'M12 3v18M8 6v12L2 12zM16 6v12l6-6z',
    invert:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 3v18m3-17v16m3-14v12',
    copy:'M7 16H3V3h13v4M8 8h13v13H8z',
    blank:'M5 3h10l4 4v14H5zM14 3v6h5',
    save:'M4 3h16v18l-8-5-8 5zM9 9h6m-3-3v6',
    book:'M3 4q6-1 9 2 3-3 9-2v15q-5-1-9 2-3-3-9-2zM12 6v15',
    pin:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    delete:'M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7'
  };
  function glyph(name) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','icon');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',icons[name]);
    svg.append(path);
    return svg;
  }
  function tool(id,fn,disabled=false,caption=false) {
    const b=button(id,fn,'press');
    b.replaceChildren(glyph(id));
    if(caption) b.append(node('span','',t(id)));
    b.disabled=disabled;
    return b;
  }
  function mini(sheet,delta=0n) {
    const el=node('div','mini');
    el.setAttribute('aria-hidden','true');
    for(const i of cells) el.append(node('i',(has(sheet,i)?'mark ':'')+(has(delta,i)?'diff':'')));
    return el;
  }
  // All history entries are scoped to this 6×6 paper. Validate saved moves by
  // replaying legal punches, including undo branches, before restoring a card.
  function read() {
    try {return JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key)) || {}}
    catch {return {}}
  }
  const raw=read();
  const modeList=['box','repair','design'];
  let mode=modeList.includes(raw.mode)?raw.mode:'box';
  let index=Number.isInteger(raw.index)&&levels[raw.index]?raw.index:0;
  const stars=levels.map((_,i)=>[1,2].includes(raw.stars?.[i])?raw.stars[i]:0);
  const album=(Array.isArray(raw.album)?raw.album:[]).filter(x=>
    x && valid(x.art) && typeof x.name==='string' && x.name.trim() && x.name.length<=32)
    .slice(0,16).map(x=>({name:x.name,art:x.art,star:x.star===true}));
  const stack=list=>Array.isArray(list)&&list.length<=81&&list.length&&list.every(valid)?list:['0'];
  const sketch=stack(raw.sketch);
  let pos=Number.isInteger(raw.pos)&&valid(sketch[raw.pos])?raw.pos:sketch.length-1;
  if (window.BooplandFeed) {
    index = window.BooplandFeed.pick(levels.length);
    mode = 'repair';
  }
  let level=levels[index], run, selection=null, selected='draw', pointer=null, anchor=null;
  let hint=null, note='', focus=0, hover=null, paused=false;
  let modal=null, custom=null, compareTo=null;
  const board=$('cuts'), pad=$('pad');
  const designing=()=>mode==='design';
  const piece=()=>designing()?mask(sketch[pos]):mask(run.steps[run.pos]);
  const won=()=>!designing() && piece()===level.target;
  const spent=()=>!designing() && run.pos===level.par;
  function fresh(card) {
    return {steps:[hex(card.start)],pos:0,helped:false};
  }
  function restore(card,data) {
    const steps=data?.steps;
    if(!Array.isArray(steps)||!steps.length||steps.length>card.par+1||!steps.every(valid)||
       !Number.isInteger(data.pos)||data.pos<0||data.pos>=steps.length||steps[0]!==hex(card.start)) return fresh(card);
    const moves=new Set(choices(card).map(a=>a.mask));
    for(let i=1;i<steps.length;i++) {
      const last=mask(steps[i-1]);
      if(last===card.target||!moves.has(mask(steps[i])^last)) return fresh(card);
    }
    return {steps,pos:data.pos,helped:data.helped===true};
  }
  const runs=levels.map((c,i)=>restore(c,raw.runs?.[i]));
  run=runs[index];
  // Existing personal puzzles used the mixed pack and exactly four moves.
  if(valid(raw.custom?.start)&&valid(raw.custom?.art)&&typeof raw.custom?.name==='string') {
    const card=personal(mask(raw.custom.art),raw.custom.pack,raw.custom.par);
    if(card && solve(card,card.target^mask(raw.custom.start),card.par)?.length===card.par) {
      card.start=mask(raw.custom.start);
      custom={name:raw.custom.name.slice(0,32),art:raw.custom.art};
      level=card;
      run=restore(card,raw.custom.run);
    }
  }
  let pack=level.pack??0, budget=custom?level.par:4;
  let shape=level.shapes[0];
  function save() {
    try {
      (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify({mode,custom:custom?{art:custom.art,name:custom.name,start:hex(level.start),pack:level.pack,par:level.par,run}:null,index,runs,stars,album,sketch,pos}));
      $('volatile').hidden=true;
    } catch { $('volatile').hidden=false; }
  }
  function resetTools() {
    pointer=selection=anchor=hover=hint=null;
    selected='draw';
    note='';
    shape=level.shapes[0];
  }
  function switchMode(next) {
    if(mode==='box' && next!=='box') {
      // The legacy player already handles focus loss by releasing the crank and stopping.
      window.dispatchEvent(new Event('blur'));
    }
    mode=next;
    resetTools();
    save();
    render();
  }
  document.querySelectorAll('#modes [data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
  function openLevel(n) {
    close();
    custom=null;
    index=n;
    level=levels[n];
    run=runs[n];
    switchMode('repair');
  }
  function retry() {
    close();
    run=fresh(level);
    if(!custom) runs[index]=run;
    resetTools();
    save();
    render();
  }
  function change(sheet) {
    const changed=piece()^sheet;
    if(!changed) {note='same';render();return}
    if(designing()) {
      sketch.splice(pos+1,Infinity,hex(sheet));
      if(sketch.length>81) sketch.shift();
      pos=sketch.length-1;
    } else {
      run.steps.splice(++run.pos,Infinity,hex(sheet));
      if(won()&&!custom) stars[index]=Math.max(stars[index],run.helped?1:2);
    }
    note='';
    anchor=hint=hover=null;
    save();
    render();
    // A small curl of paper rises at each new perforation. No idle timers.
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches && count(changed)<=10) {
      for(const i of cells) if(has(changed&sheet,i)) {
        const curl=node('span','curl');
        curl.setAttribute('aria-hidden','true');
        squares[i].append(curl);
        const direction=i%2?1:-1;
        const anim=curl.animate([
          {opacity:.9,transform:'translate(0,0)'},
          {opacity:.86,offset:.45,transform:'translate('+direction*40+'%,-75%) rotate(92deg) scaleY(.6)'},
          {opacity:0,transform:'translate('+direction*86+'%,-55%) rotate(190deg) scale(.4)'}
        ],{duration:320,easing:'ease-out'});
        anim.onfinish=anim.oncancel=()=>curl.remove();
      }
    }
    if(won()) show(finish);
    else if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('friend').animate([{transform:'rotate(0)'},{transform:'translateY(-5px) rotate(-6deg)'},{transform:'rotate(0)'}],{duration:270});
  }
  function travel(dir) {
    if(designing()) {
      if(valid(sketch[pos+dir])) pos+=dir;
    } else if(valid(run.steps[run.pos+dir])) run.pos+=dir;
    pointer=anchor=hint=hover=null;
    note='';
    save();
    render();
  }
  function giveHint() {
    if(won()) return;
    const path=solve(level,piece()^level.target,level.par-run.pos);
    if(!path) {
      note='back';
      hint=null;
    } else {
      hint=path[0];
      shape=hint.shape;
      run.helped=true;
      note='aim';
    }
    hover=null;
    save();
    render();
  }
  function rect(a,b) {
    const l=Math.min(a%6,b%6),r=Math.max(a%6,b%6);
    const u=Math.floor(Math.min(a,b)/6),d=Math.floor(Math.max(a,b)/6);
    let bits=0n;
    for(let y=u;y<=d;y++) for(let x=l;x<=r;x++) bits|=bit(6*y+x);
    return {l,r,u,d,bits};
  }
  function batch(action) {
    const area=selection||rect(0,35), base=piece(), bits=area.bits;
    if(action==='copy') {
      selected='copy';note='';anchor=null;render();return;
    }
    let result=base&~bits;
    if(action==='fill') result|=bits;
    if(action==='invert') result=base^bits;
    if(action==='flip') {
      for(const i of cells) if(has(bits&base,i)) result|=bit(i+area.l+area.r-2*(i%6));
    }
    change(result);
  }
  function paste(i) {
    const {l,r,u,d,bits}=selection, dx=i%6-l,dy=Math.floor(i/6)-u;
    if(!inside(r+dx,d+dy)) return {error:'edge'};
    let draft=piece();
    for(const j of cells) if(has(bits,j)) {
      const flag=bit(j+dx+6*dy);
      draft=has(piece(),j)?draft|flag:draft&~flag;
    }
    return {draft,area:rect(i,(d+dy)*6+r+dx)};
  }
  function apply(i) {
    if(!designing()) {
      if(won()||spent()) return;
      const hit=stamp(level,shape,i);
      if(hit.error) {note=hit.error;render();return}
      change(piece()^hit.mask);
    } else if(selected==='copy') {
      const p=paste(i);
      if(p.error) {note=p.error;render();return}
      selection=p.area;
      selected='select';
      change(p.draft);
    } else if(selected==='select') {
      selection=rect(anchor??i,i);
      anchor=anchor===null?i:null;
      note='';
      render();
    } else change(piece()^bit(i));
  }
  // Visual registration marks only. Track row/column geometry, never read or
  // copy the contents of the roll into the craft desk.
  const matrix=$('matrix');
  const guides=[...matrix.querySelectorAll('.cell')],labels=[...matrix.querySelectorAll('.beat')];
  const refs=[...$('refScore').querySelectorAll('.ref-cell')];
  function trace(cell) {
    const at=guides.indexOf(cell);
    for(const [j,b] of guides.entries()) {
      const same=at>=0 && (j%8===at%8||Math.floor(j/8)===Math.floor(at/8));
      b.classList.toggle('ruled',same);
      refs[j].classList.toggle('ruled',same);
      refs[j].classList.toggle('pointed',j===at);
    }
  }
  matrix.addEventListener('focusin',e=>trace(e.target));
  matrix.addEventListener('focusout',()=>trace(null));
  matrix.addEventListener('pointerover',e=>trace(e.target));
  matrix.addEventListener('pointerleave',()=>trace(null));
  const markError=new MutationObserver(()=>{
    const col=labels.findIndex(b=>b.classList.contains('mismatch'));
    for(const [j,b] of guides.entries()) {
      b.classList.toggle('inspect',j%8===col);
      refs[j].classList.toggle('inspect',j%8===col);
    }
  });
  labels.forEach(b=>markError.observe(b,{attributes:true,attributeFilter:['class']}));
  const squares=cells.map(i=>{
    const b=node('button','cut');
    b.dataset.i=i;
    b.append(node('i'));
    b.onfocus=()=>{focus=i;squares.forEach((sq,j)=>sq.tabIndex=j===i?0:-1)};
    b.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6}[e.key];
      if(!step) return;
      e.preventDefault();
      const to=i+step;
      if(!squares[to]||Math.abs(to%6-i%6)>1) return;
      squares[to].focus();
      hover=to;
      paint();
    };
    b.onclick=e=>{if(e.detail===0) apply(i)};
    board.append(b);
    return b;
  });
  function hitTest(e) {
    const r=board.getBoundingClientRect();
    const x=Math.floor((e.clientX-r.left)*6/r.width),y=Math.floor((e.clientY-r.top)*6/r.height);
    return inside(x,y)?y*6+x:null;
  }
  function preview(i) {
    hover=i;
    if(pointer && designing() && i!==null) {
      if(selected==='select') pointer.area=rect(pointer.start,i);
      if(selected==='draw') {
        const a=pointer.last;
        const x=a%6,y=Math.floor(a/6),dx=i%6-x,dy=Math.floor(i/6)-y;
        const n=Math.max(Math.abs(dx),Math.abs(dy));
        for(let k=1;k<=n;k++) {
          const flag=bit(Math.round(x+dx*k/n)+6*Math.round(y+dy*k/n));
          pointer.draft=pointer.erase?pointer.draft&~flag:pointer.draft|flag;
        }
      }
      pointer.last=i;
    }
    paint();
  }
  board.onpointerdown=e=>{
    const i=hitTest(e);
    if(i===null||pointer||!e.isPrimary||e.button!==0||paused||won()||spent())return;
    e.preventDefault();
    board.setPointerCapture(e.pointerId);
    squares[i].focus({preventScroll:true});
    pointer={id:e.pointerId,start:i,last:i,draft:piece()^bit(i),erase:has(piece(),i)};
    preview(i);
  };
  board.onpointermove=e=>{
    if(pointer && e.pointerId!==pointer.id || !pointer && e.pointerType==='touch')return;
    const i=hitTest(e);
    if(i!==hover)preview(i);
  };
  board.onpointerleave=()=>{if(!pointer){hover=null;paint()}};
  function abort() {
    pointer=hover=null;
    if(mode!=='box') paint();
  }
  board.onlostpointercapture=e=>{
    if(e.target===board && pointer?.id===e.pointerId) abort();
  };
  board.onpointercancel=e=>{
    if(pointer?.id===e.pointerId) abort();
  };
  board.onpointerup=e=>{
    if(pointer?.id!==e.pointerId)return;
    const i=hitTest(e);
    if(i===null){abort();return}
    preview(i);
    const drag=pointer;
    hover=pointer=null;
    if(designing()&&selected==='select'&&drag.start!==i) {
      selection=drag.area;
      anchor=null;
      note='';
      render();
    } else if(designing()&&selected==='draw') change(drag.draft);
    else apply(i);
  };
  function paint() {
    const drawing=designing();
    const placing=drawing&&selected==='copy'&&hover!==null?paste(hover):null;
    const moving=drawing&&pointer&&selected==='draw';
    const draft=moving?pointer.draft:placing?.draft??piece();
    const area=drawing?(placing?.area||pointer?.area||selection):null;
    const test=!drawing&&!spent()&&!won()&&hover!==null?stamp(level,shape,hover):null;
    const previewMask=test?(test.mask??0n):(hint?.mask??0n);
    const pivot=hover??hint?.at;
    board.classList.toggle('fold',!drawing&&level.mirror);
    for(const i of cells) {
      const el=squares[i],cut=has(draft,i),target=!drawing&&has(level.target,i);
      const locked=!drawing&&has(level.pins,i);
      const state=locked?'pinned':drawing?(cut?'hole':'empty'):target?(cut?'match':'need'):cut?'extra':'empty';
      el.className=['cut',state,cut?'punched':'',area&&has(area.bits,i)?'area':'',
        has(previewMask,i)?'ghost':'',i===pivot?'pivot':'',i===hint?.at?'here':'',
        i===hover&&(test?.error||placing?.error)?'invalid':''].join(' ');
      el.tabIndex=i===focus?0:-1;
      el.setAttribute('aria-label',String.fromCharCode(65+i%6)+(1+Math.floor(i/6))+' · '+t(state)+(hint?.at===i?' · '+t('aim'):''));
      el.setAttribute('aria-pressed',String(cut));
    }
  }
  function pickTool(id) {
    selected=id;
    if(id==='draw') selection=null;
    anchor=null;note='';
    render();
  }
  function stampButton(id) {
    const b=button(id,()=>{
      shape=id;hint=null;note='';render();
    },'block', t('stamp')+' '+(level.shapes.indexOf(id)+1));
    const guide=node('span','guide');
    for(const [x,y] of patterns[id]) {
      const mark=node('i',x||y?'':'center');
      mark.style.gridArea=(y+2)+' / '+(x+2);
      guide.append(mark);
    }
    b.replaceChildren(guide);
    b.setAttribute('aria-keyshortcuts',String(level.shapes.indexOf(id)+1));
    b.setAttribute('aria-pressed',String(id===shape));
    b.disabled=won()||spent();
    return b;
  }
  function render() {
    const drawing=designing(), on=mode!=='box';
    document.body.dataset.mode=mode;
    document.querySelector('.bench').hidden=on;
    $('sound').hidden=on;
    $('pause').hidden=!on;
    $('atelier').hidden=!on;
    document.querySelectorAll('#modes [data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    if(!on)return;
    const old=document.activeElement.closest('#kit button')?.dataset.action;
    const finished=stars.filter(Boolean).length;
    $('friend').src=(drawing?'pen':level.art)+'.webp';
    $('series').textContent=drawing?t('silent'):custom?t('custom'):t('repair')+'  ·  '+String(index+1).padStart(2,'0')+' / 16';
    $('cardTitle').textContent=drawing?t('design'):custom?custom.name:t('ch'+Math.floor(index/4));
    $('library').replaceChildren(glyph('book'),node('span','',drawing?t('album')+' '+album.length:t('levels')+' '+finished+'/16'));
    $('library').onclick=()=>show(drawing?collection:directory);
    const tools=$('toolsRow'), actions=$('commands');
    const cursor=drawing?pos:run.pos,total=drawing?sketch.length:run.steps.length;
    const undo=tool('undo',()=>travel(-1),cursor===0);
    const redo=tool('redo',()=>travel(1),cursor===total-1);
    const stats=$('tally'), goal=$('goal'), badges=$('badges');
    const remaining=count(piece()^level.target);
    if(drawing) {
      const box=selection;
      goal.textContent=box?(box.r-box.l+1)+' × '+(box.d-box.u+1)+' · '+t('select'):t('sheet');
      stats.textContent=t('holes',{n:count(piece())});
      badges.textContent=t(selected);
      const pair=['draw','select'].map(id=>{
        const b=tool(id,()=>pickTool(id));
        b.setAttribute('aria-pressed',String(id===selected));
        return b;
      });
      tools.replaceChildren(...pair,...['fill','erase','invert','flip','copy'].map(id=>tool(id,()=>batch(id),id==='copy'&&!selection)));
      actions.replaceChildren(undo,redo,tool('blank',()=>{pickTool('draw');change(0n)},!piece()),tool('save',()=>show(()=>nameForm()),false,true));
    } else {
      goal.replaceChildren(node('span','legend need',t('need')),node('span','legend extra',t('extra')));
      stats.textContent=t('left',{n:remaining});
      badges.replaceChildren(node('strong','',t('steps',{n:cursor,m:level.par})),node('span','',run.helped?'☆':'★'),mini(level.target));
      tools.replaceChildren(...[...level.shapes].map(stampButton));
      const advance=won()?button('result',()=>show(finish),'press primary'):button('hint',giveHint,'press',t('hint'));
      advance.disabled=!won()&&spent();
      actions.replaceChildren(undo,redo,tool('retry',retry),advance);
    }
    const msg=drawing?selected==='draw'?'drawing':selected==='copy'?'pasting':anchor!==null?'other':selection?'batch':'selecting':
      won()?'done':spent()?'failed':level.mirror?level.pins?'both':'twin':level.pins?'bolts':index===0&&!custom?'straight':'rule';
    $('prompt').textContent=t(note||msg);
    $('prompt').classList.toggle('warn',!drawing&&!won()&&spent()||['edge','pinned','cancelled','back'].includes(note));
    $('atelier').classList.toggle('win',won());
    if(old) Array.from($('kit').querySelectorAll('button')).find(b=>b.dataset.action===old)?.focus({preventScroll:true});
    paint();
  }
  const body=$('padBody'), footer=$('padActions');
  function show(fn) {
    abort();
    modal=fn;
    body.replaceChildren();
    footer.replaceChildren();
    fn();
    if(!pad.open) pad.showModal();
    pad.scrollTop=0;
    (body.querySelector('input')||$('padClose')).focus({preventScroll:true});
  }
  function close() {
    modal=null;paused=false;
    pad.close();
  }
  pad.oncancel=e=>{e.preventDefault();close()};
  $('padClose').onclick=close;
  function title(text) { $('padTitle').textContent=text; }
  function pause() {
    if(mode==='box'||pad.open) return;
    paused=true;
    show(()=>{
      title(t('pause'));
      body.append(art('bird'));
      footer.append(button('resume',close,'primary'));
    });
  }
  $('pause').onclick=pause;
  $('help').addEventListener('click',e=>{
    if(mode==='box') return;
    e.stopImmediatePropagation();
    show(()=>{
      title(t(mode));
      body.append(art(designing()?'pen':'bird'));
      if(designing()) {
        const legend=node('div','toolKey');
        for(const id of ['draw','select','fill','erase','invert','flip','copy','blank']) {
          const label=node('span','',t(id));label.prepend(glyph(id));legend.append(label);
        }
        body.append(legend);
      }
      if(!designing()) {
        const legend=node('div','stampsKey');
        for(const [i,id] of [...level.shapes].entries()){
          const chip=node('span','sampleStamp',String(i+1));
          chip.append(stampButton(id).firstElementChild);
          legend.append(chip);
        }
        body.append(legend);
      }
      for(const id of designing()?['drawing','selecting','batch','pasting','archive']:['rule','rule2','bolts','twin','award'])
        body.append(node('p','',t(id)));
      footer.append(button('resume',close,'primary'));
    });
  },true);
  function directory() {
    title(t('levels')+' · ★ '+stars.filter(s=>s===2).length+'/16');
    for(let ch=0;ch<4;ch++) {
      const row=node('div','levelRow');
      const label=node('h3','chapter',t('ch'+ch));
      label.prepend(art(levels[ch*4].art));
      body.append(label,row);
      for(let j=0;j<4;j++){
        const n=ch*4+j;
        const mark=['','✓','★'][stars[n]];
        const b=button('card',()=>openLevel(n),'folio',String(n+1)+' '+mark);
        b.prepend(mini(levels[n].target));
        b.dataset.level=n;
        b.setAttribute('aria-pressed',String(!custom&&index===n));
        row.append(b);
      }
    }
    body.append(node('p','',t('award')));
  }
  function finish() {
    title(t('done'));
    const seal=node('div','seal',(run.helped?'✓':'★')+'  '+run.pos+' / '+level.par);
    const finishedArt=node('div','finishedArt');
    finishedArt.append(art(level.art),mini(level.target));
    body.append(finishedArt,seal,node('p','',t(run.helped?'award':'perfect')));
    footer.append(button('retry',retry));
    if(custom) {
      footer.append(button('again',()=>{pack=level.pack;budget=level.par;challenge(custom)},'primary'),button('design',()=>{close();switchMode('design')}));
    } else if(index===15) {
      body.append(node('p','',t('levels')+' · '+stars.filter(Boolean).length+'/16'));
      footer.append(button('levels',()=>show(directory),'primary'));
    } else footer.append(button('next',()=>openLevel(index+1),'primary'));
  }
  function nameForm(entry) {
    title(t(entry?'rename':'save'));
    const input=node('input');
    input.maxLength=32;
    input.setAttribute('aria-label',t('name'));
    input.placeholder=t('name');
    input.value=entry?entry.name:t('design')+' '+(album.length+1);
    const full=!entry&&album.length>=16;
    body.append(mini(entry?mask(entry.art):piece()));
    if(full) {
      body.append(node('p','',t('full')));
      footer.append(button('album',()=>show(collection)));
      return;
    }
    body.append(input);
    const ok=button('save',()=>{
      const name=input.value.trim();
      if(!name)return;
      if(entry) entry.name=name;
      else album.unshift({name,art:hex(piece()),star:false});
      save();
      render();
      show(collection);
    },'primary');
    input.oninput=()=>ok.disabled=!input.value.trim();
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)ok.click()};
    input.select();
    footer.append(ok);
  }
  function collection() {
    title(t('album')+' · '+album.length+'/16');
    if(!album.length) {
      body.append(art('pen'),node('p','',t('archive')));
    }
    if(window.BooplandFeed) body.append(node('p','',window.BooplandFeed.saveNote));
    const list=node('div','list');
    for(const entry of [...album].sort((a,b)=>Number(b.star)-Number(a.star))) {
      const item=node('div','saved');
      const b=button('compare',()=>{compareTo=null;show(()=>compare(entry))},'version',entry.name);
      b.replaceChildren(mini(mask(entry.art)),node('strong','',entry.name),node('small','',t('compare')+' ›'));
      const pin=tool('pin',()=>{entry.star=!entry.star;save();show(collection)});
      pin.setAttribute('aria-pressed',String(entry.star));
      item.append(b,pin);
      list.append(item);
    }
    body.append(list);
    if(album.length<16) footer.append(button('save',()=>show(()=>nameForm()),'primary'));
  }
  function compare(entry) {
    title(entry.name);
    const pair=node('div','pair');
    const base=compareTo?mask(compareTo.art):piece();
    const diff=base^mask(entry.art);
    const select=node('select');
    select.setAttribute('aria-label',t('compare'));
    select.add(new Option(t('draft'),'-1'));
    album.forEach((x,i)=>{if(x!==entry)select.add(new Option(x.name,i,false,compareTo===x))});
    select.onchange=()=>{
      compareTo=album[select.value]||null;
      show(()=>compare(entry));
    };
    pair.append(node('strong','',entry.name),select,mini(mask(entry.art),diff),mini(base,diff));
    body.append(pair,node('p','',t('diff',{n:count(diff)})));
    const menu=node('div','manage');
    menu.append(button('rename',()=>show(()=>nameForm(entry))),button('delete',()=>show(()=>{
      title(t('delete'));
      body.append(node('p','',t('remove',{name:entry.name})));
      footer.append(button('album',()=>show(collection)),button('delete',()=>{
        album.splice(album.indexOf(entry),1);save();render();show(collection);
      },'primary'));
    })));
    body.append(menu);
    const rules=node('div','customRules');
    const presets=node('select'), steps=node('select');
    presets.id='stampPack';steps.id='stampBudget';
    packs.forEach(([key],i)=>presets.add(new Option(t(key),i,false,i===pack)));
    for(let n=3;n<=6;n++) steps.add(new Option(String(n),n,false,n===budget));
    presets.onchange=()=>{pack=Number(presets.value);};
    steps.onchange=()=>{budget=Number(steps.value);};
    const set=node('label','',t('stamp')), limit=node('label','',t('moves'));
    set.append(presets);limit.append(steps);
    rules.append(set,limit);body.append(rules);
    footer.append(button('album',()=>show(collection)),button('custom',()=>challenge(entry)),button('load',()=>{
      close();pickTool('draw');change(mask(entry.art));
    },'primary'));
  }
  function challenge(entry) {
    const card=personal(mask(entry.art),pack,budget);
    card.start=scramble(card);
    custom=entry;
    run=fresh(card);
    level=card;
    close();
    switchMode('repair');
  }
  document.addEventListener('keydown',e=>{
    if(mode==='box'||pad.open||e.repeat)return;
    const k=e.key.toLowerCase();
    if(!e.altKey&&(e.ctrlKey||e.metaKey)&&['y','z'].includes(k)) {
      e.preventDefault();
      travel(k==='y'||e.shiftKey?1:-1);
    } else if(!designing() && /^[1-4]$/.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const choice=$('toolsRow').children[Number(e.key)-1];
      choice?.click();
    } else if(e.key==='Escape') {
      e.preventDefault();
      if(pointer) abort();
      else if(designing()&&selected!=='draw') pickTool('draw');
      else pause();
    }
  });
  window.addEventListener('boopland:languagechange',()=>{
    render();
    if(modal) {
      const draft=body.querySelector('input')?.value;
      show(modal);
      if(draft!==undefined&&body.querySelector('input'))body.querySelector('input').value=draft;
    }
  });
  window.addEventListener('blur',abort);
  window.addEventListener('pagehide',abort);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  const right=node('div','rightColumn');
  $('atelier').append(right);
  right.append(document.querySelector('.cardInfo'),$('kit'));
  save();
  render();
})();
