'use strict';
// Fitting plan. Explicitly exclude inner sleeves under a jacket and hide legs above the hem.
Studio.couture=s=>{
  const dress=s.dress>=0;
  const bottom=dress?'dress'+s.dress:s.skirt>=0?'skirt'+s.skirt:'pants'+s.pants;
  const legStart=dress?[894,895,730,890,895,714,461,908,902,463,902,520][s.dress]:
    s.skirt>=0?[460,575,820,462,463,695,821,463][s.skirt]:[840,914,460,441][s.pants];
  const long=s.top===5||s.top===7;
  const keys=[bottom,...(dress?[]:['top'+s.top]),...(s.coat<0?[]:['coat'+s.coat])];
  return {dress,bottom,legStart,long,keys};
};
