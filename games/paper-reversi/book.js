/* Every diagram is reached from the standard opening. No boards or scores
   from storage are used as positions. Rebuild all moves, including passes. */
function createBook(R) {
  const levels = ['easy','greedy','advanced','expert'];
  const coord = n => 'ABCDEFGH'[n & 7] + (1+(n>>3));
  const decode = text => (text.match(/../g)||[]).map(([x,y]) => x.charCodeAt(0)-65+(Number(y)-1)*8);
  const lessons = [
    ['two','C4C5C6B5',m=>m.rays>=2],
    ['three','C4C5C6B5B6F3G2D3C2F4',m=>m.rays>=3],
    ['corner','C4C3E6F4C2B4B3B2',m=>m.corner],
    ['safe','C4C5C6B5B6F3G2D3C2F4A4A6',m=>m.gift==null],
    ['mobility','E6F4E3F2G4E7D3C4D2D1G1G5',m=>m.replies===2],
    ['one','F5F6C4E3G7G6F4G8D2E6E7F3H7G5H6F7G3C5B5D7F8E8D8',m=>m.replies===1],
    ['four','C4C3E6F4C2B4B3B2G4H4A1D2E2C1A4A2B1E3E1A3D3F2F5E7F3',m=>m.rays>=4],
    ['pass','F5F4E3F2D3E6G1D2F3D6C1D1D7G2H2F6G3B1F7G7C7G4G6F8C3H7H8C2H5H4H3H6C4H1E2C8G8E1E7D8C6C5B4E8B3B2A1A2F1B5',m=>m.pass],
    ['finish','D3C3C4E3F4D6E6G3D7F5D2E7H2F3F8F6F7D8C8G8G5D1F2C5G7E2B6B5E1H4H6H8G4C7A6C2B4B3E8A4A2B2C1B1A5H5A1F1H3G2B7A7H1B8C6G1',null,1],
    ['hold','D3C3F5D6C6F6D7C7E6C5B6D8B3F4E8D2G6F7C8H5C4B7B5A3G3F3E7A5A6B4E3A7C1E2H6H3F2G1G2G4H4G7C2A4H2B2B8D1H7H8G5F1B1E1',null,0],
    ['sacrifice','F5D6C3G5D7D3F4D8C6F6C4B5B4E3B7B2F3G3B6A8D2B3H6F2E7F8C5E1A4G6A2F7F1G1B8H5H4E6D1G4A1C8H7A7C7A3H1A5H2E2G7C2B1',null,1],
    ['master','E6F4D3C6F5D6G4F3C7H4G3F7E7G6C4E8B6C3F6G7F8B8D8H2G2E2D7H1F2C2H6E1D2B5B4H8D1E3B2A5A4A3G8B7C5A1A7B3A8G5G1H7',null,10]
  ].map(([name,line,goal,target])=>({name,line,goal,target}));
  const tour = [
    {name:'bud',line:'',level:'easy',side:1},
    {name:'leaf',line:'F5D6C3G5D7D3F4',level:'greedy',side:-1},
    {name:'bloom',line:'C4C3E6F4C2B4B3B2',level:'advanced',side:1},
    {name:'crown',line:'F5D6C3G5D7D3F4D8C6F6C4B5B4E3B7B2F3G3B6A8D2B3H6F2E7F8C5E1A4G6A2F7F1G1B8H5H4E6D1G4A1C8H7',level:'expert',side:-1}
  ];
  function replay(start,line) {
    if (!Array.isArray(line) || line.length>60) return null;
    const states=[start];
    for(const i of line) {
      const s=states.at(-1), next=R.play(s,i);
      if(next===s) return null;
      states.push(next);
    }
    return states;
  }
  for (const entry of [...lessons,...tour]) {
    entry.start=replay(R.opening(), decode(entry.line)).at(-1);
    entry.side=entry.start.turn;
  }
  function options(data) {
    const {mode,lesson,stage,side,level}=data;
    if(mode==='few') return {key:mode,start:R.opening(true),...data.few};
    if(mode==='lesson') return {...lessons[lesson],key:'lesson'+lesson,level:'expert'};
    if(mode==='tour') return {...tour[stage],key:'tour'+stage};
    return {key:mode,start:R.opening(),side:mode==='local'?0:side,level};
  }
  function finished(opt,states) {
    const last=states.at(-1);
    if(opt.goal && states.length>1) {
      const square=last.board.findIndex((v,i)=>v&&!opt.start.board[i]);
      return opt.goal(R.inspect(opt.start,square));
    }
    if(last.turn) return null;
    if(opt.key==='few') return R.margin(last.board,opt.side)<0;
    return R.margin(last.board,opt.side||1)>=(opt.target??(opt.key.startsWith('tour')?0:1));
  }

  function restore(raw={}) {
    const data={v:1,mode:'solo',side:1,level:'easy',few:{side:1,level:'advanced'},lesson:0,stage:0,lines:{},awards:{},assisted:{}};
    if(raw?.v!==1) return data;
    if(['solo','local','lesson','tour','few'].includes(raw.mode)) data.mode=raw.mode;
    if(levels.includes(raw.level)) data.level=raw.level;
    if(raw.side===-1) data.side=-1;
    if(raw.few?.side===-1) data.few.side=-1;
    if(levels.includes(raw.few?.level)) data.few.level=raw.few.level;
    if(Number.isInteger(raw.lesson)&&lessons[raw.lesson]) data.lesson=raw.lesson;
    if(Number.isInteger(raw.stage)&&tour[raw.stage]) data.stage=raw.stage;
    for(const [key,entry] of [['solo',{}],['local',{}],['few',{start:R.opening(true)}],...lessons.map((v,i)=>['lesson'+i,v]),...tour.map((v,i)=>['tour'+i,v])]) {
      const line=raw.lines?.[key];
      if(replay(entry.start||R.opening(), line) && (!entry.goal || line.length<=1)) {
        data.lines[key]=line;
        if(raw.assisted?.[key]===true) data.assisted[key]=true;
      }
      const medal=raw.awards?.[key];
      if(key.startsWith('lesson')&&[1,2].includes(medal)) data.awards[key]=medal;
      if(key.startsWith('tour')&&Number.isInteger(medal)&&medal>=0&&medal<=64) data.awards[key]=medal;
    }
    for(let i=1;i<tour.length;i++) if(data.awards['tour'+(i-1)]==null) {
      delete data.awards['tour'+i];
      data.stage=Math.min(i-1,data.stage);
    }
    return data;
  }
  return {coord,levels,lessons,tour,replay,options,finished,restore};
}
const ReversiBook=createBook(typeof module==='object' ? require('./rules') : PaperReversi);
if(typeof module==='object' && module.exports) module.exports=ReversiBook;
