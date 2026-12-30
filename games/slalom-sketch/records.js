(() => {
  'use strict';
  const E=window.Slalom;
  const prefix='boopland-slalom-sketch-',cache=new Map();
  let temporary=false;
  const pending=new Set();
  function read(key){
    try{return (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(prefix+key);}catch{temporary=true;return null;}
  }
  function write(key,value){
    try{
      (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(prefix+key,JSON.stringify(value));
      pending.delete(key);
    }catch{pending.add(key);}
    temporary=pending.size!==0;
  }
  function json(key){
    const raw=read(key);
    if(!raw||raw.length>240000)return null;
    try{return JSON.parse(raw);}catch{return null;}
  }
  const isTime=(cs,c)=>Number.isSafeInteger(cs)&&cs>=Math.floor(c.finish/c.speed*65)&&cs<=24000;
  function validTrail(list,c,cs){
    if(!Array.isArray(list)||list.length<2||list.length>1500)return [];
    let last=null;
    for(const p of list){
      if(!p||![p.x,p.y,p.angle,p.time].every(Number.isFinite)||Math.abs(p.x)>185||
          (p.lift!=null&&(!Number.isFinite(p.lift)||p.lift<0||p.lift>1))||
          Math.abs(p.angle)>1.01||p.y>c.finish||p.time>cs/100+.01||
          (last?(p.time<=last.time||p.y<=last.y||p.y-last.y>5):(p.x!==0||p.y!==0||p.time!==0)))return [];
      last=p;
    }
    return c.finish-last.y<3?list:[];
  }
  const keyFor=c=>c.parts?'daily':c.id;
  function best(c){
    const key=keyFor(c);
    if(cache.get(key)?.id===c.id)return cache.get(key);
    const data=json('v2-'+key);
    let entry={cs:null,trail:[],splits:[],id:c.id};
    if(data?.id===c.id&&isTime(data.cs,c)){
      entry.cs=data.cs;
      entry.trail=validTrail(data.trail,c,data.cs);
      if(Array.isArray(data.splits)&&data.splits.length===3&&data.splits[2]===data.cs&&
        data.splits.every((v,i,a)=>Number.isSafeInteger(v)&&v>(a[i-1]||0)))entry.splits=data.splits;
    }
    if(!c.parts){
      const old=Number(read('v1-'+c.id));
      if(isTime(old,c)&&(!entry.cs||old<entry.cs)){
        entry={id:c.id,cs:old,splits:[],trail:validTrail(json('v1-'+c.id+'-trail'),c,old)};
        write('v2-'+key,entry);
      }
    }
    cache.set(key,entry);return entry;
  }
  function save(run,today){
    if(!run.finished||run.sector!==-1)return false;
    const c=run.course,key=keyFor(c),field='v2-'+key,splits=run.splits.map(s=>s.cs),cs=splits.at(-1);
    let prev=best(c);
    const peer=json(field);
    // A race can finish after midnight. Keep its result here without displacing today's ghost.
    const late=c.parts && c.day!==today && peer?.id==='day-'+today;
    if(peer?.id===c.id&&isTime(peer.cs,c)&&(!prev.cs||peer.cs<prev.cs)){
      pending.delete(field);
      temporary=pending.size!==0;
      cache.delete(key);
      prev=best(c);
    }
    if(prev.cs&&(prev.cs<cs||(prev.cs===cs&&prev.splits.length&&prev.trail.length))){
      if(!late&&pending.has(field))write(field,prev);
      return false;
    }
    const trail=run.trail.map(p=>({x:+p.x.toFixed(3),y:p.y,angle:+p.angle.toFixed(4),time:p.time,...(p.lift?{lift:+p.lift.toFixed(3)}:{})}));
    const entry={id:c.id,cs,trail,splits};
    cache.set(key,entry);
    if(!late)write(field,entry);
    return !prev.cs||cs<prev.cs;
  }
  function tour(index){
    const key='tour-'+index;
    if(cache.has(key))return cache.get(key);
    const data=json(key);
    const valid=(a,max)=>Array.isArray(a)&&a.length<=max&&a.every((v,i)=>isTime(v,E.tours[index][i]));
    const entry={times:valid(data?.times,2)?data.times:[],
      best:valid(data?.best,3)&&data.best.length===3?data.best:[]};
    cache.set(key,entry);return entry;
  }
  function commit(index,times){
    const key='tour-'+index,entry=tour(index);
    if(times.length===3){
      const sum=a=>a.reduce((v,t)=>v+t,0);
      if(!entry.best.length||sum(times)<sum(entry.best))entry.best=times;
      entry.times=[];
    }else entry.times=times;
    write(key,entry);
  }
  let show=read('ghost')!=='false';
  window.addEventListener('storage',e=>{
    if(!e.key||e.key.startsWith(prefix)){
      if(!temporary)cache.clear();
      show=read('ghost')!=='false';
      window.dispatchEvent(new Event('slalom:records'));
    }
  });
  window.SkiBook={best,save,tour,commit,get temporary(){return temporary;},
    get show(){return show;},toggle(){show=!show;write('ghost',show);}};
})();
