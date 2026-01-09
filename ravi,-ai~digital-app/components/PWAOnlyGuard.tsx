
import React from 'react';
import { Smartphone, Download, Share, PlusSquare, ArrowUp, Layout, CheckCircle } from 'lucide-react';

interface PWAOnlyGuardProps {
  onBypass: () => void;
}

const PWAOnlyGuard: React.FC<PWAOnlyGuardProps> = ({ onBypass }) => {
  const isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950 flex flex-col items-center justify-center p-6 text-center overflow-y-auto">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600 rounded-full blur-[120px]" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-600 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-md w-full relative z-10 space-y-10 py-12">
        <div className="space-y-4">
          <div className="w-24 h-24 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-indigo-500/40 animate-in zoom-in-50 duration-500">
            <Smartphone className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter">Use as Native App</h1>
          <p className="text-slate-400 font-medium">
            Ravi Digital is designed for full-screen immersion. Install it on your home screen to remove browser bars and use it like a real app.
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 space-y-8 backdrop-blur-xl">
           <h3 className="text-xs font-black uppercase tracking-[0.3em] text-indigo-400">Installation Steps</h3>
           
           {isiOS ? (
             <div className="space-y-6 text-left">
                <div className="flex items-start gap-4">
                   <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
                      <Share className="w-5 h-5 text-white" />
                   </div>
                   <div>
                      <p className="text-sm font-bold text-white">Tap the Share icon</p>
                      <p className="text-xs text-slate-500">Found in the bottom browser bar</p>
                   </div>
                </div>
                <div className="flex items-start gap-4">
                   <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
                      <PlusSquare className="w-5 h-5 text-white" />
                   </div>
                   <div>
                      <p className="text-sm font-bold text-white">Select "Add to Home Screen"</p>
                      <p className="text-xs text-slate-500">Scroll down the menu to find it</p>
                   </div>
                </div>
                <div className="flex items-start gap-4">
                   <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                      <CheckCircle className="w-5 h-5 text-white" />
                   </div>
                   <div>
                      <p className="text-sm font-bold text-white">Open from Home Screen</p>
                      <p className="text-xs text-slate-500">The browser bars will disappear automatically</p>
                   </div>
                </div>
             </div>
           ) : (
             <div className="space-y-6 text-left">
                <div className="flex items-start gap-4">
                   <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
                      <Layout className="w-5 h-5 text-white" />
                   </div>
                   <div>
                      <p className="text-sm font-bold text-white">Tap browser menu (⋮)</p>
                      <p className="text-xs text-slate-500">Usually top right in Chrome</p>
                   </div>
                </div>
                <div className="flex items-start gap-4">
                   <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
                      <Download className="w-5 h-5 text-white" />
                   </div>
                   <div>
                      <p className="text-sm font-bold text-white">Tap "Install App"</p>
                      <p className="text-xs text-slate-500">Confirm the installation prompt</p>
                   </div>
                </div>
             </div>
           )}
        </div>

        <div className="pt-6">
           <button 
             onClick={onBypass}
             className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-white transition-colors"
           >
             Continue in Browser (Not Recommended)
           </button>
        </div>
      </div>

      {isiOS && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
           <ArrowUp className="w-6 h-6 text-indigo-500" />
        </div>
      )}
    </div>
  );
};

export default PWAOnlyGuard;
