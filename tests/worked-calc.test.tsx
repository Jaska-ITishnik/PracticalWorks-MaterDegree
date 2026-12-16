// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { HashRouter } from 'react-router-dom';
import { App } from '../src/App';
import { labs } from '../src/content/labs';
import { dictionaries } from '../src/i18n';
import { switchLanguage } from './helpers';

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('infolab.locale', 'en');
  window.scrollTo = vi.fn();
});
afterEach(cleanup);
const mount = (hash: string) => {
  window.location.hash = hash;
  return render(
    <HashRouter>
      <App />
    </HashRouter>,
  );
};

it('shows "why / real-life example / benefit" at the start of every lab in all languages', () => {
  for (const lab of labs) {
    mount(`#/labs/${lab.slug}`);
    for (const language of ['uz', 'ru', 'en'] as const) {
      switchLanguage(language);
      const d = dictionaries[language];
      expect(screen.getByRole('heading', { name: d.whyTitle })).toBeTruthy();
      for (const [heading, part] of [
        [d.whyNeed, 'need'],
        [d.whyExample, 'example'],
        [d.whyBenefit, 'benefit'],
      ] as const) {
        expect(screen.getByRole('heading', { name: heading })).toBeTruthy();
        expect(screen.getByText(d[`${lab.slug}.${part}`])).toBeTruthy();
      }
    }
    cleanup();
  }
});

it('ADC: works out the midpoint sample exactly as the quantizer does', () => {
  mount('#/labs/adc');
  fireEvent.click(screen.getByRole('button', { name: /Next step/ }));
  expect(screen.getByText('t = 0 / 16')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /Next step/ }));
  expect(screen.getByText('N = 16')).toBeTruthy();
  expect(screen.getByText('k = 8')).toBeTruthy();
  // (0 + 5) / (10/15) = 7.5 exactly: the halfway note, never "level 8 is closer".
  expect(screen.getByText(/exactly halfway between levels 7 and 8/)).toBeTruthy();
  expect(screen.queryByText(/level 8 is closer/)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Next step/ }));
  expect(screen.getByText('1000₂')).toBeTruthy();
  expect(screen.getAllByText('16 × 4').length).toBeGreaterThan(0);
  expect(screen.getByText('64 bits')).toBeTruthy();
});

it('Shannon–Fano: compares the PDF fixture with a 3-bit fixed-length code', () => {
  mount('#/labs/shannon-fano');
  fireEvent.click(screen.getByRole('button', { name: 'Show all splits' }));
  expect(screen.getByText('Calculation step by step')).toBeTruthy();
  expect(screen.getByText(/48 − 44 = 4 bits saved/)).toBeTruthy();
  expect(screen.getByText('η = 100 %, overhead: L − H = 0 bits/symbol')).toBeTruthy();
});

it('Huffman: storage arithmetic adds header, table and packed payload', () => {
  mount('#/labs/huffman');
  fireEvent.click(screen.getByRole('button', { name: 'Show all merges' }));
  expect(screen.getByText('15 + 8 · 10')).toBeTruthy();
  expect(screen.getByText('95 bytes')).toBeTruthy();
  expect(screen.getByText(/The file got larger/)).toBeTruthy();
});

it('Hamming: syndrome of the PDF error is the sum of the failed checks', () => {
  mount('#/labs/hamming');
  fireEvent.click(screen.getByRole('button', { name: /Send and check/ }));
  fireEvent.click(screen.getByRole('button', { name: 'PDF: error in bit 11' }));
  expect(screen.getByText('S = 1 + 2 + 8 = 11 = 1011₂')).toBeTruthy();
  switchLanguage('ru');
  expect(screen.getByText('Расчёт по шагам')).toBeTruthy();
  expect(screen.getByText('S = 1 + 2 + 8 = 11 = 1011₂')).toBeTruthy();
});
