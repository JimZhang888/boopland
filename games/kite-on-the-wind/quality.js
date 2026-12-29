/* Local flight log. High scores are merged on write, including the four
   original precision keys. A blocked store still permits session progress. */
const FlightLog=(()=>{
  'use strict';
  if(typeof KiteFlight==='undefined')return null;
  const key='boopland-kite-log-v2';
  const old='boopland-kite-precision-';
  const valid=(v,max=1e9)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
  let blocked=false;
  function read(k){try{return (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(k);}catch{blocked=true;return null;}}
  function write(k,value){try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(k,value);if(k===key)blocked=false;}catch{blocked=true;}}
  const empty=()=>({records:{},points:0,gates:0,chain:0,rig:0,level:1});
  function merge(log,data){
    for(const field of ['points','gates','chain'])if(valid(data?.[field]))log[field]=Math.max(log[field],data[field]);
    for(const [id,r] of Object.entries(data?.records||{})){
      if(!/^(?:[0-9]|1[0-8])\.(?:all|[0-5])$/.test(id)||!valid(r?.score,100)||!valid(r?.stars,3)||!r.stars||!valid(r?.points))continue;
      const before=log.records[id];
      log.records[id]={score:Math.max(r.score,before?.score||0),stars:Math.max(r.stars,before?.stars||0),points:Math.max(r.points,before?.points||0)};
    }
  }
  function update(log,initial){
    let data;
    try{data=JSON.parse(read(key));}catch{}
    merge(log,data);
    for(const suffix of ['route',0,1,2]){
      const raw=read(old+suffix);
      if(!raw?.trim())continue;
      const n=Number(raw);
      if(!Number.isFinite(n)||n<0||n>100)continue;
      merge(log,{records:{['0.'+(suffix==='route'?'all':suffix)]:{score:Math.round(n),stars:n>=85?3:n>=55?2:1,points:0}}});
    }
    if(initial){
      if(valid(data?.rig,3))log.rig=data.rig;
      if(valid(data?.level,18))log.level=data.level;
    }
  }
  const data=empty();
  update(data,true);
  const get=(level,p=null)=>data.records[level+'.'+(p??'all')];
  function completed(){
    let n=0;
    while(n<18&&get(n+1))n++;
    return n;
  }
  if(data.level>completed()+1)data.level=completed()+1;
  if(KiteFlight.rigs[data.rig].unlock>completed())data.rig=0;
  function save(){update(data,false);write(key,JSON.stringify(data));}
  function finish(s){
    const previous=completed();
    if(s.level<0){
      merge(data,{points:s.points,chain:s.chain,gates:s.passed});
    }else if(s.outcome==='finish'){
      const id=s.level+'.'+(s.practice??'all');
      merge(data,{records:{[id]:{score:KiteFlight.score(s),stars:KiteFlight.stars(s),points:s.points}}});
      if(!s.level)write(old+(s.practice??'route'),String(get(0,s.practice).score));
      if(s.level>0&&s.practice===null&&s.level===previous+1)data.level=Math.min(s.level+1,18);
    }
    save();
    return completed()!==previous?KiteFlight.rigs.find(r=>r.unlock===completed()):null;
  }
  window.addEventListener('storage',e=>{if(e.key===key)update(data,false);});
  return {data,get,completed,finish,save,get blocked(){return blocked;}};
})();
