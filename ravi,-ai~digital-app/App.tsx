
import React, { useState, useEffect } from 'react';
import { db, User } from './services/db';
import { LuminaFile, ViewMode, FileType, PdfFile, Language, NotebookFile } from './types';
import LanguageBadge from './components/LanguageBadge';
import { translations } from './translations';
import PdfReader from './components/PdfReader';
import AdminPage from './components/AdminPage';
import Hub from './components/Hub';
import ColeBackground from './components/ColeBackground';
import DigitalClock from './components/DigitalClock';
import CurrencyExchange from './components/CurrencyExchange';
import Calculator from './components/Calculator';
import Dictionary from './components/Dictionary';
import GrammarChecker from './components/GrammarChecker';
import Translator from './components/Translator';
import GlobalSearch from './components/GlobalSearch';
import VerbForms from './components/VerbForms';
import Phrases from './components/Phrases';
import VoicePracticeModal from './components/VoicePracticeModal';
import QuranExplorer from './components/QuranExplorer';
import TajweedQuran from './components/TajweedQuran';
import Library from './components/Library';
import NotebookEditor from './components/NotebookEditor';
import { Book, Settings, Loader2, LayoutGrid, Search, ArrowLeft, BookOpen, Sun, Moon, GraduationCap, FolderOpen, RefreshCcw, User as UserIcon } from 'lucide-react';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewMode>(ViewMode.HUB);
  const [currentUser, setCurrentUser] = useState<User | null>({
    username: 'local_user',
    password: '',
    name: 'Ravi Student',
    createdAt: Date.now()
  });
  const [files, setFiles] = useState<LuminaFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<LuminaFile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem('ravi_lang') as Language) || 'en');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('ravi_theme') as 'light' | 'dark') || 'light');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [practiceTarget, setPracticeTarget] = useState<string | null>(null);

  const t = translations[language];
  const isRtl = language === 'ur' || language === 'ar';

  useEffect(() => {
    localStorage.setItem('ravi_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ravi_lang', language);
  }, [language]);

  useEffect(() => {
    const initApp = async () => {
      try {
        const storedFiles = await db.getAllFiles();
        setFiles(storedFiles);
      } catch (error) {
        console.error("Initialization error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    initApp();
  }, []);

  const handleResetSession = () => {
    if (confirm("Reset application data and clear all local files?")) {
      (db as any).delete().then(() => window.location.reload());
    }
  };

  const handleUpdateFile = async (updatedFile: LuminaFile) => {
    await db.saveFile(updatedFile);
    setFiles(prev => prev.map(f => f.id === updatedFile.id ? updatedFile : f));
  };

  const handleDeleteFile = async (id: string) => {
    if (confirm("Delete this document?")) {
      await db.deleteFile(id);
      setFiles(prev => prev.filter(f => f.id !== id));
      if (selectedFile?.id === id) {
        setSelectedFile(null);
        setActiveView(ViewMode.HUB);
      }
    }
  };

  const handleAddFile = async (type: FileType) => {
    const id = crypto.randomUUID();
    const newFile: LuminaFile = type === 'note' ? {
      id,
      name: 'Untitled Note',
      type: 'note',
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: []
    } : {
      id,
      name: 'Untitled PDF',
      type: 'pdf',
      blob: new Blob(),
      size: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: [],
      bookmarks: [],
      currentPage: 1
    };
    await db.saveFile(newFile);
    setFiles(prev => [newFile, ...prev]);
    setSelectedFile(newFile);
    setActiveView(type === 'note' ? ViewMode.NOTE : ViewMode.PDF);
  };

  const handleUploadPdf = async (file: File) => {
    const id = crypto.randomUUID();
    const newFile: PdfFile = {
      id,
      name: file.name,
      type: 'pdf',
      blob: file,
      size: file.size,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: [],
      bookmarks: [],
      currentPage: 1
    };
    await db.saveFile(newFile);
    setFiles(prev => [newFile, ...prev]);
    setSelectedFile(newFile);
    setActiveView(ViewMode.PDF);
  };

  const renderActiveView = () => {
    if (isLoading) return <div className="flex-1 flex items-center justify-center"><Loader2 className="w-6 h-6 text-emerald-600 animate-spin" /></div>;

    const backToHub = () => {
      setActiveView(ViewMode.HUB);
      return null;
    };

    switch (activeView) {
      case ViewMode.HUB: return <Hub onNavigate={setActiveView} onAddFile={handleAddFile} language={language} onPractice={setPracticeTarget} />;
      case ViewMode.ADMIN: return <AdminPage files={files} onBack={backToHub} />;
      case ViewMode.LIBRARY: return <Library files={files} onFileSelect={(f) => { setSelectedFile(f); setActiveView(f.type === 'note' ? ViewMode.NOTE : ViewMode.PDF); }} onDeleteFile={handleDeleteFile} onUpdateFile={handleUpdateFile} onAddFile={handleAddFile} onUploadPdf={handleUploadPdf} language={language} />;
      case ViewMode.NOTE: return selectedFile?.type === 'note' ? <NotebookEditor note={selectedFile as NotebookFile} onSave={handleUpdateFile} onDelete={handleDeleteFile} onBack={() => setActiveView(ViewMode.LIBRARY)} /> : backToHub();
      case ViewMode.PDF: return selectedFile?.type === 'pdf' ? <PdfReader pdf={selectedFile as PdfFile} onUpdate={handleUpdateFile} onDelete={handleDeleteFile} onBack={() => setActiveView(ViewMode.LIBRARY)} theme={theme} /> : backToHub();
      case ViewMode.CURRENCY: return <CurrencyExchange language={language} onBack={backToHub} />;
      case ViewMode.CALCULATOR: return <Calculator language={language} onBack={backToHub} />;
      case ViewMode.DICTIONARY: return <Dictionary language={language} onBack={backToHub} />;
      case ViewMode.GRAMMAR: return <GrammarChecker language={language} onBack={backToHub} />;
      case ViewMode.TRANSLATOR: return <Translator language={language} onBack={backToHub} onNavigateToDictionary={(word) => { setActiveView(ViewMode.DICTIONARY); }} />;
      case ViewMode.VERBS: return <VerbForms language={language} onBack={backToHub} />;
      case ViewMode.PHRASES: return <Phrases language={language} onBack={backToHub} />;
      case ViewMode.QURAN: return <QuranExplorer language={language} onBack={backToHub} />;
      case ViewMode.TAJWEED: return <TajweedQuran language={language} onBack={backToHub} />;
      case ViewMode.SETTINGS: return (
        <div className="p-4 md:p-8 max-w-2xl mx-auto w-full flex-1 overflow-y-auto pb-40" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="flex items-center gap-4 mb-8">
            <button onClick={backToHub} className="p-2 bg-slate-950/10 dark:bg-white/5 rounded-2xl text-slate-500"><ArrowLeft className="w-5 h-5" /></button>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">{t.settings}</h1>
          </div>
          <div className="bg-slate-900/10 dark:bg-slate-900/60 backdrop-blur-3xl rounded-[2.5rem] border border-emerald-100/30 dark:border-white/10 p-8 space-y-10 shadow-xl">
            <section className="space-y-4">
              <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Workspace Profile</h3>
              <div className="flex items-center gap-4 p-4 bg-white/10 rounded-3xl border border-white/5">
                <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white">
                  <UserIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-black text-slate-900 dark:text-white">{currentUser?.name}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Local Mode Active</p>
                </div>
                <button onClick={handleResetSession} className="ml-auto p-3 text-rose-500 hover:bg-rose-500/10 rounded-2xl transition-all" title="Reset All Data">
                  <RefreshCcw className="w-5 h-5" />
                </button>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Visual Appearance</h3>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={() => setTheme('light')} className={`p-4 rounded-3xl border flex items-center justify-center gap-3 font-bold transition-all ${theme === 'light' ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl' : 'bg-white/40 text-slate-600 border-slate-300'}`}>
                   <span className="flex items-center gap-3"><Sun className="w-4 h-4" /> Light</span>
                </button>
                <button onClick={() => setTheme('dark')} className={`p-4 rounded-3xl border flex items-center justify-center gap-3 font-bold transition-all ${theme === 'dark' ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl' : 'bg-slate-800 text-slate-300 border-white/10'}`}>
                   <span className="flex items-center gap-3"><Moon className="w-4 h-4" /> Dark</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      );
      default: return backToHub();
    }
  };

  return (
    <div className={`flex flex-col lg:flex-row h-screen-safe overflow-hidden font-inter transition-colors duration-1000 ${theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-300 text-slate-900'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      <ColeBackground theme={theme} />
      
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-20 bg-slate-950/10 dark:bg-slate-900/30 backdrop-blur-2xl border-r border-slate-300/30 dark:border-white/5 flex-col items-center py-8 gap-8 z-50">
        <button onClick={() => setActiveView(ViewMode.HUB)} className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-xl hover:scale-110 active:scale-90 transition-all">
          <Book className="w-5 h-5" />
        </button>
        <nav className="flex flex-col gap-6 flex-1 py-4">
          <NavIcon IconComponent={LayoutGrid} view={ViewMode.HUB} activeView={activeView} onClick={setActiveView} />
          <NavIcon IconComponent={FolderOpen} view={ViewMode.LIBRARY} activeView={activeView} onClick={setActiveView} />
          <NavIcon IconComponent={GraduationCap} view={ViewMode.TAJWEED} activeView={activeView} onClick={setActiveView} />
        </nav>
        <button onClick={() => setActiveView(ViewMode.SETTINGS)} className={`p-2 rounded-xl transition-all ${activeView === ViewMode.SETTINGS ? 'text-emerald-500' : 'text-slate-500 hover:text-emerald-500'}`}>
          <Settings className="w-4 h-4" />
        </button>
      </aside>

      <div className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <header className="h-16 lg:h-18 bg-slate-950/5 dark:bg-slate-900/40 backdrop-blur-3xl border-b border-slate-300/30 dark:border-white/5 px-5 md:px-8 flex items-center justify-between z-40 shrink-0">
           <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg">
                <Book className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                 <h1 className="text-[8px] font-black text-emerald-600 dark:text-emerald-400 tracking-widest uppercase leading-none mb-0.5">RAVI</h1>
                 <h2 className="text-[10px] font-black text-slate-800 dark:text-white">Workspace</h2>
              </div>
           </div>
           <div className="flex items-center gap-2">
              <DigitalClock />
              <LanguageBadge currentLanguage={language} onLanguageChange={setLanguage} />
              <button 
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="p-2 bg-slate-950/10 dark:bg-slate-800 rounded-xl text-slate-500 transition-all hover:bg-emerald-500/20"
              >
                {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              </button>
              <button onClick={() => setIsSearchOpen(true)} className="p-2 bg-slate-950/10 dark:bg-slate-800 rounded-xl text-slate-500 transition-all hover:bg-emerald-500/20">
                <Search className="w-3.5 h-3.5" />
              </button>
           </div>
        </header>

        <main className="flex-1 overflow-hidden flex flex-col relative">{renderActiveView()}</main>

        {/* Mobile Navbar */}
        <nav className="lg:hidden fixed bottom-6 left-6 right-6 h-12 bg-slate-950/90 backdrop-blur-3xl border border-white/10 rounded-2xl px-4 flex items-center justify-around z-50 shadow-2xl mobile-nav">
          <BottomIcon IconComponent={LayoutGrid} label="HUB" view={ViewMode.HUB} activeView={activeView} onClick={setActiveView} />
          <BottomIcon IconComponent={FolderOpen} label="FILES" view={ViewMode.LIBRARY} activeView={activeView} onClick={setActiveView} />
          <BottomIcon IconComponent={BookOpen} label="READ" view={ViewMode.QURAN} activeView={activeView} onClick={setActiveView} />
          <BottomIcon IconComponent={GraduationCap} label="LAB" view={ViewMode.TAJWEED} activeView={activeView} onClick={setActiveView} />
        </nav>
      </div>

      {isSearchOpen && <GlobalSearch files={files} language={language} onClose={() => setIsSearchOpen(false)} onSelect={(f) => { setSelectedFile(f); setActiveView(f.type === 'note' ? ViewMode.NOTE : ViewMode.PDF); setIsSearchOpen(false); }} onAction={() => setIsSearchOpen(false)} />}
      <VoicePracticeModal isOpen={!!practiceTarget} onClose={() => setPracticeTarget(null)} targetText={practiceTarget || ''} />
    </div>
  );
};

const NavIcon = ({ IconComponent, view, activeView, onClick }: any) => (
  <button onClick={() => onClick(view)} className={`p-2.5 rounded-xl transition-all ${activeView === view ? 'bg-emerald-500/20 text-emerald-600' : 'text-slate-500 hover:text-emerald-500'}`}>
    <IconComponent className="w-4 h-4" strokeWidth={2.5} />
  </button>
);

const BottomIcon = ({ IconComponent, label, view, activeView, onClick }: any) => (
  <button 
    onClick={() => onClick(view)} 
    className={`flex flex-col items-center gap-0.5 transition-all ${activeView === view ? 'text-emerald-400' : 'text-slate-500'}`}
  >
    <IconComponent className={`w-3.5 h-3.5 transition-transform ${activeView === view ? 'scale-110' : ''}`} strokeWidth={2.5} />
    <span className="text-[5px] font-black tracking-widest uppercase opacity-60">{label}</span>
  </button>
);

export default App;
