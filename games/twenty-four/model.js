(() => {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const E = node ? require('./engine.js') : window.TwentyFour;
  const key = 'boopland:twenty-four:v1';
  const levels = [
    [[2,3,4,6],[3,4,4,8],[1,3,10,11],[1,6,8,10],[1,5,8,11],[1,2,2,11],[1,2,10,12],[1,5,6,13],[2,4,5,6],[2,3,4,10],[1,4,4,5],[1,4,4,8],[2,3,4,13],[2,3,9,9],[2,2,4,7],[2,3,8,10],[2,6,6,6],[2,2,4,12],[2,2,7,8],[1,1,2,6],[2,2,2,10],[1,1,4,4],[1,2,8,13],[1,2,2,9],[1,2,10,11],[1,1,7,10],[1,1,6,9],[2,4,9,9],[2,2,2,5],[4,5,6,9],[4,4,4,4],[1,2,6,11]],
    [[1,2,3,4],[1,2,4,12],[4,6,10,10],[2,8,8,12],[2,3,4,9],[1,3,4,12],[1,4,6,12],[1,4,7,13],[1,2,5,8],[1,2,3,10],[2,3,8,12],[4,4,6,9],[1,3,5,9],[1,2,2,10],[3,3,5,6],[2,2,6,12],[1,1,4,5],[1,1,3,7],[2,5,6,11],[1,7,7,10],[10,11,12,12],[5,6,6,7],[2,4,7,10],[1,3,6,9],[2,4,7,11],[2,2,5,10],[2,2,2,4],[1,2,5,9],[2,2,3,3],[2,3,9,13],[1,2,3,3],[1,1,2,7]],
    [[2,6,8,12],[1,2,11,12],[1,2,10,13],[4,8,11,12],[3,7,10,13],[12,12,12,13],[1,1,3,12],[1,5,6,6],[2,3,4,11],[4,5,10,11],[5,5,6,7],[3,8,8,9],[3,5,6,6],[4,7,8,12],[3,5,10,11],[1,11,12,12],[1,9,10,12],[3,4,9,13],[2,6,6,9],[2,2,7,7],[1,3,8,11],[2,6,7,10],[7,7,9,10],[3,4,7,8],[6,6,8,11],[4,5,7,10],[4,10,10,11],[1,7,9,11],[1,8,10,11],[3,4,4,4],[2,2,5,8],[1,6,6,6]],
    [[1,3,8,9],[1,6,12,12],[2,3,6,11],[4,5,8,10],[2,7,10,12],[5,10,10,12],[1,5,10,11],[6,6,8,8],[7,8,9,10],[6,10,11,12],[1,3,9,9],[2,2,12,13],[10,10,12,13],[3,6,11,11],[4,5,8,8],[3,5,5,9],[2,8,13,13],[4,4,4,5],[4,5,13,13],[9,9,10,13],[10,10,10,13],[8,8,11,12],[10,10,11,12],[2,2,7,10],[3,5,7,13],[1,6,11,13],[3,12,13,13],[5,6,7,7],[3,7,7,9],[2,13,13,13],[1,2,7,7],[4,8,8,13]],
    [[3,3,8,8],[1,4,5,6],[2,2,11,11],[2,4,10,10],[3,3,7,7],[2,7,7,10],[2,2,13,13],[4,4,7,7],[1,5,5,5],[5,7,7,11],[2,5,5,10],[5,5,7,11],[1,6,6,8],[1,3,4,6],[1,8,12,12],[2,3,5,12]]
  ];
  const bank = levels.flat();
  const sig = numbers => [...numbers].sort((a,b)=>a-b).join(',');
  const index = new Map(bank.map((n,i)=>[sig(n), i]));
  const today = (d=new Date()) => [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  const fresh = numbers => ({numbers, moves:[], selected:[], elapsed:0, misses:0, assists:0, credited:false});
  // The two racks of each hand require distinct expression trees.
  const racks = [
    [1,"*++","**-"],
    [33,"*++","*+-"],
    [19,"**+","*++"],
    [17,"*++","*--"],
    [14,"*++","*-/"],
    [46,"*++","*-/"],
    [54,"**-","*+-"],
    [61,"**-","*+/"],
    [85,"*+-","**-"],
    [88,"*+-","*--"],
    [57,"*++","*+/"],
    [47,"*--","*+/"],
    [52,"*--","--/"],
    [109,"*+/","++/"],
    [11,"*--","+//"],
    [3,"*+-","-//"],
  ].flatMap(([id,a,b])=>[a,b].map(signs=>({numbers:bank[id],signs})));
  const rackRound=id=>({...fresh(racks[id].numbers),id});
  function left(r,n=r.moves.length) {
    let signs = racks[r.id].signs;
    for(const [, , op] of r.moves.slice(0,n)){
      if(!signs.includes(op))return null;
      signs=signs.replace(op,'');
    }
    return signs;
  }
  function rackRoutes(r,n=r.moves.length) {
    const hand=E.replay(r.numbers,r.moves.slice(0,n)).cards;
    const remaining=left(r,n);
    return E.routes(hand).filter(line=>line.steps.map(s=>s.operator).sort().join('')===remaining);
  }
  const series = day => ({day, results:[], round:fresh(E.daily(day,levels)[0])});
  const empty = () => ({
    version:1, mode:'train', train:fresh(bank[0]), free:null, rack:rackRound(0), passed:[], review:null, daily:null,
    solved:0, clean:0, misses:0, fixed:0, bestStreak:0, streak:0,
    errors:[], recent:[], records:{}, marks:{}
  });
  const won = board => board.cards.length === 1 && E.isTwentyFour(board.cards[0].value);
  const validHand = ns => Array.isArray(ns) && ns.length === 4 && ns.every(n=>Number.isInteger(n)&&n>0&&n<=13);
  const int = n => Number.isSafeInteger(n) && n>=0 && n<=1e10 ? n : 0;
  function restore(raw) {
    const s = empty();
    if (raw?.version !== 1) return s;
    const known = new Map(index);
    function playable(ns) {
      if (!validHand(ns)) return false;
      const id=sig(ns);
      if (known.has(id)) return true;
      if (!E.solve(E.makeCards(ns))) return false;
      known.set(id,-1);
      return true;
    }
    function round(r) {
      if (!playable(r?.numbers)) return null;
      const board=E.replay(r.numbers,r.moves);
      if (!board) return null;
      const selected=Array.isArray(r.selected) && r.selected.length<=2 && board.cards.length>1 ?
        [...new Set(r.selected.filter(id=>board.cards.some(c=>c.id===id)))] : [];
      return {numbers:r.numbers, moves:r.moves, selected, elapsed:int(r.elapsed),
        misses:int(r.misses), assists:Math.min(2,int(r.assists)), credited:won(board)||r.credited===true};
    }
    for (const k of ['solved','clean','misses','fixed','streak','bestStreak']) s[k]=int(raw[k]);
    if (validHand(raw.train?.numbers) && index.has(sig(raw.train.numbers))) s.train=round(raw.train)||s.train;
    const id = raw.rack?.id;
    if(Number.isInteger(id)&&racks[id]&&validHand(raw.rack.numbers)&&raw.rack.numbers.join()===racks[id].numbers.join()){
      const r=round(raw.rack);
      if(r && left({...r,id})!==null)s.rack={...r,id};
    }
    if(Array.isArray(raw.passed))s.passed=[...new Set(raw.passed.slice(0,racks.length).filter(i=>Number.isInteger(i)&&racks[i]))];
    s.free=round(raw.free);
    s.review=round(raw.review);
    if (Array.isArray(raw.errors)) for (const item of raw.errors.slice(0,100)) {
      if (playable(item?.numbers) && !s.errors.some(e=>sig(e.numbers)===sig(item.numbers)))
        s.errors.push({numbers:item.numbers, count:int(item.count)||1});
    }
    if (Array.isArray(raw.recent)) for (const item of raw.recent.slice(0,20)) {
      const r=round(item);
      if (r && E.replay(r.numbers,r.moves).cards.length===1) s.recent.push(r);
    }
    for (const [id,v] of Object.entries(raw.marks||{}).slice(0,1820)) {
      if (!validHand(id.split(',').map(Number)) || !Array.isArray(v?.keys)) continue;
      const keys=[...new Set(v.keys.slice(0,100).filter(k=>typeof k==='string'&&/^[0-9()+*/-]{9,22}$/.test(k)))];
      if (keys.length) s.marks[id]={keys,clean:v.clean===true};
    }
    const dateOK=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d);
    for (const [day,v] of Object.entries(raw.records||{}).slice(-30)) {
      if (dateOK(day)&&int(v?.time)&&int(v?.count)===v.count&&v.count<=5)
        s.records[day]={time:v.time,count:v.count};
    }
    const daily=raw.daily;
    if (dateOK(daily?.day) && Array.isArray(daily.results) && daily.results.length<=5) {
      const ns=E.daily(daily.day, levels), i=daily.results.length, r=round(daily.round);
      const results=daily.results.map(x=>({time:int(x?.time),penalty:int(x?.penalty),pass:x?.pass===true}));
      if (r && r.numbers.join()===ns[Math.min(i,4)].join() && (i===5 || !r.credited))
        s.daily={day:daily.day,results,round:r};
    }
    if (['train','free','review','daily','rack'].includes(raw.mode) && s[raw.mode]) s.mode=raw.mode;
    return s;
  }

  function markError(s, r) {
    const id=sig(r.numbers);
    const existing=s.errors.find(e=>sig(e.numbers)===id);
    s.errors=s.errors.filter(e=>e!==existing);
    s.errors.unshift({numbers:r.numbers, count:(existing?.count||0)+1});
    s.errors.length=Math.min(100,s.errors.length);
  }

  function finish(s,r,board) {
    const pass=won(board);
    if(s.mode==='rack'){
      if(pass && left(r)==='' && !s.passed.includes(r.id))s.passed.push(r.id);
      if(!pass)r.misses++;
      return;
    }
    const id=sig(r.numbers);
    if (!pass) {
      s.misses++;
      s.streak=0;
      r.misses++;
      markError(s,r);
    } else {
      const mark=s.marks[id] ||= {keys:[],clean:false};
      const key=E.routeKey(board.cards[0]);
      if (!mark.keys.includes(key)) mark.keys.push(key);
      if (!r.credited) {
        s.solved++;
        r.credited=true;
        if (!r.assists && !r.misses) {
          s.clean++;
          s.bestStreak=Math.max(s.bestStreak,++s.streak);
          mark.clean=true;
        } else s.streak=0;
      }
      if (!r.assists && !r.misses && s.errors.some(e=>sig(e.numbers)===id)) {
        s.fixed++;
        s.errors=s.errors.filter(e=>sig(e.numbers)!==id);
      }
    }
    s.recent.unshift({...r,moves:[...r.moves]});
    s.recent.length=Math.min(20,s.recent.length);
    if (pass && s.mode==='daily') recordLeg(s,true);
  }
  const penalty = r => r.misses*5 + [0,10,60][r.assists];
  const total = results => ({
    time:results.reduce((a,x)=>a+x.time+x.penalty*1000,0),
    count:results.filter(x=>x.pass).length
  });
  function recordLeg(s,pass) {
    const {results,day,round:r}=s.daily;
    if (results.length>=5) return;
    if (!pass) { markError(s,r); s.streak=0; }
    results.push({pass,time:r.elapsed,penalty:penalty(r)+(pass?0:90)});
    if (results.length<5) s.daily.round=fresh(E.daily(day,levels)[results.length]);
    else {
      const best=s.records[day], score=total(results);
      if (!best || best.count<score.count || best.count===score.count && best.time>score.time) s.records[day]=score;
      for (const old of Object.keys(s.records).sort().slice(0,-30)) delete s.records[old];
    }
  }
  const api={racks,rackRound,rackRoutes,left,key,levels,bank,index,sig,today,fresh,series,restore,markError,finish,won,penalty,total,recordLeg};
  if (node) module.exports=api;
  else window.Practice=api;
})();
