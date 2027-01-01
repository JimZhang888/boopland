/* Three hand-placed sets of 6 districts × 3 stations. Locations are stable
   identifiers in saves. Codes specify the item, station (base 18), phase,
   then optional mechanism. X locks use the brass key from the same request. */
const Journey = (() => {
  'use strict';
  const items = [...GusuDrawing.ids,'key','brush','kite','pouch','comb','cake','mask','seal'];
  const scenes = [
    {
      image:'pingjiang.webp?art=10fcafd5ce7e',
      points:[[64,269],[218,298],[347,345],[481,362],[650,284],[521,613],
        [855,312],[970,291],[1129,311],[1256,289],[1400,332],[1573,344],
        [1694,313],[1823,287],[1958,239],[1002,573],[1380,585],[1814,540]],
      lights:[[72,202],[116,195],[526,258],[933,188],[1108,208],[1372,209],[1554,225],[1897,171]]
    },{
      image:'garden.webp?art=10fcafd5ce7e',
      points:[[87,446],[204,409],[392,437],[427,621],[747,682],[598,405],
        [733,357],[895,397],[1014,364],[1087,324],[1256,324],[1442,338],
        [1574,408],[1446,461],[1611,514],[1324,686],[1583,650],[1913,335]],
      lights:[[1006,204],[1159,214],[1523,204],[1517,686],[1327,237],[218,382],[1929,187]]
    },{
      image:'market.webp?art=10fcafd5ce7e',
      points:[[145,486],[310,478],[254,612],[461,433],[547,475],[719,399],
        [880,419],[1084,388],[1185,449],[910,508],[1070,632],[1204,573],
        [1412,467],[1515,436],[1624,477],[1751,441],[1940,492],[1655,563]],
      lights:[[73,283],[397,228],[665,235],[818,213],[925,173],[1266,170],[1356,262],[1597,261],[218,339],[1811,294]]
    }
  ];
  // Each string is a complete delivery. A pair of neighbouring scenes
  // advances the same story, but the reader can open any page directly.
  const requests = [
    '1 91d 1ad 5cd F5db',
    '2 47d A4db 9fd 21nu',
    '0 7hd 5ad 3gdb 66nb',
    '1 36d Dbd 1edu Bfn 0gdb',
    '2 E7n 2fn 4cdb C4nu 1an',
    '0 81d 2hdx B9nb 52n 7gn',
    '1 8ad F1dx 55nt 96d 1cn',
    '2 Afd 44du B0n 9cdb 58nt',
    '0 7cn 5ed 6gdt 0hdb D1nu',
    '1 D2d 3edb 60nt 9bn F4du Bhn',
    '2 8an 17nx 5fdt 44d 29nu Bcdb',
    '0 C0db 22d 46dt B9n 3fdu 7hn',
    '1 8hd Cfdx 25nt B3n 17du 54d',
    '2 40n E8nt 17db 9gd A4du Fdn',
    '0 55nt 7hn 81nb 6cdx A6d B9du',
    '1 F9n 9bd 3adu 12nt 0gdb 86nb 7edx',
    '2 8dd Dcdx 3fnt B2n 4bdu E6db 9gn',
    '0 7hn 83db 5bdx 6fdt 1edu B1nt F6d',
    '1 A0nu 52d 96nt Fbd Bdn 8edb 7gdx',
    '2 82n E7dx 4ad 26nu 1gdt 9fn C4db Bcn',
    '0 3fnt 74nb 62d 41du A9n 8gd Bedx 5bdt',
    '1 8fd 1adx F6nt 9hdu B2d 55nb 0cn Dddt',
    '2 45nt 26d E8nu 8bn 1fdx Ddnb 31d Ahdt',
    '0 7hnt 01d 64nu 5bd 89nb Fedx 2fdt 36d'
  ];
  function random(seed) {
    return () => {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    };
  }
  function shuffled(array, rng) {
    const result=array.slice();
    for(let i=result.length-1;i>0;--i){
      const j=Math.floor(rng()*(i+1));
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  // Each find changes the light. Build a valid alternating route before
  // shuffling the clues. A butterfly can be released one phase in advance.
  function lantern(page){
    const {scene, targets, extras}=plan(page-24);
    const rng=random(page*2317);
    const route=shuffled(targets, rng);
    const key=route.find(o=>o.id==='key');
    if(key)route.unshift(...route.splice(route.indexOf(key),1));
    if(route[1].cover==='x')route.push(...route.splice(1,1));
    if(route[0].cover==='t')route[0].cover='b';
    route[1].cover='t';
    route.forEach((o,i)=>{o.night=(i%2)^(o.cover==='t'?1:0)});
    const shift=1+Math.floor(rng()*17);
    for(const o of [...targets,...extras]){
      o.slot=(o.slot+shift)%18;
      [o.x,o.y]=scenes[scene].points[o.slot];
    }
    const clues=shuffled(route.slice(1),rng);
    clues.unshift(route[0]);
    return {scene,targets:clues,ids:clues.map(o=>o.id),extras};
  }
  function plan(page,seed=0){
    if(page>24)return lantern(page);
    if(!page)return {scene:0,ids:GusuDrawing.ids,targets:[],extras:[]};
    const rng=random(page>0?page*737:seed);
    let scene, targets;
    if(page<0){
      scene=-1-page;
      const order=shuffled(items.filter(id=>id!=='key'),rng).slice(0,7);
      order.splice(Math.floor(rng()*6),0,'key');
      const slots=shuffled(scenes[scene].points.map((_,i)=>i),rng);
      const phases=shuffled([0,0,0,0,1,1,1,1],rng);
      const covers=shuffled(['t','b','u','','','b','t'],rng);
      targets=order.map((id,i)=>({id,slot:slots[i],night:phases[i],cover:i===7?'x':covers[i]}));
    }else{
      const [place,...codes]=requests[page-1].split(' ');
      scene=Number(place);
      targets=codes.map(([item,pos,phase,cover=''])=>({
        id:items[parseInt(item,16)],slot:parseInt(pos,18),night:Number(phase==='n'),cover
      }));
    }
    const ids=targets.map(x=>x.id);
    const pool=shuffled(items.filter(id=>!ids.includes(id)&&id!=='key'),rng);
    const unused=shuffled(scenes[scene].points.map((_,i)=>i).filter(i=>!targets.some(x=>x.slot===i)),rng);
    const extras=pool.slice(0,Math.min(7,targets.length+1)).map((id,i)=>({
      id,slot:unused[i],night:page===1?0:i%2,extra:true
    }));
    for(const entry of [...targets,...extras]){
      [entry.x,entry.y]=scenes[scene].points[entry.slot];
    }
    return {scene,targets,ids,extras};
  }
  return {items,scenes,requests,plan};
})();
