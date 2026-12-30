(function (root) {
  'use strict';
  const clone = value => JSON.parse(JSON.stringify(value));
  function normalize(cells) {
    const left = Math.min(...cells.map(p => p[0])), top = Math.min(...cells.map(p => p[1]));
    return cells.map(([x, y]) => [x - left, y - top]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }
  function rotate(cells, turns = 1) {
    let result = normalize(cells);
    for (let i = 0; i < ((turns % 4) + 4) % 4; i++) result = normalize(result.map(([x, y]) => [-y, x]));
    return result;
  }
  function size(cells) { return { w: Math.max(...cells.map(p => p[0])) + 1, h: Math.max(...cells.map(p => p[1])) + 1 }; }
  function fromMap(rows, theme, kinds) {
    const letters = [...new Set(rows.join('').replaceAll('#',''))].sort();
    const pieces = letters.map((id, index) => {
      const positions = [];
      rows.forEach((row, y) => [...row].forEach((letter, x) => { if (letter === id) positions.push([x, y]); }));
      const cells = normalize(positions), turns = (index * 3 + theme + 1) % 4;
      return { id, kind: kinds[index], cells: rotate(cells, turns), color: index % 8,
        home: { x: Math.min(...positions.map(p => p[0])), y: Math.min(...positions.map(p => p[1])), rotation: (4 - turns) % 4 } };
    });
    const blocked = rows.flatMap((row,y)=>[...row].flatMap((c,x)=>c==='#'?[[x,y]]:[])); return { width: rows[0].length, height: rows.length, theme, pieces, blocked, order:[] };
  }
  const levels = [
    fromMap(['AABBCC', 'AABBCC', 'DDDEEF', 'GGGEEF', 'HHHHFF'], 0,
      ['camera', 'shirt', 'pouch', 'sandals', 'journal', 'shell', 'glasses', 'towel']),
    fromMap(['AABBCC', 'AABDCC', 'EABDFF', 'EDDDFF', 'EEGGHH', 'IIGGHH'], 1,
      ['jacket', 'boots', 'camera', 'scarf', 'bottle', 'journal', 'pouch', 'hat', 'leaf']),
    fromMap(['AABBCCC', 'AADBBCE', 'FADGGEE', 'FDDGHEE', 'FIIHHJJ', 'IIKHHJJ'], 2,
      ['shirt', 'camera', 'scarf', 'boots', 'jacket', 'bottle', 'souvenir', 'pouch', 'hat', 'journal', 'passport']),
    fromMap(['AAABBC', 'DAEBBC', 'DDEECC', 'DFEEGG', 'HFFIGG', 'HHIIJJ'], 3,
      ['scarf', 'camera', 'boots', 'bottle', 'jacket', 'gloves', 'pouch', 'hat', 'souvenir', 'passport']),
    fromMap(['AAABCCC', 'DAEBBFC', 'DDEBFFF', 'GDEEHII', 'GGJEHHI', 'GGJJHHI'], 4,
      ['scarf', 'camera', 'sandals', 'bottle', 'shirt', 'souvenir', 'hat', 'towel', 'pouch', 'journal']),
    fromMap(['AABCCDD', 'AABBCCD', 'EAFFGDD', 'EEFGGHH', 'IEFFGHH', 'IIJJKKL', 'IIJKKLL'], 5,
      ['shirt', 'souvenir', 'camera', 'jacket', 'boots', 'towel', 'hat', 'journal', 'pouch', 'bottle', 'scarf', 'passport'])
  ];
  function cellsFor(level, id, placement) {
    const piece = level.pieces.find(p => p.id === id);
    return rotate(piece.cells, placement.rotation).map(([x, y]) => [x + placement.x, y + placement.y]);
  }

  const routes = [
    ["ABCDD","ABCCD","ABEED","FFEGG","FFEGG"],
    ["AAABCC","ADDBEC","FFBBEC","FGGEEH","FGGHHH"],
    ["AABCCC","AABBBD","EEFDDD","EEFFFG","HHHGGG"],
    ["AABBCC","AABBCD","EFFGCD","EEFGDD","HEFGII","HHHGII"],
    ["ABBBCDD","AAEBCDD","FAEECGG","FFEHCGG","FHHHIII"],
    ["AABCCC","AABBCD","EFFBDD","EFGHHD","EFGGHI","JJJJHI"],
    ["ABCCC","ABBDC","AEBDD","AEEFF","GGGFF"],
    ["AABBCC","AADBBC","EFDDGG","EFDHHG","EEHHGG"],
    ["ABBBCC","AABBDC","EAADDD","EEFGGH","IFFGHH","IIFGHH"],
    ["AABBCCD","AABEECD","FFBBECG","FFFHEHG","IIIHHHG"],
    ["ABBBCDD","ABEECCD","AAEECFD","GGHHFFI","GJJHHFI","GJJJHII"],
    ["ABBBBC","AADDCC","ADDEEC","FFEEGG","HFFIIG","HHIIGG"],
    ["ABBBCC","AADBCE","FADDCE","FFDGEE","#FFGG#"],
    ["ABBBBC","AAADCC","A#EDFC","G#EDFH","GEEDFH","GGIIFH"],
    ["ABB#CDD","AAA#CCC","EAFGCGH","EIFGGGH","EIFJJJH","EEF#JJH"],
    ["AAAABCC","DDDEBBB","##DEBFF","GGEEE##","GGHHHHI","JJHIIII"],
    ["AABBBBC","DAAEECC","DFAECCG","DFF#GGG","DHH#III","JJJKKII","#JJKKK#"],
    ["AABBCCC","A#BBD#C","AEDDDFC","GEHHHFF","GEEHFFI","G#JKK#I","GJJJKII"],
    ["AAABBC","DDBBCC","DD##EC","DFFGEE","HFGGGE","HFIIII"],
    ["#AABCC#","DAABBCE","DDFBCCE","GDFHHIE","GFFHHIE","#JJJII#"],
    ["AABBBBC","AABDDEC","FFF#DEC","FGG#HEE","IIGHHJJ","IIIHHJJ"],
    ["A#BBCDD","A#BBCDE","FFGCCDE","HFGIIIE","HFGIJIE","HFGGJ#K","HHJJJ#K"],
    ["ABBCCDD","AAB#CDD","EAAFFDG","E#HHF#G","EEEHFGG","IJJ#KLL","IIIKKKL"],
    ["ABBBCDD","AAEBCDD","AEECCFF","GEH#IFF","GHHHIJJ","GGKHILJ","#KKKIL#"],
  ];
  // Each route is a real tiling. Derive constraints from its contacts, then
  // shuffle the checklist independently. The witness is never a required layout.
  function contacts(a,b) {
    let edges=0;
    for(const [x,y] of a) for(const [u,v] of b) if(Math.abs(x-u)+Math.abs(y-v)===1) edges++;
    return edges;
  }
  const bags=[
    'sandals shell glasses towel hat camera shirt journal pouch passport bottle souvenir',
    'boots leaf jacket bottle hat journal gloves camera scarf pouch passport shirt',
    'passport journal souvenir camera glasses shirt pouch scarf boots hat bottle jacket',
    'gloves jacket boots scarf camera bottle towel hat pouch journal passport souvenir',
    'glasses hat scarf sandals bottle camera shirt journal pouch souvenir passport towel',
    'souvenir passport journal camera jacket leaf scarf pouch shirt towel boots hat'
  ];
  function route(i,seed,day='') {
    let state=seed>>>0;
    const pick=list=>list[Math.floor(((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)*list.length)];
    function shuffle(list){
      for(let k=list.length-1;k>0;k--){const j=pick(Array.from({length:k+1},(_,j)=>j));[list[k],list[j]]=[list[j],list[k]];}
      return list;
    }
    const chapter=Math.floor(i/6)+1, theme=day?pick([0,1,2,3,4,5]):i%6;
    let rows=routes[i].slice();
    if(day){
      if(pick([0,1]))rows.reverse();
      if(pick([0,1]))rows=rows.map(row=>[...row].reverse().join(''));
      if(pick([0,1]))rows=[...rows[0]].map((_,x)=>rows.map(r=>r[x]).join(''));
    }
    const level=fromMap(rows,theme,[]);
    level.chapter=chapter;level.day=day;
    const {pieces}=level,ids=pieces.map(p=>p.id);
    const witness=Object.fromEntries(pieces.map(p=>[p.id,cellsFor(level,p.id,p.home)]));
    const edges=(a,b)=>contacts(witness[a],witness[b]);
    const roles={};
    const count=chapter===4||[4,5,16,17].includes(i)?3:2;
    const hasOrder=pair=>{
      const depths=new Set(pieces.filter(p=>!pair.includes(p.id)).map(p=>p.home.y));
      return depths.has(0)&&depths.size>=count;
    };
    if(chapter>=2) {
      const pairs=[];
      for(const a of ids)for(const b of ids)if(a!==b&&edges(a,b)>=(chapter===4||i===10||i===11?2:1)){
        if(chapter<3)pairs.push([a,b]);
        else for(const c of ids)if(c!==a&&c!==b&&!edges(a,c))pairs.push([a,b,c]);
      }
      const candidate=pick(pairs);
      const [glass,pad,hard]=chapter===2||hasOrder(candidate)?candidate:pick(pairs.filter(hasOrder));
      level.wrap={glass,pad,hard,need:chapter===4||i===10||i===11?2:1};
      roles[glass]=pick(['camera','souvenir','glasses',theme===0?'shell':'camera']);
      roles[pad]=pick(['shirt','scarf','towel','jacket']);
      if(hard)roles[hard]=pick(['bottle','boots']);
    }
    if(chapter!==2) {
      const available=pieces.filter(p=>!roles[p.id]);
      const byDepth=[...new Set(available.map(p=>p.home.y))].sort((a,b)=>a-b);

      // Leave at least one top-row parcel for the first pickup.
      const depths=[0,...shuffle(byDepth.slice(1)).slice(0,count-1).sort((a,b)=>a-b)];
      level.order=depths.map(y=>pick(available.filter(p=>p.home.y===y)).id);
      roles[level.order[0]]=pick(['passport','pouch','journal']);
    }
    const kinds=bags[theme].split(' ').filter(k=>!Object.values(roles).includes(k));
    if(day)shuffle(kinds);
    for(const p of pieces){
      p.kind=roles[p.id]||kinds.shift();
      if(day){
        const r=pick([0,1,2,3]);p.cells=rotate(p.cells,r);p.home.rotation=(p.home.rotation+4-r)%4;
      }
    }
    shuffle(pieces);
    pieces.forEach((p,j)=>p.color=j%8);
    return level;
  }
  levels.push(...routes.map((_,i)=>route(i,104729*(i+1))));
  function daily(day){
    const seed=Number(day.replaceAll('-',''));
    return route(12+(seed*7)%12,Math.imul(seed,2654435761),day);
  }
  const validPoint=p=>p&&['x','y','rotation'].every(k=>Number.isSafeInteger(p[k]))&&p.rotation>=0&&p.rotation<4;
  function rule(level,placements,id,p) {
    const rank=level.order.indexOf(id);
    if(rank>=0) {
      if(rank===0&&p.y!==0)return 'top';
      if(p.y<rank||p.y>level.height-level.order.length+rank)return 'depth';
      for(const [i,other] of level.order.entries()){
        if(i===rank||!placements[other])continue;
        if((p.y-placements[other].y)*(rank-i)<(rank-i)**2)return 'depth';
      }
    }
    const w=level.wrap;
    if(w&&[w.glass,w.pad,w.hard].includes(id)) {
      const at=k=>k===id?p:placements[k];
      if(!at(w.glass))return '';
      const touch=k=>contacts(cellsFor(level,w.glass,at(w.glass)),cellsFor(level,k,at(k)));
      if(at(w.pad)&&touch(w.pad)<w.need)return 'cushion';
      if(w.hard&&at(w.hard)&&touch(w.hard))return 'separate';
    }
    return '';
  }
  function reason(level,placements,id,p) {
    if(!level.pieces.some(piece=>piece.id===id)||!validPoint(p))return 'invalid';
    const cells=cellsFor(level,id,p);
    if(cells.some(([x,y])=>x<0||y<0||x>=level.width||y>=level.height))return 'outside';
    const occupied=new Set(cells.map(c=>c.join()));
    if(level.blocked.some(c=>occupied.has(c.join())))return 'wheel';
    for(const [k,other] of Object.entries(placements)){
      if(k!==id&&cellsFor(level,k,other).some(c=>occupied.has(c.join())))return 'overlap';
    }
    return rule(level,placements,id,p);
  }
  const canPlace=(level,placements,id,p)=>!reason(level,placements,id,p);
  function validate(level,placements) {
    if(!placements||typeof placements!=='object'||Array.isArray(placements))return false;
    const known=new Set(level.pieces.map(p=>p.id));
    const entries=Object.entries(placements);
    return entries.every(([id,p])=>known.has(id)&&validPoint(p))&&entries.every(([id,p])=>canPlace(level,placements,id,p));
  }
  function complete(level,placements) {return validate(level,placements)&&Object.keys(placements).length===level.pieces.length;}
  // A connected patch cannot span separate empty pockets. Test the possible
  // areas of each pocket by subset sum, without giving away a placement.
  function stranded(level,placed){
    const free=new Set(Array.from({length:level.width*level.height},(_,i)=>i));
    const mark=([x,y])=>free.delete(y*level.width+x);
    level.blocked.forEach(mark);
    let possible=1n;
    for(const piece of level.pieces){
      if(placed[piece.id])cellsFor(level,piece.id,placed[piece.id]).forEach(mark);
      else possible|=possible<<BigInt(piece.cells.length);
    }
    const bad=[];
    while(free.size){
      const first=free.values().next().value,group=[first];free.delete(first);
      for(const k of group){
        const w=level.width;
        for(const m of [k-w,k+w,k%w?k-1:-1,(k+1)%w?k+1:-1])if(free.delete(m))group.push(m);
      }
      if(!(possible&(1n<<BigInt(group.length))))bad.push(group);
    }
    return bad.sort((a,b)=>a.length-b.length)[0]||[];
  }
  // Drag assistance is local: one cell at the rim or a turn under the finger.
  // Never jump away from the pointer, never reinterpret an exact tap.
  function snap(level,placements,id,raw,point){
    if(canPlace(level,placements,id,raw))return raw;
    const cells=rotate(level.pieces.find(p=>p.id===id).cells,raw.rotation),box=size(cells);
    const x=Math.max(0,Math.min(level.width-box.w,raw.x)),y=Math.max(0,Math.min(level.height-box.h,raw.y));
    if(Math.max(Math.abs(x-raw.x),Math.abs(y-raw.y))<=1&&canPlace(level,placements,id,{...raw,x,y}))return {...raw,x,y};
    for(const turns of [1,3,2]){
      const rotation=(raw.rotation+turns)%4;
      const b=size(rotate(cells,turns));
      const p={x:Math.max(0,Math.min(level.width-b.w,point.x-Math.floor(b.w/2))),
        y:Math.max(0,Math.min(level.height-b.h,point.y-Math.floor(b.h/2))),rotation};
      if(canPlace(level,placements,id,p)&&cellsFor(level,id,p).some(([x,y])=>x===point.x&&y===point.y))return p;
    }
    return raw;
  }
  function shove(level, placed, id, point) {
    const source = placed[id];
    if (!source || !validPoint(point) || point.rotation !== source.rotation) return null;
    const dx = point.x - source.x, dy = point.y - source.y;
    if (Math.abs(dx) + Math.abs(dy) !== 1 || reason(level, placed, id, point) !== 'overlap') return null;
    const owner = new Map();
    for (const [key, p] of Object.entries(placed))
      for (const cell of cellsFor(level, key, p)) owner.set(cell.join(), key);
    const group = new Set([id]), next = { ...placed };
    for (const key of group) {
      const p = placed[key];
      const moved = next[key] = { ...p, x: p.x + dx, y: p.y + dy };
      for (const cell of cellsFor(level, key, moved)) {
        const touch = owner.get(cell.join());
        if (touch) group.add(touch);
      }
      // Keep an already packed fragile pair together while sliding the train.
      const w = level.wrap;
      if (w && placed[w.pad] && placed[w.glass] && (key === w.pad || key === w.glass)) {
        group.add(w.glass);
        group.add(w.pad);
      }
    }
    return validate(level, next) ? { next, moved: [...group] } : null;
  }
  class Game {
    constructor(level, placements = {}) {
      this.level = level; this.placements = validate(level, placements) ? clone(placements) : {}; this.history = [];
    }
    remember() { this.history.push(clone(this.placements)); if (this.history.length > 100) this.history.shift(); }
    place(id, placement) {
      if (!canPlace(this.level, this.placements, id, placement)) return false;
      if (JSON.stringify(this.placements[id]) === JSON.stringify(placement)) return true;
      this.remember(); this.placements[id] = clone(placement); return true;
    }
    push(id, point) {
      const shift = shove(this.level, this.placements, id, point);
      if (!shift) return 0;
      this.remember();
      this.placements = shift.next;
      return shift.moved.length;
    }
    remove(id) { if (!this.placements[id]) return false; this.remember(); delete this.placements[id]; return true; }
    undo() { if (!this.history.length) return false; this.placements = this.history.pop(); return true; }
    reset() { if (!Object.keys(this.placements).length) return false; this.remember(); this.placements = {}; return true; }
  }

  // Algorithm X: columns are empty cells and unpacked items. A linked pair
  // removes incompatible rows even if both shapes would geometrically fit.
  const tables=new WeakMap();
  function options(level){
    if(tables.has(level))return tables.get(level);
    const n=level.width*level.height, key=([x,y])=>y*level.width+x;
    const blocked=new Set(level.blocked.map(key)),rows=[];
    level.pieces.forEach(({cells,id},i)=>{
      const seen=new Set();
      for(let rotation=0;rotation<4;rotation++){
        const shape=rotate(cells,rotation),s=shape.join();
        if(seen.has(s))continue;
        seen.add(s);
        const b=size(shape);
        for(let y=0;y<=level.height-b.h;y++)for(let x=0;x<=level.width-b.w;x++){
          const point={x,y,rotation};
          if(rule(level,{},id,point))continue;
          const coords=shape.map(([dx,dy])=>[x+dx,y+dy]),cols=coords.map(key);
          if(cols.some(c=>blocked.has(c)))continue;
          cols.push(n+i);
          const mask=cols.reduce((m,c)=>m|(1n<<BigInt(c)),0n);
          rows.push({id,point,coords,cols,mask,rank:level.order.indexOf(id)});
        }
      }
    });
    const table={rows,key,cols:Array.from({length:n+level.pieces.length},(_,i)=>i).filter(i=>!blocked.has(i))};
    tables.set(level,table);return table;
  }
  function solve(level,placements={},budget=15000) {
    if(!validate(level,placements))return null;
    const {rows,key,cols}=options(level),w=level.wrap;
    const fixed=new Set();
    for(const [id,p] of Object.entries(placements)){
      for(const c of cellsFor(level,id,p))fixed.add(key(c));
      fixed.add(level.width*level.height+level.pieces.findIndex(piece=>piece.id===id));
    }
    const compatible=(a,b)=>{
      if(a.mask&b.mask)return false;
      if(a.rank>=0&&b.rank>=0)return (a.point.y-b.point.y)*(a.rank-b.rank)>=(a.rank-b.rank)**2;
      if(w&&(a.id===w.glass||b.id===w.glass)){
        const other=a.id===w.glass?b:a;
        if(other.id===w.pad)return contacts(a.coords,b.coords)>=w.need;
        if(other.id===w.hard)return contacts(a.coords,b.coords)===0;
      }
      return true;
    };
    const trail=[];
    function search(outstanding,viable){
      if(!outstanding.length)return true;
      if(--budget<0)return false;
      const counts=new Uint16Array(64);
      for(const r of viable)for(const c of r.cols)counts[c]++;
      let fewest=outstanding[0];
      for(const c of outstanding)if(counts[c]<counts[fewest])fewest=c;
      if(!counts[fewest])return false;
      for(const row of viable)if(row.cols.includes(fewest)){
        trail.push({id:row.id,...row.point});
        if(search(outstanding.filter(c=>!row.cols.includes(c)),viable.filter(r=>compatible(row,r))))return true;
        trail.pop();
        if(budget<0)return false;
      }
      return false;
    }
    return search(cols.filter(c=>!fixed.has(c)),rows.filter(r=>!r.cols.some(c=>fixed.has(c))&&!rule(level,placements,r.id,r.point)))?trail:null;
  }
  function hint(level,placed){
    // On a daily manifest the witness already proves a compatible prefix.
    // Follow it only while the actual arrangement agrees, including symmetric turns.
    const differs=p=>placed[p.id]&&cellsFor(level,p.id,placed[p.id]).join()!==cellsFor(level,p.id,p.home).join();
    if(level.day&&!level.pieces.some(differs)){
      const next=level.pieces.find(p=>!placed[p.id]);
      return next&&{id:next.id,...next.home};
    }
    const path=solve(level,placed,4000);
    if(path)return path[0];
    // Prefer a repair that keeps every other item. Otherwise reduce the
    // difference with the known packing, even when a search budget expires.
    for(const id of Object.keys(placed).reverse()){
      const rest={...placed};delete rest[id];
      const fix=solve(level,rest,350);
      if(fix)return {remove:id};
    }
    const different=level.pieces.find(differs);
    if(different)return {remove:different.id};
    const p=level.pieces.find(p=>!placed[p.id]);
    return p&&{id:p.id,...p.home};
  }
  const api = {shove,levels,normalize,rotate,size,cellsFor,canPlace,validate,complete,Game,solve,stranded,reason,snap,hint,daily};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.SuitcaseEngine=api;
})(typeof window!=='undefined'?window:globalThis);
