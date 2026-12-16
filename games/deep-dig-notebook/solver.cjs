'use strict';
// An independent route planner. It only changes the game through perform().
const E=require('./engine.js');
function planner(state,below=false) {
  const source=E.index(state.x,state.y),dist=new Map([[source,0]]),prev=new Map(),todo=[[0,source]];
  while(todo.length){
    todo.sort((a,b)=>b[0]-a[0]);const [cost,id]=todo.pop();if(cost!==dist.get(id))continue;
    const x=id%E.WIDTH,y=Math.floor(id/E.WIDTH);
    for(const [dx,dy]of E.DIRS){const nx=x+dx,ny=y+dy;if(below&&ny===0)continue;if(nx<0||nx>=E.WIDTH||ny<0||ny>=E.HEIGHT)continue;
      const next=E.index(nx,ny),c=state.map[next];if(state.hp[next]<0||state.hp[next]>0&&c.zone>state.upgrades.drill)continue;
      const weight=state.hp[next]===0?1:3+E.hits(state,next)*5;
      const ncost=cost+weight;if(ncost<(dist.get(next)??Infinity)){dist.set(next,ncost);prev.set(next,id);todo.push([ncost,next]);}
    }
  }
  return {dist,route(id){if(!dist.has(id))return null;const found=[id];while(found.at(-1)!==source)found.push(prev.get(found.at(-1)));return found.reverse();}};
}
function makePilot(seed=E.DEFAULT_SEED,options={}) {
  let state=E.newGame(seed,!!options.expedition),actions=0;const log=[];
  function act(action){const before=state.completed,r=E.perform(state,action);actions++;if(actions>30000)throw Error('Solver action budget');if(options.record)log.push({...action});if(!r.ok)throw Error('Unexpected '+r.code+' '+JSON.stringify(action));if(state.completed!==before||state.phase==='won'){const reload=E.deserialize(E.serialize(state));if(!reload.ok)throw Error('Save rejected after goal '+state.completed);Object.assign(state,reload.state);options.onStage?.(state);}return r;}
  function home(){if(state.phase==='stranded')act({type:'rescue'});else if(state.y>0)act({type:'return'});}
  function go(target,relay=null){let guard=0;while(E.index(state.x,state.y)!==target){if(++guard>5000)throw Error('Route budget');if(relay!==null&&!state.y)act({type:'follow',id:relay});
      const p=planner(state,relay!==null).route(target);if(!p||p.length<2)throw Error('Unreachable target '+target);
      const next=p[1],tile=state.map[next];
      if(state.hp[next]>0 && (E.load(state)+tile.weight>E.capacity(state)||state.energy<=1)){
        if(state.energy<=1&&state.cell){act({type:'cell'});continue;}home();continue;
      }
      act({type:'step',dx:next%E.WIDTH-state.x,dy:Math.floor(next/E.WIDTH)-state.y});
    }}
  function mineOne(mineral=true){const p=planner(state);const targets=state.map.map((tile,id)=>({tile,id,cost:p.dist.get(id)??Infinity})).filter(o=>state.hp[o.id]>0&&o.tile.zone<=state.upgrades.drill&&(!mineral||o.tile.weight)&&o.cost<Infinity).sort((a,b)=>a.cost-b.cost);if(!targets.length)throw Error('No resource remains');go(targets[0].id);}
  function earn(amount){let guard=0;home();while(state.money<amount){if(++guard>1000)throw Error('Economy budget');while(E.load(state)<E.capacity(state)-1&&E.bagValue(state)+state.money<amount)mineOne();home();}}
  function upgrade(gear,level){while(state.upgrades[gear]<level){home();const cost=E.PRICES[gear][state.upgrades[gear]];earn(cost);act({type:'upgrade',gear});}}
  function survey(z){
    if(!state.expedition||state.flags[z]===3||state.phase==='won')return;
    const a=E.checkpoint(state,z,1),b=E.checkpoint(state,z,2);
    go(a);go(b,a);home();
    if(state.flags[z]!==3)throw Error('Missing seal '+z);
  }
  function run(){
    const targets=E.markers(seed,state.expedition);
    while(state.completed<1)mineOne();home();
    while(state.completed<2){mineOne();if(state.sold.length+state.bag.length>=10||E.load(state)>=E.capacity(state)-1)home();}home();
    survey(0);if(state.phase!=='won')go(E.index(targets[0].x,targets[0].y));home();
    upgrade('battery',1);upgrade('bag',1);upgrade('drill',1);
    go(E.index(9,24));home();
    survey(1);if(state.phase!=='won')go(E.index(targets[1].x,targets[1].y));home();
    upgrade('drill',2);upgrade('battery',2);upgrade('bag',2);
    while(state.completed<7)mineOne();home();
    while(E.soldValue(state)<700){mineOne();if(E.soldValue(state)+E.bagValue(state)>=700||E.load(state)>=E.capacity(state)-1)home();}home();
    survey(2);if(state.phase!=='won')go(E.index(targets[2].x,targets[2].y));home();
    upgrade('drill',3);go(E.index(9,60));home();
    survey(3);if(state.phase!=='won')go(E.index(targets[3].x,targets[3].y));home();
    if(state.phase!=='won')throw Error('Campaign not complete '+state.completed);
    return {state,actions,log};
  }
  return {get state(){return state;},get actions(){return actions;},act,home,go,survey,mineOne,earn,upgrade,run};
}
module.exports={planner,makePilot};
if(require.main===module){const p=makePilot();const {state,actions}=p.run();console.log(JSON.stringify({seed:state.seed,goals:state.completed,actions,trips:state.trips,dug:state.dug,coins:state.money,upgrades:state.upgrades,soldValue:E.soldValue(state)},null,2));}
