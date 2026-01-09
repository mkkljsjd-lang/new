
import React, { useState, useEffect } from 'react';
import { generateJSON } from '../services/geminiService';
import { Language } from '../types';
import { translations } from '../translations';
import { playVoice } from '../services/audioService';
import { Search, BookType, Loader2, Languages, Volume2, Sparkles, BookOpen, Quote, Waves, ArrowLeft, Mic } from 'lucide-react';
import VoicePracticeModal from './VoicePracticeModal';

interface DictionaryProps {
  language: Language;
  initialWord?: string;
  onBack: () => void;
}

const Dictionary: React.FC<DictionaryProps> = ({ language, initialWord, onBack }) => {
  const [word, setWord] = useState(initialWord || '');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const [practiceTarget, setPracticeTarget] = useState<string | null>(null);
  const t = translations[language];

  useEffect(() => {
    if (initialWord) {
      setWord(initialWord);
      handleLookup(undefined, initialWord);
    }
  }, [initialWord]);

  const handleLookup = async (e?: React.FormEvent, overrideWord?: string) => {
    e?.preventDefault();
    const queryWord = overrideWord || word;
    if (!queryWord.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const prompt = `Act as an advanced multilingual dictionary. Provide a detailed entry for the word: "${queryWord}".
      Provide the following strictly in JSON format:
      {
        "phonetic": "phonetic spelling",
        "definitions": ["primary definition", "secondary if exists"],
        "synonyms": ["synonym 1", "synonym 2"],
        "examples": ["example sentence 1"],
        "translation_ur": "Urdu translation meaning",
        "translation_local": "translation to ${language} if different from English/Urdu",
        "partOfSpeech": "noun/verb/adj/etc"
      }`;

      const dictionaryResult = await generateJSON(prompt);
      setResult(dictionaryResult);
    } catch (error) {
      console.error("Dictionary error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async (text: string, lang: string = 'en') => {
    if (!text) return;
    setPlaying(text);
    await playVoice(text, lang);
    setPlaying(null);
  };

  return (
    <div className="flex-1 p-4 md:p-8 flex flex-col items-center overflow-y-auto">
      <div className="w-full max-w-4xl space-y-6 md:space-y-8 animate-fade-in-up">
        <div className="bg-white/90 dark:bg-slate-900/60 backdrop-blur-3xl border-2 border-indigo-100 dark:border-white/10 rounded-2xl md:rounded-[3rem] p-6 md:p-10 shadow-2xl transition-colors">
          <div className="flex items-center justify-between mb-8 md:mb-10">
            <div className="flex items-center gap-4 md:gap-5">
              <button 
                onClick={onBack}
                className="p-2 md:p-3 hover:bg-indigo-50 dark:hover:bg-white/5 rounded-xl md:rounded-2xl transition-all text-slate-400 hover:text-indigo-600"
              >
                <ArrowLeft className="w-5 h-5 md:w-6 md:h-6" />
              </button>
              <div className="p-3 md:p-4 bg-indigo-600 rounded-2xl md:rounded-3xl text-white shadow-xl">
                <BookType className="w-6 h-6 md:w-8 md:h-8" />
              </div>
              <div>
                <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">{t.dictionary}</h2>
                <p className="text-[9px] md:text-[10px] text-indigo-500 font-bold uppercase tracking-widest mt-2">SMART MULTILINGUAL INTELLIGENCE</p>
              </div>
            </div>
          </div>

          <form onSubmit={(e) => handleLookup(e)} className="relative group">
            <Search className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 w-5 h-5 md:w-6 md:h-6 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder={t.wordSearch}
              className="w-full pl-12 md:pl-16 pr-24 md:pr-32 py-4 md:py-6 bg-slate-100/50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-xl md:rounded-[2rem] text-lg md:text-xl font-bold text-slate-800 dark:text-white outline-none focus:border-indigo-400 focus:bg-white/80 dark:focus:bg-white/10 transition-all shadow-inner placeholder:text-slate-400 dark:placeholder:text-slate-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="absolute right-2 md:right-3 top-1/2 -translate-y-1/2 px-4 md:px-8 py-2 md:py-3.5 bg-indigo-600 text-white rounded-lg md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-50 transition-all active:scale-95 shadow-lg"
            >
              {loading ? <Loader2 className="w-4 h-4 md:w-5 md:h-5 animate-spin" /> : 'Search'}
            </button>
          </form>
        </div>

        {result && (
          <div className="bg-slate-900 text-white rounded-2xl md:rounded-[3rem] p-8 md:p-12 shadow-2xl animate-in slide-in-from-bottom-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
               <BookType className="w-48 h-48 text-indigo-500" />
            </div>

            <div className="flex flex-col gap-8 mb-10 border-b border-white/10 pb-10 relative z-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <span className="text-indigo-400 font-black uppercase text-[9px] md:text-[10px] tracking-widest mb-2 block">{result.partOfSpeech}</span>
                  <div className="flex items-center gap-4">
                    <h3 className="text-4xl md:text-6xl font-black tracking-tighter capitalize">{word}</h3>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleSpeak(word, 'en')}
                        className={`p-3 rounded-full transition-all ${playing === word ? 'bg-indigo-500 text-white animate-pulse shadow-lg ring-4 ring-indigo-500/20' : 'bg-white/10 text-slate-400 hover:text-white hover:bg-white/20'}`}
                      >
                        {playing === word ? <Waves className="w-5 h-5 md:w-6 md:h-6" /> : <Volume2 className="w-5 h-5 md:w-6 md:h-6" />}
                      </button>
                      <button 
                        onClick={() => setPracticeTarget(word)}
                        className="p-3 bg-indigo-600 text-white rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all"
                        title="Practice Pronunciation"
                      >
                        <Mic className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 text-slate-400 font-mono text-base md:text-lg">
                    {result.phonetic}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                   <div className="p-4 md:p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl md:rounded-3xl flex items-center gap-4 transition-all hover:bg-indigo-500/20">
                      <button 
                        onClick={() => handleSpeak(result.translation_ur, 'ur')}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${playing === result.translation_ur ? 'bg-indigo-500 text-white scale-110 shadow-lg' : 'bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white'}`}
                      >
                         <Volume2 className="w-5 h-5" />
                      </button>
                      <div className="text-right flex-1" dir="rtl">
                        <span className="text-[9px] font-black uppercase text-indigo-400 block mb-1 tracking-widest" dir="ltr">Urdu Translation</span>
                        <span className="text-xl md:text-4xl font-urdu font-black leading-none">{result.translation_ur}</span>
                      </div>
                   </div>

                   {result.translation_local && result.translation_local !== word && language !== 'ur' && language !== 'en' && (
                     <div className="p-3 md:p-4 bg-white/5 border border-white/10 rounded-xl md:rounded-2xl flex items-center gap-3">
                        <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest">Local</span>
                        <span className="text-lg font-bold">{result.translation_local}</span>
                     </div>
                   )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-12 relative z-10">
              <div className="space-y-8 md:space-y-10">
                <section>
                  <h4 className="flex items-center gap-2 text-indigo-400 font-black uppercase text-[9px] md:text-[10px] tracking-[0.2em] mb-5">
                    <BookOpen className="w-4 h-4" /> {t.definitions}
                  </h4>
                  <ul className="space-y-5">
                    {(result.definitions || []).map((def: string, i: number) => (
                      <li key={i} className="flex gap-4 group">
                        <span className="text-indigo-600 font-black text-base md:text-lg leading-none pt-1">0{i+1}</span>
                        <p className="text-slate-300 font-medium leading-relaxed text-sm md:text-base">{def}</p>
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h4 className="flex items-center gap-2 text-indigo-400 font-black uppercase text-[9px] md:text-[10px] tracking-[0.2em] mb-5">
                    <Quote className="w-4 h-4" /> {t.examples}
                  </h4>
                  <div className="space-y-4">
                    {(result.examples || []).map((ex: string, i: number) => (
                      <div key={i} className="p-5 bg-white/5 border-l-4 border-indigo-50 rounded-r-2xl italic text-slate-300 font-medium text-sm md:text-base group hover:bg-white/10 transition-all">
                        <div className="flex justify-between items-start gap-3">
                          <span>"{ex}"</span>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => handleSpeak(ex, 'en')}
                              className={`p-1.5 rounded-lg transition-colors ${playing === ex ? 'text-indigo-400 animate-pulse' : 'text-slate-500 hover:text-white'}`}
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setPracticeTarget(ex)}
                              className="p-1.5 text-slate-500 hover:text-indigo-400"
                            >
                              <Mic className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="space-y-8 md:space-y-10">
                <section>
                  <h4 className="text-indigo-400 font-black uppercase text-[9px] md:text-[10px] tracking-[0.2em] mb-5">{t.synonyms}</h4>
                  <div className="flex flex-wrap gap-2 md:gap-3">
                    {(result.synonyms || []).map((syn: string, i: number) => (
                      <button 
                        key={i} 
                        onClick={() => {setWord(syn); handleLookup(undefined, syn);}}
                        className="px-4 md:px-5 py-2 md:py-2.5 bg-white/5 hover:bg-indigo-600 border border-white/10 rounded-full text-[10px] md:text-xs font-bold transition-all hover:shadow-lg active:scale-95"
                      >
                        {syn}
                      </button>
                    ))}
                  </div>
                </section>

                <div className="p-6 md:p-8 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl md:rounded-[2.5rem] shadow-xl relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-700">
                      <Sparkles className="w-16 h-16 text-white" />
                   </div>
                   <h5 className="text-white font-black text-lg mb-3 flex items-center gap-2">
                     <Sparkles className="w-5 h-5 text-indigo-200" />
                     AI Smart Tip
                   </h5>
                   <p className="text-indigo-100 text-sm font-medium leading-relaxed">
                     To master <span className="text-white font-bold">"{word}"</span>, try using it in a sentence today. This {result.partOfSpeech || 'word'} is perfect for descriptive writing. {result.synonyms?.[0] ? `Remember: ${result.synonyms[0]} is a more formal alternative.` : ''}
                   </p>
                </div>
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

export default Dictionary;
