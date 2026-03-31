import { pgTable, serial, integer, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { questionsTable } from "./questions";

export const userQuestionAttemptsTable = pgTable("user_question_attempts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  questionId: integer("question_id").notNull().references(() => questionsTable.id),
  examType: text("exam_type").notNull(),
  topic: text("topic").notNull(),
  difficulty: text("difficulty").notNull(),
  selectedOptionId: text("selected_option_id").notNull(),
  correct: boolean("correct").notNull(),
  timeSpentSeconds: integer("time_spent_seconds").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertUserQuestionAttemptSchema = createInsertSchema(userQuestionAttemptsTable).omit({ id: true, createdAt: true });
export type InsertUserQuestionAttempt = z.infer<typeof insertUserQuestionAttemptSchema>;
export type UserQuestionAttempt = typeof userQuestionAttemptsTable.$inferSelect;
