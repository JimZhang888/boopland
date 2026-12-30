/* The engine owns every cost, including the predictions shown while rearranging. */
const Flight = (() => {
  'use strict';
  const max = [12, 12, 12, 12, 8];
  const roads = [
    { km:100, rest:1, food:2, skies:['rain','tail','storm'] },
    { km:120, rest:3, food:0, skies:['head','rain','head'] },
    { km:150, rest:1, food:1, skies:['pass','pass','storm'] },
    { km:100, rest:0, food:0, skies:['clear','tail','head'] }
  ];
  const costs = { // leader, shoulders, wingtips
    clear:[3,1,-1], tail:[2,1,-2], head:[6,2,-1],
    rain:[4,2,0], pass:[5,2,-1], storm:[6,3,0]
  };
  function rng(seed) {
    let x=seed>>>0;
    return () => {
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      return x/4294967296;
    };
  }
  function forecast(seed, block, road) {
    let list=roads[road].skies.slice();
    const next=rng((seed ^ Math.imul(road+17*block,0x9e3779b1))>>>0);
    if (block) {
      for(let i=2;i>0;i--){
        const j=Math.floor(next()*(i+1));
        [list[i],list[j]]=[list[j],list[i]];
      }
      if(block===3) list[list.indexOf(road===0?'tail':road===1?'rain':'pass')]='storm';
    }
    return list.map((sky,i)=>({sky,side:(!block && !i) ? 0 : next()<.5 ? 1 : 2}));
  }
  function choices(s){
    const block=s.leg/3;
    const omit=(Math.floor(rng(s.seed)()*3)+block)%3;
    return [0,1,2].filter(i=>i!==omit);
  }
  function fresh(seed, daily=false){
    return { seed:seed>>>0, daily, phase:'plan', leg:0, order:[0,1,2,3,4],
      energy:[12,10,11,9,5], supply:2, lift:1, kit:1, km:0, roads:[3],
      leads:[], meal:-1, soar:false, failed:[] };
  }
  function sky(s){
    return forecast(s.seed, s.roads.length-1, s.roads.at(-1));
  }
  function preview(s){
    const weather=sky(s)[s.leg%3], {side,sky:name}=weather;
    const captain=s.order[0], left=s.leads.at(-1);
    const nextLift=s.soar ? s.lift-2 : Math.min(3,s.lift+Number(left!=null && left!==captain));
    const energy=[], failed=[];
    for(let slot=0;slot<5;slot++){
      const id=s.order[slot], row=Math.ceil(slot/2);
      let spend=costs[name][row];
      if (row && side) spend+=((slot%2===1 ? 1 : 2)===side ? 1 : row===2 ? -1 : 0);
      if (id===4) spend+=row===0?2:row===1?1:0;
      if (captain===0 && !row && name==='head') spend-=3;
      if (captain===1 && row===1 && ['storm','rain'].includes(name)) spend-=1;
      if (captain===2 && ['pass','storm'].includes(name) && row===2) spend-=1;
      if (captain===3 && id===4) spend-=2;
      if (s.soar) spend-=row===0?2:row===1?1:0;
      const before=Math.min(max[id],s.energy[id]+(s.meal===id?6:0));
      energy[id]=Math.min(max[id],before-spend);
      if(energy[id]<=0) failed.push(id);
    }
    return { energy, failed, nextLift, weather, km:roads[s.roads.at(-1)].km };
  }
  function swap(s,a,b){
    if(s.phase!=='plan'||a===b||!s.order.includes(a)||!s.order.includes(b))return false;
    const i=s.order.indexOf(a),j=s.order.indexOf(b);
    [s.order[i],s.order[j]]=[b,a];
    return true;
  }
  function feed(s,id) {
    if(s.phase!=='plan'||s.supply<1||!s.order.includes(id)||s.energy[id]>=max[id])return false;
    s.meal=s.meal===id?-1:id;
    return true;
  }
  function lift(s) {
    if(s.phase!=='plan'||s.lift<2)return false;
    s.soar=!s.soar;
    return true;
  }
  function recover(s){
    if(s.phase!=='plan'||s.kit!==1)return false;
    s.kit=0;
    s.energy=s.energy.map((v,i)=>Math.min(max[i],v+4));
    if(s.energy[s.meal]===max[s.meal])s.meal=-1;
    return true;
  }
  function fly(s,confirm=false) {
    if(s.phase!=='plan')return false;
    const p=preview(s);
    if(p.failed.length){
      if(!confirm)return false;
      s.failed=p.failed;
      s.phase='lost';
      return true;
    }
    s.supply-=Number(s.meal>=0);
    s.lift=p.nextLift; s.meal=-1; s.soar=false;
    s.energy=p.energy; s.km+=p.km; s.leads.push(s.order[0]);
    s.leg++;
    s.phase=s.leg===12?'won':s.leg%3===0?'fork':'plan';
    return true;
  }
  // Exposed lake shores offer less shelter in a headwind. An open pass
  // supplies an updraft, useful even to a flock already at full energy.
  function stop(s,id){
    const [first]=forecast(s.seed,s.leg/3,id);
    const road=roads[id];
    const rest=id===1&&first.sky==='head'?2:road.rest;
    const lift=id===2&&first.sky==='pass'?Math.min(2,3-s.lift):0;
    return {...road,rest,lift,energy:s.energy.map((n,i)=>Math.min(max[i],n+rest))};
  }
  function camp(s,id) {
    if(s.phase!=='fork'||!choices(s).includes(id))return false;
    const bonus=stop(s,id);
    s.roads.push(id);
    s.supply+=bonus.food;
    s.energy=bonus.energy;
    s.lift+=bonus.lift;
    s.phase='plan';
    return true;
  }
  // Store only formation choices, never projected energy or resources.
  // The forecast and the actual handoff both obey the normal flight rules.
  function validRelay(choice){
    return !!choice&&Array.isArray(choice.order)&&choice.order.length===5&&
      max.every((_,id)=>choice.order.includes(id))&&Number.isInteger(choice.meal)&&
      choice.meal>=-1&&choice.meal<5&&typeof choice.soar==='boolean';
  }
  function handoff(s,choice){
    if(s.phase!=='plan'||!validRelay(choice))return false;
    s.order=choice.order.slice();
    const fed=choice.meal<0||feed(s,choice.meal);
    const gliding=!choice.soar||lift(s);
    return fed&&gliding;
  }
  function project(s,relay,leg){
    if(s.phase!=='plan'||!Number.isInteger(leg)||leg<=s.leg||Math.floor(leg/3)!==Math.floor(s.leg/3))return;
    const trial={...s,order:s.order.slice(),leads:s.leads.slice()};
    let skipped=false;
    while(trial.leg<leg){
      if(!fly(trial))return;
      if(relay[trial.leg]&&!handoff(trial,relay[trial.leg]))skipped=true;
    }
    return {trial,skipped};
  }
  function badges(s) {
    return [s.km>=1470,s.kit===1,s.energy[4]>=5,[0,1,2,3].every(i=>s.leads.includes(i))];
  }
  function valid(s){
    const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
    const arr=(a,n)=>Array.isArray(a)&&a.length===n;
    if(!s||!int(s.seed,4294967295)||typeof s.daily!=='boolean'||!int(s.leg,12)||
      !['plan','fork','won','lost'].includes(s.phase)||
      !arr(s.order,5)||!s.order.every(i=>int(i,4))||new Set(s.order).size!==5||
      !arr(s.energy,5)||!s.energy.every((v,i)=>int(v,max[i])&&v>0)||
      !int(s.supply,8)||!int(s.lift,3)||!int(s.kit,1)||!int(s.meal+1,5)||typeof s.soar!=='boolean'||
      (s.soar&&s.lift<2)||(s.meal>=0&&(!s.supply||s.energy[s.meal]===max[s.meal]))||
      !arr(s.leads,s.leg)||!s.leads.every(i=>int(i,4))||!Array.isArray(s.failed)||
      (s.leg===12)!==(s.phase==='won')||
      (s.phase==='fork'&&(!s.leg||s.leg%3))||
      !arr(s.roads,Math.floor((s.leg-Number(['won','fork'].includes(s.phase)))/3)+1)||
      s.roads[0]!==3||!s.roads.slice(1).every((r,i)=>choices({seed:s.seed,leg:3*i+3}).includes(r)))return false;
    if(s.km!==s.leads.reduce((n,_,i)=>n+roads[s.roads[Math.floor(i/3)]].km,0))return false;
    return s.phase==='lost'?s.failed.length>0&&s.failed.join()===preview(s).failed.join():s.failed.length===0;
  }
  return { max,costs,roads,forecast,choices,fresh,sky,preview,swap,feed,lift,recover,fly,stop,camp,badges,valid,project,handoff,validRelay };
})();
if(typeof module==='object')module.exports=Flight;
