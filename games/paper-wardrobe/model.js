// Shared 520 × 640 paper doll block for fitting the wardrobe and for live compositing.
(() => {
  'use strict';
  const pose=Object.freeze({chin:137,headScale:.968,collar:149,coat:141,waist:256,wrist:321,sole:602});
  // Keep the original fitting coordinates for every sprite. In full length
  // views the upper and lower patterns share a higher waist and fixed soles.
  const waistline=244,upperHeight=.93;
  const legHeight=(pose.sole-waistline)/(pose.sole-pose.waist);
  const atWaist=(x,y)=>`translate(260 ${waistline}) scale(${x} ${y}) translate(-260 -${pose.waist})`;
  // A one-piece dress hangs from the shoulders, not from the waistband.
  const collar=waistline+(pose.collar-pose.waist)*upperHeight;
  const full=Object.freeze({
    upper:atWaist(.93,upperHeight),
    lower:atWaist(1.07,legHeight),
    skirt:atWaist(1,legHeight),
    dress:`translate(260 ${collar}) scale(.95 1) translate(-260 -${pose.collar})`,
    headScale:.9
  });
  // Y of the top edge of each registered wearing layer.
  const fit={...window.WardrobeFit};
  // All six tees share the same neck opening and short sleeve pattern.
  for(const item of window.PaperWardrobe.items){
    if(item.kind==='tee')fit[item.id]={x:185,y:145,sleeve:'short'};
  }
  const topY=item=>fit[item.id]?.y??(item.id==='trackZip'?138:item.kind==='crop'?144:pose.collar);
  const bottomY=item=>fit[item.id]?.y??(item.id.endsWith('Yoga')?252:pose.waist-2);
  // The garment openings reveal this continuous surface. Draw the side contour
  // separately so no horizontal stroke runs across the neck, bust or waist.
  const left='M250 125Q251 142 241 146L215 154Q204 157 203 179L201 194';
  const right='M270 125Q269 142 279 146L305 154Q316 157 317 179L319 194';
  const shoulder=left+'L218 194L220 179L227 205H293L300 179L302 194L319 194L317 179Q316 157 305 154L279 146Q269 142 270 125Z';
  const waist='M220 179Q218 190 225 206Q234 230 230 242L225 256V273H295V256L290 242Q286 230 295 206Q302 190 300 179';
  // Front of the foot from the master. The upper ankle blends into the leg.
  const instep='M233 544Q231 550 231 558Q232 565 229 583L229 589Q240 596 252 589L252 583Q250 564 250.5 554L247 544Z';
  window.WardrobeModel=Object.freeze({pose,full,fit,topY,bottomY,shoulder,edge:left+right,waist,instep});
})();
