import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Zap, ShieldCheck, BrainCircuit, X } from "lucide-react";
import { useGetMe } from "@workspace/api-client-react";

export default function Upgrade() {
  const { data: user } = useGetMe();

  return (
    <div className="container mx-auto px-4 py-16 max-w-5xl">
      <div className="text-center mb-16 space-y-4">
        <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-accent/10 text-accent">
          <Zap className="h-4 w-4 mr-1" /> Unlock Your Full Potential
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">Upgrade to Pro</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Get unlimited access to AI flashcard generation, advanced analytics, and all question types.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Free Plan */}
        <div className="bg-card border rounded-3xl p-8 flex flex-col shadow-sm">
          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-2">Basic</h3>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-extrabold">$0</span>
              <span className="text-muted-foreground font-medium">/forever</span>
            </div>
            {user && !user.isPro && (
              <div className="bg-secondary/50 rounded-lg p-3 text-sm font-medium text-center">
                Current Plan
              </div>
            )}
          </div>
          
          <ul className="space-y-5 flex-1">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <span>20 Flashcards per day</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <span>10 Practice Questions per day</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <span>Basic text-only questions</span>
            </li>
            <li className="flex items-start gap-3 text-muted-foreground/60">
              <X className="h-5 w-5 shrink-0 mt-0.5" />
              <span>No AI Image-to-Flashcard generator</span>
            </li>
            <li className="flex items-start gap-3 text-muted-foreground/60">
              <X className="h-5 w-5 shrink-0 mt-0.5" />
              <span>No Audio & Visual questions</span>
            </li>
            <li className="flex items-start gap-3 text-muted-foreground/60">
              <X className="h-5 w-5 shrink-0 mt-0.5" />
              <span>No Topic breakdown analytics</span>
            </li>
          </ul>
        </div>

        {/* Pro Plan */}
        <div className="bg-primary text-primary-foreground rounded-3xl p-8 flex flex-col relative overflow-hidden shadow-xl ring-2 ring-accent ring-offset-2 ring-offset-background">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <ShieldCheck className="h-48 w-48 -mr-10 -mt-10" />
          </div>
          
          <div className="mb-8 relative z-10">
            <div className="inline-flex bg-accent text-white px-3 py-1 rounded-full text-xs font-bold mb-4 uppercase tracking-wider">
              Recommended for test-takers
            </div>
            <h3 className="text-2xl font-bold mb-2">Pro</h3>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-extrabold">$29</span>
              <span className="text-primary-foreground/70 font-medium">/month</span>
            </div>
            {user?.isPro ? (
              <div className="bg-accent/20 text-accent-foreground rounded-lg p-3 text-sm font-medium text-center border border-accent/30">
                You are on Pro
              </div>
            ) : (
              <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-white font-bold text-lg h-12">
                Subscribe Now
              </Button>
            )}
          </div>
          
          <ul className="space-y-5 flex-1 relative z-10">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="font-medium">Unlimited Flashcards</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="font-medium">Unlimited Practice Questions</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="font-medium">AI Image-to-Flashcard generator</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="font-medium">Audio & Visual question formats</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="font-medium">Advanced topic breakdown & analytics</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="font-medium">Priority support</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-20 text-center max-w-2xl mx-auto">
        <BrainCircuit className="h-10 w-10 mx-auto text-muted-foreground mb-4 opacity-50" />
        <h3 className="text-xl font-bold mb-2">Why BoardPrep AI Pro?</h3>
        <p className="text-muted-foreground">
          Students who use our advanced analytics and AI flashcards score on average 15% higher on mock exams. The Pro plan gives you the exact tools you need to stop guessing and start knowing.
        </p>
      </div>
    </div>
  );
}
