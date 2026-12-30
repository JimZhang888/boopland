(() => {
  'use strict';
  const {use,at,end,e,p,line,rect,wash,text,shade,nut,squirrel,cannon,beetle,pin,emblem,grain,ink,dark,cream,colors}=PineArt;
  const {fauna,mods,tally}=Arsenal;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=document.querySelector('#board'), ctx=canvas.getContext('2d');
  const backdrop=document.createElement('canvas'), paper=document.createElement('canvas');
  const c=ctx;
  const H=836, letter=i=>'ABC'[i], laneX=(n,i)=>n===2?[174,546][i]:[122,360,598][i];
  const sign=i=>i%2?1:-1;
  let base='',effects=[],motion=0;
  function fit(){
    const area=document.querySelector('#field'),frame=canvas.parentElement;
    const scale=Math.min(area.clientWidth/720,area.clientHeight/H);
    frame.style.width=720*scale+'px';frame.style.height=H*scale+'px';
    const res=Math.min(2,Math.max(1,scale*devicePixelRatio));
    canvas.width=backdrop.width=paper.width=720*res;
    canvas.height=backdrop.height=paper.height=H*res;
    grain(paper.getContext('2d'),paper.width,paper.height,16);
    base='';
  }
  function group(l){
    const table={};
    l.bugs.forEach(b=>table[b.kind]=(table[b.kind]||0)+1);
    return Object.entries(table);
  }
  function roadX(n,i,u){
    return laneX(n,i)+sign(i)*32*Math.sin(u*6.283)*(n===2?1.27:.9)
  }
  function pos(n,i,b){
    let u=b.p;
    const a=Math.max(0,Math.min(1,(u-.12)/.34)),f=a*a*(3-2*a);
    const x=roadX(n,b.from,u)*(1-f)+roadX(n,i,u)*f;
    const boss=b.kind==='q'||b.kind==='k';
    let offset=boss||b.kind==='path'?0:(b.id%2?27:-27);
    if(b.kind==='x')offset=offset*f+Math.sign(i-b.from)*50*(1-f);
    return [x+offset,(boss?120:82)+(boss?243:281)*u]
  }
  function conveyor(a,b,x,y,t,moving=true) {
    const d=new Path2D();d.moveTo(a,b);
    if(b===y||a===x)d.lineTo(x,y);
    else {const dir=Math.sign(x-a);d.lineTo(x-dir*54,b);d.quadraticCurveTo(x,b,x,b-54);d.lineTo(x,y)}
    const stroke=(w,color)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke(d)};
    stroke(53,'#7b5942');stroke(46,'#e2ab64');stroke(39,'#5c5947');stroke(32,'#8e8a6b');
    c.setLineDash([4,17]);c.lineDashOffset=moving?-t*118:0;
    stroke(32,'#645f4d');c.setLineDash([]);c.lineDashOffset=0
  }
  function paintBase(s) {
    const n=s.lanes.length,plan=s.phase==='plan';
    const g=backdrop.getContext('2d');
    use(g);g.setTransform(backdrop.width/720,0,0,backdrop.height/H,0,0);
    g.fillStyle=wash(0,0,60,H,'#fffaf0','#fcf4de','#f8ebd1');g.fillRect(0,0,720,H);
    let seed=17;
    const rng=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<n;i++){
      const d=new Path2D();
      for(let j=-10;j<116;j++){
        const y=66+j*2.97;
        if(j===-10)d.moveTo(roadX(n,i,0),-5);
        d.lineTo(roadX(n,i,Math.max(0,j/100)),y)
      }
      for(const [width,color] of [[134,'#d7bc8f'],[130,'#f8e9c8'],[118,'#f1dcb6']]){
        g.lineWidth=width;g.strokeStyle=color;g.stroke(d)
      }
      for(let k=0;k<85;k++){
        const u=rng(),x=roadX(n,i,u)+(rng()-.5)*109;
        e(x,66+u*297,2+rng()*4,1+rng()*2,k%2?'#dab68777':'#fff3cfaa',null,1,rng()-.5);
      }
      for(const u of [.12,.39,.75]){
        at(roadX(n,i,u),66+u*297,1,-sign(i)*Math.cos(u*6.283)*.48);
        line('M-16 -6 L0 5 16 -6','#c69c6877',6);end();
      }
    }
    const joined=new Set();
    s.lanes.forEach((l,i)=>{
      for(const b of l.bugs)if(b.from!==i&&!joined.has(b.from+'-'+i)){
        joined.add(b.from+'-'+i);
        const d=new Path2D();
        for(let j=0;j<100;j++){
          const [x,y]=pos(n,i,{...b,p:.12+.34*j/99,kind:'path',id:0});
          if(!j)d.moveTo(x,y);else d.lineTo(x,y)
        }
        g.strokeStyle='#e9d2a8';g.lineWidth=48;g.stroke(d);
        g.setLineDash([7,13]);g.lineWidth=3;g.strokeStyle='#9a7956';g.stroke(d);g.setLineDash([]);
      }
    });
    if(!plan){
      for(let i=0;i<n;i++){
        const x=roadX(n,i,.2);
        g.setLineDash([6,8]);g.strokeStyle='#95694599';g.lineWidth=3;g.beginPath();g.moveTo(x-58,138);g.lineTo(x+58,138);g.stroke();g.setLineDash([])
      }
    }
    // Plank behind the magazines
    rect(-25,454,770,90,5,wash(0,452,4,90,'#edcc94','#d5a165','#eabb82'),'#aa7649',3);
    line('M-4 462 L730 463 M0 536 L720 537','#f9db99',3);
    for(let i=0;i<24;i++){
      at(rng()*740-30,469+rng()*58,rng()+.34);line('M0 2 Q25 -1 56 2 M30 6 L39 6','#bb834983',1.6);end()
    }
    for(let x of [15,705])for(let y of [470,528])pin(x,y,4);
    use(c);
  }
  function forecast(l,x,i,n){
    const groups=group(l), h=groups.length===1?126:groups.length*88+18;
    const wide=(n===2?228:196);
    at(x,146-h/2);
    shade(0,h,wide*.49,9);
    rect(-wide/2,0,wide,h,22,'#fffbecfa','#bd9261',3);
    pin(-wide/2+14,15);pin(wide/2-14,15);
    groups.forEach(([k,num],j)=>{
      const single=groups.length===1, y=single?65:56+j*88;
      if(j){at(0,y-47);line('M-77 0 L77 0','#dfc7a4',2);end()}
      beetle(k,-wide*.23,y,single?1.32:1);
      text('×'+num,wide*.206,y-13,34,dark);
      heart(wide*.206-21,y+20,.81);
      text(fauna[k][0],wide*.206+12,y+21,25,'#9d4535')
    });end()
  }
  function heart(x,y,z){
    at(x,y,z);
    p('M0 12 Q-20 -2 -10 -10 Q-6 -13 0 -7 Q8 -14 12 -7 Q16 0 0 12','#d86958','#ac4631',1.6);end()
  }
  function tray(s,l,i,x) {
    const n=s.lanes.length,{counts,inbound,all}=tally(s,i);
    const lack=!all[0]&&!all[1]&&l.bugs.some(b=>b.hp>0)&&s.phase==='fight';
    at(x,499);const w=n===2?236:202;
    rect(-w/2,-35,w,70,16,lack?'#ffe1bd':'#fff6dd',lack?'#af4f37':'#865930',3);
    line('M0 -22 L0 22','#c59f69',2);
    for(let j=0;j<2;j++) {
      const mid=(j-.5)*w/2;
      c.save();
      if(!all[j])c.globalAlpha=.61;
      nut(mid-22,0,.86,j?0:.28,j);
      text(all[j],mid+18,0,34,j?'#2c5770':dark,750,46);
      if(inbound[j]){
        rect(mid-32,22,64,6,3,'#ebca93',null);
        if(counts[j])rect(mid-32,22,64*counts[j]/all[j],6,3,colors[i],null)
      }
      c.restore();
    }
    if(lack){
      e(w/2-5,-32,17,17,'#b7442e',cream,3);text('!',w/2-5,-31,27,cream)
    }
    end()
  }
  function workshop(s,t,T){
    const n=s.lanes.length,busy=s.belt.length>0||s.queue.length>0;
    for(let i=0;i<n;i++){
      const x=laneX(n,i);
      conveyor(360,623,x,502,t,busy);
      if(x!==360){
        at(x,568,1);p('M-10 5 L0 -7 10 5','#ffdf99','#f7e1a1',3);end();
      }
    }
    conveyor(360,773,360,623,t,busy);
    conveyor(141,773,360,773,t,busy);
    if(busy&&!reduced.matches){
      nut(174+(t*186)%121,770,.75,t%1*.7);nut(174+(t*186+63)%121,770,.75,-.3)
    }
    squirrel(129,729,1.09,busy?Math.sin(t*14):0,!reduced.matches&&t%4.1>3.97);
    for(const item of s.belt) {
      if(item.delay){
        const u=1-(1.2-item.t)/item.delay,x=laneX(n,item.from)*(1-u)+laneX(n,item.lane)*u;
        nut(x,499+Math.sin(u*Math.PI)*74,1,item.type?0:.39,item.type);
        continue;
      }
      const u=item.t/1.2,d=laneX(n,item.lane)-360;
      let x=360,y=773;
      if(u<.33)y-=150*u/.33;
      else if(d===0)y-=150+(u-.33)/.67*121;
      else if(u<.77){x+=(u-.33)/.44*d;y=623}
      else {x+=d;y=623-(u-.77)/.23*121}
      nut(x,y,.87,item.type?0:.39,item.type)
    }
    // Brass diverter, and press handle
    at(360,623);
    e(0,4,59,58,'#855c32',ink,3);e(0,0,56,55,'#e9b858',ink,3);
    e(0,0,46,46,s.auto?'#56876c':'#fff3c5',ink,2.4);
    const route=s.belt.at(-1)?.lane??s.turn;
    if(s.auto){
      line('M-23 7 A24 24 0 1 1 17 18 M-33 -2 L-24 12 -12 0',cream,6)
    }else{
      at(0,0,1,Math.sign(laneX(n,route)-360)*Math.PI/2);
      p('M0 -31 L23 -2 10 -4 10 24 -10 24 -10 -4 -23 -2Z',colors[route],dark,2.5);end();
      text(letter(route),0,3,23,'#fffcec')
    }
    end();
    at(360,762);
    rect(-59,-53,118,106,18,wash(-53,-37,75,107,'#e9bb70','#c98647','#996034'),ink,3);
    rect(-48,-41,96,73,11,'#ffecc6','#794727',3);
    for(const dir of [-1,1]){pin(dir*48,40,4);pin(dir*48,-42,4)}
    at(0,s.flash*12);
    if(s.mode)nut(0,-6,1.2,0,1);
    else{nut(-17,-5,.84,-.19);nut(17,-5,.85,.2)}
    end();end();
    // Ready stock on a small wooden packing crate
    at(583,760);
    shade(-2,57,119,15);
    rect(-94,-42,188,92,12,'#87532e',ink,3);
    if(s.stock)for(let j=0;j<Math.min(9,s.stock);j++){
      nut((j%5)*34-68+Math.floor(j/5)*11,-41-Math.floor(j/5)*19,.95,Math.sin(j*5)*.7)
    }
    rect(-96,-32,192,92,10,wash(-20,-32,8,90,'#ecc084','#bd8047'),ink,3);
    for(let y of [-20,13,43]){at(0,y);line('M-95 0 L95 0','#a96738',2);end()}
    rect(-74,-23,148,77,8,'#fff0c8','#905c2c',2.6);
    pin(-85,9,4);pin(85,17,4);
    nut(-43,15,.86,.3);
    text('×'+s.stock,20,15,40,s.stock?dark:'#ab4936',750,85);
    if(s.reserve){
      rect(-94,-124,188,47,15,'#ffebb2','#a17138',2.8);
      e(-65,-100,15,15,'#fff9e6',ink,2);
      line('M-65 -111 V-100 L-58 -96',ink,2.7);
      text(Math.max(1,Math.ceil(3-s.time))+'s',-25,-99,25);
      nut(19,-102,.65,.4);text('+'+s.reserve,57,-99,28)
    }else{
      rect(-91,-122,182,44,16,'#fff4da','#bc925b',2);
      text(T('stock'),0,-100,27,ink,700,167)
    }
    end()
  }
  function draw(s,t,T) {
    const n=s.lanes.length,plan=s.phase==='plan';
    use(c);const tag=[s.level,s.wave,plan].join('.');
    if(base!==tag){paintBase(s);base=tag}
    c.setTransform(1,0,0,1,0,0);c.drawImage(backdrop,0,0);
    c.setTransform(canvas.width/720,0,0,canvas.height/H,0,0);
    workshop(s,reduced.matches?0:t,T);
    for(const [i,l] of s.lanes.entries()){
      const x=laneX(n,i);
      if(plan)forecast(l,x,i,n);
      else{
        const left=l.bugs.length;
        const leader=l.bugs[0],boss=left&&fauna[leader.kind][0]>6;
        rect(x-77,6,154,49,19,'#fffcf0ed',colors[i],2);
        if(boss){
          heart(x-51,30,.85);text(Math.max(0,leader.hp),x-14,31,26,dark);
          text('×'+left,x+42,31,24,dark)
        }else if(left){
          beetle(leader.kind,x-36,32,.66);
          text('×'+left,x+19,31,29,dark)
        }else{text('✓',x,31,32,colors[i])}
      }
      at(x,409);
      line('M-53 20 L-63 -97',ink,5);
      p('M-64 -92 Q-30 -100 -7 -89 L-17 -69 -8 -48 Q-30 -58 -59 -46Z',colors[i],dark,2.1);
      text(letter(i),-38,-70,30,'#fff8e6');
      pin(-63,-98,5);end();
      const recoil=effects.find(o=>o.kind==='shoot'&&o.lane===i);
      cannon(x,406,.99,l.mod,recoil&&!reduced.matches?Math.max(0,12-recoil.age*71):0);
      if(mods(s.level)){
        e(x+67,381,23,23,l.mod?'#ffdb82':'#fff8dd','#a66f3a',2.6);
        emblem(l.mod||4,x+67,381,1)
      }
      tray(s,l,i,x);
    }
    if(!plan){
      for(const [i,l] of s.lanes.entries())for(const b of l.bugs.slice().reverse()){
        if(!b.p)continue;
        const [x,y]=pos(n,i,b),hp=fauna[b.kind][0],boss=hp>6;
        const scale=boss?1.18:hp>=4?.86:n===3?.68:.86;
        if(s.freeze)e(x,y,40*scale,35*scale,'#98dded66','#67a1bb',3);
        beetle(b.kind,x,y,scale,reduced.matches?0:s.time+b.id,boss&&!reduced.matches&&b.hp<=hp/2?Math.sin(s.time*20)*.12:0);
        if((boss||b.hp<hp)&&b.hp>0){
          const w=boss?96:49,Y=Math.max(56,y-(boss?72:39));
          rect(x-w/2,Y,w,10,5,'#f7d9b0',ink,1.5);
          rect(x-w/2,Y,w*b.hp/hp,10,5,boss?'#bf5140':'#759650',null);

        }
      }
      for(const a of s.shots){
        const b=s.lanes[a.lane].bugs.find(b=>b.id===a.id);if(!b)continue;
        const u=a.t/a.duration,[x,y]=pos(n,a.lane,b);
        const X=laneX(n,a.lane)*(1-u)+x*u,Y=344*(1-u)+y*u;
        at(X,Y);line('M0 2 L0 35',a.type?'#69acc9aa':'#ecab45aa',9);
        nut(0,0,.67,a.type?0:u*3,a.type);end()
      }
    }
    for(const o of effects){
      const u=o.age/.38;
      if(o.kind==='shoot'||o.kind==='hit'){
        const hit=o.kind==='hit';
        if(!hit&&u>.32)continue;
        at(o.x,o.y,(hit?1:.71)*(1+u*.6));
        c.globalAlpha=1-u;
        for(let j=0;j<7;j++){
          at(0,0,1,j*.898);
          line('M0 -14 L-3 -31',o.type?'#4384ae':'#cf7632',6);
          line('M0 -12 L-3 -29',o.type?'#abe6ef':'#ffdb73',4);end()
        }
        end()
      }
      if(o.kind==='leak'){
        at(o.x,o.y);rect(-52,-30,104,60,19,'#bb4e3c',cream,4);heart(-24,0,1);
        text('−'+o.damage,15,0,29,cream);end()
      }
    }
    c.setTransform(1,0,0,1,0,0);c.drawImage(paper,0,0)
  }
  function fx(s,kind,lane,arg,type){
    if(!['shoot','hit','leak'].includes(kind))return;
    const [x,y]=kind==='hit'?pos(s.lanes.length,lane,arg):[laneX(s.lanes.length,lane),330];
    effects.push({kind,lane,x,y,type:kind==='shoot'?arg:type,damage:kind==='leak'?fauna[arg.kind][2]:0,age:0})
  }
  function age(dt){
    motion+=dt;
    effects=effects.filter(o=>(o.age+=dt)<(o.kind==='leak'?.85:.38))
  }
  window.PineField={fit,draw:(s,T)=>draw(s,motion,T),group,fx,age,laneX,clear(){effects=[];base=''}}
})();
