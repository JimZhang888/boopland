/* The simulation uses bed coordinates throughout. All seams and the hit
   contour are sampled from the same sheet, including between control points. */
const Quilt = (() => {
  'use strict';
  const N = 12, stride = N + 1, count = stride ** 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const angle = d => d * Math.PI / 180;
  const local = (c, x, y) => ({
    x: c.x + (x * Math.cos(c.a) - y * Math.sin(c.a)) * c.s,
    y: c.y + (y * Math.cos(c.a) + x * Math.sin(c.a)) * c.s
  });

  // Head centre, body direction from vertical, scale, coat. Corners run
  // clockwise from the top left. The next four numbers bow the four hems.
  const nights = [
    [[[200,242,-6,1.55,0],[442,259,8,1.41,1]],
      [74,249,551,510,566,650,67,639], [-32,-8,-5,-9], 1.40, 0],
    [[[184,227,-14,1.39,2],[451,266,12,1.57,0]],
      [135,450,542,416,573,602,95,630], [7,15,9,-3], 1.48, 1],
    [[[151,237,-6,1.11,3],[316,209,-3,1.20,0],[483,257,8,1.06,4]],
      [183,385,450,329,554,561,93,597], [13,-17,4,21], 1.35, 2],
    [[[164,207,-20,1.23,1],[438,188,14,1.13,2],[409,552,153,1.2,0]],
      [120,247,428,319,482,414,129,471], [-14,23,4,-27], 1.36, 0],
    [[[200,195,-12,1.21,0],[441,231,19,1.25,5],[145,498,-118,1.05,2],[495,518,125,1.05,1]],
      [260,264,444,358,391,543,228,487], [17,19,-20,-14], 1.27, 3],
    [[[138,272,-66,1.04,2],[320,173,7,1.11,3],[502,282,65,1.07,4],[320,561,169,1.27,0]],
      [119,312,433,307,500,484,174,416], [-28,6,-10,-23], 1.24, 4],
    [[[146,208,-20,1.04,0],[310,235,-3,1.06,1],[482,183,13,1.02,5],[137,507,-120,1.07,3],[472,534,138,1.17,2]],
      [235,314,454,207,509,412,158,484], [13,-8,-16,23], 1.25, 1],
    [[[136,296,-57,1.01,5],[317,182,-14,1.24,2],[501,308,64,1.05,0],[198,537,-149,1.20,1],[431,560,161,1.13,4]],
      [197,240,410,254,463,443,278,457], [32,25,19,-5], 1.23, 5],
    [[[157,205,-9,1.04,2],[328,174,1,1.02,4],[493,211,17,1.03,3],[152,550,-150,1.01,1],[320,569,174,.96,0],[479,532,147,1.1,5]],
      [235,291,427,318,510,534,202,416], [-12,14,-12,-14], 1.25, 2],
    [[[214,180,-12,1.17,0],[422,196,9,1.13,1],[120,366,-87,1.02,3],[514,385,93,1.06,2],[216,559,-166,1.14,5],[416,558,166,1.12,4]],
      [122,304,372,232,450,454,220,509], [18,-28,-14,10], 1.22, 0],
    [[[154,193,-18,1,1],[309,181,4,1.01,5],[472,200,19,1.04,0],[118,389,-95,.96,4],[522,381,92,.97,3],[213,564,-157,1.1,2],[423,547,160,1.09,0]],
      [213,314,452,227,435,456,182,503], [-10,-26,28,-2], 1.23, 3],
    [[[157,197,-15,.96,0],[320,164,-5,1,1],[480,210,18,.98,4],[115,370,-89,.97,3],[524,383,98,.97,2],[154,543,-150,.97,5],[318,573,176,1.02,0],[483,550,152,.96,1]],
      [179,257,409,324,471,559,226,471], [20,19,-32,24], 1.19, 5]
  ];
  function level(id) {
    const extra = id >= nights.length;
    let seed = Math.imul(id+47, 11231471);
    const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
    const index = extra ? 4 + Math.floor(rand()*8) : id;
    const [poses, box, bow, stretch, print] = nights[index];
    const flip = extra && rand() < .5;
    const cats = poses.map(([x,y,d,s,coat],i) => ({
      x: flip ? 640-x : x, y, a: angle(flip ? -d : d),
      s: s * (extra ? .93 + .09 * rand() : 1),
      coat: extra ? Math.floor(rand()*6) : coat,
      pose: (i+id)%3, hold: (index===0 && i===0) || index>=3 && (index>=8 ? i%3===0 : i===index%poses.length)
    }));
    const rest = [];
    const dx = extra ? (rand()-.5)*100 : 0, dy = extra ? (rand()-.5)*110 : 0;
    const mix = (a,b,t) => a+(b-a)*t;
    for (let j=0; j<=N; j++) for (let i=0; i<=N; i++) {
      const u = flip ? 1-i/N : i/N, v = j/N;
      const axis = k => mix(mix(box[k],box[k+2],u),mix(box[k+6],box[k+4],u),v);
      const x = axis(0) + Math.sin(v*Math.PI)*mix(bow[3],bow[1],u);
      const y = axis(1) + Math.sin(u*Math.PI)*mix(bow[0],bow[2],v);
      rest.push({x:(flip?640-x:x)+dx,y:y+dy});
    }
    const links = [];
    for (let a=0; a<count; a++) {
      const x=a%stride,y=(a/stride)|0;
      for (const step of [1,3,6,12]) {
        for (const [i,j] of [[step,0],[0,step],[step,step],[-step,step]]) {
          if (x+i<0 || x+i>N || y+j>N) continue;
          const b = a+i+j*stride;
          // Slack in the initial folds unrolls before the fibres tighten.
          const slack = Math.hypot(i*34,j*30) * stretch;
          links.push({a,b,limit:Math.max(slack,dist(rest[a],rest[b])*stretch)*(step===1?1.10:1),axis: i===0?2:j===0?1:0, min:step*8});
        }
      }
    }
    return {id,cats,rest,links,print:extra?Math.floor(rand()*6):print,stretch};
  }
  function nearest(points, p, rim=false) {
    let best = Infinity, k = 0;
    for (let i=0; i<count; i++) {
      if (rim && i> N && i<count-stride && i%stride!==0 && i%stride!==N) continue;
      const d = dist(points[i],p);
      if (d<best) { k=i; best=d; }
    }
    return {k,d:best};
  }
  // A gesture always starts from the last resting shape. Re-project constraints
  // from there so fast flicks and sparse touchmove streams behave identically.
  function drag(lvl, start, k, dx, dy, pins) {
    const weight = [], soft = lvl.id===0;
    const sheet = start.map((p,i)=>{
      const u = (i%stride-k%stride)/N, v = (Math.floor(i/stride)-Math.floor(k/stride))/N;
      const r2 = u*u + v*v;
      let w = soft ? .08+.92*Math.exp(-2*u*u-3*v*v) :
        .022 + .978*Math.exp(-r2*(lvl.stretch>1.3?3.9:6.6));
      let friction = 1;
      for (const pin of pins) {
        const d = dist(start[pin],p);
        friction = Math.min(friction,1-Math.exp(-d*d/5300));
      }
      w *= friction;
      weight.push(friction < .001 ? 0 : (i===k?.065:.25+.75*(1-w)));
      return {x:p.x+w*dx,y:p.y+w*dy};
    });
    const steps = 19;
    for (let n=0;n<steps;n++) {
      for (let l=0;l<lvl.links.length;l++) {
        const {a,b,limit,axis,min} = lvl.links[n%2?lvl.links.length-1-l:l];
        const A=sheet[a],B=sheet[b],sum=weight[a]+weight[b];
        if (!sum) continue;
        const x=B.x-A.x,y=B.y-A.y, len2=x*x+y*y;
        const scale=len2>limit*limit ? 1-limit/Math.sqrt(len2) : 0;
        // Keep neighbouring rows and columns in order. Limit diagonal
        // shear so that tucking a corner in does not turn the hem inside out.
        let px=axis===1?Math.min(x-min,x*scale):x*scale;
        let py=axis===2?Math.min(y-min,y*scale):y*scale;
        if (axis===1 && Math.abs(y-py)>.8*(x-px)) {
          const skew=(Math.abs(y-py)-.8*(x-px))*.59;
          px-=skew;py+=Math.sign(y)*skew;
        }
        if (axis===2 && Math.abs(x-px)>.8*(y-py)) {
          const skew=(Math.abs(x-px)-.8*(y-py))*.59;
          py-=skew;px+=Math.sign(x)*skew;
        }
        px/=sum;py/=sum;
        A.x+=px*weight[a]; A.y+=py*weight[a];
        B.x-=px*weight[b]; B.y-=py*weight[b];
      }
      for (const p of sheet) { p.x=clamp(p.x,32,608); p.y=clamp(p.y,100,681); }
    }
    // At the mattress boundary a very large pull can flatten the last few
    // stitches. Shorten only that pull until the visible outline is simple.
    if (crosses(outline(sheet))) {
      let blend=.8;
      while (blend>.01) {
        const less=sheet.map((p,i)=>({
          x:start[i].x+(p.x-start[i].x)*blend,
          y:start[i].y+(p.y-start[i].y)*blend
        }));
        if(!crosses(outline(less)))return less;
        blend*=.72;
      }
      return start;
    }
    return sheet;
  }
  function crosses(poly) {
    const turn=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
    for(let j=0;j<poly.length;j++) {
      const a=poly[j], b=poly[(j+1)%poly.length];
      for(let k=j+2;k<poly.length;k++) {
        const c=poly[k], d=poly[(k+1)%poly.length];
        if(Math.max(a.x,b.x)<Math.min(c.x,d.x)||Math.max(c.x,d.x)<Math.min(a.x,b.x)||
           Math.max(a.y,b.y)<Math.min(c.y,d.y)||Math.max(c.y,d.y)<Math.min(a.y,b.y))continue;
        if(turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0)return true;
      }
    }
    return false;
  }

  // Cubic interpolation is reflected at the outer edge to meet the hem exactly.
  function point(grid,u,v) {
    const i=clamp(Math.floor(u),0,N-1),j=clamp(Math.floor(v),0,N-1);
    const cubic=(a,b,c,d,t)=> b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
    const coord=axis=>{
      const row=y=>{
        const k=clamp(y,0,N)*stride+i;
        return cubic(grid[k-(i>0?1:0)][axis],grid[k][axis],grid[k+1][axis],grid[k+(i<N-1?2:1)][axis],u-i);
      };
      return cubic(row(j-1),row(j),row(j+1),row(j+2),v-j);
    };
    return {x:coord('x'),y:coord('y')};
  }
  function outline(grid) {
    const rim=[];
    for (const side of [0,1,2,3]) for (let i=0;i<N*4;i++) {
      const t=i/4;
      rim.push(point(grid, [t,N,N-t,0][side], [0,t,N,N-t][side]));
    }
    return rim;
  }
  function contains(poly,{x,y}) {
    let winding=0;
    for (let i=0,j=poly.length-1;i<poly.length;j=i++) {
      const a=poly[i],b=poly[j];
      if ((a.y>y)!==(b.y>y) && x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x) winding+=b.y>a.y?1:-1;
    }
    return winding!==0;
  }
  // The same transform is used to draw the spine and hind feet and to
  // sample the quilt. A curled kitten narrows and draws its feet together.
  function torso(c,x,y) {
    const side=c.side||0, reach=c.reach||0;
    return {x:x*(1-.28*Math.abs(side))+side*y*.13, y:y*(1+reach/134)};
  }
  function bodyPoint(c,x,y) {
    const p=torso(c,x,y);
    return local(c,p.x,p.y);
  }
  function coverage(cat,poly) {
    // Sample the chest, flanks and hind paws separately. Keep idle animation
    // out of the hit test, so a twitch cannot wake a sleeping kitten.
    let score=0, chest=0, paws=0, miss={x:0,y:0};
    for (const y of [57,76,98,116,134]) for (const x of [-33,-17,0,17,33]) {
      const p=bodyPoint(cat,x,y);
      if (contains(poly,p)) {
        score++;
        if (y<80) chest++;
        if (y===134 && Math.abs(x)>0) paws++;
      } else { miss.x+=p.x; miss.y+=p.y; }
    }
    const warm = score>=21 && chest>=6 && paws>=3;
    return {warm,ratio:warm?1:score/25, target:warm?null:{x:miss.x/(25-score),y:miss.y/(25-score)}};
  }
  function grips(lvl,sheet,stats) {
    const pins=[];
    lvl.cats.forEach((c,i)=>{
      if (!stats[i].warm || !c.hold) return;
      const p=bodyPoint(c,c.side?34*Math.sign(c.side):c.pose===1?-32:32,56);
      const {k,d}=nearest(sheet,p,true);
      if (d<51*c.s && dist(c,sheet[k])>=56*c.s) pins.push({i,k,p:sheet[k]});
    });
    return pins;
  }
  function grabAt(sheet,pins,p,radius) {
    const rim=nearest(sheet,p,true);
    if(rim.d>radius&&!contains(outline(sheet),p))return null;
    const pin=pins.find(g=>dist(g.p,p)<radius);
    const k=pin?.k??(rim.d<radius?rim.k:nearest(sheet,p).k);
    return {k,fixed:pins.filter(g=>dist(g.p,sheet[k])>48)};
  }
  // When the player pauses, test possible pulls against the actual contour.
  // Prefer keeping sleeping kittens warm, even when a longer pull is possible.
  function suggest(lvl,sheet,stats,pins,radius) {
    const score=arr=>arr.reduce((n,s)=>n+s.ratio+(s.warm?.72:0),0);
    let best=null, high=-Infinity;
    for(let i=0;i<stats.length;i++){
      const target=stats[i].target;
      if(!target)continue;
      const c=lvl.cats[i], side=nearest(sheet,target,true).k;
      const corner=nearest(sheet,c,true).k;
      const tried=new Set();
      for (const index of [side,corner,nearest(sheet,local(c,0,106),true).k]){
        const {k,fixed}=grabAt(sheet,pins,sheet[index],radius);
        if(tried.has(k))continue;
        tried.add(k);
        const p=sheet[k];
        for(const q of [local(c,0,15),target,local(c,c.x<320?-43:43,3)]) {
          const d=Math.max(dist(p,q),1), amount=q===target?d+60:Math.max(70,d);
          const to={x:clamp(p.x+(q.x-p.x)*amount/d,46,594),y:clamp(p.y+(q.y-p.y)*amount/d,115,666)};
          if(dist(to,p)<46)continue;
          const moved=drag(lvl,sheet,k,to.x-p.x,to.y-p.y,fixed.map(g=>g.k));
          const poly=outline(moved);
          const value=score(lvl.cats.map(cat=>coverage(cat,poly)))-.00045*dist(p,to);
          if(value>high) {high=value;best={k,to};}
        }
      }
    }
    return best;
  }
  return {torso,bodyPoint,crosses,suggest,grabAt,N,count,stride,nights:nights.length,level,drag,local,clamp,dist,nearest,point,outline,contains,coverage,grips};
})();
if (typeof module==='object' && module.exports) module.exports=Quilt;
