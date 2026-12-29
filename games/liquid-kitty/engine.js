/* Each row of the glassworks is five letters wide.
   ABCDE  FGHIJ  KLMNO  PQRST  UVWXY  Zabcd
   Orthogonal spans include every intermediate junction. */
const Kitty = (() => {
  'use strict';
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcd';
  const levels=[
    // start, mold, fish, glass runs, narrow spans, keys, levers, sun doors, moon doors
    ["B","S","GM","BLNS","LM"],
    ["Q","G","SH","QSIG QLG LM MH","IN"],
    ["F","T","CP","FADSPF ST CM KO OT","HM"],
    ["D","U","OK","DAFJOTPU FK DI KO MR","JO"],
    ["A","Y","EQ","AEY AUY FJ PT BV IS","NS"],
    ["Y","A","LG","YUA EA YE JF TQ CM GQ LM","GL"],
    ["K","O","QC","KAEOK UY KU YO WC FJ PT","CH","G"],
    ["C","W","KT","AEYU AU KO CW FJ PT","MR","J"],
    ["a","D","PR","adEAZa FJ PT KO CHM DS","PQ","N"],
    ["J","P","BU","JEAZdE FJ KO PT UY CW","MR","MH"],
    ["U","Y","CE","UAEY KO FJ PT BQ DS UY","IN","GN"],
    ["b","C","TP","bZAEdb UY FJ KO PT CW LQ NS","NS","IN"],
    ["F","J","CM","FADIF KOTPK BL HM DN FK IJ","LM","","L","","I"],
    ["E","U","FN","EAP EY YV KO CW FJ PT BV PU","GH","","H","Q","P"],
    ["Z","d","BK","ZAEd ZU FJ KO PT UY BV CW","LM","N","GW","S","Y"],
    ["M","b","EJ","MCAP EA FJ KO PT UY Ba DX ab EY PU","MN","V","IQ","a","K"],
    ["O","K","Tb","OEA AZdO FJ PT UY Ba CW DX KN","MR","GQ","HN","L","Va"],
    ["A","d","JP","AEY AZb FJ KO PT UY Ba Cb Dc cd","GL","aL","HGW","NI","STc"]
  ];
  // On the return journey the cup and source trade places. Each pair is
  // an oriented edge, e.g. LM allows L -> M and seals M -> L.
  const returns=[
    ['NL','LM','GI IS GQ QS MH'],['RL','ML','MR QVWX XS'],['LO','KL'],
    ['IN','ON'],['LR','QR'],['OH','HC GF'],
    ['FT','HM'],['VL','LK IH'],['LB','IH ML'],
    ['LV','VU CH'],['KQ','FG LQ HI'],['QX','IH QR WX'],
    ['HK','KL GB MH'],['TR','RM TS HG'],['VH','NO VQ GH'],
    ['RD','SR DC OJ FG'],['JP','NS MR HG XW'],['RO','WR NM VQ GL']
  ];
  function build(index,reverse=false) {
    let [start,goal,fish,runs,narrow='',keys='',levers='',sun='',moon='']=levels[index];
    const valves=[];
    if(reverse){
      const [catchOfDay,arrows,extra]=returns[index];
      [start,goal]=[goal,start];
      fish=catchOfDay;
      if(extra)runs+=' '+extra;
      if(index!==15)[sun,moon]=[moon,sun];
      valves.push(...arrows.split(' '));
    }
    const nodes={}, edges=[];
    function point(c) {
      const n=alphabet.indexOf(c);
      return nodes[c] ||= {id:c,x:n%5,y:Math.floor(n/5),adj:[]};
    }
    for(const run of runs.split(' '))for(let i=1;i<run.length;i++){
      let a=point(run[i-1]),z=point(run[i]);
      if(a.x!==z.x && a.y!==z.y)throw Error('Bad span '+index+' '+run+' '+a.id+z.id);
      const step=a.x===z.x?5*Math.sign(z.y-a.y):Math.sign(z.x-a.x);
      while(a!==z){
        const b=point(alphabet[alphabet.indexOf(a.id)+step]);
        if(!a.adj.includes(b.id)){
          a.adj.push(b.id); b.adj.push(a.id);
          edges.push({a,b,thin:narrow.includes(a.id)&&narrow.includes(b.id)});
        }
        a=b;
      }
    }
    return {index,start,goal,fish,keys,levers,sun,moon,nodes,edges,reverse,valves,shape:index%6};
  }
  function count(items,path){let n=0;for(const c of items)if(path.includes(c))n++;return n}
  function block(g,path,c){
    if(!g.nodes[path.at(-1)].adj.includes(c))return 'wall';
    if(path.includes(c))return 'ice';
    if(g.valves.includes(c+path.at(-1)))return 'valve';
    if(c===g.goal && count(g.keys,path)<g.keys.length)return 'key';
    if((count(g.levers,path)%2?g.sun:g.moon).includes(c))return 'gate';
    return '';
  }
  function options(g,path){
    return g.nodes[path.at(-1)].adj.filter(c=>!block(g,path,c))
  }
  function valid(g,path){
    if(typeof path!=='string'||path[0]!==g.start||path.length>30)return false;
    for(let i=1;i<path.length;i++)if(path[i-1]===g.goal||block(g,path.slice(0,i),path[i]))return false;
    return true;
  }
  // Prefer more fish, then fewer moves. Hint and live play use identical rules.
  function solve(g,p=g.start,all=false){
    let best='',stars=-1,solutions=[0,0,0],traps=0;
    function visit(path){
      if(path.endsWith(g.goal)){
        const score=count(g.fish,path);
        solutions[score]++;
        if(score>stars||score===stars&&path.length<best.length){stars=score;best=path}
        return;
      }
      if(!all&&stars===2&&path.length>=best.length)return;
      const next=options(g,path);
      if(!next.length)traps++;
      for(const c of next)visit(path+c);
    }
    visit(p);
    return {best,stars,solutions,traps};
  }
  return {levels,build,count,block,options,valid,solve};
})();
if(typeof module==='object')module.exports=Kitty;
