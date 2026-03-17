import { useState, useRef } from 'react';
import type { AppState, RunningAnalysis } from './types';
import { UploadZone } from './components/UploadZone';
import { LoadingScreen } from './components/LoadingScreen';
import { AnalysisResults } from './components/AnalysisResults';

export default function App() {
  const [state, setState] = useState<AppState>('upload');
  const [analysis, setAnalysis] = useState<RunningAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const previewRef = useRef<string | null>(null);

  const handleAnalyze = async (imageData: string, mediaType: string, userNote: string) => {
    const dataUrl = `data:${mediaType};base64,${imageData}`;
    previewRef.current = dataUrl;
    setPreviewUrl(dataUrl);
    setError(null);
    setState('loading');

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageData, mediaType, userNote }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.details || json.error || 'Analysis failed');
      }

      setAnalysis(json.analysis);
      setState('results');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      setError(msg);
      setState('upload');
    }
  };

  const handleReset = () => {
    setState('upload');
    setAnalysis(null);
    setError(null);
    setPreviewUrl(null);
    previewRef.current = null;
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Background gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/30 pointer-events-none" />

      <div className="relative max-w-lg mx-auto px-4 py-6 min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-lg shadow-lg shadow-indigo-500/30">
              🏃
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-none">RunForm AI</h1>
              <p className="text-[10px] text-indigo-400 font-medium tracking-wide uppercase">
                Running Analysis
              </p>
            </div>
          </div>

          {state === 'results' && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60 text-sm text-slate-300 hover:bg-slate-700/60 transition-colors"
            >
              <span>←</span> New
            </button>
          )}
        </header>

        {/* Sub-header for upload state */}
        {state === 'upload' && (
          <div className="mb-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-white mb-1">
              Analyse Your Running Form
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Upload a photo or video of you running. Our AI physiotherapist will analyse your technique and create a personalised improvement plan.
            </p>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="mb-4 flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 animate-fade-in">
            <span className="text-lg">⚠️</span>
            <div>
              <p className="text-sm font-semibold text-rose-300">Analysis Failed</p>
              <p className="text-sm text-rose-400 mt-0.5">{error}</p>
              <p className="text-xs text-slate-500 mt-1">
                Make sure ANTHROPIC_API_KEY is set in your .env file.
              </p>
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="flex-1">
          {state === 'upload' && (
            <UploadZone onAnalyze={handleAnalyze} />
          )}

          {state === 'loading' && (
            <LoadingScreen previewUrl={previewUrl} />
          )}

          {state === 'results' && analysis && (
            <AnalysisResults
              analysis={analysis}
              previewUrl={previewUrl}
              onReset={handleReset}
            />
          )}
        </main>

        {/* Footer */}
        {state === 'upload' && (
          <footer className="mt-6 pt-4 border-t border-slate-800/60">
            <div className="flex justify-center gap-6">
              <FeaturePill emoji="🤖" text="AI Powered" />
              <FeaturePill emoji="🩺" text="Physio Grade" />
              <FeaturePill emoji="🔒" text="Private" />
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}

function FeaturePill({ emoji, text }: { emoji: string; text: string }) {
  return (
    <div className="flex items-center gap-1.5 text-slate-500">
      <span className="text-sm">{emoji}</span>
      <span className="text-xs font-medium">{text}</span>
    </div>
  );
}
