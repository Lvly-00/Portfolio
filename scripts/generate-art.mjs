/**
 * LVLY — Codex Noctis · Concept plate generator
 * ---------------------------------------------------------------
 * Generates the engraved SVG "concept plates" used for project covers,
 * galleries, commissions and the Artifacts gallery.
 *
 * These are original illustrations, NOT real screenshots or renders.
 * Run with:  node scripts/generate-art.mjs
 * Output:    assets/img/*.svg
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'img');

const BONE = '#ece6da';
const SILVER = '#c9c3b8';
const GOLD = '#a5977d';
const CRIM = '#9c2e37';
const CRIM_HOT = '#d35460';
const SERIF = "Georgia, 'Times New Roman', serif";
const MONO = "'Courier New', Consolas, monospace";

/* ────────────────────────────── helpers ────────────────────────────── */

const defs = (id, o = {}) => `
  <defs>
    <radialGradient id="bg${id}" cx="${o.cx ?? 50}%" cy="${o.cy ?? 42}%" r="78%">
      <stop offset="0" stop-color="${o.halo || '#1c1b20'}"/><stop offset="0.55" stop-color="#0d0d11"/><stop offset="1" stop-color="#050507"/>
    </radialGradient>
    <radialGradient id="gl${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${o.glow || CRIM}" stop-opacity="0.6"/><stop offset="0.6" stop-color="${o.glow || CRIM}" stop-opacity="0.16"/><stop offset="1" stop-color="${o.glow || CRIM}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gd${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${GOLD}" stop-opacity="0.3"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fl${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a1a20"/><stop offset="1" stop-color="#060608"/>
    </linearGradient>
    <linearGradient id="ft${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#050507" stop-opacity="0.7"/><stop offset="1" stop-color="#050507" stop-opacity="0"/>
    </linearGradient>
    <pattern id="gr${id}" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="${SILVER}" stroke-opacity="0.055" stroke-width="1"/>
      <circle cx="0" cy="0" r="1.1" fill="${GOLD}" fill-opacity="0.3"/>
    </pattern>
    <pattern id="ht${id}" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="11" stroke="${SILVER}" stroke-opacity="0.1" stroke-width="1"/>
    </pattern>
  </defs>`;

const base = (id, w, h, o = {}) =>
  `<rect width="${w}" height="${h}" fill="url(#bg${id})"/><rect width="${w}" height="${h}" fill="url(#gr${id})"/>${o.hatch === false ? '' : `<rect width="${w}" height="${h}" fill="url(#ht${id})" opacity="${o.hatch ?? 0.3}"/>`}`;

const frame = (w, h, m = 26, corner = true) => `
  <rect x="${m}" y="${m}" width="${w - m * 2}" height="${h - m * 2}" fill="none" stroke="${SILVER}" stroke-opacity="0.24" stroke-width="1.5"/>
  <rect x="${m + 10}" y="${m + 10}" width="${w - m * 2 - 20}" height="${h - m * 2 - 20}" fill="none" stroke="${GOLD}" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="2 9"/>
  ${corner ? [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].map(([x, y, sx, sy]) => `<path d="M${x} ${y + sy * 34}V${y}H${x + sx * 34}" fill="none" stroke="${GOLD}" stroke-width="3.5"/>`).join('') : ''}`;

const rings = (cx, cy, list, color = SILVER) => list.map(([r, op = 0.28, sw = 1, dash = '']) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`).join('');

const rays = (cx, cy, r0, r1, n, op = 0.2, rot = 0, color = SILVER, sw = 1.2) => {
  let s = '';
  for (let i = 0; i < n; i += 1) {
    const a = ((i * 360) / n + rot) * (Math.PI / 180);
    s += `<line x1="${(cx + Math.cos(a) * r0).toFixed(1)}" y1="${(cy + Math.sin(a) * r0).toFixed(1)}" x2="${(cx + Math.cos(a) * r1).toFixed(1)}" y2="${(cy + Math.sin(a) * r1).toFixed(1)}" stroke="${color}" stroke-opacity="${op}" stroke-width="${sw}"/>`;
  }
  return s;
};

const diamond = (cx, cy, r, fill = 'none', stroke = GOLD, sw = 2, op = 0.85) =>
  `<path d="M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-opacity="${op}"/>`;

const spark = (x, y, s = 1, color = BONE, op = 0.8) =>
  `<path d="M${x} ${y - 10 * s}L${x + 2.2 * s} ${y - 2.2 * s}L${x + 10 * s} ${y}L${x + 2.2 * s} ${y + 2.2 * s}L${x} ${y + 10 * s}L${x - 2.2 * s} ${y + 2.2 * s}L${x - 10 * s} ${y}L${x - 2.2 * s} ${y - 2.2 * s}Z" fill="${color}" fill-opacity="${op}"/>`;

const rng = (seed) => {
  let x = seed;
  return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
};

const stars = (seed, w, h, n, yMax = 0.62) => {
  const rnd = rng(seed);
  let s = '';
  for (let i = 0; i < n; i += 1) {
    const px = (rnd() * w).toFixed(1);
    const py = (rnd() * h * yMax).toFixed(1);
    const r = (0.7 + rnd() * 1.7).toFixed(2);
    s += `<circle cx="${px}" cy="${py}" r="${r}" fill="${BONE}" fill-opacity="${(0.16 + rnd() * 0.5).toFixed(2)}"/>`;
  }
  return s;
};

/** Bottom-left title lock-up with kicker, title and italic sub-line. */
const titleBlock = (w, h, o) => {
  const x = o.x ?? 78;
  const y = o.y ?? h - 118;
  const size = o.size ?? 68;
  return `
  <text x="${x}" y="${y}" font-family="${MONO}" font-size="${o.kickerSize ?? 17}" letter-spacing="6" fill="${GOLD}">${o.kicker || 'LVLY · CODEX NOCTIS'}</text>
  <text x="${x}" y="${y + size * 0.86}" font-family="${SERIF}" font-size="${size}" letter-spacing="${o.spacing ?? 7}" fill="${BONE}">${o.title}</text>
  ${o.sub ? `<text x="${x}" y="${y + size * 0.86 + (o.subGap ?? 42)}" font-family="${SERIF}" font-style="italic" font-size="${o.subSize ?? 27}" fill="${SILVER}" fill-opacity="0.92">${o.sub}</text>` : ''}`;
};

const plateTag = (w, h, text = 'CONCEPT PLATE') =>
  `<text x="${w - 64}" y="${h - 50}" text-anchor="end" font-family="${MONO}" font-size="15" letter-spacing="4" fill="${SILVER}" fill-opacity="0.55">${text}</text>`;

/** ASCII-safe ampersand for SVG text. */
const amp = '&amp;';

const svg = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">\n${body}\n</svg>\n`;

/** Soft dark gradient behind the title block so the type stays readable. */
const titleShade = (id, w, h, top = 0.68) =>
  `<rect x="0" y="${Math.round(h * top)}" width="${w}" height="${Math.round(h * (1 - top))}" fill="url(#ft${id})"/>`;

const files = {};

/* ═══════════════════════════ PROJECT COVERS ═══════════════════════════ */

/* Project AERIS — cover (1600×1000) */
{
  const w = 1600, h = 1000, id = 'a0', cx = 1010, cy = 385;
  let b = base(id, w, h, { cx: 64, cy: 38 });
  b += `<circle cx="${cx}" cy="${cy}" r="390" fill="url(#gl${id})"/><circle cx="${cx}" cy="${cy}" r="330" fill="url(#gd${id})"/>`;
  b += rays(cx, cy, 170, 450, 64, 0.12, 0, SILVER, 1.2);
  b += rings(cx, cy, [[80, 0.2], [122, 0.5, 2], [160, 0.3, 1, '3 12'], [205, 0.24], [250, 0.2], [296, 0.16], [342, 0.12], [388, 0.09]]);
  // scanning sweep of the "eye"
  b += `<path d="M${cx} ${cy} L${cx + 236} ${cy - 172} A292 292 0 0 1 ${cx + 292} ${cy} Z" fill="${CRIM}" fill-opacity="0.2"/>`;
  b += `<path d="M${cx} ${cy} L${cx + 236} ${cy - 172}" stroke="${BONE}" stroke-opacity="0.55" stroke-width="2"/>`;
  b += `<path d="M${cx - 126} ${cy} Q${cx} ${cy - 82} ${cx + 126} ${cy} Q${cx} ${cy + 82} ${cx - 126} ${cy}Z" fill="#09090c" stroke="${BONE}" stroke-opacity="0.85" stroke-width="3"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="42" fill="#111116" stroke="${GOLD}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="20" fill="${CRIM}"/><circle cx="${cx - 8}" cy="${cy - 9}" r="5.5" fill="${BONE}" fill-opacity="0.9"/>`;
  b += `<path d="M${cx - 170} ${cy}H${cx - 104}M${cx + 104} ${cy}H${cx + 170}M${cx} ${cy - 126}V${cy - 84}M${cx} ${cy + 84}V${cy + 126}" stroke="${BONE}" stroke-opacity="0.7" stroke-width="3"/>`;
  const det = (x, y, bw, bh, label, hot = false) => `<g><rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${hot ? CRIM : 'none'}" fill-opacity="${hot ? 0.18 : 0}" stroke="${hot ? CRIM_HOT : BONE}" stroke-opacity="0.9" stroke-width="2.5"/><path d="M${x} ${y + 18}V${y}h18M${x + bw - 18} ${y}h18v18M${x} ${y + bh - 18}v18h18M${x + bw - 18} ${y + bh}v18h-18" fill="none" stroke="${hot ? '#ee7a85' : BONE}" stroke-width="4.5"/><rect x="${x}" y="${y - 32}" width="${label.length * 12 + 24}" height="30" fill="${hot ? '#7d222c' : '#111116'}" stroke="${hot ? CRIM_HOT : SILVER}" stroke-opacity="0.55"/><text x="${x + 12}" y="${y - 11}" font-family="${MONO}" font-size="17" fill="${BONE}">${label}</text></g>`;
  // smoke plume, flame, car
  b += `<g fill="${BONE}" fill-opacity="0.08"><circle cx="766" cy="470" r="64"/><circle cx="812" cy="425" r="50"/><circle cx="742" cy="412" r="42"/><circle cx="800" cy="520" r="46"/></g>`;
  b += det(690, 392, 210, 180, 'SMOKE 0.88');
  b += `<path d="M1218 196 C1200 150 1230 132 1240 86 C1260 116 1260 126 1268 106 C1290 136 1308 166 1288 196Z" fill="${CRIM}" opacity="0.85"/><path d="M1245 196 C1235 168 1255 152 1260 128 C1272 150 1286 168 1272 196Z" fill="#e6b26b" opacity="0.8"/>`;
  b += det(1180, 70, 170, 160, 'FIRE 0.94', true);
  b += `<g transform="translate(1270 566)"><rect x="0" y="22" width="112" height="40" rx="9" fill="#15161b" stroke="${SILVER}" stroke-opacity="0.65" stroke-width="2.5"/><rect x="20" y="4" width="64" height="28" rx="9" fill="#15161b" stroke="${SILVER}" stroke-opacity="0.65" stroke-width="2.5"/><circle cx="27" cy="64" r="12" fill="#09090c" stroke="${SILVER}" stroke-opacity="0.65" stroke-width="2.5"/><circle cx="87" cy="64" r="12" fill="#09090c" stroke="${SILVER}" stroke-opacity="0.65" stroke-width="2.5"/></g>`;
  b += det(1248, 548, 158, 112, 'ACCIDENT 0.91', true);
  // skyline
  b += `<path d="M0 1000V826H84V776H138V850H212V728H246V706H284V850H370V796H432V868H512V770H576V894H676V824H732V858H820V790H882V884H980V828H1052V862H1142V800H1206V870H1298V810H1370V850H1452V790H1512V858H1560V812H1600V1000Z" fill="#050507" stroke="${SILVER}" stroke-opacity="0.24"/>`;
  b += `<g fill="${GOLD}" fill-opacity="0.55">${[[96, 806], [112, 806], [226, 760], [252, 760], [258, 806], [532, 800], [550, 800], [692, 850], [834, 816], [1176, 826], [1314, 826], [1470, 814], [1530, 832]].map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="13"/>`).join('')}</g>`;
  b += titleShade(id, w, h, 0.62);
  b += titleBlock(w, h, { kicker: 'LVLY · FLAGSHIP CASE STUDY', title: 'PROJECT AERIS', sub: `AI-Assisted Emergency Response ${amp} Incident Surveillance`, y: 872, size: 70, subSize: 27, subGap: 40 });
  b += `<text x="${w - 66}" y="86" text-anchor="end" font-family="${MONO}" font-size="17" letter-spacing="5" fill="${SILVER}" fill-opacity="0.65">DETECT · VERIFY · DISPATCH</text>`;
  b += plateTag(w, h, 'PLATE 00 · CONCEPT COVER');
  b += frame(w, h);
  files['project-aeris-cover.svg'] = svg(w, h, b, 'Project AERIS concept cover: a watchful camera iris scanning a barangay skyline with fire, smoke, and accident detections');
}

/* AERIS gallery 1 — Detection (1200×900) */
{
  const w = 1200, h = 900, id = 'a1';
  let b = base(id, w, h, { cx: 50, cy: 42 });
  b += `<rect x="84" y="112" width="1032" height="560" fill="#0a0b0e" stroke="${SILVER}" stroke-opacity="0.38" stroke-width="2"/>`;
  for (let i = 0; i < 8; i += 1) b += `<line x1="84" y1="${112 + i * 70}" x2="1116" y2="${112 + i * 70}" stroke="${BONE}" stroke-opacity="0.05"/>`;
  b += `<path d="M84 548 L190 492 L282 516 L388 462 L500 508 L612 474 L724 524 L842 484 L960 514 L1060 492 L1116 500 V672 H84Z" fill="#0d0e12" stroke="${SILVER}" stroke-opacity="0.32"/>`;
  b += `<circle cx="520" cy="330" r="150" fill="url(#gl${id})" opacity="0.85"/>`;
  const box = (x, y, bw, bh, label, hot = false, bar = 0) => `<g><rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${hot ? CRIM : 'none'}" fill-opacity="${hot ? 0.18 : 0}" stroke="${hot ? CRIM_HOT : BONE}" stroke-opacity="0.9" stroke-width="2.5"/><path d="M${x} ${y + 20}V${y}h20M${x + bw - 20} ${y}h20v20M${x} ${y + bh - 20}v20h20M${x + bw - 20} ${y + bh}v20h-20" fill="none" stroke="${hot ? '#ee7a85' : BONE}" stroke-width="5"/><rect x="${x}" y="${y - 34}" width="${label.length * 12 + 26}" height="32" fill="${hot ? '#7d222c' : '#131318'}" stroke="${hot ? CRIM_HOT : SILVER}" stroke-opacity="0.6"/><text x="${x + 12}" y="${y - 12}" font-family="${MONO}" font-size="18" fill="${BONE}">${label}</text>${bar ? `<rect x="${x}" y="${y + bh + 8}" width="${bw}" height="8" fill="#131318"/><rect x="${x}" y="${y + bh + 8}" width="${(bw * bar).toFixed(0)}" height="8" fill="${hot ? '#d35460' : GOLD}"/>` : ''}</g>`;
  // smoke
  b += `<g fill="${BONE}" fill-opacity="0.09"><circle cx="512" cy="318" r="68"/><circle cx="566" cy="272" r="54"/><circle cx="480" cy="262" r="44"/><circle cx="552" cy="368" r="46"/></g>`;
  b += box(420, 246, 224, 188, 'SMOKE 0.88', false, 0.88);
  // fire
  b += `<path d="M744 548 C726 500 754 480 764 432 C784 460 784 470 792 452 C814 480 832 510 812 548Z" fill="${CRIM}" opacity="0.88"/><path d="M770 548 C760 520 780 504 786 480 C798 502 810 520 796 548Z" fill="#e6b26b" opacity="0.82"/>`;
  b += box(706, 414, 168, 154, 'FIRE 0.94', true, 0.94);
  // car
  b += `<g transform="translate(930 576)"><rect x="0" y="22" width="104" height="38" rx="9" fill="#15161b" stroke="${SILVER}" stroke-opacity="0.65" stroke-width="2.5"/><rect x="18" y="4" width="62" height="26" rx="9" fill="#15161b" stroke="${SILVER}" stroke-opacity="0.65" stroke-width="2.5"/><circle cx="25" cy="62" r="12" fill="#09090c" stroke="${SILVER}" stroke-opacity="0.65" stroke-width="2.5"/><circle cx="83" cy="62" r="12" fill="#09090c" stroke="${SILVER}" stroke-opacity="0.65" stroke-width="2.5"/></g>`;
  b += box(912, 562, 146, 106, 'ACCIDENT 0.91', true, 0.91);
  // HUD
  b += `<text x="108" y="152" font-family="${MONO}" font-size="18" letter-spacing="4" fill="${BONE}" fill-opacity="0.85">CAM 04 · BRGY. SAMPALOC</text><circle cx="1046" cy="146" r="7" fill="${CRIM_HOT}"/><text x="1032" y="152" text-anchor="end" font-family="${MONO}" font-size="17" letter-spacing="3" fill="${BONE}" fill-opacity="0.8">REC</text>`;
  b += `<text x="108" y="650" font-family="${MONO}" font-size="16" letter-spacing="4" fill="${SILVER}" fill-opacity="0.7">YOLOv11 · OPENCV · CONFIDENCE FILTERS</text>`;
  b += titleBlock(w, h, { kicker: 'AERIS · PLATE 01 — DETECTION', title: 'SIGHT', sub: 'Fire, smoke, and vehicle accidents recognised in real time.', y: 770, size: 52, subSize: 23, subGap: 32 });
  b += plateTag(w, h);
  b += frame(w, h, 22);
  files['aeris-gallery-1.svg'] = svg(w, h, b, 'Concept plate: AERIS computer-vision detections over a CCTV frame');
}

/* AERIS gallery 2 — Dispatch flow (1200×900) */
{
  const w = 1200, h = 900, id = 'a2';
  let b = base(id, w, h, { cx: 50, cy: 38 });
  b += `<circle cx="600" cy="380" r="320" fill="url(#gd${id})"/>`;
  b += rays(600, 380, 200, 350, 48, 0.1);
  b += rings(600, 380, [[150, 0.18], [190, 0.16, 1, '4 10'], [240, 0.12], [300, 0.08]]);
  const node = (x, y, label, sub, hot = false, r = 52) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="#0c0c10" stroke="${hot ? CRIM_HOT : GOLD}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r + 11}" fill="none" stroke="${hot ? CRIM_HOT : GOLD}" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="3 7"/><text x="${x}" y="${y - 1}" text-anchor="middle" font-family="${MONO}" font-size="19" font-weight="bold" fill="${BONE}">${label}</text><text x="${x}" y="${y + 20}" text-anchor="middle" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${SILVER}" fill-opacity="0.8">${sub}</text></g>`;
  const chip = (x, y, cw, a, c) => `<rect x="${x}" y="${y}" width="${cw}" height="70" fill="#0c0c10" stroke="${GOLD}" stroke-width="2"/><text x="${x + cw / 2}" y="${y + 31}" text-anchor="middle" font-family="${MONO}" font-size="17" fill="${BONE}">${a}</text><text x="${x + cw / 2}" y="${y + 54}" text-anchor="middle" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${SILVER}" fill-opacity="0.8">${c}</text>`;
  // edges
  b += `<g fill="none" stroke="${SILVER}" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="5 7"><path d="M600 274V226"/><path d="M486 336 C420 322 380 322 332 322"/><path d="M500 430 C420 470 380 480 276 492"/><path d="M714 336 C790 322 830 322 918 328"/><path d="M690 418 C780 424 820 500 884 548"/></g>`;
  b += node(600, 380, 'AERIS', 'CORE', true, 56);
  b += node(600, 172, 'YOLO', 'DETECT', false, 44);
  b += chip(128, 284, 176, 'TANOD PWA', 'FIELD RESPONSE');
  b += node(212, 492, 'CHIEF', 'VERIFY', false, 46);
  b += node(968, 328, 'OPERATOR', 'DISPATCH', false, 50);
  b += chip(858, 520, 224, 'WEBSOCKET', 'REAL-TIME BROADCAST');
  // state machine
  const states = ['DETECTED', 'VERIFIED', 'DISPATCHED', 'RESOLVED'];
  states.forEach((s, i) => {
    const x = 150 + i * 232;
    b += `<rect x="${x}" y="660" width="176" height="42" fill="#0b0b0f" stroke="${i === 2 ? CRIM_HOT : GOLD}" stroke-opacity="0.8" stroke-width="1.6"/><text x="${x + 88}" y="687" text-anchor="middle" font-family="${MONO}" font-size="15" letter-spacing="3" fill="${BONE}">${s}</text>${i < 3 ? `<path d="M${x + 184} 681h36m-9 -6 9 6-9 6" fill="none" stroke="${SILVER}" stroke-opacity="0.65" stroke-width="2"/>` : ''}`;
  });
  b += titleBlock(w, h, { kicker: 'AERIS · PLATE 02 — DISPATCH', title: 'CHAIN', sub: 'From a single detection to a dispatched responder.', y: 770, size: 52, subSize: 23, subGap: 32 });
  b += plateTag(w, h);
  b += frame(w, h, 22);
  files['aeris-gallery-2.svg'] = svg(w, h, b, 'Concept plate: AERIS detection-to-dispatch flow with YOLO, operators, chiefs, and Tanod responders');
}

/* AERIS gallery 3 — Field PWA (1200×900) */
{
  const w = 1200, h = 900, id = 'a3';
  let b = base(id, w, h, { cx: 38, cy: 46 });
  b += `<circle cx="330" cy="420" r="280" fill="url(#gl${id})" opacity="0.7"/>`;
  // phone
  b += `<rect x="196" y="86" width="300" height="610" rx="38" fill="#0a0a0d" stroke="${BONE}" stroke-opacity="0.75" stroke-width="3"/><rect x="212" y="102" width="268" height="578" rx="26" fill="#0e0f13" stroke="${SILVER}" stroke-opacity="0.25"/><rect x="300" y="112" width="92" height="10" rx="5" fill="#050507"/>`;
  b += `<text x="234" y="164" font-family="${MONO}" font-size="14" letter-spacing="4" fill="${GOLD}">AERIS · FIELD</text><text x="234" y="194" font-family="${SERIF}" font-size="30" fill="${BONE}">Dispatch</text>`;
  // alert card
  b += `<rect x="230" y="218" width="232" height="150" fill="#1a0d10" stroke="${CRIM_HOT}" stroke-opacity="0.8" stroke-width="2"/><rect x="230" y="218" width="6" height="150" fill="${CRIM_HOT}"/><text x="252" y="250" font-family="${MONO}" font-size="13" letter-spacing="3" fill="${CRIM_HOT}">● DISPATCHED</text><text x="252" y="282" font-family="${SERIF}" font-size="25" fill="${BONE}">Fire · Cam 04</text><text x="252" y="308" font-family="${MONO}" font-size="13" fill="${SILVER}" fill-opacity="0.85">Brgy. Sampaloc</text><text x="252" y="343" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${SILVER}" fill-opacity="0.7">RESPOND WITH CAUTION</text>`;
  // status rows
  const rows = [['VERIFIED', 'Operator', true], ['DISPATCHED', 'Chief', true], ['RESOLVED', 'Responder', false]];
  rows.forEach(([a, c, done], i) => {
    const y = 394 + i * 56;
    b += `<rect x="230" y="${y}" width="232" height="44" fill="#0b0c10" stroke="${SILVER}" stroke-opacity="0.22"/><circle cx="252" cy="${y + 22}" r="7" fill="${done ? GOLD : 'none'}" stroke="${GOLD}" stroke-width="2"/><text x="272" y="${y + 20}" font-family="${MONO}" font-size="13" letter-spacing="2" fill="${BONE}">${a}</text><text x="272" y="${y + 36}" font-family="${MONO}" font-size="11" fill="${SILVER}" fill-opacity="0.7">${c}</text>`;
  });
  b += `<rect x="230" y="584" width="232" height="46" fill="${BONE}"/><text x="346" y="613" text-anchor="middle" font-family="${MONO}" font-size="14" letter-spacing="4" fill="#0a0a0b">VIEW INCIDENT</text>`;
  // side annotations
  const labels = [['01', 'ELECTRON DESKTOP', 'For CCTV Chiefs and Operators'], ['02', 'MOBILE PWA', 'For Barangay Tanods in the field'], ['03', 'ROLE-BASED ACCESS', 'Post-login auth & JWT']];
  labels.forEach(([n, a, c], i) => {
    const y = 190 + i * 150;
    b += `<text x="590" y="${y}" font-family="${SERIF}" font-size="46" fill="none" stroke="${GOLD}" stroke-opacity="0.9">${n}</text><text x="664" y="${y - 6}" font-family="${MONO}" font-size="19" letter-spacing="4" fill="${BONE}">${a}</text><text x="664" y="${y + 24}" font-family="${SERIF}" font-style="italic" font-size="25" fill="${SILVER}" fill-opacity="0.9">${c}</text><line x1="664" y1="${y + 48}" x2="1070" y2="${y + 48}" stroke="${SILVER}" stroke-opacity="0.24"/>`;
  });
  b += titleBlock(w, h, { kicker: 'AERIS · PLATE 03 — RESPONDERS', title: 'FIELD', sub: 'Two portals, one chain of command.', y: 770, size: 52, subSize: 23, subGap: 32 });
  b += plateTag(w, h);
  b += frame(w, h, 22);
  files['aeris-gallery-3.svg'] = svg(w, h, b, 'Concept plate: AERIS mobile responder app showing a dispatched fire incident');
}

/* Ride Companion — cover (1600×1000) */
{
  const w = 1600, h = 1000, id = 'r0';
  let b = base(id, w, h, { cx: 68, cy: 30, halo: '#191b22', glow: '#5d6b7a' });
  b += stars(17, w, h, 110, 0.6);
  // moon
  b += `<circle cx="1210" cy="250" r="190" fill="url(#gd${id})"/><circle cx="1210" cy="250" r="112" fill="#d9d3c7" fill-opacity="0.92"/><circle cx="1168" cy="222" r="112" fill="#0b0b0f" fill-opacity="0.96"/><circle cx="1210" cy="250" r="150" fill="none" stroke="${SILVER}" stroke-opacity="0.28" stroke-dasharray="2 10"/><circle cx="1210" cy="250" r="196" fill="none" stroke="${GOLD}" stroke-opacity="0.2"/>`;
  // mountains
  b += `<path d="M0 640 L170 520 L300 600 L470 460 L610 580 L760 500 L900 610 L1060 520 L1210 600 L1380 500 L1600 620 V1000 H0Z" fill="#0b0c11" stroke="${SILVER}" stroke-opacity="0.22"/>`;
  b += `<path d="M0 720 L200 640 L380 700 L560 610 L760 710 L960 640 L1160 720 L1380 650 L1600 730 V1000 H0Z" fill="#07080b" stroke="${SILVER}" stroke-opacity="0.14"/>`;
  // winding road
  b += `<path d="M470 1000 C520 840 980 880 1010 760 C1040 660 700 690 720 600 C736 530 1010 560 1030 470" fill="none" stroke="${GOLD}" stroke-opacity="0.85" stroke-width="46" stroke-linecap="round"/>`;
  b += `<path d="M470 1000 C520 840 980 880 1010 760 C1040 660 700 690 720 600 C736 530 1010 560 1030 470" fill="none" stroke="#0b0c10" stroke-width="36" stroke-linecap="round"/>`;
  b += `<path d="M470 1000 C520 840 980 880 1010 760 C1040 660 700 690 720 600 C736 530 1010 560 1030 470" fill="none" stroke="${BONE}" stroke-opacity="0.55" stroke-width="2.5" stroke-dasharray="18 22" stroke-linecap="round"/>`;
  // waypoints
  const wp = (x, y, c = GOLD) => `<circle cx="${x}" cy="${y}" r="17" fill="#0b0b0f" stroke="${c}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="6" fill="${c}"/>`;
  b += wp(520, 905) + wp(945, 818) + wp(856, 690) + wp(760, 592) + wp(960, 520);
  // finish pin
  b += `<path d="M1030 322 C1030 278 1094 278 1094 322 C1094 352 1062 376 1062 376 C1062 376 1030 352 1030 322Z" fill="${CRIM}" stroke="${BONE}" stroke-opacity="0.8" stroke-width="2"/><circle cx="1062" cy="322" r="9" fill="${BONE}"/>`;
  b += titleShade(id, w, h, 0.6);
  b += titleBlock(w, h, { kicker: 'LVLY · PERSONAL PROJECT', title: 'RIDE COMPANION', sub: 'Good company for every road.', y: 872, size: 70, subSize: 28, subGap: 40 });
  b += `<text x="${w - 66}" y="86" text-anchor="end" font-family="${MONO}" font-size="17" letter-spacing="5" fill="${SILVER}" fill-opacity="0.65">PLAN · SHARE · ARRIVE</text>`;
  b += plateTag(w, h, 'PLATE 00 · CONCEPT COVER');
  b += frame(w, h);
  files['ride-companion-cover.svg'] = svg(w, h, b, 'Ride Companion concept cover: a winding road through moonlit mountains with waypoints and a destination pin');
}

/* Ride Companion — gallery 1 (1200×900) */
{
  const w = 1200, h = 900, id = 'r1';
  let b = base(id, w, h, { cx: 50, cy: 40, halo: '#191b22', glow: '#5d6b7a' });
  b += stars(29, w, h, 50, 0.35);
  b += `<rect x="90" y="110" width="1020" height="560" fill="#0a0b0f" stroke="${SILVER}" stroke-opacity="0.35" stroke-width="2"/>`;
  // map grid & blocks
  for (let i = 1; i < 12; i += 1) b += `<line x1="${90 + i * 85}" y1="110" x2="${90 + i * 85}" y2="670" stroke="${SILVER}" stroke-opacity="0.07"/><line x1="90" y1="${110 + i * 51}" x2="1110" y2="${110 + i * 51}" stroke="${SILVER}" stroke-opacity="0.07"/>`;
  b += `<g fill="${SILVER}" fill-opacity="0.05" stroke="${SILVER}" stroke-opacity="0.12">${[[140, 170, 150, 90], [340, 150, 110, 130], [860, 160, 170, 110], [150, 500, 130, 110], [920, 480, 140, 130], [560, 140, 120, 70]].map(([x, y, bw, bh]) => `<rect x="${x}" y="${y}" width="${bw}" height="${bh}"/>`).join('')}</g>`;
  // route
  b += `<path d="M210 560 C330 600 380 470 470 470 S600 600 700 520 S820 300 940 300" fill="none" stroke="${GOLD}" stroke-opacity="0.85" stroke-width="9" stroke-linecap="round"/>`;
  b += `<path d="M210 560 C330 600 380 470 470 470 S600 600 700 520 S820 300 940 300" fill="none" stroke="${BONE}" stroke-opacity="0.7" stroke-width="2.5" stroke-dasharray="14 16"/>`;
  const stop = (x, y, label, done = false) => `<g><circle cx="${x}" cy="${y}" r="18" fill="#0b0b0f" stroke="${done ? GOLD : CRIM_HOT}" stroke-width="3.5"/><circle cx="${x}" cy="${y}" r="6" fill="${done ? GOLD : CRIM_HOT}"/><text x="${x + 28}" y="${y + 6}" font-family="${MONO}" font-size="16" letter-spacing="2" fill="${BONE}">${label}</text></g>`;
  b += stop(210, 560, 'PICK-UP', true) + stop(470, 470, 'MEET POINT') + stop(700, 520, 'REST STOP') + stop(940, 300, 'DROP-OFF');
  b += `<rect x="790" y="560" width="290" height="80" fill="#0c0c11" stroke="${GOLD}" stroke-opacity="0.7" stroke-width="2"/><text x="810" y="594" font-family="${MONO}" font-size="13" letter-spacing="3" fill="${GOLD}">SHARED WITH 2 COMPANIONS</text><text x="810" y="622" font-family="${SERIF}" font-style="italic" font-size="24" fill="${BONE}">Live trip progress</text>`;
  b += titleBlock(w, h, { kicker: 'RIDE COMPANION · PLATE 01 — THE ROUTE', title: 'WAYPOINTS', sub: 'One shared route, every traveller in the loop.', y: 770, size: 52, subSize: 23, subGap: 32 });
  b += plateTag(w, h);
  b += frame(w, h, 22);
  files['ride-companion-gallery-1.svg'] = svg(w, h, b, 'Concept plate: Ride Companion shared route map with pick-up, meet point, rest stop, and drop-off');
}

/* Uniform Detection — cover (1600×1000) */
{
  const w = 1600, h = 1000, id = 'u0';
  let b = base(id, w, h, { cx: 66, cy: 40, halo: '#1a1d20', glow: '#4d6a74' });
  const cx = 1120, cy = 430;
  b += `<circle cx="${cx}" cy="${cy}" r="360" fill="url(#gl${id})" opacity="0.6"/><circle cx="${cx}" cy="${cy}" r="320" fill="url(#gd${id})"/>`;
  b += rays(cx, cy, 190, 410, 40, 0.12);
  b += rings(cx, cy, [[230, 0.26], [270, 0.2, 1, '5 12'], [320, 0.16], [372, 0.1]]);
  // shield outline
  b += `<path d="M${cx} ${cy - 200} L${cx + 170} ${cy - 140} V${cy + 10} C${cx + 170} ${cy + 130} ${cx + 80} ${cy + 200} ${cx} ${cy + 236} C${cx - 80} ${cy + 200} ${cx - 170} ${cy + 130} ${cx - 170} ${cy + 10} V${cy - 140} Z" fill="#0c0e12" stroke="${BONE}" stroke-opacity="0.82" stroke-width="3.5"/>`;
  b += `<path d="M${cx} ${cy - 174} L${cx + 146} ${cy - 124} V${cy + 6} C${cx + 146} ${cy + 110} ${cx + 70} ${cy + 172} ${cx} ${cy + 204} C${cx - 70} ${cy + 172} ${cx - 146} ${cy + 110} ${cx - 146} ${cy + 6} V${cy - 124} Z" fill="none" stroke="${GOLD}" stroke-opacity="0.55" stroke-dasharray="3 9"/>`;
  // collar + tie
  b += `<path d="M${cx - 104} ${cy - 130} L${cx - 34} ${cy - 56} L${cx} ${cy - 96} L${cx + 34} ${cy - 56} L${cx + 104} ${cy - 130}" fill="none" stroke="${BONE}" stroke-opacity="0.85" stroke-width="3.5"/>`;
  b += `<path d="M${cx - 22} ${cy - 54} L${cx + 22} ${cy - 54} L${cx + 34} ${cy + 70} L${cx} ${cy + 150} L${cx - 34} ${cy + 70} Z" fill="${CRIM}" fill-opacity="0.85" stroke="${BONE}" stroke-opacity="0.75" stroke-width="2.5"/>`;
  b += `<path d="M${cx - 34} ${cy + 8} L${cx + 34} ${cy + 8}" stroke="${BONE}" stroke-opacity="0.5" stroke-width="2"/>`;
  // detection frame
  b += `<rect x="${cx - 226}" y="${cy - 236}" width="452" height="510" fill="none" stroke="${BONE}" stroke-opacity="0.3" stroke-dasharray="8 8"/>`;
  b += `<g transform="translate(${cx - 226} ${cy - 290})"><rect x="0" y="0" width="256" height="36" fill="#131318" stroke="${SILVER}" stroke-opacity="0.6"/><circle cx="20" cy="18" r="6" fill="${CRIM_HOT}"/><text x="38" y="24" font-family="${MONO}" font-size="18" letter-spacing="3" fill="${BONE}">UNIFORM · 0.94</text></g>`;
  b += spark(cx + 270, cy - 210, 1.6, GOLD, 0.85) + spark(cx - 270, cy - 150, 1.1, BONE, 0.6) + spark(cx + 250, cy + 190, 1.2, BONE, 0.6);
  b += titleShade(id, w, h, 0.6);
  b += titleBlock(w, h, { kicker: 'LVLY · AI & COMPUTER VISION', title: 'UNIFORM DETECTION', sub: 'Compliance checks, seen and reported automatically.', y: 872, size: 66, subSize: 27, subGap: 40 });
  b += `<text x="${w - 66}" y="86" text-anchor="end" font-family="${MONO}" font-size="17" letter-spacing="5" fill="${SILVER}" fill-opacity="0.65">YOLO · REACT · DJANGO</text>`;
  b += plateTag(w, h, 'PLATE 00 · CONCEPT COVER');
  b += frame(w, h);
  files['uniform-detection-cover.svg'] = svg(w, h, b, 'Uniform Detection concept cover: a detection frame around a shield, collar, and crimson tie');
}

/* Uniform Detection — gallery 1: detection frame (1200×900) */
{
  const w = 1200, h = 900, id = 'u1';
  let b = base(id, w, h, { cx: 50, cy: 40, halo: '#1a1d20', glow: '#4d6a74' });
  b += `<rect x="96" y="100" width="1008" height="590" fill="#0a0b0e" stroke="${SILVER}" stroke-opacity="0.35" stroke-width="2"/>`;
  for (let i = 1; i < 8; i += 1) b += `<line x1="96" y1="${100 + i * 74}" x2="1104" y2="${100 + i * 74}" stroke="${BONE}" stroke-opacity="0.05"/>`;
  // three student silhouettes
  const person = (x, base, scale, checked, label, conf) => {
    const s = scale;
    let g = `<g transform="translate(${x} ${base})">`;
    g += `<ellipse cx="0" cy="${-20 * s}" rx="${56 * s}" ry="${16 * s}" fill="#000" fill-opacity="0.5"/>`;
    g += `<circle cx="0" cy="${-232 * s}" r="${38 * s}" fill="#16181d" stroke="${BONE}" stroke-opacity="0.7" stroke-width="2.5"/>`;
    g += `<path d="M${-46 * s} ${-96 * s} L${-38 * s} ${-180 * s} Q0 ${-206 * s} ${38 * s} ${-180 * s} L${46 * s} ${-96 * s} L${22 * s} ${-96 * s} L${18 * s} ${-16 * s} L${-18 * s} ${-16 * s} L${-22 * s} ${-96 * s} Z" fill="#14161b" stroke="${BONE}" stroke-opacity="0.75" stroke-width="2.5"/>`;
    g += `<path d="M${-16 * s} ${-186 * s} L0 ${-150 * s} L${16 * s} ${-186 * s}" fill="none" stroke="${GOLD}" stroke-opacity="0.9" stroke-width="3"/>`;
    g += `<path d="M0 ${-150 * s} L${8 * s} ${-128 * s} L0 ${-108 * s} L${-8 * s} ${-128 * s} Z" fill="${checked ? CRIM : '#3a2427'}" stroke="${GOLD}" stroke-opacity="0.7" stroke-width="1.5"/>`;
    g += `<rect x="${-70 * s}" y="${-286 * s}" width="${140 * s}" height="${300 * s}" fill="none" stroke="${checked ? CRIM_HOT : BONE}" stroke-opacity="0.9" stroke-width="2.5"/>`;
    g += `<rect x="${-70 * s}" y="${-322 * s}" width="${186 * s}" height="34" fill="${checked ? '#7d222c' : '#131318'}" stroke="${checked ? CRIM_HOT : SILVER}" stroke-opacity="0.6"/>`;
    g += `<text x="${-58 * s}" y="${-299 * s}" font-family="${MONO}" font-size="${18 * s}" fill="${BONE}">${label} ${conf}</text></g>`;
    return g;
  };
  b += person(330, 630, 1, true, 'COMPLIANT', '0.96') + person(640, 630, 1, false, 'NON-COMPLIANT', '0.91') + person(930, 630, 0.86, true, 'COMPLIANT', '0.93');
  b += `<text x="124" y="146" font-family="${MONO}" font-size="18" letter-spacing="4" fill="${BONE}" fill-opacity="0.85">GATE 02 · MORNING ENTRY</text>`;
  b += `<circle cx="1040" cy="140" r="7" fill="${CRIM_HOT}"/><text x="1026" y="146" text-anchor="end" font-family="${MONO}" font-size="17" letter-spacing="3" fill="${BONE}" fill-opacity="0.8">SCANNING</text>`;
  b += titleBlock(w, h, { kicker: 'UNIFORM DETECTION · PLATE 01 — VISION', title: 'THE CHECK', sub: 'Each frame classified, scored, and logged.', y: 770, size: 52, subSize: 23, subGap: 32 });
  b += plateTag(w, h);
  b += frame(w, h, 22);
  files['uniform-detection-gallery-1.svg'] = svg(w, h, b, 'Concept plate: Uniform Detection scanning three figures and flagging one as non-compliant');
}

/* Uniform Detection — gallery 2: email notification flow (1200×900) */
{
  const w = 1200, h = 900, id = 'u2';
  let b = base(id, w, h, { cx: 42, cy: 42, halo: '#1a1d20', glow: '#4d6a74' });
  b += `<circle cx="600" cy="420" r="330" fill="url(#gd${id})"/>`;
  b += rings(600, 420, [[200, 0.14], [250, 0.12, 1, '5 11'], [310, 0.09]]);
  const step = (x, y, n, head, body, hot = false) => `<g><circle cx="${x}" cy="${y}" r="16" fill="${hot ? '#7d222c' : '#101014'}" stroke="${hot ? CRIM_HOT : GOLD}" stroke-width="2.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="${MONO}" font-size="14" fill="${BONE}">${n}</text><text x="${x}" y="${y - 36}" text-anchor="middle" font-family="${MONO}" font-size="18" letter-spacing="3" fill="${BONE}">${head}</text><text x="${x}" y="${y - 62}" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-size="23" fill="${SILVER}" fill-opacity="0.9">${body}</text></g>`;
  const cols = [
    [150, 'FRAME', 'Camera capture'],
    [375, 'YOLO', 'Uniform model'],
    [600, 'DECISION', 'Compliant?'],
    [825, 'REACT', 'Review dashboard'],
    [1050, 'EMAIL', 'Report sent']
  ];
  // base line
  b += `<line x1="120" y1="430" x2="1080" y2="430" stroke="${SILVER}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="6 8"/>`;
  cols.forEach(([x, head, body], i) => {
    const hot = i === 2 || i === 4;
    b += step(x, 430, String(i + 1), head, body, hot);
    if (i < cols.length - 1) b += `<path d="M${x + 150} 424 l14 6 -14 6" fill="none" stroke="${GOLD}" stroke-opacity="0.8" stroke-width="2.5"/>`;
  });
  // non-compliant branch card
  b += `<path d="M600 446 V560 H840 V620" fill="none" stroke="${CRIM_HOT}" stroke-opacity="0.8" stroke-width="2.5" stroke-dasharray="5 7"/>`;
  b += `<rect x="660" y="576" width="380" height="120" fill="#150c0f" stroke="${CRIM_HOT}" stroke-opacity="0.75" stroke-width="2"/><rect x="660" y="576" width="6" height="120" fill="${CRIM_HOT}"/><text x="690" y="612" font-family="${MONO}" font-size="14" letter-spacing="3" fill="${CRIM_HOT}">NON-COMPLIANT RECORD</text><text x="690" y="642" font-family="${SERIF}" font-style="italic" font-size="25" fill="${BONE}">Student · Timestamp · Confidence</text><text x="690" y="672" font-family="${MONO}" font-size="13" letter-spacing="2" fill="${SILVER}" fill-opacity="0.8">Queued for email notification via Django</text>`;
  // compliant branch note
  b += `<path d="M600 414 V300 H300" fill="none" stroke="${GOLD}" stroke-opacity="0.7" stroke-width="2.5" stroke-dasharray="5 7"/>`;
  b += `<rect x="150" y="240" width="330" height="100" fill="#0c0d11" stroke="${GOLD}" stroke-opacity="0.7" stroke-width="2"/><text x="176" y="278" font-family="${MONO}" font-size="14" letter-spacing="3" fill="${GOLD}">COMPLIANT RECORD</text><text x="176" y="308" font-family="${SERIF}" font-style="italic" font-size="24" fill="${BONE}">Marked present — no alert.</text>`;
  b += titleBlock(w, h, { kicker: 'UNIFORM DETECTION · PLATE 02 — NOTIFY', title: 'THE REPORT', sub: 'From camera frame to inbox, without paperwork.', y: 770, size: 52, subSize: 23, subGap: 32 });
  b += plateTag(w, h);
  b += frame(w, h, 22);
  files['uniform-detection-gallery-2.svg'] = svg(w, h, b, 'Concept plate: Uniform Detection notification flow from camera frame to email report');
}

/* ═══════════════════════════ COMMISSION COVERS ═══════════════════════════ */

/* GMSAMS — academic system (1600×1000) */
{
  const w = 1600, h = 1000, id = 'g0';
  let b = base(id, w, h, { cx: 68, cy: 36, halo: '#1d1b1f' });
  const cx = 1130;
  b += `<circle cx="${cx}" cy="360" r="330" fill="url(#gd${id})"/><circle cx="${cx}" cy="360" r="250" fill="url(#gl${id})" opacity="0.55"/>`;
  b += rings(cx, 360, [[220, 0.26], [260, 0.2, 1, '5 12'], [310, 0.15], [356, 0.1]]);
  // gothic school arch
  b += `<path d="M${cx - 190} 640 V330 C${cx - 190} 190 ${cx - 70} 120 ${cx} 70 C${cx + 70} 120 ${cx + 190} 190 ${cx + 190} 330 V640 Z" fill="#0b0c10" stroke="${BONE}" stroke-opacity="0.8" stroke-width="3.5"/>`;
  b += `<path d="M${cx - 156} 640 V340 C${cx - 156} 228 ${cx - 56} 168 ${cx} 126 C${cx + 56} 168 ${cx + 156} 228 ${cx + 156} 340 V640 Z" fill="none" stroke="${GOLD}" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="3 9"/>`;
  b += `<line x1="${cx}" y1="126" x2="${cx}" y2="640" stroke="${SILVER}" stroke-opacity="0.22" stroke-width="2"/>`;
  // columns
  [-190, -70, 70, 190].forEach((dx) => { b += `<rect x="${cx + dx - 9}" y="330" width="18" height="310" fill="#14141a" stroke="${SILVER}" stroke-opacity="0.4" stroke-width="1.5"/>`; });
  // graduation cap
  b += `<g transform="translate(${cx} 300)"><path d="M-112 -20 L0 -70 L112 -20 L0 30 Z" fill="#14151a" stroke="${BONE}" stroke-opacity="0.85" stroke-width="3"/><path d="M-62 8 V58 C-30 82 30 82 62 58 V8" fill="none" stroke="${BONE}" stroke-opacity="0.85" stroke-width="3"/><path d="M112 -20 V58" stroke="${GOLD}" stroke-width="3"/><circle cx="112" cy="66" r="9" fill="${GOLD}"/></g>`;
  // open book + laurel
  b += `<path d="M${cx - 84} 480 C${cx - 48} 462 ${cx - 22} 466 ${cx} 482 C${cx + 22} 466 ${cx + 48} 462 ${cx + 84} 480 V556 C${cx + 48} 540 ${cx + 22} 544 ${cx} 560 C${cx - 22} 544 ${cx - 48} 540 ${cx - 84} 556 Z" fill="#14141a" stroke="${BONE}" stroke-opacity="0.8" stroke-width="2.5"/><path d="M${cx} 482 V560" stroke="${GOLD}" stroke-width="2"/>`;
  b += `<path d="M${cx - 60} 512 h38 M${cx - 60} 530 h30 M${cx + 22} 512 h38 M${cx + 22} 530 h30" stroke="${SILVER}" stroke-opacity="0.5" stroke-width="2"/>`;
  // ledger rows on the left
  const rows = [['Q1', '0.92', '92'], ['Q2', '0.86', '86'], ['Q3', '0.95', '95'], ['Q4', '0.89', '89']];
  rows.forEach(([q, v, n], i) => { const y = 190 + i * 74; b += `<g><rect x="120" y="${y}" width="470" height="56" fill="#0c0d11" stroke="${SILVER}" stroke-opacity="0.22"/><text x="144" y="${y + 35}" font-family="${MONO}" font-size="19" letter-spacing="3" fill="${GOLD}">${q}</text><text x="220" y="${y + 35}" font-family="${SERIF}" font-style="italic" font-size="24" fill="${SILVER}" fill-opacity="0.9">Grade ledger</text><rect x="420" y="${y + 22}" width="110" height="8" fill="#1c1c22"/><rect x="420" y="${y + 22}" width="${n}" height="8" fill="${GOLD}"/><text x="566" y="${y + 34}" text-anchor="end" font-family="${MONO}" font-size="17" fill="${BONE}">${v}</text></g>`; });
  b += `<text x="120" y="152" font-family="${MONO}" font-size="17" letter-spacing="5" fill="${SILVER}" fill-opacity="0.7">ACADEMIC RECORDS · LIVE</text>`;
  b += titleShade(id, w, h, 0.62);
  b += titleBlock(w, h, { kicker: 'COMMISSION · ACADEMIC MANAGEMENT SYSTEM', title: 'GMSAMS', sub: 'Grade Management & Academic Monitoring System', y: 872, size: 74, subSize: 28, subGap: 42 });
  b += `<text x="${w - 66}" y="86" text-anchor="end" font-family="${MONO}" font-size="17" letter-spacing="5" fill="${SILVER}" fill-opacity="0.65">LARAVEL · REACT · MYSQL · REDIS</text>`;
  b += plateTag(w, h, 'PLATE 00 · CONCEPT COVER');
  b += frame(w, h);
  files['commission-gmsams.svg'] = svg(w, h, b, 'GMSAMS concept cover: a gothic academic arch with graduation cap, open book, and grade ledger rows');
}

/* Sleepywears.ph — business management system (1600×1000) */
{
  const w = 1600, h = 1000, id = 's0';
  let b = base(id, w, h, { cx: 68, cy: 38, halo: '#1d1a1e' });
  const cx = 1130;
  b += `<circle cx="${cx}" cy="380" r="330" fill="url(#gl${id})" opacity="0.7"/><circle cx="${cx}" cy="380" r="260" fill="url(#gd${id})"/>`;
  b += rings(cx, 380, [[250, 0.24], [290, 0.18, 1, '5 12'], [340, 0.12]]);
  // hanger
  b += `<path d="M${cx} 200 C${cx} 168 ${cx + 40} 160 ${cx + 40} 192 C${cx + 40} 214 ${cx} 218 ${cx} 240 L${cx - 196} 356 Q${cx - 214} 372 ${cx - 190} 376 H${cx + 190} Q${cx + 214} 372 ${cx + 196} 356 Z" fill="none" stroke="${BONE}" stroke-opacity="0.85" stroke-width="4" stroke-linejoin="round"/>`;
  // garment
  b += `<path d="M${cx - 128} 376 L${cx - 196} 430 L${cx - 150} 500 L${cx - 102} 468 V636 H${cx + 102} V468 L${cx + 150} 500 L${cx + 196} 430 L${cx + 128} 376 Q${cx} 430 ${cx - 128} 376 Z" fill="#121318" stroke="${BONE}" stroke-opacity="0.8" stroke-width="3"/>`;
  b += `<path d="M${cx - 50} 386 Q${cx} 428 ${cx + 50} 386" fill="none" stroke="${GOLD}" stroke-width="3"/>`;
  // price tag
  b += `<g transform="translate(${cx + 120} 470) rotate(14)"><path d="M0 0 H112 L156 40 L112 80 H0 Z" fill="#15161b" stroke="${GOLD}" stroke-width="2.5"/><circle cx="24" cy="40" r="8" fill="none" stroke="${GOLD}" stroke-width="2.5"/><text x="44" y="47" font-family="${MONO}" font-size="18" letter-spacing="2" fill="${BONE}">ORDER</text></g>`;
  // invoice node list
  const items = [['INVOICE', 'Auto-generated'], ['INVENTORY', 'Stock in check'], ['SALES', 'Gross & net income']];
  items.forEach(([a, c], i) => { const y = 190 + i * 86; b += `<g><rect x="118" y="${y}" width="404" height="64" fill="#0c0d11" stroke="${SILVER}" stroke-opacity="0.24"/><rect x="118" y="${y}" width="5" height="64" fill="${i === 0 ? CRIM_HOT : GOLD}"/><text x="146" y="${y + 28}" font-family="${MONO}" font-size="18" letter-spacing="4" fill="${BONE}">${a}</text><text x="146" y="${y + 51}" font-family="${SERIF}" font-style="italic" font-size="22" fill="${SILVER}" fill-opacity="0.88">${c}</text></g>`; });
  b += `<text x="118" y="152" font-family="${MONO}" font-size="17" letter-spacing="5" fill="${SILVER}" fill-opacity="0.7">FROM PAPER LEDGERS TO ONE SYSTEM</text>`;
  b += titleShade(id, w, h, 0.62);
  b += titleBlock(w, h, { kicker: 'COMMISSION · BUSINESS MANAGEMENT SYSTEM', title: 'SLEEPYWEARS.PH', sub: 'Orders, inventory, sales & invoicing in one place', y: 872, size: 66, subSize: 28, subGap: 42 });
  b += `<text x="${w - 66}" y="86" text-anchor="end" font-family="${MONO}" font-size="17" letter-spacing="5" fill="${SILVER}" fill-opacity="0.65">REACT · LARAVEL · REST API</text>`;
  b += plateTag(w, h, 'PLATE 00 · CONCEPT COVER');
  b += frame(w, h);
  files['commission-sleepywears.svg'] = svg(w, h, b, 'Sleepywears.ph concept cover: a garment on a hanger with a price tag and invoice, inventory, and sales elements');
}

/* LOELSKIEE Photography — portfolio (1600×1000) */
{
  const w = 1600, h = 1000, id = 'l0';
  let b = base(id, w, h, { cx: 68, cy: 38, halo: '#17181c', glow: '#6b6357' });
  const cx = 1140, cy = 380;
  b += `<circle cx="${cx}" cy="${cy}" r="330" fill="url(#gd${id})"/><circle cx="${cx}" cy="${cy}" r="240" fill="url(#gl${id})" opacity="0.6"/>`;
  // aperture blades
  b += `<circle cx="${cx}" cy="${cy}" r="230" fill="#0a0b0e" stroke="${BONE}" stroke-opacity="0.85" stroke-width="4"/>`;
  for (let i = 0; i < 6; i += 1) {
    const a = (i * 60 - 30) * (Math.PI / 180);
    const x1 = cx + Math.cos(a) * 230, y1 = cy + Math.sin(a) * 230;
    const a2 = a + 2.4, x2 = cx + Math.cos(a2) * 92, y2 = cy + Math.sin(a2) * 92;
    const a3 = a + 1.05, x3 = cx + Math.cos(a3) * 230, y3 = cy + Math.sin(a3) * 230;
    b += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)}" fill="none" stroke="${i % 2 ? GOLD : SILVER}" stroke-opacity="0.65" stroke-width="2.5"/>`;
  }
  b += `<circle cx="${cx}" cy="${cy}" r="92" fill="#14151a" stroke="${GOLD}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="62" fill="#07080a" stroke="${BONE}" stroke-opacity="0.5" stroke-width="2"/><circle cx="${cx - 20}" cy="${cy - 22}" r="16" fill="${BONE}" fill-opacity="0.36"/>`;
  b += rings(cx, cy, [[270, 0.2, 1, '6 12'], [312, 0.14]]);
  // film strip
  b += `<g transform="rotate(-6 420 380)"><rect x="90" y="290" width="560" height="190" fill="#0b0c10" stroke="${SILVER}" stroke-opacity="0.35" stroke-width="2"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => `<rect x="${104 + i * 50}" y="298" width="26" height="12" fill="#2a2a31"/><rect x="${104 + i * 50}" y="460" width="26" height="12" fill="#2a2a31"/>`).join('')}<rect x="130" y="324" width="148" height="122" fill="#15161c" stroke="${GOLD}" stroke-opacity="0.5"/><rect x="296" y="324" width="148" height="122" fill="#1a1b21" stroke="${GOLD}" stroke-opacity="0.5"/><rect x="462" y="324" width="148" height="122" fill="#121318" stroke="${GOLD}" stroke-opacity="0.5"/><path d="M150 430 L196 372 L226 404 L266 346" fill="none" stroke="${SILVER}" stroke-opacity="0.6" stroke-width="2"/><circle cx="370" cy="374" r="22" fill="none" stroke="${SILVER}" stroke-opacity="0.6" stroke-width="2"/><path d="M482 436 L530 388 L560 414 L606 360" fill="none" stroke="${SILVER}" stroke-opacity="0.6" stroke-width="2"/></g>`;
  // viewfinder corners
  b += `<path d="M1130 150 V90 H1190 M1450 90 H1510 V150 M1130 610 V670 H1190 M1450 670 H1510 V610" fill="none" stroke="${BONE}" stroke-opacity="0.55" stroke-width="3"/>`;
  b += titleShade(id, w, h, 0.62);
  b += titleBlock(w, h, { kicker: 'COMMISSION · PHOTOGRAPHY PORTFOLIO', title: 'LOELSKIEE', sub: 'Photography portfolio — let the images speak', y: 872, size: 74, subSize: 28, subGap: 42 });
  b += `<text x="${w - 66}" y="86" text-anchor="end" font-family="${MONO}" font-size="17" letter-spacing="5" fill="${SILVER}" fill-opacity="0.65">REACT · VITE · GALLERY</text>`;
  b += plateTag(w, h, 'PLATE 00 · CONCEPT COVER');
  b += frame(w, h);
  files['commission-loelskies.svg'] = svg(w, h, b, 'LOELSKIEE Photography concept cover: a camera aperture beside a strip of photographic frames');
}

/* ═══════════════════════════ ARTIFACT PLATES ═══════════════════════════ */

/* 01 — The Reliquary (wide 1600×900, 3D / Blender prop) */
{
  const w = 1600, h = 900, id = 't1', cx = 800, baseY = 720;
  let b = base(id, w, h, { cx: 50, cy: 40 });
  b += `<circle cx="${cx}" cy="380" r="330" fill="url(#gl${id})" opacity="0.75"/><circle cx="${cx}" cy="380" r="260" fill="url(#gd${id})"/>`;
  b += rings(cx, 360, [[210, 0.22], [250, 0.16, 1, '5 12'], [300, 0.1]]);
  b += rays(cx, 360, 190, 330, 36, 0.1);
  // hanging chain
  b += `<path d="M${cx} 0 V150" stroke="${GOLD}" stroke-width="3" stroke-dasharray="7 6"/><path d="M${cx - 34} 110 L${cx} 150 L${cx + 34} 110" fill="none" stroke="${GOLD}" stroke-width="3"/>`;
  // lantern cap + roof
  b += `<path d="M${cx - 130} 300 L${cx} 168 L${cx + 130} 300 Z" fill="#111218" stroke="${BONE}" stroke-opacity="0.85" stroke-width="3.5"/>`;
  b += `<path d="M${cx - 130} 300 H${cx + 130} V326 H${cx - 130} Z" fill="#15161c" stroke="${BONE}" stroke-opacity="0.85" stroke-width="3"/>`;
  b += spark(cx, 150, 2.2, GOLD, 0.9);
  // lantern body glass with rose
  b += `<rect x="${cx - 112}" y="326" width="224" height="250" fill="#17090c" stroke="${BONE}" stroke-opacity="0.85" stroke-width="3.5"/>`;
  b += `<circle cx="${cx}" cy="452" r="82" fill="url(#gl${id})"/><circle cx="${cx}" cy="452" r="72" fill="none" stroke="${GOLD}" stroke-width="3"/><circle cx="${cx}" cy="452" r="20" fill="${GOLD}" fill-opacity="0.8"/>`;
  b += rays(cx, 452, 22, 72, 12, 0.7, 0, GOLD, 2.5);
  b += `<path d="M${cx} 326 V380 M${cx} 524 V576 M${cx - 112} 452 H${cx - 72} M${cx + 72} 452 H${cx + 112}" stroke="${GOLD}" stroke-width="3"/>`;
  // ribs/columns
  [-112, 112].forEach((dx) => { b += `<rect x="${cx + dx - 16}" y="326" width="32" height="250" fill="#12131a" stroke="${SILVER}" stroke-opacity="0.45" stroke-width="2"/>`; });
  // base
  b += `<rect x="${cx - 150}" y="576" width="300" height="34" fill="#15161c" stroke="${BONE}" stroke-opacity="0.85" stroke-width="3"/><path d="M${cx - 132} 610 H${cx + 132} L${cx + 100} 660 H${cx - 100} Z" fill="#101116" stroke="${BONE}" stroke-opacity="0.8" stroke-width="3"/><rect x="${cx - 170}" y="660" width="340" height="42" fill="#15161c" stroke="${BONE}" stroke-opacity="0.85" stroke-width="3"/>`;
  b += diamond(cx, 681, 13, CRIM, GOLD, 2.5);
  b += `<ellipse cx="${cx}" cy="${baseY + 10}" rx="310" ry="26" fill="#000" fill-opacity="0.55"/>`;
  // candles
  [[-300, 1, 150], [300, 1, 170], [-420, 0.8, 120], [420, 0.8, 130]].forEach(([dx, s, ch]) => {
    const x = cx + dx, top = baseY - ch * s;
    b += `<rect x="${x - 12 * s}" y="${top}" width="${24 * s}" height="${ch * s}" fill="#1a1b21" stroke="${SILVER}" stroke-opacity="0.5" stroke-width="2"/><path d="M${x} ${top - 46 * s} C${x - 18 * s} ${top - 26 * s} ${x - 12 * s} ${top - 6 * s} ${x} ${top - 2 * s} C${x + 12 * s} ${top - 6 * s} ${x + 18 * s} ${top - 26 * s} ${x} ${top - 46 * s}Z" fill="${GOLD}" fill-opacity="0.9"/><circle cx="${x}" cy="${top - 20 * s}" r="${34 * s}" fill="url(#gl${id})" opacity="0.8"/>`;
  });
  b += titleShade(id, w, h, 0.6);
  b += titleBlock(w, h, { kicker: 'ARTIFACT 01 · 3D / BLENDER STUDY', title: 'THE RELIQUARY', sub: 'Gothic lantern prop · hard-surface &amp; emissive materials', y: 790, size: 50, subSize: 24, subGap: 30, x: 66 });
  b += frame(w, h, 22);
  files['artifact-01-reliquary.svg'] = svg(w, h, b, 'The Reliquary: a gothic lantern with a glowing rose window flanked by candles');
}

/* 02 — The Warden (tall 1000×1250, game-ready character) */
{
  const w = 1000, h = 1250, id = 't2', cx = 500;
  let b = base(id, w, h, { cx: 50, cy: 36, halo: '#191a20', glow: '#4d5a6b' });
  b += `<circle cx="${cx}" cy="430" r="330" fill="url(#gl${id})" opacity="0.7"/><circle cx="${cx}" cy="430" r="240" fill="url(#gd${id})"/>`;
  b += rings(cx, 430, [[250, 0.22], [290, 0.16, 1, '5 12'], [340, 0.1]]);
  // back halo
  b += `<circle cx="${cx}" cy="400" r="150" fill="none" stroke="${GOLD}" stroke-opacity="0.65" stroke-width="3"/><circle cx="${cx}" cy="400" r="172" fill="none" stroke="${GOLD}" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="3 10"/>`;
  // shoulders
  b += `<path d="M140 1130 C150 900 250 800 370 760 L430 850 L500 880 L570 850 L630 760 C750 800 850 900 860 1130 Z" fill="#101117" stroke="${BONE}" stroke-opacity="0.8" stroke-width="3.5"/>`;
  b += `<path d="M170 1010 C250 960 320 930 400 930 M830 1010 C750 960 680 930 600 930" fill="none" stroke="${GOLD}" stroke-opacity="0.55" stroke-width="2.5"/>`;
  b += `<path d="M330 820 C370 870 400 900 430 960 M670 820 C630 870 600 900 570 960" fill="none" stroke="${SILVER}" stroke-opacity="0.4" stroke-width="2.5"/>`;
  // helm
  b += `<path d="M330 600 C310 430 360 300 500 262 C640 300 690 430 670 600 C650 680 590 740 500 752 C410 740 350 680 330 600 Z" fill="#14151b" stroke="${BONE}" stroke-opacity="0.9" stroke-width="4"/>`;
  // crest
  b += `<path d="M500 262 C470 200 520 160 500 96 C560 150 560 220 520 276 Z" fill="${CRIM}" stroke="${BONE}" stroke-opacity="0.7" stroke-width="2.5"/>`;
  b += `<path d="M500 262 V752" stroke="${GOLD}" stroke-opacity="0.65" stroke-width="3"/>`;
  // visor slit
  b += `<path d="M370 500 H630 L610 544 H530 L500 566 L470 544 H390 Z" fill="#050507" stroke="${GOLD}" stroke-width="3"/>`;
  b += `<path d="M408 520 H456 M544 520 H592" stroke="${CRIM_HOT}" stroke-width="5" opacity="0.9"/>`;
  // breath vents
  for (let i = 0; i < 4; i += 1) b += `<line x1="${452 + (i % 2) * 46}" y1="${612 + i * 26}" x2="${472 + (i % 2) * 46}" y2="${612 + i * 26}" stroke="${SILVER}" stroke-opacity="0.6" stroke-width="3"/>`;
  b += `<path d="M330 600 C300 560 290 500 300 450 M670 600 C700 560 710 500 700 450" fill="none" stroke="${GOLD}" stroke-opacity="0.6" stroke-width="3"/>`;
  b += `<rect x="420" y="880" width="160" height="120" fill="#0d0e13" stroke="${GOLD}" stroke-opacity="0.6" stroke-width="2.5"/><path d="M500 904 L526 948 L500 992 L474 948 Z" fill="${CRIM}" stroke="${GOLD}" stroke-width="2.5"/>`;
  b += titleShade(id, w, h, 0.74);
  b += titleBlock(w, h, { kicker: 'ARTIFACT 02 · GAME-READY CHARACTER', title: 'THE WARDEN', sub: 'Armoured sentinel · sculpt &amp; material study', y: 1092, size: 54, subSize: 25, subGap: 34, x: 64 });
  b += frame(w, h, 22);
  files['artifact-02-warden.svg'] = svg(w, h, b, 'The Warden: an armoured helmeted sentinel with crimson visor slit and crest');
}

/* 03 — Sigil of the Maker (1200×900, graphic design) */
{
  const w = 1200, h = 900, id = 't3', cx = 600, cy = 380;
  let b = base(id, w, h, { cx: 50, cy: 42 });
  b += `<circle cx="${cx}" cy="${cy}" r="300" fill="url(#gd${id})"/><circle cx="${cx}" cy="${cy}" r="200" fill="url(#gl${id})" opacity="0.6"/>`;
  b += rings(cx, cy, [[240, 0.5, 3], [218, 0.35, 1], [226, 0.4, 1, '3 9'], [160, 0.3, 1, '2 8'], [96, 0.55, 3]]);
  b += rays(cx, cy, 232, 268, 48, 0.45, 0, GOLD, 2);
  // monogram
  b += `<text x="${cx}" y="${cy + 46}" text-anchor="middle" font-family="${SERIF}" font-size="150" font-weight="bold" letter-spacing="10" fill="${BONE}">LVLY</text>`;
  b += diamond(cx, cy - 150, 20, CRIM, GOLD, 3) + diamond(cx - 282, cy, 12, 'none', GOLD, 2.5) + diamond(cx + 282, cy, 12, 'none', GOLD, 2.5);
  b += `<path d="M${cx - 300} ${cy} H${cx - 262} M${cx + 262} ${cy} H${cx + 300} M${cx} ${cy - 300} V${cy - 256}" stroke="${GOLD}" stroke-width="3"/>`;
  b += `<text x="${cx}" y="${cy + 290}" text-anchor="middle" font-family="${MONO}" font-size="17" letter-spacing="8" fill="${GOLD}">CODEX NOCTIS · MMXXVI</text>`;
  b += titleBlock(w, h, { kicker: 'ARTIFACT 03 · GRAPHIC DESIGN', title: 'SIGIL OF THE MAKER', sub: 'Identity mark &amp; monogram study', y: 770, size: 46, subSize: 23, subGap: 30, x: 60 });
  b += frame(w, h, 22);
  files['artifact-03-sigil.svg'] = svg(w, h, b, 'Sigil of the Maker: a circular engraved emblem with the LVLY monogram');
}

/* 04 — The Quiet Blade (1200×900, game-ready prop) */
{
  const w = 1200, h = 900, id = 't4';
  let b = base(id, w, h, { cx: 50, cy: 42, halo: '#191a20', glow: '#4d5a6b' });
  b += `<circle cx="600" cy="400" r="320" fill="url(#gd${id})"/><circle cx="600" cy="400" r="190" fill="url(#gl${id})" opacity="0.55"/>`;
  b += rings(600, 400, [[260, 0.2, 1, '4 11'], [310, 0.14]]);
  // blade group rotated
  b += `<g transform="rotate(-38 600 400)">`;
  b += `<path d="M600 70 L646 250 V520 H554 V250 Z" fill="#1b1d24" stroke="${BONE}" stroke-opacity="0.9" stroke-width="3.5"/><path d="M600 70 V520" stroke="${GOLD}" stroke-width="3"/><path d="M600 70 L626 250 V500 H600 Z" fill="${BONE}" fill-opacity="0.14"/>`;
  // guard
  b += `<path d="M470 530 C520 508 560 520 600 540 C640 520 680 508 730 530 C712 560 660 566 600 566 C540 566 488 560 470 530 Z" fill="#14151b" stroke="${BONE}" stroke-opacity="0.9" stroke-width="3.5"/>`;
  b += diamond(490, 534, 12, CRIM, GOLD, 2.5) + diamond(710, 534, 12, CRIM, GOLD, 2.5);
  // grip
  b += `<rect x="580" y="566" width="40" height="200" fill="#16171d" stroke="${BONE}" stroke-opacity="0.85" stroke-width="3"/>`;
  for (let i = 0; i < 6; i += 1) b += `<path d="M580 ${590 + i * 30} L620 ${606 + i * 30}" stroke="${GOLD}" stroke-opacity="0.7" stroke-width="2.5"/>`;
  b += `<path d="M600 766 L626 800 L600 850 L574 800 Z" fill="${CRIM}" stroke="${GOLD}" stroke-width="3"/>`;
  b += `</g>`;
  // sparkles
  b += spark(780, 200, 1.8, BONE, 0.75) + spark(360, 640, 1.2, GOLD, 0.75) + spark(850, 590, 1.1, BONE, 0.5);
  b += titleBlock(w, h, { kicker: 'ARTIFACT 04 · GAME-READY PROP', title: 'THE QUIET BLADE', sub: 'Ritual dagger · model, texture &amp; lighting study', y: 770, size: 46, subSize: 23, subGap: 30, x: 60 });
  b += frame(w, h, 22);
  files['artifact-04-dagger.svg'] = svg(w, h, b, 'The Quiet Blade: an ornate ritual dagger set diagonally inside a glowing circle');
}

/* 05 — Cinder (1200×900, motion study) */
{
  const w = 1200, h = 900, id = 't5';
  let b = base(id, w, h, { cx: 50, cy: 70, halo: '#201416', glow: '#b0452f' });
  b += `<circle cx="600" cy="760" r="360" fill="url(#gl${id})" opacity="0.85"/>`;
  // embers
  const rnd = rng(77);
  let embers = '';
  for (let i = 0; i < 90; i += 1) {
    const x = 120 + rnd() * 960, y = 120 + rnd() * 600, r = 1.5 + rnd() * 5, op = 0.25 + rnd() * 0.65;
    embers += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${rnd() > 0.45 ? '#d8674f' : '#e6b26b'}" fill-opacity="${op.toFixed(2)}"/>`;
  }
  b += embers;
  // ember trails
  for (let i = 0; i < 8; i += 1) { const x = 180 + i * 112; b += `<path d="M${x} 720 C${x + 30} 600 ${x - 40} 500 ${x + 20} ${330 - i * 14}" fill="none" stroke="${GOLD}" stroke-opacity="0.22" stroke-width="${i % 3 === 0 ? 3 : 1.5}" stroke-dasharray="3 9"/>`; }
  // cinematic bars
  b += `<rect x="0" y="0" width="${w}" height="72" fill="#030304"/><rect x="0" y="${h - 72}" width="${w}" height="72" fill="#030304"/>`;
  b += `<text x="600" y="412" text-anchor="middle" font-family="${SERIF}" font-size="152" letter-spacing="26" fill="${BONE}">CINDER</text>`;
  b += `<text x="600" y="470" text-anchor="middle" font-family="${MONO}" font-size="18" letter-spacing="9" fill="${GOLD}">A MOTION TITLE STUDY</text>`;
  b += `<path d="M420 500 H780" stroke="${GOLD}" stroke-opacity="0.7" stroke-width="2"/><text x="86" y="52" font-family="${MONO}" font-size="15" letter-spacing="5" fill="${SILVER}" fill-opacity="0.7">AFTER EFFECTS · 00:24</text><text x="${w - 86}" y="52" text-anchor="end" font-family="${MONO}" font-size="15" letter-spacing="5" fill="${SILVER}" fill-opacity="0.7">ARTIFACT 05 · MOTION</text>`;
  b += `<text x="86" y="${h - 30}" font-family="${MONO}" font-size="14" letter-spacing="4" fill="${SILVER}" fill-opacity="0.6">SEQUENCE 01 · EMBERS &amp; TITLE CARD</text>`;
  b += frame(w, h, 22, false);
  files['artifact-05-cinder.svg'] = svg(w, h, b, 'Cinder: a cinematic motion title card with rising embers and gold lettering');
}

/* 06 — Nocturne (wide 1600×900, photography) */
{
  const w = 1600, h = 900, id = 't6';
  let b = base(id, w, h, { cx: 66, cy: 28, halo: '#171b26', glow: '#6f7f96' });
  b += stars(53, w, h, 150, 0.62);
  b += `<circle cx="1090" cy="250" r="150" fill="#d9d3c7" fill-opacity="0.94"/><circle cx="1060" cy="232" r="34" fill="#bfb9ad" fill-opacity="0.55"/><circle cx="1134" cy="294" r="22" fill="#bfb9ad" fill-opacity="0.5"/><circle cx="1090" cy="250" r="190" fill="url(#gd${id})"/><circle cx="1090" cy="250" r="215" fill="none" stroke="${SILVER}" stroke-opacity="0.2" stroke-dasharray="2 10"/>`;
  // birds
  b += `<g fill="none" stroke="#0a0a0c" stroke-width="3.5" stroke-linecap="round"><path d="M760 220 q14 -14 28 0 q14 -14 28 0"/><path d="M850 280 q11 -11 22 0 q11 -11 22 0"/><path d="M700 300 q9 -9 18 0 q9 -9 18 0"/><path d="M900 190 q8 -8 16 0 q8 -8 16 0"/></g>`;
  // rooftops
  b += `<path d="M0 900 V660 H120 V620 L190 580 L260 620 V660 H330 V560 L330 530 L350 530 L350 560 H430 V660 H520 V610 L610 540 L700 610 V700 H800 V640 L860 600 L920 640 V720 H1040 V620 L1110 570 L1180 620 V700 H1290 V600 L1340 560 V520 H1360 V560 L1410 600 V720 H1520 V660 H1600 V900 Z" fill="#06070a" stroke="${SILVER}" stroke-opacity="0.22"/>`;
  // lit windows
  b += `<g fill="${GOLD}" fill-opacity="0.7">${[[620, 620], [662, 660], [1340, 640], [146, 680], [1300, 700], [820, 672]].map(([x, y]) => `<rect x="${x}" y="${y}" width="14" height="20"/>`).join('')}</g>`;
  // power lines
  b += `<path d="M0 300 C400 360 900 360 1600 260" fill="none" stroke="#0a0a0c" stroke-width="3"/><path d="M0 340 C400 400 900 400 1600 300" fill="none" stroke="#0a0a0c" stroke-width="2"/>`;
  b += titleShade(id, w, h, 0.55);
  b += titleBlock(w, h, { kicker: 'ARTIFACT 06 · PHOTOGRAPHY', title: 'NOCTURNE', sub: 'Rooftops, wires, and a moon that watches back', y: 800, size: 56, subSize: 25, subGap: 34, x: 66 });
  b += frame(w, h, 22);
  files['artifact-06-nocturne.svg'] = svg(w, h, b, 'Nocturne: a moonlit rooftop skyline with stars, birds, and power lines');
}

/* 07 — Vesper (wide 1600×900, photography) */
{
  const w = 1600, h = 900, id = 't7';
  let b = base(id, w, h, { cx: 70, cy: 36, halo: '#1a1b20', glow: '#a58a5c' });
  // rain
  let rain = '';
  const rnd = rng(41);
  for (let i = 0; i < 70; i += 1) { const x = rnd() * w, y = rnd() * h, l = 20 + rnd() * 30; rain += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - l * 0.35).toFixed(0)}" y2="${(y + l).toFixed(0)}" stroke="${SILVER}" stroke-opacity="${(0.06 + rnd() * 0.12).toFixed(2)}" stroke-width="1.5"/>`; }
  b += rain;
  // lamp post
  b += `<rect x="1176" y="240" width="14" height="560" fill="#07080a"/><path d="M1183 560 C1183 470 1100 470 1060 430" fill="none" stroke="#07080a" stroke-width="12" stroke-linecap="round"/><path d="M1044 386 L1076 386 L1090 430 L1030 430 Z" fill="#0a0b0e" stroke="${GOLD}" stroke-opacity="0.7" stroke-width="2.5"/><circle cx="1060" cy="430" r="150" fill="url(#gl${id})" opacity="0.95"/><circle cx="1060" cy="430" r="22" fill="#f0d9a8" fill-opacity="0.95"/>`;
  // light cone
  b += `<path d="M1030 430 L880 900 H1300 L1090 430 Z" fill="${GOLD}" fill-opacity="0.09"/>`;
  // distant figure with umbrella
  b += `<g transform="translate(1060 900)" fill="#040405"><path d="M-70 -250 Q0 -330 70 -250 Q40 -268 0 -262 Q-40 -268 -70 -250 Z"/><rect x="-2" y="-262" width="4" height="120"/><path d="M-26 -146 H26 L34 -56 H-34 Z"/><rect x="-20" y="-60" width="14" height="62"/><rect x="6" y="-60" width="14" height="62"/><circle cx="0" cy="-170" r="22"/></g>`;
  // wet ground reflection
  b += `<rect x="0" y="800" width="${w}" height="100" fill="#040405"/><ellipse cx="1060" cy="836" rx="190" ry="16" fill="${GOLD}" fill-opacity="0.14"/><path d="M0 800 H1600" stroke="${SILVER}" stroke-opacity="0.16" stroke-width="2"/>`;
  b += titleShade(id, w, h, 0.6);
  b += titleBlock(w, h, { kicker: 'ARTIFACT 07 · PHOTOGRAPHY', title: 'VESPER', sub: 'A street lamp, a little rain, and someone walking home', y: 800, size: 56, subSize: 25, subGap: 34, x: 66 });
  b += frame(w, h, 22);
  files['artifact-07-vesper.svg'] = svg(w, h, b, 'Vesper: a lone figure with an umbrella beneath a warm street lamp in the rain');
}

/* 08 — The Chapel (tall 1000×1250, 3D environment) */
{
  const w = 1000, h = 1250, id = 't8';
  let b = base(id, w, h, { cx: 50, cy: 30, halo: '#1a1c24', glow: '#6f7f96' });
  // floor
  b += `<path d="M0 1250 L380 860 H620 L1000 1250 Z" fill="#0a0b0f"/>`;
  for (let i = 0; i < 7; i += 1) { const y = 890 + i * 52; b += `<line x1="${380 - i * 46}" y1="${y}" x2="${620 + i * 46}" y2="${y}" stroke="${SILVER}" stroke-opacity="0.16" stroke-width="1.5"/>`; }
  b += `<path d="M500 1250 L500 870" stroke="${GOLD}" stroke-opacity="0.4" stroke-width="2" stroke-dasharray="14 12"/>`;
  // nested gothic arches (perspective)
  const arch = (inset, sky) => {
    const x0 = 300 + inset * 0.32, x1 = 700 - inset * 0.32, top = 140 + inset * 0.9, spring = 560 - inset * 0.3, bottom = 860 - inset * 0.35;
    return `<path d="M${x0} ${bottom} V${spring} C${x0} ${spring - (spring - top) * 0.55} ${(x0 + x1) / 2 - 40} ${top + 60} 500 ${top} C${(x0 + x1) / 2 + 40} ${top + 60} ${x1} ${spring - (spring - top) * 0.55} ${x1} ${spring} V${bottom} Z" fill="${sky}" stroke="${BONE}" stroke-opacity="${0.75 - inset * 0.008}" stroke-width="${6 - inset * 0.05}"/>`;
  };
  b += arch(0, '#0b0c11');
  b += `<circle cx="500" cy="560" r="240" fill="url(#gl${id})" opacity="0.6"/>`;
  // rose window
  const ry = 420;
  b += `<circle cx="500" cy="${ry}" r="108" fill="#121722" stroke="${BONE}" stroke-opacity="0.85" stroke-width="4"/><circle cx="500" cy="${ry}" r="78" fill="none" stroke="${GOLD}" stroke-opacity="0.8" stroke-width="2.5"/>`;
  b += rays(500, ry, 26, 104, 16, 0.7, 0, GOLD, 3);
  b += rays(500, ry, 56, 104, 16, 0.55, 11.25, SILVER, 2);
  b += `<circle cx="500" cy="${ry}" r="28" fill="${GOLD}" fill-opacity="0.75"/>`;
  b += `<circle cx="500" cy="${ry}" r="150" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-dasharray="3 10"/>`;
  b += arch(55, 'none') + arch(110, 'none') + arch(165, 'none');
  // columns foreground
  [[170, 1], [830, 1], [248, 0.8], [752, 0.8]].forEach(([x, s]) => {
    const top = 1250 - 760 * s;
    b += `<rect x="${x - 26 * s}" y="${top}" width="${52 * s}" height="${760 * s}" fill="#0d0e13" stroke="${SILVER}" stroke-opacity="0.35" stroke-width="2"/><rect x="${x - 40 * s}" y="${top - 26 * s}" width="${80 * s}" height="${26 * s}" fill="#12131a" stroke="${SILVER}" stroke-opacity="0.42" stroke-width="2"/><rect x="${x - 40 * s}" y="${top + 760 * s - 34 * s}" width="${80 * s}" height="${34 * s}" fill="#12131a" stroke="${SILVER}" stroke-opacity="0.42" stroke-width="2"/>`;
  });
  // candles on floor
  [[420, 950], [468, 978], [536, 978], [584, 950]].forEach(([x, y]) => { b += `<rect x="${x - 5}" y="${y - 46}" width="10" height="46" fill="#1c1d23" stroke="${SILVER}" stroke-opacity="0.5"/><circle cx="${x}" cy="${y - 60}" r="22" fill="url(#gl${id})"/><ellipse cx="${x}" cy="${y - 58}" rx="5" ry="10" fill="#e6b26b"/>`; });
  // light shafts
  b += `<path d="M500 560 L620 420 L900 860 H660 Z" fill="${BONE}" fill-opacity="0.045"/><path d="M500 560 L380 420 L100 860 H340 Z" fill="${BONE}" fill-opacity="0.035"/>`;
  b += titleShade(id, w, h, 0.78);
  b += titleBlock(w, h, { kicker: 'ARTIFACT 08 · 3D ENVIRONMENT', title: 'THE CHAPEL', sub: 'Nave, rose window &amp; candlelight in Blender', y: 1086, size: 54, subSize: 25, subGap: 34, x: 64 });
  b += frame(w, h, 22);
  files['artifact-08-chapel.svg'] = svg(w, h, b, 'The Chapel: nested gothic arches and a glowing rose window above candlelight');
}

/* 09 — The Seal (wide 1600×900, generative experiment) */
{
  const w = 1600, h = 900, id = 't9', cx = 800, cy = 420;
  let b = base(id, w, h, { cx: 50, cy: 46 });
  b += `<circle cx="${cx}" cy="${cy}" r="330" fill="url(#gl${id})" opacity="0.7"/><circle cx="${cx}" cy="${cy}" r="250" fill="url(#gd${id})"/>`;
  b += rings(cx, cy, [[300, 0.4, 2], [286, 0.3, 1, '2 8'], [232, 0.5, 3], [196, 0.35, 1], [140, 0.5, 2], [92, 0.6, 3]]);
  b += rays(cx, cy, 238, 286, 72, 0.55, 0, GOLD, 3);
  b += rays(cx, cy, 100, 196, 24, 0.4, 0, SILVER, 2);
  b += rays(cx, cy, 100, 140, 12, 0.6, 15, GOLD, 5);
  // runes (letters around circle)
  'LVLYCODEXNOCTIS'.split('').forEach((ch, i, arr) => {
    const a = ((i / arr.length) * 360 - 90) * (Math.PI / 180);
    const x = cx + Math.cos(a) * 160, y = cy + Math.sin(a) * 160 + 9;
    b += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-family="${SERIF}" font-size="30" fill="${BONE}" fill-opacity="0.9" transform="rotate(${(i / arr.length) * 360} ${x.toFixed(1)} ${(y - 9).toFixed(1)})">${ch}</text>`;
  });
  b += `<circle cx="${cx}" cy="${cy}" r="48" fill="#0b0b0f" stroke="${GOLD}" stroke-width="3"/><path d="M${cx} ${cy - 30} L${cx + 22} ${cy} L${cx} ${cy + 30} L${cx - 22} ${cy} Z" fill="${CRIM}"/>`;
  b += diamond(cx, cy - 330, 16, 'none', GOLD, 3) + diamond(cx, cy + 330, 16, 'none', GOLD, 3) + diamond(cx - 330, cy, 16, 'none', GOLD, 3) + diamond(cx + 330, cy, 16, 'none', GOLD, 3);
  b += stars(9, w, h, 60, 0.9);
  b += titleShade(id, w, h, 0.62);
  b += titleBlock(w, h, { kicker: 'ARTIFACT 09 · GENERATIVE EXPERIMENT', title: 'THE SEAL', sub: 'Procedural ring system · p5.js sketch', y: 790, size: 52, subSize: 24, subGap: 32, x: 66 });
  b += frame(w, h, 22);
  files['artifact-09-seal.svg'] = svg(w, h, b, 'The Seal: a procedural circular sigil with seventy-two rays and engraved lettering');
}

/* 10 — Hollow Crown (wide 1600×900, poster / typography) */
{
  const w = 1600, h = 900, id = 't10';
  let b = base(id, w, h, { cx: 50, cy: 44, halo: '#1b191d' });
  b += `<circle cx="800" cy="380" r="330" fill="url(#gd${id})"/><circle cx="800" cy="380" r="220" fill="url(#gl${id})" opacity="0.5"/>`;
  b += rings(800, 380, [[260, 0.25, 1, '3 10'], [300, 0.16]]);
  // crown outline
  const crown = 'M640 480 L600 300 L700 390 L800 260 L900 390 L1000 300 L960 480 Z';
  b += `<path d="${crown}" fill="#111217" stroke="${BONE}" stroke-opacity="0.9" stroke-width="5" stroke-linejoin="round"/>`;
  b += `<path d="M640 452 H960" stroke="${GOLD}" stroke-width="4"/><rect x="638" y="480" width="324" height="30" fill="#15161c" stroke="${BONE}" stroke-opacity="0.85" stroke-width="3.5"/>`;
  b += [600, 800, 1000].map((x, i) => `<circle cx="${x}" cy="${i === 1 ? 260 : 300}" r="14" fill="${i === 1 ? CRIM : '#0b0b0f'}" stroke="${GOLD}" stroke-width="3.5"/>`).join('');
  b += diamond(680, 466, 10, CRIM, GOLD, 2.5) + diamond(800, 466, 13, CRIM, GOLD, 2.5) + diamond(920, 466, 10, CRIM, GOLD, 2.5);
  // editorial frame + bars
  b += `<text x="70" y="100" font-family="${MONO}" font-size="16" letter-spacing="6" fill="${GOLD}">POSTER STUDY · NO. 10</text><text x="70" y="128" font-family="${MONO}" font-size="14" letter-spacing="4" fill="${SILVER}" fill-opacity="0.65">TYPOGRAPHY · LAYOUT · ENGRAVING</text>`;
  b += `<text x="${w - 70}" y="100" text-anchor="end" font-family="${SERIF}" font-size="30" font-style="italic" fill="${SILVER}" fill-opacity="0.8">Vanitas series</text>`;
  b += `<text x="800" y="640" text-anchor="middle" font-family="${SERIF}" font-size="128" letter-spacing="14" fill="${BONE}">HOLLOW</text><text x="800" y="752" text-anchor="middle" font-family="${SERIF}" font-size="128" font-style="italic" letter-spacing="10" fill="${GOLD}">crown</text>`;
  b += `<text x="70" y="${h - 54}" font-family="${MONO}" font-size="14" letter-spacing="4" fill="${SILVER}" fill-opacity="0.6">A STUDY IN WEIGHT, VOID &amp; ORNAMENT</text>`;
  b += frame(w, h, 22);
  files['artifact-10-hollow-crown.svg'] = svg(w, h, b, 'Hollow Crown: an editorial poster study with a crown outline above large serif typography');
}

/* 11 — Static Bloom (wide 1600×900, creative coding) */
{
  const w = 1600, h = 900, id = 't11', cx = 800, cy = 450;
  let b = base(id, w, h, { cx: 50, cy: 50, halo: '#181a20', glow: '#4d6a74' });
  b += `<circle cx="${cx}" cy="${cy}" r="330" fill="url(#gl${id})" opacity="0.7"/><circle cx="${cx}" cy="${cy}" r="250" fill="url(#gd${id})"/>`;
  // nested rotated polygons with nodes
  let last = '';
  for (let layer = 0; layer < 6; layer += 1) {
    const n = 16 - layer * 2, r = 330 - layer * 46, rot = layer * (90 / n);
    const pts = [];
    for (let i = 0; i < n; i += 1) { const a = ((i * 360) / n + rot - 90) * (Math.PI / 180); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z';
    b += `<path d="${d}" fill="none" stroke="${layer % 2 ? GOLD : BONE}" stroke-opacity="${(0.55 - layer * 0.06).toFixed(2)}" stroke-width="${layer === 0 ? 2.5 : 1.6}"/>`;
    last += pts.filter((_, i) => i % 2 === 0).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${4 - layer * 0.4}" fill="${layer % 2 ? GOLD : BONE}" fill-opacity="0.85"/>`).join('');
  }
  b += last;
  b += `<circle cx="${cx}" cy="${cy}" r="44" fill="#0b0c10" stroke="${GOLD}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="16" fill="${CRIM_HOT}"/>`;
  b += rings(cx, cy, [[360, 0.22, 1, '2 10'], [402, 0.12]]);
  b += stars(31, w, h, 70, 0.95);
  b += titleShade(id, w, h, 0.64);
  b += titleBlock(w, h, { kicker: 'ARTIFACT 11 · CREATIVE CODING', title: 'STATIC BLOOM', sub: 'Rotated polygon study · canvas experiment', y: 790, size: 52, subSize: 24, subGap: 32, x: 66 });
  b += frame(w, h, 22);
  files['artifact-11-static-bloom.svg'] = svg(w, h, b, 'Static Bloom: six nested rotated polygons with luminous nodes around a crimson core');
}

/* ────────────────────────────── writer ────────────────────────────── */
fs.mkdirSync(OUT, { recursive: true });
let total = 0;
for (const [name, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, name), content, 'utf8');
  total += 1;
}
console.log(`Generated ${total} SVG plates in assets/img/:\n` + Object.keys(files).map((n) => `  ${n} (${(files[n].length / 1024).toFixed(1)} kB)`).join('\n'));
