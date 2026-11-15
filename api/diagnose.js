const ALLOWED_LESSONS = new Set(["leaky-faucet", "repair-drywall"]);

const SAFETY_RULES = [
  { pattern: /\b(gas leak|gas smell|smell(s|ing)? gas|hissing gas)\b/i, professional: "emergency gas service" },
  { pattern: /\b(sparks?|arcing|smoke|burning smell)\b/i, professional: "licensed electrician or emergency service" },
  { pattern: /\b(main (electrical )?panel|service panel)\b/i, professional: "licensed electrician" },
  { pattern: /\b(roof leak|on the roof|roof damage)\b/i, professional: "qualified roofer" },
  { pattern: /\b(structural|foundation movement|ceiling collapse|load[- ]bearing)\b/i, professional: "structural professional" },
  { pattern: /\b(asbestos|lead dust|black mold)\b/i, professional: "qualified remediation professional" },
  { pattern: /\b(flooding near (a |the )?(outlet|wiring|electricity|panel))\b/i, professional: "emergency service and licensed electrician" },
];

const SYSTEM_PROMPT = `You are Repairo's home-task triage assistant for US homeowners.
Your job is decision support, not an in-person inspection. Be conservative.
Return ONLY valid JSON with this exact shape:
{"riskLevel":"green|amber|red","title":"short title","confidence":0,"summary":"2 short sentences","lessonId":"leaky-faucet|repair-drywall|null","professional":"short professional type or null","stopConditions":["condition 1","condition 2","condition 3"]}

Rules:
- Red: gas, active electrical danger, structural movement, roof work, major flooding, suspected hazardous materials, or anything requiring a license.
- Amber: missing information, setup mismatch, corrosion, hidden damage, height, uncertain shutoff, or a task beyond the two available prototype lessons. Do not provide repair steps.
- Green: only a clearly matched, low-risk leaky-faucet or minor drywall-patch situation with a safe shutoff/setup.
- Never invent facts from an unclear photo. Missing evidence lowers confidence and should produce amber.
- The only allowed lesson IDs are leaky-faucet and repair-drywall.`;

function hardSafetyResult(description) {
  const match = SAFETY_RULES.find((rule) => {
    const hazard = description.match(rule.pattern);
    if (!hazard || hazard.index == null) return false;

    // Treat a hazard as negated only inside its current clause. This handles
    // natural input such as "No flooding, sparks, or gas smell" without
    // hiding a real warning in "No flooding, but I smell gas".
    const beforeHazard = description.slice(Math.max(0, hazard.index - 80), hazard.index);
    const currentClause = beforeHazard.split(/[.!?;]|\b(?:but|however|although|except)\b/i).at(-1) || "";
    return !/\b(?:no|not|without|neither|none|deny|denies|denied)\b/i.test(currentClause);
  });
  if (!match) return null;
  return {
    riskLevel: "red",
    title: "Stop and use a qualified professional",
    confidence: 99,
    summary: "A hard safety rule was triggered by the information provided. Repairo will not provide DIY repair steps for this situation.",
    lessonId: null,
    professional: match.professional,
    stopConditions: [
      "Do not touch, open or disassemble the affected system",
      "Keep other people away from the immediate area",
      "Use emergency services if the condition is active or worsening",
    ],
    mode: "hard-safety-rule",
  };
}

function deterministicAssessment(description) {
  const text = description.toLowerCase();
  const isWall = /\b(wall|drywall|small hole|paint chip|minor crack)\b/.test(text);
  const isFaucet = /\b(faucet|tap|drip|dripping)\b/.test(text);
  if (!isWall && !isFaucet) {
    return {
      riskLevel: "amber",
      title: "More context is needed before you continue",
      confidence: 58,
      summary: "This issue does not clearly match either of the two guided prototype lessons. Repairo needs a closer description or a qualified in-person assessment before recommending a DIY path.",
      lessonId: null,
      professional: "qualified local home professional",
      stopConditions: ["The affected area is wet, hot, moving or worsening", "A safe shutoff cannot be confirmed", "The situation differs from the available guided lesson"],
      mode: "deterministic-fallback",
    };
  }
  return {
    riskLevel: "green",
    title: isWall ? "Likely a minor surface repair" : "Likely a common faucet issue",
    confidence: 78,
    summary: isWall
      ? "The description appears consistent with minor surface damage. Confirm that the wall is dry and stable before opening the matched lesson."
      : "The description appears consistent with a common faucet drip. Confirm that the local water shutoff works before opening the matched lesson.",
    lessonId: isWall ? "repair-drywall" : "leaky-faucet",
    professional: null,
    stopConditions: isWall
      ? ["The wall is wet or soft", "The crack is widening or keeps returning", "Hazardous material may be present"]
      : ["The shutoff valve will not close", "Water is entering the wall or cabinet", "The fixture is heavily corroded or differs from the lesson"],
    mode: "deterministic-fallback",
  };
}

function parseDataUrl(image) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(image || "");
  return match ? { mediaType: match[1], data: match[2] } : null;
}

async function callResponsesProvider({ provider, apiKey, model, description, location, image, skillProfile }) {
  const baseUrl = provider === "xai" ? "https://api.x.ai/v1" : "https://api.openai.com/v1";
  const userContent = [
    { type: "input_text", text: JSON.stringify({ description, location, skillProfile }) },
  ];
  if (image) userContent.unshift({ type: "input_image", image_url: image, detail: "high" });
  const response = await fetch(`${baseUrl}/responses`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      store: false,
      temperature: provider === "xai" ? 0.7 : 0.2,
      input: [
        { role: "system", content: [{ type: "input_text", text: SYSTEM_PROMPT }] },
        { role: "user", content: userContent },
      ],
    }),
  });
  if (!response.ok) {
    const errorBody = (await response.text()).replace(/\s+/g, " ").slice(0, 320);
    throw new Error(`${provider} returned ${response.status}: ${errorBody}`);
  }
  const payload = await response.json();
  return payload.output
    ?.flatMap((item) => item.content || [])
    .find((item) => item.type === "output_text")
    ?.text;
}

async function callAnthropic({ apiKey, model, description, location, image, skillProfile }) {
  const content = [{ type: "text", text: `${SYSTEM_PROMPT}\n\nUser context:\n${JSON.stringify({ description, location, skillProfile })}` }];
  const parsedImage = parseDataUrl(image);
  if (parsedImage) content.push({ type: "image", source: { type: "base64", media_type: parsedImage.mediaType, data: parsedImage.data } });
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model, max_tokens: 700, messages: [{ role: "user", content }] }),
  });
  if (!response.ok) throw new Error(`anthropic returned ${response.status}`);
  const payload = await response.json();
  return payload.content?.find((item) => item.type === "text")?.text;
}

function extractJson(text) {
  if (!text) throw new Error("empty model response");
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("model did not return JSON");
  return JSON.parse(match[0]);
}

function validateAssessment(result) {
  const riskLevel = ["green", "amber", "red"].includes(result.riskLevel) ? result.riskLevel : "amber";
  const lessonId = riskLevel === "green" && ALLOWED_LESSONS.has(result.lessonId) ? result.lessonId : null;
  return {
    riskLevel,
    title: String(result.title || "More context is needed"),
    confidence: Math.max(0, Math.min(100, Number(result.confidence) || 50)),
    summary: String(result.summary || "Repairo could not confidently match this situation to a safe guided lesson."),
    lessonId,
    professional: result.professional ? String(result.professional) : null,
    stopConditions: Array.isArray(result.stopConditions) ? result.stopConditions.slice(0, 4).map(String) : ["The situation changes or worsens", "A safe shutoff cannot be confirmed", "Your setup differs from the lesson"],
    mode: "ai-assisted",
  };
}

export default async function handler(request, response) {
  if (request.method !== "POST") return response.status(405).json({ error: "Method not allowed" });
  const { description = "", location = "", image = null, skillProfile = {} } = request.body || {};
  if (typeof description !== "string" || description.trim().length < 12) return response.status(400).json({ error: "Please provide a specific description." });

  const safetyResult = hardSafetyResult(description);
  if (safetyResult) return response.status(200).json(safetyResult);

  const provider = String(process.env.AI_PROVIDER || (process.env.XAI_API_KEY ? "xai" : "")).toLowerCase();
  const model = process.env.AI_MODEL || (provider === "xai" ? "grok-4.7" : "");
  const rawApiKey = provider === "anthropic" ? process.env.ANTHROPIC_API_KEY : provider === "xai" ? process.env.XAI_API_KEY : process.env.OPENAI_API_KEY;
  const apiKey = rawApiKey
    ?.trim()
    .replace(/^Bearer\s+/i, "")
    .replace(/^(["'])(.*)\1$/, "$2");
  if (!provider || !model || !apiKey) return response.status(200).json(deterministicAssessment(description));

  try {
    const args = { provider, apiKey, model, description, location, image, skillProfile };
    const raw = provider === "anthropic" ? await callAnthropic(args) : await callResponsesProvider(args);
    return response.status(200).json(validateAssessment(extractJson(raw)));
  } catch (error) {
    const fallback = deterministicAssessment(description);
    const providerError = error instanceof Error ? error.message : "AI provider unavailable";
    console.error("AI provider unavailable", { provider, model, providerError });
    return response.status(200).json({ ...fallback, fallbackReason: providerError });
  }
}
