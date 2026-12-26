// Winding trails, build sites, starting silver and waves. One string per trail,
// one beat per creature, "." is a rest. A third trail can join either flank.
(function (root) {
'use strict';
const maps = [
  [
    [[32,121, 119,121, 183,182, 354,182, 440,102, 509,102, 509,242, 589,282],
     [32,438, 117,438, 183,378, 354,378, 440,457, 509,457, 509,322, 589,282]],
    [[302,280],[239,95],[239,467],[130,280],[420,281],[438,193],[438,368],[354,76],[354,485]],145,
    ['s..f.f|.f.f..f','f.f..s.f|rr.f.r.f','ss..ff.fr|.r.fff.sr']
  ],
  [
    [[31,82, 201,82, 207,241, 394,241, 400,85, 548,85, 548,228, 590,282],
     [31,461, 129,461, 130,331, 302,331, 302,464, 467,464, 469,311, 590,282]],
    [[304,156],[126,177],[386,357],[208,414],[77,254],[467,165],[65,365]],215,
    ['f.rr.r.f|s..fff','s..s.fr.rf|.rr..rrrrf','rrff.rrrr.|.s..s..s.r','ssrrf..sfrf|rrf.rrf.rsr']
  ],
  [
    [[32,125, 145,125, 236,220, 337,220, 425,123, 549,123, 549,236, 590,280],
     [32,432, 145,432, 236,340, 337,340, 425,437, 549,437, 549,322, 590,280]],
    [[142,275],[288,133],[286,424],[420,276],[478,202],[478,358],[97,196],[97,360]],230,
    ['ff.s..f..f|.ff.rrr..f','w.w.f.r.w|sf..sf.f.r','fs.f..s.rff|w..s.r.wwf','sw.sw..fwrf|rr.rf.sfs.ww']
  ],
  [
    [[30,84, 128,84, 128,209, 258,209, 258,91, 450,91, 453,276, 588,276],
     [30,465, 164,465, 265,356, 398,356, 450,450, 543,450, 543,307, 588,276]],
    [[188,133],[346,178],[351,282],[193,290],[355,441],[482,373],[537,189],[99,386]],245,
    ['s.m.ff.f|.f.rrr.rr','ff.m.fff.rr|s..s.m.f','w.r.w.w..ff|ffm.ffm.fff','ssm.sf.ff.s|w..rrww.rrw','fs.mf.s.wfw|ssm.rr.fssr']
  ],
  [
    [[30,110, 143,110, 215,179, 328,179, 410,83, 525,83, 525,250, 590,280],
     [30,448, 143,448, 215,380, 328,380, 410,477, 525,477, 525,310, 590,280],
     [32,281, 415,281, 526,250, 590,280]],
    [[119,196],[119,366],[268,88],[268,469],[390,206],[390,354],[460,164],[460,394]],295,
    ['rr.rr|.ff.f|s..f..s','s.f.m..f|w.w.w.f|.rrrr..rr','b..ff..b|rr.sf.rr|.f.rf.f..','w.fw.ww.f|bs..bf.m|s..sf.rrr','b.smf.f..b|f.f.ss.b.r|wr.wwrr.rf']
  ],
  [
    [[30,168, 150,168, 231,78, 388,78, 388,237, 512,237, 587,284],
     [31,392, 126,392, 201,481, 321,481, 321,318, 468,318, 468,450, 566,451, 566,313, 587,284]],
    [[106,278],[224,207],[309,158],[390,392],[477,151],[245,393],[309,247],[207,326],[563,132]],265,
    ['b..f.m.rr|s.s..s.f','h.rr.rf.f..|.ww.f.ww.r','s.hm.f.b.f|ff.fs.s.m.ff','www...h.rrr|.bb.m.f.b.f','h.b.smw.brr|sw.rr.wwhsf']
  ],
  [
    [[30,80, 210,80, 210,231, 337,231, 440,121, 544,121, 544,224, 589,280],
     [30,480, 210,480, 210,329, 337,329, 440,438, 544,438, 544,336, 589,280]],
    [[290,139],[290,420],[122,178],[120,379],[424,277],[478,206],[478,354],[210,283],[378,82]],305,
    ['s.h..ss..r|.rr.r.frrr','b.f.m..bsf|ww.wf.w.w','ff.ww.h.rf|s.h.r.s.ffr','ssm..bb.rff|bb.rr.w.wwr','w.b.h.fffw|.bs.s.m.hbr','k....ff..h.f|..s.m.rrr.bw']
  ],
  [
    [[31,112, 168,112, 168,204, 342,204, 342,80, 498,80, 498,247, 585,282],
     [31,451, 171,451, 255,359, 385,359, 462,451, 555,451, 555,310, 585,282],
     [30,281, 137,281, 255,359, 385,359, 498,247, 585,282]],
    [[247,130],[421,164],[243,275],[341,444],[464,370],[104,371],[98,201],[384,268],[552,153]],385,
    ['s.m.fff|.b.r..b|rr.ffr.f','rr.h.rr.f|ss..s.m..|ww.w.w.','ws.b..ww|h.r.rf.rr|.bs..ffm.f','h.ssf..mf|ww.rw.w.r|.bb..ss.f','b.rwbh..w|bs..h.sbr|f.mf.r.rf','w.h..s.smb|r.r.ww.brw|b.bm.s.ssf']
  ],
  [
    [[30,140, 168,140, 250,224, 343,224, 420,92, 533,92, 533,237, 590,280],
     [32,411, 148,411, 237,330, 334,330, 423,469, 528,469, 528,323, 590,280]],
    [[302,132],[304,415],[176,277],[423,277],[461,190],[461,372],[112,205],[111,348],[223,72]],345,
    ['hb..s.m.f|srr.rr.rrr','..ww.ww.ww|.bb.h..b.br','ms.s.b.sf.s|w.h.fw.sw.r','b.b.h.rr.b|.sss.m.f.ww','w.bw.ww.hb|hb..rrr.rrf','br.bmh..b.ss|k...f.ww.brw']
  ],
  [
    [[30,85, 146,85, 235,181, 345,181, 417,92, 544,92, 544,227, 590,280],
     [30,475, 146,475, 235,379, 345,379, 417,468, 544,468, 544,333, 590,280],
     [30,280, 330,280, 432,211, 544,227, 590,280]],
    [[122,185],[122,375],[287,86],[287,476],[408,304],[474,159],[473,388],[295,331]],450,
    ['b..ff.s|.rr.rrrf|s.h..s.f','ws..ww.r|sb.m.f.b|.r.rr.h.f','h.s.rr.fs|ww.h.ww.w|.b.m.b.b','bbs..h.br|rrs.mbs.f|.wsr.w.wf','s.h.fb.swf|b..bb..h.r|s.sm.rrr.w','ww.h.ww.br|ws.hrws.rw|b.bbm..s.b','k..rr.r.m.b|..b.s..b.h.f|..w.ww..bssr']
  ]
];

// Sample the same rounded geometry for movement, range previews and ground marks.
function trail(coords) {
  const pts=[];
  for(let i=0;i<coords.length;i+=2)pts.push({x:coords[i],y:coords[i+1]});
  const nodes=[{...pts[0],d:0}];
  const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  function push(p){
    const last=nodes.at(-1), gap=Math.hypot(p.x-last.x,p.y-last.y);
    if(gap>0)nodes.push({...p,d:last.d+gap});
  }
  for(let i=1;i<pts.length-1;i++){
    const p=pts[i],edge=q=>mix(p,q,Math.min(.4,39/Math.hypot(p.x-q.x,p.y-q.y)));
    const a=edge(pts[i-1]),b=edge(pts[i+1]);
    push(a);
    for(let j=1;j<=8;j++){const t=j/8;push(mix(mix(a,p,t),mix(p,b,t),t));}
  }
  push(pts.at(-1));
  const length=nodes.at(-1).d;
  function at(d){
    const i=nodes.findIndex(p=>p.d>=d);
    if(i<=0)return i?nodes.at(-1):nodes[0];
    const a=nodes[i-1], b=nodes[i];
    return mix(a,b,(d-a.d)/(b.d-a.d));
  }
  return {nodes,length,at};
}
root.SpiritMaps=maps.map(([roads,sites,gold,strings],id)=>{
  const paths=roads.map(trail), waves=strings.map(w=>w.split('|'));
  const pads=sites.map(([x,y])=>({x,y}));
  function near(p){
    let best={dist:Infinity};
    paths.forEach((path,lane)=>{
      for(let d=0;d<path.length-33;d+=3){
        const {x,y}=path.at(d), dist=Math.hypot(x-p.x,y-p.y);
        if(dist<best.dist)best={x,y,dist,lane,d};
      }
    });
    return best;
  }
  return {paths,pads,gold,waves,near,id};
});
})(globalThis);



