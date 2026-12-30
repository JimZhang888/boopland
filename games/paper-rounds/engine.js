(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PaperRounds=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const TOOLS=['peek','rotate','skip'];
  const clone=x=>JSON.parse(JSON.stringify(x));
  const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
  function config(level,mode){
    const n=mode==='endless'?Math.min(9,level+2):level;
    const tier=Math.floor((n-1)/3),variation=(n-1)%3;
    return {hp: n<4?3:n<7?4:5,live:2+tier+(variation===0?0:1),blank:2+(variation===1?1:0),style:(level-1)%3,tools:n===1?1:n===2?2:3};
  }
  function shuffle(a,rng){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function add(s,key,values={}){s.log.push({key,values});if(s.log.length>40)s.log.shift();s.event={key,values};}
  function refill(s,rng){
    const c=config(s.level,s.mode),vary=s.batch%3;
    s.initial=[c.live+(vary===1?1:0),c.blank+(vary===2?1:0)];
    s.rounds=shuffle([...Array(s.initial[0]).fill(1),...Array(s.initial[1]).fill(0)],rng);
    s.known=[null,null];s.ahead=[null,null];s.batch++;
    s.items.forEach(bag=>TOOLS.forEach((k,i)=>{if(s.combo||i<c.tools)bag[k]=Math.min(2,bag[k]+1);}));
    add(s,'loaded',{live:s.initial[0],blank:s.initial[1]});
  }
  function create(level=1,mode='campaign',rng=Math.random,combo=false){
    if(!int(level,1,99999)||!['campaign','endless'].includes(mode)||mode==='campaign'&&level>9)throw Error('Invalid stage');
    const c=config(level,mode),s={version:1,mode,level,hp:[c.hp,c.hp],rounds:[],initial:[0,0],batch:0,actor:0,known:[null,null],ahead:[null,null],items:[{peek:0,rotate:0,skip:0},{peek:0,rotate:0,skip:0}],used:false,turn:1,status:'playing',log:[],event:null};
    if(combo){s.combo=true;s.spent=0;}
    refill(s,rng);return s;
  }
  // Information boundary: AI receives this copy, never the hidden queue or opponent's private peek.
  function view(s,actor){
    const live=s.rounds.reduce((a,b)=>a+b,0),blank=s.rounds.length-live,known=s.known[actor];
    // A swapped packet can move a private observation to slot two.
    const after=s.ahead[actor];
    const uncertain=after===null ? live/(live+blank) : (live-after)/(live+blank-1);
    const mayFlip=s.actor===actor&&s.status==='playing'&&known!==null&&after!==null&&!s.flipped?.[actor];
    return {actor,mayFlip,turnActor:s.actor,turn:s.turn,hp:[...s.hp],live,blank,known,afterNext:s.ahead[actor],opponentKnows:s.known[1-actor]!==null,probability:known===null?uncertain:known,items:{...s.items[actor]},used:s.used,style:config(s.level,s.mode).style,status:s.status};
  }
  function choose(v,rng=Math.random){
    const p=v.probability,me=v.actor,other=1-me;
    if(v.mayFlip&&v.known===1&&v.afterNext===0&&v.hp[other]>1)return {type:'flip'};
    if(!v.used){
      if(v.style===2&&v.opponentKnows&&v.known===null&&v.items.rotate&&v.live&&v.blank)return {type:'rotate'};
      if(v.items.peek&&v.known===null&&p>0&&p<1&&(v.style!==0||p<.6))return {type:'peek'};
      if(v.style===1&&v.items.skip&&p>0&&p<.55&&v.hp[me]<=2)return {type:'skip'};
    }
    const threshold=v.style===0?.34:v.style===1?.56:.47;
    return {type:'fire',target:p===0?me:p===1?other:p>=threshold?other:me};
  }
  function act(s,actor,action,rng=Math.random){
    if(s.status!=='playing'||actor!==s.actor||!action)return false;
    const type=action.type;
    if(type==='flip'){
      if(!view(s,actor).mayFlip)return false;
      [s.rounds[0],s.rounds[1]]=[s.rounds[1],s.rounds[0]];
      [s.known,s.ahead]=[s.ahead,s.known];
      s.flipped??=[false,false];
      s.flipped[actor]=true;
      add(s,'flipped',{actor});
      return true;
    }
    if(TOOLS.includes(type)){
      if(s.used||s.items[actor][type]<1||type==='peek'&&s.known[actor]!==null||type==='rotate'&&s.rounds.length<2)return false;
      s.used=s.combo ? ++s.spent===2 : true;s.items[actor][type]--;
      if(type==='peek'){s.known[actor]=s.rounds[0];s.ahead[actor]=s.rounds[1]??null;add(s,'peeked',{actor});}
      if(type==='rotate'){shuffle(s.rounds,rng);s.known=[null,null];s.ahead=[null,null];add(s,'rotated',{actor});}
      if(type==='skip'){const round=s.rounds.shift();s.known=s.ahead;s.ahead=[null,null];add(s,'skipped',{actor,round});if(!s.rounds.length){const event=s.event;refill(s,rng);s.event=event;}}
      return true;
    }
    if(type!=='fire'||![0,1].includes(action.target))return false;
    const round=s.rounds.shift(),target=action.target;
    if(round)s.hp[target]--;
    s.known=s.ahead;s.ahead=[null,null];s.used=false;if(s.combo)s.spent=0;s.turn++;
    s.actor=round===0&&target===actor?actor:1-actor;
    add(s,'fired',{actor,target,round,kept:s.actor===actor});
    if(s.hp[target]===0){s.status=target===1?'won':'lost';return true;}
    if(!s.rounds.length){const event=s.event;refill(s,rng);s.event=event;}
    return true;
  }
  function restore(raw){
    try{
      const s=typeof raw==='string'?JSON.parse(raw):clone(raw);
      if(!s||s.version!==1||!['campaign','endless'].includes(s.mode)||!int(s.level,1,s.mode==='campaign'?9:99999))return null;
      const c=config(s.level,s.mode);
      if(!Array.isArray(s.hp)||s.hp.length!==2||!s.hp.every(v=>int(v,0,c.hp)))return null;
      if(!['playing','won','lost'].includes(s.status)||s.status==='playing'&&s.hp.includes(0)||s.status==='won'&&!(s.hp[1]===0&&s.hp[0]>0)||s.status==='lost'&&!(s.hp[0]===0&&s.hp[1]>0))return null;
      if(!Array.isArray(s.rounds)||s.rounds.length>10||!s.rounds.every(v=>v===0||v===1)||s.status==='playing'&&!s.rounds.length)return null;
      if(!Array.isArray(s.initial)||s.initial.length!==2||!s.initial.every(v=>int(v,1,6))||s.rounds.filter(x=>x===1).length>s.initial[0]||s.rounds.filter(x=>x===0).length>s.initial[1])return null;
      if(!Array.isArray(s.known)||s.known.length!==2||!s.known.every(v=>v===null||v===s.rounds[0]))return null;
      if(s.flipped!==undefined&&(!Array.isArray(s.flipped)||s.flipped.length!==2||s.flipped.some(x=>typeof x!=='boolean')))return null;
      if(!Array.isArray(s.ahead)||s.ahead.length!==2||!s.ahead.every((v,i)=>v===null||(v===s.rounds[1]&&(s.known[i]!==null||s.flipped?.[1-i]))))return null;
      if(![0,1].includes(s.actor)||typeof s.used!=='boolean'||!int(s.turn,1,1000000)||!int(s.batch,1,1000000))return null;
      if(!Array.isArray(s.items)||s.items.length!==2||!s.items.every(b=>b&&TOOLS.every(k=>int(b[k],0,2))))return null;
      if(s.combo!==undefined&&(s.combo!==true||!int(s.spent,0,2)||s.used!==(s.spent===2)))return null;
      const keys=['loaded','peeked','flipped','rotated','skipped','fired'];
      const good=e=>e&&keys.includes(e.key)&&e.values&&typeof e.values==='object'&&Object.values(e.values).every(v=>typeof v==='boolean'||int(v,0,10));
      if(!Array.isArray(s.log)||s.log.length>40||!s.log.every(good)||!good(s.event))return null;
      return s;
    }catch{return null;}
  }
  return Object.freeze({TOOLS,config,create,act,view,choose,restore});
});
