
import React, { useState, useEffect } from 'react';

const DigitalClock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const rawHours = time.getHours();
  const amPm = rawHours >= 12 ? 'PM' : 'AM';
  const hours12 = (rawHours % 12 || 12).toString().padStart(2, '0');
  const minutes = time.getMinutes().toString().padStart(2, '0');
  const seconds = time.getSeconds().toString().padStart(2, '0');
  const dayName = time.toLocaleDateString('en-US', { weekday: 'short' });

  // Format Islamic Hijri Date (English)
  const hijriFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-uma-nu-latn', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  // Format Islamic Hijri Month/Year (Arabic) for extra flair
  const hijriArabicFormatter = new Intl.DateTimeFormat('ar-u-ca-islamic-uma', {
    month: 'long',
    year: 'numeric'
  });

  const hijriDate = hijriFormatter.format(time);
  const hijriArabic = hijriArabicFormatter.format(time);

  return (
    <div className="flex items-center gap-3 md:gap-5 px-4 md:px-7 py-2.5 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-indigo-100 dark:border-white/10 rounded-2xl md:rounded-full shadow-lg shadow-indigo-500/5 group transition-all hover:scale-[1.02]">
      {/* Date Column */}
      <div className="hidden sm:flex flex-col items-start leading-none border-r border-slate-200 dark:border-white/10 pr-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[9px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{dayName}</span>
          <span className="text-[8px] font-bold text-slate-400 dark:text-slate-500">•</span>
          <span className="text-[8px] font-black text-emerald-600 dark:text-emerald-400 uppercase">{hijriArabic.split(' ')[0]}</span>
        </div>
        <span className="text-[9px] md:text-[11px] font-black text-slate-700 dark:text-slate-200 whitespace-nowrap tracking-tight">
          {hijriDate}
        </span>
      </div>
      
      {/* Time Column */}
      <div className="flex items-center gap-1.5">
        <div className="flex items-baseline gap-0.5">
          <span className="text-lg md:text-2xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums">{hours12}</span>
          <span className="text-indigo-500 font-black animate-pulse text-lg md:text-2xl">:</span>
          <span className="text-lg md:text-2xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums">{minutes}</span>
        </div>
        
        <div className="flex flex-col justify-center items-start">
            <span className="text-[9px] md:text-[10px] font-black text-rose-500 tabular-nums leading-none mb-0.5">{seconds}</span>
            <span className="text-[8px] md:text-[9px] font-black text-slate-400 dark:text-slate-500 leading-none uppercase tracking-widest">{amPm}</span>
        </div>
      </div>
    </div>
  );
};

export default DigitalClock;
