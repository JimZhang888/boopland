/* Longitudinal model for a lightweight folded glider. Units: m, s, kg and radians.
 * Short, deterministic, fixed steps keep a ghost faithful across different displays.
 * This is a toy model, not a flight design tool. */
(function (host, build) {
  const api=build();
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else host.Flight=api;
})(globalThis, function(){
  'use strict';
  const rad=Math.PI/180,dt=1/120,g=9.81;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const standard={paper:1,wing:2,tail:0,fold:1,clip:0};
  // paper = tissue, ruled, kraft; wing = 0 narrow .. 4 wide; tail = tabs -2..+2;
  // fold = nose folds 0..2; clip = number of small clips on nose 0..2.
  function spec(d){
    const paper=[.00385,.005,.0066][d.paper], mass=paper+.00064*d.clip;
    const span=.134+d.wing*.022-d.fold*.006;
    const area=.0154+.0027*d.wing-d.fold*.0009;
    const aspect=span*span/area;
    const trim=rad*(6.4+1.4*d.tail+(.55*d.wing)-1.1*d.fold-1.85*d.clip);
    const slope=2*Math.PI*aspect/(aspect+2);
    const drag=.032+.003*d.clip+.002*Math.abs(d.tail)+[.007,.003,.001][d.paper]-.003*d.fold;
    return {mass,span,area,trim,slope,drag,aspect};
  }
  const air=[
    {wind:0}, {wind:.84}, {wind:-.86},
    {wind:-.6,thermal:[6,2.7,1.12]}, {wind:1.1,thermal:[9,2.5,-.58]},
    {wind:.25,thermal:[11,3.4,1.25],gust:.85}
  ];
  function gustAt(environment,x,y,t) {
    const {wind,thermal,gust}=environment;
    const horizontal=wind+(gust||0)*Math.sin((x+t)*.77);
    const lift=thermal?thermal[2]*Math.exp(-(((x-thermal[0])/thermal[1])**2)):0;
    return [horizontal*clamp(y/.65,0,1),lift*clamp(y/.32,0,1)];
  }
  function fly(design,speed,angle,environment=air[0],brake=Infinity){
    const {area,mass,slope,drag,aspect,trim}=spec(design);
    const v=clamp(speed,2.5,10),theta=clamp(angle,-12,47)*rad;
    let x=0,y=1.55,t=0,vx=v*Math.cos(theta),vy=v*Math.sin(theta),pitch=theta+trim;
    let stall=0,apex=y,peak=0;
    const trace=[{x,y,t,pitch}];
    for(let i=1;i<=4800;i++){
      const [wx,wy]=gustAt(environment,x,y,t),ax=vx-wx,ay=vy-wy;
      const speed=Math.hypot(ax,ay),gamma=Math.atan2(ay,ax);
      // The wing relaxes toward its trim angle. At low speed the nose drops.
      // Raised tail tabs stay up after deployment. They pitch up and shed speed.
      const deployed=Number.isFinite(brake)&&brake>=0&&t+1e-10>=brake;
      const target=clamp(gamma+trim+(deployed?rad*1.8:0),-1.18,1.02)-Math.max(0,2.35-speed)*.22;
      pitch+=(target-pitch)*(1-Math.exp(-dt*(11+design.clip*1.8+design.fold)));
      const alpha=clamp(pitch-gamma,-.7,.7),inc=Math.abs(alpha);
      const separated=clamp((inc-.29)/.34,0,1);
      const cl=slope*alpha*(1-.82*separated);
      const cd=drag+(deployed?.055:0)+cl*cl/(Math.PI*aspect*.78)+.56*separated;
      const k=.5*1.2*speed*area/mass;
      if(separated>.18)stall+=dt;
      vx+=(-cd*ax-cl*ay)*k*dt;
      vy+=((-cd*ay+cl*ax)*k-g)*dt;
      const h=(vy<0?Math.min(dt,-y/vy):dt);
      x+=vx*h;y+=vy*h;t+=h;
      if(y>apex){apex=y;peak=t}
      if(i%3===0||y<1e-7)trace.push({x,y:Math.max(0,y),t,pitch});
      if(y<1e-7)break;
    }
    return {x,time:t,stall,apex,peak,trace};
  }
  function atX(trace,x){
    for(let i=1;i<trace.length;i++){
      const a=trace[i-1],b=trace[i];
      if(a.x<=x&&x<=b.x)return a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x||1);
    }
    return null;
  }
  // Each test ground has four briefs. Gates use measured heights sampled along
  // a realizable throw, rounded for display. Smooth interpolation avoids frame skips.
  const routes=[
    [1,2,0,1,0,7,8], [2,3,1,1,1,8,18], [2,3,0,2,0,9,-5],
    [0,2,0,1,0,8,25], [2,1,1,0,1,9,6], [1,3,0,2,1,10,13]
  ];
  function mission(i) {
    const field=Math.floor(i/4), env=air[field],mode=['distance','time','rings','land'][i%4];
    const goal=[
      [7,2.5,1,8], [16,4.5,2,14], [12,5.4,2,10],
      [19,7,3,16], [21,5.6,3,12], [28,9,4,23]
    ][field][i%4];
    const [paper,wing,tail,fold,clip,v,a]=routes[field];
    const gates=[];
    if(mode==='rings'){
      const run=fly({paper,wing,tail,fold,clip},v,a,env);
      for(let n=1;n<=goal;n++) {
        const x=Math.round(run.x*n/(goal+1)*10)/10;
        gates.push({x,y:Math.round(atX(run.trace,x)*10)/10,r:.82-field*.065});
      }
    }
    return {i,mode,env,field,goal,gates,tolerance:1.9-field*.18};
  }
  function judge(m,run) {
    let stars=0, value=0, hits=[];
    if(m.mode==='land'){
      value=run.x;
      const delta=Math.abs(value-m.goal);
      stars=[1,.60,.25].filter(k=>delta<=m.tolerance*k).length;
    }else if(m.mode==='rings'){
      const offsets=m.gates.map(gate=>{
        const y=atX(run.trace,gate.x);
        return y==null?Infinity:Math.abs(y-gate.y)/gate.r;
      });
      hits=offsets.map(d=>d<=1);
      value=hits.filter(Boolean).length;
      stars=[1,.72,.4].filter(k=>Math.max(...offsets)<=k).length;
    }else{
      value=m.mode==='time'?run.time:run.x;
      stars=[1,1.1,1.23].filter(k=>value>=m.goal*k).length;
    }
    return {stars,value,hits};
  }
  return {standard,air,spec,fly,atX,gustAt,mission,judge};
});
