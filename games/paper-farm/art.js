(function (root) {
  'use strict';
  const shapes = {
    sprout: '<path d="M31 55Q34 37 30 23" stroke="#46512d" stroke-width="3.6"/><path d="M31 35C13 36 7 21 10 15Q33 12 31 35Z" fill="#bed971" stroke="#515f32"/><path d="M32 29C31 12 46 7 55 12Q54 31 32 29Z" fill="#87b353" stroke="#485d2e"/><path d="M15 20l14 12m5-6 15-11" stroke="#f2edac" stroke-width="1.7"/>',
    wheat: '<path d="M27 56 39 12m-5 39-2-37" fill="none"/><g fill="#e8b545"><path d="M37 23c-9-1-12-7-10-12 8 2 11 5 10 12Zm-3 11c-9 0-13-6-12-11 8 0 12 4 12 11Zm-3 10c-9 0-13-5-12-10 8 0 13 4 12 10Zm7-21c10-1 15-6 14-12-8 1-13 5-14 12Zm-3 11c10 0 15-5 14-11-7 1-12 5-14 11Zm-3 10c10 1 15-4 15-9-8 0-13 3-15 9Z"/></g><path d="M20 57q13-5 24 0" fill="none"/>',
    carrot: '<path d="M28 24Q10 20 14 8Q24 8 29 21Q23 5 33 3Q38 9 33 20Q42 5 50 9Q48 21 33 25Z" fill="#8aaa50"/><path d="M19 25Q29 16 43 25Q48 35 22 59Q11 33 19 25Z" fill="#ee9943" stroke="#9f5f32"/><path d="M18 31l10 3m-9 6 6 2m9-14 7 2m-10 9 6 1" stroke="#aa662c"/><path d="M21 28l5-3" stroke="#ffeab7" stroke-width="2"/>',
    berry: '<path d="M14 28q19-12 37 0 1 16-20 30-18-12-17-30Z" fill="#db7361"/><path d="m17 25 7-7 7 4 7-6 8 9-13 4Z" fill="#9baa7c"/><path d="m32 21 2-12" fill="none"/><g stroke="#eed7b6" stroke-width="2"><path d="m23 35 1 2m12-3 1 2m-7 7 1 2m12-3 1 2m-11 6 1 2"/></g>',
    chicken: '<path d="m17 32-9-7 3 19" fill="#ded7ba"/><path d="M17 26c-5 4-9 16 0 23 8 8 28 6 32-5 3-10-3-14-7-17l-1-10-9-1-2 11Z" fill="#fffbea"/><path d="M31 17q-6-8 0-8l4 3q2-9 6-4l-1 9" fill="#c38e80"/><path d="m42 22 10 4-10 4" fill="#d6b375"/><circle cx="37" cy="21" r="1.7" fill="#424c40" stroke="none"/><path d="M21 33q-1 14 13 9m-11 9-1 8-5 1m20-10 2 8 5 1" fill="none"/>',
    cow: '<path d="m11 22-5-9 10 3m30 6 12-9-4 14" fill="#d0baa0"/><path d="M14 17q16-8 34 1l-1 27q-15 16-32 0Z" fill="#faf7e7"/><path d="M16 17q16-2 12 13l-12 6m23-19q-8 14 8 15" fill="#9caa91"/><ellipse cx="31" cy="44" rx="17" ry="10" fill="#ddbeb0"/><circle cx="22" cy="32" r="2" fill="#424c40"/><circle cx="42" cy="32" r="2" fill="#424c40"/><path d="m24 44 0 2m14-2 0 2M20 14 17 6m25 8 3-8" fill="none"/>',
    egg: '<path d="M16 40C16 25 26 10 33 10s16 16 16 30c0 18-32 19-33 0Z" fill="#f5e7c5"/><path d="M22 34q0-10 6-14" stroke="#fffdf3" fill="none" stroke-width="3"/>',
    milk: '<path d="M24 7h16v13l7 10v25H17V30l7-10Z" fill="#e1e7db"/><path d="M24 7h16v7H24Z" fill="#a1b5b2"/><path d="M18 32h28v17H18Z" fill="#fdf9eb"/><path d="M31 35q-11 12 0 12t0-12Z" fill="#becfcd"/>',
    flour: '<path d="m21 10 22 1-4 9q14 24 8 34H16Q12 36 25 21Z" fill="#e6dab9"/><path d="m22 20 19 1m-17 3 16 1" fill="none"/><path d="m29 46 5-17m-3 14-7-7m8 1 7-5" fill="none" stroke="#a59262"/>',
    bread: '<path d="M10 42q-5-23 10-24 8-12 19-4 18-2 17 21-1 17-22 18-21 3-24-11Z" fill="#d8b37c"/><path d="M20 23q6 2 8 10m2-16q7 3 9 13m3-10q6 3 6 10M14 44q17 8 37-5" fill="none" stroke="#a78b5b"/>',
    jam: '<path d="M19 19h27l3 9v25q-17 7-32 0V28Z" fill="#cfa09a"/><path d="M18 11h29v11H18Z" fill="#aab995"/><path d="M18 32h30v16H18Z" fill="#f6ebd5"/><path d="M28 37q5-5 9 0 0 5-5 8-5-4-4-8Z" fill="#c88d85"/><path d="m23 12 0 8m7-8v8m7-8v8m6-8v8" stroke="#eff0dc"/>',
    mill: '<path d="m20 55 5-32 14-1 7 33Z" fill="#ddd3b6"/><path d="m20 24 11-12 14 12Z" fill="#a7b38d"/><path d="M32 54V43h7v11" fill="#aeb49a"/><path d="m31 28-15-15-5 6 20 9 15-16-6-5-9 21 17 14 5-7-22-7-12 18 6 4Z" fill="#f1e9d5"/>',
    oven: '<path d="M12 56V30q20-31 41 0v26Z" fill="#d8baa5"/><path d="M20 55V36q13-18 25 0v19Z" fill="#8e957e"/><path d="M24 48q1-11 7-9 4-8 10 6v4Z" fill="#e4c78c"/><path d="M13 28h39M13 36h7m25 0h7M12 46h8m25 0h8M29 17v8m10-6v6" fill="none"/>',
    kettle: '<path d="M17 29h34l-5 24H22Z" fill="#b4c2b4"/><path d="M23 28q-1-12 12-12t11 12m-14-14V8m-8 49h21m-33-24q-10 1-3 10h10m32-10q10 1 3 10h-6" fill="none"/><path d="m24 36 18 0" stroke="#e5ebdd"/>',
    basket: '<path d="m9 28 7 26h34l7-26Z" fill="#d8c7a0"/><path d="M20 29q0-28 13-24 12 2 12 24M12 37h42M15 46h37m-31-17 4 25m8-25v25m12-25-4 25" fill="none"/>',
    water: '<path d="M33 6C27 21 14 29 17 42c3 18 30 18 32 0C51 28 39 20 33 6Z" fill="#67b4ce" stroke="#467b91" stroke-width="2.4"/><path d="M24 37q-4 10 7 12" fill="none" stroke="#f6faf0" stroke-width="3"/>'
  };
  const svg = (content, view = '0 0 64 64') => `<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#66715b" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`;
  const icon = id => svg(shapes[id] || shapes.sprout);
  // Three planting holes match the yield. Keep watering symbols out of the leaves.
  function crop(id, ready) {
    const plants = [24, 65, 106].map((x, i) => {
      const y = i === 1 ? 48 : 54;
      const hole = `<ellipse cx="${x}" cy="${y}" rx="14" ry="4.8" fill="#76482e" opacity=".48" stroke="none"/>
        <path d="M${x-13} ${y+2}q10 6 24 1" stroke="#f7cc8e" stroke-width="1.8"/>`;
      if (!id) return hole;
      const size = ready ? .93 : .78;
      return hole + `<g transform="translate(${x} ${y}) rotate(${(i-1)*9}) scale(${size}) translate(-32 -55)" stroke-width="2.2">
        ${shapes[ready ? id : 'sprout']}</g>`;
    }).join('');
    return svg(plants, '0 -6 130 70');
  }
  const can = svg(`<path d="M10 30C-3 18-3 49 14 46M13 24C8 1 44 0 40 24" stroke-width="4"/>
    <path d="M36 36L54 21l5 6-20 23" fill="#a6b66a"/>
    <path d="M9 24q15-4 31 0v29q-14 6-30 0Z" fill="#aabe75"/>
    <path d="M10 29q15 4 30 0M10 49q12 4 30 0M16 34v11" stroke="#fff6ca" stroke-width="2.5"/>
    <path d="M51 20q3 7 10 10l1-5-7-8Z" fill="#e3ca79"/>
    <path d="M55 35l2 5m5-7 3 5" stroke="#5687a6" stroke-width="3"/>`,'-5 0 74 64');

  const tree = (x,y,s=1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 3q-6 23-1 48m-1-19-12-13" fill="none" stroke="#8b9177"/><path d="M-19 17C-45-3-19-40 4-26c23-12 40 21 20 36-5 21-27 25-43 7Z" fill="#d5dfc4" stroke="#9faa8a"/><path d="M-24 2q-8-16 9-22m8 41q20 7 28-7" fill="none" stroke="#9bac86"/><path d="m-18 5 5-4m-1 12 6-5m10-28 5-2m6 30 5-3m-25 13 4-4" stroke="#9eaf88" stroke-width="1" opacity=".7"/></g>`;
  const landscape = svg(`<path d="M0 164Q145 78 271 139T549 114T800 140V540H0Z" fill="#e9eddc" stroke="none"/><path d="M0 142Q150 62 291 128T557 109T800 129" stroke="#c0cbb0"/><path d="M0 170Q129 104 247 152T504 137T800 160" stroke="#d1d9c3"/><g class="cloud" stroke="#c9d2bf" fill="#fffef6"><path d="M86 69q-9-16 8-19 2-19 21-15 16-5 23 11 18-1 19 17-32 8-71 6Z"/><path d="M440 51q-8-13 8-15 2-17 16-12 17-9 24 10 15 0 15 13-30 9-63 4Z"/></g><circle cx="667" cy="60" r="26" fill="#e9d9a6" stroke="#c7b887"/><path d="m667 20-1-8m34 19 5-7m-73 8-6-6m80 35h10m-49 38v10" stroke="#c7b887"/><g class="bird" stroke="#8d9b80"><path d="m290 61 9-5 10 6m23 11 6-4 8 4"/></g><path d="M558 132q-45 114 2 192t-10 216" stroke="#e5dfc7" stroke-width="55"/><path d="M558 132q-45 114 2 192t-10 216" stroke="#baa98a" stroke-dasharray="2 9" stroke-width="1"/><g stroke="#a59c80" stroke-width="1" opacity=".55"><path d="M535 165q14 65-10 110t19 85m34-200q-21 68-7 99m-34 152q9 31 0 71m18-207-7 6m5 7-7 4m20 46-5 8m-1-5-5 7m17-114-5 9m13 134-7 6m4 0-3 7"/></g>${tree(33,202,1.3)}${tree(91,131,.8)}${tree(758,211,1.05)}${tree(778,421,1.1)}<g stroke="#a7af91" fill="#f9f7e9"><path d="M92 126v38m44-50v38m45-46v37m46-38v36m47-32v35M87 142q90-34 193-18m-193 31q88-30 193-18"/><path d="M73 469v33m45-28v32m46-28v32m46-29v30m46-27v30m44-28v30m44-30v30M70 484l283 17M70 494l283 17"/></g><path d="M650 479c25-35 101-28 112 6 7 23-88 36-112-6Z" fill="#cbded5" stroke="#a9c0b1"/><path d="M668 483q26 7 58-3m-33 14 23-1" stroke="#f8faf0"/><g stroke="#a3b18c"><path d="m48 371 3-12 4 12m399-181 3-9 4 10m-19 289 3-10 3 9m278-67 3-12 4 11M27 524l4-10 5 10m593-14 3-9 4 10"/></g><g fill="#e7d3a1" stroke="#c4ba8c"><circle cx="67" cy="415" r="4"/><circle cx="422" cy="506" r="4"/><circle cx="717" cy="155" r="3"/></g>`, '0 0 800 540').replace('<svg ', '<svg preserveAspectRatio="none" ');
  const coop = svg('<ellipse cx="76" cy="123" rx="62" ry="9" fill="#d4ddc6" stroke="none"/><path d="M27 57h89v58H27Z" fill="#e5d7b8"/><path d="m14 59 55-39 60 37-7 9-53-32-48 32Z" fill="#bf7852"/><path d="m27 70 88 0m-88 11h88M41 115V75h30v40"/><path d="M32 87q4-1 10 0m32 16 16-1m-8 4 13-1m6-19 10-1M48 86v21m11-23v16m-37-45 20-14m-12 15 20-13m51 8 13 8" stroke="#987b61" stroke-width=".9" opacity=".7"/><path d="M45 79h21v36H45Z" fill="#9b9f80"/><path d="M84 72h21v20H84Z" fill="#c9d6bf"/><path d="M94 72v20m-10-10h21"/><path d="M27 110h44l9 12H34Z" fill="#e3cfaa"/><g transform="translate(87 83) scale(.65)">'+shapes.chicken+'</g><g transform="translate(0 95) scale(.45)">'+shapes.chicken+'</g><path d="M19 125v-17m-11 8 20-1m83 11v-22m-11 9h32m-2-10v24" stroke="#b2ad8d"/>','0 0 150 145');
  const workshop = svg('<ellipse cx="78" cy="127" rx="60" ry="8" fill="#d4ddc6" stroke="none"/><path d="M37 126 46 51h47l13 75Z" fill="#e6ddc5"/><path d="m36 52 33-35 35 36Z" fill="#91a967"/><path d="M60 126v-22q11-11 21 0v22" fill="#a1ac91"/><path d="M52 83h12v13H52m21-13h12v13H73" fill="#d2ddc9"/><g class="mill-blades"><path d="m70 50-6-43h13l-7 43 43-7v13l-43-6 7 43H64l6-43-43 7V44Z" fill="#f8f2df"/><path d="M70 11v78M31 50h78"/><circle cx="70" cy="50" r="5" fill="#b0b79d"/></g><path d="M99 124v-23h28v23Z" fill="#d0bc97"/><path d="m99 101 14 8 14-8m-14 8v15"/>','0 0 150 145');
  const api = { icon, crop, can, landscape, coop, workshop, svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FarmArt = api;
})(typeof window !== 'undefined' ? window : globalThis);
