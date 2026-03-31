import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";

const router: IRouter = Router();

router.post("/auth/register", async (req, res): Promise<void> => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    res.status(400).json({ error: "Missing required fields", message: "email, password, and name are required" });
    return;
  }

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing.length > 0) {
    res.status(400).json({ error: "Email already registered", message: "An account with this email already exists" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [user] = await db.insert(usersTable).values({
    email,
    passwordHash,
    name,
    isPro: false,
    dailyFlashcardsUsed: 0,
    dailyQuestionsUsed: 0,
    dailyResetAt: new Date(),
  }).returning();

  req.session!.userId = user.id;

  const { passwordHash: _, ...userOut } = user;
  res.status(201).json({ user: userOut, message: "Account created successfully" });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Missing required fields", message: "email and password are required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ error: "Invalid credentials", message: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials", message: "Invalid email or password" });
    return;
  }

  req.session!.userId = user.id;

  const { passwordHash: _, ...userOut } = user;
  res.json({ user: userOut, message: "Logged in successfully" });
});

router.post("/auth/logout", (req, res): void => {
  req.session?.destroy(() => {});
  res.json({ message: "Logged out successfully" });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  if (!req.session?.userId) {
    res.status(401).json({ error: "Unauthorized", message: "Not logged in" });
    return;
  }

  const userId = req.session.userId;

  // Check if daily limits should reset
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(401).json({ error: "Unauthorized", message: "User not found" });
    return;
  }

  // Reset daily counts if it's a new day
  const lastReset = new Date(user.dailyResetAt);
  const now = new Date();
  if (lastReset.toDateString() !== now.toDateString()) {
    const [updated] = await db.update(usersTable)
      .set({ dailyFlashcardsUsed: 0, dailyQuestionsUsed: 0, dailyResetAt: now })
      .where(eq(usersTable.id, userId))
      .returning();
    const { passwordHash: _, ...userOut } = updated;
    res.json(userOut);
    return;
  }

  const { passwordHash: _, ...userOut } = user;
  res.json(userOut);
});

export default router;
