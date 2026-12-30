/* One clock and one set of pitch coordinates for live play and review. */
(() => {
  'use strict';
  const clamp = x => Math.max(0, Math.min(x, 1));
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const side = zone => zone % 3 - 1;
  const point = zone => ({ x:320 + side(zone)*192, y:zone<3 ? 80 : side(zone) ? 196 : 217 });
  const modes = ['match','cup','basic','feint','curl','power'];
  const profiles = [
    { number:7, shirt:'#ca6550', shade:'#934a3e', hair:'#815035' },
    { number:11, shirt:'#557e95', shade:'#395777', hair:'#594135' },
    { number:9, shirt:'#e3a342', shade:'#a96535', hair:'#683b2b' },
    { number:10, shirt:'#9272a5', shade:'#68496d', hair:'#48322f' }
  ];
  // Straight, stop-start, bending, quick and compound finishes.
  const decks = [
    ['basic','basic','basic','feint','basic','feint','power','feint','power','feint'],
    ['curl','basic','curl','feint','curl','curl','power','hook','curl','hook'],
    ['power','feint','curl','rush','hook','power','rush','curl','hook','rush']
  ];
  const classic = ['basic','basic','feint','basic','curl','feint','power','curl','hook','rush'];
  function makeKicks({mode,level,seed}) {
    const rand = n => {
      seed = (Math.imul(1664525,seed)+1013904223)>>>0;
      return Math.floor(seed/4294967296*n);
    };
    const bag = [];
    const practice = modes.indexOf(mode)>1;
    const deck = practice ? Array(6).fill(mode) : [...(mode==='cup' ? decks[level] : classic)];
    // Keep each introduction and closing challenge, vary the middle of each half.
    if(!practice) {
      for(const first of [1,5]) {
        for(let n=3;n>0;n--) {
          const j=first+rand(n+1);
          [deck[first+n],deck[j]]=[deck[j],deck[first+n]];
        }
      }
    }
    const shots = [];
    for (const [i,kind] of deck.entries()) {
      if (!bag.length) bag.push(0,1,2,3,4,5);
      let index = rand(bag.length);
      if (bag[index]===shots[i-1]?.zone) index=(index+1)%bag.length;
      const zone=bag.splice(index,1)[0];
      const fake=['feint','hook','rush'].includes(kind);
      const fast=['power','rush'].includes(kind);
      const bend=['curl','hook'].includes(kind);
      // A curling strike starts toward the adjacent lane, then cuts one lane.
      const spin=bend ? side(zone) || (rand(2)?1:-1) : 0;
      const aim=zone-spin;
      const decoy=(3-(aim-aim%3))+(aim+1+rand(2))%3;
      const player=mode==='cup'?level+1:fast?3:bend?2:fake?1:0;
      const strike=(i===0 && mode==='match'?2700:fast?1730:2110)+rand(4)*105+(fake?330:0);
      const reveal=fake ? (fast?-320:-435) : -1160;
      const flight=fast?405:bend?720:560;
      const open=fast?-245:bend?-95:-270;
      const close=fast?90:bend?310:180;
      shots.push({kind,zone,aim,decoy,spin,fake,fast,player,strike,reveal,flight,open,close,practice});
    }
    return shots;
  }
  const cue = (k,delta) => delta < -1160 ? null : delta < k.reveal ? k.decoy : k.aim;
  const advantage = (k,lean) => lean==null?0:side(lean)===side(k.zone)?1:-1;
  function band(k,lean) {
    const bias=advantage(k,lean);
    const slack=k.practice?75:0;
    return {
      open:k.open-slack-(bias===1?105:bias===-1?-45:0),
      close:k.close+slack+(bias===1?100:bias===-1?-90:0)
    };
  }
  const otherHeight = zone=>(zone+3)%6;
  function canReach(k,m,zone,t) {
    return !!m.dive && m.turn==null && zone===otherHeight(m.dive.zone) &&
      Number.isFinite(t) && t>=m.dive.delta && t<=Math.min(k.flight-150,m.dive.delta+380);
  }
  function diveAt(m,t) {
    if(!m.dive || t<m.dive.delta) return null;
    return m.turn!=null && t>=m.turn ? {zone:otherHeight(m.dive.zone),delta:m.dive.delta} : m.dive;
  }
  function judge(k,move) {
    const {lean,dive}=move;
    if(!dive) return {type:'miss',reason:'stood'};
    const {zone,delta}=diveAt(move,k.flight);
    const {open,close}=band(k,lean);
    if(zone!==k.zone) {
      const reason=k.spin && zone===k.aim?'bendMiss':k.fake && zone===k.decoy?'tricked':
        side(zone)===side(k.zone)?'height':'wrong';
      return {type:'miss',reason};
    }
    const error=Math.max(open-delta,delta-close);
    if(error<=0) return {type:'save',reason:move.turn==null&&Math.abs(delta-(open+close)/2)<=65?'perfect':'save'};
    return {type:error<=86?'tip':'miss',reason:delta<open?'early':'late'};
  }
  function ballAt(k,t) {
    const p=clamp(t/k.flight);
    const dest=point(k.zone);
    const x=320+(dest.x-320)*p-k.spin*225*p*(1-p);
    const y=360+(dest.y-360)*p-4*p*(1-p)*(k.zone<3?44:24);
    return {x,y,r:18-4*p,spin:(k.spin || side(k.zone) || 1)*p*(k.spin?720:285)};
  }
  // Anchor the sprite at its catching point. Outside the catch interval,
  // fingertips brush the edge or trail clear of the ball at the goal line.
  function keeperAt(k,move,t) {
    const lean=move.lean!=null ? side(move.lean)*ease((t-move.step)/220) : 0;
    const start=320+lean*47;
    const {dive}=move;
    if(!dive || t<dive.delta) return {x:start,y:182+3*Math.sin(t/135),angle:lean*6,face:1,pose:'stance'};
    if(move.turn!=null && t>=move.turn) {
      // Keep the original takeoff, bend the dive into the new reach.
      const from=keeperAt(k,{...move,turn:null},t);
      const to=keeperAt(k,{...move,turn:null,dive:diveAt(move,t)},t);
      const blend=ease((t-move.turn)/150);
      if(!blend)return from;
      if(blend===1)return to;
      const body=blend<.5?from:to;
      const pose={...body};
      for(const key of ['x','y','angle','gloveX','gloveY'])pose[key]=from[key]+(to[key]-from[key])*blend;
      return pose;
    }
    const {zone,delta}=dive;
    const s=side(zone), high=zone<3, dest=point(zone);
    const {open,close}=band(k,move.lean);
    // A crouch, then a long reach. Earlier dives spend longer in the air.
    const duration=Math.max(54,k.flight-delta);
    const phase=clamp((t-delta)/duration);
    const reach=ease(phase/.92);
    const spring=Math.sin(Math.PI*phase);
    const fall=ease((t-delta-110)/Math.max(190,k.flight-open-110));
    const early=delta<open, timeError=Math.max(open-delta,delta-close);
    const lag=timeError<=0?0:timeError<=86?20:Math.min(107,50+(timeError-86)*.36);
    const retreat=early?ease((t-delta-(k.flight-open)*.48)/((k.flight-open)*.52)):1;
    const gap=lag*retreat;
    const pose=reach<.055?'stance':s?'dive':high?'jump':'block';
    const angle=s*((high?-17:9)*reach+(early?fall*14:0)-spring*(high?19:7));
    const rad=angle*Math.PI/180;
    const u=s*82,v=s?-9:high?-57:34;
    // On low central shots the hands miss sideways, not by levitating.
    const gloveX=dest.x-(s || (high?0:1))*gap;
    const gloveY=dest.y+(high?gap*(s?.5:1):-gap*(s?.12:0));
    const x=start+(gloveX-u*Math.cos(rad)+v*Math.sin(rad)-start)*reach;
    const y=182+(gloveY-u*Math.sin(rad)-v*Math.cos(rad)-182)*reach
      + Math.sin(Math.PI*clamp(phase*7))*5 - (high?16:s?8:0)*spring;
    return {x,y,angle,face:s||1,pose,gloveX,gloveY};
  }
  const count = m => modes.indexOf(m)>1?6:10;
  function summary(game,kicks=makeKicks(game)) {
    const results=game.moves.map((m,i)=>judge(kicks[i],m));
    let saves=0,streak=0,best=0,perfect=0;
    for(const r of results) {
      streak=r.type==='save'?streak+1:0;
      best=Math.max(best,streak);
      if(streak) saves++;
      if(r.reason==='perfect') perfect++;
    }
    const goals=results.length-saves;
    const done=results.length===kicks.length;
    return {saves,goals,results,streak,best,perfect,done,result:!done?null:saves>goals?'win':saves===goals?'draw':'loss'};
  }
  const fresh = (mode,level=0)=>({mode,level,seed:Math.floor(Math.random()*4294967296),moves:[],assisted:false});
  const defaults = ()=>({version:1,mode:'match',drill:'basic',games:{},best:[0,0,0,0,0,0],cups:0,streak:0,played:0});
  const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
  function validGame(g,mode) {
    if(!g || g.mode!==mode || !integer(g.level,mode==='cup'?2:0) || !integer(g.seed,4294967295) ||
      typeof g.assisted!=='boolean' || (mode==='cup' && g.assisted) || !Array.isArray(g.moves) || g.moves.length>count(mode)) return false;
    const kicks=makeKicks(g);
    return g.moves.every((m,i)=>m && (m.lean===null || (integer(m.lean,5)&&Number.isFinite(m.step)&&m.step>=-kicks[i].strike&&m.step< -650)) &&
      (m.turn==null||canReach(kicks[i],{...m,turn:null},otherHeight(m.dive?.zone),m.turn)) &&
      (m.dive===null || (integer(m.dive?.zone,5)&&Number.isFinite(m.dive.delta)&&m.dive.delta>=-650&&m.dive.delta<kicks[i].flight)));
  }
  function restore(raw) {
    const s=defaults();
    let data;
    try { data=JSON.parse(raw); } catch {return s;}
    if(data?.version!==1) return s;
    for(const [i,mode] of modes.entries()) {
      if(validGame(data.games?.[mode],mode)) s.games[mode]=data.games[mode];
      if(integer(data.best?.[i],count(mode))) s.best[i]=data.best[i];
    }
    if(modes.includes(data.mode)) s.mode=data.mode;
    if(modes.indexOf(data.drill)>1) s.drill=data.drill;
    for(const key of ['cups','played','streak']) if(integer(data[key],key==='streak'?10:1e8)) s[key]=data[key];
    return s;
  }
  window.KeeperEngine={clamp,ease,side,point,count,modes,profiles,makeKicks,cue,advantage,band,canReach,otherHeight,diveAt,judge,ballAt,keeperAt,summary,fresh,restore};
})();
