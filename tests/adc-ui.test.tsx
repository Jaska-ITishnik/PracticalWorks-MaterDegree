// @vitest-environment jsdom
import React from 'react';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { switchLanguage } from './helpers';
import { HashRouter } from 'react-router-dom';
import { App } from '../src/App';
beforeEach(() => {
  window.location.hash = '#/labs/adc';
  localStorage.clear();
  localStorage.setItem('infolab.locale', 'en');
  window.scrollTo = vi.fn();
});
afterEach(cleanup);
const mount = () =>
  render(
    <HashRouter>
      <App />
    </HashRouter>,
  );
it('preserves active ADC configuration, stage and selection through languages and navigation', async () => {
  mount();
  fireEvent.change(screen.getByLabelText('Signal frequency (Hz), 0.1–20'), {
    target: { value: '10' },
  });
  fireEvent.change(screen.getByLabelText('ADC bit depth, 1–12'), { target: { value: '8' } });
  fireEvent.click(screen.getByRole('button', { name: '4 · Binary encoding' }));
  fireEvent.change(screen.getByRole('slider'), { target: { value: '4' } });
  const before = screen.getByRole('table').textContent;
  for (const language of ['uz', 'ru', 'en']) {
    switchLanguage(language);
    expect(document.documentElement.lang).toBe(language);
    expect(window.location.hash).toBe('#/labs/adc');
    expect((screen.getByRole('slider') as HTMLInputElement).value).toBe('4');
    expect(screen.getAllByRole('spinbutton').map((e) => (e as HTMLInputElement).value)).toEqual([
      '10',
      '4',
      '16',
      '8',
    ]);
    expect(
      screen
        .getAllByRole('button')
        .some((b) => b.getAttribute('aria-pressed') === 'true' && b.textContent?.startsWith('4')),
    ).toBe(true);
    expect(screen.getByRole('status').textContent).not.toContain('{');
  }
  expect(screen.getByRole('table').textContent).toBe(before);
  fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link', { name: /^02 / }));
  await screen.findByRole('heading', { name: 'A · Entropy of a discrete distribution' });
  fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link', { name: /^01 / }));
  await screen.findByRole('heading', { name: 'ADC experiment' });
  expect((screen.getByRole('slider') as HTMLInputElement).value).toBe('4');
});
it('validates empty/fractional inputs and resets, with translated errors', () => {
  mount();
  fireEvent.change(screen.getByLabelText('Sampling frequency (Hz), 1–512'), {
    target: { value: '' },
  });
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.queryByRole('table')).toBeNull();
  switchLanguage('ru');
  expect(screen.getByRole('alert').textContent).toContain('Введите');
  fireEvent.click(screen.getByRole('button', { name: 'Сбросить' }));
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByRole('table')).toBeTruthy();
});
it('keeps PDF hand rounding separate and reveals the source codes at encoding stage', () => {
  mount();
  fireEvent.change(screen.getByRole('combobox', { name: 'Signal source' }), {
    target: { value: 'pdf' },
  });
  expect(screen.queryAllByRole('spinbutton')).toHaveLength(0);
  fireEvent.click(screen.getByRole('button', { name: '4 · Binary encoding' }));
  const rows = within(screen.getByRole('table')).getAllByRole('row');
  expect(rows).toHaveLength(7);
  expect(rows[5].textContent).toContain('0011');
  expect(rows[5].textContent).toContain('Unspecified');
  expect(screen.getByText(/round\(2.5\) = 2/)).toBeTruthy();
});
