(() => {
  'use strict';
  const E=window.DungeonEngine,I=window.BooplandI18n,$=id=>document.getElementById(id),t=(key,values)=>I.t('dungeon.'+key,values);
  const SAVE='boopland-dungeon-expedition-v1',RECORD='boopland-dungeon-record-v1';
  const board=$('board'),ctx=board.getContext('2d'),dialog=$('dialog');
  let storageOK=true,badSave=false,record={wins:0,floor:0},state=null,started=false,overview=false,aim=null,view=null,dialogView=null,lastFocus=null;
  function read(key){try{return localStorage.getItem(key);}catch{storageOK=false;return null;}}
  function write(key,value){try{localStorage.setItem(key,value);return true;}catch{storageOK=false;return false;}}
  const raw=read(SAVE);if(raw){state=E.deserialize(raw);badSave=!state;started=!!state;}
  try{const r=JSON.parse(read(RECORD));if(r&&Number.isSafeInteger(r.wins)&&r.wins>=0&&r.wins<100000&&Number.isInteger(r.floor)&&r.floor>=0&&r.floor<=15)record=r;}catch{/* A damaged record never blocks a run. */}
  if(!state)state=E.newGame({seed:'paper-lantern'});
  function freshSeed(){try{return 'P-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase();}catch{return 'P-'+Date.now().toString(36).toUpperCase();}}
  function persist(){write(SAVE,E.serialize(state));}
  function message(entry){if(!entry)return '';const aliases={level:'levelLog',guard:'guardLog',bomb:'bombLog',sweep:'sweepLog',rest:'restLog',forge:'forgeLog'};const v={...entry.values};if(v.enemy)v.name=t(v.enemy);if(v.item)v.name=t(v.item,{n:v.value});return t(aliases[entry.key]||entry.key,v);}
  function visibleEnemies(){const vis=E.visible(state);return state.enemies.filter(e=>vis[E.index(e.x,e.y)]).sort((a,b)=>E.distance(a,state.player)-E.distance(b,state.player));}
  function selectedEnemy(){const list=visibleEnemies();return list.find(e=>e.id===aim)||list[0]||null;}
  function announce(text){$('live').textContent=text;}
  function act(action){
    if(!started||dialog.open)return;
    const oldStatus=state.status,result=E.step(state,action);
    if(!result.accepted){announce(t(result.reason));return;}
    const beforeLog=state.log.map(message).join('|');state=result.state;aim=state.enemies.some(e=>e.id===aim)?aim:null;
    record.floor=Math.max(record.floor,state.floor);
    if(state.status==='won'&&oldStatus!=='won')record.wins++;
    write(RECORD,JSON.stringify(record));persist();render();
    const afterLog=state.log.map(message).join('|');announce((beforeLog!==afterLog?message(state.log.at(-1)):t('turnPosition',{turn:state.turn,x:state.player.x+1,y:state.player.y+1,hp:state.player.hp}))+(!storageOK?' '+t('saveOff'):''));
    if(state.status!=='playing')showResult();
  }
  function useBomb(){const st=selectedEnemy();act({type:'bomb',target:st?.id});}
  function interact(){if(!started||dialog.open)return;const pos=E.index(state.player.x,state.player.y);if(pos===state.map.camp)showCamp();else act({type:'descend'});}
  function setText(id,key,values){$(id).textContent=t(key,values);}
  function render(){
    const p=state.player,st=E.stats(state);document.title=t('title');
    setText('floor','floor',{n:state.floor});setText('key-state',state.key?'keyYes':'keyNo');$('hp').textContent=p.hp+' / '+st.maxHP;
    $('health-fill').style.width=(p.hp/st.maxHP*100)+'%';$('health-fill').style.background=p.hp<st.maxHP*.3?'#b77d6c':'#6d845f';
    for(const key of ['attack','defense'])setText(key,key,{n:st[key]});setText('gold','gold',{n:p.gold});setText('focus','focus',{n:p.focus+'/'+st.maxFocus});
    setText('level','level',{n:p.level});setText('turn','turns',{n:state.turn});setText('position','position',{x:p.x+1,y:p.y+1});
    $('potion-count').textContent=p.potions+'/'+st.maxPotions+' · H';$('bomb-count').textContent=p.bombs+'/'+st.maxBombs+' · B';setText('gear','gearText',{weapon:p.weapon*2,armor:p.armor,forge:p.forge});setText('experience','xp',{n:p.xp,next:12+p.level*6});
    const journal=$('journal');journal.replaceChildren();for(const entry of state.log.slice(-6)){const li=document.createElement('li');li.textContent=message(entry);journal.append(li);}
    const near=selectedEnemy();$('nearby').textContent=near?t('enemyReadout',{name:t(near.type),hp:near.hp,intent:t(near.intent?'dangerNow':'approaching')}):t('noThreat');
    const pos=E.index(p.x,p.y),onCamp=pos===state.map.camp,onStairs=pos===state.map.exit;
    setText('interact',onCamp?'camp':onStairs?'descendPrompt':'hoverPrompt');$('interact').classList.toggle('ready',onCamp&&!state.map.campUsed||onStairs&&state.key);
    $('interact').disabled=!started||state.status!=='playing'||!onCamp&&!onStairs;
    for(const el of document.querySelectorAll('[data-move],#guard'))el.disabled=!started||state.status!=='playing';
    $('potion').disabled=!started||state.status!=='playing'||!p.potions||p.hp===st.maxHP;
    $('bomb').disabled=!started||state.status!=='playing'||!p.bombs||!near||E.distance(p,near)>4;
    $('sweep').disabled=!started||state.status!=='playing'||p.focus<2||!state.enemies.some(e=>E.distance(e,p)===1);
    $('bomb').setAttribute('aria-label',t('bomb')+' · '+p.bombs+(near?' · '+t('target')+': '+t(near.type):''));
    $('potion').setAttribute('aria-label',t('potion')+' · '+p.potions+' · +'+st.heal);
    setText('overview',overview?'mapBack':'map');
    board.setAttribute('aria-label',t('boardLabel')+' '+t('turnPosition',{turn:state.turn,x:p.x+1,y:p.y+1,hp:p.hp})+' '+$('nearby').textContent);
    draw();
  }
  function line(points,color='#636e5d',width=1.2){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}
  function shape(points,fill,stroke='#586452'){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=stroke;ctx.lineWidth=1.2;ctx.stroke();}
  function circle(x,y,r,fill,stroke='#586452'){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1.1;ctx.stroke();}
  function icon(kind,cx,cy,size){
    ctx.save();ctx.translate(cx,cy);ctx.scale(size/30,size/30);
    if(kind==='player'){
      shape([[-12,11],[-9,1],[-5,-3],[-1,-5],[4,-2],[7,5],[6,11],[-3,13]],'#9eb191');
      circle(-3,-6,5.6,'#ead2ad');
      shape([[-9,-6],[-9,-10],[-6,-13],[-1,-13],[3,-10],[-1,-9],[-4,-6],[-6,-7],[-7,-3]],'#806a50');
      line([[-6,-1],[-2,1],[2,-1]],'#a26f5c',2.6);
      line([[-8,6],[-5,2],[-2,6],[5,4]],'#56694e',1.5);
      circle(-.5,-6,.65,'#454936','#454936');
      line([[7,1],[7,-2],[10,-3],[12,-1],[12,1]],'#6c624d');
      shape([[6,1],[13,1],[12,9],[7,9]],'#f3d494','#77644c');
      line([[9.5,3],[10,6]],'#fff7df',1.3);
    }
    else if(kind==='rat'){
      line([[-7,5],[-11,6],[-14,9],[-12,12]],'#8d756c');
      shape([[-10,4],[-9,0],[-4,-4],[1,-4],[5,-7],[7,-3],[11,3],[7,7],[0,8],[-6,7]],'#afa8a1');
      circle(2,-4,3,'#d0ada1');circle(6,0,.75,'#464b3f');
      line([[8,3],[12,2],[14,3]],'#786e64',.8);
    }
    else if(kind==='brute'){shape([[-11,9],[-12,-4],[-5,-10],[7,-8],[12,0],[10,10]],'#b4b9b0');line([[-8,2],[8,1]],'#66715f');line([[-5,-4],[-2,-3]],'#424c40',2);line([[4,-3],[7,-4]],'#424c40',2);}
    else if(kind==='archer'){shape([[-7,9],[-5,-5],[0,-10],[6,-4],[7,9]],'#c8ad90');line([[9,-9],[13,-4],[14,3],[9,10],[9,-9]],'#77654f');line([[3,1],[15,1]],'#655841');circle(0,-1,2,'#f8f1e1');}
    else if(kind==='warden'||kind==='boss'){const boss=kind==='boss';shape([[-9,10],[-8,-3],[-11,-10],[-4,-7],[0,-13],[5,-7],[11,-10],[8,-3],[10,10]],boss?'#b88f87':'#c4b285');line([[-6,-3],[6,-3]],'#6b6654');line([[-3,2],[3,2]],'#605c4f',1.8);line([[-6,11],[7,11]],'#6b6654');if(boss)line([[-7,6],[0,9],[7,5]],'#7a5f59');}
    else if(kind==='camp'){line([[-10,10],[10,7]],'#8f8062',2);line([[-9,7],[10,11]],'#8f8062',2);shape([[-7,5],[-8,-2],[-2,0],[1,-12],[5,-5],[9,1],[6,6],[0,8]],'#c8a179','#927456');}
    else if(kind==='stairs'){line([[-11,-9],[-5,-9],[-5,-3],[1,-3],[1,3],[7,3],[7,10],[12,10]],'#6b7c70',2);line([[-11,12],[12,12]],'#6b7c70');}
    else if(kind==='potion'){shape([[-4,-11],[4,-11],[4,-5],[8,0],[7,10],[-7,10],[-8,0],[-4,-5]],'#cf9f91','#8a6e61');line([[-6,-11],[6,-11]],'#786e59',2);line([[-4,2],[4,2]],'#f7e7cb');}
    else if(kind==='bomb'){circle(0,3,8,'#9c9c8d');line([[1,-5],[3,-11],[7,-10]],'#716a58');line([[7,-13],[9,-9],[11,-12]],'#ad865f');}
    else if(kind==='gold'){circle(0,1,8,'#d9c58b','#9c895f');line([[0,-4],[0,6]],'#9c895f');}
    else if(kind==='weapon'){shape([[-7,9],[5,-10],[10,-12],[10,-6],[-3,11]],'#c0cbc8','#76877d');line([[-9,3],[1,9]],'#897956',2);}
    else if(kind==='armor'){shape([[-10,-8],[0,-12],[10,-8],[8,5],[0,12],[-8,5]],'#b2c2b1');line([[0,-8],[0,7]],'#688062');}
    else if(kind==='chest'){shape([[-11,-5],[9,-6],[11,10],[-10,11]],'#cdbb96','#8f805f');line([[-10,-1],[10,-2]],'#907d5b');shape([[-2,-3],[2,-3],[2,3],[-2,3]],'#f1e9cf','#8f805f');}
    ctx.restore();
  }
  function draw(){
    const rect=board.getBoundingClientRect();if(rect.width<1||rect.height<1)return;
    const dpr=Math.min(devicePixelRatio||1,2);const bw=Math.round(rect.width*dpr),bh=Math.round(rect.height*dpr);if(board.width!==bw||board.height!==bh){board.width=bw;board.height=bh;}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,rect.width,rect.height);
    let cols=overview?E.W:Math.min(E.W,Math.max(7,Math.floor(rect.width/32))),rows=overview?E.H:Math.min(E.H,Math.max(5,Math.floor(rect.height/32)));
    const cell=Math.min(rect.width/cols,rect.height/rows);const x0=overview?0:Math.max(0,Math.min(E.W-cols,state.player.x-Math.floor(cols/2))),y0=overview?0:Math.max(0,Math.min(E.H-rows,state.player.y-Math.floor(rows/2)));
    const ox=(rect.width-cols*cell)/2,oy=(rect.height-rows*cell)/2;view={x0,y0,cols,rows,cell,ox,oy};
    const vis=E.visible(state),danger=new Set(state.enemies.filter(e=>vis[E.index(e.x,e.y)]).flatMap(e=>e.intent?.tiles||[]));
    for(let yy=0;yy<rows;yy++)for(let xx=0;xx<cols;xx++){
      const x=x0+xx,y=y0+yy,i=E.index(x,y),px=ox+xx*cell,py=oy+yy*cell,seen=state.map.seen[i],floor=state.map.tiles[i]===1;
      const variation=(x*11+y*7)%4;
      ctx.fillStyle=!seen?'#e7e3d4':floor?(vis[i]?'#fff9e9':'#ebe6d7'):(vis[i]?'#aeb7a6':'#cbd0be');
      ctx.fillRect(px+.6,py+.6,cell-1.2,cell-1.2);
      if(!seen){
        if(variation===0){ctx.fillStyle='#a79e8355';ctx.fillRect(px+cell*.49,py+cell*.48,1,1);}
        continue;
      }
      if(!floor){
        const seam=px+cell*(.38+variation*.09), mid=py+cell*.54;
        line([[px+1,mid-1],[seam,mid],[px+cell-1,mid-.5]],'#64736170',.9);
        line([[seam,py+2],[seam-.6,mid]],'#64736170',.9);
        line([[px+cell*.27,mid],[px+cell*.28,py+cell-1]],'#64736170',.9);
        line([[px+3,py+3],[seam-2,py+3.8]],'#f3efdbb0',.75);
        continue;
      }
      line([[px+2,py+cell-1],[px+cell-2,py+cell-.5]],'#bfb39b85',.7);
      if(variation===1)line([[px+cell*.13,py+cell*.73],[px+cell*.26,py+cell*.72]],'#b4a48b57',.8);
      ctx.globalAlpha=vis[i]?1:.43;
      if(i===state.map.exit)icon('stairs',px+cell/2,py+cell/2,cell*.8);
      if(i===state.map.camp){ctx.globalAlpha*=state.map.campUsed?.35:1;icon('camp',px+cell/2,py+cell/2,cell*.8);}
      ctx.globalAlpha=1;
      if(danger.has(i)&&vis[i]){ctx.fillStyle='#bf87712c';ctx.fillRect(px+1,py+1,cell-2,cell-2);ctx.save();ctx.beginPath();ctx.rect(px+1,py+1,cell-2,cell-2);ctx.clip();for(let h=-1;h<4;h++)line([[px+h*cell*.4,py],[px+h*cell*.4+cell,py+cell]],'#aa715681',1);ctx.restore();}
    }
    const at=(p,kind)=>{if(p.x<x0||p.y<y0||p.x>=x0+cols||p.y>=y0+rows)return;icon(kind,ox+(p.x-x0+.5)*cell,oy+(p.y-y0+.5)*cell,cell*.85);};
    for(const item of state.items)if(state.map.seen[E.index(item.x,item.y)]){ctx.globalAlpha=vis[E.index(item.x,item.y)]?1:.4;at(item,item.type);}ctx.globalAlpha=1;
    for(const enemy of state.enemies)if(vis[E.index(enemy.x,enemy.y)]){at(enemy,enemy.type);const px=ox+(enemy.x-x0)*cell,py=oy+(enemy.y-y0)*cell;if(enemy.x<x0||enemy.y<y0||enemy.x>=x0+cols||enemy.y>=y0+rows)continue;ctx.fillStyle='#ddd4c6';ctx.fillRect(px+cell*.2,py+cell*.89,cell*.6,2);ctx.fillStyle='#9e7465';ctx.fillRect(px+cell*.2,py+cell*.89,cell*.6*(enemy.hp/enemy.maxHP),2);if(enemy.id===aim){ctx.strokeStyle='#8a6854';ctx.lineWidth=1.6;ctx.strokeRect(px+2,py+2,cell-4,cell-4);}}
    at(state.player,'player');
    if(danger.has(E.index(state.player.x,state.player.y))){const x=ox+(state.player.x-x0)*cell,y=oy+(state.player.y-y0)*cell;ctx.strokeStyle='#a66d59';ctx.lineWidth=2;ctx.strokeRect(x+2,y+2,cell-4,cell-4);}
  }
  function el(tag,text,className){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node;}
  function button(key,fn,primary=false){const b=el('button',t(key),primary?'primary':'');b.addEventListener('click',fn);return b;}
  function openDialog(title,kind,canClose=true){dialogView=kind;$('dialog-title').textContent=t(title);$('dialog-body').replaceChildren();$('dialog-close').disabled=!canClose;dialog.dataset.canClose=String(canClose);if(!dialog.open){lastFocus=document.activeElement;dialog.showModal();}return $('dialog-body');}
  function closeDialog(){dialog.close();dialogView=null;if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});else board.focus({preventScroll:true});}
  function fitDialog(body){
    const scroll=el('div',undefined,'dialog-scroll');
    for(const node of [...body.children])if(!node.classList.contains('dialog-actions'))scroll.append(node);
    body.prepend(scroll);
  }
  function storageNote(body){body.append(el('p',t(!storageOK?'saveOff':badSave?'saveBad':'saveOk'),storageOK&&!badSave?'muted':'storage-note'));}
  function showSetup(){
    const body=openDialog(started?'restartTitle':'title','setup',started);
    const cover=el('img',undefined,'expedition-cover');cover.src='./assets/lantern-arch.webp';cover.alt='';
    if(!started)body.append(cover);
    body.append(el('p',t(started?'restartText':'subtitle')));
    const row=el('div',undefined,'form-row'),roleLabel=el('label',t('role')),difficultyLabel=el('label',t('difficulty')),role=el('select'),difficulty=el('select');role.id='role-select';difficulty.id='difficulty-select';
    for(const k of Object.keys(E.ROLES)){const option=el('option',t(k));option.value=k;role.append(option);}for(const k of Object.keys(E.DIFFICULTIES)){const option=el('option',t(k));option.value=k;difficulty.append(option);}
    role.value=started?state.role:'guardian';difficulty.value=started?state.difficulty:'normal';roleLabel.append(role);difficultyLabel.append(difficulty);row.append(roleLabel,difficultyLabel);body.append(row);
    const roleNote=el('p',t(role.value+'Desc'),'role-note');role.addEventListener('change',()=>roleNote.textContent=t(role.value+'Desc'));body.append(roleNote,el('p',t('difficultyHelp'),'tiny'));
    const seedLabel=el('label',t('seed'),'seed-field'),seed=el('input');seed.id='seed-input';seed.maxLength=40;seed.value=started?state.seed:freshSeed();seed.spellcheck=false;seed.autocomplete='off';seedLabel.append(seed);body.append(seedLabel);storageNote(body);
    const actions=el('div',undefined,'dialog-actions');actions.append(button('start',()=>{state=E.newGame({seed:seed.value.trim()||freshSeed(),role:role.value,difficulty:difficulty.value});started=true;badSave=false;overview=false;aim=null;record.floor=Math.max(record.floor,1);persist();closeDialog();render();announce(t('enter',{floor:1}));board.focus({preventScroll:true});},true));actions.append(button(started?'cancel':'help',started?showMenu:showHelp));body.append(actions);fitDialog(body);
  }
  function showMenu(){if(!started){showSetup();return;}const body=openDialog('menu','menu');body.append(el('p',t('result',{floor:state.floor,turns:state.turn,kills:state.kills})),el('p',t('seed')+': '+state.seed),el('p',t('record',record)));storageNote(body);const actions=el('div',undefined,'dialog-actions');actions.append(button('continue',closeDialog,true),button('newRun',showSetup),button('help',showHelp));body.append(actions);fitDialog(body);}
  function showHelp(){const body=openDialog('help','help',started);for(const key of ['rulesGoal','rulesMove','rulesCombat','rulesItems','rulesProgress','rulesSave'])body.append(el('p',t(key),'help-section'));const actions=el('div',undefined,'dialog-actions');actions.append(button(started?'close':'start',started?closeDialog:showSetup,true));body.append(actions);fitDialog(body);}
  function showCamp(){const body=openDialog('camp','camp');body.append(el('p',t(state.map.campUsed?'usedCamp':'campHelp')));const actions=el('div',undefined,'dialog-actions');const rest=button('rest',()=>{closeDialog();act({type:'rest'});},true),forge=button('forge',()=>{closeDialog();act({type:'forge'});});forge.textContent=t('forgeCost',{n:18+state.floor*2});rest.disabled=state.map.campUsed||state.player.hp===E.stats(state).maxHP;forge.disabled=state.map.campUsed||state.player.gold<18+state.floor*2;actions.append(rest,forge,button('cancel',closeDialog));body.append(actions);fitDialog(body);}
  function showResult(){const body=openDialog(state.status==='won'?'wonTitle':'lostTitle','result');body.append(el('div',state.status==='won'?'♜  ☀  ♧':'♧  ·  ♧','hero-sketch'),el('p',t('result',{floor:state.floor,turns:state.turn,kills:state.kills}),'result'),el('p',t('record',record)),el('p',t('seed')+': '+state.seed));const actions=el('div',undefined,'dialog-actions');actions.append(button('newRun',showSetup,true),button('map',()=>{overview=true;closeDialog();render();}));body.append(actions);fitDialog(body);}
  for(const b of document.querySelectorAll('[data-move]'))b.addEventListener('click',()=>{const[dx,dy]=b.dataset.move.split(',').map(Number);act({type:'move',dx,dy});});
  $('guard').addEventListener('click',()=>act({type:'guard'}));$('sweep').addEventListener('click',()=>act({type:'sweep'}));$('potion').addEventListener('click',()=>act({type:'potion'}));$('bomb').addEventListener('click',useBomb);$('interact').addEventListener('click',interact);
  $('overview').addEventListener('click',()=>{overview=!overview;render();});$('help').addEventListener('click',showHelp);$('menu').addEventListener('click',()=>state.status!=='playing'&&started?showResult():showMenu());$('dialog-close').addEventListener('click',closeDialog);
  dialog.addEventListener('cancel',e=>{if(dialog.dataset.canClose==='false')e.preventDefault();else dialogView=null;});
  board.addEventListener('pointerdown',event=>{if(dialog.open||!started||!view)return;const r=board.getBoundingClientRect(),x=Math.floor((event.clientX-r.left-view.ox)/view.cell)+view.x0,y=Math.floor((event.clientY-r.top-view.oy)/view.cell)+view.y0;const enemy=state.enemies.find(e=>e.x===x&&e.y===y&&E.visible(state)[E.index(x,y)]);if(enemy){aim=enemy.id;render();announce(t('target')+': '+t(enemy.type));}else{const dx=x-state.player.x,dy=y-state.player.y;if(Math.abs(dx)+Math.abs(dy)===1)act({type:'move',dx,dy});}board.focus({preventScroll:true});});
  document.addEventListener('keydown',event=>{if(dialog.open||event.ctrlKey||event.metaKey||event.altKey||event.target.matches('input,select,textarea'))return;const k=event.key.toLowerCase(),dirs={arrowup:[0,-1],w:[0,-1],arrowright:[1,0],d:[1,0],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0]};if(dirs[k]||['g',' ','h','b','x','e','m','?'].includes(k)){event.preventDefault();if(event.repeat)return;if(dirs[k]){const[dx,dy]=dirs[k];act({type:'move',dx,dy});}else if(k==='g'||k===' ')act({type:'guard'});else if(k==='h')act({type:'potion'});else if(k==='b')useBomb();else if(k==='x')act({type:'sweep'});else if(k==='e')interact();else if(k==='m'){overview=!overview;render();}else showHelp();}});
  window.addEventListener('boopland:languagechange',()=>{const active=dialogView;render();announce(message(state.log.at(-1)));if(active)({setup:showSetup,menu:showMenu,help:showHelp,camp:showCamp,result:showResult})[active]();});
  new ResizeObserver(draw).observe(board.parentElement);
  window.addEventListener('pagehide',()=>{if(started)persist();});
  render();announce(message(state.log.at(-1)));if(!started)showSetup();else if(state.status==='playing')showMenu();else showResult();
})();
