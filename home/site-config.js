/* ==========================================================================
   PORTFOLIO V2 — HOMEPAGE CONFIGURATION  (single source of truth)

   Every editable decision on the homepage lives here, as plain data.
   Nothing in home.js is hard-coded to a particular project, colour or section.

   This object is deliberately JSON-shaped (no functions) so the future private
   Portfolio Studio can read it, validate it, edit it and publish a new version
   through an authenticated API. No login or admin UI exists in this phase.

   QUICK EDITS
   - Change the flagship project ........ flagshipProjectId  (an id from projects.js)
   - Reorder / hide sections ............ sections[]          (order = page order)
   - Pick the opening background ........ background.initial  ('horizon' | 'obsidian' | 'beyond')
   - Turn the film down or off .......... animation.intensity ('cinematic' | 'subtle' | 'off')
   - Choose featured projects ........... featuredProjectIds  (null = use `featured` order in projects.js)

   RULE: only put verified facts in `profile` and `links`. Contact details shown in
   the concept boards (riverhine.com, river@mtchs.org, noderoom.app, QR codes) were
   placeholders and are intentionally NOT used here.
   ========================================================================== */
window.SITE_CONFIG = {
  schemaVersion: 1,

  /* ---- Site ------------------------------------------------------------ */
  site: {
    name: 'River Hine',
    url: 'https://riverhine1-max.github.io/Portfolio/',   // current verified URL
    startYear: 2026                                       // footer shows start–current year
  },

  /* ---- Branding & typography (applied as CSS custom properties) ---------- */
  branding: {
    emblem: { src: 'Images/brand/rh-orbital.webp', width: 540, height: 315, alt: 'RH orbital emblem' },
    colors: {
      obsidian: '#0A0B0E',
      charcoal: '#181A1F',
      graphite: '#2B2D33',
      gold: '#D4B780',      // champagne gold
      ivory: '#EDE6DA'
    },
    /* Project tone accents (the `tone` field in projects.js). Used for small status dots only. */
    toneColors: { jade: '#86E3B8', gold: '#D4B780', ember: '#E8794B', violet: '#A78BFA' },
    fonts: { body: '"Archivo", system-ui, -apple-system, "Segoe UI", sans-serif' }
  },

  /* ---- Personal identity (hero) ------------------------------------------ */
  identity: {
    intro: 'I’m River Hine.',
    headline: 'Building what comes next.',
    roles: ['Software development', 'AI automation', 'Game development'],
    primaryCta: { label: 'Explore My Work', href: '#work' },
    secondaryCta: { label: 'About Me', href: 'About.html' }
  },

  /* ---- Cinematic background ---------------------------------------------- */
  background: {
    /* 'journey' = one continuous camera drive through every scene, in order.
       'single'  = hold only `initial` with ambient motion.
       'static'  = poster image only (no animation). */
    mode: 'journey',
    initial: 'horizon',
    scenes: [
      { id: 'horizon',  name: 'Horizon',  caption: 'Luxury architecture overlooking mountains',
        src: 'Images/cinematic/horizon.webp',  src1280: 'Images/cinematic/horizon-1280.webp',  srcMobile: 'Images/cinematic/horizon-m.webp' },
      { id: 'obsidian', name: 'Obsidian', caption: 'Black-and-gold architectural interior',
        src: 'Images/cinematic/obsidian.webp', src1280: 'Images/cinematic/obsidian-1280.webp', srcMobile: 'Images/cinematic/obsidian-m.webp' },
      { id: 'beyond',   name: 'Beyond',   caption: 'Planetary horizon under an eclipse',
        src: 'Images/cinematic/beyond.webp',   src1280: 'Images/cinematic/beyond-1280.webp',   srcMobile: 'Images/cinematic/beyond-m.webp' }
    ]
  },

  /* ---- Motion ------------------------------------------------------------ */
  animation: {
    intensity: 'cinematic',   // 'cinematic' | 'subtle' | 'off'  (the OS "reduce motion" setting always wins)
    reveal: true              // fade-up on scroll
  },

  /* ---- Flagship project ---------------------------------------------------
     Change this ONE value and the whole flagship section (name, branding,
     description, status, media, technology, links) follows. */
  flagshipProjectId: 'noderoom',
  allowPreviewOverrides: true,        // lets ?flagship=<id> preview another project; set false to disable

  /* ---- Work -------------------------------------------------------------- */
  work: {
    featuredProjectIds: ["noderoom","table-games","gilded-fate","game-design-copilot","exploding-nuts"],
    featuredCount: 5,
    excludeFlagshipFromFeatured: false,
    recentCount: 5                    // "Recently updated" list, ordered by verified portfolioUpdated dates
  },

  /* ---- "Currently building": projects whose listed status matches (flagship excluded). ---- */
  building: { statusPattern: 'in development|pre-production|prototype|research', max: 4, ids: null },

  /* ---- Page sections: order = page order. `hero` is always first. ---------- */
  sections: [
    { id: 'work',       enabled: true },
    { id: 'flagship',   enabled: false },
    { id: 'building',   enabled: false },
    { id: 'experience', enabled: true },
    { id: 'about',      enabled: true },
    { id: 'contact',    enabled: true }
  ],

  /* ---- Navigation ---------------------------------------------------------
     `soon: true` items are shown honestly as not-yet-available (no link). */
  nav: {
    primary: [
      { id: 'home',       label: 'Home',       href: 'index.html', icon: 'home' },
      { id: 'projects',   label: 'Projects',   href: 'Projects.html', icon: 'grid' },
      { id: 'experience', label: 'Experience', href: 'Resume.html', icon: 'briefcase' },
      { id: 'about',      label: 'About',      href: 'About.html', icon: 'user' },
      { id: 'contact',    label: 'Contact',    href: 'Contact.html', icon: 'mail' }
    ],
    secondary: [
      { id: 'showcase', label: 'Showcase', href: 'Showcase.html', icon: 'play', accent: true },
      { id: 'studio',   label: 'Studio',   soon: true, icon: 'lock', note: 'The private Studio needs a secure backend and is not available yet.', discreet: true }
    ],
    more: [   // extra existing pages, listed in the mobile "More" sheet and the footer
      { label: 'Digital business card', href: 'Card.html' },
      { label: 'Résumé', href: 'Resume.html' },
      { label: 'Certifications', href: 'Certifications.html' },
      { label: 'Classic project archive', href: 'WorkSample.html' }
    ]
  },

  /* ---- Collections: named, shareable views of the same catalog (Projects.html?collection=games,
          Showcase.html?collection=games). `filter.categories` uses the `categories` field in projects.js. ---- */
  collections: [
    { id: 'all',   name: 'All work',          enabled: true, filter: null },
    { id: 'featured', name: 'Featured', enabled: true, filter: { categories: ['featured'] } },
    { id: 'other', name: 'Other work', enabled: true, filter: { categories: ['other'] } },
    { id: 'games', name: 'Games',             enabled: true, filter: { categories: ['game'] } },
    { id: 'web',   name: 'Web & software',    enabled: true, filter: { categories: ['web'] } },
    { id: 'labs',  name: 'Experiments & concepts',   enabled: true, filter: { categories: ['experiment', 'concept'] } }
  ],

  /* ---- Status groups for the library filter (regex on the project's listed status) ---- */
  statusGroups: [
    { id: 'live',     label: 'Live & playable',      match: 'live|playable|interactive' },
    { id: 'building', label: 'In progress',          match: 'development|pre-production|prototype|research' },
    { id: 'studies',  label: 'Studies & experiments', match: 'experiment|study' }
  ],

  library: { heading: 'A collection of my work.', lede: 'Games, websites, and experiments. Search, filter, and sort. Every entry links to what actually exists.' },

  /* ---- Showcase (Showcase.html) ---- */
  showcase: { autoplaySeconds: 9, includeIntro: true },

  /* ---- Search / command palette (Ctrl/⌘ K). Projects are indexed automatically from projects.js. ---- */
  search: {
    pages: [
      { label: 'Home', href: 'index.html', keywords: 'start hero river hine' },
      { label: 'Projects library', href: 'Projects.html', keywords: 'work games websites search filter' },
      { label: 'Showcase', href: 'Showcase.html', keywords: 'presentation fullscreen cinematic' },
      { label: 'Experience & résumé', href: 'Resume.html', keywords: 'resume experience skills education jobs' },
      { label: 'About', href: 'About.html', keywords: 'about story student meridian tennis' },
      { label: 'Contact', href: 'Contact.html', keywords: 'email hire internship github' },
      { label: 'Certifications', href: 'Certifications.html', keywords: 'credentials javascript html css microsoft office osha' },
      { label: 'Digital business card', href: 'Card.html', keywords: 'vcard qr save contact share' },
      { label: 'Classic project archive', href: 'WorkSample.html', keywords: 'archive timeline index' }
    ]
  },

  /* ---- Professional information (verified against the existing site pages:
          Resume.html, Certifications.html, About.html, Contact.html) ---------- */
  profile: {
    location: 'Meridian, Idaho',
    status: 'Open to paid part-time work and internships',
    portrait: { src: 'Images/optimized/river-portrait.webp', width: 640, height: 977, alt: 'River Hine in his Centennial tennis jacket' },
    about: {
      heading: 'A student developer from Meridian, Idaho.',
      paragraphs: [
        'I’m a student developer interested in software, AI automation, game development and building useful ideas for the web.',
        'I started with browser projects and expanded into Unity and C# as my ideas became more ambitious. I use AI to help brainstorm, write code, and debug. I choose the direction, test the results, and integrate the work.'
      ],
      facts: [['Based in', 'Meridian, Idaho'], ['Graduating', 'Class of 2027'], ['Looking for', 'Part-time software or AI automation work']],
      links: [
        { label: 'About me', href: 'About.html', primary: true },
        { label: 'Résumé', href: 'Resume.html' },
        { label: 'Contact', href: 'Contact.html' }
      ]
    },
    experience: [
      { role: 'Idaho Youth Ranch · Web Development Intern', period: '2026', summary: 'Web development, workflow automation using Make.com, and documentation.' },
      { role: 'MOD Pizza · Team Member', period: 'Dec 2026 – Present', summary: 'Customer service and team operations.' },
      { role: 'Crumbl Cookie', period: 'Oct 2025 – Nov 2026', summary: 'Customer service, order preparation and team operations.' },
      { role: 'Salmon Creek Retirement · Server', period: 'Oct 2024 – Oct 2026', summary: 'Meal service and dining room operations.' }
    ],
    education: [
      { school: 'Meridian Technical Charter High School', period: 'Expected graduation 2027', place: 'Meridian, Idaho' }
    ],
    accomplishments: [
      { year: '2025', title: 'UX/UI design', text: 'Created a high-fidelity mobile application prototype focused on layout, style, and user experience.' },
      { year: '2023', title: 'Coding & programming', text: 'Built an API-connected website with responsive layouts and a JavaScript/CSS tower defense game.' },
      { year: 'Ongoing', title: 'Varsity tennis', text: 'Varsity tennis player at Centennial High School.' }
    ],
    certifications: [
      { name: 'IT Specialist: JavaScript', date: 'May 15, 2025' },
      { name: 'IT Specialist: HTML & CSS', date: 'Nov 19, 2024' },
      { name: 'Microsoft Office Specialist: Associate', date: 'Feb 23, 2026' },
      { name: 'Microsoft Office Specialist: Excel Associate', date: 'Feb 23, 2026' },
      { name: 'Microsoft Office Specialist: Word', date: 'Sep 25, 2025' },
      { name: 'Microsoft Office Specialist: PowerPoint', date: 'Apr 24, 2025' },
      { name: 'OSHA 10-Hour General Industry', date: 'Feb 3, 2026' }
    ],
    certificationsHref: 'Certifications.html',
    skills: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Supabase', 'Vercel', 'Make.com', 'AI-assisted development', 'Unity', 'C#', 'PHP', 'Git & GitHub', 'UI/UX']
  },

  /* ---- Verified contact & professional links ------------------------------- */
  links: {
    email: 'river.hine1@gmail.com',
    github: 'https://github.com/riverhine1-max'
  },

  /* ---- Feature tiles in the About section. `href` = working; no `href` = shown as planned, never as working. ---- */
  features: [
    { title: 'Digital business card', text: 'Save my contact details to your phone and share this site with a QR code.', href: 'Card.html', tag: 'Available', cta: 'Open the card' },
    { title: 'Showcase mode', text: 'A full-screen, cinematic walk through selected projects with keyboard and swipe controls.', href: 'Showcase.html', tag: 'Available', cta: 'Enter the showcase' },
    { title: 'Private Studio', text: 'A secure place to manage this site. Needs a backend and owner login; planned for a later phase.', tag: 'Planned' }
  ],
  showPlanned: true,

  footer: {
    tagline: 'Developer. Founder. Creator.',
    note: 'Human-directed, AI-assisted.'
  }
};
