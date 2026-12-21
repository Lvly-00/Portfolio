/* global window, document, navigator, localStorage, AudioContext */
/**
 * LVLY — Codex Noctis · Shared shell
 * Injects the header, menu, footer, icons and atmosphere; handles transitions,
 * reveal animations, the ambient soundscape, fullscreen, the cursor and the chapter menu.
 */
(function () {
  'use strict';

  const LVLY = (window.LVLY = window.LVLY || {});
  const data = window.LVLY_DATA || { chapters: [], hands: [], site: {} };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');
  const coarseScreen = window.matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse)');
  const isHome = document.body.classList.contains('is-home');

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const icons = {
    'icon-volume': '<path d="M4 9.5h3.2L11 6v12l-3.8-3.5H4z"/><path d="M14.5 9a4.2 4.2 0 0 1 0 6"/><path d="M17 6.5a7.5 7.5 0 0 1 0 11"/>',
    'icon-volume-off': '<path d="M4 9.5h3.2L11 6v12l-3.8-3.5H4z"/><path d="m15 9 5 6"/><path d="m20 9-5 6"/>',
    'icon-expand': '<path d="M9 4H4v5"/><path d="M15 4h5v5"/><path d="M20 15v5h-5"/><path d="M4 15v5h5"/>',
    'icon-compress': '<path d="M4 9h5V4"/><path d="M20 9h-5V4"/><path d="M15 20v-5h5"/><path d="M9 20v-5H4"/>',
    'icon-close': '<path d="m6 6 12 12"/><path d="M18 6 6 18"/>',
    'icon-arrow': '<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',
    'icon-arrow-up-right': '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    'icon-arrow-up': '<path d="M12 20V5"/><path d="m6 11 6-6 6 6"/>',
    'icon-chevron-left': '<path d="m14 6-6 6 6 6"/>',
    'icon-chevron-right': '<path d="m10 6 6 6-6 6"/>',
    'icon-chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'icon-mail': '<rect x="3" y="5.5" width="18" height="13" rx="1"/><path d="m3.8 7 8.2 6 8.2-6"/>',
    'icon-send': '<path d="M21 3 10.5 13.5"/><path d="M21 3 14.5 21l-4-7.5L3 9.5z"/>',
    'icon-code': '<path d="m8.5 7-5 5 5 5"/><path d="m15.5 7 5 5-5 5"/><path d="m13.5 4-3 16"/>',
    'icon-shield': '<path d="M12 3 20 6v5.5c0 4.6-3.2 7.8-8 9.5-4.8-1.7-8-4.9-8-9.5V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    'icon-eye': '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    'icon-layers': '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
    'icon-camera': '<path d="M4 7.5h3l1.5-2h7l1.5 2h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>',
    'icon-play': '<path d="M8 5.5v13l10-6.5z"/>',
    'icon-check': '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    'icon-copy': '<rect x="8" y="8" width="11" height="12" rx="1"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v10A1.5 1.5 0 0 0 5.5 17H8"/>',
    'icon-quote': '<path d="M5 12.5c0-3 1.8-5.2 4.5-6.5l.8 1.5C8.6 8.5 7.8 9.8 7.7 11.3H10v5.2H5z"/><path d="M14 12.5c0-3 1.8-5.2 4.5-6.5l.8 1.5c-1.7 1-2.5 2.3-2.6 3.8H19v5.2h-5z"/>',
    'icon-sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>',
    'icon-flame': '<path d="M12 22c4 0 7-2.8 7-6.7 0-3.1-1.9-5.1-4.1-7.2-.1 1.4-.8 2.4-1.8 3C13 8 11.5 5.3 9 3c.3 3.4-4 6.5-4 12.3C5 19.2 8 22 12 22Z"/><path d="M12 22c-1.8 0-3-1.3-3-3 0-1.6 1.2-2.6 2.2-3.9.2 1 .8 1.6 1.4 2 .8-.6 1.5-1.4 1.8-2.5 1 1.1 1.6 2.3 1.6 4.2 0 1.9-1.6 3.2-4 3.2Z"/>'
  };

  function injectSprite() {
    if ($('#lvly-sprite')) return;
    const sprite = document.createElement('div');
    sprite.innerHTML = `<svg class="svg-sprite" id="lvly-sprite" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${Object.entries(icons)
      .map(([id, paths]) => `<symbol id="${id}" viewBox="0 0 24 24">${paths}</symbol>`)
      .join('')}</svg>`;
    document.body.prepend(sprite.firstElementChild);
  }

  function icon(id, className = 'icon') {
    return `<svg class="${className}" aria-hidden="true" focusable="false"><use href="#${id}"></use></svg>`;
  }
  LVLY.icon = icon;

  function buildHeader() {
    const host = $('#siteHeader');
    if (!host) return;
    host.innerHTML = `
      <header class="site-header${isHome ? ' site-header--home' : ''}" id="lvly-header">
        <a class="brand" href="index.html" aria-label="lvlypintes — return to the entrance">
          <span class="brand__mark">lvlypintes</span>
          <span class="brand__sub">Artist / Developer</span>
        </a>
        <div class="header-actions">
          <button class="chrome-btn" type="button" data-sound-toggle aria-pressed="false" aria-label="Enable ambient music" title="Ambient music — gothic choir, wind, leaves &amp; hand chimes">
            <span data-sound-icon>${icon('icon-volume-off')}</span>
            <span class="chrome-btn__slash" aria-hidden="true"></span>
          </button>
          <button class="chrome-btn" type="button" data-fullscreen-toggle aria-pressed="false" aria-label="Enter fullscreen" title="Fullscreen">
            <span data-fullscreen-icon>${icon('icon-expand')}</span>
          </button>
          <button class="chrome-btn menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-controls="chapterMenu" aria-label="Open chapter index" title="Chapter index">
            <span class="menu-btn__label">Index</span>
            <span class="menu-btn__lines" aria-hidden="true"><span></span><span></span><span></span></span>
          </button>
        </div>
      </header>`;
  }

  function buildMenu() {
    if ($('#chapterMenu')) return;
    const current = LVLY.chapterByFile && LVLY.chapterByFile();
    const links = data.chapters
      .map(
        (chapter) => `
        <a class="menu-link${current && current.id === chapter.id ? ' is-current' : ''}" href="${chapter.href}">
          <span class="menu-link__roman">${chapter.roman}</span>
          <span class="menu-link__title">${chapter.title}</span>
          <span class="menu-link__short">${chapter.short}</span>
        </a>`
      )
      .join('');

    const menu = document.createElement('div');
    menu.className = 'menu-overlay';
    menu.id = 'chapterMenu';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true');
    menu.setAttribute('aria-label', 'Index of chapters');
    menu.hidden = true;
    menu.innerHTML = `
      <button class="menu-overlay__close" type="button" data-menu-close aria-label="Close chapter index">
        ${icon('icon-close')}<span>Close</span>
      </button>
      <div class="menu-overlay__aside">
        <div>
          <div class="menu-overlay__sigil" aria-hidden="true"><span>lvlypintes</span></div>
          <h2>Six hands.<br>Six chapters.</h2>
          <p>Every path leads somewhere different. Choose the one that calls to you.</p>
        </div>
        <div class="menu-overlay__aside-foot">
          Codex Noctis · Vol. I<br>
          ${data.site.location || 'Philippines'} · MMXXVI
        </div>
      </div>
      <nav class="menu-overlay__nav" aria-label="Chapters">
        <p class="eyebrow ornament-rule ornament-rule--left menu-overlay__nav-label">Index of Chapters</p>
        ${links}
      </nav>`;
    document.body.appendChild(menu);
  }

  function buildFooter() {
    const host = $('#siteFooter');
    if (!host || isHome) return;
    host.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="site-footer__top">
            <h2 class="site-footer__title" data-reveal>Every journey has its final day. <em>Don't rush.</em></h2>
            <nav class="site-footer__nav" aria-label="Footer" data-reveal style="--reveal-delay:100ms">
              <a href="index.html">Entrance</a>
              ${data.chapters.map((chapter) => `<a href="${chapter.href}">${chapter.title.replace(/^The /, '')}</a>`).join('')}
              <a href="assets/Resume.pdf" download>Résumé · PDF</a>
            </nav>
          </div>
          <div class="site-footer__bottom">
            <span>© <span data-year></span> lvlypintes · Codex Noctis</span>
          </div>
        </div>
      </footer>`;
  }

  function buildAtmosphere() {
    // Page veil
    if (!$('.page-veil')) {
      const veil = document.createElement('div');
      veil.className = 'page-veil';
      veil.setAttribute('aria-hidden', 'true');
      veil.innerHTML =
        '<canvas class="page-veil__canvas"></canvas>' +
        '<div class="page-veil__dust" aria-hidden="true"></div>';
      document.body.appendChild(veil);
    }
    // Same drifting dust motes as the homepage, floating over the thorns.
    const veilDust = $('.page-veil__dust');
    if (veilDust && !veilDust.childElementCount) {
      const particles = [
        [8, 62, 17, 0, 12], [18, 78, 21, 3, -18], [29, 84, 15, 6, 9], [41, 90, 24, 1, -10],
        [56, 86, 19, 4, 16], [67, 92, 22, 8, -14], [79, 82, 16, 2, 10], [91, 74, 20, 5, -12],
        [13, 40, 25, 7, 8], [88, 36, 23, 9, -9], [49, 72, 18, 11, 6], [73, 58, 26, 12, -7]
      ];
      veilDust.innerHTML = particles
        .map(([left, top, dur, delay, drift]) =>
          `<i style="left:${left}%;top:${top}%;--dur:${dur}s;--delay:-${delay}s;--drift:${drift}px"></i>`)
        .join('');
    }
    document.documentElement.classList.add('veil-ready');

    // Custom cursor (only shown on fine pointers)
    if (!$('.cursor-orb')) {
      const orb = document.createElement('div');
      orb.className = 'cursor-orb';
      orb.setAttribute('aria-hidden', 'true');
      const label = document.createElement('div');
      label.className = 'cursor-orb__label';
      label.setAttribute('aria-hidden', 'true');
      document.body.append(orb, label);
    }
  }

  /* ------------------------------------------------------------------------
     Chapter menu
     ------------------------------------------------------------------------ */

  let lastMenuFocus = null;

  function getMenuParts() {
    return {
      menu: $('#chapterMenu'),
      toggle: $('[data-menu-toggle]'),
      close: $('[data-menu-close]')
    };
  }

  function openMenu() {
    const { menu, toggle } = getMenuParts();
    if (!menu || !toggle) return;
    lastMenuFocus = document.activeElement;
    menu.hidden = false;
    // Force a frame so the opening transition always runs.
    requestAnimationFrame(() => menu.classList.add('is-open'));
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    window.setTimeout(() => {
      const first = menu.querySelector('.menu-link.is-current') || menu.querySelector('.menu-link');
      if (first) first.focus({ preventScroll: true });
    }, 80);
  }

  function closeMenu({ restoreFocus = true } = {}) {
    const { menu, toggle } = getMenuParts();
    if (!menu || !toggle || menu.hidden) return;
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    window.setTimeout(() => {
      if (!menu.classList.contains('is-open')) menu.hidden = true;
    }, 520);
    if (restoreFocus && lastMenuFocus && typeof lastMenuFocus.focus === 'function') {
      lastMenuFocus.focus({ preventScroll: true });
    }
  }

  function trapMenuFocus(event) {
    const { menu } = getMenuParts();
    if (!menu || menu.hidden || !menu.classList.contains('is-open')) return;
    const focusable = $$('a[href], button:not([disabled])', menu).filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.key === 'Tab') {
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function initMenu() {
    document.addEventListener('click', (event) => {
      if (event.target.closest('[data-menu-toggle]')) {
        openMenu();
      } else if (event.target.closest('[data-menu-close]')) {
        closeMenu();
      } else if (event.target.closest('.menu-link')) {
        closeMenu({ restoreFocus: false });
      }
    });
    document.addEventListener('keydown', (event) => {
      const { menu } = getMenuParts();
      if (!menu || menu.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
      } else {
        trapMenuFocus(event);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Page transitions
     ------------------------------------------------------------------------ */

  const REVEAL_SELECTOR = 'a[href]';

  // The page transition is a 24-frame hand-drawn thorn ring in
  // assets/img/design/transition/. Leaving a page plays it forward (black → thorns
  // cover the whole screen); arriving on a page plays it backward (thorns
  // part → the new page is revealed). The frames are small WebP files, so
  // they are preloaded once and drawn to a canvas for flicker-free playback.
  const TRANSITION_BASE = 'assets/img/design/transition/';
  const TRANSITION_COUNT = 24;
  const TRANSITION_VERSION = '1';
  const TRANSITION_LEAVE_MS = 520;
  const TRANSITION_ENTER_MS = 620;
  const TRANSITION_PARALLEL = 4; // keep a few requests in flight, not all 24 at once

  // Frame pacing: closing moves off the line immediately (ease-out) so the
  // thorns start growing the instant a link is clicked and settle on the
  // closed ring; opening runs at a steady rate while the veil cross-fades.
  function easeTransition(progress, mode) {
    if (mode === 'out') return 1 - (1 - progress) * (1 - progress);
    return progress;
  }
  const transitionFrames = [];
  const transitionReady = [];
  let transitionStarted = false;
  let transitionFramesPromise = null;

  function transitionFrameSrc(i) {
    return `${TRANSITION_BASE}frame_${String(i + 1).padStart(3, '0')}.webp?v=${TRANSITION_VERSION}`;
  }

  function loadTransitionFrames() {
    if (transitionFramesPromise) return transitionFramesPromise;
    transitionStarted = true;
    // Fetch the two frames every reveal/departure starts on first — the closed
    // ring (last frame) and the near-black opening frame — then work inwards
    // from both ends. Only a handful of requests run at a time so the page's
    // own images and fonts are not starved while the transition streams in.
    const order = [];
    let lo = 0;
    let hi = TRANSITION_COUNT - 1;
    while (lo <= hi) {
      order.push(hi);
      if (lo !== hi) order.push(lo);
      hi -= 1;
      lo += 1;
    }
    let next = 0;
    let active = 0;
    let resolveAll;
    const allDone = new Promise((resolve) => { resolveAll = resolve; });

    function pumpQueue() {
      while (active < TRANSITION_PARALLEL && next < order.length) {
        start(order[next]);
        next += 1;
      }
      if (next >= order.length && active === 0) resolveAll();
    }

    function start(i) {
      active += 1;
      const img = new Image();
      img.decoding = 'async';
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        active -= 1;
        pumpQueue();
      };
      const ready = new Promise((resolve) => {
        img.onload = () => { resolve(); finish(); };
        img.onerror = () => { resolve(); finish(); };
      });
      transitionFrames[i] = img;
      transitionReady[i] = ready;
      img.src = transitionFrameSrc(i);
    }

    pumpQueue();
    transitionFramesPromise = Promise.race([
      allDone,
      new Promise((resolve) => window.setTimeout(resolve, 1400))
    ]);
    return transitionFramesPromise;
  }

  // Resolve as soon as one specific frame is available (or after `ms`), so a
  // sequence can begin drawing without waiting for all 24 files.
  function waitForTransitionFrame(index, ms) {
    loadTransitionFrames();
    const ready = transitionReady[index] || Promise.resolve();
    return Promise.race([
      ready,
      new Promise((resolve) => window.setTimeout(resolve, ms))
    ]);
  }

  function createVeilPlayer(veil) {
    const canvas = $('.page-veil__canvas', veil);
    const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    let current = -1;
    let raf = 0;
    let token = 0;

    function resize() {
      if (!ctx) return;
      // Phones draw the veil at 1× instead of 1.5×: the thorns are dark,
      // full-screen shapes and the smaller canvas keeps the transition smooth.
      const light = coarseScreen.matches;
      const dpr = Math.min(window.devicePixelRatio || 1, light ? 1 : 1.5);
      canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
      if (current >= 0) draw(current);
    }

    function draw(index) {
      if (!ctx) return false;
      const img = transitionFrames[index];
      if (!img || !img.complete || !img.naturalWidth) return false;
      current = index;
      const cw = canvas.width;
      const ch = canvas.height;
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
      return true;
    }

    window.addEventListener('resize', resize);
    resize();

    function show(index) {
      if (!draw(index)) {
        // The exact frame is not ready yet: use the nearest loaded neighbour.
        for (let step = 1; step < TRANSITION_COUNT; step += 1) {
          if (draw(Math.min(TRANSITION_COUNT - 1, index + step))) return;
          if (draw(Math.max(0, index - step))) return;
        }
      }
    }

    /**
     * Play frames `from` → `to` over `duration` ms. Resolves when the last
     * frame has been drawn (or immediately if the sequence was interrupted).
     */
    function play(from, to, duration, easeMode, onProgress) {
      if (!ctx) return Promise.resolve();
      const myToken = ++token;
      cancelAnimationFrame(raf);
      const total = Math.max(1, duration);
      return new Promise((resolve) => {
        const startedAt = performance.now();
        const step = (now) => {
          if (myToken !== token) {
            resolve();
            return;
          }
          const progress = Math.min(1, (now - startedAt) / total);
          const eased = easeTransition(progress, easeMode);
          const index = Math.round(from + (to - from) * eased);
          show(index);
          if (onProgress) onProgress(progress);
          if (progress < 1) {
            raf = requestAnimationFrame(step);
          } else {
            show(to);
            resolve();
          }
        };
        raf = requestAnimationFrame(step);
      });
    }

    function cover(onStart) {
      // Frame 1 is the near-black starting frame; begin as soon as it is ready
      // and let the rest stream in behind it.
      return waitForTransitionFrame(0, 900).then(() => {
        show(0);
        if (onStart) onStart();
        return play(0, TRANSITION_COUNT - 1, TRANSITION_LEAVE_MS, 'out');
      });
    }

    function uncover(onStart, onProgress) {
      // Paint the last frame (ring fully closed) the moment it is available so
      // the page never peeks through, then part the thorns back to frame 1.
      return waitForTransitionFrame(TRANSITION_COUNT - 1, 900).then(() => {
        show(TRANSITION_COUNT - 1);
        if (onStart) onStart();
        return play(TRANSITION_COUNT - 1, 0, TRANSITION_ENTER_MS, null, onProgress);
      });
    }

    function reset() {
      token += 1;
      cancelAnimationFrame(raf);
      current = -1;
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    return { cover, uncover, reset, draw: show };
  }

  // Sound effect for the transition, synthesized on the fly (no audio files):
  // a thorn-brush noise swell that rises as the ring closes and falls as it
  // parts, underpinned by a low resonant tone and a soft glass bell. It is
  // independent of the ambient-music toggle. Browsers only allow audio after
  // a gesture on the current page, so the departing page always sounds and
  // the arriving page joins in whenever playback is permitted.
  const transitionSfx = (function createTransitionSfx() {
    let ctx = null;
    let master = null;
    let noise = null;

    function ensure() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) {
        try {
          ctx = new AudioCtx();
        } catch (error) {
          return null;
        }
        master = ctx.createGain();
        master.gain.value = 0.55;
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.ratio.value = 3;
        master.connect(compressor).connect(ctx.destination);
        const length = Math.floor(ctx.sampleRate * 1.2);
        noise = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = noise.getChannelData(0);
        let lowpassed = 0;
        for (let i = 0; i < length; i += 1) {
          const white = Math.random() * 2 - 1;
          lowpassed = 0.985 * lowpassed + white * 0.08;
          data[i] = white * 0.5 + lowpassed * 1.5;
        }
      }
      return ctx;
    }

    function play(mode) {
      const c = ensure();
      if (!c || !master) return;
      const start = () => {
        if (c.state !== 'running') return;
        const now = c.currentTime + 0.01;
        const closing = mode === 'close';
        const dur = 0.72;

        // Thorn-brush swell sweeping up while closing, down while opening.
        const src = c.createBufferSource();
        src.buffer = noise;
        src.loop = true;
        const band = c.createBiquadFilter();
        band.type = 'bandpass';
        band.Q.value = 0.85;
        band.frequency.setValueAtTime(closing ? 300 : 2500, now);
        band.frequency.exponentialRampToValueAtTime(closing ? 2500 : 300, now + dur);
        const nGain = c.createGain();
        nGain.gain.setValueAtTime(0.0001, now);
        nGain.gain.exponentialRampToValueAtTime(closing ? 0.22 : 0.18, now + dur * 0.55);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.14);
        src.connect(band).connect(nGain).connect(master);
        src.start(now);
        src.stop(now + dur + 0.22);

        // Low resonant body rising (close) or falling (open) in pitch.
        const low = c.createOscillator();
        low.type = 'sine';
        low.frequency.setValueAtTime(closing ? 52 : 86, now);
        low.frequency.exponentialRampToValueAtTime(closing ? 86 : 52, now + dur);
        const lGain = c.createGain();
        lGain.gain.setValueAtTime(0.0001, now);
        lGain.gain.exponentialRampToValueAtTime(0.2, now + dur * 0.5);
        lGain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.26);
        low.connect(lGain).connect(master);
        low.start(now);
        low.stop(now + dur + 0.3);

        // Glassy bell as the ring finishes closing / begins to open.
        const bellAt = now + dur * 0.72;
        const freq = closing ? 196 : 293.66;
        [[1, 1, 1.5], [2.0, 0.28, 0.95], [2.76, 0.12, 0.6]].forEach(([ratio, amp, decay]) => {
          const osc = c.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq * ratio;
          const g = c.createGain();
          g.gain.setValueAtTime(0.0001, bellAt);
          g.gain.exponentialRampToValueAtTime(0.1 * amp, bellAt + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, bellAt + decay);
          osc.connect(g).connect(master);
          osc.start(bellAt);
          osc.stop(bellAt + decay + 0.1);
        });
      };

      if (c.state === 'running') start();
      else c.resume().then(start).catch(() => {});
    }

    return { play };
  })();

  function isInternalNavigation(link, event) {
    if (!link || event.defaultPrevented) return false;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (link.target && link.target !== '_self') return false;
    if (link.hasAttribute('download')) return false;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return false;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return false;
    if (url.pathname === window.location.pathname && url.search === window.location.search) {
      // Same page: let the browser handle in-page or reload behavior.
      if (url.hash) return false;
    }
    return true;
  }

  function initTransitions() {
    const veil = $('.page-veil');
    if (!veil) return;
    const player = createVeilPlayer(veil);
    let navigating = false;
    let entered = false;

    function hideVeil() {
      veil.style.opacity = '';
      veil.classList.remove('is-leaving');
      veil.classList.add('is-clear');
    }

    function showVeil() {
      veil.style.opacity = '';
      veil.classList.remove('is-clear');
      veil.classList.add('is-leaving');
    }

    // Leaving: close the thorns over the page, then go to the destination.
    async function leaveTo(destination) {
      if (navigating) return;
      navigating = true;
      document.body.classList.add('is-leaving');
      showVeil();
      if (!reduceMotion.matches) {
        try {
          await player.cover(() => transitionSfx.play('close'));
        } catch (error) { /* navigate anyway */ }
      }
      let url = null;
      try {
        url = new URL(destination, window.location.href);
      } catch (error) { /* treated as a plain destination below */ }
      if (isStagedFrame()) {
        // Already inside the fullscreen host: page links load in this frame so
        // the top document — and its fullscreen — stays alive. Anything that
        // is not a page (a PDF, an outside link) hands back to the top window.
        if (url && isPageUrl(destination)) {
          window.location.href = destination;
        } else {
          window.top.location.href = destination;
        }
        return;
      }
      if (document.fullscreenElement && url && url.origin === window.location.origin) {
        // Navigating this document would make the browser drop fullscreen, so
        // keep it alive as a host and show the destination in a frame instead.
        if (typeof LVLY.__silenceAmbient === 'function') LVLY.__silenceAmbient();
        stage.show(destination);
        return;
      }
      window.location.href = destination;
    }

    if (reduceMotion.matches) {
      // Reduced-motion visitors get an ordinary cut between pages instead of
      // the frame animation and its sound.
      requestAnimationFrame(() => {
        requestAnimationFrame(hideVeil);
      });
    } else {
      // Arriving on any page (homepage included): the ring starts closed and
      // parts to reveal the page. Start preloading the frames as early as
      // possible.
      loadTransitionFrames();
      if (!entered) {
        entered = true;
        // Reveal straight away (no rAF wait): the closed ring is already on
        // screen from the preloaded CSS frame, so any hold here would read as
        // a pause between pages. The veil itself fades out during the second
        // half of the reverse, so the new page emerges as the thorns part
        // rather than after a dark beat.
        player
          .uncover(() => transitionSfx.play('open'), (progress) => {
            if (navigating) return;
            const fade = Math.min(1, Math.max(0, (progress - 0.22) / 0.78));
            veil.style.opacity = String(1 - fade);
          })
          .then(() => {
            // A click may have interrupted the reveal with a new departure:
            // leave the veil up in that case so the thorn cover stays visible.
            if (!navigating) hideVeil();
          });
      }
    }

    document.addEventListener('click', (event) => {
      const link = event.target.closest(REVEAL_SELECTOR);
      if (!isInternalNavigation(link, event)) return;
      // Links pointing at the page we are already on (e.g. the brand logo on
      // the homepage, or the current chapter in the index) must not replay the
      // whole loading transition — just swallow the click.
      const url = new URL(link.href, window.location.href);
      if (url.pathname === window.location.pathname && url.search === window.location.search) {
        event.preventDefault();
        return;
      }
      // Ordinary navigation for reduced motion, except while fullscreen is on:
      // the stage is what keeps fullscreen alive, so still take over there.
      if (reduceMotion.matches && !fullscreenElement()) return;
      event.preventDefault();
      leaveTo(link.href);
    });

    window.addEventListener('pageshow', (event) => {
      navigating = false;
      document.body.classList.remove('is-leaving');
      if (event.persisted) {
        // Back/forward cache: the old veil state may still be mid-animation.
        player.reset();
        hideVeil();
      }
    });

    LVLY.__leaveTo = leaveTo;
  }

  /* ------------------------------------------------------------------------
     Scroll header + reveals
     ------------------------------------------------------------------------ */

  function initHeaderScroll() {
    const header = $('#lvly-header');
    if (!header) return;
    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 26);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  function initReveals() {
    $$('[data-stagger]').forEach((group) => {
      const step = Number(group.dataset.stagger) || 85;
      Array.from(group.children).forEach((child, index) => {
        if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', '');
        if (!child.style.getPropertyValue('--reveal-delay')) {
          child.style.setProperty('--reveal-delay', `${index * step}ms`);
        }
      });
    });

    const items = $$('[data-reveal], .classic-reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      items.forEach((item) => item.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    items.forEach((item) => observer.observe(item));
  }

  /* ------------------------------------------------------------------------
     Ambient soundscape — "The Codex Breathes"
     An original, layered soundscape synthesized in the browser: a slow choir
     progression in D minor with sparse bell tones, night wind, and rustling
     leaves. No audio files are loaded and nothing auto-plays; the visitor
     starts it with the sound button. The choice is remembered for the tab so
     the same soundscape can return on the next chapter after a first click or
     key press (browsers only allow audio after a gesture).
     ------------------------------------------------------------------------ */

  const SOUND_KEY = 'lvly:soundscape';
  const SOUND_LEVEL = 0.32;

  function readSoundPref() {
    try {
      return window.sessionStorage.getItem(SOUND_KEY) === 'on';
    } catch (error) {
      return false;
    }
  }

  function writeSoundPref(on) {
    try {
      window.sessionStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
    } catch (error) {
      // Private mode or a locked-down browser: sound simply won't persist.
    }
  }

  function createAmbient() {
    let ctx = null;
    let master = null;
    let convolver = null;
    let musicBus = null;
    let windBus = null;
    let leafBus = null;
    let bellBus = null;
    let leafGain = null;
    let leafFilter = null;
    let playing = false; // the visitor wants sound
    let chordAt = 0;
    let chordStep = 0;
    let bellAt = 0;
    let bellStep = 0;
    let leafAt = 0;
    let sequenceOrigin = 0;
    let scheduler = 0;
    let suspendTimer = 0;

    // A slow lament in D minor. Each chord is voiced from a low root up to an
    // airy top note; `bells` are the notes the sparse chime may visit while
    // that chord is sounding.
    const PROGRESSION = [
      { notes: [73.42, 110.0, 146.83, 174.61, 220.0, 293.66], bells: [587.33, 440.0, 698.46], label: 'i' },
      { notes: [58.27, 87.31, 116.54, 146.83, 174.61, 233.08], bells: [466.16, 587.33, 698.46], label: 'VI' },
      { notes: [49.0, 98.0, 146.83, 196.0, 233.08, 293.66], bells: [392.0, 587.33, 783.99], label: 'iv' },
      { notes: [55.0, 82.41, 110.0, 138.59, 164.81, 220.0], bells: [440.0, 554.37, 659.25], label: 'V' }
    ];
    const CHORD_STEP = 9.0; // seconds between chord starts
    const CHORD_HOLD = 10.6; // how long each chord is held before releasing
    const CHORD_ATTACK = 3.4;
    const CHORD_RELEASE = 4.6;

    function makeNoise(kind, seconds) {
      const length = Math.floor(ctx.sampleRate * seconds);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      if (kind === 'pink') {
        // Paul Kellet's economy pink-noise filter — softer than white noise.
        let b0 = 0; let b1 = 0; let b2 = 0; let b3 = 0; let b4 = 0; let b5 = 0; let b6 = 0;
        for (let i = 0; i < length; i += 1) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
        }
      } else {
        for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    function makeImpulse(seconds, decay) {
      // A synthetic cathedral tail: filtered noise that darkens as it fades.
      const rate = ctx.sampleRate;
      const length = Math.floor(rate * seconds);
      const impulse = ctx.createBuffer(2, length, rate);
      const preDelay = Math.floor(rate * 0.018);
      for (let channel = 0; channel < 2; channel += 1) {
        const data = impulse.getChannelData(channel);
        let lowpassed = 0;
        for (let i = preDelay; i < length; i += 1) {
          const t = (i - preDelay) / (length - preDelay);
          const white = Math.random() * 2 - 1;
          lowpassed += (white - lowpassed) * (0.34 - 0.24 * t);
          data[i] = lowpassed * Math.pow(1 - t, decay);
        }
      }
      return impulse;
    }

    // Connects a layer to the dry path and to the cathedral reverb at
    // independent levels, so bells can sit far back in the nave while the
    // wind stays close and present.
    function route(node, dryLevel, wetLevel) {
      const dry = ctx.createGain();
      dry.gain.value = dryLevel;
      node.connect(dry).connect(master);
      const wet = ctx.createGain();
      wet.gain.value = wetLevel;
      node.connect(wet).connect(convolver);
    }

    function playChord(chord, time, step) {
      const weights = [0.07, 0.085, 0.1, 0.09, 0.075, 0.055];
      const pans = [-0.18, 0.22, -0.3, 0.3, -0.12, 0.16];
      chord.notes.forEach((freq, index) => {
        const weight = weights[index];
        const hold = time + CHORD_HOLD;
        const end = hold + CHORD_RELEASE;
        const env = ctx.createGain();
        const tone = ctx.createBiquadFilter();
        tone.type = 'lowpass';
        tone.frequency.value = 680 + index * 210 + (step % 2) * 50;
        tone.Q.value = 0.35;
        env.gain.setValueAtTime(0.0001, time);
        env.gain.linearRampToValueAtTime(weight, time + CHORD_ATTACK);
        env.gain.setValueAtTime(weight, hold);
        env.gain.linearRampToValueAtTime(0.0001, end);
        tone.connect(env);
        if (ctx.createStereoPanner) {
          const pan = ctx.createStereoPanner();
          pan.pan.value = pans[index];
          env.connect(pan).connect(musicBus);
        } else {
          env.connect(musicBus);
        }

        // Two slightly detuned saws give each note a breathing, choral body.
        [-6, 7].forEach((cents) => {
          const osc = ctx.createOscillator();
          const mix = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.value = freq;
          osc.detune.value = cents + (step % 4) * 2;
          mix.gain.value = 0.5;
          osc.connect(mix).connect(tone);
          osc.start(time);
          osc.stop(end + 0.2);
        });

        // A pure sine reinforces the two lowest notes so the chord has weight.
        if (index < 2) {
          const sub = ctx.createOscillator();
          const subGain = ctx.createGain();
          sub.type = 'sine';
          sub.frequency.value = freq;
          subGain.gain.value = index === 0 ? 0.55 : 0.3;
          sub.connect(subGain).connect(tone);
          sub.start(time);
          sub.stop(end + 0.2);
        }
      });
    }

    function playBell(freq, time, level) {
      // A soft glassy bell: a sine fundamental plus inharmonic partials that
      // fade faster than the root, which gives the strike its "ting".
      [
        [1, 1, 4.6],
        [2.0, 0.3, 2.9],
        [2.76, 0.13, 1.8],
        [5.4, 0.045, 0.9]
      ].forEach(([ratio, amp, decay]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq * ratio;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(level * amp, time + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + failureSafe(decay));
        osc.connect(gain).connect(bellBus);
        osc.start(time);
        osc.stop(time + decay + 0.3);
      });
    }

    function failureSafe(value) {
      return Math.max(0.01, value);
    }

    function startWind(pink, white) {
      windBus = ctx.createGain();
      windBus.gain.value = 0.55;
      route(windBus, 0.9, 0.18);

      // Low wind: pink noise through a slow band-pass that drifts like a
      // draught moving through an old corridor.
      const low = ctx.createBufferSource();
      low.buffer = pink;
      low.loop = true;
      const lowBand = ctx.createBiquadFilter();
      lowBand.type = 'bandpass';
      lowBand.frequency.value = 420;
      lowBand.Q.value = 0.55;
      const lowGain = ctx.createGain();
      lowGain.gain.value = 0.8;
      const gust = ctx.createOscillator();
      const gustDepth = ctx.createGain();
      gust.frequency.value = 0.045;
      gustDepth.gain.value = 0.3;
      gust.connect(gustDepth).connect(lowGain.gain);
      const drift = ctx.createOscillator();
      const driftDepth = ctx.createGain();
      drift.frequency.value = 0.028;
      driftDepth.gain.value = 135;
      drift.connect(driftDepth).connect(lowBand.frequency);
      low.connect(lowBand).connect(lowGain).connect(windBus);

      // High air: white noise through a wide, quiet band — the hiss above the
      // trees that makes the wind feel like it has leaves in it.
      const high = ctx.createBufferSource();
      high.buffer = white;
      high.loop = true;
      const highBand = ctx.createBiquadFilter();
      highBand.type = 'bandpass';
      highBand.frequency.value = 1400;
      highBand.Q.value = 0.4;
      const highGain = ctx.createGain();
      highGain.gain.value = 0.22;
      const sigh = ctx.createOscillator();
      const sighDepth = ctx.createGain();
      sigh.frequency.value = 0.068;
      sighDepth.gain.value = 0.1;
      sigh.connect(sighDepth).connect(highGain.gain);
      const sweep = ctx.createOscillator();
      const sweepDepth = ctx.createGain();
      sweep.frequency.value = 0.05;
      sweepDepth.gain.value = 420;
      sweep.connect(sweepDepth).connect(highBand.frequency);
      high.connect(highBand).connect(highGain).connect(windBus);

      low.start();
      high.start();
      gust.start();
      drift.start();
      sigh.start();
      sweep.start();
    }

    function startLeaves(white) {
      leafBus = ctx.createGain();
      leafBus.gain.value = 1.0;
      route(leafBus, 0.85, 0.25);

      const source = ctx.createBufferSource();
      source.buffer = white;
      source.loop = true;
      leafFilter = ctx.createBiquadFilter();
      leafFilter.type = 'bandpass';
      leafFilter.frequency.value = 3600;
      leafFilter.Q.value = 0.6;
      leafGain = ctx.createGain();
      leafGain.gain.value = 0.0001;
      source.connect(leafFilter).connect(leafGain).connect(leafBus);
      source.start();
    }

    // One "breath" through the leaves: a handful of tiny, irregular swells
    // clustered inside about a second and a half, then a pause of one to four
    // seconds before the next breath.
    function scheduleLeaves(time) {
      const bursts = 3 + Math.floor(Math.random() * 6);
      let at = time;
      for (let i = 0; i < bursts; i += 1) {
        at += 0.045 + Math.random() * 0.16;
        const peak = 0.17 + Math.random() * 0.32;
        const rise = 0.02 + Math.random() * 0.05;
        const fall = 0.11 + Math.random() * 0.22;
        leafGain.gain.setTargetAtTime(peak, at, rise);
        leafGain.gain.setTargetAtTime(0.0001, at + rise + fall, fall * 0.5);
        if (Math.random() < 0.4) {
          leafFilter.frequency.setTargetAtTime(2500 + Math.random() * 2500, at, 0.12);
        }
      }
      leafFilter.frequency.setTargetAtTime(3300 + Math.random() * 900, at + 0.9, 0.7);
      leafAt = at + 1.0 + Math.random() * 3.0;
    }

    // ------------------------------------------------------------------------
    // Sparkle — a tiny magical "glint" triggered by hovering, focusing, or
    // choosing a hand. It is not part of the loop: it only sounds while the
    // visitor has the soundscape switched on, and it runs through the same
    // bell bus and cathedral reverb so it rings into the choir rather than
    // sitting on top of it.
    // ------------------------------------------------------------------------

    const GLINTS = {
      // Hover: a quick rising run of glassy notes in D major pentatonic, high
      // and airy — the sound of a mote of light catching the web.
      hover: { notes: [1174.66, 1396.91, 1760.0, 2349.32, 2793.83], count: 4, step: 0.085, peak: 0.27, decay: 0.5, air: 0.09, body: 0 },
      // Touch select: one more note, a little lower and longer, with a soft
      // low body so choosing a hand feels like a small bell being struck.
      select: { notes: [587.33, 880.0, 1174.66, 1396.91, 1760.0, 2349.32], count: 6, step: 0.07, peak: 0.3, decay: 0.66, air: 0.11, body: 0.2 }
    };
    let lastGlint = -1;

    function sparkle(kind) {
      if (!playing || !ctx || ctx.state !== 'running' || document.hidden || !bellBus) return false;
      const now = ctx.currentTime;
      // A quick pass of the pointer across several hands should not stack
      // glints on top of each other.
      if (lastGlint >= 0 && now - lastGlint < 0.11) return false;
      lastGlint = now;

      const isSelect = kind === 'select';
      const preset = isSelect ? GLINTS.select : GLINTS.hover;
      // Hover varies its opening note so repeated hovers do not sound identical.
      const start = isSelect ? 0 : Math.floor(Math.random() * 2);

      for (let i = 0; i < preset.count; i += 1) {
        const freq = preset.notes[Math.min(preset.notes.length - 1, start + i)];
        const at = now + 0.015 + i * preset.step + Math.random() * 0.014;
        const gain = preset.peak * (1 - i * 0.09);
        const decay = preset.decay + i * 0.045;
        // Two partials per note: the fundamental and a quiet inharmonic
        // overtone (×2.76) — the same ratio that makes struck glass and a
        // music-box tooth glitter.
        [[1, 1], [2.76, 0.24]].forEach(([mult, weight]) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq * mult, at);
          // A tiny upward scoop as the note lights up.
          osc.frequency.exponentialRampToValueAtTime(freq * mult * 1.004, at + 0.05);
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, at);
          env.gain.exponentialRampToValueAtTime(gain * weight, at + 0.007);
          env.gain.exponentialRampToValueAtTime(0.0001, at + 0.007 + decay);
          osc.connect(env);
          if (ctx.createStereoPanner) {
            const pan = ctx.createStereoPanner();
            pan.pan.value = (i % 2 === 0 ? -1 : 1) * (0.18 + i * 0.05);
            env.connect(pan).connect(bellBus);
          } else {
            env.connect(bellBus);
          }
          osc.start(at);
          osc.stop(at + 0.02 + decay);
        });
      }

      // A breath of filtered noise: a tiny wisp of air lifting with the notes.
      const airLength = 0.24;
      const airStart = now + 0.01;
      const airBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * airLength), ctx.sampleRate);
      const airData = airBuffer.getChannelData(0);
      for (let i = 0; i < airData.length; i += 1) airData[i] = Math.random() * 2 - 1;
      const air = ctx.createBufferSource();
      air.buffer = airBuffer;
      const airBand = ctx.createBiquadFilter();
      airBand.type = 'bandpass';
      airBand.Q.value = 1.1;
      airBand.frequency.setValueAtTime(2600, airStart);
      airBand.frequency.exponentialRampToValueAtTime(7200, airStart + airLength);
      const airGain = ctx.createGain();
      airGain.gain.setValueAtTime(0.0001, airStart);
      airGain.gain.exponentialRampToValueAtTime(preset.air, airStart + 0.04);
      airGain.gain.exponentialRampToValueAtTime(0.0001, airStart + airLength);
      air.connect(airBand).connect(airGain).connect(bellBus);
      air.start(airStart);
      air.stop(airStart + airLength);

      // The select glint gets a soft low body so choosing feels weightier.
      if (preset.body > 0) {
        const bodyStart = now + 0.01;
        const body = ctx.createOscillator();
        body.type = 'sine';
        body.frequency.setValueAtTime(293.66, bodyStart);
        const bodyGain = ctx.createGain();
        bodyGain.gain.setValueAtTime(0.0001, bodyStart);
        bodyGain.gain.exponentialRampToValueAtTime(preset.body, bodyStart + 0.04);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, bodyStart + 0.9);
        body.connect(bodyGain).connect(bellBus);
        body.start(bodyStart);
        body.stop(bodyStart + 0.95);
      }
      return true;
    }

    function build() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();

      master = ctx.createGain();
      master.gain.value = 0.0001;
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 2.5;
      compressor.attack.value = 0.03;
      compressor.release.value = 0.45;
      master.connect(compressor).connect(ctx.destination);

      convolver = ctx.createConvolver();
      convolver.buffer = makeImpulse(3.6, 2.6);
      convolver.connect(master);

      musicBus = ctx.createGain();
      musicBus.gain.value = 0.5;
      route(musicBus, 0.85, 0.7);

      bellBus = ctx.createGain();
      bellBus.gain.value = 0.85;
      route(bellBus, 0.55, 0.95);

      const pink = makeNoise('pink', 7);
      const white = makeNoise('white', 5);
      startWind(pink, white);
      startLeaves(white);
      return true;
    }

    function stopScheduler() {
      if (scheduler) {
        window.clearInterval(scheduler);
        scheduler = 0;
      }
    }

    // Closing the context drops every scheduled chord, bell, and leaf burst in
    // one go, so a later start always begins from a clean bar.
    function teardown() {
      stopScheduler();
      if (suspendTimer) {
        window.clearTimeout(suspendTimer);
        suspendTimer = 0;
      }
      if (ctx) {
        try { ctx.close().catch(() => {}); } catch (error) { /* already closed */ }
      }
      ctx = null;
      master = null;
      convolver = null;
      musicBus = null;
      windBus = null;
      leafBus = null;
      bellBus = null;
      leafGain = null;
      leafFilter = null;
      chordAt = 0;
      bellAt = 0;
      leafAt = 0;
      chordStep = 0;
      bellStep = 0;
      sequenceOrigin = 0;
      lastGlint = -1;
    }

    function schedule() {
      if (!ctx || !playing || document.hidden || ctx.state !== 'running') return;
      const now = ctx.currentTime;

      // If timers were throttled, skip ahead instead of firing missed chords.
      if (chordAt < now - 0.5) chordAt = now + 0.08;
      while (chordAt < now + 0.7) {
        const chord = PROGRESSION[(chordStep % PROGRESSION.length + PROGRESSION.length) % PROGRESSION.length];
        playChord(chord, chordAt, chordStep);
        chordStep += 1;
        chordAt += CHORD_STEP;
      }

      if (bellAt < now - 0.5) bellAt = now + 0.6;
      while (bellAt < now + 0.9) {
        const age = Math.max(0, bellAt - sequenceOrigin);
        const chord = PROGRESSION[Math.floor(age / CHORD_STEP) % PROGRESSION.length];
        if (bellStep % 6 !== 4) {
          const note = chord.bells[bellStep % chord.bells.length];
          const level = 0.085 + (bellStep % 3) * 0.012;
          playBell(note, bellAt, level);
        }
        bellStep += 1;
        bellAt += 3.4 + Math.random() * 2.8;
      }

      if (leafAt < now - 0.5) leafAt = now + 0.4;
      while (leafAt < now + 0.9) scheduleLeaves(leafAt);
    }

    function startScheduler() {
      stopScheduler();
      scheduler = window.setInterval(schedule, 250);
      schedule();
    }

    async function start() {
      if (playing) return true;
      // A teardown was pending after a recent stop: finish it now so the new
      // soundscape starts from a clean bar instead of layering over old notes.
      if (suspendTimer) {
        window.clearTimeout(suspendTimer);
        suspendTimer = 0;
        teardown();
      }
      if (!ctx && !build()) return false;
      try {
        if (ctx.state === 'suspended') await ctx.resume();
      } catch (error) {
        return false;
      }
      if (ctx.state !== 'running') return false;
      if (playing) return true;
      playing = true;

      const now = ctx.currentTime;
      sequenceOrigin = now + 0.12;
      chordAt = sequenceOrigin;
      chordStep = 0;
      bellStep = 0;
      bellAt = now + 3.6;
      leafAt = now + 1.4;
      schedule();

      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(SOUND_LEVEL, now + 2.6);

      if (document.hidden) {
        stopScheduler();
        try { await ctx.suspend(); } catch (error) { /* ignore */ }
      } else {
        startScheduler();
      }
      return true;
    }

    function stop() {
      playing = false;
      stopScheduler();
      if (!ctx || !master) return;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.9);
      if (suspendTimer) window.clearTimeout(suspendTimer);
      suspendTimer = window.setTimeout(() => {
        if (!playing) teardown();
      }, 1000);
    }

    // Pause when the tab is hidden and pick the sequence back up when it
    // returns, so a background tab never keeps making noise or burning CPU.
    document.addEventListener('visibilitychange', () => {
      if (!playing || !ctx) return;
      if (document.hidden) {
        stopScheduler();
        ctx.suspend().catch(() => {});
      } else {
        ctx.resume().then(() => {
          if (playing) startScheduler();
        }).catch(() => {});
      }
    });

    return { start, stop, sparkle, isPlaying: () => playing };
  }

  function initSound() {
    const buttons = $$('[data-sound-toggle]');
    if (!buttons.length) return;
    const ambient = createAmbient();

    // Hovering, focusing, or choosing a hand plays a short magical glint on
    // the homepage. It is silent while the soundscape is off.
    LVLY.sparkle = (kind) => ambient.sparkle(kind === 'select' ? 'select' : 'hover');

    // The fullscreen stage keeps this document alive underneath the frame;
    // hand the soundscape over to the page that loads in the frame instead.
    LVLY.__silenceAmbient = () => {
      if (ambient.isPlaying()) ambient.stop();
    };

    function paint(on) {
      buttons.forEach((button) => {
        button.setAttribute('aria-pressed', String(on));
        button.setAttribute('aria-label', on ? 'Mute ambient music' : 'Enable ambient music');
        button.title = on ? 'Mute ambient music — gothic choir, wind, leaves & hand chimes' : 'Ambient music — gothic choir, wind, leaves & hand chimes';
        const slot = button.querySelector('[data-sound-icon]');
        if (slot) slot.innerHTML = icon(on ? 'icon-volume' : 'icon-volume-off');
      });
    }

    async function enable() {
      const started = await ambient.start();
      paint(started);
      writeSoundPref(started);
      return started;
    }

    function disable() {
      ambient.stop();
      paint(false);
      writeSoundPref(false);
    }

    buttons.forEach((button) => {
      button.addEventListener('click', async () => {
        if (ambient.isPlaying()) disable();
        else await enable();
      });
    });

    // Returning to a chapter after turning the music on: browsers only let an
    // AudioContext run after a gesture, so try immediately and otherwise start
    // on the visitor's first click, tap, or key press on this page.
    if (readSoundPref()) {
      const wake = async (event) => {
        // The sound button keeps its own toggle; let the click handler handle it.
        if (event && event.type === 'pointerdown' && event.target && event.target.closest && event.target.closest('[data-sound-toggle]')) return;
        window.removeEventListener('pointerdown', wake, true);
        window.removeEventListener('keydown', wake, true);
        window.removeEventListener('touchstart', wake, true);
        const started = await ambient.start();
        paint(started || ambient.isPlaying());
      };
      paint(true);
      window.addEventListener('pointerdown', wake, true);
      window.addEventListener('keydown', wake, true);
      window.addEventListener('touchstart', wake, true);
      // Some browsers allow a returning visitor's audio straight away.
      ambient.start().then((started) => {
        if (started) {
          window.removeEventListener('pointerdown', wake, true);
          window.removeEventListener('keydown', wake, true);
          window.removeEventListener('touchstart', wake, true);
        }
      }).catch(() => {});
    } else {
      paint(false);
    }
  }

  /* ------------------------------------------------------------------------
     Fullscreen stage
     Moving to another page normally unloads the document, and browsers drop
     element fullscreen whenever that happens. While fullscreen is on, the
     shell therefore keeps the current document alive as a thin fullscreen
     host and shows the next page in a same-origin iframe that covers it. The
     iframe navigates like any page, so fullscreen is never interrupted; the
     host mirrors the iframe's address and title into the tab history. Once
     fullscreen is left, the frame stays as the page surface until the next
     reload or top-level navigation, so the reader is never bounced back.
     ------------------------------------------------------------------------ */

  let stageParent = null;
  try {
    if (window.parent && window.parent !== window && window.parent.LVLY_STAGE) {
      stageParent = window.parent.LVLY_STAGE;
    }
  } catch (error) {
    // Embedded on another origin: not our stage.
  }

  function isStagedFrame() {
    try {
      return Boolean(stageParent && stageParent.isActive());
    } catch (error) {
      return false;
    }
  }

  // The fullscreen state that applies to this page, whether it is the top
  // document or the staged frame living inside it.
  function fullscreenElement() {
    if (isStagedFrame()) {
      try {
        return window.top.document.fullscreenElement;
      } catch (error) {
        return null;
      }
    }
    return document.fullscreenElement;
  }

  function isPageUrl(destination) {
    try {
      const url = new URL(destination, window.location.href);
      return url.origin === window.location.origin && (/\.html?$/i.test(url.pathname) || /\/$/.test(url.pathname));
    } catch (error) {
      return false;
    }
  }

  // The host page sits invisible under the frame once it is staged: report
  // the tab as hidden so its leaves, frames and soundscape rest, just as they
  // would on a background tab.
  function hibernateHost() {
    try {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    } catch (error) { /* keep running */ }
    document.dispatchEvent(new Event('visibilitychange'));
  }

  const stage = {
    frame: null,
    isActive() {
      return Boolean(this.frame && this.frame.isConnected);
    },
    // Show `destination` in a frame above this document (top window only).
    show(destination) {
      let frame = this.frame;
      if (!frame || !frame.isConnected) {
        frame = document.createElement('iframe');
        frame.className = 'fullscreen-stage';
        frame.title = 'Page';
        frame.setAttribute('allowfullscreen', '');
        frame.setAttribute('allow', 'fullscreen; autoplay; encrypted-media; picture-in-picture');
        // No background: the host's closed veil (frame 24) shows through
        // until the frame's own first paint, which is the same closed ring.
        frame.style.cssText = [
          'position:fixed', 'inset:0', 'width:100vw', 'height:100vh', 'height:100dvh',
          'border:0', 'display:block', 'z-index:2147483600', 'color-scheme:dark'
        ].join(';');
        frame.addEventListener('load', () => this.sync());
        document.documentElement.classList.add('is-stage-host');
        document.documentElement.style.overflow = 'hidden';
        document.body.appendChild(frame);
        this.frame = frame;
        hibernateHost();
      }
      // Keep the page we came from in history; this entry stands for the
      // page that opens in the frame.
      try {
        history.pushState({ lvlyStage: true }, '', destination);
      } catch (error) {
        // History is unavailable (some file: or sandboxed contexts): still stage.
      }
      frame.src = destination;
    },
    // For back/forward onto an entry that predates the stage: put its page in
    // the frame without adding a history entry of its own.
    open(target) {
      const frame = this.frame;
      if (!frame) return;
      let current = '';
      try {
        const loc = frame.contentWindow.location;
        current = loc.pathname + loc.search + loc.hash;
      } catch (error) { /* frame not readable yet */ }
      if (current === target) return;
      try {
        frame.contentWindow.location.replace(target);
      } catch (error) {
        frame.src = target;
      }
    },
    // Keep tab title and address in step with whatever the frame is showing.
    sync() {
      const frame = this.frame;
      if (!frame) return;
      let loc = null;
      let title = '';
      try {
        loc = frame.contentWindow.location;
        title = frame.contentDocument.title || '';
      } catch (error) { /* not readable yet */ }
      if (!loc || loc.href === 'about:blank') return;
      if (title) {
        document.title = title;
        frame.title = title;
      }
      try {
        history.replaceState(history.state, '', loc.pathname + loc.search + loc.hash);
      } catch (error) { /* keep the address we pushed */ }
      try {
        frame.contentWindow.focus();
      } catch (error) { /* focus is best-effort */ }
    },
    // Called by the header button inside the staged frame; the click itself
    // grants this document the activation fullscreen needs.
    enter() {
      if (document.fullscreenElement || !document.documentElement.requestFullscreen) return Promise.resolve();
      return document.documentElement.requestFullscreen().catch(() => {});
    },
    exit() {
      if (!document.fullscreenElement) return Promise.resolve();
      return document.exitFullscreen().catch(() => {});
    }
  };
  window.LVLY_STAGE = stage;

  if (stageParent) {
    // In-page address updates (the résumé/CV tabs, print view) change this
    // frame's URL without a load, so pass them to the host's mirror as well.
    ['pushState', 'replaceState'].forEach((name) => {
      const original = history[name];
      if (typeof original !== 'function') return;
      history[name] = function () {
        const result = original.apply(this, arguments);
        try {
          stageParent.sync();
        } catch (error) { /* the frame's own history still worked */ }
        return result;
      };
    });
  }

  window.addEventListener('popstate', () => {
    if (!stage.isActive()) return;
    if (history.state && history.state.lvlyStage) return; // the frame came back with its entry
    stage.open(window.location.pathname + window.location.search + window.location.hash);
  });

  /* ------------------------------------------------------------------------
     Fullscreen
     ------------------------------------------------------------------------ */

  function initFullscreen() {
    const buttons = $$('[data-fullscreen-toggle]');
    if (!buttons.length) return;

    function paint() {
      const active = Boolean(fullscreenElement());
      buttons.forEach((button) => {
        button.setAttribute('aria-pressed', String(active));
        button.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
        button.title = active ? 'Exit fullscreen' : 'Fullscreen';
        const slot = button.querySelector('[data-fullscreen-icon]');
        if (slot) slot.innerHTML = icon(active ? 'icon-compress' : 'icon-expand');
      });
    }

    buttons.forEach((button) => {
      button.addEventListener('click', async () => {
        try {
          const staged = isStagedFrame();
          if (fullscreenElement()) {
            if (staged) await stageParent.exit();
            else await document.exitFullscreen();
          } else if (staged) {
            await stageParent.enter();
          } else if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
          }
        } catch (error) {
          // Fullscreen can be blocked by the browser or embedded contexts.
        }
        paint();
      });
    });
    document.addEventListener('fullscreenchange', paint);
    if (isStagedFrame()) {
      // While staged, the fullscreen element belongs to the top document.
      try {
        window.top.document.addEventListener('fullscreenchange', paint);
      } catch (error) { /* ignore */ }
    }
    paint();
  }

  /* ------------------------------------------------------------------------
     Cursor orb
     ------------------------------------------------------------------------ */

  function initCursor() {
    const orb = $('.cursor-orb');
    const label = $('.cursor-orb__label');
    if (!orb || !label) return;

    if (!finePointer.matches || reduceMotion.matches) {
      orb.classList.remove('is-visible');
      return;
    }
    orb.classList.add('is-visible');
    document.documentElement.classList.add('has-fine-cursor');

    let raf = 0;
    let x = 0;
    let y = 0;
    let visible = false;
    function paint() {
      raf = 0;
      orb.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      label.style.transform = `translate3d(${x + 24}px, ${y + 20}px, 0)`;
    }

    document.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      x = event.clientX;
      y = event.clientY;
      if (!visible) {
        orb.classList.add('is-visible');
        visible = true;
      }
      const target = event.target.closest('a, button, [data-cursor]');
      const isInteractive = Boolean(target);
      orb.classList.toggle('is-hover', isInteractive);
      if (isInteractive) {
        const custom = target.getAttribute('data-cursor');
        const text = custom || (target.classList.contains('hand') ? 'Enter' : target.tagName === 'A' && target.target === '_blank' ? 'Visit' : 'Open');
        label.textContent = text;
        label.classList.add('is-visible');
        orb.classList.toggle('is-hover', isInteractive);
        if (!raf) raf = requestAnimationFrame(paint);
        return;
      }
      label.classList.remove('is-visible');
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        orb.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    });

    document.addEventListener('pointerleave', () => {
      orb.classList.remove('is-visible');
      label.classList.remove('is-visible');
      visible = false;
    });

    document.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch') return;
      orb.style.width = '1.55rem';
      orb.style.height = '1.55rem';
      orb.style.margin = '-0.775rem 0 0 -0.775rem';
    });
    document.addEventListener('pointerup', () => {
      orb.style.width = '';
      orb.style.height = '';
      orb.style.margin = '';
    });

    finePointer.addEventListener('change', () => {
      if (!finePointer.matches) {
        orb.classList.remove('is-visible');
        label.classList.remove('is-visible');
        document.documentElement.classList.remove('has-fine-cursor');
      } else {
        document.documentElement.classList.add('has-fine-cursor');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Misc
     ------------------------------------------------------------------------ */

  function initMisc() {
    $$('[data-year]').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });

    $$('[data-email]').forEach((el) => {
      const email = data.site.email || '';
      if (el.tagName === 'A') el.href = `mailto:${email}`;
      else el.textContent = email;
    });

    $$('[data-github]').forEach((el) => {
      if (data.site.github && el.tagName === 'A') el.href = data.site.github;
    });

    // Close any open details when clicking outside of them.
    document.addEventListener('click', (event) => {
      $$('details[open]').forEach((details) => {
        if (!details.contains(event.target)) details.open = false;
      });
    });
  }

  function initShell() {
    injectSprite();
    buildHeader();
    buildMenu();
    buildFooter();
    buildAtmosphere();
    initMenu();
    initTransitions();
    initHeaderScroll();
    initReveals();
    initSound();
    initFullscreen();
    initCursor();
    initMisc();
  }

  LVLY.openMenu = openMenu;
  LVLY.closeMenu = closeMenu;
  LVLY.renderReveals = initReveals;
  LVLY.navigateTo = (href) => {
    if (typeof LVLY.__leaveTo !== 'function' || (reduceMotion.matches && !fullscreenElement())) {
      window.location.href = href;
      return;
    }
    LVLY.__leaveTo(href);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShell);
  } else {
    initShell();
  }
})();
