import { useState, useEffect } from "react";
import { Link } from "wouter";
import { 
  useGetAdaptiveQuestions, 
  useAnswerQuestion, 
  useGetMe,
  getGetProgressQueryKey,
  useRecordSession
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { BrainCircuit, Loader2, Clock, Volume2, Image as ImageIcon, ArrowRight, CheckCircle2, XCircle, Heart } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

interface PracticeProps {
  examType: "NCLEX" | "USMLE";
  topic?: string;
}

const CORRECT_MESSAGES = [
  "That's right! You're building real confidence.",
  "Excellent work — your studying is paying off.",
  "Correct! That one wasn't easy. Well done.",
  "Yes! You're getting stronger with every question.",
  "Great recall. Keep that momentum going.",
];

const WRONG_MESSAGES = [
  "That was a tough one. Here's why the correct answer makes sense:",
  "No worries — this is exactly how learning works. Let's understand it together:",
  "That one catches a lot of people. The key is:",
  "Take a breath — understanding this now means you'll know it on exam day:",
  "Good try. Here's what makes the correct answer stand out:",
];

export default function Practice({ examType, topic }: PracticeProps) {
  const { data: user } = useGetMe();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: sessionData, isLoading, isError, refetch } = useGetAdaptiveQuestions(
    { examType, count: 10 },
    { query: { enabled: true, refetchOnWindowFocus: false } }
  );

  const answerMutation = useAnswerQuestion();
  const recordSession = useRecordSession();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [result, setResult] = useState<{ correct: boolean; explanation: string; correctOptionId: string } | null>(null);
  const [timeSpent, setTimeSpent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120);
  const [sessionStats, setSessionStats] = useState({ correct: 0, total: 0 });
  const [resultMsg, setResultMsg] = useState("");

  const questions = sessionData?.questions || [];
  const filteredQuestions = topic ? questions.filter(q => q.topic === topic) : questions;
  const currentQuestion = filteredQuestions[currentIndex];
  const isDone = currentIndex >= filteredQuestions.length && filteredQuestions.length > 0;

  useEffect(() => {
    if (result || !currentQuestion || isDone) return;
    setTimeLeft(sessionData?.timerSeconds || 120);
    setTimeSpent(0);
    const interval = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
      setTimeSpent(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [currentIndex, currentQuestion, result, isDone, sessionData?.timerSeconds]);

  const handleSubmit = () => {
    if (!selectedOption || !currentQuestion) return;

    answerMutation.mutate({
      id: String(currentQuestion.id),
      data: {
        selectedOptionId: selectedOption,
        timeSpentSeconds: timeSpent
      }
    }, {
      onSuccess: (data) => {
        const msgPool = data.correct ? CORRECT_MESSAGES : WRONG_MESSAGES;
        setResultMsg(msgPool[Math.floor(Math.random() * msgPool.length)]);
        setResult({
          correct: data.correct,
          explanation: data.explanation,
          correctOptionId: data.correctOptionId
        });
        setSessionStats(prev => ({
          total: prev.total + 1,
          correct: prev.correct + (data.correct ? 1 : 0)
        }));
        queryClient.invalidateQueries({ queryKey: getGetProgressQueryKey({ examType }) });
      },
      onError: () => {
        toast({ title: "Error submitting answer", description: "Please try again.", variant: "destructive" });
      }
    });
  };

  const handleNext = () => {
    setSelectedOption(null);
    setResult(null);
    setResultMsg("");
    setCurrentIndex(prev => prev + 1);
  };

  const handleFinish = () => {
    recordSession.mutate({
      data: {
        examType,
        sessionType: "questions",
        durationMinutes: Math.ceil((sessionStats.total * 60) / 60) || 1,
        questionsAnswered: sessionStats.total,
        correctAnswers: sessionStats.correct
      }
    });
    refetch();
    setCurrentIndex(0);
    setSessionStats({ correct: 0, total: 0 });
  };

  const isLimitReached = !user?.isPro && (user?.dailyQuestionsUsed || 0) >= 30;
  const showLimitWarning = !user?.isPro && (user?.dailyQuestionsUsed || 0) >= 25;

  if (isLimitReached) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
        <div className="bg-card border rounded-2xl p-12 shadow-sm">
          <Heart className="h-16 w-16 mx-auto mb-6 text-emerald-400 opacity-70" />
          <h2 className="text-3xl font-bold mb-4">Great work today!</h2>
          <p className="text-muted-foreground text-lg mb-4">
            You've completed your 30 free practice questions for today — that's something to be proud of.
          </p>
          <p className="text-muted-foreground mb-8">Ready to keep going? Upgrade for unlimited practice, spaced repetition and AI-powered flashcards.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white" asChild>
              <Link href="/upgrade">Unlock Unlimited</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/dashboard">View Your Progress</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isDone) {
    const pct = sessionStats.total > 0 ? Math.round((sessionStats.correct / sessionStats.total) * 100) : 0;
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl">
        <Card className="border-2 text-center p-8">
          <div className={`h-24 w-24 mx-auto mb-6 rounded-full flex items-center justify-center ${pct >= 70 ? "bg-emerald-50 text-emerald-500" : "bg-amber-50 text-amber-500"}`}>
            <CheckCircle2 className="h-12 w-12" />
          </div>
          <h2 className="text-3xl font-bold mb-2">Session Complete</h2>
          <p className={`text-5xl font-extrabold mb-4 ${pct >= 70 ? "text-emerald-600" : "text-amber-600"}`}>{pct}%</p>
          <p className="text-muted-foreground mb-2">
            {sessionStats.correct} of {sessionStats.total} questions correct
          </p>
          <p className="text-sm text-muted-foreground mb-8 italic">
            {pct >= 80 ? "Outstanding — you're really getting this material." :
             pct >= 60 ? "Solid session. The questions you missed are your best teachers right now." :
             "Don't be discouraged — review the explanations and you'll see improvement. That's how it works."}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button onClick={handleFinish} size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white">Start Another Block</Button>
            <Button variant="outline" size="lg" asChild>
              <Link href={`/${examType.toLowerCase()}`}>Back to Hub</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Progress & Meta */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{topic || examType} Practice</h1>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className="text-sm font-medium bg-secondary px-2.5 py-0.5 rounded-full text-secondary-foreground">
              Question {currentIndex + 1} of {filteredQuestions.length}
            </span>
            {currentQuestion && (
              <span className={`text-sm font-medium px-2.5 py-0.5 rounded-full border capitalize ${
                currentQuestion.difficulty === 'expert' ? 'border-red-400 text-red-500' :
                currentQuestion.difficulty === 'advanced' ? 'border-orange-400 text-orange-500' :
                currentQuestion.difficulty === 'intermediate' ? 'border-blue-400 text-blue-500' :
                'border-emerald-400 text-emerald-500'
              }`}>
                {currentQuestion.difficulty}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-lg font-mono bg-card border px-4 py-2 rounded-lg shadow-sm">
          <Clock className={`h-5 w-5 ${timeLeft < 30 ? 'text-amber-500 animate-pulse' : 'text-muted-foreground'}`} />
          <span className={timeLeft < 30 ? 'text-amber-600 font-bold' : ''}>
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <Progress value={(currentIndex / filteredQuestions.length) * 100} className="mb-6 h-1.5" />

      {showLimitWarning && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm">
          You've used {user?.dailyQuestionsUsed}/30 free questions today. <Link href="/upgrade" className="underline font-semibold">Upgrade for unlimited access.</Link>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-40 bg-muted/50 rounded-xl animate-pulse"></div>
          <div className="space-y-3">
            {[1,2,3,4].map(i => <div key={i} className="h-16 bg-muted/30 rounded-xl animate-pulse"></div>)}
          </div>
        </div>
      ) : currentQuestion ? (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <Card className="border-2 shadow-sm">
              <CardHeader className="pb-4 border-b bg-muted/10">
                <div className="text-xs font-bold text-primary uppercase tracking-wider mb-2">{currentQuestion.topic}</div>
                <CardTitle className="text-xl leading-relaxed font-medium">{currentQuestion.questionText}</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {/* Image question */}
                {currentQuestion.questionType === "image" && currentQuestion.imageUrl && (
                  <div className="mb-6 border rounded-xl overflow-hidden bg-background">
                    {!user?.isPro ? (
                      <div className="p-8 text-center bg-secondary/30 relative">
                        <div className="absolute inset-0 backdrop-blur-md z-10 flex flex-col justify-center items-center">
                          <ImageIcon className="h-10 w-10 text-muted-foreground mb-2" />
                          <p className="font-semibold mb-1">Visual Question</p>
                          <p className="text-sm text-muted-foreground mb-3">Available with Pro</p>
                          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" asChild>
                            <Link href="/upgrade">Unlock Pro</Link>
                          </Button>
                        </div>
                        <img src={currentQuestion.imageUrl} className="max-h-[300px] mx-auto opacity-20 blur-sm" />
                      </div>
                    ) : (
                      <img src={currentQuestion.imageUrl} className="max-h-[300px] mx-auto object-contain w-full" />
                    )}
                  </div>
                )}

                {/* Audio question */}
                {currentQuestion.questionType === "audio" && currentQuestion.audioUrl && (
                  <div className="mb-6 border rounded-xl p-4 bg-background">
                    {!user?.isPro ? (
                      <div className="text-center py-4 relative">
                        <div className="absolute inset-0 backdrop-blur-md z-10 flex flex-col justify-center items-center">
                          <Volume2 className="h-8 w-8 text-muted-foreground mb-2" />
                          <p className="font-semibold text-sm mb-1">Audio Question</p>
                          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" asChild>
                            <Link href="/upgrade">Unlock Pro</Link>
                          </Button>
                        </div>
                        <div className="flex items-center gap-4 opacity-20">
                          <Volume2 className="h-6 w-6" />
                          <div className="h-2 flex-1 bg-muted rounded-full"></div>
                        </div>
                      </div>
                    ) : (
                      <audio controls className="w-full">
                        <source src={currentQuestion.audioUrl} type="audio/mpeg" />
                      </audio>
                    )}
                  </div>
                )}

                {/* Options */}
                <div className="space-y-3">
                  {currentQuestion.options.map((option) => {
                    const isSelected = selectedOption === option.id;
                    const isCorrect = result?.correctOptionId === option.id;
                    const isWrongSelection = isSelected && !result?.correct;
                    const showResult = result !== null;

                    let btnClass = "w-full justify-start h-auto min-h-[64px] text-left px-6 py-4 whitespace-normal border-2 transition-all duration-200 ";
                    
                    if (showResult) {
                      if (isCorrect) btnClass += "border-emerald-400 bg-emerald-50 text-emerald-900 hover:bg-emerald-50";
                      else if (isWrongSelection) btnClass += "border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-50";
                      else btnClass += "opacity-40 border-transparent bg-secondary";
                    } else {
                      btnClass += isSelected 
                        ? "border-primary bg-primary/5 shadow-sm" 
                        : "border-transparent bg-secondary hover:border-primary/30 hover:bg-secondary/80";
                    }

                    return (
                      <Button
                        key={option.id}
                        variant="ghost"
                        className={btnClass}
                        onClick={() => !showResult && setSelectedOption(option.id)}
                        disabled={showResult || (!user?.isPro && currentQuestion.questionType !== 'text')}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`mt-0.5 shrink-0 h-6 w-6 rounded-full border-2 flex items-center justify-center
                            ${showResult && isCorrect ? 'border-emerald-400 bg-emerald-400 text-white' : ''}
                            ${showResult && isWrongSelection ? 'border-amber-400 bg-amber-400 text-white' : ''}
                            ${!showResult && isSelected ? 'border-primary bg-primary text-primary-foreground' : ''}
                            ${!showResult && !isSelected ? 'border-muted-foreground/30' : ''}
                          `}>
                            {showResult && isCorrect && <CheckCircle2 className="h-3.5 w-3.5" />}
                            {showResult && isWrongSelection && <XCircle className="h-3.5 w-3.5" />}
                            {!showResult && isSelected && <div className="h-2 w-2 bg-current rounded-full" />}
                          </div>
                          <span className="text-base leading-relaxed">{option.text}</span>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
              <CardFooter className="bg-muted/5 border-t p-6">
                {!result ? (
                  <Button 
                    className="w-full h-12 text-lg bg-primary hover:bg-primary/90" 
                    disabled={!selectedOption || answerMutation.isPending || (!user?.isPro && currentQuestion.questionType !== 'text')}
                    onClick={handleSubmit}
                  >
                    {answerMutation.isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                    Submit Answer
                  </Button>
                ) : (
                  <Button className="w-full h-12 text-lg bg-primary hover:bg-primary/90" onClick={handleNext}>
                    Next Question <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                )}
              </CardFooter>
            </Card>
          </div>

          {/* Explanation Sidebar */}
          <div className="lg:col-span-4">
            {result ? (
              <div className={`rounded-2xl border-2 p-6 animate-in slide-in-from-right-4 fade-in duration-300 ${
                result.correct ? 'border-emerald-300 bg-emerald-50/50' : 'border-amber-300 bg-amber-50/50'
              }`}>
                <div className="flex items-center gap-3 mb-4">
                  {result.correct ? (
                    <>
                      <div className="bg-emerald-100 text-emerald-600 p-2 rounded-full">
                        <CheckCircle2 className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-emerald-800">Correct!</h3>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="bg-amber-100 text-amber-600 p-2 rounded-full">
                        <XCircle className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-amber-800">Not quite</h3>
                      </div>
                    </>
                  )}
                </div>

                <p className={`text-sm italic mb-4 ${result.correct ? "text-emerald-700" : "text-amber-700"}`}>
                  {resultMsg}
                </p>

                <div>
                  <h4 className="text-xs uppercase tracking-wider text-muted-foreground font-bold mb-2">Explanation</h4>
                  <p className="text-sm leading-relaxed text-foreground">{result.explanation}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-muted/50 p-6 flex flex-col items-center justify-center h-full min-h-[200px] text-muted-foreground text-center bg-muted/10">
                <BrainCircuit className="h-10 w-10 mb-3 opacity-20" />
                <p className="text-sm">Select an answer and submit to see the explanation.</p>
                <p className="text-xs mt-2 italic">Take your time — there's no penalty for reading carefully.</p>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
