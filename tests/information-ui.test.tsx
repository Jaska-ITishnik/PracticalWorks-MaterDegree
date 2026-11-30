// @vitest-environment jsdom
import React from 'react';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { switchLanguage } from './helpers';
import { HashRouter } from 'react-router-dom';
import { App } from '../src/App';
beforeEach(() => {
  window.location.hash = '#/labs/information';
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
it('shows both PDF results and known distribution presets', () => {
  mount();
  expect(screen.getByText('H(X) = 1.8464393447 bits')).toBeTruthy();
  expect(screen.getByText('I(X;Y) = 0.0072146185 bits')).toBeTruthy();
  fireEvent.change(screen.getByRole('combobox', { name: 'Distribution preset' }), {
    target: { value: 'certain' },
  });
  expect(screen.getByText('H(X) = 0 bits')).toBeTruthy();
  fireEvent.change(screen.getByRole('combobox', { name: 'Distribution preset' }), {
    target: { value: 'equal' },
  });
  expect(screen.getByText('H(X) = 2 bits')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Independent example' }));
  expect(screen.getByText('I(X;Y) = 0 bits')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Identical X and Y' }));
  expect(screen.getByText('I(X;Y) = 1 bits')).toBeTruthy();
});
it('preserves edited names, paired observations and results through all locales and navigation', async () => {
  mount();
  fireEvent.change(screen.getByLabelText('Outcome name 1'), { target: { value: 'My outcome' } });
  fireEvent.change(screen.getByLabelText('X observations'), { target: { value: 'A,A,B,B' } });
  fireEvent.change(screen.getByLabelText('Y observations'), { target: { value: 'yes,yes,no,no' } });
  for (const l of ['uz', 'ru', 'en']) {
    switchLanguage(l);
    expect(document.documentElement.lang).toBe(l);
    expect(window.location.hash).toBe('#/labs/information');
    expect(screen.getByDisplayValue('My outcome')).toBeTruthy();
    expect(screen.getByDisplayValue('A,A,B,B')).toBeTruthy();
    expect(screen.getByDisplayValue('yes,yes,no,no')).toBeTruthy();
    expect(screen.getAllByRole('status').every((e) => !e.textContent?.includes('{'))).toBe(true);
  }
  expect(screen.getByText('I(X;Y) = 1 bits')).toBeTruthy();
  fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link', { name: /^03 / }));
  await screen.findByRole('heading', { name: 'Shannon–Fano construction' });
  fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link', { name: /^02 / }));
  expect(await screen.findByDisplayValue('My outcome')).toBeTruthy();
});
it('validates independently without rendering stale results', () => {
  mount();
  fireEvent.change(screen.getByLabelText('Probability 1'), { target: { value: '' } });
  expect(screen.getByRole('alert').textContent).toContain('finite number');
  expect(screen.queryByText('H(X) = 1.8464393447 bits')).toBeNull();
  expect(screen.getByText('I(X;Y) = 0.0072146185 bits')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Y observations'), { target: { value: '0' } });
  expect(screen.getAllByRole('alert')).toHaveLength(2);
  expect(screen.queryByText('I(X;Y) = 0.0072146185 bits')).toBeNull();
  switchLanguage('ru');
  expect(
    screen.getAllByRole('alert').every((e) => /вероятность|должны/.test(e.textContent ?? '')),
  ).toBe(true);
});
it('adds/removes outcomes and handles duplicate names and bad sums', () => {
  mount();
  fireEvent.click(screen.getByRole('button', { name: 'Add outcome' }));
  fireEvent.change(screen.getByLabelText('Outcome name 5'), { target: { value: 'A' } });
  expect(screen.getByRole('alert').textContent).toContain('unique');
  fireEvent.click(screen.getByRole('button', { name: 'Remove outcome 5' }));
  expect(screen.queryByRole('alert')).toBeNull();
  fireEvent.change(screen.getByLabelText('Probability 1'), { target: { value: '.5' } });
  expect(screen.getByRole('alert').textContent).toContain('sum to 1');
});
