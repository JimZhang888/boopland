/* Points on the icing are also the boundary used by the area calculation. */
const Pastry = (() => {
  const tau = 2 * Math.PI;
  const dot = (p, n) => p.x*n.x + p.y*n.y;
  function measure(poly) {
    let s=0, x=0, y=0;
    for(let i=0; i<poly.length; i++){
      const a=poly[i], b=poly[(i+1)%poly.length];
      const k=a.x*b.y-b.x*a.y;
      s+=k; x+=(a.x+b.x)*k; y+=(a.y+b.y)*k;
    }
    return {area:Math.abs(s/2), x:x/(3*s), y:y/(3*s)};
  }

  // Half-plane clipping. Opposite runs on the cut cancel in the signed area,
  // even when the same line crosses several lobes of a concave outline.
  function clip(poly,n,d,sign) {
    const out=[];
    let a=poly.at(-1), u=sign*(dot(a,n)-d);
    for(const b of poly){
      const v=sign*(dot(b,n)-d);
      if((u>=0)!==(v>=0)){
        const t=u/(u-v);
        out.push({x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t});
      }
      if(v>=0)out.push(b);
      a=b;u=v;
    }
    return out;
  }
  function cut(cake,n,d){
    const parts=[-1,1].map(sign=>{
      const points=clip(cake.points,n,d,sign);
      return {points, sign, ...measure(points)};
    });
    const total=parts[0].area+parts[1].area;
    const share=Math.round(1000*parts[0].area/total);
    const error=Math.abs(Math.min(share,1000-share)-cake.goal*10);
    const hits=cake.sweets.filter(p=>Math.abs(dot(p,n)-d)<=p.r);
    const stars=hits.length || error>cake.limit*10 ? 0 : error<=10 ? 3 : error<=30 ? 2 : 1;
    return {parts, n,d, share,error,hits,stars};
  }
  function rng(seed){
    return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  }
  function spline(coords){
    const out=[], count=coords.length/2;
    for(let i=0;i<count;i++){
      for(let j=0;j<16;j++){
        const t=j/16;
        const value=k=>{
          const [a,b,c,d]=[-1,0,1,2].map(h=>coords[2*((i+h+count)%count)+k]);
          return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
        };
        out.push({x:value(0),y:value(1)});
      }
    }
    return out;
  }
  function petal(count=0,depth=0,ratio=1,skew=0){
    return Array.from({length:240},(_,i)=>{
      const a=i*tau/240, r=100-depth*(1-Math.cos(count*(a+Math.PI/2)));
      return {x:r*Math.cos(a)*(1+skew*Math.sin(a)),y:r*Math.sin(a)*ratio};
    });
  }
  // Each recipe has its own silhouette, glaze, orientation and order.
  const recipes=[
    [petal(),0],
    [petal(0,0,.74),1,-.18],
    [[-88,-66,-63,-84,64,-84,88,-65,88,64,66,84,-63,84,-88,65],2,.08],
    [petal(6,8),3,.24,50,1],
    [[0,-62,38,-88,80,-78,98,-40,87,5,43,57,0,91,-46,55,-90,2,-97,-42,-80,-78,-39,-88],0,-.12],
    [[-86,-54,-52,-87,8,-96,66,-85,90,-55,83,-22,45,35,0,94,-41,40,-83,-21],4,.04,40],
    [[-90,-50,-44,-74,-4,-73,33,-93,78,-65,72,-27,94,6,68,54,22,55,-8,84,-55,69,-65,32,-99,3],5],
    [[-88,-68,-65,-92,-22,-77,8,-79,63,-92,90,-57,77,-12,92,45,62,76,-4,91,-73,68,-92,26,-78,-23],1,.22,50,1],
    [[-85,7,-56,-36,-36,-85,0,-98,35,-82,43,-42,86,7,88,54,55,85,-12,92,-70,75],3,-.37],
    [[-105,0,-93,-37,-65,-54,-46,-53,-21,-86,23,-92,57,-68,65,-36,97,-20,107,22,83,52,23,59,-57,61,-91,45],2,.08],
    [petal(5,15,.97,.1),0,-.35,40,1],
    [[-94,66,-83,18,-44,-67,-11,-94,32,-86,80,-51,97,-19,85,12,34,51,-50,82],4,.04,40],
    [petal(9,5),5,0,50,1],
    [[-85,-81,-40,-93,-9,-62,33,-88,78,-79,88,-39,53,-3,86,38,77,77,44,89,-1,61,-39,91,-81,78,-92,44,-63,4,-91,-39],1,.18,50,2],
    [[-101,-18,-68,-71,-1,-86,64,-66,96,-26,89,14,48,36,13,76,-30,83,-80,51],0,-.3,50,2],
    [[-75,-68,-2,-85,58,-74,92,-33,78,17,36,68,2,92,-48,67,-82,21,-96,-29],2,.4,50,2],
    [[-88,-12,-73,-45,-39,-50,-43,-88,-14,-103,19,-99,48,-79,39,-47,82,-30,95,21,72,68,14,83,-55,76,-89,38],4,-.3,50,3],
    [petal(4,13,1,-.21),3,.6,50,3],
    [[-95,-16,-78,-66,-43,-80,8,-71,48,-43,64,-4,103,19,85,52,47,78,1,84,-40,48,-78,29],5,.12,40],
    [[-94,-59,-66,-90,6,-98,74,-82,96,-54,88,-21,62,-9,63,65,46,80,-54,80,-69,62,-67,-9,-91,-25],0,.16,35],
    [[-82,-38,-50,-80,3,-99,60,-74,87,-21,65,39,7,92,-18,87,-79,30],1,-.14,30],
    [petal(7,12,.92,.12),4,.3,25],
    [[-93,-64,-66,-91,-27,-72,4,-37,40,-75,81,-83,95,-41,75,-2,90,31,62,74,20,68,-7,42,-32,81,-72,79,-93,46,-75,-5],2,.08,40],
    [[-88,-60,-14,-96,68,-75,98,-23,88,26,41,18,14,36,9,85,-33,94,-74,61,-98,0],3,-.1,30],
    [[-99,42,-70,-4,-33,-72,6,-94,43,-67,74,-8,93,44,57,72,-4,82,-68,73],5,-.44,35,1],
    [petal(3,14,1,.1),1,.54,25,2],
    [[-97,-12,-77,-62,-33,-75,3,-54,17,-90,53,-96,85,-58,70,-21,93,25,60,70,0,85,-63,64],0,-.39,40,2],
    [[-80,-50,-48,-87,-4,-86,36,-66,51,-25,97,0,93,54,62,83,7,84,-21,43,-67,42,-93,8],3,.16,50,3],
    [[-95,18,-71,-36,-23,-67,9,-101,47,-89,55,-42,91,9,73,51,44,57,41,91,-2,95,-46,74,-74,59],4,.32,30,2],
    [[-88,-74,-44,-67,4,-29,62,-81,88,-45,65,33,49,75,-4,92,-64,77,-86,32],2,-.12,20,2],
    [petal(8,10,.78,-.29),5,.53,35,3],
    [[-95,-40,-62,-91,-26,-87,2,-55,40,-68,95,-21,79,8,53,28,53,78,21,95,-12,71,-47,83,-80,50,-64,2],0,-.31,40,3],
    [[-81,-80,-53,-97,-23,-76,-11,-27,36,-88,66,-93,85,-60,52,0,82,37,56,81,7,94,-57,72,-88,23,-64,-12],1,.04,50,3],
    [[-90,-51,-42,-58,-25,-93,1,-99,39,-70,45,-19,81,-26,98,11,75,54,9,75,-21,99,-52,78,-58,42,-98,7],4,.21,25,3],
    [[-101,-12,-55,-33,-39,-77,-2,-102,26,-78,36,-43,89,-30,98,6,73,42,51,76,8,88,-20,60,-77,68,-77,22],3,-.12,30,3],
    [[-100,-4,-63,-34,-52,-89,-7,-58,34,-94,51,-39,102,-17,62,23,67,82,9,65,-35,97,-51,45,-91,42,-74,15],5,.27,35,4]
  ];
  function make(index,spin=0,goal,limit){
    const [form,flavor,angle=0,target=50,count=0]=recipes[index];
    const raw=typeof form[0]==='number'?spline(form):form;
    const scale=207/Math.max(...raw.map(p=>Math.hypot(p.x,p.y)));
    const a=angle+spin, c=Math.cos(a), s=Math.sin(a);
    const points=raw.map(({x,y},i)=>{
      const t=tau*i/raw.length;
      const k=scale*(1+.003*Math.sin(11*t)+.002*Math.sin(19*t)+.0015*Math.sin(31*t));
      return {x:k*(c*x-s*y),y:k*(s*x+c*y)};
    });
    const rand=rng(803+index*413);
    const sweets=[];
    for(let j=0;j<count;j++){
      let theta=(index===3?1.32:index===7?4.45:1.7+index*2.4)+spin+j*tau/count;
      const r=(j===0?52:86)+rand()*19;
      for(let k=0;k<60;k++,theta+=.105){
        const x=r*Math.cos(theta),y=r*Math.sin(theta);
        if(points.some(p=>Math.hypot(p.x-x,p.y-y)<40) ||
          sweets.some(p=>Math.hypot(p.x-x,p.y-y)<74))continue;
        sweets.push({x,y,r:31});break;
      }
    }
    return {index,flavor,points,sweets,goal:goal??target,limit:limit??[12,10,9,8,8,8][index]??(index<12?7:index<24?6:5)};
  }
  function aim(p,q){
    const dx=q.x-p.x,dy=q.y-p.y,length=Math.hypot(dx,dy);
    if(length<48)return null;
    const n={x:-dy/length,y:dx/length};
    return {n,d:dot(p,n),length};
  }
  return {aim,rng,cut,make,measure,count:recipes.length,dot};
})();
