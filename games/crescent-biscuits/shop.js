(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const D=Dough,A=Patisserie, T=(key,data)=>BooplandI18n.t('crescent.'+key,data);
  const icon=(name,cls='')=>'<svg aria-hidden="true" class="'+cls+'"><use href="#'+name+'"/></svg>';
  const buttonText=(id,key,glyph)=>{
    const b=$(id);
    b.innerHTML=icon(glyph)+'<span></span>';b.lastChild.textContent=T(key);
    b.title=T(key);b.setAttribute('aria-label',T(key));
  };
  document.documentElement.style.backgroundImage='url('+A.paper(221,.23).toDataURL()+')';
  document.body.style.backgroundColor='transparent';
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const key='crescent-biscuits.v1';
  const safePoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&D.inside(p);
  const validPiece=e=>e&&Array.isArray(e.holes)&&e.holes.length<90&&e.holes.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y))&&A.flavors[e.f];
  const emptyBoard=()=>({cuts:[],aim:null,hinted:false});
  let state={level:0,free:false,order:emptyBoard(),studio:emptyBoard(),best:{},flavor:0,box:[]};
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    scores: { best:'max', records:'max' },
    levels: ['drafts'],
    merge(next, other, before) {
      // Keep the free tray separate from the order currently being played.
      if (JSON.stringify(next.studio) === JSON.stringify(before.studio) && Array.isArray(other.studio?.cuts))
        next.studio = other.studio;
      // Reapply only local additions and removals, preserving edits from other tabs.
      const key = v => JSON.stringify(v);
      const saved = Array.isArray(other.box) ? other.box.filter(validPiece) : [];
      const original = new Set((Array.isArray(before.box) ? before.box : []).map(key));
      const current = new Set(next.box.map(key));
      const added = next.box.filter(v => !original.has(key(v)));
      const kept = saved.filter(v => original.has(key(v)) ? current.has(key(v)) : !current.has(key(v)));
      next.box = added.concat(kept).slice(0, 36);
    }
  });
  let sessionOnly=false;
  try{
    const s=JSON.parse(tabSave.getItem(key));
    if(s && typeof s==='object'){
      const validLevel=i=>Number.isInteger(i)&&!!Recipes[i];
      const tray=(v,n)=>{
        if(!Array.isArray(v?.cuts))return emptyBoard();
        const cuts=[];
        for(const c of v.cuts.slice(0,n)){
          if(!safePoint(c)||!Number.isInteger(c.f)||!A.flavors[c.f])break;
          cuts.push(c);
        }
        return {...v,cuts,aim:safePoint(v.aim)?v.aim:null};
      };
      if(validLevel(s.level)){
        state.level=s.level;
        state.order=tray(s.order,Recipes[s.level].budget);
      }
      state.studio=tray(s.studio,80);
      if(validPiece(s.study?.target)&&D.twinTarget(s.study.target)){
        state.study={...tray(s.study,80),target:s.study.target};
      }
      state.free=s.free===true;
      if(Number.isInteger(s.flavor)&&A.flavors[s.flavor])state.flavor=s.flavor;
      if(Array.isArray(s.box))state.box=s.box.filter(validPiece).slice(0,36);
      state.drafts=s.drafts;
      state.records={};
      for(const [k,n] of Object.entries(s.best||{}))
        if(validLevel(+k)&&[1,2,3].includes(n))state.best[k]=n;
      for(const [k,n] of Object.entries(s.records||{}))
        if(validLevel(+k)&&Number.isInteger(n)&&n>=0&&n<=16)state.records[k]=n;
    }
  }catch{}
  // Keep an unfinished tray when the player checks another order. Old saves
  // without this optional map continue to use order, studio and best as before.
  const drafts={};
  for(const [i,d] of Object.entries(state.drafts||{})){
    if(Recipes[i] && Array.isArray(d?.cuts) && d.cuts.length<=Recipes[i].budget &&
       d.cuts.every(c=>safePoint(c)&&A.flavors[c.f]) && (!d.aim||safePoint(d.aim)))drafts[i]=d;
  }
  state.drafts=drafts;
  if(!state.records||typeof state.records!=='object')state.records={};
  const record=()=>Number(state.records[state.level])||0;
  state.level=window.BooplandFeed?.pick(Recipes.length)??state.level;
  function save(){
    try{tabSave.setItem(key,JSON.stringify(state));sessionOnly=false;}catch{sessionOnly=true;}
  }
  let run,recipe,targets,sheet,served,slots,match,cursor,raw,art,guide=null,helpKey='',message='',msgTimer;
  const board=$('board'),ctx=board.getContext('2d'),panel=$('panel');
  let screen='',detail=0,controlMode='pointer',pointer=null;
  let drag=null,pinned=false,shiftLens=false,padLens=false,corner=null;
  const fine=$('fine'),lens=$('loupe'),lensCtx=lens.getContext('2d');
  const left=()=>recipe.budget-run.cuts.length;
  const need=()=>targets.filter(Boolean).length;
  const copying=()=>state.free&&!!state.study;
  const bonus=()=>!state.free&&run.extra===true;
  const good=()=>!match.empty&&match.piece.parts===1&&(state.free&&!copying()||match.hit);
  const flavor=()=>state.free?state.flavor:0;
  const stars=n=>[1,2,3].map(i=>icon('moon',i<=n?'':'faded')).join('');
  const biscuit=e=>A.biscuit(e,e.f);
  function readBoard(){
    run=copying()?state.study:state.free?state.studio:state.order;
    recipe=Recipes[state.level];
    sheet=state.free?[]:[...recipe.start];
    targets=copying()?[D.twinTarget(run.target)]:state.free?[]:recipe.goals.slice();
    served=[];slots=[];
    for(const p of run.cuts){
      const m=D.judge(p,sheet,targets,copying() ? .93 : recipe.threshold);
      sheet.push(p);
      const e={...m.piece,f:p.f,angle:m.angle,score:m.score,pos:p};
      if(state.free){if(!m.empty&&e.parts===1)served.push(e);}
      else if(m.hit){
        targets[m.index]=null;
        slots[m.index]=e;
        served.push(e);
      }
    }
    if(!state.free){
      if(need()||!Array.isArray(run.rounds)||run.rounds.length>16){
        run.extra=false;run.rounds=[];
      }
      if(bonus()){
        const ordered=sheet.length;
        for(const p of run.rounds){
          if(!safePoint(p)||!D.clearRound(p,sheet)){
            sheet.length=ordered;run.rounds=[];run.extra=false;break;
          }
          sheet.push(p);
        }
        if(!D.hasRound(sheet)){run.extra=false;sheet.length=ordered;}
      }
    }
    cursor=raw=run.aim??(state.free?{x:2.7,y:3.6}:recipe.path[0]);
  }
  function score(){
    const precise=served.every(s=>s.score>=.93);
    const efficient=run.cuts.length<=recipe.path.length;
    return 1+Number(efficient)+Number(precise&&!run.hinted);
  }
  function outcome(){
    if(copying()&&served.at(-1)?.score>=.93&&served.at(-1).pos===run.cuts.at(-1))return 'twin';
    if(state.free||bonus())return '';
    if(!need())return 'win';
    if(left()<need())return 'lose';
    return '';
  }
  function say(){
    let k=message || helpKey;
    if(!k) {
      if(copying())k='copyHelp';
      else if(bonus())k='extraGuide';
      else if(state.free)k=!sheet.length?'create':served.length?'collect':'whole';
      else if(state.level>=4&&state.level<7&&!run.cuts.length)k='peek';
      else if(!run.cuts.length)k=state.level===0?'begin':!sheet.length?'start':state.level<4?'overlap':'turn';
      else if(state.level===0&&run.cuts.length===1)k='overlap';
      else if(state.level===0&&run.cuts.length<=3)k='thin';
      else if(recipe.path.length>recipe.goals.length&&run.cuts.length<3)k='prepare';
      else if(left()===need())k='tight';
      else if(state.level<4)k='turn';
      else k=targets.some(t=>t&&t.holes.length>=2)?'between':'thin';
    }
    $('speech').textContent=T(k,{n:Math.round(recipe.threshold*100)});
  }
  function notice(k){
    clearTimeout(msgTimer);message=k;say();
    if(k)msgTimer=setTimeout(()=>{message='';say();},2600);
  }
  function redraw(){
    ctx.setTransform(150,0,0,150,0,0);ctx.clearRect(0,0,8,7.2);
    ctx.drawImage(art,0,0,8,7.2);
    if(guide){
      ctx.save();ctx.translate(guide.x,guide.y);
      ctx.lineWidth=.04;ctx.strokeStyle='#366757';
      ctx.beginPath();ctx.arc(0,0,1,0,D.TAU);
      ctx.fillStyle='#fdf5bd6e';ctx.fill();ctx.setLineDash([.13,.08]);ctx.stroke();
      ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(-.14,0);ctx.lineTo(.14,0);
      ctx.moveTo(0,-.14);ctx.lineTo(0,.14);ctx.stroke();ctx.restore();
    }
    A.live(ctx,cursor,match,state.free&&!copying());
    if(guide){
      ctx.save();
      ctx.fillStyle='#fffef2';ctx.strokeStyle='#326044';ctx.lineWidth=.048;
      ctx.beginPath();ctx.arc(guide.x,guide.y,.105,0,D.TAU);ctx.fill();ctx.stroke();ctx.restore();
    }
  }
  function updateLens(){
    const open=!screen&&(pointer!==null||pinned||shiftLens||padLens);
    lens.hidden=!open;
    fine.setAttribute('aria-pressed',String(open));
    const tip=T(open&&(!state.free||copying())&&(match.index>=0||bonus())?'guideLine':'adjust');
    const label=$('zoomLabel').lastElementChild;
    if(label.textContent!==tip)label.textContent=tip;
    if(!open){corner=null;return;}
    const rect=board.getBoundingClientRect(),work=$('workspace').getBoundingClientRect();
    const size=Math.min(232,rect.width*.425);
    // Prefer the far corner. A little hysteresis keeps the lens still when
    // a finger vibrates on a centre line.
    const x=cursor.x/D.W,y=cursor.y/D.H;
    const clear=corner&&Math.hypot(
      x*rect.width-(corner.east?rect.width-size/2:size/2),
      y*rect.height-(corner.south?rect.height-size/2:size/2)
    )>size/2+rect.width*.146;
    if(!clear)corner={east:x<.5,south:y<.5};
    lens.style.width=size+'px';
    lens.style.left=(rect.left-work.left+(corner.east?rect.width-size:0))+'px';
    lens.style.top=(rect.top-work.top+(corner.south?rect.height-size:0))+'px';
    A.loupe(lensCtx,match,bonus()?Recipes[0].goals[0]:targets[match.index],$('sample'),good());
  }
  function aim(p,snap=false,touchRadius=0){
    raw=D.clamp(p);
    if(bonus())cursor=snap?D.roundSnap(raw,sheet,touchRadius):raw;
    else if(guide&&snap&&D.dist(raw,guide)<.18)cursor=guide;
    else cursor=snap&&!state.free?D.snap(raw,sheet,targets,recipe.threshold,touchRadius):raw;
    run.aim=cursor;
    match=D.judge(cursor,sheet,targets,copying() ? .93 : recipe.threshold);
    if(bonus())match.hit=D.clearRound(cursor,sheet);
    const sample=$('sample').getContext('2d');
    sample.clearRect(0,0,160,160);
    if(!match.empty)sample.drawImage(A.biscuit(match.piece,flavor(),160),0,0);
    const percent=(match.hit?Math.round:Math.floor)(match.score*100);
    const ok=good();
    const label=match.empty?'empty':bonus()?(match.hit?'round':'bite'):match.piece.parts!==1?'split':state.free&&!copying()?'whole':match.hit?'fits':'fit';
    $('status').innerHTML=ok?icon('check'):'';
    $('status').append(T(label,{n:percent}));
    $('gauge').hidden=state.free&&!copying()||bonus();
    $('gauge').firstChild.style.width=percent+'%';
    document.querySelector('.readout').classList.toggle('off',!ok);
    $('press').disabled=match.empty||pointer!==null||(bonus()&&!match.hit);
    if(!state.free&&!bonus())Array.from($('rail').children).forEach((el,i)=>{
      el.classList.toggle('current',match.hit&&i===match.index);
      el.classList.toggle('closest',!match.hit&&match.score>.25&&i===match.index);
    });
    redraw();updateLens();
  }
  function same(a,b){
    return a.f===b.f && a.holes.length===b.holes.length && a.holes.every((p,i)=>D.dist(p,b.holes[i])<.0001);
  }
  function favorite(e){
    const i=state.box.findIndex(b=>same(b,e));
    if(i>=0){state.box.splice(i,1);notice('removed');}
    else if(state.box.length<36){state.box.unshift({f:e.f,holes:e.holes});notice('saved');}
    else{notice('boxFull');return;}
    save();rail();
  }
  function drawSlot(parent,v,done){
    if(!v){parent.classList.add('empty');return;}
    const c=done?biscuit(v):A.biscuit(v,0,160,true);
    parent.append(c);
    if(done){
      parent.classList.add('baked');
      if(!state.free){
        c.style.transform='rotate('+v.angle+'rad)';
        parent.insertAdjacentHTML('beforeend',icon('check'));
      }else{
        const marked=state.box.some(b=>same(b,v));
        if(marked)parent.insertAdjacentHTML('beforeend',icon('heart','heart'));
        parent.setAttribute('aria-label',T(marked?'remove':'keep'));parent.title=T(marked?'remove':'keep');
        parent.onclick=()=>favorite(v);
      }
    }
  }
  function rail(){
    const list=$('rail');list.replaceChildren();
    if(bonus()){
      for(let i=0;i<Math.max(5,run.rounds.length);i++){
        const tile=document.createElement('div');
        tile.className='slot';
        if(i<run.rounds.length){
          tile.classList.add('baked');tile.append(A.biscuit(Recipes[0].goals[0]));
        }else tile.classList.add('empty','roundSlot');
        list.append(tile);
      }
      $('count').textContent='× '+run.rounds.length;
    }else if(state.free){
      if(copying()){
        const reference=document.createElement('button');
        reference.id='model';reference.className='slot current';reference.title=T('copyHelp');
        reference.setAttribute('aria-label',T('copyHelp'));
        reference.append(A.biscuit(targets[0],run.target.f));
        reference.onclick=()=>notice('copyHelp');list.append(reference);
      }
      const slots=copying()?4:5,last=served.slice(-slots);
      for(let i=0;i<slots;i++){
        const cell=document.createElement(last[i]?'button':'div');cell.className='slot';
        drawSlot(cell,last[i],true);list.append(cell);
      }
      $('count').textContent=copying()?'× '+run.cuts.length:state.box.length+' / 36';
    }else{
      targets.forEach((t,i)=>{
        const cell=document.createElement(t?'button':'div');cell.className='slot';
        drawSlot(cell,t||slots[i],!t);list.append(cell);
        if(t){
          cell.setAttribute('aria-label',T('formula')+' '+(i+1));
          cell.title=T('formula');
          cell.onclick=()=>{detail=i;show('formula');};
        }
      });
      $('count').textContent=served.length+' / '+targets.length;
    }
  }
  function ui(){
    const free=state.free;
    buttonText('mode',free?'orders':'free',free?'menu':'oven');
    $('book').innerHTML=icon(free?'heart':'menu');
    $('book').append(bonus()?T('bonus'):free?T('album'):T('order',{n:String(state.level+1).padStart(2,'0')}));
    $('book').insertAdjacentHTML('beforeend',icon('down'));
    $('book').title=T(free?'album':'orders');
    $('stamps').innerHTML=free?'':stars(state.best[state.level]||0);
    $('stamps').setAttribute('aria-label',free?'':T('best',{n:state.best[state.level]||0}));
    buttonText('assist',bonus()?'finish':free?'keep':'hint',bonus()?'check':free?'heart':'hint');
    if(copying())buttonText('assist','free','back');
    $('assist').disabled=!copying()&&free&&!served.length;
    $('revert').disabled=bonus()?!run.rounds.length:!run.cuts.length;
    const stock=$('stock');stock.classList.toggle('flavors',free);stock.replaceChildren();
    if(bonus()){
      stock.innerHTML='<span></span><b>'+record()+'</b>';
      stock.firstChild.textContent=T('record');
    }else if(free){
      A.flavors.forEach((f,i)=>{
        const b=document.createElement('button');
        b.className='swatch'+(i===state.flavor?' on':'');
        b.title=T('flavor'+i);b.setAttribute('aria-label',b.title);
        b.setAttribute('aria-pressed',i===state.flavor);
        b.innerHTML='<i style="background:'+f[1]+'"></i>';
        b.onclick=()=>{state.flavor=i;notice('flavor'+i);refresh();};
        stock.append(b);
      });
    }else{
      stock.innerHTML='<span></span><b>'+left()+'<small> / '+recipe.budget+'</small></b>';
      stock.firstChild.textContent=T('left');
    }
    rail();say();aim(cursor);
  }
  function refresh(){
    readBoard();art=A.board(sheet,flavor());ui();save();
    const result=outcome();
    if(result){
      if(result==='win'){
        state.best[state.level]=Math.max(state.best[state.level]||0,score());save();
      }
      show(result);
    }
  }
  function moveToBoard(){
    if(!screen)board.focus({preventScroll:true});
  }
  function clearGuide(){
    pinned=false;guide=null;helpKey='';notice('');
  }
  function close(){
    screen='';panel.close();moveToBoard();
  }
  function beginBonus(){
    close();clearGuide();
    run.extra=true;run.rounds=[];
    refresh();
  }
  function restart(){
    if(bonus()){beginBonus();return;}
    close();clearGuide();
    if(copying())state.study={...emptyBoard(),target:run.target};
    else if(state.free)state.studio=emptyBoard();else state.order=emptyBoard();
    refresh();
  }
  function choose(i){
    close();clearGuide();
    if(i!==state.level){
      if(state.order.cuts.length&&!outcome())drafts[state.level]=state.order;
      state.order=drafts[i]||emptyBoard();
      delete drafts[i];
    }else if(outcome())state.order=emptyBoard();
    state.free=false;state.level=i;refresh();
  }
  function changeMode(){
    close();clearGuide();state.free=!state.free;refresh();
  }
  function undo(){
    const moves=bonus()?run.rounds:run.cuts;
    if(!moves.length)return;
    close();clearGuide();
    run.aim=moves.pop();refresh();
  }
  function fly(m,p){
    if(motion.matches)return;
    const tile=bonus()?$('rail').children[run.rounds.length-1]:state.free?$('rail').children[Math.min(4,served.length-(copying()?0:1))]:$('rail').children[m.index];
    const ok=m.piece.parts===1&&(state.free||m.hit);
    const r=board.getBoundingClientRect(),d=r.width/4;
    const x=r.left+p.x*d/2-d/2,y=r.top+p.y*d/2-d/2;
    const c=A.biscuit(m.piece,flavor(),210);
    c.className='flying';Object.assign(c.style,{left:x+'px',top:y+'px',width:d+'px'});
    document.body.appendChild(c);
    let dx=0,dy=20,z=.8;
    if(ok&&tile){
      const box=tile.getBoundingClientRect();
      dx=box.x+box.width/2-x-d/2;dy=box.y+box.height/2-y-d/2;
      z=Math.min(box.height,box.width)/d;
      tile.classList.add('arrive');
    }
    const a=c.animate([{transform:'scale(.94)'},{transform:'translateY(-13px) scale(1.09)',offset:.32},
      {transform:'translate('+dx+'px,'+dy+'px) scale('+z+') rotate('+m.angle+'rad)',opacity:0}],
      {duration:ok?470:320,easing:'ease-out'});
    a.onfinish=a.oncancel=()=>c.remove();
  }
  function press(){
    if(screen||match.empty||pointer!==null||(bonus()&&!match.hit))return;
    const m=match,p={...cursor,f:flavor()};
    if(state.free&&run.cuts.length>=80){show('restart');return;}
    clearGuide();
    if(bonus()){
      run.rounds.push(p);
      state.records[state.level]=Math.max(record(),run.rounds.length);
    }else run.cuts.push(p);
    run.aim={x:p.x,y:p.y};
    refresh();
    if(screen)return;
    fly(m,p);
    if(m.piece.parts!==1)notice('crumbs');
    else if(!state.free&&!m.hit)notice('miss');
    else{
      $('baker').classList.remove('nod');
      void $('baker').offsetWidth;$('baker').classList.add('nod');
    }
    moveToBoard();
  }
  // A worked layout is a fallback. When players made their own holes, look
  // for a useful cut around those holes or at an intersection of constraints.
  function leaveStudy(){
    close();clearGuide();delete state.study;refresh();
  }
  function hint(){
    if(copying()){leaveStudy();return;}
    if(bonus()){run.extra=false;clearGuide();refresh();return;}
    if(state.free){
      if(served.length)favorite(served.at(-1));
      return;
    }
    if(guide||helpKey){clearGuide();redraw();return;}
    run.hinted=true;save();notice('');
    const onPath=run.cuts.every((p,i)=>recipe.path[i]&&D.dist(p,recipe.path[i])<.18);
    if(onPath&&recipe.path[run.cuts.length])guide=recipe.path[run.cuts.length];
    else{
      let value=0;
      const test=p=>{
        if(!D.inside(p))return;
        const j=D.judge(p,sheet,targets,copying() ? .93 : recipe.threshold);
        if(!j.hit)return;
        const rank=j.score+(targets[j.index].holes.length>1?.12:0);
        if(rank>value){value=rank;guide=p;}
      };
      recipe.path.forEach(test);
      for(const t of targets)if(t&&value<1.12){
        const ds=[...new Set(t.holes.map(h=>+Math.hypot(h.x,h.y).toFixed(5)))];
        for(const a of sheet)for(const r of ds){
          for(let i=0;i<12;i++)test({x:a.x+r*Math.cos(i*Math.PI/6),y:a.y+r*Math.sin(i*Math.PI/6)});
          if(t.holes.length>1)for(const b of sheet)if(b!==a)for(const s of ds)D.crossings(a,b,r,s).forEach(test);
        }
      }
    }
    helpKey=guide?(D.judge(guide,sheet,targets,recipe.threshold).hit?'guide':'setup'):'retreat';
    say();redraw();moveToBoard();
  }
  $('press').onclick=press;
  $('retry').onclick=()=>show('restart');
  $('assist').onclick=hint;
  $('mode').onclick=changeMode;
  $('revert').onclick=undo;
  $('info').onclick=()=>show('help');
  $('book').onclick=()=>show(state.free?'album':'orders');
  function show(type){
    screen=type;
    pointer=null;drag=null;pinned=shiftLens=padLens=false;updateLens();
    const title=$('heading'),body=$('page'),actions=$('actions');
    const tag=(parent,name,cls,html='')=>{
      const e=document.createElement(name);e.className=cls;e.innerHTML=html;parent.append(e);return e;
    };
    const line=(text,cls='',name='p')=>{tag(body,name,cls).textContent=text;};
    const act=(key,fn,main=false)=>{
      const b=tag(actions,'button',main?'primary':'');
      b.textContent=T(key);b.onclick=fn;
    };
    const leave=()=>{const result=outcome();if(result)show(result);else close();};
    title.textContent=T(type);
    body.replaceChildren();actions.replaceChildren();
    let focus;
    $('dismiss').hidden=false;
    $('dismiss').onclick=leave;
    if(type==='formula'){
      const v=targets[detail],c=tag(body,'canvas','diagram');
      c.width=810;c.height=585;
      const g=c.getContext('2d');
      g.scale(3,3);
      g.fillStyle='#f4cd88';
      g.beginPath();g.roundRect(2,2,266,191,15);g.fill();
      const xs=[0,...v.holes.map(p=>p.x)],ys=[0,...v.holes.map(p=>p.y)];
      const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x+2,h=Math.max(...ys)-y+2;
      const r=Math.min(52,246/w,168/h);
      g.translate(135-r*(x+w/2-1),98-r*(y+h/2-1));g.scale(r,r);
      for(const p of v.holes){
        g.beginPath();g.arc(p.x,p.y,1,0,D.TAU);g.fillStyle='#fdf5dd';g.fill();
      }
      for(const p of v.holes){
        g.beginPath();g.arc(p.x,p.y,1,0,D.TAU);g.lineWidth=.026;g.setLineDash([.11,.08]);g.strokeStyle='#b79069';g.stroke();
      }
      g.setLineDash([]);g.drawImage(A.biscuit(v,0,300),-1.115,-1.115,2.23,2.23);
      A.ring(g,true);A.texture(g);
      line(T('pattern'));line(T('turn',{n:Math.round(recipe.threshold*100)}),'','small');
      act('resume',close,true);
    }else if(type==='help'){
      tag(body,'div','platter').append(...[Recipes[0].goals[0],Recipes[0].goals[1],Recipes[4].goals[2],Recipes[24].goals[0]].map(v=>A.biscuit(v)));
      if(copying())line(T('copyHelp'),'rules');
      if(bonus())line(T('extraRules'),'rules');
      for(const k of [bonus()?'extraGuide':state.free?'freeRules':'rules','drag','detailHelp','keys','pad'])line(T(k,{n:Math.round(recipe.threshold*100)}),'rules',k==='pad'?'small':'p');
      if(!state.free&&!bonus()){line(T('inspect'),'rules','small');line(T('par',{n:recipe.path.length})+' · '+T('medals'),'rules','small');}
      act('resume',close,true);
    }else if(type==='orders'){
      const count=Object.values(state.best).filter(Boolean).length;
      line(T('trays',{n:count,total:Recipes.length}));
      const grid=tag(body,'div','levels');
      Recipes.forEach((r,i)=>{
        const b=tag(grid,'button','tile'+(state.level===i?' active':''),(i+1)+'<span>'+stars(state.best[i]||0)+'</span>');
        b.setAttribute('aria-label',T('order',{n:i+1})+' · '+T('best',{n:state.best[i]||0}));
        const draft=drafts[i];
        if(draft){
          b.classList.add('draft');
          b.lastChild.remove();
          const progress=tag(b,'small','',draft.cuts.length+' / '+r.budget);
          progress.title=T('pending',{n:draft.cuts.length});
          b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+progress.title);
        }
        b.onclick=()=>choose(i);
        if(state.level===i)focus=b;
      });
      line(T('medals'),'','small');
      act('free',changeMode);act('resume',leave,true);
    }else if(type==='win'||type==='lose'){
      const win=type==='win',last=state.level===Recipes.length-1;
      if(last&&win&&Object.keys(state.best).length===Recipes.length)title.textContent=T('all');
      $('dismiss').hidden=true;
      tag(body,'img','reward').src='baker.svg';
      const tray=tag(body,'div','platter');
      targets.forEach((t,i)=>drawSlot(tag(tray,'div','slot'),t||slots[i],!t));
      if(win){
        tag(body,'div','bigStars',stars(score()));
        line(T('result',{n:state.level+1,p:Math.round(100*served.reduce((n,v)=>n+v.score,0)/served.length),m:run.cuts.length}));
        line(T('par',{n:recipe.path.length})+' · '+T('medals'),'','small');
        if(D.hasRound(sheet)){
          const extra=tag(body,'button','bonusDoor');
          extra.innerHTML=icon('oven');
          const label=tag(extra,'span','');
          tag(label,'b','').textContent=T('bonus');
          tag(label,'small','').textContent=record()?T('extraScore',{n:run.rounds.length,m:record()}):T('extraAsk');
          extra.onclick=beginBonus;
        }else line(T('noSpace'),'','small');
        act('retry',restart);
        act('orders',()=>show('orders'));
        act(last?'free':'next',last?changeMode:()=>choose(state.level+1),true);
      }else{
        line(T('short',{n:need(),m:left()}));
        act('orders',()=>show('orders'));
        act('retry',restart);act('undo',undo,true);
      }
    }else if(type==='restart'){
      line(T(bonus()?'extraReset':state.free?'reroll':'reset'));
      act('resume',close);act('retry',restart,true);
    }else if(type==='album'){
      if(!state.box.length)line(T('noCookies'));
      else{
        line(state.box.length+' / 36');
        const grid=tag(body,'div','gallery');
        state.box.forEach((v,i)=>{
          const b=tag(grid,'button','');
          b.setAttribute('aria-label',T('flavor'+v.f)+' '+(i+1));
          b.append(A.biscuit(D.shape(v.holes),v.f));
          b.onclick=()=>{detail=i;show('detail');};
        });
      }
      act('resume',close,true);
    }else if(type==='twin'){
      const piece=served.at(-1);
      tag(body,'div','platter').append(A.biscuit(targets[0],run.target.f),biscuit(piece));
      line(T('fits',{n:Math.round(piece.score*100)})+' · '+T('cut')+' × '+run.cuts.length);
      act('free',leaveStudy,true);
      act('retry',restart);
      act('undo',undo);
    }else if(type==='detail'){
      const e=state.box[detail],c=A.biscuit(D.shape(e.holes),e.f,560);
      c.className='large';body.append(c);title.textContent=T('flavor'+e.f);
      if(D.twinTarget(e)){
        line(T('copyHelp'));
        act('copy',()=>{close();clearGuide();state.study={...emptyBoard(),target:e};refresh();});
        actions.lastElementChild.id='copy-biscuit';
      }
      act('remove',()=>{state.box.splice(detail,1);save();rail();show('album');});
      act('album',()=>show('album'),true);
      $('dismiss').onclick=()=>show('album');
    }
    if(window.BooplandFeed||sessionOnly)line(window.BooplandFeed?.saveNote||T('session'),'','small');
    if(!panel.open)panel.showModal();
    body.scrollTop=0;
    focus=focus||actions.querySelector('.primary');
    focus.focus({preventScroll:true});
    if(type==='orders')focus.scrollIntoView({block:'nearest'});
    if(controlMode==='pad')select(focus);
  }
  panel.oncancel=e=>{e.preventDefault();if(!$('dismiss').hidden)$('dismiss').click();};
  function pointerAim(e){
    const rect=board.getBoundingClientRect();
    const radius=rect.width/D.W;
    if(drag.fine){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&Math.hypot(dx,dy)<3)return;
      drag.moved=true;
      // Five pixels on the saucer move the cutter one pixel. Start at the
      // displayed (possibly snapped) location, never the raw fingertip.
      aim({x:drag.from.x+dx/(5*radius),y:drag.from.y+dy/(5*radius)});
    }else{
      aim({x:(e.clientX-rect.left)/radius,y:(e.clientY-rect.top)/radius},
        !e.altKey,e.pointerType==='touch'?radius:0);
    }
  }
  function finishPointer(e){
    if(pointer===null || (e&&pointer!==e.pointerId))return;
    if(e?.type==='pointerup'){
      pointerAim(e);
      if(drag.fine)pinned=drag.moved||!pinned;
    }
    pointer=null;drag=null;updateLens();
    $('press').disabled=match.empty||(bonus()&&!match.hit);save();
  }
  for(const control of [board,fine]){
    control.onpointerdown=e=>{
      if(screen||pointer!==null||e.button!==0)return;
      e.preventDefault();
      moveToBoard();pointer=e.pointerId;control.setPointerCapture(pointer);
      drag={fine:control===fine,x:e.clientX,y:e.clientY,from:cursor,moved:false};
      if(drag.fine){
        $('press').disabled=true;updateLens();
      }else pointerAim(e);
    };
    control.onpointermove=e=>{if(pointer===e.pointerId&&!screen)pointerAim(e);};
    control.onpointerup=control.onlostpointercapture=control.onpointercancel=finishPointer;
  }
  fine.onclick=e=>{if(e.detail===0){pinned=!pinned;updateLens();}};
  $('shop').addEventListener('click',e=>{
    if(pointer!==null&&e.target.closest('button')){e.preventDefault();e.stopPropagation();}
  },true);
  window.addEventListener('blur',()=>{finishPointer();shiftLens=padLens=false;updateLens();});
  new ResizeObserver(()=>{if(!lens.hidden)updateLens();}).observe(board);
  function select(b){
    document.querySelectorAll('.chosen').forEach(n=>n.classList.remove('chosen'));
    if(b){
      b.focus({preventScroll:true});
      if(b.closest('#page'))b.scrollIntoView({block:'nearest'});
      b.classList.add('chosen');
    }
  }
  document.addEventListener('pointerdown',()=>{controlMode='pointer';select(null);},true);
  function navigate(dir){
    const nodes=Array.from(panel.querySelectorAll('button:not([disabled]):not([hidden]),a')).filter(el=>el.offsetWidth);
    const index=nodes.indexOf(document.activeElement);
    const cols=document.activeElement.closest('.levels')?5:document.activeElement.closest('.gallery')?4:1;
    const shift=dir==='left'?-1:dir==='right'?1:dir==='up'?-cols:cols;
    select(nodes[(index+shift+nodes.length)%nodes.length]);
  }
  function nudge(x,y,delta){
    aim({x:cursor.x+x*delta,y:cursor.y+y*delta});
  }
  const dirs={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key.toLowerCase();
    controlMode='keys';
    if(pointer!==null){if(k!=='tab')e.preventDefault();return;}
    if(k==='tab'){select(null);return;}
    if(k==='shift'&&!screen&&!shiftLens){shiftLens=true;updateLens();}
    if(screen){
      if(k==='pagedown'||k==='pageup'){
        e.preventDefault();$('page').scrollBy(0,(k==='pagedown'?1:-1)*$('page').clientHeight*.8);
      }else if(k in dirs){
        e.preventDefault();navigate(k.slice(5));
      }else if(e.repeat&&[' ','enter','escape'].includes(k))e.preventDefault();
      return;
    }
    if((k==='enter'||k===' ')&&document.activeElement.matches('button,a')){
      if(e.repeat)e.preventDefault();return;
    }
    if(k in dirs){
      e.preventDefault();moveToBoard();nudge(...dirs[k],e.shiftKey?.01:e.repeat?.105:.035);
      return;
    }
    const command={' ':press,enter:press,r:()=>show('restart'),z:undo,backspace:undo,h:hint,escape:()=>show('help'),m:()=>$('book').click(),f:changeMode}[k];
    if(command){e.preventDefault();if(!e.repeat)command();}
  });
  // On an extra tray a valid tangent can be narrower than a key step.
  // Resolve it only on release so holding a direction can pass through it.
  function settleRound(){
    if(!screen&&pointer===null&&bonus()&&!match.hit)aim(cursor,true);
  }
  document.addEventListener('keyup',e=>{
    if(!e.shiftKey&&e.key.toLowerCase() in dirs)settleRound();
    if(e.key==='Shift'){shiftLens=false;updateLens();}
  });
  // Only navigation and continuous aiming repeat. Edge-detect every action,
  // even across a transition between board, confirmation and result.
  let prior=[],lastTime=0,lastDir='',repeatAt=0,frame=0;
  function poll(now){
    if(document.hidden)return;
    let pad;
    try{pad=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.connected!==false&&g?.mapping==='standard');}catch{return;}
    if(!pad){if(padLens){padLens=false;updateLens();}prior=[];lastDir='';return;}
    frame=requestAnimationFrame(poll);
    const down=pad.buttons.map(b=>b.pressed||b.value>.52);
    if(pointer!==null){prior=down;lastTime=now;return;}
    const hit=i=>down[i]&&!prior[i];
    if(padLens!==!!down[4]){padLens=!!down[4];updateLens();}
    const dt=Math.min(42,now-lastTime||16);lastTime=now;
    const axis=n=>Math.abs(n)>.24?n:0;
    const x=down[14]?-1:down[15]?1:axis(pad.axes[0]);
    const y=down[12]?-1:down[13]?1:axis(pad.axes[1]);
    const dir=Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':y?'down':'';
    if(dir||down.some(Boolean))controlMode='pad';
    if(screen){
      if(dir&&(dir!==lastDir||now>=repeatAt)){
        navigate(dir);repeatAt=now+(dir===lastDir?160:370);
      }
      if(hit(0))document.activeElement.click();
      else if(hit(1)&&!$('dismiss').hidden)$('dismiss').click();
      else if(hit(2)&&screen==='win')panel.querySelector('.bonusDoor')?.click();
      else if(hit(3)&&['win','lose'].includes(screen))restart();
      else if(hit(9)&&!$('dismiss').hidden)$('dismiss').click();
      if(down[6]||down[7])$('page').scrollBy(0,(down[7]?1:-1)*dt*.34);
    }else{
      if(dir){moveToBoard();nudge(x,y,(down[4]?.00063:.0033)*dt);}
      else if(lastDir&&!prior[4]&&!down[4])settleRound();
      if(hit(0))press();
      else if(hit(1))undo();
      else if(hit(2))hint();
      else if(hit(3))show('restart');
      else if(hit(9))$('book').click();
      else if(hit(8))changeMode();
      else if(hit(5))show('help');
      else if(!state.free&&!bonus()&&(hit(6)||hit(7))){
        const indices=targets.map((t,i)=>t?i:-1).filter(i=>i>=0);
        const k=indices.indexOf(detail);
        detail=indices[(Math.max(0,k)+indices.length+(hit(6)?-1:1))%indices.length];
        show('formula');
      }else if(state.free&&(hit(6)||hit(7))){
        state.flavor=(state.flavor+(hit(6)?3:1))%4;refresh();notice('flavor'+state.flavor);
      }
    }
    prior=down;lastDir=dir;
  }
  function watch(){
    cancelAnimationFrame(frame);if(!document.hidden)frame=requestAnimationFrame(poll);
  }
  document.addEventListener('visibilitychange',()=>{save();watch();});
  window.addEventListener('pagehide',()=>{save();cancelAnimationFrame(frame);});
  window.addEventListener('pageshow',watch);
  window.addEventListener('gamepadconnected',watch);
  window.addEventListener('boopland:languagechange',()=>{ui();if(screen)show(screen);});
  refresh();watch();
})();