/* global window */
/**
 * lvlypintes — certificate frames
 *
 * Every certificate is wrapped in the same piece of gothic art:
 * assets/img/certificates/frames/thorn-rose-frame.png (the trimmed "Ornate
 * Gothic Thorn Rose Frame" artwork, 1521 x 1003). The artwork has an opening
 * of 1218 x 670, so it cannot simply be stretched to each scan's proportions
 * without distorting the roses. Instead the frame is laid out as:
 *
 *   - a full-width top strip (corners, rails and the top rose medallion),
 *   - a full-width bottom strip (corners, rails and the bottom medallion),
 *   - left/right side bands tiled vertically between the strips.
 *
 * Strips and side tiles are drawn at the artwork's own scale (relative to the
 * card width), and a nested <svg viewBox> window crops each piece out of the
 * single frame image. Extra height is absorbed by repeating the side band
 * (cross-faded) so no rose or spike is ever stretched.
 */
(function () {
  'use strict';

  const FRAME_SRC = 'assets/img/certificates/frames/thorn-rose-frame.png';

  // Artwork geometry, in source pixels (trimmed image is 1521 x 1003).
  const SRC_W = 1521;
  const SRC_H = 1003;
  const STRIP_TOP = 330; // bottom of the top strip
  const STRIP_BOTTOM = 680; // top of the bottom strip
  const SIDE_W = 152; // width of each side band
  const SIDE_RIGHT_X = 1369; // left edge of the right side band
  const TILE_Y = 330; // side tile source band...
  const TILE_H = 353; // ...is y 330..683
  const FEATHER = 34; // cross-fade overlap between repeated side tiles (source px)

  // Opening of the artwork: x 151, y 176, right inset 152, bottom inset 157.
  // Percentages of the card width, shared with the CSS padding on
  // .cert-card__frame (assets/css/pages.css).
  const INSET = {
    x: 151.5 / SRC_W,
    top: 176 / SRC_W,
    bottom: 157 / SRC_W
  };

  const n = (v) => Math.round(v * 100) / 100;
  let uid = 0;

  /**
   * Build the frame overlay SVG for a card of w x h CSS pixels.
   * id / tier are accepted for the call signature in pages.js; the tier tint is
   * applied in CSS through .cert-card[data-frame].
   */
  function buildSvg(w, h, id, tier) {
    if (!w || !h) return '';
    uid += 1;
    const u = `f${uid}`;
    const k = w / SRC_W;
    const topH = STRIP_TOP * k;
    const botH = (SRC_H - STRIP_BOTTOM) * k;
    const bottomY = h - botH;
    const sideW = SIDE_W * k;
    const tileH = TILE_H * k;
    const zoneY = topH;
    const zoneH = Math.max(0, bottomY - topH);

    const defs = [];
    const parts = [];

    // A nested <svg> with a viewBox acts as a crop window onto the artwork.
    const piece = (x, y, pw, ph, vb) =>
      `<svg x="${n(x)}" y="${n(y)}" width="${n(pw)}" height="${n(ph)}" viewBox="${vb}" preserveAspectRatio="none" overflow="hidden">` +
      `<image href="${FRAME_SRC}" x="0" y="0" width="${SRC_W}" height="${SRC_H}"/>` +
      '</svg>';

    const sidePair = (y, ph, vbLeft, vbRight) =>
      piece(0, y, sideW, ph, vbLeft) + piece(w - sideW, y, sideW, ph, vbRight);

    if (zoneH > 0.5) {
      if (zoneH <= tileH + 0.5) {
        // Natural height (or slightly shorter): show the middle of the band.
        const sh = Math.min(TILE_H, zoneH / k);
        const sy = TILE_Y + (TILE_H - sh) / 2;
        const vbL = `0 ${n(sy)} ${SIDE_W} ${n(sh)}`;
        const vbR = `${SIDE_RIGHT_X} ${n(sy)} ${SIDE_W} ${n(sh)}`;
        parts.push(sidePair(zoneY, zoneH, vbL, vbR));
      } else {
        const count = Math.ceil(zoneH / tileH - 1e-6);
        const vbL = `0 ${TILE_Y} ${SIDE_W} ${TILE_H}`;
        const vbR = `${SIDE_RIGHT_X} ${TILE_Y} ${SIDE_W} ${TILE_H}`;
        const fade = Math.min(FEATHER, TILE_H) * k;
        defs.push(
          `<linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1">` +
            '<stop offset="0" stop-color="#fff" stop-opacity="0"/>' +
            '<stop offset="1" stop-color="#fff" stop-opacity="1"/>' +
          '</linearGradient>'
        );
        for (let i = 0; i < count; i += 1) {
          const y = zoneY + i * tileH;
          const band = sidePair(y, tileH, vbL, vbR);
          if (!i) {
            parts.push(band);
            continue;
          }
          const mid = `${u}m${i}`;
          defs.push(
            `<mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="${n(y)}" width="${n(w)}" height="${n(tileH + 1)}">` +
              `<rect x="0" y="${n(y)}" width="${n(w)}" height="${n(tileH + 1)}" fill="#fff"/>` +
              `<rect x="0" y="${n(y)}" width="${n(w)}" height="${n(fade + 0.5)}" fill="url(#${u}g)"/>` +
            '</mask>'
          );
          parts.push(`<g mask="url(#${mid})">${band}</g>`);
        }
      }
    }

    // Strips go on top so they cover tile seams and any tile overflow.
    parts.push(piece(0, 0, w, topH, `0 0 ${SRC_W} ${STRIP_TOP}`));
    parts.push(piece(0, bottomY, w, botH, `0 ${STRIP_BOTTOM} ${SRC_W} ${SRC_H - STRIP_BOTTOM}`));

    return (
      `<svg class="cert-card__frame-art" aria-hidden="true" focusable="false" viewBox="0 0 ${n(w)} ${n(h)}" preserveAspectRatio="none" data-frame-src="${id || ''}">` +
      (defs.length ? `<defs>${defs.join('')}</defs>` : '') +
      parts.join('') +
      '</svg>'
    );
  }

  window.LVLY_FRAMES = { INSET, buildSvg };
})();
