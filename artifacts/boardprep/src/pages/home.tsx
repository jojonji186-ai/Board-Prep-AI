import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, BrainCircuit, CheckCircle2, ShieldCheck, Stethoscope, Zap } from "lucide-react";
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
      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col justify-center items-center py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-accent/20 via-background to-background"></div>
        
        <div className="max-w-4xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground">
            <span className="flex h-2 w-2 rounded-full bg-accent mr-2"></span>
            Now supporting NCLEX & USMLE
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-foreground">
            The precise study partner for <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">serious medical students.</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            BoardPrep AI adapts to your knowledge gaps, generates flashcards from your notes, and keeps you focused on what actually matters for the boards.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8" asChild>
              <Link href="/register">
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Precision engineering for your brain</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Stop wasting time on generic question banks. Our AI models analyze your performance to deliver exactly what you need to review.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: BrainCircuit,
                title: "Adaptive Questioning",
                desc: "Our algorithm adjusts difficulty in real-time based on your accuracy, just like the real exam."
              },
              {
                icon: Zap,
                title: "Instant AI Flashcards",
                desc: "Upload a screenshot of a tricky concept or UWorld explanation and we'll instantly generate optimized spaced-repetition cards."
              },
              {
                icon: ShieldCheck,
                title: "Confidence Analytics",
                desc: "Track your exam readiness with pinpoint accuracy across all major medical domains and body systems."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-card p-6 rounded-2xl border shadow-sm flex flex-col items-start text-left hover:shadow-md transition-all">
                <div className="bg-primary/10 p-3 rounded-lg mb-4 text-primary">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Simple, transparent pricing</h2>
          <p className="text-muted-foreground text-lg">Start for free. Upgrade when you need more power.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Tier */}
          <div className="bg-card border rounded-3xl p-8 flex flex-col">
            <div className="mb-6">
              <h3 className="text-2xl font-bold mb-2">Basic</h3>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold">$0</span>
                <span className="text-muted-foreground font-medium">/forever</span>
              </div>
              <p className="text-muted-foreground mt-4">Essential tools to get your feet wet.</p>
            </div>
            
            <ul className="space-y-4 mb-8 flex-1">
              {[
                "20 Flashcards / day",
                "10 Practice Questions / day",
                "Basic progress dashboard",
                "Text-only questions"
              ].map((feat, i) => (
                <li key={i} className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                  <span className="text-muted-foreground">{feat}</span>
                </li>
              ))}
            </ul>
            
            <Button variant="outline" className="w-full" asChild>
              <Link href="/register">Start Free</Link>
            </Button>
          </div>

          {/* Pro Tier */}
          <div className="bg-primary text-primary-foreground rounded-3xl p-8 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Stethoscope className="h-32 w-32" />
            </div>
            
            <div className="mb-6 relative z-10">
              <div className="inline-block bg-accent text-white px-3 py-1 rounded-full text-xs font-bold mb-4 uppercase tracking-wider">
                Most Popular
              </div>
              <h3 className="text-2xl font-bold mb-2">Pro</h3>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold">$29</span>
                <span className="text-primary-foreground/70 font-medium">/month</span>
              </div>
              <p className="text-primary-foreground/80 mt-4">Unlimited access for serious prep.</p>
            </div>
            
            <ul className="space-y-4 mb-8 flex-1 relative z-10">
              {[
                "Unlimited Flashcards",
                "Unlimited Practice Questions",
                "Advanced topic breakdown charts",
                "Audio & Visual question types",
                "AI Image-to-Flashcard generator"
              ].map((feat, i) => (
                <li key={i} className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-accent" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            
            <Button className="w-full bg-accent hover:bg-accent/90 text-white relative z-10" asChild>
              <Link href="/register">Get Pro</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
