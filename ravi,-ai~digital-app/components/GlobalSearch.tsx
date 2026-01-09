
import React, { useState, useEffect, useRef } from 'react';
import { LuminaFile, Language } from '../types';
import { translations } from '../translations';
import { Search, X, Mic, BookType, Languages, Sparkles, FileText, File as FileIcon } from 'lucide-react';

interface GlobalSearchProps {
  files: LuminaFile[];
  onSelect: (file: LuminaFile) => void;
  onClose: () => void;
  onAction: (type: 'practice' | 'dictionary' | 'translator', query: string) => void;
  language: Language;
}

const GlobalSearch: React.FC<GlobalSearchProps> = ({ files, onSelect, onClose, onAction, language }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const t = translations[language];

  useEffect(() => {
    inputRef.current?.focus();
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(query.toLowerCase()) ||
    (f.type === 'note' && (f as any).content?.toLowerCase().includes(query.toLowerCase()))
  ).slice(0, 5);

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-6">
      <div 
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xl animate-in fade-in duration-300" 
        onClick={onClose} 
      />
      
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-indigo-100 dark:border-white/10 overflow-hidden relative z-10 animate-in zoom-in-95 slide-in-from-top-4 duration-300">
        <div className="p-6 border-b border-indigo-50 dark:border-white/5 bg-indigo-50/30 dark:bg-slate-800/30 flex items-center gap-4">
          <Search className="w-7 h-7 text-indigo-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documents or type a word..."
            className="flex-1 bg-transparent border-none outline-none text-2xl font-black text-slate-800 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600"
          />
          <button 
            onClick={onClose}
            className="p-3 bg-white dark:bg-slate-800 rounded-2xl text-slate-400 hover:text-rose-500 transition-all shadow-sm border border-slate-100 dark:border-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2 scrollbar-hide">
          {/* Quick Actions Section */}
          {query.trim().length > 0 && (
            <div className="p-2 space-y-2 mb-4">
               <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4 mb-2">Linguistic Actions</h5>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <button onClick={() => onAction('practice', query)} className="flex items-center gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 hover:bg-rose-100 transition-all group">
                     <div className="p-2 bg-rose-500 text-white rounded-xl shadow-lg group-hover:scale-110 transition-transform"><Mic className="w-4 h-4" /></div>
                     <span className="text-xs font-black text-rose-600 dark:text-rose-400 uppercase tracking-tight">Practice Voice</span>
                  </button>
                  <button onClick={() => onAction('dictionary', query)} className="flex items-center gap-3 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 hover:bg-indigo-100 transition-all group">
                     <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg group-hover:scale-110 transition-transform"><BookType className="w-4 h-4" /></div>
                     <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-tight">AI Dictionary</span>
                  </button>
                  <button onClick={() => onAction('translator', query)} className="flex items-center gap-3 p-4 rounded-2xl bg-sky-50 dark:bg-sky-500/10 border border-sky-100 dark:border-sky-500/20 hover:bg-sky-100 transition-all group">
                     <div className="p-2 bg-sky-500 text-white rounded-xl shadow-lg group-hover:scale-110 transition-transform"><Languages className="w-4 h-4" /></div>
                     <span className="text-xs font-black text-sky-600 dark:text-sky-400 uppercase tracking-tight">Translate</span>
                  </button>
               </div>
            </div>
          )}

          {/* Document Results */}
          {filteredFiles.length > 0 && (
            <div className="p-2 space-y-2">
               <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4 mb-2">Workspace Documents</h5>
               {filteredFiles.map(f => (
                  <button
                    key={f.id}
                    onClick={() => onSelect(f)}
                    className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-2xl transition-all group"
                  >
                    <div className="flex items-center gap-3">
                       <div className={`p-2 rounded-xl text-white ${f.type === 'note' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                          {f.type === 'note' ? <FileText className="w-4 h-4" /> : <FileIcon className="w-4 h-4" />}
                       </div>
                       <div className="text-left">
                          <p className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-[200px]">{f.name}</p>
                          <p className="text-[9px] font-black uppercase text-slate-400">{new Date(f.updatedAt).toLocaleDateString()}</p>
                       </div>
                    </div>
                    <Sparkles className="w-4 h-4 text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
               ))}
            </div>
          )}

          {query && filteredFiles.length === 0 && (
            <div className="py-12 flex flex-col items-center text-center opacity-50">
               <Sparkles className="w-10 h-10 text-indigo-300 mb-4" />
               <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Use Linguistics Actions for "{query}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GlobalSearch;
