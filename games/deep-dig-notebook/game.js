(() => {
  'use strict';
  const localStore = () => window.BooplandStorage ?? localStorage;
  const sketches = Object.create(null);
  if (typeof Image === 'function') {
    for (const key of 'canvas-tent copper crystal basalt strata'.split(' ')) {
      const image = new Image();
      image.addEventListener('load', draw);
      image.src = './' + key + '.webp';
      sketches[key] = image;
    }
  }
  const E=window.DeepDig,I=window.BooplandI18n,KEY='boopland-deep-dig-notebook-v1';
  I.register('deep-dig',window.DeepDigMessages);
  const t=(key,values)=>I.t('deep-dig.'+key,values), $=id=>document.getElementById(id);
  let raw=null,storageOK=true;
  try{raw=localStore().getItem(KEY);}catch{storageOK=false;}
  const restored=raw?E.deserialize(raw):{state:E.newGame(),ok:true};
  let state=restored.state,started=false,modalType='',priorFocus=null,facing=1;
  let notice={key:raw&&!restored.ok?'saveBroken':!storageOK?'saveOff':'hint',values:{},warn:!restored.ok||!storageOK};
  const canvas=$('mine'),ctx=canvas.getContext('2d');
  const miner=new Image();
  miner.addEventListener('load',draw);
  miner.src='./miner.webp';
  window.BooplandLoader?.waitFor(Promise.all([miner,...Object.values(sketches)].map(img=>img.decode?.().catch(()=>{}))));
  let camera={x:0,y:0,tile:40,width:0,height:0};
  const palette=[['#efd097','#dfad74','#995f38'],['#eee1c6','#ceb591','#8b7351'],['#afd6da','#88adb5','#42636d'],['#edb57f','#c88d63','#8a5533']];
  const mineralColors=['#c37947','#fff1ce','#598e9d','#d59230'];
  function save(){try{localStore().setItem(KEY,E.serialize(state));storageOK=true;}catch{storageOK=false;} $('save-status').textContent=t(storageOK?'saved':'saveOff');}
  function inform(key,values={},warn=false){notice={key,values,warn};renderNotice();}
  function renderNotice(){let values={...notice.values};if(values.zone!==undefined)values.mineral=t('ore'+values.zone);if(typeof values.relic==='number')values.relic=t('relic'+values.relic);$('notice').textContent=t(notice.key,values);$('notice').classList.toggle('warning',notice.warn);}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let pulse=null,frame=0;
  function lastStop(){return state.history[0]?.track.at(-1);}
  const pos=id=>'x'+id%E.WIDTH+' · '+Math.floor(id/E.WIDTH)+' m';
  const relics=()=>E.markers(state.seed,state.expedition);
  const doneCount=()=>state.flags.filter(v=>v===3).length;
  function pin(z){
    const next=state.flags[z];
    if(next===2)return '⚑ '+t('homeNow');
    if(state.expedition&&next<2){
      const id=E.checkpoint(state,z,next+1);
      return (next?'A✓ → B':'⚑ A')+'  '+pos(id);
    }
    if(state.carried.includes(z))return '✧ '+t('surface');
    if(state.relics.includes(z))return '';
    const {x,y}=relics()[z];return '✧ '+t('relic'+z)+' · x'+x+' · '+y+' m';
  }
  function renderUI(){
    const z=E.zone(state.y),plan=E.forecast(state),follow=!state.y&&lastStop();
    $('energy').textContent=state.energy+'/'+E.battery(state);$('bag').textContent=E.load(state)+'/'+E.capacity(state);$('coins').textContent=state.money;$('depth').textContent=state.y+' m';
    $('energy-fill').style.width=(state.energy/E.battery(state)*100)+'%';$('bag-fill').style.width=(E.load(state)/E.capacity(state)*100)+'%';
    document.querySelector('.energy').classList.toggle('low',state.energy<=Math.ceil(E.battery(state)*.2));
    $('region').textContent=state.expedition?t('trip')+' #'+state.seed:t('classic');
    $('map-stamp').textContent=t('zone'+z)+' · x'+state.x;
    $('forecast').textContent=state.y?'⇡ '+plan.steps+' · '+t('cost')+' '+plan.sale:state.expedition?'⚑ '+doneCount()+'/4':'✧ '+state.relics.length+'/4';
    $('forecast').title=t('lift',plan)+' · '+t('safe',plan);
    $('task').textContent=pin(z);
    const goal=E.goals(state)[Math.min(state.completed,11)],survey=state.completed===12&&!E.surveyDone(state);
    $('goal-number').textContent=survey?'⚑':String(Math.min(state.completed+1,12)).padStart(2,'0')+'/12';
    $('goal-text').textContent=survey?t('survey')+' · '+pin(state.flags.findIndex(v=>v<3)):t(state.completed===12?'allDone':goal.key);
    $('goal-count').textContent=survey?doneCount()+'/4':state.completed===12?'✓':t('progress',{value:Math.min(goal.value,goal.target),target:goal.target});
    $('goal').setAttribute('aria-label',t('notebook')+' · '+$('goal-text').textContent);
    $('cell-count').textContent=state.cell;
    $('lift-name').textContent=t(follow?'follow':'surface');
    $('return').firstElementChild.textContent=follow?'⇣':'⇡';
    $('return').disabled=(!state.y&&!follow)||state.phase!=='playing';
    $('return').title=follow?pos(follow):t('lift',plan);
    $('cell').disabled=!state.y||!state.cell||state.energy===E.battery(state)||state.phase!=='playing';
    $('camp').disabled=state.phase!=='playing';
    $('save-status').textContent=t(storageOK?'saved':'saveOff');
    $('help').title=t('help');renderNotice();draw();
  }
  let walk=[],walkTimer;
  function stopWalk(){
    clearTimeout(walkTimer);
    if(walk.length){walk=[];draw();}
  }
  function walkStep(){
    if(!walk.length||modalType||document.hidden||state.phase!=='playing')return stopWalk();
    const n=walk.shift(),dx=n%E.WIDTH-state.x,dy=Math.floor(n/E.WIDTH)-state.y;
    if(state.hp[n]!==0||Math.abs(dx)+Math.abs(dy)!==1)return stopWalk();
    const result=act({type:'step',dx,dy},true);
    if(!result?.ok)return stopWalk();
    if(walk.length)walkTimer=setTimeout(walkStep,155);
  }
  function act(action,walking=false){
    if(!walking)stopWalk();
    if(!started||modalType)return;
    const before=state.completed,prior=state.flags.join(),x=state.x,y=state.y;
    const r=E.perform(state,action);
    if(r.ok&&action.type==='step'){
      if(action.dx)facing=action.dx;
      if(!reduce.matches){
        pulse={at:performance.now(),dx:action.dx,dy:action.dy,moved:x!==state.x||y!==state.y,code:r.code};
        cancelAnimationFrame(frame);frame=requestAnimationFrame(animate);
      }
    }
    if(r.ok||r.code==='dark')save();
    if(r.code==='moved'||r.code==='dug'){
      if(state.y)inform('safe',E.forecast(state));
      else inform('hint');
    }else inform(r.code,r.values,!r.ok||r.code==='dark');
    if(state.completed>before&&state.phase!=='won')inform('reward',{value:E.REWARDS.slice(before,state.completed).reduce((a,b)=>a+b,0)});
    if(prior!==state.flags.join()&&state.expedition&&state.y)inform(state.flags.includes(2)?'homeNow':'survey');
    if(!y&&state.y&&E.pulsePlan(state).ok&&r.code==='dug')inform('pulseTip');
    if(state.y&&state.energy<=3&&r.ok)inform(state.cell?'danger':'surface',{},true);
    renderUI();
    if(state.phase==='stranded')openRescue();else if(state.phase==='won')openWin();
    return r;
  }
  function animate(time){
    if(!pulse||time-pulse.at>=250||document.hidden||modalType)pulse=null;
    draw();if(pulse)frame=requestAnimationFrame(animate);
  }
  function localize(){document.title=t('title');I.apply();renderUI();}

  // Pencil studies on a 48-unit grid. The same marks appear in the field guide.
  function specimen(q,kind,x,y,size,zone=0){
    q.save();q.translate(x,y);q.scale(size/48,size/48);
    q.lineJoin='round';q.lineCap='round';
    const ink=['#675a36','#766044','#3c6268','#844a27'][zone];
    const stroke=(d,fill,edge=ink,width=1.35)=>{
      const p=new Path2D(d);if(fill){q.fillStyle=fill;q.fill(p);}
      if(edge){q.strokeStyle=edge;q.lineWidth=width;q.stroke(p);}
    };
    stroke('M5 37Q25 31 43 37Q40 43 11 41Z','#60452522',null);
    if(kind==='stone'){
      stroke('M5 18L19 6L39 13L44 31L24 42L9 36Z','#b49e87');
      stroke('M6 18L19 7L38 13L25 24L12 26Z','#eddbb8');
      stroke('M9 36L25 24L43 30L24 42Z','#90795d');
      stroke('M13 20L21 13M25 24L29 14',null,'#fff2cd',1.4);
    }else if(kind==='soil'){
      stroke('M4 36Q8 21 17 25Q22 8 28 18Q42 15 44 37Q34 43 4 36Z','#b68855');
      stroke('M13 29L16 27M23 22L27 23M25 34L34 31M34 24L36 27',null,'#ffe9be',2);
    }else if(kind==='root'){
      stroke('M8 1Q22 9 23 19Q25 30 17 36L14 47L21 38L26 29L34 36L35 45L37 36Q24 20 28 18L34 11L45 9L35 8L25 14L15 1','#b9804d');
      stroke('M13 3Q25 14 24 22L22 30M27 27L34 34',null,'#ffe8aa',1.5);
      stroke('M17 23Q10 25 5 15Q15 12 17 23M30 24Q29 13 43 16Q40 25 30 24','#8aab69');
      stroke('M10 18L23 26M25 26L38 18');
    }else if(kind==='chalk'){
      stroke('M6 34L9 18L27 7L39 14L43 30L32 39L15 39Z','#d6baa0');
      stroke('M9 18L27 7L39 14L24 23Z','#fff5dc');
      stroke('M9 18L24 23L22 37L6 34Z','#f6dfbc');
      stroke('M11 24L20 27M10 30L18 32M27 29L38 20M28 35L40 27',null,'#fff9df',2.1);
      stroke('M24 8L21 14L30 15L22 22L17 27L19 29L14 37',null,ink,2);
    }else if(kind==='spring'){
      stroke('M3 33Q5 26 19 28Q36 23 44 32Q41 41 21 41Q6 41 3 33Z','#519d9e');
      stroke('M12 33Q26 41 38 31M9 31L12 30',null,'#f6ecd8',1.6);
      stroke('M23 4Q16 16 15 23C15 36 35 32 32 19Q31 15 23 4Z','#a1dde2');
      stroke('M22 13Q16 19 20 24',null,'#fffbee',2.7);
      stroke('M36 9L40 9M38 7V12',null,'#ffffe1',2);
    }else if(kind==='amber'){
      stroke('M4 33L10 12L24 5L37 10L43 30L33 40L14 41Z','#b36232');
      stroke('M10 12L24 5L37 10L31 17L16 18Z','#ffdc82');
      stroke('M16 18L31 17L36 31L23 38L11 30Z','#ef992f');
      stroke('M20 29Q14 21 29 20Q28 32 20 29Z','#fcda75');
      stroke('M16 32L26 23M5 33L11 30M33 40L36 31L43 30');
      stroke('M11 13L16 18L27 17M14 20L12 26',null,'#fff8d5',2);
    }else{
      const bright=['#ffba72','#fffbe3','#9fd0d4','#ffcb72'][zone],mid=['#d57f48','#eaddbf','#518aa7','#d88332'][zone];
      stroke('M4 32L10 24L34 20L44 32L37 40L12 41Z',ink);
      for(let k=-1;k<=1;k++){
        q.save();q.translate(23+k*8,34);q.rotate(k*.44);q.scale(.93,k===0?1:.7);
        stroke('M-6 -1L-7 -20L-1 -27L7 -21L6 -4L0 1Z',mid);
        stroke('M-6 -1L-7 -20L-1 -27L0 -20L1 -1Z',bright);
        stroke('M-7 -20L0 -18L7 -21M-4 -16L-4 -8',null,'#fff8d8',1.3);
        q.restore();
      }
    }
    q.restore();
  }
  function drawFlags(px,py,tile,c){
    if(!c.flag)return;
    ctx.save();ctx.translate(px,py);ctx.scale(tile/48,tile/48);
    const ok=state.flags[c.zone]>=c.flag;
    line([[11,41],[11,5]],'#6a4833',2.4);
    poly([[12,6],[41,9],[36,19],[41,29],[12,27]],ok?'#477659':'#b6472c','#6b4530',1.4);
    ctx.textAlign='center';ctx.font='bold 17px Georgia';ctx.fillStyle='ivory';ctx.fillText(c.flag===1?'A':'B',24,23);
    ctx.restore();
  }
  function costMarks(point,tile){
    for(const [dx,dy] of E.DIRS){
      const x=state.x+dx,y=state.y+dy;
      if(x<0||x>=E.WIDTH||y<0||y>=E.HEIGHT)continue;
      const [px,py]=point(x,y),id=E.index(x,y),c=state.map[id];
      if(state.hp[id]===-1)continue;
      const locked=c.zone>state.upgrades.drill||E.load(state)+c.weight>E.capacity(state);
      const hits=E.hits(state,id);
      ctx.strokeStyle=locked?'#985430':'#425b40';ctx.lineWidth=1.45;ctx.setLineDash([4,4]);
      ctx.strokeRect(px+2,py+2,tile-4,tile-4);ctx.setLineDash([]);
      if(!hits)continue;
      const r=Math.max(7,tile*.17),a=px+tile-r-1,b=py+tile-r-1;
      ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.fillStyle=locked||hits>=state.energy?'#954833':'#435d42';
      ctx.fill();ctx.strokeStyle='#fff2cc';ctx.lineWidth=1;ctx.stroke();
      ctx.fillStyle='#fff8e5';ctx.font='bold '+Math.round(1.47*r)+'px Georgia';ctx.textAlign='center';ctx.fillText(locked?'×':hits,a,b+r*.47);
    }
  }

  function line(points,color='#59604f',width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();}
  function poly(points,fill,stroke='#59604f',width=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  function badge(q,cx,cy,size,id){
    q.save();q.translate(cx,cy);q.scale(size/80,size/80);q.lineJoin='round';q.lineCap='round';
    const ink='#785031';
    const brush=(d,fill,color=ink,w=2)=>{
      const p=new Path2D(d);if(fill){q.fillStyle=fill;q.fill(p);}
      q.lineWidth=w;q.strokeStyle=color;q.stroke(p);
    };
    const ring=(r,fill,color=ink,w=2)=>{
      q.beginPath();q.arc(0,0,r,0,Math.PI*2);
      if(fill){q.fillStyle=fill;q.fill();}
      q.lineWidth=w;q.strokeStyle=color;q.stroke();
    };
    ring(35,'#dfa454',ink,2.7);ring(31,'#fae6ad','#ffefb9',2);ring(27,'#fff2ca','#b08550',1.5);
    brush('M-28 -16Q-19 -32 0 -32',null,'#fffbcc',2.8);
    if(id===0){
      brush('M-15 15Q-24 -10 16 -19Q22 18 -15 15Z','#9da95b','#61693d');
      brush('M-15 15L16 -19Q-18 -11 -15 15Z','#bdd082','#79834f',1.2);
      brush('M-19 22L13 -14M-10 11L-11 -3M-3 3L-3 -9M-6 6L10 4M2 -2L11 -5',null,'#687448',1.7);
    }else if(id===1){
      ring(20,'#b7d6d0','#50777a');
      for(let i=0;i<8;i++){
        brush('M-2 0L-2 -23L6 -22L3 -16L2 0Z','#ce8054');
        q.rotate(Math.PI/4);
      }
      ring(8,'#dc8954');ring(3,'#fff6cc');
    }else if(id===2){
      ring(22,'#b2c8be','#577270',1.5);
      for(let i=0;i<16;i++){
        brush(i%4?'M0 -21V-18':'M0 -21V-15',null,'#495f5d',1.5);q.rotate(Math.PI/8);
      }
      q.rotate(.45);brush('M0 -24L7 0L0 24L-7 0Z','#fff0ca');
      brush('M0 -24L7 0H-7Z','#c05e41');ring(3,'#daaa5d');
    }else{
      for(let i=0;i<12;i++){brush('M0 -25V-22',null,ink,2);q.rotate(Math.PI/6);}
      brush('M-12 4Q-11 -4 -1 -5Q15 -5 10 9C6 22 -13 20 -12 4Z','#b77644');
      brush('M-6 12Q-2 4 0 -8M-1 -6Q-17 -6 -16 -16Q0 -17 -1 -6M1 -6Q1 -20 15 -17Q12 -6 1 -6','#99ae67','#5b713e',2.1);
      brush('M-7 1L-8 6',null,'#ffda90',2.5);
    }
    q.restore();
  }
  function album(){
    const group=node('div',undefined,'collection');
    for(let z=0;z<4;z++){
      const c=node('canvas'),item=node('div');c.width=c.height=160;
      badge(c.getContext('2d'),80,80,154,z);
      const packed=state.carried.includes(z),kept=state.relics.includes(z);
      if(!kept&&!packed)c.className='missing';
      item.append(c,node('span',(kept?'✓ ':packed?'⇡ ':'')+t('relic'+z)));
      group.append(item);
    }
    return group;
  }
  function drawRelic(cx,cy,size,id){badge(ctx,cx,cy,size*1.25,id);}

  function campsite(w, ground, tile) {
    ctx.fillStyle='#fff2d8'; ctx.fillRect(0,0,w,ground);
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
    const tile=Math.max(26,Math.min(74,w/(w>700?17:10),h/7.5)),cols=w/tile,rows=h/tile;
    const camX=cols>=E.WIDTH?(E.WIDTH-cols)/2:Math.max(0,Math.min(E.WIDTH-cols,state.x-cols/2+.5)),camY=Math.max(-2,Math.min(E.HEIGHT-rows+2.1,state.y-rows*.44));
    camera={x:camX,y:camY,tile,width:w,height:h};
    ctx.fillStyle='#e6f1e4';ctx.fillRect(0,0,w,h);
    const point=(x,y)=>[(x-camX)*tile,(y-camY)*tile];
    if(camY<1)campsite(w,(1-camY)*tile,tile);
    for(let y=Math.floor(camY);y<Math.ceil(camY+rows);y++)for(let x=Math.floor(camX);x<Math.ceil(camX+cols);x++){
      const [px,py]=point(x,y);if(y<1){if(y===0){line([[px,py+tile-3],[px+tile,py+tile-2]],'#899c75',3);for(let k=0;k<3;k++)line([[px+k*tile/3,py+tile-2],[px+k*tile/3+2,py+tile-7]],'#91a280',1);}continue;}
      if(x<0||x>=E.WIDTH||y>=E.HEIGHT){ctx.fillStyle='#dfc29b';ctx.fillRect(px,py,tile+1,tile+1);continue;}
      const id=E.index(x,y),c=state.map[id],hp=state.hp[id],pal=palette[c.zone];
      if(hp===0){
        ctx.fillStyle=['#fff1d4','#fffaea','#e8f1e6','#ffdfaa'][c.zone];
        ctx.fillRect(px,py,tile+1,tile+1);
        for(const [dx,dy] of E.DIRS)if(state.hp[E.index(x+dx,y+dy)]!==0){
          const a=px+(dx+1)*tile/2,b=py+(dy+1)*tile/2;
          line([[a-dy*tile*.44,b-dx*tile*.44],[a+dy*tile*.44,b+dx*tile*.44]],'#78512c36',tile*.11);
        }
        continue;
      }
      ctx.fillStyle=hp===-1?'#806047':c.kind==='stone'?pal[1]:pal[0];ctx.fillRect(px,py,tile+1,tile+1);
      if (hp > 0 && sketches.strata?.naturalWidth) {
        ctx.globalAlpha = c.zone===0?.42:.19;
        ctx.drawImage(sketches.strata, x % 6 * 103, y % 6 * 103, 103, 103, px, py, tile, tile);
        ctx.globalAlpha = 1;
      }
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
      if(c.flag!==undefined)specimen(ctx,c.kind,px,py,tile,c.zone);
      if(near&&(c.kind==='ore'||c.kind==='gem')){
        const ore = sketches[c.kind==='gem' ? 'crystal' : 'copper'];
        if(c.kind==='ore'&&c.zone>0)specimen(ctx,'ore',px,py,tile,c.zone);else if (ore?.naturalWidth) ctx.drawImage(ore,px+.08*tile,py+.09*tile,.84*tile,.8*tile);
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
    if(state.expedition)for(let y=Math.max(1,Math.floor(camY));y<Math.min(E.HEIGHT,camY+rows);y++){
      for(let x=1;x<18;x++)drawFlags(...point(x,y),tile,state.map[E.index(x,y)]);
    }
    if(camY<1){
      const [x,y]=point(7,-.25);
      if (sketches['canvas-tent']?.naturalWidth) ctx.drawImage(sketches['canvas-tent'],x,y-tile*.77,tile*2,tile*1.74);
      else { poly([[x,y+tile*.9],[x+tile,y-tile*.4],[x+tile*2,y+tile*.9]],'#c4cfb2','#6e7e61',1.5);poly([[x+tile*.65,y+tile*.9],[x+tile,y+tile*.1],[x+tile*1.35,y+tile*.9]],'#899976','#6d7c5e');line([[x+tile,y-tile*.4],[x+tile,y+tile*.1]],'#7d8c68'); }
      const [bx,by]=point(11,.37);poly([[bx,by],[bx+tile*.7,by-3],[bx+tile*.7,by+tile*.5],[bx,by+tile*.5]],'#bca985','#7c715b');line([[bx+2,by+3],[bx+tile*.65,by+1]],'#fbe3b3');
      const edge=tile*.7;
      line([[bx+3,by+4],[bx+edge-3,by+edge*.63],[bx+edge-3,by+2],[bx+3,by+edge*.63],[bx+3,by+4]],'#846044',1.15);
    }
    if(state.phase==='playing')costMarks(point,tile);
    if(walk.length){
      const trail=[E.index(state.x,state.y),...walk].map(n=>point(n%E.WIDTH+.5,Math.floor(n/E.WIDTH)+.5));
      ctx.setLineDash([tile*.09,tile*.15]);line(trail,'#286a5b',tile*.065);ctx.setLineDash([]);
      ctx.beginPath();ctx.arc(...trail.at(-1),tile*.29,0,Math.PI*2);ctx.stroke();
    }
    const [cx,cy]=point(state.x+.5,state.y+.5),r=tile*.33;
    const phase=pulse?Math.min(1,Math.max(0,(performance.now()-pulse.at)/250)):1;
    const swing=Math.sin(Math.PI*phase);
    if(state.energy){
      const ox=cx+facing*tile*.23,oy=cy-tile*.59;
      const light=ctx.createRadialGradient(ox,oy,1,ox,oy,tile*1.55);
      light.addColorStop(0,'#fffadba8');light.addColorStop(1,'#fff1ac00');
      ctx.fillStyle=light;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(ox+facing*1.6*tile,oy+.03*tile);
      ctx.lineTo(ox+facing*.56*tile,oy+1.45*tile);ctx.fill();
    }
    if(pulse&&pulse.code!=='moved'){
      for(let i=0;i<7;i++){
        const a=i*2.4,dist=tile*(.13+phase*.55);
        const x=cx+tile*pulse.dx*.4+Math.cos(a)*dist,y=cy+tile*pulse.dy*.36+Math.sin(a)*dist+phase*phase*tile*.38;
        line([[x,y],[x+Math.cos(a)*tile*.12*swing,y+Math.sin(a)*tile*.12*swing]],i%2?'#fff8b1':'#aa633a',Math.max(.1,swing*tile*.052));
      }
    }
    ctx.fillStyle='#5a605320';ctx.beginPath();ctx.ellipse(cx,cy+r*.95,r*.9,r*.22,0,0,7);ctx.fill();
    ctx.strokeStyle='#4f5c4a';ctx.lineWidth=1.5;
    if (miner.complete && miner.naturalWidth) {
      const h=tile*1.24,width=h*miner.naturalWidth/miner.naturalHeight;
      ctx.save();ctx.translate(cx+(pulse?.dx||0)*swing*tile*.08,cy+(pulse?.moved?-.08:.055)*tile*swing);
      ctx.scale(facing,1);ctx.rotate((pulse?.moved ? .09 : .31)*swing);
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
  }
  function node(tag,text,className){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n;}
  function modal(kind,title){
    stopWalk();
    if(!modalType)priorFocus=document.activeElement;journalResize.disconnect();stopHold();modalType=kind;$('modal-layer').dataset.kind=kind;$('modal-body').scrollTop=0;$('modal-layer').hidden=false;$('modal-title').textContent=t(title);$('modal-body').replaceChildren();$('modal-footer').replaceChildren();document.querySelector('.game-shell').inert=true;
  }
  function modalButton(key,handler,primary=true){const b=node('button',t(key),primary?'primary':'');b.addEventListener('click',handler);$('modal-footer').append(b);return b;}
  function focusModal(){requestAnimationFrame(()=>$('modal-footer').querySelector('button')?.focus({preventScroll:true}));}
  function closeModal(){journalResize.disconnect();modalType='';$('modal-layer').hidden=true;document.querySelector('.game-shell').inert=false;priorFocus?.focus?.();draw();}
  function resume(){
    // Every mining action is saved already. Closing a panel is not a new turn.
    if(!started){
      try{
        const latest=localStore().getItem(KEY);
        if(latest!==raw){state=latest?E.deserialize(latest).state:E.newGame();raw=latest;renderUI();}
      }catch{storageOK=false;}
      if(!raw||!restored.ok)save();
      started=true;
    }
    closeModal();if(state.phase==='stranded')openRescue();else if(state.phase==='won')openWin();
  }
  const body=()=>$('modal-body');
  function button(text,fn,name){
    const b=node('button',text,name);b.addEventListener('click',fn);return b;
  }
  function terrainNotes(){
    const grid=node('div',undefined,'samples');
    ['root','chalk','spring','amber'].forEach((kind,z)=>{
      const row=node('div'),c=node('canvas');c.width=c.height=96;c.setAttribute('aria-hidden','true');
      specimen(c.getContext('2d'),kind,0,0,96,z);
      row.append(c,node('span',t('ground'+z)));grid.append(row);
    });
    return grid;
  }
  function openHelp(welcome=false){
    modal(welcome?'welcome':'help','helpTitle');
    const intro=node('div',undefined,'intro'),img=node('img');img.src='cover-art-v2.webp';img.alt='';
    const tips=node('div');tips.append(node('h3',t('title')),node('p',t('guide')),node('p',t('land')),node('p',t('pulseTip')));
    intro.append(img,tips);body().append(intro);
    if(!restored.ok||!storageOK)body().prepend(node('p',t(!restored.ok?'saveBroken':'saveOff'),'save-note'));
    if(welcome&&raw&&restored.ok)body().append(node('p',t(state.expedition?'trip':'classic')+' · #'+state.seed+' · '+state.completed+'/12 · '+state.y+' m','end-stats'));
    if(welcome){
      const more=node('details');more.append(node('summary',t('help')));
      const ol=node('ol');for(let n=1;n<=5;n++)ol.append(node('li',t('help'+n)));
      more.append(ol,node('p',t('controls')));body().append(more);
      modalButton(raw&&restored.ok?'resume':'start',resume);
      modalButton('trip',()=>openSeed('welcome'),false).id='expedition';
    }else{
      const ol=node('ol');for(let n=1;n<=5;n++)ol.append(node('li',t('help'+n)));
      body().append(ol,node('p',t('controls')),node('h3',t('trip')),node('p',t('rule')),terrainNotes());
      modalButton('close',resume);
    }
    focusModal();
  }
  function openPause(){
    modal('pause','paused');body().append(node('p',t('subtitle')),node('p',t(storageOK?'saved':'saveOff')));
    modalButton('resume',resume);focusModal();
  }
  function startRun(seed,mode){
    const next=E.newGame(seed,mode);
    if(state.seed===seed&&state.expedition===mode){
      const {trips,used,rescues}=state;
      if(state.phase==='won'&&mode)next.previous={trips,used,rescues};
      else if(state.previous)next.previous=state.previous;
    }
    state=next;pulse=null;facing=1;started=true;
    closeModal();save();inform(mode?'ground0':'hint');renderUI();
  }
  function openRestart(){
    modal('restart','resetTitle');
    body().append(node('p',t('resetText')),node('p',t(state.expedition?'trip':'classic')+' · #'+state.seed,'end-stats'));
    const options=node('div',undefined,'choose');
    options.append(button(t('trip')+' ↗',()=>openSeed('restart')));
    if(state.expedition)options.append(button(t('classic')+' ↗',()=>{
      modal('classic','classic');body().append(node('p',t('replace')));
      modalButton('cancel',openRestart,false);modalButton('start',()=>startRun(E.DEFAULT_SEED,false));focusModal();
    }));
    body().append(options);
    modalButton('cancel',resume,false);modalButton('reset',()=>startRun(state.seed,state.expedition));focusModal();
  }
  let seedFrom='',seedDraft='';
  function openSeed(from,draft){
    seedFrom=from;
    modal('seed','trip');
    const row=node('div',undefined,'seed-row'),input=node('input'),range=node('p',t('range'),'range');
    input.type='text';input.inputMode='numeric';input.id='seed';input.setAttribute('aria-label',t('seed',{value:''}));
    const randomSeed=()=>String(Math.floor(Math.random()*4294967296));
    input.value=seedDraft=draft??randomSeed();
    function check(){
      seedDraft=input.value.trim();
      const valid=/^[0-9]{1,10}$/.test(seedDraft)&&Number(seedDraft)<=4294967295;
      range.classList.toggle('save-note',!valid);submit.disabled=!valid;
      input.setAttribute('aria-invalid',String(!valid));
    }
    row.append(input,button('↻ '+t('roll'),()=>{input.value=randomSeed();check();},'reroll'));
    input.addEventListener('input',check);
    body().append(row,range);
    if(state.turns)body().append(node('p',t('replace'),'save-note'));
    body().append(node('p',t('rule')),terrainNotes(),node('p','☆ '+t('badges'),'badge-note'));
    modalButton('cancel',()=>from==='welcome'?openHelp(true):openRestart(),false);
    const submit=modalButton('start',()=>startRun(Number(seedDraft),true));submit.id='launch';
    check();focusModal();
  }

  function openShop(){
    if(state.y!==0){inform('campOnly',{},true);return;}
    modal('shop','shop');const body=$('modal-body'),total=node('div',undefined,'shop-total');total.append(node('span',t('coins')),node('strong',String(state.money)));body.append(total,node('p',t('campIntro')));
    for(const [gear,key,icon,desc]of [['drill','drill','⛏','drillDesc'],['battery','battery','▥','batteryDesc'],['bag','pack','▱','packDesc']]){
      const level=state.upgrades[gear],price=E.PRICES[gear][level],locked=gear!=='drill'&&level>state.upgrades.drill,row=node('div',undefined,'shop-row'),info=node('div');info.append(node('h3',t(key)+' · '+t('level',{level})),node('small',t(desc)));
      const b=node('button',level===3?t('maxed'):locked?t('gearLocked',{level}):t('buy',{price}));b.disabled=level===3||locked||state.money<price;b.dataset.gear=gear;b.addEventListener('click',()=>{const r=E.perform(state,{type:'upgrade',gear});inform(r.code,r.values,!r.ok);save();renderUI();if(state.phase==='won')openWin();else openShop();});if(level<3){
        const scales={drill:[1,2,3,4],battery:[32,52,76,104],bag:[8,12,18,26]}[gear];
        info.append(node('b',scales[level]+' → '+scales[level+1],'gain'));
      }
      row.append(node('span',icon,'gear-icon'),info,b);body.append(row);
    }
    modalButton('close',resume);focusModal();
  }
  function drawOverview(c,track=[]){
    const w=c.clientWidth;if(!w)return;
    const dpr=Math.min(devicePixelRatio||1,2),cols=w<400?2:4;
    const panel=w/cols,size=Math.min((panel-6)/19,8),row=20+16*size,h=Math.ceil(row*4/cols)+4;
    c.style.height=h+'px';c.width=w*dpr;c.height=h*dpr;
    const q=c.getContext('2d');q.scale(dpr,dpr);q.fillStyle='#f9f0d9';q.fillRect(0,0,w,h);
    for(let z=0;z<4;z++){
      const left=z%cols*panel+(panel-size*19)/2,top=18+row*Math.floor(z/cols);
      q.font='bold 12px Georgia';q.fillStyle='#56604c';q.textAlign='center';
      q.fillText(['I','II','III','IV'][z]+'   '+(z*16+1)+'–'+(z*16+16)+' m',left+size*9.5,top-4);
      const point=id=>[left+(id%19+.5)*size,top+(Math.floor(id/19)-z*16-.5)*size];
      const flags=[];
      for(let y=1;y<=16;y++)for(let x=0;x<19;x++){
        const yy=z*16+y,id=E.index(x,yy),cell=state.map[id];
        q.fillStyle=state.hp[id]===0?'#fffdf3':cell.kind==='wall'?'#796c5c':cell.flag===0?palette[z][0]:palette[z][1];
        q.fillRect(left+x*size,top+(y-1)*size,size+.2,size+.2);
        if(cell.flag)flags.push(id);
        if(cell.kind==='relic'&&state.hp[id]){
          flags.push(id);
        }
      }
      q.lineCap='round';q.lineJoin='round';q.lineWidth=size*.44;q.strokeStyle='#ae4533';q.beginPath();
      track.forEach((id,i)=>{
        if(state.map[id].zone===z)q[i&&state.map[track[i-1]].zone===z?'lineTo':'moveTo'](...point(id));
      });
      q.stroke();
      for(const id of flags){
        const [x,y]=point(id);
        if(state.map[id].kind==='relic'){
          q.fillStyle='#ffdb4f';q.strokeStyle='#77502f';q.lineWidth=1.4;
          q.beginPath();q.arc(x,y,size*.74,0,7);q.fill();q.stroke();continue;
        }
        q.beginPath();q.arc(x,y,6,0,7);q.fillStyle=state.flags[z]>=state.map[id].flag?'#44694b':'#974532';q.fill();
        q.fillStyle='white';q.font='bold 10px Georgia';q.fillText(state.map[id].flag===1?'A':'B',x,y+3);
      }
      const end=track.at(-1)??E.index(state.x,state.y);
      if(end>=19&&state.map[end].zone===z){
        q.beginPath();q.arc(...point(end),size*.72,0,7);q.fillStyle='#ab4725';q.fill();q.strokeStyle='#fff9dc';q.lineWidth=1.3;q.stroke();
      }
    }
  }
  const journalResize=new ResizeObserver(entries=>{
    for(const {target} of entries)if(target.isConnected&&target.width!==Math.floor(target.clientWidth*Math.min(devicePixelRatio||1,2)))drawOverview(target,target.route);
  });
  function chart(track=[]){
    const mini=node('canvas',undefined,'mini-map');mini.setAttribute('aria-label',t('mapLabel'));
    mini.route=track;body().append(mini);
    drawOverview(mini,track);journalResize.observe(mini);return mini;
  }
  function challenge(el,ending=false){
    if(!ending)el.append(node('p',t(state.expedition?'trip':'classic')+' · #'+state.seed+' · '+t('summary',state),'end-stats'));
    if(ending)el.append(node('p',t(state.expedition?'trip':'classic')+' · #'+state.seed+(state.expedition?' · ⚑ 4/4 · '+t('hitsTotal',{n:state.used}):''),'caption'));
    if(!state.expedition)return;
    const stars=node('div',undefined,'stars');
    t('badges').split(' / ').forEach((label,i)=>{
      const ok=[state.rescues===0,state.trips<=18,state.used<=360][i];
      stars.append(node('span',(ok?'★ ':'☆ ')+label,ok?'lit':''));
    });
    el.append(stars);
    if(state.previous)el.append(node('p',t('compare',state.previous)));
  }
  function openJournal(){
    modal('journal','notebook');
    const b=body();
    b.append(button('⌁ '+t('routes')+' · '+t('review')+' ↗',()=>openRoutes(),'journal-link'));
    chart(state.track);
    b.append(node('p',t('legend')),album());
    if(state.expedition){
      b.append(node('h3',t('survey')+' · '+doneCount()+'/4'),node('p',t('rule')),terrainNotes(),node('h3',t('pair')));
      for(let i=0;i<2;i++)b.append(node('p',(E.paired(state,i)?'✓ ':'○ ')+t('bonus'+i)));
    }
    const goals=E.goals(state);
    for(let z=0;z<4;z++){
      const section=node('section',undefined,'journal-region');
      section.append(node('h3',['I','II','III','IV'][z]+' · '+t('zone'+z)+'   '+(state.relics.includes(z)?'✧ ✓':'')));
      const ul=node('ul');
      for(let i=z*3;i<z*3+3;i++){
        const g=goals[i],li=node('li',undefined,i<state.completed?'done':'');
        li.append(node('span',(i<state.completed?'✓ ':'○ ')+t(g.key)),node('span',t('progress',{value:Math.min(g.value,g.target),target:g.target})+' · +'+E.REWARDS[i]));ul.append(li);
      }
      if(state.expedition){
        const stage=state.flags[z],line=node('li',undefined,'seal');
        line.textContent=(stage===3?'✓ ':'⚑ ')+'A '+pos(E.checkpoint(state,z,1))+' → B '+pos(E.checkpoint(state,z,2));
        ul.append(line);
      }
      const marker=relics()[z];
      section.append(ul,node('p',t('relicHint',{depth:marker.y,x:marker.x}),'lore'));
      if(state.relics.includes(z))section.append(node('p',t('story'+z),'lore'));
      b.append(section);
    }
    b.append(node('p',t('seed',{value:state.seed})));
    modalButton('close',closeModal);focusModal();
  }
  function openPulse(){
    modal('pulse','pulseTitle');
    const plan=E.pulsePlan(state);
    const row=node('div',undefined,'pulse-faces');
    for(const f of plan.faces){
      const label=node('b','↑←→↓'[f.i]+' '+f.cost+' → 1');
      const sample=node('canvas'),tile=state.map[f.id];sample.width=sample.height=80;
      const q=sample.getContext('2d');
      if(tile.kind==='relic')badge(q,40,40,76,tile.relic);
      else specimen(q,tile.kind,0,0,80,tile.zone);
      label.prepend(sample);row.append(label);
    }
    body().append(node('p',t('pulseHelp')),row);
    modalButton('cancel',resume,false);
    const fire=modalButton('pulseTitle',()=>{closeModal();act({type:'pulse'});});
    fire.id='fire-pulse';fire.disabled=!plan.ok;
    if(plan.ok)body().append(node('p',t('pulseSave',{n:plan.saved}),'end-stats'));
    focusModal();
  }
  function openRoutes(){
    modal('routes','review');
    const b=body(),plan=E.forecast(state),recent=state.history.slice();
    if(state.y){
      b.append(node('p',t('lift',plan)+' · '+t('safe',plan),'end-stats'));
      b.append(button('✴ '+t('pulseTitle'),openPulse,'descend'));
      recent.unshift({track:state.track,number:state.trips,spent:state.spent,sale:plan.sale});
    }
    const tabs=node('div',undefined,'trips');
    b.append(tabs);
    const mini=chart(),label=node('p',undefined,'readout'),slider=node('input'),summary=node('p');
    slider.type='range';slider.min=1;slider.setAttribute('aria-label',t('routes'));
    const go=button(t('follow'),()=>{closeModal();act({type:'follow',id:mini.route.at(-1)});},'descend');
    if(recent.length){
      b.append(slider,label);
      if(state.phase==='playing'&&!state.y)b.append(go);
      b.append(summary);
      const select=i=>{
        const trip=recent[i];
        [...tabs.children].forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
        summary.textContent=t('record',{n:trip.number,used:trip.spent,sale:trip.sale})+
          (trip.rescued?' · '+t('loss')+' ×'+trip.loss:trip.seals?' · ⚑ +'+trip.seals:'');
        slider.max=trip.track.length;slider.value=trip.track.length;
        slider.oninput=()=>{
          mini.route=trip.track.slice(0,Number(slider.value));drawOverview(mini,mini.route);
          label.textContent=slider.value+'/'+slider.max+' · '+pos(mini.route.at(-1));
        };slider.oninput();
      };
      recent.forEach((r,i)=>tabs.append(button('#'+r.number,()=>select(i))));
      select(0);
    }
    b.append(node('p',t('indexKey'),'caption'));challenge(b);
    if(state.legacy)b.append(node('p',t('legacyInfo'),'caption'));
    modalButton('close',closeModal);modalButton('notebook',openJournal,false);focusModal();
  }

  function openRescue(){modal('rescue','lossTitle');$('modal-body').append(node('p',t('lossText')),node('p',t('loss')+' −'+E.forecast(state).loss+' · '+t('cost')+' '+(E.bagValue(state)-E.forecast(state).loss),'end-stats'));modalButton('rescue',()=>{closeModal();started=true;act({type:'rescue'});});focusModal();}
  function openWin(){
    modal('win','winTitle');const art=node('div');art.innerHTML='<svg class="end-art" viewBox="0 0 110 120" aria-hidden="true"><g fill="none" stroke="#657359" stroke-width="2" stroke-linecap="round"><ellipse cx="55" cy="106" rx="39" ry="6" fill="#d9d9bc"/><path d="M55 103V38"/><path d="M55 65Q20 60 24 33Q54 30 55 65Z" fill="#c3d0a5"/><path d="M55 50Q58 16 88 22Q91 49 55 50Z" fill="#a7bd91"/><path d="M55 65 32 41M57 49 80 29"/><circle cx="55" cy="86" r="13" fill="#e0c285"/><path d="M55 94V80m0 5 5-5"/></g></svg>';$('modal-body').append(art,album(),node('p',t('winText')),node('p',t('winStats',state),'end-stats'));challenge($('modal-body'),true);modalButton('continueExplore',openJournal);modalButton('restart',openRestart,false);focusModal();
  }
  let holding=null,holdTimer=0;
  function stopHold(){clearTimeout(holdTimer);holding=null;}
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
    if(holding===e.pointerId)stopHold();
  });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('blur',()=>{stopWalk();stopHold();});
  $('return').addEventListener('click',()=>act(state.y?{type:'return'}:{type:'follow',id:lastStop()}));
  $('route').addEventListener('click',openRoutes);
  $('cell').addEventListener('click',()=>act({type:'cell'}));
  $('camp').addEventListener('click',openShop);$('goal').addEventListener('click',openJournal);
  $('help').addEventListener('click',()=>openHelp(false));$('pause').addEventListener('click',openPause);
  $('restart').addEventListener('click',openRestart);
  canvas.addEventListener('pointerdown',event=>{
    if(modalType||event.button!==0||!event.isPrimary)return;
    stopWalk();stopHold();
    const b=canvas.getBoundingClientRect();
    const x=Math.floor((event.clientX-b.left)*camera.width/b.width/camera.tile+camera.x);
    const y=Math.floor((event.clientY-b.top)*camera.height/b.height/camera.tile+camera.y);
    const dx=x-state.x,dy=y-state.y;
    if(!dx&&!dy)return state.y?openPulse():undefined;
    if(Math.abs(dx)+Math.abs(dy)===1){
      const action={type:'step',dx,dy};
      const result=act(action);
      if(result?.code!=='chipped'||modalType)return;
      // Repeat on this rock only. Never walk on after it breaks.
      holding=event.pointerId;
      canvas.setPointerCapture(holding);
      const repeat=()=>{
        if(holding!==event.pointerId||state.energy<=1||state.x+dx!==x||state.y+dy!==y)return;
        if(act(action)?.code==='chipped')holdTimer=setTimeout(repeat,150);
      };
      holdTimer=setTimeout(repeat,310);
      return;
    }
    if(x<0||y<0||x>=E.WIDTH||y>=E.HEIGHT)return;
    const target=E.index(x,y);
    if(state.hp[target]!==0)return inform('adjacent');
    const route=E.path(state,E.index(state.x,state.y),target,state.y>0&&y>0);
    if(!route)return inform('noPath');
    walk=route.slice(1);
    walkStep();
  });
  document.addEventListener('keydown',event=>{
    if(modalType){
      if(event.key==='Escape'&&!['welcome','rescue','win'].includes(modalType)){
        event.preventDefault();
        if(modalType==='seed')$('modal-footer').firstElementChild.click();else resume();
      }
      if(event.key==='Tab'){
        const items=[...$('modal-layer').querySelectorAll('a,button:not(:disabled),input,summary')],first=items[0],last=items.at(-1);
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
      }
      return;
    }
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    stopHold();
    const k=event.key.toLowerCase(),dirs={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
    if(Object.hasOwn(dirs,k)){
      event.preventDefault();if(event.repeat&&state.energy<=1)return;
      const [dx,dy]=dirs[k];act({type:'step',dx,dy});
    }else if(!event.repeat){
      if(k==='f'&&state.y){event.preventDefault();openPulse();}
      else if(k==='r'){event.preventDefault();act({type:'return'});}
      else if(k==='e'){event.preventDefault();act({type:'cell'});}
      else if(k==='p'||k==='escape'){event.preventDefault();openPause();}
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!modalType&&state.phase==='playing')openPause();});
  window.addEventListener('pagehide',()=>{if(started&&!storageOK)save();});
  window.addEventListener('boopland:languagechange',()=>{
    localize();
    const refresh={welcome:()=>openHelp(true),help:openHelp,pause:openPause,shop:openShop,journal:openJournal,
      restart:openRestart,rescue:openRescue,win:openWin,seed:()=>openSeed(seedFrom,seedDraft),routes:openRoutes,pulse:openPulse,classic:openRestart};
    refresh[modalType]?.();
  });
  new ResizeObserver(draw).observe($('stage'));
  localize();openHelp(true);
})();
