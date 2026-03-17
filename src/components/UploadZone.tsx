import { useCallback, useState, useRef } from 'react';

interface UploadZoneProps {
  onAnalyze: (imageData: string, mediaType: string, userNote: string) => void;
}

const ACCEPTED_TYPES = [
  'image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif',
  'video/mp4', 'video/quicktime', 'video/webm', 'video/avi',
];

export function UploadZone({ onAnalyze }: UploadZoneProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [userNote, setUserNote] = useState('');
  const [selectedFile, setSelectedFile] = useState<{ data: string; type: string } | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; isVideo: boolean } | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractVideoFrame = (file: File): Promise<{ data: string; type: string }> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const objectUrl = URL.createObjectURL(file);

      video.preload = 'auto';
      video.muted = true;
      video.playsInline = true;

      video.onloadedmetadata = () => {
        // Seek to 30% into the video to get a good running frame
        video.currentTime = video.duration * 0.3;
      };

      video.onseeked = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx?.drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        const base64Data = dataUrl.split(',')[1];
        URL.revokeObjectURL(objectUrl);
        resolve({ data: base64Data, type: 'image/jpeg' });
      };

      video.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Failed to load video'));
      };

      video.src = objectUrl;
    });
  };

  const processFile = useCallback(async (file: File) => {
    setError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please upload an image (JPG, PNG, WebP) or video (MP4, MOV, WebM).');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError('File is too large. Please use a file under 50 MB.');
      return;
    }

    const isVideo = file.type.startsWith('video/');
    setFileInfo({ name: file.name, isVideo });

    if (isVideo) {
      setExtracting(true);
      try {
        const { data, type } = await extractVideoFrame(file);
        setPreview(`data:${type};base64,${data}`);
        setSelectedFile({ data, type });
      } catch {
        setError('Could not extract a frame from this video. Try uploading an image instead.');
        setFileInfo(null);
      } finally {
        setExtracting(false);
      }
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        setPreview(dataUrl);
        setSelectedFile({ data: dataUrl.split(',')[1], type: file.type });
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  const handleAnalyze = () => {
    if (selectedFile) {
      onAnalyze(selectedFile.data, selectedFile.type, userNote);
    }
  };

  const handleReset = () => {
    setPreview(null);
    setSelectedFile(null);
    setFileInfo(null);
    setUserNote('');
    setError(null);
  };

  return (
    <div className="flex flex-col gap-5 animate-fade-in">
      {/* Upload area */}
      {!preview ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            relative flex flex-col items-center justify-center gap-4
            min-h-[280px] rounded-2xl border-2 border-dashed cursor-pointer
            transition-all duration-300 select-none
            ${isDragging
              ? 'border-indigo-400 bg-indigo-500/10 dropzone-active'
              : 'border-slate-600 bg-slate-800/40 hover:border-indigo-500/60 hover:bg-slate-800/60'
            }
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={handleFileInput}
          />

          <div className="flex flex-col items-center gap-3 px-6 text-center">
            <div className={`
              w-20 h-20 rounded-full flex items-center justify-center text-4xl
              transition-all duration-300
              ${isDragging ? 'bg-indigo-500/20 scale-110' : 'bg-slate-700/60'}
            `}>
              🏃
            </div>

            <div>
              <p className="text-lg font-semibold text-white">
                {isDragging ? 'Drop it here!' : 'Upload your running footage'}
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Drag & drop or tap to browse
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-2 mt-1">
              {['JPG', 'PNG', 'WebP', 'MP4', 'MOV'].map(fmt => (
                <span key={fmt} className="px-2 py-0.5 rounded-md bg-slate-700/60 text-xs text-slate-300 font-mono">
                  {fmt}
                </span>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-4 px-4">
            <Tip emoji="📐" text="Side or rear angle" />
            <Tip emoji="💡" text="Good lighting" />
            <Tip emoji="🎯" text="Full body visible" />
          </div>
        </div>
      ) : (
        /* Preview */
        <div className="relative rounded-2xl overflow-hidden bg-black">
          {extracting ? (
            <div className="h-64 flex flex-col items-center justify-center gap-3 text-slate-400">
              <div className="flex gap-2">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-3 h-3 rounded-full bg-indigo-400 running-dot" style={{ animationDelay: `${i * 0.16}s` }} />
                ))}
              </div>
              <p className="text-sm">Extracting video frame…</p>
            </div>
          ) : (
            <>
              <img
                src={preview}
                alt="Running preview"
                className="w-full max-h-80 object-contain"
              />
              {fileInfo?.isVideo && (
                <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm rounded-lg px-2.5 py-1 flex items-center gap-1.5">
                  <span className="text-sm">🎬</span>
                  <span className="text-xs text-white font-medium">Frame extracted</span>
                </div>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); handleReset(); }}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/90 transition-colors"
                aria-label="Remove"
              >
                ✕
              </button>
            </>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30">
          <span className="text-lg">⚠️</span>
          <p className="text-sm text-rose-300">{error}</p>
        </div>
      )}

      {/* Optional note */}
      {preview && !extracting && (
        <div className="flex flex-col gap-2 animate-slide-up">
          <label className="text-sm font-medium text-slate-300">
            Any specific concerns? <span className="text-slate-500">(optional)</span>
          </label>
          <textarea
            value={userNote}
            onChange={(e) => setUserNote(e.target.value)}
            placeholder="e.g. I get knee pain after 5km, I want to run faster, I've been told I overstride…"
            maxLength={300}
            rows={2}
            className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-600/60
                       text-white placeholder-slate-500 text-sm resize-none
                       focus:outline-none focus:border-indigo-500/60 focus:bg-slate-800
                       transition-all duration-200"
          />
          <p className="text-xs text-slate-600 text-right">{userNote.length}/300</p>
        </div>
      )}

      {/* Analyse button */}
      {selectedFile && !extracting && (
        <button
          onClick={handleAnalyze}
          className="btn-primary w-full py-4 text-base animate-slide-up"
        >
          <span className="flex items-center justify-center gap-2">
            <span>🔬</span>
            Analyse My Running Form
          </span>
        </button>
      )}
    </div>
  );
}

function Tip({ emoji, text }: { emoji: string; text: string }) {
  return (
    <div className="flex items-center gap-1 text-slate-500">
      <span className="text-xs">{emoji}</span>
      <span className="text-xs">{text}</span>
    </div>
  );
}
