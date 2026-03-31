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
import { Card, CardContent } from "@/components/ui/card";
import { UploadCloud, Image as ImageIcon, Loader2, RefreshCw, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface FlashcardsProps {
  examType: "NCLEX" | "USMLE";
}

export default function Flashcards({ examType }: FlashcardsProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: user } = useGetMe();
  
  // Queries
  const { data: dueData, isLoading: isLoadingCards, isError } = useGetDueFlashcards({ examType });
  const flashcards = dueData?.flashcards || [];
  
  // Mutations
  const reviewMutation = useReviewFlashcard();
  const generateMutation = useGenerateFlashcard();

  // Local State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentCard = flashcards[currentIndex];
  const isDone = currentIndex >= flashcards.length && flashcards.length > 0;
  const noCardsDue = flashcards.length === 0 && !isLoadingCards && !isError;

  // Handle Review
  const handleReview = (quality: number) => {
    if (!currentCard) return;

    reviewMutation.mutate({ data: { quality } }, {
      onSuccess: () => {
        setIsFlipped(false);
        // Move to next card immediately for snappiness
        setTimeout(() => {
          setCurrentIndex(prev => prev + 1);
        }, 150);
      },
      onError: (err) => {
        toast({
          title: "Error saving review",
          description: "Please try again.",
          variant: "destructive"
        });
      }
    });
  };

  // Handle File Upload for AI Generation
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check limits for free tier
    if (!user?.isPro && (user?.dailyFlashcardsUsed || 0) >= 20) {
      toast({
        title: "Daily Limit Reached",
        description: "You've hit your free tier limit for flashcards today.",
        variant: "destructive"
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      
      setIsUploading(true);
      generateMutation.mutate({
        data: {
          examType,
          imageBase64: base64
        }
      }, {
        onSuccess: () => {
          toast({
            title: "Flashcard Generated!",
            description: "The AI successfully parsed your image.",
          });
          queryClient.invalidateQueries({ queryKey: getGetDueFlashcardsQueryKey({ examType }) });
          queryClient.invalidateQueries({ queryKey: getGetProgressQueryKey({ examType }) });
          // Reset view to show the new card if we were empty
          setCurrentIndex(0);
        },
        onError: (err) => {
          toast({
            title: "Generation Failed",
            description: err.error?.message || "Could not generate flashcard from image.",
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

  // Free Tier Alert
  const showLimitWarning = !user?.isPro && (user?.dailyFlashcardsUsed || 0) >= 15;
  const isLimitReached = !user?.isPro && (user?.dailyFlashcardsUsed || 0) >= 20;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{examType} Flashcards</h1>
          <p className="text-muted-foreground mt-1">
            {flashcards.length > 0 
              ? `${flashcards.length} cards due today`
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
            className="border-accent text-accent hover:bg-accent hover:text-white"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || isLimitReached}
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            AI Generate from Image
          </Button>
        </div>
      </div>

      {showLimitWarning && !isLimitReached && (
        <Alert className="mb-6 bg-orange-500/10 text-orange-600 border-orange-500/20">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="font-medium">
            You have used {user?.dailyFlashcardsUsed}/20 free flashcards today. <Link href="/upgrade" className="underline">Upgrade to Pro for unlimited.</Link>
          </AlertDescription>
        </Alert>
      )}

      {isLimitReached && (
        <Alert className="mb-6 bg-destructive/10 text-destructive border-destructive/20">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="font-medium flex items-center justify-between">
            <span>You've reached your daily limit of 20 flashcards.</span>
            <Button size="sm" variant="destructive" asChild>
              <Link href="/upgrade">Upgrade Now</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="max-w-2xl mx-auto min-h-[400px]">
        {isLoadingCards ? (
          <div className="h-[400px] flex items-center justify-center border-2 border-dashed rounded-xl bg-muted/20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : isDone ? (
          <Card className="h-[400px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed">
            <CheckCircle2 className="h-16 w-16 text-success mb-4" />
            <h2 className="text-2xl font-bold mb-2">You're all caught up!</h2>
            <p className="text-muted-foreground mb-6">You've reviewed all your due flashcards for {examType}.</p>
            <Button variant="outline" onClick={() => window.location.reload()}>
              <RefreshCw className="mr-2 h-4 w-4" /> Check for New Cards
            </Button>
          </Card>
        ) : noCardsDue ? (
          <Card className="h-[400px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed">
            <Layers className="h-16 w-16 text-muted-foreground mb-4 opacity-30" />
            <h2 className="text-2xl font-bold mb-2">No Cards Found</h2>
            <p className="text-muted-foreground mb-6 max-w-md">
              You don't have any flashcards due right now. Upload screenshots of practice questions or diagrams to let our AI generate new cards for you.
            </p>
            <Button onClick={() => fileInputRef.current?.click()}>
              <UploadCloud className="mr-2 h-4 w-4" /> Upload Image
            </Button>
          </Card>
        ) : currentCard && !isLimitReached ? (
          <div className="relative perspective-1000 h-[400px]">
            {/* The Card */}
            <div 
              className={`w-full h-full transition-all duration-500 transform-style-3d cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`}
              onClick={() => !isFlipped && setIsFlipped(true)}
            >
              {/* Front */}
              <Card className="absolute inset-0 backface-hidden shadow-lg border-2 hover:border-primary/50 transition-colors flex flex-col p-8">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">{currentCard.topic}</span>
                  <span className="text-sm text-muted-foreground font-medium">{currentIndex + 1} / {flashcards.length}</span>
                </div>
                
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <h3 className="text-2xl font-medium leading-relaxed">{currentCard.question}</h3>
                  {currentCard.imageUrl && (
                    <div className="mt-6 border rounded-lg p-2 bg-muted/20">
                      <img src={currentCard.imageUrl} alt="Flashcard visual" className="max-h-[150px] object-contain rounded" />
                    </div>
                  )}
                </div>

                <div className="text-center mt-6 text-muted-foreground text-sm font-medium animate-pulse">
                  Click card to reveal answer
                </div>
              </Card>

              {/* Back */}
              <Card className="absolute inset-0 backface-hidden shadow-lg border-2 border-primary/20 rotate-y-180 flex flex-col p-8 bg-secondary/10 overflow-y-auto">
                <div className="mb-4 pb-4 border-b">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Question</span>
                  <p className="text-sm text-muted-foreground">{currentCard.question}</p>
                </div>
                
                <div className="flex-1 flex flex-col mb-8">
                  <span className="text-xs font-semibold text-primary uppercase tracking-wider mb-2 block">Answer</span>
                  <p className="text-xl font-medium mb-4">{currentCard.answer}</p>
                  
                  {currentCard.explanation && (
                    <div className="mt-4 p-4 bg-background rounded-lg border text-sm text-muted-foreground leading-relaxed">
                      <span className="font-semibold text-foreground mb-1 block">Explanation:</span>
                      {currentCard.explanation}
                    </div>
                  )}
                </div>

                {/* Rating Buttons */}
                <div className="mt-auto grid grid-cols-4 gap-2">
                  <Button 
                    variant="outline" 
                    className="border-destructive text-destructive hover:bg-destructive hover:text-white"
                    onClick={(e) => { e.stopPropagation(); handleReview(0); }}
                    disabled={reviewMutation.isPending}
                  >
                    Again
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white"
                    onClick={(e) => { e.stopPropagation(); handleReview(2); }}
                    disabled={reviewMutation.isPending}
                  >
                    Hard
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
                    onClick={(e) => { e.stopPropagation(); handleReview(4); }}
                    disabled={reviewMutation.isPending}
                  >
                    Good
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-success text-success hover:bg-success hover:text-white"
                    onClick={(e) => { e.stopPropagation(); handleReview(5); }}
                    disabled={reviewMutation.isPending}
                  >
                    Easy
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
