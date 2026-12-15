const Rails = (() => {
  'use strict';
  // Layouts in a 600 by 440 notebook. Magnets couple to their closest rail socket.
  const plans = [
    [[[80,252],[210,195],[390,246],[524,201]], [[64,154],[505,100],[298,314]]],
    [[[72,286],[171,174],[305,133],[431,178],[525,290]], [[85,151],[301,243],[505,145]]],
    [[[70,132],[209,115],[371,300],[521,285]], [[96,235],[302,95],[298,340],[516,180]]],
    [[[74,321],[79,176],[184,98],[338,129],[436,294],[540,330]], [[173,283],[211,200],[372,59],[518,188]]],
    [[[82,106],[262,88],[479,123],[514,239],[414,333],[105,341]], [[102,218],[252,243],[422,230],[534,364]]],
    [[[77,338],[222,324],[293,217],[345,96],[515,91]], [[115,232],[221,114],[390,290],[499,204]]],
    [[[72,226],[186,125],[304,233],[422,331],[532,215]], [[79,95],[203,256],[400,189],[523,347]]],
    [[[94,91],[79,260],[187,344],[358,315],[460,121],[539,77]], [[190,120],[274,239],[418,372],[534,242]]],
    [[[68,83],[376,82],[511,120],[516,225],[331,218],[131,223],[91,339],[248,371],[530,353]], [[85,150],[318,148],[482,291,-35,0],[215,290]]],
    [[[83,326],[114,151],[237,73],[428,83],[521,185],[482,327],[337,365],[256,263],[312,209]], [[182,268],[261,147],[411,192],[553,365]]],
    [[[76,352],[205,317],[236,147],[311,79],[467,88],[534,243],[416,347]], [[123,241],[160,104],[379,178,-20,-9],[439,237]]],
    [[[64,156],[147,81],[274,125],[319,304],[464,353],[535,260],[473,151]], [[115,234],[211,196],[416,75],[416,257]]],
    [[[77,214],[218,115],[376,262],[519,320]],[[65,96]]]
  ];
  function make([p,buttons]) {
    const path = [], dist = [];
    let total = 0;
    function add(x,y) {
      const prev = path.at(-1);
      if(prev) total += Math.hypot(x-prev.x,y-prev.y);
      path.push({x,y});
      dist.push(total);
    }
    // Sample a Catmull–Rom spline and build its monotone arc-length lookup.
    for(let i=0;i<p.length-1;i++) {
      const a = p[i-1]||p[i], b=p[i], c=p[i+1], d=p[i+2]||c;
      for(let j=0;j<100;j++) {
        const t=j/100;
        const f=k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(-a[k]+3*b[k]-3*c[k]+d[k])));
        add(f(0),f(1));
      }
    }
    add(...p.at(-1));
    // Optional offsets separate touch targets without moving their rail contacts.
    const sockets = buttons.map(([x,y,dx=0,dy=0])=>{
      let best = Infinity, u;
      path.forEach((z,i)=>{
        const r=Math.hypot(z.x-x,z.y-y);
        if (r<best) {best=r;u=dist[i]/total;}
      });
      return {x:x+dx,y:y+dy,u};
    });
    function point(u) {
      const s = Math.max(0,Math.min(1,u))*total;
      let lo=0,hi=dist.length-1;
      while(hi-lo>1) {
        const mid=(hi+lo)>>1;
        if (dist[mid] > s) hi=mid; else lo=mid;
      }
      const a=path[lo], b=path[hi], w=(s-dist[lo])/(dist[hi]-dist[lo]);
      return {x:a.x+(b.x-a.x)*w,y:a.y+(b.y-a.y)*w};
    }
    return {point,sockets,total,path};
  }
  return plans.map(make);
})();
if (typeof module !== 'undefined') module.exports = Rails;


