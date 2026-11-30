import { Link } from 'react-router-dom';
import { labs } from '../content/labs';
import type { Translate } from '../i18n';
import { LabArt } from './LabArt';

export function Home({ t }: { t: Translate }) {
  const ready = labs.filter((lab) => lab.status === 'ready').length;
  const scrollToLabs = (event: React.MouseEvent) => {
    event.preventDefault();
    const target = document.getElementById('lab-grid');
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth' });
    target?.focus();
  };
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{t('eyebrow')}</p>
          <h1>{t('hero')}</h1>
          <p className="lead">{t('intro')}</p>
          <a className="button primary" href="#lab-grid" onClick={scrollToLabs}>
            {t('browse')} <span aria-hidden="true">↓</span>
          </a>
        </div>
        <ol className="how-steps" aria-label={t('howTitle')}>
          {(['1', '2', '3', '4'] as const).map((n) => (
            <li key={n}>
              <span className="how-index" aria-hidden="true">
                {n}
              </span>
              <div>
                <strong>{t(`how${n}t`)}</strong>
                <span>{t(`how${n}`)}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="lab-section" id="lab-grid" tabIndex={-1} aria-labelledby="labs-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t('course')}</p>
            <h2 id="labs-heading">{t('labs')}</h2>
          </div>
          <span className="count">{t('progress', { done: ready, total: labs.length })}</span>
        </div>
        <div className="lab-grid">
          {labs.map((lab) => (
            <Link
              className={`lab-card accent-${lab.number}`}
              to={`/labs/${lab.slug}`}
              key={lab.slug}
            >
              <div className="card-art">
                <LabArt slug={lab.slug} />
              </div>
              <div className="card-body">
                <div className="card-top">
                  <span className="lab-number">{t('lab', { number: lab.number })}</span>
                  <StatusBadge status={lab.status} t={t} />
                </div>
                <h3>{t(`${lab.slug}.title`)}</h3>
                <p>{t(`${lab.slug}.description`)}</p>
                <span className="card-link">
                  {t('open')} <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export function StatusBadge({ status, t }: { status: 'ready' | 'soon'; t: Translate }) {
  return (
    <span className={`status-badge is-${status}`}>
      <span aria-hidden="true">{status === 'ready' ? '●' : '◌'}</span>
      {t(status)}
    </span>
  );
}
