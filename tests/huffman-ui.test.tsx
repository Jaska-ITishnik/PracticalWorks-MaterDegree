// @vitest-environment jsdom
import React from 'react';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { switchLanguage } from './helpers';
import { HashRouter } from 'react-router-dom';
import { App } from '../src/App';
beforeEach(() => {
  window.location.hash = '#/labs/huffman';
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
it('identifies the two minima and supports forward, backward and restart', () => {
  mount();
  fireEvent.click(screen.getByRole('button', { name: 'PDF frequency example' }));
  expect(screen.getByText('Merge 0/9')).toBeTruthy();
  expect(screen.getByText('Next selection 1 ·')).toBeTruthy();
  expect(screen.getByText('Next selection 2 ·')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Next merge' }));
  expect(screen.getByText('Merge 1/9')).toBeTruthy();
  expect(screen.getByText(/1 \+ 1 = 2/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Previous step' }));
  expect(screen.getByText('Merge 0/9')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Show all merges' }));
  expect(screen.getByText('Payload: 140 bits')).toBeTruthy();
  expect(screen.getByText('Original message recovered.')).toBeTruthy();
  expect(screen.getByText(/metadata: 95 bytes.*total: 113 bytes/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Restart merges' }));
  expect(screen.getByText('Merge 0/9')).toBeTruthy();
  expect(screen.queryByLabelText('Bits to decode with the current tree')).toBeNull();
});
it('handles empty, singleton, invalid input and comparison on the same text', () => {
  mount();
  fireEvent.change(screen.getByLabelText('Text for Huffman coding'), { target: { value: '' } });
  expect(screen.getByText(/Empty text has a 0-bit payload/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Text for Huffman coding'), { target: { value: '😀😀' } });
  expect(screen.getByText('Payload: 2 bits')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Bits to decode with the current tree'), {
    target: { value: '1' },
  });
  expect(screen.getByRole('alert')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Example: 35,17,17,16,15' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show all merges' }));
  expect(screen.getByText(/Shannon–Fano L = 2.31, Huffman L = 2.3 bits/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Text for Huffman coding'), {
    target: { value: 'a'.repeat(2049) },
  });
  expect(screen.getByRole('alert').textContent).toContain('2048');
});
it('preserves active text, merge cursor and decoder edits through locales and routes', async () => {
  mount();
  fireEvent.change(screen.getByLabelText('Text for Huffman coding'), {
    target: { value: 'aab😀' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Next merge' }));
  for (const l of ['uz', 'ru', 'en']) {
    switchLanguage(l);
    expect(document.documentElement.lang).toBe(l);
    expect(window.location.hash).toBe('#/labs/huffman');
    expect(screen.getByDisplayValue('aab😀')).toBeTruthy();
    expect(screen.getAllByRole('status')[0].textContent).toContain('1/2');
  }
  fireEvent.click(screen.getByRole('button', { name: 'Show all merges' }));
  fireEvent.change(screen.getByLabelText('Bits to decode with the current tree'), {
    target: { value: 'x' },
  });
  switchLanguage('ru');
  expect(screen.getByRole('alert').textContent).toContain('только 0 и 1');
  fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link', { name: /^05 / }));
  await screen.findByRole('heading', { name: 'Эксперимент с кодом Хэмминга' });
  fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link', { name: /^04 / }));
  expect(await screen.findByDisplayValue('x')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Восстановить закодированный поток' }));
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByText('Исходный текст восстановлен.')).toBeTruthy();
});
