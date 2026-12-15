/* All illustrations use the same pencil palette, from the small controls to
   the underground cutaway. Only the moving layer is redrawn each frame. */
const Plate = (() => {
  'use strict';
  if(typeof Colony==='undefined')return;
  const C=Colony, ink='#68442f', dark='#503127', leaf='#637943';
  const tau=Math.PI*2;
  let c, W,H,u,ratio,terrain,seed;
  function rnd(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
  function stroke(fill,line=ink,w=1){
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
  }
  function oval(x,y,rx,ry,fill,line=ink,w=1,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);stroke(fill,line,w)
  }
  function path(d,fill,line=ink,w=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
  }
  function at(x,y,k,fn,a=0){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore()
  }
  function wash(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
  }
  function hazy(x,y,w,h){
    oval(x,y,w,h,'#663c2520',null);oval(x,y,w*.78,h*.7,'#63352021',null)
  }
  function leafBlade(x,y,k,angle,shade=false){
    at(x,y,k,()=>{
      path('M0 0 Q-5 -11 3 -19 Q9 -26 20 -26 Q24 -5 0 0',wash(-26,27,shade?'#a1bd6e':'#cfdb7f',shade?'#70934e':'#8ea953'),'#596431',1.2);
      path('M-2 3 Q4 -11 17 -23 M3 -6 L3 -13 M8 -13 L15 -14',null,'#687c3e',1.15);
      path('M3 -16 Q6 -22 13 -23',null,'#ffffcc98',1.6)
    },angle)
  }
  function grain(x,y,k,a){
    at(x,y,k,()=>{
      path('M-1 9 C-10 4 -4 -6 1 -10 Q9 1 3 7 Q1 10 -1 9',wash(-10,19,'#ffeb9a','#ecaa45'),'#98612f',1);
      path('M-1 6 Q2 2 1 -6',null,'#cd8438',.95);path('M-3 -1 L-2 -4',null,'#fff4b1',1.7)
    },a)
  }
  function berry(x,y,k,a){
    at(x,y,k,()=>{
      path('M0 20 C-7 20 -23 -3 -13 -13 Q-8 -18 0 -14 Q9 -18 14 -10 C20 0 7 20 0 20',wash(-17,38,'#ffb079','#ec7251','#c44334'),'#97372c',1.3);
      for(const [x,y] of [[-8,-6],[0,-5],[8,-6],[-5,2],[5,1],[0,10]]){
        oval(x,y,1.2,2,'#ffe9a4','#c95733',.55,x*.036)
      }
      path('M0 -14 Q9 -20 14 -13 L6 -12 L8 -7 L1 -10 L-3 -6 L-4 -12 L-15 -10 Q-12 -17 -3 -15 Z','#88a74e','#566d3f',1);
      path('M-10 -3 L-9 0',null,'#ffe2b0',1.7)
    },a)
  }
  function pea(x,y,k){
    at(x,y,k,()=>{
      oval(0,0,8,8,wash(-8,16,'#dcea8f','#92b247'),'#546532',1);
      oval(-2,-3,2.6,1.7,'#ffffcd',null,1,-.5)
    })
  }
  function botanical(i){
    hazy(0,3,34,5);
    if(i===20){
      path('M-22 1 Q-26 -23 -2 -46 M-19 0 Q-5 -26 28 -31 M-17 2 Q-16 -18 -17 -37',null,'#a67b32',1.9);
      for(const [x,y,a] of [[-14,-26,-.3],[-2,-25,1.2],[-9,-35,-.1],[3,-34,1.1],[2,-44,.58],[6,-26,.36],[14,-21,1.74],[21,-30,.53],[30,-30,1.4]])grain(x,y,.78,a);
      path('M-20 2 Q-23 -21 -36 -22 Q-34 -9 -20 2 M-19 2 Q-9 -17 13 -12 Q-6 -7 -19 2','#b6bc6a','#81733c',1);
      for(const [x,y,a] of [[-3,-5,.8],[10,-5,2],[20,-3,1]])grain(x,y,.85,a)
    }else if(i===21){
      path('M-25 2 C-34 -51 25 -51 20 -24 M-24 -2 Q-6 -55 4 -22',null,'#668144',2);
      leafBlade(-22,-8,1.05,-1.55);leafBlade(-18,-16,1.1,-.81,true);leafBlade(-8,-30,.87,.6);
      berry(18,-15,.92,.16);berry(-4,-15,1.15,-.26);
      leafBlade(-21,-3,.72,-2,true)
    }else{
      path('M-27 2 Q-12 -39 14 -44 C33 -48 28 -24 18 -31 Q14 -36 22 -36',null,leaf,1.65);
      leafBlade(-11,-23,1,-1.04,true);leafBlade(-21,-12,1,-1.85);
      path('M-21 -8 C-11 -33 20 -16 30 -32 Q33 0 -15 1 L-24 3 Z',wash(-29,30,'#bad672','#91b05c','#729649'),'#54703b',1.3);
      pea(-9,-10,.95);pea(5,-12,1.04);pea(19,-17,.88);
      path('M-19 0 Q17 -4 30 -29 Q30 6 -19 0','#abc45c','#648144',1.2);
      pea(18,0,.74)
    }
  }
  function mushroom(x,y,k,a){
    at(x,y,k,()=>{
      path('M-3 -8 Q-3 0 -6 6 C-8 13 7 13 6 6 L3 -8','#ffebc5','#855739',1);
      path('M-13 -7 C-12 -25 13 -25 14 -8 C14 -2 -14 -2 -13 -7',wash(-21,18,'#ffc083','#cb6541'),'#884328',1.2);
      oval(-6,-13,2.5,2,'#fff0cf',null);oval(3,-16,2.2,1.4,'#fff0cf',null);oval(7,-10,2,1.5,'#fff0cf',null);
      path('M-3 7 L-1 2',null,'#cfb184',1.1)
    },a)
  }
  function eggs(){
    hazy(0,12,26,5);
    for(const [x,y,a] of [[-12,0,-.6],[3,-6,.6],[13,2,.74],[-2,5,-.9]]){
      oval(x,y,7,10,wash(y-9,20,'#fffffd','#fff1d3','#e8c195'),'#885d47',1.2,a);
      oval(x-2,y-3,2,2.7,'white',null)
    }
    path('M-24 2 Q-4 17 24 2 Q17 21 -5 17 Q-17 16 -24 2',wash(3,15,'#c3ce7a','#7e9d5a'),leaf,1.3);
    path('M-21 7 Q0 15 15 11',null,leaf,1)
  }
  function silo(){
    hazy(0,14,25,4);
    for(let i=-2;i<=2;i++)grain(i*7,-6,.92,i*.42);
    grain(4,-13,.86,.55);grain(-7,-11,.83,-1);
    path('M-21 -4 Q0 0 21 -4 L17 13 Q0 18 -17 13 Z',wash(-4,22,'#e1a258','#bb773e'),'#774326',1.4);
    path('M-18 3 Q0 6 18 3 M-17 9 Q0 12 17 9 M-11 0 L-9 14 M0 1 L0 15 M11 -1 L9 14',null,'#89502e',1.4);
    path('M-21 -7 Q0 -3 21 -7 Q26 -6 21 -2 Q0 3 -21 -2 Q-24 -6 -21 -7','#edc27d',ink,1.15)
  }
  function gem(){
    path('M-15 3 L-10 -11 L4 -18 L15 -7 L13 8 L-3 17 L-13 12 Z',wash(-18,34,'#ffed97','#f1ac34','#cd622b'),'#995629',1.4);
    path('M-10 -11 L-4 -5 L4 -18 M-4 -5 L-6 8 L-15 3 M-6 8 L5 10 L13 8 M-4 -5 L8 -7 L5 10 L-3 17',null,'#bb702b',1);
    path('M-11 -4 L-9 -9 L1 -14 M-2 -3 L-3 2',null,'#fffacf',2.4)
  }
  function drop(){
    path('M0 -16 C-3 -8 -15 0 -9 9 C-4 18 12 14 11 4 Q11 0 0 -16',wash(-12,28,'#d1f3eb','#66b0ba'),'#426e73',1.35);
    path('M-5 1 Q-8 6 -4 8',null,'white',2.7)
  }
  function ant(phase=0,royal=false,load=null){
    const gait=Math.sin(phase);
    const a=royal?1.38:1;
    for(let i=-1;i<=1;i++)for(let side=0;side<2;side++){
      const x=i*5-1,y=side?13:10,step=(i===0?1:-1)*(side?1:-1)*gait;
      path('M'+x+' 2 q'+(i*6+step*2)+' -3 '+(i*8+step*3)+' '+(y-3+step*2)+' l'+(side?3:-3)+' 0',null,side?dark:'#81503a',1.9)
    }
    at(0,gait,1,()=>{
      oval(-13*a,-1,10*a,8.4*a,wash(-10,19,royal?'#a7543e':'#985438','#4d2c26'),dark,1.4,.14);
      path('M-19 -5 Q-16 -7 -13 -6',null,'#f8bb8699',1.85);
      oval(-2,0,7,6,wash(-6,12,'#b7623c','#753c2a'),dark,1.2);
      path('M12 -12 Q8 -21 4 -19 M17 -11 Q20 -20 25 -19',null,dark,1.65);
      oval(4,-19,1.7,1.7,dark,null);oval(25,-19,1.7,1.7,dark,null);
      oval(13,-4,11.3,10.2,wash(-15,22,royal?'#e69054':'#cd7746',royal?'#ae492e':'#8f432c'),dark,1.3,-.1);
      oval(17,-5,2.1,3,'#38231e',null);oval(17.7,-6.4,.8,.95,'white',null);
      oval(11,-1,3,1.6,'#f9906d',null);
      path('M18 1 Q21 3 23 0',null,dark,1.3);
      if(royal){
        path('M2 -14 L-1 -24 L6 -21 L10 -28 L15 -21 L21 -25 L19 -14 Q11 -17 2 -14',wash(-27,14,'#fff195','#efa32e'),'#92511e',1.1);
        oval(10,-20,2,2,'#da5941',ink,.65)
      }
      if(load!==null)at(-6,-18,1.02,()=>{
        if(load===-1)gem();
        else if(load===20)grain(0,1,1.3,1.1);
        else if(load===21)berry(1,0,.52,.17);
        else if(load===22)pea(0,0,1.1);
        else mushroom(0,3,.8,.1)
      })
    })
  }
  function icon(id){
    if(id==='silo')silo();
    if(id==='nest')eggs();
    if(id==='farm'){hazy(0,14,24,4);mushroom(-6,1,1.18,-.26);mushroom(10,9,.83,.34)}
    if(id==='amber')gem();
    if(id==='water')drop();
    if(id==='food'||id==='jaw'){grain(-9,5,1.2,-1);grain(8,4,1.2,.7);grain(-1,-6,1.2,.1)}
    if(id==='ant'||id==='twins')ant();
    if(id==='garden')icon('farm');
    if(id==='queen')ant(0,true);
    if(id==='source'){leafBlade(-9,12,1.25,-.8,true);leafBlade(-8,13,1.18,.33)}
    if(id==='flag'){
      path('M-12 20 L-10 -19',null,ink,2.6);
      path('M-10 -16 Q-2 -23 6 -16 Q13 -13 19 -16 L17 2 Q12 7 4 2 Q-3 -2 -11 3Z','#d8734f','#8e5031',1.6);
      oval(-10,-19,2.7,2.7,'#f7c864')
    }
    if(id==='dig'){
      path('M-14 14 L10 -11',null,ink,6);path('M-14 14 L10 -11',null,'#e0ac6a',3.5);
      path('M-1 -7 Q-18 -2 -19 10 Q-18 20 -10 19 Q-2 17 7 1Z',wash(-6,25,'#d1d4b6','#879987'),ink,1.7);
      path('M9 -10 Q4 -17 12 -19 Q23 -16 18 -9 Q15 -6 9 -10',null,ink,3)
    }
    if(id==='sun'||id==='hot'){
      for(let j=0;j<8;j++)at(0,0,1,()=>path('M0 -17 L0 -22',null,'#c18238',2.25),j*tau/8);
      oval(0,0,12,12,id==='hot'?'#e78049':'#ffce61','#b57230',1.9);
      if(id==='hot')path('M-22 9 q6 -4 13 0t13 0t13 0 M-22 16 q6 -4 13 0t13 0t13 0',null,'#b65232',2.8)
    }
    if(id==='rain'){
      path('M-14 4 C-24 4 -22 -11 -12 -10 C-10 -24 11 -21 11 -10 C22 -11 25 4 16 4Z','#bdd3d3','#567680',2);
      path('M-8 10 l-4 8 M3 10 l-4 8 M14 10 l-4 8',null,'#51839f',3)
    }
    if(id==='frost'){
      for(let j=0;j<6;j++)at(0,0,1,()=>path('M0 0 V-22 M-6 -16 L0 -11 L6 -16',null,'#5f8b9a',2.35),j*tau/6)
    }
  }
  function badge(canvas,id){
    const prev=c;
    canvas.width=canvas.height=128;
    c=canvas.getContext('2d');c.lineJoin=c.lineCap='round';
    at(64,68,2.25,()=>icon(id));c=prev
  }
  const xs=[.106,.302,.505,.712,.894,.133,.315,.5,.696,.877,.107,.28,.47,.68,.901,.127,.312,.512,.706,.888,.106,.505,.894];
  const ys=[.296,.328,.296,.312,.29,.476,.517,.487,.495,.507,.689,.69,.699,.661,.696,.869,.856,.876,.877,.857,.123,.123,.123];
  function pos(i){return [W*xs[i],H*ys[i]]}
  function point(a,b,t){
    const [x,y]=pos(a),[x2,y2]=pos(b),dx=x2-x,dy=y2-y;
    const bend=Math.sin((a+b)*39)*.077*Math.sin(t*Math.PI)*(a<b?1:-1);
    return [x+dx*t+dy*bend,y+dy*t-dx*bend]
  }
  function trail(a,b){
    c.moveTo(...pos(a));
    for(let i=1;i<=16;i++)c.lineTo(...point(a,b,i/16));
  }
  function pebble(x,y,k,a){
    at(x,y,k,()=>{
      hazy(0,11,25,6);
      path('M-22 8 Q-25 3 -17 -5 L-10 -15 Q-2 -20 11 -14 L22 1 Q27 10 17 13 Q-6 18 -22 8',wash(-16,33,'#d6c9ac','#ac9982','#8d7966'),'#79624e',1.15);
      path('M-17 -5 L-3 -7 L10 -13 M-3 -7 L3 5 L20 4 M-5 12 L3 5',null,'#8e7963',1);
      path('M-17 0 L-11 -6 M-12 3 L-7 -3 M-7 6 L-4 2',null,'#f9e8cb8f',1.45)
    },a)
  }
  function dirt(){
    seed=411;
    c.save();
    c.beginPath();c.moveTo(.015*W,.23*H);
    c.quadraticCurveTo(.01*W,.172*H,.065*W,.173*H);
    for(let i=1;i<=70;i++)c.lineTo(W*(.065+i*.0124),H*(.173+Math.sin(i*.47)*.006+rnd()*.005));
    c.quadraticCurveTo(W*.986,H*.168,W*.984,H*.22);
    c.bezierCurveTo(W*.998,H*.45,W*.971,H*.58,W*.986,H*.89);
    c.quadraticCurveTo(W*.994,H*.976,W*.925,H*.972);
    c.bezierCurveTo(W*.588,H*.956,W*.34,H*.99,W*.078,H*.966);
    c.quadraticCurveTo(W*.012,H*.968,W*.013,H*.91);
    c.bezierCurveTo(W*.023,H*.595,W*.002,H*.563,W*.015,H*.23);
    c.closePath();
    c.shadowColor='#6b3b2733';c.shadowBlur=u*6;c.shadowOffsetY=u*4;
    stroke(wash(H*.18,H*.82,'#e8c291','#edc999','#e3ad7f','#d3936b'),'#ab7752',u*1.3);
    c.shadowColor='transparent';c.clip();
    for(const j of [.198,.24,.366,.58,.62,.787,.936]){
      c.beginPath();c.moveTo(0,H);
      for(let i=0;i<=100;i++)c.lineTo(W*i/100,H*(j+Math.sin(i*.069+j*44)*(j<.3?.01:.025)+Math.sin(i*.18)*.008+rnd()*.004));
      c.lineTo(W,H);
      stroke(j===.198?'#ffe6ad59':j===.58?'#a9654932':'#ffd8a033','#a36f462e',u*1.3)
    }
    for(let i=0;i<1100;i++){
      const x=rnd()*W,y=rnd()*H;
      oval(x,y,u*(.35+rnd()*2),u*(.32+rnd()),i%3?'#99572530':'#ffedbf6e',null,1,rnd()-.5)
    }
    for(let i=0;i<105;i++){
      const x=rnd()*W,y=rnd()*H;
      at(x,y,(rnd()*.65+.4)*u,()=>{
        path('M-6 1 Q-4 -5 2 -4 Q9 -1 6 2 Q-4 5 -6 1',i%4?'#ac673539':'#ffe1a892','#995c3640',1);
        path('M-4 -2 L-1 -3',null,'#fff1ce99',1)
      },rnd()-.5)
    }
    for(let i=0;i<13;i++){
      at(rnd()*W,.178*H,(.45+rnd()*.78)*u,()=>{
        path('M0 -4 Q-4 10 5 19 Q11 28 3 38 M6 21 Q-4 22 -6 30 M0 9 Q7 10 15 17',null,'#a2694475',1.15)
      },rnd()-.5)
    }
    c.restore()
  }
  function tunnel(s){
    c.save();c.lineCap='round';c.lineJoin='round';
    c.beginPath();
    for(let i=0;i<23;i++)if(C.revealed(s,i))
      for (const j of C.neighbors(i))if(i<j&&C.revealed(s,j))trail(i,j);
    for(const [w,col] of [[36,'#a06a48'],[33,'#b87c54'],[29,'#d79660'],[26,'#ffe0a8'],[20,'#ffebbc']]){
      stroke(null,col,u*w)
    }
    c.restore();
  }
  function chamber(x,y,k){
    at(x,y,k,()=>{
      path('M-39 -5 C-35 -31 -12 -34 8 -32 C33 -31 46 -10 38 12 C31 32 5 31 -16 29 Q-44 25 -39 -5',wash(-32,69,'#bb7d53','#ffc987','#ffe2aa'),'#986142',1.65);
      path('M-36 -3 C-32 -24 -11 -28 7 -26 C34 -25 41 -6 34 13 C28 28 5 29 -14 26 Q-39 22 -36 -3',wash(-28,57,'#ffd997','#fff1c7','#ffe3a9'),'#b67d4f',1);
      path('M-31 8 Q-28 19 -17 21 M16 -20 Q29 -15 30 -7',null,'#fff6d4',2)
    })
  }
  function circle(x,y,r,fill,line,w,dashed=false){
    if(dashed)c.setLineDash([4*u,4*u]);
    oval(x,y,r,r,fill,line,w);c.setLineDash([])
  }
  function layer(s){
    dirt();tunnel(s);
    const map=C.maps[s.level];
    s.tiles.forEach((id,i)=>{
      const [x,y]=pos(i);
      if(id==='rock'){
        pebble(x-4*u,y,1.28*u,-.15);pebble(x+18*u,y+9*u,u*.59,.1);return
      }
      if(id==='soil'){
        const open=C.neighbors(i).some(n=>C.revealed(s,n));
        const special=map.water.includes(i)?'water':map.amber.includes(i)?'amber':null;
        if(open||special){
          circle(x,y,20*u,open?'#fff1c9a8':'#fcd49879',open?'#926034':'#ab7047',1.45*u,true);
          if(special)at(x,y,u*.96,()=>icon(special));
          else at(x,y,u,()=>path('M-7 0 H7 M0 -7 V7',null,'#804c2d',2.8))
        }else circle(x,y,3.3*u,'#a8694191','#f8d498b0',u);
        return
      }
      if(id==='empty'){
        circle(x,y,23*u,'#ffe9b7','#976643',1.5*u);
        circle(x,y,19*u,null,'#ac764e',1.15*u,true);
        at(x,y,u*.77,()=>icon('dig'));
        if(map.water.includes(i))at(x+17*u,y-16*u,u*.61,drop)
      }else{
        chamber(x,y,u*(id==='queen'?1.13:.88));
        at(x,y+u*3,u*1.12,()=>{
          if(id==='queen'){
            leafBlade(-29,8,.81,-1.14);leafBlade(-22,11,.97,-1.89,true);
            at(11,7,.76,eggs);
            at(-3,-4,.95,()=>ant(0,true))
          }else icon(id)
        })
      }
    });
    for(const i of [20,21,22]){
      const [x,y]=pos(i);
      at(x,H*.17,u,()=>{
        path('M-31 0 Q-15 -18 -6 -9 Q11 -22 33 1',wash(-15,17,'#f6d298','#cb935b'),'#a77845',1.2);
        oval(0,-2,15,6,'#8d583a','#bb7944',1.55);
        if(!C.revealed(s,i))path('M-17 -2 Q-1 -19 17 0 Q1 3 -17 -2','#e7b77f','#b48649',1.35)
      });
      at(x,y+u*2,u*1.08,()=>botanical(i))
    }
    // Granulation in the wash stays fixed as the insects move.
    const sw=terrain.width,sh=terrain.height;
    const fragment=c.getImageData(0,0,sw,sh);
    for(let i=0;i<fragment.data.length;i+=4)if(fragment.data[i+3]){
      const v=(rnd()-.5)*13;
      fragment.data[i]+=v;fragment.data[i+1]+=v;fragment.data[i+2]+=v;
    }
    c.putImageData(fragment,0,0);
  }
  function tag(x,y,t,fill='#fff7d9',col=dark){
    const f=Math.max(12,14*u);
    c.font='bold '+f+'px "Segoe UI",sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    const w=c.measureText(t).width+f*.95;
    c.beginPath();c.roundRect(x-w/2,y-f*.7,w,f*1.42,f*.64);
    stroke(fill,'#87533199',1);
    c.fillStyle=col;c.fillText(t,x,y+.45)
  }
  let key;
  function resize(canvas){
    W=canvas.clientWidth;H=canvas.clientHeight;
    u=Math.min(W/500,H/486);
    ratio=Math.min(2.5,Math.max(1.5,window.devicePixelRatio),1900/Math.max(W,H));
    canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
    terrain=document.createElement('canvas');
    terrain.width=canvas.width;terrain.height=canvas.height;key=null
  }
  function draw(canvas,s,focus,route,fx,clock){
    if(!W||!H)return;
    const sig=s.level+s.tiles.join('|');
    if(key!==sig){
      c=terrain.getContext('2d',{willReadFrequently:true});c.setTransform(ratio,0,0,ratio,0,0);
      c.clearRect(0,0,W,H);c.lineJoin=c.lineCap='round';layer(s);key=sig
    }
    c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(terrain,0,0);
    c.setTransform(ratio,0,0,ratio,0,0);c.lineJoin=c.lineCap='round';
    if(C.weather(s)===1){
      for(let i=0;i<35;i++){
        const x=W*(i*.618%1),y=H*.16*((i*.74+clock*1.4)%1);
        path('M'+x+' '+y+' l-3 7',null,'#54879964',1.5)
      }
    }
    const wave=Math.sin(clock*4);
    if(route?.length>1){
      c.beginPath();
      for(let i=1;i<route.length;i++)trail(route[i-1],route[i]);
      c.setLineDash([5*u,6*u]);stroke(null,'#6e6136',2.35*u);c.setLineDash([])
    }
    const highlight=s.stage===0?6:s.stage===1&&C.sources(s).length<2?20:s.stage===2&&C.bonus(s)<(s.level?2:1)&&!s.tiles.includes('amber')?C.maps[s.level].amber.find(i=>!C.revealed(s,i)):null;
    for(const i of [highlight,focus,s.scent]){
      if(i==null)continue;
      const [x,y]=pos(i);
      circle(x,y,(i===highlight?29+wave*2:30)*u,null,'#fff9dc',5*u);
      circle(x,y,(i===highlight?29+wave*2:30)*u,null,i===s.scent?'#d05236':'#54734c',2.8*u,i!==highlight);
      if(i===highlight&&i<20)at(x,y-u*(41+wave*3),u,()=>path('M-9 -7 L0 2 L9 -7','#608151','#48613e',3))
    }
    if(s.boost>0){
      const [x,y]=pos(s.scent??C.queen);
      c.beginPath();
      c.arc(x,y,33*u,-Math.PI/2,tau*(s.boost/8)-Math.PI/2);
      stroke(null,'#df7d25',u*3.5)
    }
    // Mark the same junctions the loaded workers follow, even after rebuilding.
    if(s.scent!=null && C.sources(s).includes(s.scent)){
      const r=C.routing(s);
      let n=s.scent;
      while(r.depot[n]!==n){
        const dest=r.next[n][r.depot[n]];
        for(let k=0;k<4;k++){
          const t=(k+(clock*2)%1)/4;
          const [x,y]=point(n,dest,t);
          circle(x,y,2.55*u,'#788944cf','#fff7d3',.75*u)
        }
        n=dest
      }
    }
    const spots={};
    s.ants.forEach((a,i)=>{
      let [x,y]=a.to===null?pos(a.at):point(a.at,a.to,a.p);
      let theta=0;
      if(a.to!==null){
        const [xx,yy]=point(a.at,a.to,a.p+.02);
        theta=Math.atan2(yy-y,xx-x);
        const diff=u*((i%3)-1)*6;
        x-=Math.sin(theta)*diff;y+=Math.cos(theta)*diff
      }else{
        const k=spots[a.at]||0;spots[a.at]=k+1;
        if(k>1)return;
        x+=u*[-20,14][k];y+=u*[19,20][k];theta=k%2?Math.PI:0
      }
      const turn=Math.cos(theta)<0;
      at(x,y,u*(W<510?.67:.57),()=>{
        if(turn)c.scale(-1,1);
        ant(a.to===null?0:s.time*20+i*2,false,a.load?(a.load<0?-1:a.from):null)
      },turn?theta-Math.PI:theta)
    });
    for(let i=0;i<23;i++){
      const [x,y]=pos(i);
      if(i>=20||s.tiles[i]==='farm'){
        const off=i>=20?25:21;
        const shut=C.blocked(s,i);
        tag(x+off*u,y+(i>=20?7:-19)*u,shut?'×':Math.floor(s.stock[i])+'',shut?'#e0dfd7':C.revealed(s,i)?'#516e43':'#fff1c9',C.revealed(s,i)&&!shut?'#fffbe9':dark)
      }
      if(s.tiles[i]==='amber')tag(x,y+24*u,s.relics[C.maps[s.level].amber.indexOf(i)]+'/4');
    }
    fx.forEach(f=>{
      const [x,y]=pos(f.i);c.globalAlpha=Math.min(1,f.life*2);
      tag(x,y-u*(22+30*(1-f.life)),f.label,f.birth?'#ffe8d6':'#fff8da');
      c.globalAlpha=1
    })
  }
  return {xs,ys,resize,draw,badge}
})();

