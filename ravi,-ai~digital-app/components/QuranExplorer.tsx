import React, { useState, useMemo, useEffect, useRef } from 'react';
import { generateJSON } from '../services/geminiService';
import { Language } from '../types';
import { Search, Loader2, Sparkles, BookOpen, Info, Mic, Book, ChevronRight, History, Zap, Bookmark, Volume2, Waves, Play, Pause, List, Headphones, ArrowLeft } from 'lucide-react';
import { playVoice } from '../services/audioService';
import TajweedRecitationModal from './TajweedRecitationModal';
import { translations } from '../translations';

const SURAH_LIST = [
  { id: 1, name: 'Al-Fatiha', meaning: 'The Opening', ayahs: 7 },
  { id: 2, name: 'Al-Baqarah', meaning: 'The Cow', ayahs: 286 },
  { id: 3, name: 'Ali \'Imran', meaning: 'Family of Imran', ayahs: 200 },
  { id: 4, name: 'An-Nisa', meaning: 'The Women', ayahs: 176 },
  { id: 5, name: 'Al-Ma\'idah', meaning: 'The Table Spread', ayahs: 120 },
  { id: 6, name: 'Al-An\'am', meaning: 'The Cattle', ayahs: 165 },
  { id: 7, name: 'Al-A\'raf', meaning: 'The Heights', ayahs: 206 },
  { id: 8, name: 'Al-Anfal', meaning: 'The Spoils of War', ayahs: 75 },
  { id: 9, name: 'At-Tawbah', meaning: 'The Repentance', ayahs: 129 },
  { id: 10, name: 'Yunus', meaning: 'Jonah', ayahs: 109 },
  { id: 11, name: 'Hud', meaning: 'Hud', ayahs: 123 },
  { id: 12, name: 'Yusuf', meaning: 'Joseph', ayahs: 111 },
  { id: 13, name: 'Ar-Ra\'d', meaning: 'The Thunder', ayahs: 43 },
  { id: 14, name: 'Ibrahim', meaning: 'Abraham', ayahs: 52 },
  { id: 15, name: 'Al-Hijr', meaning: 'The Rocky Tract', ayahs: 99 },
  { id: 16, name: 'An-Nahl', meaning: 'The Bee', ayahs: 128 },
  { id: 17, name: 'Al-Isra', meaning: 'The Night Journey', ayahs: 111 },
  { id: 18, name: 'Al-Kahf', meaning: 'The Cave', ayahs: 110 },
  { id: 19, name: 'Maryam', meaning: 'Mary', ayahs: 98 },
  { id: 20, name: 'Ta-Ha', meaning: 'Ta-Ha', ayahs: 135 },
  { id: 21, name: 'Al-Anbiya', meaning: 'The Prophets', ayahs: 112 },
  { id: 22, name: 'Al-Hajj', meaning: 'The Pilgrimage', ayahs: 78 },
  { id: 23, name: 'Al-Mu\'minun', meaning: 'The Believers', ayahs: 118 },
  { id: 24, name: 'An-Nur', meaning: 'The Light', ayahs: 64 },
  { id: 25, name: 'Al-Furqan', meaning: 'The Criterion', ayahs: 77 },
  { id: 26, name: 'Ash-Shu\'ara', meaning: 'The Poets', ayahs: 227 },
  { id: 27, name: 'An-Naml', meaning: 'The Ant', ayahs: 93 },
  { id: 28, name: 'Al-Qasas', meaning: 'The Stories', ayahs: 88 },
  { id: 29, name: 'Al-\'Ankabut', meaning: 'The Spider', ayahs: 69 },
  { id: 30, name: 'Ar-Rum', meaning: 'The Romans', ayahs: 60 },
  { id: 31, name: 'Luqman', meaning: 'Luqman', ayahs: 34 },
  { id: 32, name: 'As-Sajdah', meaning: 'The Prostration', ayahs: 30 },
  { id: 33, name: 'Al-Ahzab', meaning: 'The Combined Forces', ayahs: 73 },
  { id: 34, name: 'Saba\'', meaning: 'Sheba', ayahs: 54 },
  { id: 35, name: 'Fatir', meaning: 'The Originator', ayahs: 45 },
  { id: 36, name: 'Ya-Sin', meaning: 'Ya-Sin', ayahs: 83 },
  { id: 37, name: 'As-Saffat', meaning: 'Those who set the Ranks', ayahs: 182 },
  { id: 38, name: 'Sad', meaning: 'The Letter Sad', ayahs: 88 },
  { id: 39, name: 'Az-Zumar', meaning: 'The Troops', ayahs: 75 },
  { id: 40, name: 'Ghafir', meaning: 'The Forgiver', ayahs: 85 },
  { id: 41, name: 'Fussilat', meaning: 'Explained in Detail', ayahs: 54 },
  { id: 42, name: 'Ash-Shura', meaning: 'The Consultation', ayahs: 53 },
  { id: 43, name: 'Az-Zukhruf', meaning: 'The Ornaments of Gold', ayahs: 89 },
  { id: 44, name: 'Ad-Dukhan', meaning: 'The Smoke', ayahs: 59 },
  { id: 45, name: 'Al-Jathiyah', meaning: 'The Crouching', ayahs: 37 },
  { id: 46, name: 'Al-Ahqaf', meaning: 'The Wind-Curved Sandhills', ayahs: 35 },
  { id: 47, name: 'Muhammad', meaning: 'Muhammad', ayahs: 38 },
  { id: 48, name: 'Al-Fath', meaning: 'The Victory', ayahs: 29 },
  { id: 49, name: 'Al-Hujurat', meaning: 'The Rooms', ayahs: 18 },
  { id: 50, name: 'Qaf', meaning: 'The Letter Qaf', ayahs: 45 },
  { id: 51, name: 'Adh-Dhariyat', meaning: 'The Winnowing Winds', ayahs: 60 },
  { id: 52, name: 'At-Tur', meaning: 'The Mount', ayahs: 49 },
  { id: 53, name: 'An-Najm', meaning: 'The Star', ayahs: 62 },
  { id: 54, name: 'Al-Qamar', meaning: 'The Moon', ayahs: 55 },
  { id: 55, name: 'Ar-Rahman', meaning: 'The Beneficent', ayahs: 78 },
  { id: 56, name: 'Al-Waqi\'ah', meaning: 'The Inevitable', ayahs: 96 },
  { id: 57, name: 'Al-Hadid', meaning: 'The Iron', ayahs: 29 },
  { id: 58, name: 'Al-Mujadila', meaning: 'The Pleading Woman', ayahs: 22 },
  { id: 59, name: 'Al-Hashr', meaning: 'The Exile', ayahs: 24 },
  { id: 60, name: 'Al-Mumtahanah', meaning: 'She that is to be examined', ayahs: 13 },
  { id: 61, name: 'As-Saff', meaning: 'The Ranks', ayahs: 14 },
  { id: 62, name: 'Al-Jumu\'ah', meaning: 'The Congregation', ayahs: 11 },
  { id: 63, name: 'Al-Munafiqun', meaning: 'The Hypocrites', ayahs: 11 },
  { id: 64, name: 'At-Taghabun', meaning: 'The Mutual Disillusion', ayahs: 18 },
  { id: 65, name: 'At-Talaq', meaning: 'The Divorce', ayahs: 12 },
  { id: 66, name: 'At-Tahrim', meaning: 'The Prohibition', ayahs: 12 },
  { id: 67, name: 'Al-Mulk', meaning: 'The Sovereignty', ayahs: 30 },
  { id: 68, name: 'Al-Qalam', meaning: 'The Pen', ayahs: 52 },
  { id: 69, name: 'Al-Haqqah', meaning: 'The Reality', ayahs: 52 },
  { id: 70, name: 'Al-Ma\'arij', meaning: 'The Ascending Stairways', ayahs: 44 },
  { id: 71, name: 'Nuh', meaning: 'Noah', ayahs: 28 },
  { id: 72, name: 'Al-Jinn', meaning: 'The Jinn', ayahs: 28 },
  { id: 73, name: 'Al-Muzzammil', meaning: 'The Enshrouded One', ayahs: 20 },
  { id: 74, name: 'Al-Muddaththir', meaning: 'The Cloaked One', ayahs: 56 },
  { id: 75, name: 'Al-Qiyamah', meaning: 'The Resurrection', ayahs: 40 },
  { id: 76, name: 'Al-Insan', meaning: 'The Man', ayahs: 31 },
  { id: 77, name: 'Al-Mursalat', meaning: 'Those sent forth', ayahs: 50 },
  { id: 78, name: 'An-Naba\'', meaning: 'The Tidings', ayahs: 40 },
  { id: 79, name: 'An-Nazi\'at', meaning: 'Those who pull out', ayahs: 46 },
  { id: 80, name: '\'Abasa', meaning: 'He Frowned', ayahs: 42 },
  { id: 81, name: 'At-Takwir', meaning: 'The Overthrowing', ayahs: 29 },
  { id: 82, name: 'Al-Infitar', meaning: 'The Cleaving', ayahs: 19 },
  { id: 83, name: 'Al-Mutaffifin', meaning: 'The Defrauding', ayahs: 36 },
  { id: 84, name: 'Al-Inshiqaq', meaning: 'The Sundering', ayahs: 25 },
  { id: 85, name: 'Al-Buruj', meaning: 'The Mansions of the Stars', ayahs: 22 },
  { id: 86, name: 'At-Tariq', meaning: 'The Nightcomer', ayahs: 17 },
  { id: 87, name: 'Al-A\'la', meaning: 'The Most High', ayahs: 19 },
  { id: 88, name: 'Al-Ghashiyah', meaning: 'The Overwhelming', ayahs: 26 },
  { id: 89, name: 'Al-Fajr', meaning: 'The Dawn', ayahs: 30 },
  { id: 90, name: 'Al-Balad', meaning: 'The City', ayahs: 20 },
  { id: 91, name: 'Ash-Shams', meaning: 'The Sun', ayahs: 15 },
  { id: 92, name: 'Al-Layl', meaning: 'The Night', ayahs: 21 },
  { id: 93, name: 'Ad-Duha', meaning: 'The Morning Hours', ayahs: 11 },
  { id: 94, name: 'Ash-Sharh', meaning: 'The Relief', ayahs: 8 },
  { id: 95, name: 'At-Tin', meaning: 'The Fig', ayahs: 8 },
  { id: 96, name: 'Al-\'Alaq', meaning: 'The Clot', ayahs: 19 },
  { id: 97, name: 'Al-Qadr', meaning: 'The Power', ayahs: 5 },
  { id: 98, name: 'Al-Bayyinah', meaning: 'The Clear Proof', ayahs: 8 },
  { id: 99, name: 'Az-Zalzalah', meaning: 'The Earthquake', ayahs: 8 },
  { id: 100, name: 'Al-\'Adiyat', meaning: 'The Courser', ayahs: 11 },
  { id: 101, name: 'Al-Qari\'ah', meaning: 'The Calamity', ayahs: 11 },
  { id: 102, name: 'At-Takathur', meaning: 'The Rivalry in world increase', ayahs: 8 },
  { id: 103, name: 'Al-\'Asr', meaning: 'The Declining Day', ayahs: 3 },
  { id: 104, name: 'Al-Humazah', meaning: 'The Traducer', ayahs: 9 },
  { id: 105, name: 'Al-Fil', meaning: 'The Elephant', ayahs: 5 },
  { id: 106, name: 'Quraysh', meaning: 'Quraysh', ayahs: 4 },
  { id: 107, name: 'Al-Ma\'un', meaning: 'The Small Kindnesses', ayahs: 7 },
  { id: 108, name: 'Al-Kawthar', meaning: 'The Abundance', ayahs: 3 },
  { id: 109, name: 'Al-Kafirun', meaning: 'The Disbelievers', ayahs: 6 },
  { id: 110, name: 'An-Nasr', meaning: 'The Divine Support', ayahs: 3 },
  { id: 111, name: 'Al-Masad', meaning: 'The Palm Fiber', ayahs: 5 },
  { id: 112, name: 'Al-Ikhlas', meaning: 'The Sincerity', ayahs: 4 },
  { id: 113, name: 'Al-Falaq', meaning: 'The Daybreak', ayahs: 5 },
  { id: 114, name: 'An-Nas', meaning: 'Mankind', ayahs: 6 }
];

interface QuranExplorerProps {
  language: Language;
  onBack?: () => void;
}

const QuranExplorer: React.FC<QuranExplorerProps> = ({ language, onBack }) => {
  const [query, setQuery] = useState('');
  const [ayahData, setAyahData] = useState<any>(null);
  const [connectedAyahs, setConnectedAyahs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReciting, setIsReciting] = useState(false);
  const [playingAudio, setPlayingAudio] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [reciter, setReciter] = useState<'ai' | 'ayyub'>('ayyub');
  const [readingSurah, setReadingSurah] = useState<typeof SURAH_LIST[0] | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const t = translations[language];

  const filteredSurahs = useMemo(() => {
    if (!searchTerm) return SURAH_LIST;
    return SURAH_LIST.filter(s => 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.id.toString() === searchTerm
    );
  }, [searchTerm]);

  const handleSurahClick = (surah: typeof SURAH_LIST[0]) => {
    setReadingSurah(surah);
    setConnectedAyahs([]); 
    setAyahData(null);
    setError(null);
    setLoading(true);
    handleConnectedSearch(surah.id, 1, 10);
  };

  const handleConnectedSearch = async (surahId: number, startAyah: number, count: number = 10) => {
    setLoading(true);
    setError(null);
    try {
      const prompt = `Return JSON Surah ${surahId} Ayahs ${startAyah}-${startAyah + count - 1}.
      Format: {"surah_id":${surahId},"verses":[{"no":${startAyah},"ar":"Arabic","en":"English","ur":"Urdu","taj":"Rule","taf":"Context","ess":"Lesson"}]}`;

      const parsed = await generateJSON(prompt);
      const mappedVerses = parsed.verses.map((v: any) => ({
        ayah_no: v.no,
        arabic: v.ar,
        translation: v.en,
        urdu_translation: v.ur,
        analysis: { tajweed_note: v.taj, tafseer: v.taf },
        essence: v.ess,
        surah_name: readingSurah?.name || `Surah ${surahId}`
      }));

      if (startAyah === 1) {
        setConnectedAyahs(mappedVerses);
        setAyahData(mappedVerses[0]);
      } else {
        setConnectedAyahs(prev => [...prev, ...mappedVerses]);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Connection interrupted. Retry?");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e?: React.FormEvent, customQuery?: string) => {
    e?.preventDefault();
    const finalQuery = customQuery || query;
    if (!finalQuery.trim()) return;
    
    setLoading(true);
    setError(null);
    setAyahData(null);
    setConnectedAyahs([]);
    setReadingSurah(null);

    try {
      const prompt = `Analyze: "${finalQuery}". JSON: {"surah_id":0,"no":0,"name":"Name","ar":"Text","en":"Trans","ur":"Urdu","taj":"Rule","taf":"Context","ess":"Lesson"}`;
      const v = await generateJSON(prompt);
      const mapped = {
        surah_id: v.surah_id,
        ayah_no: v.no,
        surah_name: v.name,
        arabic: v.ar,
        translation: v.en,
        urdu_translation: v.ur,
        analysis: { tajweed_note: v.taj, tafseer: v.taf },
        essence: v.ess
      };
      setAyahData(mapped);
      setConnectedAyahs([mapped]);
    } catch (err) {
      setError("Verse analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingAudio(false);
  };

  const playAyahAudio = async (index: number) => {
    if (!connectedAyahs[index]) {
      setPlayingAudio(false);
      return;
    }

    const currentAyah = connectedAyahs[index];
    setAyahData(currentAyah);
    setPlayingAudio(true);

    const sId = (readingSurah?.id || ayahData.surah_id).toString().padStart(3, '0');
    const aId = currentAyah.ayah_no.toString().padStart(3, '0');
    const url = `https://everyayah.com/data/Muhammad_Ayyoub_128kbps/${sId}${aId}.mp3`;
    
    const audio = new Audio(url);
    audioRef.current = audio;

    audio.onended = () => {
      if (index + 1 < connectedAyahs.length) {
        playAyahAudio(index + 1);
      } else if (readingSurah && connectedAyahs.length < readingSurah.ayahs) {
        handleConnectedSearch(readingSurah.id, connectedAyahs.length + 1).then(() => {
           setTimeout(() => playAyahAudio(index + 1), 500);
        });
      } else {
        setPlayingAudio(false);
      }
    };

    audio.onerror = () => {
      if (index + 1 < connectedAyahs.length) playAyahAudio(index + 1);
      else setPlayingAudio(false);
    };

    audio.play().catch(() => setPlayingAudio(false));
  };

  const toggleContinuousPlay = () => {
    if (playingAudio) stopAudio();
    else {
      const idx = connectedAyahs.findIndex(v => v.ayah_no === ayahData?.ayah_no);
      playAyahAudio(idx !== -1 ? idx : 0);
    }
  };

  return (
    <div className="flex-1 w-full overflow-hidden flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Search Header */}
      <div className="px-4 md:px-10 py-6 border-b border-slate-200 dark:border-white/5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <BookOpen className="w-5 h-5" />
             </div>
             <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white leading-none">Quran Explorer</h2>
                <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest mt-1">Instant Revelatory Analysis</p>
             </div>
          </div>
          <div className="flex items-center gap-2">
             <button 
               onClick={() => setReciter(reciter === 'ai' ? 'ayyub' : 'ai')}
               className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm transition-all hover:border-emerald-50"
             >
               <Headphones className="w-3.5 h-3.5" />
               {reciter === 'ai' ? 'Gemini AI' : 'Sh. Muhammad Ayyub'}
             </button>
          </div>
        </div>

        <form onSubmit={(e) => handleSearch(e)} className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Surah:Ayah (e.g. 2:255)"
            className="w-full pl-12 pr-24 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl text-base font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500/50 shadow-sm transition-all"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2 bg-emerald-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-500 transition-all shadow-md active:scale-95"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Analyze'}
          </button>
        </form>
      </div>

      {/* Main Content View */}
      <div className="flex-1 overflow-y-auto p-4 md:p-10 pb-40">
        <div className="max-w-4xl mx-auto space-y-10">
          
          {readingSurah || connectedAyahs.length > 0 ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-300">
              <div className="flex items-center justify-between px-2">
                <button 
                  onClick={() => {stopAudio(); setConnectedAyahs([]); setReadingSurah(null); setAyahData(null);}}
                  className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-emerald-500 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Index
                </button>
                <div className="flex gap-4 items-center">
                  {(readingSurah || ayahData) && (
                    <div className="px-4 py-1.5 bg-emerald-600/10 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-600/20">
                      {readingSurah?.name || ayahData?.surah_name} • Reader
                    </div>
                  )}
                  {connectedAyahs.length > 0 && (
                    <button 
                      onClick={toggleContinuousPlay}
                      className={`flex items-center gap-2 px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md ${playingAudio ? 'bg-rose-500 text-white animate-pulse' : 'bg-emerald-600 text-white hover:bg-emerald-500'}`}
                    >
                      {playingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {playingAudio ? 'Reciting...' : 'Play Surah'}
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-indigo-100 dark:border-white/5 rounded-[3rem] p-8 md:p-14 shadow-xl mushaf-view leading-[3.5] md:leading-[4] min-h-[400px] relative transition-all duration-500 overflow-hidden">
                {loading && connectedAyahs.length === 0 && (
                   <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-white dark:bg-slate-900 z-20 rounded-[3rem] space-y-8 animate-in fade-in duration-300">
                      <div className="w-full max-w-md space-y-10 px-10">
                        <div className="h-12 bg-slate-100 dark:bg-white/5 rounded-full animate-pulse w-[95%] float-right" />
                        <div className="h-12 bg-slate-100 dark:bg-white/5 rounded-full animate-pulse w-[100%] float-right" />
                        <div className="h-12 bg-slate-100 dark:bg-white/5 rounded-full animate-pulse w-[85%] float-right" />
                        <div className="h-12 bg-slate-100 dark:bg-white/5 rounded-full animate-pulse w-[90%] float-right" />
                      </div>
                      <div className="flex flex-col items-center gap-3">
                        <div className="relative">
                           <Loader2 className="w-12 h-12 animate-spin text-emerald-600 opacity-20" />
                           <Sparkles className="w-6 h-6 text-emerald-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce" />
                        </div>
                        <p className="text-[11px] font-black uppercase tracking-[0.3em] text-emerald-600 animate-pulse">Extracting Revelation...</p>
                      </div>
                   </div>
                )}
                
                {connectedAyahs.map((v, i) => (
                  <span 
                    key={i} 
                    className={`font-arabic text-3xl md:text-5xl cursor-pointer transition-all duration-300 ${ayahData?.ayah_no === v.ayah_no ? 'text-emerald-600 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)] bg-emerald-500/5 rounded-2xl px-2' : 'text-slate-800 dark:text-emerald-50/90 hover:text-emerald-500'}`}
                    onClick={() => {
                       stopAudio();
                       setAyahData(v);
                    }}
                  >
                    {v.arabic}
                    <span className={`ayah-end-symbol transition-all ${ayahData?.ayah_no === v.ayah_no ? 'border-emerald-600 bg-emerald-600 text-white shadow-lg' : ''}`}>{v.ayah_no}</span>
                  </span>
                ))}
                
                {readingSurah && connectedAyahs.length < readingSurah.ayahs && !loading && (
                  <button 
                    onClick={() => handleConnectedSearch(readingSurah.id, connectedAyahs.length + 1)}
                    className="w-full mt-10 py-6 bg-slate-50 dark:bg-white/5 rounded-3xl text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-emerald-500 transition-all border border-dashed border-slate-200 dark:border-white/10"
                  >
                    Load Following Verses
                  </button>
                )}

                {error && (
                  <div className="flex flex-col items-center gap-4 py-10 opacity-70">
                    <Zap className="w-8 h-8 text-rose-500 animate-bounce" />
                    <button 
                      onClick={() => handleConnectedSearch(readingSurah?.id || ayahData.surah_id, connectedAyahs.length + 1)}
                      className="text-xs font-black uppercase tracking-widest text-slate-500 underline decoration-rose-500 decoration-2 underline-offset-4"
                    >
                      Network unstable. Tap to reconnect.
                    </button>
                  </div>
                )}
              </div>

              {ayahData && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
                   <div className="bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl border border-white/5 space-y-4 animate-in fade-in zoom-in-95 duration-500" key={`en-${ayahData.ayah_no}`}>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">English • Verse {ayahData.ayah_no}</span>
                        <div className="flex gap-2">
                           <button 
                             onClick={() => setIsReciting(true)}
                             className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-indigo-500 transition-all"
                           >
                             <Mic className="w-3.5 h-3.5" /> Practice
                           </button>
                           <button 
                             onClick={() => {
                                const idx = connectedAyahs.findIndex(v => v.ayah_no === ayahData.ayah_no);
                                if (playingAudio && ayahData.ayah_no === connectedAyahs[idx].ayah_no) stopAudio();
                                else { stopAudio(); playAyahAudio(idx !== -1 ? idx : 0); }
                             }}
                             className={`p-2 rounded-xl transition-all ${playingAudio ? 'bg-rose-500 text-white' : 'bg-emerald-600 text-white shadow-lg'}`}
                            >
                             {playingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                           </button>
                        </div>
                      </div>
                      <p className="text-lg font-medium text-slate-200 leading-relaxed italic">
                        {ayahData.translation}
                      </p>
                   </div>

                   <div className="bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl border border-white/5 space-y-4 text-right animate-in fade-in zoom-in-95 duration-500" key={`ur-${ayahData.ayah_no}`}>
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest" dir="ltr">Urdu • Verse {ayahData.ayah_no}</span>
                      <p className="text-3xl md:text-5xl font-urdu text-emerald-50 leading-relaxed pt-2" dir="rtl">
                        {ayahData.urdu_translation}
                      </p>
                   </div>

                   <div className="md:col-span-2 bg-emerald-600 rounded-[2.5rem] p-8 md:p-12 text-white relative overflow-hidden shadow-2xl">
                      <div className="absolute top-0 right-0 p-6 opacity-10">
                         <Sparkles className="w-32 h-32" />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
                         <div className="space-y-4">
                            <h4 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-80">
                               <Waves className="w-4 h-4" /> Tajweed Insight
                            </h4>
                            <p className="text-xl font-bold leading-relaxed">{ayahData.analysis?.tajweed_note || "Loading analysis..."}</p>
                            <div className="text-[10px] text-emerald-100 bg-white/10 p-5 rounded-2xl border border-white/10 italic">
                               "Essence: {ayahData.essence || "Decoding lesson..."}"
                            </div>
                         </div>
                         <div className="space-y-4">
                            <h4 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-80">
                               <Info className="w-4 h-4" /> Concise Tafseer
                            </h4>
                            <p className="text-sm md:text-base font-medium leading-relaxed opacity-90">
                              {ayahData.analysis?.tafseer || "Extracting context..."}
                            </p>
                         </div>
                      </div>
                   </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
                 <div className="flex items-center gap-3">
                    <button 
                      onClick={onBack}
                      className="p-2 hover:bg-indigo-50 dark:hover:bg-white/5 rounded-xl transition-all text-slate-400 hover:text-indigo-600"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <List className="w-4 h-4" /> Surah Index
                    </h3>
                 </div>
                 <div className="relative w-full md:w-64">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                   <input 
                     type="text" 
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                     placeholder="Filter Surah..."
                     className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500/20 shadow-sm"
                   />
                 </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSurahs.map((surah) => (
                  <button
                    key={surah.id}
                    onClick={() => handleSurahClick(surah)}
                    className="group w-full flex items-center justify-between p-5 bg-white dark:bg-slate-900 border border-indigo-50 dark:border-white/5 rounded-[2rem] hover:border-emerald-500/50 hover:bg-emerald-50/30 dark:hover:bg-emerald-900/10 transition-all shadow-sm active:scale-[0.98]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-500 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-inner text-sm">
                        {surah.id}
                      </div>
                      <div className="text-left">
                        <h4 className="text-base font-black text-slate-800 dark:text-white group-hover:text-emerald-600 transition-colors">{surah.name}</h4>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{surah.meaning} • {surah.ayahs} Ayahs</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition-all" />
                  </button>
                ))}
              </div>

              <div className="p-10 bg-gradient-to-br from-emerald-600 to-teal-700 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-6 opacity-10">
                    <Book className="w-48 h-48" />
                 </div>
                 <div className="relative z-10 space-y-6">
                    <h3 className="text-3xl font-black tracking-tight leading-none">Holy Quran AI Hub</h3>
                    <p className="text-sm md:text-base font-medium text-emerald-50 leading-relaxed max-w-xl">
                      Instantaneous access to divine revelation. Optimized with high-speed neural processing for real-time analysis, translation, and recitation guidance.
                    </p>
                    <div className="flex gap-4">
                      <div className="px-4 py-2 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/20">Riwayat Hafs</div>
                      <div className="px-4 py-2 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/20">Zero-Latency AI</div>
                    </div>
                 </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {isReciting && ayahData && (
        <TajweedRecitationModal 
          isOpen={isReciting}
          onClose={() => setIsReciting(false)}
          targetAyah={{
            arabic: ayahData.arabic,
            surah: readingSurah?.name || ayahData.surah_name,
            ayah: ayahData.ayah_no
          }}
        />
      )}
    </div>
  );
};

export default QuranExplorer;