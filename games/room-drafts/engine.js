/* Moving-door Manor — deterministic, DOM-free rules, shared by browser and Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ManorEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const SIZE = 7, START = '3,6', GOAL = '3,0', SURVEY = 12;
  const DIRS = [[0,-1],[1,0],[0,1],[-1,0]];
  const CHAPTERS = [
    { clues: ['herbarium','clockroom','moonstudy'], puzzle: 'seedbench' },
    { clues: ['cistern','aqueduct','bath'], puzzle: 'waterworks' },
    { clues: ['loom','printroom','lanternroom'], puzzle: 'observatory' }
  ];
  // Each identity has its own furniture, reward and journal content. Doors are modular.
  const ROOMS = [
    ['passage',0,0,0,'hall'], ['pantry',0,7,0,'food'], ['restroom',0,6,0,'bed'],
    ['greenhouse',0,4,0,'plant'], ['locksmith',0,0,2,'key'], ['cloakroom',0,2,1,'coat'],
    ['library',1,4,1,'book'], ['gallery',0,1,0,'art'], ['kitchen',1,10,0,'food'],
    ['courtyard',0,5,0,'tree'], ['musicroom',0,3,0,'music'], ['maproom',1,3,2,'map'],
    ['workshop',0,1,1,'tool'], ['attic',1,2,3,'chest'], ['tearoom',0,6,0,'tea'],
    ['terrace',0,3,0,'bench'],
    ['herbarium',0,1,0,'leaf'], ['clockroom',0,1,0,'clock'], ['moonstudy',0,1,0,'moon'],
    ['seedbench',0,2,0,'seeds'], ['cistern',0,1,0,'water'], ['aqueduct',0,1,0,'pipe'],
    ['bath',0,1,0,'bath'], ['waterworks',0,2,0,'valve'], ['loom',0,1,0,'loom'],
    ['printroom',0,1,0,'print'], ['lanternroom',0,1,0,'lamp'], ['observatory',0,2,0,'stars']
  ].map(([id,cost,steps,keys,art]) => Object.freeze({id,cost,steps,keys,art}));
  // A room ID is a primitive string owned by this registry, never a coerced key
  // or an inherited Object.prototype member. Fixed rooms are map-only IDs.
  const BY_ID = Object.freeze(Object.assign(Object.create(null),Object.fromEntries(ROOMS.map(r=>[r.id,r]))));
  const isRecord = value => value!==null && typeof value==='object' && !Array.isArray(value);
  const isRoomId = (id,allowFixed=false) => typeof id==='string' && (Object.hasOwn(BY_ID,id) || allowFixed && (id==='foyer'||id==='exit'));
  const isCellId = id => typeof id==='string' && /^[0-6],[0-6]$/.test(id);
  const cardValid = c => isRecord(c) && Object.hasOwn(c,'type') && isRoomId(c.type)
    && Object.hasOwn(c,'mask') && Number.isInteger(c.mask) && c.mask>0 && c.mask<16
    && Object.hasOwn(c,'rotation') && Number.isInteger(c.rotation) && c.rotation>=0 && c.rotation<4;
  const cardsValid = cards => Array.isArray(cards) && cards.length===3 && [0,1,2].every(i=>Object.hasOwn(cards,i)&&cardValid(cards[i]));
  const NOTE_IDS = CHAPTERS.flatMap(c=>c.clues);
  const WINDOW = [1,0,0,1, 0,1,1,0, 0,1,1,0, 1,0,0,1];
  const clone = s => JSON.parse(JSON.stringify(s));
  const xy = key => key.split(',').map(Number);
  const key = (x,y) => `${x},${y}`;
  const inside = (x,y) => x>=0 && y>=0 && x<SIZE && y<SIZE;
  function neighbor(k,d) { const [x,y]=xy(k); return key(x+DIRS[d][0],y+DIRS[d][1]); }
  function rotate(mask,n=1) { n=((n%4)+4)%4; return ((mask<<n)|(mask>>(4-n)))&15; }
  function random(s) { let x=s.rng>>>0; x^=x<<13; x^=x>>>17; x^=x<<5; s.rng=x>>>0; return s.rng/4294967296; }
  function pick(s,a) { return a[Math.floor(random(s)*a.length)]; }
  function newGame(seed=1, notes=[], chapter=0, attempt=1) {
    seed=(Number(seed)>>>0)||1;
    return {version:1,seed,rng:seed,chapter,attempt,status:'playing',pos:START,
      map:{[START]:{type:'foyer',mask:11}},steps:54,keys:3,drafted:0,notes:[...new Set(notes.filter(n=>NOTE_IDS.includes(n)))],
      solved:false,hints:[0,0,0],answer:Array(chapter===0?4:chapter===1?3:16).fill(0),pending:null,deals:{},moves:0};
  }
  function connections(s,k) {
    if(!isCellId(k)||!Object.hasOwn(s.map,k))return [];
    const r=s.map[k]; if(!r)return [];
    return DIRS.map((_,d)=>({d,key:neighbor(k,d)})).filter(n=>r.mask&(1<<n.d) && s.map[n.key] && s.map[n.key].mask&(1<<((n.d+2)%4)));
  }
  function path(s,from,to) {
    if(!isCellId(from)||!isCellId(to)||!Object.hasOwn(s.map,from)||!Object.hasOwn(s.map,to))return null;
    const queue=[from], previous={[from]:null};
    for(let i=0;i<queue.length;i++) {
      const k=queue[i]; if(k===to) { const result=[]; for(let p=to; p!==from;p=previous[p])result.unshift(p); return result; }
      for(const n of connections(s,k))if(!(n.key in previous)){previous[n.key]=k;queue.push(n.key);}
    }
    return null;
  }
  function frontier(s) {
    const out=[];
    for(const [k,r] of Object.entries(s.map))for(let d=0;d<4;d++) {
      const to=neighbor(k,d); if(r.mask&(1<<d) && !s.map[to] && inside(...xy(to)))out.push({from:k,dir:d,to});
    }
    return out;
  }
  function reachableEmpty(s) {
    const seen=new Set(),queue=frontier(s).map(f=>f.to);
    for(let i=0;i<queue.length;i++){
      const k=queue[i]; if(seen.has(k)||s.map[k]||!inside(...xy(k)))continue;
      seen.add(k); for(let d=0;d<4;d++)queue.push(neighbor(k,d));
    }
    return seen;
  }
  function needed(s) {
    const c=CHAPTERS[s.chapter];
    return c.clues.filter(n=>!s.notes.includes(n)).concat(Object.values(s.map).some(r=>r.type===c.puzzle)?[]:[c.puzzle]);
  }
  function canPlace(s,to,mask,type='passage') {
    if(!isRoomId(type)||!isCellId(to)||s.map[to]||to===GOAL||!Number.isInteger(mask)||mask<1||mask>15)return false;
    let joined=false;
    for(let d=0;d<4;d++) {
      const n=neighbor(to,d),open=!!(mask&(1<<d));
      if(!inside(...xy(n))&&open)return false;
      if(s.map[n]) {
        const reverse=!!(s.map[n].mask&(1<<((d+2)%4)));
        if(open!==reverse)return false;
        if(open)joined=true;
      }
    }
    if(!joined)return false;
    const trial={...s,map:{...s.map,[to]:{type,mask}},notes:s.notes.includes(type)?s.notes:[...s.notes,type]};
    const empty=reachableEmpty(trial);
    // Reserve a connected empty area for the gate, unfinished records and the survey.
    return empty.has(GOAL) && empty.size>=1+Math.max(SURVEY-s.drafted-1,needed(trial).length);
  }
  function masks(s,to,type) { return Array.from({length:15},(_,i)=>i+1).filter(m=>canPlace(s,to,m,type)); }
  function signature(s,to) { return DIRS.map((_,d)=>s.map[neighbor(to,d)]?.mask||0).join('-')+'|'+needed(s).join(',')+'|'+Math.min(s.drafted,SURVEY); }
  function offers(s,to) {
    const sig=signature(s,to),old=s.deals[to];
    if(old?.signature===sig&&cardsValid(old.cards))return clone(old.cards);
    const c=CHAPTERS[s.chapter];
    let pool=ROOMS.filter(r=>ROOMS.indexOf(r)<16 || c.clues.includes(r.id)||r.id===c.puzzle);
    pool=pool.filter(r=>masks(s,to,r.id).length>0);
    if(!pool.length)return [];
    const unlocked=needed(s).filter(id=>id===c.puzzle?s.drafted>=9:s.drafted>=[2,5,8][c.clues.indexOf(id)]);
    const urgent=unlocked.find(id=>pool.some(r=>r.id===id));
    const types=[];
    types.push(urgent?BY_ID[urgent]:pick(s,pool.filter(r=>r.cost===0)));
    while(types.length<3) {
      let choices=pool.filter(r=>!types.includes(r));
      const unseen=choices.filter(r=>!Object.values(s.map).some(m=>m.type===r.id));
      if(unseen.length&&random(s)<.78)choices=unseen;
      if(!choices.length)choices=pool;
      types.push(pick(s,choices));
    }
    const cards=types.map(r=>{
      let options=masks(s,to,r.id);
      const branching=options.filter(m=>[3,5,6,7,9,10,11,12,13,14].includes(m));
      if(branching.length)options=branching;
      return {type:r.id,mask:pick(s,options),rotation:0};
    });
    s.deals[to]={signature:sig,cards:clone(cards)}; return cards;
  }
  function requirements(s) { return {survey:s.drafted>=SURVEY,notes:CHAPTERS[s.chapter].clues.every(n=>s.notes.includes(n)),solved:s.solved}; }
  function gateReady(s) { return Object.values(requirements(s)).every(Boolean); }
  function puzzleCheck(chapter,a) {
    if(!Array.isArray(a)||!Number.isInteger(chapter)||chapter<0||chapter>2)return false;
    if(chapter===0)return a.length===4&&a.every((n,i)=>n===[0,1,2,3][i]);
    if(chapter===1)return a.length===3&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=4)&&a[0]+a[1]+a[2]===6&&a[0]===2*a[2]&&a[1]===a[2]+2;
    return a.length===16&&a.every((n,i)=>n===WINDOW[i]);
  }
  function sideDoors(s,index) {
    const p=s.pending,card=p?.cards[index];
    if(!card||!Number.isInteger(index))return [];
    const mask=rotate(card.mask,card.rotation);
    if(!canPlace(s,p.to,mask,card.type))return [];
    return [0,1,2,3].filter(d=>!(mask&(1<<d))&&!s.map[neighbor(p.to,d)]&&canPlace(s,p.to,mask|(1<<d),card.type));
  }
  function action(state,a) {
    const fail=error=>({ok:false,error,state});
    // Validate before cloning or doing arithmetic, including callers that bypass
    // restore(). Invalid cached/unselected room IDs invalidate the whole action.
    if(!isRecord(a)||!Object.hasOwn(a,'type')||typeof a.type!=='string'||!validate(state))return fail('invalid');
    if(a.type==='restart')return {ok:true,state:newGame((state.seed+0x9e3779b9)>>>0,state.notes,a.all?0:state.chapter,state.attempt+1),event:'restart'};
    if(a.type==='next') {
      if(state.status!=='chapter')return fail('invalid');
      const s=newGame((state.seed+0x85ebca6b)>>>0,state.notes,state.chapter+1,state.attempt);s.hints=state.hints.slice();
      return {ok:true,state:s,event:'next'};
    }
    if(state.status!=='playing')return fail('finished');
    const s=clone(state); let event=a.type;
    if(a.type==='cancel') {s.pending=null;return {ok:true,state:s,event};}
    if(a.type==='rotate') {
      if(!s.pending||!Number.isInteger(a.index)||!s.pending.cards[a.index])return fail('invalid');
      s.pending.cards[a.index].rotation=(s.pending.cards[a.index].rotation+1)%4;
      return {ok:true,state:s,event};
    }
    if(a.type==='hint') {s.hints[s.chapter]=Math.min(3,s.hints[s.chapter]+1);return {ok:true,state:s,event};}
    if(a.type==='edit') {
      if(s.map[s.pos].type!==CHAPTERS[s.chapter].puzzle||s.solved||!Number.isInteger(a.index)||a.index<0||a.index>=s.answer.length)return fail('invalid');
      s.answer[a.index]=(s.answer[a.index]+1)%[4,5,2][s.chapter];return {ok:true,state:s,event:'edit'};
    }
    if(a.type==='solve') {
      if(s.map[s.pos].type!==CHAPTERS[s.chapter].puzzle)return fail('wrongRoom');
      if(!requirements(s).notes)return fail('needNotes');
      if(s.solved)return fail('alreadySolved');
      if(!puzzleCheck(s.chapter,a.answer))return fail('wrongAnswer');
      s.answer=a.answer.slice();s.solved=true;s.steps=Math.min(99,s.steps+8);s.keys=Math.min(99,s.keys+2);event='solved';
    } else if(a.type==='choose') {
      if(!s.pending||!Number.isInteger(a.index)||!s.pending.cards[a.index])return fail('invalid');
      const card=s.pending.cards[a.index],r=BY_ID[card.type];
      let mask=rotate(card.mask,card.rotation),cost=r.cost;
      if(Object.hasOwn(a,'side')){
        if(!sideDoors(s,a.index).includes(a.side))return fail('badDoors');
        mask|=1<<a.side;cost++;
      }
      if(!canPlace(s,s.pending.to,mask,r.id))return fail('badDoors');
      if(s.keys<cost)return fail('needKeys');
      if(s.steps<2)return fail('needSteps');
      s.pos=s.pending.to;s.map[s.pos]={type:r.id,mask};s.keys=Math.min(99,s.keys-cost+r.keys);
      s.steps=Math.min(99,s.steps-2+r.steps);s.drafted++;s.moves+=2;
      if(NOTE_IDS.includes(r.id)&&!s.notes.includes(r.id)){s.notes.push(r.id);event='note';}
      s.pending=null;
    } else if(a.type==='walk') {
      if(s.pending)return fail('draftOpen');
      if(!isCellId(a.to)||!Object.hasOwn(s.map,a.to))return fail('invalid');
      const route=path(s,s.pos,a.to);if(!route)return fail('noPath');
      if(!route.length)return {ok:true,state:s,event:'inspect'};
      const used=Math.min(s.steps,route.length);s.steps-=used;s.moves+=used;s.pos=route[used-1];
    } else if(a.type==='door') {
      if(s.pending)return fail('draftOpen');
      if(!Number.isInteger(a.dir)||a.dir<0||a.dir>3||!(s.map[s.pos].mask&(1<<a.dir)))return fail('wall');
      const to=neighbor(s.pos,a.dir);
      if(s.map[to])return action(s,{type:'walk',to});
      if(!inside(...xy(to)))return fail('wall');
      if(to===GOAL) {
        if(!gateReady(s))return fail('gateLocked');
        s.map[to]={type:'exit',mask:1<<((a.dir+2)%4)};
        // Join every already-open adjacent door when the courtyard gate is drawn.
        for(let d=0;d<4;d++)if(s.map[neighbor(to,d)]?.mask&(1<<((d+2)%4)))s.map[to].mask|=1<<d;
        s.steps--;s.moves++;s.pos=to;s.status=s.chapter===2?'won':'chapter';event=s.status;
      } else {
        if(s.steps<2)return fail('needSteps');
        const cards=offers(s,to);if(cards.length!==3)return fail('noSpace');
        s.pending={from:s.pos,to,dir:a.dir,cards};event='draft';
      }
    } else if(a.type!=='solve')return fail('invalid');
    if(s.status==='playing'&&s.steps<=0){s.steps=0;s.status='lost';s.pending=null;event='lost';}
    // One remaining step with no neighbouring built room is also exhausted.
    return {ok:true,state:s,event};
  }
  function hash(str) {let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0).toString(16);}
  function validate(s) {
    try {
      if(!isRecord(s)||s.version!==1||!Number.isInteger(s.chapter)||s.chapter<0||s.chapter>2||!['playing','lost','chapter','won'].includes(s.status))return false;
      for(const n of ['seed','rng','attempt','steps','keys','drafted','moves'])if(!Number.isSafeInteger(s[n])||s[n]<0)return false;
      if(!s.seed||s.seed>0xffffffff||!s.rng||s.rng>0xffffffff||s.steps>99||s.keys>99||s.attempt<1||s.drafted>47)return false;
      if(!Array.isArray(s.notes)||s.notes.length>9||Array.from(s.notes).some(n=>typeof n!=='string'||!NOTE_IDS.includes(n))||new Set(s.notes).size!==s.notes.length)return false;
      if(!Array.isArray(s.hints)||s.hints.length!==3||s.hints.some(n=>!Number.isInteger(n)||n<0||n>3)||typeof s.solved!=='boolean')return false;
      if(!Array.isArray(s.answer)||s.answer.length!==[4,3,16][s.chapter]||s.answer.some(n=>!Number.isInteger(n)||n<0||n>=[4,5,2][s.chapter]))return false;
      if(!isRecord(s.map)||Object.keys(s.map).length>49||!isCellId(s.pos)||!Object.hasOwn(s.map,s.pos)||!Object.hasOwn(s.map,START)||s.map[START]?.type!=='foyer'||s.map[START]?.mask!==11)return false;
      if(Object.keys(s.map).length!==s.drafted+1+(s.map[GOAL]?1:0))return false;
      for(const [k,r] of Object.entries(s.map)) {
        if(!isCellId(k)||!isRecord(r)||!Object.hasOwn(r,'mask')||!Number.isInteger(r.mask)||r.mask<1||r.mask>15)return false;
        if(!Object.hasOwn(r,'type')||!isRoomId(r.type,true))return false;
        if(r.type==='foyer'&&k!==START||r.type==='exit'&&k!==GOAL)return false;
        if(!path(s,START,k))return false;
        for(let d=0;d<4;d++) {
          const n=neighbor(k,d);if(!inside(...xy(n))&&(r.mask&(1<<d)))return false;
          if(s.map[n]&&!!(r.mask&(1<<d))!==!!(s.map[n].mask&(1<<((d+2)%4))))return false;
        }
      }
      if(s.solved&&(!puzzleCheck(s.chapter,s.answer)||!requirements(s).notes||!Object.values(s.map).some(r=>r.type===CHAPTERS[s.chapter].puzzle)))return false;
      if(s.status==='playing'&&(s.steps<1||s.map[GOAL]))return false;
      if(s.status==='lost'&&s.steps!==0)return false;
      if(['chapter','won'].includes(s.status)&&(!gateReady(s)||s.pos!==GOAL||!s.map[GOAL]||(s.status==='won')!==(s.chapter===2)))return false;
      if(!isRecord(s.deals)||Object.keys(s.deals).length>49)return false;
      for(const [k,d] of Object.entries(s.deals))if(!isCellId(k)||!isRecord(d)||typeof d.signature!=='string'||d.signature.length>250||!cardsValid(d.cards))return false;
      if(s.pending!==null) {
        const p=s.pending;if(!isRecord(p)||s.status!=='playing'||p.from!==s.pos||!isCellId(p.to)||p.to===GOAL||!Number.isInteger(p.dir)||p.dir<0||p.dir>3||neighbor(p.from,p.dir)!==p.to||s.map[p.to]||!(s.map[s.pos].mask&(1<<p.dir))||!cardsValid(p.cards))return false;
        if(!p.cards.some(c=>BY_ID[c.type].cost<=s.keys&&[0,1,2,3].some(r=>canPlace(s,p.to,rotate(c.mask,r),c.type))))return false;
      }
      return true;
    } catch {return false;}
  }
  function serialize(s) {const data=JSON.stringify(s);return JSON.stringify({version:1,data,checksum:hash(data)});}
  function restore(text) {try{if(typeof text!=='string'||text.length>200000)return null;const box=JSON.parse(text);if(box.version!==1||typeof box.data!=='string'||hash(box.data)!==box.checksum)return null;const s=JSON.parse(box.data);return validate(s)?s:null;}catch{return null;}}
  function restoreNotes(text) {try{const n=JSON.parse(text);return n.version===1&&Array.isArray(n.notes)&&n.notes.length<=9&&n.notes.every(id=>NOTE_IDS.includes(id))?[...new Set(n.notes)]:[];}catch{return [];}}
  return Object.freeze({SIZE,START,GOAL,SURVEY,DIRS,ROOMS,BY_ID,CHAPTERS,NOTE_IDS,WINDOW,newGame,rotate,neighbor,connections,path,frontier,reachableEmpty,needed,canPlace,masks,requirements,gateReady,puzzleCheck,sideDoors,action,validate,serialize,restore,restoreNotes});
});
