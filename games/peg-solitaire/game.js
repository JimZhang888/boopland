(() => {
  'use strict';
  const {boards,order,coordinate,won,legal,stats,remaining,search,gold,step}=PegPuzzles;
  const book=PegBook, $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t('peg.'+key,values);
  const pad=n=>String(n).padStart(2,'0');
  const stage=$('board'), holes=$('holes'), shell=document.querySelector('.shell');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const spacing=44, position=cell=>[cell.col*spacing,cell.row*spacing];
  const slot=m=>m.from.name, dest=m=>m.to.name;
  const movesFor=s=>board.jumps.filter(m=>legal(s,m));
  const chapters=order.length/12;
  const dateText=d=>new Date(d*86400000).toISOString().slice(5,10).replace('-','.');
  const at=(list,n)=>list.slice(0,n).reduce(step,board.initial);
  let id,board,state,path,cursor,assisted,focusId,selected,feedback,suggest,mark,rewind;
  let gesture,timer,chapter=0,filmIndex=0;
  const active=()=>path.slice(0,cursor);
  const isDaily=()=>id.startsWith('D');
  const level=()=>isDaily()?-1:order.indexOf(+id.slice(1));
  const title=i=>i<5?t('l'+i):i<8?t('challenge',{n:i-4}):t('c'+Math.floor(order.indexOf(i)/12));
  const say=(key,values={})=>feedback={key,values};

  function outline(widths) {
    const rows = widths.map((w, r) => ({ w, r })).filter(row => row.w);
    const right = [], left = [];
    for (const { w, r } of rows) {
      const x = 3 * spacing, y = r * spacing;
      for (const [points, sign] of [[right, 1], [left, -1]]) {
        const edge = x + sign * w * spacing / 2;
        points.push([edge, y - spacing / 2], [edge, y + spacing / 2]);
      }
    }
    const full = right.concat(left.reverse());
    const corners = full.filter((p,i) => !(p[0] === full[(i+1)%full.length][0] && p[1] === full[(i+1)%full.length][1]));
    const points = corners.filter((p,i) => {
      const a = corners[(i + corners.length-1) % corners.length], b = corners[(i+1) % corners.length];
      return (a[0]-p[0]) * (b[1]-p[1]) !== (b[0]-p[0]) * (a[1]-p[1]);
    });
    const near = (p,q) => [p[0]+Math.sign(q[0]-p[0])*6,p[1]+Math.sign(q[1]-p[1])*6];
    return points.map((p,i) => {
      const a=near(p,points[(i+points.length-1)%points.length]), b=near(p,points[(i+1)%points.length]);
      return (i ? 'L' : 'M') + a + 'Q' + p + ' ' + b;
    }).join('')+'Z';
  }

  function drawBoard(){
    const first=board.cells[0].row,low=first*spacing-41,size=(6-2*first)*spacing+74;
    stage.setAttribute('viewBox',[low,low,size,size].join(' '));
    const shape=outline(board.widths);
    let axes='',grain='';
    for(let i=first;i<=6-first;i++){
      axes+='<text x="'+(i*spacing)+'" y="'+(low+13)+'">'+String.fromCharCode(65+i)+'</text>'+
        '<text x="'+(low+9)+'" y="'+(i*spacing+4)+'">'+(i+1)+'</text>';
    }
    for(let i=0;i<64;i++){
      const y=-19+i*4.9;
      grain+='<path d="M-26 '+y+' q'+(41+i%4*16)+' '+(Math.sin(i*.15)*11)+' 168 0t150 0" stroke-width="'+(.4+i%3*.35)+'" opacity="'+(.16+i%4*.05)+'"/>';
    }
    $('geometry').innerHTML=
      '<g class="axes" aria-hidden="true" text-anchor="middle" fill="#73634d" font-family="Georgia,serif" font-size="11" font-style="italic">'+axes+'</g>'+
      '<defs><clipPath id="cut"><path d="'+shape+'"/></clipPath></defs>'+
      '<path d="'+shape+'" transform="translate(.6 5)" fill="#be8046" stroke="#9c5e2a" stroke-width="1.35"/>'+
      '<path d="'+shape+'" transform="translate(.6 5)" fill="url(#hatch)"/>'+
      '<path d="'+shape+'" fill="url(#amber)" stroke="#ad6d30" stroke-width="1.35"/>'+
      '<g clip-path="url(#cut)"><path d="'+shape+'" fill="url(#wood-block)" opacity=".48"/>'+
      '<g fill="none" stroke="#bd712f" opacity=".38">'+grain+'</g>'+
      '<path d="'+shape+'" fill="none" stroke="#fff0bf" stroke-width="5" opacity=".65"/></g>'+
      '<path d="'+shape+'" fill="none" stroke="#b47736" stroke-width=".85"/>';
    holes.innerHTML=board.cells.map(c=>{
      const [x,y]=position(c);
      return '<g class="hole" data-cell="'+c.name+'" role="button" transform="translate('+x+' '+y+')">'+
        '<rect class="touch" x="-22" y="-22" width="44" height="44" fill="transparent"/><use href="#well"/>'+
        '<g class="piece"><use href="#pea" transform="rotate('+((c.row*17+c.col*13)%29-14)+')"/></g>'+
        (c===board.goal?'<circle r="19" fill="none" stroke="#a24725" stroke-width="1.8"/><use class="star" href="#star"/>':'')+
        '<circle class="selection-ring" r="18.7"/><circle class="target-ring" r="14"/>'+
        '<circle class="pip" r="4.3" fill="#476233" stroke="#fff7dd" stroke-width="1.3"/>'+
        '<rect class="focus-ring" x="-21" y="-21" width="42" height="42" rx="7"/></g>';
    }).join('');
  }

  function arrow(move){
    if(!move)return '';
    const [x,y]=position(move.from),[u,v]=position(move.to);
    const dx=(u-x)/88,dy=(v-y)/88,ox=dy?-1:0,oy=dx?-1:0;
    const a=[x+dx*12+ox*12,y+dy*12+oy*12],b=[u-dx*12+ox*10,v-dy*12+oy*10];
    const d='M'+a+' Q'+[(x+u)/2+ox*36,(y+v)/2+oy*36]+' '+b;
    return '<path d="'+d+'" stroke="#fff5d7" opacity=".82" stroke-width="4.4" fill="none"/>'+
      '<path d="'+d+'" stroke="#435932" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-dasharray="4 4" marker-end="url(#tip)"/>';
  }
  function paint(s,source){
    const moves=movesFor(s);
    for(const el of holes.children){
      const name=el.dataset.cell,c=board.byName.get(name),occupied=Boolean(s&c.bit);
      const target=moves.some(m=>slot(m)===source&&dest(m)===name);
      const protectedPea=gold(s)===c.bit;
      if(board.escort)el.querySelector('.piece use').setAttribute('href',protectedPea?'#sunPea':'#pea');
      el.classList.toggle('occupied',occupied);
      el.classList.toggle('selected',name===source);
      el.classList.toggle('target',target);
      el.classList.toggle('marked',mark?.includes(name)??false);
      el.setAttribute('tabindex',name===focusId?'0':'-1');
      el.setAttribute('aria-pressed',String(name===source));
      el.setAttribute('aria-label',t(target?'target':occupied?'seed':'empty',{at:name})+(protectedPea?' · '+t('guard'):'')+(c===board.goal?' ★ '+t('finish',{at:name}):''));
    }
  }
  function render(){
    const done=won(board,state),stuck=!done&&!movesFor(state).length,number=level()+1;
    const current=stats(active()),p=book.page(id),record=book.decode(board,p.best?.line,true);
    const daily=isDaily(),day=book.today();
    shell.dataset.state=done?'won':stuck?'stuck':'playing';
    document.querySelector('.plate').dataset.state=shell.dataset.state;
    shell.dataset.mood=done?'won':stuck?'stuck':suggest||mark?'idea':selected?'look':'';
    $('smile').setAttribute('d',stuck?'M49 66q4-6 8 0':'M49 63q4 6 8 0');
    $('count').textContent=pad(remaining(state));
    $('steps').textContent=pad(cursor);
    $('turns').textContent=pad(current.turns);
    $('index').textContent=daily?dateText(+id.slice(1)):pad(number)+' / '+boards.length;
    $('levelName').textContent=daily?t('daily'):title(+id.slice(1));
    $('goal').textContent=board.escort?t('escort',{at:board.goal.name}):board.goal?'★ '+t('finish',{at:board.goal.name}):t('goal');
    $('goal').classList.toggle('special',!!board.goal);
    $('par').textContent=t('par',{n:board.par});
    $('best').textContent=t('best',{n:record?stats(record).turns+(p.gold?' ★':''):!daily&&book.solved.has(+id.slice(1))?'✓':'—'});
    $('total').textContent=book.solved.size+'/'+boards.length;
    $('dailyLabel').textContent=t('daily')+(book.page('D'+day).best?' ✓':'');
    $('daily').setAttribute('aria-pressed',String(id==='D'+day));
    $('hint').disabled=!!timer;
    $('undo').disabled=!cursor;
    $('redo').disabled=cursor===path.length;
    $('actionLabel').textContent=done?t(daily||number===boards.length?'levels':'next'):stuck?t('retry'):rewind?t('rewind',{n:rewind}):mark&&suggest?t('show'):suggest?t('again'):t('hint');
    $('actionIcon').setAttribute('href',done||suggest&&!mark?'#i-next':stuck?'#i-reset':rewind?'#i-undo':'#i-hint');
    $('message').textContent=done?(p.gold&&!assisted&&current.turns<=board.par?'★ ':'')+t('won',{n:cursor})+' '+t('longest',{n:current.longest}):
      stuck?(remaining(state)===1?t('miss',{at:board.goal.name}):t('stuck',{n:remaining(state)})):t(feedback.key,feedback.values);
    paint(state,selected);
    const teach=id==='L0'&&!cursor&&!selected&&!suggest&&!mark&&!book.solved.has(0)&&feedback.key==='ready';
    $('instruction').innerHTML=arrow(teach?board.route[0]:!mark?suggest:null);
  }

  function save(){
    Object.assign(book.page(id),{line:book.encode(path),cursor,help:assisted});
    book.persist(id);
  }
  function clear(){
    clearTimeout(timer);timer=0;
    suggest=mark=selected=null;rewind=0;
    $('fx').replaceChildren();
  }
  function load(key,reset=false){
    clear();
    id=key;board=book.boardFor(id);
    const page=reset?book.page(id):book.resume(id);
    path=reset?[]:book.decode(board,page.line);
    cursor=reset?0:page.cursor;
    assisted=reset?false:page.help;
    state=at(path,cursor);
    focusId=cursor?dest(path[cursor-1]):board.route[0].from.name;
    if(!isDaily())chapter=Math.floor(level()/12);
    say(board.escort?'tip10':cursor?'resume':'ready');
    drawBoard();render();save();
  }
  function animateMove(m){
    if(reduced.matches)return;
    const [x,y]=position(m.from),[u,v]=position(m.to),[cx,cy]=position(m.over);
    const group=document.createElementNS(stage.namespaceURI,'g');
    group.innerHTML='<use href="#'+(gold(state)===m.to.bit?'sunPea':'pea')+'"/><g transform="translate('+cx+' '+cy+')"><use href="#pea"/></g>';
    $('fx').append(group);
    const fly=group.firstChild, eaten=group.lastChild.firstChild;
    const landing=holes.querySelector('[data-cell="'+dest(m)+'"] .piece');
    const frame=(a,b,k)=>({transform:'translate('+a+'px,'+b+'px) scale('+k+')'});
    if(won(board,state)){
      const petals=document.createElementNS(stage.namespaceURI,'g');
      petals.setAttribute('transform','translate('+[u,v]+')');
      petals.innerHTML=Array.from({length:8},(_,i)=>'<g transform="rotate('+i*45+')"><path d="M-1 -18 Q-5 -27 0 -31 Q5 -26 1 -18Z" fill="'+(i%2?'#b47c31':'#84994a')+'"/></g>').join('');
      $('fx').append(petals);
      for(const petal of petals.children){
        const out=petal.firstChild.animate([{opacity:0},{opacity:.9,offset:.2},{opacity:0,transform:'translateY(-18px)'}],{duration:560,delay:185,fill:'both'});
        out.onfinish=()=>petal.remove();
      }
    }
    const flight=fly.animate([frame(x,y,1),frame(cx+(y===v?0:-11),cy-(y===v?15:0),1.15),frame(u,v,1)],{duration:200,easing:'ease-in-out'});
    eaten.animate([{opacity:1},{opacity:0,transform:'scale(.25) translateY(8px)'}],{duration:170,fill:'forwards'});
    landing.animate([{opacity:0},{opacity:0,offset:.78},{opacity:1}],200);
    flight.onfinish=()=>group.remove();
  }
  function play(sequence){
    clear();
    path.length=cursor;
    for(const m of sequence){
      if(!legal(state,m))break;
      state=step(state,m);path.push(m);cursor++;
    }
    const last=path[cursor-1],chain=stats(path).chain;
    focusId=dest(last);
    if(movesFor(state).some(m=>slot(m)===focusId))selected=focusId;
    if(won(board,state))book.finish(id,board,path,assisted);
    say(selected?'continue':chain>1?'chain':'moved',{a:slot(last),b:focusId,n:chain});
    render();save();animateMove(last);
  }
  function seek(n){
    if(n<0||n>path.length)return;
    clear();
    cursor=n;state=at(path,n);
    focusId=cursor?dest(path[cursor-1]):board.route[0].from.name;
    if(cursor&&movesFor(state).some(m=>slot(m)===focusId))selected=focusId;
    say('position',{n:cursor});render();save();
  }
  function choose(name){
    const moves=movesFor(state);
    if(!moves.length)return;
    if(suggest&&slot(suggest)===name){
      selected=name;focusId=name;
      say(mark?'selected':'suggested',{at:name,a:name,m:suggest.over.name,b:dest(suggest)});
      render();return;
    }
    const old=selected;
    const landing=moves.filter(m=>dest(m)===name);
    const chosen=landing.find(m=>slot(m)===old)||(!old&&landing.length===1?landing[0]:null);
    if(chosen){play([chosen]);return;}
    clear();focusId=name;
    if(board.byName.get(name).bit&state){
      selected=name;
      const can=moves.some(m=>slot(m)===name);
      const attempted=old&&board.codes.has(old+name);
      say(attempted?'occupied':can?'selected':'still',{at:name});
    } else if(old){
      const m=board.codes.get(old+name);
      selected=old;say(m&&gold(state)===m.over.bit?'guard':'invalid');
    } else if(landing.length>1){
      mark=landing.map(slot);say('pick');
    } else say(board.escort?'tip10':'ready');
    render();
  }

  function hint(){
    if(won(board,state)){
      if(isDaily()||level()===order.length-1)return openPicker();
      return load('L'+order[level()+1]);
    }
    if(!movesFor(state).length)return load(id,true);
    if(rewind){seek(cursor-rewind);return;}
    if(suggest&&!mark)return play([suggest]);
    if(suggest){
      mark=null;focusId=selected=slot(suggest);
      say('suggested',{a:selected,m:suggest.over.name,b:dest(suggest)});
      render();return;
    }
    clear();assisted=true;save();
    function show(move){
      timer=0;
      if(move){
        suggest=move;mark=[slot(move)];focusId=slot(move);
        say('clue',{at:focusId});
      }else{
        rewind=1;
        while(rewind<cursor&&!board.known.has(at(path,cursor-rewind)))rewind++;
        say('backtrack',{n:rewind});
      }
      render();
    }
    if(board.known.has(state))return show(board.known.get(state));
    const finder=search(board,state);
    function slice(){
      const until=performance.now()+7;
      do{
        const result=finder.next();
        if(result.done)return show(result.value);
      }while(performance.now()<until);
      timer=setTimeout(slice,0);
    }
    say('searching');timer=setTimeout(slice,0);render();
  }

  // Preview a sweep without committing until pointerup. Returning to the
  // preceding hole retracts a segment. Cancellation leaves history untouched.
  const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
  function cancel(){
    if(!gesture)return;
    const g=gesture;
    gesture=null;
    if(stage.hasPointerCapture(g.pointer))stage.releasePointerCapture(g.pointer);
    if(g.drag)render();
  }
  // The board handles taps directly. Prevent a rapid sweep being interpreted
  // as a browser fling that swallows the next control tap.
  holes.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();},{passive:false});
  holes.addEventListener('pointerdown',e=>{
    if(e.button||!e.isPrimary||gesture||!movesFor(state).length)return;
    const cell=e.target.closest('[data-cell]');
    if(!cell)return;
    const name=cell.dataset.cell;
    gesture={pointer:e.pointerId,start:point(e),name,s:state,trace:[],drag:false};
    stage.setPointerCapture(e.pointerId);
  });
  function track(e){
    const g=gesture;
    if(!g||g.pointer!==e.pointerId)return;
    const p=point(e);
    if(!g.drag&&Math.hypot(p.x-g.start.x,p.y-g.start.y)<11)return;
    if(!g.drag){
      g.drag=true;
      if(!(board.byName.get(g.name).bit&state))return;
      clear();
    }
    if(!(board.byName.get(g.name).bit&state))return;
    const last=g.trace.at(-1),name=last?dest(last):g.name;
    const near=c=>Math.hypot(p.x-44*c.col,p.y-44*c.row)<22;
    const m=movesFor(g.s).find(m=>slot(m)===name&&near(m.to));
    if(m){g.trace.push(m);g.s=step(g.s,m);}
    else if(last&&near(last.from)){g.trace.pop();g.s=step(g.s,last);}
    const from=g.trace.length?dest(g.trace.at(-1)):g.name;
    paint(g.s,from);
    $('instruction').innerHTML=g.trace.map(arrow).join('');
    $('message').textContent=g.trace.length?t('release',{n:g.trace.length}):t('selected',{at:from});
  }
  stage.addEventListener('pointermove',track);
  stage.addEventListener('pointerup',e=>{
    if(gesture?.pointer!==e.pointerId)return;
    track(e);
    const g=gesture,p=point(e);
    gesture=null;
    if(!g.drag){choose(g.name);return;}
    const last=g.trace.at(-1),c=last?last.to:board.byName.get(g.name);
    const dx=p.x-c.col*44,dy=p.y-c.row*44;
    if(last&&Math.hypot(dx,dy)<37)return play(g.trace);
    // A short, axial flick works even if the thumb only reaches the neighbour.
    if(!last){
      const move=movesFor(state).find(m=>{
        if(slot(m)!==g.name)return false;
        const x=(m.to.col-c.col)/2,y=(m.to.row-c.row)/2,dot=dx*x+dy*y;
        return dot>=24&&dot<68&&Math.abs(dx*y-dy*x)<Math.min(22,dot*.48);
      });
      if(move)return play([move]);
    }
    say('cancel');render();
  });
  // A secondary finger can lose capture on a hole during a jump.
  stage.addEventListener('lostpointercapture',e=>{
    if(e.target===stage&&gesture?.pointer===e.pointerId)cancel();
  });
  stage.addEventListener('pointercancel',e=>{
    if(gesture?.pointer===e.pointerId)cancel();
  });
  window.addEventListener('resize',cancel);
  holes.addEventListener('click',e=>{
    const node=e.target.closest('[data-cell]');
    if(node&&!e.detail)choose(node.dataset.cell);
  });
  holes.addEventListener('keydown',e=>{
    const hole=e.target.closest('[data-cell]');
    if(!hole||gesture||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();if(!e.repeat)choose(hole.dataset.cell);return;
    }
    const delta=({ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]})[e.key];
    if(!delta)return;
    e.preventDefault();
    const c=board.byName.get(hole.dataset.cell);
    const next=coordinate(c.row+delta[0],c.col+delta[1]);
    if(board.byName.has(next)){
      focusId=next;
      for(const el of holes.children)el.tabIndex=el.dataset.cell===next?0:-1;
      holes.querySelector('[data-cell="'+next+'"]').focus();
    }
  });
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||gesture)return;
    if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
      e.preventDefault();seek(cursor+(e.shiftKey||e.key.toLowerCase()==='y'?1:-1));
    }else if(e.key==='Escape'){clear();say('ready');render();}
  });

  function picker(){
    const ch=$('chap');
    ch.replaceChildren();
    for(let i=0;i<chapters;i++){
      const count=order.slice(i*12,i*12+12).filter(k=>book.solved.has(k)).length;
      ch.add(new Option(pad(i+1)+' · '+t('c'+i)+'   '+count+'/12',i));
    }
    ch.value=String(chapter);
    $('chapterTip').textContent=t('tip'+chapter);
    const levels=$('levels');
    levels.replaceChildren();
    order.slice(chapter*12,chapter*12+12).forEach((i,j)=>{
      const b=boards[i],btn=document.createElement('button'),num=chapter*12+j+1;
      btn.type='button';btn.className='level';
      btn.dataset.level=i;btn.dataset.number=num;
      const dots=b.cells.map(c=>'<circle cx="'+(c.col*6)+'" cy="'+(c.row*6)+'" r="'+(b.initial&c.bit?2.65:1.75)+'" fill="'+(gold(b.initial)===c.bit?'#c45e1e':b.initial&c.bit?'#708245':'#d9c6a6')+'"/>').join('');
      const star=b.goal?'<use href="#star" transform="translate('+[b.goal.col*6,b.goal.row*6]+') scale(.45)"/>':'';
      const p=book.page('L'+i);
      const stamp=p.gold?'★':book.solved.has(i)?'✓':p.cursor?'…':'';
      btn.classList.toggle('done',book.solved.has(i));
      btn.innerHTML='<small>'+pad(num)+'</small><svg viewBox="-5 -5 46 46" aria-hidden="true">'+dots+star+'</svg><b>'+stamp+'</b>';
      btn.setAttribute('aria-pressed',String(id==='L'+i));
      btn.title=pad(num)+' · '+title(i)+' · '+t('length',{n:b.route.length})+(b.goal?' · '+t('finish',{at:b.goal.name}):'')+(book.solved.has(i)?' · '+t('done'):'');
      btn.setAttribute('aria-label',btn.title);
      btn.onclick=()=>{$('picker').close();load('L'+i);};
      levels.append(btn);
    });
  }
  function openPicker(){picker();$('picker').showModal();}
  function journal(){
    const p=book.page(id),line=book.decode(board,p.best?.line,true);
    $('storage').hidden=book.available;
    $('summary').textContent=line?t('best',{n:stats(line).turns})+' · '+t('longest',{n:stats(line).longest})+' · '+t(p.best.help?'assisted':'clean'):t('noFilm');
    $('film').hidden=!line;
    if(line){
      const s=at(line,filmIndex),m=line[filmIndex];
      $('preview').innerHTML=board.cells.map(c=>'<use href="#'+(gold(s)===c.bit?'sunPea':s&c.bit?'pea':'well')+'" x="'+(44*c.col)+'" y="'+(44*c.row)+'"/>').join('')+
        (board.goal?'<use href="#star" x="'+44*board.goal.col+'" y="'+44*board.goal.row+'"/>':'')+arrow(m);
      $('moveText').textContent=filmIndex+' / '+line.length+(m?' · '+slot(m)+' → '+dest(m):' ✓');
      $('before').disabled=filmIndex===0;$('after').disabled=!m;
    }
    $('week').innerHTML=Array.from({length:7},(_,i)=>{
      const day=book.today()-6+i,p=book.page('D'+day);
      return '<span>'+dateText(day).slice(-2)+'<b>'+(p.gold?'★':p.best?'✓':'·')+'</b></span>';
    }).join('');
  }
  for(const b of document.querySelectorAll('.close,.closeText')){
    if(b.classList.contains('close')){
      b.innerHTML='<svg class="icon" aria-hidden="true"><use href="#i-close"/></svg>';
      b.dataset.i18nLabel='peg.close';
    }
    b.onclick=()=>b.closest('dialog').close();
  }
  BooplandI18n.apply();
  $('album').onclick=openPicker;
  $('chap').onchange=()=>{chapter=+$('chap').value;picker();};
  $('prev').onclick=()=>{chapter=(chapter+chapters-1)%chapters;picker();};
  $('next').onclick=()=>{chapter=(chapter+1)%chapters;picker();};
  $('daily').onclick=()=>load('D'+book.today());
  $('records').onclick=()=>{filmIndex=0;journal();$('journal').showModal();};
  $('before').onclick=()=>{filmIndex--;journal();};
  $('after').onclick=()=>{filmIndex++;journal();};
  $('hint').onclick=hint;
  $('undo').onclick=()=>seek(cursor-1);
  $('redo').onclick=()=>seek(cursor+1);
  $('restart').onclick=()=>load(id,true);
  $('help').onclick=()=>$('rules').showModal();
  if (window.BooplandFeed) {
    const notes=[...document.querySelectorAll('[data-i18n="peg.medals"]')].map(item=>{
      const note=document.createElement('p');
      item.after(note);
      return note;
    });
    const labelSession=()=>notes.forEach(note=>{note.textContent=window.BooplandFeed.saveNote;});
    labelSession();
    window.addEventListener('boopland:languagechange',labelSession);
  }
  function pause(){
    cancel();
    if(timer){clear();say('resume');render();}
    if(!document.querySelector('dialog[open]'))$('paused').showModal();
  }
  $('pause').onclick=pause;
  $('paused').onclose=()=>render();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(cursor&&!won(board,state))pause();else cancel();}
    else render();
  });
  window.addEventListener('pagehide',()=>{cancel();if(!book.available)save();});
  window.addEventListener('boopland:languagechange',()=>{
    cancel();render();
    if($('picker').open)picker();
    if($('journal').open)journal();
  });
  load(window.BooplandFeed ? 'L'+order[window.BooplandFeed.pick(order.length)] : book.active);
})();