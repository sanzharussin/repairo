# Repairo — AI home-repair learning app

**Live demo:** https://repairo-inky.vercel.app

Repairo helps homeowners decide between a safe DIY fix and calling a professional, then teaches practical home skills through short video lessons and verified real-world repairs.

Built **solo in 24 hours** for **Business Cup 2.0** (product challenge, November 2026).

**Stack:** vanilla JavaScript, HTML/CSS, Vercel Serverless Functions, xAI Grok API (provider-agnostic: OpenAI / Anthropic / xAI)

## Highlights

- **Full product loop in one day:** onboarding quiz → personalized Home Skills Score → paywall → video lessons → photo-based repair verification.
- **Two-layer AI safety gate:** deterministic hazard rules (gas, electrical, structural, flooding) run *before* the model call; model output is schema-validated and can never override a hard "stop and call a pro" result.
- **Provider-agnostic AI endpoint:** switch between OpenAI, Anthropic and xAI with environment variables; API keys stay server-side; graceful fallback when the provider is unavailable.
- **No build step:** static front end plus one serverless function, deployable to Vercel in one click.

## What works

- Ten-question personalized onboarding and pain-specific result screen.
- One membership with 1-, 3- and 12-month options.
- Member dashboard and Home Skills Score.
- Plumbing Basics and Walls & Painting Basics libraries.
- Embedded official YouTube videos; no video files are copied or re-hosted.
- A flagship leaky-faucet lesson and drywall lesson with knowledge/practice states.
- Photo-based outcome verification interaction.
- Contextual AI Tutor interaction in My Learn.
- Fix Now with deterministic safety rules, Green/Amber/Red assessments and Safe Handoff.
- Provider-neutral serverless AI endpoint with xAI Grok 4.7 selected for the judging build.

## Run locally

Serve the folder as a static site:

```bash
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173`. A basic static server will not execute the `/api/diagnose` serverless function, so Fix Now intentionally uses its browser-side deterministic fallback locally.

## Deploy to Vercel

The repository has no build step. Import this directory as a new Vercel project or deploy it with the Vercel CLI. Keep the previous Repairo deployment online until the new production URL has passed the final demo check.

### AI environment variables

Set one provider and model in Vercel. API keys stay server-side and are never exposed to the browser.

OpenAI:

```text
AI_PROVIDER=openai
AI_MODEL=<selected vision-capable model>
OPENAI_API_KEY=<secret>
```

Anthropic:

```text
AI_PROVIDER=anthropic
AI_MODEL=<selected vision-capable model>
ANTHROPIC_API_KEY=<secret>
```

xAI — selected configuration:

```text
AI_PROVIDER=xai
AI_MODEL=grok-4.7
XAI_API_KEY=<secret>
```

If these variables are absent or the provider is temporarily unavailable, the API returns a clearly limited deterministic assessment rather than failing the demo.

## Safety architecture

The model is not the only safety layer. A deterministic pre-check blocks explicit gas, active electrical, structural, roof, major flooding and hazardous-material conditions before an AI call. AI output is schema-validated, can only match two allow-listed lessons, and cannot override a hard Red assessment.

This remains decision support, not an in-person inspection. Production launch would require legal review, content review by qualified experts, observability, abuse testing, a professional-handoff directory and stronger image/privacy controls.

## Prototype content note

YouTube videos are embedded from official channels such as The Home Depot and This Old House for the private judging prototype. Before a public commercial launch, replace the prototype catalog with licensed, commissioned or explicitly partner-approved content and complete a source-by-source rights review.
