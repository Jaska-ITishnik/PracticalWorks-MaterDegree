import { useMemo } from 'react';
import {
  buildShannonFano,
  decodeShannonFano,
  FanoError,
  pdfFanoText,
  type FanoNode,
} from '../algorithms/shannonFano';
import type { Locale, TranslationKey } from '../i18n';
import { FanoTree } from './FanoTree';
import { WorkedCalc, WorkLines } from '../components/lab/LabKit';
import { codeSteps } from './codeCalc';
export type FanoState = { text: string; step: number; bits: string | null };
export const initialFanoState: FanoState = { text: pdfFanoText, step: 0, bits: null };
type T = (key: TranslationKey, params?: Record<string, string | number>) => string;
const issueKeys = {
  length: 'sf.lengthError',
  alphabet: 'sf.alphabetError',
  binary: 'sf.binaryError',
  incomplete: 'sf.incompleteError',
  path: 'sf.pathError',
} as const;
export function ShannonFanoLab({
  state,
  setState,
  t,
  language,
}: {
  state: FanoState;
  setState: (state: FanoState) => void;
  t: T;
  language: Locale;
}) {
  const calculation = useMemo(() => {
    try {
      return { result: buildShannonFano(state.text) };
    } catch (e) {
      if (!(e instanceof FanoError)) throw e;
      return { issue: e.issue };
    }
  }, [state.text]);
  const result = calculation.result;
  const step = Math.min(state.step, result?.steps.length ?? 0);
  const finished = result && step === result.steps.length;
  const event = result && step > 0 ? result.steps[step - 1] : null;
  const fmt = (n: number) =>
    new Intl.NumberFormat(language, { maximumFractionDigits: 8 }).format(n);
  const bits = state.bits ?? result?.encoded ?? '';
  let decoded = '',
    decodeIssue: TranslationKey | undefined;
  if (result && finished) {
    try {
      decoded = decodeShannonFano(bits, result.root);
    } catch (e) {
      if (!(e instanceof FanoError)) throw e;
      decodeIssue = issueKeys[e.issue];
    }
  }
  const update = (patch: Partial<FanoState>) => setState({ ...state, ...patch });
  function currentPrefix(symbol: string, node: FanoNode): string {
    if (!node.left || node.left.createdAt > step)
      return node.symbol !== undefined ? node.prefix || '0' : node.prefix;
    const child = result!.rows
      .slice(node.left.start, node.left.end)
      .some((r) => r.symbol === symbol)
      ? node.left
      : node.right!;
    return currentPrefix(symbol, child);
  }
  return (
    <section className="panel fano-lab" aria-labelledby="fano-title">
      <h2 id="fano-title">{t('sf.title')}</h2>
      <label className="fano-input">
        {t('sf.input')}
        <textarea
          value={state.text}
          aria-describedby="fano-rules"
          onChange={(e) => update({ text: e.target.value, step: 0, bits: null })}
        />
      </label>
      <p className="adc-fine" id="fano-rules">
        {t('sf.rules')}
      </p>
      <button type="button" className="adc-reset" onClick={() => setState({ ...initialFanoState })}>
        {t('sf.pdf')}
      </button>
      <p className="adc-fine">{t('sf.pdfNote')}</p>
      <p>{t('sf.sort')}</p>
      <p>{t('sf.optimal')}</p>
      {calculation.issue ? (
        <p role="alert" className="adc-warning">
          {t(issueKeys[calculation.issue])}
        </p>
      ) : !result?.root ? (
        <p role="status">{t('sf.empty')}</p>
      ) : (
        <>
          {result.rows.length === 1 ? <p className="adc-warning">{t('sf.single')}</p> : null}
          <div className="fano-controls">
            <button
              type="button"
              className="adc-reset"
              disabled={!step}
              onClick={() => update({ step: step - 1 })}
            >
              {t('sf.previous')}
            </button>
            <button
              type="button"
              className="adc-reset"
              disabled={!!finished}
              onClick={() => update({ step: step + 1 })}
            >
              {t('sf.next')}
            </button>
            <button
              type="button"
              className="adc-reset"
              disabled={!!finished}
              onClick={() => update({ step: result.steps.length })}
            >
              {t('sf.finish')}
            </button>
            <button type="button" className="adc-reset" onClick={() => update({ step: 0 })}>
              {t('sf.restart')}
            </button>
          </div>
          <p role="status">{t('sf.step', { current: step, total: result.steps.length })}</p>
          <p className="fano-step" aria-live="polite">
            {event
              ? t('sf.split', {
                  prefix: event.prefix || t('sf.root'),
                  left: event.left.map((s) => JSON.stringify(s)).join(', '),
                  right: event.right.map((s) => JSON.stringify(s)).join(', '),
                  leftWeight: event.leftWeight,
                  rightWeight: event.rightWeight,
                  difference: Math.abs(event.leftWeight - event.rightWeight),
                })
              : t(result.rows.length === 1 ? 'sf.single' : 'sf.start')}
          </p>
          <div className="fano-tree-wrap" role="region" tabIndex={0} aria-label={t('sf.tree')}>
            <FanoTree
              root={result.root}
              step={step}
              label={t('sf.tree')}
              groupLabel={(count, weight) => t('sf.group', { count, weight })}
            />
          </div>
          <div className="adc-table-wrap" role="region" tabIndex={0} aria-label={t('sf.table')}>
            <table>
              <caption>{t('sf.table')}</caption>
              <thead>
                <tr>
                  {['sf.symbol', 'sf.count', 'sf.probability', 'sf.code'].map((key) => (
                    <th key={key} scope="col">
                      {t(key as TranslationKey)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => (
                  <tr key={row.symbol}>
                    <th scope="row">
                      <code>{JSON.stringify(row.symbol)}</code>
                    </th>
                    <td>{row.count}</td>
                    <td>{fmt(row.probability)}</td>
                    <td>
                      <code>{currentPrefix(row.symbol, result.root!) || t('sf.pending')}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {finished ? (
            <>
              <div className="fano-metrics">
                <p>{t('sf.entropy', { value: fmt(result.entropy) })}</p>
                <p>{t('sf.average', { value: fmt(result.average) })}</p>
                <p>{t('sf.payload', { value: result.payloadBits })}</p>
              </div>
              <p className="adc-fine">{t('sf.payloadNote')}</p>
              <WorkedCalc
                title={t('calcTitle')}
                steps={codeSteps({
                  rows: result.rows,
                  symbolCount: result.symbolCount,
                  entropy: result.entropy,
                  average: result.average,
                  payloadBits: result.payloadBits,
                  t,
                  language,
                  construction: {
                    title: t('code.c.splits'),
                    formula: '|W₀ − W₁| → min',
                    work: (
                      <WorkLines
                        lines={result.steps.map(
                          (e) =>
                            `${e.prefix || t('code.c.root')}: ${e.left.map((x) => JSON.stringify(x)).join(' ')} | ${e.right
                              .map((x) => JSON.stringify(x))
                              .join(' ')}  →  |${e.leftWeight} − ${e.rightWeight}| = ${Math.abs(
                              e.leftWeight - e.rightWeight,
                            )}`,
                        )}
                      />
                    ),
                    note: t('code.c.splitsNote'),
                  },
                })}
              />
              <h3>{t('sf.encoded')}</h3>
              <pre className="fano-bitstream">{result.encoded}</pre>
              <label className="fano-input">
                {t('sf.decode')}
                <textarea
                  value={bits}
                  maxLength={65536}
                  spellCheck={false}
                  onChange={(e) => update({ bits: e.target.value })}
                />
              </label>
              <button type="button" className="adc-reset" onClick={() => update({ bits: null })}>
                {t('sf.restore')}
              </button>
              {decodeIssue ? (
                <p role="alert" className="adc-warning">
                  {t(decodeIssue)}
                </p>
              ) : (
                <>
                  <h3>{t('sf.decoded')}</h3>
                  <pre className="fano-message">{decoded || '∅'}</pre>
                  <p role="status">{t(decoded === state.text ? 'sf.roundtrip' : 'sf.different')}</p>
                </>
              )}
            </>
          ) : (
            <p>{t('sf.wait')}</p>
          )}
          <p>{t('sf.prefix')}</p>
        </>
      )}
    </section>
  );
}
