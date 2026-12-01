// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { HashRouter } from 'react-router-dom';
import { App } from '../src/App';
import { switchLanguage } from './helpers';

const mount = (hash: string) => {
  window.location.hash = hash;
  return render(
    <HashRouter>
      <App />
    </HashRouter>,
  );
};
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('infolab.locale', 'en');
  window.scrollTo = vi.fn();
});
afterEach(cleanup);
const line = (text: string) =>
  screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === text);
const stage = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));

describe('Hamming lab', () => {
  it('walks through the corrected habr block and finds the PDF bit-11 error', () => {
    mount('#/labs/hamming');
    expect(screen.getByText(/So r = 5 and the block has n = 21 bits/)).toBeTruthy();
    stage(/^Insert parity bits/);
    expect(screen.getByText(/1, 2, 4, 8, 16/)).toBeTruthy();
    stage(/^Compute parity/);
    const matrix = screen.getByRole('table', { name: /Which positions/ });
    expect(within(matrix).getAllByRole('row')).toHaveLength(6);
    stage(/^Send and check/);
    expect(screen.getByRole('status').textContent).toContain('No error detected');
    fireEvent.click(screen.getByRole('button', { name: 'PDF: error in bit 11' }));
    expect(screen.getByText('Syndrome = sum of disagreeing checks: 1 + 2 + 8 = 11')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('position 11');
    expect(screen.getByText(/Recovered data · same as sent/)).toBeTruthy();
  });
  it('flips bits by clicking and is honest about two errors', () => {
    mount('#/labs/hamming');
    fireEvent.click(screen.getByRole('button', { name: '4 bits: 1011' }));
    stage(/^Send and check/);
    fireEvent.click(screen.getByRole('button', { name: 'Position 1, bit 0: flip it' }));
    fireEvent.click(screen.getByRole('button', { name: 'Position 2, bit 1: flip it' }));
    const status = screen.getByRole('status').textContent!;
    expect(status).toContain('flips position 3');
    expect(status).toContain('1, 2');
    expect(screen.getByText(/Recovered data · different from sent/)).toBeTruthy();
    switchLanguage('ru');
    expect(screen.getByRole('status').textContent).toContain('позицию 3');
    switchLanguage('uz');
    expect(screen.getByRole('status').textContent).toContain('3-o‘rinni');
  });
  it('validates the data word and encodes UTF-8 text with one error per block', () => {
    mount('#/labs/hamming');
    fireEvent.change(screen.getByRole('textbox', { name: 'Data bits (16 bits)' }), {
      target: { value: '10102' },
    });
    expect(screen.getByRole('alert').textContent).toContain('exactly 16');
    fireEvent.click(screen.getByRole('button', { name: 'Whole text (UTF-8)' }));
    expect(screen.getByText('4 bytes = 32 bits → 2 blocks × 21 bits = 42 bits sent')).toBeTruthy();
    expect(screen.getByText('Decoded with correction').nextSibling?.textContent).toBe('habr');
    expect(screen.getByText('Decoded without correction').nextSibling?.textContent).not.toBe(
      'habr',
    );
    fireEvent.change(screen.getByRole('textbox', { name: 'Text to send' }), {
      target: { value: 'Привет' },
    });
    expect(screen.getByText('Decoded with correction').nextSibling?.textContent).toBe('Привет');
  });
});

describe('Finite automata lab', () => {
  it('steps through the PDF example 1 trace and accepts 101101', () => {
    mount('#/labs/automata');
    expect(screen.getByText(/The machine starts in q0/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Read next symbol/ }));
    expect(screen.getByText(/Read “1”: q0 → q1 — the last symbol is 1\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Read everything' }));
    expect(screen.getByText('Read 6 of 6')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('Accepted');
  });
  it('rejects 110100 for even parity and shows the PDF correction', () => {
    mount('#/labs/automata');
    fireEvent.click(screen.getByRole('button', { name: /Even number of 1s/ }));
    fireEvent.click(screen.getByRole('button', { name: '110100' }));
    fireEvent.click(screen.getByRole('button', { name: 'Read everything' }));
    expect(screen.getByRole('status').textContent).toContain('Rejected');
    expect(screen.getAllByText(/three 1s, not four/).length).toBeGreaterThan(0);
  });
  it('compares starts-with-1 and ends-with-1 on 1010110 and validates input', () => {
    mount('#/labs/automata');
    fireEvent.click(screen.getByRole('button', { name: /Starts with 1/ }));
    fireEvent.click(screen.getByRole('button', { name: '1010110' }));
    const compare = screen.getByRole('heading', { name: /versus/ }).parentElement!;
    expect(compare.textContent).toContain('✓ accepted');
    expect(compare.textContent).toContain('✗ rejected');
    fireEvent.change(screen.getByRole('textbox', { name: /Input string/ }), {
      target: { value: '10a' },
    });
    expect(screen.getByRole('alert')).toBeTruthy();
    switchLanguage('ru');
    expect(screen.getByRole('alert').textContent).toContain('только символы 0 и 1');
  });
});

describe('Gray code lab', () => {
  it('shows the reflection for order 3 and the PDF value G(4) = 6', () => {
    mount('#/labs/gray');
    expect(screen.getByText('G(3) = 000, 001, 011, 010, 110, 111, 101, 100')).toBeTruthy();
    expect(line('G(4) = 6 = 110₂')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^n = 1/ }));
    expect(screen.getByText('G(1) = 0, 1')).toBeTruthy();
  });
  it('converts in both directions and validates input in every language', () => {
    mount('#/labs/gray');
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Number (decimal)' }), {
      target: { value: '9' },
    });
    expect(screen.getByRole('alert').textContent).toContain('from 0 to 7');
    switchLanguage('uz');
    expect(screen.getByRole('alert').textContent).toContain('0 dan 7 gacha');
    switchLanguage('en');
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Number (decimal)' }), {
      target: { value: '5' },
    });
    expect(line('G(5) = 7 = 111₂')).toBeTruthy();
    fireEvent.change(screen.getByRole('textbox', { name: 'Gray code (3 bits)' }), {
      target: { value: '111' },
    });
    expect(line('111 → 101₂ = 5')).toBeTruthy();
  });
});
