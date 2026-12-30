(() => {
  'use strict'
  const $=id=>document.getElementById(id), canvas=$('sky'), ctx=canvas.getContext('2d')
  const {segment,orbit,predict,barrier,target,routes,rot,diff,velocity}=Sky
  const {sin,cos,PI,hypot,min,max}=Math,tau=2*PI
  const t=(key,n)=>BooplandI18n.t('orbit-hopper.'+key,{n})
  const set=(el,value)=>{if(el.textContent!==value)el.textContent=value}
  const mix=(a,b,k)=>a+(b-a)*k
  const ease=k=>k*k*(3-2*k)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const storage='boopland.orbit-hopper.v1'
  if(!window.BooplandProgress||!window.BooplandBook)return
  const book=window.BooplandBook({groups:[['home','history']],merge(next,other){
    next.best=next.best.map((v,i)=>valid(other.best?.[i],routes[i].length)?max(v,other.best[i]):v)
    if(valid(other.record,1e8))next.record=max(next.record,other.record)
  }})
  function read(){try{return JSON.parse(book.getItem(storage))||{}}catch{return {}}}
  const save=read()
  const valid=(i,m)=>Number.isInteger(i)&&i>=0&&i<=m
  const best=routes.map((r,i)=>valid(save.best?.[i],r.length)?save.best[i]:-1)
  const unlocked=()=>{const i=best.indexOf(-1);return i<0?routes.length-1:i}
  let record=valid(save.record,1e8)?save.record:0, sound=save.sound!==false
  let home=window.BooplandFeed?.pick(routes.length) ?? (valid(save.home,unlocked())?save.home:unlocked())
  let history=typeof save.history==='string'&&/^[01]*$/.test(save.history)&&save.history.length<routes[home].length?save.history:''
  function readStars(){
    const other=read()
    best.forEach((v,i)=>{if(valid(other.best?.[i],routes[i].length))best[i]=max(v,other.best[i])})
    if(valid(other.record,1e8))record=max(record,other.record)
  }
  function store(setting){
    try{book.setItem(storage,JSON.stringify({best,record,home,history,sound}),setting)}catch{}
  }
  let audio
  function enableAudio(){
    if(!sound||!window.AudioContext)return
    try{audio||=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
  }
  function note(frequency,delay=0,duration=.19){
    if(!audio||!sound||document.hidden)return
    const start=audio.currentTime+delay, wave=audio.createOscillator(), gain=audio.createGain()
    wave.frequency.value=frequency;wave.connect(gain);gain.connect(audio.destination)
    gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.055,start+.012)
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
    wave.start(start);wave.stop(start+duration)
  }
  let level,seed,s,n,score,streak,hearts,log,tries,newRecord
  let time,clock,u,phase,age,flight,landing,next,plan,overlay='',prior='',lastFrame,originFocus
  let W,H,dpr,sky,skyChapter=-1,particles=[],attained
  const chapter=()=>level<0?seed%5:Math.floor(level/6)
  function start(index,restore=false){
    level=index;seed=index<0?Math.floor(Math.random()*65535):0
    log=restore?history:'';n=log.length;score=log.split('1').length-1
    streak=log.length-log.lastIndexOf('0')-1
    hearts=3;newRecord=false;tries=0
    if(level>=0){home=level;history=log;store()}
    s=segment(level,n,seed)
    clock=0;time=0;overlay='';prior=''
    initOrbit();updateMeter();resize();hidePanel()
  }
  const brake=1.8
  let held=null,fuel=brake
  function initOrbit(){
    held=null;fuel=brake
    phase='orbit';age=0;attained=false;particles=[]
    u=s.ideal-s.dir*(s.first&&tries===0?.11:.82)
    plan=predict(s,u,time)
  }
  function updateMeter(){
    const track=$('track'),c=track.getContext('2d'),endless=level===-1
    const slots=endless?3:routes[level].length
    const w=slots*(innerWidth<400?21:27)
    track.width=w*3;track.height=78;track.style.width=w+'px';c.scale(3,3)
    set($('route'),endless?'∞  '+n:t('route',String(level+1).padStart(2,'0')))
    set($('count'),endless?'★ '+score:n+' / '+slots)
    for(let i=0;i<slots;i++){
      const x=(i+.5)*w/slots
      if(endless){
        c.save();c.translate(x,13);c.fillStyle=i<hearts?'#e58067':'#f9ebda';c.strokeStyle='#995d47'
        const p=new Path2D('M0 8C-19 -4 -5 -13 0 -5 C6 -13 18 -4 0 8')
        c.fill(p);c.stroke(p);c.restore()
      }else if(log[i]==='0'){
        c.beginPath();c.arc(x,13,7.5,0,tau);c.fillStyle='#cde4ca';c.fill();c.strokeStyle='#436956';c.stroke()
        c.stroke(new Path2D('M'+(x-4)+' 13l3 3 5 -6'))
      }else Ink.star(c,x,13,18,0,log[i]==='1')
    }
  }
  function resize(){
    const rect=canvas.getBoundingClientRect()
    W=rect.width;H=rect.height;dpr=min(2,devicePixelRatio||1)
    if(W<1||H<1)return
    const w=Math.round(W*dpr),h=Math.round(H*dpr)
    if(canvas.width!==w||canvas.height!==h||skyChapter!==chapter()){
      canvas.width=w;canvas.height=h;skyChapter=chapter()
      sky=paintSky(W,H,dpr,skyChapter)
    }
    draw()
  }
  function launch(){
    if(overlay||phase!=='orbit')return
    held=null;enableAudio();flight=plan;phase='flight';age=0
    note(330,0,.12);note(494,.055,.14)
    draw()
  }
  function burst(pos,gold,amount=12){
    if(reduced.matches)return
    for(let j=0;j<amount;j++){
      const a=tau*j/amount,r=50+Math.random()*115
      particles.push({...pos,vx:r*cos(a),vy:r*sin(a),life:.45+Math.random()*.3,gold})
    }
  }
  function arrive(){
    landing=target(s,time)
    const pt=flight.at(flight.distance)
    age=0
    if(!flight.hit){
      phase='miss';streak=0;tries++;burst(pt,false)
      if(level<0){hearts--;updateMeter()}
      note(247);note(165,.09);return
    }
    n++;log+=flight.pick?'1':'0';streak=flight.pick?streak+1:0
    if(flight.pick)score++
    if(level<0&&streak>0&&streak%5===0)hearts=min(3,hearts+1)
    updateMeter();burst(pt,true,17)
    phase='travel';note(587);note(880,.1,.26)
    if(level<0){
      if(n>record)readStars()
      if(n>record){record=n;newRecord=true;store()}
    }else{
      if(n===routes[level].length){
        readStars()
        phase='win';best[level]=max(score,best[level]);history=''
        home=min(routes.length-1,level+1)
        store()
        ;[659,784,988,1175].forEach((f,j)=>note(f,.16+j*.105,.36))
        return
      }
      history=log;store()
    }
    next=segment(level,n,seed)
  }
  const pan=.54
  function entry(){
    // Settle onto the new ellipse in screen space, including the small
    // change of camera bearing as the next planet comes into view.
    const edge=flight.edge+frame(s).turn-frame(next).turn
    const local=rot(cos(edge),sin(edge),-next.axis)
    const angle=Math.atan2(local.y/next.b,local.x/next.a)+next.dir*.34
    const toAim=diff((next.ideal-angle)*next.dir)
    return toAim>-.32&&toAim<.42?next.ideal-next.dir*.52:angle
  }
  function step(dt){
    age+=dt;clock+=dt
    for(const p of particles){p.life-=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*85}
    particles=particles.filter(p=>p.life>0)
    if(phase==='orbit'){
      time+=dt
      let pace=Sky.pace(s,u,level<0?0:tries)
      if(s.first&&age<1.4&&tries===0)pace=.085
      // The receiver keeps drifting and its red arc keeps rotating.
      const spent=held==null?0:min(dt,fuel)
      fuel-=spent
      u+=(dt-spent)*pace*s.speed*s.dir
      plan=predict(s,u,time)
    }else if(phase==='flight'){
      const d=min(age*velocity,flight.distance)
      time+=min(dt,flight.distance/velocity-age+dt)
      if(!attained&&flight.pick&&d>=flight.collect){
        attained=true;burst(s.star,true);note(784,0,.24);note(1047,.06,.22)
      }
      if(d>=flight.distance)arrive()
    }else if(phase==='miss'&&age>.61){
      if(hearts===0)panel('result')
      else initOrbit()
    }else if(phase==='win'&&age>.86)panel('result')
    else if(phase==='travel'&&age>=pan){
      const startAngle=entry()
      s=next;tries=0;time=0;initOrbit()
      u=startAngle
      plan=predict(s,u,time)
    }
  }
  function feedback(){
    let status='wait',message=''
    if(phase==='orbit'){
      status=plan.blocked?'blocked':plan.pick?'star':plan.hit?'hit':'wait'
      if(held!=null)message=t('release',fuel.toFixed(1))
      else if(s.first&&age<1.4)message=t('aim')
      else if(s.gate&&age<3.5)message=t('gate')
      else if(s.drift&&age<3.5)message=t('drift')
      else if(fuel>0)message=t('anchor')
    }else if(phase==='miss')status=flight.blocked?'blocked':'missed'
    else if(phase==='flight')status='flying'
    else status=streak>1?'combo':'caught'
    const button=$('launch')
    if(button.dataset.aim!==status){
      button.dataset.aim=status
      button.querySelector('use').setAttribute('href',status==='star'||status==='hit'?'#tap':'#go')
    }
    set(button.querySelector('span'),t(status,streak))
    set($('note'),message)
  }
  // Rotate the view, never the orbital mechanics, on a phone.
  function frame(st){
    const short=innerHeight<=530,vertical=W<H
    const basis=vertical?-1.28:W/H>2?-.13:-.245
    const turn=basis-st.angle*(W/H>2?.7:vertical?.61:.48)
    const off=rot(st.dist,0,turn+st.angle)
    const top=short&&W>490?2:30,bottom=short?47:78
    const zoom=min(W/(Math.abs(off.x)+326),(H-top-bottom)/(Math.abs(off.y)+326),2.05)
    return {turn,zoom,x:(W-off.x*zoom)/2,y:(H+top-bottom-off.y*zoom)/2}
  }
  function line(pts,color,width,dash=[]){
    ctx.beginPath();ctx.setLineDash(dash)
    for(const p of pts)ctx.lineTo(p.x,p.y)
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([])
  }
  function ring(q,r,color,width,fill,a=0,b=tau){
    ctx.beginPath();ctx.arc(q.x,q.y,r,a,b)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
  }
  const brown='#836348',gold='#d28329',green='#41856d',red='#c45641'
  function course(st,turn){
    ctx.save()
    ctx.beginPath();ctx.ellipse(0,0,st.a,st.b,st.axis,0,tau)
    ctx.strokeStyle='#957d60';ctx.lineWidth=1.65;ctx.setLineDash([6,7]);ctx.stroke();ctx.setLineDash([])
    for(let j of [1.16,3.26,5.35]){
      const p=orbit(st,st.ideal+st.dir*j)
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.heading)
      ctx.strokeStyle=brown;ctx.lineWidth=2.2;ctx.stroke(new Path2D('M-4 -5L3 0L-4 5'));ctx.restore()
    }
    ctx.restore()
  }
  function receiver(st,q,tm,mode){
    const color=mode==='star'?gold:green
    const live=mode==='star'||mode==='hit'
    if(st.drift){
      const tail=rot(st.dist,-40,st.angle),end=rot(st.dist,40,st.angle)
      line([tail,end],'#809e88',2,[3,4])
    }
    ring(q,st.radius,color,0,live?'#9cceb535':'#a5cfbf20')
    ctx.setLineDash([9,6])
    ring(q,st.radius,color,live?2.8:2)
    ctx.setLineDash([])
    ring(q,st.radius-6,'#74a38855',1.25)
    if(live)ring(q,st.radius+5+2*sin(clock*6),'#dca65369',1.6)
    if(st.gate){
      const a=barrier(st,tm)
      ring(q,st.radius,'#974937',12,null,a-.67,a+.67)
      ring(q,st.radius,'#e3775d',9,null,a-.67,a+.67)
      for(let j=-4;j<=4;j++){
        const z=a+j*.147
        line([4,-4].map(k=>({x:q.x+(st.radius+k)*cos(z+k*.007),y:q.y+(st.radius+k)*sin(z+k*.007)})),'#ffe4be',2.1)
      }
    }
  }
  function guide(p,dist){
    const color=p.blocked?red:p.pick?gold:p.hit?green:brown
    const end=p.hit||p.blocked?p.distance:min(185,dist)
    const q=p.at(end)
    line([p.at(22),q],'#fff7e4c7',5.5)
    line([p.at(22),q],color,p.hit?3.8:2.7,[6,8])
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(p.heading)
    ctx.strokeStyle=color;ctx.lineWidth=3
    if(p.blocked)ctx.stroke(new Path2D('M-7 -7L7 7M-7 7L7 -7'))
    else if(p.hit){
      ring({x:0,y:0},8,color,2.7,'#fff9e6')
      ring({x:0,y:0},3,color,0,color)
    }else ctx.stroke(new Path2D('M-9 -6L0 0L-9 6'))
    ctx.restore()
  }
  function drawStar(st,turn,on){
    const q=st.star, pulse=reduced.matches?0:sin(clock*5)
    if(on){
      ring(q,27+pulse*1.8,'#efb54c',1.6,'#ffe78a7a')
      for(let i=0;i<8;i++){
        const a=tau*i/8+clock*.18
        line([32,37+pulse*3].map(r=>({x:q.x+cos(a)*r,y:q.y+sin(a)*r})),'#db8b2f',2.2)
      }
    }
    Ink.star(ctx,q.x,q.y,on?43:34+pulse*2,-turn-.14)
  }
  function draw(){
    if(!sky||!s)return
    feedback()
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(sky,0,0)
    ctx.scale(dpr,dpr);ctx.lineJoin=ctx.lineCap='round'
    const a=frame(s),moving=phase==='travel',k=moving?ease(min(age/pan,1)):0
    const b=moving?frame(next):a
    const q=moving||phase==='win'?landing:target(s,time)
    const zoom=mix(a.zoom,b.zoom,k),shift=rot(q.x,q.y,a.turn)
    const x=mix(a.x+shift.x*a.zoom,b.x,k),y=mix(a.y+shift.y*a.zoom,b.y,k)
    ctx.save()
    ctx.translate(x,y);ctx.scale(zoom,zoom);ctx.rotate(a.turn);ctx.translate(-q.x,-q.y)
    ctx.globalAlpha=1-k
    course(s,a.turn)
    if(phase!=='win')receiver(s,q,time,$('launch').dataset.aim)
    ctx.save();ctx.rotate(-a.turn);Ink.world(ctx,s.startId,0,0,s.ellipse?56:66,clock,false,1);ctx.restore()
    if(phase==='orbit')guide(plan,s.dist)
    if(!attained)drawStar(s,a.turn,phase==='orbit'&&plan.pick)
    ctx.globalAlpha=1
    for(const p of particles){
      ctx.globalAlpha=min(1,p.life*3)
      Ink.glitter(ctx,p.x,p.y,.92*min(1,p.life*4),p.gold?'#ffda61':'#f6a584',p.gold?'#9b622c':red)
    }
    ctx.globalAlpha=1
    ctx.translate(q.x,q.y);ctx.rotate(-a.turn)
    if(moving){
      ctx.save();ctx.rotate(b.turn);ctx.globalAlpha=k
      course(next,b.turn)
      const dest=target(next,0)
      receiver(next,dest,0,'wait')
      ctx.save();ctx.translate(dest.x,dest.y);ctx.rotate(-b.turn);Ink.world(ctx,next.endId,0,0,64,clock,false,-1);ctx.restore()
      drawStar(next,b.turn,false);ctx.restore()
    }
    Ink.world(ctx,s.endId,0,0,mix(64,next?.ellipse?56:66,k)*(1+sin(PI*k)*.075),clock,moving||phase==='win',-1)
    ctx.rotate(a.turn);ctx.translate(-q.x,-q.y)
    let pilot=plan,heading=plan.heading
    if(phase==='orbit'){
      const path=[]
      for(let i=0;i<20;i++)path.push(orbit(s,u-s.dir*(.85-i*.032)))
      for(let i=1;i<path.length;i++){
        ctx.globalAlpha=.035*i;line([path[i-1],path[i]],'#ef9755',1+i*.4)
      }
      ctx.globalAlpha=1
    }else{
      const d=phase==='flight'?min(flight.distance,age*velocity):flight.distance
      pilot=flight.at(d)
      if(moving||phase==='win'){
        const end=moving?orbit(next,entry()):null
        const angle=moving?flight.edge+k*diff(Math.atan2(end.y,end.x)+b.turn-a.turn-flight.edge):flight.edge+age*.85
        const r=moving?mix(s.radius,hypot(end.x,end.y),k):s.radius
        pilot={x:q.x+cos(angle)*r,y:q.y+sin(angle)*r}
        const finalHeading=moving?end.heading+b.turn-a.turn:angle+PI/2
        heading+=diff(finalHeading-heading)*min(age*4,1)
      }
      if(phase==='miss')ctx.globalAlpha=max(0,1-2*age)
      if(phase==='flight'||phase==='miss'){
        line([flight.at(max(0,d-134)),pilot],'#f5a44765',9)
        line([flight.at(max(0,d-116)),pilot],'#ffcf68',3.2,[8,8])
      }
    }
    if(phase==='orbit'&&held!=null&&fuel>0)ring(pilot,39,'#23707a',5,null,0,tau*fuel/brake)
    Ink.ship(ctx,pilot.x,pilot.y,heading,54,clock,phase==='flight')
    ctx.restore()
  }
  function hidePanel(){
    overlay='';prior='';$('shade').hidden=true;$('launch').inert=false
    if(originFocus?.matches("a,button"))$("launch").focus({preventScroll:true})
    originFocus=null;lastFrame=performance.now();schedule()
  }
  function close(){
    if(overlay==='result')return
    if(prior){const view=prior;prior='';panel(view)}
    else hidePanel()
  }
  function panel(view){
    held=null
    if(!overlay)originFocus=document.activeElement
    overlay=view
    $('shade').hidden=false;$('launch').inert=true
    const info=$('info'),actions=$('actions'),result=view==='result',map=view==='atlas'
    info.replaceChildren();actions.replaceChildren()
    $('close').hidden=result
    const endless=level===-1
    const status=endless?(newRecord?'fresh':'lost'):level===routes.length-1?'finish':score===n?'full':'clear'
    set($('heading'),t(result?status:view))
    function button(key,handler,primary=false){
      const btn=document.createElement('button')
      set(btn,t(key));if(primary)btn.className='primary'
      btn.onclick=handler;actions.append(btn)
    }
    function line(str,guide=false){
      const p=document.createElement('p');set(p,str);if(guide)p.className='guide';info.append(p)
    }
    const atlas=()=>{prior=view;panel('atlas')}
    if(map){
      readStars()
      line('★ '+best.reduce((a,b)=>a+max(0,b),0)+' / '+routes.join('').length+'　 ∞ '+t('best')+' '+record)
      const grid=document.createElement('div');grid.id='levels'
      routes.forEach((r,i)=>{
        const cell=document.createElement('button')
        set(cell,''+(i+1));cell.disabled=!window.BooplandFeed && i>unlocked()
        if(level===i)cell.setAttribute('aria-current','true')
        if(best[i]>=0){
          cell.className='done'+(best[i]===r.length?' perfect':'')
          const small=document.createElement('small');set(small,'★'+best[i]+'/'+r.length);cell.append(small)
        }
        cell.setAttribute('aria-label',t('route',i+1)+(best[i]>=0?' ★ '+best[i]+' / '+r.length:''))
        cell.onclick=()=>start(i,i===home);grid.append(cell)
      })
      info.append(grid)
      button('endless',()=>start(-1),true)
      line(t('extra'))
    }else if(result){
      const card=document.createElement('canvas')
      card.width=900;card.height=330;info.append(card)
      const c=card.getContext('2d');c.scale(3,3)
      Ink.world(c,s.endId,150,53,39,2,true)
      Ink.ship(c,215,43,-1.09,42,0,true)
      Ink.glitter(c,89,50,.98);Ink.glitter(c,103,24,.68);Ink.glitter(c,188,83,.68)
      if(endless){
        line(t('hops')+' '+n+'　 ★ '+score+'　 '+t('best')+' '+record)
        button('retry',()=>start(-1),true)
        button('backRoute',()=>start(home,true))
      }else{
        line(t('route',level+1)+'　 ★ '+score+' / '+n+'　 '+t('best')+' '+best[level])
        if(level<routes.length-1)button('next',()=>start(level+1),true)
        else button('endless',()=>start(-1),true)
        button('retry',()=>start(level))
      }
      button('atlas',atlas)
    }else{
      line(t('how'),true);line(t('tips'),true);line(t('anchor')+' · F',true)
      if(endless)line(t('extra'),true)
      button('resume',hidePanel,true)
      button('retry',()=>start(level))
      button('atlas',atlas)
      button(sound?'mute':'sound',()=>{
        sound=!sound;store('sound');enableAudio();note(660);panel('pause')
      })
      if(endless)button('backRoute',()=>start(home,true))
    }
    $('shade').querySelector('section').scrollTop=0
    ;(result?actions.firstChild:$('close')).focus({preventScroll:true})
  }
  $('close').onclick=close
  $('atlas').onclick=()=>{
    if(overlay==='atlas')close()
    else{prior=overlay;panel('atlas')}
  }
  $('pause').onclick=()=>{
    if(overlay)close()
    else panel('pause')
  }
  $('shade').addEventListener('click',e=>{if(e.target===$('shade'))close()})
  for(const el of [canvas,$('launch')]){
    el.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||overlay)return
      e.preventDefault()
      document.activeElement.blur()
      if(el===canvas||phase!=='orbit'||!fuel)launch()
      else{el.setPointerCapture(e.pointerId);held=e.pointerId;draw()}
    })
  }
  const fire=id=>{if(held===id)launch()}
  $('launch').addEventListener('pointerup',e=>fire(e.pointerId))
  for(const type of ['lostpointercapture','pointercancel'])$('launch').addEventListener(type,e=>{
    if(held===e.pointerId)held=null
  })
  window.addEventListener('blur',()=>held=null)
  window.addEventListener('keyup',e=>fire(e.code))
  $('launch').onclick=e=>{if(!e.detail)launch()}
  window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.repeat)return
    if(e.code==='KeyF'&&!overlay&&phase==='orbit'){held=e.code;e.preventDefault();return}
    if(e.code==='Escape'||e.code==='KeyP'){
      if(overlay)close()
      else panel('pause')
    }else if(!overlay&&(e.code==='Space'||e.code==='Enter')&&!e.target.closest('a,button')){
      e.preventDefault();launch()
    }
  })
  window.addEventListener('boopland:languagechange',()=>{
    updateMeter();feedback();if(overlay)panel(overlay)
  })
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      if(!overlay)panel('pause')
      audio?.suspend().catch(()=>{})
    }else{lastFrame=performance.now();schedule();audio?.resume().catch(()=>{})}
  })
  let scheduled=false
function schedule(){
  if(scheduled||overlay||document.hidden)return
  scheduled=true;requestAnimationFrame(loop)
}
function loop(now){
  scheduled=false
    const dt=min(.05,max(0,(now-lastFrame)/1000))
    lastFrame=now
    if(!overlay&&!document.hidden){step(dt);draw()}
    schedule()
}
start(home,true)
  new ResizeObserver(()=>{resize();updateMeter()}).observe(canvas)
})()
