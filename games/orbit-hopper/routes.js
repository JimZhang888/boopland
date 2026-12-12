const Sky = (() => {
  // Each route is a sequence of bearings. Lowercase flies clockwise.
  // a–e circular, f–j elliptical, k–o drifting, p–t gated, u–y combined.
  const routes=[
    'bec','dacb','eBda','CaeD','BdAeC','DAebDa',
    'fagc','hBif','FhJeH','jIfAg','GdJgI','iFhJaj',
    'lobk','nKmLo','MkOiN','jLKgMo','KnoJlk','oFMnIO',
    'pscq','tPrSe','RjTqP','fSpJrt','qsRtnP','TJrSPq',
    'vYkeu','xWjVto','UyRnkX','goXvQUy','YTpuFvW','bJWrxYU'
  ]
  const tau=Math.PI*2, {sin,cos,hypot,atan2}=Math
  const diff=a=>atan2(sin(a),cos(a))
  const rot=(x,y,a)=>({x:x*cos(a)-y*sin(a),y:x*sin(a)+y*cos(a)})
  function segment(level,n,seed=0){
    const endless=level===-1
    const hash=(Math.imul(seed+1,48271)+n*127+level*73)>>>0
    let ch
    if(endless){
      const a=Math.abs(Math.sin(hash*73.59)*37473.56)
      const code=Math.floor((a%1)*Math.min(25,5+5*Math.floor(n/3)))
      ch=String.fromCharCode((Math.floor(a)%2?97:65)+code)
    } else ch=routes[level][n]
    const rank=ch.toLowerCase().charCodeAt(0)-97, style=Math.floor(rank/5)
    const difficulty=endless?Math.min(1,n/19):level/29
    const introductory=!endless && level<3
    const dir=ch===ch.toLowerCase()?1:-1
    const ellipse=style===1||style===4
    const drift=style===2||style===4
    const gate=style===3||style===4
    const angle=(rank%5-2)*.215
    const dist=382+((hash>>>1)%5)*18
    const startId=endless?(seed+n)%6:(level+Math.floor(level/6)+n)%6
    const axis=ellipse?((hash%2?1:-1)*(.42+hash%4*.23)):0
    const s={angle,dist,dir,ellipse,axis,drift,gate,startId,endId:(startId+1)%6,
      a:ellipse?130:112+hash%3*4,b:ellipse?92:112+hash%3*4,
      radius:introductory?135:119-18*difficulty,
      speed:introductory?1.51:1.92+difficulty*.9,
      magnet:introductory?40:32-6*difficulty,
      slow:introductory?.4:.54+.09*difficulty,
      phase:hash%11,spin:hash%3?1:-1,first:!endless&&level===0&&n===0}
    // Find a true tangent through an off-centre aim point on the far disk.
    const offset=introductory?0:((hash%5)-2)*25
    const aim=rot(dist,offset,angle)
    const local=rot(aim.x,aim.y,-axis)
    const u=atan2(local.y/s.b,local.x/s.a)-dir*Math.acos(1/hypot(local.x/s.a,local.y/s.b))
    s.ideal=u
    const p=orbit(s,u)
    const frac=.39+(hash%3)*.035
    s.star={x:p.x+(aim.x-p.x)*frac,y:p.y+(aim.y-p.y)*frac}
    return s
  }
  function orbit(s,u){
    const pos=rot(s.a*cos(u),s.b*sin(u),s.axis)
    const v=rot(-s.dir*s.a*sin(u),s.dir*s.b*cos(u),s.axis)
    return {...pos,heading:atan2(v.y,v.x)}
  }
  function target(s,t){
    return rot(s.dist,s.drift?36*sin(t*1.95+s.phase):0,s.angle)
  }
  function barrier(s,t){return s.angle+Math.PI+s.phase+t*s.spin*1.76}
  const velocity=680
  function predict(s,u,t){
    const p=orbit(s,u),dx=cos(p.heading),dy=sin(p.heading)
    const along=q=>(q.x-p.x)*dx+(q.y-p.y)*dy
    const across=q=>Math.abs((q.x-p.x)*dy-(q.y-p.y)*dx)
    const at=d=>({x:p.x+dx*d,y:p.y+dy*d})
    const result={...p,dx,dy,at,hit:false,blocked:false,pick:false,distance:290}
    if(along(target(s,t))<40)return result
    // Solve the first crossing in the moving planet's frame. Replay this
    // solution during flight so even a long frame cannot skip the edge.
    let d=0, gap
    for(let j=0;j<24;j++){
      const q=target(s,t+d/velocity),pt=at(d)
      gap=hypot(q.x-pt.x,q.y-pt.y)-s.radius
      if(gap<=.12)break
      d+=gap*.9
      if(d>s.dist+160)return result
    }
    if(gap>.12)return result
    const time=t+d/velocity, q=target(s,time),pt=at(d)
    const edge=atan2(pt.y-q.y,pt.x-q.x)
    result.distance=d
    result.edge=edge
    result.blocked=s.gate&&Math.abs(diff(edge-barrier(s,time)))<.67
    result.hit=!result.blocked
    result.pick=result.hit&&along(s.star)>0&&along(s.star)<d+s.magnet&&across(s.star)<=s.magnet
    result.collect=Math.min(d,along(s.star))
    return result
  }
  function pace(s,u,tries=0){
    const delta=Math.abs(diff(u-s.ideal))
    if(delta>.82)return 1.66
    if(delta>.39)return 1.24
    // Equal increments of eccentric anomaly are not equal turns.
    // Bound the sweep speed of the aim line at the ends of an ellipse.
    const rate=s.a*s.b/((s.a*sin(u))**2+(s.b*cos(u))**2)
    return s.slow*(tries>=2?.66:1)/Math.max(1,rate)
  }
  return {segment,orbit,predict,barrier,target,routes,rot,diff,velocity,pace}
})()
