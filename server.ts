import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function getReadableGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes("gemini_api_key is not configured")) {
    return { status: 500, message: rawMessage };
  }
  if (lower.includes("api_key_invalid") || lower.includes("permission_denied") || lower.includes("403")) {
    return {
      status: 403,
      message: "Gemini API key was rejected or lacks permission. Please verify your key in Settings > Secrets.",
    };
  }
  if (lower.includes("resource_exhausted") || lower.includes("429") || lower.includes("quota")) {
    return {
      status: 429,
      message: "Gemini API rate limit or quota reached. Please wait a moment and try again.",
    };
  }
  if (lower.includes("not_found") || lower.includes("404")) {
    return {
      status: 502,
      message: "The requested Gemini model could not be reached. Please verify model availability.",
    };
  }
  return {
    status: 502,
    message: rawMessage || "Unable to complete analysis with Gemini right now.",
  };
}

interface CheckInInput {
  entry?: unknown;
  energyLevel?: unknown;
}

interface WeeklyEntryInput {
  createdAt?: unknown;
  entry?: unknown;
  status?: unknown;
  statusLabel?: unknown;
  primaryEmotions?: unknown;
  emotionalTone?: unknown;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, model: MODEL_NAME });
  });

  app.post("/api/check-in", async (req, res) => {
    try {
      const body = (req.body || {}) as CheckInInput;
      const entry = typeof body.entry === "string" ? body.entry.trim() : "";
      const energyLevel =
        typeof body.energyLevel === "string" && body.energyLevel.trim().length > 0
          ? body.energyLevel.trim().slice(0, 40)
          : "unspecified";

      if (entry.length < 3) {
        res.status(400).json({
          error: "Please share at least a few words about how you are feeling.",
        });
        return;
      }

      if (entry.length > 3000) {
        res.status(400).json({
          error: "Check-in text must be 3,000 characters or fewer.",
        });
        return;
      }

      const ai = getGeminiClient();

      const prompt = [
        "Analyze the following mental wellness check-in journal entry.",
        `Self-reported energy level: ${energyLevel}`,
        "",
        "User check-in:",
        entry,
        "",
        "Classify the overall emotional wellness status strictly into one of:",
        '- "green": Calm, balanced, steady, grounded, hopeful, or experiencing manageable everyday moments.',
        '- "yellow": Moderately strained, stressed, tired, distracted, anxious, or carrying extra emotional weight.',
        '- "red": Overwhelmed, deeply distressed, burnt out, hopeless, or in acute emotional strain.',
        "",
        "Requirements:",
        "- Keep tone warm, non-clinical, grounded, and genuinely human (no toxic positivity, no robotic clichés).",
        "- Provide 2 to 4 concise single-word or two-word primary emotion descriptors.",
        "- Provide exactly 3 personalized, practical coping tips directly tailored to what the user wrote, each with a short title, a realistic duration (e.g. '2 min', '5 min', 'Tonight'), and a clear 1-2 sentence instruction they can try today.",
        "- If status is 'red', include a gentle, non-alarmist supportNote encouraging connection with a trusted person or professional support. Otherwise set supportNote to an empty string.",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            "You are MindCheck, a calm, grounded mental wellness companion. You provide warm, thoughtful emotional tone reflections and practical, evidence-informed self-care coping strategies without diagnosing medical conditions.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              status: {
                type: Type.STRING,
                description: "Must be one of: green, yellow, red",
              },
              statusLabel: {
                type: Type.STRING,
                description: "Concise 2-3 word human label such as Steady & Clear, Carrying Extra Weight, or Needs Gentle Care",
              },
              emotionalTone: {
                type: Type.STRING,
                description: "Empathetic 1-2 sentence reflection on the user's emotional tone.",
              },
              primaryEmotions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "2 to 4 single-word or two-word emotions present in the entry.",
              },
              copingTips: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ["title", "duration", "description"],
                },
                description: "Exactly 3 personalized coping tips.",
              },
              supportNote: {
                type: Type.STRING,
                description: "Gentle supportive reminder when status is red, otherwise empty string.",
              },
            },
            required: [
              "status",
              "statusLabel",
              "emotionalTone",
              "primaryEmotions",
              "copingTips",
              "supportNote",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        throw new Error("Gemini returned an empty response.");
      }

      const parsed = JSON.parse(rawText) as {
        status?: string;
        statusLabel?: string;
        emotionalTone?: string;
        primaryEmotions?: string[];
        copingTips?: Array<{ title?: string; duration?: string; description?: string }>;
        supportNote?: string;
      };

      const normalizedStatus =
        parsed.status === "green" || parsed.status === "yellow" || parsed.status === "red"
          ? parsed.status
          : "yellow";

      const copingTips = Array.isArray(parsed.copingTips)
        ? parsed.copingTips.slice(0, 3).map((tip) => ({
            title: String(tip?.title || "Take a Mindful Pause").trim(),
            duration: String(tip?.duration || "3 min").trim(),
            description: String(
              tip?.description || "Pause for three slow breaths and notice where your shoulders rest."
            ).trim(),
          }))
        : [];

      if (copingTips.length < 3) {
        throw new Error("Incomplete coping tips received from Gemini. Please try again.");
      }

      const primaryEmotions = Array.isArray(parsed.primaryEmotions)
        ? parsed.primaryEmotions
            .map((e) => String(e).trim())
            .filter(Boolean)
            .slice(0, 4)
        : [];

      res.json({
        status: normalizedStatus,
        statusLabel: String(parsed.statusLabel || "Reflective Moment").trim(),
        emotionalTone: String(parsed.emotionalTone || "").trim(),
        primaryEmotions,
        copingTips,
        supportNote:
          normalizedStatus === "red" ? String(parsed.supportNote || "").trim() : "",
      });
    } catch (err) {
      const { status, message } = getReadableGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/weekly-summary", async (req, res) => {
    try {
      const rawEntries = Array.isArray(req.body?.entries)
        ? (req.body.entries as WeeklyEntryInput[])
        : [];

      if (rawEntries.length === 0) {
        res.status(400).json({
          error: "Log at least one mood check-in to generate your weekly emotional summary.",
        });
        return;
      }

      const sanitized = rawEntries.slice(0, 40).map((item) => ({
        createdAt: typeof item.createdAt === "string" ? item.createdAt.slice(0, 40) : "",
        status:
          item.status === "green" || item.status === "yellow" || item.status === "red"
            ? item.status
            : "yellow",
        statusLabel: typeof item.statusLabel === "string" ? item.statusLabel.slice(0, 60) : "",
        primaryEmotions: Array.isArray(item.primaryEmotions)
          ? item.primaryEmotions.slice(0, 5).map((e) => String(e).slice(0, 30))
          : [],
        entry: typeof item.entry === "string" ? item.entry.slice(0, 450) : "",
      }));

      const ai = getGeminiClient();

      const prompt = [
        "Generate a 'Your Week in Emotions' summary based on these chronological mental wellness check-ins.",
        "Speak directly to the user in second person ('you' / 'your week'), noticing authentic emotional arcs without exaggerating.",
        "",
        "Check-ins JSON:",
        JSON.stringify(sanitized, null, 2),
        "",
        "Return:",
        "- headline: A warm, concise editorial headline summarizing their week (6-11 words).",
        "- narrative: A cohesive 2-3 sentence synthesis of how their emotions moved across these check-ins.",
        "- dominantTheme: A 2-4 word recurring emotional theme.",
        "- brightSpot: One concrete positive moment, resilience cue, or grounding strength reflected in the entries.",
        "- gentleFocus: One realistic, compassionate intention for the upcoming week.",
        "- shifts: 2 to 3 brief single-sentence observations about emotional shifts or patterns.",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            "You are MindCheck, crafting a thoughtful, calm 'Your Week in Emotions' reflection card. Ground every observation strictly in the provided check-ins.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              narrative: { type: Type.STRING },
              dominantTheme: { type: Type.STRING },
              brightSpot: { type: Type.STRING },
              gentleFocus: { type: Type.STRING },
              shifts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "headline",
              "narrative",
              "dominantTheme",
              "brightSpot",
              "gentleFocus",
              "shifts",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        throw new Error("Gemini returned an empty weekly summary.");
      }

      const parsed = JSON.parse(rawText) as {
        headline?: string;
        narrative?: string;
        dominantTheme?: string;
        brightSpot?: string;
        gentleFocus?: string;
        shifts?: string[];
      };

      res.json({
        headline: String(parsed.headline || "Your Week in Emotions").trim(),
        narrative: String(parsed.narrative || "").trim(),
        dominantTheme: String(parsed.dominantTheme || "Steady Reflection").trim(),
        brightSpot: String(parsed.brightSpot || "").trim(),
        gentleFocus: String(parsed.gentleFocus || "").trim(),
        shifts: Array.isArray(parsed.shifts)
          ? parsed.shifts.map((s) => String(s).trim()).filter(Boolean).slice(0, 3)
          : [],
      });
    } catch (err) {
      const { status, message } = getReadableGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MindCheck server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
