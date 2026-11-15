# Repairo — Claude handoff

Last updated: 2026-11-15 (Asia/Almaty)

## 1. Mission and deadline

Repairo is a 24-hour Business Cup prototype for US homeowners. The required submission is:

- a live browser product;
- a public GitHub repository;
- a pitch deck of no more than 10 slides;
- a five-minute pitch followed by two minutes of Q&A.

The judging weights are product and engineering (40%), value and retention (20%), problem and user (15%), business potential (15%), and originality (10%). A working end-to-end product matters more than breadth.

## 2. Canonical product thesis

Repairo helps a homeowner choose correctly between safe DIY and calling a professional, then builds practical home skills through video-led learning and verified real-world outcomes.

Core narrative for the jury:

> Savings attract -> personalization explains the value -> membership opens the plan -> the first verified repair activates -> skills and maintenance retain -> AI assists in context -> simple paid gigs are only a future aspiration.

Positioning lines:

> Fix the problem you have today. Build the skills that prevent the next one.

> YouTube shows you how. Repairo helps make sure you did it the right way.

> If you can fix it safely, Repairo guides you. If you should not, Repairo tells you when to stop and which type of professional to call.

Do not position the product as an infallible virtual handyman, a home inspection, or a professional qualification.

## 3. Canonical journey

```text
Attraction
  -> Quiz
  -> Primary Pain Identified
  -> Home Skills Score
  -> Personalized Result and Plan Preview
  -> Paywall
  -> Dashboard
  -> My Learn or Fix Now
  -> Lesson or Risk Diagnosis
  -> Verification
  -> Skill Profile Updated
```

Primary Pain is part of the quiz logic and must not be lost. The supported motivations are saving money, saving time, building confidence, maintaining the home, and future earning interest. The same Home Skills Score should be framed differently depending on the detected pain.

## 4. Product rules already agreed

- Use one membership that includes both My Learn and Fix Now. Do not create two subscriptions.
- Pricing shown in the prototype: 1 month $14.99, 3 months $34.99, 12 months $89.99.
- No artificial daily or weekly lesson limits.
- No paid boost that bypasses safety prerequisites.
- Learning paths are guided, not artificially locked. Urgent relevant content should be accessible to members.
- Retention comes from the next useful goal, maintenance responsibility, progress, task history, and verified outcomes—not from ten locked folders.
- Gamification should add value: Home Skills Score, weekly goal/streak, maintenance checklist, bonus workshop, certificate, or expanded plan. Avoid streak discounts that erode ARPU.
- Earning potential is tertiary: first save money at home, then verify safe skills, then optionally show a path to simple paid gigs. Never promise a profession or licensed work.
- Safety guidance and a stop/call-professional recommendation must never be hidden behind a paywall.
- A first successful repair means the first safe real-world task completed after purchase and verified with a checklist/photo. It is activation, not a free pre-paywall mini-lesson.

## 5. My Learn and AI Tutor

The core educational content is video, not AI. AI is a contextual assistant.

Lesson flow:

```text
Overview -> tools and safety -> video -> AI Tutor if needed -> quiz -> practical task when applicable -> verification -> progress update
```

If a user asks a normal learning question, the AI Tutor answers in the current lesson and the user remains in My Learn. If the user describes an active household problem, the tutor offers to switch to Fix Now while preserving context. A switch is optional, not automatic.

The Skill Profile distinguishes:

- quiz passed: conceptual knowledge;
- practical task completed: self-reported practice;
- verified outcome: strongest evidence available in this prototype.

Fix Now should use this history to choose between a full lesson, an abbreviated refresher, extra warnings, or professional handoff.

## 6. Fix Now

Fix Now is the member's task-oriented mode whenever a home issue appears. It is not a separate product or subscription.

Flow:

```text
Describe issue and optionally attach one photo
  -> deterministic hard-safety pre-check
  -> AI assessment using description, location, photo and Skill Profile
  -> Green / Amber / Red result
```

- Green: clearly matched low-risk task; open the relevant guided video lesson.
- Amber: more information, tools, setup confirmation, or an in-person assessment is needed; do not provide confident repair steps.
- Red: stop; identify the relevant qualified professional or emergency service and provide preventive learning only when appropriate.

After a successful real-world task, the matched lesson can be marked completed and the Home Skills Score updated. If it was already completed, provide a shorter refresher.

A single photo is input evidence, not proof of hidden conditions. The product must show stop conditions and must not claim absolute safety.

## 7. MVP content scope

Two modules are implemented:

1. Plumbing Basics.
2. Walls & Painting Basics.

The prototype embeds videos from official YouTube channels rather than copying or hosting files. This is acceptable for a private judging demo, but a public commercial launch needs licensed, commissioned, or partner-approved content and a source-by-source rights review.

The roadmap may later contain eight coherent skill areas: safety/tools, plumbing, electrical safety/simple replacements, walls/drywall, mounting/installation, doors/windows/hardware, appliances/preventive maintenance, and seasonal home maintenance. The jury demo should prioritize depth in the two working modules.

## 8. Current technical implementation

Stack:

- static `index.html`, `styles.css`, and `app.js`;
- Vercel serverless function `api/diagnose.js`;
- no framework and no build step;
- `vercel.json` configures deployment;
- `npm run check` performs JavaScript syntax checks.

The prototype currently implements:

- 10-question onboarding and pain-specific results;
- Home Skills Score and personalized plan;
- demo paywall and dashboard;
- two video libraries and flagship lessons;
- AI Tutor UI;
- photo-based verification interaction;
- Fix Now Green/Amber/Red UI and Safe Handoff;
- deterministic hard safety rules before the model call;
- schema validation and allow-listed lesson IDs after the model call;
- deterministic fallback when the provider is unavailable.

Production Vercel project: `aidark111/swift-ridge-3ebbbx6`.

Latest deployment created after the Grok secret was updated:

- deployment URL: `https://swift-ridge-3ebbbx6-8dka7xlgx-aidark111.vercel.app`
- stable project URL used previously: `https://swift-ridge-3ebbbx6-aidark111.vercel.app`

Vercel Production environment is configured with:

```text
AI_PROVIDER=xai
AI_MODEL=grok-4.7
XAI_API_KEY=<stored only in Vercel>
```

Never copy the API key into this repository, a prompt, a screenshot, or client-side JavaScript. The key was shared in chat and should be rotated after the event.

## 9. AI safety architecture

`api/diagnose.js` performs three layers:

1. deterministic pre-check for explicit gas, electrical, structural, roof, flooding, and hazardous-material risks;
2. model assessment with an exact JSON contract;
3. server-side validation that restricts results and lesson IDs.

The two current allow-listed lessons are `leaky-faucet` and `repair-drywall`. Explicit hazards cannot be downgraded by the model.

The most recent Vercel redeployment completed successfully. A final external API smoke test still needs to confirm that a safe faucet case returns `mode: ai-assisted` rather than `deterministic-fallback`. The previous local test could not resolve the Vercel hostname because the Codex shell had restricted DNS; this is not evidence of a production failure. Test from a normal browser/network or Vercel logs.

Before a public launch, remove `fallbackReason` from client responses, add authenticated users, storage, rate limits, observability, abuse tests, privacy/retention rules for images, expert content review, and legal review.

## 10. Business assumptions for the pitch

- US B2C homeowners, with an initial core around ages 32–45.
- Working hypothesis: blended ARPU around $9–10/month, gross margin 75–80%, paid lifetime around 14 months, contribution LTV roughly $95–112, and target CAC around $25–30 for LTV/CAC above 3x.
- These are pitch assumptions, not validated operating metrics.
- The broad US repair/improvement/maintenance market is context, not Repairo's direct TAM.

## 11. Immediate next actions

1. Run `npm run check`.
2. Smoke-test the live onboarding, paywall, dashboard, both modules, My Learn, Fix Now, and verification on mobile width.
3. Confirm Grok with a safe faucet description returns `mode: ai-assisted`.
4. Confirm an explicit gas-smell description returns `riskLevel: red` from `hard-safety-rule` without invoking AI.
5. If Grok fails, inspect Vercel runtime logs and verify the official xAI model name available to the key before changing product logic.
6. Remove `fallbackReason` from browser-visible production responses after debugging.
7. Create a public GitHub repository and push this local `main` branch.
8. Submit the GitHub URL, live URL, and final PDF deck.

## 12. Collaboration contract

Do not introduce new product features or change agreed logic silently. Explain the proposed change, rationale, jury impact, time cost, and risk before implementing it. Protect the working demo first; improvements must not break the canonical journey or safety layer.

