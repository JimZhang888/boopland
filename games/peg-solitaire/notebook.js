/* Persist notation, never unchecked bitboards or scores. Each in-progress
   page and its best solution are independent, including daily pages. */
const PegBook = (() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const {boards,daily,legal,won,stats,step}=PegPuzzles;
  const KEY='boopland-peg-book-v3', OLD='boopland-peg-solved';
  const today=()=>{
    const d=new Date();
    return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
  };
  let available=true;
  function read(key){
    let raw;
    try {raw=pageStorage().getItem(key);} catch {available=false;}
    try {return JSON.parse(raw);} catch {return null;}
  }
  const old=read(OLD);
  const solved=new Set(Array.isArray(old)?old.filter(i=>Number.isInteger(i)&&i>=0&&i<8):[]);
  const pages=Object.create(null), dailyBoards=new Map();
  function boardFor(id){
    if(typeof id!=='string')return;
    if(/^L(0|[1-9]\d{0,2})$/.test(id))return boards[+id.slice(1)];
    if(!/^D\d{1,6}$/.test(id)||+id.slice(1)<today()-366||+id.slice(1)>today())return;
    if(!dailyBoards.has(id))dailyBoards.set(id,daily(+id.slice(1)));
    return dailyBoards.get(id);
  }
  const encode=path=>path.map(m=>m.code).join('');
  function decode(board,codes,mustWin=false){
    if(typeof codes!=='string'||codes.length%4||codes.length>board.route.length*4)return null;
    let state=board.initial;
    const moves=[];
    for(let i=0;i<codes.length;i+=4){
      const m=board.codes.get(codes.slice(i,i+4));
      if(!legal(state,m))return null;
      state=step(state,m);
      moves.push(m);
    }
    return mustWin&&!won(board,state)?null:moves;
  }
  function page(id){
    return pages[id]??={line:'',cursor:0,help:false,best:null,gold:false};
  }
  const saved=read(KEY);
  let published=JSON.stringify(saved);
  if(saved?.v===3&&saved.pages&&typeof saved.pages==='object'){
    for(const [id,raw] of Object.entries(saved.pages))restore(id,raw);
  }
  function restore(id,raw){
      const b=boardFor(id);
      if(!b||!raw||typeof raw!=='object')return;
      const p=page(id),path=decode(b,raw.line),best=decode(b,raw.best?.line,true);
      if(path&&Number.isInteger(raw.cursor)&&raw.cursor>=0&&raw.cursor<=path.length){
        p.line=raw.line;p.cursor=raw.cursor;p.help=raw.help!==false;
      }
      if(best){
        p.best={line:raw.best.line,help:raw.best.help!==false};
        p.gold=raw.gold===true&&stats(best).turns<=b.par;
        if(id.startsWith('L'))solved.add(+id.slice(1));
      }
  }
  function resume(id){
    if(id==='D'+today()){
      const peer=read(KEY);
      if(peer?.v===3 && peer.active===id)restore(id,peer.pages?.[id]);
    }
    return page(id);
  }
  function persist(active){
    for(const id of Object.keys(pages))if(id.startsWith('D')&&+id.slice(1)<today()-366)delete pages[id];
    try {
      const day='D'+today();
      const peer=active.startsWith('D') && active!==day ? read(KEY) : null;
      const keep=peer?.v===3 && peer.active===day && peer.pages?.[day] &&
        JSON.stringify(peer)!==published;
      const text=JSON.stringify(keep ? {...peer,pages:{...peer.pages,[active]:pages[active]}} : {v:3,pages,active});
      pageStorage().setItem(KEY,text);
      if(!keep)published=text;
      pageStorage().setItem(OLD,JSON.stringify([...solved].filter(i=>i<8)));
      available=true;
    } catch {available=false;}
  }
  const active=saved?.v===3&&boardFor(saved.active)&&(!saved.active.startsWith('D')||saved.active==='D'+today())?saved.active:'L0';
  function finish(id,board,path,help){
    const p=page(id),prev=decode(board,p.best?.line,true),turns=stats(path).turns;
    if(!prev||turns<stats(prev).turns||(turns===stats(prev).turns&&!help&&p.best.help)){
      p.best={line:encode(path),help};
    }
    if(!help&&turns<=board.par)p.gold=true;
    if(id.startsWith('L'))solved.add(+id.slice(1));
  }
  return {active,solved,today,boardFor,page,resume,persist,finish,encode,decode,get available(){return available;}};
})();