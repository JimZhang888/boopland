(() => {
  'use strict';
if (typeof BooplandI18n !== "undefined") BooplandI18n.register("antPlan", {
  "zh-CN": {"stock": "越冬差额", "burn": "预计消耗（当前蚁数，不计采集）", "rate": "育幼每秒上限"},
  "en": {"stock": "Winter balance", "burn": "Upkeep at current size, no gathering", "rate": "Max brood/s"},
  "ja": {"stock": "越冬の差額", "burn": "今の数での消費（採集なし）", "rate": "育児上限/秒"},
  "ko": {"stock": "겨울 잔량", "burn": "현재 수 기준 소비, 채집 제외", "rate": "초당 최대 성장"},
  "fr": {"stock": "Solde d’hiver", "burn": "Besoins actuels sans récolte", "rate": "Élevage max/s"},
  "de": {"stock": "Winterbilanz", "burn": "Verbrauch ohne Ernte bei gleicher Größe", "rate": "Brut max/s"},
  "es": {"stock": "Saldo invernal", "burn": "Consumo actual sin recolectar", "rate": "Cría máx/s"},
  "pt-BR": {"stock": "Saldo de inverno", "burn": "Consumo atual sem coleta", "rate": "Criação máx/s"},
  "vi": {"stock": "Chênh lệch trữ đông", "burn": "Dự kiến tiêu hao với số kiến hiện tại, chưa tính thu thập", "rate": "Tốc độ nuôi tối đa/giây"},
  "tr": {"stock": "Kış dengesi", "burn": "Mevcut karıncalarla tahmini tüketim, toplama hariç", "rate": "Azami bakım/sn"},
  "id": {"stock": "Selisih stok", "burn": "Perkiraan konsumsi semut saat ini, tanpa hasil pengumpulan", "rate": "Batas perawatan/dtk"},
  "zh-TW": {"stock": "越冬差額", "burn": "預計消耗（當前蟻數，不計採集）", "rate": "育幼每秒上限"},
  "ru": {"stock": "Зимний баланс", "burn": "Расход при текущем числе муравьёв без учёта сбора", "rate": "Макс. уход/с"},
  "it": {"stock": "Bilancio invernale", "burn": "Consumo stimato della colonia attuale, senza raccolta", "rate": "Cura massima/s"}
});
  if(!window.BooplandI18n||typeof Colony==='undefined'||typeof Plate==='undefined')return;
  const C=Colony, P=Plate, I=BooplandI18n, t=I.t;
  const $=id=>document.getElementById(id), modal=document.querySelector('dialog');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({scores:{best:'min',records:'min'}});
  const store='boopland:ant-burrow:v1', weather=['sun','rain','hot','frost'];
  let writable=true, recovered=false;
  function read(key){
    let raw;
    try{raw=localProgress.getItem(key)}catch{writable=false;return null}
    if(!raw)return null;
    try{
      const d=JSON.parse(raw);
      if(d&&typeof d==='object')return d;
    }catch{}
    recovered=true;return null
  }
  // The colony and its timed records are independent. An older backup may
  // repair a missing colony without overwriting newer goal times.
  function colony(data){
    try{if(C.valid(data?.state))return data.state}catch{}
  }
  const mainSave=read(store),currentColony=colony(mainSave);
  const backup=currentColony&&Array.isArray(mainSave.best)&&mainSave.best.length===3&&
    Array.isArray(mainSave.records)&&mainSave.records.length===9?null:read(store+':backup');
  if(mainSave&&!currentColony)recovered=true;
  const times=(field,count)=>Array.from({length:count},(_,i)=>{
    const valid=[mainSave,backup].map(d=>d?.[field]?.[i]).filter(n=>Number.isInteger(n)&&n>0&&n<=169);
    return valid.length?Math.min(...valid):0
  });
  const records=times('records',9),best=times('best',3);
  let s=currentColony||colony(backup)||C.start(),paused=s.started,rate=1;
  let message,until=0,mode='',selected=null,plan=[],fx=[],last=0,lastHud=0,lastSave=0;
  let changed=true,marks='',lastSymbol='',lastDate='',focus=null;
  function save(){
    try{
      const data=JSON.stringify({state:s,best,records});
      localProgress.setItem(store,data);
      const current=localProgress.getItem(store);
      if(current)(window.BooplandStorage??localStorage).setItem(store+':backup',current);
      writable=true;
    }catch{writable=false}
  }
  function say(key,symbol='source',values={},duration=2800){
    message=[key,symbol,values];until=performance.now()+duration;
    clearTimeout(expiry);expiry=setTimeout(()=>{if(!mode)hud()},duration+10);
  }
  function set(id,text){
    if($(id).textContent!==String(text))$(id).textContent=text;
  }
  function label(el,text){
    if(el.title!==text){el.title=text;el.setAttribute('aria-label',text)}
  }
  function art(id){
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');P.badge(canvas,id);return canvas
  }
  function node(tag,text,cls=''){
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(text)e.textContent=text;
    return e
  }
  function amount(id,num,cap){
    const el=$(id),value=num+'/'+cap;
    if(el.textContent!==value)el.replaceChildren(String(num),node('small','/'+cap))
  }
  function announce(i,value,birth=false){
    fx=fx.filter(f=>f.i!==i);fx.push({i,label:value,birth,life:1});
  }
  function targetText(n){const [a,b]=C.targets(s)[n];return t('ants')+' '+a+'  ·  '+t('food')+' '+b}
  function need(){return s.level?2:1}
  function hint(){
    const [a,b]=C.targets(s)[s.track];
    if(s.result)return [s.result,s.result==='win'?'queen':'frost'];
    if(s.hunger>0)return ['hunger','food',{n:Math.ceil(10-s.hunger)}];
    if(plan.length)return ['confirm','dig',{n:(plan.length-1)*C.dig}];
    if(performance.now()<until)return message;
    if(paused)return ['paused','ant'];
    if(!s.stage)return ['begin','dig'];
    if(s.food<5)return ['low','food'];
    if(s.stage===1&&C.sources(s).length<2)return ['second','dig'];
    if(s.nurses===s.ants.length&&s.ants.length<C.limit(s))return ['noGather','ant'];
    if(!s.nurses&&s.ants.length<(s.stage===1?7:a))return ['add','nest'];
    if(s.stage===1)return [s.nurses<2?'add':'grow','nest',{n:C.family(s)}];
    if(s.stage===2&&Math.floor(s.time/5)%4===2)return ['goalHint','flag'];
    if(C.bonus(s)<need()&&!s.tiles.includes('amber'))return ['find','amber'];
    if(C.limit(s)<a)return ['needNest','nest'];
    if(C.storage(s)<b)return ['needSilo','silo'];
    if(s.tiles.includes('amber'))return ['transport','amber'];
    if(C.sources(s).every(i=>C.blocked(s,i)||s.stock[i]<1))return ['dry','farm'];
    if(s.ants.length>=a&&s.nurses)return ['reduce','ant'];
    return [s.used?'forecast':'scent',s.used?weather[C.weather(s)]:'source']
  }
  function description(i){
    const map=C.maps[s.level];
    if(i>=20||s.tiles[i]==='farm'){
      return t(i>=20?'plant'+i:'farm')+' · '+(C.blocked(s,i)?t('closed'):Math.floor(s.stock[i])+' × '+C.carry(s,i))+
        (C.revealed(s,i)?' · '+t('scent'):' · '+t('dig'))
    }
    const type=s.tiles[i];
    if(type==='soil'){
      const special=map.amber.includes(i)?'amber':map.water.includes(i)?'water':'';
      return (special?t(special)+' · ':'')+t('dig')+' −'+(C.frontier(s,i).length-1)*C.dig
    }
    return t(type)
  }
  function budget(){
    const sky=C.maps[s.level].sky;
    const burn=sky.reduce((n,w,i)=>{
      const seconds=Math.max(0,Math.min(C.dayLength,(i+1)*C.dayLength-s.time));
      return n+seconds*C.eat({...s,time:i*C.dayLength});
    },0);
    const rate=s.ants.length>=C.limit(s)?0:s.nurses*(1+C.count(s,'nest')*.15)/11;
    return {burn,rate:Math.round(rate*100),balance:Math.floor(s.food)-Math.ceil(burn)-C.targets(s)[s.track][1]};
  }
  function hud(){
    const map=C.maps[s.level],d=C.day(s),sun=weather[C.weather(s)];
    const count=s.ants.length,limit=C.limit(s),max=C.storage(s),stock=Math.floor(s.food);
    const ready=count>=limit,day=t('day',{n:d+1})+' / '+map.sky.length;
    set('date',day);set('sky',t(sun));
    $('sun').style.width=(100*(s.time/C.dayLength-d))+'%';
    label($('calendar'),day+' · '+t(sun)+' · '+t(sun+'Info'));
    if(lastDate!==s.level+'-'+d){
      lastDate=s.level+'-'+d;
      P.badge($('weather'),sun);
      $('tomorrow').replaceChildren(...(map.sky[d+1]==null?[]:['›',art(weather[map.sky[d+1]])]));
      $('forecast').replaceChildren(...map.sky.map((v,i)=>{
        const e=art(weather[v]);e.className=i===d?'now':i<d?'past':'';return e
      }))
    }
    amount('food',stock,max);amount('ants',count,limit);
    label($('economy'),t('food')+' '+stock+'/'+max+', '+t('ants')+' '+count+'/'+limit);
    $('supply').style.width=100*s.food/max+'%';
    $('population').style.width=100*count/limit+'%';
    $('economy').classList.toggle('alert',s.food<5);
    set('gather',count-s.nurses);set('nurses',s.nurses);
    $('less').disabled=!s.nurses;$('more').disabled=s.nurses===count;
    $('hatch').style.width=100*s.brood+'%';
    const budgetNow=budget();
    set('birth',ready?t('full'):t('egg',{n:C.family(s)})+' · '+Math.floor(100*s.brood)+'% · ≤'+budgetNow.rate+'%/s');
    set('winter','−'+C.eat(s).toFixed(2)+'/s · ❄ '+(budgetNow.balance>=0?'+':'')+budgetNow.balance);
    label($('brood'),t('care')+' · '+$('birth').textContent+' · '+BooplandI18n.t('antPlan.stock')+' '+budgetNow.balance);
    const [a,b]=C.targets(s)[s.track];
    const chips=s.stage===0?[['silo','0/1']]:s.stage===1?[['source',C.sources(s).length+'/2'],['ant',count+'/7']]:
      [['amber',C.bonus(s)+'/'+need()],['ant',count+'/'+a],['food',stock+'/'+b]];
    set('mission',t('goal'+s.stage));set('dots','●'.repeat(s.stage+1)+'○'.repeat(2-s.stage));
    label($('goals'),t('goal'+s.stage)+' · '+chips.map(([i,n])=>t(i)+' '+n).join(' · '));
    if(marks!==String(chips)){
      marks=String(chips);
      $('check').replaceChildren(...chips.map(([id,n])=>{
        const el=node('span','','chip');el.append(art(id),n);return el
      }))
    }
    const [key,icon,values]=hint();
    if(icon!==lastSymbol){P.badge($('symbol'),icon);lastSymbol=icon}
    set('hint',t(key,values));
    $('message').classList.toggle('alert',['low','hunger','poor','noSave'].includes(key));
    set('status',!writable?t('noSave'):'−'+C.eat(s).toFixed(2)+'/s · '+BooplandI18n.t('antPlan.stock')+' '+(budgetNow.balance>=0?'+':'')+budgetNow.balance);
    $('status').classList.toggle('alert',!writable);
    set('speed',rate+'×');label($('speed'),t('speed')+' '+rate+'×');
    const stop=paused||!s.started;
    if($('pause').dataset.stopped!==String(stop)){
      $('pause').dataset.stopped=stop;
      $('pause').innerHTML=stop?'<svg viewBox="0 0 24 24"><path d="M6 4 20 12 6 20Z" fill="currentColor"/></svg>':
        '<svg viewBox="0 0 24 24"><path d="M8 5v14 M16 5v14" style="stroke-width:4"/></svg>';
      $('pause').classList.toggle('on',stop)
    }
    label($('pause'),t(stop?'resume':'pause'));
    for(let i=0;i<23;i++){
      const el=$('cell'+i);
      el.disabled=s.tiles[i]==='rock';
      label(el,description(i)+' · '+(i<20?Math.floor(i/5)+2:1)+'–'+(i<20?i%5+1:(i-20)*2+1));
    }
  }
  function paragraph(text){$('content').append(node('p',text))}
  function line(id,text){
    const el=node('div','','row');
    el.append(art(id),node('p',text));$('content').append(el)
  }
  function choice(id,name,desc,fn,active=false,disabled=false){
    const btn=node('button','','option'+(active?' selected':''));
    btn.dataset.action=id;
    const copy=node('span');
    copy.append(node('b',name),node('em',desc));
    btn.append(art(id),copy);btn.disabled=disabled;btn.onclick=fn;
    $('content').append(btn)
  }
  function primary(name,fn){
    const btn=node('button',name,'primary');btn.onclick=fn;$('content').append(btn)
  }
  function hide(){
    mode='';modal.close();selected=null;last=performance.now();changed=true;hud();wake()
  }
  function finish(){
    if(s.result==='win'){
      best[s.level]=Math.min(best[s.level]||Infinity,Math.ceil(s.time));
      const idx=s.level*3+s.track;
      records[idx]=Math.min(records[idx]||Infinity,Math.ceil(s.time))
    }
    save();open('result')
  }
  function update(hit){
    if(s.result){hud();finish();return}
    if(hit==='perk'){hud();open('perk');save()}
    if(hit==='built'){announce(C.queen,'+6');say('built','silo')}
    if(hit==='day'){
      const w=weather[C.weather(s)];say(w+'Info',w,{},4100)
    }
  }
  function commit(){
    plan=[];changed=true;
    update(C.goal(s));hud();save();wake()
  }
  function open(type,i=null){
    mode=type;selected=i;plan=[];changed=true;
    const map=C.maps[s.level];
    const body=$('content');body.replaceChildren();
    const fixed=['perk','result'].includes(type);
    $('close').hidden=fixed;
    const title=type==='result'?s.result:type;
    set('heading',t(title));
    const icon={build:'dig',guide:'queen',goals:'flag',economy:'food',porters:'amber',new:'source',calendar:weather[C.weather(s)],perk:'amber',result:s.result==='win'?'queen':'frost'};
    P.badge($('illustration'),icon[type]||'ant');
    if(type==='build'){
      const wet=map.water.includes(i);
      if(C.rooms.includes(s.tiles[i])){
        set('heading',t('switch')+' · '+t(s.tiles[i]));
        paragraph(t('switchInfo'))
      }
      paragraph(t('food')+'  '+Math.floor(s.food)+(wet?'  ·  '+t('waterInfo'):''));
      for(const id of C.rooms)choice(id,t(id)+'   −'+C.fee[id],t(id+'Info')+(id==='farm'&&wet?' ×2':''),()=>{
        if(C.build(s,i,id)){
          hide();announce(i,'−'+C.fee[id]);say(id+'Info',id);commit()
        }
      },s.tiles[i]===id,!C.allowed(s,i,id));
      if(s.food<10)paragraph(t('poor'))
    }
    if(type==='guide'){
      line('flag',t('goalInfo',{n:need()}));
      line('dig',t('routeInfo'));line('food',t('foodInfo'));line('source',t('scentInfo'));
      line('nest',t('careInfo',{n:C.family(s)}));line('amber',t('amberInfo'));line('water',t('waterInfo'));
      paragraph(t(writable?'autoSave':'noSave'));
    }
    if(type==='calendar'){
      paragraph(t('forecast'));
      for(const [j,w] of map.sky.entries()){
        const k=weather[w];line(k,(j===C.day(s)?'▶ ':'')+t('day',{n:j+1})+' · '+t(k)+'  '+t(k+'Info'))
      }
    }
    if(type==='porters'){
      paragraph(t('hauling'));
      line('amber',s.relics.map(n=>n+' / 4').join('     ·     '));
      const free=s.ants.length-(s.ants.length<C.limit(s)?s.nurses:0);
      for(const cap of [0,1,2,3,4]){
        const scout=Math.min(cap,free);
        choice(cap?'amber':'source',t('amber')+' ≤ '+cap,
          t('forage')+' ≥ '+(free-scout)+'   ·   '+t('ants')+' '+free,
          ()=>{s.porters=cap;hide();say(cap?'hauling':'foodOnly',cap?'amber':'source');save();wake()},
          cap===(s.porters??2));
        body.lastElementChild.dataset.limit=cap;
      }
    }
    if(type==='economy'){
      choice('amber',t('porters')+' ≤ '+(s.porters??2),t('hauling'),()=>open('porters'));
      line('food',t('food')+'  '+Math.floor(s.food)+' / '+C.storage(s)+'  ·  −'+C.eat(s).toFixed(1)+'/s');
      const {burn,balance,rate}=budget();
      line('frost',BooplandI18n.t('antPlan.stock')+'  '+Math.floor(s.food)+' − '+Math.ceil(burn)+' − '+C.targets(s)[s.track][1]+' ≈ '+balance);
      paragraph(BooplandI18n.t('antPlan.burn')+' · '+Math.ceil(burn));
      line('nest',BooplandI18n.t('antPlan.rate')+' +'+rate+'% · '+t('forage')+' ×'+(s.ants.length-s.nurses));
      paragraph(t('foodInfo'));
      line('nest',t('careInfo',{n:C.family(s)}));
      line('source',t('scentInfo'));
      for(const j of C.sources(s)){
        const text=description(j).split(' · ').slice(0,2).join(' · ');
        line(j<20?'farm':'source',text+'  ·  '+t('steps',{n:C.routing(s).dist[j][C.routing(s).depot[j]]}))
      }
      if(s.perk)line(s.perk,t(s.perk+'Info'));
      if(s.used)paragraph(t('today'));
      s.tiles.forEach((room,i)=>{
        if(C.rooms.includes(room)){
          const location=(Math.floor(i/5)+2)+'–'+(i%5+1);
          choice(room,t(room)+' · '+location,t('switch'),()=>open('build',i))
        }
      })
    }
    if(type==='goals'){
      paragraph(t('goalInfo',{n:need()}));
      line('flag',t('goal0')+'  '+(s.stage?'✓':t('begin')));
      line('ant',t('goal1')+'  '+(s.stage>1?'✓':t('mid')));
      line('amber',t('amberInfo'));
      for(let j=0;j<3;j++){
        const record=records[s.level*3+j];
        choice(['queen','nest','silo'][j],(j===s.track?'✓ ':'')+t('track'+j),targetText(j)+(record?' · '+t('best')+' '+record+' s':''),()=>{s.track=j;hide();commit()},j===s.track)
      }
    }
    if(type==='perk'){
      paragraph(t('choose'));
      for(const id of ['jaw','garden','twins']){
        choice(id,t(id),t(id+'Info'),()=>{s.perk=id;hide();say('find','amber');commit()})
      }
    }
    if(type==='result'){
      paragraph(t(s.result==='win'?'track'+s.track:s.result+'Info'));
      if(s.result==='win'){
        const time=records[s.level*3+s.track];
        if(time)body.append(node('p',t('best')+' · '+t('track'+s.track)+'  '+time+' s','record'))
      }
      line('flag',t('map'+s.level)+' · '+Math.ceil(s.time)+' s  ·  '+t('best')+' '+(best[s.level]?best[s.level]+' s':'—'));
      line('food',t('total',{n:Math.floor(s.haul)})+' · '+t('ants')+' '+s.ants.length+' · '+t('amber')+' '+C.bonus(s));
      if(s.result==='win'&&s.level<2)primary(t('map'+(s.level+1))+'  ›',()=>restart(s.level+1));
      primary(t('retry'),()=>restart(s.level));
      const next=node('button',t('new'));
      next.onclick=()=>open('new');body.append(next)
    }
    if(type==='new'){
      if(s.started&&!s.result)paragraph(t('replace'));
      for(let j=0;j<3;j++){
        choice(['source','rain','frost'][j],t('map'+j)+'  '+ '★'.repeat(j+1),records.slice(j*3,j*3+3).map(v=>v?'●':'○').join(' ')+'  ·  '+t('best')+' '+(best[j]?best[j]+' s':'—'),()=>restart(j),j===s.level)
      }
    }
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    (fixed?body.querySelector('button'):$('close')).focus({preventScroll:true})
  }
  function restart(level){
    s=C.start(level);rate=1;paused=false;message=null;until=0;plan=[];fx=[];
    hide();save()
  }
  function cancel(){
    if(mode==='perk'||mode==='result')return;
    if(s.result)return open('result');
    hide()
  }
  function tap(i){
    if(mode)return;
    const id=s.tiles[i];
    if(id==='rock')return;
    if(!C.revealed(s,i)){
      const route=C.frontier(s,i),cost=(route.length-1)*C.dig;
      const old=plan.at(-1);plan=[];
      if(cost>s.food){say('poor','food');return}
      if(route.length>2&&old!==route.at(-1)){plan=route;return}
      if(C.excavate(s,i)){
        const n=route.at(-1);
        announce(n,'−'+cost);
        if(s.tiles[n]==='amber')say(s.porters===0?'foodOnly':'hauling','amber');
        else if(C.maps[s.level].water.includes(n))say('waterInfo','water');
        else say(C.mouths.includes(n)?'scent':'buildHere','dig');
        commit()
      }
      return
    }
    plan=[];
    if(id==='empty')return open('build',i);
    if(i>=20||id==='farm'){
      if(C.blocked(s,i)){say('closed',weather[C.weather(s)]);return}
      const before=s.used;
      C.mark(s,i);
      say(s.scent===null?'auto':before?'priority':'boost','source');commit()
    }else if(id==='queen')open('economy');
    else if(id==='amber')open('porters');
    else open('build',i)
  }
  for(let i=0;i<23;i++){
    const b=node('button');b.id='cell'+i;
    b.style.left=P.xs[i]*100+'%';b.style.top=P.ys[i]*100+'%';
    b.onclick=()=>{tap(i);changed=true;hud();wake()};
    b.onpointerenter=e=>{if(e.pointerType==='mouse'){focus=i;changed=true;wake()}};
    b.onpointerleave=()=>{focus=null;changed=true;wake()};
    $('hits').append(b)
  }
  for(const id of ['guide','calendar','goals','economy'])$(id).onclick=()=>open(id);
  $('brood').onclick=()=>open('economy');
  $('reset').onclick=()=>open('new');
  $('close').onclick=cancel;
  modal.addEventListener('cancel',e=>{e.preventDefault();cancel()});
  modal.onclick=e=>{if(e.target===modal)cancel()};
  function adjust(n){
    s.nurses=Math.min(s.ants.length,Math.max(0,s.nurses+n));s.started=true;
    say(s.nurses===s.ants.length?'noGather':'grow','nest',{n:C.family(s)},1900);commit()
  }
  $('more').onclick=()=>adjust(1);$('less').onclick=()=>adjust(-1);
  function toggle(){
    paused=s.started?!paused:false;s.started=true;last=performance.now();until=0;changed=true;hud();save();wake()
  }
  $('pause').onclick=toggle;
  $('speed').onclick=()=>{
    rate=rate===1?2:rate===2?4:1;
    if(!s.started)s.started=true;
    changed=true;hud();wake()
  };
  document.addEventListener('keydown',e=>{
    if(mode)return;
    if(e.key==='Escape'){plan=[];changed=true;hud();wake()}
    if(e.code==='Space'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.closest('button,a')){e.preventDefault();toggle()}
  });
  function suspend(){
    if(s.started&&!s.result)paused=true;save();changed=true;last=0;hud()
  }
  window.addEventListener('blur',()=>{if(s.started&&!paused&&!s.result)suspend()});
  window.addEventListener('pagehide',suspend);
  document.addEventListener('freeze',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else{last=0;wake()}});
  window.addEventListener('pageshow',wake);
  document.querySelectorAll('.back').forEach(a=>a.addEventListener('click',suspend));
  window.addEventListener('boopland:languagechange',()=>{hud();if(mode)open(mode,selected)});
  let raf=0,lastPaint=0,idle=0,expiry=0;
  function wake(){
    clearTimeout(idle);
    if(!raf&&!document.hidden&&!mode)raf=requestAnimationFrame(frame)
  }
  reduced.addEventListener('change',()=>{changed=true;wake()});
  function paint(now){
    P.draw($('board'),s,focus,plan,fx,reduced.matches?0:paused?s.time:now/1000);
    changed=false;lastPaint=now
  }
  function resize(){
    const board=$('board');if(!board.clientWidth||!board.clientHeight)return;
    P.resize(board);paint(performance.now())
  }
  new ResizeObserver(resize).observe($('scene'));
  document.querySelectorAll('[data-art]').forEach(el=>P.badge(el,el.dataset.art));
  function frame(now){
    raf=0;
    const dt=last?Math.min(.18,Math.max(0,(now-last)/1000)):0;last=now;
    if(!document.hidden){
      if(!mode&&!paused&&s.started&&!s.result){
        const steps=Math.ceil(dt*rate/.04);
        for(let i=0;i<steps&&!mode;i++)update(C.tick(s,dt*rate/steps,announce));
        changed=true;
        if(now-lastSave>1500){save();lastSave=now}
      }
      if(s.started&&!paused&&now-lastHud>120&&!mode){hud();lastHud=now}
      if(!mode&&fx.length){
        for(const f of fx)f.life-=dt;
        fx=fx.filter(f=>f.life>0);changed=true
      }
      if(changed||(!mode&&!paused&&!reduced.matches&&s.stage<2&&now-lastPaint>=40))paint(now);
    }
    if(mode||document.hidden)return;
    if((s.started&&!paused&&!s.result)||fx.length)wake();
    else{
      last=0;
      if(!paused&&!reduced.matches&&s.stage<2)idle=setTimeout(wake,40)
    }
  }
  if(recovered||!writable)say(!writable?'noSave':'recovered','flag',{},4200);
  resize();hud();frame(performance.now());
  if(s.result)open('result');else if(s.stage===2&&!s.perk)open('perk')
})();


