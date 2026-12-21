/* global window, document, Image, requestAnimationFrame, performance */
/**
 * LVLY — Codex Noctis · Homepage
 * Drives the original 24-frame artwork loop, the six hand hotspots, the hover
 * labels, the touch selection sheet and the cinematic intro.
 */
(function () {
  'use strict';

  const data = window.LVLY_DATA || { chapters: [], hands: [], site: {} };
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const gsap = window.gsap;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointer = window.matchMedia('(hover: none), (pointer: coarse)');
  const compactMedia = window.matchMedia('(max-aspect-ratio: 1/1), (max-height: 560px)');
  // Phones inside the contained layout: matches the media queries on the
  // artwork preloads and the inline selector in index.html.
  const phoneArtMedia = window.matchMedia('(max-width: 640px) and (max-aspect-ratio: 1/1), (max-width: 900px) and (max-height: 560px)');
  const FRAME_COUNT = 24;
  const FRAME_INTERVAL = 125; // 8 fps — slow, breathing movement
  const FRAME_INTERVAL_MOBILE = 160; // a touch slower on phones to lighten decode work
  const FRAME_WINDOW = 4; // decoded frames kept ready ahead of the one on screen
  const FRAME_PARALLEL = 2; // simultaneous image requests while streaming frames
  // The frames keep the same filenames when the artwork is replaced, so the
  // URL carries a version. Bump it here, and in the preloads / inline script
  // of index.html, whenever assets/img/design/background/frame_*.jpg are swapped:
  // browsers then fetch the new files instead of reusing their cached copy.
  const ARTWORK_VERSION = '3';

  // Three frame sets, picked by the viewport:
  // - full-bleed desktop scenes: the 4K frames in assets/img/design/background/
  // - contained tablets / short windows: the 1920×1080 set in assets/img/artwork-compact/
  // - phones (contained, narrow): the 1152×648 WebP set in assets/img/artwork-mobile/,
  //   which is still about 1:1 at phone pixel densities but a quarter of the bytes.
  function frameBase(compact) {
    if (!compact) return 'assets/img/design/background/';
    return phoneArtMedia.matches ? 'assets/img/artwork-mobile/' : 'assets/img/artwork-compact/';
  }

  function frameExt(base) {
    return base === 'assets/img/artwork-mobile/' ? 'webp' : 'jpg';
  }

  const stage = $('.home-stage');
  const scene = $('#scene');
  const art = $('#sceneArt');
  if (!stage || !scene || !art) return;

  const hotspots = $('.hotspots');
  const label = $('#handLabel');
  const sheet = $('#handSheet');
  const tag = $('#handTag');

  const chapterById = (id) => data.chapters.find((chapter) => chapter.id === id);
  const handById = (id) => data.hands.find((hand) => hand.id === id);
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const isCompact = () => compactMedia.matches;
  const usesTouchFlow = () => compactMedia.matches || coarsePointer.matches;

  const state = {
    activeId: null,
    hoveredId: null,
    focusedId: null,
    touchSelectedId: null,
    lastCompact: compactMedia.matches,
    labelToken: 0
  };

  let player = null;

  /* ------------------------------------------------------------------------
     Build the invisible hotspots from the artwork geometry
     ------------------------------------------------------------------------ */

  function buildHotspots() {
    const fragment = document.createDocumentFragment();
    data.hands.forEach((hand) => {
      const chapter = chapterById(hand.id);
      if (!chapter) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hand';
      button.dataset.hand = hand.id;
      button.style.setProperty('--x', `${hand.x}%`);
      button.style.setProperty('--y', `${hand.y}%`);
      button.style.setProperty('--w', `${hand.w}%`);
      button.style.setProperty('--h', `${hand.h}%`);
      button.setAttribute('aria-label', `${chapter.title} — ${chapter.short}. ${chapter.description}`);
      button.innerHTML =
        '<span class="hand__aura" aria-hidden="true"></span>' +
        '<span class="hand__ring" aria-hidden="true"></span>' +
        '<span class="hand__spark" aria-hidden="true"></span>' +
        '<span class="hand__spark" aria-hidden="true"></span>' +
        '<span class="hand__spark" aria-hidden="true"></span>';
      button.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'touch' || usesTouchFlow()) return;
        state.hoveredId = hand.id;
        activate(hand.id, 'hover');
      });
      button.addEventListener('pointerleave', (event) => {
        if (event.pointerType === 'touch') return;
        if (state.hoveredId === hand.id) state.hoveredId = null;
        if (state.focusedId !== hand.id && state.touchSelectedId !== hand.id && !state.hoveredId) {
          deactivate();
        }
      });
      button.addEventListener('focus', () => {
        state.focusedId = hand.id;
        // A tap or click focuses the hand as well; in the touch flow the click
        // handler does the selecting, so leave the visuals and the chime to it
        // instead of playing the plain hover glint first.
        let keyboardFocus = true;
        try { keyboardFocus = button.matches(':focus-visible'); } catch (error) { /* older browsers */ }
        if (!keyboardFocus && usesTouchFlow()) return;
        // Keyboard focus should reveal the label; pointer focus already has hover.
        if (!state.hoveredId || state.focusedId === hand.id) activate(hand.id, 'focus');
      });
      button.addEventListener('blur', () => {
        if (state.focusedId === hand.id) state.focusedId = null;
        if (!state.hoveredId && state.touchSelectedId !== hand.id) deactivate();
      });
      button.addEventListener('click', (event) => {
        const chapter = chapterById(hand.id);
        if (usesTouchFlow() && event.detail > 0 && state.touchSelectedId !== hand.id) {
          event.preventDefault();
          state.touchSelectedId = hand.id;
          activate(hand.id, 'touch');
          return;
        }
        event.preventDefault();
        if (window.LVLY && typeof window.LVLY.navigateTo === 'function') {
          window.LVLY.navigateTo(chapter.href);
        } else {
          window.location.href = chapter.href;
        }
      });
      fragment.appendChild(button);
    });
    hotspots.appendChild(fragment);
  }

  /* ------------------------------------------------------------------------
     Activate / deactivate hands
     ------------------------------------------------------------------------ */

  function setActiveVisual(id) {
    $$('.hand', hotspots).forEach((button) => {
      const active = button.dataset.hand === id;
      button.classList.toggle('is-active', active);
    });
    if (id) {
      const hand = handById(id);
      stage.classList.add('has-active-hand');
      scene.style.setProperty('--hx', `${hand.x}%`);
      scene.style.setProperty('--hy', `${hand.y}%`);
    } else {
      stage.classList.remove('has-active-hand');
    }
  }

  function activate(id, source) {
    const hand = handById(id);
    const chapter = chapterById(id);
    const button = $(`.hand[data-hand="${id}"]`, hotspots);
    if (!hand || !chapter || !button) return;
    const changed = state.activeId !== id;
    state.activeId = id;
    setActiveVisual(id);
    if (player) player.setPaused(true);

    // A small magical glint when a hand is hovered or focused (and a richer
    // one when it is chosen on touch screens). The soundscape handles the
    // details and stays silent while the visitor has sound switched off.
    if (changed && window.LVLY && typeof window.LVLY.sparkle === 'function') {
      window.LVLY.sparkle(source === 'touch' ? 'select' : 'hover');
    }

    if (isCompact()) {
      hideLabel(true);
      showSheet(chapter, source);
      positionTag(button, chapter);
    } else {
      hideSheet();
      showLabel(button, hand, chapter);
      hideTag();
    }
  }

  function deactivate() {
    state.activeId = null;
    state.hoveredId = null;
    state.focusedId = null;
    state.touchSelectedId = null;
    setActiveVisual(null);
    hideLabel();
    hideSheet();
    hideTag();
    if (player) player.setPaused(false);
  }

  /* ------------------------------------------------------------------------
     Desktop hover label
     ------------------------------------------------------------------------ */

  function showLabel(button, hand, chapter) {
    if (!label) return;
    state.labelToken += 1;
    const token = state.labelToken;
    label.dataset.side = hand.side;
    label.querySelector('.hand-label__chapter').textContent = `Chapter ${chapter.roman} · ${chapter.folio}`;
    label.querySelector('.hand-label__title').textContent = chapter.title;
    label.querySelector('.hand-label__desc').textContent = chapter.description;
    label.querySelector('.hand-label__cta-text').textContent = 'Enter the chapter';
    label.setAttribute('aria-hidden', 'false');
    label.classList.add('is-visible');
    positionLabel(button, hand);

    if (gsap && !reduceMotion.matches) {
      gsap.killTweensOf(label);
      gsap.killTweensOf(label.querySelectorAll('.hand-label__inner > *'));
      gsap.fromTo(
        label,
        { autoAlpha: 0, y: 12, filter: 'blur(5px)' },
        { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.46, ease: 'power3.out', overwrite: true }
      );
      gsap.fromTo(
        label.querySelectorAll('.hand-label__inner > *'),
        { y: 9, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, stagger: 0.055, delay: 0.06, ease: 'power2.out', overwrite: true }
      );
    }
    void token;
  }

  function hideLabel(immediate = false) {
    if (!label) return;
    state.labelToken += 1;
    if (gsap && !reduceMotion.matches && !immediate) {
      gsap.killTweensOf(label);
      gsap.to(label, {
        autoAlpha: 0,
        y: 7,
        duration: 0.24,
        ease: 'power2.in',
        overwrite: true,
        onComplete: () => {
          if (!state.activeId && !isCompact()) {
            label.classList.remove('is-visible');
            label.setAttribute('aria-hidden', 'true');
          }
        }
      });
    } else {
      if (gsap) {
        gsap.killTweensOf(label);
        gsap.set(label, { clearProps: 'opacity,visibility,transform,filter' });
      }
      label.classList.remove('is-visible');
      label.style.opacity = '';
      label.style.visibility = '';
      label.setAttribute('aria-hidden', 'true');
    }
  }

  function positionLabel(button, hand) {
    if (!label) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const header = $('#lvly-header');
    const headerBottom = header ? header.getBoundingClientRect().bottom : 80;
    const rect = button.getBoundingClientRect();
    const labelW = label.offsetWidth;
    const labelH = label.offsetHeight;
    const margin = clamp(vw * 0.018, 12, 28);
    const instruction = $('.home-instruction');
    const instructionTop = instruction ? instruction.getBoundingClientRect().top : vh - 60;

    let x = hand.side === 'left' ? margin : vw - labelW - margin;
    let y;
    if (hand.place === 'above') {
      y = rect.top - labelH + rect.height * 0.08;
    } else {
      y = rect.bottom - rect.height * 0.05;
    }
    x = clamp(x, margin, vw - labelW - margin);
    y = clamp(y, headerBottom + 10, Math.max(headerBottom + 10, instructionTop - labelH - 12));
    label.style.left = `${Math.round(x)}px`;
    label.style.top = `${Math.round(y)}px`;
  }

  /* ------------------------------------------------------------------------
     Touch / compact tag + bottom sheet
     ------------------------------------------------------------------------ */

  function positionTag(button, chapter) {
    if (!tag) return;
    tag.textContent = `${chapter.roman} · ${chapter.title}`;
    tag.classList.add('is-visible');
    tag.setAttribute('aria-hidden', 'false');
    const rect = button.getBoundingClientRect();
    const tagW = tag.offsetWidth;
    const tagH = tag.offsetHeight;
    const vw = window.innerWidth;
    const header = $('#lvly-header');
    const minTop = (header ? header.getBoundingClientRect().bottom : 60) + 6;
    let x = clamp(rect.left + rect.width / 2 - tagW / 2, 8, vw - tagW - 8);
    let y = rect.top - tagH - 8;
    if (y < minTop) y = rect.bottom + 8;
    tag.style.left = `${Math.round(x)}px`;
    tag.style.top = `${Math.round(y)}px`;
  }

  function hideTag() {
    if (!tag) return;
    tag.classList.remove('is-visible');
    tag.setAttribute('aria-hidden', 'true');
  }

  function showSheet(chapter, source) {
    if (!sheet) return;
    sheet.querySelector('.hand-sheet__chapter').textContent = `Chapter ${chapter.roman} · ${chapter.folio}`;
    sheet.querySelector('.hand-sheet__title').textContent = chapter.title;
    sheet.querySelector('.hand-sheet__desc').textContent = chapter.description;
    const cta = sheet.querySelector('.hand-sheet__cta');
    if (cta) {
      cta.href = chapter.href;
      cta.setAttribute('aria-label', `Enter ${chapter.title}`);
    }
    sheet.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    if (source === 'focus') {
      // Keep focus on the hand for keyboard users; the sheet is announced visually.
      sheet.dataset.source = 'focus';
    } else {
      delete sheet.dataset.source;
    }
  }

  function hideSheet() {
    if (!sheet) return;
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
  }

  function initSheet() {
    if (!sheet) return;
    const close = sheet.querySelector('.hand-sheet__close');
    if (close) {
      close.addEventListener('click', () => {
        const active = state.activeId;
        deactivate();
        const handButton = active ? $(`.hand[data-hand="${active}"]`, hotspots) : null;
        if (handButton) handButton.focus({ preventScroll: true });
      });
    }
    // Tapping the empty stage dismisses the current selection on touch layouts.
    document.addEventListener('pointerdown', (event) => {
      if (!state.activeId || !isCompact()) return;
      if (event.target.closest('.hand') || event.target.closest('.hand-sheet')) return;
      deactivate();
    });
  }

  /* ------------------------------------------------------------------------
     Original artwork frame sequence
     ------------------------------------------------------------------------ */

  function createFramePlayer() {
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
    const saveData = Boolean(connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || '')));
    let base = frameBase(compactMedia.matches);
    const entries = [];
    let index = 0;
    let paused = false;
    let last = 0;
    let raf = 0;
    let started = false;
    let preloadTimer = 0;
    let loading = 0;
    let showing = 0; // index of the visible layer
    let swapping = false; // the hidden layer is decoding the next frame
    let swapToken = 0;

    // Two stacked copies of the artwork take turns. The visible one is never
    // touched while the next frame is fetched and decoded in the hidden one,
    // then they trade places in a single paint. Re-pointing one <img> at each
    // new frame left it blank for a moment while the next 4K frame decoded,
    // which read as a black flicker between frames.
    const layers = [art];
    if (art.parentNode) {
      const buffer = art.cloneNode(false);
      buffer.removeAttribute('id');
      buffer.removeAttribute('src');
      buffer.removeAttribute('fetchpriority');
      buffer.className = 'scene__art scene__art--layer';
      buffer.alt = '';
      buffer.setAttribute('aria-hidden', 'true');
      art.parentNode.insertBefore(buffer, art.nextSibling);
      layers.push(buffer);
    }

    function srcFor(i) {
      return `${base}frame_${String(i + 1).padStart(3, '0')}.${frameExt(base)}?v=${ARTWORK_VERSION}`;
    }

    // Show frame `i` by decoding it on the hidden layer and, once it is ready,
    // bringing that layer to the front; the old frame stays visible until then.
    function show(i) {
      const frontIdx = showing;
      const backIdx = 1 - frontIdx;
      const back = layers[backIdx];
      if (!back) return;
      const token = ++swapToken;
      swapping = true;
      back.src = entries[i].src;
      const commit = () => {
        if (token !== swapToken) return;
        swapping = false;
        back.classList.add('is-front');
        layers[frontIdx].classList.remove('is-front');
        showing = backIdx;
      };
      if (typeof back.decode === 'function') {
        back.decode().then(commit, () => {
          // Could not be decoded: stop waiting so a later tick can try again.
          if (token === swapToken) swapping = false;
        });
      } else {
        commit();
      }
    }

    function resetCache() {
      window.clearTimeout(preloadTimer);
      loading = 0;
      entries.length = 0;
      for (let i = 0; i < FRAME_COUNT; i += 1) {
        entries.push({ src: srcFor(i), state: i === 0 ? 'ready' : 'idle', img: null });
      }
      index = 0;
      last = performance.now();
    }

    function release(entry) {
      entry.state = 'idle';
      entry.img = null;
    }

    function request(i) {
      const entry = entries[i];
      if (entry.state !== 'idle') return;
      entry.state = 'loading';
      loading += 1;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        loading -= 1;
        entry.state = 'ready';
        entry.img = img;
        pump();
      };
      img.onerror = () => {
        loading -= 1;
        entry.state = 'idle';
        // Try again on a later lap rather than hammering a missing frame.
        window.setTimeout(pump, 1500);
      };
      img.src = entry.src;
    }

    // Stream frames instead of downloading all 24 at once, and keep only a
    // short runway of decoded frames around the one on screen so the 4K
    // artwork never holds two dozen bitmaps in memory at the same time.
    // Frames further back are dropped and re-read from the browser cache when
    // the loop comes around again.
    function pump() {
      if (saveData || reduceMotion.matches) return;
      const keep = FRAME_WINDOW + 1;
      for (let i = 0; i < FRAME_COUNT; i += 1) {
        const ahead = (i - index + FRAME_COUNT) % FRAME_COUNT;
        if (entries[i].state === 'ready' && ahead > keep) release(entries[i]);
      }
      for (let step = 1; step <= FRAME_WINDOW && loading < FRAME_PARALLEL; step += 1) {
        const i = (index + step) % FRAME_COUNT;
        if (entries[i].state === 'idle') request(i);
      }
    }

    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!started) return;
      const blocked = paused || document.hidden || reduceMotion.matches || state.activeId || document.body.classList.contains('menu-open');
      if (blocked) {
        last = now;
        return;
      }
      const interval = base === 'assets/img/artwork-mobile/' ? FRAME_INTERVAL_MOBILE : FRAME_INTERVAL;
      if (now - last < interval) return;
      last = now;
      for (let step = 1; step <= FRAME_COUNT; step += 1) {
        const next = (index + step) % FRAME_COUNT;
        if (entries[next].state === 'ready') {
          if (next !== index && !swapping) {
            index = next;
            show(index);
          }
          pump();
          break;
        }
      }
    }

    resetCache();
    raf = requestAnimationFrame(tick);

    return {
      /** Point the visible layer at the right frame set straight away and queue the first few frames. */
      prepare() {
        if (art.getAttribute('src') !== entries[0].src) art.src = entries[0].src;
        preloadTimer = window.setTimeout(pump, 140);
      },
      /** Swap between the 4K and compact frame sets when the layout mode changes (e.g. a tablet rotating). */
      syncLayout() {
        const nextBase = frameBase(compactMedia.matches);
        if (nextBase === base) return;
        base = nextBase;
        swapToken += 1;
        swapping = false;
        resetCache();
        // Decode the new set's first frame on the hidden layer and bring it
        // forward when ready, so the old frame stays up until then.
        show(0);
        preloadTimer = window.setTimeout(pump, 140);
      },
      start() {
        started = true;
        last = performance.now();
      },
      setPaused(value) {
        paused = value;
      },
      destroy() {
        window.clearTimeout(preloadTimer);
        cancelAnimationFrame(raf);
      }
    };
  }

  /* ------------------------------------------------------------------------
     Parallax, dust and opening reveal
     ------------------------------------------------------------------------ */

  function initParallax() {
    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    function paint() {
      raf = 0;
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      scene.style.setProperty('--px', `${currentX.toFixed(2)}px`);
      scene.style.setProperty('--py', `${currentY.toFixed(2)}px`);
      if (Math.abs(targetX - currentX) > 0.08 || Math.abs(targetY - currentY) > 0.08) {
        raf = requestAnimationFrame(paint);
      }
    }

    stage.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || isCompact() || reduceMotion.matches) return;
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      targetX = nx * -16;
      targetY = ny * -10;
      if (!raf) raf = requestAnimationFrame(paint);
    });

    stage.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!raf) raf = requestAnimationFrame(paint);
    });
  }

  function initDust() {
    const dust = $('.home-dust');
    if (!dust || reduceMotion.matches) return;
    const particles = [
      [8, 62, 17, 0, 12], [18, 78, 21, 3, -18], [29, 84, 15, 6, 9], [41, 90, 24, 1, -10],
      [56, 86, 19, 4, 16], [67, 92, 22, 8, -14], [79, 82, 16, 2, 10], [91, 74, 20, 5, -12],
      [13, 40, 25, 7, 8], [88, 36, 23, 9, -9], [49, 72, 18, 11, 6], [73, 58, 26, 12, -7]
    ];
    dust.innerHTML = particles
      .map(
        ([left, top, dur, delay, drift]) =>
          `<i style="left:${left}%;top:${top}%;--dur:${dur}s;--delay:-${delay}s;--drift:${drift}px"></i>`
      )
      .join('');
  }

  function wait(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function playIntro() {
    if (!gsap || reduceMotion.matches) return;
    gsap.killTweensOf('.home-intro__eyebrow, .home-intro h1, .home-intro__sub, .home-instruction, .hand');
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.home-intro__eyebrow', { opacity: 0, y: -12, duration: 0.9 }, 0.05)
      .from('.home-intro h1', { opacity: 0, y: -14, filter: 'blur(7px)', duration: 1.15 }, 0.16)
      .from('.home-intro__sub', { opacity: 0, y: -8, duration: 0.95 }, 0.36)
      .from('.home-instruction', { opacity: 0, y: 14, duration: 0.95 }, 0.6)
      .from('.hand', { opacity: 0, duration: 1.2, stagger: 0.08 }, 0.52);
  }

  async function revealPage() {
    try {
      // The artwork and the opening thorn transition decode in parallel; the
      // intro choreography begins as soon as the artwork is paint-ready.
      await Promise.race([art.decode ? art.decode().catch(() => {}) : Promise.resolve(), wait(1600)]);
    } catch (error) {
      // The artwork stays visible even if decode() is unsupported.
    }
    // Let the opening thorn ring part a little before the intro choreography
    // starts, so the hands and title animate into view rather than behind it.
    if (!reduceMotion.matches) await wait(420);
    stage.classList.add('is-ready');
    playIntro();
    if (player) player.start();
  }

  /* ------------------------------------------------------------------------
     Resize / viewport transitions
     ------------------------------------------------------------------------ */

  function initResize() {
    let timer = 0;
    const handle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const compact = isCompact();
        const modeChanged = compact !== state.lastCompact;
        if (modeChanged) {
          state.lastCompact = compact;
          deactivate();
        }
        // Picks up any frame-set change (desktop ↔ compact ↔ mobile); a no-op
        // when the base directory stays the same.
        if (player) player.syncLayout();
        if (modeChanged) return;
        if (!state.activeId) return;
        const button = $(`.hand[data-hand="${state.activeId}"]`, hotspots);
        const hand = handById(state.activeId);
        const chapter = chapterById(state.activeId);
        if (!button || !hand || !chapter) return;
        if (compact) positionTag(button, chapter);
        else positionLabel(button, hand);
      }, 90);
    };
    window.addEventListener('resize', handle);
    window.addEventListener('scroll', handle, { passive: true });
    if (compactMedia.addEventListener) compactMedia.addEventListener('change', handle);
    if (phoneArtMedia.addEventListener) phoneArtMedia.addEventListener('change', handle);
  }

  function init() {
    buildHotspots();
    initDust();
    initSheet();
    initParallax();
    initResize();
    player = createFramePlayer();
    if (reduceMotion.matches) {
      // Keep the first frame as a still artwork for reduced-motion visitors.
      const stillBase = frameBase(compactMedia.matches);
      art.src = `${stillBase}frame_001.${frameExt(stillBase)}?v=${ARTWORK_VERSION}`;
    } else {
      player.prepare();
    }
    revealPage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
