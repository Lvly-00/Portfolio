/* global window */
/**
 * LVLY — Codex Noctis
 * Single source of truth for the chapters, the interactive hands, and contact links.
 * Update the contact values below before publishing.
 */
(function () {
  'use strict';

  const chapters = [
    {
      id: 'archive',
      roman: 'I',
      folio: 'Folio 01',
      title: 'The Archive',
      short: 'About & Journey',
      tagline: 'Who waits behind the veil.',
      description: 'Personal introduction, background, and the road that shaped the maker.',
      href: 'archive.html'
    },
    {
      id: 'projects',
      roman: 'II',
      folio: 'Folio 02',
      title: 'The Websites',
      short: 'Websites',
      tagline: 'Work summoned into the world.',
      description: 'Websites and software built with care — Project AERIS, Ride Companion, the Uniform Detection System, LOELSKIEE Photography, Sleepywears.ph, and Hi, Baby!.',
      href: 'projects.html'
    },
    {
      id: 'sanctum',
      roman: 'III',
      folio: 'Folio 03',
      title: 'The Cyber Sanctum',
      short: 'Cybersecurity',
      tagline: 'Trials of the mind.',
      description: 'Capture-the-flag victories, security research, and the discipline of defence.',
      href: 'sanctum.html'
    },
    {
      id: 'certificates',
      roman: 'IV',
      folio: 'Folio 04',
      title: 'The Certificates',
      short: 'Certificates & Seminars',
      tagline: 'Seals of the craft.',
      description: 'Seminars, certifications, and professional courses — the proof of the craft, kept in one gallery.',
      href: 'certificates.html'
    },
    {
      id: 'artifacts',
      roman: 'V',
      folio: 'Folio 05',
      title: 'The Reel',
      short: 'Video, Motion & 3D',
      tagline: 'Frames set in motion.',
      description: 'Video edits, motion graphics, short films, 2D animation, and 3D work.',
      href: 'artifacts.html'
    },
    {
      id: 'contracts',
      roman: 'VI',
      folio: 'Folio 06',
      title: 'The Contracts',
      short: 'Services & Contact',
      tagline: 'Let a pact be written.',
      description: 'Freelance work, commissioned websites, services, and a channel for new collaborations.',
      href: 'contracts.html'
    }
  ];

  /**
   * Hand hotspot geometry. x, y, w and h are percentages of the original 736 × 414 artwork,
   * so the regions stay locked to the hands at every viewport size.
   * side and place determine where the hover label unfurls (outer left/right, above/below the hand).
   */
  const hands = [
    { id: 'archive',    x: 24.6, y: 27.3, w: 17.0, h: 26.0, side: 'left',  place: 'below' },
    { id: 'certificates', x: 22.8, y: 50.9, w: 20.0, h: 22.5, side: 'left',  place: 'below' },
    { id: 'artifacts',  x: 29.0, y: 79.2, w: 24.0, h: 19.5, side: 'left',  place: 'above' },
    { id: 'projects',   x: 76.2, y: 27.1, w: 16.4, h: 26.0, side: 'right', place: 'below' },
    { id: 'sanctum',    x: 76.8, y: 51.6, w: 22.8, h: 23.0, side: 'right', place: 'below' },
    { id: 'contracts',  x: 68.6, y: 79.0, w: 24.0, h: 20.0, side: 'right', place: 'above' }
  ];

  const site = {
    brand: 'lvlypintes',
    name: 'Lovely',
    role: 'Artist / Developer',
    location: 'Philippines',
    philosophy: 'Effort never betrays you.',
    email: 'lovelypintes@gmail.com',
    github: 'https://github.com/Lvly-00',
    githubHandle: '@Lvly-00',
    linkedin: 'https://www.linkedin.com/in/lovely-pintes-3b40962bb/',
    facebook: 'https://www.facebook.com/lovely.pintes.2024',
    instagram: 'https://www.instagram.com/_lv_ly/',
    resumeText: 'assets/Resume.pdf',
    framework: '24 frames · 736 × 414 · original grayscale artwork'
  };

  window.LVLY_DATA = { chapters, hands, site };

  window.LVLY = window.LVLY || {};
  window.LVLY.chapters = chapters;
  window.LVLY.hands = hands;
  window.LVLY.site = site;
  window.LVLY.chapter = (id) => chapters.find((chapter) => chapter.id === id);
  window.LVLY.chapterByFile = () => {
    const file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return chapters.find((chapter) => chapter.href === file) || null;
  };
})();
