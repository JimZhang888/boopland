(function(root){
'use strict';
const data=typeof module!=='undefined'&&module.exports?require('./leaves.js'):root.DaqianPoems;
const story=typeof module!=='undefined'&&module.exports?require('./story.js'):root.DaqianStory;
data.rounds.imperial={title:'微服考校',topic:'不写风月，只写人间',hint:'以民生为题，写出寻常百姓的劳作与悲欢。',tags:['民生','忧国'],bonus:['民生'],sample:'minnong'};
const poems=data.poems, byPoem=Object.fromEntries(poems.map(p=>[p.id,p]));
const normalize=s=>Array.from(String(s).normalize('NFKC')).map(c=>data.traditional[c]||c).join('').replace(/[^\u3400-\u9fff]/g,'');
const candidates=poems.flatMap(p=>[p.body,...p.variants].flatMap(body=>['',p.title,p.author,p.title+p.author,p.author+p.title].map(prefix=>({id:p.id,text:normalize(prefix+body)}))));
function distance(a,b){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}return row[b.length];}
function identify(text){
 const n=normalize(text);if(!n)return {status:'empty',poemId:null};if(String(text).length>1800)return {status:'long',poemId:null};
 // Only punctuation, spacing and the supported Chinese text may disappear in matching.
 if(/[^\p{Script=Han}\p{P}\s]/u.test(String(text).normalize('NFKC'))||/[^\u3400-\u9fff]/u.test(String(text).normalize('NFKC').replace(/[\p{P}\s]/gu,'')))return {status:'unknown',poemId:null};
 const exact=candidates.find(c=>c.text===n);if(exact)return {status:'match',poemId:exact.id};
 let near=null;for(const c of candidates){if(n.length>=15&&Math.abs(c.text.length-n.length)<=2){const d=distance(n,c.text);if(d<=2&&1-d/Math.max(n.length,c.text.length)>=.93&&(!near||d<near.d))near={d,id:c.id,target:c.text};}}
 if(near)return {status:'near',poemId:near.id,target:near.target};
 const partial=poems.find(p=>n.length>=5&&normalize(p.body).includes(n));if(partial)return {status:'fragment',poemId:partial.id};
 return {status:'unknown',poemId:null};
}
function evaluate(text,round,used=[]){return grade(identify(text),round,used);}
function grade(found,round,used){if(found.status!=='match')return {...found,score:null,grade:'unrated',fit:false,repeated:false};
 const p=byPoem[found.poemId], r=data.rounds[round];if(!r)throw Error('Unknown round');
 const fit=p.tags.some(t=>r.tags.includes(t))&&p.form!=='名句';const bonus=p.tags.some(t=>r.bonus.includes(t));const repeated=used.includes(p.id);
 const score=fit?(bonus?98:92)-(repeated?6:0):56;
 return {...found,score,grade:!fit?'offTopic':repeated?'encore':score>=97?'legend':'brilliant',fit,repeated};
}
function suggest(round){const r=data.rounds[round];return [...poems].sort((a,b)=>(a.id===r.sample?-1:b.id===r.sample?1:0)||Number(b.tags.some(t=>r.tags.includes(t)))-Number(a.tags.some(t=>r.tags.includes(t))));}
// Backtrack the edit distance, retaining both sides of substitutions and gaps.
function compare(text,target){
 const a=normalize(text),b=normalize(target);
 const rows=[Array.from({length:b.length+1},(_,i)=>i)];
 for(let i=1;i<=a.length;i++){
  const row=[i],prev=rows[i-1];
  for(let j=1;j<=b.length;j++)row.push(Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1])));
  rows.push(row);
 }
 const cells=[];let i=a.length,j=b.length;
 while(i||j){
  const d=rows[i][j];
  if(i&&j&&d===rows[i-1][j-1]+Number(a[i-1]!==b[j-1]))cells.push([a[--i],b[--j]]);
  else if(i&&d===rows[i-1][j]+1)cells.push([a[--i],'']);
  else cells.push(['',b[--j]]);
 }
 return cells.reverse();
}
function fresh(){return {version:1,node:story.start,phase:'node',stats:{rep:0,shen:0,lu:0,crown:0},route:'',stance:'',path:'',marks:[],texts:{},proof:null,used:[],results:{},draft:'',history:[story.start],startedAt:Date.now(),updatedAt:Date.now()};}
const copy=x=>JSON.parse(JSON.stringify(x));
const isNode=id=>typeof id==='string'&&Object.hasOwn(story.byId,id);
const isPoem=id=>typeof id==='string'&&Object.hasOwn(byPoem,id);
const isPath=id=>['letter','stall','boat'].includes(id);
function restore(raw){
 if(!raw||raw.version!==1||!isNode(raw.node)||!['node','result'].includes(raw.phase))throw Error('Invalid save');
 const s=fresh();s.node=raw.node;s.phase=raw.phase;
 for(const key of ['rep','shen','lu','crown']){if(!Number.isInteger(raw.stats?.[key])||raw.stats[key]<0||raw.stats[key]>9999)throw Error('Invalid stats');s.stats[key]=raw.stats[key];}
 s.route=['','qinglan','wan'].includes(raw.route)?raw.route:'';s.stance=['','calm','polite','bold'].includes(raw.stance)?raw.stance:'';
 if(!Array.isArray(raw.used)||!Array.isArray(raw.history))throw Error('Invalid save lists');
 s.used=[...new Set(raw.used.filter(isPoem))];s.history=raw.history.filter(id=>isNode(id)&&story.byId[id].text).slice(-180);
 s.draft=typeof raw.draft==='string'?raw.draft.slice(0,1800):'';
 for(const round of Object.keys(data.rounds)){const r=raw.results?.[round];if(r){if(r.status==='unknown'){
  if(r.score!==null||r.fit||r.poemId||r.grade!=='unrated'||r.repeated)throw Error('Invalid unlisted work');
 }else{
  if(r.status!=='match'||!isPoem(r.poemId))throw Error('Invalid result');
  const expected=grade({status:'match',poemId:r.poemId},round,r.repeated?[r.poemId]:[]);
  for(const k of ['grade','fit','score','repeated'])if(r[k]!==expected[k])throw Error('Inconsistent result');
 }
 if(typeof raw.texts?.[round]==='string')s.texts[round]=raw.texts[round].slice(0,1800);
 s.results[round]={status:r.status,poemId:r.poemId||null,score:r.score,grade:['unrated','offTopic','encore','legend','brilliant'].includes(r.grade)?r.grade:'unrated',fit:!!r.fit,repeated:!!r.repeated};}}
 if(s.phase==='result'&&(story.byId[s.node].kind!=='poem'||!s.results[story.byId[s.node].round]))throw Error('Invalid result checkpoint');
 if(story.byId[s.node].kind==='gate')throw Error('Invalid checkpoint');
 s.path=isPath(raw.path)?raw.path:'';
 const n=story.byId[s.node];
 if(n.volume===2&&!['fan','nuts','backprint','cost','trace'].includes(n.id)&&!s.path)throw Error('Missing route');
 if(raw.proof&&n.kind==='proof')s.proof=Object.fromEntries(['help','miss','done','found'].filter(k=>raw.proof[k]===true).map(k=>[k,true]));
 if(s.proof&&['wrong','again'].includes(raw.proof.message))s.proof.message=raw.proof.message;
 // A bookmark stores only the state delta needed to roll back this linear playthrough.
 for(const m of Array.isArray(raw.marks)?raw.marks.slice(0,35):[]){
  if(!isNode(m?.id)||!['choice','poem','proof','ending'].includes(story.byId[m.id].kind)||!Number.isInteger(m.count)||m.count<0||m.count>s.history.length||!Array.isArray(m.rounds)||!m.rounds.every(k=>typeof k==='string'&&Object.hasOwn(s.results,k)))continue;
  if(s.marks.some(x=>x.id===m.id)||!['','qinglan','wan'].includes(m.route)||!['','calm','polite','bold'].includes(m.stance)||!(m.path===''||isPath(m.path)))continue;
  const stats={};for(const k of Object.keys(s.stats))stats[k]=m.stats?.[k];
  if(!Object.values(stats).every(v=>Number.isInteger(v)&&v>=0&&v<=9999))continue;
  s.marks.push({id:m.id,count:m.count,rounds:[...new Set(m.rounds)],route:m.route,stance:m.stance,path:m.path,stats,pick:Number.isInteger(m.pick)&&story.byId[m.id].options?.[m.pick]?m.pick:null});
 }
 s.startedAt=Number.isFinite(raw.startedAt)?raw.startedAt:Date.now();s.updatedAt=Number.isFinite(raw.updatedAt)?raw.updatedAt:Date.now();return s;
}
class Engine{
 constructor(state){this.state=state?restore(state):fresh();}
 get node(){return story.byId[this.state.node];}
 get result(){return this.state.results[this.node.round]||null;}
 snapshot(){return copy(this.state);}
 move(id){this.state.node=id;this.state.phase='node';this.state.draft='';let guard=0;while(this.node.kind==='gate'){if(++guard>30)throw Error('Story gate loop');const n=this.node,c=n.cases.find(c=>this.condition(c.when));this.state.node=c?c.next:n.fallback;}if(['talk','choice'].includes(this.node.kind)){this.state.history.push(this.node.id);this.state.history=this.state.history.slice(-180);}this.state.updatedAt=Date.now();return this.node;}
 mark(pick=null){
  const s=this.state;
  s.marks.push({id:s.node,count:s.history.length,rounds:Object.keys(s.results),route:s.route,stance:s.stance,path:s.path,stats:{...s.stats},pick});
 }
 rewind(index){
  const s=this.snapshot(),m=s.marks[index];if(!m)return false;
  s.node=m.id;s.route=m.route;s.stance=m.stance;s.path=m.path;s.stats=m.stats;s.phase='node';s.proof=null;
  s.history=s.history.slice(0,m.count);s.marks=s.marks.slice(0,index);
  s.draft=s.texts[story.byId[m.id].round]||'';
  for(const r of Object.keys(s.results))if(!m.rounds.includes(r)){delete s.results[r];delete s.texts[r];}
  s.used=[...new Set(m.rounds.map(r=>s.results[r].poemId).filter(Boolean))];s.updatedAt=Date.now();
  try{this.state=restore(s);return true;}catch{return false;}
 }
 second(){if(this.node.id!=='ending')return false;this.mark();this.move('paper');return true;}
 finishProof(){if(this.node.kind!=='proof'||!this.state.proof?.done)return false;this.mark();this.state.proof=null;this.move(this.node.next);return true;}
 get fits(){return [this.state.path,'rain','snow'].filter(k=>this.state.results[k]?.fit).length;}
 condition([kind,round]){
  if(kind==='path'||kind==='route')return this.state[kind]===round;
  if(kind==='both')return this.fits===2;
  if(kind==='trusted')return this.state.stats.crown>=4;
  if(kind==='charter')return this.state.stats.crown>=4&&this.fits>=1;
  if(kind==='stance')return this.state.stance===round;const r=this.state.results[round];return kind==='fit'?!!r?.fit:kind==='fresh'?!!r?.fit&&!r?.repeated:false;}
 next(){if(this.state.phase==='result'||this.node.kind==='talk')return this.move(this.node.next);return this.node;}
 choose(index){if(this.node.kind!=='choice'||this.state.phase!=='node')return false;const o=this.node.options[index];if(!Number.isInteger(index)||!o)return false;this.mark(index);if(o.effect.path)this.state.path=o.effect.path;for(const k of ['rep','shen','lu','crown'])this.state.stats[k]+=Number(o.effect[k]||0);if(o.effect.route)this.state.route=o.effect.route;if(o.effect.stance)this.state.stance=o.effect.stance;this.move(o.next||this.node.next);return true;}
 draft(text){if(this.node.kind==='poem'&&this.state.phase==='node')this.state.draft=String(text).slice(0,1800);}
 present(text,allowUnknown=false){
  if(this.node.kind!=='poem'||this.state.phase!=='node')return {status:'inactive'};
  const s=this.state,r=evaluate(text,this.node.round,s.used);if(['empty','long','near','fragment'].includes(r.status)||r.status==='unknown'&&!allowUnknown)return r;
  this.mark();s.draft=String(text);s.texts[this.node.round]=s.draft;s.results[this.node.round]=r;s.phase='result';
  if(r.status==='match'&&!s.used.includes(r.poemId))s.used.push(r.poemId);
  if(r.fit)s.stats.rep+=r.repeated?8:12;
  if(this.node.round==='tea'&&r.fit)s.stats.rep+=4;
  if(this.node.round==='banquet'&&r.fit){s.stats.rep+=r.repeated?7:16;s.stats.shen+=r.repeated?1:3;s.stats.lu+=r.repeated?1:3;}
  if(this.node.round==='qinglan')s.stats.shen+=r.fit?5:1;
  if(this.node.round==='wan')s.stats.lu+=r.fit?5:1;
  if(this.node.round==='imperial'&&r.fit)s.stats.crown+=5;
  s.updatedAt=Date.now();return r;
 }
 ending(){if(this.node.finale)return {title:'end.'+this.node.finale,note:'s.'+this.node.finale,imperial:false};const b=this.state.results.banquet;return {title:b?.fit?(b.repeated?'endingEncore':'endingTriumph'):'endingQuiet',note:this.state.route==='qinglan'?(this.state.stats.shen>=12?'endingShenClose':'endingShen'):(this.state.stats.lu>=12?'endingLuClose':'endingLu'),imperial:this.state.stats.crown>=4};}
}
const api={Engine,fresh,restore,normalize,identify,compare,evaluate,suggest,poems,byPoem,rounds:data.rounds,story};
if(typeof module!=='undefined'&&module.exports)module.exports=api;root.DaqianEngine=api;
})(globalThis);
