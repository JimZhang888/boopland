(function(root){
'use strict';
const E=typeof module!=='undefined'&&module.exports?require('./engine.js'):root.DaqianEngine;
// Each practice slip replaces a single character in a specified line. Never score the slip as a poem.
const slips={
 jingyesi:'0床窗庭',wangyue:'0生升悬',zhuliguan:'3来还独',fengqiao:'1愁秋寒',
 shiwu:'1湿染沾',chunxiao:'2雨雪露',chunye:'2潜悄偷',jiangxue:'2孤扁轻',
 meihua:'1凌迎从',zhushi:'0咬抱守',wangyue2:'3割分断',dengguan:'2穷观行',
 xiangsi:'3最正甚',songdu:'5若作似',zengwang:'1忽又遥',songyuan:'0浥洒洗',
 yeyu:'1涨满入',minnong:'1滴浸落',youzi:'2临将当',yinhu:'1亦更也',
 qiu:'1扑逐戏',qiuge:'2排凌穿',shanju:'4喧摇动',shanxing:'3于如似',
 jiuyue:'1倍更独',qiusi:'3又重再',huixiang:'3笑借试',dujiang:'2怯切急',
 meng:'3近照伴',chuzhou:'3自独正',qingming:'3遥直远',boship:'2绿满过',
 yongliu:'2裁吹剪',cunju:'3趁借乘',chunri:'3总尽便',zaochun:'1却似若',
 xiaochi:'2才初微',xihu:'3别异分',sishi:'3学试也',jiangshang:'2叶片点',
 canfu:'1满湿透',tao:'1片寸半',minyi:'2闲荒空',feng:'2蜜甜糖',
 songmeng:'2尽隐落',furong:'3冰丹清',biedong:'2愁忧怕',songbie:'1掩闭关',
 wenliu:'2欲将又',fengxue:'3归行来',lu:'3照映入',xilin:'1各皆自'
};
const lines=p=>p.body.split(/[，。！？、；\n]/).filter(Boolean);
const bank=E.poems.filter(p=>p.form!=='名句');
const quartets=bank.filter(p=>{const a=lines(p);return a.length>=4&&new Set(a.slice(0,4)).size===4&&a.slice(0,4).every(l=>l.length<=7);});
const modes=['mix','theme','check','order'];
function proof(id){
 const [i,letter,typo,fake]=slips[id],original=lines(E.byPoem[id])[i],pos=original.indexOf(letter);
 if(pos<0||letter===typo||fake===letter)throw Error('Slip '+id);
 return {mode:'check',id,original,pos,wrong:original.replace(letter,typo),options:[letter,typo,fake]};
}
function random(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
}
function shuffle(src,r){
 const a=src.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
function deck(mode,seed){
 const r=random(seed),used=new Set(),cards=[];
 for(let i=0;i<6;i++){
  const kind=mode==='mix'?modes[1+i%3]:mode;
  const pool=kind==='check'?bank.filter(p=>Object.hasOwn(slips,p.id)):kind==='order'?quartets:bank;
  const p=shuffle(pool.filter(p=>!used.has(p.id)),r)[0],id=p.id;
  used.add(id);
  if(kind==='check'){
   const c=proof(id);c.options=shuffle(c.options,r);cards.push(c);
  }else if(kind==='theme'){
   const tag=shuffle(p.tags,r)[0];
   const other=shuffle(bank.filter(x=>!x.tags.includes(tag)&&!used.has(x.id)),r).slice(0,2);
   other.forEach(x=>used.add(x.id));
   cards.push({mode:kind,id,tag,options:shuffle([id,...other.map(x=>x.id)],r)});
  }else{
   const options=shuffle([0,1,2,3],r);
   if(options.join('')==='0123')options.reverse();
   cards.push({mode:kind,id,options});
  }
 }
 return cards;
}
function play(c,a,key){
 if(a.done)return false;
 if(key==='help'){a.help=true;return true;}
 delete a.message;
 if(c.mode==='check'){
  if(!a.found){
   if(!Number.isInteger(key)||key<0||key>=c.wrong.length)return false;
   if(c.pos===key){a.found=true;return true;}
   a.miss=true;a.message='again';return true;
  }
  if(!c.options.includes(key))return false;
  if(c.original[c.pos]!==key){a.miss=true;a.message='wrong';return true;}
 }else if(c.mode==='order'){
  a.pick??=[];
  if(key!=='submit'){
   if(!c.options.includes(key))return false;
   if(a.pick.includes(key))a.pick.splice(a.pick.indexOf(key),1);else a.pick.push(key);
   return true;
  }
  if(a.pick.length!==4)return false;
  if(a.pick.join('')!=='0123'){a.miss=true;a.message='wrong';return true;}
 }else{
  if(!c.options.includes(key))return false;
  if(key!==c.id){a.miss=true;a.message='wrong';a.tried=key;return true;}
 }
 a.done=true;return true;
}
function start(mode,seed=Date.now()>>>0,ids=[0,1,2,3,4,5]){
 return {mode,seed,ids,index:0,missed:[],answer:{}};
}
function restore(s){
 if(!s||!modes.includes(s.mode)||!Number.isInteger(s.seed)||!Array.isArray(s.ids)||!s.ids.length||s.ids.length>6||!s.ids.every(i=>Number.isInteger(i)&&i>=0&&i<6)||new Set(s.ids).size!==s.ids.length)return null;
 if(!Number.isInteger(s.index)||s.index<0||s.index>s.ids.length||!Array.isArray(s.missed)||!s.missed.every(i=>s.ids.slice(0,s.index).includes(i))||new Set(s.missed).size!==s.missed.length)return null;
 const a=s.answer||{},pick=a.pick||[];
 if(!Array.isArray(pick)||!pick.every(k=>[0,1,2,3].includes(k))||new Set(pick).size!==pick.length)return null;
 return {...start(s.mode,s.seed,s.ids),index:s.index,missed:s.missed,answer:{pick,help:!!a.help,done:!!a.done,miss:!!a.miss,found:!!a.found,message:['again','wrong'].includes(a.message)?a.message:'',tried:E.poems.some(p=>p.id===a.tried)?a.tried:''}};
}
function next(s){
 if(s.index>=s.ids.length||!s.answer.done)return false;
 if(s.answer.help||s.answer.miss)s.missed.push(s.ids[s.index]);
 s.index++;s.answer={};return true;
}
const api={slips,proof,lines,deck,modes,play,start,restore,next};
root.DaqianSalon=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
