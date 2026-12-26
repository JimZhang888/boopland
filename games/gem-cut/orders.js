(function(root) {
  'use strict';
  const G=typeof module==='object'?require('./geometry'):root.GemMath;
  const {dot,unit,add,sub,mul,rotate,transform,product,rough,volume,fracture,blade}=G;
  const A=blade, B=[-.8,-.6,0], X=[1,0,0], Y=[0,1,0], Z=[0,0,1], L=[-1,0,0], U=[0,-1,0], F=[0,0,-1];
  const turn=(n,a,ax=Z)=>transform(rotate(ax,a),n);
  const point=(n,d)=>mul(unit(n),d);
  const C=[-.09,.09,.06];
  const V=[.707,-.707,0], W=[-.707,-.707,0], J=[0,.67,.74], K=[0,.67,-.74];
  const Q=[.72,-.26,.64], R=[-.61,.53,-.59], T=[-.5,-.48,.72], P=[.73,.6,-.35];
  // Each recipe defines raw material, dye, yield, cut allowance, stars, fracture seeds, facet planes and initial pose.
  const recipes=[
    [0,0,84,2,[C],[[A,.67]],[],[.15,.14,-.14],.50],
    [1,1,81,2,[[-.16,.1,.2]],[[B,.58]],[],[.24,.22,.15],.58],
    [4,2,82,2,[[.09,-.04,-.24]],[[Z,.60]],[],[.15,.09,-.08],.60],
    [2,3,76,3,[[.36,-.11,.05],[-.24,.15,-.12]],[[X,.69],[L,.66]],[],[.13,.24,.14],.64],
    [5,4,66,3,[[.13,.23,.05]],[[Q,.64],[R,.62],[B,.59]],[],[-.12,.08,.05],.63],
    [0,1,78,1,[C],[[turn(U,-.36),.64],[turn(U,.36),.64]],[],[.01,.1,-.22],.57],
    [3,0,72,2,[[.13,-.07,.24],[-.04,.12,-.23]],[[turn(L,-.32),.62],[turn(L,.32),.62],[J,.62]],[],[-.29,.35,-.41],.56],
    [4,5,72,2,[[.34,0,.04],[-.29,-.08,-.12]],[[turn(X,.4,Y),.64],[turn(X,-.4,Y),.64],[L,.62]],[],[-1,.14,.94],.59],
    [5,2,71,2,[C],[[P,.63]],[[B,.54]],[.42,-.38,.37],.60],
    [2,0,65,2,[[-.27,-.17,0],[.18,.05,.28]],[[X,.69],[L,.71]],[[X,.55],[L,.55]],[-.14,-.37,.03],.60],
    [3,3,61,3,[[.14,.06,.23]],[[V,.62],[Y,.57]],[[V,.49],[W,.49]],[-.16,-.33,-.49],.58],
    [4,1,55,3,[[.27,-.17,.15],[-.2,.24,-.09]],[[Z,.63],[F,.64],[B,.64]],[[Z,.43],[F,.43]],[-.56,.23,.13],.52],
    [1,4,50,3,[[-.23,.16,.05],[.21,.24,.05]],[[U,.74],[J,.58],[K,.64]],[[U,.46],[J,.44],[K,.47]],[-1,-.65,.07],.53],
    [2,5,56,3,[[0,-.25,-.08],[.23,.14,.02]],[[turn(X,.3),.65],[turn(X,-.3),.66],[R,.62],[T,.59]],[[X,.49],[R,.47]],[-.01,-.27,.53],.54],
    [0,2,47,4,[[-.26,.02,-.05],[.18,.15,.12]],[[L,.59],[Z,.49],[Y,.61]],[[L,.45],[X,.45],[Z,.40]],[.68,-.18,-.36],.52],
    [4,0,59,3,[C,[.26,-.14,.19],[-.21,.3,-.12]],[[turn(U,.36,X),.67],[turn(U,-.36,X),.66],[Q,.6],[R,.68]],[[Q,.49],[R,.51]],[.56,.79,-.66],.58],
    [5,5,37,4,[[.29,.16,-.2],[-.28,-.25,.08]],[[X,.71],[U,.67],[L,.69],[Y,.66]],[[U,.47],[Y,.47],[X,.47],[L,.47]],[.29,.04,-.21],.52],
    [3,4,47,4,[[.17,.18,.23],[-.23,-.24,-.04]],[[turn(X,-.34),.67],[turn(X,.34),.6],[T,.6],[K,.59],[J,.58]],[[T,.43],[K,.46],[J,.48]],[.14,-.67,.97],.55],
    [1,1,37,5,[[.18,-.19,.18],[-.18,.26,-.2]],[[W,.6],[V,.65],[F,.61],[Z,.57],[Y,.73]],[[W,.46],[V,.46],[F,.41],[Z,.41]],[.16,-.49,-.92],.54],
    [5,0,29,6,[[.24,-.18,.1],[-.21,.16,.2],[.03,.05,-.26]],[[turn(Y,.32),.69],[turn(Y,-.32),.69],[B,.65],[A,.67],[F,.62],[Z,.6],[L,.64]],[[B,.47],[A,.47],[Z,.42],[F,.42],[L,.49]],[-.55,.3,.93],.56]
  ];
  const hulls=new Map();
  function make(index,variant=0) {
    const free=index===recipes.length;
    const [kind,dye,min,limit,stars,inclusions,planes,[pitch,yaw,roll],depth]=free?
      [variant%6,variant%6,0,40,variant%3===0?[C]:variant%3===1?[[.23,-.12,.12],[-.22,.15,-.13]]:[],[],[],[.17,-.18,-.18],.54]:
      recipes[index];
    if (!hulls.has(kind)) hulls.set(kind,rough(kind));
    const faces=hulls.get(kind);
    const cracks=inclusions.map(([dir,d],i)=>{
      const n=unit(dir);
      const center=point(n,d);
      const crack=fracture(center,unit(add(n,point([.13,-.08,1],i%2 ? .15:-.22))),i+.64);
      // Contract peripheral branches against the actual boundary half-spaces.
      crack.segments=crack.segments.map(seg=>seg.map(p=>{
        let k=1;
        for(const f of faces){
          const h=dot(f.n,sub(f.ps[0],center))-.009, r=dot(f.n,sub(p,center));
          if (r>0) k=Math.min(k,h/r);
        }
        return add(center,mul(sub(p,center),Math.max(.03,k)));
      }));
      return crack;
    });
    const pose=product(rotate(Z,roll),product(rotate(Y,yaw),rotate(X,pitch)));
    return {index,variant,free,kind,dye,min,limit,stars,cracks,targets:planes.map(([n,d])=>({n:unit(n),d})),
      pose,depth,faces,volume:volume(faces)};
  }
  const api={make,total:recipes.length};
  if (typeof module==='object') module.exports=api;
  else root.GemOrders=api;
})(globalThis);
