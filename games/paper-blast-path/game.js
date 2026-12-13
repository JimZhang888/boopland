(() => {
  'use strict';
  const E=window.PaperBlast, I=window.BooplandI18n, $=id=>document.getElementById(id), t=(k,v)=>I.t('paperBlast.'+k,v);
  const canvas=$('scene'),ctx=canvas.getContext('2d'),SAVE='boopland-paper-blast-path-v1';
  const courier=new Image();
  courier.src='./courier-boop.webp';
  let raw=null,storageWorks=true;
  try{raw=localStorage.getItem(SAVE);}catch{storageWorks=false;}
  const loaded=raw?E.load(raw):{state:E.create(),recovered:false};
  let state=loaded.state,hasSave=!!raw&&!loaded.recovered,started=false,modal='intro',last=0,acc=0,saveAt=0;
  let pending={},held=new Set(),noticeKey=loaded.recovered?'recovered':!storageWorks?'storageOff':'readyBomb',noticeUntil=0,drawTime=0,focusBefore=null;
  state.active=false;
  const typeOrder=['pop','gust','echo'];
  const palettes=[['#fcf2df','#e1e6c5','#b5c895','#e4d5b4'],['#eef0e7','#d4e0de','#aebfbe','#d9d7bd'],['#f1ede3','#e4d7cf','#bbc8b3','#d5d9ba'],['#f0eee1','#d8e0d0','#bacbbd','#e3d3ac']];
  const texture=document.createElement('canvas');texture.width=960;texture.height=600;
  {const c=texture.getContext('2d'),rnd=E.seeded(state.seed);for(let i=0;i<3400;i++){c.fillStyle=i%2?'#67654809':'#ffffff44';c.fillRect(rnd()*960,rnd()*600,1+rnd()*3,.6+rnd());}}
  function save(){try{localStorage.setItem(SAVE,E.save(state));hasSave=true;storageWorks=true;}catch{if(storageWorks)notify('storageOff',8);storageWorks=false;}}
  function notify(key,seconds=3){noticeKey=key;noticeUntil=state.frames+seconds/E.DT;updateHud();}
  function clearInput(){held.clear();pending={};document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));}
  function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
  function paragraph(body,key,cls){body.append(node('p',t(key),cls));}
  function guide(body,type){const row=node('div',undefined,'guide-row'),icon=node('span',({pop:'✹',gust:'≋',echo:'◇'})[type],'guide-icon'),copy=node('div');copy.append(node('strong',t(type)),node('p',t(type+'Desc')));row.append(icon,copy);body.append(row);}
  function setPrimary(key,fn){$('primaryButton').textContent=t(key);$('primaryButton').onclick=fn;}
  function setSecondary(key,fn){const b=$('secondaryButton');b.hidden=!key;if(key){b.textContent=t(key);b.onclick=fn;}}
  function setModal(kind){
    if($('overlay').hidden)focusBefore=document.activeElement;
    modal=kind;state.active=false;clearInput();acc=0;$('overlay').hidden=false;
    const body=$('dialogBody');body.replaceChildren();body.scrollTop=0;setSecondary(null);$('dialogEyebrow').textContent=t('subtitle');
    if(kind==='intro'){
      $('dialogTitle').textContent=t('title');
      const img=node('img');img.src='cover-play.webp';img.alt='';img.className='intro-cover';body.append(img);
      paragraph(body,'intro','intro-copy');const how=node('div',undefined,'howto');
      ['how1','how2','how3'].forEach((k,i)=>{const d=node('div');d.append(node('b',['↔','✹','✉'][i]),node('p',t(k)));how.append(d);});body.append(how);
      if(loaded.recovered)paragraph(body,'recovered','saved-note warning');else if(hasSave)paragraph(body,'saved','saved-note');
      if(!storageWorks)paragraph(body,'storageOff','saved-note warning');
      paragraph(body,'shortkeys');
      setPrimary(hasSave?'continue':'start',resume);
      if(hasSave)setSecondary('new',()=>setModal('restart'));
    } else if(kind==='pause'){
      $('dialogTitle').textContent=t('paused');paragraph(body,'pausedText','intro-copy');paragraph(body,'shortkeys');
      const status=node('p',t('journey',{n:E.stats(state).cleared})+' · '+t('stamps',{n:E.stats(state).stamps}),'saved-note');body.append(status);
      if(!storageWorks)paragraph(body,'storageOff','warning');setPrimary('resume',resume);setSecondary('new',()=>setModal('restart'));save();
    } else if(kind==='restart'){
      $('dialogTitle').textContent=t('restartTitle');paragraph(body,'restartText','intro-copy');
      setPrimary('restartConfirm',()=>{state=E.create(state.seed);hasSave=false;saveAt=0;noticeKey='readyBomb';noticeUntil=0;save();resume();});setSecondary('cancel',()=>setModal(started?'pause':'intro'));
    } else if(kind==='help'){
      $('dialogTitle').textContent=t('help');['pop','gust','echo'].forEach(type=>guide(body,type));
      const list=node('ul',undefined,'rules-list');for(let i=1;i<=5;i++)list.append(node('li',t('rule'+i)));body.append(list);paragraph(body,'shortkeys');paragraph(body,'returnHint');setPrimary(started?'resume':'close',()=>started?resume():setModal('intro'));
    } else if(kind==='map'){
      $('dialogTitle').textContent=t('map');paragraph(body,'mapText');
      for(let c=0;c<4;c++){
        body.append(node('strong',t('chapter'+c)));const grid=node('div',undefined,'map-grid');
        for(let j=0;j<6;j++) {const id=c*6+j,r=state.rooms[id],visited=state.visited.includes(id),b=node('button',undefined,'map-cell'+(state.room===id?' current':'')+(r.cleared?' done':''));b.disabled=!visited;b.dataset.room=String(id);b.title=t('room'+id);b.setAttribute('aria-label',(id+1)+'. '+t('room'+id)+' · '+t(visited?'visited':'lockedRoom'));
          b.append(node('strong',String(id+1)+(r.cleared?' ✓':'')),node('small',r.stamp?'★':t(visited?'visited':'lockedRoom'),r.stamp?'map-mark':''));b.onclick=()=>{E.enter(state,id,true);save();noticeKey='readyBomb';noticeUntil=0;resume();};grid.append(b);}
        body.append(grid);
      }
      setPrimary('resume',resume);
    } else if(kind==='hint'){
      $('dialogTitle').textContent=t('hintTitle');paragraph(body,'hintLead');const tip=node('div',undefined,'hint-route');tip.append(node('strong',t('room'+state.room)),node('p',t('hint'+state.room)));body.append(tip);paragraph(body,'returnHint');setPrimary('resume',resume);
    } else if(kind==='gust'||kind==='echo'){
      $('dialogTitle').textContent=t(kind==='gust'?'unlockedGust':'unlockedEcho');guide(body,kind);paragraph(body,'hint'+state.room);setPrimary('resume',()=>{state.type=kind;resume();});
    } else if(kind==='win'){
      $('dialogTitle').textContent=t('winTitle');const delivery=node('div',undefined,'ending-art');
      delivery.innerHTML='<img src="courier-boop.webp" alt=""> ✉ ✓';body.append(delivery);paragraph(body,'winText','intro-copy');
      const st=E.stats(state);body.append(node('p',t(st.stamps===24?'winAll':'winSome',{n:st.stamps})));
      const stats=node('div',undefined,'ending-stats');const sec=Math.floor(state.frames*E.DT),time=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
      [[t('time'),time],[t('flowers'),st.seals+'/'+st.total],[t('postcards'),st.stamps+'/24']].forEach(([label,value])=>{const d=node('div');d.append(node('strong',value),node('span',label));stats.append(d);});body.append(stats);
      setPrimary('explore',()=>setModal('map'));setSecondary('new',()=>setModal('restart'));save();
    }
    I.apply($('overlay'));updateHud();queueMicrotask(()=>$('primaryButton').focus());
  }
  function resume(){
    if(state.won){setModal('win');return;}
    started=true;modal=null;$('overlay').hidden=true;state.active=true;acc=0;last=0;clearInput();
    (focusBefore&&focusBefore.isConnected?focusBefore:canvas).focus({preventScroll:true});updateHud();
  }
  function command(name){if(modal||state.won)return;if(name==='place'&&(!state.player.grounded||state.bomb)){notify(state.bomb?'bombPlaced':'needGround');return;}if(name==='blast'&&!state.bomb){notify('noBomb');return;}pending[name]=true;}
  function changeType(type){if(modal||!E.unlocked(state).includes(type))return;pending.type=type;state.type=type;updateHud();}
  function cycle(){const options=E.unlocked(state);changeType(options[(options.indexOf(state.type)+1)%options.length]);}
  $('helpButton').onclick=()=>setModal('help');$('mapButton').onclick=()=>setModal('map');$('pauseButton').onclick=()=>modal?resume():setModal('pause');
  $('hintButton').onclick=$('smallHint').onclick=()=>setModal('hint');
  $('placeButton').onclick=()=>command('place');$('blastButton').onclick=()=>command('blast');$('resetButton').onclick=()=>command('reset');
  document.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>changeType(b.dataset.type));
  for(const [id,direction]of [['left','left'],['right','right']]){
    const button=$(id);
    button.addEventListener('pointerdown',e=>{if(modal)return;e.preventDefault();button.setPointerCapture(e.pointerId);held.add(direction);button.classList.add('pressed');});
    const release=()=>{held.delete(direction);button.classList.remove('pressed');};
    button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);
  }
  window.addEventListener('keydown',e=>{
    if(e.key==='Tab'&&modal){const nodes=[...$('overlay').querySelectorAll('button:not(:disabled):not([hidden]),a[href]')].filter(n=>n.getClientRects().length);if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus();}return;}
    if(e.code==='Escape'){e.preventDefault();if(e.repeat)return;modal?(started?resume():setModal('intro')):setModal('pause');return;}
    if(modal)return;
    const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
    if(map[e.code]){e.preventDefault();held.add(map[e.code]);return;}
    if(['Space','KeyX','KeyB','KeyQ','KeyC','KeyR','KeyM','KeyH','ArrowDown','KeyS'].includes(e.code))e.preventDefault();
    if(e.repeat)return;
    if(e.code==='Space')command('blast');else if(e.code==='KeyX'||e.code==='KeyB')command('place');else if(e.code==='KeyQ'||e.code==='KeyC')cycle();
    else if(e.code==='KeyR')command('reset');else if(e.code==='KeyM')setModal('map');else if(e.code==='KeyH')setModal('hint');else if(e.code==='ArrowDown'||e.code==='KeyS')command('back');
  });
  window.addEventListener('keyup',e=>{if(e.code==='ArrowLeft'||e.code==='KeyA')held.delete('left');if(e.code==='ArrowRight'||e.code==='KeyD')held.delete('right');});
  window.addEventListener('blur',clearInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!modal&&!state.won)setModal('pause');last=0;clearInput();});
  window.addEventListener('pagehide',save);
  window.addEventListener('boopland:languagechange',()=>{document.title=t('title');if(modal)setModal(modal);updateHud();});
  function updateHud(){
    const room=E.ROOMS[state.room],p=state.rooms[state.room],stats=E.stats(state),options=E.unlocked(state);
    $('roomNumber').textContent=t('room',{n:state.room+1});$('roomName').textContent=t('room'+state.room);$('chapter').textContent=t('chapter'+room.chapter);
    $('chapterTitle').textContent=t('chapter'+room.chapter);$('chapterText').textContent=t('chapterText'+room.chapter);$('sideHint').textContent=t(state.room<6?'popDesc':state.room<12?'gustDesc':'echoDesc');
    $('sealStatus').textContent=t('seals',{n:p.seals.length,total:room.seals.length});$('stampStatus').textContent=t('stamps',{n:stats.stamps});$('doorStatus').textContent=t(E.ready(state)?'open':'locked')+(room.switches.length&&!E.ready(state)?' '+p.switches.length+'/'+room.switches.length:'');
    $('journeyLabel').textContent=t('journey',{n:stats.cleared});$('journeyFill').style.width=(stats.cleared/24*100)+'%';
    const expired = noticeUntil && state.frames > noticeUntil;
    const alreadyPopped = noticeKey === 'bombPlaced' && !state.bomb;
    $('noticeText').textContent=t(expired || alreadyPopped ? (state.bomb?'bombPlaced':'readyBomb') : noticeKey);
    $('placeButton').disabled=!!state.bomb||!state.player.grounded; $('blastButton').disabled=!state.bomb;$('blastButton').classList.toggle('armed',!!state.bomb);
    document.querySelectorAll('[data-type]').forEach(b=>{b.disabled=!options.includes(b.dataset.type);b.setAttribute('aria-pressed',String(state.type===b.dataset.type));b.title=t(b.dataset.type+'Desc');});
  }
  function handleEvents(events,oldRoom){
    const lookup={seal:'gotSeal',stamp:'gotStamp',checkpoint:'checkpoint',fall:'fell',reset:'reset',switch:'switched',place:'bombPlaced'};
    for(const e of events)if(lookup[e])notify(lookup[e]);
    if(events.some(e=>['seal','stamp','checkpoint','room','switch','fall','reset','win'].includes(e)))save();
    if(state.won){setModal('win');return;}
    if(state.room!==oldRoom){notify('readyBomb',4);if((state.room===6||state.room===12)&&oldRoom===state.room-1)setModal(state.room===6?'gust':'echo');}
  }
  function size(){const box=canvas.parentElement,cs=getComputedStyle(box);const w=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),h=box.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),scale=Math.max(.05,Math.min(w/E.W,h/E.H)),dpr=Math.min(2,Math.max(1.5,window.devicePixelRatio||1));canvas.style.width=Math.floor(E.W*scale)+'px';canvas.style.height=Math.floor(E.H*scale)+'px';canvas.width=Math.round(E.W*scale*dpr);canvas.height=Math.round(E.H*scale*dpr);draw();}
  new ResizeObserver(size).observe(canvas.parentElement);window.addEventListener('resize',size);
  function line(points,color='#626a56',width=1.5,fill){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
  function ellipse(x,y,rx,ry,color,stroke){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}}
  function flower(x,y,size,color,rotation=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);
    for(let a=0;a<5;a++){
      ctx.rotate(Math.PI*2/5);
      ellipse(0,-size*.69,size*.48,size*.61,color,'#a86b3d');
      ellipse(-size*.18,-size*.91,size*.1,size*.19,'#fff3c7');
    }
    ellipse(0,0,size*.4,size*.39,'#fff5cc','#a36433');ctx.restore();
  }
  function grass(x,y,color,scale=1){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);line([[0,0],[-4,-12],[-8,-16]],color,1.2);line([[0,0],[4,-20],[9,-27]],color,1.2);line([[0,0],[10,-9],[16,-12]],color,1.2);ellipse(7,-24,3,7,color);ctx.restore();}
  // Keep distant roofs below the route, with fewer seams than the folded platforms.
  function cottage(x,y,scale,roof){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    const ink='#97805b';
    line([[-41,0],[-40,-60],[-12,-85],[52,-59],[52,0]],ink,1.6,'#fff7df');
    line([[12,-59],[52,-59],[52,0],[13,-1]],ink,1,'#e9ce9f');
    line([[23,-78],[22,-98],[34,-98],[35,-75]],ink,1.5,'#e9be88');
    line([[-46,-56],[-16,-91],[33,-89],[60,-55],[10,-55],[-16,-84]],ink,2,roof);
    line([[-14,-88],[11,-55],[58,-53]],ink,1.2);
    for(let n=0;n<3;n++)line([[-7+n*8,-82+n*10],[37+n*8,-81+n*10]],'#f3e0c6',2);
    line([[-31,0],[-31,-30],[-27,-36],[-18,-37],[-13,-31],[-13,0]],ink,1.5,'#a8b38c');
    ellipse(-17,-16,1.8,1.8,ink);ellipse(-15,-59,7,7,'#f5d792',ink);
    for(const left of [-6,25]){
      line([[left,-34],[left+14,-35],[left+14,-18],[left,-17]],ink,1.5,'#ffe29e');
      line([[left+7,-34],[left+7,-18]],ink);line([[left,-25],[left+14,-26]],ink);
    }
    ctx.restore();
  }
  function grove(x,y,scale){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    for(const [dx,h] of [[-23,46],[7,75],[31,35]]){
      ellipse(dx,-h*.67,h*.31,h*.48,'#a8b988','#85936f');
      line([[dx,0],[dx-1,-h*.68]],'#867554',2);
      line([[dx-9,-h*.58],[dx,-h*.45],[dx+9,-h*.63]],'#867554',1.5);
      line([[dx-h*.18,-h*.83],[dx-h*.1,-h*.95]],'#dfe4bd',3);
    }
    ctx.restore();
  }
  function background(room){
    const pal=palettes[room.chapter],rnd=E.seeded(state.seed+room.id*7919);
    ctx.fillStyle=pal[0];ctx.fillRect(0,0,960,600);
    ellipse(805,104,44,45,'#f2d794');
    for(const [x,y] of [[106,146],[695,132],[843,82]]){
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+3,y-15,x+18,y-9,x+23,y-14);
      ctx.bezierCurveTo(x+33,y-42,x+62,y-39,x+71,y-15);
      ctx.quadraticCurveTo(x+95,y-15,x+99,y);
      ctx.fillStyle='#fff9ea';ctx.fill();ctx.strokeStyle='#ded3b8';ctx.lineWidth=1.4;ctx.stroke();
      line([[x+12,y+5],[x+81,y+4]],'#d6cab1');
    }
    ctx.save();ctx.globalAlpha=.68;
    ctx.beginPath();ctx.moveTo(0,365);ctx.bezierCurveTo(180,220,250,385,440,280);ctx.bezierCurveTo(680,145,760,370,960,255);ctx.lineTo(960,600);ctx.lineTo(0,600);ctx.fillStyle=pal[1];ctx.fill();ctx.strokeStyle='#b6b99a';ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,440);ctx.bezierCurveTo(130,360,225,460,385,400);ctx.bezierCurveTo(620,330,720,456,960,369);ctx.lineTo(960,600);ctx.lineTo(0,600);ctx.fillStyle=pal[2]+'95';ctx.fill();ctx.strokeStyle='#adb993';ctx.stroke();
    for(let i=0;i<12;i++)grass(rnd()*960,470+rnd()*48,pal[2],.6+rnd()*.5);
    ctx.globalAlpha=.54;
    if(room.chapter===0){
      grove(41,402,.84);cottage(99,402,.78,'#cb8a5b');
      grove(161,407,.56);grove(525,389,.64);
      cottage(572,394,.6,'#a2ae85');cottage(639,398,.64,'#d5965e');
      for(let i=0;i<3;i++)ellipse(95+i*9,317-i*14,5+i*2,5+i*2,'#fff9e9');
    }
    else if(room.chapter===1){for(let i=0;i<5;i++){const x=60+i*205+room.id*3%30,y=80+(i%3)*32;line([[x,y-25],[x+21,y],[x,y+30],[x-19,y]],'#839e9f',1.3,'#d5dfd6');line([[x,y-25],[x,y+50],[x+12,y+66],[x+6,y+80]],'#839e9f',1);}}
    else if(room.chapter===2){ctx.beginPath();ctx.ellipse(510,410,390,340,0,Math.PI,0);ctx.lineTo(900,520);ctx.moveTo(120,410);ctx.lineTo(120,520);ctx.strokeStyle='#9eab96';ctx.lineWidth=2;ctx.stroke();line([[510,70],[510,490]],'#9eab96',1);line([[210,240],[800,240]],'#9eab96',1);line([[150,340],[870,340]],'#9eab96',1);}
    else{for(let i=0;i<5;i++){const x=65+i*208,y=155+(i%2)*60;line([[x,y],[x+65,y-15],[x+32,y+14],[x+24,y+36]],'#96a99b',1.5,'#e8e6cc');line([[x+24,y+36],[x+34,y+8],[x+65,y-15]],'#96a99b',1);}}
    ctx.restore();ctx.drawImage(texture,0,0);
    // A stitched border emphasizes that the entire room is a paper diorama.
    ctx.setLineDash([3,7]);ctx.strokeStyle='#9d9e8033';ctx.lineWidth=1;ctx.strokeRect(11,11,938,578);ctx.setLineDash([]);
  }
  function block(b,room){
    const ground=b.id.startsWith('ground'),wall=b.id.startsWith('w'),pal=palettes[room.chapter];
    const color=ground?'#edd4ab':wall?'#b8c4b5':room.chapter===0?'#f8d99f':pal[3];
    if(!ground&&!wall)ellipse(b.x+b.w*.49,b.y+b.h+3,b.w*.48,5,'#86532825');
    line([[b.x,b.y+1],[b.x+b.w,b.y],[b.x+b.w-1,b.y+b.h],[b.x+1,b.y+b.h]],ground||wall?'#877355':'#8c542d',2.2,color);
    line([[b.x+4,b.y+4],[b.x+b.w-5,b.y+3]],'#f7e8cdb0',1.2);
    if(ground){
      line([[b.x+1,b.y+9],[b.x+b.w-1,b.y+8]],'#a88b65',1.6);
      const folds=Math.max(1,Math.round(b.w/112)),step=(b.w-4)/folds;
      for(let i=0;i<folds;i++){
        const x=b.x+2+step*i,right=x+step,mid=(x+right)*.5;
        line([[x,b.y+10],[mid-2,b.y+35],[right,b.y+9]],'#d9b789',1.1,'#f5dfba');
        line([[x,b.y+11],[mid-2,b.y+36],[x,b.y+79]],'#d6b78c',1,'#e6c69e');
        line([[mid+1,b.y+38],[right-3,b.y+16]],'#fff0cd',2);
      }
    }
    else if(wall){for(let y=b.y+7;y<b.y+b.h;y+=13)line([[b.x+3,y],[b.x+b.w-3,Math.max(b.y+3,y-8)]],'#8e9e88',1);}
    else{
      line([[b.x+1,b.y+b.h],[b.x+10,b.y+1],[b.x+23,b.y+b.h]],'#af8756',1,'#ebc98e');
      line([[b.x+10,b.y+2],[b.x+24,b.y+b.h-2],[b.x+b.w-4,b.y+b.h-3]],'#fff5da',1.5);
      const right=b.x+b.w;
      line([[b.x+14,b.y+4],[right-18,b.y+3],[right-33,b.y+18],[b.x+26,b.y+19]],'#d29c60',1,'#fff0c8');
      line([[right-31,b.y+19],[right-17,b.y+4],[right-2,b.y+19]],'#c68d54',1,'#e6b174');
      line([[b.x+b.w-16,b.y],[b.x+b.w-2,b.y+12],[b.x+b.w-17,b.y+11]],'#8c876b',1.1,'#f8f2d9');}
  }
  function barrier(b){const hard=b.kind==='hard';line([[b.x,b.y],[b.x+b.w,b.y+2],[b.x+b.w-1,b.y+b.h],[b.x+1,b.y+b.h]],hard?'#987c79':'#9b845c',2,hard?'#dfc3b9':'#e8d7ad');for(let y=b.y+13;y<b.y+b.h;y+=30){line([[b.x+3,y],[b.x+b.w-4,y+9],[b.x+4,y+17]],hard?'#bd9d94':'#bea77c',1);if(hard)line([[b.x+5,y],[b.x+b.w-6,y+9]],'#bd9d94',1);}const y=b.y+b.h*.42;line([[b.x+b.w/2,y-9],[b.x+b.w-3,y],[b.x+b.w/2,y+9],[b.x+3,y]],hard?'#977577':'#a48c62',1.4,hard?'#f2e1da':'#f7ebca');}
  function switchArt(sw,active){ctx.save();ctx.translate(sw.x,sw.y);line([[0,0],[1,35]],'#828e76',2);if(sw.type==='gust'){ctx.save();ctx.rotate(active?drawTime*.002:Math.PI/6);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);line([[0,0],[3,-23],[19,-15]],'#718b8f',1.5,active?'#abc7bc':'#c9dce0');}ctx.restore();ellipse(0,0,4,4,active?'#647e5d':'#d5bd82','#758470');}else{flower(0,0,15,active?'#c6d2b6':'#dfbfba');line([[-7,8],[-6,17],[6,17],[7,8]],'#94797b',1.5,'#eedace');ellipse(0,18,2,3,'#998060');}if(active){line([[-6,-30],[-1,-25],[8,-35]],'#567653',2);}ctx.restore();}
  function envelope(x,y,open,final){
    if(final){line([[x-14,y+3],[x-5,y-89],[x+42,y-89],[x+53,y+5]],'#7c8b79',2,'#cdd9c1');line([[x-12,y-89],[x+47,y-89],[x+41,y-105],[x-6,y-105]],'#7c8b79',2,'#e2c693');line([[x+1,y-105],[x+1,y-129],[x+35,y-129],[x+35,y-105]],'#7c8b79',2,'#f2e4b5');line([[x-5,y-129],[x+19,y-145],[x+42,y-129]],'#7c8b79',2,'#aebfa5');if(open){flower(x+20,y-151,19,'#f3df9f');}}
    line([[x-3,y+4],[x+58,y],[x+61,y+70],[x,y+73]],open?'#557e42':'#896038',2.4,'#fff2ce');
    line([[x-2,y+6],[x+29,y+40],[x+58,y+2]],'#b17a41',1.9,'#ffe1a6');
    line([[x+2,y+5],[x+28,y+34],[x+54,y+4]],'#fffae2',2.3);
    line([[x,y+71],[x+23,y+42]],'#9ea184',1);line([[x+60,y+70],[x+36,y+41]],'#9ea184',1);
    ellipse(x+30,y+38,10,10,open?'#719445':'#b97337');ellipse(x+30,y+38,7.6,7.6,open?'#719445':'#b97337',open?'#e7da8a':'#efe0bb');
    if(open){
      line([[x+24,y+38],[x+28,y+43],[x+36,y+32]],'#fffde2',2.4);
      for(const n of [-1,0,1])line([[x+30+n*10,y-10],[x+30+n*17,y-21]],'#718843',2.5);
    }else{
      line([[x+27,y+37],[x+27,y+34],[x+30,y+32],[x+33,y+34],[x+33,y+37]],'#ffedbc',1.7);
      ctx.fillStyle='#ffedbc';ctx.fillRect(x+26,y+37,8,6);
    }
  }
  function stamp(x,y,collected){ctx.save();ctx.translate(x,y);if(collected)ctx.globalAlpha=.2;line([[-12,-16],[12,-16],[12,16],[-12,16]],'#7c9390',1.4,'#dae6d8');ctx.strokeStyle='#7c9390';ctx.lineWidth=.9;ctx.strokeRect(-8,-12,16,24);line([[-6,5],[-1,-3],[5,4],[8,2]],'#7c9390',1);ellipse(3,-6,2,2,'#d9bf7e');for(let y=-12;y<16;y+=6){ellipse(-12,y,1.5,1.5,'#f2efdf');ellipse(12,y,1.5,1.5,'#f2efdf');}ctx.restore();}
  function bomb(b){ctx.save();ctx.translate(b.x,b.y);if(b.type==='pop'){
      ctx.beginPath();
      ctx.moveTo(-8,4);ctx.bezierCurveTo(-16,-2,-9,-10,-5,-7);
      ctx.bezierCurveTo(-4,-15,6,-13,7,-7);ctx.bezierCurveTo(15,-6,14,4,8,5);
      ctx.bezierCurveTo(7,12,-5,11,-8,4);
      ctx.fillStyle='#fff2b9';ctx.fill();ctx.strokeStyle='#9e552b';ctx.lineWidth=2.5;ctx.stroke();
      line([[-6,-3],[-2,-5],[1,-3],[4,-5]],'#fff6d9',2);
      line([[-3,4],[1,2],[5,3]],'#dc9945',1.4);
    }else if(b.type==='gust'){ctx.scale(b.facing,1);line([[-12,-8],[11,0],[-12,8],[-6,0]],'#6c8c92',1.8,'#c8d9d9');line([[-13,-4],[-19,-5]],'#6c8c92',1.3);}else{line([[0,-12],[12,0],[0,11],[-11,0]],'#947277',1.8,'#d8b7bd');ellipse(0,0,3,3,'#f7e8c5');}ctx.restore();}
  function playerArt(){
    const p=state.player;
    const bob=p.grounded&&Math.abs(p.vx)>10?Math.sin(drawTime*.022)*1.1:0;
    ctx.save();ctx.translate(p.x,p.y+bob);ctx.scale(p.facing,1);
    ellipse(0,14,13,2,'#535c4825');
    if (courier.complete && courier.naturalWidth) {
      const h=48,w=h*courier.naturalWidth/courier.naturalHeight;
      ctx.drawImage(courier,-w*.57,15-h,w,h);
    } else {
      line([[-8,9],[-9,15],[-13,15]],'#606951',1.8);line([[6,10],[8,15],[12,15]],'#606951',1.8);
      line([[-12,3],[-23,0],[-22,9],[-12,8]],'#9f8255',1.1,'#d7ba7a');
      line([[-22,3],[-19,6],[-14,5]],'#ae9664',.7);
      line([[-14,-6],[-8,-14],[3,-15],[13,-8],[15,2],[8,12],[-2,14],[-12,8],[-16,0]],'#5d6753',2.1,'#fffcef');
      line([[-15,0],[-10,5],[-2,9],[8,9],[7,12],[-2,13],[-12,8]],'#dbd7b9',.45,'#e8e3cb');
      line([[-8,-12],[-4,-3],[-12,6]],'#b4b99e',1.1);line([[-4,-3],[3,5],[-1,12]],'#c0c3ad',1.1);
      line([[-4,-3],[4,-7],[10,-6]],'#c0c3ad',1.1);line([[3,5],[12,2]],'#c0c3ad',1.1);
      line([[-13,-8],[-10,-16],[-3,-18],[5,-15],[8,-10],[-2,-9]],'#657957',1.15,'#8eaa7c');
      line([[-9,-13],[-6,-15],[-2,-15]],'#aebd8f',.7);
      ellipse(5,-3,1.6,2.2,'#48513f');ellipse(11,-2,1.4,2.1,'#48513f');ellipse(4,2,2.2,1.2,'#dcc1a4');
      line([[6,4],[9,5],[11,3]],'#685b4b',1);
    }
    ctx.restore();
    if(state.room===0&&state.frames<1800){line([[p.x-5,p.y-44],[p.x,p.y-38],[p.x+5,p.y-44]],'#8c9b76',2);}
  }
  function draw(){
    if(!ctx)return;ctx.setTransform(canvas.width/960,0,0,canvas.height/600,0,0);ctx.lineCap='round';ctx.lineJoin='round';const room=E.ROOMS[state.room],prog=state.rooms[state.room];background(room);
    for(const b of [...room.ground,...room.walls,...room.platforms])block(b,room);
    for(const b of room.barriers)if(!prog.broken.includes(b.id))barrier(b);
    room.pods.forEach((pod,i)=>{if(i){ctx.setLineDash([3,6]);line([[room.pods[i-1].x,room.pods[i-1].y],[pod.x,pod.y]],'#b59da0',1);ctx.setLineDash([]);}line([[pod.x,pod.y-27],[pod.x,pod.y-10]],'#b0a08c',1);ellipse(pod.x,pod.y,10,13,prog.pods.includes(pod.id)?'#bacaa6':'#e0c7cb','#a1868a');line([[pod.x-5,pod.y+2],[pod.x+5,pod.y+2]],'#a1868a',1);ellipse(pod.x,pod.y+12,3,3,'#aa8d71');});
    for(const sw of room.switches)switchArt(sw,prog.switches.includes(sw.id));
    for(const seal of room.seals)if(!prog.seals.includes(seal.id))flower(seal.x,seal.y+Math.sin(drawTime*.002+seal.x)*2,13,'#ffba4e',.15);
    stamp(room.stamp.x,room.stamp.y,prog.stamp);
    const cp=room.checkpoint,active=state.checkpoint.x===cp.x;line([[cp.x-38,cp.y+12],[cp.x-38,cp.y-40]],'#79866c',1.8);line([[cp.x-37,cp.y-39],[cp.x-6,cp.y-33],[cp.x-36,cp.y-20]],'#81906f',1.5,active?'#b5c99d':'#e9e6ce');if(active)line([[cp.x-31,cp.y-31],[cp.x-27,cp.y-26],[cp.x-20,cp.y-33]],'#547249',1.6);
    envelope(890,447,E.ready(state),state.room===23);
    if(!E.ready(state)){line([[868,435],[888,434],[886,520],[866,520]],'#8d8c71',1.5,'#c7d0b2');for(let y=444;y<517;y+=15)line([[869,y],[884,y-6]],'#9eaa8b',1);}
    if(state.room>0){ctx.globalAlpha=.65;line([[10,479],[39,478],[40,518],[10,518]],'#8c967d',1,'#e7e4d1');line([[29,491],[20,498],[29,505]],'#7d8a6c',1.7);ctx.globalAlpha=1;}

    for(const e of state.effects){const k=e.age/.6,spec=E.TYPES[e.type],rad=(e.relay?162:spec.radius)*Math.min(1,.12+k*1.5);ctx.save();ctx.globalAlpha=(1-k)*.7;const color=e.type==='pop'?'#bea164':e.type==='gust'?'#789ea5':'#b08a97';if(e.type==='gust'){for(let i=-2;i<=2;i++){line([[e.x,e.y+i*4],[e.x+e.facing*rad*.55,e.y+i*rad*.12],[e.x+e.facing*rad,e.y+i*rad*.22]],color,2.5*(1-k)+.5);}}else{const pts=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,r=rad*(.91+Math.sin(a*12)*.07);pts.push([e.x+Math.cos(a)*r,e.y+Math.sin(a)*r]);}line(pts,color,2);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;line([[e.x+Math.cos(a)*rad*.6,e.y+Math.sin(a)*rad*.6],[e.x+Math.cos(a)*rad*.8,e.y+Math.sin(a)*rad*.8]],color,1.5);}}ctx.restore();}
    playerArt();
    // Placed pieces share the courier's footprint. Leave their silhouettes in front.
    if(state.bomb){
      const {x,y}=state.bomb;
      ellipse(x,y+5,17,3,'#a67b4e48');
      bomb(state.bomb);
      for(const side of [-1,1])line([[x+side*15,y-8],[x+side*21,y-15]],'#af6634',2.8);
    }
    ctx.globalAlpha=1;
  }
  function frame(now){
    if(!last)last=now;const elapsed=Math.min(.05,(now-last)/1000);last=now;
    if(state.active&&!modal&&!state.won){acc+=elapsed;let steps=0;while(acc>=E.DT&&steps<7){const before=state.room;const input={move:(held.has('right')?1:0)-(held.has('left')?1:0),...pending};pending={};E.step(state,input);acc-=E.DT;steps++;if(state.events.length)handleEvents([...state.events],before);if(modal)break;}if(state.frames-saveAt>240){saveAt=state.frames;save();}updateHud();}
    if(!document.hidden){drawTime=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:now;draw();}requestAnimationFrame(frame);
  }
  // Read-only snapshot for reproducible browser QA, never a gameplay shortcut.
  window.PaperBlastGame=Object.freeze({snapshot:()=>({room:state.room,player:{...state.player},type:state.type,bomb:state.bomb?{...state.bomb}:null,stats:E.stats(state),checkpoint:{...state.checkpoint},frames:state.frames,won:state.won,paused:!!modal,modal,visited:[...state.visited],save:E.save(state)})});
  document.title=t('title');I.apply();updateHud();setModal(state.won?'win':'intro');size();requestAnimationFrame(frame);
})();
