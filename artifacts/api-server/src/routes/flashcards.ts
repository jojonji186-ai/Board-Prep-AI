import { Router, type IRouter } from "express";
import { eq, and, lte, isNull, or } from "drizzle-orm";
import { db, flashcardsTable, usersTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

// GET /flashcards
router.get("/flashcards", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const { examType, topic, limit = "20", offset = "0" } = req.query;

  const conditions = [eq(flashcardsTable.userId, userId)];
  if (examType) conditions.push(eq(flashcardsTable.examType, examType as string));
  if (topic) conditions.push(eq(flashcardsTable.topic, topic as string));

  const all = await db.select().from(flashcardsTable).where(and(...conditions));
  const lim = parseInt(limit as string, 10);
  const off = parseInt(offset as string, 10);
  const sliced = all.slice(off, off + lim);

  res.json({ flashcards: sliced, total: all.length });
});

// POST /flashcards
router.post("/flashcards", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const { examType, topic, question, answer, explanation, difficulty } = req.body;

  if (!examType || !topic || !question || !answer || !explanation) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  // Check daily limits for free users
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user.isPro && user.dailyFlashcardsUsed >= 20) {
    res.status(403).json({ error: "Daily limit reached", message: "You've reached your daily flashcard limit. Upgrade to Pro for unlimited flashcards." });
    return;
  }

  const [card] = await db.insert(flashcardsTable).values({
    userId,
    examType,
    topic,
    question,
    answer,
    explanation,
    difficulty: difficulty || "beginner",
    repetitionInterval: 1,
    repetitionCount: 0,
    easeFactor: 2.5,
    nextReviewAt: new Date(),
  }).returning();

  // Increment daily counter
  await db.update(usersTable).set({ dailyFlashcardsUsed: user.dailyFlashcardsUsed + 1 }).where(eq(usersTable.id, userId));

  res.status(201).json(card);
});

// POST /flashcards/generate
router.post("/flashcards/generate", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const { imageBase64, examType, topic } = req.body;

  if (!imageBase64 || !examType) {
    res.status(400).json({ error: "imageBase64 and examType are required" });
    return;
  }

  // Check daily limits for free users
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user.isPro && user.dailyFlashcardsUsed >= 20) {
    res.status(403).json({ error: "Daily limit reached", message: "You've reached your daily flashcard limit. Upgrade to Pro for unlimited flashcards." });
    return;
  }

  // Call AI to extract flashcard content from image
  try {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic({
      baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
      apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
    });

    const response = await client.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: "image/jpeg",
                data: imageBase64.replace(/^data:image\/[a-z]+;base64,/, ""),
              },
            },
            {
              type: "text",
              text: `This is a screenshot from a medical board exam question bank (${examType}). Extract a flashcard from this image.
              
Respond with JSON only (no markdown):
{
  "question": "The main clinical question or concept",
  "answer": "The correct answer or key fact",
  "explanation": "A clear explanation of why this answer is correct and key teaching points",
  "topic": "The medical topic (e.g., Cardiology, Pharmacology, etc.)"
}`,
            },
          ],
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== "text") {
      res.status(500).json({ error: "AI failed to analyze image" });
      return;
    }

    let parsed: { question: string; answer: string; explanation: string; topic: string };
    try {
      parsed = JSON.parse(content.text);
    } catch {
      res.status(500).json({ error: "Could not parse AI response" });
      return;
    }

    const [card] = await db.insert(flashcardsTable).values({
      userId,
      examType,
      topic: topic || parsed.topic,
      question: parsed.question,
      answer: parsed.answer,
      explanation: parsed.explanation,
      difficulty: "beginner",
      repetitionInterval: 1,
      repetitionCount: 0,
      easeFactor: 2.5,
      nextReviewAt: new Date(),
    }).returning();

    await db.update(usersTable).set({ dailyFlashcardsUsed: user.dailyFlashcardsUsed + 1 }).where(eq(usersTable.id, userId));

    res.status(201).json(card);
  } catch (err) {
    req.log.error({ err }, "AI flashcard generation failed");
    res.status(500).json({ error: "AI analysis failed", message: "Could not process the image" });
  }
});

// GET /flashcards/due
router.get("/flashcards/due", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const { examType } = req.query;
  const now = new Date();

  const conditions = [
    eq(flashcardsTable.userId, userId),
    or(lte(flashcardsTable.nextReviewAt, now), isNull(flashcardsTable.nextReviewAt)),
  ];
  if (examType) conditions.push(eq(flashcardsTable.examType, examType as string));

  const due = await db.select().from(flashcardsTable).where(and(...conditions));
  res.json({ flashcards: due, total: due.length });
});

// GET /flashcards/:id
router.get("/flashcards/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [card] = await db.select().from(flashcardsTable).where(and(eq(flashcardsTable.id, id), eq(flashcardsTable.userId, userId)));
  if (!card) {
    res.status(404).json({ error: "Flashcard not found" });
    return;
  }
  res.json(card);
});

// DELETE /flashcards/:id
router.delete("/flashcards/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [deleted] = await db.delete(flashcardsTable).where(and(eq(flashcardsTable.id, id), eq(flashcardsTable.userId, userId))).returning();
  if (!deleted) {
    res.status(404).json({ error: "Flashcard not found" });
    return;
  }
  res.json({ message: "Flashcard deleted" });
});

// POST /flashcards/:id/review — Spaced Repetition (SM-2 algorithm)
router.post("/flashcards/:id/review", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { quality } = req.body; // 0-5

  if (quality === undefined || quality < 0 || quality > 5) {
    res.status(400).json({ error: "quality must be 0-5" });
    return;
  }

  const [card] = await db.select().from(flashcardsTable).where(and(eq(flashcardsTable.id, id), eq(flashcardsTable.userId, userId)));
  if (!card) {
    res.status(404).json({ error: "Flashcard not found" });
    return;
  }

  // SM-2 algorithm
  let { easeFactor, repetitionInterval, repetitionCount } = card;

  if (quality >= 3) {
    if (repetitionCount === 0) repetitionInterval = 1;
    else if (repetitionCount === 1) repetitionInterval = 6;
    else repetitionInterval = Math.round(repetitionInterval * easeFactor);
    repetitionCount += 1;
  } else {
    repetitionCount = 0;
    repetitionInterval = 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;

  const nextReviewAt = new Date();
  nextReviewAt.setDate(nextReviewAt.getDate() + repetitionInterval);

  const [updated] = await db.update(flashcardsTable).set({
    easeFactor,
    repetitionInterval,
    repetitionCount,
    nextReviewAt,
    lastReviewedAt: new Date(),
  }).where(eq(flashcardsTable.id, id)).returning();

  res.json(updated);
});

export default router;
