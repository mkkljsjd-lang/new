
import React from 'react';
import { Heart, Shield, Cpu, Globe, Wifi } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="h-10 bg-white/40 backdrop-blur-md border-t border-slate-200/50 px-6 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0 z-30">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-1.5 text-slate-500">
          <Shield className="w-3 h-3 text-indigo-500" />
          <span>Secured Locally</span>
        </div>
        <div className="hidden md:flex items-center gap-1.5 text-slate-500">
          <Cpu className="w-3 h-3 text-emerald-500" />
          <span>AI Engine Online</span>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-slate-500">
          <Wifi className="w-3 h-3 text-amber-500" />
          <span>Cloud Sync Ready</span>
        </div>
      </div>
      
      <div className="hidden lg:flex items-center gap-2 text-slate-400">
        <span>Ravi Ai Digital app</span>
        <span className="opacity-30">|</span>
        <span className="flex items-center gap-1">
          Built with <Heart className="w-3 h-3 text-rose-400 fill-rose-400" /> for Excellence
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <a href="#" className="hover:text-indigo-600 transition-colors">Support</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
          <div className="flex items-center gap-1 text-slate-300">
             <Globe className="w-3 h-3" />
             <span>Global</span>
          </div>
        </div>
        <div className="w-px h-3 bg-slate-200" />
        <span className="text-slate-300">v1.0.4</span>
      </div>
    </footer>
  );
};

export default Footer;
