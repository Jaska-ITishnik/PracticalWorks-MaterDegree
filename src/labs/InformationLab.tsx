import {
  InformationError,
  measureEntropy,
  measureMutualInformation,
  parseObservations,
  pdfX,
  pdfY,
} from '../algorithms/information';
import type { Locale, TranslationKey } from '../i18n';
import { sumExpression, WorkedCalc, WorkLines, type CalcStep } from '../components/lab/LabKit';
import { InformationChart } from './InformationChart';
type T = (key: TranslationKey, params?: Record<string, string | number>) => string;
type Entry = { name: string; p: string };
export type InformationState = { entries: Entry[]; preset: string; x: string; y: string };
const distributions: Record<string, { names: string[]; p: number[] }> = {
  pdf: { names: ['A', 'B', 'C', 'D'], p: [0.2, 0.3, 0.1, 0.4] },
  exam1: { names: ['5', '4', '3', '2'], p: [0.5, 0.3, 0.1, 0.1] },
  exam2: { names: ['5', '4', '3', '2'], p: [0.1, 0.2, 0.4, 0.3] },
  equal: { names: ['A', 'B', 'C', 'D'], p: [0.25, 0.25, 0.25, 0.25] },
  certain: { names: ['A', 'B', 'C', 'D'], p: [1, 0, 0, 0] },
};
function presetEntries(key: string): Entry[] {
  const d = distributions[key];
  return d.p.map((p, i) => ({ name: d.names[i], p: String(p) }));
}
export function initialInformationState(): InformationState {
  return { entries: presetEntries('pdf'), preset: 'pdf', x: pdfX.join(', '), y: pdfY.join(', ') };
}
const issueKeys = {
  probability: 'info.probabilityError',
  sum: 'info.sumError',
  names: 'info.namesError',
  pairs: 'info.pairsError',
  categories: 'info.categoriesError',
} as const;
export function InformationLab({
  state,
  setState,
  t,
  language,
}: {
  state: InformationState;
  setState: (s: InformationState) => void;
  t: T;
  language: Locale;
}) {
  const fmt = (n: number) =>
    new Intl.NumberFormat(language, { maximumFractionDigits: 10 }).format(Object.is(n, -0) ? 0 : n);
  let entropy: ReturnType<typeof measureEntropy> | undefined,
    mi: ReturnType<typeof measureMutualInformation> | undefined;
  let entropyError: TranslationKey | undefined, miError: TranslationKey | undefined;
  try {
    if (state.entries.some((e) => !e.p.trim())) throw new InformationError('probability');
    entropy = measureEntropy(
      state.entries.map((e) => ({ name: e.name, probability: Number(e.p) })),
    );
  } catch (e) {
    if (!(e instanceof InformationError)) throw e;
    entropyError = issueKeys[e.issue];
  }
  try {
    mi = measureMutualInformation(parseObservations(state.x), parseObservations(state.y));
  } catch (e) {
    if (!(e instanceof InformationError)) throw e;
    miError = issueKeys[e.issue];
  }
  const changeEntry = (index: number, patch: Partial<Entry>) =>
    setState({
      ...state,
      preset: 'custom',
      entries: state.entries.map((e, i) => (i === index ? { ...e, ...patch } : e)),
    });
  const pairPreset = (kind: 'pdf' | 'independent' | 'identical') =>
    setState({
      ...state,
      x: (kind === 'pdf' ? pdfX : ['0', '0', '1', '1']).join(', '),
      y: (kind === 'pdf'
        ? pdfY
        : kind === 'independent'
          ? ['0', '1', '0', '1']
          : ['0', '0', '1', '1']
      ).join(', '),
    });
  const total = state.entries.every((e) => e.p.trim() && Number.isFinite(Number(e.p)))
    ? state.entries.reduce((s, e) => s + Number(e.p), 0)
    : null;
  return (
    <div className="information-lab">
      <section className="panel information-section" aria-labelledby="entropy-title">
        <h2 id="entropy-title">{t('info.entropy')}</h2>
        <p>{t('info.entropyHelp')}</p>
        <label className="information-preset">
          {t('info.preset')}
          <select
            value={state.preset}
            onChange={(e) =>
              setState({ ...state, preset: e.target.value, entries: presetEntries(e.target.value) })
            }
          >
            {(['pdf', 'exam1', 'exam2', 'equal', 'certain'] as const).map((key) => (
              <option key={key} value={key}>
                {t(
                  (
                    {
                      pdf: 'info.pdfEntropy',
                      exam1: 'info.exam1',
                      exam2: 'info.exam2',
                      equal: 'info.equal',
                      certain: 'info.certain',
                    } as const
                  )[key],
                )}
              </option>
            ))}
            {state.preset === 'custom' ? (
              <option value="custom" disabled>
                {t('info.custom')}
              </option>
            ) : null}
          </select>
        </label>
        <p className="adc-fine" id="probability-rules">
          {t('info.rules')}
        </p>
        <div className="outcome-inputs">
          {state.entries.map((entry, i) => (
            <div className="outcome-input" key={i}>
              <label>
                {t('info.name', { number: i + 1 })}
                <input
                  value={entry.name}
                  maxLength={60}
                  onChange={(e) => changeEntry(i, { name: e.target.value })}
                />
              </label>
              <label>
                {t('info.probability', { number: i + 1 })}
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="1"
                  step="any"
                  value={entry.p}
                  aria-describedby="probability-rules"
                  onChange={(e) => changeEntry(i, { p: e.target.value })}
                />
              </label>
              <button
                type="button"
                disabled={state.entries.length === 1}
                onClick={() =>
                  setState({
                    ...state,
                    preset: 'custom',
                    entries: state.entries.filter((_, j) => i !== j),
                  })
                }
                aria-label={t('info.remove', { number: i + 1 })}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="adc-reset"
          disabled={state.entries.length >= 32}
          onClick={() =>
            setState({
              ...state,
              preset: 'custom',
              entries: [...state.entries, { name: '', p: '0' }],
            })
          }
        >
          {t('info.add')}
        </button>
        {total !== null ? <p>{t('info.sum', { value: fmt(total) })}</p> : null}
        {entropyError ? (
          <p role="alert" className="adc-warning">
            {t(entropyError)}
          </p>
        ) : entropy ? (
          <>
            <p className="information-formula">H(X) = −Σ p(x) log₂ p(x)</p>
            <output className="information-result" aria-live="polite">
              {t('info.entropyResult', { value: fmt(entropy.bits) })}
            </output>
            <InformationChart rows={entropy.rows} label={t('info.chart')} format={fmt} />
            <WorkedCalc
              title={t('calcTitle')}
              intro={t('info.c.intro')}
              steps={entropySteps(entropy, t, language)}
            />
            <div
              className="adc-table-wrap"
              role="region"
              tabIndex={0}
              aria-label={t('info.entropy')}
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t('info.outcome')}</th>
                    <th scope="col">{t('info.p')}</th>
                    <th scope="col">{t('info.contribution')}</th>
                  </tr>
                </thead>
                <tbody>
                  {entropy.rows.map((row, i) => (
                    <tr key={i}>
                      <th scope="row">{row.name}</th>
                      <td>{fmt(row.probability)}</td>
                      <td>{fmt(row.contribution)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </section>
      <section className="panel information-section" aria-labelledby="mi-title">
        <h2 id="mi-title">{t('info.mi')}</h2>
        <p>{t('info.miHelp')}</p>
        <div className="information-actions">
          {(['pdf', 'independent', 'identical'] as const).map((kind) => (
            <button type="button" className="adc-reset" key={kind} onClick={() => pairPreset(kind)}>
              {t(
                (
                  {
                    pdf: 'info.pdfPairs',
                    independent: 'info.independent',
                    identical: 'info.identical',
                  } as const
                )[kind],
              )}
            </button>
          ))}
        </div>
        <p id="pair-rules" className="adc-fine">
          {t('info.pairHelp')}
        </p>
        <div className="pair-inputs">
          <label>
            {t('info.x')}
            <textarea
              value={state.x}
              maxLength={20000}
              aria-describedby="pair-rules"
              onChange={(e) => setState({ ...state, x: e.target.value })}
            />
          </label>
          <label>
            {t('info.y')}
            <textarea
              value={state.y}
              maxLength={20000}
              aria-describedby="pair-rules"
              onChange={(e) => setState({ ...state, y: e.target.value })}
            />
          </label>
        </div>
        <p className="information-formula">I(X;Y) = Σ p(x,y) log₂ [p(x,y) / (p(x)p(y))]</p>
        {miError ? (
          <p role="alert" className="adc-warning">
            {t(miError)}
          </p>
        ) : mi ? (
          <>
            <output className="information-result" aria-live="polite">
              {t('info.miResult', { value: fmt(mi.bits) })}
            </output>
            <p>{t('info.pairCount', { count: mi.count })}</p>
            <WorkedCalc
              title={t('calcTitle')}
              intro={t('info.c.miIntro')}
              steps={miSteps(mi, t, language)}
            />
            <p>{t('info.nats', { bits: fmt(mi.bits), nats: fmt(mi.nats) })}</p>
            <div className="adc-table-wrap" role="region" tabIndex={0} aria-label={t('info.joint')}>
              <table>
                <caption>{t('info.joint')}</caption>
                <thead>
                  <tr>
                    <th scope="col">X / Y</th>
                    {mi.ys.map((y) => (
                      <th key={y} scope="col">
                        {y}
                      </th>
                    ))}
                    <th scope="col">{t('info.total')}</th>
                  </tr>
                </thead>
                <tbody>
                  {mi.xs.map((x) => (
                    <tr key={x}>
                      <th scope="row">{x}</th>
                      {mi.ys.map((y) => (
                        <td key={y}>{mi.cells.find((c) => c.x === x && c.y === y)!.count}</td>
                      ))}
                      <td>{mi.xMarginals.find((c) => c.value === x)!.count}</td>
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">{t('info.total')}</th>
                    {mi.yMarginals.map((c) => (
                      <td key={c.value}>{c.count}</td>
                    ))}
                    <td>{mi.count}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <h3>{t('info.marginals')}</h3>
            <div className="marginal-grid">
              {(['X', 'Y'] as const).map((variable) => (
                <div
                  className="adc-table-wrap"
                  key={variable}
                  role="region"
                  tabIndex={0}
                  aria-label={`${t('info.marginals')} ${variable}`}
                >
                  <table>
                    <caption>
                      {variable} · {t('info.marginals')}
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">{t('info.category')}</th>
                        <th scope="col">{t('info.count')}</th>
                        <th scope="col">p({variable.toLowerCase()})</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(variable === 'X' ? mi.xMarginals : mi.yMarginals).map((c) => (
                        <tr key={c.value}>
                          <th scope="row">{c.value}</th>
                          <td>{c.count}</td>
                          <td>{fmt(c.probability)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
            <details className="information-details">
              <summary>{t('info.detail')}</summary>
              <p>{t('info.negative')}</p>
              <div
                className="adc-table-wrap"
                role="region"
                tabIndex={0}
                aria-label={t('info.detail')}
              >
                <table>
                  <thead>
                    <tr>
                      <th scope="col">X</th>
                      <th scope="col">Y</th>
                      <th scope="col">{t('info.jointP')}</th>
                      <th scope="col">{t('info.miContribution')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mi.cells.map((c, i) => (
                      <tr key={i}>
                        <th scope="row">{c.x}</th>
                        <td>{c.y}</td>
                        <td>{fmt(c.probability)}</td>
                        <td>{fmt(c.contribution)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        ) : null}
      </section>
    </div>
  );
}

const MAX_LINES = 24;
const fixed = (language: Locale) => (n: number) =>
  new Intl.NumberFormat(language, { maximumFractionDigits: 4 }).format(
    Math.abs(n) < 5e-13 ? 0 : n,
  );
const entropyOf = (ps: number[]) => ps.reduce((s, p) => (p > 0 ? s - p * Math.log2(p) : s), 0);

/** Entropy worked step by step, using the rows produced by measureEntropy. */
function entropySteps(
  entropy: ReturnType<typeof measureEntropy>,
  t: T,
  language: Locale,
): CalcStep[] {
  const f = fixed(language);
  const rows = entropy.rows;
  const n = rows.length;
  const hmax = Math.log2(n);
  const steps: CalcStep[] = [
    {
      title: t('info.c.sum'),
      formula: 'Σ p(x) = 1',
      work: sumExpression(rows.map((r) => f(r.probability))),
      result: `= ${f(entropy.sum)}`,
      note: t('info.c.sumNote'),
    },
    {
      title: t('info.c.self'),
      formula: 'I(x) = −log₂ p(x) = log₂ (1 / p(x))',
      work: (
        <WorkLines
          lines={rows.map((r) =>
            r.probability === 0
              ? `${r.name}: ${t('info.c.zero')}`
              : `I(${r.name}) = −log₂ ${f(r.probability)} = ${f(-Math.log2(r.probability))}`,
          )}
        />
      ),
      note: t('info.c.selfNote'),
    },
    {
      title: t('info.c.weight'),
      formula: '−p(x) · log₂ p(x) = p(x) · I(x)',
      work: (
        <WorkLines
          lines={rows.map((r) =>
            r.probability === 0
              ? `${r.name}: 0`
              : `${r.name}: ${f(r.probability)} × ${f(-Math.log2(r.probability))} = ${f(r.contribution)}`,
          )}
        />
      ),
    },
    {
      title: t('info.c.total'),
      formula: 'H(X) = −Σ p(x) · log₂ p(x)',
      work: sumExpression(rows.map((r) => f(r.contribution))),
      result: t('code.c.payloadUnit', { value: f(entropy.bits) }),
    },
  ];
  if (n > 1)
    steps.push({
      title: t('info.c.max'),
      formula: 'Hmax = log₂ N',
      work: `Hmax = log₂ ${n} = ${f(hmax)}`,
      result: `${f(entropy.bits)} / ${f(hmax)} = ${f((100 * entropy.bits) / hmax)} %`,
      note: t('info.c.maxNote', { ratio: f((100 * entropy.bits) / hmax) }),
    });
  return steps;
}

/** Mutual information worked step by step from the counts of measureMutualInformation. */
function miSteps(
  mi: ReturnType<typeof measureMutualInformation>,
  t: T,
  language: Locale,
): CalcStep[] {
  const f = fixed(language);
  const n = mi.count;
  const marginal = (name: string, list: typeof mi.xMarginals) =>
    list.map((c) => `p(${name}=${c.value}) = ${c.count}/${n} = ${f(c.probability)}`);
  const observed = mi.cells.filter((c) => c.count > 0);
  const lines = observed
    .slice(0, MAX_LINES)
    .map(
      (c) =>
        `(${c.x}, ${c.y}): ${c.count}/${n} · log₂(${f(c.probability)} / (${f(c.px)} · ${f(c.py)})) = ${f(c.contribution)}`,
    );
  if (observed.length > MAX_LINES)
    lines.push(t('info.c.more', { count: observed.length - MAX_LINES }));
  const hx = entropyOf(mi.xMarginals.map((c) => c.probability));
  const hy = entropyOf(mi.yMarginals.map((c) => c.probability));
  return [
    { title: t('info.c.n'), result: `n = ${n}` },
    {
      title: t('info.c.px'),
      formula: 'p(x) = n(x) / n',
      work: <WorkLines lines={marginal('x', mi.xMarginals)} />,
    },
    {
      title: t('info.c.py'),
      formula: 'p(y) = n(y) / n',
      work: <WorkLines lines={marginal('y', mi.yMarginals)} />,
    },
    {
      title: t('info.c.cells'),
      formula: 'p(x,y) · log₂ [p(x,y) / (p(x) · p(y))]',
      work: <WorkLines lines={lines} />,
      note: t('info.c.cellsNote'),
    },
    {
      title: t('info.c.miTotal'),
      formula: 'I(X;Y) = Σ …',
      work: sumExpression(observed.map((c) => f(c.contribution))),
      result: t('code.c.payloadUnit', { value: f(mi.bits) }),
    },
    {
      title: t('info.c.bounds'),
      formula: '0 ≤ I(X;Y) ≤ min(H(X), H(Y))',
      result: `0 ≤ ${f(mi.bits)} ≤ ${f(Math.min(hx, hy))}`,
      note: t('info.c.boundsNote', { hx: f(hx), hy: f(hy) }),
    },
  ];
}
