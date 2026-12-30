/* All money and collection entries are derived from the sales journal. */
const Bakery = (() => {
  const breads = ['bun','toast','crescent','cookie'];
  const flavors = ['berry','cocoa','honey'];
  const guests = ['rabbit','bear','cat','squirrel'];
  const tools = ['bell','mitt','timer'], prices = [28,24,36];
  // pastry, filling, guest, special. Each of the twelve combinations occurs once.
  const requests = [
    [0,0,0],[0,2,1], [1,1,2],[1,0,0,1], [2,2,3],[0,1,2,1],
    [3,0,0],[3,1,1,1], [1,2,1],[2,0,3,1], [3,2,3],[2,1,2,1]
  ];
  const cuts = [
    [[240,62,240,158]],
    [[174,127,306,127],[306,195,174,195]],
    [[173,126,213,207],[240,109,240,211],[307,126,267,207]],
    [[165,160,315,160],[240,85,240,235]]
  ];
  // Decorative scoring follows the type of pastry. Joined strokes may share one drag.
  const motifs=[
    [[240,231,240,91],[240,140,174,101],[240,140,306,101],[240,195,161,155],[240,195,319,155]],
    [[154,157,240,89],[240,89,326,157],[326,157,240,225],[240,225,154,157],[186,157,294,157]],
    [[152,195,199,126],[199,126,240,193],[240,193,281,126],[281,126,328,195]],
    [[240,83,289,209],[289,209,169,130],[169,130,311,130],[311,130,191,209],[191,209,240,83]]
  ];
  const signature=w=>w?.weave===true?{weave:true}:{};
  function order(n,p) {
    let [r,f,g,s]=requests[n%12], season=Math.floor(n/12);
    if(season){g=(g+season)%4;f=(f+season)%3}
    // A saved ticket keeps the timing bands and stroke count it started with.
    const classic=n<(p?.classicUntil||0);
    const contrast=!classic&&n>=4;
    // The first honey toast needs a high rise and a light crust.
    if(contrast&&n%12===8)g=season%4;
    return {r,f,g,classic,s:!!s,day:Math.floor(n/2)+1,num:n%2+1,
      heat:(contrast?[42,82,60,81]:[51,76,63,70])[g],rise:(contrast?[73,81,42,0]:[68,76,55,0])[r],
      base:[16,18,23,17][r]+(s?8:0)};
  }
  const fresh = () => ({step:0,count:0,fill:-1,rise:0,heat:0});
  const start = () => ({v:1,classicUntil:0,sales:[],bought:[-1,-1,-1],closed:false,failed:false,work:fresh()});
  const count = (o,step,w) => step===3&&w?.weave?motifs[o.r].length:[(o.classic?[3,3,4,2]:[2,2,2,1])[o.r],(o.classic?[2,3,4,2]:[2,2,3,2])[o.r],1,cuts[o.r].length][step]||1;
  function path(o,w) {
    let a;
    if(w.step===0)a=[158,160,322,160];
    if(w.step===1)a=[240,230,240,90];
    if(w.step===2)return o.r===1?[139,160,326,160]:[240,241,240,82];
    if(w.step===3)return (w.weave?motifs:cuts)[o.r][w.count];
    return w.count%2?[a[2],a[3],a[0],a[1]]:a;
  }
  function band(o,p,step) {
    const center=step===4?o.rise:o.heat;
    const half=(o.s?9:o.day<3?17:13)+(p.bought[step===4?1:2]>=0?5:0);
    return {center,half,lo:center-half,hi:center+half};
  }
  function miss(o,p,step,value) {
    const {lo,hi}=band(o,p,step);
    return value<lo?(step===4?'flat':'raw'):value>hi?(step===4?'burst':'burnt'):'';
  }
  function bill(o,w,bell) {
    const liked=o.f===w.fill, precise=Math.abs(w.heat-o.heat)<=5 && (o.r===3||Math.abs(w.rise-o.rise)<=5);
    const stars=1+Number(liked)+Number(precise);
    const tip=(liked?5+(bell?2:0):0)+(precise?5:0);
    const cost=[4,5,7,4][o.r]+[2,3,1][w.fill],gross=o.base+tip;
    return {liked,precise,stars,tip,cost,gross,net:gross-cost};
  }
  function ledger(p,from=0,to=p.sales.length) {
    const b={gross:0,cost:0,decor:0,stars:0,tip:0,net:0};
    p.sales.slice(from,to).forEach((s,i)=>{
      const row=bill(order(i+from,p),s,p.bought[0]>=0 && p.bought[0]<=i+from);
      for(const k of ['gross','cost','stars','tip'])b[k]+=row[k];
    });
    p.bought.forEach((at,i)=>{if(at>=from && at<to)b.decor+=prices[i]});
    if(to===p.sales.length)p.bought.forEach((at,i)=>{if(at===to)b.decor+=prices[i]});
    b.net=b.gross-b.cost-b.decor;
    return b;
  }
  function album(p) {
    const a=Array(12).fill(0);
    p.sales.forEach((s,n)=>{
      let o=order(n,p),i=o.r*3+s.fill;
      a[i]=Math.max(a[i],bill(o,s,false).stars);
    });
    return a;
  }
  const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
  function valid(o,w,p) {
    if(!w||!int(w.step,0,6)||!int(w.count,0,count(o,w.step,w)-1)||
       !int(w.fill,-1,2)||!int(w.rise,0,100)||!int(w.heat,0,100))return false;
    if(w.step<2 && w.fill!==-1 || w.step>2 && w.fill<0 || o.s&&w.fill>=0&&w.fill!==o.f)return false;
    if(o.r===3 && (w.step===4||w.rise))return false;
    if(w.step<4&&w.rise||w.step<5&&w.heat)return false;
    if(w.step>4&&o.r!==3&&miss(o,p,4,w.rise))return false;
    return w.step<6||!miss(o,p,5,w.heat);
  }
  // Replay purchases before each sale to validate affordability and timing windows.
  function readLedger(data) {
    const p=start();
    if(data?.v!==1||!Array.isArray(data.sales))return p;
    const active=!data.closed&&(data.work?.step>0||data.work?.count>0);
    p.classicUntil=int(data.classicUntil,0,data.sales.length+1)?data.classicUntil:data.sales.length+Number(active);
    for(let n=0;n<=data.sales.length;n++){
      prices.forEach((cost,i)=>{
        if(data.bought?.[i]===n && ledger(p).net>=cost)p.bought[i]=n;
      });
      if(n===data.sales.length)break;
      const row=data.sales[n];
      if(!valid(order(n,p),{...row,step:6,count:0},p))return p;
      p.sales.push({fill:row.fill,heat:row.heat,rise:row.rise,...signature(row)});
    }
    p.closed=data.closed===true&&p.sales.length>0&&p.sales.length%2===0;
    if(!p.closed && valid(order(p.sales.length,p),data.work,p)){
      for(const k in p.work)p.work[k]=data.work[k];
      const w=p.work;
      if(w.step>=3)Object.assign(w,signature(data.work));
      p.failed=data.failed===true && (w.step===4||w.step===5) &&
        !!miss(order(p.sales.length,p),p,w.step,w.step===4?w.rise:w.heat);
    }
    return p;
  }
  // Receipts after a gap depend on the missing sale. Hold them outside the
  // balance until the player fills that order, then replay prices and bonuses.
  function reserve(data,after,until){
    const tail=data.sales.slice(after+1).map(s=>s&&int(s.fill,0,2)&&int(s.rise,0,100)&&int(s.heat,0,100)?
      {fill:s.fill,rise:s.rise,heat:s.heat,...signature(s)}:null);
    const bought=prices.map((_,i)=>int(data.bought?.[i],after+1,data.sales.length)?data.bought[i]:-1);
    const w=data.work;
    const work=w?{step:w.step,count:w.count,fill:w.fill,rise:w.rise,heat:w.heat,...signature(w)}:fresh();
    return {after,tail,bought,until,work,failed:data.failed===true,closed:data.closed===true};
  }
  function restore(data) {
    let p=readLedger(data);
    if(data?.v!==1||!Array.isArray(data.sales))return p;
    if(p.sales.length<data.sales.length&&!int(data.classicUntil,0,data.sales.length+1)){
      const modern=readLedger({...data,classicUntil:0});
      if(modern.sales.length>p.sales.length)p=modern;
    }
    const n=p.sales.length,held=data.held;
    if(n+1<data.sales.length){
      p.held=reserve(data,n,p.classicUntil);
    }else if(n===data.sales.length&&held?.after===n&&Array.isArray(held.tail)&&held.tail.length){
      const sales=p.sales.concat(null,held.tail);
      const until=int(held.until,0,sales.length+1)?held.until:p.classicUntil;
      p.held=reserve({...held,sales},n,until);
    }
    if(p.held)p.classicUntil=Math.min(n+1,p.held.until);
    return p;
  }
  function sell(p,sale) {
    p.sales.push(sale);p.work=fresh();
    p.closed=p.sales.length%2===0;
    const h=p.held;
    if(!h||h.after!==p.sales.length-1)return p;
    const bought=p.bought.map((at,i)=>at<0?h.bought[i]:at);
    return restore({v:1,classicUntil:h.until,sales:p.sales.concat(h.tail),bought,
      closed:h.closed,failed:h.failed,work:h.work});
  }
  return {breads,flavors,guests,tools,prices,order,count,path,motifs,signature,band,miss,bill,ledger,album,restore,sell,start,fresh};
})();

