import { useMemo } from 'react';
import {
  bits,
  distance,
  fromGrayLadder,
  maxOrder,
  reflectionStages,
  toGrayLadder,
} from '../algorithms/gray';
import { Callout, Details, StageNote, Stepper, WorkedCalc, WorkLines } from '../components/lab/LabKit';
import type { Translate } from '../i18n';

export type GrayState = {
  order: number;
  stage: number;
  width: string;
  value: string;
  grayInput: string;
};
export const initialGrayState: GrayState = {
  order: 3,
  stage: 2,
  width: '3',
  value: '4',
  grayInput: '110',
};
const maxConstruction = 6;

export function GrayLab({
  state,
  setState,
  t,
}: {
  state: GrayState;
  setState: (s: GrayState) => void;
  t: Translate;
}) {
  const update = (patch: Partial<GrayState>) => setState({ ...state, ...patch });
  const stages = useMemo(() => reflectionStages(state.order), [state.order]);
  const stageIndex = Math.min(state.stage, stages.length - 1);
  const current = stages[stageIndex];
  const sequence = stages[stages.length - 1].result;

  return (
    <section className="lab-sim" aria-labelledby="gray-sim-title">
      <div className="panel sim-settings">
        <div className="sim-heading">
          <h2 id="gray-sim-title">{t('gray.sim')}</h2>
          <button type="button" className="btn" onClick={() => setState({ ...initialGrayState })}>
            <span aria-hidden="true">↺</span> {t('reset')}
          </button>
        </div>
        <div className="field">
          <span id="gray-order-label">{t('gray.order')}</span>
          <div className="segmented" role="group" aria-labelledby="gray-order-label">
            {Array.from({ length: maxConstruction }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={state.order === n}
                onClick={() => update({ order: n, stage: n - 1 })}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 1 · Reflection, one order at a time */}
      <div className="panel sim-stage">
        <Stepper
          stages={stages.map((s) => ({
            title: `n = ${s.order}`,
            hint: t('gray.codes', { count: s.result.length }),
          }))}
          current={stageIndex}
          onChange={(n) => update({ stage: n })}
          label={t('gray.steps')}
          t={t}
        />
        <StageNote title={t('whatHappens')}>
          {current.order === 1
            ? t('gray.explainFirst')
            : t('gray.explainStage', {
                prev: current.previous.length,
                k: current.order - 1,
              })}
        </StageNote>
        <div className="reflect">
          <div className="reflect-col">
            <span className="reflect-title">{t('gray.top')}</span>
            <ol>
              {current.top.map((code) => (
                <li key={code}>
                  <code>
                    <b className="prefix">{code[0]}</b>
                    {code.slice(1)}
                  </code>
                </li>
              ))}
            </ol>
          </div>
          <div className="reflect-mirror" aria-hidden="true">
            <span>{t('gray.mirror')}</span>
          </div>
          <div className="reflect-col is-mirror">
            <span className="reflect-title">{t('gray.bottom')}</span>
            <ol>
              {current.bottom.map((code) => (
                <li key={code}>
                  <code>
                    <b className="prefix">{code[0]}</b>
                    {code.slice(1)}
                  </code>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className="gray-result" aria-live="polite">
          G({current.order}) = {current.result.join(', ')}
        </p>
      </div>

      {/* 2 · Sequence: Gray vs ordinary binary */}
      <div className="panel">
        <div
          className="table-wrap"
          tabIndex={0}
          role="region"
          aria-label={t('gray.sequence', { n: state.order })}
        >
          <table className="data-table gray-table">
            <caption>
              {t('gray.sequence', { n: state.order })}
              <span className="caption-hint">{t('gray.changedNote')}</span>
            </caption>
            <thead>
              <tr>
                <th scope="col">{t('gray.index')}</th>
                <th scope="col">{t('gray.binary')}</th>
                <th scope="col">{t('gray.changedB')}</th>
                <th scope="col">{t('gray.gray')}</th>
                <th scope="col">{t('gray.changedG')}</th>
              </tr>
            </thead>
            <tbody>
              {sequence.map((code, i) => {
                const b = bits(i, state.order);
                const prevB = i ? bits(i - 1, state.order) : null;
                const prevG = i ? sequence[i - 1] : null;
                return (
                  <tr key={code}>
                    <th scope="row">{i}</th>
                    <td>
                      <Diff word={b} previous={prevB} />
                    </td>
                    <td>{prevB ? distance(b, prevB) : '—'}</td>
                    <td>
                      <Diff word={code} previous={prevG} />
                    </td>
                    <td>{prevG ? distance(code, prevG) : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="fine">{t('gray.cyclic')}</p>
      </div>

      {/* 3 · Converter */}
      <Converter state={state} update={update} t={t} />

      <Callout tone="info">{t('gray.why')}</Callout>
      <Details summary={t('details')}>
        <p>{t('gray.hamiltonian')}</p>
        <p>{t('gray.notEcc')}</p>
        <p>{t('gray.order0')}</p>
      </Details>
    </section>
  );
}

function Diff({ word, previous }: { word: string; previous: string | null }) {
  return (
    <code className="word">
      {[...word].map((c, i) => (
        <span key={i} className={previous && previous[i] !== c ? 'w-change' : undefined}>
          {c}
        </span>
      ))}
    </code>
  );
}

function Converter({
  state,
  update,
  t,
}: {
  state: GrayState;
  update: (patch: Partial<GrayState>) => void;
  t: Translate;
}) {
  const width = Number(state.width);
  const widthOk = Number.isInteger(width) && width >= 1 && width <= maxOrder;
  const max = widthOk ? 2 ** width - 1 : 0;
  const value = Number(state.value);
  const valueOk =
    widthOk && state.value.trim() !== '' && Number.isInteger(value) && value >= 0 && value <= max;
  const grayOk = widthOk && /^[01]+$/.test(state.grayInput) && state.grayInput.length === width;
  const forward = valueOk ? toGrayLadder(value, width) : null;
  const backward = grayOk ? fromGrayLadder(parseInt(state.grayInput, 2), width) : null;

  return (
    <div className="panel">
      <h3>{t('gray.converter')}</h3>
      <div className="gray-inputs">
        <label className="field">
          <span>{t('gray.width')}</span>
          <input
            type="number"
            min={1}
            max={maxOrder}
            value={state.width}
            aria-invalid={!widthOk}
            onChange={(e) => {
              const w = e.target.value;
              const n = Number(w);
              const ok = Number.isInteger(n) && n >= 1 && n <= maxOrder;
              update({
                width: w,
                grayInput: ok ? state.grayInput.slice(-n).padStart(n, '0') : state.grayInput,
              });
            }}
          />
        </label>
        <button
          type="button"
          className="chip"
          onClick={() => update({ width: '3', value: '4', grayInput: '110' })}
        >
          {t('gray.pdfExample')}
        </button>
      </div>
      <p className="fine">{t('gray.xorRule')}</p>
      <div className="converter-grid">
        <div className="converter-card">
          <h4>{t('gray.toGray')}</h4>
          <label className="field">
            <span>{t('gray.value')}</span>
            <input
              type="number"
              min={0}
              max={max}
              value={state.value}
              aria-invalid={!valueOk}
              onChange={(e) => update({ value: e.target.value })}
            />
          </label>
          {forward ? (
            <div className="ladder" aria-live="polite">
              <LadderRow label={`b = ${value}`} word={forward.binary} />
              <LadderRow label={`b ≫ 1 (${t('gray.shifted')})`} word={forward.shifted} op="⊕" />
              <LadderRow label={`g = ${parseInt(forward.gray, 2)}`} word={forward.gray} result />
              <p className="ladder-sum">
                G({value}) = {parseInt(forward.gray, 2)} = <code>{forward.gray}</code>₂
              </p>
            </div>
          ) : null}
          {forward ? (
            <WorkedCalc
              title={t('gray.c.toTitle')}
              steps={[
                {
                  title: t('gray.c.binary'),
                  work: `${value} = ${powerSum(forward.binary)}`,
                  result: `b = ${forward.binary}₂`,
                },
                {
                  title: t('gray.c.shift'),
                  formula: 'b ≫ 1',
                  work: `${forward.binary} ≫ 1 = ${forward.shifted}₂ = ${value >> 1}`,
                  note: t('gray.c.shiftNote'),
                },
                {
                  title: t('gray.c.xor'),
                  formula: 'gᵢ = bᵢ ⊕ (b ≫ 1)ᵢ',
                  work: (
                    <WorkLines
                      lines={[...forward.binary].map(
                        (b, i) =>
                          `${t('gray.c.bit', { i: i + 1 })}: ${b} ⊕ ${forward.shifted[i]} = ${forward.gray[i]}`,
                      )}
                    />
                  ),
                  note: t('gray.c.xorNote'),
                },
                {
                  title: t('gray.c.result'),
                  work: `${forward.gray}₂ = ${powerSum(forward.gray)}`,
                  result: `G(${value}) = ${parseInt(forward.gray, 2)}`,
                },
              ]}
            />
          ) : (
            <Callout tone="error" role="alert">
              {widthOk ? t('gray.invalid', { max }) : t('gray.widthInvalid', { max: maxOrder })}
            </Callout>
          )}
        </div>
        <div className="converter-card">
          <h4>{t('gray.fromGray')}</h4>
          <label className="field">
            <span>{t('gray.grayInput', { n: widthOk ? width : '?' })}</span>
            <input
              className="mono-input"
              value={state.grayInput}
              maxLength={maxOrder}
              spellCheck={false}
              aria-invalid={!grayOk}
              onChange={(e) => update({ grayInput: e.target.value.replace(/\s/g, '') })}
            />
          </label>
          {backward ? (
            <div className="ladder" aria-live="polite">
              <LadderRow label="g" word={backward.gray} />
              <LadderRow label={t('gray.running')} word={backward.binary} result />
              <p className="ladder-sum">
                <code>{backward.gray}</code> → <code>{backward.binary}</code>₂ = {backward.value}
              </p>
            </div>
          ) : null}
          {backward ? (
            <WorkedCalc
              title={t('gray.c.fromTitle')}
              steps={[
                {
                  title: t('gray.c.first'),
                  formula: 'b₁ = g₁',
                  result: `b₁ = ${backward.binary[0]}`,
                },
                ...(backward.gray.length > 1
                  ? [
                      {
                        title: t('gray.c.next'),
                        formula: 'bᵢ = bᵢ₋₁ ⊕ gᵢ',
                        work: (
                          <WorkLines
                            lines={[...backward.gray].slice(1).map(
                              (g, k) =>
                                `${t('gray.c.bit', { i: k + 2 })}: ${backward.binary[k]} ⊕ ${g} = ${backward.binary[k + 1]}`,
                            )}
                          />
                        ),
                        note: t('gray.c.nextNote'),
                      },
                    ]
                  : []),
                {
                  title: t('gray.c.result'),
                  work: `${backward.binary}₂ = ${powerSum(backward.binary)}`,
                  result: `b = ${backward.value}`,
                },
              ]}
            />
          ) : (
            <Callout tone="error" role="alert">
              {widthOk
                ? t('gray.grayInvalid', { n: width })
                : t('gray.widthInvalid', { max: maxOrder })}
            </Callout>
          )}
        </div>
      </div>
    </div>
  );
}

function LadderRow({
  label,
  word,
  op,
  result,
}: {
  label: string;
  word: string;
  op?: string;
  result?: boolean;
}) {
  return (
    <div className={result ? 'ladder-row is-result' : 'ladder-row'}>
      <span className="ladder-op" aria-hidden="true">
        {op ?? (result ? '=' : '')}
      </span>
      <code className="ladder-bits">
        {[...word].map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </code>
      <span className="ladder-label">{label}</span>
    </div>
  );
}

/** "101" → "1·4 + 0·2 + 1·1": every bit times its weight. */
function powerSum(word: string) {
  return [...word].map((c, i) => `${c}·${2 ** (word.length - 1 - i)}`).join(' + ');
}
