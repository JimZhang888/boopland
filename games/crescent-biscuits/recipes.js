/* Recipe sketches in radius units. A sketch produces both the order drawings
   and one worked example for the hint. It never participates in scoring. */
const Recipes = (() => {
  const {W,H,shape,near,dist}=Dough;
  const rows=[];
  function tray(starters,cuts,spare=1,prep=[]){
    const all=[...starters,...cuts];
    function offset(k,w){
      const v=all.map(p=>p[k]);
      return (w-Math.max(...v)-Math.min(...v))/2;
    }
    const dx=offset(0,W),dy=offset(1,H);
    const points=all.map(([x,y])=>({x:x+dx,y:y+dy}));
    const start=points.slice(0,starters.length), path=points.slice(start.length);
    const goals=[];
    path.forEach((p,i)=>{
      if(!prep.includes(i))goals.push(shape(near(p,[...start,...path.slice(0,i)])));
    });
    rows.push({start,path,goals,budget:path.length+spare,threshold:rows.length<6?.84:rows.length<18?.85:.86});
  }
  // Full moons and crescents. Moving in any direction changes the thickness.
  tray([],[[0,0],[1.05,0],[1.62,0],[4.2,0],[4.2,1.44]],2);
  tray([[0,0]],[[.56,0],[1.92,0],[2.8,0],[.4,2.5],[.4,3.2]],1);
  tray([],[[0,0],[.74,0],[1.94,0],[3.2,0],[4.6,0],[4.6,1.19]],1);
  tray([[0,0],[4.18,0]],[[1.22,0],[2.96,0],[0,2.4],[1,2.4],[1.5,2.4]]);
  tray([],[[0,0],[2.7,0],[1.35,0],[0,2.7],[1.05,2.7]]);
  tray([[0,0],[3,0]],[[1.5,0],[0,2.7],[2.4,2.7],[1.2,2.7]],0);
  // Two bites. A change of angle makes a kite, a bone or a swept wing.
  tray([[0,0],[2.15,0]],[[1.075,.92],[1.075,2.2],[3.6,2.2],[4.4,2.2],[4.4,3.5]]);
  tray([],[[0,0],[2.4,0],[1.2,.64],[1.2,1.99],[1.2,2.54]]);
  tray([[0,0],[2.8,0],[2.8,2.8],[0,2.8]],[[1.4,0],[2.8,1.4],[1.4,2.8],[0,1.4],[1.4,1.4]]);
  tray([],[[0,0],[2.6,0],[1.25,0],[0,2.4],[2.6,2.4],[1.3,3.35]]);
  tray([[0,0]],[[1.3,0],[1.95,1.12],[1.3,2.24],[0,2.24],[-.65,1.12]],1);
  tray([[0,0],[2.8,0],[0,2.8],[2.8,2.8]],[[1.4,.37],[1.4,2.43],[0,1.4],[2.8,1.4]],0);
  // Triples, staggered lines, curved chains and shared edges.
  const tri=[[0,0],[2.6,0],[1.3,2.25]];
  tray(tri,[[1.3,.75],[3.9,0],[3.9,2.25],[2.6,2.25]]);
  tray([],[[0,0],[1.4,0],[.7,1.21],[2.1,1.21],[1.4,2.42],[2.8,2.42]]);
  tray([[0,0],[2.5,0]],[[1.25,2.1],[1.25,.64],[3.75,2.1],[2.5,1.65],[2.5,3.2]]);
  tray([[0,0],[2.8,0],[1.4,2.42]],[[1.4,.8],[4.2,2.42],[4.2,0],[2.8,2.42],[1.4,3.33]]);
  tray([],[[0,0],[2.3,0],[1.15,1.99],[1.15,.66],[3.45,1.99],[2.3,1.32]],1,[2]);
  tray([[0,0],[2.4,0],[4.8,0]],[[1.2,2.08],[3.6,2.08],[1.2,.69],[3.6,.69],[2.4,2.08]],0);
  // In the last two chapters some cuts are used to prepare the sheet.
  const cross=[[0,1.6],[1.6,0],[3.2,1.6],[1.6,3.2]];
  tray(cross,[[1.6,1.6],[0,0],[3.2,0],[3.2,3.2],[0,3.2]]);
  tray([[0,0],[3,0],[0,3],[3,3]],[[1.5,0],[0,1.5],[3,1.5],[1.5,3],[1.5,1.5]],1,[1]);
  tray([[0,0],[2.5,0],[5,0]],[[1.25,.95],[3.75,.95],[2.5,1.96],[2.5,3.4],[1.25,2.96],[3.75,2.96]]);
  tray([],[[0,0],[2.8,0],[0,2.8],[2.8,2.8],[1.4,0],[1.4,2.8],[1.4,1.4]],0,[0,2]);
  tray([[0,0],[3,0],[1.5,2.6]],[[1.5,.5],[0,1.42],[3,1.42],[0,2.79],[3,2.79]],1);
  tray([[0,1.6],[1.6,0],[3.2,1.6]],[[1.6,3.2],[1.6,1.6],[0,0],[0,3.2],[3.2,0],[3.2,3.2]],0,[0]);
  const ring=(n,r)=>Array.from({length:n},(_,i)=>[r*Math.sin(i*2*Math.PI/n),-r*Math.cos(i*2*Math.PI/n)]);
  const star=ring(5,1.58), petal=ring(6,1.44);
  tray(star,[[0,0],[-2.6,0],[2.6,0],[-1.7,-1.62],[1.7,-1.62]]);
  tray([petal[0],petal[2],petal[4]], [petal[1],petal[3],petal[5],[0,0],[2.6,0],[-2.6,0]],1);
  tray([[0,0],[2.4,0],[4.8,0],[0,3.6],[2.4,3.6],[4.8,3.6]],[[1.2,1.8],[3.6,1.8],[1.2,.6],[3.6,3],[2.4,1.8],[3.6,.6]],0,[0]);
  tray([[0,0],[3,0],[0,3],[3,3]],[[1.5,0],[0,1.5],[3,1.5],[1.5,3],[1.5,1.5],[4.44,1.5]],0,[0,3]);
  const smallStar=ring(5,1.32);
  tray([smallStar[0],smallStar[2]], [smallStar[4],smallStar[1],smallStar[3],[0,0],[-2.4,0],[2.4,0]],0,[0]);
  tray([], [...petal,[0,0]],0,[0]);
  return rows;
})();