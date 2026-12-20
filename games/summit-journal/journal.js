/* Local, independent slots. Losing a drawing never invalidates a climb. */
(function(root){
  'use strict';
  if (!root.SummitEngine) return;
  const E=root.SummitEngine, key='boopland-summit-journal-v1';
  const memory=new Map();
  let durable=true;
  function read(k){
    if(memory.has(k)) return memory.get(k);
    try{return localStorage.getItem(k)}catch{durable=false;return null}
  }
  function write(k,value){
    memory.set(k,value);
    try{localStorage.setItem(k,value)}catch{durable=false}
  }
  function json(k){
    const raw=read(k);
    try{return raw && raw.length<75000 ? JSON.parse(raw) : null}catch{return null}
  }
  function today(){
    const d=new Date();
    return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
  }
  const slot=line=>line==='fern'?key:key+'-'+line;
  const pageKey=s=>slot(s.line)+'-page-'+s.pitch;
  const actions=['ready','grip','step','rest','piton','food','tea','cancel','caught','looseFall','exhausted','injured','loaded'];
  const mark=(s,event)=>[s.hold,s.foot,s.pending,Math.ceil(s.stamina),E.weather(s).id,event,
    s.inventory.food,s.inventory.tea,s.inventory.pitons,s.anchor?.hold||null,Math.ceil(s.health)];
  function valid(s,frames){
    if(!Array.isArray(frames)||!frames.length||frames.length>256)return false;
    const m=E.map(s),hands=new Set(m.hands.map(x=>x.id)),feet=new Set(m.feet.map(x=>x.id));
    return frames.every(a=>Array.isArray(a)&&a.length===11&&hands.has(a[0])&&feet.has(a[1])&&
      (a[2]===null||hands.has(a[2]))&&Number.isInteger(a[3])&&a[3]>=0&&a[3]<=100&&
      typeof a[4]==='string'&&Object.hasOwn(E.WEATHER,a[4])&&actions.includes(a[5])&&
      a.slice(6,9).every(n=>Number.isInteger(n)&&n>=0&&n<=10)&&(a[9]===null||hands.has(a[9]))&&
      Number.isInteger(a[10])&&a[10]>=0&&a[10]<=100);
  }
  function current(){
    const line=read(key+'-active');
    return E.LINES.includes(line)?line:'fern';
  }
  function open(line,seed){
    const raw=read(slot(line));
    let saved=E.load(raw);
    if(saved?.line!==line)saved=null;
    const corrupt=!!raw&&!saved;
    if(line==='daily'&&saved?.seed!==today())saved=null;
    const s=saved||E.newGame(line==='daily'?today():seed,line);
    const drawing=json(slot(line)+'-drawing');
    const same=drawing?.seed===s.seed&&drawing.pitch===s.pitch&&drawing.moves===s.moves&&
      drawing.clock===s.weatherClock&&valid(s,drawing.frames);
    return {state:s,saved,corrupt,frames:same?drawing.frames:[mark(s,saved?'loaded':'ready')]};
  }
  function save(s,frames){
    write(slot(s.line),E.serialize(s));
    write(slot(s.line)+'-drawing',JSON.stringify({seed:s.seed,pitch:s.pitch,moves:s.moves,clock:s.weatherClock,frames}));
    if(read(key+'-active')!==s.line)write(key+'-active',s.line);
  }
  function record(s,frames,event){
    frames.push(mark(s,event));
    if(frames.length>256)frames.shift();
  }
  const count=(frames,action)=>frames.filter(f=>f[5]===action).length;
  // Best pages keep the three original stamps. A short ascent earns a fourth.
  function medals(frames,s) {
    const full=frames[0]?.[5]==='ready';
    return [frames.at(-1)?.[0]==='h'+E.ROWS,frames.some(a=>a[0]==='b9'),
      full && !count(frames,'caught') && count(frames,'rest')<=5,
      full && count(frames,'step')<=E.par(s)];
  }
  function page(s){
    const data=json(pageKey(s));
    if(!data||!Number.isInteger(data.seed)||data.seed<1||data.seed>4294967295||
      (s.line==='daily'&&data.seed!==s.seed)||!E.KITS.includes(data.kit)||
      !valid({...s,seed:data.seed},data.frames)||data.frames.at(-1)[0]!=='h'+E.ROWS)return null;
    const earned=medals(data.frames,{...s,seed:data.seed});
    const mask=Number.isInteger(data.stamps) && data.stamps>=0 && data.stamps<16 ? data.stamps : 0;
    return {seed:data.seed,kit:data.kit,frames:data.frames,medals:earned.map((v,i)=>v || !!(mask & (1<<i)))};
  }
  function finish(s,frames){
    const previous=page(s);
    const score=f=>medals(f,s).filter(Boolean).length*100000-count(f,'step')*300-f.length;
    // A slower sketch detour still counts, independently of the best replay.
    const stamps=medals(frames,s).reduce((mask,won,i)=>mask | (won||previous?.medals[i] ? 1<<i : 0),0);
    const best=!previous||score(frames)>=score(previous.frames) ? {seed:s.seed,kit:s.kit,frames} : previous;
    write(pageKey(s),JSON.stringify({seed:best.seed,kit:best.kit,frames:best.frames,stamps}));
  }
  root.SummitBook={slot,open,current,save,today,record,page,finish,medals,count,get durable(){return durable}};
})(window);
