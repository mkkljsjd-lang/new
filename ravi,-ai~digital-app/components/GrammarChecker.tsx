
import React, { useState } from 'react';
import { generateJSON } from '../services/geminiService';
import { Language } from '../types';
import { translations } from '../translations';
import { SpellCheck, Loader2, Sparkles, CheckCircle2, AlertCircle, Info, Languages, Trash2, ArrowLeft } from 'lucide-react';

interface GrammarCheckerProps {
  language: Language;
  onBack: () => void;
}

const GrammarChecker: React.FC<GrammarCheckerProps> = ({ language, onBack }) => {
  const [text, setText] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const t = translations[language];

  const handleCheck = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const prompt = `Act as an expert multilingual editor. Check: "${text}". Output JSON with correctedText, explanation, suggestions, score, detectedLanguage. Language: ${language}.`;
      const analysisResult = await generateJSON(prompt);
      setResult(analysisResult);
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex-1 p-4 md:p-8 overflow-y-auto pb-32 lg:pb-10">
      <div className="w-full max-w-5xl mx-auto space-y-6 md:space-y-8 animate-fade-in-up">
        <div className="flex flex-col lg:flex-row gap-6 md:gap-8 min-h-0 lg:h-[600px]">
          {/* Input */}
          <div className="flex-1 bg-white dark:bg-slate-900/40 border border-indigo-100 dark:border-white/10 rounded-2xl md:rounded-[3rem] p-5 md:p-8 flex flex-col shadow-xl">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <div className="flex items-center gap-3">
                <button 
                  onClick={onBack}
                  className="p-2 md:p-3 hover:bg-indigo-50 dark:hover:bg-white/5 rounded-xl md:rounded-2xl transition-all text-slate-400 hover:text-indigo-600"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="p-2 md:p-3 bg-indigo-600 rounded-xl text-white">
                  <SpellCheck className="w-5 h-5" />
                </div>
                <h3 className="text-lg md:text-xl font-black text-slate-800 dark:text-white leading-none">Writing Assistant</h3>
              </div>
              <button onClick={() => setText('')} className="p-2 text-slate-300 hover:text-rose-500">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste text for analysis..."
              className="flex-1 min-h-[200px] lg:min-h-0 bg-slate-50 dark:bg-slate-800/40 border border-indigo-50 dark:border-white/5 rounded-xl md:rounded-[2rem] p-4 md:p-6 text-sm md:text-lg font-medium outline-none focus:bg-white transition-all resize-none shadow-inner"
            />
            <button
              onClick={handleCheck}
              disabled={loading || !text.trim()}
              className="mt-4 md:mt-6 w-full py-4 md:py-5 bg-indigo-600 text-white rounded-xl md:rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-lg flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
              Check Writing
            </button>
          </div>

          {/* Results */}
          <div className="flex-1">
            {result ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl md:rounded-[3rem] p-5 md:p-8 text-white shadow-2xl flex flex-col h-full animate-in slide-in-from-right-8">
                <div className="flex justify-between items-center mb-6">
                   <div className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="text-[10px] font-black uppercase">Analyzed</span>
                   </div>
                   <div className="px-3 py-1 bg-indigo-600 rounded-full text-[10px] font-black">Score: {result.score}%</div>
                </div>
                <div className="space-y-6 overflow-y-auto pr-2 scrollbar-hide">
                   <section>
                      <label className="text-[8px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Corrected Version</label>
                      <div className="p-4 md:p-6 bg-white/5 rounded-xl md:rounded-[2rem] text-sm md:text-base italic text-indigo-100">{result.correctedText}</div>
                   </section>
                   <section>
                      <label className="text-[10px] font-black text-slate-500 uppercase mb-2 block">Explanation</label>
                      <p className="text-xs md:text-sm text-slate-400 leading-relaxed">{result.explanation}</p>
                   </section>
                </div>
              </div>
            ) : (
              <div className="h-full bg-indigo-50/30 dark:bg-white/5 border-2 border-dashed border-indigo-200 dark:border-white/10 rounded-2xl md:rounded-[3rem] flex flex-col items-center justify-center p-10 text-center opacity-50 min-h-[200px]">
                <AlertCircle className="w-10 h-10 mb-4 text-slate-300" />
                <p className="text-xs font-black uppercase tracking-widest">Awaiting Analysis</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GrammarChecker;
