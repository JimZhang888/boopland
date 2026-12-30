// Original pencil sprites. World coordinates refer to the point just in front of the boots.
(function(){
const {clamp,dist,trajectory,runs,shootable,home}=LastPass;
const TAU=Math.PI*2,ink='#624933',cream='#fff6df',teal='#287c79',gold='#edb14b';
function art(c){
  const pen=(color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round'};
  function oval(x,y,w,h,color,stroke,width=1.2,angle=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);
    if(color){c.fillStyle=color;c.fill()}if(stroke){pen(stroke,width);c.stroke()}
  }
  function shape(d,fill,line=ink,w=1.2){
    const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(line){pen(line,w);c.stroke(p)}
  }
  function line(ax,ay,bx,by,col,w=1.3){pen(col,w);c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke()}
  function wash(y,Y,a,b){const g=c.createLinearGradient(0,y,0,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g}
  function words(s,x,y,sz,col){c.fillStyle=col;c.font='bold '+sz+'px Georgia, serif';c.textAlign='center';c.fillText(s,x,y)}
  function ball(x,y,r,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r/10,r/10);
    oval(0,0,10,10,wash(-8,9,'#fffdf5','#d4d6c2'),'#3e4139',1.1);
    c.save();c.clip();
    shape('M-4 -1L-.5 -4L3 -1L2 3L-2 3Z','#414a47','#414a47',.5);
    for(let i=0;i<5;i++){
      c.rotate(TAU/5);shape('M0 -3.5L0 -7 M-3 -10L0 -7L4 -10L0 -12Z','#474e49','#474e49',.7);
    }
    c.restore();oval(-3,-5,3,1.4,'#fff9',null,0,-.5);c.restore()
  }
  function player(x,y,team,index,face=1,stride=0,kick=0,size=1,lean=0){
    const keeper=team===2, enemy=team===1;
    const kit=keeper?'#e3a438':enemy?'#c7694e':teal;
    const fur=keeper?'#bd8b5d':enemy?'#da8344':['#eaac60','#ece2c3','#adada1'][index];
    const base=keeper?'#d5a671':enemy?'#eea15a':['#ffcf87','#fff6de','#d9d6c6'][index];
    c.save();c.translate(x,y-4*size);c.scale(face*size,size);c.rotate(lean);
    if(!keeper){
      shape(enemy?'M-7 -9 Q-18 -5 -21 -21Q-10 -18 -7 -9Z':'M-6 -9 Q-21 -8 -19 -17 Q-18 -21 -15 -18 Q-16 -12 -5 -13Z',fur);
      if(enemy)shape('M-21 -21L-14 -18L-16 -15L-13 -15L-17 -12Q-21 -16 -21 -21',cream,null)
    }
    for(const i of [-1,1]){
      c.save();c.translate(4*i,-7);c.rotate(-(i>0?kick:-kick*.43)-stride*i*.76);
      shape('M-2 0L-2 6L2 6L2 0',cream);
      line(-1,3,1.5,3,kit,1.3);
      shape('M-3 4.8Q-.5 5.7 2 4.8 Q7 5 6 8L-3 8Z','#504c42');
      line(.2,5,1,6,cream,.6);c.restore()
    }
    shape('M-8 -12 L-7 -5L-1 -5L0 -7 L1 -5L7 -5L8 -12Z',keeper?'#92623f':enemy?'#825441':'#385365');
    for(let i of [-1,1]){
      c.save();c.scale(i,1);c.translate(5,-16);c.rotate(keeper?-1:-stride*i*.7-kick*.5);
      shape('M0 -3 Q5 -3 8 2L4 5L0 2',kit);line(4,4,7,1,cream,1.4);
      oval(7,5,keeper?4:2.6,3.5,keeper?cream:base,ink,1,-.65);
      if(keeper)line(7,3,8,5,'#bfab87',.7);c.restore();
    }
    shape('M-8 -18Q0 -22 8 -18L8 -9Q0 -7 -8 -9Z',kit);
    shape('M-5 -18L0 -15L5 -18 M-7 -10Q0 -9 7 -10',null,cream,.95);
    if(!keeper){c.save();c.scale(face,1);words((enemy?[2,4,5,6,8]:[7,9,11])[index],0,-10.6,6,cream);c.restore()}
    c.save();c.translate(1,-26);c.rotate(kick*-.13);
    for(const i of [-1,1]){
      c.save();c.scale(i,1);
      if(keeper){oval(10,-7,5,5,fur,ink);oval(10,-7,3,3,'#926446')}
      else {shape(enemy?'M4 -6L12 -16L13 -2':'M3 -7Q8 -13 12 -12L13 -1',fur);shape('M6 -7L11 -10L11 -4','#e89880',null)}
      c.restore()
    }
    shape('M-12 -4Q-9 -11 0 -10Q10 -10 13 -4Q16 2 11 6Q7 10 0 9Q-12 10 -13 3Q-14 0 -12 -4Z',wash(-9,7,base,fur));
    if(!keeper&&!enemy){
      for(let i=-1;i<=1;i++)shape('M'+(i*4-2)+' -9q1 6 2 5l1 -5','#81503170',null);
      line(-12,0,-9,1,'#82503891');line(-12,3,-9,3,'#82503891')
    }
    if(enemy)shape('M-13 0Q-4 -1 2 4Q8 -1 13 1Q11 8 2 9Q-11 9 -13 0',cream,null);
    else oval(2,4,7,4.6,'#fff3da');
    for(let i of [-1,1]){
      oval(2+5.4*i,.4,1.27,1.7,'#483624');oval(2.35+5.4*i,-.35,.43,.43,'#fff');
      oval(2+8*i,3,2.3,1.2,'#d8775d80');
      if(!keeper&&!enemy){line(2+8*i,3,2+14*i,2,'#724933',.7);line(2+8*i,4,2+13*i,5,'#724933',.7)}
      if(enemy)line(2+4*i,-2.3,2+7*i,-3.4,ink,.85)
    }
    shape('M.8 2L3.5 2L2 3.5Z',ink,ink,.6);
    shape('M-.5 4Q.8 5 2 3.5Q3 5 4.5 4',null,ink,.7);
    if(keeper)shape('M-12 -5Q0 -11 12 -5L11 -2Q0 -6 -12 -2Z',gold);
    c.restore();c.restore();
  }
  function net(x,y,w,h){
    c.save();c.translate(x,y);c.scale(w/152,h/39);
    shape('M0 0L9 -38H143L152 0Z','#f4ecceaa','#a59876',1.8);
    for(let i=1;i<15;i++)line(i*152/15,0,9+i*134/15,-38,'#988b6e99',.8);
    for(let i=1;i<5;i++)line(2*i,-7*i,152-2*i,-7*i,'#988b6e99',.85);
    shape('M0 0L9 -38H143L152 0',null,'#82765e',6);
    shape('M0 0L9 -38H143L152 0',null,'#fff9e8',4);
    for(const i of [0,152])oval(i,0,3.5,3.5,cream,ink);
    c.restore()
  }
  function paper(w,h,count){
    let seed=701;
    function r(){seed=(Math.imul(16807,seed)>>>0)%2147483647;return seed/2147483647}
    for(let i=0;i<count;i++){const x=w*r(),y=h*r();line(x,y,x+r()*2,y-r()*1.8,i%2?'#65472415':'#fff9ed35',.55+r()*.86)}
  }
  function pitch(){
    c.fillStyle='#f7efd9';c.fillRect(0,0,400,480);
    c.fillStyle=wash(42,474,'#bad1a5','#a9c7a3');c.fillRect(4,41,392,439);
    for(let i=0;i<8;i+=2){c.fillStyle='#eaf5c42c';c.fillRect(4,54+53*i,392,53)}
    const chalk='#ffffecda';
    shape('M10 474V54H390V474H10M46 54V209H354V54M110 54V122H290V54 M133 209Q200 275 267 209 M126 474Q200 358 274 474',null,chalk,2.6);
    oval(200,165,3.4,3.4,chalk);
    shape('M10 474V55L390 54L391 474M46 54L47 209L354 210L353 54',null,'#fffae8',.7);
    for(const x of [10,390]){
      c.save();c.translate(x,54);c.scale(x===10?1:-1,1);line(0,0,0,-31,ink,1.4);
      shape('M0 -31 Q6 -35 14 -31L23 -32Q19 -23 0 -21Z','#d67655',ink,.9);c.restore()
    }
    net(124,54,152,39);paper(400,480,8400)
  }
  function paint(s,m,fx={}){
    const owner=s.us[s.owner], plan=s.result==='plan'&&!fx.anim;
    if(plan&&!shootable(s)){
      c.setLineDash([5,6]);line(20,338,380,338,'#856844ad',1.65);c.setLineDash([]);
      for(let x of [28,372])shape('M'+(x-4)+' 330l4 -6l4 6',null,'#80643e',2)
    }
    if(plan){
      for(const r of runs(s,m)){
        if(r.len<3)continue;
        const end=r.path.at(-1);
        c.setLineDash([5,5]);pen('#22675e',3.2);c.beginPath();for(const p of r.path)c.lineTo(p.x,p.y);c.stroke();c.setLineDash([]);
        oval(end.x,end.y,13,13,'#feffe2b3',teal,2);oval(end.x,end.y,4,4,teal)
      }
      if(shootable(s)){
        for(let x of [138,262]){oval(x,53,11,11,'#fff8d9cc','#976127',1.7);oval(x,53,5,5,'#d88740')}
      }
      if(fx.pass){
        const {to,curl,lob}=fx.pass,end=runs(s,m)[to].path.at(-1);
        c.beginPath();
        for(let i=0;i<=40;i++){
          const p=LastPass.passPoint(owner,end,curl,i/40);
          c.lineTo(p.x,p.y-(lob?26*Math.sin(i*Math.PI/40):0))
        }
        pen('#22665f',8);c.stroke();
        c.setLineDash([8,5]);pen('#fff3aa',4);c.stroke();c.setLineDash([]);
        oval(end.x,end.y,22,15,null,'#ffe889',3);
      }
      if(fx.shot){
        const end={x:fx.shot.x,y:home};
        c.setLineDash([6,6]);c.beginPath();pen('#fffce9',4);
        for(let t=0;t<=1;t+=.02){let p=trajectory(owner,end,fx.shot.bend,t);c.lineTo(p.x,p.y)}
        c.stroke();c.setLineDash([]);oval(end.x,home,7,7,Math.abs(end.x-200)<=70?'#f9c34e':'#c32',ink)
      }
      if(fx.hint){
        const hint=fx.hint;
        c.setLineDash([4,7]);line(owner.x,owner.y,hint.x,hint.y,'#fffde5',3);c.setLineDash([]);
        oval(hint.x,hint.y,22+fx.pulse*3,22+fx.pulse*3,null,'#fffbe7',2.8)
      }
    }
    for(let j=0;j<(fx.tail||[]).length;j++){let p=fx.tail[j];oval(p.x,p.y-p.z*.42,2+j*.45,2+j*.45,'#fffde2ad')}
    const everyone=[...s.us.map((p,i)=>({...p,i,t:0})),...s.them.map((p,i)=>({...p,i,t:1})),{x:s.g,y:81,i:0,t:2}];
    for(const p of everyone){
      oval(p.x-2,p.y-5,18,6,'#33513647');
      if(p.t===0&&plan){
        const own=p.i===s.owner;
        oval(p.x,p.y-9,own?24:21,own?19:15,own?'#fff7b17a':'#fff7ce49',own?'#fffadb':'#27796f',own?3:1.6);
        if(own)shape('M'+(p.x-7)+' '+(p.y-56)+'h14l-7 9Z',gold,ink)
      }
    }
    for(const p of everyone.sort((a,b)=>a.y-b.y)){
      const moving=fx.anim&&(p.t===1||p.t===0&&fx.active?.[p.i]), dive=p.t===2&&fx.dive;
      const strike=p.t===0&&p.i===fx.kicker?fx.kick:0;
      const dir=(p.t===0&&p.i===s.owner&&plan?p.x<200:s.ball.x>p.x)?1:-1;
      player(p.x,p.y,p.t,p.i,dir,moving?Math.sin(fx.step*.55+p.i):0,strike,1.08,dive?1:0)
    }
    const offset=plan||fx.wait?13:0;
    let b=s.ball;
    if(s.result==='goal'){
      // Follow through into the net, then settle as the mesh recoils.
      const u=clamp((fx.netAge??15)/15,0,1);
      const rise=1-Math.exp(-u*4)*Math.cos(u*7.5);
      b={...b,y:b.y-15*rise};
      for(let i=-1;i<2;i++){
        const x=b.x+i*6;
        shape('M'+x+' 54Q'+(x+(x-200)*.08*rise)+' '+b.y+' '+(x+(200-x)*.12)+' 16',null,'#fff6dbb0',1.5)
      }
    }
    oval(b.x-1+offset,b.y,10,3.8,'#4e493954');
    ball(b.x+offset,b.y-b.z*.42-3,9+b.z*.04,fx.step*.21||0);
    if(s.result==='goal'){
      for(let i=0;i<17;i++){
        const f=i/17*TAU;
        line(b.x+Math.cos(f)*16,b.y+Math.sin(f)*16,b.x+Math.cos(f)*(20+i%4*3),b.y+Math.sin(f)*(20+i%4*3),i%2?'#fff9e9':'#d58f3a',2.5)
      }
    }
  }
  return {pitch,paint,player,net,ball,paper,line,oval,shape,wash};
}
window.PitchInk=art;
})();
