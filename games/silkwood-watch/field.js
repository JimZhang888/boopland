(() => {
  'use strict';
  const E=Silk,A=SilkArt,{use,place,done,draw,line,oval,shade,star,spider,stump,peg,bug,label,rand,silk,tags}=A;
  const W=640,H=610;
  let c,cache,cacheId=-1;
  function roads(id) {
    cache=document.createElement('canvas');
    cache.width=W*2;cache.height=H*2;cacheId=id;
    c=cache.getContext('2d');use(c);c.scale(2,2);
    c.fillStyle=A.wash(334,261,447,'#fff9e8','#edf0d9');c.fillRect(0,0,W,H);
    const l=E.levels[id],gen=rand(195+id);
    const paths=l.roads.map(r=>{
      const p=new Path2D();
      for (let j=0;j<r.length;j+=4) {
        const [x,y]=E.at(r,j);p.lineTo(x+gen()*.76,y+gen()*.76);
      }
      return p;
    });
    for(const [w,col] of [[62,'#cea3661c'],[55,'#c9a77755'],[49,'#b99262'],[47,'#fae8bf'],[40,'#efd8ad']]){
      paths.forEach((p,k)=>draw(p,null,k&&w===40?'#cfdcbe':col,w));
    }
    l.roads.forEach((r,k)=>{
      if(k)for(const [w,col] of [[45,'#8c9972'],[42,'#f1eed5'],[36,'#ccdbb9']])draw(paths[k],null,col,w);
      for(let j=0;j<r.length;j+=6){
        const [x,y,rot]=E.at(r,j);
        place(x,y,1,rot);
        const v=gen()>.5?-1:1;
        oval(0,v*(16+gen()*12),gen()*4+.5,gen()*2+.4,gen()>.5?'#ab825251':'#fff5d398');
        if(gen()<.32)oval(0,gen()*30-15,gen()*4+.5,1.6,'#a0844a35');
        if(gen()<.12)line('M-5 '+v*25+'l16 '+v*(gen()*4),'#af875761',1.3);
        done();
      }
      c.setLineDash([5,10]);
      draw(paths[k],null,k?'#728565b0':'#bc8739aa',2.3);
      c.setLineDash([]);
      for(let j=84;j<r.length-60;j+=163){
        const [x,y,rot]=E.at(r,j);
        place(x,y,1,rot);line('M-6 -7L3 0L-6 7','#fff6da',8);
        line('M-6 -7L3 0L-6 7',k?'#67846a':'#b27738',4);done();
      }
      const [x,y]=r.points[0];
      place(x,y);
      shade(0,24,31);
      line('M-7 -12L-6 27','#725134',7);line('M-7 -12L-6 26','#e0a564',3.7);
      A.shape('M-24 -20L8 -20L25 -2L9 15L-24 16Z',k?'#658967':'#ce8537','#805732',2);
      line('M-19 -16H6','#ffffff63',2);
      label(k?'B':'A',-3,0,24,'#fff9de');done();
    });
    A.grain(W,H,16);
  }
  function strand(a,b,type,down,t,amount=0,active=true,lifted=false) {
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy), col=silk[type];
    place(...a,1,Math.atan2(dy,dx));
    if(lifted) {
      // A loose bow and its old line of contact distinguish a lifted
      // strand from a cut one (which has a repair countdown).
      c.setLineDash([5,10]);
      line('M0 0H'+len,col,2);
      c.setLineDash([]);
      const bow=new Path2D();
      bow.moveTo(0,0);bow.quadraticCurveTo(len*.47,a[0]<320?74:-74,len,0);
      draw(bow,null,'#fffdf0',8);
      draw(bow,null,col,4);
      done();
      return;
    }
    const p=new Path2D();
    for(let j=0;j<len+5;j+=5) {
      const x=Math.min(len,j);
      p.lineTo(x,Math.sin(x/len*Math.PI*3)*amount*Math.cos(t*46));
    }
    if(down>0 || !active)c.setLineDash([9,10]);
    draw(p,null,'#fffdf3',9.4);
    draw(p,null,!active?'#b75c40':down>0?'#998b73':col,6.3);
    draw(p,null,down>0?'#ddccaa':['#d7ffe2','#bcf3ff','#ffddb2'][type],2.75);
    c.setLineDash([]);
    if(!down&&active&&t>0){
      const p=55+(t*.32%1)*(len-100);
      oval(p,0,9,9,A.wash(p,0,9,'#ffffec','#fffffe00'));
    }
    if(!down&&active)for(let j=50;j<len-35;j+=type===2?36:68) {
      if(type===2) A.shape('M'+(j-5)+' 1l6 -11l4 11l-5 8Z','#f29c6a',col,1.5);
      else {
        const r=type===1?5.6:3.2;
        oval(j,2,r,r,type===1?'#86daef':'#ffffd9',col,1.2);
        oval(j-1,0,r*.48,r*.5,'#fff');
      }
    }
    done();
  }
  function dots(r,ds,type){
    ds.forEach(s=>{
      const [x,y]=E.at(r,s),col=silk[type];
      oval(x,y,12,12,'#fff8e0d0');
      oval(x,y,8.8,8.8,'#fff8e0',col,2.3);
      oval(x,y,5.1,5.1,'#e6a536','#aa6021',1.15);
      oval(x-1.5,y-1.5,2,2,'#fffadd');
    });
  }
  function halo(x,y,rad,col,thin=false) {
    c.setLineDash([6,7]);
    oval(x,y,rad,rad,null,col,thin?1.7:3);
    c.setLineDash([]);
  }
  function field(canvas,s,ui,t,fx){
    const l=E.levels[s.id];
    if(cacheId!==s.id)roads(s.id);
    c=canvas.getContext('2d');use(c);
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    c.drawImage(cache,0,0,W,H);
    oval(562,430,86,86,A.wash(562,430,86,'#ffcc5e99','#ffaa1900'));
    stump(566,424,1.1,t);
    const drag=ui.drag?.moving?ui.drag:null;
    const active=ui.active;
    const posts=s.posts.slice();
    if(drag&&drag.peg>=0)posts[active]=drag.peg;
    const end=i=>drag&&drag.peg<0&&i===active?drag.pos:E.pegs[posts[i]];
    for(const i of [1-active,active]) {
      const pluck=fx.find(f=>f.kind==='pluck'&&f.n===i);
      strand(E.anchors[i],end(i),s.silk[i],s.down[i],t,pluck?6*(1-pluck.age/.38):0,E.cost(i,posts[i])<=l.limits[i],!!(ui.lifted&(1<<i)));
    }
    if(s.phase==='plan') {
      if(s.id===0&&s.w===0&&s.posts[0]===0&&s.posts[1]===3&&!drag){
        const x=E.pegs[active===0?1:2][0];
        place(x,503+Math.sin(t*4)*4);
        line('M-11 -6L0 4L11 -6M-8 6L0 14L8 6','#fff9e5',10);
        line('M-11 -6L0 4L11 -6M-8 6L0 14L8 6',tags[active],4.5);
        done();
      }
      l.roads.forEach((r,k)=>{
        if(!l.waves[s.w].some(u=>u.lane===k))return;
        for(let i=0;i<2;i++) if(!(drag&&i===active&&drag.peg<0))dots(r,l.table[k][i][posts[i]],s.silk[i]);
      });
    }
    E.pegs.forEach(([x,y],p)=>{
      const owners=[0,1].filter(i=>posts[i]===p&&!(drag&&i===active&&drag.peg<0));
      const can=E.cost(active,p)<=l.limits[active];
      if(drag?.peg===p||owners.includes(active))halo(x,y+6,43,can?tags[active]:'#ae4631');
      else if(!owners.length&&can)halo(x,y+5,34,'#ae996a',true);
      if(owners.length)peg(x,y,1.18,owners,p+1);
      else {
        place(x,y+6);
        oval(0,1,25,16,'#ac844b55','#937043',1.65);
        oval(0,-2,23,14,'#fff6d5','#ba9763',1.2);
        label(p+1,0,-1,22,can?'#7f592e':'#ab997a');
        if(!can)line('M-16 12L17 -12','#a95c47',3.1);
        done();
      }
    });
    E.anchors.forEach(([x,y],i)=>{
      const sel=i===active;
      if(sel){
        oval(x,y-4,54,54,i?'#efae692d':'#7bb39533');
        halo(x,y-4,53,tags[i]);
      }
      spider(i,x,y-5,.98,t,(end(i)[0]-x)/150,(end(i)[0]-x)/80);
      if(ui.lifted&(1<<i)) {
        const dx=x+(i?-1:1)*72;
        oval(dx,y-32,17,17,'#fff5d7',tags[i],2);
        label('↑',dx,y-32,23,tags[i]);
      }
      if(s.down[i]>0)label(s.down[i].toFixed(1),x+(i?-1:1)*93,y,26,'#a14734',6);
    });
    if(drag&&drag.peg<0)peg(...drag.pos,1,[active]);
    if(s.phase==='plan') {
      for (const [k,r] of l.roads.entries()) {
        const first=l.waves[s.w].find(u=>u.lane===k);
        if(!first)continue;
        const [x,y,a]=E.at(r,43);
        shade(x,y+17,32);bug(first.kind,x,y,first.kind==='q'?1.05:.85,t,a);
      }
    }
    for(const u of s.units) {
      if(u.birth>s.time||u.hp<=0)continue;
      const [x,y,a]=E.at(l.roads[u.lane],u.d), b=u.kind==='q', r=b?33:21;
      shade(x,y+17,r*1.5);
      bug(u.kind,x,y,b?1.37:1,t,a,u.wet>0);
      place(x,y-(b?52:35));
      line('M-'+r+' 0h'+2*r,'#fff8db',10);
      line('M-'+r+' 0h'+2*r,'#76533d',7);
      line('M-'+r+' 0h'+2*r*u.hp/u.max,b?'#e3adea':'#ffb351',4.5);
      if(b)label(u.hp,0,-17,20,'#6e4476',5);
      done();
    }
    for(const f of fx){
      const {kind,x,y,n,age}=f,v=age/f.life;
      place(x,y);c.globalAlpha=Math.min(1,(1-v)*1.9);
      if(kind==='hit'||kind==='catch'){
        if(kind==='catch'){
          for(let j=0;j<6;j++){
            const a=j*1.047+v,d=v*48+8;
            star(Math.cos(a)*d,Math.sin(a)*d,1-v*.6,j%2?'#f5b942':'#fff4b0');
          }
          oval(0,0,17+v*22,17+v*22,null,'#fffce5',5*(1-v));
        }
        label('−'+n,6,-25-v*33,25,'#974d2b',5);
      }
      if(kind==='cut'||kind==='gust'||kind==='leak'){
        oval(0,0,12+v*54,12+v*54,null,'#c36e48',5*(1-v));
        label(ui.t(kind),0,22+v*16,23,'#993429',5);
      }
      if(kind==='pulse'){
        for(const a of E.anchors)for(let k=0;k<3;k++){
          const r=20+v*710-k*64;
          if(r>0)oval(...a,r,r,null,'#fffcde',7-k);
        }
      }
      done();
    }
  }
  function portrait(el,kind){
    c=el.getContext('2d');use(c);
    c.clearRect(0,0,el.width,el.height);
    place(el.width/2,el.height/2);
    if(typeof kind==='number')spider(kind,0,4,el.width/134);
    else if(kind==='home')stump(0,0,el.width/132);
    else bug(kind,0,1,el.width/66,0,-.32);
    done();
  }
  window.Field={field,portrait,strand,W,H};
})();
