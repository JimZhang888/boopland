/* Keep story fields at the top level so legacy drafts remain readable. */
window.PostLedger=(()=>{
  'use strict';
  const key='boopland-post99-v1';
  const {levels,dirs,inspect,daily}=PostRoutes;
  const pad=n=>String(n).padStart(2,'0');
  const today=(d=new Date())=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  function create(data,list,legacy=false){
    const max=legacy?6:list.length;
    const done=Number.isInteger(data?.done)&&data.done>=0&&data.done<=max?data.done:0;
    const index=Number.isInteger(data?.index)&&data.index>=0&&data.index<=done&&data.index<max?data.index:Math.min(done,max-1);
    const stars=list.map((_,i)=>i<done && data?.stars?.[i]===true);
    function read(i,d){
      const l=list[i],raw=d?.stamps;
      let stamps=Array.isArray(raw)&&raw.length<=l.steps&&raw.every(s=>typeof s==='string' &&
        (Object.hasOwn(dirs,s)||Object.values(l.nodes).includes(s)))?raw.slice():[];
      // A legacy completion may have followed a valid alternate street.
      // Keep the stamp and show today's canonical route in the delivered state.
      if(legacy&&d?.delivered===true&&i<done&&stamps.length===l.steps&&!inspect(l,stamps).ok)
        stamps=l.solution.dirs.slice();
      const delivered=i<done && d?.delivered===true && inspect(l,stamps).ok;
      const selected=Number.isInteger(d?.selected)&&d.selected>=0&&d.selected<=stamps.length?d.selected:stamps.length;
      return {stamps,delivered,selected,assisted:d?.assisted===true||legacy&&stamps.length>0,
        failed:d?.failed===true,checked:!!stamps.length&&d?.checked===true&&!inspect(l,stamps).ok};
    }
    const drafts=list.map((l,i)=>read(i,i===index?data:i<=done?data?.drafts?.[i]:null));
    return {done,index,drafts,stars};
  }
  function open(){
    let raw,volatile=false;
    try{raw=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key);}catch{volatile=true;}
    let data;
    try{data=JSON.parse(raw);}catch{data=null;}
    const story=create(data,levels,data?.v!==2);
    function dayBoard(day,saved){
      const list=[0,1,2].map(i=>daily(day,i));
      return {day,list,book:create(saved?.day===day?saved:null,list)};
    }
    function latestBoard(day){
      try{
        const text=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key);
        if(text!==raw){
          const peer=JSON.parse(text);
          if(peer?.daily?.day===day)return dayBoard(day,peer.daily);
        }
      }catch{}
    }
    let board=dayBoard(today(),data?.daily);
    let isDaily=data?.mode==='daily'&&data.daily?.day===board.day;
    const pack=book=>({...book,...book.drafts[book.index]});
    return {
      get book(){return isDaily?board.book:story;},
      get story(){return story;},
      get daily(){return board;},
      get isDaily(){return isDaily;},
      get volatile(){return volatile;},
      setMode(value){
        if(value)board=latestBoard(board.day)||board;
        isDaily=value;
      },
      refresh(){
        const day=today();
        if(board.day===day)return false;
        board=latestBoard(day)||dayBoard(day);
        return true;
      },
      save(){
        try{
          if(!isDaily)board=latestBoard(board.day)||board;
          const text=JSON.stringify({v:2,...pack(story),mode:isDaily?'daily':'story',
            daily:{day:board.day,...pack(board.book)}});
          if(text!==raw)(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,text);
          raw=text;
          volatile=false;
        }catch{volatile=true;}
      }
    };
  }
  return {open,today};
})();
