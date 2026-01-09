
import React from 'react';

interface ColeBackgroundProps {
  theme?: 'light' | 'dark';
}

const ColeBackground: React.FC<ColeBackgroundProps> = ({ theme = 'light' }) => {
  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none transition-colors duration-1000">
      {/* High-Quality Digital Photo Background - Increased opacity and richness */}
      <div 
        className={`absolute inset-0 transition-opacity duration-1000 ${isDark ? 'opacity-50' : 'opacity-40'}`}
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2070&auto=format&fit=crop')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: isDark ? 'brightness(0.2) contrast(1.3) saturate(0.5)' : 'brightness(0.7) contrast(1.1) saturate(0.8)'
        }}
      />
      
      {/* Darkened Gradient Overlay to absorb white light */}
      <div className={`absolute inset-0 bg-gradient-to-tr from-slate-950/40 via-slate-900/10 to-emerald-950/30`}></div>
      <div className={`absolute inset-0 bg-slate-900/5 dark:bg-black/40`}></div>

      {/* User's Name Overlay */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
        <h1 
          className={`font-amiri text-[18vw] opacity-[0.05] dark:opacity-[0.1] whitespace-nowrap transition-colors duration-1000`}
          dir="rtl"
        >
          ربيع العالم
        </h1>
      </div>

      {/* Animated Accents - More muted to avoid "white" blobs */}
      <div className={`absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full mix-blend-overlay filter blur-[140px] animate-blob transition-all duration-1000 ${isDark ? 'bg-emerald-900/30' : 'bg-emerald-800/10'}`}></div>
      <div className={`absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full mix-blend-overlay filter blur-[140px] animate-blob animation-delay-4000 transition-all duration-1000 ${isDark ? 'bg-blue-900/20' : 'bg-blue-800/5'}`}></div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 20s infinite alternate ease-in-out;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}} />
    </div>
  );
};

export default ColeBackground;
