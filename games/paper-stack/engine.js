(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.PaperStack=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const SIZE=160, STEP=24, RANGE=205, PERFECT=5, MIN_OVERLAP=.001;
  // The first sheet introduces a building. Later sheets combine two obligations.
  const plans=[
    {theme:0,limit:0,goals:{}},
    {theme:1,limit:6,goals:{}},
    {theme:1,limit:8,goals:{tickets:1}},
    {theme:1,limit:10,goals:{tickets:3,width:65}},
    {theme:2,limit:8,goals:{width:110}},
    {theme:2,limit:11,goals:{perfects:3,width:105}},
    {theme:2,limit:14,goals:{tickets:3,width:92}},
    {theme:3,limit:10,goals:{bestStreak:2}},
    {theme:3,limit:13,goals:{bestStreak:3,tickets:2}},
    {theme:3,limit:16,goals:{perfects:7,tickets:4}}
  ];
  function createGame(id=0){
    const plan=plans[id]||plans[0];
    return {plan,blocks:[{x:-80,z:-80,w:SIZE,d:SIZE,y:0}],active:null,score:0,streak:0,perfects:0,bestStreak:0,
      tickets:0,tape:2,spent:0,over:false,won:false,phase:0};
  }
  function goals(game){
    const b=game.blocks.at(-1);
    return Object.entries(game.plan.goals).map(([key,need])=>{
      const value=key==='width'?Math.floor(Math.min(b.w,b.d)):game[key];
      return {key,need,value,ok:value>=need};
    });
  }
  function rhythm(game){
    const n=game.score;
    if(!n)return 0;
    switch(game.plan.theme){
      case 1:return n%4===3?-.26:0;
      case 2:return n%2===1?.32:-.32;
      case 3:return [.42,.22,-.4,-.18,.36,-.34][n%6];
      default:return n<5?0:[0,.28,0,-.3,.2,-.18][n%6];
    }
  }
  function track(game,room){
    // A barely viable top still needs a reachable, non-lethal ticket band.
    const range=Math.min(RANGE,room+45,2*(room-MIN_OVERLAP));
    const speed=Math.min(265,105+game.score*4.1+game.plan.theme*11);
    return {range,travel:Math.max(.68,range/(speed*Math.sqrt(room/SIZE)))};
  }
  function spawn(game){
    if(game.over||game.active)return null;
    const top=game.blocks.at(-1),axis=game.score%2?'z':'x';
    const side=Math.floor(game.score/2)%2?1:-1;
    const room=axis==='x'?top.w:top.d;
    // Scale the whole track down for a sliver. Even the smallest viable block
    // crosses the centre over several display frames, without snapping a miss.
    const {range,travel}=track(game,room);
    game.phase=side<0?0:2;
    game.active={x:top.x,z:top.z,w:top.w,d:top.d,y:(game.score+1)*STEP,
      axis,origin:top[axis],range,travel,wave:rhythm(game),slow:false};
    game.active[axis]=top[axis]+side*range;
    return game.active;
  }
  function advance(game,dt){
    const a=game.active;
    if(!a||game.over||!Number.isFinite(dt)||dt<=0)return;
    const period=a.travel*(a.slow?2:1);
    game.phase=(game.phase+(dt%(4*period))/period)%4;
    const t=game.phase<=2?game.phase-1:3-game.phase;
    // Spatial easing keeps turnarounds and perfect crossings deterministic.
    a[a.axis]=a.origin+a.range*(t+a.wave*Math.sin(Math.PI*t)/Math.PI);
  }
  function aim(game){
    const a=game.active;
    if(!a)return null;
    const room=a.axis==='x'?a.w:a.d;
    const safe=room-MIN_OVERLAP;
    const perfect=Math.min(a.slow?11:PERFECT,Math.min(room*.12,safe*.18));
    const delta=a[a.axis]-a.origin;
    const n=game.score;
    const sign=(Math.floor(n/2)%2?1:-1)*(n%2?1:-1);
    const marker=n%3===0?null:sign*Math.min(n%3===1?32:48,safe*.49);
    const radius=Math.min(11,safe*.16);
    return {delta,room,safe,perfect,marker,radius,hit:marker!==null&&Math.abs(delta-marker)<=radius};
  }
  function widen(b,amount){
    for(const [axis,d] of [['x','w'],['z','d']]){
      const size=Math.min(SIZE,b[d]+amount);
      b[axis]-=(size-b[d])/2;b[d]=size;
    }
  }
  function canUse(game,tool){
    const a=game.active;
    if(!a||!game.tape||game.over)return false;
    if(tool==='pivot')return !a.pivoted;
    return tool==='slow'?!a.slow:tool==='patch'&&(a.w<SIZE||a.d<SIZE);
  }
  function use(game,tool){
    if(!canUse(game,tool))return false;
    const a=game.active;
    if(tool==='pivot'){
      // Reflect the phase so the marker keeps its on-screen direction and beat.
      const top=game.blocks.at(-1), axis=a.axis==='x'?'z':'x';
      const offset=(a[a.axis]-a.origin)/a.range;
      a[a.axis]=a.origin;
      Object.assign(a,track(game,axis==='x'?a.w:a.d),{axis,origin:top[axis],pivoted:true});
      a[axis]=a.origin-offset*a.range;
      game.phase=(game.phase+2)%4;
    }else if(tool==='slow')a.slow=true;
    else {
      const top=game.blocks.at(-1);
      const old=aim(game);
      widen(top,36);
      Object.assign(a,top,{y:top.y+STEP,origin:top[a.axis]});
      a[a.axis]+=old.delta;
      // Growing a sliver must not create an always-perfect, microscopic track.
      // Rebase the phase at the same physical offset on the new track.
      const backward=game.phase>=2;
      const room=a.axis==='x'?a.w:a.d;
      Object.assign(a,track(game,room));
      let lo=-1,hi=1;
      for(let i=0;i<40;i++){
        const mid=(lo+hi)/2;
        if(mid+a.wave*Math.sin(Math.PI*mid)/Math.PI<old.delta/a.range)lo=mid;else hi=mid;
      }
      game.phase=backward?3-lo:1+lo;
    }
    game.tape--;game.spent++;
    return true;
  }
  function drop(game){
    if(!game.active||game.over)return null;
    const target=aim(game),active={...game.active},top=game.blocks.at(-1);
    const {axis}=active,dimension=axis==='x'?'w':'d',{delta}=target;
    game.active=null;
    const overlap=top[dimension]-Math.abs(delta);
    if(overlap<=MIN_OVERLAP){
      game.over=true;game.streak=0;
      return {type:'miss',cut:active,axis,direction:Math.sign(delta)||1};
    }
    let cut=null,bonus=false;
    const perfect=Math.abs(delta)<=target.perfect;
    if(perfect){
      active[axis]=top[axis];game.streak++;game.perfects++;game.bestStreak=Math.max(game.bestStreak,game.streak);
      if(game.streak%3===0){bonus=true;widen(active,10);}
    }else{
      game.streak=0;
      const start=Math.max(active[axis],top[axis]);
      cut={...active};cut[dimension]=active[dimension]-overlap;
      cut[axis]=delta<0?active[axis]:start+overlap;
      active[axis]=start;active[dimension]=overlap;
    }
    if(target.hit)game.tickets++;
    const prev=game.tape;
    if(target.hit||bonus)game.tape=Math.min(3,prev+1);
    const {x,z,w,d,y}=active,block={x,z,w,d,y};
    game.blocks.push(block);game.score++;
    if(game.blocks.length>512)game.blocks.shift();
    if(game.score===game.plan.limit){
      game.over=true;game.won=goals(game).every(g=>g.ok);
    }
    return {type:perfect?'perfect':'cut',block,cut,axis,direction:Math.sign(delta)||1,
      bonus,streak:game.streak,ticket:target.hit,gain:game.tape-prev};
  }
  return {SIZE,STEP,RANGE,PERFECT,plans,createGame,spawn,advance,aim,use,canUse,goals,drop};
});