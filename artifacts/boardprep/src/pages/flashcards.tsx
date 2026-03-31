import { useState, useRef } from "react";
import { 
  useGetDueFlashcards, 
  useReviewFlashcard, 
  useGenerateFlashcard, 
  useGetMe,
  getGetDueFlashcardsQueryKey,
  getGetProgressQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UploadCloud, BookOpen, Loader2, RefreshCw, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface FlashcardsProps {
  examType: "NCLEX" | "USMLE";
  topic?: string;
}

const ENCOURAGING = [
  "You're doing great — keep going!",
  "That's the way. One card at a time.",
  "Every review makes it stick a little more.",
  "You're building real knowledge here.",
  "Take your time. There's no rush.",
];

export default function Flashcards({ examType, topic }: FlashcardsProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: user } = useGetMe();
  
  const { data: dueData, isLoading: isLoadingCards, isError } = useGetDueFlashcards({ examType });
  const allCards = dueData?.flashcards || [];
  const flashcards = topic ? allCards.filter(c => c.topic === topic) : allCards;
  
  const reviewMutation = useReviewFlashcard();
  const generateMutation = useGenerateFlashcard();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [lastResult, setLastResult] = useState<"good" | "again" | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentCard = flashcards[currentIndex];
  const isDone = currentIndex >= flashcards.length && flashcards.length > 0;
  const noCardsDue = flashcards.length === 0 && !isLoadingCards && !isError;
  const encouragement = ENCOURAGING[currentIndex % ENCOURAGING.length];

  const handleReview = (quality: number) => {
    if (!currentCard) return;
    setLastResult(quality >= 3 ? "good" : "again");

    reviewMutation.mutate({ id: String(currentCard.id), data: { quality } }, {
      onSuccess: () => {
        setIsFlipped(false);
        setTimeout(() => {
          setCurrentIndex(prev => prev + 1);
          setLastResult(null);
        }, 600);
      },
      onError: () => {
        toast({ title: "Error saving review", description: "Please try again.", variant: "destructive" });
        setLastResult(null);
      }
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!user?.isPro && (user?.dailyFlashcardsUsed || 0) >= 20) {
      toast({ title: "Daily Limit Reached", description: "You've used your free flashcards for today.", variant: "destructive" });
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setIsUploading(true);
      generateMutation.mutate({
        data: { examType, imageBase64: base64 }
      }, {
        onSuccess: () => {
          toast({ title: "Flashcard Generated!", description: "The AI successfully parsed your screenshot." });
          queryClient.invalidateQueries({ queryKey: getGetDueFlashcardsQueryKey({ examType }) });
          queryClient.invalidateQueries({ queryKey: getGetProgressQueryKey({ examType }) });
          setCurrentIndex(0);
        },
        onError: (err) => {
          toast({
            title: "Generation Failed",
            description: err.error?.message || "Could not generate a flashcard from that image. Try a clearer screenshot.",
            variant: "destructive"
          });
        },
        onSettled: () => {
          setIsUploading(false);
          if (fileInputRef.current) fileInputRef.current.value = "";
        }
      });
    };
    reader.readAsDataURL(file);
  };

  const showLimitWarning = !user?.isPro && (user?.dailyFlashcardsUsed || 0) >= 15;
  const isLimitReached = !user?.isPro && (user?.dailyFlashcardsUsed || 0) >= 20;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{topic || examType} Flashcards</h1>
          <p className="text-muted-foreground mt-1">
            {flashcards.length > 0 
              ? `${flashcards.length} card${flashcards.length !== 1 ? "s" : ""} due today — you've got this`
              : "No cards currently due"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileUpload} 
          />
          <Button 
            variant="outline" 
            className="border-emerald-500 text-emerald-600 hover:bg-emerald-50"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || isLimitReached || !user?.isPro}
            title={!user?.isPro ? "AI screenshot upload is a Pro feature" : "Upload a screenshot to generate a flashcard"}
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            {isUploading ? "Generating…" : "AI from Screenshot"}
            {!user?.isPro && <span className="ml-1 text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">Pro</span>}
          </Button>
        </div>
      </div>

      {showLimitWarning && !isLimitReached && (
        <Alert className="mb-6 bg-amber-500/10 text-amber-700 border-amber-500/20">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="font-medium">
            You've used {user?.dailyFlashcardsUsed}/20 free flashcards today. <Link href="/upgrade" className="underline font-semibold">Upgrade to Pro for unlimited.</Link>
          </AlertDescription>
        </Alert>
      )}

      {isLimitReached && (
        <Alert className="mb-6 bg-amber-500/10 border-amber-500/20">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="font-medium flex items-center justify-between gap-4 flex-wrap">
            <span className="text-amber-700">You've reached your free limit for today — great work getting this far!</span>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" asChild>
              <Link href="/upgrade">Unlock Unlimited</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="max-w-2xl mx-auto min-h-[420px]">
        {isLoadingCards ? (
          <div className="h-[420px] flex flex-col items-center justify-center border-2 border-dashed rounded-2xl bg-muted/20 gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-muted-foreground text-sm">Loading your cards…</p>
          </div>
        ) : isDone ? (
          <Card className="h-[420px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-emerald-300">
            <CheckCircle2 className="h-16 w-16 text-emerald-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">All caught up!</h2>
            <p className="text-muted-foreground mb-2">You've reviewed all your due {examType} flashcards.</p>
            <p className="text-emerald-600 text-sm font-medium mb-6">That consistency is exactly what builds memory.</p>
            <Button variant="outline" onClick={() => { setCurrentIndex(0); }}>
              <RefreshCw className="mr-2 h-4 w-4" /> Review Again
            </Button>
          </Card>
        ) : noCardsDue ? (
          <Card className="h-[420px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed">
            <BookOpen className="h-16 w-16 text-muted-foreground mb-4 opacity-30" />
            <h2 className="text-2xl font-bold mb-2">No Cards Yet</h2>
            <p className="text-muted-foreground mb-2 max-w-md">
              Upload a screenshot of a practice question, UWorld explanation, or any study material — our AI will turn it into a flashcard instantly.
            </p>
            <p className="text-sm text-muted-foreground mb-6 italic">Pro feature: AI screenshot upload</p>
            {user?.isPro ? (
              <Button onClick={() => fileInputRef.current?.click()} className="bg-emerald-600 hover:bg-emerald-700">
                <UploadCloud className="mr-2 h-4 w-4" /> Upload Screenshot
              </Button>
            ) : (
              <Button asChild variant="outline" className="border-emerald-500 text-emerald-600">
                <Link href="/upgrade">Unlock AI Flashcards</Link>
              </Button>
            )}
          </Card>
        ) : currentCard && !isLimitReached ? (
          <div>
            {/* Encouragement */}
            <p className="text-center text-sm text-muted-foreground mb-3 italic">{encouragement}</p>

            {/* Result glow */}
            <div className={`relative perspective-1000 h-[380px] transition-all duration-300 ${
              lastResult === "good" ? "drop-shadow-[0_0_20px_rgba(34,197,94,0.4)]" : 
              lastResult === "again" ? "drop-shadow-[0_0_20px_rgba(251,191,36,0.3)]" : ""
            }`}>
              <div 
                className={`w-full h-full transition-all duration-500 transform-style-3d cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`}
                onClick={() => !isFlipped && setIsFlipped(true)}
              >
                {/* Front */}
                <Card className="absolute inset-0 backface-hidden shadow-lg border-2 hover:border-emerald-300 transition-colors flex flex-col p-8">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-sm font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">{currentCard.topic}</span>
                    <span className="text-sm text-muted-foreground font-medium">{currentIndex + 1} / {flashcards.length}</span>
                  </div>
                  
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <h3 className="text-xl font-medium leading-relaxed">{currentCard.question}</h3>
                    {currentCard.imageUrl && (
                      <div className="mt-6 border rounded-lg p-2 bg-muted/20">
                        <img src={currentCard.imageUrl} alt="Flashcard visual" className="max-h-[150px] object-contain rounded" />
                      </div>
                    )}
                  </div>

                  <div className="text-center mt-6 text-muted-foreground text-sm font-medium animate-pulse">
                    Tap to reveal answer
                  </div>
                </Card>

                {/* Back */}
                <Card className="absolute inset-0 backface-hidden shadow-lg border-2 border-emerald-200 rotate-y-180 flex flex-col p-8 bg-emerald-50/30 overflow-y-auto">
                  <div className="mb-4 pb-4 border-b">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Question</span>
                    <p className="text-sm text-muted-foreground">{currentCard.question}</p>
                  </div>
                  
                  <div className="flex-1 flex flex-col mb-6">
                    <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-2 block">Answer</span>
                    <p className="text-xl font-medium mb-4">{currentCard.answer}</p>
                    
                    {currentCard.explanation && (
                      <div className="mt-4 p-4 bg-background rounded-lg border text-sm text-muted-foreground leading-relaxed">
                        <span className="font-semibold text-foreground mb-1 block">Why this matters:</span>
                        {currentCard.explanation}
                      </div>
                    )}

                    {currentCard.nextReviewAt && (
                      <p className="text-xs text-muted-foreground mt-4">
                        Next review: {new Date(currentCard.nextReviewAt).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                      </p>
                    )}
                  </div>

                  <div className="mt-auto space-y-2">
                    <p className="text-xs text-center text-muted-foreground mb-2">How did that feel?</p>
                    <div className="grid grid-cols-4 gap-2">
                      <Button 
                        variant="outline" 
                        className="border-amber-400 text-amber-600 hover:bg-amber-50 text-sm"
                        onClick={(e) => { e.stopPropagation(); handleReview(0); }}
                        disabled={reviewMutation.isPending}
                      >
                        Again
                      </Button>
                      <Button 
                        variant="outline" 
                        className="border-orange-400 text-orange-600 hover:bg-orange-50 text-sm"
                        onClick={(e) => { e.stopPropagation(); handleReview(2); }}
                        disabled={reviewMutation.isPending}
                      >
                        Hard
                      </Button>
                      <Button 
                        variant="outline" 
                        className="border-blue-400 text-blue-600 hover:bg-blue-50 text-sm"
                        onClick={(e) => { e.stopPropagation(); handleReview(4); }}
                        disabled={reviewMutation.isPending}
                      >
                        Good
                      </Button>
                      <Button 
                        variant="outline" 
                        className="border-emerald-400 text-emerald-600 hover:bg-emerald-50 text-sm"
                        onClick={(e) => { e.stopPropagation(); handleReview(5); }}
                        disabled={reviewMutation.isPending}
                      >
                        Easy
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
