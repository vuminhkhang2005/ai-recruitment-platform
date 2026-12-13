import React, { createContext, useContext, useState, useEffect } from 'react';
import { Globe, Loader2 } from 'lucide-react';

export type Language = 'vi' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  isLanguageLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('app_lang');
      return saved === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  const [isLanguageLoading, setIsLanguageLoading] = useState(false);
  const [targetLang, setTargetLang] = useState<Language | null>(null);

  const setLanguage = (lang: Language) => {
    if (lang === language) return;

    setIsLanguageLoading(true);
    setTargetLang(lang);
    setLanguageState(lang);

    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    try {
      localStorage.setItem('app_lang', lang);
    } catch {
      // Ignore storage errors in private browsing
    }
    document.documentElement.lang = lang;

    setTimeout(() => {
      window.location.reload();
    }, 350);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'vi' ? 'en' : 'vi');
  };

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'en'
      ? 'TalentBridge — Career & Recruitment Platform'
      : 'TalentBridge — Nền tảng Tuyển dụng & Việc làm';
  }, [language]);

  const value: LanguageContextType = {
    language,
    setLanguage,
    toggleLanguage,
    isLanguageLoading,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}

      {isLanguageLoading && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[9999] bg-[#F6F5F0]/90 dark:bg-[#151513]/90 backdrop-blur-sm flex flex-col items-center justify-center select-none"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-soft-lg flex flex-col items-center gap-3 text-center max-w-xs mx-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
              <Globe className="w-5 h-5 stroke-[1.5]" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-900 dark:text-slate-50">
                {targetLang === 'vi' ? 'Đang chuyển sang Tiếng Việt' : 'Switching to English'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
                <span>{targetLang === 'vi' ? 'Đang cập nhật giao diện...' : 'Refreshing interface...'}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
