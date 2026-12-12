'use strict';
const StudioArt=(()=>{
  const {N,clamp}=Clay, tau=Math.PI*2, {sin,cos,abs,sqrt}=Math;
  const ink='#684936',cream='#fff3d4',gold='#dea34a';
  // Body, light, shadow, underglaze ink, slip, second pigment.
  const ware=[
    ['#83bdb2','#c9e4cf','#39736e','#255859','#fff0c8','#e28954'],
    ['#f5e6c9','#fff9e8','#c9aa86','#305580','#5e94ad','#d37950'],
    ['#45618a','#7895b0','#233352','#f9d392','#ffedd0','#da8058'],
    ['#e19889','#fcd5ae','#a85351','#873e49','#fff2cf','#586f5b'],
    ['#dda547','#ffdb89','#a56133','#743d2b','#fff5d1','#ac492f'],
    ['#98a475','#d5d79a','#516144','#344e41','#fff2ce','#cb5135'],
    ['#b6a4c6','#eddaed','#73567d','#614064','#fff6d6','#ae6152']
  ];
  const earth=['#d48a5f','#f6bf8c','#984f3c','#753e2a','#ffdbac','#a05236'];
  const sample=(p,i)=>{
    const z=clamp(i,0,N),a=Math.floor(z);
    return p.r[a]+((p.r[a+1]??p.r[a])-p.r[a])*(z-a);
  };
  function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
  function painter(c){
    c.lineJoin='round';c.lineCap='round';
    function paint(fill,stroke,width=1){
      if(fill){c.fillStyle=fill;c.fill()}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
    }
    function oval(x,y,rx,ry,fill,stroke,w,rot=0){
      c.beginPath();c.ellipse(x,y,rx,ry,rot,0,tau);paint(fill,stroke,w);
    }
    function path(s,f,l,w){
      const a=new Path2D(s);
      if(f){c.fillStyle=f;c.fill(a)}
      if(l){c.lineWidth=w||1;c.strokeStyle=l;c.stroke(a)}
    }
    function grad(x,y,a,b,colors){
      const g=c.createLinearGradient(x,y,a,b);
      colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g;
    }
    function at(x,y,size,angle,fn){
      c.save();c.translate(x,y);c.scale(size,size);c.rotate(angle);fn();c.restore();
    }
    function spark(x,y,s,col){
      at(x,y,s,0,()=>path('M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10',col));
    }
    function leaf(x,y,s,a,f,vein){
      at(x,y,s,a,()=>{
        path('M0 0Q-11 -13 2 -27Q13 -6 0 0',f);
        path('M0 0Q-1 -7 2 -21',null,vein,1.1);
      });
    }
    function flower(x,y,s,a,f,g){
      at(x,y,s,a,()=>{
        for(let j=0;j<5;j++){
          c.rotate(tau/5);
          path('M0 0C-10 -6 -8 -16 -3 -14L0 -12Q8 -18 7 -9Q6 -3 0 0',f);
          oval(0,-5,.7,2.6,g);
        }
        oval(0,0,3.5,3.3,g);
      });
    }
    function motif(id,pal){
      const [base,light,shade,line,slip,alt]=pal;
      switch(id){
        case 0:path('M-15 15L15 -15',null,line,2);oval(0,0,19,19,null,line,2);break;
        case 1:
          path('M-33 9Q-16 18 2 6T33 -8M-18 12L-24 -2M15 -3L17 -15',null,line,1.6);
          leaf(-17,11,.76,-.83,line,slip);leaf(13,0,.83,1.9,line,slip);
          leaf(-6,10,.55,2.86,slip,line);
          flower(0,-5,1.25,-.2,slip,alt);flower(20,-15,.54,.4,alt,slip);break;
        case 2:
          for(let j=0;j<2;j++) for(let k=-1;k<=1;k++){
            at(32*k+j*16,j*14,1,0,()=>{
              for(let m=0;m<3;m++){
                c.beginPath();c.arc(0,7,16-5*m,Math.PI,tau);paint(m?null:base,m===1?line:slip,2.1);
              }
            });
          }break;
        case 3:
          oval(12,-13,7,7,alt);
          path('M-36 15L-12 -18L14 15Z',line);
          path('M-21 -5L-12 -18L-1 -4L-9 -8L-12 -4L-15 -9Z',slip);
          path('M-6 15L16 -5L34 15Z',slip);
          path('M-29 19L12 19M17 19L26 19',null,line,1.6);break;
        case 4:
          path('M11 0Q21 -1 26 -13Q17 2 30 10Q17 8 11 0',alt);
          path('M-24 0Q-4 -20 15 0Q-1 18 -24 0',slip,line,1.3);
          path('M-10 -7Q-6 -1 -10 7M1 -4L7 0L1 5M-5 -3L0 0L-5 4',null,line,1.4);
          oval(-15,0,2,2,line);oval(-26,-9,2.8,2.8,null,slip,1.5);oval(-21,-15,1.5,1.5,slip);break;
        case 5:
          path('M-31 3Q-20 20 -8 4T11 -5T31 3',null,line,2.1);
          for(let j=0;j<5;j++){
            let x=j*11-22,y=-10*sin(x*.105);
            leaf(x,y,.72,j%2?2.42:-.55,j%2?line:slip,base);
            oval(x-5,y,2.7,2.7,alt);
          }break;
        case 6:
          oval(-2,0,17,17,slip);oval(6,-5,15,15,base);
          spark(15,-6,1.1,alt);spark(6,10,.62,line);spark(-26,-9,.51,line);
          oval(23,12,2,2,slip);break;
      }
    }
    function outline(p){
      c.beginPath();c.moveTo(-p.r[0],-p.h);
      for(let i=1;i<=N;i++) c.lineTo(-p.r[i],p.h*(i/N-1));
      c.ellipse(0,0,p.r[N],.15*p.r[N],0,Math.PI,0,true);
      for(let i=N-1;i>=0;i--) c.lineTo(p.r[i],p.h*(i/N-1));
      c.ellipse(0,-p.h,p.r[0],.15*p.r[0],0,0,Math.PI,true);c.closePath();
    }
    function ring(r,y,f,w,start=0,end=Math.PI){
      c.beginPath();c.ellipse(0,y,r,r*.15,0,start,end);paint(null,f,w);
    }
    // Handles and pouring spouts are fitted after throwing. Project their
    // attachment points onto the turned body, one behind and one in front.
    function fitting(p,a,spout,fired){
      const [base,light,shade,line]=ware[p.color],h=p.h;
      const point=(x,v)=>[x*cos(a),h*(v-1)+x*.15*sin(a)];
      const curve=(start,...q)=>{
        c.beginPath();c.moveTo(...start);c.bezierCurveTo(...q.flat());
      };
      const top=sample(p,N*.24)-3,low=sample(p,N*.72)-4;
      const finish=fired?'#f4ca74':light;
      c.save();
      if(spout){
        const shoulder=sample(p,N*.48)-7;
        const lip=point(151,.08);
        const body=point(shoulder,.48);
        const b=point(Math.min(146,shoulder+42),.46),d=point(118,.16);
        for(const [col,w] of [[ink,26],[shade,23],[base,17],[light,8]]){
          curve(body,b,d,lip);paint(null,col,w);
          c.translate(0,-1.3);
        }
        oval(...lip,13,5,finish,ink,1.2);oval(...lip,9,3,shade,line,.8);
      }else{
        const outside=Math.max(top,low,Math.max(...p.r));
        const x=Math.min(169,outside+79);
        const start=point(top,.24),end=point(low,.72);
        for(const [col,w] of [[ink,18],[shade,15],[base,12],[light,3.5]]){
          curve(start,point(x,.01),point(x,.58),end);
          paint(null,col,w);c.translate(0,-.8);
        }
        oval(...start,7,6,finish,ink,1.2);
      }
      c.restore();
    }
    function pot(p,raw=false,angle=0,preview=false,fired=!!p.serial){
      const pal=raw?earth:ware[p.color], [base,light,dark,line,slip]=pal;
      const h=p.h,r=p.r[0],foot=p.r[N],rand=rng(335);
      const kind=p.fitting??p.id;
      const jug=!raw&&(kind===11||kind===18),cup=!raw&&(kind===1||kind===5);
      const handle=jug?angle+Math.PI:angle;
      if((jug||cup)&&sin(handle)<0)fitting(p,handle,false,fired);
      if(jug&&sin(angle)<0)fitting(p,angle,true,fired);
      oval(0,2,foot*.99,foot*.15+3,dark,ink,1.35);
      ring(foot*.97,3,'#f4c98e',1.8);
      c.save();outline(p);c.clip();
      c.fillStyle=base;c.fillRect(-150,-300,300,330);
      // A separate horizontal wash for each section keeps light on the curved flank.
      for(let y=-h;y<=foot*.15+2;y+=2){
        const i=(1+y/h)*N, a=sample(p,i);
        const tilt=clamp((sample(p,i+3)-sample(p,i-3))*N/(6*h),-1,1);
        c.fillStyle=grad(-a,0,a,0,[base,light,light,base,base,base,dark,dark,base]);
        c.fillRect(-150,y,300,2.3);
        c.fillStyle=tilt<0?'#501310':'#fff6cd';
        c.globalAlpha=abs(tilt)*.21;c.fillRect(-150,y,300,2);c.globalAlpha=1;
      }
      c.fillStyle=grad(0,-h,0,20,['#50201424','#fffae913','#ffe6b509','#5a1a1912','#521b183a']);
      c.fillRect(-150,-h,300,h+23);
      // Thrown ridges and broken brush marks.
      for(let y=-h+3;y<1;y+=raw?5+rand()*6:10+rand()*9){
        const a=sample(p,N*(1+y/h)), wobble=sin(y*2+angle)*.7;
        ring(a+4,y+wobble,raw?'#73301929':'#ffffff1c',raw?2.5:1.3);
        ring(a+3,y+2+wobble,raw?'#fff1c553':'#60332116',1.2);
        ring(a+3,y+wobble,raw?'#873b2640':'#ffffff33',.75,.2+rand(),2+rand());
      }
      if(!preview)for(let k=0;k<(raw?540:300);k++){
        const i=rand()*N,a=sample(p,i),b=rand()*tau+angle;
        if(cos(b)<0)continue;
        oval(sin(b)*a,h*(i/N-1)+a*.15*cos(b),rand()*1.45+.18,rand()*.84+.2,
          rand()<.52?'#572c223b':'#fffadb77');
      }
      if(!raw){
        const y=-h*(1-p.band), radius=sample(p,p.band*N), n=Math.max(4,Math.round(tau*radius/75));
        if(p.motif){
          const s=Math.min(1.48,tau*radius/n/65,h/94);
          for(let j=0;j<n;j++){
            const a=j*tau/n+angle;
            if(cos(a)<.05)continue;
            c.save();c.translate(sin(a)*radius,y+.15*radius*cos(a));
            c.transform(cos(a)*s,-sin(a)*s*.15,0,s,0,0);
            motif(p.motif,pal);c.restore();
          }
        }
        for(const stroke of p.lines){
          c.strokeStyle=pal[stroke.tint];c.lineWidth=stroke.w;
          c.beginPath();let up=true;
          for(const [a,t] of stroke.pts){
            const f=a+angle, rad=sample(p,t*N);
            if(cos(f)<0){up=true;continue}
            const x=rad*sin(f),v=h*(t-1)+.15*rad*cos(f);
            if(up){c.moveTo(x,v);c.lineTo(x+.07,v);up=false}
            else c.lineTo(x,v);
          }
          c.stroke();
        }
        for(const t of [.068,.91,.937]){
          const a=sample(p,t*N);
          ring(a+4,h*(t-1),t<.92?line:slip,t<.92?2:1.2);
        }
        c.fillStyle=grad(-radius,0,radius,0,['#483b3820','#fff9e92e','#fff5d002','#2c1a2226','#3c171607']);
        c.fillRect(-150,-h,300,h+22);
      }
      // After firing, pools of gold collect on the rim and foot. Specks are
      // seeded per piece so its finish stays identical on the shelf.
      if(fired&&!raw){
        const speck=rng(p.serial||132);
        for(let i=0;i<114;i++){
          const theta=speck()*tau+angle,u=speck(),k=speck()<.48?u*u*.21:.77+.23*u;
          const a=sample(p,k*N),s=.4+speck()*1.25;
          if(cos(theta)<0)continue;
          const x=sin(theta)*a,y=h*(k-1)+a*.15*cos(theta);
          oval(x,y,s,s*.7,i%2?'#eaa84f':'#ffeca5');
          if(i%21===0)spark(x,y,.28+.17*cos(angle*3+i),'#fff6ba');
        }
        ring(foot,0,'#e7a748',3.2);ring(foot,-1,'#fff4b3',1);
        const x=sin(angle+.84)*100;
        c.fillStyle=grad(x-60,0,x+60,0,['#fffce300','#fffdd82c','#fffceb00']);
        c.fillRect(-150,-h,300,h+24);
      }
      // Reflections taper and break up across the shoulder.
      for(const [lo,hi,x,w] of [[.11,.32,-.56,5],[.36,.45,-.56,2],[.12,.24,-.46,1.7],[.59,.75,-.62,2.6],[.05,.83,.91,1.4]]){
        c.beginPath();
        for(let i=lo*N;i<=hi*N;i++){
          const a=sample(p,i);c.lineTo(a*x,h*(i/N-1)+a*.12);
        }
        paint(null,raw?'#fff4d23d':fired?'#fffef4ca':'#fffef46c',w);
      }
      c.restore();outline(p);paint(null,ink,1.6);
      if((jug||cup)&&sin(handle)>=0)fitting(p,handle,false,fired);
      if(jug&&sin(angle)>=0)fitting(p,angle,true,fired);
      const d=clamp(r*.087,3.8,9);
      oval(0,-h,r,r*.15,fired&&!raw?grad(-r,0,r,0,['#c88b4b','#fff0a4','#d08b38','#fff3b4','#c07732']):light,ink,1.65);
      oval(0,-h,r-d,(r-d)*.143,grad(0,-h-r*.15,0,-h+r*.15,[base,dark,dark,'#553830']),ink,1);
      ring(r-d,-h,light,.85,3.45,4.94);
      ring(r-.9,-h,slip,2.3,1.9,2.94);ring(r-.5,-h,'#fffbdf',1.4,.34,.7);
      ring(r,-h+3,raw?'#92413090':fired?'#dfa844':line,fired?2:1.2);
    }
    function wheel(a){
      oval(5,75,162,24,'#86502b14');oval(2,69,147,23,'#78412221');
      const wood=grad(-146,0,140,0,['#c48a5b','#f9d498','#daa069','#a76949','#c28654']);
      path('M-113 32L-116 57C-119 92 111 98 116 58L113 30Z',wood,ink,1.65);
      ring(115,58,'#77463794',1.4);ring(115,62,'#ffe3a386',1.4);
      oval(0,34,130,31,'#905938',ink,1.6);
      path('M-163 8L-162 31C-157 75 160 78 162 30L163 8Z',wood,ink,1.8);
      const rand=rng(817);
      for(let i=0;i<46;i++){
        const t=(a+i/46*tau)%tau;
        if(sin(t)<.06)continue;
        let x=161*cos(t),y=24+33*sin(t);
        oval(x,y,2.4*sin(t),1.2,'#a566427a');
        if(i%4===0)path(`M${x} ${y-8}l1 11`,null,'#a4664177',1.2);
      }
      ring(161,32,'#fff2b8ad',1.8);
      oval(0,8,163,39,'#e8b77c',ink,1.8);oval(0,5,162,38,'#f5d4a1',ink,1.3);
      oval(0,5,155,35,'#e9be86','#b2774f',1);
      for(let i=0;i<22;i++){
        const r=rand()*123+27,t=rand()*tau+a;
        c.beginPath();c.ellipse(0,4,r,.229*r,0,t,t+rand()*2.2);
        paint(null,i%2?'#fff1bdc4':'#a366415c',rand()*1.6+.6);
      }
      for(let i=0;i<4;i++){
        const t=i*Math.PI/2+a;
        oval(143*cos(t),5+33*sin(t),4,1.8,'#926449','#ffe7b6',1);
      }
      oval(0,4,104,23,'#78412d36');oval(0,5,88,19,'#71412848');
    }
    function brush(x,y,s,a,color){
      at(x,y,s,a,()=>{
        path('M-3 3L-4 -93Q0 -99 4 -93L3 3Z',color,ink,1.5);
        path('M-1 -88L0 -8',null,'#fff5c388',1.6);
        path('M-5 -84L-6 -103L6 -103L5 -84Z','#b6b6a2',ink,1.4);
        path('M-4 -89L4 -89M-5 -99L5 -99',null,ink,1);
        path('M-6 -103Q-11 -113 -3 -126Q1 -133 -1 -140Q16 -113 6 -103Z','#875741',ink,1.3);
        path('M-5 -106Q-7 -115 0 -125M3 -106L5 -115',null,'#e4b985',1.5);
      });
    }
    function props(width=850,above=300){
      // The workbench fades into the paper beyond the tools.
      c.fillStyle=grad(-438,0,438,0,['#dcb78200','#dcb78230','#e3bb8326','#dcb78230','#dcb78200']);
      c.fillRect(-438,-34,876,101);
      const rand=rng(12);
      for(let i=0;i<31;i++){
        const x=rand()*760-400,y=rand()*118-36;
        path(`M${x} ${y}q34 -1 65 0`,null,'#ad765e35',.95);
      }
      path('M-386 -35Q-215 -34 -164 -35M162 -35L394 -35M-386 67Q-242 68 -169 67M173 67L341 67',null,'#a97c5777',1.4);
      const s=clamp(Math.min((width/2-178)/182,(above-18)/209),0,1);
      if(s<.4)return;
      const mid=174+85*s;
      at(-mid,-7,s,0,()=>{
        oval(4,3,63,10,'#77401d24');
        path('M0 -52Q-22 -135 -80 -158M-27 -112Q-34 -164 -24 -185M-19 -89Q-57 -121 -83 -118',null,'#6e7247',2);
        for(let [x,y,s,a] of [[-23,-101,1.4,-1.12],[-54,-142,1.15,.19],[-29,-151,1,-.77],[-65,-116,1,-1.9],[-28,-136,1.1,.65],[-10,-82,1.45,.18],[-34,-124,1,-1.15]])
          leaf(x,y,s,a,'#79915e','#495f42');
        for(let [x,y,s] of [[-80,-158,1.02],[-22,-185,.74],[-82,-117,.73],[-49,-161,.48]]){
          flower(x,y,s,.5,'#d78868','#f8d680');oval(x,y,2,2,ink);
        }
        oval(0,-78,38,9,'#896b4b',ink,1.6);
        brush(6,-44,.9,.15,'#bc6748');brush(9,-26,.95,.41,'#dca34b');
        brush(-14,-40,.82,.14,'#f6cd85');
        path('M-38 -78Q0 -60 38 -78L32 -5Q26 8 -32 -3Z',grad(-37,0,40,0,['#79a796','#b8d8b6','#8db5a0','#56796a']),ink,1.6);
        ring(36,-69,cream,2);ring(32,-14,cream,2);
        at(1,-40,.9,0,()=>motif(5,ware[0]));
      });
      at(mid-12*s,7,s,0,()=>{
        oval(4,2,67,10,'#71412526');
        path('M-56 -34Q-53 -11 -26 -2Q0 5 27 -2Q52 -14 56 -34Z','#f6deaa',ink,1.6);
        path('M-49 -23Q0 -5 49 -23M-34 -12Q0 -1 34 -12',null,'#af5e40',2.1);
        oval(0,-35,56,14,'#fff1ce',ink,1.6);oval(0,-35,50,10,'#436d69',ink,1);
        oval(2,-33,47,8,'#79b6a6');
        path('M-39 -32Q-23 -39 3 -38M17 -31L24 -32',null,'#e5e6bd',2.2);
        brush(6,-30,.85,.78,'#d9984a');
        path('M-42 -29Q-39 -25 -39 -18Q-37 -10 -33 -17L-30 -23L-24 -22Q-19 -20 -17 -28','#79b6a6');
      });
      at(mid-23*s,45*s,.93*s,1.24,()=>{
        path('M-5 5Q-7 -47 -5 -88L-12 -112Q-10 -126 9 -135Q15 -124 12 -112L6 -87L6 4Q0 11 -5 5Z','#d99b64',ink,1.4);
        path('M-2 0L-2 -84M-8 -114L7 -129',null,'#f8d79d',2);
      });
      at(-mid+44*s,44*s,s,-.1,()=>{
        path('M-46 -6Q-33 -23 -15 -19Q-1 -22 5 -9Q10 7 -24 8Q-48 8 -46 -6','#e3b054',ink,1.3);
        for(let i=0;i<29;i++)oval(-39+rand()*39,rand()*14-12,rand()*2+.7,1.4,i%2?'#ad6b37':'#ffe3a5');
      });
    }
    function foreground(){
      at(110,131,.78,-.03,()=>{
        oval(5,2,53,9,'#694e3322');
        path('M-47 -30Q-42 1 -15 0H14Q40 -2 47 -30Z','#ffe8be',ink,1.5);
        path('M-40 -19Q3 -5 40 -19M-29 -9Q0 -2 29 -9',null,'#ad5c46',2);
        oval(0,-29,47,13,'#fff4d3',ink,1.5);oval(0,-29,41,9,'#3e7164',ink,1);
        oval(2,-27,38,7,'#76b8a2');
        path('M-26 -25Q-12 -30 -3 -29',null,'#e4f5d4',1.8);
        path('M-25 -25Q-21 -9 -17 -12Q-14 -15 -13 -18L-7 -19L-5 -24','#76b8a2');
      });
      at(-142,128,.97,0,()=>{
        oval(64,-8,78,6,'#74533122',null,1,-.17);
        brush(0,0,1,1.39,'#d89b54');brush(21,11,.82,1.49,'#a36347');
      });
      flower(34,133,.7,.4,'#e49c80','#ffdfa5');
      leaf(44,136,.74,1.03,'#7a916b','#e8daa0');
    }
    function guide(p,active){
      const d=Clay.orders[p.id];
      if(!d)return;
      c.save();outline(d);
      c.setLineDash([5,5]);paint(null,'#fffbe4e6',4.2);paint(null,'#38695e',1.9);c.setLineDash([]);
      let worst=0;
      const error=i=>abs(p.r[i]-d.r[i]);
      for(let i=0;i<=N;i++)if(error(i)>error(worst))worst=i;
      if(!active && error(worst)>9){
        const x=p.r[worst],v=d.r[worst],y=p.h*(worst/N-1),dir=Math.sign(v-x);
        for(const side of [-1,1]){
          at(side*x,y,1,dir*side===1?0:Math.PI,()=>{
            let w=Math.min(abs(v-x),32);
            path(`M2 0H${w}m-5 -5l5 5l-5 5`,null,'#fffeeb',5);
            path(`M2 0H${w}m-5 -5l5 5l-5 5`,null,'#346454',2.2);
          });
        }
      }
      c.restore();
    }
    function hand(x,y,s){
      at(x,y,s,-.38,()=>{
        path('M8 52Q0 46 -4 32L-9 20Q-11 12 -5 15L2 22L-1 0Q-1 -7 6 -4L10 15Q17 11 20 17Q27 14 29 20Q37 18 37 26Q38 39 34 48L35 56Z','#ffdbb1',ink,1.7);
        path('M9 15L11 24M20 17L21 24M29 20L29 27M2 22L5 30',null,'#b37157',1.5);
        path('M5 47L37 47L41 61L5 61Z','#91b5a1',ink,1.8);
        path('M9 52H34',null,cream,1.5);
      });
    }
    return {pot,wheel,props,foreground,motif,guide,hand,oval,path,at,spark,grad};
  }
  return {painter,ware,earth,sample,tau,rng};
})();
