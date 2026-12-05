(function(root){
'use strict';
const list=[
 {id:'lu',asset:'wan',group:'companions'},
 {id:'shen',asset:'qinglan',group:'companions'},
 {id:'afu',asset:'afu',group:'acquaintances'},
 {id:'xu',asset:'xu',group:'acquaintances'},
 {id:'master',asset:'master',group:'acquaintances'},
 {id:'cui',asset:'cui',group:'acquaintances'},
 {id:'yinxing',asset:'yinxing',group:'acquaintances'},
 {id:'gui',asset:'gui',group:'acquaintances'},
 {id:'empress',asset:'empress',group:'acquaintances'},
 {id:'teacher',asset:'teacher',group:'acquaintances'}
];
const byId=Object.fromEntries(list.map(p=>[p.id,p]));
const byAsset=Object.fromEntries(list.map(p=>[p.asset,p]));
function speaker(who){return byId[who==='guest'?'empress':who]||null;}
function onStage(node){const active=speaker(node.who)||byAsset[node.actor];const other=byAsset[node.listener||node.actor];return{active:active||null,listener:other&&other!==active?other:null};}
function met(state,story){const ids=new Set();for(const id of [...state.history,state.node]){const node=story.byId[id];if(!node)continue;const pair=onStage(node);if(pair.active)ids.add(pair.active.id);if(pair.listener)ids.add(pair.listener.id);}return list.filter(p=>ids.has(p.id));}
const api={list,byId,byAsset,speaker,onStage,met};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.DaqianCharacters=api;
})(globalThis);
