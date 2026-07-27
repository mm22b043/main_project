export function buildPrompt({ input, mode, count }) {
  const shared = `You are a study-material generator. The user gave you notes or a topic. Produce study material strictly as JSON — no markdown fences, no commentary, no text before or after the JSON object.`;

  if (mode === "quiz") {
    return `${shared}

Return a JSON object with this exact shape:
{
  "type": "quiz",
  "title": "short title summarizing the topic",
  "questions": [
    {
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctIndex": 0,
      "explanation": "one sentence on why the answer is correct"
    }
  ]
}

Rules:
- Generate exactly ${count} questions.
- Each question needs 4 options, only one correct.
- correctIndex is the 0-based index into options.
- Base every question strictly on the user's input below. Do not invent facts not implied by it.
- Output ONLY the JSON object.

User input:
"""
${input}
"""`;
  }

  return `${shared}

Return a JSON object with this exact shape:
{
  "type": "flashcards",
  "title": "short title summarizing the topic",
  "cards": [
    { "question": "string", "answer": "string" }
  ]
}

Rules:
- Generate exactly ${count} flashcards.
- Keep answers concise (1-2 sentences).
- Base every card strictly on the user's input below. Do not invent facts not implied by it.
- Output ONLY the JSON object.

User input:
"""
${input}
"""`;
}

export function buildRepairPrompt({ originalPrompt, badOutput, errorMessage }) {
  return `${originalPrompt}

Your previous response was invalid: ${errorMessage}

Your previous response was:
"""
${badOutput.slice(0, 2000)}
"""

Return ONLY a corrected, valid JSON object matching the required shape. No markdown fences, no explanation.`;
}
