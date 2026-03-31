import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, questionsTable, userQuestionAttemptsTable, usersTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const DIFFICULTY_TIMER: Record<string, number> = {
  beginner: 120,
  intermediate: 90,
  advanced: 60,
  expert: 45,
};

const router: IRouter = Router();

// GET /questions/adaptive — must be before /questions/:id
router.get("/questions/adaptive", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const { examType, count = "10" } = req.query;

  if (!examType) {
    res.status(400).json({ error: "examType is required" });
    return;
  }

  const attempts = await db.select().from(userQuestionAttemptsTable)
    .where(and(
      eq(userQuestionAttemptsTable.userId, userId),
      eq(userQuestionAttemptsTable.examType, examType as string)
    ));

  const totalAttempts = attempts.length;
  const correctAttempts = attempts.filter(a => a.correct).length;
  const accuracy = totalAttempts > 0 ? correctAttempts / totalAttempts : 0.5;

  let userDifficulty = "beginner";
  if (accuracy >= 0.85) userDifficulty = "expert";
  else if (accuracy >= 0.75) userDifficulty = "advanced";
  else if (accuracy >= 0.60) userDifficulty = "intermediate";

  const n = parseInt(count as string, 10);

  let questions = await db.select().from(questionsTable)
    .where(and(
      eq(questionsTable.examType, examType as string),
      eq(questionsTable.difficulty, userDifficulty)
    ))
    .limit(n);

  if (questions.length < n) {
    const remaining = n - questions.length;
    const gotIds = new Set(questions.map(q => q.id));
    const extras = await db.select().from(questionsTable)
      .where(eq(questionsTable.examType, examType as string))
      .limit(n);
    const filtered = extras.filter(q => !gotIds.has(q.id)).slice(0, remaining);
    questions = [...questions, ...filtered];
  }

  const safeQuestions = questions.map(({ correctOptionId, ...safe }) => safe);

  res.json({
    questions: safeQuestions,
    currentDifficulty: userDifficulty,
    timerSeconds: DIFFICULTY_TIMER[userDifficulty] || 90,
  });
});

// GET /questions
router.get("/questions", requireAuth, async (req, res): Promise<void> => {
  const { examType, difficulty, topic, questionType, limit = "10", offset = "0" } = req.query;

  const conditions = [];
  if (examType) conditions.push(eq(questionsTable.examType, examType as string));
  if (difficulty) conditions.push(eq(questionsTable.difficulty, difficulty as string));
  if (topic) conditions.push(eq(questionsTable.topic, topic as string));
  if (questionType) conditions.push(eq(questionsTable.questionType, questionType as string));

  const all = conditions.length > 0
    ? await db.select().from(questionsTable).where(and(...conditions))
    : await db.select().from(questionsTable);

  const lim = parseInt(limit as string, 10);
  const off = parseInt(offset as string, 10);
  const sliced = all.slice(off, off + lim).map(({ correctOptionId, ...safe }) => safe);

  res.json({ questions: sliced, total: all.length });
});

// GET /questions/:id
router.get("/questions/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [q] = await db.select().from(questionsTable).where(eq(questionsTable.id, id));
  if (!q) {
    res.status(404).json({ error: "Question not found" });
    return;
  }
  const { correctOptionId, ...safe } = q;
  res.json(safe);
});

// POST /questions/:id/answer
router.post("/questions/:id/answer", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { selectedOptionId, timeSpentSeconds = 0 } = req.body;

  if (!selectedOptionId) {
    res.status(400).json({ error: "selectedOptionId is required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user.isPro && user.dailyQuestionsUsed >= 30) {
    res.status(403).json({ error: "Daily limit reached", message: "You've reached your 30 free questions for today. Upgrade to Pro for unlimited questions." });
    return;
  }

  const [q] = await db.select().from(questionsTable).where(eq(questionsTable.id, id));
  if (!q) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  const correct = selectedOptionId === q.correctOptionId;

  await db.insert(userQuestionAttemptsTable).values({
    userId,
    questionId: id,
    examType: q.examType,
    topic: q.topic,
    difficulty: q.difficulty,
    selectedOptionId,
    correct,
    timeSpentSeconds,
  });

  await db.update(usersTable).set({ dailyQuestionsUsed: user.dailyQuestionsUsed + 1 }).where(eq(usersTable.id, userId));

  res.json({
    correct,
    correctOptionId: q.correctOptionId,
    explanation: q.explanation,
    topic: q.topic,
    difficulty: q.difficulty,
  });
});

export default router;
