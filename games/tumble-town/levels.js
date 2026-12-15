const ToyLevels = (() => {
  // Layout helpers take a centre x and a bottom height. A turn removes one
  // lettered colour piece. The remaining pieces move freely, including beams.
  const levels=[];
  let blocks,letter;
  function add(kind,x,y,w,h,a=0){
    const id=kind==="tile"? String.fromCharCode(65+letter++):kind+blocks.length;
    blocks.push({kind,x,y:y+h/2,w,h,a,id});
  }
  const c=(x,y,w=1,h=1)=>add("tile",x,y,w,h);
  const s=(x,y,d=1.16)=>add("star",x,y,d,d);
  const b=(x,y,d=1.14)=>add("wheel",x,y,d,d);
  const o=(x,y,d=1.08)=>add("ball",x,y,d,d);
  const w=(x,y,width,height=.46)=>add("wood",x,y,width,height);
  const r=(x,y,width,height=.4,a=0)=>add("rail",x,y,width,height,a);
  const home=(x,y=0)=>add("house",x,y,1.34,1.52);
  const pair=(x,y,d=1,h=2,width=.92)=>{c(x-d,y,width,h);c(x+d,y,width,h)};
  function bridge(x,y,d=1,h=2,width=3.2){
    pair(x,y,d,h);w(x,y+h,width);return y+h+.46;
  }
  function level(left,right,mats,build){
    blocks=[];letter=0;build();
    levels.push({left,right,mats,blocks});
  }

  level(-4,4,[[.84,3.85]],()=>{
    home(-2.42);s(.25,bridge(0,0,1,2.65),1.34);
  });
  level(-4.3,4.3,[[-4.1,-1.3]],()=>{
    home(3.2);c(0,0,3.3,1.4);s(-.4,bridge(0,1.4,1,1.6));
  });
  level(-4,4,[[-1.4,1.4]],()=>{
    home(-3.15);home(3.15);pair(0,0,1.7,2.3);
    c(0,2.3,4.65,.8);s(0,3.1);
  });
  level(-4.5,4.5,[[1.8,4.3]],()=>{
    home(-3.6);let y=bridge(-.55,0,1.02,2.45);
    c(-.55,y,1.9,.85);s(-.18,y+.85);c(2.4,0,1,1.65);
  });
  level(-4,4,[[-3.85,-1.3]],()=>{
    home(3);pair(0,0,1.15,1.5);w(0,1.5,3.6);s(-.35,bridge(0,1.96,.95,1.65));
  });
  level(-4.6,4.6,[[-1.25,1.25]],()=>{
    home(3.65);home(-3.65);pair(0,0,1.52,1.45);c(0,1.45,4.2,.7);
    pair(0,2.15,.93,1.35);c(0,3.5,3.1,.7);s(.15,4.2);
  });
  level(-4.4,4.4,[[1.4,4.3]],()=>{
    home(-3.5);b(0,bridge(-.2,0,1.25,1.65,4.15),1.38);
  });
  level(-4.6,4.6,[[-4.4,-2.1]],()=>{
    home(3.7);r(0,1.14,3.3,.38,.32);
    pair(0,0,2.3,3);c(0,3,5.8,.78);b(1.05,3.78);
  });
  level(-4.5,4.5,[[2.5,4.4]],()=>{
    home(-3.6);b(-.8,bridge(-.5,0,1.35,2.65,4.2));c(2.7,0,1,1.56);c(-1.95,3.11,.85,.92);
  });
  level(-4.8,4.8,[[-3.9,-1.85]],()=>{
    home(3.75);let y=bridge(0,0,1.2,2.15,3.8);b(.1,y);c(-1.27,y,.8,1.26);o(1.21,y);
  });
  level(-4.6,4.85,[[2.5,4.6]],()=>{
    home(-3.72);r(-.6,1.86,4.95,.38,-.34);
    c(.25,3.1,3.8,.75);r(-1.5,2.91,.6,.19);r(1.86,2.9,.5,.2);
    c(3,0,1,2.2);b(-.65,3.85);
  });
  level(-4.75,4.75,[[-4.5,-2.1]],()=>{
    home(3.9);pair(0,0,1.12,1.45);w(0,1.45,3.7);
    c(0,1.91,1.32,1.14);w(0,3.05,3.4);b(0,3.51);c(-2.85,0,1,1.62);
  });
  level(-4.7,4.7,[[-4.6,-1.85],[1.85,4.6]],()=>{
    home(0);s(-2,bridge(-2,0,.69,2.3,2.4),1.1);s(2,bridge(2,0,.69,2.3,2.4),1.1);
  });
  level(-4.8,4.8,[[-1.35,1.35]],()=>{
    home(-3.95);home(3.95);
    b(-1.85,bridge(-1.9,0,.68,1.8,2.4));s(1.85,bridge(1.9,0,.68,2.5,2.4));
  });
  level(-4.6,4.6,[[-4.5,-1.55]],()=>{
    home(3.5);let y=bridge(0,0,1.05,2.2,3.6);s(-.52,y);b(.68,y);c(-2.85,0,1,1.65);
  });
  level(-4.6,4.6,[[-4.45,-2],[2,4.45]],()=>{
    home(0);r(0,1.65,2.1,.4);pair(0,0,1.58,2.05);c(0,2.05,4.65,.8);
    c(0,2.85,1,1.2);b(-1.21,2.85);b(1.21,2.85);
  });
  level(-4.5,4.5,[[1.5,4.3]],()=>{
    home(-3.55);let y=bridge(-.35,0,1,1.62,3.25);s(.15,y,1.08);
    c(-1.24,y,1.15,1.08);w(-.35,y+1.08,3.28);b(-.55,y+1.54);
    c(2.6,0,1.1,1.9);
  });
  level(-5,5,[[-1.5,1.5]],()=>{
    home(-4.25);home(4.25);c(0,0,1,1.4);
    s(-1.9,bridge(-2,0,.76,2.5,2.7));b(1.9,bridge(2,0,.76,1.75,2.7));
  });
  level(-4.6,4.6,[[2,4.45]],()=>{
    home(-3.75);r(-.2,0,.75,1.7);c(-1.48,0,.92,1.7);c(1.48,0,.92,1.7);
    w(0,1.7,4.2);s(-.55,2.16);c(.83,2.16,1.05,1.24);o(.83,3.4);c(2.95,0,.92,1.8);
  });
  level(-4.75,4.75,[[-4.65,-2.1]],()=>{
    home(3.82);r(0,0,1.14,1.45);pair(0,0,1.73,1.45);w(0,1.45,4.7);
    b(.45,1.91);c(-1.35,1.91,1.1,1.25);o(-1.35,3.16);c(1.63,1.91,.87,1.45);
  });
  level(-4.55,4.55,[[1.85,4.4]],()=>{
    home(-3.65);r(.1,0,1,1.12);
    pair(0,0,1.55,2.25);w(0,2.25,4.6);
    pair(0,2.71,1.04,1.36);c(0,4.07,3.42,.72);b(-.68,4.79);
  });
  level(-4.7,4.7,[[-4.6,-2.6]],()=>{
    home(4);r(-.15,1.1,3.85,.36,.26);c(-3.82,0,.9,1.76);
    pair(0,0,2.75,2.45,.76);c(0,2.45,6.35,.76);
    c(-.63,3.21,1.1,1.04);b(.78,3.21);o(-.63,4.25);
  });
  level(-4.9,4.9,[[1.18,3.48]],()=>{
    home(4.18);
    c(-2.27,0,.86,2.48);c(.04,0,.86,2.48);w(-1.05,2.48,3.48);
    c(-1.9,2.94,1,1.04);s(-.46,2.94);c(2.26,0,.84,1.38);o(-1.9,3.98);
  });
  level(-4.8,4.8,[[-4.6,-1.65]],()=>{
    home(3.78);let y=bridge(0,0,1.15,2.4,3.95);c(-.83,y,1.12,1.3);
    b(.4,y,1.3);c(0,y+1.3,3.9,.76);s(-.49,y+2.06);c(1.12,y+2.06,1,1.1);
    c(-2.65,0,.9,1.52);
  });
  level(-4.8,4.8,[[-4.65,-2],[2,4.65]],()=>{
    home(0);r(0,1.6,2.18,.46);
    pair(0,0,1.72,2.06);c(0,2.06,5.1,.76);c(0,2.82,1,1.16);s(-1.24,2.82);s(1.24,2.82);
    c(0,3.98,3.5,.82);c(3.32,0,.86,1.84);
  });
  level(-4.75,4.75,[[-1.36,1.36]],()=>{
    home(3.82);home(-3.82);
    pair(0,0,1.82,1.68);c(0,1.68,4.94,.74);
    pair(0,2.42,1.18,1.65);c(0,4.07,4.1,.78);b(-.78,4.85);b(.78,4.85);
  });
  level(-4.9,4.9,[[2.25,4.7]],()=>{
    home(-4);r(-1.1,1.28,4.16,.42,-.31);
    r(-2.8,2.56,.82,.3);r(1.18,2.56,.82,.3);
    c(-.85,2.86,4.94,.7);s(-.75,3.56);
    c(.6,3.56,1,1.25);b(-2.2,3.56);
    c(1.76,0,1,1.56);c(3.22,0,.86,2.2);
  });
  level(-5,5,[[-4.9,-2.9],[2.9,4.9]],()=>{
    home(0);let y=bridge(-2,0,.7,1.45,2.5);s(-2.04,y);c(-3.9,0,.86,1.98);
    b(1.84,bridge(2,0,.7,2.68,2.5));c(3.88,0,.88,1.28);
  });
  level(-4.8,4.8,[[-4.65,-2.3]],()=>{
    home(3.98);pair(0,0,1.6,1.68);w(0,1.68,4.6);
    pair(0,2.14,1.1,1.45);c(0,3.59,3.6,.8);
    b(.56,4.39);c(-.77,4.39,.92,1.09);o(-.77,5.48);c(-3.12,0,.9,1.66);
  });
  level(-5.25,5.25,[[-1.55,1.55]],()=>{
    home(4.42);home(-4.42);
    let y=bridge(-2.07,0,.7,2.4,2.68);s(-1.92,y);
    b(2,bridge(2.07,0,.7,2.4,2.68));c(0,0,.92,1.18);
    c(0,2.86,2.38,.81);s(0,3.67);
  });
  // Enumerated routes help with hints. The simulation alone decides the outcome.
  const paths=[
    "B",
    "B AB",
    "C",
    "DB",
    "C",
    "FCD FCE FDC FEC CFDA FCAB FCAD FCAE FCBA FCBD FCBE FDEC FEDC",
    "B",
    "AC CA ABC CBA",
    "BC CB CDB DCB",
    "A CA",
    "BA",
    "A",
    "AD DA ABD DCA",
    "BC BAC",
    "A CA",
    "ABC ACB BAC BCA CAB CBA ABDC ACDB ADBC ADCB BADC BCDA BDAC BDCA CADB CBDA CDAB CDBA DABC DACB DBAC DBCA DCAB DCBA",
    "DB",
    "CD CBD DAC DCA",
    "BDC DBC ABDC ACDB ADBC ADCB BADC BDAC DABC DACB DBAC",
    "ACD ADC BAC DAC ABCD ABDC ACBD ADBC BADC BCAD BCDA BDAC DABC DBAC",
    "D",
    "ABCD ABDE ABED ADBE ADEB AEBD AEDB BACD BADE BAED BDAE BEAD DABE DAEB DBAE DEAB EABD EADB EBAD EDAB",
    "BC CB BDC CDB DBC DCB",
    "CA CDA",
    "ABCE ABEC ACBE ACEB AEBC AECB BACE BAEC BCAE BCEA BEAC BECA CABE CAEB CBAE CBEA CEAB CEBA EABC EACB EBAC EBCA ECAB ECBA",
    "CFAE CFDE CFED FDEC FEDC",
    "ACDB ADCB BCDA BDCA CADB CBDA CDAB CDBA DACB DBCA DCAB DCBA",
    "CAEF CAFE CEAF CEFA CFAE CFEA ECAF ECFA EFCA FCAE FCEA FECA",
    "CA CG GC CDG CEG CFG FGC GFC",
    "FBCE FBEC FCBE FCEB"
  ];
  levels.forEach((l,i)=>{
    l.routes=paths[i].split(" ");
    l.par=l.routes[0].length;
    l.limit=Math.min(4,l.blocks.filter(p=>p.kind==='tile').length,l.par+([0,2,6].includes(i)?0:1));
  });
  return levels;
})();
