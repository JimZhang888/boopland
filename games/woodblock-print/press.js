/* Recipes, editions and storage are independent of the DOM. */
const Press=(()=>{
  'use strict';
  const {works,inks,motifs}=WoodArt;
  const names=Object.keys(inks), limit=(x,a,b)=>Math.max(a,Math.min(b,x));
  const clone=v=>JSON.parse(JSON.stringify(v));
  const valid=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
  const keys={save:'woodblock-print-studio-v2',legacy:'woodblock-print-best'};
  const freeId=works.length, maxLayers=16, maxCuts=32;
  const blocks=[...works.map(w=>w.blocks),[...motifs,'<circle cx="120" cy="140" r="86"/>','']];
  function recipe(s){
    const [ink,to=ink,axis='d',mid='50']=s.replace('~','').split('.');
    return {ink,to,axis,mid:+mid,thin:s.startsWith('~')};
  }
  function target(book,id){
    const w=works[book.index], ink=recipe((w.specs||w.ink)[id]);
    if(book.mode==='trial'){
      const remap=k=>names[book.palette[names.indexOf(k)]];
      ink.ink=remap(ink.ink);ink.to=remap(ink.to);
    }
    return {src:book.index,id,x:0,y:0,angle:0,scale:100,flip:false,cuts:[],...ink};
  }
  function freePlate(id=3,src=freeId){
    return {...recipe('clay.gold.d.50'),id,src,x:0,y:0,angle:0,scale:100,flip:false,cuts:[]};
  }
  function fresh(index,mode='copy',mix=false){
    const w=works[index],book={mode,index,layers:[],done:false};
    if(mode==='free')return {...book,index:freeId,draft:freePlate()};
    if(mode==='trial'){
      book.palette=names.map((_,i)=>i);
      for(let i=7;i>0;i--){const j=Math.floor(Math.random()*i);[book.palette[i],book.palette[j]]=[book.palette[j],book.palette[i]];}
      book.peek=-1;
    }
    book.selected=w.rack[0];
    book.drafts=w.start.map(([x,y,angle],id)=>{
      if(mix||mode==='trial'){
        const signed=n=>(Math.random()<.5?-1:1)*(3+Math.floor(Math.random()*n));
        x=signed(16);y=signed(16);angle=signed(8);
      }
      return {...target(book,id),x,y,angle,...(index===0&&mode==='copy'?{}:recipe('soot'))};
    });
    return book;
  }
  const draft=b=>b.mode==='free'?b.draft:b.drafts[b.selected];
  const used=(b,id)=>b.layers.some(p=>p.id===id);
  function stamp(b){
    if(b.done)return false;
    const p=draft(b);
    if(b.mode==='free'&&p.src===freeId&&p.id===17&&!p.cuts.some(c=>c.tool==='pen'))return false;
    b.layers.push(clone(p));
    if(b.mode==='free'){
      b.done=b.layers.length===maxLayers;
      b.draft={...p,x:limit(p.x+12,-110,110),y:limit(p.y+12,-130,130)};
    }else{
      b.done=b.layers.length===works[b.index].blocks.length;
      if(!b.done)b.selected=works[b.index].rack.find(id=>!used(b,id));
    }
    return true;
  }
  function undo(b){
    if(!b.layers.length||b.mode==='trial')return;
    b.done=false;
    const p=b.layers.pop();
    if(b.mode==='free')b.draft=p;
    else {b.selected=p.id;b.drafts[p.id]=p;}
  }
  function inkMatch(a,b){
    // A flat wash has no axis or pivot. Matching just one endpoint is partial credit.
    const ends=((a.ink===b.ink?1:0)+(a.to===b.to?1:0))/2;
    const gradient=b.ink!==b.to;
    const blend=gradient?(a.axis===b.axis?.6:0)+.4*(1-Math.abs(a.mid-b.mid)/50):1;
    return ends*(.55+.25*blend+.2*(a.thin===b.thin?1:0));
  }
  const weights={pos:35,ang:15,seq:20,pigment:30};
  function assess(b){
    const n=b.layers.length;
    const mean=fn=>b.layers.reduce((r,p)=>r+fn(p),0)/Math.max(n,1);
    const partial=(d,t,k)=>1-limit((d-t)/k,0,1);
    let inversions=0;
    b.layers.forEach((p,i)=>{for(let j=0;j<i;j++)if(b.layers[j].id>p.id)inversions++;});
    const trial=b.mode==='trial';
    const values={
      pos:mean(p=>partial(Math.hypot(p.x,p.y),trial?0:2,22)),
      ang:mean(p=>partial(Math.abs(p.angle),trial?0:1,11)),
      seq:n?1-inversions/Math.max(1,n*(n-1)/2):0,
      pigment:mean(p=>inkMatch(p,target(b,p.id)))
    };
    const scores={};
    for(const key in values)scores[key]=values[key]>=1?weights[key]:Math.floor(values[key]*weights[key]+1e-7);
    return {scores,total:Object.values(scores).reduce((a,x)=>a+x,0)};
  }
  function cleanPlate(p,src,id){
    if(!p||!valid(p.src,0,freeId)||!valid(p.id,0,blocks[p.src].length-1)||!names.includes(p.ink)||!names.includes(p.to)||
      !['d','r'].includes(p.axis)||![25,50,75].includes(p.mid)||typeof p.thin!=='boolean'||typeof p.flip!=='boolean')return;
    const free=src===freeId;
    if(!valid(p.x,free?-110:-32,free?110:32)||!valid(p.y,free?-130:-32,free?130:32)||
      !valid(p.angle,free?-180:-18,free?180:18)||!valid(p.scale,35,180)||!Array.isArray(p.cuts)||p.cuts.length>maxCuts)return;
    if(!free&&(p.src!==src||p.id!==id||p.flip||p.scale!==100||p.cuts.length))return;
    for(const c of p.cuts){
      if(!c||(c.reflect!==undefined&&!valid(c.reflect,0,3))||!['pen','cut'].includes(c.tool)||![3,7,14].includes(c.width)||!Array.isArray(c.points)||
        !valid(c.points.length,1,280)||!c.points.every(a=>Array.isArray(a)&&a.length===2&&a.every(n=>valid(n,0,280))))return;
    }
    return p;
  }
  function validBook(b){
    if(!b||!valid(b.index,0,freeId)||!Array.isArray(b.layers)||typeof b.done!=='boolean')return false;
    const i=b.index,n=b.layers.length;
    if(b.mode==='free')return i===freeId&&n<=maxLayers&&(!b.done||n>0)&&(b.done||n<maxLayers)
      &&cleanPlate(b.draft,i)&&b.layers.every(p=>cleanPlate(p,i));
    if(!works[i]||!['copy','trial'].includes(b.mode))return false;
    if(b.mode==='trial'&&(!valid(b.peek,-1,n)||!Array.isArray(b.palette)||b.palette.length!==8||
      new Set(b.palette).size!==8||!b.palette.every(k=>valid(k,0,7))))return false;
    const m=works[i].blocks.length;
    return valid(b.selected,0,m-1)&&n<=m&&b.done===(n===m)&&(b.done||!usedSafe(b,b.selected))&&
      Array.isArray(b.drafts)&&b.drafts.length===m&&b.drafts.every((p,id)=>cleanPlate(p,i,id))&&
      b.layers.every(p=>p&&cleanPlate(p,i,p.id))&&new Set(b.layers.map(p=>p.id)).size===n;
  }
  function usedSafe(b,id){return b.layers.some(p=>p?.id===id);}
  const slot=(mode,index)=>mode==='free'?'free':mode+'-'+index;
  function read(storage){
    let old,raw;
    try{old=JSON.parse(storage.getItem(keys.legacy));}catch{}
    try{raw=JSON.parse(storage.getItem(keys.save));}catch{}
    const data={active:'copy-0',books:{},album:[],best:[],records:[]};
    for(let i=0;i<freeId;i++){
      for(const mode of ['copy','trial']){
        const k=slot(mode,i),book=raw?.books?.[k];
        if(validBook(book)&&book.mode===mode&&book.index===i)data.books[k]=book;
      }
      const high=(...ns)=>ns.reduce((a,v)=>valid(v,0,100)&&(a==null||v>a)?v:a,null);
      data.best.push(high(Array.isArray(old)?old[i]:null,raw?.best?.[i]));
      data.records.push(high(raw?.records?.[i]));
    }
    if(validBook(raw?.books?.free)&&raw.books.free.mode==='free')data.books.free=raw.books.free;
    if(Array.isArray(raw?.album))data.album=raw.album.slice(0,48).filter(b=>validBook(b)&&b.done);
    if(typeof raw?.active==='string'&&Object.hasOwn(data.books,raw.active))data.active=raw.active;
    data.books[data.active]??=fresh(0);
    return data;
  }
  // Merge previously unreadable scores, album entries and untouched books.
  // A hidden draft sharing the current slot must survive a later retry.
  function recover(data,prior){
    for(const field of ['best','records']){
      prior[field].forEach((n,i)=>{
        if(n!=null && (data[field][i]==null || n>data[field][i]))data[field][i]=n;
      });
    }
    let safe=true;
    const known=new Set(data.album.map(book=>JSON.stringify(book)));
    for(const item of prior.album){
      const signature=JSON.stringify(item);
      if(known.has(signature))continue;
      if(data.album.length>=48){safe=false;continue;}
      known.add(signature);
      data.album.push(item);
    }
    for(const [id,book] of Object.entries(prior.books)){
      if(!data.books[id]){data.books[id]=book;continue;}
      const original=JSON.stringify(book);
      if(original===JSON.stringify(data.books[id])||known.has(original))continue;
      if(!book.layers.length&&book.mode!=='trial'&&original===JSON.stringify(fresh(book.index,book.mode)))continue;
      safe=false;
    }
    return safe;
  }
  return {recover,names,keys,limit,clone,freeId,maxLayers,maxCuts,blocks,recipe,target,freePlate,fresh,draft,used,stamp,undo,inkMatch,weights,assess,validBook,slot,read};
})();
