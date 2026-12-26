/* Block coordinates are [material, x, bottom, z, width, height, depth].
   Designs built in local coordinates can be mirrored or turned a quarter turn. */
(() => {
  const plans=[];
  let plan;
  function start(moves,yaw=26) {
    plan={moves,yaw,blocks:[],clocks:0};
    plans.push(plan);
  }
  function frame(x=0,z=0,side=1,turn=false) {
    return (type,u,h,v,w,y,d)=>{
      if(type==='clock')plan.clocks++;
      const X=x+(turn?v:side*u), Z=z+(turn?side*u:v);
      if(type==='mat')plan.mat=[X,Z,turn?d:w,turn?w:d];
      else plan.blocks.push([type,X,h,Z,turn?d:w,y,turn?w:d]);
    };
  }
  const block=(b,x,y,z=0,s=1.42)=>{
    b('clock',x,y,z,s,s,s);
    b('roof',x,y+s,z,s+.22,.58,s+.22);
  };
  function tower(b,{height=2,span=1.12,depth=1.5,four=false,offset=0,extra=0,plank='arch',center=false}={}){
    for(const u of (center?[-span,0,span]:[-span,span])) {
      for(const v of four?[-.8,.8]:[0])b('wood',u,0,v,.68,height,four?.68:depth);
    }
    b(plank,0,height,0,span*2+.95,.54,four?2.5:depth+.22);
    if(extra)b('lime',offset,height+.54,0,1.62,extra,1.48);
    block(b,offset,height+.54+extra);
  }
  function vase(b,x,z=0){b('vase',x,0,z,.84,1.24,.84)}
  function mat(b,x=3.42,z=0,w=3.4,d=3.3){b('mat',x,0,z,w,0,d)}
  let b;
  start(2,27);
  tower(frame(),{height:1.85,offset:.13});
  start(2,-35);
  b=frame(0,0,-1);
  tower(b,{extra:.99});mat(b);
  start(2,37);
  b=frame(0,0,1,true);
  tower(b,{height:2.24,plank:'lime'});
  vase(b,-4.42);
  start(3,29);
  b=frame();
  tower(b,{four:true});mat(b);vase(b,-4.5,-.68);
  start(3,-24);
  tower(frame(-2.07,-.72),{height:1.7});
  tower(frame(2.07,.72),{height:2.45,plank:'lime'});
  start(2,32);
  b=frame();
  tower(b,{center:true,offset:.6,extra:1.08});
  mat(b,3.55);
  // An elevated gallery can be taken down from the top or the foundation.
  function gallery(b,offset=.3,top=b) {
    for(let u of [-1.5,1.5])b('wood',u,0,0,.86,1.54,1.74);
    b('stone',0,1.54,0,4.15,.44,top===b?1.88:3);
    for(let u of [-.94,.94])top('wood',u,1.98,0,.58,1.54,1.26);
    top('arch',0,3.52,0,2.8,.5,1.52);
    block(top,offset,4.02);
  }
  start(2,31);
  b=frame(0,0,-1);gallery(b);mat(b,3.98,0,3.2);
  start(2,26);
  b=frame(0,0,1,true);
  tower(b,{four:true,extra:.74,plank:'stone',height:1.6});
  mat(b,2.75,0,3.28,3.5);vase(b,.2,2.67);vase(b,.2,-2.67);
  // Two spans rest on a common pier.
  function twins(b,high=2.4,middle=false) {
    for(const u of [-2.04,0,2.04])b('wood',u,0,0,.84,high,1.56);
    for(const s of [-1,1])b(s===1?'arch':'lime',1.34*s,high,0,2.56,.54,1.74);
    block(b,-1.35,high+.54);block(b,1.35,high+.54);
    if(middle) b('stone',0,high+.54,0,.82,1.66,1.34);
  }
  start(2,-22);
  twins(frame(),2.06);
  start(1,-30);
  b=frame();gallery(b,-.48);
  vase(b,3.9);mat(b,-3.08,0,1.91);
  // The outer tower topples a free-standing stack.
  function relay(b,gap=2.77) {
    tower(b,{height:2.32,extra:.77});
    b('lime',gap,0,0,.99,2.84,1.27);
    block(b,gap,2.84,0,1.23);
  }
  start(1,30);
  relay(frame(-1.38));
  // An L-shaped corner shares just one footing in both directions.
  start(2,42);
  b=frame();
  b('wood',0,0,0,1.6,2.3,1.6);
  b('wood',2.32,0,0,.84,2.3,.84);
  b('wood',-.24,0,2.32,.84,2.3,.84);
  b('arch',1.62,2.3,0,2.24,.47,1.33);
  b('lime',-.24,2.3,1.35,1.36,.47,2.56);
  block(b,1.51,2.3+.47,0,1.33);
  block(b,-.24,2.3+.47,1.35,1.33);
  vase(b,-.24,4.42);
  start(3,35);
  b=frame(0,0,-1,true);gallery(b,.38,frame(0,0,-1));
  mat(b,4.28,0,2.88,3.36);vase(b,-4.85);
  start(3,-9);
  tower(frame(-2.08,-.6),{height:1.8,four:true});
  tower(frame(2.05,.5),{height:1.66,plank:'lime'});
  vase(frame(),0,2.24);vase(frame(),0,-2.32);
  start(2,-17);
  b=frame(-2.65,-1.04);
  tower(b,{height:1.65,extra:.9,offset:.45});
  tower(frame(2.65,1.04,-1),{height:2.3,offset:.24});
  mat(b,2.65,1.04,2.72,5.1);
  start(1,-41);
  b=frame(0,-1.5,1,true);relay(b,3.05);
  const far=frame(1,3.95,1,true);
  far('lime',0,0,0,.99,2.84,1.27);block(far,0,2.84,0,1.23);
  vase(b,-5.04);
  start(3,-31);
  b=frame();twins(b,2.8,true);vase(b,3.84);
  start(3,28);
  b=frame(-2.31,-1.06);relay(b);tower(frame(2.46,1.36),{height:1.65,plank:'stone'});
  vase(b,-5.16);
  const paths=[[1],[1],[1],[3,2],[0,6],[2],[4],[3,2],[0,2],[3],[1],[0],[1],[0,1,8],[1,7],[1],[0,1],[1,10]];
  plans.forEach((p,i)=>{p.path=paths[i]});
  // Advanced sites. In local coordinates +u points along the long beam.
  // Names give the positions of the posts, not a list of screen coordinates.
  const pieces={
    pier:(f,h=1.94,o=0)=>tower(f,{height:h,offset:o}),
    portico:(f,h=2.12,o=0)=>tower(f,{height:h,offset:o,plank:'lime'}),
    quad:(f,h=2,o=0)=>tower(f,{height:h,offset:o,four:true}),
    hall:(f,h=1.74,o=0)=>tower(f,{height:h,offset:o,four:true,extra:.86,plank:'stone'}),
    arcade:(f,h=1.91,o=0)=>tower(f,{height:h,offset:o,center:true,extra:.78}),
    deck:(f,h=2,o=0)=>tower(f,{height:h,offset:o,center:true,four:true,plank:'lime'}),
    pair:(f,h=2.12)=>twins(f,h),
    gate:(f,h=2.68)=>twins(f,h,true),
    domino:(f,gap)=>relay(f,gap),
    loft:(f,offset)=>gallery(f,offset),
    // Upper storeys span the short side of a four- or six-post foundation.
    cross(f,h=1.53,o=0,six=false) {
      for(const x of six?[-1.18,0,1.18]:[-1.18,1.18])
        for(const z of [-.92,.92])f('wood',x,0,z,.64,h,.68);
      f('stone',0,h,0,3.32,.48,2.94);
      for(const z of [-.98,.98])f('wood',0,h+.48,z,1.46,1.4,.58);
      f('arch',0,h+1.88,0,1.72,.54,2.96);
      block(f,0,h+2.42,o);
    },
    keep:(f,h,o)=>pieces.cross(f,h,o,true),
    // Two independent spans on a common row of piers.
    bridge(f,h=2.18,o=0) {
      for(const x of [-2,0,2])for(const z of [-.77,.77])f('wood',x,0,z,.84,h,.72);
      for(const s of [-1,1]){
        f(s>0?'arch':'lime',1.31*s,h,0,2.5,.52,2.46);
        block(f,1.27*s,h+.52,s*o);
      }
    },
    // Four levels of support with an overhanging platform and counterweight.
    crane(f,h=1.64,o=.3) {
      for(const x of [-1.54,-.35,1.54])f('wood',x,0,0,.64,h,1.54);
      f('arch',0,h,0,4,.52,1.86);
      f('stone',-1.56,h+.52,0,.76,1.05,1.36);
      for(const x of [-.66,.52,1.64])f('wood',x,h+.52,0,.54,1.52,1.27);
      f('lime',.48,h+2.04,0,3.02,.5,1.51);
      block(f,.48+o,h+2.54);
    },
    // Three linked spans. The two internal piers carry two roofs apiece.
    viaduct(f,h=2.16,o=0) {
      for(const x of [-3.24,-1.08,1.08,3.24])f('wood',x,0,0,.72,h,1.46);
      for(const s of [-1,0,1]){
        f(s?'arch':'lime',2.16*s,h,0,2.08,.48,1.66);
        block(f,2.16*s+o,h+.48,0,1.32);
      }
    },
    elbow(f,h=2.3) {
      f('wood',0,0,0,1.6,h,1.6);
      f('wood',2.32,0,0,.84,h,.84);
      f('wood',-.24,0,2.32,.84,h,.84);
      f('arch',1.62,h,0,2.24,.47,1.33);
      f('lime',-.24,h,1.35,1.36,.47,2.56);
      block(f,1.51,h+.47,0,1.33);
      block(f,-.24,h+.47,1.35,1.33);
    },
    // Independent single-pedestal clock, released by an approaching impact.
    stack(f,h=2.48){
      f('lime',0,0,0,1,h,1.21);
      block(f,0,h,0,1.18);
    }
  };
  const at=(type,x=0,z=0,dir=1,h,o)=>()=>{
    pieces[type](frame(x,z,Math.sign(dir),Math.abs(dir)===2),h,o);
  };
  const pot=(x,z=0)=>()=>vase(frame(),x,z);
  function site(yaw,posts,pads,order,...parts) {
    start(posts.length,yaw);
    for(const build of parts)build();
    const woods=plan.blocks.flatMap((b,i)=>b[0]==='wood'?[i]:[]);
    plan.path=posts.map(n=>woods[n]);
    plan.pads=pads;
    plan.order=order;
    plan.batch=plans.length>54;
  }

  // II — First contact. Route numbers refer to the wooden posts, zero based.
  site(31,[2,3],[[3.05,0,2,2.25]],null,at('hall',0,0,1,2.15),pot(-4.44,1.35));
  site(-34,[0,2,4],[[0,-1.98,2.25,1.78]],null,at('deck',0,0,1,1.77));
  site(-25,[1,2],[[-2.52,0,1.9,2.38]],null,at('arcade',0,0,-1,2.2,.1),pot(3.68,-1.22));
  site(32,[1,3,5],[[2.15,0.64,1.72,1.85]],null,at('deck',0,0,2,2.61,.31),pot(2.68,-1.85));
  site(-32,[1,3],[[0,4.5,2.1,2]],null,at('cross',0,0,1,1.46,.08),pot(2.55,.18));
  site(29,[4,5],[[3.6,0,1.8,2]],null,at('crane',0,0,1,1.68,-.08),pot(-4.55));
  site(20,[0,3],[[-3.95,-0.4,1.82,2],[4.02,0.45,1.9,1.9]],null,at('portico',-1.94,-.42),at('pier',1.94,.42,1,1.67));
  site(-25,[1,3,4],[[-0.54,-1.34,1.8,1.98],[0.33,1.34,1.8,1.96]],null,at('pier',-2.67,-1.35,1,1.72),at('arcade',2.67,1.35,-1,2.16,.08));
  site(28,[2,3,5],[[0,0.3,1.9,1.87],[3.99,-0.22,1.88,1.96]],null,at('quad',-1.85,.25),at('portico',1.93,-.23,1,2.48));
  site(26,[0,1,4,5],[[-3.2,-0.2,1.88,2.1],[3.2,0.2,1.88,2.1]],null,at('bridge',0,0,1,1.84,.17),pot(.1,2.52));
  site(32,[1,3,4],[[0,3.58,2.16,1.81],[0,-3.54,1.91,1.85]],null,at('quad',0,1.75),at('pier',0,-1.44,2,1.72));
  site(-31,[0,1,5,6],[[-4.85,0.1,1.75,1.82],[4.77,0.5,1.82,2]],null,at('hall',-2,0),at('arcade',2,.43,1,1.82,.04));
  site(-25,[1,3,4,5],[[-2.11,2.52,1.95,1.9],[4.14,0.12,1.72,1.91]],null,at('hall',-2.11,0,1,1.62),at('quad',2.12,0,-1,2.24));
  site(30,[2,6,7],[[-5.59,-0.21,1.8,1.77],[4.11,0.3,1.94,1.75]],null,at('loft',-2.05,-.24,1,.34),at('quad',2.05,.24));
  site(-31,[0,2,4,6],[[-1.92,-2.65,1.95,1.8],[1.94,-1.78,1.67,1.62]],null,at('quad',-1.88,-.78),at('hall',1.88,.58,1,1.48));
  site(34,[1,3,4],[[-0.89,1.38,1.65,1.53],[-0.88,6.15,2,1.93],[2.22,-3.42,1.84,1.73]],null,at('quad',-.88,0),at('stack',-.88,2.43),at('pier',2.28,-1.37,2));
  site(-28,[0,2,4],[[-1.99,-1.35,1.76,1.74],[-1.99,1.35,1.76,1.74]],null,at('bridge',0,0,2,2.36,.18));
  site(26,[0,1,4,6],[[-4.77,-1.04,1.88,1.81],[2,-0.74,1.79,1.8]],null,at('hall',-2.02,-.98,1,1.68),at('quad',2.02,1.16,1,2.32),pot(.02,3.84),pot(-.12,-3.56));

  // III — Numbered clocks. The first ground contacts must be in order.
  site(-22,[2,0],null,[2,1],at('gate',0,0,1,2.04),pot(.16,-2.26));
  site(30,[1,3],[[2.22,1.4,2,1.82],[-1.94,-1.4,2,1.95]],[1,2],at('pier',0,1.39,1,1.68),at('portico',0,-1.4,-1,2.55));
  site(-32,[2,1],[[2.27,-.78,1.73,1.74],[-.97,2.32,1.81,1.79]],[2,1],at('elbow',-.75,-.78,1,1.86),pot(3.16,.73));
  site(18,[4,5,1,3],[[-1.31,1.92,1.79,1.81],[3.04,0,1.8,1.88]],[2,1],at('bridge',0,0,1,2.41));
  site(26,[3,5,0],[[-4.03,0,1.7,1.79],[2.1,2.53,1.88,1.75]],[2,1],at('pier',-2.05,0),at('hall',2.07,0,1,1.68),pot(-.1,2.3));
  site(-27,[3,1],null,[3,1,2],at('viaduct',0,0,1,2.12,.1));
  site(41,[6,4,5],[[3.6,-1.36,1.78,1.87],[-2.06,1.36,1.8,2]],[2,1],at('crane',0,-1.35,1,1.64,-.11),at('portico',0,1.37,1,1.7));
  site(26,[4,0,2],null,[3,1,2],at('pair',0,-1.82),at('portico',0,1.64,2,2.69),pot(.13,-3.56));
  site(29,[0,3,5],[[-4,-1.52,1.75,1.9],[4.05,-1.53,1.8,2],[0.12,3.67,2,1.79]],[1,2,3],at('pier',-2,-1.5),at('portico',2.06,-1.53),at('pier',.14,1.49,2,1.56));
  site(-25,[0,1,4,6],[[-4.2,0.38,1.8,1.76],[0.32,-1.45,1.86,1.72]],[1,2],at('quad',-2.2,.45),at('quad',2.22,-.94,2,1.76),pot(.1,2.76));
  site(31,[1,3,5],null,[1,2],at('deck',-.38,-1.15,1,1.82),at('stack',-.4,1.17,1,1.78));
  site(-22,[3,4,2,0],null,[3,2,1],at('gate',0,-1.85,1,2.27),at('arcade',0,1.44,1,1.66,.12));
  site(42,[4,1,2],null,[3,1,2],at('elbow',-1.52,-1.57),at('portico',1.94,1.5,2,1.67));
  site(-34,[3,5,6,2],[[0.03,-1.07,1.9,1.8],[4.59,0.32,1.69,1.87]],[2,1],at('quad',-2.23,-1.11,1,1.98),at('arcade',1.95,.3,1,1.77,.05));
  site(24,[1,3,6,5],null,[1,3,2],at('bridge',-.4,-1.45,1,1.64),at('pier',.36,1.59,1,2.34));
  site(29,[4,6,0,3],[[-4,-1.48,1.78,1.74],[3.97,-1.54,1.81,1.74],[0,-0.18,1.84,1.69]],[3,1,2],at('pier',-1.94,-1.45),at('portico',1.94,-1.45),at('quad',0,1.38,1,1.8),pot(3.55,1.6));
  site(-26,[4,6,8,2,0],null,[3,4,2,1],at('gate',-.34,-1.53),at('deck',.35,1.55,1,1.82),at('stack',.35,3.87,1,1.78));
  site(32,[8,6,0,3,2],[[-3.14,-1.65,1.8,1.92],[3.15,-1.65,1.8,1.92],[-4,1.49,1.7,1.77],[1.95,3.41,1.92,1.85]],[4,1,3,2],at('pair',0,-1.64),at('pier',-2.03,1.48,1,1.66),at('quad',1.91,1.43),pot(.04,3.28));

  // IV — Mark a whole set of posts. All of them disappear on the same tick.
  site(24,[0,2,4],[[0,-4.24,2.16,1.76]],null,at('keep',0,0,1,1.45,.17));
  site(-36,[0,1,4],[[-5.13,0.41,2.05,1.81]],null,at('crane',0,0,1,1.74,-.14),pot(3.4,1.35));
  site(38,[0,2,4],[[-1.28,-1.97,1.81,1.91],[1.29,-1.97,1.81,1.91]],null,at('bridge',0,0,1,1.73),pot(0,2.36));
  site(29,[0,1,3,5],[[-4.51,-0.48,1.86,1.82],[1.9,-1.16,1.89,1.67]],null,at('arcade',-1.88,-.47,1,1.83,.3),at('quad',1.89,.73,1,2.27));
  site(-29,[2,3,7],[[4.05,-1.61,1.81,1.77],[2.1,1.51,1.82,1.81]],null,at('cross',0,-1.6),at('portico',0,1.48,1,1.57));
  site(32,[0,2,4,7,8],[[-2,-1.98,1.86,1.78],[4.64,0.7,1.87,1.94]],null,at('deck',-2.02,-.14,1,1.93),at('arcade',1.94,.67,1,1.62,.05));
  site(-35,[2,3,5,7],[[0.9,-1.4,1.68,1.72],[2.01,2.74,1.77,1.82]],null,at('hall',-1.85,-.64,1,1.57),at('quad',1.97,.78,1,1.96));
  site(-26,[1,3,4,7],[[0,1.95,1.77,1.71],[-0.42,6.47,2.13,1.71]],null,at('keep',0,0,1,1.68,-.21),at('stack',0,2.42,1,2.68));
  site(24,[0,5,6],[[-4.23,1.52,1.75,1.81],[2.52,-1.34,1.62,1.88],[6.33,-1.29,1.86,1.82]],null,at('loft',0,1.5,1,.12),at('arcade',0,-1.37,1,1.84,.07),at('stack',3.53,-1.37,1,1.82));
  site(-24,[2,3,4,6],[[1.9,-1.59,1.7,1.84],[-3.08,1.33,1.82,1.8],[3.08,1.33,1.82,1.8]],null,at('quad',-.3,-1.55,1,2.04),at('gate',0,1.34,1,2.67),pot(-.43,-3.86));
  site(19,[0,2,4,6,7],[[-1.7,0.24,1.7,1.59],[1.43,0.2,1.7,1.56],[-2.68,-1.54,1.72,1.72]],null,at('bridge',0,1.45,1,1.93),at('arcade',0,-1.27,1,1.78));
  site(-27,[2,3,5,8],[[-0.12,-1.22,1.71,1.72],[4.11,-1.36,1.77,1.81],[4.49,1.6,1.82,1.81]],null,at('quad',-2,-1.21),at('portico',2.03,-1.39),at('arcade',0,1.51,1,1.98,.42));
  site(37,[4,5,7,8],[[3.18,-1.43,1.77,1.9],[2.55,1.08,1.84,1.82],[-0.76,3.99,1.81,1.77]],null,at('crane',-.12,-1.46,1,1.53,.11),at('elbow',-.46,1.06,1,1.64));
  site(24,[0,1,4,5,8,9],[[-4,-1.34,1.72,1.81],[0.11,-1.44,1.73,1.74],[-2.78,1.53,1.77,1.84]],null,at('quad',-1.92,-1.38),at('quad',1.9,-1.38),at('hall',0,1.54,1,1.86));
  site(-37,[1,3,5,6,8,10],[[0.15,3.35,1.71,1.72],[-1.28,-3.38,1.74,1.79],[1.3,-3.41,1.74,1.79]],null,at('deck',0,1.44,1,1.86,.04),at('bridge',.02,-1.48,1,2.15));
  site(-25,[0,2,4,7,8],[[-3.2,-1.74,1.8,1.78],[3.21,-1.74,1.8,1.78],[3.6,1.4,1.83,1.74]],null,at('pair',0,-1.73,1,1.69),at('crane',0,1.46,1,1.91,-.12),pot(-3.84,.4));
  site(26,[0,1,3,5,6,8,10],[[-3.21,1.58,1.79,1.78],[1.31,3.33,1.71,1.88],[-1.31,-3.34,1.75,1.83],[1.31,-3.37,1.75,1.8]],null,at('bridge',0,1.41,1,2.05),at('bridge',0,-1.46,1,1.72,.1));
  site(-31,[0,1,6,7,9,11,13],[[-4.77,-1.57,1.74,1.87],[3.88,-1.61,1.7,1.81],[-1.28,3.41,1.71,1.78],[1.32,3.41,1.71,1.78]],null,at('hall',-1.98,-1.6),at('quad',1.96,-1.61,1,2.3),at('bridge',.03,1.56,1,1.98,.08),pot(-3.76,3.35),pot(.15,-3.57));

  globalThis.WreckPlans=plans;
})();
