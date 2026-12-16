import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { labs, type Lab } from '../content/labs';
import type { Translate } from '../i18n';
import { LabArt } from './LabArt';

/**
 * Every lab page follows the same lesson order:
 * header → big idea (plain words + picture + key formula) → experiment → next lab.
 */
export function LabPage({ lab, t, simulator }: { lab: Lab; t: Translate; simulator: ReactNode }) {
  const index = labs.indexOf(lab);
  const previous = labs[index - 1];
  const next = labs[index + 1];
  return (
    <article className={`lab-page accent-${lab.number}`}>
      <Link className="back" to="/">
        ← {t('back')}
      </Link>
      <header className="lab-header">
        <div className="lab-meta">
          <span className="eyebrow">{t('lab', { number: lab.number })}</span>
          <span className="pdf-ref">{t('source', { pages: lab.pages })}</span>
        </div>
        <h1>{t(`${lab.slug}.title`)}</h1>
        <p className="lead">{t(`${lab.slug}.description`)}</p>
      </header>

      <section className="motivation" aria-labelledby={`why-${lab.slug}`}>
        <h2 id={`why-${lab.slug}`}>{t('whyTitle')}</h2>
        <div className="motivation-grid">
          {(
            [
              ['need', 'whyNeed', '?'],
              ['example', 'whyExample', '◉'],
              ['benefit', 'whyBenefit', '✓'],
            ] as const
          ).map(([part, heading, icon]) => (
            <div className={`motivation-card is-${part}`} key={part}>
              <h3>
                <span className="motivation-icon" aria-hidden="true">
                  {icon}
                </span>
                {t(heading)}
              </h3>
              <p>{t(`${lab.slug}.${part}`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lesson-intro" aria-labelledby={`idea-${lab.slug}`}>
        <div className="lesson-text">
          <h2 id={`idea-${lab.slug}`}>{t('ideaTitle')}</h2>
          <p className="idea">{t(`${lab.slug}.concept`)}</p>
          <h3>{t('learnTitle')}</h3>
          <ol className="learn-list">
            {(['1', '2', '3'] as const).map((n) => (
              <li key={n}>{t(`${lab.slug}.learn${n}`)}</li>
            ))}
          </ol>
          <a
            className="button primary"
            href={`#sim-${lab.slug}`}
            onClick={jumpTo(`sim-${lab.slug}`)}
          >
            {t('tryIt')} <span aria-hidden="true">↓</span>
          </a>
        </div>
        <figure className="lesson-figure">
          <LabArt slug={lab.slug} />
          <figcaption>
            <span>{t('formulaTitle')}</span>
            <code>{lab.formula}</code>
          </figcaption>
        </figure>
      </section>

      <div className="simulator" id={`sim-${lab.slug}`} tabIndex={-1}>
        {simulator}
      </div>

      <nav className="lab-pagination" aria-label={t('labs')}>
        {previous ? (
          <Link to={`/labs/${previous.slug}`} className="page-card">
            <span>← {t('previous')}</span>
            <strong>{t(`${previous.slug}.title`)}</strong>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/labs/${next.slug}`} className="page-card is-next">
            <span>{t('next')} →</span>
            <strong>{t(`${next.slug}.title`)}</strong>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}

function jumpTo(id: string) {
  return (event: React.MouseEvent) => {
    event.preventDefault();
    const target = document.getElementById(id);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    target?.focus({ preventScroll: true });
  };
}
