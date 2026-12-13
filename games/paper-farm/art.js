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
    return `<svg style="width:64px;height:64px" viewBox="${slot % 4} ${Math.floor(slot / 4)} 1 1" overflow="hidden"><image href="./produce.webp" width="4" height="4"/></svg>`;
  }
  function icon(id) {
    if (id === 'water') return svg('<path d="M33 6C27 21 14 29 17 42c3 18 30 18 32 0C51 28 39 20 33 6Z" fill="#67b4ce" stroke="#467b91" stroke-width="2.4"/><path d="M24 37q-4 10 7 12" fill="none" stroke="#f6faf0" stroke-width="3"/>');
    return svg(picture(id));
  }
  function crop(id, ready) {
    const plants = [22, 65, 108].map((x, i) => {
      const y = i === 1 ? 48 : 54;
      const hole = `<ellipse cx="${x}" cy="${y}" rx="14" ry="4.8" fill="#673e29" opacity=".52"/>
        <path d="M${x-13} ${y+2}q10 6 24 1" fill="none" stroke="#f7cc8e" stroke-width="1.8"/>`;
      if (!id) return hole;
      const size = ready ? .73 : .57;
      return hole + `<g transform="translate(${x} ${y}) rotate(${(i-1)*7}) scale(${size}) translate(-32 ${ready ? -58 : -53})">
        ${picture(ready ? id : 'sprout')}</g>`;
    }).join('');
    return svg(plants, '0 0 130 62');
  }
  const coop = svg('<image href="./coop.webp" width="60" height="60"/><g transform="translate(1 41) scale(.34)">' + picture('chicken') + '</g>');
  const api = { icon, crop, can: icon('can'), coop, workshop: icon('mill'), svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FarmArt = api;
})(typeof window !== 'undefined' ? window : globalThis);
