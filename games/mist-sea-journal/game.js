(()=>{'use strict';
const E=window.MistSea,I=window.BooplandI18n,$=id=>document.getElementById(id),t=(key,v)=>I.t('mist.'+key,v),KEY='boopland-mist-sea-journal-v1';
let raw=null,storage=true;try{raw=(window.BooplandStorage ?? localStorage).getItem(KEY);}catch{storage=false;}let loaded=E.deserialize(raw),s=loaded.state,target=null,kind='',notice={key:loaded.status,v:{}},lastFocus;
const dialog=$('dialog'),body=$('modalBody'),actions=$('modalActions');
function save(){try{const data=JSON.stringify(s);(window.BooplandStorage ?? localStorage).setItem(KEY,data);raw=data;storage=true;}catch{storage=false;}}
function say(key,v={}){notice={key,v};}
function portIndex(){return E.ports.findIndex(([x,y])=>x===s.x&&y===s.y);}
function usedCells(){return s.cargo.reduce((a,f)=>a+E.fish[f.id].w*E.fish[f.id].h,0);}
function goal(chapter=s.chapter){
  const total=[4,4,8,3,4,0][chapter];
  const count=[s.sold,s.visited.length,s.seen.length,Object.values(s.upgrades).reduce((a,b)=>a+b,0),[3,7,11,15].filter(i=>s.seen.includes(i)).length,0][chapter];
  return t('q'+chapter,{n:Math.min(total,count)});
}
function fishArt(id){
  const img=document.createElement('img');
  img.className='specimen';
  img.src='catch-'+id+'.webp';
  img.alt='';
  return img;
}
function mapDraw(){let out=`<defs><pattern id="paper" width="13" height="11" patternUnits="userSpaceOnUse"><path d="M2 2h2m5 4h1m-8 4h1" stroke="#61766a" opacity=".08"/></pattern></defs><rect width="720" height="480" fill="#e1eae4"/>`;
for(let r=0;r<4;r++)out+=`<rect x="${r%2*360}" y="${Math.floor(r/2)*240}" width="360" height="240" fill="${['#bce0d4','#ece0b6','#b5d8e6','#d9d1e2'][r]}"/>`;
out+='<image href="../../assets/paper-play/sea.webp" width="720" height="480" opacity=".35" pointer-events="none"/>';
 for(let y=0;y<8;y++)for(let x=0;x<12;x++){let px=x*60,py=y*60;if(E.water(x,y)){out+=`<path d="M${px+9} ${py+42}q7 5 15 0m7 0q7 5 14 0m-40 3q8 3 14 0m12 3 7-1" fill="none" stroke="#77918b" opacity=".27" stroke-width="1"/>`;if(E.region(x,y)===2)out+=`<path d="M${px+19} ${py+21}h20l-5-4m5 4-5 4" fill="none" stroke="#8ea7b0" opacity=".3"/>`;if(E.region(x,y)===1)out+=`<path d="M${px+48} ${py+47}l4-8 5 7z" fill="#a6ad9c" opacity=".5"/>`;}else{out+=`<image x="${px+2}" y="${py+2}" width="56" height="56" href="./island.webp" pointer-events="none"/>`;}}
out+='<path d="M360 5v470M5 240h710" stroke="#5d786c" stroke-dasharray="5 6" opacity=".56"/>';
E.shoals.forEach(([x,y])=>{out+=`<g transform="translate(${x*60+30} ${y*60+30})"><circle r="23" fill="#fffdf3" fill-opacity=".9" stroke="#416959" stroke-width="1.6" stroke-dasharray="3 4"/><image href="catch-${E.region(x,y)*4}.webp" x="-25" y="-25" width="50" height="50" pointer-events="none"/></g>`;});
E.ports.forEach(([x,y],i)=>{out+=`<g transform="translate(${x*60+30} ${y*60+30})"><circle r="24" fill="#f4eddb" stroke="#a49e87"/><image x="-23" y="-20" width="46" height="41" preserveAspectRatio="xMidYMid meet" href="./port.webp" pointer-events="none"/><text x="-18" y="-11" font-size="10" fill="#4b6254">${i+1}</text></g>`;});
if(E.night(s)||E.region(s.x,s.y)===3)for(let i=0;i<5;i++)out+=`<path d="M${i%2?-50:20} ${40+i*100}q150-23 330 4t430 0" fill="none" stroke="#fcfbf1" opacity=".3" stroke-width="24"/>`;
if(target){let route=E.path(s,...target);out+=`<polyline points="${[[s.x,s.y],...route].map(([x,y])=>(x*60+30)+','+(y*60+30)).join(' ')}" fill="none" stroke="#9d452c" stroke-width="4" stroke-dasharray="7 5" stroke-linecap="round"/><circle cx="${target[0]*60+30}" cy="${target[1]*60+30}" r="25" fill="none" stroke="#9c745d" stroke-width="2"/>`;}
out+=`<g transform="translate(${s.x*60+30} ${s.y*60+30})"><circle r="29" fill="#fff5c8" stroke="#9e502f" stroke-width="2.3"/><path d="M-22 13q11 4 21 0t22 0m-37 6q16 4 32 0" fill="none" stroke="#639e98" stroke-width="2"/><image href="./sail.webp" x="-24" y="-28" width="48" height="52" pointer-events="none"/></g><rect width="720" height="480" fill="url(#paper)" pointer-events="none"/>
  <g fill="none" pointer-events="none" stroke-linejoin="round">
    <rect x="1" y="1" width="718" height="478" rx="6" stroke="#735e40" stroke-width="2"/>
    <rect x="4" y="4" width="712" height="472" rx="4" stroke="#fff2ce" stroke-width="4"/>
    <rect x="4" y="4" width="712" height="472" rx="4" stroke="#8a7450" stroke-width="2" stroke-dasharray="10 10"/>
    <path d="M360 1v10m0 458v10M1 240h10m698 0h10" stroke="#664d39" stroke-width="3"/>
  </g>`;
if(s.line){
  const {x,y,age}=s.line, ready=age>=4;
  const mark=ready?'✓ '+(8-age):4-age;
  out+='<g transform="translate('+(x*60+30)+' '+(y*60+(y?1:57))+')">'+
    '<path d="M-26-11H26V11H6L0 17L-6 11H-26Z" stroke="#684634" fill="'+(ready?'#ffdd71':'#fffded')+'" stroke-width="2"/>'+
    '<text font-weight="bold" font-size="18" fill="#593620" text-anchor="middle" y="6">'+mark+'h</text></g>';
}
$('map').innerHTML=out;$('seaName').textContent=t('r'+E.region(s.x,s.y));}
function render(){document.title=t('title');$('clock').textContent=t('day',{day:s.day,hour:String(s.hour).padStart(2,'0')});$('weather').textContent=t(E.region(s.x,s.y)===3?'fog':E.night(s)?'night':'daylight');for(let [id,key,n]of [['fuel','fuel',s.fuel+'/'+E.cap(s)],['hull','hull',s.hull+'/'+E.hullCap(s)],['money','coins',s.coins]])$(id).textContent=t(key,{n});$('fuel').classList.toggle('danger',s.fuel<8);$('hull').classList.toggle('danger',s.hull<8);$('hold').textContent=t('load',{n:usedCells(),max:E.rows(s)*5});$('quest').textContent=s.won?'✓ '+t('complete'):t('chapter',{n:s.chapter+1,goal:goal()});$('notice').textContent=storage?t(notice.key,notice.v.nameKey?{name:t(notice.v.nameKey)}:notice.v):t('unavailable');$('notice').title=$('notice').textContent;
let route=target?E.path(s,...target):[],forecast=E.forecast(s,route);$('routeInfo').textContent=route.length?t(forecast.safe?'route':'risky',{n:route.length,...forecast}):t('select');$('routeInfo').classList.toggle('danger',route.length>0&&!forecast.safe);$('sail').disabled=!route.length||!!s.pending||s.hull<=0||s.fuel<=0;$('act').textContent=t(s.pending?'cargo':E.at(E.ports,s)?'port':E.at(E.shoals,s)?'fish':'wait');mapDraw();}
function commit(){save();render();}
function p(text,cls){let el=document.createElement('p');el.textContent=text;if(cls)el.className=cls;body.append(el);return el;}
function button(key,fn,values={},parent=actions){let b=document.createElement('button');b.textContent=t(key,values);b.onclick=fn;parent.append(b);return b;}
function open(type,title){kind=type;dialog.dataset.page=type;if(!dialog.open)lastFocus=document.activeElement;body.replaceChildren();actions.replaceChildren();$('dialogTitle').textContent=t(title);if(!dialog.open)dialog.showModal();}
function close(){
 const refresh=storage&&(kind==='help'||kind==='pause');
 dialog.close();kind='';lastFocus?.focus?.();
 if(refresh)try{
  const current=(window.BooplandStorage ?? localStorage).getItem(KEY);
  if(current!==raw){
   raw=current;loaded=E.deserialize(raw);s=loaded.state;target=null;say(loaded.status);render();
   if(s.pending)cargo();
  }
 }catch{storage=false;}
}
dialog.addEventListener('close',()=>{
  if(!dialog.open&&(document.activeElement===document.body||dialog.contains(document.activeElement)))$('map').focus({preventScroll:true});
});
function help(){open('help','helpTitle');for(let i=0;i<4;i++)p(t('help'+i));p(t('lineHelp'));p(storage?t('saved'):t('unavailable'),'small');button('continue',close);}
function paused(){open('pause','paused');p(t('pausedText'));button('resume',close);button('restart',restart);button('rescue',rescueConfirm);}
function restart(){open('restart','restart');p(t('restartText'));button('confirm',()=>{s=E.fresh();target=null;close();say('new');commit();help();});button('close',close);}
function rescueConfirm(){open('rescue','rescue');p(t('rescueText'));button('rescue',()=>{E.rescue(s);target=null;close();say('rescued');commit();});button('close',close);}
function wreck(){open('wreck','wreck');p(t('rescueText'));button('rescue',()=>{E.rescue(s);target=null;close();say('rescued');commit();});}
function afterAction(){commit();if(s.hull<=0||s.fuel<=0){if(E.at(E.ports,s))port();else wreck();}}
function fish(){let id=E.catchFish(s);if(id!==null){say('caught',{nameKey:'f'+id});commit();cargo();}else{afterAction();}}
function step(dx,dy){if(dialog.open)return;if(E.move(s,s.x+dx,s.y+dy)){target=null;say('arrived',{nameKey:'r'+E.region(s.x,s.y)});}else say('blocked');afterAction();}
function wait(){E.wait(s);say('day',{day:s.day,hour:String(s.hour).padStart(2,'0')});afterAction();}
function port(){if(!E.at(E.ports,s)){say('portOnly');render();return;}if(s.pending){cargo();return;}open('port','port');p(t('p'+portIndex())+' · '+t('day',{day:s.day,hour:String(s.hour).padStart(2,'0')}));p(t('coins',{n:s.coins})+' · '+t('load',{n:usedCells(),max:E.rows(s)*5}));
let cards=document.createElement('div');cards.className='cards';body.append(cards);['tank','hold','lamp','net'].forEach((key,i)=>{let c=document.createElement('div');c.className='card';let label=document.createElement('strong');label.textContent=t(key)+' '+s.upgrades[key]+'/2';c.append(label);let desc=document.createElement('p');desc.textContent=t('up'+i);c.append(desc);let b=button(s.upgrades[key]===2?'max':'upgrade',()=>{if(E.upgrade(s,key)){commit();port();}else{say('poor');render();}},{n:E.price(s,key)},c);b.disabled=s.upgrades[key]===2||s.coins<E.price(s,key);cards.append(c);});
button('sell',()=>{let n=E.sell(s);say('sold',{n});commit();port();}).disabled=!s.cargo.length;button('rest',()=>{E.rest(s);say('rested');commit();port();});button('wait',()=>{E.wait(s);commit();port();});button('claim',()=>{close();quests();});}
function cargo(){open('cargo','cargo');p(t('packHelp'),'small');if(s.pending)p(t('caught',{name:t('f'+s.pending.id)})+' · '+E.dimensions(s.pending).join('×'),'pending').prepend(fishArt(s.pending.id));else if(!s.cargo.length)p(t('empty'));
if(!s.pending){
  const hook=s.line;
  const here=hook&&s.x===hook.x&&s.y===hook.y;
  if(hook){
    p(t('f'+E.lineFish(s))+' · '+t('r'+E.region(hook.x,hook.y))+' · '+(hook.age<4?'◷ '+(4-hook.age):'✓ '+(8-hook.age))+' h','pending');
    if(here)button('pullLine',()=>{if(E.pullLine(s)){say('caught',{nameKey:'f'+s.pending.id});commit();cargo();}}).disabled=hook.age<4||!s.hull||!s.fuel;
  }else if(E.at(E.shoals,s)){
    const bait=E.bait(s);
    if(bait)p(t('f'+bait.id)+' → '+t('f'+E.lineFish(s))+' · 4 h','pending');
    button('castLine',()=>{if(E.castLine(s)){commit();cargo();}}).disabled=!bait||!s.hull||!s.fuel;
  }
  if(hook||E.at(E.shoals,s))p(t('lineHelp'),'small');
}
let grid=document.createElement('div');grid.className='cargoGrid';body.append(grid);for(let y=0;y<E.rows(s);y++)for(let x=0;x<5;x++){let f=s.cargo.find(f=>{let [w,h]=E.dimensions(f);return x>=f.x&&x<f.x+w&&y>=f.y&&y<f.y+h;});let b=document.createElement('button');b.dataset.cell=x+','+y;b.textContent=f?f.id+1:'·';b.setAttribute('aria-label',f?t('f'+f.id):`${x+1}, ${y+1}`);if(f)b.className='filled';b.onclick=()=>{if(s.pending){if(E.place(s,x,y)){commit();cargo();}else{p(t('noFit'));}}else if(f){s.cargo.splice(s.cargo.indexOf(f),1);s.pending={id:f.id,rot:f.rot,age:f.age};commit();cargo();}};grid.append(b);}
if(s.pending){button('pack',()=>{if(!E.pack(s)){p(t('noFit'));return;}commit();cargo();});button('rotate',()=>{s.pending.rot=!s.pending.rot;commit();cargo();});button('release',()=>{s.pending=null;commit();cargo();});}
let list=document.createElement('div');list.className='chips';s.cargo.forEach(f=>{let c=document.createElement('span');c.className='chip';c.textContent=(f.id+1)+'. '+t('f'+f.id)+' · '+E.value(f);c.prepend(fishArt(f.id));list.append(c);});body.append(list);button('close',close);}
function quests(){open('quests','questTitle');p(t('chapter',{n:s.chapter+1,goal:goal()}));for(let i=0;i<6;i++){let text=goal(i);p((s.won||i<s.chapter?'✓ ':i===s.chapter?'→ ':'○ ')+text,'small');}p(t('needPort'));if(s.chapter<5)p(t('reward',{n:[45,70,90,80,100][s.chapter]}));button('claim',()=>{if(E.claim(s)){commit();if(s.won)ending();else quests();}}).disabled=s.won||!E.ready(s)||!E.at(E.ports,s)||(s.chapter===5&&(s.x!==1||s.y!==1));button('close',close);}
function journal(){open('journal','journal');p(t('collection',{n:s.seen.length}));let list=document.createElement('div');list.className='fishList';body.append(list);E.fish.forEach(f=>{let c=document.createElement('div');c.className='fishEntry';c.classList.toggle('logged',s.seen.includes(f.id));c.append(fishArt(f.id));let name=document.createElement('strong');name.textContent=(s.seen.includes(f.id)?' ✓ ':' ○ ')+(f.id+1)+'. '+t('f'+f.id);c.append(name);let info=document.createElement('div');info.textContent=t('r'+Math.floor(f.id/4))+' · '+t('fishDetail',{size:f.w+'×'+f.h,value:f.value,time:t(f.id%4===3?'nightFish':'dayFish')});c.append(info);list.append(c);});button('wait',()=>{close();wait();});button('rescue',rescueConfirm);button('close',close);}
function ending(){open('ending','complete');let block=document.createElement('div');block.className='ending';block.innerHTML=`<svg viewBox="0 0 400 110" aria-hidden="true">
  <defs>
    <linearGradient id="mist" x2="0%" y2="100%"><stop stop-color="#a9bec1"/><stop offset="1" stop-color="#fff1cd"/></linearGradient>
    <radialGradient id="lamp"><stop stop-color="#fff9d6"/><stop offset="1" stop-color="#ffde91" stop-opacity="0"/></radialGradient>
  </defs>
  <path fill="url(#mist)" d="M2 7Q120 1 398 6V86L2 91Z"/>
  <path fill="#87aeac" d="M2 75Q111 68 247 75Q315 78 398 73V103Q256 111 2 104Z"/>
  <path fill="#fff5c1" opacity=".76" d="M120 30L387 13 388 56 119 35ZM105 31L2 19 2 46 105 34Z"/>
  <circle cx="114" cy="32" r="33" fill="url(#lamp)"/>
  <g stroke-linejoin="round" stroke-linecap="round" stroke="#755c3c" stroke-width="1.4">
    <path d="M17 85L35 78 44 80 54 71 80 69 91 64 133 68 150 75 163 76 180 85Z" fill="#a4ae80"/>
    <path d="M100 72L106 40H124L131 73Z" fill="#fff1ce"/>
    <path d="M105 46L125 48 127 56 103 54Z" fill="#c97854"/>
    <path d="M111 72v-9q4-6 8 0v9Z" fill="#93785b"/>
    <path d="M105 25H124V40H105Z" fill="#ffdf87"/>
    <path d="M114 26v12M100 36V40H129V36ZM115 12v5"/>
    <path d="M100 26L115 15 130 26Z" fill="#be7053"/>
    <path d="M22 85l22-2 11-6 24 1 16-5 30 2 19 8 21-3 16 6" fill="#bdab8c"/>
    <path d="M65 84l9-5m38 7 8-8 6 6m15-2 5 3M47 79l3-6m1 6 2-4" fill="none"/>
    <path d="M94 26l-6-4m4 11-8 2m51-7 9-5m-8 10 9 2" stroke="#cc8d34"/>
    <path d="M14 93l39 1m78-4 87 2m-125 6 52-1m48-16 43 1m94 1h45m-99 15 48-2m-56-4h37" stroke="#ffefca"/>
  </g>
  <image href="./sail.webp" x="252" y="31" width="65" height="62" preserveAspectRatio="xMidYMax meet"/>
</svg>`;body.append(block);let prose=document.createElement('p');prose.textContent=t('ending');block.append(prose);p(t('collection',{n:s.seen.length}));button('continue',close);button('restart',restart);}
$('map').addEventListener('click',event=>{let pt=new DOMPoint(event.clientX,event.clientY).matrixTransform($('map').getScreenCTM().inverse()),x=Math.floor(pt.x/60),y=Math.floor(pt.y/60);if(E.water(x,y)){target=[x,y];render();}});
$('sail').onclick=()=>{if(!target)return;let route=E.path(s,...target);for(let [x,y]of route)if(!E.move(s,x,y))break;target=null;say('arrived',{nameKey:'r'+E.region(s.x,s.y)});afterAction();};
$('act').onclick=()=>s.pending?cargo():E.at(E.ports,s)?port():E.at(E.shoals,s)?fish():wait();$('cargo').onclick=cargo;$('journal').onclick=journal;$('quest').onclick=()=>s.won?ending():quests();$('help').onclick=help;$('pause').onclick=paused;$('close').onclick=close;
dialog.addEventListener('cancel',event=>{event.preventDefault();close();});document.addEventListener('keydown',event=>{if(dialog.open||event.ctrlKey||event.altKey||event.metaKey||event.target.closest?.('input,select,textarea')||(event.key===' '&&event.target.closest?.('button,a')))return;let k=event.key.toLowerCase(),dirs={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};if(dirs[k]){event.preventDefault();step(...dirs[k]);}else if(k==='f'){if(E.at(E.shoals,s))fish();}else if(k===' '){event.preventDefault();if(!event.repeat)wait();}else if(k==='escape'&&!event.repeat){event.preventDefault();paused();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!dialog.open)paused();});window.addEventListener('blur',()=>{if(!dialog.open)paused();});window.addEventListener('boopland:languagechange',()=>{render();if(dialog.open)({help,port,cargo,quests,journal,pause:paused,restart,rescue:rescueConfirm,wreck,ending}[kind]||help)();});
render();if(loaded.status==='new'||loaded.status==='corrupt')help();else if(s.pending)cargo();else paused();
})();
