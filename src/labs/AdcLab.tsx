import { useMemo } from 'react';
import {
  defaultAdc,
  pdfExample,
  signal,
  simulateAdc,
  validateAdc,
  type AdcConfig,
} from '../algorithms/adc';
import type { Locale, TranslationKey } from '../i18n';
import { AdcChart } from './AdcChart';
export type AdcState = {
  mode: 'sine' | 'triangle' | 'pdf';
  frequency: string;
  amplitude: string;
  sampling: string;
  bits: string;
  stage: number;
  selected: number;
};
export const initialAdcState: AdcState = {
  mode: 'sine',
  frequency: String(defaultAdc.frequency),
  amplitude: String(defaultAdc.amplitude),
  sampling: String(defaultAdc.sampling),
  bits: String(defaultAdc.bits),
  stage: 0,
  selected: 0,
};
type T = (key: TranslationKey, params?: Record<string, string | number>) => string;
export function AdcLab({
  state,
  setState,
  t,
  language,
}: {
  state: AdcState;
  setState: (s: AdcState) => void;
  t: T;
  language: Locale;
}) {
  const pdf = state.mode === 'pdf';
  const config: AdcConfig = {
    wave: state.mode === 'triangle' ? 'triangle' : 'sine',
    frequency: Number(state.frequency),
    amplitude: Number(state.amplitude),
    sampling: Number(state.sampling),
    bits: Number(state.bits),
  };
  const valid =
    pdf ||
    ([state.frequency, state.amplitude, state.sampling, state.bits].every((s) => s.trim() !== '') &&
      validateAdc(config));
  const result = useMemo(
    () => (valid && !pdf ? simulateAdc(config) : null),
    [valid, pdf, state.mode, state.frequency, state.amplitude, state.sampling, state.bits],
  );
  const rows = pdf ? pdfExample() : (result?.samples ?? []);
  const selected = Math.min(state.selected, Math.max(0, rows.length - 1));
  const row = rows[selected];
  const format = (n: number) =>
    new Intl.NumberFormat(language, { maximumFractionDigits: 5 }).format(
      Math.abs(n) < 1e-12 ? 0 : n,
    );
  const curve = useMemo(
    () =>
      !pdf && valid
        ? Array.from({ length: 2049 }, (_, i) => ({
            time: i / 2048,
            value: signal(config, i / 2048),
          }))
        : [],
    [pdf, valid, state.mode, state.frequency, state.amplitude],
  );
  const levels = pdf
    ? [0, 1, 2, 3]
    : result
      ? Array.from(
          { length: Math.min(result.levels, 32) },
          (_, i) =>
            -5 +
            Math.round((i * (result.levels - 1)) / (Math.min(result.levels, 32) - 1)) * result.step,
        )
      : [];
  const update = (patch: Partial<AdcState>) => setState({ ...state, ...patch });
  const fields = [
    ['frequency', 'adc.frequency', '.1', '20', '.1'],
    ['amplitude', 'adc.amplitude', '0', '10', '.1'],
    ['sampling', 'adc.sampling', '1', '512', '1'],
    ['bits', 'adc.bits', '1', '12', '1'],
  ] as const;
  return (
    <section className="adc-lab" aria-label={t('adc.sim')}>
      <div className="panel adc-controls">
        <h2>{t('adc.sim')}</h2>
        <div className="adc-fields">
          <label>
            {t('adc.mode')}
            <select
              value={state.mode}
              onChange={(e) => update({ mode: e.target.value as AdcState['mode'], selected: 0 })}
            >
              <option value="sine">{t('adc.sine')}</option>
              <option value="triangle">{t('adc.triangle')}</option>
              <option value="pdf">{t('adc.pdf')}</option>
            </select>
          </label>
          {!pdf
            ? fields.map(([key, label, min, max, step]) => (
                <label key={key}>
                  {t(label)}
                  <input
                    type="number"
                    min={min}
                    max={max}
                    step={step}
                    value={state[key]}
                    aria-invalid={!valid}
                    onChange={(e) => update({ [key]: e.target.value, selected: 0 })}
                  />
                </label>
              ))
            : null}
          <button
            type="button"
            className="adc-reset"
            onClick={() => setState({ ...initialAdcState })}
          >
            {t('adc.reset')}
          </button>
        </div>
      </div>
      <div className="adc-stages" role="group" aria-label={t('adc.steps')}>
        {([0, 1, 2, 3] as const).map((n) => (
          <button
            type="button"
            key={n}
            aria-pressed={state.stage === n}
            onClick={() => update({ stage: n })}
          >
            {t(`adc.stage${n}`)}
          </button>
        ))}
      </div>
      <p className="adc-explanation" aria-live="polite">
        {t(pdf && state.stage < 2 ? 'adc.pdfStage' : `adc.explain${state.stage as 0 | 1 | 2 | 3}`)}
      </p>
      {!valid ? (
        <p role="alert" className="adc-warning">
          {t('adc.invalid')}
        </p>
      ) : (
        <>
          {pdf ? (
            <p className="adc-warning">{t('adc.pdfNote')}</p>
          ) : (
            <>
              <p>{t('adc.mapping', { levels: result!.levels, step: format(result!.step) })}</p>
              <p className="adc-fine">{t('adc.rangeNote')}</p>
            </>
          )}
          {result?.aliasing ? (
            <p role="status" className="adc-warning">
              {t('adc.alias')}
            </p>
          ) : null}
          {rows.some((r) => r.clipped) ? (
            <p role="status" className="adc-warning">
              {t('adc.clipping', { count: rows.filter((r) => r.clipped).length })}
            </p>
          ) : null}
          <div className="panel adc-plot">
            <AdcChart
              curve={curve}
              samples={rows}
              stage={state.stage}
              selected={selected}
              pdf={pdf}
              levels={levels}
              label={t('adc.chart')}
              xLabel={t(pdf ? 'adc.index' : 'adc.time')}
              yLabel={t('adc.voltage')}
              originalLabel={t('adc.sampleLegend')}
              quantizedLabel={t('adc.quantLegend')}
              levelLabel={t('adc.levels')}
            />
            <div className="adc-legend">
              {state.stage >= 1 || pdf ? <span>{t('adc.sampleLegend')}</span> : null}
              {state.stage >= 2 ? <span>{t('adc.quantLegend')}</span> : null}
              {state.stage >= 2 ? <span>┄ {t('adc.levels')}</span> : null}
            </div>
            {state.stage >= 2 && result && result.levels > 32 ? (
              <p className="adc-fine">{t('adc.levelLimit', { shown: 32, total: result.levels })}</p>
            ) : null}
          </div>
          {state.stage >= 1 || pdf ? (
            <>
              <label className="adc-inspect">
                {t('adc.select', { number: selected + 1 })}
                <input
                  type="range"
                  min="0"
                  max={rows.length - 1}
                  value={selected}
                  onChange={(e) => update({ selected: Number(e.target.value) })}
                />
              </label>
              {state.stage >= 3 ? (
                <p className="adc-reading" aria-live="polite">
                  {t('adc.reading', {
                    number: selected + 1,
                    value: format(row.value),
                    quantized: format(row.quantized),
                    code: row.code,
                    error: format(row.error),
                  })}
                </p>
              ) : null}
            </>
          ) : null}
          <div className="adc-table-wrap" tabIndex={0} role="region" aria-label={t('adc.table')}>
            <table>
              <caption>
                {t('adc.result', { count: rows.length, bits: pdf ? 4 : config.bits })} ·{' '}
                {t('adc.table')}
              </caption>
              <thead>
                <tr>
                  {[
                    'adc.index',
                    'adc.time',
                    'adc.original',
                    'adc.quantized',
                    'adc.code',
                    'adc.error',
                  ].map((key) => (
                    <th scope="col" key={key}>
                      {t(key as TranslationKey)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((sample, i) => (
                  <tr key={i} className={i === selected ? 'is-selected' : ''}>
                    <th scope="row">{i + 1}</th>
                    <td>{sample.time === null ? t('adc.noTime') : format(sample.time)}</td>
                    <td>{state.stage >= 1 || pdf ? format(sample.value) : '—'}</td>
                    <td>
                      {state.stage >= 2 ? (
                        <>
                          {format(sample.quantized)}{' '}
                          {sample.clipped ? <strong>{t('adc.clipped')}</strong> : null}
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <code>{state.stage >= 3 ? sample.code : '—'}</code>
                    </td>
                    <td>{state.stage >= 2 ? format(sample.error) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {state.stage < 3 ? <p className="adc-fine">{t('adc.before')}</p> : null}
        </>
      )}
      <details className="panel adc-theory">
        <summary>{t('adc.steps')}</summary>
        <p>{t('adc.theorem')}</p>
      </details>
    </section>
  );
}
