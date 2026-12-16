import { useMemo, useState } from 'react';
import {
  HammingError,
  bitsToText,
  coverage,
  dataLengths,
  decodeBlock,
  encodeBlock,
  encodeText,
  flip,
  layout,
  textToBits,
  type DataLength,
} from '../algorithms/hamming';
import {
  Callout,
  Details,
  Metrics,
  StageNote,
  Stepper,
  WorkedCalc,
  WorkLines,
  type CalcStep,
} from '../components/lab/LabKit';
import type { Locale, Translate } from '../i18n';

export type HammingState = {
  mode: 'block' | 'text';
  m: DataLength;
  data: string;
  stage: number;
  errors: number[];
  text: string;
  textM: DataLength;
  /** 0 = no error; k = flip position k in every block. */
  textError: number;
};

const ha = textToBits('ha');
export const initialHammingState: HammingState = {
  mode: 'block',
  m: 16,
  data: ha,
  stage: 0,
  errors: [],
  text: 'habr',
  textM: 16,
  textError: 11,
};

const presets: {
  key: 'ham.presetHa' | 'ham.preset4' | 'ham.presetH';
  m: DataLength;
  data: string;
}[] = [
  { key: 'ham.presetHa', m: 16, data: ha },
  { key: 'ham.preset4', m: 4, data: '1011' },
  { key: 'ham.presetH', m: 8, data: textToBits('h') },
];

export function HammingLab({
  state,
  setState,
  t,
  language,
}: {
  state: HammingState;
  setState: (s: HammingState) => void;
  t: Translate;
  language: Locale;
}) {
  const update = (patch: Partial<HammingState>) => setState({ ...state, ...patch });
  const format = (n: number, digits = 1) =>
    new Intl.NumberFormat(language, { maximumFractionDigits: digits }).format(n);
  return (
    <section className="lab-sim" aria-labelledby="ham-sim-title">
      <div className="panel sim-settings">
        <div className="sim-heading">
          <h2 id="ham-sim-title">{t('ham.sim')}</h2>
          <button
            type="button"
            className="btn"
            onClick={() => setState({ ...initialHammingState })}
          >
            <span aria-hidden="true">↺</span> {t('reset')}
          </button>
        </div>
        <div className="segmented" role="group" aria-label={t('ham.mode')}>
          {(['block', 'text'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={state.mode === mode}
              onClick={() => update({ mode })}
            >
              {t(mode === 'block' ? 'ham.modeBlock' : 'ham.modeText')}
            </button>
          ))}
        </div>
      </div>
      {state.mode === 'block' ? (
        <BlockMode state={state} update={update} t={t} format={format} />
      ) : (
        <TextMode state={state} update={update} t={t} format={format} />
      )}
      <Details summary={t('details')}>
        <p>{t('ham.limit')}</p>
        <p>{t('ham.zero')}</p>
        <p>{t('ham.parityRule')}</p>
        <p>{t('ham.pdfNote')}</p>
      </Details>
    </section>
  );
}

type ModeProps = {
  state: HammingState;
  update: (patch: Partial<HammingState>) => void;
  t: Translate;
  format: (n: number, digits?: number) => string;
};

function BlockMode({ state, update, t, format }: ModeProps) {
  const [focusParity, setFocusParity] = useState<number | null>(null);
  const valid = state.data.length === state.m && /^[01]+$/.test(state.data);
  const shape = layout(state.m);
  const encoded = useMemo(() => (valid ? encodeBlock(state.data) : null), [valid, state.data]);
  const errors = state.errors.filter((p) => p <= shape.n).sort((a, b) => a - b);
  const received = encoded ? errors.reduce((w, p) => flip(w, p), encoded.codeword) : '';
  const decoded = encoded ? decodeBlock(received, state.m) : null;
  const stage = state.stage;
  const stages = ([0, 1, 2, 3] as const).map((n) => ({
    title: t(`ham.stage${n}`),
    hint: t(`ham.hint${n}`),
  }));
  const toggleError = (p: number) =>
    update({
      errors: errors.includes(p) ? errors.filter((e) => e !== p) : [...errors, p],
    });
  const pow = 2 ** shape.r;
  const prevPow = 2 ** (shape.r - 1);

  let cells: Cell[] = [];
  if (encoded) {
    const word =
      stage === 0
        ? null
        : stage === 1
          ? encoded.withEmptyParity
          : stage === 2
            ? encoded.codeword
            : received;
    cells = Array.from({ length: shape.n }, (_, k) => {
      const pos = k + 1;
      const parity = shape.parityPositions.includes(pos);
      return {
        pos,
        parity,
        bit: word ? word[k] : '',
        pending: stage === 1 && parity,
        flipped: stage === 3 && errors.includes(pos),
        fixed: stage === 3 && decoded?.status === 'corrected' && decoded.syndrome === pos,
        focus: focusParity !== null && stage >= 1 && coverage(focusParity, shape.n).includes(pos),
      };
    });
  }

  let verdict: { tone: 'success' | 'warn' | 'error'; text: string } | null = null;
  if (decoded && stage === 3) {
    const list = errors.join(', ');
    if (!errors.length) verdict = { tone: 'success', text: t('ham.resultClean') };
    else if (decoded.status === 'outside')
      verdict = {
        tone: 'error',
        text: t('ham.resultOutside', { pos: decoded.syndrome, n: shape.n }),
      };
    else if (decoded.syndrome === 0)
      verdict = { tone: 'error', text: t('ham.resultHidden', { list }) };
    else if (errors.length === 1)
      verdict = { tone: 'success', text: t('ham.resultFixed', { pos: decoded.syndrome }) };
    else verdict = { tone: 'error', text: t('ham.resultWrong', { pos: decoded.syndrome, list }) };
  }

  return (
    <>
      <div className="panel">
        <div className="ham-inputs">
          <div className="field">
            <span id="ham-m-label">{t('ham.dataLength')}</span>
            <div className="segmented" role="group" aria-labelledby="ham-m-label">
              {dataLengths.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={state.m === m}
                  onClick={() =>
                    update({ m, data: state.data.slice(0, m).padEnd(m, '0'), errors: [] })
                  }
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <label className="field">
            <span>{t('ham.dataInput', { m: state.m })}</span>
            <input
              className="mono-input"
              value={state.data}
              maxLength={state.m}
              inputMode="numeric"
              spellCheck={false}
              aria-invalid={!valid}
              onChange={(e) => update({ data: e.target.value.replace(/\s/g, ''), errors: [] })}
            />
          </label>
        </div>
        <div className="chip-row">
          {presets.map((p) => (
            <button
              key={p.key}
              type="button"
              className="chip"
              onClick={() => update({ m: p.m, data: p.data, errors: [] })}
            >
              {t(p.key)}
            </button>
          ))}
        </div>
        {!valid ? (
          <Callout tone="error" role="alert">
            {t('ham.invalidBits', { m: state.m })}
          </Callout>
        ) : null}
      </div>

      {encoded ? (
        <div className="panel sim-stage">
          <Stepper
            stages={stages}
            current={stage}
            onChange={(n) => update({ stage: n })}
            label={t('ham.steps')}
            t={t}
          />
          <StageNote title={t('whatHappens')}>
            {stage === 0
              ? t('ham.explain0', { m: state.m, r: shape.r, n: shape.n })
              : stage === 1
                ? t('ham.explain1', { positions: shape.parityPositions.join(', ') })
                : t(`ham.explain${stage as 2 | 3}`)}
          </StageNote>

          {stage === 0 ? (
            <>
              <div className="formula-card" aria-label={t('ham.tR')}>
                <code>
                  2<sup>{shape.r}</sup> = {pow} ≥ {state.m} + {shape.r} + 1 = {shape.n + 1}
                </code>
                <code className="is-fail">
                  2<sup>{shape.r - 1}</sup> = {prevPow} &lt; {state.m} + {shape.r - 1} + 1 ={' '}
                  {shape.n}
                </code>
              </div>
              <BitRow
                label={t('ham.dataWord', { m: state.m })}
                bits={state.data}
                prefix={t('ham.dShort')}
              />
            </>
          ) : (
            <CodewordGrid
              cells={cells}
              label={t('ham.codeword', { n: shape.n })}
              t={t}
              onCell={stage === 3 ? toggleError : undefined}
            />
          )}
          {stage >= 1 ? (
            <ul className="legend">
              <li>
                <span className="key key-p" aria-hidden="true">
                  {t('ham.pShort')}
                </span>{' '}
                {t('ham.legendP')}
              </li>
              <li>
                <span className="key key-d" aria-hidden="true">
                  {t('ham.dShort')}
                </span>{' '}
                {t('ham.legendD')}
              </li>
              {stage === 3 ? (
                <>
                  <li>✕ {t('ham.legendErr')}</li>
                  <li>✓ {t('ham.legendFix')}</li>
                </>
              ) : null}
            </ul>
          ) : null}

          {stage === 2 ? (
            <div
              className="table-wrap"
              tabIndex={0}
              role="region"
              aria-label={t('ham.matrixTitle')}
            >
              <table className="data-table matrix-table">
                <caption>
                  {t('ham.matrixTitle')}
                  <span className="caption-hint">{t('ham.matrixCaption')}</span>
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{t('ham.checks')}</th>
                    {cells.map((c) => (
                      <th scope="col" key={c.pos} className={c.parity ? 'is-p' : ''}>
                        {c.pos}
                      </th>
                    ))}
                    <th scope="col">{t('ham.ones')}</th>
                    <th scope="col">{t('ham.value')}</th>
                  </tr>
                </thead>
                <tbody>
                  {encoded.parity.map((p) => (
                    <tr
                      key={p.position}
                      className={focusParity === p.position ? 'is-selected' : ''}
                      onClick={() => setFocusParity(focusParity === p.position ? null : p.position)}
                    >
                      <th scope="row">
                        <button
                          type="button"
                          className="link-button"
                          aria-pressed={focusParity === p.position}
                        >
                          {t('ham.pShort')}
                          {p.position}
                        </button>
                      </th>
                      {cells.map((c) => (
                        <td key={c.pos} className="mx">
                          {c.pos === p.position ? '◆' : p.covered.includes(c.pos) ? 'X' : ''}
                        </td>
                      ))}
                      <td>{p.ones}</td>
                      <td>
                        <code>{p.value}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {stage === 3 && decoded ? (
            <>
              <div className="chip-row">
                <button type="button" className="chip" onClick={() => update({ errors: [] })}>
                  {t('ham.clearErrors')}
                </button>
                {state.m === 16 ? (
                  <button type="button" className="chip" onClick={() => update({ errors: [11] })}>
                    {t('ham.pdfError')}
                  </button>
                ) : null}
              </div>
              <p className="fine" aria-live="polite">
                {errors.length
                  ? t('ham.errorsMade', { list: errors.join(', ') })
                  : t('ham.noErrors')}
              </p>
              <div
                className="table-wrap"
                tabIndex={0}
                role="region"
                aria-label={t('ham.syndromeTitle')}
              >
                <table className="data-table">
                  <caption>{t('ham.syndromeTitle')}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{t('ham.checks')}</th>
                      <th scope="col">{t('ham.received')}</th>
                      <th scope="col">{t('ham.recomputed')}</th>
                      <th scope="col">{t('ham.compare')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {decoded.checks.map((c) => (
                      <tr key={c.position} className={c.mismatch ? 'is-bad' : ''}>
                        <th scope="row">
                          {t('ham.pShort')}
                          {c.position}
                        </th>
                        <td>
                          <code>{c.received}</code>
                        </td>
                        <td>
                          <code>{c.recomputed}</code>
                        </td>
                        <td>{c.mismatch ? `✗ ${t('ham.disagree')}` : `✓ ${t('ham.agree')}`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="syndrome-sum">
                {decoded.syndrome === 0 ? (
                  t('ham.syndromeNone')
                ) : (
                  <>
                    {t('ham.syndromeSum', {
                      sum: `${decoded.checks
                        .filter((c) => c.mismatch)
                        .map((c) => c.position)
                        .join(' + ')} = ${decoded.syndrome}`,
                    })}
                  </>
                )}
              </div>
              {verdict ? (
                <Callout tone={verdict.tone} role="status">
                  {verdict.text}
                </Callout>
              ) : null}
              <div className="compare-rows">
                <BitRow label={t('ham.sent')} bits={state.data} prefix={t('ham.dShort')} />
                <BitRow
                  label={`${t('ham.recovered')} · ${
                    decoded.data === state.data ? t('ham.match') : t('ham.mismatch')
                  }`}
                  bits={decoded.data}
                  prefix={t('ham.dShort')}
                  compare={state.data}
                />
              </div>
            </>
          ) : null}

          {stage !== 1 ? (
            <WorkedCalc
              title={t('calcTitle')}
              steps={hammingSteps({ stage, shape, encoded, received, decoded, t, format })}
            />
          ) : null}

          <Metrics
            label={t('ham.codeword', { n: shape.n })}
            items={[
              { label: t('ham.tR'), value: shape.r },
              { label: t('ham.tN'), value: shape.n },
              { label: t('ham.tRate'), value: `${format((100 * state.m) / shape.n)} %` },
            ]}
          />
        </div>
      ) : null}
      {stage === 3 && encoded ? <Callout tone="info">{t('ham.why')}</Callout> : null}
    </>
  );
}

type Cell = {
  pos: number;
  parity: boolean;
  bit: string;
  pending: boolean;
  flipped: boolean;
  fixed: boolean;
  focus: boolean;
};

function CodewordGrid({
  cells,
  label,
  t,
  onCell,
}: {
  cells: Cell[];
  label: string;
  t: Translate;
  onCell?: (pos: number) => void;
}) {
  return (
    <div className="codeword" role="group" aria-label={label}>
      <span className="codeword-label">{label}</span>
      <ol>
        {cells.map((c) => {
          const className = [
            'bit-cell',
            c.parity ? 'is-p' : 'is-d',
            c.flipped ? 'is-flipped' : '',
            c.fixed ? 'is-fixed' : '',
            c.focus ? 'is-focus' : '',
          ].join(' ');
          const content = (
            <>
              <span className="bit-pos">{c.pos}</span>
              <span className="bit-value">{c.pending ? '?' : c.bit}</span>
              <span className="bit-kind">
                {c.flipped ? '✕' : c.fixed ? '✓' : c.parity ? t('ham.pShort') : t('ham.dShort')}
              </span>
            </>
          );
          return (
            <li key={c.pos}>
              {onCell ? (
                <button
                  type="button"
                  className={className}
                  aria-pressed={c.flipped}
                  aria-label={t('ham.flipLabel', { pos: c.pos, bit: c.bit })}
                  onClick={() => onCell(c.pos)}
                >
                  {content}
                </button>
              ) : (
                <span className={className}>{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function BitRow({
  label,
  bits,
  prefix,
  compare,
}: {
  label: string;
  bits: string;
  prefix: string;
  compare?: string;
}) {
  return (
    <div className="codeword">
      <span className="codeword-label">{label}</span>
      <ol>
        {[...bits].map((b, i) => (
          <li key={i}>
            <span className={`bit-cell is-d${compare && compare[i] !== b ? ' is-flipped' : ''}`}>
              <span className="bit-pos">
                {prefix}
                {i + 1}
              </span>
              <span className="bit-value">{b}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function TextMode({ state, update, t }: ModeProps) {
  const result = useMemo((): { value?: ReturnType<typeof encodeText>; issue?: string } => {
    try {
      return { value: encodeText(state.text, state.textM) };
    } catch (e) {
      if (e instanceof HammingError) return { issue: e.issue };
      throw e;
    }
  }, [state.text, state.textM]);
  const shape = layout(state.textM);
  const errorAt = Math.min(state.textError, shape.n);
  const value = result.value;
  const rows = value
    ? value.blocks.map((b) => {
        const received = errorAt ? flip(b.encoded.codeword, errorAt) : b.encoded.codeword;
        const decoded = decodeBlock(received, state.textM);
        const raw = shape.dataPositions.map((p) => received[p - 1]).join('');
        return { block: b, received, decoded, raw };
      })
    : [];
  const original = value?.bits.length ?? 0;
  const without = bitsToText(rows.map((r) => r.raw).join(''), original);
  const withFix = bitsToText(rows.map((r) => r.decoded.data).join(''), original);
  return (
    <div className="panel">
      <div className="ham-inputs">
        <label className="field">
          <span>{t('ham.textInput')}</span>
          <input
            value={state.text}
            maxLength={80}
            onChange={(e) => update({ text: e.target.value })}
            aria-invalid={!!result.issue}
          />
        </label>
        <div className="field">
          <span id="ham-tm-label">{t('ham.dataLength')}</span>
          <div className="segmented" role="group" aria-labelledby="ham-tm-label">
            {dataLengths.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={state.textM === m}
                onClick={() => update({ textM: m })}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <label className="field">
          <span>{t('ham.textError')}</span>
          <select value={errorAt} onChange={(e) => update({ textError: Number(e.target.value) })}>
            <option value={0}>{t('ham.textNoError')}</option>
            {Array.from({ length: shape.n }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {t('ham.textErrorAt', { pos: i + 1 })}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="fine">{t('ham.textRules')}</p>
      {result.issue ? (
        <Callout tone="error" role="alert">
          {t('ham.textTooLong')}
        </Callout>
      ) : !rows.length ? (
        <p className="empty-hint">{t('ham.textEmpty')}</p>
      ) : (
        <>
          <p className="ham-stats">
            {t('ham.textStats', {
              bytes: value!.bytes,
              bits: original,
              blocks: rows.length,
              n: shape.n,
              sent: rows.length * shape.n,
            })}
          </p>
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t('ham.blocks')}>
            <table className="data-table ham-blocks">
              <caption>{t('ham.blocks')}</caption>
              <thead>
                <tr>
                  <th scope="col">{t('ham.block')}</th>
                  <th scope="col">{t('ham.dataCol')}</th>
                  <th scope="col">{t('ham.encodedCol')}</th>
                  <th scope="col">{t('ham.receivedCol')}</th>
                  <th scope="col">{t('ham.syndromeCol')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.block.index}>
                    <th scope="row">{r.block.index + 1}</th>
                    <td>
                      <code>{r.block.data}</code>
                      {r.block.padding ? (
                        <small> {t('ham.paddingNote', { count: r.block.padding })}</small>
                      ) : null}
                    </td>
                    <td>
                      <Word bits={r.block.encoded.codeword} parity={shape.parityPositions} />
                    </td>
                    <td>
                      <Word
                        bits={r.received}
                        parity={shape.parityPositions}
                        flipped={errorAt || undefined}
                      />
                    </td>
                    <td>{r.decoded.syndrome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-results">
            <div className={without === state.text ? 'text-result' : 'text-result is-bad'}>
              <span>{t('ham.withoutFix')}</span>
              <strong>{without || '∅'}</strong>
            </div>
            <div className={withFix === state.text ? 'text-result is-good' : 'text-result is-bad'}>
              <span>{t('ham.withFix')}</span>
              <strong>{withFix || '∅'}</strong>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Word({ bits, parity, flipped }: { bits: string; parity: number[]; flipped?: number }) {
  return (
    <code className="word">
      {[...bits].map((b, i) => (
        <span
          key={i}
          className={i + 1 === flipped ? 'w-flip' : parity.includes(i + 1) ? 'w-p' : undefined}
        >
          {b}
        </span>
      ))}
    </code>
  );
}

/** Worked arithmetic for the current stage: redundancy (0), parity bits (2), checks and syndrome (3). */
function hammingSteps({
  stage,
  shape,
  encoded,
  received,
  decoded,
  t,
  format,
}: {
  stage: number;
  shape: ReturnType<typeof layout>;
  encoded: ReturnType<typeof encodeBlock>;
  received: string;
  decoded: ReturnType<typeof decodeBlock> | null;
  t: Translate;
  format: (n: number, digits?: number) => string;
}): CalcStep[] {
  if (stage === 0)
    return [
      {
        title: t('ham.c.redundancy'),
        formula: 'r / n = r / (m + r)',
        work: `${shape.r} / (${shape.m} + ${shape.r}) = ${shape.r} / ${shape.n}`,
        result: `${format((100 * shape.r) / shape.n)} %`,
        note: t('ham.c.redundancyNote'),
      },
    ];
  if (stage === 2)
    return [
      {
        title: t('ham.c.parity'),
        formula: t('ham.c.parityFormula'),
        work: (
          <WorkLines
            lines={encoded.parity.map((p) => {
              const bits = p.covered.map((i) => encoded.codeword[i - 1]);
              const count = t(p.ones % 2 ? 'ham.c.odd' : 'ham.c.even', { ones: p.ones });
              return `p${p.position} (${p.covered.join(', ')}): ${bits.join(' ⊕ ')} = ${p.value}   · ${count}`;
            })}
          />
        ),
        note: t('ham.c.parityNote'),
      },
    ];
  if (stage !== 3 || !decoded) return [];
  const failed = decoded.checks.filter((c) => c.mismatch).map((c) => c.position);
  return [
    {
      title: t('ham.c.check'),
      formula: t('ham.c.checkFormula'),
      work: (
        <WorkLines
          lines={decoded.checks.map((c) => {
            const data = coverage(c.position, shape.n)
              .filter((i) => i !== c.position)
              .map((i) => received[i - 1]);
            const value = c.mismatch ? 1 : 0;
            return `s${c.position} = ${[String(c.received), ...data].join(' ⊕ ')} = ${value} ${value ? '✗' : '✓'}`;
          })}
        />
      ),
    },
    {
      title: t('ham.c.syndrome'),
      formula: t('ham.c.syndromeFormula'),
      work: failed.length
        ? `S = ${failed.join(' + ')} = ${decoded.syndrome} = ${decoded.syndrome.toString(2)}₂`
        : 'S = 0',
      result: decoded.syndrome ? `S = ${decoded.syndrome}` : t('ham.c.syndromeZero'),
      note: decoded.syndrome ? t('ham.c.syndromeNote') : undefined,
    },
  ];
}
