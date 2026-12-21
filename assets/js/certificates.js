/* global window */
/**
 * lvlypintes — Codex Noctis · Certificates
 * Every certificate shown on certificates.html comes from the list below.
 * The list is ordered newest first — the first entry is No. 01 on the page.
 *
 * HOW TO ADD A CERTIFICATE
 *   1. Put the image of your certificate in assets/img/certificates/
 *      (JPG, PNG, or WebP; landscape 1600 px wide works well).
 *      The original PDF can stay beside it — `link` points at it below.
 *   2. Copy any entry below, give it a unique `id`, and fill in the fields:
 *        title         shown on the card and in the lightbox
 *        issuer        who awarded it
 *        date          month + year shown under the title
 *        categories    one or more keys from `categories` (see below)
 *        image         path to the picture, e.g. 'assets/img/certificates/my-certificate.jpg'
 *                      (leave '' to show the engraved seal placeholder)
 *        link          optional: a verification URL or the PDF in assets/img/certificates/
 *        description   one sentence shown in the lightbox
 *   3. Save and reload certificates.html — the cards, filter buttons, and counts update
 *      by themselves. To create a new category, add a key and label to `categories`
 *      (e.g. awards: 'Awards & Honours'); its filter button appears automatically.
 */
(function () {
  'use strict';

  const PDF = 'assets/img/certificates/';

  window.LVLY_CERTIFICATES = {
    categories: {
      cert: 'Professional Certificates',
      seminar: 'Seminars & Webinars',
      ctf: 'Capture the Flag & Competitions',
      award: 'Awards & Recognition',
      cyber: 'Cybersecurity'
    },
    items: [
      {
        id: 'api-security-fundamentals-25',
        title: "API Security Fundamentals '25",
        issuer: 'APISEC University',
        date: 'December 2026',
        categories: ['cert', 'cyber'],
        image: 'assets/img/certificates/api-security-fundamentals-25.jpg',
        link: 'https://www.credly.com/badges/6a39ba16-cf25-4795-a294-37943c648af2',
        description: 'Course certificate for the two-hour API Security Fundamentals \'25 course on the core risks, attack surface, and defences of APIs.'
      },
      {
        id: 'api-documentation-best-practices',
        title: 'API Documentation Best Practices',
        issuer: 'APISEC University',
        date: 'December 2026',
        categories: ['cert'],
        image: 'assets/img/certificates/api-documentation-best-practices.jpg',
        link: 'https://www.credly.com/badges/d3765cdd-9e6a-4f83-afb7-710d216d0e9b',
        description: 'Course certificate for API Documentation Best Practices (2 hours) — writing clear, accurate, and usable API documentation.'
      },
      {
        id: 'ai-application-exploitability',
        title: 'Foundations of AI-Based Application Exploitability',
        issuer: 'APISEC University',
        date: 'December 2026',
        categories: ['cert', 'cyber'],
        image: 'assets/img/certificates/ai-application-exploitability.jpg',
        link: 'https://www.credly.com/badges/f7ffbf2b-42d4-416a-891d-6ea95cf79ddc',
        description: 'Course certificate for Foundations of AI-Based Application Exploitability (2.5 hours) — how AI-powered applications are attacked and defended.'
      },
      {
        id: 'dont-make-it-easy-for-them-webinar',
        title: '“Don’t Make It Easy for Them” Webinar',
        issuer: 'La Verdad Christian College · Cybersecurity Awareness Month',
        date: 'October 2026',
        categories: ['seminar', 'cyber'],
        image: 'assets/img/certificates/webinar-dont-make-it-easy-for-them.jpg',
        link: PDF + 'Lovely%20Heart%20V.%20Pintes_Cybersecurity%20Awareness%20Webinar.pdf',
        description: 'Certificate of Participation in the Cybersecurity Awareness Month 2026 webinar held via Zoom on October 28, 2026.'
      },
      {
        id: 'cisco-cybersecurity-defense-analyst',
        title: 'Cybersecurity Defense Analyst Career Path',
        issuer: 'Cisco Networking Academy',
        date: 'August 2026',
        categories: ['cert', 'cyber'],
        image: 'assets/img/certificates/cisco-cybersecurity-defense-analyst.jpg',
        link: PDF + 'CybersecurityDefenseAnalystCareerPathv120260823-8-lghmix.pdf',
        description: 'Certificate of Course Completion: SOC investigation methods, MITRE ATT&CK, Splunk searches, and risk-based threat hunting. Issued August 23, 2026.'
      },
      {
        id: 'seen-2026-cyber-rumble',
        title: 'SEEN 2026: Cyber Rumble — 1st Runner Up',
        issuer: 'Google Developer Group · Polytechnic University of the Philippines',
        date: 'August 2026',
        categories: ['award', 'ctf', 'cyber'],
        image: 'assets/img/certificates/seen-2026-cyber-rumble.jpg',
        link: PDF + 'SEEN%202026.pdf',
        description: 'Certificate of Recognition for the team\'s outstanding offensive capabilities and tactical execution, earning 1st Runner Up in the SEEN 2026: Cyber Rumble. Presented August 20, 2026.'
      },
      {
        id: 'hackercup-2026',
        title: 'Hackercup 2026 — Certificate of Participation',
        issuer: 'La Salle Computer Society · De La Salle University',
        date: 'July 2026',
        categories: ['ctf', 'cyber'],
        image: 'assets/img/certificates/hackercup-2026.jpg',
        link: PDF + 'SEM1COLON.pdf',
        description: 'Certificate of Participation awarded to team SEM1COLON for active participation in Hackercup 2026, De La Salle University, July 28, 2026.'
      },
      {
        id: 'piccon-2026',
        title: 'PICCon 2026 — Certificate of Participation',
        issuer: 'Holy Angel University · School of Computing',
        date: 'February 2026',
        categories: ['seminar'],
        image: 'assets/img/certificates/piccon-2026.jpg',
        link: PDF + 'PICCon_cert_parti_Pintes.pdf',
        description: 'Certificate of Participation in PICCon\'s Interactive & Creative Conference (PICCon) 2026 — creative blends in careers and beyond. February 20, 2026.'
      },
      {
        id: 'cybersecurity-awareness-seminar',
        title: 'Cybersecurity Awareness Seminar',
        issuer: 'La Verdad Christian College',
        date: 'October 2025',
        categories: ['seminar', 'cyber'],
        image: 'assets/img/certificates/cybersecurity-awareness-seminar.jpg',
        link: PDF + 'Lovely%20Heart%20V.%20Pintes_Cybersecurity%20Awareness%20Seminar.pdf',
        description: 'Certificate of Participation in the Cybersecurity Awareness Seminar held via Zoom on October 23, 2025, hosted by La Verdad Christian College.'
      },
      {
        id: 'trend-micro-uctf-preliminary',
        title: 'University Capture the Flag — Preliminary Round',
        issuer: 'Trend Micro · TrendLabs',
        date: 'August 2025',
        categories: ['ctf', 'cyber'],
        image: 'assets/img/certificates/trend-micro-uctf-preliminary.jpg',
        link: PDF + 'c3f6eb5a-c955-4a8a-9ff1-091c27fd15ac.pdf',
        description: 'Certifies participation in the University Capture the Flag Preliminary Round, sponsored by Trend Micro and held August 22, 2025.'
      },
      {
        id: 'getting-started-with-microsoft-excel',
        title: 'Getting Started with Microsoft Excel',
        issuer: 'Coursera',
        date: 'May 2024',
        categories: ['cert'],
        image: 'assets/img/certificates/coursera-microsoft-excel.jpg',
        link: 'https://coursera.org/verify/HVXXLGCZSXXN',
        description: 'Coursera Project Certificate: an online project on the foundations of Microsoft Excel — completed May 29, 2024.'
      }
    ]
  };
})();
