export interface AnalysisSection {
  name: string;
  score: number;
  status: 'good' | 'needs_attention' | 'critical';
  findings: string;
  issues: string[];
  tips: string[];
}

export interface InjuryRisk {
  area: string;
  risk_level: 'low' | 'medium' | 'high';
  description: string;
  prevention: string;
}

export interface Exercise {
  name: string;
  description: string;
  duration: string;
  frequency: string;
  targets: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  benefit: string;
}

export interface RunningAnalysis {
  overall_score: number;
  overall_grade: string;
  summary: string;
  positive_aspects: string[];
  key_findings: string[];
  sections: AnalysisSection[];
  injury_risks: InjuryRisk[];
  exercises: Exercise[];
  priority_improvements: string[];
}

export type AppState = 'upload' | 'loading' | 'results';
