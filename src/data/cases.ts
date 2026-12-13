export interface CaseStudy {
  slug: string;
  num: string;
  title: string;
  kicker: string;
  summary: string;
  problem: string;
  steps: { t: string; d: string }[];
  flow: string[];
  stack: string[];
  outcome: string;
  live: string;
  image: string;
  imageAlt: string;
  repo?: string;
  accent: string;
}

export const PDF_HREF = "/work/Case-Studies_Faith_Adeboye.pdf";

export const cases: CaseStudy[] = [
  {
    slug: "simia",
    num: "01",
    title: "Simia, a live AI therapist",
    kicker: "AI product, real time",
    summary:
      "Simia is a production web app where a patient speaks to an avatar in real time. It streams the session, times the turns, gates access with OTP, and stores every reply for clinician review.",
    problem:
      "A clinic needed a patient to speak to an avatar in a natural pause, with no improvised clinical advice and every session ready for review.",
    steps: [
      { t: "One live session", d: "The app captures the mic, streams the avatar, and keeps the transcript in one React session." },
      { t: "Turn timing", d: "Whisper transcribes the patient, and voice activity detection times each turn so the avatar never talks over them." },
      { t: "A record for review", d: "Answers stay grounded in clinic PDFs, and every reply is stored in Supabase for review." },
    ],
    flow: ["Mic", "Whisper", "Clinic context", "Avatar", "Session record"],
    stack: ["React", "D-ID", "Whisper", "Supabase", "Twilio", "SendGrid"],
    outcome:
      "A patient holds a live voice conversation, and a clinician can open the session afterwards.",
    live: "https://simia-faith.surge.sh",
    image: "/cases/simia.jpg",
    imageAlt: "Simia live session with the avatar, the patient transcript, and a flagged moment.",
    accent: "var(--color-accent)",
  },
  {
    slug: "carsolve",
    num: "02",
    title: "CarSolve, a broken lead feed fixed",
    kicker: "Lead pipeline repair",
    summary:
      "CarSolve turns raw ADF XML from a vehicle auction site into structured leads in Airtable, Gmail, and Slack. One parsing pass keeps every field.",
    problem:
      "A vehicle auction sent raw ADF XML. The team needed clean leads in the tools they already used, with no field lost.",
    steps: [
      { t: "Parse once", d: "The parser maps every ADF field to one stable schema." },
      { t: "Validate and group", d: "It flags missing fields and groups duplicates by email." },
      { t: "Fan out", d: "The same record goes to Airtable, Gmail, and Slack." },
    ],
    flow: ["ADF feed", "Parse", "Validate", "Dedupe", "Airtable, Gmail, Slack"],
    stack: ["Cloudflare Workers", "TypeScript", "xml2js", "Make.com", "Airtable"],
    outcome:
      "One parsing pass turns the feed into structured leads in three destinations.",
    live: "https://carsolve-faith.surge.sh",
    image: "/cases/carsolve.jpg",
    imageAlt: "CarSolve console with the parsed ADF feed, field coverage, and delivery lanes.",
    accent: "var(--color-brand)",
  },
  {
    slug: "prescore",
    num: "03",
    title: "Pre-market scoring, public code",
    kicker: "Python, scheduled",
    summary:
      "A scheduled Python pipeline ingests, scores, backtests, stores, and alerts before the market opens. Six test modules guard the scoring path, and Docker and Railway carry the run.",
    problem:
      "Scoring had to finish before the open, and doing it by hand at that hour was not a plan.",
    steps: [
      { t: "Ingest", d: "The job pulls the day's inputs and scores every candidate on a schedule." },
      { t: "Backtest", d: "It tests the scoring path against stored history before publishing." },
      { t: "Store and alert", d: "The run persists and sends only the names above threshold." },
    ],
    flow: ["Ingest", "Score", "Backtest", "Store", "Alert"],
    stack: ["Python", "FastAPI", "pandas", "Docker", "Railway", "pytest"],
    outcome:
      "The pipeline runs before the open without a person pushing it, and six test modules guard the score.",
    live: "https://prescore-faith.surge.sh",
    image: "/cases/prescore.jpg",
    imageAlt: "Pre-market console with pipeline stages, ranked candidates, and recent runs.",
    accent: "var(--color-accent)",
  },
  {
    slug: "lendloop",
    num: "04",
    title: "LendLoop, a lending board with a real backend",
    kicker: "Full stack, live backend",
    summary:
      "LendLoop is a neighborhood tool board with real accounts and a real database. A neighbor lists a tool, requests it for a date range, and the owner approves. Signed webhooks carry the email and the overdue reminder.",
    problem:
      "The brief asked for tools and requests. A real board also needs accounts, permissions, date checks, notifications, and a record of every change.",
    steps: [
      { t: "Model the state", d: "Users, tools, requests, and loans live in Convex, and the server checks the actor." },
      { t: "Gate the actions", d: "Clerk handles sign-in, the rules block self-requests and overlapping dates, and the owner approves." },
      { t: "Carry the events", d: "Signed webhooks go to n8n, and overdue reminders write back idempotently." },
    ],
    flow: ["Request", "Approve", "Pickup", "Return", "Webhook"],
    stack: ["Next.js", "React", "TypeScript", "Convex", "Clerk", "n8n"],
    outcome:
      "The board runs on real accounts and a real database, and its reminders survive a refresh.",
    live: "https://lendloop-faith-app.surge.sh",
    image: "/cases/lendloop.jpg",
    imageAlt: "LendLoop admin console with active tools, open requests, and the audit log.",
    accent: "var(--color-brand)",
  },
];
