(() => {
'use strict';
const $=id=>document.getElementById(id), T=(key,values)=>BooplandI18n.t('little-rail-yard.'+key,values);
const yard=$('yard'), dialog=document.querySelector('dialog'), names='ABCD';
$('art').innerHTML=LineArt.defs;
const key='little-rail-yard.v1';
const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
  merge(next, other, before) {
    if (next.id >= 72 && next.id !== day() && other.id === day()) next.id = other.id;
    for (const [k,v] of Object.entries(other.best || {})) {
      if (valid(+k) && Number.isSafeInteger(v) && v > 0)
        next.best[k] = Math.min(next.best[k] || Infinity, v);
    }
    for (const [k,v] of Object.entries(other.runs || {})) {
      if (valid(+k) && Array.isArray(v) &&
          JSON.stringify(next.runs[k] || []) === JSON.stringify(before.runs?.[k] || [])) next.runs[k] = v;
    }
  }
});
const valid=id=>Number.isInteger(id)&&id>=0&&(id<72||id>=20260101&&id<=99991231);
let data={best:{},runs:{},id:0};
try{
  const raw=JSON.parse(tabSave.getItem(key));
  if(raw && typeof raw==='object'){
    if(valid(raw.id))data.id=raw.id;
    for(const [k,v] of Object.entries(raw.best||{}))if(valid(+k)&&Number.isSafeInteger(v)&&v>0)data.best[k]=v;
    for(const [k,v] of Object.entries(raw.runs||{}))if(valid(+k)&&Array.isArray(v))data.runs[k]=v;
  }
}catch{}
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
let transfer=null,gesture=null;
let id,l,state,steps,track,n,advice,mode,chapter=0,anim=null,play=null,notice='',shape,paths,raf;
const isDaily=()=>id>=72;
const save=()=>{
  data.id=id;
  data.runs[id]=steps;
  try{tabSave.setItem(key,JSON.stringify(data))}catch{}
};
function restore(i) {
  stopMotion();
  if(i!==id&&i===day()){
    try{
      const latest=JSON.parse(tabSave.getItem(key));
      if(Array.isArray(latest?.runs?.[i]))data.runs[i]=latest.runs[i];
      const best=latest?.best?.[i];
      if(Number.isSafeInteger(best)&&best>0)data.best[i]=Math.min(best,data.best[i]||Infinity);
    }catch{}
  }
  id=valid(i)?i:0;
  l=isDaily()?Rail.daily(id):TIMETABLE[id];
  state=Rail.initial(l);steps=[];
  const run=data.runs[id];
  if(Array.isArray(run)) for(const m of run){
    if(!Array.isArray(m)||Rail.done(l,state))break;
    const next=Rail.move(l,state,m[0],m[1]);
    if(!next)break;
    state=next;steps.push(m);
  }
  save(); clearSelection(); render();
  if(Rail.done(l,state)) open('win');
}
const wagon=c=>`<svg viewBox="-49 -49 98 98" aria-hidden="true"><use href="#cargo${c}"/></svg>`;
function order(s){
  return l.goal.map((g,i)=>{
    if(!g)return '';
    const rail=s[i+1];
    const slots=[...g].map((c,k)=>{
      const ok=rail.endsWith(g.slice(k));
      return `<span class="wagon ${ok?'ok':''}" aria-label="${T(c)}${ok?' ✓':''}">${wagon(c)}</span>`;
    }).join('');
    return `<div class="order"><b>⚑ ${names[i]}</b><i>→</i>${slots}</div>`;
  }).join('');
}
const guided=()=>id<=2||id===12;
function clearSelection(){
  transfer=null;gesture=null;advice=false;notice='';track=-1;n=0;
  if(guided()&&!Rail.done(l,state)){
    [track,n]=Rail.solve(l,state)[0];
  }
}
function select(i,k){
  if(anim||play||Rail.done(l,state))return;
  transfer=null;
  const options=Rail.choices(l,state,i);
  track=i; advice=false;notice='';
  n=options.includes(k)?k:options[0]||0;
  if(!n)notice=state[0]&&state[i+1].length<l.caps[i]&&l.ban?.[i]===state[0].at(-1)?'blocked':state[0]?'full':'empty';
  render();
}
function hint(){
  if(anim||play||Rail.done(l,state))return;
  transfer=null;[track,n]=Rail.solve(l,state)[0];
  notice='';advice=true;render();
}
function pauseMotion(){
  cancelAnimationFrame(raf);raf=0;
  if(anim)anim.stamp=0;
}
function resumeMotion(){
  if(anim&&!raf&&!document.hidden&&document.hasFocus())raf=requestAnimationFrame(anim.frame);
}
window.addEventListener('blur',pauseMotion);
window.addEventListener('focus',resumeMotion);
document.addEventListener('visibilitychange',()=>document.hidden?pauseMotion():resumeMotion());
function stopMotion(){
  pauseMotion();anim=null;play=null;
}
function undo(){
  if(play)return;
  if(transfer){clearSelection();render();return}
  if(anim){stopMotion();clearSelection();render();return}
  if(!steps.length)return;
  const [i,d]=steps.pop();state=Rail.move(l,state,i,-d);save();
  clearSelection();render();
}
function reset(){
  stopMotion();data.runs[id]=[];restore(id);
}
function go(){
  if(anim||play||!n)return;
  const next=Rail.move(l,state,track,n);
  if(next){const follow=transfer;transfer=null;drive(state,track,n,next,follow)}
}
function drive(before,i,d,after,follow){
  anim={before,i,d,after,t:0,elapsed:0,stamp:0};
  render();
  const slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration=slow?(play?480:85):play?1050:805;
  const frame=anim.frame=now=>{
    if(!anim)return;
    if(anim.stamp&&!document.hidden)anim.elapsed+=Math.min(76,now-anim.stamp);
    anim.stamp=now;
    anim.t=Math.min(1,anim.elapsed/duration);
    if(anim.t<1) {
      if(!slow) cars();
      raf=requestAnimationFrame(frame);return;
    }
    anim=null;
    if(play){
      play.s=after;play.index++;
      if(play.index<steps.length){
        const [r,k]=steps[play.index];
        drive(after,r,k,Rail.move(l,after,r,k));return;
      }
      play=null;
    }else{
      state=after;steps.push([i,d]);
      if(Rail.done(l,state)) data.best[id]=Math.min(Number(data.best[id])||Infinity,steps.length);
      save();clearSelection();
      if(follow){drive(state,follow.to,follow.drop,Rail.move(l,state,follow.to,follow.drop));return}
    }
    render();
    if(Rail.done(l,state))open('win');
  };
  raf=requestAnimationFrame(frame);
}
function replay(){
  if(play){stopMotion();render();if(Rail.done(l,state))open('win');return}
  if(anim||!steps.length)return;
  transfer=null;play={s:Rail.initial(l),index:0};
  const [i,k]=steps[0];drive(play.s,i,k,Rail.move(l,play.s,i,k));
}

// Layout is in track units. Cars sit 100 units apart; every bend is
// sampled by travelled distance, so the rear follows the same switch.
function build(){
  const w=yard.clientWidth,h=yard.clientHeight;
  if(w<1||h<1)return;
  const wide=w>h*1.13, count=l.caps.length, max=Math.max(...l.caps);
  const first=120+100*l.limit, bend=count===3?300:340, end=first+bend;
  const length=end+max*100+117;
  const spacing=Math.min(250,Math.max(144,(wide?h/w:w/h)*length/count));
  const width=spacing*count;
  const scale=Math.min((wide?h:w)/width,(wide?w:h)/length);
  shape={wide,first,end,spacing,scale};
  const xs=l.caps.map((_,i)=>(wide?-1:1)*(i-(count-1)/2)*spacing);
  shape.xs=xs;
  yard.setAttribute('viewBox',wide?`0 ${-width/2} ${length} ${width}`:`${-width/2} 0 ${width} ${length}`);
  const rotation=wide?'rotate(-90)':'';
  const upright=wide?'rotate(90)':'';
  const trunk=`M0 8V${first}`;
  const lines=xs.map((x,i)=>`M0 ${first}C0 ${first+bend*.43} ${x} ${end-bend*.43} ${x} ${end}v${l.caps[i]*100}`);
  const style=(d,stroke,thick,more='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${thick}" ${more}/>`;
  const ties=d=>style(d,'#d4b999',70,'stroke-linecap="butt" stroke-dasharray="11 20"')+style(d,'#e7d2b2',65,'stroke-linecap="butt" stroke-dasharray="5 26"');
  const rails=d=>style(d,'#897e6c',43)+style(d,'#d1cec0',38)+style(d,'#f5eddc',31);
  const lineAll=[trunk,...lines].join(' ');
  const slot=(x,y)=>`<rect x="${x-31}" y="${y-38}" width="62" height="76" rx="9" fill="#fffcf1" opacity=".86" stroke="#ae9f86" stroke-dasharray="8 6" stroke-width="2.5"/>`;
  const slots=Array.from({length:l.limit},(_,k)=>slot(0,165+100*k)).join('')+xs.map((x,i)=>Array.from({length:l.caps[i]},(_,k)=>slot(x,end+50+100*k)).join('')).join('');
  const signs=xs.map((x,i)=>{
    const selected=(anim?anim.i:track)===i, dest=!!l.goal[i];
    const ban=l.ban?.[i];
    const ink=dest?'#a54929':'#4a6350';
    const placed=(anim?anim.before:state)[i+1].length;
    return `<g transform="translate(${x} ${end+l.caps[i]*100})">
      <path d="M-28 -4H28V6H-28Z" fill="#846859" stroke="#66513f" stroke-width="3"/>
      <path d="M-24 -2h12M-4 -2h8M15 -2h8" stroke="#fff0c9" stroke-width="4"/>
      <g transform="translate(0 57) ${upright}" stroke="${ink}">
      ${selected?'<rect x="-52" y="-48" width="104" height="96" rx="31" stroke="#438161" fill="#dcecd8" stroke-width="4"/>':''}
      <rect x="-43" y="-39" width="86" height="78" rx="22" stroke-width="3" fill="${dest?'#ffd9b5':'#fffdf4'}"/>
      <text x="0" y="5" stroke="none" text-anchor="middle" font-size="43" fill="${ink}" font-weight="bold">${names[i]}</text>
      <text text-anchor="middle" y="30" font-size="24" stroke="none" fill="${ink}">${placed}/${l.caps[i]}</text>
      ${dest?`<path d="M29 4V-53Q45 -60 65 -48L55 -36 65 -25Q45 -36 29 -30Z" fill="#de754b" stroke-width="3"/>`:''}
      ${ban?`<g transform="translate(${wide?22:48} ${wide?-51:-35})"><circle r="31" fill="#fff9e9" stroke="#ac4736" stroke-width="4"/><use href="#cargo${ban}" transform="scale(.61)"/><path d="M-20 -20L20 20" stroke="#ac4736" stroke-width="6"/></g>`:''}
      </g></g>`;
  }).join('');
  const route=anim?anim.i:track;
  const accent=anim||n?'#5a9870':'#be6340';
  const selected=route===-1?'':style(trunk+' '+lines[route],accent,87,'opacity=".13"')+style(trunk+' '+lines[route],accent,10,'stroke-dasharray="13 18"');
  yard.innerHTML=`<g transform="${rotation}" stroke-linecap="round" stroke-linejoin="round" fill="none">
    ${style(lineAll,'#e8e1d1',77,'opacity=".63"')}${ties(lineAll)}${rails(lineAll)}
    ${selected}${transfer?style(lines[transfer.to],'#db8239',12,'stroke-dasharray="22 14"'):''}${slots}
    <circle cy="${first}" r="17" fill="#f4c675" stroke="#8a6546" stroke-width="3"/>
    <circle cy="${first}" r="6" fill="#865639"/>
    ${signs}
    ${lines.map((line,i)=>`<path id="route${i}" d="M0 0V${first}${line.slice(line.indexOf('C'))}" />`).join('')}
    <g id="cars"></g>
    </g>`;
  paths=lines.map((_,i)=>{
    const path=$('route'+i);
    return {path,edge:path.getTotalLength()-l.caps[i]*100};
  });
  const high=(wide?h:w)/2, along=(wide?w:h)/2;
  const buttonStart=along+(end-length/2-bend*.37)*scale;
  const span=(wide?w:h)-buttonStart;
  const focus=document.activeElement?.dataset?.track;
  $('targets').innerHTML=xs.map((x,i)=>{
    const cross=high+((wide?-x:x)-spacing/2)*scale;
    const size=spacing*scale;
    const point=wide?[buttonStart,cross,span,size]:[cross,buttonStart,size,span];
    const rail=(anim?anim.before:state)[i+1];
    const label=names[i]+' '+[...rail].map(c=>T(c)).join(' ')+' '+rail.length+'/'+l.caps[i]+(l.goal[i]?' ⚑ '+[...l.goal[i]].map(c=>T(c)).join(' '):'')+(l.ban?.[i]?' × '+T(l.ban[i]):'');
    return `<button data-track="${i}" aria-label="${label}" aria-pressed="${i===route}" style="left:${point[0]}px;top:${point[1]}px;width:${point[2]}px;height:${point[3]}px"></button>`;
  }).join('');
  if(focus!=null)$('targets').children[focus]?.focus({preventScroll:true});
  cars();
}
function cars(){
  if(!shape)return;
  const {end,xs}=shape;
  const s=anim?(anim.t<.5?anim.before:anim.after):state;
  let html='';
  const car=(x,y,c,a=0,marked=false,ghost=false)=>{
    html+=`<g transform="translate(${x} ${y}) rotate(${a})">`;
    if(marked||ghost)html+=`<rect x="-42" y="-46" width="84" height="92" rx="18" fill="${ghost?'#fcfff5':'#fceab8'}" stroke="${ghost?'#307f59':'#ca7534'}" stroke-width="4" ${ghost?'stroke-dasharray="8 6"':''}/>`;
    html+=`<use href="#cargo${c}" opacity="${ghost ? .42 : 1}"/></g>`;
  };
  xs.forEach((x,i)=>{
    const rail=s[i+1], y=end+(l.caps[i]-rail.length)*100+50;
    [...rail].forEach((c,j)=>car(x,y+j*100,c,0,!anim&&i===track&&j<n));
    if(!anim&&transfer?.to===i)[...transfer.load[0].slice(transfer.drop)].forEach((c,j)=>car(x,y+(transfer.drop+j)*100,c,0,false,true));
    if(!anim&&i===track&&n<0)[...s[0].slice(n)].forEach((c,j)=>car(x,y+(n+j)*100,c,0,false,true));
  });
  let shift=0, route;
  if(anim){
    const {t,i,before}=anim;
    route=paths[i];
    const reach=route.edge+(l.caps[i]-before[i+1].length)*100+50-(before[0].length+1)*100-65;
    const u=Math.min(1,Math.min(t,1-t)/.445);
    shift=reach*(.5-Math.cos(u*Math.PI)/2);
  }
  const points=[...'l'+s[0]].map((c,j)=>{
    const distance=65+j*100+shift;
    if(!route)return [0,distance,c,0,n<0&&j>s[0].length+n];
    const p=route.path.getPointAtLength(distance);
    const a=route.path.getPointAtLength(distance-9), b=route.path.getPointAtLength(distance+9);
    return [p.x,p.y,c,Math.atan2(a.x-b.x,b.y-a.y)*180/Math.PI,false];
  });
  if(points.length>1)html+=`<polyline points="${points.map(p=>p.slice(0,2).join(',')).join(' ')}" stroke="#755f47" stroke-width="10"/>`;
  points.forEach(p=>car(...p));
  if(!anim&&n>0)[...state[track+1].slice(0,n+(transfer?.drop||0))].forEach((c,k)=>car(0,165+100*(s[0].length+k),c,0,false,true));
  if(anim&&Math.abs(anim.t-.5)<.065){
    const i=anim.i, y=end+(l.caps[i]-anim.before[i+1].length)*100;
    html+=`<path d="M-44 -9l-16 -11M-47 2h-20M-42 10l-15 9M44 -9l16 -11M47 2h20M42 10l15 9" stroke="#bd7939" stroke-width="6" transform="translate(${xs[i]} ${y+(anim.d<0?anim.d*100:0)})"/>`;
  }
  $('cars').innerHTML=html;
}

function render(){
  const busy=!!anim, won=Rail.done(l,state)&&!play, s=anim?anim.before:state;
  $('index').textContent=isDaily()?T('daily'):T('level',{k:id+1});
  $('stats').textContent=T('stats',{n:play?play.index:steps.length,m:l.par});
  $('order').innerHTML=order(s);
  $('order').title=T('rule1');
  const i=busy?anim.i:track,d=busy?anim.d:n;
  let guide=notice?T(notice):won?T('won'):T('choose',{n:l.limit});
  if(d) {
    guide=T(d>0?'fetch':'leave',{s:names[i],n:Math.abs(d)});
    if(!busy && (guided()||advice))guide=(advice?T('hint')+' · ':'')+guide+' → '+T('go');
    if(play)guide=T('replay')+' '+(play.index+1)+'/'+steps.length+' · '+guide;
  }else if(!notice&&!won){
    if(id===3&&!steps.length)guide=T('temp');
    if(id===13&&!steps.length)guide=T('group');
    if(id===24&&!steps.length)guide=T('extra');
    if(id===36&&!steps.length)guide=T('ban');
    if(id===48&&!steps.length)guide=T('two');
  }
  if(transfer)guide=T('fetch',{s:names[track],n})+' → '+T('leave',{s:names[transfer.to],n:-transfer.drop});
  else if(!busy&&d>0&&!steps.length&&!advice)guide+=' · '+T('shuttle');
  $('guide').textContent=guide;$('guide').className=notice?'warn':'';
  const options=transfer?transfer.drops:i<0?[]:Rail.choices(l,s,i);
  const old=document.activeElement?.dataset?.qty;
  const selection=k=>[...(k>0?s[i+1].slice(0,k):(transfer?.load||s)[0].slice(k))].map(wagon).join('');
  $('actions').innerHTML=options.length?options.map(k=>`<button ${busy?'disabled':''} class="${(transfer?.drop??d)===k?'chosen':''}" data-qty="${k}" aria-pressed="${(transfer?.drop??d)===k}">${T(k>0?'take':'drop')} ${Math.abs(k)}${options.length===1?selection(k):''}</button>`).join(''):`<span>${T('load')}　${s[0].length} / ${l.limit}</span>`;
  if(old)$('actions').querySelector('[data-qty="'+old+'"]')?.focus({preventScroll:true});
  $('go').disabled=!d||busy||won;
  $('undo').disabled=!!play||!transfer&&!steps.length&&!busy;
  $('hint').disabled=busy||won;
  $('replay').disabled=!play&&(!steps.length||busy);
  $('replay').className=play?'active':'';
  $('replay').querySelector('span').textContent=T(play?'stop':'replay');
  build();
}
function open(which){
  if(anim){stopMotion();render()}
  mode=which;
  if(mode==='levels')chapter=isDaily()?0:Math.floor(id/12);
  sheet();
  dialog.showModal();
}
function sheet(){
  const heading=mode==='win'?steps.length===l.par?'perfect':'won':mode;
  const btn=(key,main=false)=>`<button data-do="${key}" class="${main?'primary':''}">${T(key)}</button>`;
  let html=`<div class="row"><h2 id="sheetTitle">${T(heading)}</h2><button data-do="close" aria-label="${T('close')}">×</button></div><div class="reading">`;
  if(mode==='levels'){
    const start=chapter*12;
    html+=`<div class="switch"><button data-do="prev" aria-label="${T('prev')}">‹</button><b>${chapter+1} · ${T('ch'+chapter)}</b><button data-do="next" aria-label="${T('next')}">›</button></div>
    <div id="grid">`;
    for(let i=start;i<start+12;i++){
      const best=Number(data.best[i]),gold=best===TIMETABLE[i].par;
      html+=`<button data-id="${i}" class="${id===i?'chosen ':''}${best?'done':''}" title="${T('stats',{n:best||'–',m:TIMETABLE[i].par})}">${i+1}<small class="${gold?'gold':''}">${best?gold?'★':'✓':data.runs[i]?.length?'•':''}</small></button>`;
    }
    const total=TIMETABLE.filter((l,i)=>data.best[i]).length;
    const best=TIMETABLE.filter((l,i)=>data.best[i]===l.par).length;
    html+=`</div><p class="center">✓ ${total} / 72　★ ${best} / 72</p><button id="daily" data-id="${day()}">${T('daily')} · ${day()} ${data.best[day()]?'✓':''}</button>`;
  }else if(mode==='help'){
    html+=`<div class="result">${order(state)}</div>`;
    for (const k of ['rule1','rule2','shuttle','rule3','ban','score']) html+=`<p>${T(k,{n:l.limit})}</p>`;
    html+=`<div class="buttons">${btn('close',true)}</div>`;
  }else if(mode==='reset'){
    html+=`<p>${T('confirm')}</p><div class="buttons">${btn('close')}${btn('reset',true)}</div>`;
  }else{
    html+=`<div class="award">${steps.length===l.par?'★':'✓'}</div>
    <div class="result">${order(state)}</div><p class="center">${T('stats',{n:steps.length,m:l.par})}<br>${T('best')} ${Number(data.best[id])||steps.length}</p>
    <div class="buttons">${btn('replay')}${btn('reset')}${btn(id<71?'next':'levels',true)}</div>`;
  }
  $('sheet').innerHTML=html+'</div>';
}
$('sheet').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const action=b.dataset.do;
  if(mode==='levels'&&(action==='next'||action==='prev')){chapter=(chapter+(action==='next'?1:5))%6;sheet();return}
  dialog.close();mode='';
  if(b.dataset.id)restore(+b.dataset.id);
  if(action==='next')restore(id+1);
  if(action==='levels')open('levels');
  if(action==='reset')reset();
  if(action==='replay')replay();
};
dialog.oncancel=()=>{mode=''};
function arrange(from,to){
  if(anim||play||Rail.done(l,state)||dialog.open)return;
  const take=from===track&&n>0?n:Rail.choices(l,state,from).at(-1);
  transfer=Rail.shuttle(l,state,from,take,to)||null;
  advice=false;track=from;n=transfer?take:0;
  notice=transfer?'':take>0?'blocked':state[0]?'full':'empty';
  render()
}
const targets=$('targets');
targets.onpointerdown=e=>{
  const b=e.target.closest('[data-track]');
  if(!b||e.button!==0||!e.isPrimary||gesture||anim||play||Rail.done(l,state))return;
  gesture={from:+b.dataset.track,id:e.pointerId};
  targets.setPointerCapture(e.pointerId)
};
const spot=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-track]');
targets.onpointermove=e=>{
  if(e.pointerId!==gesture?.id)return;
  const over=spot(e);
  for(const b of targets.children)b.classList.toggle('dropSpot',b===over&&+b.dataset.track!==gesture.from)
};
targets.onlostpointercapture=targets.onpointercancel=e=>{
  if(e.pointerId!==gesture?.id)return;
  gesture=null;
  for(const b of targets.children)b.classList.remove('dropSpot')
};
targets.onpointerup=e=>{
  if(e.pointerId!==gesture?.id)return;
  const {from}=gesture,b=spot(e);
  targets.onpointercancel(e);
  if(!b)return;
  const to=+b.dataset.track;
  if(to===from)select(from);else arrange(from,to)
};
targets.onclick=e=>{const target=e.target.closest('button');if(target&&!e.detail)select(+target.dataset.track)};
$('actions').onclick=e=>{
  const k=+e.target.closest('[data-qty]')?.dataset.qty;
  if(transfer?.drops.includes(k)){transfer.drop=k;render()}
  else if(k)select(track,k)
};
$('go').onclick=go;$('undo').onclick=undo;$('hint').onclick=hint;
$('replay').onclick=replay;$('help').onclick=()=>open('help');
$('reset').onclick=()=>steps.length?open('reset'):reset();
window.BooplandDay?.onChange(()=>{
  const entry=$('daily');
  if(!entry)return;
  const value=day();
  entry.dataset.id=value;
  entry.textContent=T('daily')+' · '+value+(data.best[value]?' ✓':'');
});
$('levels').onclick=()=>open('levels');
document.addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  const k=e.key.toLowerCase();
  if(k==='z')undo();
  if(k==='h')hint();
  if(k==='escape'&&play)replay();
  if(k===' '&&e.target===document.body){e.preventDefault();go()}
  if(names.slice(0,l.caps.length).includes(k.toUpperCase())){
    const to=names.indexOf(k.toUpperCase());
    if(e.shiftKey&&track>=0&&track!==to)arrange(track,to);else select(to)
  }
});
window.addEventListener('boopland:languagechange',()=>{render();if(dialog.open)sheet()});
new ResizeObserver(build).observe($('station'));
restore(window.BooplandFeed?.pick(72) ?? data.id);
})();
