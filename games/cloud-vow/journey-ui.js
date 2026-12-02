/* UI adapter: the prologue remains playable and its existing saves continue into this campaign. */
window.CloudJourneyUI = function(host){
  'use strict';
  const J=window.CloudJourney, {$,t,escape:esc,button:btn,save,render,showModal,showToast,speak,line}=host;
  const S=()=>host.state(), active=()=>!!S().journey;
  const resources=()=>{const j=S().journey;return `<div class="resource-strip"><span>${esc(t('jGold'))} <b>${j.gold}</b></span><span>${esc(t('ore'))} <b>${j.ore}</b></span><span>${esc(t('herbs'))} <b>${j.herbs}</b></span></div>`;};
  const name=n=>t(J.names[n]);
  const clear=()=>J.current(S()).cleared.includes(S().journey.node);
  const glyphs={camp:'舍',fork:'路',battle:'战',market:'市',puzzle:'机',choice:'缘',elite:'印',cache:'匣',gate:'封',boss:'劫',exit:'渡',hermit:'隐',secret:'藏'};
  function skillName(id){return t('skill_'+id);}
  function status(){
    const s=S(),j=s.journey,m=J.current(s),n=j.node;
    if(j.trial)return t('jTrialStatus',{n:j.trial.floor,gold:j.trial.bankGold});
    if(n===15)return t(j.chapter===5?'jFinalPrompt':'jNextPrompt');
    if(!m.cleared.includes(n))return t('jTask_'+J.types[n]);
    return t('jRouteGoal',{n:m.keys.length});
  }
  function points(){
    const s=S(),j=s.journey;if(j.trial)return [{id:'jTrial',x:52,y:65,type:'rune',glyph:'境',key:'jTrial'}];
    const spots=[[13,65],[34,45],[68,45],[87,67]],m=J.current(s),n=j.node;
    const arr=J.links[n].map((next,i)=>({id:'jNode'+next,x:spots[i][0],y:spots[i][1],type:J.available(s,next)?'portal':'locked',glyph:J.available(s,next)?glyphs[J.types[next]]:'锁',label:name(next),disabled:!J.available(s,next)}));
    if(n===0)arr.push({id:'jCamp',x:50,y:69,type:'rest',glyph:'舍',key:'jCamp'});
    else if(n===3)arr.push({id:'jShop',x:50,y:69,type:'rest',glyph:'市',key:'jShop'});
    else if(!m.cleared.includes(n)||n===15)arr.push({id:'jEvent',x:50,y:68,type:['battle','elite','boss'].includes(J.types[n])?'enemy':'rune',glyph:glyphs[J.types[n]],label:name(n)});
    if(![0,1,3,11,13,14,15].includes(n)&&!m.gathered.includes(n))arr.push({id:'jHarvest',x:83,y:86,type:'herb',glyph:'采',key:n%2?'herbs':'ore'});
    return arr;
  }
  function renderWorld(){
    const s=S(),j=s.journey;
    $('chapter-label').textContent=t('chapter'+j.chapter);
    $('quest-title').textContent=j.trial?t('jTrial'):name(j.node);
    $('quest-detail').textContent=status();
    $('zone-name').textContent=t(chapterZone());
    $('zone-subtitle').textContent=t('jProgress',{n:J.current(s).cleared.filter(n=>J.current(s).visited.includes(n)).length,total:18});
    $('realm').textContent=t('jLevel',{n:s.level});
    $('upgrade-dot').hidden=s.level>=12||s.xp<J.xpCost(s);
    $('journey-tracker').hidden=host.isTitle();
    $('journey-tracker').textContent=j.trial?t('jTrialStatus',{n:j.trial.floor,gold:j.trial.bankGold}):t('jChapterProgress',{c:j.chapter,n:J.current(s).keys.length});
  }
  const chapterZone=()=>J.chapters[S().journey.chapter].zone;
  function renderBattle(){
    const s=S(),b=s.battle,j=s.journey;
    $('enemy-lineup').hidden=!b||host.isTitle();$('party-tactics').hidden=!b||host.isTitle();
    if(!b||host.isTitle())return;
    $('enemy-lineup').innerHTML=b.enemies.map((e,i)=>`<button class="foe-card ${b.target===i?'selected':''} ${e.hp===0?'fallen':''}" data-act="j:target:${i}" ${e.hp===0||b.result?'disabled':''} aria-pressed="${b.target===i}"><span class="foe-name">${esc(t(e.kind))}</span><span class="foe-hp">${e.hp} / ${e.maxHp}</span><span class="bar"><i style="width:${e.hp/e.maxHp*100}%"></i></span><span class="foe-weak">${esc(t(e.weak))} · ${'◆'.repeat(e.shield)}${'◇'.repeat(e.maxShield-e.shield)}</span><span class="foe-intent ${J.intent(e,b)==='heavy'?'heavy':''}">${esc(t('intent_'+J.intent(e,b)))}</span><span class="foe-sprite ${J.foes[e.kind].art}" aria-hidden="true"></span>${e.burn?`<span class="foe-condition">${esc(t('jBurnStatus',{n:e.burn}))}</span>`:''}</button>`).join('');
    $('party-tactics').innerHTML=`<span>${esc(t('jTactics'))} · ${esc(t('jQi',{n:b.qi}))}</span><div>${['heal','break','strike'].map(id=>`<button data-act="j:tactic:${id}" class="${j.tactic===id?'selected':''}" aria-pressed="${j.tactic===id}" ${b.result?'disabled':''}>${esc(t('tactic_'+id))}</button>`).join('')}</div><small>${esc(t('jRound',{n:b.round}))}${b.poison?' · '+esc(t('jPoisonStatus',{n:b.poison})):''}</small>`;
    $('battle-log').textContent=b.log.length?b.log.map(e=>t(e.key,{...e.values,...(e.values?.name?{name:t(e.values.name)}:{})})).join(' '):t('jBattleHint');
    if(b.result){$('battle-actions').innerHTML=btn(t(b.result==='won'?'next':'jReturnCamp'),'leaveBattle','primary',host.busy());return;}
    const actions=['attack',...j.loadout,'guard','potion','duet','flee'];
    $('battle-actions').innerHTML=actions.map((action,i)=>{
      const sk=J.skills[action];let label=sk?skillName(action):t(action==='flee'?'jFlee':action),detail='';
      if(sk)detail=b.cooldowns[action]>0?t('jCooldown',{n:b.cooldowns[action]}):t(sk.element)+' · '+t('jManaCost',{n:sk.mp});
      else if(action==='attack')detail=t('jBasicHint');else if(action==='guard')detail=t('jGuardHint');else if(action==='potion')detail=t('jPotionHint',{n:s.potions});else if(action==='duet')detail=t('jFocus',{n:b.focus});else detail=t('jFleeHint');
      return `<button data-battle="${action}" class="${sk?'skill':action}" ${host.busy()||!J.actionAllowed(s,action)?'disabled':''}><span>${esc(label)}</span><small>${esc(detail)}</small></button>`;
    }).join('');
    $('battle-actions').innerHTML+=`<button data-battle="tonic" ${host.busy()||!J.actionAllowed(s,'tonic')?'disabled':''}><span>${esc(t('jTonicItem'))}</span><small>${esc(t('jTonicHint',{n:j.tonics}))}</small></button>`;
  }
  function interact(id){
    const s=S(),j=s.journey;
    if(id.startsWith('jNode')){if(J.travel(s,Number(id.slice(5)))){host.stopWalking();save();render();}return;}
    if(id==='jCamp'){showModal('jCamp');return;}
    if(id==='jShop'){showModal('jShop');return;}
    if(id==='jTrial'){showModal('jTrial');return;}
    if(id==='jHarvest'){const resource=J.harvest(s);if(resource)showToast('jHarvested',{name:t(resource)});save();render();return;}
    if(id!=='jEvent')return;
    const type=J.types[j.node];
    if(['battle','elite','boss'].includes(type)){showModal('jEncounter');return;}
    if(type==='puzzle'){showModal('jPuzzle');return;}
    if(type==='exit'){showModal(j.finished&&j.chapter===5?'jEnding':j.chapter===5?'jFinal':'jChapterEnd');return;}
    if(type==='gate'){if(J.resolve(s))showToast('jGateOpen');else showToast('jNeedSeals');save();render();return;}
    showModal('jEvent');
  }
  function tabs(selected){return `<div class="journey-tabs">${[['cultivation','jGrowth'],['jSkills','jSkills'],['jTalents','jTalents'],['inventory','jEquipment']].map(([kind,key])=>btn(t(key),'j:modal:'+kind,selected===kind?'selected':'')).join('')}</div>`;}
  function itemDetails(id){const item=J.items[id],s=S(),rank=s.journey.upgrades[id]||0,parts=[];for(const [key,label]of[['attack','jAttack'],['defense','jDefense'],['hp','hp'],['mp','mp']])if(item[key])parts.push(t(label)+' +'+item[key]);if(rank)parts.push(t('jRank',{n:rank}));return parts.join(' · ');}
  function equipment(){const s=S(),j=s.journey;return j.bag.map(id=>`<div class="gear-row"><div><strong>${esc(t(id))}${j.upgrades[id]?' +'+j.upgrades[id]:''}</strong><small>${esc(itemDetails(id))}</small><p>${esc(t('trait_'+J.items[id].trait))}</p></div>${btn(t(j.gear[J.items[id].slot]===id?'jEquipped':'jEquip'),'j:equip:'+id,'',j.gear[J.items[id].slot]===id||!!s.battle||!!j.trial)}</div>`).join('');}
  function modal(kind){
    const s=S(),j=s.journey;let heading=kind,body='';
    if(kind==='jConfirm')return {heading:'jFarJourney',body:`<p>${esc(t('jSkipIntro'))}</p><div class="modal-buttons">${btn(t('cancel'),'close')}${btn(t('jFarJourney'),'j:fresh','primary')}</div>`};
    if(!j)return null;
    const m=J.current(s),n=j.node;
    if(kind==='help'){body=`<p>${esc(t('jHelp'))}</p>`;
    }else if(kind==='journal'){
      heading='jWorldMap';body=`<div class="chapter-tabs">${[2,3,4,5].map(c=>btn(t('jChapter',{n:c}),'j:chapter:'+c,c===j.chapter?'selected':'',c>j.unlocked||!!s.battle||!!j.trial)).join('')}</div><p class="map-instruction">${esc(t('jMapHint'))}</p><div class="journey-atlas"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${J.links.flatMap((nexts,a)=>nexts.filter(b=>b>a).map(b=>`<line x1="${J.mapPositions[a][0]}" y1="${100-J.mapPositions[a][1]}" x2="${J.mapPositions[b][0]}" y2="${100-J.mapPositions[b][1]}"/>`)).join('')}</svg>${J.types.map((type,i)=>{const known=m.visited.includes(i)||J.links[n].includes(i),can=J.available(s,i)||m.visited.includes(i)&&m.cleared.includes(i);return `<button class="map-node ${i===n?'current':''} ${m.cleared.includes(i)&&m.visited.includes(i)?'done':''} ${known?'':'fog'}" style="left:${J.mapPositions[i][0]}%;top:${100-J.mapPositions[i][1]}%" data-act="j:map:${i}" ${!can||i===n||s.battle||j.trial?'disabled':''} aria-label="${esc(known?name(i):t('jUnknown'))}"><b>${known?glyphs[type]:'?'}</b><span>${esc(known?name(i):t('jUnknown'))}</span></button>`;}).join('')}</div><p>${esc(status())}</p>${resources()}<div class="modal-buttons">${btn(t('jReturnCamp'),'j:camp','',!!s.battle||!!j.trial)}${btn(t('jQuests'),'j:modal:jQuests')}${j.finished?btn(t('viewEnding'),'j:modal:jEnding'):''}</div>`;
    }else if(kind==='cultivation'){
      heading='jGrowth';const st=J.stats(s);body=tabs(kind)+`<div class="character-card"><div class="character-art" aria-hidden="true"></div><div><h3>${esc(t('hero'))}</h3><p>${esc(t('jLevel',{n:s.level}))}</p><div class="stat-pairs"><span>${esc(t('jAttack'))} ${st.attack}</span><span>${esc(t('jDefense'))} ${st.defense}</span><span>${esc(t('hp'))} ${st.hp}</span><span>${esc(t('mp'))} ${st.mp}</span></div><strong>${esc(t('xp',{n:s.xp}))}</strong></div></div>`+(s.level<12?btn(t('breakthrough',{n:J.xpCost(s)}),'j:level','primary',s.xp<J.xpCost(s)||!!s.battle||!!j.trial):`<p>${esc(t('jLevelCap'))}</p>`)+`<p class="muted">${esc(t('jGrowthHint'))}</p>`;
    }else if(kind==='jSkills'){
      body=tabs(kind)+`<p>${esc(t('jSkillHint'))}</p>`+Object.entries(J.skills).map(([id,sk])=>`<div class="skill-row"><div><strong>${esc(skillName(id))}</strong><small>${esc(t(sk.element))} · ${esc(t('jManaCost',{n:sk.mp}))} · ${esc(t('jCooldown',{n:sk.cooldown}))}</small><p>${esc(t('skillDesc_'+id))}</p></div><div class="skill-slots">${[0,1].map(slot=>btn(j.loadout[slot]===id?'✓ '+(slot+1):t('jSlot',{n:slot+1}),'j:skill:'+id+':'+slot,'',sk.chapter>j.unlocked||!!s.battle||!!j.trial)).join('')}</div>${sk.chapter>j.unlocked?`<small>${esc(t('jUnlockChapter',{n:sk.chapter}))}</small>`:''}</div>`).join('');
    }else if(kind==='jTalents'){
      body=tabs(kind)+`<p>${esc(t('jTalentPoints',{n:j.points}))}</p>`+['blade','ward','flow'].map(id=>`<div class="gear-row"><div><strong>${esc(t('talent_'+id))} ${j.talents[id]} / 5</strong><p>${esc(t('talentDesc_'+id))}</p></div>${btn('+','j:talent:'+id,'',j.points<1||j.talents[id]>=5||!!s.battle||!!j.trial)}</div>`).join('')+btn(t('jRespec'),'j:respec','secondary',!!s.battle||!!j.trial);
    }else if(kind==='inventory'){
      heading='jEquipment';body=tabs(kind)+resources()+`<div class="item-row"><div><strong>${esc(t('potion'))} × ${s.potions}</strong><small>${esc(t('jPotionDesc'))}</small></div>${btn(t('use'),'j:consume:potion','',!!s.battle||!!j.trial||s.potions<1||s.hp>=s.maxHp)}</div><div class="item-row"><div><strong>${esc(t('jTonicItem'))} × ${j.tonics}</strong><small>${esc(t('jTonicDesc'))}</small></div>${btn(t('use'),'j:consume:tonic','',!!s.battle||!!j.trial||j.tonics<1||s.mp>=s.maxMp)}</div>`+equipment();
    }else if(kind==='jCamp'){
      body=`<p>${esc(t('campStory'+j.chapter))}</p>${resources()}<div class="camp-actions">${[['rest','tea'],['modal:jShop','jShop'],['modal:jForge','jForge'],['modal:jAlchemy','jAlchemy'],['modal:jQuests','jQuests'],['modal:jTrial','jTrial']].map(([a,k])=>btn(t(k),'j:'+a)).join('')}</div><p class="muted">${esc(t('jCampHint'))}</p>`;
    }else if(kind==='jShop'){
      body=resources()+[['potion','potion',25],['tonic','jTonicItem',30],['ore','ore',20],['herbs','herbs',15]].map(([id,key,cost])=>`<div class="item-row"><strong>${esc(t(key))}</strong>${btn(t('jBuy',{n:cost}),'j:buy:'+id,'',j.gold<cost)}</div>`).join('');
    }else if(kind==='jForge'){
      body=resources()+`<p>${esc(t('jForgeHint'))}</p>`+Object.values(j.gear).map(id=>{const cost=J.forgeCost(s,id),rank=j.upgrades[id]||0;return `<div class="gear-row"><div><strong>${esc(t(id))} +${rank}</strong><p>${esc(itemDetails(id))}</p></div>${btn(rank>=3?t('jMaxForge'):t('jForgeCost',{gold:cost.gold,ore:cost.ore}),'j:forge:'+id,'',rank>=3||j.gold<cost.gold||j.ore<cost.ore)}</div>`;}).join('');
    }else if(kind==='jAlchemy'){
      body=resources()+`<div class="item-row"><div><strong>${esc(t('potion'))}</strong><p>${esc(t('jRecipePotion'))}</p></div>${btn(t('jCraft'),'j:craft:potion','',j.herbs<2)}</div><div class="item-row"><div><strong>${esc(t('jTonicItem'))}</strong><p>${esc(t('jRecipeTonic'))}</p></div>${btn(t('jCraft'),'j:craft:tonic','',j.herbs<1||j.ore<1)}</div>`;
    }else if(kind==='jQuests'){
      body=`<p>${esc(t('jQuestHint'))}</p>`+['hunt','medicine','relic'].map(id=>{const ready=id==='hunt'?m.kills>=3:id==='medicine'?j.herbs>=4:m.relic;return `<div class="quest-row"><strong>${esc(t('quest_'+id))}</strong><p>${esc(t('questDesc_'+id))}</p><small>${esc(t('questReward_'+id))}</small>${btn(t(m.claims.includes(id)?'jClaimed':'jClaim'),'j:claim:'+id,'',j.node!==0||m.claims.includes(id)||!ready||!!s.battle||!!j.trial)}</div>`;}).join('');
    }else if(kind==='jEncounter'){
      heading=name(n);body=`<p>${esc(t(J.types[n]==='boss'?'bossStory'+j.chapter:'jEncounterDesc'))}</p><p class="muted">${esc(t('jBattleHint'))}</p><div class="modal-buttons">${btn(t('jSkills'),'j:modal:jSkills')}${btn(t('jFight'),'j:fight','primary')}</div>`;
    }else if(kind==='jEvent'){
      heading=name(n);const type=J.types[n];
      if(type==='choice')body=`<p>${esc(t('choiceStory'+j.chapter))}</p><div class="event-choices">${btn(t('jMercy'),'j:choice:mercy')}${btn(t('jInsight'),'j:choice:insight')}</div>`;
      else body=`<p>${esc(t('event_'+type))}</p>${btn(t('jCollect'),'j:resolve','primary')}`;
    }else if(kind==='jPuzzle'){
      heading='puzzle_'+J.chapters[j.chapter].puzzle;const p=m.puzzle;body=`<p>${esc(t('puzzleDesc_'+p.type))}</p>`;
      if(p.type==='lantern')body+=`<div class="lantern-grid">${p.cells.map((v,i)=>`<button class="${v?'lit':''}" data-act="j:puzzle:${i}" aria-pressed="${!!v}" aria-label="${esc(t('jLamp',{n:i+1}))}">${v?'✦':'◇'}</button>`).join('')}</div>`;
      if(p.type==='ice')body+=`<div class="ice-grid">${Array.from({length:25},(_,i)=>`<span class="${J.iceWalls.some(([x,y])=>x===i%5&&y===Math.floor(i/5))?'wall':''}">${i%5===p.x&&Math.floor(i/5)===p.y?'●':i===J.iceGoal[1]*5+J.iceGoal[0]?'✦':''}</span>`).join('')}</div><div class="ice-controls">${['up','left','down','right'].map(d=>btn(t('dir_'+d),'j:puzzle:'+d)).join('')}</div>`;
      if(p.type==='jars')body+=`<div class="jars">${p.jars.map((v,i)=>`<button class="${p.selected===i?'selected':''}" data-act="j:puzzle:${i}" aria-pressed="${p.selected===i}"><span class="jar-water" style="height:${v/[8,5,3][i]*100}%"></span><b>${v} / ${[8,5,3][i]}</b></button>`).join('')}</div>`;
      if(p.type==='stars')body+=`<p class="star-target">${esc(t('jStarTarget'))}</p><div class="stars">${p.rings.map((v,i)=>`<button data-act="j:puzzle:${i}"><span style="transform:rotate(${v*90}deg)">♧</span><small>${v}</small></button>`).join('')}</div>`;
      body+=`<div class="modal-buttons">${btn(t('jResetPuzzle'),'j:resetPuzzle')}${btn(t('jHint'),'j:hint')}</div><p class="muted">${esc(t('jMoves',{n:p.moves}))}</p><p id="puzzle-hint" class="puzzle-hint" hidden>${esc(t('hint_'+p.type))}</p>`;
    }else if(kind==='jChapterEnd'){
      heading='chapter'+j.chapter;body=`<div class="chapter-art ${chapterZone()}"></div><p>${esc(t('afterStory'+j.chapter))}</p><p>${esc(t('jChapterLoot',{name:t(J.chapters[j.chapter].weapon)}))}</p>${btn(t('jNextChapter'),'j:advance','primary')}`;
    }else if(kind==='jFinal'){
      body=`<p>${esc(t('jFinalStory'))}</p><p class="muted">${esc(t('jChoicesMatter',{m:j.mercy,i:j.insight}))}</p><div class="event-choices">${btn(t('jFinalHuman'),'j:finish:human')}${btn(t('jFinalFree'),'j:finish:free')}</div>`;
    }else if(kind==='jEnding'){
      heading='ending_'+j.ending;body=`<div class="chapter-art heaven"></div><p>${esc(t('endingDesc_'+j.ending))}</p><p>${esc(t('jFinalStats',{b:j.battles,l:s.level,t:j.bestTrial}))}</p><div class="modal-buttons">${btn(t('jWorldMap'),'j:modal:journal')}${btn(t('jTrial'),'j:campTrial')}</div>`;
    }else if(kind==='jTrial'){
      if(!j.trial){body=`<p>${esc(t('jTrialDesc'))}</p><p>${esc(t('jTrialBest',{n:j.bestTrial}))}</p>${btn(t('jEnterTrial'),'j:startTrial','primary',j.node!==0||!!s.battle)}`;}
      else{const tr=j.trial;body=`<p>${esc(t('jTrialStatus',{n:tr.floor,gold:tr.bankGold}))}</p><p>${esc(t('jTrialRisk'))}</p><div class="boon-list">${tr.offer.map(id=>`<button data-act="j:boon:${id}"><strong>${esc(t('boon_'+id))}</strong><span>${esc(t('boonDesc_'+id))}</span></button>`).join('')}</div>${!tr.offer.length&&!s.battle?btn(t('jEnterTrial'),'j:trialNext','primary'):''}${btn(t('jCashOut'),'j:cashOut','secondary',!!s.battle)}<p class="muted">${tr.boons.map(id=>esc(t('boon_'+id))).join(' · ')}</p>`;}
    }else return null;
    return {heading,body};
  }
  function refresh(){save();render();if($('modal').open)host.fillModal();}
  function handle(action){
    if(!action.startsWith('j:'))return false;
    const [_,verb,id,arg]=action.split(':'),s=S(),j=s.journey;
    if(verb==='fresh'){host.startCampaign(true);return true;}
    if(verb==='enter'){host.startCampaign(false);return true;}
    if(!j)return true;
    if(verb==='modal'){showModal(id);return true;}
    if(verb==='target'){J.target(s,Number(id));renderBattle();return true;}
    if(verb==='tactic'){J.tactic(s,id);save();renderBattle();return true;}
    if(verb==='map'){if(J.available(s,Number(id)))J.travel(s,Number(id));else J.fastTravel(s,j.chapter,Number(id));$('modal').close();}
    if(verb==='chapter'){if(J.fastTravel(s,Number(id),0))host.fillModal();}
    if(verb==='camp'){J.fastTravel(s,j.chapter,0);$('modal').close();}
    if(verb==='campTrial'){J.fastTravel(s,j.chapter,0);showModal('jTrial');}
    if(verb==='rest'&&J.rest(s))showToast('rested');
    if(verb==='level'&&J.cultivate(s))showToast('upgraded');
    if(verb==='talent')J.talent(s,id);
    if(verb==='respec')J.respec(s);
    if(verb==='equip')J.equip(s,id);
    if(verb==='skill')J.loadSkill(s,id,Number(arg));
    if(verb==='forge'&&J.forge(s,id))showToast('jForged');
    if(verb==='buy')J.buy(s,id);
    if(verb==='craft')J.craft(s,id);
    if(verb==='consume')J.consume(s,id);
    if(verb==='claim'&&J.claim(s,id))showToast('jRewarded');
    if(verb==='fight'){if(J.startBattle(s)){$('modal').close();host.stopWalking();}}
    if(verb==='choice'||verb==='resolve'){if(J.resolve(s,id)){$('modal').close();showToast('jRewarded');}}
    if(verb==='puzzle'){const value=/^[0-9]+$/.test(id)?Number(id):id;const result=J.puzzle(s,value);if(result==='solved'){$('modal').close();showToast('jPuzzleSolved');}}
    if(verb==='resetPuzzle')J.resetPuzzle(s);
    if(verb==='hint'){$('puzzle-hint').hidden=false;return true;}
    if(verb==='advance'){if(J.advance(s)){$('modal').close();speak([line('narrator',J.chapters[j.chapter].story)]);}}
    if(verb==='finish'){if(J.finish(s,id))showModal('jEnding');}
    if(verb==='startTrial'){if(J.startTrial(s))$('modal').close();}
    if(verb==='boon'){if(J.chooseBoon(s,id)){J.trialBattle(s);$('modal').close();}}
    if(verb==='trialNext'){if(J.trialBattle(s))$('modal').close();}
    if(verb==='cashOut'){if(J.cashOut(s)){$('modal').close();showToast('jRewarded');}}
    refresh();return true;
  }
  function leaveBattle(){const s=S(),old=s.battle;if(!J.leaveBattle(s))return;save();render();if(old.trial&&old.result==='won')showModal('jTrial');else if(old.result!=='won')showToast('jRetry');else if(J.types[old.node]==='boss')showToast('jChapterLoot',{name:t(J.chapters[s.journey.chapter].weapon)});}
  return {active,points,renderWorld,renderBattle,interact,modal,handle,leaveBattle};
};

