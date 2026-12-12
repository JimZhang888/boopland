/* Flat pencil-and-wash surfaces for the live mechanisms and field drawings. */
(function (root) {
  'use strict';
  let serial = 0;
  const backdrop=typeof module==='object'&&module.exports?require('./backdrop.js'):root.ClockworkBackdrop;

  function defs(prefix) {
    return `<defs>
      <pattern id="${prefix}tooth" width="31" height="27" patternUnits="userSpaceOnUse">
        <path d="m2 8 1.3-.5m13 11 2-.8m3-12 1-.4M7 24l1-.4" fill="none" stroke="#695943" stroke-width=".65" opacity=".16"/>
        <path d="m8 14 3-1m13 12 4-2m-15-18 4-1" fill="none" stroke="#fff8e4" stroke-width=".75" opacity=".16"/>
      </pattern>
      <filter id="${prefix}pencil" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".085" numOctaves="3" result="fiber"/>
        <feDisplacementMap in="SourceGraphic" in2="fiber" scale="2.3" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="${prefix}ground-soft" x="-25%" y="-80%" width="150%" height="260%"><feGaussianBlur stdDeviation="1.4"/></filter>
    </defs>`;
  }

  function cut(markup, prefix) {
    return markup.replace(/<(path|rect|circle|ellipse|polygon)\b([^<>]*?)\/>/g, (whole, tag, attrs) => {
      const color = attrs.match(/\sfill="(#[\da-f]{6})"/i);
      if (!color || /\sopacity=/.test(attrs)) return whole;
      const small = Number(attrs.match(/\sr="([\d.]+)"/)?.[1] || Infinity) < 5;
      if (small) return whole;
      const outline = /\sstroke=/.test(attrs) || /\sstroke-width=/.test(attrs) ? '' : ' stroke="#785938" stroke-width="2.3"';
      const grain = attrs.replace(color[0], ` fill="url(#${prefix}tooth)"`).replace(/\s(?:stroke(?:-[\w-]+)?|filter)="[^"]*"/g, '');
      return `<g class="paper-cut"><${tag}${attrs}${outline}/><${tag}${grain} stroke="none" pointer-events="none"/></g>`;
    });
  }

  function decorate(markup) {
    const prefix = `cut-${++serial}-`;
    return markup.replace(/(<svg\b[^>]*>)([\s\S]*)(<\/svg>)$/, (_, open, body, close) =>
      open + defs(prefix) + cut(body, prefix) + close);
  }

  function svg(markup, viewBox, classes = '') {
    return decorate(`<svg class="paper-illustration ${classes}" viewBox="${viewBox}" fill="none" stroke-width="1.5" aria-hidden="true">${markup}</svg>`);
  }

  function pipe(mask) {
    const ends = [[1,50,0], [2,100,50], [4,50,100], [8,0,50]];
    const route = ends.filter(([bit]) => mask & bit).map(([, x, y]) => `M50 50L${x} ${y}`).join(' ');
    return svg(`<path d="${route}" stroke="#3d644e" stroke-width="24"/><path d="${route}" stroke="#75ac85" stroke-width="18"/><path d="${route}" stroke="#d5ddbe" stroke-width="3" transform="translate(-1 -1)"/><circle cx="50" cy="50" r="8" fill="#f4b74b" stroke="#73664e"/><path d="m47 52 6-4" stroke="#786f56" stroke-width="2"/>`, '0 0 100 100', 'paper-pipe');
  }

  const api = {backdrop, defs, cut, decorate, svg, pipe};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ClockworkPaper = api;
})(typeof window !== 'undefined' ? window : globalThis);
