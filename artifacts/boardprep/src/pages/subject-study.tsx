import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PlayCircle, BookOpen, ArrowLeft, Stethoscope, BrainCircuit, Info } from "lucide-react";

interface SubjectStudyProps {
  examType: "NCLEX" | "USMLE";
  topic: string;
}

const TOPIC_INFO: Record<string, { description: string; keyPoints: string[]; tip: string }> = {
  "Anatomy & Physiology": {
    description: "The foundation of all nursing and medical knowledge. Understanding how the body is built and how it functions is essential before studying disease processes.",
    keyPoints: ["Major organ systems and their functions", "Cellular and tissue organization", "Homeostatic mechanisms", "Normal physiologic values"],
    tip: "Start here if you're new to nursing school. Everything else builds on this."
  },
  "Pharmacology": {
    description: "Drug mechanisms, therapeutic uses, side effects, and nursing considerations. One of the highest-yield topics for both NCLEX and USMLE.",
    keyPoints: ["Drug classification and mechanisms", "Safe dosage ranges and calculations", "Common adverse effects and toxicity", "Patient education for medications"],
    tip: "Group drugs by class. Learn one drug well, and the whole class becomes clearer."
  },
  "Pathology": {
    description: "The study of disease — understanding the structural and functional changes that occur in illness. Critical for USMLE Step 1.",
    keyPoints: ["Cellular injury and adaptation", "Inflammation and repair", "Neoplasia and tumor biology", "Organ-specific pathologic processes"],
    tip: "Connect pathology to physiology — always ask 'what was normal, and what changed?'"
  },
  "Medical-Surgical Nursing": {
    description: "The core of adult nursing practice. Covers assessment, interventions, and care planning for common medical and surgical conditions.",
    keyPoints: ["Cardiovascular conditions (MI, HF, hypertension)", "Respiratory disorders (pneumonia, COPD, asthma)", "Endocrine conditions (diabetes, thyroid)", "Pre- and post-operative nursing care"],
    tip: "Practice prioritization — NCLEX loves asking what you do first in a given situation."
  },
  "Microbiology": {
    description: "Bacteria, viruses, fungi, and parasites — including how they cause disease and how we treat them. Highly tested on USMLE Step 1.",
    keyPoints: ["Gram-positive and gram-negative bacteria", "Viral replication and antiviral therapy", "Antibiotic mechanisms and resistance", "Infection control and standard precautions"],
    tip: "Use mnemonics generously. This is a high-volume topic — memory tricks save time."
  },
  "Mental Health Nursing": {
    description: "Psychiatric conditions, therapeutic communication, and psychopharmacology. A calming, relationship-centered area of nursing.",
    keyPoints: ["DSM disorders and diagnostic criteria", "Therapeutic communication techniques", "Psychotropic medications and monitoring", "Crisis intervention and safety assessment"],
    tip: "For therapeutic communication questions: empathy first, always. Never argue or give advice early."
  },
  "Pediatric Nursing": {
    description: "Caring for infants, children, and adolescents across developmental stages. Covers normal growth and common pediatric illnesses.",
    keyPoints: ["Developmental milestones by age", "Pediatric vital signs and normal ranges", "Common childhood illnesses and immunizations", "Family-centered care principles"],
    tip: "Weight-based dosing and developmental milestones are frequently tested."
  },
  "Maternal & Newborn Nursing": {
    description: "Pregnancy, labor, delivery, postpartum care, and newborn assessment. One of the higher-weighted NCLEX categories.",
    keyPoints: ["Stages and phases of labor", "Fetal heart rate monitoring interpretation", "Postpartum complications (hemorrhage, infection)", "Newborn assessment and care"],
    tip: "Know your priorities: fetal well-being first, then maternal safety."
  },
  "Anatomy": {
    description: "Gross anatomy, histology, and embryology form the structural basis of medicine. Essential foundation for USMLE Step 1.",
    keyPoints: ["Regional anatomy by body region", "Cross-sectional anatomy for radiology", "Embryologic derivatives and common anomalies", "Surface anatomy landmarks"],
    tip: "Draw diagrams repeatedly. Visual memory is very powerful for anatomy."
  },
  "Physiology": {
    description: "How the body maintains life — from cellular physiology to organ system integration. Critical for understanding both normal and pathologic states.",
    keyPoints: ["Cardiac output, preload, afterload", "Renal handling of fluid and electrolytes", "Pulmonary mechanics and gas exchange", "Neural control of organ systems"],
    tip: "Understand the concepts deeply — you can derive answers even without memorizing every number."
  },
  "Internal Medicine": {
    description: "Diagnosis and management of adult diseases across all body systems. The broadest and most tested area for USMLE Step 2.",
    keyPoints: ["Evidence-based diagnosis and treatment", "Chronic disease management", "Inpatient and outpatient workups", "Medication management and monitoring"],
    tip: "Think in a SOAP note format: Subjective, Objective, Assessment, Plan. It organizes clinical thinking."
  },
  "Cardiovascular System": {
    description: "Heart and vascular physiology, pathology, and clinical presentations. High-yield for both Step 1 and Step 2.",
    keyPoints: ["Cardiac cycle and hemodynamics", "Coronary artery disease pathophysiology", "Heart failure types and management", "Arrhythmia recognition and treatment"],
    tip: "ECG interpretation is a core skill — practice reading strips daily until it feels automatic."
  },
};

function getTopicInfo(topic: string) {
  return TOPIC_INFO[topic] || {
    description: `In-depth study materials for ${topic}. Practice questions and flashcards are tailored to this specific subject area.`,
    keyPoints: ["Core concepts and definitions", "Clinical applications and case scenarios", "High-yield facts for board exams", "Common exam question patterns"],
    tip: "Start with the basics and build upward. Consistency beats cramming every time."
  };
}

export default function SubjectStudy({ examType, topic }: SubjectStudyProps) {
  const decodedTopic = decodeURIComponent(topic);
  const info = getTopicInfo(decodedTopic);
  const hubPath = `/${examType.toLowerCase()}`;
  const accentColor = examType === "NCLEX" ? "emerald" : "blue";

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back */}
      <Link href={hubPath} className={`inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-${accentColor}-600 mb-6 transition-colors`}>
        <ArrowLeft className="h-4 w-4" />
        Back to {examType} Hub
      </Link>

      {/* Header */}
      <div className="flex items-start gap-4 mb-8">
        <div className={`bg-${accentColor}-500/10 p-4 rounded-2xl text-${accentColor}-600`}>
          {examType === "NCLEX" ? <Stethoscope className="h-10 w-10" /> : <BrainCircuit className="h-10 w-10" />}
        </div>
        <div>
          <p className={`text-sm font-semibold text-${accentColor}-600 mb-1`}>{examType}</p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{decodedTopic}</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">{info.description}</p>
        </div>
      </div>

      {/* Key Points */}
      <Card className={`mb-8 border-${accentColor}-200/50 bg-${accentColor}-50/30`}>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Info className={`h-5 w-5 text-${accentColor}-500`} />
            What to focus on
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {info.keyPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className={`text-${accentColor}-500 font-bold mt-0.5`}>→</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className={`mt-5 p-4 bg-${accentColor}-50 border border-${accentColor}-200 rounded-xl`}>
            <p className={`text-sm font-semibold text-${accentColor}-700 mb-1`}>Study tip</p>
            <p className={`text-sm text-${accentColor}-600`}>{info.tip}</p>
          </div>
        </CardContent>
      </Card>

      {/* Action Cards */}
      <div className="grid sm:grid-cols-2 gap-6">
        <Card className={`border-2 hover:border-${accentColor}-400/60 hover:shadow-md transition-all flex flex-col`}>
          <CardHeader>
            <div className={`p-3 bg-${accentColor}-500/10 text-${accentColor}-600 rounded-xl w-fit mb-2`}>
              <PlayCircle className="h-7 w-7" />
            </div>
            <CardTitle>Practice Questions</CardTitle>
            <CardDescription>
              Adaptive questions focused on {decodedTopic}. Work through them at your own pace.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end">
            <Button size="lg" className={`w-full h-12 bg-${accentColor === "emerald" ? "emerald-600 hover:bg-emerald-700" : "blue-600 hover:bg-blue-700"} text-white`} asChild>
              <Link href={`/${examType.toLowerCase()}/practice`}>
                <PlayCircle className="mr-2 h-5 w-5" />
                Start Practice
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className={`border-2 hover:border-${accentColor}-400/60 hover:shadow-md transition-all flex flex-col`}>
          <CardHeader>
            <div className={`p-3 bg-${accentColor}-500/10 text-${accentColor}-600 rounded-xl w-fit mb-2`}>
              <BookOpen className="h-7 w-7" />
            </div>
            <CardTitle>Flashcards</CardTitle>
            <CardDescription>
              Review spaced-repetition cards for {decodedTopic}, or upload screenshots to generate new ones.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end">
            <Button size="lg" variant="outline" className={`w-full h-12 border-2 border-${accentColor}-300 text-${accentColor}-600 hover:bg-${accentColor}-50`} asChild>
              <Link href={`/${examType.toLowerCase()}/flashcards`}>
                <BookOpen className="mr-2 h-5 w-5" />
                Study Flashcards
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Encouragement */}
      <div className="mt-10 text-center">
        <p className="text-muted-foreground text-sm italic">
          "Understanding {decodedTopic} deeply — not just memorizing it — is what will serve you on exam day and in practice."
        </p>
      </div>
    </div>
  );
}
