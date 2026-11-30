import type { KeyboardEvent, ReactNode } from 'react';
import type { Translate } from '../../i18n';

/**
 * Small presentational building blocks shared by the lab simulators.
 * They hold no simulation state of their own.
 */

export type StageInfo = { title: string; hint: string };

/** Numbered stage selector with previous/next buttons. ← and → move between stages. */
export function Stepper({
  stages,
  current,
  onChange,
  label,
  t,
}: {
  stages: StageInfo[];
  current: number;
  onChange: (stage: number) => void;
  label: string;
  t: Translate;
}) {
  const last = stages.length - 1;
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight' && current < last) onChange(current + 1);
    else if (event.key === 'ArrowLeft' && current > 0) onChange(current - 1);
    else return;
    event.preventDefault();
  };
  return (
    <div className="stepper" onKeyDown={onKeyDown}>
      <ol className="stepper-track" role="group" aria-label={label}>
        {stages.map((stage, index) => (
          <li
            key={stage.title}
            className={index < current ? 'is-done' : index === current ? 'is-current' : ''}
          >
            <button
              type="button"
              aria-pressed={index === current}
              aria-current={index === current ? 'step' : undefined}
              onClick={() => onChange(index)}
            >
              <span className="stepper-dot" aria-hidden="true">
                {index < current ? '✓' : index + 1}
              </span>
              <span className="stepper-text">
                <strong>{stage.title}</strong>
                <small>{stage.hint}</small>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="stepper-nav">
        <button
          type="button"
          className="btn"
          disabled={current === 0}
          onClick={() => onChange(current - 1)}
        >
          ← {t('prevStep')}
        </button>
        <span className="stepper-count">
          {t('stepOf', { n: current + 1, total: stages.length })}
        </span>
        <button
          type="button"
          className="btn btn-accent"
          disabled={current === last}
          onClick={() => onChange(current + 1)}
        >
          {t('nextStep')} →
        </button>
      </div>
    </div>
  );
}

/** Explanation of the current stage, announced politely to screen readers. */
export function StageNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="stage-note" aria-live="polite">
      <span className="stage-note-title">{title}</span>
      <p>{children}</p>
    </div>
  );
}

export type Metric = { label: string; value: ReactNode; hint?: string; muted?: boolean };

export function Metrics({ items, label }: { items: Metric[]; label: string }) {
  return (
    <dl className="metrics" aria-label={label}>
      {items.map((item) => (
        <div key={item.label} className={item.muted ? 'metric is-muted' : 'metric'}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
          {item.hint ? <small>{item.hint}</small> : null}
        </div>
      ))}
    </dl>
  );
}

/** Coloured message box. The icon is text, so meaning does not rely on colour. */
export function Callout({
  tone,
  title,
  children,
  role,
}: {
  tone: 'info' | 'warn' | 'error' | 'success';
  title?: string;
  children: ReactNode;
  role?: 'alert' | 'status';
}) {
  const icon = { info: 'i', warn: '!', error: '×', success: '✓' }[tone];
  return (
    <div className={`callout is-${tone}`} role={role}>
      <span className="callout-icon" aria-hidden="true">
        {icon}
      </span>
      <div>
        {title ? <strong>{title}</strong> : null}
        <p>{children}</p>
      </div>
    </div>
  );
}

/** Collapsible section for exact rules, limits and PDF discrepancy notes. */
export function Details({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="lab-details">
      <summary>{summary}</summary>
      <div className="lab-details-body">{children}</div>
    </details>
  );
}
