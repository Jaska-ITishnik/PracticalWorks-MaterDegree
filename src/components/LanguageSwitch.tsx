import type { Locale, Translate } from '../i18n';

const options: { value: Locale; short: string; name: string }[] = [
  { value: 'uz', short: 'UZ', name: 'O‘zbekcha' },
  { value: 'en', short: 'EN', name: 'English' },
  { value: 'ru', short: 'RU', name: 'Русский' },
];

/** Segmented UZ / EN / RU switch. Changing language never reloads or remounts the page. */
export function LanguageSwitch({
  language,
  onChange,
  t,
}: {
  language: Locale;
  onChange: (value: Locale) => void;
  t: Translate;
}) {
  return (
    <div className="lang-switch" role="group" aria-label={t('language')}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          lang={option.value}
          aria-pressed={language === option.value}
          aria-label={option.name}
          title={option.name}
          onClick={() => onChange(option.value)}
        >
          {option.short}
        </button>
      ))}
    </div>
  );
}
