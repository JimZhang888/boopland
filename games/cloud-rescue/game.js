(()=>{
'use strict'
const $=id=>document.getElementById(id), {levels,clamp,home,accel,point,shot}=Flight
const field=$('field'),ctx=field.getContext('2d'),main=document.querySelector('main')
const t=(key,n)=>BooplandI18n.t('cloud-rescue.'+key,{n})
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const key='boopland.cloud-rescue.v1'
if(!window.BooplandProgress)return
const storage=window.BooplandFeed?.storage ?? window.BooplandProgress()
let data
try{data=JSON.parse(storage.getItem(key))}catch{}
const scores=levels.map(()=>null),ringScores=Flight.loops.map(()=>null)
let browsingRings=false,lastBase=Number.isInteger(data?.last)?data.last:0
function records(){return level.ring?ringScores:scores}
if(data?.scores)mergeProgress(JSON.stringify(data))
function unlocked(){
  const i=scores.indexOf(null)
  return i<0?levels.length-1:i
}
let sound=data?.sound!==false, audio
function mergeProgress(value){
  let other
  try{other=JSON.parse(value)}catch{return}
  for(const [book,rows] of [[scores,other?.scores],[ringScores,other?.rings]]){
    if(!Array.isArray(rows))continue
    book.forEach((old,i)=>{
    const row=rows[i]
    if(!row||![1,2,3].includes(row.stars)||!Number.isInteger(row.best)||row.best<=0)return
    book[i]={stars:Math.max(old?.stars||0,row.stars),best:Math.min(old?.best??Infinity,row.best)}
    })
  }
}
if (!window.BooplandFeed) window.addEventListener('storage',e=>{
  if(e.key===key){mergeProgress(e.newValue);if(panel==='levels')modal()}
})
function save(setting){
  try{
    mergeProgress(storage.getItem(key))
    if(!level.ring)lastBase=level.i
    const route=level.ring?level.i:undefined
    storage.setItem(key,JSON.stringify({scores,sound,last:clamp(lastBase,0,unlocked()),rings:ringScores,route}),setting)
  }catch{}
}
function wake(){
  if(!sound||!window.AudioContext)return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{}
}
function ping(freq,to,len=.16,delay=0){
  if(!audio||!sound||document.hidden)return
  const osc=audio.createOscillator(),gain=audio.createGain(),s=audio.currentTime+delay
  osc.frequency.setValueAtTime(freq,s)
  osc.frequency.exponentialRampToValueAtTime(to,s+len*.7)
  gain.gain.setValueAtTime(.0001,s)
  gain.gain.exponentialRampToValueAtTime(.073,s+.012)
  gain.gain.exponentialRampToValueAtTime(.0001,s+len)
  osc.connect(gain).connect(audio.destination);osc.start(s);osc.stop(s+len)
}
let level,animals,coins,clouds,effects,draw,mode,panel,previousPanel,elapsed,done,misses,bounces,won,endWait
let width,height,left,top,sx,sy,unit,dpr,feet,clock=0,lastFrame=0,notice='',noticeUntil=0
function begin(index,rings=!!level?.ring){
  level=(rings?Flight.loops:levels)[index]
  animals=level.drops.map(([x,start,kind],i)=>({x,y:110,start,kind,i,vy:100,state:start?'waiting':'fall'}))
  coins=Flight.gold(level)
  effects=[];clouds=[];draw=null;mode='ready';panel=null
  done=misses=bounces=elapsed=0;won=false;notice='';endWait=0
  refresh();background();save();schedule()
}
const collected=()=>coins.filter(c=>c.got).length
function announce(message,time=1.5){
  notice=message;noticeUntil=clock+time;hint()
}
function hint(){
  let id='aim'
  if(mode==='ready'){
    const i=level.i
    id=i<2?'guide':i<4?'tilt':i>=19&&level.gold.some(g=>g[3])?'bank':i>=18?'pair':level.wind?'gust':level.motion?'move':'aim'
  }else if(mode==='playing'){
    id=animals.some(a=>a.state==='fall'&&a.failed)?'retry':level.motion?'move':level.wind?'gust':''
  }else id=''
  if(level.ring&&(mode==='ready'||mode==='playing'&&!animals[0].hit))id=level.i>=8?'ringBank':'ringGuide'
  const message=notice||(id?t(id):'')
  if($('hint').textContent!==message)$('hint').textContent=message
}
function refresh(){
  $('stage').textContent=(level.ring?'◎':'')+String(level.i+1).padStart(2,'0')
  $('saved').textContent=done+'/'+animals.length
  $('picked').textContent=collected()+'/'+coins.length
  $('sound').title=$('sound').ariaLabel=t(sound?'off':'on')
  $('waves').style.display=sound?'':'none';$('muted').style.display=sound?'none':''
  hint();modal()
}
function show(name){
  if(name==='levels'){previousPanel=panel;browsingRings=!!level.ring}
  panel=name;draw=null;modal()
}
function close(){
  panel=panel==='levels'?previousPanel:null
  lastFrame=performance.now();schedule()
  modal()
}
function node(tag,content,cls,parent=$('content')){
  const el=document.createElement(tag)
  if(content!=null)el.textContent=content
  if(cls)el.className=cls
  parent.append(el);return el
}
function button(label,action,cls){
  const el=node('button',t(label),cls,document.querySelector('footer'))
  el.onclick=()=>{wake();action()}
  return el
}
function stars(n,cls){
  const el=node('div','★'.repeat(n),cls)
  node('span','★'.repeat(3-n),'dim',el)
}
function modal(){
  const veil=$('veil')
  main.classList.toggle('open',!!panel);veil.hidden=!panel
  field.inert=!!panel
  for(const id of ['right','map'])$(id).inert=!!panel
  if(!panel)return
  $('content').replaceChildren();document.querySelector('footer').replaceChildren()
  const final=level.i===records().length-1
  $('heading').textContent=t(panel==='levels'&&browsingRings?'ringTitle':panel==='clear'&&final?'all':panel)
  const retry=()=>begin(level.i)
  if(panel==='levels'){
    const progress=browsingRings?ringScores:scores
    const n=progress.reduce((a,v)=>a+(v?.stars||0),0)
    node('b',browsingRings?'★ '+n+' / 36':t('total',n))
    const grid=node('div',null,'grid')
    const pages=browsingRings?Flight.loops:levels
    pages.forEach((l,i)=>{
      const el=node('button',i+1,l===level?'active':'',grid)
      el.disabled=!browsingRings&&!window.BooplandFeed && i>unlocked()
      const count=progress[i]?.stars||0
      const mini=node('span','★'.repeat(count),'mini',el)
      node('span','★'.repeat(3-count),'dim',mini)
      el.onclick=()=>begin(i,browsingRings)
    })
    button(browsingRings?'levels':'ringTitle',()=>{browsingRings=!browsingRings;modal()},'ringBook')
    button('resume',close,'primary')
  }else if(panel==='pause'){
    if(level.ring)node('p',t('ringGuide'))
    node('p',t('tilt'));node('p',t('aim'));node('p',t('extra'))
    if(level.motion)node('p',t('move'))
    if(level.wind)node('p',t('gust'))
    button(sound?'off':'on',toggleSound)
    button('again',retry);button('resume',close,'primary')
  }else{
    const pic=node('canvas')
    pic.width=420;pic.height=264
    const c=pic.getContext('2d')
    Art(c,'cushion',210,204,1.6,-.06)
    Art(c,'animal:'+animals[0].kind+':'+Number(won)+':0',215,117,2.3,.08)
    if(won){
      Art(c,'heart',297,42,2,.17)
      stars(earned(),'stars')
      for(const [name,ok,stat] of [
        ['rescue',true,done+' / '+animals.length],
        ['clean',clean(),clean()?'✓':'–'],
        ['collect',collected()===coins.length,collected()+' / '+coins.length]]){
        const row=node('div',null,'row')
        node('span','★',ok?'gold':'gold dim',row)
        node('span',t(name),null,row);node('b',stat,null,row)
      }
      node('small',t('best',records()[level.i].best))
      button('again',retry)
      if(!final)button('next',()=>begin(level.i+1),'primary')
      else button('levels',()=>show('levels'),'primary')
    }else{
      node('p',t('extra'));node('p',t('tilt'))
      button('levels',()=>show('levels'));button('again',retry,'primary')
    }
  }
  const card=veil.querySelector('article')
  card.scrollTop=0
  card.querySelector('.primary').focus({preventScroll:true})
}
const clean=()=>!misses&&bounces===animals.length
const earned=()=>1+Number(clean())+Number(collected()===coins.length)
function toggleSound(){
  sound=!sound
  if(sound){wake();ping(523,659)}
  else audio?.suspend().catch(()=>{})
  save('sound');refresh()
}
$('sound').onclick=toggleSound
$('map').onclick=()=>show('levels')
$('pause').onclick=()=>show('pause')
$('reset').onclick=()=>begin(level.i)
window.addEventListener('boopland:languagechange',()=>{notice='';refresh()})
function pause(){
  if(!panel&&mode==='playing')show('pause')
  draw=null
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){pause();audio?.suspend().catch(()=>{})}
  else {lastFrame=performance.now();schedule()}
})
window.addEventListener('pagehide',pause)
window.addEventListener('keydown',e=>{
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
  if(e.key==='Escape'){
    if(!panel)show('pause')
    else if(panel==='pause'||panel==='levels')close()
  }
  if(!panel&&e.key.toLowerCase()==='r')begin(level.i)
})
function pointer(e){
  const rect=field.getBoundingClientRect()
  return {x:clamp((e.clientX-rect.left-left)/sx,-70,670),y:clamp((e.clientY-rect.top-top)/sy,0,605)}
}
// Keep quick strokes inside the canvas from starting a browser fling.
field.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
field.onpointerdown=e=>{
  if(draw||panel||mode==='end'||e.button!==0)return
  wake();field.setPointerCapture(e.pointerId)
  const start=pointer(e)
  draw={id:e.pointerId,start,end:start};schedule()
  notice='';hint()
}
field.onpointermove=e=>{
  if(draw?.id===e.pointerId)draw.end=pointer(e)
}
function makeCloud(){
  const {start:a,end:b}=draw,dx=b.x-a.x,dy=b.y-a.y
  if(Math.hypot(dx*sx,dy*sy)<8)return null
  const slope=clamp(dy/(dx||.01),-1.1,1.1)
  const half=clamp(Math.abs(dx)/2,50,108)
  const x=clamp((a.x+b.x)/2,12,588),y=clamp((a.y+b.y)/2,24,592)
  return {x,y,half,slope}
}
field.onpointerup=e=>{
  if(draw?.id!==e.pointerId)return
  draw.end=pointer(e)
  const cloud=makeCloud()
  draw=null
  if(!cloud){announce(t('tapped'));return}
  mode='playing';notice='';hint()
  clouds=clouds.filter(c=>Math.abs(c.x-cloud.x)>58||Math.abs(c.y-cloud.y)>64)
  clouds.push(cloud)
  if(clouds.length>3)clouds.shift()
  ping(400,620,.09)
}
field.onlostpointercapture=field.onpointercancel=e=>{if(draw?.id===e.pointerId)draw=null}
field.oncontextmenu=e=>e.preventDefault()
function meet(a,c){
  if(Math.abs(a.x-c.x)>c.half+15)return null
  const y=c.y+c.slope*clamp(a.x-c.x,-c.half,c.half)-feet
  if(y<a.y-30||y>607)return null
  const g=accel(level)
  const wait=(Math.sqrt(a.vy*a.vy+2*g*Math.max(0,y-a.y))-a.vy)/g
  return {y,wait:wait+Math.max(0,a.start-elapsed)}
}
function launch(a,c,m){
  const f=shot(level,a.x,m.y,c.slope)
  // Small opening assist, with the same result for preview and collision.
  if(!level.ring&&level.i<2&&Math.abs(point(level,f,1).x-level.x)<100&&Math.abs(f.dx)<415)f.dx=level.x-a.x
  return f
}
function burst(x,y,type,count){
  for(let i=0;i<(reduced?1:count);i++){
    const angle=i*2.4,spd=50+21*(i%5)
    effects.push({x,y,type,vx:Math.cos(angle)*spd,vy:Math.sin(angle)*spd-85,age:0})
  }
}
function finish(success){
  won=success;mode='end';endWait=.72;draw=null;notice='';hint()
  if(success){
    const prev=records()[level.i]
    records()[level.i]={best:Math.min(prev?.best??Infinity,bounces),stars:Math.max(prev?.stars||0,earned())}
    save()
    ;[523,659,784,1046].forEach((f,i)=>ping(f,f,.28,i*.11))
  }
}
function tick(dt){
  elapsed+=dt
  const l=level
  for(const a of animals){
    if(a.state==='safe')continue
    if(a.state==='waiting'){
      if(elapsed<a.start)continue
      a.state='fall'
    }
    if(a.state==='fall'){
      let best
      for(const c of clouds){
        const m=meet(a,c)
        if(m&&m.wait<=dt&&(!best||m.y<best.m.y))best={m,c}
      }
      if(best){
        const {m,c}=best
        a.f=launch(a,c,m);a.y=m.y;a.state='fly';a.age=0;bounces++
        clouds.splice(clouds.indexOf(c),1)
        effects.push({type:'puff',...c,age:0})
        burst(a.x,a.y+feet,'pufflet',9)
        ping(240,810,.21);hint()
      }else{
        a.y+=a.vy*dt+.5*accel(l)*dt*dt;a.vy+=accel(l)*dt
        if(a.y>640){
          misses++;ping(360,150,.29)
          if(misses>=3){finish(false);break}
          a.hit=false;a.x=l.drops[a.i][0];a.y=110;a.vy=100;a.start=elapsed+.45;a.state='waiting'
          announce(t('lost',3-misses))
        }
      }
    }else if(a.state==='fly'){
      a.age+=dt
      const progress=Math.min(1,a.age/a.f.duration)
      const pos=point(l,a.f,progress)
      a.x=pos.x;a.y=pos.y
      if(l.ring&&a.f.kick&&!a.hit&&progress>=a.f.enter){
        a.hit=true;burst(a.x,a.y,'glint',6);hint()
      }
      for(const coin of coins){
        if(!coin.got&&Math.hypot((coin.x-a.x)*sx,(coin.y-a.y)*sy)<unit*44){
          coin.got=true;burst(coin.x,coin.y,'glint',7);ping(927,1160);refresh()
        }
      }
      if(progress===1){
        if((!l.ring||a.hit)&&Math.abs(a.x-home(l,elapsed))<=tolerance()){
          done++;a.state='safe';burst(a.x,a.y,'heart',5);ping(784,932)
          refresh()
          if(done===animals.length){finish(true);break}
        }else{
          a.state='fall';a.vy=166;a.failed=true
          hint()
        }
      }
    }
  }
}
function tolerance(){return level.ring?56:level.i<3?79:level.i<7?67:58}

const X=x=>left+x*sx,Y=y=>top+y*sy
function size(){
  const rect=field.getBoundingClientRect()
  width=rect.width;height=rect.height
  dpr=Math.min(2,devicePixelRatio||1)
  const header=document.querySelector('header').getBoundingClientRect()
  top=header.bottom+3-rect.top
  sy=(height-top-6)/600
  sx=Math.min(width/600,sy*1.64)
  left=(width-600*sx)/2
  unit=Math.min(sx*1.15,sy*1.15,Math.sqrt(sx*sy)*1.03)
  feet=unit*35/sy
  for(const id of ['sky','field']){
    const canvas=$(id)
    canvas.width=width*dpr;canvas.height=height*dpr
    const g=canvas.getContext('2d')
    g.setTransform(dpr,0,0,dpr,0,0)
    g.lineJoin=g.lineCap='round'
  }
  const paper=$('paper')
  paper.width=width;paper.height=height
  const pc=paper.getContext('2d')
  const grain=pc.createImageData(width,height)
  for(let i=0;i<grain.data.length;i+=4){
    const v=100+Math.random()*155
    grain.data[i]=v;grain.data[i+1]=v;grain.data[i+2]=v;grain.data[i+3]=180
  }
  pc.putImageData(grain,0,0)
  pc.strokeStyle='#8757346b';pc.lineWidth=.7
  for(let i=0;i<width*height/100;i++){
    const x=Math.random()*width,y=Math.random()*height
    pc.beginPath();pc.moveTo(x,y);pc.lineTo(x+Math.random()*5,y+Math.random()*2-1);pc.stroke()
  }
  draw=null
  if(level)background()
}
function background(){
  const c=$('sky').getContext('2d'),z=level.zone
  const grad=c.createLinearGradient(0,0,0,height)
  grad.addColorStop(0,['#c6e2e5','#ffdeb6','#bbd9df','#dacfe0'][z])
  grad.addColorStop(.55,['#f1f2df','#fff1d8','#edf3e7','#ffe0c6'][z])
  grad.addColorStop(1,'#ffe6bc');c.fillStyle=grad;c.fillRect(0,0,width,height)
  const u=Math.min(height/710,width/510)
  function hill(x,y,s,fill,line,draw){
    c.save();c.translate(x,y);c.scale(s,s)
    const path=new Path2D(draw)
    c.fillStyle=fill;c.fill(path)
    if(line){c.strokeStyle=line;c.lineWidth=1;c.stroke(path)}
    c.restore()
  }
  const sunX=width*(z%2?.21:.8),sunY=Y(82)
  c.save();c.translate(sunX,sunY);c.scale(u,u)
  c.fillStyle='#ffd477';c.strokeStyle='#d6a450';c.lineWidth=1.35
  c.beginPath();c.arc(0,0,39,0,Math.PI*2);c.fill();c.stroke()
  for(let i=0;i<13;i++){
    c.rotate(.483);c.beginPath();c.moveTo(-1,48);c.lineTo(0,55+i%3*4);c.stroke()
  }
  c.restore()
  const puff='M-92 3 Q-97 -4 -76 -5 C-72 -20 -53 -27 -40 -20 C-34 -54 20 -63 33 -24 Q58 -34 69 -9 Q94 -10 99 1 Q45 5 -18 4Z'
  for(const [x,y,s] of [[.1,59,.94],[.87,110,.83],[.5,37,.42],[.0,271,1.37],[.99,361,1.08],[.35,379,.45]]){
    hill(x*width,Y(y),u*s,'#fffdf3bb','#a19e842e',puff)
  }
  for(let i=0;i<3;i++){
    hill(width*.52+u*i*32,Y(85)+u*(i===1?-15:0),u*(1-i*.19),'transparent','#61796f','M-10 0 Q-2 -1 0 6 Q3 -1 11 -2')
  }
  const peaks='M-300 180 Q-270 -18 -186 10 C-149 -36 -102 33 -74 28 Q-23 -57 12 -26 Q62 -98 129 19 Q177 -22 285 171 L285 360 H-300Z'
  for(let n=0;n<2;n++){
    for(let x=-80*u;x<width+200*u;x+=350*u){
      hill(x,Y(487+n*45)+Math.sin(x)*22*u,u*(1+n*.1),n?'#a2bbaa':'#c7d3bb','#82907845',peaks)
    }
  }
  // One continuous silhouette per layer keeps the outlines seamless.
  const bank=['#f9eed6','#fdf6de','#fffaf0']
  for(let i=0;i<3;i++){
    let x=-u*(120+i*32)
    const base=Y(517+i*45)
    const levelAt=x=>base-u*(Math.cos(x/u*.022+4*i)*17+Math.pow(Math.abs(2*x/width-1),4)*70)
    c.beginPath();c.moveTo(x,levelAt(x))
    for(let n=0;x<width;n++){
      const dx=(87+38*Math.cos(n*3.7+i))*u
      const peak=levelAt(x+dx/2)-(32+Math.sin(n*2.7+i)*15)*u
      c.bezierCurveTo(x+.12*dx,peak,x+.84*dx,peak,x+dx,levelAt(x+dx))
      x+=dx
    }
    c.lineTo(x,height+5);c.lineTo(-260*u,height+5)
    c.fillStyle=bank[i];c.fill();c.strokeStyle='#ab865c66';c.lineWidth=u*1.2;c.stroke()
  }
}
function line(points,color,w=2,dash=[]){
  ctx.save();ctx.beginPath()
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.stroke();ctx.restore()
}
function ring(x,y,rx,ry,color,w=2,dash=[]){
  ctx.save();ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash)
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.restore()
}
function dot(x,y,r,color){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fillStyle=color;ctx.fill()
}
function chevron(x,y,r,angle,color,w=2.3){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  line([[-r,-r*.65],[0,0],[-r,r*.65]],color,w)
  ctx.restore()
}
function cloud(c,ghost=false,squash=1){
  const dx=c.half*sx,dy=c.half*c.slope*sy,x=X(c.x),y=Y(c.y)
  const angle=Math.atan2(dy,dx),size=Math.hypot(dx,dy)/98
  if(ghost)ctx.globalAlpha=.68
  Art(ctx,'cushion',x,y,size,angle,unit*squash)
  ctx.globalAlpha=1
  if(ghost){
    const a=[x-dx,y-dy],b=[x+dx,y+dy]
    line([a,b],'#276d72',3.1*unit,[7*unit,7*unit])
    chevron(...b,12*unit,angle,'#276d72',3*unit)
    dot(...a,5*unit,'#276d72')
  }
}
function path(a,c,demo=false){
  const m=meet(a,c)
  if(!m)return false
  const f=launch(a,c,m)
  const target=home(level,elapsed+m.wait+f.duration)
  const end=point(level,f,1)
  const good=(!level.ring||a.hit||f.kick)&&Math.abs(end.x-target)<=tolerance()
  const color=good?'#367973':'#b76643'
  const pos=progress=>{
    const q=point(level,f,progress)
    return [X(q.x),Y(q.y)]
  }
  const lineWidth=2.75*unit
  const y0=Y(a.y)+49*unit,y1=Y(m.y)-12*unit
  if(y1>y0){
    line([[X(a.x),y0],[X(a.x),y1]],'#7b7961',lineWidth*.75,[3*unit,8*unit])
    chevron(X(a.x),y1,10*unit,Math.PI/2,'#7b7961',lineWidth)
  }
  const points=[]
  for(let i=0;i<=75;i++)points.push(pos(i/75))
  line(points,'#fffdf892',lineWidth*2)
  line(points,color,lineWidth,[4*unit,8*unit])
  const [x,y]=pos(.94),[px,py]=pos(.9)
  chevron(x,y,13*unit,Math.atan2(y-py,x-px),color,lineWidth*1.35)
  if(!demo){
    if(level.motion)ring(X(target),Y(level.y),tolerance()*sx,30*unit,'#53695a',2*unit,[4,5])
    ring(X(end.x),Y(end.y),17*unit,17*unit,color,lineWidth)
    if(good)line([[X(end.x)-8*unit,Y(end.y)],[X(end.x)-2*unit,Y(end.y)+6*unit],[X(end.x)+9*unit,Y(end.y)-6*unit]],color,lineWidth)
  }
  return true
}
function breeze(time){
  const dir=Math.sign(level.wind),u=unit
  for(let i=0;i<6;i++){
    const x=X((i*114+time*dir*56+6000)%690-45)
    const y=Y(162+(i%3)*40)
    const pts=[]
    for(let a=0;a<=9;a++)pts.push([x+a*7*dir*u,y+Math.sin(a*.65)*4*u])
    line(pts,'#578e9b99',2*u)
    chevron(...pts[9],8*u,dir>0?.25:Math.PI-.25,'#508694',2*u)
    line([[x+12*dir*u,y+10*u],[x+36*dir*u,y+9*u]],'#578e9b77',1.6*u)
  }
}
function render(){
  const c=ctx,u=unit,l=level,time=reduced?0:clock
  c.clearRect(0,0,width,height)
  const hx=X(home(l,elapsed)),hy=Y(l.y)+feet
  c.globalAlpha=.6
  Art(c,'balloon',width*.088+u*6*Math.sin(time*.35),Y(204)+u*8*Math.sin(time),u*.83,.08*Math.sin(time))
  c.globalAlpha=1
  if(l.wind)breeze(elapsed)
  if(l.motion){
    const low=X(l.x-l.motion[0]),high=X(l.x+l.motion[0]),y=hy+u*75
    line([[low,y],[high,y]],'#856e4b88',2*u,[4*u,7*u])
    for(const [x,r] of [[low,Math.PI],[high,0]])chevron(x,y,10*u,r,'#856e4b',1.6*u)
  }
  const rise=Math.sin(time*2.8)*2*u
  Art(c,'island:'+l.zone,hx,hy+rise,u*1.11)
  for(let i=0;i<4;i++){
    const h=(time*.57+i*.25)%1
    c.globalAlpha=Math.sin(h*Math.PI)*.49
    dot(hx+u*(25+15*h+Math.sin(h*7)*7),hy-u*(98+48*h),u*(4+6*h),'#fffdf8')
  }
  c.globalAlpha=1
  if(done){
    for(const [i,a] of animals.filter(a=>a.state==='safe').entries()){
      const d=(i%2?1:-1)*(33+Math.floor(i/2)*25)
      Art(c,'animal:'+a.kind+':1:0',hx+d*u,hy-14*u+rise,.4*u,.07*Math.sin(time*3+i))
    }
  }
  if(l.ring){
    const active=animals[0].hit
    const x=X(l.ring.x),y=Y(l.ring.y),w=42*sx,d=Math.sign(l.ring.push)
    const accent=active?'#337768':'#b45738'
    ring(x,y,w,15*u,'#fffae1',12*u)
    ring(x,y,w,15*u,accent,7*u)
    ring(x,y,w,15*u,'#ffcb58',3*u,[5*u,6*u])
    for(const k of [1,2]){
      const tip=x+d*(w+(10+12*k)*u)
      chevron(tip,y,14*u,d===1?0:Math.PI,'#fff5dc',8*u)
      chevron(tip,y,14*u,d===1?0:Math.PI,accent,4*u)
    }
  }
  const demo=mode==='ready'&&l.i<(l.ring?1:2)&&!draw
  let example
  if(demo){
    const y=l.gold[0][2]
    example={x:animals[0].x,y:y+feet,half:95,slope:Flight.ideal(l,0,y)}
    path(animals[0],example,true)
    cloud(example,true)
  }
  for(const cl of clouds)cloud(cl)
  if(draw){
    const cl=makeCloud()
    if(cl){
      cloud(cl)
      const eligible=animals.filter(a=>a.state==='fall'||a.state==='waiting').sort((a,b)=>b.y-a.y||a.start-b.start)
      if(!eligible.some(a=>path(a,cl))){
        const from=[X(cl.x),Y(cl.y)-14*u],to=[from[0]+cl.slope*sx*100,from[1]-80*sy]
        line([from,to],'#966947',2*u,[5*u,7*u])
        chevron(...to,12*u,Math.atan2(to[1]-from[1],to[0]-from[0]),'#966947')
      }
    }else ring(X(draw.start.x),Y(draw.start.y),10*u,10*u,'#51888c')
  }else if(!demo){
    for(const cl of clouds)animals.some(a=>a.state==='fall'&&path(a,cl))
  }
  for(const coin of coins){
    if(coin.got)continue
    const x=X(coin.x),y=Y(coin.y)+3*u*Math.sin(time*3)
    dot(x,y,29*u,'#fff6be9c')
    Art(c,'star',x,y,u*1.09,Math.sin(time*3)*.14)
    Art(c,'glint',x-24*u,y-17*u,u*(.66+.21*Math.sin(time*5)))
    Art(c,'glint',x+24*u,y+14*u,u*.48)
  }
  for(const a of animals){
    if(a.state==='safe')continue
    const x=X(a.x),y=Y(a.y),flying=a.state==='fly'
    if(a.state==='waiting'){
      if(a.start-elapsed<1.8){
        const y=Y(42)
        c.globalAlpha=.72
        Art(c,'animal:'+a.kind+':0:0',x,y,u*.57)
        chevron(x,y+u*35,10*u,Math.PI/2,'#8c6743',2.6*u)
        c.globalAlpha=1
      }
      continue
    }
    if(flying){
      if(!draw){
        const track=[]
        for(let i=0;i<30;i++){
          const q=point(l,a.f,a.age/a.f.duration+(1-a.age/a.f.duration)*i/29)
          track.push([X(q.x),Y(q.y)])
        }
        line(track,'#36797399',2.4*u,[4*u,8*u])
      }
      for(let i=1;i<=7;i++){
        const progress=(a.age-i*.028)/a.f.duration
        if(progress<0)break
        const q=point(l,a.f,progress)
        dot(X(q.x),Y(q.y),u*(8-i)*1.25,'#ffffedb0')
      }
    }else{
      for(const [i,s] of [[-1,9],[1,0]]){
        const xx=x+i*41*u,yy=y-(35+s+5*Math.sin(time*4))*u
        line([[xx,yy],[xx,yy+14*u]],'#886b47aa',1.8*u)
        line([[xx+i*5*u,yy-7*u],[xx+i*5*u,yy]],'#886b47aa',1.3*u)
      }
    }
    const tilt=flying?Math.sign(a.f.dx)*.28*Math.cos(a.age*4):.11*Math.sin(time*3+a.i)
    const blink=time%4.7>4.51
    Art(c,'animal:'+a.kind+':'+Number(flying)+':'+Number(blink),x,y+(mode==='ready'?5*u*Math.sin(time*2):0),u*1.13,tilt)
  }
  for(const e of effects){
    const h=e.age/.65
    c.globalAlpha=Math.max(0,1-h)
    if(e.type==='puff')cloud(e,false,.5+h*1.5)
    else{
      const x=X(e.x)+e.vx*e.age*u,y=Y(e.y)+(e.vy*e.age+120*e.age**2)*u
      if(e.type==='pufflet')dot(x,y,u*7*(1-h),'#fffdf5')
      else Art(c,e.type,x,y,u*(1-h*.6),h*.4)
    }
  }
  c.globalAlpha=1
  if(demo){
    const d=example.half*(clamp(time%2.25-.33,0,1)*2-1)
    Art(c,'hand',X(example.x+d),Y(example.y+d*example.slope)+4*u,1.18*u,-.14)
  }
}
let scheduled=false
function schedule(){
  if(scheduled||panel||document.hidden)return
  scheduled=true;requestAnimationFrame(frame)
}
function frame(now){
  scheduled=false
  const dt=lastFrame?clamp((now-lastFrame)*.001,0,.06):0
  lastFrame=now
  if(!panel&&!document.hidden){
    clock+=dt
    if(notice&&clock>noticeUntil){notice='';hint()}
    if(mode==='playing'){
      const danger=animals.some(a=>a.state==='fall'&&a.y>368&&a.y<585&&!clouds.some(c=>meet(a,c)))
      let left=dt*(draw ? .09 : danger ? .36 : 1)
      while(left>0&&mode==='playing'){
        const h=Math.min(left,1/120);tick(h);left-=h
      }
    }else if(mode==='end'){
      endWait-=dt
      if(endWait<=0)show(won?'clear':'miss')
    }
    effects=effects.filter(e=>(e.age+=dt)<.65)
    render()
  }
  if(mode!=='ready'||!reduced||draw||notice)schedule()
  if(!scheduled)lastFrame=0
}
size()
if(!window.BooplandFeed&&Number.isInteger(data?.route)&&Flight.loops[data.route])begin(data.route,true)
else begin(window.BooplandFeed?.pick(levels.length) ?? (Number.isInteger(data?.last)?clamp(data.last,0,unlocked()):unlocked()))
new ResizeObserver(()=>{size();render()}).observe(main)
})()
