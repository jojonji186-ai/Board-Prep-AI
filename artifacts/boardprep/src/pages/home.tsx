import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, BrainCircuit, CheckCircle2, BookOpen, Stethoscope, Heart, Sparkles } from "lucide-react";
import { useGetMe } from "@workspace/api-client-react";

export default function Home() {
  const [, setLocation] = useLocation();
  const { data: user } = useGetMe({
    query: { retry: false }
  });

  if (user) {
    setLocation("/dashboard");
    return null;
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero */}
      <section className="relative flex-1 flex flex-col justify-center items-center py-24 px-4 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-emerald-50 via-background to-sky-50/30"></div>
        
        <div className="max-w-4xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Now supporting NCLEX & USMLE — all stages
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
            Your calm, supportive
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
              study companion.
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            BoardPrep AI guides you from first-year fundamentals to board exam readiness — 
            at your own pace, with warmth and encouragement every step of the way.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8 bg-emerald-600 hover:bg-emerald-700 text-white" asChild>
              <Link href="/register">
                Start Studying Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>

          <p className="text-sm text-muted-foreground">No credit card needed · 30 free questions per day · All subjects included</p>
        </div>
      </section>

      {/* How it feels */}
      <section className="py-20 bg-white border-y">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Built for how students actually learn</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Not a cold question bank. A thoughtful companion that adapts to you, 
              explains things clearly, and helps you feel genuinely ready.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: BrainCircuit,
                color: "bg-blue-50 text-blue-600",
                title: "Adapts to your level",
                desc: "Questions gradually adjust to your accuracy. Start at Beginner and progress naturally — no pressure, just growth."
              },
              {
                icon: Sparkles,
                color: "bg-emerald-50 text-emerald-600",
                title: "AI flashcards from screenshots",
                desc: "Upload a UWorld or textbook screenshot. Our AI reads it and generates a clean, structured flashcard in seconds."
              },
              {
                icon: Heart,
                color: "bg-rose-50 text-rose-600",
                title: "Warm, human feedback",
                desc: "When you get something wrong, the AI explains it like a supportive tutor — not a cold 'incorrect.' You learn more that way."
              },
              {
                icon: BookOpen,
                color: "bg-amber-50 text-amber-600",
                title: "Every subject, every stage",
                desc: "From Anatomy & Physiology to Leadership & Management — full NCLEX and USMLE curriculum for every year of study."
              },
              {
                icon: Stethoscope,
                color: "bg-violet-50 text-violet-600",
                title: "Spaced repetition built in",
                desc: "Cards you struggle with come back more often. Cards you know well space out naturally. This is how memory works."
              },
              {
                icon: CheckCircle2,
                color: "bg-teal-50 text-teal-600",
                title: "Progress you can see",
                desc: "Track your exam readiness, study streak and topic accuracy. Know exactly where you stand and where to focus next."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-card p-6 rounded-2xl border shadow-sm flex flex-col items-start text-left hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className={`${feature.color} p-3 rounded-xl mb-4`}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subjects preview */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-emerald-50/30">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-4">All the subjects you need</h2>
          <p className="text-muted-foreground text-lg mb-10 max-w-2xl mx-auto">
            Whether you're in your first semester or the week before boards — we have the right material at the right depth.
          </p>
          <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto mb-10">
            {[
              "Anatomy & Physiology", "Pharmacology", "Medical-Surgical Nursing", "Pathology",
              "Microbiology", "Pediatrics", "Mental Health", "Maternal & Newborn", 
              "Physiology", "Biochemistry", "Cardiovascular", "Immunology",
              "Leadership & Ethics", "Community Health", "Behavioral Sciences", "Emergency Medicine"
            ].map((subject, i) => (
              <span key={i} className="bg-white border border-emerald-100 text-slate-700 px-3 py-1.5 rounded-full text-sm font-medium shadow-sm">
                {subject}
              </span>
            ))}
            <span className="bg-emerald-600 text-white px-3 py-1.5 rounded-full text-sm font-medium">
              + many more →
            </span>
          </div>
          <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white h-14 px-8 text-lg" asChild>
            <Link href="/register">
              Explore All Subjects Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 container mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Simple, fair pricing</h2>
          <p className="text-muted-foreground text-lg">Start free. Upgrade when you're ready for more.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {/* Free */}
          <div className="bg-card border rounded-3xl p-7 flex flex-col">
            <h3 className="text-xl font-bold mb-1">Free</h3>
            <div className="flex items-baseline gap-1 mb-4">
              <span className="text-4xl font-extrabold">$0</span>
              <span className="text-muted-foreground">/forever</span>
            </div>
            <ul className="space-y-3 mb-8 flex-1 text-sm">
              {["30 questions per day", "20 flashcard reviews", "All subjects included", "Basic progress tracking"].map((f, i) => (
                <li key={i} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-muted-foreground" /><span className="text-muted-foreground">{f}</span></li>
              ))}
            </ul>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/register">Get Started</Link>
            </Button>
          </div>

          {/* Pro */}
          <div className="bg-slate-900 text-white rounded-3xl p-7 flex flex-col ring-2 ring-emerald-400 ring-offset-2 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-emerald-400 text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full">POPULAR</div>
            <h3 className="text-xl font-bold mb-1">Pro Monthly</h3>
            <div className="flex items-baseline gap-1 mb-4">
              <span className="text-4xl font-extrabold">$8.99</span>
              <span className="text-white/60">/month</span>
            </div>
            <ul className="space-y-3 mb-8 flex-1 text-sm">
              {["Unlimited questions & flashcards", "AI screenshot-to-flashcard", "Audio & visual questions", "Full analytics & spaced repetition"].map((f, i) => (
                <li key={i} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /><span>{f}</span></li>
              ))}
            </ul>
            <Button className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold" asChild>
              <Link href="/register">Start Free Trial</Link>
            </Button>
          </div>

          {/* Bundle */}
          <div className="bg-card border-2 border-amber-200 rounded-3xl p-7 flex flex-col">
            <h3 className="text-xl font-bold mb-1">Exam Bundle</h3>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-4xl font-extrabold">$20.99</span>
              <span className="text-muted-foreground">one-time</span>
            </div>
            <p className="text-xs text-muted-foreground mb-4">Full Pro access for 90 days</p>
            <ul className="space-y-3 mb-8 flex-1 text-sm">
              {["Everything in Pro", "No recurring charges", "Great for exam season", "Perfect study sprint"].map((f, i) => (
                <li key={i} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-amber-500" /><span>{f}</span></li>
              ))}
            </ul>
            <Button variant="outline" className="w-full border-amber-300 text-amber-700" asChild>
              <Link href="/register">Get Bundle</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer message */}
      <section className="py-16 text-center bg-emerald-600 text-white">
        <div className="container mx-auto px-4">
          <Heart className="h-10 w-10 mx-auto mb-4 opacity-70" />
          <h2 className="text-2xl font-bold mb-3">You're going to do great.</h2>
          <p className="text-emerald-100 max-w-xl mx-auto mb-8">
            The fact that you're studying — and looking for tools to help — already puts you ahead.
            We're here to support you every step of the way.
          </p>
          <Button size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50 font-bold h-14 px-8 text-lg" asChild>
            <Link href="/register">
              Start Your Journey Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
