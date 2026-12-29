'use strict'
const snowGame=(()=>{
  const $=q=>document.querySelector(q),t=(key,values)=>BooplandI18n.t('snow-plow.'+key,values)
  const canvas=$('canvas'),view=new SnowView(canvas),dialog=$('dialog'),content=$('#content')
  const icons={
    back:'M20 12H4m7-7-7 7 7 7',pause:'M8 5v14M16 5v14',close:'M5 5l14 14M5 19 19 5',
    help:'M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.1M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0',
    clock:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 2h4M12 8v5l4 2',down:'M5 9l7 7 7-7',
    tool:'M14 4a6 6 0 0 0-2 7l-8 7c-2 3 1 5 3 3l7-8c5 2 9-3 7-7l-4 4-3-3 4-4q-2-1-4 1Z'
  }
  for(let el of document.querySelectorAll('[data-icon]')){
    el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[el.dataset.icon]+'"/></svg>')
  }
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    scores:{best:'max'},
    merge(next,other,before){
      next.record.forEach((v,i)=>{
        const t=other.record?.[i];
        if(inRange(t,.1,55)&&int(other.best?.[i],1,3))next.record[i]=Math.min(v||t,t);
      });
      if(Array.isArray(other.gear)&&other.gear.length===3&&other.gear.every(n=>int(n,0,3))&&
        JSON.stringify(next.gear)===JSON.stringify(before.gear||[0,0,0]))next.gear=other.gear;
    }
  });
  const key='boopland:snow-plow:1',buttons=['blade','tire','brush']
  let best=Array(24).fill(0),gear=[0,0,0],record=Array(24).fill(0),field,overlay='',previous='',target=null,pointer=null
  let initialized=false,last=0,acc=0,frame=0,storedAt=0,hintUntil=0,writing=true
  const held=new Set()
  const cost=[1,3,6]
  const stars=()=>best.reduce((a,b)=>a+b)-gear.reduce((a,b)=>a+cost.slice(0,b).reduce((n,c)=>n+c,0),0)
  const unlocked=()=>best.reduce((max,n,i)=>n?Math.min(23,i+1):max,0)
  const inRange=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
  const int=(x,a,b)=>Number.isInteger(x)&&inRange(x,a,b)
  function hash(s){
    let h=2166136261
    for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)
    return h>>>0
  }
  function save(){
    if(!field)return
    let {level,x,y,angle,distance,charge,elapsed,sent,mass,result,started}=field
    let current=null
    if(!result&&started){
      const data=JSON.stringify([x,y,angle,distance,charge,elapsed,sent,Array.from(mass)])
      current={data,check:hash(level+data)}
    }
    if(result==='win')level=Math.min(23,level+1)
    try{localProgress.setItem(key,JSON.stringify({best,record,gear,level,current}));writing=true}
    catch{writing=false}
    storedAt=performance.now()
  }
  function read(){
    let s
    try{s=JSON.parse(localProgress.getItem(key))}catch{}
    if(Array.isArray(s?.best)){
      for(let i=0;i<24;i++)if(int(s.best[i],1,3)){
        best[i]=s.best[i]
        if(inRange(s.record?.[i],.1,55))record[i]=s.record[i]
      }
      if(Array.isArray(s.gear)&&s.gear.length===3&&s.gear.every(n=>int(n,0,3)))gear=s.gear
      if(stars()<0)gear=[0,0,0]
    }
    const level=int(s?.level,0,unlocked())?s.level:unlocked()
    field=new SnowField(level,gear)
    try{
      const {data,check}=s.current
      if(typeof data!=='string'||data.length>55000||hash(level+data)!==check)return
      const [x,y,angle,distance,charge,elapsed,sent,m]=JSON.parse(data)
      if(!Number.isFinite(x+y)||!field.free(x,y)||!inRange(angle,-3.15,3.15)||!inRange(distance,0,4000)||
        !inRange(charge,0,1)||!inRange(elapsed,0,field.time-.000001)||!int(sent,0,field.total)||
        !Array.isArray(m)||m.length!==9216||m.some((n,i)=>!int(n,0,field.total)||(n&&[2,3].includes(field.zone[i])))||
        m.reduce((a,b)=>a+b,sent)!==field.total)return
      Object.assign(field,{x,y,angle,distance,charge,elapsed,sent,started:true})
      for(let i=0;i<m.length;i++)if(m[i]!==field.mass[i])field.add(i,m[i]-field.mass[i])
    }catch{}
  }
  function stop(){
    held.clear();target=null;pointer=null
    if(field)field.drag=0
  }
  function update(el,value){if(el.textContent!==value)el.textContent=value}
  function hint(){
    let f=field
    if(f.ready)return 'exit'
    if(f.blocked)return 'bad'
    if(!f.started)return f.level===0?'drive':f.bays.length?'avoid':f.quota?'blue':'drive'
    if(performance.now()<hintUntil)return 'empty'
    if(f.delivered<f.quota)return 'blue'
    return f.charge>=1?'use':'charge'
  }
  function hud(){
    const f=field
    update($('#levels b'),String(f.level+1).padStart(2,'0'))
    update($('#levels span'),t('area'+f.theme))
    const left=Math.ceil(f.time-f.elapsed)
    update($('#time span'),'0:'+String(left).padStart(2,'0'))
    $('#time').classList.toggle('late',left<=10)
    for(const [sel,n,g] of [['#clean',f.clear,f.goal],['#haul',f.delivered,f.quota]]){
      update($(sel+' b'),(n>=g&&g?'✓ ':'')+n+'%'+(g?' / '+g+'%':''))
      $(sel+' i').style.width=Math.min(100,n*100/(g||100))+'%'
    }
    const prompt=hint()
    update($('#guide span'),t(prompt))
    let src=(prompt==='exit'?'cheer':'map')+'.webp'
    if($('#guide img').getAttribute('src')!==src)$('#guide img').src=src
    update($('#garage b'),'★ '+stars())
    $('#sweep').disabled=f.charge<1
    const label=t('sweep')+' '+Math.floor(100*f.charge)+'%'
    if($('#sweep').ariaLabel!==label)$('#sweep').setAttribute('aria-label',label)
    $('#sweep').style.setProperty('--energy',Math.floor(100*f.charge)+'%')
    update($('#sweep span'),f.charge>=1?t('sweep'):Math.floor(100*f.charge)+'%')
  }
  function nextFrame(){
    if(!frame&&!overlay&&initialized&&!document.hidden)frame=requestAnimationFrame(loop)
  }
  function loop(now){
    frame=0
    if(overlay||document.hidden)return
    let f=field
    acc+=last?Math.max(0,(now-last)*.001):0;last=now
    let moved=f.distance,stepped=acc>=.0125,seconds=Math.ceil(f.time-f.elapsed)
    while(acc>=.0125&&!f.result){
      let dest=target
      if(held.size){
        let a=+held.has('ArrowRight')-held.has('ArrowLeft'),b=+held.has('ArrowDown')-held.has('ArrowUp')
        dest={x:f.x+100*a,y:f.y+100*b}
      }
      f.tick(.0125,dest)
      if(target&&Math.hypot(target.x-f.x,target.y-f.y)<.1)target=null
      acc-=.0125
    }
    if(target&&pointer===null&&moved===f.distance&&stepped)target=null
    if(moved!==f.distance||target||view.effect||f.result||view.ver!==f.version||view.target){
      view.draw(target);view.target=target
    }
    if(moved!==f.distance||seconds!==Math.ceil(f.time-f.elapsed)||hintUntil>now-100||f.result)hud()
    if(f.result)return finish()
    if(f.started&&now-storedAt>2200)save()
    if(f.started||view.effect||hintUntil>now)nextFrame()
    else last=0
  }
  function start(level){
    stop();field=new SnowField(level,gear);hintUntil=0;view.reset(field);save();resume()
  }
  function finish(){
    const f=field,i=f.level
    if(f.result==='win'){
      best[i]=Math.max(f.stars,best[i])
      record[i]=Math.min(record[i]||Infinity,f.elapsed)
    }
    save();open(f.result)
  }
  function resume(){
    dialog.close();overlay=previous='';last=acc=0
    hud();view.draw();nextFrame()
  }
  function close(){
    if(previous){
      const p=previous;previous='';return open(p)
    }
    if(field.result)return open(field.result)
    resume()
  }
  function append(tag,str,cls,parent=content){
    let el=document.createElement(tag)
    if(cls)el.className=cls
    el.textContent=str;parent.append(el);return el
  }
  function photo(name,parent=content){
    const el=append('img','',null,parent)
    el.src=name+'.webp';el.alt=''
  }
  function open(name,from=''){
    stop();overlay=name;previous=from
    if(name==='pause')save()
    if(frame)cancelAnimationFrame(frame)
    frame=0;last=acc=0
    const f=field,end=!!f.result
    const footer=$('footer')
    content.replaceChildren();footer.replaceChildren()
    $('#heading').textContent=t(name==='win'&&f.level===23?'final':name)
    $('#close').hidden=end&&name===f.result
    const act=(label,fn,primary=false)=>{
      const btn=append('button',t(label),primary?'primary':'',footer)
      btn.dataset.action=label;btn.onclick=fn
    }
    const retry=()=>start(f.level)
    if(name==='levels'){
      for(let j=0;j<4;j++){
        append('p',t('area'+j),'group')
        let grid=append('div','','grid')
        for(let k=0;k<6;k++){
          let i=j*6+k
          let b=append('button',String(i+1),i===f.level?'here':'',grid)
          b.disabled=i>unlocked()
          if(best[i])append('small','★'.repeat(best[i]),'',b)
          b.onclick=()=>i===f.level&&!end?resume():start(i)
        }
      }
      append('p',t('replace'))
    }else if(name==='garage'){
      append('p','★ '+stars()+'  ·  '+t('earn'))
      buttons.forEach((id,i)=>{
        let row=append('div','','item')
        photo(id,row)
        let title=append('div',t(id)+'  '+gear[i]+'/3','',row)
        append('small',t(id+'Info'),'',title)
        let price=cost[gear[i]]
        let b=append('button',!price?'✓':'+  ★ '+price,'',row)
        b.disabled=!price||price>stars()
        b.onclick=()=>{gear[i]++;field.configure(gear);save();hud();open(name,from)}
      })
      act('close',close,true)
    }else if(name==='help'){
      photo('cover-play')
      for(let id of ['drive','basic','blue','avoid','charge','medals','keys'])append('p',t(id),'rules')
      act('close',close,true)
    }else if(name==='pause'){
      photo('map')
      append('p',t(hint()))
      append('p',t('medals'))
      if(!writing)append('p',t('temp'))
      act('retry',retry);act('resume',resume,true)
    }else{
      let won=name==='win'
      photo(won?'cheer':'map')
      if(won)append('div','★'.repeat(f.stars)+'☆'.repeat(3-f.stars),'medals')
      append('p',t('clean')+' '+f.clear+'%  ·  '+t('haul')+' '+f.delivered+'%')
      append('p',won?t('best',{n:record[f.level].toFixed(1)}):t(hint()))
      if(won)append('p',t('medals'))
      if(!writing)append('p',t('temp'))
      act('retry',retry,!won)
      act('garage',()=>open('garage',name))
      if(won&&f.level<23)act('next',()=>start(f.level+1),true)
      else act('levels',()=>open('levels',name),won)
    }
    footer.hidden=!footer.children.length
    if(!dialog.open)dialog.showModal()
    content.scrollTop=0
    const focus=footer.querySelector('.primary')||$('#close')
    if(focus)focus.focus({preventScroll:true})
  }
  function aim(e){
    const r=canvas.getBoundingClientRect()
    target={x:(e.clientX-r.left)*104/r.width-4,y:(e.clientY-r.top)*104/r.height-4}
    if(!field.started){field.started=true;hud()}
    nextFrame()
  }
  canvas.onpointerdown=e=>{
    if(!initialized||overlay||e.button!==0||pointer!==null)return
    pointer=e.pointerId;canvas.setPointerCapture(pointer);aim(e)
  }
  canvas.onpointermove=e=>{if(pointer===e.pointerId)aim(e)}
  canvas.onpointerup=e=>{if(pointer===e.pointerId)pointer=null}
  canvas.onpointercancel=stop
  canvas.oncontextmenu=e=>e.preventDefault()
  document.addEventListener('keydown',e=>{
    if(!initialized||overlay||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key.startsWith('Arrow')){
      e.preventDefault();held.add(e.key);target=null;field.started=true;nextFrame()
    }else if(e.key==='Escape'){e.preventDefault();open('pause')}
    else if(e.code==='Space'&&!e.repeat&&!e.target.closest('button,a')){e.preventDefault();$('#sweep').click()}
  })
  document.addEventListener('keyup',e=>held.delete(e.key))
  for(const name of ['help','levels','pause','garage'])$('#'+name).onclick=()=>open(name)
  $('#close').onclick=close
  dialog.oncancel=e=>{e.preventDefault();close()}
  $('#sweep').onclick=()=>{
    if(overlay||!initialized)return
    if(field.sweep())view.effect={t:performance.now(),x:field.x,y:field.y}
    else hintUntil=performance.now()+1450
    hud()
    if(field.result){view.draw();finish()}else nextFrame()
  }
  function suspend(){
    if(!initialized)return
    if(field.result&&!overlay)return finish()
    stop();save()
    if(field.started&&!overlay)open('pause')
  }
  document.addEventListener('freeze',suspend)
  window.addEventListener('pagehide',suspend)
  window.addEventListener('blur',suspend)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else nextFrame()})
  window.addEventListener('boopland:languagechange',()=>{if(initialized){hud();if(overlay)open(overlay,previous)}})
  new ResizeObserver(()=>view.resize()).observe(canvas)
  const init=SnowView.loaded.then(()=>{
    read();initialized=true;view.resize();view.reset(field);hud()
    if(field.started)open('pause')
  })
  window.BooplandLoader?.waitFor(init)
  return {get position(){return [field.x,field.y]}}
})()
