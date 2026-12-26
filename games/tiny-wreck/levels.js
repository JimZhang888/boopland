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
  globalThis.WreckPlans=plans;
})();
