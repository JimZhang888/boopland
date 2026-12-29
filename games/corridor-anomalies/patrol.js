// Patrols use their own replay so an unfinished 4-chapter notebook never changes.
(function(root,factory){
  if(typeof module==='object' && module.exports)module.exports=factory(require('./engine.js'));
  else root.CorridorPatrol=factory(root.CorridorEngine);
})(globalThis,function(E){
  'use strict';
  const names=[...E.CHAPTERS,'bakery','stars'];
  // One anchor per change. Both sides of every new pair can be the reference.
  const additions=[
    [['letter',552,204],['keeper',624,395],['sign',249,217],['rug',446,456]],
    [['insect',131,155],['basket',295,452],['snail',759,212],['sprout',553,243]],
    [['jelly',132,94],['beacon',593,214],['crab',297,445],['boat',736,285]],
    [['kite',220,113],['keeper',277,468],['moth',580,269],['roller',682,477]],
    [['keeper',249,397],['oven',138,260],['steam',136,91],['wheat',260,175],
      ['balance',724,171],['bread',653,307],['cake',789,304],['whisk',562,221],
      ['pretzel',449,55],['jam',386,437],['flour',579,438],['sign',337,219]],
    [['scope',157,258],['stars',302,94],['moon',130,96],['saturn',450,56],
      ['chart',741,168],['globe',673,346],['comet',568,223],['book',341,413],
      ['keeper',536,448],['quill',812,342],['visitor',335,235],['stone',134,449]]
  ];
  const all=[...E.ANOMALIES,...additions.flatMap((list,chapter)=>list.map(([feature,x,y],i)=>({
    chapter,feature,region:[x,y],id:names[chapter]+'-'+(i+(chapter<4?9:1))
  })))];
  const sets=names.map((_,i)=>all.filter(a=>a.chapter===i));
  const byId=Object.fromEntries(all.map(a=>[a.id,a]));
  const validSeed=n=>Number.isInteger(n)&&n>=0&&n<=999999;
  function shuffle(list,seed){
    // Avalanche nearby route numbers before Fisher-Yates.
    seed=Math.imul(seed^(seed>>>16),0x7feb352d);
    seed=Math.imul(seed^(seed>>>15),0x846ca68b);
    seed^=seed>>>16;
    const out=list.slice();
    for(let i=out.length-1;i>0;i--){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      let j=Math.floor(seed/4294967296*(i+1));
      [out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  }
  function route(seed){
    if(!validSeed(seed))throw Error('Invalid route');
    const first=4+seed%2;
    return [first,...shuffle([0,1,2,3,9-first],seed)].map((chapter,i)=>{
      const key=(Math.imul(seed+17,2246822519)+Math.imul(chapter+19,3266489917))>>>0;
      // Every block of three numbered routes samples all twelve motifs in each room.
      const deck=shuffle(sets[chapter],Math.floor(seed/3)+chapter*16381);
      const start=seed%3*4;
      const ids=shuffle([...deck.slice(start),...deck.slice(0,start)].slice(0,4+(key>>>15)%3),key).map(a=>a.id);
      const rows=[[],ids.splice(0,2)];
      if(ids.length>3 && (key&32))rows.push(ids.splice(0,2));
      for(const id of ids)rows.push([id]);
      while(rows.length<5)rows.push([]);
      return {chapter,period:(i+seed)%3,mask:(key>>>6)&4095,rows:shuffle(rows,key^0x519bb12)};
    });
  }
  function create(seed,arranged=true){
    return {seed,arranged,route:route(seed),phase:'baseline',stop:0,index:0,correct:0,streak:0,
      mistakes:0,totalRounds:0,last:null,actions:[]};
  }
  const current=s=>s.route[s.stop];
  function card(s){
    const {chapter,period,mask,rows}=current(s);
    return {chapter,period,mask,arranged:s.arranged,ids:rows[s.index],round:s.totalRounds+(s.phase==='decision'?1:0),seed:s.seed};
  }
  function model(c,reference=false){
    const result=c.chapter<4?E.scene(c.chapter):{chapter:c.chapter};
    if(c.period!=null){
      result.period=c.period;
      // The reference and all returns share a floor plan. Legacy patrols
      // and their recorded mistakes keep the original arrangement.
      if(c.arranged===true)result.layout=Math.imul(c.seed+131*(c.chapter+1),0x9e3779b1)>>>29;
      additions[c.chapter].forEach(([name],i)=>{result[name]=!!(c.mask&(1<<i));});
    }
    if(!reference)for(const id of c.ids){
      const a=byId[id];
      if(!a||a.chapter!==c.chapter)throw Error('Invalid scene');
      result[a.feature]=!result[a.feature];
    }
    return result;
  }
  const answers=['forward','back','pair'];
  function step(prev,action){
    const s={...prev,actions:[...prev.actions,action]};
    if(s.phase==='baseline'&&action==='begin')s.phase='decision';
    else if(s.phase==='decision'&&answers.includes(action)){
      const ids=card(s).ids,correct=answers[ids.length]===action;
      s.totalRounds++;
      if(correct){s.streak++;s.correct++;}
      else {s.streak=0;s.mistakes++;}
      s.last={correct,ids,choice:action,cleared:s.index===current(s).rows.length-1};
      s.phase='feedback';
    }else if(s.phase==='feedback'&&action==='next'){
      if(!s.last.cleared){s.index++;s.phase='decision';}
      else if(s.stop===5)s.phase='victory';
      else {s.stop++;s.index=0;s.phase='baseline';}
      s.last=null;
    }else throw Error('Invalid patrol action');
    return s;
  }
  // Store only bounded, validated cards for the field guide and error review.
  function validCard(c){
    if(!c||!Number.isInteger(c.chapter)||!sets[c.chapter]||!Array.isArray(c.ids)||c.ids.length>2||
      new Set(c.ids).size!==c.ids.length||c.ids.some(id=>typeof id!=='string'||byId[id]?.chapter!==c.chapter))return false;
    if(!Number.isInteger(c.round)||c.round<1)return false;
    if(c.period==null)return c.chapter<4&&c.ids.length<2&&c.ids.every(id=>E.ANOMALIES.includes(byId[id]));
    return [0,1,2].includes(c.period)&&validSeed(c.seed)&&Number.isInteger(c.mask)&&c.mask>=0&&c.mask<=4095;
  }
  function read(raw){
    if(!raw)return {run:null,active:false,notes:{},errors:[],best:{}};
    try{
      const data=JSON.parse(raw),{active,notes,errors,best}=data;
      if(data.version!==1||typeof active!=='boolean'||!notes||Array.isArray(notes)||typeof notes!=='object'||
        !Array.isArray(errors)||errors.length>30||!errors.every(c=>validCard(c)&&answers.includes(c.choice)&&c.choice!==answers[c.ids.length]&&(c.period!=null||c.choice!=='pair'))||
        !Object.entries(notes).every(([id,c])=>validCard(c)&&c.ids.includes(id))||
        !best||typeof best!=='object'||Array.isArray(best)||Object.keys(best).length>50||
        !Object.entries(best).every(([k,v])=>String(+k)===k&&validSeed(+k)&&Number.isInteger(v)&&v>=0&&v<=36))throw Error();
      let run=null;
      if(data.run){
        const {seed,actions}=data.run;
        if(!Array.isArray(actions)||actions.length>78)throw Error();
        run=actions.reduce(step,create(seed,data.run.arranged===true));
      }else if(active)throw Error();
      return {active,run,notes,errors,best};
    }catch{return {...read(null),corrupt:true};}
  }
  function save({active,run,notes,errors,best}){
    return JSON.stringify({version:1,active,run:run?{seed:run.seed,arranged:run.arranged,actions:run.actions}:null,notes,errors,best});
  }
  return Object.freeze({all,sets,byId,validSeed,route,create,current,card,model,answers,step,read,save});
});
