(() => {
  'use strict';
  const sketches = Object.create(null);
  if (typeof Image === 'function') {
    for (const key of 'canvas-tent copper crystal basalt'.split(' ')) {
      const image = new Image();
      image.src = './' + key + '.webp';
      sketches[key] = image;
    }
  }
  const E=window.DeepDig,I=window.BooplandI18n,KEY='boopland-deep-dig-notebook-v1';
  I.register('deep-dig',window.DeepDigMessages);
  const t=(key,values)=>I.t('deep-dig.'+key,values), $=id=>document.getElementById(id);
  let raw=null,storageOK=true;
  try{raw=localStorage.getItem(KEY);}catch{storageOK=false;}
  const restored=raw?E.deserialize(raw):{state:E.newGame(),ok:true};
  let state=restored.state,started=false,modalType='',priorFocus=null,facing=1;
  let notice={key:raw&&!restored.ok?'saveBroken':!storageOK?'saveOff':'hint',values:{},warn:!restored.ok||!storageOK};
  const canvas=$('mine'),ctx=canvas.getContext('2d');
  const miner=new Image();
  miner.addEventListener('load',draw);
  miner.src='./miner.webp';
  let camera={x:0,y:0,tile:40,width:0,height:0};
  const palette=[['#edca8c','#d5a968','#985c37'],['#dfb584','#c79968','#a49c85'],['#accacb','#a3b8b2','#7d9994'],['#d6ad86','#c4ae83','#9f875e']];
  const mineralColors=['#c37947','#fff1ce','#598e9d','#d59230'];
  function save(){try{localStorage.setItem(KEY,E.serialize(state));storageOK=true;}catch{storageOK=false;} $('save-status').textContent=t(storageOK?'saved':'saveOff');}
  function inform(key,values={},warn=false){notice={key,values,warn};renderNotice();}
  function renderNotice(){let values={...notice.values};if(values.zone!==undefined)values.mineral=t('ore'+values.zone);if(typeof values.relic==='number')values.relic=t('relic'+values.relic);$('notice').textContent=t(notice.key,values);$('notice').classList.toggle('warning',notice.warn);}
  function renderUI(){
    document.title=t('title');I.apply();
    $('energy').textContent=state.energy+'/'+E.battery(state);$('bag').textContent=E.load(state)+'/'+E.capacity(state);$('coins').textContent=state.money;$('depth').textContent=state.y+' m';
    $('energy-fill').style.width=(state.energy/E.battery(state)*100)+'%';$('bag-fill').style.width=(E.load(state)/E.capacity(state)*100)+'%';
    document.querySelector('.energy').classList.toggle('low',state.energy<=Math.ceil(E.battery(state)*.2));
    $('region').textContent=t(state.y===0?'shop':'zone'+E.zone(state.y));
    $('map-stamp').textContent=t('zone'+E.zone(state.y))+' · '+(E.zone(state.y)*16+1)+'–'+((E.zone(state.y)+1)*16)+' m · x='+state.x;
    const goal=E.goals(state)[Math.min(state.completed,11)];
    $('goal-number').textContent=String(Math.min(state.completed+1,12)).padStart(2,'0')+'/12';
    $('goal-text').textContent=t(state.completed===12?'allDone':goal.key);
    $('goal-count').textContent=state.completed===12?'✓':t('progress',{value:Math.min(goal.value,goal.target),target:goal.target});
    $('goal').setAttribute('aria-label',t('notebook')+' · '+$('goal-text').textContent);
    $('cell-count').textContent=state.cell;
    $('return').disabled=state.y===0||state.phase!=='playing';$('cell').disabled=state.y===0||state.cell===0||state.energy===E.battery(state)||state.phase!=='playing';
    $('camp').disabled=state.phase!=='playing';
    document.querySelectorAll('[data-dir]').forEach(b=>b.disabled=state.phase!=='playing');
    $('save-status').textContent=t(storageOK?'saved':'saveOff');
    $('help').title=t('help');renderNotice();draw();
  }
  function act(action){
    if(!started||modalType)return;
    const before=state.completed,r=E.perform(state,action);
    if(r.ok&&action.type==='step')facing=action.dx<0?-1:1;
    if(r.ok||r.code==='dark')save();
    if(r.code==='moved'||r.code==='dug')inform('hint');else inform(r.code,r.values,!r.ok||r.code==='dark');
    if(state.completed>before&&state.phase!=='won')inform('reward',{value:E.REWARDS.slice(before,state.completed).reduce((a,b)=>a+b,0)});
    renderUI();
    if(state.phase==='stranded')openRescue();else if(state.phase==='won')openWin();
  }
  function line(points,color='#59604f',width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();}
  function poly(points,fill,stroke='#59604f',width=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  function drawRelic(cx,cy,size,id){
    ctx.save();ctx.translate(cx,cy);ctx.strokeStyle='#866e44';ctx.fillStyle='#e6c985';ctx.lineWidth=Math.max(1,size*.06);ctx.beginPath();ctx.arc(0,0,size*.43,0,Math.PI*2);ctx.fill();ctx.stroke();
    if(id===0){poly([[-size*.22,size*.18],[-size*.19,-size*.16],[size*.2,-size*.25],[size*.2,size*.05]],'#a0af80','#66734f');line([[-size*.18,size*.2],[size*.16,-size*.21]],'#66734f');}
    else if(id===1){for(let a=0;a<8;a++){const q=a*Math.PI/4;line([[0,0],[Math.cos(q)*size*.32,Math.sin(q)*size*.32]],'#926e4d',size*.06);}ctx.fillStyle='#a87956';ctx.beginPath();ctx.arc(0,0,size*.12,0,7);ctx.fill();}
    else if(id===2){poly([[0,-size*.3],[-size*.12,size*.2],[0,size*.1],[size*.13,size*.2]],'#8f6f59');}
    else{ctx.beginPath();ctx.ellipse(0,size*.05,size*.15,size*.24,.4,0,7);ctx.fillStyle='#879766';ctx.fill();line([[0,size*.18],[0,-size*.19],[size*.15,-size*.27]],'#52634a',size*.05);}
    ctx.restore();
  }
  function campsite(w, ground, tile) {
    const sky = ctx.createLinearGradient(0, ground - 3 * tile, 0, ground);
    sky.addColorStop(0, '#e2ece3'); sky.addColorStop(.8, '#fff2d8');
    ctx.fillStyle=sky; ctx.fillRect(0,0,w,ground);
    ctx.fillStyle='#ffdda2'; ctx.beginPath();
    ctx.arc(.79*w,ground-1.95*tile,.38*tile,0,2*Math.PI); ctx.fill();
    for(let i=0;i<2;i++) {
      const ridge=[[0,ground]];
      for(let x=0;x<w+tile*.5;x+=tile*.5) {
        const y=ground-tile*(1.05-.55*i+.21*Math.sin(x/tile*.88+i*3)+.11*Math.cos(x/tile*2));
        ridge.push([x,y]);
      }
      poly([...ridge,[w+tile,ground]],i?'#c8d4a9':'#d3dfc8','#9fb19380',.8);
    }
    for(let n=0;n<w/tile;n++) {
      const x=n*tile, y=ground-tile*.09;
      line([[x,y],[x+tile*.24,y-1],[x+tile*.58,y],[x+tile,y-1]],'#9dab7d',tile*.13);
      line([[x+3,y-5],[x+7,y],[x+9,y-7]],'#829368');
    }
  }
  function stoneBlock(px,py,tile,x,y,pal) {
    ctx.save(); ctx.translate(px,py); ctx.scale(tile/48,tile/48);
    const shift=(13*x+5*y)%9;
    if((x+y)%2){ctx.translate(48,0);ctx.scale(-1,1);}
    const peak=[17+shift,6], flank=[36+shift*.5,10], corner=[41,28+shift*.5];
    const face=[25,21+shift*.6], foot=[24-shift*.3,41];
    poly([[6,17],peak,flank,corner,foot,[9,35]],pal[1],pal[2],1);
    poly([[6,17],peak,flank,face,[11,24]],'#fff2ca88','#fff2ca60',.6);
    poly([face,corner,foot,[9,35]],'#71483044','#71483020',.7);
    poly([flank,corner,face],'#78442826',pal[2]+'60',.75);
    line([[9,35],face,[30,13]],pal[2]+'95',.85);
    line([[12,16],[19,11],[22,11]],'#fff7d7b0',1.3);
    for(let i=0;i<3;i++) line([[24+i*4,30],[20+i*4,36-i]],pal[2]+'90',.75);
    ctx.restore();
  }
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(w<1||h<1)return;
    const dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.lineCap='round';ctx.lineJoin='round';
    const tile=Math.max(29,Math.min(64,w/(w>700?18:10),h/7.5)),cols=w/tile,rows=h/tile;
    const camX=cols>=E.WIDTH?(E.WIDTH-cols)/2:Math.max(0,Math.min(E.WIDTH-cols,state.x-cols/2+.5)),camY=Math.max(-2,Math.min(E.HEIGHT-rows+1,state.y-rows*.43));
    camera={x:camX,y:camY,tile,width:w,height:h};
    ctx.fillStyle='#e6f1e4';ctx.fillRect(0,0,w,h);
    const point=(x,y)=>[(x-camX)*tile,(y-camY)*tile];
    if(camY<1)campsite(w,(1-camY)*tile,tile);
    for(let y=Math.floor(camY);y<Math.ceil(camY+rows);y++)for(let x=Math.floor(camX);x<Math.ceil(camX+cols);x++){
      const [px,py]=point(x,y);if(y<1){if(y===0){line([[px,py+tile-3],[px+tile,py+tile-2]],'#899c75',3);for(let k=0;k<3;k++)line([[px+k*tile/3,py+tile-2],[px+k*tile/3+2,py+tile-7]],'#91a280',1);}continue;}
      if(x<0||x>=E.WIDTH||y>=E.HEIGHT){ctx.fillStyle='#8a8e7b';ctx.fillRect(px,py,tile+1,tile+1);continue;}
      const id=E.index(x,y),c=state.map[id],hp=state.hp[id],pal=palette[c.zone];
      if(hp===0){ctx.fillStyle='#fff0cd';ctx.fillRect(px,py,tile+1,tile+1);continue;}
      ctx.fillStyle=hp===-1?'#806047':c.kind==='stone'?pal[1]:pal[0];ctx.fillRect(px,py,tile+1,tile+1);
      const j=((x*7+y*11)%5)-2;
      line([[px+1,py+tile-1],[px+tile*.56,py+tile-1.4+j*.3],[px+tile-1,py+tile-2],[px+tile,py+2]],pal[2]+'80',.8);
      line([[px+2,py+2],[px+tile*.37,py+2+j*.4],[px+tile-3,py+2]],'#fff2cd85',1.3);
      if(c.kind!=='stone' && hp>0) {
        const ox=px+tile*(.14+(j+2)*.09),oy=py+tile*(.72+.06*j);
        if(j!==1 && j!==-1)for(let k=0;k<2+(j===0);k++)line([[ox+4*k,oy],[ox+4*k+3,oy-4+k]],pal[2]+'75',.8);
        if(j!==0 && y%3!==0)line([[px+tile*.47,py+tile*.33],[px+tile*.6,py+tile*.29+j],[px+tile*.89,py+tile*.33]],pal[2]+'3b',.9);
        if(y===1)line([[px+tile*.22,py],[px+tile*.25,py+4],[px+tile*.17,py+9+j]],'#8f633f99',1);
      }
      if (hp === -1 && sketches.basalt?.naturalWidth) {
        ctx.drawImage(sketches.basalt,px,py,tile,tile);
      } else if(c.kind==='stone'||hp===-1) stoneBlock(px,py,tile,x,y,pal);
      const near=Math.abs(x-state.x)+Math.abs(y-state.y)<=5||E.DIRS.some(([dx,dy])=>x+dx>=0&&x+dx<E.WIDTH&&y+dy>=0&&y+dy<E.HEIGHT&&state.hp[E.index(x+dx,y+dy)]===0);
      if(near&&(c.kind==='ore'||c.kind==='gem')){
        const ore = sketches[c.kind==='gem' ? 'crystal' : 'copper'];
        if (ore?.naturalWidth) ctx.drawImage(ore,px+.08*tile,py+.09*tile,.84*tile,.8*tile);
        else { for(let k=0;k<(c.kind==='gem'?3:2);k++){const ox=px+tile*(.3+k*.19),oy=py+tile*(k%2?.38:.63),r=tile*(c.kind==='gem'?.15:.13);poly([[ox-r,oy],[ox-r*.3,oy-r],[ox+r*.8,oy-r*.7],[ox+r,oy+r*.5],[ox-r*.2,oy+r]],mineralColors[c.zone],pal[2]);line([[ox-r*.3,oy-r],[ox+1,oy+r*.4]],'#fff7da',.8);} }
      }
      if(c.kind==='relic'){if(near)drawRelic(px+tile/2,py+tile/2,tile*.7,c.relic);else{ctx.fillStyle='#957e55';ctx.font=(tile*.45)+'px Georgia';ctx.textAlign='center';ctx.fillText('✧',px+tile/2,py+tile*.68);}}
      if(hp>0&&hp<c.hp){line([[px+tile*.4,py+tile*.18],[px+tile*.56,py+tile*.4],[px+tile*.38,py+tile*.62],[px+tile*.65,py+tile*.83]],'#6d6856',1.6);ctx.fillStyle='#fff9';ctx.fillRect(px+5,py+tile-6,tile-10,3);ctx.fillStyle='#7a8468';ctx.fillRect(px+5,py+tile-6,(tile-10)*(1-hp/c.hp),3);}
      if(c.zone>state.upgrades.drill){ctx.fillStyle='#59615315';ctx.fillRect(px,py,tile,tile);}
    }
    // The rope network follows all open cells, including vertical ladder rungs.
    for(let y=Math.max(1,Math.floor(camY));y<Math.min(E.HEIGHT,Math.ceil(camY+rows));y++)for(let x=0;x<E.WIDTH;x++)if(state.hp[E.index(x,y)]===0){
      const [px,py]=point(x+.5,y+.5);for(const [dx,dy] of [[0,-1],[1,0]])if(x+dx<E.WIDTH&&state.hp[E.index(x+dx,y+dy)]===0){line([[px,py],[px+dx*tile,py+dy*tile]],'#ad9875',2);if(dy)for(let n=0;n<3;n++)line([[px-5,py-n*tile/3],[px+5,py-n*tile/3]],'#ad9875',1.2);}
    }
    if(camY<1){
      const [x,y]=point(7,-.25);
      if (sketches['canvas-tent']?.naturalWidth) ctx.drawImage(sketches['canvas-tent'],x,y-tile*.77,tile*2,tile*1.74);
      else { poly([[x,y+tile*.9],[x+tile,y-tile*.4],[x+tile*2,y+tile*.9]],'#c4cfb2','#6e7e61',1.5);poly([[x+tile*.65,y+tile*.9],[x+tile,y+tile*.1],[x+tile*1.35,y+tile*.9]],'#899976','#6d7c5e');line([[x+tile,y-tile*.4],[x+tile,y+tile*.1]],'#7d8c68'); }
      const [bx,by]=point(11,.37);poly([[bx,by],[bx+tile*.7,by-3],[bx+tile*.7,by+tile*.5],[bx,by+tile*.5]],'#bca985','#7c715b');line([[bx+2,by+3],[bx+tile*.65,by+1]],'#fbe3b3');
      const edge=tile*.7;
      line([[bx+3,by+4],[bx+edge-3,by+edge*.63],[bx+edge-3,by+2],[bx+3,by+edge*.63],[bx+3,by+4]],'#846044',1.15);
    }
    const [cx,cy]=point(state.x+.5,state.y+.5),r=tile*.29;
    ctx.fillStyle='#5a605320';ctx.beginPath();ctx.ellipse(cx,cy+r*.95,r*.9,r*.22,0,0,7);ctx.fill();
    ctx.strokeStyle='#4f5c4a';ctx.lineWidth=1.5;
    if (miner.complete && miner.naturalWidth) {
      const h=tile*1.06,width=h*miner.naturalWidth/miner.naturalHeight;
      ctx.save();ctx.translate(cx,cy);ctx.scale(facing,1);
      if(state.phase==='stranded')ctx.globalAlpha=.78;
      ctx.drawImage(miner,-width/2,r-h,width,h);ctx.restore();
    } else {
      poly([[cx-r*.65,cy+r*.15],[cx-r*.55,cy+r],[cx-r*.1,cy+r],[cx,cy+r*.45],[cx+r*.25,cy+r],[cx+r*.65,cy+r],[cx+r*.55,cy+r*.1]],'#738372');
      poly([[cx-r*.8,cy-r*.4],[cx-r*.9,cy+r*.2],[cx+r*.65,cy+r*.25],[cx+r*.55,cy-r*.45]],'#b28265');
      ctx.fillStyle='#dfc7a2';ctx.beginPath();ctx.arc(cx,cy-r*.6,r*.5,0,7);ctx.fill();ctx.stroke();
      poly([[cx-r*.65,cy-r*.64],[cx-r*.48,cy-r*1.1],[cx+r*.36,cy-r*1.2],[cx+r*.62,cy-r*.65]],'#d9b977');
      line([[cx-r*.38,cy-r*.91],[cx-r*.17,cy-r*.99],[cx+r*.08,cy-r*1.04]],'#f7e4ad',.75);
      line([[cx-r*.37,cy-r*.19],[cx-r*.31,cy+r*.04],[cx-r*.11,cy+r*.08]],'#d1b79b',.75);
      ctx.fillStyle=state.phase==='stranded'?'#6f6f5a':'#fff5ce';ctx.beginPath();ctx.arc(cx+r*.5,cy-r*.75,r*.18,0,7);ctx.fill();ctx.stroke();
    }
    if (!miner.naturalWidth) {
      line([[cx+facing*r*.55,cy],[cx+facing*r*1.2,cy+r*.1]],'#5d6b61',3);line([[cx+facing*r*1.2,cy+r*.1],[cx+facing*r*1.4,cy-r*.2]],'#6a7568',2);
    }
    // Adjacent target outlines make direct touch controls discoverable.
    if(state.phase==='playing')for(const [dx,dy] of E.DIRS){const x=state.x+dx,y=state.y+dy;if(x<0||x>=E.WIDTH||y<0||y>=E.HEIGHT)continue;const [px,py]=point(x,y);ctx.strokeStyle='#456340c9';ctx.lineWidth=1.25;ctx.setLineDash([3,4]);ctx.strokeRect(px+3,py+3,tile-6,tile-6);ctx.setLineDash([]);}
  }
  function node(tag,text,className){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n;}
  function modal(kind,title){
    if(!modalType)priorFocus=document.activeElement;modalType=kind;$('modal-layer').hidden=false;$('modal-title').textContent=t(title);$('modal-body').replaceChildren();$('modal-footer').replaceChildren();document.querySelector('.game-shell').inert=true;
  }
  function modalButton(key,handler,primary=true){const b=node('button',t(key),primary?'primary':'');b.addEventListener('click',handler);$('modal-footer').append(b);return b;}
  function focusModal(){requestAnimationFrame(()=>$('modal-footer').querySelector('button')?.focus());}
  function closeModal(){modalType='';$('modal-layer').hidden=true;document.querySelector('.game-shell').inert=false;priorFocus?.focus?.();draw();}
  function resume(){started=true;closeModal();save();if(state.phase==='stranded')openRescue();else if(state.phase==='won')openWin();}
  function openHelp(welcome=false){
    modal(welcome?'welcome':'help','helpTitle');
    const img=document.createElement('img');img.src='cover-art-v2.webp';img.alt='';img.className='intro-cover';$('modal-body').append(img);
    const ol=node('ol');for(let n=1;n<=5;n++)ol.append(node('li',t('help'+n)));$('modal-body').append(ol,node('p',t('controls')));
    if(!restored.ok||!storageOK)$('modal-body').append(node('p',t(!restored.ok?'saveBroken':'saveOff'),'save-note'));
    modalButton(welcome?(raw&&restored.ok?'resume':'start'):'close',resume);focusModal();
  }
  function openPause(){modal('pause','paused');$('modal-body').append(node('p',t('subtitle')),node('p',t(storageOK?'saved':'saveOff')));modalButton('resume',resume);focusModal();}
  function openRestart(){modal('restart','resetTitle');$('modal-body').append(node('p',t('resetText')));modalButton('cancel',resume,false);modalButton('reset',()=>{state=E.newGame(state.seed);started=true;closeModal();save();inform('hint');renderUI();});focusModal();}
  function openShop(){
    if(state.y!==0){inform('campOnly',{},true);return;}
    modal('shop','shop');const body=$('modal-body'),total=node('div',undefined,'shop-total');total.append(node('span',t('coins')),node('strong',String(state.money)));body.append(total,node('p',t('campIntro')));
    for(const [gear,key,icon,desc]of [['drill','drill','⚒','drillDesc'],['battery','battery','▥','batteryDesc'],['bag','pack','▱','packDesc']]){
      const level=state.upgrades[gear],price=E.PRICES[gear][level],locked=gear!=='drill'&&level>state.upgrades.drill,row=node('div',undefined,'shop-row'),info=node('div');info.append(node('h3',t(key)+' · '+t('level',{level})),node('small',t(desc)));
      const b=node('button',level===3?t('maxed'):locked?t('gearLocked',{level}):t('buy',{price}));b.disabled=level===3||locked||state.money<price;b.dataset.gear=gear;b.addEventListener('click',()=>{const r=E.perform(state,{type:'upgrade',gear});inform(r.code,r.values,!r.ok);save();renderUI();if(state.phase==='won')openWin();else openShop();});row.append(node('span',icon,'gear-icon'),info,b);body.append(row);
    }
    modalButton('close',resume);focusModal();
  }
  function drawOverview(c){
    const w=c.clientWidth,dpr=Math.min(devicePixelRatio||1,2),h=140;c.width=w*dpr;c.height=h*dpr;const q=c.getContext('2d');q.scale(dpr,dpr);q.fillStyle='#ece8d9';q.fillRect(0,0,w,h);
    const panel=w/4,size=Math.min((panel-7)/19,6),top=28;for(let z=0;z<4;z++){
      const left=z*panel+(panel-size*19)/2;q.font='12px Georgia';q.fillStyle='#56604c';q.textAlign='center';q.fillText(['I','II','III','IV'][z],z*panel+panel/2,17);
      for(let y=1;y<=16;y++)for(let x=0;x<19;x++){const yy=z*16+y,id=E.index(x,yy),cell=state.map[id];q.fillStyle=state.hp[id]===0?'#fffdf3':cell.kind==='relic'?'#b78e46':palette[z][1];q.fillRect(left+x*size,top+(y-1)*size,size-.3,size-.3);if(state.x===x&&state.y===yy){q.fillStyle='#ad6a52';q.fillRect(left+x*size-1,top+(y-1)*size-1,size+1,size+1);}}
    }
  }
  function openJournal(){
    modal('journal','notebook');const body=$('modal-body'),mini=node('canvas',undefined,'mini-map');mini.setAttribute('aria-label',t('mapLabel'));body.append(mini);requestAnimationFrame(()=>drawOverview(mini));
    body.append(node('p',t('legend')));const goals=E.goals(state);
    for(let z=0;z<4;z++){const section=node('section',undefined,'journal-region');section.append(node('h3',['I','II','III','IV'][z]+' · '+t('zone'+z)));const ul=node('ul');for(let i=z*3;i<z*3+3;i++){const g=goals[i],li=node('li',undefined,i<state.completed?'done':'');li.append(node('span',(i<state.completed?'✓ ':'○ ')+t(g.key)),node('span',t('progress',{value:Math.min(g.value,g.target),target:g.target})));ul.append(li);}section.append(ul,node('p',t('relicHint',{depth:E.RELICS[z].y,x:E.RELICS[z].x}),'lore'));if(state.relics.includes(z))section.append(node('p',t('story'+z),'lore'));body.append(section);}
    body.append(node('p',t('seed',{value:state.seed})));modalButton('close',()=>{closeModal();started=true;});focusModal();
  }
  function openRescue(){modal('rescue','lossTitle');$('modal-body').append(node('p',t('lossText')));modalButton('rescue',()=>{closeModal();started=true;act({type:'rescue'});});focusModal();}
  function openWin(){
    modal('win','winTitle');const art=node('div');art.innerHTML='<svg class="end-art" viewBox="0 0 110 120" aria-hidden="true"><g fill="none" stroke="#657359" stroke-width="2" stroke-linecap="round"><ellipse cx="55" cy="106" rx="39" ry="6" fill="#d9d9bc"/><path d="M55 103V38"/><path d="M55 65Q20 60 24 33Q54 30 55 65Z" fill="#c3d0a5"/><path d="M55 50Q58 16 88 22Q91 49 55 50Z" fill="#a7bd91"/><path d="M55 65 32 41M57 49 80 29"/><circle cx="55" cy="86" r="13" fill="#e0c285"/><path d="M55 94V80m0 5 5-5"/></g></svg>';$('modal-body').append(art,node('p',t('winText')),node('p',t('winStats',state),'end-stats'));modalButton('continueExplore',()=>{closeModal();openJournal();});modalButton('restart',openRestart,false);focusModal();
  }
  document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>{const [dx,dy]=b.dataset.dir.split(',').map(Number);act({type:'step',dx,dy});}));
  $('return').addEventListener('click',()=>act({type:'return'}));$('cell').addEventListener('click',()=>act({type:'cell'}));$('camp').addEventListener('click',openShop);$('goal').addEventListener('click',openJournal);$('help').addEventListener('click',()=>openHelp(false));$('pause').addEventListener('click',openPause);$('restart').addEventListener('click',openRestart);
  canvas.addEventListener('pointerdown',event=>{if(modalType)return;const b=canvas.getBoundingClientRect(),x=Math.floor((event.clientX-b.left)/camera.tile+camera.x),y=Math.floor((event.clientY-b.top)/camera.tile+camera.y);act({type:'step',dx:x-state.x,dy:y-state.y});});
  document.addEventListener('keydown',event=>{
    if(modalType){
      if(event.key==='Escape'&&!['welcome','rescue','win'].includes(modalType)){event.preventDefault();resume();}
      if(event.key==='Tab'){const items=[...$('modal-layer').querySelectorAll('a,button:not(:disabled)')],first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
      return;
    }
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    const k=event.key.toLowerCase(),dirs={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
    if(dirs[k]){event.preventDefault();const [dx,dy]=dirs[k];act({type:'step',dx,dy});}
    else if(k==='r'){event.preventDefault();act({type:'return'});}else if(k==='e'){event.preventDefault();act({type:'cell'});}else if(k==='p'||k==='escape'){event.preventDefault();openPause();}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!modalType&&state.phase==='playing')openPause();});
  window.addEventListener('pagehide',save);
  window.addEventListener('boopland:languagechange',()=>{renderUI();const type=modalType;if(type==='welcome'||type==='help')openHelp(type==='welcome');else if(type==='pause')openPause();else if(type==='shop')openShop();else if(type==='journal')openJournal();else if(type==='restart')openRestart();else if(type==='rescue')openRescue();else if(type==='win')openWin();});
  new ResizeObserver(draw).observe($('stage'));
  renderUI();openHelp(true);
})();
