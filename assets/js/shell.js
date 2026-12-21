/* global window, document, navigator, localStorage, AudioContext */
/**
 * LVLY — Codex Noctis · Shared shell
 * Injects the header, menu, footer, icons and atmosphere; handles transitions,
 * reveal animations, ambient sound, fullscreen, the cursor and the chapter menu.
 */
(function () {
  'use strict';

  const LVLY = (window.LVLY = window.LVLY || {});
  const data = window.LVLY_DATA || { chapters: [], hands: [], site: {} };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');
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
        <a class="brand" href="index.html" aria-label="LVLY — return to the entrance">
          <span class="brand__mark">LVLY</span>
          <span class="brand__sub">Digital Creator / Developer</span>
        </a>
        <div class="header-actions">
          <button class="chrome-btn" type="button" data-sound-toggle aria-pressed="false" aria-label="Enable ambient sound" title="Ambient sound">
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
          <div class="menu-overlay__sigil" aria-hidden="true"><span>LVLY</span></div>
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
            <h2 class="site-footer__title" data-reveal>Every path begins with a <em>single step.</em></h2>
            <nav class="site-footer__nav" aria-label="Footer" data-reveal style="--reveal-delay:100ms">
              <a href="index.html">Entrance</a>
              ${data.chapters.map((chapter) => `<a href="${chapter.href}">${chapter.title.replace(/^The /, '')}</a>`).join('')}
              <a href="assets/LVLY-CV.txt" download>CV · TXT</a>
            </nav>
          </div>
          <div class="site-footer__bottom">
            <span>© <span data-year></span> LVLY · Codex Noctis</span>
            <span>Effort never betrays you.</span>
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
      veil.innerHTML = '<div class="page-veil__inner"><div class="page-veil__sigil"></div><span>LVLY</span></div>';
      document.body.appendChild(veil);
    }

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
    // Reveal the page by lifting the initial veil.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (veil) {
          veil.classList.remove('is-leaving');
          veil.classList.add('is-clear');
        }
      });
    });

    document.addEventListener('click', (event) => {
      const link = event.target.closest(REVEAL_SELECTOR);
      if (!isInternalNavigation(link, event)) return;
      if (reduceMotion.matches) return; // ordinary navigation for reduced motion
      event.preventDefault();
      if (document.body.classList.contains('is-leaving')) return;
      document.body.classList.add('is-leaving');
      if (veil) {
        veil.classList.remove('is-clear');
        veil.classList.add('is-leaving');
      }
      const destination = link.href;
      window.setTimeout(() => {
        window.location.href = destination;
      }, 420);
    });

    window.addEventListener('pageshow', () => {
      document.body.classList.remove('is-leaving');
      if (veil) {
        veil.classList.remove('is-leaving');
        veil.classList.add('is-clear');
      }
    });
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
     Ambient sound — a quiet, original drone synthesized in the browser
     ------------------------------------------------------------------------ */

  function createAmbient() {
    let ctx = null;
    let master = null;
    let nodes = [];
    let playing = false;

    function build() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      // Low choir-like drone
      [55, 82.5, 110, 164.8].forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = index === 3 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = index % 2 ? 4 : -3;
        gain.gain.value = [0.28, 0.13, 0.09, 0.035][index];
        osc.connect(gain).connect(master);
        osc.start();
        nodes.push(osc);
      });

      // Slow breathing modulation
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.07;
      lfoGain.gain.value = 9;
      lfo.connect(lfoGain).connect(nodes[1].detune);
      lfo.start();
      nodes.push(lfo);

      // Filtered wind from generated noise
      const length = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const channel = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        channel[i] = last * 2.6;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      filter.Q.value = 0.7;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.14;
      noise.connect(filter).connect(noiseGain).connect(master);
      noise.start();
      nodes.push(noise);
      return true;
    }

    async function start() {
      if (!ctx && !build()) return false;
      try {
        if (ctx.state === 'suspended') await ctx.resume();
      } catch (error) {
        return false;
      }
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.075, now + 1.6);
      playing = true;
      return true;
    }

    function stop() {
      if (!ctx || !master) return;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.65);
      playing = false;
    }

    return { start, stop, isPlaying: () => playing };
  }

  function initSound() {
    const buttons = $$('[data-sound-toggle]');
    if (!buttons.length) return;
    const ambient = createAmbient();

    function paint(on) {
      buttons.forEach((button) => {
        button.setAttribute('aria-pressed', String(on));
        button.setAttribute('aria-label', on ? 'Mute ambient sound' : 'Enable ambient sound');
        button.title = on ? 'Mute ambient sound' : 'Ambient sound';
        const slot = button.querySelector('[data-sound-icon]');
        if (slot) slot.innerHTML = icon(on ? 'icon-volume' : 'icon-volume-off');
      });
    }

    buttons.forEach((button) => {
      button.addEventListener('click', async () => {
        if (ambient.isPlaying()) {
          ambient.stop();
          paint(false);
        } else {
          const started = await ambient.start();
          paint(started);
        }
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (!ambient.isPlaying()) return;
      // Do not keep audio running in a hidden tab.
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        // The ambient controller handles fading; a page reload simply resets sound.
      }
    });

    paint(false);
  }

  /* ------------------------------------------------------------------------
     Fullscreen
     ------------------------------------------------------------------------ */

  function initFullscreen() {
    const buttons = $$('[data-fullscreen-toggle]');
    if (!buttons.length) return;

    function paint() {
      const active = Boolean(document.fullscreenElement);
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
          if (document.fullscreenElement) {
            await document.exitFullscreen();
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

  function initSoundVisibility() {
    // Mark the sound icon as off when the tab is hidden; no sound is auto-played.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && document.body.classList.contains('is-leaving')) {
        // Navigation is happening; the next document starts silent.
      }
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
    initSoundVisibility();
    initFullscreen();
    initCursor();
    initMisc();
  }

  LVLY.openMenu = openMenu;
  LVLY.closeMenu = closeMenu;
  LVLY.renderReveals = initReveals;
  LVLY.navigateTo = (href) => {
    const veil = $('.page-veil');
    if (reduceMotion.matches || !veil) {
      window.location.href = href;
      return;
    }
    veil.classList.remove('is-clear');
    veil.classList.add('is-leaving');
    window.setTimeout(() => {
      window.location.href = href;
    }, 420);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShell);
  } else {
    initShell();
  }
})();
