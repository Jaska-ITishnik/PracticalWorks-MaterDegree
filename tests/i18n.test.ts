import { describe, it, expect } from 'vitest';
import { checkLocales, dictionaries, translate, locale, loadLocale, saveLocale } from '../src/i18n';
describe('bundled localization', () => {
  it('has complete keys and identical interpolation variables', () =>
    expect(checkLocales()).toEqual([]));
  it('detects missing keys and mismatched parameters', () => {
    const broken = JSON.parse(JSON.stringify(dictionaries));
    delete broken.ru.home;
    broken.uz.count = '{wrong}';
    expect(checkLocales(broken).length).toBeGreaterThan(1);
  });
  it('interpolates all locales', () => {
    for (const l of ['uz', 'en', 'ru'] as const)
      expect(translate(l, 'count', { count: 7 })).toContain('7');
    expect(() => translate('en', 'count')).toThrow();
  });
  it('defaults unsupported values to Uzbek', () => {
    expect(locale('fr')).toBe('uz');
    expect(locale(null)).toBe('uz');
    expect(locale('ru')).toBe('ru');
  });
  it('survives unavailable storage', () => {
    expect(loadLocale()).toBe('uz');
    expect(() => saveLocale('en')).not.toThrow();
  });
  it('supports valid stored locales and ignores corrupt values', () => {
    let value = 'ru';
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: () => value,
        setItem: (_k: string, v: string) => {
          value = v;
        },
      },
    });
    expect(loadLocale()).toBe('ru');
    saveLocale('en');
    expect(loadLocale()).toBe('en');
    value = 'bad';
    expect(loadLocale()).toBe('uz');
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });
  it('survives blocked storage reads and writes', () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('blocked');
      },
    });
    expect(loadLocale()).toBe('uz');
    expect(() => saveLocale('ru')).not.toThrow();
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });
});
