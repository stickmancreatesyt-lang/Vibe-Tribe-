export type FeaturedWork = {
  name: string;
  kind: string;
  description: string;
  image: string;
  detail: string;
  url: string;
  video?: string;
};
export type StudioUpdate = {
  title: string;
  text: string;
  date: string;
  kind: "Release" | "Website snapshot" | "Livestream" | "Article";
  source: string;
};
export type StudioProfile = {
  color: string;
  eyebrow: string;
  introduction: string;
  founder: string;
  audience: string;
  problem: string;
  price: string;
  image: string;
  gallery: string[];
  highlights: string[];
  work: FeaturedWork[];
  journal: StudioUpdate[];
  sources: string[];
};
const shot = (name: string) => "/portfolios/" + name + ".webp";
const snapshot = (
  title: string,
  text: string,
  source: string,
): StudioUpdate => ({
  title,
  text,
  source,
  date: "2026-12-05",
  kind: "Website snapshot",
});
// Public pages inspected in Chrome on 5 December 2026. Snapshot dates are not release dates.
export const profiles: Record<number, StudioProfile> = {
  1: {
    color: "#bb604e",
    eyebrow: "THE BUILD-IN-PUBLIC STUDIO",
    introduction: "A window into the work behind an AI-built business.",
    founder: "Tommy",
    audience:
      "Curious builders, aspiring freelancers and people learning to create with AI.",
    problem:
      "Watch the experiments, decisions and fixes behind a working project.",
    price: "Public videos and live streams on YouTube.",
    image: shot("tommy-home"),
    gallery: [shot("tommy-home"), shot("tommy-videos")],
    highlights: ["Live building", "AI experiments", "Freelance projects"],
    work: [
      {
        name: "A website you can talk to",
        kind: "Build film",
        description: "A conversational website experiment.",
        detail:
          "A filmed build exploring how a visitor can interact with a website through conversation. Watch the original film here.",
        image: shot("tommy-videos"),
        url: "https://www.youtube.com/watch?v=ZvIO4g-x2ZM",
        video: "ZvIO4g-x2ZM",
      },
      {
        name: "DVC in 120 seconds",
        kind: "Community introduction",
        description: "A quick tour of the DollarVibeClub idea.",
        detail:
          "Tommy introduces the club in a short film. His creator channel and the club remain separate destinations in our city.",
        image: shot("tommy-home"),
        url: "https://www.youtube.com/watch?v=rL4_ZauNXHM",
        video: "rL4_ZauNXHM",
      },
    ],
    journal: [
      {
        title: "Hackathon event day",
        text: "Day 217 of building in public features the DollarVibeClub hackathon.",
        date: "2026-12-05",
        kind: "Livestream",
        source: "https://www.youtube.com/watch?v=AeU1c7MZq1M",
      },
    ],
    sources: ["https://www.youtube.com/@TOMMYYIPXYZ"],
  },
  2: {
    color: "#447f95",
    eyebrow: "FROM PROMPT TO PRODUCTION",
    introduction: "Give your next idea a real address.",
    founder: "breezedeploy team",
    audience: "Solo builders and teams shipping web apps.",
    problem:
      "Move from a project to a hosted application without assembling the infrastructure yourself.",
    price:
      "Starter €9/month + VAT; Pro €19/month + VAT, as listed on 5 Dec 2026.",
    image: shot("breezedeploy-home"),
    gallery: [shot("breezedeploy-home"), shot("breezedeploy-features")],
    highlights: ["Chat & MCP deploys", "Managed PostgreSQL", "Automatic HTTPS"],
    work: [
      {
        name: "Deploy from a conversation",
        kind: "Product workflow",
        description: "Publish a project through your AI tool.",
        detail:
          "The service supports chat, MCP, Git and Docker deployment routes. Its build pipeline detects supported frameworks.",
        image: shot("breezedeploy-home"),
        url: "https://breezedeploy.dev",
      },
      {
        name: "The infrastructure desk",
        kind: "Hosting features",
        description: "Servers, databases and certificates together.",
        detail:
          "Managed PostgreSQL, deployment logs, metrics and HTTPS are presented together on the product site.",
        image: shot("breezedeploy-features"),
        url: "https://breezedeploy.dev",
      },
    ],
    journal: [
      snapshot(
        "Hackathon hosting",
        "The homepage advertises hosting for the 5 December DollarVibeClub hackathon.",
        "https://breezedeploy.dev",
      ),
    ],
    sources: ["https://breezedeploy.dev"],
  },
  3: {
    color: "#576f9b",
    eyebrow: "A SHARED CANVAS FOR AI",
    introduction: "A workbench where tools and ideas meet.",
    founder: "Nic Vandewetering",
    audience: "People building with AI and collecting useful tools.",
    problem:
      "Keep agents, documents and small tools together in a desktop workspace.",
    price:
      "US$99 early access shown on 5 Dec 2026; uses your own supported AI subscriptions.",
    image: shot("colateral-home"),
    gallery: [shot("colateral-home")],
    highlights: [
      "Project canvas",
      "Community marketplace",
      "Windows, macOS & Linux",
    ],
    work: [
      {
        name: "The project canvas",
        kind: "Desktop workspace",
        description: "Bring agents and work into the same view.",
        detail:
          "The site presents a canvas for AI agents, documents, spreadsheets and presentations. The marketplace artwork contains sample tool previews.",
        image: shot("colateral-home"),
        url: "https://colateralai.com",
      },
      {
        name: "Arcade",
        kind: "Marketplace module",
        description: "A collection of twenty games for the canvas.",
        detail:
          "Arcade is listed as a marketplace module. Tools can be added to the workspace and reviewed by the community.",
        image: shot("colateral-home"),
        url: "https://colateralai.com/store/arcade",
      },
    ],
    journal: [
      {
        title: "Marketplace: share and discover tools",
        text: "A published article introduces community tool sharing and collection.",
        date: "2026-10-21",
        kind: "Article",
        source:
          "https://colateralai.com/blog/colateral-marketplace-community-tools",
      },
      {
        title: "Fable 5.2 in the workspace",
        text: "A November article discusses changes to CoLateral with Fable 5.2.",
        date: "2026-11-11",
        kind: "Article",
        source: "https://colateralai.com/blog/fable-5-2-impact-on-colateral",
      },
    ],
    sources: ["https://colateralai.com"],
  },
  4: {
    color: "#ad6149",
    eyebrow: "A LITTLE STRONGER, EVERY DAY",
    introduction: "One place for training, food and water.",
    founder: "Yin-Ti Yip",
    audience:
      "People who want to keep their daily training and nutrition together.",
    problem:
      "See the previous set, choose the next target and log daily nutrition without switching tools.",
    price:
      "Free core logging; optional Pro plan. Regional App Store pricing applies.",
    image: shot("vital-home"),
    gallery: [shot("vital-home"), shot("vital-tour")],
    highlights: ["Workout logging", "Food & water", "900+ exercises"],
    work: [
      {
        name: "Training and progress",
        kind: "Product tour · sample data",
        description: "Keep yesterday’s effort beside today’s target.",
        detail:
          "The public demo shows training history and workout planning. Its displayed workout numbers are demonstration data.",
        image: shot("vital-tour"),
        url: "https://vital-web-sigma.vercel.app/#tour",
      },
      {
        name: "Daily nutrition",
        kind: "Product feature",
        description: "Food, water and photo-assisted estimates.",
        detail:
          "The product offers food logging and barcode lookup. AI photo estimates can be reviewed before they are added.",
        image: shot("vital-home"),
        url: "https://vital-web-sigma.vercel.app/#nutrition",
      },
    ],
    journal: [
      snapshot(
        "iOS app and web access",
        "The site links to the iOS app and offers web access by invitation.",
        "https://vital-web-sigma.vercel.app",
      ),
    ],
    sources: ["https://vital-web-sigma.vercel.app"],
  },
  5: {
    color: "#59794c",
    eyebrow: "THE COMMUNITY CLUBHOUSE",
    introduction: "A virtual square for people making things.",
    founder: "Tommy & the DollarVibeClub community",
    audience: "Builders who want to meet, co-work and share their progress.",
    problem: "Make online building feel like spending time in the same place.",
    price:
      "The public release notes describe free membership through 1 January 2027.",
    image: shot("dollarvibeclub-home"),
    gallery: [shot("dollarvibeclub-home"), shot("dollarvibeclub-updates")],
    highlights: ["Public square", "Personal lockers", "Co-working spaces"],
    work: [
      {
        name: "The public square",
        kind: "Community world",
        description: "Meet the club through its character lobby.",
        detail:
          "The public guest screen introduces the square, custom characters and routes to community spaces.",
        image: shot("dollarvibeclub-home"),
        url: "https://dollarvibeclub.com",
      },
      {
        name: "A desk that stays yours",
        kind: "Co-working feature",
        description: "A persistent place to work alongside others.",
        detail:
          "Release notes describe persistent desks and a 32-station co-working floor, with separate media controls for each station.",
        image: shot("dollarvibeclub-updates"),
        url: "https://dollarvibeclub.com",
      },
    ],
    journal: [
      {
        title: "Release 1.0.6",
        text: "The 5 December notes introduce refreshed profile and desk views, persistent desks and mobile locker improvements.",
        date: "2026-12-05",
        kind: "Release",
        source: "https://dollarvibeclub.com",
      },
      {
        title: "Release 1.0.5",
        text: "The public update panel also records the previous day’s release.",
        date: "2026-12-04",
        kind: "Release",
        source: "https://dollarvibeclub.com",
      },
    ],
    sources: ["https://dollarvibeclub.com"],
  },
  6: {
    color: "#68875e",
    eyebrow: "THE BOTANICAL FOCUS RETREAT",
    introduction: "Make room for your next twenty-five minutes.",
    founder: "SR Productions",
    audience: "Students and makers who want a quieter space to focus.",
    problem:
      "Keep a timer, a short task list and gentle background music on one screen.",
    price:
      "Classic is free. Optional Warcry and Rainy Days themes are listed at $2.99 each.",
    image: shot("pomodoro-demo"),
    gallery: [shot("pomodoro-demo"), shot("pomodoro-home")],
    highlights: ["Painted scenery", "Offline focus", "Six radio moods"],
    work: [
      {
        name: "The quiet workspace",
        kind: "Interactive demo · sample data",
        description: "A timer, tasks and focus history in painted scenery.",
        detail:
          "Ten scenes follow the time of day. The captured homepage demo uses example tasks and statistics; they are not the maker’s results.",
        image: shot("pomodoro-demo"),
        url: "https://b2gpomodoro.me/#demo",
      },
      {
        name: "A different atmosphere",
        kind: "Theme collection",
        description: "Warcry and Rainy Days change the scene.",
        detail:
          "Optional themes add their own scenery, companion and visual effects. The base timer remains free.",
        image: shot("pomodoro-home"),
        url: "https://b2gpomodoro.me/#themes",
      },
    ],
    journal: [
      snapshot(
        "New scenery in the marketplace",
        "Warcry is highlighted as the latest theme; Rainy Days is also available. No release date is shown.",
        "https://b2gpomodoro.me/#themes",
      ),
    ],
    sources: ["https://b2gpomodoro.me"],
  },
  7: {
    color: "#6e8466",
    eyebrow: "THE INDEPENDENT DESIGN STUDIO",
    introduction: "Turn your best work into your next opportunity.",
    founder: "NovaFront team",
    audience: "Freelancers, creators and independent professionals.",
    problem:
      "Put a portfolio, services and booking routes on one business page.",
    price:
      "Free plan; Pro $9/month and Creator $15/month as listed on 5 Dec 2026.",
    image: shot("novafront-home"),
    gallery: [shot("novafront-home")],
    highlights: [
      "Portfolio pages",
      "Bookings & enquiries",
      "Themes & analytics",
    ],
    work: [
      {
        name: "Your business in one page",
        kind: "Page builder",
        description: "Bring work, services and contact together.",
        detail:
          "NovaFront’s builder combines portfolio sections, an inbox, analytics and booking options.",
        image: shot("novafront-home"),
        url: "https://novafront.cc",
      },
      {
        name: "A starting point for every practice",
        kind: "Example templates",
        description: "Designer, consultant and developer layouts.",
        detail:
          "The site’s example profiles are product demonstrations with sample people and data, not verified client projects.",
        image: shot("novafront-home"),
        url: "https://novafront.cc/examples",
      },
    ],
    journal: [
      snapshot(
        "Explore before you build",
        "The site offers example pages and a builder preview, alongside free and paid plans.",
        "https://novafront.cc",
      ),
    ],
    sources: ["https://novafront.cc"],
  },
  8: {
    color: "#77924e",
    eyebrow: "A FRIENDLY VOICE FOR BUSINESS",
    introduction: "Help the next caller find the right person.",
    founder: "David Hacker",
    audience: "Small businesses handling calls and customer enquiries.",
    problem: "Keep business calls, messages and follow-up work together.",
    price: "Itemized quotes; pricing depends on the business and its needs.",
    image: shot("heyquad-home"),
    gallery: [shot("heyquad-home"), shot("heyquad-updates")],
    highlights: ["AI receptionist", "Business phones", "Shared inbox"],
    work: [
      {
        name: "The front desk",
        kind: "AI receptionist",
        description: "Answer and route calls while the team works.",
        detail:
          "Hey Quad describes an AI receptionist with call routing and transfers. Public examples use a demonstration business.",
        image: shot("heyquad-home"),
        url: "https://heyquad.com/ai-receptionist",
      },
      {
        name: "One place for the conversation",
        kind: "Business console",
        description: "Calls, texts, email and follow-up tasks.",
        detail:
          "The console brings communications and customer work together, with task and calendar features.",
        image: shot("heyquad-updates"),
        url: "https://heyquad.com/changelog",
      },
    ],
    journal: [
      {
        title: "A new console layout",
        text: "Work and setup areas were reorganized, with tabbed pages and side panels for records.",
        date: "2026-11-10",
        kind: "Release",
        source: "https://heyquad.com/changelog",
      },
      {
        title: "HD voice support",
        text: "The changelog records HD voice for calls where both ends support it.",
        date: "2026-10-27",
        kind: "Release",
        source: "https://heyquad.com/changelog",
      },
    ],
    sources: ["https://heyquad.com", "https://heyquad.com/changelog"],
  },
  9: {
    color: "#438b7b",
    eyebrow: "THE DIGITAL CONSTRUCTION WORKSHOP",
    introduction: "A website shaped around a business’s story.",
    founder: "Hunter",
    audience: "Businesses, venues and independent professionals.",
    problem:
      "Turn a brief into a useful website with clear routes for visitors.",
    price:
      "Project scope and pricing are discussed through Hunter’s Fiverr profile.",
    image: shot("yiplabs-home"),
    gallery: [shot("yiplabs-projects"), shot("yiplabs-home")],
    highlights: ["Custom WordPress", "Bookings & commerce", "Portfolio design"],
    work: [
      {
        name: "Banditworks",
        kind: "Featured website",
        description: "Festival sets, custom bars and a configurator.",
        detail:
          "YipLabs presents a WordPress site that lets event organisers explore work and configure a bar layout.",
        image: shot("yiplabs-projects"),
        url: "https://yiplabs.be/en/examples/",
      },
      {
        name: "Koko Café",
        kind: "Featured website",
        description: "Pottery painting with table reservations.",
        detail:
          "The project introduces the Emmen café, workshops and booking options aligned with its schedule.",
        image: shot("yiplabs-home"),
        url: "https://yiplabs.be/en/examples/",
      },
      {
        name: "Sankalpa Retreats",
        kind: "Featured website",
        description: "A setting for planning a retreat in the Alps.",
        detail:
          "The portfolio describes accommodation, surroundings and dates as the starting points for a retreat booking.",
        image: shot("yiplabs-projects"),
        url: "https://yiplabs.be/en/examples/",
      },
    ],
    journal: [
      snapshot(
        "A closer look at selected work",
        "The portfolio includes event, café and retreat websites, with enlarged project previews.",
        "https://yiplabs.be/en/examples/",
      ),
    ],
    sources: ["https://yiplabs.be/en/", "https://yiplabs.be/en/examples/"],
  },
  10: {
    color: "#8b794c",
    eyebrow: "THE ARCHIVE OF CURIOSITY",
    introduction: "Follow a story. Find another thread.",
    founder: "Hiel Digital",
    audience: "Readers and listeners curious about history and mythology.",
    problem:
      "Explore connected stories while keeping evidence and uncertainty visible.",
    price:
      "Free guest stories; optional Vestige Plus access for marked stories.",
    image: shot("vestige-home"),
    gallery: [shot("vestige-home")],
    highlights: ["Read & listen", "Connected stories", "Evidence labels"],
    work: [
      {
        name: "The city the sea swallowed",
        kind: "Free story",
        description: "A route into the history of Thonis.",
        detail:
          "The public collection introduces a ten-minute story about the submerged city, classified by Vestige as historical fact.",
        image: shot("vestige-home"),
        url: "https://learnvestige.app/article/thonis?lang=en",
      },
      {
        name: "The Antikythera mechanism",
        kind: "Free story",
        description: "Ancient technology and another thread to follow.",
        detail:
          "The collection includes an eleven-minute story about the mechanism. Stories connect to a broader archive of nine subject areas.",
        image: shot("vestige-home"),
        url: "https://learnvestige.app/article/the-antikythera-mechanism?lang=en",
      },
    ],
    journal: [
      snapshot(
        "The archive is open",
        "The homepage links to the iPhone and iPad app, with reading, narration and evidence classifications.",
        "https://learnvestige.app",
      ),
    ],
    sources: ["https://learnvestige.app"],
  },
};
export function profileFor(r: any) {
  return r.owner === "seed" ? profiles[r.art] : undefined;
}
