import { useState } from "react";
import { useGetProgress, useGetTopicBreakdown, useGetRecentActivity, useGetMe } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BrainCircuit, CheckCircle2, Flame, Lock, Target, TrendingUp, Heart, ArrowRight, Stethoscope } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

function StatCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string | number; sub?: string; icon: React.ElementType; color: string;
}) {
  return (
    <Card className={`border-l-4 ${color}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className="h-5 w-5 text-muted-foreground opacity-60" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-extrabold">{value}</div>
        {sub && <p className="text-xs text-muted-foreground mt-1.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const [examType, setExamType] = useState<"NCLEX" | "USMLE">("NCLEX");
  
  const { data: user } = useGetMe();
  const { data: progress, isLoading: isLoadingProgress } = useGetProgress({ examType });
  const { data: topics, isLoading: isLoadingTopics } = useGetTopicBreakdown({ examType });
  const { data: activity } = useGetRecentActivity();

  const isNewUser = !progress || progress.totalQuestionsAnswered === 0;
  const dailyQsUsed = user?.dailyQuestionsUsed || 0;
  const dailyGoal = user?.isPro ? 50 : 30;
  const dailyProgress = Math.min((dailyQsUsed / dailyGoal) * 100, 100);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {user?.name ? `Welcome back, ${user.name.split(" ")[0]}` : "Dashboard"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isNewUser ? "Here's where your journey begins. No pressure — just start." : "Track your progress and see how far you've come."}
          </p>
        </div>
        
        <Tabs value={examType} onValueChange={(v) => setExamType(v as "NCLEX" | "USMLE")} className="w-full md:w-auto">
          <TabsList className="grid w-full grid-cols-2 md:w-[280px]">
            <TabsTrigger value="NCLEX" className="gap-2"><Stethoscope className="h-4 w-4" />NCLEX</TabsTrigger>
            <TabsTrigger value="USMLE" className="gap-2"><BrainCircuit className="h-4 w-4" />USMLE</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* "Where to start" for new users */}
      {isNewUser && !isLoadingProgress && (
        <Card className="mb-8 border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50">
          <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="bg-white p-3 rounded-2xl border border-emerald-100">
              <Heart className="h-8 w-8 text-emerald-500" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg text-emerald-900 mb-1">Not sure where to start?</h3>
              <p className="text-emerald-700 text-sm">
                Most students begin with <strong>Anatomy & Physiology</strong> — it builds the foundation everything else sits on.
                Pick a subject from your hub and work through it steadily. There's no rush.
              </p>
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 gap-2" asChild>
              <Link href={`/${examType.toLowerCase()}`}>
                {examType === "NCLEX" ? <Stethoscope className="h-4 w-4" /> : <BrainCircuit className="h-4 w-4" />}
                Go to {examType} Hub <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Daily Goal */}
      <Card className="mb-8 bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-semibold text-sm">Today's study goal</p>
              <p className="text-xs text-muted-foreground mt-0.5">gentle and encouraging — not a strict quota</p>
            </div>
            <p className="text-sm font-bold">{dailyQsUsed} <span className="font-normal text-muted-foreground">/ {dailyGoal} questions</span></p>
          </div>
          <Progress value={dailyProgress} className="h-2.5" />
          <p className="text-xs text-muted-foreground mt-2 italic">
            {dailyProgress >= 100
              ? "You've hit today's goal. That's real consistency — it adds up."
              : dailyProgress >= 50
              ? "You're halfway there. Keep the momentum going."
              : "Every question you answer today builds the foundation for exam day."}
          </p>
        </CardContent>
      </Card>

      {/* Free tier prompt */}
      {!user?.isPro && (
        <Card className="mb-8 border-amber-200/60 bg-amber-50/40">
          <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5">
            <div>
              <h3 className="font-semibold flex items-center gap-2 text-amber-800">
                <Lock className="h-4 w-4" />
                Free plan active
              </h3>
              <p className="text-muted-foreground text-sm mt-0.5">
                {dailyQsUsed}/{dailyGoal} questions and {user?.dailyFlashcardsUsed || 0}/20 flashcards used today.
                Upgrade to keep going without limits.
              </p>
            </div>
            <Button asChild className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0">
              <Link href="/upgrade">Unlock Pro</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      {isLoadingProgress ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[1,2,3,4].map(i => <Card key={i} className="h-28 animate-pulse bg-muted/50" />)}
        </div>
      ) : progress ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Exam Readiness"
            value={`${progress.examReadinessPercent}%`}
            sub={progress.examReadinessPercent >= 70 ? "Looking strong!" : "Building steadily"}
            icon={Target}
            color="border-l-emerald-400"
          />
          <StatCard
            label="Accuracy"
            value={`${progress.accuracyPercentage}%`}
            sub={`${progress.totalQuestionsAnswered} questions answered`}
            icon={CheckCircle2}
            color="border-l-blue-400"
          />
          <StatCard
            label="Study Streak"
            value={`${progress.studyStreakDays} ${progress.studyStreakDays === 1 ? "day" : "days"}`}
            sub={progress.studyStreakDays >= 3 ? "You're on a roll!" : "Start a streak today"}
            icon={Flame}
            color="border-l-orange-400"
          />
          <StatCard
            label="Current Level"
            value={progress.currentDifficulty.charAt(0).toUpperCase() + progress.currentDifficulty.slice(1)}
            sub="Adapts to your performance"
            icon={TrendingUp}
            color="border-l-violet-400"
          />
        </div>
      ) : null}

      {/* Exam Readiness bar */}
      {progress && (
        <Card className="mb-8">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-semibold">{examType} Readiness</p>
                <p className="text-xs text-muted-foreground mt-0.5">Based on your recent accuracy and consistency</p>
              </div>
              <span className={`text-2xl font-extrabold ${
                progress.examReadinessPercent >= 70 ? "text-emerald-600" :
                progress.examReadinessPercent >= 50 ? "text-amber-600" : "text-slate-600"
              }`}>{progress.examReadinessPercent}%</span>
            </div>
            <Progress value={progress.examReadinessPercent} className="h-3" />
            <div className="flex justify-between mt-1.5 text-xs text-muted-foreground">
              <span>Beginning</span>
              <span>Ready to test</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Topic Performance + Activity */}
      <div className="grid md:grid-cols-2 gap-8">
        <Card className="flex flex-col h-[380px]">
          <CardHeader>
            <CardTitle>Topic Performance</CardTitle>
            <CardDescription>Your accuracy across {examType} subjects</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden relative">
            {!user?.isPro ? (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm m-4 border rounded-xl">
                <Lock className="h-10 w-10 text-muted-foreground mb-3" />
                <h3 className="text-base font-semibold mb-2">Topic Analytics</h3>
                <p className="text-muted-foreground text-center text-sm px-6 mb-4">
                  See exactly which subjects need more attention. Available with Pro.
                </p>
                <Button asChild size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  <Link href="/upgrade">Unlock Analytics</Link>
                </Button>
              </div>
            ) : isLoadingTopics ? (
              <div className="h-full flex items-center justify-center">
                <BrainCircuit className="h-8 w-8 animate-pulse text-muted-foreground" />
              </div>
            ) : topics?.topics && topics.topics.length > 0 ? (
              <div className="space-y-4 h-full overflow-y-auto pr-2">
                {topics.topics.map(t => (
                  <div key={t.topic}>
                    <div className="flex justify-between mb-1 text-sm">
                      <span className="font-medium truncate mr-4">{t.topic}</span>
                      <span className={`shrink-0 font-semibold ${t.accuracy >= 70 ? "text-emerald-600" : t.accuracy >= 50 ? "text-amber-600" : "text-red-500"}`}>
                        {t.accuracy}%
                      </span>
                    </div>
                    <Progress value={t.accuracy} className="h-2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
                <Target className="h-12 w-12 mb-3 opacity-20" />
                <p className="text-sm">Complete practice questions to see your topic breakdown.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col h-[380px]">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Study volume over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end pb-4 pt-4">
            {activity?.activity && activity.activity.length > 0 ? (
              <div className="flex items-end gap-2 h-full w-full">
                {activity.activity.map((day, i) => {
                  const maxVol = Math.max(...activity.activity.map(d => d.questionsAnswered + d.flashcardsReviewed), 10);
                  const total = day.questionsAnswered + day.flashcardsReviewed;
                  const heightPercent = Math.max((total / maxVol) * 100, 4);
                  
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                      <div className="relative w-full flex items-end justify-center h-44 bg-muted/20 rounded-t-sm">
                        <div 
                          className="w-full bg-emerald-400/70 rounded-t-sm transition-all group-hover:bg-emerald-500"
                          style={{ height: `${heightPercent}%` }}
                        />
                        {total > 0 && (
                          <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-popover text-popover-foreground text-xs p-2 rounded shadow-md pointer-events-none whitespace-nowrap z-10">
                            {total} items · {day.questionsAnswered} Qs, {day.flashcardsReviewed} cards
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mb-3 opacity-20" />
                <p className="text-sm">Your study history will appear here as you practice.</p>
                <Button variant="link" className="mt-2 text-emerald-600 text-sm p-0 h-auto" asChild>
                  <Link href={`/${examType.toLowerCase()}`}>Start studying →</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
