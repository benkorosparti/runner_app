import { useState } from 'react';
import type { RunningAnalysis, AnalysisSection, InjuryRisk, Exercise } from '../types';

interface AnalysisResultsProps {
  analysis: RunningAnalysis;
  previewUrl?: string | null;
  onReset: () => void;
}

export function AnalysisResults({ analysis, previewUrl, onReset }: AnalysisResultsProps) {
  const [expandedSection, setExpandedSection] = useState<number | null>(null);
  const [expandedExercise, setExpandedExercise] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-5 animate-fade-in pb-8">
      {/* Overall Score Card */}
      <ScoreCard analysis={analysis} previewUrl={previewUrl} />

      {/* Summary */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
          📋 Physiotherapist's Assessment
        </h2>
        <p className="text-slate-200 leading-relaxed text-[15px]">{analysis.summary}</p>
      </div>

      {/* Positives + Findings row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {analysis.positive_aspects?.length > 0 && (
          <InfoCard
            title="✅ What You're Doing Well"
            items={analysis.positive_aspects}
            itemClass="text-emerald-300"
          />
        )}
        {analysis.key_findings?.length > 0 && (
          <InfoCard
            title="🔍 Key Observations"
            items={analysis.key_findings}
            itemClass="text-blue-300"
          />
        )}
      </div>

      {/* Priority Action Plan */}
      {analysis.priority_improvements?.length > 0 && (
        <div className="card p-5 border-l-4 border-indigo-500">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
            🎯 Priority Action Plan
          </h2>
          <div className="flex flex-col gap-3">
            {analysis.priority_improvements.map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-xs font-bold text-indigo-300">
                  {i + 1}
                </div>
                <p className="text-slate-200 text-[15px] pt-0.5">{item}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Analysis Sections */}
      {analysis.sections?.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider px-1">
            📊 Detailed Form Analysis
          </h2>
          {analysis.sections.map((section, i) => (
            <SectionCard
              key={i}
              section={section}
              isExpanded={expandedSection === i}
              onToggle={() => setExpandedSection(expandedSection === i ? null : i)}
            />
          ))}
        </div>
      )}

      {/* Injury Risk Assessment */}
      {analysis.injury_risks?.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider px-1">
            🛡️ Injury Risk Assessment
          </h2>
          {analysis.injury_risks.map((risk, i) => (
            <InjuryRiskCard key={i} risk={risk} />
          ))}
        </div>
      )}

      {/* Exercise Program */}
      {analysis.exercises?.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider px-1">
            🏋️ Personalised Exercise Program
          </h2>
          {analysis.exercises.map((exercise, i) => (
            <ExerciseCard
              key={i}
              exercise={exercise}
              index={i}
              isExpanded={expandedExercise === i}
              onToggle={() => setExpandedExercise(expandedExercise === i ? null : i)}
            />
          ))}
        </div>
      )}

      {/* Analyse Again button */}
      <button
        onClick={onReset}
        className="btn-primary w-full mt-2"
      >
        <span className="flex items-center justify-center gap-2">
          <span>🔄</span>
          Analyse Another Video
        </span>
      </button>

      <p className="text-xs text-slate-600 text-center">
        This analysis is AI-generated and intended for informational purposes only.
        Consult a qualified physiotherapist for medical advice.
      </p>
    </div>
  );
}

// ── ScoreCard ─────────────────────────────────────────────────────────────────

function ScoreCard({ analysis, previewUrl }: { analysis: RunningAnalysis; previewUrl?: string | null }) {
  const score = analysis.overall_score ?? 0;
  const scoreColor = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="card p-5">
      <div className="flex items-center gap-5">
        {/* SVG score circle */}
        <div className="relative flex-shrink-0">
          <svg width="128" height="128" className="rotate-[-90deg]">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
            <circle
              cx="64" cy="64" r={radius}
              fill="none"
              stroke={scoreColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="score-arc"
              style={{ filter: `drop-shadow(0 0 8px ${scoreColor})` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
            <span className="text-3xl font-bold text-white leading-none">{score}</span>
            <span className="text-xs text-slate-400 mt-0.5">/ 100</span>
          </div>
        </div>

        {/* Grade + info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-4xl font-black" style={{ color: scoreColor }}>
              {analysis.overall_grade}
            </span>
            <div className="flex flex-col">
              <span className="text-xs text-slate-500 uppercase tracking-wide">Grade</span>
              <span className="text-xs font-medium" style={{ color: scoreColor }}>
                {gradeLabel(score)}
              </span>
            </div>
          </div>

          {previewUrl && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <img src={previewUrl} alt="Run" className="w-10 h-7 rounded object-cover opacity-60" />
              <span>Analysed</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function gradeLabel(score: number): string {
  if (score >= 90) return 'Excellent form';
  if (score >= 75) return 'Good form';
  if (score >= 60) return 'Developing form';
  if (score >= 40) return 'Needs attention';
  return 'Significant issues';
}

// ── InfoCard ──────────────────────────────────────────────────────────────────

function InfoCard({ title, items, itemClass }: { title: string; items: string[]; itemClass: string }) {
  return (
    <div className="card p-4">
      <h3 className="text-sm font-semibold text-slate-400 mb-3">{title}</h3>
      <ul className="flex flex-col gap-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="mt-1 text-[10px]">●</span>
            <span className={`text-sm leading-snug ${itemClass}`}>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ── SectionCard ───────────────────────────────────────────────────────────────

function SectionCard({ section, isExpanded, onToggle }: {
  section: AnalysisSection;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const statusLabels = {
    good: 'Good',
    needs_attention: 'Needs Work',
    critical: 'Critical',
  };

  const scoreColor = section.score >= 75 ? '#10b981' : section.score >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="card overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-4 text-left"
      >
        {/* Mini score bar */}
        <div className="flex-shrink-0 flex flex-col items-center w-10">
          <span className="text-sm font-bold" style={{ color: scoreColor }}>{section.score}</span>
          <div className="w-10 h-1 bg-slate-700 rounded-full mt-1 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${section.score}%`, backgroundColor: scoreColor }}
            />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-white">{section.name}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md border font-medium status-${section.status}`}>
              {statusLabels[section.status]}
            </span>
          </div>
          {!isExpanded && (
            <p className="text-xs text-slate-400 mt-0.5 truncate">{section.findings}</p>
          )}
        </div>

        <span className="flex-shrink-0 text-slate-500 transition-transform duration-200" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          ▼
        </span>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 flex flex-col gap-4 border-t border-slate-700/50 pt-4 animate-fade-in">
          <p className="text-slate-300 text-sm leading-relaxed">{section.findings}</p>

          {section.issues?.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-rose-400 uppercase tracking-wide mb-2">⚠ Issues Found</h4>
              <ul className="flex flex-col gap-1.5">
                {section.issues.map((issue, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <span className="text-rose-400 mt-0.5">•</span>
                    {issue}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {section.tips?.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-indigo-400 uppercase tracking-wide mb-2">💡 Coaching Cues</h4>
              <ul className="flex flex-col gap-1.5">
                {section.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-indigo-200">
                    <span className="text-indigo-400 mt-0.5">→</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── InjuryRiskCard ────────────────────────────────────────────────────────────

function InjuryRiskCard({ risk }: { risk: InjuryRisk }) {
  const icons = { low: '🟢', medium: '🟡', high: '🔴' };
  const labels = { low: 'Low Risk', medium: 'Medium Risk', high: 'High Risk' };

  return (
    <div className={`card p-4 border risk-${risk.risk_level}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span>{icons[risk.risk_level]}</span>
          <span className="font-semibold text-sm text-white">{risk.area}</span>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full border risk-${risk.risk_level}`}>
          {labels[risk.risk_level]}
        </span>
      </div>
      <p className="text-sm text-slate-300 mb-2 leading-snug">{risk.description}</p>
      <div className="flex items-start gap-2 text-sm text-emerald-300">
        <span>🛡️</span>
        <span className="leading-snug">{risk.prevention}</span>
      </div>
    </div>
  );
}

// ── ExerciseCard ──────────────────────────────────────────────────────────────

function ExerciseCard({ exercise, index, isExpanded, onToggle }: {
  exercise: Exercise;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="card overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-start gap-3 p-4 text-left"
      >
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-sm font-bold text-indigo-300">
          {index + 1}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-white">{exercise.name}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium difficulty-${exercise.difficulty}`}>
              {exercise.difficulty}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs text-indigo-300">⏱ {exercise.duration}</span>
            <span className="text-xs text-slate-400">📅 {exercise.frequency}</span>
          </div>
        </div>

        <span className="flex-shrink-0 text-slate-500 mt-1 transition-transform duration-200" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          ▼
        </span>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 flex flex-col gap-3 border-t border-slate-700/50 pt-4 animate-fade-in">
          <p className="text-sm text-slate-200 leading-relaxed">{exercise.description}</p>

          {exercise.benefit && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <span className="text-base">🎯</span>
              <p className="text-sm text-blue-200 leading-snug">{exercise.benefit}</p>
            </div>
          )}

          {exercise.targets?.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-slate-500">Targets:</span>
              {exercise.targets.map((t, i) => (
                <span key={i} className="text-xs px-2 py-0.5 rounded-md bg-slate-700/60 text-slate-300">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
