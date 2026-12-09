export type Mode = 'demo' | 'live';
export type Status = 'MATCHED' | 'PARTIAL' | 'NOT_EVIDENCED';
export type Inputs = { resumeText: string; jobDescription: string; targetRole: string };
export type AnalysisRequest = Inputs & { consent: boolean };
export type Requirement = {
  name: string;
  importance: 'REQUIRED' | 'PREFERRED';
  status: Status;
  jdEvidence: string;
  resumeEvidence: string | null;
  nextAction: string;
};
export type Coverage = {
  score: number | null;
  requiredTotal: number;
  matched: number;
  partial: number;
  notEvidenced: number;
};
export type AnalysisResponse = {
  mode: Mode;
  targetRole: string | null;
  coverage: Coverage;
  summary: string;
  requirements: Requirement[];
  learningPlan: {
    skill: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    why: string;
    task: string;
    doneWhen: string;
  }[];
  resumeSuggestions: { suggestion: string; reason: string }[];
  interviewQuestions: { question: string; hint: string }[];
  disclaimer: string;
};
