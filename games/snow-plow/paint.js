(() => {
  'use strict'
  const sprites={}
  const loaded=Promise.all(['truck','cone','bush','rail'].map(name=>{
    const img=sprites[name]=new Image()
    img.src=name+'.webp'
    return img.decode()
  }))
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const TAU=Math.PI*2
  function layer(size){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=size
    const ctx=canvas.getContext('2d')
    ctx.scale(size/104,size/104)
    ctx.translate(4,4)
    ctx.lineJoin=ctx.lineCap='round'
    return ctx
  }
  function box(c,x,y,w,h,r,col,border,line=.32){
    c.beginPath();c.roundRect(x,y,w,h,r)
    c.fillStyle=col;c.fill()
    if(border){c.strokeStyle=border;c.lineWidth=line;c.stroke()}
  }
  function disk(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()
  }
  function line(c,pts,col,width=.4,dash=[]){
    c.beginPath()
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=width;c.stroke();c.setLineDash([])
  }
  function base(f){
    const c=layer(1040)
    let seed=f.level+29
    function rand(){seed=seed*16807%2147483647;return seed/2147483647}
    box(c,-3,-2.6,102,102,5,'#94917c55')
    box(c,-3,-3,102,102,5,'#ebdcc2','#8f8068')
    box(c,-1,-1,98,98,3,['#8ea5ad','#96a7a6','#83aca3','#bfa893'][f.theme],'#736c5f')
    const paint='#fff6d99e'
    for(let i=0;i<4;i++){
      c.rotate(0)
      for(let a=3;a<96;a+=7){
        line(c,[a,-2.8,a,-1.2],'#a8977c88',.25)
        line(c,[a+.26,-2.75,a+.26,-1.4],'#fff8e4',.25)
      }
      c.translate(96,0);c.rotate(Math.PI/2)
    }
    if(f.theme===0){
      for(let y of [7,89])line(c,[1,y,95,y],paint,.9)
      for(let y of [34,62])line(c,[1,y,95,y],paint,.85,[7,5])
      for(let y=11;y<88;y+=5)line(c,[70,y,78,y],paint,2.4)
    }else if(f.theme===1){
      for(let y of [7,89]){
        line(c,[6,y,90,y],paint,.8)
        for(let i=6;i<=90;i+=14)line(c,[i,y,i,y===7?31:65],paint,.8)
      }
      for(let x of [24,64])line(c,[x,48,x+9,48,x+5,44,x+9,48,x+5,52],paint,1.25)
    }else if(f.theme===2){
      box(c,8,8,80,80,2,'#0000',paint,.7)
      box(c,33,33,30,30,15,'#0000',paint,.7)
      line(c,[48,8,48,88],paint,.7)
      for(let y of [8,66])box(c,25,y,46,22,1,'#b97f6044',paint,.7)
    }else{
      for(let j=0;j<96;j+=8)for(let i=j%16?0:-8;i<96;i+=16){
        box(c,Math.max(0,i),j,Math.min(16,i<0?8:96-i),8,.6,rand()<.45?'#fce5c31f':'#fff0','#93776470',.25)
      }
    }
    for(let i=0;i<22000;i++)disk(c,rand()*96,rand()*96,rand()*.18,i%2?'#44362317':'#fffae825')
    return c.canvas
  }
  // Smoothed depth and gradient shading keep small mounds legible while the
  // discrete grid remains the sole source of mass and scoring.
  function bank(f,c){
    const w=100,h=new Float32Array(w*w),blur=new Float32Array(w*w)
    for(let k=0;k<9216;k++){
      let m=f.mass[k]
      if(!m)continue
      let i=(k%96)+2+((k/96|0)+2)*w
      h[i]=1+Math.log2(m)*.63
    }
    for(let i=w+1;i<h.length-w-1;i++)blur[i]=(h[i-1]+h[i]*2+h[i+1])*.25
    for(let i=w+1;i<h.length-w-1;i++)h[i]=(blur[i-w]+blur[i]*2+blur[i+w])*.25
    const data=c.createImageData(w,w),p=data.data
    for(let i=w;i<h.length-w;i++){
      const z=h[i]
      if(!z)continue
      let s=(h[i+w]-h[i-w])*.66+(h[i+1]-h[i-1])*.4
      let d=Math.min(76,Math.max(-7,Math.max(0,1-z)*72-40*s+(z>1?9:2)))
      p[i*4]=248-d*1.12;p[i*4+1]=251-d*.62;p[i*4+2]=252-d*.23;p[i*4+3]=Math.min(255,z*530)
    }
    c.putImageData(data,0,0)
  }
  class View{
    static loaded=loaded
    constructor(canvas){
      this.canvas=canvas
      this.snow=layer(100)
    }
    reset(field){
      this.f=field;this.base=base(field);this.moved=-1;this.ver=-1;this.tracks=[];this.effect=null
      this.draw()
    }
    resize(){
      const size=Math.min(1560,Math.round(this.canvas.clientWidth*Math.min(3,devicePixelRatio)))
      if(!size)return
      this.canvas.width=this.canvas.height=size
      if(this.f)this.draw()
    }
    draw(target){
      const c=this.canvas.getContext('2d'),f=this.f,scale=this.canvas.width/104
      c.setTransform(scale,0,0,scale,scale*4,scale*4)
      c.lineJoin=c.lineCap='round'
      c.clearRect(-4,-4,104,104)
      c.drawImage(this.base,-4,-4,104,104)
      const {x,y,angle}=f
      if(f.distance-this.moved>=2){
        this.tracks.push({x,y,angle});this.moved=f.distance
        if(this.tracks.length>120)this.tracks.shift()
      }
      for(let i=0;i<this.tracks.length;i++){
        const t=this.tracks[i],a=Math.sin(t.angle),b=Math.cos(t.angle)
        c.globalAlpha=.23*Math.min(1,(120-this.tracks.length+i)/50)
        for(let l of [-4.5,4.5])line(c,[t.x-a*l,t.y+b*l,t.x-a*l+.75*b,t.y+b*l+.75*a],'#435666',1.65)
      }
      c.globalAlpha=1
      if(this.ver!==f.version){bank(f,this.snow);this.ver=f.version}
      c.drawImage(this.snow.canvas,-2.5,-2.5,100,100)
      // The tall caps of packed banks sit above the continuous powder layer.
      for(let pass=0;pass<2;pass++)for(let i=9215;i>=0;i--){
        let n=f.mass[i]
        if(n<5)continue
        const px=i%96+.5,py=(i/96|0)+.5,r=Math.min(2.8,.52+Math.log2(n)*.31)
        if(!pass)disk(c,px,py+.24,r,'#92b2cb')
        else{
          disk(c,px,py-.32,r*.97,'#d8e9f5')
          disk(c,px+.12,py-.56,r*.86,'#faffff')
          if(i%3===0)disk(c,px-r*.74,py-.22,r*.53,'#f6fbff')
        }
      }
      for(let i=0;i<132;i++){
        const px=(i*719%937)/10+1,py=(i*i*147%929)/10+1
        if(f.mass[Math.floor(px)+96*Math.floor(py)]<1)continue
        if(i%4===0){
          line(c,[px-.62,py,px+.62,py],'#a8c4daaf',.22)
          line(c,[px,py-.7,px,py+.7],'#a8c4daaf',.22)
        }else line(c,[px,py,px+.52,py+.13,px+.84,py-.03],'#afcddd91',.24)
      }
      const [u,v]=f.depot
      disk(c,u,v,8.6,'#eefaff')
      disk(c,u,v,8,'#669bb4')
      c.beginPath();c.arc(u,v,7.2,0,TAU);c.strokeStyle='#fff';c.lineWidth=.32;c.setLineDash([1,.8]);c.stroke();c.setLineDash([])
      for(let j=0;j<6;j++){
        c.save();c.translate(u,v);c.rotate(Math.PI*j/3)
        line(c,[0,0,0,5],'white',.75);line(c,[-1.7,3.9,0,2.5,1.7,3.9],'white',.72)
        c.restore()
      }
      f.bays.forEach(([a,b],i)=>{
        let bad=f.bayMass[i]>0
        c.setLineDash([1.5,.8]);box(c,a-8,b-8,16,16,2,bad?'#ed77554f':'#fb956427','#c45a44',.55);c.setLineDash([])
        for(let j=-6;j<7;j+=4)line(c,[a+Math.max(-7,j-4),b+Math.min(7,4+j),a+Math.min(7,j+4),b+Math.max(-7,j-4)],'#d6775777',.42)
        disk(c,a,b,3.5,bad?'#c44c32':'#518573')
        if(bad){line(c,[a,b-1.9,a,b+.35],'white',.8);disk(c,a,b+1.66,.48,'white')}
        else line(c,[a-1.75,b,a-.5,b+1.22,a+1.85,b-1.5],'white',.72)
      })
      for(let [a,b,r] of f.rocks){
        disk(c,a,b+.75,r,'#53555340')
        const item=[sprites.cone,sprites.rail,sprites.cone,sprites.bush][f.theme]
        const w=r*2.16,h=w*item.height/item.width
        c.drawImage(item,a-w/2,b-h/2-.5,w,h)
      }
      const e=f.end,col=f.ready?'#37845e':'#897e6b'
      box(c,83.5,e-8,15,16,2,f.ready?'#cde9c6':'#fff3d4',col,.45)
      for(const b of [e-7,e+5])for(let i=0;i<5;i++)box(c,85+2.5*i,b,2.5,2,0,i%2?col:'#fff9e6')
      line(c,[87,e,95,e,92,e-3,95,e,92,e+3],col,1.5)
      if(target){
        let tx=Math.max(1,Math.min(95,target.x)),ty=Math.max(1,Math.min(95,target.y))
        line(c,[x,y,tx,ty],'#4d736e99',.58,[1.1,1.2])
        disk(c,tx,ty,1.45,'#456b65');disk(c,tx,ty,.82,'#fff9e6')
      }
      // Fold the outer blade tips when tight against the curb.
      const sideX=Math.abs(Math.sin(angle)),sideY=Math.abs(Math.cos(angle))
      const frontX=x+8.7*Math.cos(angle),frontY=y+8.7*Math.sin(angle)
      const span=Math.min(f.width,(3.65+Math.min(frontX,96-frontX))/(sideX||1e-6),
        (3.65+Math.min(frontY,96-frontY))/(sideY||1e-6))
      c.save();c.translate(x,y);c.rotate(angle-Math.PI/2)
      box(c,-6,-9,12,18,4,'#253c4f49')
      if(span>6.3)box(c,-span,5.7,2*span,3,1,'#ed6543','#a74529')
      c.drawImage(sprites.truck,-6.25,-10.4,12.5,19.25)
      if(f.drag&&!reduced.matches&&target)for(let i=0;i<10;i++){
        const k=(f.distance/7+i*.73)%1
        disk(c,(i%2?1:-1)*(f.width-2+k*3),8+k*3,1.24*(1-k),'#ffffffd9')
      }
      c.restore()
      if(this.effect){
        let t=(performance.now()-this.effect.t)/530
        if(t>=1||reduced.matches)this.effect=null
        else{
          const start=this.effect
          c.globalAlpha=1-t
          c.beginPath();c.arc(start.x,start.y,1+f.reach*t,0,TAU);c.strokeStyle='#44b3b7';c.lineWidth=1;c.stroke()
          c.globalAlpha=1
          for(let i=0;i<11;i++){
            const a=Math.max(0,t*1.3-i*.03)
            if(a<1)disk(c,start.x+(u-start.x)*a+Math.sin(i*8)*2,start.y+(v-start.y)*a-11*Math.sin(Math.PI*a),1.6-i*.07,'#f7feff')
          }
        }
      }
    }
  }
  globalThis.SnowView=View
})()
