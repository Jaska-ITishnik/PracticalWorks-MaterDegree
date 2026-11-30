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
  fireEvent.click(screen.getByRole('button', { name: /^Binary encoding/ }));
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
  expect(screen.getByRole('img', { name: 'График сигнала и отсчётов АЦП' })).toBeTruthy();
  expect(screen.queryByRole('table')).toBeNull();
  expect(
    screen.getByText('Таблица заполняется по ходу: начните измерения на шаге 2.'),
  ).toBeTruthy();
});
it('reveals one layer per stage, supports arrow keys and compares bit depths with real numbers', () => {
  mount();
  const current = () =>
    screen.getAllByRole('button').find((b) => b.getAttribute('aria-current') === 'step')!;
  expect(current().textContent).toContain('Analog signal');
  fireEvent.keyDown(current(), { key: 'ArrowRight' });
  expect(current().textContent).toContain('Sampling');
  const headers = () =>
    within(screen.getByRole('table'))
      .getAllByRole('columnheader')
      .map((h) => h.textContent);
  expect(headers()).toEqual(['Sample', 'Time (s)', 'Original (V)']);
  expect(screen.queryByText('Fewer bits → bigger error')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Next step/ }));
  expect(headers()).toEqual([
    'Sample',
    'Time (s)',
    'Original (V)',
    'Quantized (V)',
    'Error q−x (V)',
  ]);
  const compare = screen.getByRole('list', { name: 'Fewer bits → bigger error' });
  const rows = within(compare).getAllByRole('listitem');
  expect(rows).toHaveLength(12);
  // 4 bits: L = 16, Δ = 10/15 V, Δ/2 = 0.3333 V
  expect(rows[3].textContent).toContain('0.3333 V');
  expect(rows[3].textContent).toContain('current');
  fireEvent.keyDown(current(), { key: 'ArrowRight' });
  expect(headers()).toContain('Binary code');
  expect(screen.getByRole('button', { name: /Next step/ }).hasAttribute('disabled')).toBe(true);
  fireEvent.keyDown(current(), { key: 'ArrowLeft' });
  expect(current().textContent).toContain('Quantization');
});
it('keeps PDF hand rounding separate and reveals the source codes at encoding stage', () => {
  mount();
  fireEvent.change(screen.getByRole('combobox', { name: 'Signal source' }), {
    target: { value: 'pdf' },
  });
  expect(screen.queryAllByRole('spinbutton')).toHaveLength(0);
  fireEvent.click(screen.getByRole('button', { name: /^Binary encoding/ }));
  const rows = within(screen.getByRole('table')).getAllByRole('row');
  expect(rows).toHaveLength(7);
  expect(rows[5].textContent).toContain('0011');
  expect(rows[5].textContent).toContain('Unspecified');
  expect(screen.getByText(/round\(2.5\) = 2/)).toBeTruthy();
});
