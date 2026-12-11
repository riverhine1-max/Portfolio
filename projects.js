/* ==========================================================================
   PROJECTS — the single source of truth for the Work page and the homepage reel.

   ADD NEW WORK IN 3 STEPS
   1. Put your images in Images/ (a wide cover ~1600px and a thumb ~800px).
   2. Copy the TEMPLATE below, paste it at the top of the list, and fill it in.
   3. Commit. The Work page grid, index, filters, timeline and project count
      update automatically. Set `featured` to a number to put it in the
      homepage reel (1 = first). One open slot disappears per project you add,
      so lower SITE.openSlots when you want fewer "reserved" slots showing.

   TEMPLATE
   {
     id: 'my-new-game',                     // unique, lowercase, used for #links
     title: 'My New Game',
     year: '2026',
     categories: ['game'],                  // any of: game, web, experiment, concept
     featured: 5,                           // optional — homepage reel order
     timeline: 11, era: 'Next chapter',     // optional — Then → Now view
     discipline: 'Unity · C# · Genre',
     status: 'In development',
     tone: 'jade',                          // jade | gold | ember | violet
     summary: 'One or two sentences about the project.',
     tags: ['Unity', 'C#'],
     cover: 'Images/my-new-game-cover.webp',
     thumb: 'Images/my-new-game-thumb.webp',
     coverAlt: 'Describe the image',
     page: 'MyNewGame.html',                // optional case-study page
     portfolioUpdated: '2026-09-29',        // optional ISO date the project last changed IN THIS PORTFOLIO
                                            //   (taken from repository history). Powers "Recently updated".
                                            //   Leave it out if you cannot verify the date.
     brand: { icon: 'Images/my-icon.png' }, // optional real project logo/icon. Never add one you do not have.
     // optional gallery (opens in the project viewer when there is no page):
     description: 'Longer description for the viewer.',
     details: [['Role', 'What you did'], ['Tech', 'Tools used']],
     media: [{ type: 'image', src: 'Images/shot.webp', alt: 'Caption' },
             { type: 'video', src: 'Media/clip.mp4', poster: 'Images/poster.webp', alt: 'Caption' }],
     links: [['Play it', 'https://…', true]]
   }
   ========================================================================== */
window.SITE = {
  openSlots: 0 // reserved "next project" cards shown after your work
};

window.PROJECTS = [
  {
    "id": "noderoom",
    "portfolioUpdated": "2026-12-10",
    "title": "Noderoom",
    "year": "2026",
    "categories": [
      "web",
      "featured"
    ],
    "featured": 1,
    "discipline": "React · TypeScript · Supabase",
    "status": "In development",
    "tone": "jade",
    "summary": "A mobile-first productivity workspace for organizing projects, tasks, goals and planning.",
    "tags": [
      "React",
      "TypeScript",
      "Supabase",
      "Product design",
      "GitHub"
    ],
    "cover": "Images/portfolio-projects/noderoom-portfolio.svg",
    "thumb": "Images/portfolio-projects/noderoom-portfolio.svg",
    "coverAlt": "Noderoom project illustration, not an application screenshot",
    "note": "December source updates documented. Project illustration, not an application screenshot; private workspace data is not shared.",
    "description": "A mobile-first productivity workspace for projects, tasks, planning and goals. December source updates add selectable color schemes, mobile layout polish and more compact settings and detail views. The private owner dashboard and Notion data remain protected.",
    "details": [
      [
        "Focus",
        "Product design, responsive interfaces, project planning and authentication"
      ],
      [
        "Technology",
        "React, TypeScript, Vite, Supabase, GitHub"
      ],
      [
        "December update",
        "Six selectable color schemes, light/dark options and mobile interface polish in source"
      ],
      [
        "Media",
        "Public-safe sample-data screenshots pending. Private Notion data and workspace access are not shared."
      ]
    ],
    "links": [
      [
        "Public product website",
        "https://www.noderoom.app/",
        true
      ]
    ]
  },
  {
    "id": "table-games",
    "portfolioUpdated": "2026-12-10",
    "title": "Exploding Pool & 3D Chess",
    "year": "2026",
    "categories": [
      "game",
      "featured"
    ],
    "featured": 2,
    "discipline": "3D browser games · Game systems",
    "status": "In development",
    "tone": "gold",
    "summary": "Two 3D table games in development: Exploding Pool, now expanding into the Midnight Rail, and 3D Chess.",
    "tags": [
      "JavaScript",
      "3D",
      "Game design",
      "AI-assisted development"
    ],
    "cover": "Images/portfolio-projects/table-games-portfolio.svg",
    "thumb": "Images/portfolio-projects/table-games-portfolio.svg",
    "coverAlt": "Pool and chess project illustration, not gameplay",
    "note": "December development update. Current gameplay screenshots are pending; the cover is a project illustration.",
    "description": "Two games presented as one collection. Exploding Pool includes 8-ball and 9-ball rules, cue physics, AI opponents and cinematic camera transitions. December source updates expand the Midnight Rail underground venue with a challenge wall, practice laboratory, dressing station and replay theater. 3D Chess is an early independent game with traditional rules and a premium presentation. Both are in development; deployment and current visuals need verification.",
    "details": [
      [
        "Exploding Pool",
        "Three.js, JavaScript, cue-sports physics, 8-ball and 9-ball rules"
      ],
      [
        "December update",
        "Midnight Rail, 25 challenge puzzles, practice laboratory, replay theater and dressing station; implemented in source, live preview not verified"
      ],
      [
        "3D Chess",
        "Early development: traditional chess rules and 3D presentation"
      ],
      [
        "Media",
        "Current gameplay screenshots pending. The collection cover is a project illustration."
      ]
    ],
    "links": [
      [
        "Exploding Pool development preview",
        "https://river-exploding-pool.vercel.app/",
        true
      ],
      [
        "3D Chess development preview",
        "https://chess-obsidian-ivory.vercel.app/",
        false
      ]
    ]
  },
  {
    "id": "gilded-fate",
    "portfolioUpdated": "2026-12-10",
    "title": "Gilded Fate",
    "year": "2026",
    "categories": [
      "game",
      "featured"
    ],
    "featured": 3,
    "timeline": 8,
    "era": "Now · Art overhaul",
    "discipline": "Unity · C# · Roguelike deckbuilder",
    "status": "Art overhaul · In development",
    "tone": "jade",
    "summary": "A Unity dark-fantasy deckbuilder undergoing a December visual overhaul and expanded mechanics for all three heroes.",
    "tags": [
      "Unity",
      "C#",
      "Systems design",
      "UI/UX",
      "Balancing"
    ],
    "cover": "Images/portfolio-projects/gilded-fate-december-update.svg",
    "thumb": "Images/portfolio-projects/gilded-fate-december-update.svg",
    "coverAlt": "Gilded Fate December development update title card, not a gameplay screenshot",
    "focus": "50% 45%",
    "page": "GildedFate.html",
    "size": "xl",
    "timelineCopy": "Expanding three hero systems while rebuilding the game's visual identity.",
    "details": [
      [
        "Role",
        "Game direction, systems design, AI-assisted implementation, UI/UX, balancing and testing"
      ],
      [
        "December art overhaul",
        "Angular 2D art, regional maps, encounter illustrations, new menu, combat HUD, hero screens and animations"
      ],
      [
        "Character expansion",
        "Vanguard stances; Hexer Sigil fusion and consumption; Reaper Stored Souls and minions"
      ],
      [
        "Media",
        "September trailers are authentic earlier gameplay. Current build screenshots are not yet verified."
      ]
    ],
    "media": [
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-title-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-title-20260916-thumb.webp",
        "alt": "Archive · Previous design · Title screen"
      },
      {
        "type": "video",
        "src": "Portfolio_Update/Media/gilded-fate-trailer-gameplay.mp4?v=2",
        "poster": "Images/portfolio-projects/gilded-fate-trailer-gameplay-poster.webp?v=1",
        "alt": "Archive · Previous design · Gilded Fate — Gameplay Trailer (recorded in-engine)"
      },
      {
        "type": "video",
        "src": "Portfolio_Update/Media/gilded-fate-trailer-different.mp4?v=2",
        "poster": "Images/portfolio-projects/gilded-fate-trailer-different-poster.webp?v=1",
        "alt": "Archive · Previous design · Gilded Fate — What Makes It Different trailer (recorded in-engine)"
      },
      {
        "type": "video",
        "src": "Media/gilded-fate-gameplay.mp4",
        "poster": "Images/portfolio-projects/gilded-fate-gameplay-poster.webp",
        "alt": "Archive · Previous design · Unity / C# · Gilded Fate gameplay"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-vanguard-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-vanguard-20260916-thumb.webp",
        "alt": "Archive · Previous design · The Vanguard — character archive"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-hexer-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-hexer-20260916-thumb.webp",
        "alt": "Archive · Previous design · The Hexer — character archive"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-reaper-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-reaper-20260916-thumb.webp",
        "alt": "Archive · Previous design · The Reaper — character archive"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-fateweave-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-fateweave-20260916-thumb.webp",
        "alt": "Archive · Previous design · The Fateweave — starting choices"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-map-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-map-20260916-thumb.webp",
        "alt": "Archive · Previous design · Branching map and Vault rooms"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-hexer-combat-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-hexer-combat-20260916-thumb.webp",
        "alt": "Archive · Previous design · Hexer combat — Hex Strike"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-sigils-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-sigils-20260916-thumb.webp",
        "alt": "Archive · Previous design · Choose a Sigil"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-hexer-status-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-hexer-status-20260916-thumb.webp",
        "alt": "Archive · Previous design · Hexer — Ember and status details"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-reaper-portrait.webp",
        "thumbnail": "Images/optimized/gilded-fate-reaper-portrait-thumb.webp",
        "alt": "Archive · Previous design · Reaper — character detail"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-vanguard-portrait.webp",
        "thumbnail": "Images/optimized/gilded-fate-vanguard-portrait-thumb.webp",
        "alt": "Archive · Previous design · Vanguard — character detail"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-reaper-combat-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-reaper-combat-20260916-thumb.webp",
        "alt": "Archive · Previous design · Reaper combat — Reaping Blow"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-soul-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-soul-20260916-thumb.webp",
        "alt": "Archive · Previous design · Reaper combat — Soul card"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-victory-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-victory-20260916-thumb.webp",
        "alt": "Archive · Previous design · Victory and card rewards"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-event-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-event-20260916-thumb.webp",
        "alt": "Archive · Previous design · The Fallen Banner — event choices"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-sanctuary-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-sanctuary-20260916-thumb.webp",
        "alt": "Archive · Previous design · Sanctuary — rest, upgrade, or bind"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-binding-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-binding-20260916-thumb.webp",
        "alt": "Archive · Previous design · Choose a Binding"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/gilded-fate-shop-20260916.webp",
        "thumbnail": "Images/optimized/gilded-fate-shop-20260916-thumb.webp",
        "alt": "Archive · Previous design · The Thread Broker — shop"
      }
    ],
    "links": [],
    "modalType": "Unity • C# • Roguelike Deckbuilder",
    "modalStatus": "December visual overhaul · Active development",
    "description": "A dark-fantasy roguelike deckbuilder with three heroes, branching routes, cards and relics. December source updates introduce angular 2D artwork, new environments, interface and animation updates, Vanguard stances, Hexer Sigil fusion and Reaper Stored Souls/minions. 55 new hero cards across the three classes. Current visual and build testing is ongoing.",
    "note": "December 2026 art overhaul and hero expansion. Trailers and legacy screenshots show the earlier design; current screenshots are pending."
  },
  {
    "id": "grovefall",
    "portfolioUpdated": "2026-09-25",
    "title": "GROVEFALL",
    "year": "2027 target",
    "categories": [
      "concept",
      "game",
      "experiment"
    ],
    "timeline": 9,
    "era": "Next · Dream game",
    "discipline": "Third-person action adventure · Concept",
    "status": "Pre-production",
    "tone": "ember",
    "summary": "A squirrel samurai crosses a ruined, machine-haunted world toward an awakening Iron Spire. Katana strikes charge a compact energy rifle.",
    "tags": [
      "Game design",
      "GDD",
      "Concept trailers",
      "AI-assisted"
    ],
    "cover": "Images/grovefall-poster.webp?v=3",
    "thumb": "Images/grovefall-poster.webp?v=3",
    "coverAlt": "GROVEFALL concept frame: a small samurai squirrel looks up at the Iron Spire at sunset",
    "focus": "50% 60%",
    "page": "Grovefall.html",
    "size": "lg",
    "note": "Trailers are AI-generated gameplay visions, not recorded gameplay.",
    "timelineCopy": "A third-person action concept with a public GDD and evolving trailer cuts."
  },
  {
    "id": "exploding-nuts",
    "portfolioUpdated": "2026-09-25",
    "title": "Exploding Nuts",
    "year": "2025–26",
    "categories": [
      "game",
      "featured"
    ],
    "featured": 5,
    "timeline": 4,
    "era": "From browser to Unity",
    "discipline": "JavaScript → Unity · C#",
    "status": "Prototype",
    "tone": "gold",
    "summary": "An arena roguelite that began as a browser game and grew into a Unity/C# project with progression, fighters, weapons, lore, and 3D gameplay.",
    "tags": [
      "JavaScript",
      "Unity",
      "C#",
      "3D",
      "Game systems"
    ],
    "cover": "Images/portfolio-projects/exploding-nuts-unity-title-20260916.webp",
    "thumb": "Images/optimized/exploding-nuts-unity-title-20260916-thumb.webp",
    "coverAlt": "Exploding Nuts Unity main menu",
    "focus": "40% 40%",
    "page": "ExplodingNuts.html",
    "size": "lg",
    "timelineCopy": "Growing a browser prototype into Unity and C#.",
    "details": [
      [
        "What I built",
        "Menus, progression, fighters, weapon systems, lore, achievements, 3D gameplay experiments"
      ],
      [
        "Then · Web prototype",
        "I started in HTML, CSS, and JavaScript, building the fighter and arena selection flow, difficulty settings, run modifiers, collections, and relic armory. The Web-labeled screenshots and recording show that browser version."
      ],
      [
        "Now · Unity / C#",
        "I carried the concept into Unity and C#, developing the standalone game, its 3D gameplay, controller-ready menus, and a live weapon assembly preview. The Unity-labeled screenshots and recording show this later stage."
      ],
      [
        "Why it matters",
        "This project pushed me from smaller web interactions into larger game architecture and iteration"
      ]
    ],
    "media": [
      {
        "type": "image",
        "src": "Images/portfolio-projects/exploding-nuts-web-armory-20260916.webp",
        "thumbnail": "Images/optimized/exploding-nuts-web-armory-20260916-thumb.webp",
        "alt": "Web · Sap Relic Armory"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/exploding-nuts-web-characters-20260916.webp",
        "thumbnail": "Images/optimized/exploding-nuts-web-characters-20260916-thumb.webp",
        "alt": "Web · Character collection"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/exploding-nuts-web-arenas-20260916.webp",
        "thumbnail": "Images/optimized/exploding-nuts-web-arenas-20260916-thumb.webp",
        "alt": "Web · Arena collection"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/exploding-nuts-web-fighter-20260916.webp",
        "thumbnail": "Images/optimized/exploding-nuts-web-fighter-20260916-thumb.webp",
        "alt": "Web · Choose your fighter"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/exploding-nuts-web-arena-20260916.webp",
        "thumbnail": "Images/optimized/exploding-nuts-web-arena-20260916-thumb.webp",
        "alt": "Web · Choose your arena"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/exploding-nuts-web-difficulty-20260916.webp",
        "thumbnail": "Images/optimized/exploding-nuts-web-difficulty-20260916-thumb.webp",
        "alt": "Web · Choose your difficulty"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/exploding-nuts-web-modifier-20260916.webp",
        "thumbnail": "Images/optimized/exploding-nuts-web-modifier-20260916-thumb.webp",
        "alt": "Web · Choose a run modifier"
      },
      {
        "type": "video",
        "src": "Media/exploding-nuts-web-gameplay.mp4",
        "poster": "Images/portfolio-projects/exploding-nuts-web-gameplay-poster.webp",
        "alt": "Web · Browser gameplay"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/exploding-nuts-unity-title-20260916.webp",
        "thumbnail": "Images/optimized/exploding-nuts-unity-title-20260916-thumb.webp",
        "alt": "Unity / C# · The Living Deep — main menu"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/exploding-nuts-unity-assembly-20260916.webp",
        "thumbnail": "Images/optimized/exploding-nuts-unity-assembly-20260916-thumb.webp",
        "alt": "Unity / C# · Live 3D weapon assembly"
      },
      {
        "type": "video",
        "src": "Media/exploding-nuts-unity-gameplay.mp4",
        "poster": "Images/portfolio-projects/exploding-nuts-unity-gameplay-poster.webp",
        "alt": "Unity / C# · Gameplay"
      }
    ],
    "links": [
      [
        "View GitHub repository",
        "https://github.com/riverhine1-max/Exploding-Nuts",
        true
      ]
    ],
    "modalType": "Browser Game • Unity Evolution",
    "modalStatus": "Prototype / learning project",
    "description": "A stylized arena roguelite that shows the progression of my game-development skills. The project started with HTML, CSS, and JavaScript, then expanded into Unity and C# as I learned to build larger systems and 3D gameplay."
  },
  {
    "id": "website-demos",
    "portfolioUpdated": "2026-09-25",
    "title": "Website Redesigns",
    "year": "2026",
    "categories": [
      "web",
      "other"
    ],
    "timeline": 7,
    "era": "Real-world applications",
    "discipline": "Web design · Responsive · GitHub Pages",
    "status": "Live",
    "tone": "jade",
    "summary": "Unofficial redesign concepts for Treasure Valley businesses, rebuilt around clearer calls to action and responsive layouts.",
    "tags": [
      "HTML",
      "CSS",
      "JavaScript",
      "Responsive",
      "GitHub Pages"
    ],
    "cover": "Images/optimized/websites-card.webp",
    "thumb": "Images/optimized/websites-card.webp",
    "coverAlt": "Local business website redesign collection",
    "focus": "80% 80%",
    "page": "WebsiteRedesigns.html",
    "timelineCopy": "Applying web skills to local business redesign concepts.",
    "details": [
      [
        "Goal",
        "Turn web-development practice into real-world business experience"
      ],
      [
        "Tech",
        "HTML, CSS, JavaScript, responsive layouts, GitHub Pages"
      ],
      [
        "Current work",
        "Patriot Cleaning, Blast Exterior Cleaning, Boise Home Painting, PAINTCO, and more"
      ]
    ],
    "live": "https://riverhine1-max.github.io/Website-Demos/",
    "links": [
      [
        "Open live redesign portfolio",
        "https://riverhine1-max.github.io/Website-Demos/",
        true
      ],
      [
        "View GitHub repository",
        "https://github.com/riverhine1-max/Website-Demos",
        false
      ]
    ],
    "modalType": "Web Design • Client-style demos",
    "modalStatus": "Live",
    "description": "A set of unofficial redesign concepts for real Treasure Valley businesses. I research each business, rebuild the presentation around clearer calls to action and modern responsive design, host the demos with GitHub Pages, and use them for real outreach."
  },
  {
    "id": "game-design-copilot",
    "brand": {
      "icon": "Images/portfolio-projects/game-design-copilot-icon.png"
    },
    "portfolioUpdated": "2026-09-25",
    "title": "Game Design Copilot",
    "year": "2026",
    "categories": [
      "web",
      "featured"
    ],
    "featured": 4,
    "timeline": 10.5,
    "era": "Next · First research prototype",
    "discipline": "AI app · TypeScript · React · Electron",
    "status": "Playable app · v1.0",
    "tone": "jade",
    "summary": "An AI game-design app that asks questions, gives honest feedback, and keeps notes of every decision. Its own free AI, Ludomuse, runs on your device. Install it or download it for Windows.",
    "tags": [
      "TypeScript",
      "React",
      "WebGPU",
      "Electron",
      "AI tools",
      "Game design"
    ],
    "cover": "Images/portfolio-projects/game-design-copilot-cover.webp",
    "thumb": "Images/optimized/game-design-copilot-cover-thumb.webp",
    "coverAlt": "Game Design Copilot: a design chat, a Saved to your notes card, and the Summary panel with the game size meter",
    "focus": "50% 20%",
    "page": "GameDesignCopilot.html",
    "timelineCopy": "Turning my design-research questions into a working AI tool that remembers decisions.",
    "details": [
      [
        "My role",
        "Product idea, full feature spec, and design direction"
      ],
      [
        "Tech",
        "TypeScript, React, WebLLM (WebGPU), Electron"
      ],
      [
        "Development approach",
        "AI-assisted build: Claude wrote most of the code from my written spec; I made the design decisions"
      ]
    ],
    "media": [
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-cover.webp",
        "thumbnail": "Images/optimized/game-design-copilot-cover-thumb.webp",
        "alt": "Chat, saved notes and summary"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-splash.webp",
        "thumbnail": "Images/optimized/game-design-copilot-splash-thumb.webp",
        "alt": "Loading screen"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-welcome.webp",
        "thumbnail": "Images/optimized/game-design-copilot-welcome-thumb.webp",
        "alt": "Choose Ludomuse, ChatGPT or Claude"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-dice-scope.webp",
        "thumbnail": "Images/optimized/game-design-copilot-dice-scope-thumb.webp",
        "alt": "Design dice and the game size meter"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-ideas.webp",
        "thumbnail": "Images/optimized/game-design-copilot-ideas-thumb.webp",
        "alt": "AI ideas wait for your yes"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-critique.webp",
        "thumbnail": "Images/optimized/game-design-copilot-critique-thumb.webp",
        "alt": "Honest feedback on combat"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-consequences.webp",
        "thumbnail": "Images/optimized/game-design-copilot-consequences-thumb.webp",
        "alt": "What this change affects"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-notes.webp",
        "thumbnail": "Images/optimized/game-design-copilot-notes-thumb.webp",
        "alt": "Notes: every fact with a status"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-plan.webp",
        "thumbnail": "Images/optimized/game-design-copilot-plan-thumb.webp",
        "alt": "Game plan built from decided notes"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-home.webp",
        "thumbnail": "Images/optimized/game-design-copilot-home-thumb.webp",
        "alt": "Home: start from a one-line idea"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-settings.webp",
        "thumbnail": "Images/optimized/game-design-copilot-settings-thumb.webp",
        "alt": "Built-in AI settings: Light, Balanced, Smart"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/game-design-copilot-phone-chat.webp",
        "thumbnail": "Images/optimized/game-design-copilot-phone-chat-thumb.webp",
        "alt": "Phone: design chat"
      }
    ],
    "links": [
      [
        "Open the app",
        "Project/game-design-copilot/index.html",
        true
      ],
      [
        "Download for Windows",
        "https://github.com/riverhine1-max/Custom-Ai/releases/latest",
        false
      ]
    ],
    "modalType": "AI app • Browser, installable & Windows",
    "modalStatus": "Playable app · v1.0",
    "description": "An AI design partner for solo developers and beginners. It keeps structured notes, never saves an AI suggestion without a yes, remembers ruled-out ideas, and shows what a change affects. Its own AI, Ludomuse, runs free on your device, or use ChatGPT or Claude."
  },
  {
    "id": "custom-ai",
    "portfolioUpdated": "2026-09-25",
    "title": "Custom AI R&D",
    "year": "Research",
    "categories": [
      "concept",
      "experiment"
    ],
    "timeline": 10,
    "era": "Next · Research",
    "discipline": "Creative-workflow research",
    "status": "Research phase",
    "tone": "violet",
    "summary": "Researching consistent, inspectable creative workflows: references, provenance, quality review, and GDD-aware assistance.",
    "tags": [
      "Research",
      "Provenance",
      "Workflow design"
    ],
    "art": "ai",
    "page": "CustomAIResearch.html",
    "timelineCopy": "Researching inspectable, human-directed creative workflows."
  },
  {
    "id": "shinkage",
    "portfolioUpdated": "2026-09-16",
    "year": "Lab",
    "categories": [
      "experiment",
      "game"
    ],
    "timeline": 6,
    "era": "Character workflow experiment",
    "title": "Shinkage",
    "discipline": "Unity · C# · AI character workflow",
    "status": "Unfinished experiment",
    "tone": "gold",
    "summary": "Testing an AI-assisted samurai character workflow with basic walking and jumping animations.",
    "tags": [
      "Unity",
      "C#",
      "Higgsfield",
      "AI"
    ],
    "thumb": "Images/optimized/shinkage-courtyard-thumb.webp",
    "cover": "Images/portfolio-projects/shinkage-courtyard.webp",
    "coverAlt": "Shinkage — samurai in the training courtyard",
    "timelineCopy": "Testing Higgsfield integration and samurai movement in Unity.",
    "details": [
      [
        "What I tested",
        "The plugin connection, a 3D samurai character workflow, and basic walking and jumping animations in Unity."
      ],
      [
        "What I learned",
        "Troubleshooting the connection improved the character model. I learned to check the tool connection and test generated assets in-engine before building more around them."
      ],
      [
        "Current limits",
        "The integration is not fully completed. Walking and jumping are the only animations currently implemented; this is a learning experiment, not a finished game."
      ]
    ],
    "media": [
      {
        "type": "image",
        "src": "Images/portfolio-projects/shinkage-courtyard.webp",
        "thumbnail": "Images/optimized/shinkage-courtyard-thumb.webp",
        "alt": "Shinkage — samurai in the training courtyard"
      },
      {
        "type": "video",
        "src": "Media/shinkage-prototype.mp4",
        "poster": "Images/portfolio-projects/shinkage-prototype-poster.webp",
        "alt": "Shinkage · Movement experiment"
      },
      {
        "type": "image",
        "src": "Images/portfolio-projects/shinkage-pause.webp",
        "thumbnail": "Images/optimized/shinkage-pause-thumb.webp",
        "alt": "Shinkage — pause menu and training layout"
      }
    ],
    "links": [],
    "modalType": "Unity • C# • Higgsfield • AI",
    "modalStatus": "Experiment · Unfinished integration",
    "description": "A small Unity experiment in AI-assisted character creation and animation. I tested connecting Higgsfield to ChatGPT through a plugin and bringing a samurai swordsman into a training courtyard."
  },
  {
    "id": "exploding-nuts-soulslike",
    "portfolioUpdated": "2026-09-16",
    "year": "Lab",
    "categories": [
      "experiment",
      "game"
    ],
    "timeline": 5,
    "era": "Environment experiment",
    "title": "Soulslike Experiment",
    "discipline": "Unity · C# · Environment design",
    "status": "Unfinished experiment",
    "tone": "gold",
    "summary": "Practicing terrain, lighting, level layout, and 3D world-building in Unity.",
    "tags": [
      "Unity",
      "Terrain",
      "Lighting",
      "Level design"
    ],
    "thumb": "Images/optimized/soulslike-terrain-thumb.webp",
    "cover": "Images/portfolio-projects/soulslike-terrain.webp",
    "coverAlt": "Soulslike prototype — terrain and level layout in Unity",
    "timelineCopy": "Practicing terrain, lighting, level layout, and world-building.",
    "details": [
      [
        "What I explored",
        "Shaping terrain, arranging routes and spaces, placing environment elements, and testing the world from a player’s viewpoint."
      ],
      [
        "What I learned",
        "Using a playable scene to judge scale, navigation, and lighting, then revising the environment through iteration."
      ],
      [
        "Work in progress",
        "Some terrain uses AI-generated content and remains rough while I learn the workflow. This prototype documents that learning process; it is not a finished game."
      ]
    ],
    "media": [
      {
        "type": "image",
        "src": "Images/portfolio-projects/soulslike-terrain.webp",
        "thumbnail": "Images/optimized/soulslike-terrain-thumb.webp",
        "alt": "Soulslike prototype — terrain and level layout in Unity"
      },
      {
        "type": "video",
        "src": "Media/exploding-nuts-soulslike-prototype.mp4",
        "poster": "Images/portfolio-projects/exploding-nuts-soulslike-prototype-poster.webp",
        "alt": "Soulslike experiment · Early environment walkthrough"
      }
    ],
    "links": [],
    "modalType": "Unity • C# • Environment Design",
    "modalStatus": "Learning prototype · Unfinished",
    "description": "An unfinished Soulslike Unity prototype focused on terrain building, environment design, level layout, lighting, and 3D world-building."
  },
  {
    "id": "arc-db",
    "portfolioUpdated": "2026-09-15",
    "year": "Foundations",
    "categories": [
      "web",
      "other"
    ],
    "timeline": 3,
    "era": "Working with data",
    "title": "ARC Raiders Database",
    "discipline": "PHP · Database · Web",
    "status": "Interactive explorer",
    "tone": "gold",
    "summary": "A searchable game-data interface that moved me beyond static pages into structured, server-side data.",
    "tags": [
      "PHP",
      "HTML",
      "CSS",
      "Database"
    ],
    "thumb": "Images/optimized/database-card.webp",
    "cover": "Images/optimized/database-card.webp",
    "coverAlt": "ARC Raiders database explorer screenshot",
    "timelineCopy": "Moving beyond static pages with PHP and structured data.",
    "details": [
      [
        "Focus",
        "Searchable structured data and server-side rendering"
      ],
      [
        "Tech",
        "PHP, HTML, CSS, database queries"
      ],
      [
        "What I learned",
        "Connecting a web interface to stored data and building search/filter behavior"
      ]
    ],
    "images": [
      "Images/optimized/database-card.webp"
    ],
    "mediaNote": "Styled database explorer · Search and compare a September 2026 data snapshot.",
    "links": [
      [
        "Open database explorer",
        "Project/arc-database/index.html",
        true
      ]
    ],
    "modalType": "PHP • Database • Web",
    "modalStatus": "Case study · Interactive explorer",
    "description": "A searchable game-data project that combines PHP with a database-backed interface. It was one of my first projects that went beyond a static page and worked with structured server-side data."
  },
  {
    "id": "arc-ui",
    "portfolioUpdated": "2026-09-15",
    "year": "Foundations",
    "categories": [
      "web",
      "other"
    ],
    "timeline": 2,
    "era": "First interfaces",
    "title": "ARC Raiders UX/UI Study",
    "discipline": "HTML · CSS · UI/UX",
    "status": "UI/UX study",
    "tone": "gold",
    "summary": "An early interface study in organizing game information, navigation, and visual hierarchy.",
    "tags": [
      "HTML",
      "CSS",
      "UI/UX",
      "Information design"
    ],
    "thumb": "Images/optimized/arc-ui-card.webp",
    "cover": "Images/optimized/arc-ui-card.webp",
    "coverAlt": "ARC Raiders interface study preview",
    "timelineCopy": "Exploring page structure, navigation, and visual hierarchy.",
    "details": [
      [
        "Focus",
        "Navigation, hierarchy, themed UI, readable game information"
      ],
      [
        "Tech",
        "HTML and CSS"
      ],
      [
        "What it shows",
        "An earlier stage of my UI/UX and front-end development before my larger game projects"
      ]
    ],
    "live": "Project/arc-raiders/index.html",
    "links": [
      [
        "Open full project",
        "Project/arc-raiders/index.html",
        true
      ]
    ],
    "modalType": "HTML • CSS • UI/UX",
    "modalStatus": "School / early portfolio project",
    "description": "An early interface and information-design project inspired by ARC Raiders. I organized navigation, game information, imagery, and themed presentation into a multi-section web experience."
  },
  {
    "id": "snake",
    "portfolioUpdated": "2026-09-15",
    "year": "Foundations",
    "categories": [
      "game",
      "web",
      "other"
    ],
    "timeline": 1,
    "era": "First game loops",
    "title": "Snake",
    "discipline": "JavaScript · HTML Canvas",
    "status": "Playable",
    "tone": "jade",
    "summary": "One of my first JavaScript games: adjustable board, keyboard and touch controls, collision, countdown, and replay.",
    "tags": [
      "JavaScript",
      "Canvas",
      "Game loop",
      "Input"
    ],
    "thumb": "Images/optimized/snake-card.webp",
    "cover": "Images/optimized/snake-card.webp",
    "coverAlt": "Snake playable game preview",
    "timelineCopy": "Learning input, collision detection, and state with JavaScript.",
    "details": [
      [
        "Focus",
        "Core game loops and state"
      ],
      [
        "Tech",
        "HTML, CSS, JavaScript, Canvas"
      ],
      [
        "What I learned",
        "Input handling, collision logic, rendering, timers, and resetting game state"
      ]
    ],
    "live": "Project/snake/index.html?embed=1",
    "interactive": true,
    "links": [
      [
        "Play Snake",
        "Project/snake/index.html",
        true
      ]
    ],
    "modalType": "JavaScript • HTML Canvas",
    "modalStatus": "Early coding project",
    "description": "A playable Snake game built with JavaScript and the HTML Canvas API. It includes adjustable map size, keyboard input, collision detection, randomized food placement, a countdown, game-over state, and replay flow."
  }
];
