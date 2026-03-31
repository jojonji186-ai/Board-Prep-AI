import { pgTable, text, serial, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const questionsTable = pgTable("questions", {
  id: serial("id").primaryKey(),
  examType: text("exam_type").notNull(), // NCLEX | USMLE
  topic: text("topic").notNull(),
  questionText: text("question_text").notNull(),
  questionType: text("question_type").notNull().default("text"), // text | image | audio
  imageUrl: text("image_url"),
  audioUrl: text("audio_url"),
  options: jsonb("options").notNull().$type<Array<{ id: string; text: string }>>(),
  correctOptionId: text("correct_option_id").notNull(),
  explanation: text("explanation").notNull(),
  difficulty: text("difficulty").notNull().default("beginner"), // beginner | intermediate | advanced | expert
  difficultyScore: integer("difficulty_score").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertQuestionSchema = createInsertSchema(questionsTable).omit({ id: true, createdAt: true });
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Question = typeof questionsTable.$inferSelect;
