(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const prefix='boopland-mini-mow-';
  const read = key => {
    try { return JSON.parse(pageStorage().getItem(prefix+key)); } catch { return null; }
  };
  function write(key,value) {
    try {
      if(value===null) pageStorage().removeItem(prefix+key);
      else pageStorage().setItem(prefix+key, JSON.stringify(value));
      return true;
    } catch { return false; }
  }
  const number = (n,max=1e8) => Number.isFinite(n) && n>=0 ? Math.min(max,Math.floor(n)) : 0;
  const goals = [1,1,1,3,3,3,45,500,4,1,1,300];
  function load() {
    const old=read('best'), raw=read('journal');
    const records=[180,270,1e8].map((max,i)=>{
      const r=raw?.records?.[i];
      return {time: Math.max(number(r?.time,max),i?0:number(old?.time,max)),
        kills:Math.max(number(r?.kills),i?0:number(old?.kills))};
    });
    const progress=goals.map((n,i)=>number(raw?.progress?.[i],n));
    if(records[0].time===180) progress[9]=1;
    progress[7]=Math.max(progress[7], Math.min(500,records[0].kills));
    return {records,progress};
  }
  const album = load();
  function record(g) {
    const r=album.records[g.route];
    r.time=Math.max(r.time,Math.floor(g.time)); r.kills=Math.max(r.kills,g.kills);
    const values=[0,0,0,...g.seals,g.clean,g.kills,g.links.filter(Boolean).length,
      +(g.mode==='won' && g.route===0),+(g.mode==='won' && g.route===1),g.route===2?g.time:0];
    values[g.hero]=g.crowns;
    let earned=0;
    values.forEach((v,i)=>{
      const prev=album.progress[i];
      album.progress[i]=Math.max(prev,number(v,goals[i]));
      if(prev<goals[i] && album.progress[i]===goals[i]) earned++;
    });
    write('journal',album);
    if (!g.route) write('best',r);
    return earned;
  }
  // Detect incomplete or damaged writes before any fields reach the simulation.
  function checksum(text) {
    let x=2166136261;
    for(let i=0;i<text.length;i++) x=Math.imul(x^text.charCodeAt(i),16777619);
    return x>>>0;
  }
  function save(g) {
    if(!g) return write('run',null);
    const {random,events,limit,...state}=g;
    if(state.mode==='running') state.mode='paused';
    // A dash can clear a creature between input and the next simulation pass.
    state.enemies=state.enemies.filter(e=>e.hp>0);
    const body=JSON.stringify(state);
    return write('run',{version:1,body,check:checksum(body)});
  }
  function restore() {
    const entry=read('run');
    if(entry?.version!==1 || typeof entry.body!=='string' || entry.body.length>250000 || checksum(entry.body)!==entry.check) return null;
    try {
      const s=JSON.parse(entry.body);
      const validIndex=v=>[0,1,2].includes(v);
      if(!validIndex(s.route)||!validIndex(s.hero)||!['paused','upgrade'].includes(s.mode)) return null;
      const base=new MeadowGame();base.start(s.route,s.hero);
      if(!Object.hasOwn(s,'radius')&&!Object.hasOwn(s,'wideRing')){
        s.radius=58;s.wideRing=false;
      }
      if(typeof s.wideRing!=='boolean'||s.radius<58||s.radius>102)return null;
      const numbers=(o,sample)=>Object.keys(sample).every(k=>typeof sample[k]!=='number' || Number.isFinite(o[k]) && Math.abs(o[k])<1e9);
      if(!numbers({...s,limit:0},base)||!numbers(s.player,base.player)||!numbers(s.upgrades,base.upgrades)
        || s.player.hp<=0 || s.player.hp>s.player.maxHp || s.player.maxHp>300 || s.player.hero!==s.hero
        || s.time<0 || s.time>=base.limit || s.wave!==Math.floor(s.time/30)+1 || s.level<1
        || !Array.isArray(s.seals) || s.seals.length!==3 || !s.seals.every(Number.isSafeInteger)) return null;
      for(const [key,max] of Object.entries(MeadowGame.LIMITS)) {
        if(number(s.upgrades[key],max)!==s.upgrades[key]) return null;
      }
      if(!Array.isArray(s.choices) || (s.mode==='upgrade'?s.choices.length!==3:s.choices.length!==0) ||
        !s.choices.every(k=>[...Object.keys(MeadowGame.LIMITS),'shelter','gust','dew'].includes(k))) return null;
      const list=(a,n,sample)=>Array.isArray(a) && a.length<=n && a.every(v=>numbers(v,sample));
      if(!list(s.enemies,172,base.enemies[0]) || !s.enemies.every(e=>['runner','slime','brute','boss'].includes(e.type)&&e.r>0&&e.hp>0)
        || !list(s.shots,64,{x:0,y:0,vx:0,vy:0,life:0,damage:0,skip:0})
        || !list(s.ink,8,{x:0,y:0,r:0,left:0}) || !s.ink.every(v=>v.r>0&&v.left>0&&v.left<=1.65)
        || !list(s.drops,400,{x:0,y:0,value:0}) || !s.drops.every(v=>['xp','heal'].includes(v.type))
        || s.goal!==null && (s.goal.kind!==MeadowGame.GOALS[(s.wave-1)%3] ||
          !numbers(s.goal,{x:0,y:0,cx:0,cy:0,angle:0,hold:0}))) return null;
      for(const key of Object.keys(base)) if(!['random','events','limit'].includes(key)) base[key]=s[key];
      return base;
    } catch {return null;}
  }
  window.MeadowJournal={goals,album,restore,save,record};
})();
