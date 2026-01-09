
import React, { useState } from 'react';
import { generateJSON } from '../services/geminiService';
import { Language } from '../types';
import { translations } from '../translations';
import { playVoice } from '../services/audioService';
import { FileStack, Search, Loader2, BookOpen, Quote, Sparkles, Languages, Volume2, Music, Waves, ArrowLeft, Mic } from 'lucide-react';
import VoicePracticeModal from './VoicePracticeModal';

interface VerbFormsProps {
  language: Language;
  onBack: () => void;
}

const VerbForms: React.FC<VerbFormsProps> = ({ language, onBack }) => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const [practiceTarget, setPracticeTarget] = useState<string | null>(null);
  const t = translations[language];

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const prompt = `Act as an expert English grammar professor. 
      For the English verb "${query}", provide its forms and meanings in Urdu, Arabic, Bengali, and Burmese.
      Output strictly in JSON format:
      {
        "v1": "base form",
        "v2": "past simple form",
        "v3": "past participle form",
        "meanings": {
          "ur": "Urdu meaning",
          "ar": "Arabic meaning",
          "bn": "Bengali meaning",
          "my": "Burmese meaning"
        },
        "usage": "a simple example sentence",
        "type": "Regular/Irregular"
      }`;

      const verbResult = await generateJSON(prompt);
      setResult(verbResult);
    } catch (error) {
      console.error("Verb Forms error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async (text: string) => {
    setPlaying(text);
    await playVoice(text);
    setPlaying(null);
  };

  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col items-center overflow-y-auto">
      <div className="w-full max-w-3xl space-y-6 animate-fade-in-up">
        {/* Compact Search Card with lower opacity white */}
        <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-3xl border border-indigo-100 dark:border-white/10 rounded-[2.5rem] p-6 md:p-8 shadow-xl transition-colors">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <button 
                onClick={onBack}
                className="p-2 hover:bg-indigo-50 dark:hover:bg-white/5 rounded-xl transition-all text-slate-400 hover:text-indigo-600"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-lg">
                <FileStack className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none">Verb Forms</h2>
                <p className="text-[8px] text-indigo-500 font-bold uppercase tracking-widest mt-1.5 opacity-70">AI VERB & VOICE ENGINE</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleLookup} className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.verbSearch}
              className="w-full pl-12 pr-28 py-3 bg-slate-950/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-base font-bold text-slate-800 dark:text-white outline-none focus:border-indigo-400 focus:bg-white/40 dark:focus:bg-white/10 transition-all shadow-inner placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-5 py-2 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-50 transition-all active:scale-95 shadow-md flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Analyze'}
            </button>
          </form>
        </div>

        {result && (
          <div className="bg-slate-900 text-white rounded-[2.5rem] p-8 md:p-10 shadow-2xl animate-in slide-in-from-bottom-8 relative overflow-hidden border border-white/5">
            <div className="absolute top-0 right-0 p-8 opacity-5">
               <Music className="w-40 h-40 text-indigo-500" />
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 border-b border-white/10 pb-8 relative z-10">
              <div>
                <span className="text-indigo-400 font-black uppercase text-[9px] tracking-widest mb-1.5 block">{result.type || 'Verb'}</span>
                <div className="flex items-center gap-3">
                  <h3 className="text-4xl md:text-5xl font-black tracking-tighter capitalize">{result.v1}</h3>
                  <div className="flex gap-1.5">
                    <button 
                      onClick={() => handleSpeak(result.v1)}
                      className={`p-2.5 rounded-full transition-all ${playing === result.v1 ? 'bg-indigo-500 text-white scale-110' : 'bg-white/10 text-slate-400 hover:text-white hover:bg-white/20'}`}
                    >
                      {playing === result.v1 ? <Waves className="w-4 h-4 animate-pulse" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <button onClick={() => setPracticeTarget(result.v1)} className="p-2.5 bg-indigo-600 text-white rounded-full shadow-lg">
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                 {Object.entries(result.meanings || {}).map(([lang, val]: [any, any]) => (
                   <div key={lang} className="p-3 bg-white/5 border border-white/10 rounded-xl flex flex-col items-center min-w-[100px]">
                      <span className="text-[8px] font-black text-indigo-400 uppercase mb-0.5">{lang}</span>
                      <span className={`text-base font-bold ${lang === 'ur' ? 'font-urdu' : lang === 'ar' ? 'font-arabic' : ''}`} dir={lang === 'ur' || lang === 'ar' ? 'rtl' : 'ltr'}>{val}</span>
                   </div>
                 ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 relative z-10">
               {[
                 { label: t.v1, val: result.v1, color: 'bg-emerald-500' },
                 { label: t.v2, val: result.v2, color: 'bg-amber-500' },
                 { label: t.v3, val: result.v3, color: 'bg-rose-500' }
               ].map((item, i) => (
                 <div key={i} className="p-5 bg-white/5 border border-white/10 rounded-3xl group hover:bg-white/10 transition-all flex justify-between items-center">
                    <div>
                      <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 block mb-1.5">{item.label}</span>
                      <div className="text-xl font-black flex items-center gap-2.5">
                         <div className={`w-1.5 h-1.5 rounded-full ${item.color}`} />
                         {item.val || '-'}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => handleSpeak(item.val)}
                        disabled={!item.val}
                        className={`p-1.5 rounded-lg transition-all ${playing === item.val ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-500 hover:text-white disabled:opacity-20'}`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                 </div>
               ))}
            </div>

            <div className="p-6 bg-white/5 rounded-3xl border border-white/10 relative z-10">
               <h4 className="flex items-center gap-2 text-indigo-400 font-black uppercase text-[9px] tracking-widest mb-3">
                  <Quote className="w-3.5 h-3.5" /> Sentence Logic
               </h4>
               <p className="text-lg font-medium text-slate-300 italic leading-relaxed">
                  "{result.usage || 'Usage example currently being generated...'}"
               </p>
               <div className="mt-4 flex gap-4">
                 <button 
                    onClick={() => handleSpeak(result.usage)}
                    disabled={!result.usage}
                    className="flex items-center gap-1.5 text-[9px] font-black uppercase text-indigo-500 hover:text-indigo-400 transition-colors disabled:opacity-30"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Listen
                  </button>
                  <button 
                    onClick={() => setPracticeTarget(result.usage)}
                    disabled={!result.usage}
                    className="flex items-center gap-1.5 text-[9px] font-black uppercase text-rose-500 hover:text-rose-400 transition-colors disabled:opacity-30"
                  >
                    <Mic className="w-3.5 h-3.5" /> Practice
                  </button>
                </div>
            </div>
          </div>
        )}
      </div>

      <VoicePracticeModal 
        isOpen={!!practiceTarget}
        onClose={() => setPracticeTarget(null)}
        targetText={practiceTarget || ''}
      />
    </div>
  );
};

export default VerbForms;
