import React, { useState, useEffect, useRef, useCallback } from 'react';
import { NotebookFile } from '../types';
import { ArrowLeft, Save, Sparkles, Type, Palette, Trash2, Mic, X, ChevronRight } from 'lucide-react';
import CanvasBoard from './CanvasBoard';
import { summarizeContent } from '../services/geminiService';
import VoicePracticeModal from './VoicePracticeModal';

interface NotebookEditorProps {
  note: NotebookFile;
  onSave: (note: NotebookFile) => void;
  onBack: () => void;
  onDelete: (id: string) => void;
}

const NotebookEditor: React.FC<NotebookEditorProps> = ({ note, onSave, onBack, onDelete }) => {
  const [activeTab, setActiveTab] = useState<'text' | 'handwriting'>('text');
  const [content, setContent] = useState(note.content);
  const [name, setName] = useState(note.name);
  const [handwriting, setHandwriting] = useState(note.handwritingData);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [practiceTarget, setPracticeTarget] = useState<string | null>(null);

  const saveTimeoutRef = useRef<number | null>(null);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    if (saveTimeoutRef.current) window.clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = window.setTimeout(() => handleSave(), 1500);
  };

  const handleSave = async () => {
    setIsSaving(true);
    await onSave({ ...note, content, handwritingData: handwriting, name, updatedAt: Date.now() });
    setTimeout(() => setIsSaving(false), 500);
  };

  const handleSummarize = async () => {
    setIsSummarizing(true);
    const result = await summarizeContent(content);
    setSummary(result);
    setIsSummarizing(false);
  };

  return (
    <div className="h-full flex flex-col bg-[#fdfdfd] dark:bg-slate-950 transition-colors">
      <header className="px-6 py-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-white/10 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack} 
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all text-slate-500"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-lg font-black text-slate-900 dark:text-white bg-transparent border-none outline-none focus:ring-0 w-48 sm:w-80"
              placeholder="Untitled Document"
            />
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                {isSaving ? 'Cloud Syncing...' : 'Autosaved locally'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setPracticeTarget(content.substring(0, 100))}
            className="hidden md:flex items-center gap-2 px-4 py-2 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-500/20 transition-all"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Voice Lab</span>
          </button>
          <button 
            onClick={handleSummarize}
            disabled={isSummarizing || !content.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all disabled:opacity-50 shadow-lg shadow-emerald-500/20"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isSummarizing ? 'animate-spin' : ''}`} />
            <span>AI Summarize</span>
          </button>
          <div className="h-6 w-px bg-slate-200 dark:bg-white/10 mx-2" />
          <button onClick={() => onDelete(note.id)} className="p-2 text-slate-400 hover:text-rose-500 rounded-xl transition-colors">
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Tool Switcher */}
        <div className="w-16 border-r border-slate-200 dark:border-white/10 flex flex-col items-center py-6 gap-6 bg-slate-50/50 dark:bg-slate-900/50">
          <button 
            onClick={() => setActiveTab('text')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'text' ? 'bg-emerald-600 text-white shadow-xl' : 'text-slate-400 hover:bg-slate-200/50'}`}
            title="Type Notes"
          >
            <Type className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setActiveTab('handwriting')} 
            className={`p-3 rounded-2xl transition-all ${activeTab === 'handwriting' ? 'bg-emerald-600 text-white shadow-xl' : 'text-slate-400 hover:bg-slate-200/50'}`}
            title="Handwriting"
          >
            <Palette className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 flex flex-col relative overflow-hidden">
          {activeTab === 'text' ? (
            <div className="flex-1 flex flex-col overflow-hidden relative">
              {/* Paper Texture Overlay */}
              <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.02]" 
                style={{
                  backgroundImage: `linear-gradient(#000 1.5px, transparent 1.5px)`,
                  backgroundSize: '100% 2.8rem'
                }} 
              />
              
              {summary && (
                <div className="mx-8 mt-6 p-6 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-500/20 rounded-[2rem] animate-in slide-in-from-top-4 duration-500 z-10">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] flex items-center gap-2">
                      <Sparkles className="w-4 h-4" /> AI Generated Summary
                    </h4>
                    <button onClick={() => setSummary('')} className="text-slate-400 hover:text-rose-500"><X className="w-4 h-4" /></button>
                  </div>
                  <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{summary}</div>
                </div>
              )}
              
              <textarea
                value={content}
                onChange={handleContentChange}
                className="flex-1 w-full p-8 md:p-12 text-lg md:text-xl text-slate-800 dark:text-slate-200 bg-transparent border-none outline-none resize-none leading-[2.8rem] placeholder:text-slate-300 dark:placeholder:text-slate-700 font-medium z-10"
                placeholder="Start typing your scholarly notes here..."
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
            </div>
          ) : (
            <div className="flex-1 p-4 md:p-8 bg-slate-50/30 dark:bg-slate-900/30">
              <CanvasBoard 
                initialData={handwriting} 
                onSave={setHandwriting} 
                className="h-full border-none shadow-2xl rounded-[3rem] overflow-hidden" 
              />
            </div>
          )}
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

export default NotebookEditor;