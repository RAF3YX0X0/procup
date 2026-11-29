/**
 * ProCUP 2027 — ALL site content lives here.
 *
 * Edit this file to change text, dates, prizes, people, partners or form links.
 * Pages and components only read from it. Rules from CLAUDE.md §1 apply to
 * everything you type here (no internal money figures, no "inter-university",
 * final competition names only, exact email capitalisation, etc.).
 */

export type WorldId = "obsidian" | "builder" | "netherite" | "overworld" | "ggnight";

export type CompetitionId = "build-karo" | "logic-lagao" | "finovate";

export interface Faq {
  q: string;
  a: string;
}

export interface TimelineItem {
  time: string;
  title: string;
  detail?: string;
}

export interface Person {
  name: string;
  role: string;
  /** File name inside /public/team, e.g. "areeba-kalwar.jpg". Leave empty for a pixel avatar. */
  photo?: string;
}

export interface Competition {
  id: CompetitionId;
  name: string;
  /** Short type label, e.g. "AI Hackathon". */
  type: string;
  world: WorldId;
  worldName: string;
  mark: string;
  tagline: string;
  summary: string;
  description: string[];
  teams: number;
  /** Prize pool number only; "UP TO" + "PKR" are added by the <Prize> component. */
  prizePool: string;
  prizes: { place: string; amount: string }[];
  /** Fee per team. Shown with a "to confirm" tag while `feeConfirmed` is false. */
  fee: string;
  feeConfirmed: boolean;
  /** Team size is not decided yet. */
  teamSize: string;
  day: string;
  format: { label: string; value: string }[];
  eligibility: string[];
  rules: string[];
  rulesNote: string;
  timeline: TimelineItem[];
  judges: { label: string; count: number };
  faqs: Faq[];
  /** Embedded registration form URL (Microsoft Forms / Google Forms / Tally). Empty string = "Registrations open soon". */
  formUrl: string;
}

const env = (v: string | undefined) => (v ?? "").trim();

/** Microsoft Forms response page in embed mode (stays inside the site). */
const msForm = (id: string) => `https://forms.cloud.microsoft/pages/responsepage.aspx?id=${id}&embed=true`;

/**
 * Registration forms (Microsoft Forms). Short links:
 *  Build Karo  https://forms.cloud.microsoft/r/jLX6tiDq94
 *  Logic Lagao https://forms.cloud.microsoft/r/Zq4SyF8mja
 *  Finovate    https://forms.cloud.microsoft/r/J9A1dZCYP9
 * An env var (NEXT_PUBLIC_FORM_*) overrides these without a code change.
 */
export const registrationForms = {
  "build-karo": msForm("syGyEmQEI0KJ5YiINXeLWDgdkVd6K7RCn9KpfNBg0p9UQThDS0tCNEpWSkQ5VDRFWlE3QTNXUzdLVC4u"),
  "logic-lagao": msForm("syGyEmQEI0KJ5YiINXeLWDgdkVd6K7RCn9KpfNBg0p9UMlJGUDBSQzRMSkVRM09OR0dDUkoyMDVCMC4u"),
  finovate: msForm("syGyEmQEI0KJ5YiINXeLWDgdkVd6K7RCn9KpfNBg0p9UQzNMUVhPSEZIWThOSkRCR1dGS1FRRlBNRS4u"),
};

export const site = {
  name: "ProCUP 2027",
  shortName: "ProCUP",
  tagline: "Code · Under · Pressure",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://procup2027.vercel.app").replace(/\/$/, ""),
  description:
    "ProCUP 2027 is a two-day tech competition at MAJU Campus, Karachi: an AI hackathon, a competitive programming contest and a fintech module. Open to all students and learners across Pakistan, colleges first. UP TO PKR 500,000 in prizes.",
  creditLine: "MAJU CodeCraft × Tekno Fest present ProCUP 2027",
  email: "CodeCraft.Society@jinnah.edu",

  event: {
    startISO: "2027-01-01T09:00:00+05:00", // countdown target (PKT)
    endISO: "2027-01-02T18:00:00+05:00",
    datesLabel: "Fri 1 – Sat 2 January 2027",
    datesShort: "1–2 JAN 2027",
    hours: "8 AM – 6 PM each day · no overnight stay",
    venue: "MAJU Campus, Karachi",
    venueFull: "Mohammad Ali Jinnah University (MAJU), Karachi",
    prizePool: "500,000",
    scale: [
      { value: "165", label: "teams (up to)" },
      { value: "~500", label: "participants" },
      { value: "1,500+", label: "footfall" },
    ],
    /** Registration closes at the end of this day (PKT). */
    registrationClosesISO: "2026-12-27T23:59:59+05:00",
    registrationClosesLabel: "27 December 2026",
  },

  organiser: {
    name: "MAJU CodeCraft",
    short: "MCC",
    about:
      "MAJU CodeCraft (MCC) is the computing society of Mohammad Ali Jinnah University, Karachi. We run workshops, contests and build sessions for students who want to ship real things, and ProCUP is our flagship.",
  },

  coPartner: {
    name: "Tekno Fest",
    with: "Youth Intelligentsia",
    about:
      "Tekno Fest is the official co-partner of ProCUP 2027, bringing its network, outreach and festival energy to the two days, alongside Youth Intelligentsia.",
  },

  aboutProcup: [
    "ProCUP is MAJU CodeCraft's flagship competition: two days where students build, solve and pitch under real pressure, with real briefs from industry.",
    "It is open to all students and learners across Pakistan, colleges first, then university students and self-taught learners. If you can code, design, reason or pitch, there is a world here for you.",
  ],

  whoCanJoin: {
    title: "Who can join",
    lead: "Open to all students and learners across Pakistan. Colleges first.",
    groups: [
      { title: "College students", text: "First priority. Intermediate, A-Level and equivalent students from any city." },
      { title: "University students", text: "Any programme, any year, from any university in Pakistan." },
      { title: "Self-taught learners", text: "Bootcamp graduates, freelancers and hobbyists who build things." },
    ],
    bring: "Bring a CNIC or B-Form plus a student ID. Under-18s need guardian consent and leave by 6 PM unless a guardian attends.",
  },

  keyDates: [
    { date: "2 Dec 2026", title: "Introductory session & ProCUP 2027 reveal", detail: "C-Block Auditorium, MAJU" },
    { date: "8–10 Dec 2026", title: "College & campus outreach drives", detail: "Across Karachi" },
    { date: "27 Dec 2026", title: "Registrations close", detail: "All competitions" },
    { date: "1–2 Jan 2027", title: "ProCUP 2027", detail: "MAJU Campus, Karachi" },
  ],

  schedule: [
    {
      day: "Day 1",
      date: "Fri 1 Jan",
      title: "Opening & build",
      items: [
        "Opening ceremony",
        "Problem statements revealed",
        "Build Karo begins",
        "Finovate challenge",
        "Mentor rounds",
        "Recruitment desks",
        "Food & vendor zone",
      ],
    },
    {
      day: "Day 2",
      date: "Sat 2 Jan",
      title: "Showcase & GG Night",
      items: [
        "Logic Lagao contest",
        "Build Karo project showcase",
        "Judging",
        "Closing ceremony & awards at GG Night",
      ],
    },
  ],

  competitions: [
    {
      id: "build-karo",
      name: "Build Karo",
      type: "AI Hackathon",
      world: "builder",
      worldName: "Obsidian builder zone",
      mark: "/brand/build-karo-mark.svg",
      tagline: "Two days. One real problem. Ship a working AI product.",
      summary: "Teams build a complete, working AI product on a real industry problem statement over two days.",
      description: [
        "Build Karo is ProCUP's AI hackathon. On Day 1 you get a real problem statement from industry. By the end of Day 2 you demo a complete, working AI product to the judges.",
        "Sponsors can set their own problem track, so the problems are real and the people judging them care about the answer.",
      ],
      teams: 50,
      prizePool: "200,000",
      prizes: [
        { place: "1st", amount: "110,000" },
        { place: "2nd", amount: "60,000" },
        { place: "3rd", amount: "30,000" },
      ],
      fee: "PKR 3,000 per team",
      feeConfirmed: false,
      teamSize: "TBC",
      day: "Day 1 – Day 2",
      format: [
        { label: "Duration", value: "Two days, 8 AM – 6 PM (no overnight)" },
        { label: "Brief", value: "Real industry problem statements, revealed Day 1" },
        { label: "Output", value: "A complete, working AI product + demo" },
        { label: "Judging", value: "Project showcase on Day 2" },
      ],
      eligibility: [
        "Open to all students and learners across Pakistan, colleges first",
        "Team size: to be confirmed",
        "CNIC or B-Form plus a student ID on the day",
        "Under-18s need guardian consent",
      ],
      rules: [
        "All building happens during the event; bring your laptop and chargers",
        "Open-source libraries, public APIs and AI tools are allowed and must be declared",
        "The product must run live in the demo",
        "Judges' decisions are final",
      ],
      rulesNote: "Summary only. The full rulebook will be published here before registrations close.",
      timeline: [
        { time: "Day 1 · Morning", title: "Opening ceremony", detail: "Problem statements revealed" },
        { time: "Day 1 · All day", title: "Build Karo begins", detail: "Mentor rounds through the day" },
        { time: "Day 2 · Morning", title: "Final build sprint" },
        { time: "Day 2 · Afternoon", title: "Project showcase & judging" },
        { time: "Day 2 · Evening", title: "Awards at GG Night" },
      ],
      judges: { label: "Judges & mentors announced soon", count: 4 },
      faqs: [
        { q: "Do we need to know AI already?", a: "You need to be able to build. Using existing models and APIs well is part of the challenge." },
        { q: "Can we start before the event?", a: "No. Problem statements are revealed on Day 1 and all building happens on site." },
        { q: "Do we stay overnight?", a: "No. Both days run 8 AM – 6 PM with no overnight stay." },
      ],
      formUrl: env(process.env.NEXT_PUBLIC_FORM_BUILD_KARO) || registrationForms["build-karo"],
    },
    {
      id: "logic-lagao",
      name: "Logic Lagao",
      type: "Competitive Programming",
      world: "netherite",
      worldName: "Netherite world",
      mark: "/brand/logic-lagao-mark.svg",
      tagline: "Speed. Accuracy. Depth. The clock does not wait.",
      summary: "A timed algorithmic contest under standard competition rules: speed, accuracy and problem-solving depth.",
      description: [
        "Logic Lagao is ProCUP's competitive programming contest. A timed problem set under standard competition rules, ranked on problems solved and time taken.",
        "Expect everything from warm-ups to problems that need real algorithmic depth. Fast fingers help; clear thinking wins.",
      ],
      teams: 65,
      prizePool: "160,000",
      prizes: [
        { place: "1st", amount: "85,000" },
        { place: "2nd", amount: "50,000" },
        { place: "3rd", amount: "25,000" },
      ],
      fee: "PKR 2,000 per team",
      feeConfirmed: false,
      teamSize: "TBC",
      day: "Day 2 · Sat 2 Jan",
      format: [
        { label: "Format", value: "Timed algorithmic contest" },
        { label: "Rules", value: "Standard competitive programming rules" },
        { label: "Ranking", value: "Problems solved, then time and penalties" },
        { label: "When", value: "Day 2 · Sat 2 Jan" },
      ],
      eligibility: [
        "Open to all students and learners across Pakistan, colleges first",
        "Team size: to be confirmed",
        "CNIC or B-Form plus a student ID on the day",
        "Under-18s need guardian consent",
      ],
      rules: [
        "Allowed languages will be listed in the rulebook",
        "Internet access limited to the contest judge",
        "No communication with other teams",
        "Judges' decisions are final",
      ],
      rulesNote: "Summary only. The full rulebook will be published here before registrations close.",
      timeline: [
        { time: "Day 2 · Morning", title: "Check-in & practice round" },
        { time: "Day 2 · Midday", title: "Logic Lagao contest", detail: "Timed problem set" },
        { time: "Day 2 · Afternoon", title: "Scoreboard freeze & results" },
        { time: "Day 2 · Evening", title: "Awards at GG Night" },
      ],
      judges: { label: "Problem setters & judges announced soon", count: 4 },
      faqs: [
        { q: "Which judge system will be used?", a: "Details will be in the rulebook. Expect a standard online judge with instant verdicts." },
        { q: "Can we bring printed notes?", a: "This will be confirmed in the rulebook before registrations close." },
        { q: "Is it individual or team?", a: "Teams. Team size is being finalised and will be announced here." },
      ],
      formUrl: env(process.env.NEXT_PUBLIC_FORM_LOGIC_LAGAO) || registrationForms["logic-lagao"],
    },
    {
      id: "finovate",
      name: "Finovate",
      type: "Fintech Module",
      world: "overworld",
      worldName: "Overworld",
      mark: "/brand/finovate-mark.svg",
      tagline: "Build the future of money, on a real brief.",
      summary:
        "Teams design and build a fintech solution (payments, saving, lending, financial inclusion) on a brief from a fintech or banking partner, judged by industry leaders.",
      description: [
        "Finovate is ProCUP's fintech module. Teams get a brief from a fintech or banking partner and design and build a solution: payments, saving, lending or financial inclusion.",
        "Your work is judged by industry leaders who build financial products for a living.",
      ],
      teams: 50,
      prizePool: "140,000",
      prizes: [
        { place: "1st", amount: "80,000" },
        { place: "2nd", amount: "40,000" },
        { place: "3rd", amount: "20,000" },
      ],
      fee: "PKR 2,200 per team",
      feeConfirmed: false,
      teamSize: "TBC",
      day: "Day 1 · Fri 1 Jan",
      format: [
        { label: "Brief", value: "From a fintech or banking partner" },
        { label: "Themes", value: "Payments, saving, lending, financial inclusion" },
        { label: "Output", value: "Designed and built fintech solution + pitch" },
        { label: "Judging", value: "Industry leaders" },
      ],
      eligibility: [
        "Open to all students and learners across Pakistan, colleges first",
        "Team size: to be confirmed",
        "CNIC or B-Form plus a student ID on the day",
        "Under-18s need guardian consent",
      ],
      rules: [
        "Solutions must address the partner brief",
        "Prototypes, mock data and sandboxes are allowed; real customer data is not",
        "Pitch time is strictly enforced",
        "Judges' decisions are final",
      ],
      rulesNote: "Summary only. The full rulebook will be published here before registrations close.",
      timeline: [
        { time: "Day 1 · Morning", title: "Opening ceremony & brief reveal" },
        { time: "Day 1 · All day", title: "Finovate challenge", detail: "Design, build and mentor rounds" },
        { time: "Day 1 · Afternoon", title: "Pitches to industry judges" },
        { time: "Day 2 · Evening", title: "Awards at GG Night" },
      ],
      judges: { label: "Industry judges announced soon", count: 4 },
      faqs: [
        { q: "Do I need a finance background?", a: "No. You need to understand the brief and build something people would use. Mentors help with the domain." },
        { q: "Will we get API access?", a: "Where the partner provides a sandbox, details will be shared with registered teams." },
        { q: "Is design judged too?", a: "Yes. Judges look at the problem, the product, the experience and the pitch." },
      ],
      formUrl: env(process.env.NEXT_PUBLIC_FORM_FINOVATE) || registrationForms.finovate,
    },
  ] satisfies Competition[],

  ggNight: {
    name: "GG Night",
    type: "Social Night",
    mark: "/brand/gg-night-mark.svg",
    summary: "Concert, closing ceremony and awards. Saturday 2 January, evening.",
    startISO: "2027-01-02T18:00:00+05:00",
    dateLabel: "Sat 2 Jan 2027 · Evening",
    passes: "Passes: details soon",
  },

  faqs: [
    { q: "Who can take part?", a: "All students and learners across Pakistan. Colleges come first, then university students and self-taught learners." },
    { q: "What do I need to bring?", a: "A CNIC or B-Form plus a student ID, your laptop and charger." },
    { q: "I'm under 18. Can I join?", a: "Yes, with guardian consent. Under-18s leave by 6 PM unless a guardian attends." },
    { q: "Is there an overnight stay?", a: "No. Both days run 8 AM – 6 PM." },
    { q: "When do registrations close?", a: "27 December 2026. Each competition page has its own registration form." },
    { q: "Can I enter more than one competition?", a: "This will be confirmed in the rulebooks. Watch each competition page for updates." },
    { q: "How big is the prize pool?", a: "UP TO PKR 500,000 across Build Karo, Logic Lagao and Finovate." },
  ] satisfies Faq[],

  team: [
    { name: "Ms. Aiman Fatima", role: "Faculty Advisor" },
    { name: "Areeba Kalwar", role: "President" },
    { name: "Maaz", role: "Associate President" },
    { name: "Wasam Haider", role: "Vice President" },
    { name: "Abdul Rafay Hakeem", role: "PR/GR & Sponsorships Lead" },
    { name: "Arham", role: "Marketing Lead" },
    { name: "Danish", role: "Event Management Lead" },
    { name: "Bisma", role: "Operations Lead" },
    { name: "Tooba", role: "Creatives Lead" },
  ] satisfies Person[],

  teknoFestTeam: [
    { name: "Name TBC", role: "Role TBC" },
    { name: "Name TBC", role: "Role TBC" },
    { name: "Name TBC", role: "Role TBC" },
    { name: "Name TBC", role: "Role TBC" },
  ] satisfies Person[],

  partners: {
    coPartners: [
      { name: "Tekno Fest", logo: "/logos/teknofest-logo.png", plate: false },
      { name: "Youth Intelligentsia", logo: "/logos/youth-intelligentsia-logo.png", plate: false },
    ],
    organisers: [
      { name: "MAJU CodeCraft", logo: "/logos/mcc-logo.png", plate: false },
      { name: "Mohammad Ali Jinnah University", logo: "/logos/maju-logo.png", plate: true },
    ],
    revealVideo: "/video/co-partner-reveal-pixel.mp4",
    /** Confirmed ProCUP 2027 sponsors only. Leave `logo` empty to show "Your logo here". */
    sponsorSlots: [
      { tier: "Title Sponsor", name: "", logo: "" },
      { tier: "Co-Title Sponsor", name: "", logo: "" },
      { tier: "Diamond", name: "", logo: "" },
      { tier: "Platinum", name: "", logo: "" },
      { tier: "Gold", name: "", logo: "" },
      { tier: "Outreach Partners", name: "", logo: "" },
      { tier: "Food Partners", name: "", logo: "" },
    ],
  },

  /** Brand Ambassador programme (/ambassadors). */
  ambassadors: {
    title: "Brand Ambassadors",
    lead: "Represent ProCUP 2027 at your college or university. Bring your campus into the cup.",
    intro:
      "ProCUP Brand Ambassadors are students who carry ProCUP to their own campus: telling classmates, sharing the worlds and helping teams sign up. Open to all students and learners across Pakistan, colleges first.",
    /** Optional: embed a Microsoft/Google form instead of the built-in application form. */
    formUrl: "",
    perks: [
      { title: "Your own ambassador code", text: "Teams who register with your code get 10% off their registration fee (one discount per team)." },
      { title: "Certificate of recognition", text: "An official ProCUP 2027 ambassador certificate from MAJU CodeCraft." },
      { title: "Shout-outs", text: "Featured on ProCUP and MAJU CodeCraft channels as your campus ambassador." },
      { title: "Inside access", text: "Work with the organising team, meet mentors and see how a 1,500+ person event comes together." },
    ],
    duties: [
      "Spread the word in your college or university: classes, societies, WhatsApp groups",
      "Share ProCUP posts and reels on your socials",
      "Help teams from your campus register for Build Karo, Logic Lagao and Finovate",
      "Be the point of contact between your campus and the ProCUP team",
    ],
    steps: [
      { title: "Apply", text: "Fill in the short form below." },
      { title: "Get your code", text: "We review applications and send your ambassador code and creatives." },
      { title: "Spread the word", text: "Share ProCUP and bring teams from your campus." },
      { title: "Level up", text: "Get your certificate and shout-out." },
    ],
    faqs: [
      { q: "Who can apply?", a: "Any student or learner in Pakistan. College students come first, then university students and self-taught learners." },
      { q: "What happens after I apply?", a: "The ProCUP team reviews applications and contacts you by email or WhatsApp with your code and creatives." },
      { q: "How does the code work?", a: "Teams enter your code in the registration form. Each team can use one discount (ambassador or society code)." },
      { q: "When do applications close?", a: `Apply as early as you can. Registrations for the competitions close on 27 December 2026.` },
    ],
  },

  sponsor: {
    why: [
      { title: "Reach builders", text: "Put your brand in front of ~500 builders and 1,500+ visitors across two days." },
      { title: "Recruit talent", text: "Meet and hire from top student talent at the recruitment desks." },
      { title: "Set a problem track", text: "Set a real problem track for Build Karo or Finovate and see working products." },
      { title: "Two days + GG Night", text: "Brand presence across both days and the GG Night closing." },
      { title: "Content reach", text: "Content reach through society and partner channels." },
    ],
    tiers: ["Title", "Co-Title", "Diamond", "Platinum", "Gold"],
    tracks: ["Problem Track Partner (Build Karo)", "Problem Track Partner (Finovate)", "Custom amount / package"],
    inKind: [
      "Print",
      "Food",
      "Beverage",
      "Tech/Cloud/AI credits",
      "Fintech sandbox",
      "Merchandise",
      "Media",
      "Digital/Social media",
      "Photography & Videography",
      "Outreach",
      "Hospitality & Gifting",
      "Transport",
      "Stationery & Certificates",
      "Prize/Vouchers",
      "Other",
    ],
  },

  contact: {
    email: "CodeCraft.Society@jinnah.edu",
    partnerships: {
      name: "Abdul Rafay Hakeem",
      role: "PR/GR & Sponsorships Lead",
      phone: "+92 349 0833806",
      tel: "+923490833806",
    },
    address: "Mohammad Ali Jinnah University, 22-E, Block 6, PECHS, Karachi",
    mapQuery: "Mohammad Ali Jinnah University Karachi",
  },

  socials: [
    { name: "Instagram", handle: "TBC", url: "" },
    { name: "LinkedIn", handle: "TBC", url: "" },
  ],
} as const;

export type Site = typeof site;

export const competitions = site.competitions as readonly Competition[];

export function getCompetition(id: CompetitionId): Competition {
  const c = competitions.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown competition ${id}`);
  return c;
}

/** Nav / sitemap entries. */
export const routes = [
  { href: "/", label: "Home", world: "obsidian" as WorldId },
  { href: "/build-karo", label: "Build Karo", world: "builder" as WorldId },
  { href: "/logic-lagao", label: "Logic Lagao", world: "netherite" as WorldId },
  { href: "/finovate", label: "Finovate", world: "overworld" as WorldId },
  { href: "/gg-night", label: "GG Night", world: "ggnight" as WorldId },
  { href: "/register", label: "Register", world: "obsidian" as WorldId },
  { href: "/ambassadors", label: "Brand Ambassadors", world: "obsidian" as WorldId },
  { href: "/about", label: "About", world: "obsidian" as WorldId },
  { href: "/sponsor", label: "Sponsor", world: "obsidian" as WorldId },
  { href: "/contact", label: "Contact", world: "obsidian" as WorldId },
];
