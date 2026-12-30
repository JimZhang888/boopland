/* Coordinates in toy units, y upwards. Each turn starts from the previous
   resting poses, so undo, a replay and a fresh visit follow the same path. */
const ToyPhysics = (() => {
  if(typeof planck==='undefined')return null; // The page loader owns retry.
  const {World, Vec2, Box, Circle, Polygon} = planck;
  const target = p => p.kind === "star" || p.kind === "wheel";
  const round = p => p.kind === "wheel" || p.kind === "ball";
  const fixed = p => p.kind === "rail" || p.kind === "house";
  const count = pieces => pieces.filter(target).length;
  const snap = n => Math.round(n * 1e6) / 1e6;
  const dt = 1 / 120;

  function turn(level, state, chosen, record = false, cut = null) {
    const world = World(Vec2(0,-20));
    const body = (x,y,a=0,dynamic=false) => world.createBody({
      position: Vec2(x,y), angle:a, type:dynamic?"dynamic":"static",
      linearDamping:0.05, angularDamping:0.14
    });
    function wall(x,y,w,h){
      body(x,y).createFixture(Box(w/2,h/2),{friction:.55});
    }
    wall(0,-.5,40,1);
    for (const x of [level.left-.5,level.right+.5]) wall(x,6,1,16);
    let hit = false;
    const pieces = state.filter(p=>p.id!==chosen).map(p=>{
      const b=body(p.x,p.y,p.a,!fixed(p));
      b.setUserData(p);
      if(round(p)) b.setAngularDamping(1.05);
      if(p.kind==="house"){
        const w=p.w/2,h=p.h/2;
        b.createFixture(Polygon([Vec2(-w,-h),Vec2(w,-h),Vec2(w,.08),Vec2(0,h),Vec2(-w,.08)]));
      }else{
        b.createFixture(round(p)?Circle(p.w/2):Box(p.w/2-.009,p.h/2-.009),{
          density:p.kind==="ball"?2.8:1, restitution:round(p) ? .12 : .035,
          friction:round(p) ? .32 : p.kind==="rail" ? .16 : .54
        });
      }
      return {p,b};
    });
    world.on("begin-contact",c=>{
      for(const f of [c.getFixtureA(),c.getFixtureB()]){
        const p=f.getBody().getUserData();
        if(p?.kind==="house")hit=p.id;
      }
    });
    const frames=[], captures=[];
    function read({p,b}) {
      const {x,y}=b.getPosition();
      return {...p,x:snap(x),y:snap(y),a:snap(b.getAngle())};
    }
    let still=0, i=0;
    for(;i<1440;i++){
      // An experimental cut happens immediately after the selected
      // recorded frame. Reuse the running world to retain momentum,
      // contacts, and the angular velocity of falling pieces.
      if(cut && i===cut.frame*2+1){
        const index=pieces.findIndex(({p})=>p.id===cut.id && p.kind==="tile");
        if(index>=0){
          world.destroyBody(pieces[index].b);
          pieces.splice(index,1);
          still=0;
        }
      }
      world.step(dt,12,6);
      let moving=false;
      for(let j=pieces.length-1;j>=0;j--){
        const item=pieces[j],{p,b}=item;
        if(fixed(p))continue;
        const {x,y}=b.getPosition();
        if(round(p)) b.setAngularDamping(b.getLinearVelocity().lengthSquared()<.15?6:1.05);
        if(target(p) && y<=p.h/2+.19 && level.mats.some(([l,r])=>x>=l && x<=r)){
          captures.push({...read(item),at:i*dt});
          world.destroyBody(b);
          pieces.splice(j,1);
          moving=true;
        }else if(b.getLinearVelocity().lengthSquared()>.0049 || Math.abs(b.getAngularVelocity())>.09) moving=true;
      }
      if(record && i%2===0)frames.push(pieces.map(read));
      still=moving?0:still+1;
      if(hit || still>=23)break;
    }
    const result=pieces.map(read);
    if(record)frames.push(result);
    return {state:result,frames,captures,time:i*dt,hit,win:!hit && count(result)===0};
  }
  return {turn,count,target,round,fixed};
})();
