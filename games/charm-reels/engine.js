(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CharmReels = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const QUOTAS = Object.freeze([160, 260, 380, 510, 660, 820, 980, 1130, 1270, 1400, 1520, 1640]);
  const SYMBOLS = Object.freeze([
    ['seed',2,'nature',0], ['leaf',3,'nature',0], ['flower',4,'nature',1], ['mushroom',4,'nature',1], ['bee',3,'nature',2],
    ['dew',2,'sky',0], ['sun',4,'sky',1], ['moon',4,'sky',1], ['star',5,'sky',2], ['cloud',3,'sky',0],
    ['bell',3,'craft',0], ['key',4,'craft',1], ['lantern',4,'craft',1], ['thread',3,'craft',0], ['book',5,'craft',2],
    ['mirror',1,'wonder',1], ['crane',5,'wonder',1], ['spiral',5,'wonder',2], ['rainbow',6,'wonder',2], ['stone',1,'wonder',0]
  ].map(([id,value,family,tier]) => Object.freeze({id,value,family,tier})));
  const CHARMS = Object.freeze([
    ['garden',44], ['prism',44], ['thimble',44], ['amulet',44], ['abacus',56], ['ribbon',52],
    ['lens',46], ['echo',78], ['spool',72], ['hinge',64], ['clip',38], ['magnet',60],
    ['inkwell',48], ['compass',50], ['clock',50], ['seal',80], ['purse',42], ['eraser',38]
  ].map(([id,price]) => Object.freeze({id,price})));
  const BY_ID = Object.freeze(Object.assign(Object.create(null),Object.fromEntries(SYMBOLS.map(s => [s.id,s]))));
  const CHARM_IDS = new Set(CHARMS.map(c => c.id));
  const isSymbolId = id => typeof id === 'string' && Object.hasOwn(BY_ID,id);
  const isCharmId = id => typeof id === 'string' && CHARM_IDS.has(id);
  const START_POOL = Object.freeze(['seed','seed','seed','leaf','leaf','leaf','dew','dew','dew','bell','stone','cloud']);
  const copy = s => JSON.parse(JSON.stringify(s));
  const has = (s,id) => s.charms.includes(id);
  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h,16777619); }
    return h >>> 0;
  }
  function rand(s) {
    let x = s.rng;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    s.rng = x >>> 0;
    return s.rng / 4294967296;
  }
  function sample(s,items) { return items[Math.floor(rand(s)*items.length)]; }
  function draw(s) {
    const tickets = has(s,'magnet') ? s.pool.concat(s.pool.filter(id => BY_ID[id].family === 'nature')) : s.pool;
    return sample(s,tickets);
  }
  function limits(s) { return {spins:6 + Number(has(s,'spool')),rerolls:1+Number(has(s,'hinge')),locks:has(s,'clip')?6:4}; }
  // The classic seed stream and shop stay untouched. Routes change two starter
  // tickets, offer a targeted workshop trade and reward spatial combinations.
  const ROUTES = Object.freeze({
    classic: [],
    bloom: ['seed','dew','flower','sun'],
    dusk: ['moon','star','moon','mushroom'],
    loom: ['bell','thread','key','lantern']
  });
  const lanes = {
    bloom:[[0,1,2],[3,4,5],[6,7,8]],
    dusk:[[0,3,6],[1,4,7],[2,5,8]],
    loom:[[0,1],[1,2],[3,4],[4,5],[6,7],[7,8],[0,3],[3,6],[1,4],[4,7],[2,5],[5,8]]
  };
  function patterns(board,route) {
    if(!lanes[route])return [];
    const [a,b,c,d]=ROUTES[route];
    return lanes[route].filter(cells=>{
      const ids=cells.map(i=>board[i]);
      return (ids.includes(a)&&ids.includes(b))||(ids.includes(c)&&ids.includes(d));
    });
  }
  // Each request only checks a single collection, never uncollected previews.
  const tasks=[['rows',1],['links',5],['diag',1],['group',4],['lines',1],['rows',2],
    ['links',7],['groups',2],['lines',2],['diag',2],['group',5],['rows',3]];
  function goal(s,result) {
    let [key,target]=tasks[s.round];
    if(s.route!=='classic'&&s.round===9){key='duet';target=2;}
    if(key==='lines'){
      if(s.route==='classic')key='diag';
      else if(s.route==='loom')target*=2;
    }
    let value=0;
    if(result){
      const {events,resolved}=result;
      const count=kind=>events.filter(e=>e.kind===kind).length;
      const diagonals=[[0,4,8],[2,4,6]].filter(line=>line.every(i=>BY_ID[resolved[i]].family===BY_ID[resolved[4]].family));
      const pairs=ROUTES[s.route];
      const duet=key==='duet'?[0,2].filter(i=>events.some(e=>e.kind==='pattern'&&
        e.cells.some(c=>resolved[c]===pairs[i])&&e.cells.some(c=>resolved[c]===pairs[i+1]))).length:0;
      value={duet,rows:count('row'),links:count('link'),groups:count('group'),
        group:Math.max(0,...events.filter(e=>e.kind==='group').map(e=>e.count)),
        lines:count('pattern'),diag:diagonals.length}[key];
    }
    return {key,target,value,done:value>=target};
  }
  function extra(route='classic'){
    return {route,swaps:1,badges:[],log:[],frames:[]};
  }
  function score(s,board=s.board){return evaluate(board,s.charms,{spins:s.spins,route:s.route});}
  function frame(s,action,held=[]) {return {board:s.board.slice(),action,held};}
  function forecast(s) {
    // A separate fixed stream for the estimate. Common samples make comparisons
    // stable across changes of hold mask. No reads of the run's random state.
    const weights=Object.entries(weightsFor(s));
    const tickets=weights.flatMap(([id,w])=>Array(w).fill(id));
    const base=score(s).total;
    const priority=s.board.map((_,i)=>{
      let cost=0;
      for(const [id,w] of weights){
        const b=s.board.slice();b[i]=id;
        cost+=(base-score(s,b).total)*w;
      }
      return {i,cost};
    }).sort((a,b)=>b.cost-a.cost);
    const keep=priority.filter(x=>x.cost>0).slice(0,limits(s).locks).map(x=>x.i);
    const random={rng:0x5013a9d};
    function trial(held){
      random.rng=0x5013a9d;
      let sum=0,better=0;
      for(let i=0;i<192;i++){
        const b=s.board.map((id,j)=>{
          const pick=sample(random,tickets);
          return held[j]?id:pick;
        });
        const value=score(s,b).total;
        sum+=value;better+=Number(value>base);
      }
      return {mean:Math.round(sum/192),better:Math.round(better*100/192),held};
    }
    const current=trial(s.locked),proposal=trial(s.board.map((_,i)=>keep.includes(i)));
    return {base,current,proposal:proposal.mean>=current.mean?proposal:current};
  }
  function chance(s,id,n) {
    const w=weightsFor(s),all=Object.values(w).reduce((a,b)=>a+b,0);
    return 1-(1-(w[id]||0)/all)**n;
  }
  function newGame(seed,route='classic') {
    if(typeof route!=='string'||!Object.hasOwn(ROUTES,route))route='classic';
    const pool=START_POOL.slice();
    if(route!=='classic') {
      const [a,b,c,d]=ROUTES[route];
      pool[10]=route==='bloom'?c:a;
      pool[11]=route==='bloom'?d:b;
    }
    seed = String(seed || 'PAPER-012').trim().slice(0,40) || 'PAPER-012';
    return {version:VERSION,seed,rng:hash(seed)||1,round:0,phase:'ready',ink:55,earned:0,
      spins:6,rerolls:0,board:[],locked:[],pool,...extra(route),charms:[],turn:0,
      last:null,history:[],shop:null,total:0};
  }
  function evaluate(board,charms=[],context={}) {
    if (!Array.isArray(board) || board.length!==9 || board.some(id=>!isSymbolId(id))) throw new Error('invalid board');
    const owns = id => charms.includes(id);
    const events=[];
    const emit=(stage,kind,amount,extra={})=>{ if(amount>0) events.push({stage,kind,amount,...extra}); };
    // Mirrors inspect the original row. A mirror never copies another mirror, and cannot recurse.
    const resolved=board.map((id,i)=>id==='mirror' ? (i%3!==0 && board[i-1]!=='mirror' ? board[i-1] : 'stone') : id);
    board.forEach((id,i)=>{if(id==='mirror') events.push({stage:0,kind:'copy',amount:0,cell:i,id:resolved[i]});});
    const counts={}; resolved.forEach(id=>counts[id]=(counts[id]||0)+1);
    const n=id=>counts[id]||0;
    const families=new Set(resolved.map(id=>BY_ID[id].family));
    const familyCharm={nature:'garden',sky:'prism',craft:'thimble',wonder:'amulet'};
    resolved.forEach((id,cell)=>emit(1,'base',BY_ID[id].value+Number(owns(familyCharm[BY_ID[id].family])),{id,cell}));
    resolved.forEach((id,cell)=>{
      let amount=0;
      switch(id) {
        case 'seed': amount=3*n('dew'); break;
        case 'leaf': amount=2*n('seed'); break;
        case 'flower': amount=4*(n('dew')+n('sun')); break;
        case 'mushroom': amount=3*n('moon'); break;
        case 'bee': amount=5*n('flower')+n('leaf'); break;
        case 'dew': amount=2*n('cloud'); break;
        case 'sun': amount=3*(n('leaf')+n('flower')); break;
        case 'moon': amount=3*n('star'); break;
        case 'star': amount=4*n('moon'); break;
        case 'cloud': amount=2*n('dew'); break;
        case 'bell': amount=2*resolved.filter(x=>BY_ID[x].family==='craft').length; break;
        case 'key': amount=5*n('lantern'); break;
        case 'lantern': amount=3*(n('sun')+n('moon')); break;
        case 'thread': amount=3*resolved.filter((x,j)=>Math.abs(Math.floor(cell/3)-Math.floor(j/3))+Math.abs(cell%3-j%3)===1 && BY_ID[x].family==='craft').length; break;
        case 'book': amount=2*Object.keys(counts).length; break;
        case 'crane': amount=4*families.size; break;
        case 'rainbow': amount=families.size===4?18:0; break;
      }
      emit(2,'link',amount,{id,cell});
    });
    const chainCount=events.filter(e=>e.stage===2).length;
    resolved.forEach((id,cell)=>{if(id==='spiral') emit(3,'spiral',2*chainCount,{id,cell});});
    Object.keys(counts).sort().forEach(id=>{if(counts[id]>=3) emit(4,'group',6*(counts[id]-2)*(owns('abacus')?2:1),{id,count:counts[id]});});
    for(let row=0;row<3;row++) {
      const cells=resolved.slice(row*3,row*3+3);
      if(cells.every(id=>BY_ID[id].family===BY_ID[cells[0]].family)) emit(4,'row',owns('ribbon')?20:10,{row});
    }
    if(context.route && context.route!=='classic'){
      patterns(resolved,context.route).forEach(cells=>emit(4,'pattern',context.route==='loom'?6:12,{cells,id:resolved[cells[0]]}));
    }
    if(owns('lens')) emit(5,'charm',5*board.filter(id=>id==='mirror').length,{id:'lens'});
    if(owns('echo')) {
      const strongest=events.filter(e=>e.stage===2 || e.stage===3).reduce((a,e)=>!a||e.amount>a.amount?e:a,null);
      if(strongest) emit(5,'echo',strongest.amount,{id:strongest.id,cell:strongest.cell});
    }
    if(owns('inkwell')) emit(5,'charm',6,{id:'inkwell'});
    if(owns('compass') && families.size===4) emit(5,'charm',8,{id:'compass'});
    let total=events.reduce((sum,e)=>sum+e.amount,0);
    if(owns('clock') && context.spins===0) {const bonus=Math.floor(total*.25);emit(6,'charm',bonus,{id:'clock'});total+=bonus;}
    if(owns('seal')) {const bonus=Math.floor(total*.12);emit(6,'charm',bonus,{id:'seal'});total+=bonus;}
    return {total,events,resolved};
  }
  function price(s,type,id) {
    const base=type==='symbol' ? (BY_ID[id]?14+BY_ID[id].tier*8:Infinity) : (CHARMS.find(c=>c.id===id)?.price ?? Infinity);
    return Math.ceil(base*(has(s,'purse')?.8:1));
  }
  function removePrice(s) { return has(s,'eraser') && s.shop.removals===0 ? 0 : 12+s.shop.removals*4; }
  function makeShop(s) {
    const available=SYMBOLS.filter(x=>x.tier<=Math.min(2,1+Math.floor(s.round/3))).map(x=>x.id);
    const symbols=[]; while(symbols.length<5) {const id=sample(s,available);if(!symbols.includes(id)) symbols.push(id);}
    const choices=CHARMS.filter(c=>!has(s,c.id)).map(c=>c.id), charms=[];
    while(charms.length<Math.min(4,choices.length)) {const i=Math.floor(rand(s)*choices.length);charms.push(choices.splice(i,1)[0]);}
    return {symbols,charms,refreshes:0,removals:0};
  }
  const track=(lane,i)=>Number.isInteger(lane)&&lane>=0&&lane<6&&
    (lane<3?Math.floor(i/3)===lane:i%3===lane-3);
  function reduce(state,action) {
    if (!state || !action) return state;
    const s={...copy({...state,log:[]}),log:state.log.slice()}, type=action.type;
    const held=()=>s.locked.flatMap((v,i)=>v?[i]:[]);
    if(type==='spin' && s.phase==='ready' && s.spins>0) {
      s.spins--;s.turn++;s.rerolls=limits(s).rerolls;s.board=Array.from({length:9},()=>draw(s));s.locked=Array(9).fill(false);s.phase='select';s.frames=[frame(s,'spin')];
    } else if(type==='lock' && s.phase==='select' && Number.isInteger(action.index) && action.index>=0 && action.index<9) {
      if(!s.locked[action.index] && s.locked.filter(Boolean).length>=limits(s).locks) return state;
      s.locked[action.index]=!s.locked[action.index];
    } else if(type==='reroll' && s.phase==='select' && s.rerolls>0 && s.locked.some(v=>!v)) {
      s.rerolls--;s.board=s.board.map((id,i)=>s.locked[i]?id:draw(s));
      s.frames.push(frame(s,'reroll',held()));
    } else if(type==='lineRoll' && s.phase==='select' && s.rerolls>0) {
      const lane=action.lane;
      if(!s.locked.some((held,i)=>!held&&track(lane,i)))return state;
      s.board=s.board.map((id,i)=>!s.locked[i]&&track(lane,i)?draw(s):id);
      s.rerolls--;
      s.frames.push({...frame(s,'lineRoll',held()),lane});
    } else if(type==='swap' && s.phase==='select' && s.swaps>0){
      const {a,b}=action;
      if(!integer(a,0,8)||!integer(b,0,8)||s.board[a]===s.board[b])return state;
      for(const list of [s.board,s.locked])[list[a],list[b]]=[list[b],list[a]];
      s.swaps--;s.frames.push(frame(s,'swap',held()));
    } else if(type==='settle' && s.phase==='select') {
      const tally=score(s);
      const badge=!s.badges.includes(s.round)&&goal(s,tally).done;
      if(badge){s.badges.push(s.round);s.swaps++;}
      s.log.push({round:s.round,turn:s.turn,spins:s.spins,charms:s.charms,frames:s.frames,total:tally.total,badge});
      s.frames=[];
      s.earned+=tally.total;s.ink+=tally.total;s.total+=tally.total;s.last={...tally,turn:s.turn};
      s.phase=s.spins===0 && s.earned<QUOTAS[s.round]?'lost':'ready';
      s.rerolls=0;s.locked=Array(9).fill(false);
    } else if(type==='close' && s.phase==='ready' && s.earned>=QUOTAS[s.round] && s.ink>=QUOTAS[s.round]) {
      const quota=QUOTAS[s.round],grant=s.round===11?0:55+s.round*8;
      s.ink=s.ink-quota+grant;s.history.push({round:s.round,earned:s.earned,quota,grant,spins:s.spins});
      if(s.round===11) {s.phase='won';s.shop=null;} else {s.phase='shop';s.shop=makeShop(s);}
    } else if(type==='buySymbol' && s.phase==='shop' && s.shop.symbols.includes(action.id) && s.pool.length<40) {
      const cost=price(s,'symbol',action.id);if(s.ink<cost)return state;
      s.ink-=cost;s.pool.push(action.id);s.shop.symbols=s.shop.symbols.filter(id=>id!==action.id);
    } else if(type==='buyCharm' && s.phase==='shop' && s.shop.charms.includes(action.id) && !has(s,action.id)) {
      const cost=price(s,'charm',action.id);if(s.ink<cost)return state;
      s.ink-=cost;s.charms.push(action.id);s.shop.charms=s.shop.charms.filter(id=>id!==action.id);
    } else if(type==='remove' && s.phase==='shop' && s.pool.includes(action.id) && s.pool.length>6) {
      const cost=removePrice(s);if(s.ink<cost)return state;
      s.ink-=cost;s.pool.splice(s.pool.indexOf(action.id),1);s.shop.removals++;
    } else if(type==='trade' && s.phase==='shop' && !s.shop.traded && s.ink>=28){
      if(!ROUTES[s.route].includes(action.to)||!s.pool.includes(action.from)||action.from===action.to)return state;
      s.pool[s.pool.indexOf(action.from)]=action.to;s.ink-=28;s.shop.traded=true;
    } else if(type==='refresh' && s.phase==='shop' && s.shop.refreshes<2 && s.ink>=8*(s.shop.refreshes+1)) {
      const old=s.shop;s.ink-=8*(old.refreshes+1);s.shop=makeShop(s);s.shop.refreshes=old.refreshes+1;s.shop.removals=old.removals;if(old.traded)s.shop.traded=true;
    } else if(type==='next' && s.phase==='shop') {
      s.round++;s.swaps=1;s.earned=0;s.spins=limits(s).spins;s.phase='ready';s.shop=null;s.last=null;s.board=[];s.locked=[];s.rerolls=0;
    } else return state;
    return s;
  }
  const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
  function validNotes(s,deep){
    const board=b=>Array.isArray(b)&&b.length===9&&b.every(isSymbolId);
    const holds=h=>Array.isArray(h)&&h.length<=6&&new Set(h).size===h.length&&h.every(i=>integer(i,0,8));
    const frames=f=>Array.isArray(f)&&f.length>0&&f.length<=5&&f.every((x,i)=>x&&board(x.board)&&holds(x.held)&&
      (i===0?['spin','resume'].includes(x.action):['swap','reroll'].includes(x.action)||
        (x.action==='lineRoll'&&integer(x.lane,0,5)&&
          x.board.some((id,j)=>track(x.lane,j)&&!x.held.includes(j))&&
          x.board.every((id,j)=>track(x.lane,j)&&!x.held.includes(j)||f[i-1].board[j]===id))));
    if(typeof s.route!=='string'||!Object.hasOwn(ROUTES,s.route)||!integer(s.swaps,0,2)||
      !Array.isArray(s.badges)||new Set(s.badges).size!==s.badges.length||!s.badges.every(r=>integer(r,0,s.round))||
      !Array.isArray(s.frames)||!Array.isArray(s.log)||s.log.length>s.turn)return false;
    if(s.phase==='select'){
      if(!frames(s.frames)||s.frames.length+s.swaps+s.rerolls>5||s.frames.at(-1).board.some((id,i)=>id!==s.board[i]))return false;
    }else if(s.frames.length)return false;
    if(s.shop&&s.shop.traded!==undefined&&typeof s.shop.traded!=='boolean')return false;
    let last=0;
    for(const e of s.log){
      if(!e||!integer(e.turn,last+1,s.turn)||!integer(e.round,0,s.round)||!integer(e.spins,0,6)||
        !integer(e.total,1,1e6)||!frames(e.frames)||typeof e.badge!=='boolean'||
        !Array.isArray(e.charms)||e.charms.length>18||!e.charms.every(isCharmId)||new Set(e.charms).size!==e.charms.length)return false;
      if(deep){
        const result=score({...e,route:s.route},e.frames.at(-1).board);
        if(e.total!==result.total||e.badge&&(!s.badges.includes(e.round)||!goal({...e,route:s.route},result).done))return false;
      }
      last=e.turn;
    }
    return true;
  }
  function valid(s,deep=false) {
    if(!s||s.version!==VERSION||typeof s.seed!=='string'||s.seed.length<1||s.seed.length>40||!integer(s.rng,1,4294967295)||!integer(s.round,0,11)||!['ready','select','shop','won','lost'].includes(s.phase))return false;
    if(!integer(s.ink,0,1e9)||!integer(s.earned,0,1e9)||!integer(s.total,0,1e9)||!integer(s.turn,0,84)||!integer(s.spins,0,7)||!integer(s.rerolls,0,2))return false;
    // This chapter's ink cannot be spent until its quota is sealed.
    // Shops may spend the surplus; victory only deducts the final quota.
    if(['ready','select','lost'].includes(s.phase)&&s.ink<s.earned)return false;
    if(s.phase==='won'&&s.ink<s.earned-QUOTAS[s.round])return false;
    if(!Array.isArray(s.pool)||s.pool.length<6||s.pool.length>40||s.pool.some(id=>!isSymbolId(id)))return false;
    if(!Array.isArray(s.charms)||s.charms.length>18||new Set(s.charms).size!==s.charms.length||s.charms.some(id=>!isCharmId(id)))return false;
    if(!validNotes(s,deep)||s.turn+s.spins>84||s.phase==='select'&&(s.turn===0||s.spins>=limits(s).spins))return false;
    if(s.phase==='shop'&&s.round===QUOTAS.length-1)return false;
    if(s.spins>limits(s).spins||s.rerolls>limits(s).rerolls)return false;
    if(!Array.isArray(s.board)||![0,9].includes(s.board.length)||s.board.some(id=>!isSymbolId(id)))return false;
    if(!Array.isArray(s.locked)||s.locked.length!==s.board.length||s.locked.some(v=>typeof v!=='boolean')||s.locked.filter(Boolean).length>limits(s).locks)return false;
    if(s.phase==='select'&&s.board.length!==9)return false;
    if(s.phase!=='select'&&(s.rerolls!==0||s.locked.some(Boolean)))return false;
    if(s.phase==='ready'&&s.spins===0&&s.earned<QUOTAS[s.round])return false;
    if(s.phase==='lost'&&(s.spins!==0||s.earned>=QUOTAS[s.round]))return false;
    if(s.phase==='won'&&(s.round!==11||s.earned<QUOTAS[11]))return false;
    if(!Array.isArray(s.history)||s.history.length!==(s.phase==='shop'||s.phase==='won'?s.round+1:s.round))return false;
    if(s.history.some((h,i)=>!h||h.round!==i||h.quota!==QUOTAS[i]||!integer(h.earned,h.quota,1e9)||h.grant!==(i===11?0:55+i*8)||!integer(h.spins,0,7)))return false;
    if(s.phase==='shop') {
      const p=s.shop;
      if(!p||!Array.isArray(p.symbols)||p.symbols.length>5||p.symbols.some(id=>!isSymbolId(id))||new Set(p.symbols).size!==p.symbols.length||!Array.isArray(p.charms)||p.charms.length>4||p.charms.some(id=>!isCharmId(id)||has(s,id))||new Set(p.charms).size!==p.charms.length||!integer(p.refreshes,0,2)||!integer(p.removals,0,100)||s.earned<QUOTAS[s.round])return false;
    }else if(s.shop!==null)return false;
    if(s.last!==null) {
      if(!s.last||!integer(s.last.turn,1,s.turn)||!integer(s.last.total,0,1e6)||!Array.isArray(s.last.resolved)||s.last.resolved.length!==9||s.last.resolved.some(id=>!isSymbolId(id))||!Array.isArray(s.last.events)||s.last.events.length>60)return false;
      if(s.last.events.some(e=>!e||!integer(e.stage,0,6)||!['copy','base','link','spiral','group','row','charm','echo','pattern'].includes(e.kind)||(e.kind==='pattern'&&(!Array.isArray(e.cells)||e.cells.length>3||!e.cells.every(i=>integer(i,0,8))))||!integer(e.amount,0,1e6)||(e.id!==undefined&&!isSymbolId(e.id)&&!isCharmId(e.id))||(e.cell!==undefined&&!integer(e.cell,0,8))||(e.row!==undefined&&!integer(e.row,0,2))||(e.count!==undefined&&!integer(e.count,3,9))))return false;
      if(s.last.events.some(e=>e.kind==='row'?e.row===undefined:e.id===undefined))return false;
      if(s.last.events.reduce((a,e)=>a+e.amount,0)!==s.last.total)return false;
    }
    return true;
  }
  function serialize(s) {if(!valid(s))throw new Error('invalid state');const data=JSON.stringify(s);return JSON.stringify({version:VERSION,data,checksum:hash(data)});}
  function restore(text) {
    try {if(typeof text!=='string'||text.length>250000)return null;const pack=JSON.parse(text);if(pack.version!==VERSION||typeof pack.data!=='string'||hash(pack.data)!==pack.checksum)return null;const s=JSON.parse(pack.data);
      if(s.route===undefined) {
        if(['frames','log','badges','swaps'].some(key=>Object.hasOwn(s,key)))return null;
        Object.assign(s,extra());
        if(s.phase==='select')s.frames.push(frame(s,'resume'));
      }
      return valid(s,true)?s:null;}catch{return null;}
  }
  function weightsFor(s) {const out={};s.pool.forEach(id=>out[id]=(out[id]||0)+(has(s,'magnet')&&BY_ID[id].family==='nature'?2:1));return out;}
  return Object.freeze({VERSION,QUOTAS,SYMBOLS,CHARMS,BY_ID,START_POOL,newGame,evaluate,reduce,limits,price,removePrice,weights:weightsFor,score,goal,track,ROUTES,forecast,chance,serialize,restore,valid,hash});
});
