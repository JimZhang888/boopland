(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const {orders, initial, inspect, nearest, same, valid, daily, asFraction} = window.ClockBench;
  const art = window.ClockArt;
  const t = (key, values) => BooplandI18n.t('clockmakers-bench.' + key, values);
  const $ = id => document.getElementById(id);
  const two = n => String(n).padStart(2,'0');
  const today=()=>{const d=new Date();return [d.getFullYear(),two(d.getMonth()+1),two(d.getDate())].join('-')};
  const N=orders.length;
  const pool=[...orders,daily(today())];
  const storageKey='boopland-clockmakers-repairs-v1', draftKey='boopland-clockmakers-work-v2';
  const fresh=o=>({parts:initial(o),moves:0,helped:false,history:[]});
  let storage=true;
  function read(key) {
    try {return JSON.parse(pageStorage().getItem(key))} catch(e){if(!(e instanceof SyntaxError))storage=false;return null}
  }
  const saved=read(storageKey), draft=read(draftKey);
  function restore(o,i,source) {
    const j=fresh(o);
    const row=(i!==N || source?.date===o.date) && source?.jobs?.[i];
    for(const fit of [i<N && saved?.[i],row?.solution]) {
      if(valid(o,fit) && inspect(o,fit).result==='ok') {
        j.solution=fit; j.parts=fit.slice();
      }
    }
    if(j.solution && row?.star===true)j.star=true;
    if(valid(o,row?.parts) && Number.isSafeInteger(row.moves) && row.moves>=0) {
      j.parts=row.parts; j.helped=row.helped===true;
      j.moves=Math.max(row.moves,initial(o).filter((part,k)=>!same(part,j.parts[k])).length);
      j.tested=row.tested===true && !!j.solution && inspect(o,j.parts).result==='ok';
    } else j.tested=!!j.solution;
    return j;
  }
  const jobs=pool.map((o,i)=>restore(o,i,draft));
  const last=Number.isInteger(draft?.last) && draft.last>=0 && (draft.last<N || (draft.last===N && pool[N].date===draft.date))?draft.last:0;
  let index=last, selected=1, turns=0, mode='ready', frame=0, stepTarget=null, previous=null, dialogMode='';
  let analysis, moving=[], needles=[], layout, speed=1, clue=0, par=0;
  let shift=null;
  const job = () => shift?shift.work[shift.side]:jobs[index];
  const order = () => shift?shift.plans[shift.side]:pool[index];
  const changes = () => shift?.work[1]?ClockBench.differences(shift.work[0].parts,shift.work[1].parts):[];
  const paired = () => shift && shift.work.every(w=>w?.tested) && changes().length<=shift.limit;
  const sideName = i => 'αβ'[i]+(shift.work[i]?.tested?'✓':'');
  const activeNode = () => order().nodes[selected];
  const meshes = () => inspect(order(), job().parts);
  const extra=()=>Object.keys(order().targets||{})[0];
  const goal=id=>order().targets?.[id];
  const secondary=()=>order().nodes.findIndex(n=>n.id===extra());
  function save(success=false){
    if(shift)return;
    if(pool[N].date!==today()){
      if(index!==N)checkDate();
      else if(read(draftKey)?.date===today())return;
    }
    try {
      if(success && index<N)pageStorage().setItem(storageKey,JSON.stringify(jobs.slice(0,N).map(j=>j.solution||null)));
      pageStorage().setItem(draftKey,JSON.stringify({date:pool[N].date,last:index,jobs:jobs.map(({history,...data})=>data)}));
      storage=true;
    } catch { storage=false }
  }
  const note=()=>shift?t('shiftRule'):index<6?t('note'+(index+1)):extra()?t(goal(extra())?'twin':'brake',{id:extra()}):t(index<12?'layers':'branch');
  const title=i=>i===N?t('daily'):t('name'+(i+1));
  const partLabel=p=>!p.length?'–':p.length===1?String(p[0]):p[0]?p.join('/'):'↑'+p[1];
  const partName=p=>!p.length?t('empty'):p.length===1?t('teeth',{n:p[0]}):p[0]?t('pair',{a:p[0],b:p[1]}):t('upperTeeth',{n:p[1]});
  const direction=n=>t(!n?'stopped':n>0?'cw':'ccw');
  const arrow=n=>!n?'':n>0?'↻':'↺';
  const amount=f=>!f?'0':Math.abs(f.n)+(f.d===1?'':'/'+f.d);
  const signed=f=>f?arrow(f.n)+amount(f):'0';
  const actual=i=>analysis.clash?'×':signed(analysis.readings[i]);
  function setGoal(el,n) {
    const symbol=document.createElement('span');
    symbol.className='turn-icon';symbol.textContent=arrow(n);
    const count=amount(asFraction(n));
    el.replaceChildren(symbol,count);
    el.title=direction(n)+' · '+(Math.abs(n)===1?t('oneTurn'):t('turns',{n:count}));
    el.setAttribute('aria-label',el.title);
  }
  function fitLayout() {
    const nodes=order().nodes;
    const dimensions=nodes.map((n,i)=>{
      const radii=n.fixed ? n.initial : n.choices.flat();
      return Math.max(...radii)/2 + 1;
    });
    const minX=Math.min(...nodes.map((n,i)=>n.x-dimensions[i])), maxX=Math.max(...nodes.map((n,i)=>n.x+dimensions[i]));
    const minY=Math.min(...nodes.map((n,i)=>n.y-dimensions[i])), maxY=Math.max(...nodes.map((n,i)=>n.y+dimensions[i]));
    const unit=Math.min(238/(maxX-minX),207/(maxY-minY),5.5);
    return {unit,width:(maxX-minX)*unit,height:(maxY-minY)*unit, points:nodes.map(n=>({x:255+(n.x-(minX+maxX)/2)*unit, y:210+(n.y-(minY+maxY)/2)*unit}))};
  }

  function drawBench() {
    const nodes=order().nodes, fitted=job().parts;
    const {points,unit}=layout;
    let drawing=art.defs + art.toolsDrawing() + art.caseDrawing(Math.floor(index/6));
    const nearby=spans(selected);
    for (const [i,n] of nodes.entries()){
      if(!nearby.some(label=>label[1]===n.id))continue;
      const a=points[selected],b=points[i];
      drawing+=art.path('M'+a.x+' '+a.y+'L'+b.x+' '+b.y,'none','#866239',1.3,'stroke-dasharray="3 4" opacity=".66"');
    }
    for (let i=0;i<nodes.length;i++) {
      const {x,y}=points[i];
      drawing+=`<g transform="translate(${x} ${y})">`+
        art.circle(10,'#b8ad8f','#817b67',1)+art.circle(7,'#dbd0b3','#79755e',1)+
        art.path('M-16 0h6m20 0h6M0-16v6m0 20v6','none','#8e896e',.85)+'</g>';
    }
    for (let p=0;p<2;p++) {
      for (let i=0;i<nodes.length;i++) {
        const z=fitted[i][p]; if (!z) continue;
        const {x,y}=points[i];
        const kind=i===0?'drive':p?'high':'low';
        drawing+=`<g transform="translate(${x} ${y})"><g data-wheel="${i}">`
          + art.wheel(z,unit,kind) + art.circle(Math.max(1.6,unit*.6),'#fff4c5','#654a35',.8,0,-z*unit*.38) + '</g></g>';
      }
    }
    // Mark pitch contacts, the mesh depth and the actual stalled pair.
    for(const {a,b,za,angle,plane} of analysis.contacts) {
      const x=points[a].x+Math.cos(angle)*za*unit/2, y=points[a].y+Math.sin(angle)*za*unit/2;
      const powered=analysis.rates[a] && !analysis.clash;
      drawing+=`<g transform="translate(${x} ${y})" class="mesh ${powered?'live':''}">`
       +art.circle(4.4,powered?'#24745c':'#82786b','#fff6cd',1.25)
       +art.path(plane?'M-2 1L0-1.6 2 1':'M-2-1L0 1.6 2-1','none','#fffdf2',1.15)+'</g>';
    }
    const handIndex=nodes.length-1;
    for(const i of [handIndex,secondary()]){
      if(i<0)continue;
      const end=points[i],scale=Math.min(1.25,Math.max(.66,unit*Math.max(14,...fitted[i])/75));
      drawing+=`<g transform="translate(${end.x} ${end.y}) scale(${scale})">`
        +art.path('M-5-45h10M0-48v5','none','#8a6750',1.2)
        +`<g data-needle="${i}" id="${i===handIndex?'needle':'subneedle'}">`
        +art.path('M0-43L3.4-10Q6-5 3 1L2 9Q3 14 0 16Q-3 14-2 9L-3 1Q-6-5-3.4-10Z',i===handIndex?'#b45139':'#28729c','#533f32',1.3)
        +art.path('M0-36v23','none','#ffddb2',1.05)+'</g></g>';
    }
    if(analysis.clash){
      const [a,b]=analysis.clash.map(i=>points[i]);
      drawing+=`<g transform="translate(${(a.x+b.x)/2} ${(a.y+b.y)/2})">`
       +art.circle(9,'#a74a36','#fff6cf',1.6)+art.path('M-4-4L4 4M4-4L-4 4','none','#fff9e7',2.2)+'</g>';
    }
    for (let i=0;i<nodes.length;i++) {
      const n=nodes[i], {x,y}=points[i], isSelected=i===selected;
      const radius=Math.max(12, Math.max(0,...fitted[i])*unit/2+unit+3.5);
      const label=n.id+' · '+partName(fitted[i]);
      let arcs='';
      if (isSelected) {
        for(let q=0;q<4;q++) {
          const a=q*Math.PI/2+.15,b=a+.44;
          arcs+='M'+(Math.cos(a)*radius)+' '+(Math.sin(a)*radius)+'A'+radius+' '+radius+' 0 0 1 '+(Math.cos(b)*radius)+' '+(Math.sin(b)*radius);
        }
      }
      const attrs=n.fixed?'':` class="axis" role="button" data-axis="${i}" tabindex="0" aria-pressed="${isSelected}"`;
      drawing+=`<g transform="translate(${x} ${y})"${attrs} aria-label="${label}"><title>${label}</title>`;
      if(arcs) drawing+=art.path(arcs,'none','#865b3e',1.95);
      if(!n.fixed) drawing+=`<circle class="target" r="${Math.max(16,radius-2)}" fill="transparent" stroke="none"/>`;
      drawing+='<g transform="scale('+Math.min(1,Math.max(.77,unit/3.2))+')">';
      drawing+=art.circle(10.6,isSelected?'#385d45':i===secondary()?'#cfe4e6':'#fef0cb',isSelected?'#fff3bd':'#655140',1.25);
      drawing+=`<text text-anchor="middle" y="4.8" fill="${isSelected?'#fff9e5':'#403630'}" font-family="Georgia,serif" font-size="14.8" font-weight="bold" pointer-events="none">${n.id}</text>`;
      const rate=analysis.readings[i];
      if(rate && !analysis.clash){
        drawing+=`<g transform="scale(${Math.sign(rate.n)} 1)">`+art.path('M-11-7 A13 13 0 0 1 10-8l-4-1m4 1-.3-4','none','#fff2c4',3.8)
         +art.path('M-11-7 A13 13 0 0 1 10-8l-4-1m4 1-.3-4','none','#395e4b',1.65)+'</g>';
      }
      drawing+='</g></g>';
    }
    drawing+='<g class="witness">';
    // Fixed witness tags stay inside the narrow phone viewBox.
    for(const i of [0,handIndex]){
      const side=i===0?-1:1,{x,y}=points[i], r=Math.max(14,Math.max(0,...fitted[i])*unit/2);
      const endX=255+side*145, endY=Math.max(78,y-r*.76-21);
      drawing+=art.path(`M${x+side*r*.65} ${y-r*.72} L${endX-side*17} ${endY}H${endX}`,'none','#706144',1.15);
      drawing+=`<g class="witness" pointer-events="none" transform="translate(${endX} ${endY})"><rect x="-29" y="-11" width="58" height="22" rx="5" fill="#fff4d9" stroke="#998367"/><text text-anchor="middle" y="5" fill="#44382a" font-size="14" font-weight="600">${nodes[i].id} ${partLabel(fitted[i])}</text></g>`;
    }
    $('drawing').innerHTML=drawing+'</g>';
    moving=[...$('drawing').querySelectorAll('[data-wheel]')];
    needles=[...$('drawing').querySelectorAll('[data-needle]')];
    renderMotion();
  }
  function renderMotion(){
    const angle=rate=>rate ? turns*360*rate.n/rate.d : 0;
    for(const g of moving){
      const i=+g.dataset.wheel;
      g.setAttribute('transform','rotate('+(analysis.phase[i]*180/Math.PI+angle(analysis.rates[i]))+')');
    }
    for(const g of needles)g.setAttribute('transform','rotate('+angle(analysis.rates[+g.dataset.needle])+')');
    $('meter').firstElementChild.style.width=100*turns/order().inputTurns+'%';
  }
  // Only include neighbours which have at least one possible same-layer fit.
  function spans(i){
    const choices=n=>n.choices||[n.initial];
    const a=order().nodes[i];
    const spans=[];
    order().nodes.forEach((b,j)=>{
      if(i===j)return;
      const sum=2*Math.hypot(a.x-b.x,a.y-b.y);
      for(const p of [0,1]){
        if(!choices(a).some(m=>m[p] && choices(b).some(n=>n[p] && Math.abs(m[p]+n[p]-sum)<1e-6)))continue;
        const mesh=analysis.contacts.some(c=>c.plane===p && [c.a,c.b].includes(i) && [c.a,c.b].includes(j));
        spans.push((p?'↑':'↓')+b.id+'·'+Math.round(sum)+(mesh?'✓':''));
      }
    });
    return spans;
  }
  function renderParts() {
    const focused=document.activeElement;
    const nodes=order().nodes;
    $('figure').textContent=activeNode().id+' · '+partLabel(job().parts[selected])+'  ·  '+actual(selected);
    $('shafts').innerHTML='';
    nodes.forEach((n,i)=>{
      if(n.fixed)return;
      const b=document.createElement('button');
      b.textContent=n.id; b.dataset.shaft=i;
      if(shift && changes().includes(i)) b.classList.add('shifted');
      b.title=t('select',{id:n.id})+' · '+partName(job().parts[i]);
      b.setAttribute('aria-label',b.title);
      b.setAttribute('aria-pressed',String(i===selected));
      $('shafts').append(b);
    });
    $('parts').innerHTML='';
    for (const [i,part] of activeNode().choices.entries()) {
      const b=document.createElement('button');
      b.innerHTML=art.mini(part,Math.max(...activeNode().choices.flat()));
      const label=document.createElement('span');
      label.textContent=partLabel(part);
      b.append(label); b.title=t('fit',{part:partName(part)});
      b.setAttribute('aria-label',b.title);
      b.setAttribute('aria-pressed',String(same(job().parts[selected],part)));
      b.dataset.part=i; $('parts').append(b);
    }
    $('remove').classList.remove('peer-part');
    if(shift && changes().includes(selected)){
      const peer=shift.work[1-shift.side].parts[selected];
      const i=activeNode().choices.findIndex(p=>same(p,peer));
      (i<0?$('remove'):$('parts').children[i]).classList.add('peer-part');
    }
    $('undo').disabled=!job().history.length;
    $('trayHint').textContent='Σ '+spans(selected).join('   ');
    $('trayHint').title=t('spacing');
    $('reading').textContent='H '+actual(-1+nodes.length)+(extra()?'   '+extra()+' '+actual(secondary()):'');
    $('lens').setAttribute('aria-label',t('lens')+' · '+$('reading').textContent);
    $('remove').disabled=!job().parts[selected].length;
    if(focused?.dataset.part!==undefined) $('parts').children[Number(focused.dataset.part)]?.focus({preventScroll:true});
    if(focused?.dataset.shaft!==undefined) $('shafts').querySelector('[data-shaft="'+focused.dataset.shaft+'"]')?.focus({preventScroll:true});
  }
  function diagnostic(){
    const {result,clash,conflict}=analysis;
    if(clash)return t(conflict?'conflict':'jam',{a:order().nodes[clash[0]].id,b:order().nodes[clash[1]].id});
    return t(result==='ok'?'calibrated':result,{id:extra()});
  }
  function renderStatus() {
    const tested=mode==='finished', verdict=analysis.result;
    const success=tested && verdict==='ok', warn=tested && !success;
    const done=jobs.slice(0,N).filter(j=>j.solution).length;
    $('readout').className=success?'good':warn?'warn':'';
    document.body.dataset.mode=mode;
    document.body.dataset.mood=analysis.clash || warn?'oops':success?'happy':mode==='running'?'watch':'idle';
    $('quality-hint').textContent=t('clue')+(clue?' '+clue+'/3':'');
    $('quality-hint').disabled=success&&!shift;
    if(shift)$('quality-hint').textContent='⇄ '+sideName(1-shift.side);
    $('crank').querySelector('span').textContent=arrow(order().inputTurns)+' ¼';
    const prior=job().star?'★ ':job().solution?'✓ ':'';
    $('steps').textContent=prior+t('steps',{n:job().moves,par})+(job().helped?' · ?':'');
    $('steps').title=t('rule3');
    let caption=mode==='ready' ? analysis.clash?diagnostic():!job().moves?t('guide'):
      analysis.result==='ok'?t('calibrated'):analysis.result==='gap'?t('fits')+' × '+analysis.contacts.length:diagnostic()
      :t(mode==='running'?'testing':mode==='paused'?'paused':'ready');
    if(mode==='paused'){
      const completed=Math.round(Math.abs(turns)*100)/100;
      caption+=' · D '+completed+' / '+Math.abs(order().inputTurns);
    }
    if(tested)caption=success?(done===N && index<N?t('complete'):t('fixed')):diagnostic();
    let detail=success && !job().helped && job().moves===par?'★ '+t('master'):'';
    if(clue){
      const move=ClockBench.hint(order(),job().parts);
      caption=diagnostic();
      if(move && clue>1){
        const id=order().nodes[move.index].id;
        caption=clue===2?t('locate',{id}):id+' · '+(move.part.length?t('fit',{part:partName(move.part)}):t('remove'));
        if(clue===3){
          const choice=order().nodes[move.index].choices.findIndex(p=>same(p,move.part));
          (choice<0?$('remove'):$('parts').children[choice]).classList.add('quality-hint');
        }
      }
    }
    if(shift) {
      $('orderName').textContent=t('shift')+' '+sideName(shift.side);
      const count=changes().length;
      const both=shift.work.every(w=>w?.tested);
      $('steps').textContent='⇄ '+count+' / '+shift.limit;
      $('steps').title=t('shiftRule');
      $('steps').classList.toggle('over',count>shift.limit);
      detail='';
      if(success) {
        $('readout').className=paired()?'good':both?'warn':'';
        caption=paired()?'α✓ β✓ · '+t('fixed'):both?t('overLimit'):'✓ '+sideName(shift.side)[0]+' → ⇄ '+sideName(1-shift.side);
      }
    } else $('steps').classList.remove('over');
    $('status').textContent=caption;
    $('detail').textContent=storage?detail:t('unsaved');
    $('run').querySelector('span').textContent=t(mode==='running'?'pause':mode==='paused'?'resume':tested?'again':'test');
    $('run').querySelector('use').setAttribute('href',mode==='running'?'#i-pause':'#i-play');
    $('next').hidden=!success; $('run').classList.toggle('secondary',success);
    $('next').querySelector('span').textContent=t(index>=N-1?'view':'next');
    if(shift) {
      $('next').hidden=!paired();
      $('run').classList.toggle('secondary',!!paired());
      $('next').querySelector('span').textContent=t(shift.id+1===ClockBench.shifts.length?'view':'next');
    }
    $('completed').textContent=t('count',{n:done});
    $('completed').dataset.short=done+'/'+N;
    $('orders').title=t('choose')+' · '+t('count',{n:done});
    $('orders').setAttribute('aria-label',$('orders').title);
    $('daily').setAttribute('aria-pressed',String(!shift && index===N));
    $('daily').classList.toggle('delivered',!!jobs[N].solution);
    $('speed').setAttribute('aria-label',t('speed')+' '+speed+'×');
    $('reading').dataset.tested=String(tested);
    for(const [el,i,goal] of [[$('handGoal'),order().nodes.length-1,order().handTurns],[$('extraGoal'),secondary(),order().targets?.[extra()]]]){
      if(i<0)continue;
      const f=analysis.readings[i];
      const good=!analysis.clash && (f?f.n/f.d:0)===goal;
      el.dataset.grade=tested?(good?'yes':'no'):'';
    }
  }
  function render() {
    $('serial').textContent=index===N?order().date:'№ '+two(index+1)+' / '+N;
    if(shift)$('serial').textContent='⇄ '+two(shift.id+1)+' / '+ClockBench.shifts.length;
    $('orderName').textContent=shift?t('shift')+' '+sideName(shift.side):title(index);
    $('brief').textContent=note();
    setGoal($('driveGoal'),order().inputTurns);setGoal($('handGoal'),order().handTurns);
    $('driveDir').textContent=direction(order().inputTurns);$('handDir').textContent=direction(order().handTurns);
    $('extra').hidden=!extra();
    if(extra()){
      $('extraId').textContent=extra();
      setGoal($('extraGoal'),goal(extra()));$('extraDir').textContent=direction(goal(extra()));
    }
    $('zoom').title=t('assembly')+' ±';$('zoom').setAttribute('aria-label',$('zoom').title);
    $('maker').innerHTML=art.maker;
    resizeDrawing();
    renderParts();drawBench();renderStatus();
    if($('sheet').open)fillDialog();
  }
  function stopFrame(){cancelAnimationFrame(frame);frame=0;stepTarget=null;previous=null}
  function checkDate(){
    if(pool[N].date!==today()){
      pool[N]=daily(today());jobs[N]=restore(pool[N],N,read(draftKey));
    }
  }
  function loadOrder(i) {
    stopFrame();
    if(i===N)checkDate();
    shift=null;index=i;
    showOrder();
  }
  function startShift(id){
    stopFrame();
    const task=ClockBench.shifts[id];
    shift={...task,id,side:0,work:[fresh(task.plans[0]),null]};
    showOrder();
  }
  function swapShift(){
    stopFrame();
    if(!shift.work[1]){
      shift.work[1]={...fresh(shift.plans[1]),parts:job().parts.map(p=>p.slice())};
    }
    const focus=selected;
    shift.side=1-shift.side;
    showOrder(focus);
  }
  function showOrder(focus) {
    selected=focus??order().nodes.findIndex(n=>!n.fixed);
    clue=0;analysis=meshes();layout=fitLayout();par=shift?shift.limit:nearest(order(),initial(order())).changed.length;
    mode=job().tested && analysis.result==='ok'?'finished':'ready';
    turns=mode==='finished'?order().inputTurns:0;
    save();render();
  }
  function selectShaft(i,returnFocus=false,byHint=false) {
    if(!order().nodes[i] || order().nodes[i].fixed)return;
    if(!byHint && i!==selected)clue=0;
    selected=i;renderParts();drawBench();renderStatus();
    if(returnFocus)$('drawing').querySelector('[data-axis="'+i+'"]')?.focus({preventScroll:true});
  }
  function install(part,undo=false){
    if(same(job().parts[selected],part))return;
    if(!undo)job().history.push({selected,part:job().parts[selected]});
    if(job().history.length>80)job().history.shift();
    job().tested=false;job().moves++;
    stopFrame();mode='ready';turns=0;clue=0;
    job().parts[selected]=part.slice();analysis=meshes();
    save();renderParts();drawBench();renderStatus();
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
      for(const wheel of $('drawing').querySelectorAll('[data-wheel="'+selected+'"]')){
        wheel.parentElement.animate([{translate:'0 -9px',opacity:.4},{translate:'0 2px',offset:.65},{translate:'0 0',opacity:1}],{duration:220});
      }
    }
  }
  function finish() {
    stopFrame();mode='finished';
    if(analysis.result==='ok') {
      job().tested=true;
      if(shift){renderStatus();return;}
      job().solution=job().parts.slice();
      if(job().moves===par && !job().helped)job().star=true;
      save(true);
    }
    renderStatus();
  }
  function tick(time) {
    if(mode!=='running')return;
    const target=stepTarget??order().inputTurns;
    if(previous!==null) turns=Math.sign(target)*Math.min(Math.abs(target),Math.abs(turns)+Math.min(120,time-previous)*(stepTarget?1:speed)/1350);
    previous=time;renderMotion();
    if(turns===order().inputTurns)finish();
    else if(turns===target)pause();
    else frame=requestAnimationFrame(tick);
  }
  function pause(){
    if(mode!=='running')return;
    stopFrame();mode='paused';renderStatus();
  }
  // Each key click winds the same rigid train. A second click during a
  // quarter-turn queues the next step. A regular run takes over from here.
  $('crank').onclick=()=>{
    if(mode==='running' && stepTarget===null)pause();
    const target=order().inputTurns;
    if(mode==='finished')turns=0;
    clue=0;
    if(analysis.clash){renderMotion();finish();return}
    stepTarget=Math.sign(target)*Math.min(Math.abs(target),Math.abs(stepTarget??turns)+.25);
    if(mode==='running')return;
    mode='running';previous=null;renderMotion();renderStatus();
    frame=requestAnimationFrame(tick);
  };
  function toggleRun(){
    if(mode==='running')return pause();
    clue=0;
    if(mode!=='paused')turns=0;
    if(analysis.clash){renderMotion();finish();return}
    mode='running';previous=null;renderMotion();renderStatus();frame=requestAnimationFrame(tick);
  }
  function fillDialog(){
    $('dialogTitle').textContent=t(dialogMode==='orders'?'choose':dialogMode);
    const body=$('dialogBody');body.replaceChildren();
    function line(tag,value){
      const p=document.createElement(tag);p.textContent=value;body.append(p);return p;
    }
    if(dialogMode==='shift'){
      line('p',t('shiftGuide'));
      ClockBench.shifts.forEach(({number,limit},i)=>{
        const b=line('button',two(i+1)+' · '+title(number-1));
        b.className='order-link';
        b.dataset.shift=i;
        const detail=document.createElement('i');
        detail.textContent='⇄ '+limit;
        b.append(detail);
        b.setAttribute('aria-current',String(shift?.id===i));
      });
    } else if(dialogMode==='help'){
      line('h3',shift?t('shift'):title(index));line('p',shift?t('shiftGuide'):note());
      for(const key of ['guide','crank','rule2','meshRule','rateRule','testRule',shift?'shiftRule':'rule3'])line('p',t(key));
    } else if(dialogMode==='lens'){
      if(shift){
        line('h3',t('shift')+' · '+$('steps').textContent);
        shift.plans.forEach((p,i)=>{
          const target=extra()?'   '+extra()+' '+signed(asFraction(p.targets[extra()])):'';
          line('div',sideName(i)+' · H '+signed(asFraction(p.handTurns))+target);
        });
        for(const i of changes())line('div',order().nodes[i].id+' · '+shift.work.map(j=>partLabel(j.parts[i])).join(' ⇄ '));
      }
      line('h3',title(shift?shift.number-1:index));line('b',t(mode==='finished'?'observed':'predict')+' / '+t('goal'));
      order().nodes.forEach((n,i)=>{
        const target=n.id==='H'?order().handTurns:goal(n.id);
        const row=line('div',n.id+'   '+partName(job().parts[i]));
        row.className='measure';
        const value=document.createElement('b');
        value.textContent=actual(i)+(target===undefined?'':' / '+signed(asFraction(target)));
        row.append(value);
      });
      line('h3',t('fits'));
      for(const {a,b,za,zb,plane} of analysis.contacts){
        line('div',t(plane?'upper':'lower')+'   '+order().nodes[a].id+' '+za+' ⇄ '+zb+' '+order().nodes[b].id);
      }
      line('p',diagnostic());
      line('h3','Σ '+t('spacing'));
      order().nodes.forEach((n,i)=>{if(!n.fixed)line('div',n.id+'   '+spans(i).join('   '))});
      line('p',t('rule2'));line('p',t('rateRule'));
    } else {
      const shifts=line('button','⇄ '+t('shift')+' · '+ClockBench.shifts.length+' ›');
      shifts.className='order-link';shifts.id='shift-list';
      for(const i of [N,...orders.keys()]){
        if(i%6===0 && i<N)line('h3',t('chapter'+(i/6)));
        const b=document.createElement('button');b.className='order-link';b.dataset.order=i;
        b.setAttribute('aria-current',String(!shift&&i===index));
        const num=document.createElement('small');num.textContent=i===N?today().slice(5):two(i+1);
        const mark=document.createElement('i');mark.textContent=jobs[i].star?'★':jobs[i].solution?'✓':jobs[i].moves?'◌':'';
        b.append(num,title(i),mark);
        b.setAttribute('aria-label',(i===N?today():t('order',{n:i+1}))+' · '+title(i)+(jobs[i].solution?' · '+t(jobs[i].star?'master':'done'):''));
        body.append(b);
      }
      line('p',t('rule3'));
    }
  }
  function openDialog(which){
    pause();dialogMode=which;
    if(index!==N)checkDate();
    fillDialog();$('sheet').showModal();$('dialogBody').scrollTop=0;
  }
  const hintButton=GameQuality.button('quality-hint','hint',()=>{
    if(shift){swapShift();return;}
    pause();
    const move=ClockBench.hint(order(),job().parts);
    clue=move?Math.min(3,clue+1):1;
    if(move)job().helped=true;
    save();
    if(move && clue>1)selectShaft(move.index,false,true);
    else renderStatus();
  },$('help'));
  hintButton.removeAttribute('data-i18n');
  $('undo').onclick=()=>{
    const edit=job().history.pop();if(!edit)return;
    selected=edit.selected;install(edit.part,true);
  };
  $('reset').onclick=()=>{
    if(shift){stopFrame();shift.work[shift.side]=fresh(order());showOrder();return;}
    const {solution,star}=job();jobs[index]={...fresh(order()),solution,star};
    loadOrder(index);
  };
  $('speed').onclick=()=>{speed=speed===4?1:speed*2;$('speed').textContent=speed+'×';renderStatus()};
  $('daily').onclick=()=>loadOrder(N);
  $('lens').onclick=()=>openDialog('lens');
  $('drawing').addEventListener('click' ,e=>{const g=e.target.closest('[data-axis]');if(g)selectShaft(+g.dataset.axis);});
  $('drawing').addEventListener('keydown',e=>{
    const g=e.target.closest('[data-axis]');
    if(g && (e.key==='Enter'||e.key===' ')){e.preventDefault();selectShaft(+g.dataset.axis,true);}
  });
  $('parts').addEventListener('click',e=>{const b=e.target.closest('[data-part]');if(b)install(activeNode().choices[+b.dataset.part]);});
  $('shafts').addEventListener('click',e=>{const b=e.target.closest('[data-shaft]');if(b)selectShaft(+b.dataset.shaft);});
  $('remove').addEventListener('click',()=>install([])); $('run').addEventListener('click',toggleRun);
  $('next').addEventListener('click',()=>{
    if(shift){
      if(shift.id+1<ClockBench.shifts.length)startShift(shift.id+1);else openDialog('shift');
      return;
    }
    if(index>=N-1)openDialog('orders');else loadOrder(index+1);});
  $('orders').addEventListener('click',()=>openDialog('orders')); $('help').addEventListener('click',()=>openDialog('help'));
  $('close').addEventListener('click',()=>$('sheet').close());
  $('dialogBody').addEventListener('click',e=>{
    if(e.target.closest('#shift-list')){
      dialogMode='shift';fillDialog();$('sheet').scrollTop=0;return;
    }
    const target=e.target.closest('[data-shift]');
    if(target){$('sheet').close();startShift(+target.dataset.shift);return;}
    const b=e.target.closest('[data-order]');if(b){$('sheet').close();loadOrder(+b.dataset.order);}});
  $('sheet').addEventListener('click',e=>{
    if(e.target!==$('sheet'))return;
    const r=$('sheet').getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) $('sheet').close();
  });
  window.addEventListener('boopland:languagechange',render);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pagehide',pause);
  function resizeDrawing() {
    const {width,height}=$('drawing').getBoundingClientRect();
    if(!layout)return;
    const zoom=$('zoom').getAttribute('aria-pressed')==='true';
    const w=layout.width+24,h=layout.height+24;
    $('drawing').classList.toggle('zoom',zoom);
    $('drawing').setAttribute('viewBox',zoom?[255-w/2,210-h/2,w,h].join(' '):width/height<1.27?'61 -18 388 422':'0 -18 510 422');
  }
  $('zoom').onclick=()=>{
    const zoom=$('zoom').getAttribute('aria-pressed')!=='true';
    $('zoom').setAttribute('aria-pressed',String(zoom));$('zoom').querySelector('b').textContent=zoom?'−':'+';
    resizeDrawing();
  };
  new ResizeObserver(resizeDrawing).observe($('drawing'));
  resizeDrawing();
  loadOrder(window.BooplandFeed?.pick(N) ?? last);
})();
