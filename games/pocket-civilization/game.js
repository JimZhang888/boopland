/* Presentation and persistence only; all decisions are validated by engine.js. */
(() => {
  'use strict';
  const E=window.PocketCiv, I=window.BooplandI18n, $=id=>document.getElementById(id);
  const t=(key,values)=>I.t('pocketCiv.'+key,values);
  const SAVE_KEY='boopland-pocket-civilization-v1';
  const canvas=$('map'), ctx=canvas.getContext('2d'), dialog=$('dialog'), body=$('dialog-body');
  let stored=null, storageOK=true, corrupt=false;
  try { const raw=localStorage.getItem(SAVE_KEY); if(raw) {stored=E.deserialize(raw);corrupt=!stored;} } catch {storageOK=false;}
  function freshSeed() { try {return crypto.getRandomValues(new Uint32Array(1))[0];} catch {return Date.now()>>>0;} }
  let state=stored||E.create({seed:freshSeed(),difficulty:'calm'}), active=false, busy=false;
  let selected=state.cities.find(c=>c.owner===0)?.tile??E.idx(2,4), cursor=selected, selectedKind='city', aim=null, history=[];
  let zoom=1, geometry={cell:1,x:0,y:0,width:0,height:0}, modal=null, priorFocus=null, noticeTimer;
  const ownerName=p=>t(p===0?'player':p===1?'rival':'neutral');
  const sign=n=>(n>=0?'+':'')+n;
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
  function button(label,fn,cls='',disabled=false,id) { const b=el('button',label,cls);b.type='button';b.disabled=disabled;if(id)b.id=id;b.addEventListener('click',fn);return b; }
  function paragraph(key,values,cls) { return el('p',t(key,values),cls); }
  function announce(message) { $('screen-status').textContent=message; }
  function toast(message) { clearTimeout(noticeTimer);$('notice').textContent=message;$('notice').hidden=false;noticeTimer=setTimeout(()=>$('notice').hidden=true,4500);announce(message); }
  function save() {
    try {const raw=E.serialize(state);localStorage.setItem(SAVE_KEY,raw);stored=E.clone(state);storageOK=true;}
    catch {storageOK=false;}
  }
  function resetSelection() { selected=E.ownCities(state,0)[0]?.tile??state.cities[0]?.tile??E.idx(2,4);cursor=selected;selectedKind='city';aim=null; }
  function commit(action) {
    if(!active||busy) return false;
    const result=E.act(state,action);
    if(!result.ok) {toast(t('invalidAction'));return false;}
    history.push(state);if(history.length>20)history.shift();state=result.state;aim=null;
    if(action.unit) {const u=state.units.find(v=>v.id===action.unit);if(u)selected=cursor=u.tile;else if(action.type==='found')selectedKind='city';}
    save();render();if(state.result)openDialog('result');return true;
  }
  function finishTurn() {
    if(!active||busy||state.result)return;
    busy=true;renderControls();
    requestAnimationFrame(()=>{
      const before=state.log.length;const outcome=E.endTurn(state);
      state=outcome.state;history=[];aim=null;busy=false;save();render();
      const last=state.log[state.log.length-1];announce(t('turnLabel',{turn:state.turn})+(last&&before!==state.log.length?' · '+logText(last):''));
      if(state.result)openDialog('result');
    });
  }
  function undo() { if(!history.length||busy)return;state=history.pop();aim=null;save();render();announce(t('undo')); }
  function nextUnit() {
    const units=E.ownUnits(state,0).filter(u=>u.moves>0);if(!units.length){toast(t('noMoves'));return;}
    const current=units.findIndex(u=>u.tile===selected);const u=units[(current+1)%units.length];selected=cursor=u.tile;selectedKind='unit';aim=null;render();
    canvas.focus({preventScroll:true});announce(tileLabel(cursor));
  }
  function selectTile(n,act=true) {
    if(!Number.isInteger(n)||n<0||n>=E.W*E.H)return;
    cursor=n;
    const chosen=selectedKind==='unit'?E.unitAt(state,selected):null;
    if(act&&active&&!state.result&&chosen?.owner===0&&n!==selected) {
      if(E.attackTargets(state,chosen).some(v=>v.tile===n)){aim=n;render();return;}
      if(E.reachable(state,chosen).some(v=>v.tile===n)){commit({type:'move',unit:chosen.id,to:n});return;}
    }
    selected=n;aim=null;
    const u=E.unitAt(state,n),c=E.cityAt(state,n);selectedKind=u?.owner===0?'unit':c&&E.visible(state,0)[n]?'city':u&&E.visible(state,0)[n]?'unit':'tile';
    render();announce(tileLabel(n));
  }
  function tileLabel(n) {const c=E.xy(n);return t('tileLabel',{x:c.x+1,y:c.y+1,terrain:t(state.explored[0][n]?state.tiles[n].terrain:'hidden'),owner:state.explored[0][n]?ownerName(E.ownerAt(state,n)):t('hidden')});}
  function tutorial() {
    const p=state.players[0],city=E.ownCities(state,0)[0];
    if(!p.research&&p.tech.length<8)return 'tipResearch';
    if(city&&!city.project&&state.turn<8)return 'tipQueue';
    if(state.explored[0].filter(Boolean).length<50)return 'tipScout';
    if(!state.tiles.some((v,n)=>v.improvement&&E.ownerAt(state,n)===0)&&p.tech.length>0)return 'tipWorker';
    if(E.ownCities(state,0).length<2)return 'tipSettler';
    if(E.ownUnits(state,1).some(u=>E.visible(state,0)[u.tile]))return 'tipDefense';
    return 'tipGoal';
  }
  function renderControls() {
    $('end-turn').disabled=!active||busy||!!state.result;
    $('undo').disabled=!active||busy||!history.length;
    $('next-unit').disabled=!active||busy||!!state.result;
    const count=E.ownUnits(state,0).filter(u=>u.moves>0).length;
    $('end-turn').title=t('turnReady',{units:count});
    $('end-turn').setAttribute('aria-label',t('endTurn')+' · '+t('turnReady',{units:count}));
  }
  function render() {
    document.title=t('pageTitle');
    const p=state.players[0],e=E.empire(state,0);
    $('round').textContent=t('turnLabel',{turn:state.turn});
    $('gold').textContent='◇ '+p.gold+' ('+sign(e.gold)+')';$('gold').title=$('gold').ariaLabel=t('goldStat',{value:p.gold,rate:sign(e.gold)});
    $('science').textContent='✧ '+p.science+' (+'+e.science+')';$('science').title=$('science').ariaLabel=t('scienceStat',{value:p.science,rate:e.science});
    $('empire').textContent=t('cityStat',{cities:e.cities,pop:e.pop});$('empire').title=t('empire');
    const researchLabel=p.research?t('researchStat',{name:t(p.research),value:p.science,cost:E.TECH[p.research].cost}):t(p.tech.length===8?'allResearched':'noResearch');
    $('research-name').textContent=researchLabel;$('research').ariaLabel=t('research')+': '+researchLabel;
    $('research-fill').style.width=(p.research?Math.min(100,p.science/E.TECH[p.research].cost*100):p.tech.length===8?100:0)+'%';
    $('tip').textContent=t(tutorial());
    $('goal-note').textContent=t('goalScience')+' · '+t('goalProgress',{cities:e.cities,pop:e.pop,streak:p.union});
    $('save-status').textContent=t(storageOK?'saved':'storageOff');$('save-status').title=t('saveHint');
    renderControls();renderSelection();draw();
  }
  function renderSelection() {
    const head=$('selection-head'),meta=$('selection-meta'),info=$('selection-info'),hint=$('selection-hint'),actions=$('selection-actions');
    head.replaceChildren();actions.replaceChildren();meta.textContent='';info.textContent='';hint.textContent='';
    const canSee=E.visible(state,0)[selected],known=state.explored[0][selected],tile=state.tiles[selected],city=canSee?E.cityAt(state,selected):null,unit=canSee?E.unitAt(state,selected):null;
    const ready=active&&!state.result&&!busy;
    if(selectedKind==='unit'&&unit) {
      head.append(el('h2',t(unit.kind)));
      if(city) head.append(button(t('city'),()=>{selectedKind='city';aim=null;render();},'',false,'switch-city'));
      meta.textContent=t('unitStatus',{name:ownerName(unit.owner),hp:unit.hp,max:E.UNITS[unit.kind].hp,moves:unit.moves})+(unit.fortified?' · '+t('wait'):'');
      info.textContent=aim===null?t(unit.kind+'Desc'):t('attackHint',E.combatPreview(state,unit,aim)||{damage:0,hp:0,retaliation:0});
      if(unit.owner===0&&aim!==null) {
        actions.append(button(t('attackAction'),()=>commit({type:'attack',unit:unit.id,to:aim}),'attack-button',!ready,'attack-confirm'));
        actions.append(button(t('cancel'),()=>{aim=null;render();}));
      } else if(unit.owner===0) {
        if(unit.kind==='worker') actions.append(button(t('improve'),()=>openDialog('improve',unit.id),'',!ready||!unit.moves,'improve-land'));
        if(unit.kind==='settler') actions.append(button(t('found'),()=>commit({type:'found',unit:unit.id}),'',!ready||!unit.moves||!E.canFound(state,0,unit.tile),'found-city'));
        actions.append(button(t('wait'),()=>commit({type:'wait',unit:unit.id}),'',!ready||!unit.moves,'wait-unit'));
      }
      hint.textContent=t(unit.moves===0?'noMoves':unit.kind==='worker'?'workerHint':unit.kind==='settler'?'settlerHint':'moveHint');
    } else if(city) {
      head.append(el('h2',t('cityName',{owner:ownerName(city.owner),n:city.name})));
      if(unit)head.append(button(t('unit'),()=>{selectedKind='unit';aim=null;render();},'',false,'switch-unit'));
      meta.textContent=t('cityStatus',{pop:city.pop,hp:city.hp,max:E.cityMaxHp(city)});
      const y=E.cityYield(state,city);
      const d=E.projectDef(city.project);
      info.textContent=city.owner===0?(city.project?(d?t('projectStatus',{name:t(city.project),value:city.progress[city.project]||0,cost:d.cost}):t(city.project)):t('idle')):ownerName(city.owner);
      if(city.owner===0) {
        actions.append(button(t('chooseProject'),()=>openDialog('city',city.id),'',!ready,'city-production'));
        actions.append(button(t('empire'),()=>openDialog('empire'),'','', 'city-empire'));
      }
      hint.textContent=t('cityRates',{food:sign(y.surplus),production:y.production,science:y.science})+' · '+t('cityFood',{food:city.food,cost:E.growthCost(city)});
    } else {
      head.append(el('h2',t(!known?'hidden':tile.ruin?'ruinSite':tile.terrain)));
      if(known) {
        const y=E.tileYield(state,selected);meta.textContent=t('tileDetail',{terrain:t(tile.terrain),owner:ownerName(E.ownerAt(state,selected)),...y});
        info.textContent=tile.improvement?t(tile.improvement)+' · '+t(tile.improvement+'Desc'):t('emptyHint');
        hint.textContent=t(E.ownCities(state,0).some(c=>E.cityYield(state,c).worked.includes(selected))?'worked':'unworked');
      } else info.textContent=t('emptyHint');
      actions.append(button(t('nextUnit'),nextUnit,'',!ready));
    }
  }
  function line(points,color='#6f7d65',width=1) {
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  }
  function polygon(points,fill,stroke='#77836b') {ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=stroke;ctx.lineWidth=.9;ctx.stroke();}
  function icon(kind,x,y,s,color,fill) {
    ctx.save();ctx.translate(x,y);ctx.scale(s/40,s/40);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=color;ctx.lineWidth=1.7;
    if(kind==='city') {
      polygon([[-13,10],[-13,-3],[-5,-11],[3,-3],[3,10]],fill,color);line([[-14,-3],[-5,-12],[5,-3]],color,1.6);
      polygon([[2,10],[2,0],[10,-7],[17,0],[17,10]],fill,color);line([[-6,10],[-6,3],[-1,3],[-1,10]],color,1.2);line([[10,-7],[10,-19],[20,-16],[10,-12]],color,1.4);
    } else if(kind==='forest') {
      polygon([[-12,7],[-7,-5],[-10,-5],[-3,-17],[4,-5],[1,-5],[7,7]],fill,color);line([[-3,7],[-3,14]],color);polygon([[0,10],[8,-10],[17,10]],fill,color);line([[8,10],[8,16]],color);
    } else if(kind==='hill') {
      line([[-18,10],[-6,-11],[2,-1],[7,-7],[19,11]],color,1.4);line([[-6,-11],[-2,3],[4,5]],color);line([[-8,5],[-2,9]],color,.7);line([[9,2],[14,8]],color,.7);
    } else if(kind==='ruin') {
      line([[-14,10],[15,10]],color,1.8);line([[-10,9],[-10,-8],[-3,-8],[-3,9]],color,1.5);line([[3,9],[3,-13],[10,-13],[10,9]],color,1.5);line([[-12,-12],[1,-12]],color,1.5);line([[1,-16],[13,-16]],color,1.5);
    } else if(kind==='farm') {
      for(let j=-1;j<=1;j++){line([[j*8,10],[j*8,-8]],color,1);line([[j*8,-2],[j*8-4,-7]],color,1);line([[j*8,2],[j*8+4,-3]],color,1);}line([[-16,13],[16,11]],color,1);
    } else if(kind==='mine') {
      line([[-11,-12],[11,11]],color,2);line([[-16,-2],[-7,-12],[4,-16]],color,2);line([[-6,13],[2,5],[13,12]],color,1);
    } else if(kind==='academy'||kind==='beacon') {
      polygon([[-14,-8],[-1,-4],[0,12],[-13,7]],fill,color);polygon([[0,-4],[13,-8],[13,7],[0,12]],fill,color);line([[0,-13],[0,-19]],color,1);line([[-4,-16],[4,-16]],color,1);
    } else if(kind==='market') {
      polygon([[-13,0],[-8,-10],[8,-10],[14,0]],fill,color);line([[-10,0],[-10,12],[11,12],[11,0]],color,1.4);line([[-3,0],[-3,12]],color);
    } else if(kind==='scout') {
      line([[-7,14],[-4,-13]],color,1.7);polygon([[-4,-14],[15,-7],[-3,-1]],fill,color);line([[-11,14],[3,14]],color,1);
    } else if(kind==='worker') {
      line([[-9,14],[8,-12]],color,2);polygon([[4,-11],[11,-18],[17,-13],[9,-6]],fill,color);line([[-12,12],[-5,17]],color,1.8);
    } else if(kind==='settler') {
      polygon([[-12,-8],[12,-8],[13,12],[-13,12]],fill,color);line([[-5,-8],[-5,-15],[5,-15],[5,-8]],color,1.8);line([[0,-8],[0,12]],color,1);
    } else if(kind==='archer') {
      ctx.beginPath();ctx.moveTo(-5,-16);ctx.quadraticCurveTo(18,0,-5,16);ctx.stroke();line([[-5,-16],[-1,0],[-5,16]],color,1);line([[-14,0],[16,0],[10,-5]],color,1.8);
    } else {
      line([[-11,14],[11,-13],[13,-17],[8,-14],[-11,14]],color,1.8);line([[-12,3],[-2,11]],color,2);if(kind==='guard')polygon([[1,5],[13,1],[15,13],[8,19],[0,13]],fill,color);
    }
    ctx.restore();
  }
  function draw() {
    const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const dpr=Math.min(2,window.devicePixelRatio||1),width=rect.width,height=rect.height;
    if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    const cell=Math.min((width-16)/E.W,(height-14)/E.H)*zoom,totalW=cell*E.W,totalH=cell*E.H;
    const coord=E.xy(cursor),x=zoom===1?(width-totalW)/2:Math.min(8,Math.max(width-totalW-8,width/2-(coord.x+.5)*cell)),y=zoom===1?(height-totalH)/2:Math.min(7,Math.max(height-totalH-7,height/2-(coord.y+.5)*cell));
    geometry={cell,x,y,width,height};
    const seen=E.visible(state,0),selectedUnit=selectedKind==='unit'?E.unitAt(state,selected):null;
    const moves=new Set(selectedUnit?.owner===0?E.reachable(state,selectedUnit).map(v=>v.tile):[]),attacks=new Set(selectedUnit?.owner===0?E.attackTargets(state,selectedUnit).map(v=>v.tile):[]);
    const paints={water:'#dce8e7',plain:'#ebeddc',forest:'#d5dfce',hill:'#e0ddd0'};
    for(let n=0;n<E.W*E.H;n++) {
      const c=E.xy(n),px=x+c.x*cell,py=y+c.y*cell,known=state.explored[0][n],tile=state.tiles[n];
      if(px+cell<0||px>width||py+cell<0||py>height)continue;
      ctx.fillStyle=known?paints[tile.terrain]:'#e7e7df';ctx.fillRect(px+.5,py+.5,cell-1,cell-1);
      ctx.strokeStyle='#b9c2ac77';ctx.lineWidth=.6;ctx.strokeRect(px+.5,py+.5,cell-1,cell-1);
      const cx=px+cell/2,cy=py+cell/2;
      if(!known) {line([[px+cell*.3,py+cell*.65],[px+cell*.65,py+cell*.35]],'#c4c9bb',.7);if(n===cursor||n===selected){ctx.strokeStyle=n===selected?'#425e38':'#98804e';ctx.lineWidth=1.8;ctx.setLineDash([4,2]);ctx.strokeRect(px+2,py+2,cell-4,cell-4);ctx.setLineDash([]);}continue;}
      ctx.save();ctx.globalAlpha=seen[n]?1:.55;
      const owner=E.ownerAt(state,n);if(owner!==null){ctx.fillStyle=owner===0?'#5b735210':'#aa655512';ctx.fillRect(px+1,py+1,cell-2,cell-2);}
      if(tile.terrain==='water'){line([[px+cell*.22,cy],[px+cell*.43,cy+cell*.035],[px+cell*.62,cy-cell*.025],[px+cell*.78,cy]],'#9eb7b6',.8);}
      else if(!tile.improvement&&!tile.ruin&&!E.cityAt(state,n)) {
        if(tile.terrain==='forest'||tile.terrain==='hill')icon(tile.terrain,cx,cy,cell*.72,'#87927a',tile.terrain==='forest'?'#c5d1bc':null);
        else {line([[px+cell*.25,py+cell*.72],[px+cell*.3,py+cell*.58],[px+cell*.35,py+cell*.72]],'#a4b091',.8);line([[px+cell*.7,py+cell*.3],[px+cell*.74,py+cell*.23]],'#abb598',.7);}
      }
      if(tile.improvement)icon(tile.improvement,cx,cy,cell*.59,'#83916c','#edf0de');
      if(tile.ruin)icon('ruin',cx,cy,cell*.68,'#938a72',null);
      if(owner!==null)for(const b of E.neighbors(n))if(E.ownerAt(state,b)!==owner){ctx.strokeStyle=owner===0?'#709068':'#b47d69';ctx.lineWidth=1.4;ctx.setLineDash([cell*.08,cell*.05]);ctx.beginPath();if(b===n-1){ctx.moveTo(px+1,py+1);ctx.lineTo(px+1,py+cell-1);}if(b===n+1){ctx.moveTo(px+cell-1,py+1);ctx.lineTo(px+cell-1,py+cell-1);}if(b===n-E.W){ctx.moveTo(px+1,py+1);ctx.lineTo(px+cell-1,py+1);}if(b===n+E.W){ctx.moveTo(px+1,py+cell-1);ctx.lineTo(px+cell-1,py+cell-1);}ctx.stroke();ctx.setLineDash([]);}
      const city=E.cityAt(state,n),unit=seen[n]?E.unitAt(state,n):null;
      if(city&&seen[n]){icon('city',cx,cy,cell*.8,city.owner===0?'#4b6944':'#9c5a47','#fffdf0');ctx.fillStyle=city.owner===0?'#516f47':'#a16854';ctx.beginPath();ctx.arc(px+cell*.19,py+cell*.78,cell*.14,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fffef7';ctx.font='600 '+Math.max(8,cell*.2)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(city.pop,px+cell*.19,py+cell*.78);}
      if(unit){const ux=city?px+cell*.72:cx,uy=city?py+cell*.67:cy,us=cell*(city?.55:.75);ctx.fillStyle=unit.owner===0?'#f8fbf2':'#fff2e9';ctx.beginPath();ctx.ellipse(ux,uy,us*.44,us*.43,-.05,0,Math.PI*2);ctx.fill();ctx.strokeStyle=unit.owner===0?'#5c7b51':'#a16b58';ctx.lineWidth=1.1;ctx.stroke();icon(unit.kind,ux,uy,us*.76,unit.owner===0?'#45623d':'#91533e','#edf0df');ctx.fillStyle='#b7bfaa';ctx.fillRect(px+cell*.27,py+cell*.9,cell*.5,Math.max(1.5,cell*.04));ctx.fillStyle=unit.owner===0?'#58764b':'#a66c55';ctx.fillRect(px+cell*.27,py+cell*.9,cell*.5*unit.hp/E.UNITS[unit.kind].hp,Math.max(1.5,cell*.04));if(unit.owner===0&&unit.moves>0){ctx.fillStyle='#3e6633';for(let j=0;j<unit.moves;j++){ctx.beginPath();ctx.arc(px+cell*(.35+j*.14),py+cell*.12,Math.max(1.4,cell*.035),0,Math.PI*2);ctx.fill();}}}
      ctx.restore();
      if(moves.has(n)&&!state.result){ctx.strokeStyle='#718e60';ctx.lineWidth=1.8;ctx.strokeRect(px+3,py+3,cell-6,cell-6);ctx.fillStyle='#7e9d6415';ctx.fillRect(px+3,py+3,cell-6,cell-6);}
      if(attacks.has(n)&&!state.result){ctx.strokeStyle='#af6953';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,cell*.41,0,Math.PI*2);ctx.stroke();}
      if(n===selected){ctx.strokeStyle='#425e38';ctx.lineWidth=2.5;ctx.strokeRect(px+1.8,py+1.8,cell-3.6,cell-3.6);}
      if(n===cursor&&cursor!==selected){ctx.strokeStyle='#98804e';ctx.lineWidth=1.8;ctx.setLineDash([4,2]);ctx.strokeRect(px+2,py+2,cell-4,cell-4);ctx.setLineDash([]);}
      if(n===aim){line([[px+cell*.18,py+cell*.18],[px+cell*.82,py+cell*.82]],'#a05a46',1.5);line([[px+cell*.82,py+cell*.18],[px+cell*.18,py+cell*.82]],'#a05a46',1.5);}
    }
    canvas.setAttribute('aria-label',t('mapLabel')+' '+tileLabel(cursor));
  }
  function openDialog(kind,payload) {if(!dialog.open)priorFocus=document.activeElement;modal={kind,payload};renderDialog();if(!dialog.open)dialog.showModal();}
  function newIsland() {let seed=freshSeed();if(seed===state.seed)seed=(seed+1)>>>0;openDialog('intro',{seed});}
  function closeDialog() {if(!active&&modal?.kind==='intro')return;dialog.close();modal=null;if(priorFocus?.isConnected)priorFocus.focus();}
  function goLive(loaded) {if(loaded)state=E.clone(loaded);active=true;history=[];aim=null;resetSelection();save();closeDialog();render();if(state.result)openDialog('result');}
  function renderDialog() {
    if(!modal)return;
    const {kind,payload}=modal;body.replaceChildren();body.classList.toggle('intro-body',kind==='intro');$('dialog-close').hidden=!active&&kind==='intro';
    const titles={intro:'title',help:'help',menu:'menu',tech:'research',city:'chooseProject',improve:'improve',empire:'empire',log:'chronicle',restart:'restart',result:state.result?.winner===0?'win':state.result?.winner===1?'lose':'draw'};
    $('dialog-title').textContent=t(titles[kind]||'title');
    if(kind==='intro') {
      const form=el('form');form.id='setup';const scroll=el('div',undefined,'intro-scroll');
      const art=document.createElementNS('http://www.w3.org/2000/svg','svg');art.setAttribute('viewBox','0 0 400 90');art.setAttribute('aria-hidden','true');art.classList.add('intro-art');
      art.innerHTML='<path class="fill" d="M38 72 64 46 118 56 151 29 210 45 263 29 343 48 368 72 323 82 265 75 203 84 145 75 87 82Z"/><path d="m141 58 0-25 19-16 20 16v25Zm-5-25 24-20 26 21m-29 23V42h9v15M204 65V45l15-12 16 12v20Zm-5-20 20-16 21 17M270 63l-7-11 8-15 9 15-7 11m-3-5v12M93 63l10-18 12 18m-25 8 23-1M50 78l42-3m201 7 34-2m-129-9 42 1M160 15V3l20 5-20 5M319 29l4-10 4 10m-8-5h10M74 19l3-8 4 8m-8-4h10"/>';
      scroll.append(art,paragraph('tagline',null,'eyebrow'),paragraph('intro'));
      if(corrupt)scroll.append(paragraph('saveCorrupt',null,'small-note'));
      if(!storageOK)scroll.append(paragraph('saveFailed',null,'small-note'));
      const grid=el('div',undefined,'setup-grid');
      for(const [name,options] of [['scenario',E.SCENARIOS],['difficulty',E.DIFFICULTIES]]) {
        const label=el('label',t(name),'field'),select=el('select');select.name=name;select.id='setup-'+name;
        for(const v of options){const option=el('option',t(v));option.value=v;option.selected=v===state[name];select.append(option);}label.append(select);grid.append(label);
      }
      const seedLabel=el('label',t('seed'),'field seed-field'),input=el('input');input.id='setup-seed';input.name='seed';input.type='number';input.min='0';input.max='4294967295';input.step='1';input.required=true;input.value=payload?.seed??state.seed;input.inputMode='numeric';seedLabel.append(input);grid.append(seedLabel);scroll.append(grid,paragraph('seedHelp',null,'small-note'),paragraph('difficultyHelp',null,'small-note'));form.append(scroll);
      const row=el('div',undefined,'button-row intro-actions'),start=button(t('play'),()=>{},'primary',false,'start-game');start.type='submit';row.append(start);
      if(stored)row.prepend(button(t('continueGame'),()=>goLive(stored),'',false,'continue-game'));
      form.append(row);form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;state=E.create({seed:Number(input.value),scenario:form.elements.scenario.value,difficulty:form.elements.difficulty.value});corrupt=false;goLive();});body.append(form);
    } else if(kind==='help') {
      body.append(paragraph('mapKeys',null,'result-goals'));
      for(let i=1;i<=8;i++)body.append(paragraph('help'+i,null,'help-text'));
      body.append(button(t('backToMap'),closeDialog,'primary'));
    } else if(kind==='menu') {
      const grid=el('div',undefined,'menu-grid');
      for(const [key,fn] of [['empire',()=>openDialog('empire')],['chronicle',()=>openDialog('log')],['help',()=>openDialog('help')],['newGame',newIsland],['restart',()=>openDialog('restart')],['exportSave',exportSave],['importSave',()=>$('import-file').click()]])grid.append(button(t(key),fn,'',false,'menu-'+key));
      body.append(grid,paragraph('saveHint',null,'small-note'));if(!storageOK)body.append(paragraph('saveFailed',null,'small-note'));
    } else if(kind==='tech') {
      body.append(paragraph('scienceStat',{value:state.players[0].science,rate:E.empire(state,0).science}),paragraph('goalScience',null,'small-note'));
      const grid=el('div',undefined,'option-grid');
      for(const [id,d] of Object.entries(E.TECH)) {
        const known=state.players[0].tech.includes(id),available=E.canResearch(state,0,id),selectedResearch=state.players[0].research===id;
        const b=button('',()=>{if(commit({type:'research',tech:id}))closeDialog();},'option'+(known?' known':'')+(selectedResearch?' selected':''),!active||!!state.result||known||!available, 'tech-'+id);
        b.append(el('strong',(known?'✓ ':selectedResearch?'→ ':'')+t(id)),el('span',known?t('known'):t('techCost',{cost:d.cost}),'cost'),el('small',t(id+'Desc')));
        if(d.requires.length)b.append(el('small',t('needTech',{tech:d.requires.map(tid=>t(tid)).join(' + ')})));grid.append(b);
      }body.append(grid);
    } else if(kind==='city') {
      const c=state.cities.find(v=>v.id===payload&&v.owner===0);if(!c){closeDialog();return;}
      $('dialog-title').textContent=t('cityName',{owner:ownerName(0),n:c.name});
      const y=E.cityYield(state,c);body.append(paragraph('cityRates',{food:sign(y.surplus),production:y.production,science:y.science}),paragraph('cityFood',{food:c.food,cost:E.growthCost(c)},'small-note'));
      const label=el('label',t('focus'),'field'),select=el('select');select.id='city-focus';
      for(const value of E.FOCUS){const o=el('option',t(value));o.value=value;o.selected=c.focus===value;select.append(o);}select.addEventListener('change',()=>{if(commit({type:'focus',city:c.id,focus:select.value}))renderDialog();});select.disabled=!!state.result;label.append(select);body.append(label);
      body.append(el('p',t('buildings')+': '+(c.buildings.length?c.buildings.map(id=>t(id)).join(' · '):t('none')),'small-note'));
      if(c.project&&E.projectDef(c.project)) {
        const d=E.projectDef(c.project),cost=Math.max(0,d.cost-(c.progress[c.project]||0))*3;
        body.append(paragraph('projectStatus',{name:t(c.project),value:c.progress[c.project]||0,cost:d.cost}));
        body.append(button(t('rushCost',{cost}),()=>{if(commit({type:'rush',city:c.id}))renderDialog();},'',cost===0||state.players[0].gold<cost||c.completedTurn===state.turn||!!state.result,'rush-project'));
      }
      body.append(el('h3',t('chooseProject'),'section-label'));
      const grid=el('div',undefined,'option-grid');
      for(const id of [...Object.keys(E.UNITS),...Object.keys(E.BUILDINGS),'wealth','study']) {
        const d=E.projectDef(id),built=c.buildings.includes(id),available=E.canProject(state,c,id),b=button('',()=>{if(commit({type:'queue',city:c.id,project:id}))closeDialog();},'option'+(c.project===id?' selected':''),!available||!!state.result,'project-'+id);
        b.append(el('strong',(built?'✓ ':'')+t(id)),el('small',t(id+'Desc')));if(d)b.append(el('span',t('productionCost',{cost:d.cost})+((c.progress[id]||0)>0?' · '+c.progress[id]+'/'+d.cost:''),'cost'));
        if(d?.tech)b.append(el('small',t('needTech',{tech:t(d.tech)})));grid.append(b);
      }body.append(grid,paragraph('settlerHint',null,'small-note'),paragraph('unitCap',null,'small-note'));
    } else if(kind==='improve') {
      const u=state.units.find(v=>v.id===payload);if(!u){closeDialog();return;}
      body.append(paragraph('workerHint'));const options=E.improvementOptions(state,u),grid=el('div',undefined,'option-grid');
      for(const [id,d] of Object.entries(E.IMPROVEMENTS)){
        const b=button('',()=>{if(commit({type:'improve',unit:u.id,improvement:id}))closeDialog();},'option',!options.includes(id)||state.players[0].gold<d.gold||!!state.result,'improve-'+id);
        b.append(el('strong',t(id)),el('small',t(id+'Desc')),el('span',t('improvementCost',{cost:d.gold}),'cost'));grid.append(b);
      }body.append(grid);
    } else if(kind==='empire') {
      body.append(paragraph('goalScience',null,'result-goals'));
      for(let p=0;p<2;p++) {
        const e=E.empire(state,p),card=el('section',undefined,'empire-card');card.append(el('h3',ownerName(p)),paragraph('goalProgress',{cities:e.cities,pop:e.pop,streak:state.players[p].union}));
        if(p===0){card.append(paragraph('goldStat',{value:state.players[p].gold,rate:sign(e.gold)}),paragraph('scienceStat',{value:state.players[p].science,rate:e.science}));const list=el('div',undefined,'city-list');for(const c of E.ownCities(state,p))list.append(button(t('cityName',{owner:ownerName(p),n:c.name}),()=>{selected=cursor=c.tile;selectedKind='city';aim=null;closeDialog();render();}));card.append(list);}body.append(card);
      }
    } else if(kind==='log') {
      const list=el('ol',undefined,'chronicle');for(const entry of state.log.slice().reverse())list.append(el('li',t('logLine',{turn:entry.turn,message:logText(entry)})));body.append(list);
    } else if(kind==='restart') {
      body.append(paragraph('restartAsk'));const row=el('div',undefined,'button-row');row.append(button(t('cancel'),()=>openDialog('menu')),button(t('confirmRestart'),()=>{state=E.create({seed:state.seed,scenario:state.scenario,difficulty:state.difficulty});goLive();},'primary',false,'confirm-restart'));body.append(row);
    } else if(kind==='result'&&state.result) {
      const r=state.result,e=E.empire(state,0);body.append(el('div',r.winner===0?'✧':'❧','result-emblem'));
      const key=r.winner===-1&&r.reason==='expansion'?'resultTie':{science:'resultScience',expansion:'resultExpansion',conquest:'resultConquest',deadline:'resultDeadline'}[r.reason];
      body.append(paragraph(key,{owner:ownerName(r.winner)}),paragraph('resultStats',{turn:r.turn,cities:e.cities,pop:e.pop,tech:state.players[0].tech.length},'result-goals'));
      const row=el('div',undefined,'button-row');row.append(button(t('restart'),()=>openDialog('restart'),'primary'),button(t('newGame'),newIsland),button(t('resumeMap'),closeDialog));body.append(row);
    }
  }
  function logText(e) {
    const key='log'+e.key[0].toUpperCase()+e.key.slice(1);
    return t(key,{owner:ownerName(e.owner),item:e.item?t(e.item):'',city:e.city||''});
  }
  function exportSave() {
    const blob=new Blob([E.serialize(state)],{type:'application/json'}),url=URL.createObjectURL(blob),link=el('a');link.href=url;link.download='pocket-civilization-'+state.seed+'-t'+state.turn+'.json';link.dataset.noLang='';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('import-file').addEventListener('change',async event=>{
    const file=event.target.files[0];event.target.value='';if(!file)return;
    try {const value=file.size<=150000?E.deserialize(await file.text()):null;if(!value)throw new Error();goLive(value);toast(t('imported'));}
    catch {const p=paragraph('saveCorrupt',null,'small-note');if(dialog.open)body.prepend(p);else toast(t('saveCorrupt'));}
  });
  canvas.addEventListener('click',event=>{if(!active||busy)return;const rect=canvas.getBoundingClientRect(),x=Math.floor((event.clientX-rect.left-geometry.x)/geometry.cell),y=Math.floor((event.clientY-rect.top-geometry.y)/geometry.cell);if(x>=0&&x<E.W&&y>=0&&y<E.H)selectTile(E.idx(x,y));});
  canvas.addEventListener('keydown',event=>{
    if(!active||busy)return;
    const {x,y}=E.xy(cursor);let n=cursor;
    if(event.key==='ArrowLeft')n=E.idx(Math.max(0,x-1),y);else if(event.key==='ArrowRight')n=E.idx(Math.min(E.W-1,x+1),y);else if(event.key==='ArrowUp')n=E.idx(x,Math.max(0,y-1));else if(event.key==='ArrowDown')n=E.idx(x,Math.min(E.H-1,y+1));else if(event.key==='Enter'||event.key===' '){event.preventDefault();selectTile(cursor);return;}else return;
    event.preventDefault();cursor=n;draw();announce(tileLabel(n));
  });
  document.addEventListener('keydown',event=>{
    if(dialog.open||!active||event.repeat||['INPUT','SELECT','TEXTAREA'].includes(event.target.tagName)||event.ctrlKey||event.metaKey||event.altKey)return;
    if(event.key.toLowerCase()==='n'){event.preventDefault();nextUnit();}if(event.key.toLowerCase()==='e'){event.preventDefault();finishTurn();}if(event.key.toLowerCase()==='u'){event.preventDefault();undo();}
  });
  $('research').addEventListener('click',()=>openDialog('tech'));$('empire').addEventListener('click',()=>openDialog('empire'));
  $('help').addEventListener('click',()=>openDialog('help'));$('menu').addEventListener('click',()=>openDialog('menu'));
  $('undo').addEventListener('click',undo);$('next-unit').addEventListener('click',nextUnit);$('end-turn').addEventListener('click',finishTurn);
  $('zoom').addEventListener('click',()=>{zoom=zoom===1?1.8:1;$('zoom').textContent=zoom===1?'＋':'−';$('zoom').setAttribute('aria-pressed',zoom!==1);draw();});
  $('dialog-close').addEventListener('click',closeDialog);dialog.addEventListener('cancel',event=>{event.preventDefault();closeDialog();});
  new ResizeObserver(draw).observe($('map-stage'));
  window.addEventListener('boopland:languagechange',()=>{I.apply();render();if(modal)renderDialog();});
  window.addEventListener('pagehide',()=>{if(active)save();});
  window.PocketCivGame=Object.freeze({snapshot:()=>E.clone(state),tilePoint(n){const r=canvas.getBoundingClientRect(),c=E.xy(n);return {x:r.left+geometry.x+(c.x+.5)*geometry.cell,y:r.top+geometry.y+(c.y+.5)*geometry.cell};}});
  I.apply();render();openDialog('intro');
})();
