/* Pure kitchen rules. Positions are in fruit radii, turns in revolutions. */
const Kitchen = (() => {
  "use strict";
  const menu = [
    [0,"010"], [1,"202"], [2,"0*2"],
    [3,"0313"],[0,"2102"],[1,"*33*","mirror"],
    [2,"4120"],[3,"1441"],[0,"****","mix"],
    [1,"51530"],[3,"0252",null,2],[2,"**4**","mirror",2],
    [0,"325*1",null,2],[1,"4*3*4","mirror",2],[3,"*****","mix",2],
    [2,"52104",null,2],[0,"*1*1*","mirror",2],[1,"*5*0*","mix",2]
  ];
  const prices = [1,1,2,2,2,3];
  const limit = i => Math.min(6,3+Math.floor(i/3));
  const clamp = (n,a,b)=> Math.min(b,Math.max(a,n));
  const blank = (n=3)=>({stage:"pick",stick:Array(n).fill(null),heat:0,angle:0,coat:Array(12).fill(0)});
  function fresh(){
    return {version:1, sales:[], tool:0, bought:0, last:null, seed:0, best:0, unlocked:3, book:[], free:false, work:blank(), studio:blank()};
  }
  function order(s){
    const i=s.sales.length,d=Math.floor(i/3),n=limit(i);
    let [guest,pattern,rule,layers=1]=menu[Math.min(i,17)];
    // New seasons rotate the palette and occasionally reverse the sample.
    if(s.seed){
      const shift=(s.seed*(i+1)+d)%n;
      pattern=[...pattern].map(c=>c==="*"?c:(+c+shift)%n).join("");
      if((s.seed+i)%2)pattern=[...pattern].reverse().join("");
    }
    if(s.free) return {guest:0,pattern:"*".repeat(s.studio.stick.length),target:68,width:11,layers:1,need:0,n:s.unlocked};
    return {guest,pattern,rule,layers,n,target:[58,78,68,62][guest],width:11-d+(s.tool===1?4:0),
      need:68+4*d+(rule?4:0)};
  }
  // The skewer rotates relative to the hand. A reversal wets the same arc again.
  function rotate(w,turns,scrape=false){
    if(!Number.isFinite(turns)||Math.abs(turns)>.5)return;
    const a=w.angle*12,b=a+turns*12,lo=Math.min(a,b),hi=Math.max(a,b);
    for(let j=Math.floor(lo);j<hi;j++){
      const k=(j%12+12)%12;
      // Scraping and coating sweep the same arc. Passing a bare patch wastes a stroke.
      const depth=Math.min(hi,j+1)-Math.max(lo,j);
      w.coat[k]=clamp(w.coat[k]+(scrape?-depth:depth),0,4);
    }
    w.angle=((b/12)%1+1)%1;
  }
  const total=w=>w.coat.reduce((a,b)=>a+b,0)/12;
  function grade(s,w=s.free?s.studio:s.work){
    const o=order(s),f=w.stick.map(p=>p?.id),n=f.length;
    const matches=f.map((x,i)=>x!=null&&(o.pattern[i]==="*"||+o.pattern[i]===x)
      &&(o.rule!=="mix"||f.indexOf(x)===f.lastIndexOf(x))
      &&(o.rule!=="mirror"||x===f[n-i-1]));
    const recipe=Math.round(35*matches.filter(Boolean).length/n);
    const align=Math.round(15*w.stick.reduce((a,p)=>a+(p?clamp(1-(Math.abs(p.dy)-.10)*2.4,0,1):0),0)/n);
    const delta=Math.abs(w.heat-o.target);
    const heat=Math.round(25*clamp(1-Math.max(0,delta-o.width*.52)/(o.width+10),0,1));
    const thick=s.free?clamp(Math.round(total(w)),1,2):o.layers;
    const errors=w.coat.map(c=>Math.max(0,Math.abs(c-thick)-.04));
    const loss=errors.reduce((a,v)=>a+v,0)/12;
    const glaze=Math.round(25*clamp(1-loss*(s.tool===2 && !s.free ? .72 : 1.15),0,1));
    const score=recipe+align+heat+glaze;
    const fault=recipe<35?"wrong":heat<9?(w.heat<o.target?"cold":"burn"):glaze<10?(total(w)<thick?"bare":"heavy"):
      score<o.need?(align<9?"crooked":heat<=glaze?"fireTip":"rollTip"):"";
    const cost=f.reduce((a,x)=>a+(prices[x]||0),1+o.layers);
    const tip=score>=96?7:score>=88?4:score>=80?2:0;
    const income=8+3*n+(o.rule?5:0)+(o.layers-1)*3+tip;
    return {matches,recipe,align,heat,glaze,score,tip,cost,income,fault,ok:!fault};
  }
  function ledger(s,start=0,single=false){
    const rows=s.sales.slice(start);
    const earned=rows.reduce((a,b)=>a+b.income,0);
    const spent=rows.reduce((a,b)=>a+b.cost,0)+(s.tool&&!single&&s.bought>=start?15:0);
    return {earned,spent,net:earned-spent,stars:rows.filter(x=>x.score>=96).length};
  }
  function sell(s){
    if(s.free||s.work.stage!=="check"||s.sales.length>=18)return false;
    const g=grade(s);
    if(!g.ok){s.work.stage="fail";return false}
    s.last=s.work;
    s.sales.push({income:g.income,cost:g.cost,score:g.score,guest:order(s).guest});
    s.unlocked=Math.max(s.unlocked,limit(s.sales.length));
    s.work=blank(order(s).pattern.length);
    s.work.stage=s.sales.length===18?"end":s.sales.length%3?"paid":"day";
    if(s.work.stage==="end")s.best=Math.max(s.best,ledger(s).net);
    return true;
  }
  const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
  const num=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
  function restore(data){
    const s=fresh();
    if(data?.version!==1)return s;
    if(int(data.best,0,700))s.best=data.best;
    if(int(data.seed,0,99999))s.seed=data.seed;
    if(Array.isArray(data.sales))for(const row of data.sales.slice(0,18)){
      if(!int(row?.income,17,38)||!int(row.cost,5,18)||!int(row.score,order(s).need,100)||row.guest!==order(s).guest)break;
      s.sales.push({income:row.income,cost:row.cost,score:row.score,guest:row.guest});
    }
    if(ledger(s).net>=15&&int(data.tool,1,2)){
      s.tool=data.tool;
      s.bought=int(data.bought,0,s.sales.length)?data.bought:0;
    }
    s.unlocked=Math.max(limit(s.sales.length),int(data.unlocked,3,6)?data.unlocked:3);
    function recover(w,studio=false,book=false){
      const n=studio?w?.stick?.length:order(s).pattern.length;
      if(!int(n,3,5)||!Array.isArray(w?.stick)||w.stick.length!==n||
         !w.stick.every(p=>p===null&&w.stage==="pick"||int(p?.id,0,(studio?s.unlocked:limit(s.sales.length))-1)&&num(p.dy,-.5,.5))||
         !num(w.heat,0,100)||!num(w.angle,0,1)||!Array.isArray(w.coat)||w.coat.length!==12||!w.coat.every(c=>num(c,0,4)))return null;
      const done=s.sales.length;
      if(book?w.stage!=="check":!["pick","fire","roll","check",...(!studio?["fail",...(done?[done%3?"paid":"day"]:[])]:[])].includes(w.stage))return null;
      return {stage:w.stage,stick:w.stick.map(p=>p&&({id:p.id,dy:p.dy})),heat:w.heat,angle:w.angle,coat:w.coat.slice()};
    }
    s.work=recover(data.work)||blank(order(s).pattern.length);
    if(s.sales.length===18){s.work=blank(5);s.work.stage="end"}
    else if(s.sales.length&&s.sales.length%3===0&&data.work?.stage==="day"){s.work=blank(order(s).pattern.length);s.work.stage="day"}
    else if(s.sales.length%3&&data.work?.stage==="paid"){s.work=blank(order(s).pattern.length);s.work.stage="paid"}
    s.last=recover(data.last,true,true);
    s.studio=recover(data.studio,true)||blank();
    if(Array.isArray(data.book))s.book=data.book.slice(0,36).map(w=>recover(w,true,true)).filter(Boolean);
    s.free=data.free===true;
    return s;
  }
  return {menu,blank,fresh,order,clamp,rotate,total,grade,ledger,sell,restore,prices,limit};
})();
if(typeof module!=="undefined")module.exports=Kitchen;
