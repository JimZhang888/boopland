/* World space 600 × 600. The island's door is the landing reference.
   Each drop is [horizontal position, time, animal]. Gold is placed along
   selected reachable routes [drop index, progress, desired catch height]. */
const Flight=(()=>{
  const levels=[
    // Meadow
    [429,231, [[169,0,0]], [[0,.53,419]]],
    [159,251, [[431,0,1]], [[0,.42,402]]],
    [463,206, [[106,0,2]], [[0,.62,484]]],
    [315,239, [[140,0,1],[469,1.95,0]], [[1,.47,368]]],
    [191,205, [[477,0,2],[303,1.67,1]], [[0,.41,468],[1,.54,389]]],
    [401,257, [[276,0,0],[98,1.59,2],[486,3.16,1]], [[1,.52,406],[2,.41,481]]],
    // Drifting homes (amplitude, radians per second, phase)
    [355,240, [[140,0,1]], [[0,.46,431]], [86,1.1,-2.65]],
    [230,212, [[458,0,0],[367,1.75,2]], [[0,.56,400]], [92,1.24,.12]],
    [300,261, [[119,0,2],[485,1.52,1]], [[0,.45,454],[1,.45,382]], [136,1.05,-1.38]],
    [376,242, [[104,0,0],[491,1.28,2],[226,2.68,0]], [[0,.41,375],[2,.46,486]], [70,1.72,-2.5]],
    [254,199, [[433,0,1],[142,1.24,0],[461,2.54,1]], [[1,.45,480],[2,.45,337]], [112,1.49,-.4]],
    [298,238, [[107,0,2],[477,1.16,0],[167,2.42,1],[425,3.56,2]], [[0,.47,368],[1,.43,462],[3,.42,365]], [150,1.33,-1.8]],
    // Gust lanes. Each pushes a flying animal sideways mid-arc.
    [440,226, [[146,0,0]], [[0,.5,430]], null,100],
    [168,244, [[437,0,2],[327,1.69,1]], [[0,.49,460],[1,.39,360]], null,120],
    [438,201, [[243,0,1],[108,1.35,2]], [[0,.39,377],[1,.5,490]], null,-144],
    [292,251, [[457,0,0],[141,1.39,1],[415,2.76,2]], [[0,.43,396],[1,.42,445]], null,-138],
    [256,207, [[114,0,2],[464,1.58,1],[285,3.08,0]], [[0,.48,404],[1,.44,468]], [98,1.2,-1.84],98],
    [310,234, [[453,0,0],[122,1.22,1],[442,2.45,2],[129,3.71,0]], [[0,.43,451],[2,.58,365],[3,.4,485]], [116,1.28,-.14],-104],
    // Sunset: paired drops, tighter changes of direction and wall routes
    [300,227, [[135,0,1],[465,.63,0],[203,2.49,2]], [[0,.43,477],[1,.46,361]], [66,1.1,-1.9]],
    [172,218, [[426,0,0],[281,.76,1],[475,2.66,2]], [[1,.42,390],[2,.34,442,1]], null,-80],
    [411,242, [[114,0,2],[297,.68,1],[182,2.24,0],[472,2.92,2]], [[0,.43,464],[2,.4,398,-1],[3,.46,362]], [54,1.35,-2.8],100],
    [223,204, [[465,0,1],[128,.72,0],[401,2.6,2],[194,3.17,1]], [[1,.49,343],[2,.45,458],[3,.45,372]], [79,1.65,-.36],-123],
    [360,236, [[112,0,2],[429,.56,0],[144,2.18,1],[477,2.94,2],[272,4.29,1]], [[0,.42,467],[2,.46,376],[3,.36,380,1]], [90,1.61,-2.14],110],
    [300,220, [[469,0,0],[143,.6,1],[391,2.15,2],[108,2.8,0],[470,4.31,1],[190,4.94,2]], [[0,.45,479],[1,.46,355],[3,.43,477],[4,.48,375]], [148,1.44,.07],-112]
  ].map(([x,y,drops,gold,motion,wind=0],i)=>({x,y,drops,gold,motion,wind,i,zone:Math.floor(i/6)}))
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
  const home=(l,time)=>l.x+(l.motion?l.motion[0]*Math.sin(time*l.motion[1]+l.motion[2]):0)
  const accel=l=>l.ring?210:l.i<3?170:l.i<12?222:255
  const fallTime=(l,y)=> (Math.sqrt(10000+2*accel(l)*(y-110))-100)/accel(l)
  // A straight stroke is a tangent. Its downward slope sets launch direction.
  const duration=(l,y)=>1.06+(y-l.y)*.00085
  const reach=(l,y)=>595+(y-l.y)*.55
  function shot(l,x,y,slope){
    const a={x,y,dx:clamp(slope,-1.1,1.1)*reach(l,y),duration:duration(l,y)}
    if(l.ring&&y>l.ring.y){
      // The ring is a horizontal opening. Find the upward crossing exactly
      // so slow frames, touch preview and real flight all receive the same kick.
      const arc=4*Math.min(138,l.y-72),b=arc+y-l.y
      const d=b*b-4*arc*(y-l.ring.y)
      if(d>0){
        const t=(b-Math.sqrt(d))/(2*arc)
        if(t>0&&t<.75&&Math.abs(point(l,a,t).x-l.ring.x)<=42){
          a.enter=t
          const drift=clamp((t-.2)/.62,0,1)
          const raw=x+a.dx*t+l.wind*drift*drift*(3-2*drift)
          a.kick=raw<35||raw>565?-l.ring.push:l.ring.push
        }
      }
    }
    return a
  }
  function point(l,a,t){
    const u=clamp((t-.2)/.62,0,1)
    const kick=a.kick&&t>a.enter?a.kick*(t-a.enter)/(1-a.enter):0
    const raw=a.x+a.dx*t+l.wind*u*u*(3-2*u)+kick
    const x=565-Math.abs(((raw-35+1060)%1060)-530)
    return {x,y:a.y+(l.y-a.y)*t-4*t*(1-t)*Math.min(138,l.y-72)}
  }
  function ideal(l,k,y,bank=0){
    const [x,start]=l.drops[k]
    const target=home(l,start+fallTime(l,y)+duration(l,y))
    const end=bank===1?1130-target:bank===-1?70-target:target
    return (end-x-l.wind-(l.ring?.push||0))/reach(l,y)
  }
  function gold(l){
    return l.gold.map(([k,t,y,b])=>{
      const a=shot(l,l.drops[k][0],y,ideal(l,k,y,b))
      return point(l,a,t)
    })
  }
  // Home, drop, intercept height, ring progress, gust, bank, drift and prevailing wind.
  const loops=[
    [446,226,143,424,.24,165],
    [148,249,452,392,.29,-162],
    [376,213,109,464,.27,-138],
    [216,245,487,407,.22,167],
    [365,221,172,395,.19,135,0,[94,1.3,-1.52]],
    [193,240,412,478,.27,-152,0,[74,1.24,.3]],
    [405,218,147,434,.21,-184,0,null,114],
    [195,247,474,406,.31,202,0,[47,1.5,-2.7],-88],
    [232,210,296,462,.19,185,1],
    [383,243,319,386,.23,-194,-1],
    [336,239,185,452,.29,140,1,[74,1.38,-1.15],-88],
    [292,202,416,438,.23,-205,-1,[64,1.62,-1.84],113]
  ].map(([x,y,start,h,t,push,bank=0,motion=null,wind=0],i)=>{
    const l={x,y,drops:[[start,0,(i+1)%3]],gold:[[0,.56,h,bank]],motion,wind,i,zone:i>>2,ring:{push}}
    const p=point(l,shot(l,start,h,ideal(l,0,h,bank)),t)
    Object.assign(l.ring,p)
    return l
  })
  return {levels,loops,clamp,home,accel,shot,point,ideal,gold}
})()
