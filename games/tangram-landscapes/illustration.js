/* Ink details for the actual arrangement, in small triangle units. */
const TangramArt=(()=>{
  const bird=`<g stroke="#624f43" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.12">
    <path d="M14 28l-9 6 3-5-6 .6 9-7" fill="#687f80"/>
    <path d="M19 31l-1 5-3 1m11-6 1 5 3 1" fill="none"/>
    <path d="M36 14c5 12-3 20-15 19Q9 32 9 22L11 13Q18 3 36 14" fill="#fff7dd"/>
    <path d="M9 21Q12 12 24 18l-1 6Q14 31 5 26z" fill="#779193"/>
    <path d="M9 25q3 1 6-2m-2 4 4-2m-2-4 4-1" fill="none" stroke="#c6d0b1"/>
    <path d="M16 19Q9 20 4 15l5 7-5 2q8 1 14-3M14 15q11 6 21 2l.4 3q-11 5-22-1z" fill="#da8054"/>
    <g class="head">
      <path d="M33 11l9 4-8 2" fill="#eaae51"/>
      <path d="M14 15Q14 7 20 6L16 2q5 0 8 3l-1-4q4 1 5 4c9 1 11 12 5 14q-14 3-19-4z" fill="#839b99"/>
      <path d="M15 15q5-1 9-5c9-5 12 3 11 6-1 5-14 5-20-1" stroke="none" fill="#fff8df"/>
      <ellipse cx="25" cy="16" rx="3" ry="1.5" fill="#edb293" stroke="none"/>
      <g class="eye"><circle cx="29.8" cy="12.8" r="1.85" fill="#4c423d" stroke="none"/><circle cx="30.4" cy="12.2" r=".6" fill="white" stroke="none"/></g>
    </g></g>`;
  const ink=d=>`<path d="${d}" fill="none" stroke="#615143" stroke-width=".032" stroke-linecap="round" stroke-linejoin="round"/>`;
  const eye=(x,y)=>`<g transform="translate(${x} ${y})"><circle r=".082" fill="#433d36"/><circle r=".024" cx=".021" cy="-.03" fill="white"/><ellipse cx="-.1" cy=".14" rx=".105" ry=".047" fill="#c87d65"/></g>`;
  const windowPane=(x,y)=>`<g transform="translate(${x} ${y})"><path fill="#ffe4a2" d="M0 0h.44v.52H0z"/>${ink('M0 0h.44v.52H0zM0 .22h.44M.22 0v.52')}</g>`;
  const marks={
    mount:ink('M2.97 .08l-.49 .81.36-.18-.23 .54m1.52 .11.52 .86-.36-.22.05 .32M1.2 2.76l.44-.56-.05 .3'),
    boat:ink('M2.04 -2.16v2.2m.02-2.17.59.19-.58.2m.87 1.75v-2.14M.41 .24h4.17'),
    pine:ink('M0 -2.64V.86M0-.73l-.72-.98M0-.38l.85-.79M0-.12l-.67-.34'),
    bridge:ink('M2.14 .19h2.9l.7.68M2.5 .02v.37m.7-.37v.37m.7-.37v.37m.7-.37v.37'),
    fish:eye(2.26,-2.53)+ink('M1.77 -1.84q.62.05.86-.55M.96-1.54q.47.27.46-.21m-.73.48q.42.32.44-.16'),
    pavilion:windowPane(.42,.22)+windowPane(2.13,.22)+ink('M-.1-.17H3M.25-.38h2.53M1.5-2.21v.22'),
    rabbit:eye(3.3,-.62)+ink('M3.53-.31q.11.16.24.02M1.94-2.4l.47 .52'),
    crane:eye(2.2,-1.78)+ink('M-1.78-1.55l.06 1.16m.45-.68.09.73'),
    cat:eye(-.32,.24)+eye(.32,.24)+ink('M-.15 .53q.04.15.15 0 .09.15.18 0M-.44 .43l-.46-.07m.45.19L-.84.6M.44.43.9.36M.45.55.84.6M-.48 1.23q.51.26.96 0'),
    cottage:windowPane(-.73,.14)+windowPane(.28,.14)+ink('M-1.7-.15H1.7M.83-2.55q.29-.14.12-.48'),
    butterfly:ink('M-.19.15Q-.22-.69-.51-.91M.19.15Q.22-.69.51-.91M-2.16-.34l.06-.76.58.78zM2.16-.34l-.06-.76-.58.78z'),
    lantern:ink('M1-1.42v.42M0 .21h2M0 1.79h2M.6.21q-.57.8 0 1.58M1.4.21q.57.8 0 1.58M1 .21v1.58'),
    hound:eye(2.64,-.55)+ink('M2.68-.22q.19.12.31-.05M2.05-.88l.28.53-.26.19'),
    swan:eye(3.15,-1.68)+ink('M.79-.29Q.38-.31.03-.93m.53.21-.2-.37'),
    lotus:ink('M0 .89Q-.96.72-1.52-.23M0 .89Q.96.72 1.52-.23M0-.74v.62'),
    mill:windowPane(-.68,1.24)+ink('M0-.21a.21.21 0 1 1 0 .42 .21.21 0 1 1 0-.42'),
    pagoda:windowPane(-.22,-1.76)+windowPane(-.22,1.21)+ink('M0-3.38v.38M-1.62.8h3.24'),
    hiker:eye(.22,-1.61)+ink('M-.62-1.81h1.43M-1.6-.79l-.63 3.21M-.7-1.14l.49.63'),
    whale:eye(2.44,1)+ink('M2.34 1.33q.24.14.46-.12M.66 0q-.02-.68-.42-.66M.7-.11q.15-.68.52-.68'),
    leaf:ink('M-1.21 1.25 1.41-1.37M-.25.28l.97-.05m-.98.03.09-1'),
    teapot:ink('M.08.16h1.84M.08 1.84h1.84M.62.95q.19-.24.41-.04t.44-.01'),
    key:ink('M1.4 0a.37.37 0 1 1 0 .74 .37.37 0 1 1 0-.74'),
    kite:ink('M.68-.68-1.38 1.37M-1.21-.18.23 1.25'),
    seal:ink('M-1.22 1.68v.92h.74v-1.2m0 1.2h.73v-.92')
  };
  function finish(s,tiles,colors,inks,path){
    const {l,t,w,h}=s.bounds, scale=Math.min(220/w,122/h), x=180-(l+w/2)*scale,y=88-(t+h/2)*scale;
    const water=['mount','boat','fish','bridge','pavilion','crane','swan','lotus','whale'].includes(s.key);
    const night=['rabbit','cat','lantern','pagoda','teapot'].includes(s.key);
    const weather=water?
      '<g class="ripples" fill="none" stroke="#618e87" opacity=".7" stroke-linecap="round"><path d="M107 161q21-1 34 .2m-27 5h11m77-6q28-1 50 0m-25 6h15M73 139l14-1"/></g>':
      night?
      '<g class="lights" fill="#fff6be"><path d="m74 37 2 5 5 1-5 1-2 6-1-6-5-1 5-1zM251 102l1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/><circle cx="139" cy="19" r="2"/><circle cx="223" cy="36" r="1.7"/><circle cx="310" cy="88" r="2.3"/></g>':
      '<g class="leaves" fill="#c37847" stroke="#ac643b" stroke-width=".65"><path d="M66 63q3 9 13 6-4-9-13-6m221 21q-13 2-14 10 9 1 14-10M110 22q4 11 11 8-2-7-11-8"/><path d="M299 101q-3 8-10 8 3-7 10-8" fill="#afbb73"/></g>';
    const art=tiles.map((p,i)=>`<g><path d="${path(p)}" fill="${colors[i]}" stroke="${inks[i]}" stroke-width=".038" stroke-linejoin="round"/><path d="${path(p)}" fill="url(#blockWood)" opacity=".22"/></g>`).join('');
    return `<svg viewBox="0 0 360 184" class="win-art" aria-hidden="true">
      <rect width="360" height="184" fill="${night?'#abc0ba':water?'#f6edcf':'#f7e7cc'}"/>
      ${water?'<image href="riverscape.svg" y="20" width="360" height="180" opacity=".8"/>':''}
      <circle cx="285" cy="40" r="21" fill="${night?'#fff4c4':'#dc9166'}" opacity=".85"/>
      <g class="wind" stroke="#fffbea" stroke-width="2" fill="none" stroke-linecap="round"><path d="M241 51q38-2 79 0m-67 5h37M50 34q19-3 58 0m-62 4h24"/></g>
      ${weather}
      <ellipse cx="180" cy="152" rx="${scale*w*.52}" ry="5" fill="#675535" opacity=".14"/>
      <g transform="translate(${x} ${y}) scale(${scale})"><g class="figure">${art}${marks[s.key]||''}</g></g>
      <g class="visitor"><g transform="translate(13 119) scale(1.12)">${bird}</g></g>
      <path d="M18 161q43-2 97 0m-68 4h32m184-4q42-3 73 0m-37 5h13" stroke="#7e8b75" fill="none"/>
      <rect width="360" height="184" fill="url(#fibers)"/>
    </svg>`;
  }
  return {bird,finish};
})();
