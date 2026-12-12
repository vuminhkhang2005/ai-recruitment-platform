import { useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

/** Sets document.title as "<title> | TalentBridge". */
export function usePageTitle(title?: string) {
  const { language } = useLanguage();
  useEffect(() => {
    const fallback =
      language === 'en'
        ? 'TalentBridge — AI-Powered Career & Recruitment Platform'
        : 'TalentBridge — Nền tảng tuyển dụng thông minh';
    document.title = title ? `${title} | TalentBridge` : fallback;
  }, [title, language]);
}
