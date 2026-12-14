import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Languages } from 'lucide-react';

export type Language = 'en' | 'te';

const LANG_STORAGE_KEY = 'at_language';

interface LanguageContextValue {
  lang: Language;
  isTelugu: boolean;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  tr: (en: string, te: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  isTelugu: false,
  setLang: () => {},
  toggleLang: () => {},
  tr: (en) => en,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (saved === 'te' || saved === 'en') {
          return saved;
        }
      } catch {}
    }
    return 'en';
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch {}
    }
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'te' : 'en'));
  }, []);

  const tr = useCallback(
    (en: string, te: string) => (lang === 'te' ? te : en),
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isTelugu: lang === 'te',
        setLang,
        toggleLang,
        tr,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

export const LanguageToggleButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { lang, toggleLang } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={lang === 'en' ? 'Switch language to Telugu' : 'Switch language to English'}
      title={lang === 'en' ? 'తెలుగులోకి మార్చండి (Switch to Telugu)' : 'Switch to English'}
      className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[#F3EBD8] dark:bg-slate-900 hover:bg-[#EAE1CE] dark:hover:bg-slate-800 border border-[#E8DFCF] dark:border-slate-800 text-stone-800 dark:text-slate-200 font-bold text-xs transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${className}`}
    >
      <Languages className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
      <span className="flex items-center gap-1 whitespace-nowrap">
        <span className={lang === 'en' ? 'text-blue-600 dark:text-blue-400 font-black' : 'opacity-65'}>
          EN
        </span>
        <span className="opacity-40">/</span>
        <span className={lang === 'te' ? 'text-blue-600 dark:text-blue-400 font-black' : 'opacity-65'}>
          తెలుగు
        </span>
      </span>
    </button>
  );
};

// Domain value translation helpers
export function translateTransmission(val: string, lang: Language): string {
  if (lang !== 'te') return val;
  if (val === 'Automatic') return 'ఆటోమేటిక్';
  if (val === 'Manual') return 'మాన్యువల్';
  return val;
}

export function translateFuel(val: string, lang: Language): string {
  if (lang !== 'te') return val;
  if (val === 'Petrol') return 'పెట్రోల్';
  if (val === 'Diesel') return 'డీజిల్';
  if (val === 'Electric') return 'ఎలక్ట్రిక్';
  if (val === 'CNG') return 'సీఎన్‌జీ';
  return val;
}

export function translateVehicleStatus(status: string, lang: Language): string {
  if (lang !== 'te') {
    return status === 'Maintenance' ? 'Temporary Servicing' : status;
  }
  if (status === 'Available') return 'అందుబాటులో ఉంది';
  if (status === 'Booked') return 'బుక్ చేయబడింది';
  if (status === 'Maintenance') return 'తాత్కాలిక సర్వీసింగ్';
  return status;
}

export function translateSubType(subType: string, lang: Language): string {
  if (lang !== 'te') return subType;
  const map: Record<string, string> = {
    'Hatchback': 'హ్యాచ్‌బ్యాక్',
    'Premium Hatchback': 'ప్రీమియం హ్యాచ్‌బ్యాక్',
    'Sedan': 'సెడాన్',
    'Executive Luxury Sedan': 'లగ్జరీ సెడాన్',
    'Compact SUV': 'కాంపాక్ట్ SUV',
    'Micro SUV': 'మైక్రో SUV',
    '4x4 Off-Road SUV': '4x4 ఆఫ్-రోడ్ SUV',
    '5-Door Adventure SUV': '5-డోర్ అడ్వెంచర్ SUV',
    'Flagship 7-Seater SUV': '7-సీటర్ SUV',
    'Born Electric Coupe SUV': 'ఎలక్ట్రిక్ SUV',
    '7-Seater 4x4 SUV': '7-సీటర్ 4x4 SUV',
    '7-Seater MPV': '7-సీటర్ MPV',
    'Luxury 7-Seater MPV': 'లగ్జరీ 7-సీటర్ MPV',
    'Scooter': 'స్కూటర్',
    'Retro Scooter': 'రెట్రో స్కూటర్',
    'Luxury Scooter': 'లగ్జరీ స్కూటర్',
    'Commuter Sport': 'కమ్యూటర్ స్పోర్ట్',
    'Heritage Cruiser': 'హెరిటేజ్ క్రూయిజర్',
    'Cafe Racer 650': 'కేఫ్ రేసర్ 650',
    'Streetfighter': 'స్ట్రీట్‌ఫైటర్',
    'Supersport': 'సూపర్‌స్పోర్ట్',
    'Roadster': 'రోడ్‌స్టర్',
  };
  return map[subType] || subType;
}

const LOCATION_TE_MAP: Record<string, string> = {
  'Kakinada Central Hub (Main Road)': 'కాకినాడ సెంట్రల్ హబ్ (మెయిన్ రోడ్)',
  'Kakinada Main Hub (Bhanugudi Junction)': 'కాకినాడ మెయిన్ హబ్ (భానుగుడి జంక్షన్)',
  'Bhanugudi Junction Hub': 'భానుగుడి జంక్షన్ హబ్',
  'Kakinada Town Railway Station': 'కాకినాడ టౌన్ రైల్వే స్టేషన్',
  'Kakinada Port Railway Station': 'కాకినాడ పోర్ట్ రైల్వే స్టేషన్',
  'RTC Complex Kakinada': 'ఆర్టీసీ కాంప్లెక్స్ కాకినాడ',
  'Rajahmundry Airport (RJA) Express Point': 'రాజమండ్రి విమానాశ్రయం (RJA) ఎక్స్‌ప్రెస్ పాయింట్',
  'Doorstep Delivery (Kakinada City Limits)': 'డోర్‌స్టెప్ డెలివరీ (కాకినాడ నగర పరిధి)',
  'Doorstep Delivery in Kakinada': 'కాకినాడలో డోర్‌స్టెప్ డెలివరీ (+₹200)',
  'Uppada Beach Scenic Road Hub': 'ఉప్పాడ బీచ్ రోడ్ హబ్',
};

export function translateLocation(loc: string, lang: Language): string {
  if (lang !== 'te') return loc;
  return LOCATION_TE_MAP[loc] || loc;
}
