import { buildPrompt, buildRepairPrompt } from "./prompts.js";
import { schemaForMode } from "./schema.js";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const REQUEST_TIMEOUT_MS = 25000;

class AiError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

// Models are rarely 100% reliable about "JSON only" - this pulls the first
// balanced {...} block out of whatever text comes back, so stray prose
// wrapped around valid JSON doesn't fail parsing.

function extractJson(text) {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // fall through to brace extraction
  }

  const start = trimmed.indexOf("{");
  if (start === -1) throw new Error("No JSON object found in response");

  let depth = 0;
  for (let i = start; i < trimmed.length; i++) {
    if (trimmed[i] === "{") depth++;
    if (trimmed[i] === "}") depth--;
    if (depth === 0) {
      const candidate = trimmed.slice(start, i + 1);
      return JSON.parse(candidate);
    }
  }
  throw new Error("Unbalanced JSON braces in response");
}

async function callOpenRouter(prompt, apiKey, model) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.4,
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === "AbortError") {
      throw new AiError("The AI model took too long to respond.", 504);
    }
    throw new AiError(`Could not reach the AI provider: ${err.message}`, 502);
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new AiError(
      `AI provider returned ${response.status}: ${body.slice(0, 300)}`,
      502
    );
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new AiError("AI provider returned an empty response.", 502);
  }
  return content;
}

// One call, one repair attempt on invalid JSON/shape, then give up cleanly.
export async function generateStudyMaterial({ input, mode, count, apiKey, model }) {
  if (!apiKey) {
    throw new AiError(
      "Server is missing OPENROUTER_API_KEY. Add it to server/.env.",
      500
    );
  }

  const schema = schemaForMode(mode);
  const prompt = buildPrompt({ input, mode, count });

  let rawText = await callOpenRouter(prompt, apiKey, model);

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const parsed = extractJson(rawText);
      const result = schema.safeParse(parsed);
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error.issues.map((i) => i.message).join("; "));
    } catch (err) {
      if (attempt === 1) {
        throw new AiError(
          `AI returned data we couldn't use after a retry: ${err.message}`,
          502
        );
      }
      const repairPrompt = buildRepairPrompt({
        originalPrompt: prompt,
        badOutput: rawText,
        errorMessage: err.message,
      });
      rawText = await callOpenRouter(repairPrompt, apiKey, model);
    }
  }
}

export { AiError };
