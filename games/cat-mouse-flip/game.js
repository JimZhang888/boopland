(() => {
  'use strict'
  const R = window.FlipRules, {levels,calendar,duel,legacyDuel,pawDuel} = window.FlipLevels
  const $ = id => document.getElementById(id)
  const t = (key,vars) => BooplandI18n.t('cat-mouse-flip.'+key,vars)
  const icon = id => '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>'
  const pic = name => '<img alt="" draggable="false" src="./'+name+'.webp">'
  const team = side => side===1 ? 'green' : 'red'
  const kind = x => ['empty','mouse','cat','food'][Math.abs(x)]
  const cn = () => BooplandI18n.language==='zh-CN'
  const col = i => (cn()?'甲乙丙丁戊':'ABCDE')[i%5]
  const cell = i => col(i)+(1+Math.floor(i/5))
  const path = m => cell(m.i)+' → '+cell(m.j)
  const modes = ['puzzle','daily','ai','local'], skills = ['easy','normal','hard']
  const slow = matchMedia('(prefers-reduced-motion: reduce)')
  const panel = $('panel')
  const storageKey = 'boopland.cat-mouse-flip.1'
  let temporary = false, persisted = ''

  // Local calendar date, independent of daylight-saving changes.
  function dayNumber() {
    const d = new Date()
    return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
  }
  const validLine = v => Array.isArray(v) && v.length<=R.cap &&
    v.every(x=>Number.isInteger(x)&&x>=0&&x<225)
  const isMatch = k=>/^s?(a[012]|local)$/.test(k)
  // A saved move needs its own starting position, including after undo.
  function opening(data,k) {
    if (k.startsWith('s')) return 2
    const v=data?.openings?.[k]
    if (v===1 || v===2) return v
    return data?.lines?.[k]?.length ? 1 : 2
  }
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next, other, before) {
      const solved = Array.isArray(other.done) ?
        other.done.filter(i => Number.isInteger(i) && i >= 0 && i < levels.length) : []
      next.done = [...new Set([...solved, ...next.done])]
      const newDaily = other.day !== next.day && other.day === dayNumber()
      if (newDaily) {
        next.day = other.day
        next.dailyDone = other.dailyDone === true
        if (validLine(other.lines?.daily)) next.lines.daily = other.lines.daily
        else delete next.lines.daily
      } else if (other.day === next.day && other.dailyDone === true) next.dailyDone = true
      for (const [k,v] of Object.entries(other.lines || {})) {
        if (!/^(p\d{1,2}|s?a[012]|daily|s?local)$/.test(k) || k === 'daily' && (newDaily || next.day !== other.day)) continue
        if (!validLine(v) || !next.lines) continue
        if (isMatch(k) && opening(next,k)!==opening(before,k)) continue
        if (JSON.stringify(next.lines[k] || []) === JSON.stringify(before.lines?.[k] || [])) {
          next.lines[k] = v
          if (isMatch(k)) next.openings[k]=opening(other,k)
        }
      }
    }
  });
  function read() {
    let raw
    try {raw=JSON.parse(tabSave.getItem(storageKey))}
    catch {raw=null}
    const valid = n=>Number.isInteger(n)&&n>=0&&n<levels.length
    const index = window.BooplandFeed?.pick(levels.length) ?? (valid(raw?.level)?raw.level:0)
    const lines = {}, openings = {}
    for (const [k,v] of Object.entries(raw?.lines||{})) {
      if (/^(p\d{1,2}|s?a[012]|daily|s?local)$/.test(k) && validLine(v)) {
        lines[k]=v
        if (isMatch(k)) openings[k]=opening(raw,k)
      }
    }
    const day=dayNumber()
    if (raw?.day!==day) delete lines.daily
    return {level:index,day,lines,openings,paws:raw?.paws===true,mode:modes.includes(raw?.mode)?raw.mode:'puzzle',
      skill:[0,1,2].includes(raw?.skill)?raw.skill:1,sound:raw?.sound!==false,
      done:Array.isArray(raw?.done)?[...new Set(raw.done.filter(valid))]:[],
      dailyDone:raw?.dailyDone===true&&raw?.day===day}
  }
  const save=read()
  let line, limit, key, review=null, trial=null, auto=false, timer=0, busy=false, pendingEnd=false
  let pendingSeek=null, selected=-1, hint=null, note='', focus=0, dialogKind='', animations=[], audio
  const tiles=Array.from({length:15},(_,i)=>{
    const button=document.createElement('button')
    button.dataset.cell=i
    button.onclick=()=>pick(i)
    button.onfocus=()=>focus=i
    $('tiles').append(button)
    return button
  })
  const paws=()=>!limit&&save.paws
  const onPaw=i=>paws()&&R.paw(i)
  const currentLine=()=>trial?.line || line
  const position=()=>review!==null && !trial ? line[review] : currentLine().at(-1)
  const watching=()=>review!==null&&!trial
  const machine=()=>!watching()&&save.mode!=='local'&&position().side===(trial?-trial.player:-1)&&!position().end
  const history=()=>currentLine().map(f=>f.key)
  const depth=()=>2*limit-currentLine().length
  function store(setting) {
    save.lines[key]=line.slice(1).map(f=>f.m.i*15+f.m.j)
    // All moves are persisted at commit time. A late pagehide must not
    // overwrite a newer save from a second tab with our unchanged snapshot.
    const data=JSON.stringify(save)
    if (data===persisted) return
    try {
      tabSave.setItem(storageKey,data,setting)
      persisted=data
      temporary=false
    } catch {temporary=true}
  }
  function frame(m,past) {
    return {a:m.b,side:-m.side,key:R.key(m.b,-m.side),m,end:R.result(m,past,limit)}
  }
  function clearSelection(){selected=-1;hint=null;note=''}
  function stopReview(){review=null;trial=null;auto=false;clearSelection()}
  function start(mode=save.mode,retry=false) {
    clearTimeout(timer)
    stopReview()
    pendingEnd=false
    save.mode=mode
    let a
    if (mode==='puzzle') {
      key='p'+save.level
      ;[limit,a]=levels[save.level]
    } else if (mode==='daily') {
      if (!retry && save.day!==dayNumber()) {
        const latest=read()
        save.day=latest.day
        save.dailyDone=latest.dailyDone
        if(latest.lines.daily)save.lines.daily=latest.lines.daily
        else delete save.lines.daily
      }
      key='daily'
      ;[limit,a]=calendar[save.day%calendar.length]
      if (Math.floor(save.day/calendar.length)%2) a=a.slice().reverse()
    } else {
      key=(save.paws?'s':'')+(mode==='ai'?'a'+save.skill:'local')
      save.openings[key]=retry?2:opening(save,key)
      a=save.paws?pawDuel:save.openings[key]===1?legacyDuel:duel
      limit=0
    }
    // Reconstruct only legal prefixes. No arbitrary board or result is trusted.
    line=[{a,side:1,key:R.key(a,1),m:null,end:null}]
    for (const id of save.lines[key]||[]) {
      const f=line.at(-1)
      if (f.end) break
      const m=R.moves(f.a,f.side,paws()).find(m=>m.i*15+m.j===id)
      if (!m) break
      line.push(frame(m,history()))
    }
    focus=position().a.findIndex(v=>R.ours(v,position().side))
    if (focus<0) focus=0
    store()
    paint()
    schedule()
  }

  // A short filtered wood tap, unlocked by a player gesture.
  function unlock(){
    if (!save.sound || document.hidden) return
    try {
      if (!audio) audio=new (window.AudioContext||window.webkitAudioContext)()
      if (audio.state==='suspended') audio.resume().catch(()=>{})
    }catch{}
  }
  function tap(sound='pick') {
    if (!audio || !save.sound || document.hidden || audio.state!=='running') return
    const at=audio.currentTime, duration=sound==='pick' ? .046 : .115
    const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate)
    const data=buffer.getChannelData(0)
    const base={pick:640,land:360,hit:215,win:820}[sound]
    for (let i=0;i<data.length;i++){
      const time=i/audio.sampleRate
      data[i]=(.18*Math.sin(time*base*6.28)+.08*Math.sin(time*base*10.23)+.05*(Math.random()-.5))*Math.exp(-time*6/duration)
    }
    const s=audio.createBufferSource()
    s.buffer=buffer
    s.connect(audio.destination)
    s.start(at)
  }
  document.addEventListener('pointerdown',unlock,{passive:true})
  document.addEventListener('keydown',unlock)
  function schedule(){
    clearTimeout(timer)
    if (busy||panel.open||document.hidden) return
    if (pendingEnd) {
      pendingEnd=false
      show('end')
    } else if (auto && watching()) {
      timer=setTimeout(()=>seek(review+1,true),820)
    } else if (machine()) {
      timer=setTimeout(()=>{
        if (document.hidden||panel.open||!machine()) return
        const f=position()
        const move=limit?R.solve(f.a,f.side,depth())[0]:R.duel(f.a,f.side,history(),save.skill,paws())
        if (move) play(move)
      },slow.matches?340:510)
    }
  }
  function animate(m,done) {
    const from=tiles[m.i], to=tiles[m.j], face=from.querySelector('.man')
    if (slow.matches || !face?.animate) {done();return}
    busy=true
    $('board').setAttribute('aria-busy','true')
    from.classList.remove('impact')
    from.classList.add('flying')
    for (const el of tiles) {
      el.classList.remove('selected','target','best')
      el.querySelectorAll('.plus,.ghost').forEach(node=>node.remove())
    }
    const dx=(m.j%5-m.i%5)*100,dy=(Math.floor(m.j/5)-Math.floor(m.i/5))*100
    function animateElement(el,frames,duration) {
      animations.push(el.animate(frames,{duration,easing:'ease-in-out',fill:'forwards'}))
    }
    animateElement(from.querySelector('.man'),[
      {transform:'translate(0,-4%) scale(1.04)'},
      {transform:'translate('+dx*.65+'%,'+(dy*.65-23)+'%) rotate(-10deg) scale(1.12)',offset:.40},
      {transform:'translate('+dx/.82+'%,'+dy*(to.clientHeight/face.offsetHeight)+ '%) scaleX('+(onPaw(m.j)?1:.035)+')',offset:1}
    ],236)
    const captured=to.querySelector('.man,.cheddar')
    if (captured) animateElement(captured,[{opacity:1},{opacity:1,offset:.5},{opacity:0,transform:'scale(.45) rotate(17deg)'}],236)
    const after=()=>{
      for (const anim of animations) anim.cancel()
      animations=[]
    }
    Promise.all(animations.map(x=>x.finished)).then(()=>{
      after()
      from.classList.remove('flying')
      drawBoard()
      to.classList.add('impact')
      const landed=to.querySelector('.man')
      tap(m.reason?'win':m.hit?'hit':'land')
      animateElement(landed,[
        {transform:onPaw(m.j)?'translateY(-6%)':'translateY(-6%) scale(.04,1.06)'},
        {transform:'translateY(3%) scale(1.08,.93)',offset:.64},
        {transform:'none'}
      ],166)
      if(document.hidden) animations.forEach(x=>x.pause())
      return animations[0].finished
    }).then(()=>{
      after()
      busy=false
      $('board').removeAttribute('aria-busy')
      done()
    })
  }
  function play(m){
    clearSelection()
    const f=frame(m,history())
    currentLine().push(f)
    if (!trial){
      if (f.end?.winner===1) {
        if (save.mode==='daily') save.dailyDone=true
        if (save.mode==='puzzle'&&!save.done.includes(save.level)) save.done.push(save.level)
      }
      store()
    }
    focus=m.j
    const hadFocus=$('tiles').contains(document.activeElement)
    animate(m,()=>{
      paint()
      if (hadFocus&&$('tiles').contains(document.activeElement)) tiles[focus].focus({preventScroll:true})
      pendingEnd=!!f.end&&!trial
      schedule()
    })
  }
  function pick(i) {
    if (busy||watching()||machine()||panel.open||position().end) return
    const {a,side}=position(), options=R.moves(a,side,paws())
    const m=options.find(v=>v.i===selected&&v.j===i)
    if (m) {play(m);return}
    note=''
    hint=null
    if (R.ours(a[i],side)) {
      selected=selected===i?-1:i
      if (selected>=0&&!options.some(v=>v.i===i)) note='stuck'
      tap()
    } else if (selected!==-1) note='invalid'
    else note=save.mode==='local'||trial?'pass':'tap'
    focus=i
    paint()
  }
  function undo(){
    if (busy||review!==null||line.length<2) return
    line.pop()
    if (save.mode!=='local'&&line.at(-1).side===-1) line.pop()
    clearSelection()
    store()
    paint()
    schedule()
  }
  function suggest() {
    if (busy||position().end||machine()||review!==null) return
    const {a,side}=position()
    clearSelection()
    const m=limit?R.solve(a,side,depth())[0]:R.duel(a,side,history(),2,paws())
    if (limit&&m.score<=0) note='noWin'
    else {hint=m;selected=m.i}
    tap()
    paint()
  }
  function seek(n,playing=false,instant=false) {
    if (busy) return
    const previous=review
    trial=null
    review=Math.max(0,Math.min(line.length-1,n))
    auto=playing&&review<line.length-1
    clearSelection()
    const finish=()=>{
      if (pendingSeek!==null) {
        review=pendingSeek
        pendingSeek=null
        auto=false
      }
      paint()
      schedule()
    }
    if (!instant&&previous!==null&&review===previous+1) animate(line[review].m,finish)
    else finish()
  }
  function branch(){
    if (busy) return
    auto=false
    clearSelection()
    if (trial) trial=null
    else trial={line:line.slice(0,review+1),player:line[review].side}
    paint()
    schedule()
  }
  function endTitle(end) {
    if (!end.winner) return t('draw')
    if (limit) return t(end.winner===1?'solved':'retry')
    return t('won',{team:t(team(end.winner))})
  }
  function reason(end) {
    return t(end.reason,{team:t(team(end.reason==='blocked'?-end.winner:end.winner))})
  }
  function marker(side) {
    if (save.mode==='local'||trial) return side===1?'1':'2'
    if (cn()) return side===1?'我':'它'
    return side===1?'1':'2'
  }
  function drawBoard(){
    const {a,side,m,end}=position()
    $('cols').innerHTML=Array.from({length:5},(_,i)=>'<span>'+col(i)+'</span>').join('')
    const active=!watching()&&!end&&!machine()
    const options=active?R.moves(a,side,paws()):[]
    tiles.forEach((el,i)=>{
      const v=a[i], owner=Math.sign(v), move=options.find(n=>n.i===selected&&n.j===i)
      const style=v&&v!==3?team(owner):team(side)
      const marked=i===selected
      el.className=['tile',style,active&&R.ours(v,side)&&'available',marked&&'selected',
        move&&'target',hint?.j===i&&'best',m?.j===i&&'last',m?.i===i&&'from'].filter(Boolean).join(' ')
      let label=cell(i)+' · ',html=''
      if (v===3) html='<span class="cheddar">'+pic('cheese')+'</span>'
      else if (v) {
        label+=t(style)+' '
        html='<span class="man '+kind(v)+'">'+pic(kind(v))+'<b>'+marker(owner)+'</b></span>'
      }
      label+=t(kind(v))
      if (onPaw(i)) {
        label+=' · '+t('pawRule')
      }
      if (move) {
        const name=kind(move.b[i])
        label+=' · '+(onPaw(i)?t(name):t('target',{animal:t(name)}))
        html+='<span class="ghost">'+pic(name)+'</span><span class="plus">+</span>'
      }
      if (onPaw(i)) html+=icon('paw').replace('<svg','<svg class="print"')
      el.setAttribute('aria-label',label)
      el.setAttribute('aria-pressed',marked)
      el.tabIndex=focus===i?0:-1
      if (el.dataset.face!==html) {
        el.innerHTML=html
        el.dataset.face=html
      }
    })
  }
  function drawStatus(){
    const {side,m,end,a}=position(), current=$('current')
    const mode=save.mode, ply=watching()?review:currentLine().length-1
    current.disabled=review!==null||mode==='daily'
    const done=mode==='daily'?save.dailyDone:mode==='puzzle'&&save.done.includes(save.level)
    const date=new Intl.DateTimeFormat(BooplandI18n.language,{month:'short',day:'numeric',timeZone:'UTC'})
    const title={puzzle:t('level',{n:save.level+1,total:levels.length}),daily:date.format(new Date(save.day*86400000)),
      ai:t('ai')+' · '+t(skills[save.skill]),local:t(paws()?'paws':'classic')}[mode]
    current.innerHTML=review!==null?t(trial?'practice':'review'):
      (done?icon('tick'):paws()?icon('paw'):'')+title+(current.disabled?'':'<svg viewBox="0 0 24 24" class="down"><use href="#right"/></svg>')
    current.title=mode==='puzzle'?t('choose'):mode==='ai'?t('difficulty'):mode==='local'?t('board'):title
    $('scrub').hidden=!watching()
    if (watching()) {
      $('scrub').max=line.length-1
      $('scrub').value=review
    }
    const used=limit?Math.ceil(ply/2):ply
    $('count').innerHTML=watching()?review+' / '+(line.length-1):t('moves',{n:used,cap:limit||R.cap})+
      (limit?'<span class="marks" aria-hidden="true">'+Array.from({length:limit},(_,i)=>'<svg viewBox="0 0 24 24" class="'+(i<used?'used':'')+'"><use href="#paw"/></svg>').join('')+'</span>':'')
    const message=$('tip')
    $('turn').className=team(side)
    $('turn').textContent=watching()||end?'':t(team(side))
    $('outcome').hidden=!end||review!==null
    if (end&&review===null) $('outcome').innerHTML=endTitle(end)+icon('right')
    if (end) message.textContent=review===null?'':reason(end)
    else if (machine()) message.textContent=t('thinking')
    else if (note) message.textContent=t(note)
    else if (hint) message.textContent=t('recommend',{path:path(hint),animal:t(kind(hint.b[hint.j]))})
    else if (selected>=0&&paws()) {
      const targets=R.moves(a,side,true).filter(v=>v.i===selected)
      const faces=['mouse','cat'].map(face=>{
        const cells=targets.filter(v=>kind(v.b[v.j])===face).map(v=>cell(v.j))
        return cells.length?t(face)+' '+cells.join(' '):''
      })
      message.textContent=faces.filter(Boolean).join(' · ')||t('stuck')
    }
    else if (selected>=0) message.textContent=t('select',{animal:t(kind(3*side-a[selected]))})
    else if (m&&onPaw(m.j)) message.textContent=path(m)+' · '+t(kind(m.b[m.j]))+' · '+t('paws')
    else if (m) message.textContent=t(m.hit?'caught':'flipped',{team:t(team(m.side)),path:path(m),animal:t(kind(m.b[m.j]))})
    else message.textContent=t(watching()?'original':mode==='local'||trial?'pass':'tap')
  }
  function paint() {
    drawStatus()
    document.querySelector('.swap').innerHTML=icon(paws()?'paw':'flip')+'<span>'+t(paws()?'pawRule':'swap')+'</span>'
    drawBoard()
    for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed',b.dataset.mode===save.mode)
    $('sound').innerHTML=icon(save.sound?'volume':'silence')
    $('sound').title=t(save.sound?'mute':'unmute')
    $('sound').setAttribute('aria-label',$('sound').title)
    $('play').hidden=review!==null
    $('timeline').hidden=review===null
    $('undo').disabled=line.length<2
    $('hint').disabled=!!position().end||machine()
    $('review').disabled=line.length<2
    $('prev').disabled=!!trial||!review
    $('next').disabled=!!trial||review===line.length-1
    $('auto').disabled=!!trial
    $('auto').innerHTML=icon(auto?'pause':'go')
    $('auto').setAttribute('aria-label',t(auto?'stop':'auto'))
    $('branch').textContent=t(trial?'return':'branch')
    $('branch').disabled=!trial&&!!position().end
    $('storage').textContent=window.BooplandFeed?.saveNote || (temporary?t('temp'):'')
  }

  const btn=(id,label,primary=false)=>'<button data-do="'+id+'" class="'+(primary?'primary':'')+'">'+label+'</button>'
  const row=(...buttons)=>'<div class="row">'+buttons.join('')+'</div>'
  const progress=()=>t('progress',{n:save.done.length,total:levels.length})
  function show(which) {
    if (busy) return
    clearTimeout(timer)
    auto=false
    dialogKind=which
    let title='',html=''
    const pictures='<div class="illustration">'+pic('cat')+icon('flip')+pic('mouse')+'</div>'
    if (which==='help') {
      title=t('help')
      html=pictures+'<div class="long"><p><b>'+t('straight')+' · '+t('pounce')+'</b></p><p><b>'+t('diagonal')+' · '+t('collect')+
        '</b></p><p><b>'+t(paws()?'pawRule':'swap')+'</b></p>'+['goal','limits','controls'].map(k=>'<p>'+t(k)+'</p>').join('')+'</div>'
    } else if (which==='levels') {
      title=t('choose')
      html='<p>'+progress()+'</p><div class="levels">'+levels.map(([limit],i)=>{
        const done=save.done.includes(i)
        const label=t('level',{n:i+1,total:levels.length})+' · '+t('group',{n:limit})+(done?' · '+t('solved'):'')
        return '<button aria-label="'+label+'" data-level="'+i+'" class="'+(i===save.level?'chosen ':'')+(done?'solved':'')+'">'+(i+1)+(done?icon('tick'):'')+'</button>'
      }).join('')+'</div><div class="limits">'+[3,4,5].map(n=>'<small>'+(1+(n-3)*12)+'–'+((n-2)*12)+'<br>'+t('group',{n})+'</small>').join('')+'</div>'
    } else if (which==='skill'||which==='local') {
      title=t(which==='local'?'board':'difficulty')
      html=row(btn('classic',t('classic'),!save.paws), btn('paws',icon('paw')+t('paws'),save.paws))+
        '<p>'+t('paws')+' · '+t('pawRule')+'</p>'
      if (which==='skill') html+=skills.map((k,i)=>'<button data-skill="'+i+'" class="difficulty '+(i===save.skill?'chosen':'')+'"><b>'+t(k)+'</b><span>'+t(k+'Info')+'</span></button>').join('')
    } else if (which==='reset') {
      title=t('resetAsk')
      html=pictures+row(btn('reset',t('reset')),btn('keep',t('keep'),true))
    } else {
      const {end,m}=line.at(-1), won=end.winner===1
      title=endTitle(end)
      const art=end.reason==='cheese'?pic('mouse')+pic('cheese'):end.reason==='clear'?pic('cat'):pic(kind(m.b[m.j]))
      html='<div class="illustration">'+art+'</div><p>'+reason(end)+'</p>'
      if (save.mode==='puzzle' && won) {
        const complete=save.done.length===levels.length
        if (complete) title=t('complete')
        html+='<p>'+progress()+'</p>'+row(btn('levels',t('choose')),
          complete ? btn('daily',t('daily'),true) : btn('advance',t('advance'),true))
      } else if (save.mode==='daily'&&won) html+=row(btn('puzzle',t('puzzle'),true))
      else html+=row(btn('reset',t(limit?'retry':'again'),true))
      html+=row(btn('review',t('review')),btn('undo',t('undo')))
    }
    $('heading').textContent=title
    $('content').innerHTML=html
    if (!panel.open) panel.showModal()
    panel.querySelector('#content').scrollTop=0
  }
  function closePanel(){
    if (panel.open) panel.close()
    dialogKind=''
    paint()
    schedule()
  }
  function restart(){
    delete save.lines[key]
    start(save.mode,true)
  }
  $('close').onclick=closePanel
  panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
  panel.onclick=e=>{if(e.target===panel) closePanel()}
  $('content').onclick=e=>{
    const b=e.target.closest('button')
    if (!b) return
    const {level,skill,do:action}=b.dataset
    if (action==='classic'||action==='paws') {
      const mode=dialogKind==='local'?'local':'ai'
      closePanel()
      save.paws=action==='paws'
      start(mode)
      return
    }
    closePanel()
    if (level!==undefined) {
      save.level=Number(level)
      start('puzzle')
    } else if (skill!==undefined) {
      save.skill=Number(skill)
      start('ai')
    } else if (action==='advance') {
      for (let n=0;n<levels.length;n++) {
        save.level=(save.level+1)%levels.length
        if (!save.done.includes(save.level)) break
      }
      start('puzzle')
    } else if (action==='levels') show('levels')
    else if (action==='reset') restart()
    else if (action==='undo') undo()
    else if (action==='review') seek(0)
    else if (action==='puzzle') start('puzzle')
    else if (action==='daily') start('daily')
  }
  $('help').onclick=()=>show('help')
  $('sound').onclick=()=>{
    save.sound=!save.sound
    if (save.sound) {unlock();tap()}
    store('sound')
    if (!busy) paint()
  }
  for (const b of document.querySelectorAll('[data-mode]')) b.onclick=()=>{
    if (busy) return
    const mode=b.dataset.mode
    if (mode==='ai') show('skill')
    else if (mode==='puzzle'&&save.mode==='puzzle'&&review===null) show('levels')
    else start(mode)
  }
  $('current').onclick=()=>show(save.mode==='puzzle'?'levels':save.mode==='local'?'local':'skill')
  $('hint').onclick=suggest
  $('undo').onclick=undo
  $('reset').onclick=()=>{
    if (busy) return
    if (line.length>1&&!position().end) show('reset')
    else {restart();tap()}
  }
  $('review').onclick=()=>seek(0)
  $('outcome').onclick=()=>show('end')
  $('prev').onclick=()=>seek(review-1)
  $('next').onclick=()=>seek(review+1)
  $('auto').onclick=()=>{
    if (busy) {auto=false;return}
    seek(auto?review:review===line.length-1?0:review+1,!auto)
  }
  $('scrub').oninput=()=>{
    const n=Number($('scrub').value)
    if (busy) pendingSeek=n
    else seek(n,false,true)
  }
  $('branch').onclick=branch
  $('exit').onclick=()=>{
    if (busy) return
    stopReview()
    paint()
    schedule()
  }
  document.addEventListener('keydown',e=>{
    if (e.repeat&&e.key==='Enter') {e.preventDefault();return}
    if (panel.open||busy||e.metaKey||e.ctrlKey||e.altKey) return
    if (e.key==='Escape'){
      if (review!==null&&selected===-1) {if(trial) branch();else $('exit').click()}
      else {clearSelection();paint()}
    }
    if (e.target===$('scrub')) return
    if (watching()&&['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault()
      seek(review+(e.key==='ArrowLeft'?-1:1))
      return
    }
    if (e.key.toLowerCase()==='u'&&!e.repeat) undo()
    if (e.key.toLowerCase()==='h'&&!e.repeat) suggest()
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      let x=focus%5,y=focus/5|0
      if (e.key==='ArrowLeft') x--
      if (e.key==='ArrowRight') x++
      if (e.key==='ArrowUp') y--
      if (e.key==='ArrowDown') y++
      const next=(x+5)%5+((y+3)%3)*5
      tiles[focus].tabIndex=-1
      tiles[next].tabIndex=0
      tiles[next].focus({preventScroll:true})
    }
  })
  function pause(){
    clearTimeout(timer)
    store()
    document.body.classList.add('asleep')
    animations.forEach(anim=>anim.pause())
    if (audio?.state==='running') audio.suspend().catch(()=>{})
  }
  function resume(){
    if (document.hidden) return
    document.body.classList.remove('asleep')
    animations.forEach(anim=>anim.play())
    if (audio&&save.sound) audio.resume().catch(()=>{})
    schedule()
  }
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume())
  window.addEventListener('pagehide',pause)
  window.addEventListener('pageshow',resume)
  window.addEventListener('boopland:languagechange',()=>{
    if (!busy) paint()
    if (panel.open) show(dialogKind)
  })
  start()
})()
