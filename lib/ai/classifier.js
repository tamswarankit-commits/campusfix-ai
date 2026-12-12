// CampusFix AI engine.
// 1. Category      -> Naive Bayes ML model (always available, free, offline)
//                     or Google Gemini LLM when GEMINI_API_KEY is set.
// 2. Priority      -> urgency detection from keywords + category rules.
// 3. Department    -> automatic routing based on the category.
// 4. Summary       -> short auto-generated summary for the admin.
// 5. Duplicates    -> finds similar open complaints (text similarity).

import { NaiveBayesClassifier, tokenize } from "./naiveBayes.js";
import { TRAINING_DATA } from "./dataset.js";
import { CATEGORIES, CATEGORY_DEPARTMENT, PRIORITIES } from "./constants.js";

// Train once when the module loads (takes a few milliseconds).
const model = new NaiveBayesClassifier().train(TRAINING_DATA);

// ---------------------------------------------------------------- priority
const PRIORITY_RULES = [
  {
    level: "Critical",
    words: [
      "fire", "smoke", "spark", "sparks", "shock", "short circuit", "electrocut", "injur",
      "accident", "bleeding", "gas leak", "collapse", "ragging", "harass", "assault",
      "food poisoning", "emergency", "unconscious", "snake", "flood",
    ],
  },
  {
    level: "High",
    words: [
      "urgent", "immediately", "asap", "dangerous", "unsafe", "theft", "stolen", "burst",
      "no water", "no electricity", "power cut", "exam", "insect", "since days", "for days",
      "hanging", "overflow", "not working since", "whole hostel", "entire floor", "all students",
      "hall ticket",
    ],
  },
  {
    level: "Low",
    words: ["suggestion", "request", "feedback", "would like", "kindly consider", "query", "lost"],
  },
];

const CATEGORY_BASE_PRIORITY = {
  "Security & Safety": "High",
  Electrical: "Medium",
  "Plumbing & Water": "Medium",
  "Mess & Canteen": "Medium",
  Other: "Low",
};

export function detectPriority(text, category) {
  const lower = String(text || "").toLowerCase();
  for (const rule of PRIORITY_RULES) {
    const hit = rule.words.find((w) => lower.includes(w));
    if (hit) return { priority: rule.level, reason: `Detected urgency keyword "${hit}"` };
  }
  const base = CATEGORY_BASE_PRIORITY[category] || "Medium";
  return { priority: base, reason: `Default priority for ${category}` };
}

// ---------------------------------------------------------------- summary
export function makeSummary(title, description) {
  const text = `${description || title || ""}`.replace(/\s+/g, " ").trim();
  const first = text.split(/(?<=[.!?])\s/)[0] || text;
  return first.length > 120 ? first.slice(0, 117) + "..." : first;
}

function topKeywords(text, limit = 5) {
  const counts = {};
  for (const t of tokenize(text)) if (t.length > 3) counts[t] = (counts[t] || 0) + 1;
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([w]) => w);
}

// ---------------------------------------------------------------- local ML
export function classifyLocal({ title = "", description = "", location = "" }) {
  const text = `${title} ${title} ${description} ${location}`; // title counted twice = more weight
  const ranked = model.predict(text);
  let { category, probability } = ranked[0];

  // If the model has never seen any of these words, it is only guessing.
  if (model.knownWordCount(text) === 0) {
    category = "Other";
    probability = 0.3;
  }

  const { priority, reason } = detectPriority(`${title} ${description}`, category);
  return {
    category,
    confidence: Number(probability.toFixed(3)),
    priority,
    priorityReason: reason,
    department: CATEGORY_DEPARTMENT[category],
    summary: makeSummary(title, description),
    keywords: topKeywords(`${title} ${description}`),
    alternatives: ranked.slice(1, 3).map((r) => ({
      category: r.category,
      confidence: Number(r.probability.toFixed(3)),
    })),
    source: "Naive Bayes ML model (built-in)",
  };
}

// ---------------------------------------------------------------- Gemini LLM
async function classifyWithGemini({ title, description, location }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const prompt = `You are the complaint triage assistant of a college campus.
Classify the student's complaint.

Allowed categories: ${CATEGORIES.join(", ")}
Allowed priorities: ${PRIORITIES.join(", ")} (Critical = danger to life/safety, High = affects many students or urgent, Medium = normal issue, Low = suggestion/minor)

Complaint title: ${title}
Complaint description: ${description}
Location: ${location}

Reply ONLY with JSON in this exact shape:
{"category": "<one allowed category>", "priority": "<one allowed priority>", "confidence": <number 0-1>, "summary": "<one sentence, max 20 words>", "reason": "<why this priority, max 15 words>"}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
      signal: AbortSignal.timeout(10000),
    }
  );
  if (!res.ok) throw new Error(`Gemini API error ${res.status}`);
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  const json = JSON.parse(raw.replace(/```json|```/g, "").trim());
  if (!CATEGORIES.includes(json.category)) throw new Error("Gemini returned an unknown category");
  if (!PRIORITIES.includes(json.priority)) json.priority = "Medium";
  return { ...json, model: modelName };
}

// ---------------------------------------------------------------- main entry
export async function analyzeComplaint(input) {
  const local = classifyLocal(input);
  if (!process.env.GEMINI_API_KEY) return local;

  try {
    const llm = await classifyWithGemini(input);
    return {
      ...local,
      category: llm.category,
      confidence: Number(Math.min(1, Math.max(0, Number(llm.confidence) || 0.9)).toFixed(3)),
      priority: llm.priority,
      priorityReason: llm.reason || local.priorityReason,
      department: CATEGORY_DEPARTMENT[llm.category],
      summary: llm.summary || local.summary,
      source: `Google Gemini (${llm.model})`,
    };
  } catch (err) {
    console.warn("[AI] Gemini unavailable, using built-in model:", err.message);
    return local;
  }
}

// ---------------------------------------------------------------- duplicates
// Jaccard similarity between word sets: |A ∩ B| / |A ∪ B|
export function similarity(a, b) {
  const A = new Set(tokenize(a));
  const B = new Set(tokenize(b));
  if (!A.size || !B.size) return 0;
  let common = 0;
  for (const w of A) if (B.has(w)) common++;
  return common / (A.size + B.size - common);
}

export function findDuplicate(newComplaint, openComplaints, threshold = 0.35) {
  const text = `${newComplaint.title} ${newComplaint.description} ${newComplaint.location}`;
  let best = null;
  for (const c of openComplaints) {
    if (c.category !== newComplaint.category) continue;
    const score = similarity(text, `${c.title} ${c.description} ${c.location}`);
    if (score >= threshold && (!best || score > best.score)) best = { id: c.id, ticket: c.ticket, score };
  }
  return best;
}
