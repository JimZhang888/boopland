(() => {
  'use strict';
  if(typeof ShadowStage==="undefined"||!ShadowStage||!window.BooplandI18n)return; // The shared loader offers retry on resource errors.
  const S=ShadowStage;
  const {W,H,parts,scenes,pose,clamp,confine,fitCanvas,drawActor,worldBox}=S;
  const $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t('shadowTheatre.'+key,values);
  const screen=$('screen'), ctx=screen.getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const dirs={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0]};
  const make=(element,txt)=>Object.assign(document.createElement(element),{textContent:txt});
  const list=(i,field)=>scenes[i].pieces.map(p=>pose(p.kind,p[field]));
  const pack=a=>[a.x,a.y,a.distance,a.angle,a.flip];
  const clone=team=>team.map(a=>({...a}));
  const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const exact=(a,b)=>gap(a,b)<.02&&a.angle===b.angle&&a.distance===b.distance&&a.flip===b.flip;
  const fits=(a,b)=>gap(a,b)<=7&&Math.abs(a.angle-b.angle)<=8&&Math.abs(a.distance-b.distance)<=7&&a.flip===b.flip;
  const chapter=i=>Math.floor(i/6);
  const idKey='boopland-shadow-theatre-v1';
  const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  let memoryOnly=false,db={drafts:{},records:{},index:0,hard:false};
  function unpack(i,data){
    const base=list(i,'start'),scene=scenes[i];
    if(!Array.isArray(data)||data.length!==base.length)return null;
    for(const [j,a] of base.entries()){
      const row=data[j];
      if(!Array.isArray(row)||row.length!==5||!row.every(Number.isFinite))return null;
      const [x,y,d,r,f]=row;
      if(!integer(d,140)||d<65||(!scene.depth&&d!==a.distance)||
        !integer(r+65,130)||(!parts[a.kind].moving&&r!==0)||!integer(f,scene.mirror?1:0))return null;
      Object.assign(a,pose(a.kind,row));confine(a);
      if(Math.abs(x-a.x)+Math.abs(y-a.y)>.01)return null;
    }
    return base;
  }
  function read(){
    let raw;
    try{raw=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(idKey);}catch{memoryOnly=true;return;}
    try{
      const saved=JSON.parse(raw);
      if(!saved||typeof saved!=='object')return;
      if(integer(saved.index,scenes.length-1))db.index=saved.index;
      db.hard=saved.hard===true;
      scenes.forEach((scene,i)=>{
        const rec=saved.records?.[i];
        if(!rec||!integer(rec.best,999999)||!rec.best)return;
        const frame=unpack(i,rec.frame);
        const targets=list(i,'goal');
        if(!frame||!S.matches(frame,targets))return;
        if(scene.mirror&&!assigned(frame,targets).every((g,j)=>fits(frame[j],g)))return;
        db.records[i]={best:rec.best,star:rec.star===true&&rec.best<=scene.limit,frame:frame.map(pack)};
      });
      for(const mode of ['p','c'])scenes.forEach((scene,i)=>{
        const key=mode+i,d=saved.drafts?.[key];
        if(!d||!integer(d.moves,mode==='c'?scene.limit:999999)||!unpack(i,d.frame))return;
        if(!d.moves&&!unpack(i,d.frame).every((a,j)=>exact(a,list(i,'start')[j])))return;
        const history=Array.isArray(d.history)?d.history.slice(-24).filter(h=>unpack(i,h)):[];
        db.drafts[key]={moves:d.moves,frame:d.frame,history:history.slice(0,d.moves),
          sel:integer(d.sel,scene.pieces.length-1)?d.sel:0,assisted:d.assisted===true};
      });
    }catch{ /* Invalid JSON starts a fresh performance. */ }
  }
  let paired=false,partner=1;
  let index,scene,actors,goals,selected=0,moves=0,history=[],hint=0,assisted=false;
  let outcome='',linked=false,point=false,edit=null,modal='',reel=null,burst=null;
  let mapping={x:0,y:0,k:1},frame=0,dirty=true,score;
  const key=()=> (db.hard?'c':'p')+index;
  const free=()=>!modal&&!reel&&!outcome;
  function save(){
    db.drafts[key()]={frame:(edit?.before||actors).map(pack),moves,history:history.slice(-24),sel:selected,assisted};
    db.index=index;
    try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(idKey,JSON.stringify(db));memoryOnly=false;}catch{memoryOnly=true;}
  }
  // Two identical butterflies can exchange roles without changing the result.
  function assigned(team,targets){
    if(team[0].kind!==team[1].kind)return targets;
    const cost=(a,b)=>gap(a,b)+Math.abs(a.distance-b.distance)*.5;
    const [a,b]=team,[u,v]=targets;
    return cost(a,v)+cost(b,u)<cost(a,u)+cost(b,v)?[v,u,...targets.slice(2)]:targets;
  }
  const target=()=>assigned(actors,goals)[selected];
  function measure(){
    score=S.compare(actors);
    dirty=false;
    for(const k of ['coverage','spill']){
      $(k).textContent=(k==='coverage'?Math.floor:Math.ceil)(score[k]*100)+'%';
      $(k+'-bar').style.width=score[k]*100+'%';
    }
    const gs=assigned(actors,goals);
    for(const [i,b] of [...$('cast').children].entries())b.classList.toggle('ready',fits(actors[i],gs[i]));
  }
  function judge(){
    if(dirty)measure();
    const posed=assigned(actors,goals).every((g,i)=>fits(actors[i],g));
    outcome=score.matched&&(!scene.mirror||posed)?'win':db.hard&&moves>=scene.limit?'fail':'';
    if(outcome==='win'){
      const prev=db.records[index];
      const star=(db.hard&&!assisted)||!!prev?.star;
      // Keep the last performed pose, including interchangeable butterflies.
      db.records[index]={star,best:Math.min(moves,prev?.best||Infinity),frame:actors.map(pack)};
    }
    save();sync();redraw();
  }
  function open(i,reset=false,hard=db.hard){
    cancel();reel=null;burst=null;modal='';$('veil').hidden=true;$('work').inert=false;
    index=i;scene=scenes[i];db.hard=hard;
    const d=!reset&&db.drafts[key()];
    history=d?.history?.slice()||[];moves=d?.moves||0;selected=d?.sel||0;
    actors=d?unpack(i,d.frame):list(i,'start');actors.forEach(confine);
    goals=list(i,'goal');S.buildTarget(goals);
    point=linked=paired=false;partner=selected===0?1:0;hint=0;assisted=!!d?.assisted;dirty=true;
    $('cast').replaceChildren(...actors.map((a,i)=>{
      const b=make('button','');b.className='cast-piece';b.onclick=()=>select(i);
      const icon=make('canvas','');icon.setAttribute('aria-hidden','true');b.append(icon,make('span',''));return b;
    }));
    judge();illustrate();
  }
  function illustrate(){
    S.preview($('reference'),goals,S.targetBox,9);
    [...$('cast').children].forEach((b,i)=>{
      const a=pose(actors[i].kind,[0,0,100,0]);
      S.preview(b.firstChild,[a],worldBox(a),1);
    });
    const a=pose('swallow',[0,0,100,0]),b=pose('wing',[0,0,100,0]);
    S.preview($('seal'),[a,b],{l:-76,r:64,t:-83,b:82},1);
  }
  const name=i=>t(actors[i].kind)+(actors.filter(a=>a.kind===actors[i].kind).length>1?' '+(i+1):'');
  function cue(){
    const a=actors[selected],g=target();
    if(reel)return t('replay')+' · '+(reel.part+1)+' / '+reel.clips.length;
    if(outcome==='fail')return t('miss');
    if(outcome==='win')return t('best')+' '+db.records[index].best+'　✓ '+Object.keys(db.records).length+' / 24';
    if(point)return t('place');
    if(hint){
      const needs=[];
      if(g.flip!==a.flip)needs.push(t('mirror'));
      if(g.distance!==a.distance)needs.push(t('depth')+(hint>1?' '+g.distance+'%':''));
      if(g.angle!==a.angle)needs.push(t('angle')+(hint>1?' '+g.angle+'°':''));
      if(gap(a,g)>.02)needs.push(t('point'));
      return name(selected)+' · '+(needs.join(' · ')||'✓');
    }
    if(paired)return t('paired');
    if(links()&&!exact(a,g))return t('duo');
    if(db.hard&&!moves)return t(scene.duet?'duo':'par');
    if(!moves)return t('hint'+(index+1));
    if(exact(a,g))return name(selected)+' ✓  '+t('choose');
    if(g.flip!==a.flip)return name(selected)+' · '+t('mirror');
    if(gap(a,g)<12&&g.distance!==a.distance)return name(selected)+' · '+t('depth')+(g.distance>a.distance?' +':' −');
    if(gap(a,g)<12&&g.angle!==a.angle)return name(selected)+' · '+t('angle')+(g.angle>a.angle?' +':' −');
    return t('hint'+(index+1));
  }
  const links=()=>linked&&scene.duet&&selected<2;
  function values(){
    const a=actors[selected];
    for(const field of ['distance','angle']){
      $(field).value=a[field];
      $(field+'-value').textContent=a[field]+(field==='angle'?'°':'%');
    }
  }
  function sync(){
    const n=reel?.clips[reel.part].i??index;
    $('reference').parentElement.hidden=!!reel;
    document.querySelector('.meters').hidden=!!reel;
    document.querySelector('.guide h3').hidden=!!reel;
    $('work').classList.toggle('showing',!!reel);
    $('play').textContent=t('play'+chapter(n));
    $('act').textContent=String(n+1).padStart(2,'0')+' / 24';
    $('scene').textContent=t('scene'+(n+1));
    $('modeName').textContent=t(db.hard?'limited':'practice');
    $('mode').setAttribute('aria-pressed',db.hard);
    $('mode').title=t('switch');$('mode').disabled=!!reel;
    $('moves').textContent=moves+(db.hard?' / '+scene.limit:'');
    for(const [i,b] of [...$('cast').children].entries()){
      b.classList.toggle('partner',paired&&i===partner);
      b.lastChild.textContent=b.title=name(i);b.setAttribute('aria-label',name(i));b.setAttribute('aria-pressed',i===selected);
    }
    $('quality-undo').disabled=!history.length;
    $('tools').hidden=!!(outcome||reel);
    $('success').hidden=!outcome&&!reel;
    $('adjust').hidden=!!(outcome||reel)||!scene.depth;
    $('angle-row').hidden=!parts[actors[selected].kind].moving;
    $('mirror').hidden=!scene.mirror;
    $('pair').hidden=!!scene.duet;
    $('pair').setAttribute('aria-pressed',paired);
    $('link').hidden=!scene.duet;
    $('link').setAttribute('aria-pressed',links());
    $('place').setAttribute('aria-pressed',point);
    $('mirror').setAttribute('aria-pressed',!!actors[selected].flip);
    $('hint').setAttribute('aria-pressed',hint>0);
    $('hint').title=t('hint')+' '+hint+'/2';
    screen.classList.toggle('point',point);screen.tabIndex=outcome||reel?-1:0;
    $('cue').textContent=cue();values();
    const win=outcome==='win';
    $('result').textContent=reel?t('replay')+' · '+(reel.part+1)+' / '+reel.clips.length:win?
      ((db.hard&&!assisted?'★ ':'')+t(index===23?'finale':'matched')+(assisted?' · '+t('assisted'):'')):t('fail');
    $('finish-undo').hidden=!!reel||!win||!history.length;
    $('retry').hidden=!!reel;
    $('replay').hidden=!!reel;
    $('replay').textContent=t(win?'replay':'undo');
    $('replay').disabled=!win&&!history.length;
    $('next').textContent=t(reel?'stop':!win?'practice':index===23?'again':'next')+(win&&!reel?' →':'');
    $('storageNotice').hidden=!memoryOnly;
  }
  function select(i){
    if(edit||!free())return;
    if(selected!==i)partner=selected;
    selected=i;hint=0;point=false;
    sync();redraw();
  }
  function begin(type,e){
    if(!free()||edit)return false;
    edit={type,before:clone(actors),id:e?.pointerId,control:e?.currentTarget};
    return true;
  }
  function release(){
    const old=edit;edit=null;screen.classList.remove('held');
    if(old?.id!=null&&old.control?.hasPointerCapture(old.id))old.control.releasePointerCapture(old.id);
  }
  function cancel(){
    if(!edit)return;
    actors=edit.before;release();dirty=true;sync();redraw();
  }
  // Clip the shared displacement against both outlines. Repeated drags must not
  // compress the gap when the second rod reaches the edge of the silk.
  function carry(a,b,start,other,sign){
    b.x=other.x+sign*(a.x-start.x);b.y=other.y+(a.y-start.y);
    confine(b);
    a.x=start.x+sign*(b.x-other.x);a.y=start.y+(b.y-other.y);
  }
  function shift(x,y){
    const start=edit.before[selected],a=actors[selected];
    a.x=x;a.y=y;confine(a);
    if(links()||paired){
      const j=paired?partner:1-selected;
      carry(a,actors[j],start,edit.before[j],paired?1:-1);
    }
  }
  const magnet=()=>clamp(12/mapping.k,10,24);
  function finish(){
    if(!edit)return;
    const {before,type}=edit;
    const a=actors[selected],g=target();
    if(!exact(a,before[selected])){
      if(type==='move'&&gap(a,g)<=magnet())shift(g.x,g.y);
      else if(type==='move'&&index===0&&!paired&&gap(a,actors[partner])<=magnet()){
        // The swallow's two cut-outs share one rivet, even off the target.
        shift(actors[partner].x,actors[partner].y);
      }
      if(type==='angle'&&Math.abs(a.angle-g.angle)<=6)a.angle=g.angle;
      if(type==='distance'&&Math.abs(a.distance-g.distance)<=5)a.distance=g.distance;
      confine(a);
    }
    release();
    if(!actors.every((p,i)=>exact(p,before[i]))){
      history.push(before.map(pack));if(history.length>80)history.shift();
      moves++;point=false;
      if(exact(a,g)){
        hint=0;
        if(!reduce.matches)burst={x:a.x,y:a.y,start:performance.now()};
      }
    }else actors=before;
    dirty=true;judge();
    if(outcome)$(outcome==='win'?'next':'retry').focus({preventScroll:true});
  }
  function undo(){
    if(modal||edit||reel||!history.length)return;
    actors=unpack(index,history.pop());moves--;hint=0;point=false;burst=null;dirty=true;judge();
  }
  function world(e){
    const rect=screen.getBoundingClientRect(),{x,y,k}=mapping;
    return {x:(e.clientX-rect.left-x)/k,y:(e.clientY-rect.top-y)/k};
  }
  function pick(p,touch){
    const ids=[selected,...actors.map((_,i)=>i).reverse().filter(i=>i!==selected)];
    for(const i of ids)if(gap(actors[i],p)*mapping.k<9)return i;
    for(const radius of [0,(touch?10:4)/mapping.k])
      for(const i of ids)
        if([[radius,0],[-radius,0],[0,radius],[0,-radius]].some(([x,y])=>S.hit(actors[i],{x:p.x+x,y:p.y+y})))return i;
    return selected;
  }
  // The board uses pointer capture. Suppress the browser's compatibility
  // gestures so a fast drag cannot consume the following button tap.
  screen.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  screen.addEventListener('pointerdown',e=>{
    if(edit||!free()||e.button!==0||!e.isPrimary)return;
    const p=world(e),g=S.grip(actors[selected]),touch=e.pointerType==='touch';
    const rotate=!point&&g&&gap(p,g)*mapping.k<=(touch?16:11)&&gap(p,g)<gap(p,actors[selected]);
    if(!rotate&&!point){
      const id=pick(p,touch);if(id!==selected)select(id);
    }
    begin(rotate?'angle':'move',e);edit.p=p;
    if(rotate)Object.assign(edit,{g,initial:Math.atan2(p.y-g.py,p.x-g.px)});
    screen.setPointerCapture(e.pointerId);screen.classList.add('held');screen.focus({preventScroll:true});
    if(point)drag(e);
  });
  function drag(e){
    if(!edit||edit.control!==screen||edit.id!==e.pointerId)return;
    const p=world(e),a=actors[selected],src=edit.before[selected];
    if(edit.g){
      const {g,initial}=edit,diff=Math.atan2(p.y-g.py,p.x-g.px)-initial;
      const change=Math.atan2(Math.sin(diff),Math.cos(diff))*180/Math.PI;
      a.angle=clamp(Math.round(src.angle+(a.flip?-change:change)),-65,65);
      a.x=src.x;a.y=src.y;confine(a);values();
    }else if(point)shift(p.x,p.y);
    else shift(src.x+p.x-edit.p.x,src.y+p.y-edit.p.y);
    dirty=true;redraw();
  }
  screen.addEventListener('pointermove',drag);
  screen.addEventListener('pointerup',e=>{
    if(edit?.control===screen&&edit.id===e.pointerId){drag(e);finish();}
  });
  function nudge(key,step){
    const [dx,dy]=dirs[key],a=actors[selected];shift(a.x+dx*step,a.y+dy*step);dirty=true;redraw();
  }
  screen.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||!dirs[e.key]||!free()||edit&&edit.type!=='keys')return;
    e.preventDefault();if(!edit)begin('keys');nudge(e.key,e.shiftKey?1:5);
  });
  screen.addEventListener('keyup',e=>{if(dirs[e.key]&&edit?.type==='keys')finish();});
  screen.addEventListener('blur',()=>{if(edit?.type==='keys')finish();});
  Object.keys(dirs).forEach((key,i)=>{
    const b=make('button','←↑↓→'[i]);b.dataset.dir=key;
    b.onclick=()=>{if(begin('keys')){nudge(key,2);finish();}};$('arrows').append(b);
  });
  for(const field of ['distance','angle']){
    const input=$(field);
    input.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||!begin(field,e)){e.preventDefault();return;}
      if(e.pointerType==='touch')edit.startX=e.clientX;
      input.setPointerCapture(e.pointerId);
    });
    function updateField(){
      if((!edit&&!begin(field))||edit?.type!==field){values();return;}
      const a=actors[selected],src=edit.before[selected];
      a[field]=Number(input.value);a.x=src.x;a.y=src.y;confine(a);values();dirty=true;redraw();
    }
    input.addEventListener('input',updateField);
    input.addEventListener('change',()=>{if(edit?.type===field&&edit.id==null)finish();});
    input.addEventListener('pointerup',e=>{
      if(edit?.type!==field||edit.id!==e.pointerId)return;
      // Some touch browsers send pointer moves below their range drag
      // threshold but leave the value unchanged. Honour that fine adjustment.
      if(edit.startX!=null && actors[selected][field]===edit.before[selected][field]){
        const dx=e.clientX-edit.startX;
        if(Math.abs(dx)>=3){
          const travel=Math.max(1,input.getBoundingClientRect().width-16);
          input.valueAsNumber+=Math.round(dx*(input.max-input.min)/travel);
          updateField();
        }
      }
      finish();
    });
  }
  for(const el of [screen,$('angle'),$('distance')])for(const event of ['pointercancel','lostpointercapture'])
    el.addEventListener(event,e=>{if(edit?.id===e.pointerId)cancel();});
  $('finish-undo').onclick=$('quality-undo').onclick=undo;
  $('reset').onclick=()=>{if(!edit)open(index,true);};
  $('mode').onclick=()=>{if(!edit)open(index,false,!db.hard);};
  $('place').onclick=()=>{if(!edit){point=!point;sync();redraw();}};
  $('pair').onclick=()=>{if(!edit&&free()&&!scene.duet){paired=!paired;hint=0;sync();redraw();}};
  $('link').onclick=()=>{if(!edit){if(selected>1)select(0);linked=!linked;sync();redraw();}};
  $('mirror').onclick=()=>{if(begin('flip')){actors[selected].flip^=1;confine(actors[selected]);finish();}};
  $('hint').onclick=()=>{
    if(edit)return;
    point=false;
    const gs=assigned(actors,goals);
    if(exact(actors[selected],gs[selected])){
      const i=actors.findIndex((a,j)=>!exact(a,gs[j]));
      if(i>=0)select(i);
    }
    hint=(hint+1)%3;if(hint===2){assisted=true;save();}
    sync();redraw();
  };
  function redraw(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);}
  function dot(x,y,r,color,line='#673e26'){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    ctx.strokeStyle=line;ctx.stroke();
  }
  function rod(a,i,k){
    const endX=a.x+(i%2?-1:1)*-38, endY=H+mapping.y/k+2;
    const active=i===selected||links()&&i<2||paired&&i===partner;
    ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(endX,endY);
    ctx.strokeStyle=active?'#6d4027':'#714f3399';ctx.lineWidth=(active?3.6:2.4)/k;ctx.stroke();
    ctx.strokeStyle=active?'#f4bc62':'#f6d79195';ctx.lineWidth=1.4/k;ctx.stroke();
  }
  function cross(pos,k,hot){
    ctx.save();ctx.translate(pos.x,pos.y);ctx.scale(1/k,1/k);
    ctx.lineWidth=1.7;dot(0,0,hot?12:9,'#fff6c999',hot?'#245e44':'#6e4c34');
    ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(6,0);ctx.moveTo(0,-6);ctx.lineTo(0,6);ctx.stroke();
    ctx.restore();
  }
  function draw(now){
    frame=0;
    if(dirty)measure();
    const {w,h,dpr}=fitCanvas(screen);if(!w||!h)return;
    const k=Math.min(w/W,h/H),x=(w-W*k)/2,y=(h-H*k)/2;
    mapping={x,y,k};
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    ctx.translate(x,y);ctx.scale(k,k);
    const playing=!reel&&outcome!=='win',a=actors[selected],g=target();
    const hot=edit?.type==='move'&&gap(a,g)<=magnet();
    if(playing){
      ctx.drawImage(S.stencil,0,0,W,H);
      if(hint){
        ctx.save();ctx.globalAlpha=.48;drawActor(ctx,g,true);ctx.restore();
      }
      actors.forEach((p,i)=>rod(p,i,k));
      if(links()||paired){
        ctx.save();ctx.strokeStyle='#565a41';ctx.lineWidth=1.5/k;ctx.setLineDash([5/k,4/k]);
        ctx.beginPath();const mate=actors[paired?partner:1-selected];
        ctx.moveTo(a.x,a.y);ctx.lineTo(mate.x,mate.y);ctx.stroke();ctx.restore();
      }
    }
    const team=reel?perform(now):actors;
    // Offset shadow is strongest away from the lamp. No soft filter runs on the engraved lines.
    for(const p of team){
      ctx.save();ctx.translate(-2-p.distance*.025,3);
      ctx.globalAlpha=.21*(p.alpha??1);drawActor(ctx,p,false);ctx.restore();
    }
    for(const p of team){
      ctx.save();ctx.globalAlpha=p.alpha??1;drawActor(ctx,p,true);ctx.restore();
    }
    if(playing){
      ctx.lineWidth=1/k;
      actors.forEach((p,i)=>{
        const active=i===selected||links()&&i<2||paired&&i===partner;
        dot(p.x,p.y,(active?5:3)/k,active?'#fee6a0':'#d5b479');
        if(active)dot(p.x,p.y,1.8/k,'#814627');
      });
      if(paired){
        ctx.save();ctx.lineWidth=2/k;ctx.strokeStyle='#2f6555';ctx.setLineDash([4/k,3/k]);
        for(const joint of [a,actors[partner]]){
          ctx.beginPath();ctx.arc(joint.x,joint.y,10/k,0,Math.PI*2);ctx.stroke();
        }
        ctx.restore();
      }
      S.drawHandle(ctx,a,k);
      if(hint>1||hot||index===0&&!exact(a,g)){
        ctx.save();ctx.strokeStyle='#905434';ctx.lineWidth=1.3/k;ctx.setLineDash([3/k,4/k]);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(g.x,g.y);ctx.stroke();ctx.restore();cross(g,k,hot);
      }
    }
    if(burst&&!modal&&!reel){
      const u=(now-burst.start)/450;
      if(u>=1)burst=null;
      else {
        ctx.save();ctx.translate(burst.x,burst.y);ctx.scale(1/k,1/k);ctx.globalAlpha=1-u;ctx.lineWidth=1.7;
        ctx.strokeStyle='#fff8c9';
        for(let j=0;j<10;j++){
          ctx.rotate(Math.PI/5);ctx.beginPath();ctx.moveTo(10+21*u,0);ctx.lineTo(19+21*u,0);ctx.stroke();
        }
        ctx.restore();redraw();
      }
    }
  }
  function replay(ch){
    cancel();dismiss();
    const clips=[];
    for(let i=ch===-1?0:ch*6;i<(ch===-1?24:ch*6+6);i++){
      const record=db.records[i];
      if(!record)continue;
      const end=unpack(i,record.frame),previous=clips.at(-1);
      const continuous=i%6!==0&&chapter(i)!==0&&previous?.i===i-1&&end.every((p,j)=>previous.end[j].kind===p.kind);
      clips.push({i,end,start:continuous?previous.end:list(i,'start'),fade:i===22&&previous?.i===21?previous.end:null});
    }
    if(!clips.length)return;
    reel={clips,part:0,time:0,prev:0};
    sync();redraw();$('next').focus({preventScroll:true});
  }
  function stop(){
    reel=null;burst=null;sync();redraw();
  }
  function perform(now){
    const r=reel;
    if(!modal&&!document.hidden){
      if(r.prev)r.time+=Math.min(80,now-r.prev);
      r.prev=now;redraw();
    }
    if(r.time>2250){
      if(r.part+1===r.clips.length){stop();return actors;}
      r.part++;r.time=0;sync();
    }
    const {start,end,fade}=r.clips[r.part];
    const team=end.map((p,j)=>{
      if(reduce.matches)return p;
      const a=start[j],u=clamp((r.time-j*100)/1250,0,1),ease=u*u*(3-2*u);
      const wave=Math.sin(Math.PI*u),b={...p};
      for(const f of ['x','y','distance','angle'])b[f]=a[f]+(p[f]-a[f])*ease;
      b.y-=wave*(j+1)*4;
      if(a.flip!==p.flip){
        b.flip=u<.5?a.flip:p.flip;
        b.alpha=.22+.78*Math.abs(Math.cos(Math.PI*u));
      }
      return b;
    });
    if(fade&&!reduce.matches&&r.time<700){
      const alpha=r.time/700;
      for(const j of [0,1]){
        team[j].alpha=alpha;
        team.push({...fade[j],alpha:1-alpha});
      }
    }
    return team;
  }
  $('retry').onclick=()=>open(index,true);
  $('replay').onclick=()=>outcome==='win'?replay(chapter(index)):undo();
  $('next').onclick=()=>{
    if(reel){stop();return;}
    if(outcome==='fail')open(index,false,false);
    else if(outcome==='win'){
      const i=(index+1)%24;
      const draft=db.drafts[(db.hard?'c':'p')+i];
      const team=draft&&unpack(i,draft.frame),targets=list(i,'goal');
      const done=team&&S.matches(team,targets)&&(!scenes[i].mirror||assigned(team,targets).every((g,j)=>fits(team[j],g)));
      open(i,!!done);
    }
    if(!outcome)screen.focus({preventScroll:true});
  };

  function dismiss(){
    const prev=modal;
    modal='';$('work').inert=false;$('veil').hidden=true;
    if(reel)reel.prev=0;
    if(prev)$(prev).focus({preventScroll:true});
    redraw();
  }
  function panel(which){
    cancel();modal=which;
    if(reel)reel.prev=0;
    $('veil').hidden=false;$('work').inert=true;
    $('caption').textContent=t(which);
    const copy=$('copy');copy.replaceChildren();
    if(memoryOnly)copy.append(make('p',t('memory')));
    if(which==='book'){
      const tally=Object.values(db.records);
      const best=make('p','✓ '+tally.length+' / 24　 ★ '+tally.filter(r=>r.star).length+' / 24');
      best.id='bestline';
      const show=make('button','▷ '+t('replay')+' × '+tally.length);
      show.disabled=!tally.length;show.onclick=()=>replay(-1);best.append(show);copy.append(best);
      for(let ch=0;ch<4;ch++){
        const title=make('h3',t('play'+ch)),list=make('div','');list.className='list';
        const play=make('button','▷ '+t('replay'));play.onclick=()=>replay(ch);play.disabled=true;title.append(play);
        for(let i=ch*6;i<ch*6+6;i++){
          const rec=db.records[i],b=make('button',''),d=db.drafts[(db.hard?'c':'p')+i];
          if(rec)play.disabled=false;
          b.setAttribute('aria-pressed',i===index);
          b.append(make('small',(i+1)+(rec?'　'+(rec.star?'★':'✓')+' '+rec.best:d?.moves?' …':'')),make('span',t('scene'+(i+1))));
          b.onclick=()=>open(i);list.append(b);
        }
        copy.append(title,list);
      }
    }else if(which==='pause'){
      copy.append(make('h3',t('scene'+((reel?.clips[reel.part].i??index)+1))),make('p',cue()));
    }else{
      for(const key of ['helpMove','helpLight','helpScore','helpPose','helpPair','helpLink','helpMode'])copy.append(make('p',t(key)));
    }
    $('close').focus({preventScroll:true});copy.scrollTop=0;
    if(which==='book')copy.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'});
  }
  for(const id of ['book','pause','help'])$(id).onclick=()=>modal===id?dismiss():panel(id);
  $('close').onclick=dismiss;
  $('veil').onclick=e=>{if(e.target===$('veil'))dismiss();};
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
      if(modal)dismiss();else if(edit)cancel();else if(reel)stop();else panel('pause');
    }
    if(!modal&&!reel&&!e.altKey&&!e.shiftKey&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
      e.preventDefault();undo();
    }
  });
  function localize(){
    for(const b of document.querySelectorAll('[data-key]')){
      const text=t(b.dataset.key);
      b.title=text;b.setAttribute('aria-label',text);
      if(!b.querySelector('span'))b.append(make('span',''));
      b.querySelector('span').textContent=text;
    }
    for(const b of $('arrows').children)b.title=t('fine')+' '+b.textContent;
    $('storageNotice').title=t('memory');
    sync();if(modal)panel(modal);illustrate();redraw();
  }
  const notice=make('span','!');notice.id='storageNotice';notice.hidden=true;$('mode').append(notice);
  window.addEventListener('boopland:languagechange',localize);
  function suspend(){
    cancel();
    if(!modal&&reel)panel('pause');
  }
  window.addEventListener('blur',suspend);
  document.addEventListener('freeze',suspend);
  window.addEventListener('resize',cancel);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',redraw);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      suspend();
      if(frame)cancelAnimationFrame(frame);frame=0;
    }else redraw();
  });
  read();open(window.BooplandFeed?.pick(scenes.length) ?? db.index);localize();
  const observer=new ResizeObserver(()=>{
    illustrate();redraw();
  });
  observer.observe(screen);observer.observe($('reference'));observer.observe($('cast'));
})();
