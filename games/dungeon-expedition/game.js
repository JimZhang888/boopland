(() => {
  'use strict';
  const E=window.DungeonEngine,I=window.BooplandI18n,$=id=>document.getElementById(id),t=(key,values)=>I.t('dungeon.'+key,values);
  const SAVE='boopland-dungeon-expedition-v1',RECORD='boopland-dungeon-record-v1';
  const board=$('board'),dialog=$('dialog'),art=window.DungeonMapArt;
  const mapRenderer=art.createRenderer(board);
  let animationFrame=0;
  let storageOK=true,badSave=false,record={wins:0,floor:0},state=null,started=false,overview=false,aim=null,view=null,dialogView=null,lastFocus=null;
  if (!window.BooplandProgress || !window.BooplandBook) return;
  const storage = window.BooplandBook();
  function read(key){try{return storage.getItem(key);}catch{storageOK=false;return null;}}
  function write(key,value){try{storage.setItem(key,value);return true;}catch{storageOK=false;return false;}}
  const raw=read(SAVE);if(raw){state=E.deserialize(raw);badSave=!state;started=!!state;}
  let recordPending=false;
  function refreshRecord(){
    try{
      const r=JSON.parse(read(RECORD));
      if(r&&Number.isSafeInteger(r.wins)&&r.wins>=0&&r.wins<100000&&Number.isInteger(r.floor)&&r.floor>=0&&r.floor<=15){
        record=recordPending ? {wins:Math.max(r.wins,record.wins),floor:Math.max(r.floor,record.floor)} : r;
      }
    }catch{/* A damaged record never blocks a run. */}
  }
  refreshRecord();
  if(!state)state=E.newGame({seed:'paper-lantern'});
  function freshSeed(){try{return 'P-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase();}catch{return 'P-'+Date.now().toString(36).toUpperCase();}}
  function persist(){
    if(recordPending){
      refreshRecord();
      recordPending=!write(RECORD,JSON.stringify(record));
    }
    storageOK=write(SAVE,E.serialize(state))&&!recordPending;
  }
  function message(entry){if(!entry)return '';const aliases={level:'levelLog',guard:'guardLog',bomb:'bombLog',sweep:'sweepLog',rest:'restLog',forge:'forgeLog'};const v={...entry.values};if(v.enemy)v.name=t(v.enemy);if(v.item)v.name=t(v.item,{n:v.value});return t(aliases[entry.key]||entry.key,v);}
  function visibleEnemies(){const vis=E.visible(state);return state.enemies.filter(e=>vis[E.index(e.x,e.y)]).sort((a,b)=>E.distance(a,state.player)-E.distance(b,state.player));}
  function selectedEnemy(list=visibleEnemies()){return list.find(e=>e.id===aim)||list[0]||null;}
  function announce(text){$('live').textContent=text;}
  let walk=[],walkTimer,vaultMode=false;
  function stopWalk(){
    clearTimeout(walkTimer);
    if(walk.length){walk=[];draw();}
  }
  function unsafe(){
    return visibleEnemies().length>0||state.enemies.some(e=>e.intent?.tiles.includes(E.index(state.player.x,state.player.y)));
  }
  function walkStep(){
    if(!walk.length||dialog.open||document.hidden||state.status!=='playing'||unsafe())return stopWalk();
    const {x,y}=E.xy(walk.shift());
    // Let the normal turn advance enemies and collect items before deciding to continue.
    act({type:'move',dx:x-state.player.x,dy:y-state.player.y},true);
    if(state.player.x!==x||state.player.y!==y||unsafe())return stopWalk();
    if(walk.length)walkTimer=setTimeout(walkStep,220);
  }
  function walkTo(x,y){
    const {map,player}=state;
    if(x<0||y<0||x>=map.w||y>=map.h||unsafe())return;
    const start=E.index(player.x,player.y),target=E.index(x,y);
    if(!map.seen[target]||!map.tiles[target]||target===start)return;
    const {prev}=E.paths(map,start,true);
    if(prev[target]===-1)return;
    for(let n=target;n!==start;n=prev[n])walk.push(n);
    walk.reverse();
    walkStep();
  }
  function act(action,walking=false){
    if(!walking)stopWalk();
    if(!started||dialog.open)return;
    const oldStatus=state.status,result=E.step(state,action);
    if(!result.accepted){announce(t(result.reason));return;}
    vaultMode=false;
    mapRenderer.transition(state,result.state,action);
    const beforeLog=state.log.map(message).join('|');state=result.state;aim=state.enemies.some(e=>e.id===aim)?aim:null;
    const won=state.status==='won'&&oldStatus!=='won';
    if(state.floor>record.floor||won){
      refreshRecord();
      record.floor=Math.max(record.floor,state.floor);
      if(won)record.wins=Math.min(99999,record.wins+1);
      recordPending=true;
    }
    persist();render();
    const afterLog=state.log.map(message).join('|');announce((beforeLog!==afterLog?message(state.log.at(-1)):t('turnPosition',{turn:state.turn,x:state.player.x+1,y:state.player.y+1,hp:state.player.hp}))+(!storageOK?' '+t('saveOff'):''));
    if(state.status!=='playing')showResult();
  }
  function useBomb(){const st=selectedEnemy();act({type:'bomb',target:st?.id});}
  function interact(){if(!started||dialog.open)return;const pos=E.index(state.player.x,state.player.y);if(pos===state.map.camp)showCamp();
    else if(pos===state.map.exit)act({type:'descend'});
    else if(vaultMode||E.vaults(state).length){
      stopWalk();vaultMode=!vaultMode;overview=false;render();
      announce(vaultMode?t('jumpPrompt'):message(state.log.at(-1)));
      board.focus({preventScroll:true});
    }}
  function setText(id,key,values){$(id).textContent=t(key,values);}
  function render(){
    const p=state.player,st=E.stats(state);document.title=t('title');
    setText('floor','floor',{n:state.floor});$('hp').textContent=p.hp+' / '+st.maxHP;
    $('health-fill').style.width=(p.hp/st.maxHP*100)+'%';$('health-fill').classList.toggle('low',p.hp<st.maxHP*.3);
    for(const key of ['attack','defense'])setText(key,key,{n:st[key]});setText('gold','gold',{n:p.gold});setText('focus','focus',{n:p.focus+'/'+st.maxFocus});
    setText('level','level',{n:p.level});setText('turn','turns',{n:state.turn});setText('position','position',{x:p.x+1,y:p.y+1});
    $('potion-count').textContent=p.potions+'/'+st.maxPotions+' · H';$('bomb-count').textContent=p.bombs+'/'+st.maxBombs+' · B';setText('gear','gearText',{weapon:p.weapon*2,armor:p.armor,forge:p.forge});setText('experience','xp',{n:p.xp,next:12+p.level*6});
    const journal=$('journal');journal.replaceChildren();for(const entry of state.log.slice(-6)){const li=document.createElement('li');li.textContent=message(entry);journal.append(li);}
    const visible=visibleEnemies(), near=selectedEnemy(visible);$('nearby').textContent=near?t('enemyReadout',{name:t(near.type),hp:near.hp,intent:t(near.intent?'dangerNow':'approaching')}):t('noThreat');
    const pos=E.index(p.x,p.y),onCamp=pos===state.map.camp,onStairs=pos===state.map.exit;
    setText('interact-label',onCamp?'camp':onStairs?'descendPrompt':vaultMode?'cancel':'vault');
    $('interact').classList.toggle('vault',!onCamp&&!onStairs);
    $('interact').setAttribute('aria-pressed',String(vaultMode));
    $('interact').title=onCamp||onStairs?'':t('vaultRules');
    updateMark($('interact'),onStairs?'stairs':'camp');
    $('interact').classList.toggle('ready',onCamp&&!state.map.campUsed||onStairs&&state.key);
    $('interact').disabled=!started||state.status!=='playing'||!onCamp&&!onStairs&&!E.vaults(state).length;
    $('guard').disabled=!started||state.status!=='playing';
    $('potion').disabled=!started||state.status!=='playing'||!p.potions||p.hp===st.maxHP;
    $('bomb').disabled=!started||state.status!=='playing'||!p.bombs||!near||E.distance(p,near)>4;
    $('sweep').disabled=!started||state.status!=='playing'||p.focus<2||!state.enemies.some(e=>E.distance(e,p)===1);
    const splash = near && !$('bomb').disabled ? visible.filter(e=>E.distance(e,near)<=1).length : 0;
    const sweep = !$('sweep').disabled ? visible.filter(e=>E.distance(e,p)===1).length : 0;
    $('sweep').querySelector('small').textContent = sweep > 1 ? '2 ◆ · ×'+sweep : '2 ◆ · X';
    if (splash > 1) $('bomb-count').textContent = p.bombs+'/'+st.maxBombs+' · ×'+splash;
    $('bomb').setAttribute('aria-label',t('bomb')+' · '+p.bombs+(near?' · '+t('target')+': '+t(near.type):'')+(splash>1?' ×'+splash:''));
    $('potion').setAttribute('aria-label',t('potion')+' · '+p.potions+' · +'+st.heal);
    setText('view-label',overview?'mapBack':'map');
    $('overview').setAttribute('aria-pressed',String(overview));
    const threat = $('nearby').parentElement;
    const symbol = near ? near.type : 'leaf';
    threat.classList.toggle('warning', !!near?.intent);
    updateMark(threat,symbol);
    const goal = document.querySelector('.floor-badge');
    goal.classList.toggle('acquired', state.key);
    const finalFloor = state.floor === E.LAST;
    setText('key-state',state.key ? 'keyYes' : finalFloor ? 'needBoss' : 'keyNo');
    updateMark(goal,state.key ? 'seal' : finalFloor ? 'boss' : 'warden');
    board.setAttribute('aria-label',t('boardLabel')+' '+t('turnPosition',{turn:state.turn,x:p.x+1,y:p.y+1,hp:p.hp})+' '+$('nearby').textContent);
    draw();
  }
  function updateMark(container,kind){
    const canvas=container.querySelector('canvas');
    if(canvas.dataset.mark===kind)return;
    canvas.dataset.mark=kind;
    art.paintMarks(container);
  }
  function draw(){
    cancelAnimationFrame(animationFrame);
    view=mapRenderer.paint(state,overview,aim,walk,vaultMode?E.vaults(state):[]);
    animationFrame=view?.moving?requestAnimationFrame(draw):0;
  }
  function el(tag,text,className){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node;}
  function button(key,fn,primary=false){const b=el('button',t(key),primary?'primary':'');b.addEventListener('click',fn);return b;}
  function openDialog(title,kind,canClose=true){
    if(vaultMode){vaultMode=false;render();announce(message(state.log.at(-1)));}
    stopWalk();dialogView=kind;
    dialog.dataset.page=kind;
    dialog.dataset.canClose=String(canClose);
    dialog.classList.toggle('intro',kind==='setup'&&!started);
    $('dialog-title').textContent=t(title);
    $('dialog-body').replaceChildren();
    $('dialog-close').disabled=!canClose;
    if(!dialog.open){
      lastFocus=document.activeElement;
      dialog.showModal();
    }
    return $('dialog-body');
  }
  function closeDialog(){dialog.close();dialogView=null;if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});else board.focus({preventScroll:true});}
  function fitDialog(body){
    const scroll=el('div',undefined,'dialog-scroll');
    for(const node of [...body.children])if(!node.classList.contains('dialog-actions'))scroll.append(node);
    body.prepend(scroll);
    $('dialog-title').focus({preventScroll:true});
  }
  function storageNote(body){body.append(el('p',t(!storageOK?'saveOff':badSave?'saveBad':'saveOk'),storageOK&&!badSave?'muted':'storage-note'));}
  function icon(kind){
    const mark=el('canvas');
    mark.width=mark.height=96;
    mark.dataset.mark=kind;
    mark.setAttribute('aria-hidden','true');
    return mark;
  }
  // Retain a pending selection across the field guide and live language changes.
  let setupDraft;
  function rememberSetup(){
    if (dialogView==='setup') {
      setupDraft={role:$('role-select').value,difficulty:$('difficulty-select').value,seed:$('seed-input').value};
    }
  }
  function showSetup(){
    rememberSetup();
    const body=openDialog(started?'restartTitle':'title','setup',started);
    body.append(el('p',t(started?'restartText':'subtitle')));
    const row=el('div',undefined,'form-row'),roleLabel=el('label',t('role')),difficultyLabel=el('label',t('difficulty')),role=el('select'),difficulty=el('select');role.id='role-select';difficulty.id='difficulty-select';
    for(const k of Object.keys(E.ROLES)){const option=el('option',t(k));option.value=k;role.append(option);}for(const k of Object.keys(E.DIFFICULTIES)){const option=el('option',t(k));option.value=k;difficulty.append(option);}
    role.value=setupDraft?.role??state.role;
    difficulty.value=setupDraft?.difficulty??state.difficulty;
    roleLabel.append(role);
    difficultyLabel.append(difficulty);
    row.append(roleLabel,difficultyLabel);
    body.append(row);
    const roleNote=el('p',undefined,'role-note'), note=el('span');
    const refreshRole=()=>{
      note.textContent=t(role.value+'Desc');
      roleNote.replaceChildren(icon({guardian:'armor',scout:'weapon',alchemist:'potion'}[role.value]),note);
      art.paintMarks(roleNote);
    };
    role.addEventListener('change',refreshRole);refreshRole();
    body.append(roleNote,el('p',t('difficultyHelp'),'tiny'));
    const seedLabel=el('label',t('seed'),'seed-field'),seed=el('input');
    seed.id='seed-input';
    seed.maxLength=40;
    seed.value=setupDraft?.seed??(started?state.seed:freshSeed());
    setupDraft=null;
    seed.spellcheck=false;
    seed.autocomplete='off';
    seedLabel.append(seed);
    body.append(seedLabel);
    storageNote(body);
    const actions=el('div',undefined,'dialog-actions');
    actions.append(button('start',()=>{
      state=E.newGame({seed:seed.value.trim()||freshSeed(),role:role.value,difficulty:difficulty.value});
      mapRenderer.reset(state);
      started=true;
      document.body.classList.remove('opening');
      badSave=false;
      overview=false;
      aim=null;
      refreshRecord();
      if(record.floor<1){record.floor=1;recordPending=true;}
      persist();
      closeDialog();
      render();
      announce(t('enter',{floor:1}));
      board.focus({preventScroll:true});
    },true));
    actions.append(button(started?'cancel':'help',started?showMenu:showHelp));
    body.append(actions);
    fitDialog(body);
  }
  function showMenu(){
    if(!started){showSetup();return;}
    const body=openDialog('menu','menu');
    const illustration=el('img',undefined,'resume-art');
    illustration.src='cover-play.webp';
    illustration.alt='';
    body.append(illustration,el('p',t('result',{floor:state.floor,turns:state.turn,kills:state.kills})),
      el('p',t('seed')+': '+state.seed),el('p',t('record',record)));
    storageNote(body);
    const actions=el('div',undefined,'dialog-actions');
    actions.append(button('continue',closeDialog,true),button('newRun',showSetup),button('help',showHelp));
    body.append(actions);
    fitDialog(body);
  }
  function showHelp(){
    rememberSetup();
    const body=openDialog('help','help',started);
    for(const [key,kind] of Object.entries({rulesGoal:'warden',rulesMove:'player',rulesCombat:'danger',rulesItems:'potion',rulesProgress:'camp',rulesSave:'book'})){
      const section=el('p',undefined,'help-section');
      section.append(icon(kind),el('span',t(key)));
      body.append(section);
    }
    art.paintMarks(body);
    const actions=el('div',undefined,'dialog-actions');
    actions.append(button(started?'close':'start',started?closeDialog:showSetup,true));
    body.append(actions);fitDialog(body);
  }
  function showCamp(){const body=openDialog('camp','camp');body.append(icon('camp'));art.paintMarks(body);body.append(el('p',t(state.map.campUsed?'usedCamp':'campHelp')));const actions=el('div',undefined,'dialog-actions');const rest=button('rest',()=>{closeDialog();act({type:'rest'});},true),forge=button('forge',()=>{closeDialog();act({type:'forge'});});forge.textContent=t('forgeCost',{n:18+state.floor*2});rest.disabled=state.map.campUsed||state.player.hp===E.stats(state).maxHP;forge.disabled=state.map.campUsed||state.player.gold<18+state.floor*2;actions.append(rest,forge,button('cancel',closeDialog));body.append(actions);fitDialog(body);}
  function showResult(){
    const won=state.status==='won',body=openDialog(won?'wonTitle':'lostTitle','result');
    const vignette=el('img',undefined,'result-art');
    vignette.src=won?'assets/dawn.webp':'assets/embers.webp';
    vignette.alt='';
    body.append(vignette,el('p',t('result',{floor:state.floor,turns:state.turn,kills:state.kills}),'result'),el('p',t('record',record)),el('p',t('seed')+': '+state.seed));
    const actions=el('div',undefined,'dialog-actions');actions.append(button('newRun',showSetup,true),button('map',()=>{overview=true;closeDialog();render();}));body.append(actions);fitDialog(body);
  }
  $('guard').addEventListener('click',()=>act({type:'guard'}));$('sweep').addEventListener('click',()=>act({type:'sweep'}));$('potion').addEventListener('click',()=>act({type:'potion'}));$('bomb').addEventListener('click',useBomb);$('interact').addEventListener('click',interact);
  $('overview').addEventListener('click',()=>{stopWalk();vaultMode=false;overview=!overview;render();announce(message(state.log.at(-1)));});$('help').addEventListener('click',showHelp);$('menu').addEventListener('click',()=>state.status!=='playing'&&started?showResult():showMenu());$('dialog-close').addEventListener('click',closeDialog);
  dialog.addEventListener('cancel',e=>{if(dialog.dataset.canClose==='false')e.preventDefault();else dialogView=null;});
  board.addEventListener('pointerdown',event=>{
    if(dialog.open||!started||!view||!event.isPrimary||event.button!==0)return;
    stopWalk();
    const r=board.getBoundingClientRect();
    const x=(event.clientX-r.left-view.ox)/view.cell;
    const y=(event.clientY-r.top-view.oy)/view.cell;
    if(vaultMode){
      const dx=(Math.floor(x)-state.player.x)/2,dy=(Math.floor(y)-state.player.y)/2;
      if(!dx&&!dy)interact();
      else act({type:'vault',dx,dy});
      return;
    }
    const actor=view.actors.find(e=>x>=e.x&&x<e.x+1&&y>=e.y&&y<e.y+1);
    const enemy=actor&&visibleEnemies().find(e=>e.id===actor.id);
    if(enemy&&E.distance(state.player,enemy)===1&&(!state.player.bombs||aim===enemy.id)){
      act({type:'move',dx:enemy.x-state.player.x,dy:enemy.y-state.player.y});
    }else if(enemy){
      aim=enemy.id;
      render();
      announce(t('target')+': '+t(enemy.type));
    }else{
      const dx=Math.floor(x)-state.player.x,dy=Math.floor(y)-state.player.y;
      if(Math.abs(dx)+Math.abs(dy)===1)act({type:'move',dx,dy});
      else walkTo(Math.floor(x),Math.floor(y));
    }
    board.focus({preventScroll:true});
  });
  document.addEventListener('keydown',event=>{if(dialog.open||event.ctrlKey||event.metaKey||event.altKey||event.target.matches('input,select,textarea')||(event.key===' '&&event.target.closest?.('button,a')))return;const k=event.key.toLowerCase(),dirs={arrowup:[0,-1],w:[0,-1],arrowright:[1,0],d:[1,0],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0]};if(dirs[k]||['g',' ','h','b','x','e','m','?'].includes(k)){event.preventDefault();if(event.repeat)return;if(dirs[k]){const[dx,dy]=dirs[k];act({type:vaultMode?'vault':'move',dx,dy});}else if(k==='g'||k===' ')act({type:'guard'});else if(k==='h')act({type:'potion'});else if(k==='b')useBomb();else if(k==='x')act({type:'sweep'});else if(k==='e')interact();else if(k==='m')$('overview').click();else showHelp();}});
  window.addEventListener('boopland:languagechange',()=>{const active=dialogView;render();announce(vaultMode?t('jumpPrompt'):message(state.log.at(-1)));if(active)({setup:showSetup,menu:showMenu,help:showHelp,camp:showCamp,result:showResult})[active]();});
  new ResizeObserver(draw).observe(board.parentElement);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWalk();draw();});
  window.addEventListener('blur',stopWalk);
  window.addEventListener('pagehide',()=>{if(started)persist();});
  document.body.classList.toggle('opening',!started);
  art.load(draw);
  render();announce(message(state.log.at(-1)));if(!started)showSetup();else if(state.status==='playing')showMenu();else showResult();
})();
