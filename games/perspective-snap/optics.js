// Pinhole projection. One camera unit spans a 600 px print at unit depth.
(() => {
  'use strict';
  // Sprite, print width (at the reference focal length), fractional attachment
  // points on the subject and on the prop, acceptable registration error in px.
  const reels = [
    {
      hero: 'cat',
      x: 234,
      y: 340,
      h: 390,
      ref: 50,
      start: [57, -86, 49],
      shots: [
        ['sun', 221, 0.835, 0.218, 0.21, 0.5, 39, 39],
        ['candy', 151, 0.978, 0.478, 0.24, 0.9, 33, 28, 746, 64],
      ],
    },
    {
      hero: 'boy',
      x: 300,
      y: 303,
      h: 432,
      ref: 50,
      start: [-124, -92, 37],
      front: true,
      shots: [
        ['cloud', 216, 0.506, 0.546, 0.5, 0.5, 28, 17],
        ['candy', 69, 0.51, 0.469, 0.5, 0.5, 23, 22, -624, 41],
      ],
    },
    {
      hero: 'cup',
      x: 304,
      y: 389,
      h: 277,
      ref: 60,
      start: [126, -108, 38],
      shots: [
        ['moon', 193, 0.457, 0.306, 0.5, 0.91, 61, 54],
        ['house', 182, 0.455, 0.322, 0.5, 0.96, 50, 36, 580, 44],
      ],
    },
    {
      hero: 'bear',
      x: 245,
      y: 347,
      h: 348,
      ref: 42,
      start: [-112, -43, 61],
      shots: [
        ['house', 173, 0.89, 0.305, 0.52, 0.97, 39, 24],
        ['sun', 206, 0.89, 0.303, 0.5, 0.79, 45, 30, 590, 56],
      ],
    },
    {
      hero: 'pot',
      x: 242,
      y: 218,
      h: 260,
      ref: 54,
      start: [71, 76, 39],
      shots: [
        ['water', 244, 0.967, 0.648, 0.506, 0.023, 21, 19],
        ['cloud', 162, 0.965, 0.635, 0.11, 0.77, 30, 22, 740, 68],
      ],
    },
    {
      hero: 'post',
      x: 281,
      y: 386,
      h: 311,
      ref: 46,
      start: [-108, 53, 32],
      shots: [
        ['candy', 197, 0.656, 0.02, 0.5, 0.98, 28, 22],
        ['moon', 166, 0.658, 0.013, 0.43, 0.967, 37, 24, -760, 57],
      ],
    },
  ];
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const rect = (name, x, y, w) => {
    const h = (w * images[name].height) / images[name].width;
    return { name, x: x - w / 2, y: y - h / 2, w, h };
  };
  const mark = (r, u, v) => ({ x: r.x + r.w * u, y: r.y + r.h * v });
  const images = {},
    masks = {};
  function load(name, url) {
    const img = (images[name] = new Image());
    img.src = url;
    return img.decode().then(() => {
      const c = document.createElement('canvas');
      c.width = c.height = 72;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 72, 72);
      masks[name] = ctx.getImageData(0, 0, 72, 72).data;
    });
  }
  function lens(r, mm, alt) {
    // A short dolly accompanies the zoom. Counter-pan to keep the subject
    // in frame. The sailor sits behind the props, unlike the other subjects.
    const f = mm / r.ref,
      dz = 0.88 * (f - 1);
    const a = r.front ? 4 : 1,
      b = r.front ? (alt ? 1.18 : 1) : alt ? 5.6 : 4;
    const subject = (f * a) / (a + dz),
      prop = (f * b) / (b + dz);
    const speed = (f * (1 / (a + dz) - 1 / (b + dz))) / (1 / a - 1 / (r.front ? 1 : 4));
    return { subject, prop, speed };
  }
  function layout(cam) {
    const r = reels[cam.scene],
      img = images[r.hero];
    const { subject, speed } = lens(r, cam.mm, false);
    const x = r.x + cam.u - 0.057 * cam.x * speed,
      y = r.y + cam.v - 0.057 * cam.y * speed;
    const w = (r.h * img.width) / img.height;
    const hero = rect(r.hero, x, y, w * subject);
    const props = r.shots.map(([name, size, hx, hy, px, py, tx, ty, sx = 0, mm = r.ref], i) => {
      const goal = lens(r, mm, i),
        now = lens(r, cam.mm, i);
      const base = rect(name, 0, 0, size);
      // Reconstruct a fixed world offset from the authored connection points.
      const worldX = ((hx - 0.5) * w + (0.5 - px) * size) * goal.subject - goal.speed * sx;
      const worldY = ((hy - 0.5) * r.h + (0.5 - py) * base.h) * goal.subject;
      const ratio = now.prop / goal.prop,
        scale = ratio * goal.subject;
      const box = rect(
        name,
        x + worldX * ratio + cam.x * now.speed,
        y + worldY * ratio + cam.y * now.speed,
        size * scale
      );
      const to = mark(hero, hx, hy),
        from = mark(box, px, py);
      const dx = to.x - from.x,
        dy = to.y - from.y;
      const drift = Math.hypot(dx / (tx * subject), dy / (ty * subject));
      const sizeError = Math.abs(Math.log(scale / subject)) / 0.225;
      return { box, dx, dy, drift, sizeError, speed: now.speed, mm, id: cam.scene * 2 + i, to, from };
    });
    return { r, hero, props };
  }
  // Use alpha samples rather than bounding-box overlap. A gap between the
  // bear's ears and its paw and the opening of the cup are real negative space.
  function lip(u) {
    return 0.194 + 0.172 * Math.sqrt(Math.max(0, 1 - ((u - 0.468) / 0.36) ** 2));
  }
  function occludes(b, x, y) {
    const u = (x - b.x) / b.w,
      v = (y - b.y) / b.h;
    if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
    if (b.name === 'cup' && u > 0.108 && u < 0.828 && v < lip(u)) return false;
    return masks[b.name][4 * (Math.floor(u * 72) + 72 * Math.floor(v * 72)) + 3] > 140;
  }
  function visibility(b, front) {
    let total = 0,
      visible = 0;
    const mask = masks[b.name];
    for (let j = 1; j < 72; j += 3)
      for (let i = 1; i < 72; i += 3) {
        if (mask[4 * (j * 72 + i) + 3] < 144) continue;
        total++;
        const x = b.x + (b.w * (i + 0.5)) / 72,
          y = b.y + (b.h * (j + 0.5)) / 72;
        if (x > 0 && x < 600 && y > 0 && y < 600 && !front.some((o) => occludes(o, x, y))) visible++;
      }
    return visible / total;
  }
  function judge(view) {
    const { hero, props, r } = view;
    const front = r.front ? props.map((p) => p.box) : [];
    const heroVisible = visibility(hero, front);
    for (const [i, p] of props.entries()) {
      const blockers = r.front ? [] : [hero];
      if ((!r.front && i) || (r.front && !i)) blockers.push(props[1 - i].box);
      const visible = visibility(p.box, blockers);
      const crop = Math.max(0, (0.92 - heroVisible) / 0.15, (0.89 - visible) / 0.26);
      const error = Math.max(p.drift, p.sizeError, crop);
      p.crop = crop;
      p.quality = Math.round(clamp(100 - 19 * p.drift - 14 * p.sizeError - 12 * crop, 0, 100));
      p.stars = error > 1 ? 0 : p.quality >= 90 ? 3 : p.quality >= 77 ? 2 : 1;
      p.heat = p.stars ? 100 : Math.round(95 / (1 + 0.23 * p.drift + 0.22 * p.sizeError + 0.27 * crop));
    }
    return props;
  }
  function pin(view, x, y) {
    // Sample the same silhouettes and front-to-back order used for exposure.
    const layers = [view.hero, ...view.props.map(p => p.box)];
    if (view.r.front) layers.reverse();
    const b = layers.find(o => occludes(o, x, y));
    return b ? { name: b.name, u: (x - b.x) / b.w, v: (y - b.y) / b.h, x, y } : null;
  }
  function register(cam, lock) {
    const v = layout(cam);
    const b = [v.hero, ...v.props.map(p => p.box)].find(o => o.name === lock.name);
    if (!b) return false;
    const p = mark(b, lock.u, lock.v);
    const u = cam.u + (lock.x - p.x), d = cam.v + (lock.y - p.y);
    cam.u = u;
    cam.v = d;
    constrain(cam);
    return cam.u === u && cam.v === d;
  }
  function fresh(scene) {
    const [x, y, mm] = reels[scene].start;
    return { scene, x, y, mm, u: 0, v: 0 };
  }
  function constrain(cam) {
    cam.x = clamp(cam.x, -920, 920);
    cam.y = clamp(cam.y, -460, 460);
    cam.mm = clamp(Math.round(cam.mm), 26, 76);
    cam.u = clamp(cam.u, -275, 275);
    cam.v = clamp(cam.v, -275, 275);
    return cam;
  }
  window.SnapOptics = { reels, images, load, layout, judge, clamp, lip, pin, register, fresh, constrain };
})();
