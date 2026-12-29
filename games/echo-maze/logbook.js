// Completed routes and unfinished surveys are kept separately. Rebuild state
// from legal actions only. A blocked storage API leaves the in-memory book usable.
function EchoBook() {
  const key='boopland-echo-maze-v2', checkpoint='boopland-echo-maze-next-level';
  const storage=window.BooplandFeed?.storage ?? window.BooplandProgress({
    settings:{aid:[false,true]},
    levels:['runs'],
    merge(next,other,before){
      if(other.version!==2)return;
      const day=echoDate();
      if(other.level===day && typeof next.level==='string' && next.level!==day)next.level=day;
      if(next.runs[day]===before.runs?.[day]){
        const run=decode(day,other.runs?.[day]);
        if(run)next.runs[day]=run.log;
      }
      if(Number.isInteger(other.completed) && other.completed>=0 && other.completed<=60)
        next.completed=Math.max(next.completed,other.completed);
      for(const level of [...Array(78).keys(),day]){
        const best=decode(level,other.best?.[level]?.log,true);
        if(!best)continue;
        const own=next.best[level],used=3-best.charges;
        if(!own || own.steps>best.steps || (own.steps===best.steps && own.used>used))
          next.best[level]={log:best.log,steps:best.steps,used,gold:other.best[level].gold===true && best.steps===EchoMaze.solve(best).steps};
      }
    }
  });
  let legacy=0, raw, writable=true;
  try {
    const value=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(checkpoint);
    if(/^(?:[1-9]|[1-5]\d)$/.test(value)) legacy=Number(value);
  } catch { writable=false; }
  try {
    raw=storage.getItem(key);
  } catch { writable=false; }
  const today=echoDate();
  const valid=level=>Number.isInteger(level) && level>=0 && level<78 || level===today;
  const data={version:2,level:legacy,completed:legacy,aid:false,muted:false,runs:{},best:{}};
  function decode(level,log,won=false) {
    if(typeof log!=='string' || !log.length || log.length>24000) return;
    const game=EchoMaze.replay(level,log);
    if(game && !game.lost && game.won===won) return game;
  }
  try {
    const saved=JSON.parse(raw);
    if(saved?.version===2) {
      if(valid(saved.level)) data.level=saved.level;
      if(Number.isInteger(saved.completed) && saved.completed>=0 && saved.completed<=60)
        data.completed=Math.max(legacy,saved.completed);
      data.aid=saved.aid===true;
      data.muted=saved.muted===true;
      for(const level of [...Array(78).keys(),today]) {
        const run=decode(level,saved.runs?.[level]);
        if(run) data.runs[level]=run.log;
        const best=decode(level,saved.best?.[level]?.log,true);
        if(best) data.best[level]={log:best.log,steps:best.steps,used:3-best.charges,
          gold:saved.best[level].gold===true && best.steps===EchoMaze.solve(best).steps};
      }
    }
  } catch { /* A malformed book can still use the earlier checkpoint. */ }
  function done(level) { return !!data.best[level] || level<data.completed; }
  function save(game,solution,setting) {
    if(setting) {
      try { storage.setItem(key,JSON.stringify(data),setting); writable=true; } catch { writable=false; }
      return;
    }
    const k=game.level;
    data.level=k;
    if(game.won) {
      const old=data.best[k],used=3-game.charges;
      if(!old || old.steps>game.steps || (old.steps===game.steps && old.used>used))
        data.best[k]={log:game.log,steps:game.steps,used,gold:solution.steps===game.steps};
      if(typeof k==='number' && k<60) {
        while(data.completed<60 && done(data.completed)) data.completed++;
        data.level=(k+1)%60;
      }
    }
    if(game.log && !game.won && !game.lost && game.log.length<=24000) data.runs[k]=game.log;
    else delete data.runs[k];
    try {
      storage.setItem(key,JSON.stringify(data));
      if(game.won && typeof k==='number' && k<60)
        (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(checkpoint,String(data.completed%60));
      writable=true;
    } catch { writable=false; }
  }
  function resume(level) {
    if(level!==today && level===echoDate() && !data.runs[level]){
      try{
        const other=JSON.parse(storage.getItem(key));
        const run=decode(level,other?.runs?.[level]);
        if(run)data.runs[level]=run.log;
      }catch{}
    }
    return decode(level,data.runs[level]) || EchoMaze.start(level);
  }
  return {data,done,resume,save,get writable(){return writable;}};
}
