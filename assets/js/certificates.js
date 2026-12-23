/* global window */
/**
 * lvlypintes — Codex Noctis · Certificates
 * Every certificate shown on certificates.html comes from the list below.
 * The list is grouped by kind, newest first within each group:
 *   1. Course completion certificates
 *   2. Competition placements and wins
 *   3. Certificates of participation
 *   4. Seminars and webinars
 * The first entry is No. 01 on the page.
 *
 * HOW TO ADD A CERTIFICATE
 *   1. Put the image of your certificate in assets/img/certificates/
 *      (JPG, PNG, or WebP; landscape 1600 px wide works well).
 *      The original file (PDF or photo) can stay beside it — `link` points at it below.
 *   2. Copy any entry below, give it a unique `id`, and fill in the fields:
 *        title         shown on the card and in the lightbox
 *        issuer        who awarded it
 *        date          month + year shown under the title
 *        categories    one or more keys from `categories` (see below)
 *        image         path to the picture, e.g. 'assets/img/certificates/my-certificate.jpg'
 *                      (leave '' to show the engraved seal placeholder)
 *        link          optional: a verification URL or the original file in assets/img/certificates/
 *        description   one sentence shown in the lightbox
 *   3. Save and reload certificates.html — the cards, filter buttons, and counts update
 *      by themselves. To create a new category, add a key and label to `categories`
 *      (e.g. workshop: 'Workshops'); its filter button appears automatically.
 *
 * Every competition entry — whichever event it came from — carries the single `competition`
 * category, so all of them are gathered together under one "Competitions & Awards" filter.
 */
(function () {
  'use strict';

  const SRC = 'assets/img/certificates/';

  window.LVLY_CERTIFICATES = {
    categories: {
      cert: 'Professional Certificates',
      seminar: 'Seminars & Webinars',
      competition: 'Competitions & Awards',
      cyber: 'Cybersecurity'
    },
    items: [
      // ── Course completion ────────────────────────────────────────────────
      {
        id: 'api-security-fundamentals-25',
        title: "API Security Fundamentals '25",
        issuer: 'APISEC University',
        date: 'December 2026',
        categories: ['cert', 'cyber'],
        image: 'assets/img/certificates/api-security-fundamentals-25.webp',
        link: 'https://www.credly.com/badges/6a39ba16-cf25-4795-a294-37943c648af2',
        description: 'Course certificate for the two-hour API Security Fundamentals \'25 course on the core risks, attack surface, and defences of APIs.'
      },
      {
        id: 'api-documentation-best-practices',
        title: 'API Documentation Best Practices',
        issuer: 'APISEC University',
        date: 'December 2026',
        categories: ['cert'],
        image: 'assets/img/certificates/api-documentation-best-practices.webp',
        link: 'https://www.credly.com/badges/d3765cdd-9e6a-4f83-afb7-710d216d0e9b',
        description: 'Course certificate for API Documentation Best Practices (2 hours) — writing clear, accurate, and usable API documentation.'
      },
      {
        id: 'ai-application-exploitability',
        title: 'Foundations of AI-Based Application Exploitability',
        issuer: 'APISEC University',
        date: 'December 2026',
        categories: ['cert', 'cyber'],
        image: 'assets/img/certificates/ai-application-exploitability.webp',
        link: 'https://www.credly.com/badges/f7ffbf2b-42d4-416a-891d-6ea95cf79ddc',
        description: 'Course certificate for Foundations of AI-Based Application Exploitability (2.5 hours) — how AI-powered applications are attacked and defended.'
      },
      {
        id: 'cisco-cybersecurity-defense-analyst',
        title: 'Cybersecurity Defense Analyst Career Path',
        issuer: 'Cisco Networking Academy',
        date: 'August 2026',
        categories: ['cert', 'cyber'],
        image: 'assets/img/certificates/cisco-cybersecurity-defense-analyst.webp',
        link: SRC + 'CybersecurityDefenseAnalystCareerPathv120260823-8-lghmix.pdf',
        description: 'Certificate of Course Completion: SOC investigation methods, MITRE ATT&CK, Splunk searches, and risk-based threat hunting. Issued August 23, 2026.'
      },
      {
        id: 'getting-started-with-microsoft-excel',
        title: 'Getting Started with Microsoft Excel',
        issuer: 'Coursera',
        date: 'May 2024',
        categories: ['cert'],
        image: 'assets/img/certificates/coursera-microsoft-excel.webp',
        link: 'https://coursera.org/verify/HVXXLGCZSXXN',
        description: 'Coursera Project Certificate: an online project on the foundations of Microsoft Excel — completed May 29, 2024.'
      },

      // ── Competition placements and wins ──────────────────────────────────
      {
        id: 'seen-2026-cyber-rumble',
        title: 'SEEN 2026: Cyber Rumble — 1st Runner Up',
        issuer: 'Google Developer Group · Polytechnic University of the Philippines',
        date: 'August 2026',
        categories: ['competition', 'cyber'],
        image: 'assets/img/certificates/seen-2026-cyber-rumble.webp',
        link: SRC + 'SEEN%202026.pdf',
        description: 'Certificate of Recognition for the team\'s outstanding offensive capabilities and tactical execution, earning 1st Runner Up in the SEEN 2026: Cyber Rumble. Presented August 20, 2026.'
      },
      {
        id: 'psite-ircite-2026-short-animation',
        title: 'Short Animation Creation — Champion',
        issuer: 'PSITE Central Luzon · IRCITE 2026',
        date: 'March 2026',
        categories: ['competition'],
        image: 'assets/img/certificates/psite-ircite-2026-short-animation.webp',
        link: SRC + 'PSITE-Short%20Animation.jpg',
        description: 'Champion in the Short Animation Creation competition with Aaron Job B. Bacani and Allain Francois D. Dungca (La Verdad Christian College, coached by Jerreck Reynald Navalta), awarded at the PSITE Central Luzon Region International Research Conference on Information Technology Education (IRCITE) 2026. March 19, 2026.'
      },
      {
        id: 'hackforgov-2025-first-runner-up',
        title: 'HackForGov 2025: Region 3 — 1st Runner Up',
        issuer: 'DICT Region 3 · Cybersecurity Bureau (NCERT)',
        date: 'December 2025',
        categories: ['competition', 'cyber'],
        image: 'assets/img/certificates/hackforgov-2025-first-runner-up.webp',
        link: SRC + 'HackForGov%202025%20Recognition%20Certificate.png',
        description: 'Certificate of Recognition for emerging as 1st Runner Up of HackForGov 2025 – Region 3, a regional capture-the-flag cybersecurity competition under the theme “Cyber Guardians: Empowering Today’s Defenders, Securing Tomorrow’s Digital Nation.” Given December 4, 2025 at San Francisco Square, City of Malolos, Bulacan.'
      },
      {
        id: 'regional-cyber-conference-2025-champion',
        title: '4th Regional Cybersecurity Conference 2025 — CTF Champion',
        issuer: 'Holy Angel University · Cybersecurity Intelligence Alliance',
        date: 'October 2025',
        categories: ['competition', 'cyber'],
        image: 'assets/img/certificates/regional-cyber-conference-2025-champion.webp',
        link: SRC + 'Holy%20Angel%20University%20Cybersecurity%20Certificate.png',
        description: 'Certificate of Recognition awarded to Team Cyveradians (La Verdad Christian College) as Champion in the Capture the Flag (CTF) Competition held during the 4th Regional Cybersecurity Conference 2025. Given October 3, 2025 at Holy Angel University Theater.'
      },

      // ── Certificates of participation ────────────────────────────────────
      {
        id: 'hackercup-2026',
        title: 'Hackercup 2026 — Certificate of Participation',
        issuer: 'La Salle Computer Society · De La Salle University',
        date: 'July 2026',
        categories: ['competition'],
        image: 'assets/img/certificates/hackercup-2026.webp',
        link: SRC + 'SEM1COLON.pdf',
        description: 'Certificate of Participation awarded to team SEM1COLON for active participation in Hackercup 2026, a hackathon at De La Salle University, July 28, 2026.'
      },
      {
        id: 'central-luzon-ctf-2026',
        title: 'Central Luzon CTF 2026 — Certificate of Appreciation',
        issuer: 'DICT Region 3 · Holy Angel University School of Computing',
        date: 'June 2026',
        categories: ['competition', 'cyber'],
        image: 'assets/img/certificates/central-luzon-ctf-2026.webp',
        link: SRC + 'Hack4Gov5.pdf',
        description: 'Certificate of Appreciation for active participation in the Central Luzon Capture the Flag (CTF) 2026, a Jeopardy-style cybersecurity competition co-organized by the Department of Information and Communications Technology (DICT) Region 3 and the Holy Angel University School of Computing. Held virtually via Zoom on June 23, 2026, in celebration of National ICT Month 2026 and the DICT’s 10th Anniversary.'
      },
      {
        id: 'hackforgov-2025-participation',
        title: 'HackForGov 2025: Region 3 — Certificate of Participation',
        issuer: 'DICT Region 3 · Cybersecurity Bureau (NCERT)',
        date: 'December 2025',
        categories: ['competition', 'cyber'],
        image: 'assets/img/certificates/hackforgov-2025-participation.webp',
        link: SRC + 'Rotated%20Hack4Gov%20Certificate%20Scan.png',
        description: 'Certificate of Participation as a member of Team Cyveradians (La Verdad Christian College, Inc.) in the HackForGov 2025 Region 3 capture-the-flag cybersecurity competition. Given December 4, 2025 at San Francisco Square, City of Malolos, Bulacan.'
      },
      {
        id: 'regional-cyber-conference-2025-participation',
        title: '4th Regional Cybersecurity Conference 2025 — CTF Participation',
        issuer: 'Holy Angel University · Cybersecurity Intelligence Alliance',
        date: 'October 2025',
        categories: ['competition', 'cyber'],
        image: 'assets/img/certificates/regional-cyber-conference-2025-participation.webp',
        link: SRC + 'Regional%20Cybersecurity%20Conference%20Certificate.png',
        description: 'Certificate of Participation in the Capture the Flag (CTF) Competition held during the 4th Regional Cybersecurity Conference 2025. Given October 3, 2025 at Holy Angel University Theater.'
      },
      {
        id: 'trend-micro-uctf-preliminary',
        title: 'University Capture the Flag — Preliminary Round',
        issuer: 'Trend Micro · TrendLabs',
        date: 'August 2025',
        categories: ['competition', 'cyber'],
        image: 'assets/img/certificates/trend-micro-uctf-preliminary.webp',
        link: SRC + 'c3f6eb5a-c955-4a8a-9ff1-091c27fd15ac.pdf',
        description: 'Certifies participation in the University Capture the Flag Preliminary Round, sponsored by Trend Micro and held August 22, 2025.'
      },

      // ── Seminars and webinars ────────────────────────────────────────────
      {
        id: 'dont-make-it-easy-for-them-webinar',
        title: '“Don’t Make It Easy for Them” Webinar',
        issuer: 'La Verdad Christian College · Cybersecurity Awareness Month',
        date: 'October 2026',
        categories: ['seminar', 'cyber'],
        image: 'assets/img/certificates/webinar-dont-make-it-easy-for-them.webp',
        link: SRC + 'Lovely%20Heart%20V.%20Pintes_Cybersecurity%20Awareness%20Webinar.pdf',
        description: 'Certificate of Participation in the Cybersecurity Awareness Month 2026 webinar held via Zoom on October 28, 2026.'
      },
      {
        id: 'piccon-2026',
        title: 'PICCon 2026 — Certificate of Participation',
        issuer: 'Holy Angel University · School of Computing',
        date: 'February 2026',
        categories: ['seminar'],
        image: 'assets/img/certificates/piccon-2026.webp',
        link: SRC + 'PICCon_cert_parti_Pintes.pdf',
        description: 'Certificate of Participation in PICCon\'s Interactive & Creative Conference (PICCon) 2026 — creative blends in careers and beyond. February 20, 2026.'
      },
      {
        id: 'cybersecurity-awareness-seminar',
        title: 'Cybersecurity Awareness Seminar',
        issuer: 'La Verdad Christian College',
        date: 'October 2025',
        categories: ['seminar', 'cyber'],
        image: 'assets/img/certificates/cybersecurity-awareness-seminar.webp',
        link: SRC + 'Lovely%20Heart%20V.%20Pintes_Cybersecurity%20Awareness%20Seminar.pdf',
        description: 'Certificate of Participation in the Cybersecurity Awareness Seminar held via Zoom on October 23, 2025, hosted by La Verdad Christian College.'
      }
    ]
  };
})();
