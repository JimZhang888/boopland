(() => {
  'use strict';
  // A failed script is already handled by the shared retry screen.
  if(!window.CatArt||!window.Stretch||!window.BooplandI18n||!window.Quilts)return;
  const $=id=>document.getElementById(id);
  const A=CatArt, I=BooplandI18n, t=(name,v)=>I.t('stretch.'+name,v);
  const scene=$('scene'), ctx=scene.getContext('2d'), backing=document.createElement('canvas');
  const sheet=document.querySelector('dialog'), motion=matchMedia('(prefers-reduced-motion: reduce)');
  const side=matchMedia('(max-height:510px) and (min-aspect-ratio:13/10)');
  const count=Quilts.stages.length, key='boopland.cat-stretch.v1', feed=window.BooplandFeed;
  const today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)};
  const range=n=>Number.isInteger(n)&&n>=0&&n<count;
  let memoryOnly=false;
  function read(){
    try{
      const data=JSON.parse((feed?.storage??window.BooplandStorage??localStorage).getItem(key));
      if(data&&typeof data==='object'&&!Array.isArray(data))return data;
    }catch{ memoryOnly=true }
    return {};
  }
  const progress=read();
  const done=new Set(Array.isArray(progress.done)?progress.done.filter(range):[]);
  const records={},undoOrders={};
  function readMoves(saved,id){
    if(!Array.isArray(saved.games?.[id]))return;
    records[id]=saved.games[id].slice(0,8);
    const order=saved.undoOrders?.[id];
    if(Array.isArray(order)&&order.length<=8&&order.every(Number.isInteger))undoOrders[id]=order.slice();
    else delete undoOrders[id];
  }
  for(let i=0;i<count;i++)readMoves(progress,i);
  let dailyDate=today(),dailyWon=progress.day===dailyDate&&progress.dailyWon===true;
  if(progress.day===dailyDate)readMoves(progress,'daily');
  let index=feed?.pick(count)??(range(progress.index)?progress.index:0);
  let daily=progress.daily===true&&progress.day===dailyDate;
  let puzzle,state,chapter,view,anim,hover,choice,clue,takeBack,focus,shake;
  let frame=0,last=0,now=0,winTime=-Infinity;
  const current=()=>daily?'daily':index;
  // A different tab can be playing another bed. Only replace our own moves.
  function mergeProgress(old){
    if(Array.isArray(old.done))for(const n of old.done)if(range(n))done.add(n);
    for(let i=0;i<count;i++){
      if(i!==current())readMoves(old,i);
    }
    if(old.day===dailyDate){
      if(old.dailyWon===true)dailyWon=true;
      if(!daily)readMoves(old,'daily');
    }
  }
  function save(){
    records[current()]=state.seq;
    if(order.some((v,i)=>v!==state.seq[i]))undoOrders[current()]=order.slice();
    else delete undoOrders[current()];
    if(state.won){if(daily)dailyWon=true;else done.add(index)}
    try{
      const old=read();
      mergeProgress(old);
      const data={index,daily,day:dailyDate,dailyWon,done:[...done],games:records,undoOrders};
      if(dailyDate!==today()&&old.day===today()){
        data.day=old.day;
        data.dailyWon=old.dailyWon===true;
        data.daily=daily&&old.daily===true;
        data.games={...records};data.undoOrders={...undoOrders};
        const latest=old.undoOrders?.daily;
        if(Array.isArray(latest)&&latest.length<=8&&latest.every(Number.isInteger))data.undoOrders.daily=latest;
        else delete data.undoOrders.daily;
        if(Array.isArray(old.games?.daily))data.games.daily=old.games.daily.slice(0,8);
        else delete data.games.daily;
      }
      (feed?.storage??window.BooplandStorage??localStorage).setItem(key,JSON.stringify(data));
      memoryOnly=false;
    }catch{memoryOnly=true}
  }
  let before=null,insertions=[],order=[];
  function resetGuide(){
    before=null;insertions=[];
    clue=null;choice=null;hover=null;focus=null;takeBack=0;shake=null;
  }
  function openLevel(n,replay=false){
    resetGuide();
    if(n!==current())mergeProgress(read());
    if(n==='daily'&&(!daily||replay)&&dailyDate!==today()){
      const old=read();
      dailyDate=today();
      dailyWon=old.day===dailyDate&&old.dailyWon===true;
      delete records.daily;delete undoOrders.daily;
      if(old.day===dailyDate)readMoves(old,'daily');
    }
    daily=n==='daily';
    if(!daily)index=n;
    puzzle=Stretch.parse(daily?Quilts.daily[dailyDate%Quilts.daily.length]:Quilts.stages[index]);
    const seq=records[current()]||[];
    state=puzzle.inspect(seq);order=puzzle.restoreOrder(state,undoOrders[current()]);
    if(replay&&state.won){state=puzzle.inspect([]);order=[]}
    anim=null;winTime=-Infinity;
    save();fit();renderText();makeButtons();draw();schedule();
  }
  const choicesNow=()=>before===null?state.moves:insertions;
  function advance(k){
    return before===null?puzzle.inspect([...state.seq,k]):puzzle.insert(state,before,k);
  }
  function reorder(i){
    if(state.won||!state.paths[i])return;
    const clear=i===before;
    resetGuide();
    if(!clear){
      before=i;
      puzzle.cats.forEach((cat,j)=>{
        if(state.paths[j])return;
        for(const d of cat.dirs)if(advance(j*4+d))insertions.push({k:j*4+d});
      });
    }
    update();
  }
  function optionsFor(i) {return choicesNow().filter(m=>(m.k>>2)===i)}
  function undo(){
    if(!state.seq.length)return;
    if(takeBack)order=state.seq.slice();
    const k=order.pop(),i=k>>2, path=state.paths[i];
    const back=takeBack;
    resetGuide();
    state=puzzle.inspect(state.seq.filter(q=>q!==k));
    takeBack=Math.max(0,back-1);
    winTime=-Infinity;
    animate(i,path,true,k%4);save();update();
  }
  function stretch(k){
    const i=k>>2;
    if(state.used&(1<<i))return;
    if(!choicesNow().some(m=>m.k===k)){
      shake={i,t:now};draw();schedule();return;
    }
    state=advance(k);order.push(k);
    resetGuide();
    animate(i,state.paths[i],false,k%4);
    if(state.won)winTime=now+(anim?.duration||0);
    save();update();
  }
  function animate(i,path,reverse,d){
    last=0;
    const duration=reverse?215:285+Math.min(path.length,7)*51;
    anim=motion.matches?null:{i,path,reverse,d,duration,t:now};
  }
  function select(i,dir) {
    if(state.won||i==null)return;
    if(state.paths[i])return reorder(i);
    const choices=optionsFor(i);
    if(dir!=null){stretch(i*4+dir);return}
    if(choices.length===1){stretch(choices[0].k);return}
    if(!choices.length){shake={i,t:now};draw();schedule();return}
    choice=choice===i?null:i;
    if(choice!==null&&clue!==null&&(clue>>2)!==i)clue=null;
    renderText();draw();schedule();
  }
  function hint(){
    if(state.won)return;
    resetGuide();
    const answer=puzzle.solve(state.mask,state.used);
    if(answer)clue=answer[0];
    else {
      for(let j=state.seq.length-1;j>=0;j--){
        const q=puzzle.inspect(state.seq.slice(0,j));
        if(puzzle.solve(q.mask,q.used)){takeBack=state.seq.length-j;break}
      }
    }
    renderText();draw();schedule();
  }
  function next(){
    if(!state.won)return;
    if(daily||done.size===count){show('levels');return}
    let n=(index+1)%count;
    while(done.has(n))n=(n+1)%count;
    openLevel(n);
  }
  function instruction(){
    if(state.won)return [!daily&&done.size===count?t('complete',{n:count}):t('solved'),'won'];
    if(takeBack)return [t('backtrack',{n:takeBack}),'warn'];
    if(clue!==null)return [t('clue')];
    if(before!==null)return [t('before')];
    if(state.seq.length&&(state.blocked>=0||state.seq.length===2))return [t('reorder'),state.blocked>=0?'warn':''];
    if(state.blocked>=0)return [t('stuck'),'warn'];
    if(state.missed)return [t('gap'),'warn'];
    if(!puzzle.solve(state.mask,state.used))return [t('dead'),'warn'];
    if(choice!==null)return [t('dual')];
    if(!daily&&index===0)return [t(['start','stop','order'][state.seq.length])];
    if(!state.seq.length){
      if(puzzle.seam)return [t('bridge')];
      if(Object.keys(puzzle.turns).length)return [t('turn')];
      if(puzzle.cats.some(cat=>cat.dirs.length===2))return [t('dual')];
      return [t('start')];
    }
    return [t(state.seq.length%2?'order':'stop')];
  }
  function renderText(){
    const todayTitle=dailyDate===today()?t('today'):
      new Intl.DateTimeFormat(I.language,{month:'numeric',day:'numeric',timeZone:'UTC'}).format(new Date(dailyDate*86400000));
    const title=daily?todayTitle:t('level',{n:index+1});
    $('stage').textContent=title;
    $('picker').setAttribute('aria-label',t('levels')+' · '+title);
    const naps=state.seq.length+' / '+puzzle.cats.length;
    const left=(puzzle.full^state.mask).toString(2).replaceAll('0','').length;
    for(const [id,val,msg] of [['cats',naps,'naps'],['spaces',left,'empty']]){
      $(id).querySelector('span').textContent=val;
      $(id).title=t(msg,{n:val});$(id).setAttribute('aria-label',$(id).title);
    }
    const [msg,type='']=instruction();
    $('message').textContent=msg;
    $('message').parentElement.className='message '+type;
    $('undo').disabled=!state.seq.length;
    $('undo').classList.toggle('glow',type==='warn');
    $('restart').disabled=!state.seq.length&&choice===null&&clue===null;
    $('hint').hidden=state.won;$('next').hidden=!state.won;
    $('next').querySelector('span').textContent=daily||done.size===count?t('levels'):t('next');
  }
  function update(){
    renderText();makeButtons();draw();schedule();
  }
  // Transparent native buttons keep the cats in tab order. Pointer input on
  // the canvas uses the very same centres, including the cross-bed offset.
  function makeButtons(){
    const box=$('controls');
    const wasCat=box.contains(document.activeElement);
    box.replaceChildren();
    puzzle.cats.forEach((cat,i)=>{
      if(state.paths[i])return;
      const button=document.createElement('button');
      const [x,y]=point(cat.p);
      const dirs=optionsFor(i).map(m=>t('dir'+(m.k%4))).join(' / ');
      button.setAttribute('aria-label',t('cat',{n:i+1,dirs:dirs||t('stuck')}));
      button.dataset.cat=i;
      Object.assign(button.style,{left:100*(x-46)/view.w+'%',top:100*(y-46)/view.h+'%',width:9200/view.w+'%',height:9200/view.h+'%'});
      button.onfocus=()=>{focus=i;draw()};
      button.onblur=()=>{focus=null;draw()};
      button.onclick=()=>select(i);
      box.appendChild(button);
    });
    if(wasCat)(state.won?$('next'):box.firstElementChild)?.focus({preventScroll:true});
  }
  function stamp(){
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('aria-hidden','true');
    const use=document.createElementNS(icon.namespaceURI,'use');use.setAttribute('href','#paw');icon.appendChild(use);return icon;
  }
  function renderLevels(){
    $('heading').textContent=t('levels')+'  '+done.size+' / '+count;
    $('chapter').textContent=t('ch'+chapter);
    $('prev').disabled=chapter===0;$('more').disabled=chapter===3;
    $('numbers').replaceChildren();
    for(let n=chapter*12;n<chapter*12+12;n++){
      const btn=document.createElement('button');
      btn.textContent=n+1;
      btn.setAttribute('aria-label',t('level',{n:n+1})+(done.has(n)?' · '+t('done'):''));
      if(done.has(n)){btn.classList.add('checked');btn.append(stamp())}
      if(!daily&&index===n){btn.classList.add('current');btn.setAttribute('aria-current','true')}
      btn.onclick=()=>{sheet.close();openLevel(n,true)};
      $('numbers').appendChild(btn);
    }
    dailyEntry();
    $('storage').textContent=feed?.saveNote||(memoryOnly?t('shortSave'):'');
  }
  function dailyEntry(){
    $('daily').classList.toggle('current',daily&&dailyDate===today());
    $('daily').querySelector('span').textContent=dailyWon&&today()===dailyDate?'✓ '+t('done'):new Intl.DateTimeFormat(I.language,{month:'numeric',day:'numeric'}).format(new Date());
  }
  window.BooplandDay?.onChange(()=>{
    if(daily)renderText();
    if(sheet.open&&!$('levels').hidden)dailyEntry();
  });
  function show(which){
    const guide=which==='guide';
    $('guide').hidden=!guide;$('levels').hidden=guide;
    if(guide){
      $('heading').textContent=t('guide');
      const c=$('sample').getContext('2d');
      c.clearRect(0,0,720,205);A.set(c);
      A.at(18,14,0,1.7);A.quilt(400,100);
      A.at(50,50);A.body(0,[[0,0],[194,0]]);A.kitten(0,1);A.end();
      A.at(350,50);A.pillow(7);A.end();A.end();
    }else{chapter=Math.floor(index/12);renderLevels()}
    sheet.showModal();sheet.scrollTop=0;pause();
  }
  $('close').onclick=()=>sheet.close();
  sheet.onclick=e=>{if(e.target===sheet)sheet.close()};
  sheet.onclose=()=>{draw();schedule()};
  $('picker').onclick=()=>show('levels');
  $('help').onclick=()=>show('guide');
  $('prev').onclick=()=>{if(chapter>0)chapter--;renderLevels()};
  $('more').onclick=()=>{if(chapter<3)chapter++;renderLevels()};
  $('daily').onclick=()=>{sheet.close();openLevel('daily',true)};
  $('undo').onclick=undo;
  $('restart').onclick=()=>{records[current()]=[];openLevel(current())};
  $('hint').onclick=hint;
  $('next').onclick=next;
  window.addEventListener('boopland:languagechange',()=>{
    renderText();makeButtons();
    if(sheet.open){if($('levels').hidden)$('heading').textContent=t('guide');else renderLevels()}
    fit();draw();
  });
const grain=A.texture(224,.74);
  document.body.style.setProperty('--paper','url('+A.texture(192,.42).toDataURL()+')');
  const seamGap=55;
  function point(p){
    const row=Math.floor(p/puzzle.w);
    return [(p%puzzle.w)*100+69,row*100+69+(puzzle.seam&&row>=puzzle.seam?seamGap:0)];
  }
  function tip(p,d) {
    const [x,y]=point(p);
    const distance=puzzle.step(p,d) in puzzle.turns?53:58;
    return [x+distance*Stretch.dx[d],y+distance*Stretch.dy[d]];
  }
  function fit(){
    const work=$('work'), W=work.clientWidth,H=work.clientHeight;
    const extra=puzzle.seam?seamGap:0;
    const w=puzzle.w*100+38,h=puzzle.h*100+44+extra;
    const portrait=!side.matches;
    const aside=portrait?0:Math.min(340,Math.max(Math.min(233,W*.47),W*.37));
    const lift=portrait?Math.min(38,Math.max(0,H-580)*.1):0;
    const scale=Math.max(.17,Math.min(1.46,(W-(portrait?0:aside+10))/w,(H-(portrait?154+lift:0))/h));
    const px=Math.min(3,devicePixelRatio||1);
    view={w,h,scale};
    for(const [name,value] of Object.entries({width:w*scale,height:h*scale,side:aside,lift}))document.body.style.setProperty('--'+name,value+'px');
    scene.width=backing.width=Math.round(w*scale*px);
    scene.height=backing.height=Math.round(h*scale*px);
    const c=backing.getContext('2d');
    c.setTransform(scene.width/w,0,0,scene.height/h,0,0);A.set(c);
    A.at(19,19);
    if(puzzle.seam){
      A.quilt(puzzle.w*100,puzzle.seam*100);
      A.at(0,puzzle.seam*100+seamGap);A.quilt(puzzle.w*100,(puzzle.h-puzzle.seam)*100);A.end();
      for(const col of puzzle.bridges){
        A.at(col*100+50,puzzle.seam*100+seamGap/2);A.bridge();A.end();
      }
    }else A.quilt(puzzle.w*100,puzzle.h*100);
    A.end();
    for(const p of puzzle.pillows){A.at(...point(p));A.pillow(p);A.end()}
    for(const [p,d] of Object.entries(puzzle.turns)){A.at(...point(Number(p)));A.turn(d);A.end()}
    view.pattern=ctx.createPattern(grain,'repeat');
  }
  const coat=i=>index===0&&!daily?[0,2,1][i]:(i+(daily?dailyDate:index-1))%8;
  function ring(p,color,fill){
    A.at(...point(p));A.box(-45,-45,90,90,20,fill,color,2.2);A.end();
  }
  function preview(){
    const who=hover?.i??focus;
    const k=clue??(hover?.dir!=null?who*4+hover.dir:who!=null&&optionsFor(who).length===1?optionsFor(who)[0].k:null);
    if(choice!=null)ring(puzzle.cats[choice].p,'#568662','#96bc792f');
    if(k===null||!choicesNow().some(m=>m.k===k))return;
    const i=k>>2, p=puzzle.cats[i].p, path=advance(k).paths[i];
    const shade=clue!==null?'#da8532':'#749664';
    const line=A.spine([p,...path].map(point));
    A.paint(line.line(32,line.length),null,shade+'26',63);
    A.at(0,0);ctx.setLineDash([5,8]);A.paint(line.line(72,line.length),null,shade+'bc',2.7);A.end();
    A.at(...point(path.at(-1)),line.pos(line.length)[3]+Math.PI/2,1.25);
    if(!(path.at(-1) in puzzle.turns))A.pad(shade+'ab');A.end();
    ring(p,shade,shade+'1d');
  }
  function draw(){
    const {w,h}=view;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,scene.width,scene.height);
    ctx.drawImage(backing,0,0);
    ctx.setTransform(scene.width/w,0,0,scene.height/h,0,0);A.set(ctx);
    const time=motion.matches?0:now;
    const dt=now-winTime;
    if(anim&&(now-anim.t>=anim.duration||motion.matches))anim=null;
    if(shake&&(now-shake.t>375||motion.matches))shake=null;
    if(!state.won)preview();
    if(before===null&&state.missed&&state.blocked<0){
      for(let p=0;p<puzzle.w*puzzle.h;p++)if(state.missed&(1<<p)){
        A.at(0,0);ctx.setLineDash([6,5]);ring(p,'#c67854','#cf775520');A.end();
      }
    }
    const pose=puzzle.cats.map((cat,i)=>{
      const active=anim?.i===i;
      const path=active?anim.path:state.paths[i];
      const progress=active?Math.min(1,(now-anim.t)/anim.duration):1;
      const a=active?(anim.reverse?(1-progress)**2:1-(1-progress)**3):path?1:0;
      const phase=time*.0025+i*1.97;
      const kick=active?Math.sin(progress*Math.PI):0;
      const d=active?anim.d:path?state.seq.find(k=>(k>>2)===i)%4:cat.dirs[0];
      if(path)A.body(coat(i),[cat.p,...path].map(point),a,phase,kick);
      return {a,phase,d,kick};
    });
    puzzle.cats.forEach(({p},i)=>{
      const {a,phase,d,kick}=pose[i];
      const [x,y]=point(p);
      const blocked=before===null?state.blocked===i:!state.paths[i]&&!optionsFor(i).length, selected=choice===i||hover?.i===i||focus===i;
      const nudge=shake?.i===i?Math.sin((now-shake.t)*.055)*5:0;
      if(blocked)ring(p,'#bd6854','#e18d6a25');
      const jump=dt-i*66;
      const joy=!motion.matches&&jump>=0&&jump<530?Math.sin(jump/530*Math.PI):0;
      const zoom=selected&&!state.paths[i]?1.045:1;
      const blink=!motion.matches&&(time+1681+i*2201)%4311<142;
      A.at(x+nudge,y,0,zoom);A.kitten(coat(i),Math.min(1,a*2),phase,blink,d,joy,kick);A.end();
      if(before===i)ring(p,'#be713c','#e4a15733');
      if(state.paths[i]&&!state.won){
        A.at(x+30,y+29);A.oval(0,0,13,13,before===i?'#ffcc80':'#fff9e2','#ad734e',1.6);
        ctx.fillStyle='#795033';ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(String(1+state.seq.findIndex(k=>(k>>2)===i)),0,1);A.end();
      }
      if(blocked){
        A.at(x+32,y-28);A.oval(0,0,12,12,'#ffedd9','#ba634d',1.4);
        A.trace('M0 -6V1M0 5V5.3',null,'#a15136',3.2);A.end();
      }
      if(state.won&&dt>=0){
        const lift=motion.matches?0:Math.sin(phase)*3;
        A.at(x+34,y-31+lift);A.spark(.95);A.at(10,-8);A.spark(.55);A.end();A.end();
      }
    });
    puzzle.cats.forEach((cat,i)=>{
      if(state.paths[i])return;
      for(const d of cat.dirs){
        const k=i*4+d,live=choicesNow().some(m=>m.k===k),gold=clue===k;
        if(!live&&state.blocked!==i)continue;
        const pulse=motion.matches?0:Math.sin(time*.005+i)*.06;
        const size=gold||choice===i?1.16+pulse:hover?.i===i?1.08:1+pulse*.5;
        const [x,y]=tip(cat.p,d);
        A.at(x,y);
        if(live&&choice===i)A.oval(0,0,21,21,'#fff8e5','#709165',1.7);
        if(gold)A.oval(0,0,21,21,'#fff3cd','#df9c49',1.8);
        A.arrow(d,!live,gold,size);A.end();
      }
    });
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=view.pattern;ctx.fillRect(0,0,scene.width,scene.height);
  }
  function frameStep(ts){
    frame=0;
    if(document.hidden||sheet.open||motion.matches)return;
    const elapsed=last?ts-last:17;
    if(!last||elapsed>=(anim||shake||now-winTime<1200?15:85)){
      now+=Math.min(100,elapsed);last=ts;draw();
    }
    schedule();
  }
  function schedule(){
    if(!frame&&!document.hidden&&!sheet.open&&!motion.matches)frame=requestAnimationFrame(frameStep);
  }
  function pause(){
    if(frame)cancelAnimationFrame(frame);frame=0;last=0;
  }
  function target(e){
    const r=scene.getBoundingClientRect();
    const x=(e.clientX-r.left)*view.w/r.width, y=(e.clientY-r.top)*view.h/r.height;
    let nearest=Infinity,which=null;
    function test(i,dir,center,radius){
      const dist=Math.hypot(x-center[0],y-center[1]);
      if(dist<radius&&dist<nearest){nearest=dist;which={i,dir}}
    }
    puzzle.cats.forEach(({p,dirs},i)=>{
      if(state.paths[i]){if(!state.won)test(i,null,point(p),43);return}
      test(i,null,point(p),51);
      for(const d of dirs)if(choicesNow().some(m=>m.k===i*4+d))test(i,d,tip(p,d),choice===i?45:32);
    });
    if(choice!==null){
      const cat=puzzle.cats[choice];
      if(which?.i===choice&&which.dir==null&&nearest>16) {
        const [a,b]=point(cat.p);
        const dir=cat.dirs.find(d=>(x-a)*Stretch.dx[d]+(y-b)*Stretch.dy[d]>nearest*.72);
        if(dir!=null)return {i:choice,dir};
      }
      if(!which)for(const m of optionsFor(choice)){
        const path=advance(m.k).paths[choice];
        for(const q of path)test(choice,m.k%4,point(q),45);
      }
    }
    return which;
  }
  scene.onclick=e=>{
    const cat=target(e);
    if(!cat){if(before!==null){resetGuide();update();return}choice=null;hover=null;renderText();draw();return}
    select(cat.i,cat.dir);
  };
  scene.onpointermove=e=>{
    if(e.pointerType==='touch')return;
    const hit=target(e);
    scene.style.cursor=hit?'pointer':'default';
    if(hit?.i!==hover?.i||hit?.dir!==hover?.dir){hover=hit;draw()}
  };
  scene.onpointerleave=()=>{hover=null;draw()};
  scene.onpointerdown=e=>{hover=target(e);draw()};
  scene.onpointercancel=()=>{hover=null;draw()};
  window.addEventListener('keydown',e=>{
    if(sheet.open||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return;
    const k=e.key.toLowerCase();
    if(e.shiftKey&&/^Digit[1-8]$/.test(e.code)){reorder(Number(e.code.at(-1))-1);return}
    if(k==='z'){e.preventDefault();undo();return}
    if(k==='r'){e.preventDefault();$('restart').click();return}
    if(k==='h'){e.preventDefault();$('hint').click();return}
    if(k==='escape'){resetGuide();update();return}
    if(k==='enter'&&document.activeElement===document.body&&state.won){next();return}
    const d=['arrowright','arrowdown','arrowleft','arrowup'].indexOf(k);
    if(d>=0) {
      e.preventDefault();
      const i=choice??focus;
      if(i!=null&&puzzle.cats[i].dirs.includes(d)){select(i,d);return}
      const buttons=[...$('controls').children];
      if(buttons.length)buttons[(buttons.indexOf(document.activeElement)+(d<2?1:-1)+buttons.length)%buttons.length].focus();
    }else if(/^[1-8]$/.test(k)){
      const b=$('controls').querySelector('[data-cat="'+(+k-1)+'"]');b?.focus();b?.click();
    }
  });
  const resize=()=>{fit();draw()};
  new ResizeObserver(resize).observe($('work'));
  window.addEventListener('resize',resize);
  motion.addEventListener('change',()=>{pause();draw();schedule()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)pause();else{draw();schedule()}
  });
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',()=>{resize();schedule()});
  openLevel(current());
})();
