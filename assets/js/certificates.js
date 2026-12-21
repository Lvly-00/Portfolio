/* global window */
/**
 * lvlypintes — Codex Noctis · Certificates
 * Every certificate shown on certificates.html comes from the list below.
 *
 * HOW TO ADD A CERTIFICATE
 *   1. Save the scan of your certificate in assets/img/certificates/
 *      (JPG, PNG, or WebP; landscape A4 scans look best in the frames).
 *   2. Copy any entry below, give it a unique `id`, and set `image` to the file path:
 *          image: 'assets/img/certificates/my-certificate.jpg'
 *      Leave `image: ''` to show the engraved seal placeholder instead.
 *   3. Pick one or more categories from `categories` below, e.g. ['seminar', 'cyber'].
 *      To create a new category, add a key and label to `categories`
 *      (e.g. awards: 'Awards & Honours') — its filter button appears automatically.
 *   4. `link` is optional: a credential URL or a PDF path for the "View credential" link.
 *   5. Save and reload certificates.html — the card, filter buttons, and counts update
 *      by themselves. The order of this list is the order on the page (No. 01 first).
 *
 * The entries below start from the Seminars & Certifications section of the CV
 * (assets/CV.pdf); replace their images as the scans become available.
 */
(function () {
  'use strict';

  window.LVLY_CERTIFICATES = {
    categories: {
      cert: 'Professional Certificates',
      seminar: 'Seminars & Webinars',
      cyber: 'Cybersecurity'
    },
    items: [
      {
        id: 'api-security-fundamentals-25',
        title: "API Security Fundamentals '25",
        issuer: 'APISEC University',
        date: 'December 2026',
        categories: ['cert', 'cyber'],
        image: '',
        link: '',
        description: 'Certification on the core risks, attack surface, and defences of APIs.'
      },
      {
        id: 'ai-application-exploitability',
        title: 'Foundations of AI-Based Application Exploitability',
        issuer: 'APISEC University',
        date: 'December 2026',
        categories: ['cert', 'cyber'],
        image: '',
        link: '',
        description: 'Certification on how AI-powered applications are attacked and how to defend them.'
      },
      {
        id: 'api-documentation-best-practices',
        title: 'API Documentation Best Practices',
        issuer: 'APISEC University',
        date: 'December 2026',
        categories: ['cert'],
        image: '',
        link: '',
        description: 'Certification on writing clear, accurate, and usable API documentation.'
      },
      {
        id: 'dont-make-it-easy-for-them-webinar',
        title: '“Don’t Make It Easy for Them” Webinar',
        issuer: 'La Verdad Christian College · Cybersecurity Awareness Month',
        date: 'October 2026',
        categories: ['seminar', 'cyber'],
        image: '',
        link: '',
        description: 'A Cybersecurity Awareness Month webinar on the everyday habits and mistakes that make systems easier to attack — and how to avoid them.'
      },
      {
        id: 'cisco-cybersecurity-defense-analyst',
        title: 'Cybersecurity Defense Analyst Career Path',
        issuer: 'Cisco Networking Academy',
        date: 'August 2026',
        categories: ['cert', 'cyber'],
        image: '',
        link: '',
        description: 'Career-path certification for cybersecurity defense analysts.'
      },
      {
        id: 'piccon-seminar',
        title: 'PicCon Seminar',
        issuer: 'Animation Conference · Holy Angel University',
        date: 'February 2026',
        categories: ['seminar'],
        image: '',
        link: '',
        description: 'Seminar at Holy Angel University — talks and screenings on animation craft.'
      },
      {
        id: 'cybersecurity-awareness-seminar',
        title: 'Cybersecurity Awareness Seminar',
        issuer: 'La Verdad Christian College',
        date: 'October 2025',
        categories: ['seminar', 'cyber'],
        image: '',
        link: '',
        description: 'Seminar on staying aware of common cyber threats and safer everyday habits online.'
      },
      {
        id: 'getting-started-with-microsoft-excel',
        title: 'Getting Started with Microsoft Excel',
        issuer: 'Coursera',
        date: 'May 2024',
        categories: ['cert'],
        image: '',
        link: '',
        description: 'Course on the foundations of Microsoft Excel — formulas, tables, and everyday spreadsheets.'
      }
    ]
  };
})();
