import "dotenv/config";
import express, { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Modality, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRIMARY_MODEL = "gemini-3-flash-preview";
const FALLBACK_MODEL = "gemini-2.5-flash";
const TTS_MODEL = "gemini-2.5-flash-preview-tts";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

const LANGUAGE_LOCALE_MAP: Record<string, string> = {
  English: "en-IN",
  Hindi: "hi-IN",
  Bengali: "bn-IN",
  Marathi: "mr-IN",
  Tamil: "ta-IN",
  Telugu: "te-IN",
  Gujarati: "gu-IN",
  Kannada: "kn-IN",
};

const MAX_IMAGE_BASE64_CHARS = 20 * 1024 * 1024; // ~15MB decoded

function getGeminiClient(): GoogleGenAI {
  const rawKey = process.env.GEMINI_API_KEY || process.env.API_KEY || "";
  const apiKey = rawKey.trim().replace(/^["']|["']$/g, "");
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    const err = new Error("GEMINI_API_KEY is not configured in the Secrets panel.") as Error & {
      status?: number;
    };
    err.status = 503;
    throw err;
  }
  return new GoogleGenAI({ apiKey });
}

function classifyGeminiError(
  error: any,
  defaultMessage: string
): { status: number; message: string } {
  const rawMsg = typeof error?.message === "string" ? error.message : "";
  const lower = rawMsg.toLowerCase();
  const code = Number(error?.status || error?.code || 0);

  if (lower.includes("not configured in the secrets panel")) {
    return { status: 503, message: rawMsg };
  }
  if (
    lower.includes("invalid image") ||
    lower.includes("unsupported image") ||
    lower.includes("exceeds maximum")
  ) {
    return { status: 400, message: rawMsg };
  }
  if (
    code === 429 ||
    lower.includes("resource_exhausted") ||
    lower.includes("quota") ||
    lower.includes("rate limit")
  ) {
    return {
      status: 429,
      message:
        "Gemini API quota or rate limit reached. Wait a moment or update GEMINI_API_KEY in the Secrets panel.",
    };
  }
  if (
    code === 401 ||
    code === 403 ||
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("permission_denied") ||
    lower.includes("unauthenticated")
  ) {
    return {
      status: 401,
      message:
        "Invalid or unauthorized GEMINI_API_KEY. Please check or replace your key in the Secrets panel.",
    };
  }
  if (
    code === 503 ||
    lower.includes("unavailable") ||
    lower.includes("overloaded") ||
    lower.includes("high demand")
  ) {
    return {
      status: 503,
      message: "Gemini AI service is temporarily busy. Please try again in a few seconds.",
    };
  }
  if (code === 404 || lower.includes("not_found") || lower.includes("not found")) {
    return {
      status: 502,
      message: "Requested Gemini model is currently unavailable. Please try again.",
    };
  }
  return { status: 500, message: defaultMessage };
}

async function generateContentWithFallback(
  ai: GoogleGenAI,
  request: { contents: any; config?: Record<string, any> }
) {
  try {
    return await ai.models.generateContent({
      model: PRIMARY_MODEL,
      ...request,
    });
  } catch (primaryErr: any) {
    const rawMsg = typeof primaryErr?.message === "string" ? primaryErr.message : "";
    const lower = rawMsg.toLowerCase();
    const code = Number(primaryErr?.status || primaryErr?.code || 0);

    // Do not retry auth errors on fallback model
    if (
      code === 401 ||
      code === 403 ||
      lower.includes("api_key_invalid") ||
      lower.includes("api key not valid") ||
      lower.includes("permission_denied")
    ) {
      throw primaryErr;
    }

    console.warn(
      `Primary model (${PRIMARY_MODEL}) failed (status=${code}): ${rawMsg.slice(0, 200)}. Falling back to ${FALLBACK_MODEL}.`
    );

    const fallbackConfig = request.config ? { ...request.config } : undefined;
    if (fallbackConfig && "thinkingConfig" in fallbackConfig) {
      delete fallbackConfig.thinkingConfig;
    }

    return await ai.models.generateContent({
      model: FALLBACK_MODEL,
      contents: request.contents,
      config: fallbackConfig,
    });
  }
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function sanitizeConditions(value: unknown): string[] {
  if (!Array.isArray(value)) return ["General Wellness"];
  const cleaned = value
    .filter((item): item is string => typeof item === "string")
    .map((s) => s.trim().slice(0, 100))
    .filter(Boolean)
    .slice(0, 30);
  return cleaned.length > 0 ? cleaned : ["General Wellness"];
}

function parseValidatedDataUrl(dataUrl: unknown): { mimeType: string; data: string } | null {
  if (typeof dataUrl !== "string" || !dataUrl) return null;
  if (dataUrl.length > MAX_IMAGE_BASE64_CHARS) {
    throw new Error("Image payload exceeds maximum allowed size.");
  }
  const match = dataUrl.match(/^data:([^;]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    throw new Error("Invalid image data URL format.");
  }
  const mimeType = match[1].toLowerCase();
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    throw new Error(`Unsupported image MIME type: ${mimeType}`);
  }
  return {
    mimeType: mimeType === "image/jpg" ? "image/jpeg" : mimeType,
    data: match[2].replace(/\s+/g, ""),
  };
}

function stripJsonCodeFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed.replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
  }
  return trimmed;
}

function extractSafeGroundingSources(response: any): { title: string; uri: string }[] {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];
  const seen = new Set<string>();
  const sources: { title: string; uri: string }[] = [];

  for (const chunk of chunks) {
    const rawUri = chunk?.web?.uri;
    const rawTitle = chunk?.web?.title;
    if (typeof rawUri !== "string") continue;
    try {
      const parsed = new URL(rawUri);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") continue;
      const safeUri = parsed.toString();
      if (seen.has(safeUri)) continue;
      seen.add(safeUri);
      sources.push({
        uri: safeUri,
        title:
          typeof rawTitle === "string" && rawTitle.trim()
            ? rawTitle.trim().slice(0, 120)
            : parsed.hostname.replace(/^www\./, ""),
      });
    } catch {
      // Ignore invalid URLs
    }
  }
  return sources.slice(0, 5);
}

function pcmBase64ToWavBuffer(base64Pcm: string, sampleRate: number = 24000): Buffer {
  const pcmBuffer = Buffer.from(base64Pcm, "base64");
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([header, pcmBuffer]);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set("trust proxy", 1);
  app.use(express.json({ limit: "25mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  // 1. Analyze food label
  app.post("/api/ai/analyze", async (req: Request, res: Response) => {
    try {
      const {
        imageData,
        secondaryImageData,
        ingredientsText,
        conditions: rawConditions,
        language: rawLanguage,
        auditMode: rawAuditMode,
      } = req.body ?? {};

      const conditions = sanitizeConditions(rawConditions);
      const language = sanitizeString(rawLanguage, 40) || "English";
      const auditMode = rawAuditMode === "deep" ? "deep" : "fast";
      const cleanText = sanitizeString(ingredientsText, 16000);

      const primaryImage = imageData ? parseValidatedDataUrl(imageData) : null;
      const secondaryImage = secondaryImageData
        ? parseValidatedDataUrl(secondaryImageData)
        : null;

      if (!primaryImage && cleanText.length < 10) {
        res.status(400).json({
          error: "Provide either a valid label photo or at least 10 characters of ingredients text.",
        });
        return;
      }

      const ai = getGeminiClient();

      const systemInstruction = `
You are Swastha, an authoritative Indian chronic-care food label auditor.
You specialize in Indian packaged foods (FSSAI labels, INS/E-number additives, hidden sugars like maltodextrin/liquid glucose/dextrose, refined palmolein oil, refined wheat flour/maida, high sodium, emulsifiers, and direct allergens).

STRICT RULES:
1. Analyze ONLY the direct listed ingredients and nutrition facts.
2. CRITICAL: NEVER include cross-contamination warnings (such as "may contain trace amounts of...", "processed in a facility that handles...", or "manufactured on shared equipment"). Ignore all advisory trace/facility statements completely.
3. For every harmful element, ALWAYS use its complex chemical name or full additive designation (e.g., "Tertiary Butylhydroquinone (TBHQ / INS 319)", "Monosodium Glutamate (MSG / E621)", "Maltodextrin", "Hydrogenated Vegetable Oil (Trans Fat)") followed by a clear, simple explanation of why it harms the user's specific conditions.
4. Keep nutrient labels concise (e.g., "Added Sugar", "Sodium", "Carbohydrates", "Protein", "Dietary Fiber") with clean values (e.g., "14g", "680mg") and impact ("positive", "negative", "neutral").
5. If a product is genuinely safe ("green") for all selected conditions, return an empty warnings array [].
6. SAFE SWAPS RULE (CRITICAL): Suggest 3 simple, generic Indian whole-food or everyday food names ONLY — NEVER include any company, brand, or commercial product name! Keep swap names short and plain (e.g., "Roasted Makhana", "Roasted Chana", "Moong Dal Chilla", "Plain Curd with Chia Seeds", "Steamed Idli", "Fresh Coconut Water", "Ragi Malt"). NEVER write brand names like Farmley, Yogabar, Slurrp Farm, Amul, etc.
7. Provide ALL human-readable output fields (productName, summary, warnings, nutrient labels, alternatives, marketingClaimCheck) strictly in ${language}.
`;

      const hasFrontAndBack = Boolean(primaryImage && secondaryImage);
      const prompt = `
Analyze this food product specifically for a user managing these health conditions/allergies: ${conditions.join(", ")}.
${cleanText ? `\nPasted Product / Ingredient Details:\n"""\n${cleanText}\n"""\n` : ""}
${
  hasFrontAndBack
    ? "\nTwo photos are provided: the ingredients/nutrition label AND the front-of-pack packaging. Compare any front-of-pack marketing claims against the actual ingredient list and populate marketingClaimCheck."
    : "\nIf any marketing claim is visible on the label/text that contradicts the actual ingredients, populate marketingClaimCheck; otherwise set marketingClaimCheck.isMisleading to false with empty strings."
}

Requirements:
- rating: "green" (safe), "yellow" (caution), or "red" (harmful/avoid) relative to [${conditions.join(", ")}].
- summary: A punchy, ultra-clear 1-sentence verdict (max 15 words) in ${language}.
- warnings: Array of complex chemical names + simple plain-language explanations (empty [] if rating is "green"). NEVER include cross-contamination or "may contain" warnings.
- nutrients: Top 4 most relevant nutritional values for these conditions (label, value, impact).
- alternatives: 3 simple, generic Indian food swaps (NO company or brand names, e.g., "Roasted Makhana", "Roasted Chana", "Sprouted Moong") tailored to these conditions, written in ${language}.
- Return valid JSON strictly matching the schema.
`;

      const parts: any[] = [{ text: prompt }];
      if (primaryImage) parts.push({ inlineData: primaryImage });
      if (secondaryImage) parts.push({ inlineData: secondaryImage });

      const thinkingLevel = auditMode === "deep" ? ThinkingLevel.HIGH : ThinkingLevel.LOW;

      const response = await generateContentWithFallback(ai, {
        contents: { parts },
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              productName: { type: Type.STRING },
              rating: { type: Type.STRING, enum: ["green", "yellow", "red"] },
              summary: { type: Type.STRING },
              warnings: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ["name", "explanation"],
                },
              },
              nutrients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.STRING },
                    impact: { type: Type.STRING, enum: ["positive", "negative", "neutral"] },
                  },
                  required: ["label", "value", "impact"],
                },
              },
              alternatives: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: {
                      type: Type.STRING,
                      description:
                        "Simple generic food name only (e.g., Roasted Makhana). Never a brand or company name.",
                    },
                    reason: { type: Type.STRING },
                  },
                  required: ["name", "reason"],
                },
              },
              marketingClaimCheck: {
                type: Type.OBJECT,
                properties: {
                  claim: { type: Type.STRING },
                  reality: { type: Type.STRING },
                  isMisleading: { type: Type.BOOLEAN },
                },
                required: ["claim", "reality", "isMisleading"],
              },
            },
            required: ["productName", "rating", "summary", "warnings", "nutrients", "alternatives"],
          },
        },
      });

      const text = response.text;
      if (!text) {
        res.status(502).json({ error: "No response received from AI model." });
        return;
      }

      const parsed = JSON.parse(stripJsonCodeFences(text));
      if (parsed.rating === "green") {
        parsed.warnings = [];
      }
      if (parsed.marketingClaimCheck && !parsed.marketingClaimCheck.isMisleading) {
        parsed.marketingClaimCheck = null;
      }

      res.json(parsed);
    } catch (error: any) {
      console.error("Server /api/ai/analyze error:", error?.message || error);
      const { status, message } = classifyGeminiError(
        error,
        "Failed to analyze food label. Please try again."
      );
      res.status(status).json({ error: message });
    }
  });

  // 2. Translate an existing scan result into the newly selected language
  app.post("/api/ai/translate-result", async (req: Request, res: Response) => {
    try {
      const result = req.body?.result;
      const language = sanitizeString(req.body?.language, 40) || "English";

      if (!result || typeof result !== "object") {
        res.status(400).json({ error: "Scan result is required." });
        return;
      }

      const payloadToTranslate = {
        productName: sanitizeString(result.productName, 200),
        summary: sanitizeString(result.summary, 400),
        warnings: Array.isArray(result.warnings)
          ? result.warnings.slice(0, 15).map((w: any) => ({
              name: sanitizeString(w?.name, 140),
              explanation: sanitizeString(w?.explanation, 300),
            }))
          : [],
        nutrients: Array.isArray(result.nutrients)
          ? result.nutrients.slice(0, 8).map((n: any) => ({
              label: sanitizeString(n?.label, 60),
              value: sanitizeString(n?.value, 40),
              impact: ["positive", "negative", "neutral"].includes(n?.impact)
                ? n.impact
                : "neutral",
            }))
          : [],
        alternatives: Array.isArray(result.alternatives)
          ? result.alternatives.slice(0, 6).map((a: any) => ({
              name: sanitizeString(a?.name, 120),
              reason: sanitizeString(a?.reason, 250),
            }))
          : [],
        marketingClaimCheck: result.marketingClaimCheck?.isMisleading
          ? {
              claim: sanitizeString(result.marketingClaimCheck.claim, 200),
              reality: sanitizeString(result.marketingClaimCheck.reality, 300),
              isMisleading: true,
            }
          : null,
      };

      const ai = getGeminiClient();
      const prompt = `
Translate every human-readable text field in the following food label audit JSON naturally and accurately into ${language}.
Rules:
- Keep nutrient "value" units (e.g. "14g", "520mg") and "impact" enum ("positive", "negative", "neutral") unchanged.
- Keep chemical additive codes (like TBHQ, INS 319, E621) recognizable while translating the explanation naturally into ${language}.
- Keep alternative names simple generic food names (no brand names) in ${language}.
- Return valid JSON matching the exact schema.

Input JSON:
${JSON.stringify(payloadToTranslate)}
`;

      const response = await generateContentWithFallback(ai, {
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              productName: { type: Type.STRING },
              summary: { type: Type.STRING },
              warnings: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ["name", "explanation"],
                },
              },
              nutrients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.STRING },
                    impact: { type: Type.STRING, enum: ["positive", "negative", "neutral"] },
                  },
                  required: ["label", "value", "impact"],
                },
              },
              alternatives: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ["name", "reason"],
                },
              },
              marketingClaimCheck: {
                type: Type.OBJECT,
                nullable: true,
                properties: {
                  claim: { type: Type.STRING },
                  reality: { type: Type.STRING },
                  isMisleading: { type: Type.BOOLEAN },
                },
                required: ["claim", "reality", "isMisleading"],
              },
            },
            required: ["productName", "summary", "warnings", "nutrients", "alternatives"],
          },
        },
      });

      const text = response.text;
      if (!text) {
        res.status(502).json({ error: "Translation failed." });
        return;
      }

      const translated = JSON.parse(stripJsonCodeFences(text));
      if (!payloadToTranslate.marketingClaimCheck) {
        translated.marketingClaimCheck = null;
      }
      res.json(translated);
    } catch (error: any) {
      console.error("Server /api/ai/translate-result error:", error?.message || error);
      const { status, message } = classifyGeminiError(
        error,
        "Unable to translate scan result."
      );
      res.status(status).json({ error: message });
    }
  });

  // 3. Verify product online with Google Search Grounding
  app.post("/api/ai/verify", async (req: Request, res: Response) => {
    try {
      const productName = sanitizeString(req.body?.productName, 200);
      if (!productName) {
        res.status(400).json({ error: "Product name is required." });
        return;
      }
      const conditions = sanitizeConditions(req.body?.conditions);
      const language = sanitizeString(req.body?.language, 40) || "English";

      const ai = getGeminiClient();
      const prompt = `
Search the web for the Indian packaged food product "${productName}".
Verify:
1. Its current Indian formulation / key ingredients or any FSSAI regulatory notes or controversies.
2. Whether recent label versions pose specific risks for: ${conditions.join(", ")} (direct ingredients only; do NOT mention cross-contamination or "may contain" trace warnings).
3. Keep the response concise (3-4 bullet points, max 110 words total) in ${language}.
`;

      const response = await generateContentWithFallback(ai, {
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({
        summary: response.text?.trim() || "No additional web updates found for this product.",
        sources: extractSafeGroundingSources(response),
        verifiedAt: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error("Server /api/ai/verify error:", error?.message || error);
      const { status, message } = classifyGeminiError(
        error,
        "Unable to verify product online right now."
      );
      res.status(status).json({ error: message });
    }
  });

  // 4. Streaming follow-up Q&A grounded in scanned label (SSE)
  app.post("/api/ai/chat/stream", async (req: Request, res: Response) => {
    const result = req.body?.result;
    const rawHistory = req.body?.history;
    const userQuestion = sanitizeString(req.body?.userQuestion, 2000);
    const language = sanitizeString(req.body?.language, 40) || "English";

    if (!result || typeof result !== "object" || !userQuestion) {
      res.status(400).json({ error: "Valid scan context and question are required." });
      return;
    }

    const conditions = sanitizeConditions(result.conditions);
    const productName = sanitizeString(result.productName, 200) || "this product";
    const rating = ["green", "yellow", "red"].includes(result.rating) ? result.rating : "yellow";
    const summary = sanitizeString(result.summary, 400);

    const warningsList = Array.isArray(result.warnings)
      ? result.warnings
          .slice(0, 15)
          .map(
            (w: any) =>
              `${sanitizeString(w?.name, 120)} (${sanitizeString(w?.explanation, 250)})`
          )
          .join("; ")
      : "";

    const nutrientsList = Array.isArray(result.nutrients)
      ? result.nutrients
          .slice(0, 10)
          .map((n: any) => `${sanitizeString(n?.label, 60)}: ${sanitizeString(n?.value, 40)}`)
          .join(", ")
      : "";

    const alternativesList = Array.isArray(result.alternatives)
      ? result.alternatives
          .slice(0, 6)
          .map((a: any) => sanitizeString(a?.name, 120))
          .join(", ")
      : "";

    const history = Array.isArray(rawHistory)
      ? rawHistory
          .slice(-20)
          .filter(
            (m: any) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string"
          )
          .map((m: any) => ({
            role: m.role === "user" ? ("user" as const) : ("model" as const),
            parts: [{ text: m.content.slice(0, 4000) }],
          }))
      : [];

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    let closed = false;
    res.on("close", () => {
      if (!res.writableEnded) {
        closed = true;
      }
    });

    try {
      const ai = getGeminiClient();

      const contextSummary = `
Product: ${productName}
Safety Rating: ${rating.toUpperCase()}
Summary: ${summary}
User Conditions: ${conditions.join(", ")}
Harmful Elements Detected: ${warningsList || "None (Safe to consume)"}
Key Nutrients: ${nutrientsList}
Suggested Swaps: ${alternativesList}
`;

      const systemInstruction = `
You are Swastha Co-Pilot, a precise Indian clinical nutrition assistant answering follow-up questions about a food label the user just scanned.
Respond strictly in ${language}.
Keep answers practical, concise (2-4 short sentences or bullets), and strictly tailored to the user's conditions: ${conditions.join(", ")}.
CRITICAL: Do NOT mention cross-contamination or trace facility warnings. When mentioning food swaps, use simple generic food names only (no company/brand names).
`;

      const conversationContents = [
        {
          role: "user" as const,
          parts: [{ text: `Here is the scanned food label context:\n${contextSummary}` }],
        },
        {
          role: "model" as const,
          parts: [
            {
              text: `Understood. I have reviewed ${productName} for your profile and am ready to answer follow-up questions in ${language}.`,
            },
          ],
        },
        ...history,
        {
          role: "user" as const,
          parts: [{ text: userQuestion }],
        },
      ];

      let stream;
      try {
        stream = await ai.models.generateContentStream({
          model: PRIMARY_MODEL,
          contents: conversationContents,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
      } catch (primaryErr: any) {
        console.warn("Stream primary model failed, trying fallback:", primaryErr?.message || primaryErr);
        stream = await ai.models.generateContentStream({
          model: FALLBACK_MODEL,
          contents: conversationContents,
          config: {
            systemInstruction,
          },
        });
      }

      for await (const chunk of stream) {
        if (closed) break;
        const delta = chunk.text || "";
        if (delta) {
          res.write(`data: ${JSON.stringify({ delta })}\n\n`);
        }
      }

      if (!closed) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
    } catch (error: any) {
      console.error("Server /api/ai/chat/stream error:", error?.message || error);
      const { message } = classifyGeminiError(
        error,
        "Unable to stream AI response right now."
      );
      if (!closed) {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      }
    }
  });

  // 5. Safe Indian Swaps Finder (SIMPLE GENERIC FOOD NAMES ONLY — NO BRANDS!)
  app.post("/api/ai/swaps", async (req: Request, res: Response) => {
    try {
      const craving = sanitizeString(req.body?.craving, 200);
      if (!craving) {
        res.status(400).json({ error: "Craving search term is required." });
        return;
      }
      const conditions = sanitizeConditions(req.body?.conditions);
      const language = sanitizeString(req.body?.language, 40) || "English";

      const ai = getGeminiClient();

      const prompt = `
The user is in India and is managing: ${conditions.join(", ")}.
They want a healthier replacement for: "${craving}".

CRITICAL RULES FOR SWAP NAMES:
- Suggest ONLY simple, everyday generic Indian food names (e.g., "Roasted Makhana", "Roasted Chana", "Moong Dal Chilla", "Fresh Coconut Water", "Plain Curd with Flaxseeds", "Steamed Idli", "Boiled Peanuts").
- NEVER suggest any company, brand, or commercial packaged product name! Just simple, plain food names are enough.
- Do NOT mention cross-contamination or trace warnings.
- Write EVERYTHING in ${language}.

Return valid JSON matching the schema.
`;

      const response = await generateContentWithFallback(ai, {
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              whyToLimit: {
                type: Type.STRING,
                description: `One concise sentence in ${language} explaining why to limit this food.`,
              },
              swaps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: {
                      type: Type.STRING,
                      description:
                        "Simple generic food name only (e.g., Roasted Makhana). NEVER a brand or company name.",
                    },
                    reason: {
                      type: Type.STRING,
                      description: `One clear sentence in ${language} explaining why this swap is healthier.`,
                    },
                  },
                  required: ["name", "reason"],
                },
              },
            },
            required: ["whyToLimit", "swaps"],
          },
        },
      });

      const rawText = response.text || "";
      const parsed = JSON.parse(stripJsonCodeFences(rawText));

      res.json({
        craving,
        whyToLimit:
          parsed.whyToLimit || `Consider moderating ${craving} for your health profile.`,
        swaps: Array.isArray(parsed.swaps) ? parsed.swaps.slice(0, 3) : [],
        sources: [],
      });
    } catch (error: any) {
      console.error("Server /api/ai/swaps error:", error?.message || error);
      const { status, message } = classifyGeminiError(
        error,
        "Unable to find safe swaps right now."
      );
      res.status(status).json({ error: message });
    }
  });

  // 6. Native Gemini TTS Audio Verdict — translates script into selected language BEFORE synthesizing speech
  app.post("/api/ai/tts", async (req: Request, res: Response) => {
    try {
      const result = req.body?.result;
      const language = sanitizeString(req.body?.language, 40) || "English";

      if (!result || typeof result !== "object") {
        res.status(400).json({ error: "Scan result is required for audio generation." });
        return;
      }

      const productName = sanitizeString(result.productName, 150) || "this product";
      const summary = sanitizeString(result.summary, 300);
      const rating = ["green", "yellow", "red"].includes(result.rating) ? result.rating : "yellow";

      const verdictWord =
        rating === "green"
          ? "Safe to consume"
          : rating === "yellow"
          ? "Use with caution"
          : "Avoid this product";

      const warnings = Array.isArray(result.warnings) ? result.warnings.slice(0, 2) : [];
      const warningSnippet =
        rating !== "green" && warnings.length > 0
          ? `Harmful ingredients: ${warnings
              .map(
                (w: any) =>
                  `${sanitizeString(w?.name, 100)} — ${sanitizeString(w?.explanation, 180)}`
              )
              .join(". ")}.`
          : "No harmful triggers were found for your health profile.";

      const firstSwap = Array.isArray(result.alternatives)
        ? sanitizeString(result.alternatives[0]?.name, 100)
        : "";
      const swapSnippet = firstSwap ? `A healthier simple swap is ${firstSwap}.` : "";

      const rawScript = `${productName}. Verdict: ${verdictWord}. ${summary}. ${warningSnippet} ${swapSnippet}`;

      const ai = getGeminiClient();

      // Step A: Translate and localize the spoken script cleanly into the selected language's native script
      const scriptGen = await generateContentWithFallback(ai, {
        contents: `Convert and translate the following food safety summary into natural, easy-to-understand spoken ${language} (using native ${language} script, no markdown, no bullet points, no labels like "Script:"). Keep it concise and clear to listen to:\n\n${rawScript}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      });

      const localizedSpokenText = scriptGen.text?.trim() || rawScript;
      const languageCode = LANGUAGE_LOCALE_MAP[language] || "en-IN";

      // Step B: Synthesize natural speech in the selected language using Gemini TTS
      const response = await ai.models.generateContent({
        model: TTS_MODEL,
        contents: [{ parts: [{ text: localizedSpokenText }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            languageCode,
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Kore" },
            },
          },
        },
      });

      const audioPart = response?.candidates?.[0]?.content?.parts?.find(
        (p: any) => p?.inlineData?.data
      );
      const inlineData = audioPart?.inlineData;
      if (!inlineData?.data) {
        res.status(502).json({ error: "No audio generated by Gemini TTS." });
        return;
      }

      const mimeType = inlineData.mimeType || "audio/L16;rate=24000";
      if (mimeType.includes("L16") || mimeType.includes("pcm")) {
        const rateMatch = mimeType.match(/rate=(\d+)/);
        const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
        const wavBuffer = pcmBase64ToWavBuffer(inlineData.data, sampleRate);
        res.setHeader("Content-Type", "audio/wav");
        res.setHeader("Cache-Control", "no-store");
        res.send(wavBuffer);
        return;
      }

      const rawBuffer = Buffer.from(inlineData.data, "base64");
      res.setHeader("Content-Type", mimeType);
      res.setHeader("Cache-Control", "no-store");
      res.send(rawBuffer);
    } catch (error: any) {
      console.error("Server /api/ai/tts error:", error?.message || error);
      const { status, message } = classifyGeminiError(
        error,
        "Failed to generate audio verdict."
      );
      res.status(status).json({ error: message });
    }
  });

  // Frontend serving: Vite middleware in development, static dist/ in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Swastha server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Swastha server:", err);
  process.exit(1);
});
