import { fireEvent, screen } from '@testing-library/react';

const names = { uz: 'O‘zbekcha', en: 'English', ru: 'Русский' } as const;

/** Clicks the UZ / EN / RU segmented language switch in the header. */
export function switchLanguage(language: string) {
  const name = names[language as keyof typeof names];
  if (!name) throw new Error(`Unknown test language: ${language}`);
  fireEvent.click(screen.getByRole('button', { name }));
}
