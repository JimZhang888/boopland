'use strict';
const App=(()=>{
  const $=id=>document.getElementById(id), ui=BooplandI18n;
  const t=(key,v)=>ui.t('crayon.'+key,v);
  const {start,step,rank,points,courses,FPS,LIMIT,N}=Rush;
  const art=Studio, board=$('board'),pad=$('pad'),content=$('content');
  const modes=['quick','cup','practice'], levels=['soft','normal','hard'];
  const faces=['you','rabbit','bear','frog'];
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other,before){
      const a=next.record,b=other.record;
      if(!b)return;
      for(const key of ['wins','plays','cups'])if(int(b[key],1e8)){
        const old=before.record?.[key];
        a[key]=Math.min(1e8,b[key]+Math.max(0,a[key]-(int(old,1e8)?old:0)));
      }
      a.best.forEach((v,i)=>{
        const score=b.best?.[i];
        if(Number.isFinite(score)&&score<=1)a.best[i]=Math.max(v,score);
      });
      a.titles.forEach((v,i)=>{
        if(int(b.titles?.[i],15))a.titles[i]=Math.max(v,b.titles[i]);
      });
    }
  });
  const key='boopland:crayon-rush:1';
  const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#'+name+'"/></svg>';
  const num=(x,digits=0)=>x.toLocaleString(ui.language,{minimumFractionDigits:digits,maximumFractionDigits:digits});
  const pct=(x,d=1)=>num(x*100,d)+'%';
  const int=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
  function el(tag,parent,cls,text){
    const a=document.createElement(tag);
    if(cls)a.className=cls;
    if(text!==undefined)a.textContent=text;
    parent.append(a);return a;
  }
  function face(parent,id){const a=el('canvas',parent);art.face(a,id);return a}
  function button(parent,text,action,cls){
    const b=el('button',parent,cls,text);b.onclick=action;return b;
  }
  let mode=0,level=0,map=0,series=0,round=0,totals=[0,0,0,0],g;
  let state='ready',popup='',draft,priorFocus,blocked=false;
  let record={wins:0,plays:0,cups:0,best:Array(18).fill(0),titles:Array(6).fill(0)};
  let path=[],drawing=false;
  let aim=null,pointer=null,anchor=null,stick=null,keys=new Set(),scores=[];
  let last=0,partial=0,dirty=true,seed;
  function save(){
    try{
      const snapshot=state==='play'||state==='paused'?Rush.snapshot(g):null;
      let next=round,bank=totals;
      if(state==='done'&&mode===1&&round<2)next++;
      else if(state==='done'){next=0;bank=[0,0,0,0]}
      localProgress.setItem(key,JSON.stringify({mode,level,map,series,round:next,totals:bank,record,snapshot}));
      blocked=false;
    }catch{blocked=true}
  }
  function load(){
    let data;
    try{data=JSON.parse(localProgress.getItem(key))}catch(err){blocked=err.name!=='SyntaxError'}
    if(data&&typeof data==='object'){
      const r=data.record||{};
      for(const k of ['wins','plays','cups'])if(int(r[k],1e8))record[k]=r[k];
      if(record.wins>record.plays)record.wins=0;
      if(Array.isArray(r.best))record.best=record.best.map((_,i)=>Number.isFinite(r.best[i])&&r.best[i]>=0&&r.best[i]<=1?r.best[i]:0);
      if(Array.isArray(r.titles))record.titles=record.titles.map((_,i)=>int(r.titles[i],15)?r.titles[i]:0);
      if(int(data.mode,2)&&int(data.map,5)&&int(data.level,2)&&int(data.series,1)){
        ({mode,map,level,series}=data);
        if(mode===1&&int(data.round,2)&&Array.isArray(data.totals)&&data.totals.length===4&&
          data.totals.every(n=>int(n,data.round*5)&&n>=data.round)){
          round=data.round;totals=data.totals;
        }
      }else data=null;
    }
    fresh();
    if(data?.snapshot&&Rush.restore(g,data.snapshot)){state='paused';popup='pause'}
  }
  function release(){
    const id=pointer;pointer=null;
    for(const a of [pad,board])if(id!==null&&a.hasPointerCapture(id))a.releasePointerCapture(id);
    keys.clear();path=[];drawing=false;stick=anchor=aim=null;pad.classList.remove('active');dirty=true;
  }
  function fresh(){
    release();state='ready';popup='';partial=0;
    if(mode===1)map=courses[series][round];
    seed=Math.floor(Math.random()*4294967296);
    g=start(map,level,mode===2,seed);
  }
  function reset(all=false){
    if(all){round=0;totals=[0,0,0,0]}
    fresh();save();render();
  }
  function finish(){
    release();state='done';
    const values=g.count.slice(1), place=rank(values,0);
    record.plays++;
    if(place===1&&values.filter(v=>v===values[0]).length===1)record.wins++;
    const idx=map*3+level;
    record.best[idx]=Math.max(record.best[idx],values[0]/g.total);
    if(mode===1){
      const award=points(values);totals=totals.map((s,i)=>s+award[i]);
      if(round===2){
        const k=series*3+level;
        record.titles[k]=Math.max(record.titles[k],totals[0]);
        if(rank(totals,0)===1&&totals.filter(n=>n===totals[0]).length===1)record.cups++;
      }
    }
    popup='result';save();render();
  }
  function open(name){
    if(!popup)priorFocus=document.activeElement;
    if(state==='play'){release();state='paused';save()}
    if(name==='setup')draft={mode,level,map,series};
    popup=name;render();
  }
  function hide(){
    if(popup==='result'){popup='';render();return}
    if(state==='paused'&&popup!=='pause'){open('pause');return}
    if(state==='paused'){state='play';last=performance.now()}
    popup='';render();
    if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});
  }
  const heading=text=>$('heading').textContent=text;
  const paragraph=(text,cls='center')=>el('p',content,cls,text);
  const action=(label,fn,primary=false)=>button($('actions'),t(label),fn,primary?'main':'');
  function configure(){
    heading(t('choose'));
    const choose=(list,prop,labels,style,preview)=>{
      const row=el('div',content,style);
      list.forEach((k,i)=>{
        const b=button(row,'',()=>{
          const y=content.scrollTop;
          draft[prop]=i;render();content.scrollTop=y;
          document.querySelector('[data-opt="'+prop+i+'"]')?.focus({preventScroll:true});
        },'opt');
        b.dataset.opt=prop+i;
        b.setAttribute('aria-pressed',i===draft[prop]);
        if(preview)art.miniature(el('canvas',b),draft.mode===1?courses[i][0]:i);
        el('span',b,'',t(labels+k));
      });
    };
    choose(modes,'mode','','row');
    if(draft.mode!==2)choose(levels,'level','','row');
    if(draft.mode===1)choose([0,1],'series','set','maps duo',true);
    else choose([0,1,2,3,4,5],'map','map','maps',true);
    paragraph(t(['quickTip','cupTip','freeTip'][draft.mode]));
    if(state==='paused'||mode===1&&round>0&&state!=='done')paragraph(t('replace'));
    action('cancel',hide);
    action('start',()=>{({mode,level,map,series}=draft);reset(true)},true);
  }
  function showResults(){
    const v=g.count.slice(1), final=mode===1&&round===2;
    const scores=final?totals:v;
    const order=scores.map((_,i)=>i).sort((a,b)=>scores[b]-scores[a]);
    const win=rank(scores,0)===1,tie=win&&scores.filter(q=>q===scores[0]).length>1;
    heading(t(tie?'tie':win?final?'champ':'win':'place',{n:rank(scores,0)}));
    if(win&& !tie)el('div',content,'award').innerHTML=icon('cup');
    if(mode===1)paragraph(t(final?'overall':'round',{n:round+1})+' · '+t('points'));
    else paragraph(t('map'+map)+' · '+t('area'));
    for(const i of order){
      const row=el('div',content,'result'+(i===0?' me':''));
      el('i',row,'',rank(scores,i));face(row,i);el('b',row,'',t(faces[i]));
      el('small',row,'',num(v[i]));el('span',row,'',pct(v[i]/g.total));
      if(mode===1)el('b',row,'','+'+points(v)[i]+' / '+totals[i]);
    }
    if(mode!==1)paragraph(t('blank')+' '+pct(g.count[0]/g.total)+' · '+t('best')+' '+pct(record.best[map*3+level]/1));
    action('view',hide);
    if(mode===1&&!final)action('next',()=>{round++;reset()},true);
    else action('again',()=>reset(true),true);
  }
  function dialog(){
    $('veil').hidden=!popup;document.body.classList.toggle('open',!!popup);
    for(const id of ['paper','bottom','help','pause','mode','field','records'])$(id).inert=!!popup;
    if(!popup)return;
    content.replaceChildren();$('actions').replaceChildren();
    $('dismiss').hidden=popup==='pause';
    if(popup==='setup')configure();
    if(popup==='help'){
      heading(t('help'));
      for(const [i,k] of ['how','power','rules','rivals','cupTip','key'].entries()){
        const p=paragraph('','hint');
        if(i===0)face(p,0);
        else if(i===3)face(p,1);
        else p.innerHTML=icon(['','bolt','timer','','cup','query'][i]);
        el('span',p,'',t(k)+(i===0?' '+t('drawPath'):''));
      }
      action('ok',hide,true);
    }
    if(popup==='records'){
      heading(t('records'));
      paragraph(t('stats',{w:record.wins,n:record.plays,c:record.cups}));
      paragraph(t('best')+' · '+levels.map(k=>t(k)).join(' / '));
      for(let i=0;i<8;i++){
        const row=el('div',content,'record');
        el('span',row,'',t(i<6?'map'+i:'set'+(i-6)));
        const values=i<6?record.best:record.titles,idx=(i%6)*3;
        el('b',row,'',values.slice(idx,idx+3).map(n=>!n?'–':i<6?pct(n):n+'/15').join(' · '));
      }
      action('ok',hide,true);
    }
    if(popup==='pause'){
      heading(t('pause'));
      paragraph(t('map'+map)+' · '+(mode===2?t('practice'):t(levels[level])));
      if(mode===1)paragraph(t('round',{n:round+1})+' · '+totals.join(' / '));
      action('choose',()=>open('setup'));action('retry',()=>reset());action('resume',hide,true);
    }
    if(popup==='result')showResults();
    if(blocked)paragraph(t('blocked'));
    content.scrollTop=0;
    $('actions').querySelector('.main')?.focus({preventScroll:true});
  }
  function render(){
    dirty=true;wake();
    $('mode').innerHTML=icon(['timer','cup','redo'][mode])+t(modes[mode])+icon('down');
    $('field').innerHTML=(mode===1?(round+1)+'/3 · ':'')+t('map'+map)+icon('down');
    $('pause').disabled=state==='ready';
    const label=state==='done'?'result':'pause';
    $('pause').innerHTML=icon(state==='done'?'cup':'stop');
    $('pause').dataset.i18nLabel=$('pause').dataset.i18nTitle='crayon.'+label;
    $('pause').ariaLabel=$('pause').title=t(label);
    $('score').replaceChildren();
    $('coverage').replaceChildren();
    $('results').hidden=state!=='done';
    pad.hidden=state==='done';
    $('notice').hidden=state==='done';
    scores=g.pens.map((p,i)=>{
      el('span',$('coverage')).style.backgroundColor=art.ink[i];
      const box=el('div',$('score'),'racer');
      box.style.setProperty('--color',art.edge[i]);
      face(box,i);el('i',box,'',art.stamps[i]).ariaHidden='true';
      return el('span',box);
    });
    $('notice').textContent='';updateHud();dialog();
  }
  function updateHud(){
    const s=Math.ceil((LIMIT-g.tick)/FPS), clock=$('clock');
    clock.textContent=mode===2?'∞':'0:'+String(s).padStart(2,'0');
    $('timerBox').classList.toggle('urgent',mode!==2&&s<=5);
    const areas=g.count.slice(1);
    scores.forEach((e,i)=>{
      const value=pct(areas[i]/g.total);
      $('coverage').children[i].style.width=(areas[i]*100/g.total)+'%';
      e.textContent=value;e.parentNode.ariaLabel=t(faces[i])+' '+value;
      e.parentNode.classList.toggle('lead',mode!==2&&rank(areas,i)===1&&areas.filter(v=>v===areas[i]).length===1);
    });
    const msg=state==='done'?t('result'):state==='ready'?t(mode===2?'freeTip':'intro'):
      g.pens[0].power?t('wide'):mode===2?t(areas[0]>=.9*g.total?'great':'practiceGoal'):
      t('place',{n:rank(areas,0)})+' · '+t(levels[level])+' · '+t('take');
    if($('notice').textContent!==msg)$('notice').textContent=msg;
  }
  function begin(){
    if(popup||state==='done')return false;
    if(state==='ready'){state='play';last=performance.now();render()}
    return state==='play';
  }
  function steer(e){
    if(pointer!==e.pointerId)return;
    const r=e.currentTarget.getBoundingClientRect();
    const x=e.clientX-r.left,y=e.clientY-r.top;
    if(e.currentTarget===board){
      const bound=n=>Math.max(0,Math.min(N,n));
      const u=bound(x*N/r.width),v=bound(y*N/r.height);
      if(e.type==='pointerdown')drawing=Math.hypot(u-g.pens[0].x,v-g.pens[0].y)<=43;
      if(drawing)Rush.trace(path,u,v);
      else aim={x:u,y:v};
    }else{
      const dx=x-anchor.x,dy=y-anchor.y,len=Math.hypot(dx,dy)||1;
      const size=Math.min(1,28/len);
      stick={x:dx*size,y:dy*size};
      $('stick').style.left=(anchor.x+stick.x)+'px';
      $('stick').style.top=(anchor.y+stick.y)+'px';
    }
  }
  for(const zone of [board,pad]){
    zone.onpointerdown=e=>{
      if(e.button!==0||pointer!==null||!e.isPrimary||!begin())return;
      e.preventDefault();release();pointer=e.pointerId;zone.setPointerCapture(pointer);
      if(zone===pad){
        const r=pad.getBoundingClientRect();
        anchor={x:e.clientX-r.left,y:e.clientY-r.top};pad.classList.add('active');
        pad.style.setProperty('--sx',anchor.x+'px');pad.style.setProperty('--sy',anchor.y+'px');
      }
      steer(e);
    };
    zone.onpointermove=steer;
    zone.onpointerup=e=>{
      if(pointer!==e.pointerId)return;
      steer(e);pointer=null;drawing=false;stick=anchor=null;pad.classList.remove('active');
    };
    zone.onlostpointercapture=zone.onpointercancel=e=>{if(pointer===e.pointerId)release()};
    zone.oncontextmenu=e=>e.preventDefault();
  }
  function target(){
    const p=g.pens[0];
    if(keys.size){
      return {x:p.x+(keys.has('ArrowRight')-keys.has('ArrowLeft'))*60,y:p.y+(keys.has('ArrowDown')-keys.has('ArrowUp'))*60};
    }
    if(stick)return {x:p.x+stick.x*2,y:p.y+stick.y*2,speed:Math.min(1,Math.hypot(stick.x,stick.y)/20)};
    return path.length?Rush.follow(p,path):aim;
  }
  $('results').onclick=()=>open('result');
  $('mode').onclick=$('field').onclick=()=>open('setup');
  $('pause').onclick=()=>state==='ready'?reset():open(state==='done'?'result':'pause');
  $('help').onclick=()=>open('help');$('records').onclick=()=>open('records');
  $('dismiss').onclick=hide;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.repeat){
      if(popup)hide();else if(state==='play')open('pause');return;
    }
    if(e.key.startsWith('Arrow')&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&begin()){
      e.preventDefault();keys.add(e.key);aim=null;path=[];drawing=false;
    }
  });
  document.addEventListener('keyup',e=>keys.delete(e.key));
  function suspend(){if(state==='play')open('pause');else release()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else wake()});
  window.addEventListener('blur',suspend);
  window.addEventListener('pagehide',()=>{suspend();save()});
  window.addEventListener('resize',()=>{release();dirty=true;wake()});
  window.addEventListener('boopland:languagechange',render);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let ready=false,raf=0,idle=0;
  function wake(){
    clearTimeout(idle);
    if(ready&&!raf&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  function refreshBoard(){dirty=true;wake()}
  reduced.addEventListener('change',refreshBoard);
  new ResizeObserver(refreshBoard).observe(board);
  function frame(time){
    if(state==='play'){
      partial+=Math.min(.15,Math.max(0,(time-last)/1000));
      while(partial>=1/FPS&&state==='play'){
        step(g,target());partial-=1/FPS;
        if(mode!==2&&g.tick===LIMIT)finish();
        else if(g.tick%300===0)save();
        if(g.tick%6===0)updateHud();
      }
      last=time;
      if(aim&&Math.hypot(g.pens[0].x-aim.x,g.pens[0].y-aim.y)<2&&pointer===null)aim=null;
      dirty=true;
    }
    if(dirty||state==='ready'&&!popup&&!reduced.matches){
      art.draw(g,state,aim,time,path);dirty=false;
      if(state!=='play')last=time;
    }
    raf=0;
    if(state==='play')wake();
    else if(state==='ready'&&!popup&&!reduced.matches)idle=setTimeout(wake,48);
  }
  load();
  art.sheet.decode().then(()=>{ready=true;render()},()=>{});
  return {get game(){return g},get phase(){return state},get seed(){return seed}};
})();

