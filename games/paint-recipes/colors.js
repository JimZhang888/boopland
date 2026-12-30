// Pigments run round an artist's wheel. Equal amounts of all three
// primaries form a warm earth. Paper white and carbon adjust value.
const Paint = (() => {
  const wheel = [[226,74,73],[242,139,52],[250,204,57],[90,168,92],[56,127,201],[141,87,170]];
  const white = [255,252,238], ink = [49,54,68], earth = [139,99,72];
  const recipes = [
    ['12','01','03','23'],
    ['02','011','223','133'],
    ['033','112','003','233'],
    ['012','022','113','0133'],
    ['124','001','0013','1123'],
    ['024','0112','1223','0023'],
    ['0123','114','0233','0012'],
    ['0122','0113','1224','00233'],
    ['00123','11223','01234','12233']
  ];
  function count(seq) {
    const n = [0,0,0,0,0];
    for (const id of seq) n[id]++;
    return n;
  }
  const blend = (a,b,f) => a.map((c,i) => c + (b[i]-c)*f);
  function rgb(seq) {
    const [r,y,b,w,k] = count(seq);
    const m = Math.min(r,y,b), total = r+y+b, c = total-3*m;
    const t = !c ? 0 : b===m ? 2*(y-m)/c : r===m ? 2+2*(b-m)/c : 4+2*(r-m)/c;
    let col = blend(wheel[Math.floor(t)%6], wheel[(Math.floor(t)+1)%6], t%1);
    if (total) col = blend(col,earth,3*m/total);
    if (w) col = blend(col,white,w/(total+w));
    if (k) col = blend(col,ink,k*1.45/(total+w+k*1.45));
    return col.map(Math.round);
  }
  const color = seq => seq ? 'rgb('+rgb(seq).join(',')+')' : null;
  function match(seq, goal) {
    if (!seq.length) return 0;
    const target = rgb(goal);
    const d = Math.hypot(...rgb(seq).map((v,i)=>v-target[i]));
    return d===0 ? 100 : Math.max(1,100-Math.ceil(d/3));
  }
  // Among exact mixtures, prefer one that keeps as many recent drops as possible.
  function guide(seq,goal) {
    const n = count(seq);
    for(let scale=1; scale*goal.length<=12; scale++) {
      const need = count(goal.repeat(scale)).map((v,i)=>v-n[i]);
      if (need.some(v=>v<0)) continue;
      const order = goal.split('').filter(i=>need[i]>0);
      return order.sort((a,b)=>match(seq+b,goal)-match(seq+a,goal))[0] ?? '';
    }
    return '-';
  }
  // Replace the latest occurrence of one pigment, preserving all other drops.
  function exchange(seq,from,to=-1) {
    const i=seq.lastIndexOf(String(from));
    if(i<0||from===to)return seq;
    return seq.slice(0,i)+(to<0?'':to)+seq.slice(i+1);
  }
  return {recipes, count, color, match, guide, exchange};
})();
