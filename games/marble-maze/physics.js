// One unit is a passage width. Wall segments have rounded ends.
const Maze = (() => {
  const radius = .247, halfWall = .066, step = 1 / 120;
  const point = (id,n) => ({ x:id%n+.5, y:Math.floor(id/n)+.5 });
  function layout(m) {
    const walls=[], n=m.n;
    // Merge straight runs so that sliding along a wall has no seams.
    for (let axis=0; axis<2; axis++) {
      for (let row=0; row<=n; row++) {
        let from=-1;
        for (let i=0; i<=n; i++) {
          const id=axis ? i*n+row-1 : (row-1)*n+i;
          const solid=i<n && (!row || row===n || !(m.paths[id] & (axis ? 1 : 2)));
          if (solid && from<0) from=i;
          if (!solid && from>=0) {
            walls.push(axis ? [row,from,row,i] : [from,row,i,row]);
            from=-1;
          }
        }
      }
    }
    for (const [k,a,b] of m.keys) {
      const {x,y}=point(Math.max(a,b),n);
      walls.push(Math.abs(a-b)===1 ? [x-.5,y-.5,x-.5,y+.5,k] : [x-.5,y-.5,x+.5,y-.5,k]);
    }
    return walls;
  }
  function create(m, emit=()=>{}) {
    const at=id=>point(id,m.n);
    const ball={...at(m.start),vx:0,vy:0,roll:0};
    const run={ball,m,checkpoint:m.start,walls:layout(m),open:new Set(),found:new Set(),
      done:false,fall:0,time:0,hit:0,started:false,step:advance,armed:false,air:0,cool:0,hop};
    const items=[...m.stars,...m.pits,...m.keys.map(k=>k[0]),m.end].map(id=>({id,...at(id)}));
    function stop(id) { Object.assign(ball,at(id),{vx:0,vy:0}); }
    function hop(){
      if(run.done||run.fall||run.cool>0)return false;
      run.armed=!run.armed;
      return true;
    }
    function advance(ax,ay) {
      if (run.done) return;
      const amount=Math.hypot(ax,ay);
      if (amount>0) run.started=true;
      if (!run.started) return;
      run.time+=step;
      run.cool=Math.max(0,run.cool-step);
      run.air=Math.max(0,run.air-step);
      if (run.fall>0) {
        run.fall=Math.max(0,run.fall-step);
        if (!run.fall) {stop(run.checkpoint); emit('back',run.checkpoint);}
        return;
      }
      if(run.armed&&amount>.12){
        run.armed=false;run.air=.29;run.cool=1.15;
        ball.vx=ax*5.85/amount;ball.vy=ay*5.85/amount;
        emit('hop',{x:ball.x,y:ball.y});
      }
      // Gravity acts along the normal during a hop. The horizontal launch
      // velocity persists without tilt, but the board walls still deflect it.
      const drag=run.air?1:Math.exp(-(amount>0 ? 4 : 24)*step);
      const accel=run.air?0:(m.n<5 ? 17 : 20.8)*step;
      ball.vx=ball.vx*drag+ax*accel;
      ball.vy=ball.vy*drag+ay*accel;
      if (!amount && Math.hypot(ball.vx,ball.vy)<.038) ball.vx=ball.vy=0;
      const ox=ball.x, oy=ball.y;
      ball.x+=ball.vx*step;
      ball.y+=ball.vy*step;
      const reach=radius+halfWall;
      for (let pass=0;pass<2;pass++) {
        for (const wall of run.walls) {
          const [x,y,x2,y2,key]=wall;
          if (key!==undefined && run.open.has(key)) continue;
          const dx=ball.x-Math.min(x2,Math.max(x,ball.x)), dy=ball.y-Math.min(y2,Math.max(y,ball.y));
          if (dx*dx+dy*dy>=reach*reach) continue;
          const d=Math.hypot(dx,dy), nx=dx/d, ny=dy/d;
          ball.x+=nx*(reach-d); ball.y+=ny*(reach-d);
          const v=ball.vx*nx+ball.vy*ny;
          if (v<0) {
            const impulse=-v*(v<-1 ? 1.19 : 1);
            ball.vx+=nx*impulse; ball.vy+=ny*impulse;
            if (v<-2 && run.time-run.hit>.095) {
              run.hit=run.time;
              emit('bump',{x:ball.x-nx*radius,y:ball.y-ny*radius});
            }
          }
        }
      }
      ball.roll+=((ball.x-ox)+.73*(ball.y-oy))/radius;
      for (const {x,y,id} of items) {
        const d=Math.hypot(x-ball.x,y-ball.y);
        if (d>.445 || (run.air>0&&!m.stars.includes(id))) continue;
        if (id===m.end) {
          if (d<.347) {run.done=true;stop(id);emit('win',id);}
        } else if (m.pits.includes(id)) {
          if (d<.29) {run.armed=false;run.fall=.44;stop(id);emit('fall',id);}
        } else if (m.stars.includes(id)) {
          if (!run.found.has(id)) {run.found.add(id);run.checkpoint=id;emit('star',id);}
        } else if (!run.open.has(id) && d<.39) {
          run.open.add(id); run.checkpoint=id; emit('key',id);
        }
      }
    }
    return run;
  }
  return {create,point,radius,halfWall,step};
})();