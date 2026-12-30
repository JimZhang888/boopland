(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const {start,play,read,target,options,ai,toys}=Windup;
 const {defs,colors,icon}=Tin;
 const T=(key,args)=>BooplandI18n.t('windup.'+key,args);
 const dialog=document.querySelector('dialog'),sets=['duck','crab','frog','bear','fox'],locks=[0,0,1,3,5];
 if(!window.BooplandProgress)return;
 const localProgress=window.BooplandProgress({scores:{best:'min'}});
 const key='boopland-windup-v1';
 const xy=p=>[p%7*100+50,Math.floor(p/7)*100+50];
 const path=(a,b)=>'M'+xy(a)+' L'+xy(b);
 const home=s=>s.at.slice(0,3);
 const enemy=i=>Number(i>=3);
 const defaultTeam=['duck','duck','crab'];
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const OK=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
 let best=Array(8).fill(0),s=start(window.BooplandFeed?.pick(best.length) ?? 0, defaultTeam),log=[],blue=home(s),red,focus=1,slot=1,history=[],busy=false,menu='',pending;
 let tip='',movie=0,extra='',cursor=null,editing,cacheFlag='',playing=null;
 const wins=()=>best.filter(Boolean).length;
 const unlocked=k=>sets.includes(k)&&wins()>=locks[sets.indexOf(k)];
 function save(){
   try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify({best,level:s.level,team:s.types.slice(0,3),log:log.map(r=>r.order),blue,focus}));}catch{}
 }
 function restore(){
   try{
     const d=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key));
     if(!Array.isArray(d?.best))return;
     best=best.map((v,i)=>OK(d.best[i],8)?d.best[i]:v);
     if(!OK(d.level,7)||!Array.isArray(d.team)||d.team.length!==3||!d.team.every(unlocked)||!Array.isArray(d.log)||d.log.length>8)return;
     let game=start(d.level,d.team),rows=[];
     for(const order of d.log){
       const result=play(game,order,ai(game));
       if(!result)return;
       rows.push({state:game,result,order});
       game=result.next;
     }
     s=game;log=rows;focus=OK(d.focus,2)?d.focus:1;
     blue=read(s,0,d.blue)?d.blue:home(s);
   }catch{}
 }
 function field(){
   let str='<rect width="700" height="700" rx="25" fill="#fffaf0" fill-opacity=".72"/>';
   for(let j=0;j<2;j++){
     const y=j?0:600;
     str+='<path d="M2 '+(y+24)+'Q2 '+y+' 24 '+y+'H676Q698 '+y+' 698 '+(y+24)+'v50q0 25 -25 25H26Q2 '+(y+99)+' 2 '+(y+75)+'Z" fill="'+colors[j]+'" opacity=".16"/>';
     for(let x=50;x<700;x+=100)str+='<path d="M-20 0l10 10 10 -10 10 10 10 -10" transform="translate('+x+' '+(j?20:680)+') scale(1 '+(j?-1:1)+')" stroke="'+colors[j]+'" fill="none" opacity=".65" stroke-width="4"/>';
   }
   for(let i=100;i<700;i+=100)str+='<path d="M0 '+i+'Q360 '+(i+2)+' 700 '+i+'M'+i+' 0Q'+(i-2)+' 385 '+i+' 700" fill="none" stroke="#c5bda8" stroke-width="1.8" stroke-dasharray="9 4"/>';
   str+='<path d="M26 0Q330 3 672 0Q699 -1 700 27L700 670Q700 700 670 700Q350 697 26 700Q0 700 0 672L0 26Q0 1 26 0Z" fill="none" stroke="#a99879" stroke-width="3"/>';
   str+='<circle cx="350" cy="350" r="42" stroke="#d9b268" stroke-width="2" fill="#f8e7b7" opacity=".72"/>';
   for(const p of s.rocks){
     const [x,y]=xy(p);
     str+='<use href="#block" x="'+(x-50)+'" y="'+(y-50)+'"/>';
   }
   $('field').innerHTML=str;
   // Reuse the six SVG nodes during playback, so each frame only moves them.
   $('dolls').innerHTML=s.types.map((k,i)=>`<g id="d${i}"><ellipse cy="34" rx="40" ry="8" fill="#6a5531" opacity=".18"/>
   <g id="piece${i}"><use href="#${k}" transform="scale(${i<3?.93:-.93} .93) translate(-50 -52)" color="${colors[enemy(i)]}"/>
   <g transform="translate(${i<3?-31:31} 29)"><${i<3?'circle r="15"':'rect x="-15" y="-15" width="30" height="30" rx="5"'} fill="${colors[enemy(i)]}" stroke="#fffaf0" stroke-width="2"/><text y="8" font-size="23" fill="white">${1+i%3}</text></g></g></g>`).join('')+'<use id="pennant" href="#flag"/>';
 }
 function position(frame,prev=frame,u=1){
   const bob=Math.sin(u*Math.PI);
   const spots=frame.at.map((p,i)=>{
     const [x,y]=xy(prev.at[i]),[a,b]=xy(frame.hit?.includes(i)?frame.wants[i]:p);
     const go=a!==x||b!==y,blocked=frame.hit?.includes(i),alpha=blocked?bob*.32:u;
     const pos=[x+(a-x)*alpha,y+(b-y)*alpha-(go?(s.types[i]==='frog'?27:7)*bob:0)];
     $('d'+i).setAttribute('transform','translate('+pos+')');
     $('piece'+i).setAttribute('transform','rotate('+(go?(Math.sign(a-x)||1)*bob*(blocked?-16:7):0)+')');
     return pos;
   });
   const who=u<.63?prev.carrier:frame.carrier;
   if(who<0)$('pennant').setAttribute('transform','translate(299 296)');
   else{
     const [x,y]=spots[who];
     $('pennant').setAttribute('transform','translate('+(x+(x>600?-52:8))+' '+(y-50)+') scale(.65)');
   }
 }
 const arrows=['↑','↗','→','↘','↓','↙','←','↖'];
 function symbol(p,q){
   if(p===q)return '–';
   const [x,y]=xy(p),[a,b]=xy(q);
   return arrows[(Math.round(Math.atan2(a-x,y-b)*4/Math.PI)+8)%8];
 }
 function paint(){
   const mine=read(s,0,blue),theirs=read(s,1,red);
   let lines='',tags='';
   if(s.winner===null){
     const [x,y]=xy(s.at[focus]);
     lines+=`<rect x="${x-47}" y="${y-47}" width="94" height="94" rx="24" stroke="#32637b" stroke-width="5" fill="#d7e7e9"/>`;
     mine.paths.concat(theirs.paths).forEach((route,i)=>{
       if(!route.length)return;
       const from=s.at[i],to=route.at(-1),color=colors[enemy(i)];
       const [a,b]=xy(from),[x,y]=xy(to),angle=Math.atan2(y-b,x-a)*180/Math.PI;
       lines+=`<path d="${path(from,to)}" fill="none" stroke="${color}" stroke-width="7" stroke-dasharray="${i<3?'12 5':'6 11'}" stroke-linecap="round" opacity=".86"/>`;
       if(route[0]===from)tags+=`<g transform="translate(${a-29} ${b-29})"><circle r="17" fill="#ffdd92" stroke="#7c542c" stroke-width="2"/><path d="M-5 -8V8M5 -8V8" stroke="#67431d" stroke-width="5"/></g>`;
       const d=s.at.includes(to)||to===s.flag?42:22;
       tags+=`<g transform="translate(${x} ${y}) rotate(${angle})"><path transform="translate(-${d} 0)" d="M-17 -12L1 0L-17 12Z" fill="${color}" stroke="#fffaf0" stroke-width="2"/></g>`;
       if(i!==focus||i>=3)tags+=`<g transform="translate(${x+(i<3?-30:30)} ${y+(i<3?30:-30)})"><circle r="16" fill="${color}" stroke="#fffaf0" stroke-width="2"/><text y="8" fill="white" font-size="23">${i%3+1}</text></g>`;
     });
     for(const m of options(s,focus)){
       if(!m.cost||mine.cost-mine.paths[focus].length+m.cost>5)continue;
       const [a,b]=xy(m.to),used=m.to===target(blue[focus]),occupied=s.at.includes(m.to)||m.to===s.flag;
       const at=occupied?[a+27,b+26]:[a,b];
       tags+=`<g transform="translate(${at})"><circle r="${occupied?19:23}" stroke="#365f77" stroke-width="3" fill="${used?'#365f77':'#f4f9f6'}"/><text y="10" font-size="29" fill="${used?'white':'#365f77'}">${m.cost}</text></g>`;
     }
     if(cursor!==null){const [a,b]=xy(cursor);tags+=`<rect x="${a-46}" y="${b-46}" width="92" height="92" fill="none" stroke="#744b14" stroke-dasharray="7 4" stroke-width="5" rx="18"/>`;}
   }
   $('routes').innerHTML=lines;$('marks').innerHTML=tags;
   position(s);
 }
 function message(){
   const c=s.carrier;
   if(s.winner!==null)return ['won','lost','draw'][s.winner];
   if(tip)return tip;
   const {cost,paths}=read(s,0,blue);
   if(blue[focus]?.delay)return 'delayed';
   if(cost<5&&paths[focus].length>0&&paths[focus].length<3)return 'later';
   if(cost)return cost===5?'ready':'planned';
   if(c>=0)return c<3?'bring':'steal';
   return s.level===0&&s.round===1&&focus===1&&s.types[1]==='duck'?'first':'plan';
 }
 function hud(){
   const state=playing?.state||s,orders=playing?.order||blue;
   const choice=read(state,0,orders);
   const turn=state.winner===null?state.round:log.length;
   $('cup').textContent=T('cup')+' '+(s.level+1)+'/8';
   $('round').textContent=T('round')+' '+turn+'/8';
   $('priority').textContent=T(turn%2?'blue':'red');
   $('priority').style.color=turn%2?'var(--blue)':'var(--red)';
   $('spring').innerHTML='<svg viewBox="-21 -16 42 40" aria-hidden="true"><use href="#key" stroke="#825c33" stroke-width="2"/></svg>'+(5-choice.cost)+'/5';
   $('spring').setAttribute('aria-label',T('left')+' '+(5-choice.cost));
   for(let i=0;i<3;i++){
     const el=$('p'+i),k=s.types[i],n=choice.paths[i].length;
     const plan=symbol(state.at[i],target(orders[i]))+' '+n,hold=orders[i]?.delay;
     el.innerHTML=icon(k)+'<span>'+(hold?'Ⅱ ':'')+plan+'</span>';
     el.setAttribute('aria-label',(i+1)+' '+T(k)+' '+plan+(hold?' '+T('delayed'):''));
     el.className=i===focus?'picked':'';
     el.setAttribute('aria-pressed',String(i===focus));
     el.disabled=busy||s.winner!==null;
   }
   for(const id of ['cup','squad','reset','help'])$(id).disabled=busy;
   $('tip').textContent=(extra?T(extra)+' · ':'')+T(message());
   $('replay').textContent=T('replay');
   $('replay').disabled=busy||!log.length;
   $('undo').textContent=T(history.length||choice.cost||!log.length?'undo':'redo');
   $('undo').disabled=busy||(!log.length&&!choice.cost&&!history.length);
   $('go').textContent=T(busy?'skip':s.winner!==null?'result':choice.cost?'go':'wait');
 }
 function update(){
   if(!busy)paint();
   hud();save();
 }
 function plan(trial){
   history.push({blue,focus});if(history.length>30)history.shift();
   blue=trial;tip=extra='';cursor=null;
 }
 function delay(){
   const order=blue[focus],trial=blue.slice();
   trial[focus]=order?.delay?order.to:{to:order,delay:1};
   if(!read(s,0,trial))return false;
   plan(trial);update();return true;
 }
 function select(i){
   if(busy||s.winner!==null)return;
   if(i===focus&&delay())return;
   focus=i;cursor=null;extra=tip='';update();
 }
 function assign(to){
   if(busy||s.winner!==null)return;
   const i=s.at.indexOf(to),m=options(s,focus).find(q=>q.to===to);
   const trial=blue.slice();trial[focus]=to;
   tip=extra='';
   if(m&&read(s,0,trial)){
     if(target(blue[focus])===to)trial[focus]=s.at[focus];
     if(blue[focus]!==trial[focus]){
       plan(trial);
     }else tip='plan';
   }else if(i>=0&&i<3){select(i);return;}
   else tip=m?'over':'invalid';
   cursor=null;update();
 }
 function setup(){
   red=s.winner===null?ai(s):s.at.slice(3);
   history=[];cursor=null;tip=extra='';field();update();
 }
 function startGame(level,team=s.types.slice(0,3)){
   dialog.close();s=start(level,team);log=[];focus=1;blue=home(s);setup();
 }
 function rollback(){
   if(history.length){
     ({focus,blue}=history.pop());tip=extra='';update();
   }else if(read(s,0,blue).cost){
     blue=home(s);tip=extra='';update();
   }else if(log.length){
     const old=log.pop();s=old.state;blue=old.order;focus=Math.max(0,blue.findIndex((p,i)=>s.at[i]!==p));setup();
   }
 }
 function event(f){
   if(f.steal!==-1)return f.steal<3?'tagBlue':'tagRed';
   if(f.pick!==-1)return f.pick<3?'gotBlue':'gotRed';
   return f.hit.length?'hit':'';
 }
 let away=false;
 window.addEventListener('blur',()=>{away=true});
 window.addEventListener('focus',()=>{away=false});
 function animate(row,replay=false){
   const id=++movie;
   busy=true;playing=row;hud();
   $('routes').innerHTML=$('marks').innerHTML='';
   const {frames,next}=row.result;
   let index=0,elapsed=0,prevTime,latest='';
   const speed=reduced.matches?260:520;
   const finish=()=>{
     if(id!==movie||!busy)return;
     movie++;busy=false;playing=null;
     if(!replay){
       log.push(row);s=next;blue=home(s);
       focus=s.carrier>=0&&s.carrier<3?s.carrier:1;
       const n=wins();
       if(s.winner===0)best[s.level]=Math.min(best[s.level]||9,log.length);
       cacheFlag=n<wins()?sets[locks.indexOf(wins())]||'':'';
       setup();
       if(latest&&s.winner===null){extra=latest;hud();}
     }else update();
     if(s.winner!==null)show('result');
   };
   pending=finish;
   function tick(now){
     if(id!==movie||!busy)return;
     if(away||document.hidden){prevTime=null;requestAnimationFrame(tick);return;}
     if(prevTime)elapsed+=Math.min(now-prevTime,55);
     prevTime=now;
     const frame=frames[index],prev=frames[index-1]||row.state;
     const t=reduced.matches?1:Math.min(1,elapsed/(speed*.68));
     position(frame,prev,t*t*(3-2*t));
     const action=event(frame);
     if(t>=.85&&action)latest=action;
     $('tip').textContent=(replay?T('replay')+' · ':'')+T('beat')+' '+(index+1)+'/3'+(action&&t>=.85?' · '+T(action):'');
     $('marks').innerHTML=t>.6?frame.hit.map(i=>`<path d="M-11 2L-18 -14L-3 -9L1 -24L8 -9L24 -13L15 2" stroke="#b75828" stroke-linejoin="round" stroke-width="4" fill="#ffde77" transform="translate(${xy(frame.at[i])[0]} ${Math.max(26,xy(frame.at[i])[1]-34)})"/>`).join(''):'';
     if(elapsed>=speed+(action?230:0)){
       if(++index===frames.length){finish();return;}
       elapsed=0;
     }
     requestAnimationFrame(tick);
   }
   position(row.state);requestAnimationFrame(tick);
 }
 function go(){
   if(busy){pending();return;}
   if(s.winner!==null){show('result');return;}
   animate({state:s,order:blue,result:play(s,blue,red)});
 }
 function map(level){
   const tiles=Windup.layouts[level].map(p=>`<rect x="${p%7*10+1}" y="${Math.floor(p/7)*10+1}" width="8" height="8" fill="#b89b70"/>`).join('');
   return `<svg viewBox="0 0 70 70"><rect width="70" height="70" rx="6" fill="#fff3d7"/><path d="M2 5H68" stroke="#d69484" stroke-width="7"/><path d="M2 65H68" stroke="#80b7c5" stroke-width="7"/>${tiles}<use href="#flag" transform="translate(23 20) scale(.27)"/></svg>`;
 }
 function show(name){
   menu=name;
   const title=name==='result'?(s.winner===0&&wins()===8?'champion':message()):name;
   const btn=(a,label,cl='',disabled=false)=>`<button data-act="${a}" class="${cl}" ${disabled?'disabled':''}>${label}</button>`;
   const p=k=>'<p>'+T(k)+'</p>';
   const page=$('page');
   document.querySelector('h2').textContent=T(title);
   if(name==='help'){
     page.innerHTML=p('rules1')+p('rules2')+p('later')+p('rules3')+p('rules4')+
       sets.map(k=>`<div class="toy" style="display:flex;align-items:center;gap:12px;margin-bottom:6px">${icon(k)}<span><b>${T(k)}</b>${T(k+'Info')}</span></div>`).join('')+
       p('keys')+btn('close',T('close'),'primary');
   }else if(name==='cup'){
     page.innerHTML='<p>'+T('wins')+' '+wins()+'/8 · '+T('best')+'</p><div class="maps">'+best.map((n,i)=>btn('level'+i,map(i)+'<span>'+(i+1)+'<br>'+(n?'★ '+n:'–')+'</span>',i===s.level?'picked':'')).join('')+'</div>'+p('replace');
   }else if(name==='team'){
     page.innerHTML='<div class="row">'+editing.map((k,i)=>btn('slot'+i,(i+1)+' '+T(k),slot===i?'picked':'')).join('')+'</div>'+
       sets.map((k,i)=>btn('set'+i,icon(k)+'<span><b>'+T(k)+(unlocked(k)?'':' · '+T('unlock',{n:locks[i]}))+'</b>'+T(k+'Info')+'</span>','toy'+(editing[slot]===k?' picked':''),!unlocked(k))).join('')+
       btn('apply',T('apply'),'primary')+p('replace');
   }else if(name==='reset'){
     page.innerHTML=p('replace')+btn('start',T('reset'),'primary')+btn('close',T('close'));
   }else{
     const result=s.winner===0;
     const symbol=result?'flag':s.types[s.carrier]||'key';
     page.innerHTML='<div class="medal">'+icon(symbol,result?0:1)+'</div><p class="center">'+
       T(result&&Math.floor(s.flag/7)===6?'home':s.winner===2?'empty':s.winner===1&&Math.floor(s.flag/7)===0?'away':'held')+'<br>'+
       T('round')+' '+log.length+' · '+T('wins')+' '+wins()+'/8'+
       (result&&cacheFlag?'<br>'+T('new')+' '+T(cacheFlag):'')+'</p>'+
       btn(result?'next':'start',T(result?(wins()===8?'cup':'next'):'reset'),'primary')+
       '<div class="row">'+btn('watch',T('replay'))+btn('back',T('redo'))+btn(result?'start':'team',T(result?'reset':'team'))+'</div>';
   }
   if(!dialog.open)dialog.showModal();
   page.parentElement.scrollTop=0;
 }
 function team(){editing=s.types.slice(0,3);slot=focus;show('team');}
 $('page').onclick=e=>{
   const a=e.target.closest('button')?.dataset.act;
   if(!a)return;
   const n=Number(a.at(-1));
   if(a.startsWith('level'))startGame(n);
   else if(a.startsWith('slot')){slot=n;show('team');}
   else if(a.startsWith('set')){editing[slot]=sets[n];show('team');}
   else if(a==='team')team();
   else if(a==='apply')startGame(s.level,editing);
   else if(a==='start')startGame(s.level);
   else if(a==='next'){
     if(wins()===8)show('cup');
     else{
       let n=(s.level+1)%8;
       while(best[n])n=(n+1)%8;
       startGame(n);
     }
   }else{
     dialog.close();
     if(a==='back')rollback();
     if(a==='watch')animate(log.at(-1),true);
   }
 };
 $('board').onclick=e=>{
   const point=new DOMPoint(e.clientX,e.clientY).matrixTransform($('board').getScreenCTM().inverse());
   if(point.x>=0&&point.x<700&&point.y>=0&&point.y<700)assign(Math.floor(point.y/100)*7+Math.floor(point.x/100));
 };
 for(let i=0;i<3;i++)$('p'+i).onclick=()=>select(i);
 $('squad').onclick=team;
 $('cup').onclick=()=>show('cup');
 $('reset').onclick=()=>show('reset');
 $('close').onclick=()=>dialog.close();
 $('help').onclick=()=>show('help');
 $('undo').onclick=rollback;
 $('replay').onclick=()=>animate(log.at(-1),true);
 $('go').onclick=go;
 window.addEventListener('keydown',e=>{
   if(dialog.open||e.ctrlKey||e.altKey||e.metaKey||busy||s.winner!==null)return;
   if(e.code==='KeyD'&&!e.repeat){delay();return;}
   const d={ArrowUp:-7,ArrowRight:1,ArrowDown:7,ArrowLeft:-1}[e.key];
   if(d){
     e.preventDefault();$('board').focus();
     const p=cursor??s.at[focus],q=p+d;
     if(q>=0&&q<49&&Math.abs(q%7-p%7)<=1)cursor=q;
     paint();
   }else if(['1','2','3'].includes(e.key))select(Number(e.key)-1);
   else if(e.key==='Enter'&&cursor!==null&&document.activeElement===$('board')){e.preventDefault();assign(cursor);}
   else if(e.key===' '&&!e.target.closest('button,a')&&!e.repeat){e.preventDefault();go();}
 });
 window.addEventListener('boopland:languagechange',()=>{hud();if(dialog.open)show(menu);});
 window.addEventListener('pagehide',save);
 $('defs').innerHTML=defs;restore();setup();
 if(s.winner!==null)show('result');
})();
