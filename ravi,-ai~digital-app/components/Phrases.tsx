
import React, { useState } from 'react';
import { generateJSON } from '../services/geminiService';
// Fix: Remove missing Type export from ../types
import { Language } from '../types';
// Fix: Import Type from @google/genai
import { Type } from "@google/genai";
import { translations } from '../translations';
import { playVoice } from '../services/audioService';
import { MessageSquare, Search, Loader2, Volume2, Zap, Globe, ArrowLeft, Mic } from 'lucide-react';
import VoicePracticeModal from './VoicePracticeModal';

interface PhrasesProps {
  language: Language;
  onBack: () => void;
}

const Phrases: React.FC<PhrasesProps> = ({ language, onBack }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const [practiceTarget, setPracticeTarget] = useState<string | null>(null);
  const t = translations[language];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const prompt = `Generate 5 practical English sentences for "${query}" with translations. JSON list with fields: english, ur, ar, bn, my, category.`;
      // Fix: Use Type enum from @google/genai instead of plain strings for the schema
      const phrasesResult = await generateJSON(prompt, {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            english: { type: Type.STRING },
            ur: { type: Type.STRING },
            ar: { type: Type.STRING },
            bn: { type: Type.STRING },
            my: { type: Type.STRING },
            category: { type: Type.STRING }
          }
        }
      });
      setResults(Array.isArray(phrasesResult) ? phrasesResult : []);
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const handleSpeak = async (text: string) => {
    setPlaying(text);
    await playVoice(text);
    setPlaying(null);
  };

  return (
    <div className="flex-1 p-4 md:p-8 overflow-y-auto pb-32">
      <div className="w-full max-w-4xl mx-auto space-y-6 md:space-y-8 animate-fade-in-up">
        <div className="bg-white/90 dark:bg-slate-900/60 backdrop-blur-3xl border border-indigo-100 dark:border-white/10 rounded-2xl md:rounded-[3rem] p-6 md:p-10 shadow-xl transition-colors">
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <div className="flex items-center gap-4">
              <button 
                onClick={onBack}
                className="p-2 md:p-3 hover:bg-rose-50 dark:hover:bg-white/5 rounded-xl md:rounded-2xl transition-all text-slate-400 hover:text-rose-600"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div className="p-3 md:p-4 bg-rose-600 rounded-xl md:rounded-3xl text-white shadow-lg">
                <MessageSquare className="w-6 h-6 md:w-8 md:h-8" />
              </div>
              <div>
                <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white leading-none">Talk Pro</h2>
                <p className="text-[10px] text-rose-500 font-bold uppercase tracking-widest mt-2">Smart Sentence AI</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSearch} className="relative group">
            <Search className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-slate-400 group-focus-within:text-rose-500 transition-colors" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Topic (e.g. 'Coffee Shop')..."
              className="w-full pl-10 md:pl-16 pr-24 py-4 md:py-6 bg-slate-100/50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-xl md:rounded-[2rem] text-sm md:text-xl font-bold text-slate-800 dark:text-white outline-none focus:border-rose-400 focus:bg-white/80 dark:focus:bg-white/10 transition-all shadow-inner placeholder:text-slate-400 dark:placeholder:text-slate-600"
            />
            <button disabled={loading || !query.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 px-4 md:px-6 py-2.5 md:py-3.5 bg-rose-600 text-white rounded-lg md:rounded-2xl text-[10px] font-black uppercase shadow-lg hover:bg-rose-700 transition-all active:scale-95">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {results.map((phrase, idx) => (
            <div key={idx} className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-indigo-50 dark:border-white/5 rounded-2xl md:rounded-[2.5rem] p-5 md:p-8 shadow-sm">
               <div className="flex items-center justify-between mb-4">
                  <span className="text-[8px] font-black text-rose-500 bg-rose-50 dark:bg-rose-500/10 px-2 py-0.5 rounded uppercase tracking-widest">{phrase.category}</span>
                  <div className="flex gap-2">
                    <button onClick={() => handleSpeak(phrase.english)} className={`p-2.5 rounded-xl transition-all ${playing === phrase.english ? 'bg-rose-600 text-white scale-110 shadow-lg' : 'bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-rose-500'}`}>
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => setPracticeTarget(phrase.english)} className="p-2.5 bg-rose-600 text-white rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all">
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>
               </div>
               <h3 className="text-lg md:text-2xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">{phrase.english}</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {['ur', 'ar', 'bn', 'my'].map((lang) => (
                    <div key={lang} className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5 flex items-center justify-between">
                       <span className={`text-sm font-bold dark:text-slate-300 ${lang === 'ur' ? 'font-urdu text-lg' : lang === 'ar' ? 'font-arabic text-lg' : ''}`} dir={lang === 'ur' || lang === 'ar' ? 'rtl' : 'ltr'}>{phrase[lang]}</span>
                       <span className="text-[8px] font-black text-slate-300 uppercase opacity-50">{lang}</span>
                    </div>
                  ))}
               </div>
            </div>
          ))}
        </div>
      </div>

      <VoicePracticeModal 
        isOpen={!!practiceTarget}
        onClose={() => setPracticeTarget(null)}
        targetText={practiceTarget || ''}
      />
    </div>
  );
};

export default Phrases;
