const assert=require('node:assert/strict');
const oracle=require('./poker-oracle-a.cjs');
const {finalSnapshot,saveEvidence}=require('./review-a-helpers.cjs');
const game=finalSnapshot('ink-poker'),E=game.engine;
const targetNames=['high','pair','twoPair','three','straight','flush','fullHouse','four','straightFlush'];
const cards=Array.from({length:52},(_,i)=>({id:i+1,rank:Math.floor(i/4)+2,suit:['S','H','C','D'][i%4],mark:null}));
const hand=Array(5);let visited=0,mismatch=null;
const counts=oracle.fullEnumeration((ids,rank)=>{
 for(let i=0;i<5;i++)hand[i]=cards[ids[i]];
 const actual=E.evaluate(hand);visited++;
 if(actual.type!==targetNames[rank]&&!mismatch)mismatch={cards:hand.map(c=>({...c})),expected:targetNames[rank],actual};
});
const edges=[
 {name:'ace-low straight',ranks:[14,2,3,4,5],suits:[0,1,2,3,0]},
 {name:'ace-high straight',ranks:[10,11,12,13,14],suits:[0,1,2,3,0]},
 {name:'no wraparound straight',ranks:[12,13,14,2,3],suits:[0,1,2,3,0]},
 {name:'four suited cards are not a flush',ranks:[2,4,6,8],suits:[0,0,0,0]}
].map(edge=>{const input=edge.ranks.map((r,i)=>({id:i+1,rank:r,suit:['S','H','C','D'][edge.suits[i]]}));const expected=targetNames[oracle.category(edge.ranks.map((r,i)=>oracle.id(r,edge.suits[i])))],actual=E.evaluate(input);assert.equal(actual.type,expected);return {name:edge.name,expected,actual:actual.type};});
const result={scope:'Independent standard-deck rank enumeration; does not claim to validate campaign balance or UI.',slug:game.slug,revision:game.revision,engineHash:game.manifest.find(f=>f.name==='engine.js').sha256,visited,counts,edges,mismatch,sourceUnchanged:game.unchanged(),passed:mismatch===null&&game.unchanged()};
saveEvidence('ink-poker-enumeration-a.json',result);console.log(JSON.stringify(result,null,2));
assert.equal(mismatch,null);assert(result.sourceUnchanged);
