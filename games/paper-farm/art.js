(function (root) {
  'use strict';
  const svg = (content, view = '0 0 64 64') => `<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${content}</svg>`;
  const produce = [
    'sprout', 'wheat', 'carrot', 'berry',
    'chicken', 'cow', 'egg', 'milk',
    'flour', 'bread', 'jam', 'mill',
    'oven', 'kettle', 'basket', 'can'
  ];
  // Each nested viewport clips one picture from the four-column sheet.
  function picture(id) {
    const slot = Math.max(0, produce.indexOf(id));
    return `<svg width="64" height="64" style="width:64px;height:64px;overflow:hidden" viewBox="${slot % 4} ${Math.floor(slot / 4)} 1 1" overflow="hidden"><image href="./produce.webp" width="4" height="4"/></svg>`;
  }
  function icon(id) {
    if (id === 'water') return svg('<path d="M33 6C27 21 14 29 17 42c3 18 30 18 32 0C51 28 39 20 33 6Z" fill="#67b4ce" stroke="#467b91" stroke-width="2.4"/><path d="M24 37q-4 10 7 12" fill="none" stroke="#f6faf0" stroke-width="3"/>');
    return svg(picture(id));
  }
  // Faces on the daily requests. Each trade has its own apron and headwear.
  function portrait(i) {
    const fur=['#fff3d9','#edb779','#c2a28b'][i], scarf=['#a3b973','#71999c','#c97157'][i];
    const ears=[
      '<path d="M19 29C6 15 12-2 18 3q6 3 9 20M36 23C38 5 48-4 50 6q2 8-6 21"/><path fill="#edb79c" stroke="none" d="M18 20Q10 0 19 10l5 13M39 22Q46 1 47 10l-4 12"/>',
      '<path d="M13 33Q6 1 16 9l12 12m7 1L52 9q6 4-2 25"/><path fill="#e48f73" d="M15 23l-1-9 8 8m20 1 9-9-2 12"/>',
      '<circle cx="15" cy="24" r="9"/><circle cx="49" cy="24" r="9"/><path fill="#906349" d="M11 26q1-11 10-3m22 0q9-7 10 4"/>'
    ][i];
    const detail=[
      '<path d="M23 21q6-7 14-4l4 5" fill="#839e58"/><path d="M32 20Q18 11 31 13l4 4q0-9 10-8-2 10-11 10" fill="#adc372"/>',
      '<path d="M28 21l1 6m6-7-2 8m6-7-2 5M11 37l7 2m-5 4 5-1m30-3 7-3m-7 6 6 1" stroke="#ab6837" stroke-width="2"/>',
      '<path fill="#fff9ef" d="M21 22q-1-3-6-4-6-9 6-10Q28-2 39 6q16-2 12 9-4 4-6 5l-1 4q-7-3-23-2Z"/><path d="M21 17q17-2 24 1m-15-6-1-4m8 4 2-3" fill="none"/>'
    ][i];
    return svg(`<g stroke="#77563f" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round">
      <path d="M10 62Q13 44 32 44T55 62" fill="${scarf}"/>
      <g class="face" fill="${fur}">${ears}
      <path d="M11 35Q13 17 32 18q19 0 21 17c6 22-45 23-42 0Z"/>${detail}
      <ellipse cx="32" cy="42" rx="10" ry="6.7" fill="#fff7df" stroke="none"/>
      <g stroke="none" fill="#51372c"><ellipse cx="24" cy="34.6" rx="2" ry="2.5"/><ellipse cx="41" cy="34" rx="2" ry="2.5"/>
      <path d="M29 38q3-2 7 0-4 6-7 0"/><circle cx="24.5" cy="33.5" r=".8" fill="white"/><circle cx="41.5" cy="33" r=".8" fill="white"/>
      <path d="M17 40l5-1m22 0 4 1" stroke="#e5997a" stroke-width="3.4"/></g>
      <path d="M29 42q1 3 4 0 2 2 4-.5" fill="none"/></g>
      <path d="M19 49q9 6 26 0l-4 6q-11 4-20-1Z" fill="${scarf}"/><path d="M23 57l-1 4m19-4 1 4" stroke="#fff3ce" stroke-width="3"/></g>`);
  }
  function weather(id) {
    const snow=id==='frost';
    const sun='<g stroke="#ad723f" fill="#f4c45e"><circle cx="32" cy="31" r="15"/><path d="M22 30q2-8 8-9" stroke="#ffedac"/>'+
      Array.from({length:10},(_,i)=>`<path d="M32 5v5" transform="rotate(${36*i} 32 31)"/>`).join('')+'</g>';
    const cloud='<path d="M12 37Q2 32 9 23q2-4 10-4C26-1 46 7 46 21q12-2 10 9Q55 38 47 37Z" fill="#dbe2e3"/>';
    return svg(`<g stroke="#61777c" stroke-linecap="round" stroke-width="2.6" fill="none">${id==='sun'||id==='heat' ? sun : id==='wind' ?
      '<path d="M6 24h31q14-4 5-13-8-4-9 5M11 32h36q13-3 8-11M7 40h22q16 2 9 11-7 6-10-1"/><path d="M11 14q7-14 15-5Q18 18 11 14" fill="#95ad6d"/>' :
      cloud+(snow ? '<path d="M30 40v20m-9-15 18 10m-18 0 18-10m8 0h7m-4-4v8M11 53h6m-3-3v6"/>' : '<path class="drips" d="M18 42l-4 9m18-7-5 12m19-14-3 9" stroke="#6694b6"/>')}
      ${id==='heat' ? '<path stroke="#c05a3a" d="M41 47q4-4 8 0t9 0M38 54q4-4 8 0t9 0"/>' : ''}</g>`);
  }
  function crop(id,stage) {
    const plants=[22,65,108].map((x,i)=>{
      const y=i===1 ? 46 : 51;
      const soil=`<g transform="translate(${x} ${y})">
        <path d="M-19 3Q-11-8 7-4L19 3Q5 10-19 3" fill="#885435" opacity=".38"/>
        <path d="M-13 0Q-2-6 12 0Q2 7-13 0" fill="#794528" opacity=".8"/>
        <path d="M-13 4q6 4 16 2m4-1 7-2m-31-6 4-2" fill="none" stroke-linecap="round" stroke="#f0be80" stroke-width="1.7"/>
        <circle cx="13" cy="-6" r="2" fill="#a06640"/></g>`;
      if (!id) return soil;
      const size=[.38,.54,.68,.79][stage];
      return soil+`<g transform="translate(${x} ${y+1}) rotate(${(i-1)*7}) scale(${size}) translate(-32 -58)">${picture(stage<2 ? 'sprout' : id)}</g>`;
    }).join('');
    return svg(plants,'0 0 130 62');
  }
  function bed(wet) {
    const dots=Array.from({length:38},(_,i)=>`<ellipse cx="${10+i*31%128}" cy="${12+i*47%44}" rx="${.5+i%3*.55}" ry="1" fill="${i%2?'#824c31':'#ffda95'}" opacity=".44"/>`).join('');
    return `<svg viewBox="0 0 150 84" preserveAspectRatio="none" aria-hidden="true"><g stroke="#94603b" stroke-width="1.1" stroke-linejoin="round">
      <path d="M1 12Q2 4 10 4L141 3q6 0 7 8l1 54-5 14L7 81 1 68Z" fill="#e8ad6e"/>
      <path d="M7 11L142 9l1 58L8 69Z" fill="${wet ? '#ac7956':'#d89c64'}"/>
      <path d="M8 19L9 11l132-1v11q-9-6-21-3L68 16q-10-4-27 0Z" fill="#925433" opacity=".46"/>
      <path d="M5 8l138-2M4 12l2 51m139-49 1 48" stroke="#f8d69c" fill="none"/>
      <g stroke="none">${dots}</g>
      <path d="M2 65q76 2 146-2l-2 15q-40 2-141 2Z" fill="#e6a060"/>
      <path d="M5 67q70 2 140-2M13 74l26-1m58-3 27-1" stroke="#ffdc96" fill="none"/>
      <path d="M16 71l13-1m-7 7 25-1m57-1 28-2" stroke="#b67345" stroke-width=".8"/>
      <circle cx="10" cy="72" r="1.9" fill="#8e6e4d"/><circle cx="139" cy="71" r="1.8" fill="#8e6e4d"/></g></svg>`;
  }
  const coop=svg('<image href="./coop.webp" width="60" height="60"/><g transform="translate(1 41) scale(.34)">'+picture('chicken')+'</g>');
  const api={icon,crop,bed,weather,portrait,can:icon('can'),coop,workshop:icon('mill'),svg};
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else root.FarmArt=api;
})(typeof window!=='undefined' ? window : globalThis);
