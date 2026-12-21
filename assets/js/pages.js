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
    const safeHref = (value) => {
      const href = String(value || '').trim();
      return /^(https?:|mailto:|assets\/|[\w./-]+\.pdf($|[?#]))/i.test(href) ? href : '';
    };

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

    const sealPlate = (item, number) => `
      <div class="cert-plate" aria-hidden="true">
        <span class="cert-plate__seal">${escapeHtml(number)}</span>
        <span class="cert-plate__kicker">Certificate</span>
        <span class="cert-plate__title">${escapeHtml(item.title || 'Untitled Certificate')}</span>
        <span class="cert-plate__issuer">${escapeHtml(item.issuer || '')}</span>
      </div>`;

    grid.innerHTML = items
      .map((item, index) => {
        const number = pad(index + 1);
        const tokens = tokensOf(item);
        const label = tokens.map(labelFor).join(' · ');
        const title = item.title || 'Untitled Certificate';
        const issuer = item.issuer || '';
        const date = item.date || '';
        const description = item.description || '';
        const link = safeHref(item.link);
        const image = String(item.image || '').trim();
        const desc = [issuer, date].filter(Boolean).join(' · ') + (description ? `. ${description}` : '');
        const category = [label, date].filter(Boolean).join(' · ');
        const frame = image
          ? `<button class="cert-card__frame" type="button" data-lightbox data-lightbox-group="certificates" data-full="${escapeHtml(image)}" data-title="${escapeHtml(title)}" data-category="${escapeHtml(category)}" data-desc="${escapeHtml(desc)}" aria-label="Open certificate: ${escapeHtml(title)}">
              <img src="${escapeHtml(image)}" alt="Certificate: ${escapeHtml(title)}" loading="lazy" decoding="async">
              <span class="cert-card__expand" aria-hidden="true">${icon('icon-expand')}</span>
            </button>`
          : `<div class="cert-card__frame cert-card__frame--seal">${sealPlate(item, number)}</div>`;
        return `
          <article class="cert-card" data-reveal data-categories="${escapeHtml(tokens.join(' '))}">
            ${frame}
            <div class="cert-card__body">
              <div class="cert-card__top">
                <span class="cert-card__no">No. ${number}</span>
                ${label ? `<span class="cert-card__tag">${escapeHtml(label)}</span>` : ''}
              </div>
              <h3 class="cert-card__title">${escapeHtml(title)}</h3>
              ${issuer ? `<p class="cert-card__issuer">${escapeHtml(issuer)}</p>` : ''}
              <div class="cert-card__foot">
                ${date ? `<span class="cert-card__date">${escapeHtml(date)}</span>` : '<span></span>'}
                ${link ? `<a class="cert-card__link" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">View credential ${icon('icon-arrow')}</a>` : ''}
              </div>
            </div>
          </article>`;
      })
      .join('');

    // A missing or broken scan falls back to the engraved seal plate, so the
    // card stays intact and never shows a broken-image icon.
    $$('img', grid).forEach((img) => {
      img.addEventListener(
        'error',
        () => {
          const frame = img.closest('.cert-card__frame');
          const card = img.closest('.cert-card');
          if (!frame || !card) return;
          const index = $$('.cert-card', grid).indexOf(card);
          frame.outerHTML = `<div class="cert-card__frame cert-card__frame--seal">${sealPlate(items[index] || {}, pad(index + 1))}</div>`;
        },
        { once: true }
      );
    });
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
    box.setAttribute('aria-label', 'Plate preview');
    box.setAttribute('aria-hidden', 'true');
    const icon = (name) => (LVLY.icon ? LVLY.icon(name) : '');
    box.innerHTML = `
      <div class="lightbox__frame" role="document">
        <button class="lightbox__btn lightbox__close" type="button" data-lightbox-close aria-label="Close preview">
          ${icon('icon-close')}
        </button>
        <div class="lightbox__stage" data-lightbox-backdrop>
          <img class="lightbox__image" data-lightbox-image alt="" decoding="async">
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
        alt: (img && img.getAttribute('alt')) || el.dataset.title || '',
        title: el.dataset.title || (img && img.getAttribute('alt')) || 'Untitled plate',
        category: el.dataset.category || '',
        desc: el.dataset.desc || ''
      };
    };

    function paint() {
      const item = visible[index];
      if (!item) return;
      const info = payload(item);
      image.src = info.src;
      image.alt = info.alt;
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
        // Clicking the dark stage around the plate closes it; clicking the plate itself does not.
        if (event.target.tagName !== 'IMG') close();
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

    window.LVLY_LIGHTBOX = { isOpen: () => open, refresh, close };
  }

  /* ------------------------------------------------------------------------
     Contact form — composes a mailto: message, with validation & draft saving
     ------------------------------------------------------------------------ */

  function initContact() {
    const form = $('#contactForm');
    if (!form) return;
    const status = $('[data-form-status]', form);
    const email = site.email || '';
    const draftKey = 'lvly-contact-draft';
    const fields = {
      name: $('#cf-name'),
      email: $('#cf-email'),
      type: $('#cf-type'),
      message: $('#cf-message'),
      website: $('#cf-website')
    };
    const fieldWrap = (input) => input && input.closest('.form-field');
    const errorSlot = (input) => {
      const wrap = fieldWrap(input);
      return wrap ? $('.form-field__error', wrap) : null;
    };

    function setError(input, message) {
      const wrap = fieldWrap(input);
      const slot = errorSlot(input);
      if (!wrap || !slot) return;
      wrap.classList.toggle('is-invalid', Boolean(message));
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      slot.textContent = message || '';
      if (message) input.setAttribute('aria-describedby', slot.id);
      else input.removeAttribute('aria-describedby');
    }

    const validators = {
      name: (value) => (value.trim().length >= 2 ? '' : 'Please share your name (at least 2 characters).'),
      email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : 'Please enter a valid email address.'),
      type: (value) => (value ? '' : 'Please choose the kind of project.'),
      message: (value) => (value.trim().length >= 10 ? '' : 'Tell me a little more — at least 10 characters.')
    };

    function saveDraft() {
      try {
        sessionStorage.setItem(draftKey, JSON.stringify({
          name: fields.name.value,
          email: fields.email.value,
          type: fields.type.value,
          message: fields.message.value
        }));
      } catch (error) { /* storage can be unavailable in private modes */ }
    }

    function restoreDraft() {
      try {
        const raw = sessionStorage.getItem(draftKey);
        if (!raw) return;
        const draft = JSON.parse(raw);
        if (draft.name) fields.name.value = draft.name;
        if (draft.email) fields.email.value = draft.email;
        if (draft.type) fields.type.value = draft.type;
        if (draft.message) fields.message.value = draft.message;
      } catch (error) { /* ignore malformed drafts */ }
    }

    Object.values(fields).forEach((input) => {
      if (!input || input === fields.website) return;
      input.addEventListener('input', () => setError(input, ''));
      input.addEventListener('change', () => setError(input, ''));
      input.addEventListener('input', saveDraft);
    });

    restoreDraft();

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (status) {
        status.textContent = '';
        status.removeAttribute('data-state');
      }

      // Honeypot: quietly stop bots without telling them why.
      if (fields.website && fields.website.value.trim()) return;

      let firstInvalid = null;
      Object.keys(validators).forEach((key) => {
        const input = fields[key];
        const message = validators[key](input.value);
        setError(input, message);
        if (message && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        if (status) {
          status.textContent = 'Some fields still need your attention.';
          status.setAttribute('data-state', 'error');
        }
        return;
      }

      const name = fields.name.value.trim();
      const from = fields.email.value.trim();
      const type = fields.type.value;
      const message = fields.message.value.trim();
      const subject = `Project inquiry — ${type} — ${name}`;
      const body = [
        `Hello Lovely,`,
        '',
        message,
        '',
        `—`,
        `Name: ${name}`,
        `Email: ${from}`,
        `Project type: ${type}`,
        '',
        'Sent from the lvlypintes portfolio contact form.'
      ].join('\r\n');

      const mailto = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (status) {
        status.textContent = `Your email app should now open with the message prepared. If nothing happens, write to ${email} directly.`;
        status.setAttribute('data-state', 'ok');
      }
      window.location.href = mailto;
    });

    // Copy-email controls
    const copyStatus = $('.copy-status');
    async function copyEmail() {
      if (!email) return;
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
      if (copyStatus) {
        copyStatus.textContent = copied ? `Copied ${email} to your clipboard.` : 'Copy failed — please select the address and copy it manually.';
      }
      window.setTimeout(() => {
        if (copyStatus) copyStatus.textContent = '';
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
    initContact();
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
