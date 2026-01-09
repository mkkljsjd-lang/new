
import React, { useState, useEffect } from 'react';
import { ViewMode, Language, FileType } from '../types';
import { translations } from '../translations';
import { BookType, Languages, FileStack, MessageSquare, Mic, Calculator, Banknote, Sparkles, BookOpen, LayoutGrid, ChevronRight, GraduationCap, User, FolderOpen, PenTool } from 'lucide-react';

interface HubProps {
  onNavigate: (view: ViewMode) => void;
  onAddFile: (type: FileType) => void;
  language: Language;
  onPractice: (word: string) => void;
}

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1454165833767-0274b0426abd?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1502945015378-0e284ca1a5be?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1516542076529-1ea3854896f2?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=2070&auto=format&fit=crop'
];

const Hub: React.FC<HubProps> = ({ onNavigate, onAddFile, language, onPractice }) => {
  const [customWord, setCustomWord] = React.useState('');
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const t = translations[language];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImgIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 3000); // Rotates every 3 seconds
    return () => clearInterval(timer);
  }, []);

  const folders = [
    {
      title: "Workspace",
      icon: <FileStack className="w-3.5 h-3.5" />,
      items: [
        { id: ViewMode.LIBRARY, title: 'Library', icon: <FolderOpen />, color: 'text-indigo-400', bg: 'bg-indigo-500/20' },
        { id: ViewMode.NOTE, title: 'Quick Note', icon: <PenTool />, color: 'text-amber-400', bg: 'bg-amber-500/20', action: () => onAddFile('note') },
      ]
    },
    {
      title: "AI Tools",
      icon: <LayoutGrid className="w-3.5 h-3.5" />,
      items: [
        { id: ViewMode.DICTIONARY, title: 'Dictionary', icon: <BookType />, color: 'text-violet-400', bg: 'bg-violet-500/20' },
        { id: ViewMode.TRANSLATOR, title: 'Translator', icon: <Languages />, color: 'text-sky-400', bg: 'bg-sky-400/20' },
        { id: ViewMode.CALCULATOR, title: 'Calculator', icon: <Calculator />, color: 'text-cyan-400', bg: 'bg-cyan-500/20' },
        { id: ViewMode.CURRENCY, title: 'Exchange', icon: <Banknote />, color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
      ]
    },
    {
      title: "Holy Lab",
      icon: <GraduationCap className="w-3.5 h-3.5" />,
      items: [
        { id: ViewMode.QURAN, title: 'Quran', icon: <BookOpen />, color: 'text-emerald-500', bg: 'bg-emerald-600/20' },
        { id: ViewMode.TAJWEED, title: 'Tajweed', icon: <Sparkles />, color: 'text-rose-400', bg: 'bg-rose-500/20' },
        { id: ViewMode.VERBS, title: 'Verbs', icon: <FileStack />, color: 'text-indigo-400', bg: 'bg-indigo-500/20' },
        { id: ViewMode.PHRASES, title: 'Phrases', icon: <MessageSquare />, color: 'text-teal-400', bg: 'bg-teal-500/20' },
      ]
    }
  ];

  return (
    <div className="flex-1 p-4 md:p-8 overflow-y-auto pb-40 lg:pb-10">
      <div className="max-w-4xl mx-auto space-y-10 animate-fade-in-up">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
          <div className="space-y-1">
            <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
              Ravi <span className="text-emerald-600">Studio</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-[0.4em] opacity-80">
               AI Digital Lab • v1.0.5
            </p>
          </div>
          
          <div className="bg-slate-950/10 dark:bg-slate-900/40 backdrop-blur-2xl border border-slate-200/50 dark:border-white/10 rounded-2xl p-2 flex items-center gap-3">
             <input 
               type="text" 
               value={customWord}
               onChange={(e) => setCustomWord(e.target.value)}
               placeholder="Pronunciation test..."
               className="bg-transparent border-none outline-none text-slate-700 dark:text-white font-bold text-xs w-32 placeholder:text-slate-500 pl-3"
             />
             <button 
               disabled={!customWord.trim()}
               onClick={() => onPractice(customWord)}
               className="p-1.5 bg-emerald-600 text-white rounded-xl shadow-lg active:scale-90 transition-all disabled:opacity-30"
             >
               <Mic className="w-3.5 h-3.5" />
             </button>
          </div>
        </div>

        {/* Dynamic Personalized Photo Hero Banner with Cinematic Slideshow */}
        <div className="relative w-full h-48 md:h-72 rounded-[3rem] overflow-hidden shadow-2xl border border-slate-200 dark:border-white/10 group">
          {/* Slideshow Background */}
          {HERO_IMAGES.map((img, idx) => (
            <div 
              key={idx}
              className={`absolute inset-0 bg-cover bg-center transition-all duration-[2000ms] ease-in-out ${idx === currentImgIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}`}
              style={{ 
                backgroundImage: `url('${img}')`,
                filter: 'brightness(0.6) contrast(1.1)'
              }}
            />
          ))}
          
          {/* Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
          <div className="absolute inset-0 bg-emerald-900/10 mix-blend-overlay" />
          
          {/* Personalized Name Branding */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-10">
             <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 mb-4 animate-pulse">
                <User className="w-5 h-5 text-white" />
             </div>
             <h2 className="font-amiri text-6xl md:text-8xl text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.8)] select-none transition-all duration-700" dir="rtl">
                ربيع العالم
             </h2>
             <div className="mt-6 flex items-center gap-3">
                <div className="h-px w-10 bg-emerald-400 opacity-50" />
                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.5em] drop-shadow-lg">Verified Creator</span>
                <div className="h-px w-10 bg-emerald-400 opacity-50" />
             </div>
          </div>

          {/* Carousel Indicators */}
          <div className="absolute bottom-6 right-8 flex gap-1.5 z-20">
             {HERO_IMAGES.map((_, idx) => (
               <div key={idx} className={`h-1 rounded-full transition-all duration-500 ${idx === currentImgIndex ? 'w-6 bg-emerald-500' : 'w-2 bg-white/20'}`} />
             ))}
          </div>

          {/* Floating UI Elements */}
          <div className="absolute bottom-6 left-8 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl z-20">
             <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
             <span className="text-[9px] font-black text-white uppercase tracking-widest text-shadow">Workspace Active</span>
          </div>
        </div>

        {/* Folders Grid */}
        <div className="grid grid-cols-1 gap-12">
          {folders.map((folder, fIdx) => (
            <div key={fIdx} className="space-y-5">
              <div className="flex items-center gap-2.5 px-3">
                <div className="p-1.5 bg-emerald-950/20 dark:bg-emerald-500/20 rounded-lg text-emerald-700 dark:text-emerald-400">
                  {folder.icon}
                </div>
                <h2 className="text-[10px] font-black text-slate-600 dark:text-slate-500 uppercase tracking-[0.5em]">{folder.title}</h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {folder.items.map((item: any) => (
                  <button
                    key={item.id}
                    onClick={() => item.action ? item.action() : onNavigate(item.id)}
                    className="group flex flex-col items-center justify-center p-6 bg-slate-900/5 dark:bg-slate-900/60 backdrop-blur-2xl border border-slate-300/30 dark:border-white/5 rounded-[2.5rem] hover:bg-white/30 dark:hover:bg-slate-900 hover:shadow-2xl hover:-translate-y-1 transition-all active:scale-95 text-center relative overflow-hidden"
                  >
                    <div className={`w-10 h-10 rounded-2xl ${item.bg} flex items-center justify-center ${item.color} mb-3 group-hover:scale-110 transition-transform`}>
                      {React.cloneElement(item.icon as any, { className: 'w-5 h-5', strokeWidth: 2.5 })}
                    </div>
                    <span className="text-[9px] font-black text-slate-900 dark:text-slate-300 uppercase tracking-widest">{item.title}</span>
                    <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ChevronRight className="w-3 h-3 text-slate-400" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Hub;
