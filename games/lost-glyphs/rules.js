(function(root){'use strict';
const groups=[[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23]];
// Deliberately non-alphabetic and non-iconic marks. Semantic IDs never appear on screen.
const paths=['M8 8L24 28L14 28M8 18L27 8','M8 10L25 10L12 28M22 19L28 26','M10 7L10 29L26 21M16 12L25 12','M7 24L26 24L19 7M7 14L14 14','M8 8Q30 7 24 22L8 28M12 18L17 18','M7 8L7 27L28 15L17 15','M8 9L27 27M27 8L16 8L16 20','M9 7L27 17L9 28L9 17L18 17','M8 8L25 8L25 27L13 19M7 27L13 27','M8 11Q27 1 27 17Q27 31 8 25M17 11L17 21','M7 7L18 27L28 7M7 18L12 18','M9 9L27 9L18 27L9 9M9 24L12 28','M7 10L27 18L7 26M18 7L18 12','M8 7L8 28L27 28M17 9L27 16L17 21','M7 9L18 9L18 28L28 18M7 19L11 23','M8 8L28 8L8 28L28 28M18 14L24 20','M8 7L26 17L8 27M8 17L13 17M25 26L28 26','M8 8L8 27L27 8L27 27M14 28L18 28','M9 7L25 7L25 27L9 27M9 17L18 17','M8 8Q28 8 28 27L8 27M8 18L16 18','M8 8L27 17L8 27M16 8L27 8M17 27L27 27','M8 27L8 8L27 27M18 7L27 7','M8 8L27 8L27 27M8 17L18 27L18 17','M8 7L18 17L8 27M26 7L16 17L26 27M11 17L24 17'];
const scenes=[
 {pairs:[[1,4],[0,4]],art:['giftSeed','giftWater']}, {pairs:[[2,5,7],[3,6,7]],art:['dayOpen','nightClosed']}, {pairs:[[3,5,7],[2,6,7]],art:['nightOpen','dayClosed']}, {pairs:[[4,0],[4,1]],art:['jug','pouch']},
 {pairs:[[9,12,10],[11,13,10]],art:['birdTree','stoneTree']}, {pairs:[[8,14,7],[9,15,7]],art:['personGate','birdGate']}, {pairs:[[9,13,10],[11,12,10]],art:['birdBelow','stoneAbove']}, {pairs:[[8,15,11],[9,14,11]],art:['personStone','birdStone']},
 {pairs:[[16,1],[17,1],[18,1]],art:['count1','count2','count3']}, {pairs:[[19,0],[20,0]],art:['empty','full']}, {pairs:[[2,21,3],[3,22,2]],art:['timeline','timeline']}, {pairs:[[8,9,23,4,0],[8,9,23,4,1]],art:['togetherWater','togetherSeed']}
];
const locks=[
 {signs:[[3,5,7],[4,0]],fields:[{key:'time',options:[2,3]},{key:'gate',options:[5,6]},{key:'gift',options:[0,1]}],answer:[3,5,0]},
 {signs:[[8,14,10],[9,12,11]],fields:[{key:'person',options:[12,13,14,15]},{key:'bird',options:[12,13,14,15]},{key:'perch',options:[10,11]}],answer:[14,12,11]},
 {signs:[[18,1],[20,0],[2,21,3]],fields:[{key:'amount',options:[16,17,18]},{key:'bowl',options:[19,20]},{key:'first',options:[2,3]}],answer:[18,20,2]},
 {signs:[[3,22,2],[8,14,10],[9,12,11],[23,4,17,1]],fields:[{key:'time',options:[2,3]},{key:'person',options:[14,15]},{key:'bird',options:[12,13]},{key:'amount',options:[16,17,18]},{key:'method',options:[21,22,23]}],answer:[3,14,12,17,23]}
];
// The optional second notebook shares the illustrated evidence, never the first notebook's answers.
function edition(s){
 const marks=paths.map((_,i)=>i), order=groups.map(g=>g.slice());
 const candidates=groups.map(g=>[3,0,6,2,7,4,1,5].map(i=>g[i]));
 if(!s.variation)return {marks,order,candidates,locks};
 let seed=s.variation;
 const draw=n=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor(seed/4294967296*n);
 };
 function shuffle(items){
  for(let n=items.length;n>1;n--){
   const k=draw(n);
   [items[n-1],items[k]]=[items[k],items[n-1]];
  }
 }
 shuffle(marks);order.forEach(shuffle);candidates.forEach(shuffle);
 const puzzles=locks.map(l=>({...l}));
 // Choose one of the seven *other* combinations in each three-way binary lock.
 const other=()=>draw(7)+1;
 let k=other();
 const sky=k&1?2:3, gate=k&2?6:5, gift=k&4?1:0;
 puzzles[0].signs=[[sky,gate,7],[4,gift]];
 puzzles[0].answer=[sky,gate,gift];
 k=other();
 const person=k&1?15:14,bird=k&2?13:12,perch=k&4?10:11;
 puzzles[1].signs=[[8,person,draw(2)?7:10],[9,bird,perch]];
 puzzles[1].answer=[person,bird,perch];
 k=draw(5);
 const amount=16+k%3, bowl=k<3?19:20;
 puzzles[2].signs=[[amount,1],[bowl,0],draw(2)?[3,22,2]:[2,21,3]];
 puzzles[2].answer=[amount,bowl,2];
 k=other();
 const side=k&1?15:14, high=k&2?13:12, total=k&4?(draw(2)?16:18):17;
 puzzles[3].signs=[[3,22,2],[8,side,10],[9,high,11],[23,4,total,1]];
 puzzles[3].answer=[3,side,high,total,23];
 return {marks,order,candidates,locks:puzzles};
}
function fresh(variation=0){return {...(variation?{variation,active:true}:{}),version:1,chapter:0,solved:[false,false,false],doors:[false,false,false,false],seen:Array(12).fill(false),guesses:Array(24).fill(-1),choices:locks.map(l=>l.answer.map(()=>-1)),scene:0,tab:'scene',page:0};}
function unlocked(s,c){return Number.isInteger(c)&&c>=0&&c<4&&(c===0||s.doors.slice(0,c).every(Boolean));}
function validate(s,c){return c<3&&unlocked(s,c)&&groups[c].every(id=>s.guesses[id]===id)&&s.seen.slice(c*4,c*4+4).every(Boolean);}
function operate(s,c,values){
 if(!unlocked(s,c)||!(c===3?s.solved.every(Boolean):s.solved[c]))return false;
 const answer=edition(s).locks[c].answer;
 return Array.isArray(values)&&values.length===answer.length&&values.every((v,i)=>v===answer[i]);
}
function sanitize(raw){const s=fresh();if(!raw||raw.version!==1)return s;
 if(Number.isSafeInteger(raw.variation)&&raw.variation>0&&raw.variation<=4294967295){
  s.variation=raw.variation;s.active=raw.active===true;
 }
 if(Array.isArray(raw.guesses))s.guesses=s.guesses.map((_,i)=>groups[Math.floor(i/8)].includes(raw.guesses[i])?raw.guesses[i]:-1);
 if(Array.isArray(raw.seen))s.seen=s.seen.map((_,i)=>raw.seen[i]===true);
 for(let c=0;c<4;c++){if(!unlocked(s,c))break;if(c<3)s.solved[c]=raw.solved?.[c]===true&&validate(s,c);const vals=raw.choices?.[c];if(Array.isArray(vals))s.choices[c]=s.choices[c].map((_,i)=>locks[c].fields[i].options.includes(vals[i])?vals[i]:-1);s.doors[c]=raw.doors?.[c]===true&&operate(s,c,s.choices[c]);}
 for(let c=0;c<3;c++)if(!unlocked(s,c)){groups[c].forEach(i=>s.guesses[i]=-1);s.seen.fill(false,c*4,c*4+4);}
 s.chapter=unlocked(s,raw.chapter)?raw.chapter:0;s.tab=['scene','book','lock'].includes(raw.tab)?raw.tab:'scene';s.scene=Number.isInteger(raw.scene)&&raw.scene>=0&&raw.scene<4?raw.scene:0;s.page=raw.page===1?1:0;return s;}
const api={groups,paths,scenes,locks,edition,fresh,unlocked,validate,operate,sanitize};if(typeof module!=='undefined')module.exports=api;else root.GlyphRules=api;
})(typeof window!=='undefined'?window:globalThis);
