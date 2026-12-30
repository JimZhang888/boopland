'use strict';
/* The same orthographic model is used for the board, touch picking and cover.
   Faces have their own local coordinate systems for the painted details. */
const CranePaint = (() => {
  const {distance,height,clamp,railX,matches}=CraneYard;
  const {sin,cos,PI,hypot}=Math, TAU=2*PI;
  const ink='#755234',gray='#535357',iron='#6b7172',gold='#f7b83e',glow='#ffe595',
    white='#fff3d0',dark='#594f42',red='#dc6744';
  const paints=[
    ['#ed805a','#fba67d','#bb5136','#994027'],
    ['#5ea99b','#96d0b6','#398878','#26675e'],
    ['#74a7c3','#a9d6de','#4c819f','#355b76']
  ];
  const mix=(a,b,p)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-p)+parseInt(b.slice(i,i+2),16)*p).toString(16).padStart(2,'0')).join('');
  const shift=([x,y],a,b)=>[x+a,y+b];
  function paper(){
    const c=document.createElement('canvas');
    c.width=c.height=212;
    const g=c.getContext('2d'), data=g.createImageData(212,212);
    let seed=25613;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<data.data.length;i+=4){
      const v=rnd();
      data.data.set(v>.55?[255,251,230,Math.round(v*24)]:[102,63,36,Math.round((.55-v)*32)],i);
    }
    g.putImageData(data,0,0);
    for(let n=0;n<1050;n++){
      let a=rnd()*212,b=rnd()*212;
      g.strokeStyle=n%2?'#9058310c':'#fffdea30';
      g.beginPath();g.moveTo(a,b);g.lineTo(a+3+rnd()*6,b-rnd()*7);g.stroke();
    }
    return c;
  }
  class Painting{
    constructor(canvas){
      this.canvas=canvas;
      this.g=canvas.getContext('2d');
      this.grain=paper();
      this.cache=null;
    }
    project(x,y,z){
      if(this.turn){
        const a=x-this.turn.x;
        x=this.turn.x+z-this.turn.z;z=this.turn.z-a;
      }
      return [x*this.c-z*this.s,(z*this.c+x*this.s)*this.v-y*this.u];
    }
    faceCamera(x,z,paint){
      if(!this.portrait||this.turn){paint();return}
      this.turn={x,z};paint();this.turn=null;
    }
    screen(x,y,z){
      const [a,b]=this.project(x,y,z);
      return {x:this.cx+this.scale*a,y:this.cy+this.scale*b};
    }
    ground(a,b) {
      const X=(a-this.cx)/this.scale,Z=(b-this.cy)/this.scale/this.v;
      return {x:X*this.c+Z*this.s,z:Z*this.c-X*this.s};
    }
    pick(x,y,m) {
      let choice=null,dist=Infinity;
      for (const obj of [...m.pads,...m.items.filter(t=>!t.done&&t!==m.load)]){
        const onPad=obj.base!==undefined;
        const h=onPad?m.surface(obj):height;
        const p=this.screen(obj.x,h,obj.z);
        const mid=this.screen(obj.x,onPad?h-.08:h*.55,obj.z);
        const rx=Math.max(22,this.scale*(onPad?1.13:.86));
        const ry=Math.max(20,this.scale*(onPad?.8:1.08));
        const d=hypot((x-mid.x)/rx,(y-mid.y)/ry);
        if(d<=1.1 && d<dist){choice=obj;dist=d}
        if(onPad && obj.count && Math.abs(x-p.x)<rx*.72&&y>=p.y && y<=this.screen(obj.x,0,obj.z).y && dist>1){
          choice=obj;dist=1;
        }
      }
      if(m.load && choice===m.currentPad && choice.count && !choice.span){
        // A tap on the top of a stack retains some of the player's aiming error.
        const center=this.screen(choice.x,m.surface(choice),choice.z);
        const dx=(x-center.x)/this.scale,dz=(y-center.y)/(this.scale*this.v);
        const r=hypot(dx,dz);
        if(r>.24 && r<=1.02){
          const gain=.7*(1-.24/r);
          return {x:choice.x+(dx*this.c+dz*this.s)*gain,z:choice.z+(dz*this.c-dx*this.s)*gain};
        }
      }
      return choice||this.ground(x,y);
    }
    fit(w,h,dpr,cover=false) {
      const c=this.canvas;
      this.w=w;this.h=h;this.cover=cover;
      c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);
      this.dpr=dpr;
      this.portrait=!cover && w/h<1.12;
      const yaw=cover?.18:this.portrait?PI/2+.169:.245;
      const pitch=cover?.34:this.portrait?.803:.56;
      this.s=sin(yaw);this.c=cos(yaw);this.v=sin(pitch);this.u=cos(pitch);
      this.cx=w*.5;
      this.scale=this.portrait?Math.min(w/11.06,h/13.4):Math.min(w/15.42,h/11.15);
      this.cy=h/2+this.scale*(this.portrait?1.12:1.57);
      this.cache=null;
    }
    view(){
      const a=this.dpr*this.scale,g=this.g;
      g.setTransform(a,0,0,a,this.cx*this.dpr,this.cy*this.dpr);
      g.lineJoin=g.lineCap='round';
    }
    fill(color,border=ink,b=.028){
      const g=this.g;
      if(color){g.fillStyle=color;g.fill()}
      if(border){g.strokeStyle=border;g.lineWidth=b;g.stroke()}
    }
    fade(x,y,a,b,...colors){
      const m=this.g.createLinearGradient(x,y,a,b);
      colors.forEach((c,i)=>m.addColorStop(i/(colors.length-1),c));return m;
    }
    poly(pts,color,border=ink,w=.028,r=0,close=true) {
      const g=this.g,n=pts.length;
      g.beginPath();
      if(r&&close){
        for(let i=0;i<n;i++){
          const p=pts[i];
          const edge=(a)=>{
            const b=a[0]-p[0],c=a[1]-p[1],k=Math.min(.48,r/(hypot(b,c)||1));
            return [p[0]+b*k,p[1]+c*k];
          };
          g[i?'lineTo':'moveTo'](...edge(pts[(i+n-1)%n]));
          g.quadraticCurveTo(...p,...edge(pts[(i+1)%n]));
        }
      }else{
        g.moveTo(...pts[0]);for(let i=1;i<n;i++)g.lineTo(...pts[i]);
      }
      if(close)g.closePath();
      this.fill(color,border,w);
    }
    rect(x,y,w,h,r,c,b=ink,v=.028){
      const g=this.g;
      g.beginPath();g.roundRect(x,y,w,h,r);this.fill(c,b,v);
    }
    line(pts,c=ink,w=.026){this.poly(pts,null,c,w,0,false)}
    dot([x,y],r,c,b=ink,w=.028,ry=r){
      const g=this.g;
      g.beginPath();g.ellipse(x,y,r,ry,0,0,TAU);this.fill(c,b,w);
    }
    point(p,r=.074){
      this.dot(p,r,'#eed8ae','#735333',.021);
      this.line([shift(p,-r*.4,r*.32),shift(p,r*.4,-r*.32)],'#95704d',.018);
    }
    // Draw a detail in the plane spanned by two axes of a solid.
    plane(o,a,b,draw){
      const g=this.g;
      g.save();g.transform(a[0]-o[0],a[1]-o[1],b[0]-o[0],b[1]-o[1],o[0],o[1]);
      draw();g.restore();
    }
    flat(x,y,z,draw){
      this.plane(this.project(x,y,z),this.project(x+1,y,z),this.project(x,y,z+1),draw);
    }
    box(x,y,z,w,h,d,colors,r=.09,front=null,cap=null,side=null,edge=ink,width=.029){
      const P=(a,b,c)=>this.project(x+a,y+b,z+c);
      const f=P(-w/2,0,d/2),b=P(w/2,0,d/2),q=P(w/2,0,-d/2),
            ft=P(-w/2,h,d/2),bt=P(w/2,h,d/2),qt=P(w/2,h,-d/2),at=P(-w/2,h,-d/2);
      const [light,face,shade]=colors;
      this.poly([q,b,bt,qt],this.fade(...q,...bt,shade,face),edge,width,r);
      if(side)this.plane(bt,P(w/2,h,d/2-1),P(w/2,h-1,d/2),side);
      this.poly([f,b,bt,ft],this.fade(...ft,...shift(f,w*.07,0),mix(face,'#fff5d2',.22),face,mix(face,shade,.45)),edge,width,r);
      if(this.portrait&&!this.turn){
        const a=P(-w/2,0,-d/2);
        this.poly([a,q,qt,at],shade,edge,width,r);
      }else if(front)this.plane(ft,P(1-w/2,h,d/2),P(-w/2,h-1,d/2),front);
      this.poly([ft,bt,qt,at],this.fade(...ft,...qt,light,mix(light,'#fff4cf',.4),light),edge,width,r);
      if(cap)this.flat(x,y+h,z,cap);
      // Fine highlights just inside the top rim.
      if(w>.5&&d>.4&&(!this.portrait||this.turn))this.line([shift(ft,r+.04,-.035),shift(bt,-r-.05,-.035)],'#fff6cdab',.025);
    }
    cyl(x,y,z,r,h,colors,edge=ink) {
      const a=this.project(x,y,z),b=this.project(x,y+h,z),g=this.g;
      g.beginPath();g.ellipse(...a,r,r*this.v,0,0,PI);
      g.lineTo(b[0]-r,b[1]);g.ellipse(...b,r,r*this.v,0,PI,TAU);g.closePath();
      this.fill(this.fade(a[0]-r,0,a[0]+r,0,colors[2],colors[0],colors[1],colors[1],colors[2]),edge,.026);
      this.dot(b,r,colors[0],edge,.024,r*this.v);
    }
    rod(a,b,r,color,edge=ink){
      this.line([a,b],edge,r+.052);this.line([a,b],color,r);
      if(r>.1)this.line([shift(a,0,-r*.24),shift(b,0,-r*.24)],'#ffedbd98',r*.21);
    }
    shadow(x,y,z,a,b,alpha=.27){
      this.flat(x,y,z,()=>{
        const g=this.g;
        g.scale(a,b);
        const f=g.createRadialGradient(0,0,0,0,0,1);
        f.addColorStop(0,'rgba(102,61,28,'+alpha+')');f.addColorStop(.59,'rgba(106,66,31,'+alpha*.62+')');
        f.addColorStop(1,'#97552a00');
        this.dot([0,0],1,f,null);
      });
    }
    mark(type,x,y,r,c,stroke=null,w=.02) {
      const g=this.g;
      g.save();g.translate(x,y);g.scale(r,r);
      if(type===0){
        const pts=Array.from({length:10},(_,i)=>[sin(i*PI/5)*(i%2?.54:1),-cos(i*PI/5)*(i%2?.54:1)]);
        this.poly(pts,c,stroke,w/r,.14);
      }else if(type===1){
        g.beginPath();g.moveTo(0,.95);g.bezierCurveTo(-2,-.45,-.53,-1.45,0,-.55);
        g.bezierCurveTo(.53,-1.45,2,-.45,0,.95);this.fill(c,stroke,w/r);
      }else{
        this.poly([[.12,-1],[-.79,.18],[-.16,.18],[-.42,1],[.79,-.23],[.17,-.23],[.51,-1]],c,stroke,w/r,.045);
      }
      g.restore();
    }
    board(m) {
      const g=this.g;
      this.shadow(-.16,-.41,.26,8.12,5.53,.18);
      this.shadow(-.09,-.39,.12,7.4,5.07,.26);
      this.box(0,-.54,0,12.98,.46,8.48,['#ecd4a5','#e3b77b','#cb915e'],.24,()=>{
        for(let i=0;i<22;i++){
          const x=.25+(i*.58),y=.22+sin(i*3.1)*.09;
          this.line([[x,y],[x+.35,y-.016],[x+.56,y+.021]],'#935a2a60',.013);
        }
        for(const x of [.51,12.46])this.point([x,.26],.097);
        this.rect(5.74,.04,1.55,.39,.085,'#aa835c',ink,.019);
        this.rect(5.8,.01,1.43,.31,.055,'#f7dfab',ink,.017);
        for(let n=0;n<5;n++)this.line([[6.02+n*.22,.10],[5.95+n*.22,.24]],'#996840',.075);
      },null,null,'#a4764b');
      this.box(0,-.18,0,13.04,.18,8.52,['#f7e4bf','#f9d195','#deb276'],.22,null,()=>{
        this.rect(-6.27,-4.04,12.54,8.08,.39,this.fade(-6,-3,6,4,'#f4dfb8','#faedcf','#f9e6c4'),'#cda977',.026);
        // Maple strips and pencil marks on the play surface.
        for(let i=-3;i<=3;i++){
          this.line([[-6.24,i+.18],[6.22,i+.18]],'#b3864d31',.016);
          this.line([[-6.24,i+.21],[6.22,i+.21]],'#fffbeeae',.022);
        }
        for(let n=1;n<=136;n++){
          const x=-6+((n*2.389)%11.45),z=-3.85+((n*5.31)%7.6);
          this.line([[x,z],[x+.16,z+.009],[x+.23+.23*sin(n+2),z-.014],[x+.34+sin(n)*.29,z]],'#bb885229',.011);
        }
        this.rect(-3.07,-3.64,8.95,7.28,.45,'#fff8dc50',null);
        g.setLineDash([.18,.14]);
        this.rect(-3.07,-3.64,8.95,7.28,.45,null,'#bd966191',.033);g.setLineDash([]);
        for(let a=-2;a<6;a++)for(let b=-3;b<4;b++){
          this.line([[a-.07,b],[a+.07,b]],'#bd925d78',.017);
          this.line([[a,b-.07],[a,b+.07]],'#bd925d78',.017);
        }
        for(const a of [-6,6])for(const b of [-3.79,3.79])this.point([a,b],.097);
        for(let j=0;j<3;j++){
          const x=-4.64,z=1.14+j*.66;
          this.line([[x-.54,z-.25],[x,z+.01],[x+.54,z-.25]],'#c692465c',.15);
        }
      },null,'#9f7446');
      for(const p of m.pads)if(p.span)this.flat(p.x0,.02,p.z,()=>{
        for(let k=0;k<=p.span*2+.5;k+=.56)
          this.rect(-p.span-.31+k,-.76,.21,1.52,.04,'#dbb483','#b78e61',.024);
        for(const z of [-.52,.52]){
          this.rect(-p.span-.63,z-.075,p.span*2+1.26,.15,.042,'#a18f76','#78634f',.024);
          this.line([[-p.span-.57,z-.02],[p.span+.57,z-.02]],'#fff0cc',.043);
          for(const i of [-1,1])this.rect(i*(p.span+.6)-.11,z-.21,.22,.42,.03,red,ink,.02);
        }
      });
      this.faceCamera(-4.47,-1.85,()=>this.base());
    }
    base(){
      const x=-4.47,z=-1.85;
      this.shadow(x-.06,0,z+.05,2.39,2.42,.41);
      const tracks=()=> {
        this.rect(0,0,3.1,.76,.37,'#59514a',dark,.042);
        this.rect(.085,.08,2.93,.6,.31,'#827260','#c7aa83',.021);
        for(let i=0;i<5;i++){
          const p=[.44+i*.55,.38];
          this.dot(p,.245,'#474643',dark,.031);
          this.dot(p,.185,'#c39766','#edcc8f',.02);
          this.point(p,.092);
        }
        for(let i=0;i<13;i++)this.line([[.29+i*.206,.028],[.315+i*.206,.096]],'#332f30',.045);
      };
      for(const a of [-.86,.86]){
        this.box(x,0,z+a,3.1,.76,.64,['#9b907b','#68645b','#4d4742'],.25,tracks,()=>{
          for(let i=0;i<13;i++)this.line([[-1.29+i*.21,-.27],[-1.24+i*.21,.27]],'#61523d',.065);
        },null,dark);
      }
      this.box(x,.73,z,3.18,.32,2.47,[glow,gold,'#c57f27'],.12,()=>{
        this.rect(.61,.035,1.94,.25,.042,'#665648',dark,.02);
        for(let i=0;i<6;i++)this.line([[.88+i*.29,.071],[.74+i*.29,.238]],glow,.096);
        for(const a of [.33,2.84])this.rect(a-.135,.05,.27,.21,.066,'#ffefb6',ink,.02);
      });
      this.cyl(x,1.07,z,1.2,.27,['#b3a288','#7d7160',dark]);
      this.box(x-.08,1.31,z,2.72,1.92,2.05,['#ffdb79','#ffc44e','#cd7726'],.24,()=>{
        // Painted windscreen and rubber gasket.
        this.rect(.14,.19,2.43,1.25,.26,'#79563a',ink);
        this.rect(.2,.23,2.31,1.12,.235,this.fade(.6,0,1,1.3,'#89babb','#d4e9cf','#fff1be'),dark,.031);
        for(const [a,b] of [[.39,.71],[.58,.58]])this.line([[a,b],[a+.17,b-.24]],'#fffde0a6',.077);
        for(const a of [.91,1.87]){
          this.dot([a,.792],.085,'#533d32',null,0,.141);
          this.dot([a+.021,.72],.021,white,null);
          this.dot([a+(a<1?-.202:.2),1.044],.146,'#f29465dd',null,0,.081);
        }
        this.g.beginPath();this.g.moveTo(1.23,.96);this.g.quadraticCurveTo(1.39,1.16,1.55,.96);this.fill(null,'#6b4933',.052);
        for(let i=0;i<5;i++)this.line([[1.03+i*.166,1.66],[1.11+i*.166,1.66]],ink,.066);
        for(const xx of [.39,2.33]){
          this.dot([xx,1.64],.164,'#e79548');
          this.dot([xx,1.64],.111,'#fff2bb',ink,.018);
        }
      },null,()=>{
        this.rect(.12,.19,1.61,1.1,.16,'#775439',ink,.044);
        this.rect(.17,.24,1.48,.99,.13,'#89aeaa',dark,.04);
        this.line([[.81,.24],[.81,1.22]],dark,.079);
        for(let j=0;j<3;j++)this.line([[1,1.46+.12*j],[1.65,1.46+.12*j]],ink,.04);
      });
      this.box(x-.08,3.2,z,2.86,.18,2.28,['#ffe79b','#fff3bd','#efb95d'],.12);
      this.cyl(x-.9,3.4,z+.56,.24,.085,['#aaa493','#73695a',dark]);
      this.cyl(x-.9,3.48,z+.56,.177,.23,['#ffd487',red,'#a5432f']);
      this.cyl(x+.13,3.4,z-.14,.88,.18,['#b3a184','#866e52',dark]);
    }
    wheel(p,r,angle=0,c=gold){
      this.dot(p,r,gray,dark,.036);
      this.dot(p,r*.77,c,dark,.024);
      for(let i=0;i<3;i++){
        const a=i*TAU/3+angle;
        this.line([shift(p,r*.25*cos(a),r*.25*sin(a)),shift(p,r*.59*cos(a),r*.59*sin(a))],ink,r*.115);
      }
      this.point(p,r*.24);
    }
    arm(m){
      const base={x:-4.34,z:-1.99},tip=m.tip,dist=distance(base,tip);
      const dx=(tip.x-base.x)/dist,dz=(tip.z-base.z)/dist;
      const P=(t,h,d=0)=>this.project(base.x+t*dx-d*dz,h,base.z+t*dz+d*dx);
      const hi=6.27;
      const A=P(0,3.94),B=P(dist,hi),C=P(-.84,4.14);
      this.cyl(base.x,3.55,base.z,.7,.34,['#ffdc7e',gold,'#b47c3b']);
      // Drum, cable guide and diagonal support strut.
      this.rod(P(-.84,3.86,-.39),P(.25,3.9,-.39),.3,gold);
      this.rod(P(-.84,4.14,-.31),P(-.84,4.14,.38),.62,gray);
      for(let i=0;i<7;i++)this.dot(P(-.84,4.14,-.34+i*.106),.32,null,'#e3c193',.054);
      this.wheel(P(-.84,4.14,.39),.395,-m.angle,red);
      this.line([shift(C,-.03,-.35),P(.52,4.99),shift(B,0,-.28)],'#5a5247',.047);
      this.line([shift(C,-.02,-.39),P(.52,5.04),shift(B,0,-.32)],'#aa9070',.022);
      this.rod(A,P(.52,4.99),.16,gold);
      this.wheel(P(.52,4.99),.172,m.angle);
      const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
      const end=lerp(A,B,.54);
      this.rod(P(.47,3.61),end,.112,'#a2a597');
      this.rod(P(.47,3.61),lerp(P(.47,3.61),end,.59),.241,'#da852b');
      const len=hypot(B[0]-A[0],B[1]-A[1]),g=this.g;
      g.save();g.translate(...A);g.rotate(Math.atan2(B[1]-A[1],B[0]-A[0]));
      const k=Math.min(2.32,len*.54);
      this.rect(k-.3,-.18,len-k+.32,.36,.032,this.fade(0,-.2,0,.2,'#fff0b0','#f6bb53','#d48d38'));
      this.rect(k*.88,-.115,len-k*.9,.12,.04,'#af702f',null);
      this.line([[k+.04,.103],[len-.16,.103]],glow,.038);
      const truss=Math.max(k,len-.97);
      this.rod([k-.32,-.235],[truss,-.235],.15,'#eea93a');
      this.rod([k-.32,.235],[truss,.235],.13,'#eea93a');
      const n=Math.max(1,Math.ceil((truss-k)/.64));
      for(let i=0;i<n;i++){
        const a=k+(truss-k)*i/n,b=k+(truss-k)*(i+1)/n,s=i%2?-.21:.21;
        this.rod([a,s],[b,-s],.094,'#ffcc5f');
      }
      this.rect(0,-.39,k,.79,.12,this.fade(0,-.4,0,.39,'#fff1aa',gold,'#eb9a2b'),ink,.037);
      this.line([[.23,-.31],[k-.15,-.31]],'#fff7bc',.052);
      this.rect(.28,-.214,k-.45,.4,.06,'#d78b31',ink,.021);
      this.rect(.31,-.178,k-.51,.307,.039,'#ffe697',null);
      for(let j=.43;j<k-.28;j+=.28)this.line([[j,.066],[j+.131,-.102]],'#995527',.105);
      this.rect(k-.15,-.441,.23,.88,.055,'#f0ac3e',ink,.034);
      this.rect(truss-.06,-.31,.16,.62,.034,'#e09940');
      g.restore();
      this.wheel(A,.449,Math.atan2(dz,dx),glow);
      this.wheel(B,.337,m.angle,'#fa9f41');
      const head=this.project(m.hook.x,m.y+.64,m.hook.z);
      for(const f of [-1,1]){
        const a=shift(B,.152*f,.135),b=shift(head,.127*f,0);
        this.line([a,b],'#534a3e',.054);
        this.line([shift(a,.012,0),shift(b,.012,0)],'#eed8b2',.015);
      }
    }

    parcel(x,y,z,type) {
      const [color,light,shade,line]=paints[type];
      const colors=[light,color,shade];
      const g=this.g;
      if(type===1){
        this.cyl(x,y,z,.715,height,colors,line);
        for(const h of [.035,.92])this.cyl(x,y+h,z,.747,.134,['#e5d3a5','#f7e4b7','#be9f73']);
        const [u,v]=this.project(x,y+height*.48,z+.73);
        this.mark(type,u,v,.37,white,line,.02);
        this.flat(x,y+height,z,()=>{
          this.dot([0,0],.564,color,line,.029);
          this.mark(type,0,0,.43,white,line);
          this.dot([.42,-.23],.082,'#bf9b6a',ink,.021);
        });
      }else{
        this.box(x,y,z,1.45,height,1.42,colors,.106,()=>{
          this.rect(.102,.097,1.25,.96,.07,color,line,.025);
          this.rect(.146,.134,1.165,.889,.05,null,light,.026);
          if(type===2){
            for(const a of [.23,1.22])for(let i=0;i<3;i++)
              this.line([[a,.3+i*.21],[a,.429+i*.21]],line,.056);
          }else{
            for(const a of [.19,1.1])this.line([[a,.83],[a+.17,.83]],'#ffd49497',.016);
            this.line([[.19,.32],[.44,.32]],'#ae3a195e',.021);
          }
          for(const a of [.092,1.359])for(const b of [.108,1.05])this.dot([a,b],.037,white,line,.016);
          this.mark(type,.729,.567,.447,white,line,.019);
        },()=>{
          this.rect(-.6,-.587,1.2,1.174,.08,color,line,.019);
          for(const a of [-.503,.503])this.line([[a,-.56],[a,.57]],light,.041);
          if(type===2)this.dot([0,0],.459,'#acc9d1',line,.022);
          this.mark(type,0,0,.421,type===2?line:white,line);
        },()=>{
          this.rect(.118,.087,1.16,.964,.05,shade,line,.024);
          for(const a of [.36,.71,1.06])this.line([[a,.218],[a,.911]],type===2?line:color,.086);
        },line,.032);
      }
    }
    platform(p,m){
      const [col,light,shade,line]=paints[p.type],{x,z}=p;
      const g=this.g;
      if(p.span){
        const phase=(x-p.x0)/.228;
        this.box(x,.147,z,1.964,.224,1.81,['#f8d594','#ebad58','#b57737'],.043);
        for(const i of [-1,1])this.wheel(this.project(x+i*.62,.236,z+(this.portrait?-.861:.861)),.23,phase,glow);
      }
      this.faceCamera(x,z,()=>this.box(x,p.base-.181,z,2.067,.181,1.924,[light,col,shade],.145,null,()=>{
        this.rect(-.93,-.874,1.86,1.748,.19,col,line,.023);
        g.setLineDash([.102,.094]);
        this.rect(-.82,-.747,1.64,1.494,.13,null,white,.039);g.setLineDash([]);
        this.mark(p.type,0,0,.651,white,line,.02);
      },null,line));
      if(p.count)this.shadow(x,p.base,z,1.02,1.08,.36);
      this.faceCamera(x,z,()=>{
        for(let j=0;j<p.count;j++)this.parcel(x,p.base+height*j,z,p.type);
      });
      if(this.cover)return;
      const pos=this.project(x,m.surface(p),z);
      if(p.count===p.total){
        const a=shift(pos,.53,-.44);
        this.dot(a,.259,'#67936a','#fffbe5',.047);
        this.line([shift(a,-.107,-.006),shift(a,-.031,.082),shift(a,.137,-.11)],white,.066);
      }else if(p.total>1){
        const a=this.portrait?this.project(x+1.34,.08,z):this.project(x,.08,z+1.29);
        for(let j=0;j<p.total;j++){
          this.dot(shift(a,(j-(p.total-1)/2)*.355,0),.128,j<p.count?col:'#fff6dc',line,.032);
        }
      }
    }
    grapple(m){
      const {x,z}=m.hook,y=m.y;
      const at=(a,b,c=0)=>this.project(x+a,y+b,z+c);
      if(m.load)this.parcel(x,m.bottom,z,m.load.type);
      this.wheel(at(0,.607),.237,-m.angle,glow);
      if(m.tool){
        this.cyl(x,y+.045,z,.64,.298,['#a3beca','#6289a2','#3d5f73'],gray);
        this.cyl(x,y+.297,z,.531,.179,['#f99e76',red,'#ad5039']);
        this.mark(2,...at(0,.312,.641),.234,white,ink);
        if(m.phase==='lower'||m.phase==='rise'||m.load){
          for(const a of [-1,1])this.line([at(a*.61,.3),at(a*.86,.2),at(a*.738,.153),at(a*.99,.02)],'#3f91cb',.054);
        }
      }else{
        for(const s of [-1,1]){
          const d=s*(1.043-m.claw*.238),b=at(d,.116,.14),c=at(d,-.258,.14);
          this.rod(at(s*.267,.297,.11),b,.161,'#737576',dark);
          this.rod(b,c,.187,gold);
          this.rod(c,at(d-s*.146,-.306,.14),.142,iron,dark);
          this.point(b,.088);
        }
        this.box(x,y+.078,z,1.008,.421,.786,[glow,gold,'#c06c28'],.089,()=>{
          for(let j=0;j<3;j++)this.line([[.115+j*.249,.332],[.314+j*.249,.076]],dark,.136);
        });
        this.dot(at(0,.495,.25),.101,m.guide().ok?'#80c681':'#fff5be',dark,.031);
      }
    }
    reticle(m){
      const {hook,target}=m,g=this.g;
      const {obj,d}=m.closest(hook);
      const h=d<.95?(m.load?m.surface(obj):height):.026;
      const ok=m.guide().ok;
      const p=this.project(hook.x,h,hook.z),q=this.project(hook.x,m.bottom-.08,hook.z);
      const color=ok?'#32795b':'#b56626';
      if(m.phase==='free' && distance(target,m.tip)>.38){
        this.flat(target.x,.03,target.z,()=>{
          this.dot([0,0],.306,null,'#806951',.046);
          this.dot([0,0],.09,'#806951',null);
        });
      }
      if(m.bottom<h+.08 || m.phase==='lock')return;
      g.setLineDash([.089,.097]);this.line([p,q],color,.034);g.setLineDash([]);
      this.flat(hook.x,h,hook.z,()=>{
        const R=ok?.854:.499;
        for(const [c,b] of [['#fffbe7',.116],[color,.059]]){
          this.dot([0,0],R,null,c,b);
          for(let j=0;j<4;j++){
            this.line([[R-.107,0],[R+.161,0]],c,b);g.rotate(PI/2);
          }
        }
        if(!ok)this.dot([0,0],.088,color,white,.047);
      });
    }
    cues(m,reduced){
      const g=this.g;
      if(m.phase==='free'&&!m.request&&!m.guide().ok){
        let goal=m.currentPad || m.items.find(i=>!i.done&&matches(i.type,m.tool))||m.items.find(i=>!i.done);
        if(goal && (!m.started || m.load || m.idle>2.1)){
          const wave=reduced?0:.078*sin(m.clock*4.8);
          const a=this.project(goal.x,(m.load?m.surface(goal):height),goal.z);
          const off=m.load?-.12:-.23;
          if(distance(goal,m.hook)>1.28){
            g.save();g.translate(a[0],a[1]+off-.79+wave);
            this.poly([[-.132,-.396],[.132,-.396],[.132,-.125],[.372,-.125],[0,.243],[-.372,-.125],[-.132,-.125]],'#ffce57',ink,.042,.056);
            g.restore();
          }
          if(m.load&&goal.span){
            const future=railX(goal,m.clock+m.duration(goal));
            const p=this.project(future,m.surface(goal)+.015,goal.z);
            this.dot(p,.164,'#fff8db','#825b34',.034);
            this.dot(p,.071,'#83562b',null);
          }
        }
      }
      const plan=m.swingPlan();
      if(plan?.near&&(!m.guide().ok||m.speed>.32)){
        const h=m.surface(m.currentPad)+.055;
        const end=this.project(plan.end.x,h,plan.end.z),goal=this.project(plan.receiver.x,h,plan.receiver.z);
        const tint=plan.ok?'#196748':'#8d442e';
        g.setLineDash([.09,.08]);
        this.line([this.project(m.hook.x,m.bottom,m.hook.z),end],tint,.039);
        g.setLineDash([]);
        this.dot(goal,.092,white,ink,.028);
        this.dot(end,.204,white,tint,.048);
        this.dot(end,.093,tint,null);
      }
      if(m.burst&&!reduced){
        const b=m.burst,t=(m.clock-b.at)/.72;
        const p=this.project(b.x,b.y,b.z);
        g.save();g.globalAlpha=1-t;
        for(let i=0;i<12;i++){
          const a=i*2.397;
          this.mark(0,...shift(p,cos(a)*(.46+t*1.38),sin(a)*(.86+t*.76)-1.41*t+.39*t*t),.168*(1-t*.6),i%2?gold:'#fff6ca','#9e7837',.018);
        }
        g.restore();
      }
    }
    draw(m,reduced=false){
      const g=this.g,c=this.canvas;
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
      if(!this.cover){
        if(!this.cache||this.level!==m.index){
          this.cache=document.createElement('canvas');
          this.cache.width=c.width;this.cache.height=c.height;
          this.g=this.cache.getContext('2d');this.view();this.board(m);
          this.g=g;this.level=m.index;
        }
        g.drawImage(this.cache,0,0);
      }
      this.view();
      if(this.cover)this.base();
      // Depth sort with the horizontal camera axis. Floor shadows are a separate pass.
      const objects=[...m.pads,...m.items.filter(i=>!i.done&&i!==m.load)];
      objects.sort((a,b)=>(a.z-b.z)*this.c+(a.x-b.x)*this.s);
      for(const o of objects){
        const r=o.base?1.56:1.23;
        this.shadow(o.x-.14,.003,o.z+.16,r,r*.87,o.base?.23:.33);
      }
      const {x,z}=m.hook;
      const radius=m.load?1.21:.88;
      this.shadow(x,.015,z,radius,radius,this.cover?.15:.2);
      for(const o of objects) {
        if(o.base)this.platform(o,m);
        else{
          const a=m.phase==='lower'&&m.tool&&m.focus===o?Math.pow(Math.min(1,m.time/m.durationNow),2):0;
          const xx=o.x+(m.hook.x-o.x)*a,zz=o.z+(m.hook.z-o.z)*a;
          this.faceCamera(xx,zz,()=>this.parcel(xx,0,zz,o.type));
        }
      }
      if(!this.cover)this.reticle(m);
      this.arm(m);
      this.faceCamera(x,z,()=>this.grapple(m));
      if(!this.cover)this.cues(m,reduced);
    }
  }
  return Painting;
})();
