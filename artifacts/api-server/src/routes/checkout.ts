import express, { Router, type IRouter, type Request, type Response } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

const POLAR_PRO_CHECKOUT_URL = process.env.POLAR_PRO_CHECKOUT_URL || "";
const POLAR_BUNDLE_CHECKOUT_URL = process.env.POLAR_BUNDLE_CHECKOUT_URL || "";

// GET /checkout/pro — redirect to Polar.sh pro checkout
router.get("/checkout/pro", requireAuth, (req: Request, res: Response): void => {
  const userId = req.session!.userId!;
  
  if (!POLAR_PRO_CHECKOUT_URL) {
    res.status(503).json({ error: "Payment not configured", message: "Contact support to activate your Pro plan." });
    return;
  }

  try {
    const checkoutUrl = new URL(POLAR_PRO_CHECKOUT_URL);
    checkoutUrl.searchParams.set("metadata[userId]", String(userId));
    checkoutUrl.searchParams.set("success_url", `${req.protocol}://${req.get("host")}/api/checkout/success?plan=pro`);
    res.redirect(checkoutUrl.toString());
  } catch {
    res.redirect(POLAR_PRO_CHECKOUT_URL);
  }
});

// GET /checkout/bundle — redirect to Polar.sh bundle checkout
router.get("/checkout/bundle", requireAuth, (req: Request, res: Response): void => {
  const userId = req.session!.userId!;

  if (!POLAR_BUNDLE_CHECKOUT_URL) {
    res.status(503).json({ error: "Payment not configured", message: "Contact support to activate your Bundle plan." });
    return;
  }

  try {
    const checkoutUrl = new URL(POLAR_BUNDLE_CHECKOUT_URL);
    checkoutUrl.searchParams.set("metadata[userId]", String(userId));
    checkoutUrl.searchParams.set("success_url", `${req.protocol}://${req.get("host")}/api/checkout/success?plan=bundle`);
    res.redirect(checkoutUrl.toString());
  } catch {
    res.redirect(POLAR_BUNDLE_CHECKOUT_URL);
  }
});

// GET /checkout/success — Polar redirects here after payment
router.get("/checkout/success", requireAuth, async (req: Request, res: Response): Promise<void> => {
  const userId = req.session!.userId!;

  try {
    await db.update(usersTable)
      .set({ isPro: true })
      .where(eq(usersTable.id, userId));

    // Redirect to frontend dashboard with upgraded flag
    const host = req.get("host") || "";
    const protocol = req.protocol;
    // Use the app domain (port 80 in replit)
    res.redirect(`${protocol}://${host.replace(/:.*/, "")}/dashboard?upgraded=1`);
  } catch {
    res.redirect("/dashboard");
  }
});

// POST /checkout/webhook — Polar.sh webhook for subscription lifecycle events
router.post("/checkout/webhook", express.raw({ type: "application/json" }), async (req: Request, res: Response): Promise<void> => {
  let body: any;
  try {
    body = JSON.parse(req.body.toString());
  } catch {
    res.status(400).json({ error: "Invalid JSON" });
    return;
  }

  const event = body.type;
  const metadata = body.data?.metadata || {};
  const userId = metadata.userId ? parseInt(metadata.userId) : null;

  if (!userId || isNaN(userId)) {
    res.status(200).json({ received: true });
    return;
  }

  try {
    if (["subscription.created", "subscription.updated", "order.created"].includes(event)) {
      const isActive = event === "order.created" || body.data?.status === "active";
      await db.update(usersTable).set({ isPro: isActive }).where(eq(usersTable.id, userId));
    } else if (["subscription.canceled", "subscription.revoked"].includes(event)) {
      await db.update(usersTable).set({ isPro: false }).where(eq(usersTable.id, userId));
    }
  } catch {
    res.status(500).json({ error: "Webhook processing failed" });
    return;
  }

  res.status(200).json({ received: true });
});

export default router;
