import { dictionaries, type Locale, type TranslationKey, type Translate } from './locales';
export { dictionaries };
export type { Locale, TranslationKey, Translate };
export const storageKey = 'infolab.locale';
export function locale(value: unknown): Locale {
  return value === 'en' || value === 'ru' || value === 'uz' ? value : 'uz';
}
export function loadLocale(): Locale {
  try {
    return locale(localStorage.getItem(storageKey));
  } catch {
    return 'uz';
  }
}
export function saveLocale(value: Locale) {
  try {
    localStorage.setItem(storageKey, value);
  } catch {
    /* Persistence is optional. */
  }
}
export function translate(
  language: Locale,
  key: TranslationKey,
  params: Record<string, string | number> = {},
): string {
  const template: string = dictionaries[language][key];
  if (template === undefined) throw new Error(`Missing translation: ${language}/${key}`);
  return template.replace(/\{(\w+)\}/g, (_, name: string) => {
    if (!(name in params)) throw new Error(`Missing interpolation: ${key}/${name}`);
    return String(params[name]);
  });
}
export function checkLocales(
  data: Record<string, Record<string, string>> = dictionaries,
): string[] {
  const baseline = data.en;
  const keys = Object.keys(baseline).sort();
  const errors: string[] = [];
  const variables = (text: string) =>
    [...new Set([...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort().join(',');
  for (const [language, dictionary] of Object.entries(data)) {
    if (Object.keys(dictionary).sort().join('|') !== keys.join('|'))
      errors.push(`${language}: key mismatch`);
    for (const key of keys) {
      if (!dictionary[key]?.trim()) errors.push(`${language}/${key}: missing text`);
      else if (variables(dictionary[key]) !== variables(baseline[key]))
        errors.push(`${language}/${key}: interpolation mismatch`);
    }
  }
  return errors;
}
