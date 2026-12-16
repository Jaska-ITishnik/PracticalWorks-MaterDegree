import type { KeyboardEvent } from 'react';
import {
  machineOrder,
  machines,
  maxInputLength,
  pdfStrings,
  run,
  type Dfa,
  type MachineId,
} from '../algorithms/automata';
import { Callout, Details, StageNote, WorkedCalc, WorkLines } from '../components/lab/LabKit';
import type { Translate, TranslationKey } from '../i18n';

export type AutomataState = { machine: MachineId; input: string; position: number };
export const initialAutomataState: AutomataState = {
  machine: 'endsWith1',
  input: '101101',
  position: 0,
};

const meaning = (id: MachineId, state: string) => `dfa.meaning.${id}.${state}` as TranslationKey;

export function AutomataLab({
  state,
  setState,
  t,
}: {
  state: AutomataState;
  setState: (s: AutomataState) => void;
  t: Translate;
}) {
  const update = (patch: Partial<AutomataState>) => setState({ ...state, ...patch });
  const dfa = machines[state.machine];
  const valid = /^[01]*$/.test(state.input) && state.input.length <= maxInputLength;
  const result = valid ? run(dfa, state.input) : null;
  const total = state.input.length;
  const position = Math.min(state.position, total);
  const current = result ? result.path[position] : dfa.start;
  const lastStep = result && position > 0 ? result.steps[position - 1] : null;
  const finished = !!result && position === total;
  const setInput = (input: string) => update({ input, position: 0 });
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight' && position < total) update({ position: position + 1 });
    else if (event.key === 'ArrowLeft' && position > 0) update({ position: position - 1 });
    else return;
    event.preventDefault();
  };

  let note: string;
  if (!result) note = t('dfa.invalid');
  else if (!lastStep) note = t('dfa.atStart', { state: dfa.start });
  else
    note = `${t('dfa.now', { symbol: lastStep.symbol, from: lastStep.from, to: lastStep.to })} — ${t(meaning(dfa.id, lastStep.to))}.`;

  return (
    <section className="lab-sim" aria-labelledby="dfa-sim-title">
      <div className="panel sim-settings">
        <div className="sim-heading">
          <h2 id="dfa-sim-title">{t('dfa.sim')}</h2>
          <button
            type="button"
            className="btn"
            onClick={() => setState({ ...initialAutomataState })}
          >
            <span aria-hidden="true">↺</span> {t('reset')}
          </button>
        </div>
        <div className="machine-picker" role="group" aria-label={t('dfa.machine')}>
          {machineOrder.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={state.machine === id}
              onClick={() => update({ machine: id, position: 0 })}
            >
              <strong>{t(`dfa.m.${id}`)}</strong>
              <small>{t(`dfa.d.${id}`)}</small>
            </button>
          ))}
        </div>
        <div className="dfa-input-row">
          <label className="field">
            <span>{t('dfa.input')}</span>
            <input
              className="mono-input"
              value={state.input}
              maxLength={maxInputLength + 8}
              inputMode="numeric"
              spellCheck={false}
              aria-invalid={!valid}
              onChange={(e) => setInput(e.target.value.replace(/\s/g, ''))}
            />
          </label>
          <div className="field">
            <span id="dfa-presets">{t('dfa.presets')}</span>
            <div className="chip-row" role="group" aria-labelledby="dfa-presets">
              {[...pdfStrings, ''].map((s) => (
                <button
                  key={s || 'empty'}
                  type="button"
                  className="chip mono"
                  aria-pressed={state.input === s}
                  onClick={() => setInput(s)}
                >
                  {s || `ε (${t('dfa.empty')})`}
                </button>
              ))}
            </div>
          </div>
        </div>
        {!valid ? (
          <Callout tone="error" role="alert">
            {t('dfa.invalid')}
          </Callout>
        ) : null}
      </div>

      {result ? (
        <div className="panel sim-stage" onKeyDown={onKeyDown}>
          <div className="dfa-layout">
            <div className="chart-frame">
              <StateDiagram
                dfa={dfa}
                current={current}
                edge={
                  lastStep
                    ? { from: lastStep.from, to: lastStep.to, symbol: lastStep.symbol }
                    : null
                }
                label={t('dfa.diagram')}
                startLabel={t('dfa.start')}
              />
            </div>
            <div className="dfa-side">
              <Tape input={state.input} position={position} label={t('dfa.tape')} />
              <div className="stepper-nav">
                <button
                  type="button"
                  className="btn"
                  disabled={position === 0}
                  onClick={() => update({ position: position - 1 })}
                >
                  ← {t('dfa.back')}
                </button>
                <span className="stepper-count">
                  {t('dfa.stepLabel', { done: position, total })}
                </span>
                <button
                  type="button"
                  className="btn btn-accent"
                  disabled={finished}
                  onClick={() => update({ position: position + 1 })}
                >
                  {t('dfa.step')} →
                </button>
              </div>
              <div className="chip-row">
                <button type="button" className="chip" onClick={() => update({ position: 0 })}>
                  {t('dfa.reset')}
                </button>
                <button
                  type="button"
                  className="chip"
                  disabled={finished}
                  onClick={() => update({ position: total })}
                >
                  {t('dfa.runAll')}
                </button>
              </div>
              <StageNote title={t('whatHappens')}>{note}</StageNote>
              <p className="dfa-path" aria-label={t('dfa.trace')}>
                <span>{t('dfa.trace')}:</span>{' '}
                {result.path.slice(0, position + 1).map((s, i) => (
                  <span key={i}>
                    {i ? <span aria-hidden="true"> → </span> : null}
                    <code className={i === position ? 'is-now' : ''}>{s}</code>
                  </span>
                ))}
              </p>
            </div>
          </div>

          {finished ? (
            <Callout tone={result.accepted ? 'success' : 'error'} role="status">
              {result.accepted
                ? t('dfa.accepted', { state: result.final })
                : t('dfa.rejected', { state: result.final })}
            </Callout>
          ) : null}
          {state.machine === 'evenOnes' && state.input === '110100' ? (
            <Callout tone="warn" title="PDF">
              {t('dfa.pdfParity')}
            </Callout>
          ) : null}

          <div className="table-wrap" tabIndex={0} role="region" aria-label={t('dfa.table')}>
            <table className="data-table dfa-table">
              <caption>{t('dfa.table')}</caption>
              <thead>
                <tr>
                  <th scope="col">{t('dfa.state')}</th>
                  <th scope="col">{t('dfa.on0')}</th>
                  <th scope="col">{t('dfa.on1')}</th>
                  <th scope="col">{t('dfa.meaningCol')}</th>
                </tr>
              </thead>
              <tbody>
                {dfa.states.map((s) => (
                  <tr key={s} className={s === current ? 'is-selected' : ''}>
                    <th scope="row">
                      {s === dfa.start ? '→ ' : ''}
                      {s}
                      {dfa.accepting.includes(s) ? ` ◎ ${t('dfa.accepting')}` : ''}
                    </th>
                    {(['0', '1'] as const).map((a) => (
                      <td
                        key={a}
                        className={
                          lastStep && lastStep.from === s && lastStep.symbol === a ? 'is-used' : ''
                        }
                      >
                        {dfa.delta[s][a]}
                      </td>
                    ))}
                    <td className="text-cell">{t(meaning(dfa.id, s))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <WorkedCalc
            title={t('calcTitle')}
            intro={t('dfa.c.intro')}
            steps={[
              { title: t('dfa.c.start'), result: dfa.start },
              {
                title: t('dfa.c.read'),
                formula: 'δ(qᵢ, aᵢ) = qᵢ₊₁',
                work: position ? (
                  <WorkLines
                    lines={result.steps
                      .slice(0, position)
                      .map((s) => `${s.index + 1}) δ(${s.from}, ${s.symbol}) = ${s.to}`)}
                  />
                ) : (
                  t('dfa.c.none')
                ),
              },
              {
                title: t('dfa.c.final'),
                formula: 'q_final ∈ F ?',
                work: finished
                  ? `${result.final} ${result.accepted ? '∈' : '∉'} F = {${dfa.accepting.join(', ')}}`
                  : undefined,
                result: finished
                  ? t(result.accepted ? 'dfa.c.yes' : 'dfa.c.no')
                  : undefined,
                note: finished ? undefined : t('dfa.c.wait'),
              },
            ]}
          />
        </div>
      ) : null}

      {result ? (
        <div className="panel">
          <h3>{t('dfa.compareTitle')}</h3>
          <p className="muted">{t('dfa.compareText')}</p>
          <div className="text-results">
            {(['startsWith1', 'endsWith1'] as const).map((id) => {
              const r = run(machines[id], state.input);
              return (
                <div key={id} className={r.accepted ? 'text-result is-good' : 'text-result is-bad'}>
                  <span>{t(`dfa.m.${id}`)}</span>
                  <strong>{r.accepted ? `✓ ${t('dfa.yes')}` : `✗ ${t('dfa.no')}`}</strong>
                  <small className="mono">{r.path.join(' → ')}</small>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <Callout tone="info">{t('dfa.why')}</Callout>
      <Details summary={t('details')}>
        <p>{t('dfa.alphabetNote')}</p>
        <p>{t('dfa.emptyNote')}</p>
        <p>{t('dfa.pdfStarts')}</p>
        <p>{t('dfa.pdfParity')}</p>
      </Details>
    </section>
  );
}

function Tape({ input, position, label }: { input: string; position: number; label: string }) {
  return (
    <div className="tape" role="group" aria-label={label}>
      <ol>
        {[...input].map((c, i) => (
          <li
            key={i}
            className={i < position ? 'is-read' : i === position ? 'is-next' : ''}
            aria-current={i === position ? 'true' : undefined}
          >
            {c}
          </li>
        ))}
        <li className={`tape-end${position === input.length ? ' is-next' : ''}`} aria-hidden="true">
          ⊣
        </li>
      </ol>
    </div>
  );
}

/** Two- or three-state diagram with loops, curved edges, a start arrow and double rings for F. */
function StateDiagram({
  dfa,
  current,
  edge,
  label,
  startLabel,
}: {
  dfa: Dfa;
  current: string;
  edge: { from: string; to: string; symbol: string } | null;
  label: string;
  startLabel: string;
}) {
  const pos: Record<string, { x: number; y: number }> =
    dfa.states.length === 2
      ? { q0: { x: 150, y: 190 }, q1: { x: 410, y: 190 } }
      : { q0: { x: 130, y: 170 }, q1: { x: 400, y: 100 }, q2: { x: 400, y: 228 } };
  const R = 36;
  // Group symbols per (from, to) pair so parallel arrows share one label.
  const groups = new Map<string, { from: string; to: string; symbols: string[] }>();
  for (const s of dfa.states)
    for (const a of ['0', '1'] as const) {
      const to = dfa.delta[s][a];
      const key = `${s}>${to}`;
      if (!groups.has(key)) groups.set(key, { from: s, to, symbols: [] });
      groups.get(key)!.symbols.push(a);
    }
  const active = (from: string, to: string) => edge && edge.from === from && edge.to === to;

  return (
    <svg className="dfa-svg" viewBox="0 0 560 330" role="img" aria-label={label}>
      <title>{label}</title>
      <defs>
        <marker
          id="dfa-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10z" className="dfa-arrowhead" />
        </marker>
        <marker
          id="dfa-arrow-on"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10z" className="dfa-arrowhead is-on" />
        </marker>
      </defs>
      {/* start arrow */}
      <path
        d={`M${pos[dfa.start].x - R - 60} ${pos[dfa.start].y}H${pos[dfa.start].x - R - 2}`}
        className="dfa-edge"
        markerEnd="url(#dfa-arrow)"
      />
      <text x={pos[dfa.start].x - R - 64} y={pos[dfa.start].y - 10} className="dfa-small">
        {startLabel}
      </text>
      {[...groups.values()].map((g) => {
        const on = active(g.from, g.to);
        const text = g.symbols.join(', ');
        const a = pos[g.from];
        const b = pos[g.to];
        if (g.from === g.to) {
          // Self-loop above (or below for q2) the state.
          const up = !(dfa.states.length === 3 && g.from === 'q2');
          const sy = up ? -1 : 1;
          const d = `M${a.x - 16} ${a.y + sy * (R - 6)} C${a.x - 46} ${a.y + sy * (R + 48)} ${a.x + 46} ${a.y + sy * (R + 48)} ${a.x + 16} ${a.y + sy * (R - 4)}`;
          return (
            <g key={`${g.from}${g.to}`} className={on ? 'dfa-g is-on' : 'dfa-g'}>
              <path
                d={d}
                className="dfa-edge"
                markerEnd={`url(#${on ? 'dfa-arrow-on' : 'dfa-arrow'})`}
              />
              <text
                x={a.x}
                y={a.y + sy * (R + 44) + (up ? 0 : 6)}
                textAnchor="middle"
                className="dfa-label"
              >
                {text}
              </text>
            </g>
          );
        }
        // Curved edge; opposite directions bend to opposite sides.
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        const nx = -uy;
        const ny = ux;
        const bend = 34;
        const sx = a.x + ux * R + nx * 10;
        const sy2 = a.y + uy * R + ny * 10;
        const ex = b.x - ux * (R + 2) + nx * 10;
        const ey = b.y - uy * (R + 2) + ny * 10;
        const cx = (a.x + b.x) / 2 + nx * bend;
        const cy = (a.y + b.y) / 2 + ny * bend;
        return (
          <g key={`${g.from}${g.to}`} className={on ? 'dfa-g is-on' : 'dfa-g'}>
            <path
              d={`M${sx} ${sy2} Q${cx} ${cy} ${ex} ${ey}`}
              className="dfa-edge"
              markerEnd={`url(#${on ? 'dfa-arrow-on' : 'dfa-arrow'})`}
            />
            <text x={cx + nx * 4} y={cy + ny * 4 + 5} textAnchor="middle" className="dfa-label">
              {text}
            </text>
          </g>
        );
      })}
      {dfa.states.map((s) => (
        <g key={s} className={s === current ? 'dfa-state is-current' : 'dfa-state'}>
          <circle cx={pos[s].x} cy={pos[s].y} r={R} />
          {dfa.accepting.includes(s) ? (
            <circle cx={pos[s].x} cy={pos[s].y} r={R - 6} className="dfa-ring" />
          ) : null}
          <text x={pos[s].x} y={pos[s].y + 7} textAnchor="middle" className="dfa-name">
            {s}
          </text>
        </g>
      ))}
    </svg>
  );
}
