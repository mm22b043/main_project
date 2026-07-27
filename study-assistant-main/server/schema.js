import { z } from "zod";

// Shape the model must produce for each mode. Kept intentionally strict —
// this is what we validate the AI's JSON against before trusting it.

export const flashcardsSchema = z.object({
  type: z.literal("flashcards"),
  title: z.string().min(1),
  cards: z
    .array(
      z.object({
        question: z.string().min(1),
        answer: z.string().min(1),
      })
    )
    .min(1),
});

export const quizSchema = z.object({
  type: z.literal("quiz"),
  title: z.string().min(1),
  questions: z
    .array(
      z.object({
        question: z.string().min(1),
        options: z.array(z.string().min(1)).min(2).max(6),
        correctIndex: z.number().int().min(0),
        explanation: z.string().min(1),
      })
    )
    .min(1)
    .refine(
      (questions) => questions.every((q) => q.correctIndex < q.options.length),
      { message: "correctIndex out of range for at least one question" }
    ),
});

export function schemaForMode(mode) {
  return mode === "quiz" ? quizSchema : flashcardsSchema;
}
