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
import { BrainCircuit, Loader2, AlertCircle, Clock, Volume2, Image as ImageIcon, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useQueryClient } from "@tanstack/react-query";

interface PracticeProps {
  examType: "NCLEX" | "USMLE";
}

export default function Practice({ examType }: PracticeProps) {
  const { data: user } = useGetMe();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch block of 10 questions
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
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes per question
  
  // Track stats for the end screen
  const [sessionStats, setSessionStats] = useState({ correct: 0, total: 0 });

  const questions = sessionData?.questions || [];
  const currentQuestion = questions[currentIndex];
  const isDone = currentIndex >= questions.length && questions.length > 0;

  // Timer logic
  useEffect(() => {
    if (result || !currentQuestion || isDone) return;
    
    // Reset timer for new question based on backend suggestion if available, otherwise 120s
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
      data: {
        selectedOptionId: selectedOption,
        timeSpentSeconds: timeSpent
      }
    }, {
      onSuccess: (data) => {
        setResult({
          correct: data.correct,
          explanation: data.explanation,
          correctOptionId: data.correctOptionId
        });
        
        setSessionStats(prev => ({
          total: prev.total + 1,
          correct: prev.correct + (data.correct ? 1 : 0)
        }));

        // Update progress cache blindly
        queryClient.invalidateQueries({ queryKey: getGetProgressQueryKey({ examType }) });
      },
      onError: (err) => {
        toast({
          title: "Error submitting answer",
          description: "Please try again.",
          variant: "destructive"
        });
      }
    });
  };

  const handleNext = () => {
    setSelectedOption(null);
    setResult(null);
    setCurrentIndex(prev => prev + 1);
  };

  const handleFinish = () => {
    // Record the block session
    recordSession.mutate({
      data: {
        examType,
        sessionType: "questions",
        durationMinutes: Math.ceil((sessionStats.total * 60) / 60) || 1, // rough estimate
        questionsAnswered: sessionStats.total,
        correctAnswers: sessionStats.correct
      }
    });
    
    // Redirect or reset
    refetch();
    setCurrentIndex(0);
    setSessionStats({ correct: 0, total: 0 });
  };

  // Free Tier Logic
  const isLimitReached = !user?.isPro && (user?.dailyQuestionsUsed || 0) >= 10;
  const showLimitWarning = !user?.isPro && (user?.dailyQuestionsUsed || 0) >= 8;

  if (isLimitReached) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
        <div className="bg-card border rounded-2xl p-12 shadow-sm">
          <BrainCircuit className="h-16 w-16 mx-auto mb-6 text-muted-foreground opacity-50" />
          <h2 className="text-3xl font-bold mb-4">Daily Limit Reached</h2>
          <p className="text-muted-foreground text-lg mb-8">
            You've completed your 10 free practice questions for today. Upgrade to Pro for unlimited adaptive practice and advanced analytics.
          </p>
          <div className="flex justify-center gap-4">
            <Button size="lg" className="bg-accent hover:bg-accent/90" asChild>
              <Link href="/upgrade">Upgrade to Pro</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/dashboard">Back to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isDone) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl">
        <Card className="border-2 text-center p-8">
          <CheckCircle2 className="h-20 w-20 mx-auto mb-6 text-primary" />
          <h2 className="text-3xl font-bold mb-2">Block Complete</h2>
          <p className="text-muted-foreground mb-8 text-lg">
            You answered {sessionStats.correct} out of {sessionStats.total} questions correctly ({Math.round((sessionStats.correct/sessionStats.total)*100)}%).
          </p>
          <div className="flex justify-center gap-4">
            <Button onClick={handleFinish} size="lg">Start Another Block</Button>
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{examType} Practice Block</h1>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-sm font-medium bg-secondary px-2.5 py-0.5 rounded-full text-secondary-foreground">
              Question {currentIndex + 1} of {questions.length}
            </span>
            {currentQuestion && (
              <span className={`text-sm font-medium px-2.5 py-0.5 rounded-full border ${
                currentQuestion.difficulty === 'expert' ? 'border-destructive text-destructive' :
                currentQuestion.difficulty === 'advanced' ? 'border-orange-500 text-orange-500' :
                currentQuestion.difficulty === 'intermediate' ? 'border-blue-500 text-blue-500' :
                'border-success text-success'
              } capitalize`}>
                {currentQuestion.difficulty}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-lg font-mono bg-card border px-4 py-2 rounded-lg shadow-sm">
          <Clock className={`h-5 w-5 ${timeLeft < 30 ? 'text-destructive animate-pulse' : 'text-muted-foreground'}`} />
          <span className={timeLeft < 30 ? 'text-destructive font-bold' : ''}>
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
          </span>
        </div>
      </div>

      {showLimitWarning && (
        <Alert className="mb-6 bg-orange-500/10 text-orange-600 border-orange-500/20">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="font-medium">
            You have used {user?.dailyQuestionsUsed}/10 free questions today.
          </AlertDescription>
        </Alert>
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
                <CardTitle className="text-xl leading-relaxed">{currentQuestion.questionText}</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                
                {/* Media rendering based on questionType */}
                {currentQuestion.questionType === "image" && currentQuestion.imageUrl && (
                  <div className="mb-6 border rounded-xl overflow-hidden bg-background">
                    {!user?.isPro ? (
                      <div className="p-8 text-center bg-secondary/30 relative">
                        <div className="absolute inset-0 backdrop-blur-md z-10 flex flex-col justify-center items-center">
                          <ImageIcon className="h-10 w-10 text-muted-foreground mb-2" />
                          <p className="font-semibold mb-2">Visual Question Locked</p>
                          <Button size="sm" asChild><Link href="/upgrade">Upgrade to Pro</Link></Button>
                        </div>
                        <img src={currentQuestion.imageUrl} className="max-h-[300px] mx-auto opacity-20 blur-sm" />
                      </div>
                    ) : (
                      <img src={currentQuestion.imageUrl} className="max-h-[300px] mx-auto object-contain w-full" />
                    )}
                  </div>
                )}

                {currentQuestion.questionType === "audio" && currentQuestion.audioUrl && (
                  <div className="mb-6 border rounded-xl p-4 bg-background">
                    {!user?.isPro ? (
                      <div className="text-center py-4 relative">
                        <div className="absolute inset-0 backdrop-blur-md z-10 flex flex-col justify-center items-center">
                          <Volume2 className="h-8 w-8 text-muted-foreground mb-2" />
                          <p className="font-semibold text-sm mb-2">Audio Question Locked</p>
                        </div>
                        <div className="flex items-center gap-4 opacity-20">
                          <Button variant="outline" size="icon" disabled><Volume2 /></Button>
                          <Progress value={30} className="h-2 flex-1" />
                        </div>
                      </div>
                    ) : (
                      <audio controls className="w-full">
                        <source src={currentQuestion.audioUrl} type="audio/mpeg" />
                        Your browser does not support the audio element.
                      </audio>
                    )}
                  </div>
                )}

                <div className="space-y-3">
                  {currentQuestion.options.map((option) => {
                    const isSelected = selectedOption === option.id;
                    const isCorrect = result?.correctOptionId === option.id;
                    const isWrongSelection = isSelected && !result?.correct;
                    const showResult = result !== null;

                    let btnClass = "w-full justify-start h-auto min-h-[64px] text-left px-6 py-4 whitespace-normal border-2 ";
                    
                    if (showResult) {
                      if (isCorrect) btnClass += "border-success bg-success/10 text-success-foreground hover:bg-success/10";
                      else if (isWrongSelection) btnClass += "border-destructive bg-destructive/10 text-destructive-foreground hover:bg-destructive/10 opacity-70";
                      else btnClass += "opacity-50 border-transparent bg-secondary";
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
                            ${showResult && isCorrect ? 'border-success bg-success text-white' : ''}
                            ${showResult && isWrongSelection ? 'border-destructive bg-destructive text-white' : ''}
                            ${!showResult && isSelected ? 'border-primary bg-primary text-primary-foreground' : ''}
                            ${!showResult && !isSelected ? 'border-muted-foreground/30' : ''}
                          `}>
                            {showResult && isCorrect && <CheckCircle2 className="h-4 w-4" />}
                            {showResult && isWrongSelection && <XCircle className="h-4 w-4" />}
                            {!showResult && isSelected && <div className="h-2 w-2 bg-current rounded-full" />}
                          </div>
                          <span className="text-base font-medium leading-relaxed">{option.text}</span>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
              <CardFooter className="bg-muted/5 border-t p-6">
                {!result ? (
                  <Button 
                    className="w-full h-12 text-lg" 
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
              <div className={`rounded-xl border-2 p-6 animate-in slide-in-from-right-4 fade-in duration-300 ${
                result.correct ? 'border-success bg-success/5' : 'border-destructive bg-destructive/5'
              }`}>
                <div className="flex items-center gap-3 mb-4">
                  {result.correct ? (
                    <>
                      <div className="bg-success text-white p-2 rounded-full"><CheckCircle2 className="h-6 w-6" /></div>
                      <h3 className="text-xl font-bold text-success-foreground">Correct!</h3>
                    </>
                  ) : (
                    <>
                      <div className="bg-destructive text-white p-2 rounded-full"><XCircle className="h-6 w-6" /></div>
                      <h3 className="text-xl font-bold text-destructive-foreground">Incorrect</h3>
                    </>
                  )}
                </div>
                <div className="prose prose-sm dark:prose-invert">
                  <h4 className="text-sm uppercase tracking-wider text-muted-foreground font-bold mb-2">Explanation</h4>
                  <p className="text-base leading-relaxed font-medium">{result.explanation}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border-2 border-dashed border-muted/50 p-6 flex items-center justify-center h-full min-h-[200px] text-muted-foreground text-center bg-muted/10">
                Submit your answer to see the detailed explanation.
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
