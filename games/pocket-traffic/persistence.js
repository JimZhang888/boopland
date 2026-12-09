(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./engine.js'));
  else root.PocketTrafficSave=factory(root.PocketTraffic);
})(typeof globalThis!=='undefined'?globalThis:this,function(E){
  'use strict';
  const KEY='boopland-pocket-traffic-v1';
  function empty(levels){return {version:1,current:0,records:{},session:E.newSession(levels[0]),checkpoint:null,recovered:false};}
  function decode(raw,levels){
    const fallback=empty(levels);
    if(raw===null||raw===undefined||raw==='')return fallback;
    let data;
    try{data=JSON.parse(raw);}catch{return {...fallback,recovered:true};}
    if(!data||data.version!==1||typeof data!=='object')return {...fallback,recovered:true};
    const current=Number.isInteger(data.current)&&data.current>=0&&data.current<levels.length?data.current:0;
    const records={};
    for(const level of levels){
      const best=data.records?.[level.id];
      if(Number.isInteger(best)&&best>=level.optimal&&best<=10000)records[level.id]=best;
    }
    const same=data.levelId===levels[current].id;
    const restored=same?E.restoreSession(levels[current],data.trail):null;
    const checkpoint=same&&data.checkpoint?.levelId===levels[current].id?E.restoreSession(levels[current],data.checkpoint.trail):null;
    return {version:1,current,records,session:restored||E.newSession(levels[current]),
      checkpoint:checkpoint&&!E.won(levels[current],checkpoint.positions)?checkpoint:null,recovered:!restored};
  }
  function encode(progress,levels){return JSON.stringify({version:1,current:progress.current,levelId:levels[progress.current].id,records:progress.records,trail:progress.session.trail,
    checkpoint:progress.checkpoint?{levelId:levels[progress.current].id,trail:progress.checkpoint.trail}:null});}
  function read(storage,levels){
    try{return {progress:decode(storage.getItem(KEY),levels),available:true};}
    catch{return {progress:empty(levels),available:false};}
  }
  function write(storage,progress,levels){try{storage.setItem(KEY,encode(progress,levels));return true;}catch{return false;}}
  return Object.freeze({KEY,empty,decode,encode,read,write});
});
