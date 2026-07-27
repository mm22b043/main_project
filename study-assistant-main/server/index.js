import "dotenv/config";
import express from "express";
import cors from "cors";
import { generateStudyMaterial, AiError } from "./aiClient.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "100kb" }));

const PORT = process.env.PORT || 8787;
const MODEL = process.env.OPENROUTER_MODEL || "google/gemma-4-31b-it:free";

app.post("/api/generate", async (req, res) => {
  const { input, mode, count } = req.body ?? {};

  if (typeof input !== "string" || input.trim().length === 0) {
    return res.status(400).json({ error: "input is required." });
  }
  if (input.length > 6000) {
    return res.status(400).json({ error: "input is too long (max 6000 characters)." });
  }
  if (mode !== "flashcards" && mode !== "quiz") {
    return res.status(400).json({ error: "mode must be 'flashcards' or 'quiz'." });
  }
  const safeCount = Number.isInteger(count) ? Math.min(Math.max(count, 3), 15) : 8;

  try {
    const data = await generateStudyMaterial({
      input: input.trim(),
      mode,
      count: safeCount,
      apiKey: process.env.OPENROUTER_API_KEY,
      model: MODEL,
    });
    res.json(data);
  } catch (err) {
    const status = err instanceof AiError ? err.status : 500;
    console.error(`[/api/generate] ${err.message}`);
    res.status(status).json({ error: err.message });
  }
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT} (model: ${MODEL})`);
});
