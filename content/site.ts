/**
 * ProCUP 2027 — ALL site content lives here.
 *
 * Edit this file to change text, dates, prizes, people, partners or form links.
 * Pages and components only read from it. Rules from CLAUDE.md §1 apply to
 * everything you type here (no internal money figures, no "inter-university",
 * final competition names only, exact email capitalisation, etc.).
 */

export type WorldId = "obsidian" | "builder" | "netherite";

export type CompetitionId = "build-karo" | "logic-lagao";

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

/** A worked example question shown on a competition page. */
export interface ExampleProblem {
  title: string;
  /** Where the problem comes from, e.g. a public judge. */
  source?: string;
  statement: string[];
  /** Numbered conditions or rules inside the statement. */
  conditions?: string[];
  input: string;
  output: string;
  samples?: { input?: string; output: string }[];
  note?: string;
  /** Optional dataset (shown as a table, downloadable as CSV from /public). */
  dataset?: { file: string; columns: string[]; rows: string[][] };
  solutions: { lang: string; code: string }[];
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
  /** Fee per team (display text). Shown with a "to confirm" tag while `feeConfirmed` is false. */
  fee: string;
  /** Fee per team in PKR: `early` until the early-bird deadline, `normal` after. Pricing rules: lib/registration.ts feeFor(). */
  fees: { early: number; normal: number };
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
  /** What teams build / solve, shown as cards under "What is …". */
  brief?: { title: string; lead: string; items: { title: string; text: string }[] };
  example?: ExampleProblem;
}

const env = (v: string | undefined) => (v ?? "").trim();

/**
 * Registration payment details (participant fees only). Shown on the registration form.
 * Teams outside MAJU pay by bank transfer; MAJU teams pay a challan at the Student Facilitation Centre (SFC).
 */
export const payment = {
  bank: {
    bankName: "Dubai Islamic Bank",
    accountTitle: "Muhammad Ali Jinnah University",
    iban: "PK77 DUIB 0000 0003 7261 1002",
    accountNumber: "0372611002",
  },
  /** MAJU teams: where to get and pay the fee challan. */
  majuChallan: { office: "Student Facilitation Centre (SFC)", short: "SFC" },
  /** Early-bird prices apply until the end of this day (PKT); normal prices after. */
  earlyBirdEndsISO: "2026-12-27T23:59:59+05:00",
  earlyBirdEndsLabel: "27 December",
  /** PKR off normal prices with a brand ambassador or society code, after early bird only. Ambassador codes still count toward the ambassador during early bird. */
  codeDiscount: 500,
};

export const site = {
  name: "ProCUP 2027",
  shortName: "ProCUP",
  tagline: "Code · Under · Pressure",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://procup2027.vercel.app").replace(/\/$/, ""),
  description:
    "ProCUP 2027 is a two-day tech competition at MAJU Campus, Karachi: an AI hackathon and a competitive programming contest. Open to all students and learners across Pakistan, colleges first. UP TO PKR 500,000 in prizes.",
  creditLine: "MAJU CodeCraft × Tekno Fest present ProCUP 2027",
  email: "CodeCraft.Society@jinnah.edu",

  event: {
    startISO: "2027-01-08T09:00:00+05:00", // countdown target (PKT)
    endISO: "2027-01-09T18:00:00+05:00",
    datesLabel: "Fri 8 – Sat 9 January 2027",
    datesShort: "8–9 JAN 2027",
    hours: "8 AM – 6 PM each day · no overnight stay",
    venue: "MAJU Campus, Karachi",
    venueFull: "Mohammad Ali Jinnah University (MAJU), Karachi",
    prizePool: "500,000",
    scale: [
      { value: "135", label: "teams (up to)" },
      { value: "~500", label: "participants" },
      { value: "2,000+", label: "footfall" },
    ],
    /** Registration closes at the end of this day (PKT). */
    registrationClosesISO: "2027-01-07T23:59:59+05:00",
    registrationClosesLabel: "7 January 2027",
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
    { date: "27 Dec 2026", title: "Early bird ends", detail: "Early-bird prices until 27 December" },
    { date: "7 Jan 2027", title: "Registrations close", detail: "All competitions" },
    { date: "8–9 Jan 2027", title: "ProCUP 2027", detail: "MAJU Campus, Karachi" },
  ],

  schedule: [
    {
      day: "Day 1",
      date: "Fri 8 Jan",
      title: "Opening, build & contest",
      items: [
        "Opening ceremony",
        "Problem statements revealed",
        "Build Karo begins",
        "Logic Lagao contest",
        "Mentor rounds",
        "Recruitment desks",
        "Food & vendor zone",
      ],
    },
    {
      day: "Day 2",
      date: "Sat 9 Jan",
      title: "Showcase & awards",
      items: [
        "Build Karo project showcase",
        "Judging",
        "Closing ceremony & awards",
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
        "Build an AI-powered product that uses agentic workflows to solve real-world business problems.",
        "Build Karo is ProCUP's AI hackathon. On Day 1 you get a real problem statement from industry. By the end of Day 2 you demo a complete, working AI product to the judges.",
        "Sponsors can set their own problem track, so the problems are real and the people judging them care about the answer.",
      ],
      teams: 70,
      prizePool: "200,000",
      prizes: [
        { place: "1st", amount: "110,000" },
        { place: "2nd", amount: "60,000" },
        { place: "3rd", amount: "30,000" },
      ],
      fee: "PKR 3,000 per team early bird (till 27 Dec) · PKR 3,500 after",
      fees: { early: 3000, normal: 3500 },
      feeConfirmed: true,
      teamSize: "2–3 members",
      day: "Day 1 – Day 2",
      format: [
        { label: "Duration", value: "Two days, 8 AM – 6 PM (no overnight)" },
        { label: "Brief", value: "Real industry problem statements, revealed Day 1" },
        { label: "Output", value: "A complete, working AI product + demo" },
        { label: "Judging", value: "Project showcase on Day 2" },
      ],
      eligibility: [
        "Open to all students and learners across Pakistan, colleges first",
        "Teams of 2–3 members",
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
        { time: "Day 2 · Evening", title: "Closing ceremony & awards" },
      ],
      judges: { label: "Judges & mentors announced soon", count: 4 },
      faqs: [
        { q: "Do we need to know AI already?", a: "You need to be able to build. Using existing models and APIs well is part of the challenge." },
        { q: "Can we start before the event?", a: "No. Problem statements are revealed on Day 1 and all building happens on site." },
        { q: "Do we stay overnight?", a: "No. Both days run 8 AM – 6 PM with no overnight stay." },
      ],
      brief: {
        title: "What you could build",
        lead: "Build an AI-powered product that uses agentic workflows to solve real-world business problems. Your solution could be:",
        items: [
          {
            title: "AI-Powered Web Applications",
            text: "Platforms where AI agents handle multi-step tasks such as processing customer requests, retrieving information, and coordinating business operations.",
          },
          {
            title: "Business Management Systems",
            text: "Intelligent systems where agents monitor inventory, analyse business activity, identify issues, and initiate appropriate actions.",
          },
          {
            title: "AI Agents & Assistants",
            text: "Autonomous or human-supervised agents that understand objectives, plan tasks, use tools, and execute multi-step workflows.",
          },
          {
            title: "Workflow Automation Tools",
            text: "Agent-driven systems that process invoices, schedule appointments, manage applications, and coordinate repetitive business operations.",
          },
          {
            title: "Data-Driven Applications",
            text: "Intelligent applications where agents analyse datasets, identify patterns, generate recommendations, and trigger relevant business actions.",
          },
          {
            title: "Custom Business Solutions",
            text: "Any web, mobile, desktop, or software product that combines AI agents, tools, APIs, databases, and automation to solve a genuine business problem.",
          },
        ],
      },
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
        "Put your problem-solving skills to the test. Tackle algorithmic challenges, write efficient code, and solve problems under time constraints. Think logically, optimise your solutions, and compete against other programmers.",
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
      fee: "PKR 2,500 per team early bird (till 27 Dec) · PKR 3,000 after",
      fees: { early: 2500, normal: 3000 },
      feeConfirmed: true,
      teamSize: "2–3 members",
      day: "Day 1 · Fri 8 Jan",
      format: [
        { label: "Format", value: "Timed algorithmic contest" },
        { label: "Rules", value: "Standard competitive programming rules" },
        { label: "Ranking", value: "Problems solved, then time and penalties" },
        { label: "When", value: "Day 1 · Fri 8 Jan" },
      ],
      eligibility: [
        "Open to all students and learners across Pakistan, colleges first",
        "Teams of 2–3 members",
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
        { time: "Day 1 · Morning", title: "Check-in & practice round" },
        { time: "Day 1 · Midday", title: "Logic Lagao contest", detail: "Timed problem set" },
        { time: "Day 1 · Afternoon", title: "Scoreboard freeze & results" },
        { time: "Day 2 · Evening", title: "Closing ceremony & awards" },
      ],
      judges: { label: "Problem setters & judges announced soon", count: 4 },
      faqs: [
        { q: "Which judge system will be used?", a: "Details will be in the rulebook. Expect a standard online judge with instant verdicts." },
        { q: "Can we bring printed notes?", a: "This will be confirmed in the rulebook before registrations close." },
        { q: "Is it individual or team?", a: "Teams of 2–3 members." },
      ],
      example: {
        title: "Watermelon",
        source: "Codeforces 4A",
        statement: [
          "One hot summer day Pete and his friend Billy decided to buy a watermelon. They chose the biggest and the ripest one, in their opinion. After that the watermelon was weighed, and the scales showed w kilos. They rushed home, dying of thirst, and decided to divide the berry, however they faced a hard problem.",
          "Pete and Billy are great fans of even numbers, that's why they want to divide the watermelon in such a way that each of the two parts weighs even number of kilos, at the same time it is not obligatory that the parts are equal. The boys are extremely tired and want to start their meal as soon as possible, that's why you should help them and find out, if they can divide the watermelon in the way they want. For sure, each of them should get a part of positive weight.",
        ],
        input: "The first (and the only) input line contains integer number w (1 ≤ w ≤ 100) — the weight of the watermelon bought by the boys.",
        output: "Print YES, if the boys can divide the watermelon into two parts, each of them weighing even number of kilos; and NO in the opposite case.",
        samples: [{ input: "8", output: "YES" }],
        note: "For example, the boys can divide the watermelon into two parts of 2 and 6 kilos respectively (another variant — two parts of 4 and 4 kilos).",
        solutions: [
          {
            lang: "C++",
            code: `#include <iostream>
using namespace std;

int main() {
    int w;
    cin >> w;

    if (w > 2 && w % 2 == 0)
        cout << "YES";
    else
        cout << "NO";

    return 0;
}`,
          },
          {
            lang: "Java",
            code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int w = sc.nextInt();

        if (w > 2 && w % 2 == 0)
            System.out.println("YES");
        else
            System.out.println("NO");
    }
}`,
          },
          {
            lang: "Python",
            code: `w = int(input())

if w > 2 and w % 2 == 0:
    print("YES")
else:
    print("NO")`,
          },
        ],
      },
    },
  ] satisfies Competition[],

  faqs: [
    { q: "Who can take part?", a: "All students and learners across Pakistan. Colleges come first, then university students and self-taught learners." },
    { q: "What do I need to bring?", a: "A CNIC or B-Form plus a student ID, your laptop and charger." },
    { q: "I'm under 18. Can I join?", a: "Yes, with guardian consent. Under-18s leave by 6 PM unless a guardian attends." },
    { q: "Is there an overnight stay?", a: "No. Both days run 8 AM – 6 PM." },
    { q: "When do registrations close?", a: "7 January 2027. Early-bird prices run until 27 December. Each competition page has its own registration form." },
    { q: "Can I enter more than one competition?", a: "This will be confirmed in the rulebooks. Watch each competition page for updates." },
    { q: "How big is the prize pool?", a: "UP TO PKR 500,000 across Build Karo and Logic Lagao." },
  ] satisfies Faq[],

  team: [
    { name: "Ms. Aiman Fatima", role: "Faculty Advisor", photo: "aiman-fatima.jpg" },
    { name: "Wassam Haider", role: "Convener & Chairperson · Founding Member", photo: "wassam-haider.jpg" },
    { name: "Areeba Kalwar", role: "Director General", photo: "areeba-kalwar.jpg" },
    { name: "Abdul Rafay Hakeem", role: "Co-Director General, Lead Sponsorships & Partnerships", photo: "abdul-rafay-hakeem.jpg" },
    { name: "Lucky Kumar", role: "Secretary General", photo: "lucky-kumar.jpg" },
    { name: "Maaz Mashhood", role: "Head of Competitions · Founding Member", photo: "maaz-mashhood.jpg" },
    { name: "Arham Rashid", role: "Head of Awareness · Founding Member", photo: "arham-rashid.jpg" },
    { name: "Bisma Shaikh", role: "Head of Operations & Logistics", photo: "bisma-shaikh.jpg" },
    { name: "Ali Danish", role: "Head of Event Management & Security", photo: "ali-danish.jpg" },
    { name: "Syeda Toobah Haider Zaidi", role: "Head of Creatives & Design", photo: "syeda-toobah-haider-zaidi.jpg" },
    { name: "Waleed", role: "Head of Vendors & Guest Relations", photo: "waleed.jpg" },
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
    /** Registrations (across both competitions) an ambassador needs for the shield. Keep in sync with lib/ambassadors.ts. */
    target: 15,
    perks: [
      {
        title: "Your own ambassador code",
        text: "You get your unique code as soon as you apply. Registrations only count toward your total when the team enters your code when signing up.",
      },
      {
        title: "Shield & stage recognition",
        text: "Hit the target of 15 registrations (across any competition) and you're eligible for a shield, presented to you on stage at the closing ceremony.",
      },
      { title: "Top ambassador cash prize", text: "The #1 ambassador with the most registrations gets a cash prize as a token of appreciation at the closing ceremony." },
      { title: "Event access", text: "Every ambassador is welcome to be part of the event, whatever their total." },
      { title: "Certificate of recognition", text: "An official ProCUP 2027 ambassador certificate from MAJU CodeCraft." },
      { title: "Shout-outs", text: "Featured on ProCUP and MAJU CodeCraft channels as your campus ambassador." },
    ],
    duties: [
      "Spread the word in your college or university: classes, societies, WhatsApp groups",
      "Share ProCUP posts and reels on your socials",
      "Help teams from your campus register for Build Karo and Logic Lagao, with your code",
      "Be the point of contact between your campus and the ProCUP team",
    ],
    steps: [
      { title: "Apply", text: "Fill in the short form below." },
      { title: "Get your code", text: "Your ambassador code appears on screen straight away, and we email it to you." },
      { title: "Bring 15 teams", text: "Teams enter your code when they register. Every registration counts, in any competition." },
      { title: "Climb the ranks", text: "Watch the rankings below. 15 registrations earns a shield; the #1 ambassador wins a cash prize." },
    ],
    faqs: [
      { q: "Who can apply?", a: "Any student or learner in Pakistan. College students come first, then university students and self-taught learners." },
      { q: "What happens after I apply?", a: "Your ambassador code appears on screen and is emailed to you. The ProCUP team will also reach out by email or WhatsApp with creatives." },
      {
        q: "How does the code work?",
        a: "Teams enter your code in the registration form. Every registration with your code counts toward your total, in any competition. Until early bird ends on 27 December teams pay the early-bird price; from 28 December your code takes PKR 500 off each team's registration (one discount per team).",
      },
      { q: "What counts as a registration?", a: "Any team that registers with your code. Teams rejected during payment verification don't count." },
      { q: "When do applications close?", a: `Apply as early as you can. Registrations for the competitions close on 7 January 2027.` },
    ],
  },

  sponsor: {
    why: [
      { title: "Reach builders", text: "Put your brand in front of ~500 builders and 2,000+ visitors across two days." },
      { title: "Recruit talent", text: "Meet and hire from top student talent at the recruitment desks." },
      { title: "Set a problem track", text: "Set a real problem track for Build Karo and see working products." },
      { title: "Two full days", text: "Brand presence across both days, including the closing ceremony and awards." },
      { title: "Content reach", text: "Content reach through society and partner channels." },
    ],
    tiers: ["Title", "Co-Title", "Diamond", "Platinum", "Gold"],
    tracks: ["Problem Track Partner (Build Karo)", "Custom amount / package"],
    inKind: [
      "Print",
      "Food",
      "Beverage",
      "Tech/Cloud/AI credits",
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
      role: "Co-Director General, Lead Sponsorships & Partnerships",
      phone: "+92 349 0833806",
      tel: "+923490833806",
    },
    address: "Mohammad Ali Jinnah University, 22-E, Block 6, PECHS, Karachi",
    mapQuery: "Mohammad Ali Jinnah University Karachi",
  },

  socials: [
    { name: "Instagram", handle: "@majucodecraft", url: "https://www.instagram.com/majucodecraft/" as string },
    { name: "LinkedIn", handle: "MAJU CodeCraft", url: "https://www.linkedin.com/company/maju-codecraft/" as string },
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
  { href: "/register", label: "Register", world: "obsidian" as WorldId },
  { href: "/ambassadors", label: "Brand Ambassadors", world: "obsidian" as WorldId },
  { href: "/about", label: "About", world: "obsidian" as WorldId },
  { href: "/sponsor", label: "Sponsor", world: "obsidian" as WorldId },
  { href: "/contact", label: "Contact", world: "obsidian" as WorldId },
];
