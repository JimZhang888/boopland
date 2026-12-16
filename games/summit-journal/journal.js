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
  const medals=f=>[true,f.some(a=>a[0]==='b9'),f[0][5]==='ready'&&!f.some(a=>a[5]==='caught')&&f.filter(a=>a[5]==='rest').length<=5];
  function page(s){
    const data=json(pageKey(s));
    if(!data||!Number.isInteger(data.seed)||data.seed<1||data.seed>4294967295||
      (s.line==='daily'&&data.seed!==s.seed)||!E.KITS.includes(data.kit)||
      !valid({...s,seed:data.seed},data.frames)||data.frames.at(-1)[0]!=='h'+E.ROWS)return null;
    return {seed:data.seed,kit:data.kit,frames:data.frames,medals:medals(data.frames)};
  }
  function finish(s,frames){
    const previous=page(s), score=f=>medals(f).filter(Boolean).length*1000-f.length;
    if(!previous||score(frames)>=score(previous.frames))write(pageKey(s),JSON.stringify({seed:s.seed,kit:s.kit,frames}));
  }
  root.SummitBook={slot,open,current,save,today,record,page,finish,medals,get durable(){return durable}};
})(window);
