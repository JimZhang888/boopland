(function (root) {
  'use strict';
  const colors = ['#ece3cf', '#e8c49f', '#bdcbd0', '#c9b8a6', '#c3cfb2', '#b1c6cf', '#e8d7b6', '#cbbfd0', '#d4b895', '#e9dfbb'];
  const ink = '#626452';
  const spriteRadius = 187;
  const atlas = new Image();
  const coats = [];
  let loaded = false;
  const ready = new Promise(resolve => {
    atlas.onload = () => {
      for (let level = 0; level < colors.length; level++) coats.push(roundCoat(level));
      loaded = true; resolve(true);
    };
    atlas.onerror = () => resolve(false);
  });
  atlas.src = new URL('assets/paper-kittens-v2.webp?art=1743c88b4c3c', document.currentScript.src).href;

  // Fit the printed fur to the physics disc once, retaining the small pencil
  // tufts between sample points. All drawing works for file:// images too.
  function roundCoat(level) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 384;
    const brush = sprite.getContext('2d');
    const radius = spriteRadius, center = sprite.width / 2;
    const cellWidth = atlas.naturalWidth / 5, cellHeight = atlas.naturalHeight / 2;
    const originX = Math.round((level % 5) * cellWidth);
    const originY = Math.round(Math.floor(level / 5) * cellHeight);
    const bounds = [[19,386],[19,383],[17,385],[17,384],[16,381],
      [21,385],[16,384],[14,384],[12,386],[16,381]][level];
    // Upper and lower pencil edges in the source cells, sampled left to right.
    const top = [220,169,86,68,72,78,84,79,66,57,51,55,62,72,66,56,49,57,103,159,212];
    if (level === 9) top.splice(7, 6, 47, 48, 33, 40, 40, 66);
    const bottom = [247,284,313,334,346,355,359,364,367,367,361,361,361,366,364,356,344,331,307,275,215];
    const edge = (samples, i, t) => samples[i] + (samples[i + 1] - samples[i]) * t;
    brush.beginPath(); brush.arc(center, center, radius * 1.018, 0, Math.PI * 2); brush.clip();
    for (let x = center - radius; x < center + radius; x++) {
      const u = (x + .5 - center) / radius, fraction = (u + 1) / 2;
      const sample = fraction * (top.length - 1), i = Math.floor(sample);
      const upper = edge(top, i, sample - i), lower = edge(bottom, i, sample - i);
      const halfHeight = radius * Math.sqrt(1 - u * u);
      const scaleY = 2 * halfHeight / (lower - upper);
      const sourceWidth = (bounds[1] - bounds[0]) / (2 * radius);
      const sourceX = originX + bounds[0] + fraction * (bounds[1] - bounds[0]);
      brush.drawImage(atlas, sourceX - sourceWidth / 2, originY, sourceWidth, Math.floor(cellHeight),
        x, center - halfHeight - upper * scaleY, 1, Math.floor(cellHeight) * scaleY);
    }
    return sprite;
  }

  function path(ctx, points, close = false) {
    ctx.beginPath();
    points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
    if (close) ctx.closePath();
    ctx.stroke();
  }

  // Local vector fallback keeps the game playable while the atlas loads or if it is unavailable.
  function pencilCat(ctx, x, y, r, level, angle, opacity, showLevel) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(r, r);
    ctx.globalAlpha *= opacity; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = colors[level]; ctx.strokeStyle = ink; ctx.lineWidth = .033;
    ctx.beginPath();
    ctx.arc(0, 0, .985, 0, Math.PI * 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // A second, incomplete outline and fixed hatch marks give the drawing a pencil edge.
    ctx.globalAlpha *= .3; ctx.lineWidth = .014;
    ctx.beginPath(); ctx.moveTo(-.88, .1); ctx.bezierCurveTo(-.91, .61, -.44, 1.01, .03, .95); ctx.stroke();
    ctx.globalAlpha /= .3;
    ctx.fillStyle = '#ceaaa080';
    for (const sign of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sign * .49, -.61); ctx.lineTo(sign * .65, -.82); ctx.lineTo(sign * .71, -.5); ctx.closePath(); ctx.fill();
    }
    // Each growth stage has a distinct coat, as well as a visible level number.
    if ([1, 3, 8].includes(level)) {
      ctx.strokeStyle = level === 3 ? '#937f69' : '#b38f69'; ctx.lineWidth = .07;
      path(ctx, [[-.18,-.62],[-.13,-.39]]); path(ctx, [[0,-.68],[.01,-.43]]); path(ctx, [[.19,-.62],[.15,-.39]]);
      for (const s of [-1,1]) { path(ctx, [[s*.81,.05],[s*.64,.11]]); path(ctx, [[s*.82,.22],[s*.65,.24]]); }
    }
    if ([2, 5, 6, 7].includes(level)) {
      ctx.fillStyle = level === 6 ? '#c79e7d' : '#8c9fa55c';
      ctx.beginPath(); ctx.ellipse(-.42, -.3, .29, .3, -.4, 0, Math.PI * 2); ctx.fill();
      if (level === 6) { ctx.fillStyle = '#929584'; ctx.beginPath(); ctx.ellipse(.54,.25,.25,.32,.45,0,Math.PI*2); ctx.fill(); }
    }
    if ([0, 3, 4, 8, 9].includes(level)) {
      ctx.fillStyle = '#fffdf35c'; ctx.beginPath(); ctx.ellipse(0,.52,.47,.31,0,0,Math.PI*2); ctx.fill();
    }
    ctx.strokeStyle = '#515449'; ctx.lineWidth = .045;
    if (level === 4 || level === 7 || level === 9) {
      for (const s of [-1,1]) { ctx.beginPath(); ctx.arc(s*.29,-.02,.105,Math.PI*1.13,Math.PI*1.87); ctx.stroke(); }
    } else {
      ctx.fillStyle = '#515449';
      for (const s of [-1,1]) { ctx.beginPath(); ctx.ellipse(s*.29,-.04,.042,.073,0,0,Math.PI*2); ctx.fill(); }
    }
    ctx.fillStyle = '#aa8477'; ctx.beginPath(); ctx.moveTo(-.06,.12); ctx.lineTo(.06,.12); ctx.lineTo(0,.18); ctx.closePath(); ctx.fill();
    ctx.lineWidth = .025;
    ctx.beginPath(); ctx.moveTo(0,.18); ctx.quadraticCurveTo(-.01,.31,-.14,.25); ctx.moveTo(0,.18); ctx.quadraticCurveTo(.02,.31,.14,.25); ctx.stroke();
    ctx.fillStyle = '#d3a39b55';
    for (const s of [-1,1]) {
      ctx.beginPath(); ctx.ellipse(s*.46,.17,.12,.067,0,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#7c7c695c'; ctx.lineWidth = .018;
      path(ctx, [[s*.61,.12],[s*.88,.08]]); path(ctx, [[s*.62,.22],[s*.85,.28]]);
    }
    ctx.fillStyle = '#5b604f'; ctx.font = '500 .20px "Segoe UI", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (showLevel) ctx.fillText(String(level + 1), 0, .63);
    if (level === 9) {
      ctx.translate(0,.19); ctx.fillStyle = '#c5ab6d'; ctx.strokeStyle = '#8b7d58'; ctx.lineWidth = .025;
      ctx.beginPath(); ctx.moveTo(-.28,-.72); ctx.lineTo(-.35,-1.01); ctx.lineTo(-.11,-.9); ctx.lineTo(0,-1.13); ctx.lineTo(.13,-.9); ctx.lineTo(.35,-1.01); ctx.lineTo(.28,-.72); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function cat(ctx, x, y, r, level, angle = 0, opacity = 1, showLevel = true) {
    if (!loaded) return pencilCat(ctx, x, y, r, level, angle, opacity, showLevel);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(angle); ctx.scale(r, r);
    ctx.globalAlpha *= opacity;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const extent = coats[level].width / (2 * spriteRadius);
    ctx.drawImage(coats[level], -extent, -extent, extent * 2, extent * 2);
    if (showLevel) {
      // A small paper tag keeps levels legible without covering the face or recoloring the fur.
      ctx.fillStyle = '#fffef7'; ctx.strokeStyle = '#b6bca9'; ctx.lineWidth = .018;
      ctx.beginPath(); ctx.arc(.45, .59, .21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink; ctx.font = '600 .29px "Segoe UI", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(level + 1), .45, .605);
    }
    ctx.restore();
  }

  root.CatMergeArt = { cat, colors, ready, get loaded() { return loaded; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
