/* Original story rules. No DOM, network or answer-layout comparisons. */
(function (root) {
  'use strict';
  const PEOPLE = ['m', 'n', 'e'];
  const SCENES = {
    umbrella: 1, rain: 2, gift: 2, tea: 1, bench: 2, rumor: 2,
    archive: 1, apology: 2, workshop: 2, handoff: 2, festival: 2
  };
  const copy = v => JSON.parse(JSON.stringify(v));
  const pair = (a,b) => [a,b].sort().join('');
  const frame = (scene, a, b) => ({scene, cast: b ? [a,b] : [a]});
  const R = (type,a,b) => ({type,a,b});
  const L = (id, scenes, solution, goals, initial = {}) => ({id, chapter: Math.floor(id / 6), scenes: scenes.split(' '), size: solution.length, solution: solution.map(x=>frame(...x.split(':'))), goals, initial});
  const levels = [
    L(0,'umbrella rain', ['umbrella:m','rain:m:n'],[R('help','m','n')]),
    L(1,'rain tea', ['rain:m:n','tea:m','tea:n'],[R('rained','m'),R('rained','n'),R('dry','m'),R('dry','n')]),
    L(2,'umbrella gift rain', ['umbrella:m','gift:m:n','rain:n:e'],[R('found','m'),R('umbrella','n'),R('help','n','e')]),
    L(3,'rain tea bench', ['rain:m:n','tea:m','bench:m:e'],[R('rained','m'),R('friend','m','e'),R('wet','n')]),
    L(4,'umbrella rain gift bench', ['umbrella:m','rain:m:n','gift:m:n','rain:n:e'],[R('help','m','n'),R('help','n','e'),R('umbrella','n')]),
    L(5,'umbrella rain gift tea', ['umbrella:e','rain:e:m','gift:e:m','rain:m:n','gift:m:n'],[R('found','e'),R('help','e','m'),R('help','m','n'),R('umbrella','n')]),
    L(6,'bench rumor', ['bench:m:n','rumor:m:n'],[R('met','m','n'),R('blame','m','n'),R('unfriend','m','n')]),
    L(7,'rumor archive apology bench', ['rumor:m:n','archive:m','apology:m:n'],[R('forgave','m','n'),R('friend','m','n')]),
    L(8,'rumor archive bench apology', ['rumor:m:n','archive:e','bench:e:m','apology:m:n'],[R('archived','e'),R('learned','e','m'),R('forgave','m','n')]),
    L(9,'rumor archive bench apology', ['rumor:m:n','archive:n','bench:n:e','bench:e:m','apology:m:n'],[R('archived','n'),R('learned','n','e'),R('learned','e','m'),R('forgave','m','n')]),
    L(10,'rumor archive apology bench', ['rumor:m:n','rumor:n:m','archive:m','apology:m:n','archive:n','apology:n:m'],[R('forgave','m','n'),R('forgave','n','m'),R('friend','m','n'),R('peace')]),
    L(11,'rain tea rumor archive apology', ['rain:m:n','rumor:m:n','archive:m','tea:m','tea:n','apology:m:n'],[R('rained','m'),R('rained','n'),R('forgave','m','n'),R('dry','m'),R('dry','n')]),
    L(12,'archive bench workshop festival', ['archive:m','bench:m:n','workshop:m:n','festival:m:n'],[R('made','m'),R('lit','m','n')]),
    L(13,'tea archive bench workshop festival', ['tea:m','tea:n','archive:m','bench:m:n','workshop:n:m','festival:n:m'],[R('made','n'),R('lit','m','n')], {wet:['m','n']}),
    L(14,'archive bench workshop handoff festival', ['archive:e','bench:e:m','workshop:e:m','handoff:e:n','bench:n:m','festival:n:m'],[R('made','e'),R('lantern','n'),R('lit','m','n')]),
    L(15,'rumor archive apology workshop festival', ['rumor:m:n','archive:m','apology:m:n','workshop:m:n','festival:m:n'],[R('forgave','m','n'),R('lit','m','n')]),
    L(16,'gift rain handoff festival bench', ['handoff:e:m','rain:m:n','gift:m:n','rain:n:e','handoff:m:e','festival:e:n'],[R('passed','e','m'),R('passed','m','e'),R('help','n','e'),R('umbrella','n'),R('lit','e','n')], {umbrella:'m', lantern:'e'}),
    L(17,'rumor archive bench apology workshop handoff festival', ['rumor:m:n','archive:e','bench:e:m','apology:m:n','workshop:m:n','handoff:m:e','bench:e:n','festival:e:n'],[R('archived','e'),R('learned','e','m'),R('forgave','m','n'),R('made','m'),R('lantern','e'),R('lit','e','n'),R('allfriends'),R('peace')])
  ];
  // An independent second draft of each story. The sample boards only drive hints.
  const rewrites = [
    L(0,'umbrella rain gift', ['umbrella:e','rain:e:m','rain:e:n'],[R('help','e','m'),R('help','e','n')]),
    L(1,'rain tea bench', ['rain:m:n','tea:m','rain:n:e','tea:e'],[R('rained','m'),R('rained','e'),R('wet','n'),R('dry','m'),R('dry','e')]),
    L(2,'umbrella gift rain', ['umbrella:n','gift:n:m','rain:m:e','gift:m:e'],[R('found','n'),R('help','m','e'),R('umbrella','e')]),
    L(3,'rain tea bench archive', ['rain:m:e','tea:e','archive:n','bench:n:e'],[R('rained','e'),R('wet','m'),R('learned','n','e')]),
    L(4,'umbrella rain gift bench', ['umbrella:e','rain:e:m','gift:e:n','rain:n:m','bench:e:n'],[R('allfriends'),R('help','e','m'),R('help','n','m')]),
    L(5,'umbrella rain gift tea', ['umbrella:n','rain:n:e','gift:n:e','rain:e:m','gift:e:m','rain:m:n'],[R('help','n','e'),R('help','e','m'),R('help','m','n')]),
    L(6,'bench rumor', ['bench:m:n','rumor:n:m','bench:m:e','bench:n:e'],[R('met','m','n'),R('blame','n','m'),R('friend','m','e'),R('friend','n','e')]),
    L(7,'rumor archive apology bench', ['rumor:e:m','archive:n','bench:n:e','apology:e:m'],[R('learned','n','e'),R('forgave','e','m')]),
    L(8,'rumor archive bench apology', ['rumor:n:e','archive:e','bench:e:m','bench:m:n','apology:n:e','rumor:e:m'],[R('learned','e','m'),R('learned','m','n'),R('forgave','n','e'),R('blame','e','m')]),
    L(9,'rumor archive bench apology', ['rumor:n:e','archive:m','bench:m:e','bench:m:n','apology:n:e'],[R('learned','m','e'),R('learned','m','n'),R('forgave','n','e'),R('allfriends')]),
    L(10,'rumor archive apology bench', ['rumor:m:n','rumor:n:e','archive:m','apology:m:n','bench:m:n','apology:n:e'],[R('forgave','m','n'),R('learned','m','n'),R('forgave','n','e'),R('peace')]),
    L(11,'rain tea rumor archive apology', ['rain:e:n','rumor:e:m','archive:e','tea:e','apology:e:m'],[R('rained','e'),R('wet','n'),R('dry','e'),R('forgave','e','m')]),
    L(12,'archive bench workshop festival', ['archive:n','bench:n:m','bench:m:e','workshop:e:m','festival:e:m'],[R('learned','n','m'),R('learned','m','e'),R('made','e'),R('lit','m','e')]),
    L(13,'tea archive bench workshop festival', ['tea:m','archive:e','bench:e:m','workshop:e:m','festival:e:m'],[R('wet','n'),R('learned','e','m'),R('made','e'),R('lit','e','m')],{wet:['m','n']}),
    L(14,'archive bench workshop handoff festival', ['archive:m','bench:m:n','workshop:n:m','handoff:n:e','bench:n:e','festival:n:e'],[R('made','n'),R('passed','n','e'),R('learned','n','e'),R('lit','n','e')]),
    L(15,'rumor archive apology workshop handoff festival', ['rumor:n:e','archive:n','apology:n:e','workshop:e:n','handoff:e:n','festival:n:e'],[R('forgave','n','e'),R('passed','e','n'),R('lit','n','e')]),
    L(16,'gift rain handoff festival bench', ['gift:m:e','rain:e:n','handoff:e:n','gift:e:n','rain:n:m','festival:n:m'],[R('help','e','n'),R('help','n','m'),R('passed','e','n'),R('umbrella','n'),R('lit','n','m')],{umbrella:'m',lantern:'e'}),
    L(17,'rumor archive bench apology workshop handoff festival', ['rumor:e:m','archive:e','apology:e:m','rumor:e:n','apology:e:n','workshop:m:e','handoff:m:n','festival:n:e'],[R('forgave','e','m'),R('forgave','e','n'),R('made','m'),R('passed','m','n'),R('lit','n','e'),R('peace')])
  ].map(l=>({...l,rewrite:true}));
  function initialState(level) {
    const s = {people:{},friends:[],blames:[],umbrella:level.initial.umbrella || null,lantern:{owner:level.initial.lantern || null,fixed:!!level.initial.lantern,lit:false},history:[],festival:[]};
    PEOPLE.forEach(p=>s.people[p]={wet:(level.initial.wet || []).includes(p),knows:false});
    return s;
  }
  const has = (s,type,a,b) => s.history.some(h=>h.type===type && (a===undefined || h.a===a) && (b===undefined || h.b===b));
  const friends = (s,a,b) => s.friends.includes(pair(a,b));
  const conflict = (s,a,b) => s.blames.includes(a+b) || s.blames.includes(b+a);
  const addFriend = (s,a,b) => {if(!friends(s,a,b))s.friends.push(pair(a,b));};
  function validFrame(level,f) {
    return !!f && level.scenes.includes(f.scene) && Array.isArray(f.cast) && f.cast.length===SCENES[f.scene] && f.cast.every(p=>PEOPLE.includes(p)) && new Set(f.cast).size===f.cast.length;
  }
  function place(level,board,index,scene,cast) {
    if(!Number.isInteger(index)||index<0||index>=level.size)throw new Error('Invalid panel');
    const f = {scene,cast:[...cast]};
    if(!validFrame(level,f)) throw new Error('Illegal placement');
    const next=copy(board);next[index]=f;return next;
  }
  function step(before,f,level) {
    const s=copy(before);
    if(!validFrame(level,f))return {state:s,key:'empty',values:{},valid:false};
    const [a,b]=f.cast, pa=s.people[a],pb=s.people[b];
    const record=(type,x=a,y=b)=>s.history.push({type,a:x,b:y});
    let key=f.scene,values={a,b};
    switch(f.scene){
      case 'umbrella':
        if(!s.umbrella){s.umbrella=a;record('found');} else key='umbrellaBusy';break;
      case 'rain': {
        const owner=f.cast.find(p=>s.umbrella===p);
        if(owner){const guest=f.cast.find(p=>p!==owner);record('help',owner,guest);if(!conflict(s,a,b))addFriend(s,a,b);values={a:owner,b:guest};key='sheltered';}
        else {pa.wet=true;pb.wet=true;record('rained',a);record('rained',b);key='soaked';}
        break;
      }
      case 'gift':
        if(s.umbrella===a){s.umbrella=b;record('gift');}else key='noUmbrella';break;
      case 'tea':pa.wet=false;record('tea');break;
      case 'bench':
        if(pa.wet||pb.wet){key='needDry';break;}
        if(conflict(s,a,b)){key='needPeace';break;}
        addFriend(s,a,b);record('met');record('met',b,a);
        if(pa.knows!==pb.knows){const from=pa.knows?a:b,to=pa.knows?b:a;s.people[to].knows=true;record('learned',from,to);key='shared';values={a:from,b:to};}
        break;
      case 'rumor':
        if(!s.blames.includes(a+b))s.blames.push(a+b);
        s.friends=s.friends.filter(x=>x!==pair(a,b));record('blamed');break;
      case 'archive':pa.knows=true;record('archived');break;
      case 'apology':
        if(!s.blames.includes(a+b)){key='nothingToForgive';break;}
        if(!pa.knows){key='needTruth';break;}
        if(pa.wet||pb.wet){key='needDry';break;}
        s.blames=s.blames.filter(x=>x!==a+b);record('forgave');
        if(!conflict(s,a,b))addFriend(s,a,b);break;
      case 'workshop':
        if(pa.wet||pb.wet){key='needDry';break;}
        if(!friends(s,a,b)||conflict(s,a,b)){key='needFriend';break;}
        if(!pa.knows&&!pb.knows){key='needPlan';break;}
        if(s.lantern.fixed){key='alreadyFixed';break;}
        s.lantern={owner:a,fixed:true,lit:false};record('made');break;
      case 'handoff':
        if(s.lantern.owner!==a){key='noLantern';break;}
        s.lantern.owner=b;record('passed');break;
      case 'festival':
        if(!s.lantern.fixed||!f.cast.includes(s.lantern.owner)){key='needLantern';break;}
        if(pa.wet||pb.wet){key='needDry';break;}
        if(!friends(s,a,b)||conflict(s,a,b)){key='needFriend';break;}
        s.lantern.lit=true;s.festival=[...f.cast];record('lit');break;
    }
    return {state:s,key,values,valid:true};
  }
  function satisfies(s,r){
    const {type,a,b}=r;
    switch(type){
      case 'friend':return friends(s,a,b);
      case 'unfriend':return !friends(s,a,b);
      case 'blame':return s.blames.includes(a+b);
      case 'dry':return !s.people[a].wet;
      case 'wet':return s.people[a].wet;
      case 'umbrella':return s.umbrella===a;
      case 'lantern':return s.lantern.owner===a;
      case 'lit':return s.lantern.lit&&s.festival.includes(a)&&s.festival.includes(b);
      case 'peace':return !s.blames.length;
      case 'allfriends':return ['mn','em','en'].every(k=>s.friends.includes(k));
      default:return has(s,type,a,b);
    }
  }
  function simulate(level,board){
    let s=initialState(level);const frames=[];
    for(let i=0;i<level.size;i++){const result=step(s,board[i],level);s=result.state;frames.push(result);}
    const goals=level.goals.map(r=>satisfies(s,r));
    const full=frames.every(f=>f.valid)&&goals.every(Boolean);
    const spare=[];
    // Omit one event at a time and replay the consequences, without matching an answer key.
    if(level.rewrite && full) for(let i=0;i<level.size;i++){
      const trimmed=board.slice();
      trimmed[i]=null;
      if(simulate({...level,rewrite:false},trimmed).goals.every(Boolean))spare.push(i+1);
    }
    return {state:s,frames,goals,spare,complete:full&&!spare.length};
  }
  function sanitizeSave(raw){
    const fresh={version:1,level:0,completed:[],boards:{},hints:{},rewrite:false,rewritten:[],drafts:{},draftHints:{}};
    if(!raw||raw.version!==1)return fresh;
    if(Number.isInteger(raw.level)&&raw.level>=0&&raw.level<levels.length)fresh.level=raw.level;
    if(Array.isArray(raw.completed))fresh.completed=[...new Set(raw.completed.filter(x=>Number.isInteger(x)&&x>=0&&x<levels.length))];
    fresh.rewrite=raw.rewrite===true;
    if(Array.isArray(raw.rewritten))fresh.rewritten=[...new Set(raw.rewritten.filter(x=>Number.isInteger(x)&&x>=0&&x<rewrites.length))];
    rewrites.forEach(l=>{
      if(Array.isArray(raw.drafts?.[l.id]))fresh.drafts[l.id]=Array.from({length:l.size},(_,i)=>validFrame(l,raw.drafts[l.id][i])?copy(raw.drafts[l.id][i]):null);
      if(Number.isInteger(raw.draftHints?.[l.id]))fresh.draftHints[l.id]=Math.max(0,Math.min(3,raw.draftHints[l.id]));
    });
    levels.forEach(l=>{
      if(Array.isArray(raw.boards?.[l.id]))fresh.boards[l.id]=Array.from({length:l.size},(_,i)=>validFrame(l,raw.boards[l.id][i])?copy(raw.boards[l.id][i]):null);
      if(Number.isInteger(raw.hints?.[l.id]))fresh.hints[l.id]=Math.max(0,Math.min(3,raw.hints[l.id]));
    });return fresh;
  }
  const api={PEOPLE,SCENES,levels,rewrites,copy,frame,initialState,validFrame,place,step,simulate,satisfies,sanitizeSave,friends};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StoryEngine=api;
})(typeof window!=='undefined'?window:globalThis);
