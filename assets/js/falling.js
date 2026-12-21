/* global window, document, requestAnimationFrame, cancelAnimationFrame */
/**
 * LVLY — Falling leaves & blossoms
 * A quiet, site-wide drift of pale leaves and blossoms cut from the
 * "Monochrome Falling Leaves and Blossoms" sheet and packed into
 * assets/img/design/falling/leaves-atlas.webp. Each sprite is a rect on that atlas;
 * the atlas itself is tone-mapped to bone/silver so the dark ink reads on the
 * void background without touching the source artwork.
 *
 * The canvas sits above the page content but below the header, the chapter
 * menu, the lightbox, the grain and the page veil. It is decorative only
 * (aria-hidden, pointer-events: none), it is not loaded until the page has
 * finished loading, it pauses while the tab is hidden, and it stays off for
 * prefers-reduced-motion and in print.
 */
(function () {
  'use strict';

  const ATLAS_SRC = 'assets/img/design/falling/leaves-atlas.webp';
  const ATLAS_W = 1024;
  const ATLAS_H = 580;

  // Sprite rects [x, y, w, h] inside the atlas, in the order they were packed.
  const LEAVES = [
    [646, 2, 119, 120], [767, 2, 116, 120], [885, 2, 105, 120], [2, 136, 82, 120],
    [86, 136, 59, 120], [147, 136, 120, 110], [403, 136, 115, 109], [520, 136, 94, 107],
    [884, 136, 120, 105], [2, 258, 120, 105], [258, 258, 120, 103], [380, 258, 115, 99],
    [497, 258, 80, 92], [713, 258, 120, 89], [835, 258, 120, 87], [2, 365, 81, 86],
    [85, 365, 65, 84], [152, 365, 73, 82], [227, 365, 99, 79], [328, 365, 45, 79],
    [375, 365, 120, 78], [497, 365, 120, 77], [619, 365, 120, 76], [741, 365, 79, 75],
    [822, 365, 110, 73], [934, 365, 80, 71], [2, 453, 87, 70], [91, 453, 79, 70],
    [172, 453, 90, 69], [264, 453, 54, 69], [320, 453, 98, 67], [420, 453, 46, 67],
    [468, 453, 120, 66], [590, 453, 65, 63], [657, 453, 120, 62], [779, 453, 71, 62],
    [852, 453, 86, 61], [940, 453, 58, 57], [2, 525, 27, 50], [31, 525, 51, 49],
    [84, 525, 76, 46], [162, 525, 24, 46], [188, 525, 101, 45], [291, 525, 51, 45],
    [344, 525, 54, 44], [400, 525, 70, 37], [472, 525, 76, 36], [550, 525, 68, 36],
    [620, 525, 75, 33], [697, 525, 26, 22]
  ];
  const BLOSSOMS = [
    [2, 2, 130, 132], [134, 2, 121, 132], [257, 2, 119, 132], [378, 2, 132, 123],
    [512, 2, 132, 121], [269, 136, 132, 109], [616, 136, 132, 106], [750, 136, 132, 105],
    [124, 258, 132, 104], [579, 258, 132, 89]
  ];

  const TAU = Math.PI * 2;
  const MARGIN = 80; // how far past the viewport edges a leaf may drift before wrapping
  const BLOSSOM_SHARE = 0.24;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lightMedia = window.matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse)');

  let light = false;
  let lastPaint = 0;
  let canvas = null;
  let ctx = null;
  let image = null;
  let loaded = false;
  let particles = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let running = false;
  let raf = 0;
  let last = 0;
  let time = 0;
  let resizeTimer = 0;
  let booted = false;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(list) {
    return list[(Math.random() * list.length) | 0];
  }

  // Roughly 18 on a 1440×1000 desktop, 8 on a phone, never more than 20.
  function countFor(w, h) {
    return Math.max(8, Math.min(20, Math.round((w * h) / 82000)));
  }

  function injectStyle() {
    if (document.getElementById('fallingLeavesStyle')) return;
    const style = document.createElement('style');
    style.id = 'fallingLeavesStyle';
    style.textContent =
      '.falling-leaves{position:fixed;inset:0;display:block;width:100%;height:100%;' +
      'z-index:450;pointer-events:none;opacity:0;transition:opacity 2.2s ease}' +
      '.falling-leaves.is-visible{opacity:1}' +
      '@media print{.falling-leaves{display:none!important}}';
    (document.head || document.documentElement).appendChild(style);
  }

  function injectCanvas() {
    if (document.getElementById('fallingLeaves')) return;
    canvas = document.createElement('canvas');
    canvas.id = 'fallingLeaves';
    canvas.className = 'falling-leaves';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
  }

  // Give a particle its look and motion, then place it either spread over the
  // viewport (first fill) or just above the top edge (re-entry after falling).
  function spawn(p, initial) {
    const rect = pick(p.blossom ? BLOSSOMS : LEAVES);
    const f = (p.blossom ? rand(0.3, 0.54) : rand(0.26, 0.56)) + Math.random() * Math.random() * 0.14;
    p.rect = rect;
    p.w = rect[2] * f;
    p.h = rect[3] * f;
    p.vy = (p.blossom ? rand(20, 44) : rand(26, 62)) * (0.72 + f * 0.55);
    p.rot = Math.random() * TAU;
    p.vr = rand(-1, 1) * (p.blossom ? 0.42 : 0.85);
    p.flip = Math.random() * TAU;
    p.flipSpeed = rand(0.45, 1.5) * (p.blossom ? 0.7 : 1);
    p.swayAmp = rand(12, 46);
    p.swayFreq = rand(0.24, 0.62);
    p.swayPhase = Math.random() * TAU;
    p.drift = rand(-7, 7);
    p.windFactor = rand(0.5, 1.35);
    p.alpha = p.blossom ? rand(0.28, 0.46) : rand(0.2, 0.4);
    p.baseX = Math.random() * (width + MARGIN * 2) - MARGIN;
    p.y = initial
      ? -p.h / 2 + Math.random() * (height + p.h * 0.9)
      : -p.h / 2 - rand(8, 42);
    return p;
  }

  function ensureCount(initial) {
    const target = countFor(width, height);
    while (particles.length < target) {
      const index = particles.length;
      const blossom = index < Math.max(1, Math.round(target * BLOSSOM_SHARE)) || Math.random() < 0.14;
      particles.push(spawn({ blossom: blossom }, initial));
    }
    while (particles.length > target) particles.pop();
  }

  function layout() {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    light = lightMedia.matches;
    // Phones render the soft, low-opacity leaves at 1.25× instead of 2×: the
    // canvas is roughly half the pixels and costs far less to repaint.
    dpr = Math.min(window.devicePixelRatio || 1, light ? 1.25 : 2);
    if (!canvas) return;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (!particles.length) {
      ensureCount(true);
    } else {
      // Keep the particles already in flight; wrap any that are now off the
      // sides so a width change does not leave the effect lopsided.
      const span = width + MARGIN * 2;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.baseX = ((((p.baseX + MARGIN) % span) + span) % span) - MARGIN;
      }
      ensureCount(false);
    }
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = light ? 'low' : 'high';
    }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      const x = p.baseX + Math.sin(p.swayPhase + time * p.swayFreq) * p.swayAmp;
      // Foreshortening: a leaf turning over narrows until it shows its edge.
      const sx = 0.3 + 0.7 * Math.abs(Math.cos(p.flip));
      ctx.save();
      ctx.translate(x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(sx, 1);
      ctx.globalAlpha = p.alpha;
      ctx.drawImage(image, p.rect[0], p.rect[1], p.rect[2], p.rect[3], -p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
  }

  function clearCanvas() {
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function frame(stamp) {
    raf = 0;
    if (!running) return;
    if (!last) last = stamp;
    // On phones the drift is gentle enough that ~30 fps looks the same and
    // leaves the main thread free for touch scrolling.
    if (light && lastPaint && stamp - lastPaint < 30) {
      raf = requestAnimationFrame(frame);
      return;
    }
    lastPaint = stamp;
    let dt = (stamp - last) / 1000;
    last = stamp;
    // A stall (window drag, tab wake) should not teleport the leaves.
    if (dt > 0.05) dt = 0.05;
    if (dt < 0) dt = 0;
    time += dt;

    // One slow wind shared by every leaf, with a second slower swell.
    const wind = Math.sin(time * 0.11) * 13 + Math.sin(time * 0.037 + 1.3) * 8;
    const span = width + MARGIN * 2;

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.flip += p.flipSpeed * dt;
      p.baseX += (p.drift + wind * p.windFactor) * dt;
      if (p.baseX > width + MARGIN) p.baseX -= span;
      else if (p.baseX < -MARGIN) p.baseX += span;
      if (p.y - p.h / 2 > height + 10) spawn(p, false);
    }

    draw();
    raf = requestAnimationFrame(frame);
  }

  function wantsToRun() {
    return loaded && !document.hidden && !reduceMotion.matches && !!ctx;
  }

  function begin() {
    if (running) return;
    layout();
    running = true;
    last = 0;
    lastPaint = 0;
    canvas.classList.add('is-visible');
    raf = requestAnimationFrame(frame);
  }

  function halt() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (running) {
      running = false;
      last = 0;
      if (canvas) canvas.classList.remove('is-visible');
      clearCanvas();
    }
  }

  function sync() {
    if (wantsToRun()) begin();
    else halt();
  }

  function onResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      resizeTimer = 0;
      if (running) {
        layout();
        draw();
      }
    }, 150);
  }

  function loadAtlas() {
    if (image) return;
    image = new Image();
    image.decoding = 'async';
    image.onload = function () {
      if (!image.complete || !image.naturalWidth) return;
      loaded = true;
      sync();
    };
    image.onerror = function () {
      loaded = false;
    };
    image.src = ATLAS_SRC;
  }

  function boot() {
    if (booted) return;
    booted = true;
    injectStyle();
    injectCanvas();
    if (!canvas || !ctx) return;
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) halt();
      else sync();
    });
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', sync);
    else if (reduceMotion.addListener) reduceMotion.addListener(sync);

    // The leaves are ambience: let the page's own artwork and fonts settle
    // first, then fetch the atlas and fade in.
    if (document.readyState === 'complete') loadAtlas();
    else window.addEventListener('load', loadAtlas, { once: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  // Small handle for tuning from the console and for the site's tests.
  const LVLY = (window.LVLY = window.LVLY || {});
  LVLY.fallingLeaves = {
    atlas: ATLAS_SRC,
    atlasWidth: ATLAS_W,
    atlasHeight: ATLAS_H,
    leafCount: LEAVES.length,
    blossomCount: BLOSSOMS.length,
    isRunning: function () { return running; },
    isLoaded: function () { return loaded; },
    count: function () { return particles.length; }
  };
})();
