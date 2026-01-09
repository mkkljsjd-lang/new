
import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import { BookOpen, ArrowLeft, Sparkles, Mic, History, Target, Zap, Trophy, Headphones, ChevronDown, Search, Loader2, Book, Filter, ArrowRight } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import TajweedRules from './TajweedRules';
import TajweedRecitationModal from './TajweedRecitationModal';

interface TajweedQuranProps {
  language: Language;
  onBack: () => void;
}

const SURAH_MINI_LIST = [
  { id: 1, name: "Al-Fatiha" }, { id: 36, name: "Ya-Sin" }, { id: 55, name: "Ar-Rahman" }, 
  { id: 67, name: "Al-Mulk" }, { id: 78, name: "An-Naba" }, { id: 112, name: "Al-Ikhlas" }
];

const TajweedQuran: React.FC<TajweedQuranProps> = ({ language, onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [practicingAyah, setPracticingAyah] = useState<any>(null);
  const [recentSessions, setRecentSessions] = useState<any[]>([]);

  useEffect(() => {
    const history = localStorage.getItem('tajweed_practice_history');
    if (history) setRecentSessions(JSON.parse(history).slice(0, 5));
  }, []);

  // Fixed signature to handle direct surah clicks (which pass overrideQuery) and optional event
  const handleFullSearch = async (e: React.FormEvent | null, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const query = overrideQuery || searchQuery;
    if (!query.trim()) return;

    setIsSearching(true);
    setSearchResults([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Search the Quran for: "${query}". 
      Return a JSON list of 5 results. Each result: { "arabic": "text", "surah": "Name", "ayah": number, "translation": "English" }. 
      If it's a Surah:Ayah reference (e.g. 2:255), return that specific verse. 
      If it's an Arabic word, find verses containing it.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { 
          responseMimeType: "application/json",
          temperature: 0.1
        }
      });

      const results = JSON.parse(response.text || "[]");
      setSearchResults(Array.isArray(results) ? results : [results]);
    } catch (error) {
      console.error("Quran Search Error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const startPractice = (ayah: any) => {
    setPracticingAyah(ayah);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {/* Header with Search */}
      <header className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl border-b border-indigo-100 dark:border-white/10 px-6 py-4 flex flex-col md:flex-row items-center gap-6 z-40 shrink-0 shadow-sm">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button 
            onClick={onBack}
            className="p-3 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-2xl transition-all text-slate-400 hover:text-emerald-600"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
             <div className="p-2.5 bg-gradient-to-tr from-emerald-600 to-teal-600 rounded-xl text-white shadow-lg">
                <Sparkles className="w-5 h-5" />
             </div>
             <h1 className="text-lg font-black text-slate-900 dark:text-white leading-none hidden sm:block">Full Quran Practice</h1>
          </div>
        </div>
        
        <form onSubmit={handleFullSearch} className="flex-1 w-full max-w-2xl relative group">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
           <input 
             type="text"
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             placeholder="Search Word in Arabic, Surah Name, or Ayah (e.g. 2:255)..."
             className="w-full pl-12 pr-32 py-3.5 bg-slate-100 dark:bg-white/5 border border-transparent focus:border-emerald-500/50 rounded-2xl text-sm font-bold text-slate-800 dark:text-white outline-none transition-all shadow-inner"
           />
           <button 
             disabled={isSearching || !searchQuery.trim()}
             className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all disabled:opacity-50 shadow-md"
           >
             {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
           </button>
        </form>

        <div className="hidden lg:flex items-center gap-2">
           <div className="px-3 py-1.5 bg-indigo-500/10 text-indigo-500 rounded-lg text-[9px] font-black uppercase tracking-widest border border-indigo-500/20">Riwayat Hafs</div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-40 scrollbar-hide">
        <div className="max-w-6xl mx-auto p-6 md:p-10 space-y-12">
           
           {/* Search Results Area */}
           {searchResults.length > 0 && (
             <section className="space-y-6 animate-in slide-in-from-top-4 duration-500">
                <div className="flex items-center justify-between px-2">
                   <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em]">Search Results</h3>
                   <button onClick={() => setSearchResults([])} className="text-[9px] font-bold text-slate-400 hover:text-rose-500 uppercase tracking-widest">Clear All</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {searchResults.map((res, i) => (
                     <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-emerald-100 dark:border-white/5 shadow-md hover:shadow-xl transition-all group">
                        <div className="flex justify-between items-start mb-4">
                           <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded">Surah {res.surah} • {res.ayah}</span>
                           <button 
                             onClick={() => startPractice(res)}
                             className="p-2 bg-emerald-600 text-white rounded-xl opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:scale-110"
                           >
                              <Mic className="w-4 h-4" />
                           </button>
                        </div>
                        <p className="text-2xl font-arabic font-bold text-right text-slate-800 dark:text-emerald-50 mb-4 leading-relaxed" dir="rtl">{res.arabic}</p>
                        <p className="text-xs text-slate-500 italic line-clamp-2">{res.translation}</p>
                     </div>
                   ))}
                </div>
             </section>
           )}

           {/* Quick Navigation Cards */}
           <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                 <div className="bg-emerald-600 rounded-[3.5rem] p-10 md:p-14 text-white relative overflow-hidden shadow-2xl group">
                    <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-125 transition-transform duration-700">
                       <BookOpen className="w-48 h-48" />
                    </div>
                    <div className="relative z-10 space-y-6">
                       <div className="flex items-center gap-3">
                          <div className="px-4 py-1.5 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-md">Featured Surah</div>
                          <Zap className="w-5 h-5 text-amber-300" />
                       </div>
                       <h2 className="text-4xl md:text-6xl font-arabic font-bold" dir="rtl">سُورَةُ المُلْكِ</h2>
                       <p className="text-lg font-medium text-emerald-100 max-w-lg leading-relaxed">
                          "Blessed is He in whose hand is dominion..." Practice the majestic flow of <span className="text-white font-bold">Surah Al-Mulk</span> with word-level phonetic feedback.
                       </p>
                       <div className="flex flex-wrap gap-4">
                          <button 
                            onClick={() => startPractice({ arabic: "تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ", surah: "Al-Mulk", ayah: 1 })}
                            className="px-8 py-4 bg-white text-emerald-700 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                          >
                             <Mic className="w-5 h-5" /> Start Practice
                          </button>
                          <button className="px-6 py-4 bg-emerald-700 text-white border border-white/20 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-800 transition-all flex items-center gap-3">
                             <List className="w-4 h-4" /> Full Surah
                          </button>
                       </div>
                    </div>
                 </div>

                 {/* Browser / Recent Mix */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-indigo-50 dark:border-white/5 shadow-xl space-y-6">
                       <div className="flex items-center gap-3">
                          <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl"><History className="w-5 h-5" /></div>
                          <h3 className="font-black text-slate-800 dark:text-white uppercase text-xs tracking-widest">Recent Sessions</h3>
                       </div>
                       <div className="space-y-3">
                          {recentSessions.length > 0 ? recentSessions.map((s, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 rounded-2xl hover:bg-white dark:hover:bg-white/10 transition-all cursor-pointer group">
                               <div className="text-left">
                                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400 block truncate w-32">{s.word}</span>
                                  <span className="text-[8px] text-slate-400 font-black uppercase">Attempted {new Date(s.date).toLocaleDateString()}</span>
                               </div>
                               <span className={`text-sm font-black ${s.score > 80 ? 'text-emerald-500' : 'text-amber-500'}`}>{s.score}%</span>
                            </div>
                          )) : (
                            <div className="py-10 text-center opacity-30 italic text-xs">No recent sessions</div>
                          )}
                       </div>
                    </div>

                    <div className="bg-slate-900 p-8 rounded-[2.5rem] border border-white/5 shadow-xl space-y-6 text-white overflow-hidden relative">
                       <div className="absolute top-[-10px] left-[-10px] opacity-10 rotate-12">
                          <Book className="w-32 h-32" />
                       </div>
                       <div className="flex items-center gap-3 relative z-10">
                          <div className="p-3 bg-white/10 text-white rounded-xl"><Filter className="w-5 h-5" /></div>
                          <h3 className="font-black uppercase text-xs tracking-widest">Jump to Surah</h3>
                       </div>
                       <div className="grid grid-cols-2 gap-3 relative z-10">
                          {SURAH_MINI_LIST.map(s => (
                            <button 
                              key={s.id}
                              // Updated to call correctly with null as event and s.name as query
                              onClick={() => handleFullSearch(null, s.name)}
                              className="px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-bold text-left transition-all"
                            >
                               {s.id}. {s.name}
                            </button>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>

              {/* Practice Stats Sidebar */}
              <aside className="space-y-6">
                 <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-indigo-50 dark:border-white/5 shadow-xl text-center space-y-6">
                    <div className="relative inline-flex items-center justify-center">
                       <svg className="w-24 h-24 rotate-[-90deg]">
                          <circle cx="48" cy="48" r="40" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-800" />
                          <circle cx="48" cy="48" r="40" fill="transparent" stroke="currentColor" strokeWidth="8" strokeDasharray={251} strokeDashoffset={251 - (251 * 68) / 100} strokeLinecap="round" className="text-emerald-500" />
                       </svg>
                       <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-xl font-black text-slate-900 dark:text-white">68%</span>
                          <span className="text-[8px] font-bold text-slate-400 uppercase">Mastery</span>
                       </div>
                    </div>
                    <div>
                       <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest mb-1">Tajweed Progress</h4>
                       <p className="text-[10px] text-slate-500 font-medium px-4 leading-relaxed">You are improving in <span className="text-emerald-500 font-bold">Qalqalah</span> rules. Keep practicing heavy letters.</p>
                    </div>
                 </div>

                 <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">High-Impact Targets</h3>
                 {[
                   { arabic: "الصِّرَاطَ", desc: "Heavy Letter 'Sad'", label: "Tafkheem" },
                   { arabic: "بِحِجَارَةٍ", desc: "Clear 'Ha' makhraj", label: "Makhraj" },
                   { arabic: "فَلَمَّا", desc: "Noon Ghunnah timing", label: "Ghunnah" }
                 ].map((t, i) => (
                    <button 
                      key={i}
                      onClick={() => startPractice(t)}
                      className="w-full bg-white dark:bg-slate-900 p-5 rounded-2xl border border-indigo-50 dark:border-white/5 shadow-sm hover:shadow-lg transition-all text-left flex items-center justify-between group active:scale-95"
                    >
                       <div>
                          <span className="text-[8px] font-black text-indigo-500 uppercase px-2 py-0.5 bg-indigo-50 dark:bg-indigo-500/10 rounded mb-2 block w-fit">{t.label}</span>
                          <h4 className="text-lg font-arabic font-bold text-slate-800 dark:text-white" dir="rtl">{t.arabic}</h4>
                          <p className="text-[9px] font-medium text-slate-400 mt-1">{t.desc}</p>
                       </div>
                       <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                    </button>
                 ))}
              </aside>
           </section>

           <TajweedRules language={language} />
        </div>
      </main>

      {practicingAyah && (
        <TajweedRecitationModal 
          isOpen={!!practicingAyah}
          onClose={() => setPracticingAyah(null)}
          targetAyah={practicingAyah}
        />
      )}
    </div>
  );
};

// Supporting List Icon component
const List = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
);

export default TajweedQuran;
