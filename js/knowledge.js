/* Shared relationship model for the AI Constellation, YouTube Radar, and toolkit. */
(() => {
  "use strict";

  const GROUPS = {
    feed: { label: "Feeds", heading: "YouTube Radar", kicker: "Feed · YouTube Radar" },
    operator: { label: "People", heading: "Operators", kicker: "Operators · People I Watch" },
    thesis: { label: "Ideas", heading: "Build Thesis", kicker: "Build Thesis · Core Pillar" },
    tool: { label: "Tools", heading: "Tools in My Orbit", kicker: "Tool · In My Orbit" },
    project: { label: "Builds", heading: "Shipped Builds", kicker: "Shipped Build · Project" }
  };
  const GROUP_ORDER = ["feed", "operator", "thesis", "tool", "project"];

  const NODES = [
    {
      id: "matt-wolfe", group: "feed", label: "Matt Wolfe", handle: "@mreflow",
      meta: "Weekly AI radar · Tools & launches",
      desc: "A fast, well-filtered weekly scan across model launches, practical developer software, and open-weight ecosystems.",
      why: "Saves hours by surfacing new tools and APIs right when they ship.",
      takeaway: "Watch for repeatable workflows before the hype cycle catches up.",
      avatar: "assets/constellation/matt-wolfe.webp", signal: "radar",
      url: "https://www.youtube.com/@mreflow", actionLabel: "Open YouTube channel"
    },
    {
      id: "luke-smith", group: "feed", label: "Luke Smith", handle: "@LukeSmithxyz",
      meta: "Unix philosophy · Minimal Linux & shell",
      desc: "Unapologetically minimal computing: tiling window managers, composable scripts, self-hosting, and owning every layer of the workstation.",
      why: "Directly shaped how I design fast CLI utilities and zero-bloat desktop configs.",
      takeaway: "Plain text and composable tools outlast every framework cycle.",
      avatar: "assets/constellation/luke-smith.webp", signal: "tiles",
      url: "https://www.youtube.com/@LukeSmithxyz", actionLabel: "Open YouTube channel"
    },
    {
      id: "mental-outlaw", group: "feed", label: "Mental Outlaw", handle: "@MentalOutlaw",
      meta: "Systems · Linux, privacy & hardware",
      desc: "Grounded commentary on Linux distributions, hardware ownership, cybersecurity tradeoffs, and modern platform lock-in.",
      why: "Keeps me questioning convenience defaults and valuing transparent, user-controlled software.",
      takeaway: "Check where your data lives and whether the abstraction earns its weight.",
      avatar: "assets/constellation/mental-outlaw.webp", signal: "shield",
      url: "https://www.youtube.com/@MentalOutlaw", actionLabel: "Open YouTube channel"
    },
    {
      id: "fireship", group: "feed", label: "Fireship", handle: "@Fireship",
      meta: "Engineering · Rapid code & architecture",
      desc: "High-density 100-second deep dives and sharp engineering news across modern web stacks, databases, and developer culture.",
      why: "Keeps my breadth wide across the full web stack while keeping iteration fast.",
      takeaway: "Learn the primitives fast so new frameworks become ten-minute reads.",
      avatar: "assets/constellation/fireship.webp", signal: "pulse",
      url: "https://www.youtube.com/@Fireship", actionLabel: "Open YouTube channel"
    },
    {
      id: "vaibhav-sisinty", group: "feed", label: "Vaibhav Sisinty", handle: "@vaibhavsisinty",
      meta: "AI workflows · Tools, growth & leverage",
      desc: "Fast, practical breakdowns of new AI tools, prompts, and operating workflows for builders, creators, and founders.",
      why: "Shows how to turn AI releases into repeatable leverage instead of one-off demos.",
      takeaway: "Pick one workflow that saves hours, then systemize it before chasing the next launch.",
      avatar: "assets/constellation/vaibhav-sisinty.webp", signal: "radar",
      url: "https://www.youtube.com/@vaibhavsisinty", actionLabel: "Open YouTube channel"
    },
    {
      id: "vivek-mishra", group: "feed", label: "Vivek Mishra", handle: "@vivekmishrayt",
      meta: "AI automation · n8n, agents & app building",
      desc: "Hands-on builds and long-form walkthroughs covering n8n automations, AI agents, vibe-coded apps, and turning them into products.",
      why: "Closest to the systems I actually ship: practical automation, APIs, and full-stack execution.",
      takeaway: "Build the workflow end to end, then automate the boring handoffs.",
      avatar: "assets/constellation/vivek-mishra.webp", signal: "pulse",
      url: "https://www.youtube.com/@vivekmishrayt", actionLabel: "Open YouTube channel"
    },
    {
      id: "sam-altman", group: "operator", label: "Sam Altman",
      meta: "OpenAI · AI products & scaling",
      desc: "CEO of OpenAI navigating massive compute roadmaps, model productization, and global developer ecosystem shifts.",
      why: "A useful lens on distribution, API economics, and building software assuming tomorrow’s models are faster and cheaper.",
      avatar: "assets/constellation/sam-altman.webp",
      url: "https://blog.samaltman.com", actionLabel: "Open source site"
    },
    {
      id: "dario-amodei", group: "operator", label: "Dario Amodei",
      meta: "Anthropic · Research & reliability",
      desc: "Co-founder and CEO of Anthropic writing rigorous long-form essays on model interpretability, agent reliability, and scientific acceleration.",
      why: "A benchmark for clear technical writing rooted in empirical research rather than loud hype.",
      avatar: "assets/constellation/dario-amodei.webp",
      url: "https://darioamodei.com", actionLabel: "Open source site"
    },
    {
      id: "elon-musk", group: "operator", label: "Elon Musk",
      meta: "SpaceX / xAI · First-principles execution",
      desc: "Operator driving simplification and extreme iteration cycles across orbital rockets, hardware factories, and compute clusters.",
      why: "A reminder to delete unnecessary abstractions and measure progress in real shipped hardware or code.",
      avatar: "assets/constellation/elon-musk.webp",
      url: "https://x.ai", actionLabel: "Open source site"
    },
    {
      id: "linus-torvalds", group: "operator", label: "Linus Torvalds",
      meta: "Linux & Git · Kernel engineering",
      desc: "Creator of Linux and Git — still reviewing kernel commits decades in, setting the standard for pragmatic, maintainable open-source engineering.",
      why: "My anchor for software taste, explicit simplicity, and tools built to endure.",
      avatar: "assets/constellation/linus-torvalds.webp",
      url: "https://github.com/torvalds/linux", actionLabel: "Open source site"
    },
    {
      id: "ai-tools", group: "thesis", label: "Useful AI", toolkitGroup: "exploring",
      meta: "Practical tools · Everyday leverage", note: "Agents, evals & useful apps",
      logo: "assets/tech/openai.svg",
      desc: "Focused utilities that embed LLMs cleanly into real workflows — discovery assistants, parsers, and automated pipelines.",
      why: "The highest-leverage AI work solves concrete daily friction without asking users to babysit prompts."
    },
    {
      id: "automation", group: "thesis", label: "Automation", toolkitGroup: "exploring",
      meta: "Background workflows · systemd & workers", note: "Repeatable background flows",
      logo: "assets/tech/n8n.svg",
      desc: "Repeatable systemd timers, Python workers, and background pipelines that clean up media, monitor feeds, and remove manual chores.",
      why: "Automate once, save focus every week afterward."
    },
    {
      id: "linux-craft", group: "thesis", label: "Linux Craft", toolkitTarget: "linux",
      meta: "Wayland · Terminal & composable tools",
      desc: "Living in Arch Linux with Hyprland sharpens systems intuition across PipeWire audio graphs, IPC sockets, and systemd daemons.",
      why: "Knowing the OS makes every web, CLI, and systems project faster to debug."
    },
    {
      id: "open-source", group: "thesis", label: "Open Source", toolkitGroup: "exploring",
      meta: "Transparency · Learned in public", note: "Readable code in public",
      logo: "assets/tech/opensourceinitiative.svg",
      desc: "Shipping code, extensions, and live demos openly on GitHub so work can be studied, forked, and critiqued.",
      why: "Public code creates accountability and raises the quality bar."
    },
    {
      id: "python", group: "tool", label: "Python", toolkitGroup: "languages",
      meta: "Automation, AI pipelines & backends", logo: "assets/tech/python.svg",
      desc: "Primary language for LLM workflows, concurrent CLI workers, SponsorBlock automation, and Django REST backends.",
      why: "The fastest path from a clean systems idea to a reliable background service."
    },
    {
      id: "cpp", group: "tool", label: "C++", toolkitGroup: "languages",
      meta: "Algorithms, memory & systems", logo: "assets/tech/cplusplus.svg",
      desc: "Systems programming foundation for performance reasoning, algorithms, and Linux environment tooling.",
      why: "Grounds every higher-level Python or TypeScript choice in how hardware executes it."
    },
    {
      id: "linux", group: "tool", label: "Linux", toolkitGroup: "languages",
      meta: "Arch, Hyprland & systemd", logo: "assets/tech/linux.svg",
      desc: "Daily-driver operating system for development, compositor experiments, audio routing, and long-running automation.",
      why: "Knowing the OS turns every debugging session into a lesson about how software actually runs."
    },
    {
      id: "git", group: "tool", label: "Git / GitHub", toolkitGroup: "languages",
      meta: "Version control & public build log", logo: "assets/tech/git.svg",
      desc: "Version control and public collaboration backbone behind every repository and peer analytics dashboard.",
      why: "Clean commits turn messy prototypes into inspectable, shareable open-source artifacts."
    },
    {
      id: "javascript", group: "tool", label: "JavaScript", toolkitGroup: "web",
      meta: "Core web, DOM & browser extensions", logo: "assets/tech/javascript.svg",
      desc: "The web’s native language for interactive interfaces, Firefox extensions, and small zero-build experiments.",
      why: "The shortest path from an idea to something someone can open in a browser."
    },
    {
      id: "react", group: "tool", label: "React", toolkitGroup: "web",
      meta: "Component-driven interfaces", logo: "assets/tech/react.svg",
      desc: "Core frontend engine for collaborative workspaces, marketplace views, leaderboards, and interactive showcases.",
      why: "Predictable component composition keeps complex interface state manageable."
    },
    {
      id: "typescript", group: "tool", label: "TypeScript", toolkitGroup: "web",
      meta: "Strict types for UI, GraphQL & realtime", logo: "assets/tech/typescript.svg",
      desc: "Strict typing for GraphQL analytics, WebSocket CRDT buffers, and component-heavy React frontends.",
      why: "Catches schema mismatches before they ever reach the browser."
    },
    {
      id: "django", group: "tool", label: "Django", toolkitGroup: "web",
      meta: "REST APIs, auth & ORM", logo: "assets/tech/django.svg",
      desc: "Python web framework driving relational inventory models, seller CRM views, and REST endpoints over PostgreSQL.",
      why: "Ships production-grade schemas quickly without boilerplate sprawl."
    },
    {
      id: "postgresql", group: "tool", label: "PostgreSQL", toolkitGroup: "web",
      meta: "Relational persistence", logo: "assets/tech/postgresql.svg",
      desc: "Relational database behind marketplace inventory, seller data, and structured application queries.",
      why: "Relational rigor keeps product data honest and queryable."
    },
    {
      id: "supercode", group: "project", label: "SuperCode", projectId: "supercode",
      meta: "Collaborative browser IDE · Yjs + WebSockets", logoSrc: "assets/logos/logo-supercode.png",
      stack: ["react", "typescript", "javascript", "git", "open-source"],
      desc: "A collaborative browser IDE with shared rooms, multi-file editing, live HTML preview, and remote execution. Real-time sync uses WebSockets and Yjs.",
      why: "Shipped proof that real-time collaboration can feel crisp without heavyweight server state."
    },
    {
      id: "kinahub", group: "project", label: "KinaHub", projectId: "kinahub",
      meta: "Location-aware marketplace · AI shopping help", logoSrc: "assets/logos/logo-kinahub.png",
      stack: ["react", "django", "postgresql", "python", "ai-tools", "git"],
      desc: "A location-aware marketplace with AI shopping help, a seller CRM, smart cart, and advanced product filters.",
      why: "Bridges relational backend structure with practical conversational AI."
    },
    {
      id: "ytdaily", group: "project", label: "Ytdaily", projectId: "ytdaily",
      meta: "Parallel 4K YouTube workflow · systemd", logoSrc: "assets/logos/logo-ytdaily.svg",
      stack: ["python", "linux", "automation", "linux-craft", "git"],
      desc: "A Python service that watches YouTube channels, downloads up to 4K in parallel, skips sponsors with SponsorBlock, and runs through systemd.",
      why: "Pure distillation of the Linux automation and distraction-free learning ethos."
    },
    {
      id: "hyprland-cava", group: "project", label: "Hyprland Cava Underlay", projectId: "hyprland-cava-underlay",
      meta: "Audio-reactive Wayland desktop underlay", logoSrc: "assets/logos/logo-hyprland.svg",
      stack: ["cpp", "linux", "linux-craft", "git"],
      desc: "Hyprland visuals fused with an audio-reactive Cava underlay for a desktop that feels alive.",
      why: "Desktop aesthetics engineered directly at the compositor layer."
    },
    {
      id: "repopulse", group: "project", label: "RepoPulse", projectId: "repopulse",
      meta: "Live GitHub developer leaderboard", logoSrc: "assets/logos/logo-repopulse.png",
      stack: ["react", "typescript", "javascript", "git", "open-source"],
      desc: "Real-time GitHub leaderboard and developer analytics dashboard — ranks classmates by contributions, stars, forks, and velocity using live GitHub GraphQL data.",
      why: "Turns commit graphs into visible momentum for student builders."
    },
    {
      id: "snapcode", group: "project", label: "Snapcode", projectId: "snapcode",
      meta: "Firefox visual inspection extension", logoSrc: "assets/logos/logo-snapcode.png",
      stack: ["javascript", "git", "open-source"],
      desc: "Firefox extension for instant visual element inspection — hover any element, click it, and get its HTML, computed CSS, robust selector, and a screenshot in a Markdown report.",
      why: "A tiny utility that removes the boring copy-paste loop from frontend debugging."
    },
    {
      id: "iphone-showcase", group: "project", label: "iPhone — The Engineering Marvel", projectId: "iphone-engineering",
      meta: "Interactive 3D hardware showcase", logoSrc: "assets/logos/logo-iphone.svg",
      stack: ["react", "javascript", "git"],
      desc: "Interactive deep dive into the iPhone — an immersive 3D showcase built with React Three Fiber, Framer Motion, and Tailwind.",
      why: "An experiment in making hardware engineering feel explorable rather than encyclopedic."
    },
    {
      id: "binodlivestock", group: "project", label: "BinodLivestock", projectId: "binodlivestock",
      meta: "Livestock marketplace · Next.js + Prisma", logoSrc: "assets/logos/logo-binodlivestock.png",
      stack: ["typescript", "react", "postgresql", "git"],
      desc: "Full-stack livestock marketplace for buying and selling goats, chickens, and farm animals — built with Next.js, Express, Prisma, and PostgreSQL.",
      why: "Turns a local marketplace workflow into a complete full-stack product."
    },
    {
      id: "jillab", group: "project", label: "Jillab", projectId: "jillab",
      meta: "Aesthetic personal site · video + music", logoSrc: "assets/logos/logo-jillab.png",
      stack: ["javascript", "git"],
      desc: "Aesthetic personal website with a video background, custom music player, snowfall effects, and a glowing cursor — pure HTML, CSS, and JavaScript.",
      why: "Shows how much atmosphere and interaction can ship without a framework."
    },
    {
      id: "rvx-ultralock", group: "project", label: "RVX-UltraLock", projectId: "rvx-ultralock",
      meta: "Focus-first YouTube build · UltraLock", logoSrc: "assets/logos/logo-rvx-ultralock.png",
      stack: ["automation", "git"],
      desc: "Focus-first YouTube RVX build with UltraLock — block settings access for hours or permanently to kill distractions, built on ReVanced Extended patches for Android.",
      why: "Designs friction into the tool so attention stays on what was opened on purpose."
    },
    {
      id: "android17", group: "project", label: "Android 17 Cinnamon Bun", projectId: "android17",
      meta: "Immersive Android showcase · browser simulator", logoSrc: "assets/logos/logo-android17.svg",
      stack: ["react", "typescript", "javascript", "git"],
      desc: "Immersive cinematic showcase for Android 17 “Cinnamon Bun” with a functional in-browser simulator covering AI-first features, adaptive UI, privacy upgrades, and migration notes.",
      why: "Makes a platform release feel explorable instead of like a changelog."
    },
    {
      id: "abyssal-oath", group: "project", label: "Abyssal Oath", projectId: "abyssal-oath",
      meta: "Dark org site · Three.js + Web Audio", logoSrc: "assets/logos/logo-abyssal-oath.svg",
      stack: ["javascript", "open-source", "git"],
      desc: "Dark identity site for the Abyssal-oath GitHub organization — a forbidden digital cathedral with Three.js WebGL, procedural Web Audio, live GitHub data, and a constellation member map.",
      why: "A zero-dependency, zero-build experiment in atmosphere and open-source identity."
    }
  ];

  const CURATED_EDGES = [
    ["vaibhav-sisinty", "ai-tools"], ["vaibhav-sisinty", "automation"], ["vaibhav-sisinty", "sam-altman"], ["vaibhav-sisinty", "kinahub"],
    ["vivek-mishra", "ai-tools"], ["vivek-mishra", "automation"], ["vivek-mishra", "typescript"], ["vivek-mishra", "kinahub"],
    ["matt-wolfe", "sam-altman"], ["matt-wolfe", "ai-tools"], ["matt-wolfe", "automation"], ["matt-wolfe", "typescript"], ["matt-wolfe", "kinahub"],
    ["luke-smith", "linux-craft"], ["luke-smith", "linus-torvalds"], ["luke-smith", "cpp"], ["luke-smith", "linux"], ["luke-smith", "ytdaily"],
    ["mental-outlaw", "linux-craft"], ["mental-outlaw", "open-source"], ["mental-outlaw", "linus-torvalds"], ["mental-outlaw", "linux"], ["mental-outlaw", "git"],
    ["fireship", "react"], ["fireship", "typescript"], ["fireship", "javascript"], ["fireship", "supercode"], ["fireship", "repopulse"],
    ["sam-altman", "ai-tools"], ["sam-altman", "kinahub"], ["sam-altman", "automation"],
    ["dario-amodei", "ai-tools"], ["dario-amodei", "python"], ["dario-amodei", "kinahub"],
    ["elon-musk", "automation"], ["elon-musk", "cpp"], ["elon-musk", "ai-tools"],
    ["linus-torvalds", "linux-craft"], ["linus-torvalds", "open-source"], ["linus-torvalds", "cpp"], ["linus-torvalds", "git"],
    ["ai-tools", "python"], ["ai-tools", "typescript"], ["ai-tools", "react"],
    ["automation", "python"], ["automation", "linux"], ["automation", "linux-craft"],
    ["linux-craft", "linux"], ["linux-craft", "cpp"], ["linux-craft", "git"],
    ["open-source", "git"],
    ["python", "django"], ["django", "postgresql"], ["python", "postgresql"],
    ["react", "typescript"], ["react", "javascript"], ["typescript", "javascript"], ["react", "django"]
  ];

  const TOOLKIT_GROUPS = [
    { id: "languages", label: "Languages + Systems", kicker: "01 / Core", ids: ["python", "cpp", "linux", "git"] },
    { id: "web", label: "Web + Data", kicker: "02 / Interface", ids: ["javascript", "react", "typescript", "django", "postgresql"] },
    { id: "exploring", label: "Exploring", kicker: "03 / Next", ids: ["ai-tools", "automation", "open-source"] }
  ];

  window.ORBIT_KNOWLEDGE = { GROUPS, GROUP_ORDER, NODES, CURATED_EDGES, TOOLKIT_GROUPS };
})();
