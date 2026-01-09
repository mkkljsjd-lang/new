
import React from 'react';
import { Language } from '../types';
import { Globe, ChevronDown } from 'lucide-react';

interface LanguageBadgeProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

const LANGUAGES: { code: Language; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'ur', label: 'اردو', flag: '🇵🇰' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'bn', label: 'বাংলা', flag: '🇧🇩' },
  { code: 'my', label: 'Burmese', flag: '🇲🇲' },
];

const LanguageBadge: React.FC<LanguageBadgeProps> = ({ currentLanguage, onLanguageChange }) => {
  const current = LANGUAGES.find((l) => l.code === currentLanguage) || LANGUAGES[0];

  return (
    <div className="relative group">
      <button className="flex items-center gap-2 px-3 py-1.5 bg-slate-950/10 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl transition-all hover:bg-emerald-500/10 hover:border-emerald-500/30 group">
        <Globe className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-500 transition-colors" />
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-300">
          {current.code}
        </span>
        <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-emerald-500 transition-transform group-hover:rotate-180" />
      </button>

      <div className="absolute top-full right-0 mt-2 w-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-[100] overflow-hidden p-1.5 scale-95 group-hover:scale-100 origin-top-right">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => onLanguageChange(lang.code)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[11px] font-bold transition-all ${
              currentLanguage === lang.code
                ? 'bg-emerald-600 text-white shadow-lg'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'
            }`}
          >
            <div className="flex items-center gap-2">
              <span>{lang.flag}</span>
              <span>{lang.label}</span>
            </div>
            {currentLanguage === lang.code && <div className="w-1 h-1 rounded-full bg-white animate-pulse" />}
          </button>
        ))}
      </div>
    </div>
  );
};

export default LanguageBadge;
