// Offline regression tests. No browser or installed packages required.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
let words;
const context=vm.createContext({BooplandI18n:{register:(scope,catalog)=>{words=catalog}}});
const load=name=>vm.runInContext(read(name+'.js'),context,{filename:name+'.js'});
for(const id of ['model','translations','paint','portraits','wearArt','portrait','body','couture','accessories','scenes','moreScenes','render'])load(id);
const D=vm.runInContext('Studio',context);
const packs=require('../../scripts/wardrobe-packs.cjs');
for(const files of [D.wearFiles,D.portraits.files,D.sceneFiles])packs.read(__dirname,context,files);
for(const src of [...D.portraits.heads,...D.portraits.locks.map(l=>l.src),...D.scenes])
  assert.match(src,/^data:image\/webp;base64,/);
for(const layer of Object.values(D.wearArt))assert.match(layer.src,/^data:image\/webp;base64,/);
const {select,base,restore,counts}=D;
const slots=Object.values(D.groups).flat();
assert.equal(new Set(slots).size,slots.length);
assert.deepEqual(Object.keys(words).sort(), [
  'zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'
].sort());
assert.equal(D.scenes.length,counts.scene);
for(const s of ['dress','top','skirt','pants','coat','shoe','hat','flowers','bag','fringe']){
  for(let i=s==='fringe'?1:0;i<counts[s];i++)assert(D.wearArt[s+i],s+i);
}
const all=[];
for(const k of slots){
  for(let i=0;i<counts[k];i++){
    const s=select(base,k,i);
    assert(D.same(s,restore(s)));
    for(const id of D.couture(s).keys)assert(D.wearArt[id],id);
    assert(D.portraits.heads[s.face]&&D.portraits.locks[s.hair]);
    for(const dict of Object.values(words))assert(dict[k+i],k+i);
    all.push([k,i]);
  }
}
for(const s of D.looks)assert(D.same(s,restore(s)));
for(const k of D.optional)assert.equal(select(base,k,-1)[k],-1);
for(const s of [restore(null),restore({dress:-1,skirt:222,top:null}),...Array.from({length:100},()=>D.shuffle(base))]){
  assert(s.dress>=0?s.skirt===-1&&s.pants===-1&&s.top===-1:s.top>=0&&(s.skirt>=0)!==(s.pants>=0));
}
let n=0;
for(let t=-1;t<counts.top;t++)for(let j=0;j<12;j++)for(let coat=-1;coat<counts.coat;coat++){
  const s=t<0?select(base,'dress',j):select(select(base,'top',t),j<8?'skirt':'pants',j%8);
  const look=select(s,'coat',coat);
  const wear=D.couture(look);
  assert(wear.legStart>=430&&wear.legStart<925);
  assert.equal(wear.keys.length,1+Number(t>=0)+Number(coat>=0));
  for(const id of wear.keys){
    const art=D.wearArt[id];
    assert(art&&art.src.startsWith('data:image/webp;base64,'),id);
    assert.equal(art.x,-art.w/2);
    if(!id.startsWith('coat'))assert(art.y<332&&art.y+art.h>332);
  }
  assert(D.same(look,restore(look)));n++;
}
// Product sheets loaded separately. Reject shared image data and cross-references.
for(const id of ['beautyCards','dressCards','separates','tailoring','catalog'])load(id);
for(const [key,i] of all)assert(!/undefined|NaN/.test(D.card(key,i).replace(/base64,[^"]+/g,'')),key+i);
const worn=new Set([...Object.values(D.wearArt),...D.portraits.locks].map(a=>a.src).concat(D.portraits.heads));
for(const data of [...D.dressCards,...D.separates,...D.tailoring,...D.beautyCards.face,...D.beautyCards.hair])assert(!worn.has(data));
for(const file of ['body','portrait','render','accessories','couture'])
  assert(!/\.(card|dressCards|beautyCards|separates|tailoring)\b/.test(read(file+'.js')));
assert(!/\.(wearArt|portraits|figure)\b/.test(read('catalog.js')));
const registry={window:{}};vm.runInNewContext(read('../../gamelist.js'),registry);
const hits=registry.window.GAME_LIST.filter(g=>g.path==='./games/goddess-wardrobe/index.html');
assert.equal(hits.length,1);
for(const [l,w] of Object.entries(words))assert.equal(w.title,(hits[0].locales[l]||hits[0]).title);
console.log(slots.length+' slots, '+all.length+' options, '+n+' outfits, 14 locales, isolated product and wear passes OK');
