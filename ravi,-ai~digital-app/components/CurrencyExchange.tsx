
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { generateWithSearch } from '../services/geminiService';
import { Language } from '../types';
import { translations } from '../translations';
import { Banknote, RefreshCw, ArrowRightLeft, Loader2, Info, Search, ChevronDown, Check, X, TrendingUp, Globe, ExternalLink, Sparkles, Zap, ArrowLeft, CreditCard } from 'lucide-react';

const CURRENCIES = [
  { code: 'USD', name: 'US Dollar' }, { code: 'EUR', name: 'Euro' }, { code: 'GBP', name: 'British Pound' },
  { code: 'JPY', name: 'Japanese Yen' }, { code: 'AUD', name: 'Australian Dollar' }, { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'CHF', name: 'Swiss Franc' }, { code: 'CNY', name: 'Chinese Yuan' }, { code: 'HKD', name: 'Hong Kong Dollar' },
  { code: 'NZD', name: 'New Zealand Dollar' }, { code: 'SEK', name: 'Swedish Krona' }, { code: 'KRW', name: 'South Korean Won' },
  { code: 'SGD', name: 'Singapore Dollar' }, { code: 'NOK', name: 'Norwegian Krone' }, { code: 'MXN', name: 'Mexican Peso' },
  { code: 'INR', name: 'Indian Rupee' }, { code: 'RUB', name: 'Russian Ruble' }, { code: 'ZAR', name: 'South African Rand' },
  { code: 'TRY', name: 'Turkish Lira' }, { code: 'BRL', name: 'Brazilian Real' }, { code: 'TWD', name: 'Taiwan New Dollar' },
  { code: 'DKK', name: 'Danish Krone' }, { code: 'PLN', name: 'Polish Zloty' }, { code: 'THB', name: 'Thai Baht' },
  { code: 'IDR', name: 'Indonesian Rupiah' }, { code: 'HUF', name: 'Hungarian Forint' }, { code: 'CZK', name: 'Czech Koruna' },
  { code: 'ILS', name: 'Israeli New Shekel' }, { code: 'CLP', name: 'Chilean Peso' }, { code: 'PHP', name: 'Philippine Peso' },
  { code: 'AED', name: 'UAE Dirham' }, { code: 'COP', name: 'Colombian Peso' }, { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'MYR', name: 'Malaysian Ringgit' }, { code: 'RON', name: 'Romanian Leu' }, { code: 'VND', name: 'Vietnamese Dong' },
  { code: 'ARS', name: 'Argentine Peso' }, { code: 'EGP', name: 'Egyptian Pound' }, { code: 'KWD', name: 'Kuwaiti Dinar' },
  { code: 'QAR', name: 'Qatari Rial' }, { code: 'PKR', name: 'Pakistani Rupee' }, { code: 'PEN', name: 'Peruvian Sol' },
  { code: 'NGN', name: 'Nigerian Naira' }, { code: 'KES', name: 'Kenyan Shilling' }, { code: 'GHS', name: 'Ghanaian Cedi' },
  { code: 'MAD', name: 'Moroccan Dirham' }, { code: 'TND', name: 'Tunisian Dinar' }, { code: 'BHD', name: 'Bahraini Dinar' },
  { code: 'OMR', name: 'Omani Rial' }, { code: 'JOD', name: 'Jordanian Dinar' }, { code: 'BDT', name: 'Bangladeshi Taka' },
  { code: 'LKR', name: 'Sri Lankan Rupee' }, { code: 'KZT', name: 'Kazakhstani Tenge' }, { code: 'ISK', name: 'Icelandic Króna' },
  { code: 'BGN', name: 'Bulgarian Lev' }, { code: 'GEL', name: 'Georgian Lari' }, { code: 'UYU', name: 'Uruguayan Peso' },
  { code: 'DOP', name: 'Dominican Peso' }, { code: 'NPR', name: 'Nepalese Rupee' }, { code: 'MVR', name: 'Maldivian Rufiyaa' },
  { code: 'MUR', name: 'Mauritian Rupee' }, { code: 'TZS', name: 'Tanzanian Shilling' }, { code: 'UGX', name: 'Ugandan Shilling' },
  { code: 'ETH', name: 'Ethiopian Birr' }, { code: 'AFN', name: 'Afghan Afghani' }, { code: 'ALL', name: 'Albanian Lek' },
  { code: 'AMD', name: 'Armenian Dram' }, { code: 'AOA', name: 'Angolan Kwanza' }, { code: 'AZN', name: 'Azerbaijani Manat' },
  { code: 'BAM', name: 'Bosnian Mark' }, { code: 'BBD', name: 'Barbadian Dollar' }, { code: 'BIF', name: 'Burundian Franc' },
  { code: 'BMD', name: 'Bermudian Dollar' }, { code: 'BND', name: 'Brunei Dollar' }, { code: 'BOB', name: 'Bolivian Boliviano' },
  { code: 'BSD', name: 'Bahamian Dollar' }, { code: 'BWP', name: 'Botswana Pula' }, { code: 'BYN', name: 'Belarusian Ruble' },
  { code: 'BZD', name: 'Belize Dollar' }, { code: 'CDF', name: 'Congolese Franc' }, { code: 'CRC', name: 'Costa Rican Colón' },
  { code: 'CUP', name: 'Cuban Peso' }, { code: 'CVE', name: 'Cape Verdean Escudo' }, { code: 'DJF', name: 'Djiboutian Franc' },
  { code: 'DZD', name: 'Algerian Dinar' }, { code: 'FJD', name: 'Fijian Dollar' }, { code: 'GMD', name: 'Gambian Dalasi' },
  { code: 'GNF', name: 'Guinean Franc' }, { code: 'GTQ', name: 'Guatemalan Quetzal' }, { code: 'GYD', name: 'Guyanese Dollar' },
  { code: 'HNL', name: 'Honduran Lempira' }, { code: 'HTG', name: 'Haitian Gourde' }, { code: 'IQD', name: 'Iraqi Dinar' },
  { code: 'IRR', name: 'Iranian Rial' }, { code: 'JMD', name: 'Jamaican Dollar' }, { code: 'KHR', name: 'Cambodian Riel' },
  { code: 'KMF', name: 'Comorian Franc' }, { code: 'KYD', name: 'Cayman Islands Dollar' }, { code: 'LAK', name: 'Laotian Kip' },
  { code: 'LBP', name: 'Lebanese Pound' }, { code: 'LRD', name: 'Liberian Dollar' }, { code: 'LYD', name: 'Libyan Dinar' },
  { code: 'MDL', name: 'Moldovan Leu' }, { code: 'MGA', name: 'Malagasy Ariary' }, { code: 'MKD', name: 'Macedonian Denar' },
  { code: 'MMK', name: 'Myanmar Kyat' }, { code: 'MNT', name: 'Mongolian Tugrik' }, { code: 'MOP', name: 'Macanese Pataca' },
  { code: 'MWK', name: 'Malawian Kwacha' }, { code: 'NAD', name: 'Namibian Dollar' }, { code: 'NIO', name: 'Nicaraguan Córdoba' },
  { code: 'PAB', name: 'Panamanian Balboa' }, { code: 'PYG', name: 'Paraguayan Guarani' }, { code: 'RWF', name: 'Rwandan Franc' },
  { code: 'SLL', name: 'Sierra Leonean Leone' }, { code: 'SOS', name: 'Somali Shilling' }, { code: 'SRD', name: 'Surinamese Dollar' },
  { code: 'SZL', name: 'Swazi Lilangeni' }, { code: 'TJS', name: 'Tajikistani Somoni' }, { code: 'TMT', name: 'Turkmenistani Manat' },
  { code: 'TTD', name: 'Trinidad and Tobago Dollar' }, { code: 'UAH', name: 'Ukrainian Hryvnia' }, { code: 'UZS', name: 'Uzbekistani Som' },
  { code: 'YER', name: 'Yemeni Rial' }, { code: 'ZMW', name: 'Zambian Kwacha' },
].sort((a, b) => a.code.localeCompare(b.code));

interface SearchableSelectProps {
  value: string;
  onSelect: (code: string) => void;
  label: string;
  openUpward?: boolean;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({ value, onSelect, label, openUpward = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedCurrency = useMemo(() => 
    CURRENCIES.find(c => c.code === value) || CURRENCIES[0], [value]);

  const filtered = useMemo(() => 
    CURRENCIES.filter(c => 
      c.code.toLowerCase().includes(search.toLowerCase()) || 
      c.name.toLowerCase().includes(search.toLowerCase())
    ), [search]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={containerRef}>
      <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1 mb-1.5 block">
        {label}
      </label>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 md:px-4 py-3 md:py-3.5 bg-indigo-50/50 dark:bg-slate-800/40 border border-indigo-100 dark:border-white/10 rounded-2xl text-xs md:text-sm font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-500 hover:bg-white dark:hover:bg-slate-800 transition-all text-left shadow-sm active:scale-[0.99]"
      >
        <div className="flex items-center gap-2 overflow-hidden">
           <div className="w-5 h-5 md:w-6 md:h-6 shrink-0 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-[9px] md:text-[10px] text-indigo-700 dark:text-indigo-300 font-black">
              {selectedCurrency.code[0]}
           </div>
           <span className="truncate">{selectedCurrency.code} - {selectedCurrency.name}</span>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 md:w-4 md:h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div 
          className={`absolute z-[100] left-0 right-0 ${openUpward ? 'bottom-full mb-3' : 'top-full mt-3'} bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-[1.5rem] md:rounded-[2rem] shadow-2xl overflow-hidden animate-in fade-in ${openUpward ? 'slide-in-from-bottom-3' : 'slide-in-from-top-3'} duration-300`}
        >
          <div className="p-3 md:p-4 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-slate-800/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                autoFocus
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search country..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-semibold outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-sm dark:text-white"
              />
            </div>
          </div>
          <div className="max-h-[200px] md:max-h-[250px] overflow-y-auto p-1.5 md:p-2">
            {filtered.length > 0 ? (
              filtered.map((c) => (
                <button
                  key={c.code}
                  onClick={() => { onSelect(c.code); setIsOpen(false); setSearch(''); }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-[11px] font-bold transition-all rounded-xl mb-1 ${c.code === value ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'}`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className={`w-5 h-5 shrink-0 rounded flex items-center justify-center text-[9px] ${c.code === value ? 'bg-white/20' : 'bg-slate-100 dark:bg-white/5 text-slate-500'}`}>{c.code[0]}</span>
                    <span className="truncate">{c.code} - {c.name}</span>
                  </div>
                  {c.code === value && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-slate-400 italic">No matches</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface CurrencyExchangeProps {
  language: Language;
  onBack: () => void;
}

const CurrencyExchange: React.FC<CurrencyExchangeProps> = ({ language, onBack }) => {
  const [amount, setAmount] = useState<string>('1');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('MMK');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sources, setSources] = useState<{ uri: string; title: string }[]>([]);

  const t = translations[language];

  const handleConvert = async () => {
    if (!amount || isNaN(Number(amount))) return;
    
    setLoading(true);
    setResult(null);
    setSources([]);

    try {
      const prompt = `Act as an expert financial data analyst. Retrieve and calculate the conversion for exactly ${amount} ${fromCurrency} to ${toCurrency}.
      Search specifically for the following:
      1. The current Interbank mid-market exchange rate.
      2. The current Western Union retail exchange rate for this currency pair.
      
      Format your response strictly as follows:
      MID_MARKET: [Calculated value with 2 decimals] [Currency Code]
      MID_RATE: [1 unit rate]
      WESTERN_UNION: [Calculated Western Union retail value with 2 decimals] [Currency Code]
      WU_RATE: [1 unit Western Union rate]
      INSIGHT: [A single sentence comparing the two rates]`;
      
      const { text, sources: extractedSources } = await generateWithSearch(prompt);
      setResult(text || "Unable to fetch data.");
      setSources(extractedSources);
    } catch (error) {
      console.error("Conversion error:", error);
      setResult("Error fetching real-time exchange rates. Please check your connection or try a different currency pair.");
    } finally {
      setLoading(false);
    }
  };

  const swapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  const parsedResult = useMemo(() => {
    if (!result) return null;
    const lines = result.split('\n').map(l => l.trim()).filter(l => l !== '');
    
    const findValue = (prefix: string) => {
      const line = lines.find(l => l.startsWith(prefix));
      return line ? line.split(': ')[1] : null;
    };

    return {
      midMarket: findValue('MID_MARKET'),
      midRate: findValue('MID_RATE'),
      westernUnion: findValue('WESTERN_UNION'),
      wuRate: findValue('WU_RATE'),
      insight: findValue('INSIGHT')
    };
  }, [result]);

  return (
    <div className="flex-1 p-4 md:p-8 flex flex-col items-center justify-start overflow-y-auto pb-40">
      <div className="w-full max-w-2xl space-y-6 animate-fade-in-up">
        <div className="w-full bg-indigo-50/40 dark:bg-slate-900/40 border border-indigo-100 dark:border-white/10 rounded-[2.5rem] p-6 md:p-10 shadow-xl relative overflow-visible">
          <div className="flex items-center gap-4 mb-8 relative z-10">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-white/20 rounded-xl transition-all text-slate-400 hover:text-indigo-600"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg">
              <Banknote className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-none">Global FX Engine</h2>
              <p className="text-[9px] text-indigo-500 font-black uppercase tracking-widest mt-2">Real-Time Remittance Search</p>
            </div>
          </div>

          <div className="space-y-6 relative z-10">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">{t.capitalToExchange}</label>
              <div className="relative group">
                <input 
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-6 py-5 bg-white dark:bg-slate-800/60 border border-indigo-100 dark:border-white/10 rounded-2xl text-2xl md:text-3xl font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all placeholder:text-slate-200 shadow-inner"
                  placeholder="0.00"
                />
                <div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600 font-black text-sm md:text-lg">
                  {fromCurrency}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4 relative">
              <SearchableSelect label={t.baseAsset} value={fromCurrency} onSelect={setFromCurrency} />
              <div className="relative w-full flex justify-center h-4">
                 <button onClick={swapCurrencies} className="absolute z-10 p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-slate-400 hover:text-indigo-600 rounded-xl transition-all group active:scale-90 shadow-md">
                  <ArrowRightLeft className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                </button>
                <div className="w-px h-full bg-indigo-100 dark:bg-white/10" />
              </div>
              <SearchableSelect label={t.targetAsset} value={toCurrency} onSelect={setToCurrency} openUpward={true} />
            </div>

            <button onClick={handleConvert} disabled={loading} className="w-full py-5 bg-slate-900 dark:bg-indigo-600 hover:bg-black dark:hover:bg-indigo-700 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-xl transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50 mt-4">
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /><span>Searching Rates...</span></>
              ) : (
                <><Globe className="w-5 h-5" /><span>Fetch Live Rates</span></>
              )}
            </button>
          </div>
        </div>

        {parsedResult && (
          <div className="w-full bg-slate-950 border border-slate-800 rounded-[2.5rem] p-6 md:p-10 text-white shadow-2xl animate-in slide-in-from-bottom-8 duration-700 relative overflow-hidden">
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/10 rounded-xl"><TrendingUp className="w-4 h-4 text-indigo-400" /></div>
                <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Market Breakdown</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                  <div className="text-slate-500 text-[9px] font-black mb-3 uppercase tracking-widest">Mid-Market</div>
                  <div className="text-2xl md:text-3xl font-black text-white mb-1">{parsedResult.midMarket || '---'}</div>
                  <div className="text-[10px] font-bold text-indigo-400">Rate: {parsedResult.midRate || '---'}</div>
                </div>
                <div className="p-6 bg-amber-500/5 rounded-2xl border border-amber-500/10">
                  <div className="text-amber-500 text-[9px] font-black mb-3 uppercase tracking-widest">Western Union Est.</div>
                  <div className="text-2xl md:text-3xl font-black text-amber-50 mb-1">{parsedResult.westernUnion || '---'}</div>
                  <div className="text-[10px] font-bold text-amber-400">WU Rate: {parsedResult.wuRate || '---'}</div>
                </div>
              </div>
              <div className="p-6 bg-white/5 rounded-2xl border border-white/10 text-xs text-slate-400 italic leading-relaxed">
                "{parsedResult.insight}"
              </div>
              {sources.length > 0 && (
                <div className="pt-6 border-t border-white/10">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 flex items-center gap-2">
                    <Info className="w-3 h-3" /> Sources
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {sources.map((source, idx) => (
                      <a key={idx} href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[10px] font-bold text-indigo-400 hover:bg-white/10 transition-all">
                        {source.title}<ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CurrencyExchange;
