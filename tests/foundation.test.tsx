// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { HashRouter } from 'react-router-dom';
import { App } from '../src/App';
import { labs } from '../src/content/labs';
import { switchLanguage } from './helpers';
beforeEach(() => {
  window.location.hash = '#/';
  localStorage.clear();
  window.scrollTo = vi.fn();
});
afterEach(cleanup);
const mount = () =>
  render(
    <HashRouter>
      <App />
    </HashRouter>,
  );
const nav = () => within(screen.getAllByRole('navigation')[0]);
describe('foundation interactions', () => {
  it('shows the course map with all seven labs', () => {
    mount();
    expect(screen.getAllByText('Mavzuni ochish').length).toBe(7);
    expect(screen.getByText('7 ta amaliy ish')).toBeTruthy();
  });
  it('opens every lab with a lesson introduction before the experiment', async () => {
    mount();
    for (const lab of labs) {
      fireEvent.click(nav().getByRole('link', { name: new RegExp('^' + lab.number + ' ') }));
      await screen.findByText(new RegExp('PDF sahifalari: ' + lab.pages));
      expect(screen.getByRole('heading', { name: 'Asosiy g‘oya' })).toBeTruthy();
      expect(screen.getByRole('heading', { name: 'Bu ishda nimani o‘rganasiz' })).toBeTruthy();
      expect(screen.getByText(lab.formula)).toBeTruthy();
      if (lab.slug === 'adc')
        expect(screen.getByRole('heading', { name: 'ADC tajribasi' })).toBeTruthy();
      else if (lab.slug === 'information')
        expect(
          screen.getByRole('heading', { name: 'A · Diskret taqsimot entropiyasi' }),
        ).toBeTruthy();
      else if (lab.slug === 'shannon-fano')
        expect(screen.getByRole('heading', { name: 'Shennon–Fano konstruktori' })).toBeTruthy();
      else if (lab.slug === 'huffman')
        expect(
          screen.getByRole('heading', { name: 'Xaffman: eng kichiklarni birlashtirish' }),
        ).toBeTruthy();
      else if (lab.slug === 'hamming')
        expect(screen.getByRole('heading', { name: 'Xemming kodi tajribasi' })).toBeTruthy();
      else if (lab.slug === 'automata')
        expect(screen.getByRole('heading', { name: 'Chekli avtomat simulyatori' })).toBeTruthy();
      else expect(screen.getByRole('heading', { name: 'Grey kodi tadqiqotchisi' })).toBeTruthy();
      expect(screen.getByText('Tajribani boshlash')).toBeTruthy();
      expect(window.location.hash).toBe('#/labs/' + lab.slug);
    }
  });
  it('switches language without losing the route or simulator input', async () => {
    mount();
    fireEvent.click(nav().getByRole('link', { name: /^01 / }));
    const amplitude = await screen.findByRole('spinbutton', { name: /Amplituda/ });
    fireEvent.change(amplitude, { target: { value: '3.5' } });
    for (const [lang, heading] of [
      ['en', 'The big idea'],
      ['ru', 'Главная идея'],
      ['uz', 'Asosiy g‘oya'],
    ]) {
      switchLanguage(lang);
      expect(document.documentElement.lang).toBe(lang);
      expect(screen.getByRole('heading', { name: heading })).toBeTruthy();
      expect(
        screen.getByRole('button', { pressed: true, name: /O‘zbekcha|English|Русский/ }),
      ).toBeTruthy();
      expect(
        (screen.getByRole('spinbutton', { name: /Amplitu|Амплитуда/ }) as HTMLInputElement).value,
      ).toBe('3.5');
      expect(window.location.hash).toBe('#/labs/adc');
      expect(localStorage.getItem('infolab.locale')).toBe(lang);
    }
    fireEvent.click(nav().getByRole('link', { name: /^02 / }));
    await screen.findByText('Entropiyani bitlarda qanday hisoblash');
    fireEvent.click(nav().getByRole('link', { name: /^01 / }));
    expect(
      ((await screen.findByRole('spinbutton', { name: /Amplituda/ })) as HTMLInputElement).value,
    ).toBe('3.5');
  });
  it('toggles mobile navigation and closes it with Escape', () => {
    mount();
    const button = screen.getByRole('button', { name: 'Menyuni ochish' });
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });
  it('handles unknown routes and stored language', async () => {
    localStorage.setItem('infolab.locale', 'ru');
    window.location.hash = '#/unknown';
    mount();
    expect(await screen.findByRole('heading', { name: 'Страница не найдена' })).toBeTruthy();
    expect(document.documentElement.lang).toBe('ru');
  });
});
