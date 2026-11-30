// @vitest-environment jsdom
import React from 'react';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { switchLanguage } from './helpers';
import { HashRouter } from 'react-router-dom';
import { App } from '../src/App';
beforeEach(() => {
  window.location.hash = '#/labs/shannon-fano';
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
it('reveals construction incrementally and encodes/decodes the PDF fixture', () => {
  mount();
  expect(screen.getByText('Split 0/7')).toBeTruthy();
  expect(screen.queryByLabelText('Bits to decode with the current tree')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Next split' }));
  expect(screen.getByText('Split 1/7')).toBeTruthy();
  expect(screen.getByText(/Group root: 0/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Show all splits' }));
  expect(screen.getByText('H = 2.75 bits/symbol')).toBeTruthy();
  expect(screen.getByText('Payload: 44 bits')).toBeTruthy();
  expect(screen.getByText('Original message recovered.')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Bits to decode with the current tree'), {
    target: { value: '1' },
  });
  expect(screen.getByRole('alert').textContent).toContain('inside a code');
  fireEvent.click(screen.getByRole('button', { name: 'Restore encoded stream' }));
  expect(screen.queryByRole('alert')).toBeNull();
});
it('handles empty, single symbol and length validation with real results', () => {
  mount();
  fireEvent.change(screen.getByLabelText('Text to encode'), { target: { value: '' } });
  expect(screen.getByText(/Empty text has a 0-bit payload/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Text to encode'), { target: { value: '😀😀😀' } });
  expect(screen.getByText('Payload: 3 bits')).toBeTruthy();
  expect(screen.getByText('L = Σpℓ = 1 bits/symbol')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Text to encode'), {
    target: { value: 'a'.repeat(2049) },
  });
  expect(screen.getByRole('alert').textContent).toContain('2048');
  expect(screen.queryByText('Payload: 3 bits')).toBeNull();
});
it('preserves text, step and edited decoder stream across languages and routes', async () => {
  mount();
  fireEvent.change(screen.getByLabelText('Text to encode'), { target: { value: 'aab😀' } });
  fireEvent.click(screen.getByRole('button', { name: 'Next split' }));
  for (const l of ['uz', 'ru', 'en']) {
    switchLanguage(l);
    expect(document.documentElement.lang).toBe(l);
    expect(window.location.hash).toBe('#/labs/shannon-fano');
    expect(screen.getByDisplayValue('aab😀')).toBeTruthy();
    expect(screen.getAllByRole('status')[0].textContent).toContain('1/2');
  }
  fireEvent.click(screen.getByRole('button', { name: 'Show all splits' }));
  fireEvent.change(screen.getByLabelText('Bits to decode with the current tree'), {
    target: { value: 'x' },
  });
  switchLanguage('ru');
  expect(screen.getByRole('alert').textContent).toContain('только 0 и 1');
  fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link', { name: /^04 / }));
  await screen.findByRole('heading', { name: 'Хаффман: объединяйте наименьшие' });
  fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link', { name: /^03 / }));
  expect(await screen.findByDisplayValue('x')).toBeTruthy();
  expect(screen.getByDisplayValue('aab😀')).toBeTruthy();
});
