(() => {
  'use strict';
  const $ = s => document.querySelector(s), t = BooplandI18n.t;
  const R=PuffRules, A=PuffArt, game=$('#game'), c=game.getContext('2d');
  const dialog=$('dialog'), panel=$('#panel'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.puff-pops.v1';
  document.documentElement.style.setProperty('--grain','url('+A.paper()+')');
  if(!window.BooplandProgress)return;
  const book=window.BooplandFeed?.storage ?? window.BooplandProgress();
  const read=()=>{try{return JSON.parse(book.getItem(key))}catch{return null}};
  let data=read(),unsaved=false;
  if (!Array.isArray(data?.best)||!Array.isArray(data?.plays)||!Number.isInteger(data.id)||data.id<0||data.id>48) {
    data={best:[],plays:[],id:0,sound:true};
  }
  if(!Array.isArray(data.finished))data.finished=[];
  function readBoards(){
    const other=read();
    if(!other||!Array.isArray(other.best)||!Array.isArray(other.plays))return;
    for(let i=0;i<=48;i++){
      const score=other.best[i];
      if(Number.isSafeInteger(score)&&score>0)data.best[i]=Math.max(data.best[i]||0,score);
      // A random board and its moves must always come from the same session.
      if(i===data.id||unsaved)continue;
      if(Array.isArray(other.plays[i])){
        data.plays[i]=other.plays[i];
        data.finished[i]=other.finished?.[i]===true;
        if(i===48)data.random=other.random;
      }
    }
  }
  function save(setting){
    readBoards();
    data.finished[data.id]=finished;
    try{book.setItem(key,JSON.stringify(data),setting);unsaved=false}catch{unsaved=true}
  }
  let board,options,score,largest,level,cols,rows,undoStack;
  let hover,press,hint,focus,transition,errorCell,effect,finished,mode,page;
  let joined, note, noteTimer, size, width, height, clock=performance.now(), frame;
  const free=()=>data.id===48;
  const cleared=()=>data.best.slice(0,48).filter(Boolean).length;
  const label=()=>free()?t('free'):t('level',{n:data.id+1});
  const stars=(points,level)=>points?1+(points>=level[1])+(points>=level[2]):0;
  const current=()=>data.plays[data.id];
  const group=id=>options.find(g=>g.includes(id));
  const now=()=>performance.now();
  const kind=(id,b=board)=>b[Math.floor(id/10)]?.[id%10];
  const clamp=n=>Math.max(0,Math.min(1,n));
  const center=id=>[(Math.floor(id/10)+.76)*size,height-(id%10+.76)*size];
  let audio;
  function tones(notes){
    if (!data.sound||document.hidden) return;
    try {
      audio??=new AudioContext();
      if (audio.state==='suspended') audio.resume();
      notes.forEach((hz,i)=>{
        const osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+i*.065;
        osc.frequency.setValueAtTime(hz,at);
        osc.frequency.exponentialRampToValueAtTime(hz*1.25,at+.055);
        gain.gain.setValueAtTime(.0001,at);
        gain.gain.exponentialRampToValueAtTime(.055,at+.009);
        gain.gain.exponentialRampToValueAtTime(.0001,at+.18);
        osc.connect(gain).connect(audio.destination);
        osc.start(at);osc.stop(at+.2);
      });
    } catch {}
  }
  function status(msg='',delay=0){
    clearTimeout(noteTimer);
    note=msg;
    renderNote();
    if(delay)noteTimer=setTimeout(()=>status(),delay);
  }
  function renderNote(){
    let msg=note;
    if(!msg){
      if(finished)msg=board.length?'stuck':'win';
      else if(joined)msg='joined';
      else if(data.id===0&&!current().length)msg='tap';
      else if(data.id===0&&current().length===1)msg='bigger';
      else if(data.id===1&&!current().length)msg='plan';
      else msg=current().length%3===0?'hold':current().length%3===1?'bigger':'plan';
    }
    if(press?.target){
      $('#note').textContent='+'+press.cells.length**2+'  →  +'+press.target.length**2;
      return;
    }
    const n=joined?.cells.length||0;
    $('#note').textContent=t(msg,{n,p:n*n});
  }
  function artCanvas(w,h,paint){
    const el=document.createElement('canvas');
    el.width=w*2;el.height=h*2;el.style.width=w+'px';el.style.maxWidth='100%';
    const ctx=el.getContext('2d');ctx.scale(2,2);ctx.lineCap=ctx.lineJoin='round';
    paint(ctx);return el;
  }
  function hud(){
    $('#levels span').textContent=label();
    $('#levels').setAttribute('aria-label',t('levels')+' · '+label());
    $('#score').textContent=score;
    $('#undo').disabled=!undoStack.length;
    $('#hint').disabled=finished;
    $('#sound use').setAttribute('href',data.sound?'#i-sound':'#i-mute');
    $('#sound').setAttribute('aria-pressed',String(data.sound));
    $('#random span').textContent=t(free()?'new':'free');
    $('#goals').replaceChildren(...[t('clear'),level[1],level[2]].map((goal,i)=>{
      const div=document.createElement('div');
      const hit=i===0?!board.length:score>=goal;
      const star=artCanvas(28,28,ctx=>A.star(ctx,14,14,12,hit));
      star.style.width='';
      div.append(star,goal);
      return div;
    }));
    renderNote();
  }
  function resize(){
    const box=$('.stage').getBoundingClientRect();
    const unit=Math.min(box.width/(cols+.52),box.height/(rows+.52),Math.min(710,innerWidth*.94)/(cols+.52));
    size=unit;width=unit*(cols+.52);height=unit*(rows+.52);
    $('.stage').style.setProperty('--decor',Math.min(1,Math.max(0,(box.height-height-14)/230)));
    const cloth=$('.cloth');
    cloth.style.width=width+'px';cloth.style.height=height+'px';
    const dpr=Math.min(3,devicePixelRatio||1);
    game.width=Math.round(width*dpr);game.height=Math.round(height*dpr);
    c.setTransform(game.width/width,0,0,game.height/height,0,0);
    c.lineCap=c.lineJoin='round';
    if(press?.preview)status();
    press=hover=null;draw(now());
  }
  function resetInput(){
    hover=press=hint=focus=transition=errorCell=effect=joined=null;
    status();
  }
  function step(cells,moves){
    undoStack.push({board,score,largest});
    current().push(cells[0]);
    score+=cells.length**2;
    largest=Math.max(largest,cells.length);
    board=R.remove(board,cells,moves);
    options=R.groups(board);
  }
  function load(id,reset=false){
    hide();
    data.id=id;
    if (free()&&(!Array.isArray(data.random)||!/^([0-2]{1,6}\.){5}[0-2]{1,6}$/.test(data.random[0]))) data.random=R.shuffle();
    level=free()?data.random:PuffLevels[id];
    board=level[0].split('.');cols=board.length;rows=Math.max(...board.map(c=>c.length));
    options=R.groups(board);
    undoStack=[];score=largest=0;
    const replay=reset?null:current();
    data.plays[id]=[];
    if(Array.isArray(replay))for(const move of replay){
      const cells=group(move);
      if(!cells||cells.length<2)break;
      step(cells);
    }
    finished=!options.some(g=>g.length>1);
    resetInput();hud();resize();save();
    if(finished)show('result');
  }
  function undo(){
    if(!undoStack.length)return;
    hide();resetInput();
    ({board,score,largest}=undoStack.pop());
    current().pop();
    options=R.groups(board);finished=false;
    tones([320,260]);save();hud();draw(now());
  }
  function advise(){
    if(finished||transition)return;
    const solution=R.search(board);
    hover=press=focus=null;
    if(!solution||solution.score<0){status('bad',4000);tones([210]);return;}
    hint=group(solution.move);status('try');tones([510,690]);draw(now());
  }
  function pop(id,follow){
    if(transition||dialog.open||finished)return;
    const cells=group(id);
    if(!cells)return;
    if(cells.length===1){
      errorCell={at:now(),id};status('invalid',2000);tones([185]);draw(now());return;
    }
    resetInput();
    const old=board,moves=[],color=kind(id),previous=options;
    step(cells,moves);
    const shift=moves.some(m=>m.x!==Math.floor(m.id/10));
    const drop=moves.some(m=>m.y!==m.id%10);
    const fallEnd=100+(drop?174:0);
    const duration=reduce.matches?75:!board.length?555:fallEnd+(shift?153:0)+45;
    transition={old,cells,moves,follow,at:now(),fallEnd,duration,drop,shift};
    // A true join connects survivors of two or more former groups.
    for(const next of R.connections(previous,moves,options)){
      if(next.length>=4&&next.length>(joined?.cells.length||0))joined={cells:next,at:transition.at+duration};
    }
    effect={at:now(),cells,id,color};schedule();
    finished=!options.some(g=>g.length>1);
    if(!board.length)data.best[data.id]=Math.max(data.best[data.id]||0,score);
    tones([330,416,495,660,832].slice(0,Math.min(5,Math.ceil(cells.length/2))).map(f=>f*(1+color*.06)));
    save();hud();draw(now());
  }

  // Selected groups share a honey-colored border. Holding a group previews
  // the exact post-move coordinates without committing the move.
  function highlight(cells,time){
    const grow=reduce.matches?0:Math.sin(time/230)*.018;
    for(const [fill,r] of [['#cf8431',.535],['#ffe494',.509]]){
      c.fillStyle=fill;
      for(const id of cells){
        const [x,y]=center(id),d=size*(r+grow);
        c.beginPath();c.roundRect(x-d,y-d,d*2,d*2,d*.58);c.fill();
      }
    }
  }
  function actor(b,id,x,y,time,mood='',squash=1,scale=1){
    const k=kind(id,b),phase=time*.002+id*13;
    const active=mood==='joy';
    if(!reduce.matches){
      y-=size*(active?.053*(1+Math.sin(phase*4)):.009*Math.sin(phase));
      if(!mood&&((time+id*733)%4630)<130)mood='blink';
      squash*=1+.011*Math.sin(phase);
    }
    if(scale<=0)return;
    A.oval(c,x,y+size*.424*scale,size*.34*scale,size*.062*scale,'#94674524');
    A.puff(c,k,x,y,size*.988*scale,mood,reduce.matches?0:.034*Math.sin(phase*.65),squash);
  }
  function paintMotion(time){
    const {at,old,cells,moves,fallEnd,drop,shift}=transition;
    const dt=time-at,fade=clamp(dt/146);
    if(!reduce.matches&&fade<1)for(const id of cells){
      actor(old,id,...center(id),time,'joy',1-.16*Math.sin(fade*6),1-fade**2);
    }
    const dy=drop?clamp((dt-100)/174):1,dx=shift?clamp((dt-fallEnd)/153):1;
    for(const m of moves){
      const [x,y]=center(m.id), [u,v]=center(m.x*10+m.y);
      const bounce=v===y?0:Math.sin(clamp((dt-fallEnd)/88)*Math.PI);
      actor(old,m.id,x+(u-x)*dx*dx*(3-2*dx),y+(v-y)*dy*dy,time,'',1-bounce*.105);
    }
  }
  function labelScore(id,n,dy=0){
    const [x,y]=center(id),s=Math.max(14,size*.29);
    c.font='bold '+s+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
    const tx=Math.max(s*1.44,Math.min(width-s*1.44,x)),ty=Math.max(s*.83,y-size*(.54+dy));
    c.strokeStyle='#fffbeb';c.lineWidth=s*.26;c.strokeText('+'+n,tx,ty);
    c.fillStyle='#964a24';c.fillText('+'+n,tx,ty);
  }
  function fireworks(time){
    const {at,id,cells,color}=effect,p=clamp((time-at)/700);
    if(p>=1){effect=null;return;}
    c.save();c.globalAlpha=clamp((1-p)*3);
    if(!reduce.matches)for(const cell of cells){
      const [x,y]=center(cell);
      for(let i=0;i<5;i++){
        const theta=i*1.257+cell*7, r=size*(.14+.74*Math.sqrt(p));
        const u=x+r*Math.cos(theta),v=y+r*Math.sin(theta)+size*(p*p*.55-p*.32);
        if(i===0)A.star(c,u,v,size*.13*(1-p));
        else A.oval(c,u,v,size*.056*(1-p),size*.088*(1-p),i%2?'#fff3c5':A.colors[color][1],A.colors[color][3],.65,theta+p*4);
      }
    }
    labelScore(id,cells.length**2,reduce.matches?0:p*.6);
    c.restore();
  }
  function draw(time){
    if(!size)return;
    c.clearRect(0,0,width,height);
    for(let x=0;x<cols;x++)for(let y=0;y<rows;y++){
      const [u,v]=center(x*10+y);
      A.oval(c,u,v,size*.029,size*.029,'#b3966738');
    }
    if(transition&&time-transition.at>=transition.duration){
      const {follow}=transition;
      transition=null;
      if(follow!=null&&!dialog.open&&!finished){pop(follow);return}
      if(finished&&!dialog.open){
        tones(board.length?[307,235]:[523,659,784,1046]);
        show('result');
      }
    }
    const preview=press?.preview;
    if(transition&&!reduce.matches)paintMotion(time);
    else if(preview){
      for(const id of press.cells){
        c.save();c.globalAlpha=.16;actor(board,id,...center(id),time);c.restore();
      }
      if(press.target)highlight(press.target,time);
      for(const m of preview){
        const [x,y]=center(m.id),[u,v]=center(m.x*10+m.y);
        if(y!==v||x!==u){
          c.save();c.setLineDash([3,4]);
          A.path(c,`M${x} ${y}V${v}H${u}`,null,'#ae7145',2);
          c.restore();
        }
        const pos=m.x*10+m.y;
        const linked=press.links.some(g=>g.includes(pos));
        actor(board,m.id,u,v,time,press.target?.includes(pos)?'joy':'');
        if(linked&&!press.target?.includes(pos)){
          c.save();
          c.strokeStyle='#237674';c.lineWidth=Math.max(1.7,size*.04);c.setLineDash([size*.08,size*.06]);
          c.beginPath();c.arc(u,v,size*.467,0,Math.PI*2);c.stroke();c.restore();
        }
        if(press.keyboard&&pos===focus){
          c.strokeStyle='#3c6585';c.lineWidth=2;c.beginPath();c.roundRect(u-size*.49,v-size*.49,size*.98,size*.98,size*.23);c.stroke();
        }
      }
      if(!press.target)labelScore(press.id,press.cells.length**2);
    } else {
      const select=press?.cells||group(hover) || group(focus) || hint;
      if(select?.length>1)highlight(select,time);
      for(const cells of options)for(const id of cells){
        let [x,y]=center(id);
        const hop=!select&&joined?.cells===cells&&!reduce.matches&&time-joined.at<385;
        if(hop)y-=size*.085*Math.sin(Math.PI*clamp((time-joined.at)/385));
        const happy=hop||select===cells&&cells.length>1;
        const sad=errorCell?.id===id&&time-errorCell.at<420;
        if(sad&&!reduce.matches)x+=size*.052*Math.sin((time-errorCell.at)*.048);
        actor(board,id,x,y,time,sad||finished?'sad':happy?'joy':'');
        if(id===focus){
          c.strokeStyle='#3c6585';c.lineWidth=2;c.beginPath();c.roundRect(x-size*.49,y-size*.49,size*.98,size*.98,size*.23);c.stroke();
        }
      }
      if(select?.length>1)labelScore(press?.id??hover??focus??select[0],select.length**2);
    }
    if(effect)fireworks(time);
  }
  function schedule(){
    if(!frame&&!document.hidden&&!dialog.open)frame=requestAnimationFrame(loop);
  }
  function loop(time){
    frame=0;
    if(document.hidden||dialog.open)return;
    if(transition||effect||time-clock>42&&!reduce.matches){
      clock=time;draw(time);
    }
    if(transition||effect||!reduce.matches)schedule();
  }
  function preview(held){
    if(press!==held)return;
    held.preview=[];
    held.next=R.remove(board,held.cells,held.preview);
    held.links=R.connections(options,held.preview,R.groups(held.next));
    status(held.links.length?'seam':'preview');draw(now());
  }
  function aim(id){
    press.target=(id!==press.id||press.keyboard)&&press.links.find(g=>g.includes(id));
    renderNote();draw(now());
  }
  function hit(e){
    const rect=game.getBoundingClientRect();
    const x=Math.floor((e.clientX-rect.left)/rect.width*(cols+.52)-.26);
    const y=Math.floor((rect.bottom-e.clientY)/rect.height*(rows+.52)-.26);
    if(x>=0&&y>=0&&y<Math.max(board[x]?.length||0,press?.next?.[x]?.length||0))return x*10+y;
  }
  game.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||transition||finished)return;
    if(press?.keyboard)cancel();
    if(press)return;
    const id=hit(e);
    if(id==null)return;
    game.setPointerCapture(e.pointerId);
    focus=hover=null;
    const held=press={id,cells:group(id),pointer:e.pointerId};
    if(press.cells.length>1)setTimeout(()=>preview(held),330);
    draw(now());
  };
  function cancel(){
    if(press?.preview)status();
    press=hover=null;draw(now());
  }
  game.onpointermove=e=>{
    if(!e.isPrimary||transition||finished)return;
    const id=hit(e);
    if(press?.keyboard)return;
    if(press?.links?.length){aim(id);return}
    if(press){if(!press.cells.includes(id))cancel();return;}
    if(e.pointerType==='mouse'&&hover!==id){hover=id;focus=null;draw(now());}
  };
  game.onpointerleave=()=>{if(!press)cancel();};
  game.onlostpointercapture=e=>{if(press?.pointer===e.pointerId)cancel()};
  game.onpointercancel=cancel;
  game.onpointerup=e=>{
    if(press?.pointer!==e.pointerId)return;
    const {id,cells}=press,end=hit(e);
    if(press.links?.length)aim(end);
    const follow=press.target?.[0];
    cancel();if(follow!=null||cells.includes(end))pop(id,follow);
  };
  game.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(transition||finished||(press&&!press.keyboard))return;
    if(e.key==='Escape'){cancel();return}
    let x=Math.floor((focus??0)/10),y=(focus??0)%10;
    switch(e.key){
      case 'ArrowLeft':x--;break;
      case 'ArrowRight':x++;break;
      case 'ArrowUp':y++;break;
      case 'ArrowDown':y--;break;
      case ' ':case 'Enter':{
        e.preventDefault();if(e.repeat)return;
        if(press){
          const {id,target}=press;
          cancel();if(target)pop(id,target[0]);
        }else{
          const id=focus??0,cells=group(id);
          if(e.shiftKey&&cells?.length>1)preview(press={id,cells,keyboard:true});
          else pop(id);
        }
        return;
      }
      default:return;
    }
    e.preventDefault();
    const view=press?.next||board;
    if(!view.length)return;
    x=Math.max(0,Math.min(view.length-1,x));
    focus=x*10+Math.max(0,Math.min(view[x].length-1,y));
    if(press){aim(focus);return}
    hover=null;draw(now());
  };
  game.onfocus=()=>{if(!press&&game.matches(':focus-visible')){focus=0;draw(now());}};
  game.onblur=()=>{focus=null;cancel();};
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(frame);frame=0;cancel();
    if(document.hidden)audio?.suspend();
    else{if(data.sound)audio?.resume();schedule();}
  });

  function el(tag,text,cls=''){
    const node=document.createElement(tag);
    node.className=cls;if(text!=null)node.textContent=text;
    return node;
  }
  function btn(text,action,primary=false){
    const b=el('button',text,primary?'primary':'');b.onclick=action;return b;
  }
  function hide(){
    mode=null;dialog.close();
  }
  function randomBoard(){
    data.random=R.shuffle();load(48,true);
  }
  function openFree(){
    readBoards();
    if(!free()&&!data.finished?.[48])load(48);
    else if(!free())randomBoard();
    else if(!finished&&current().length)show('replace');
    else randomBoard();
  }
  function menu(){
    readBoards();
    panel.append(el('p',t('all',{n:cleared()})+'   ·   ★ '+PuffLevels.reduce((sum,l,i)=>sum+stars(data.best[i],l),0)+'/144'));
    const pages=el('div',null,'pages'),grid=el('div',null,'grid');
    for(let n=0;n<4;n++){
      const tab=btn((n*12+1)+'–'+(n*12+12),()=>{page=n;renderPanel();});
      if(n===page)tab.className='current';
      pages.append(tab);
    }
    for(let i=page*12;i<page*12+12;i++){
      const b=btn(i+1,()=>{readBoards();load(i,data.finished?.[i]);});
      const rating=stars(data.best[i],PuffLevels[i]);
      if(i===data.id)b.classList.add('current');
      if(!data.finished?.[i]&&current()!==data.plays[i]&&data.plays[i]?.length)b.classList.add('saved');
      const description=t('level',{n:i+1})+' · '+rating+' / 3 ★ · '+t('best')+' '+(data.best[i]||0);
      b.title=description;b.setAttribute('aria-label',description);
      b.append(artCanvas(52,16,ctx=>{for(let j=0;j<3;j++)A.star(ctx,j*18+8,8,7,j<rating);}));
      grid.append(b);
    }
    panel.append(pages,grid);
  }
  function picture(won){
    return artCanvas(282,won?118:86,ctx=>{
      if(won){
        const n=stars(score,level);
        for(let i=0;i<3;i++)A.star(ctx,83+i*58,i===1?26:37,i===1?25:21,i<n);
        A.puff(ctx,+undoStack.at(-1).board[0][0],141,85,68,'joy',-.11);
        A.flower(ctx,92,85,.95);A.flower(ctx,190,85,.95);
      }else{
        const ids=options.flat().slice(0,3);
        ids.forEach((id,i)=>A.puff(ctx,kind(id),141+(i-(ids.length-1)/2)*74,42,70,'sad',i%2?.12:-.13));
      }
    });
  }
  function renderPanel(){
    const won=!board.length;
    const heading=el('h2',t(mode==='result'?won?cleared()===48&&!free()?'end':'win':'stuck':mode));
    heading.id='heading';panel.replaceChildren(heading);
    const actions=el('div',null,'actions');
    if(mode==='levels'){
      menu();
      actions.append(btn(t('free'),()=>free()?hide():openFree()),btn(t('close'),hide,true));
    }else if(mode==='help'){
      const pic=artCanvas(280,98,ctx=>{
        [0,2,0].forEach((k,i)=>A.puff(ctx,k,24+43*i,72,47,k===2?'joy':''));
        A.puff(ctx,2,67,27,47,'joy');A.star(ctx,97,23,9);
        A.path(ctx,'M133 54q19 -2 32 0m-9 -9 10 9-10 10',null,'#73805c',3);
        A.puff(ctx,0,206,72,49,'joy');A.puff(ctx,0,251,72,49,'joy');
      });
      pic.className='art';panel.append(pic);
      for(const key of ['tap','plan','bigger','hold','chain','points'])panel.append(el('p',t(key,{n:5,p:25}),'rules'));
      actions.append(btn(t('close'),hide,true));
    }else if(mode==='result'){
      const pic=picture(won);pic.className='art';
      panel.append(pic,el('strong',score),el('p',label()+' · '+t('moves',{n:current().length})+' · '+t('big')+' ×'+largest));
      if(won){
        const rating=stars(score,level);
        panel.append(el('p',rating===3?t('best')+' '+data.best[data.id]+'　 ★★★ '+level[2]:t('more',{n:level[rating]-score})));
        actions.append(btn(t('retry'),()=>load(data.id,true)));
        if(free())actions.append(btn(t('new'),randomBoard,true));
        else if(data.id===47)actions.append(btn(t('levels'),()=>show('levels'),true));
        else actions.append(btn(t('next'),()=>{readBoards();load(data.id+1,data.finished?.[data.id+1]);},true));
      }else{
        actions.append(btn(t('retry'),()=>load(data.id,true)),btn(t('undo'),undo,true));
      }
    }else{
      actions.append(btn(t('cancel'),hide),btn(t('yes'),mode==='replace'?randomBoard:()=>load(data.id,true),true));
    }
    panel.append(actions);dialog.scrollTop=0;
  }
  function show(name){
    if(transition&&finished&&name!=='result')return;
    if(name==='levels')page=free()?0:Math.floor(data.id/12);
    mode=name;renderPanel();if(!dialog.open)dialog.showModal();
  }
  dialog.addEventListener('close',schedule);
  reduce.addEventListener('change',()=>{draw(now());schedule()});
  dialog.oncancel=()=>{mode=null;};
  $('#close').onclick=hide;
  $('#help').onclick=()=>show('help');
  $('#levels').onclick=()=>show('levels');
  $('#hint').onclick=advise;
  $('#undo').onclick=undo;
  $('#retry').onclick=()=>current().length&&!finished?show('again'):load(data.id,true);
  $('#random').onclick=openFree;
  $('#sound').onclick=()=>{
    data.sound=!data.sound;
    if(data.sound)tones([392,523]);else audio?.suspend();
    save('sound');hud();
  };
  game.onclick=()=>{if(finished&&!transition&&!dialog.open)show('result');};
  window.addEventListener('boopland:languagechange',()=>{hud();if(mode)renderPanel();});
  window.addEventListener('resize',resize);
  new ResizeObserver(resize).observe($('.stage'));
  load(window.BooplandFeed?.pick(48) ?? data.id);loop(now());
})();