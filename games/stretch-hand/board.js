/* All distances are measured on the same sheet, in both orientations.
   Paths are examples, never constraints. A mint biscuit is the last wall. */
const Pastry = (() => {
  const home=[101,380], hand=7, plate=20, speed=144;
  const gap=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  const mix=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
  const total=points=>points.reduce((n,p,i)=>i?n+gap(p,points[i-1]):0,0);
  // Wheel rail endpoints, period and initial phase in cycles.
  const levels=[];
  function scene(walls,bends,star,wheels=[],button=null) {
    const route=[home,...bends], par=Math.ceil((total(route)-24)*1.085/5)*5;
    levels.push({walls,route,star:bends[star],goal:bends.at(-1),wheels,button,
      par,limit:Math.ceil(par*(levels.length<6?1.48:1.27)/5)*5});
  }
  // 1–6. Leave room for the plate, choose sides and thread the bends.
  scene([[179,201,51,137]],[[136,143],[306,122]],0);
  scene([[0,237,254,43]],[[307,345],[316,181],[106,98]],0);
  scene([[117,154,40,186],[241,149,41,217]],[[58,98],[207,86],[333,100],[339,245]],1);
  scene([[141,309,259,39],[0,159,243,43]],[[69,248],[308,247],[318,76]],1);
  scene([[0,259,155,42],[229,259,171,42],[130,94,40,108]],[[191,336],[193,220],[298,146],[290,61]],2);
  scene([[177,180,44,300],[109,105,190,39]],[[53,160],[62,58],[345,58],[333,377]],1);
  // 7–12. Touch the flower to melt the mint biscuit.
  scene([[115,145,100,38],[0,221,400,46]],[[303,395],[320,170],[189,82]],1,[],[303,395]);
  scene([[159,303,241,42],[0,151,227,42],[227,151,173,42]],[[72,244],[304,242],[311,70]],0,[],[304,242]);
  scene([[181,0,44,154],[181,240,44,240],[181,154,44,86]],[[42,170],[63,80],[145,194],[273,196],[334,366]],3,[],[63,80]);
  scene([[96,243,186,42],[0,127,217,38],[282,243,118,42]],[[318,398],[345,209],[290,76],[99,66]],2,[],[318,398]);
  scene([[151,186,41,294],[192,183,110,41],[0,123,151,41]],[[57,260],[79,60],[349,85],[351,272],[267,380]],3,[],[57,260]);
  scene([[143,333,167,38],[143,119,39,214],[256,119,144,38],[143,119,113,38]],[[65,64],[220,59],[218,277],[354,278],[347,413]],2,[],[65,64]);
  // 13–18. Rolling candy marbles only touch a loaded plate.
  scene([[0,219,220,45]],[[291,347],[301,129],[169,73]],0,[[253,241,371,241,3,.58]]);
  scene([[157,139,45,341]],[[86,68],[291,71],[331,360]],1,[[181,23,181,118,4,.29]]);
  scene([[0,277,241,40],[173,133,227,42]],[[284,380],[295,221],[78,220],[71,69]],2,[[263,294,380,294,4,.19]]);
  scene([[168,266,232,39],[0,84,230,38]],[[83,189],[327,192],[320,62]],1,[[183,140,183,248,4,.06],[31,266,139,266,3.7,.2]]);
  scene([[129,191,41,289],[244,0,41,294]],[[56,120],[206,119],[206,372],[332,379],[347,98]],2,[[22,188,111,188,4,.46],[268,325,268,451,3,.22]]);
  scene([[121,304,279,40],[0,136,251,35],[121,32,41,104]],[[56,236],[338,238],[336,82],[218,75]],1,[[137,189,137,286,4,.33],[271,157,378,157,4,.22]]);
  // 19–24. Mix shortcuts, switches and crossings.
  scene([[0,265,183,43],[250,265,150,43],[0,120,400,40]],[[215,385],[216,214],[329,205],[315,60]],0,[[32,189,290,189,4,.09]],[329,205]);
  scene([[180,202,40,278],[120,105,169,39],[0,105,120,39]],[[65,214],[61,57],[343,59],[310,260],[332,406]],1,[[278,181,372,181,3,.26]],[65,214]);
  scene([[117,306,181,37],[117,152,38,154],[237,152,38,96],[155,152,82,38]],[[56,62],[196,75],[196,271],[316,269],[318,74]],3,[[21,225,100,225,4,.05],[294,200,380,200,4,.6]],[56,62]);
  scene([[0,258,238,39],[145,100,39,95],[245,100,155,39],[0,100,145,39]],[[316,390],[311,224],[69,229],[73,58],[325,54]],3,[[256,273,378,273,4,.28],[220,156,220,239,4,.36]],[316,390]);
  scene([[133,304,39,176],[133,130,39,108],[246,0,39,330],[133,238,39,66]],[[57,67],[204,69],[209,403],[317,403],[318,102]],3,[[21,303,114,303,4,.06],[300,244,383,244,4,.22],[266,348,266,458,4,.95]],[57,67]);
  scene([[0,293,272,37],[128,164,272,38],[0,84,39,80],[39,84,255,38]],[[337,393],[328,265],[76,265],[76,47],[333,50]],1,[[290,307,381,307,4,.12],[221,219,221,274,4,.32],[19,177,110,177,4,.79]],[76,265]);

  // First time of contact on a segment. Infinity means no contact.
  function disk(a,b,p,r) {
    const x=a[0]-p[0],y=a[1]-p[1],dx=b[0]-a[0],dy=b[1]-a[1];
    const c=x*x+y*y-r*r, d=x*dx+y*dy, m=dx*dx+dy*dy, det=d*d-m*c;
    if(c<=0)return 0;
    if(d>=0 || det<0)return Infinity;
    const t=c/(-d+Math.sqrt(det));
    return t<=1?t:Infinity;
  }
  function box(a,b,x,y,w,h) {
    let start=0,end=1;
    for(let k=0;k<2;k++){
      let min=k?y:x,max=min+(k?h:w),v=b[k]-a[k];
      if(!v){ if(a[k]<min || a[k]>max)return Infinity; continue; }
      let p=(min-a[k])/v,q=(max-a[k])/v;
      start=Math.max(start,Math.min(p,q));end=Math.min(end,Math.max(p,q));
    }
    return end>=start?start:Infinity;
  }
  function biscuit(a,b,[x,y,w,h],r) {
    const k=8;
    let first=Math.min(box(a,b,x+k,y-r,w-k*2,h+2*r),box(a,b,x-r,y+k,w+2*r,h-k*2));
    for(const i of [x+k,x+w-k])for(const j of [y+k,y+h-k])first=Math.min(first,disk(a,b,[i,j],k+r));
    return first;
  }
  function wallHit(s,a,b,r) {
    let first=Infinity;
    s.level.walls.forEach((w,i)=>{
      if(s.open && i===s.level.walls.length-1)return;
      first=Math.min(first,biscuit(a,b,w,r));
    });
    return first;
  }
  function wheel([x,y,X,Y,period,phase],time){
    return mix([x,y],[X,Y],.5+.5*Math.sin(2*Math.PI*(phase+time/period)));
  }
  // Test the new segment in the local frame of each earlier sleeve segment.
  function knot(s,a,b){
    let first=Infinity;
    for(let i=1;i<s.path.length;i++){
      const p=s.path[i-1],q=s.path[i],len=gap(p,q);
      const reach=Math.min(len,s.used-33-s.dist[i-1]);
      if(reach<=0)break;
      const ux=(q[0]-p[0])/len,uy=(q[1]-p[1])/len;
      const local=([x,y])=>[(x-p[0])*ux+(y-p[1])*uy,(y-p[1])*ux-(x-p[0])*uy];
      first=Math.min(first,disk(a,b,p,12),disk(a,b,mix(p,q,reach/len),12),box(local(a),local(b),0,-12,reach,24));
    }
    return first;
  }
  function fresh(index) {
    return {index,level:levels[index],path:[home],dist:[0],used:0,mode:'draw',open:false,
      star:false,warning:null,reason:'',time:0,head:home,remain:0};
  }
  function lose(s,reason,p){
    s.mode='lost';s.reason=reason;s.head=p;
  }
  function extend(s,b) {
    if(s.mode!=='draw'||!b.every(Number.isFinite))return;
    const a=s.head,{button,goal,star,limit}=s.level;
    const len=gap(a,b);
    if(len<.01)return;
    let t=wallHit(s,a,b,hand),reason='wall';
    const cross=knot(s,a,b);
    if(cross<t){t=cross;reason='knot'}
    const max=(limit-s.used)/len;
    if(max<t&&max<1){t=max;reason='long'}
    const unlock=button&&!s.open?disk(a,b,button,23):Infinity;
    if(unlock<t){
      s.open=true;
      extend(s,mix(a,b,unlock));
      extend(s,b);
      return;
    }
    const pickup=disk(a,b,goal,24);
    if(pickup<t) b=mix(a,b,pickup);
    else if(Number.isFinite(t)){lose(s,reason,mix(a,b,t));return}
    const length=gap(a,b);
    if(length>.00001){
      if(Number.isFinite(disk(a,b,star,21)))s.star=true;
      s.used+=length;s.path.push(b);s.head=b;s.dist.push(s.used);
      const danger=wallHit(s,a,b,plate);
      if(!s.warning&&Number.isFinite(danger))s.warning=mix(a,b,danger);
    }
    if(Number.isFinite(pickup)){
      s.mode='carry';s.remain=s.used;s.segment=s.path.length-1;
    }
  }
  function advance(s,dt,hold=false){
    // Piecewise exact static sweeps, and relative motion on short time slices.
    while(dt>1e-8&&s.mode==='carry'){
      const end=s.path[s.segment-1],len=gap(s.head,end);
      const step=Math.min(dt,1/120,hold?Infinity:len/speed);
      const a=s.head,b=hold?a:mix(a,end,Math.min(1,speed*step/len));
      let t=wallHit(s,a,b,plate),why='wide';
      for(const rail of s.level.wheels){
        const p=wheel(rail,s.time),q=wheel(rail,s.time+step);
        const touch=disk(a,[b[0]+p[0]-q[0],b[1]+p[1]-q[1]],p,plate+15.01);
        if(touch<t){t=touch;why='roll'}
      }
      if(Number.isFinite(t)){lose(s,why,mix(a,b,t));return}
      s.time+=step;dt-=step;s.head=b;
      if(!hold){
        s.remain-=step*speed;
        if(len-step*speed<1e-7){
          s.head=end;
          if(--s.segment===0){s.mode='won';s.remain=0}
        }
      }
    }
  }
  function stars(s){return 1+Number(s.star)+Number(Math.ceil(s.used)<=s.level.par)}
  return {home,hand,plate,speed,levels,gap,mix,fresh,extend,advance,wheel,stars,biscuit,disk};
})();
