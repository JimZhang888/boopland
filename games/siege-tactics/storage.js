(function(root,factory){'use strict';if(typeof module==='object'&&module.exports)module.exports=factory(require('./engine.js'));else root.SiegeStorage=factory(root.SiegeEngine);})(typeof globalThis!=='undefined'?globalThis:this,function(E){
  'use strict';
  const KEY='boopland-siege-tactics-v1';
  function empty(){return {version:1,unlocked:1,medals:Array(12).fill(0),state:null};}
  function parse(raw){try{const data=JSON.parse(raw);if(!data||data.version!==1||!Number.isInteger(data.unlocked)||data.unlocked<1||data.unlocked>12||!Array.isArray(data.medals)||data.medals.length!==12||data.medals.some(v=>!Number.isInteger(v)||v<0||v>3))return empty();return {version:1,unlocked:data.unlocked,medals:data.medals,state:data.state?E.restore(data.state):null};}catch{return empty();}}
  function create(storage,suffix=''){let memory=empty(),available=true;try{memory=parse(storage.getItem(KEY+suffix));}catch{available=false;}
    return {get available(){return available;},read(){return JSON.parse(JSON.stringify(memory));},write(value){memory=parse(JSON.stringify(value));try{storage.setItem(KEY+suffix,JSON.stringify(memory));available=true;return true;}catch{available=false;return false;}}};}
  return {KEY,empty,parse,create};
});
