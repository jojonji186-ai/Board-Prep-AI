import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BrainCircuit, CopyPlus, BookOpen, PlayCircle, Activity, Heart, Pill, Microscope, Brain, Zap, Eye, Bone, Baby, Scale } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetProgress, useGetMe } from "@workspace/api-client-react";
import { Progress } from "@/components/ui/progress";

const STEP1_SUBJECTS = [
  { name: "Anatomy", icon: Bone, color: "bg-orange-500/10 text-orange-600", desc: "Gross anatomy, histology, embryology" },
  { name: "Physiology", icon: Activity, color: "bg-blue-500/10 text-blue-600", desc: "Organ system function and homeostasis" },
  { name: "Biochemistry & Molecular Biology", icon: Zap, color: "bg-yellow-500/10 text-yellow-600", desc: "Metabolism, genetics, molecular mechanisms" },
  { name: "Pharmacology", icon: Pill, color: "bg-cyan-500/10 text-cyan-600", desc: "Drug mechanisms, kinetics, toxicity" },
  { name: "Pathology", icon: Microscope, color: "bg-red-500/10 text-red-600", desc: "Disease processes and pathologic findings" },
  { name: "Microbiology", icon: Microscope, color: "bg-purple-500/10 text-purple-600", desc: "Bacteria, viruses, fungi, parasites" },
  { name: "Immunology", icon: BrainCircuit, color: "bg-violet-500/10 text-violet-600", desc: "Immune responses, hypersensitivity, vaccines" },
  { name: "Behavioral Sciences", icon: Brain, color: "bg-pink-500/10 text-pink-600", desc: "Psychology, psychiatry, ethics" },
  { name: "Biostatistics & Epidemiology", icon: Scale, color: "bg-teal-500/10 text-teal-600", desc: "Study design, stats, public health" },
  { name: "Cardiovascular System", icon: Heart, color: "bg-rose-500/10 text-rose-600", desc: "Heart, vessels, hemodynamics" },
  { name: "Renal System", icon: Activity, color: "bg-blue-600/10 text-blue-700", desc: "Kidney physiology, acid-base, electrolytes" },
  { name: "Pulmonary System", icon: Activity, color: "bg-sky-500/10 text-sky-600", desc: "Lung mechanics, gas exchange, ventilation" },
  { name: "Gastrointestinal System", icon: Activity, color: "bg-amber-500/10 text-amber-600", desc: "GI tract, liver, pancreas, absorption" },
  { name: "Endocrine System", icon: Zap, color: "bg-lime-500/10 text-lime-600", desc: "Hormones, glands, feedback regulation" },
  { name: "Reproductive System", icon: Baby, color: "bg-fuchsia-500/10 text-fuchsia-600", desc: "Reproductive physiology, development" },
  { name: "Musculoskeletal System", icon: Bone, color: "bg-stone-500/10 text-stone-600", desc: "Bone, muscle, connective tissue" },
  { name: "Neurology", icon: Brain, color: "bg-indigo-500/10 text-indigo-600", desc: "CNS, PNS, neuroantomy, pathways" },
  { name: "Hematology & Oncology", icon: Heart, color: "bg-red-600/10 text-red-700", desc: "Blood cells, coagulation, malignancies" },
  { name: "Dermatology", icon: Eye, color: "bg-orange-400/10 text-orange-500", desc: "Skin lesions, dermatologic conditions" },
];

const STEP2_SUBJECTS = [
  { name: "Internal Medicine", icon: Heart, color: "bg-red-500/10 text-red-600", desc: "Diagnosis and management of adult disease" },
  { name: "General Surgery", icon: Zap, color: "bg-orange-500/10 text-orange-600", desc: "Surgical indications, peri-op care" },
  { name: "Pediatrics", icon: Baby, color: "bg-yellow-500/10 text-yellow-600", desc: "Child development, pediatric disease" },
  { name: "Obstetrics & Gynecology", icon: Heart, color: "bg-pink-500/10 text-pink-600", desc: "Pregnancy, labor, gynecologic conditions" },
  { name: "Psychiatry", icon: Brain, color: "bg-violet-500/10 text-violet-600", desc: "DSM disorders, psychopharmacology" },
  { name: "Family Medicine", icon: Activity, color: "bg-teal-500/10 text-teal-600", desc: "Primary care, preventive medicine" },
  { name: "Emergency Medicine", icon: Zap, color: "bg-red-600/10 text-red-700", desc: "Acute presentations, resuscitation" },
  { name: "Preventive Medicine", icon: Scale, color: "bg-lime-500/10 text-lime-600", desc: "Screening, vaccination, risk factors" },
  { name: "Neurology", icon: Brain, color: "bg-indigo-500/10 text-indigo-600", desc: "Stroke, seizures, neuro emergencies" },
  { name: "Dermatology", icon: Eye, color: "bg-amber-500/10 text-amber-600", desc: "Common skin conditions, malignancy" },
  { name: "Orthopedics", icon: Bone, color: "bg-stone-500/10 text-stone-600", desc: "Fractures, joints, musculoskeletal" },
  { name: "Radiology Basics", icon: Eye, color: "bg-blue-500/10 text-blue-600", desc: "X-ray, CT, MRI interpretation" },
  { name: "Ethics & Patient Communication", icon: Scale, color: "bg-purple-500/10 text-purple-600", desc: "Informed consent, end-of-life, truth-telling" },
];

export default function UsmleHub() {
  const { data: progress } = useGetProgress({ examType: "USMLE" });
  const { data: user } = useGetMe();

  const dailyQsUsed = user?.dailyQuestionsUsed || 0;
  const dailyGoal = user?.isPro ? 50 : 30;
  const dailyProgress = Math.min((dailyQsUsed / dailyGoal) * 100, 100);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
        <div className="bg-blue-500/10 p-3 rounded-xl text-blue-600">
          <BrainCircuit className="h-8 w-8" />
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">USMLE Prep</h1>
          <p className="text-muted-foreground">United States Medical Licensing Examination — Step 1 & 2</p>
        </div>
        {progress && (
          <div className="text-right bg-card border rounded-xl px-5 py-3 shadow-sm">
            <p className="text-xs text-muted-foreground font-medium mb-1">Your Level</p>
            <p className="text-xl font-bold capitalize text-blue-600">{progress.currentDifficulty}</p>
          </div>
        )}
      </div>

      {/* Daily gentle goal */}
      <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-5 mb-8">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-blue-700">Today's study goal</p>
          <p className="text-sm text-muted-foreground">{dailyQsUsed} / {dailyGoal} questions</p>
        </div>
        <Progress value={dailyProgress} className="h-2.5 bg-blue-100" />
        <p className="text-xs text-blue-600 mt-2">
          {dailyProgress >= 100 ? "Goal reached — give yourself credit for that! 🩺" : "Consistency builds confidence. You're on the right path."}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <Card className="border-2 hover:border-blue-400/50 transition-all hover:shadow-md flex flex-col">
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
              Clinical vignettes that grow with you. Don't rush — read every word carefully.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end pt-4">
            <Button size="lg" className="w-full text-lg h-14" asChild>
              <Link href="/usmle/practice">
                <PlayCircle className="mr-2 h-5 w-5" />
                Start Practice Session
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-blue-400/50 transition-all hover:shadow-md flex flex-col">
          <CardHeader>
            <div className="flex justify-between items-start mb-2">
              <div className="p-2 bg-indigo-500/10 text-indigo-600 rounded-lg">
                <BookOpen className="h-6 w-6" />
              </div>
              {progress !== undefined && (
                <div className="text-right">
                  <div className="text-xs font-medium text-muted-foreground">Due Today</div>
                  <div className="font-bold text-indigo-600">{progress?.flashcardsDueToday || 0}</div>
                </div>
              )}
            </div>
            <CardTitle className="text-2xl">Spaced Repetition</CardTitle>
            <CardDescription className="text-base">
              High-yield concepts reinforced over time. Upload your Anki or UWorld screenshots.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end pt-4">
            <Button size="lg" variant="outline" className="w-full text-lg h-14 border-2 hover:bg-blue-50 hover:border-blue-400" asChild>
              <Link href="/usmle/flashcards">
                <CopyPlus className="mr-2 h-5 w-5" />
                Review & Create Cards
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Step 1 / Step 2 Subject Grid */}
      <Tabs defaultValue="step1">
        <div className="flex items-center gap-4 mb-6">
          <h2 className="text-xl font-bold">Study by Subject</h2>
          <TabsList>
            <TabsTrigger value="step1">Step 1</TabsTrigger>
            <TabsTrigger value="step2">Step 2 CK</TabsTrigger>
          </TabsList>
        </div>

        <p className="text-muted-foreground text-sm mb-6 -mt-2">
          Not sure where to start? Step 1 students should begin with Anatomy and Physiology. Step 2 students start with Internal Medicine.
        </p>

        <TabsContent value="step1">
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {STEP1_SUBJECTS.map((subject) => (
              <Link key={subject.name} href={`/usmle/topic/${encodeURIComponent(subject.name)}`}>
                <div className="group bg-card rounded-xl border p-4 flex items-start gap-3 hover:border-blue-400/60 hover:shadow-sm transition-all cursor-pointer">
                  <div className={`p-2 rounded-lg shrink-0 ${subject.color}`}>
                    <subject.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm group-hover:text-blue-700 transition-colors">{subject.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{subject.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="step2">
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {STEP2_SUBJECTS.map((subject) => (
              <Link key={subject.name} href={`/usmle/topic/${encodeURIComponent(subject.name)}`}>
                <div className="group bg-card rounded-xl border p-4 flex items-start gap-3 hover:border-blue-400/60 hover:shadow-sm transition-all cursor-pointer">
                  <div className={`p-2 rounded-lg shrink-0 ${subject.color}`}>
                    <subject.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm group-hover:text-blue-700 transition-colors">{subject.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{subject.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
