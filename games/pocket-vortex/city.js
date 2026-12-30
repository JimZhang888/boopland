/* World coordinates are on the road plane. A sprite's anchor is its footprint. */
const City = (() => {
  const districts = [
    { x: [-540,0,540], y: [-540,0,540], towers: [[2,1]], limit: 65, floor:'#e9e3d5' },
    { x: [-1200,-580,0,580,1200], y: [-500,0,500], towers:[[0,1],[5,2]], limit: 60, floor:'#dde4df' },
    { x: [-860,-380,0,640,1210], y: [-1260,-650,0,550,1150], towers:[[1,1],[4,1],[3,4]], limit: 55, floor:'#ebdfd2' }
  ];
  const levels = [0,0,0,0, 1,1,2,2, 3,3,3,4, 4,5,5,6];
  const sizes = [26,24,21,30, 39,42,65,64, 96,94,103,131, 139,175,202,270];
  const radii = [18,27,40,57,78,108,146];
  const bites = [3,6,7,7,6,4];
  const icons = [0,4,7,9,12,14,15];
  const clamp = (x,a,b) => Math.min(b,Math.max(a,x));

  function build(id) {
    const map=districts[id], objects=[], blocks=[];
    const xs=[map.x[0]-415,...map.x,map.x.at(-1)+415];
    const ys=[map.y[0]-425,...map.y,map.y.at(-1)+425];
    const left=xs[0]+55, right=xs.at(-1)-55, top=ys[0]+60, bottom=ys.at(-1)-60;
    let seed=8646+id;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    function add(i,x,y,v=0) {
      objects.push({i,x,y,v,level:levels[i],size:sizes[i],angle:i<3?(random()-.5)*2.3:0,flip:v?v>0:random()>.5});
    }
    // Every approach offers a short first chain, then two forks along the curb.
    for(let n=0;n<4;n++) {
      const u=[1,0,-1,0][n], v=[0,1,0,-1][n];
      function arm(i,a,b) { add(i,u*a-v*b,v*a+u*b); }
      [44,80,114,150,188].forEach((d,j)=>arm((n+j)%3,d,[0,8,-7,3,0][j]));
      arm((n+1)%3,51,49); arm((n+2)%3,85,79);
      arm(4+n%2,175,59); arm(5-n%2,245,46); arm(4,256,-43);
      arm(4,310,23); arm(5,316,-48);
      arm(7,210,-102); arm(6,308,108);
      if ((n+id)%2===0) arm(3,220,0);
    }

    // Building plots and streets use the same geometry as the map and minimap.
    for(let c=0;c<xs.length-1;c++) for(let r=0;r<ys.length-1;r++) {
      const x=(xs[c]+xs[c+1])/2, y=(ys[r]+ys[r+1])/2;
      const w=xs[c+1]-xs[c]-166,h=ys[r+1]-ys[r]-166;
      blocks.push({x,y,w,h});
      const tower=map.towers.some(([a,b])=>a===c&&b===r);
      const inner=Math.abs(x)<350 && Math.abs(y)<350;
      const k=(c*3+r*5+id)%7;
      add(tower?15:inner?12:k%3===1?14:13,x,y+(tower?64:36));
      if(w>325&&!tower) add(8,x+Math.sign(x)*(w/2-42),y+84);
      if(!inner&&!tower) {
        add(k%2||w<310||h<310?8:12,x-w*.31,y-h*.30);
        add(k%2?6:7,x+w*.28,y-h*.26);
      }
    }
    for (const x of map.x) for (const y of map.y) {
      if (x===0&&y===0) continue;
      const n=map.y.indexOf(y)+map.x.indexOf(x);
      const sx=x>0?1:-1,sy=y>0?1:-1;
      add(n%2?7:6,x-sx*88,y-sy*86);
      add(n%2?6:7,x+sx*90,y+sy*88);
      add(5,x+sx*47,y+sy*100);
      add(4,x+sx*5,y+sy*105);
      add(4,x-sx*52,y-sy*26);
      add(5,x-sx*36,y+sy*56);
      if(n%3===id||id===2&&x*y===0) add(3,x+sx*49,y-sy*45);
      add(9+n%2,x+sx*33,y+sy*203);
      if(y!==0&&x!==0) add(11,x-sx*21,y-sy*211);
    }
    for(const [r,y] of map.y.entries()) {
      for(let j=0;j<=map.x.length;j++){
        const x=(xs[j]+xs[j+1])/2;
        if(!y&&Math.abs(x)<350) continue;
        const i=(r+j)%4;
        const v=id&&y!==0?(r%2?1:-1)*(40+id*16):0;
        add(i<2?9:i===2?10:11,x,y+(r%2?27:-26),v);
        if(y&&Math.abs(x)>350) {
          add(6,x-70,y+75);
          add(7,x+75,y+83);
          if(i===1) add(3,x,y+64);
        }
      }
    }
    return {map,objects,blocks,left,right,top,bottom};
  }

  const zoneGoal=[12,14,16];
  function fresh(id,timed) {
    return {...build(id),id,timed,x:0,y:0,level:0,portion:0,r:radii[0],age:0,score:0,
      anchor:null,cool:0,chain:0,streak:0,chainTime:0,boost:0,count:0,clocks:0,zones:[0,0,0,0]};
  }

  function eat(g,o) {
    o.gone=true;
    g.count++;
    if(o.i===15) g.clocks++;
    if(o.i===3) g.boost=4;
    g.chain++;
    g.streak=Math.max(g.streak,g.chain);
    g.chainTime=1.65;
    let bonus=0;
    if(g.timed){
      // Use the hole's position for every bite, including long-range pulls.
      const z=Number(g.x>=0)+2*Number(g.y>=0),goal=zoneGoal[g.id];
      if(g.zones[z]<goal&&++g.zones[z]===goal)bonus=500;
    }
    const points=bonus+(o.i===3?30:[10,20,40,70,115,190,350][o.level])*(1+Math.min(3,Math.floor(g.chain/8)));
    g.score+=points;
    if(g.level<6) {
      g.portion+=(o.i===3?1.4:Math.pow(.55,g.level-o.level))/bites[g.level];
      if(g.portion>=.99999){g.level++;g.portion=0}
      g.r=radii[g.level]+(g.level<6?g.portion*(radii[g.level+1]-radii[g.level]):0);
    }
    return points;
  }
  // Remember only the road position: eaten objects, growth and elapsed
  // time stay exactly where they were when the player came back.
  function portal(g){
    if(g.cool>0)return false;
    if(!g.anchor){
      g.anchor={x:g.x,y:g.y,left:6};
      return 'anchor';
    }
    g.x=g.anchor.x;g.y=g.anchor.y;
    g.anchor=null;g.cool=5;
    return 'recall';
  }
  function advance(g,dx,dy,dt,onEat) {
    g.cool=Math.max(0,g.cool-dt);
    if(g.anchor&&(g.anchor.left-=dt)<=0){g.anchor=null;g.cool=5;}
    g.age+=dt;
    g.chainTime=Math.max(0,g.chainTime-dt);
    if(!g.chainTime&&g.chain){
      g.chain=0;
      if(g.timed)for(let i=0;i<4;i++)if(g.zones[i]<zoneGoal[g.id])g.zones[i]=0;
    }
    g.boost=Math.max(0,g.boost-dt);
    const speed=116+g.r*2.05;
    g.x=clamp(g.x+dx*dt*speed,g.left,g.right);
    g.y=clamp(g.y+dy*dt*speed,g.top,g.bottom);
    for(const o of g.objects) {
      if(o.gone) continue;
      if(o.v) {
        o.x+=dt*o.v;
        if(o.x<g.left+45||o.x>g.right-45){o.v*=-1;o.flip=o.v>0}
      }
      if(o.level>g.level) continue;
      const reach=g.r*(g.boost?1.83:1)+Math.min(o.size*.13,10)+(g.level===0?16:0);
      if((o.x-g.x)**2+(o.y-g.y)**2<=reach*reach) onEat(o,eat(g,o));
    }
    if(g.timed?g.clocks===g.map.towers.length:g.count===g.objects.length) return 'win';
    if(g.timed&&g.age>=g.map.limit) return 'lost';
  }
  return {fresh,zoneGoal,districts,icons,clamp,advance,portal,radii};
})();
