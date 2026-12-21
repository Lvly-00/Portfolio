/* global window, document, requestAnimationFrame, cancelAnimationFrame */
/**
 * LVLY - Engravings
 * Slow-moving marginalia cut from the botanical & anatomical engraving
 * sheet (assets/img/design/engravings/*.png). One feature piece per chapter
 * page sits in the top-right margin; four smaller ornaments (crown, heart,
 * branch, rat) drift around the page edges on every chapter page.
 *
 * The layer is fixed above the page content but below the falling leaves,
 * the header, the chapter menu and the page veil. It is decorative only
 * (aria-hidden, pointer-events: none), it is built after the page has
 * finished loading, the parallax only ticks while the pointer or scroll
 * moves, it pauses while the tab is hidden, and it stays off for
 * prefers-reduced-motion, in print, and on small screens.
 */
(function () {
  'use strict';

  var BASE = 'assets/img/design/engravings/';

  // Feature engraving for each chapter page (top-right margin).
  var FEATURE = {
    archive:      { slot: 'tr', src: 'rose-tall.png',   w: 260, h: 455, o: 0.17, rot: '-5deg', dur: '17s', delay: '-3s',  depth: 18, phase: 0.4, sway: '2.2deg' },
    projects:     { slot: 'tr', src: 'hand-scroll.png', w: 443, h: 362, o: 0.17, rot: '3deg',  dur: '16s', delay: '-6s',  depth: 18, phase: 1.7, sway: '2.4deg' },
    sanctum:      { slot: 'tr', src: 'skull.png',       w: 343, h: 460, o: 0.16, rot: '-4deg', dur: '19s', delay: '-2s',  depth: 18, phase: 2.9, sway: '1.8deg' },
    certificates: { slot: 'tr', src: 'rose.png',        w: 261, h: 320, o: 0.17, rot: '4deg',  dur: '15s', delay: '-5s',  depth: 18, phase: 4.1, sway: '2.6deg' },
    artifacts:    { slot: 'tr', src: 'hand-scroll2.png', w: 480, h: 203, o: 0.18, rot: '-3deg', dur: '14s', delay: '-1s', depth: 18, phase: 5.2, sway: '2.2deg' },
    contracts:    { slot: 'tr', src: 'hand-quill.png',  w: 455, h: 277, o: 0.18, rot: '3deg',  dur: '16s', delay: '-7s',  depth: 18, phase: 0.9, sway: '2.4deg' }
  };

  // Ornaments that drift around the edges of every chapter page.
  var ORNAMENTS = [
    { slot: 'ml', src: 'crown.png',       w: 231, h: 225, o: 0.15, rot: '0deg',  dur: '150s', delay: '0s', spin: true,  depth: 26, phase: 0.2, sway: '0deg' },
    { slot: 'mr', src: 'heart.png',       w: 281, h: 371, o: 0.16, rot: '5deg',  dur: '15s',  delay: '-4s', depth: 22, phase: 2.1, sway: '2.4deg' },
    { slot: 'bl', src: 'hand-branch.png', w: 500, h: 345, o: 0.15, rot: '-2deg', dur: '19s',  delay: '-9s', depth: 14, phase: 3.6, sway: '1.8deg' },
    { slot: 'br', src: 'rat.png',         w: 440, h: 250, o: 0.17, rot: '-5deg', dur: '13s',  delay: '-2s', depth: 20, phase: 5.0, sway: '2.2deg' }
  ];

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var smallScreen = window.matchMedia('(max-width: 960px)');

  var layer = null;
  var items = [];
  var booted = false;
  var active = false;
  var raf = 0;
  var lastY = -1;
  var targetX = 0, targetY = 0, curX = 0, curY = 0;

  function build() {
    if (layer) return;
    var page = document.body ? document.body.dataset.page : '';
    if (!page || page === 'home' || page === 'resume') return;

    var list = ORNAMENTS.slice();
    if (FEATURE[page]) list.unshift(FEATURE[page]);

    layer = document.createElement('div');
    layer.className = 'engravings';
    layer.setAttribute('aria-hidden', 'true');

    list.forEach(function (it) {
      var el = document.createElement('span');
      el.className = 'engraving engraving--' + it.slot;
      el.dataset.depth = it.depth;
      el.dataset.phase = it.phase;
      el.style.setProperty('--o', it.o);
      el.style.setProperty('--rot', it.rot);
      el.style.setProperty('--dur', it.dur);
      el.style.setProperty('--delay', it.delay);
      el.style.setProperty('--sway', it.sway);

      var img = document.createElement('img');
      img.src = BASE + it.src;
      img.alt = '';
      img.width = it.w;
      img.height = it.h;
      img.decoding = 'async';
      img.draggable = false;
      el.appendChild(img);
      layer.appendChild(el);
      items.push({ el: el, depth: it.depth, phase: it.phase });
    });

    document.body.appendChild(layer);
  }

  function paint() {
    var sy = window.scrollY || window.pageYOffset || 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var amp = 12 + it.depth * 0.45;
      var x = Math.sin(sy * 0.0013 + it.phase) * amp + curX * it.depth;
      var y = Math.cos(sy * 0.001 + it.phase * 1.6) * amp * 0.8 + curY * it.depth * 0.7;
      it.el.style.transform = 'translate3d(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px, 0)';
    }
  }

  function tick() {
    raf = 0;
    if (!active) return;
    var sy = window.scrollY || window.pageYOffset || 0;
    curX += (targetX - curX) * 0.055;
    curY += (targetY - curY) * 0.055;
    var moving = Math.abs(targetX - curX) > 0.003 || Math.abs(targetY - curY) > 0.003 || sy !== lastY;
    lastY = sy;
    paint();
    if (moving) raf = requestAnimationFrame(tick);
  }

  function wake() {
    if (!active || raf) return;
    raf = requestAnimationFrame(tick);
  }

  function onScroll() {
    wake();
  }

  function onPointer(e) {
    var w = window.innerWidth || 1;
    var h = window.innerHeight || 1;
    targetX = (e.clientX / w - 0.5) * 2;
    targetY = (e.clientY / h - 0.5) * 2;
    wake();
  }

  function onPointerLeave() {
    targetX = 0;
    targetY = 0;
    wake();
  }

  function enable() {
    if (active || !layer) return;
    active = true;
    lastY = -1;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    wake();
  }

  function disable() {
    if (!active) return;
    active = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pointermove', onPointer);
    document.removeEventListener('pointerleave', onPointerLeave);
    targetX = 0; targetY = 0; curX = 0; curY = 0;
    items.forEach(function (it) { it.el.style.transform = ''; });
  }

  function sync() {
    if (!layer) return;
    if (reduceMotion.matches || document.hidden) disable();
    else enable();
  }

  function start() {
    if (smallScreen.matches) return;
    build();
    if (!layer) return;
    sync();
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', sync);
    else if (reduceMotion.addListener) reduceMotion.addListener(sync);
    document.addEventListener('visibilitychange', sync);
  }

  function boot() {
    if (booted) return;
    booted = true;
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  // Small handle for tuning from the console.
  var LVLY = (window.LVLY = window.LVLY || {});
  LVLY.engravings = {
    base: BASE,
    feature: FEATURE,
    isActive: function () { return active; },
    count: function () { return items.length; }
  };
})();
