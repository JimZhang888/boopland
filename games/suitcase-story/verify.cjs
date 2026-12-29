'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const E=require('./engine.js');
const root=path.resolve(__dirname,'../..');
for(const [index,level] of E.levels.entries()) {
  assert.equal(level.pieces.reduce((sum,p)=>sum+p.cells.length,0)+level.blocked.length,level.width*level.height);
  const home=Object.fromEntries(level.pieces.map(p=>[p.id,p.home]));
  assert(E.complete(level,home),'Canonical solution: '+index);
  for(const piece of level.pieces) {
    assert.deepEqual(E.rotate(piece.cells,4),piece.cells);
    const reachable=new Set([piece.cells[0].join(',')]);let previous=0;
    while(previous!==reachable.size){previous=reachable.size;for(const [x,y] of piece.cells)if([[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(p=>reachable.has(p.join(','))))reachable.add([x,y].join(','));}
    assert.equal(reachable.size,piece.cells.length,'Disconnected object');
  }
  const started=Date.now(),solution=E.solve(level,{},2500);
  assert(solution?.length===level.pieces.length,'Solver: '+index);
  const game=new E.Game(level);
  for(const p of solution)assert(game.place(p.id,{x:p.x,y:p.y,rotation:p.rotation}));
  assert(E.complete(level,game.placements));
  assert(game.undo());assert(!E.complete(level,game.placements));
  assert(E.solve(level,game.placements,2500)?.length===1);
  const before=JSON.stringify(game.placements),first=level.pieces[0];
  assert(!game.place(first.id,{x:-1,y:0,rotation:0}));assert.equal(JSON.stringify(game.placements),before);
  assert(!game.place(first.id,{x:level.width,y:0,rotation:0}));
  assert(game.reset());assert.equal(Object.keys(game.placements).length,0);assert(game.undo());assert.equal(JSON.stringify(game.placements),before);
  assert(!E.validate(level,{A:{x:0,y:0,rotation:0},bad:{x:0,y:0,rotation:0}}));
  assert(!E.validate(level,{A:{x:0,y:0,rotation:'0'}}));
  assert(!E.validate(level,{A:{x:0,y:0,rotation:0},B:{x:0,y:0,rotation:0}}));
  console.log(`Level ${index+1}: ${level.width}x${level.height}, ${level.pieces.length} connected pieces; exact cover + history passed (${Date.now()-started} ms)`);
}
let dictionaries;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'translations.js'),'utf8'),{BooplandI18n:{register:(_scope,value)=>{dictionaries=value;}}});
assert.equal(Object.keys(dictionaries).length,14);
const keys=Object.keys(dictionaries.en).sort();
for(const [lang,dict] of Object.entries(dictionaries)) {
  assert.deepEqual(Object.keys(dict).sort(),keys,lang+' key coverage');
  for(const key of keys){assert.equal(typeof dict[key],'string');assert(dict[key].length);assert.deepEqual((dict[key].match(/\{\w+\}/g)||[]).sort(),(dictionaries.en[key].match(/\{\w+\}/g)||[]).sort(),lang+': '+key);}
}
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g))assert(fs.existsSync(path.resolve(__dirname,match[1].split(/[?#]/)[0])),'Missing '+match[1]);
const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),context);
const matches=context.window.GAME_LIST.filter(g=>g.path==='./games/suitcase-story/index.html');assert.equal(matches.length,1);assert.equal(Object.keys(matches[0].locales).length,13);
assert(fs.existsSync(path.resolve(root,matches[0].cover)));
console.log('Fourteen complete dictionaries, local resources, lobby registration: passed.');


// Regression probes for constraint failures and reversible corrections.
const first=E.levels[0];
assert.deepEqual(E.snap(first,{},'A',{x:-1,y:-1,rotation:0},{x:0,y:0}),{x:0,y:0,rotation:0});
const box=new E.Game(first);
for(let n=0;n<130;n++)box.place('A',{x:n%2,y:0,rotation:0});
assert.equal(box.history.length,100);
for(let i=0;i<100;i++)assert(box.undo());
assert(!box.undo());
assert(!E.validate(first,{A:{x:0,y:0,rotation:4}}));
const invalidReasons=new Set();
let items=0;
for(const l of E.levels){
  items+=l.pieces.length;
  assert.equal(new Set(l.pieces.map(p=>p.kind)).size,l.pieces.length);
  for(const p of l.pieces){
    assert(fs.existsSync(path.join(__dirname,'keepsakes',p.kind+'.webp')));
    const fixed=l.wrap&&p.id!==l.wrap.glass?{[l.wrap.glass]:l.pieces.find(k=>k.id===l.wrap.glass).home}:{};
    for(let x=0;x<l.width;x++)for(let y=0;y<l.height;y++){
      const candidate={x,y,rotation:0};
      const why=E.reason(l,fixed,p.id,candidate);
      if(why){invalidReasons.add(why);assert(!E.canPlace(l,fixed,p.id,candidate));}
    }
  }
  const game=new E.Game(l);
  while(!E.complete(l,game.placements)){
    const {id,...p}=E.hint(l,game.placements);
    assert(id&&!game.placements[id]&&game.place(id,p));
  }
}
for(const why of ['outside','overlap','wheel','cushion','top','depth','separate'])assert(invalidReasons.has(why));
console.log(items,'parcels, all hint chains, 7 distinct rejection reasons and 100-step undo passed.');
const unique=new Set();let hardest=0;
for(let i=0;i<366;i++){
  const day=new Date(Date.UTC(2026,11,16+i)).toISOString().slice(0,10);
  const l=E.daily(day),began=Date.now();
  assert.deepEqual(E.daily(day),l);
  const game=new E.Game(l),path=E.solve(l,{},1000000);
  assert(path,day);
  hardest=Math.max(hardest,Date.now()-began);
  for(const {id,...p} of path)assert(game.place(id,p));
  assert(E.complete(l,game.placements));
  const assisted=new E.Game(l);
  for(let n=0;n<l.pieces.length;n++){
    const {id,...p}=E.hint(l,assisted.placements);
    assert(id&&!assisted.placements[id]&&assisted.place(id,p));
  }
  assert(E.complete(l,assisted.placements));
  assert(l.pieces.every(p=>p.kind));
  unique.add(JSON.stringify({...l,day:''}));
}
console.log('366 daily seeds from 2026-12-16 solved, unique manifests:',unique.size,'slowest observed solve + regeneration (ms):',hardest);
const stranded={A:{x:1,y:0,rotation:0},G:{x:0,y:1,rotation:0}};
assert.deepEqual(E.stranded(first,stranded),[0]);
assert.equal(E.hint(first,stranded).remove,'G');
const anchor={A:{x:0,y:0,rotation:0}};
assert(!E.canPlace(first,anchor,'G',{x:1,y:1,rotation:0}));
const turned=E.snap(first,anchor,'G',{x:1,y:1,rotation:0},{x:1,y:2});
assert.equal(turned.rotation,1);
assert(E.canPlace(first,anchor,'G',turned));
for(const level of E.levels){
  const path=E.solve(level);
  const draft={};
  for(const {id,...p} of path){
    draft[id]=p;
    assert.deepEqual(E.stranded(level,draft),[],'A proven prefix must never raise a pocket warning.');
  }
}
const entry=JSON.parse(fs.readFileSync(path.join(__dirname,'upgrade-entry.json'),'utf8'));
assert(entry.description&&Object.keys(entry.locales).length===13);
for(const lang of Object.keys(dictionaries).filter(lang=>lang!=='zh-CN'))assert(entry.locales[lang]?.description);
assert.equal(matches[0].color,'#fdf2df');
assert.equal(matches[0].cover,'./games/suitcase-story/cover-art-v2.webp');
console.log('Auto-turn, pocket repair and all 285 soluble prefixes, fourteen proposed descriptions, original cover and color passed.');
