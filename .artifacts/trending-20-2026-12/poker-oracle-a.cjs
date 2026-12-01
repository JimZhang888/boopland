// Independent rank oracle: card ID = (rank - 2) * 4 + suit, rank 2..14.
// Does not import game production logic or its tests.
const assert=require('node:assert/strict');
const NAMES=['high','pair','two-pair','trips','straight','flush','full-house','quads','straight-flush'];
function category(cards){
 const ranks=new Uint8Array(15),suits=new Uint8Array(4);
 for(const id of cards){ranks[Math.floor(id/4)+2]++;suits[id%4]++;}
 let pair=0,trips=0,quads=0,distinct=0,low=15,high=0;
 for(let rank=2;rank<=14;rank++)if(ranks[rank]){distinct++;low=Math.min(low,rank);high=rank;if(ranks[rank]===2)pair++;else if(ranks[rank]===3)trips++;else if(ranks[rank]===4)quads++;}
 const flush=cards.length===5&&suits.some(n=>n===5),straight=cards.length===5&&distinct===5&&(high-low===4||(ranks[14]&&ranks[2]&&ranks[3]&&ranks[4]&&ranks[5]));
 return flush&&straight?8:quads?7:trips&&pair?6:flush?5:straight?4:trips?3:pair===2?2:pair?1:0;
}
function evaluate(cards){
 assert(cards.length>=1&&cards.length<=5);
 assert(cards.every(id=>Number.isInteger(id)&&id>=0&&id<52));
 assert.equal(new Set(cards).size,cards.length,'Physical cards must be unique');
 return {index:category(cards),category:NAMES[category(cards)]};
}
function fullEnumeration(visitor){
 const counts=Array(9).fill(0),cards=Array(5);
 for(let a=0;a<48;a++)for(let b=a+1;b<49;b++)for(let c=b+1;c<50;c++)for(let d=c+1;d<51;d++)for(let e=d+1;e<52;e++){
  cards[0]=a;cards[1]=b;cards[2]=c;cards[3]=d;cards[4]=e;const rank=category(cards);counts[rank]++;if(visitor)visitor(cards,rank);
 }
 return Object.fromEntries(NAMES.map((name,i)=>[name,counts[i]]));
}
const id=(rank,suit)=>(rank-2)*4+suit;
function selfCheck(){
 assert.equal(evaluate([[14,0],[2,1],[3,2],[4,3],[5,0]].map(c=>id(...c))).category,'straight');
 assert.equal(evaluate([[10,2],[11,2],[12,2],[13,2],[14,2]].map(c=>id(...c))).category,'straight-flush');
 assert.equal(evaluate([[12,0],[13,1],[14,2],[2,3],[3,0]].map(c=>id(...c))).category,'high');
 assert.equal(evaluate([[2,0],[4,0],[6,0],[8,0]].map(c=>id(...c))).category,'high');
 const counts=fullEnumeration();
 assert.deepEqual(counts,{high:1302540,pair:1098240,'two-pair':123552,trips:54912,straight:10200,flush:5108,'full-house':3744,quads:624,'straight-flush':40});
 return {status:'oracle-self-check-only; target game not yet reviewed',hands:2598960,counts};
}
module.exports={NAMES,evaluate,category,fullEnumeration,id,selfCheck};
if(require.main===module)console.log(JSON.stringify(selfCheck(),null,2));
