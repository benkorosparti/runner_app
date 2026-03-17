import { useEffect, useState } from 'react';

const MESSAGES = [
  { text: 'Analysing your stride pattern…', emoji: '👣' },
  { text: 'Checking foot strike mechanics…', emoji: '👟' },
  { text: 'Evaluating arm swing efficiency…', emoji: '💪' },
  { text: 'Assessing posture alignment…', emoji: '📐' },
  { text: 'Computing injury risk factors…', emoji: '🛡️' },
  { text: 'Examining hip & knee mechanics…', emoji: '🦵' },
  { text: 'Calculating cadence & stride length…', emoji: '📊' },
  { text: 'Preparing personalised exercises…', emoji: '🏋️' },
  { text: 'Consulting your digital physio…', emoji: '🩺' },
  { text: 'Almost ready…', emoji: '✨' },
];

interface LoadingScreenProps {
  previewUrl?: string | null;
}

export function LoadingScreen({ previewUrl }: LoadingScreenProps) {
  const [msgIndex, setMsgIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const totalDuration = 30_000;
    const intervalMs = totalDuration / 100;
    const progressTimer = setInterval(() => {
      setProgress(p => Math.min(p + 1, 95));
    }, intervalMs);

    const msgTimer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setMsgIndex(i => (i + 1) % MESSAGES.length);
        setFade(true);
      }, 300);
    }, 2800);

    return () => {
      clearInterval(progressTimer);
      clearInterval(msgTimer);
    };
  }, []);

  const { text, emoji } = MESSAGES[msgIndex];

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 animate-fade-in">
      {/* Preview thumbnail */}
      {previewUrl && (
        <div className="relative">
          <img
            src={previewUrl}
            alt="Running analysis"
            className="w-48 h-36 object-cover rounded-2xl opacity-60 blur-[1px]"
          />
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40">
            <div className="w-14 h-14 rounded-full bg-indigo-500/90 flex items-center justify-center text-2xl shadow-lg shadow-indigo-500/40">
              🔬
            </div>
          </div>
        </div>
      )}

      {/* Animated runner */}
      <div className="flex flex-col items-center gap-6">
        <RunnerAnimation />

        {/* Progress bar */}
        <div className="w-64">
          <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-blue-400 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-center text-xs text-slate-500 mt-2">{progress}%</p>
        </div>

        {/* Rotating message */}
        <div
          className="flex items-center gap-3 transition-opacity duration-300 min-h-[2rem]"
          style={{ opacity: fade ? 1 : 0 }}
        >
          <span className="text-2xl">{emoji}</span>
          <p className="text-slate-300 font-medium text-base">{text}</p>
        </div>
      </div>

      {/* Checklist */}
      <div className="grid grid-cols-2 gap-2 w-full max-w-xs">
        {['Posture', 'Foot Strike', 'Arm Swing', 'Hip Mechanics', 'Injury Risks', 'Exercises'].map((item, i) => (
          <div
            key={item}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/40"
            style={{
              opacity: progress > (i + 1) * 14 ? 1 : 0.3,
              transition: 'opacity 0.8s ease',
            }}
          >
            <span className="text-xs">
              {progress > (i + 1) * 14 ? '✅' : '⏳'}
            </span>
            <span className="text-xs text-slate-300">{item}</span>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-600 text-center max-w-xs">
        Using AI vision analysis powered by Claude Opus to assess your running biomechanics
      </p>
    </div>
  );
}

function RunnerAnimation() {
  return (
    <div className="relative w-24 h-24">
      {/* Outer glow ring */}
      <div className="absolute inset-0 rounded-full bg-indigo-500/10 animate-ping" />
      {/* Inner ring */}
      <div className="absolute inset-1 rounded-full border-2 border-indigo-500/30 animate-spin-slow" />
      {/* Icon */}
      <div className="absolute inset-0 flex items-center justify-center text-4xl animate-pulse-slow">
        🏃
      </div>
    </div>
  );
}
