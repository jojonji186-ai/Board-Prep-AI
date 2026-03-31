import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BrainCircuit, CopyPlus, Layers, PlayCircle, Stethoscope, FileText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetProgress } from "@workspace/api-client-react";

export default function NclexHub() {
  const { data: progress } = useGetProgress({ examType: "NCLEX" });

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-primary/10 p-3 rounded-xl text-primary">
          <Stethoscope className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">NCLEX Prep</h1>
          <p className="text-muted-foreground">National Council Licensure Examination for Registered Nurses</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Practice Questions Card */}
        <Card className="border-2 hover:border-primary/50 transition-colors flex flex-col">
          <CardHeader>
            <div className="flex justify-between items-start mb-2">
              <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
                <BrainCircuit className="h-6 w-6" />
              </div>
              {progress && (
                <div className="text-right">
                  <div className="text-sm font-medium text-muted-foreground">Level</div>
                  <div className="font-bold capitalize">{progress.currentDifficulty}</div>
                </div>
              )}
            </div>
            <CardTitle className="text-2xl">Adaptive Practice</CardTitle>
            <CardDescription className="text-base">
              Take a simulated block of questions. The difficulty adapts to your performance.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end pt-4">
            <Button size="lg" className="w-full text-lg h-14" asChild>
              <Link href="/nclex/practice">
                <PlayCircle className="mr-2 h-5 w-5" />
                Start Practice Session
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Flashcards Card */}
        <Card className="border-2 hover:border-primary/50 transition-colors flex flex-col">
          <CardHeader>
            <div className="flex justify-between items-start mb-2">
              <div className="p-2 bg-green-500/10 text-green-600 dark:text-green-400 rounded-lg">
                <Layers className="h-6 w-6" />
              </div>
              {progress !== undefined && (
                <div className="text-right">
                  <div className="text-sm font-medium text-muted-foreground">Due Today</div>
                  <div className="font-bold text-green-600 dark:text-green-400">{progress?.flashcardsDueToday || 0}</div>
                </div>
              )}
            </div>
            <CardTitle className="text-2xl">Spaced Repetition</CardTitle>
            <CardDescription className="text-base">
              Review your flashcards or generate new ones from your notes and screenshots.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end pt-4 gap-3">
            <Button size="lg" className="w-full text-lg h-14 bg-card text-card-foreground border-2 hover:bg-muted" asChild>
              <Link href="/nclex/flashcards">
                <CopyPlus className="mr-2 h-5 w-5" />
                Review & Create Cards
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <FileText className="h-5 w-5 text-muted-foreground" />
        NCLEX Study Focus
      </h2>
      <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
        {[
          "Safe and Effective Care",
          "Health Promotion",
          "Psychosocial Integrity",
          "Physiological Integrity"
        ].map((topic, i) => (
          <div key={i} className="bg-secondary/50 rounded-lg p-4 text-sm font-medium text-center border">
            {topic}
          </div>
        ))}
      </div>
    </div>
  );
}
