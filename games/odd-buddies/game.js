(() => {
  'use strict'
if (typeof BooplandI18n !== "undefined") BooplandI18n.register("oddLens", {
  "zh-CN": {"zoom": "按住滑向另一只对比"},
  "en": {"zoom": "Hold and slide to compare"},
  "ja": {"zoom": "長押しして別の子と比較"},
  "ko": {"zoom": "길게 눌러 옆으로 밀어 비교"},
  "fr": {"zoom": "Maintiens et glisse pour comparer"},
  "de": {"zoom": "Zum Vergleichen halten und ziehen"},
  "es": {"zoom": "Mantén y desliza para comparar"},
  "pt-BR": {"zoom": "Segure e arraste para comparar"},
  "vi": {"zoom": "Giữ và trượt để so sánh"},
  "tr": {"zoom": "Karşılaştırmak için tutup kaydır"},
  "id": {"zoom": "Tahan dan geser untuk membandingkan"},
  "zh-TW": {"zoom": "按住滑向另一隻比較"},
  "ru": {"zoom": "Зажми и веди для сравнения"},
  "it": {"zoom": "Tieni e scorri per confrontare"}
});
  const $=s=>document.querySelector(s)
  const t=(key,values)=>BooplandI18n.t('odd-buddies.'+key,values)
  const rand=n=>Math.floor(Math.random()*n)
  const pick=items=>items[rand(items.length)]
  const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
  const board=$('#board'),field=$('#field'),popup=$('dialog'),shell=$('main')
  // Each page opens with the animal that will go in the sticker book.
  // Code = species, feature, two drawings of that feature.
  const features={E:'ear',T:'tail',I:'eyes',M:'mouth',H:'hat',F:'mark',P:'paw',B:'bib',N:'neck'}
  const pages=[
    '0E01 1P01 2H01 3T01 6I01 8N03',
    '1T01 5H02 7P01 9I04 4E01 10B01',
    '2I07 0N01 8E01 6H13 11P01 3F01',
    '3H02 10I01 1B02 7E01 9T02 5M01',
    '4P01 11F12 8T02 0H23 2N12 6M02',
    '5E01 2B12 1I02 10N34 3P12 9F13',
    '6N14 7H45 5T01 11B23 0I23 4M01',
    '7I24 8B23 4F12 2P12 10H45 1M03',
    '8F34 9N34 6E01 3I56 5B13 0M12',
    '9E01 0F34 10M02 4N12 7B23 11I56',
    '10F34 6B23 3M03 8I23 1H45 2T01',
    '11N34 3B23 9M12 1F34 2I56 0H45'
  ].map(row=>row.split(' '))
  const counts=[
    [6,6,6,6,9,9],[6,9,9,9,9,9],[9,9,9,9,12,9],[9,12,9,12,12,9],
    [12,12,12,12,12,12],[12,12,12,12,12,12],[12,12,16,12,12,12],
    [12,16,16,16,12,12],[12,16,16,12,16,12],[16,16,12,16,16,12],
    [16,16,16,16,16,16],[16,16,16,16,16,16]
  ]
  function decode(code){
    const [,id,k,x,y]=code.match(/^(\d+)([A-Z])(\d)(\d)$/)
    return {a:+id,key:features[k],x:+x,y:+y}
  }
  function deal(page,index,last,repeat){
    let {a,key,x,y}=decode(pages[page][index])
    const count=counts[page][index]
    const tone=rand(5)
    const base={tone,neck:pick([1,2,3,4]),eyes:0,mouth:0,ear:0,hat:0,paw:0,tail:0,bib:0,mark:0}
    if(page===0&&index===0){base.neck=1;base.tone=0}
    if(page>=2){
      if(key!=='mark')base.hat=pick([0,0,0,1,2,3])
      base.eyes=pick([0,0,0,1,4])
      if(page>=4){
        base.mouth=pick([0,0,1,2])
        base.bib=pick([0,0,1,2,3])
        if(a!==10)base.tail=rand(2)
        if(!base.hat&&key!=='hat')base.mark=pick([0,0,1,2,3])
        if(page>=7&&key!=='tail'&&key!=='neck')base.paw=pick([0,0,1,2])
      }
    }
    if(key==='paw'){base.tail=0;base.neck=1}
    if(key==='neck'){base.bib=0;base.tail=0}
    if(key==='tail'){base.neck=3}
    if(key==='bib'){base.neck=0}
    if(key==='ear'){base.hat=0;base.mark=0}
    if(key==='hat')base.mark=0
    if(key==='mark')base.hat=0
    if(key==='eyes')base.mark=0
    if(repeat||page>=2) {
      if(rand(2))[x,y]=[y,x]
    }
    let odd=rand(count)
    if(odd===last)odd=(odd+1+rand(count-1))%count
    // In the last two pages a second recurring style shares the same
    // feature. Exactly one style appears once, even after a reload.
    let group=[];
    if(!timed&&page>=10&&index>=3){
      const pool=Array.from({length:count},(_,i)=>i).filter(i=>i!==odd);
      while(group.length<7)group.push(pool.splice(rand(pool.length),1)[0]);
    }
    // On repeat visits, alternate two scarf colours independently of the
    // answer. Both colours recur, so the face or paws still decide the round.
    // In replay rounds a face and a scarf can both be common but their
    // combination unique. Preserve the complete deal across reloads.
    let pairs=null
    if(repeat&&!timed&&!group.length&&page>=4&&['eyes','mouth'].includes(key)){
      base.neck=pick([1,3]);base.bib=0
      const bag=Array.from({length:count-1},(_,i)=>i%3)
      pairs=Array.from({length:count},(_,i)=>i===odd?3:bag.splice(rand(bag.length),1)[0])
    }
    const scarves=!group.length&&repeat&&!timed&&page>=2&&['mouth','eyes','paw','ear'].includes(key);
    return {a,key,group,scarves,pairs,common:{...base,[key]:x},different:{...base,[key]:y},odd,count}
  }
  const storeKey='boopland.odd-buddies.v1'
  const blank=()=>({page:0,index:0,stars:Array(12).fill(0),perfect:true,best:0,chain:0,first:0,question:null})
  if(!window.BooplandProgress||!window.BooplandBook)return
  let memoryOnly=false
  function position(s,page){
    if(!Number.isInteger(s?.index)||!pages[page]?.[s.index])return null
    const {a,key,x,y}=decode(pages[page][s.index])
    const q=s.question
    const valid=q&&q.a===a&&q.key===key&&q.count===counts[page][s.index]&&
      Number.isInteger(q.odd)&&q.odd>=0&&q.odd<q.count&&
      [x,y].includes(q.common?.[key])&&[x,y].includes(q.different?.[key])&&
      q.common[key]!==q.different[key]
    return {index:s.index,perfect:s.perfect!==false,question:valid?q:null}
  }
  function bookmarks(s){
    const saved={}
    pages.forEach((_,i)=>{
      const row=position(s.page===i?s:s.bookmarks?.[i],i)
      if(row&&(row.index||!row.perfect))saved[i]=row
    })
    return saved
  }
  function records(s,other){
    for(const k of ['best','chain'])if(Number.isSafeInteger(other[k]))s[k]=Math.max(s[k],other[k])
    s.stars=s.stars.map((v,i)=>[1,2].includes(other.stars?.[i])?Math.max(v,other.stars[i]):v)
  }
  const archive=window.BooplandBook({
    merge(next,other,before,{pages:combine,keep}){
      if(!position(other,other.page))return
      records(next,other)
      // A timed record must not replace a normal round in another tab.
      keep(next,other,before,['page','index','perfect','question','first','bookmarks'])
      const saved=bookmarks(next)
      combine(saved,bookmarks(other),bookmarks(before))
      delete saved[next.page]
      next.bookmarks=saved
    }
  })
  function load(){
    try{
      const s=JSON.parse(archive.getItem(storeKey))
      if(!Array.isArray(s?.stars)||s.stars.length!==12||!s.stars.every(n=>[0,1,2].includes(n))||
         ![s.page,s.index,s.best,s.chain].every(n=>Number.isSafeInteger(n)&&n>=0))return null
      const current=position(s,s.page)
      if(!current)return null
      Object.assign(s,current)
      if(!Number.isSafeInteger(s.first)||s.first<0)s.first=0
      s.bookmarks=bookmarks(s)
      delete s.bookmarks[s.page]
      return s
    }catch{memoryOnly=true;return null}
  }
  const state=load()||blank()
  function readAlbum(){
    const latest=load()
    if(!latest)return
    records(state,latest)
    if(!memoryOnly){
      state.bookmarks=bookmarks(latest)
      delete state.bookmarks[state.page]
    }
  }
  if (window.BooplandFeed) state.page = window.BooplandFeed.pick(state.stars.length)
  function save(){
    try{archive.setItem(storeKey,JSON.stringify(state));memoryOnly=false}
    catch{memoryOnly=true}
  }
  let q,images,tiles=[],cols=0,phase='play',timed=false,run,modal='',result,clue=0
  let advanceTimer,frame,promptTimer,message='ask',focusBefore,paused=false
  function prompt(key='ask',delay=0){
    clearTimeout(promptTimer)
    message=key
    showPrompt()
    if(delay)promptTimer=setTimeout(()=>prompt(clue?'hint':'ask'),delay)
  }
  function showPrompt(){
    let text
    if(message==='right'){
      text='✓ '+t(q.key)+(q.pairs?' + '+t('neck'):'')
      const streak=timed?run.streak:state.first
      if(streak>1)text+=' · '+t('streak',{n:streak})
      if(timed&&run.streak%5===0)text+='  '+t('plus')
    }else if(message==='hint')text=(clue===2?t('look')+' · ':'')+t(q.key)+(q.pairs?' + '+t('neck'):'')
    else if(message==='ask'&&q?.pairs)text=t('pairing')
    else if(message==='ask'&&!timed&&q?.group?.length)text=t('unique')
    else if(message==='ask'&&!timed&&state.first>1)text='★ '+t('streak',{n:state.first})
    else if(message==='ask'&&timed&&run.streak)text=t('streak',{n:run.streak})
    else if(message==='ask'&&!timed&&state.index===0)text=t(message)+' · '+BooplandI18n.t('oddLens.zoom')
    else text=t(message)
    $('#prompt').textContent=text
    $('#prompt').className=['lost','miss','over'].includes(message)?'error':''
  }
  function controls(){
    shell.classList.toggle('timed',timed)
    for(const id of ['album','prints','hint'])$('#'+id).hidden=timed
    for(const id of ['clock','run','pause'])$('#'+id).hidden=!timed
    $('#calm').setAttribute('aria-pressed',!timed)
    $('#rush').setAttribute('aria-pressed',timed)
    $('#album span').textContent=(state.page+1)+'/12'
    for(const key of ['album','hint']){
      const label=t(key)+(key==='album'?' · '+t('progress',{n:state.page+1,i:state.index+1}):'')
      $('#'+key).setAttribute('aria-label',label)
      $('#'+key).title=label
    }
    $('#prints').innerHTML=Array.from({length:6},(_,i)=>'<svg class="'+(i<state.index?'done':i===state.index?'now':'')+'"><use href="#pawprint"/></svg>').join('')
    if(timed){
      $('#run b').textContent=run.score
      $('#run').setAttribute('aria-label',t('score',{n:run.score}))
    }
    tiles.forEach((tile,i)=>tile.setAttribute('aria-label',t('pick',{n:i+1})))
  }
  function layout(){
    const w=field.clientWidth,h=field.clientHeight
    if(!w||!h||!q)return
    let size=0,rows=0
    for(let k=2;k<=8;k++){
      if(q.count%k||q.count/k<2)continue
      const d=Math.min(w/k,h/(q.count/k))
      if(d>size){size=d;cols=k;rows=q.count/k}
    }
    // A short phone fits 6 + 6 + 4 at a larger size than four rows of four.
    if(q.count===16&&w/h>1.55){
      cols=6;rows=3;size=Math.min(w/cols,h/rows)
    }
    tiles[12]?.style.removeProperty('grid-column')
    if(q.count===16&&cols===6)tiles[12].style.gridColumn='2'
    const cw=Math.floor(Math.min(w/cols,size*1.26)),ch=Math.floor(Math.min(h/rows,size*1.21))
    board.style.gridTemplateColumns='repeat('+cols+','+cw+'px)'
    board.style.gridTemplateRows='repeat('+rows+','+ch+'px)'
    const side=Math.floor(Math.min(cw,ch,246))+'px'
    for(const tile of tiles){
      tile.style.setProperty('--side',side)
      tile.firstChild.style.width=side
    }
  }
  new ResizeObserver(layout).observe(field)
  const lens=document.createElement('canvas')
  lens.id='lens';lens.hidden=true;lens.width=lens.height=360
  lens.setAttribute('aria-hidden','true')
  document.body.append(lens)
  let hold, suppress=false
  function magnify(x,y){
    const tile=document.elementFromPoint(x,y)?.closest('.tile')
    if(!tile||!board.contains(tile))return
    const first=hold?.first
    const compare=!!first&&first!==tile
    const width=compare?720:360
    if(lens.width!==width)lens.width=width
    lens.classList.toggle('compare',compare)
    const ctx=lens.getContext('2d')
    ctx.clearRect(0,0,width,360)
    if(compare){
      ctx.drawImage(first.firstChild,16,16,328,328)
      ctx.fillStyle='#d1bc94';ctx.fillRect(359,58,2,244)
    }
    ctx.drawImage(tile.firstChild,compare?376:16,16,328,328)
    lens.hidden=false
    const w=lens.offsetWidth,h=lens.offsetHeight
    lens.style.left=Math.max(2,Math.min(innerWidth-w-2,x-w/2))+'px'
    const top=y>innerHeight/2?y-h-30:y+30
    lens.style.top=Math.max(2,Math.min(innerHeight-h-2,top))+'px'
  }
  function releaseLens(){
    clearTimeout(hold?.timer);hold=null;lens.hidden=true
  }
  board.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button||modal||phase!=='play')return
    releaseLens();suppress=false
    hold={x:e.clientX,y:e.clientY,id:e.pointerId,first:e.target.closest('.tile')}
    hold.timer=setTimeout(()=>{suppress=true;magnify(hold.x,hold.y)},260)
  })
  window.addEventListener('pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    hold.x=e.clientX;hold.y=e.clientY
    if(suppress)magnify(hold.x,hold.y)
  })
  for(const name of ['pointerup','pointercancel'])window.addEventListener(name,e=>{
    if(e.pointerId===hold?.id)releaseLens()
  })
  window.addEventListener('blur',releaseLens)
  window.addEventListener('keyup',e=>{if(e.key==='Shift'&&hold?.id==='keyboard')releaseLens()})
  board.addEventListener('focusout',e=>{if(!board.contains(e.relatedTarget)&&hold?.id==='keyboard')releaseLens()})
  board.addEventListener('click',e=>{
    if(suppress&&e.detail){e.stopPropagation();suppress=false}
  },true)
  board.addEventListener('contextmenu',e=>e.preventDefault())
  function newBoard(){
    releaseLens()
    clearTimeout(advanceTimer)
    phase='play';clue=0
    if(timed){
      const stage=run.score<24?Math.floor(run.score/2):6+rand(6)
      const pool=pages[stage].map((_,i)=>i).filter(i=>decode(pages[stage][i]).a!==q?.a)
      q=deal(stage,pick(pool),q?.odd,true)
    }else{
      if(!state.question){
        state.question=deal(state.page,state.index,q?.odd,state.stars[state.page]>0)
        save()
      }
      q=state.question
    }
    const restore=board.contains(document.activeElement)&&board.matches(":focus-within")&&document.activeElement.matches(":focus-visible")
    images=[q.common,q.different].map(s=>Sketch.paint(q.a,s))
    const group=new Set(Array.isArray(q.group)?q.group:[])
    if(group.size!==7||group.has(q.odd)||[...group].some(i=>!Number.isInteger(i)||i<0||i>=q.count))group.clear()
    if(group.size){
      const third=[0,1,2,3].find(v=>v!==q.common[q.key]&&v!==q.different[q.key])
      images.push(Sketch.paint(q.a,{...q.common,[q.key]:third}))
    }
    if(q.pairs&&(!Array.isArray(q.pairs)||q.pairs.length!==q.count||
      q.pairs.some((v,i)=>!Number.isInteger(v)||v<0||v>3||(v===3)!==(i===q.odd))||
      [0,1,2].some(v=>q.pairs.filter(x=>x===v).length<2)))q.pairs=null
    const alternate=(q.scarves||q.pairs)&&!timed?[q.common,q.different].map(s=>
      Sketch.paint(q.a,{...s,neck:s.neck===1?3:1})):null
    tiles=Array.from({length:q.count},(_,i)=>{
      const b=document.createElement('button'),canvas=document.createElement('canvas')
      canvas.width=canvas.height=images[0].width
      const face=q.pairs?q.pairs[i]%2:Number(i===q.odd)
      const secondScarf=q.pairs?q.pairs[i]>=2:i%2
      canvas.getContext('2d').drawImage(group.has(i)?images[2]:alternate&&secondScarf?alternate[face]:images[face],0,0)
      b.className='tile'
      b.append(canvas)
      b.addEventListener('click',()=>choose(i))
      return b
    })
    board.replaceChildren(...tiles)
    controls();prompt();layout()
    if(restore)tiles[0].focus({preventScroll:true})
    if(timed){
      run.at=performance.now();tick()
      if(document.hidden||run.pauseNext){run.pauseNext=false;stopClock('pause')}
    }
  }
  function circle(){
    const d=q.different,o=q.common
    const pos={
      ear:[149,42,32,31],tail:[(d.tail===2?o:d).tail===1?36:164,146,28,36],
      eyes:[100,91,49,18],mouth:[100,113,20,15],hat:[100,34,43,30],
      paw:[39,136,25,31],mark:[d.mark===2?148:52,64,21,21],
      bib:[100,154,26,20],neck:[100,142,60,20]
    }
    const [x,y,w,h]=pos[q.key]
    return '<svg class="circle" style="width:var(--side)" viewBox="0 0 200 200" aria-hidden="true">'+
      '<path pathLength="400" d="M164 35C100 -16 8 22 7 108C6 211 180 224 191 116Q196 53 143 27"/>'+
      '<path class="rays" d="M164 24l9 -15m1 21l17 -8m-9 18h14"/>'+
      '<path class="detail" d="M'+(x-w)+' '+y+'a'+w+' '+h+' -5 1 0 '+(w*2)+' 0a'+w+' '+h+' -5 1 0 -'+(w*2)+' 0"/></svg>'
  }
  function reveal(){
    tiles.forEach((tile,i)=>tile.classList.add(i===q.odd?'found':'dim'))
    if(!tiles[q.odd].querySelector('svg'))tiles[q.odd].insertAdjacentHTML('beforeend',circle())
  }
  function choose(i){
    if(phase!=='play'||modal||tiles[i].classList.contains('miss'))return
    if(timed&&updateClock())return
    if(i!==q.odd){
      tiles[i].classList.add('miss')
      if(timed){
        run.streak=0;run.ms-=3000
        prompt('lost',850)
        updateClock()
      }else{
        state.perfect=false;state.first=0;q.assisted=true;save()
        prompt('miss',900)
      }
      return
    }
    const finished=!timed&&state.index===5
    releaseLens();phase='reveal'
    if(timed){
      cancelAnimationFrame(frame)
      run.score++;run.streak++
      run.peak=Math.max(run.peak,run.streak)
      if(run.streak%5===0)run.ms+=3000
      paintTime()
      $('#run b').textContent=run.score
    }else{
      state.first=q.assisted?0:state.first+1
      $('#prints .now').setAttribute('class','done')
      state.question=null
      if(state.index===5){
        readAlbum()
        const {page,perfect}=state
        const old=state.stars[page]
        state.stars[page]=Math.max(old,perfect?2:1)
        const next=window.BooplandFeed ? -1 : state.stars.indexOf(0)
        changePage(next>=0?next:(page+1)%12)
        result={page,perfect,old,full:!old&&state.stars.every(Boolean)}
      }else state.index++
      save()
    }
    reveal();prompt('right')
    advanceTimer=setTimeout(()=>{
      if(!timed&&finished)open('win')
      else newBoard()
    },timed?520:820)
  }
  $('#hint').onclick=()=>{
    if(phase!=='play'||timed)return
    state.perfect=false;state.first=0;q.assisted=true;save()
    clue=Math.min(2,clue+1)
    prompt('hint')
    if(clue===2)reveal()
  }
  board.onkeydown=e=>{
  if (e.ctrlKey || e.altKey || e.metaKey) return;
    const i=tiles.indexOf(e.target)
    if(i<0)return
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key]
    if(!step)return
    e.preventDefault()
    const next=tiles[(i+step+q.count)%q.count]
    if(e.shiftKey&&phase==='play'&&!modal&&!hold)hold={id:'keyboard',first:tiles[i]}
    next.focus({preventScroll:true})
    if(hold?.id==='keyboard'){
      const rect=next.getBoundingClientRect()
      magnify(rect.x+rect.width/2,rect.y+rect.height/2)
    }
  }

  function paintTime(){
    $('#clock b').textContent=Math.max(0,Math.ceil(run.ms/1000))
    $('#clock i').style.transform='scaleX('+Math.max(0,Math.min(1,run.ms/30000))+')'
    $('#clock').classList.toggle('low',run.ms<6000)
  }
  function updateClock(){
    const now=performance.now()
    run.ms-=now-run.at;run.at=now
    paintTime()
    if(run.ms>0)return false
    releaseLens();phase='over';cancelAnimationFrame(frame)
    const latest=load()
    if(latest)records(state,latest)
    run.record=run.score>state.best
    state.best=Math.max(state.best,run.score)
    state.chain=Math.max(state.chain,run.peak)
    save();reveal()
    prompt(message==='lost'?'lost':'over')
    advanceTimer=setTimeout(()=>open('over'),980)
    return true
  }
  function tick(){
    cancelAnimationFrame(frame)
    if(!timed||phase!=='play'||paused||document.hidden)return
    if(!updateClock())frame=requestAnimationFrame(tick)
  }
  function startRush(){
    close()
    timed=true;paused=false
    run={ms:30000,score:0,peak:0,streak:0}
    newBoard()
  }
  function relax(){
    close()
    timed=false;paused=false
    cancelAnimationFrame(frame)
    newBoard()
  }
  function stopClock(kind){
    if(modal||phase!=='play')return
    if(timed){
      if(updateClock())return
      paused=true;cancelAnimationFrame(frame)
    }
    open(kind)
  }
  function resume(){
    const was=modal
    close()
    if(was==='win'||was==='over'){relax();return}
    if(timed&&paused){
      paused=false;run.at=performance.now();tick()
    }
  }
  $('#rush').onclick=()=>stopClock(timed?'pause':'ready')
  $('#calm').onclick=()=>{if(timed)stopClock('pause');else stopClock('album')}
  $('#pause').onclick=()=>stopClock('pause')
  $('#help').onclick=()=>stopClock('help')
  $('#album').onclick=()=>stopClock('album')
  function background(){
    if(timed&&!modal){
      if(phase==='reveal')run.pauseNext=true
      else stopClock('pause')
    }
  }
  window.addEventListener('blur',background)
  document.addEventListener('freeze',background)
  window.addEventListener('pagehide',background)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)background()
  })
  window.addEventListener('keydown',e=>{
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    if(!modal&&e.key==='Escape'&&timed){e.preventDefault();stopClock('pause')}
  })
  function open(kind){
    releaseLens()
    modal=kind;focusBefore=document.activeElement
    fillModal()
    popup.showModal()
    ;(popup.querySelector('.primary,.current')||$('#close')).focus({preventScroll:true})
  }
  function close(){
    modal='';popup.close()
    if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true})
  }
  $('#close').onclick=resume
  popup.oncancel=e=>{e.preventDefault();resume()}
  function remember(){
    if(state.index===0&&state.perfect)return
    state.bookmarks??={}
    state.bookmarks[state.page]={index:state.index,perfect:state.perfect,question:state.question}
  }
  function changePage(page){
    state.page=page
    Object.assign(state,state.bookmarks?.[page]||{index:0,perfect:true,question:null})
    if(state.bookmarks)delete state.bookmarks[page]
  }
  function fillModal(){
    const pic=$('#picture'),desc=$('#description'),actions=$('#actions')
    pic.replaceChildren();desc.replaceChildren();actions.replaceChildren()
    function button(key,fn,primary=false){
      const b=document.createElement('button')
      b.textContent=t(key);b.onclick=fn
      if(primary)b.className='primary'
      actions.append(b)
    }
    function line(key,n,tag='p'){
      const node=document.createElement(tag)
      node.textContent=t(key,{n})
      desc.append(node)
      return node
    }
    function sticker(a,perfect){
      return Sketch.paint(a,{eyes:1,paw:1,hat:perfect?3:1,neck:1,tone:a%5},300)
    }
    function records(){
      line('best',state.best,'strong')
      line('top',state.chain)
    }
    let title=modal
    switch(modal){
      case 'album':{
        readAlbum()
        const grid=document.createElement('div')
        grid.id='stickers'
        state.stars.forEach((star,i)=>{
          const b=document.createElement('button')
          b.setAttribute('aria-label',t('progress',{n:i+1,i:(i===state.page?state.index:state.bookmarks?.[i]?.index??0)+1}))
          if(star){
            b.append(sticker(i,star===2))
            if(star===2)b.insertAdjacentHTML('beforeend',icon('spark'))
          }else b.textContent=i+1
          if(i===state.page)b.className='current'
          b.disabled=!window.BooplandFeed && !star&&i!==state.page&&i!==state.stars.indexOf(0)
          b.onclick=()=>{
            if(i===state.page){resume();return}
            readAlbum()
            remember()
            changePage(i)
            close();save();newBoard()
          }
          grid.append(b)
        })
        desc.append(grid)
        line('perfect')
        button('resume',resume,true)
        break
      }
      case 'help':
        pic.append(Sketch.paint(0,{ear:1,neck:1},300))
        line('ask',null,'strong')
        line('calmRule');line('compare');line('perfect');line('rushRule')
        button('resume',resume,true)
        break
      case 'ready':
        title='rush'
        pic.append(sticker(3,true))
        line('rushRule');records()
        button('go',startRush,true)
        break
      case 'pause':
        pic.append(Sketch.paint(6,{eyes:4,hat:4,neck:2,tone:1},300))
        line('score',run.score,'strong')
        line('rushRule')
        button('calm',relax);button('resume',resume,true)
        break
      case 'over':
        title=run.record?'record':'over'
        pic.append(Sketch.paint(q.a,q.different,320))
        line('score',run.score,'strong').className='big'
        line('streak',run.peak)
        records()
        button('calm',relax);button('again',startRush,true)
        break
      case 'win':
        title=result.full?'full':result.old?'clear':'sticker'
        pic.append(sticker(result.page,result.perfect))
        const p=document.createElement('strong')
        p.textContent='✓ 6 / 6'
        if(state.first>1)line('streak',state.first)
        if(result.perfect)p.insertAdjacentHTML('beforeend',' '+icon('spark'))
        else line('perfect')
        desc.prepend(p)
        button('again',()=>{
          remember()
          changePage(result.page)
          relax()
        })
        button('next',resume,true)
        break
    }
    if(memoryOnly)line('storage')
    $('#headline').textContent=t(title)
  }
  window.addEventListener('boopland:languagechange',()=>{
    controls();showPrompt()
    if(modal)fillModal()
  })
  newBoard()
})()
