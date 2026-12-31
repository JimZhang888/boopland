// X and Z follow the engine's columns and rows. Y is height above the bridge.
// This is a demand-rendered scene. Only rolls and changes of view need frames.
window.StoneScene = function (canvas, redraw) {
  'use strict';
  const T = window.THREE, E = RollingBlock;
  const options = {alpha:true,antialias:true,powerPreference:'low-power'};
  const context = T && (canvas.getContext('webgl2',options) || canvas.getContext('webgl',options));
  if (!context) {
    canvas.dataset.renderer = 'paper';
    return StoneArt(canvas,redraw);
  }
  canvas.dataset.renderer = 'webgl';
  const renderer = new T.WebGLRenderer({...options,canvas,context});
  const W = StoneWorkshop(T), scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1,1,1,-1,.1,100);
  const pi = Math.PI, vec = (x,y,z) => new T.Vector3(x,y,z);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const dirs = {up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
  const clamp = t => Math.min(1,Math.max(0,t));
  const smooth = t => t*t*(3-2*t);
  const extents = p => [p.o==='X'?2:1,p.o==='U'?2:1,p.o==='Y'?2:1];
  const center = p => {
    const [w,h,d] = extents(p);
    return vec(p.x+w/2,h/2,p.y+d/2);
  };
  const uprightBasis = p => new T.Quaternion().setFromEuler(new T.Euler(
    p.o==='Y'?pi/2:0,0,p.o==='X'?-pi/2:0
  ));
  // The puzzle only needs U/X/Y. Keep the full orientation for the painted
  // faces so that the grain and end carvings never snap back after landing.
  const bases=new WeakMap();
  const orient = p => bases.get(p) || uprightBasis(p);
  const turn = (dx,dz,t) => new T.Quaternion().setFromAxisAngle(vec(dz,0,-dx),t*pi/2);
  function connect(from,to,dir) {
    const [dx,dz]=dirs[dir];
    if(bases.has(to)&&!bases.has(from)){
      bases.set(from,turn(dx,dz,-1).multiply(orient(to)));
    }
    if(!bases.has(from))bases.set(from,uprightBasis(from));
    if(!bases.has(to))bases.set(to,turn(dx,dz,1).multiply(orient(from)).normalize());
  }
  function put(parent,obj,x=0,y=0,z=0) {
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  const group = parent => put(parent,new T.Group());
  const terrain = group(scene), signs = group(scene), effects = group(scene);
  put(scene,new T.DirectionalLight(0xfff5e5,2.03),-4,8,4.5);
  scene.add(new T.HemisphereLight(0xfffdf5,0xffe2bf,1.52));
  put(scene,new T.DirectionalLight(0xe5f3ff,.46),4,5,-4);

  const tile = W.body(false), stone = W.body(true);
  const block = group(scene);
  put(block,new T.Mesh(stone.geo,stone.mat));
  const face = put(block,W.decal('face',.94,1.22));
  face.material = face.material.clone();
  const tileShadow = W.shade(), rockShadow = tileShadow.clone();
  const shadow = put(scene,new T.Mesh(W.plane,rockShadow));
  shadow.rotation.x = -pi/2;
  const count = ls => Math.max(...ls.map(l=>l.rows.length*l.rows[0].length));
  const capacity = count(RollingBlockLevels.concat(RollingBlockLevels.daily));
  const floor = put(scene,new T.InstancedMesh(tile.geo,tile.mat,capacity));
  const shade = put(scene,new T.InstancedMesh(W.plane,tileShadow,capacity));
  floor.frustumCulled=shade.frustumCulled=false;
  const transform = new T.Object3D();
  const surfaces = new Map();
  function solid(geo,color) {
    if(!surfaces.has(color))surfaces.set(color,new T.MeshLambertMaterial({color}));
    return new T.Mesh(geo,surfaces.get(color));
  }
  const ring = new T.TorusGeometry(.39,.052,10,48);
  const plate = new T.CylinderGeometry(.39,.4,.095,40);
  const button = W.carvedBox(.73,.115,.73,.048);
  const diamond = new T.OctahedronGeometry(.31);
  const rim = new T.CylinderGeometry(.452,.46,.062,48);
  const beam = W.carvedBox(.042,.04,.14,.019);
  const bolt = new T.SphereGeometry(.05,10,8);
  function hoop(parent,color,y,scale=1) {
    const m=put(parent,solid(ring,color),0,y);
    m.rotation.x=-pi/2; m.scale.setScalar(scale);
  }
  function exit(x,z) {
    const g = put(terrain,new T.Group(),x,0,z);
    put(g,solid(rim,0x96542d),0,.02);
    hoop(g,0xf7af3e,.072);
    hoop(g,0xffe79a,.069,.87);
    const marks = ['gate','locked','star'].map(key=>put(g,W.decal(key,.69),0,.061));
    for(let i=0;i<4;i++) {
      const a = pi*(.25+i*.5);
      const m = put(g,solid(beam,0xd69438),.52*Math.sin(a),.022,.52*Math.cos(a));
      m.rotation.y=a;
    }
    return marks;
  }
  function portal(x,z) {
    const g = put(terrain,new T.Group(),x,0,z);
    put(g,solid(plate,0x66457f),0,.012);
    hoop(g,0xa278bf,.065); hoop(g,0xe6c4f8,.062,.69);
    hoop(g,0xbc93d6,.062,.37);
    for(const k of [-1,1])put(g,solid(bolt,0xffdb76),k*.39,.116);
  }
  function switchPad(sw) {
    const g = put(terrain,new T.Group(),sw.x+.5,0,sw.y+.5);
    const geo=sw.hard?button:plate;
    put(g,solid(geo,0x5e633e),0,.032);
    const cap=put(g,solid(geo,[0,0xb4d890,0x89cce3,0xf9cf65][sw.mask]),0,.105);
    cap.scale.set(.91,1,.91);
    put(g,W.decal('mark'+['','A','B','AB'][sw.mask],.69),0,.166);
    return g;
  }

  let level, tiles, gates, switches, gems, phaseTiles;
  let width=0,height=0,unit=1,overhead=0,viewTween=null,viewFrame=0;
  const ghost = new T.MeshLambertMaterial({color:0x95c477,transparent:true,opacity:.36,depthWrite:false});

  function build(l) {
    level=l; tiles=[]; phaseTiles=[]; terrain.clear();
    gates=exit(l.goal[0]+.5,l.goal[1]+.5);
    for(const [x,y] of l.portals||[])portal(x+.5,y+.5);
    switches=l.switches.map(switchPad);
    gems=(l.gems||[]).map(([x,y])=>{
      const g = put(terrain,solid(diamond,0xf46945),x+.5,.345,y+.5);
      g.scale.y=1.27; g.rotation.y=.32; return g;
    });
    put(terrain,W.decal('start',.6),l.start[0]+.5,.009,l.start[1]+.5);
    l.rows.forEach((row,y)=>[...row].forEach((t,x)=>{
      if(t==='.'||t===' ')return;
      const tide='12'.includes(t), bridge='ab'.includes(t), thin=t==='~';
      const color = thin ? 0xffab86 : tide ? 0xa3e8ff : bridge ? 0xc7f2bd :
        [0xfffffc,0xfff9ec,0xfaf5eb,0xfffdfe][(x*13+y*7+x*y)%4];
      const cell={x,y,t,tide,bridge,thin,color:new T.Color(color),lift:1};
      tiles.push(cell);
      if(thin)cell.cross=put(terrain,W.decal('thin'),x+.5,.012,y+.5);
      if(tide||bridge) {
        cell.label=put(terrain,W.decal('mark'+t),x+.5,.01,y+.5);
        cell.outline=put(terrain,W.decal(tide?'ghostTide':'ghost'),x+.5,.005,y+.5);
        phaseTiles.push(cell);
      }
    }));
    layout();
  }

  function supported(cell,p) {
    // Show the next tide at free squares and the current one under the stone.
    const taken = cell.tide && E.footprint(p).some(([x,y])=>x===cell.x&&y===cell.y);
    return E.supported(level,{x:cell.x,y:cell.y,o:'U'},cell.tide&&!taken?p.mask^4:p.mask);
  }
  let floorKey='';
  function updateTerrain(before,after,t) {
    for(const cell of phaseTiles) {
      const a=+supported(cell,before), b=+supported(cell,after);
      cell.lift=a+(b-a)*t;
      cell.outline.visible=cell.lift<.32;
      cell.label.position.y=.012;
    }
    const broken=after.reason==='fragile'&&t>.55 ? after : before.reason==='fragile'&&t<.45 ? before : null;
    const key = level.id+'/'+phaseTiles.map(c=>c.lift).join(',')+'/'+(broken?E.key(broken):'');
    if(key!==floorKey) {
      let i=0;
      for(const cell of tiles) {
        const {x,y,lift,thin}=cell;
        const crack=broken&&x===broken.x&&y===broken.y;
        if(thin)cell.cross.visible=!crack;
        if(lift<.03||crack)continue;
        const h=(thin ? .51 : 1)*lift;
        transform.rotation.set(0,((x*3+y*7)%4)*pi/2,0);
        transform.scale.set(1,h,1);
        transform.position.set(x+.5,-.235*h-.48*(1-lift),y+.5);
        transform.updateMatrix();
        floor.setMatrixAt(i,transform.matrix); floor.setColorAt(i,cell.color);
        transform.position.set(x+.59,-.527,y+.47);
        transform.rotation.set(-pi/2,0,0);
        transform.scale.setScalar(1.61*lift);
        transform.updateMatrix();shade.setMatrixAt(i,transform.matrix);i++;
      }
      floor.count=shade.count=i;
      floor.instanceMatrix.needsUpdate=shade.instanceMatrix.needsUpdate=true;
      if(floor.instanceColor)floor.instanceColor.needsUpdate=true;
      floorKey=key;
    }
    const pressed = p => E.activeSwitches(level,p);
    const a=pressed(before), b=pressed(after);
    switches.forEach((pad,i)=>{
      const sw=level.switches[i];
      pad.position.y=-.124*((1-t)*a.includes(sw)+t*b.includes(sw));
    });
    gems.forEach((gem,i)=>{
      const bit=8<<i, scale=1-((1-t)*!!(before.mask&bit)+t*!!(after.mask&bit));
      gem.visible=scale>0;
      gem.scale.set(scale,1.27*scale,scale);
      gem.position.y=.345+(1-scale)*.56;
    });
    const p=t>.5?after:before;
    const gate=p.status==='won'?2:E.gems(level,p.mask).length?1:0;
    gates.forEach((m,i)=>m.visible=i===gate);
  }

  function layout() {
    if (!width||!height||!tiles)return;
    const yaw=.34*(1-overhead), pitch=.91+(.5*pi-.91)*overhead;
    const right=vec(Math.cos(yaw),0,-Math.sin(yaw));
    const eye=vec(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    const up=eye.clone().cross(right);
    let left=Infinity,top=-Infinity,bottom=Infinity,end=-Infinity;
    for(const {x,y} of tiles) {
      const v=vec(x+.5,0,y+.5), a=v.dot(right), b=v.dot(up);
      left=Math.min(left,a); end=Math.max(end,a);
      top=Math.max(top,b);bottom=Math.min(bottom,b);
    }
    // Reserve room for a standing stone on the furthest tile, even mid-roll.
    const dw=(right.x-right.z)*.5, dh=(-up.x-up.z)*.5;
    left-=dw+.19;end+=dw+.19;top+=dh+up.y*2.16+.11;bottom-=dh+up.y*.55+.18;
    unit=Math.min((width-6)/(end-left),(height-6)/(top-bottom),155);
    unit=Math.max(.1,unit);
    // Centre the surface without clipping a standing stone on the back row.
    const spare=height/(2*unit)-(top-bottom)/2;
    const headroom=Math.min(.57*up.y,spare+.12*up.y+.07);
    const target = right.multiplyScalar((left+end)/2).addScaledVector(up,(top+bottom)/2-headroom);
    camera.left=-(camera.right=width/(2*unit)); camera.bottom=-(camera.top=height/(2*unit));
    camera.position.copy(target).addScaledVector(eye,35);
    camera.up.copy(up);camera.lookAt(target);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function resize() {
    const r=canvas.getBoundingClientRect();
    if(!r.width||!r.height)return false;
    const ratio=Math.min(Math.max(1.5,devicePixelRatio||1),2,Math.sqrt(1700000/(r.width*r.height)));
    if(width!==r.width||height!==r.height||renderer.getPixelRatio()!==ratio){
      width=r.width;height=r.height;
      renderer.setDrawingBufferSize(Math.round(width),Math.round(height),ratio);
      layout();
    }
    return true;
  }
  function view(top) {
    cancelAnimationFrame(viewFrame);
    viewTween={from:overhead,to:+top,time:performance.now()};
    function tick(){
      const {from,to,time}=viewTween;
      const t=motion.matches||document.hidden?1:clamp((performance.now()-time)/360);
      overhead=from+(to-from)*smooth(t);
      layout();redraw();
      if(t<1)viewFrame=requestAnimationFrame(tick);
    }
    tick();
  }
  const ray = new T.Raycaster();
  function cast(x,y) {
    ray.setFromCamera({x:2*x/width-1,y:1-2*y/height},camera);
    return ray.ray;
  }
  function cell(x,y) {
    const point=cast(x,y).intersectPlane(new T.Plane(vec(0,1,0),0),vec());
    return point?[Math.floor(point.x),Math.floor(point.z)]:[-1,-1];
  }
  function onStone(p,x,y) {
    const [w,h,d]=extents(p);
    const bounds=new T.Box3(vec(p.x+.04,0,p.y+.04),vec(p.x+w-.04,h-.04,p.y+d-.04));
    return cast(x,y).intersectsBox(bounds);
  }
  function project(x,z,h=0) {
    const v=vec(x,h,z).project(camera);
    return [(1+v.x)*width/2,(1-v.y)*height/2];
  }

  const hits=[];
  function badgeAt(x,y) {
    return hits.find(h=>Math.hypot(x-h.x,y-h.y)<h.r)?.dir;
  }
  function badge(key,x,z,diameter,dir) {
    const signpost=put(signs,W.decal(key,1,1,true),x,.12,z);
    signpost.quaternion.copy(camera.quaternion);
    const size=Math.max(14/unit,diameter);
    signpost.scale.set(size,size,1);
    if(!dir)return;
    const [dx,dz]=dirs[dir], [a,b]=project(x,z,.12), [u,v]=project(x+dx,z+dz,.12);
    signpost.rotateZ(Math.atan2(b-v,u-a));
    hits.push({x:a,y:b,r:size*unit*.57,dir});
  }

  const threadMaterial = new T.LineDashedMaterial({
    color:0x805198, dashSize:.11,gapSize:.07,depthTest:false,transparent:true
  });
  const thread = new T.Line(new T.BufferGeometry(),threadMaterial);
  function indicate(p,d,full,hint,number) {
    const landing=E.roll(p,d), next=E.step(level,p,d), bad=next.status==='failed';
    const cells=E.footprint(landing).filter(([x,y])=>![' ','.'].includes(E.tile(level,x,y)));
    if(!cells.length||(!full&&bad))return;
    const [dx,dz]=dirs[d];
    if(full) {
      for(const [x,y] of cells) {
        const outline=W.decal(bad?'edgeBad':hint?'edgeHint':'edgeSafe',1,1,true);
        put(signs,outline,x+.5,.018,y+.5);
      }
      if(!bad){
        const shape=put(signs,new T.Mesh(stone.geo,ghost));
        shape.position.copy(center(next)); shape.quaternion.copy(orient(next));
        shape.renderOrder=5;
        if(landing.x!==next.x||landing.y!==next.y) {
          thread.geometry.dispose();
          thread.geometry=new T.BufferGeometry().setFromPoints([center(landing),center(next)].map(v=>v.setY(.21)));
          thread.computeLineDistances(); thread.renderOrder=6;signs.add(thread);
        }
      }
    }
    if(number&&!bad) {
      const c=center(next);badge(String(number),c.x,c.z,.48);
      return;
    }
    const [x,z]=dx+dz<0?cells[0]:cells.at(-1);
    const special=E.tile(level,x,z)!=='#'||level.switches.some(sw=>sw.x===x&&sw.y===z)||
      [...(level.portals||[]),...E.gems(level,p.mask),level.goal].some(([a,b])=>a===x&&b===z);
    if(!full&&special)return;
    const start=x===level.start[0]&&z===level.start[1];
    const offset = special ? .28 : start ? 0 : .12;
    badge(bad?'bad':hint?'hint':'arrow',x+.5+dx*offset,z+.5+dz*offset,full ? .45 : .34,d);
  }
  function showMoves(p,preview,hint,corner) {
    if(corner){
      indicate(p,corner.first,true,true,1);
      if(corner.via.status==='playing')indicate(corner.via,corner.second,true,false,2);
      return;
    }
    const active=preview&&preview!=='block'?preview:hint;
    for(const d of E.DIRECTIONS)if(d!==active)indicate(p,d,preview==='block',false);
    if(active)indicate(p,active,true,hint===active);
  }

  // The long axis is always local Y. Rotate both the centre and local basis
  // through a quarter-turn around the bottom edge in the direction of travel.
  const faceUp = new T.Quaternion().setFromAxisAngle(vec(1,0,0),-pi/2);
  function roll(p,d,t) {
    const [dx,dz]=dirs[d]||[0,0], [w,,depth]=extents(p);
    const pivot=center(p).setY(0).add(vec(dx*w/2,0,dz*depth/2));
    const q=turn(dx,dz,t);
    block.position.copy(center(p)).sub(pivot).applyQuaternion(q).add(pivot);
    block.quaternion.copy(orient(p)).premultiply(q);
    block.scale.setScalar(1);
    face.quaternion.copy(orient(p)).invert();
    face.scale.y=p.o==='U'?1.28:.91;
    if(p.o==='U')face.position.set(0,.08,.472).applyQuaternion(face.quaternion);
    else {
      face.position.set(0,.472,0).applyQuaternion(face.quaternion);
      face.quaternion.multiply(faceUp);
    }
    face.material.opacity=(1-smooth(clamp(t*2.6)))*(p.o==='U'?1-overhead:1);
    face.visible=face.material.opacity>.02;
  }
  function contact(scale) {
    const {x,y,z}=block.position;
    shadow.position.set(x+.11*y,.018,z-.074*y);
    const axis=vec(0,1,0).applyQuaternion(block.quaternion);
    shadow.scale.set(1.55*(.99+Math.abs(axis.x)),1.55*(.99+Math.abs(axis.z)),1);
    rockShadow.opacity=scale*(.32-.05*y);
  }
  const particles=Array.from({length:10},(_,i)=>put(effects,solid(diamond,i%2?0xfac158:0xffdf8a)));
  function burst(p,t,win) {
    const c=center(p);
    effects.visible=true;
    particles.forEach((m,i)=>{
      const a=2*pi*i/particles.length, r=(win ? .48 : .42)+t*(win ? .84 : .36);
      m.position.set(c.x+r*Math.cos(a),.09+Math.sin(pi*t)*(win ? .8 : .14)*(1+i%3*.17),c.z+r*Math.sin(a));
      m.rotation.y=t*4+i;
      m.scale.setScalar((win ? .46 : .19)*(1-t));
    });
  }
  function pulse(p,t) {
    const circle = put(signs,solid(ring,0xbb85ce),p.x+.5,.1+.7*t,p.y+.5);
    circle.rotation.x=-pi/2;circle.scale.set(1+t*.65,1+t*.65,1-t*.8);
  }
  function draw(l,p,preview,hint,anim,corner) {
    if(!resize()||context.isContextLost())return;
    if(level!==l)build(l);
    effects.visible=false;signs.clear();hits.length=0;
    block.visible=shadow.visible=true;
    const from=anim?.from||p, dest=anim?.reverse?anim.to:p;
    if(anim)connect(from,dest,anim.dir);
    else if(!bases.has(p))bases.set(p,uprightBasis(p));
    const end=dest.status!=='playing';
    const landing=anim?E.roll(from,anim.dir):p;
    const warp=landing.x!==dest.x||landing.y!==dest.y;
    const u=anim?(anim.reverse?1-anim.u:anim.u):1;
    const cut=end||warp ? .54 : .78;
    const progress=clamp(u/cut);
    const settle=clamp((u-cut)/(1-cut));
    updateTerrain(from,dest,smooth(clamp((u-cut+.14)/.28)));
    if(anim&&progress<1) {
      // Accelerate off the support, then let gravity carry the last few degrees.
      roll(from,anim.dir,progress*progress*(2-progress));
      contact(1);
    } else {
      const pos=warp&&settle<.5?landing:dest;
      roll(pos,null,0);
      if(dest.status==='failed') {
        const [dx,dz]=dirs[anim?.dir]||[0,0];
        block.position.y-=settle*settle*3;
        block.rotateOnWorldAxis(vec(dz,0,-dx),settle*.85);
        block.scale.setScalar(1-settle*settle);
        block.visible=settle<1;shadow.visible=false;
        if(settle>.25) {
          const c=center(dest);
          badge('bad',Math.max(.42,Math.min(l.rows[0].length-.42,c.x)),
            Math.max(.42,Math.min(l.rows.length-.42,c.z)),.58);
        }
      } else if(dest.status==='won') {
        const size=1-smooth(settle);
        block.visible=shadow.visible=settle<1;
        block.scale.set(size*size,size,size*size); block.position.y=size;
        contact(size);
        if(settle<1)burst(dest,settle,true);
      } else if(warp&&settle<1) {
        const scale=Math.abs(2*settle-1);
        block.scale.setScalar(scale); block.position.y=scale;
        pulse(landing,settle);pulse(dest,settle);contact(scale);
      } else {
        contact(1);
        if(anim&&settle<1) {
          face.material.opacity*=settle;
          burst(dest,settle,false);
        }
        if(!anim)showMoves(p,preview,hint,corner);
      }
    }
    renderer.render(scene,camera);
  }
  canvas.addEventListener('webglcontextrestored',()=>{floorKey='';redraw();});
  let book;
  function demo() {
    if(!book)book=StoneArt(canvas,()=>book.demo());
    book.demo();
  }
  return {draw,view,cell,project,onStone,badgeAt,demo};
};
