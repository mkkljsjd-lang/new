
import React, { useState, useEffect, useRef } from 'react';
import { LuminaFile, FileType, PdfFile, Language } from '../types';
import { translations } from '../translations';
import { Search, Plus, FileText, File as FileIcon, Trash2, Edit3, Loader2, Download, X, Mic, FolderOpen, BookCopy, FileStack } from 'lucide-react';

interface LibraryProps {
  files: LuminaFile[];
  onFileSelect: (file: LuminaFile) => void;
  onDeleteFile: (id: string) => void;
  onUpdateFile: (file: LuminaFile) => void;
  onAddFile: (type: FileType) => void;
  onUploadPdf: (file: File) => void;
  language: Language;
}

const Library: React.FC<LibraryProps> = ({ 
  files, onFileSelect, onDeleteFile, onUpdateFile, onAddFile, onUploadPdf, language
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'pdf' | 'note'>('all');
  const [isUploading, setIsUploading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const t = translations[language];

  const filteredFiles = files.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (activeCategory === 'all') return matchesSearch;
    return matchesSearch && f.type === activeCategory;
  }).sort((a, b) => b.updatedAt - a.updatedAt);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.onresult = (event: any) => { setSearchTerm(event.results[0][0].transcript); setIsListening(false); };
      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const toggleVoiceSearch = () => {
    if (isListening) recognitionRef.current?.stop();
    else recognitionRef.current?.start();
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setIsUploading(true);
      await onUploadPdf(file);
      setIsUploading(false);
    }
  };

  const handleDownload = (e: React.MouseEvent, file: PdfFile) => {
    e.stopPropagation();
    if (!file.blob || file.blob.size === 0) return;
    const url = URL.createObjectURL(file.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name.endsWith('.pdf') ? file.name : `${file.name}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden">
      {/* Category Sidebar - Desktop Folders */}
      <aside className="hidden lg:flex w-64 bg-slate-950/10 dark:bg-slate-900/40 backdrop-blur-3xl border-r border-slate-300/30 dark:border-white/5 flex-col p-6 space-y-8">
        <div>
          <h2 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em] mb-6">Storage Folders</h2>
          <nav className="space-y-2">
            <CategoryItem 
              icon={FolderOpen} 
              label="All Documents" 
              active={activeCategory === 'all'} 
              count={files.length}
              onClick={() => setActiveCategory('all')} 
            />
            <CategoryItem 
              icon={BookCopy} 
              label="PDF Books" 
              active={activeCategory === 'pdf'} 
              count={files.filter(f => f.type === 'pdf').length}
              onClick={() => setActiveCategory('pdf')} 
            />
            <CategoryItem 
              icon={FileStack} 
              label="Digital Notes" 
              active={activeCategory === 'note'} 
              count={files.filter(f => f.type === 'note').length}
              onClick={() => setActiveCategory('note')} 
            />
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-300/30 dark:border-white/5">
           <div className="bg-emerald-600/10 rounded-2xl p-4 border border-emerald-500/20">
              <p className="text-[9px] font-black uppercase text-emerald-600 dark:text-emerald-400 mb-2">Cloud Status</p>
              <div className="flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Locally Indexed</span>
              </div>
           </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Compact Search Header */}
        <div className="px-5 py-3.5 bg-slate-950/5 dark:bg-slate-900/40 backdrop-blur-3xl border-b border-slate-300/30 dark:border-white/10 flex items-center justify-between gap-4">
          <div className="relative w-full max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input 
              type="text" 
              placeholder={isListening ? "Listening..." : "Filter workspace..."}
              className="w-full pl-9 pr-10 py-2 bg-slate-950/10 dark:bg-slate-800/40 border border-slate-200 dark:border-white/5 rounded-xl text-[11px] font-bold outline-none focus:ring-4 focus:ring-emerald-500/10 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button onClick={toggleVoiceSearch} className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg ${isListening ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}>
              <Mic className="w-3 h-3" />
            </button>
          </div>
          
          <div className="flex items-center gap-3">
             <label className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-emerald-700 transition-all shadow-lg active:scale-95">
                {isUploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                <span className="hidden sm:inline">Import PDF</span>
                <input type="file" accept=".pdf" className="hidden" onChange={handlePdfUpload} />
             </label>
             <button 
               onClick={() => onAddFile('note')}
               className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-950 dark:bg-white text-white dark:text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all"
             >
                <Edit3 className="w-3 h-3" />
                New Note
             </button>
          </div>
        </div>

        {/* Content Grid */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-32 scrollbar-hide">
          {filteredFiles.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500/50">
              <div className="p-12 bg-slate-200/20 dark:bg-white/5 rounded-[4rem] border border-dashed border-slate-300 dark:border-white/10 flex flex-col items-center gap-6">
                 <div className="w-20 h-20 bg-slate-900/5 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center text-slate-300 dark:text-slate-600">
                   <FolderOpen className="w-10 h-10" />
                 </div>
                 <div className="text-center">
                   <p className="text-sm font-black uppercase tracking-widest text-slate-800 dark:text-slate-200">No Documents Found</p>
                   <p className="text-[10px] font-bold text-slate-500 mt-2">Start by importing a PDF or creating a note.</p>
                 </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
              {filteredFiles.map((file) => (
                <div 
                  key={file.id}
                  className="group relative bg-slate-950/5 dark:bg-slate-900/60 backdrop-blur-2xl border border-slate-300/30 dark:border-white/5 rounded-[2.5rem] p-5 hover:bg-white/40 dark:hover:bg-slate-900 hover:shadow-2xl transition-all cursor-pointer flex flex-col gap-4"
                  onClick={() => onFileSelect(file)}
                >
                  <div className="flex items-start justify-between">
                    <div className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center text-white shadow-lg ${file.type === 'note' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                      {file.type === 'note' ? <FileText className="w-6 h-6" /> : <FileIcon className="w-6 h-6" />}
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {file.type === 'pdf' && (
                        <button onClick={(e) => handleDownload(e, file as PdfFile)} className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-500/10 rounded-lg">
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={(e) => { e.stopPropagation(); onDeleteFile(file.id); }} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-black text-slate-800 dark:text-white truncate text-sm mb-1">{file.name}</h3>
                    <div className="flex items-center gap-2 text-[9px] text-slate-500 font-black uppercase tracking-widest">
                      <span className={file.type === 'note' ? 'text-emerald-600' : 'text-rose-500'}>{file.type}</span>
                      <span className="opacity-30">•</span>
                      <span>{new Date(file.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {file.type === 'pdf' && (file as PdfFile).currentPage > 1 && (
                    <div className="mt-2 h-1 w-full bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                       <div className="h-full bg-rose-500/40" style={{ width: '30%' }} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Floating Action Buttons for Mobile */}
      <div className="lg:hidden fixed bottom-24 right-6 flex flex-col gap-3">
         <label className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-transform cursor-pointer">
            <Plus className="w-6 h-6" />
            <input type="file" accept=".pdf" className="hidden" onChange={handlePdfUpload} />
         </label>
      </div>
    </div>
  );
};

const CategoryItem = ({ icon: Icon, label, active, count, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all group ${active ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' : 'text-slate-500 dark:text-slate-400 hover:bg-white/5'}`}
  >
    <div className="flex items-center gap-3">
       <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${active ? 'text-white' : 'text-emerald-500'}`} strokeWidth={2.5} />
       <span className="text-[11px] font-black uppercase tracking-tight">{label}</span>
    </div>
    <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg ${active ? 'bg-white/20' : 'bg-slate-200 dark:bg-white/5'}`}>{count}</span>
  </button>
);

export default Library;
