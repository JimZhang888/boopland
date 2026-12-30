'use strict';
(()=>{
 const $=id=>document.getElementById(id),field=$('field'),ctx=field.getContext('2d'),dialog=document.querySelector('dialog');
 const {levels,classic,classicLane,courseCount,score,roll,clamp}=Lane;
 const {brush,group,oval,path,star,sparkle,ball,nut,block,squirrel,landscape,leaf}=Grove;
 const t=BooplandI18n.t,key='boopland.acorn-bowling.v1';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const ids=l=>l.pins.map((_,i)=>i);
 const fresh=i=>({left:ids(levels[i]),used:0,star:false});
 const newGame=(course=0)=>({left:ids(classic),rolls:[],course});
 const state={index:0,ten:false,medals:levels.map(()=>0),best:0,sound:true,challenge:fresh(0),game:newGame()};
 if(!window.BooplandProgress||!window.BooplandBook)return;
 let unsaved=false;
 const book=window.BooplandBook({groups:[['index','challenge'],['game']],records:{medals:'max'},merge(next,other){
   if(integer(other.best,300))next.best=Math.max(next.best,other.best);
 }});
 function save(setting){try{book.setItem(key,JSON.stringify(state),setting);unsaved=false}catch{unsaved=true}}
 function integer(n,max){return Number.isInteger(n)&&n>=0&&n<=max}
 function validPins(data,l){return Array.isArray(data?.left)&&new Set(data.left).size===data.left.length&&data.left.every(i=>integer(i,l.pins.length-1))}
 function readLanes(){
 if(unsaved)return;
 try{
   const r=JSON.parse(book.getItem(key));
   if(r){
     if(integer(r.best,300))state.best=r.best;
     if(Array.isArray(r.medals))state.medals=levels.map((_,i)=>integer(r.medals[i],2)?r.medals[i]:0);
     state.sound=r.sound!==false;state.ten=r.ten===true;
     if(integer(r.index,levels.length-1)){
       state.index=r.index;
       const c=r.challenge,l=levels[r.index];
       state.challenge=validPins(c,l)&&integer(c.used,l.balls)&&typeof c.star==='boolean'?c:fresh(r.index)
     }
     if(validPins(r.game,classic)&&Array.isArray(r.game.rolls)&&r.game.rolls.length<=21&&r.game.rolls.every((v,i,a)=>{
       let s=score(a.slice(0,i));return !s.done&&integer(v,s.next)
     })){
       const s=score(r.game.rolls);
       if(s.done||r.game.left.length===s.next){
         state.game=r.game;
         if(!integer(state.game.course,courseCount-1))state.game.course=0
       }
     }
   }
 }catch{unsaved=true}
 }
 readLanes();
 let lane=classicLane(state.game);
 if (window.BooplandFeed) {
    state.index = window.BooplandFeed.pick(levels.length);
    state.challenge = fresh(state.index);
  }
  const level=()=>state.ten?lane:levels[state.index];
 const data=()=>state.ten?state.game:state.challenge;
 const done=()=>state.ten?score(state.game.rolls).done:!data().left.length||data().used>=level().balls;
 let w,h,s,top,origin,depth,wide,raf,time=0,prev=0,flight=null,drag=null,bend=0,aim=0,power=.85,guide=null,panel='',message='',record=false,ghost=null;
 let audio, offset=0;
 const starts=[-128,-64,0,64,128];
 function setStart(value,keyboard=false){
   offset=clamp(Math.round(value/64)*64,-128,128);
   aim=0;power=.85;preview(keyboard)
 }
 function unlock(){
   if(!state.sound)return;
   try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}
 }
 function tone(hz,len=.1,delay=0,type='sine',volume=.05){
   if(!audio||!state.sound||document.hidden)return;
   let start=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
   o.type=type;o.frequency.setValueAtTime(hz,start);
   o.frequency.exponentialRampToValueAtTime(hz*(type==='triangle'?.48:.98),start+len);
   g.gain.setValueAtTime(volume,start);g.gain.exponentialRampToValueAtTime(.0001,start+len);
   o.connect(g).connect(audio.destination);o.start(start);o.stop(start+len)
 }
 function cheer(){[523,659,784,1047].forEach((n,i)=>tone(n,.38,.075*i))}
 function point(x,z){
   let k=s*(1-.00051*z);
   return {x:w/2+x*k,y:origin-depth*z,k}
 }
 function size(){
   const r=field.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
   w=r.width;h=r.height;
   wide=matchMedia('(max-height:510px) and (min-aspect-ratio:13/10)').matches;
   top=wide?14:$('status').getBoundingClientRect().bottom+12;
   const bottom=wide?40:h-document.querySelector('footer').getBoundingClientRect().top+32;
   s=Math.min((w-12)/416,(h-top-bottom)/(wide?545:w>h?534:605));
   origin=h-bottom-45*s;depth=(origin-top-24*s)/600;
   for(let canvas of [field,$('woods')]){
     canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
     canvas.getContext('2d').setTransform(dpr,0,0,dpr,0,0)
   }
   landscape($('woods').getContext('2d'),{w,h,s,point,top});
   if(drag)cancel();
   draw()
 }
 function label(el,name){el.setAttribute('aria-label',name);el.title=name}
 function focusLane(){field.focus({preventScroll:true})}
 function hud(){
   schedule();
   let l=level(),a=data(),ten=state.ten,sc=score(state.game.rolls);
   const wind=ten&&!sc.done?l.wind:null;
   const breeze=wind?t(wind.early?'earlyWind':'lateWind')+' '+(wind.force>0?'→':'←').repeat(Math.abs(wind.force)):'';
   if(wind&&!guide&&!flight&&!drag)guide={...roll(l,a.left,aim,bend,power,true,offset),idle:true};
   $('puzzle').setAttribute('aria-pressed',!ten);$('ten').setAttribute('aria-pressed',ten);
   $('number').textContent=ten?sc.frame+' / 10':(state.index+1)+' / '+levels.length;
   $('objective').textContent=ten?t(sc.done?'score':'shot',{n:sc.shot}):a.used?t('more',{n:l.balls-a.used}):t(l.balls===1?'single':'goal',{n:l.balls});
   const marks=sc.rows.flatMap(r=>r.marks);
   const streak=marks.join('').match(/X+$/)?.[0].length||0;
   const bonus=streak?'X'+(streak>1?'×'+streak:'')+' · ':marks.at(-1)==='/'?'/ · ':'';
   $('points').textContent=ten?(sc.done?'':bonus)+sc.total:(a.star?'★ ':'')+(l.pins.length-a.left.length)+' / '+l.pins.length;
   const desc=t(ten?'score':'levels');
   label($('status'),[desc,$('number').textContent,$('objective').textContent,$('points').textContent,breeze].filter(Boolean).join(' · '));
   $('audio').setAttribute('aria-pressed',state.sound);
   $('waves').setAttribute('d',state.sound?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6M16 15l6-6');
   for(let b of $('curves').children){
     let n=Number(b.value);b.disabled=!!flight;b.setAttribute('aria-pressed',bend===n);
     label(b,t(n===0?'straight':n>0?'right':'left')+(n?' '+Math.abs(n)/50:''))
   }
   const aiming=guide&&(drag&&!drag.shift||guide.keyboard);
   field.dataset.offset=offset;
   const hint=aiming?Math.round(power*100)+'% · '+t(drag?'aim':'keyRoll'):t('stance');
   $('cue').textContent=flight?'':done()?t('results'):breeze&&!drag?breeze+' · '+hint:hint;
   $('message').textContent=message;
   for(let id of ['ten','puzzle','reset','status','help'])$(id).disabled=!!flight;
 }
 function clearAim(){guide=drag=null;aim=0;power=.85}
 function cancel(){clearAim();hud()}
 function reset(challenge=state.index,ten=state.ten){
   if(flight)return;
   if(ten){
     state.game=newGame((state.game.course+1)%courseCount);
     lane=classicLane(state.game)
   }
   else {state.index=challenge;state.challenge=fresh(challenge)}
   record=false;ghost=null;offset=0;bend=0;message='';clearAim();save();hud();draw();focusLane()
 }
 function switchMode(ten){
   if(flight)return;
   if(state.ten!==ten){
     readLanes();lane=classicLane(state.game);
     state.ten=ten;clearAim();record=false;ghost=null;offset=0;message='';bend=0;save();hud();draw();
     if(done())open('result');else focusLane()
   }else open(ten?'score':'levels')
 }
 function paintBadge(win){
   const g=$('badge').getContext('2d');g.clearRect(0,0,420,172);brush(g);
   group(121,154,1.95,()=>nut(win?1:0),-.23);
   group(284,157,1.96,()=>nut(win?1:0),.21);
   group(208,107,1.82,()=>ball(.4));
   if(win){
     group(203,31,1.85,star);
     for(let x of [54,362]){sparkle(x,73,2.5,'#efb24b');sparkle(x+18,98,1.5,'#e28c49')}
   }
 }
 function node(tag,parent,txt='',cls=''){
   let e=document.createElement(tag);e.textContent=txt;e.className=cls;parent.append(e);return e
 }
 function close(){panel='';dialog.close();prev=0;schedule()}
 function open(name){
   if(flight)return;
   panel=name;clearAim();hud();
   const content=$('content'),sc=score(state.game.rolls),ten=state.ten;
   content.replaceChildren();actions.replaceChildren();
   const win=ten?sc.done:!data().left.length;
   const title=name==='result'?ten?sc.total===300?'perfect':record?'record':'finish':win?data().used===1?'strike':'clear':'lost':name;
   $('heading').textContent=t(title,{n:data().left.length});
   $('badge').hidden=!['help','result'].includes(name);
   if(!$('badge').hidden)paintBadge(name==='result'&&win);
   const action=(id,fn,primary=false)=>{
     let b=node('button',actions,t(id),primary?'primary':'');b.onclick=()=>{close();fn()}
   };
   if(name==='help'){
     for(const id of ['guide','approach',...ten?['wind','scoring']:['star','obstacles'],'keys'])node('p',content,t(id),'guide')
   }else if(name==='restart'){
     action('cancel',()=>{});action('reset',()=>reset(),true)
   }else if(name==='levels'){
     try{
       const latest=JSON.parse(book.getItem(key))?.medals;
       state.medals=state.medals.map((v,i)=>integer(latest?.[i],2)?Math.max(v,latest[i]):v);
     }catch{}
     node('p',content,'✓ '+state.medals.filter(Boolean).length+' / 24　★ '+state.medals.filter(x=>x===2).length+' / 24');
     let grid=node('div',content,'','grid');
     state.medals.forEach((m,i)=>{
       const b=node('button',grid,i+1,(m?'done ':'')+(i===state.index?'current':''));
       if(m)node('small',b,m===2?'★':'✓');
       b.onclick=()=>{close();reset(i)}
     })
   }else if(name==='score'||ten){
     let table=node('div',content,'','table');
     for(let i=0;i<10;i++){
       let row=sc.rows[i],d=node('div',table);
       node('small',d,i+1);node('b',d,row?.marks.join(' '));node('span',d,row?.sum??'')
     }
     node('div',content,sc.total+' / 300　·　'+t('best')+' '+state.best);
     if(sc.done)action('again',()=>reset(),true)
   }else{
     const a=data();
     node('div',content,(a.star?'★':'☆')+'　'+(level().pins.length-a.left.length)+' / '+level().pins.length+'　·　'+(state.index+1)+' / 24');
     if(!win&&level().blocks.length)node('p',content,t('obstacles'));
     if(!win)action('levels',()=>open('levels'));
     action('retry',()=>{let last=ghost,curve=bend,start=offset;reset();ghost=last;bend=curve;offset=start;hud()},!win);
     if(win){
       if(state.index+1===levels.length)action('levels',()=>open('levels'),true);
       else action('next',()=>reset(state.index+1),true)
     }
   }
   if(!dialog.open)dialog.showModal();
   dialog.scrollTop=0;
   (actions.querySelector('.primary')||$('close')).focus({preventScroll:true})
 }
 $('close').onclick=close;
 // Chrome can deliver a complete tap on a newly opened dialog without a
 // synthetic click. Handle a stationary single touch exactly once, leaving
 // scrolling, mouse and keyboard activation to the browser.
 let tap=null;
 const actions=$('actions');
 actions.addEventListener('touchstart',e=>{
   tap=e.touches.length===1?e.touches[0]:null
 },{passive:true});
 actions.addEventListener('touchcancel',()=>{tap=null});
 actions.addEventListener('touchend',e=>{
   const start=tap,end=e.changedTouches[0],button=e.target.closest('button');
   tap=null;
   if(!start||!button||!e.cancelable||e.touches.length||start.identifier!==end.identifier)return;
   if(Math.hypot(start.clientX-end.clientX,start.clientY-end.clientY)>10)return;
   if(!button.contains(document.elementFromPoint(end.clientX,end.clientY)))return;
   e.preventDefault();
   button.click()
 },{passive:false});
 dialog.oncancel=e=>{e.preventDefault();close()};
 dialog.onclick=e=>{
   let r=dialog.getBoundingClientRect();
   if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close()
 };
 $('ten').onclick=()=>switchMode(true);$('puzzle').onclick=()=>switchMode(false);
 $('help').onclick=()=>open('help');$('status').onclick=()=>open(state.ten?'score':'levels');
 $('audio').onclick=()=>{
   state.sound=!state.sound;unlock();tone(720);save('sound');hud()
 };
 $('reset').onclick=()=>state.ten&&state.game.rolls.length&&!done()?open('restart'):reset();
 for(let value of [-100,-50,0,50,100]){
   let b=node('button',$('curves'));b.value=value;
   const dx=value*.105,extra=Math.abs(value)===100?' M'+(12+dx*.62)+' 21 q'+(dx*.75)+' -8 0 -15':'';
   b.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 21 Q'+(12+dx*1.8)+' 11 12 3 M7 7L12 3L17 7'+extra+'" /></svg>';
   b.onclick=e=>{
     if(flight||drag)return;
     if(done())return open('result');
     bend=value;unlock();tone(480+value);preview(e.detail===0);focusLane()
   }
 }
 function preview(keyboard=false){
   guide=roll(level(),data().left,aim,bend,power,true,offset);
   guide.keyboard=keyboard;
   hud()
 }
 function move(e){
   if(!drag||e.pointerId!==drag.id)return;
   let dz=(drag.y-e.clientY)/depth,dx=(e.clientX-drag.x)/s;
   // A sideways gesture moves the ball but can never spend a throw.
   if(!drag.rolling&&Math.abs(e.clientX-drag.x)>18&&Math.abs(dz)<36)drag.shift=true;
   if(drag.shift){setStart(drag.start+dx);return}
   if(dz>=36)drag.rolling=true;
   if(dz<24||drag.y-e.clientY<11){guide=null;hud();return}
   aim=clamp(dx*470/(Math.max(132,dz)*(1-Math.min(550,dz)*.00051)),-285,285);
   power=clamp(dz/270,.12,1);
   preview()
 }
 field.onpointerdown=e=>{
   if(flight||drag||e.button!==0||panel)return;
   if(done())return open('result');
   unlock();field.setPointerCapture(e.pointerId);
   drag={x:e.clientX,y:e.clientY,id:e.pointerId,start:offset};guide=null;schedule();
 };
 field.onpointermove=move;
 field.onpointerup=e=>{
   if(e.pointerId!==drag?.id)return;
   move(e);
   if(drag.shift){drag=null;hud();return}
   if(guide)launch();
   else {
     const box=field.getBoundingClientRect(),x=(e.clientX-box.left-w/2)/s,y=e.clientY-box.top;
     const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10;
     if(tap&&Math.abs(x)<161&&Math.abs(y-origin+20*s)<Math.max(20,36*s)){
       drag=null;setStart(x)
     }else cancel()
   }
 };
 field.onlostpointercapture=field.onpointercancel=e=>{if(e.pointerId===drag?.id){offset=drag.start;cancel()}};
 document.addEventListener('keydown',e=>{
   if(panel||flight||drag||e.altKey||e.ctrlKey||e.metaKey)return;
   // Tab + Space/Enter still activates controls. An aim key explicitly
   // returns control to the lane, so the next Space rolls the ball.
   if(e.key===' '&&e.target.closest('button,a'))return;
   if(['a','d'].includes(e.key.toLowerCase())&&!done()){
     e.preventDefault();focusLane();setStart(offset+(e.key.toLowerCase()==='a'?-64:64),true);return
   }
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Escape'].includes(e.key))return;
   e.preventDefault();
   if(done())return open('result');
   if(e.key==='Escape')return cancel();
   if(e.key===' '){if(!e.repeat){unlock();launch()}return}
   focusLane();
   const step=e.shiftKey?20:5;
   aim=clamp(aim+(e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0),-285,285);
   power=clamp(power+(e.key==='ArrowUp'?.05:e.key==='ArrowDown'?-.05:0),.12,1);preview(true)
 });
 function launch(){
   const a=data(),sim=roll(level(),a.left,aim,bend,power,false,offset);
   if(a.star)sim.events=sim.events.filter(e=>e.type!=='star');
   const count=a.left.length-sim.left.length;
   const frames=state.ten?score([...a.rolls,count]).rows:[];
   const marks=state.ten?frames[score(a.rolls).frame-1].marks:[];
   const streak=frames.flatMap(r=>r.marks).join('').match(/X+$/)?.[0].length||0;
   const mark=marks.at(-1)||'';
   const call=mark==='X'||!state.ten&&a.used===0&&!sim.left.length?'strike':mark==='/'?'spare':!sim.left.length?'clear':!count?'miss':'';
   const end=sim.frames.length/75;
   const contact=sim.events.find(e=>e.type==='pin')?.t;
   flight={...sim,end,contact,t:0,call,count,streak,cursor:0,announced:false};
   ghost=sim.path;message='';clearAim();hud();tone(156,.55,0,'triangle',.08);
 }
 function feedback(f){
   return f.call?t(f.call)+(f.streak>1?' ×'+f.streak:''):'+'+f.count
 }
 function update(dt){
   const f=flight;
   // Let the player see the impulse travel through the rack.
   const slow=!reduce.matches&&f.count>=3&&f.t>=f.contact-.012&&f.t<f.contact+.165;
   f.t+=dt*(slow?.52:1);
   while(f.cursor<f.events.length&&f.events[f.cursor].t<=f.t){
     const e=f.events[f.cursor++];
     if(e.type==='pin'){
       tone(470+f.cursor*49,.14,0,'triangle',.085);
       if(!state.ten)$('points').textContent=(data().star||f.collected?'★ ':'')+
         (level().pins.length-data().left.length+(f.fallen=(f.fallen||0)+1))+' / '+level().pins.length
     }
     if(e.type==='spring')tone(720,.2);
     if(e.type==='wood'||e.type==='gutter')tone(160,.22,0,'triangle');
     if(e.type==='star'){
       f.collected=true;$('points').textContent='★ '+$('points').textContent;
       tone(988,.15);tone(1318,.17,.08)
     }
   }
   if(!f.announced&&f.t>f.end-.28){
     f.announced=true;message=feedback(f);
     $('message').textContent=message;
     if(!f.left.length){cheer();if(f.streak>=3)tone(1568,.36,.34)}
   }
   if(f.t<f.end+.35)return;
   const a=data();
   a.left=f.left;
   if(state.ten){
     a.rolls.push(f.count);
     lane=classicLane(a);
     let sc=score(a.rolls);
     if(!sc.done&&sc.next===10)a.left=ids(classic);
     if(sc.done){
       record=sc.total>state.best;state.best=Math.max(sc.total,state.best)
     }
   }else{
     a.star||=f.star;a.used++;
     if(!a.left.length)state.medals[state.index]=Math.max(state.medals[state.index],a.star?2:1)
   }
   flight=null;message='';if(!done()){bend=0;ghost=null}
   save();hud();if(done())open('result')
 }
 function trace(points,opacity,tail=false){
   ctx.save();ctx.globalAlpha=opacity;
   points.forEach(([x,z],i)=>{
     const p=point(x,z);
     if(tail){
       ctx.globalAlpha=opacity*i/points.length;
       oval(p.x,p.y-p.k*18,p.k*20,p.k*18,'#8cd9bc')
     }else if(!(i%2)){
       oval(p.x,p.y-p.k*20,4*p.k,4*p.k,'#377467','#fff8ce',1.5*p.k)
     }
   });
   ctx.restore()
 }
 function draw(){
   if(!w)return;
   const f=flight,l=level(),a=data(),clock=reduce.matches?0:time;
   brush(ctx);ctx.clearRect(0,0,w,h);
   const hit=f&&f.events.find(e=>e.type==='pin'&&e.t<f.t);
   const win=f&&f.announced&&f.left.length===0;
   for(let d of [-1,1]){
     const p=point(d*238,d<0?316:388),k=Math.min(s*1.18,(w/2-p.k*170)/57);
     const x=w/2+d*Math.min(w/2-k*25,Math.abs(p.x-w/2)+k*36);
     const y=p.y-(win?Math.abs(Math.sin(clock*13))*15*s:0);
     oval(x,p.y,41*k,8*k,'#6a622749');
     group(x,y,-d*k,()=>squirrel(!!hit),Math.sin(clock*2+d)*.034,k);
   }
   if(l.wind)Grove.windBand(l.wind,point,clock);
   if(!f&&!done()){
     for(const x of starts){
       if(x===offset)continue;
       const p=point(x,0);
       group(p.x,p.y-20*s,s,()=>{
         oval(0,0,18,12,'#fff5cfba','#795b43',1.8);
         path('M-7 0H7 M-3 -4L-7 0L-3 4 M3 -4L7 0L3 4',null,'#795b43',2);
       })
     }
   }
   if(!f&&ghost&&!done())trace(ghost,.28);
   if(l.star&&!a.star&&!f?.events.some(e=>e.type==='star'&&e.t<=f.t)){
     let p=point(...l.star);
     group(p.x,p.y-10*p.k+Math.sin(clock*3)*2,p.k,()=>{
       oval(0,0,23,23,'#fff7ae70');star(1.15);sparkle(19,-12,1+Math.sin(clock*4)*.35);sparkle(-20,7,.8)
     },.13*Math.sin(clock*2))
   }
   if(guide)trace(guide.path,guide.idle ? .65 : .95);
   if(guide?.impact){
     // Show the first pin's impulse inside the contact circle, where the
     // next row of pins cannot cover the arrow.
     const [x,z,u,v]=guide.impact,p=point(x,z),toward=point(x+u*.01,z+v*.01);
     group(p.x,p.y-p.k*20,p.k,()=>{
       oval(0,0,31,31,'#fcffdeab','#528a74',2);
       path('M0 10V-13 M-9 -4L0 -14L9 -4',null,'#fffde0',7);
       path('M0 10V-13 M-9 -4L0 -14L9 -4',null,'#417961',4)
     },Math.atan2(toward.x-p.x,p.y-toward.y))
   }else if(guide&&l.wind){
     const exit=guide.events.find(e=>e.type==='gutter');
     if(exit){
       const p=point(exit.x,exit.z);
       group(p.x,p.y-p.k*20,p.k,()=>{
         oval(0,0,15,15,'#fff5da','#975738',2);
         path('M-6 -6L6 6M6 -6L-6 6',null,'#a34425',4)
       })
     }
   }
   if(f)trace(f.path.slice(Math.max(0,Math.floor(f.t*50)-7),Math.floor(f.t*50)),.28,true);
   let items=f?[...f.frames[Math.min(f.frames.length-1,Math.floor(f.t*75))]]:[
     {x:offset,z:0,id:-1,angle:0},...a.left.map(id=>({x:l.pins[id][0],z:l.pins[id][1],id}))
   ];
   for(let [x,z,r] of l.blocks)items.push({x,z,r,id:-2});
   for(const item of items.sort((a,b)=>b.z-a.z)){
     if(item.out)continue;
     let {id,x,z,angle}=item,p=point(x,z),k=p.k;
     if(id===-1){
       if(done())continue;
       const y=p.y-20*k;
       oval(p.x+3*k,p.y+9*k,k*36,k*10,'#78401943');
       group(p.x,y,k*(f?1:1.1),()=>ball(angle*.54));
       if(!f){
         group(p.x,y,k,()=>{
           if(guide&&!guide.idle){
             const arc=new Path2D();arc.arc(0,0,40,Math.PI*.8,Math.PI*(.8+power*1.4));
             ctx.strokeStyle='#487960';ctx.lineWidth=5;ctx.stroke(arc);
           }else{
             const delta=Math.sin(clock*3)*4;
             group(0,-55+delta,1,()=>{
               path('M-13 1 L0 -10 L13 1 M-10 10 L0 2 L10 10',null,'#fff2ce',8);
               path('M-13 1 L0 -10 L13 1 M-10 10 L0 2 L10 10',null,'#a86436',4)
             })
           }
         })
       }
     }else{
       oval(p.x+2*k,p.y+2*k,k*(id===-2?32:23),9*k,'#763b2440');
       if(id===-2){group(p.x,p.y,k,()=>block(item.r));continue}
       if(guide?.first===id)oval(p.x,p.y-28*k,32*k,39*k,'#fffc9c7a','#4c8664',3*k);
       const lean=item.hit?angle:Math.sin(clock*2+id*.95)*.032;
       group(p.x,p.y-k*27,k*1.07,()=>group(0,27,1,()=>nut(item.hit?2:win||guide?.first===id?1:0)),lean)
     }
   }
   if(f&&!reduce.matches){
     for(let e of f.events){
       let age=f.t-e.t;
       if(age<0||age>.5)continue;
       const p=point(e.x,e.z);
       for(let i=0;i<7;i++){
         const a=i*2.4,r=(17+age*(105+i*16))*p.k;
         sparkle(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r-p.k*26,1.55*(1-age*2)*s,i%2?'#ffe670':'#fffef3')
       }
     }
     if(win){
       if(f.streak===12){
         for(let i=0;i<12;i++){
           const angle=i*Math.PI/6+f.t*.85,r=(105+55*(f.t-f.end+.28))*s;
           group(w/2+Math.cos(angle)*r,h*.5+Math.sin(angle)*r,s,star,angle)
         }
       }
       for(let i=0;i<32;i++){
         let t=f.t-f.end+.28;
         group(w/2+s*(i%2?1:-1)*t*(230+i*13),h*.49+s*(620*t*t-t*(290+(i*65)%400)),s*.8,()=>{
           if(i%3)leaf(0,0,0,16,i%2?'#d69c43':'#87ad58');else star(.66)
         },i+8*t)
       }
     }
   }
 }
 function schedule(){
   if(!raf&&!panel&&!document.hidden)raf=requestAnimationFrame(loop)
 }
 function loop(now){
   raf=0;
   if(panel||document.hidden)return;
   const dt=prev?Math.min(.06,(now-prev)/1000):0;
   if(flight||reduce.matches||!prev||now-prev>=32){
     prev=now;time+=dt;
     if(flight)update(dt);
     draw()
   }
   if(flight||!reduce.matches)schedule();else prev=0
 }
 reduce.addEventListener('change',schedule);
 document.addEventListener('visibilitychange',()=>{
   cancelAnimationFrame(raf);raf=0;prev=0;
   if(document.hidden){if(drag)cancel();audio?.suspend()}
   else {if(audio&&state.sound)audio.resume();schedule()}
 });
 window.addEventListener('boopland:languagechange',()=>{
   if(flight?.announced&&flight.call)message=feedback(flight);
   hud();if(panel)open(panel);size()
 });
 // The safe insets can settle after rotation, with no further canvas resize.
 // The main content box tracks the space between the header and footer.
 hud();size();new ResizeObserver(size).observe(field.closest('main'));
 if(done())open('result');
})();
