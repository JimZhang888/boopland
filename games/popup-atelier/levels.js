(function(root){
  'use strict';
  // A socket is numbered left to right, back row first. A pattern's letter
  // designates its required die. A pin fixes a pre-glued scene in place.
  const letters='TMAHLSWBPKCNODQU';
  function compose(theme,pattern,layout,clip=0){
    const slots={}, pieces=[];
    pattern.split(' ').forEach(token=>{ slots[parseInt(token)]=letters.indexOf(token.match(/[A-Z]/)?.[0]); });
    layout.split(' ').forEach(token=>{
      const [_,letter,n,dir,pin]=token.match(/^([A-Z])(\d*)([+-])(!?)$/);
      pieces.push({id:letters.indexOf(letter),slot:n===''?-1:+n,dir:dir==='-'?-1:1,lock:!!pin,fast:false});
    });
    return {theme,slots,pieces,clip};
  }
  const levels=[
    compose(0,'1T 4A 7M 10H','T1+! A4-! H10+! M+'),
    compose(0,'3M 5T 8H','M3- T5-! H8+!'),
    compose(0,'0A 4H 6T 3M','A0+! H4- T6+! M3+!'),
    compose(0,'3M 5T 6A 8H','M3+! T5+ A+ H8+!'),
    compose(0,'0T 2M 7A 9H','T0+! A7-! H9+! M+',1),
    compose(1,'0L 5 6 11','L0+! S+ W+ B+'),
    compose(1,'1L 4W 7S 10B','L1+ W4-! S7+ B10-!',1),
    compose(1,'0 1S 3 8 10','W8- L+ S+ W+ B+'),
    compose(1,'1 2 4L 9 10W 11','L4-! W1+ S+ B+ W+ B+',1),
    compose(1,'0 2 3 6 8 9B 11','L3+ W11- S0+ S+ W+ B+ B+',1),
    compose(2,'0P 5 6 11','P0+! C5+ K+ N+'),
    compose(2,'1P 3 4 8 10','P1+ N4+ C+ K+ C+',1),
    compose(2,'0N 2 3 7 8 9K','K8- C2+! P3+ N+ C+ K+',1),
    compose(2,'1P 2 4 6 8 9 11','P1+ C2+ N4+ K+ C+ C+ N+',1),
    compose(2,'0 2K 3 5 7 8 9 10','P3+ K5+ K0+ C10-! N+ N+ C+ C+',1),
    compose(3,'0 1D 5Q 6 11','O1+ D0+ Q+ U+ U+',1),
    compose(3,'1O 3 4 6 7 9','D1+ U9+! O3+ Q+ Q+ U+',1),
    compose(3,'0 1 2 4D 8 10 11','Q0+ U4- D2+ O+ Q+ U+ U+',1),
    compose(3,'0 1 3 5 6 8 10U 11','M1+ D6+ H8-! O+ Q+ U+ U+ A+',1),
    compose(3,'0 1 2 3 4T 7 9 10','T0+ O1+ W2+ C+ N+ S+ U+ B+',1)
  ];
  // A single optional hint route per scene. Signs mark fold directions.
  // It is never consulted for victory. A hundred multiplier indicates the clip.
  const targets=[1,1,1,2,2,3,1,4,5,5,4,5,6,7,8,5,5,6,8,8];
  levels.forEach((l,i)=>l.target=targets[i]);
  const routes=[[2,-5,11,8],[4,-6,9],[1,5,7,4],[4,6,-7,9],[1,-8,10,300],[1,6,12,7],[200,-5,8,-11],[-9,1,2,11,4],[-5,11,2,3,12,10],[4,-9,1,3,12,7,10],[1,-6,-12,7],[200,-5,9,4,11],[-9,3,8,1,4,-1000],[200,3,7,5,9,10,-12],[1,300,4,-11,-6,8,9,10],[1,2,6,700,12],[4,10,200,5,7,8],[1,-3,5,-12,2,9,11],[1,7,-9,4,-12,600,11,2],[5,200,-3,4,8,1,10,11]];
  levels.forEach((l,i)=>l.route=routes[i].map(n=>({
    dir:Math.sign(n),fast:Math.abs(n)>=100,slot:Math.abs(n)/(Math.abs(n)>=100?100:1)-1
  })));
  if(typeof module==='object'&&module.exports) module.exports=levels;
  else root.PaperLevels=levels;
})(globalThis);
