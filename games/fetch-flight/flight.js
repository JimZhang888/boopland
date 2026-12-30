/* Distance along a throw is parametrized by u. The crown is always u=.5.
   Evaluate the same path for ink, contacts, the disc and the shadow. */
window.FetchFlight = (() => {
  'use strict';
  const W = 840, H = 450, start = 106, floor = 390, tree = 684;
  const clip = (x, l, h) => Math.max(l, Math.min(h, x));
  const mix = (a,b,t) => a+(b-a)*t;
  const at = (a,u) => {
    const q = Math.max(0, 2*u-1);
    const x = start + 2*(a.x-start)*u + a.wind*q*q;
    return { x:a.bank && x>tree ? 2*tree-x:x, y:268-4*(268-a.y)*u*(1-u) };
  };
  function bounds(l) {
    const margin = l.bank ? [794,1040] : [405,680];
    return margin.map(v=>start+(v-l.wind)/2);
  }
  function curve(l,x,y,spin=0) {
    const [lo,hi] = bounds(l);
    const a = {x:clip(x,lo,hi),y:clip(y,49,163),wind:l.wind,bank:l.bank};
    const h = 268-a.y;
    a.stop = (1+Math.sqrt(1-53/h))/2;
    a.land = (1+Math.sqrt(1+112/h))/2;
    if (spin===1 || spin===-1) {
      // Spin acts after the crown. Keep forward travel monotone until the catch
      // and preserve a real tree contact even for short, low bank shots.
      const floorWind = -(a.x-start)/(2*(2*a.stop-1)) + 1;
      const bankWind = l.bank ? (tree+6-start-2*(a.x-start)*a.stop)/(2*a.stop-1)**2 : -Infinity;
      a.wind = Math.max(floorWind, bankWind, a.wind+66*spin);
      a.spin = spin;
    }
    a.end = at(a,a.stop).x;
    a.run = (a.bank?2*tree-a.end:a.end)-start;
    a.time = (1.06 + (h-105)*.0049 + a.run*.00061 + (a.bank?.19:0)) * l.pace;
    a.beat = a.time - l.jump/2;
    if (l.bank) {
      let lo=.5,hi=a.stop;
      for(let i=0;i<34;i++){
        const mid=(lo+hi)/2;
        if (start+2*(a.x-start)*mid+a.wind*(2*mid-1)**2 < tree) lo=mid;
        else hi=mid;
      }
      a.bounce=hi*a.time/a.stop;
    }
    return a;
  }
  // The path consists of quadratic arcs separated by wind onset and
  // rebound. Squared distance has a cubic derivative on each piece.
  // Split at the derivative's turning points so even grazes in the last
  // fraction of flight are found without depending on a frame interval.
  function nearest(a,[x,y]) {
    let best=Infinity,when=0;
    function check(u){
      const p=at(a,u),d=(p.x-x)**2+(p.y-y)**2;
      if(d<best){best=d;when=u}
    }
    function piece(lo,hi,w,sign) {
      const ax=sign*(start+w)+(1-sign)*tree-x,ay=268-y;
      const bx=sign*(2*(a.x-start)-4*w),by=-4*(268-a.y);
      const cx=4*sign*w,cy=-by;
      const c0=ax*bx+ay*by;
      const c1=bx*bx+by*by+2*(ax*cx+ay*cy);
      const c2=3*(bx*cx+by*cy);
      const c3=2*(cx*cx+cy*cy);
      const slope=u=>((c3*u+c2)*u+c1)*u+c0;
      let left=lo;
      function section(right) {
        if(right<=left||right>hi)return;
        if(slope(left)<=0&&slope(right)>=0){
          let l=left,h=right;
          for(let k=0;k<27;k++){
            const m=(l+h)/2;
            if(slope(m)<0)l=m;else h=m;
          }
          check((l+h)/2);
        }
        left=right;
      }
      const disc=c2*c2-3*c3*c1;
      if(disc>0){
        const delta=Math.sqrt(disc);
        section((-c2-delta)/(3*c3));
        section((-c2+delta)/(3*c3));
      }
      section(hi);check(hi);
    }
    const turn=a.bank?a.bounce*a.stop/a.time:a.stop;
    check(0);
    piece(0,.5,0,1);piece(.5,turn,a.wind,1);
    if(a.bank)piece(turn,a.stop,a.wind,-1);
    return {u:when,d:Math.sqrt(best)};
  }
  function plan(l,x,y,spin=0) {
    const a=curve(l,x,y,spin);
    a.hits=l.stars.map(star=>{
      const {u,d}=nearest(a,star);
      return {ok:d<=l.radius, time:a.time*u/a.stop};
    });
    if (l.bell) {
      const b=nearest(a,l.bell);
      if(b.d<=36) {
        a.crash=b.u*a.time/a.stop;
        for(const hit of a.hits)if(hit.time>=a.crash)hit.ok=false;
      }
    }
    a.missed=a.hits.filter(h=>!h.ok).length;
    a.drop=a.time*a.land/a.stop;
    a.distance=Math.round(a.run/4);
    a.short=a.distance<=l.par;
    return a;
  }
  function verdict(l,a,jump) {
    if (a.crash) return 'bell';
    if (jump==null) return 'ground';
    const offset=jump-a.beat;
    if (Math.abs(offset)>l.window+1e-8) return offset<0?'early':'late';
    if (a.missed) return 'miss';
    if (!a.short) return 'far';
    return Math.abs(offset)<=l.window*.44+1e-8 ? 'gold':'good';
  }
  const catches = v=>['miss','far','good','gold'].includes(v);
  return {W,H,start,floor,tree,clip,mix,at,bounds,curve,nearest,plan,verdict,catches};
})();
