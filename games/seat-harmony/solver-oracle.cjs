/* Independent exhaustive oracle: no calls into the production engine. */
function valid(level,p){
  const d=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  for(let i=0;i<level.people.length;i++){
    const person=level.people[i],s=level.seats[p[i]];
    if(!s)return false;
    for(const r of person.rules){
      const q=level.seats[p[r.target]];
      if(r.type==='window'&&!s.window)return false;
      if(r.type==='aisle'&&!s.aisle)return false;
      if(r.type==='front'&&level.seats.some(x=>x.y<s.y))return false;
      if(r.type==='back'&&level.seats.some(x=>x.y>s.y))return false;
      if(r.type==='table'&&s.table!==r.table)return false;
      if(r.type==='neighbor'&&d(s,q)!==1)return false;
      if(r.type==='apart'&&d(s,q)<2)return false;
      if(r.type==='near'&&d(s,q)>2)return false;
      if(r.type==='far'&&d(s,q)<3)return false;
      if(r.type==='together'&&s.table!==q.table)return false;
      if(r.type==='separate'&&s.table===q.table)return false;
      if(r.type==='quiet'||r.type==='fresh'){
        if(s[r.type==='quiet'?'noise':'scent'])return false;
        for(let j=0;j<level.people.length;j++)if(j!==i&&level.people[j][r.type==='quiet'?'noisy':'scented']&&d(s,level.seats[p[j]])<=1)return false;
      }
    }
  }
  return true;
}
function solve(level){
  const answers=[], p=[];
  function permute(mask){
    if(p.length===level.people.length){if(valid(level,p))answers.push(p.slice());return;}
    for(let seat=0;seat<level.seats.length;seat++)if(!(mask&(1<<seat))){p.push(seat);permute(mask|(1<<seat));p.pop();}
  }
  permute(0);return answers;
}
module.exports={valid,solve};
