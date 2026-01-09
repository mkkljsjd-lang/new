
import React, { useState } from 'react';
import { generateText } from '../services/geminiService';
import { Language } from '../types';
import { translations } from '../translations';
import { Languages, Loader2, Sparkles, ArrowRightLeft, Trash2, Copy, Check, BookType, ChevronRight, Volume2, ArrowLeft, Mic } from 'lucide-react';
import { playVoice } from '../services/audioService';
import VoicePracticeModal from './VoicePracticeModal';

interface TranslatorProps {
  language: Language;
  onNavigateToDictionary: (word: string) => void;
  onBack: () => void;
}

const SUPPORTED_LANGS = [
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'Arabic' },
  { code: 'ur', name: 'Urdu' },
  { code: 'bn', name: 'Bengali' },
  { code: 'my', name: 'Burmese' }
];

const Translator: React.FC<TranslatorProps> = ({ language, onNavigateToDictionary, onBack }) => {
  const [text, setText] = useState('');
  const [sourceLang, setSourceLang] = useState<string>('en');
  const [targetLang, setTargetLang] = useState<string>(language === 'en' ? 'ar' : language);
  const [translatedText, setTranslatedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const [practiceTarget, setPracticeTarget] = useState<string | null>(null);
  
  const t = translations[language];

  const handleTranslate = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const prompt = `Translate the following text from ${sourceLang} to ${targetLang}. 
      Return ONLY the translated string, no explanations. 
      Text: "${text}"`;

      const result = await generateText(prompt);
      setTranslatedText(result?.trim() || "Translation failed.");
    } catch (error) {
      console.error("Translation error:", error);
      setTranslatedText("An error occurred during translation.");
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async () => {
    if (!translatedText) return;
    setPlaying(translatedText);
    await playVoice(translatedText);
    setPlaying(null);
  };

  const swapLangs = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 p-4 md:p-8 flex flex-col items-center overflow-y-auto bg-transparent">
      <div className="w-full max-w-5xl space-y-6 md:space-y-8 animate-fade-in-up">
        
        {/* Header & Language Selection */}
        <div className="bg-white/90 dark:bg-slate-900/60 backdrop-blur-3xl border border-indigo-100 dark:border-white/10 rounded-2xl md:rounded-[3rem] p-6 md:p-10 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Languages className="w-32 h-32 text-indigo-500" />
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-4">
              <button 
                onClick={onBack}
                className="p-2 md:p-3 hover:bg-indigo-50 dark:hover:bg-white/5 rounded-xl md:rounded-2xl transition-all text-slate-400 hover:text-indigo-600"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div className="p-3 md:p-4 bg-indigo-600 rounded-2xl md:rounded-3xl text-white shadow-xl shadow-indigo-100 dark:shadow-indigo-900/20">
                <Languages className="w-6 h-6 md:w-8 md:h-8" />
              </div>
              <div>
                <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">{t.translator}</h2>
                <p className="text-[9px] md:text-[10px] text-indigo-500 font-bold uppercase tracking-[0.2em] mt-2">Multilingual Intelligent Bridge</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-indigo-50/50 dark:bg-slate-800/40 p-2 rounded-2xl border border-indigo-100 dark:border-white/5">
               <select 
                 value={sourceLang} 
                 onChange={(e) => setSourceLang(e.target.value)}
                 className="bg-transparent border-none outline-none text-xs md:text-sm font-black text-indigo-600 dark:text-indigo-400 px-3 py-2 cursor-pointer appearance-none text-center"
               >
                 {SUPPORTED_LANGS.map(l => <option key={l.code} value={l.code} className="bg-white dark:bg-slate-900">{l.name}</option>)}
               </select>
               
               <button 
                 onClick={swapLangs}
                 className="p-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-sm hover:shadow-indigo-100 dark:hover:shadow-none transition-all active:scale-90 text-slate-400 hover:text-indigo-600 border border-slate-100 dark:border-white/10"
               >
                 <ArrowRightLeft className="w-4 h-4" />
               </button>

               <select 
                 value={targetLang} 
                 onChange={(e) => setTargetLang(e.target.value)}
                 className="bg-transparent border-none outline-none text-xs md:text-sm font-black text-indigo-600 dark:text-indigo-400 px-3 py-2 cursor-pointer appearance-none text-center"
               >
                 {SUPPORTED_LANGS.map(l => <option key={l.code} value={l.code} className="bg-white dark:bg-slate-900">{l.name}</option>)}
               </select>
            </div>
          </div>
        </div>

        {/* Translation Body */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 min-h-[400px]">
          {/* Source Card */}
          <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-indigo-100 dark:border-white/10 rounded-2xl md:rounded-[3rem] p-6 md:p-10 flex flex-col shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em]">{t.sourceLanguage}</span>
              <button onClick={() => setText('')} className="p-2 text-slate-300 hover:text-rose-500 transition-colors rounded-xl hover:bg-rose-50 dark:hover:bg-rose-500/10">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to translate..."
              className="flex-1 bg-indigo-50/30 dark:bg-slate-800/20 border-2 border-indigo-50 dark:border-white/5 rounded-2xl md:rounded-[2.5rem] p-6 md:p-8 text-lg md:text-2xl font-bold text-slate-800 dark:text-white outline-none focus:bg-white dark:focus:bg-white/5 focus:border-indigo-400 transition-all resize-none shadow-inner leading-relaxed placeholder:text-slate-300 dark:placeholder:text-slate-600"
            />
            <button
              onClick={handleTranslate}
              disabled={loading || !text.trim()}
              className="mt-6 md:mt-8 w-full py-5 md:py-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl md:rounded-[2rem] font-black text-xs md:text-sm uppercase tracking-[0.3em] shadow-2xl shadow-indigo-200 dark:shadow-indigo-900/40 transition-all flex items-center justify-center gap-4 active:scale-[0.98] disabled:opacity-50 group relative overflow-hidden"
            >
              {loading ? <Loader2 className="w-5 h-5 md:w-6 md:h-6 animate-spin" /> : <Sparkles className="w-5 h-5 md:w-6 md:h-6" />}
              <span className="relative z-10">{t.translate}</span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </button>
          </div>

          {/* Result Card */}
          <div className="bg-slate-900 dark:bg-slate-900 border border-slate-800 dark:border-white/10 rounded-2xl md:rounded-[3rem] p-6 md:p-10 text-white shadow-2xl flex flex-col relative overflow-hidden">
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-600/10 rounded-full blur-[80px]" />
            
            <div className="flex items-center justify-between mb-4 relative z-10">
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">{t.targetLanguage}</span>
              <div className="flex gap-2">
                 <button 
                   onClick={handleSpeak}
                   disabled={!translatedText}
                   className={`p-3 rounded-xl transition-all ${playing ? 'bg-indigo-500 text-white animate-pulse' : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'}`}
                 >
                   <Volume2 className="w-5 h-5" />
                 </button>
                 <button 
                   onClick={() => setPracticeTarget(translatedText)}
                   disabled={!translatedText}
                   className="p-3 bg-indigo-600 text-white rounded-xl shadow-lg hover:scale-110 active:scale-95 transition-all"
                   title="Practice Pronunciation"
                 >
                   <Mic className="w-5 h-5" />
                 </button>
                 <button 
                   onClick={copyToClipboard}
                   disabled={!translatedText}
                   className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all disabled:opacity-30"
                 >
                   {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5 text-slate-400" />}
                 </button>
              </div>
            </div>
            
            <div className={`flex-1 overflow-y-auto p-6 md:p-8 bg-white/5 border border-white/10 rounded-2xl md:rounded-[2.5rem] text-lg md:text-2xl font-bold leading-relaxed relative z-10 ${translatedText ? 'text-indigo-50' : 'text-slate-600 flex items-center justify-center text-center italic font-medium'}`}>
              {translatedText || "Translation result..."}
            </div>

            {translatedText && (
               <button 
                  onClick={() => onNavigateToDictionary(translatedText.split(' ')[0])}
                  className="mt-6 p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl md:rounded-[2.5rem] flex items-center justify-between group cursor-pointer hover:bg-indigo-500/20 transition-all relative z-10"
                >
                  <div className="flex items-center gap-4">
                     <div className="p-3 bg-indigo-500/20 rounded-2xl text-indigo-400 group-hover:scale-110 transition-transform">
                        <BookType className="w-5 h-5" />
                     </div>
                     <div className="text-left">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.1em] text-indigo-400 leading-none">{t.dictionaryLookup}</h4>
                        <p className="text-[9px] text-slate-400 font-bold mt-1">Analyze "{translatedText.split(' ')[0]}"</p>
                     </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-indigo-500 group-hover:translate-x-1 transition-transform" />
               </button>
            )}
          </div>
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

export default Translator;
