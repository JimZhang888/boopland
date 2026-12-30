(() => {
  'use strict';
  const E=window.PaperStack,Art=window.StackArt,$=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d');
  const t=(key,values)=>BooplandI18n.t('paperStack.'+key,values);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveKey='boopland-stack-plans-v1',oldKey='boopland-stack-best';
  let records=readRecords(),id=0,game=E.createGame(),mode='ready',startBest=records[0].height;
  let sound=read('boopland-stack-sound')==='on',audio=null;
  let particles=[],debris=[],settle=0,feedback=null,feedbackTime=0;
  let width=1,height=1,scale=1,last=0,raf=0,clock=0,finishDelay=0;
  const demo=Array.from({length:6},(_,i)=>({x:-80+i*2,z:-80+i*1.5,w:160-i*4,d:160-i*3,y:i*E.STEP}));
  const focus=()=>canvas.focus({preventScroll:true});
  function read(key){try{return (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key);}catch{return null;}}
  let pendingBest=false;
  function write(key,value){
    try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,String(value));return true;}
    catch{return false;}
  }
  function readRecords(){
    let data;
    try{data=JSON.parse(read(saveKey));}catch{}
    const valid=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:0;
    return E.plans.map(({limit},i)=>{
      const row=Array.isArray(data)?data[i]:null;
      const height=i?valid(row?.height,limit):Math.max(valid(Number(read(oldKey))),valid(row?.height));
      return {height,seal:i&&height===limit?valid(row?.seal,2):0,streak:valid(row?.streak,height),tickets:valid(row?.tickets,height)};
    });
  }
  function mergeRecords(){
    readRecords().forEach((row,i)=>{
      for(const key in row)records[i][key]=Math.max(records[i][key],row[key]);
    });
  }
  function save(){
    mergeRecords();
    const row=records[id];
    row.height=Math.max(row.height,game.score);
    row.streak=Math.max(row.streak,game.bestStreak);
    row.tickets=Math.max(row.tickets,game.tickets);
    if(game.won)row.seal=Math.max(row.seal,game.spent?1:2);
    pendingBest=!write(saveKey,JSON.stringify(records));
    if(!id&&!write(oldKey,row.height))pendingBest=true;
  }
  function unlockAudio(){
    if(!sound)return;
    try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{audio=null;}
  }
  function tone(perfect=false,miss=false){
    if(!sound||!audio||audio.state!=='running')return;
    const at=audio.currentTime,notes=miss?[220,165]:perfect?[440,554.37,659.25]:[329.63];
    notes.forEach((frequency,i)=>{const oscillator=audio.createOscillator(),gain=audio.createGain(),when=at+i*.065;oscillator.type='sine';oscillator.frequency.value=frequency*(perfect?Math.pow(2,Math.min(game.streak-1,7)/12):1);gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(.045,when+.012);gain.gain.exponentialRampToValueAtTime(.001,when+.22);oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(when);oscillator.stop(when+.25);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};});
  }
  const themeKeys=['endless','post','light','tower'];
  function title(i){
    return t(themeKeys[E.plans[i].theme])+(i?' '+['Ⅰ','Ⅱ','Ⅲ'][(i-1)%3]:'');
  }
  function populate(container){
    for(let theme=0;theme<4;theme++){
      const row=document.createElement('div'),art=document.createElement('canvas');
      art.width=224;art.height=200;art.setAttribute('aria-hidden','true');Art.illustrate(art,theme);
      const heading=document.createElement('strong'),buttons=document.createElement('div');
      heading.textContent=t(themeKeys[theme]);buttons.className='plans';
      row.className='plan-row'+(game.plan.theme===theme?' active':'');
      row.append(art,heading,buttons);
      E.plans.forEach((plan,i)=>{
        if(plan.theme!==theme)return;
        const b=document.createElement('button'),seal=records[i].seal;
        b.dataset.plan=i;b.textContent=i?['Ⅰ','Ⅱ','Ⅲ'][(i-1)%3]:'∞  ·  '+t('best')+' '+records[0].height;
        const stamp=document.createElement('span');stamp.textContent=['','✓','★'][seal];b.append(stamp);
        if(seal===2)stamp.className='gold';
        b.title=title(i)+(i?' · '+plan.limit+' '+t('layers')+' '+stamp.textContent:'');
        b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(i===id));
        b.disabled=mode==='ending'||(container===$('choices')&&['playing','paused'].includes(mode));
        b.addEventListener('click',()=>selectPlan(i));buttons.append(b);
      });
      container.append(row);
    }
  }
  let menuState='';
  function updateMenus(){
    const key=[mode,id,BooplandI18n.language,records[0].height,...records.map(r=>r.seal)].join('/');
    if(menuState!==key){
      menuState=key;$('choices').replaceChildren();populate($('choices'));
      $('progress').textContent=records.filter(r=>r.seal).length+' / 9';
    }
    if($('plans').open){
      $('copies').replaceChildren();populate($('copies'));
      $('plans-note').textContent=t(mode==='paused'?'leave':'seals');
    }
  }
  function selectPlan(i){
    if($('plans').open)$('plans').close();
    if(mode==='paused'&&id===i){focus();return;}
    id=i;reset();updateUI();render();focus();
  }
  function mission(){
    if(!id){
      const row=records[0];
      if(mode==='ready')return t('records',{streak:row.streak,count:row.tickets});
      return t('chain',{count:game.streak})+'   ·   ◆ '+game.tickets+'   ·   '+size();
    }
    const list=E.goals(game).map(g=>(g.ok?'✓ ':'')+t(g.key)+' '+g.value+'/'+g.need);
    return list.join('  ·  ')||t('reach',{count:game.plan.limit});
  }
  function size(){
    const b=game.blocks.at(-1);
    return [b.w,b.d].map(x=>x<1?'<1':Math.floor(x)).join(' × ');
  }
  function hint(){
    if(mode==='ready')return t('align');
    if(mode==='paused')return t('resumeHint');
    if(mode==='ending'||mode==='over'){
      if(game.won)return t(game.spent?'challenge':'gold');
      if(!id||game.score<game.plan.limit)return t('endHint');
      const missing=E.goals(game).find(g=>!g.ok)?.key;
      return t(missing==='tickets'?'tradeHint':missing==='width'?'narrow':'align');
    }
    const a=game.active;
    if(!a)return t('chain',{count:game.streak})+'  ·  ◆ '+game.tickets+'  ·  '+size();
    const aim=E.aim(game);
    if(Math.min(a.w,a.d)<28&&game.tape)return t('narrow');
    if(!game.score)return t('align');
    const tempo=t(a.slow?'slowed':a.wave<0?'ease':a.wave>0?'rush':'even');
    return tempo+' · '+(aim.marker===null?t('chain',{count:game.streak}):t('tradeHint'));
  }
  function updateUI(){
    const row=records[id];
    $('height').style.fontSize=game.score>=10000?'12px':'';
    $('height').textContent=String(game.score).padStart(2,'0');$('best').textContent=String(row.height).padStart(2,'0');
    $('best').style.fontSize=row.height>=10000?'12px':'';
    $('limit').textContent=id?'/'+game.plan.limit:'';
    $('title').textContent=!id&&mode==='ready'?t('plans')+' · '+title(id):title(id);$('choose').disabled=mode==='ending';
    $('choose').setAttribute('aria-label',t('plans')+' · '+title(id));
    $('mission').textContent=mission();$('overlay').hidden=mode!=='paused'&&mode!=='over';
    $('action-label').textContent=t({ready:'start',playing:'drop',paused:'resume',over:'again',ending:'again'}[mode]);
    $('action-symbol').textContent=mode==='playing'?'↓':'↗';$('action').disabled=mode==='ending';
    $('hint').textContent=hint();$('pause').disabled=!['playing','paused'].includes(mode);
    $('pause').setAttribute('aria-label',t(mode==='paused'?'resume':'pause'));
    $('pause-symbol').setAttribute('d',mode==='paused'?'m8 5 11 7-11 7Z':'M8 5v14M16 5v14');
    $('restart').hidden=mode!=='paused';$('kit').hidden=!['playing','ending'].includes(mode);
    $('tape').textContent=game.tape+'/3';
    for(const tool of ['patch','slow','pivot']){$(tool).disabled=!E.canUse(game,tool);$(tool).title=t(tool==='pivot'?'pivotHelp':'tools');}
    $('pivot').setAttribute('aria-pressed',String(!!game.active?.pivoted));
    $('slow').setAttribute('aria-pressed',String(!!game.active?.slow));
    $('keyboard-hint').hidden=!['ready','over'].includes(mode);
    $('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',t(sound?'soundOff':'soundOn'));
    $('sound-wave').setAttribute('d',sound?'M17 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14':'m17 9 5 6m0-6-5 6');
    $('result').hidden=mode!=='over';$('result-height').textContent=game.score;
    $('next').hidden=mode!=='over'||!game.won;
    if(mode==='paused'){
      $('overlay-title').textContent=t('paused');$('overlay-copy').textContent=t('pauseCopy');
      $('result-note').textContent=size()+' · ◆ '+game.tickets+' · '+t('tape')+' '+game.tape;
    }
    if(mode==='over'){
      const win=game.won,miss=game.score!==game.plan.limit||!id;
      $('overlay-title').textContent=win?(game.spent?'✓ ':'★ ')+t('complete'):t(miss?'miss':'short');
      $('overlay-copy').textContent=win?title(id):miss?t('ruleMiss')+(game.score>startBest?' '+t('newBest'):''):mission();
      $('result-note').textContent=t('resultNote',{count:game.perfects,streak:game.bestStreak})+' · ◆ '+game.tickets;
      $('next').textContent=title((id+1)%E.plans.length)+' →';
    }
    if(!$('overlay').hidden){
      if(pendingBest)$('result-note').textContent+=' · '+BooplandI18n.t('common.sessionOnly');
      Art.illustrate($('stamp'),game.plan.theme);
    }
    if(feedback)$('feedback').textContent=feedbackText();
    updateMenus();requestFrame();
  }
  function reset(){
    mergeRecords();startBest=records[id].height;game=E.createGame(id);mode='ready';
    debris=[];particles=[];settle=0;feedback=null;feedbackTime=0;finishDelay=0;$('feedback').hidden=true;
  }
  function start(){
    unlockAudio();reset();E.spawn(game);mode='playing';last=performance.now();updateUI();render();focus();
  }
  function pause(){
    if(mode!=='playing')return;mode='paused';audio?.suspend().catch(()=>{});updateUI();
  }
  function dialogOpen(){return $('help-dialog').open||$('plans').open;}
  function resume(){if(mode!=='paused'||dialogOpen())return;if(pendingBest)save();unlockAudio();mode='playing';last=performance.now();updateUI();focus();}
  function feedbackText(){
    const {key,values,gain}=feedback;
    return t(key,values)+(gain?' · '+t('tape')+' +1':'');
  }
  function flash(key,values,gain){
    feedback={key,values,gain};feedbackTime=.93;
    $('feedback').textContent=feedbackText();$('feedback').hidden=false;
  }
  function tool(name){
    if(mode!=='playing'||!E.use(game,name))return;
    flash(name==='pivot'?'pivot':name==='slow'?'slowed':'patched');updateUI();render();focus();
  }
  function place(){
    if(mode!=='playing'||settle>0)return;
    unlockAudio();const result=E.drop(game);if(!result)return;
    const miss=result.type==='miss';
    if(result.cut)debris.push({...result.cut,age:0,sign:result.direction,miss,index:game.score+(miss?1:0)});
    if(miss){mode='ending';finishDelay=.7;flash('miss');tone(false,true);updateUI();render();return;}
    settle=.2;
    if(result.type==='perfect'){
      flash(result.bonus?'triple':result.streak>1?'combo':'perfect',{count:result.streak},result.gain);tone(true);
    }else{
      flash(result.ticket?'collected':'cut',{count:Math.ceil(result.cut[result.axis==='x'?'w':'d'])},result.gain);tone();
    }
    if(!reduced){
      const b=result.block;
      for(let i=0;i<16;i++){
        const angle=Math.PI*2*i/16;
        const edge=result.cut?(result.direction>0?1:0):null;
        const x=edge!==null&&result.axis==='x'?edge:(1+Math.cos(angle))*.5;
        const z=edge!==null&&result.axis==='z'?edge:(1+Math.sin(angle))*.5;
        particles.push({x:b.x+b.w*x,z:b.z+b.d*z,y:b.y+8,age:0,
          vx:(x-.5)*128,vz:(z-.5)*128,vy:40+Math.random()*100,gold:result.ticket||!result.cut});
      }
    }
    if(game.over){mode='ending';finishDelay=.7;}
    save();updateUI();render();
  }
  function act(){if(dialogOpen())return;if(mode==='ready'||mode==='over')start();else if(mode==='paused')resume();else place();}
  let ox=0,oz=0,oy=0,cy=0;
  function resize(){
    const rect=$('stage').getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);
    const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);render();
  }
  function project(x,z,y){return {x:width/2+(x-ox-z+oz)*.86*scale,y:cy+((x-ox+z-oz)*.36-(y-oy))*scale};}
  function path(points,fill,stroke,w=1,dash=[]){
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.setLineDash(dash);ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();ctx.setLineDash([]);}
  }
  const veneer=typeof Image==='function'?new Image():null;
  if(veneer)veneer.src='../../assets/paper-play/oak.webp';
  function corners(b,y=b.y){
    return [project(b.x,b.z,y),project(b.x+b.w,b.z,y),project(b.x+b.w,b.z+b.d,y),project(b.x,b.z+b.d,y)];
  }
  function block(b,index,active=false){
    const colors=Art.palettes[game.plan.theme],color=colors[index%colors.length];
    const [a,r,c,l]=corners(b);
    if(a.y>height+40||c.y<-80)return;
    const down=v=>({x:v.x,y:v.y+E.STEP*scale});
    const edge=active?'#654329':'#875e3ded',lw=Math.max(.8,Math.min(1.55,scale*1.4));
    path([l,c,down(c),down(l)],color,edge,lw);
    path([l,c,down(c),down(l)],'#813f1424');
    path([r,c,down(c),down(r)],'#f5d6a6',edge,lw);
    path([a,r,c,l],color,edge,lw);
    if(veneer?.naturalWidth){
      ctx.save();ctx.clip();ctx.globalAlpha*=.24;
      ctx.drawImage(veneer,l.x,a.y,Math.max(1,r.x-l.x),Math.max(1,c.y-a.y));ctx.restore();
    }
    const front=(u,v)=>project(b.x+b.w*u,b.z+b.d,b.y-E.STEP*v);
    const side=(u,v)=>project(b.x+b.w,b.z+b.d*u,b.y-E.STEP*v);
    const top=(u,v)=>project(b.x+b.w*u,b.z+b.d*v,b.y);
    if(b.w*scale>18){
      path([front(.02,.23),front(.44,.24),front(.96,.2)],null,'#fff7ddba');
      path([front(.06,.56),front(.5,.53),front(.84,.57)],null,'#79412085',.86);
      path([front(.18,.76),front(.42,.74),front(.94,.76)],null,'#844d305e',.8);
    }
    if(b.d*scale>20){
      path([side(.02,.12),side(.52,.14),side(.98,.12)],null,'#fff7ddc9');
      for(let i=0;i<7;i++){
        const q=.07+i*.12+(i%3)*.04;
        path([side(q,.84),side(q+.048,.44-(i%3)*.1)],null,'#95683785',.82);
      }
    }
    if(Math.min(b.w,b.d)*scale>24){
      path([top(.06,.06),top(.94,.06),top(.94,.94),top(.06,.94),top(.06,.06)],null,'#fffbea',lw,[4,3]);
      path([top(.01,.98),top(.98,.98),top(.98,.01)],null,'#fff0c9ac');
      for(let i=0;i<9;i++){
        const x=.1+(i%5)*.16,z=.1+(i%7)*.12;
        path([top(x,z),top(x+.09,z+.01)],null,'#6253433b',.77);
      }
    }
    if(game.plan.theme&&index>0&&index%2===0&&b.w*scale>48){
      for(let i=0;i<3;i++){
        const x=.18+i*.29,w=.086;
        path([front(x,.2),front(x+w,.2),front(x+w,.8),front(x,.8)],'#fff0b8','#8e6345',.8);
        path([front(x+w/2,.22),front(x+w/2,.78)],null,'#af7d4a',.7);
      }
    }
  }
  function gauge(a){
    const target=E.aim(game),y=height<260?19:26;
    const half=Math.min(width*.426,235),unit=half/a.range,dir=a.axis==='x'?1:-1,x=width/2;
    const range=target.safe*unit;
    ctx.fillStyle='#eac1ac';ctx.fillRect(x-half,y-4,2*half,8);
    ctx.fillStyle='#b7cab0';ctx.fillRect(x-range,y-4,2*range,8);
    for(let i=-10;i<=10;i++){
      const sx=x+half*i/10;
      path([{x:sx,y:y+6},{x:sx,y:y+(i%5?9:13)}],null,'#86613c91');
    }
    const p=unit*target.perfect;
    ctx.fillStyle='#456f50';ctx.fillRect(x-p,y-7,2*p,14);
    path([{x,y:y+8},{x,y:y+15}],null,'#456f50',2);
    if(target.marker!==null){
      const xx=x+dir*unit*target.marker,r=target.radius*unit;
      ctx.fillStyle='#efa92e';ctx.fillRect(xx-r,y-6,2*r,12);
      path([{x:xx,y:y+4},{x:xx-5,y:y+10},{x:xx,y:y+16},{x:xx+5,y:y+10}],'#ffc759','#996128');
    }
    const xx=x+dir*target.delta*unit;
    path([{x:xx-7,y:y-16},{x:xx+7,y:y-16},{x:xx,y:y-6}],'#74462c','#74462c');
    path([{x:xx,y:y-6},{x:xx,y:y+5}],null,'#fffbee',1.8);
  }
  function render(){
    const ready=mode==='ready',blocks=ready?demo:game.blocks,top=blocks.at(-1);
    const a=game.active;
    ctx.clearRect(0,0,width,height);ctx.lineCap=ctx.lineJoin='round';
    const room=ready?0:(height<260?54:75);
    const available=height-room;
    const extent=ready?440:Math.max(345,(top.w+top.d+2*Math.min(E.RANGE,Math.max(top.w,top.d)+45))*.86+14);
    scale=Math.max(.05,Math.min(width/extent,available/(ready?357:338),1.92));
    ox=top.x+top.w/2;oz=top.z+top.d/2;oy=top.y;
    const lift=settle/.2;
    cy=room+available*.5+(ready?-29:54)*scale;
    if(!ready)cy+=Math.min(game.score,5)*-5*scale+lift*15*scale;
    const pt=project(0,0,-E.STEP-4);
    if(pt.y<height+60){
      ctx.fillStyle='#b1834c22';ctx.beginPath();ctx.ellipse(pt.x,pt.y+9*scale,153*scale,45*scale,0,0,Math.PI*2);ctx.fill();
    }
    for(let i=Math.max(0,blocks.length-36);i<blocks.length;i++){
      const b=blocks[i];block(b===top&&lift?{...b,y:b.y+22*lift*lift}:b,b.y/E.STEP);
    }
    for(const b of debris){
      const age=b.age,shift=b.sign*(48*age+86*age*age);
      const piece={...b,[b.axis]:b[b.axis]+shift,y:b.y+22-42*age-478*age*age};
      const p=project(piece.x+b.w/2,piece.z+b.d/2,piece.y-12);
      ctx.save();ctx.globalAlpha=Math.max(0,1-age/.79);
      ctx.translate(p.x,p.y);ctx.rotate(b.sign*(b.axis==='x'?1:-1)*age*(reduced?0:2.9));ctx.translate(-p.x,-p.y);
      block(piece,b.index);ctx.restore();
      if(b.miss)Art.bird(ctx,p.x,cy-70*scale,scale,clock,b.sign,'miss');
    }
    const moving=ready?{...top,x:top.x+55+(reduced?0:23*Math.sin(clock*.9)),y:top.y+E.STEP,axis:'x',origin:top.x}:a;
    if(moving){
      const v=moving,base=top.y+E.STEP;
      const center=project(v.x+v.w/2,v.z+v.d/2,base+22);
      const dir=(v.axis==='x'?1:-1)*(game.phase<2?1:-1);
      const target=corners(top,base);
      const perfect=!ready&&Math.abs(E.aim(game).delta)<=E.aim(game).perfect;
      path([...target,target[0]],perfect?'#609d6866':'#94804e20',perfect?'#476a44':'#795431',1.4,[5,4]);
      for(const i of [1,3])path([target[i],{x:target[i].x,y:target[i].y+24*scale}],null,'#8a612f9c',1,[3,3]);
      if(!ready){
        const from={...v,[v.axis]:v.origin-v.range},to={...v,[v.axis]:v.origin+v.range};
        path([from,to].map(b=>project(b.x+b.w/2,b.z+b.d/2,base+22)),null,'#84614068',1,[4,6]);
      }
      ctx.save();
      path(corners(top),'#73533005');ctx.clip();path(corners(v,top.y+3),'#48382738');ctx.restore();
      block({...v,y:base+22},ready?6:game.score+1,true);
      Art.bird(ctx,center.x,center.y,scale*(ready?1.18:.97),reduced?0:clock,ready?-1:dir,'');
      if(!ready)gauge(v);
      else{
        const end=target[3];
        const x=end.x+23*scale,y=end.y-20*scale;
        path([{x:x+39*scale,y:y-17*scale},{x,y},{x:x+8*scale,y:y-14*scale},{x,y},{x:x+17*scale,y:y+3*scale}],null,'#75844c',2.5*scale);
      }
    }else if(!debris.some(d=>d.miss)){
      const p=project(ox,oz,oy+22*lift*lift);
      Art.bird(ctx,p.x,p.y,scale,reduced?0:clock,1,game.streak?'perfect':'');
      if(game.won){ctx.save();ctx.translate(p.x+22*scale,p.y);ctx.scale(scale*2,scale*2);Art.flag(ctx,0,0);ctx.restore();}
    }
    for(const p of particles){
      const at=project(p.x,p.z,p.y);ctx.globalAlpha=Math.max(0,1-p.age/.64);
      ctx.save();ctx.translate(at.x,at.y);ctx.rotate(p.age*4);
      ctx.fillStyle=p.gold?'#d3922d':'#bc7956';ctx.fillRect(-1,-4,2,8);
      if(p.gold)ctx.fillRect(-4,-1,8,2);ctx.restore();
    }
    ctx.globalAlpha=1;
  }
  function requestFrame(){
    if(raf||document.hidden||dialogOpen())return;
    if(mode==='playing'||mode==='ending'||(mode==='ready'&&!reduced))raf=requestAnimationFrame(frame);
  }
  function wake(){last=performance.now();requestFrame();}
  function frame(now){
    raf=0;if(document.hidden||dialogOpen())return;
    const dt=Math.min(.08,Math.max(0,(now-last)/1000));last=now;
    if(mode==='playing'||mode==='ready'||mode==='ending'){
      clock+=dt;
      if(mode==='playing'){
        if(settle>0){
          settle=Math.max(0,settle-dt);
          if(settle===0){E.spawn(game);updateUI();}
        }else E.advance(game,dt);
      }else if(mode==='ending')settle=Math.max(0,settle-dt);
      debris.forEach(b=>b.age+=dt);debris=debris.filter(b=>b.age<.79);
      particles.forEach(p=>{p.age+=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.vy-=260*dt;p.y+=p.vy*dt;});
      particles=particles.filter(p=>p.age<.64);
      if(feedbackTime>0){feedbackTime-=dt;if(feedbackTime<=0){feedback=null;$('feedback').hidden=true;}}
      if(mode==='ending'){
        finishDelay-=dt;
        if(finishDelay<=0){mode='over';feedback=null;$('feedback').hidden=true;updateUI();$('action').focus({preventScroll:true});}
      }
      render();
    }
    requestFrame();
  }
  $('action').addEventListener('click',act);$('restart').addEventListener('click',start);
  $('next').addEventListener('click',()=>{selectPlan((id+1)%E.plans.length);start();});
  for(const name of ['patch','slow','pivot'])$(name).addEventListener('click',()=>tool(name));
  $('choose').addEventListener('click',()=>{pause();$('plans').showModal();updateMenus();});
  canvas.addEventListener('pointerdown',event=>{if(!event.isPrimary||event.button!==0)return;event.preventDefault();focus();act();});
  $('pause').addEventListener('click',()=>mode==='paused'?resume():pause());
  $('sound').addEventListener('click',()=>{sound=!sound;write('boopland-stack-sound',sound?'on':'off');if(sound){unlockAudio();tone();}else audio?.suspend().catch(()=>{});updateUI();});
  $('help').addEventListener('click',()=>{pause();$('help-dialog').showModal();$('help-dialog').scrollTop=0;});
  $('plans').addEventListener('close',wake);
  $('help-dialog').addEventListener('close',()=>{wake();if(mode==='paused')focus();else $('help').focus({preventScroll:true});});
  document.addEventListener('keydown',event=>{
    if(dialogOpen()||event.ctrlKey||event.altKey||event.metaKey||event.repeat)return;
    if(event.code==='Space'||event.code==='Enter'){
      if(event.target.closest('button,a,input,select,textarea'))return;event.preventDefault();act();
    }else if(event.code==='KeyP'||event.code==='Escape'){event.preventDefault();if(mode==='paused')resume();else pause();}
    else if(event.code==='KeyT')tool('pivot');
    else if(event.code==='KeyR'||event.code==='KeyS')tool(event.code==='KeyR'?'patch':'slow');
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();audio?.suspend().catch(()=>{});cancelAnimationFrame(raf);raf=0;}
    else wake();
  });
  window.addEventListener('pagehide',()=>{pause();cancelAnimationFrame(raf);raf=0;audio?.suspend().catch(()=>{});});
  window.addEventListener('pageshow',wake);
  window.addEventListener('storage',event=>{if([saveKey,oldKey].includes(event.key)){mergeRecords();updateUI();}});
  window.addEventListener('boopland:languagechange',updateUI);
  new ResizeObserver(resize).observe($('stage'));updateUI();resize();wake();
})();
