import { useState } from "react";
import { useGetProgress, useGetTopicBreakdown, useGetRecentActivity, useGetMe } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BrainCircuit, CheckCircle2, Flame, Lock, Target, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [examType, setExamType] = useState<"NCLEX" | "USMLE">("NCLEX");
  
  const { data: user } = useGetMe();
  const { data: progress, isLoading: isLoadingProgress } = useGetProgress({ examType }, { query: { enabled: true } });
  const { data: topics, isLoading: isLoadingTopics } = useGetTopicBreakdown({ examType }, { query: { enabled: true } });
  const { data: activity } = useGetRecentActivity();

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Track your board prep progress and performance.</p>
        </div>
        
        <Tabs value={examType} onValueChange={(v) => setExamType(v as "NCLEX" | "USMLE")} className="w-full md:w-auto">
          <TabsList className="grid w-full grid-cols-2 md:w-[300px]">
            <TabsTrigger value="NCLEX">NCLEX</TabsTrigger>
            <TabsTrigger value="USMLE">USMLE</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {!user?.isPro && (
        <Card className="mb-8 border-accent/20 bg-accent/5">
          <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6">
            <div>
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Lock className="h-5 w-5 text-accent" />
                Free Tier Active
              </h3>
              <p className="text-muted-foreground text-sm mt-1">
                You have used {user?.dailyQuestionsUsed || 0}/10 questions and {user?.dailyFlashcardsUsed || 0}/20 flashcards today.
              </p>
            </div>
            <Button asChild className="bg-accent hover:bg-accent/90 shrink-0">
              <Link href="/upgrade">Upgrade to Pro</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {isLoadingProgress ? (
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="h-32 animate-pulse bg-muted/50" />
          ))}
        </div>
      ) : progress ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Exam Readiness</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress.examReadinessPercent}%</div>
              <Progress value={progress.examReadinessPercent} className="mt-3 h-2" />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress.accuracyPercentage}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {progress.totalQuestionsAnswered} total questions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
              <Flame className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress.studyStreakDays} Days</div>
              <p className="text-xs text-muted-foreground mt-1">
                Keep it up!
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Level</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">{progress.currentDifficulty}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Adaptive difficulty
              </p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="flex flex-col h-[400px]">
          <CardHeader>
            <CardTitle>Topic Performance</CardTitle>
            <CardDescription>Your accuracy across {examType} subjects</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden relative">
            {!user?.isPro ? (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm m-6 border rounded-lg">
                <Lock className="h-10 w-10 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Advanced Analytics Locked</h3>
                <p className="text-muted-foreground text-center text-sm px-8 mb-4">
                  Upgrade to Pro to see your performance breakdown by topic and identify weak areas.
                </p>
                <Button asChild variant="outline">
                  <Link href="/upgrade">Unlock Insights</Link>
                </Button>
              </div>
            ) : isLoadingTopics ? (
              <div className="h-full flex items-center justify-center">
                <BrainCircuit className="h-8 w-8 animate-pulse text-muted-foreground" />
              </div>
            ) : topics?.topics && topics.topics.length > 0 ? (
              <div className="space-y-4 h-full overflow-y-auto pr-4">
                {topics.topics.map(t => (
                  <div key={t.topic}>
                    <div className="flex justify-between mb-1 text-sm">
                      <span className="font-medium truncate mr-4">{t.topic}</span>
                      <span className="text-muted-foreground shrink-0">{t.accuracy}%</span>
                    </div>
                    <Progress value={t.accuracy} className="h-2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
                <Target className="h-12 w-12 mb-4 opacity-20" />
                <p>Not enough data to generate topic breakdown.</p>
                <p className="text-sm mt-1">Complete more practice questions.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col h-[400px]">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your study volume over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end pb-4 pt-8">
            {activity?.activity && activity.activity.length > 0 ? (
              <div className="flex items-end gap-2 h-full w-full">
                {activity.activity.map((day, i) => {
                  // Calculate height relative to max volume
                  const maxVol = Math.max(...activity.activity.map(d => d.questionsAnswered + d.flashcardsReviewed), 10);
                  const total = day.questionsAnswered + day.flashcardsReviewed;
                  const heightPercent = Math.max((total / maxVol) * 100, 5); // min 5% height
                  
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                      <div className="relative w-full flex items-end justify-center h-48 bg-muted/20 rounded-t-sm">
                        <div 
                          className="w-full bg-primary/80 rounded-t-sm transition-all group-hover:bg-primary"
                          style={{ height: `${heightPercent}%` }}
                        />
                        {/* Tooltip on hover */}
                        <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-popover text-popover-foreground text-xs p-2 rounded shadow-md pointer-events-none whitespace-nowrap z-10">
                          {total} items<br/>
                          <span className="text-muted-foreground">{day.questionsAnswered} Qs, {day.flashcardsReviewed} cards</span>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground truncate w-full text-center">
                        {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mb-4 opacity-20" />
                <p>No recent activity.</p>
                <p className="text-sm mt-1">Start studying to see your history.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
