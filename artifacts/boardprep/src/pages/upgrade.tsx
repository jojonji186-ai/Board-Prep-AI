import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Heart, X, Sparkles, Star, Clock } from "lucide-react";
import { useGetMe } from "@workspace/api-client-react";

const PRO_FEATURES = [
  "Unlimited practice questions every day",
  "Unlimited flashcard reviews",
  "AI screenshot-to-flashcard generator",
  "Audio & visual question formats",
  "Full topic performance analytics",
  "Spaced repetition scheduling",
  "Adaptive difficulty progression",
  "Priority support",
];

const FREE_FEATURES = [
  "30 practice questions per day",
  "20 flashcard reviews per day",
  "Access to all NCLEX & USMLE subjects",
  "Text-based questions",
  "Basic progress dashboard",
];

const FREE_MISSING = [
  "AI screenshot-to-flashcard upload",
  "Audio & visual questions",
  "Topic analytics breakdown",
];

export default function Upgrade() {
  const { data: user } = useGetMe();

  const handleCheckout = (plan: "pro" | "bundle") => {
    window.location.href = `/api/checkout/${plan}`;
  };

  if (user?.isPro) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-12">
          <CheckCircle2 className="h-16 w-16 mx-auto mb-6 text-emerald-500" />
          <h1 className="text-3xl font-bold mb-4">You're on Pro</h1>
          <p className="text-muted-foreground text-lg mb-8">
            You have full access to everything — unlimited questions, flashcards, AI generation and all analytics.
            Use it well, and trust the process.
          </p>
          <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white" asChild>
            <Link href="/dashboard">Go to Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      {/* Header */}
      <div className="text-center mb-14 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700">
          <Heart className="h-4 w-4" /> You deserve the full experience
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          Upgrade to <span className="text-emerald-600">Pro</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          No pressure — your free plan is genuinely useful. But when you're ready to go deeper,
          Pro gives you the tools that make a real difference.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-14">
        {/* Free */}
        <div className="bg-card border rounded-3xl p-7 flex flex-col">
          <div className="mb-6">
            <h3 className="text-xl font-bold mb-1">Free</h3>
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-4xl font-extrabold">$0</span>
              <span className="text-muted-foreground">/forever</span>
            </div>
            {user && !user.isPro && (
              <div className="bg-secondary rounded-lg px-3 py-2 text-sm font-medium text-center text-muted-foreground">
                Your current plan
              </div>
            )}
          </div>
          <ul className="space-y-3 flex-1 mb-8">
            {FREE_FEATURES.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{f}</span>
              </li>
            ))}
            {FREE_MISSING.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground/50">
                <X className="h-4 w-4 shrink-0 mt-0.5" />
                <span className="line-through">{f}</span>
              </li>
            ))}
          </ul>
          <Button variant="outline" className="w-full" asChild>
            <Link href="/dashboard">Continue Free</Link>
          </Button>
        </div>

        {/* Pro Monthly */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-7 flex flex-col relative overflow-hidden ring-2 ring-emerald-400 ring-offset-2">
          <div className="absolute top-4 right-4">
            <span className="bg-emerald-400 text-slate-900 text-xs font-bold px-2.5 py-1 rounded-full">MOST POPULAR</span>
          </div>
          <div className="absolute bottom-0 right-0 opacity-5">
            <Sparkles className="h-48 w-48" />
          </div>
          
          <div className="mb-6 relative z-10">
            <h3 className="text-xl font-bold mb-1">Pro Monthly</h3>
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-4xl font-extrabold">$8.99</span>
              <span className="text-white/60">/month</span>
            </div>
            <p className="text-white/70 text-sm">Cancel anytime. No questions asked.</p>
          </div>
          
          <ul className="space-y-3 flex-1 mb-8 relative z-10">
            {PRO_FEATURES.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="font-medium">{f}</span>
              </li>
            ))}
          </ul>
          
          <Button
            size="lg"
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-base relative z-10"
            onClick={() => handleCheckout("pro")}
          >
            <Sparkles className="mr-2 h-5 w-5" />
            Subscribe — $8.99/mo
          </Button>
        </div>

        {/* Exam Bundle */}
        <div className="bg-card border-2 border-amber-200 rounded-3xl p-7 flex flex-col relative overflow-hidden">
          <div className="absolute top-4 right-4">
            <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Clock className="h-3 w-3" /> 90 DAYS
            </span>
          </div>
          <div className="absolute bottom-0 right-0 opacity-5">
            <Star className="h-48 w-48 text-amber-500" />
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-bold mb-1">Exam Bundle</h3>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-4xl font-extrabold">$20.99</span>
              <span className="text-muted-foreground">one-time</span>
            </div>
            <p className="text-sm text-muted-foreground">Full Pro access for 90 days. Perfect if your exam is coming up.</p>
          </div>
          
          <ul className="space-y-3 flex-1 mb-8">
            {PRO_FEATURES.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{f}</span>
              </li>
            ))}
            <li className="flex items-start gap-2 text-sm font-semibold text-amber-700">
              <Star className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              No recurring charges — pay once
            </li>
          </ul>

          <Button
            size="lg"
            variant="outline"
            className="w-full border-amber-400 text-amber-700 hover:bg-amber-50 font-bold"
            onClick={() => handleCheckout("bundle")}
          >
            <Star className="mr-2 h-5 w-5" />
            Get Bundle — $20.99
          </Button>
        </div>
      </div>

      {/* Reassurance */}
      <div className="max-w-2xl mx-auto text-center">
        <p className="text-muted-foreground text-sm">
          Payments are processed securely through Polar. You can cancel your monthly subscription at any time.
          If you run into any issues after payment, your account will be upgraded within minutes.
        </p>
        <p className="text-muted-foreground text-xs mt-3 italic">
          You're already studying and that matters. This app is here to support you, whatever plan you're on.
        </p>
      </div>
    </div>
  );
}
