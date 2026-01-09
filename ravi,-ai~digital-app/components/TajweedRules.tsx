
import React from 'react';
import { Language } from '../types';
import { BookOpen, Info, Music, Sparkles, ChevronRight } from 'lucide-react';

const TAJWEED_DATA = [
  {
    category: 'Makharij-ul-Huroof',
    description: 'Articulation points of Arabic letters',
    items: [
      { 
        title: 'Al-Halq (The Throat)', 
        letters: 'ء ه ع ح غ خ', 
        desc: 'Six letters pronounced from the lower, middle, and upper throat.',
        example: 'غَيْرِ الْمَغْضُوبِ' 
      },
      { 
        title: 'Al-Lisaan (The Tongue)', 
        letters: 'ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث', 
        desc: 'The largest makhraj category, involving various tongue positions.',
        example: 'الصِّرَاطَ الْمُسْتَقِيمَ' 
      }
    ]
  },
  {
    category: 'Essential Rules',
    description: 'Practical rules for daily recitation',
    items: [
      { 
        title: 'Ghunnah', 
        letters: 'نّ مّ', 
        desc: 'The nasal sound produced when Noon or Meem have a Shaddah. Duration: 2 counts.',
        example: 'إِنَّآ أَعْطَيْنَاكَ' 
      },
      { 
        title: 'Qalqalah', 
        letters: 'ق ط ب ج د', 
        desc: 'The echoing sound produced when these letters have a Sukoon.',
        example: 'قُلْ هُوَ اللَّهُ أَحَدٌ' 
      }
    ]
  }
];

const TajweedRules: React.FC<{ language: Language }> = ({ language }) => {
  return (
    <div className="p-6 md:p-12 max-w-5xl mx-auto space-y-12 pb-32">
      <div className="space-y-4 text-center">
        <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter capitalize">Divine Recitation</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium max-w-2xl mx-auto">
          Master the art of Quranic recitation with structured learning modules following authentic Hafs 'an 'Asim principles.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {TAJWEED_DATA.map((cat, idx) => (
          <div key={idx} className="space-y-6">
            <div className="flex items-center gap-3 px-2">
              <div className="w-1.5 h-8 bg-emerald-500 rounded-full" />
              <div>
                <h3 className="text-xl font-black text-slate-800 dark:text-white leading-none">{cat.category}</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{cat.description}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              {cat.items.map((item, i) => (
                <div key={i} className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-indigo-50 dark:border-white/10 rounded-3xl p-6 shadow-sm group hover:shadow-md transition-all">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="text-lg font-black text-slate-900 dark:text-white">{item.title}</h4>
                    <span className="text-2xl font-bold text-emerald-600 font-amiri" dir="rtl">{item.letters}</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                    {item.desc}
                  </p>
                  <div className="bg-emerald-50 dark:bg-emerald-500/10 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-500/20 flex items-center justify-between group-hover:bg-emerald-100 transition-colors">
                    <div className="text-right flex-1 mr-4" dir="rtl">
                      <span className="text-xl font-amiri font-bold text-slate-800 dark:text-emerald-50">{item.example}</span>
                    </div>
                    <div className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm text-emerald-600">
                      <Music className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-indigo-600 rounded-[3rem] p-8 md:p-12 text-white relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
            <Sparkles className="w-32 h-32" />
         </div>
         <div className="relative z-10 space-y-6 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest">
               <Info className="w-3 h-3" /> Tajweed Wisdom
            </div>
            <h3 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">"And recite the Quran with measured recitation."</h3>
            <p className="text-indigo-100 font-medium text-lg leading-relaxed italic opacity-80">Surah Al-Muzzammil, Ayah 4</p>
            <div className="pt-4 flex flex-wrap gap-4">
               <div className="px-4 py-2 bg-white/10 rounded-2xl border border-white/20 text-xs font-bold">Riwayat Hafs</div>
               <div className="px-4 py-2 bg-white/10 rounded-2xl border border-white/20 text-xs font-bold">Standard Tajweed</div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default TajweedRules;
