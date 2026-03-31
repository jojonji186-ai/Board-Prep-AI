import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BrainCircuit, CopyPlus, BookOpen, PlayCircle, Stethoscope, Heart, Pill, Microscope, Baby, Brain, Users, ShieldPlus, Leaf, Scale, Activity, Zap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetProgress, useGetMe } from "@workspace/api-client-react";
import { Progress } from "@/components/ui/progress";

const NCLEX_SUBJECTS = [
  { name: "Anatomy & Physiology", icon: Activity, color: "bg-blue-500/10 text-blue-600", desc: "Body systems, structures and functions" },
  { name: "Microbiology", icon: Microscope, color: "bg-purple-500/10 text-purple-600", desc: "Bacteria, viruses, infection control" },
  { name: "Nutrition & Diet Therapy", icon: Leaf, color: "bg-lime-500/10 text-lime-600", desc: "Therapeutic diets, nutrients, deficiencies" },
  { name: "Fundamentals of Nursing", icon: Heart, color: "bg-rose-500/10 text-rose-600", desc: "Core nursing skills and concepts" },
  { name: "Medical-Surgical Nursing", icon: ShieldPlus, color: "bg-orange-500/10 text-orange-600", desc: "Adult health conditions and interventions" },
  { name: "Pharmacology", icon: Pill, color: "bg-cyan-500/10 text-cyan-600", desc: "Drug classes, dosing, side effects" },
  { name: "Pathophysiology", icon: Zap, color: "bg-red-500/10 text-red-600", desc: "Disease mechanisms and alterations" },
  { name: "Pediatric Nursing", icon: Baby, color: "bg-yellow-500/10 text-yellow-600", desc: "Infant through adolescent care" },
  { name: "Maternal & Newborn Nursing", icon: Heart, color: "bg-pink-500/10 text-pink-600", desc: "OB, labor, delivery, postpartum" },
  { name: "Mental Health Nursing", icon: Brain, color: "bg-violet-500/10 text-violet-600", desc: "Psychiatric conditions and therapy" },
  { name: "Community Health Nursing", icon: Users, color: "bg-teal-500/10 text-teal-600", desc: "Public health, population care" },
  { name: "Gerontological Nursing", icon: Users, color: "bg-amber-500/10 text-amber-600", desc: "Elderly care, aging changes" },
  { name: "Leadership & Management", icon: Scale, color: "bg-indigo-500/10 text-indigo-600", desc: "Delegation, prioritization, staffing" },
  { name: "Safety & Infection Control", icon: ShieldPlus, color: "bg-green-500/10 text-green-600", desc: "SBAR, PPE, fall prevention" },
  { name: "Health Promotion", icon: Leaf, color: "bg-emerald-500/10 text-emerald-600", desc: "Prevention, screenings, education" },
  { name: "Psychosocial Integrity", icon: Brain, color: "bg-fuchsia-500/10 text-fuchsia-600", desc: "Coping, grief, therapeutic communication" },
  { name: "Basic Care & Comfort", icon: Heart, color: "bg-sky-500/10 text-sky-600", desc: "ADLs, hygiene, mobility, rest" },
  { name: "Physiological Integrity", icon: Activity, color: "bg-blue-600/10 text-blue-700", desc: "Reduction of risk, physiologic adaptation" },
  { name: "Ethics & Legal Concepts", icon: Scale, color: "bg-gray-500/10 text-gray-600", desc: "Informed consent, HIPAA, advocacy" },
];

export default function NclexHub() {
  const { data: progress } = useGetProgress({ examType: "NCLEX" });
  const { data: user } = useGetMe();

  const dailyQsUsed = user?.dailyQuestionsUsed || 0;
  const dailyGoal = user?.isPro ? 50 : 30;
  const dailyProgress = Math.min((dailyQsUsed / dailyGoal) * 100, 100);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
        <div className="bg-emerald-500/10 p-3 rounded-xl text-emerald-600">
          <Stethoscope className="h-8 w-8" />
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">NCLEX Prep</h1>
          <p className="text-muted-foreground">National Council Licensure Examination — RN & PN</p>
        </div>
        {progress && (
          <div className="text-right bg-card border rounded-xl px-5 py-3 shadow-sm">
            <p className="text-xs text-muted-foreground font-medium mb-1">Your Level</p>
            <p className="text-xl font-bold capitalize text-emerald-600">{progress.currentDifficulty}</p>
          </div>
        )}
      </div>

      {/* Daily gentle goal */}
      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-5 mb-8">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-emerald-700">Today's study goal</p>
          <p className="text-sm text-muted-foreground">{dailyQsUsed} / {dailyGoal} questions</p>
        </div>
        <Progress value={dailyProgress} className="h-2.5 bg-emerald-100" />
        <p className="text-xs text-emerald-600 mt-2">
          {dailyProgress >= 100 ? "You've hit your goal today — amazing work! 🌿" : "Take it one question at a time. You've got this."}
        </p>
      </div>

      {/* Quick Action Cards */}
      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <Card className="border-2 hover:border-emerald-400/50 transition-all hover:shadow-md flex flex-col">
          <CardHeader>
            <div className="flex justify-between items-start mb-2">
              <div className="p-2 bg-blue-500/10 text-blue-600 rounded-lg">
                <BrainCircuit className="h-6 w-6" />
              </div>
              {progress && (
                <div className="text-right">
                  <div className="text-xs font-medium text-muted-foreground">Accuracy</div>
                  <div className="font-bold text-blue-600">{progress.accuracyPercentage}%</div>
                </div>
              )}
            </div>
            <CardTitle className="text-2xl">Adaptive Practice</CardTitle>
            <CardDescription className="text-base">
              Questions that adjust to your level. Take your time — every attempt teaches you something.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end pt-4">
            <Button size="lg" className="w-full text-lg h-14 bg-primary hover:bg-primary/90" asChild>
              <Link href="/nclex/practice">
                <PlayCircle className="mr-2 h-5 w-5" />
                Start Practice Session
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-emerald-400/50 transition-all hover:shadow-md flex flex-col">
          <CardHeader>
            <div className="flex justify-between items-start mb-2">
              <div className="p-2 bg-emerald-500/10 text-emerald-600 rounded-lg">
                <BookOpen className="h-6 w-6" />
              </div>
              {progress !== undefined && (
                <div className="text-right">
                  <div className="text-xs font-medium text-muted-foreground">Due Today</div>
                  <div className="font-bold text-emerald-600">{progress?.flashcardsDueToday || 0}</div>
                </div>
              )}
            </div>
            <CardTitle className="text-2xl">Spaced Repetition</CardTitle>
            <CardDescription className="text-base">
              Cards you struggled with come back more often. Upload screenshots to create new ones instantly.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end pt-4">
            <Button size="lg" variant="outline" className="w-full text-lg h-14 border-2 hover:bg-emerald-50 hover:border-emerald-400" asChild>
              <Link href="/nclex/flashcards">
                <CopyPlus className="mr-2 h-5 w-5" />
                Review & Create Cards
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Subject Grid */}
      <div className="mb-4">
        <h2 className="text-xl font-bold mb-1">Study by Subject</h2>
        <p className="text-muted-foreground text-sm mb-6">
          New to nursing? Start with Anatomy & Physiology and Fundamentals. Build your foundation first.
        </p>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
          {NCLEX_SUBJECTS.map((subject) => (
            <Link key={subject.name} href={`/nclex/topic/${encodeURIComponent(subject.name)}`}>
              <div className="group bg-card rounded-xl border p-4 flex items-start gap-3 hover:border-emerald-400/60 hover:shadow-sm transition-all cursor-pointer">
                <div className={`p-2 rounded-lg shrink-0 ${subject.color}`}>
                  <subject.icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm group-hover:text-emerald-700 transition-colors">{subject.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{subject.desc}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
