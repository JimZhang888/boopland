const RopeRecords = (() => {
  'use strict';
  const key='boopland-tightrope-tour-v2',old='boopland-tightrope-best-';
  const valid=(x,max=100000000)=>Number.isSafeInteger(x)&&x>=0&&x<=max?x:0;
  const book={rows:RopeWalk.routes.map(()=>({base:0,best:0,medals:0})),metres:0,show:0};
  let temporary=false;
  function read() {
    try {
      let data;
      try {data=JSON.parse((window.BooplandFeed?.storage ?? localStorage).getItem(key));}catch(e){if(!(e instanceof SyntaxError))throw e;}
      book.rows.forEach((r,i)=>{
        const prior=i<3?valid(Number((window.BooplandFeed?.storage ?? localStorage).getItem(old+i)),1000):0;
        const row=Array.isArray(data?.rows)?data.rows[i]:null;
        r.base=Math.max(r.base,prior,valid(row?.base,1000));
        r.best=Math.max(r.best,r.base,valid(row?.best,6000));
        if(r.base>0)r.medals|=1|valid(row?.medals,7);
      });
      book.metres=Math.max(book.metres,valid(data?.metres));
      book.show=Math.max(book.show,valid(data?.show));
    }catch{temporary=true;}
  }
  function save(){
    try{
      (window.BooplandFeed?.storage ?? localStorage).setItem(key,JSON.stringify(book));
      for(let i=0;i<3;i++) if(book.rows[i].base) (window.BooplandFeed?.storage ?? localStorage).setItem(old+i,String(book.rows[i].base));
    }catch{temporary=true;}
  }
  function record(s,result){
    read();
    const row=book.rows[s.stage];
    row.best=Math.max(row.best,result.show);
    row.base=Math.max(row.base,result.points);
    row.medals|=result.medals;
    save();
  }
  function run(metres,show){
    read();book.metres=Math.max(book.metres,Math.floor(metres));book.show=Math.max(book.show,show);save();
  }
  function current(){
    const index=book.rows.findIndex(r=>!r.medals);
    return index<0?0:index;
  }
  read();
  return {book,record,run,current,read,get temporary(){return temporary;}};
})();
