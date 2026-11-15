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

const quizQuestions = [
  {
    id: "primaryPain",
    title: "What would make Repairo most valuable to you?",
    description: "We’ll personalize your result around the outcome that matters most.",
    options: [
      { value: "save-money", title: "Spend less on simple repairs", subtitle: "Know which jobs you can safely handle yourself.", icon: "dollar" },
      { value: "save-time", title: "Stop wasting time searching", subtitle: "Get the right lesson without comparing ten videos.", icon: "clock" },
      { value: "confidence", title: "Become more capable at home", subtitle: "Build practical skills through a clear learning path.", icon: "target" },
      { value: "maintenance", title: "Prevent expensive problems", subtitle: "Learn what to check before something fails.", icon: "shield" },
    ],
  },
  {
    id: "confidence",
    title: "How confident are you with basic home repairs?",
    description: "Be honest — this changes how much guidance and verification we give you.",
    options: [
      { value: "none", title: "I usually call someone", subtitle: "Even for small issues.", icon: "user", points: 4 },
      { value: "low", title: "I can follow a clear tutorial", subtitle: "But I’m not always sure it’s safe.", icon: "play", points: 10 },
      { value: "medium", title: "I’ve completed a few repairs", subtitle: "I know the basics but still need guidance.", icon: "tools", points: 17 },
      { value: "high", title: "I’m comfortable with common tasks", subtitle: "I want to become more systematic.", icon: "wrench", points: 24 },
    ],
  },
  {
    id: "recentSpend",
    title: "How often have you paid for a small home task in the last year?",
    description: "This helps us estimate where new skills can create the fastest value.",
    options: [
      { value: "never", title: "Never", subtitle: "I usually postpone it or try myself.", icon: "calendar", points: 4 },
      { value: "once", title: "Once", subtitle: "One task needed outside help.", icon: "calendar", points: 8 },
      { value: "few", title: "Two to four times", subtitle: "Small repairs are becoming a pattern.", icon: "calendar", points: 12 },
      { value: "often", title: "Five or more times", subtitle: "I rely on professionals for most tasks.", icon: "calendar", points: 16 },
    ],
  },
  {
    id: "searchFriction",
    title: "What usually stops you from doing a repair yourself?",
    description: "Choose the biggest barrier, not every barrier.",
    options: [
      { value: "safety", title: "I don’t know if it’s safe", subtitle: "I’m afraid of making the problem worse.", icon: "shield" },
      { value: "instructions", title: "Instructions are inconsistent", subtitle: "Every video seems to show a different method.", icon: "learn" },
      { value: "tools", title: "I don’t know what tools I need", subtitle: "I want to prepare before I start.", icon: "tools" },
      { value: "time", title: "Finding the answer takes too long", subtitle: "Calling someone feels faster.", icon: "clock" },
    ],
  },
  {
    id: "tools",
    title: "Which tool setup best describes your home?",
    description: "Your plan will start with tasks you can realistically complete.",
    options: [
      { value: "none", title: "Almost no tools", subtitle: "Maybe a screwdriver and tape measure.", icon: "tools", points: 3 },
      { value: "starter", title: "A basic household kit", subtitle: "Hammer, screwdrivers, pliers and a wrench.", icon: "tools", points: 9 },
      { value: "drill", title: "Basic kit plus a drill", subtitle: "I can handle simple mounting work.", icon: "tools", points: 15 },
      { value: "equipped", title: "A well-equipped toolbox", subtitle: "I own several task-specific tools.", icon: "tools", points: 21 },
    ],
  },
  {
    id: "plumbing",
    title: "How familiar are you with basic plumbing?",
    description: "Think faucets, drains, toilets and water shutoff valves.",
    options: [
      { value: "none", title: "Completely new", subtitle: "I’m not sure where my shutoff valves are.", icon: "droplet", points: 2 },
      { value: "watched", title: "I’ve watched tutorials", subtitle: "But haven’t completed much myself.", icon: "play", points: 7 },
      { value: "simple", title: "I’ve completed a simple task", subtitle: "For example, a showerhead or drain stopper.", icon: "wrench", points: 13 },
      { value: "confident", title: "I handle common plumbing tasks", subtitle: "I know my limits and shutoff points.", icon: "shield", points: 20 },
    ],
  },
  {
    id: "walls",
    title: "How familiar are you with walls and painting?",
    description: "Think patching, preparation, caulking and applying a clean finish.",
    options: [
      { value: "none", title: "Completely new", subtitle: "I don’t know which materials to choose.", icon: "paint", points: 2 },
      { value: "watched", title: "I’ve watched someone do it", subtitle: "But I haven’t completed the full process.", icon: "play", points: 7 },
      { value: "simple", title: "I’ve painted or patched before", subtitle: "The result was usable, not perfect.", icon: "paint", points: 13 },
      { value: "confident", title: "I’m comfortable with the basics", subtitle: "I want better technique and consistency.", icon: "target", points: 20 },
    ],
  },
  {
    id: "learningTime",
    title: "How much time can you realistically invest each week?",
    description: "Repairo will build a plan you can actually maintain.",
    options: [
      { value: "15", title: "About 15 minutes", subtitle: "One focused micro-lesson.", icon: "clock" },
      { value: "30", title: "About 30 minutes", subtitle: "A lesson plus a short practice task.", icon: "clock" },
      { value: "60", title: "About one hour", subtitle: "Two lessons or a small project.", icon: "clock" },
      { value: "project", title: "I prefer project-based learning", subtitle: "I’ll make time when a real task appears.", icon: "target" },
    ],
  },
  {
    id: "learningStyle",
    title: "How do you learn practical skills best?",
    description: "This changes the balance between video, checklists and AI explanations.",
    options: [
      { value: "video", title: "Short video first", subtitle: "Show me the full process visually.", icon: "play" },
      { value: "steps", title: "Clear steps and checklists", subtitle: "I want a sequence I can follow beside the task.", icon: "check" },
      { value: "explain", title: "Explanations and context", subtitle: "I need to understand why each step matters.", icon: "message" },
      { value: "mixed", title: "A mix of all three", subtitle: "Video, steps and help when I get stuck.", icon: "spark" },
    ],
  },
  {
    id: "firstGoal",
    title: "Which skill would feel most useful first?",
    description: "Your first week will prioritize a fast, meaningful result.",
    options: [
      { value: "faucet", title: "Stop a small leak", subtitle: "Understand faucets, aerators and shutoff points.", icon: "droplet" },
      { value: "drain", title: "Clear a slow drain", subtitle: "Start with safe, non-destructive methods.", icon: "wrench" },
      { value: "drywall", title: "Patch and finish a wall", subtitle: "Turn visible damage into a clean surface.", icon: "paint" },
      { value: "paint", title: "Paint a room properly", subtitle: "Prepare, prime and apply an even finish.", icon: "paint" },
    ],
  },
];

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
  return `<a class="brand" href="#/"><span class="brand-mark">${icon("wrench")}</span><span>repairo</span></a>`;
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

function quizView(index) {
  const question = quizQuestions[index];
  if (!question) return resultView();
  const selected = state.answers[question.id];
  const progress = ((index + 1) / quizQuestions.length) * 100;
  return `
    <div class="funnel-shell">
      <header class="funnel-top">${brand()}<button class="icon-button" data-action="exit-quiz" aria-label="Close quiz">${icon("close")}</button></header>
      <div class="funnel-progress"><span style="width:${progress}%"></span></div>
      <main class="funnel-body">
        <section class="quiz-card">
          <div class="question-number">Question ${index + 1} of ${quizQuestions.length}</div>
          <h1>${question.title}</h1>
          <p>${question.description}</p>
          <div class="option-list">
            ${question.options.map((option) => `
              <button class="option ${selected === option.value ? "selected" : ""}" data-action="select-option" data-question="${question.id}" data-value="${option.value}">
                <span class="option-icon">${icon(option.icon)}</span>
                <span><strong>${option.title}</strong><small>${option.subtitle}</small></span>
                <span class="radio"></span>
              </button>`).join("")}
          </div>
          <div class="quiz-actions">
            <button class="button button-ghost" data-action="quiz-back" data-index="${index}" ${index === 0 ? "disabled" : ""}>${icon("back")} Back</button>
            <button class="button button-primary" data-action="quiz-next" data-index="${index}" ${selected ? "" : "disabled"}>${index === quizQuestions.length - 1 ? "See my results" : "Continue"} ${icon("arrow")}</button>
          </div>
        </section>
      </main>
    </div>`;
}

function calculateScore() {
  const scoredIds = ["confidence", "tools", "plumbing", "walls"];
  let total = 0;
  let max = 0;
  scoredIds.forEach((id) => {
    const question = quizQuestions.find((item) => item.id === id);
    const option = question?.options.find((item) => item.value === state.answers[id]);
    total += option?.points || 0;
    max += Math.max(...(question?.options.map((item) => item.points || 0) || [1]));
  });
  return Math.max(18, Math.min(88, Math.round((total / max) * 100)));
}

function painCopy() {
  const copies = {
    "save-money": {
      label: "Your primary goal: spend less",
      title: "You’re closer to handling common repairs than you think.",
      body: "Your biggest opportunity is closing a few practical gaps that currently make simple tasks feel like paid-service jobs.",
    },
    "save-time": {
      label: "Your primary goal: save time",
      title: "The right answer should not require ten conflicting videos.",
      body: "Your plan focuses on faster task recognition, trusted guidance and knowing when a professional is the better decision.",
    },
    confidence: {
      label: "Your primary goal: build confidence",
      title: "Confidence comes from completed tasks, not endless watching.",
      body: "Your plan starts with low-risk wins and turns each verified outcome into a skill Repairo remembers.",
    },
    maintenance: {
      label: "Your primary goal: prevent problems",
      title: "A more capable homeowner notices issues earlier.",
      body: "Your plan combines core household skills with simple maintenance habits that reduce preventable surprises.",
    },
  };
  return copies[state.primaryPain] || copies["save-money"];
}

function resultView() {
  const score = state.score || calculateScore();
  const copy = painCopy();
  return `
    <div class="funnel-shell">
      <header class="funnel-top">${brand()}<span class="badge badge-green">Assessment complete</span></header>
      <main class="funnel-body" style="width:min(calc(100% - 36px),980px)">
        <div class="page-header">
          <div><div class="eyebrow">${copy.label}</div><h1>${copy.title}</h1><p>${copy.body}</p></div>
        </div>
        <div class="result-layout">
          <section class="result-card">
            <div class="card-kicker">Home Skills Score</div>
            <div class="result-score"><div><strong>${score}</strong><small>out of 100</small></div></div>
            <div class="badge badge-amber">Foundation level</div>
            <p class="section-copy" style="margin-top:12px">You have enough foundation to start safely, but your real-world experience is still uneven.</p>
          </section>
          <section class="plan-card">
            <div class="card-kicker">Your personalized first month</div>
            <h2 style="font-size:30px;margin:9px 0">Build one useful skill at a time.</h2>
            <ul class="plan-list">
              <li class="plan-item"><span class="plan-number">1</span><span><strong>Know your safety boundaries</strong><small>Locate shutoff points and learn the stop signs that should end a DIY task.</small></span></li>
              <li class="plan-item"><span class="plan-number">2</span><span><strong>Complete your first plumbing win</strong><small>Start with a relevant low-risk lesson based on your selected goal.</small></span></li>
              <li class="plan-item"><span class="plan-number">3</span><span><strong>Verify a real outcome</strong><small>Apply the skill at home and update your profile with a completed task.</small></span></li>
              <li class="plan-item"><span class="plan-number">4</span><span><strong>Add walls and painting fundamentals</strong><small>Build the second skill cluster without losing your plumbing progress.</small></span></li>
            </ul>
            <button class="button button-primary button-wide" style="margin-top:24px" data-action="view-paywall">Unlock my personalized plan ${icon("arrow")}</button>
          </section>
        </div>
      </main>
    </div>`;
}

function paywallView() {
  const plans = [
    { id: "monthly", name: "1 month", price: "$14.99", monthly: "$14.99 billed monthly", saving: "Flexible start" },
    { id: "quarterly", name: "3 months", price: "$34.99", monthly: "$11.66 per month", saving: "Save 22%" },
    { id: "annual", name: "12 months", price: "$89.99", monthly: "$7.50 per month", saving: "Save 50%", featured: true },
  ];
  return `
    <div class="funnel-shell">
      <header class="funnel-top">${brand()}<span class="badge">Secure demo checkout</span></header>
      <main class="funnel-body" style="width:min(calc(100% - 36px),920px)">
        <section class="quiz-card">
          <div class="eyebrow">One membership. Two ways to be ready.</div>
          <h1>Learn over time. Fix what appears.</h1>
          <p>Every plan includes My Learn, Fix Now, AI guidance, both learning modules and skill verification.</p>
          <div class="pricing-grid">
            ${plans.map((plan) => `
              <button class="price-card ${plan.featured ? "featured" : ""} ${state.selectedPlan === plan.id ? "selected" : ""}" data-action="select-plan" data-plan="${plan.id}">
                ${plan.featured ? '<span class="best-value">Best value</span>' : ""}
                <h3>${plan.name}</h3>
                <div class="price">${plan.price}</div>
                <div class="price-monthly">${plan.monthly}</div>
                <span class="price-saving">${plan.saving}</span>
              </button>`).join("")}
          </div>
          <ul class="check-list" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:24px">
            <li class="check-item"><span class="check-icon">${icon("check")}</span><span><strong>Personalized skill plan</strong></span></li>
            <li class="check-item"><span class="check-icon">${icon("check")}</span><span><strong>Fix Now decision support</strong></span></li>
            <li class="check-item"><span class="check-icon">${icon("check")}</span><span><strong>30+ curated video lessons</strong></span></li>
            <li class="check-item"><span class="check-icon">${icon("check")}</span><span><strong>Verified progress tracking</strong></span></li>
          </ul>
          <button class="button button-accent button-wide" data-action="activate-demo">Continue with demo access ${icon("arrow")}</button>
          <p class="helper" style="text-align:center;margin-top:12px">No payment is collected in this Business Cup prototype.</p>
        </section>
      </main>
    </div>`;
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
      <div class="profile-mini"><div class="avatar">JD</div><div><strong>Jordan Davis</strong><small>Foundation level</small></div></div>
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
      <div><div class="eyebrow">Your home skill system</div><h1>Good morning, Jordan.</h1><p>One useful action this week is enough to keep your progress moving.</p></div>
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

function render() {
  const route = getRoute();
  if (route === "/") app.innerHTML = landing();
  else if (route.startsWith("/quiz/")) app.innerHTML = quizView(Number(route.split("/").pop()) || 0);
  else if (route === "/result") app.innerHTML = resultView();
  else if (route === "/paywall") app.innerHTML = paywallView();
  else if (route === "/dashboard") app.innerHTML = dashboardView();
  else if (route.startsWith("/module/")) app.innerHTML = moduleView(route.split("/").pop());
  else if (route.startsWith("/lesson/")) app.innerHTML = lessonView(route.split("/").pop());
  else if (route === "/fix-now") app.innerHTML = fixNowView();
  else if (route === "/diagnosis/loading") app.innerHTML = diagnosisLoadingView();
  else if (route === "/diagnosis") app.innerHTML = diagnosisView();
  else app.innerHTML = landing();
  window.scrollTo(0, 0);
  bindEvents();
}

function bindEvents() {
  document.querySelectorAll("[data-route]").forEach((element) => element.addEventListener("click", () => navigate(element.dataset.route)));
  document.querySelectorAll("[data-action]").forEach((element) => {
    element.addEventListener("click", async () => {
      const action = element.dataset.action;
      if (action === "start-quiz") navigate("/quiz/0");
      if (action === "demo-dashboard") {
        updateState({ subscribed: true });
        navigate("/dashboard");
      }
      if (action === "exit-quiz") navigate("/");
      if (action === "select-option") {
        const answers = { ...state.answers, [element.dataset.question]: element.dataset.value };
        updateState({ answers });
        render();
      }
      if (action === "quiz-back") navigate(`/quiz/${Math.max(0, Number(element.dataset.index) - 1)}`);
      if (action === "quiz-next") {
        const index = Number(element.dataset.index);
        if (index < quizQuestions.length - 1) navigate(`/quiz/${index + 1}`);
        else {
          const primaryPain = state.answers.primaryPain || "save-money";
          const score = calculateScore();
          updateState({ primaryPain, score });
          navigate("/result");
        }
      }
      if (action === "view-paywall") navigate("/paywall");
      if (action === "select-plan") {
        updateState({ selectedPlan: element.dataset.plan });
        render();
      }
      if (action === "activate-demo") {
        updateState({ subscribed: true });
        navigate("/dashboard");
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
