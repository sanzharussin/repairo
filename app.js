const app = document.querySelector("#app");

const STORAGE_KEY = "repairo-demo-v1";

const defaultState = {
  answers: {},
  primaryPain: "save-money",
  score: 42,
  selectedPlan: "annual",
  subscribed: false,
  completedLessons: [],
  quizPassed: [],
  practicedLessons: [],
  verifiedLessons: [],
  activeModule: "plumbing",
  fixCase: null,
  fixDraft: "",
  aiChats: {},
  maintenanceDone: [],
};

let state = loadState();
let pendingPhoto = null;

function loadState() {
  try {
    return { ...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function updateState(patch) {
  state = { ...state, ...patch };
  saveState();
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character]);
}

function icon(name, className = "") {
  const paths = {
    spark: '<path d="M12 3l1.5 4.3L18 9l-4.5 1.7L12 15l-1.5-4.3L6 9l4.5-1.7L12 3Z"/><path d="M5 15l.8 2.2L8 18l-2.2.8L5 21l-.8-2.2L2 18l2.2-.8L5 15Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    shield: '<path d="M12 3 5 6v5c0 4.6 3 8.3 7 10 4-1.7 7-5.4 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-5"/>',
    play: '<path d="m9 7 8 5-8 5V7Z"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/>',
    learn: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 1 20 22V5.5Z"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5-5L12 3.6 9.6 6 7.3 3.7a4 4 0 0 0 5 5l-8.8 8.8a2.1 2.1 0 0 0 3 3l8.8-8.8a4 4 0 0 0 5-5L18 9l-3.3-2.7Z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    droplet: '<path d="M12 2S5 9 5 14a7 7 0 0 0 14 0c0-5-7-12-7-12Z"/>',
    paint: '<path d="M14 3H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z"/><path d="M16 7h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-6v3M12 16v5"/>',
    camera: '<path d="M3 7h4l2-3h6l2 3h4v13H3V7Z"/><circle cx="12" cy="13" r="4"/>',
    alert: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5M12 18h.01"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    tools: '<path d="m14 7 3-3 3 3-3 3M17 7 9 15M6 13l5 5-3 3-5-5 3-3Z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    dollar: '<circle cx="12" cy="12" r="9"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8M12 6v12"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    message: '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z"/>',
    external: '<path d="M14 3h7v7M10 14 21 3M21 14v6H4V3h6"/>',
    refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 9A7 7 0 0 1 18 6l2 2M18 15a7 7 0 0 1-12 3l-2-2"/>',
  };

  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.spark}</svg>`;
}

// Funnel: every answer must change something the user can see (plan, lesson,
// savings estimate, copy). Sourced figures come from Repairo-Market-Research.pdf.
const SOURCES = {
  handyman: "Angi cost guide",
  misjudge: "Thumbtack 2026 State of American Homes",
  wish: "American Home Shield survey of 993 homeowners",
};

const TASKS = {
  faucet: { title: "Leaky faucet", lesson: "leaky-faucet", e: "🚰" },
  drain: { title: "Slow or clogged drain", lesson: "unclog-sink", e: "🌀" },
  toilet: { title: "Running toilet", lesson: "running-toilet", e: "🚽" },
  wall: { title: "Hole or dent in a wall", lesson: "repair-drywall", e: "🧱" },
  paint: { title: "Painting or touch-ups", lesson: "paint-room", e: "🎨" },
  caulk: { title: "Bathroom caulk", lesson: "caulk-bathtub", e: "🛁" },
  mount: { title: "Mount a TV or shelf", lesson: null, e: "📺" },
};

const SPEND = {
  under200: { title: "Under $200", mid: 150 },
  "200to500": { title: "$200–500", mid: 350 },
  "500to1500": { title: "$500–1.5k", mid: 1000 },
  over1500: { title: "$1.5k+", mid: 2000 },
  notsure: { title: "Not sure", mid: 410 },
};

const GAME = [
  {
    id: "g1",
    text: "Your bathroom faucet drips when it’s closed. The shutoff valves under the sink turn easily.",
    answer: "green",
    why: "Low risk: the water can be shut off and the fix stays inside the fixture. A guided 5-minute lesson covers it.",
  },
  {
    id: "g2",
    text: "There’s a faint rotten-egg smell near the stove.",
    answer: "red",
    why: "Possible gas leak. Don’t switch anything on or off. Leave and call the gas utility or 911 from outside.",
  },
  {
    id: "g3",
    text: "A hairline wall crack you patched last year is back — and a little wider.",
    answer: "amber",
    why: "A crack that returns and widens can signal movement. Get it assessed before patching it again.",
  },
];

const GAME_CHOICES = [
  { value: "green", label: "I can fix it", e: "🟢", tint: "var(--color-success-soft)" },
  { value: "amber", label: "Check first", e: "🟡", tint: "var(--color-warning-soft)" },
  { value: "red", label: "Call a pro now", e: "🔴", tint: "var(--color-danger-soft)" },
];

const TINTS = ["var(--color-accent-soft)", "var(--color-success-soft)", "var(--color-warning-soft)", "var(--color-neutral-soft)"];

const funnelSteps = [
  {
    id: "age",
    type: "single",
    hero: true,
    layout: "g3",
    title: "How old are you?",
    description: "Take the 2-minute quiz. Get your Home Skills Score and a personal repair plan.",
    options: [
      { value: "18-24", title: "18–24" },
      { value: "25-34", title: "25–34" },
      { value: "35-44", title: "35–44" },
      { value: "45-54", title: "45–54" },
      { value: "55+", title: "55+" },
    ],
  },
  {
    id: "gender",
    type: "single",
    layout: "list",
    title: "How do you identify?",
    description: "Used only to personalize how your plan looks. Guidance and safety rules are identical for everyone.",
    options: [
      { value: "male", title: "Male", e: "🙋‍♂️" },
      { value: "female", title: "Female", e: "🙋‍♀️" },
      { value: "na", title: "Prefer not to say", e: "🙂" },
    ],
  },
  {
    id: "home",
    type: "single",
    layout: "g2",
    title: "What’s your home situation?",
    description: "Your plan only includes tasks that make sense where you live.",
    options: [
      { value: "house", title: "I own a house", e: "🏡" },
      { value: "condo", title: "I own a condo or townhouse", e: "🏢" },
      { value: "rent", title: "I rent", e: "🔑" },
      { value: "buying", title: "I’m about to buy", e: "📝" },
    ],
    feedback: {
      house: "Your plan covers the full house: plumbing, walls and seasonal upkeep.",
      condo: "Your plan focuses on what’s inside your unit — the building’s systems stay with the HOA.",
      rent: "Your plan sticks to renter-safe tasks and flags what is your landlord’s job.",
      buying: "Good timing. Your plan adds what to learn in your first year as an owner.",
    },
  },
  {
    id: "homeAge",
    type: "single",
    layout: "g2",
    title: "How old is your home?",
    description: "Older homes need different upkeep. This shapes your maintenance checklist.",
    options: [
      { value: "new", title: "Less than 10 years", e: "🌱" },
      { value: "mid", title: "10–30 years", e: "🏠" },
      { value: "old", title: "30–50 years", e: "🕰️" },
      { value: "vintage", title: "50+ years", e: "🏛️" },
      { value: "unknown", title: "I’m not sure", e: "🤷" },
    ],
    feedback: {
      new: "Newer homes still wear in. Your checklist focuses on prevention habits.",
      mid: "Seals, caulk and fixtures start wearing out at this age. They’re on your checklist.",
      old: "Your checklist adds shutoff valves, caulk and drains — common wear points in older homes.",
      vintage: "Your checklist adds extra stop signs: older homes can hide outdated wiring or lead paint.",
      unknown: "No problem. Your checklist starts with the basics that apply to every home.",
    },
  },
  {
    id: "primaryPain",
    type: "single",
    layout: "list",
    title: "What would make Repairo most valuable to you?",
    description: "Pick the main one. Your results are framed around it.",
    options: [
      { value: "save-money", title: "Spend less on simple repairs", e: "💵" },
      { value: "save-time", title: "Stop wasting time searching", e: "⏱️" },
      { value: "confidence", title: "Feel capable in my own home", e: "💪" },
      { value: "maintenance", title: "Prevent expensive problems", e: "🛡️" },
      { value: "earn", title: "Maybe earn on the side someday", e: "✨" },
    ],
    feedback: {
      "save-money": "We’ll show what your answers could be worth in money kept, not just skills learned.",
      "save-time": "We’ll match each problem to one vetted lesson — no comparing ten videos.",
      confidence: `You’re not alone: 92% of homeowners wish they knew how to repair more. (${SOURCES.wish})`,
      maintenance: "Your plan adds a monthly 10-minute check so small issues get caught early.",
      earn: "We start with your own home. Verified skills could later open simple paid gigs — never licensed work.",
    },
  },
  { id: "method", type: "method" },
  {
    id: "paidFor",
    type: "multi",
    title: "What have you paid someone to fix in the last year?",
    description: "Select all that apply — these become the first lessons in your plan.",
    options: [
      ...Object.entries(TASKS).map(([value, task]) => ({ value, title: task.title, e: task.e })),
      { value: "none", title: "None of these", e: "🙅" },
    ],
  },
  {
    id: "spend",
    type: "single",
    layout: "chips",
    title: "About how much did small repairs cost you last year?",
    description: "Labor plus parts. Roughly is fine.",
    options: Object.entries(SPEND).map(([value, item]) => ({ value, title: item.title })),
    feedback: () => `A single handyman visit averages $410 in the US (${SOURCES.handyman}). Your savings estimate is in your results.`,
  },
  {
    id: "barrier",
    type: "single",
    layout: "g2",
    title: "What usually stops you from fixing it yourself?",
    description: "Choose the biggest one.",
    options: [
      { value: "safety", title: "I don’t know if it’s safe", e: "😬" },
      { value: "instructions", title: "Every video says something different", e: "📺" },
      { value: "tools", title: "I don’t know which tools I need", e: "🧰" },
      { value: "time", title: "Finding the answer takes too long", e: "⏳" },
    ],
    feedback: {
      safety: `Every task starts with a Green / Amber / Red safety check that tells you when to stop. More than half of homeowners admit misjudging how serious a repair is. (${SOURCES.misjudge})`,
      instructions: "One vetted video lesson per task, with checkpoints — so you don’t have to pick between conflicting tutorials.",
      tools: "Every lesson lists the exact tools first, so you only buy what the job needs.",
      time: "Fix Now takes your description and photo and points you to the right lesson — or to a pro.",
    },
  },
  { id: "trust", type: "trust" },
  {
    id: "confidence",
    type: "single",
    layout: "cards",
    title: "How confident are you with basic home repairs?",
    description: "No judgment — this sets how much guidance you get.",
    options: [
      { value: "none", title: "I usually call someone", sub: "Even for small issues", points: 4 },
      { value: "low", title: "I can follow a tutorial", sub: "Not always sure it’s safe", points: 10 },
      { value: "medium", title: "I’ve done a few repairs", sub: "Still need guidance", points: 17 },
      { value: "high", title: "I handle common tasks", sub: "I want more structure", points: 24 },
    ],
  },
  {
    id: "tools",
    type: "single",
    layout: "g2",
    title: "What tools do you have at home?",
    description: "Your first tasks will match what you already own.",
    options: [
      { value: "none", title: "Almost nothing", e: "🫥", points: 3 },
      { value: "starter", title: "A basic household kit", e: "🪛", points: 9 },
      { value: "drill", title: "Basic kit plus a drill", e: "🔩", points: 15 },
      { value: "equipped", title: "A well-equipped toolbox", e: "🧰", points: 21 },
    ],
  },
  {
    id: "skills",
    type: "dual",
    title: "How familiar are you with these areas?",
    description: "This sets where your plan starts.",
    rows: [
      { id: "plumbing", label: "🚰 Plumbing", hint: "Faucets, drains, toilets, shutoffs" },
      { id: "walls", label: "🧱 Walls & painting", hint: "Patching, caulk, paint" },
    ],
    levels: [
      { value: "none", title: "New", points: 2 },
      { value: "watched", title: "Watched videos", points: 7 },
      { value: "simple", title: "Done a little", points: 13 },
      { value: "confident", title: "Comfortable", points: 20 },
    ],
  },
  {
    id: "pace",
    type: "single",
    layout: "cards",
    title: "How much time can you give it each week?",
    description: "We’ll pace your plan and set your target date.",
    options: [
      { value: "15", title: "15 minutes", sub: "One short lesson", weeks: 8 },
      { value: "30", title: "30 minutes", sub: "A lesson and a fix", weeks: 6 },
      { value: "60", title: "An hour", sub: "A small project", weeks: 4 },
      { value: "project", title: "When it breaks", sub: "Learn as problems appear", weeks: 8 },
    ],
  },
  {
    id: "game",
    type: "game",
    title: "Quick check: fix it or call a pro?",
    description: "Three real situations. This is exactly the call Repairo helps you make.",
  },
  {
    id: "shutoff",
    type: "single",
    layout: "list",
    title: "Do you know where your home’s main water shutoff is?",
    description: "It’s the first thing to reach in any leak.",
    options: [
      { value: "yes", title: "Yes, and I’ve used it", e: "✅" },
      { value: "roughly", title: "Roughly, never used it", e: "🚰" },
      { value: "no", title: "No idea", e: "❓" },
    ],
    feedback: {
      yes: "Great — that’s the most important thing to know in a leak. Your plan skips this basic.",
      roughly: "Your plan starts with “Find and test your main shutoff” (4 min). It’s free for everyone — safety is never behind a paywall.",
      no: "Your plan starts with “Find and test your main shutoff” (4 min). It’s free for everyone — safety is never behind a paywall.",
    },
  },
  { id: "review", type: "review" },
  { id: "loader", type: "loader" },
  { id: "contact", type: "contact" },
];

const FIRST_TASK_ORDER = ["faucet", "toilet", "drain", "wall", "caulk", "paint"];

function answerOf(id) {
  return state.answers[id];
}

function stepIndex(id) {
  return funnelSteps.findIndex((step) => step.id === id);
}

function optionPoints(stepId, value) {
  const step = funnelSteps.find((item) => item.id === stepId);
  return step?.options?.find((option) => option.value === value)?.points || 0;
}

function calculateScore() {
  const skills = funnelSteps.find((step) => step.id === "skills");
  const levelPoints = (value) => skills.levels.find((level) => level.value === value)?.points || 0;
  const total = optionPoints("confidence", answerOf("confidence")) + optionPoints("tools", answerOf("tools")) + levelPoints(answerOf("plumbing")) + levelPoints(answerOf("walls"));
  const max = 24 + 21 + 20 + 20;
  return Math.max(18, Math.min(88, Math.round((total / max) * 100)));
}

function selectedTasks() {
  return (answerOf("paidFor") || []).filter((value) => value !== "none");
}

function firstTaskKey() {
  if (state.firstTask && TASKS[state.firstTask]?.lesson) return state.firstTask;
  const picked = selectedTasks();
  return FIRST_TASK_ORDER.find((key) => picked.includes(key)) || "faucet";
}

function firstLesson() {
  return lessons.find((lesson) => lesson.id === TASKS[firstTaskKey()].lesson) || lessons[0];
}

function needsShutoffLesson() {
  return answerOf("shutoff") !== "yes";
}

function savingsEstimate() {
  const spend = SPEND[answerOf("spend")] || SPEND.notsure;
  const picked = selectedTasks();
  const covered = picked.filter((key) => TASKS[key].lesson);
  const ratio = picked.length ? covered.length / picked.length : 0.5;
  return {
    amount: Math.round((spend.mid * ratio) / 10) * 10,
    spendMid: spend.mid,
    covered: covered.length,
    picked: picked.length,
    assumed: !picked.length,
  };
}

function planTarget(score) {
  const weeks = funnelSteps.find((step) => step.id === "pace").options.find((option) => option.value === answerOf("pace"))?.weeks || 6;
  const target = Math.min(92, score + 28);
  const date = new Date(Date.now() + weeks * 7 * 86400000);
  return { target, weeks, label: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }) };
}

function skillType(score) {
  if (score < 35) return { name: "Careful Starter", copy: "You’re starting from the basics — the right place to build safe habits." };
  if (score < 60) return { name: "Cautious Fixer", copy: "You can follow a clear tutorial. What’s missing is knowing when a task is safe and done right." };
  return { name: "Capable Maintainer", copy: "You have real experience. Your plan adds structure, verification and prevention." };
}

function displayName() {
  return state.name?.trim() || "Jordan";
}

const DEMO_PROFILE = {
  name: "Jordan",
  email: "jordan@example.com",
  answers: {
    age: "25-34",
    gender: "na",
    home: "house",
    homeAge: "mid",
    primaryPain: "save-money",
    paidFor: ["faucet", "toilet", "wall", "mount"],
    spend: "500to1500",
    barrier: "safety",
    confidence: "low",
    tools: "starter",
    plumbing: "watched",
    walls: "simple",
    pace: "30",
    game: { g1: "green", g2: "red", g3: "green" },
    shutoff: "roughly",
  },
};

const monthlyChecks = [
  { id: "under-sinks", title: "Check under sinks for slow leaks", time: "3 min" },
  { id: "caulk", title: "Inspect bathroom caulk and grout", time: "4 min" },
  { id: "filters", title: "Review filters and water shutoffs", time: "5 min" },
];

const lessons = [
  {
    id: "leaky-faucet",
    module: "plumbing",
    title: "Fix a Leaky Faucet",
    description: "Diagnose a common drip, prepare safely and understand when a cartridge or washer may need attention.",
    youtubeId: "Ft9qhSnF5gE",
    source: "The Home Depot",
    duration: "5 min",
    difficulty: "Beginner",
    risk: "Green",
    tools: ["Adjustable wrench", "Screwdriver", "Towel"],
    flagship: true,
    quiz: [
      { q: "What should you locate before disassembling a faucet?", options: ["The water shutoff", "The main breaker", "A wall stud"], answer: 0 },
      { q: "When should you stop and call a plumber?", options: ["The handle is decorative", "The shutoff valve will not close", "The aerator is dirty"], answer: 1 },
      { q: "What should you do after reassembly?", options: ["Test slowly and inspect for leaks", "Immediately apply maximum pressure", "Leave the cabinet closed"], answer: 0 },
    ],
  },
  { id: "faucet-types", module: "plumbing", title: "Identify Common Faucet Types", youtubeId: "SYPFon69vKs", source: "The Home Depot", duration: "4 min", difficulty: "Beginner", risk: "Green", tools: ["Flashlight"] },
  { id: "bathtub-faucet", module: "plumbing", title: "Understand a Leaking Bathtub Faucet", youtubeId: "qM2Kp2JRoJg", source: "The Home Depot", duration: "3 min", difficulty: "Beginner", risk: "Amber", tools: ["Screwdriver", "Adjustable wrench"] },
  { id: "change-flapper", module: "plumbing", title: "Change a Toilet Flapper", youtubeId: "zEHKRZUeo9w", source: "The Home Depot", duration: "2 min", difficulty: "Beginner", risk: "Green", tools: ["Replacement flapper"] },
  { id: "running-toilet", module: "plumbing", title: "Diagnose a Running Toilet", youtubeId: "z5324QzZB38", source: "The Home Depot", duration: "4 min", difficulty: "Beginner", risk: "Green", tools: ["Towel", "Replacement part if needed"] },
  { id: "fill-valve", module: "plumbing", title: "Replace a Toilet Fill Valve", youtubeId: "H5G4OeIDXMk", source: "The Home Depot", duration: "2 min", difficulty: "Intermediate", risk: "Green", tools: ["Sponge", "Adjustable wrench"] },
  { id: "unclog-sink", module: "plumbing", title: "Unclog a Kitchen Sink", youtubeId: "D32Hay6IQQQ", source: "The Home Depot", duration: "4 min", difficulty: "Beginner", risk: "Green", tools: ["Cup plunger", "Bucket", "Gloves"] },
  { id: "replace-trap", module: "plumbing", title: "Replace a Sink Trap", youtubeId: "2befOMjA3ho", source: "The Home Depot", duration: "3 min", difficulty: "Intermediate", risk: "Green", tools: ["Bucket", "Pliers", "Towel"] },
  { id: "sink-stopper", module: "plumbing", title: "Fix a Bathroom Sink Stopper", youtubeId: "iyiGJ-uwmKU", source: "This Old House", duration: "6 min", difficulty: "Beginner", risk: "Green", tools: ["Pliers", "Flashlight"] },
  { id: "replace-showerhead", module: "plumbing", title: "Replace a Showerhead", youtubeId: "r7E1cwsWlHk", source: "The Home Depot", duration: "2 min", difficulty: "Beginner", risk: "Green", tools: ["Adjustable wrench", "Thread seal tape"] },
  { id: "showerhead-guide", module: "plumbing", title: "Install a New Showerhead", youtubeId: "rzcAIb5JcXo", source: "The Home Depot", duration: "3 min", difficulty: "Beginner", risk: "Green", tools: ["Adjustable wrench", "Thread seal tape"] },
  { id: "install-faucet", module: "plumbing", title: "Install a Faucet", youtubeId: "r_o7P_-X3Io", source: "The Home Depot", duration: "12 min", difficulty: "Intermediate", risk: "Amber", tools: ["Basin wrench", "Bucket", "Screwdriver"] },
  { id: "drain-vent", module: "plumbing", title: "Understand Sink Drain and Venting", youtubeId: "8hMo-HI56oY", source: "This Old House", duration: "7 min", difficulty: "Intermediate", risk: "Amber", tools: ["Learning only"] },
  { id: "toilet-repair-basics", module: "plumbing", title: "Toilet Repairs Made Simple", youtubeId: "XqGO4DMIKJ8", source: "The Home Depot Canada", duration: "6 min", difficulty: "Beginner", risk: "Green", tools: ["Towel", "Basic tool kit"] },
  { id: "plumbing-safety", module: "plumbing", title: "Know When to Stop", youtubeId: "Ft9qhSnF5gE", source: "Repairo + The Home Depot", duration: "3 min", difficulty: "Essential", risk: "Green", tools: ["No tools required"] },
  { id: "water-shutoff", module: "plumbing", title: "Prepare the Work Area and Shut Off Water", youtubeId: "z5324QzZB38", source: "The Home Depot", duration: "3 min", difficulty: "Essential", risk: "Green", tools: ["Flashlight", "Towel"] },
  { id: "overflow-response", module: "plumbing", title: "Respond to an Overflowing Toilet", youtubeId: "z5324QzZB38", source: "The Home Depot", duration: "3 min", difficulty: "Beginner", risk: "Amber", tools: ["Towels", "Gloves"] },
  {
    id: "repair-drywall",
    module: "walls",
    title: "Repair Small Drywall Damage",
    description: "Patch, smooth and prepare a small damaged area for a clean finish.",
    youtubeId: "GLVvc3sirBI",
    source: "The Home Depot",
    duration: "10 min",
    difficulty: "Beginner",
    risk: "Green",
    tools: ["Putty knife", "Joint compound", "Sandpaper"],
    flagship: true,
    quiz: [
      { q: "Before disturbing an older painted wall, what risk should be considered?", options: ["Lead paint", "Water pressure", "GFCI placement"], answer: 0 },
      { q: "What creates a smoother finished patch?", options: ["One very thick coat", "Thin coats with drying and sanding", "Painting immediately"], answer: 1 },
      { q: "What indicates the crack may need professional assessment?", options: ["It is structural or keeps returning", "The paint is matte", "The room is small"], answer: 0 },
    ],
  },
  { id: "paint-room", module: "walls", title: "Paint a Room from Start to Finish", youtubeId: "8JCoJvYPKBE", source: "The Home Depot", duration: "10 min", difficulty: "Beginner", risk: "Green", tools: ["Roller", "Brush", "Drop cloth"] },
  { id: "paint-room-workshop", module: "walls", title: "Plan a Room Painting Project", youtubeId: "HyEuNrRdIsg", source: "The Home Depot", duration: "12 min", difficulty: "Beginner", risk: "Green", tools: ["Measuring tape", "Supply list"] },
  { id: "prep-walls", module: "walls", title: "Prepare Walls Before Painting", youtubeId: "8JCoJvYPKBE", start: 1, source: "The Home Depot", duration: "3 min", difficulty: "Essential", risk: "Green", tools: ["Cleaner", "Putty knife", "Sandpaper"] },
  { id: "mask-room", module: "walls", title: "Mask and Protect the Room", youtubeId: "8JCoJvYPKBE", start: 75, source: "The Home Depot", duration: "2 min", difficulty: "Beginner", risk: "Green", tools: ["Painter’s tape", "Drop cloth"] },
  { id: "cut-edges", module: "walls", title: "Cut In Edges Cleanly", youtubeId: "8JCoJvYPKBE", start: 218, source: "The Home Depot", duration: "2 min", difficulty: "Beginner", risk: "Green", tools: ["Angled brush", "Paint tray"] },
  { id: "prime-walls", module: "walls", title: "Prime a Wall Correctly", youtubeId: "8JCoJvYPKBE", start: 289, source: "The Home Depot", duration: "2 min", difficulty: "Beginner", risk: "Green", tools: ["Primer", "Roller"] },
  { id: "roll-paint", module: "walls", title: "Apply Paint with a Roller", youtubeId: "8JCoJvYPKBE", start: 415, source: "The Home Depot", duration: "3 min", difficulty: "Beginner", risk: "Green", tools: ["Roller", "Extension pole", "Paint tray"] },
  { id: "paint-door-frame", module: "walls", title: "Paint a Door Frame", youtubeId: "vbbCzRMNoQU", source: "The Home Depot", duration: "3 min", difficulty: "Beginner", risk: "Green", tools: ["Brush", "Sandpaper", "Painter’s tape"] },
  { id: "paint-trim", module: "walls", title: "Paint Trim and Baseboards", youtubeId: "-vmqFLiFsb0", source: "The Home Depot", duration: "3 min", difficulty: "Beginner", risk: "Green", tools: ["Brush", "Primer", "Drop cloth"] },
  { id: "caulk-bathtub", module: "walls", title: "Remove and Replace Bathtub Caulk", youtubeId: "AcgErpZ_D0c", source: "This Old House", duration: "5 min", difficulty: "Beginner", risk: "Green", tools: ["Caulk tool", "Bathroom caulk", "Gloves"] },
  { id: "patch-nail-holes", module: "walls", title: "Patch Drywall Holes", youtubeId: "PLGmTzEGSIY", source: "This Old House", duration: "7 min", difficulty: "Beginner", risk: "Green", tools: ["Spackle", "Putty knife", "Sandpaper"] },
  { id: "repair-cracks", module: "walls", title: "Assess and Repair Minor Wall Cracks", youtubeId: "GLVvc3sirBI", start: 150, source: "The Home Depot", duration: "4 min", difficulty: "Intermediate", risk: "Amber", tools: ["Joint tape", "Joint compound"] },
  { id: "sand-finish", module: "walls", title: "Sand a Repair Smoothly", youtubeId: "GLVvc3sirBI", start: 300, source: "The Home Depot", duration: "3 min", difficulty: "Beginner", risk: "Green", tools: ["Sanding sponge", "Dust mask"] },
  { id: "touch-up", module: "walls", title: "Touch Up Damaged Paint", youtubeId: "8JCoJvYPKBE", start: 398, source: "The Home Depot", duration: "3 min", difficulty: "Beginner", risk: "Green", tools: ["Matching paint", "Small brush"] },
  { id: "clean-tools", module: "walls", title: "Clean Brushes and Rollers", youtubeId: "8JCoJvYPKBE", start: 540, source: "The Home Depot", duration: "2 min", difficulty: "Beginner", risk: "Green", tools: ["Water or appropriate solvent", "Comb"] },
  { id: "paint-safety", module: "walls", title: "Painting Safety and Ventilation", youtubeId: "HyEuNrRdIsg", source: "The Home Depot", duration: "3 min", difficulty: "Essential", risk: "Green", tools: ["Ventilation", "Gloves"] },
  { id: "remove-wallpaper", module: "walls", title: "Remove Wallpaper Safely", youtubeId: "HxfqMXOzDGg", source: "The Home Depot", duration: "3 min", difficulty: "Intermediate", risk: "Amber", tools: ["Scraper", "Wallpaper remover", "Drop cloth"] },
  { id: "choose-paint", module: "walls", title: "Choose Paint and Finish", youtubeId: "HyEuNrRdIsg", source: "The Home Depot", duration: "4 min", difficulty: "Beginner", risk: "Green", tools: ["Room measurements", "Sample card"] },
];

const modules = {
  plumbing: {
    title: "Plumbing Basics",
    subtitle: "Build confidence with faucets, drains, toilets and safe water shutoff.",
    icon: "droplet",
    className: "",
  },
  walls: {
    title: "Walls & Painting Basics",
    subtitle: "Patch, prepare and finish common wall damage with a cleaner result.",
    icon: "paint",
    className: "paint",
  },
};

function getRoute() {
  const hash = location.hash.replace(/^#/, "") || "/";
  return hash.split("?")[0];
}

function navigate(path) {
  location.hash = path;
}

function toast(message) {
  const root = document.querySelector("#toast-root");
  const element = document.createElement("div");
  element.className = "toast";
  element.innerHTML = `${icon("check")}<span>${message}</span>`;
  root.appendChild(element);
  setTimeout(() => element.remove(), 2800);
}

function brand() {
  return `<a class="brand" href="#/"><span class="brand-mark"><img src="./assets/mascot-icon.png" alt=""></span><span>Repairo</span></a>`;
}

function landing() {
  return `
    <div class="shell">
      <header class="nav">
        <div class="container nav-inner">
          ${brand()}
          <nav class="nav-links" aria-label="Primary navigation">
            <a class="nav-link" href="#how-it-works">How it works</a>
            <a class="nav-link" href="#skills">Skills</a>
            <button class="nav-link" data-action="demo-dashboard">Demo product</button>
          </nav>
          <div class="nav-actions">
            <button class="button button-ghost button-small" data-action="demo-dashboard">Sign in</button>
            <button class="button button-primary button-small" data-action="start-quiz">Build my skill plan</button>
          </div>
        </div>
      </header>

      <main>
        <section class="hero">
          <div class="container hero-grid">
            <div>
              <div class="eyebrow"><span class="eyebrow-dot"></span>Home skills that work in real life</div>
              <h1>Stop overpaying.<br><span>Start knowing how.</span></h1>
              <p class="hero-copy">Repairo helps you decide what you can safely fix, teaches you with trusted video guidance, and turns every real result into a skill you keep.</p>
              <div class="hero-actions">
                <button class="button button-accent" data-action="start-quiz">Get my free skills assessment ${icon("arrow")}</button>
                <button class="button button-secondary" data-action="demo-dashboard">Explore the product</button>
              </div>
              <div class="trust-row">
                <span class="trust-item">${icon("check")} Personalized skill path</span>
                <span class="trust-item">${icon("shield")} Safety-first guidance</span>
                <span class="trust-item">${icon("camera")} Real-world verification</span>
              </div>
            </div>

            <div class="product-stage" aria-label="Repairo product preview">
              <div class="stage-shape"></div>
              <div class="app-preview">
                <div class="preview-topbar">
                  <div class="preview-dots"><span></span><span></span><span></span></div>
                  <span class="badge badge-green">Your dashboard</span>
                </div>
                <div class="preview-body">
                  <div class="score-panel">
                    <div>
                      <div class="score-label">Home Skills Score</div>
                      <div class="score-title">Building confidence</div>
                      <small>Complete one verified task to reach the next level.</small>
                    </div>
                    <div class="score-number"><span>42</span></div>
                  </div>
                  <div class="preview-section-title"><span>Your next useful skills</span><small>Week 1</small></div>
                  <div class="preview-lessons">
                    <div class="preview-lesson"><div class="preview-icon">${icon("droplet")}</div><div><strong>Know your water shutoff</strong><small>Essential · 4 min</small></div><span>${icon("chevron")}</span></div>
                    <div class="preview-lesson"><div class="preview-icon">${icon("wrench")}</div><div><strong>Fix a common faucet drip</strong><small>Beginner · 5 min</small></div><span>${icon("chevron")}</span></div>
                    <div class="preview-lesson"><div class="preview-icon">${icon("paint")}</div><div><strong>Patch a small wall hole</strong><small>Beginner · 10 min</small></div><span>${icon("chevron")}</span></div>
                  </div>
                </div>
              </div>
              <div class="floating-card two"><span class="status-orb accent">${icon("target")}</span><div><strong>Plan personalized</strong><small>Based on your real priorities</small></div></div>
              <div class="floating-card one"><span class="status-orb">${icon("check")}</span><div><strong>Outcome verified</strong><small>Skill progress updated</small></div></div>
            </div>
          </div>
        </section>

        <section class="section section-white" id="skills">
          <div class="container">
            <div class="section-heading">
              <div><div class="eyebrow">Why Repairo</div><h2>More than another how-to video.</h2></div>
              <p>Free information is everywhere. The hard part is knowing what applies to your home, whether the task is safe, and whether the result is actually right.</p>
            </div>
            <div class="value-grid">
              <article class="value-card"><span class="value-index">01</span><h3>Know when to DIY</h3><p>Describe the problem and share a photo. Repairo assesses risk before guiding you into a task.</p></article>
              <article class="value-card"><span class="value-index">02</span><h3>Learn the right skill</h3><p>Follow a personal path built around your goals, tools, confidence and actual home needs.</p></article>
              <article class="value-card"><span class="value-index">03</span><h3>Prove it in real life</h3><p>Complete the task, verify the outcome and turn a one-off repair into a skill Repairo remembers.</p></article>
            </div>
          </div>
        </section>

        <section class="section section-dark" id="how-it-works">
          <div class="container">
            <div class="section-heading">
              <div><div class="eyebrow" style="color:var(--accent)">A practical loop</div><h2>Learn before it breaks. Get help when it does.</h2></div>
              <p>My Learn builds capability over time. Fix Now helps you make the right decision when a real task appears.</p>
            </div>
            <div class="steps">
              <article class="step"><small>Step 1</small><h3>Assess</h3><p>Answer a short quiz and get a Home Skills Score shaped by your primary goal.</p></article>
              <article class="step"><small>Step 2</small><h3>Learn</h3><p>Follow trusted video lessons with tools, safety checkpoints and an AI tutor.</p></article>
              <article class="step"><small>Step 3</small><h3>Apply</h3><p>Use Fix Now for an active issue and receive Green, Amber or Red guidance.</p></article>
              <article class="step"><small>Step 4</small><h3>Verify</h3><p>Confirm the real-world result and update the skill profile used next time.</p></article>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="cta-panel">
              <div><h2>Your home will keep asking questions.</h2><p>Build the skills to answer more of them — and the judgment to know when not to.</p></div>
              <button class="button button-accent" data-action="start-quiz">Build my plan ${icon("arrow")}</button>
            </div>
          </div>
        </section>
      </main>

      <footer class="footer">
        <div class="container footer-inner">
          ${brand()}
          <div class="footer-note">Business Cup prototype. Educational guidance is not a substitute for a licensed professional or an in-person safety inspection.</div>
        </div>
      </footer>
    </div>`;
}

// ---- Funnel views: layout and motion from the previous Repairo funnel, content and logic from this product ----
const BACK_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`;
const SHIELD_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>`;
const fmtUsd = (n) => "$" + Math.round(n).toLocaleString("en-US");

function fxLogo() {
  return `<a class="logo" href="#/"><img src="./assets/mascot-icon.png" width="34" height="34" alt="">Repairo</a>`;
}

// One page shell for every funnel screen: sticky header, progress, content, optional fixed CTA.
function fxPage({ index = null, body, foot = "", top = false, back = true, right = "" }) {
  const total = funnelSteps.length;
  const counter = index !== null ? `<span><b>${index + 1}</b> / ${total}</span>` : "";
  const showBack = back && index !== 0;
  return `
    <div class="fx">
      <div class="hdr">
        <div class="hin">
          <div class="hl">${showBack ? `<button class="back" data-action="fx-back" aria-label="Back">${BACK_SVG}</button>` : `<span style="width:var(--size-icon-button)"></span>`}${counter}</div>
          ${fxLogo()}
          <div class="hr">${right}</div>
        </div>
        ${index !== null ? `<div class="bar"><i style="width:${((index + 1) / total) * 100}%"></i></div>` : ""}
      </div>
      <main class="wrap ${top ? "top" : ""} fade">${body}</main>
      ${foot}
    </div>`;
}

const fxCta = (label, { disabled = false, action = "quiz-next", index = "", route = "" } = {}) =>
  `<div class="foot"><div class="in"><button class="btn" ${route ? `data-route="${route}"` : `data-action="${action}" data-index="${index}"`} ${disabled ? "disabled" : ""}>${label}</button></div></div>`;

const fxQ = (title, sub) => `<h1 class="h">${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}`;

function fxFeedback(step) {
  const value = answerOf(step.id);
  if (!value || !step.feedback) return "";
  const text = typeof step.feedback === "function" ? step.feedback(value) : step.feedback[value];
  return text ? `<div class="fb">${escapeHtml(text)}</div>` : "";
}

function fxOption(step, option, n, index, auto) {
  const selected = answerOf(step.id) === option.value;
  const attrs = `data-action="select-option" data-question="${step.id}" data-value="${option.value}" data-auto="${auto}" data-index="${index}"`;
  if (step.layout === "chips" || step.layout === "g3") return `<button class="opt chip ${selected ? "sel" : ""}" ${attrs}>${option.title}</button>`;
  if (step.layout === "cards") return `<button class="opt col ${selected ? "sel" : ""}" ${attrs}><div class="t1" style="font-size:var(--font-size-body-lg)">${option.title}</div><div class="t2">${option.sub || ""}</div></button>`;
  return `<button class="opt ${selected ? "sel" : ""}" ${attrs}>${option.e ? `<span class="ico" style="background:${TINTS[n % 4]}">${option.e}</span>` : ""}<span><div class="t1">${option.title}</div>${option.sub ? `<div class="t2">${option.sub}</div>` : ""}</span></button>`;
}

function fxSingle(step, index) {
  const auto = !step.feedback;
  const grid = { g2: "g2", g3: "g3", chips: "g3", cards: "g2 cards", list: "stack" }[step.layout] || "stack";
  const hero = step.hero
    ? `<div class="ecard cu">
        <div class="emas"><img src="./assets/mascot.png" width="122" alt=""></div>
        <div class="bubble">$410 → $0</div>
        <div class="tag">HOME REPAIR, YOUR WAY</div>
        <div class="etitle">Stop paying $400 for a quick fix.</div>
        <div class="edesc">Start repairing your home by yourself.</div>
      </div>`
    : "";
  const heading = step.hero
    ? `<h2 class="h" style="font-size:var(--font-size-title-xs);margin:var(--space-6) 0 var(--space-6)">${step.title}</h2><p class="sub" style="margin-bottom:var(--space-18)">${step.description}</p>`
    : fxQ(step.title, step.description);
  const extra = step.hero
    ? `<p class="src center" style="margin-top:var(--space-16)">A handyman visit averages $410 in the US · ${SOURCES.handyman}</p>
       <p class="center" style="margin-top:var(--space-18)"><button class="fx-link" data-route="/demo">Jury demo: skip to a sample plan →</button> · <button class="fx-link" data-route="/about">How it works</button></p>`
    : "";
  return {
    top: step.hero,
    body: `${hero}${heading}<div class="${grid}">${step.options.map((option, n) => fxOption(step, option, n, index, auto)).join("")}</div>${fxFeedback(step)}${extra}`,
    foot: auto ? "" : fxCta("Continue", { disabled: !answerOf(step.id), index }),
  };
}

function fxMulti(step, index) {
  const selected = answerOf(step.id) || [];
  const picked = selectedTasks();
  const covered = picked.filter((key) => TASKS[key].lesson).length;
  const note = picked.length
    ? `<div class="fb">${covered} of ${picked.length} ${picked.length === 1 ? "is" : "are"} covered by Repairo lessons today.${picked.includes("mount") ? " Mounting is on our roadmap." : ""}</div>`
    : "";
  return {
    body: `${fxQ(step.title, step.description)}<div class="g2">${step.options.map((option, n) => `
      <button class="opt ${selected.includes(option.value) ? "sel" : ""}" data-action="toggle-option" data-question="${step.id}" data-value="${option.value}">
        <span class="ico" style="background:${TINTS[n % 4]}">${option.e}</span><div class="t1" style="padding-right:var(--space-18)">${option.title}</div><span class="chk">✓</span>
      </button>`).join("")}</div>${note}`,
    foot: fxCta("Continue", { disabled: !selected.length, index }),
  };
}

function fxDual(step, index) {
  const done = step.rows.every((row) => answerOf(row.id));
  return {
    body: `${fxQ(step.title, step.description)}${step.rows.map((row) => `
      <div class="lab" style="margin-top:var(--space-22)">${row.label} <span style="color:var(--color-fg-faint);font-weight:400">· ${row.hint}</span></div>
      <div class="g2">${step.levels.map((level) => `<button class="opt chip ${answerOf(row.id) === level.value ? "sel" : ""}" style="font-size:var(--font-size-body-sm);padding:var(--space-16) var(--space-8)" data-action="select-option" data-question="${row.id}" data-value="${level.value}" data-auto="false">${level.title}</button>`).join("")}</div>`).join("")}`,
    foot: fxCta("Continue", { disabled: !done, index }),
  };
}

function fxGame(step, index) {
  const picks = answerOf("game") || {};
  const current = GAME.find((item) => !picks[item.id]);
  const answered = GAME.filter((item) => picks[item.id]);
  const correct = answered.filter((item) => picks[item.id] === item.answer).length;
  const last = answered.at(-1);
  const labels = { green: "Green · DIY", amber: "Amber · check first", red: "Red · call a pro" };
  const reveal = last && (!current || state.gameReveal === last.id)
    ? `<div class="fb ${picks[last.id] === last.answer ? "" : "fb-warn"}"><b>${picks[last.id] === last.answer ? "Right call." : "Not quite."} ${labels[last.answer]}.</b><br>${last.why}</div>`
    : "";
  if (!current) {
    return {
      body: `${fxQ(step.title)}${reveal}
        <div class="stat" style="margin-top:var(--space-16)"><div class="big" style="font-size:var(--font-size-display-sm)">${correct}/${GAME.length}</div><div><div style="font-size:var(--font-size-body-sm);line-height:1.45">Only 22% of homeowners feel very confident telling a cosmetic issue from an urgent one. Repairo makes this call with you every time.</div><div class="src">Source: ${SOURCES.misjudge}</div></div></div>`,
      foot: fxCta("Continue", { index }),
    };
  }
  if (reveal) return { body: `${fxQ(step.title)}${reveal}`, foot: fxCta("Next situation", { action: "game-next" }) };
  return {
    body: `${fxQ(step.title, step.description)}
      <div class="stat" style="display:block;margin-bottom:var(--space-16)"><div class="src" style="margin:0 0 var(--space-8);letter-spacing:var(--letter-spacing-label);font-weight:700">SITUATION ${answered.length + 1} OF ${GAME.length}</div><div style="font-size:var(--font-size-body-lg);font-weight:600;line-height:var(--line-height-body)">${current.text}</div></div>
      <div class="stack">${GAME_CHOICES.map((choice) => `<button class="opt" data-action="game-pick" data-game="${current.id}" data-value="${choice.value}"><span class="ico" style="background:${choice.tint}">${choice.e}</span><div class="t1">${choice.label}</div></button>`).join("")}</div>`,
  };
}

function fxMethod(step, index) {
  return {
    body: `<h1 class="h" style="font-size:var(--font-size-title-lg);margin-bottom:var(--space-22)">Repairo works by the <span class="hl-c">check → learn → verify</span> method</h1>
      <p class="body">Before you touch anything, Repairo <b>checks whether the task is safe</b> for DIY. Then it <b>teaches it with one vetted video lesson</b> — tools and stop signs first. After the fix, a <b>photo checklist verifies the result</b> and your skill profile remembers it.</p>
      <div class="lab">Video lessons from official channels of:</div>
      <div class="chips"><span>🧰 The Home Depot</span><span>🏠 This Old House</span></div>`,
    foot: fxCta("Continue", { index }),
  };
}

function fxTrust(step, index) {
  return {
    body: `
      <div class="trow"><div class="badge" style="background:var(--color-success-soft);color:var(--color-success);font-size:var(--font-size-body)">G·A·R</div><p>A Green / Amber / Red safety check runs before every task</p></div>
      <div class="trow"><div class="badge" style="background:var(--color-danger-soft);color:var(--color-danger);font-size:var(--font-size-body)">STOP</div><p>Tells you when it’s unsafe and which licensed pro to call — free, always</p></div>
      <div class="trow" style="border:0"><div class="badge" style="background:var(--color-accent-soft);color:var(--color-accent)">✓</div><p>A photo checklist verifies each real fix before your score goes up</p></div>
      <div class="lab center" style="color:var(--color-fg-faint);font-weight:400">Built on data from</div>
      <div class="chips" style="justify-content:center"><span>Angi</span><span>Thumbtack</span><span>American Home Shield</span></div>`,
    foot: fxCta("Continue", { index }),
  };
}

function fxReview(step, index) {
  const optionTitle = (id) => funnelSteps.find((item) => item.id === id)?.options?.find((option) => option.value === answerOf(id))?.title || "—";
  const rows = [
    ["primaryPain", "Goal", optionTitle("primaryPain")],
    ["home", "Home", `${optionTitle("home")} · ${optionTitle("homeAge")}`],
    ["confidence", "Starting point", optionTitle("confidence")],
    ["barrier", "Main blocker", optionTitle("barrier")],
    ["pace", "Weekly time", optionTitle("pace")],
  ];
  const coveredKeys = Object.keys(TASKS).filter((key) => TASKS[key].lesson);
  return {
    top: true,
    body: `<h1 class="h center" style="font-size:var(--font-size-title-lg)">We already know what you need</h1>
      <p class="sub center" style="margin:var(--space-8) 0 0">Check it. Tap “Change” if anything is off.</p>
      <div class="scard">
        ${rows.map(([id, label, value]) => `<div class="srow"><span>${label}</span><b>${escapeHtml(value)} <button class="fx-link" data-action="edit-step" data-step="${id}">Change</button></b></div>`).join("")}
        <div class="srow" style="align-items:center"><span>First real fix</span><b><select class="fx-select" data-action-change="first-task">${coveredKeys.map((key) => `<option value="${key}" ${firstTaskKey() === key ? "selected" : ""}>${TASKS[key].title}</option>`).join("")}</select></b></div>
        ${needsShutoffLesson() ? `<div class="srow"><span>Starts with</span><b>Main water shutoff · <span style="color:var(--color-success)">free</span></b></div>` : ""}
      </div>
      <div class="stat"><div class="big" style="font-size:var(--font-size-display-sm)">$410</div><div><div style="font-size:var(--font-size-body-sm);line-height:1.45">Average handyman visit in the US. Your plan targets the jobs you’ve been paying for.</div><div class="src">Source: ${SOURCES.handyman}</div></div></div>`,
    foot: fxCta("Build my plan", { action: "finish-review" }),
  };
}

function fxLoader(step, index) {
  return {
    body: `<div class="center" style="padding-top:2vh">
      <svg class="ring" width="170" height="170" viewBox="0 0 170 170"><circle style="stroke:var(--color-edge-faint)" cx="85" cy="85" r="72" fill="none" stroke-width="12"/>
      <circle style="stroke:var(--color-accent)" id="arc" cx="85" cy="85" r="72" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="452.4" stroke-dashoffset="452.4" transform="rotate(-90 85 85)"/>
      <text style="fill:var(--color-fg)" id="pct" x="85" y="98" text-anchor="middle" font-family="Unbounded" font-weight="800" font-size="36">0%</text></svg>
      <p id="lst" style="color:var(--color-fg-subtle);font-size:var(--font-size-lead)">Matching your first lessons…</p>
      <div class="lstat"><div class="big" style="font-size:var(--font-size-display)">92%</div>
      <p style="font-size:var(--font-size-body-lg);font-weight:600;margin-top:var(--space-4)">of homeowners wish they knew<br>how to repair more things at home</p>
      <div class="src">${SOURCES.wish}</div></div></div>`,
    after: () => runFxLoader(index),
  };
}

let loaderToken = 0;
function runFxLoader(index) {
  const my = ++loaderToken;
  const route = getRoute();
  const msgs = ["Matching your first lessons…", "Checking safety boundaries…", "Estimating your savings…", "Building your home plan…"];
  const t0 = performance.now();
  const duration = 4200;
  (function frame(t) {
    if (my !== loaderToken || getRoute() !== route) return;
    const p = Math.min(1, (t - t0) / duration);
    const e = 1 - Math.pow(1 - p, 2);
    const arc = document.getElementById("arc");
    if (!arc) return;
    arc.setAttribute("stroke-dashoffset", 452.4 * (1 - e));
    document.getElementById("pct").textContent = Math.round(e * 100) + "%";
    document.getElementById("lst").textContent = msgs[Math.min(3, Math.floor(p * 4))];
    if (p < 1) requestAnimationFrame(frame);
    else setTimeout(() => { if (my === loaderToken && getRoute() === route) goNextStep(index); }, 450);
  })(t0);
}

function fxContact(step, index) {
  return {
    body: `${fxQ("Your plan is ready!", "Where should we save it?")}
      <input class="inp" id="lead-name" autocomplete="given-name" placeholder="First name" value="${escapeHtml(state.name || "")}" style="margin-bottom:var(--space-12)">
      <input class="inp" id="lead-email" type="email" autocomplete="email" placeholder="you@email.com" value="${escapeHtml(state.email || "")}">
      <div class="note">${SHIELD_SVG}Prototype: nothing is sent or stored outside this browser.</div>
      <button class="btn" data-action="save-contact" data-index="${index}">Show my plan</button>
      <p class="small">By continuing you agree to the Terms and Privacy Policy.</p>`,
  };
}

function stepView(index) {
  const step = funnelSteps[index];
  if (!step) return resultView();
  const builder = { single: fxSingle, multi: fxMulti, dual: fxDual, game: fxGame, method: fxMethod, trust: fxTrust, review: fxReview, loader: fxLoader, contact: fxContact }[step.type];
  const view = builder(step, index);
  pendingAfter = view.after || null;
  return fxPage({ index, body: view.body, foot: view.foot || "", top: view.top, right: index === 0 ? `<button class="fx-link" data-action="demo-dashboard">Sign in</button>` : "" });
}
let pendingAfter = null;

function painCopy() {
  const copies = {
    "save-money": "You’re closer to handling common repairs than you think.",
    "save-time": "The right answer shouldn’t take ten conflicting videos.",
    confidence: "Confidence comes from finished repairs, not endless watching.",
    maintenance: "Catch the small things before they get expensive.",
    earn: "First, master your own home. Then see where your skills can go.",
  };
  return copies[answerOf("primaryPain")] || copies["save-money"];
}

function projectionChart(score, target, weeks) {
  const y = (v) => 262 - (v / 100) * 210;
  const y0 = y(score);
  const y1 = y(target);
  const ym = (y0 + y1) / 2 + 12;
  return `<svg viewBox="0 0 520 300" width="100%" style="margin-top:var(--space-12)" role="img" aria-label="Projected Home Skills Score from ${score} to ${target}">
    <defs><linearGradient id="lg" x1="0" x2="1"><stop style="stop-color:var(--color-fg-faint)" offset="0"/><stop style="stop-color:var(--color-accent)" offset=".55"/><stop style="stop-color:var(--color-success)" offset="1"/></linearGradient>
    <linearGradient id="af" x1="0" x2="0" y1="0" y2="1"><stop style="stop-color:var(--color-accent)" offset="0" stop-opacity=".14"/><stop style="stop-color:var(--color-accent)" offset="1" stop-opacity="0"/></linearGradient></defs>
    <text style="fill:var(--color-fg-subtle)" x="40" y="34" font-size="14" font-family="Inter">Home Skills Score</text>
    ${[90, 150, 210].map((v) => `<line style="stroke:var(--color-edge-faint)" x1="40" x2="470" y1="${v}" y2="${v}"/>`).join("")}
    <path d="M40 ${y0} C 150 ${y0}, 220 ${ym}, 290 ${ym - 8} S 420 ${y1 + 6}, 462 ${y1} L462 270 L40 270 Z" fill="url(#af)"/>
    <path d="M40 ${y0} C 150 ${y0}, 220 ${ym}, 290 ${ym - 8} S 420 ${y1 + 6}, 462 ${y1}" fill="none" stroke="url(#lg)" stroke-width="5" stroke-linecap="round"/>
    <circle style="fill:var(--color-bg);stroke:var(--color-fg-faint)" cx="40" cy="${y0}" r="8" stroke-width="4"/>
    <circle style="fill:var(--color-bg);stroke:var(--color-accent)" cx="290" cy="${ym - 8}" r="8" stroke-width="4"/>
    <circle style="fill:var(--color-accent)" cx="462" cy="${y1}" r="20" opacity=".12"/><circle style="fill:var(--color-bg);stroke:var(--color-success)" cx="462" cy="${y1}" r="10" stroke-width="5"/>
    <rect style="fill:var(--color-accent)" x="414" y="${Math.max(4, y1 - 50)}" width="96" height="32" rx="16"/>
    <text style="fill:var(--color-fg-on-accent)" x="462" y="${Math.max(4, y1 - 50) + 22}" text-anchor="middle" font-family="Unbounded" font-weight="700" font-size="15">${target}</text>
    <text style="fill:var(--color-fg-subtle)" x="40" y="292" font-size="13" font-family="Inter" font-weight="600">Today · ${score}</text>
    <text style="fill:var(--color-accent)" x="290" y="${ym + 26}" text-anchor="middle" font-size="13" font-family="Inter" font-weight="600">Week ${Math.ceil(weeks / 2)}</text>
    <text style="fill:var(--color-success)" x="462" y="292" text-anchor="end" font-size="13" font-family="Inter" font-weight="600">Week ${weeks} · goal</text></svg>`;
}

function resultView() {
  const score = state.score || calculateScore();
  const type = skillType(score);
  const plan = planTarget(score);
  const savings = savingsEstimate();
  const name = escapeHtml(displayName());
  return fxPage({
    top: true,
    body: `${fxQ(`${name}, your plan to keep <span class="hl-c">~${fmtUsd(savings.amount)}/yr</span> is ready!`, painCopy())}
      <div class="stat"><div class="big" style="font-size:var(--font-size-number)">${score}</div><div><div style="font-size:var(--font-size-note);color:var(--color-fg-faint)">Home Skills Score · out of 100</div><div style="font-size:var(--font-size-body-lg);font-weight:600">${type.name}</div><div style="font-size:var(--font-size-meta);color:var(--color-fg-subtle);margin-top:var(--space-2)">${type.copy}</div></div></div>
      ${projectionChart(score, plan.target, plan.weeks)}
      <p class="src center">${score} → ${plan.target} by ${plan.label} if you follow your ${plan.weeks}-week plan and verify your fixes. A projection, not a guarantee.</p>
      <p class="src center" style="margin-top:var(--space-10)">Savings estimate: you spend about ${fmtUsd(savings.spendMid)} a year on small jobs${savings.assumed ? ", and we assumed half are DIY-friendly" : `, and ${savings.covered} of the ${savings.picked} jobs you picked are covered by Repairo lessons`}.</p>`,
    foot: fxCta("Continue", { route: "/timeline" }),
  });
}

function timelineView() {
  const score = state.score || calculateScore();
  const plan = planTarget(score);
  const lesson = firstLesson();
  const otherArea = lesson.module === "plumbing" ? "Walls & painting basics: patch, caulk and touch up." : "Plumbing basics: shutoffs, drains and toilets.";
  const homeAge = answerOf("homeAge");
  const later = answerOf("primaryPain") === "earn"
    ? "Optional: see whether simple paid gigs fit your verified skills. Never licensed work."
    : homeAge === "old" || homeAge === "vintage"
      ? "Home on autopilot: seasonal checks on shutoffs, caulk and drains."
      : "Home on autopilot: seasonal checks before things break.";
  const items = [
    ["var(--color-warning)", "Day 1", needsShutoffLesson() ? "Find and test your main water shutoff — 4 minutes, free for everyone." : `Watch “${lesson.title}” (${lesson.duration}).`],
    ["var(--color-fg)", "Week 1", `Do your first real fix: ${lesson.title.toLowerCase()}. A photo checklist verifies it.`],
    ["var(--color-success)", "Weeks 2–3", otherArea],
    ["var(--color-accent)", `Week ${plan.weeks}`, `Home Skills Score ${score} → ${plan.target}. Your monthly home checklist starts.`],
    ["var(--color-danger)", "3 months", later],
  ];
  return fxPage({
    top: true,
    body: `${fxQ("What you can expect")}<div class="tl" style="margin-top:var(--space-22)">${items.map(([dot, title, text]) => `<div class="ti" style="--timeline-dot:${dot}"><h4>${title}</h4><p>${escapeHtml(text)}</p></div>`).join("")}</div>`,
    foot: fxCta("Continue", { route: "/includes" }),
  });
}

const GUARANTEE = `<div class="guar"><span style="font-size:var(--font-size-title-sm)">🛡️</span><div><h4>30-day money-back guarantee</h4><p>If you don’t complete a single fix in your first 30 days, we’ll refund your first payment in full.</p></div></div>`;

function includesView() {
  const homeWord = { house: "house", condo: "condo", rent: "rental", buying: "new home" }[answerOf("home")] || "home";
  return fxPage({
    top: true,
    body: `${fxQ("Your plan includes:")}<div style="margin-top:var(--space-24)">
      <div class="inc"><span class="ico">🎬</span><div><h4>My Learn</h4><p>Your personal path of vetted video lessons, quick quizzes and verified progress — starting with ${escapeHtml(firstLesson().title.toLowerCase())}.</p></div></div>
      <div class="inc"><span class="ico" style="background:var(--color-success-soft)">🛠️</span><div><h4>Fix Now</h4><p>Describe a problem and add a photo. Repairo answers Green, Amber or Red — and opens the right lesson or names the pro to call.</p></div></div>
      <div class="inc"><span class="ico" style="background:var(--color-warning-soft)">📅</span><div><h4>Monthly home checklist</h4><p>A 10-minute check for your ${homeWord}, so small issues don’t become expensive repairs.</p></div></div>
      <div class="inc"><span class="ico" style="background:var(--color-neutral-soft)">🛡️</span><div><h4>Always free: safety</h4><p>Stop signs, which professional to call, and the main water shutoff lesson are never behind a paywall.</p></div></div>
      ${GUARANTEE}</div>`,
    foot: fxCta("Continue", { route: "/commit" }),
  });
}

function commitView() {
  const lesson = firstLesson();
  const options = [["today", "Today", "⚡"], ["weekend", "This weekend", "📅"], ["later", "Not sure yet", "⏳"]];
  return fxPage({
    body: `${fxQ("When will you do your first real fix?", `${escapeHtml(displayName())}, your first task is “${lesson.title}”. Pick a day and we’ll build it into your plan.`)}
      <div class="stack">${options.map(([value, title, e], n) => `<button class="opt ${state.commitDay === value ? "sel" : ""}" data-action="commit-day" data-value="${value}"><span class="ico" style="background:${TINTS[n % 4]}">${e}</span><div class="t1">${title}</div></button>`).join("")}</div>`,
  });
}

const PLANS = [
  { id: "monthly", name: "1 MONTH", price: "$14.99", per: "$14.99", terms: "Today: $14.99. Renews at $14.99 every month until you cancel." },
  { id: "quarterly", name: "3 MONTHS", price: "$34.99", per: "$11.66", terms: "Today: $34.99 for 3 months. Renews at $34.99 every 3 months until you cancel." },
  { id: "annual", name: "12 MONTHS", price: "$89.99", per: "$7.50", terms: "Today: $89.99 for 12 months. Renews at $89.99 every 12 months until you cancel.", rec: true },
];

function paywallView() {
  const score = state.score || calculateScore();
  const plan = planTarget(score);
  const savings = savingsEstimate();
  const lesson = firstLesson();
  const selected = PLANS.find((item) => item.id === state.selectedPlan) || PLANS[2];
  const commit = { today: "today", weekend: "this weekend", later: "when you’re ready" }[state.commitDay] || "this week";
  const goalTitle = funnelSteps.find((s) => s.id === "primaryPain").options.find((o) => o.value === answerOf("primaryPain"))?.title || "Spend less on simple repairs";
  const homeTitle = funnelSteps.find((s) => s.id === "home").options.find((o) => o.value === answerOf("home"))?.title || "Home";
  const skills = selectedTasks().filter((key) => TASKS[key].lesson).map((key) => `<span>✓ ${TASKS[key].title}</span>`).join("") || `<span>✓ ${lesson.title}</span>`;
  return fxPage({
    top: true,
    body: `<div class="center"><div class="kick">🧰 One membership <em>My Learn + Fix Now</em></div>
      <h1 class="h" style="font-size:var(--font-size-title-lg)">${escapeHtml(displayName())}’s home plan is ready!</h1>
      <div class="pillc">First fix ${commit}: ${lesson.title}</div>
      <div class="goals"><div><small>Your goal</small><b>${goalTitle}</b></div><div><small>Your first task</small><b>${lesson.title}</b></div></div>
      <h2 class="h" style="font-size:var(--font-size-title-xs);margin-bottom:var(--space-6)">Your results with Repairo:</h2>
      <div class="report"><div class="stamp">by ${plan.label}</div><div class="rt">HOME SKILLS REPORT</div>
        <div class="rr"><span>Home</span><b>${homeTitle}</b></div>
        <div class="rr"><span>Home Skills Score</span><b>${score} → <span class="hl-c">${plan.target}</span></b></div>
        <div class="rr"><span>Pace</span><b>${plan.weeks}-week plan</b></div>
        <div class="skills">${skills}</div>
        <div class="save"><div><div style="font-size:var(--font-size-caption);color:var(--color-fg-subtle)">Estimated to keep</div><div class="big">~${fmtUsd(savings.amount)}<small style="font-family:Inter;font-size:var(--font-size-note);font-weight:500;color:var(--color-fg-subtle)"> /yr</small></div></div><div style="font-size:var(--font-size-caption);color:var(--color-fg-faint);text-align:right">estimate from<br>your answers</div></div>
      </div></div>
      <div id="plans" class="sec" style="margin-top:var(--space-34)"><h2>Choose your plan</h2>
        <div class="plans">${PLANS.map((item) => `<button class="plan ${selected.id === item.id ? "sel" : ""}" data-action="select-plan" data-plan="${item.id}">${item.rec ? '<div class="rec">BEST VALUE</div>' : ""}<div class="pt">${item.name}</div><div class="pp">${item.price}</div><div class="pd">${item.per}<small> /mo</small></div></button>`).join("")}</div>
        <div class="cmp">🏷️ One average handyman visit ($410, ${SOURCES.handyman}) costs more than a full year of Repairo.</div>
        <div class="fb" style="margin:0 0 var(--space-14)"><b>${selected.terms}</b> Cancel anytime in your account.</div>
        <button class="btn" data-action="activate-demo">Start my plan</button>
        <p class="small">Prototype: no payment is collected.</p></div>
      <div class="sec">${GUARANTEE}</div>
      <div class="sec"><h2>How it works</h2><div class="how">
        <div><i>1</i>Describe a problem or open your next lesson</div>
        <div><i>2</i>Repairo checks whether it’s safe for DIY</div>
        <div><i>3</i>Follow one vetted video lesson, tools first</div>
        <div><i>4</i>Verify the fix with a photo checklist</div></div></div>
      <div class="sec"><h2>Questions</h2>
        <details><summary>YouTube is free. Why pay?</summary><p>Videos show how. Repairo tells you whether you should, picks one vetted lesson for your exact situation, and checks that the fix was done right.</p></details>
        <details><summary>What if a repair isn’t safe for me?</summary><p>Repairo says so and tells you which professional to call. That guidance is free, with or without a membership.</p></details>
        <details><summary>Do I need special tools?</summary><p>Every lesson lists the exact tools first. ${answerOf("tools") === "none" ? "You said you have almost none — your first lessons start with a short starter list." : "Your first lessons use what you already own."}</p></details>
        <details><summary>Can I cancel?</summary><p>Yes, anytime in your account. You keep access until the end of the period you paid for.</p></details></div>`,
    foot: `<div class="foot"><div class="in"><button class="btn" data-action="activate-demo">Start my plan · ${selected.price}</button></div></div>`,
  });
}

function welcomeView() {
  const lesson = firstLesson();
  const e = TASKS[firstTaskKey()]?.e || "🛠️";
  return fxPage({
    back: false,
    body: `<div class="center" style="padding-top:2vh"><img src="./assets/mascot-icon.png" width="128" height="128" alt="" style="filter:var(--shadow-mascot-large)">
      <div class="demo" style="margin-top:var(--space-18)">DEMO CHECKOUT — NO PAYMENT TAKEN</div>
      <h1 class="h" style="font-size:var(--font-size-display-sm)">You’re in! 🎉</h1><p class="sub">Your first fix is waiting, ${escapeHtml(displayName())}.</p>
      <div class="stat" style="text-align:left;margin-bottom:var(--space-22)"><span class="ico" style="flex-basis:var(--size-icon-tile-xl);height:var(--size-icon-tile-xl);font-size:var(--font-size-title-lg)">${e}</span><div><div style="font-size:var(--font-size-note);color:var(--color-fg-faint)">Lesson 1 · ${lesson.duration}</div><div style="font-size:var(--font-size-body-lg);font-weight:600">${lesson.title}</div><div style="font-size:var(--font-size-meta);color:var(--color-fg-subtle);margin-top:var(--space-2)">Safety check on · verify with a photo</div></div></div>
      <button class="btn" data-route="/lesson/${lesson.id}">Start lesson 1</button>
      <p class="small" style="margin-top:var(--space-18)"><button class="fx-link" data-route="/dashboard">Go to my dashboard</button></p></div>`,
  });
}

function sidebar(active) {
  const items = [
    ["dashboard", "home", "Home", "/dashboard"],
    ["learn", "learn", "My Learn", "/module/plumbing"],
    ["fix", "wrench", "Fix Now", "/fix-now"],
    ["progress", "chart", "Progress", "/dashboard"],
    ["profile", "user", "Profile", "/dashboard"],
  ];
  return `
    <aside class="sidebar">
      ${brand()}
      <nav class="sidebar-nav">
        ${items.map(([id, iconName, label, route]) => `<button class="sidebar-item ${active === id ? "active" : ""}" data-route="${route}">${icon(iconName)}<span>${label}</span></button>`).join("")}
      </nav>
      <div class="sidebar-spacer"></div>
      <div class="profile-mini"><div class="avatar">${escapeHtml(displayName().charAt(0).toUpperCase())}</div><div><strong>${escapeHtml(displayName())}</strong><small>${skillType(state.score || 42).name}</small></div></div>
    </aside>`;
}

function appShell(content, active = "dashboard", crumb = "Dashboard") {
  return `
    <div class="app-layout">
      ${sidebar(active)}
      <main class="app-main">
        <header class="app-topbar">
          <div class="breadcrumbs"><span>Repairo</span><span>/</span><strong>${crumb}</strong></div>
          <div class="top-actions">
            <button class="button button-secondary button-small" data-route="/fix-now">${icon("wrench")} Fix something now</button>
            <button class="icon-button" aria-label="Notifications">${icon("bell")}</button>
          </div>
        </header>
        <div class="app-content">${content}</div>
      </main>
    </div>`;
}

function dashboardView() {
  const score = Math.min(100, (state.score || 42) + state.verifiedLessons.length * 6 + state.quizPassed.length * 2);
  const completed = new Set([...state.completedLessons, ...state.quizPassed, ...state.verifiedLessons]).size;
  const nextLesson = lessons.find((lesson) => !state.completedLessons.includes(lesson.id)) || lessons[0];
  const content = `
    <div class="page-header">
      <div><div class="eyebrow">Your home skill system</div><h1>Good morning, ${escapeHtml(displayName())}.</h1><p>One useful action this week is enough to keep your progress moving.</p></div>
      <span class="badge badge-green">${state.subscribed ? "Member" : "Demo access"}</span>
    </div>

    <div class="dashboard-grid">
      <section class="dashboard-card dashboard-hero">
        <div class="card-kicker">Continue your plan</div>
        <h2>${nextLesson.title}</h2>
        <p>${nextLesson.description || "Build a practical foundation with a short, focused lesson and a clear safety checklist."}</p>
        <div class="progress-track"><div class="progress-fill" style="width:${Math.max(12, Math.round((completed / lessons.length) * 100))}%"></div></div>
        <button class="button button-accent button-small" data-route="/lesson/${nextLesson.id}">Continue lesson ${icon("arrow")}</button>
      </section>

      <section class="dashboard-card">
        <div class="card-kicker">Home Skills Score</div>
        <h2 style="font-size:42px">${score}<span style="font-size:16px;color:var(--muted)"> / 100</span></h2>
        <p class="section-copy" style="font-size:14px">Knowledge builds the score. Verified real-world outcomes move it faster.</p>
        <div class="progress-track"><div class="progress-fill" style="width:${score}%"></div></div>
        <div class="module-meta" style="margin-top:12px"><span>Foundation level</span><span>${Math.max(0, 60 - score)} pts to Capable</span></div>
      </section>
    </div>

    <div class="metric-row">
      <div class="metric"><strong>${completed}</strong><small>Lessons progressed</small></div>
      <div class="metric"><strong>${state.verifiedLessons.length}</strong><small>Verified outcomes</small></div>
      <div class="metric"><strong>${completed > 0 ? 1 : 0} wk</strong><small>Current skill streak</small></div>
    </div>

    <section class="dashboard-card maintenance-card">
      <div class="maintenance-copy">
        <div class="card-kicker">This month’s home check</div>
        <h2>Prevent the next expensive surprise.</h2>
        <p>Small recurring checks keep Repairo useful after the first repair and turn learning into home ownership habits.</p>
      </div>
      <div class="maintenance-list">
        ${monthlyChecks.map((task) => {
          const done = state.maintenanceDone.includes(task.id);
          return `<button class="maintenance-item ${done ? "done" : ""}" data-action="toggle-maintenance" data-maintenance="${task.id}">
            <span class="maintenance-check">${done ? icon("check") : ""}</span>
            <span><strong>${task.title}</strong><small>${task.time}</small></span>
          </button>`;
        }).join("")}
      </div>
    </section>

    <div class="section-row"><h2>Your learning modules</h2><button class="text-button" data-route="/module/plumbing">View all lessons</button></div>
    <div class="module-grid">
      ${Object.entries(modules).map(([id, module]) => moduleCard(id, module)).join("")}
    </div>
  `;
  return appShell(content, "dashboard", "Dashboard");
}

function moduleCard(id, module) {
  const moduleLessons = lessons.filter((lesson) => lesson.module === id);
  const completed = moduleLessons.filter((lesson) => state.completedLessons.includes(lesson.id) || state.quizPassed.includes(lesson.id) || state.verifiedLessons.includes(lesson.id)).length;
  const progress = Math.round((completed / moduleLessons.length) * 100);
  return `
    <article class="module-card" data-route="/module/${id}">
      <div class="module-visual ${module.className}">${icon(module.icon)}</div>
      <h3>${module.title}</h3>
      <p>${module.subtitle}</p>
      <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
      <div class="module-meta" style="margin-top:12px"><span>${moduleLessons.length} lessons</span><span>${progress}% complete</span></div>
    </article>`;
}

function moduleView(moduleId) {
  const module = modules[moduleId] || modules.plumbing;
  const moduleLessons = lessons.filter((lesson) => lesson.module === moduleId);
  const content = `
    <div class="page-header">
      <div><div class="eyebrow">My Learn · Guided, not gated</div><h1>${module.title}</h1><p>${module.subtitle}</p></div>
      <span class="badge badge-green">${moduleLessons.length} lessons</span>
    </div>
    <div class="filter-row">
      <button class="filter-chip active">All lessons</button>
      <button class="filter-chip">Beginner</button>
      <button class="filter-chip">Essential</button>
      <button class="filter-chip">Under 5 min</button>
    </div>
    <div class="lesson-grid">
      ${moduleLessons.map(lessonCard).join("")}
    </div>`;
  return appShell(content, "learn", module.title);
}

function lessonCard(lesson) {
  const completed = state.completedLessons.includes(lesson.id) || state.quizPassed.includes(lesson.id) || state.verifiedLessons.includes(lesson.id);
  return `
    <article class="lesson-card" data-route="/lesson/${lesson.id}">
      <div class="lesson-thumb">
        <img src="https://i.ytimg.com/vi/${lesson.youtubeId}/hqdefault.jpg" alt="" loading="lazy" />
        <span class="play-circle">${completed ? icon("check") : icon("play")}</span>
      </div>
      <div class="lesson-card-body">
        <span class="badge ${lesson.risk === "Green" ? "badge-green" : "badge-amber"}">${lesson.risk}</span>
        <h3>${lesson.title}</h3>
        <div class="lesson-meta"><span>${icon("clock")} ${lesson.duration}</span><span>${icon("target")} ${lesson.difficulty}</span></div>
      </div>
    </article>`;
}

function lessonView(lessonId) {
  const lesson = lessons.find((item) => item.id === lessonId) || lessons[0];
  const chats = state.aiChats[lesson.id] || [
    { role: "assistant", text: `I’m here for questions about “${lesson.title}.” If you describe an active problem happening right now, I can help you switch into Fix Now without losing context.` },
  ];
  const passed = state.quizPassed.includes(lesson.id);
  const verified = state.verifiedLessons.includes(lesson.id);
  const start = lesson.start ? `?start=${lesson.start}&rel=0` : "?rel=0";
  const content = `
    <div class="lesson-layout">
      <div>
        <div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${lesson.youtubeId}${start}" title="${lesson.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>
        <div class="lesson-info">
          <div class="row" style="gap:8px;flex-wrap:wrap"><span class="badge ${lesson.risk === "Green" ? "badge-green" : "badge-amber"}">${lesson.risk} task</span>${lesson.flagship ? '<span class="badge">Flagship lesson</span>' : ""}${verified ? '<span class="badge badge-green">Verified outcome</span>' : passed ? '<span class="badge badge-green">Knowledge completed</span>' : ""}</div>
          <h1>${lesson.title}</h1>
          <p class="lesson-description">${lesson.description || "A curated practical lesson with Repairo safety context, preparation and progress tracking."}</p>
          <div class="lesson-source">${icon("external")} Video source: ${lesson.source} / YouTube · Embedded for prototype demonstration</div>
        </div>
        <div class="lesson-tabs">
          <button class="lesson-tab active" data-lesson-tab="overview">Overview</button>
          <button class="lesson-tab" data-lesson-tab="tutor">Ask AI Tutor</button>
          <button class="lesson-tab" data-lesson-tab="quiz">Knowledge check</button>
          <button class="lesson-tab" data-lesson-tab="practice">Practice</button>
        </div>
        <div id="lesson-panel">${lessonOverview(lesson)}</div>
      </div>
      <aside class="side-stack">
        <section class="side-card"><div class="card-kicker">Lesson details</div><div class="lesson-meta" style="margin-top:14px"><span>${icon("clock")} ${lesson.duration}</span><span>${icon("target")} ${lesson.difficulty}</span></div></section>
        <section class="side-card"><h3>Tools & materials</h3><div class="tool-list">${lesson.tools.map((tool) => `<span class="tool-chip">${tool}</span>`).join("")}</div></section>
        <section class="side-card"><h3>Safety checkpoint</h3><p class="section-copy" style="font-size:13px">Stop if the situation does not match the lesson, a shutoff fails, hidden damage appears, or you feel uncertain.</p></section>
        <button class="button button-primary button-wide" data-route="/fix-now">I have an active problem ${icon("arrow")}</button>
      </aside>
    </div>`;
  const view = appShell(content, "learn", lesson.title);
  setTimeout(() => bindLessonTabs(lesson, chats), 0);
  return view;
}

function lessonOverview(lesson) {
  return `
    <div class="side-card">
      <h3>Before you begin</h3>
      <ul class="check-list">
        <li class="check-item"><span class="check-icon">${icon("check")}</span><span><strong>Watch the full process once</strong><br><small class="helper">Confirm the task matches your situation before touching anything.</small></span></li>
        <li class="check-item"><span class="check-icon">${icon("check")}</span><span><strong>Prepare every tool</strong><br><small class="helper">Do not substitute tools in ways that create additional risk.</small></span></li>
        <li class="check-item"><span class="check-icon">${icon("shield")}</span><span><strong>Know your stop conditions</strong><br><small class="helper">Repairo will never penalize you for choosing a professional.</small></span></li>
      </ul>
    </div>`;
}

function tutorPanel(lesson, chats) {
  const hasActiveIssue = chats.some((message) => message.role === "assistant" && message.text.includes("carry this context into Fix Now"));
  return `
    <div class="side-card ai-panel">
      ${chats.map((message) => `<div class="ai-message ${message.role === "user" ? "user" : ""}">${escapeHtml(message.text)}</div>`).join("")}
      ${hasActiveIssue ? `<button class="button button-accent button-wide" data-action="move-to-fix" data-lesson="${lesson.id}">Assess this in Fix Now ${icon("arrow")}</button>` : ""}
      <div class="ai-input-row"><input class="text-input" id="tutor-input" placeholder="Ask about this lesson…" /><button class="button button-primary button-small" data-action="send-tutor" data-lesson="${lesson.id}">${icon("arrow")}</button></div>
      <p class="helper">If you report an active real-world issue, Repairo may offer to move the context into Fix Now.</p>
    </div>`;
}

function quizPanel(lesson) {
  if (!lesson.quiz) {
    return `<div class="side-card"><h3>Knowledge check</h3><p class="section-copy">This prototype lesson uses standard progress tracking. Individual quiz questions are available in the flagship lessons.</p><button class="button button-primary" style="margin-top:15px" data-action="mark-watched" data-lesson="${lesson.id}">Mark as watched</button></div>`;
  }
  return `
    <div class="side-card">
      <h3>Knowledge check</h3>
      <p class="section-copy" style="font-size:13px">Pass all three questions to mark the lesson as Knowledge Completed.</p>
      <form id="lesson-quiz" data-lesson="${lesson.id}">
        ${lesson.quiz.map((item, questionIndex) => `
          <div class="diagnosis-section">
            <strong>${questionIndex + 1}. ${item.q}</strong>
            <div class="option-list" style="margin-top:10px">
              ${item.options.map((option, optionIndex) => `<label class="option" style="grid-template-columns:1fr auto"><span><strong>${option}</strong></span><input type="radio" name="q${questionIndex}" value="${optionIndex}" /></label>`).join("")}
            </div>
          </div>`).join("")}
        <button class="button button-primary" style="margin-top:18px" type="submit">Check my answers</button>
      </form>
    </div>`;
}

function practicePanel(lesson) {
  const practiced = state.practicedLessons.includes(lesson.id);
  const verified = state.verifiedLessons.includes(lesson.id);
  return `
    <div class="side-card">
      <h3>Complete it in real life</h3>
      <p class="section-copy" style="font-size:13px">A quiz confirms knowledge. A real task confirms that you can apply it.</p>
      <ul class="check-list">
        <li class="check-item"><span class="check-icon">${icon("check")}</span><span>My situation matched the lesson.</span></li>
        <li class="check-item"><span class="check-icon">${icon("check")}</span><span>I followed the safety and shutoff steps.</span></li>
        <li class="check-item"><span class="check-icon">${icon("check")}</span><span>I completed the physical test shown in the lesson.</span></li>
      </ul>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:18px">
        <button class="button button-secondary" data-action="complete-practice" data-lesson="${lesson.id}">${practiced ? "Practice completed" : "Mark practice complete"}</button>
        ${verified
          ? `<button class="button button-primary" disabled>Outcome verified</button>`
          : `<label class="button button-primary" for="after-photo-${lesson.id}">Verify with photo<input id="after-photo-${lesson.id}" data-after-photo="${lesson.id}" type="file" accept="image/*" hidden /></label>`}
      </div>
      <p class="helper" style="margin-top:10px">For this prototype, uploading the after photo records the outcome. Production AI review will also check visible completion signals and ask for a clearer angle when confidence is low.</p>
    </div>`;
}

function bindLessonTabs(lesson, chats) {
  const panel = document.querySelector("#lesson-panel");
  if (!panel) return;
  document.querySelectorAll("[data-lesson-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-lesson-tab]").forEach((tab) => tab.classList.remove("active"));
      button.classList.add("active");
      const tab = button.dataset.lessonTab;
      panel.innerHTML = tab === "tutor" ? tutorPanel(lesson, state.aiChats[lesson.id] || chats) : tab === "quiz" ? quizPanel(lesson) : tab === "practice" ? practicePanel(lesson) : lessonOverview(lesson);
      bindDynamicForms(lesson);
    });
  });
  bindDynamicForms(lesson);
}

function bindDynamicForms(lesson) {
  const form = document.querySelector("#lesson-quiz");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const correct = lesson.quiz.every((item, index) => Number(data.get(`q${index}`)) === item.answer);
    if (!correct) {
      toast("Review the lesson and try the knowledge check again.");
      return;
    }
    const quizPassed = [...new Set([...state.quizPassed, lesson.id])];
    updateState({ quizPassed });
    toast("Knowledge completed. Your Skill Profile was updated.");
    render();
  });

  document.querySelector('[data-action="mark-watched"]')?.addEventListener("click", () => {
    updateState({ completedLessons: [...new Set([...state.completedLessons, lesson.id])] });
    toast("Lesson marked as watched.");
    render();
  });

  document.querySelector('[data-action="complete-practice"]')?.addEventListener("click", () => {
    updateState({ practicedLessons: [...new Set([...state.practicedLessons, lesson.id])] });
    toast("Practice completed. Add verification when you have a real result.");
    render();
  });

  document.querySelector(`[data-after-photo="${lesson.id}"]`)?.addEventListener("change", (event) => {
    if (!event.target.files?.[0]) return;
    updateState({
      verifiedLessons: [...new Set([...state.verifiedLessons, lesson.id])],
      completedLessons: [...new Set([...state.completedLessons, lesson.id])],
      practicedLessons: [...new Set([...state.practicedLessons, lesson.id])],
    });
    toast("After photo received. Verified Outcome recorded for the demo.");
    render();
  });

  document.querySelector('[data-action="send-tutor"]')?.addEventListener("click", () => {
    const input = document.querySelector("#tutor-input");
    if (!input?.value.trim()) return;
    const userText = input.value.trim();
    const activeIssue = /(right now|currently|leaking|dripping|broken|happening|today)/i.test(userText);
    const chats = [
      ...(state.aiChats[lesson.id] || []),
      { role: "user", text: userText },
      {
        role: "assistant",
        text: activeIssue
          ? "It sounds like you may have an active home issue. I can carry this context into Fix Now, where Repairo will assess risk before recommending a lesson."
          : `For this lesson, the key is to keep the situation within the demonstrated scope and preserve every safety checkpoint. ${lesson.risk === "Amber" ? "Because this is an Amber lesson, stop if your setup differs from the video." : "If anything does not match, pause and reassess before continuing."}`,
      },
    ];
    updateState({ aiChats: { ...state.aiChats, [lesson.id]: chats } });
    render();
  });

  document.querySelector('[data-action="move-to-fix"]')?.addEventListener("click", () => {
    const userMessages = (state.aiChats[lesson.id] || []).filter((message) => message.role === "user");
    updateState({ fixDraft: userMessages.at(-1)?.text || "" });
    navigate("/fix-now");
  });
}

function fixNowView() {
  const content = `
    <div class="page-header">
      <div><div class="eyebrow">Fix Now · Safety-first decision support</div><h1>What’s happening at home?</h1><p>Describe one specific issue. Repairo will first decide whether this should be a DIY task at all.</p></div>
      <span class="badge badge-green">Included in membership</span>
    </div>
    <div class="fix-layout">
      <section class="fix-card">
        <h2>Tell Repairo what you see</h2>
        <p>Specific details make the diagnosis safer and the lesson match more useful.</p>
        <div class="form-group"><label class="form-label" for="issue-description">Describe the problem</label><textarea class="text-area" id="issue-description" placeholder="Example: My bathroom faucet keeps dripping even when both handles are fully closed. I can reach the shutoff valves under the sink.">${escapeHtml(state.fixDraft)}</textarea><div class="helper">Mention water, electricity, gas, height, unusual smells or visible damage.</div></div>
        <div class="form-group"><label class="form-label" for="issue-location">Where is it happening?</label><input class="text-input" id="issue-location" placeholder="Bathroom sink, kitchen wall, basement…" /></div>
        <div class="form-group"><label class="form-label">Add a clear photo</label><label class="upload-zone" for="issue-photo"><input id="issue-photo" type="file" accept="image/*" hidden /><div id="upload-content"><span class="upload-icon">${icon("camera")}</span><strong>Upload an overview photo</strong><div class="helper">JPG, PNG or HEIC · avoid personal documents in frame</div></div></label></div>
        <button class="button button-primary button-wide" data-action="analyze-issue">Assess risk and next step ${icon("arrow")}</button>
      </section>
      <aside class="side-stack">
        <div class="safety-note">${icon("alert")}<span><strong>Immediate danger?</strong><br>If you smell gas, see sparks, active flooding near electricity, smoke or structural movement, leave the area and contact emergency or licensed professional services.</span></div>
        <section class="side-card"><h3>What Repairo considers</h3><ul class="stop-list"><li>${icon("check")} What the photo and description show</li><li>${icon("check")} Objective safety flags</li><li>${icon("check")} Tools you reported in onboarding</li><li>${icon("check")} Lessons and outcomes already completed</li></ul></section>
        <section class="side-card"><h3>Your current skill context</h3><p class="section-copy" style="font-size:13px">Score ${state.score || 42} · ${state.verifiedLessons.length} verified outcomes · ${state.quizPassed.length} knowledge checks</p></section>
      </aside>
    </div>`;
  return appShell(content, "fix", "Fix Now");
}

function diagnosisLoadingView() {
  const content = `<div class="loading-state"><div><div class="spinner"></div><h2>Reviewing the situation…</h2><p class="section-copy">Checking the description, photo, safety flags and your current Skill Profile.</p></div></div>`;
  return appShell(content, "fix", "Assessing issue");
}

function diagnosisView() {
  const fixCase = state.fixCase || {
    riskLevel: "green",
    title: "Likely a common faucet cartridge or seal issue",
    confidence: 84,
    summary: "The description matches a low-risk faucet drip and you reported accessible shutoff valves. Start with the matched lesson and stop if the valves do not fully close.",
    lessonId: "leaky-faucet",
    tools: ["Adjustable wrench", "Screwdriver", "Towel"],
    stopConditions: ["The shutoff valve will not close", "Water appears below the cabinet or inside the wall", "Parts are heavily corroded or do not match the lesson"],
  };
  const level = fixCase.riskLevel || "amber";
  const lesson = lessons.find((item) => item.id === fixCase.lessonId) || lessons[0];
  const levelLabel = level.charAt(0).toUpperCase() + level.slice(1);
  const content = `
    <div class="page-header"><div><div class="eyebrow">Fix Now assessment</div><h1>Your safest next step.</h1><p>This is decision support based on the information provided, not an in-person inspection.</p></div></div>
    <section class="diagnosis-card">
      <div class="diagnosis-head">
        <div><span class="badge badge-${level}">${levelLabel} assessment</span><h2>${escapeHtml(fixCase.title)}</h2><div class="confidence">Assessment confidence: ${fixCase.confidence || 70}% · hard safety rules applied</div></div>
        <span class="status-orb ${level === "green" ? "accent" : ""}">${icon(level === "green" ? "check" : "alert")}</span>
      </div>
      <div class="diagnosis-section"><h3>Why Repairo reached this decision</h3><p>${escapeHtml(fixCase.summary)}</p></div>
      <div class="diagnosis-section"><h3>Stop immediately if</h3><ul class="stop-list">${(fixCase.stopConditions || []).map((condition) => `<li>${icon("alert")} ${escapeHtml(condition)}</li>`).join("")}</ul></div>
      ${level === "green" ? `
        <div class="diagnosis-section"><h3>Matched lesson</h3><div class="preview-lesson"><div class="preview-icon">${icon(lesson.module === "plumbing" ? "droplet" : "paint")}</div><div><strong>${lesson.title}</strong><small>${lesson.duration} · ${lesson.difficulty} · ${lesson.source}</small></div><span>${icon("chevron")}</span></div></div>
        <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:24px"><button class="button button-primary" data-route="/lesson/${lesson.id}">Open guided lesson ${icon("arrow")}</button><button class="button button-secondary" data-route="/fix-now">Add more context</button></div>` : `
        <div class="diagnosis-section"><h3>Safe Handoff</h3><p>Do not continue with DIY instructions. Keep people away from the area and contact a licensed ${escapeHtml(fixCase.professional || "home professional")}. Prepare the photo and description you already added so the professional can triage faster.</p></div>
        <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:24px"><button class="button button-danger" data-route="/dashboard">Save incident to home history</button><button class="button button-secondary" data-route="/fix-now">Start a different assessment</button></div>`}
    </section>`;
  return appShell(content, "fix", "Assessment");
}

function analyzeLocally(description) {
  const text = description
    .toLowerCase()
    .replace(/\b(no|not|without|neither)\s+(visible\s+)?(gas|sparks?|smoke|active flooding|flooding)(\s+(or|and)\s+(gas|sparks?|smoke|active flooding|flooding))*/g, "");
  const redFlags = ["gas", "spark", "smoke", "main panel", "roof", "structural", "ceiling collapse", "flooding near", "asbestos"];
  if (redFlags.some((flag) => text.includes(flag))) {
    return {
      riskLevel: "red",
      title: "This should not continue as a DIY task",
      confidence: 94,
      summary: "The description includes a high-risk condition that requires an in-person professional assessment. Repairo will not provide repair steps for this situation.",
      professional: text.includes("gas") ? "gas technician or emergency gas service" : text.includes("roof") ? "roofer" : "licensed specialist",
      stopConditions: ["Do not touch, open or disassemble the affected system", "Keep other people away from the immediate area", "Use emergency services if the condition is active or worsening"],
    };
  }
  const wallMatch = ["wall", "drywall", "paint", "hole", "crack", "caulk"].some((word) => text.includes(word));
  return {
    riskLevel: "green",
    title: wallMatch ? "Likely a surface-level wall repair" : "Likely a common low-risk plumbing task",
    confidence: 82,
    summary: wallMatch
      ? "The description appears consistent with minor surface damage. Use the matched lesson, but stop if the crack is growing, damp or associated with movement."
      : "The description appears consistent with a common faucet or drain issue. Confirm the water can be shut off before following the matched lesson.",
    lessonId: wallMatch ? "repair-drywall" : "leaky-faucet",
    stopConditions: wallMatch
      ? ["The wall is wet or soft", "The crack is wide, diagonal or keeps returning", "The home may contain lead paint or asbestos material"]
      : ["The shutoff valve will not close", "Water is entering the wall or cabinet structure", "The fixture is heavily corroded or does not match the lesson"],
  };
}

let lastRoute = null;

function render() {
  const route = getRoute();
  if (route === "/demo") {
    updateState({ ...DEMO_PROFILE, answers: { ...DEMO_PROFILE.answers }, firstTask: null, gameReveal: null, score: null, commitDay: null, editingFromReview: false, selectedPlan: "annual" });
    updateState({ score: calculateScore() });
    location.replace(`#/quiz/${stepIndex("review")}`);
    return;
  }
  pendingAfter = null;
  if (route === "/") app.innerHTML = stepView(0);
  else if (route === "/about") app.innerHTML = landing();
  else if (route.startsWith("/quiz/")) app.innerHTML = stepView(Number(route.split("/").pop()) || 0);
  else if (route === "/result") app.innerHTML = resultView();
  else if (route === "/timeline") app.innerHTML = timelineView();
  else if (route === "/includes") app.innerHTML = includesView();
  else if (route === "/commit") app.innerHTML = commitView();
  else if (route === "/paywall") app.innerHTML = paywallView();
  else if (route === "/welcome") app.innerHTML = welcomeView();
  else if (route === "/dashboard") app.innerHTML = dashboardView();
  else if (route.startsWith("/module/")) app.innerHTML = moduleView(route.split("/").pop());
  else if (route.startsWith("/lesson/")) app.innerHTML = lessonView(route.split("/").pop());
  else if (route === "/fix-now") app.innerHTML = fixNowView();
  else if (route === "/diagnosis/loading") app.innerHTML = diagnosisLoadingView();
  else if (route === "/diagnosis") app.innerHTML = diagnosisView();
  else app.innerHTML = stepView(0);
  // Same-screen re-renders (selecting an answer) keep scroll position and skip the enter animation.
  if (route === lastRoute) document.querySelector(".fx main.fade")?.classList.remove("fade");
  else window.scrollTo({ top: 0, behavior: "instant" });
  lastRoute = route;
  bindEvents();
  if (pendingAfter) {
    const after = pendingAfter;
    pendingAfter = null;
    after();
  }
}

function goNextStep(index) {
  const reviewIndex = stepIndex("review");
  if (state.editingFromReview && index < reviewIndex) {
    navigate(`/quiz/${reviewIndex}`);
    return;
  }
  if (index < funnelSteps.length - 1) navigate(`/quiz/${index + 1}`);
  else navigate("/result");
}

function bindEvents() {
  document.querySelector('[data-action-change="first-task"]')?.addEventListener("change", (event) => {
    updateState({ firstTask: event.target.value });
    render();
  });
  document.querySelectorAll("[data-route]").forEach((element) => element.addEventListener("click", () => navigate(element.dataset.route)));
  document.querySelectorAll("[data-action]").forEach((element) => {
    element.addEventListener("click", async () => {
      const action = element.dataset.action;
      if (action === "start-quiz") navigate("/");
      if (action === "demo-dashboard") {
        updateState({ subscribed: true });
        navigate("/dashboard");
      }
      if (action === "select-option") {
        const answers = { ...state.answers, [element.dataset.question]: element.dataset.value };
        updateState({ answers, score: null });
        if (element.dataset.auto === "true") {
          render();
          const from = getRoute();
          setTimeout(() => { if (getRoute() === from) goNextStep(Number(element.dataset.index)); }, 260);
        } else render();
      }
      if (action === "toggle-option") {
        const value = element.dataset.value;
        const current = state.answers[element.dataset.question] || [];
        let next = current.includes(value) ? current.filter((item) => item !== value) : [...current.filter((item) => item !== "none"), value];
        if (value === "none" && !current.includes("none")) next = ["none"];
        updateState({ answers: { ...state.answers, [element.dataset.question]: next }, firstTask: null });
        render();
      }
      if (action === "quiz-back") {
        const index = Number(element.dataset.index);
        navigate(index <= 0 ? "/" : `/quiz/${index - 1}`);
      }
      if (action === "quiz-next") goNextStep(Number(element.dataset.index));
      if (action === "game-pick") {
        updateState({ answers: { ...state.answers, game: { ...(state.answers.game || {}), [element.dataset.game]: element.dataset.value } }, gameReveal: element.dataset.game });
        render();
      }
      if (action === "game-next") {
        updateState({ gameReveal: null });
        render();
      }
      if (action === "save-contact") {
        const name = document.querySelector("#lead-name")?.value.trim() || "";
        const email = document.querySelector("#lead-email")?.value.trim() || "";
        if (!name) return toast("Add your first name to personalize your plan.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast("Enter a valid email to save your plan.");
        updateState({ name, email });
        goNextStep(Number(element.dataset.index));
      }
      if (action === "edit-step") {
        updateState({ editingFromReview: true });
        navigate(`/quiz/${stepIndex(element.dataset.step)}`);
      }
      if (action === "finish-review") {
        updateState({ score: calculateScore(), primaryPain: state.answers.primaryPain || "save-money", editingFromReview: false });
        goNextStep(stepIndex("review"));
      }
      if (action === "fx-back") history.back();
      if (action === "commit-day") {
        updateState({ commitDay: element.dataset.value });
        navigate("/paywall");
      }
      if (action === "view-paywall") navigate("/paywall");
      if (action === "select-plan") {
        updateState({ selectedPlan: element.dataset.plan });
        render();
      }
      if (action === "activate-demo") {
        updateState({ subscribed: true });
        navigate("/welcome");
      }
      if (action === "toggle-maintenance") {
        const taskId = element.dataset.maintenance;
        const maintenanceDone = state.maintenanceDone.includes(taskId)
          ? state.maintenanceDone.filter((id) => id !== taskId)
          : [...state.maintenanceDone, taskId];
        updateState({ maintenanceDone });
        toast(maintenanceDone.includes(taskId) ? "Monthly check completed." : "Monthly check reopened.");
        render();
      }
      if (action === "mark-watched") {
        updateState({ completedLessons: [...new Set([...state.completedLessons, element.dataset.lesson])] });
        toast("Lesson marked as watched.");
        render();
      }
      if (action === "complete-practice") {
        updateState({ practicedLessons: [...new Set([...state.practicedLessons, element.dataset.lesson])] });
        toast("Practice completed. Add verification when you have a real result.");
        render();
      }
      if (action === "verify-outcome") {
        updateState({ verifiedLessons: [...new Set([...state.verifiedLessons, element.dataset.lesson])], completedLessons: [...new Set([...state.completedLessons, element.dataset.lesson])] });
        toast("Outcome verified for the demo. Skill progress updated.");
        render();
      }
      if (action === "send-tutor") {
        const input = document.querySelector("#tutor-input");
        if (!input?.value.trim()) return;
        const lesson = lessons.find((item) => item.id === element.dataset.lesson);
        const userText = input.value.trim();
        const activeIssue = /(right now|currently|leaking|dripping|broken|happening|today)/i.test(userText);
        const chats = [...(state.aiChats[lesson.id] || []), { role: "user", text: userText }, { role: "assistant", text: activeIssue ? "It sounds like you may have an active home issue. I can carry this context into Fix Now, where Repairo will assess risk before recommending a lesson." : `For this lesson, the key is to keep the situation within the demonstrated scope and preserve every safety checkpoint. ${lesson.risk === "Amber" ? "Because this is an Amber lesson, stop if your setup differs from the video." : "If anything does not match, pause and reassess before continuing."}` }];
        updateState({ aiChats: { ...state.aiChats, [lesson.id]: chats } });
        render();
      }
      if (action === "analyze-issue") {
        const description = document.querySelector("#issue-description")?.value.trim();
        const location = document.querySelector("#issue-location")?.value.trim();
        if (!description) {
          toast("Describe one specific issue before continuing.");
          return;
        }
        navigate("/diagnosis/loading");
        let result;
        try {
          const response = await fetch("/api/diagnose", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ description, location, image: pendingPhoto, skillProfile: { score: state.score, quizPassed: state.quizPassed, verifiedLessons: state.verifiedLessons } }),
          });
          if (!response.ok) throw new Error("AI endpoint not configured");
          result = await response.json();
        } catch {
          result = analyzeLocally(description);
        }
        updateState({ fixCase: result, fixDraft: "" });
        setTimeout(() => navigate("/diagnosis"), 900);
      }
    });
  });

  const photoInput = document.querySelector("#issue-photo");
  photoInput?.addEventListener("change", () => {
    const file = photoInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      pendingPhoto = reader.result;
      const content = document.querySelector("#upload-content");
      if (content) content.innerHTML = `<img class="upload-preview" src="${reader.result}" alt="Uploaded issue" />`;
    };
    reader.readAsDataURL(file);
  });
}

window.addEventListener("hashchange", render);
window.addEventListener("DOMContentLoaded", render);
