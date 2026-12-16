import { useMemo } from 'react';
import {
  buildHuffman,
  decodeHuffman,
  serializeHuffman,
  HuffmanError,
  pdfHuffmanText,
  type HuffmanNode,
} from '../algorithms/huffman';
import { buildShannonFano } from '../algorithms/shannonFano';
import type { Locale, TranslationKey } from '../i18n';
import { HuffmanForest } from './HuffmanForest';
import { WorkedCalc, WorkLines, type CalcStep } from '../components/lab/LabKit';
import { codeSteps } from './codeCalc';
export type HuffmanState = { text: string; step: number; bits: string | null };
export const initialHuffmanState: HuffmanState = { text: 'hello huffman', step: 0, bits: null };
type T = (key: TranslationKey, params?: Record<string, string | number>) => string;
const issues = {
  length: 'sf.lengthError',
  alphabet: 'sf.alphabetError',
  binary: 'sf.binaryError',
  incomplete: 'sf.incompleteError',
  path: 'sf.pathError',
  storage: 'sf.pathError',
} as const;
export function HuffmanLab({
  state,
  setState,
  t,
  language,
}: {
  state: HuffmanState;
  setState: (s: HuffmanState) => void;
  t: T;
  language: Locale;
}) {
  const computation = useMemo(() => {
    try {
      return {
        result: buildHuffman(state.text),
        fano: buildShannonFano(state.text),
        storage: serializeHuffman(state.text),
      };
    } catch (e) {
      if (!(e instanceof HuffmanError)) throw e;
      return { issue: e.issue };
    }
  }, [state.text]);
  const r = computation.result,
    step = Math.min(state.step, r?.steps.length ?? 0),
    finished = r && step === r.steps.length;
  const roots = r ? (step ? r.steps[step - 1].queue : r.initial) : [];
  const event = r && step ? r.steps[step - 1] : null;
  const fmt = (n: number) =>
    new Intl.NumberFormat(language, { maximumFractionDigits: 8 }).format(n);
  const describe = (node: HuffmanNode) =>
    node.symbol !== undefined
      ? `${JSON.stringify(node.symbol)} (${node.weight})`
      : t('hf.node', { id: node.id, weight: node.weight });
  const bits = state.bits ?? r?.encoded ?? '';
  let decoded = '',
    error: TranslationKey | undefined;
  if (r && finished)
    try {
      decoded = decodeHuffman(bits, r.root);
    } catch (e) {
      if (!(e instanceof HuffmanError)) throw e;
      error = issues[e.issue];
    }
  const update = (patch: Partial<HuffmanState>) => setState({ ...state, ...patch });
  const preset = (text: string) => setState({ text, step: 0, bits: null });
  return (
    <section className="panel fano-lab" aria-labelledby="huffman-title">
      <h2 id="huffman-title">{t('hf.title')}</h2>
      <label className="fano-input">
        {t('hf.input')}
        <textarea
          value={state.text}
          aria-describedby="huffman-rules"
          onChange={(e) => preset(e.target.value)}
        />
      </label>
      <p id="huffman-rules" className="adc-fine">
        {t('hf.rules')}
      </p>
      <div className="fano-controls">
        <button type="button" className="adc-reset" onClick={() => preset(pdfHuffmanText)}>
          {t('hf.pdf')}
        </button>
        <button type="button" className="adc-reset" onClick={() => preset('hello huffman')}>
          {t('hf.hello')}
        </button>
        <button
          type="button"
          className="adc-reset"
          onClick={() =>
            preset(
              'A'.repeat(35) + 'B'.repeat(17) + 'C'.repeat(17) + 'D'.repeat(16) + 'E'.repeat(15),
            )
          }
        >
          {t('hf.counter')}
        </button>
      </div>
      <p className="adc-fine">{t('hf.pdfNote')}</p>
      <p>{t('hf.ties')}</p>
      <p>{t('hf.why')}</p>
      {computation.issue ? (
        <p role="alert" className="adc-warning">
          {t(issues[computation.issue])}
        </p>
      ) : !r?.root ? (
        <p role="status">{t('sf.empty')}</p>
      ) : (
        <>
          {r.rows.length === 1 ? <p className="adc-warning">{t('sf.single')}</p> : null}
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
              {t('hf.next')}
            </button>
            <button
              type="button"
              className="adc-reset"
              disabled={!!finished}
              onClick={() => update({ step: r.steps.length })}
            >
              {t('hf.finish')}
            </button>
            <button type="button" className="adc-reset" onClick={() => update({ step: 0 })}>
              {t('hf.restart')}
            </button>
          </div>
          <p role="status">{t('hf.step', { current: step, total: r.steps.length })}</p>
          <p className="fano-step" aria-live="polite">
            {event
              ? t('hf.merge', {
                  left: describe(event.left),
                  right: describe(event.right),
                  a: event.left.weight,
                  b: event.right.weight,
                  sum: event.parent.weight,
                  id: event.parent.id,
                })
              : t(r.rows.length === 1 ? 'sf.single' : 'hf.initial')}
          </p>
          <h3>{t('hf.queue')}</h3>
          <ol className="huffman-queue">
            {roots.map((n, i) => (
              <li key={n.id} className={!finished && i < 2 ? 'selected-node' : ''}>
                {!finished && i < 2 ? <strong>{t('hf.pick', { number: i + 1 })} · </strong> : null}
                {describe(n)}
              </li>
            ))}
          </ol>
          <div className="fano-tree-wrap" role="region" tabIndex={0} aria-label={t('hf.forest')}>
            <HuffmanForest
              roots={roots}
              latest={event?.parent.id}
              label={t('hf.forest')}
              nodeLabel={describe}
            />
          </div>
          {finished ? (
            <>
              <div className="adc-table-wrap" role="region" tabIndex={0} aria-label={t('sf.table')}>
                <table>
                  <caption>{t('sf.table')}</caption>
                  <thead>
                    <tr>
                      {['sf.symbol', 'sf.count', 'sf.probability', 'adc.code'].map((key) => (
                        <th scope="col" key={key}>
                          {t(key as TranslationKey)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {r.rows.map((row) => (
                      <tr key={row.symbol}>
                        <th scope="row">
                          <code>{JSON.stringify(row.symbol)}</code>
                        </th>
                        <td>{row.count}</td>
                        <td>{fmt(row.probability)}</td>
                        <td>
                          <code>{row.code}</code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="fano-metrics">
                <p>{t('sf.entropy', { value: fmt(r.entropy) })}</p>
                <p>{t('sf.average', { value: fmt(r.average) })}</p>
                <p>{t('sf.payload', { value: r.payloadBits })}</p>
              </div>
              <WorkedCalc
                title={t('calcTitle')}
                steps={codeSteps({
                  rows: r.rows,
                  symbolCount: r.symbolCount,
                  entropy: r.entropy,
                  average: r.average,
                  payloadBits: r.payloadBits,
                  t,
                  language,
                  construction: {
                    title: t('code.c.merges'),
                    formula: 'w = w₁ + w₂',
                    work: (
                      <WorkLines
                        lines={r.steps.map(
                          (e, i) =>
                            `${i + 1}) ${describe(e.left)} + ${describe(e.right)}  →  ${e.left.weight} + ${e.right.weight} = ${e.parent.weight}`,
                        )}
                      />
                    ),
                    note: t('code.c.mergesNote'),
                  },
                })}
              />
              <h3>{t('sf.encoded')}</h3>
              <pre className="fano-bitstream">{r.encoded}</pre>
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
              {error ? (
                <p role="alert" className="adc-warning">
                  {t(error)}
                </p>
              ) : (
                <>
                  <h3>{t('sf.decoded')}</h3>
                  <pre className="fano-message">{decoded || '∅'}</pre>
                  <p role="status">{t(decoded === state.text ? 'sf.roundtrip' : 'sf.different')}</p>
                </>
              )}
              <p>{t('sf.prefix')}</p>
              <section className="huffman-storage">
                <h3>{t('hf.storage')}</h3>
                <p>{t('hf.format')}</p>
                <p className="information-formula">
                  {t('hf.sizes', {
                    original: computation.storage!.originalUtf8Bytes,
                    metadata: computation.storage!.metadataBytes,
                    payload: computation.storage!.payloadBytes,
                    padding: computation.storage!.paddingBits,
                    total: computation.storage!.totalBytes,
                  })}
                </p>
                <WorkedCalc
                  title={`${t('calcTitle')} · ${t('hf.storage')}`}
                  steps={storageSteps(computation.storage!, r.rows.length, t, language)}
                />
                <p>{t('hf.warning')}</p>
              </section>
              <h3>{t('hf.compare')}</h3>
              <p>
                {t('hf.comparison', {
                  fano: fmt(computation.fano!.average),
                  huffman: fmt(r.average),
                })}
              </p>
            </>
          ) : (
            <p>{t('hf.wait')}</p>
          )}
        </>
      )}
    </section>
  );
}

/** Storage arithmetic of the IHLB file: header + table + packed payload. */
function storageSteps(
  storage: ReturnType<typeof serializeHuffman>,
  symbols: number,
  t: T,
  language: Locale,
): CalcStep[] {
  const f = (n: number) =>
    new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(n);
  const bytes = (value: number) => t('unit.bytes', { value });
  const bits = storage.payloadBytes * 8 - storage.paddingBits;
  const original = storage.originalUtf8Bytes;
  return [
    {
      title: t('hf.c.meta'),
      formula: '15 + 8 · K',
      work: `15 + 8 · ${symbols}`,
      result: bytes(storage.metadataBytes),
      note: t('hf.c.metaNote'),
    },
    {
      title: t('hf.c.bytes'),
      formula: t('hf.c.bytesFormula'),
      work: `⌈${bits} / 8⌉`,
      result: bytes(storage.payloadBytes),
      note: t('hf.c.bytesNote', { padding: storage.paddingBits }),
    },
    {
      title: t('hf.c.total'),
      formula: t('hf.c.totalFormula'),
      work: `${storage.metadataBytes} + ${storage.payloadBytes}`,
      result: bytes(storage.totalBytes),
      note:
        storage.totalBytes < original
          ? t('hf.c.smaller', {
              original,
              percent: f((100 * (original - storage.totalBytes)) / original),
            })
          : t('hf.c.larger', { original }),
    },
  ];
}
