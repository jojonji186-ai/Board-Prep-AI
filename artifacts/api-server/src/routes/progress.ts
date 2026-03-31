import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, userQuestionAttemptsTable, flashcardsTable, studySessionsTable, usersTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const DIFFICULTY_TIMER: Record<string, number> = {
  beginner: 120,
  intermediate: 90,
  advanced: 60,
  expert: 45,
};

const router: IRouter = Router();

// GET /progress
router.get("/progress", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const { examType } = req.query;

  const attemptsQuery = examType
    ? and(eq(userQuestionAttemptsTable.userId, userId), eq(userQuestionAttemptsTable.examType, examType as string))
    : eq(userQuestionAttemptsTable.userId, userId);

  const attempts = await db.select().from(userQuestionAttemptsTable).where(attemptsQuery);
  const totalQuestionsAnswered = attempts.length;
  const correctAnswers = attempts.filter(a => a.correct).length;
  const accuracyPercentage = totalQuestionsAnswered > 0 ? Math.round((correctAnswers / totalQuestionsAnswered) * 100) : 0;

  const flashcardsQuery = examType
    ? and(eq(flashcardsTable.userId, userId), eq(flashcardsTable.examType, examType as string))
    : eq(flashcardsTable.userId, userId);
  const allFlashcards = await db.select().from(flashcardsTable).where(flashcardsQuery);
  const reviewedFlashcards = allFlashcards.filter(f => f.lastReviewedAt != null);

  // Study streak
  const sessions = await db.select().from(studySessionsTable)
    .where(eq(studySessionsTable.userId, userId))
    .orderBy(desc(studySessionsTable.studiedAt));

  let studyStreakDays = 0;
  if (sessions.length > 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dates = new Set(sessions.map(s => {
      const d = new Date(s.studiedAt);
      d.setHours(0, 0, 0, 0);
      return d.toISOString();
    }));
    let check = new Date(today);
    while (dates.has(check.toISOString())) {
      studyStreakDays++;
      check.setDate(check.getDate() - 1);
    }
  }

  // Exam readiness (heuristic)
  const examReadinessPercent = Math.min(100, Math.round(
    (accuracyPercentage * 0.6) +
    (Math.min(totalQuestionsAnswered, 200) / 200 * 30) +
    (Math.min(studyStreakDays, 10) / 10 * 10)
  ));

  // Current difficulty
  let userDifficulty = "beginner";
  if (accuracyPercentage >= 85) userDifficulty = "expert";
  else if (accuracyPercentage >= 75) userDifficulty = "advanced";
  else if (accuracyPercentage >= 60) userDifficulty = "intermediate";

  // Topic analysis
  const topicMap = new Map<string, { correct: number; total: number }>();
  for (const a of attempts) {
    const t = topicMap.get(a.topic) || { correct: 0, total: 0 };
    t.total++;
    if (a.correct) t.correct++;
    topicMap.set(a.topic, t);
  }

  const topicPerfs = Array.from(topicMap.entries()).map(([topic, { correct, total }]) => ({
    topic,
    accuracy: total > 0 ? correct / total : 0,
  }));

  const sorted = topicPerfs.sort((a, b) => a.accuracy - b.accuracy);
  const weakTopics = sorted.slice(0, 3).map(t => t.topic);
  const strongTopics = sorted.slice(-3).reverse().map(t => t.topic);

  const now = new Date();
  const dueFlashcards = allFlashcards.filter(f => !f.nextReviewAt || new Date(f.nextReviewAt) <= now);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  res.json({
    totalQuestionsAnswered,
    totalFlashcardsReviewed: reviewedFlashcards.length,
    accuracyPercentage,
    studyStreakDays,
    examReadinessPercent,
    currentDifficulty: userDifficulty,
    weakTopics,
    strongTopics,
    flashcardsDueToday: dueFlashcards.length,
    dailyFlashcardsLimit: user.isPro ? 9999 : 20,
    dailyQuestionsLimit: user.isPro ? 9999 : 10,
    dailyFlashcardsUsed: user.dailyFlashcardsUsed,
    dailyQuestionsUsed: user.dailyQuestionsUsed,
  });
});

// GET /progress/topics
router.get("/progress/topics", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const { examType } = req.query;

  const attemptsQuery = examType
    ? and(eq(userQuestionAttemptsTable.userId, userId), eq(userQuestionAttemptsTable.examType, examType as string))
    : eq(userQuestionAttemptsTable.userId, userId);

  const attempts = await db.select().from(userQuestionAttemptsTable).where(attemptsQuery);

  const topicMap = new Map<string, { correct: number; total: number }>();
  for (const a of attempts) {
    const t = topicMap.get(a.topic) || { correct: 0, total: 0 };
    t.total++;
    if (a.correct) t.correct++;
    topicMap.set(a.topic, t);
  }

  const topics = Array.from(topicMap.entries()).map(([topic, { correct, total }]) => ({
    topic,
    correct,
    total,
    accuracy: total > 0 ? Math.round((correct / total) * 100) / 100 : 0,
  }));

  res.json({ topics });
});

// GET /progress/activity
router.get("/progress/activity", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;

  const sessions = await db.select().from(studySessionsTable)
    .where(eq(studySessionsTable.userId, userId))
    .orderBy(desc(studySessionsTable.studiedAt));

  // Group by date
  const dayMap = new Map<string, { questionsAnswered: number; flashcardsReviewed: number; studyMinutes: number }>();
  for (const s of sessions) {
    const d = new Date(s.studiedAt);
    d.setHours(0, 0, 0, 0);
    const key = d.toISOString().split("T")[0];
    const existing = dayMap.get(key) || { questionsAnswered: 0, flashcardsReviewed: 0, studyMinutes: 0 };
    if (s.sessionType === "questions") {
      existing.questionsAnswered += s.questionsAnswered;
    } else {
      existing.flashcardsReviewed += s.questionsAnswered;
    }
    existing.studyMinutes += s.durationMinutes;
    dayMap.set(key, existing);
  }

  const activity = Array.from(dayMap.entries())
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 30);

  // Calculate streaks
  let currentStreak = 0;
  let longestStreak = 0;
  const dateSet = new Set(activity.map(a => a.date));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let check = new Date(today);
  while (dateSet.has(check.toISOString().split("T")[0])) {
    currentStreak++;
    check.setDate(check.getDate() - 1);
  }

  let tempStreak = 0;
  const sorted = activity.map(a => a.date).sort();
  for (let i = 0; i < sorted.length; i++) {
    if (i === 0) { tempStreak = 1; continue; }
    const prev = new Date(sorted[i - 1]);
    prev.setDate(prev.getDate() + 1);
    if (prev.toISOString().split("T")[0] === sorted[i]) {
      tempStreak++;
    } else {
      tempStreak = 1;
    }
    longestStreak = Math.max(longestStreak, tempStreak);
  }
  longestStreak = Math.max(longestStreak, currentStreak);

  res.json({ activity, currentStreak, longestStreak });
});

// GET /progress/difficulty-level
router.get("/progress/difficulty-level", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const { examType } = req.query;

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

  const thresholds: Record<string, number> = {
    beginner: 0.60,
    intermediate: 0.75,
    advanced: 0.85,
    expert: 1.0,
  };

  res.json({
    examType,
    currentDifficulty: userDifficulty,
    accuracyAtCurrentLevel: Math.round(accuracy * 100) / 100,
    timerSeconds: DIFFICULTY_TIMER[userDifficulty] || 90,
    nextLevelThreshold: thresholds[userDifficulty] || 1.0,
  });
});

// POST /progress/session
router.post("/progress/session", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session!.userId!;
  const { examType, sessionType, durationMinutes, questionsAnswered = 0, correctAnswers = 0 } = req.body;

  if (!examType || !sessionType || durationMinutes === undefined) {
    res.status(400).json({ error: "examType, sessionType, and durationMinutes are required" });
    return;
  }

  await db.insert(studySessionsTable).values({
    userId,
    examType,
    sessionType,
    durationMinutes,
    questionsAnswered,
    correctAnswers,
  });

  res.status(201).json({ message: "Session recorded" });
});

export default router;
