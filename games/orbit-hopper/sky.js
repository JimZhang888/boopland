/* The paper sky is repainted only on a resize or chapter change. */
function paintSky(w,h,dpr,chapter) {
  const surface=document.createElement('canvas')
  surface.width=Math.round(w*dpr); surface.height=Math.round(h*dpr)
  const c=surface.getContext('2d')
  c.scale(dpr,dpr)
  let seed=321+chapter*44
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const grain=document.createElement('canvas')
  grain.width=grain.height=160
  const g=grain.getContext('2d')
  for(let i=0;i<17000;i++){
    g.fillStyle=rand()>.2?'#8a5a3544':'#c7b99480'
    g.fillRect(rand()*160,rand()*160,rand()*.9+.2,rand()+.3)
  }
  for(let i=0;i<140;i++){
    g.fillStyle='#ae8a6055';g.fillRect(rand()*160,rand()*160,rand()*4,.6)
  }
  document.body.style.setProperty('--grain','url('+grain.toDataURL()+')')
  c.lineCap=c.lineJoin='round'
  function cloud(x,y,s,tint){
    c.save();c.translate(x,y);c.scale(s,Math.abs(s))
    const b=new Path2D('M-20 0Q25 -70 73 -49C90 -102 168 -91 181 -54 Q219 -67 234 -38 Q278 -50 306 -20 Q370 -29 388 3 Q441 7 453 24L-20 24Z')
    c.fillStyle=tint;c.fill(b)
    c.strokeStyle='#a07b5933';c.lineWidth=1.2;c.stroke(b)
    c.fillStyle='#fffbed';c.fill(new Path2D('M-4 3Q42 -47 86 -27 Q111 -67 160 -47 Q187 -51 212 -21 Q243 -31 275 -5 Q323 -12 338 23H-5Z'))
    c.strokeStyle='#b595734a';c.stroke(new Path2D('M20 -16Q55 -39 86 -27Q97 -46 122 -49M175 -36Q196 -35 204 -23 M263 -13L277 -4'))
    c.restore()
  }
  const size=Math.min(1.6,Math.min(w,h)/510)
  cloud(-70*size,h+4,size*1.48,'#d7e5df')
  cloud(w+56*size,h+6,-size*1.15,'#f7dec4')
  const tint=['#b8d9da','#dfcbc0','#e7c2bb','#cac6dc','#c7d7be'][chapter]
  function constellation(x,y,scale,flip){
    const pts=[[-64,13],[-34,-14],[-14,-6],[8,-25],[33,-18],[65,16]]
    c.save();c.translate(x,y);c.scale(scale,flip*scale);c.strokeStyle='#92715754';c.lineWidth=1.3
    c.setLineDash([3,5]);c.beginPath()
    pts.forEach(([a,b])=>c.lineTo(a,b));c.stroke();c.setLineDash([])
    pts.forEach(([a,b],i)=>{
      if(i%3===1) Ink.glitter(c,a,b,.7,'#f3d497','#bc996c')
      else{c.beginPath();c.arc(a,b,2.5,0,7);c.fillStyle=tint;c.fill();c.stroke()}
    });c.restore()
  }
  constellation(w*.17,h*.15,size,1)
  constellation(w*.85,h*.77,size*.9,-1)
  for(let i=0;i<Math.min(240,55+w*h/4500);i++){
    const x=rand()*w,y=rand()*h
    if(Math.abs(x-w/2)<w*.18 && (y<h*.1||y>h*.8))continue
    const r=rand()
    if(r>.87) Ink.glitter(c,x,y,(.42+rand()*.48)*size,rand()<.6?'#f2cc8c':tint,'#b6936685')
    else {
      c.beginPath();c.arc(x,y,(rand()*1.6+.6)*size,0,7)
      c.fillStyle=r<.35?tint:'#d6ab737f';c.fill()
    }
  }
  function comet(x,y,k) {
    c.save();c.translate(x,y);c.rotate(-.41);c.scale(k,k)
    c.fillStyle='#eab77e4d';c.fill(new Path2D('M0 -6L87 0L0 6Z'))
    c.strokeStyle='#b58b5f80';c.stroke(new Path2D('M0 -6L67 -2M15 6L88 2M27 -10L44 -8'))
    Ink.star(c,0,0,19,.12);c.restore()
  }
  c.globalAlpha=.58;comet(.82*w,.15*h,size*.81);comet(.09*w,.72*h,size*.67)
  return surface
}
