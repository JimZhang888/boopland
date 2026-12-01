const assert=require('node:assert/strict');
const E=require('./engine.js');
function idle(s,type){return s.stacks.filter(x=>!x.job).flatMap(x=>x.cards).filter(c=>type==='person'?E.TYPES[c.type].group==='person':c.type===type);}
function launch(s,id){
  const r=E.RECIPE[id],picked=[];
  for(const [type,n]of Object.entries(r.need)){
    const cs=idle(s,type).filter(c=>!picked.includes(c.id)).slice(0,n);
    assert.equal(cs.length,n,`missing ${type} for ${id}, day ${s.day}`);picked.push(...cs.map(c=>c.id));
  }
  // All assembly uses the same move/split actions as the UI. Add the person last.
  for(const cid of picked){if(E.locate(s,cid).cards.length>1)assert.equal(E.move(s,cid,null).ok,true);}
  const target=E.locate(s,picked[0]).id;
  for(const cid of picked.slice(1)){const moved=E.move(s,cid,target);assert.equal(moved.ok,true,`${id}: ${moved.error}`);}
  assert.equal(s.stacks.find(x=>x.id===target).job?.recipe,id,`did not launch ${id}`);
  return target;
}
// An independent resource planner. It never inserts cards, edits the day, or sets
// victory. It uses legal move/cancel/repeat/pause/tick actions from a fresh valley.
function playCampaign(seed){
  const s=E.create(seed);let steps=0,actions=0,beforeFinal='';
  const provider={wood:'logging',stone:'quarrying',berry:'forage',seed:'forage',fiber:'forage',fish:'fishing',clay:'explore',ore:'explore',map:'explore',herb:'expedition',crystal:'expedition',grain:'grow',flour:'flour',coal:'charcoal',iron:'iron',plank:'planks',brick:'bricks',rope:'rope',workbench:'workbench',garden:'garden',mill:'mill',oven:'oven',smelter:'smelter',hut:'hut',spear:'spear',guard:'train',bow:'bow',ranger:'ranger',palisade:'palisade',tower:'tower',bandage:'bandages',lens:'lens',beacon:'beacon',bread:'bread',stew:'stew'};
  function fight(){
    for(const foe of E.enemies(s)){
      const dst=E.locate(s,foe.id);if(dst.job)continue;
      const fighters=E.people(s).filter(c=>c.type==='guard'||c.type==='ranger').sort((a,b)=>b.hp-a.hp);
      let n=0;
      for(const c of fighters){const src=E.locate(s,c.id);if(src.job?.recipe==='combat')continue;if(src.job)E.cancel(s,src.id);if(E.move(s,c.id,dst.id).ok){n++;actions++;}if(n===2)break;}
    }
  }
  function step(){
    assert(++steps<8000,'simulation must terminate');fight();E.pause(s,false);
    if(s.day===12&&s.time===119)beforeFinal=E.snapshot(s);
    E.tick(s,1);
    assert.notEqual(s.status,'lost',`lost on day ${s.day}: ${s.reason}`);
    assert(E.validate(s),`invalid after tick ${steps}`);
  }
  function produce(id){
    const r=E.RECIPE[id];
    for(let loop=0;loop<100;loop++){
      if(E.enemies(s).length){step();continue;}
      let ready=true;
      for(const [type,n]of Object.entries(r.need)){
        if(type==='person'){if(idle(s,'person').length<1){step();ready=false;break;}}
        else if(idle(s,type).length<n){ensure(type,n);ready=false;}
      }
      if(!ready)continue;
      const target=launch(s,id);actions+=Object.values(r.need).reduce((a,b)=>a+b,0);
      while(s.stacks.find(x=>x.id===target)?.job&&s.status==='playing')step();
      return;
    }
    throw Error('planner could not produce '+id);
  }
  function ensure(type,n){let tries=0;while(idle(s,type).length<n){assert(++tries<100,`resource loop: ${type}`);assert(provider[type],`no provider for ${type}`);produce(provider[type]);}}
  const foodJob=launch(s,'forage');E.repeat(s,foodJob);
  ensure('workbench',1);ensure('spear',1);produce('train');
  ensure('garden',1);ensure('palisade',1);
  ensure('spear',1);produce('train');
  ensure('hut',1);ensure('oven',1);ensure('mill',1);ensure('bread',2);produce('recruit');
  ensure('beacon',1);ensure('tower',1);
  // Heal through the real bandage recipe; regular meals also restore health.
  ensure('bandage',4);
  while(s.status==='playing'){
    if(!E.enemies(s).length){
      const injured=idle(s,'person').find(c=>c.hp<E.TYPES[c.type].hp-2);
      if(injured&&idle(s,'bandage').length){const bandage=idle(s,'bandage')[0];if(E.locate(s,bandage.id).cards.length>1)E.move(s,bandage.id,null);E.move(s,injured.id,E.locate(s,bandage.id).id);}
    }
    step();
  }
  assert.equal(s.status,'won');assert.equal(s.day,12);assert(E.count(s,'beacon')>=1);assert(E.people(s).length>=3);assert.equal(E.enemies(s).length,0);assert.equal(s.stats.fed,12);
  return {s,steps,actions,beforeFinal};
}

module.exports={idle,launch,playCampaign};
