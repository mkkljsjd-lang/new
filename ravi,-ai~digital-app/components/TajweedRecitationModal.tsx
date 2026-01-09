import React, { useState, useRef, useEffect } from 'react';
import { X, Mic, Square, Loader2, Sparkles, Trophy, RotateCcw, AlertCircle, CheckCircle2, ChevronDown, Info, Volume2, Waves, Play, Target, RefreshCw, ArrowRight, ArrowLeft, TrendingUp, Sparkle } from 'lucide-react';
import { evaluateRecitation, TajweedEvaluation, TajweedWord } from '../services/tajweedEvaluationService';
import { playVoice } from '../services/audioService';

interface TajweedRecitationModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetAyah: any;
}

const TajweedRecitationModal: React.FC<TajweedRecitationModalProps> = ({ isOpen, onClose, targetAyah }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TajweedEvaluation | null>(null);
  const [selectedWord, setSelectedWord] = useState<TajweedWord | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  
  const [isPracticeMode, setIsPracticeMode] = useState(false);
  const [practiceHistory, setPracticeHistory] = useState<Record<string, { attempts: number, scores: number[] }>>({});

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const animationFrameRef = useRef<number | null>(null);

  const startRecording = async () => {
    setError(null);
    if (!isPracticeMode) {
      setResult(null);
      setSelectedWord(null);
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateLevel = () => {
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b) / dataArray.length;
        setAudioLevel(avg);
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      };
      updateLevel();

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setIsEvaluating(true);
          try {
            const target = isPracticeMode && selectedWord ? selectedWord.word : targetAyah.arabic;
            const res = await evaluateRecitation(base64Audio, target, isPracticeMode);
            
            if (isPracticeMode && selectedWord) {
              handlePracticeResult(res);
            } else {
              setResult(res);
              // Save to global history
              const stored = localStorage.getItem('tajweed_practice_history');
              const history = stored ? JSON.parse(stored) : [];
              const updated = [{ word: targetAyah.arabic, score: res.overallScore, date: Date.now() }, ...history].slice(0, 20);
              localStorage.setItem('tajweed_practice_history', JSON.stringify(updated));
            }
          } catch (e) {
            setError("Analysis failed. Try speaking closer to the microphone.");
          } finally {
            setIsEvaluating(false);
          }
        };
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      setError("Mic permission denied. Please allow microphone access.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
    }
  };

  const handlePracticeResult = (newRes: TajweedEvaluation) => {
    if (!selectedWord || !result) return;
    
    const practicedWord = newRes.words[0];
    const prevScore = selectedWord.score;

    setPracticeHistory(prev => {
      const history = prev[selectedWord.word] || { attempts: 0, scores: [] };
      return {
        ...prev,
        [selectedWord.word]: {
          attempts: history.attempts + 1,
          scores: [...history.scores, practicedWord.score]
        }
      };
    });

    const updatedWords = result.words.map(w => 
      w.word === selectedWord.word ? { ...practicedWord, attempts: (w.attempts || 0) + 1, previousScore: prevScore } : w
    );

    setResult({
      ...result,
      words: updatedWords,
    });
    
    setSelectedWord({ ...practicedWord, attempts: (selectedWord.attempts || 0) + 1, previousScore: prevScore });
  };

  const nextWordPractice = () => {
    if (!result || !selectedWord) return;
    const currentIndex = result.words.findIndex(w => w.word === selectedWord.word);
    if (currentIndex !== -1 && currentIndex < result.words.length - 1) {
      setSelectedWord(result.words[currentIndex + 1]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-6 bg-slate-950/95 backdrop-blur-3xl animate-in fade-in duration-300">
      <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl border border-white/10 overflow-hidden relative animate-in zoom-in-95 duration-500 flex flex-col max-h-[95vh]">
        
        <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/5">
           <div className="flex items-center gap-3">
              {isPracticeMode ? (
                <button onClick={() => setIsPracticeMode(false)} className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-emerald-500 transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Back to Verse Summary
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em]">Tajweed Intelligence Lab</span>
                </div>
              )}
           </div>
           <button onClick={onClose} className="p-2 text-slate-400 hover:text-rose-500 transition-all bg-white/5 rounded-xl">
             <X className="w-5 h-5" />
           </button>
        </div>

        <div className="p-8 md:p-14 overflow-y-auto scrollbar-hide text-center space-y-10">
          
          <div className="space-y-6">
            {isPracticeMode && selectedWord ? (
              <div className="space-y-4 animate-in slide-in-from-top-4">
                <div className="flex items-center justify-center gap-3">
                  <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-[9px] font-black uppercase tracking-widest">Focused Word Retry</span>
                  <button 
                    onClick={() => playVoice(selectedWord.word, 'ar')}
                    className="p-2 bg-indigo-500/10 text-indigo-500 rounded-full hover:bg-indigo-500/20 transition-all"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <h2 className="text-7xl md:text-9xl font-arabic font-bold text-emerald-600 drop-shadow-sm select-none" dir="rtl">
                  {selectedWord.word}
                </h2>
                <div className="flex justify-center items-center gap-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <div className="flex items-center gap-2"><Target className="w-4 h-4 text-emerald-500" /> Attempt {(practiceHistory[selectedWord.word]?.attempts || 0) + 1}</div>
                  {selectedWord.previousScore && (
                    <div className="flex items-center gap-2 text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-100 dark:border-indigo-500/20">
                      <TrendingUp className="w-3 h-3" /> Baseline: {selectedWord.previousScore}%
                    </div>
                  )}
                </div>
              </div>
            ) : result ? (
              <div className="space-y-6 animate-in fade-in duration-700">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Sparkles className="w-4 h-4 text-emerald-500" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Evaluation Heatmap</span>
                </div>
                <div className="flex flex-wrap justify-center gap-x-2 md:gap-x-4 gap-y-10 dir-rtl" dir="rtl">
                  {result.words.map((w, i) => (
                    <button 
                      key={i} 
                      onClick={() => { setSelectedWord(w); setIsPracticeMode(true); }}
                      className={`relative font-arabic text-3xl md:text-6xl cursor-pointer transition-all border-b-8 pb-3 ${
                        w.score >= 90 ? 'text-emerald-600 border-emerald-500/40' : 
                        w.score >= 60 ? 'text-amber-600 border-amber-500/40' : 
                        'text-rose-600 border-rose-500/40'
                      } hover:scale-110 active:scale-95`}
                    >
                      {w.word}
                      <span className={`absolute -bottom-10 left-1/2 -translate-x-1/2 text-[10px] font-black uppercase tracking-widest ${
                        w.score >= 90 ? 'text-emerald-500' : 
                        w.score >= 60 ? 'text-amber-500' : 
                        'text-rose-500'
                      }`}>
                        {w.score}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                 {targetAyah.surah && <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">{targetAyah.surah} • Ayah {targetAyah.ayah}</span>}
                 <h2 className="text-3xl md:text-6xl font-arabic font-bold text-slate-900 dark:text-emerald-50 leading-relaxed select-none" dir="rtl">
                   {targetAyah.arabic}
                 </h2>
              </div>
            )}
          </div>

          {!result || (isPracticeMode && !isRecording && !isEvaluating) ? (
            <div className="flex flex-col items-center gap-10 py-10">
               <div className="relative">
                  {isRecording && (
                    <div className="absolute inset-0 flex items-center justify-center">
                       <div className="w-48 h-48 bg-emerald-500/20 rounded-full animate-ping" />
                       <div className="absolute w-40 h-40 bg-emerald-500/10 rounded-full animate-pulse" />
                    </div>
                  )}
                  <button 
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isEvaluating}
                    className={`relative z-10 w-28 h-28 md:w-32 md:h-32 rounded-full flex items-center justify-center text-white shadow-2xl transition-all active:scale-90 ${isRecording ? 'bg-rose-500 shadow-rose-900/40' : 'bg-emerald-600 shadow-emerald-900/40'} hover:scale-105 ring-8 ${isRecording ? 'ring-rose-500/10' : 'ring-emerald-500/10'}`}
                  >
                    {isEvaluating ? <Loader2 className="w-12 h-12 animate-spin" /> : isRecording ? <Square className="w-10 h-10" /> : <Mic className="w-12 h-12" />}
                  </button>
               </div>
               
               {isRecording && (
                 <div className="flex gap-1.5 h-10 items-center">
                    {[...Array(24)].map((_, i) => (
                      <div 
                        key={i} 
                        className="w-1.5 bg-emerald-500 rounded-full transition-all duration-75 shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                        style={{ height: `${Math.max(20, Math.random() * audioLevel + 20)}%` }}
                      />
                    ))}
                 </div>
               )}

               <div className="space-y-4">
                 <p className="text-xs md:text-sm font-black text-slate-500 uppercase tracking-[0.25em] max-w-[400px] mx-auto leading-relaxed">
                   {isEvaluating ? 'Neural Tajweed Alignment Processing...' : isRecording ? 'Analyze Makharij & Phonetics now...' : isPracticeMode ? `Practice Mode: Re-Recite "${selectedWord?.word}" to improve` : 'Tap Microphone for Professional Evaluation'}
                 </p>
                 {!isRecording && !isEvaluating && !isPracticeMode && (
                    <button 
                      onClick={() => playVoice(targetAyah.arabic, 'ar')}
                      className="text-[10px] font-black text-indigo-500 uppercase tracking-widest hover:bg-indigo-50 px-4 py-2 rounded-full transition-all flex items-center gap-2 mx-auto"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Hear Divine Model
                    </button>
                 )}
               </div>
               
               {error && <div className="p-5 bg-rose-50 dark:bg-rose-950/20 rounded-[2rem] border border-rose-100 dark:border-rose-900/30 flex items-center gap-3 text-rose-600 font-bold text-xs animate-in shake"><AlertCircle className="w-5 h-5" /> {error}</div>}
            </div>
          ) : (
            <div className="animate-in slide-in-from-bottom-8 duration-700 space-y-12 pb-10">
               
               {!isPracticeMode && (
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Overall Score', val: result.overallScore, color: 'text-emerald-500' },
                      { label: 'Articulation', val: result.makhrajScore, color: 'text-indigo-500' },
                      { label: 'Errors Found', val: result.words.filter(w => w.score < 80).length, color: 'text-rose-500' },
                      { label: 'Fluency Rate', val: result.fluencyScore, color: 'text-amber-500' }
                    ].map((stat, i) => (
                      <div key={i} className="p-5 bg-slate-50 dark:bg-white/5 rounded-[2rem] border border-white/5 shadow-sm group hover:border-indigo-100 transition-all">
                         <span className="text-[9px] font-black uppercase text-slate-400 block mb-1 tracking-widest">{stat.label}</span>
                         <span className={`text-3xl font-black ${stat.color}`}>{stat.val}{stat.label === 'Errors Found' ? '' : '%'}</span>
                      </div>
                    ))}
                 </div>
               )}

               {/* Focused Practice Dashboard */}
               {selectedWord && isPracticeMode && (
                  <div className="bg-slate-900 rounded-[3.5rem] p-10 md:p-14 text-left border border-white/10 shadow-2xl relative overflow-hidden animate-in zoom-in-95">
                     <div className="absolute top-0 right-0 p-10 opacity-[0.03] rotate-12 pointer-events-none">
                        <Sparkles className="w-64 h-64 text-white" />
                     </div>
                     
                     <div className="flex flex-col md:flex-row justify-between items-start gap-10 mb-12 relative z-10">
                        <div className="flex-1 space-y-4">
                           <div className="flex items-center gap-3">
                              <div className="p-2.5 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
                                 <Sparkles className="w-5 h-5 text-emerald-400" />
                              </div>
                              <h4 className="text-emerald-400 text-[11px] font-black uppercase tracking-[0.3em]">Neural Coaching Engine</h4>
                           </div>
                           <p className="text-2xl md:text-3xl font-black text-white leading-tight">{selectedWord.coachingTip}</p>
                           <div className="flex gap-4 pt-2">
                             <button 
                               onClick={() => playVoice(selectedWord.word, 'ar')}
                               className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase text-indigo-400 transition-all border border-white/5"
                             >
                               <Volume2 className="w-4 h-4" /> Listen Model
                             </button>
                             {selectedWord.previousScore && (
                               <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 rounded-xl text-[10px] font-black uppercase text-indigo-400 border border-indigo-500/20">
                                  Improvement: {selectedWord.score - selectedWord.previousScore >= 0 ? '+' : ''}{selectedWord.score - selectedWord.previousScore}%
                               </div>
                             )}
                        </div>
                        </div>
                        
                        <div className="flex flex-col items-center gap-4 shrink-0 bg-white/5 p-6 rounded-[2.5rem] border border-white/10 shadow-inner">
                           {selectedWord.ruleViolation && (
                             <div className="px-5 py-2.5 bg-rose-500 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-rose-900/40 animate-pulse">{selectedWord.ruleViolation}</div>
                           )}
                           <button 
                             onClick={startRecording}
                             disabled={isEvaluating || isRecording}
                             className="w-full px-8 py-5 bg-emerald-600 text-white rounded-[2rem] text-xs font-black uppercase tracking-[0.2em] shadow-2xl shadow-emerald-900/50 flex items-center justify-center gap-3 hover:bg-emerald-500 hover:scale-[1.03] transition-all active:scale-95 group"
                           >
                             {isEvaluating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mic className="w-5 h-5 group-hover:rotate-12 transition-transform" />}
                             Retry Now
                           </button>
                        </div>
                     </div>

                     {/* Phonetic Map */}
                     <div className="space-y-6 relative z-10">
                        <div className="flex items-center justify-between px-2">
                           <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                              <Target className="w-3.5 h-3.5" /> Character-Level Breakdown
                           </h5>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-5">
                           {selectedWord.phonemes.map((ph, pi) => (
                              <div key={pi} className="p-6 bg-white/5 rounded-[2rem] border border-white/10 flex flex-col items-center hover:bg-white/10 transition-all group shadow-sm">
                                 <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-all group-hover:scale-110 ${
                                    ph.status === 'correct' ? 'bg-emerald-500/20 text-emerald-400' : 
                                    ph.status === 'improving' ? 'bg-amber-500/20 text-amber-400' : 
                                    'bg-rose-500/20 text-rose-400'
                                 }`}>
                                    <span className="text-4xl font-arabic font-bold">{ph.char}</span>
                                 </div>
                                 <span className="text-[10px] font-black text-white mb-1">{ph.score}%</span>
                                 <span className="text-[9px] text-slate-500 font-bold uppercase text-center leading-tight tracking-tighter h-8 flex items-center">{ph.feedback}</span>
                              </div>
                           ))}
                        </div>
                     </div>

                     {/* Practice History Trend */}
                     {practiceHistory[selectedWord.word] && practiceHistory[selectedWord.word].attempts > 0 && (
                       <div className="mt-12 pt-8 border-t border-white/10 relative z-10">
                          <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                             <TrendingUp className="w-3.5 h-3.5" /> Improvement Trend
                          </h5>
                          <div className="flex items-end gap-3 h-24 px-4">
                             {practiceHistory[selectedWord.word].scores.map((s, si) => (
                               <div key={si} className="flex-1 flex flex-col items-center gap-2 group">
                                  <div className="text-[9px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">{s}%</div>
                                  <div 
                                    className={`w-full rounded-t-xl transition-all duration-500 ${s >= 90 ? 'bg-emerald-500' : s >= 60 ? 'bg-amber-500' : 'bg-rose-500'}`}
                                    style={{ height: `${s}%` }}
                                  />
                                  <div className="text-[8px] font-black text-slate-600">A{si+1}</div>
                               </div>
                             ))}
                          </div>
                       </div>
                     )}

                     {/* Navigation Footer */}
                     <div className="mt-12 flex flex-col sm:flex-row justify-between items-center pt-10 border-t border-white/5 gap-6">
                        <button onClick={() => setIsPracticeMode(false)} className="flex items-center gap-3 text-[11px] font-black text-slate-500 uppercase hover:text-white transition-all group">
                           <div className="p-2 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                              <ArrowLeft className="w-4 h-4" />
                           </div>
                           Full Verse Review
                        </button>
                        <button 
                          onClick={nextWordPractice}
                          className="flex items-center gap-3 px-6 py-3 bg-emerald-500/10 text-emerald-500 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all group shadow-lg"
                        >
                           Next Target Word <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                     </div>
                  </div>
               )}

               {!isPracticeMode && (
                 <div className="flex flex-col sm:flex-row gap-6 relative z-10">
                    <button 
                       onClick={() => {setResult(null); setSelectedWord(null); setPracticeHistory({});}} 
                       className="flex-1 py-6 bg-slate-100 dark:bg-white/5 rounded-[2rem] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-200 dark:hover:bg-white/10 transition-all shadow-md active:scale-95"
                    >
                       <RotateCcw className="w-4 h-4" /> Reset All Session
                    </button>
                    <button 
                       onClick={onClose} 
                       className="flex-1 py-6 bg-emerald-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.25em] shadow-2xl shadow-emerald-900/40 flex items-center justify-center gap-3 hover:bg-emerald-500 hover:scale-[1.02] transition-all active:scale-95"
                    >
                       <Trophy className="w-4 h-4" /> Finalize Lab Session
                    </button>
                 </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TajweedRecitationModal;