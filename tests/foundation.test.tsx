// @vitest-environment jsdom
import React from 'react';
import {afterEach,beforeEach,describe,it,expect,vi} from 'vitest';
import {render,screen,fireEvent,cleanup,within} from '@testing-library/react';
import {HashRouter} from 'react-router-dom';
import {App} from '../src/App';
import {labs} from '../src/content/labs';
beforeEach(()=>{window.location.hash='#/';localStorage.clear();window.scrollTo=vi.fn();});
afterEach(cleanup);
const mount=()=>render(<HashRouter><App/></HashRouter>);
describe('foundation interactions',()=>{
 it('renders seven distinct introductions without simulated outputs',async()=>{mount();expect(screen.getAllByText('Mavzuni ochish').length).toBe(7);for(const lab of labs){fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link',{name:new RegExp('^'+lab.number+' ')}));await screen.findByText(new RegExp('PDF sahifalari: '+lab.pages));if(lab.slug==='adc')expect(screen.getByRole('heading',{name:'ADC tajribasi'})).toBeTruthy();else if(lab.slug==='information')expect(screen.getByRole('heading',{name:'A · Diskret taqsimot entropiyasi'})).toBeTruthy();else if(lab.slug==='shannon-fano')expect(screen.getByRole('heading',{name:'Shennon–Fano konstruktori'})).toBeTruthy();else if(lab.slug==='huffman')expect(screen.getByRole('heading',{name:'Xaffman: eng kichiklarni birlashtirish'})).toBeTruthy();else expect(screen.getByRole('heading',{name:'Simulyator ishlab chiqilmoqda'})).toBeTruthy();expect(window.location.hash).toBe('#/labs/'+lab.slug);}});
 it('preserves route and per-lab notes across all languages and navigation',async()=>{mount();fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link',{name:/^01 /}));const input=await screen.findByRole('textbox');fireEvent.change(input,{target:{value:'Retain this learning question'}});for(const lang of ['en','ru','uz']){fireEvent.change(screen.getByRole('combobox',{name:/Til|Language|Язык/}),{target:{value:lang}});expect(document.documentElement.lang).toBe(lang);expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('Retain this learning question');expect(window.location.hash).toBe('#/labs/adc');expect(localStorage.getItem('infolab.locale')).toBe(lang);}fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link',{name:/^02 /}));await screen.findByText('Entropiya va o‘zaro axborotni ehtimolliklar orqali tushuning.');fireEvent.click(within(screen.getAllByRole('navigation')[0]).getByRole('link',{name:/^01 /}));expect((await screen.findByRole('textbox') as HTMLTextAreaElement).value).toBe('Retain this learning question');});
 it('toggles mobile navigation and closes it with Escape',()=>{mount();const button=screen.getByRole('button',{name:'Menyuni ochish'});fireEvent.click(button);expect(button.getAttribute('aria-expanded')).toBe('true');fireEvent.keyDown(window,{key:'Escape'});expect(button.getAttribute('aria-expanded')).toBe('false');});
 it('handles unknown routes and stored language',async()=>{localStorage.setItem('infolab.locale','ru');window.location.hash='#/unknown';mount();expect(await screen.findByRole('heading',{name:'Страница не найдена'})).toBeTruthy();expect(document.documentElement.lang).toBe('ru');});
});
