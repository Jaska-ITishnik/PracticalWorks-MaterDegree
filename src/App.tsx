import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Home } from './components/Home';
import { LabPage } from './components/LabPage';
import { LanguageSwitch } from './components/LanguageSwitch';
import { labs, type LabSlug } from './content/labs';
import {
  checkLocales,
  loadLocale,
  saveLocale,
  translate,
  type Locale,
  type Translate,
} from './i18n';
import { AdcLab, initialAdcState } from './labs/AdcLab';
import { AutomataLab, initialAutomataState } from './labs/AutomataLab';
import { GrayLab, initialGrayState } from './labs/GrayLab';
import { HammingLab, initialHammingState } from './labs/HammingLab';
import { HuffmanLab, initialHuffmanState } from './labs/HuffmanLab';
import { InformationLab, initialInformationState } from './labs/InformationLab';
import { ShannonFanoLab, initialFanoState } from './labs/ShannonFanoLab';

export function App() {
  // Simulation state lives here so it survives route and language changes.
  const [adcState, setAdcState] = useState(initialAdcState);
  const [informationState, setInformationState] = useState(initialInformationState);
  const [fanoState, setFanoState] = useState(initialFanoState);
  const [huffmanState, setHuffmanState] = useState(initialHuffmanState);
  const [hammingState, setHammingState] = useState(initialHammingState);
  const [automataState, setAutomataState] = useState(initialAutomataState);
  const [grayState, setGrayState] = useState(initialGrayState);
  const [language, setLanguage] = useState<Locale>(loadLocale);
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(location.pathname);
  const t: Translate = (key, params) => translate(language, key, params);

  useEffect(() => {
    document.documentElement.lang = language;
    saveLocale(language);
    const lab = labs.find((l) => location.pathname === `/labs/${l.slug}`);
    document.title = `${lab ? t(`${lab.slug}.title`) : t('home')} · InfoLab`;
  }, [language, location.pathname]);

  useEffect(() => {
    setMenu(false);
    if (previousPath.current !== location.pathname) {
      main.current?.focus();
      window.scrollTo(0, 0);
      previousPath.current = location.pathname;
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!menu) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(false);
        document.getElementById('menu-toggle')?.focus();
      }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menu]);

  if (import.meta.env.DEV) {
    const errors = checkLocales();
    if (errors.length) throw new Error(errors.join('\n'));
  }

  const simulators: Record<LabSlug, ReactNode> = {
    adc: <AdcLab state={adcState} setState={setAdcState} t={t} language={language} />,
    information: (
      <InformationLab
        state={informationState}
        setState={setInformationState}
        t={t}
        language={language}
      />
    ),
    'shannon-fano': (
      <ShannonFanoLab state={fanoState} setState={setFanoState} t={t} language={language} />
    ),
    huffman: (
      <HuffmanLab state={huffmanState} setState={setHuffmanState} t={t} language={language} />
    ),
    hamming: (
      <HammingLab state={hammingState} setState={setHammingState} t={t} language={language} />
    ),
    automata: <AutomataLab state={automataState} setState={setAutomataState} t={t} />,
    gray: <GrayLab state={grayState} setState={setGrayState} t={t} />,
  };

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        {t('skip')}
      </a>
      <header className="topbar">
        <Link className="brand" to="/" aria-label="InfoLab">
          <span className="brand-mark" aria-hidden="true">
            iL
          </span>
          Info<span>Lab</span>
        </Link>
        <div className="header-tools">
          <LanguageSwitch language={language} onChange={setLanguage} t={t} />
          <button
            id="menu-toggle"
            className="menu-toggle"
            aria-controls="navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <span aria-hidden="true">{menu ? '×' : '☰'}</span>
            <span className="sr-only">{menu ? t('close') : t('menu')}</span>
          </button>
        </div>
      </header>
      <div className="workspace">
        <aside className={menu ? 'sidebar is-open' : 'sidebar'} id="navigation">
          <NavLink className="home-link" to="/" end>
            {t('home')}
          </NavLink>
          <p className="nav-label">{t('labs')}</p>
          <nav aria-label={t('labs')}>
            {labs.map((lab) => (
              <NavLink key={lab.slug} to={`/labs/${lab.slug}`} className={`accent-${lab.number}`}>
                <span className="nav-number">{lab.number}</span> {t(`${lab.slug}.title`)}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main id="main" ref={main} tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Home t={t} />} />
            {labs.map((lab) => (
              <Route
                key={lab.slug}
                path={`/labs/${lab.slug}`}
                element={<LabPage lab={lab} t={t} simulator={simulators[lab.slug]} />}
              />
            ))}
            <Route
              path="*"
              element={
                <section className="panel">
                  <h1>{t('notFound')}</h1>
                  <p>{t('notFoundText')}</p>
                  <Link to="/">{t('back')}</Link>
                </section>
              }
            />
          </Routes>
          <footer>
            {t('footer')}
            <span>InfoLab · 2026</span>
          </footer>
        </main>
      </div>
    </>
  );
}
