import { useMemo } from 'react';
import {
  defaultAdc,
  inputRange,
  pdfExample,
  signal,
  simulateAdc,
  validateAdc,
  type AdcConfig,
} from '../algorithms/adc';
import { Callout, Details, Metrics, StageNote, Stepper } from '../components/lab/LabKit';
import type { Locale, Translate, TranslationKey } from '../i18n';
import { AdcChart, type Level } from './AdcChart';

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

const MAX_LEVEL_LINES = 32;
const fields = [
  { key: 'frequency', label: 'adc.frequency', min: 0.1, max: 20, step: 0.1 },
  { key: 'amplitude', label: 'adc.amplitude', min: 0, max: 10, step: 0.1 },
  { key: 'sampling', label: 'adc.sampling', min: 1, max: 512, step: 1 },
  { key: 'bits', label: 'adc.bits', min: 1, max: 12, step: 1 },
] as const;

export function AdcLab({
  state,
  setState,
  t,
  language,
}: {
  state: AdcState;
  setState: (s: AdcState) => void;
  t: Translate;
  language: Locale;
}) {
  const pdf = state.mode === 'pdf';
  const stage = state.stage;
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
  const deps = [valid, pdf, state.mode, state.frequency, state.amplitude, state.sampling];
  const result = useMemo(() => (valid && !pdf ? simulateAdc(config) : null), [...deps, state.bits]);
  const curve = useMemo(
    () =>
      !pdf && valid
        ? Array.from({ length: 1025 }, (_, i) => ({
            time: i / 1024,
            value: signal(config, i / 1024),
          }))
        : [],
    deps,
  );
  // Same signal re-quantized with every bit depth: real numbers for the comparison panel.
  const comparison = useMemo(
    () =>
      !pdf && valid
        ? Array.from({ length: 12 }, (_, i) => {
            const run = simulateAdc({ ...config, bits: i + 1 });
            const inRange = run.samples.filter((s) => !s.clipped);
            return {
              bits: i + 1,
              bound: run.step / 2,
              measured: inRange.length ? Math.max(...inRange.map((s) => Math.abs(s.error))) : null,
            };
          })
        : [],
    deps,
  );

  const rows = pdf ? pdfExample() : (result?.samples ?? []);
  const selected = Math.min(state.selected, Math.max(0, rows.length - 1));
  const row = rows[selected];
  const bits = pdf ? 4 : config.bits;
  const format = (n: number, digits = 4) =>
    new Intl.NumberFormat(language, { maximumFractionDigits: digits }).format(
      Math.abs(n) < 1e-12 ? 0 : n,
    );
  const volts = (n: number, digits?: number) => t('adc.unitV', { value: format(n, digits) });

  const levels: Level[] = pdf
    ? [0, 1, 2, 3, 4].map((v) => ({ value: v, index: v, code: v.toString(2).padStart(4, '0') }))
    : result
      ? Array.from({ length: Math.min(result.levels, MAX_LEVEL_LINES) }, (_, i) => {
          const shown = Math.min(result.levels, MAX_LEVEL_LINES);
          const index = Math.round((i * (result.levels - 1)) / (shown - 1));
          return {
            value: inputRange.min + index * result.step,
            index,
            code: index.toString(2).padStart(config.bits, '0'),
          };
        })
      : [];

  const update = (patch: Partial<AdcState>) => setState({ ...state, ...patch });
  const stages = ([0, 1, 2, 3] as const).map((n) => ({
    title: t(`adc.stage${n}`),
    hint: t(`adc.hint${n}`),
  }));
  const stageText: TranslationKey =
    pdf && stage < 2 ? 'adc.pdfStage' : (`adc.explain${stage as 0 | 1 | 2 | 3}` as const);
  const clipped = rows.filter((r) => r.clipped).length;
  const visible = stage >= 1 || pdf;

  return (
    <section className="adc-lab lab-sim" aria-labelledby="adc-sim-title">
      {/* 1 · Settings */}
      <div className="panel sim-settings">
        <div className="sim-heading">
          <h2 id="adc-sim-title">{t('adc.sim')}</h2>
          <button type="button" className="btn" onClick={() => setState({ ...initialAdcState })}>
            <span aria-hidden="true">↺</span> {t('adc.reset')}
          </button>
        </div>
        <div className="adc-settings">
          <label className="field">
            <span>{t('adc.mode')}</span>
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
            ? fields.map((f) => (
                <div className="field slider-field" key={f.key}>
                  <label htmlFor={`adc-${f.key}`}>{t(f.label)}</label>
                  <span className="slider-pair">
                    <input
                      type="range"
                      aria-hidden="true"
                      tabIndex={-1}
                      min={f.min}
                      max={f.max}
                      step={f.step}
                      value={Number.isFinite(Number(state[f.key])) ? state[f.key] : f.min}
                      onChange={(e) => update({ [f.key]: e.target.value, selected: 0 })}
                    />
                    <input
                      id={`adc-${f.key}`}
                      type="number"
                      min={f.min}
                      max={f.max}
                      step={f.step}
                      value={state[f.key]}
                      aria-invalid={!valid}
                      onChange={(e) => update({ [f.key]: e.target.value, selected: 0 })}
                    />
                  </span>
                </div>
              ))
            : null}
        </div>
        {pdf ? (
          <Callout tone="info" title={t('adc.pdf')}>
            {t('adc.pdfNote')}
          </Callout>
        ) : null}
      </div>

      {/* 2 · Guided process */}
      <div className="panel sim-stage">
        <Stepper
          stages={stages}
          current={stage}
          onChange={(n) => update({ stage: n })}
          label={t('adc.steps')}
          t={t}
        />
        <StageNote title={t('whatHappens')}>{t(stageText)}</StageNote>

        {!valid ? (
          <Callout tone="error" role="alert">
            {t('adc.invalid')}
          </Callout>
        ) : (
          <>
            {result?.aliasing || clipped ? (
              <div className="callout-row">
                {result?.aliasing ? (
                  <Callout tone="warn" title={t('adc.aliasShort')} role="status">
                    {t('adc.alias')}
                  </Callout>
                ) : null}
                {clipped ? (
                  <Callout tone="warn" title={t('adc.clipShort')}>
                    {t('adc.clipping', { count: clipped })}
                  </Callout>
                ) : null}
              </div>
            ) : null}

            <div className="chart-frame" tabIndex={0} role="region" aria-label={t('adc.chart')}>
              <AdcChart
                curve={curve}
                samples={rows}
                stage={stage}
                selected={selected}
                onSelect={(i) => update({ selected: i })}
                pdf={pdf}
                levels={levels}
                step={pdf ? 1 : (result?.step ?? 1)}
                bits={bits}
                yLimit={Math.max(5, config.amplitude) * 1.08}
                text={{
                  label: t('adc.chart'),
                  desc: `${t('adc.sampleLegend')}. ${t('adc.quantLegend')}. ${t('adc.levels')}.`,
                  x: t(pdf ? 'adc.index' : 'adc.time'),
                  y: t('adc.voltage'),
                  outside: t('adc.outside'),
                }}
              />
            </div>
            <ul className="legend">
              {!pdf ? (
                <li>
                  <span className="key key-line" aria-hidden="true" /> {t('adc.stage0')} x(t)
                </li>
              ) : null}
              {visible ? <li>{t('adc.sampleLegend')}</li> : null}
              {stage >= 2 ? <li>{t('adc.quantLegend')}</li> : null}
              {stage >= 2 ? <li>┄ {t('adc.levels')}</li> : null}
            </ul>
            {stage >= 2 && result && result.levels > MAX_LEVEL_LINES ? (
              <p className="fine">
                {t('adc.levelLimit', { shown: MAX_LEVEL_LINES, total: result.levels })}
              </p>
            ) : null}

            {visible && row ? (
              <div className="inspector">
                <label className="field">
                  <span>{t('adc.select', { number: selected + 1 })}</span>
                  <input
                    type="range"
                    min="0"
                    max={rows.length - 1}
                    value={selected}
                    onChange={(e) => update({ selected: Number(e.target.value) })}
                  />
                </label>
                <ol className="chain" aria-label={t('adc.selected', { number: selected + 1 })}>
                  <li>
                    <span>{t('adc.original')}</span>
                    <strong>{volts(row.value)}</strong>
                    <small>
                      {t('adc.time')}: {row.time === null ? t('adc.noTime') : format(row.time)}
                    </small>
                  </li>
                  <li className={stage >= 2 ? '' : 'is-pending'}>
                    <span>{t('adc.quantized')}</span>
                    {stage >= 2 ? (
                      <>
                        <strong>{volts(row.quantized)}</strong>
                        <small>
                          {t('adc.levelIndex', { index: row.index })}
                          {row.clipped ? ` · ${t('adc.clipped')}` : ''}
                        </small>
                      </>
                    ) : (
                      <strong aria-hidden="true">?</strong>
                    )}
                  </li>
                  <li className={stage >= 3 ? 'is-code' : 'is-pending'}>
                    <span>{t('adc.code')}</span>
                    {stage >= 3 ? (
                      <strong>{row.code}</strong>
                    ) : (
                      <strong aria-hidden="true">?</strong>
                    )}
                    {stage >= 3 ? <small>{`${row.index} = ${row.code}₂`}</small> : null}
                  </li>
                  <li className={stage >= 2 ? '' : 'is-pending'}>
                    <span>{t('adc.error')}</span>
                    {stage >= 2 ? (
                      <strong>{volts(row.error)}</strong>
                    ) : (
                      <strong aria-hidden="true">?</strong>
                    )}
                  </li>
                </ol>
                <p className="fine">{t('adc.chainNote')}</p>
              </div>
            ) : null}

            {result && stage >= 1 ? (
              <Metrics
                label={t('adc.result', { count: rows.length, bits })}
                items={[
                  { label: t('adc.tSamples'), value: format(rows.length) },
                  ...(stage >= 2
                    ? [
                        { label: t('adc.tLevels'), value: format(result.levels) },
                        { label: t('adc.tStep'), value: volts(result.step) },
                        { label: t('adc.tMaxErr'), value: volts(result.step / 2) },
                      ]
                    : []),
                  ...(stage >= 3
                    ? [
                        {
                          label: t('adc.tBits'),
                          value: format(rows.length * bits),
                          hint: `${format(rows.length)} × ${bits}`,
                        },
                      ]
                    : []),
                ]}
              />
            ) : null}
          </>
        )}
      </div>

      {/* 3 · Results table */}
      {valid ? (
        visible ? (
          <div className="panel">
            <div className="table-wrap" tabIndex={0} role="region" aria-label={t('adc.table')}>
              <table className="data-table">
                <caption>
                  {t('adc.result', { count: rows.length, bits })} · {t('adc.table')}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{t('adc.index')}</th>
                    <th scope="col">{t('adc.time')}</th>
                    <th scope="col">{t('adc.original')}</th>
                    {stage >= 2 ? <th scope="col">{t('adc.quantized')}</th> : null}
                    {stage >= 3 ? <th scope="col">{t('adc.code')}</th> : null}
                    {stage >= 2 ? <th scope="col">{t('adc.error')}</th> : null}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((sample, i) => (
                    <tr
                      key={i}
                      className={i === selected ? 'is-selected' : ''}
                      onClick={() => update({ selected: i })}
                    >
                      <th scope="row">{i + 1}</th>
                      <td>{sample.time === null ? t('adc.noTime') : format(sample.time)}</td>
                      <td>{format(sample.value)}</td>
                      {stage >= 2 ? (
                        <td>
                          {format(sample.quantized)}{' '}
                          {sample.clipped ? <strong>{t('adc.clipped')}</strong> : null}
                        </td>
                      ) : null}
                      {stage >= 3 ? (
                        <td>
                          <code>{sample.code}</code>
                        </td>
                      ) : null}
                      {stage >= 2 ? <td>{format(sample.error)}</td> : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <p className="empty-hint">{t('adc.before')}</p>
        )
      ) : null}

      {/* 4 · Why: bit depth comparison */}
      {valid && !pdf && stage >= 2 ? (
        <div className="panel">
          <h3>{t('adc.compareTitle')}</h3>
          <p className="muted">{t('adc.compareText')}</p>
          <ul className="bit-compare" aria-label={t('adc.compareTitle')}>
            {comparison.map((c) => (
              <li key={c.bits} className={c.bits === config.bits ? 'is-current' : ''}>
                <span className="bc-label">
                  {t('adc.compareBits', { bits: c.bits })}
                  {c.bits === config.bits ? <em> · {t('adc.compareCurrent')}</em> : null}
                </span>
                <span className="bc-track" aria-hidden="true">
                  <span className="bc-bound" style={{ width: logWidth(c.bound) }} />
                  {c.measured !== null ? (
                    <span className="bc-measured" style={{ width: logWidth(c.measured) }} />
                  ) : null}
                </span>
                <span className="bc-values">
                  {t('adc.compareBound')}: {volts(c.bound, 4)} · {t('adc.compareMeasured')}:{' '}
                  {c.measured === null ? '—' : volts(c.measured, 4)}
                </span>
              </li>
            ))}
          </ul>
          <p className="fine">{t('adc.compareScale')}</p>
        </div>
      ) : null}

      {stage === 3 && valid ? <Callout tone="success">{t('adc.why')}</Callout> : null}

      <Details summary={t('details')}>
        {!pdf && result ? (
          <p>{t('adc.mapping', { levels: result.levels, step: format(result.step, 5) })}</p>
        ) : null}
        <p>{t('adc.rangeNote')}</p>
        <p>{t('adc.theorem')}</p>
        {!pdf ? <p>{t('adc.pdfNote')}</p> : null}
      </Details>
    </section>
  );
}

/** Log-scale bar width between 1e-4 V and 10 V, never narrower than 2%. */
function logWidth(value: number) {
  const ratio = (Math.log10(Math.max(value, 1e-4)) + 4) / 5;
  return `${Math.max(2, Math.min(100, ratio * 100))}%`;
}
