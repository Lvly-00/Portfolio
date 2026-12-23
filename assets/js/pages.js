/* global window, document, navigator, sessionStorage, IntersectionObserver */
/**
 * LVLY — Codex Noctis · Chapter pages
 * Chapter pager, collection filters, certificates gallery, lightbox gallery,
 * contact form, paper stack, resume printing.
 */
(function () {
  'use strict';

  const LVLY = (window.LVLY = window.LVLY || {});
  const data = window.LVLY_DATA || { chapters: [], site: {} };
  const site = data.site || {};
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pad = (value) => String(value).padStart(2, '0');
  const escapeHtml = (value) =>
    String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  /* ------------------------------------------------------------------------
     Chapter pager
     ------------------------------------------------------------------------ */

  function hydratePager() {
    const host = $('#chapterPager');
    if (!host || !LVLY.chapters || LVLY.chapters.length < 2) return;
    const current = LVLY.chapterByFile && LVLY.chapterByFile();
    if (!current) return;
    const chapters = LVLY.chapters;
    const index = chapters.findIndex((chapter) => chapter.id === current.id);
    const prev = chapters[(index - 1 + chapters.length) % chapters.length];
    const next = chapters[(index + 1) % chapters.length];
    const icon = (name) => (LVLY.icon ? LVLY.icon(name) : '');

    host.innerHTML = `
      <a class="chapter-pager__link chapter-pager__link--prev" href="${prev.href}" rel="prev">
        <small>Previous · Chapter ${prev.roman}</small>
        <span>${icon('icon-chevron-left')}${prev.title}</span>
      </a>
      <a class="chapter-pager__home" href="index.html">Return to the hands</a>
      <a class="chapter-pager__link chapter-pager__link--next" href="${next.href}" rel="next">
        <small>Next · Chapter ${next.roman}</small>
        <span>${next.title}${icon('icon-chevron-right')}</span>
      </a>`;
  }

  /* ------------------------------------------------------------------------
     Certificates gallery (certificates.html)
     Cards and filter buttons are built from window.LVLY_CERTIFICATES
     (assets/js/certificates.js) before the filters and lightbox attach.
     ------------------------------------------------------------------------ */

  function initCertificates() {
    const grid = $('[data-certificates-grid]');
    if (!grid) return;
    const source = window.LVLY_CERTIFICATES || {};
    const items = Array.isArray(source.items) ? source.items : [];
    const labels = source.categories || {};
    const group = $('[data-filter-group="certificates"]');
    const result = $('[data-filter-result="certificates"]');
    const empty = $('[data-certificates-empty]');
    const icon = (name) => (LVLY.icon ? LVLY.icon(name) : '');

    const labelFor = (token) =>
      labels[token] || String(token).replace(/[-_]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
    const tokensOf = (item) =>
      (Array.isArray(item.categories) ? item.categories : [item.categories]).filter(Boolean).map(String);

    if (!items.length) {
      if (empty) empty.hidden = false;
      if (group) group.hidden = true;
      if (result) result.hidden = true;
      return;
    }

    // Filter buttons: "All Certificates" plus every category that has an entry.
    if (group) {
      const used = [];
      items.forEach((item) => tokensOf(item).forEach((token) => {
        if (!used.includes(token)) used.push(token);
      }));
      const ordered = Object.keys(labels).filter((token) => used.includes(token));
      used.forEach((token) => {
        if (!ordered.includes(token)) ordered.push(token);
      });
      group.innerHTML = [
        '<button class="filter-btn is-active" type="button" data-filter="all" aria-pressed="true">All Certificates <span class="filter-btn__count"></span></button>',
        ...ordered.map(
          (token) =>
            `<button class="filter-btn" type="button" data-filter="${escapeHtml(token)}" aria-pressed="false">${escapeHtml(labelFor(token))} <span class="filter-btn__count"></span></button>`
        )
      ].join('');
    }

    // Each certificate has its own rank and frame style. Higher-value entries
    // (champions and course completions) get larger tiles and richer frames;
    // lower-value ones (a short Excel project, participation, webinars) stay small.
    const TIERS = {
      'api-security-fundamentals-25': 'laurel',
      'api-documentation-best-practices': 'laurel',
      'ai-application-exploitability': 'laurel',
      'cisco-cybersecurity-defense-analyst': 'laurel',
      'getting-started-with-microsoft-excel': 'simple',
      'seen-2026-cyber-rumble': 'laurel',
      'psite-ircite-2026-short-animation': 'champion',
      'hackforgov-2025-first-runner-up': 'laurel',
      'regional-cyber-conference-2025-champion': 'champion',
      'hackercup-2026': 'simple',
      'central-luzon-ctf-2026': 'classic',
      'hackforgov-2025-participation': 'simple',
      'regional-cyber-conference-2025-participation': 'simple',
      'trend-micro-uctf-preliminary': 'simple',
      'dont-make-it-easy-for-them-webinar': 'simple',
      'piccon-2026': 'simple',
      'cybersecurity-awareness-seminar': 'simple'
    };
    const TIER_SIZE = { champion: 'xl', laurel: 'lg', classic: 'md', simple: 'sm' };

    // The wall shows only the framed scans. Titles, dates, and descriptions
    // stay on the lightbox trigger for accessibility and the full-size view.
    grid.innerHTML = items
      .map((item) => {
        const tokens = tokensOf(item);
        const label = tokens.map(labelFor).join(' · ');
        const title = item.title || 'Untitled Certificate';
        const issuer = item.issuer || '';
        const date = item.date || '';
        const description = item.description || '';
        const image = String(item.image || '').trim();
        const desc = [issuer, date].filter(Boolean).join(' · ') + (description ? `. ${description}` : '');
        const category = [label, date].filter(Boolean).join(' · ');
        const tier = TIERS[item.id] || 'classic';
        const size = TIER_SIZE[tier];
        const frame = image
          ? `<button class="cert-card__frame" type="button" data-lightbox data-lightbox-group="certificates" data-frame="${tier}" data-full="${escapeHtml(image)}" data-title="${escapeHtml(title)}" data-category="${escapeHtml(category)}" data-desc="${escapeHtml(desc)}" aria-label="Open certificate: ${escapeHtml(title)}">
              <img src="${escapeHtml(image)}" alt="Certificate: ${escapeHtml(title)}" decoding="async">
              <span class="cert-card__expand" aria-hidden="true">${icon('icon-expand')}</span>
            </button>`
          : '<div class="cert-card__frame cert-card__frame--empty" aria-hidden="true"></div>';
        return `
          <article class="cert-card cert-card--${size}" data-cert-id="${escapeHtml(item.id || '')}" data-frame="${tier}" data-reveal data-categories="${escapeHtml(tokens.join(' '))}">
            ${frame}
          </article>`;
      })
      .join('');

    // A missing or broken scan falls back to an empty framed slot, so the
    // wall never shows a broken-image icon.
    $$('img', grid).forEach((img) => {
      img.addEventListener(
        'error',
        () => {
          const frame = img.closest('.cert-card__frame');
          if (!frame) return;
          frame.outerHTML = '<div class="cert-card__frame cert-card__frame--empty" aria-hidden="true"></div>';
          scheduleLayout();
        },
        { once: true }
      );
    });

    // Compose the Thorn Rose frame overlay around each card at its current size.
    const drawFrames = (cards) => {
      const frames = window.LVLY_FRAMES;
      if (!frames) return;
      cards.forEach((card) => {
        if (card.classList.contains('is-filtered')) return;
        const btn = card.querySelector('.cert-card__frame');
        if (!btn) return;
        const w = Math.round(btn.clientWidth);
        const h = Math.round(btn.clientHeight);
        if (!w || !h) return;
        const stamp = `${w}x${h}`;
        if (btn.dataset.frameSize === stamp && btn.querySelector('.cert-card__frame-art')) return;
        btn.dataset.frameSize = stamp;
        const svg = frames.buildSvg(w, h, card.dataset.certId || card.dataset.frame, card.dataset.frame || 'classic');
        const old = btn.querySelector('.cert-card__frame-art');
        if (old) old.outerHTML = svg;
        else btn.insertAdjacentHTML('afterbegin', svg);
      });
    };

    // Masonry wall: tiles keep their scan's proportions, step between small,
    // medium, large, and extra-large widths by rank, and are packed into the
    // shortest free slot (least wasted gap first) so the collage fills the
    // full width without a centred column or gaps.
    const SIZE_SPANS = {
      desktop: { xl: 10, lg: 8, md: 6, sm: 4 },
      tablet: { xl: 6, lg: 5, md: 4, sm: 3 }
    };
    let frameId = 0;
    const spanOf = (card, map) => {
      if (card.classList.contains('cert-card--xl')) return map.xl;
      if (card.classList.contains('cert-card--lg')) return map.lg;
      if (card.classList.contains('cert-card--md')) return map.md;
      return map.sm;
    };
    const layoutWall = () => {
      frameId = 0;
      const cards = $$('.cert-card', grid);
      if (window.matchMedia('(max-width: 719px)').matches) {
        cards.forEach((card) => {
          card.style.removeProperty('position');
          card.style.removeProperty('width');
          card.style.removeProperty('left');
          card.style.removeProperty('top');
        });
        grid.style.removeProperty('height');
        window.requestAnimationFrame(() => drawFrames(cards));
        return;
      }
      const tablet = window.matchMedia('(max-width: 1100px)').matches;
      const columns = tablet ? 14 : 24;
      const map = tablet ? SIZE_SPANS.tablet : SIZE_SPANS.desktop;
      const gap = parseFloat(window.getComputedStyle(grid).columnGap) || 12;
      const width = grid.clientWidth;
      const columnWidth = (width - gap * (columns - 1)) / columns;
      const active = cards.filter((card) => !card.classList.contains('is-filtered'));

      active.forEach((card) => {
        const span = spanOf(card, map);
        card.style.position = 'absolute';
        card.style.width = `${columnWidth * span + gap * (span - 1)}px`;
        card.style.left = '0px';
        card.style.top = '0px';
      });

      const heights = active.map((card) => card.getBoundingClientRect().height);
      const bottoms = new Array(columns).fill(0);
      let wallHeight = 0;

      active.forEach((card, index) => {
        const span = spanOf(card, map);
        let bestX = 0;
        let bestY = Infinity;
        let bestWaste = Infinity;
        for (let x = 0; x <= columns - span; x += 1) {
          let y = 0;
          for (let k = x; k < x + span; k += 1) if (bottoms[k] > y) y = bottoms[k];
          let waste = 0;
          for (let k = x; k < x + span; k += 1) waste += y - bottoms[k];
          const lower = y < bestY - 0.5;
          const sameRow = Math.abs(y - bestY) <= 0.5;
          if (lower || (sameRow && (waste < bestWaste - 0.5 || (Math.abs(waste - bestWaste) <= 0.5 && x < bestX)))) {
            bestY = y;
            bestX = x;
            bestWaste = waste;
          }
        }
        card.style.left = `${bestX * (columnWidth + gap)}px`;
        card.style.top = `${bestY}px`;
        const bottom = bestY + heights[index] + gap;
        for (let k = bestX; k < bestX + span; k += 1) bottoms[k] = bottom;
        if (bottom - gap > wallHeight) wallHeight = bottom - gap;
      });

      grid.style.height = `${Math.ceil(wallHeight)}px`;
      drawFrames(active);
    };
    const scheduleLayout = () => {
      if (!frameId) frameId = window.requestAnimationFrame(layoutWall);
    };

    $$('img', grid).forEach((img) => {
      if (img.complete) return;
      img.addEventListener('load', scheduleLayout, { once: true });
    });
    window.addEventListener('resize', scheduleLayout);
    window.addEventListener('lvly:filter', scheduleLayout);
    window.addEventListener('load', scheduleLayout);
    scheduleLayout();
  }

  /* ------------------------------------------------------------------------
     Collection filters (projects, artifacts, certificates)
     ------------------------------------------------------------------------ */

  function initFilters() {
    $$('[data-filter-group]').forEach((group) => {
      const name = group.dataset.filterGroup;
      const scope = $(`[data-filter-scope="${name}"]`) || document;
      const buttons = $$('[data-filter]', group);
      const items = $$('[data-categories]', scope);
      const result = $(`[data-filter-result="${name}"]`) || $('[data-filter-result]');
      const noun = group.dataset.filterNoun || 'entries';
      if (!buttons.length || !items.length) return;

      const categoriesOf = (item) => (item.dataset.categories || '').split(/\s+/).filter(Boolean);
      const labelOf = (button) => {
        const clone = button.cloneNode(true);
        const count = clone.querySelector('.filter-btn__count');
        if (count) count.remove();
        return clone.textContent.trim();
      };

      buttons.forEach((button) => {
        const token = button.dataset.filter;
        const count = token === 'all' ? items.length : items.filter((item) => categoriesOf(item).includes(token)).length;
        const slot = $('.filter-btn__count', button);
        if (slot) slot.textContent = pad(count);
      });

      const apply = (token, activeButton) => {
        let shown = 0;
        items.forEach((item) => {
          const match = token === 'all' || categoriesOf(item).includes(token);
          item.classList.toggle('is-filtered', !match);
          if (match) shown += 1;
        });
        // Group wrappers (e.g. Project AERIS section, Commissioned section) hide when emptied.
        $$('[data-filter-section]', scope).forEach((section) => {
          const anyVisible = $$('[data-categories]', section).some((item) => !item.classList.contains('is-filtered'));
          section.hidden = !anyVisible;
        });
        buttons.forEach((button) => {
          const on = button === activeButton;
          button.classList.toggle('is-active', on);
          button.setAttribute('aria-pressed', String(on));
        });
        if (result) {
          const suffix = token === 'all' ? '' : ` · ${labelOf(activeButton)}`;
          result.textContent = `Showing ${pad(shown)} of ${pad(items.length)} ${noun}${suffix}`;
        }
        // Let the certificate wall re-pack after a filter change.
        window.dispatchEvent(new CustomEvent('lvly:filter'));
        // If the lightbox is open on a now-hidden plate, move to a visible one.
        if (window.LVLY_LIGHTBOX && window.LVLY_LIGHTBOX.isOpen()) window.LVLY_LIGHTBOX.refresh();
      };

      buttons.forEach((button) => {
        button.addEventListener('click', () => apply(button.dataset.filter, button));
      });
    });
  }

  /* ------------------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------------------ */

  function initLightbox() {
    const triggers = $$('[data-lightbox]');
    if (!triggers.length) return;

    const box = document.createElement('div');
    box.className = 'lightbox';
    box.id = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Preview');
    box.setAttribute('aria-hidden', 'true');
    const icon = (name) => (LVLY.icon ? LVLY.icon(name) : '');
    box.innerHTML = `
      <div class="lightbox__frame" role="document">
        <button class="lightbox__btn lightbox__close" type="button" data-lightbox-close aria-label="Close preview">
          ${icon('icon-close')}
        </button>
        <div class="lightbox__stage" data-lightbox-backdrop>
          <div class="lightbox__plate" data-lightbox-plate>
            <img class="lightbox__image" data-lightbox-image alt="" decoding="async">
            <div class="cert-card__frame-art" data-lightbox-art aria-hidden="true"></div>
          </div>
          <div class="lightbox__player" data-lightbox-player hidden>
            <iframe data-lightbox-iframe title="" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
          </div>
        </div>
        <div class="lightbox__meta">
          <div>
            <small data-lightbox-category></small>
            <h2 class="lightbox__title" data-lightbox-title></h2>
            <p class="lightbox__desc" data-lightbox-desc></p>
          </div>
          <div class="lightbox__controls">
            <button class="lightbox__btn" type="button" data-lightbox-prev aria-label="Previous plate">${icon('icon-chevron-left')}</button>
            <span class="lightbox__count" data-lightbox-count aria-live="polite"></span>
            <button class="lightbox__btn" type="button" data-lightbox-next aria-label="Next plate">${icon('icon-chevron-right')}</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(box);

    const image = $('[data-lightbox-image]', box);
    const plate = $('[data-lightbox-plate]', box);
    const art = $('[data-lightbox-art]', box);
    const meta = $('.lightbox__meta', box);
    const player = $('[data-lightbox-player]', box);
    const iframe = $('[data-lightbox-iframe]', box);
    const category = $('[data-lightbox-category]', box);
    const title = $('[data-lightbox-title]', box);
    const desc = $('[data-lightbox-desc]', box);
    const count = $('[data-lightbox-count]', box);
    const prevBtn = $('[data-lightbox-prev]', box);
    const nextBtn = $('[data-lightbox-next]', box);
    const closeBtn = $('[data-lightbox-close]', box);

    let groupName = null;
    let visible = [];
    let index = 0;
    let open = false;
    let lastFocus = null;
    let previousOverflow = '';

    const groupFor = (name) => triggers.filter((el) => (el.dataset.lightboxGroup || 'default') === name && !el.classList.contains('is-filtered') && !el.closest('.is-filtered'));

    const payload = (el) => {
      const img = $('img', el);
      return {
        src: el.dataset.full || (img && img.getAttribute('src')) || el.getAttribute('href') || '',
        video: el.dataset.video || '',
        frame: el.dataset.frame || '',
        alt: (img && img.getAttribute('alt')) || el.dataset.title || '',
        title: el.dataset.title || (img && img.getAttribute('alt')) || 'Untitled',
        category: el.dataset.category || '',
        desc: el.dataset.desc || ''
      };
    };

    // Certificates open inside the same Thorn Rose frame as the wall, scaled to
    // fill the window. The plate keeps the frame artwork's opening proportions
    // around the scan; the artwork itself is re-composed at the plate's size.
    const FRAME_INSET = (window.LVLY_FRAMES && window.LVLY_FRAMES.INSET) || { x: 0.0996, top: 0.1157, bottom: 0.1032 };

    function sizePlate() {
      const frames = window.LVLY_FRAMES;
      const tier = plate.dataset.frame;
      if (!frames || !tier || !image.naturalWidth || !image.naturalHeight) return;
      const style = window.getComputedStyle(box);
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const reserve = meta.offsetHeight + 8;
      const availW = Math.max(200, box.clientWidth - padX);
      const availH = Math.max(200, box.clientHeight - padY - reserve);
      const openW = 1 - FRAME_INSET.x * 2;
      const heightPerWidth = openW / (image.naturalWidth / image.naturalHeight) + FRAME_INSET.top + FRAME_INSET.bottom;
      const w = Math.floor(Math.max(160, Math.min(availW, 1500, availH / heightPerWidth)));
      const h = Math.round(w * heightPerWidth);
      plate.style.width = `${w}px`;
      plate.style.padding = `${(w * FRAME_INSET.top).toFixed(2)}px ${(w * FRAME_INSET.x).toFixed(2)}px ${(w * FRAME_INSET.bottom).toFixed(2)}px`;
      art.innerHTML = frames.buildSvg(w, h, 'lightbox', tier);
    }

    function clearPlate() {
      box.classList.remove('is-framed');
      plate.removeAttribute('data-frame');
      plate.style.removeProperty('width');
      plate.style.removeProperty('padding');
      art.innerHTML = '';
    }

    image.addEventListener('load', () => {
      if (box.classList.contains('is-framed')) sizePlate();
    });

    function stopVideo() {
      player.hidden = true;
      if (iframe.hasAttribute('src')) iframe.removeAttribute('src');
    }

    function paint() {
      const item = visible[index];
      if (!item) return;
      const info = payload(item);
      if (info.video) {
        // Video entries play inside an iframe (Google Drive /preview); the
        // image is hidden so the player can fill the stage.
        image.hidden = true;
        image.removeAttribute('src');
        image.alt = '';
        player.hidden = false;
        if (iframe.getAttribute('src') !== info.video) iframe.src = info.video;
        iframe.title = `${info.title} — video player`;
        box.setAttribute('aria-label', 'Video player');
        clearPlate();
      } else {
        stopVideo();
        image.hidden = false;
        image.src = info.src;
        image.alt = info.alt;
        if (info.frame) {
          // Certificates: framed and text-free, filling the window.
          if (!box.classList.contains('is-framed')) box.classList.add('is-framed');
          plate.dataset.frame = info.frame;
          box.setAttribute('aria-label', 'Certificate preview');
          sizePlate();
        } else {
          clearPlate();
          box.setAttribute('aria-label', 'Plate preview');
        }
      }
      category.textContent = info.category;
      title.textContent = info.title;
      desc.textContent = info.desc;
      count.textContent = `${pad(index + 1)} / ${pad(visible.length)}`;
      const multiple = visible.length > 1;
      prevBtn.hidden = !multiple;
      nextBtn.hidden = !multiple;
    }

    function step(direction) {
      if (visible.length < 2) return;
      index = (index + direction + visible.length) % visible.length;
      paint();
    }

    function refresh() {
      if (!open) return;
      const currentTrigger = visible[index];
      visible = groupFor(groupName);
      if (!visible.length) {
        close();
        return;
      }
      const kept = visible.indexOf(currentTrigger);
      index = kept >= 0 ? kept : Math.min(index, visible.length - 1);
      paint();
    }

    function openAt(trigger) {
      groupName = trigger.dataset.lightboxGroup || 'default';
      visible = groupFor(groupName);
      index = Math.max(0, visible.indexOf(trigger));
      lastFocus = document.activeElement;
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      paint();
      box.classList.add('is-open');
      box.setAttribute('aria-hidden', 'false');
      open = true;
      window.setTimeout(() => closeBtn.focus({ preventScroll: true }), 60);
    }

    function close() {
      if (!open) return;
      open = false;
      stopVideo();
      box.classList.remove('is-open');
      box.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = previousOverflow;
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
    }

    function trapFocus(event) {
      if (event.key !== 'Tab') return;
      const focusable = $$('button:not([hidden]):not([disabled])', box).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        openAt(trigger);
      });
    });

    box.addEventListener('click', (event) => {
      if (event.target.closest('[data-lightbox-close]')) close();
      else if (event.target.closest('[data-lightbox-prev]')) step(-1);
      else if (event.target.closest('[data-lightbox-next]')) step(1);
      else if (event.target.closest('[data-lightbox-backdrop]')) {
        // Clicking the dark stage around the plate or player closes it; clicking the piece itself does not.
        if (event.target.tagName !== 'IMG' && !event.target.closest('[data-lightbox-player]')) close();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (!open) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
      } else {
        trapFocus(event);
      }
    });

    window.addEventListener('resize', () => {
      if (open && box.classList.contains('is-framed')) sizePlate();
    });

    window.LVLY_LIGHTBOX = { isOpen: () => open, refresh, close };
  }

  /* ------------------------------------------------------------------------
     Copy-email controls — the "copy" button beside the direct address
     ------------------------------------------------------------------------ */

  function initCopyEmail() {
    const email = site.email || '';
    const copyStatus = $('.copy-status');
    if (!email || !copyStatus) return;

    async function copyEmail() {
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch (error) { copied = false; }
      if (!copied) {
        try {
          const helper = document.createElement('textarea');
          helper.value = email;
          helper.setAttribute('readonly', '');
          helper.style.position = 'fixed';
          helper.style.left = '-9999px';
          document.body.appendChild(helper);
          helper.select();
          copied = document.execCommand('copy');
          helper.remove();
        } catch (error) { copied = false; }
      }
      copyStatus.textContent = copied ? `Copied ${email} to your clipboard.` : 'Copy failed — please select the address and copy it manually.';
      window.setTimeout(() => {
        copyStatus.textContent = '';
      }, 3200);
    }

    $$('[data-copy-email]').forEach((button) => button.addEventListener('click', copyEmail));
  }

  /* ------------------------------------------------------------------------
     LinkedIn card — stays in a "pending" state until a URL is added to data.js
     ------------------------------------------------------------------------ */

  function initLinkedIn() {
    const url = site.linkedin || '';
    $$('[data-linkedin]').forEach((link) => {
      const handle = $('[data-linkedin-handle]', link);
      if (!url) {
        link.addEventListener('click', (event) => event.preventDefault());
        link.setAttribute('aria-disabled', 'true');
        return;
      }
      link.href = url;
      link.classList.remove('channel-card--pending');
      link.removeAttribute('aria-disabled');
      if (handle) handle.textContent = url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
    });
  }

  /* ------------------------------------------------------------------------
     Resume page - the two-sheet pile (Résumé + CV)
     The selected document sits in front; the other is stacked behind it and
     peeks out as a second sheet. The download link follows the selection.
     Use ?doc=cv to land with the CV in front, and ?doc=cv&print=1 to print it.
     ------------------------------------------------------------------------ */

  const PAPER_DOCS = {
    resume: {
      name: 'Résumé',
      meta: '1 page',
      download: 'assets/Resume.pdf',
      downloadLabel: 'Download Résumé · PDF'
    },
    cv: {
      name: 'CV',
      meta: '3 pages',
      download: 'assets/CV.pdf',
      downloadLabel: 'Download CV · PDF'
    }
  };

  /* Paper-flip sound effect for the sheet switch.
     A short synthesized riffle: a band of noise that opens as the sheet lifts
     and closes as it settles, a scatter of crisp crackles for the paper's
     edge, airier high noise as the leaf turns, and a soft low puff as it
     lands. Nothing is downloaded — like the page-transition sound in
     shell.js, it is built from WebAudio nodes on the fly and starts only
     from the click, tap, or key press that switches the sheet, which is the
     gesture browsers require before audio may play. */

  const paperFlipSfx = (function createPaperFlipSfx() {
    let ctx = null;
    let master = null;
    let noise = null;
    let lastAt = 0;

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
        master.gain.value = 0.5;
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.knee.value = 12;
        compressor.ratio.value = 3;
        master.connect(compressor).connect(ctx.destination);
        // A second and a half of white noise, reused for every layer.
        const length = Math.floor(ctx.sampleRate * 1.5);
        noise = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      }
      return ctx;
    }

    function connectOut(c, node, pan) {
      if (c.createStereoPanner) {
        const panner = c.createStereoPanner();
        panner.pan.value = pan;
        node.connect(panner).connect(master);
      } else {
        node.connect(master);
      }
    }

    // One tiny grain of band-passed noise: the dry tick of a page edge.
    function grain(c, at, peak, seconds, pan) {
      const src = c.createBufferSource();
      src.buffer = noise;
      src.loop = true;
      const band = c.createBiquadFilter();
      band.type = 'bandpass';
      band.Q.value = 1.3;
      band.frequency.value = 2300 + Math.random() * 2600;
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(peak, at + 0.006 + Math.random() * 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
      src.connect(band).connect(gain);
      connectOut(c, gain, pan);
      src.start(at, Math.random());
      src.stop(at + seconds + 0.04);
    }

    function play(direction) {
      // A rapid double-switch should not stack riffles on top of each other.
      const stamp = Date.now();
      if (stamp - lastAt < 120) return false;
      const c = ensure();
      if (!c || !master) return false;
      lastAt = stamp;

      const run = () => {
        if (c.state !== 'running') return;
        const now = c.currentTime + 0.012;
        const back = direction === 'back';
        const dur = 0.5 + Math.random() * 0.1;
        const lift = now + dur * (0.34 + Math.random() * 0.08);

        // The riffle: a wide band that opens as the sheet lifts and closes as
        // it settles — quick to rise, slower to fall. Going back sweeps from
        // a slightly higher start so the two directions sound a little apart.
        const src = c.createBufferSource();
        src.buffer = noise;
        src.loop = true;
        src.playbackRate.value = 0.92 + Math.random() * 0.16;
        const body = c.createBiquadFilter();
        body.type = 'bandpass';
        body.Q.value = 0.72;
        body.frequency.setValueAtTime(back ? 1080 : 820, now);
        body.frequency.exponentialRampToValueAtTime(back ? 2250 : 2850, lift);
        body.frequency.exponentialRampToValueAtTime(back ? 1450 : 1150, now + dur);
        const floor = c.createBiquadFilter();
        floor.type = 'highpass';
        floor.frequency.value = 420;
        const swish = c.createGain();
        swish.gain.setValueAtTime(0.0001, now);
        swish.gain.exponentialRampToValueAtTime(0.19 + Math.random() * 0.04, now + 0.055);
        swish.gain.exponentialRampToValueAtTime(0.085, lift);
        swish.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.06);
        src.connect(floor).connect(body).connect(swish);
        connectOut(c, swish, back ? 0.12 : -0.12);
        src.start(now);
        src.stop(now + dur + 0.1);

        // An airier top band: the page edge sliding past as the leaf turns.
        const air = c.createBufferSource();
        air.buffer = noise;
        air.loop = true;
        air.playbackRate.value = 1.08 + Math.random() * 0.2;
        const airBand = c.createBiquadFilter();
        airBand.type = 'bandpass';
        airBand.Q.value = 0.9;
        airBand.frequency.setValueAtTime(1700, now);
        airBand.frequency.exponentialRampToValueAtTime(5200, lift + 0.04);
        airBand.frequency.exponentialRampToValueAtTime(2900, now + dur);
        const airGain = c.createGain();
        airGain.gain.setValueAtTime(0.0001, now);
        airGain.gain.exponentialRampToValueAtTime(0.085, now + dur * 0.3);
        airGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.8);
        air.connect(airBand).connect(airGain);
        connectOut(c, airGain, back ? -0.2 : 0.2);
        air.start(now);
        air.stop(now + dur);

        // Scattered crackles: the dry flutter running along the paper's edge.
        const grains = 7 + Math.floor(Math.random() * 4);
        for (let i = 0; i < grains; i += 1) {
          const at = now + 0.03 + Math.random() * dur * 0.72;
          const seconds = 0.02 + Math.random() * 0.04;
          grain(c, at, 0.05 + Math.random() * 0.075, seconds, Math.random() * 1.1 - 0.55);
        }

        // The landing: a soft low puff of displaced air and one last tick.
        const puffAt = now + dur * 0.78;
        const puff = c.createBufferSource();
        puff.buffer = noise;
        puff.loop = true;
        const low = c.createBiquadFilter();
        low.type = 'lowpass';
        low.frequency.value = 520;
        low.Q.value = 0.5;
        const puffGain = c.createGain();
        puffGain.gain.setValueAtTime(0.0001, puffAt);
        puffGain.gain.exponentialRampToValueAtTime(0.11, puffAt + 0.03);
        puffGain.gain.exponentialRampToValueAtTime(0.0001, puffAt + 0.16);
        puff.connect(low).connect(puffGain);
        connectOut(c, puffGain, 0);
        puff.start(puffAt);
        puff.stop(puffAt + 0.2);
        grain(c, now + dur * 0.82, 0.07, 0.03, back ? -0.18 : 0.18);
      };

      if (c.state === 'running') run();
      else c.resume().then(run).catch(() => {});
      return true;
    }

    return { play };
  })();

  function initPaperStack() {
    const root = $('[data-paper-stack]');
    if (!root) return;

    const tabs = $$('[data-doc-tab]', root);
    const sheets = $$('[data-doc-sheet]', root);
    const download = $('[data-doc-download]');
    const downloadLabel = $('[data-doc-download-label]');
    const peek = $('[data-doc-peek]');
    const peekLabel = $('[data-doc-peek-label]');
    const other = (doc) => (doc === 'cv' ? 'resume' : 'cv');

    function syncUrl(doc) {
      if (!window.history || !window.history.replaceState) return;
      try {
        const url = new URL(window.location.href);
        if (doc === 'cv') url.searchParams.set('doc', 'cv');
        else url.searchParams.delete('doc');
        window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      } catch (error) {
        /* file:// or sandboxed contexts may refuse history updates - ignore */
      }
    }

    function setActive(doc, options) {
      const opts = options || {};
      if (!PAPER_DOCS[doc]) doc = 'resume';
      const previous = root.dataset.active;
      const changing = opts.animate !== false && !!previous && previous !== doc;
      root.dataset.active = doc;
      // Turning to the other sheet gets a paper-flip riffle to match the rise
      // animation; landing on the page (?doc=cv) or re-selecting the sheet
      // already in front stays silent.
      if (changing) paperFlipSfx.play(previous === 'cv' ? 'back' : 'forward');

      tabs.forEach((tab) => {
        const selected = tab.dataset.docTab === doc;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });

      sheets.forEach((sheet) => {
        const active = sheet.dataset.docSheet === doc;
        sheet.classList.toggle('resume-sheet--back', !active);
        sheet.toggleAttribute('inert', !active);
        if (active) sheet.removeAttribute('aria-hidden');
        else sheet.setAttribute('aria-hidden', 'true');

        sheet.classList.remove('is-rising');
        if (active && opts.animate !== false && !reduceMotion.matches) {
          void sheet.offsetWidth; /* restart the rise animation */
          sheet.classList.add('is-rising');
        }
      });

      const config = PAPER_DOCS[doc];
      if (download) {
        download.setAttribute('href', config.download);
        download.setAttribute('download', '');
      }
      if (downloadLabel) downloadLabel.textContent = config.downloadLabel;

      /* The peek edge belongs to the sheet stacked behind - the other document. */
      const behind = PAPER_DOCS[other(doc)];
      if (peek) peek.setAttribute('aria-label', `Bring the ${behind.name} to the front`);
      if (peekLabel) peekLabel.textContent = `${behind.name} · ${behind.meta}`;

      if (opts.url !== false) syncUrl(doc);
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => setActive(tab.dataset.docTab, { animate: true }));

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = tabs.length - 1;
        if (nextIndex === null) return;
        event.preventDefault();
        tabs[nextIndex].focus();
        setActive(tabs[nextIndex].dataset.docTab, { animate: true });
      });
    });

    sheets.forEach((sheet) => {
      sheet.addEventListener('animationend', () => sheet.classList.remove('is-rising'));
    });

    if (peek) {
      peek.addEventListener('click', () => {
        setActive(other(root.dataset.active), { animate: true });
      });
    }

    const params = new URLSearchParams(window.location.search);
    const requested = params.get('doc');
    const initial = requested === 'cv' || window.location.hash === '#cv' ? 'cv' : 'resume';
    setActive(initial, { animate: false, url: false });
  }

  /* ------------------------------------------------------------------------
     Resume - print button and ?print=1 helper
     ------------------------------------------------------------------------ */

  function initResume() {
    $$('[data-print-trigger]').forEach((button) => {
      button.addEventListener('click', () => window.print());
    });

    const params = new URLSearchParams(window.location.search);
    const autoPrint = params.get('print') === '1' || params.get('print') === 'true';
    if (document.body.dataset.page === 'resume' && autoPrint) {
      const fire = () => window.setTimeout(() => window.print(), 650);
      if (document.readyState === 'complete') fire();
      else window.addEventListener('load', fire, { once: true });
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  function initPages() {
    initCertificates();
    hydratePager();
    initFilters();
    initLightbox();
    initCopyEmail();
    initLinkedIn();
    initPaperStack();
    initResume();
    if (LVLY.renderReveals) LVLY.renderReveals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPages);
  } else {
    initPages();
  }
})();
