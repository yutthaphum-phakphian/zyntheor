import React from 'react';
import { useLanguage, Language } from '../context/LanguageContext';
import { Languages, Check } from 'lucide-react';

interface LanguageSwitcherProps {
  variant?: 'buttons' | 'dropdown' | 'compact';
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'compact',
  className = ''
}) => {
  const { lang, setLang } = useLanguage();

  if (variant === 'buttons') {
    return (
      <div className={`flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold ${className}`}>
        <button
          onClick={() => setLang('th')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
            lang === 'th'
              ? 'bg-white dark:bg-slate-900 text-[var(--brand-cosmic-violet)] shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <span>🇹🇭 ภาษาไทย (TH)</span>
          {lang === 'th' && <Check className="w-3 h-3 stroke-[3]" />}
        </button>

        <button
          onClick={() => setLang('en')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
            lang === 'en'
              ? 'bg-white dark:bg-slate-900 text-[var(--brand-cosmic-violet)] shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <span>🇬🇧 English (EN)</span>
          {lang === 'en' && <Check className="w-3 h-3 stroke-[3]" />}
        </button>
      </div>
    );
  }

  // Compact variant (default for Header)
  return (
    <div className={`flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs font-bold ${className}`}>
      <button
        onClick={() => setLang('th')}
        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
          lang === 'th'
            ? 'bg-white dark:bg-slate-900 text-[var(--brand-cosmic-violet)] shadow-xs'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
        }`}
        title="สลับเป็นภาษาไทย (Switch to Thai)"
      >
        <span className="text-[11px]">TH</span>
      </button>
      <button
        onClick={() => setLang('en')}
        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
          lang === 'en'
            ? 'bg-white dark:bg-slate-900 text-[var(--brand-cosmic-violet)] shadow-xs'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
        }`}
        title="Switch to English"
      >
        <span className="text-[11px]">EN</span>
      </button>
    </div>
  );
};
