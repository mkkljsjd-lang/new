import React, { useState, useEffect, useMemo, useRef } from 'react';
import { PdfFile } from '../types';
import { 
  ArrowLeft, Download, Sparkles, Trash2, 
  BookmarkPlus, Highlighter, PenTool, Eraser, Check, X, ChevronLeft, ChevronRight, Maximize2
} from 'lucide-react';
import { summarizeContent } from '../services/geminiService';

interface PdfReaderProps {
  pdf: PdfFile;
  onBack: () => void;
  onUpdate: (pdf: PdfFile) => void;
  onDelete: (id: string) => void;
  theme: 'light' | 'dark';
}

const PdfReader: React.FC<PdfReaderProps> = ({ pdf, onBack, onUpdate, onDelete, theme }) => {
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState('');
  const [isAnnotating, setIsAnnotating] = useState(false);
  const [activeTool, setActiveTool] = useState<'highlighter' | 'pen' | 'eraser'>('highlighter');
  const [currentPage, setCurrentPage] = useState(pdf.currentPage || 1);
  const [currentHash, setCurrentHash] = useState<string>(`#page=${pdf.currentPage || 1}`);
  
  const darkMode = theme === 'dark';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);

  const pdfBaseUrl = useMemo(() => {
    if (!pdf.blob || pdf.blob.size === 0) return '';
    return URL.createObjectURL(pdf.blob);
  }, [pdf.blob]);

  const pdfUrl = useMemo(() => {
    if (!pdfBaseUrl) return '';
    return `${pdfBaseUrl}${currentHash}&navpanes=0&toolbar=0&statusbar=0&messages=0&scrollbar=1`;
  }, [pdfBaseUrl, currentHash]);

  useEffect(() => {
    if (isAnnotating && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }, [isAnnotating]);

  const handleDraw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;
    
    if (activeTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 20;
    } else if (activeTool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgba(255, 235, 59, 0.4)'; ctx.lineWidth = 25;
    } else {
      ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = darkMode ? '#fb7185' : '#ef4444'; ctx.lineWidth = 2;
    }
    ctx.lineTo(x, y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y);
  };

  const navigateToPage = (pageNum: number) => {
    const validPage = Math.max(1, pageNum);
    setCurrentPage(validPage);
    setCurrentHash(`#page=${validPage}`);
    onUpdate({ ...pdf, currentPage: validPage, updatedAt: Date.now() });
  };

  return (
    <div className={`h-full flex flex-col transition-all duration-500 ${darkMode ? 'bg-slate-950' : 'bg-slate-100'}`}>
      <header className={`px-6 py-4 flex items-center justify-between z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-white/10`}>
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col max-w-[180px] md:max-w-md">
            <h2 className="text-sm font-black truncate uppercase tracking-tight text-slate-900 dark:text-white">{pdf.name}</h2>
            <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Interactive Reader</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
           <button onClick={() => setIsSummarizing(true)} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 hover:scale-105 transition-all">
             <Sparkles className="w-4 h-4" />
             <span className="hidden sm:inline">AI Analysis</span>
           </button>
           <button onClick={() => onDelete(pdf.id)} className="p-2 text-slate-400 hover:text-rose-500 transition-all">
             <Trash2 className="w-5 h-5" />
           </button>
        </div>
      </header>

      <div className="flex-1 relative overflow-hidden flex flex-col items-center justify-center">
        {/* PDF Embed Shell */}
        <embed 
          src={pdfUrl} 
          type="application/pdf"
          className={`w-full h-full border-none transition-all duration-700 ${darkMode ? 'invert hue-rotate-180 opacity-95 brightness-90 contrast-110' : ''}`} 
        />
        
        {/* Annotation Layer */}
        <canvas 
          ref={canvasRef} 
          onMouseDown={() => (isDrawing.current = true)} 
          onMouseUp={() => { isDrawing.current = false; canvasRef.current?.getContext('2d')?.beginPath(); }} 
          onMouseMove={handleDraw} 
          className={`absolute inset-0 z-20 w-full h-full touch-none ${isAnnotating ? 'cursor-crosshair' : 'pointer-events-none'}`} 
          style={{ mixBlendMode: darkMode ? 'lighten' : 'multiply' }} 
        />

        {/* Floating Bottom Navigation Island */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 p-2 bg-slate-900/90 dark:bg-slate-800/90 backdrop-blur-2xl border border-white/10 rounded-[2rem] shadow-2xl animate-in slide-in-from-bottom-8 duration-500">
           <div className="flex items-center gap-1 border-r border-white/10 pr-2">
              <button 
                onClick={() => navigateToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                className="p-3 text-white hover:bg-white/10 rounded-2xl disabled:opacity-30 transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="px-4 text-center">
                 <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest leading-none mb-1">Page</p>
                 <p className="text-sm font-black text-white leading-none">{currentPage}</p>
              </div>
              <button 
                onClick={() => navigateToPage(currentPage + 1)}
                className="p-3 text-white hover:bg-white/10 rounded-2xl transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
           </div>
           
           <div className="flex items-center gap-1 pl-1">
              <button 
                onClick={() => setIsAnnotating(!isAnnotating)}
                className={`p-3 rounded-2xl transition-all ${isAnnotating ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                <Highlighter className="w-5 h-5" />
              </button>
              <button className="p-3 text-slate-400 hover:text-white rounded-2xl transition-all">
                <BookmarkPlus className="w-5 h-5" />
              </button>
              <button className="p-3 text-slate-400 hover:text-white rounded-2xl transition-all">
                <Download className="w-5 h-5" />
              </button>
           </div>
        </div>

        {/* AI Insight Overlay */}
        {summary && (
          <div className="absolute top-6 right-6 w-80 max-h-[70%] bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200 dark:border-white/10 shadow-2xl rounded-[2.5rem] p-8 flex flex-col z-[60] animate-in slide-in-from-right-8 duration-500">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black text-[11px] text-emerald-600 uppercase tracking-[0.3em] flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> Deep Analysis
              </h3>
              <button onClick={() => setSummary('')} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed italic">
              {summary}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PdfReader;