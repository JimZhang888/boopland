(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t('bonsai.'+key,values);
  const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
  const B=Bonsai,cv=$('tree'),fx=$('effects'),stage=$('stage'),dialog=document.querySelector('dialog');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland:four-season-bonsai:1';
  const fresh=(species=0,seed=318)=>({species,seed,steps:[]});
  const copy=o=>JSON.parse(JSON.stringify(o));
  let data={record:fresh(),album:[],seals:[],job:0,light:0};
  let plant,mode='light',selected=0,drag=null,frame,model,ratio,preview;
  let page='',param,toastTimer,notice,animation,warning=false;
  let reel,timer,playing=false;
  const tabSave = window.BooplandProgress({
    merge(next, other, before) {
      const entries = Array.isArray(other.seals) ? other.seals : [];
      next.seals = [...new Set([...entries,...next.seals].filter(i => Number.isInteger(i) && i >= 0 && i < 18))];
      const playable = record => {
        try { return valid(record) && !!B.play(record); } catch { return false; }
      };
      if (playable(other.record) && JSON.stringify(next.record) === JSON.stringify(before.record ?? fresh()))
        next.record = other.record;
      // Reapply only local additions and removals, preserving edits from other tabs.
      const key = v => JSON.stringify(v);
      const saved = Array.isArray(other.album) ? other.album.filter(playable) : [];
      const original = new Set((Array.isArray(before.album) ? before.album : []).map(key));
      const current = new Set(next.album.map(key));
      const added = next.album.filter(v => !original.has(key(v)));
      const kept = saved.filter(v => original.has(key(v)) ? current.has(key(v)) : !current.has(key(v)));
      next.album = added.concat(kept).slice(0, 24);
    }
  });
  const valid=r=>r && [0,1,2].includes(r.species) && Number.isInteger(r.seed) && Array.isArray(r.steps);
  try{
    const saved=JSON.parse(tabSave.getItem(key));
    if(saved && typeof saved==='object'){
      if(Number.isInteger(saved.job)&&saved.job>=-1&&saved.job<B.briefs.length)data.job=saved.job;
      if([-1,0,1].includes(saved.light))data.light=saved.light;
      if(Array.isArray(saved.seals))data.seals=[...new Set(saved.seals.filter(i=>Number.isInteger(i)&&i>=0&&i<18))];
      if(Array.isArray(saved.album))data.album=saved.album.filter(r=>{
        try{return valid(r)&&!!B.play(r)}catch{return false}
      }).slice(0,24);
      if(valid(saved.record)){
        // Keep every replayable action up to the first broken edit.
        const r=saved.record;
        plant=B.start(r.species,r.seed);
        data.record=fresh(r.species,r.seed);
        for(const command of r.steps){
          if(!Array.isArray(command)||!B.apply(plant,command))break;
          data.record.steps.push(command);
        }
      }
    }
  }catch{warning=true;}
  plant=plant||B.play(data.record);
  const date=p=>t('year',{n:1+Math.floor(p.time/4)})+' · '+t('season'+p.time%4);
  const species=p=>t('species'+p.species);
  function store(){
    try{
      tabSave.setItem(key,JSON.stringify(data));
      if(warning&&notice?.[0]==='noStore'){
        clearTimeout(toastTimer);
        $('toast').hidden=true;
        notice=null;
      }
      warning=false;
    }
    catch{warning=true;toast('noStore');}
  }
  function toast(msg,fields){
    notice=[msg,fields];
    clearTimeout(toastTimer);
    $('toast').textContent=t(msg,fields);
    $('toast').hidden=false;
    toastTimer=setTimeout(()=>{$('toast').hidden=true;notice=null;},2300);
  }
  const stamp=(j=data.job)=>plant.species*6+j;
  function measure(){
    const w=stage.clientWidth,h=stage.clientHeight;
    ratio=Math.min(2.5,window.devicePixelRatio||1);
    for(let canvas of [cv,fx]){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    draw();
  }
  function world(ctx,f) {
    ctx.setTransform(ratio*f.scale,0,0,ratio*f.scale,ratio*f.x,ratio*f.y);
    ctx.lineJoin=ctx.lineCap='round';
  }
  function dot(ctx,x,y,size,fill,stroke,width=1){
    ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);
    ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function guide(c) {
    const s=frame.scale;
    c.save();c.lineWidth=1.35/s;c.setLineDash([3/s,5/s]);c.strokeStyle='#876d4b99';c.fillStyle='#a3ae6314';
    if([1,3,5].includes(data.job)){
      const d=data.job===3?120:46;
      for(let side of data.job===1?[-1]:[-1,1]){
        c.beginPath();c.moveTo(side*d,-5);c.lineTo(side*d,-440);c.stroke();
        c.fillRect(side*d,-420,side*300,415);
      }
    }
    if(data.job===4) {
      c.beginPath();c.moveTo(-330,-190);c.lineTo(330,-190);c.stroke();
      for(let i of [-1,1]) {c.strokeRect(i*100,-66,i*206,66);c.fillRect(i*100,-66,i*206,66);}
    }
    c.restore();
  }
  function draw(fixed=false){
    if(!cv.width || !cv.height) return;
    const c=cv.getContext('2d'),tree=preview||plant;
    model=B.shape(tree);
    if(!fixed) frame=Ink.frame(model,stage.clientWidth,stage.clientHeight);
    c.resetTransform();c.clearRect(0,0,cv.width,cv.height);
    world(c,frame);
    guide(c);
    const chosen=selected?B.subtree(tree,selected):null;
    Ink.scene(c,tree,model,{bare:mode!=='light',chosen});
    const scale=frame.scale;
    const ring=(x,y,r,color,edge='#fffcf1')=>dot(c,x,y,r/scale,color,edge,1.4/scale);
    if(mode==='light'){
      const future=copy(plant);B.apply(future,['light',data.light]);
      const growth=B.shape(future).branches.filter(v=>v.id>=plant.serial);
      for(let v of growth) {
        c.beginPath();c.moveTo(v.parent.x,v.parent.y);c.quadraticCurveTo(v.cx,v.cy,v.x,v.y);
        c.lineWidth=3/scale;c.strokeStyle='#fff9dcc0';c.stroke();
        c.setLineDash([2/scale,4/scale]);c.lineWidth=1.6/scale;c.strokeStyle='#776133';c.stroke();c.setLineDash([]);
        ring(v.x,v.y,3.1,'#dfa446','#775124');
      }
    } else {
      const cut=mode==='cut';
      for(let v of model.branches) {
        if(cut && !v.p)continue;
        if(chosen?.has(v.id)){
          c.beginPath();c.moveTo(v.parent.x,v.parent.y);c.quadraticCurveTo(v.cx,v.cy,v.x,v.y);
          c.lineWidth=3/scale;c.strokeStyle=cut?'#cf4f37':'#f9ba4d';c.stroke();
        }
        ring(v.mx,v.my,v.id===selected?7:3.4,v.id===selected?'#a33521':'#ffedba','#674127');
        if(selected===v.id) ring(v.mx,v.my,11,'#ffffff14','#a44b28');
      }
    }
    const bud=model.byId.get(tree.focus);
    if(bud){
      ring(bud.x,bud.y,10,'#f9c75f45','#88491f');
      ring(bud.x,bud.y,5,'#dc8d2e');
    }
  }
  function finishEffect(){
    cancelAnimationFrame(animation);
    fx.getContext('2d').clearRect(0,0,fx.width,fx.height);
  }
  function transition(previous,startAt,trim){
    finishEffect();
    if(reduce.matches)return;
    const c=fx.getContext('2d'),start=performance.now(),r=B.random(plant.serial);
    const dust=Array.from({length:trim?12:23},()=>({x:r(),y:r(),a:r()*6,size:r()*4+2}));
    function step(now){
      const k=Math.min(1,(now-start)/920);
      c.clearRect(0,0,fx.width,fx.height);c.save();
      if(k<.4){c.globalAlpha=1-k/.4;c.drawImage(previous,0,0);}
      c.scale(ratio,ratio);c.globalAlpha=(1-k)*.9;
      for(const v of dust){
        const x=startAt.x+(v.x-.5)*(trim?90:stage.clientWidth*.83)+Math.sin(v.a+k*5)*13;
        const y=startAt.y+(trim?0:v.y*stage.clientHeight*.56)+k*67+k*k*49;
        c.save();c.translate(x,y);c.rotate(v.a+k*4);
        const winter=plant.time%4===3;
        c.fillStyle=['#f2988c','#80a563','#d86f3d','#fff'][plant.time%4];
        c.beginPath();c.ellipse(0,0,v.size,winter?v.size:v.size*.52,0,0,Math.PI*2);c.fill();c.restore();
      }
      c.restore();if(k<1)animation=requestAnimationFrame(step);
    }
    animation=requestAnimationFrame(step);
  }
  function meter(i){
    return B.check(plant,i).map(q=>{
      const key=q.key==='cut'?'cutCount':q.key==='year'?'age':q.key;
      const text=t(key,{n:q.goal});
      const label=q.val==null?text:['gap','sparse'].includes(q.key)?text+' '+q.val:text.replace(/ ≥[0-9]+ ·$/,'')+' '+q.val+' / '+q.goal;
      return '<span'+(q.ok?' class="mark">✓ ':'>')+label+'</span>';
    }).join('');
  }
  const button=(id,text,extra='')=>'<button data-action="'+id+'" '+extra+'>'+text+'</button>';
  const row=html=>'<div class="row">'+html+'</div>';
  const labeled=(id,text,label,extra='')=>button(id,text,'aria-label="'+t(label)+'" title="'+t(label)+'" '+extra);
  function refresh(){
    document.body.dataset.season=plant.time%4;
    $('species').querySelector('span').textContent=species(plant);
    $('species').setAttribute('aria-label',species(plant)+' · '+t('species'));
    $('date').textContent=date(plant);
    $('undo').disabled=$('replay').disabled=!data.record.steps.length;
    const job=data.job;
    $('brief').innerHTML='<strong>'+(job<0?t('free'):(data.seals.includes(stamp())?'✓ ':'')+t('job'+job))+'</strong>'+
      '<span class="meter">'+(job<0?t('tipsCount',{n:B.shape(plant).tips.length}):meter(job))+'</span>';
    $('task').title=t('task');
    for(let id of ['light','wire','cut']) $(id).setAttribute('aria-pressed',id===mode);
    const info=k=>'<span>'+t(k)+'</span>';
    let html='';
    if(mode==='light'){
      html=info(plant.time%4===2?'rest':plant.nodes.length===B.maxNodes?'dense':'forecast')+
        row(['↖','↑','↗'].map((a,i)=>labeled('light'+i,a,'dir'+i,'aria-pressed="'+(data.light===i-1)+'"')).join(''));
    }else if(!selected) html=info(mode==='cut'?'chooseCut':'chooseWire');
    else if(mode==='wire')html=info('drag')+row(labeled('ccw','↶','ccw')+labeled('cw','↷','cw')+
      labeled('focus',t('forceBud'),'budTip','aria-pressed="'+(plant.focus===selected)+'"'));
    else html=button('confirm',icon('cut')+t('trim',{n:B.subtree(plant,selected).size}),'class="danger"')+button('none',t('cancel'));
    $('controls').innerHTML=html;
    if(notice) $('toast').textContent=t(...notice);
    draw();
  }
  function cancelDrag(){
    drag=null;preview=null;
  }
  function tools(id){
    cancelDrag();selected=0;mode=id;finishEffect();refresh();
  }
  function done(){
    if(data.job>=0 && B.check(plant,data.job).every(q=>q.ok) && !data.seals.includes(stamp())){
      data.seals.push(stamp());store();show('won');
    }
  }
  function move(cmd) {
    const verb=cmd[0],effect=verb==='cut'||verb==='light';
    let old,at={x:stage.clientWidth/2,y:0};
    if(effect){
      old=document.createElement('canvas');old.width=cv.width;old.height=cv.height;old.getContext('2d').drawImage(cv,0,0);
      if(verb==='cut'){
        const v=model.byId.get(cmd[1]);at={x:frame.x+v.mx*frame.scale,y:frame.y+v.my*frame.scale};
      }
    }
    if(!B.apply(plant,cmd)){if(verb==='wire')toast('limit');draw();return;}
    data.record.steps.push(cmd);store();
    if(verb!=='wire')selected=0;
    if(verb==='light'||verb==='focus')mode='light';
    refresh();
    if(effect)transition(old,at,verb==='cut');
    if(verb==='cut')toast('bud');
    done();
  }
  function local(e){
    let a=cv.getBoundingClientRect();
    return {x:(e.clientX-a.left-frame.x)/frame.scale,y:(e.clientY-a.top-frame.y)/frame.scale};
  }
  function pick(p){
    let near=null,best=Infinity;
    for(let v of model.branches) {
      if(mode==='cut'&&!v.p)continue;
      let d=Math.min(Math.hypot(p.x-v.mx,p.y-v.my),Math.hypot(p.x-v.x,p.y-v.y)+3/frame.scale);
      if(d<best && d*frame.scale<Math.max(24,22*frame.scale)){near=v;best=d;}
    }
    return near;
  }
  cv.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    finishEffect();
    const p=local(e);
    if(p.y>0 && Math.abs(p.x)<110){show('pot');return;}
    const v=pick(p);
    if(!v){selected=0;refresh();return;}
    if(mode==='light')mode='wire';
    if(mode==='cut' && selected===v.id){move(['cut',selected]);return;}
    selected=v.id;
    if(mode==='wire'){
      drag={pointer:e.pointerId,x:e.clientX,wire:v.wire,turn:v.wire};
      cv.setPointerCapture(e.pointerId);
    }
    refresh();
  };
  cv.onpointermove=e=>{
    if(drag?.pointer!==e.pointerId)return;
    let dx=e.clientX-drag.x;
    let angle=Math.round(drag.wire+dx*95/Math.min(156,stage.clientWidth*.34));
    if(Math.abs(dx)<3)angle=drag.wire;
    if(drag.turn===angle)return;
    if(angle===drag.wire){preview=null;drag.turn=angle;draw(true);return;}
    let tree=copy(plant);
    if(B.apply(tree,['wire',selected,angle])){
      drag.turn=angle;preview=tree;draw(true);
    } else toast('limit');
  };
  cv.onpointerup=e=>{
    if(!drag || drag.pointer!==e.pointerId)return;
    const {turn,wire}=drag;
    cancelDrag();
    if(wire!==turn)move(['wire',selected,turn]);
    else draw();
  };
  cv.onlostpointercapture=e=>{if(e.pointerId===drag?.pointer){cancelDrag();draw();}};
  cv.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key;
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Enter','Escape'].includes(k))return;
    e.preventDefault();
    if(k==='Escape'){tools('light');return;}
    if(mode==='light'){if(k==='Enter')$('grow').click();else{data.light=k==='ArrowLeft'?-1:k==='ArrowRight'?1:0;refresh();}return;}
    if(k==='Enter'){if(selected && mode==='cut')move(['cut',selected]);return;}
    if(mode==='wire' && selected && (k==='ArrowLeft'||k==='ArrowRight')){action(k==='ArrowLeft'?'ccw':'cw');return;}
    const ids=model.branches.filter(v=>v.p||mode==='wire').map(v=>v.id);
    let i=ids.indexOf(selected);
    selected=ids[i<0?0:(i+ids.length+(k==='ArrowUp'||k==='ArrowLeft'?-1:1))%ids.length];
    refresh();
  };

  function thumb(canvas,tree,w=420,h=360) {
    canvas.width=w;canvas.height=h;
    const m=B.shape(tree),f=Ink.frame(m,w,h),c=canvas.getContext('2d');
    c.translate(f.x,f.y);c.scale(f.scale,f.scale);Ink.scene(c,tree,m);
  }
  function save(){
    if(data.album.length>=24){show('album');return;}
    const last=data.album[0];
    if(!last || JSON.stringify(last)!==JSON.stringify(data.record))data.album.unshift(copy(data.record));
    store();show('work',0);
  }
  function exportArt(landscape){
    const p=page==='work'?B.play(data.album[param]):plant;
    Ink.wallpaper(p,landscape).toBlob(blob=>{
      if(!blob){toast('error');return;}
      const a=document.createElement('a');
      a.download='bonsai-'+p.seed+'-'+p.time+'.png';a.href=URL.createObjectURL(blob);a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),8000);
    });
  }
  const workButtons=()=>row(button('portrait',t('portrait'))+button('wide',t('wide')));
  const item=(key,n,img)=>button(key,'<canvas data-thumb="'+img+'" width="320" height="266"></canvas>'+n);
  function setFrame(count){
    count=Math.min(count,reel.record.steps.length);
    if(count<reel.i){reel.tree=B.play(reel.record,0);reel.i=0;}
    while(reel.i<count)B.apply(reel.tree,reel.record.steps[reel.i++]);
    thumb($('film'),reel.tree,760,624);
    $('filmDate').textContent=date(reel.tree)+' · '+reel.i+' / '+reel.record.steps.length;
    $('slider').value=count;
    if(count===reel.record.steps.length)pause();
  }
  function pause(){
    clearInterval(timer);playing=false;
    if($('play')) $('play').textContent=t('play');
  }
  function run(){
    if(reel.i===reel.record.steps.length)setFrame(0);
    playing=true;$('play').textContent=t('pause');
    timer=setInterval(()=>{
      if(document.hidden||!dialog.open){pause();return;}
      setFrame(reel.i+Math.ceil(reel.record.steps.length/80));
    },Math.max(185,Math.min(970,14800/reel.record.steps.length)));
  }
  const img='<canvas id="portrait" width="760" height="624"></canvas>';
  function show(name,value,again=false){
    if(!again){pause();cancelDrag();draw();}
    page=name;param=value;
    let html='',title=t(name);
    const para=k=>'<p>'+t(k)+'</p>';
    const pageButton=(id,key=id)=>button(id,t(key),'class="primary"');
    if(name==='task'){
      title+=' · '+data.seals.length+' / 18';
      html=button('job-1',t('free'),data.job<0?'class="active"':'');
      B.briefs.forEach((_,j)=>{
        html+=button('job'+j,'<strong>'+(data.seals.includes(stamp(j))?'✓ ':'')+t('job'+j)+'</strong><span>'+t('goal'+j)+'</span>','class="list '+(j===data.job?'active':'')+'"');
      });
    }
    if(name==='help'){
      for(let [id,k] of [['grow','helpGrow'],['light','helpLight'],['cut','helpCut'],['wire','helpWire'],['grow','budTip'],['paper','helpTask'],['book','helpBook']])
        html+='<div class="rule">'+icon(id)+para(k)+'</div>';
      html+=para('helpTree')+pageButton('exit','close');
    }
    if(name==='species'||name==='pot'){
      const pots=name==='pot';
      html='<div class="thumb">';
      for(let i=0;i<(pots?4:3);i++)html+=item(name+i,t(name+i),i);
      html+='</div>';
      if(!pots)html+=para('replace');
    }
    if(name==='won'){
      html='<div class="stamp">✓ '+t('job'+data.job)+' · '+species(plant)+'</div>'+img+
        row(pageButton('save')+button('task',t('task')))+button('job-1',t('free'));
    }
    if(name==='album'){
      title+=' · '+data.album.length+' / 24';
      html=(warning?para('noStore'):'')+(data.album.length>=24?para('full'):pageButton('save'))+workButtons();
      html+='<div class="thumb">'+data.album.map((r,i)=>item('work'+i,species(r)+' · '+date(B.play(r)),i)).join('')+'</div>';
    }
    if(name==='work'){
      const r=data.album[value],p=B.play(r);title=species(p)+' · '+date(p);
      html=img+workButtons()+row((r.steps.length?button('replay',t('replay')):'')+button('resume',t('resume')))+row(button('album',t('album'))+button('remove',t('remove')));
    }
    if(['new','resume','remove'].includes(name)){
      html=para(name==='remove'?'deleteHint':'replace')+row(button('cancel',t('cancel'))+button('yes',t(name),'class="'+(name==='remove'?'danger':'primary')+'"'));
    }
    if(name==='replay'){
      if(!again){
        const record=value==null?data.record:data.album[value];
        reel={i:0,record,tree:B.play(record,0)};
      }
      html='<canvas id="film" width="760" height="624"></canvas><div id="filmDate"></div><div class="timeline">'+button('play',t(playing?'pause':'play'),'id="play"')+'<input aria-label="'+t('replay')+'" type="range" id="slider" min="0" max="'+reel.record.steps.length+'"></div>';
      if(value!=null)html+=button('work'+value,t('album'));
    }
    $('headline').textContent=title;
    $('pages').innerHTML=html;
    if(!dialog.open)dialog.showModal();
    if(!again)dialog.scrollTop=0;
    if($('portrait'))thumb($('portrait'),name==='work'?B.play(data.album[value]):plant,760,624);
    for(let canvas of dialog.querySelectorAll('[data-thumb]')){
      const i=+canvas.dataset.thumb;
      let tree;
      if(name==='album')tree=B.play(data.album[i]);
      else if(name==='pot'){tree=copy(plant);tree.pot=i;}
      else {tree=B.start(i);for(let j=0;j<[4,2,2][i];j++)B.apply(tree,['light',0]);}
      thumb(canvas,tree,320,266);
    }
    if(name==='replay'){
      setFrame(reel.i);
      $('slider').oninput=e=>{pause();setFrame(+e.target.value);};
      if(!again&&!reduce.matches)run();
    }
  }
  function action(id){
    if(id==='none'){selected=0;refresh();}
    else if(id==='focus')move(['focus',selected]);
    else if(id==='confirm')move(['cut',selected]);
    else if(id==='ccw'||id==='cw')move(['wire',selected,model.byId.get(selected).wire+(id==='ccw'?-8:8)]);
    else if(id.startsWith('light')){
      data.light=+id.slice(5)-1;store();refresh();
      document.querySelector('[data-action="'+id+'"]').focus({preventScroll:true});
    }
    else if(id==='save')save();
    else if(id==='portrait'||id==='wide')exportArt(id==='wide');
    else if(id==='exit')dialog.close();
    else if(id==='play')playing?pause():run();
    else if(id==='task'||id==='album')show(id);
    else if(id.startsWith('species'))show('new',+id.slice(7));
    else if(id.startsWith('work'))show('work',+id.slice(4));
    else if(id.startsWith('pot')){dialog.close();move(['pot',+id.slice(3)]);}
    else if(id.startsWith('job')){
      data.job=+id.slice(3);store();dialog.close();refresh();done();
    }else if(id==='cancel')show(page==='new'?'species':'work',param);
    else if(id==='yes'){
      if(page==='remove'){data.album.splice(param,1);store();show('album');return;}
      data.record=page==='new'?fresh(param,Math.floor(Math.random()*1e6)):copy(data.album[param]);
      data.light=0;plant=B.play(data.record);store();dialog.close();tools('light');done();
    }else show(id,param);
  }
  for(let id of ['help','replay','pot','species','album','task']) $(id).onclick=()=>show(id);
  for(let id of ['wire','cut','light'])$(id).onclick=()=>tools(id);
  $('save').onclick=save;
  $('grow').onclick=()=>{cancelDrag();move(['light',data.light]);};
  $('undo').onclick=()=>{
    data.record.steps.pop();plant=B.play(data.record);store();tools(mode);
  };
  $('close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{if(!dialog.open){pause();page='';reel=null;}});
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const a=dialog.getBoundingClientRect();if(e.clientX<a.left||e.clientY<a.top||e.clientY>a.bottom||e.clientX>a.right)dialog.close();});
  for(let id of ['pages','controls'])$(id).onclick=e=>{
    const btn=e.target.closest('[data-action]');if(btn)action(btn.dataset.action);
  };
  window.addEventListener('boopland:languagechange',()=>{
    refresh();if(dialog.open)show(page,param,true);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();cancelDrag();finishEffect();draw();}});
  new ResizeObserver(measure).observe(stage);
  refresh();measure();
  if(warning)toast('noStore');
})();
