/* Orthographic table. The same cuboid axes and corner positions are used
 * by the collision solver and by the painted domino faces. */
const TableArt = (() => {
  'use strict';
  const {row,offset,box,axis,dir,same}=Cascade;
  const mouse=new Image();
  mouse.src='mouse.webp';
  const tau=2*Math.PI, ink='#795438';
  const paints={
    start:['#ffad85','#e26445','#ad4a35','#873a25'],
    fixed:['#93cec2','#59a499','#38776e','#33574b'],
    tile:['#ffe093','#eda64b','#c87536','#944f28'],
    fork:['#cab4df','#a384c2','#775688','#674569']
  };
  const crops=[[32,83,540,460],[605,87,620,455],[80,586,484,575],[675,605,471,575]];
  const project=([x,y,z])=>[x*.94-y*.342,.878*(y*.94+x*.342)-.478*z];
  const base=p=>[p.x/2,p.y*row,0];
  const peg=p=>project(base(p));
  function layout(grid,w,h,run){
    const ps=grid.map(peg),xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]);
    let x0=Math.min(...xs)-.64,x1=Math.max(...xs)+.64,y0=Math.min(...ys)-1.13,y1=Math.max(...ys)+.65;
    // Leave room for a missed domino to fall outwards, including at a corner.
    if(run)for(const b of run.bodies){
      if(!b.a)continue;
      const [u,v]=project(offset(b.p,axis[b.d],b.h*Math.sin(b.a)));
      x0=Math.min(x0,u-.43);x1=Math.max(x1,u+.43);
      y0=Math.min(y0,v-.51);y1=Math.max(y1,v+.4)
    }
    const width=x1-x0,height=y1-y0;
    const scale=Math.min((w-10)/width,(h-14)/height,118);
    const x=(w-scale*width)/2,y=(h-scale*height)/2-2;
    return {x,y,scale,width,height,x0,y0,
      point(p){const [u,v]=peg(p);return [x+(u-x0)*scale,y+(v-y0)*scale]}};
  }
  function brush(c){
    function paint(fill,stroke,width=.018){
      if(fill){c.fillStyle=fill;c.fill()}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
    }
    function oval(x,y,rx,ry,f,s,w){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);paint(f,s,w)}
    function path(d,f,s,w=.018){
      const p=new Path2D(d);
      if(f){c.fillStyle=f;c.fill(p)}
      if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
    }
    function rect(x,y,w,h,r,f,s,l){
      c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,l)
    }
    function wash(x,y,u,v,...colors){
      const g=c.createLinearGradient(x,y,u,v);
      colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));
      return g
    }
    function line([x,y],[u,v],stroke,width){
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,stroke,width)
    }
    return {paint,oval,path,rect,wash,line};
  }
  function table(c,grid,l){
    const {width:w,height:h,x0,y0}=l;
    const {rect,line,oval,wash}=brush(c);
    c.save();
    c.translate(x0,y0);
    const r=.32;
    rect(.02,.08,w,h,r,'#7150352a');
    rect(0,.045,w,h,r,'#cc9057','#916343',.023);
    rect(0,0,w,h,r,wash(0,0,.5,h,'#ffebba','#e6b57c','#f5cf98'),'#92633d',.023);
    rect(.055,.047,w-.11,h-.106,.28,null,'#fff5d3',.025);
    rect(.145,.145,w-.29,h-.29,.2,wash(0,0,w*.3,h,'#f4e1be','#fdf3d9','#fdf5e4','#f9e9c9'),'#a87852',.022);
    rect(.18,.18,w-.36,h-.36,.18,null,'#c69e693d',.036);
    for(const x of [.21,w-.21])for(const y of [.21,h-.21]){
      oval(x,y,.072,.072,'#d1a265',ink,.011);
      oval(x-.01,y-.012,.047,.047,'#fce4a6');
      line([x-.036,y+.026],[x+.032,y-.03],ink,.014);
    }
    let seed=41;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<185;i++){
      const x=.4+rand()*(w-.85),y=.4+rand()*(h-.8);
      line([x,y],[x+rand()*.075,y-.012],'#ae7c3923',.009);
      if(i<38){
        const b=i%2?h-.1:.098;
        line([x,b],[Math.min(w-.41,x+.33*rand()),b-.006],'#a7652e68',.011);
      }
    }
    c.restore();
    c.setLineDash([.043,.078]);
    for(const p of grid)for(let i=0;i<3;i++){
      const n=Cascade.next(p,i);
      if(grid.some(t=>same(t,n)))line(peg(p),peg(n),'#c8a16a6e',.014);
    }
    c.setLineDash([]);
    for(const p of grid){
      const [x,y]=peg(p);
      oval(x,y+.014,.105,.086,'#fffdf1');
      oval(x,y,.092,.075,'#d8bb87','#ba9563',.012);
      oval(x,y+.01,.075,.056,'#eed7ac');
    }
  }
  function sprite(c,index,x,y,w){
    if(!mouse.naturalWidth)return;
    const [u,v,b,h]=crops[index],f=mouse.width/1254;
    c.drawImage(mouse,u*f,v*f,b*f,h*f,x-w/2,y-w*h/b,w,w*h/b)
  }
  function bell(c,x,y,time){
    const {oval,path,wash,line}=brush(c);
    const lit=time>=0;
    c.save();c.translate(x,y);
    oval(0,.04,.398,.202,'#9153222d');
    oval(0,0,.35,.182,lit?'#6ca58a':'#cf7652',ink,.02);
    oval(0,-.047,.35,.164,lit?'#b2dcab':'#f6ae75',ink,.019);
    oval(0,-.047,.29,.125,null,'#fff0b9',.018);
    if(lit)c.rotate(Math.sin(time*.56)*Math.max(0,1-time/42)*.31);
    oval(0,-.08,.075,.063,'#b67932',ink);
    oval(0,-.575,.065,.068,'#fcc960',ink);
    path('M-.285 -.17 C-.16 -.25 -.31 -.55 -.01 -.56 C.24 -.57 .17 -.29 .28 -.17 Q.02 -.05 -.285 -.17Z',wash(-.22,-.43,.21,-.36,'#e89a31','#ffef9a','#ffc654','#d68a24'),ink,.022);
    path('M-.28 -.20 Q0 -.12 .28 -.20 Q.34 -.14 .27 -.12 Q0 -.04 -.27 -.12 Q-.34 -.14 -.28 -.2Z','#ffd76c',ink,.021);
    path('M-.135 -.34 Q-.117 -.46 -.048 -.48',null,'#fffcce',.043);
    if(lit){
      for(let i=0;i<7;i++){
        const a=-Math.PI+i*.52,r=.47+Math.min(time*.006,.15);
        line([Math.cos(a)*r,Math.sin(a)*r-.27],[Math.cos(a)*(r+.1),Math.sin(a)*(r+.1)-.27],'#c07823',.038);
      }
      path('M-.098 -.347 L-.02 -.275 .118 -.42',null,'#416a42',.06)
    }
    c.restore();
  }
  function arrow(c,p,d,color,bright=false){
    const {path}=brush(c),[x,y]=project(p),[u,v]=project(axis[d]);
    c.save();c.translate(x,y);c.transform(u,v,-v,u,0,0);
    if(bright)path('M.29 0 L.89 0',null,'#ab6e25a0',.046);
    path('M.27 -.087 Q.27 -.104 .3 -.097 L.50 -.013 Q.522 0 .5 .02 L.296 .102 Q.267 .11 .27 .085 L.3 0Z',color,'#fff7e4',.026);
    c.restore()
  }
  function domino(c,b,a,palette){
    const {oval,rect,line,wash}=brush(c);
    const {center,axes,ext}=box(b,a);
    const [light,middle,dark,edge]=palette;
    const faces=[];
    for(let j=0;j<3;j++){
      const [x,y,z]=axes[j],side=Math.sign(.478*(x*.342+y*.94)+.878*z);
      if(!side)continue;
      const h=j===2?1:2,w=j===0?1:0;
      const [ox,oy]=project(offset(center,axes[j],ext[j]*side));
      const [ux,uy]=project(axes[w]),[vx,vy]=project(axes[h]);
      faces.push({j,ox,oy,ux,uy,vx,vy,w:ext[w],h:ext[h]});
    }
    for(const f of faces){
      const {j,ox,oy,ux,uy,vx,vy,w,h}=f;
      c.save();c.transform(ux,uy,-vx,-vy,ox,oy);
      const gradient=j===2?wash(0,-h,0,h,'#fff4d9',light):j===0?wash(0,-h,0,h,middle,dark):wash(-w,-h,w,h,light,middle,middle,dark);
      rect(-w,-h,w*2,h*2,.034,gradient,edge,.025);
      rect(-w+.021,-h+.021,2*w-.042,2*h-.042,.028,null,'#fff5cc89',.014);
      if(j===1){
        line([-.81*w,0],[.8*w,.003],edge,.017);
        line([-.78*w,.014],[.78*w,.016],'#fff0ad97',.009);
        for(const [x,y] of [[0,-.52],[-.34,.3],[.34,.7]]){
          oval(x*w,y*h,.057,.061,edge);
          oval(x*w-.005,y*h-.012,.047,.047,'#fff6d9')
        }
        for(let n=0;n<6;n++){
          line([w*(.34+.10*n),h*.94],[w*(.76+.03*n),h*(.76+.03*n)],edge+'78',.009);
          line([-w*.91,-h*(.56+.055*n)],[-w*(.87-.079*n),-h*.91],'#fffcd46b',.008)
        }
        line([-.72*w,-.79*h],[-.72*w,-.38*h],'#fffad07a',.018)
      }else if(j===2){
        line([-.62*w,0],[.62*w,0],middle,.035)
      }else{
        for(let i=0;i<3;i++)line([-.023,h-.12-i*.04],[.023,h-.14-i*.04],edge+'85',.009);
      }
      c.restore()
    }
  }
  // When two silhouettes overlap, use a separating plane of the actual
  // solids to order them. Center depth alone reverses a fallen chain.
  function paintOrder(body,angle){
    const {dot,cross}=Cascade,eye=[.478*.342,.478*.94,.878];
    const list=body.map(b=>({...box(b,angle(b)),b,behind:[]}));
    for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
      const a=list[i],b=list[j],delta=a.center.map((x,k)=>x-b.center[k]);
      if(dot(delta,delta)>2.2)continue;
      const axes=a.axes.concat(b.axes);
      const test=n=>{
        const r=o=>o.ext[0]*Math.abs(dot(o.axes[0],n))+o.ext[1]*Math.abs(dot(o.axes[1],n))+o.ext[2]*Math.abs(dot(o.axes[2],n));
        return dot(n,n)>1e-10&&Math.abs(dot(n,delta))>=r(a)+r(b)-1e-8
      };
      if(axes.some(ax=>test(cross(ax,eye))))continue;
      const n=axes.find(test)||a.axes.flatMap(u=>b.axes.map(v=>cross(u,v))).find(test);
      if(!n)continue;
      if(dot(n,delta)*dot(n,eye)>0)a.behind.push(b);else b.behind.push(a)
    }
    const out=[];
    function emit(o){if(o.seen)return;o.seen=true;o.behind.forEach(emit);out.push(o.b)}
    list.forEach(emit);
    return out
  }
  function draw(c,m){
    const {tiles,fixed,l,run,t,grid,selected,hint,hover,phase}=m;
    const {oval,path,line}=brush(c);
    const body=run?run.bodies:Cascade.parts(tiles);
    const elapsed=id=>{const e=run?.events.find(e=>e.id===id);return e?t-e.time:-1};
    const angle=b=>run?run.frames[Math.min(run.frames.length-1,Math.floor(t))][b.i]:0;
    const start=tiles.find(p=>p.k==='start');
    const [sx,sy]=peg(start);
    for(const p of tiles){
      const [x,y]=peg(p),sel=selected===p;
      const pal=paints[p.k==='tile'&&fixed.includes(p)?'fixed':p.k];
      if(pal){
        oval(x,y,.34,.237,pal[0]+'80',pal[3]+'b3',.015);
        if(!fixed.includes(p)){
          c.setLineDash([.076,.044]);
          oval(x,y,.386,.296,null,pal[3],.025);c.setLineDash([]);
        }
      }
      if(m.draft?.includes(p))oval(x,y,.415,.352,'#ADE5BD6B','#187D61',.045);
      if(sel&&!run)oval(x,y,.44,.365,'#f9c05e60','#ce641f',.04);
    }
    if(hover)oval(...peg(hover),.37,.29,'#ffd26f8f','#bd713c',.026);
    if(hint){
      const [x,y]=peg(hint);
      c.setLineDash([.08,.048]);
      oval(x,y,.4,.31,'#fffaa7cc','#bc5c2e',.036);
      c.setLineDash([]);
      if(!tiles.some(p=>same(p,hint))) {
        line([x-.11,y],[x+.11,y],'#b36128',.043);
        line([x,y-.11],[x,y+.11],'#b36128',.043);
      }
    }
    for(const b of body){
      if(b.tile.k==='bell')continue;
      const a=angle(b),from=project(b.p),to=project(offset(b.p,axis[b.d],Math.sin(a)*b.h));
      line([from[0]-.08,from[1]+.035],[to[0]-.16,to[1]+.083],'#88502327',b.w*.77);
      
    }
    const onTop=paintOrder(body,angle);
    for(const b of onTop){
      const a=angle(b),p=b.tile;
      if(p.k==='bell')bell(c,...peg(p),elapsed(b.id));
      else domino(c,b,a,paints[p.k==='tile'&&fixed.includes(p)?'fixed':p.k]);
      const dt=elapsed(b.id);
      if(dt>=0&&dt<15&&b.id!==0&&!m.reduce){
        c.save();c.translate(...project(b.p));c.globalAlpha=1-dt/15;
        for(let i=0;i<3;i++){const u=i*.8-2.35;
          line([.33*Math.cos(u),-.57+.33*Math.sin(u)],[.47*Math.cos(u),-.57+.47*Math.sin(u)],'#cd793c',.032)}
        c.restore()
      }
    }
    // Keep the directional paint legible even when a raised block hides its peg.
    for(const b of body)if(b.tile.k!=='bell'&&angle(b)<.15&&(!hint||!same(hint,b.tile))){
      arrow(c,b.p,b.d,b.tile.k==='fork'?'#734682':b.tile.k==='start'?'#b73822':fixed.includes(b.tile)?'#276456':'#ae5120',selected===b.tile&&!run)
    }
    if(hint)for(const b of Cascade.parts([hint])){
      const target=project(offset(b.p,axis[b.d],.9));
      line(project(b.p),target,'#fff6d3',.086);
      line(project(b.p),target,'#c4582a',.044);
      arrow(c,b.p,b.d,'#df471f')
    }
    if(!m.free){
      const pushed=run&&t<23;
      const w=Math.min(1.85,(sx-l.x0-.13)*.91,(sy-l.y0+.06)*1.09);
      const i=phase==='won'?2:phase==='lost'?3:pushed?1:0;
      const h=i<2?w:w*.74;
      const x=sx-h*.52+(pushed?.11:0), y=sy-.015;
      oval(x,y-.024,h*.35,.078,'#93582926');
      sprite(c,i,x,y,h);
    }
    if(phase==='lost'){
      for(const stop of run.stops){
        const b=body[stop.i],p=project(offset(b.p,axis[b.d],stop.reason==='gap'?.96:.58));
        c.save();c.translate(...p);
        oval(0,0,.204,.204,'#fcf1d5','#b54b30',.023);
        path('M-.084 -.082 L.082 .084 M.08 -.084 L-.084 .082',null,'#b54b30',.048);
        c.restore()
      }
    }
  }
  return {draw,table,layout,mouse,sprite};
})();