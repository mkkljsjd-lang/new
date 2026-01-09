
import React, { useState, useRef, useEffect } from 'react';
import { X, Mic, Square, Loader2, Sparkles, Trophy, RotateCcw, Volume2, AlertCircle, Waves } from 'lucide-react';
import { evaluatePronunciation, EvaluationResult } from '../services/voiceEvaluationService';
import { playVoice } from '../services/audioService';

interface VoicePracticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetText: string;
}

const VoicePracticeModal: React.FC<VoicePracticeModalProps> = ({ isOpen, onClose, targetText }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const recordingStateRef = useRef(false);

  function stopRecording() {
    if (mediaRecorderRef.current && recordingStateRef.current) {
      try {
        if (mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      } catch (e) {
        console.error("Stop recording error:", e);
      }
      setIsRecording(false);
      recordingStateRef.current = false;
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(console.error);
      audioContextRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }

  async function startRecording() {
    setError(null);
    setAudioLevel(0);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }});
      
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      audioContextRef.current = audioContext;

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const updateLevel = () => {
        if (!recordingStateRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
        setAudioLevel(sum / bufferLength);
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      };
      
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/ogg';
      const mediaRecorder = new MediaRecorder(stream, { 
        mimeType,
        audioBitsPerSecond: 128000 
      });
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        if (chunksRef.current.length === 0) {
          setError("No audio captured. Please try again.");
          return;
        }
        const audioBlob = new Blob(chunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setIsEvaluating(true);
          try {
            const evalResult = await evaluatePronunciation(base64Audio, targetText);
            setResult(evalResult);
            saveToHistory(targetText, evalResult.accuracy);
          } catch (e) {
            setError("Analysis failed. Please try a clearer recording.");
          } finally {
            setIsEvaluating(false);
          }
        };
      };

      mediaRecorder.start();
      setIsRecording(true);
      recordingStateRef.current = true;
      updateLevel();
      setResult(null);
    } catch (err: any) {
      console.error("Mic access denied", err);
      setError("Microphone access denied. Please ensure you have granted microphone permissions in your browser.");
    }
  }

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setResult(null);
    }
    return () => {
      stopRecording();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const saveToHistory = (word: string, score: number) => {
    const stored = localStorage.getItem('practice_history');
    const history = stored ? JSON.parse(stored) : [];
    const newEntry = { word, score, date: Date.now() };
    const updated = [newEntry, ...history].slice(0, 10);
    localStorage.setItem('practice_history', JSON.stringify(updated));
    window.dispatchEvent(new Event('history-updated'));
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl border border-indigo-100 dark:border-white/10 overflow-hidden relative animate-in zoom-in-95 duration-300">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-rose-500 transition-all bg-slate-50 dark:bg-slate-800 rounded-xl z-[210]">
          <X className="w-5 h-5" />
        </button>

        <div className="p-10 text-center space-y-8">
          <div className="space-y-2">
            <h3 className="text-xs font-black text-indigo-500 uppercase tracking-[0.3em]">AI Voice Lab</h3>
            <div className="flex flex-col items-center justify-center gap-2">
              <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter capitalize">"{targetText}"</h2>
              <button onClick={() => playVoice(targetText)} className="flex items-center gap-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-full transition-all">
                <Volume2 className="w-4 h-4" /> Listen Model
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 dark:bg-rose-950/30 p-5 rounded-2xl border border-rose-100 dark:border-rose-900/30 flex items-center gap-4 text-left animate-in shake">
              <AlertCircle className="w-6 h-6 text-rose-500 shrink-0" />
              <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>
            </div>
          )}

          {!result ? (
            <div className="flex flex-col items-center gap-8 py-6">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <div 
                  className="absolute inset-0 rounded-full bg-indigo-500/10 transition-transform duration-75 ease-out"
                  style={{ transform: `scale(${1 + audioLevel / 100})`, opacity: isRecording ? 0.4 : 0 }}
                />
                <button 
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isEvaluating}
                  className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center text-white shadow-2xl transition-all active:scale-90 ${isRecording ? 'bg-rose-500' : 'bg-indigo-600 shadow-indigo-200'} hover:scale-105`}
                >
                  {isEvaluating ? <Loader2 className="w-10 h-10 animate-spin" /> : isRecording ? <Square className="w-8 h-8" /> : <Mic className="w-10 h-10" />}
                </button>
              </div>

              <div className="space-y-3 w-full">
                {isRecording && (
                  <div className="flex justify-center gap-1 h-8 items-center">
                    {[...Array(12)].map((_, i) => (
                      <div 
                        key={i} 
                        className="w-1 bg-indigo-500 rounded-full transition-all duration-75"
                        style={{ height: `${Math.max(10, Math.random() * audioLevel + 10)}%` }}
                      />
                    ))}
                  </div>
                )}
                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                  {isEvaluating ? 'AI Scoring...' : isRecording ? 'Recording... Speak clearly' : 'Tap Mic to Start Session'}
                </p>
              </div>
            </div>
          ) : (
            <div className="animate-in slide-in-from-bottom-8 duration-500 space-y-8">
              <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="96" cy="96" r="88" fill="transparent" stroke="currentColor" strokeWidth="12" className="text-slate-100 dark:text-slate-800" />
                  <circle 
                    cx="96" cy="96" r="88" fill="transparent" stroke="currentColor" strokeWidth="12" 
                    strokeDasharray={552} 
                    strokeDashoffset={552 - (552 * result.accuracy) / 100}
                    strokeLinecap="round"
                    className={`${result.accuracy >= 85 ? 'text-emerald-500' : result.accuracy >= 65 ? 'text-indigo-500' : 'text-rose-500'} transition-all duration-1000`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black text-slate-900 dark:text-white leading-none">{result.accuracy}%</span>
                  <span className="text-[10px] font-black uppercase text-indigo-500 tracking-widest mt-1">Accuracy</span>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/40 p-6 rounded-[2rem] border border-slate-100 dark:border-white/5 space-y-4 text-left">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> AI Feedback
                </div>
                <p className="text-slate-700 dark:text-slate-300 font-medium italic">"{result.feedback}"</p>
                <div className="pt-2 border-t border-slate-200 dark:border-white/5">
                   <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">Transcription:</p>
                   <p className="text-indigo-600 dark:text-indigo-400 font-bold">"{result.transcription}"</p>
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={() => setResult(null)} className="flex-1 py-4 bg-slate-100 dark:bg-white/5 rounded-2xl font-black text-xs uppercase flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors"><RotateCcw className="w-4 h-4" /> Try Again</button>
                <button onClick={onClose} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase shadow-lg flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors"><Trophy className="w-4 h-4" /> Finish</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoicePracticeModal;
