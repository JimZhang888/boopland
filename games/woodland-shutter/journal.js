(function(root){
  'use strict';
  const F=typeof module==='object' && module.exports?require('./field.js'):root.WoodlandField;
  const key='boopland.woodland-shutter.journal.v2';
  const legacy='boopland.woodland-shutter.journal.v1';
  const valid=(n,a=0,b=1)=>Number.isFinite(n)&&n>=a&&n<=b;
  const int=(n,a,b)=>Number.isInteger(n)&&valid(n,a,b);
  const parse=str=>{try{return JSON.parse(str)}catch{return null}};
  const array=x=>Array.isArray(x)?x:[];
  function restoreShot(s) {
    const v=s?.view,c=s?.camera;
    if(!v||!c||!int(v.route,0,8)||!F.routes[v.route].includes(s.i)||
      !valid(v.w,244,20000)||!valid(v.h,172,20000)||!valid(v.drift,-1,1)||
      !valid(c.x,0,v.w)||!valid(c.y,0,v.h)||!valid(s.time,0,F.visitEnd)||!valid(s.focus)) return null;
    const {route,drift,w,h}=v;
    return F.expose({i:s.i,time:s.time,focus:s.focus,view:{route,drift,w,h},camera:{x:c.x,y:c.y,...F.frame}});
  }
  function resume(s){
    if(!s || !int(s.route,0,8) || !int(s.visit,0,5) || !valid(s.time,0,F.visitEnd)||
       !valid(s.focus)||!valid(s.drift,-1,1)||!valid(s.aim?.x)||!valid(s.aim.y)||
       !Array.isArray(s.order)||s.order.length!==6||!F.routes[s.route].every(i=>s.order.includes(i))||
       !Array.isArray(s.shots)||s.shots.length>6)return null;
    const shots=s.shots.map(restoreShot);
    if(!shots.every(p=>p && p.view.route===s.route))return null;
    const {route,order,visit,time,drift,focus}=s;
    return {...F.outing(Math.random,false,route),order,visit,time,drift,focus,
      aim:{x:s.aim.x,y:s.aim.y},focusing:s.focusing===true,panning:s.panning===true&&s.focusing===true&&focus>=.995&&shots.length<6,shots,film:6-shots.length};
  }
  function load(get,today){
    const data=parse(get(key))||{}, old=array(parse(get(legacy)));
    const best=F.birds.map((_,i)=>{
      const previous=array(data.legacy)[i];
      return i<6?Math.max(int(old[i],40,100)?old[i]:0,int(previous,40,100)?previous:0):0;
    });
    const album=F.birds.map((_,i)=>{
      const shot=restoreShot(array(data.album)[i]);
      if(!shot||shot.index!==i||shot.total<40)return null;
      best[i]=Math.max(best[i],shot.total);
      return shot;
    });
    const records=F.routes.map((_,i)=>{
      const v=array(data.records)[i];
      return int(v,0,3)?v:0;
    });
    const daily=data.daily?.day===today.day && int(data.daily.stars,0,3)?data.daily:{day:today.day,stars:0};
    const state=resume(data.state)||F.outing();
    return {best,album,records,daily,state};
  }
  function record(book,today) {
    const s=book.state,shot=s.shots.at(-1);
    if(shot?.total>=40){
      const i=shot.index;
      if(shot.total>=(book.album[i]?.total||0))book.album[i]=shot;
      book.best[i]=Math.max(book.best[i],shot.total);
    }
    if(!s.film){
      const r=s.route;
      book.records[r]=Math.max(book.records[r],F.stars(s.shots,F.brief(r)));
      if(r===today.route)book.daily.stars=Math.max(book.daily.stars,F.stars(s.shots,F.brief(r,today)));
    }
  }
  // Merge only durable accomplishments. Each tab keeps its own live shot.
  function merge(book,other) {
    book.album.forEach((shot,i)=>{
      if((other.album[i]?.total||0)>(shot?.total||0))book.album[i]=other.album[i];
      book.best[i]=Math.max(book.best[i],other.best[i]);
    });
    other.records.forEach((n,i)=>{book.records[i]=Math.max(book.records[i],n)});
    if(book.daily.day===other.daily.day)book.daily.stars=Math.max(book.daily.stars,other.daily.stars);
  }
  function save(book,set) {
    const {state,album,records,daily}=book;
    set(key,JSON.stringify({state,album,records,daily,legacy:book.best.slice(0,6)}));
    // Preserve the original six numeric records for legacy clients.
    set(legacy,JSON.stringify(book.best.slice(0,6)));
  }
  const api={key,legacy,load,merge,save,record,restoreShot};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.WoodlandJournal=api;
})(globalThis);
