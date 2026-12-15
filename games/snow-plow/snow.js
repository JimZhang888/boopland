/* Snow mass is an integer number of units. Each cell is one square of pavement.
   Moving a bank transfers its mass, never its score. Only a depot can remove it. */
(() => {
  'use strict'
  const N=96, R=6.4, clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
  const sq=(x,y)=>x*x+y*y
  // percent clear, percent delivered, seconds, exit Y, depot, keep-clear bays, obstacles, drift
  const routes=[
    [42,0,55,48,[84,18],[],[],0],
    [54,0,52,16,[84,77],[],[[46,49]],1],
    [56,7,54,78,[81,18],[],[[45,24],[48,72]],2],
    [60,0,50,48,[14,16],[[69,48]],[[35,48]],3],
    [62,10,48,16,[82,78],[[29,18]],[[37,62],[63,35]],4],
    [68,14,46,78,[81,48],[[50,48]],[[30,24],[69,72]],5],

    [62,8,49,48,[48,14],[],[[29,32],[68,65]],1],
    [66,12,48,16,[16,78],[[48,46]],[[27,25],[69,72]],4],
    [65,14,46,78,[80,14],[[68,49]],[[30,32],[30,65],[62,25]],3],
    [68,16,47,48,[50,81],[[49,16]],[[31,48],[66,48]],2],
    [70,18,46,16,[80,79],[[17,19],[48,68]],[[46,31],[69,52]],5],
    [73,21,45,78,[15,15],[[32,61],[68,31]],[[47,22],[48,76],[78,55]],0],

    [67,16,46,48,[81,16],[[15,80]],[[48,48,11]],3],
    [70,20,45,78,[47,47],[[69,17]],[[26,29],[66,67]],2],
    [72,18,44,16,[80,79],[[18,16],[50,48]],[[30,66],[65,28]],5],
    [71,23,44,48,[14,80],[[44,30],[70,68]],[[18,19],[49,70],[69,30]],4],
    [74,24,43,78,[51,15],[[47,53]],[[29,29],[24,76],[73,52]],1],
    [76,26,42,16,[50,81],[[16,76],[80,48]],[[31,31],[63,24],[47,54]],0],

    [72,22,44,48,[16,15],[[79,78]],[[45,32,9],[49,65,9]],5],
    [74,24,43,78,[79,15],[[47,17],[16,76]],[[31,39],[72,51],[46,69]],3],
    [75,25,42,16,[17,79],[[48,47],[77,77]],[[23,23],[68,26],[50,74]],1],
    [76,27,41,48,[50,47],[[47,15],[46,80]],[[22,23],[23,74],[73,21],[73,75]],2],
    [77,28,40,78,[81,47],[[17,14],[42,75]],[[36,33],[67,20],[57,54],[16,80]],4],
    [80,32,40,16,[47,48],[[18,77],[75,71],[46,16]],[[27,30],[70,36],[44,75]],0]
  ]
  class Field {
    constructor(level,gear) {
      let [goal,quota,time,end,depot,bays,rocks,drift]=routes[level]
      Object.assign(this,{level,theme:level/6|0,goal,quota,time,end,depot,bays,
        rocks:rocks.map(([x,y,r])=>[x,y,r||[5,6,6,7][level/6|0]]),
        x:10,y:48,angle:0,elapsed:0,distance:0,charge:1,sent:0,total:0,covered:0,
        blocked:0,drag:0,version:0,started:false,result:''})
      this.configure(gear)
      this.mass=new Int32Array(N*N)
      this.zone=new Uint8Array(N*N) // 1 curb, 2 depot, 3 obstacle, 4+ protected
      this.bayMass=bays.map(()=>0)
      for(let j=0;j<N;j++) for(let i=0;i<N;i++){
        let x=i+.5,y=j+.5,k=i+j*N
        let bay=bays.findIndex(([a,b])=>Math.abs(a-x)<8&&Math.abs(b-y)<8)
        if(this.rocks.some(([a,b,r])=>sq(a-x,b-y)<r*r))this.zone[k]=3
        else if(sq(depot[0]-x,depot[1]-y)<72)this.zone[k]=2
        else if(bay>=0)this.zone[k]=bay+4
        else if(Math.min(x,y,N-x,N-y)<4)this.zone[k]=1
        if(this.zone[k]||sq(x-10,y-48)<120||sq(x-90,y-end)<74)continue
        let wave=Math.sin(x*.17+level)*2+Math.sin(y*.28)*1.4+Math.cos(x*.32+y*.11)
        let open=[level===0?Math.abs(y-48)-34:-10,6-Math.abs(y-48),6-Math.abs(x-46),
          7-Math.abs(x*.76+10-y),6-Math.abs(Math.hypot(x-48,y-48)-31),6-Math.abs(y-48-19*Math.sin(x*.08))][drift]
        if(open>wave)continue
        this.mass[k]=1+(wave>1.8?1:0)+(level>8&&wave>2.9?1:0)
        this.total+=this.mass[k]
        this.covered++
      }
      this.initial=this.covered
    }
    configure([blade,tire,brush]){
      this.width=7.7+blade*1.1
      this.speed=48+tire*4
      this.reach=17+brush*2
      this.cycle=145-15*brush
      this.grip=.27-tire*.045
    }
    get clear(){return Math.max(0,Math.floor(100*(this.initial-this.covered)/this.initial))}
    get delivered(){return Math.floor(100*this.sent/this.total)}
    get ready(){return this.clear>=this.goal && this.delivered>=this.quota && !this.blocked}
    get stars(){return this.result==='win'?1+(this.clear>=this.goal+9)+(this.elapsed<=this.time*.55):0}
    free(x,y){
      return x>=R&&y>=R&&x<=N-R&&y<=N-R&&!this.rocks.some(([a,b,r])=>sq(a-x,b-y)<(r+R)**2-.00001)
    }
    add(i,n){
      const z=this.zone[i]
      if(z===2){this.sent+=n;return}
      const old=this.mass[i]
      this.mass[i]=old+n
      if(z!==1)this.covered+=(old+n>0)-(old>0)
      if(z>=4){
        let a=this.bayMass[z-4]
        this.bayMass[z-4]+=n
        this.blocked+=(a+n>0)-(a>0)
      }
    }
    // Sweep the footprint into a rounded wave in front. Stage before writing
    // so a cell cannot be pushed twice because of iteration order.
    push(dx,dy){
      const x=this.x,y=this.y,w=this.width,rad=Math.ceil(w+2),moves=[]
      let load=0
      for(let j=Math.max(0,Math.floor(y)-rad);j<=Math.min(N-1,y+rad);j++)
        for(let i=Math.max(0,Math.floor(x)-rad);i<=Math.min(N-1,x+rad);i++){
          const k=j*N+i,n=this.mass[k]
          if(!n)continue
          const u=i+.5-x,v=j+.5-y,l=u*dx+v*dy,t=v*dx-u*dy
          if(l< -3||l>8.4||Math.abs(t)>w||l>8.4-1.6*(t/w)**2)continue
          let dest=k
          // Trace the push to the lip, stopping at solid objects, edges or the depot.
          for(let a=l+.76;a<10.25-1.6*(t/w)**2;a+=.76){
            let bx=Math.floor(x+dx*a-dy*t),by=Math.floor(y+dy*a+dx*t),b=bx+by*N
            if(bx<0||bx>=N||by<0||by>=N||this.zone[b]===3)break
            dest=b
            if(this.zone[b]===2)break
          }
          if(k!==dest){moves.push(k,dest,n);load+=n}
        }
      for(let s=0;s<moves.length;s+=3){
        const k=moves[s],b=moves[s+1],n=moves[s+2]
        this.add(k,-n)
        // Heavy banks spill toward the lighter shoulder of the blade.
        let f=b+Math.round(dx)*N-Math.round(dy),g=b-Math.round(dx)*N+Math.round(dy)
        let other=this.mass[f]<this.mass[g]?f:g
        if(this.mass[b]+n>34 && this.mass[other]<this.mass[b] && Math.abs(other%N-b%N)<=1 &&
           this.zone[other]!==3 && (other%N+.5-x)*dx+((other/N|0)+.5-y)*dy>6){
          const spill=Math.floor(n*.38)
          this.add(other,spill);this.add(b,n-spill)
        }else this.add(b,n)
      }
      if(load)this.version++
      this.drag=Math.min(1,load/320)
    }
    sweep(){
      if(this.charge<1||this.result)return 0
      let amount=0
      for(let i=0;i<this.mass.length;i++){
        const n=this.mass[i]
        if(n&&sq((i%N)+.5-this.x,(i/N|0)+.5-this.y)<=this.reach**2){
          this.add(i,-n);amount+=n
        }
      }
      if(amount){this.sent+=amount;this.charge=0;this.version++;this.started=true;this.check()}
      return amount
    }
    check(){
      if(this.ready&&sq(this.x-90,this.y-this.end)<8.5**2)this.result='win'
    }
    tick(dt,target){
      if(this.result||!this.started)return
      this.elapsed=Math.min(this.time,this.elapsed+dt)
      if(this.elapsed>=this.time){this.result='loss';return}
      if(!target)return
      let length=Math.min(dt*this.speed*(1-this.grip*this.drag),Math.hypot(target.x-this.x,target.y-this.y))
      while(length>.001&&!this.result){
        let a=target.x-this.x,b=target.y-this.y,d=Math.hypot(a,b)
        if(d<.05)break
        const step=Math.min(length,.7,d)
        length-=step
        let x=clamp(this.x+a*step/d,R,N-R),y=clamp(this.y+b*step/d,R,N-R)
        for(const [cx,cy,r] of this.rocks){
          let dist=Math.hypot(x-cx,y-cy)
          if(dist<r+R){
            x=cx+(x-cx)*(r+R)/dist
            y=cy+(y-cy)*(r+R)/dist
          }
        }
        let moved=Math.hypot(x-this.x,y-this.y)
        if(moved<.001||!this.free(x,y))break
        this.angle=Math.atan2(y-this.y,x-this.x)
        this.x=x;this.y=y;this.distance+=moved
        this.charge=Math.min(1,this.charge+moved/this.cycle)
        this.push(Math.cos(this.angle),Math.sin(this.angle))
        this.check()
      }
    }
  }
  globalThis.SnowField=Field
})()
