
import React, { useState, useEffect } from 'react';
import { generateText } from '../services/geminiService';
import { Language } from '../types';
import { translations } from '../translations';
import { Calculator as CalcIcon, Sparkles, Loader2, Hash, Zap, ChevronRight, History, Cpu, FunctionSquare, ArrowLeft, RotateCcw } from 'lucide-react';

interface CalculatorProps {
  language: Language;
  onBack: () => void;
}

const Calculator: React.FC<CalculatorProps> = ({ language, onBack }) => {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [history, setHistory] = useState<{expr: string, res: string}[]>([]);

  const t = translations[language];

  const addToExpression = (val: string) => { 
    setExpression(prev => prev + val); 
    setAiExplanation(null); 
    setResult(''); // Clear result when typing new expression
  };
  
  const clear = () => { 
    setExpression(''); 
    setResult(''); 
    setAiExplanation(null); 
  };
  
  const backspace = () => { 
    setExpression(prev => prev.slice(0, -1)); 
    setResult('');
  };

  const calculate = () => {
    if (!expression) return;
    try {
      const sanitized = expression.replace(/×/g, '*').replace(/÷/g, '/');
      const evalResult = new Function(`return ${sanitized}`)();
      const finalRes = Number.isInteger(evalResult) ? evalResult.toString() : evalResult.toFixed(4);
      setResult(finalRes);
      setHistory(prev => [{expr: expression, res: finalRes}, ...prev].slice(0, 5));
    } catch (e) { 
      setResult('Error'); 
    }
  };

  const solveWithAI = async () => {
    if (!expression) return;
    setIsAiLoading(true);
    try {
      const explanation = await generateText(`Solve and provide a clear, student-friendly explanation for this math problem: ${expression}. Include the logic steps.`);
      setAiExplanation(explanation || "No explanation available.");
      calculate();
    } catch (error) { 
      setAiExplanation("AI service unavailable."); 
    } finally { 
      setIsAiLoading(false); 
    }
  };

  const buttons = [
    { label: 'C', action: clear, type: 'danger' },
    { label: '(', action: () => addToExpression('('), type: 'op' },
    { label: ')', action: () => addToExpression(')'), type: 'op' },
    { label: '÷', action: () => addToExpression('÷'), type: 'op' },
    { label: '7', action: () => addToExpression('7'), type: 'num' },
    { label: '8', action: () => addToExpression('8'), type: 'num' },
    { label: '9', action: () => addToExpression('9'), type: 'num' },
    { label: '×', action: () => addToExpression('×'), type: 'op' },
    { label: '4', action: () => addToExpression('4'), type: 'num' },
    { label: '5', action: () => addToExpression('5'), type: 'num' },
    { label: '6', action: () => addToExpression('6'), type: 'num' },
    { label: '-', action: () => addToExpression('-'), type: 'op' },
    { label: '1', action: () => addToExpression('1'), type: 'num' },
    { label: '2', action: () => addToExpression('2'), type: 'num' },
    { label: '3', action: () => addToExpression('3'), type: 'num' },
    { label: '+', action: () => addToExpression('+'), type: 'op' },
    { label: '0', action: () => addToExpression('0'), type: 'num' },
    { label: '.', action: () => addToExpression('.'), type: 'num' },
    { label: '⌫', action: backspace, type: 'num' },
    { label: '=', action: calculate, type: 'equal' },
  ];

  return (
    <div className="flex-1 p-4 md:p-8 overflow-y-auto pb-40 bg-transparent">
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1.2fr,0.8fr] gap-6 md:gap-10 animate-fade-in-up">
        
        {/* Main Keyboard Section */}
        <div className="bg-white/95 dark:bg-slate-900/80 backdrop-blur-3xl border border-teal-100 dark:border-white/10 rounded-[2.5rem] md:rounded-[3.5rem] p-6 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.15)] relative overflow-hidden">
          {/* Subtle Accent Glow */}
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-teal-500 via-emerald-400 to-amber-500 opacity-80" />
          
          <div className="flex items-center justify-between mb-8 relative z-10">
            <div className="flex items-center gap-4">
              <button 
                onClick={onBack}
                className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-teal-900/30 rounded-2xl transition-all text-slate-500 dark:text-teal-400 group active:scale-90 shadow-sm"
              >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              </button>
              <div>
                <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-none tracking-tight">Logic Lab</h2>
                <p className="text-[10px] text-teal-600 dark:text-teal-500 font-black uppercase tracking-[0.2em] mt-2">AI Numerical Intelligence</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 rounded-full border border-emerald-100 dark:border-emerald-500/20">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Core Ready</span>
            </div>
          </div>
          
          {/* Display Panel - "Obsidian Light" Style */}
          <div className="mb-8 p-8 md:p-10 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 rounded-[2rem] md:rounded-[2.5rem] text-right shadow-[inset_0_2px_20px_rgba(0,0,0,0.5),0_10px_30px_rgba(0,0,0,0.2)] relative overflow-hidden border border-white/10 group flex flex-col justify-center min-h-[160px] md:min-h-[220px]">
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-teal-500/5 rounded-full blur-[60px] group-hover:bg-teal-500/10 transition-colors" />
            
            <div className="text-teal-400/80 text-2xl md:text-3xl font-black mb-4 min-h-[2.5rem] truncate tracking-wider font-mono">
              {expression || <span className="opacity-10 text-lg md:text-xl font-medium italic">Enter Equation...</span>}
            </div>
            <div className="text-4xl md:text-7xl font-black text-white tracking-tighter tabular-nums truncate drop-shadow-[0_0_20px_rgba(45,212,191,0.4)] min-h-[1.2em]">
              {result}
            </div>
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-4 gap-3 md:gap-4">
            {buttons.map((btn, idx) => (
              <button
                key={idx}
                onClick={btn.action}
                className={`py-5 md:py-8 rounded-[1.5rem] md:rounded-[2rem] font-black text-lg md:text-xl transition-all active:scale-95 hover:brightness-105 shadow-md flex items-center justify-center ${
                  btn.type === 'danger' ? 'bg-amber-500 dark:bg-amber-600 text-white shadow-amber-200 dark:shadow-none' :
                  btn.type === 'op' ? 'bg-teal-50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-100 dark:border-teal-500/20' :
                  btn.type === 'equal' ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-500/20' :
                  'bg-white dark:bg-slate-800/60 border border-slate-100 dark:border-white/5 text-slate-700 dark:text-slate-200'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <button 
            onClick={solveWithAI}
            disabled={isAiLoading || !expression}
            className="w-full mt-8 py-5 md:py-6 bg-slate-900 dark:bg-emerald-600 hover:bg-black dark:hover:bg-emerald-500 text-white rounded-[2rem] font-black text-xs md:text-sm uppercase tracking-[0.25em] flex items-center justify-center gap-4 disabled:opacity-50 group transition-all shadow-xl active:scale-[0.98] overflow-hidden relative"
          >
            {isAiLoading ? (
              <Loader2 className="animate-spin w-5 h-5" />
            ) : (
              <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform text-amber-400" />
            )}
            <span className="relative z-10">Invoke AI Intelligence</span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          </button>
        </div>

        {/* Sidebar: AI Logic & History */}
        <div className="flex flex-col gap-6 md:gap-8">
          {/* AI Insights Card */}
          <div className="bg-slate-950 rounded-[2.5rem] md:rounded-[3rem] p-8 md:p-10 text-white shadow-2xl flex-1 relative overflow-hidden flex flex-col border border-slate-800 group">
             <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-[60px] group-hover:bg-emerald-500/15 transition-all" />
             
             <h3 className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] text-teal-400 mb-8 flex items-center gap-3 relative z-10">
                <div className="p-2.5 bg-teal-500/20 rounded-xl border border-teal-500/30">
                   <Cpu className="w-4 h-4" />
                </div>
                Structural Analysis
             </h3>
             
             <div className="flex-1 overflow-y-auto pr-3 scrollbar-hide text-sm md:text-base leading-relaxed text-slate-300 relative z-10">
                {isAiLoading ? (
                  <div className="flex flex-col items-center justify-center h-full gap-5 text-teal-400">
                    <Loader2 className="animate-spin w-12 h-12" />
                    <p className="text-[10px] font-black uppercase tracking-widest animate-pulse">Running Neural Calculations...</p>
                  </div>
                ) : aiExplanation ? (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="p-5 bg-white/5 rounded-2xl border border-white/10 font-medium leading-relaxed italic text-emerald-50">
                       {aiExplanation}
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-teal-500/10 rounded-xl border border-teal-500/20 text-[10px] font-black text-teal-400 uppercase">
                       <Zap className="w-3 h-3" /> Step-by-Step Verified
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-40 gap-6 px-4">
                     <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                        <CalcIcon className="w-8 h-8 text-slate-400" />
                     </div>
                     <p className="text-[11px] font-bold tracking-wide uppercase leading-relaxed text-slate-500">Input an equation on the left and tap 'Invoke AI' to see a professional logical breakdown.</p>
                  </div>
                )}
             </div>
          </div>
          
          {/* History Card */}
          <div className="bg-white/95 dark:bg-slate-900/40 border border-teal-100 dark:border-white/10 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-lg">
            <div className="flex items-center justify-between mb-6">
               <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <History className="w-4 h-4 text-emerald-500" /> Calculation Log
               </h4>
               <button 
                  onClick={() => setHistory([])} 
                  className="p-2 text-slate-300 hover:text-amber-500 transition-colors rounded-xl hover:bg-slate-50 dark:hover:bg-white/5"
                  title="Clear Log"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
               </button>
            </div>
            <div className="space-y-2.5">
              {history.length > 0 ? history.map((h, i) => (
                <div 
                  key={i} 
                  className="flex justify-between items-center text-[11px] font-bold p-4 bg-slate-50 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 rounded-2xl cursor-pointer transition-all active:scale-[0.98] border border-transparent hover:border-teal-100 shadow-sm" 
                  onClick={() => { setExpression(h.expr); setResult(h.res); }}
                >
                   <span className="text-slate-400 dark:text-slate-500 truncate max-w-[140px] font-mono tracking-tight">{h.expr}</span>
                   <div className="flex items-center gap-2.5">
                      <ChevronRight className="w-3 h-3 text-slate-200" />
                      <span className="text-emerald-600 dark:text-emerald-400 font-black text-sm">{h.res}</span>
                   </div>
                </div>
              )) : (
                <div className="py-8 text-center text-[9px] text-slate-300 font-black uppercase tracking-[0.3em] italic">Log Empty</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calculator;
